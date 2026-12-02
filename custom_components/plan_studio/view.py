"""The read-only view of a saved plan that dashboard cards may read (pure, no Home Assistant needed).

A card is shown to every user, so it gets only what it draws: the geometry, the devices that are on the plan with their
bindings, and, for the mode bubbles, which light / boiler a rule controls. Power schematic, rule configuration, names of
rules and devices that are not on the plan never leave the server through this module.
"""

from __future__ import annotations

import copy
from collections.abc import Callable

LEVEL_KEYS = ("id", "name", "kind", "order", "nodes", "walls", "openings", "zones")


def _rule_view(rule: dict) -> dict | None:
    """What the mode bubbles need of a rule, or None for a rule without a mode (conditions, timers, leak ...)."""
    motion = rule.get("motionLight")
    boiler = rule.get("boiler")
    if isinstance(motion, dict):
        mode: dict = {"motionLight": {"light": motion.get("light"), "sensors": motion.get("sensors", [])}}
    elif isinstance(boiler, dict):
        mode = {"boiler": {"device": boiler.get("device")}}
    else:
        return None
    result: dict = {"id": rule.get("id")}
    if rule.get("enabled") is False:
        result["enabled"] = False
    result.update(mode)
    return result


def _level_view(level: dict) -> dict:
    out = {key: level[key] for key in LEVEL_KEYS if key in level}
    out["devices"] = [
        d for d in level.get("devices", []) if (d.get("placement") or {}).get("mode", "none") != "none"
    ]
    return out


def plan_view(plan: dict) -> dict:
    """The card view of one saved plan: {id, name, revision, levels, rules}. A deep copy."""
    view = {
        "id": plan.get("id"),
        "name": plan.get("name", ""),
        "revision": plan.get("revision", 0),
        "levels": [_level_view(level) for level in plan.get("levels", [])],
        "rules": [r for r in map(_rule_view, plan.get("rules") or []) if r is not None],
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
