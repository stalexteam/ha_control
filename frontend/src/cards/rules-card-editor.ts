import { html, nothing, type TemplateResult } from 'lit';
import type { HassLike } from '../api';
import { ViewFeed } from '../live/view-feed';
import { t } from '../i18n';
import { CardEditor } from './card-editor';
import { NO_ZONE, configZone, onlyProblems, planZones } from './rules-card';

/**
 * The Rules card's visual editor (`plan-studio-rules-card-editor`): Plan and Title (see CardEditor), then Zone (All, No
 * zone, the zones of the plan's first level; a configured zone that no longer exists stays selectable as "<id>
 * (missing)") and Only problems. Defaults are not written (no `zone` for All, no `only` when unticked). The zones come
 * from the view of the configured plan (`plan_studio/view/subscribe`), watched while the editor is attached and has a
 * hass.
 */
export class PlanStudioRulesCardEditor extends CardEditor {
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

  /** The zone select shows the configured zone once its options are there (they change with the view). */
  protected updated(): void {
    super.updated();
    const select = this.renderRoot.querySelector<HTMLSelectElement>('select[data-field="zone"]');
    if (select) select.value = configZone(this.config) ?? '';
  }

  private readonly onZone = (e: Event): void => {
    const v = (e.target as HTMLSelectElement).value;
    this.change('zone', v === '' ? undefined : v);
  };

  private readonly onOnly = (e: Event): void => {
    this.change('only', (e.target as HTMLInputElement).checked ? 'problems' : undefined);
  };

  protected render(): TemplateResult {
    const plan = this.viewFeed.plan;
    const zones = plan ? planZones(plan) : [];
    const zone = configZone(this.config);
    const missing = zone !== null && zone !== NO_ZONE && !zones.some(z => z.id === zone);
    return html`${this.renderPlanAndTitle()}
      <label>${t('card.editor.zone')}
        <select data-field="zone" @change=${this.onZone}>
          <option value="">${t('card.editor.allZones')}</option>
          <option value=${NO_ZONE}>${t('card.editor.noZone')}</option>
          ${zones.map(z => html`<option value=${z.id}>${z.name || z.id}</option>`)}
          ${missing ? html`<option value=${zone}>${plan ? t('card.editor.missing').replace('{id}', () => zone) : zone}</option>` : nothing}
        </select>
      </label>
      <label class="check"><input type="checkbox" data-field="only" .checked=${onlyProblems(this.config)} @change=${this.onOnly} />${t('card.editor.onlyProblems')}</label>`;
  }
}
