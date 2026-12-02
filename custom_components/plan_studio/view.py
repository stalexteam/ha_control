"""The read-only view of a saved plan that dashboard cards may read (pure, no Home Assistant needed).

A card is shown to every user, so it gets only what it draws: the geometry, the devices that are on the plan with their
bindings, every rule with its name, zone and kind (the rules card), for the mode bubbles and the modes card also the
mode part of a rule with a mode (the light / boiler it controls with its name and entity, whether a button can leave
auto), and the virtual switches (id, name). The power card gets its own view: the saved power schematic and the devices
its device blocks refer to. The rest of the rule configuration (inputs, actions, announcement texts, gates, ...) and the
other devices that are not on the plan never leave the server through this module.
"""

from __future__ import annotations

import copy
import math
from collections.abc import Callable

from .power import device_bindings

LEVEL_KEYS = ("id", "name", "kind", "order", "nodes", "walls", "openings", "zones")

# The keys of the purpose-built rules, each its own kind; a rule with none of them is a condition rule.
RULE_KINDS = ("control", "vent", "boiler", "leak", "timed", "outside", "beurer", "motionLight")


def _rule_kind(rule: dict) -> str:
    return next((key for key in RULE_KINDS if isinstance(rule.get(key), dict)), "condition")


def _device_view(devices: dict, device_id: object) -> dict | None:
    """{id, name, entity} of a device of the plan (on the plan or not), entity None when unbound; None when missing."""
    device = devices.get(device_id) if isinstance(device_id, str) else None
    if device is None:
        return None
    control = (device.get("bindings") or {}).get("control")
    return {"id": device_id, "name": device.get("name", ""),
            "entity": control if isinstance(control, str) and control else None}


def _str_or_none(value: object) -> str | None:
    return value if isinstance(value, str) else None


def _rule_view(rule: dict, devices: dict) -> dict:
    """{id, name, zoneId, kind} of a rule (`zoneId` the stored id, also of a zone that no longer exists, else None),
    `enabled: False` only when disabled; a rule with a mode adds what the mode bubbles and the modes card need: the mode
    part, the device and `button` only when a button can take the rule out of auto (as the engine: a Light motion
    control rule with buttons, a boiler with a button)."""
    name = rule.get("name", "")
    result: dict = {"id": _str_or_none(rule.get("id")), "name": name if isinstance(name, str) else "",
                    "zoneId": _str_or_none(rule.get("zoneId")), "kind": _rule_kind(rule)}
    if rule.get("enabled") is False:
        result["enabled"] = False
    motion = rule.get("motionLight")
    boiler = rule.get("boiler")
    if isinstance(motion, dict):
        sensors = motion.get("sensors")
        mode: dict = {"motionLight": {"light": _str_or_none(motion.get("light")),
                                      "sensors": [x for x in sensors if isinstance(x, str)] if isinstance(sensors, list) else []}}
        buttons = motion.get("buttons")
        button = isinstance(buttons, list) and any(isinstance(b, str) for b in buttons)
        device = motion.get("light")
    elif isinstance(boiler, dict):
        mode = {"boiler": {"device": _str_or_none(boiler.get("device"))}}
        button = isinstance(boiler.get("button"), str) and boiler["button"] != ""
        device = boiler.get("device")
    else:
        return result
    if button:
        result["button"] = True
    result["device"] = _device_view(devices, device)
    result.update(mode)
    return result


def _level_view(level: dict) -> dict:
    out = {key: level[key] for key in LEVEL_KEYS if key in level}
    out["devices"] = [
        d for d in level.get("devices", []) if (d.get("placement") or {}).get("mode", "none") != "none"
    ]
    return out


def plan_view(plan: dict) -> dict:
    """The card view of one saved plan: {id, name, revision, levels, rules, switches}. A deep copy."""
    every = [d for level in plan.get("levels", []) for d in level.get("devices", [])]  # plan order, on the plan or not
    devices: dict = {}
    for d in every:
        devices.setdefault(d.get("id"), d)
    view = {
        "id": plan.get("id"),
        "name": plan.get("name", ""),
        "revision": plan.get("revision", 0),
        "levels": [_level_view(level) for level in plan.get("levels", [])],
        "rules": [_rule_view(rule, devices) for rule in plan.get("rules") or []],
        "switches": [{"id": d.get("id"), "name": d.get("name", "")} for d in every
                     if (d.get("props") or {}).get("kind") == "virtual_switch"],
    }
    return copy.deepcopy(view)


def plan_summaries(plans: list[dict]) -> list[dict]:
    """[{id, name}] of the plans, in the given order."""
    return [{"id": p.get("id"), "name": p.get("name", "")} for p in plans]


def _flag(value: object) -> bool:
    """A device flag as the panel reads it (JavaScript's `!!value`): false only for None, False, 0, NaN and ""."""
    if value is None or value is False or value == "":
        return False
    if isinstance(value, (int, float)):
        # isnan only for a float: an int beyond the float range would raise OverflowError
        return value != 0 and not (isinstance(value, float) and math.isnan(value))
    return True


def _power_devices(plan: dict) -> dict[str, dict]:
    """The stored devices a device block of the saved schematic refers to (on the plan or not), by id in plan order. A
    repeated device id counts as its last device, as in `power.device_bindings` and the panel's device map."""
    power = plan.get("power")
    blocks = power.get("blocks") if isinstance(power, dict) else None
    wanted = {b["deviceId"] for b in blocks if isinstance(b, dict) and b.get("kind") == "device"
              and isinstance(b.get("deviceId"), str)} if isinstance(blocks, list) else set()
    out: dict[str, dict] = {}
    levels = plan.get("levels")
    for level in levels if isinstance(levels, list) else []:
        devices = level.get("devices") if isinstance(level, dict) else None
        for d in devices if isinstance(devices, list) else []:
            if isinstance(d, dict) and isinstance(d.get("id"), str) and d["id"] in wanted:
                out[d["id"]] = d
    return out


def power_view(plan: dict) -> dict:
    """The power card view of one saved plan: {id, name, revision, power, devices}. `power` is the saved schematic
    (None without one), `devices` the stored devices its device blocks refer to, each as stored (also the ones not on
    the plan). No levels, no rules. A deep copy."""
    power = plan.get("power")
    view = {
        "id": plan.get("id"),
        "name": plan.get("name", ""),
        "revision": plan.get("revision", 0),
        "power": power if isinstance(power, dict) else None,
        "devices": list(_power_devices(plan).values()),
    }
    return copy.deepcopy(view)


def power_payload_devices(plan: dict) -> dict:
    """The `devices` the power hub evaluates the saved schematic with, as the panel's `powerPayload` builds them: for
    every device a device block refers to, its bound power roles (`power.device_bindings`), `inverter` (equipment with
    the flag) and `controllable` (equipment with the flag, every other kind always), as the panel's `isInverter` /
    `isControllable`. A device block whose device is gone gets no entry (the hub reports the block missing)."""
    roles = device_bindings(plan)
    out: dict = {}
    for did, device in _power_devices(plan).items():
        props = device.get("props")
        props = props if isinstance(props, dict) else {}
        equipment = props.get("kind") == "equipment"
        out[did] = {**roles.get(did, {}), "inverter": equipment and _flag(props.get("inverter")),
                    "controllable": not equipment or _flag(props.get("controllable"))}
    return out


def _followed_plan(store, plan_id: str | None) -> dict | None:
    """The plan a view subscription follows: the given one, else the first plan of the store; None while missing."""
    pid = plan_id
    if pid is None:
        listed = store.list()
        if not listed:
            return None
        pid = listed[0]["id"]
    return store.get(pid)


def subscribe_view(store, plan_id: str | None, send: Callable[[dict | None], None]) -> Callable[[], None]:
    """Call `send(view | None)` at once and after every save / delete that concerns the subscription; return the
    unsubscribe function. A given plan id follows that plan (None while it does not exist); without one the
    subscription follows the first plan of the store, which may appear, change or disappear."""

    def current() -> dict | None:
        plan = _followed_plan(store, plan_id)
        return plan_view(plan) if plan is not None else None

    def on_change(changed_id: str) -> None:
        # A save or delete of another plan can still change "the first plan", so the unpinned subscription always
        # re-evaluates; a pinned one only for its own plan.
        if plan_id is None or changed_id == plan_id:
            send(current())

    send(current())  # first: a frame that fails must leave no listener behind (the call is synchronous, no gap)
    return store.subscribe(on_change)


def subscribe_power_view(
    store, hub, plan_id: str | None, send: Callable[[dict], None], retrack: Callable[[], None]
) -> Callable[[], None]:
    """The live power view of a saved plan (the plan followed as by `subscribe_view`); return the unsubscribe function.

    `send({"view", "frame"})` at once and after every save / delete that concerns the subscription: `view` is the
    `power_view` (None while the plan does not exist), `frame` the hub's first full frame of the SAVED schematic (None
    without one). Between them every new frame goes out alone as `send({"frame"})`. The subscription owns one hub
    subscription (`hub.subscribe(plan_id, schema, devices, cb)`, a `power.PowerHub`), made anew at every such save /
    delete; `retrack()` follows every change of it. Unsubscribing releases the hub subscription and the store listener.
    """
    held: list[Callable[[], None]] = []  # the unsubscribe of the current hub subscription (at most one)

    def release() -> bool:
        """End the hub subscription; True when there was one."""
        if not held:
            return False
        held.pop()()
        return True

    def watch() -> dict:
        """Replace the hub subscription with one for the saved schematic of the followed plan; the event to send. The
        tracked entities follow whenever a hub subscription was released or added, also when building the new one
        fails (the failure is raised after the retrack)."""
        released = release()
        try:
            plan = _followed_plan(store, plan_id)
            event: dict = {"view": power_view(plan) if plan is not None else None, "frame": None}
            schema = plan.get("power") if plan is not None else None
            if isinstance(schema, dict):
                joining = [event]  # the hub sends its first frame inside `subscribe`: it joins the view in one event

                def on_frame(frame: dict) -> None:
                    if joining:
                        joining[0]["frame"] = frame
                    else:
                        send({"frame": frame})

                held.append(hub.subscribe(plan.get("id"), copy.deepcopy(schema), power_payload_devices(plan), on_frame))
                joining.clear()
            return event
        finally:
            if released or held:
                retrack()

    def on_change(changed_id: str) -> None:
        if plan_id is None or changed_id == plan_id:  # as subscribe_view
            send(watch())

    try:
        send(watch())
    except Exception:
        # a first event that fails leaves no hub subscription behind (and no listener: it is added after)
        if release():
            retrack()
        raise
    unlisten = store.subscribe(on_change)

    def unsubscribe() -> None:
        unlisten()
        if release():
            retrack()

    return unsubscribe
