import { describe, expect, it } from 'vitest';
import { createMockHass, STORAGE_KEY } from '../../dev/mock-hass';
import { memoryStorage } from '../../dev/memory-storage';
import type { Plan } from '../../src/model/types';
import { rectRoomLevel } from '../fixtures';

declare const __PLAN_STUDIO_VERSION__: string;

function plan(id: string, name: string): Plan {
  const level = rectRoomLevel(4000, 3000, 100);
  level.devices = [
    { id: 'on', name: 'Lamp', invalid: false, bindings: { control: 'light.a' }, placement: { mode: 'free', x: 1, y: 2, rotation: 0 },
      props: { kind: 'ceiling_light', shape: 'round', diameter: 300, length: 600, width: 100, poolRadius: null } },
    { id: 'off', name: 'PC', invalid: false, placement: { mode: 'none' },
      props: { kind: 'equipment', shape: 'rect', width: 1, depth: 1, diameter: 1, icon: 'mdi:flash', label: '' } },
  ];
  return {
    id, name, schemaVersion: 2, revision: 4, levels: [level],
    rules: [
      { id: 'r-ml', name: 'ML', zoneId: null, enabled: false, combine: 'any', inputs: [], onDelay: 0, offDelay: 180, onTrue: [], onFalse: [],
        motionLight: { light: 'on', sensors: ['s'], minOn: 0, buttons: [], autoAfter: 0 } },
      { id: 'r-c', name: 'Cond', zoneId: null, combine: 'any', inputs: [], onDelay: 0, offDelay: 0, onTrue: [], onFalse: [] },
    ],
  } as Plan;
}

/** A mock hass with the two plans stored. */
function hass(serverVersion?: string) {
  const plans = { A: plan('A', 'Home'), B: plan('B', 'Cottage') };
  return createMockHass({ storage: memoryStorage({ [STORAGE_KEY]: JSON.stringify({ plans }) }), serverVersion });
}

async function firstFrame(h: ReturnType<typeof hass>, msg: Record<string, unknown>): Promise<unknown> {
  return new Promise(resolve => { void h.connection.subscribeMessage!(resolve, msg); });
}

describe('mock hass: the dashboard card commands', () => {
  it('view/plans lists the stored plans', async () => {
    expect(await hass().connection.sendMessagePromise({ type: 'plan_studio/view/plans' }))
      .toEqual({ plans: [{ id: 'A', name: 'Home' }, { id: 'B', name: 'Cottage' }] });
  });

  it('view/subscribe answers the view of the first or the given plan with the bundle version; an unknown id gives null', async () => {
    const h = hass();
    const first = await firstFrame(h, { type: 'plan_studio/view/subscribe' }) as { plan: Record<string, unknown>; version: string };
    expect(first.version).toBe(__PLAN_STUDIO_VERSION__);
    expect(first.plan.id).toBe('A');
    const level = (first.plan.levels as { devices: { id: string }[] }[])[0];
    expect(level.devices.map(d => d.id)).toEqual(['on']);
    expect(first.plan.rules).toEqual([{ id: 'r-ml', enabled: false, motionLight: { light: 'on', sensors: ['s'] } }]);
    expect(first.plan).not.toHaveProperty('power');
    const b = await firstFrame(h, { type: 'plan_studio/view/subscribe', plan_id: 'B' }) as { plan: { name: string } };
    expect(b.plan.name).toBe('Cottage');
    expect(await firstFrame(h, { type: 'plan_studio/view/subscribe', plan_id: 'X' })).toEqual({ plan: null, version: __PLAN_STUDIO_VERSION__ });
    // the update notice of the harness: another server version
    expect(await firstFrame(hass('9.9.9'), { type: 'plan_studio/view/subscribe' })).toMatchObject({ version: '9.9.9' });
  });

  it('device/command answers {}', async () => {
    expect(await hass().connection.sendMessagePromise({ type: 'plan_studio/device/command', plan_id: 'A', device_id: 'on', do: 'toggle' }))
      .toEqual({});
  });
});
