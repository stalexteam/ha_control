/**
 * The words of a rule's live state (verdict, status, inputs without data, last action), shared by the panel's Automation
 * step and the dashboard cards. It imports nothing of the panel or the editor: the cards bundle carries it.
 */
import { isAnnounce } from '../model/types';
import { keptOn, motionModeLast, switchedElsewhere, type RuleLast, type RuleTrace } from './rules-feed';
import { t } from '../i18n';

/** 21:43 from epoch ms, in the viewer's locale. */
export function clock(at: number): string {
  try { return new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
}

/**
 * "closed Water valve 21:43", with the failure after it when the call failed. An entry the rule did not send (a timed
 * switch's `sent: false`) is never worded as a command: "Vent switched off elsewhere 21:46" / "Vent already on 21:50" /
 * "Vent kept on by WC vent 21:52".
 */
export function lastText(l: RuleLast, motionLight = false): string {
  const mode = motionLight ? motionModeLast(l) : undefined;
  if (mode) return t(`motionLight.row.${mode}`).replace('{target}', () => l.target).replace('{s}', l.action).replace('{at}', clock(l.at)).trim();
  if (keptOn(l)) return t('rules.last.kept').replace('{target}', () => l.target).replace('{reason}', () => l.reason).replace('{at}', clock(l.at)).trim();
  if (l.sent === false) {
    return t(switchedElsewhere(l) ? 'rules.last.elsewhere' : 'rules.last.already')
      .replace('{target}', () => l.target).replace('{s}', l.action).replace('{at}', clock(l.at)).trim();
  }
  // An announcement: "Speaker: said 21:43" (the target is where it went).
  const base = isAnnounce(l.action) ? `${l.target}: ${t(`rules.did.${l.action}`)} ${clock(l.at)}`.trim() : `${t(`rules.did.${l.action}`)} ${l.target} ${clock(l.at)}`.trim();
  return l.error ? `${base}: ${l.error}` : base;
}

/** The last line of a purpose-built diagram's device block: "last: turned on 21:43" or "last: kept on by WC vent 21:52". */
export function lastFlowLine(l: RuleLast): string {
  if (keptOn(l)) return t('vent.flow.kept').replace('{reason}', () => l.reason).replace('{at}', clock(l.at));
  return t('vent.flow.last').replace('{did}', t(`rules.did.${l.action}`)).replace('{at}', clock(l.at));
}

/** The status words of a rule with a live trace: "OK", "Waiting for data", "Disabled", "Error: device missing". */
export function traceStatusText(tr: RuleTrace): string {
  return tr.status === 'error' && tr.reason ? `${t('rules.status.error')}: ${tr.reason}` : t(`rules.status.${tr.status}`);
}

/** The verdict dot of a rule: its trace's verdict, `unknown` for no data or without a trace (`rules.verdict.*` labels it). */
export function verdictOf(tr: RuleTrace | undefined): 'true' | 'false' | 'unknown' {
  return tr?.verdict === true ? 'true' : tr?.verdict === false ? 'false' : 'unknown';
}

/** "1 input without data" / "3 inputs without data" (shown only when `n` > 0). */
export function unknownInputsText(n: number): string {
  return n === 1 ? t('rules.unknown1') : t('rules.unknownN').replace('{n}', String(n));
}

/** The last action line of a trace (a light motion control rule words its mode changes); null without a last action. */
export function traceLastText(tr: RuleTrace): string | null {
  return tr.last ? lastText(tr.last, !!tr.motionLight) : null;
}
