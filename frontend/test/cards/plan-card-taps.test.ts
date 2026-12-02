// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { cardPalette, firstEntity } from '../../src/cards/plan-card';
import { paletteFor } from '../../src/render/theme';
import type { ModeRule } from '../../src/live/rule-mode';
import type { Device, Level } from '../../src/model/types';
import { RULES, cardConnection, dev, flush, frame, hassOf, lines, mountCard, q, roomLevel, st, viewPlan, VIEW } from './helpers';

const COMMAND = 'plan_studio/device/command';

// happy-dom reports an identity screen CTM: client coordinates equal plan millimetres.
const LIGHT = dev('cl', 'ceiling_light', 1000, 1000, { control: 'light.a' });
const MOTION = dev('ms', 'motion_sensor', 3000, 1000, { motion: 'binary_sensor.m' });
const VIRTUAL = dev('vs', 'virtual_switch', 2000, 500, { control: 'virtual.vs' });
const VALVE = dev('va', 'valve', 1000, 2000, { state: 'valve.water' });
const WALL_SWITCH = dev('wsw', 'wall_switch', 2000, 2000, { state: 'switch.relay' });
const BUTTON = dev('sb', 'smart_button', 3000, 2000, { on: 'sensor.act' });
const UNBOUND = dev('un', 'motion_sensor', 500, 2500);
const DEVICES = [LIGHT, MOTION, VIRTUAL, VALVE, WALL_SWITCH, BUTTON, UNBOUND];
const STATES = { 'light.a': st('off'), 'binary_sensor.m': st('off'), 'valve.water': st('open'), 'switch.relay': st('off'), 'sensor.act': st('') };

/** A deferred answer of the command, settled by the test. */
interface Pending { msg: Record<string, unknown>; resolve(v: unknown): void; reject(e: unknown): void }

async function shown(devices: Device[] = DEVICES) {
  const pending: Pending[] = [];
  const c = cardConnection(msg => new Promise((resolve, reject) => { pending.push({ msg, resolve, reject }); }));
  const el = await mountCard(hassOf(c.connection, STATES));
  const level: Level = roomLevel(devices);
  c.last(VIEW).push(frame(viewPlan([level])));
  await el.updateComplete;
  await flush();
  const infos: string[] = [];
  document.body.addEventListener('hass-more-info', e => {
    const ev = e as CustomEvent<{ entityId: string }>;
    expect(ev.bubbles && ev.composed).toBe(true);
    infos.push(ev.detail.entityId);
  });
  const commands = () => c.sent.filter(m => m.type === COMMAND);
  return { c, el, pending, infos, commands };
}

function pointer(el: HTMLElement, type: string, x: number, y: number, init: PointerEventInit = {}): PointerEvent {
  const ev = new PointerEvent(type, {
    clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: 'touch', isPrimary: true, bubbles: true, composed: true,
    cancelable: true, ...init,
  });
  q(el, 'svg.plan')!.dispatchEvent(ev);
  return ev;
}

function tap(el: HTMLElement, x: number, y: number, init: PointerEventInit = {}): void {
  pointer(el, 'pointerdown', x, y, init);
  pointer(el, 'pointerup', x, y, init);
}

/** The card's own CSS text (adopted sheets, or style elements where those are not supported). */
function cardCss(el: HTMLElement): string {
  return [...(el.shadowRoot!.adoptedStyleSheets ?? [])].flatMap(s => [...s.cssRules].map(r => r.cssText)).join('\n')
    + [...el.shadowRoot!.querySelectorAll('style')].map(s => s.textContent).join('\n');
}

function contextMenu(el: HTMLElement, x: number, y: number): MouseEvent {
  const ev = new MouseEvent('contextmenu', { clientX: x, clientY: y, bubbles: true, composed: true, cancelable: true });
  q(el, 'svg.plan')!.dispatchEvent(ev);
  return ev;
}

describe('Plan card: taps', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a tap on a switchable device sends a toggle with the plan and the device; nothing opens', async () => {
    const { el, infos, commands } = await shown();
    tap(el, 1000, 1000);
    tap(el, 2000, 500); // a virtual switch is switchable too
    expect(commands()).toEqual([
      { type: COMMAND, plan_id: 'P1', device_id: 'cl', do: 'toggle' },
      { type: COMMAND, plan_id: 'P1', device_id: 'vs', do: 'toggle' },
    ]);
    expect(infos).toEqual([]);
  });

  it('controllable equipment without an on / off state toggles at once; read-only equipment opens its switch entity', async () => {
    const on = dev('eq', 'equipment', 1500, 1500, { control: 'switch.boiler', power: 'sensor.boiler_w' }, { controllable: true });
    const ro = dev('ro', 'equipment', 3000, 2500, { control: 'switch.pc', power: 'sensor.pc_w' });
    const { el, infos, commands } = await shown([on, ro]);
    tap(el, 1500, 1500);
    tap(el, 3000, 2500);
    expect(commands().map(m => m.device_id)).toEqual(['eq']);
    expect(infos).toEqual(['switch.pc']);
  });

  it('a tap on a sensor, a valve, a wall switch or a smart button opens the entity dialog and switches nothing', async () => {
    const { el, infos, commands } = await shown();
    tap(el, 3000, 1000);
    tap(el, 1000, 2000);
    tap(el, 2000, 2000);
    tap(el, 3000, 2000);
    expect(infos).toEqual(['binary_sensor.m', 'valve.water', 'switch.relay', 'sensor.act']);
    expect(commands()).toEqual([]);
  });

  it('a tap on empty space or on a device without a bound entity does nothing', async () => {
    const { el, infos, commands } = await shown();
    tap(el, 2500, 1500);
    tap(el, 500, 2500);
    expect(infos).toEqual([]);
    expect(commands()).toEqual([]);
  });

  it('only the primary button of the primary pointer taps', async () => {
    const { el, commands } = await shown();
    tap(el, 1000, 1000, { pointerType: 'mouse', button: 2 });
    tap(el, 1000, 1000, { isPrimary: false });
    expect(commands()).toEqual([]);
    tap(el, 1000, 1000, { pointerType: 'mouse' });
    expect(commands()).toHaveLength(1);
  });

  it('a pointer up on another device or more than 10 px away is no tap', async () => {
    const { el, commands, infos } = await shown();
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointerup', 3000, 1000);
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointerup', 1011, 1000);
    expect(commands()).toEqual([]);
    expect(infos).toEqual([]);
    // small moves within 10 px keep it a tap
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointermove', 1006, 1006);
    pointer(el, 'pointerup', 1006, 1006);
    expect(commands()).toHaveLength(1);
  });

  it('Review Focus 7: a scroll that starts on a device switches nothing, also when it comes back; a cancelled pointer neither', async () => {
    const { el, commands, infos } = await shown();
    pointer(el, 'pointerdown', 1000, 1000);
    const move = pointer(el, 'pointermove', 1000, 1030);
    expect(move.defaultPrevented).toBe(false); // the page keeps scrolling
    pointer(el, 'pointermove', 1000, 1002);
    pointer(el, 'pointerup', 1000, 1002);
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointercancel', 1000, 1000);
    pointer(el, 'pointerup', 1000, 1000);
    expect(commands()).toEqual([]);
    expect(infos).toEqual([]);
    const down = pointer(el, 'pointerdown', 1000, 1000);
    expect(down.defaultPrevented).toBe(false);
  });

  it('the plan lets the page scroll: touch-action is manipulation', async () => {
    const { el } = await shown();
    expect(cardCss(el)).toMatch(/svg\.plan\s*\{[^}]*touch-action:\s*manipulation/);
  });

  it('a pointer up after 500 ms is no tap', async () => {
    const { el, commands } = await shown();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 1000, 1000);
    await vi.advanceTimersByTimeAsync(499);
    pointer(el, 'pointerup', 1000, 1000);
    expect(commands()).toHaveLength(1);
    pointer(el, 'pointerdown', 1000, 1000);
    await vi.advanceTimersByTimeAsync(500);
    pointer(el, 'pointerup', 1000, 1000);
    expect(commands()).toHaveLength(1);
  });
});

describe('Plan card: long press and context menu', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('Review Focus 7: a long press opens the entity dialog once at 500 ms and does not also toggle', async () => {
    const { el, infos, commands } = await shown();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointermove', 1005, 1000);
    await vi.advanceTimersByTimeAsync(499);
    expect(infos).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(infos).toEqual(['light.a']);
    await vi.advanceTimersByTimeAsync(2000);
    pointer(el, 'pointerup', 1005, 1000);
    expect(infos).toEqual(['light.a']);
    expect(commands()).toEqual([]);
    // the browser's long-press context menu of the same gesture opens nothing more, and is prevented
    expect(contextMenu(el, 1005, 1000).defaultPrevented).toBe(true);
    expect(infos).toEqual(['light.a']);
  });

  it('a press that moved more than 10 px, ended or was cancelled opens nothing at 500 ms', async () => {
    const { el, infos } = await shown();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 1000, 1000);
    pointer(el, 'pointermove', 1000, 1020);
    await vi.advanceTimersByTimeAsync(600);
    pointer(el, 'pointerdown', 3000, 1000);
    pointer(el, 'pointercancel', 3000, 1000);
    await vi.advanceTimersByTimeAsync(600);
    pointer(el, 'pointerdown', 3000, 1000);
    pointer(el, 'pointerleave', 3000, 1000, { pointerType: 'mouse' });
    await vi.advanceTimersByTimeAsync(600);
    expect(infos).toEqual([]);
  });

  it('a long press on a virtual switch or a device without an entity opens nothing (and does not toggle)', async () => {
    const { el, infos, commands } = await shown();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 2000, 500);
    await vi.advanceTimersByTimeAsync(600);
    pointer(el, 'pointerup', 2000, 500);
    pointer(el, 'pointerdown', 500, 2500);
    await vi.advanceTimersByTimeAsync(600);
    pointer(el, 'pointerup', 500, 2500);
    expect(infos).toEqual([]);
    expect(commands()).toEqual([]);
  });

  it('the context menu on a device opens the entity dialog instead of the browser menu; elsewhere it is left alone', async () => {
    const { el, infos, commands } = await shown();
    pointer(el, 'pointerdown', 1000, 1000, { pointerType: 'mouse', button: 2 });
    const onLight = contextMenu(el, 1000, 1000);
    expect(onLight.defaultPrevented).toBe(true);
    expect(infos).toEqual(['light.a']);
    expect(contextMenu(el, 2000, 2000).defaultPrevented).toBe(true);
    expect(infos).toEqual(['light.a', 'switch.relay']);
    // a virtual switch has no Home Assistant entity: nothing opens
    expect(contextMenu(el, 2000, 500).defaultPrevented).toBe(true);
    const empty = contextMenu(el, 2500, 1500);
    expect(empty.defaultPrevented).toBe(false);
    expect(infos).toEqual(['light.a', 'switch.relay']);
    expect(commands()).toEqual([]);
  });

  it('a context menu during a press ends it: the long press and the pointer up do nothing more', async () => {
    const { el, infos, commands } = await shown();
    vi.useFakeTimers();
    pointer(el, 'pointerdown', 1000, 1000);
    await vi.advanceTimersByTimeAsync(300);
    contextMenu(el, 1000, 1000);
    await vi.advanceTimersByTimeAsync(600);
    pointer(el, 'pointerup', 1000, 1000);
    expect(infos).toEqual(['light.a']);
    expect(commands()).toEqual([]);
  });
});

describe('Plan card: command results', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a second tap on the same device is ignored while its command is in flight; another device is not', async () => {
    const { el, pending, commands } = await shown();
    tap(el, 1000, 1000);
    tap(el, 1000, 1000);
    tap(el, 2000, 500);
    expect(commands().map(m => m.device_id)).toEqual(['cl', 'vs']);
    pending[0].resolve({});
    await flush();
    tap(el, 1000, 1000);
    expect(commands().map(m => m.device_id)).toEqual(['cl', 'vs', 'cl']);
    // a failed command frees the device too
    pending[2].reject({ code: 'failed', message: 'boom' });
    await flush();
    tap(el, 1000, 1000);
    expect(commands()).toHaveLength(4);
  });

  it('a failed command shows "<name>: <reason>" under the plan for 5 s, with the worded reasons', async () => {
    const { el, pending } = await shown();
    const status = () => q(el, '[role="status"]')?.textContent?.trim() ?? null;
    expect(q(el, '[role="status"]')).not.toBeNull(); // the live region is there before anything fails
    expect(status()).toBe('');
    /** Lets the rejection reach the card: a macrotask, run by the fake clock once it is installed. */
    let settle = flush;
    const fail = async (err: unknown) => {
      tap(el, 1000, 1000);
      pending[pending.length - 1].reject(err);
      await settle();
      await el.updateComplete;
      return status();
    };
    expect(await fail({ code: 'not_allowed', message: 'x' })).toBe('cl: cannot be switched from here');
    expect(await fail({ code: 'unauthorized', message: 'x' })).toBe('cl: not allowed for this user');
    expect(await fail({ code: 'unavailable', message: 'x' })).toBe('cl: no data from the device');
    expect(await fail({ code: 'not_ready', message: 'x' })).toBe('cl: Home Assistant is still starting');
    expect(await fail({ code: 'failed', message: 'Service light.turn_on timed out' })).toBe('cl: Service light.turn_on timed out');
    expect(await fail({ code: 'not_found', message: 'device gone' })).toBe('cl: device gone');
    expect(lines(el)).toEqual(['cl: device gone']);

    vi.useFakeTimers();
    settle = async () => { await vi.advanceTimersByTimeAsync(0); };
    await fail({ code: 'unavailable', message: 'x' });
    await vi.advanceTimersByTimeAsync(4999);
    expect(status()).toBe('cl: no data from the device');
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(status()).toBe('');
    expect(lines(el)).toEqual([]);
  });

  it('a newer failure replaces the line and gets its own 5 s', async () => {
    const { el, pending } = await shown();
    const status = () => q(el, '[role="status"]')?.textContent?.trim() ?? null;
    vi.useFakeTimers();
    tap(el, 1000, 1000);
    pending[0].reject({ code: 'unavailable', message: 'x' });
    await vi.advanceTimersByTimeAsync(3000);
    tap(el, 2000, 500);
    pending[1].reject({ code: 'failed', message: 'virtual switch loop' });
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(status()).toBe('vs: virtual switch loop');
    await vi.advanceTimersByTimeAsync(4000);
    await el.updateComplete;
    expect(status()).toBe('vs: virtual switch loop');
    await vi.advanceTimersByTimeAsync(1000);
    await el.updateComplete;
    expect(status()).toBe('');
  });
});

describe('Plan card: pointer cursor', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('a mouse over a switchable device shows the pointer cursor; a sensor, empty space, touch or leaving do not', async () => {
    const { el } = await shown();
    const tappable = async () => { await el.updateComplete; return q(el, 'svg.plan')!.classList.contains('tappable'); };
    expect(await tappable()).toBe(false);
    pointer(el, 'pointermove', 1000, 1000, { pointerType: 'mouse' });
    expect(await tappable()).toBe(true);
    pointer(el, 'pointermove', 3000, 1000, { pointerType: 'mouse' });
    expect(await tappable()).toBe(false);
    pointer(el, 'pointermove', 2000, 500, { pointerType: 'mouse' });
    expect(await tappable()).toBe(true);
    pointer(el, 'pointerleave', 2000, 500, { pointerType: 'mouse' });
    expect(await tappable()).toBe(false);
    pointer(el, 'pointermove', 1000, 1000, { pointerType: 'touch' });
    expect(await tappable()).toBe(false);
    pointer(el, 'pointermove', 1000, 1000, { pointerType: 'pen' });
    expect(await tappable()).toBe(false);
    expect(cardCss(el)).toMatch(/svg\.plan\.tappable\s*\{[^}]*cursor:\s*pointer/);
  });
});

describe('firstEntity', () => {
  it('control, then state, then the kind\'s other roles in their order; none for a virtual switch', () => {
    expect(firstEntity(dev('a', 'socket', 0, 0, { power: 'sensor.w', control: 'switch.s' }))).toBe('switch.s');
    expect(firstEntity(dev('b', 'valve', 0, 0, { state: 'valve.v' }))).toBe('valve.v');
    expect(firstEntity(dev('c', 'climate_sensor', 0, 0, { humidity: 'sensor.h', temperature: 'sensor.t' }))).toBe('sensor.t');
    expect(firstEntity(dev('d', 'climate_sensor', 0, 0, { humidity: 'sensor.h' }))).toBe('sensor.h');
    expect(firstEntity(dev('e', 'illuminance_sensor', 0, 0, { sun: 'sun.sun', illuminance: 'sensor.lx' }))).toBe('sensor.lx');
    expect(firstEntity(dev('f', 'illuminance_sensor', 0, 0, { sun: 'sun.sun' }))).toBe('sun.sun');
    expect(firstEntity(dev('g', 'equipment', 0, 0, { voltage: 'sensor.v', power: 'sensor.w' }))).toBe('sensor.w');
    expect(firstEntity(dev('h', 'smart_button', 0, 0, { auto: 'sensor.b', on: 'sensor.a' }, { autoEnabled: true }))).toBe('sensor.a');
    expect(firstEntity(dev('i', 'virtual_switch', 0, 0, { control: 'virtual.i' }))).toBeNull();
    expect(firstEntity(dev('j', 'motion_sensor', 0, 0))).toBeNull();
    expect(firstEntity(dev('k', 'motion_sensor', 0, 0, { motion: '' }))).toBeNull();
  });
});

describe('Plan card: confirmation and background', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  const SOCKET = dev('so', 'socket', 1500, 1500, { control: 'switch.pc' });
  const BOILER_EQ = dev('bo', 'equipment', 3000, 1000, { control: 'switch.boiler' }, { controllable: true });
  const dialog = (el: HTMLElement) => q<HTMLElement>(el, 'dialog.confirm');
  const act = (el: HTMLElement, what: 'cancel' | 'confirm') => q<HTMLButtonElement>(el, `dialog.confirm button[data-act="${what}"]`)!.click();

  async function asking(states: Record<string, unknown>, rules: ModeRule[] = [], traces: Record<string, unknown> = {}) {
    const c = cardConnection(() => new Promise(() => {}));
    const el = await mountCard(hassOf(c.connection, states));
    c.last(VIEW).push(frame(viewPlan([roomLevel([SOCKET, BOILER_EQ, LIGHT, VIRTUAL, WALL_SWITCH])], rules)));
    await el.updateComplete;
    await flush();
    if (c.of(RULES).length) c.last(RULES).push({ full: true, rules: traces });
    await el.updateComplete;
    return { c, el, commands: () => c.sent.filter(m => m.type === COMMAND) };
  }

  it('a tap on an on socket asks "Switch off <name>?" and sends nothing; confirm sends off; an off one asks on', async () => {
    const { el, commands } = await asking({ 'switch.pc': st('on') });
    tap(el, 1500, 1500);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.text')!.textContent).toBe('Switch off so?');
    expect(commands()).toEqual([]);
    act(el, 'confirm');
    expect(commands()).toEqual([{ type: COMMAND, plan_id: 'P1', device_id: 'so', do: 'off' }]);

    const off = await asking({ 'switch.pc': st('off') });
    tap(off.el, 1500, 1500);
    await off.el.updateComplete;
    expect(dialog(off.el)!.querySelector('.text')!.textContent).toBe('Switch on so?');
    act(off.el, 'confirm');
    expect(off.commands().map(m => m.do)).toEqual(['on']);
  });

  it('Cancel sends nothing', async () => {
    const { el, commands } = await asking({ 'switch.pc': st('on') });
    tap(el, 1500, 1500);
    await el.updateComplete;
    act(el, 'cancel');
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(commands()).toEqual([]);
  });

  it('a light and a virtual switch toggle at once, with no dialog; a socket without on / off data too', async () => {
    const { el, commands } = await asking({ 'light.a': st('off'), 'switch.pc': st('unavailable') });
    tap(el, 1500, 1500); // socket, no data
    tap(el, 1500, 1500); // (in flight: ignored)
    tap(el, 2000, 500);  // virtual switch
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(commands().map(m => [m.device_id, m.do])).toEqual([['so', 'toggle'], ['vs', 'toggle']]);
  });

  const BOILER_RULE = { id: 'rb', boiler: { device: 'bo' }, button: true } as unknown as ModeRule;
  const auto = { rb: { status: 'ok', boiler: { mode: 'auto' } } };

  it('the boiler device in auto (enabled rule with a button) adds the note; manual, no button, disabled and no trace do not', async () => {
    const note = async (rule: ModeRule, traces: Record<string, unknown>) => {
      document.body.innerHTML = '';
      const { el } = await asking({ 'switch.boiler': st('on') }, [rule], traces);
      tap(el, 3000, 1000);
      await el.updateComplete;
      return dialog(el)!.querySelector('.note')?.textContent ?? null;
    };
    expect(await note(BOILER_RULE, auto)).toBe('"rb" is in auto: switching by hand makes it manual.');
    expect(await note(BOILER_RULE, { rb: { status: 'ok', boiler: { mode: 'manual' } } })).toBeNull();
    expect(await note({ ...BOILER_RULE, button: undefined } as ModeRule, auto)).toBeNull();
    expect(await note({ ...BOILER_RULE, enabled: false } as ModeRule, auto)).toBeNull();
    expect(await note(BOILER_RULE, {})).toBeNull();
  });

  it('a detached card shows no dialog when attached again and sent nothing', async () => {
    const { el, commands } = await asking({ 'switch.pc': st('on') });
    tap(el, 1500, 1500);
    await el.updateComplete;
    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(commands()).toEqual([]);
  });

  it('the plan svg has no background; the palette background is the card colour', async () => {
    const { el } = await asking({ 'switch.pc': st('on') });
    expect(q(el, 'svg.plan')!.getAttribute('style')).not.toContain('background');
    expect(cardPalette(false).background).toBe(`var(--ha-card-background, var(--card-background-color, ${paletteFor(false).background}))`);
    expect(cardPalette(true).background).toContain(paletteFor(true).background);
    expect(cardPalette(true).wall).toBe(paletteFor(true).wall);
  });
});

describe('Plan card: confirmation details', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  const dialog = (el: HTMLElement) => q<HTMLElement>(el, 'dialog.confirm');
  const BO = dev('bo', 'equipment', 3000, 1000, { control: 'switch.boiler' }, { controllable: true });
  const FAN = dev('fan', 'exhaust_fan', 1500, 1500, { control: 'switch.fan' });
  const WL = dev('wl', 'wall_light', 1000, 1000, { control: 'switch.wl' });
  const rule = (id: string, over: Record<string, unknown>) => ({ id, boiler: { device: 'bo' }, button: true, ...over }) as unknown as ModeRule;

  async function mount(rules: ModeRule[], traces: Record<string, unknown>, states: Record<string, unknown>) {
    const pending: Pending[] = [];
    const c = cardConnection(msg => new Promise((resolve, reject) => { pending.push({ msg, resolve, reject }); }));
    const el = await mountCard(hassOf(c.connection, states));
    c.last(VIEW).push(frame(viewPlan([roomLevel([BO, FAN, WL])], rules)));
    await el.updateComplete;
    await flush();
    if (c.of(RULES).length) c.last(RULES).push({ full: true, rules: traces });
    await el.updateComplete;
    return { el, pending, commands: () => c.sent.filter(m => m.type === COMMAND) };
  }

  it('the note comes from the first rule that qualifies on all counts (a disabled rule before an enabled one in auto)', async () => {
    const auto = { status: 'ok', boiler: { mode: 'auto' } };
    const { el } = await mount([rule('r1', { enabled: false, name: 'Old' }), rule('r2', { name: 'New' })], { r1: auto, r2: auto }, { 'switch.boiler': st('on') });
    tap(el, 3000, 1000);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.note')!.textContent).toBe('"New" is in auto: switching by hand makes it manual.');
  });

  it('controllable equipment with a state and an exhaust fan ask; a wall light toggles at once', async () => {
    const { el, commands } = await mount([], {}, { 'switch.boiler': st('off'), 'switch.fan': st('on'), 'switch.wl': st('on') });
    tap(el, 3000, 1000);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.text')!.textContent).toBe('Switch on bo?');
    q<HTMLButtonElement>(el, 'button[data-act="cancel"]')!.click();
    await el.updateComplete;
    tap(el, 1500, 1500);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.text')!.textContent).toBe('Switch off fan?');
    expect(commands()).toEqual([]);
    q<HTMLButtonElement>(el, 'button[data-act="cancel"]')!.click();
    await el.updateComplete;
    tap(el, 1000, 1000);
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(commands().map(m => [m.device_id, m.do])).toEqual([['wl', 'toggle']]);
  });

  it('no question while a command for the device is in flight', async () => {
    const { el, commands } = await mount([], {}, { 'switch.fan': st('on') });
    tap(el, 1500, 1500);
    await el.updateComplete;
    q<HTMLButtonElement>(el, 'button[data-act="confirm"]')!.click();
    await el.updateComplete;
    expect(commands()).toHaveLength(1);
    tap(el, 1500, 1500);
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(commands()).toHaveLength(1);
  });
});
