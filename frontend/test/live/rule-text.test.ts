import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as shared from '../../src/live/rule-text';
import * as panel from '../../src/panel/rules-panel';
import type { RuleTrace } from '../../src/live/rules-feed';
import { ROW_AT } from '../rule-rows';

const tr = (over: Partial<RuleTrace>): RuleTrace => ({ status: 'ok', verdict: true, inputs: [], unknownInputs: 0, ...over });

describe('the wording of a rule\'s live state, shared by the panel and the dashboard cards', () => {
  it('the panel keeps exporting the same clock, lastText and lastFlowLine', () => {
    expect(panel.clock).toBe(shared.clock);
    expect(panel.lastText).toBe(shared.lastText);
    expect(panel.lastFlowLine).toBe(shared.lastFlowLine);
  });

  it('imports nothing of the panel or the editor (the cards bundle must not pull them in)', () => {
    const src = readFileSync(join(__dirname, '../../src/live/rule-text.ts'), 'utf-8');
    expect(src).not.toMatch(/from '\.\.\/(panel|editor)\//);
  });

  it('status of a trace: OK, Waiting for data, Disabled, Error with or without its reason', () => {
    expect(shared.traceStatusText(tr({}))).toBe('OK');
    expect(shared.traceStatusText(tr({ status: 'waiting' }))).toBe('Waiting for data');
    expect(shared.traceStatusText(tr({ status: 'disabled' }))).toBe('Disabled');
    expect(shared.traceStatusText(tr({ status: 'error', reason: 'device missing' }))).toBe('Error: device missing');
    expect(shared.traceStatusText(tr({ status: 'error' }))).toBe('Error');
  });

  it('the verdict dot and the inputs without data', () => {
    expect([tr({}), tr({ verdict: false }), tr({ verdict: null }), undefined].map(shared.verdictOf)).toEqual(['true', 'false', 'unknown', 'unknown']);
    expect(shared.unknownInputsText(1)).toBe('1 input without data');
    expect(shared.unknownInputsText(3)).toBe('3 inputs without data');
  });

  it('the last action line of a trace: none without `last`; a light motion control rule words its mode changes', () => {
    expect(shared.traceLastText(tr({}))).toBeNull();
    const last = { action: 'on' as const, target: 'Ceiling light', at: ROW_AT, reason: 'button: manual' };
    expect(shared.traceLastText(tr({ last }))).toBe('turned on Ceiling light 21:43');
    expect(shared.traceLastText(tr({ last, motionLight: { mode: 'manual', motion: false, sensors: [], dark: null, light: 'on' } })))
      .toBe('Ceiling light manual 21:43 (button)');
  });
});
