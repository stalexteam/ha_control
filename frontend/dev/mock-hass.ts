import type { HassLike } from '../src/api';
import type { ContainerState } from '../src/live/container-feed';
import type { Plan } from '../src/model/types';
import type { PowerFrame } from '../src/model/power';
import type { RuleTrace } from '../src/live/rules-feed';
import type { ViewDevice, ViewPlan, ViewRule } from '../src/live/view-feed';
import type { PowerView } from '../src/live/power-view-feed';
import { DEMO_REGISTRY, DEMO_SERVICES, DEMO_STATES } from './demo-ha';

/** localStorage key holding { plans: { [id]: Plan } } — same shape as the HA Store data. */
export const STORAGE_KEY = 'plan_studio/plans';

type Stored = { plans: Record<string, Plan> };

function read(storage: Storage): Stored {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    const data = raw ? (JSON.parse(raw) as Stored) : null;
    return data && typeof data.plans === 'object' ? data : { plans: {} };
  } catch {
    return { plans: {} };
  }
}

function write(storage: Storage, data: Stored): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const fail = (code: string, message: string) => Promise.reject({ code, message });

/** The version this harness bundle was built with (Vite `define` of scripts/shot.mjs and vitest); '' without it. */
declare const __PLAN_STUDIO_VERSION__: string | undefined;
const BUNDLE_VERSION = typeof __PLAN_STUDIO_VERSION__ === 'string' ? __PLAN_STUDIO_VERSION__ : '';

/** The keys of the purpose-built rules (the server's `view.RULE_KINDS`); none of them = a condition rule. */
const RULE_KINDS = ['control', 'vent', 'boiler', 'leak', 'timed', 'outside', 'beurer', 'motionLight'] as const;

/**
 * The server's `view.plan_view` of a stored plan: devices on the plan only; every rule (name, zone, kind; a rule with a
 * mode adds the mode part, `button` when a button can leave auto and the controlled device looked up among all devices
 * with its control entity) and every virtual switch.
 */
function cardView(plan: Plan): ViewPlan {
  const every = plan.levels.flatMap(l => l.devices ?? []);
  const device = (id: string): ViewDevice | null => {
    const d = every.find(x => x.id === id);
    const control = d?.bindings?.control;
    return d ? { id: d.id, name: d.name, entity: typeof control === 'string' && control ? control : null } : null;
  };
  const rules: ViewRule[] = [];
  for (const r of plan.rules ?? []) {
    const base: ViewRule = {
      id: r.id, name: r.name, zoneId: r.zoneId, kind: RULE_KINDS.find(k => r[k] !== undefined) ?? 'condition',
      ...(r.enabled === false ? { enabled: false as const } : {}),
    };
    if (r.motionLight) {
      rules.push({ ...base, ...(r.motionLight.buttons.length ? { button: true as const } : {}),
        device: device(r.motionLight.light), motionLight: { light: r.motionLight.light, sensors: r.motionLight.sensors } });
    } else if (r.boiler) {
      rules.push({ ...base, ...(r.boiler.button ? { button: true as const } : {}),
        device: device(r.boiler.device), boiler: { device: r.boiler.device } });
    } else {
      rules.push(base);
    }
  }
  return structuredClone({
    id: plan.id, name: plan.name, revision: plan.revision, rules,
    switches: every.filter(d => d.props.kind === 'virtual_switch').map(d => ({ id: d.id, name: d.name })),
    levels: plan.levels.map(l => ({ ...l, devices: (l.devices ?? []).filter(d => d.placement.mode !== 'none') })),
  });
}

/**
 * The server's `view.power_view` of a stored plan: the saved schematic (null without one) and the stored devices its
 * device blocks refer to, on the plan or not.
 */
function powerCardView(plan: Plan): PowerView {
  const ids = new Set((plan.power?.blocks ?? []).flatMap(b => (b.kind === 'device' ? [b.deviceId] : [])));
  const devices = plan.levels.flatMap(l => l.devices ?? []).filter(d => ids.has(d.id));
  return structuredClone({ id: plan.id, name: plan.name, revision: plan.revision, power: plan.power ?? null, devices });
}

/** Every input container of a stored plan as error, not configured (the mock has no runtime). */
function notConfiguredStates(plan: Plan | undefined): Record<string, ContainerState> {
  const out: Record<string, ContainerState> = {};
  for (const d of plan?.levels.flatMap(l => l.devices ?? []) ?? []) { // stage-1 plans have no devices
    const p = d.props;
    if (p.kind === 'wall_switch' || p.kind === 'smart_button' || p.kind === 'valve') {
      out[d.id] = { kind: p.kind, status: 'error', reason: 'not_configured' };
    }
  }
  return out;
}

/**
 * HassLike backed by localStorage. Implements plan_studio/plans/{list,get,save,delete} with the
 * revision rules of the Python PlanRepo: a new plan needs expected_revision null and gets revision 1;
 * an existing plan needs expected_revision == current unless force; a missing plan with a non-null
 * expected_revision is a conflict even with force.
 * `plan_studio/containers/subscribe` answers once with a full snapshot: every container of the stored plan as error,
 * not configured. `plan_studio/rules/subscribe` answers once with a full snapshot of `rulesFrame` (none by default).
 * `plan_studio/virtual/subscribe` answers once with `virtualStates`. `plan_studio/power/subscribe` answers once with `powerFrame` (an empty frame by default), and
 * `plan_studio/power/set_position` resolves `{}`; `plan_studio/info` answers `serverVersion` and `plan_studio/readings/get` answers `readings` (unknown command without them). Other subscriptions are unknown.
 * Dashboard cards: `plan_studio/view/subscribe` answers once with the card view of the given (or the first) stored plan, null
 * when there is none, and the version `serverVersion` or else the bundle's own; `plan_studio/view/plans` lists the stored
 * plans; `plan_studio/view/power/subscribe` answers once with the power view of the given (or the first) stored plan
 * (null when there is none) and `powerFrame` (an empty frame by default; null without a schematic);
 * `plan_studio/device/command` and `plan_studio/rule/press` resolve `{}` (no state changes).
 * With `demo` it also has live states and answers the entity, device and area registry commands with a small
 * sample (dev harness); without it those commands are unknown, so tests bring their own HA data.
 */
export function createMockHass(
  opts: {
    darkMode?: boolean; storage?: Storage; /** Answer of `plan_studio/virtual/subscribe`: device id -> on / off (none by default). */ virtualStates?: Record<string, 'on' | 'off'>; demo?: boolean; powerFrame?: PowerFrame; rulesFrame?: Record<string, RuleTrace>;
    /** With `demo`: states replacing the sample's (a scene's live values). */
    states?: Record<string, unknown>;
    /** Answer of `plan_studio/info` (the reload notice shows when it differs from the bundle's version); absent: unknown command. */
    serverVersion?: string;
    /** Answer of `plan_studio/readings/get` for the asked entities at `now` (epoch ms); absent: unknown command. */
    readings?: (ids: string[], now: number) => Record<string, { last: number | null; period: number | null; count: number }>;
  } = {},
): HassLike {
  const storage = opts.storage ?? localStorage;
  return {
    themes: { darkMode: opts.darkMode ?? true },
    ...(opts.demo ? { states: { ...DEMO_STATES, ...opts.states }, services: DEMO_SERVICES } : {}),
    connection: {
      sendMessagePromise<T>(msg: Record<string, unknown>): Promise<T> {
        if (opts.demo && String(msg.type) in DEMO_REGISTRY) return Promise.resolve(structuredClone(DEMO_REGISTRY[String(msg.type)]) as T);
        const data = read(storage);
        switch (msg.type) {
          case 'plan_studio/plans/list':
            return Promise.resolve({
              plans: Object.values(data.plans).map(p => ({ id: p.id, name: p.name, revision: p.revision })),
            } as T);
          case 'plan_studio/plans/get': {
            const p = data.plans[msg.plan_id as string];
            return p ? Promise.resolve({ plan: structuredClone(p) } as T) : fail('not_found', 'Plan not found');
          }
          case 'plan_studio/plans/save': {
            const plan = msg.plan as Plan;
            const expected = msg.expected_revision as number | null;
            if (!plan || typeof plan.id !== 'string' || !plan.id || !Array.isArray(plan.levels)) {
              return fail('invalid_plan', 'invalid plan');
            }
            const cur = data.plans[plan.id];
            let revision: number;
            if (!cur) {
              if (expected !== null) return fail('revision_conflict', `plan ${plan.id} does not exist`);
              revision = 1;
            } else {
              if (!msg.force && expected !== cur.revision) {
                return fail('revision_conflict', `expected revision ${expected}, current ${cur.revision}`);
              }
              revision = cur.revision + 1;
            }
            data.plans[plan.id] = { ...structuredClone(plan), revision };
            write(storage, data);
            return Promise.resolve({ revision } as T);
          }
          case 'plan_studio/power/set_position':
            return Promise.resolve({} as T);
          case 'plan_studio/view/plans':
            return Promise.resolve({ plans: Object.values(data.plans).map(p => ({ id: p.id, name: p.name })) } as T);
          case 'plan_studio/device/command':
          case 'plan_studio/rule/press':
            return Promise.resolve({} as T);
          case 'plan_studio/info':
            return opts.serverVersion ? Promise.resolve({ version: opts.serverVersion } as T) : fail('unknown_command', 'Unknown command plan_studio/info');
          case 'plan_studio/readings/get':
            return opts.readings ? Promise.resolve({ readings: opts.readings(msg.entity_ids as string[], Date.now()) } as T)
              : fail('unknown_command', 'Unknown command plan_studio/readings/get');
          case 'plan_studio/plans/delete': {
            const id = msg.plan_id as string;
            const existed = id in data.plans;
            delete data.plans[id];
            write(storage, data);
            return Promise.resolve({ deleted: existed } as T);
          }
          default:
            return fail('unknown_command', `Unknown command ${String(msg.type)}`);
        }
      },
      subscribeMessage<T>(callback: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void>> {
        let first: unknown;
        if (msg.type === 'plan_studio/containers/subscribe') {
          first = { full: true, containers: notConfiguredStates(read(storage).plans[msg.plan_id as string]) };
        } else if (msg.type === 'plan_studio/power/subscribe') {
          first = structuredClone(opts.powerFrame ?? { wires: {}, blocks: {} });
        } else if (msg.type === 'plan_studio/rules/subscribe') {
          first = { full: true, rules: structuredClone(opts.rulesFrame ?? {}) };
        } else if (msg.type === 'plan_studio/virtual/subscribe') {
          first = { states: structuredClone(opts.virtualStates ?? {}) };
        } else if (msg.type === 'plan_studio/view/subscribe') {
          const plans = Object.values(read(storage).plans);
          const plan = typeof msg.plan_id === 'string' ? plans.find(p => p.id === msg.plan_id) : plans[0];
          first = { plan: plan ? cardView(plan) : null, version: opts.serverVersion ?? BUNDLE_VERSION };
        } else if (msg.type === 'plan_studio/view/power/subscribe') {
          const plans = Object.values(read(storage).plans);
          const plan = typeof msg.plan_id === 'string' ? plans.find(p => p.id === msg.plan_id) : plans[0];
          const view = plan ? powerCardView(plan) : null;
          first = {
            version: opts.serverVersion ?? BUNDLE_VERSION, view,
            frame: view?.power ? structuredClone(opts.powerFrame ?? { wires: {}, blocks: {} }) : null,
          };
        } else {
          return fail('unknown_command', `Unknown command ${String(msg.type)}`);
        }
        let open = true;
        const subscribed = Promise.resolve(() => { open = false; return Promise.resolve(); });
        // Like HA: the result first, then the first event.
        void subscribed.then(() => { if (open) callback(first as T); });
        return subscribed;
      },
    },
  };
}

/** Dev helper: bump the stored revision of every plan, as if another tab saved it. */
export function simulateForeignSave(storage: Storage = localStorage): void {
  const data = read(storage);
  for (const p of Object.values(data.plans)) p.revision += 1;
  write(storage, data);
}

/** Dev helper: drop all stored plans, as if deleted elsewhere. */
export function clearPlans(storage: Storage = localStorage): void {
  write(storage, { plans: {} });
}
