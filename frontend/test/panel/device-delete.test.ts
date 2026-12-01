// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { STORAGE_KEY } from '../../dev/mock-hass';
import type { PlanStudioPanel } from '../../src/panel/plan-studio-panel';
import { $, key, mount, press, undo } from './helpers';
import { rectRoomLevel } from '../fixtures';
import { deviceDefaults, type Device, type DevicePlacement, type Plan, type Rule } from '../../src/model/types';
import { newRule } from '../../src/model/rules';

const eq = (id: string, name: string, placement: DevicePlacement, bindings?: Device['bindings']): Device => ({
  id, name, invalid: false, placement, props: deviceDefaults('equipment', 'free'), bindings,
});
const none: DevicePlacement = { mode: 'none' };
const free = (x: number, y: number): DevicePlacement => ({ mode: 'free', x, y, rotation: 0 });

/** Stores one plan: a 4000 x 3000 room with `devices`, raw `power` and `rules`. */
function seed(devices: Device[], power?: unknown, rules?: Rule[]): void {
  const level = { ...rectRoomLevel(4000, 3000, 200), devices, switchesMigrated: true as const };
  const plan = { id: 'P1', name: 'Home', schemaVersion: 2, revision: 1, levels: [level], ...(power ? { power } : {}), ...(rules ? { rules } : {}) } as Plan;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { P1: plan } }));
}

/** The RCBO of the owner's plan: not on the plan, one Power block wired between the grid and the remainder. */
const rcboPower = {
  blocks: [
    { id: 'grid', kind: 'grid', x: 0, y: 0 },
    { id: 'blk', kind: 'device', x: 0, y: 100, deviceId: 'rcbo' },
    { id: 'rem', kind: 'remainder', x: 0, y: 200 },
  ],
  wires: [
    { id: 'w1', from: { block: 'grid', port: 'OUT' }, to: { block: 'blk', port: 'IN' } },
    { id: 'w2', from: { block: 'blk', port: 'OUT' }, to: { block: 'rem', port: 'IN' } },
  ],
};

const dialogText = (el: PlanStudioPanel) => {
  const d = $(el, '.dialog');
  return {
    title: d.querySelector('h3')!.textContent!.trim(),
    lines: [...d.querySelectorAll('p')].map(p => p.textContent!.trim()),
  };
};
const noDialog = (el: PlanStudioPanel) => el.shadowRoot!.querySelector('.dialog') === null;

describe('deleting a device', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('Backspace after a name commit asks before deleting a device that is not on the plan, naming its Power blocks and wires', async () => {
    seed([eq('rcbo', 'RCBO', none, { power: 'sensor.rcbo_power' })], rcboPower);
    const el = await mount();
    await press(el, '.top button[data-mode="equipment"]');
    await press(el, '[data-list="unplaced"] [data-id="rcbo"]');
    // Type a name and press Enter: the field commits and the focus goes back to the panel.
    const name = $<HTMLInputElement>(el, '.props input[data-field="name"]');
    name.focus();
    name.value = 'RCBO main';
    name.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.level!.devices[0].name).toBe('RCBO main');
    const before = el.history!.current;
    // Backspace to fix a typo reaches the panel: nothing is deleted before a confirmation.
    key(el, 'keydown', 'Backspace');
    await el.updateComplete;
    expect(el.level!.devices.map(d => d.id)).toEqual(['rcbo']);
    expect(el.history!.current).toBe(before);
    expect(dialogText(el)).toEqual({
      title: 'Delete device',
      lines: [
        "Delete device 'RCBO main'? You can undo this until you save.",
        'It is not on the plan.',
        'Also deleted in the Power step: 1 block, 2 wires.',
      ],
    });
    // Cancel and Escape keep everything.
    await press(el, '[data-action="delete-device-cancel"]');
    expect(noDialog(el)).toBe(true);
    expect(el.history!.current).toBe(before);
    key(el, 'keydown', 'Backspace');
    await el.updateComplete;
    key(el, 'keydown', 'Escape');
    await el.updateComplete;
    expect(noDialog(el)).toBe(true);
    expect(el.history!.current).toBe(before);
    expect(el.selection).toEqual({ kind: 'device', id: 'rcbo' });
    // Confirm deletes the device with its block and wires in one undo step.
    key(el, 'keydown', 'Delete');
    await el.updateComplete;
    await press(el, '[data-action="delete-device-confirm"]');
    expect(noDialog(el)).toBe(true);
    expect(el.level!.devices).toEqual([]);
    expect(el.power.blocks.map(b => b.id)).toEqual(['grid', 'rem']);
    expect(el.power.wires).toEqual([]);
    await undo(el);
    expect(el.history!.current).toBe(before);
  });

  it('a placed device with a Power block or used by a rule asks first and says what happens to them', async () => {
    const rule: Rule = { ...newRule(null), id: 'r1', name: 'Kitchen light', inputs: [{ source: { device: 'pir' } }], onTrue: [{ device: 'lamp', do: 'on' }] };
    const motion: Rule = { ...newRule(null), id: 'r2', name: 'Night', inputs: [{ source: { held: { sources: [{ device: 'lamp' }], state: 'on', seconds: 60 } } }] };
    const power = {
      blocks: [{ id: 'grid', kind: 'grid', x: 0, y: 0 }, { id: 'pb', kind: 'device', x: 0, y: 100, deviceId: 'pc' }],
      wires: [{ id: 'w1', from: { block: 'grid', port: 'OUT' }, to: { block: 'pb', port: 'IN' } }],
    };
    seed([eq('lamp', 'Lamp', free(1000, 1000)), eq('pc', 'PC', free(2000, 1000)), eq('pir', 'PIR', free(3000, 1000))], power, [rule, motion]);
    const el = await mount();
    await press(el, '.top button[data-mode="equipment"]');
    el.pickDevice('lamp');
    await el.updateComplete;
    key(el, 'keydown', 'Delete');
    await el.updateComplete;
    expect(dialogText(el).lines).toEqual([
      "Delete device 'Lamp'? You can undo this until you save.",
      'Used by rules: Kitchen light, Night — they stop working until another device is picked.',
    ]);
    await press(el, '[data-action="delete-device-confirm"]');
    expect(el.level!.devices.map(d => d.id)).toEqual(['pc', 'pir']);
    expect(el.rules.map(r => r.id)).toEqual(['r1', 'r2']); // the rules stay (they show the missing device)

    el.pickDevice('pc');
    await el.updateComplete;
    await press(el, '.props [data-action="delete-device"]'); // the Delete button takes the same path
    expect(dialogText(el).lines).toEqual([
      "Delete device 'PC'? You can undo this until you save.",
      "Kept in the Power step, marked 'Device missing': 1 block.",
    ]);
    await press(el, '[data-action="delete-device-confirm"]');
    expect(el.level!.devices.map(d => d.id)).toEqual(['pir']);
    expect(el.power.blocks.map(b => b.id)).toEqual(['grid', 'pb']);
  });

  it('a placed device without Power blocks or rules is deleted at once', async () => {
    seed([eq('pir', 'PIR', free(3000, 1000))]);
    const el = await mount();
    await press(el, '.top button[data-mode="equipment"]');
    el.pickDevice('pir');
    await el.updateComplete;
    key(el, 'keydown', 'Backspace');
    await el.updateComplete;
    expect(noDialog(el)).toBe(true);
    expect(el.level!.devices).toEqual([]);
  });
});
