import type { TemplateResult } from 'lit';
import { CardEditor } from './card-editor';

/** The Power card's visual editor (`plan-studio-power-card-editor`, from the card's `getConfigElement`): Plan and Title (see CardEditor). */
export class PlanStudioPowerCardEditor extends CardEditor {
  protected render(): TemplateResult {
    return this.renderPlanAndTitle();
  }
}
