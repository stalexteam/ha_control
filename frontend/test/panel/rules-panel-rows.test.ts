// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { render } from 'lit';
import { renderRulesPanel, type RulesPanelOpts } from '../../src/panel/rules-panel';
import { wordErrors } from '../../src/live/rules-feed';
import type { Rule } from '../../src/model/types';
import { rectRoomLevel } from '../fixtures';
import { ROW_CASES } from '../rule-rows';

const rule = (id: string, name: string, enabled?: false): Rule =>
  ({ id, name, zoneId: null, ...(enabled === false ? { enabled } : {}), combine: 'any', inputs: [], onDelay: 0, offDelay: 0, onTrue: [], onFalse: [] });

/** The shared cases plus the panel's own rows without a trace (not saved yet, disabled). */
const RULES: Rule[] = [...ROW_CASES.map(c => rule(c.id, c.name, c.enabled)), rule('r-new', 'Not saved'), rule('r-off', 'Disabled, no trace', false)];

function rows(live = true): string[] {
  const traces = new Map(ROW_CASES.flatMap(c => (c.trace ? [[c.id, wordErrors(c.trace)] as const] : [])));
  const o: RulesPanelOpts = {
    level: rectRoomLevel(4000, 3000, 100), rules: RULES, saved: id => RULES.find(r => r.id === id), selection: null,
    trace: id => traces.get(id), live, feedError: null, onEdit: () => undefined, onDelete: () => undefined,
  };
  const host = document.createElement('div');
  render(renderRulesPanel(o), host);
  // Lit's markers are not part of the row; whitespace between tags is template indentation.
  return [...host.querySelectorAll('.rrow')].map(r => r.outerHTML.replace(/<!--[^>]*-->/g, '').replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim());
}

const VERDICT = { true: 'Condition true', false: 'Condition false', unknown: 'Condition unknown' };
const ACTIONS = '<div class="ractions"><button class="btn" data-action="rule-edit">Edit</button><button class="btn" data-action="rule-delete">Delete</button></div>';
/** A row as the panel rendered it before the wording moved (recorded from that code). */
const row = (id: string, verdict: keyof typeof VERDICT, body: string): string =>
  `<div class="rrow" data-id="${id}"><span class="vdot" role="img" data-verdict="${verdict}" aria-label="${VERDICT[verdict]}" title="${VERDICT[verdict]}"></span><div class="rbody">${body}</div>${ACTIONS}</div>`;

describe('Automation step rows (Review Focus 5: unchanged by moving the wording to a shared module)', () => {
  it('every row of the shared cases and the panel\'s rows without a trace, byte for byte', () => {
    expect(rows()).toEqual([
      row('r-ok', 'true', '<span class="rname">Leak Main</span><span class="rstatus ok">OK</span><span class="rlast">closed Water valve 21:43</span>'),
      row('r-error', 'false', '<span class="rname">Porch lamp</span><span class="rstatus error">Error: target unavailable</span><span class="rlast">turned on Porch lamp 21:43: target unavailable</span>'),
      row('r-error-bare', 'unknown', '<span class="rname">Bare error</span><span class="rstatus error">Error</span>'),
      row('r-not-confirmed', 'true', '<span class="rname">Not confirmed</span><span class="rstatus error">Error: not confirmed by the device</span><span class="rlast">turned off Lamp 21:43: not confirmed by the device</span>'),
      row('r-waiting', 'unknown', '<span class="rname">Waiting rule</span><span class="rstatus waiting">Waiting for data</span><span class="rwarn">2 inputs without data</span>'),
      row('r-one', 'false', '<span class="rname">One unknown</span><span class="rstatus ok">OK</span><span class="rwarn">1 input without data</span>'),
      row('r-disabled', 'unknown', '<span class="rname">Night mode</span><span class="rstatus disabled">Disabled</span>'),
      row('r-ml', 'unknown', '<span class="rname">Light motion control Main</span><span class="rstatus ok">OK</span><span class="rlast">Ceiling light manual 21:43 (button)</span>'),
      row('r-kept', 'true', '<span class="rname">Vent pair</span><span class="rstatus ok">OK</span><span class="rlast">Vent kept on by WC vent 21:43</span>'),
      row('r-elsewhere', 'false', '<span class="rname">Timed vent</span><span class="rstatus ok">OK</span><span class="rlast">Vent switched off elsewhere 21:43</span>'),
      row('r-already', 'true', '<span class="rname">Already</span><span class="rstatus ok">OK</span><span class="rlast">Socket already on 21:43</span>'),
      row('r-say', 'unknown', '<span class="rname">Go bathe</span><span class="rstatus ok">OK</span><span class="rlast">Speaker: said 21:43</span>'),
      row('r-new', 'unknown', '<span class="rname">Not saved</span><span class="rstatus ">Not saved yet</span>'),
      row('r-off', 'unknown', '<span class="rname">Disabled, no trace</span><span class="rstatus ">Disabled</span>'),
    ]);
  });

  it('before the first live message a row without a trace waits for the live state', () => {
    expect(rows(false).at(-2)).toBe(row('r-new', 'unknown', '<span class="rname">Not saved</span><span class="rstatus ">Waiting for live state</span>'));
  });
});
