import { html, type TemplateResult } from 'lit';
import { CardEditor } from './card-editor';
import { t } from '../i18n';

/**
 * The Power card's visual editor (`plan-studio-power-card-editor`, from the card's `getConfigElement`): Plan and Title
 * (see CardEditor), and "Always fit the whole schematic" (`fit: true`; off by default, then the key is not written).
 */
export class PlanStudioPowerCardEditor extends CardEditor {
  private readonly onFit = (e: Event): void => {
    this.change('fit', (e.target as HTMLInputElement).checked ? true : undefined);
  };

  protected render(): TemplateResult {
    return html`${this.renderPlanAndTitle()}
      <label class="check">
        <input type="checkbox" .checked=${this.config.fit === true} @change=${this.onFit} />${t('card.editor.fit')}
      </label>`;
  }
}
