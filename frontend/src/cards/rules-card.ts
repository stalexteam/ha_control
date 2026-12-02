import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { HassLike } from '../api';
import type { Zone } from '../model/types';
import { RulesFeed, type RuleTrace } from '../live/rules-feed';
import { traceLastText, traceStatusText, unknownInputsText, verdictOf } from '../live/rule-text';
import { ViewFeed, type ViewPlan, type ViewRule } from '../live/view-feed';
import { t } from '../i18n';
import { configPlan, configTitle, readConfig, seesChange } from './card-inputs';
import { lineStyles, noPlanMessage, renderLines, renderMessage } from './card-lines';
import { firstLevel } from './plan-card';

/**
 * The card's YAML: `plan` missing = the first plan of the store; `zone` = a zone id, or NO_ZONE for the rules without a
 * zone (also those whose zone no longer exists), missing = every rule; `only: problems` = only the rules that need
 * attention.
 */
export interface RulesCardConfig { type?: string; plan?: string; title?: string; zone?: string; only?: 'problems' }

/** The `zone` value of the rules without a zone. */
export const NO_ZONE = 'none';

/** Home Assistant's card size unit (px) and the height of one row (px). */
const SIZE_UNIT_PX = 50;
const ROW_PX = 64;

/** The configured zone filter: a zone id or NO_ZONE; null = every rule. */
export function configZone(config: { zone?: unknown }): string | null {
  return typeof config.zone === 'string' && config.zone ? config.zone : null;
}

export const onlyProblems = (config: { only?: unknown }): boolean => config.only === 'problems';

/** The zones of the plan's first level (the level the cards show); a rule with another zone id has no zone here. */
export const planZones = (plan: ViewPlan): Zone[] => firstLevel(plan)?.zones ?? [];

/** The rules the zone filter keeps, in plan order (the panel's rule: NO_ZONE = no zone or a zone that does not exist). */
export function zoneRules(plan: ViewPlan, zone: string | null): ViewRule[] {
  const rules = plan.rules ?? [];
  if (zone === null) return rules;
  if (zone === NO_ZONE) {
    const zones = planZones(plan);
    return rules.filter(r => !zones.some(z => z.id === r.zoneId));
  }
  return rules.filter(r => r.zoneId === zone);
}

/** A rule that needs attention: enabled, and its trace is in error or waits for data. No trace yet = not a problem. */
export function isProblem(rule: ViewRule, tr: RuleTrace | undefined): boolean {
  if (rule.enabled === false || !tr || tr.status === 'disabled') return false;
  return tr.status === 'error' || tr.status === 'waiting' || tr.unknownInputs > 0;
}

/** What one row says, worded as the panel's Automation step (live/rule-text.ts). */
interface RowText {
  id: string; name: string; zone: string | null; verdict: 'true' | 'false' | 'unknown'; status: string;
  /** The trace's status for the colour ('' without a trace). */
  tone: string; warn: string | null; last: string | null;
}

/** The card body: the rows, or the message in their place; then the lines under it. */
interface Body { rows: RowText[]; message: string | null; error: string | null; version: string | null }

/** What decides a render: a new view, config, connection or theme, or another body text. */
interface Shown { view: ViewPlan | null; config: RulesCardConfig; conn: unknown; dark: boolean; text: string }

/**
 * The Rules card (`custom:plan-studio-rules-card`): a read-only list of a plan's automations for every Home Assistant
 * user: per rule the verdict dot, the name (with its zone's name when every zone is listed), the status, the inputs
 * without data and the last action, worded as the panel's Automation step.
 * - Feeds run only while the card is attached and has a hass: the view, and the rules while a rule passes the zone filter.
 * - Render economy: the card reads nothing from hass.states. A rules frame re-renders only when a shown row's text
 *   changed (the last action shows a clock time, so no ticker); a new view, config, connection or theme always does.
 */
export class PlanStudioRulesCard extends LitElement {
  static styles = [lineStyles, css`
    :host { display: block; }
    .rows { padding: 8px 0; }
    .row { display: flex; align-items: flex-start; gap: 12px; padding: 6px 16px; }
    .dot {
      flex: none; width: 10px; height: 10px; margin-top: 5px; box-sizing: border-box; border-radius: 50%;
      border: 2px solid var(--secondary-text-color);
    }
    .dot[data-verdict='true'] { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); }
    .dot[data-verdict='false'] { background: var(--secondary-text-color); }
    .dot[data-verdict='unknown'] { border-style: dashed; }
    .text { flex: 1; min-width: 0; }
    .head { display: flex; align-items: baseline; gap: 8px; }
    .name { flex: 1; min-width: 0; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .zone { flex: none; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .zone, .state, .last { font-size: 12px; color: var(--secondary-text-color); }
    .state { display: flex; flex-wrap: wrap; column-gap: 6px; }
    .status.error { color: var(--error-color, #db4437); }
    .status.waiting, .warn { color: var(--warning-color, #ffa600); }
    .warn::before { content: '·'; margin-right: 6px; color: var(--secondary-text-color); }
    .last { overflow-wrap: anywhere; }
  `];

  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement(): HTMLElement { return document.createElement('plan-studio-rules-card-editor'); }

  static getStubConfig(): Record<string, never> { return {}; }

  private config: RulesCardConfig = {};
  private current?: HassLike;
  /** The body of the latest update (rendered or not) and what it was decided on. */
  private body: Body | null = null;
  private shown: Shown | null = null;

  readonly viewFeed = new ViewFeed(this, () => this.current?.connection);
  readonly rulesFeed = new RulesFeed(this, () => this.current?.connection);

  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(config: unknown): void {
    this.config = readConfig<RulesCardConfig>(config);
    this.requestUpdate();
  }

  get hass(): HassLike | undefined { return this.current; }

  /** Home Assistant sets it on every state change of the house; only the theme and the connection concern the card. */
  set hass(next: HassLike | undefined) {
    const old = this.current;
    this.current = next;
    if (old?.connection !== next?.connection) this.stopFeeds(); // the next update watches again on the new one
    if (!old || !next || seesChange(old, next, [])) this.requestUpdate();
  }

  /** Rows of 50 px: the header, plus the shown rows (ROW_PX each), at least one. */
  getCardSize(): number {
    const rows = this.makeBody().rows.length;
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
  }

  /** Every update request (each rules frame) syncs the feeds; it renders only when what the card shows changed. */
  protected shouldUpdate(): boolean {
    this.syncFeeds();
    const body = this.makeBody();
    const next: Shown = {
      view: this.viewFeed.plan, config: this.config, conn: this.current?.connection, dark: !!this.current?.themes?.darkMode, text: JSON.stringify(body),
    };
    const prev = this.shown;
    this.body = body;
    this.shown = next;
    return !prev || prev.view !== next.view || prev.config !== next.config || prev.conn !== next.conn || prev.dark !== next.dark || prev.text !== next.text;
  }

  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  private syncFeeds(): void {
    const on = this.isConnected && !!this.current;
    this.viewFeed.watch(on ? configPlan(this.config) : undefined);
    const plan = on ? this.viewFeed.plan : null;
    this.rulesFeed.watch(plan && zoneRules(plan, configZone(this.config)).length > 0 ? plan.id : null);
  }

  private stopFeeds(): void {
    this.viewFeed.watch(undefined);
    this.rulesFeed.stop();
  }

  private makeBody(): Body {
    const lines = { error: this.viewFeed.error ?? this.rulesFeed.error, version: this.viewFeed.serverVersion };
    const plan = this.viewFeed.plan;
    if (!plan) return { rows: [], message: noPlanMessage(this.viewFeed, configPlan(this.config)), ...lines };
    if ((plan.rules ?? []).length === 0) return { rows: [], message: t('card.rules.empty'), ...lines };
    const zone = configZone(this.config);
    let rules = zoneRules(plan, zone);
    if (rules.length === 0) return { rows: [], message: t('card.rules.noneHere'), ...lines };
    if (onlyProblems(this.config)) {
      if (!this.rulesFeed.ready) return { rows: [], message: t('card.loading'), ...lines };
      rules = rules.filter(r => isProblem(r, this.rulesFeed.trace(r.id)));
      if (rules.length === 0) return { rows: [], message: t('card.rules.allOk'), ...lines };
    }
    const zones = zone === null ? planZones(plan) : [];
    return { rows: rules.map(r => this.rowText(r, zones)), message: null, ...lines };
  }

  /** `zones`: the zones whose names the rows show (none when the card lists one zone or the rules without one). */
  private rowText(rule: ViewRule, zones: Zone[]): RowText {
    const tr = this.rulesFeed.trace(rule.id);
    const zoneName = zones.find(z => z.id === rule.zoneId)?.name;
    const unknown = tr?.unknownInputs ?? 0;
    return {
      id: rule.id, name: rule.name || rule.id, zone: zoneName || null, verdict: verdictOf(tr),
      status: tr ? traceStatusText(tr) : t(rule.enabled === false ? 'rules.status.disabled' : 'card.rules.pending'),
      tone: tr?.status ?? '', warn: unknown > 0 ? unknownInputsText(unknown) : null, last: tr ? traceLastText(tr) : null,
    };
  }

  protected render(): TemplateResult {
    const body = this.body ?? this.makeBody();
    return html`<ha-card .header=${configTitle(this.config)}>${body.message !== null ? renderMessage(body.message)
      : html`<div class="rows">${repeat(body.rows, r => r.id, r => this.renderRow(r))}</div>`}${renderLines(body.error, body.version)}</ha-card>`;
  }

  private renderRow(r: RowText): TemplateResult {
    const label = t(`rules.verdict.${r.verdict}`);
    return html`<div class="row" data-id=${r.id}>
      <span class="dot" data-verdict=${r.verdict} role="img" aria-label=${label} title=${label}></span>
      <div class="text">
        <div class="head"><span class="name">${r.name}</span>${r.zone !== null ? html`<span class="zone">${r.zone}</span>` : nothing}</div>
        <div class="state"><span class="status ${r.tone}">${r.status}</span>${r.warn !== null ? html`<span class="warn">${r.warn}</span>` : nothing}</div>
        ${r.last !== null ? html`<div class="last">${r.last}</div>` : nothing}
      </div>
    </div>`;
  }
}
