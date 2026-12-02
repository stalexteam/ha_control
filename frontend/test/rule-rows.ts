import type { RuleTrace } from '../src/live/rules-feed';

/**
 * Rules with live traces covering every wording of a rule row (status, inputs without data, last action), shared by the
 * panel's Automation step tests and the Rules card tests so both are held to the same words. The traces are as the
 * server sends them (the rules feed words the error codes).
 */
export const ROW_AT = new Date(2026, 10, 16, 21, 43).getTime();

export interface RowCase { id: string; name: string; enabled?: false; trace?: RuleTrace }

const ok = (over: Partial<RuleTrace>): RuleTrace => ({ status: 'ok', verdict: true, inputs: [], unknownInputs: 0, ...over });

export const ROW_CASES: RowCase[] = [
  { id: 'r-ok', name: 'Leak Main', trace: ok({ last: { action: 'close', target: 'Water valve', at: ROW_AT, reason: 'leak' } }) },
  { id: 'r-error', name: 'Porch lamp', trace: ok({
    status: 'error', reason: 'target unavailable', verdict: false,
    last: { action: 'on', target: 'Porch lamp', at: ROW_AT, reason: 'became true', error: 'target unavailable' },
  }) },
  { id: 'r-error-bare', name: 'Bare error', trace: ok({ status: 'error', verdict: null }) },
  { id: 'r-not-confirmed', name: 'Not confirmed', trace: ok({
    status: 'error', reason: 'not confirmed', last: { action: 'off', target: 'Lamp', at: ROW_AT, reason: 'became false', error: 'not confirmed' },
  }) },
  { id: 'r-waiting', name: 'Waiting rule', trace: ok({ status: 'waiting', verdict: null, unknownInputs: 2 }) },
  { id: 'r-one', name: 'One unknown', trace: ok({ verdict: false, unknownInputs: 1 }) },
  { id: 'r-disabled', name: 'Night mode', enabled: false, trace: ok({ status: 'disabled', verdict: null }) },
  { id: 'r-ml', name: 'Light motion control Main', trace: ok({
    verdict: null, motionLight: { mode: 'manual', motion: false, sensors: [], dark: true, light: 'on' },
    last: { action: 'on', target: 'Ceiling light', at: ROW_AT, reason: 'button: manual' },
  }) },
  { id: 'r-kept', name: 'Vent pair', trace: ok({ last: { action: 'on', target: 'Vent', at: ROW_AT, reason: 'kept on by WC vent', sent: false } }) },
  { id: 'r-elsewhere', name: 'Timed vent', trace: ok({
    verdict: false, last: { action: 'off', target: 'Vent', at: ROW_AT, reason: 'ended: switched elsewhere', sent: false },
  }) },
  { id: 'r-already', name: 'Already', trace: ok({ last: { action: 'on', target: 'Socket', at: ROW_AT, reason: 'became true', sent: false } }) },
  { id: 'r-say', name: 'Go bathe', trace: ok({ verdict: null, last: { action: 'say', target: 'Speaker', at: ROW_AT, reason: 'Boiler: done' } }) },
];

/** The traces of ROW_CASES by rule id, as a rules frame carries them. */
export const ROW_TRACES: Record<string, RuleTrace> = Object.fromEntries(ROW_CASES.flatMap(c => (c.trace ? [[c.id, c.trace]] : [])));
