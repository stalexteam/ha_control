/** What a dashboard card reads from Home Assistant: its YAML config and the hass updates that concern it. */
import type { HassLike } from '../api';
import { t } from '../i18n';

/** A copy of the card's YAML; only a non-object is refused (with the message Home Assistant shows; unknown keys are kept). */
export function readConfig<T extends object>(config: unknown): T {
  if (typeof config !== 'object' || config === null || Array.isArray(config)) throw new Error(t('card.badConfig'));
  return { ...(config as T) };
}

/** The configured plan id; null = the first plan of the store. */
export function configPlan(config: { plan?: unknown }): string | null {
  const p = config.plan;
  return typeof p === 'string' && p ? p : null;
}

/** The card header: the configured title when it is a non-empty string. */
export function configTitle(config: { title?: unknown }): string | undefined {
  const title = config.title;
  return typeof title === 'string' && title ? title : undefined;
}

/** Whether a new hass changes what a card shows: the theme, the connection or the state object of one of `entityIds`. */
export function seesChange(old: HassLike, next: HassLike, entityIds: readonly string[]): boolean {
  if (!!old.themes?.darkMode !== !!next.themes?.darkMode || old.connection !== next.connection) return true;
  return entityIds.some(id => old.states?.[id] !== next.states?.[id]);
}
