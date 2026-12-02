import type { HassLike } from '../api';
import type { Id, Level } from '../model/types';
import type { ModeRule } from './rule-mode';
import { messageOf } from '../errors';
import { t } from '../i18n';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from './rules-feed';

/** The device a mode rule controls (on the plan or not) with its control entity; `entity` null = unbound. */
export interface ViewDevice { id: Id; name: string; entity: string | null }

/** A rule's kind: the key of its purpose-built rule, else `condition` (the server's `view.RULE_KINDS`). */
export type ViewRuleKind = 'condition' | 'control' | 'vent' | 'boiler' | 'leak' | 'timed' | 'outside' | 'beurer' | 'motionLight';

/**
 * A rule as the view carries it: `zoneId` the stored zone id (also of a zone that no longer exists; null = none) and
 * `kind` (both absent from a server older than 0.34.0, which listed only the rules with a mode). A rule with a mode
 * (Light motion control, boiler) adds its ModeRule part (the mode bubbles read it), `button` = a button can take the
 * rule out of auto (absent: always auto) and `device` (null = the device is missing); other rules have neither.
 */
export interface ViewRule extends ModeRule { name: string; zoneId?: Id | null; kind?: ViewRuleKind; button?: true; device?: ViewDevice | null }

/** A virtual switch of the plan (on the plan or not). */
export interface ViewSwitch { id: Id; name: string }

/**
 * What a dashboard card may read of a saved plan (the server's `view.plan_view`): the levels with only the devices on
 * the plan, every rule (`rules`, plan order: name, zone, kind, the mode part of a rule with a mode) and every virtual
 * switch (`switches`, plan order). No power schematic, no other rule configuration.
 */
export interface ViewPlan { id: Id; name: string; revision: number; levels: Level[]; rules: ViewRule[]; switches: ViewSwitch[] }

/** One `plan_studio/view/subscribe` event: the view (null = no such plan, or no plan at all) and the server's version. */
interface ViewEvent { plan: ViewPlan | null; version: string }

type Unsubscribe = () => Promise<void>;
type Connection = HassLike['connection'];

/** One subscription; once the feed moves on (`live` false) its messages and its late result are ignored. */
interface Sub { live: boolean; unsub: Unsubscribe | null }

function release(unsub: Unsubscribe): void {
  void unsub().catch(() => undefined);
}

/** The level a card shows: the first by `order` (floors are not built yet); null without levels. */
export function firstLevel(plan: ViewPlan): Level | null {
  let best: Level | null = null;
  for (const l of plan.levels) if (!best || l.order < best.order) best = l;
  return best;
}

/**
 * The read-only view of a saved plan, from `plan_studio/view/subscribe` (open to every user; a new frame after every
 * save or delete). The lifecycle is the virtual feed's:
 * - `watch(planId)`: a plan id follows that plan, null follows "the first plan" of the store, undefined stops; the
 *   same value is a no-op, another one ends the old subscription and forgets.
 * - A rejected subscription sets `error` and is tried again every RETRY_MS RETRY_MAX times, then every RETRY_SLOW_MS
 *   while watched; a success clears the error.
 * - `disconnected` forgets the view at once, `ready` subscribes again (the library is asked not to resubscribe).
 */
export class ViewFeed {
  /** undefined = not watching; null = the first plan. */
  private watched: string | null | undefined = undefined;
  private sub: Sub | null = null;
  private view: ViewPlan | null = null;
  private version: string | null = null;
  private gotFrame = false;
  private failure: string | null = null;
  private conn: Connection | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  /** Retries made since the last success, `ready` or watch. */
  private retries = 0;

  constructor(
    private readonly host: { requestUpdate(): void },
    private readonly connection: () => Connection | undefined,
  ) {}

  /** The first frame of the watched subscription has arrived. */
  get ready(): boolean { return this.gotFrame; }

  /** The latest view; null before the first frame and when the plan does not exist. */
  get plan(): ViewPlan | null { return this.view; }

  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error(): string | null { return this.failure; }

  /** The server's Plan Studio version from the latest frame; null before it. */
  get serverVersion(): string | null { return this.version; }

  watch(planId: string | null | undefined): void {
    if (planId === this.watched) return;
    this.stop();
    if (planId === undefined) return;
    this.watched = planId;
    this.start();
  }

  private stop(): void {
    this.unlisten();
    this.cancelRetry();
    this.retries = 0;
    this.drop(true);
    this.watched = undefined;
    this.forget();
    this.failure = null;
  }

  private forget(): void {
    this.view = null;
    this.version = null;
    this.gotFrame = false;
  }

  private start(): void {
    const conn = this.connection();
    if (!conn?.subscribeMessage) { this.setFailure(t('output.noLive')); return; }
    this.conn = conn;
    conn.addEventListener?.('disconnected', this.onDisconnected);
    conn.addEventListener?.('ready', this.onReady);
    this.subscribe();
  }

  private unlisten(): void {
    const conn = this.conn;
    this.conn = null;
    conn?.removeEventListener?.('disconnected', this.onDisconnected);
    conn?.removeEventListener?.('ready', this.onReady);
  }

  /** The socket closed: the view is forgotten at once; `ready` subscribes again. */
  private readonly onDisconnected = (): void => {
    this.cancelRetry();
    // The subscription ended with the socket; after a reconnect its command id may belong to another command.
    this.drop(false);
    this.forget();
    this.host.requestUpdate();
  };

  /** (Re)connected: a fresh subscription with a fresh run of retries. */
  private readonly onReady = (): void => {
    this.cancelRetry();
    this.retries = 0;
    this.drop(true);
    this.subscribe();
  };

  private drop(unsubscribe: boolean): void {
    const sub = this.sub;
    this.sub = null;
    if (!sub) return;
    sub.live = false;
    if (unsubscribe && sub.unsub) release(sub.unsub);
  }

  private subscribe(): void {
    const conn = this.conn;
    const planId = this.watched;
    if (!conn?.subscribeMessage || planId === undefined) return;
    const sub: Sub = { live: true, unsub: null };
    this.sub = sub;
    conn.subscribeMessage<ViewEvent>(ev => { if (sub.live) this.apply(ev); },
      { type: 'plan_studio/view/subscribe', ...(planId === null ? {} : { plan_id: planId }) },
      { resubscribe: false },
    ).then(
      unsub => {
        if (!sub.live) { release(unsub); return; }
        sub.unsub = unsub;
        this.retries = 0;
        if (this.failure !== null) this.setFailure(null);
      },
      err => {
        if (!sub.live) return;
        sub.live = false;
        this.sub = null;
        this.setFailure(messageOf(err));
        this.scheduleRetry();
      },
    );
  }

  private scheduleRetry(): void {
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.retries++;
      this.subscribe();
    }, this.retries < RETRY_MAX ? RETRY_MS : RETRY_SLOW_MS);
  }

  private cancelRetry(): void {
    if (this.retryTimer !== null) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }

  private apply(ev: ViewEvent): void {
    this.view = ev.plan ?? null;
    this.version = typeof ev.version === 'string' ? ev.version : null;
    this.gotFrame = true;
    this.host.requestUpdate();
  }

  private setFailure(msg: string | null): void {
    this.failure = msg;
    this.host.requestUpdate();
  }
}
