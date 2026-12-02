import type { Id, Plan } from './model/types';

/** Events of HA's websocket connection: `ready` after every (re)connect, `disconnected` when the socket closes. */
export type ConnectionEvent = 'ready' | 'disconnected';

export interface HassLike {
  connection: {
    sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T>;
    /**
     * HA's subscription call: resolves to the unsubscribe function (it sends `unsubscribe_events`). With
     * `resubscribe: false` the library does not subscribe again by itself after a reconnect.
     */
    subscribeMessage?<T>(callback: (msg: T) => void, msg: Record<string, unknown>,
      options?: { resubscribe?: boolean }): Promise<() => Promise<void>>;
    addEventListener?(type: ConnectionEvent, cb: () => void): void;
    removeEventListener?(type: ConnectionEvent, cb: () => void): void;
  };
  themes?: { darkMode?: boolean };
  states?: Record<string, unknown>;
  /** Home Assistant's service registry: domain -> service name -> description (the phone's notify services). */
  services?: Record<string, Record<string, unknown>>;
}

export interface PlanSummary { id: Id; name: string; revision: number }

export class RevisionConflictError extends Error {
  constructor(message = 'Revision conflict') {
    super(message);
    this.name = 'RevisionConflictError';
  }
}

export async function listPlans(hass: HassLike): Promise<PlanSummary[]> {
  const res = await hass.connection.sendMessagePromise<{ plans: PlanSummary[] }>({
    type: 'plan_studio/plans/list',
  });
  return res.plans;
}

/** The server's Plan Studio version (manifest); an old server answers `unknown_command`. */
export async function fetchInfo(hass: Pick<HassLike, 'connection'>): Promise<{ version: string }> {
  return hass.connection.sendMessagePromise<{ version: string }>({ type: 'plan_studio/info' });
}

/** What the server knows of an entity's reports: epoch ms of the last one, the typical gap in ms (null while unknown) and how many were seen. */
export interface ReadingStats { last: number | null; period: number | null; count: number }

/** The statistics by entity id and the server time `now` (epoch ms, the clock of the report times; an older server leaves it out). */
export interface ReadingsAnswer { readings: Record<string, ReadingStats>; now?: number }

/** Report statistics of up to 200 entities; an entity without reports has `count: 0`. An old server answers `unknown_command`. */
export async function fetchReadings(conn: HassLike['connection'], entityIds: string[]): Promise<ReadingsAnswer> {
  return conn.sendMessagePromise<ReadingsAnswer>({ type: 'plan_studio/readings/get', entity_ids: entityIds });
}

export async function getPlan(hass: HassLike, id: Id): Promise<Plan> {
  const res = await hass.connection.sendMessagePromise<{ plan: Plan }>({
    type: 'plan_studio/plans/get',
    plan_id: id,
  });
  return res.plan;
}

/** Saves a plan; returns the new revision. Throws RevisionConflictError on conflict. */
export async function savePlan(
  hass: Pick<HassLike, 'connection'>,
  plan: Plan,
  expectedRevision: number | null,
  force = false,
): Promise<number> {
  try {
    const res = await hass.connection.sendMessagePromise<{ revision: number }>({
      type: 'plan_studio/plans/save',
      plan,
      expected_revision: expectedRevision,
      force,
    });
    return res.revision;
  } catch (err) {
    if (typeof err === 'object' && err !== null && (err as { code?: unknown }).code === 'revision_conflict') {
      throw new RevisionConflictError((err as { message?: string }).message);
    }
    throw err;
  }
}

/** The plans a dashboard card can show (every user may ask): id and name, in store order. */
export async function viewPlans(conn: HassLike['connection']): Promise<{ id: Id; name: string }[]> {
  const res = await conn.sendMessagePromise<{ plans: { id: Id; name: string }[] }>({ type: 'plan_studio/view/plans' });
  return res.plans;
}

/**
 * Switches a device of a saved plan as a person would (a dashboard card's tap): the server sends the call with the
 * user's context. Rejects with Home Assistant's error object `{ code, message }` (not_loaded, not_ready, not_found,
 * not_allowed, unauthorized, unavailable, failed).
 */
export async function deviceCommand(conn: HassLike['connection'], planId: Id, deviceId: Id, action: 'on' | 'off' | 'toggle'): Promise<void> {
  await conn.sendMessagePromise<Record<string, never>>({
    type: 'plan_studio/device/command', plan_id: planId, device_id: deviceId, do: action,
  });
}

/**
 * A screen press of a rule's mode button (every user may press): `auto` = the button's Auto action, `manual` = manual
 * keeping the device as it is. Rejects with Home Assistant's error object `{ code, message }` (not_loaded, not_found,
 * not_allowed, not_ready, unavailable, unauthorized).
 */
export async function rulePress(conn: HassLike['connection'], planId: Id, ruleId: Id, action: 'auto' | 'manual'): Promise<void> {
  await conn.sendMessagePromise<Record<string, never>>({
    type: 'plan_studio/rule/press', plan_id: planId, rule_id: ruleId, do: action,
  });
}

/** Deletes a stored plan (admin only on the server). */
export async function deletePlan(hass: HassLike, id: Id): Promise<void> {
  await hass.connection.sendMessagePromise<Record<string, never>>({
    type: 'plan_studio/plans/delete',
    plan_id: id,
  });
}
