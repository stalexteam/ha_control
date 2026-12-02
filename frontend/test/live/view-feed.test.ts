import { describe, it, expect, vi, afterEach } from 'vitest';
import { ViewFeed, type ViewPlan } from '../../src/live/view-feed';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from '../../src/live/rules-feed';
import type { HassLike } from '../../src/api';
import { rectRoomLevel } from '../fixtures';

type Event = { plan: ViewPlan | null; version: string };
interface Sub { msg: Record<string, unknown>; opts: unknown; push(ev: Event): void; unsub: ReturnType<typeof vi.fn> }

/** A connection whose subscriptions settle on demand (resolve, or reject with the failure set); it emits HA's connection events through `fire`. */
function fakeConnection(reject?: unknown) {
  const subs: Sub[] = [];
  const pending: (() => void)[] = [];
  const failure = { err: reject };
  const listeners = new Map<string, Set<() => void>>();
  const connection: HassLike['connection'] = {
    sendMessagePromise: () => Promise.reject(new Error('not used')),
    subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>, opts?: unknown) {
      const unsub = vi.fn(() => Promise.resolve());
      subs.push({ msg, opts, push: ev => cb(ev as T), unsub });
      return new Promise<() => Promise<void>>((resolve, fail) => {
        pending.push(() => (failure.err === undefined ? resolve(unsub) : fail(failure.err)));
      });
    },
    addEventListener(type, cb) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(cb);
    },
    removeEventListener(type, cb) { listeners.get(type)?.delete(cb); },
  };
  return {
    connection, subs,
    settle: async () => { pending.splice(0).forEach(f => f()); await new Promise<void>(r => setTimeout(r, 0)); },
    settleNow: async () => { pending.splice(0).forEach(f => f()); await vi.advanceTimersByTimeAsync(0); },
    failWith: (err: unknown) => { failure.err = err; },
    fire: (type: 'ready' | 'disconnected') => { [...listeners.get(type) ?? []].forEach(cb => cb()); },
    listening: () => Object.fromEntries([...listeners].map(([k, s]) => [k, s.size])),
  };
}

const host = () => ({ requestUpdate: vi.fn() });
const SUB = { type: 'plan_studio/view/subscribe' };
const NOT_READY = { code: 'unknown_command', message: 'Not ready' };
const view = (id: string, revision = 1): ViewPlan => ({ id, name: id, revision, levels: [rectRoomLevel(4000, 3000, 200)], rules: [], switches: [] });

describe('ViewFeed', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('watch(null) follows the first plan: no plan id; the first frame sets plan, ready and serverVersion, a later one replaces them', async () => {
    const h = host();
    const c = fakeConnection();
    const feed = new ViewFeed(h, () => c.connection);
    feed.watch(null);
    expect(c.subs.map(s => s.msg)).toEqual([SUB]);
    expect(c.subs[0].opts).toEqual({ resubscribe: false });
    await c.settle();
    expect([feed.ready, feed.plan, feed.serverVersion, feed.error]).toEqual([false, null, null, null]);

    const a = view('A');
    c.subs[0].push({ plan: a, version: '0.32.0' });
    expect(feed.ready).toBe(true);
    expect(feed.plan).toEqual(a);
    expect(feed.serverVersion).toBe('0.32.0');
    expect(h.requestUpdate).toHaveBeenCalled();

    h.requestUpdate.mockClear();
    const b = view('B', 2);
    c.subs[0].push({ plan: b, version: '0.32.1' });
    expect(feed.plan).toEqual(b);
    expect(feed.serverVersion).toBe('0.32.1');
    expect(h.requestUpdate).toHaveBeenCalled();
  });

  it('watch(id) subscribes for that plan; plan: null is a frame (the plan does not exist or was deleted)', async () => {
    const c = fakeConnection();
    const feed = new ViewFeed(host(), () => c.connection);
    feed.watch('P1');
    expect(c.subs.map(s => s.msg)).toEqual([{ ...SUB, plan_id: 'P1' }]);
    await c.settle();
    c.subs[0].push({ plan: view('P1'), version: 'v' });
    c.subs[0].push({ plan: null, version: 'v' });
    expect(feed.ready).toBe(true);
    expect(feed.plan).toBeNull();
    expect(feed.serverVersion).toBe('v');
  });

  it('the same value is a no-op; another value ends the old subscription and forgets; watch(undefined) stops', async () => {
    const c = fakeConnection();
    const feed = new ViewFeed(host(), () => c.connection);
    feed.watch(null);
    await c.settle();
    c.subs[0].push({ plan: view('A'), version: 'v' });
    feed.watch(null);
    expect(c.subs).toHaveLength(1);

    feed.watch('A');
    expect(c.subs[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.subs[1].msg).toEqual({ ...SUB, plan_id: 'A' });
    expect([feed.ready, feed.plan, feed.serverVersion]).toEqual([false, null, null]);
    c.subs[0].push({ plan: view('A'), version: 'v' }); // a late message of the ended subscription
    expect(feed.plan).toBeNull();

    await c.settle();
    c.subs[1].push({ plan: view('A'), version: 'v' });
    feed.watch(undefined);
    expect(c.subs[1].unsub).toHaveBeenCalledTimes(1);
    expect([feed.ready, feed.plan, feed.serverVersion, feed.error]).toEqual([false, null, null, null]);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    feed.watch(undefined);
    expect(c.subs).toHaveLength(2);
    // watching again after a stop subscribes anew
    feed.watch('A');
    expect(c.subs).toHaveLength(3);
  });

  it('a disconnect forgets the plan at once (no unsubscribe); ready subscribes again', async () => {
    const h = host();
    const c = fakeConnection();
    const feed = new ViewFeed(h, () => c.connection);
    feed.watch(null);
    await c.settle();
    c.subs[0].push({ plan: view('A'), version: 'v' });
    h.requestUpdate.mockClear();
    c.fire('disconnected');
    expect([feed.ready, feed.plan, feed.serverVersion]).toEqual([false, null, null]);
    expect(h.requestUpdate).toHaveBeenCalled();
    expect(c.subs[0].unsub).not.toHaveBeenCalled();
    c.subs[0].push({ plan: view('A'), version: 'v' });
    expect(feed.plan).toBeNull();

    c.fire('ready');
    expect(c.subs.map(s => s.msg)).toEqual([SUB, SUB]);
    await c.settle();
    c.subs[1].push({ plan: view('B'), version: 'v2' });
    expect(feed.plan?.id).toBe('B');
    // ready while a subscription is live: it is ended first
    c.fire('ready');
    expect(c.subs[1].unsub).toHaveBeenCalledTimes(1);
    expect(c.subs).toHaveLength(3);
  });

  it('a connection without subscriptions sets the error', () => {
    const feed = new ViewFeed(host(), () => ({ sendMessagePromise: () => Promise.reject(new Error('x')) }));
    feed.watch(null);
    expect(feed.error).toBe('Live state is not available.');
    expect(feed.ready).toBe(false);
  });

  it('a rejected subscription retries every RETRY_MS RETRY_MAX times, then every RETRY_SLOW_MS while watched; a success clears the error', async () => {
    vi.useFakeTimers();
    const c = fakeConnection(NOT_READY);
    const feed = new ViewFeed(host(), () => c.connection);
    feed.watch(null);
    await c.settleNow();
    expect(feed.error).toBe('Not ready');
    for (let i = 1; i <= RETRY_MAX; i++) {
      await vi.advanceTimersByTimeAsync(RETRY_MS);
      expect(c.subs).toHaveLength(1 + i);
      await c.settleNow();
    }
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS - 1);
    expect(c.subs).toHaveLength(1 + RETRY_MAX);
    await vi.advanceTimersByTimeAsync(1);
    expect(c.subs).toHaveLength(2 + RETRY_MAX);
    await c.settleNow();
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS);
    expect(c.subs).toHaveLength(3 + RETRY_MAX);
    expect(feed.error).toBe('Not ready');

    c.failWith(undefined);
    await c.settleNow();
    expect(feed.error).toBeNull();
    c.subs[2 + RETRY_MAX].push({ plan: view('A'), version: 'v' });
    expect(feed.plan?.id).toBe('A');
    await vi.advanceTimersByTimeAsync(10 * RETRY_SLOW_MS);
    expect(c.subs).toHaveLength(3 + RETRY_MAX);

    // a stop ends the slow retries too
    c.failWith(NOT_READY);
    feed.watch('B');
    await c.settleNow();
    for (let i = 0; i < RETRY_MAX; i++) { await vi.advanceTimersByTimeAsync(RETRY_MS); await c.settleNow(); }
    const n = c.subs.length;
    feed.watch(undefined);
    await vi.advanceTimersByTimeAsync(10 * RETRY_SLOW_MS);
    expect(c.subs).toHaveLength(n);
  });
});
