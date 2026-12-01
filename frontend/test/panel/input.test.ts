// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { $, drawBox, key, mount, pointer, pressSave, undo } from './helpers';
import { createMockHass, simulateForeignSave, STORAGE_KEY } from '../../dev/mock-hass';
import { SCENES } from '../../dev/scenes';
import type { Plan } from '../../src/model/types';

describe('panel input edge cases', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('pointercancel aborts a select-tool drag without committing', async () => {
    const el = await mount();
    await drawBox(el);
    $<HTMLButtonElement>(el, 'button[data-tool="select"]').click();
    await el.updateComplete;
    const before = el.history!.current.level;
    pointer(el, 'pointerdown', 300, -100); // top wall axis
    pointer(el, 'pointermove', 300, -600);
    expect(el.activeTool.preview().level).toBeDefined();
    pointer(el, 'pointercancel', 300, -600);
    pointer(el, 'pointerup', 300, -600);
    expect(el.activeTool.preview().level).toBeUndefined();
    expect(el.history!.current.level).toBe(before);
  });

  it('lostpointercapture also aborts the drag', async () => {
    const el = await mount();
    await drawBox(el);
    $<HTMLButtonElement>(el, 'button[data-tool="select"]').click();
    await el.updateComplete;
    const before = el.history!.current.level;
    pointer(el, 'pointerdown', 300, -100);
    pointer(el, 'pointermove', 300, -600);
    pointer(el, 'lostpointercapture', 300, -600);
    pointer(el, 'pointerup', 300, -600);
    expect(el.history!.current.level).toBe(before);
  });

  it('Ctrl+click (or Cmd+click) on a wall trims it in one Undo step', async () => {
    const el = await mount();
    await drawBox(el);
    $<HTMLButtonElement>(el, 'button[data-tool="select"]').click();
    await el.updateComplete;
    const before = el.history!.current.level;
    // The box's top wall has no intersections inside it: the trim deletes it.
    pointer(el, 'pointerdown', 300, -100, 0, { ctrlKey: true });
    pointer(el, 'pointerup', 300, -100, 0, { ctrlKey: true });
    expect(el.history!.current.level.walls).toHaveLength(3);
    await undo(el);
    expect(el.history!.current.level).toBe(before);
    pointer(el, 'pointerdown', 300, -100, 0, { metaKey: true });
    pointer(el, 'pointerup', 300, -100, 0, { metaKey: true });
    expect(el.history!.current.level.walls).toHaveLength(3);
  });

  it('space used for panning never reaches the tool buffer', async () => {
    const el = await mount();
    $<HTMLButtonElement>(el, 'button[data-tool="wall"]').click();
    await el.updateComplete;
    click0(el);
    key(el, 'keydown', '3');
    key(el, 'keydown', ' ');
    key(el, 'keydown', ' ', { repeat: true });
    pointer(el, 'pointerdown', 50, 50);
    pointer(el, 'pointermove', 80, 80);
    pointer(el, 'pointerup', 80, 80);
    key(el, 'keyup', ' ');
    expect(el.activeTool.preview().tracker?.first).toBe('3');
    // A plain tap of space (no pan) still reaches the tool as a thousands separator.
    key(el, 'keydown', ' ');
    key(el, 'keyup', ' ');
    expect(el.activeTool.preview().tracker?.first).toBe('3 ');
    expect(el.history!.current.level.walls.length).toBe(0); // the pan did not add a segment
  });

  it('Escape closes the conflict dialog and keys do not reach History while it is open', async () => {
    const el = await mount();
    await drawBox(el);
    await pressSave(el);
    simulateForeignSave();
    await pressSave(el);
    expect(el.shadowRoot!.querySelector('.dialog')).not.toBeNull();
    key(el, 'keydown', 'z', { ctrlKey: true });
    expect(el.history!.current.level.walls.length).toBe(4);
    key(el, 'keydown', 'Escape');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.dialog')).toBeNull();
  });

  it('Space on a focused button of the panel belongs to the button: not prevented, never reaches the tool', async () => {
    const el = await mount();
    $<HTMLButtonElement>(el, 'button[data-tool="wall"]').click();
    await el.updateComplete;
    click0(el);
    key(el, 'keydown', '3');
    const btn = $<HTMLButtonElement>(el, 'button[data-tool="wall"]');
    btn.focus();
    const down = new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, composed: true, cancelable: true });
    btn.dispatchEvent(down);
    btn.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true, composed: true, cancelable: true }));
    expect(down.defaultPrevented).toBe(false);
    expect(el.activeTool.preview().tracker?.first).toBe('3');
  });

  describe('Ctrl+S never opens the browser Save dialog', () => {
    const ctrlS = (target: EventTarget, init: KeyboardEventInit = { ctrlKey: true }): KeyboardEvent => {
      const e = new KeyboardEvent('keydown', { key: 's', code: 'KeyS', bubbles: true, composed: true, cancelable: true, ...init });
      target.dispatchEvent(e);
      return e;
    };
    const stored = (): Plan => Object.values(JSON.parse(localStorage.getItem(STORAGE_KEY)!).plans as Record<string, Plan>)[0];

    it('in the brightness field: the typed value commits and the plan is saved with it', async () => {
      const plan: Plan = structuredClone(SCENES.room.plans[0]);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { [plan.id]: plan } }));
      const el = await mount(createMockHass({ demo: true }));
      el.setMode('binding');
      el.selection = { kind: 'device', id: 'd-light' };
      await el.updateComplete;
      const f = $<HTMLInputElement>(el, 'input[data-field="brightness"]');
      f.focus();
      f.value = '49';
      // A browser fires `change` when a field whose value was typed loses the focus; happy-dom does not.
      f.addEventListener('blur', () => f.dispatchEvent(new Event('change', { bubbles: true, composed: true })), { once: true });
      const e = ctrlS(f);
      expect(e.defaultPrevented).toBe(true);
      await vi.waitFor(() => expect(el.save.state).not.toBe('saving'));
      expect(stored().levels[0].devices.find(d => d.id === 'd-light')!.props).toMatchObject({ brightness: 49 });
      expect(el.save.dirty).toBe(false);
    });

    it('AltGr+S (Ctrl+Alt on Windows) in a field types its character: the default is not prevented', async () => {
      const el = await mount();
      const f = $<HTMLInputElement>(el, 'input.plan-name');
      f.focus();
      expect(ctrlS(f, { key: 'ś', ctrlKey: true, altKey: true }).defaultPrevented).toBe(false);
    });

    it('Cmd+S on the canvas saves; with a dialog open only the default is prevented', async () => {
      const el = await mount();
      await drawBox(el);
      expect(ctrlS(el, { metaKey: true }).defaultPrevented).toBe(true);
      await vi.waitFor(() => expect(el.save.dirty).toBe(false));
      expect(stored().levels[0].walls).toHaveLength(4);
      simulateForeignSave();
      await drawBox(el);
      await pressSave(el); // conflict: the dialog stays open
      expect(el.dialog).not.toBeNull();
      const before = localStorage.getItem(STORAGE_KEY);
      expect(ctrlS(el).defaultPrevented).toBe(true);
      await el.updateComplete;
      expect(el.dialog).not.toBeNull();
      expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
    });
  });
});

function click0(el: Parameters<typeof pointer>[0]): void {
  pointer(el, 'pointerdown', 0, 0);
  pointer(el, 'pointerup', 0, 0);
}
