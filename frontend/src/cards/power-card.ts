import { LitElement, css, html, type SVGTemplateResult, type TemplateResult } from 'lit';
import type { HassLike } from '../api';
import type { Device, Id } from '../model/types';
import { normalizePower, type PowerSchema } from '../model/power';
import { schemaBounds, type GeoCtx, type Rect } from '../geometry/power';
import { renderPower } from '../render/power-svg';
import { paletteFor } from '../render/theme';
import { PowerViewFeed, type PowerView } from '../live/power-view-feed';
import { t } from '../i18n';
import { configPlan, configTitle, readConfig, seesChange } from './card-inputs';
import { lineStyles, noPlanMessage, renderLines, renderMessage } from './card-lines';

/** The card's YAML: `plan` missing = the first plan of the store; `fit: true` = always fit the whole schematic. */
export interface PowerCardConfig { type?: string; plan?: string; title?: string; fit?: boolean }

/** Room around the schematic and the largest scale (screen px per unit): the Power step's fit. */
const MARGIN = 40;
const MAX_SCALE = 1.5;
/** The smallest scale the card draws at (readable values) unless the config asks for `fit: true` (R4). */
const MIN_SCALE = 0.8;
/** The card width assumed until the ResizeObserver reports one (px). */
const DEFAULT_WIDTH_PX = 400;
/** Home Assistant's card size unit (px). */
const SIZE_UNIT_PX = 50;

/**
 * The SVG's view box in schematic units, its scale (screen px per unit) and its width in px: the card width when the
 * schematic fits, more when the card scrolls it. The SVG is `h * scale` px tall.
 */
export interface PowerFit { x: number; y: number; w: number; h: number; scale: number; width: number }

/**
 * The schematic's bounds with MARGIN units on every side, fitted to `widthPx`: the scale fills the width but stays at
 * most MAX_SCALE; a capped schematic is centred in a wider view box. Below MIN_SCALE the schematic is drawn at
 * MIN_SCALE, wider than the card (`width` > `widthPx`: the card scrolls it); `fit` drops that minimum.
 */
export function powerFit(bounds: Rect, widthPx: number, fit = false): PowerFit {
  const full = bounds.w + 2 * MARGIN;
  const y = bounds.y - MARGIN;
  const h = bounds.h + 2 * MARGIN;
  const scale = Math.min(MAX_SCALE, widthPx / full);
  if (!fit && scale < MIN_SCALE) return { x: bounds.x - MARGIN, y, w: full, h, scale: MIN_SCALE, width: full * MIN_SCALE };
  const w = widthPx / scale;
  return { x: bounds.x + bounds.w / 2 - w / 2, y, w, h, scale, width: widthPx };
}

/** What the card draws of a view: the schematic as the panel normalises it, its devices and its bounds (null = nothing to draw). */
interface Drawn { schema: PowerSchema; geo: GeoCtx; bounds: Rect }

/** The drawing of a view: null when it has no schematic or no block. */
function drawnOf(view: PowerView): Drawn | null {
  const byId = new Map<Id, Device>((view.devices ?? []).map(d => [d.id, d]));
  const geo: GeoCtx = { device: id => byId.get(id) };
  const schema = normalizePower(view.power, geo);
  const bounds = schema ? schemaBounds(schema, geo) : null;
  return schema && bounds ? { schema, geo, bounds } : null;
}

/**
 * The Power card (`custom:plan-studio-power-card`): the saved power schematic of a plan with its live values, drawn as
 * the panel's Power step draws it, for every Home Assistant user. Read-only: no pointer handling (the transfer position
 * is switched only in the panel).
 * - One feed (`plan_studio/view/power/subscribe`), running only while the card is attached and has a hass.
 * - Render economy: the card reads nothing from hass.states; a new `hass` re-renders only when the dark mode or the
 *   connection changed (a new connection also moves the feed to it); every frame re-renders.
 * - The SVG fills the card width; its height follows the schematic (powerFit at the measured width). Below 0.8 px per
 *   unit it keeps that scale and the card scrolls it horizontally (`fit: true` fits it at any scale). The scrolling is
 *   the browser's own: no pointer handlers, so the page still scrolls vertically over the card.
 * - A schematic the geometry or the render cannot draw (malformed saved data) shows the empty message; the error is
 *   logged once per view.
 */
export class PlanStudioPowerCard extends LitElement {
  static styles = [lineStyles, css`
    :host { display: block; }
    ha-card { overflow: hidden; }
    .scroll { overflow-x: auto; overflow-y: hidden; }
    svg.power { display: block; height: auto; user-select: none; -webkit-user-select: none; }
    /* renderPower marks the transfer chips clickable for the panel; here they only show the position */
    svg.power .chip { cursor: default !important; }
  `];

  /** The visual editor Home Assistant shows for the card. */
  static getConfigElement(): HTMLElement { return document.createElement('plan-studio-power-card-editor'); }

  static getStubConfig(): Record<string, never> { return {}; }

  private config: PowerCardConfig = {};
  private current?: HassLike;
  /** The card's measured width (px); 0 until the ResizeObserver reports. */
  private cardWidth = 0;
  private resizeObs: ResizeObserver | null = null;
  /** The drawing of the latest view (cached per view object). */
  private drawn: { view: PowerView; drawn: Drawn | null } | null = null;
  /** The view whose drawing threw: logged once per view object. */
  private failed: PowerView | null = null;

  readonly feed = new PowerViewFeed(this, () => this.current?.connection);

  /** Home Assistant calls it with the YAML; only a non-object is refused (unknown keys are ignored). */
  setConfig(config: unknown): void {
    this.config = readConfig<PowerCardConfig>(config);
    this.requestUpdate();
  }

  get hass(): HassLike | undefined { return this.current; }

  /** Home Assistant sets it on every state change of the house; only the theme and the connection concern the card. */
  set hass(next: HassLike | undefined) {
    const old = this.current;
    this.current = next;
    if (old?.connection !== next?.connection) this.feed.watch(undefined); // the next update watches again on the new one
    if (!old || !next || seesChange(old, next, [])) this.requestUpdate();
  }

  /** Rows of 50 px: the schematic's height at the card width (400 px until measured), at least 2, plus the header. */
  getCardSize(): number {
    const d = this.drawing;
    const header = configTitle(this.config) ? 1 : 0;
    if (!d) return header + 2;
    const fit = this.fitOf(d);
    return header + Math.max(2, Math.ceil((fit.h * fit.scale) / SIZE_UNIT_PX));
  }

  /** The card width used for the fit: the measured one, 400 px until measured. */
  private get widthPx(): number { return this.cardWidth || DEFAULT_WIDTH_PX; }

  private fitOf(d: Drawn): PowerFit {
    return powerFit(d.bounds, this.widthPx, this.config.fit === true);
  }

  getGridOptions(): { columns: number; rows: 'auto'; min_columns: number } {
    return { columns: 12, rows: 'auto', min_columns: 6 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.syncFeed();
    this.requestUpdate(); // re-attached: the view is forgotten until its first event
    if (!this.resizeObs && typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(entries => this.resized(entries[0]?.contentRect.width ?? 0));
      this.resizeObs.observe(this);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.feed.watch(undefined);
    this.resizeObs?.disconnect();
    this.resizeObs = null;
  }

  protected willUpdate(): void {
    this.syncFeed();
  }

  /** Watches the configured plan while the card is attached and has a hass; stops otherwise. */
  private syncFeed(): void {
    this.feed.watch(this.isConnected && this.current ? configPlan(this.config) : undefined);
  }

  private resized(width: number): void {
    if (width > 0 && width !== this.cardWidth) {
      this.cardWidth = width;
      this.requestUpdate();
    }
  }

  /** The drawing of the latest view; null without a view, a schematic or a block, or when the geometry throws. */
  private get drawing(): Drawn | null {
    const view = this.feed.view;
    if (!view) return null;
    if (this.drawn?.view !== view) {
      let drawn: Drawn | null = null;
      try {
        drawn = drawnOf(view);
      } catch (err) {
        this.cannotDraw(view, err);
      }
      this.drawn = { view, drawn };
    }
    return this.drawn.drawn;
  }

  /** Logs a schematic the card cannot draw, once per view object (a frame re-renders the same view many times). */
  private cannotDraw(view: PowerView, err: unknown): void {
    if (this.failed === view) return;
    this.failed = view;
    console.error('Plan Studio power card: cannot draw the saved power schematic', err);
  }

  protected render(): TemplateResult {
    return html`<ha-card .header=${configTitle(this.config)}>${this.renderBody()}${renderLines(this.feed.error, this.feed.serverVersion)}</ha-card>`;
  }

  private renderBody(): TemplateResult {
    const view = this.feed.view;
    if (!view) return renderMessage(noPlanMessage(this.feed, configPlan(this.config)));
    const d = this.drawing;
    if (!d) return renderMessage(t('card.power.empty'));
    const pal = paletteFor(!!this.current?.themes?.darkMode);
    const fit = this.fitOf(d);
    let drawing: SVGTemplateResult;
    try {
      drawing = renderPower(d.schema, { palette: pal, selection: null, preview: {}, scale: fit.scale, frame: this.feed.frame, geo: d.geo });
    } catch (err) {
      this.cannotDraw(view, err);
      return renderMessage(t('card.power.empty'));
    }
    // wider than the card (below MIN_SCALE): a fixed width the wrapper scrolls; else the card width
    const width = fit.width > this.widthPx ? `${fit.width}px` : '100%';
    return html`<div class="scroll"><svg class="power" xmlns="http://www.w3.org/2000/svg" viewBox=${`${fit.x} ${fit.y} ${fit.w} ${fit.h}`}
      preserveAspectRatio="xMidYMid meet" style=${`background:${pal.background};width:${width};aspect-ratio:${fit.w} / ${fit.h}`}>
      ${drawing}
    </svg></div>`;
  }
}
