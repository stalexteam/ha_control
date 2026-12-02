import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { repeat } from 'lit/directives/repeat.js';
import { mdiAlert, mdiLightbulb, mdiToggleSwitchOutline, mdiWaterBoiler } from '@mdi/js';
import { deviceCommand, rulePress, type HassLike } from '../api';
import type { Id } from '../model/types';
import { RulesFeed, type RuleTrace } from '../live/rules-feed';
import { VirtualFeed } from '../live/virtual-feed';
import { ViewFeed, ruleLabel, type ViewPlan, type ViewRule } from '../live/view-feed';
import { t } from '../i18n';
import { configPlan, configTitle, readConfig, seesChange } from './card-inputs';
import { ConfirmDialog, boilerAutoNote, confirmStyles, switchAsk } from './card-confirm';
import { COMMAND_REASONS, FailureLine, lineStyles, noPlanMessage, renderLines, renderMessage } from './card-lines';

/** The card's YAML: `plan` missing = the first plan of the store; `hide` = ids of rules / virtual switches not shown. */
export interface ModesCardConfig { type?: string; plan?: string; title?: string; hide?: string[] }

/** One row of the card: a rule with a mode, or a virtual switch. */
export type ModesRow = { kind: 'rule'; id: Id; name: string; rule: ViewRule } | { kind: 'switch'; id: Id; name: string };

/** A device's state for the card: null = no data (no entity, no state, unavailable, unknown or anything but on / off). */
type OnOff = 'on' | 'off' | null;

/** A screen press words its errors as a command, except not_allowed: the server's own message says why (no button, disabled, broken). */
const PRESS_REASONS: ReadonlyMap<string, string> = new Map([...COMMAND_REASONS].filter(([code]) => code !== 'not_allowed'));

/** Home Assistant's card size unit (px) and the height of one row (px). */
const SIZE_UNIT_PX = 50;
const ROW_PX = 56;

/**
 * Every row a plan can show, in card order: the rules with a mode (the view lists every rule: only those carrying
 * `motionLight` or `boiler`), then the virtual switches, each in plan order.
 */
export function planRows(plan: ViewPlan): ModesRow[] {
  return [
    ...(plan.rules ?? []).filter(rule => rule.motionLight || rule.boiler)
      .map((rule): ModesRow => ({ kind: 'rule', id: rule.id, name: ruleLabel(rule), rule })),
    ...(plan.switches ?? []).map((s): ModesRow => ({ kind: 'switch', id: s.id, name: s.name })),
  ];
}

/** The ids the config hides (the strings of `hide`; anything else is ignored). */
export function hiddenIds(config: { hide?: unknown }): string[] {
  return Array.isArray(config.hide) ? config.hide.filter((id): id is string => typeof id === 'string') : [];
}

/** The mode a rule's trace reports; undefined without a trace (or a trace without a mode). */
function modeOf(trace: RuleTrace | undefined): 'auto' | 'manual' | undefined {
  return trace?.motionLight?.mode ?? trace?.boiler?.mode;
}

function entityState(states: HassLike['states'], entity: string | null | undefined): OnOff {
  if (!entity) return null;
  const s = (states?.[entity] as { state?: unknown } | undefined)?.state;
  return s === 'on' || s === 'off' ? s : null;
}

const stateWord = (s: OnOff): string => t(s === 'on' ? 'card.modes.on' : s === 'off' ? 'card.modes.off' : 'card.modes.noData');

/**
 * The mode part of a rule row's state line: disabled; always auto without a button; `…` without a trace; else the
 * trace's auto / manual. A Light motion control rule without motion sensors adds "(no sensors)" while not manual.
 */
function modeText(rule: ViewRule, trace: RuleTrace | undefined): string {
  if (rule.enabled === false) return t('card.modes.disabled');
  const mode = rule.button ? modeOf(trace) : 'always';
  if (mode === undefined) return t('card.modes.pending');
  const word = t(mode === 'always' ? 'card.modes.alwaysAuto' : mode === 'auto' ? 'card.modes.auto' : 'card.modes.manual');
  return mode !== 'manual' && rule.motionLight?.sensors.length === 0 ? t('card.modes.noSensors').replace('{mode}', () => word) : word;
}

const icon = (path: string, kind: string, on: boolean): TemplateResult =>
  html`<svg class=${on ? 'icon on' : 'icon'} data-kind=${kind} viewBox="0 0 24 24" aria-hidden="true"><path d=${path}></path></svg>`;

/**
 * The Modes and switches card (`custom:plan-studio-modes-card`): every rule with a mode of a plan (Light motion
 * control, Cost effective boiler) and every virtual switch, for every Home Assistant user.
 * - A rule row: the rule name, a state line (`auto · on`: the mode from the rules feed, the device state from
 *   hass.states), an alert mark while the rule reports an error, the mode buttons Auto | Manual (only for an enabled rule
 *   with a button; a press of the other mode sends `plan_studio/rule/press`, the mode shown is always the feed's) and
 *   the device's switch. The Auto button also works while the rule is in auto (a Light motion control rule that waits
 *   for new motion decides anew, like the physical button); Manual while manual sends nothing.
 * - A virtual switch row: the name, its state (from the virtual feed) and its switch.
 * - A switch is the hand command `plan_studio/device/command`. A Light motion control or virtual switch row sends toggle
 *   at once and does not change the mode. The Cost effective boiler row's switch asks first ("Switch off <name>?",
 *   with a note while the rule is in auto with a button) and then sends the asked on / off: a relay switched by hand
 *   ends auto (the engine's rule for any switch by other means), so the row turns to manual. It keeps showing the real state and is disabled while the device has no data. One command and one press per row at a time.
 * - A failed command or press shows `<row name>: <reason>` under the list for 5 s.
 * - Feeds run only while the card is attached and has a hass: the view, the rules (only with a rule row shown) and the
 *   virtual switches (only with a switch row shown). A new `hass` re-renders only when the state object of a shown
 *   rule's device entity, the dark mode or the connection changed.
 */
export class PlanStudioModesCard extends LitElement {
  static styles = [lineStyles, confirmStyles, css`
    :host { display: block; }
    .rows { padding: 8px 0; }
    .row { display: flex; align-items: center; gap: 12px; padding: 6px 16px; min-height: 44px; }
    .icon { flex: none; width: 24px; height: 24px; fill: var(--secondary-text-color); }
    .icon.on { fill: var(--primary-color); }
    .text { flex: 1; min-width: 0; }
    .name, .state { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .name { color: var(--primary-text-color); }
    .state { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--secondary-text-color); }
    .state > span:first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .alert { flex: none; display: inline-flex; }
    .alert svg { width: 16px; height: 16px; fill: var(--error-color, #db4437); }
    .mode { flex: none; display: inline-flex; border: 1px solid var(--primary-color); border-radius: 16px; overflow: hidden; }
    .mode button {
      font: inherit; font-size: 12px; line-height: 16px; padding: 5px 10px; margin: 0; border: 0; border-radius: 0;
      background: transparent; color: var(--primary-color); cursor: pointer;
    }
    .mode button + button { border-left: 1px solid var(--primary-color); }
    .mode button[aria-pressed='true'] { background: var(--primary-color); color: var(--text-primary-color, #fff); cursor: default; }
    .mode button[data-mode='auto'][aria-pressed='true'] { cursor: pointer; }
    .mode button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -4px; }
    .mode button[aria-pressed='true']:focus-visible { outline-color: var(--text-primary-color, #fff); }
    .switch { flex: none; position: relative; width: 36px; height: 20px; }
    .switch input { position: absolute; inset: -10px -4px; width: calc(100% + 8px); height: calc(100% + 20px); margin: 0; opacity: 0; cursor: pointer; z-index: 1; }
    .switch input:disabled { cursor: default; }
    .knob {
      position: absolute; inset: 0; box-sizing: border-box; border-radius: 10px; border: 2px solid var(--secondary-text-color);
      transition: background-color 0.15s, border-color 0.15s;
    }
    .knob::before {
      content: ''; position: absolute; top: 3px; left: 3px; width: 10px; height: 10px; border-radius: 50%;
      background: var(--secondary-text-color); transition: transform 0.15s;
    }
    .switch input:checked + .knob { background: var(--primary-color); border-color: var(--primary-color); }
    .switch input:checked + .knob::before { transform: translateX(16px); background: var(--text-primary-color, #fff); }
    .switch input:disabled + .knob { opacity: 0.38; }
    .switch input:focus-visible + .knob { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `];

  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement(): HTMLElement { return document.createElement('plan-studio-modes-card-editor'); }

  static getStubConfig(): Record<string, never> { return {}; }

  private config: ModesCardConfig = {};
  private current?: HassLike;
  /** Rows whose switch command is on its way, and rules whose press is: another one on them is ignored. */
  private readonly toggling = new Set<Id>();
  private readonly pressing = new Set<Id>();
  private readonly failure = new FailureLine(this);
  private readonly confirm = new ConfirmDialog(this);

  readonly viewFeed = new ViewFeed(this, () => this.current?.connection);
  readonly rulesFeed = new RulesFeed(this, () => this.current?.connection);
  readonly virtualFeed = new VirtualFeed(this, () => this.current?.connection);

  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(config: unknown): void {
    this.config = readConfig<ModesCardConfig>(config);
    this.requestUpdate();
  }

  get hass(): HassLike | undefined { return this.current; }

  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(next: HassLike | undefined) {
    const old = this.current;
    this.current = next;
    if (old?.connection !== next?.connection) this.stopFeeds(); // the next update watches again on the new one
    if (!old || !next || seesChange(old, next, this.shownEntities())) this.requestUpdate();
  }

  /** Rows of 50 px: the header, plus the shown rows (ROW_PX each), at least one. */
  getCardSize(): number {
    const plan = this.viewFeed.plan;
    const rows = plan ? this.rows(plan).length : 0;
    return (configTitle(this.config) ? 1 : 0) + Math.max(1, Math.ceil((rows * ROW_PX) / SIZE_UNIT_PX));
  }

  getGridOptions(): { columns: number; rows: 'auto'; min_columns: number } {
    return { columns: 12, rows: 'auto', min_columns: 6 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.syncFeeds();
    this.requestUpdate(); // re-attached: the view is forgotten until its first frame
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopFeeds();
    this.failure.clear();
    this.confirm.clear();
  }

  protected willUpdate(): void {
    this.syncFeeds();
  }

  /** The shown rows: the plan's rows without the hidden ones. */
  private rows(plan: ViewPlan): ModesRow[] {
    const hidden = new Set(hiddenIds(this.config));
    return planRows(plan).filter(r => !hidden.has(r.id));
  }

  /** The device entities of the shown rule rows. */
  private shownEntities(): string[] {
    const plan = this.viewFeed.plan;
    if (!plan) return [];
    const ids: string[] = [];
    for (const r of this.rows(plan)) if (r.kind === 'rule' && r.rule.device?.entity) ids.push(r.rule.device.entity);
    return ids;
  }

  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  private syncFeeds(): void {
    const on = this.isConnected && !!this.current;
    this.viewFeed.watch(on ? configPlan(this.config) : undefined);
    const plan = on ? this.viewFeed.plan : null;
    const rows = plan ? this.rows(plan) : [];
    this.rulesFeed.watch(plan && rows.some(r => r.kind === 'rule') ? plan.id : null);
    this.virtualFeed.watch(plan && rows.some(r => r.kind === 'switch') ? plan.id : null);
  }

  private stopFeeds(): void {
    this.viewFeed.watch(undefined);
    this.rulesFeed.stop();
    this.virtualFeed.stop();
  }

  /** The state of a row's device: a rule's device from hass.states, a virtual switch from the virtual feed. */
  private stateOf(row: ModesRow): OnOff {
    if (row.kind === 'switch') return this.virtualFeed.stateOf(row.id) ?? null;
    return entityState(this.current?.states, row.rule.device?.entity);
  }

  /** A switch click: the boiler row asks first, any other row sends toggle. The switch keeps the real state (the browser's flip is undone). */
  private toggle(e: Event, row: ModesRow): void {
    const input = e.target as HTMLInputElement;
    input.checked = !input.checked;
    const deviceId = row.kind === 'switch' ? row.id : row.rule.device?.id;
    const state = this.stateOf(row);
    if (!this.current?.connection || !this.viewFeed.plan || !deviceId || state === null || this.toggling.has(row.id)) return;
    if (row.kind === 'rule' && row.rule.boiler) {
      const note = boilerAutoNote(row.rule, this.rulesFeed.trace(row.rule.id));
      this.confirm.ask(switchAsk(row.rule.device?.name || row.name, state, what => this.send(row, deviceId, what), note));
    } else this.send(row, deviceId, 'toggle');
  }

  /** The hand command of the row's device; one command per row at a time. */
  private send(row: ModesRow, deviceId: Id, what: 'on' | 'off' | 'toggle'): void {
    const conn = this.current?.connection;
    const planId = this.viewFeed.plan?.id;
    if (!conn || !planId || this.toggling.has(row.id)) return;
    this.toggling.add(row.id);
    void deviceCommand(conn, planId, deviceId, what)
      .catch(err => this.failure.show(row.name, err))
      .finally(() => this.toggling.delete(row.id));
  }

  /** A screen press of the rule's mode button; Manual while manual does nothing, Auto always sends. */
  private press(rule: ViewRule, what: 'auto' | 'manual'): void {
    const conn = this.current?.connection;
    const planId = this.viewFeed.plan?.id;
    if (!conn || !planId || this.pressing.has(rule.id) || (what === 'manual' && modeOf(this.rulesFeed.trace(rule.id)) === 'manual')) return;
    this.pressing.add(rule.id);
    void rulePress(conn, planId, rule.id, what)
      .catch(err => this.failure.show(ruleLabel(rule), err, PRESS_REASONS))
      .finally(() => this.pressing.delete(rule.id));
  }

  protected render(): TemplateResult {
    return html`<ha-card .header=${configTitle(this.config)}>${this.renderBody()}${this.failure.render()}${renderLines(
      this.viewFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error, this.viewFeed.serverVersion)}${this.confirm.render()}</ha-card>`;
  }

  private renderBody(): TemplateResult {
    const plan = this.viewFeed.plan;
    if (!plan) return renderMessage(noPlanMessage(this.viewFeed, configPlan(this.config)));
    const rows = this.rows(plan);
    if (rows.length === 0) return renderMessage(t(planRows(plan).length === 0 ? 'card.modes.empty' : 'card.modes.allHidden'));
    return html`<div class="rows">${repeat(rows, r => `${r.kind}:${r.id}`, r => this.renderRow(r))}</div>`;
  }

  private renderRow(row: ModesRow): TemplateResult {
    const state = this.stateOf(row);
    if (row.kind === 'switch') {
      return html`<div class="row" data-id=${row.id}>${icon(mdiToggleSwitchOutline, 'switch', state === 'on')}
        <div class="text"><div class="name">${row.name}</div><div class="state">${stateWord(state)}</div></div>
        ${this.renderSwitch(row, state, row.name)}</div>`;
    }
    const rule = row.rule;
    const trace = this.rulesFeed.trace(rule.id);
    const line = t('card.modes.state').replace(/\{(mode|device)\}/g, (_, k: string) => (k === 'mode' ? modeText(rule, trace) : stateWord(state)));
    const error = trace?.status === 'error' ? trace.reason || trace.status : null;
    return html`<div class="row" data-id=${row.id}>${rule.boiler ? icon(mdiWaterBoiler, 'boiler', state === 'on') : icon(mdiLightbulb, 'light', state === 'on')}
      <div class="text"><div class="name">${row.name}</div><div class="state"><span>${line}</span>${error !== null
        ? html`<span class="alert" role="img" title=${error} aria-label=${error}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiAlert}></path></svg></span>`
        : nothing}</div></div>
      ${rule.button && rule.enabled !== false ? this.renderMode(rule, modeOf(trace)) : nothing}
      ${this.renderSwitch(row, state, rule.device?.name || row.name)}</div>`;
  }

  private renderMode(rule: ViewRule, mode: 'auto' | 'manual' | undefined): TemplateResult {
    const button = (what: 'auto' | 'manual', label: string) => html`<button type="button" data-mode=${what}
      aria-pressed=${mode === what ? 'true' : 'false'} @click=${() => this.press(rule, what)}>${label}</button>`;
    return html`<div class="mode" role="group" aria-label=${t('card.modes.mode')}>${button('auto', t('card.modes.autoButton'))}${
      button('manual', t('card.modes.manualButton'))}</div>`;
  }

  private renderSwitch(row: ModesRow, state: OnOff, label: string): TemplateResult {
    return html`<span class="switch"><input type="checkbox" role="switch" aria-label=${label} aria-checked=${state === 'on' ? 'true' : 'false'}
      .checked=${live(state === 'on')} ?disabled=${state === null} @change=${(e: Event) => this.toggle(e, row)} /><span class="knob"></span></span>`;
  }
}
