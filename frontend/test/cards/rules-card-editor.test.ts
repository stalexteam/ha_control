// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import type { PlanStudioRulesCardEditor } from '../../src/cards/rules-card-editor';
import type { Level, Zone } from '../../src/model/types';
import { rectRoomLevel } from '../fixtures';
import { VIEW, cardConnection, flush, frame, hassOf, roomLevel, viewPlan } from './helpers';

const PLANS = 'plan_studio/view/plans';
const LIST = { plans: [{ id: 'P1', name: 'Home' }, { id: 'P2', name: 'Cottage' }] };
const TYPE = 'custom:plan-studio-rules-card';

const zone = (id: string, name: string): Zone => ({
  id, name, invalid: false, shape: { kind: 'polygon', vertices: [{ kind: 'free', x: 0, y: 0 }, { kind: 'free', x: 100, y: 0 }, { kind: 'free', x: 0, y: 100 }] },
});
/** Two levels: the first by order is the second in the list (its zones are the ones offered). */
const LEVELS: Level[] = [
  { ...rectRoomLevel(1000, 1000, 100), id: 'l-up', order: 1, zones: [zone('z-up', 'Attic')] },
  roomLevel([], { id: 'l-ground', order: 0, zones: [zone('z-main', 'Main'), zone('z-yard', '')] }),
];
const VIEW_P1 = viewPlan(LEVELS, [], 'P1');

/** An editor with a hass whose connection answers the plan list; the view frame is pushed by the test. */
async function editor(config: Record<string, unknown>) {
  const c = cardConnection(msg => (msg.type === PLANS ? Promise.resolve(LIST) : Promise.reject(new Error('unexpected'))));
  const el = document.createElement('plan-studio-rules-card-editor') as PlanStudioRulesCardEditor;
  el.setConfig(config);
  el.hass = hassOf(c.connection);
  document.body.appendChild(el);
  await flush();
  await el.updateComplete;
  const changes: Record<string, unknown>[] = [];
  document.body.addEventListener('config-changed', e => changes.push((e as CustomEvent<{ config: Record<string, unknown> }>).detail.config));
  return { c, el, changes };
}

const $ = <T extends Element>(el: HTMLElement, sel: string): T => {
  const found = el.shadowRoot!.querySelector<T>(sel);
  if (!found) throw new Error(`not found: ${sel}`);
  return found;
};
const zoneSelect = (el: HTMLElement) => $<HTMLSelectElement>(el, 'select[data-field="zone"]');
const options = (el: HTMLElement) => [...zoneSelect(el).options].map(o => [o.value, o.textContent?.trim()]);
const only = (el: HTMLElement) => $<HTMLInputElement>(el, 'input[data-field="only"]');

async function showView(el: PlanStudioRulesCardEditor, c: ReturnType<typeof cardConnection>, plan = VIEW_P1) {
  c.last(VIEW).push(frame(plan));
  await el.updateComplete;
}

function pick(el: HTMLElement, value: string): void {
  const s = zoneSelect(el);
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Rules card editor', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('Plan and Title as in the other card editors', async () => {
    const { c, el, changes } = await editor({ type: TYPE, plan: 'P2', title: 'Automations' });
    expect(c.sent).toEqual([{ type: PLANS }]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P2');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Automations');
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P2' });
    const s = $<HTMLSelectElement>(el, 'select');
    s.value = '';
    s.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Automations' });
  });

  it('Zone: All, No zone, then the zones of the first level by order (name, else id)', async () => {
    const { c, el } = await editor({ type: TYPE });
    await showView(el, c);
    expect(options(el)).toEqual([['', 'All'], ['none', 'No zone'], ['z-main', 'Main'], ['z-yard', 'z-yard']]);
    expect(zoneSelect(el).value).toBe('');
    expect(el.shadowRoot!.textContent).toContain('Zone');
  });

  it('picking a zone writes it; All removes the key; No zone writes "none"', async () => {
    const { c, el, changes } = await editor({ type: TYPE, title: 'A' });
    await showView(el, c);
    pick(el, 'z-main');
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'A', zone: 'z-main' });
    await el.updateComplete;
    expect(zoneSelect(el).value).toBe('z-main');
    pick(el, 'none');
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'A', zone: 'none' });
    pick(el, '');
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'A' });
  });

  it('a configured zone that no longer exists stays selectable as "<id> (missing)" (plainly the id while the view is unknown)', async () => {
    const { c, el } = await editor({ type: TYPE, zone: 'z-gone' });
    expect(options(el).at(-1)).toEqual(['z-gone', 'z-gone']);
    await showView(el, c);
    expect(options(el).at(-1)).toEqual(['z-gone', 'z-gone (missing)']);
    expect(zoneSelect(el).value).toBe('z-gone');
    el.setConfig({ type: TYPE, zone: 'none' });
    await el.updateComplete;
    expect(options(el).map(o => o[0])).toEqual(['', 'none', 'z-main', 'z-yard']);
    expect(zoneSelect(el).value).toBe('none');
  });

  it('Only problems: ticked writes only: problems, unticked removes it', async () => {
    const { el, changes } = await editor({ type: TYPE, only: 'problems' });
    expect(only(el).checked).toBe(true);
    expect(only(el).closest('label')?.textContent?.trim()).toBe('Only problems');
    only(el).checked = false;
    only(el).dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE });
    only(el).checked = true;
    only(el).dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, only: 'problems' });
  });

  it('the view follows the configured plan, stops when the editor is detached and moves to a new connection', async () => {
    const { c, el } = await editor({ type: TYPE });
    expect(c.last(VIEW).msg).toEqual({ type: VIEW });
    el.setConfig({ type: TYPE, plan: 'P2' });
    await el.updateComplete;
    expect(c.of(VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P2' });
    el.remove();
    expect(c.of(VIEW)[1].unsub).toHaveBeenCalledTimes(1);
    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(3);
    const d = cardConnection(() => Promise.resolve(LIST));
    el.hass = hassOf(d.connection);
    await flush();
    await el.updateComplete;
    expect(c.of(VIEW)[2].unsub).toHaveBeenCalledTimes(1);
    expect(d.of(VIEW)).toHaveLength(1);
  });
});
