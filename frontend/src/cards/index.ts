/**
 * The dashboard cards bundle (`plan-studio-cards.js`, loaded on every Home Assistant page): defines the card elements
 * and their editors and lists the cards in the card picker. It must not import the panel or anything that defines the
 * panel's elements.
 */
import { PlanStudioPlanCard } from './plan-card';
import { PlanStudioPlanCardEditor } from './plan-card-editor';
import { PlanStudioModesCard } from './modes-card';
import { PlanStudioModesCardEditor } from './modes-card-editor';
import { PlanStudioRulesCard } from './rules-card';
import { PlanStudioRulesCardEditor } from './rules-card-editor';
import { PlanStudioPowerCard } from './power-card';
import { PlanStudioPowerCardEditor } from './power-card-editor';
import { t } from '../i18n';

/** An entry of Home Assistant's card picker; `type` is the element name (the YAML type without `custom:`). */
interface CustomCardEntry { type: string; name: string; description: string; preview?: boolean }

declare global {
  interface Window { customCards?: CustomCardEntry[] }
  interface HTMLElementTagNameMap {
    'plan-studio-plan-card': PlanStudioPlanCard;
    'plan-studio-plan-card-editor': PlanStudioPlanCardEditor;
    'plan-studio-modes-card': PlanStudioModesCard;
    'plan-studio-modes-card-editor': PlanStudioModesCardEditor;
    'plan-studio-rules-card': PlanStudioRulesCard;
    'plan-studio-rules-card-editor': PlanStudioRulesCardEditor;
    'plan-studio-power-card': PlanStudioPowerCard;
    'plan-studio-power-card-editor': PlanStudioPowerCardEditor;
  }
}

const CARDS: { type: string; card: CustomElementConstructor; editor: CustomElementConstructor; name: string; description: string }[] = [
  { type: 'plan-studio-plan-card', card: PlanStudioPlanCard, editor: PlanStudioPlanCardEditor, name: 'card.plan.name', description: 'card.plan.description' },
  { type: 'plan-studio-modes-card', card: PlanStudioModesCard, editor: PlanStudioModesCardEditor, name: 'card.modes.name', description: 'card.modes.description' },
  { type: 'plan-studio-rules-card', card: PlanStudioRulesCard, editor: PlanStudioRulesCardEditor, name: 'card.rules.name', description: 'card.rules.description' },
  { type: 'plan-studio-power-card', card: PlanStudioPowerCard, editor: PlanStudioPowerCardEditor, name: 'card.power.name', description: 'card.power.description' },
];

// A second copy of the bundle on the page (an old one still cached) neither redefines the elements nor lists them twice.
const entries = (window.customCards ??= []);
for (const c of CARDS) {
  if (!customElements.get(c.type)) customElements.define(c.type, c.card);
  if (!customElements.get(`${c.type}-editor`)) customElements.define(`${c.type}-editor`, c.editor);
  if (!entries.some(e => e.type === c.type)) entries.push({ type: c.type, name: t(c.name), description: t(c.description), preview: false });
}
