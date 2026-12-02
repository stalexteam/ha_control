import { html, type TemplateResult } from 'lit';
import { t } from '../i18n';
import { CardEditor } from './card-editor';

/**
 * The Plan card's visual editor (`plan-studio-plan-card-editor`, from the card's `getConfigElement`): Plan and Title
 * (see CardEditor), then Cones & zones (no `cones` written when on).
 */
export class PlanStudioPlanCardEditor extends CardEditor {
  private readonly onCones = (e: Event): void => {
    this.change('cones', (e.target as HTMLInputElement).checked ? undefined : false);
  };

  protected render(): TemplateResult {
    return html`${this.renderPlanAndTitle()}
      <label class="check">
        <input type="checkbox" .checked=${this.config.cones !== false} @change=${this.onCones} />${t('card.editor.cones')}
      </label>`;
  }
}
