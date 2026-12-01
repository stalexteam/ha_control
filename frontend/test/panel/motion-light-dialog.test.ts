// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { $, mount, pickAutomation, press } from './helpers';
import { createMockHass, STORAGE_KEY } from '../../dev/mock-hass';
import { SCENES } from '../../dev/scenes';
import type { Plan, Rule } from '../../src/model/types';
import type { PlanStudioPanel } from '../../src/panel/plan-studio-panel';
import type { MotionLightTrace } from '../../src/live/rules-feed';

async function open(rules?: Rule[], mutate?: (p: Plan) => void, scene = 'motionlight'): Promise<PlanStudioPanel> {
  const plan: Plan = structuredClone(SCENES[scene].plans[0]);
  if (rules) plan.rules = rules;
  mutate?.(plan);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { [plan.id]: plan } }));
  const el = await mount(createMockHass({ rulesFrame: SCENES[scene].rulesFrame }));
  el.setMode('automation');
  await vi.waitFor(() => expect(el.rulesFeed.ready).toBe(true));
  await el.updateComplete;
  return el;
}

const q = <T extends Element>(el: PlanStudioPanel, sel: string): T => $<T>(el, `.rule-backdrop ${sel}`);
const okBtn = (el: PlanStudioPanel) => q<HTMLButtonElement>(el, 'button[data-action="rule-ok"]');
const problems = (el: PlanStudioPanel) => [...el.shadowRoot!.querySelectorAll('.rule-backdrop .rproblems li')].map(x => x.textContent);
const options = (el: PlanStudioPanel, f: string) => [...q<HTMLSelectElement>(el, `[data-field="${f}"]`).options].map(o => o.value);
const flow = (el: PlanStudioPanel) => q<HTMLElement>(el, '.flow').textContent!;
const chipIds = (el: PlanStudioPanel, group: string) => [...el.shadowRoot!.querySelectorAll(`.rule-backdrop [data-group="${group}"] .rchip`)].map(c => c.getAttribute('data-id'));
const motion = (el: PlanStudioPanel) => el.ruleDraft!.rule.motionLight!;

async function selectZone(el: PlanStudioPanel, id: string | null): Promise<void> {
  el.selection = id === null ? null : { kind: 'zone', id };
  await el.updateComplete;
}

async function edit(el: PlanStudioPanel, id = 'rule-ml'): Promise<void> {
  await selectZone(el, 'r0');
  await press(el, `.rrow[data-id="${id}"] button[data-action="rule-edit"]`);
}

async function set(el: PlanStudioPanel, sel: string, value: string, ev = 'input'): Promise<void> {
  const f = q<HTMLInputElement | HTMLSelectElement>(el, sel);
  f.value = value;
  f.dispatchEvent(new Event(ev, { bubbles: true, composed: true }));
  await el.updateComplete;
}

describe('Light motion control form', () => {
  beforeEach(() => { document.body.innerHTML = ''; localStorage.clear(); });

  it('the Automations menu lists Light motion control right after Outside light', async () => {
    const el = await open([]);
    await press(el, 'button[data-action="automations"]');
    const items = [...el.shadowRoot!.querySelectorAll('.amenu [role="menuitem"]')];
    expect(items.map(i => i.getAttribute('data-automation'))).toEqual(['vent', 'boiler', 'leak', 'timed', 'outside', 'motionLight', 'beurer']);
    expect(items[5].textContent!.trim()).toBe('Light motion control');
    expect(items[5].querySelector('svg.ticon')).toBeTruthy();
  });

  it('opens from the template with the zone\'s light, sensors and buttons, the plan\'s light sensor; OK adds the rule', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    expect(el.dialog).toEqual({ kind: 'rule' });
    expect(q(el, '.dialog.rdlg.pdlg h3').textContent).toBe('Light motion control');
    expect(q<HTMLInputElement>(el, '[data-field="name"]').value).toBe('Light motion control Main');
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-light"]').value).toBe('d-light');
    expect(chipIds(el, 'motionlight-sensors')).toEqual(['d-motion', 'd-motion-hall']);
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-daylight"]').value).toBe('d-lux');
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-is"]').value).toBe('dark');
    expect(q<HTMLInputElement>(el, '[data-field="motionlight-off"]').value).toBe('180');
    expect(q<HTMLInputElement>(el, '[data-field="motionlight-minon"]').value).toBe('0');
    expect(chipIds(el, 'motionlight-buttons')).toEqual(['d-switch-ml', 'd-button-ml']); // smart buttons and the wall switch over the light's entity (0.25.0)
    expect(q<HTMLInputElement>(el, '[data-field="motionlight-autoafter"]').value).toBe('0');
    expect(problems(el)).toEqual([]);
    expect(q(el, '.fc-note').textContent).toBe('Live state appears after Save');
    await press(el, 'button[data-action="rule-ok"]');
    expect(el.rules[0]).toMatchObject({
      name: 'Light motion control Main', zoneId: 'r0', combine: 'any', inputs: [], onDelay: 0, offDelay: 180, onTrue: [], onFalse: [],
      motionLight: { light: 'd-light', sensors: ['d-motion', 'd-motion-hall'], daylight: { sensor: 'd-lux', is: 'dark' }, minOn: 0, buttons: ['d-switch-ml', 'd-button-ml'], autoAfter: 0 },
    });
  });

  it('without a zone the light starts empty: one hint and OK blocked; the lists are filtered by kind; the light alone makes it valid', async () => {
    const el = await open([]);
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    expect(q<HTMLInputElement>(el, '[data-field="name"]').value).toBe('Light motion control');
    expect(okBtn(el).disabled).toBe(true);
    expect(problems(el)).toEqual(['Choose the light']);
    // The light: devices taking on and off; no sensors, no buttons.
    const lights = options(el, 'motionlight-light');
    expect(lights).toContain('d-light');
    expect(lights).not.toContain('d-motion');
    expect(lights).not.toContain('d-lux');
    expect(lights).not.toContain('d-button-ml');
    expect(options(el, 'motionlight-sensors')).toEqual(['', 'd-motion', 'd-motion-hall']);
    expect(options(el, 'motionlight-daylight')).toEqual(['', 'd-lux']);
    await set(el, '[data-field="motionlight-light"]', 'd-light', 'change');
    expect(problems(el)).toEqual([]);
    expect(okBtn(el).disabled).toBe(false);
    expect(motion(el)).toMatchObject({ light: 'd-light', sensors: [], buttons: [] });
    await set(el, '[data-field="motionlight-sensors"]', 'd-motion', 'change');
    expect(motion(el).sensors).toEqual(['d-motion']);
    expect(okBtn(el).disabled).toBe(false);
  });

  it('the Buttons add select lists smart buttons and wall switches with a state entity (not the light itself)', async () => {
    const el = await open([], p => {
      p.levels[0].devices.push({ id: 'd-switch-nostate', name: 'Switch no state', invalid: false, bindings: {}, placement: { mode: 'free', x: 500, y: 500, rotation: 0 }, props: { kind: 'wall_switch', autoByDoubleToggle: false, windowSec: 3 } });
    });
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    expect(options(el, 'motionlight-buttons')).toEqual(['', 'd-switch-ml', 'd-button-ml']);
    await set(el, '[data-field="motionlight-buttons"]', 'd-switch-ml', 'change');
    expect(motion(el).buttons).toEqual(['d-switch-ml']);
    expect(options(el, 'motionlight-buttons')).toEqual(['', 'd-button-ml']);
  });

  it('a chosen wall switch without Auto by double toggle shows the note; with it, or a smart button, not', async () => {
    const note = (el: PlanStudioPanel) => el.shadowRoot!.querySelectorAll('.rule-backdrop [data-note="motionlight-nodoubletoggle"]');
    const text = 'This switch cannot return auto: turn on Auto by double toggle in Binding.';
    const el = await open([]);
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    await set(el, '[data-field="motionlight-buttons"]', 'd-button-ml', 'change');
    expect(note(el).length).toBe(0);
    await set(el, '[data-field="motionlight-buttons"]', 'd-switch-ml', 'change');
    expect(note(el).length).toBe(1);
    expect(note(el)[0].textContent).toBe(text);
    await press(el, '.rule-backdrop [data-group="motionlight-buttons"] .rchip[data-id="d-switch-ml"] button[data-action="remove"]');
    expect(note(el).length).toBe(0);
    document.body.innerHTML = '';
    const el2 = await open([], p => {
      const w = p.levels[0].devices.find(d => d.id === 'd-switch-ml')!;
      if (w.props.kind === 'wall_switch') w.props.autoByDoubleToggle = true;
    });
    await selectZone(el2, null);
    await pickAutomation(el2, 'motionLight');
    await set(el2, '[data-field="motionlight-buttons"]', 'd-switch-ml', 'change');
    expect(note(el2).length).toBe(0);
  });

  it('a wall switch with double toggle counts as able to return auto (no "nothing can return auto" note)', async () => {
    const el = await open([], p => {
      const w = p.levels[0].devices.find(d => d.id === 'd-switch-ml')!;
      if (w.props.kind === 'wall_switch') w.props.autoByDoubleToggle = true;
    });
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    await set(el, '[data-field="motionlight-light"]', 'd-light', 'change');
    await set(el, '[data-field="motionlight-buttons"]', 'd-switch-ml', 'change');
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-note="motionlight-noauto"]')).toBeNull();
    expect(okBtn(el).disabled).toBe(false);
  });

  it('the form order: Buttons before Motion sensors, then Only when dark, Off after, Minimum on time, Auto again after', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    const fields = [...el.shadowRoot!.querySelectorAll('.rule-backdrop .rsettings [data-field]')].map(f => f.getAttribute('data-field'));
    const wanted = ['name', 'motionlight-light', 'motionlight-buttons', 'motionlight-sensors', 'motionlight-daylight', 'motionlight-is', 'motionlight-off', 'motionlight-minon', 'motionlight-autoafter'];
    expect(fields.filter(f => wanted.includes(f!))).toEqual(wanted);
  });

  it('the two hints say what an empty list means', async () => {
    const el = await open([]);
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    const text = q(el, '.rsettings').textContent!;
    expect(text).toContain('none = always auto');
    expect(text).toContain('none = auto does nothing');
  });

  it('Auto again after shows only when the rule has a button', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    expect(q(el, '[data-field="motionlight-autoafter"]')).toBeTruthy(); // the template pre-fills the smart button
    await press(el, '.rule-backdrop [data-group="motionlight-buttons"] .rchip[data-id="d-button-ml"] button[data-action="remove"]');
    await press(el, '.rule-backdrop [data-group="motionlight-buttons"] .rchip[data-id="d-switch-ml"] button[data-action="remove"]');
    expect(motion(el).buttons).toEqual([]);
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-field="motionlight-autoafter"]')).toBeNull();
    await set(el, '[data-field="motionlight-buttons"]', 'd-button-ml', 'change');
    expect(q(el, '[data-field="motionlight-autoafter"]')).toBeTruthy();
  });

  it('the "is" select shows only with a light sensor and patches daylight.is; clearing the sensor removes daylight', async () => {
    const el = await open([]);
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    // The plan's single light sensor is prefilled by the template.
    expect(motion(el).daylight).toEqual({ sensor: 'd-lux', is: 'dark' });
    expect(options(el, 'motionlight-is')).toEqual(['night', 'dark']);
    await set(el, '[data-field="motionlight-is"]', 'night', 'change');
    expect(motion(el).daylight).toEqual({ sensor: 'd-lux', is: 'night' });
    expect(q(el, '[data-block="motionlight-daylight"]').textContent).toContain('is night');
    await set(el, '[data-field="motionlight-daylight"]', '', 'change');
    expect('daylight' in motion(el)).toBe(false);
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-field="motionlight-is"]')).toBeNull();
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-block="motionlight-daylight"]')).toBeNull();
    await set(el, '[data-field="motionlight-daylight"]', 'd-lux', 'change');
    expect(motion(el).daylight).toEqual({ sensor: 'd-lux', is: 'dark' });
  });

  it('Off after writes the rule\'s offDelay; the minimum on time and auto again patch the rule; out of range blocks OK', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    await set(el, '[data-field="motionlight-off"]', '90');
    expect(el.ruleDraft!.rule.offDelay).toBe(90);
    expect(q(el, '[data-block="motionlight-wants"]').textContent).toContain('off 1:30 after it ends');
    await set(el, '[data-field="motionlight-minon"]', '45');
    expect(motion(el).minOn).toBe(45);
    expect(q(el, '[data-block="motionlight-wants"]').textContent).toContain('at least 0:45 on');
    await set(el, '[data-field="motionlight-autoafter"]', '15');
    expect(motion(el).autoAfter).toBe(15);
    expect(okBtn(el).disabled).toBe(false);
    await set(el, '[data-field="motionlight-autoafter"]', '1441');
    expect(okBtn(el).disabled).toBe(true);
    expect(problems(el)).toEqual(['Light motion control: pick a light that can be switched on and off, buttons and motion sensors each only once, and whole numbers in range.']);
    await set(el, '[data-field="motionlight-autoafter"]', '0');
    await set(el, '[data-field="motionlight-minon"]', '1.5');
    expect(okBtn(el).disabled).toBe(true);
    await set(el, '[data-field="motionlight-minon"]', '0');
    await set(el, '[data-field="motionlight-off"]', '3601');
    expect(okBtn(el).disabled).toBe(true);
  });

  it('removing a sensor chip patches sensors; no motion sensor is valid (0.22.1)', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    await press(el, '.rule-backdrop [data-group="motionlight-sensors"] .rchip[data-id="d-motion"] button[data-action="remove"]');
    expect(motion(el).sensors).toEqual(['d-motion-hall']);
    await press(el, '.rule-backdrop [data-group="motionlight-sensors"] .rchip[data-id="d-motion-hall"] button[data-action="remove"]');
    expect(motion(el).sensors).toEqual([]);
    expect(okBtn(el).disabled).toBe(false);
  });

  it('a deleted sensor stays as a marked chip and blocks OK with the missing-device text', async () => {
    const el = await open(undefined, p => { p.levels[0].devices = p.levels[0].devices.filter(d => d.id !== 'd-motion-hall'); });
    await edit(el);
    expect(chipIds(el, 'motionlight-sensors')).toEqual(['d-motion', 'd-motion-hall']);
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-group="motionlight-sensors"] .rchip[data-id="d-motion-hall"]')!.classList).toContain('bad');
    expect(okBtn(el).disabled).toBe(true);
    expect(problems(el)).toEqual(['A device of this rule is no longer on the plan.']);
  });

  it('Edit shows live values of the saved rule with the countdowns and runs the ticker; an edit hides them', async () => {
    const el = await open();
    await edit(el);
    expect(q(el, '.dialog.rdlg.pdlg > .rcols > .rsettings [data-field="motionlight-light"]')).toBeTruthy();
    expect(q(el, '.dialog.rdlg.pdlg > .rcols > .flow svg.vt')).toBeTruthy();
    expect(flow(el)).toContain('Wants: on');
    expect(flow(el)).toMatch(/off in \d+:\d\d/);
    expect(flow(el)).toMatch(/minimum on \d+:\d\d/);
    expect(flow(el)).toContain('Mode: auto');
    expect(el.tickerOn).toBe(true);
    await set(el, '[data-field="motionlight-off"]', '200');
    expect(flow(el)).not.toContain('Wants: on');
    expect(q(el, '.fc-note').textContent).toBe('Saved version: your changes apply after Save');
  });

  it('a manual rule counts down to auto', async () => {
    const el = await open(undefined, undefined, 'motionlight-manual');
    await edit(el);
    expect(flow(el)).toContain('Mode: manual');
    expect(flow(el)).toMatch(/auto again in \d+:\d\d/);
    expect(el.tickerOn).toBe(true);
  });

  it('a click on a diagram block focuses its form field (Wants -> Off after, Mode -> Buttons)', async () => {
    const el = await open();
    await edit(el);
    for (const [block, field] of [['motionlight-light', 'motionlight-light'], ['motionlight-wants', 'motionlight-off'], ['motionlight-mode', 'motionlight-buttons'], ['motionlight-sensor:d-motion', 'motionlight-sensors']]) {
      q(el, `[data-block="${block}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
      await el.updateComplete;
      await el.updateComplete;
      expect(el.shadowRoot!.activeElement?.getAttribute('data-field')).toBe(field);
      expect(q(el, `[data-block="${block}"]`).classList).toContain('hl');
    }
    expect(el.shadowRoot!.querySelector('.rule-backdrop .rchip[data-id="d-motion"]')!.classList).toContain('hl');
    (el.shadowRoot!.activeElement as HTMLElement).blur(); // happy-dom keeps a stale focus across tests
  });
  it('a note says when no button has an Auto action and "Auto again after" is 0; absent without buttons; OK stays enabled', async () => {
    const note = (el: PlanStudioPanel) => el.shadowRoot!.querySelector('.rule-backdrop [data-note="motionlight-noauto"]');
    const text = 'No button here has an Auto action and "Auto again after" is 0: after a press the rule stays manual until it is changed.';
    const el = await open([]);
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    expect(note(el)).toBeNull(); // no buttons: the rule is always auto
    await set(el, '[data-field="motionlight-light"]', 'd-light', 'change');
    await set(el, '[data-field="motionlight-buttons"]', 'd-button-ml', 'change'); // smart button without Auto
    expect(note(el)!.textContent).toBe(text);
    expect(okBtn(el).disabled).toBe(false);
    await set(el, '[data-field="motionlight-autoafter"]', '10');
    expect(note(el)).toBeNull();
    await set(el, '[data-field="motionlight-autoafter"]', '0');
    expect(note(el)).not.toBeNull();
  });

  it('the note is absent with a button that has an Auto action', async () => {
    const el = await open([], p => {
      const b = p.levels[0].devices.find(d => d.id === 'd-button-ml')!;
      if (b.props.kind === 'smart_button') b.props.autoEnabled = true;
    });
    await selectZone(el, null);
    await pickAutomation(el, 'motionLight');
    await set(el, '[data-field="motionlight-buttons"]', 'd-button-ml', 'change');
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-note="motionlight-noauto"]')).toBeNull();
  });

  it('the rules list row words the mode changes plainly; a plain command still reads as before', async () => {
    const base = SCENES.motionlight.rulesFrame!['rule-ml'];
    const T = new Date(2026, 10, 17, 21, 46).getTime();
    const rows: [Record<string, unknown>, RegExp][] = [
      [{ action: 'auto', reason: 'button: auto', sent: false }, /^Ceiling light back to auto .*21.46.* \(button\)$/],
      [{ action: 'auto', reason: 'auto again', sent: false }, /^Ceiling light back to auto .*21.46.* \(no motion\)$/],
      [{ action: 'off', reason: 'back to auto: no motion' }, /^Ceiling light turned off .*21.46.* \(back to auto: no motion\)$/],
      [{ action: 'off', reason: 'back to auto: not dark' }, /^Ceiling light turned off .*21.46.* \(back to auto: it is light\)$/],
      [{ action: 'on', reason: 'back to auto: motion' }, /^Ceiling light turned on .*21.46.* \(back to auto: motion\)$/],
      [{ action: 'off', reason: 'blocked' }, /^Ceiling light turned off .*21.46.* \(blocked\)$/],
      [{ action: 'on', reason: 'unblocked: motion' }, /^Ceiling light turned on .*21.46.* \(unblocked: motion\)$/],
      [{ action: 'off', reason: 'unblocked: no motion' }, /^Ceiling light turned off .*21.46.* \(unblocked: no motion\)$/],
      [{ action: 'off', reason: 'unblocked: not dark' }, /^Ceiling light turned off .*21.46.* \(unblocked: not dark\)$/],
      [{ action: 'off', reason: 'daylight' }, /^Ceiling light turned off .*21.46.* \(daylight\)$/],
      [{ action: 'on', reason: 'button: manual' }, /^Ceiling light manual .*21.46.* \(button\)$/],
      [{ action: 'off', reason: 'button: manual', sent: false }, /^Ceiling light manual .*21.46.* \(button\)$/],
      [{ action: 'off', reason: 'switched off elsewhere: waits for new motion', sent: false }, /^Ceiling light switched off elsewhere .*21.46.*: waits for new motion$/],
      [{ action: 'on', reason: 'found on', sent: false }, /^Ceiling light found on .*21.46/],
      [{ action: 'on', reason: 'motion', sent: false }, /^Ceiling light already on .*21.46/],
    ];
    for (const [last, re] of rows) {
      document.body.innerHTML = ''; localStorage.clear();
      const plan: Plan = structuredClone(SCENES.motionlight.plans[0]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { [plan.id]: plan } }));
      const frame = { ...SCENES.motionlight.rulesFrame, 'rule-ml': { ...base, last: { target: 'Ceiling light', at: T, ...last } } } as never;
      const el = await mount(createMockHass({ rulesFrame: frame }));
      el.setMode('automation');
      await vi.waitFor(() => expect(el.rulesFeed.ready).toBe(true));
      await selectZone(el, 'r0');
      expect(el.shadowRoot!.querySelector('.rrow[data-id="rule-ml"] .rlast')!.textContent).toMatch(re);
    }
  });
});

describe('Light motion control blocker', () => {
  beforeEach(() => { document.body.innerHTML = ''; localStorage.clear(); });
  const addSleep = (p: Plan) => p.levels[0].devices.push({
    id: 'd-sleep', name: 'Sleep', invalid: false, bindings: { control: 'virtual.d-sleep' },
    placement: { mode: 'none' }, props: { kind: 'virtual_switch' },
  });

  it('the form order: Only when dark, then Blocked while (device, is), then Off after; defaults: never, is on', async () => {
    const el = await open([], addSleep);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    const fields = [...el.shadowRoot!.querySelectorAll('.rule-backdrop .rsettings [data-field]')].map(f => f.getAttribute('data-field'));
    const wanted = ['motionlight-daylight', 'motionlight-is', 'motionlight-blocker', 'motionlight-off'];
    expect(fields.filter(f => wanted.includes(f!))).toEqual(wanted);
    expect(q(el, '.rsettings').textContent).toContain('Blocked while');
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker"]').value).toBe('');
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker"] option').textContent).toBe('— (never)');
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-field="motionlight-blocker-is"]')).toBeNull();
    expect('blocker' in motion(el)).toBe(false);
  });

  it('lists the on / off devices and virtual switches but not the light; a pick writes {device, is: on}, the second select switches to off, never removes it', async () => {
    const el = await open([], addSleep);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    const opts = options(el, 'motionlight-blocker');
    expect(opts[0]).toBe('');
    expect(opts).toContain('d-sleep');
    expect(opts).not.toContain('d-light'); // the rule's own light
    expect(opts).not.toContain('d-motion'); // not an on / off device
    await set(el, '[data-field="motionlight-blocker"]', 'd-sleep', 'change');
    expect(motion(el).blocker).toEqual({ device: 'd-sleep', is: 'on' });
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker-is"]').value).toBe('on');
    expect([...q<HTMLSelectElement>(el, '[data-field="motionlight-blocker-is"]').options].map(o => o.textContent)).toEqual(['is on', 'is off']);
    await set(el, '[data-field="motionlight-blocker-is"]', 'off', 'change');
    expect(motion(el).blocker).toEqual({ device: 'd-sleep', is: 'off' });
    expect(q(el, '[data-block="motionlight-blocker"]').textContent).toContain('Sleep is off');
    expect(problems(el)).toEqual([]);
    await set(el, '[data-field="motionlight-blocker"]', '', 'change');
    expect('blocker' in motion(el)).toBe(false);
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-field="motionlight-blocker-is"]')).toBeNull();
    await press(el, 'button[data-action="rule-ok"]');
    expect('blocker' in el.rules[0].motionLight!).toBe(false);
  });

  it('choosing the blocker device as the light drops the blocker in the same change', async () => {
    const el = await open([], addSleep);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    await set(el, '[data-field="motionlight-blocker"]', 'd-sleep', 'change');
    expect(options(el, 'motionlight-light')).toContain('d-sleep');
    await set(el, '[data-field="motionlight-light"]', 'd-sleep', 'change');
    expect(motion(el).light).toBe('d-sleep');
    expect('blocker' in motion(el)).toBe(false);
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker"]').value).toBe('');
    expect(el.shadowRoot!.querySelector('.rule-backdrop [data-field="motionlight-blocker-is"]')).toBeNull();
  });

  it('a saved rule shows its blocker; the diagram says blocked by Sleep while blocked and the state otherwise', async () => {
    let el = await open(undefined, undefined, 'motionlight-sleep');
    await edit(el);
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker"]').value).toBe('d-sleep');
    expect(q<HTMLSelectElement>(el, '[data-field="motionlight-blocker-is"]').value).toBe('on');
    expect(q(el, '[data-block="motionlight-blocker"]').textContent).toContain('blocked by Sleep');
    expect(flow(el)).toContain('last: turned off');
    expect(flow(el)).toContain('(blocked)');
    document.body.innerHTML = ''; localStorage.clear();
    el = await open(undefined, undefined, 'motionlight-sleep-off');
    await edit(el);
    expect(q(el, '[data-block="motionlight-blocker"]').textContent).not.toContain('blocked by');
    expect(q(el, '[data-block="motionlight-blocker"]').textContent).toContain('Sleep is on');
    expect(q(el, '[data-block="motionlight-blocker"]').textContent).toContain('now off');
    expect(flow(el)).toContain('(unblocked: motion)');
  });

  it('a deleted blocker device stays as a missing entry and blocks OK', async () => {
    const el = await open(undefined, p => { p.levels[0].devices = p.levels[0].devices.filter(d => d.id !== 'd-sleep'); }, 'motionlight-sleep');
    await edit(el);
    expect(problems(el)).toEqual(['A device of this rule is no longer on the plan.']);
    expect(okBtn(el).disabled).toBe(true);
  });

  it('the diagram and the hint no longer say the daylight applies to switching on only', async () => {
    const el = await open([]);
    await selectZone(el, 'r0');
    await pickAutomation(el, 'motionLight');
    expect(q(el, '[data-block="motionlight-wants"]').textContent).toContain('off at once when daylight comes');
    expect(q(el, '.pdlg').textContent).toContain('the light goes off at once');
    await set(el, '[data-field="motionlight-daylight"]', '', 'change');
    expect(q(el, '[data-block="motionlight-wants"]').textContent).not.toContain('daylight');
  });

  describe('presence hold', () => {
    /** The room's east wall w1 gets a door; the zone Hall lies behind it with its own motion sensor. */
    const withHall = (door: boolean) => (p: Plan) => {
      const l = p.levels[0];
      if (door) l.openings.push({ id: 'o-east', wallId: 'w1', kind: 'door', offset: 1200, width: 900, invalid: false });
      l.zones.push({ id: 'z-hall', name: 'Hall', invalid: false, shape: { kind: 'polygon', vertices: [[4100, 50], [6000, 50], [6000, 2950], [4100, 2950]].map(([x, y]) => ({ kind: 'free' as const, x, y })) } });
      l.devices.push({ id: 'd-motion-east', name: 'Motion east', invalid: false, bindings: { motion: 'binary_sensor.east_motion' }, placement: { mode: 'free', x: 5000, y: 1500, rotation: 180 }, props: { kind: 'motion_sensor', zoneAngle: 110, zoneRange: 3000 } });
    };
    const box = (el: PlanStudioPanel) => q<HTMLInputElement>(el, '[data-field="motionlight-presence"]');
    const note = (el: PlanStudioPanel) => el.shadowRoot!.querySelector('.rule-backdrop [data-note="motionlight-neighbours"]');

    it('one checkbox, off by default with no note; ticking shows the neighbours the plan gives, unticking drops presence', async () => {
      const el = await open([], withHall(true));
      await selectZone(el, 'r0');
      await pickAutomation(el, 'motionLight');
      expect(box(el).checked).toBe(false);
      expect(q(el, '.rsettings').textContent).toContain('Keep on while someone is present');
      expect(note(el)).toBeNull();
      box(el).checked = true;
      box(el).dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(motion(el).presence).toBe(true);
      expect(note(el)!.textContent).toBe('Neighbours: Hall — Motion east');
      box(el).checked = false;
      box(el).dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(motion(el)).not.toHaveProperty('presence');
      expect(note(el)).toBeNull();
    });

    it('without a sensor seeing past a passage (no door) or without a zone the note says it has no effect', async () => {
      for (const zone of ['r0', null]) {
        document.body.innerHTML = ''; localStorage.clear();
        const el = await open([], withHall(zone === 'r0' ? false : true));
        await selectZone(el, zone);
        await pickAutomation(el, 'motionLight');
        box(el).checked = true;
        box(el).dispatchEvent(new Event('change', { bubbles: true, composed: true }));
        await el.updateComplete;
        expect(note(el)!.textContent).toBe("No motion sensor sees past the zone's doors or passages: this has no effect.");
      }
    });

    it('the Save sends the sorted neighbours of the plan being saved and follows a sensor moved to another zone; the dialog still sees the rule as saved', async () => {
      const el = await open([], withHall(true));
      await selectZone(el, 'r0');
      await pickAutomation(el, 'motionLight');
      box(el).checked = true;
      box(el).dispatchEvent(new Event('change', { bubbles: true, composed: true }));
      await press(el, 'button[data-action="rule-ok"]');
      expect(el.rules[0].motionLight).not.toHaveProperty('neighbours'); // derived at Save, never edited
      expect(el.session.currentPlan().rules![0].motionLight).toMatchObject({ presence: true, neighbours: ['d-motion-east'] });
      el.commit({ ...el.level!, devices: el.level!.devices.map(d => (d.id === 'd-motion-east' ? { ...d, placement: { mode: 'free' as const, x: 9000, y: 9000, rotation: 0 } } : d)) });
      expect(el.session.currentPlan().rules![0].motionLight!.neighbours).toEqual([]);
    });

    it('the diagram says held with the countdown, and who left', async () => {
      const base = SCENES.motionlight.rulesFrame!['rule-ml'];
      const frame = (m: Partial<MotionLightTrace>) => ({ ...SCENES.motionlight.rulesFrame, 'rule-ml': { ...base, motionLight: { ...base.motionLight!, present: true, ...m } } }) as never;
      for (const [m, text] of [
        [{ holdUntil: Date.now() + 1_620_500 }, 'held: nobody left (ends in 27:'],
        [{ left: 'Motion Transit', offAt: Date.now() + 160_000 }, 'left: Motion Transit'],
      ] as const) {
        document.body.innerHTML = ''; localStorage.clear();
        const plan: Plan = structuredClone(SCENES.motionlight.plans[0]);
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { [plan.id]: plan } }));
        const el = await mount(createMockHass({ rulesFrame: frame(m) }));
        el.setMode('automation');
        await vi.waitFor(() => expect(el.rulesFeed.ready).toBe(true));
        await edit(el);
        expect(flow(el)).toContain(text);
      }
    });

    it('the presence hold countdown alone runs the 1 s ticker', async () => {
      const base = SCENES.motionlight.rulesFrame!['rule-ml'];
      const frame = { ...SCENES.motionlight.rulesFrame, 'rule-ml': { ...base, pending: undefined, motionLight: { ...base.motionLight!, offAt: undefined, minUntil: undefined, autoAt: undefined, present: true, holdUntil: Date.now() + 1_620_500 } } } as never;
      const plan: Plan = structuredClone(SCENES.motionlight.plans[0]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { [plan.id]: plan } }));
      const el = await mount(createMockHass({ rulesFrame: frame }));
      el.setMode('automation');
      await vi.waitFor(() => expect(el.rulesFeed.ready).toBe(true));
      await edit(el);
      expect(flow(el)).toContain('held: nobody left (ends in 27:');
      expect(el.tickerOn).toBe(true);
    });
  });
});
