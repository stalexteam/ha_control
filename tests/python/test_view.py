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
power = importlib.import_module("ps_view_under_test.power")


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


# --- the power view (0.35.0): the saved schematic, its devices, the hub payload and the live subscription ---------


def _power_plan() -> dict:
    """A grid feeds an inverter that is NOT on the plan (a battery on its BAT port) which feeds a PC; a block refers to
    a device that is gone; a lamp and a rule are not part of the schematic."""
    inv = _device("inv", "none", name="Inverter", props={"kind": "equipment", "inverter": True},
                  bindings={"power_in": "sensor.inv_in", "power_out": "sensor.inv_out", "control": "switch.inv"})
    pc = _device("pc", "free", name="PC", props={"kind": "socket"},
                 bindings={"power": "sensor.pc", "control": "switch.pc", "state": "binary_sensor.pc"})
    lamp = _device("lamp", "free", name="Lamp", props={"kind": "ceiling_light"},
                   bindings={"control": "light.secret_lamp"})
    return {
        "id": "p1", "name": "Home", "schemaVersion": 2, "revision": 9,
        "levels": [
            {"id": "l1", "name": "Ground", "nodes": [{"id": "n1"}], "walls": [], "zones": [{"id": "z1"}],
             "devices": [pc, lamp]},
            {"id": "l2", "name": "Cellar", "devices": [inv]},
        ],
        "power": {
            "blocks": [
                {"id": "g", "kind": "grid", "power": "sensor.grid", "x": 0, "y": 0},
                {"id": "bi", "kind": "device", "deviceId": "inv", "x": 100, "y": 0},
                {"id": "bp", "kind": "device", "deviceId": "pc", "x": 200, "y": 0},
                {"id": "bx", "kind": "device", "deviceId": "gone", "x": 300, "y": 0},
                {"id": "bat", "kind": "battery", "power": "sensor.bat", "x": 100, "y": 100},
            ],
            "wires": [
                {"id": "w1", "from": {"block": "g", "port": "OUT"}, "to": {"block": "bi", "port": "IN"}},
                {"id": "w2", "from": {"block": "bi", "port": "OUT"}, "to": {"block": "bp", "port": "IN"}},
                {"id": "w3", "from": {"block": "bi", "port": "BAT"}, "to": {"block": "bat", "port": "BAT"}},
            ],
        },
        "rules": [{"id": "r1", "name": "SECRET-RULE", "zoneId": "z1", "inputs": [], "onTrue": [], "onFalse": []}],
    }


def _states(**values) -> dict:
    """entity -> (state, attributes) as the hub's lookup answers; `sensor__grid` stands for `sensor.grid`."""
    return {eid.replace("__", "."): (str(v), {}) for eid, v in values.items()}


def test_power_view_carries_the_schematic_and_its_devices_only():
    plan = _power_plan()
    v = view.power_view(plan)
    assert set(v) == {"id", "name", "revision", "power", "devices"}
    assert (v["id"], v["name"], v["revision"]) == ("p1", "Home", 9)
    assert v["power"] == plan["power"]
    # the devices of device blocks as stored, also the one not on the plan; not the lamp (in no block), not "gone"
    assert v["devices"] == [plan["levels"][0]["devices"][0], plan["levels"][1]["devices"][0]]
    text = json.dumps(v)
    for secret in ("SECRET", "light.secret_lamp", "Ground", "Cellar", "zones", "levels", "rules"):
        assert secret not in text, secret


def test_power_view_is_a_deep_copy():
    plan = _power_plan()
    before = copy.deepcopy(plan)
    v = view.power_view(plan)
    v["power"]["blocks"][0]["power"] = "sensor.other"
    v["power"]["wires"].pop()
    v["devices"][0]["props"]["kind"] = "x"
    v["devices"][1]["bindings"]["power_in"] = "sensor.other"
    assert plan == before


def test_power_view_of_a_plan_without_a_schematic():
    plan = _power_plan()
    del plan["power"]
    assert view.power_view(plan) == {"id": "p1", "name": "Home", "revision": 9, "power": None, "devices": []}
    plan["power"] = "junk"
    assert view.power_view(plan)["power"] is None
    assert view.power_view({"id": "p", "levels": []}) == {"id": "p", "name": "", "revision": 0, "power": None,
                                                          "devices": []}


def test_power_payload_is_the_panels_payload():
    """As the panel's powerPayload: the bound power roles only (not `state`), inverter and controllable; no entry for a
    device block whose device is gone; nothing for devices outside the schematic."""
    assert view.power_payload_devices(_power_plan()) == {
        "inv": {"power_in": "sensor.inv_in", "power_out": "sensor.inv_out", "control": "switch.inv",
                "inverter": True, "controllable": False},
        "pc": {"power": "sensor.pc", "control": "switch.pc", "inverter": False, "controllable": True},
    }
    plan = _power_plan()
    del plan["power"]
    assert view.power_payload_devices(plan) == {}


@pytest.mark.parametrize("props,inverter,controllable", [
    # equipment: by its flags (isInverter / isControllable read them as JavaScript's !!flag)
    ({"kind": "equipment"}, False, False),
    ({"kind": "equipment", "inverter": True, "controllable": True}, True, True),
    ({"kind": "equipment", "inverter": False, "controllable": False}, False, False),
    ({"kind": "equipment", "inverter": 1, "controllable": "yes"}, True, True),
    ({"kind": "equipment", "inverter": 0, "controllable": ""}, False, False),
    ({"kind": "equipment", "inverter": None, "controllable": float("nan")}, False, False),
    ({"kind": "equipment", "inverter": [], "controllable": {}}, True, True),
    # any other kind: never an inverter, always controllable (whatever its props say)
    ({"kind": "socket", "inverter": True, "controllable": False}, False, True),
    ({"kind": "ceiling_light"}, False, True),
    ({"kind": "wall_switch"}, False, True),
    ({}, False, True),
], ids=repr)
def test_power_payload_flags_per_kind(props, inverter, controllable):
    d = _device("d", "none", props=props, bindings={"power": "sensor.d", "power_in": "", "voltage": 5})
    plan = {"id": "p", "levels": [{"devices": [d]}],
            "power": {"blocks": [{"id": "b", "kind": "device", "deviceId": "d"}], "wires": []}}
    assert view.power_payload_devices(plan) == {"d": {"power": "sensor.d", "inverter": inverter,
                                                      "controllable": controllable}}


def test_a_flag_is_total_for_an_int_beyond_the_float_range():
    """math.isnan(10**400) raises OverflowError: a huge int is a set flag (JavaScript's !!), not an error."""
    assert view._flag(10**400) is True
    assert view._flag(-(10**400)) is True
    d = _device("d", "none", props={"kind": "equipment", "inverter": 10**400, "controllable": 10**400},
                bindings={"power": "sensor.d"})
    plan = {"id": "p", "levels": [{"devices": [d]}],
            "power": {"blocks": [{"id": "b", "kind": "device", "deviceId": "d"}], "wires": []}}
    assert view.power_payload_devices(plan) == {"d": {"power": "sensor.d", "inverter": True, "controllable": True}}


def test_power_payload_skips_junk_blocks():
    plan = _power_plan()
    plan["power"]["blocks"] += ["junk", {"id": "j", "kind": "device", "deviceId": {"x": 1}},
                                {"id": "k", "kind": "grid", "deviceId": "lamp"}]
    assert set(view.power_payload_devices(plan)) == {"inv", "pc"}
    assert [d["id"] for d in view.power_view(plan)["devices"]] == ["pc", "inv"]


def test_an_inverter_off_the_plan_is_evaluated_as_in_the_panel():
    """Review Focus 4 (server): its power_in / power_out are read, its BAT port exists (the battery wire is valid) and
    its loss is computed, exactly as for the panel's payload."""
    plan = _power_plan()
    states = _states(sensor__grid=500, sensor__inv_in=500, sensor__inv_out=400, sensor__bat=60, sensor__pc=400,
                     switch__inv="on", switch__pc="on")
    panel = {"inv": {"inverter": True, "controllable": False, "power_in": "sensor.inv_in",
                     "power_out": "sensor.inv_out", "control": "switch.inv"},
             "pc": {"inverter": False, "controllable": True, "power": "sensor.pc", "control": "switch.pc"}}
    frame = power.evaluate(plan["power"], view.power_payload_devices(plan), states.get, {})
    assert frame == power.evaluate(plan["power"], panel, states.get, {})
    assert frame["blocks"]["bi"] == {"power_in": 500.0, "power_out": 400.0, "switch": "on", "loss": 40.0}
    assert frame["wires"]["w3"] == {"power": 60.0, "state": "live"}
    assert frame["blocks"]["bx"]["missing"] is True


class Recorder:
    """The handler's side of a power view subscription: the events sent, and the hub's entities at every retrack."""

    def __init__(self, hub) -> None:
        self.hub = hub
        self.events: list[dict] = []
        self.tracks: list[set] = []

    def send(self, event: dict) -> None:
        self.events.append(event)

    def retrack(self) -> None:
        self.tracks.append(self.hub.entity_ids())


def _power_sub(store, plan_id="p1"):
    states = _states(sensor__grid=500, sensor__pc=120)
    hub = power.PowerHub(states.get)
    rec = Recorder(hub)
    unsub = view.subscribe_power_view(store, hub, plan_id, rec.send, rec.retrack)
    return hub, rec, unsub, states


PLAN_ENTITIES = {"sensor.grid", "sensor.inv_in", "sensor.inv_out", "switch.inv", "sensor.pc", "switch.pc", "sensor.bat"}


def test_power_view_subscription_sends_view_and_first_frame_together():
    plan = _power_plan()
    store = FakeStore({"p1": plan})
    hub, rec, _unsub, states = _power_sub(store)
    assert rec.events == [{"view": view.power_view(plan),
                           "frame": power.evaluate(plan["power"], view.power_payload_devices(plan), states.get, {})}]
    assert rec.events[0]["frame"]["wires"]["w1"]["power"] == 500.0
    assert hub.entity_ids() == PLAN_ENTITIES and rec.tracks == [PLAN_ENTITIES]
    assert len(store.listeners) == 1


def test_power_view_subscription_state_change_sends_a_frame_alone():
    store = FakeStore({"p1": _power_plan()})
    hub, rec, _unsub, states = _power_sub(store)
    states["sensor.pc"] = ("130", {})
    hub.handle_state("sensor.pc")
    assert len(rec.events) == 2 and set(rec.events[1]) == {"frame"}
    assert rec.events[1]["frame"]["blocks"]["bp"]["power"] == 130.0
    hub.handle_state("sensor.unrelated")
    assert len(rec.events) == 2 and len(rec.tracks) == 1  # frames do not retrack


def test_power_view_subscription_a_save_replaces_the_hub_subscription():
    """Review Focus 2: the old hub subscription is released, one event with the new view and its frame, retracked."""
    plan = _power_plan()
    store = FakeStore({"p1": plan})
    hub, rec, _unsub, states = _power_sub(store)
    saved = copy.deepcopy(plan)
    saved["revision"] = 10
    saved["power"] = {"blocks": [{"id": "g2", "kind": "grid", "power": "sensor.grid2"},
                                 {"id": "bp", "kind": "device", "deviceId": "pc"}],
                      "wires": [{"id": "w", "from": {"block": "g2", "port": "OUT"},
                                 "to": {"block": "bp", "port": "IN"}}]}
    store.plans["p1"] = saved
    states["sensor.grid2"] = ("700", {})
    store.fire("p1")
    assert len(rec.events) == 2 and set(rec.events[1]) == {"view", "frame"}
    assert rec.events[1]["view"] == view.power_view(saved) and rec.events[1]["view"]["revision"] == 10
    assert rec.events[1]["frame"]["wires"]["w"]["power"] == 700.0
    assert hub.entity_ids() == {"sensor.grid2", "sensor.pc", "switch.pc"}
    assert rec.tracks[-1] == {"sensor.grid2", "sensor.pc", "switch.pc"} and len(rec.tracks) == 2
    states["sensor.grid"] = ("900", {})
    hub.handle_state("sensor.grid")  # only the old schematic read it
    assert len(rec.events) == 2
    # a save of another plan does not concern a pinned subscription
    store.plans["p2"] = _power_plan()
    store.fire("p2")
    assert len(rec.events) == 2 and len(rec.tracks) == 2


def test_power_view_subscription_a_delete_gives_no_view():
    store = FakeStore({"p1": _power_plan()})
    hub, rec, _unsub, _states_ = _power_sub(store)
    del store.plans["p1"]
    store.fire("p1")
    assert rec.events[-1] == {"view": None, "frame": None}
    assert hub.entity_ids() == set() and rec.tracks[-1] == set()
    store.plans["p1"] = _power_plan()  # it appears again
    store.fire("p1")
    assert rec.events[-1]["view"]["id"] == "p1" and rec.events[-1]["frame"] is not None
    assert hub.entity_ids() == PLAN_ENTITIES


def test_power_view_subscription_without_a_schematic_holds_no_hub_subscription():
    plan = _power_plan()
    del plan["power"]
    store = FakeStore({"p1": plan})
    hub, rec, _unsub, _states_ = _power_sub(store)
    assert rec.events == [{"view": view.power_view(plan), "frame": None}]
    assert hub.entity_ids() == set() and rec.tracks == []  # nothing changed: no retrack


def test_power_view_subscription_follows_the_first_plan():
    store = FakeStore({})
    hub, rec, _unsub, _states_ = _power_sub(store, plan_id=None)
    assert rec.events == [{"view": None, "frame": None}]
    store.plans["a"] = {**_power_plan(), "id": "a"}
    store.fire("a")
    assert rec.events[-1]["view"]["id"] == "a" and rec.events[-1]["frame"] is not None
    plan_b = _power_plan()
    del plan_b["power"]
    store.plans = {"b": {**plan_b, "id": "b"}, **store.plans}
    store.fire("b")  # another plan is now the first one
    assert rec.events[-1] == {"view": view.power_view(store.plans["b"]), "frame": None}
    assert hub.entity_ids() == set() and rec.tracks[-1] == set()


def test_power_view_unsubscribe_releases_everything():
    """Review Focus 3: no hub subscription, no store listener, no tracked entity behind."""
    store = FakeStore({"p1": _power_plan()})
    hub, rec, unsub, states = _power_sub(store)
    unsub()
    assert store.listeners == [] and hub.entity_ids() == set() and rec.tracks[-1] == set()
    states["sensor.pc"] = ("130", {})
    hub.handle_state("sensor.pc")
    store.fire("p1")
    assert len(rec.events) == 1


def test_power_view_saves_of_the_same_schematic_keep_one_hub_subscription():
    """Every save replaces the hub subscription: one at any time, none after unsubscribe."""
    store = FakeStore({"p1": _power_plan()})
    hub, rec, unsub, _states_ = _power_sub(store)
    assert len(hub._subs) == 1
    for _ in range(3):
        store.fire("p1")
        assert len(hub._subs) == 1
    assert len(rec.events) == 4 and rec.tracks == [PLAN_ENTITIES] * 4
    unsub()
    assert len(hub._subs) == 0 and rec.tracks[-1] == set()


def test_power_view_a_save_that_fails_after_the_release_still_retracks():
    """The old hub subscription is released before the plan is read: a failure after it (here the store's get on the
    save) still retracks, and no hub subscription is left behind."""
    store = FakeStore({"p1": _power_plan()})
    real_get, gets = store.get, []

    def get(pid):
        gets.append(pid)
        if len(gets) > 1:
            raise RuntimeError("get failed")
        return real_get(pid)

    store.get = get
    hub, rec, _unsub, _states_ = _power_sub(store)
    assert rec.tracks == [PLAN_ENTITIES]
    with pytest.raises(RuntimeError):
        store.fire("p1")
    assert len(hub._subs) == 0 and hub.entity_ids() == set()
    assert rec.tracks == [PLAN_ENTITIES, set()]


def test_power_view_a_hub_subscribe_that_fails_on_a_save_still_retracks():
    store = FakeStore({"p1": _power_plan()})
    hub, rec, _unsub, _states_ = _power_sub(store)
    real_subscribe = hub.subscribe

    def subscribe(*args):
        raise RuntimeError("subscribe failed")

    hub.subscribe = subscribe
    with pytest.raises(RuntimeError):
        store.fire("p1")
    assert len(hub._subs) == 0 and rec.tracks == [PLAN_ENTITIES, set()]
    hub.subscribe = real_subscribe  # the next save subscribes again
    store.fire("p1")
    assert len(hub._subs) == 1 and rec.tracks[-1] == PLAN_ENTITIES


def test_power_view_a_first_event_that_fails_leaves_nothing_behind():
    store = FakeStore({"p1": _power_plan()})
    hub = power.PowerHub(_states(sensor__grid=500).get)
    tracks = []

    def boom(_event):
        raise RuntimeError("send failed")

    with pytest.raises(RuntimeError):
        view.subscribe_power_view(store, hub, "p1", boom, lambda: tracks.append(hub.entity_ids()))
    assert store.listeners == [] and hub.entity_ids() == set() and tracks[-1] == set()

    store.get = lambda pid: (_ for _ in ()).throw(RuntimeError("get failed"))
    with pytest.raises(RuntimeError):
        view.subscribe_power_view(store, hub, "p1", lambda _e: None, lambda: None)
    assert store.listeners == [] and hub.entity_ids() == set()


def _damaged_plans() -> dict:
    """Stored plans with a damaged part each; the schematic names the device `pc`, which is missing in every one."""
    power_ = {"blocks": [{"id": "b", "kind": "device", "deviceId": "pc"}], "wires": []}
    good = {"id": "pc", "props": {}, "bindings": {}}
    return {
        "levels a string": {"levels": "oops"},
        "levels a number": {"levels": 5},
        "levels missing": {},
        "level is a list": {"levels": [[good]]},
        "devices a dict": {"levels": [{"devices": {"pc": good}}]},
        "devices a number": {"levels": [{"devices": 7}]},
        "device a string": {"levels": [{"devices": ["pc"]}]},
        "device without id": {"levels": [{"devices": [{"props": {}}]}]},
        "device with a number id": {"levels": [{"devices": [{"id": 3}]}]},
    }, power_


def test_the_power_view_of_a_damaged_plan_never_raises_and_the_damaged_part_gives_no_device():
    plans, power_ = _damaged_plans()
    for name, damage in plans.items():
        plan = {"id": "p1", "name": "N", "revision": 1, "power": power_, **damage}
        assert view.power_view(plan)["devices"] == [], name
        assert view.power_payload_devices(plan) == {}, name


def test_a_damaged_level_does_not_hide_the_good_level_next_to_it():
    pc = {"id": "pc", "props": {}, "bindings": {"power": "sensor.pc_w"}}
    power_ = {"blocks": [{"id": "b", "kind": "device", "deviceId": "pc"}], "wires": []}
    for bad in ("oops", [pc], {"devices": 7}, {"devices": ["pc", {"id": 3}]}, None):
        plan = {"id": "p1", "power": power_, "levels": [bad, {"devices": [pc]}]}
        assert [d["id"] for d in view.power_view(plan)["devices"]] == ["pc"]
        assert view.power_payload_devices(plan)["pc"]["power"] == "sensor.pc_w"
