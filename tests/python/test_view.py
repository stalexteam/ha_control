"""The card view of a plan: what leaves the server for dashboard cards, and the subscription over the store."""

import copy
import importlib
import json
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
            {"id": "r1", "name": "Hall light", "zoneId": "z1", "enabled": False, "combine": "any", "motionLight": {
                "light": "on_plan", "sensors": ["s1"], "minOn": 5, "buttons": ["b"]}},
            {"id": "r2", "name": "Boiler", "zoneId": None, "boiler": {"device": "boil", "button": "b", "grid": {"limit": 1}}},
            {"id": "r3", "name": "Cond", "zoneId": "gone", "inputs": []},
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


def test_view_lists_every_rule_with_kind_and_zone():
    """0.34.0: every rule in plan order; `zoneId` is the stored id (also of a zone that no longer exists) or None; the
    mode keys of a rule with a mode are unchanged."""
    rules = view.plan_view(_plan())["rules"]
    assert rules == [
        {"id": "r1", "name": "Hall light", "zoneId": "z1", "kind": "motionLight", "enabled": False, "button": True,
         "device": {"id": "on_plan", "name": "on_plan", "entity": None},
         "motionLight": {"light": "on_plan", "sensors": ["s1"]}},
        {"id": "r2", "name": "Boiler", "zoneId": None, "kind": "boiler", "button": True, "device": None,
         "boiler": {"device": "boil"}},
        {"id": "r3", "name": "Cond", "zoneId": "gone", "kind": "condition"},
        {"id": "r4", "name": "Leak", "zoneId": None, "kind": "leak"},
    ]


def test_view_rule_kind_is_the_rule_key_present():
    keys = ("control", "vent", "boiler", "leak", "timed", "outside", "beurer", "motionLight")
    plan = {"id": "p", "name": "N", "levels": [],
            "rules": [{"id": k, "name": k, "zoneId": None, k: {}} for k in keys] + [
                {"id": "c", "name": "c", "zoneId": None, "inputs": [], "onTrue": [], "onFalse": []}]}
    assert [(r["id"], r["kind"]) for r in view.plan_view(plan)["rules"]] == [(k, k) for k in keys] + [("c", "condition")]


def test_view_of_a_disabled_condition_rule_is_its_name_zone_and_kind_only():
    plan = {"id": "p", "name": "N", "levels": [], "rules": [
        {"id": "r", "name": "Night", "zoneId": "z", "enabled": False, "combine": "all", "inputs": [{"source": {"sun": True}}],
         "gate": {"source": {"device": "d"}}, "onDelay": 5, "offDelay": 60, "onTrue": [{"device": "d", "do": "on"}],
         "onFalse": [{"device": "d", "do": "off"}]}]}
    assert view.plan_view(plan)["rules"] == [{"id": "r", "name": "Night", "zoneId": "z", "kind": "condition", "enabled": False}]


def test_view_carries_no_rule_configuration():
    """Review Focus 1: a condition rule with a phone notification and a load control rule with an announcement keep their
    texts, titles, targets, inputs and actions on the server."""
    phone = _device("phone-dev", "none", name="Phone", props={"kind": "phone", "notify": "mobile_app_secret_phone"})
    speaker = _device("speaker-dev", "none", name="Speaker", props={"kind": "speaker"},
                      bindings={"player": "media_player.secret_player", "voice": "tts.secret_voice"})
    plan = {"id": "p", "name": "N", "levels": [{"id": "l", "name": "L", "devices": [phone, speaker]}], "rules": [
        {"id": "c", "name": "Go bathe", "zoneId": None, "combine": "any", "inputs": [{"source": {"device": "secret-input"}}],
         "onDelay": 0, "offDelay": 0,
         "onTrue": [{"device": "phone-dev", "do": "notify", "text": "SECRET-TEXT", "title": "SECRET-TITLE"}], "onFalse": []},
        {"id": "lc", "name": "Auto sound", "zoneId": "z", "combine": "any", "inputs": [], "onDelay": 0, "offDelay": 0,
         "onTrue": [], "onFalse": [], "gate": {"source": {"device": "secret-gate"}},
         "control": {"sources": [{"button": "secret-button"}], "on": [{"device": "speaker-dev", "do": "say", "text": "SECRET-SAY"}],
                     "off": [], "toggle": []}},
    ]}
    v = view.plan_view(plan)
    assert v["rules"] == [{"id": "c", "name": "Go bathe", "zoneId": None, "kind": "condition"},
                          {"id": "lc", "name": "Auto sound", "zoneId": "z", "kind": "control"}]
    text = json.dumps(v)
    for secret in ("SECRET", "secret", "phone-dev", "speaker-dev", "notify", "inputs", "onTrue", "gate"):
        assert secret not in text, secret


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
    assert list(rules) == ["m1", "m2", "m3", "b1", "b2", "v1"]
    mode = {"zoneId": None, "kind": "motionLight"}
    assert rules["m1"] == {"id": "m1", "name": "Kitchen light", **mode, "button": True,
                           "device": {"id": "lamp", "name": "Lamp", "entity": "light.k"},
                           "motionLight": {"light": "lamp", "sensors": []}}
    assert rules["m2"] == {"id": "m2", "name": "Hall light", **mode,
                           "device": {"id": "dark", "name": "Dark lamp", "entity": None},
                           "motionLight": {"light": "dark", "sensors": ["s"]}}
    assert rules["m3"]["device"] is None and "button" not in rules["m3"]
    assert rules["b1"] == {"id": "b1", "name": "Cost effective boiler", "zoneId": None, "kind": "boiler", "button": True,
                           "device": {"id": "boil", "name": "Boiler", "entity": "switch.relay"},
                           "boiler": {"device": "boil"}}
    assert rules["b2"] == {"id": "b2", "name": "Always boiler", "zoneId": None, "kind": "boiler",
                           "device": {"id": "boil", "name": "Boiler", "entity": "switch.relay"},
                           "boiler": {"device": "boil"}}
    # a rule without a mode carries no device and no button
    assert rules["v1"] == {"id": "v1", "name": "Vent", "zoneId": None, "kind": "vent"}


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


JUNK = {"leak": "SECRET-JUNK"}


def _junk_view(rule: dict) -> dict:
    return view.plan_view({"id": "p", "name": "P", "levels": [{"id": "l", "devices": []}], "rules": [rule]})


def test_rule_entries_are_type_safe():
    rule = {"id": JUNK, "name": ["SECRET-JUNK"], "zoneId": JUNK,
            "motionLight": {"light": JUNK, "sensors": ["s1", JUNK, ["SECRET-JUNK"], 5]}}
    v = _junk_view(rule)
    r = v["rules"][0]
    assert (r["id"], r["name"], r["zoneId"]) == (None, "", None)
    assert r["motionLight"] == {"light": None, "sensors": ["s1"]}
    assert "SECRET-JUNK" not in json.dumps(v)


def test_rule_sensors_not_a_list_and_boiler_device_junk():
    v = _junk_view({"id": "r", "motionLight": {"light": "d", "sensors": JUNK}})
    assert v["rules"][0]["motionLight"]["sensors"] == []
    v = _junk_view({"id": "r", "boiler": {"device": JUNK}})
    assert v["rules"][0]["boiler"] == {"device": None}
    assert "SECRET-JUNK" not in json.dumps(v)


def test_rule_with_two_kind_keys_leaks_no_configuration():
    v = _junk_view({"id": "r", "name": "n", "control": {"secret": "SECRET-JUNK"},
                    "motionLight": {"light": "d", "sensors": [], "secret": "SECRET-JUNK"}})
    assert "SECRET-JUNK" not in json.dumps(v)
