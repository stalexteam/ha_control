// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PlanStudioPowerCard, powerFit } from '../../src/cards/power-card';
import type { PowerView } from '../../src/live/power-view-feed';
import { RETRY_MAX, RETRY_MS, RETRY_SLOW_MS } from '../../src/live/rules-feed';
import type { PowerFrame, PowerSchema } from '../../src/model/power';
import type { Device } from '../../src/model/types';
import { paletteFor } from '../../src/render/theme';
import { NOT_READY, POWER_VIEW, cardConnection, dev, flush, hassOf, lines, message, mountPowerCard, q, qa, st } from './helpers';

declare const __PLAN_STUDIO_VERSION__: string;

/** An inverter that is not on the plan, measured by its input and output power (Review Focus 4). */
const INVERTER: Device = {
  ...dev('d-inv', 'equipment', 0, 0, { power_in: 'sensor.inv_in', power_out: 'sensor.inv_out' }, { inverter: true }),
  name: 'Inverter', placement: { mode: 'none' },
};
const PC: Device = { ...dev('d-pc', 'socket', 1000, 1000, { power: 'sensor.pc' }), name: 'PC' };

/** AC-IN -> Inverter -> Transfer A (B from the grid) -> PC. */
const SCHEMA: PowerSchema = {
  blocks: [
    { id: 'g', kind: 'grid', x: 0, y: 0, name: 'AC-IN', power: 'sensor.grid' },
    { id: 'inv', kind: 'device', x: 0, y: 150, deviceId: 'd-inv' },
    { id: 'ts', kind: 'transfer', x: 0, y: 350, name: 'Input', form: '2in1out' },
    { id: 'pc', kind: 'device', x: 0, y: 500, deviceId: 'd-pc', output: false },
  ],
  wires: [
    { id: 'w1', from: { block: 'g', port: 'OUT' }, to: { block: 'inv', port: 'IN' } },
    { id: 'w2', from: { block: 'inv', port: 'OUT' }, to: { block: 'ts', port: 'A' } },
    { id: 'w3', from: { block: 'ts', port: 'OUT' }, to: { block: 'pc', port: 'IN' } },
  ],
};

const FRAME: PowerFrame = {
  wires: { w1: { power: 1060, state: 'live' }, w2: { power: 900, state: 'live' }, w3: { power: null, state: 'live' } },
  blocks: {
    g: { power: 1060 }, inv: { power_in: 1000, power_out: 900, loss: 100 }, ts: { position: 'A' },
    pc: { power: null, alert: ['unavailable:sensor.pc'] },
  },
};

const powerView = (power: PowerSchema | null = SCHEMA, devices: Device[] = [INVERTER, PC], id = 'P1'): PowerView =>
  ({ id, name: 'Home', revision: 3, power, devices });

/** A first event (view + frame) with the bundle's own version unless another is given. */
const first = (view: PowerView | null, frame: PowerFrame | null = null, version: string = __PLAN_STUDIO_VERSION__) => ({ version, view, frame });

/** The texts of a block, line by line (name first). */
const blockText = (el: HTMLElement, id: string): string[] =>
  qa(el, `g.block[data-id="${id}"] > text`).map(t => t.textContent?.replace(/\s+/g, ' ').trim() ?? '');

/** A card with the view shown (first event pushed). */
async function shown(view: PowerView | null = powerView(), frame: PowerFrame | null = FRAME, config: Record<string, unknown> = {}) {
  const c = cardConnection();
  const hass = hassOf(c.connection, { 'sensor.grid': st('1060') });
  const el = await mountPowerCard(hass, config);
  c.last(POWER_VIEW).push(first(view, frame));
  await el.updateComplete;
  await flush();
  return { c, el, hass };
}

function stubResizeObserver() {
  const observers: { cb: ResizeObserverCallback; target: Element | null; gone: boolean }[] = [];
  vi.stubGlobal('ResizeObserver', class {
    private readonly o: (typeof observers)[number];
    constructor(cb: ResizeObserverCallback) { this.o = { cb, target: null, gone: false }; observers.push(this.o); }
    observe(t: Element) { this.o.target = t; }
    unobserve() { /* not used */ }
    disconnect() { this.o.gone = true; }
  });
  return observers;
}

describe('Power card: display', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('draws the saved schematic with the live values of the frame (blocks, wires, alert, transfer position) on the palette background', async () => {
    const { c, el } = await shown();
    expect(c.of(POWER_VIEW).map(s => s.msg)).toEqual([{ type: POWER_VIEW }]);
    expect(c.of(POWER_VIEW)[0].opts).toEqual({ resubscribe: false });
    expect(c.subs).toHaveLength(1); // no other feed
    expect(message(el)).toBeNull();
    const svg = q<SVGSVGElement>(el, 'ha-card svg.power')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('style')).toContain(`background:${paletteFor(false).background}`);
    expect(qa(el, 'g.block').map(b => b.getAttribute('data-id'))).toEqual(['g', 'inv', 'ts', 'pc']);
    expect(blockText(el, 'g')).toEqual(['AC-IN', '1.06 kW']);
    expect(qa(el, 'path.wire').map(p => p.getAttribute('class'))).toEqual(['wire live', 'wire live', 'wire nodata']);
    expect(q(el, 'g.block[data-id="pc"] g.alert')).not.toBeNull();
    expect(q(el, 'g.block[data-id="ts"] g.chip.current')?.getAttribute('data-position')).toBe('A');
    expect(lines(el)).toEqual([]);
  });

  it('an inverter not on the plan is drawn as in the panel: In / Out / Loss lines, PV and BAT ports, no plan pin (Review Focus 4)', async () => {
    const { el } = await shown();
    expect(blockText(el, 'inv')).toEqual(['Inverter', 'In 1.00 kW', 'Out 900 W', 'Loss 100 W']);
    expect(qa(el, 'g.block[data-id="inv"] g.port').map(p => p.getAttribute('data-port')).sort()).toEqual(['BAT', 'IN', 'OUT', 'PV']);
    expect(q(el, 'g.block[data-id="inv"] g.pin')).toBeNull();
    expect(q(el, 'g.block[data-id="pc"] g.pin')).not.toBeNull(); // the PC is on the plan
  });

  it('a frame event re-renders with the new values and keeps the view; a new view event replaces both', async () => {
    const { c, el } = await shown();
    c.last(POWER_VIEW).push({ version: __PLAN_STUDIO_VERSION__, frame: { ...FRAME, blocks: { ...FRAME.blocks, g: { power: 250 } } } });
    await el.updateComplete;
    expect(blockText(el, 'g')).toEqual(['AC-IN', '250 W']);
    expect(qa(el, 'g.block')).toHaveLength(4);
    const renamed: PowerSchema = { ...SCHEMA, blocks: SCHEMA.blocks.map(b => (b.id === 'g' ? { ...b, name: 'Mains' } : b)) };
    c.last(POWER_VIEW).push(first(powerView(renamed), null));
    await el.updateComplete;
    expect(blockText(el, 'g')).toEqual(['Mains', '—']);
  });

  it('a device block whose device is not in the view reads as missing', async () => {
    const { el } = await shown(powerView(SCHEMA, [INVERTER]));
    expect(q(el, 'g.block[data-id="pc"]')!.classList.contains('missing')).toBe(true);
  });

  it('dark mode draws on the dark palette', async () => {
    const c = cardConnection();
    const el = await mountPowerCard(hassOf(c.connection, {}, true));
    c.last(POWER_VIEW).push(first(powerView(), FRAME));
    await el.updateComplete;
    expect(q(el, 'svg.power')!.getAttribute('style')).toContain(`background:${paletteFor(true).background}`);
  });

  it('a transfer chip is not a control: a click sends nothing (R1)', async () => {
    const { c, el } = await shown();
    const chip = q(el, 'g.chip[data-position="B"]')!;
    for (const type of ['pointerdown', 'pointerup', 'click']) chip.dispatchEvent(new Event(type, { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(c.sent).toEqual([]);
  });

  it('the header is the title when set', async () => {
    const { el } = await shown(powerView(), FRAME, { title: 'Power' });
    expect((q(el, 'ha-card') as HTMLElement & { header?: string }).header).toBe('Power');
    const plain = await shown();
    expect((q(plain.el, 'ha-card') as HTMLElement & { header?: string }).header).toBeUndefined();
  });
});

describe('Power card: fit', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('powerFit: a wide enough card fits the bounds plus 40 units to its width; the scale is at most 1.5 and a capped schematic is centred', () => {
    const bounds = { x: 100, y: 50, w: 720, h: 320 };
    // 800 units wide with the margin: 1000 px -> 1.25 px per unit, the view box is the bounds plus the margin
    expect(powerFit(bounds, 1000)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 1.25, width: 1000 });
    // exactly the minimum scale still fits
    expect(powerFit(bounds, 640)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 0.8, width: 640 });
    // 2000 px would be 2.5: capped at 1.5, the view box widens around the centre (x 460), the height stays
    for (const capped of [powerFit(bounds, 2000), powerFit(bounds, 2000, true)]) {
      expect(capped.scale).toBe(1.5);
      expect(capped.w).toBeCloseTo(2000 / 1.5, 9);
      expect(capped.x + capped.w / 2).toBeCloseTo(460, 9);
      expect([capped.y, capped.h, capped.width]).toEqual([10, 400, 2000]);
    }
  });

  it('powerFit: a narrow card never draws below 0.8 px per unit: the SVG gets the schematic width at 0.8 (the card scrolls it)', () => {
    const bounds = { x: 100, y: 50, w: 720, h: 320 };
    // 400 px would be 0.5: clamped to 0.8, the view box is the bounds plus the margin, 640 px wide
    expect(powerFit(bounds, 400)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 0.8, width: 640 });
    expect(powerFit(bounds, 100)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 0.8, width: 640 });
  });

  it('powerFit with fit never clamps: the whole schematic fits the card width at any scale', () => {
    const bounds = { x: 100, y: 50, w: 720, h: 320 };
    expect(powerFit(bounds, 400, true)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 0.5, width: 400 });
    expect(powerFit(bounds, 100, true)).toEqual({ x: 60, y: 10, w: 800, h: 400, scale: 0.125, width: 100 });
  });

  it('the SVG follows the measured card width: its view box and aspect ratio come from powerFit; the observer ends when detached', async () => {
    const observers = stubResizeObserver();
    const { el } = await shown();
    expect(observers).toHaveLength(1);
    expect(observers[0].target).toBe(el);
    const resize = async (width: number) => {
      observers[0].cb([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
      await el.updateComplete;
      return q<SVGSVGElement>(el, 'svg.power')!;
    };
    const narrow = await resize(300);
    const [, , w300, h300] = narrow.getAttribute('viewBox')!.split(' ').map(Number);
    const wide = await resize(3000);
    const [, , w3000, h3000] = wide.getAttribute('viewBox')!.split(' ').map(Number);
    expect(h3000).toBeCloseTo(h300, 9); // the schematic's height plus the margin
    expect(w3000).toBeCloseTo(3000 / 1.5, 9); // capped: wider than the schematic
    expect(w300).toBeLessThan(w3000);
    expect(wide.getAttribute('style')).toContain(`aspect-ratio:${w3000} / ${h3000}`);
    el.remove();
    expect(observers[0].gone).toBe(true);
  });

  /** The card at `width` px (stub observer) with `config`: its SVG, the SVG's view box and its inline style. */
  async function at(width: number, config: Record<string, unknown> = {}) {
    const observers = stubResizeObserver();
    const { el } = await shown(powerView(), FRAME, config);
    observers[0].cb([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver);
    await el.updateComplete;
    const svg = q<SVGSVGElement>(el, 'svg.power')!;
    const [x, y, w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    return { el, svg, box: { x, y, w, h }, style: svg.getAttribute('style') ?? '' };
  }

  it('a narrow card draws the schematic at 0.8 px per unit in a wrapper that scrolls it horizontally (R4)', async () => {
    const { el, svg, box, style } = await at(120);
    const wrap = svg.parentElement!;
    expect(wrap.classList.contains('scroll')).toBe(true);
    expect(wrap.parentElement?.tagName.toLowerCase()).toBe('ha-card');
    expect(style).toContain(`width:${box.w * 0.8}px`); // wider than the 120 px card
    expect(box.w * 0.8).toBeGreaterThan(120);
    expect(style).toContain(`aspect-ratio:${box.w} / ${box.h}`); // the height follows: h * 0.8 px
    const css = PlanStudioPowerCard.styles.map(s => String(s)).join('\n').replace(/\s+/g, ' ');
    expect(css).toContain('.scroll { overflow-x: auto; overflow-y: hidden;');
    expect(css).not.toMatch(/touch-action:\s*none/);
    expect(el.getCardSize()).toBe(Math.max(2, Math.ceil((box.h * 0.8) / 50)));
    // the same schematic in a wide card fits its width again: no fixed width
    const wide = await at(3000);
    expect(wide.style).toContain('width:100%');
    expect(wide.box.w).toBeCloseTo(3000 / 1.5, 9);
  });

  it('fit: true always fits the whole schematic to the card width (no minimum scale)', async () => {
    const fitted = await at(120, { fit: true });
    expect(fitted.style).toContain('width:100%');
    expect(fitted.style).not.toMatch(/width:[\d.]+px/);
    const narrow = await at(120);
    expect(narrow.style).toMatch(/width:[\d.]+px/);
    expect(fitted.box).toEqual(narrow.box); // the whole schematic in both: only the scale differs
    expect(fitted.el.getCardSize()).toBeLessThan(narrow.el.getCardSize()); // fitted below 0.8 it is shorter
  });
});

describe('Power card: a schematic the geometry cannot draw', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.restoreAllMocks(); });

  it('a device block whose stored device has no props (the geometry throws) shows the empty message and logs once per view', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = { id: 'd-inv', name: 'Inverter', placement: { mode: 'none' }, bindings: {} } as unknown as Device;
    const { c, el } = await shown(powerView(SCHEMA, [broken, PC]), FRAME);
    expect(message(el)).toBe('No power schematic yet: draw one in Plan Studio');
    expect(q(el, 'svg.power')).toBeNull();
    expect(el.getCardSize()).toBe(2);
    c.last(POWER_VIEW).push({ version: __PLAN_STUDIO_VERSION__, frame: FRAME }); // a frame of the same view
    await el.updateComplete;
    expect(error).toHaveBeenCalledTimes(1);
    c.last(POWER_VIEW).push(first(powerView(SCHEMA, [INVERTER, PC]), FRAME)); // a saved fix draws again
    await el.updateComplete;
    expect(message(el)).toBeNull();
    expect(q(el, 'svg.power')).not.toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('a block name that is not text named in a frame (the render throws) shows the empty message and logs once per view', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const odd: PowerSchema = {
      blocks: [
        { id: 'g', kind: 'grid', x: 0, y: 0, name: 'AC-IN', power: 'sensor.grid' },
        { id: 'p', kind: 'pv', x: 300, y: 0, name: 5 as unknown as string },
        { id: 'r', kind: 'remainder', x: 0, y: 200 },
      ],
      wires: [{ id: 'w1', from: { block: 'g', port: 'OUT' }, to: { block: 'r', port: 'IN' } }],
    };
    const absorbing: PowerFrame = { wires: { w1: { power: 100, state: 'live' } }, blocks: { g: { power: 100 }, r: { power: 100, absorbed: ['p'] } } };
    const { c, el } = await shown(powerView(odd, []), null);
    expect(q(el, 'svg.power')).not.toBeNull(); // drawn while no frame names it
    expect(error).not.toHaveBeenCalled();
    c.last(POWER_VIEW).push({ version: __PLAN_STUDIO_VERSION__, frame: absorbing });
    await el.updateComplete;
    expect(message(el)).toBe('No power schematic yet: draw one in Plan Studio');
    c.last(POWER_VIEW).push({ version: __PLAN_STUDIO_VERSION__, frame: { ...absorbing } });
    await el.updateComplete;
    expect(error).toHaveBeenCalledTimes(1);
  });
});

describe('Power card: messages', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('loading until the first event', async () => {
    const c = cardConnection();
    const el = await mountPowerCard(hassOf(c.connection));
    expect(message(el)).toBe('Loading…');
    expect(q(el, 'svg.power')).toBeNull();
    expect(lines(el)).toEqual([]);
  });

  it('no plan without a configured id; Plan not found with one (subscribed for that id); it recovers when the plan appears', async () => {
    const { el } = await shown(null, null);
    expect(message(el)).toBe('No plan yet: create one in Plan Studio');

    const d = cardConnection();
    const pinned = await mountPowerCard(hassOf(d.connection), { plan: 'X' });
    expect(d.last(POWER_VIEW).msg).toEqual({ type: POWER_VIEW, plan_id: 'X' });
    d.last(POWER_VIEW).push(first(null));
    await pinned.updateComplete;
    expect(message(pinned)).toBe('Plan not found');
    d.last(POWER_VIEW).push(first(powerView(SCHEMA, [INVERTER, PC], 'X'), FRAME));
    await pinned.updateComplete;
    expect(message(pinned)).toBeNull();
  });

  it('a plan without a saved schematic, or one without blocks, says so and shows no error (Review Focus 5)', async () => {
    const { el } = await shown(powerView(null, []), null);
    expect(message(el)).toBe('No power schematic yet: draw one in Plan Studio');
    expect(lines(el)).toEqual([]);
    expect(q(el, 'svg.power')).toBeNull();
    const empty = await shown(powerView({ blocks: [], wires: [] }, []), null);
    expect(message(empty.el)).toBe('No power schematic yet: draw one in Plan Studio');
    expect(lines(empty.el)).toEqual([]);
  });

  it('a feed error shows its text in a line while the retries go on', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    c.failWith(NOT_READY);
    const el = await mountPowerCard(hassOf(c.connection));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(message(el)).toBe('Loading…');
    expect(lines(el)).toEqual(['Not ready']);
    c.failWith(undefined);
    await vi.advanceTimersByTimeAsync(RETRY_MS);
    await el.updateComplete;
    expect(c.of(POWER_VIEW)).toHaveLength(2);
    expect(lines(el)).toEqual([]);
  });

  it('an event of another version than the bundle shows the reload line', async () => {
    const c = cardConnection();
    const el = await mountPowerCard(hassOf(c.connection));
    c.last(POWER_VIEW).push(first(powerView(), FRAME, '99.0.0'));
    await el.updateComplete;
    expect(lines(el)).toEqual(['Plan Studio was updated: reload the page']);
    expect(q(el, 'svg.power')).not.toBeNull();
  });
});

describe('Power card: lifecycle and render economy', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a new hass re-renders only for the theme or the connection (the card reads no states); a frame always does', async () => {
    const { c, el, hass } = await shown();
    const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
    el.hass = { ...hass, states: { 'sensor.grid': st('2000') } };
    await el.updateComplete;
    el.hass = { ...hass, states: { 'sensor.pc': st('5') } };
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();

    c.last(POWER_VIEW).push({ version: __PLAN_STUDIO_VERSION__, frame: FRAME });
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    el.hass = { ...el.hass!, themes: { darkMode: true } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(2);
    const d = cardConnection();
    el.hass = { ...el.hass!, connection: d.connection };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(3);
    expect(c.of(POWER_VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    expect(d.of(POWER_VIEW)).toHaveLength(1);
  });

  it('the feed stops when the card is detached and starts again when it is attached; no hass, no feed', async () => {
    const { c, el } = await shown();
    el.remove();
    expect(c.of(POWER_VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    c.of(POWER_VIEW)[0].push(first(null)); // an event of the ended subscription is ignored

    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(POWER_VIEW)).toHaveLength(2);
    expect(message(el)).toBe('Loading…');
    c.last(POWER_VIEW).push(first(powerView(), FRAME));
    await el.updateComplete;
    expect(q(el, 'svg.power')).not.toBeNull();

    const d = cardConnection();
    const bare = await mountPowerCard(undefined);
    expect(message(bare)).toBe('Loading…');
    bare.hass = hassOf(d.connection);
    await bare.updateComplete;
    expect(d.of(POWER_VIEW)).toHaveLength(1);
  });

  it('a new plan in the config moves the subscription', async () => {
    const { c, el } = await shown();
    el.setConfig({ type: 'custom:plan-studio-power-card', plan: 'P2' });
    await el.updateComplete;
    expect(c.of(POWER_VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.last(POWER_VIEW).msg).toEqual({ type: POWER_VIEW, plan_id: 'P2' });
  });

  it('Home Assistant restarts with the card open: it subscribes again after ready and keeps retrying every 60 s after the fast budget (Review Focus 6)', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    const el = await mountPowerCard(hassOf(c.connection));
    c.last(POWER_VIEW).push(first(powerView(), FRAME));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(q(el, 'svg.power')).not.toBeNull();

    c.fire('disconnected');
    await el.updateComplete;
    expect(q(el, 'svg.power')).toBeNull(); // no stale values during the restart
    c.failWith(NOT_READY);
    c.fire('ready');
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(c.of(POWER_VIEW)).toHaveLength(2);
    expect(lines(el)).toEqual(['Not ready']);
    for (let i = 1; i <= RETRY_MAX; i++) await vi.advanceTimersByTimeAsync(RETRY_MS);
    expect(c.of(POWER_VIEW)).toHaveLength(2 + RETRY_MAX);
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS - 1);
    expect(c.of(POWER_VIEW)).toHaveLength(2 + RETRY_MAX);
    await vi.advanceTimersByTimeAsync(1);
    expect(c.of(POWER_VIEW)).toHaveLength(3 + RETRY_MAX);

    c.failWith(undefined);
    await vi.advanceTimersByTimeAsync(RETRY_SLOW_MS);
    expect(c.of(POWER_VIEW)).toHaveLength(4 + RETRY_MAX);
    c.last(POWER_VIEW).push(first(powerView(), FRAME));
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(lines(el)).toEqual([]);
    expect(q(el, 'svg.power')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(10 * RETRY_SLOW_MS);
    expect(c.of(POWER_VIEW)).toHaveLength(4 + RETRY_MAX);
  });
});

describe('Power card: card contract', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('setConfig rejects only a non-object; the stub config is empty; grid options; the editor; a card size', async () => {
    const el = document.createElement('plan-studio-power-card');
    expect(el).toBeInstanceOf(PlanStudioPowerCard);
    for (const bad of [null, undefined, 'x', 3, ['a']]) expect(() => el.setConfig(bad)).toThrow();
    expect(() => el.setConfig({ type: 'custom:plan-studio-power-card', plan: 'P1', title: 'Power', extra: 1 })).not.toThrow();
    expect(PlanStudioPowerCard.getStubConfig()).toEqual({});
    expect(el.getGridOptions()).toEqual({ columns: 12, rows: 'auto', min_columns: 6 });
    expect(PlanStudioPowerCard.getConfigElement().tagName.toLowerCase()).toBe('plan-studio-power-card-editor');
    expect(Number.isInteger(el.getCardSize())).toBe(true);
    expect(el.getCardSize()).toBeGreaterThan(0);
  });

  it('a tall schematic asks for more rows than a wide one', async () => {
    const at = (x: number, y: number, id: string): PowerSchema['blocks'][number] => ({ id, kind: 'pv', x, y, name: id });
    const wide = await shown(powerView({ blocks: [at(0, 0, 'a'), at(2000, 0, 'b')], wires: [] }, []), null);
    const tall = await shown(powerView({ blocks: [at(0, 0, 'a'), at(0, 2000, 'b')], wires: [] }, []), null);
    expect(tall.el.getCardSize()).toBeGreaterThan(wide.el.getCardSize());
  });
});
