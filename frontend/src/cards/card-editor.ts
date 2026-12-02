import { LitElement, css, html, nothing, type CSSResultGroup, type TemplateResult } from 'lit';
import { viewPlans, type HassLike } from '../api';
import type { Id } from '../model/types';
import { ViewFeed } from '../live/view-feed';
import { messageOf } from '../errors';
import { t } from '../i18n';

export type EditorConfig = Record<string, unknown>;

/**
 * The part every Plan Studio card editor has (a subclass adds its own fields after `renderPlanAndTitle`): Plan and Title
 * as plain HTML controls (no dependency on Home Assistant's lazily loaded elements).
 * - The plan list comes from `plan_studio/view/plans`, asked once per connection; a configured id that is not in it
 *   stays selectable as "<id> (missing)" (plainly "<id>" while the list is unknown).
 * - Every change fires `config-changed` `{ config }` (bubbles, composed) with the whole new config: defaults are not
 *   written (no `plan` for the first plan, no `title` when blank; a subclass removes its own defaults the same way) and
 *   unknown keys are kept.
 */
export abstract class CardEditor extends LitElement {
  static styles: CSSResultGroup = css`
    :host { display: block; }
    label { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; color: var(--primary-text-color); }
    label.check { flex-direction: row; align-items: center; gap: 8px; }
    select, input[type='text'] {
      font: inherit; padding: 8px; border-radius: 4px; color: inherit;
      border: 1px solid var(--divider-color, #c4c4c4); background: var(--card-background-color, #fff);
    }
    .note { margin: -8px 0 12px; font-size: 12px; color: var(--error-color, #db4437); }
  `;

  protected config: EditorConfig = {};
  private current?: HassLike;
  /** The plans of the server; null while unknown (loading, or the list failed). */
  private plans: { id: Id; name: string }[] | null = null;
  private loadError: string | null = null;
  /** The connection the list was asked on: a new connection asks again. */
  private asked: HassLike['connection'] | null = null;

  setConfig(config: unknown): void {
    this.config = typeof config === 'object' && config !== null && !Array.isArray(config) ? { ...(config as EditorConfig) } : {};
    this.requestUpdate();
  }

  get hass(): HassLike | undefined { return this.current; }

  set hass(next: HassLike | undefined) {
    this.current = next;
    const conn = next?.connection;
    if (conn && conn !== this.asked) this.load(conn);
  }

  private load(conn: HassLike['connection']): void {
    this.asked = conn;
    this.plans = null;
    this.loadError = null;
    this.requestUpdate();
    viewPlans(conn).then(
      plans => { if (this.asked === conn) { this.plans = plans; this.requestUpdate(); } },
      err => { if (this.asked === conn) { this.loadError = messageOf(err); this.requestUpdate(); } },
    );
  }

  /** The config with `key` set to `value` (removed when undefined), told to Home Assistant. */
  protected change(key: string, value: unknown): void {
    const config = { ...this.config };
    if (value === undefined) delete config[key];
    else config[key] = value;
    this.config = config;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
    this.requestUpdate();
  }

  private readonly onPlan = (e: Event): void => {
    const v = (e.target as HTMLSelectElement).value;
    this.change('plan', v === '' ? undefined : v);
  };

  private readonly onTitle = (e: Event): void => {
    const v = (e.target as HTMLInputElement).value;
    this.change('title', v.trim() === '' ? undefined : v);
  };

  /** The configured plan id; '' = the first plan. */
  protected get plan(): string {
    return typeof this.config.plan === 'string' ? this.config.plan : '';
  }

  /** The select shows the configured plan once its options are there (they change with the list). */
  protected updated(): void {
    const select = this.renderRoot.querySelector('select');
    if (select) select.value = this.plan;
  }

  protected renderPlanAndTitle(): TemplateResult {
    const plan = this.plan;
    const title = typeof this.config.title === 'string' ? this.config.title : '';
    const listed = this.plans ?? [];
    const missing = plan !== '' && !listed.some(p => p.id === plan);
    const missingLabel = this.plans === null ? plan : t('card.editor.missing').replace('{id}', () => plan);
    return html`
      <label>${t('card.editor.plan')}
        <select @change=${this.onPlan}>
          <option value="">${t('card.editor.firstPlan')}</option>
          ${listed.map(p => html`<option value=${p.id}>${p.name}</option>`)}
          ${missing ? html`<option value=${plan}>${missingLabel}</option>` : nothing}
        </select>
      </label>
      ${this.loadError !== null ? html`<p class="note">${this.loadError}</p>` : nothing}
      <label>${t('card.editor.title')}
        <input type="text" .value=${title} @input=${this.onTitle} />
      </label>`;
  }
}

/**
 * A card editor that also reads the view of the configured plan (`plan_studio/view/subscribe`; `viewFeed`), watched
 * while the editor is attached and has a hass; another connection starts it anew.
 */
export abstract class PlanViewEditor extends CardEditor {
  readonly viewFeed = new ViewFeed(this, () => this.hass?.connection);
  /** The connection the view is watched on: another one starts it anew. */
  private watchedOn: HassLike['connection'] | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.viewFeed.watch(undefined);
    this.watchedOn = null;
  }

  protected willUpdate(): void {
    const conn = this.isConnected ? this.hass?.connection ?? null : null;
    if (conn !== this.watchedOn) this.viewFeed.watch(undefined);
    this.watchedOn = conn;
    this.viewFeed.watch(conn ? this.plan || null : undefined);
  }
}
