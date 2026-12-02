/**
 * What a dashboard card says besides its content: the message in place of the content (loading, no plan, ...), the line
 * of a failed command, a feed error and the reload line, with their styles.
 */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { ViewFeed } from '../live/view-feed';
import { messageOf } from '../errors';
import { t } from '../i18n';

/** The integration version this bundle was built from (Vite `define`, from manifest.json). */
declare const __PLAN_STUDIO_VERSION__: string | undefined;
/** Empty where the bundle is not built with the define (dev harness): then no reload line. */
const BUNDLE_VERSION = typeof __PLAN_STUDIO_VERSION__ === 'string' ? __PLAN_STUDIO_VERSION__ : '';

/** How long a failed command's line shows. */
const FAILURE_MS = 5000;

/** Worded reasons of the server's command error codes (code -> text key); any other code shows the server's message. */
export const COMMAND_REASONS: ReadonlyMap<string, string> = new Map([
  ['not_allowed', 'card.error.not_allowed'], ['unauthorized', 'card.error.unauthorized'], ['unavailable', 'card.error.unavailable'], ['not_ready', 'card.error.not_ready'],
]);

export const lineStyles = css`
  .msg { padding: 16px; color: var(--secondary-text-color); }
  .line { padding: 4px 16px 8px; font-size: 12px; color: var(--secondary-text-color); }
  .line.error { color: var(--error-color, #db4437); }
`;

/** The message while the view has no plan: loading until the first frame, then no plan (`planId` null) or not found. */
export function noPlanMessage(feed: Pick<ViewFeed, 'ready'>, planId: string | null): string {
  return t(!feed.ready ? 'card.loading' : planId === null ? 'card.noPlans' : 'card.notFound');
}

export function renderMessage(text: string): TemplateResult {
  return html`<div class="msg">${text}</div>`;
}

/** A feed error (the retries go on) and the reload line when the server runs another version than this bundle. */
export function renderLines(error: string | null, serverVersion: string | null): TemplateResult {
  const stale = BUNDLE_VERSION !== '' && serverVersion !== null && serverVersion !== BUNDLE_VERSION;
  return html`${error !== null ? html`<div class="line error">${error}</div>` : nothing}${stale
    ? html`<div class="line">${t('card.updated')}</div>` : nothing}`;
}

/**
 * The line of the latest failed command, `<name>: <reason>`, for FAILURE_MS; a newer failure replaces it and gets its
 * own time. It renders in a live region that is always there, so a screen reader announces what appears in it.
 */
export class FailureLine {
  private current: { text: string; timer: ReturnType<typeof setTimeout> } | null = null;

  constructor(private readonly host: { requestUpdate(): void }) {}

  /** `reasons` words the error codes (code -> text key); any other code shows the server's message. */
  show(name: string, err: unknown, reasons: ReadonlyMap<string, string> = COMMAND_REASONS): void {
    const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : undefined;
    const key = typeof code === 'string' ? reasons.get(code) : undefined;
    const reason = key ? t(key) : messageOf(err);
    const text = t('card.error.line').replace(/\{(name|reason)\}/g, (_, k: string) => (k === 'name' ? name : reason));
    if (this.current) clearTimeout(this.current.timer);
    const failure = {
      text,
      timer: setTimeout(() => {
        if (this.current !== failure) return;
        this.current = null;
        this.host.requestUpdate();
      }, FAILURE_MS),
    };
    this.current = failure;
    this.host.requestUpdate();
  }

  /** Forgets the line without a render (the card is detached). */
  clear(): void {
    if (this.current) clearTimeout(this.current.timer);
    this.current = null;
  }

  render(): TemplateResult {
    return html`<div role="status">${this.current ? html`<div class="line error">${this.current.text}</div>` : nothing}</div>`;
  }
}
