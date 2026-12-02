"""The card view of a plan: what leaves the server for dashboard cards, and the subscription over the store."""

import copy
import importlib
import sys
import types

import pytest
from pathlib import Path

PKG = Path(__file__).resolve().parents[2] / "custom_components" / "plan_studio"


def _view_module():
    pkg = types.ModuleType("ps_view_under_test")
    pkg.__path__ = [str(PKG)]
    sys.modules["ps_view_under_test"] = pkg
    sys.modules.pop("ps_view_under_test.view", None)
    return importlib.import_module("ps_view_under_test.view")


view = _view_module()


def _device(did: str, mode: str, **extra) -> dict:
    return {"id": did, "name": did, "placement": {"mode": mode}, "props": {}, "bindings": {}, "invalid": False, **extra}


def _plan() -> dict:
    return {
        "id": "p1",
        "name": "Home",
        "schemaVersion": 2,
        "revision": 7,
        "levels": [
            {
                "id": "l1", "name": "Ground", "kind": "floor", "order": 0, "nodes": [{"id": "n1"}], "walls": [],
                "openings": [], "zones": [{"id": "z1"}], "secret": 1,
                "devices": [
                    _device("on_plan", "free", zoneBlacklist=["z1"]),
                    _device("on_wall", "wall"),
                    _device("off_plan", "none"),
                    _device("speaker", "none"),
                ],
            }
        ],
        "power": {"blocks": [{"id": "b1"}]},
        "rules": [
            {"id": "r1", "name": "Hall light", "enabled": False, "combine": "any", "motionLight": {
                "light": "on_plan", "sensors": ["s1"], "minOn": 5, "buttons": ["b"]}},
            {"id": "r2", "name": "Boiler", "boiler": {"device": "boil", "button": "b", "grid": {"limit": 1}}},
            {"id": "r3", "name": "Cond", "inputs": []},
            {"id": "r4", "name": "Leak", "leak": {"sensors": [], "valves": []}},
        ],
    }


def test_view_keeps_only_what_a_card_draws():
    v = view.plan_view(_plan())
    assert set(v) == {"id", "name", "revision", "levels", "rules", "switches"}
    assert (v["id"], v["name"], v["revision"]) == ("p1", "Home", 7)
    level = v["levels"][0]
    assert set(level) == {"id", "name", "kind", "order", "nodes", "walls", "openings", "zones", "devices"}
    assert [d["id"] for d in level["devices"]] == ["on_plan", "on_wall"]
    assert level["devices"][0]["zoneBlacklist"] == ["z1"]
    assert "power" not in v


def test_view_rules_carry_only_modes():
    rules = view.plan_view(_plan())["rules"]
    assert rules == [
        {"id": "r1", "name": "Hall light", "enabled": False, "button": True,
         "device": {"id": "on_plan", "name": "on_plan", "entity": None},
         "motionLight": {"light": "on_plan", "sensors": ["s1"]}},
        {"id": "r2", "name": "Boiler", "button": True, "device": None, "boiler": {"device": "boil"}},
    ]


def _modes_plan() -> dict:
    """Two levels; the boiler and a virtual switch are not on the plan; one light is unbound."""
    lamp = _device("lamp", "free", name="Lamp", bindings={"control": "light.k"})
    dark = _device("dark", "wall", name="Dark lamp")  # no control entity
    boil = _device("boil", "none", name="Boiler", props={"kind": "equipment"}, bindings={"control": "switch.relay"})
    sleep = _device("sleep", "none", name="Sleep", props={"kind": "virtual_switch"},
                    bindings={"control": "virtual.sleep"})
    away = _device("away", "free", name="Away", props={"kind": "virtual_switch"}, bindings={"control": "virtual.away"})
    return {
        "id": "p1", "name": "Home", "revision": 3,
        "levels": [
            {"id": "l1", "name": "Ground", "devices": [lamp, sleep, dark]},
            {"id": "l2", "name": "Cellar", "devices": [boil, away]},
        ],
        "rules": [
            {"id": "m1", "name": "Kitchen light", "motionLight": {"light": "lamp", "sensors": [], "buttons": ["b1"]}},
            {"id": "m2", "name": "Hall light", "motionLight": {"light": "dark", "sensors": ["s"], "buttons": []}},
            {"id": "m3", "name": "Gone light", "motionLight": {"light": "nope", "sensors": []}},
            {"id": "b1", "name": "Cost effective boiler", "boiler": {"device": "boil", "button": "b2"}},
            {"id": "b2", "name": "Always boiler", "boiler": {"device": "boil"}},
            {"id": "v1", "name": "Vent", "vent": {}},
        ],
    }


def test_view_mode_rules_name_their_device_and_button():
    """Review Focus 5 (server): a device not on the plan keeps its name and entity; an unbound one has no entity; a
    missing one is None. `button` only when the rule can leave auto."""
    rules = {r["id"]: r for r in view.plan_view(_modes_plan())["rules"]}
    assert list(rules) == ["m1", "m2", "m3", "b1", "b2"]
    assert rules["m1"] == {"id": "m1", "name": "Kitchen light", "button": True,
                           "device": {"id": "lamp", "name": "Lamp", "entity": "light.k"},
                           "motionLight": {"light": "lamp", "sensors": []}}
    assert rules["m2"] == {"id": "m2", "name": "Hall light",
                           "device": {"id": "dark", "name": "Dark lamp", "entity": None},
                           "motionLight": {"light": "dark", "sensors": ["s"]}}
    assert rules["m3"]["device"] is None and "button" not in rules["m3"]
    assert rules["b1"] == {"id": "b1", "name": "Cost effective boiler", "button": True,
                           "device": {"id": "boil", "name": "Boiler", "entity": "switch.relay"},
                           "boiler": {"device": "boil"}}
    assert rules["b2"] == {"id": "b2", "name": "Always boiler",
                           "device": {"id": "boil", "name": "Boiler", "entity": "switch.relay"},
                           "boiler": {"device": "boil"}}


def test_view_lists_the_virtual_switches_in_plan_order():
    v = view.plan_view(_modes_plan())
    assert v["switches"] == [{"id": "sleep", "name": "Sleep"}, {"id": "away", "name": "Away"}]
    # the levels still carry only the devices on the plan
    assert [d["id"] for d in v["levels"][0]["devices"]] == ["lamp", "dark"]
    assert [d["id"] for d in v["levels"][1]["devices"]] == ["away"]


def test_view_device_entries_are_copies():
    plan = _modes_plan()
    before = copy.deepcopy(plan)
    v = view.plan_view(plan)
    v["rules"][0]["device"]["name"] = "x"
    v["switches"][0]["name"] = "y"
    assert plan == before


def test_view_is_a_deep_copy():
    plan = _plan()
    before = copy.deepcopy(plan)
    v = view.plan_view(plan)
    v["levels"][0]["devices"][0]["props"]["x"] = 1
    v["levels"][0]["nodes"].append({"id": "n2"})
    v["rules"][0]["motionLight"]["sensors"].append("zz")
    assert plan == before


def test_view_of_a_bare_plan():
    v = view.plan_view({"id": "p", "name": "N", "levels": []})
    assert v == {"id": "p", "name": "N", "revision": 0, "levels": [], "rules": [], "switches": []}


def test_summaries():
    assert view.plan_summaries([_plan(), {"id": "p2", "name": "B", "levels": []}]) == [
        {"id": "p1", "name": "Home"}, {"id": "p2", "name": "B"}]


class FakeStore:
    def __init__(self, plans: dict) -> None:
        self.plans = plans
        self.listeners = []

    def list(self):
        return [{"id": k, "name": v["name"], "revision": 1} for k, v in self.plans.items()]

    def get(self, pid):
        return copy.deepcopy(self.plans.get(pid))

    def subscribe(self, cb):
        self.listeners.append(cb)
        return lambda: self.listeners.remove(cb)

    def fire(self, pid):
        for cb in list(self.listeners):
            cb(pid)


def _p(pid, name):
    return {"id": pid, "name": name, "levels": []}


def test_first_plan_subscription_follows_the_store():
    store = FakeStore({"a": _p("a", "A"), "b": _p("b", "B")})
    got = []
    unsub = view.subscribe_view(store, None, got.append)
    assert [g["id"] for g in got] == ["a"]
    del store.plans["a"]
    store.fire("a")
    assert got[-1]["id"] == "b"
    del store.plans["b"]
    store.fire("b")
    assert got[-1] is None
    store.plans["c"] = _p("c", "C")
    store.fire("c")
    assert got[-1]["id"] == "c"
    unsub()
    n = len(got)
    store.fire("c")
    assert len(got) == n and store.listeners == []


def test_pinned_subscription_only_for_its_plan():
    store = FakeStore({"a": _p("a", "A")})
    got = []
    view.subscribe_view(store, "b", got.append)
    assert got == [None]
    store.fire("a")
    assert got == [None]
    store.plans["b"] = _p("b", "B")
    store.fire("b")
    assert got[-1]["id"] == "b" and len(got) == 2


def test_a_first_frame_that_raises_leaves_no_listener_behind():
    store = FakeStore({"a": _p("a", "A")})

    def boom(_view):
        raise RuntimeError("send failed")

    with pytest.raises(RuntimeError):
        view.subscribe_view(store, None, boom)
    assert store.listeners == []

    store.get = lambda pid: (_ for _ in ()).throw(RuntimeError("get failed"))
    with pytest.raises(RuntimeError):
        view.subscribe_view(store, "a", lambda _v: None)
    assert store.listeners == []
