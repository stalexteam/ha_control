/**
 * The confirmation the dashboard cards ask before a hand switch of a device that is not a light: one native modal
 * `<dialog>` inside the card's shadow root (top layer, Esc and focus by the browser), with its styles.
 */
import { css, html, nothing, type TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { t } from '../i18n';
import type { RuleTrace } from '../live/rules-feed';
import { ruleLabel, type ViewRule } from '../live/view-feed';

/** One question: the text, an optional note under it, the label of the confirming button and what it runs. */
export interface ConfirmAsk { text: string; note?: string; action: string; run: () => void }

export const confirmStyles = css`
  dialog.confirm {
    box-sizing: border-box; width: calc(100% - 32px); max-width: 320px; padding: 0; border: 0; border-radius: 12px;
    background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--primary-text-color);
  }
  dialog.confirm::backdrop { background: rgba(0, 0, 0, 0.5); }
  dialog.confirm .box { padding: 20px 20px 12px; }
  dialog.confirm p { margin: 0; }
  dialog.confirm .text { font-size: 16px; }
  dialog.confirm .note { margin-top: 8px; font-size: 13px; color: var(--secondary-text-color); }
  dialog.confirm .buttons { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
  dialog.confirm button {
    font: inherit; font-size: 14px; padding: 8px 12px; margin: 0; border: 0; border-radius: 8px; background: transparent;
    color: var(--primary-color); cursor: pointer;
  }
  dialog.confirm button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
`;

/**
 * The card's one confirmation dialog. `ask` opens it (a new question replaces the open one); the confirming button runs
 * the question's `run` once; Cancel, Esc and a click on the backdrop close it without running; `clear` closes it
 * silently (the card is detached). The host is re-rendered on every change. A pointer click (`detail > 0`) counts only
 * after a `pointerdown` on the dialog since it opened: on touch the tap that opened it makes its click later, over the
 * modal, and that ghost click must neither close it nor confirm. Keyboard clicks and Esc always work. Closing calls the
 * element's native `close()`, so the browser returns the keyboard focus to what had it before the dialog opened. The
 * native `close` event comes later and every handler is bound to its own question, so a late event of an old question
 * is a no-op once another one is current.
 */
export class ConfirmDialog {
  private current: ConfirmAsk | null = null;
  /** A pointerdown landed on the dialog since it opened. */
  private armed = false;
  /** The rendered `<dialog>` element (kept for its native close). */
  private el: HTMLDialogElement | null = null;

  constructor(private readonly host: { requestUpdate(): void }) {}

  get open(): boolean { return this.current !== null; }

  ask(a: ConfirmAsk): void {
    this.current = a;
    this.armed = false;
    this.host.requestUpdate();
  }

  /** Closes without running anything and without a render. */
  clear(): void {
    this.current = null;
    this.armed = false;
    this.closeElement();
  }

  private close(): void {
    this.current = null;
    this.armed = false;
    this.closeElement();
    this.host.requestUpdate();
  }

  /** Closes the element natively when it is open, so the focus goes back. */
  private closeElement(): void {
    const d = this.el;
    if (d && d.open && typeof d.close === 'function') d.close();
  }

  /** Closes when `a` is still the current question; a late event of an older one does nothing. */
  private closeFor(a: ConfirmAsk): void {
    if (this.current === a) this.close();
  }

  /** Whether a click counts: a keyboard click always, a pointer click only after a pointerdown on the dialog. */
  private counts(e: Event): boolean {
    return (e as MouseEvent).detail === 0 || this.armed;
  }

  private confirm(a: ConfirmAsk): void {
    if (this.current !== a) return;
    this.close();
    a.run();
  }

  /**
   * Opens the modal once the element is in the document (Lit calls `ref` before it inserts the new nodes, so a
   * microtask later); where `showModal` is missing the `open` attribute stands in.
   */
  private readonly shown = (el?: Element): void => {
    const d = el as HTMLDialogElement | undefined;
    this.el = d ?? null;
    if (!d) return;
    queueMicrotask(() => {
      if (!d.isConnected || d.hasAttribute('open')) return;
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    });
  };

  render(): TemplateResult | typeof nothing {
    const a = this.current;
    if (!a) return nothing;
    return html`<dialog class="confirm" ${ref(this.shown)} @cancel=${() => this.closeFor(a)}
      @close=${() => this.closeFor(a)} @pointerdown=${() => { this.armed = true; }}
      @click=${(e: Event) => { if ((e.target as Element).localName === 'dialog' && this.counts(e)) this.closeFor(a); }}>
      <div class="box">
        <p class="text">${a.text}</p>${a.note ? html`<p class="note">${a.note}</p>` : nothing}
        <div class="buttons">
          <button type="button" data-act="cancel" autofocus @click=${(e: Event) => { if (this.counts(e)) this.closeFor(a); }}>${t('card.confirm.cancel')}</button>
          <button type="button" data-act="confirm" @click=${(e: Event) => { if (this.counts(e)) this.confirm(a); }}>${a.action}</button>
        </div>
      </div></dialog>`;
  }
}

/** The question of a switch in `state`: switch it to the opposite; `run` gets that action. Names are inserted verbatim. */
export function switchAsk(name: string, state: 'on' | 'off', run: (what: 'on' | 'off') => void, note?: string): ConfirmAsk {
  const what = state === 'on' ? 'off' : 'on';
  return {
    text: t(what === 'off' ? 'card.confirm.off' : 'card.confirm.on').replace(/\{name\}/g, () => name),
    action: t(what === 'off' ? 'card.confirm.offAction' : 'card.confirm.onAction'),
    run: () => run(what),
    ...(note ? { note } : {}),
  };
}

/**
 * The note for a hand switch of a Cost effective boiler's device: set only for an enabled rule with a button whose trace
 * says auto (a boiler without a button is always auto and never turns manual); undefined otherwise.
 */
export function boilerAutoNote(rule: ViewRule | undefined, trace: RuleTrace | undefined): string | undefined {
  if (!rule?.boiler || !rule.button || rule.enabled === false || trace?.boiler?.mode !== 'auto') return undefined;
  return t('card.confirm.boilerAuto').replace(/\{rule\}/g, () => ruleLabel(rule));
}
