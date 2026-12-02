"""The read-only view of a saved plan that dashboard cards may read (pure, no Home Assistant needed).

A card is shown to every user, so it gets only what it draws: the geometry, the devices that are on the plan with their
bindings, every rule with its name, zone and kind (the rules card), for the mode bubbles and the modes card also the
mode part of a rule with a mode (the light / boiler it controls with its name and entity, whether a button can leave
auto), and the virtual switches (id, name). Power schematic, the rest of the rule configuration (inputs, actions,
announcement texts, gates, ...) and the other devices that are not on the plan never leave the server through this
module.
"""

from __future__ import annotations

import copy
from collections.abc import Callable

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


def subscribe_view(store, plan_id: str | None, send: Callable[[dict | None], None]) -> Callable[[], None]:
    """Call `send(view | None)` at once and after every save / delete that concerns the subscription; return the
    unsubscribe function. A given plan id follows that plan (None while it does not exist); without one the
    subscription follows the first plan of the store, which may appear, change or disappear."""

    def current() -> dict | None:
        pid = plan_id
        if pid is None:
            listed = store.list()
            if not listed:
                return None
            pid = listed[0]["id"]
        plan = store.get(pid)
        return plan_view(plan) if plan is not None else None

    def on_change(changed_id: str) -> None:
        # A save or delete of another plan can still change "the first plan", so the unpinned subscription always
        # re-evaluates; a pinned one only for its own plan.
        if plan_id is None or changed_id == plan_id:
            send(current())

    send(current())  # first: a frame that fails must leave no listener behind (the call is synchronous, no gap)
    return store.subscribe(on_change)
