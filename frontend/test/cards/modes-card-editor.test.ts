// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import type { PlanStudioModesCardEditor } from '../../src/cards/modes-card-editor';
import type { ViewRule } from '../../src/live/view-feed';
import { VIEW, cardConnection, flush, frame, hassOf, roomLevel, viewPlan } from './helpers';

const PLANS = 'plan_studio/view/plans';
const LIST = { plans: [{ id: 'P1', name: 'Home' }, { id: 'P2', name: 'Cottage' }] };
const TYPE = 'custom:plan-studio-modes-card';

const KITCHEN: ViewRule = {
  id: 'r-kitchen', name: 'Light Kitchen', button: true, device: { id: 'l-k', name: 'Kitchen light', entity: 'light.kitchen' },
  motionLight: { light: 'l-k', sensors: [] },
};
const BOILER: ViewRule = { id: 'r-boiler', name: 'Boiler', device: null, boiler: { device: 'b' } };
const VIEW_P1 = viewPlan([roomLevel([])], [KITCHEN, BOILER], 'P1', [{ id: 'v-sleep', name: 'Sleep' }]);

/** An editor with a hass whose connection answers the plan list; the view frame is pushed by the test. */
async function editor(config: Record<string, unknown>) {
  const c = cardConnection(msg => (msg.type === PLANS ? Promise.resolve(LIST) : Promise.reject(new Error('unexpected'))));
  const el = document.createElement('plan-studio-modes-card-editor') as PlanStudioModesCardEditor;
  el.setConfig(config);
  el.hass = hassOf(c.connection);
  document.body.appendChild(el);
  await flush();
  await el.updateComplete;
  const changes: Record<string, unknown>[] = [];
  document.body.addEventListener('config-changed', e => {
    const ev = e as CustomEvent<{ config: Record<string, unknown> }>;
    expect(ev.bubbles && ev.composed).toBe(true);
    changes.push(ev.detail.config);
  });
  return { c, el, changes };
}

const $ = <T extends Element>(el: HTMLElement, sel: string): T => {
  const found = el.shadowRoot!.querySelector<T>(sel);
  if (!found) throw new Error(`not found: ${sel}`);
  return found;
};
/** The checklist: [id, label, ticked]. */
const checklist = (el: HTMLElement) => [...el.shadowRoot!.querySelectorAll<HTMLInputElement>('.rows input[type="checkbox"]')]
  .map(i => [i.dataset.id, i.closest('label')?.textContent?.trim(), i.checked]);

function tick(el: HTMLElement, id: string, checked: boolean): void {
  const i = $<HTMLInputElement>(el, `.rows input[data-id="${id}"]`);
  i.checked = checked;
  i.dispatchEvent(new Event('change', { bubbles: true }));
}

async function showView(el: HTMLElement, c: ReturnType<typeof cardConnection>, plan = VIEW_P1) {
  c.last(VIEW).push(frame(plan));
  await (el as PlanStudioModesCardEditor).updateComplete;
}

describe('Modes card editor', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('Plan (the plan list) and Title as in the Plan card editor', async () => {
    const { c, el, changes } = await editor({ type: TYPE, plan: 'P2', title: 'Modes' });
    expect(c.sent).toEqual([{ type: PLANS }]);
    expect([...$<HTMLSelectElement>(el, 'select').options].map(o => [o.value, o.textContent?.trim()]))
      .toEqual([['', 'First plan'], ['P1', 'Home'], ['P2', 'Cottage']]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P2');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Modes');
    const s = $<HTMLSelectElement>(el, 'select');
    s.value = '';
    s.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Modes' });
  });

  it('the checklist lists the plan\'s rows in card order, ticked unless hidden; the view follows the configured plan', async () => {
    const { c, el } = await editor({ type: TYPE, plan: 'P1', hide: ['r-boiler'] });
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P1' });
    expect(el.shadowRoot!.querySelector('.rows')?.textContent).toContain('Loading…');
    await showView(el, c);
    expect(checklist(el)).toEqual([['r-kitchen', 'Light Kitchen', true], ['r-boiler', 'Boiler', false], ['v-sleep', 'Sleep', true]]);
    const s = $<HTMLSelectElement>(el, 'select');
    s.value = 'P2';
    s.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(c.of(VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    expect(c.last(VIEW).msg).toEqual({ type: VIEW, plan_id: 'P2' });
  });

  it('unticking adds the id to hide, ticking removes it; hide is absent when empty; an unknown hidden id is kept', async () => {
    const { c, el, changes } = await editor({ type: TYPE, title: 'Modes' });
    await showView(el, c);
    expect(c.last(VIEW).msg).toEqual({ type: VIEW });
    tick(el, 'v-sleep', false);
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Modes', hide: ['v-sleep'] });
    tick(el, 'r-kitchen', false);
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Modes', hide: ['v-sleep', 'r-kitchen'] });
    await el.updateComplete;
    expect(checklist(el).map(r => r[2])).toEqual([false, true, false]);
    tick(el, 'v-sleep', true);
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Modes', hide: ['r-kitchen'] });
    tick(el, 'r-kitchen', true);
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Modes' });

    el.setConfig({ type: TYPE, hide: ['gone'] });
    await el.updateComplete;
    tick(el, 'r-boiler', false);
    expect(changes.at(-1)).toEqual({ type: TYPE, hide: ['gone', 'r-boiler'] });
  });

  it('a rule without a mode in the view is not in the checklist', async () => {
    const { c, el } = await editor({ type: TYPE });
    const cond: ViewRule = { id: 'r-cond', name: 'Leak Main', zoneId: null, kind: 'condition' };
    await showView(el, c, viewPlan([roomLevel([])], [cond, KITCHEN], 'P1', []));
    expect(checklist(el)).toEqual([['r-kitchen', 'Light Kitchen', true]]);
  });

  it('no plan, and a plan without rows, say so in place of the checklist', async () => {
    const { c, el } = await editor({ type: TYPE });
    c.last(VIEW).push(frame(null));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.rows')?.textContent).toContain('No plan yet: create one in Plan Studio');
    await showView(el, c, viewPlan([roomLevel([])], [], 'P1', []));
    expect(el.shadowRoot!.querySelector('.rows')?.textContent).toContain('Nothing to show: no automation with a mode and no virtual switch');
  });

  it('the view subscription stops when the editor is detached and moves to a new connection', async () => {
    const { c, el } = await editor({ type: TYPE });
    el.remove();
    expect(c.of(VIEW)[0].unsub).toHaveBeenCalledTimes(1);
    document.body.appendChild(el);
    await el.updateComplete;
    expect(c.of(VIEW)).toHaveLength(2);
    const d = cardConnection(() => Promise.resolve(LIST));
    el.hass = hassOf(d.connection);
    await flush();
    await el.updateComplete;
    expect(c.of(VIEW)[1].unsub).toHaveBeenCalledTimes(1);
    expect(d.of(VIEW)).toHaveLength(1);
  });
});
