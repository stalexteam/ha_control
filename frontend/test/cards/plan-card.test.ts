// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cardViewBox, PlanStudioPlanCard } from '../../src/cards/plan-card';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from '../../src/live/rules-feed';
import { emptyLevel, type Level } from '../../src/model/types';
import type { RuleTrace } from '../../src/live/rules-feed';
import {
  CONTAINERS, ENTITIES, NOT_READY, RULES, VIEW, VIRTUAL, bubbles, cardConnection, dev, flush, frame, hassOf, lines, message,
  mountCard, q, qa, roomLevel, st, viewPlan,
} from './helpers';

const LIGHT = dev('cl', 'ceiling_light', 1000, 1000, { control: 'light.a' });
const MOTION = dev('ms', 'motion_sensor', 3000, 1000, { motion: 'binary_sensor.m' });
const BUTTON = dev('sb', 'smart_button', 2000, 2000, { on: 'sensor.act' });
/** A device with nothing bound: the Binding step would ring it as unbound. */
const UNBOUND = dev('un', 'motion_sensor', 500, 2500);
const DEVICES = [LIGHT, MOTION, BUTTON, UNBOUND];
const STATES = { 'light.a': st('on'), 'binary_sensor.m': st('off'), 'sensor.act': st('') };

const mlTrace = (mode: 'auto' | 'manual', verdict: boolean | null): RuleTrace =>
  ({ status: 'ok', verdict, inputs: [], unknownInputs: 0, motionLight: { mode, motion: true, sensors: [], dark: true, light: 'on' } });

/** A card with the plan of `levels` shown (view frame pushed). */
async function shown(levels: Level[] = [roomLevel(DEVICES)], states: Record<string, unknown> = STATES, config: Record<string, unknown> = {},
  rules: Parameters<typeof viewPlan>[1] = []) {
  const c = cardConnection();
  const hass = hassOf(c.connection, states);
  const el = await mountCard(hass, config);
  c.last(VIEW).push(frame(viewPlan(levels, rules)));
  await el.updateComplete;
  await flush();
  return { c, el, hass };
}

describe('Plan card: display', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('draws the first level of the view frame in the Binding look with live looks from hass.states and no binding status rings', async () => {
    const { c, el } = await shown();
    expect(c.of(VIEW).map(s => s.msg)).toEqual([{ type: VIEW }]);
    expect(c.of(VIEW)[0].opts).toEqual({ resubscribe: false });
    expect(message(el)).toBeNull();
    expect(q(el, 'ha-card svg.plan')).not.toBeNull();
    expect(qa(el, 'g.devices g.device').map(g => g.getAttribute('data-id'))).toEqual(['cl', 'ms', 'sb', 'un']);
    // the light is on (a radial fill under it), the motion sensor is clear (no zone), nothing is ringed
    expect(qa(el, 'g.light-live')).toHaveLength(1);
    expect(qa(el, 'path.cone')).toHaveLength(0);
    expect(qa(el, '.bind-ring')).toHaveLength(0);
    // a smart button with no container state yet has the dashed no-data look
    expect(q(el, 'g.device[data-id="sb"]')!.classList.contains('no-data')).toBe(true);
    // the live feeds of the shown plan
    expect(c.of(CONTAINERS).map(s => s.msg)).toEqual([{ type: CONTAINERS, plan_id: 'P1' }]);
    expect(c.of(RULES).map(s => s.msg)).toEqual([{ type: RULES, plan_id: 'P1' }]);
    expect(c.of(VIRTUAL)).toHaveLength(0);
    expect(c.of(ENTITIES).map(s => s.msg)).toEqual([{ type: ENTITIES, entity_ids: ['sensor.act'] }]);
  });

  it('a missing state is the no-data look; a container frame gives the badge; a new hass changes the looks', async () => {
    const { c, el, hass } = await shown([roomLevel(DEVICES)], { 'light.a': st('on') });
    expect(q(el, 'g.device[data-id="ms"]')!.classList.contains('no-data')).toBe(true);
    c.last(CONTAINERS).push({ full: true, containers: { sb: { kind: 'smart_button', status: 'error', reason: 'not_configured' } } });
    await el.updateComplete;
    expect(q(el, 'g.device[data-id="sb"]')!.classList.contains('no-data')).toBe(false);
    expect(qa(el, 'g.device[data-id="sb"] .badge')).toHaveLength(1);
    el.hass = { ...hass, states: { 'light.a': st('off'), 'binary_sensor.m': st('on') } };
    await el.updateComplete;
    expect(qa(el, 'g.light-live')).toHaveLength(0);
    expect(qa(el, 'path.cone')).toHaveLength(1);
    expect(q(el, 'g.device[data-id="ms"]')!.classList.contains('no-data')).toBe(false);
  });

  it('shows the first level by order', async () => {
    const second = { ...roomLevel([LIGHT]), id: 'l2', order: 1 };
    const first = { ...roomLevel([MOTION]), id: 'l1', order: 0 };
    const { el } = await shown([second, first]);
    expect(qa(el, 'g.devices g.device').map(g => g.getAttribute('data-id'))).toEqual(['ms']);
  });

  it('a rules frame gives the mode bubble of a light motion control rule in auto, first in the stack', async () => {
    const { c, el } = await shown([roomLevel(DEVICES)], STATES, {}, [{ id: 'r1', motionLight: { light: 'cl', sensors: ['ms'] } }]);
    expect(bubbles(el, 'cl')[0]).not.toBe('auto: on');
    c.last(RULES).push({ full: true, rules: { r1: mlTrace('auto', true) } });
    await el.updateComplete;
    expect(bubbles(el, 'cl')[0]).toBe('auto: on');
    c.last(RULES).push({ full: false, rules: { r1: mlTrace('manual', null) } });
    await el.updateComplete;
    expect(bubbles(el, 'cl')).not.toContain('auto: on');
  });

  it('a press shows the event bubble (incl. no trigger); per message from the entity feed too', async () => {
    const { c, el, hass } = await shown();
    el.hass = { ...hass, states: { ...STATES, 'sensor.act': st('single') } };
    await el.updateComplete;
    expect(bubbles(el, 'sb')).toEqual(['single']);
    el.hass = { ...hass, states: { ...STATES, 'sensor.act': st('double') } };
    await el.updateComplete;
    expect(bubbles(el, 'sb')).toEqual(['double: no trigger']);
    // the entity feed sees a press the coalesced hass never shows
    const lc = Date.parse('2026-12-01T10:00:00Z') / 1000;
    const ent = c.last(ENTITIES);
    ent.push({ a: { 'sensor.act': { s: '', a: {}, c: 'x', lc } } });
    ent.push({ c: { 'sensor.act': { '+': { s: 'single', lc: lc + 1 } } } });
    ent.push({ c: { 'sensor.act': { '+': { s: '', lc: lc + 1.01 } } } });
    await el.updateComplete;
    expect(bubbles(el, 'sb')).toEqual(['single']);
  });

  it('a virtual switch in the view starts the virtual feed; its state gives the look', async () => {
    const v = dev('vs', 'virtual_switch', 2500, 500, { control: 'virtual.vs' });
    const { c, el } = await shown([roomLevel([v])]);
    expect(c.of(VIRTUAL).map(s => s.msg)).toEqual([{ type: VIRTUAL, plan_id: 'P1' }]);
    expect(q(el, 'g.device[data-id="vs"]')!.classList.contains('no-data')).toBe(true);
    c.last(VIRTUAL).push({ states: { vs: 'on' } });
    await el.updateComplete;
    expect(q(el, 'g.device[data-id="vs"]')!.classList.contains('no-data')).toBe(false);
  });

  it('the view box covers the nodes, the vertices of the polygon zones and the free devices, plus a margin', async () => {
    const level: Level = {
      ...roomLevel([dev('far', 'motion_sensor', -2000, 1500)]),
      zones: [{ id: 'z', name: 'Yard', invalid: false, shape: { kind: 'polygon', vertices: [
        { kind: 'free', x: 1000, y: -1000 }, { kind: 'free', x: 5000, y: -1000 }, { kind: 'node', nodeId: 'n2', x: 4000, y: 3000 },
      ] } }],
    };
    expect(cardViewBox(level)).toEqual({ x: -2500, y: -1500, w: 8000, h: 5000 });
    // a wall-mounted device does not widen it (it sits on a wall, inside the nodes' bounds)
    const wall = { ...dev('ws', 'wall_switch', 0, 0), placement: { mode: 'wall' as const, wallId: 'w0', side: 'left' as const, offset: 2000 } };
    expect(cardViewBox({ ...roomLevel([wall]) })).toEqual({ x: -500, y: -500, w: 5000, h: 4000 });
    expect(cardViewBox(emptyLevel())).toBeNull();
    const { el } = await shown([level]);
    expect(q(el, 'svg.plan')!.getAttribute('viewBox')).toBe('-2500 -1500 8000 5000');
  });

  it('cones: false hides the light fills and the motion zones', async () => {
    const states = { ...STATES, 'binary_sensor.m': st('on') };
    const on = await shown([roomLevel(DEVICES)], states);
    expect(qa(on.el, 'g.light-live')).toHaveLength(1);
    expect(qa(on.el, 'path.cone')).toHaveLength(1);
    const off = await shown([roomLevel(DEVICES)], states, { cones: false });
    expect(qa(off.el, 'g.light-live')).toHaveLength(0);
    expect(qa(off.el, 'path.cone')).toHaveLength(0);
    expect(qa(off.el, 'g.devices g.device')).toHaveLength(4);
  });

  it('the scale follows the card width (strokes, text and bubbles keep their screen size)', async () => {
    const observers: { cb: ResizeObserverCallback; target: Element | null; gone: boolean }[] = [];
    vi.stubGlobal('ResizeObserver', class {
      private readonly o: (typeof observers)[number];
      constructor(cb: ResizeObserverCallback) { this.o = { cb, target: null, gone: false }; observers.push(this.o); }
      observe(t: Element) { this.o.target = t; }
      unobserve() { /* not used */ }
      disconnect() { this.o.gone = true; }
    });
    const { el } = await shown();
    expect(observers).toHaveLength(1);
    expect(observers[0].target).toBe(el);
    const resize = async (width: number) => {
      observers[0].cb([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
      await el.updateComplete;
      return Number(q(el, 'g.device-bubbles[data-id="cl"] text')!.getAttribute('font-size'));
    };
    const at300 = await resize(300);
    const at600 = await resize(600);
    expect(at300).toBeGreaterThan(0);
    expect(at600).toBeCloseTo(at300 / 2, 9);
    el.remove();
    expect(observers[0].gone).toBe(true);
  });

  it('the header is the title when set', async () => {
    const { el } = await shown([roomLevel(DEVICES)], STATES, { title: 'Home' });
    expect((q(el, 'ha-card') as HTMLElement & { header?: string }).header).toBe('Home');
    const plain = await shown();
    expect((q(plain.el, 'ha-card') as HTMLElement & { header?: string }).header).toBeUndefined();
  });

  it('the 1 s ticker runs while a timer bubble shows and stops when detached', async () => {
    const { el } = await shown();
    expect(bubbles(el, 'cl')).toHaveLength(1); // the light's timer
    expect(el.tickerOn).toBe(true);
    el.remove();
    expect(el.tickerOn).toBe(false);
    const idle = await shown([roomLevel(DEVICES)], { ...STATES, 'light.a': st('off') });
    expect(idle.el.tickerOn).toBe(false);
  });
});

describe('Plan card: messages', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('loading until the first view frame', async () => {
    const c = cardConnection();
    const el = await mountCard(hassOf(c.connection));
    expect(message(el)).toBe('Loading…');
    expect(q(el, 'svg.plan')).toBeNull();
    expect(lines(el)).toEqual([]);
  });

  it('no plan without a configured id; Plan not found with one (subscribed for that id)', async () => {
    const c = cardConnection();
    const el = await mountCard(hassOf(c.connection));
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(message(el)).toBe('No plan yet: create one in Plan Studio');
    expect(c.of(CONTAINERS)).toHaveLength(0);

    const d = cardConnection();
    const pinned = await mountCard(hassOf(d.connection), { plan: 'X' });
    expect(d.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'X' });
    d.last(VIEW).push(frame(null));
    await pinned.updateComplete;
    expect(message(pinned)).toBe('Plan not found');
    // it recovers when the plan appears
    d.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)], [], 'X')));
    await pinned.updateComplete;
    expect(message(pinned)).toBeNull();
    expect(d.of(CONTAINERS).map(s => s.msg)).toEqual([{ type: CONTAINERS, plan_id: 'X' }]);
  });

  it('the plan is empty: no nodes and no devices on the first level, or no level at all', async () => {
    const { el } = await shown([emptyLevel()]);
    expect(message(el)).toBe('The plan is empty');
    const none = await shown([]);
    expect(message(none.el)).toBe('The plan is empty');
    // devices alone are not empty
    const devicesOnly = await shown([{ ...emptyLevel(), devices: [LIGHT] }]);
    expect(message(devicesOnly.el)).toBeNull();
  });

  it('a feed error shows its text in a line while the retries go on', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    c.failWith(NOT_READY);
    const el = await mountCard(hassOf(c.connection));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(message(el)).toBe('Loading…');
    expect(lines(el)).toEqual(['Not ready']);
    await vi.advanceTimersByTimeAsync(RETRY_MS);
    expect(c.of(VIEW)).toHaveLength(2);
    c.failWith(undefined);
    await vi.advanceTimersByTimeAsync(RETRY_MS);
    await el.updateComplete;
    expect(lines(el)).toEqual([]);
  });

  it('a view frame of another version than the bundle shows the reload line', async () => {
    const c = cardConnection();
    const el = await mountCard(hassOf(c.connection));
    c.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)]), '99.0.0'));
    await el.updateComplete;
    expect(lines(el)).toEqual(['Plan Studio was updated: reload the page']);
    expect(q(el, 'svg.plan')).not.toBeNull();
    c.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)])));
    await el.updateComplete;
    expect(lines(el)).toEqual([]);
  });
});

describe('Plan card: lifecycle and render economy', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a state change of an entity the shown level does not bind causes no render; a bound one, the theme or the connection does', async () => {
    const { c, el, hass } = await shown();
    const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
    el.hass = { ...hass, states: { ...STATES, 'sensor.elsewhere': st('42') } };
    await el.updateComplete;
    el.hass = { ...hass, states: { ...STATES, 'sensor.elsewhere': st('43') } };
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();
    expect(el.hass?.states?.['sensor.elsewhere']).toEqual(st('43')); // the latest hass is kept all the same

    el.hass = { ...hass, states: { ...STATES, 'light.a': st('off') } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    el.hass = { ...el.hass!, themes: { darkMode: true } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(2);
    // a smart button's trigger entity is bound too
    el.hass = { ...el.hass!, states: { ...el.hass!.states, 'sensor.act': st('single') } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(3);
    // a new connection: rendered, and the feeds move to it
    const d = cardConnection();
    el.hass = { ...el.hass!, connection: d.connection };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(4);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    expect(d.of(VIEW)).toHaveLength(1);
  });

  it('the feeds stop when the card is detached and start again when it is attached', async () => {
    const { c, el } = await shown();
    const started = c.subs.length;
    expect(started).toBe(4); // view, containers, rules, entities
    el.remove();
    expect(c.subs.map(s => s.unsub.mock.calls.length)).toEqual([1, 1, 1, 1]);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    // a frame of the ended subscription is ignored
    c.of(VIEW)[0].push(frame(null));

    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(2);
    expect(message(el)).toBe('Loading…');
    c.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)])));
    await el.updateComplete;
    expect(c.of(CONTAINERS)).toHaveLength(2);
    expect(c.of(RULES)).toHaveLength(2);
    expect(c.of(ENTITIES)).toHaveLength(2);
    expect(q(el, 'svg.plan')).not.toBeNull();
  });

  it('a card without hass subscribes to nothing; the first hass starts the feeds', async () => {
    const c = cardConnection();
    const el = await mountCard(undefined);
    expect(message(el)).toBe('Loading…');
    el.hass = hassOf(c.connection, STATES);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(1);
  });

  it('a new plan in the config moves the view subscription', async () => {
    const { c, el } = await shown();
    el.setConfig({ type: 'custom:plan-studio-plan-card', plan: 'P2' });
    await el.updateComplete;
    expect(c.of(VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P2' });
  });

  it('Home Assistant restarts with the card open: the feeds subscribe again after ready and keep retrying every 60 s after the fast budget', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    const el = await mountCard(hassOf(c.connection, STATES));
    c.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)])));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect([c.of(CONTAINERS).length, c.of(RULES).length]).toEqual([1, 1]);

    c.fire('disconnected');
    await el.updateComplete;
    expect(q(el, 'svg.plan')).toBeNull(); // nothing looks live during the restart
    c.failWith(NOT_READY); // the integration is not loaded yet
    c.fire('ready');
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(2);
    expect(lines(el)).toEqual(['Not ready']);
    for (let i = 1; i <= RETRY_MAX; i++) await vi.advanceTimersByTimeAsync(RETRY_MS);
    expect(c.of(VIEW)).toHaveLength(2 + RETRY_MAX);
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS - 1);
    expect(c.of(VIEW)).toHaveLength(2 + RETRY_MAX);
    await vi.advanceTimersByTimeAsync(1);
    expect(c.of(VIEW)).toHaveLength(3 + RETRY_MAX);

    c.failWith(undefined); // the integration is up
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS);
    expect(c.of(VIEW)).toHaveLength(4 + RETRY_MAX);
    c.last(VIEW).push(frame(viewPlan([roomLevel(DEVICES)])));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(lines(el)).toEqual([]);
    expect(q(el, 'svg.plan')).not.toBeNull();
    expect([c.of(CONTAINERS).length, c.of(RULES).length]).toEqual([2, 2]);
    expect(c.last(CONTAINERS).msg).toEqual({ type: CONTAINERS, plan_id: 'P1' });
    await vi.advanceTimersByTimeAsync(10 * RETRY_SLOW_MS);
    expect(c.of(VIEW)).toHaveLength(4 + RETRY_MAX);
  });
});

describe('Plan card: card contract', () => {
  it('setConfig rejects only a non-object; the stub config is empty; grid options; a card size', async () => {
    const el = document.createElement('plan-studio-plan-card');
    expect(el).toBeInstanceOf(PlanStudioPlanCard);
    for (const bad of [null, undefined, 'x', 3, ['a']]) expect(() => el.setConfig(bad)).toThrow();
    expect(() => el.setConfig({ type: 'custom:plan-studio-plan-card', plan: 'P1', title: 'Home', cones: false })).not.toThrow();
    expect(PlanStudioPlanCard.getStubConfig()).toEqual({});
    expect(el.getGridOptions()).toEqual({ columns: 12, rows: 'auto', min_columns: 6 });
    expect(Number.isInteger(el.getCardSize())).toBe(true);
    expect(el.getCardSize()).toBeGreaterThan(0);
  });

  it('a tall plan asks for more rows than a wide one', async () => {
    document.body.innerHTML = '';
    const wide = await shown([{ ...roomLevel([]), nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 20000, y: 4000 }], walls: [] }]);
    const tall = await shown([{ ...roomLevel([]), nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 4000, y: 20000 }], walls: [] }]);
    expect(tall.el.getCardSize()).toBeGreaterThan(wide.el.getCardSize());
  });
});
