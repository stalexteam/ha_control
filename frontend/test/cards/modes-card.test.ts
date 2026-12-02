// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PlanStudioModesCard } from '../../src/cards/modes-card';
import type { RuleTrace } from '../../src/live/rules-feed';
import type { ViewRule, ViewSwitch } from '../../src/live/view-feed';
import {
  NOT_READY, RULES, VIEW, VIRTUAL, cardConnection, flush, frame, hassOf, lines, message, mountModesCard, q, qa, roomLevel, st,
  viewPlan,
} from './helpers';

const PRESS = 'plan_studio/rule/press';
const COMMAND = 'plan_studio/device/command';

const KITCHEN: ViewRule = {
  id: 'r-kitchen', name: 'Light Kitchen', button: true, device: { id: 'l-k', name: 'Kitchen light', entity: 'light.kitchen' },
  motionLight: { light: 'l-k', sensors: ['m-k'] },
};
const HALL: ViewRule = {
  id: 'r-hall', name: 'Light Hall', button: true, device: { id: 'l-h', name: 'Hall light', entity: 'light.hall' },
  motionLight: { light: 'l-h', sensors: ['m-h'] },
};
/** No button: always auto. */
const WC: ViewRule = {
  id: 'r-wc', name: 'Light WC', device: { id: 'l-w', name: 'WC light', entity: 'light.wc' }, motionLight: { light: 'l-w', sensors: ['m-w'] },
};
const BALCONY: ViewRule = {
  id: 'r-bal', name: 'Light Balcony', enabled: false, button: true, device: { id: 'l-b', name: 'Balcony light', entity: 'light.balcony' },
  motionLight: { light: 'l-b', sensors: ['m-b'] },
};
/** The boiler is not on the plan: the view still carries its name and entity. */
const BOILER: ViewRule = {
  id: 'r-boiler', name: 'Cost effective boiler', button: true, device: { id: 'b', name: 'Boiler', entity: 'switch.boiler' }, boiler: { device: 'b' },
};
const SLEEP: ViewSwitch = { id: 'v-sleep', name: 'Sleep' };
const GUESTS: ViewSwitch = { id: 'v-guests', name: 'Guests' };
const RULE_LIST = [KITCHEN, HALL, WC, BALCONY, BOILER];
const SWITCHES = [SLEEP, GUESTS];
const STATES = { 'light.kitchen': st('on'), 'light.hall': st('off'), 'light.wc': st('on'), 'light.balcony': st('off'), 'switch.boiler': st('on') };

const mlTrace = (mode: 'auto' | 'manual', over: Partial<RuleTrace> = {}): RuleTrace => ({
  status: 'ok', verdict: mode === 'auto' ? true : null, inputs: [], unknownInputs: 0,
  motionLight: { mode, motion: true, sensors: [], dark: true, light: 'on' }, ...over,
});
const boilerTrace = (mode: 'auto' | 'manual'): RuleTrace => ({
  status: 'ok', verdict: true, inputs: [], unknownInputs: 0,
  boiler: { mode, phase: mode === 'auto' ? 'heating' : null, grid: null, boilerW: 0, headroom: null, relay: 'on' },
});
const TRACES: Record<string, RuleTrace> = {
  'r-kitchen': mlTrace('auto'), 'r-hall': mlTrace('manual'), 'r-wc': mlTrace('auto'), 'r-boiler': boilerTrace('auto'),
};

const view = (rules: ViewRule[] = RULE_LIST, switches: ViewSwitch[] = SWITCHES, id = 'P1') => viewPlan([roomLevel([])], rules, id, switches);

/** A deferred answer of a sent message, settled by the test. */
interface Pending { msg: Record<string, unknown>; resolve(v: unknown): void; reject(e: unknown): void }

/** A modes card with the view shown, the rules frame and the virtual states pushed (when those feeds run). */
async function shown(opts: {
  rules?: ViewRule[]; switches?: ViewSwitch[]; states?: Record<string, unknown>; config?: Record<string, unknown>;
  traces?: Record<string, RuleTrace> | null; virtual?: Record<string, 'on' | 'off'> | null;
} = {}) {
  const pending: Pending[] = [];
  const c = cardConnection(msg => new Promise((resolve, reject) => { pending.push({ msg, resolve, reject }); }));
  const hass = hassOf(c.connection, opts.states ?? STATES);
  const el = await mountModesCard(hass, opts.config);
  c.last(VIEW).push(frame(view(opts.rules, opts.switches)));
  await el.updateComplete;
  await flush();
  const traces = opts.traces === undefined ? TRACES : opts.traces;
  if (traces && c.of(RULES).length) c.last(RULES).push({ full: true, rules: traces });
  const virtual = opts.virtual === undefined ? { 'v-sleep': 'on', 'v-guests': 'off' } : opts.virtual;
  if (virtual && c.of(VIRTUAL).length) c.last(VIRTUAL).push({ states: virtual });
  await el.updateComplete;
  const sent = (type: string) => c.sent.filter(m => m.type === type);
  return { c, el, hass, pending, sent };
}

const rowIds = (el: HTMLElement) => qa(el, '.row').map(r => r.getAttribute('data-id'));
const row = (el: HTMLElement, id: string) => {
  const found = q<HTMLElement>(el, `.row[data-id="${id}"]`);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const stateLine = (el: HTMLElement, id: string) => row(el, id).querySelector('.state')?.textContent?.trim() ?? null;
const modeButton = (el: HTMLElement, id: string, mode: 'auto' | 'manual') => row(el, id).querySelector<HTMLButtonElement>(`.mode button[data-mode="${mode}"]`);
const pressed = (el: HTMLElement, id: string) => (['auto', 'manual'] as const).filter(m => modeButton(el, id, m)?.getAttribute('aria-pressed') === 'true');
const toggleOf = (el: HTMLElement, id: string) => row(el, id).querySelector<HTMLInputElement>('input[role="switch"]');
/** A click on a native checkbox: it flips and fires change (the browser's activation behaviour). */
function click(input: HTMLInputElement): void {
  input.click();
}
const status = (el: HTMLElement) => q(el, '[role="status"]')?.textContent?.trim() ?? null;

describe('Modes card: rows', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('the rules with a mode in plan order, then the virtual switches in plan order; names, icons by kind', async () => {
    const { el } = await shown();
    expect(rowIds(el)).toEqual(['r-kitchen', 'r-hall', 'r-wc', 'r-bal', 'r-boiler', 'v-sleep', 'v-guests']);
    expect(qa(el, '.row .name').map(n => n.textContent?.trim())).toEqual(
      ['Light Kitchen', 'Light Hall', 'Light WC', 'Light Balcony', 'Cost effective boiler', 'Sleep', 'Guests']);
    expect(qa(el, '.row').map(r => r.querySelector('svg.icon')?.getAttribute('data-kind'))).toEqual(
      ['light', 'light', 'light', 'light', 'boiler', 'switch', 'switch']);
    // the icon of a device that is on is marked
    expect(row(el, 'r-kitchen').querySelector('svg.icon')!.classList.contains('on')).toBe(true);
    expect(row(el, 'r-hall').querySelector('svg.icon')!.classList.contains('on')).toBe(false);
    expect(row(el, 'v-sleep').querySelector('svg.icon')!.classList.contains('on')).toBe(true);
  });

  it('every state line: mode from the rules feed and the device state from hass.states', async () => {
    const noSensors: ViewRule = { ...KITCHEN, id: 'r-ns', name: 'No sensors', motionLight: { light: 'l-k', sensors: [] } };
    const noSensorsAlways: ViewRule = { ...WC, id: 'r-nsa', name: 'No sensors, no button', motionLight: { light: 'l-w', sensors: [] } };
    const fresh: ViewRule = { ...KITCHEN, id: 'r-new', name: 'Not traced yet' };
    const { el } = await shown({
      rules: [...RULE_LIST, noSensors, noSensorsAlways, fresh],
      traces: { ...TRACES, 'r-ns': mlTrace('auto', { verdict: null }), 'r-nsa': mlTrace('auto', { verdict: null }) },
    });
    expect(stateLine(el, 'r-kitchen')).toBe('auto · on');
    expect(stateLine(el, 'r-hall')).toBe('manual · off');
    expect(stateLine(el, 'r-wc')).toBe('always auto · on');
    expect(stateLine(el, 'r-bal')).toBe('disabled · off');
    expect(stateLine(el, 'r-boiler')).toBe('auto · on');
    expect(stateLine(el, 'r-ns')).toBe('auto (no sensors) · on');
    expect(stateLine(el, 'r-nsa')).toBe('always auto (no sensors) · on');
    expect(stateLine(el, 'r-new')).toBe('… · on');
    expect(stateLine(el, 'v-sleep')).toBe('on');
    expect(stateLine(el, 'v-guests')).toBe('off');
  });

  it('a manual rule without sensors is plainly manual', async () => {
    const noSensors: ViewRule = { ...KITCHEN, motionLight: { light: 'l-k', sensors: [] } };
    const { el } = await shown({ rules: [noSensors], traces: { 'r-kitchen': mlTrace('manual') } });
    expect(stateLine(el, 'r-kitchen')).toBe('manual · on');
  });

  it('no data: a missing state, unavailable, unknown, an unbound device, a missing device, a virtual switch without state', async () => {
    const unbound: ViewRule = { ...BOILER, id: 'r-unbound', name: 'Unbound boiler', device: { id: 'b2', name: 'Boiler 2', entity: null } };
    const missing: ViewRule = { ...HALL, id: 'r-missing', name: 'Missing light', device: null };
    const { el } = await shown({
      rules: [KITCHEN, HALL, WC, unbound, missing], states: { 'light.hall': st('unavailable'), 'light.wc': st('unknown') }, virtual: { 'v-sleep': 'on' },
    });
    expect(stateLine(el, 'r-kitchen')).toBe('auto · no data');
    expect(stateLine(el, 'r-hall')).toBe('manual · no data');
    expect(stateLine(el, 'r-wc')).toBe('always auto · no data');
    expect(stateLine(el, 'r-unbound')).toBe('… · no data');
    expect(stateLine(el, 'r-missing')).toBe('… · no data');
    expect(stateLine(el, 'v-guests')).toBe('no data');
    for (const id of ['r-kitchen', 'r-hall', 'r-wc', 'r-unbound', 'r-missing', 'v-guests']) expect(toggleOf(el, id)!.disabled).toBe(true);
    expect(toggleOf(el, 'v-sleep')!.disabled).toBe(false);
  });

  it('Review Focus 5: a boiler that is not on the plan has its row with its state and an enabled toggle; an unbound one shows no data and a disabled toggle', async () => {
    const unbound: ViewRule = { ...BOILER, id: 'r-unbound', name: 'Unbound boiler', device: { id: 'b2', name: 'Boiler 2', entity: null } };
    const { el, sent } = await shown({ rules: [BOILER, unbound], traces: { 'r-boiler': boilerTrace('manual'), 'r-unbound': boilerTrace('auto') } });
    expect(stateLine(el, 'r-boiler')).toBe('manual · on');
    expect(toggleOf(el, 'r-boiler')!.disabled).toBe(false);
    expect(toggleOf(el, 'r-boiler')!.getAttribute('aria-label')).toBe('Boiler');
    click(toggleOf(el, 'r-boiler')!);
    await el.updateComplete;
    expect(sent(COMMAND)).toEqual([]); // the boiler's switch asks first
    q<HTMLButtonElement>(el, 'dialog.confirm button[data-act="confirm"]')!.click();
    expect(sent(COMMAND)).toEqual([{ type: COMMAND, plan_id: 'P1', device_id: 'b', do: 'off' }]);
    expect(stateLine(el, 'r-unbound')).toBe('auto · no data');
    expect(toggleOf(el, 'r-unbound')!.disabled).toBe(true);
    click(toggleOf(el, 'r-unbound')!);
    expect(sent(COMMAND)).toHaveLength(1);
  });

  it('a trace with status error gives the alert mark with the error text as its title', async () => {
    const { el, c } = await shown({ traces: { ...TRACES, 'r-wc': mlTrace('auto', { status: 'error', reason: 'target unavailable' }) } });
    const alert = row(el, 'r-wc').querySelector('.alert');
    expect(alert).not.toBeNull();
    expect(alert!.getAttribute('title')).toBe('target unavailable');
    expect(qa(el, '.alert')).toHaveLength(1);
    c.last(RULES).push({ full: false, rules: { 'r-wc': mlTrace('auto') } });
    await el.updateComplete;
    expect(qa(el, '.alert')).toHaveLength(0);
  });

  it('a new view frame with another rule or switch shows it without a reload (Review Focus 6); the rules feed starts with the first mode rule', async () => {
    const { c, el } = await shown({ rules: [], switches: [SLEEP] });
    expect(rowIds(el)).toEqual(['v-sleep']);
    expect(c.of(RULES)).toHaveLength(0);
    c.last(VIEW).push(frame(view([KITCHEN], [SLEEP, GUESTS])));
    await el.updateComplete;
    expect(rowIds(el)).toEqual(['r-kitchen', 'v-sleep', 'v-guests']);
    expect(c.of(RULES).map(s => s.msg)).toEqual([{ type: RULES, plan_id: 'P1' }]);
    expect(stateLine(el, 'r-kitchen')).toBe('… · on');
    c.last(RULES).push({ full: true, rules: TRACES });
    await el.updateComplete;
    expect(stateLine(el, 'r-kitchen')).toBe('auto · on');
    // a removed rule goes away
    c.last(VIEW).push(frame(view([], [GUESTS])));
    await el.updateComplete;
    expect(rowIds(el)).toEqual(['v-guests']);
  });

  it('the view\'s rules without a mode (0.34.0 lists every rule) give no row and start no rules feed', async () => {
    const cond: ViewRule = { id: 'r-cond', name: 'Leak Main', zoneId: null, kind: 'condition' };
    const vent: ViewRule = { id: 'r-vent', name: 'Vent', zoneId: 'z1', kind: 'vent', enabled: false };
    const { el } = await shown({ rules: [cond, KITCHEN, vent] });
    expect(rowIds(el)).toEqual(['r-kitchen', 'v-sleep', 'v-guests']);
    const only = await shown({ rules: [cond, vent], switches: [] });
    expect(message(only.el)).toBe('Nothing to show: no automation with a mode and no virtual switch');
    expect(only.c.of(RULES)).toHaveLength(0);
  });

  it('hide: the listed rules and switches are not shown; an id that does not exist does no harm', async () => {
    const { el } = await shown({ config: { hide: ['r-hall', 'v-sleep', 'gone', 7] } });
    expect(rowIds(el)).toEqual(['r-kitchen', 'r-wc', 'r-bal', 'r-boiler', 'v-guests']);
  });

  it('the feeds run only for what is shown: no rules feed when every rule is hidden, no virtual feed without a shown switch', async () => {
    const noRules = await shown({ config: { hide: RULE_LIST.map(r => r.id) } });
    expect(noRules.c.of(RULES)).toHaveLength(0);
    expect(noRules.c.of(VIRTUAL).map(s => s.msg)).toEqual([{ type: VIRTUAL, plan_id: 'P1' }]);
    const noSwitches = await shown({ config: { hide: ['v-sleep', 'v-guests'] } });
    expect(noSwitches.c.of(RULES).map(s => s.msg)).toEqual([{ type: RULES, plan_id: 'P1' }]);
    expect(noSwitches.c.of(VIRTUAL)).toHaveLength(0);
    const none = await shown({ rules: [], switches: [] });
    expect([none.c.of(RULES).length, none.c.of(VIRTUAL).length]).toEqual([0, 0]);
  });

  it('the empty message for a plan without rows; every row hidden says so', async () => {
    const { el } = await shown({ rules: [], switches: [] });
    expect(message(el)).toBe('Nothing to show: no automation with a mode and no virtual switch');
    expect(qa(el, '.row')).toHaveLength(0);
    const hidden = await shown({ rules: [KITCHEN], switches: [], config: { hide: ['r-kitchen'] } });
    expect(message(hidden.el)).toBe('Every row is hidden in the card settings');
  });
});

describe('Modes card: mode buttons', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('Auto | Manual only for an enabled rule with a button; the pressed one follows the trace', async () => {
    const { el } = await shown();
    expect(modeButton(el, 'r-kitchen', 'auto')!.textContent?.trim()).toBe('Auto');
    expect(modeButton(el, 'r-kitchen', 'manual')!.textContent?.trim()).toBe('Manual');
    expect(pressed(el, 'r-kitchen')).toEqual(['auto']);
    expect(pressed(el, 'r-hall')).toEqual(['manual']);
    expect(pressed(el, 'r-boiler')).toEqual(['auto']);
    expect(modeButton(el, 'r-kitchen', 'manual')!.getAttribute('aria-pressed')).toBe('false');
    // no button (always auto), disabled, a virtual switch: no mode control
    for (const id of ['r-wc', 'r-bal', 'v-sleep']) expect(row(el, id).querySelector('.mode')).toBeNull();
  });

  it('a press of the other mode sends plan_studio/rule/press; Manual while manual sends nothing; the mode shown stays the trace\'s', async () => {
    const { el, c, pending, sent } = await shown();
    modeButton(el, 'r-hall', 'manual')!.click(); // manual while manual: nothing
    expect(sent(PRESS)).toEqual([]);
    modeButton(el, 'r-kitchen', 'manual')!.click();
    modeButton(el, 'r-hall', 'auto')!.click();
    modeButton(el, 'r-boiler', 'manual')!.click();
    expect(sent(PRESS)).toEqual([
      { type: PRESS, plan_id: 'P1', rule_id: 'r-kitchen', do: 'manual' },
      { type: PRESS, plan_id: 'P1', rule_id: 'r-hall', do: 'auto' },
      { type: PRESS, plan_id: 'P1', rule_id: 'r-boiler', do: 'manual' },
    ]);
    // a press never switches the device
    expect(sent(COMMAND)).toEqual([]);
    pending[0].resolve({});
    await flush();
    await el.updateComplete;
    expect(pressed(el, 'r-kitchen')).toEqual(['auto']); // no optimistic switch
    c.last(RULES).push({ full: false, rules: { 'r-kitchen': mlTrace('manual') } });
    await el.updateComplete;
    expect(pressed(el, 'r-kitchen')).toEqual(['manual']);
    expect(stateLine(el, 'r-kitchen')).toBe('manual · on');
  });

  it('while a press of a rule is in flight further presses of that rule are ignored; another rule is not', async () => {
    const { el, pending, sent } = await shown();
    modeButton(el, 'r-kitchen', 'manual')!.click();
    modeButton(el, 'r-kitchen', 'manual')!.click();
    modeButton(el, 'r-hall', 'auto')!.click();
    expect(sent(PRESS).map(m => m.rule_id)).toEqual(['r-kitchen', 'r-hall']);
    pending[0].reject({ code: 'failed', message: 'x' });
    await flush();
    modeButton(el, 'r-kitchen', 'manual')!.click();
    expect(sent(PRESS).map(m => m.rule_id)).toEqual(['r-kitchen', 'r-hall', 'r-kitchen']);
  });

  it('without a trace neither is pressed and both send', async () => {
    const { el, sent } = await shown({ rules: [KITCHEN], traces: null });
    expect(pressed(el, 'r-kitchen')).toEqual([]);
    modeButton(el, 'r-kitchen', 'auto')!.click();
    expect(sent(PRESS)).toEqual([{ type: PRESS, plan_id: 'P1', rule_id: 'r-kitchen', do: 'auto' }]);
  });
});

describe('Modes card: Auto while auto', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('Auto sends one press while the rule is in auto and stays pressed; a second click while it is unresolved sends nothing more', async () => {
    const { el, sent, pending } = await shown();
    expect(pressed(el, 'r-kitchen')).toEqual(['auto']);
    modeButton(el, 'r-kitchen', 'auto')!.click();
    modeButton(el, 'r-kitchen', 'auto')!.click();
    expect(sent(PRESS)).toEqual([{ type: PRESS, plan_id: 'P1', rule_id: 'r-kitchen', do: 'auto' }]);
    pending[0].resolve({});
    await flush();
    expect(pressed(el, 'r-kitchen')).toEqual(['auto']);
    modeButton(el, 'r-kitchen', 'auto')!.click();
    expect(sent(PRESS)).toHaveLength(2);
  });
});

describe('Modes card: confirmation', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  const dialog = (el: HTMLElement) => q<HTMLElement>(el, 'dialog.confirm');
  const act = (el: HTMLElement, what: 'cancel' | 'confirm') => q<HTMLButtonElement>(el, `dialog.confirm button[data-act="${what}"]`)!.click();

  it('the boiler switch asks; the checkbox keeps the real state; confirm sends the asked action, Cancel nothing', async () => {
    const { el, sent, hass } = await shown();
    click(toggleOf(el, 'r-boiler')!);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.text')!.textContent).toBe('Switch off Boiler?');
    expect(dialog(el)!.querySelector('.note')!.textContent).toBe('"Cost effective boiler" is in auto: switching by hand makes it manual.');
    expect(sent(COMMAND)).toEqual([]);
    expect(toggleOf(el, 'r-boiler')!.checked).toBe(true);
    act(el, 'cancel');
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(sent(COMMAND)).toEqual([]);
    expect(toggleOf(el, 'r-boiler')!.checked).toBe(true);
    // an off boiler: switch on
    el.hass = { ...hass, states: { ...STATES, 'switch.boiler': st('off') } };
    await el.updateComplete;
    click(toggleOf(el, 'r-boiler')!);
    await el.updateComplete;
    expect(dialog(el)!.querySelector('.text')!.textContent).toBe('Switch on Boiler?');
    act(el, 'confirm');
    expect(sent(COMMAND)).toEqual([{ type: COMMAND, plan_id: 'P1', device_id: 'b', do: 'on' }]);
  });

  it('the note only for an enabled boiler rule with a button in auto', async () => {
    const noButton: ViewRule = { ...BOILER, button: undefined };
    delete (noButton as { button?: true }).button;
    const cases: [ViewRule, 'auto' | 'manual' | null][] = [
      [BOILER, 'manual'], [noButton, 'auto'], [{ ...BOILER, enabled: false }, 'auto'], [BOILER, null],
    ];
    for (const [rule, mode] of cases) {
      document.body.innerHTML = '';
      const { el } = await shown({ rules: [rule], traces: mode ? { 'r-boiler': boilerTrace(mode) } : {} });
      click(toggleOf(el, 'r-boiler')!);
      await el.updateComplete;
      expect(dialog(el)!.querySelector('.text')).not.toBeNull();
      expect(dialog(el)!.querySelector('.note')).toBeNull();
    }
  });

  it('a light motion control row and a virtual switch row send toggle at once, no dialog', async () => {
    const { el, sent } = await shown();
    click(toggleOf(el, 'r-kitchen')!);
    click(toggleOf(el, 'v-sleep')!);
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(sent(COMMAND).map(m => m.do)).toEqual(['toggle', 'toggle']);
  });

  it('a detached card shows no dialog when attached again', async () => {
    const { el, sent } = await shown();
    click(toggleOf(el, 'r-boiler')!);
    await el.updateComplete;
    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;
    expect(dialog(el)).toBeNull();
    expect(sent(COMMAND)).toEqual([]);
  });
});

describe('Modes card: switches', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a mode rule\'s toggle and a virtual switch: role switch, checked = on, a click sends the hand command toggle and keeps the real state', async () => {
    const { el, sent, c, hass } = await shown();
    const light = toggleOf(el, 'r-kitchen')!;
    expect(light.type).toBe('checkbox');
    expect([light.checked, light.getAttribute('aria-checked')]).toEqual([true, 'true']);
    expect([toggleOf(el, 'r-hall')!.checked, toggleOf(el, 'r-hall')!.getAttribute('aria-checked')]).toEqual([false, 'false']);
    expect(light.getAttribute('aria-label')).toBe('Kitchen light');
    click(light);
    expect(light.checked).toBe(true); // not optimistic: the real state until hass says otherwise
    click(toggleOf(el, 'v-sleep')!);
    expect(toggleOf(el, 'v-sleep')!.checked).toBe(true);
    expect(sent(COMMAND)).toEqual([
      { type: COMMAND, plan_id: 'P1', device_id: 'l-k', do: 'toggle' },
      { type: COMMAND, plan_id: 'P1', device_id: 'v-sleep', do: 'toggle' },
    ]);
    // the mode is never pressed by a toggle
    expect(sent(PRESS)).toEqual([]);
    el.hass = { ...hass, states: { ...STATES, 'light.kitchen': st('off') } };
    c.last(VIRTUAL).push({ states: { 'v-sleep': 'off', 'v-guests': 'off' } });
    await el.updateComplete;
    expect([toggleOf(el, 'r-kitchen')!.checked, toggleOf(el, 'r-kitchen')!.getAttribute('aria-checked')]).toEqual([false, 'false']);
    expect(toggleOf(el, 'v-sleep')!.checked).toBe(false);
    expect(stateLine(el, 'v-sleep')).toBe('off');
  });

  it('while a toggle of a row is in flight further clicks on that row are ignored', async () => {
    const { el, pending, sent } = await shown();
    click(toggleOf(el, 'r-kitchen')!);
    click(toggleOf(el, 'r-kitchen')!);
    click(toggleOf(el, 'v-guests')!);
    expect(sent(COMMAND).map(m => m.device_id)).toEqual(['l-k', 'v-guests']);
    expect(toggleOf(el, 'r-kitchen')!.checked).toBe(true);
    pending[0].resolve({});
    await flush();
    click(toggleOf(el, 'r-kitchen')!);
    expect(sent(COMMAND).map(m => m.device_id)).toEqual(['l-k', 'v-guests', 'l-k']);
  });
});

describe('Modes card: failed commands', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('"<row name>: <reason>" under the list for 5 s; the Plan card\'s words, and not_allowed of a press = the server message', async () => {
    const { el, pending } = await shown();
    expect(q(el, '[role="status"]')).not.toBeNull();
    expect(status(el)).toBe('');
    const settle = async () => { await flush(); await el.updateComplete; };
    click(toggleOf(el, 'r-kitchen')!);
    pending.at(-1)!.reject({ code: 'not_allowed', message: 'x' });
    await settle();
    expect(status(el)).toBe('Light Kitchen: cannot be switched from here');
    modeButton(el, 'r-kitchen', 'manual')!.click();
    pending.at(-1)!.reject({ code: 'not_allowed', message: 'x' });
    await settle();
    expect(status(el)).toBe('Light Kitchen: x');  // not_allowed of a press shows the server's own message
    modeButton(el, 'r-hall', 'auto')!.click();
    pending.at(-1)!.reject({ code: 'unavailable', message: 'x' });
    await settle();
    expect(status(el)).toBe('Light Hall: no data from the device');
    click(toggleOf(el, 'v-sleep')!);
    pending.at(-1)!.reject({ code: 'failed', message: 'virtual switch loop' });
    await settle();
    expect(status(el)).toBe('Sleep: virtual switch loop');
    modeButton(el, 'r-boiler', 'manual')!.click();
    pending.at(-1)!.reject({ code: 'not_ready', message: 'x' });
    await settle();
    expect(status(el)).toBe('Cost effective boiler: Home Assistant is still starting');
    expect(lines(el)).toEqual(['Cost effective boiler: Home Assistant is still starting']);

    vi.useFakeTimers();
    modeButton(el, 'r-boiler', 'manual')!.click();
    pending.at(-1)!.reject({ code: 'not_found', message: 'rule gone' });
    await vi.advanceTimersByTimeAsync(0);
    await el.updateComplete;
    expect(status(el)).toBe('Cost effective boiler: rule gone');
    await vi.advanceTimersByTimeAsync(4999);
    expect(status(el)).toBe('Cost effective boiler: rule gone');
    await vi.advanceTimersByTimeAsync(1);
    await el.updateComplete;
    expect(status(el)).toBe('');
  });
});

describe('Modes card: messages, lifecycle and render economy', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('loading, no plan, plan not found (the Plan card\'s messages); a feed error and the reload line', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    const el = await mountModesCard(hassOf(c.connection));
    expect(message(el)).toBe('Loading…');
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(message(el)).toBe('No plan yet: create one in Plan Studio');
    el.setConfig({ type: 'custom:plan-studio-modes-card', plan: 'X' });
    await el.updateComplete;
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'X' });
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(message(el)).toBe('Plan not found');
    c.last(VIEW).push(frame(view([KITCHEN], []), '99.0.0'));
    await el.updateComplete;
    expect(message(el)).toBeNull();
    expect(lines(el)).toEqual(['Plan Studio was updated: reload the page']);

    const d = cardConnection();
    d.failWith(NOT_READY);
    const failing = await mountModesCard(hassOf(d.connection));
    await vi.advanceTimersByTimeAsync(0);
    await failing.updateComplete;
    expect(lines(failing)).toEqual(['Not ready']);
  });

  it('a new hass re-renders only for a shown rule\'s device entity, the theme or the connection', async () => {
    const { el, c, hass } = await shown({ config: { hide: ['r-hall'] } });
    const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
    el.hass = { ...hass, states: { ...STATES, 'sensor.elsewhere': st('1') } };
    await el.updateComplete;
    el.hass = { ...el.hass!, states: { ...el.hass!.states, 'light.hall': st('on') } }; // hidden
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();
    el.hass = { ...el.hass!, states: { ...el.hass!.states, 'switch.boiler': st('off') } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    el.hass = { ...el.hass!, themes: { darkMode: true } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(2);
    const d = cardConnection();
    el.hass = { ...el.hass!, connection: d.connection };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(3);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    expect(d.of(VIEW)).toHaveLength(1);
  });

  it('the feeds stop when the card is detached and start again when it is attached; no hass, no feeds', async () => {
    const { c, el } = await shown();
    expect(c.subs.map(s => s.type)).toEqual([VIEW, RULES, VIRTUAL]);
    el.remove();
    expect(c.subs.map(s => s.unsub.mock.calls.length)).toEqual([1, 1, 1]);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(2);
    expect(message(el)).toBe('Loading…');

    const bare = await mountModesCard(undefined);
    expect(message(bare)).toBe('Loading…');
  });

  it('the header is the title when set', async () => {
    const { el } = await shown({ config: { title: 'Modes' } });
    expect((q(el, 'ha-card') as HTMLElement & { header?: string }).header).toBe('Modes');
  });
});

describe('Modes card: card contract', () => {
  it('setConfig rejects only a non-object; the stub config is empty; grid options; the editor; a card size by rows', async () => {
    document.body.innerHTML = '';
    const el = document.createElement('plan-studio-modes-card');
    expect(el).toBeInstanceOf(PlanStudioModesCard);
    for (const bad of [null, undefined, 'x', 3, ['a']]) expect(() => el.setConfig(bad)).toThrow();
    expect(() => el.setConfig({ type: 'custom:plan-studio-modes-card', plan: 'P1', title: 'Modes', hide: ['a'] })).not.toThrow();
    expect(PlanStudioModesCard.getStubConfig()).toEqual({});
    expect(el.getGridOptions()).toEqual({ columns: 12, rows: 'auto', min_columns: 6 });
    expect(PlanStudioModesCard.getConfigElement().tagName.toLowerCase()).toBe('plan-studio-modes-card-editor');
    expect(el.getCardSize()).toBeGreaterThan(0);
    const few = await shown({ rules: [KITCHEN], switches: [] });
    const many = await shown();
    expect(many.el.getCardSize()).toBeGreaterThan(few.el.getCardSize());
  });
});

describe('Modes card: older server and nameless rules', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('a view without switches (a server not yet restarted) still renders its rules and the reload line', async () => {
    const c = cardConnection();
    const el = await mountModesCard(hassOf(c.connection, STATES));
    const { switches: _omitted, ...old } = view([KITCHEN], []);
    c.last(VIEW).push(frame(old as never, '99.0.0'));
    await el.updateComplete;
    expect(rowIds(el)).toEqual(['r-kitchen']);
    expect(lines(el)).toEqual(['Plan Studio was updated: reload the page']);
  });

  it('a rule without a name shows the device name, then the rule id, in its row and in a failure line', async () => {
    const nameless: ViewRule = { ...KITCHEN, id: 'r-k2', name: '' };
    const bare: ViewRule = { ...HALL, id: 'r-bare', name: '', device: null };
    const { el, pending } = await shown({ rules: [nameless, bare], switches: [] });
    expect(row(el, 'r-k2').querySelector('.name')?.textContent?.trim()).toBe('Kitchen light');
    expect(row(el, 'r-bare').querySelector('.name')?.textContent?.trim()).toBe('r-bare');
    modeButton(el, 'r-k2', 'manual')!.click();
    pending.at(-1)!.reject({ code: 'not_ready', message: 'x' });
    await flush();
    await el.updateComplete;
    expect(status(el)).toBe('Kitchen light: Home Assistant is still starting');
  });
});
