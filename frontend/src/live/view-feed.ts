import type { HassLike } from '../api';
import type { Id, Level } from '../model/types';
import type { ModeRule } from './rule-mode';
import { Subscription } from './subscription';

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

/** A rule's name for a row and a failure line: its own, else its device's, else its id. */
export const ruleLabel = (rule: ViewRule): string => rule.name || rule.device?.name || rule.id;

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

type Connection = HassLike['connection'];

/** The level a card shows: the first by `order` (floors are not built yet); null without levels. */
export function firstLevel(plan: ViewPlan): Level | null {
  let best: Level | null = null;
  for (const l of plan.levels) if (!best || l.order < best.order) best = l;
  return best;
}

/**
 * The read-only view of a saved plan, from `plan_studio/view/subscribe` (open to every user; a new frame after every
 * save or delete). The lifecycle is the shared Subscription's:
 * - `watch(planId)`: a plan id follows that plan, null follows "the first plan" of the store, undefined stops; the
 *   same value is a no-op, another one ends the old subscription and forgets.
 * - A rejected subscription sets `error` and is tried again every RETRY_MS RETRY_MAX times, then every RETRY_SLOW_MS
 *   while watched; a success clears the error.
 * - `disconnected` forgets the view at once, `ready` subscribes again (the library is asked not to resubscribe).
 */
export class ViewFeed {
  private view: ViewPlan | null = null;
  private version: string | null = null;
  private readonly sub: Subscription<ViewEvent>;

  constructor(host: { requestUpdate(): void }, connection: () => Connection | undefined) {
    this.sub = new Subscription<ViewEvent>(host, connection, {
      message: planId => ({ type: 'plan_studio/view/subscribe', ...(planId === null ? {} : { plan_id: planId }) }),
      event: ev => {
        this.view = ev.plan ?? null;
        this.version = typeof ev.version === 'string' ? ev.version : null;
      },
      forget: () => {
        this.view = null;
        this.version = null;
      },
    });
  }

  /** The first frame of the watched subscription has arrived. */
  get ready(): boolean { return this.sub.ready; }

  /** The latest view; null before the first frame and when the plan does not exist. */
  get plan(): ViewPlan | null { return this.view; }

  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error(): string | null { return this.sub.error; }

  /** The server's Plan Studio version from the latest frame; null before it. */
  get serverVersion(): string | null { return this.version; }

  watch(planId: string | null | undefined): void {
    this.sub.watch(planId);
  }
}
