/**
 * The dashboard card page of the dev harness: `?card=plan` the Plan card, `?card=modes` the Modes and switches card,
 * `?card=rules` the Rules card (with `zone=<id or none>` and `only=problems`), `?card=power` the Power card (`fit=1`
 * always fits the whole schematic), in a
 * dashboard column (480 px; `width=<px>` another) on Home Assistant's default dashboard colours, fed by the mock
 * connection (the scene's plan as a view frame, its live states, containers, rules and virtual switches; its schematic
 * and power frame as the power view). `title=<text>` sets the card title; `editor=1` shows the card editor below it
 * (its changes apply to the card). `ask=1` opens the confirmation of the first device (Plan card: a switchable device that is
 * not a light; Modes card: the first boiler row) after the first render. Entity dialogs are logged to the console.
 */
import { LitElement, css, html, nothing, type TemplateResult } from 'lit';
import '../src/cards/index';
import type { HassLike } from '../src/api';
import type { Device } from '../src/model/types';
import { isBlocker } from '../src/model/rules';

/** The element of each `card=` value. */
const TAGS = { plan: 'plan-studio-plan-card', modes: 'plan-studio-modes-card', rules: 'plan-studio-rules-card', power: 'plan-studio-power-card' } as const;

/** Home Assistant's default theme variables the card and the editor read. */
const THEME: Record<'light' | 'dark', Record<string, string>> = {
  light: {
    '--primary-background-color': '#fafafa', '--card-background-color': '#ffffff', '--primary-text-color': '#212121',
    '--secondary-text-color': '#727272', '--divider-color': 'rgba(0, 0, 0, 0.12)', '--error-color': '#db4437',
    '--primary-color': '#03a9f4', '--text-primary-color': '#ffffff', '--success-color': '#43a047', '--warning-color': '#ffa600',
  },
  dark: {
    '--primary-background-color': '#111111', '--card-background-color': '#1c1c1c', '--primary-text-color': '#e1e1e1',
    '--secondary-text-color': '#9b9b9b', '--divider-color': 'rgba(225, 225, 225, 0.12)', '--error-color': '#db4437',
    '--primary-color': '#03a9f4', '--text-primary-color': '#ffffff', '--success-color': '#43a047', '--warning-color': '#ffa600',
  },
};

/** A stand-in for Home Assistant's `ha-card` (not loaded outside Home Assistant): its background, border, radius and header. */
class HaCardStandIn extends LitElement {
  static properties = { header: {} };
  declare header: string | undefined;
  static styles = css`
    :host {
      display: block; position: relative; overflow: hidden; border-radius: 12px; border: 1px solid var(--divider-color);
      background: var(--ha-card-background, var(--card-background-color)); color: var(--primary-text-color);
    }
    .card-header { margin: 0; padding: 12px 16px 16px; font-size: 24px; font-weight: normal; line-height: 48px; }
  `;

  protected render(): TemplateResult {
    return html`${this.header ? html`<h1 class="card-header">${this.header}</h1>` : nothing}<slot></slot>`;
  }
}

export function mountCardHarness(hass: HassLike, dark: boolean, params: URLSearchParams): void {
  if (!customElements.get('ha-card')) customElements.define('ha-card', HaCardStandIn);
  const body = document.body;
  for (const [k, v] of Object.entries(THEME[dark ? 'dark' : 'light'])) body.style.setProperty(k, v);
  body.style.background = 'var(--primary-background-color)';
  body.style.display = 'flow-root'; // the column's margin stays inside the body (no band of the page colour above it)
  const column = document.createElement('div');
  column.style.cssText = `width: ${Number(params.get('width')) || 480}px; margin: 16px; display: flex; flex-direction: column; gap: 16px; `
    + 'font: 14px Roboto, system-ui, sans-serif; color: var(--primary-text-color);';
  body.appendChild(column);

  const title = params.get('title'), zone = params.get('zone'), only = params.get('only');
  const which = params.get('card');
  const tag = which === 'modes' || which === 'rules' || which === 'power' ? TAGS[which] : TAGS.plan;
  const config = {
    type: `custom:${tag}`, ...(title ? { title } : {}), ...(tag === TAGS.rules && zone ? { zone } : {}), ...(tag === TAGS.rules && only ? { only } : {}),
    ...(tag === TAGS.power && params.get('fit') === '1' ? { fit: true } : {}),
  };
  const card = document.createElement(tag);
  card.setConfig(config);
  card.hass = hass;
  column.appendChild(card);
  document.addEventListener('hass-more-info', e => console.info('hass-more-info', (e as CustomEvent<{ entityId: string }>).detail.entityId));

  if (params.get('ask') === '1') retryUntil(() => openFirstAsk(card, tag));

  if (params.get('editor') === '1') {
    const frame = document.createElement('ha-card');
    frame.style.padding = '16px';
    const editor = document.createElement(`${tag}-editor` as const);
    editor.setConfig(config);
    editor.hass = hass;
    editor.addEventListener('config-changed', e => {
      const next = (e as CustomEvent<{ config: Record<string, unknown> }>).detail.config;
      card.setConfig(next);
      editor.setConfig(next);
    });
    frame.appendChild(editor);
    column.appendChild(frame);
  }
}

/** Opens the confirmation of the first asking device / row the way a tap / click does. */
function openFirstAsk(card: HTMLElement, tag: string): boolean {
  if (tag === TAGS.modes) {
    const input = card.shadowRoot?.querySelector<HTMLInputElement>('.row:has(svg[data-kind="boiler"]) input[role="switch"]');
    input?.click();
    return !!input;
  }
  const c = card as unknown as {
    level?: { devices: Device[] } | null; liveStates?: Record<string, { state?: unknown } | undefined>; tap(d: Device): void;
  };
  const lights = ['ceiling_light', 'wall_light', 'virtual_switch'];
  const d = c.level?.devices.find(x => {
    const control = x.bindings?.control;
    const raw = control ? c.liveStates?.[control]?.state : undefined;
    return isBlocker(x) && !lights.includes(x.props.kind) && (raw === 'on' || raw === 'off');
  });
  if (d) c.tap(d);
  return !!d;
}

/** Runs `step` every 100 ms (up to 5 s) until it reports it opened something. */
function retryUntil(step: () => boolean): void {
  let left = 50;
  const timer = setInterval(() => { if (step() || --left <= 0) clearInterval(timer); }, 100);
}
