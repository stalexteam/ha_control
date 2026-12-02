import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import type { HassLike } from '../api';
import type { Level, Pt } from '../model/types';
import { renderLevel } from '../render/plan-svg';
import { paletteFor } from '../render/theme';
import { bubbleStyles } from '../render/bubble-styles';
import { ContainerFeed } from '../live/container-feed';
import { RulesFeed } from '../live/rules-feed';
import { VirtualFeed } from '../live/virtual-feed';
import { ViewFeed, type ViewPlan } from '../live/view-feed';
import { EntityFeed } from '../live/entity-feed';
import { DeviceEventTracker, eventSources } from '../live/device-events';
import { deviceLive, liveBubbles } from '../live/device-live';
import { ruleModeBubbles } from '../live/rule-mode';
import { t } from '../i18n';

/** The integration version this bundle was built from (Vite `define`, from manifest.json). */
declare const __PLAN_STUDIO_VERSION__: string | undefined;
/** Empty where the bundle is not built with the define (dev harness): then no reload line. */
const BUNDLE_VERSION = typeof __PLAN_STUDIO_VERSION__ === 'string' ? __PLAN_STUDIO_VERSION__ : '';

/** The card's YAML: `plan` missing = the first plan of the store; `cones` missing = true ("Cones & zones" of the Binding step). */
export interface PlanCardConfig { type?: string; plan?: string; title?: string; cones?: boolean }

/** Room around the drawing, mm. */
const MARGIN_MM = 500;
/** The card width assumed until the ResizeObserver reports one (px). */
const DEFAULT_WIDTH_PX = 400;
/** Home Assistant's card size unit (px). */
const SIZE_UNIT_PX = 50;

/** A view box in plan millimetres. */
export interface Box { x: number; y: number; w: number; h: number }

/**
 * The part of the level the card shows: the bounds of its nodes, the vertices of its polygon zones and its free-placed
 * devices (a wall device sits on a wall, inside the nodes' bounds; a walls zone follows the walls), plus MARGIN_MM on
 * every side. Null when there is none of them.
 */
export function cardViewBox(level: Level): Box | null {
  const pts: Pt[] = [...level.nodes];
  for (const z of level.zones) if (z.shape.kind === 'polygon') pts.push(...z.shape.vertices);
  for (const d of level.devices) if (d.placement.mode === 'free') pts.push(d.placement);
  if (pts.length === 0) return null;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs) - MARGIN_MM, y0 = Math.min(...ys) - MARGIN_MM;
  return { x: x0, y: y0, w: Math.max(...xs) + MARGIN_MM - x0, h: Math.max(...ys) + MARGIN_MM - y0 };
}

/** The level a card shows: the first by `order` (floors are not built yet); null without levels. */
function firstLevel(plan: ViewPlan): Level | null {
  let best: Level | null = null;
  for (const l of plan.levels) if (!best || l.order < best.order) best = l;
  return best;
}

const isEmpty = (level: Level): boolean => level.nodes.length === 0 && level.devices.length === 0;

/**
 * The Plan card (`custom:plan-studio-plan-card`): the saved plan's first level in the Binding look (live looks, container
 * badges, the panel's bubbles; no binding status rings, no selection), for every Home Assistant user.
 * - Feeds run only while the card is attached and has a hass: the view (`plan_studio/view/subscribe`), the containers,
 *   the rules, the virtual switches (only when the view has one) and the entity feed of the event sources.
 * - Render economy: a new `hass` re-renders only when the state object of an entity the shown level binds, the dark
 *   mode or the connection changed (a new connection also moves the feeds to it).
 * - The SVG fills the card width, its height follows the view box; px per mm follows the measured width.
 */
export class PlanStudioPlanCard extends LitElement {
  static styles = [bubbleStyles, css`
    :host { display: block; }
    ha-card { overflow: hidden; }
    svg.plan { display: block; width: 100%; height: auto; user-select: none; }
    .msg { padding: 16px; color: var(--secondary-text-color); }
    .line { padding: 4px 16px 8px; font-size: 12px; color: var(--secondary-text-color); }
    .line.error { color: var(--error-color, #db4437); }
  `];

  private config: PlanCardConfig = {};
  private current?: HassLike;
  /** The card's measured width (px); 0 until the ResizeObserver reports. */
  private cardWidth = 0;
  private resizeObs: ResizeObserver | null = null;
  private ticker: ReturnType<typeof setInterval> | null = null;
  /** A new hass changed what the shown level reads; the event tracker sees it at the next update. */
  private statesChanged = false;
  private trackedLevel: Level | null = null;
  /** The entity ids the shown level binds (cached per level object). */
  private bound: { level: Level; ids: string[] } | null = null;

  readonly viewFeed = new ViewFeed(this, () => this.current?.connection);
  readonly containerFeed = new ContainerFeed(this, () => this.current?.connection);
  readonly rulesFeed = new RulesFeed(this, () => this.current?.connection);
  readonly virtualFeed = new VirtualFeed(this, () => this.current?.connection);
  /** Per-message states of the event sources, so no press is coalesced away. */
  readonly entityFeed = new EntityFeed(() => this.current?.connection, () => this.onEntities());
  private readonly events = new DeviceEventTracker();

  static getStubConfig(): Record<string, never> { return {}; }

  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(config: unknown): void {
    if (typeof config !== 'object' || config === null || Array.isArray(config)) throw new Error(t('card.badConfig'));
    this.config = { ...(config as PlanCardConfig) };
    this.requestUpdate();
  }

  get hass(): HassLike | undefined { return this.current; }

  /** Home Assistant sets it on every state change of the house; only what the card shows re-renders it. */
  set hass(next: HassLike | undefined) {
    const old = this.current;
    this.current = next;
    if (old?.connection !== next?.connection) this.stopFeeds(); // the next update watches again on the new one
    if (!old || !next || this.sees(old, next)) {
      this.statesChanged = true;
      this.requestUpdate();
    }
  }

  /** Rows of 50 px: the drawing's height at the card width (400 px until measured), at least 2, plus the header. */
  getCardSize(): number {
    const level = this.level;
    const box = level ? cardViewBox(level) : null;
    const header = this.header ? 1 : 0;
    if (!box) return header + 2;
    return header + Math.max(2, Math.ceil(((this.cardWidth || DEFAULT_WIDTH_PX) * box.h) / box.w / SIZE_UNIT_PX));
  }

  getGridOptions(): { columns: number; rows: 'auto'; min_columns: number } {
    return { columns: 12, rows: 'auto', min_columns: 6 };
  }

  /** True while the 1 s ticker runs (a timer or an event bubble shows). */
  get tickerOn(): boolean { return this.ticker !== null; }

  connectedCallback(): void {
    super.connectedCallback();
    this.syncFeeds();
    this.requestUpdate(); // re-attached: the view is forgotten until its first frame
    if (!this.resizeObs && typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(entries => this.resized(entries[0]?.contentRect.width ?? 0));
      this.resizeObs.observe(this);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopFeeds();
    this.stopTicker();
    this.resizeObs?.disconnect();
    this.resizeObs = null;
  }

  protected willUpdate(): void {
    this.syncFeeds();
    const level = this.level;
    if (level && this.current && (this.statesChanged || level !== this.trackedLevel)) {
      this.events.update(level, this.entityFeed.overlay(this.liveStates), Date.now());
    }
    this.statesChanged = false;
    this.trackedLevel = level;
  }

  protected updated(): void {
    this.syncTicker();
  }

  /** The configured plan id; null = the first plan of the store. */
  private get planId(): string | null {
    const p = this.config.plan;
    return typeof p === 'string' && p ? p : null;
  }

  private get header(): string | undefined {
    const title = this.config.title;
    return typeof title === 'string' && title ? title : undefined;
  }

  /** The shown level: the first of the latest view; null while there is none. */
  private get level(): Level | null {
    const plan = this.viewFeed.plan;
    return plan ? firstLevel(plan) : null;
  }

  /** hass.states plus the virtual switches (`virtual.<device id>`). */
  private get liveStates(): HassLike['states'] { return this.virtualFeed.merge(this.current?.states); }

  /** The bindings of the shown level's devices (the smart buttons' trigger entities are bindings too). */
  private boundIds(level: Level): string[] {
    if (this.bound?.level !== level) {
      const ids = new Set<string>();
      for (const d of level.devices) for (const id of Object.values(d.bindings ?? {})) if (typeof id === 'string' && id) ids.add(id);
      this.bound = { level, ids: [...ids] };
    }
    return this.bound.ids;
  }

  /** Whether the next hass changes what the card shows: the theme, the connection or the state of a bound entity. */
  private sees(old: HassLike, next: HassLike): boolean {
    if (!!old.themes?.darkMode !== !!next.themes?.darkMode || old.connection !== next.connection) return true;
    const level = this.level;
    return !!level && this.boundIds(level).some(id => old.states?.[id] !== next.states?.[id]);
  }

  /** Watches what an attached card with a hass shows; everything stops otherwise. */
  private syncFeeds(): void {
    const on = this.isConnected && !!this.current;
    this.viewFeed.watch(on ? this.planId : undefined);
    const plan = on ? this.viewFeed.plan : null;
    const id = plan?.id ?? null;
    this.containerFeed.watch(id);
    this.rulesFeed.watch(id);
    this.virtualFeed.watch(plan?.levels.some(l => l.devices.some(d => d.props.kind === 'virtual_switch')) ? id : null);
    const level = on ? this.level : null;
    this.entityFeed.watch(level ? eventSources(level) : null);
  }

  private stopFeeds(): void {
    this.viewFeed.watch(undefined);
    this.containerFeed.stop();
    this.rulesFeed.stop();
    this.virtualFeed.stop();
    this.entityFeed.stop();
  }

  /** Every entity feed message: the tracker sees each value, even one the next message replaces at once. */
  private onEntities(): void {
    const level = this.level;
    if (level && this.current) this.events.update(level, this.entityFeed.overlay(this.liveStates), Date.now());
    this.requestUpdate();
  }

  private resized(width: number): void {
    if (width > 0 && width !== this.cardWidth) {
      this.cardWidth = width;
      this.requestUpdate();
    }
  }

  /** The panel's rule: the 1 s ticker runs only while a shown bubble changes by itself (timer, event, fade-out). */
  private syncTicker(): void {
    const level = this.level;
    const now = Date.now();
    const states = this.liveStates;
    const need = this.isConnected && !!level && !!this.current && level.devices.some(d =>
      deviceLive(d, states).timerSince !== undefined || this.events.event(d.id, now) !== null
      || this.events.leaving(d.id, now).length > 0);
    if (need && !this.ticker) this.ticker = setInterval(() => this.requestUpdate(), 1000);
    else if (!need) this.stopTicker();
  }

  private stopTicker(): void {
    if (this.ticker !== null) clearInterval(this.ticker);
    this.ticker = null;
  }

  protected render(): TemplateResult {
    return html`<ha-card .header=${this.header}>${this.renderBody()}${this.renderLines()}</ha-card>`;
  }

  private renderBody(): TemplateResult {
    const msg = (text: string) => html`<div class="msg">${text}</div>`;
    const plan = this.viewFeed.plan;
    if (!this.viewFeed.ready) return msg(t('card.loading'));
    if (!plan) return msg(t(this.planId === null ? 'card.noPlans' : 'card.notFound'));
    const level = this.level;
    const box = level && !isEmpty(level) ? cardViewBox(level) : null;
    if (!level || !box) return msg(t('card.empty'));
    return this.renderPlan(plan, level, box);
  }

  private renderPlan(plan: ViewPlan, level: Level, box: Box): TemplateResult {
    const pal = paletteFor(!!this.current?.themes?.darkMode);
    const scale = (this.cardWidth || DEFAULT_WIDTH_PX) / box.w;
    const states = this.liveStates;
    const now = Date.now();
    return html`<svg class="plan" xmlns="http://www.w3.org/2000/svg" viewBox=${`${box.x} ${box.y} ${box.w} ${box.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`background:${pal.background};aspect-ratio:${box.w} / ${box.h}`}>
      ${renderLevel(level, {
        palette: pal, selection: null, preview: {}, scale, mode: 'binding', showCones: this.config.cones !== false,
        containerState: d => this.containerFeed.stateOf(d),
        live: d => deviceLive(d, states),
        bubbles: d => {
          const ev = this.events.event(d.id, now);
          return {
            shown: [...ruleModeBubbles(plan.rules, id => this.rulesFeed.trace(id), d.id), ...liveBubbles(deviceLive(d, states), d, now),
              ...(ev ? [{ text: ev.text, tone: ev.tone, key: ev.at }] : [])],
            leaving: this.events.leaving(d.id, now),
          };
        },
      })}
    </svg>`;
  }

  /** A feed error (the retries go on) and the reload line when the server runs another version than this bundle. */
  private renderLines(): TemplateResult {
    const error = this.viewFeed.error ?? this.containerFeed.error ?? this.rulesFeed.error ?? this.virtualFeed.error;
    const server = this.viewFeed.serverVersion;
    const stale = BUNDLE_VERSION !== '' && server !== null && server !== BUNDLE_VERSION;
    return html`${error !== null ? html`<div class="line error">${error}</div>` : nothing}${stale
      ? html`<div class="line">${t('card.updated')}</div>` : nothing}`;
  }
}
