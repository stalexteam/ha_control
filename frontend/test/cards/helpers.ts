import { vi } from 'vitest';
import '../../src/cards/index';
import type { HassLike } from '../../src/api';
import type { PlanStudioPlanCard } from '../../src/cards/plan-card';
import type { PlanStudioModesCard } from '../../src/cards/modes-card';
import type { PlanStudioRulesCard } from '../../src/cards/rules-card';
import type { PlanStudioPowerCard } from '../../src/cards/power-card';
import type { ViewPlan, ViewSwitch } from '../../src/live/view-feed';
import type { ModeRule } from '../../src/live/rule-mode';
import { deviceDefaults, type Device, type DeviceKind, type DeviceProps, type Level } from '../../src/model/types';
import { rectRoomLevel } from '../fixtures';

declare const __PLAN_STUDIO_VERSION__: string;

export const VIEW = 'plan_studio/view/subscribe';
export const CONTAINERS = 'plan_studio/containers/subscribe';
export const RULES = 'plan_studio/rules/subscribe';
export const VIRTUAL = 'plan_studio/virtual/subscribe';
export const ENTITIES = 'subscribe_entities';
export const POWER_VIEW = 'plan_studio/view/power/subscribe';
export const NOT_READY = { code: 'unknown_command', message: 'Not ready' };

/** One subscription made through the card connection: its type, message, options, callback and unsubscribe spy. */
export interface CardSub { type: string; msg: Record<string, unknown>; opts: unknown; push(ev: unknown): void; unsub: ReturnType<typeof vi.fn> }

/**
 * A connection for the card: every subscription is recorded and resolves at once (or rejects with the failure set by
 * `failWith`); frames are pushed by the test. `sendMessagePromise` records the message and answers `answer(msg)`
 * (unknown command by default). HA's connection events are fired through `fire`.
 */
export function cardConnection(answer?: (msg: Record<string, unknown>) => Promise<unknown>) {
  const subs: CardSub[] = [];
  const sent: Record<string, unknown>[] = [];
  const failure: { err: unknown } = { err: undefined };
  const listeners = new Map<string, Set<() => void>>();
  const connection: HassLike['connection'] = {
    sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T> {
      sent.push(msg);
      return (answer ? answer(msg) : Promise.reject({ code: 'unknown_command', message: `Unknown command ${String(msg.type)}` })) as Promise<T>;
    },
    subscribeMessage<T>(cb: (msg: T) => void, msg: Record<string, unknown>, opts?: { resubscribe?: boolean }) {
      const unsub = vi.fn(() => Promise.resolve());
      subs.push({ type: String(msg.type), msg, opts, push: ev => cb(ev as T), unsub });
      return failure.err === undefined ? Promise.resolve(unsub) : Promise.reject(failure.err);
    },
    addEventListener(type, cb) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(cb);
    },
    removeEventListener(type, cb) { listeners.get(type)?.delete(cb); },
  };
  const of = (type: string) => subs.filter(s => s.type === type);
  return {
    connection, subs, sent, of,
    last: (type: string): CardSub => { const l = of(type); return l[l.length - 1]; },
    failWith: (err: unknown) => { failure.err = err; },
    fire: (type: 'ready' | 'disconnected') => { [...listeners.get(type) ?? []].forEach(cb => cb()); },
    /** The number of listeners per event type. */
    listening: () => Object.fromEntries([...listeners].map(([k, s]) => [k, s.size])),
  };
}

export const st = (state: string, last_changed = '2026-12-01T10:00:00Z', attributes: Record<string, unknown> = {}) =>
  ({ state, last_changed, attributes });

/** A free-placed device of `kind` at (x, y). */
export function dev(id: string, kind: DeviceKind, x: number, y: number, bindings?: Device['bindings'], props: Partial<DeviceProps> = {}): Device {
  return {
    id, name: id, invalid: false, placement: { mode: 'free', x, y, rotation: 0 },
    props: { ...deviceDefaults(kind, 'free'), ...props } as DeviceProps, ...(bindings ? { bindings } : {}),
  };
}

/** A 4000 x 3000 room with the devices. */
export const roomLevel = (devices: Device[], over: Partial<Level> = {}): Level => ({ ...rectRoomLevel(4000, 3000, 200), devices, ...over });

/**
 * A view of the levels; a rule given only with its mode part gets its id as the name, no zone, the kind of its mode
 * (else condition) and, with a mode, no device.
 */
export const viewPlan = (levels: Level[], rules: ModeRule[] = [], id = 'P1', switches: ViewSwitch[] = []): ViewPlan =>
  ({
    id, name: 'Home', revision: 3, levels, switches,
    rules: rules.map(r => ({
      name: r.id, zoneId: null, kind: r.motionLight ? 'motionLight' : r.boiler ? 'boiler' : 'condition',
      ...(r.motionLight || r.boiler ? { device: null } : {}), ...r,
    })),
  });

/** A view frame with the bundle's own version (no reload line) unless another is given. */
export const frame = (plan: ViewPlan | null, version: string = __PLAN_STUDIO_VERSION__) => ({ plan, version });

export const hassOf = (connection: HassLike['connection'], states: Record<string, unknown> = {}, darkMode = false): HassLike =>
  ({ connection, states, themes: { darkMode } });

/** Lets the subscription results (resolved promises) reach the feeds. */
export const flush = () => new Promise<void>(r => setTimeout(r, 0));

export async function mountCard(hass: HassLike | undefined, config: Record<string, unknown> = {}): Promise<PlanStudioPlanCard> {
  const el = document.createElement('plan-studio-plan-card');
  el.setConfig({ type: 'custom:plan-studio-plan-card', ...config });
  if (hass) el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

export async function mountRulesCard(hass: HassLike | undefined, config: Record<string, unknown> = {}): Promise<PlanStudioRulesCard> {
  const el = document.createElement('plan-studio-rules-card');
  el.setConfig({ type: 'custom:plan-studio-rules-card', ...config });
  if (hass) el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

export async function mountModesCard(hass: HassLike | undefined, config: Record<string, unknown> = {}): Promise<PlanStudioModesCard> {
  const el = document.createElement('plan-studio-modes-card');
  el.setConfig({ type: 'custom:plan-studio-modes-card', ...config });
  if (hass) el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

export async function mountPowerCard(hass: HassLike | undefined, config: Record<string, unknown> = {}): Promise<PlanStudioPowerCard> {
  const el = document.createElement('plan-studio-power-card');
  el.setConfig({ type: 'custom:plan-studio-power-card', ...config });
  if (hass) el.hass = hass;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

export const q = <T extends Element = Element>(el: HTMLElement, sel: string): T | null => el.shadowRoot!.querySelector<T>(sel);
export const qa = (el: HTMLElement, sel: string): Element[] => [...el.shadowRoot!.querySelectorAll(sel)];
/** The texts of the device's bubbles, in stack order. */
export const bubbles = (el: HTMLElement, id: string): string[] =>
  qa(el, `g.device-bubbles[data-id="${id}"] .bubble`).map(b => b.textContent?.trim() ?? '');
/** The card's message (loading, no plan, ...) or null while the plan is drawn. */
export const message = (el: HTMLElement): string | null => q(el, '.msg')?.textContent?.trim() ?? null;
/** The lines under the plan (feed error, reload notice). */
export const lines = (el: HTMLElement): string[] => qa(el, '.line').map(l => l.textContent?.trim() ?? '');
