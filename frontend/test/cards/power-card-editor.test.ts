// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import type { PlanStudioPowerCardEditor } from '../../src/cards/power-card-editor';
import { cardConnection, flush, hassOf } from './helpers';

const PLANS = 'plan_studio/view/plans';
const LIST = { plans: [{ id: 'P1', name: 'Home' }, { id: 'P2', name: 'Cottage' }] };
const TYPE = 'custom:plan-studio-power-card';

/** An editor with a hass whose connection answers the plan list. */
async function editor(config: Record<string, unknown>) {
  const c = cardConnection(msg => (msg.type === PLANS ? Promise.resolve(LIST) : Promise.reject(new Error('unexpected'))));
  const el = document.createElement('plan-studio-power-card-editor') as PlanStudioPowerCardEditor;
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

describe('Power card editor', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('Plan, Title and the fit checkbox; no subscription', async () => {
    const { c, el } = await editor({ type: TYPE, plan: 'P2', title: 'Power' });
    expect(c.sent).toEqual([{ type: PLANS }]);
    expect(c.subs).toEqual([]);
    expect([...$<HTMLSelectElement>(el, 'select').options].map(o => [o.value, o.textContent?.trim()]))
      .toEqual([['', 'First plan'], ['P1', 'Home'], ['P2', 'Cottage']]);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('P2');
    expect($<HTMLInputElement>(el, 'input[type="text"]').value).toBe('Power');
    expect(el.shadowRoot!.querySelectorAll('select')).toHaveLength(1);
    expect(el.shadowRoot!.querySelectorAll('input')).toHaveLength(2);
    expect($<HTMLLabelElement>(el, 'label.check').textContent?.trim()).toBe('Always fit the whole schematic');
  });

  it('the fit checkbox is off by default; on writes fit: true, off removes the key (never fit: false)', async () => {
    const { el, changes } = await editor({ type: TYPE, title: 'Power' });
    const box = $<HTMLInputElement>(el, 'input[type="checkbox"]');
    expect(box.checked).toBe(false);
    box.checked = true;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Power', fit: true });
    await el.updateComplete;
    expect($<HTMLInputElement>(el, 'input[type="checkbox"]').checked).toBe(true);
    box.checked = false;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Power' });
    const on = await editor({ type: TYPE, fit: true });
    expect($<HTMLInputElement>(on.el, 'input[type="checkbox"]').checked).toBe(true);
  });

  it('every change fires config-changed with the new config, writes no defaults and keeps unknown keys', async () => {
    const { el, changes } = await editor({ type: TYPE, plan: 'P1', title: 'Power', grid_options: { columns: 6 } });
    const s = $<HTMLSelectElement>(el, 'select');
    s.value = '';
    s.dispatchEvent(new Event('change', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, title: 'Power', grid_options: { columns: 6 } });
    const i = $<HTMLInputElement>(el, 'input[type="text"]');
    i.value = ' ';
    i.dispatchEvent(new Event('input', { bubbles: true }));
    expect(changes.at(-1)).toEqual({ type: TYPE, grid_options: { columns: 6 } });
  });

  it('a configured plan that no longer exists stays selectable as "<id> (missing)"', async () => {
    const { el } = await editor({ type: TYPE, plan: 'gone' });
    expect([...$<HTMLSelectElement>(el, 'select').options].map(o => o.textContent?.trim())).toEqual(['First plan', 'Home', 'Cottage', 'gone (missing)']);
    expect($<HTMLSelectElement>(el, 'select').value).toBe('gone');
  });
});
