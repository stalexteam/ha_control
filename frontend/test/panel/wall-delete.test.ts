// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { STORAGE_KEY } from '../../dev/mock-hass';
import type { PlanStudioPanel } from '../../src/panel/plan-studio-panel';
import { $, key, mount, pointer, press, undo } from './helpers';
import { rectRoomLevel } from '../fixtures';
import { deviceDefaults, type Device, type DeviceKind, type Level, type Plan, type Rule } from '../../src/model/types';
import { newRule } from '../../src/model/rules';

/** A wall device of `kind` on wall `wallId` at `offset` mm from its node A. */
const onWall = (id: string, name: string, kind: DeviceKind, wallId: string, offset: number): Device => ({
  id, name, invalid: false, placement: { mode: 'wall', wallId, side: 'right', offset }, props: deviceDefaults(kind, 'wall'),
});

/** Stores one plan: a 4000 x 3000 room (walls w0 top, w1 right, w2 bottom, w3 left) with `devices`, raw `power` and `rules`. */
function seed(devices: Device[], power?: unknown, rules?: Rule[], level: Level = rectRoomLevel(4000, 3000, 200)): void {
  const plan = {
    id: 'P1', name: 'Home', schemaVersion: 2, revision: 1, levels: [{ ...level, devices, switchesMigrated: true as const }],
    ...(power ? { power } : {}), ...(rules ? { rules } : {}),
  } as Plan;
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ plans: { P1: plan } }));
}

/** The room with a T: wall w4 from n4 (2000, 0), hosted on w0, down to n5 (2000, 3000), hosted on w2. */
function teeLevel(): Level {
  const l = rectRoomLevel(4000, 3000, 200);
  l.nodes.push({ id: 'n4', x: 2000, y: 0, host: { wallId: 'w0', offset: 2000 } }, { id: 'n5', x: 2000, y: 3000, host: { wallId: 'w2', offset: 2000 } });
  l.walls.push({ id: 'w4', a: 'n4', b: 'n5', thickness: 200, type: 'partition', baseline: 'center' });
  return l;
}

const switchRule: Rule = { ...newRule(null), id: 'r1', name: 'Hall light', inputs: [{ source: { device: 'sw' } }], onTrue: [{ device: 'lamp', do: 'on' }] };
const socketPower = {
  blocks: [{ id: 'grid', kind: 'grid', x: 0, y: 0 }, { id: 'pb', kind: 'device', x: 0, y: 100, deviceId: 'sock' }],
  wires: [{ id: 'wr', from: { block: 'grid', port: 'OUT' }, to: { block: 'pb', port: 'IN' } }],
};

const dialogText = (el: PlanStudioPanel) => {
  const d = $(el, '.dialog');
  return { title: d.querySelector('h3')!.textContent!.trim(), lines: [...d.querySelectorAll('p')].map(p => p.textContent!.trim()) };
};
const noDialog = (el: PlanStudioPanel) => el.shadowRoot!.querySelector('.dialog') === null;
const walls = (el: PlanStudioPanel) => el.level!.walls.map(w => w.id).sort();
const devices = (el: PlanStudioPanel) => el.level!.devices.map(d => d.id).sort();

async function selectWall(el: PlanStudioPanel, id: string): Promise<void> {
  el.selection = { kind: 'wall', id };
  await el.updateComplete;
}

async function ctrlClick(el: PlanStudioPanel, x: number, y: number, selected?: string): Promise<void> {
  $<HTMLButtonElement>(el, 'button[data-tool="select"]').click();
  await el.updateComplete;
  if (selected) await selectWall(el, selected);
  pointer(el, 'pointerdown', x, y, 0, { ctrlKey: true });
  pointer(el, 'pointerup', x, y, 0, { ctrlKey: true });
  await el.updateComplete;
}

describe('deleting a wall with devices on it', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('Delete on a wall carrying a rule-used wall switch asks first, naming the switch and the rule; Cancel / Esc keep all; confirm = one undo step', async () => {
    seed([
      onWall('sw', 'Switch hall', 'wall_switch', 'w0', 1000), onWall('sock', 'Socket PC', 'socket', 'w0', 3000),
      onWall('plain', 'Spare switch', 'wall_switch', 'w0', 2000), onWall('lamp', 'Lamp', 'wall_light', 'w1', 1000),
    ], socketPower, [switchRule]);
    const el = await mount();
    await selectWall(el, 'w0');
    const before = el.history!.current;
    key(el, 'keydown', 'Delete');
    await el.updateComplete;
    expect(el.history!.current).toBe(before);
    expect(dialogText(el)).toEqual({
      title: 'Delete wall',
      lines: [
        'Delete the wall with the devices mounted on it? You can undo this until you save.',
        'Switch hall: Used by rules: Hall light — they stop working until another device is picked.',
        "Socket PC: Kept in the Power step, marked 'Device missing': 1 block.",
      ],
    });
    await press(el, '[data-action="delete-wall-cancel"]');
    expect(noDialog(el)).toBe(true);
    expect(el.history!.current).toBe(before);
    expect(el.selection).toEqual({ kind: 'wall', id: 'w0' });
    key(el, 'keydown', 'Backspace');
    await el.updateComplete;
    expect(noDialog(el)).toBe(false);
    key(el, 'keydown', 'Escape');
    await el.updateComplete;
    expect(noDialog(el)).toBe(true);
    expect(el.history!.current).toBe(before);
    key(el, 'keydown', 'Delete');
    await el.updateComplete;
    await press(el, '[data-action="delete-wall-confirm"]');
    expect(noDialog(el)).toBe(true);
    expect(walls(el)).toEqual(['w1', 'w2', 'w3']);
    expect(devices(el)).toEqual(['lamp']);
    expect(el.rules.map(r => r.id)).toEqual(['r1']); // the rule stays (it shows the missing device)
    expect(el.power.blocks.map(b => b.id)).toEqual(['grid', 'pb']); // kept, "Device missing"
    await undo(el);
    expect(el.history!.current).toBe(before);
  });

  it('the wall props Delete button takes the same path', async () => {
    seed([onWall('sw', 'Switch hall', 'wall_switch', 'w0', 1000)], undefined, [switchRule]);
    const el = await mount();
    await selectWall(el, 'w0');
    const before = el.history!.current;
    await press(el, '.props [data-action="delete-wall"]');
    expect(el.history!.current).toBe(before);
    expect(dialogText(el).title).toBe('Delete wall');
    await press(el, '[data-action="delete-wall-confirm"]');
    expect(walls(el)).toEqual(['w1', 'w2', 'w3']);
    expect(devices(el)).toEqual([]);
    document.body.innerHTML = ''; localStorage.clear();
    seed([onWall('plain', 'Spare switch', 'wall_switch', 'w0', 1000)]);
    const el2 = await mount();
    await selectWall(el2, 'w0');
    await press(el2, '.props [data-action="delete-wall"]');
    expect(noDialog(el2)).toBe(true);
    expect(walls(el2)).toEqual(['w1', 'w2', 'w3']);
  });

  it('a wall whose devices no rule or Power item uses deletes at once with them', async () => {
    seed([onWall('plain', 'Spare switch', 'wall_switch', 'w0', 2000), onWall('sw', 'Switch hall', 'wall_switch', 'w1', 1000)], undefined, [switchRule]);
    const el = await mount();
    await selectWall(el, 'w0');
    key(el, 'keydown', 'Delete');
    await el.updateComplete;
    expect(noDialog(el)).toBe(true);
    expect(walls(el)).toEqual(['w1', 'w2', 'w3']);
    expect(devices(el)).toEqual(['sw']);
  });

  it('Ctrl+click trim that removes a piece with a rule-used switch asks first; Cancel / Esc keep all and the selection; confirm trims in one step', async () => {
    seed([onWall('sw', 'Switch hall', 'wall_switch', 'w0', 1000), onWall('far', 'Far switch', 'wall_switch', 'w0', 3000)], undefined, [switchRule], teeLevel());
    const el = await mount();
    const before = el.history!.current;
    await ctrlClick(el, 1000, 0, 'w2');
    expect(el.history!.current).toBe(before);
    expect(dialogText(el)).toEqual({
      title: 'Delete wall piece',
      lines: [
        'Delete this piece of the wall with the devices mounted on it? You can undo this until you save.',
        'Switch hall: Used by rules: Hall light — they stop working until another device is picked.',
      ],
    });
    expect(el.selection).toEqual({ kind: 'wall', id: 'w2' }); // nothing decided yet
    await press(el, '[data-action="delete-wall-cancel"]');
    expect(el.history!.current).toBe(before);
    expect(el.selection).toEqual({ kind: 'wall', id: 'w2' });
    await ctrlClick(el, 1000, 0, 'w2');
    key(el, 'keydown', 'Escape');
    await el.updateComplete;
    expect(noDialog(el)).toBe(true);
    expect(el.selection).toEqual({ kind: 'wall', id: 'w2' });
    await ctrlClick(el, 1000, 0, 'w2');
    await press(el, '[data-action="delete-wall-confirm"]');
    expect(el.selection).toBeNull(); // the trim happened: as after a trim without a question
    expect(devices(el)).toEqual(['far']); // the switch on the kept part stays
    // the piece 0..2000 of w0 is gone, the rest of it stays (now from the T-node)
    expect(el.level!.walls.find(w => w.id === 'w0')).toMatchObject({ a: 'n4', b: 'n1' });
    await undo(el);
    expect(el.history!.current).toBe(before);
  });

  it('a Ctrl+click trim that takes the whole wall (no cut on it) asks as a wall delete', async () => {
    seed([onWall('sw', 'Switch hall', 'wall_switch', 'w0', 1000)], undefined, [switchRule]);
    const el = await mount();
    await ctrlClick(el, 1000, 0);
    expect(dialogText(el).title).toBe('Delete wall');
    expect(dialogText(el).lines[0]).toBe('Delete the wall with the devices mounted on it? You can undo this until you save.');
    await press(el, '[data-action="delete-wall-confirm"]');
    expect(walls(el)).toEqual(['w1', 'w2', 'w3']);
  });

  it('a Ctrl+click trim whose piece holds no used device trims at once and clears the selection', async () => {
    seed([onWall('sw', 'Switch hall', 'wall_switch', 'w0', 3000)], undefined, [switchRule], teeLevel());
    const el = await mount();
    await ctrlClick(el, 1000, 0, 'w2');
    expect(noDialog(el)).toBe(true);
    expect(el.selection).toBeNull();
    expect(devices(el)).toEqual(['sw']);
    expect(el.level!.walls.find(w => w.id === 'w0')).toMatchObject({ a: 'n4', b: 'n1' });
  });
});
