// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render as litRender } from 'lit';
import { PlanStudioRulesCard } from '../../src/cards/rules-card';
import { renderRulesPanel } from '../../src/panel/rules-panel';
import { wordErrors, type RuleTrace } from '../../src/live/rules-feed';
import type { ViewPlan, ViewRule } from '../../src/live/view-feed';
import type { Level, Rule, Zone } from '../../src/model/types';
import { rectRoomLevel } from '../fixtures';
import { ROW_AT, ROW_CASES, ROW_TRACES } from '../rule-rows';
import { NOT_READY, RULES, VIEW, cardConnection, flush, frame, hassOf, lines, message, mountRulesCard, q, qa, roomLevel, st, viewPlan } from './helpers';

const zone = (id: string, name: string): Zone => ({
  id, name, invalid: false, shape: { kind: 'polygon', vertices: [{ kind: 'free', x: 0, y: 0 }, { kind: 'free', x: 100, y: 0 }, { kind: 'free', x: 0, y: 100 }] },
});
const ZONES = [zone('z-main', 'Main'), zone('z-yard', 'Yard')];
const LEVEL = roomLevel([], { zones: ZONES });

const vr = (id: string, name: string, zoneId: string | null, over: Partial<ViewRule> = {}): ViewRule => ({ id, name, zoneId, kind: 'condition', ...over });
/** Plan order: a rule per zone, one without a zone, one whose zone was deleted, a disabled one, a light motion control rule. */
const RULE_LIST: ViewRule[] = [
  vr('r-leak', 'Leak Main', 'z-main'),
  vr('r-porch', 'Porch lamp', 'z-yard'),
  vr('r-loose', 'Loose rule', null),
  vr('r-gone', 'Orphan rule', 'z-removed'),
  vr('r-night', 'Night mode', null, { enabled: false }),
  vr('r-ml', 'Light motion control Main', 'z-main', { kind: 'motionLight', device: null, motionLight: { light: 'l', sensors: ['m'] } }),
];
const ok = (over: Partial<RuleTrace> = {}): RuleTrace => ({ status: 'ok', verdict: true, inputs: [], unknownInputs: 0, ...over });
const TRACES: Record<string, RuleTrace> = {
  'r-leak': ok({ last: { action: 'close', target: 'Water valve', at: ROW_AT, reason: 'leak' } }),
  'r-porch': ok({ status: 'error', reason: 'target unavailable', verdict: false, last: { action: 'on', target: 'Porch lamp', at: ROW_AT, reason: 'x', error: 'target unavailable' } }),
  'r-loose': ok({ status: 'waiting', verdict: null, unknownInputs: 2 }),
  'r-gone': ok({ verdict: false }),
  'r-night': ok({ status: 'disabled', verdict: null }),
  'r-ml': ok({ verdict: null, motionLight: { mode: 'manual', motion: false, sensors: [], dark: true, light: 'on' }, last: { action: 'on', target: 'Ceiling light', at: ROW_AT, reason: 'button: manual' } }),
};

const view = (rules: ViewRule[] = RULE_LIST, levels: Level[] = [LEVEL], id = 'P1'): ViewPlan => viewPlan(levels, rules, id);

/** A rules card with the view shown and the rules frame pushed (when the rules feed runs). */
async function shown(opts: { rules?: ViewRule[]; levels?: Level[]; config?: Record<string, unknown>; traces?: Record<string, RuleTrace> | null; states?: Record<string, unknown> } = {}) {
  const c = cardConnection();
  const hass = hassOf(c.connection, opts.states ?? {});
  const el = await mountRulesCard(hass, opts.config);
  c.last(VIEW).push(frame(view(opts.rules, opts.levels)));
  await el.updateComplete;
  await flush();
  const traces = opts.traces === undefined ? TRACES : opts.traces;
  if (traces && c.of(RULES).length) c.last(RULES).push({ full: true, rules: traces });
  await el.updateComplete;
  return { c, el, hass };
}

const rowIds = (el: HTMLElement) => qa(el, '.row').map(r => r.getAttribute('data-id'));
const row = (el: HTMLElement, id: string) => {
  const found = q<HTMLElement>(el, `.row[data-id="${id}"]`);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const text = (el: HTMLElement, id: string, sel: string) => row(el, id).querySelector(sel)?.textContent?.trim() ?? null;
/** What a row says: verdict, its label, name, zone, status, inputs without data, last action. */
const said = (el: HTMLElement, id: string) => {
  const dot = row(el, id).querySelector('.dot')!;
  return {
    verdict: dot.getAttribute('data-verdict'), label: dot.getAttribute('aria-label'), name: text(el, id, '.name'), zone: text(el, id, '.zone'),
    status: text(el, id, '.status'), warn: text(el, id, '.warn'), last: text(el, id, '.last'),
  };
};

describe('Rules card: rows', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('every rule in plan order with its verdict dot, name, zone name, status, inputs without data and last action', async () => {
    const { el } = await shown();
    expect(rowIds(el)).toEqual(['r-leak', 'r-porch', 'r-loose', 'r-gone', 'r-night', 'r-ml']);
    expect(said(el, 'r-leak')).toEqual({ verdict: 'true', label: 'Condition true', name: 'Leak Main', zone: 'Main', status: 'OK', warn: null, last: 'closed Water valve 21:43' });
    expect(said(el, 'r-porch')).toEqual({
      verdict: 'false', label: 'Condition false', name: 'Porch lamp', zone: 'Yard', status: 'Error: target unavailable', warn: null,
      last: 'turned on Porch lamp 21:43: target unavailable',
    });
    expect(said(el, 'r-loose')).toEqual({ verdict: 'unknown', label: 'Condition unknown', name: 'Loose rule', zone: null, status: 'Waiting for data', warn: '2 inputs without data', last: null });
    // Review Focus 2: a rule whose zone was deleted has no zone name
    expect(said(el, 'r-gone')).toMatchObject({ name: 'Orphan rule', zone: null, status: 'OK' });
    expect(said(el, 'r-night')).toMatchObject({ verdict: 'unknown', status: 'Disabled' });
    expect(said(el, 'r-ml')).toMatchObject({ zone: 'Main', last: 'Ceiling light manual 21:43 (button)' });
    expect(row(el, 'r-porch').querySelector('.status')!.classList.contains('error')).toBe(true);
    expect(row(el, 'r-leak').querySelector('.dot')!.getAttribute('title')).toBe('Condition true');
  });

  it('the wording equals the panel\'s Automation step for the same traces (the shared cases)', async () => {
    const rules = ROW_CASES.map(c => vr(c.id, c.name, null, c.enabled === false ? { enabled: false } : {}));
    const { el } = await shown({ rules, traces: ROW_TRACES });
    const panelRules: Rule[] = ROW_CASES.map(c => ({
      id: c.id, name: c.name, zoneId: null, ...(c.enabled === false ? { enabled: false as const } : {}),
      combine: 'any', inputs: [], onDelay: 0, offDelay: 0, onTrue: [], onFalse: [],
    }));
    const host = document.createElement('div');
    litRender(renderRulesPanel({
      level: rectRoomLevel(4000, 3000, 100), rules: panelRules, saved: () => undefined, selection: null, live: true, feedError: null,
      trace: id => (ROW_TRACES[id] ? wordErrors(ROW_TRACES[id]) : undefined), onEdit: () => undefined, onDelete: () => undefined,
    }), host);
    const panel = (id: string) => {
      const r = host.querySelector(`.rrow[data-id="${id}"]`)!;
      const s = (sel: string) => r.querySelector(sel)?.textContent?.trim() ?? null;
      return { verdict: r.querySelector('.vdot')!.getAttribute('data-verdict'), label: r.querySelector('.vdot')!.getAttribute('aria-label'),
        name: s('.rname'), zone: null, status: s('.rstatus'), warn: s('.rwarn'), last: s('.rlast') };
    };
    for (const c of ROW_CASES) expect(said(el, c.id), c.id).toEqual(panel(c.id));
  });

  it('before the first rules frame: "…", a disabled rule says Disabled; a rule without a name shows its id', async () => {
    const { el } = await shown({ traces: null, rules: [...RULE_LIST, vr('r-blank', '', null)] });
    expect(said(el, 'r-leak')).toMatchObject({ verdict: 'unknown', status: '…', warn: null, last: null });
    expect(said(el, 'r-night')).toMatchObject({ status: 'Disabled' });
    expect(said(el, 'r-blank').name).toBe('r-blank');
  });

  it('the rows follow the rules frames; a new view frame with another rule shows it', async () => {
    const { el, c } = await shown();
    c.last(RULES).push({ full: false, rules: { 'r-porch': ok() } });
    await el.updateComplete;
    expect(said(el, 'r-porch')).toMatchObject({ verdict: 'true', status: 'OK', last: null });
    c.last(VIEW).push(frame(view([vr('r-new', 'New rule', 'z-yard'), ...RULE_LIST])));
    await el.updateComplete;
    expect(rowIds(el)[0]).toBe('r-new');
    expect(c.of(RULES)).toHaveLength(1); // the same plan: the rules feed goes on
  });
});

describe('Rules card: filters', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('zone: an id shows its rules without zone names; "none" the rules without a zone and those whose zone was deleted (Review Focus 2)', async () => {
    const main = await shown({ config: { zone: 'z-main' } });
    expect(rowIds(main.el)).toEqual(['r-leak', 'r-ml']);
    expect(qa(main.el, '.zone')).toHaveLength(0);
    const none = await shown({ config: { zone: 'none' } });
    expect(rowIds(none.el)).toEqual(['r-loose', 'r-gone', 'r-night']);
    expect(qa(none.el, '.zone')).toHaveLength(0);
  });

  it('the zones are the first level\'s by order: a zone of another level counts as none', async () => {
    const upper: Level = { ...rectRoomLevel(1000, 1000, 100), id: 'l-up', order: 1, zones: [zone('z-up', 'Attic')] };
    const ground: Level = { ...LEVEL, id: 'l-ground', order: 0 };
    const rules = [vr('r-up', 'Attic fan', 'z-up'), vr('r-leak', 'Leak Main', 'z-main')];
    const { el } = await shown({ rules, levels: [upper, ground], config: { zone: 'none' } });
    expect(rowIds(el)).toEqual(['r-up']);
    const all = await shown({ rules, levels: [upper, ground] });
    expect([text(all.el, 'r-up', '.zone'), text(all.el, 'r-leak', '.zone')]).toEqual([null, 'Main']);
  });

  it('only problems: errors and rules waiting for data, never a disabled rule (Review Focus 4)', async () => {
    const traces = { ...TRACES, 'r-gone': ok({ verdict: false, unknownInputs: 1 }), 'r-night': ok({ status: 'disabled', verdict: null, unknownInputs: 3 }) };
    const { el } = await shown({ config: { only: 'problems' }, traces });
    expect(rowIds(el)).toEqual(['r-porch', 'r-loose', 'r-gone']);
    expect(said(el, 'r-gone')).toMatchObject({ status: 'OK', warn: '1 input without data' });
    // with a zone
    const yard = await shown({ config: { only: 'problems', zone: 'z-yard' }, traces });
    expect(rowIds(yard.el)).toEqual(['r-porch']);
  });

  it('only problems on a healthy plan: "All automations are OK"; a rule without a trace is not a problem', async () => {
    const healthy = { 'r-leak': ok(), 'r-porch': ok({ verdict: false }), 'r-night': ok({ status: 'disabled', verdict: null }) };
    const { el, c } = await shown({ config: { only: 'problems' }, traces: healthy });
    expect(qa(el, '.row')).toHaveLength(0);
    expect(message(el)).toBe('All automations are OK');
    c.last(RULES).push({ full: false, rules: { 'r-leak': ok({ status: 'error', reason: 'device missing' }) } });
    await el.updateComplete;
    expect(rowIds(el)).toEqual(['r-leak']);
    expect(message(el)).toBeNull();
  });

  it('only problems before the first rules frame says Loading (no "all OK" without data)', async () => {
    const { el } = await shown({ config: { only: 'problems' }, traces: null });
    expect(message(el)).toBe('Loading…');
  });

  it('empty states: no rules at all; a zone without rules', async () => {
    const empty = await shown({ rules: [] });
    expect(message(empty.el)).toBe('No automations yet');
    expect(empty.c.of(RULES)).toHaveLength(0);
    const zoneless = await shown({ rules: [vr('r-leak', 'Leak Main', 'z-main')], config: { zone: 'z-yard' } });
    expect(message(zoneless.el)).toBe('No automations here');
    expect(zoneless.c.of(RULES)).toHaveLength(0);
    const noProblemsHere = await shown({ rules: [vr('r-leak', 'Leak Main', 'z-main')], config: { zone: 'z-yard', only: 'problems' } });
    expect(message(noProblemsHere.el)).toBe('No automations here');
  });
});

describe('Rules card: render economy (Review Focus 3)', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('a rules frame that changes no shown row does not re-render; a changed row does', async () => {
    const beurer = vr('r-beurer', 'Beurer heater', null, { kind: 'beurer' });
    const vent = vr('r-vent', 'Vent', 'z-main', { kind: 'vent' });
    const bTrace = (watts: number): RuleTrace => ok({
      beurer: { watts, detail: `${watts} W`, heater: 'on', fresh: true }, inputs: [{ label: 'PC', value: true, detail: `${watts} W` }],
      last: { action: 'on', target: 'Leg heater', at: ROW_AT, reason: 're-power' },
    });
    const vTrace = (ah: number): RuleTrace => ok({ inputs: [{ label: 'WC vs Main', value: true, detail: `${ah} g/m³` }], pending: { to: false, at: ROW_AT + ah } });
    const { el, c } = await shown({ rules: [...RULE_LIST, beurer, vent], traces: { ...TRACES, 'r-beurer': bTrace(300), 'r-vent': vTrace(10) } });
    const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
    const push = async (rules: Record<string, RuleTrace>) => { c.last(RULES).push({ full: false, rules }); await el.updateComplete; };
    await push({ 'r-beurer': bTrace(312) });
    await push({ 'r-vent': vTrace(11) });
    await push({ 'r-leak': ok({ last: { action: 'close', target: 'Water valve', at: ROW_AT + 20_000, reason: 'leak again' } }) }); // same minute
    expect(render).not.toHaveBeenCalled();
    await push({ 'r-beurer': bTrace(312), 'r-vent': ok({ verdict: false }) });
    expect(render).toHaveBeenCalledTimes(1);
    expect(said(el, 'r-vent').verdict).toBe('false');
  });

  it('a rule the filter hides changes nothing; a new hass re-renders only for the theme or the connection', async () => {
    const { el, c, hass } = await shown({ config: { zone: 'z-main' } });
    const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
    c.last(RULES).push({ full: false, rules: { 'r-porch': ok({ status: 'error', reason: 'service failed' }) } });
    await el.updateComplete;
    el.hass = { ...hass, states: { 'light.any': st('on') } };
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();
    el.hass = { ...el.hass!, themes: { darkMode: true } };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    const d = cardConnection();
    el.hass = { ...el.hass!, connection: d.connection };
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(2);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    expect(d.of(VIEW)).toHaveLength(1);
  });

  it('a config change re-renders and follows another plan', async () => {
    const { el, c } = await shown();
    el.setConfig({ type: 'custom:plan-studio-rules-card', plan: 'P2' });
    await el.updateComplete;
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P2' });
    expect(message(el)).toBe('Loading…');
  });
});

describe('Rules card: messages and lifecycle', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => { vi.useRealTimers(); });

  it('loading, no plan, plan not found; a feed error and the reload line', async () => {
    vi.useFakeTimers();
    const c = cardConnection();
    const el = await mountRulesCard(hassOf(c.connection));
    expect(message(el)).toBe('Loading…');
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(message(el)).toBe('No plan yet: create one in Plan Studio');
    el.setConfig({ type: 'custom:plan-studio-rules-card', plan: 'X' });
    await el.updateComplete;
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(message(el)).toBe('Plan not found');
    c.last(VIEW).push(frame(view(), '99.0.0'));
    await el.updateComplete;
    expect(lines(el)).toEqual(['Plan Studio was updated: reload the page']);

    const d = cardConnection();
    d.failWith(NOT_READY);
    const failing = await mountRulesCard(hassOf(d.connection));
    await vi.advanceTimersByTimeAsync(0);
    await failing.updateComplete;
    expect(lines(failing)).toEqual(['Not ready']);
  });

  it('the feeds (view, rules) stop when the card is detached and start again when it is attached; no hass, no feeds', async () => {
    const { c, el } = await shown();
    expect(c.subs.map(s => s.type)).toEqual([VIEW, RULES]);
    expect(c.last(RULES).msg).toEqual({ type: RULES, plan_id: 'P1' });
    el.remove();
    expect(c.subs.map(s => s.unsub.mock.calls.length)).toEqual([1, 1]);
    expect(c.listening()).toEqual({ disconnected: 0, ready: 0 });
    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(2);
    expect(message(el)).toBe('Loading…');
    const bare = await mountRulesCard(undefined);
    expect(message(bare)).toBe('Loading…');
  });

  it('the header is the title when set', async () => {
    const { el } = await shown({ config: { title: 'Automations' } });
    expect((q(el, 'ha-card') as HTMLElement & { header?: string }).header).toBe('Automations');
  });
});

describe('Rules card: card contract', () => {
  it('setConfig rejects only a non-object; the stub config is empty; grid options; the editor; a card size by rows', async () => {
    document.body.innerHTML = '';
    const el = document.createElement('plan-studio-rules-card');
    expect(el).toBeInstanceOf(PlanStudioRulesCard);
    for (const bad of [null, undefined, 'x', 3, ['a']]) expect(() => el.setConfig(bad)).toThrow();
    expect(() => el.setConfig({ type: 'custom:plan-studio-rules-card', plan: 'P1', title: 'A', zone: 'none', only: 'problems' })).not.toThrow();
    expect(PlanStudioRulesCard.getStubConfig()).toEqual({});
    expect(el.getGridOptions()).toEqual({ columns: 12, rows: 'auto', min_columns: 6 });
    expect(PlanStudioRulesCard.getConfigElement().tagName.toLowerCase()).toBe('plan-studio-rules-card-editor');
    expect(el.getCardSize()).toBeGreaterThan(0);
    const few = await shown({ rules: [RULE_LIST[0]] });
    const many = await shown();
    expect(many.el.getCardSize()).toBeGreaterThan(few.el.getCardSize());
  });
});
