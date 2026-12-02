import type { HassLike } from '../api';
import type { Device, Id } from '../model/types';
import type { PowerFrame, PowerSchema } from '../model/power';
import { Subscription } from './subscription';

/**
 * What the Power card may read of a saved plan (the server's `view.power_view`): the saved schematic (null without
 * one) and the stored devices its device blocks refer to (also the ones not on the plan). No levels, no rules.
 */
export interface PowerView { id: Id; name: string; revision: number; power: PowerSchema | null; devices: Device[] }

/**
 * One `plan_studio/view/power/subscribe` event: the server's version and the view (first event and after every save /
 * delete; null = no such plan, or no plan at all) with its first frame, or a new frame alone (null = no schematic).
 */
interface PowerViewEvent { version: string; view?: PowerView | null; frame?: PowerFrame | null }

type Connection = HassLike['connection'];

/**
 * The live power schematic of a saved plan, from `plan_studio/view/power/subscribe` (open to every user; the server
 * evaluates only the saved schematic). The lifecycle is the shared Subscription's (see ViewFeed): `watch(planId)` with
 * a plan id, null for the first plan, undefined to stop; retries; `disconnected` forgets, `ready` subscribes again.
 * An event with a view replaces the view and the frame (no frame = null); an event without one replaces only the frame.
 */
export class PowerViewFeed {
  private current: PowerView | null = null;
  private currentFrame: PowerFrame | null = null;
  private version: string | null = null;
  private readonly sub: Subscription<PowerViewEvent>;

  constructor(host: { requestUpdate(): void }, connection: () => Connection | undefined) {
    this.sub = new Subscription<PowerViewEvent>(host, connection, {
      message: planId => ({ type: 'plan_studio/view/power/subscribe', ...(planId === null ? {} : { plan_id: planId }) }),
      event: ev => {
        if (ev.view !== undefined) {
          this.current = ev.view;
          this.currentFrame = ev.frame ?? null;
        } else if (ev.frame !== undefined) {
          this.currentFrame = ev.frame;
        }
        this.version = typeof ev.version === 'string' ? ev.version : null;
      },
      forget: () => {
        this.current = null;
        this.currentFrame = null;
        this.version = null;
      },
    });
  }

  /** The first event of the watched subscription has arrived. */
  get ready(): boolean { return this.sub.ready; }

  /** The latest view; null before the first event and when the plan does not exist. */
  get view(): PowerView | null { return this.current; }

  /** The latest frame of the view's schematic; null before it, without a schematic and while disconnected. */
  get frame(): PowerFrame | null { return this.currentFrame; }

  /** Why there is no view (no subscription support, or the subscription failed), else null. */
  get error(): string | null { return this.sub.error; }

  /** The server's Plan Studio version from the latest event; null before it. */
  get serverVersion(): string | null { return this.version; }

  watch(planId: string | null | undefined): void {
    this.sub.watch(planId);
  }
}
