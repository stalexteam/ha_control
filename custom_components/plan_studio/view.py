"""The read-only view of a saved plan that dashboard cards may read (pure, no Home Assistant needed).

A card is shown to every user, so it gets only what it draws: the geometry, the devices that are on the plan with their
bindings, for the mode bubbles and the modes card the rules with a mode (name, the light / boiler they control with its
name and entity, whether a button can leave auto), and the virtual switches (id, name). Power schematic, the rest of the
rule configuration, other rules and the other devices that are not on the plan never leave the server through this
module.
"""

from __future__ import annotations

import copy
from collections.abc import Callable

LEVEL_KEYS = ("id", "name", "kind", "order", "nodes", "walls", "openings", "zones")


def _device_view(devices: dict, device_id: object) -> dict | None:
    """{id, name, entity} of a device of the plan (on the plan or not), entity None when unbound; None when missing."""
    device = devices.get(device_id) if isinstance(device_id, str) else None
    if device is None:
        return None
    control = (device.get("bindings") or {}).get("control")
    return {"id": device_id, "name": device.get("name", ""),
            "entity": control if isinstance(control, str) and control else None}


def _rule_view(rule: dict, devices: dict) -> dict | None:
    """What the mode bubbles and the modes card need of a rule, or None for a rule without a mode (conditions, timers,
    leak ...). `button` only when a button can take the rule out of auto (as the engine: a Light motion control rule
    with buttons, a boiler with a button)."""
    motion = rule.get("motionLight")
    boiler = rule.get("boiler")
    if isinstance(motion, dict):
        mode: dict = {"motionLight": {"light": motion.get("light"), "sensors": motion.get("sensors", [])}}
        buttons = motion.get("buttons")
        button = isinstance(buttons, list) and any(isinstance(b, str) for b in buttons)
        device = motion.get("light")
    elif isinstance(boiler, dict):
        mode = {"boiler": {"device": boiler.get("device")}}
        button = isinstance(boiler.get("button"), str) and boiler["button"] != ""
        device = boiler.get("device")
    else:
        return None
    result: dict = {"id": rule.get("id"), "name": rule.get("name", "")}
    if rule.get("enabled") is False:
        result["enabled"] = False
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
        "rules": [r for r in (_rule_view(rule, devices) for rule in plan.get("rules") or []) if r is not None],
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
