import type { HassLike } from '../api';
import { messageOf } from '../errors';
import { t } from '../i18n';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from './rules-feed';

type Unsubscribe = () => Promise<void>;
type Connection = HassLike['connection'];

/** One subscription; once the helper moves on (`live` false) its messages and its late result are ignored. */
interface Sub { live: boolean; unsub: Unsubscribe | null }

/** Ends a subscription; a closed connection may reject the unsubscribe, which is harmless. */
function release(unsub: Unsubscribe): void {
  void unsub().catch(() => undefined);
}

/** What a feed built on Subscription supplies: the message to subscribe with, and what its events and a forget do. */
export interface SubscriptionSpec<E> {
  /** The subscribe message for the watched key (null = the feed's default, e.g. the first plan). */
  message(key: string | null): Record<string, unknown>;
  /** An event of the live subscription (the host is asked to update after it). */
  event(ev: E): void;
  /** Forget what the events gave (stop, another key, a disconnect). */
  forget(): void;
}

/**
 * The lifecycle of a dashboard card feed (one server subscription keyed by a plan id):
 * - `watch(key)`: a string or null subscribes (`spec.message(key)`), undefined stops; the same value is a no-op,
 *   another one ends the old subscription and forgets.
 * - `ready` turns true with the first event of the watched subscription and false whenever the feed forgets.
 * - A rejected subscription sets `error` and is tried again every RETRY_MS RETRY_MAX times, then every RETRY_SLOW_MS
 *   while watched; a success clears the error.
 * - `disconnected` forgets at once (no unsubscribe: the command id may belong to another command after the
 *   reconnect), `ready` subscribes again with a fresh run of retries (the library is asked not to resubscribe).
 * - Messages and late results of an ended subscription are ignored (a late result is unsubscribed).
 */
export class Subscription<E> {
  /** undefined = not watching. */
  private watched: string | null | undefined = undefined;
  private sub: Sub | null = null;
  private gotEvent = false;
  private failure: string | null = null;
  private conn: Connection | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  /** Retries made since the last success, `ready` or watch. */
  private retries = 0;

  constructor(
    private readonly host: { requestUpdate(): void },
    private readonly connection: () => Connection | undefined,
    private readonly spec: SubscriptionSpec<E>,
  ) {}

  /** The first event of the watched subscription has arrived. */
  get ready(): boolean { return this.gotEvent; }

  /** Why there is no data (no subscription support, or the subscription failed), else null. */
  get error(): string | null { return this.failure; }

  watch(key: string | null | undefined): void {
    if (key === this.watched) return;
    this.stop();
    if (key === undefined) return;
    this.watched = key;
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
    this.gotEvent = false;
    this.spec.forget();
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

  /** The socket closed: everything is forgotten at once; `ready` subscribes again. */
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
    const key = this.watched;
    if (!conn?.subscribeMessage || key === undefined) return;
    const sub: Sub = { live: true, unsub: null };
    this.sub = sub;
    conn.subscribeMessage<E>(ev => { if (sub.live) this.apply(ev); }, this.spec.message(key), { resubscribe: false }).then(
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

  private apply(ev: E): void {
    this.spec.event(ev);
    this.gotEvent = true;
    this.host.requestUpdate();
  }

  private setFailure(msg: string | null): void {
    this.failure = msg;
    this.host.requestUpdate();
  }
}
