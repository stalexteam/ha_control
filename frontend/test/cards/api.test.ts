import { describe, it, expect } from 'vitest';
import { deviceCommand, viewPlans, type HassLike } from '../../src/api';

/** A connection answering every `sendMessagePromise` with `answer` (rejecting with it when `fail`); the sent messages are kept. */
function conn(answer: unknown, fail = false) {
  const sent: Record<string, unknown>[] = [];
  const connection: HassLike['connection'] = {
    sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T> {
      sent.push(msg);
      return (fail ? Promise.reject(answer) : Promise.resolve(answer)) as Promise<T>;
    },
  };
  return { connection, sent };
}

describe('card api', () => {
  it('viewPlans asks plan_studio/view/plans and returns the list', async () => {
    const c = conn({ plans: [{ id: 'a', name: 'Home' }, { id: 'b', name: 'Cottage' }] });
    expect(await viewPlans(c.connection)).toEqual([{ id: 'a', name: 'Home' }, { id: 'b', name: 'Cottage' }]);
    expect(c.sent).toEqual([{ type: 'plan_studio/view/plans' }]);
  });

  it('deviceCommand sends plan_studio/device/command with the plan, the device and the action', async () => {
    const c = conn({});
    await expect(deviceCommand(c.connection, 'P1', 'd1', 'toggle')).resolves.toBeUndefined();
    await deviceCommand(c.connection, 'P1', 'd2', 'off');
    expect(c.sent).toEqual([
      { type: 'plan_studio/device/command', plan_id: 'P1', device_id: 'd1', do: 'toggle' },
      { type: 'plan_studio/device/command', plan_id: 'P1', device_id: 'd2', do: 'off' },
    ]);
  });

  it("deviceCommand rejects with Home Assistant's error object as it is", async () => {
    const err = { code: 'unavailable', message: 'Light has no data' };
    const c = conn(err, true);
    await expect(deviceCommand(c.connection, 'P1', 'd1', 'on')).rejects.toBe(err);
  });
});
