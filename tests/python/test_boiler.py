"""Tests for the Boiler rule in the pure rule engine (AppDaemon Feature_Boiler ported 1:1)."""

import copy

import pytest

from boiler import Boiler, settle_at
from readings import Readings
from rules import RuleEngine
from test_rules import World, dev, plan, rule

W = {"unit_of_measurement": "W"}
ON = ("switch", "turn_on", "switch.relay")
OFF = ("switch", "turn_off", "switch.relay")
GRID = {"block": "g", "limit": 3000, "nominal": 1400}
BOILER = dev("b", "equipment", "Boiler", controllable=True, control="switch.relay", power="sensor.bp")
BUTTON = dev("btn", "smart_button", "Button WC", action="sensor.act")
WALL = dev("ws", "wall_switch", "Wall", state="switch.relay")


def boiler_rule(grid=GRID, rid="r", device="b", button="btn", name="Boiler", **extra):
    b = {"device": device} if button is None else {"device": device, "button": button}  # None: no button (always auto)
    if grid is not None:
        b["grid"] = dict(grid)
    return rule(rid, [], name=name, boiler=b, **extra)


def boiler_plan(rules=None, devices=None, blocks=None, pid="p"):
    devices = devices if devices is not None else [BOILER, BUTTON, WALL]
    p = plan(devices, rules if rules is not None else [boiler_rule()], pid)
    p["power"] = {"blocks": blocks if blocks is not None else [{"id": "g", "kind": "grid", "power": "sensor.grid"}],
                  "wires": []}
    return p


class BWorld(World):
    """World with an on_modes recorder and own-context state changes."""

    def __init__(self, **states):
        base = {"switch__relay": "off", "sensor__bp": ("0", W), "sensor__grid": ("500", W)}
        base.update(states)
        super().__init__(**base)
        self.saved = []
        self.engine = RuleEngine(self.lookup, lambda: self.t, self.call, self.schedule,
                                 changed_at=self.changed.get, on_modes=lambda m: self.saved.append(copy.deepcopy(m)))

    def set(self, eid, state, attrs=None, own=False):
        if state is None:
            self.states.pop(eid, None)
        else:
            self.states[eid] = (state, attrs if attrs is not None else self.states.get(eid, (None, {}))[1])
        self.engine.handle_state(eid, own=own)

    def press(self, action, value=None, button="btn", pid="p"):
        intent = {"action": action} if value is None else {"action": action, "value": value}
        self.engine.on_intent(pid, button, intent)

    def b(self, rid="r"):
        return self.engine.snapshot("p")[rid]["boiler"]


class SWorld(BWorld):
    """BWorld whose engine reads report statistics: set() reports the new state with the time, same() repeats the
    current value without a state change (HA's state_reported: the engine is not told)."""

    def __init__(self, **states):
        super().__init__(**states)
        self.readings = Readings()
        self.engine = RuleEngine(self.lookup, lambda: self.t, self.call, self.schedule,
                                 changed_at=self.changed.get, on_modes=lambda m: self.saved.append(copy.deepcopy(m)),
                                 reports=lambda eid: (self.readings.last(eid), self.readings.period(eid)))

    def set(self, eid, state, attrs=None, own=False):
        self.readings.report(eid, state, self.t)
        super().set(eid, state, attrs, own)

    def same(self, eid):
        self.readings.report(eid, self.states[eid][0], self.t)

    def history(self, *eids, every=5.0, n=4):
        """n earlier reports of the current values, `every` s apart, the latest `every` s ago: the period is known."""
        for k in range(n, 0, -1):
            for eid in eids:
                self.readings.report(eid, self.states[eid][0], self.t - k * every)


def loaded(rules=None, modes=None, world=BWorld, **states):
    w = world(**states)
    w.engine.load_plans([boiler_plan(rules)], boot=False, modes=modes)
    return w


def heating(world=BWorld, **states):
    """Auto with the relay on and the boiler drawing 1380 W, past the 60 s grace."""
    w = loaded(world=world, **states)
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    w.set("sensor.bp", "1380", W)
    w.set("sensor.grid", "1900", W)
    w.advance(w.t + 60)
    assert w.b()["phase"] == "heating" and "until" not in w.b()
    w.calls.clear()
    return w


# --- manual default, trace ------------------------------------------------------

def test_manual_by_default_sends_nothing_and_traces_the_readings():
    w = loaded()
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [] and t["status"] == "ok" and t["verdict"] is False
    assert t["inputs"] == [] and "last" not in t
    assert t["boiler"] == {"mode": "manual", "phase": None, "grid": 500.0, "boilerW": 0.0, "headroom": 1900.0,
                           "relay": "off"}


def test_entity_ids_cover_relay_boiler_power_and_grid():
    w = loaded()
    assert {"switch.relay", "sensor.bp", "sensor.grid"} <= w.engine.entity_ids()


def test_without_grid_there_is_no_grid_or_headroom():
    w = loaded([boiler_rule(grid=None)], sensor__grid="unavailable")
    assert w.b()["grid"] is None and w.b()["headroom"] is None
    w.press("auto")
    assert w.calls == [ON] and w.b()["phase"] == "heating"


# --- auto steps -----------------------------------------------------------------

def test_auto_switches_on_and_waits_60_s_before_concluding():
    w = loaded()
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["verdict"] is True
    assert t["boiler"]["mode"] == "auto" and t["boiler"]["phase"] == "heating" and t["boiler"]["until"] == 1060000
    assert t["last"]["action"] == "on" and t["last"]["target"] == "Boiler" and t["last"]["at"] == 1000000
    w.set("switch.relay", "on", own=True)
    w.advance(1059)  # power still 0 inside the grace: not done
    assert w.calls == [ON] and w.b()["mode"] == "auto"
    w.advance(1060)  # grace over, power 0: heating done
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON, OFF] and t["verdict"] is False
    assert t["boiler"]["mode"] == "manual" and t["boiler"]["phase"] == "done" and "until" not in t["boiler"]
    assert t["last"]["action"] == "off" and t["last"]["reason"] == "heating done"


def test_heating_done_after_30_min_sends_nothing_more():
    """Review focus 3."""
    w = heating()
    w.advance(w.t + 1800)
    w.set("sensor.grid", "520", W)
    assert w.calls == []
    w.set("sensor.bp", "0", W)
    w.set("sensor.grid", "500", W)
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and w.b()["phase"] == "done"
    w.set("switch.relay", "off", own=True)
    for v in ("600", "4000", "unavailable", "500"):
        w.set("sensor.grid", v, W)
    w.advance(w.t + 3600)
    assert w.calls == [OFF] and w.b()["mode"] == "manual"


def test_unknown_boiler_power_keeps_heating():
    w = heating()
    w.set("sensor.grid", "1500", W)  # 1500 + 1400 - 0 stays under the limit with the boiler counted 0
    w.set("sensor.bp", "unavailable")
    w.advance(w.t + 600)
    assert w.calls == [] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating" and w.b()["boilerW"] is None


def test_blackout_turns_off_keeps_auto_and_resumes_15_s_after_the_grid_returns():
    """Review focus 1."""
    w = heating()
    w.set("sensor.grid", "unavailable")
    assert w.calls == [OFF] and w.b()["mode"] == "auto" and w.b()["phase"] == "blackout" and w.b()["grid"] is None
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "blackout"
    w.set("switch.relay", "off", own=True)
    w.set("sensor.bp", "0", W)
    assert w.calls == [OFF] and w.b()["mode"] == "auto"
    w.advance(w.t + 600)
    w.set("sensor.grid", "500", W)
    t0 = w.t
    assert w.calls == [OFF] and w.b()["phase"] == "waiting" and w.b()["until"] == int((t0 + 15) * 1000)
    w.advance(t0 + 14.9)
    assert w.calls == [OFF]
    w.advance(t0 + 15)
    assert w.calls == [OFF, ON] and w.b()["phase"] == "heating"


def test_power_limit_turns_off_and_back_on_15_s_after_it_clears_without_flapping():
    """Review focus 2."""
    w = heating()
    w.set("sensor.grid", "1950", W)  # 1950 + 1400 - 1380 = 1970
    assert w.calls == [] and w.b()["headroom"] == 1970.0
    w.set("sensor.grid", "4200", W)  # kettle: 4220 > 3000
    assert w.calls == [OFF] and w.b()["phase"] == "limit" and w.b()["mode"] == "auto"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"
    w.set("switch.relay", "off", own=True)
    w.set("sensor.bp", "0", W)
    w.set("sensor.grid", "2820", W)  # 4220 still over
    w.advance(w.t + 120)
    w.set("sensor.grid", "800", W)  # kettle off
    t0 = w.t
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t0 + 15) * 1000)
    w.advance(t0 + 5)
    w.set("sensor.grid", "2700", W)  # 4100: over again inside the wait
    w.advance(t0 + 10)
    w.set("sensor.grid", "800", W)
    w.advance(t0 + 24.9)
    assert w.calls == [OFF]
    w.advance(t0 + 25)
    assert w.calls == [OFF, ON]


def test_limit_counts_unknown_boiler_power_as_zero_while_the_relay_is_known_off():
    w = loaded(sensor__bp="unavailable", sensor__grid=("1700", W))  # relay off: no draw; 1700 + 1400 = 3100
    w.press("auto")
    assert w.calls == [] and w.b()["phase"] == "limit" and w.b()["headroom"] == 3100.0


def test_limit_exactly_at_the_limit_is_allowed():
    w = loaded(sensor__grid=("1600", W))  # 1600 + 1400 - 0 = 3000, not over
    w.press("auto")
    assert w.calls == [ON]


@pytest.mark.parametrize("state,attrs,watts", [
    ("0.8", {"unit_of_measurement": "kW"}, 800.0), ("0.0005", {"unit_of_measurement": "MW"}, 500.0),
    ("500000", {"unit_of_measurement": "mW"}, 500.0), ("500", W, 500.0),
    ("500", {"unit_of_measurement": "kWh"}, None), ("500", {}, 500.0), ("abc", W, None), ("nan", W, None),
    ("unknown", W, None),
])
def test_power_units(state, attrs, watts):
    w = loaded(sensor__grid=(state, attrs))
    assert w.b()["grid"] == watts
    w.press("auto")
    assert w.b()["phase"] == ("blackout" if watts is None else "heating")


def test_grid_entity_missing_is_a_blackout():
    w = loaded()
    w.states.pop("sensor.grid")
    w.press("auto")
    assert w.b()["phase"] == "blackout" and w.calls == []  # the relay is off already


def test_relay_already_on_when_auto_starts_gets_the_60_s_grace():
    w = loaded(switch__relay="on")
    w.press("auto")
    assert w.calls == [] and w.b()["phase"] == "heating" and w.b()["until"] == 1060000
    w.advance(1060)
    assert w.calls == [OFF] and w.b()["phase"] == "done"


def test_auto_within_15_s_of_a_manual_off_waits():
    w = loaded(switch__relay="on")
    w.press("toggle")
    assert w.calls == [OFF]
    w.set("switch.relay", "off", own=True)
    w.advance(1010)
    w.press("auto")
    assert w.calls == [OFF] and w.b()["phase"] == "waiting" and w.b()["until"] == 1015000
    w.advance(1015)
    assert w.calls == [OFF, ON]


def test_auto_press_while_auto_keeps_the_timers():
    w = loaded()
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    w.advance(1030)
    w.press("auto")
    assert w.b()["until"] == 1060000 and w.calls == [ON]


def test_no_duplicate_on_before_the_relay_reports():
    w = loaded()
    w.press("auto")
    w.set("sensor.grid", "510", W)
    w.set("sensor.grid", "520", W)
    assert w.calls == [ON]


def test_manual_cancels_the_timer():
    w = loaded()
    w.press("auto")
    assert w.pending()
    w.press("set", "off")
    assert not w.pending()
    w.advance(5000)
    assert w.b()["mode"] == "manual"


# --- button -----------------------------------------------------------------------

@pytest.mark.parametrize("relay,call", [("off", ON), ("on", OFF), ("unavailable", ON), ("unknown", ON)])
def test_toggle_is_manual_and_switches_to_the_opposite(relay, call):
    w = loaded(switch__relay=relay)
    w.press("toggle")
    assert w.calls == [call] and w.b()["mode"] == "manual"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "button toggle"


def test_toggle_while_auto_goes_manual():
    w = heating()
    w.press("toggle")
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and w.b()["phase"] is None
    assert w.engine.snapshot("p")["r"]["verdict"] is False


@pytest.mark.parametrize("relay,value,calls", [
    ("on", "on", []), ("off", "off", []), ("off", "on", [ON]), ("on", "off", [OFF]),
])
def test_set_is_manual_and_sends_only_a_change(relay, value, calls):
    w = loaded(switch__relay=relay)
    w.press("auto")
    w.calls.clear()
    w.press("set", value)
    assert w.calls == calls and w.b()["mode"] == "manual"


@pytest.mark.parametrize("intent", [{"status": "ok"}, {"action": "press"}, {"action": "set", "value": "x"}, {}])
def test_other_events_are_ignored(intent):
    w = loaded()
    w.engine.on_intent("p", "btn", intent)
    assert w.calls == [] and w.b()["mode"] == "manual"


def test_intents_of_another_container_or_plan_are_ignored():
    w = loaded()
    w.press("auto", button="ws")
    w.press("auto", pid="other")
    assert w.calls == [] and w.b()["mode"] == "manual"


# --- external change ----------------------------------------------------------------

def test_relay_switched_in_the_ui_while_auto_goes_manual_and_is_not_switched_back():
    """Review focus 4."""
    w = heating()
    w.set("switch.relay", "off")  # not own: a human
    assert w.calls == [] and w.b()["mode"] == "manual"
    w.set("sensor.bp", "0", W)
    w.set("sensor.grid", "400", W)
    w.advance(w.t + 3600)
    assert w.calls == []


def test_own_relay_changes_do_not_change_the_mode():
    w = heating()
    w.set("sensor.grid", "unavailable")
    w.set("switch.relay", "off", own=True)
    assert w.b()["mode"] == "auto"


def test_relay_back_from_unavailable_is_not_a_human_and_is_switched_on_again():
    w = heating()
    w.set("switch.relay", "unavailable")
    w.set("sensor.grid", "520", W)  # the boiler lost power with the relay: the grid meter reports it (B2)
    w.set("switch.relay", "off")  # the relay lost power: not a take-over
    assert w.b()["mode"] == "auto" and w.calls == [ON]


def test_external_change_in_manual_sends_nothing():
    w = loaded()
    w.set("switch.relay", "on")
    w.set("switch.relay", "off")
    assert w.calls == [] and w.b()["mode"] == "manual"


def test_wall_switch_over_the_relay_set_from_a_toggle_is_manual_without_a_call():
    w = loaded([boiler_rule(button="ws")], switch__relay="on")
    w.press("auto", button="ws")
    w.states["switch.relay"] = ("off", {})  # the physical toggle
    w.press("set", "off", button="ws")  # the runtime delivers the intent first
    w.engine.handle_state("switch.relay", own=False)
    assert w.calls == [] and w.b()["mode"] == "manual"


def wall_button_heating_off(**states):
    """A boiler whose button is a wall switch over the relay; the relay seen on, grid 2110, boiler 1529, manual."""
    w = loaded([boiler_rule(button="ws")], sensor__bp=("1529", W), sensor__grid=("2110", W), **states)
    w.set("switch.relay", "on")  # seen on (manual: not a take-over)
    w.advance(1100)  # long after that switch
    assert w.b()["mode"] == "manual" and w.calls == []
    return w


def test_wall_switch_button_toggle_starts_the_settle_time():
    """Fix round 1: the runtime delivers the wall switch's intent before the relay's state change."""
    w = wall_button_heating_off()
    w.states["switch.relay"] = ("off", {})  # the hand switches it off
    w.press("set", "off", button="ws")
    w.engine.handle_state("switch.relay", own=False)
    w.advance(1101)
    w.states["switch.relay"] = ("on", {})  # 1 s later on again: the double toggle
    w.press("auto", button="ws")
    w.engine.handle_state("switch.relay", own=False)
    assert w.b()["mode"] == "auto" and w.calls == []
    w.set("sensor.bp", "0", W)  # 2110 + 1400 - 0 = 3510 with a stale grid meter
    assert w.calls == [] and w.b()["phase"] == "heating"
    w.advance(1105)
    w.set("sensor.bp", "1440", W)
    w.set("sensor.grid", "5000", W)  # a real overload: 4960 > 3000
    w.advance(1110.9)
    assert w.calls == []
    w.advance(1111)
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"


def test_wall_switch_button_toggled_from_no_data_starts_no_settle_time():
    w = wall_button_heating_off()
    w.set("switch.relay", "unavailable")
    w.states["switch.relay"] = ("on", {})  # back from no data with the toggle
    w.press("auto", button="ws")
    w.engine.handle_state("switch.relay", own=False)
    assert w.b()["mode"] == "auto" and w.calls == []
    w.set("sensor.bp", "0", W)  # 3510: judged at once
    assert w.calls == [OFF] and w.b()["phase"] == "limit"


def test_wall_switch_double_toggle_auto_is_not_undone_by_its_own_change():
    w = loaded([boiler_rule(button="ws")], switch__relay="on")
    w.states["switch.relay"] = ("off", {})
    w.engine.handle_state("switch.relay", own=False)
    w.states["switch.relay"] = ("on", {})
    w.press("auto", button="ws")  # second toggle inside the window: auto
    w.engine.handle_state("switch.relay", own=False)
    assert w.b()["mode"] == "auto" and w.calls == []


def test_handle_state_keeps_the_old_signature():
    w = heating()
    w.states["switch.relay"] = ("off", {})
    w.engine.handle_state("switch.relay")  # existing callers: not own
    assert w.b()["mode"] == "manual"


# --- waiting for the target -----------------------------------------------------------

def test_unavailable_relay_waits_and_is_sent_again_when_it_returns():
    w = loaded(switch__relay="unavailable")
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["status"] == "error" and t["reason"] == "target unavailable"
    assert t["last"]["error"] == "waiting for target"
    w.set("sensor.grid", "510", W)
    assert w.calls == [ON]
    w.t = 1005.0
    w.set("switch.relay", "off")
    assert w.calls == [ON, ON] and w.b()["mode"] == "auto"
    w.set("switch.relay", "on", own=True)
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "ok" and "error" not in t["last"]


def test_a_button_set_while_unavailable_is_sent_when_the_relay_returns():
    w = loaded(switch__relay="unavailable")
    w.press("set", "on")
    assert w.calls == [ON]
    w.set("switch.relay", "off")
    assert w.calls == [ON, ON] and w.b()["mode"] == "manual"


def test_a_failing_call_is_service_failed():
    w = loaded()
    w.fail.add("switch.relay")
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "error" and t["reason"] == "service failed"
    w.set("sensor.grid", "510", W)
    assert w.calls == [ON]  # not sent again on every reading


def test_a_late_failure_marks_the_latest_send():
    w = loaded()
    w.press("auto")
    w.on_error("boom")
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "error" and t["reason"] == "service failed"


# --- persistence --------------------------------------------------------------------

def test_modes_export_and_on_modes_on_every_change():
    w = loaded()
    assert w.engine.modes() == {"p": {"r": "manual"}}
    w.press("auto")
    assert w.saved[-1] == {"p": {"r": "auto"}}
    n = len(w.saved)
    w.set("sensor.grid", "520", W)
    assert len(w.saved) == n  # no mode change: nothing saved
    w.press("toggle")
    assert w.saved[-1] == {"p": {"r": "manual"}}


def test_on_modes_after_heating_done_and_external_change():
    w = heating()
    w.set("switch.relay", "off")
    assert w.saved[-1] == {"p": {"r": "manual"}}


def test_restored_auto_is_evaluated_once_ha_has_started():
    """Review focus 5: a stored auto waits for the end of the boot phase, then is evaluated once."""
    w = BWorld(switch__relay="on", sensor__grid="unavailable")
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.set("sensor.grid", "unknown")
    assert w.calls == [] and w.b()["mode"] == "auto" and w.b()["phase"] is None
    assert w.engine.snapshot("p")["r"]["verdict"] is True
    assert w.saved == []  # the stored modes are already current
    w.engine.started()
    assert w.calls == [OFF] and w.b()["phase"] == "blackout"
    w.engine.started()  # once
    assert w.calls == [OFF]
    w.set("switch.relay", "off", own=True)
    w.advance(w.t + 10)  # the readings settle after the relay change (0.23.1): the blackout holds until then
    w.set("sensor.grid", "500", W)
    assert w.b()["phase"] == "waiting"
    w.advance(w.t + 15)
    assert w.calls == [OFF, ON]


def test_restored_auto_with_the_relay_on_gets_the_grace():
    w = loaded(modes={"p": {"r": "auto"}}, switch__relay="on")
    assert w.calls == [] and w.b()["phase"] == "heating" and w.b()["until"] == 1060000


def test_restored_auto_with_an_unknown_relay_switches_it_on():
    w = loaded(modes={"p": {"r": "auto"}}, switch__relay="unknown")
    assert w.calls == [ON] and w.b()["mode"] == "auto"


def test_restore_prunes_deleted_rules_and_fills_missing_ones():
    w = loaded(modes={"p": {"r": "auto", "gone": "auto"}, "old": {"x": "manual"}})
    assert w.saved == [{"p": {"r": "auto"}}]
    w2 = loaded(modes={})
    assert w2.saved == [{"p": {"r": "manual"}}]


def test_junk_stored_mode_is_manual():
    w = loaded(modes={"p": {"r": "turbo"}})
    assert w.b()["mode"] == "manual" and w.calls == []


def test_unchanged_save_keeps_state_and_timers():
    w = loaded()
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    w.advance(1030)
    w.engine.load_plans([boiler_plan()])
    assert w.b()["mode"] == "auto" and w.b()["until"] == 1060000 and w.calls == [ON]
    w.advance(1060)
    assert w.calls == [ON, OFF] and len([t for t in w.timers if t[3]]) == 0


def test_save_with_new_limit_keeps_the_mode_and_ignores_stored_modes():
    w = loaded()
    w.press("auto")
    w.engine.load_plans([boiler_plan([boiler_rule(grid={**GRID, "limit": 3500}, name="Boiler 2")])],
                        modes={"p": {"r": "manual"}})
    assert w.b()["mode"] == "auto" and w.b()["until"] == 1060000
    assert w.calls == [ON]


@pytest.mark.parametrize("changed", [
    {"device": "b2"}, {"button": "ws"}, {"grid": {**GRID, "block": "g2"}}, {"grid": None},
])
def test_save_changing_device_button_or_grid_block_resets_to_manual(changed):
    w = loaded()
    w.press("auto")
    w.calls.clear()
    boiler2 = dev("b2", "equipment", "Boiler 2", controllable=True, control="switch.relay", power="sensor.bp")
    kw = {"grid": GRID, **changed}
    blocks = [{"id": "g", "kind": "grid", "power": "sensor.grid"}, {"id": "g2", "kind": "grid", "power": "sensor.grid"}]
    w.engine.load_plans([boiler_plan([boiler_rule(**kw)], devices=[BOILER, boiler2, BUTTON, WALL], blocks=blocks)])
    assert w.b()["mode"] == "manual" and w.calls == [] and not w.pending()
    assert w.saved[-1] == {"p": {"r": "manual"}}


def test_deleted_rule_is_dropped_and_its_timer_cancelled():
    w = loaded()
    w.press("auto")
    w.engine.load_plans([boiler_plan([])])
    assert w.saved[-1] == {} and w.engine.modes() == {} and not w.pending()


# --- problems, disabled, verdict as an input ---------------------------------------------

@pytest.mark.parametrize("devices,blocks", [
    ([dev("b", "equipment", "Boiler", controllable=True, control="switch.relay"), BUTTON], None),  # no power
    ([dev("b", "equipment", "Boiler", power="sensor.bp"), BUTTON], None),  # no control
    ([dev("b", "equipment", "Boiler", control="sensor.x", power="sensor.bp"), BUTTON], None),  # not switchable
    ([BOILER, dev("btn", "socket", "Socket", control="switch.s")], None),  # button not a container
    ([BOILER], None),  # button missing
    ([BUTTON], None),  # boiler missing
    (None, []),  # grid block missing
    (None, [{"id": "g", "kind": "grid"}]),  # grid block without power
    (None, [{"id": "g", "kind": "battery", "power": "sensor.grid"}]),  # not a grid block
])
def test_missing_devices_are_an_error_and_ignore_the_button(devices, blocks):
    w = BWorld()
    w.engine.load_plans([boiler_plan(devices=devices, blocks=blocks)], boot=False)
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "error" and t["reason"] == "device missing" and w.calls == []
    assert t["boiler"]["mode"] == "manual"


def test_disabled_rule_does_nothing():
    w = loaded([boiler_rule(enabled=False)])
    w.press("auto")
    w.press("toggle")
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [] and t["status"] == "disabled" and t["verdict"] is None


def test_verdict_is_an_input_of_another_rule():
    light = dev("l", "ceiling_light", "Light", control="light.l")
    other = rule("r2", [{"source": {"rule": "r"}}], on_true=[("l", "on")], on_false=[("l", "off")])
    w = BWorld(light__l="off")
    w.engine.load_plans([boiler_plan([boiler_rule(), other], devices=[BOILER, BUTTON, light])], boot=False)
    assert ("light", "turn_off", "light.l") in w.calls
    w.press("auto")
    assert ("light", "turn_on", "light.l") in w.calls
    assert w.engine.snapshot("p")["r2"]["verdict"] is True


# --- fix round 1 --------------------------------------------------------------------

def test_auto_pressed_during_boot_waits_for_the_start():
    w = BWorld()
    w.engine.load_plans([boiler_plan()], boot=True)
    w.press("auto")
    assert w.calls == [] and w.b()["mode"] == "auto" and not w.pending()
    w.engine.started()
    assert w.calls == [ON] and w.b()["phase"] == "heating"


def test_a_later_load_does_not_end_the_boot_phase():
    w = BWorld()
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.engine.load_plans([boiler_plan([boiler_rule(name="Renamed")])], boot=False)
    assert w.calls == []
    w.engine.started()
    assert w.calls == [ON]


def test_buttons_still_switch_during_boot():
    w = BWorld()
    w.engine.load_plans([boiler_plan()], boot=True)
    w.press("toggle")
    assert w.calls == [ON] and w.b()["mode"] == "manual"


def test_slow_relay_confirming_the_rules_command_without_context_is_not_a_take_over():
    w = loaded()
    w.press("auto")
    assert w.calls == [ON]
    w.advance(1006)
    w.set("switch.relay", "on")  # HA no longer carries the call's context
    assert w.b()["mode"] == "auto" and w.calls == [ON]


def test_a_change_away_from_the_command_without_context_is_a_take_over():
    w = loaded()
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    w.set("switch.relay", "off")
    assert w.b()["mode"] == "manual"


def test_disabling_an_auto_rule_goes_manual_and_switches_the_relay_off():
    w = heating()
    w.engine.load_plans([boiler_plan([boiler_rule(enabled=False)])])
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [OFF] and t["boiler"]["mode"] == "manual" and t["status"] == "disabled"
    assert t["last"]["reason"] == "rule disabled" and w.saved[-1] == {"p": {"r": "manual"}}
    assert not w.pending()


def test_disabling_an_auto_rule_whose_last_command_was_off_sends_nothing():
    w = heating()
    w.set("sensor.grid", "unavailable")  # blackout: off sent
    w.set("switch.relay", "off", own=True)
    w.calls.clear()
    w.engine.load_plans([boiler_plan([boiler_rule(enabled=False)])])
    assert w.calls == [] and w.b()["mode"] == "manual"


def test_disabling_a_manual_rule_sends_nothing():
    w = loaded(switch__relay="on")
    w.press("set", "on")
    w.engine.load_plans([boiler_plan([boiler_rule(enabled=False)])])
    assert w.calls == []


def test_a_disabled_rule_is_not_restored_to_auto():
    w = loaded([boiler_rule(enabled=False)], modes={"p": {"r": "auto"}})
    assert w.b()["mode"] == "manual" and w.calls == []


def test_disabling_an_auto_rule_after_a_restart_switches_a_running_relay_off():
    w = loaded([boiler_rule()], modes={"p": {"r": "auto"}}, switch__relay="on")
    w.engine.started()
    w.calls.clear()
    w.engine.load_plans([boiler_plan([boiler_rule(enabled=False)])])
    assert w.calls == [OFF] and w.b()["mode"] == "manual"


# --- final review follow-ups ------------------------------------------------------------

def test_deleting_an_auto_rule_with_the_relay_on_switches_it_off():
    w = heating()
    w.engine.load_plans([boiler_plan([])])
    assert w.calls == [OFF] and w.engine.modes() == {} and not w.pending()


def test_deleting_an_auto_rule_with_the_relay_off_sends_nothing():
    w = loaded()
    w.press("auto")
    w.calls.clear()
    w.engine.load_plans([boiler_plan([])])
    assert w.calls == []


def test_deleting_a_manual_rule_with_the_relay_on_sends_nothing():
    w = loaded(switch__relay="on")
    w.engine.load_plans([boiler_plan([])])
    assert w.calls == []


@pytest.mark.parametrize("changed", [{"device": "b2"}, {"grid": None}, {"button": "ws"}])
def test_a_save_resetting_an_auto_rule_switches_the_old_relay_off(changed):
    w = heating()
    boiler2 = dev("b2", "equipment", "Boiler 2", controllable=True, control="switch.relay2", power="sensor.bp2")
    w.states["switch.relay2"] = ("on", {})
    w.engine.load_plans([boiler_plan([boiler_rule(**{"grid": GRID, **changed})], devices=[BOILER, boiler2, BUTTON, WALL])])
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and not w.pending()
    assert w.saved[-1] == {"p": {"r": "manual"}}


def test_a_rule_that_stops_being_a_boiler_switches_the_relay_off():
    w = heating()
    light = dev("l", "ceiling_light", "Light", control="light.l")
    other = rule("r", [{"source": {"device": "l"}}], name="Other")
    w.engine.load_plans([boiler_plan([other], devices=[BOILER, BUTTON, WALL, light])])
    assert OFF in w.calls


def test_heating_done_is_cleared_when_the_relay_is_switched_on_later():
    w = heating()
    w.set("sensor.grid", "500", W)
    w.set("sensor.bp", "0", W)
    assert w.b()["phase"] == "done"
    w.set("sensor.grid", "505", W)
    assert w.b()["phase"] == "done"  # the off is not confirmed yet: still done
    w.set("switch.relay", "off", own=True)
    w.set("sensor.grid", "510", W)
    assert w.b()["phase"] == "done"  # stays while the relay is off
    w.set("switch.relay", "on")  # a human, later
    assert w.b()["phase"] is None and w.b()["mode"] == "manual" and w.calls == [OFF]


def test_a_non_controllable_equipment_boiler_is_a_missing_device():
    plain = dev("b", "equipment", "Boiler", control="switch.relay", power="sensor.bp")
    w = BWorld()
    w.engine.load_plans([boiler_plan(devices=[plain, BUTTON])], boot=False)
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "error" and t["reason"] == "device missing" and w.calls == []


def test_a_socket_boiler_needs_no_controllable_flag():
    sock = dev("b", "socket", "Socket", control="switch.relay", power="sensor.bp")
    w = BWorld()
    w.engine.load_plans([boiler_plan(devices=[sock, BUTTON])], boot=False)
    w.press("auto")
    assert w.calls == [ON]


def test_unload_sends_no_relay_command():
    w = heating()
    w.engine.load_plans([], unload=True)
    assert w.calls == [] and not w.pending()


# --- 0.23.1: the readings settle after a relay change (spec §11) --------------------------

def switched_on():
    """Auto switched the boiler on at 1000 and the relay reported on at once: the settle time runs to 1010."""
    w = loaded()
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    assert w.calls == [ON] and w.b()["phase"] == "heating"
    return w


def test_grid_report_before_the_boiler_meter_is_not_a_limit():
    """Review focus 1 (live 10:04:52): the grid meter includes the boiler before its own meter does."""
    w = switched_on()
    w.advance(1003.7)
    w.set("sensor.grid", "2054", W)  # 2054 + 1400 - 0 = 3454 > 3000 with a stale boiler meter
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.b()["mode"] == "auto"
    assert w.b()["until"] == 1060000  # the trace still counts down the 60 s grace
    w.advance(1003.8)
    w.set("sensor.bp", "1440", W)  # 2054 + 1400 - 1440 = 2014
    assert w.calls == [ON] and w.b()["phase"] == "heating"
    w.advance(1100)
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.b()["mode"] == "auto"


def test_stale_grid_after_a_button_off_does_not_restart_the_wait():
    """Review focus 2 (live 10:02:26): the boiler meter drops to 0 W before the grid meter does."""
    w = heating()
    w.set("sensor.bp", "1529", W)
    w.set("sensor.grid", "2110", W)
    t = w.t
    w.press("toggle")
    w.set("switch.relay", "off", own=True)
    assert w.calls == [OFF] and w.b()["mode"] == "manual"
    w.advance(t + 2)
    w.press("auto")
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t + 15) * 1000)
    w.advance(t + 3)
    w.set("sensor.bp", "0", W)  # 2110 + 1400 - 0 = 3510 with a stale grid meter
    r = w.engine.snapshot("p")["r"]
    assert r["boiler"]["phase"] == "waiting" and r["last"]["reason"] == "button toggle" and w.calls == [OFF]
    w.advance(t + 4)
    w.set("sensor.grid", "552", W)
    w.advance(t + 14.9)
    assert w.calls == [OFF] and w.b()["phase"] == "waiting"
    w.advance(t + 15)
    assert w.calls == [OFF, ON] and w.b()["phase"] == "heating"


def test_real_overload_after_the_settle_time_switches_off():
    """Review focus 3."""
    w = switched_on()
    w.set("sensor.bp", "1440", W)
    w.advance(1010)
    w.set("sensor.grid", "3500", W)  # 3500 + 1400 - 1440 = 3460 > 3000
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"


def test_real_overload_inside_the_settle_time_switches_off_at_its_end():
    """Review focus 3: judged when the settle time ends, also when no meter reports then."""
    w = switched_on()
    w.advance(1003)
    w.set("sensor.bp", "1440", W)
    w.set("sensor.grid", "3500", W)  # a real overload: 3460 > 3000
    assert w.calls == [ON] and w.b()["phase"] == "heating"
    w.advance(1009.9)
    assert w.calls == [ON]
    w.advance(1010)
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"


def test_limit_stays_limit_during_the_settle_time():
    """Review focus 4: a limit in force is neither cleared nor re-judged while the readings settle."""
    w = heating()  # relay on since 1000, now 1060
    w.set("sensor.grid", "4200", W)  # 4220 > 3000: a real limit
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    t = w.t
    w.set("switch.relay", "off", own=True)  # the settle time runs to t + 10
    w.advance(t + 1)
    w.set("sensor.bp", "0", W)
    w.advance(t + 3)
    w.set("sensor.grid", "1000", W)  # 2400 would clear the limit: not judged yet, the 15 s wait does not start
    assert w.calls == [OFF] and w.b()["phase"] == "limit" and "until" not in w.b()
    w.advance(t + 5)
    w.set("sensor.grid", "4000", W)  # a real overload again
    w.advance(t + 9.9)
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    w.advance(t + 10)
    assert w.calls == [OFF] and w.b()["phase"] == "limit"  # judged at the end: still over, nothing to send
    w.advance(t + 30)
    w.set("sensor.grid", "800", W)  # the limit clears after the settle time
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t + 45) * 1000)
    w.advance(t + 44.9)
    assert w.calls == [OFF]
    w.advance(t + 45)
    assert w.calls == [OFF, ON]


def test_limit_found_cleared_at_the_end_of_the_settle_time_starts_the_wait_then():
    w = heating()
    w.set("sensor.grid", "4200", W)
    t = w.t
    w.set("switch.relay", "off", own=True)
    w.set("sensor.bp", "0", W)
    w.advance(t + 3)
    w.set("sensor.grid", "800", W)  # cleared, but only judged at t + 10
    assert w.b()["phase"] == "limit"
    w.advance(t + 10)
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t + 25) * 1000)
    w.advance(t + 24.9)
    assert w.calls == [OFF]
    w.advance(t + 25)
    assert w.calls == [OFF, ON]


def test_blackout_inside_the_settle_time_switches_off_at_once():
    """Review focus 5."""
    w = switched_on()
    w.advance(1002)
    w.set("sensor.grid", "unavailable")
    assert w.calls == [ON, OFF] and w.b()["phase"] == "blackout"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "blackout"


# --- 0.23.1: the pure module ----------------------------------------------------------------

def pure():
    """An auto boiler with a power limit whose relay was seen switching on at 100."""
    b = Boiler({"device": "b", "button": "btn", "grid": dict(GRID)}, {"b": BOILER, "btn": BUTTON},
               {"g": {"id": "g", "kind": "grid", "power": "sensor.grid"}})
    b.mode = "auto"
    b.relay_changed("off", True, True, 90.0)
    b.relay_changed("on", True, True, 100.0)
    return b


def test_pure_limit_is_not_judged_inside_the_settle_time_and_looks_again_every_second():
    """0.24.0: without reports the settle time is the 10 s of 0.23.1; the rule looks again every second (a same-value
    report wakes nobody) and the trace shows when the limit is judged at the latest."""
    b = pure()
    b.command("on", 99.0)
    assert b.auto(103.7, 2054.0, 0.0, "on") == (None, "auto")
    assert b.phase == "heating" and b.until == pytest.approx(104.7) and b.settling == 110.0
    tr = b.trace(2054.0, 0.0, "on")
    assert tr["until"] == 159000 and tr["settling"] == 110000  # the trace keeps the 60 s grace
    assert b.auto(109.5, 2054.0, 0.0, "on") == (None, "auto") and b.until == 110.0  # the tick never passes the end


def test_pure_limit_is_judged_once_the_settle_time_is_over():
    b = pure()
    b.command("on", 99.0)
    assert b.auto(110.0, 2054.0, 0.0, "on") == ("off", "power limit")
    assert b.phase == "limit" and b.holding


def test_pure_a_holding_limit_stays_inside_the_settle_time():
    b = pure()
    b.relay_changed("off", True, True, 105.0)
    b.phase, b.holding, b.last_off, b.cmd = "limit", True, 104.0, "off"
    assert b.auto(108.0, 1000.0, 0.0, "off") == (None, "")
    assert b.phase == "limit" and b.holding and b.last_off == 104.0 and b.until == 109.0
    tr = b.trace(1000.0, 0.0, "off")
    assert "until" not in tr and tr["settling"] == 115000
    assert b.auto(115.0, 1000.0, 0.0, "off") == (None, "")
    assert b.phase == "waiting" and not b.holding and b.last_off == 115.0 and b.until == 130.0


def test_pure_waiting_looks_again_no_later_than_the_settle_end():
    b = pure()
    b.relay_changed("off", True, True, 100.0)
    b.command("off", 100.0)
    assert b.auto(102.0, 2110.0, 0.0, "off") == (None, "")
    assert b.phase == "waiting" and b.until == 103.0
    assert b.trace(2110.0, 0.0, "off")["until"] == 115000


def test_pure_blackout_is_not_delayed():
    b = pure()
    assert b.auto(101.0, None, 0.0, "on") == ("off", "blackout")
    assert b.phase == "blackout"


@pytest.mark.parametrize("readings", [
    [("on", 100.0)],  # the first reading
    [("off", 90.0), (None, 95.0), ("on", 100.0)],  # back from no data
    [("on", 100.0), ("on", 101.0)],  # no change
])
def test_pure_no_settle_time_without_a_switch_between_on_and_off(readings):
    b = Boiler({"device": "b", "button": "btn", "grid": dict(GRID)}, {"b": BOILER, "btn": BUTTON},
               {"g": {"id": "g", "kind": "grid", "power": "sensor.grid"}})
    b.mode = "auto"
    for relay, at in readings:
        b.relay_changed(relay, True, True, at)
    assert b.auto(102.0, 2054.0, 0.0, "on") == ("off", "power limit")


def test_pure_without_a_power_limit_nothing_changes():
    b = Boiler({"device": "b", "button": "btn"}, {"b": BOILER, "btn": BUTTON}, {})
    b.mode = "auto"
    b.relay_changed("off", True, True, 90.0)
    b.relay_changed("on", True, True, 100.0)
    b.command("on", 99.0)
    assert b.auto(102.0, None, 0.0, "on") == (None, "auto") and b.until == 159.0


def test_pure_an_unchanged_save_keeps_the_change_time():
    old = pure()
    new = Boiler({"device": "b", "button": "btn", "grid": dict(GRID)}, {"b": BOILER, "btn": BUTTON},
                 {"g": {"id": "g", "kind": "grid", "power": "sensor.grid"}})
    new.take(old)
    assert new.auto(103.0, 2054.0, None, "on") == (None, "auto") and new.until == 104.0 and new.settling == 110.0


def test_unchanged_save_inside_the_settle_time_keeps_it():
    w = switched_on()
    w.advance(1003)
    w.engine.load_plans([boiler_plan()])
    w.set("sensor.grid", "2054", W)
    assert w.calls == [ON] and w.b()["phase"] == "heating"


# --- 0.24.0: the limit is judged on readings that arrived after the switch (reading-stats §4) -------------

def stats_switched_on():
    """Both meters report every 5 s (period known, the latest at 995); auto switched the boiler on at T = 1000."""
    w = loaded(world=SWorld)
    w.history("sensor.grid", "sensor.bp")
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    assert w.calls == [ON] and w.b()["phase"] == "heating"
    return w


@pytest.mark.parametrize("last,period,at", [
    (None, None, 110.0), (95.0, None, 110.0), (95.0, 5.0, 112.0), (95.0, 4.0, 110.0), (95.0, 14.0, 130.0),
    (40.0, 60.0, 130.0),
])
def test_pure_settle_at(last, period, at):
    assert settle_at(100.0, last, period) == at


def test_stats_live_case_is_judged_once_both_meters_reported_after_the_switch():
    """Review focus 1 (live 2026-11-18): the grid report at T+3.7 meets a boiler reading from before the switch."""
    w = stats_switched_on()
    assert w.b()["settling"] == 1012000
    w.advance(1003.7)
    w.set("sensor.grid", "2054", W)  # 2054 + 1400 - 0 = 3454 with the boiler meter's report from 995
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.b()["settling"] == 1012000
    assert w.b()["until"] == 1060000  # the trace still counts down the 60 s grace
    w.advance(1003.8)
    w.set("sensor.bp", "1440", W)  # both settled: 2054 + 1400 - 1440 = 2014
    assert w.calls == [ON] and w.b()["phase"] == "heating" and "settling" not in w.b()
    assert [t[0] for t in w.pending()] == [1060.0]  # the 1 s tick stopped: only the grace end is left
    w.advance(1100)
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.b()["mode"] == "auto"


def test_stats_a_silent_boiler_meter_is_settled_after_two_of_its_periods():
    """Review focus 2: the thermostat is open, the boiler meter stays at 0 W and sends nothing new."""
    w = stats_switched_on()
    w.advance(1004)
    w.set("sensor.grid", "5000", W)  # a real overload
    assert w.calls == [ON] and w.b()["settling"] == 1012000
    w.advance(1011.9)
    assert w.calls == [ON]
    w.advance(1012)  # T + 2 + 2 * 5 s
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit" and "settling" not in w.b()
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"
    # the tick stopped: a holding limit waits for a reading; the off the relay does not read goes again 10 s later
    assert [t[0] for t in w.pending()] == [1022.0]


def test_stats_a_same_value_report_is_caught_by_the_next_tick():
    w = stats_switched_on()
    w.advance(1003)
    w.set("sensor.grid", "5000", W)
    w.advance(1004.5)
    w.same("sensor.bp")  # 0 W again after T + 2: settled, but nobody wakes the engine
    assert w.calls == [ON]
    w.advance(1005)
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"


def test_stats_without_statistics_the_10_s_rule():
    """Review focus 3: right after an HA restart no meter has reports yet."""
    w = loaded(world=SWorld)
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    assert w.b()["settling"] == 1010000
    w.advance(1004)
    w.set("sensor.grid", "5000", W)  # the grid is settled by this report; the boiler meter has none
    w.advance(1009.9)
    assert w.calls == [ON]
    w.advance(1010)
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"


def test_stats_a_slow_meter_is_judged_at_the_30_s_cap():
    """Review focus 3: a meter reporting every 60 s."""
    w = loaded(world=SWorld)
    w.history("sensor.bp", every=60.0)
    w.history("sensor.grid")
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    assert w.b()["settling"] == 1030000
    w.advance(1004)
    w.set("sensor.grid", "5000", W)
    w.advance(1029.9)
    assert w.calls == [ON]
    w.advance(1030)
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"


def test_stats_a_report_inside_the_first_2_s_does_not_settle_the_meter():
    w = stats_switched_on()
    w.advance(1001)
    w.set("sensor.bp", "1440", W)  # may still carry a measurement taken before the switch
    w.advance(1003)
    w.set("sensor.grid", "5000", W)
    assert w.calls == [ON] and w.b()["settling"] == 1012000
    w.advance(1011.9)
    assert w.calls == [ON]
    w.advance(1012)
    assert w.calls == [ON, OFF]


def test_stats_both_meters_reported_after_t_plus_2_are_judged_at_once():
    w = stats_switched_on()
    w.advance(1002.2)
    w.set("sensor.bp", "1440", W)
    assert w.calls == [ON] and w.b()["settling"] == 1012000  # the grid meter is still stale
    w.advance(1002.5)
    w.set("sensor.grid", "5000", W)
    assert w.calls == [ON, OFF] and w.b()["phase"] == "limit"


def test_stats_a_holding_limit_stays_while_the_meters_settle_and_the_wait_starts_when_found_cleared():
    w = heating(world=SWorld)
    w.history("sensor.grid", "sensor.bp")
    w.set("sensor.grid", "4200", W)  # 4220 > 3000
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    t = w.t
    w.set("switch.relay", "off", own=True)
    w.advance(t + 1)
    w.set("sensor.bp", "0", W)  # inside the first 2 s
    w.advance(t + 3)
    w.set("sensor.grid", "800", W)  # would clear the limit: not judged yet, the 15 s wait does not start
    b = w.b()
    assert b["phase"] == "limit" and "until" not in b and b["settling"] == int((t + 12) * 1000) and w.calls == [OFF]
    w.advance(t + 4.5)
    w.same("sensor.bp")
    w.advance(t + 5)  # the tick: both settled, the limit is found cleared
    b = w.b()
    assert b["phase"] == "waiting" and b["until"] == int((t + 20) * 1000) and "settling" not in b
    w.advance(t + 19.9)
    assert w.calls == [OFF]
    w.advance(t + 20)
    assert w.calls == [OFF, ON]


def test_stats_blackout_while_the_meters_settle_switches_off_at_once():
    w = stats_switched_on()
    w.advance(1001)
    w.set("sensor.grid", "unavailable")
    assert w.calls == [ON, OFF] and w.b()["phase"] == "blackout" and "settling" not in w.b()
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "blackout"


def test_stats_the_tick_sends_no_frame_while_nothing_changes():
    w = stats_switched_on()
    w.advance(1003)
    w.set("sensor.grid", "2054", W)
    frames = []
    w.engine.subscribe("p", lambda full, rules: frames.append(rules))
    before = w.engine.snapshot("p")["r"]
    w.advance(1008)
    assert len([t for t in w.timers if 1003 < t[0] <= 1008]) >= 5  # it looked every second
    assert w.engine.snapshot("p")["r"] == before and frames == []


# --- 0.24.0: a boiler meter without data (reading-stats §4.1) -------------------------------------------------

def test_no_boiler_data_with_the_relay_known_off_counts_no_draw():
    w = loaded(sensor__bp="unavailable", sensor__grid=("2000", W))
    w.press("auto")
    assert w.calls == [] and w.b()["phase"] == "limit"  # 2000 + 1400 - 0 > 3000: stays off


def test_no_boiler_data_with_the_relay_on_and_room_for_the_nominal_is_no_limit():
    w = loaded(switch__relay="on", sensor__bp="unavailable", sensor__grid=("1500", W))
    w.press("auto")
    assert w.calls == [] and w.b()["phase"] == "heating"  # 1500 + 1400 <= 3000


def test_no_boiler_data_with_the_relay_on_between_the_bounds_is_not_judged():
    w = loaded(switch__relay="on", sensor__bp="unavailable", sensor__grid=("2023", W))
    w.press("auto")
    assert w.calls == [] and w.b()["phase"] == "heating" and "settling" not in w.b()
    assert [t[0] for t in w.pending()] == [1060.0]  # no tick: the data coming back wakes the rule
    w.set("sensor.grid", "3001", W)  # over the limit whatever the boiler draws
    assert w.calls == [OFF] and w.b()["phase"] == "limit"


def test_no_boiler_data_between_the_bounds_keeps_a_holding_limit_and_waits_once_cleared():
    w = heating()
    w.set("sensor.grid", "4200", W)
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    w.set("sensor.bp", "unavailable")  # the relay has not confirmed the off: an unknown draw
    w.advance(w.t + 30)
    w.set("sensor.grid", "2000", W)  # 2000 .. 3400: not judged, the limit stays
    # the off the relay does not read went again at +10, +20 and +30 s
    assert w.b()["phase"] == "limit" and "until" not in w.b() and w.calls == [OFF] * 4
    t = w.t
    w.set("sensor.grid", "1500", W)  # 2900 <= 3000 for sure: cleared, the 15 s wait starts now
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t + 15) * 1000)


def test_ha_restart_while_heating_without_boiler_data_is_no_limit():
    """Review focus 6 (live 2026-11-18 10:20): the grid meter is back first, the boiler meter and relay are not."""
    w = BWorld(switch__relay="unknown", sensor__bp="unknown", sensor__grid=("2023", W))
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.engine.started()
    assert OFF not in w.calls and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"
    assert "settling" not in w.b()
    w.set("switch.relay", "on")  # back from no data: no take-over, no switch
    w.set("sensor.bp", "1431", W)  # 2023 + 1400 - 1431 = 1992
    w.advance(w.t + 120)
    assert OFF not in w.calls and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"


def test_ha_restart_with_the_grid_over_the_limit_and_no_boiler_data_switches_off_at_once():
    """Review focus 6: grid 3200 W is an overload whatever the boiler draws."""
    w = BWorld(switch__relay="unknown", sensor__bp="unknown", sensor__grid=("3200", W))
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.engine.started()
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"


# --- 0.24.0 final review: never switch on while the limit is undecided by bounds (reading-stats §4.1 amended) ---

def test_restored_auto_undecided_by_bounds_sends_nothing_and_never_switches_on():
    """Relay and boiler meter unknown, grid 2500 W: 2500 <= 3000 < 2500 + 1400, the boiler draw decides."""
    w = BWorld(switch__relay="unknown", sensor__bp="unknown", sensor__grid=("2500", W))
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.engine.started()
    assert w.calls == [] and w.b()["mode"] == "auto" and "settling" not in w.b()
    w.set("switch.relay", "off")  # known off: no draw, 2500 + 1400 > 3000
    assert w.calls == [] and w.b()["phase"] == "limit" and w.b()["mode"] == "auto"
    w.set("sensor.grid", "3900", W)
    w.advance(w.t + 120)
    assert ON not in w.calls and w.b()["phase"] == "limit"


def test_auto_pressed_undecided_by_bounds_does_not_switch_on():
    w = loaded(switch__relay="unknown", sensor__bp="unknown", sensor__grid=("2500", W))
    w.press("auto")
    assert w.calls == [] and w.b()["mode"] == "auto"
    w.set("sensor.bp", "0", W)  # decided: 2500 + 1400 - 0 > 3000
    assert w.calls == [OFF] and w.b()["phase"] == "limit"


# --- 0.24.0 final review W1b: a waiting switch-on is given up once auto no longer wants it -------------------------

def test_a_waiting_on_is_not_resent_after_the_limit_is_judged():
    """The re-reviewer's probe: the ON waits for an unknown relay, the grid rises, the relay returns off -> limit."""
    w = BWorld(switch__relay="unknown", sensor__bp="unknown", sensor__grid=("1500", W))
    w.engine.load_plans([boiler_plan()], boot=True, modes={"p": {"r": "auto"}})
    w.engine.started()
    assert w.calls == [ON]  # 1500 + 1400 <= 3000: no overload whatever the boiler draws; the relay is unknown: it waits
    assert w.engine.snapshot("p")["r"]["last"]["error"] == "waiting for target"
    w.set("sensor.grid", "2500", W)  # undecided: nothing sent
    assert w.calls == [ON]
    w.set("switch.relay", "off")  # back: no draw, 2500 + 1400 > 3000
    assert w.calls == [ON] and w.b()["phase"] == "limit" and w.states["switch.relay"][0] == "off"
    w.set("switch.relay", "off")  # another report of the relay: still nothing re-sent
    assert w.calls == [ON]
    w.set("sensor.grid", "1000", W)  # 2400: cleared, the 15 s wait starts
    t = w.t
    assert w.b()["phase"] == "waiting"
    w.advance(t + 14.9)
    assert w.calls == [ON]
    w.advance(t + 15)
    assert w.calls == [ON, ON] and w.b()["phase"] == "heating"


def test_a_waiting_on_is_not_resent_after_a_blackout():
    w = loaded()
    w.fail.add("switch.relay")
    w.press("auto")
    assert w.calls == [ON] and w.engine.snapshot("p")["r"]["status"] == "error"  # service failed: the ON waits
    w.fail.discard("switch.relay")
    w.set("sensor.grid", "unavailable")  # blackout; the relay is off already: no OFF to send
    assert w.calls == [ON] and w.b()["phase"] == "blackout"
    w.set("switch.relay", "off")  # the relay reports again
    assert w.calls == [ON]


# --- 0.24.0 final review W1c: an ON on its way keeps its command (its late confirmation is the rule's own) --------

def test_an_on_on_its_way_confirmed_late_after_a_limit_stays_auto_and_is_switched_off():
    """Probe A: the ON was delivered, the relay confirms 7 s after the call (no context any more)."""
    w = loaded()
    w.press("auto")
    assert w.calls == [ON]
    w.advance(1001)
    w.set("sensor.grid", "2000", W)  # relay still reads off: no draw, 2000 + 1400 > 3000; no OFF to send
    assert w.calls == [ON] and w.b()["phase"] == "limit"
    w.advance(1007)
    w.set("switch.relay", "on")  # the late confirmation: not a take-over
    assert w.b()["mode"] == "auto" and w.calls == [ON]
    w.advance(1016.9)  # the readings settle after the relay change (no statistics: 10 s)
    assert w.calls == [ON]
    w.advance(1017)
    assert w.calls == [ON, OFF] and w.b()["mode"] == "auto" and w.b()["phase"] == "limit"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"


def test_an_on_on_its_way_confirmed_late_during_a_blackout_is_switched_off_at_once():
    """Probe B: the grid meter goes unavailable while the ON is on its way."""
    w = loaded()
    w.press("auto")
    w.advance(1001)
    w.set("sensor.grid", "unavailable")
    assert w.calls == [ON] and w.b()["phase"] == "blackout"
    w.advance(1007)
    w.set("switch.relay", "on")
    assert w.b()["mode"] == "auto" and w.calls == [ON, OFF] and w.b()["phase"] == "blackout"
    assert w.engine.snapshot("p")["r"]["last"]["reason"] == "blackout"


# --- a lost command: still wanted? (live.py asks before it sends it once more) ---------------

def test_a_lost_auto_on_is_wanted_only_while_heating_and_not_refused():
    w = loaded()
    w.press("auto")
    assert w.calls == [ON]  # the device loses it: the relay stays off
    assert w.engine.still_wants(("p", "r"), "switch.relay", "on") is True
    w.set("sensor.bp", "unavailable")
    w.set("switch.relay", "unknown")  # the boiler's draw cannot be bounded: the limit is undecided
    w.set("sensor.grid", "2000", W)
    assert w.b()["phase"] == "heating" and w.engine.still_wants(("p", "r"), "switch.relay", "on") is False
    assert w.engine.still_wants(("p", "q"), "switch.relay", "on") is False  # not its sender
    assert w.engine.still_wants(("p", "r"), "switch.relay", "off") is False  # not its command


def test_a_lost_button_command_is_wanted_until_the_next_press():
    w = loaded()
    w.press("set", "on")
    assert w.calls == [ON] and w.engine.still_wants(("p", "r"), "switch.relay", "on") is True
    w.press("set", "on")  # the relay reads off: sent again, a newer command
    w.press("set", "off")  # the relay reads off: nothing sent
    assert len(w.calls) == 2 and w.engine.still_wants(("p", "r"), "switch.relay", "on") is False


def test_a_lost_off_of_a_boiler_disabled_in_auto_is_wanted_until_another_auto_boiler_owns_the_relay():
    w = heating()
    disabled = boiler_rule(enabled=False)
    w.engine.load_plans([boiler_plan([disabled])], boot=False)
    assert w.calls == [OFF]  # inverter protection; the device loses it
    assert w.engine.still_wants(("p", "r"), "switch.relay", "off") is True
    w.engine.load_plans([boiler_plan([disabled, boiler_rule(rid="r2", button="ws", name="Boiler 2")])], boot=False)
    w.press("auto", button="ws")  # the relay reads on: heating, nothing sent
    assert w.engine.snapshot("p")["r2"]["boiler"]["mode"] == "auto" and w.calls == [OFF]
    assert w.engine.still_wants(("p", "r"), "switch.relay", "off") is False


def test_a_lost_on_refused_by_a_limit_is_sent_anew_when_the_limit_clears():
    """The probe: the ON is lost, a limit appears (the relay reads off: nothing to send), the limit clears."""
    w = loaded()
    w.press("auto")
    assert w.calls == [ON]
    w.advance(1003)
    w.set("sensor.grid", "2000", W)
    assert w.b()["phase"] == "limit" and w.calls == [ON]
    w.advance(1005)
    w.set("sensor.grid", "500", W)
    assert w.b()["phase"] == "waiting" and w.calls == [ON]
    w.advance(1020)  # the 15 s wait after the limit
    assert w.calls == [ON, ON] and w.b()["phase"] == "heating"
    w.advance(1079.9)  # the 60 s grace counts from the second on
    assert w.b()["phase"] == "heating" and w.b()["mode"] == "auto"


def test_a_hand_flip_to_another_rules_lost_command_is_a_take_over():
    """Probe R4: only the boiler's own latest command makes a change of its relay no take-over (as 0.24.0's cmd)."""
    leak = dev("s", "leak_sensor", "Leak", leak="binary_sensor.s")
    w = heating(binary_sensor__s="off")
    w.engine.load_plans([boiler_plan([boiler_rule(), rule("c", ["s"], on_true=(("b", "off"),))],
                                     devices=[BOILER, BUTTON, WALL, leak])], boot=False)
    w.calls.clear()
    w.set("binary_sensor.s", "on")  # the condition rule switches the relay off: the device loses it
    assert w.calls == [OFF] and w.b()["mode"] == "auto"
    w.advance(w.t + 3600)
    w.set("switch.relay", "off")  # a person, an hour later
    assert w.b()["mode"] == "manual" and w.calls == [OFF]


def test_a_release_off_is_not_wanted_after_a_press_of_a_boiler_rule_on_the_relay():
    """Probe release: r1 deleted in auto (its off lost), r2 new on the same relay, the person presses r2 "set on"."""
    w = heating()
    w.engine.load_plans([boiler_plan([boiler_rule(rid="r2", name="Boiler 2")])], boot=False)
    assert w.calls == [OFF] and w.engine.still_wants(None, "switch.relay", "off") is True
    w.press("set", "on")  # the relay reads on: manual, nothing sent
    assert w.calls == [OFF] and w.engine.snapshot("p")["r2"]["boiler"]["mode"] == "manual"
    assert w.engine.still_wants(None, "switch.relay", "off") is False


def test_a_safety_off_the_relay_does_not_read_is_sent_again_every_10_s():
    """Probe L: the limit's off is lost again and again; AppDaemon re-sent it every 5 s."""
    w = heating()
    w.set("sensor.grid", "3200", W)  # 3200 + 1400 - 1380 > 3000
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    t = w.t
    w.advance(t + 9.9)
    assert w.calls == [OFF]
    w.advance(t + 10)
    assert w.calls == [OFF, OFF]
    w.advance(t + 20)
    assert w.calls == [OFF, OFF, OFF] and w.engine.snapshot("p")["r"]["last"]["reason"] == "power limit"
    w.set("switch.relay", "off", own=True)  # it got through
    w.advance(t + 60)
    assert w.calls == [OFF, OFF, OFF] and w.b()["phase"] == "limit"


def test_a_safety_off_is_not_repeated_once_the_limit_ends_or_the_mode_leaves_auto():
    w = heating()
    w.set("sensor.grid", "3200", W)
    w.set("sensor.grid", "1900", W)  # the limit ends (the relay still on): no repeat
    w.advance(w.t + 30)
    assert w.calls == [OFF]
    w2 = heating()
    w2.set("sensor.grid", "unavailable")  # blackout: the off, lost
    assert w2.calls == [OFF] and w2.b()["phase"] == "blackout"
    w2.press("set", "on")  # manual (the relay reads on: nothing sent)
    w2.advance(w2.t + 30)
    assert w2.calls == [OFF] and w2.b()["mode"] == "manual"


# --- 0.30.1 code review fixes (spec review-fixes-a, Boiler) ------------------------------------------------

def test_b1_an_off_press_sending_nothing_gives_up_a_failed_button_on():
    """B1: the button's ON fails, the person presses OFF (the relay reads off: nothing sent); a relay event must not
    send that ON again."""
    w = loaded()
    w.fail.add("switch.relay")
    w.press("set", "on")
    assert w.calls == [ON] and w.engine.snapshot("p")["r"]["reason"] == "service failed"
    w.fail.discard("switch.relay")
    w.press("set", "off")
    assert w.calls == [ON] and w.b()["mode"] == "manual"
    w.set("switch.relay", "off", {"linkquality": 90})  # an attribute update
    w.set("switch.relay", "unavailable")
    w.set("switch.relay", "off")  # back from no data
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["boiler"]["mode"] == "manual" and t["status"] == "ok"
    assert t["last"]["action"] == "on" and t["last"]["error"] == "service failed"  # why it did not get through


def test_b1_an_off_press_sending_nothing_gives_up_a_failed_auto_on():
    """B1: auto's ON fails (it waits for the relay), the person presses OFF; a relay event must not send that ON."""
    w = loaded()
    w.fail.add("switch.relay")
    w.press("auto")
    assert w.calls == [ON] and w.engine.snapshot("p")["r"]["reason"] == "service failed"
    w.fail.discard("switch.relay")
    w.press("set", "off")
    assert w.calls == [ON] and w.b()["mode"] == "manual"
    w.set("switch.relay", "off", {"linkquality": 90})  # an attribute update
    w.set("switch.relay", "unavailable")
    w.set("switch.relay", "off")  # back from no data
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["boiler"]["mode"] == "manual" and t["status"] == "ok"


def test_b1_an_auto_press_gives_up_a_failed_button_off():
    """B1 (every taken press): the button's OFF fails, the person presses auto; a relay event must not send that OFF
    in auto (the boiler would go off and on again)."""
    w = loaded(switch__relay="on", sensor__bp=("1380", W))
    w.fail.add("switch.relay")
    w.press("set", "off")
    assert w.calls == [OFF] and w.engine.snapshot("p")["r"]["reason"] == "service failed"
    w.fail.discard("switch.relay")
    w.press("auto")
    assert w.calls == [OFF] and w.b()["mode"] == "auto"
    w.set("switch.relay", "on", {"linkquality": 90})  # an attribute update
    assert w.calls == [OFF] and w.b()["mode"] == "auto"
    w.advance(w.t + 120)
    assert w.calls == [OFF] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"
    assert w.engine.snapshot("p")["r"]["status"] == "ok"


def test_b2_a_stale_boiler_reading_while_the_relay_is_off_is_no_draw():
    """B2: a kettle pushes the grid to 3400 W (3400 + 1400 - 1400 > 3000), the rule switches the boiler off; the
    meter's 1400 -> 0 report is lost (it sends nothing while the value is unchanged). The kettle still on, the grid
    reads 2000 W: 2000 + 1400 - 0 = 3400 > 3000, not 2000 + 1400 - 1400 = 2000."""
    w = heating()
    w.set("sensor.bp", "1400", W)
    w.set("sensor.grid", "3400", W)
    assert w.calls == [OFF] and w.b()["phase"] == "limit"
    t = w.t
    w.set("switch.relay", "off", own=True)  # the boiler meter still reads 1400
    w.advance(t + 4)
    w.set("sensor.grid", "2000", W)
    w.advance(t + 120)  # the readings settled long ago
    assert w.calls == [OFF] and w.b()["phase"] == "limit" and w.b()["mode"] == "auto"
    assert w.b()["headroom"] == 3400.0 and w.b()["boilerW"] == 1400.0  # the compared value; the meter as it reads
    w.set("sensor.grid", "1500", W)  # the kettle off: 2900, the 15 s wait starts
    t = w.t
    assert w.b()["phase"] == "waiting"
    w.advance(t + 15)
    assert w.calls == [OFF, ON]


@pytest.mark.parametrize("boiler", [
    dev("b", "equipment", "Boiler", controllable=True, control="switch.relay2", power="sensor.bp"),  # rebound
    dev("b", "equipment", "Boiler", control="switch.relay", power="sensor.bp"),  # Controllable unticked
    dev("b", "equipment", "Boiler", controllable=True, power="sensor.bp"),  # control binding removed
])
def test_b3_a_save_rebinding_the_relay_of_an_auto_rule_switches_the_old_relay_off(boiler):
    """B3: auto and heating; the owner rebinds the boiler device's control (or unticks Controllable) and saves: the
    old relay is released (switched off) and the rule starts anew in manual."""
    w = heating(switch__relay2="off")
    w.engine.load_plans([boiler_plan(devices=[boiler, BUTTON, WALL])])
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and w.b()["phase"] is None and not w.pending()
    assert w.saved[-1] == {"p": {"r": "manual"}}
    w.advance(w.t + 3600)
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and w.b()["phase"] is None


def test_b2_relay_back_off_from_no_data_before_the_grid_reports_holds_the_limit_until_it_does():
    """B2's safe side: the relay returns off from no data (no settle time) while the grid meter still carries the
    boiler's draw (1900 + 1400 - 0 > 3000): a power limit until the grid reports, then the 15 s wait and on."""
    w = heating()
    w.set("switch.relay", "unavailable")
    w.set("switch.relay", "off")
    assert w.b()["mode"] == "auto" and w.b()["phase"] == "limit" and w.calls == []
    w.advance(w.t + 4)
    w.set("sensor.grid", "520", W)  # 1920
    t = w.t
    assert w.b()["phase"] == "waiting" and w.calls == []
    w.advance(t + 15)
    assert w.calls == [ON] and w.b()["phase"] == "heating"


# --- 0.30.1 review fixes, fix round 1 ------------------------------------------------------------------------

REBOUND = dev("b", "equipment", "Boiler", controllable=True, control="switch.relay2", power="sensor.bp")


def test_b3_a_rebind_inside_the_grace_stops_the_old_boilers_timer():
    """B3: a rebind leaves the rule's sig as it was, so only the boiler load stops the old boiler's timer."""
    w = loaded(switch__relay2="off")
    w.press("auto")
    w.set("switch.relay", "on", own=True)
    assert w.pending()  # the 60 s grace and the settle ticks
    w.engine.load_plans([boiler_plan(devices=[REBOUND, BUTTON, WALL])])
    assert w.calls == [ON, OFF] and w.b()["mode"] == "manual" and not w.pending()


def test_b1_an_auto_press_after_a_failed_button_on_switches_on():
    """B1: the failed ON is given up with its command, so auto sends its own ON at once."""
    w = loaded()
    w.fail.add("switch.relay")
    w.press("set", "on")
    w.fail.discard("switch.relay")
    w.press("auto")
    assert w.calls == [ON, ON] and w.b()["phase"] == "heating" and w.b()["until"] == 1060000


def test_b1_a_set_off_drops_a_lost_auto_on_so_auto_switches_on_again():
    """B1: auto's ON is accepted but lost (the relay reads off), the person presses OFF (nothing sent), then auto."""
    w = loaded()
    w.press("auto")
    assert w.calls == [ON]
    w.press("set", "off")
    w.press("auto")
    assert w.calls == [ON, ON] and w.b()["phase"] == "heating"


@pytest.mark.parametrize("fail", ["service failed", "target unavailable"])
def test_b1_an_auto_press_from_manual_drops_a_waiting_heating_done_off(fail):
    """B1 (every taken press): the arbitrated "heating done" OFF waits for the relay; the person presses auto: a relay
    event (an attribute update too) must not send that OFF in auto (an off / on blip)."""
    w = heating()
    w.set("sensor.grid", "500", W)
    if fail == "service failed":
        w.fail.add("switch.relay")
    else:
        w.set("switch.relay", "unavailable")
    w.set("sensor.bp", "0", W)  # heating done: OFF
    assert w.calls == [OFF] and w.b()["mode"] == "manual" and w.engine.snapshot("p")["r"]["reason"] == fail
    w.fail.discard("switch.relay")
    w.press("auto")
    w.set("sensor.bp", "1380", W)  # the thermostat calls for heat again
    w.set("switch.relay", "on", {"linkquality": 90})  # an attribute update, or back from no data
    assert w.calls == [OFF] and w.b()["mode"] == "auto"
    w.advance(w.t + 120)
    assert w.calls == [OFF] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"


def test_b1_an_auto_press_while_auto_keeps_autos_waiting_on():
    w = loaded(switch__relay="unavailable")
    w.press("auto")
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["status"] == "error" and t["reason"] == "target unavailable"
    w.set("switch.relay", "off")
    assert w.calls == [ON, ON] and w.b()["mode"] == "auto"


def test_b1_an_auto_press_while_auto_keeps_a_waiting_safety_off():
    w = heating()
    w.fail.add("switch.relay")
    w.set("sensor.grid", "unavailable")  # blackout: the safety OFF fails and waits
    w.fail.discard("switch.relay")
    w.press("auto")
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [OFF] and t["status"] == "error" and t["reason"] == "service failed"
    w.set("switch.relay", "on", {"linkquality": 90})
    assert w.calls == [OFF, OFF] and w.b()["phase"] == "blackout"


def test_b1_a_lost_button_on_followed_by_an_auto_press_switches_on():
    """B1: the button's ON is accepted but lost (the relay stays off, no failure); the person presses auto at once:
    entering auto drops that command, so auto sends its own ON."""
    w = loaded()
    w.press("set", "on")
    assert w.calls == [ON]
    w.press("auto")
    assert w.calls == [ON, ON] and w.b()["phase"] == "heating"
    w.advance(w.t + 120)
    assert w.calls == [ON, ON]


# --- 0.31.0: a boiler rule without a button is always auto (owner decisions §1) ---------------------------------

def nb_heating(**states):
    """A boiler rule without a button: auto from the load, the relay on and the boiler drawing 1380 W, past 60 s."""
    w = loaded([boiler_rule(button=None)], **states)
    assert w.calls == [ON]
    w.set("switch.relay", "on", own=True)
    w.set("sensor.bp", "1380", W)
    w.set("sensor.grid", "1900", W)
    w.advance(w.t + 60)
    assert w.b()["mode"] == "auto" and w.b()["phase"] == "heating"
    w.calls.clear()
    return w


def test_no_button_is_auto_from_the_load_and_switches_on():
    w = loaded([boiler_rule(button=None)])
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [ON] and t["status"] == "ok" and t["verdict"] is True
    assert t["boiler"]["mode"] == "auto" and t["boiler"]["phase"] == "heating"
    assert "until" not in t["boiler"]  # no "heating done" check: no grace countdown
    assert t["last"]["action"] == "on" and t["last"]["reason"] == "auto"
    assert w.engine.modes() == {} and w.saved == []


def test_no_button_needs_no_button_device():
    w = BWorld()
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)], devices=[BOILER])], boot=False)
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "ok" and w.calls == [ON] and t["boiler"]["mode"] == "auto"


def test_no_button_heating_done_keeps_auto_and_the_relay_on():
    w = nb_heating()
    w.set("sensor.grid", "520", W)  # the boiler's thermostat ended heating
    w.set("sensor.bp", "0", W)
    w.set("sensor.grid", "500", W)
    w.advance(w.t + 3600)
    w.set("sensor.grid", "510", W)
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [] and t["verdict"] is True
    assert t["boiler"]["mode"] == "auto" and t["boiler"]["phase"] == "heating" and "until" not in t["boiler"]
    assert w.saved == []


def test_no_button_obeys_the_limit_and_the_blackout():
    w = nb_heating()
    w.set("sensor.grid", "4200", W)  # kettle: 4220 > 3000
    assert w.calls == [OFF] and w.b()["phase"] == "limit" and w.b()["mode"] == "auto"
    w.set("switch.relay", "off", own=True)
    w.set("sensor.bp", "0", W)
    w.advance(w.t + 10)  # the readings settle after the relay change
    w.set("sensor.grid", "800", W)  # kettle off
    t0 = w.t
    assert w.b()["phase"] == "waiting" and w.b()["until"] == int((t0 + 15) * 1000)
    w.advance(t0 + 14.9)
    assert w.calls == [OFF]
    w.advance(t0 + 15)
    assert w.calls == [OFF, ON] and w.b()["phase"] == "heating"
    w.set("switch.relay", "on", own=True)
    w.set("sensor.grid", "unavailable")  # blackout: never delayed
    assert w.calls == [OFF, ON, OFF] and w.b()["phase"] == "blackout" and w.b()["mode"] == "auto"
    assert w.saved == []


def test_no_button_a_relay_switched_off_elsewhere_stays_auto_and_is_switched_on_after_15_s():
    w = nb_heating()
    w.set("switch.relay", "off")  # not own: by hand or in the HA UI
    t0 = w.t
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [] and t["boiler"]["mode"] == "auto" and t["boiler"]["phase"] == "waiting"
    assert t["boiler"]["until"] == int((t0 + 15) * 1000) and t["verdict"] is True
    w.set("sensor.bp", "0", W)
    w.set("sensor.grid", "520", W)
    w.advance(t0 + 14.9)
    assert w.calls == []  # no fight inside the wait
    w.advance(t0 + 15)
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.b()["mode"] == "auto"
    assert w.saved == []


def test_no_button_a_relay_switched_back_on_inside_the_wait_is_left_on():
    w = nb_heating()
    w.set("switch.relay", "off")
    w.advance(w.t + 5)
    w.set("switch.relay", "on")
    w.advance(w.t + 60)
    assert w.calls == [] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"


def test_no_button_a_relay_switched_on_elsewhere_during_the_limit_is_switched_off_once_the_meters_settle():
    """No button, no manual: the limit protects the inverter whoever switches the relay on (settle time unchanged)."""
    w = nb_heating()
    w.set("sensor.grid", "4200", W)
    w.set("switch.relay", "off", own=True)
    w.set("sensor.bp", "0", W)
    w.advance(w.t + 30)
    w.set("switch.relay", "on")  # by hand while the kettle still runs
    t0 = w.t
    assert w.calls == [OFF] and w.b()["mode"] == "auto" and w.b()["phase"] == "limit"
    w.advance(t0 + 10)
    assert w.calls == [OFF, OFF] and w.b()["mode"] == "auto"


def test_no_button_ignores_every_intent():
    w = nb_heating()
    for intent in (("toggle",), ("set", "off"), ("auto",)):
        w.press(*intent)
    assert w.calls == [] and w.b()["mode"] == "auto"


def test_no_button_stores_no_mode_and_drops_a_stale_stored_one():
    w = loaded([boiler_rule(button=None)], modes={"p": {"r": "manual"}})
    assert w.b()["mode"] == "auto" and w.calls == [ON]
    assert w.engine.modes() == {} and w.saved == [{}]


def test_no_button_at_ha_start_waits_for_the_start_then_heats():
    w = BWorld()
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)])], boot=True, modes={})
    assert w.calls == [] and w.b()["mode"] == "auto" and w.b()["phase"] is None
    w.engine.started()
    assert w.calls == [ON] and w.b()["phase"] == "heating" and w.saved == []


def test_no_button_disabled_switches_off_and_enabled_again_is_auto():
    w = nb_heating()
    w.engine.load_plans([boiler_plan([boiler_rule(button=None, enabled=False)])])
    t = w.engine.snapshot("p")["r"]
    assert w.calls == [OFF] and t["status"] == "disabled" and t["last"]["reason"] == "rule disabled"
    w.set("switch.relay", "off", own=True)
    w.set("sensor.grid", "520", W)
    w.set("sensor.bp", "0", W)
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)])])
    t0 = w.t
    assert w.b()["mode"] == "auto" and w.b()["phase"] == "waiting"
    w.advance(t0 + 15)
    assert w.calls == [OFF, ON] and w.saved == []


def test_a_save_removing_the_button_of_an_auto_rule_keeps_the_relay_on():
    w = heating()
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)])])
    assert w.calls == [] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"
    assert w.saved[-1] == {}


# --- 0.31.0 final review: a broken rule without a button switches nothing ---------------------------------------

NOPOWER = dev("b", "equipment", "Boiler", controllable=True, control="switch.relay")  # the power binding is missing


def nb_broken():
    """A rule without a button whose boiler has no power binding ("device missing"); the relay is on by hand."""
    w = BWorld(switch__relay="on")
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)], devices=[NOPOWER])], boot=False)
    t = w.engine.snapshot("p")["r"]
    assert t["status"] == "error" and t["reason"] == "device missing" and t["boiler"]["mode"] == "auto"
    assert w.calls == []
    return w


@pytest.mark.parametrize("rules", [
    [boiler_rule(button=None, enabled=False)],  # disabled
    [],  # deleted
    [boiler_rule(button=None, grid=None)],  # rewired (another grid block: another ident)
    [boiler_rule(button=None)],  # saved unchanged
])
def test_a_broken_rule_without_a_button_never_switches_the_relay(rules):
    w = nb_broken()
    w.engine.load_plans([boiler_plan(rules, devices=[NOPOWER])])
    assert w.calls == [] and not w.pending()


def test_a_rule_without_a_button_broken_while_heating_leaves_the_relay_as_it_is():
    """A broken rule switches nothing: the Save breaking it does not, nor does a later disable or delete."""
    w = nb_heating()
    w.engine.load_plans([boiler_plan([boiler_rule(button=None)], devices=[NOPOWER])])
    w.engine.load_plans([boiler_plan([boiler_rule(button=None, enabled=False)], devices=[NOPOWER])])
    w.engine.load_plans([boiler_plan([], devices=[NOPOWER])])
    assert w.calls == []


def test_a_broken_rule_with_a_button_in_stored_auto_still_releases_the_relay_on_delete():
    """Unchanged for a rule with a button: its auto was set by a person and may have driven the relay."""
    w = BWorld(switch__relay="on")
    w.engine.load_plans([boiler_plan([boiler_rule()], devices=[NOPOWER, BUTTON, WALL])], boot=False,
                        modes={"p": {"r": "auto"}})
    assert w.engine.snapshot("p")["r"]["reason"] == "device missing" and w.calls == []
    w.engine.load_plans([boiler_plan([], devices=[NOPOWER, BUTTON, WALL])])
    assert w.calls == [OFF]


# --- screen mode buttons (spec modes card §4.2) ------------------------------------------------------

def screen(w, what, rid="r"):
    """A dashboard card's mode button: "auto" or "manual"."""
    return w.engine.screen_press("p", rid, what)


def test_screen_manual_keeps_the_relay_and_screen_auto_enters_auto():
    w = heating()
    assert screen(w, "manual") is None
    b = w.b()
    assert w.calls == [] and b["mode"] == "manual" and b["phase"] is None and b["relay"] == "on"
    assert w.saved[-1] == {"p": {"r": "manual"}}
    w.advance(w.t + 3600)
    assert w.calls == [] and w.b()["mode"] == "manual"
    assert screen(w, "auto") is None
    assert w.calls == [] and w.b()["mode"] == "auto" and w.saved[-1] == {"p": {"r": "auto"}}
    w = loaded()  # manual with the relay off: auto switches it on, as the button's Auto action
    assert screen(w, "auto") is None
    assert w.calls == [ON] and w.b()["mode"] == "auto" and w.b()["phase"] == "heating"


def test_screen_manual_without_relay_data_is_unavailable():
    w = loaded(switch__relay="unavailable")
    before = w.engine.snapshot("p")
    saved = list(w.saved)
    assert screen(w, "manual") == "unavailable"
    assert w.engine.snapshot("p") == before and w.calls == [] and w.saved == saved


def test_screen_press_on_a_boiler_without_a_button_disabled_or_broken_is_refused():
    """Review Focus 3."""
    for rules in ([boiler_rule(button=None)], [boiler_rule(enabled=False)], [boiler_rule(button="nope")]):
        w = loaded(rules)
        w.calls.clear()
        before, saved = w.engine.snapshot("p"), list(w.saved)
        for what in ("auto", "manual"):
            assert screen(w, what) == "not_allowed", (rules, what)
        assert w.engine.snapshot("p") == before and w.calls == [] and w.saved == saved
    w = BWorld()
    w.engine.load_plans([boiler_plan()], boot=True)
    assert screen(w, "auto") == "not_ready" and w.calls == []


def test_screen_press_on_a_boiler_equals_the_button_intent():
    cases = [
        (heating, "manual", "on"),  # auto -> manual, the relay on
        (loaded, "manual", "off"),  # manual while manual
        (loaded, "auto", None),  # manual -> auto
        (heating, "auto", None),  # auto while auto
    ]
    for n, (setup, what, value) in enumerate(cases):
        a, b = setup(), setup()
        assert screen(a, what) is None, n
        b.press("auto") if what == "auto" else b.press("set", value)
        assert a.calls == b.calls and a.saved == b.saved, n
        assert a.engine.snapshot("p") == b.engine.snapshot("p"), n


def test_screen_press_of_a_user_without_control_permission_changes_nothing():
    """Review fix 1: allowed(entity) is asked for the relay, for auto and manual; a refusal is unauthorized."""
    w = heating()
    before, saved, calls = w.engine.snapshot("p"), list(w.saved), list(w.calls)
    asked = []

    def deny(eid):
        asked.append(eid)
        return False

    for what in ("auto", "manual"):
        assert w.engine.screen_press("p", "r", what, deny) == "unauthorized", what
    assert asked == ["switch.relay", "switch.relay"]
    assert w.engine.snapshot("p") == before and w.calls == calls and w.saved == saved
    assert w.engine.screen_press("p", "r", "manual", lambda e: e == "switch.relay") is None
    assert w.b()["mode"] == "manual"
