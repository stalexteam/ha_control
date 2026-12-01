// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import { render } from 'lit';
import { lastText, lastFlowLine } from '../../src/panel/rules-panel';
import { lastLine as outsideLast } from '../../src/render/outside-trace';
import { renderVentTrace } from '../../src/render/vent-trace';
import { renderActiveDialog, type ActiveDialogOpts } from '../../src/panel/dialogs';
import { timedEvents } from '../../src/panel/timed-dialog';
import { DeviceEventTracker } from '../../src/live/device-events';
import type { Device, DeviceProps, Level, Rule } from '../../src/model/types';
import type { RuleLast } from '../../src/live/rules-feed';

/** Names typed by the owner (or values sent by a device) with `$` patterns String.replace would expand in a replacement string. */
const NAME = 'Heater $$ $& $\' $`';

describe('user names are inserted verbatim, never as String.replace patterns', () => {
  const last = (over: Partial<RuleLast>): RuleLast => ({ action: 'on', target: NAME, at: 0, reason: 'vent', ...over });

  it('the rule row and the diagram last line', () => {
    expect(lastText(last({ sent: false, reason: 'already on' }))).toContain(`${NAME} already on`);
    expect(lastText(last({ sent: false, reason: `kept on by ${NAME}` }))).toContain(`${NAME} kept on by ${NAME}`);
    expect(lastText(last({ reason: 'button: auto' }), true)).toContain(`${NAME} back to auto`);
    expect(lastFlowLine(last({ sent: false, reason: `kept on by ${NAME}` }))).toContain(`last: kept on by ${NAME}`);
    expect(outsideLast(last({ sent: false, reason: `already on by ${NAME}` }))).toContain(`already on by ${NAME}`);
  });

  it('the vent diagram names both sensors', () => {
    const rule: Rule = {
      id: 'v', name: 'Vent', zoneId: null, combine: 'any', inputs: [], onDelay: 0, offDelay: 600,
      vent: { sensor: 'a', than: 'b', above: 9, below: 5 }, onTrue: [{ device: 'fan', do: 'on' }], onFalse: [{ device: 'fan', do: 'off' }],
    };
    const host = document.createElement('div');
    render(renderVentTrace({ rule, deviceName: id => (id === 'a' ? NAME : 'Main'), note: null, now: 0, onFocus: vi.fn() }), host);
    expect(host.querySelector('[data-block="vent-above"] title')!.textContent).toContain(`${NAME} vs Main`);
  });

  it('the delete dialogs name the plan and the rule', () => {
    const base = { draft: null, planId: 'p', planName: NAME, ruleName: NAME, ruleUsers: [NAME], device: null, wall: null, saving: false, message: null } as unknown as ActiveDialogOpts;
    for (const kind of ['delete', 'delete-rule'] as const) {
      const host = document.createElement('div');
      render(renderActiveDialog({ ...base, dialog: { kind } as ActiveDialogOpts['dialog'] }), host);
      expect(host.textContent).toContain(`'${NAME}'`);
    }
  });

  it('a timed switch names a custom button event; a press with no trigger shows the raw action', () => {
    const btn: Device = {
      id: 'b', name: 'B', invalid: false, bindings: { on: 'sensor.a' }, placement: { mode: 'free', x: 0, y: 0, rotation: 0 },
      props: { kind: 'smart_button', separateOff: false, autoEnabled: false, on: { slot: 0, event: '$&x' } } as DeviceProps,
    };
    expect(timedEvents(btn)).toContain('start: on ($&x)');
    const tracker = new DeviceEventTracker();
    const level = { devices: [btn] } as unknown as Level;
    tracker.update(level, { 'sensor.a': { state: '', last_changed: '' } }, 0);
    tracker.update(level, { 'sensor.a': { state: '$&y', last_changed: '' } }, 1000);
    expect(tracker.event('b', 1000)?.text).toBe('$&y: no trigger');
  });
});
