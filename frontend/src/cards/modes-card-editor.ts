import { css, html, type TemplateResult } from 'lit';
import type { HassLike } from '../api';
import { ViewFeed } from '../live/view-feed';
import { t } from '../i18n';
import { CardEditor } from './card-editor';
import { noPlanMessage } from './card-lines';
import { hiddenIds, planRows } from './modes-card';

/**
 * The Modes and switches card's visual editor (`plan-studio-modes-card-editor`): Plan and Title (see CardEditor), then a
 * checklist of the plan's rows in card order. Unticking a row adds its id to `hide`, ticking removes it; `hide` is not
 * written when empty and ids no longer in the plan stay in it. The rows come from the view of the configured plan
 * (`plan_studio/view/subscribe`), watched while the editor is attached and has a hass.
 */
export class PlanStudioModesCardEditor extends CardEditor {
  static styles = [CardEditor.styles, css`
    fieldset.rows { margin: 0; padding: 8px 12px; border: 1px solid var(--divider-color, #c4c4c4); border-radius: 4px; color: var(--primary-text-color); }
    fieldset.rows label { margin-bottom: 4px; }
    .msg { margin: 4px 0; color: var(--secondary-text-color); }
  `];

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

  private readonly onRow = (e: Event): void => {
    const input = e.target as HTMLInputElement;
    const id = input.dataset.id ?? '';
    const hide = hiddenIds(this.config).filter(h => h !== id);
    if (!input.checked) hide.push(id);
    this.change('hide', hide.length ? hide : undefined);
  };

  protected render(): TemplateResult {
    return html`${this.renderPlanAndTitle()}
      <fieldset class="rows"><legend>${t('card.editor.rows')}</legend>${this.renderRows()}</fieldset>`;
  }

  private renderRows(): TemplateResult {
    const plan = this.viewFeed.plan;
    if (!plan) return html`<p class="msg">${noPlanMessage(this.viewFeed, this.plan || null)}</p>`;
    const rows = planRows(plan);
    if (rows.length === 0) return html`<p class="msg">${t('card.modes.empty')}</p>`;
    const hidden = new Set(hiddenIds(this.config));
    return html`${rows.map(r => html`<label class="check"><input type="checkbox" data-id=${r.id} .checked=${!hidden.has(r.id)}
      @change=${this.onRow} />${r.name}</label>`)}`;
  }
}
