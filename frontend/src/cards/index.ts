/**
 * The dashboard cards bundle (`plan-studio-cards.js`, loaded on every Home Assistant page): defines the card elements
 * and lists them in the card picker. It must not import the panel or anything that defines the panel's elements.
 */
import { PlanStudioPlanCard } from './plan-card';
import { t } from '../i18n';

/** An entry of Home Assistant's card picker; `type` is the element name (the YAML type without `custom:`). */
interface CustomCardEntry { type: string; name: string; description: string; preview?: boolean }

declare global {
  interface Window { customCards?: CustomCardEntry[] }
  interface HTMLElementTagNameMap { 'plan-studio-plan-card': PlanStudioPlanCard }
}

const PLAN_CARD = 'plan-studio-plan-card';

// A second copy of the bundle on the page (an old one still cached) neither redefines the element nor lists it twice.
if (!customElements.get(PLAN_CARD)) customElements.define(PLAN_CARD, PlanStudioPlanCard);
const cards = (window.customCards ??= []);
if (!cards.some(c => c.type === PLAN_CARD)) {
  cards.push({ type: PLAN_CARD, name: t('card.plan.name'), description: t('card.plan.description'), preview: false });
}
