import { describe, it, expect, vi, afterEach } from 'vitest';
import { PowerViewFeed, type PowerView } from '../../src/live/power-view-feed';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from '../../src/live/rules-feed';
import type { HassLike } from '../../src/api';
import type { PowerFrame } from '../../src/model/power';

type Event = { version: string; view?: PowerView | null; frame?: PowerFrame | null };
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
const SUB = { type: 'plan_studio/view/power/subscribe' };
const NOT_READY = { code: 'unknown_command', message: 'Not ready' };
const view = (id: string, revision = 1): PowerView => ({
  id, name: id, revision, devices: [],
  power: { blocks: [{ id: 'g', kind: 'grid', x: 0, y: 0, name: 'AC-IN' }], wires: [] },
});
const frameOf = (w: number): PowerFrame => ({ wires: {}, blocks: { g: { power: w } } });

describe('PowerViewFeed', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('watch(null) follows the first plan; the first event sets view, frame, ready and serverVersion', async () => {
    const h = host();
    const c = fakeConnection();
    const feed = new PowerViewFeed(h, () => c.connection);
    feed.watch(null);
    expect(c.subs.map(s => s.msg)).toEqual([SUB]);
    expect(c.subs[0].opts).toEqual({ resubscribe: false });
    await c.settle();
    expect([feed.ready, feed.view, feed.frame, feed.serverVersion, feed.error]).toEqual([false, null, null, null, null]);

    const a = view('A');
    c.subs[0].push({ version: '0.35.0', view: a, frame: frameOf(100) });
    expect(feed.ready).toBe(true);
    expect(feed.view).toEqual(a);
    expect(feed.frame).toEqual(frameOf(100));
    expect(feed.serverVersion).toBe('0.35.0');
    expect(h.requestUpdate).toHaveBeenCalled();
  });

  it('a frame event keeps the view and replaces the frame; a view event replaces both (no frame = null); view null = no plan', async () => {
    const h = host();
    const c = fakeConnection();
    const feed = new PowerViewFeed(h, () => c.connection);
    feed.watch('P1');
    expect(c.subs.map(s => s.msg)).toEqual([{ ...SUB, plan_id: 'P1' }]);
    await c.settle();
    const a = view('P1');
    c.subs[0].push({ version: 'v', view: a, frame: frameOf(1) });
    h.requestUpdate.mockClear();
    c.subs[0].push({ version: 'v', frame: frameOf(2) });
    expect(feed.view).toBe(a);
    expect(feed.frame).toEqual(frameOf(2));
    expect(h.requestUpdate).toHaveBeenCalled();
    c.subs[0].push({ version: 'v', frame: null });
    expect(feed.view).toBe(a);
    expect(feed.frame).toBeNull();

    const b = view('P1', 2);
    c.subs[0].push({ version: 'v2', view: b, frame: frameOf(3) });
    expect([feed.view, feed.frame, feed.serverVersion]).toEqual([b, frameOf(3), 'v2']);
    c.subs[0].push({ version: 'v2', view: { ...b, power: null } });
    expect(feed.view?.power).toBeNull();
    expect(feed.frame).toBeNull();
    c.subs[0].push({ version: 'v2', view: null, frame: null });
    expect([feed.ready, feed.view, feed.frame]).toEqual([true, null, null]);
  });

  it('the same value is a no-op; another value ends the old subscription and forgets; late events of it are ignored; watch(undefined) stops', async () => {
    const c = fakeConnection();
    const feed = new PowerViewFeed(host(), () => c.connection);
    feed.watch(null);
    await c.settle();
    c.subs[0].push({ version: 'v', view: view('A'), frame: frameOf(1) });
    feed.watch(null);
    expect(c.subs).toHaveLength(1);

    feed.watch('B');
    expect(c.subs[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.subs[1].msg).toEqual({ ...SUB, plan_id: 'B' });
    expect([feed.ready, feed.view, feed.frame, feed.serverVersion]).toEqual([false, null, null, null]);
    c.subs[0].push({ version: 'v', view: view('A'), frame: frameOf(1) });
    c.subs[0].push({ version: 'v', frame: frameOf(5) });
    expect([feed.view, feed.frame]).toEqual([null, null]);

    await c.settle();
    feed.watch(undefined);
    expect(c.subs[1].unsub).toHaveBeenCalledTimes(1);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    expect([feed.ready, feed.view, feed.frame, feed.serverVersion, feed.error]).toEqual([false, null, null, null, null]);
  });

  it('a disconnect forgets view and frame at once (no unsubscribe); ready subscribes again (Review Focus 6)', async () => {
    const h = host();
    const c = fakeConnection();
    const feed = new PowerViewFeed(h, () => c.connection);
    feed.watch(null);
    await c.settle();
    c.subs[0].push({ version: 'v', view: view('A'), frame: frameOf(1) });
    h.requestUpdate.mockClear();
    c.fire('disconnected');
    expect([feed.ready, feed.view, feed.frame, feed.serverVersion]).toEqual([false, null, null, null]);
    expect(h.requestUpdate).toHaveBeenCalled();
    expect(c.subs[0].unsub).not.toHaveBeenCalled();
    c.subs[0].push({ version: 'v', frame: frameOf(9) });
    expect(feed.frame).toBeNull();

    c.fire('ready');
    expect(c.subs.map(s => s.msg)).toEqual([SUB, SUB]);
    await c.settle();
    c.subs[1].push({ version: 'v', view: view('B'), frame: frameOf(2) });
    expect(feed.view?.id).toBe('B');
    expect(feed.frame).toEqual(frameOf(2));
  });

  it('a connection without subscriptions sets the error', () => {
    const feed = new PowerViewFeed(host(), () => ({ sendMessagePromise: () => Promise.reject(new Error('x')) }));
    feed.watch(null);
    expect(feed.error).toBe('Live state is not available.');
    expect(feed.ready).toBe(false);
  });

  it('a rejected subscription retries every RETRY_MS RETRY_MAX times, then every RETRY_SLOW_MS; a success clears the error (Review Focus 6)', async () => {
    vi.useFakeTimers();
    const c = fakeConnection(NOT_READY);
    const feed = new PowerViewFeed(host(), () => c.connection);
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
    c.failWith(undefined);
    await c.settleNow();
    expect(feed.error).toBeNull();
    c.subs[1 + RETRY_MAX].push({ version: 'v', view: view('A'), frame: frameOf(1) });
    expect(feed.view?.id).toBe('A');
    await vi.advanceTimersByTimeAsync(10 * RETRY_SLOW_MS);
    expect(c.subs).toHaveLength(2 + RETRY_MAX);
  });
});
