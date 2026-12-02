import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import { deviceCommand, type HassLike } from '../api';
import type { BindingRole, Device, Id, Level, Pt } from '../model/types';
import { activeRoleSpecs } from '../model/bindings';
import { isBlocker } from '../model/rules';
import { deviceAt } from '../geometry/devices';
import { screenToMm } from '../panel/viewport';
import { messageOf } from '../errors';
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
/** A tap: the pointer goes up on the pressed device within TAP_PX of the press and before LONG_PRESS_MS. */
const TAP_PX = 10;
/** A press held this long without moving more than TAP_PX opens the entity dialog (once, at this mark). */
const LONG_PRESS_MS = 500;
/** Hit tolerance around a device (screen px). */
const HIT_PX = 12;
/** How long a failed command's line shows. */
const FAILURE_MS = 5000;
/** Worded reasons of the server's command error codes; any other code shows the server's message. */
const REASON_KEYS = new Map([
  ['not_allowed', 'card.error.not_allowed'], ['unauthorized', 'card.error.unauthorized'], ['unavailable', 'card.error.unavailable'], ['not_ready', 'card.error.not_ready'],
]);

/**
 * The Home Assistant entity the device's dialog shows: its first bound entity in the order control, state, then the
 * kind's other roles in their defined order (a smart button's trigger entities are its roles). None for a virtual
 * switch (its `virtual.<id>` is not a Home Assistant entity).
 */
export function firstEntity(d: Device): string | null {
  if (d.props.kind === 'virtual_switch') return null;
  const b = d.bindings ?? {};
  const roles: BindingRole[] = ['control', 'state', ...activeRoleSpecs(d).map(s => s.role)];
  for (const role of roles) {
    const id = b[role];
    if (typeof id === 'string' && id) return id;
  }
  return null;
}

/**
 * One primary press on a device: `pending` until it ends; `over` once it ended, moved away or was cancelled; `opened`
 * once a long press or the context menu opened the dialog (the pointer up and the browser's own long-press menu of the
 * same gesture then do nothing more). Kept until the next pointer down.
 */
interface Press { id: Id; pointerId: number; x: number; y: number; at: number; state: 'pending' | 'over' | 'opened'; timer: ReturnType<typeof setTimeout> | null }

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
 * - Interaction (no pan or zoom: the page scrolls over the card): a tap on a switchable device (`isBlocker`) toggles it
 *   through Plan Studio (a person's switch); a tap on any other device, a long press or the context menu opens the Home
 *   Assistant entity dialog of its first bound entity. A failed command shows `<name>: <reason>` for 5 s.
 */
export class PlanStudioPlanCard extends LitElement {
  static styles = [bubbleStyles, css`
    :host { display: block; }
    ha-card { overflow: hidden; }
    svg.plan {
      display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    svg.plan.tappable { cursor: pointer; }
    .msg { padding: 16px; color: var(--secondary-text-color); }
    .line { padding: 4px 16px 8px; font-size: 12px; color: var(--secondary-text-color); }
    .line.error { color: var(--error-color, #db4437); }
  `];

  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement(): HTMLElement { return document.createElement('plan-studio-plan-card-editor'); }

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
  /** The latest primary press on a device (see Press). */
  private press: Press | null = null;
  /** Devices whose command is on its way: another tap on them is ignored. */
  private readonly inFlight = new Set<Id>();
  /** The line of the latest failed command, until its timer clears it. */
  private failure: { text: string; timer: ReturnType<typeof setTimeout> } | null = null;
  /** A mouse is over a switchable device (pointer cursor). */
  private hover = false;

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
    this.endPress();
    if (this.failure) clearTimeout(this.failure.timer);
    this.failure = null;
    this.hover = false;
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
    return html`<ha-card .header=${this.header}>${this.renderBody()}${this.renderStatus()}${this.renderLines()}</ha-card>`;
  }

  /** The live region of the failed command line; always there, so a screen reader announces what appears in it. */
  private renderStatus(): TemplateResult {
    return html`<div role="status">${this.failure ? html`<div class="line error">${this.failure.text}</div>` : nothing}</div>`;
  }

  /** Screen px per plan mm at the card width (400 px until measured). */
  private scaleOf(box: Box): number {
    return (this.cardWidth || DEFAULT_WIDTH_PX) / box.w;
  }

  /** The device under a pointer on the plan's SVG (the view box maps the client position to plan mm), or null. */
  private deviceUnder(svg: SVGSVGElement, e: { clientX: number; clientY: number }): Device | null {
    const level = this.level;
    const box = level ? cardViewBox(level) : null;
    if (!level || !box) return null;
    const scale = this.scaleOf(box);
    const id = deviceAt(level, screenToMm(svg, { x: box.x, y: box.y, scale }, e), HIT_PX / scale);
    return id === null ? null : level.devices.find(d => d.id === id) ?? null;
  }

  /** Ends the latest press: its long-press timer stops and it is forgotten. */
  private endPress(): void {
    if (this.press?.timer) clearTimeout(this.press.timer);
    this.press = null;
  }

  /** Stops a pending press of this pointer: no tap and no long press any more. */
  private abandon(pointerId: number): void {
    const p = this.press;
    if (p?.state !== 'pending' || p.pointerId !== pointerId) return;
    if (p.timer) clearTimeout(p.timer);
    p.timer = null;
    p.state = 'over';
  }

  /** Any new pointer ends the previous gesture (a second finger makes no tap); a primary press on a device starts one. */
  private readonly onPointerDown = (e: PointerEvent): void => {
    this.endPress();
    if (!e.isPrimary || e.button !== 0) return;
    const d = this.deviceUnder(e.currentTarget as SVGSVGElement, e);
    if (!d) return;
    const press: Press = { id: d.id, pointerId: e.pointerId, x: e.clientX, y: e.clientY, at: Date.now(), state: 'pending', timer: null };
    press.timer = setTimeout(() => {
      press.timer = null;
      if (this.press !== press || press.state !== 'pending') return;
      press.state = 'opened';
      this.openDialog(d);
    }, LONG_PRESS_MS);
    this.press = press;
  };

  /** Never prevented (the page scrolls); a press that moved more than TAP_PX is over. A mouse sets the pointer cursor. */
  private readonly onPointerMove = (e: PointerEvent): void => {
    const p = this.press;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TAP_PX) this.abandon(e.pointerId);
    const d = e.pointerType === 'mouse' ? this.deviceUnder(e.currentTarget as SVGSVGElement, e) : null;
    this.setHover(!!d && isBlocker(d));
  };

  private readonly onPointerUp = (e: PointerEvent): void => {
    const p = this.press;
    if (p?.state !== 'pending' || p.pointerId !== e.pointerId) return;
    this.abandon(e.pointerId);
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TAP_PX || Date.now() - p.at >= LONG_PRESS_MS) return;
    const d = this.deviceUnder(e.currentTarget as SVGSVGElement, e);
    if (d?.id === p.id) this.tap(d);
  };

  /** The browser took the gesture (a scroll), or the pointer left the plan: no tap, no long press. */
  private readonly onPointerCancel = (e: PointerEvent): void => {
    this.abandon(e.pointerId);
  };

  private readonly onPointerLeave = (e: PointerEvent): void => {
    this.abandon(e.pointerId);
    this.setHover(false);
  };

  /** On a device: the entity dialog instead of the browser menu (once per gesture with a long press); elsewhere the browser's. */
  private readonly onContextMenu = (e: MouseEvent): void => {
    const d = this.deviceUnder(e.currentTarget as SVGSVGElement, e);
    if (!d) return;
    e.preventDefault();
    const p = this.press;
    if (p?.state === 'opened' && p.id === d.id) return;
    if (p?.state === 'pending') {
      if (p.timer) clearTimeout(p.timer);
      p.timer = null;
      p.state = 'opened';
    }
    this.openDialog(d);
  };

  private setHover(on: boolean): void {
    if (on === this.hover) return;
    this.hover = on;
    this.requestUpdate();
  }

  /** A switchable device is toggled; any other opens its entity dialog. */
  private tap(d: Device): void {
    if (isBlocker(d)) this.toggle(d);
    else this.openDialog(d);
  }

  /** Home Assistant's entity dialog of the device's first bound entity; nothing without one. */
  private openDialog(d: Device): void {
    const entityId = firstEntity(d);
    if (entityId) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }

  /** Switches the device through Plan Studio as a person would; one command per device at a time. */
  private toggle(d: Device): void {
    const conn = this.current?.connection;
    const planId = this.viewFeed.plan?.id;
    if (!conn || !planId || this.inFlight.has(d.id)) return;
    this.inFlight.add(d.id);
    void deviceCommand(conn, planId, d.id, 'toggle')
      .catch(err => this.showFailure(d.name, err))
      .finally(() => this.inFlight.delete(d.id));
  }

  /** `<name>: <reason>` for FAILURE_MS; a newer failure replaces it and gets its own time. */
  private showFailure(name: string, err: unknown): void {
    const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : undefined;
    const key = typeof code === 'string' ? REASON_KEYS.get(code) : undefined;
    const reason = key ? t(key) : messageOf(err);
    const text = t('card.error.line').replace(/\{(name|reason)\}/g, (_, k: string) => (k === 'name' ? name : reason));
    if (this.failure) clearTimeout(this.failure.timer);
    const failure = {
      text,
      timer: setTimeout(() => {
        if (this.failure !== failure) return;
        this.failure = null;
        this.requestUpdate();
      }, FAILURE_MS),
    };
    this.failure = failure;
    this.requestUpdate();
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
    const scale = this.scaleOf(box);
    const states = this.liveStates;
    const now = Date.now();
    return html`<svg class=${this.hover ? 'plan tappable' : 'plan'} xmlns="http://www.w3.org/2000/svg"
      viewBox=${`${box.x} ${box.y} ${box.w} ${box.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`background:${pal.background};aspect-ratio:${box.w} / ${box.h}`}
      @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove} @pointerup=${this.onPointerUp}
      @pointercancel=${this.onPointerCancel} @pointerleave=${this.onPointerLeave} @contextmenu=${this.onContextMenu}>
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
