// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createMockHass, simulateForeignSave, STORAGE_KEY } from '../../dev/mock-hass';
import type { HassLike } from '../../src/api';
import { newRule } from '../../src/model/rules';
import { emptyPlan, type Plan, type Rule } from '../../src/model/types';
import type { PlanStudioPanel } from '../../src/panel/plan-studio-panel';
import { $, drawBox, mount, press, pressSave, stored } from './helpers';

const draftKeys = () => Object.keys(localStorage).filter(k => k.startsWith('plan_studio.draft.'));

function seed(...plans: Plan[]): Plan[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: Object.fromEntries(plans.map(p => [p.id, p])) }));
  return plans;
}
const plan = (name: string, revision: number, rules?: Rule[]): Plan => ({ ...emptyPlan(name), revision, ...(rules ? { rules } : {}) });
const rule = (id: string, name: string, over: Partial<Rule> = {}): Rule => ({ ...newRule(null), id, name, inputs: [{ source: { device: 'd' } }], ...over });

/** Picks a plan in the top bar selector. */
async function pickPlan(el: PlanStudioPanel, id: string): Promise<void> {
  const sel = $<HTMLSelectElement>(el, 'select.plan-pick');
  sel.value = id;
  sel.dispatchEvent(new Event('change'));
  await el.updateComplete;
}

/** The mock hass whose answers to a command type can be held back (`hold` returns the release); `sent` logs every command. */
function gatedHass(): { hass: HassLike; sent: { type: string; plan_id?: unknown }[]; hold(type: string): () => void } {
  const base = createMockHass();
  const gates = new Map<string, Promise<void>>();
  const sent: { type: string; plan_id?: unknown }[] = [];
  const hass: HassLike = {
    ...base,
    connection: {
      ...base.connection,
      async sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T> {
        sent.push({ type: String(msg.type), plan_id: msg.plan_id });
        const g = gates.get(String(msg.type));
        if (g) await g;
        return base.connection.sendMessagePromise<T>(msg);
      },
    },
  };
  const hold = (type: string) => {
    let release!: () => void;
    gates.set(type, new Promise<void>(r => { release = r; }));
    return () => { gates.delete(type); release(); };
  };
  return { hass, sent, hold };
}

describe('save as new (P2)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('the copy is stored with every rule disabled, the panel keeps them disabled and says so', async () => {
    const [first] = seed(plan('First', 1, [rule('r1', 'Kitchen light'), rule('r2', 'Vent', { enabled: false })]));
    const el = await mount();
    await drawBox(el);
    simulateForeignSave();
    await pressSave(el);
    expect(el.save.state).toBe('conflict');
    $<HTMLButtonElement>(el, '[data-action="save-as-new"]').click();
    await vi.waitFor(() => expect(el.save.state).toBe('saved'));
    await el.updateComplete;
    const copy = stored().find(p => p.id !== first.id)!;
    expect(copy.rules!.map(r => [r.id, r.enabled])).toEqual([['r1', false], ['r2', false]]);
    expect(stored().find(p => p.id === first.id)!.rules!.map(r => r.enabled)).toEqual([undefined, false]); // the original is untouched
    expect(el.notice).toBe('Rules are disabled in the copy.');
    expect(el.shadowRoot!.querySelector('.props .warn')!.textContent).toBe('Rules are disabled in the copy.');
    // The open plan is the copy: its rules stay disabled, also after an undo, so the next Save cannot switch them back on.
    expect(el.rules.map(r => r.enabled)).toEqual([false, false]);
    expect(el.save.dirty).toBe(false);
    $<HTMLButtonElement>(el, 'button[title="Undo"]').click();
    await el.updateComplete;
    expect(el.rules.map(r => r.enabled)).toEqual([false, false]);
    await pressSave(el);
    expect(stored().find(p => p.id === copy.id)!.rules!.map(r => r.enabled)).toEqual([false, false]);
  });

  it('the notice also shows in the Automation step, where the copy is saved from', async () => {
    seed(plan('First', 1, [rule('r1', 'Kitchen light')]));
    const el = await mount();
    await drawBox(el);
    await press(el, '.top button[data-mode="automation"]');
    simulateForeignSave();
    await pressSave(el);
    expect(el.save.state).toBe('conflict');
    $<HTMLButtonElement>(el, '[data-action="save-as-new"]').click();
    await vi.waitFor(() => expect(el.save.state).toBe('saved'));
    await el.updateComplete;
    expect(el.mode).toBe('automation');
    expect($(el, '.props [data-notice="session"]').textContent!.trim()).toBe('Rules are disabled in the copy.');
  });

  it('a copy without rules gets no notice', async () => {
    seed(plan('First', 1));
    const el = await mount();
    await drawBox(el);
    simulateForeignSave();
    await pressSave(el);
    $<HTMLButtonElement>(el, '[data-action="save-as-new"]').click();
    await vi.waitFor(() => expect(el.save.state).toBe('saved'));
    expect(el.notice).toBeNull();
  });
});

describe('orphan drafts (P3)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  /** One stored plan; the user starts a new plan, draws walls and leaves the page (its draft stays in localStorage). */
  async function leaveNewPlan(): Promise<{ home: Plan; newId: string }> {
    const [home] = seed(plan('Home', 1));
    const el = await mount();
    expect(el.plan!.id).toBe(home.id);
    await press(el, '[data-action="new-plan"]');
    el.plan = { ...el.plan!, name: 'Garage' };
    await drawBox(el);
    const newId = el.plan!.id;
    expect(newId).not.toBe(home.id);
    el.remove(); // in-app navigation: the draft is written
    expect(draftKeys()).toEqual([`plan_studio.draft.${newId}`]);
    return { home, newId };
  }

  it('the draft of a plan the server does not have is offered on load and restores as that unsaved plan', async () => {
    const { home, newId } = await leaveNewPlan();
    const el = await mount();
    expect(el.plan!.id).toBe(home.id);
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-action="restore"]')).not.toBeNull());
    expect($(el, '.dialog p').textContent!.trim()).toMatch(/^Restore unsaved plan 'Garage' from .+\? It is not stored on the server\.$/);
    await press(el, '[data-action="restore"]');
    expect(el.plan!.id).toBe(newId);
    expect(el.plan!.name).toBe('Garage');
    expect(el.level!.walls).toHaveLength(4);
    expect(el.save.dirty).toBe(true);
    expect(el.save.baseRevision).toBeNull();
    expect(el.session.savedRules).toEqual([]);
    await pressSave(el);
    expect(el.save.state).toBe('saved');
    expect(stored().map(p => p.name).sort()).toEqual(['Garage', 'Home']);
    expect(draftKeys()).toEqual([]);
  });

  it('Discard removes the orphan draft; the stored plan stays open', async () => {
    const { home } = await leaveNewPlan();
    const el = await mount();
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-action="discard"]')).not.toBeNull());
    await press(el, '[data-action="discard"]');
    expect(el.plan!.id).toBe(home.id);
    expect(draftKeys()).toEqual([]);
    el.remove();
    const again = await mount();
    await new Promise(r => setTimeout(r, 50));
    expect(again.shadowRoot!.querySelector('.dialog')).toBeNull();
  });

  /** Escape on the restore prompt of the orphan draft: the banner stays. */
  async function toBanner(el: PlanStudioPanel): Promise<void> {
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-action="restore"]')).not.toBeNull());
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.draft-banner')).not.toBeNull();
  }

  it('Restore and Discard of the orphan wait while the open plan saves', async () => {
    const { home, newId } = await leaveNewPlan();
    const { hass, hold } = gatedHass();
    const el = await mount(hass);
    await toBanner(el);
    await drawBox(el); // the open plan is dirty
    const release = hold('plan_studio/plans/save');
    $<HTMLButtonElement>(el, 'button[data-action="save"]').click();
    await el.updateComplete;
    expect(el.save.state).toBe('saving');
    await press(el, '.draft-banner [data-action="banner-restore"]');
    await press(el, '.draft-banner [data-action="banner-discard"]');
    el.session.restoreDraft(el.pendingDraft!);
    el.session.discardDraft(el.pendingDraft!);
    expect(el.plan!.id).toBe(home.id);
    expect(el.pendingDraft?.planId).toBe(newId);
    expect(draftKeys()).toContain(`plan_studio.draft.${newId}`);
    release();
    await vi.waitFor(() => expect(el.save.state).toBe('saved'));
    await el.updateComplete;
    expect(el.save.baseRevision).toBe(2);
    expect(localStorage.getItem('plan_studio.lastPlanId')).toBe(home.id);
    // Once the save landed, Restore opens the orphan as an unsaved plan.
    await press(el, '.draft-banner [data-action="banner-restore"]');
    expect(el.plan!.id).toBe(newId);
    expect(el.save.baseRevision).toBeNull();
    expect(el.session.savedRules).toEqual([]);
  });

  it('a Restore of the orphan while another plan is fetched is refused (the fetch would undo it)', async () => {
    const [home, other] = seed(plan('Home', 1), plan('Other', 2));
    const orphan = { ...emptyPlan('Garage'), id: 'ORPH' };
    localStorage.setItem('plan_studio.draft.ORPH', JSON.stringify({ planId: 'ORPH', baseRevision: null, plan: orphan, savedAt: Date.now() }));
    const { hass, hold } = gatedHass();
    const el = await mount(hass);
    expect(el.plan!.id).toBe(home.id);
    await toBanner(el);
    const release = hold('plan_studio/plans/get');
    await pickPlan(el, other.id);
    await press(el, '.draft-banner [data-action="banner-restore"]');
    el.session.restoreDraft(el.pendingDraft!);
    expect(el.plan!.id).toBe(home.id);
    release();
    await vi.waitFor(() => expect(el.plan!.id).toBe(other.id));
    expect(localStorage.getItem('plan_studio.draft.ORPH')).not.toBeNull(); // still offered at the next load
  });

  it('Escape leaves a banner naming the orphan plan', async () => {
    await leaveNewPlan();
    const el = await mount();
    await vi.waitFor(() => expect(el.shadowRoot!.querySelector('[data-action="restore"]')).not.toBeNull());
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await el.updateComplete;
    expect($(el, '.draft-banner span').textContent!.trim()).toMatch(/^Unsaved plan 'Garage' from .+ available$/);
  });
});

describe('plan switching (P4)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('edits and a save during the fetch of another plan are refused; the new plan keeps its own revision', async () => {
    const [first, second] = seed(plan('First', 3), plan('Second', 7));
    const { hass, sent, hold } = gatedHass();
    const el = await mount(hass);
    expect(el.plan!.id).toBe(first.id);
    const releaseGet = hold('plan_studio/plans/get');
    const releaseSave = hold('plan_studio/plans/save');
    await pickPlan(el, second.id);
    expect(el.plan!.id).toBe(first.id); // still fetching
    await drawBox(el);
    expect(el.level!.walls).toHaveLength(0);
    expect(el.save.dirty).toBe(false);
    el.commit({ ...el.level!, name: 'Edited' }); // a side panel edit
    expect(el.level!.name).not.toBe('Edited');
    $<HTMLButtonElement>(el, 'button[data-action="save"]').click();
    void el.doSave(); // Ctrl+S
    await el.updateComplete;
    releaseGet();
    await vi.waitFor(() => expect(el.plan!.id).toBe(second.id));
    releaseSave();
    await new Promise(r => setTimeout(r, 0));
    expect(sent.filter(m => m.type === 'plan_studio/plans/save')).toEqual([]);
    expect(el.save.baseRevision).toBe(7);
    expect(stored().find(p => p.id === first.id)!.revision).toBe(3);
  });

  it('another pick, a new plan or a delete during the fetch is ignored; a failed fetch ends the switch', async () => {
    const [first, second, third] = seed(plan('First', 1), plan('Second', 2), plan('Third', 3));
    const { hass, sent, hold } = gatedHass();
    const el = await mount(hass);
    const gets = () => sent.filter(m => m.type === 'plan_studio/plans/get').map(m => m.plan_id);
    expect(gets()).toEqual([first.id]);
    const release = hold('plan_studio/plans/get');
    await pickPlan(el, second.id);
    await pickPlan(el, third.id);
    $<HTMLButtonElement>(el, '[data-action="new-plan"]').click();
    $<HTMLButtonElement>(el, '[data-action="delete-plan"]').click();
    await el.updateComplete;
    expect(el.dialog).toBeNull();
    release();
    await vi.waitFor(() => expect(el.plan!.id).toBe(second.id));
    await new Promise(r => setTimeout(r, 0));
    expect(el.plan!.id).toBe(second.id);
    expect(gets()).toEqual([first.id, second.id]);
    // A fetch that fails: the open plan stays, the notice says why, and editing works again.
    const again = hold('plan_studio/plans/get');
    await pickPlan(el, third.id);
    seed(plan('First', 1)); // Third is gone meanwhile
    again();
    await vi.waitFor(() => expect(el.notice).toBe('Plan not found'));
    expect(el.plan!.id).toBe(second.id);
    await drawBox(el);
    expect(el.level!.walls).toHaveLength(4);
  });

  it('a pick while a plan is being deleted is ignored', async () => {
    const [first, second, third] = seed(plan('First', 1), plan('Second', 2), plan('Third', 3));
    const { hass, hold } = gatedHass();
    const el = await mount(hass);
    expect(el.plan!.id).toBe(first.id);
    const release = hold('plan_studio/plans/delete');
    await press(el, '[data-action="delete-plan"]');
    await press(el, '[data-action="delete-confirm"]');
    expect(el.deleting).toBe(true);
    await pickPlan(el, third.id);
    await new Promise(r => setTimeout(r, 0));
    expect(el.plan!.id).toBe(first.id);
    release();
    await vi.waitFor(() => expect(el.deleting).toBe(false));
    expect(el.plan!.id).toBe(second.id);
  });

  it('Ctrl+S, Overwrite or Save as new while a plan is being deleted sends no save', async () => {
    const [first, second] = seed(plan('First', 1), plan('Second', 2));
    const { hass, sent, hold } = gatedHass();
    const el = await mount(hass);
    expect(el.plan!.id).toBe(first.id);
    await drawBox(el); // unsaved edits: a save would have something to send
    const release = hold('plan_studio/plans/delete');
    await press(el, '[data-action="delete-plan"]');
    await press(el, '[data-action="delete-confirm"]');
    expect(el.deleting).toBe(true);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 's', code: 'KeyS', ctrlKey: true, bubbles: true, composed: true }));
    void el.doSave();
    void el.session.doOverwrite();
    void el.session.doSaveAsNew();
    await new Promise(r => setTimeout(r, 0));
    expect(sent.filter(m => m.type === 'plan_studio/plans/save')).toEqual([]);
    release();
    await vi.waitFor(() => expect(el.deleting).toBe(false));
    expect(el.plan!.id).toBe(second.id);
    expect(el.save.baseRevision).toBe(2);
    expect(el.dialog).toBeNull();
    expect(sent.filter(m => m.type === 'plan_studio/plans/save')).toEqual([]);
  });
});
