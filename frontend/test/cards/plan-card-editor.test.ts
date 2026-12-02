// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { PlanStudioPlanCard } from '../../src/cards/plan-card';
import type { PlanStudioPlanCardEditor } from '../../src/cards/plan-card-editor';
import { cardConnection, flush, hassOf } from './helpers';

const PLANS = 'plan_studio/view/plans';
const LIST = { plans: [{ id: 'P1', name: 'Home' }, { id: 'P2', name: 'Cottage' }] };

/** An editor with a hass whose connection answers the plan list (or rejects with `fail`). */
async function editor(config: Record<string, unknown>, fail?: unknown) {
  const c = cardConnection(msg => (msg.type === PLANS ? (fail ? Promise.reject(fail) : Promise.resolve(LIST)) : Promise.reject(new Error('unexpected'))));
  const el = document.createElement('plan-studio-plan-card-editor') as PlanStudioPlanCardEditor;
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
const options = (el: HTMLElement) => [...$<HTMLSelectElement>(el, 'select').options].map(o => [o.value, o.textContent?.trim()]);

function choose(el: HTMLElement, value: string): void {
  const s = $<HTMLSelectElement>(el, 'select');
  s.value = value;
  s.dispatchEvent(new Event('change', { bubbles: true }));
}

function type(el: HTMLElement, value: string): void {
  const i = $<HTMLInputElement>(el, 'input[type="text"]');
  i.value = value;
  i.dispatchEvent(new Event('input', { bubbles: true }));
}

function cones(el: HTMLElement, checked: boolean): void {
  const i = $<HTMLInputElement>(el, 'input[type="checkbox"]');
  i.checked = checked;
  i.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Plan card editor', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('the card gives the editor element', () => {
    const el = PlanStudioPlanCard.getConfigElement();
    expect(el.tagName.toLowerCase()).toBe('plan-studio-plan-card-editor');
  });

  it('lists "First plan" and the plans from view/plans; shows the configuration', async () => {
    const { c, el } = await editor({ type: 'custom:plan-studio-plan-card', plan: 'P2', title: 'Ground floor', cones: false });
    expect(c.sent).toEqual([{ type: PLANS }]);
    expect(options(el)).toEqual([['', 'First plan'], ['P1', 'Home'], ['P2', 'Cottage']]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P2');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Ground floor');
    expect($<HTMLInputElement>(el, 'input[type="checkbox"]').checked).toBe(false);
  });

  it('the defaults: First plan selected, no title, cones checked', async () => {
    const { el } = await editor({ type: 'custom:plan-studio-plan-card' });
    expect($<HTMLSelectElement>(el, 'select').value).toBe('');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('');
    expect($<HTMLInputElement>(el, 'input[type="checkbox"]').checked).toBe(true);
  });

  it('a configured plan that no longer exists stays selectable as "<id> (missing)"', async () => {
    const { el } = await editor({ type: 'custom:plan-studio-plan-card', plan: 'gone' });
    expect(options(el)).toEqual([['', 'First plan'], ['P1', 'Home'], ['P2', 'Cottage'], ['gone', 'gone (missing)']]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('gone');
  });

  it('every change fires config-changed with the new config, writes no defaults and keeps unknown keys', async () => {
    const base = { type: 'custom:plan-studio-plan-card', plan: 'P1', title: 'Home', cones: false, view_layout: { column: 2 } };
    const { el, changes } = await editor(base);
    choose(el, '');
    expect(changes.at(-1)).toEqual({ type: 'custom:plan-studio-plan-card', title: 'Home', cones: false, view_layout: { column: 2 } });
    choose(el, 'P2');
    expect(changes.at(-1)).toEqual({ ...base, plan: 'P2' });
    type(el, 'Flat');
    expect(changes.at(-1)).toEqual({ ...base, plan: 'P2', title: 'Flat' });
    type(el, '   ');
    expect(changes.at(-1)).toEqual({ type: 'custom:plan-studio-plan-card', plan: 'P2', cones: false, view_layout: { column: 2 } });
    cones(el, true);
    expect(changes.at(-1)).toEqual({ type: 'custom:plan-studio-plan-card', plan: 'P2', view_layout: { column: 2 } });
    cones(el, false);
    expect(changes.at(-1)).toEqual({ type: 'custom:plan-studio-plan-card', plan: 'P2', cones: false, view_layout: { column: 2 } });
    expect(changes).toHaveLength(6);
  });

  it('the plan list is asked once per connection, not on every hass', async () => {
    const { c, el } = await editor({ type: 'custom:plan-studio-plan-card' });
    el.hass = { ...hassOf(c.connection), states: { 'light.x': { state: 'on' } } };
    await flush();
    expect(c.sent).toHaveLength(1);
    const d = cardConnection(() => Promise.resolve({ plans: [{ id: 'P9', name: 'Other' }] }));
    el.hass = hassOf(d.connection);
    await flush();
    await el.updateComplete;
    expect(d.sent).toEqual([{ type: PLANS }]);
    expect(options(el)).toEqual([['', 'First plan'], ['P9', 'Other']]);
  });

  it('a failed plan list keeps the configured id selectable and says why', async () => {
    const { el } = await editor({ type: 'custom:plan-studio-plan-card', plan: 'P1' }, { code: 'unknown_command', message: 'Unknown command' });
    expect(options(el)).toEqual([['', 'First plan'], ['P1', 'P1']]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P1');
    expect(el.shadowRoot!.textContent).toContain('Unknown command');
  });

  it('setConfig after a change shows the new configuration', async () => {
    const { el } = await editor({ type: 'custom:plan-studio-plan-card' });
    el.setConfig({ type: 'custom:plan-studio-plan-card', plan: 'P1', title: 'Hall', cones: false });
    await el.updateComplete;
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P1');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Hall');
    expect($<HTMLInputElement>(el, 'input[type="checkbox"]').checked).toBe(false);
  });
});
