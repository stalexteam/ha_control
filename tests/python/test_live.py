"""Rules inside Home Assistant: LiveRuntime glue and the rules subscription (HA stubbed)."""

import asyncio
import datetime
import functools
import importlib
import importlib.util
import math
import sys
import time
import types
from pathlib import Path

import pytest

PKG = Path(__file__).resolve().parents[2] / "custom_components" / "plan_studio"
NAME = "ps_live_under_test"


def _module(name, **attrs):
    mod = types.ModuleType(name)
    mod.__dict__.update(attrs)
    return mod


ZONE = datetime.timezone(datetime.timedelta(hours=2), "TEST")  # stands for HA's configured zone
ADMIN = types.SimpleNamespace(is_admin=True)  # connection.user of an administrator
USER = types.SimpleNamespace(is_admin=False)


class Unauthorized(Exception):
    """Stands for homeassistant.exceptions.Unauthorized (HA answers it with an "unauthorized" error)."""


def _require_admin(fn):
    """As HA's websocket_api.require_admin: a connection whose user is not an administrator raises Unauthorized."""
    @functools.wraps(fn)
    def with_admin(hass, connection, msg):
        user = connection.user
        if user is None or not user.is_admin:
            raise Unauthorized()
        return fn(hass, connection, msg)

    return with_admin


def _mark(f):
    f._hass_callback = True
    return f


class Context:
    n = 0

    def __init__(self, user_id=None):
        Context.n += 1
        self.id = f"ctx{Context.n}"
        self.parent_id = None
        self.user_id = user_id


class FakeStates:
    def __init__(self):
        self.d = {}
        self.changed = {}

    def get(self, eid):
        v = self.d.get(eid)
        if v is None:
            return None
        at = self.changed.get(eid, 0.0)
        return types.SimpleNamespace(
            state=v, attributes={}, last_changed=datetime.datetime.fromtimestamp(at, datetime.timezone.utc)
        )


class FakeServices:
    def __init__(self):
        self.known = {("switch", "turn_off")}
        self.calls = []
        self.fail = None
        self.fail_first = False

    def has_service(self, domain, service):
        return (domain, service) in self.known

    async def async_call(self, domain, service, data, blocking=False, context=None):
        self.calls.append((domain, service, data, blocking, context))
        if self.fail or (self.fail_first and len(self.calls) == 1):
            raise RuntimeError(self.fail or "boom")


class CoreState:
    not_running = "NOT_RUNNING"
    starting = "STARTING"
    running = "RUNNING"


class FakeHass:
    def __init__(self):
        self.state = CoreState.running
        self.states = FakeStates()
        self.services = FakeServices()
        self.tasks = []
        self.task_args = []
        self.data = {"plan_studio": {}}

    def async_create_background_task(self, coro, name, eager_start=True):
        self.task_args.append((name, eager_start))
        task = asyncio.ensure_future(coro)
        self.tasks.append(task)
        return task


class FakePlans:
    def __init__(self, plans):
        self._plans = plans

    def plans(self):
        return self._plans


class FakeStore:
    contents: dict = {}  # storage key -> stored data (reset per test by the env fixture)
    saved: list = []  # (key, data) per async_delay_save
    flushed: list = []  # (key, data) per async_save

    def __init__(self, hass, version, key):
        self.key = key

    async def async_load(self):
        return FakeStore.contents.get(self.key)

    async def async_remove(self):
        pass

    async def async_save(self, data):
        FakeStore.contents[self.key] = data
        FakeStore.flushed.append((self.key, data))

    def async_delay_save(self, data_func, delay=0):
        FakeStore.saved.append((self.key, data_func()))


@pytest.fixture
def env(monkeypatch):
    tracked, later, cmds, started, reported, schemas = [], [], {}, [], [], {}
    FakeStore.contents, FakeStore.saved, FakeStore.flushed = {}, [], []

    def track(hass, ids, cb):
        entry = {"ids": list(ids), "cb": cb, "on": True}
        tracked.append(entry)
        return lambda: entry.__setitem__("on", False)

    def track_report(hass, ids, cb):
        entry = {"ids": list(ids), "cb": cb, "on": True}
        reported.append(entry)
        return lambda: entry.__setitem__("on", False)

    def call_later(hass, delay, action):
        assert getattr(action, "_hass_callback", False), "timer action must be a @callback"
        entry = {"delay": delay, "action": action, "on": True}
        later.append(entry)
        return lambda: entry.__setitem__("on", False)

    def at_started(hass, cb):
        assert getattr(cb, "_hass_callback", False), "the start action must be a @callback"
        entry = {"cb": cb, "on": True}
        started.append(entry)
        return lambda: entry.__setitem__("on", False)

    def command(schema):
        def deco(fn):
            t = next(v for k, v in schema.items() if str(k) == "type")
            cmds[t] = fn
            schemas[t] = schema
            return fn

        return deco

    ws = _module(
        "homeassistant.components.websocket_api",
        websocket_command=command,
        require_admin=_require_admin,
        async_response=lambda fn: fn,
        event_message=lambda i, ev: {"id": i, "type": "event", "event": ev},
        async_register_command=lambda hass, fn: None,
    )
    stubs = {
        "homeassistant": _module("homeassistant"),
        "homeassistant.components": _module("homeassistant.components", websocket_api=ws),
        "homeassistant.components.websocket_api": ws,
        "homeassistant.auth": _module("homeassistant.auth"),
        "homeassistant.auth.permissions": _module("homeassistant.auth.permissions"),
        "homeassistant.auth.permissions.const": _module("homeassistant.auth.permissions.const", POLICY_CONTROL="control"),
        "homeassistant.core": _module(
            "homeassistant.core",
            CALLBACK_TYPE=object, HomeAssistant=object, callback=_mark, Context=Context, CoreState=CoreState,
        ),
        "homeassistant.helpers": _module("homeassistant.helpers"),
        "homeassistant.helpers.event": _module(
            "homeassistant.helpers.event", async_track_state_change_event=track, async_track_state_report_event=track_report,
            async_call_later=call_later,
        ),
        "homeassistant.helpers.start": _module("homeassistant.helpers.start", async_at_started=at_started),
        "homeassistant.helpers.storage": _module("homeassistant.helpers.storage", Store=FakeStore),
        "homeassistant.util": _module("homeassistant.util"),
        "homeassistant.util.dt": _module(
            "homeassistant.util.dt",
            utcnow=lambda: datetime.datetime(2026, 1, 1, tzinfo=datetime.timezone.utc),
            utc_from_timestamp=lambda ts: datetime.datetime.fromtimestamp(ts, datetime.timezone.utc),
            as_local=lambda d: d.astimezone(ZONE),
        ),
        f"{NAME}.store": _module(f"{NAME}.store", PlanStore=object),
    }
    for k, v in stubs.items():
        monkeypatch.setitem(sys.modules, k, v)
    spec = importlib.util.spec_from_file_location(NAME, PKG / "__init__.py", submodule_search_locations=[str(PKG)])
    pkg = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, NAME, pkg)
    live_mod = importlib.import_module(f"{NAME}.live")
    ws_mod = importlib.import_module(f"{NAME}.websocket_api")
    yield types.SimpleNamespace(
        live=live_mod, ws=ws_mod, tracked=tracked, later=later, cmds=cmds, started=started, reported=reported, schemas=schemas
    )
    for name in [m for m in sys.modules if m.startswith(f"{NAME}.")]:
        sys.modules.pop(name, None)


def _plan(on_delay=0):
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [
            {
                "devices": [
                    dev("leak", "leak_sensor", {"leak": "binary_sensor.leak"}),
                    dev("sw", "socket", {"control": "switch.sock"}),
                ]
            }
        ],
        "rules": [
            {
                "id": "r1", "name": "R", "zoneId": None, "combine": "all", "onDelay": on_delay, "offDelay": 0,
                "inputs": [{"source": {"device": "leak"}}], "onTrue": [{"device": "sw", "do": "off"}], "onFalse": [],
            }
        ],
    }


async def _start(env, hass, plan=None):
    hass.states.d["binary_sensor.leak"] = "off"
    hass.states.d["switch.sock"] = "on"
    live = env.live.LiveRuntime(hass, FakePlans([plan or _plan()]))
    await live.async_start()
    return live


def test_state_change_reaches_engine_and_call_uses_own_context(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        assert "binary_sensor.leak" in env.tracked[-1]["ids"]
        ignored = []
        orig = live.runtime.ignore_context
        live.runtime.ignore_context = lambda cid: (ignored.append(cid), orig(cid))[1]
        hass.states.d["binary_sensor.leak"] = "on"
        ev = types.SimpleNamespace(
            data={"entity_id": "binary_sensor.leak", "old_state": None, "new_state": hass.states.get("binary_sensor.leak")},
            context=Context(),
        )
        env.tracked[-1]["cb"](ev)
        assert hass.services.calls == []  # the call is a task: no reentrancy
        await asyncio.gather(*hass.tasks)
        ((domain, service, data, blocking, ctx),) = hass.services.calls
        assert (domain, service, data, blocking) == ("switch", "turn_off", {"entity_id": "switch.sock"}, True)
        assert ignored == [ctx.id]
        assert [eager for _name, eager in hass.task_args] == [False]

    asyncio.run(go())


def test_failed_service_is_recorded(env):
    async def go():
        hass = FakeHass()
        hass.services.fail = "boom"
        live = await _start(env, hass)
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["reason"] == "service failed"
        assert trace["last"]["error"] == "waiting for target"

    asyncio.run(go())


def test_missing_service_fails_synchronously(env):
    async def go():
        hass = FakeHass()
        hass.services.known.clear()
        live = await _start(env, hass)
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert hass.tasks == []
        assert live.engine.snapshot("p1")["r1"]["reason"] == "service failed"

    asyncio.run(go())


def test_delay_timer_wraps_zero_arg_callback_and_stop_cancels_timers(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass, _plan(on_delay=5))
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        pending = [t for t in env.later if t["on"]]
        assert len(pending) == 1 and pending[0]["delay"] == 5
        pending[0]["on"] = False  # a fired timer is gone
        pending[0]["action"](datetime.datetime.now())  # async_call_later passes the time
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_stop_cancels_pending_rule_timer(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass, _plan(on_delay=5))
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert [t for t in env.later if t["on"]]
        await live.async_stop()
        assert not [t for t in env.later if t["on"]]

    asyncio.run(go())


def test_a_failed_start_stopped_without_saving_leaves_nothing_running_and_writes_no_store(env):
    """review-fixes-d S6: a start that failed after the rules were loaded (here: tracking) is stopped by the entry
    setup with save=False: the start waits are cancelled and the rules unloaded, and no store is written (a runtime
    that failed earlier may hold none of the stored states: an empty map would wipe them)."""
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        hass.states.d.update({"binary_sensor.leak": "on", "switch.sock": "on"})  # wet: a call waits for the start
        live = env.live.LiveRuntime(hass, FakePlans([_plan()]))

        def broken():
            raise RuntimeError("tracking failed")

        live.retrack = broken
        with pytest.raises(RuntimeError, match="tracking failed"):
            await live.async_start()
        assert [e for e in env.started if e["on"]] and live.engine.snapshot("p1")
        await live.async_stop(save=False)
        assert not [e for e in env.started if e["on"]] and live.engine.snapshot("p1") == {}
        assert FakeStore.flushed == []
        bare = env.live.LiveRuntime(hass, FakePlans([_plan()]))
        await bare.async_stop(save=False)  # a runtime that failed before it had an engine stops too
        assert FakeStore.flushed == []

    asyncio.run(go())


def test_rules_subscribe_sends_result_then_full_then_changes(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.data["plan_studio"]["live"] = live
        sent, subs = [], {}
        conn = types.SimpleNamespace(
            user=ADMIN,
            subscriptions=subs,
            send_result=lambda i, r=None: sent.append(("result", i)),
            send_message=lambda m: sent.append(("msg", m)),
            send_error=lambda i, code, text: sent.append(("error", code)),
        )
        env.ws.ws_rules_subscribe(hass, conn, {"id": 7, "plan_id": "p1"})
        assert sent[0] == ("result", 7)
        msg = sent[1][1]
        assert msg["id"] == 7 and msg["event"]["full"] is True and set(msg["event"]["rules"]) == {"r1"}
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert sent[2][1]["event"]["full"] is False
        subs[7]()
        n = len(sent)
        hass.states.d["binary_sensor.leak"] = "off"
        live.engine.handle_state("binary_sensor.leak")
        assert len(sent) == n
        hass.data["plan_studio"].pop("live")
        env.ws.ws_rules_subscribe(hass, conn, {"id": 8, "plan_id": "p1"})
        assert sent[-1] == ("error", "not_loaded")
        assert "plan_studio/rules/subscribe" in env.cmds

    asyncio.run(go())


def test_late_failure_of_an_older_firing_is_ignored(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.services.fail_first = True
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")  # firing 1, fails later
        hass.states.d["binary_sensor.leak"] = "off"
        live.engine.handle_state("binary_sensor.leak")
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")  # firing 2, succeeds
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def _boot_plan():
    p = _plan()
    p["levels"][0]["devices"].append(
        {"id": "sw2", "name": "sw2", "props": {"kind": "socket"}, "bindings": {"control": "switch.sock2"}}
    )
    p["rules"][0]["onTrue"].append({"device": "sw2", "do": "off"})
    p["rules"][0]["onFalse"] = [{"device": "sw", "do": "on"}]
    return p


async def _boot(env, hass, plan):
    """Start during bootstrap with a wet sensor: the rule fires at once, before HA has started."""
    hass.state = CoreState.not_running
    hass.states.d["switch.sock2"] = "on"
    live = await _start(env, hass, plan)
    hass.states.d["binary_sensor.leak"] = "on"
    live.engine.handle_state("binary_sensor.leak")
    return live


def _fire_started(env, hass):
    hass.state = CoreState.running
    for entry in [e for e in env.started if e["on"]]:
        entry["on"] = False
        entry["cb"](hass)


def test_calls_before_start_are_sent_once_after_start_in_order_with_own_contexts(env):
    async def go():
        hass = FakeHass()
        hass.services.known.clear()  # the switch platform is not set up yet
        live = await _boot(env, hass, _boot_plan())
        ignored = []
        orig = live.runtime.ignore_context
        live.runtime.ignore_context = lambda cid: (ignored.append(cid), orig(cid))[1]
        assert hass.tasks == [] and hass.services.calls == []
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"
        assert len([e for e in env.started if e["on"] and e["cb"].__name__ == "_started"]) == 1  # one for all deferred calls
        hass.services.known.add(("switch", "turn_off"))
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [(c[0], c[1], c[2]) for c in hass.services.calls] == [
            ("switch", "turn_off", {"entity_id": "switch.sock"}),
            ("switch", "turn_off", {"entity_id": "switch.sock2"}),
        ]
        assert ignored == [c[4].id for c in hass.services.calls]
        _fire_started(env, hass)  # nothing is sent twice
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def test_a_service_still_missing_after_start_is_reported(env):
    async def go():
        hass = FakeHass()
        hass.services.known.clear()
        live = await _boot(env, hass, _plan())
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert hass.services.calls == []
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["reason"] == "service failed"
        assert trace["last"]["error"] == "waiting for target"

    asyncio.run(go())


def test_a_stale_call_from_before_start_is_not_sent(env):
    async def go():
        hass = FakeHass()
        hass.services.known.add(("switch", "turn_on"))
        live = await _boot(env, hass, _boot_plan())
        hass.states.d["binary_sensor.leak"] = "off"
        live.engine.handle_state("binary_sensor.leak")  # a newer firing: switch.sock on
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [(c[0], c[1], c[2]) for c in hass.services.calls] == [("switch", "turn_on", {"entity_id": "switch.sock"})]

    asyncio.run(go())


def test_a_rule_changed_or_removed_before_start_sends_nothing(env):
    async def go():
        hass = FakeHass()
        plans = FakePlans([_plan()])
        hass.state = CoreState.not_running
        hass.states.d.update({"binary_sensor.leak": "on", "switch.sock": "on"})
        live = env.live.LiveRuntime(hass, plans)
        await live.async_start()  # the wet sensor fires at rule start
        changed = _plan(on_delay=3)
        plans._plans = [changed]
        live.reload()  # the changed rule restarts; its start firing is deferred again
        plans._plans = []
        live.reload()
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []

    asyncio.run(go())


def test_stop_before_start_drops_the_deferred_calls(env):
    async def go():
        hass = FakeHass()
        live = await _boot(env, hass, _plan())
        await live.async_stop()
        assert not [e for e in env.started if e["on"]]
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []

    asyncio.run(go())


# --- waiting for target and re-send -------------------------------------------


def _event(env, hass, eid, state):
    """Set a state and deliver its state_changed event through the tracked callback."""
    if state is None:
        hass.states.d.pop(eid, None)
    else:
        hass.states.d[eid] = state
    assert eid in env.tracked[-1]["ids"] and env.tracked[-1]["on"]
    ev = types.SimpleNamespace(
        data={"entity_id": eid, "old_state": None, "new_state": hass.states.get(eid)}, context=Context()
    )
    env.tracked[-1]["cb"](ev)


def test_rule_targets_are_tracked_and_retracked_on_reload(env):
    async def go():
        hass = FakeHass()
        plans = FakePlans([_plan()])
        live = env.live.LiveRuntime(hass, plans)
        await live.async_start()
        assert "switch.sock" in env.tracked[-1]["ids"]
        moved = _plan()
        moved["levels"][0]["devices"][1]["bindings"]["control"] = "switch.other"
        plans._plans = [moved]
        live.reload()
        ids = env.tracked[-1]["ids"]
        assert "switch.other" in ids and "switch.sock" not in ids

    asyncio.run(go())


def test_a_boot_call_finding_its_target_missing_is_resent_when_it_appears(env):
    async def go():
        hass = FakeHass()
        live = await _boot(env, hass, _plan())
        hass.states.d.pop("switch.sock")  # Zigbee2MQTT is not up yet
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1  # still sent: HA may accept it
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["reason"] == "target unavailable"
        assert trace["last"]["error"] == "waiting for target"
        _event(env, hass, "switch.sock", "unavailable")
        _event(env, hass, "switch.sock", "on")
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "ok" and "error" not in trace["last"]
        _event(env, hass, "switch.sock", "off")
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2

    asyncio.run(go())


def test_a_boot_call_whose_target_came_back_before_start_has_no_stale_error(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _start(env, hass)
        hass.states.d["switch.sock"] = "unavailable"
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")  # fires while the target is unavailable
        _event(env, hass, "switch.sock", "on")  # back before HA has started
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "ok" and "error" not in trace["last"]

    asyncio.run(go())


def test_a_late_failure_is_resent_when_the_target_reports(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.services.fail_first = True
        _event(env, hass, "binary_sensor.leak", "on")
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert live.engine.snapshot("p1")["r1"]["last"]["error"] == "waiting for target"
        _event(env, hass, "switch.sock", "on")
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert len(hass.services.calls) == 2
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def _held_plan():
    p = _plan()
    p["rules"][0]["inputs"] = [
        {"source": {"held": {"sources": [{"device": "leak"}], "state": "off", "seconds": 300}}}
    ]
    p["rules"][0]["onTrue"] = [{"device": "sw", "do": "off"}]
    return p


def _held_detail(live):
    return live.engine.snapshot("p1")["r1"]["inputs"][0]["detail"]


def test_local_time_uses_the_configured_zone_and_last_changed_is_read(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        assert live.engine._local(0).utcoffset() == datetime.timedelta(hours=2)
        assert live.engine._local(0).tzinfo is ZONE
        hass.states.changed["binary_sensor.leak"] = 1234.0
        assert live._changed_at("binary_sensor.leak") == 1234.0
        assert live._changed_at("sensor.none") is None

    asyncio.run(go())


def test_changed_at_is_long_ago_after_a_return_from_no_data(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        eid = "binary_sensor.leak"
        hass.states.changed[eid] = 1234.0

        def fire(old, new):
            hass.states.d[eid] = new
            env.tracked[-1]["cb"](types.SimpleNamespace(
                data={"entity_id": eid, "old_state": None if old is None else types.SimpleNamespace(
                    state=old, attributes={}, last_changed=None), "new_state": hass.states.get(eid)},
                context=Context(),
            ))

        assert live._changed_at(eid) == 1234.0  # no return seen
        fire("unavailable", "on")
        assert live._changed_at(eid) == -math.inf
        hass.states.changed[eid] = 2000.0
        fire("on", "off")  # a real change: its time counts again
        assert live._changed_at(eid) == 2000.0
        hass.states.changed[eid] = 3000.0
        fire("unknown", "off")
        assert live._changed_at(eid) == -math.inf

    asyncio.run(go())


def test_an_attribute_update_after_a_return_from_no_data_keeps_it_long_ago(env):
    """L2: an attribute-only update (same state value, same last_changed) keeps the return marker, so a changed rule
    saved later still counts the source of its Held input as held long ago (a return from no data never restarts it)."""
    async def go():
        hass = FakeHass()
        live = await _start(env, hass, _held_plan())
        eid = "binary_sensor.leak"

        def fire(old, new):
            hass.states.d[eid] = new
            env.tracked[-1]["cb"](types.SimpleNamespace(
                data={"entity_id": eid, "old_state": types.SimpleNamespace(state=old, attributes={}, last_changed=None),
                      "new_state": hass.states.get(eid)},
                context=Context(),
            ))

        hass.states.changed[eid] = datetime.datetime.now().timestamp()
        fire("unavailable", "off")  # back from no data now
        fire("off", "off")  # an attribute update: the value and last_changed stay
        assert live._changed_at(eid) == -math.inf
        live.engine.load_plans([])
        live.reload()  # the rule starts anew, as after a changed Save
        assert _held_detail(live) == "off 5 / 5 min"

    asyncio.run(go())


def test_held_at_ha_start_counts_as_held_long_ago(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.starting
        hass.states.changed["binary_sensor.leak"] = datetime.datetime.now().timestamp()
        live = await _start(env, hass, _held_plan())
        assert _held_detail(live) == "off 5 / 5 min"

    asyncio.run(go())


def test_first_load_after_ha_runs_and_an_entry_reload_use_last_changed(env):
    async def go():
        hass = FakeHass()
        hass.states.changed["binary_sensor.leak"] = datetime.datetime.now().timestamp()
        live = await _start(env, hass, _held_plan())  # first load while running: not a start
        assert _held_detail(live) != "off 5 / 5 min"
        hass2 = FakeHass()
        hass2.state = CoreState.starting
        hass2.states.changed["binary_sensor.leak"] = datetime.datetime.now().timestamp()
        live2 = await _start(env, hass2, _held_plan())
        hass2.state = CoreState.running
        live2._plans = FakePlans([_held_plan(), {"id": "p2", "levels": [], "rules": []}])
        live2.reload()  # an entry reload after the start is not a start; the unchanged rule keeps its state
        assert _held_detail(live2) == "off 5 / 5 min"
        live2.engine.load_plans([])
        live2.reload()  # changed rules are read again from last_changed
        assert _held_detail(live2) != "off 5 / 5 min"

    asyncio.run(go())


def test_time_input_timer_is_scheduled_on_the_loop_as_a_callback(env):
    async def go():
        hass = FakeHass()
        p = _plan()
        p["rules"][0]["inputs"] = [{"source": {"time": {"from": "08:00", "to": "09:30"}}}]
        await _start(env, hass, p)
        timers = [t for t in env.later if t["on"]]
        assert len(timers) == 1 and getattr(timers[0]["action"], "_hass_callback", False)

    asyncio.run(go())


# --- boiler rule ----------------------------------------------------------------

W = {"unit_of_measurement": "W"}
BOILER_KEY = "plan_studio.boiler"


def _boiler_plan(button_kind="smart_button"):
    def dev(i, kind, bindings, props=None):
        return {"id": i, "name": i, "props": {"kind": kind, **(props or {})}, "bindings": bindings}

    button = (
        dev("btn", "wall_switch", {"state": "switch.relay"}, {"autoByDoubleToggle": True})
        if button_kind == "wall_switch"
        else dev("btn", "smart_button", {"on": "sensor.act"})
    )
    return {
        "id": "p1",
        "levels": [
            {
                "devices": [
                    dev("b", "equipment", {"control": "switch.relay", "power": "sensor.bp"}, {"controllable": True}),
                    button,
                ]
            }
        ],
        "power": {"blocks": [{"id": "g", "kind": "grid", "power": "sensor.grid"}], "wires": []},
        "rules": [
            {
                "id": "r1", "name": "Boiler", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                "inputs": [], "onTrue": [], "onFalse": [],
                "boiler": {"device": "b", "button": "btn", "grid": {"block": "g", "limit": 3000, "nominal": 1400}},
            }
        ],
    }


async def _bstart(env, hass, plan, stored=None, clock=None):
    if stored is not None:
        FakeStore.contents[BOILER_KEY] = stored
    hass.services.known |= {("switch", "turn_on"), ("switch", "turn_off")}
    hass.states.d.update({"switch.relay": "off", "sensor.grid": "500", "sensor.bp": "0", "sensor.act": ""})
    live = env.live.LiveRuntime(hass, FakePlans([plan]))
    if clock is not None:  # the clock of the expected states: a person's flip comes after the bounce window
        live._now = lambda: clock[0]
    await live.async_start()
    return live


def _boiler_event(env, hass, eid, state, ctx=None, old="x"):
    hass.states.d[eid] = state
    new = hass.states.get(eid)
    new.attributes = W if eid in ("sensor.grid", "sensor.bp") else {}
    prev = types.SimpleNamespace(state=old, attributes={}, last_changed=new.last_changed)
    ev = types.SimpleNamespace(
        data={"entity_id": eid, "old_state": prev, "new_state": new}, context=ctx or Context()
    )
    env.tracked[-1]["cb"](ev)


def _bsaves():
    return [s for s in FakeStore.saved if s[0] == BOILER_KEY]


def test_boiler_entities_are_tracked(env):
    async def go():
        hass = FakeHass()
        await _bstart(env, hass, _boiler_plan())
        assert {"sensor.grid", "sensor.bp", "switch.relay"} <= set(env.tracked[-1]["ids"])

    asyncio.run(go())


def test_boiler_modes_load_before_the_first_load_and_save_on_change(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        assert live.engine.modes() == {"p1": {"r1": "auto"}}
        assert _bsaves() == []  # same as stored: nothing to save
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # -> manual
        assert _bsaves()[-1] == (BOILER_KEY, {"p1": {"r1": "manual"}})

    asyncio.run(go())


def test_boiler_stop_does_not_wipe_the_store(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        n = len(_bsaves())
        await live.async_stop()
        assert len(_bsaves()) == n

    asyncio.run(go())


def test_boiler_prunes_a_deleted_rule_in_the_store(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto", "gone": "auto"}})
        assert _bsaves()[-1] == (BOILER_KEY, {"p1": {"r1": "auto"}})
        assert live.engine.modes() == {"p1": {"r1": "auto"}}

    asyncio.run(go())


def test_boiler_restored_auto_runs_only_after_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] is None
        assert hass.services.calls == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "heating"
        assert [c[:3] for c in hass.services.calls] == [("switch", "turn_on", {"entity_id": "switch.relay"})]

    asyncio.run(go())


def test_boiler_no_start_wait_when_ha_already_runs(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "heating"

    asyncio.run(go())


def test_boiler_stop_cancels_the_start_wait(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _bstart(env, hass, _boiler_plan())
        await live.async_stop()
        assert not [e for e in env.started if e["on"]]

    asyncio.run(go())


def test_boiler_button_intent_reaches_the_engine(env):
    async def go():
        hass = FakeHass()
        await _bstart(env, hass, _boiler_plan())
        _boiler_event(env, hass, "sensor.act", "single")
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]  # toggle: relay off -> on, manual

    asyncio.run(go())


def test_boiler_status_events_are_not_intents(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan())
        seen = []
        live.engine.on_intent = lambda *a: seen.append(a)
        live._on_container("p1", "btn", {"status": "ok"})
        live._on_container("p1", "btn", {"action": "toggle"})
        assert len(seen) == 1

    asyncio.run(go())


def test_boiler_own_context_relay_change_is_not_a_take_over(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}}, clock=clock)
        await asyncio.gather(*hass.tasks)  # auto sent on
        ctx = hass.services.calls[-1][4]
        _boiler_event(env, hass, "switch.relay", "off", old="off")
        _boiler_event(env, hass, "switch.relay", "on", ctx=ctx, old="off")
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "auto"
        clock[0] = 3.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # a human
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "manual"

    asyncio.run(go())


def test_boiler_wall_switch_over_the_relay_is_a_set_and_a_double_toggle_is_auto(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _bstart(env, hass, _boiler_plan("wall_switch"), stored={"p1": {"r1": "auto"}}, clock=clock)
        await asyncio.gather(*hass.tasks)
        ctx = hass.services.calls[-1][4]
        _boiler_event(env, hass, "switch.relay", "on", ctx=ctx, old="off")
        mode = lambda: live.engine.snapshot("p1")["r1"]["boiler"]["mode"]  # noqa: E731
        clock[0] = 3.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # physical press: intent set off, manual
        assert mode() == "manual"
        _boiler_event(env, hass, "switch.relay", "on", old="off")  # second press: intent auto first, then the state
        assert mode() == "auto"  # the state change is not a take-over of the auto it just started
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_boiler_stop_flushes_the_current_modes(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # manual, save still pending
        await live.async_stop()
        assert [f for f in FakeStore.flushed if f[0] == BOILER_KEY] == [(BOILER_KEY, {"p1": {"r1": "manual"}})]

    asyncio.run(go())


def test_boiler_a_raising_intent_does_not_escape(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan())

        def boom(*a):
            raise RuntimeError("bug")

        live.engine.on_intent = boom
        live._on_container("p1", "btn", {"action": "toggle"})  # must not raise

    asyncio.run(go())


def test_boiler_intent_reaches_the_engine_before_the_state_change(env):
    """Three presses of a wall switch over the relay: the third is a repeated auto. Only with the intent first is
    the state change behind it no take-over, so the mode is never reported manual a second time."""
    async def go():
        hass, clock = FakeHass(), [0.0]
        await _bstart(env, hass, _boiler_plan("wall_switch"), stored={"p1": {"r1": "auto"}}, clock=clock)
        await asyncio.gather(*hass.tasks)
        _boiler_event(env, hass, "switch.relay", "on", ctx=hass.services.calls[-1][4], old="off")
        clock[0] = 3.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # set off -> manual
        _boiler_event(env, hass, "switch.relay", "on", old="off")  # double toggle -> auto
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # within the window again -> auto (repeated)
        assert [s[1]["p1"]["r1"] for s in _bsaves()] == ["manual", "auto"]

    asyncio.run(go())


# --- timed switch rule ----------------------------------------------------------

TIMED_KEY = "plan_studio.timed"


def _timed_plan(button_kind="smart_button"):
    def dev(i, kind, bindings, props=None):
        return {"id": i, "name": i, "props": {"kind": kind, **(props or {})}, "bindings": bindings}

    button = (
        dev("btn", "wall_switch", {"state": "switch.relay"})
        if button_kind == "wall_switch"
        else dev("btn", "smart_button", {"on": "sensor.act"})
    )
    return {
        "id": "p1",
        "levels": [{"devices": [dev("v", "socket", {"control": "switch.relay"}), button]}],
        "rules": [
            {
                "id": "r1", "name": "Vent", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                "inputs": [], "onTrue": [], "onFalse": [],
                "timed": {"button": "btn", "device": "v", "minutes": 15},
            }
        ],
    }


async def _tstart(env, hass, plan, stored=None, relay="off"):
    if stored is not None:
        FakeStore.contents[TIMED_KEY] = stored
    hass.services.known |= {("switch", "turn_on"), ("switch", "turn_off")}
    hass.states.d.update({"switch.relay": relay, "sensor.act": ""})
    live = env.live.LiveRuntime(hass, FakePlans([plan]))
    await live.async_start()
    return live


def _tsaves():
    return [s for s in FakeStore.saved if s[0] == TIMED_KEY]


def _tcalls(hass):
    return [c[1] for c in hass.services.calls]


def test_timed_runs_load_before_the_first_load_and_save_on_change(env):
    async def go():
        hass = FakeHass()
        until = time.time() + 600
        live = await _tstart(env, hass, _timed_plan(), stored={"p1": {"r1": until}}, relay="on")
        assert live.engine.runs() == {"p1": {"r1": until}}
        assert _tsaves() == []  # same as stored: nothing to save
        assert [e for e in env.later if e["on"]]  # re-armed at once: HA already runs
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "off"})  # stop
        await asyncio.gather(*hass.tasks)
        assert _tsaves()[-1] == (TIMED_KEY, {}) and _tcalls(hass) == ["turn_off"]

    asyncio.run(go())


def test_timed_button_intent_starts_a_run_and_saves_it(env):
    async def go():
        hass = FakeHass()
        live = await _tstart(env, hass, _timed_plan())
        _boiler_event(env, hass, "sensor.act", "single")  # toggle = start
        await asyncio.gather(*hass.tasks)
        assert _tcalls(hass) == ["turn_on"]
        assert list(_tsaves()[-1][1]["p1"]) == ["r1"] and live.engine.snapshot("p1")["r1"]["verdict"] is True

    asyncio.run(go())


def test_timed_stop_flushes_the_runs_ignores_later_reports_and_keeps_the_device(env):
    async def go():
        hass = FakeHass()
        live = await _tstart(env, hass, _timed_plan())
        live.engine.on_intent("p1", "btn", {"action": "toggle"})
        await asyncio.gather(*hass.tasks)
        runs = live.engine.runs()
        n = len(_tsaves())
        await live.async_stop()
        await asyncio.gather(*hass.tasks)
        assert (TIMED_KEY, runs) in FakeStore.flushed and FakeStore.contents[TIMED_KEY] == runs
        assert len(_tsaves()) == n  # the stop's own load is not saved
        assert _tcalls(hass) == ["turn_on"]  # no final command at stop
        assert not [e for e in env.later if e["on"]]

    asyncio.run(go())


def test_timed_entry_reload_restores_the_run(env):
    async def go():
        hass = FakeHass()
        live = await _tstart(env, hass, _timed_plan())
        live.engine.on_intent("p1", "btn", {"action": "toggle"})
        await live.async_stop()
        live2 = env.live.LiveRuntime(hass, FakePlans([_timed_plan()]))
        await live2.async_start()
        assert live2.engine.runs() == FakeStore.contents[TIMED_KEY] and live2.engine.runs()

    asyncio.run(go())


def test_timed_restored_expired_run_ends_only_after_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _tstart(env, hass, _timed_plan(), stored={"p1": {"r1": 1.0}}, relay="on")
        assert live.engine.snapshot("p1")["r1"]["verdict"] is True and hass.services.calls == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert _tcalls(hass) == ["turn_off"] and live.engine.runs() == {}
        assert _tsaves()[-1] == (TIMED_KEY, {})

    asyncio.run(go())


def test_timed_restored_live_run_rearms_after_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        await _tstart(env, hass, _timed_plan(), stored={"p1": {"r1": time.time() + 300}}, relay="on")
        assert not [e for e in env.later if e["on"]]
        _fire_started(env, hass)
        timers = [e for e in env.later if e["on"]]
        assert len(timers) == 1 and 290 < timers[0]["delay"] <= 300 and hass.services.calls == []

    asyncio.run(go())


def test_timed_relay_as_the_button_switched_on_by_hand_runs_without_a_command(env):
    """Spec 8: the intent reaches the engine before the device change of the same event."""
    async def go():
        hass = FakeHass()
        live = await _tstart(env, hass, _timed_plan("wall_switch"))
        _boiler_event(env, hass, "switch.relay", "on", old="off")  # the person switches the light on
        await asyncio.gather(*hass.tasks)
        trace = live.engine.snapshot("p1")["r1"]
        assert hass.services.calls == [] and trace["timed"]["running"] is True
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # switched off by hand: a stop, already off
        await asyncio.gather(*hass.tasks)
        trace = live.engine.snapshot("p1")["r1"]
        assert hass.services.calls == [] and trace["timed"]["running"] is False
        assert trace["last"]["reason"] == "button stop" and trace["last"]["sent"] is False

    asyncio.run(go())


def test_boiler_stop_sends_no_relay_command(env):
    async def go():
        hass = FakeHass()
        live = await _bstart(env, hass, _boiler_plan(), stored={"p1": {"r1": "auto"}})
        await asyncio.gather(*hass.tasks)  # auto sent on
        _boiler_event(env, hass, "switch.relay", "on", ctx=hass.services.calls[-1][4], old="off")
        n = len(hass.services.calls)
        await live.async_stop()
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == n

    asyncio.run(go())


# --- outside light rule ------------------------------------------------------------

OUTSIDE_KEY = "plan_studio.outside"


def _outside_plan():
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [{"devices": [dev("ext", "wall_light", {"control": "switch.ext"}),
                                dev("ls", "illuminance_sensor", {"illuminance": "sensor.lux"})]}],
        "rules": [
            {
                "id": "r1", "name": "Outside", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                "inputs": [], "onTrue": [], "onFalse": [],
                # no lux data (FakeStates has no unit): night by the flag
                "outside": {"light": "ext", "sensor": "ls", "noDataNight": True, "pause": 30},
            }
        ],
    }


async def _ostart(env, hass, stored=None, light="on"):
    if stored is not None:
        FakeStore.contents[OUTSIDE_KEY] = stored
    hass.services.known |= {("switch", "turn_on"), ("switch", "turn_off")}
    hass.states.d.update({"switch.ext": light, "sensor.lux": "unavailable"})
    live = env.live.LiveRuntime(hass, FakePlans([_outside_plan()]))
    await live.async_start()
    return live


def _osaves():
    return [s for s in FakeStore.saved if s[0] == OUTSIDE_KEY]


def test_outside_pause_loads_before_the_first_load_and_saves_on_change(env):
    async def go():
        hass = FakeHass()
        until = time.time() + 600
        live = await _ostart(env, hass, stored={"p1": {"r1": until}}, light="off")
        assert live.engine.pauses() == {"p1": {"r1": until}} and _osaves() == []
        assert live.engine.snapshot("p1")["r1"]["outside"]["pausedUntil"] == int(until * 1000)
        assert hass.services.calls == [] and [e for e in env.later if e["on"]]  # HA runs: the end is armed at once

    asyncio.run(go())


def test_outside_manual_switch_pauses_and_saves(env):
    async def go():
        hass = FakeHass()
        live = await _ostart(env, hass)
        await asyncio.gather(*hass.tasks)
        _boiler_event(env, hass, "switch.ext", "off", old="on")  # a person, foreign context
        await asyncio.gather(*hass.tasks)
        (key, saved), = _osaves()
        assert key == OUTSIDE_KEY and list(saved["p1"]) == ["r1"] and live.engine.pauses() == saved
        assert [c[1] for c in hass.services.calls] == ["turn_on"]  # the start's on only

    asyncio.run(go())


def test_outside_stop_flushes_the_pauses_and_ignores_later_reports(env):
    async def go():
        hass = FakeHass()
        live = await _ostart(env, hass)
        _boiler_event(env, hass, "switch.ext", "off", old="on")
        pauses = live.engine.pauses()
        n = len(_osaves())
        await live.async_stop()
        assert (OUTSIDE_KEY, pauses) in FakeStore.flushed and FakeStore.contents[OUTSIDE_KEY] == pauses
        assert len(_osaves()) == n and not [e for e in env.later if e["on"]]
        live2 = env.live.LiveRuntime(hass, FakePlans([_outside_plan()]))  # an entry reload restores it
        await live2.async_start()
        assert live2.engine.pauses() == pauses

    asyncio.run(go())


def test_outside_restored_pause_is_armed_only_after_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _ostart(env, hass, stored={"p1": {"r1": time.time() + 300}}, light="off")
        assert not [e for e in env.later if e["on"]] and hass.services.calls == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        timers = [e for e in env.later if e["on"]]
        assert len(timers) == 1 and 290 < timers[0]["delay"] <= 300 and hass.services.calls == []
        assert live.engine.pauses()

    asyncio.run(go())


def test_outside_restored_expired_pause_applies_the_want_after_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _ostart(env, hass, stored={"p1": {"r1": 1.0}}, light="off")
        assert hass.services.calls == [] and hass.tasks == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] and live.engine.pauses() == {}
        assert _osaves()[-1] == (OUTSIDE_KEY, {})

    asyncio.run(go())


# --- light motion control rule ------------------------------------------------------

MOTION_KEY = "plan_studio.motion_light"


def _motion_plan():
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [{"devices": [dev("lamp", "ceiling_light", {"control": "light.k"}),
                                dev("pir", "motion_sensor", {"motion": "binary_sensor.pir"}),
                                dev("btn", "smart_button", {"action": "sensor.act"})]}],
        "rules": [
            {
                "id": "r1", "name": "Kitchen", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 180,
                "inputs": [], "onTrue": [], "onFalse": [],
                "motionLight": {"light": "lamp", "sensors": ["pir"], "minOn": 0, "buttons": ["btn"], "autoAfter": 0},
            }
        ],
    }


async def _mstart(env, hass, stored=None, light="off", pir="off"):
    if stored is not None:
        FakeStore.contents[MOTION_KEY] = stored
    hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
    hass.states.d.update({"light.k": light, "binary_sensor.pir": pir})
    # the sensor's last_changed: now (a fake state otherwise dates from 1970, a motion sensor reading on is stuck)
    hass.states.changed.setdefault("binary_sensor.pir", time.time())
    live = env.live.LiveRuntime(hass, FakePlans([_motion_plan()]))
    await live.async_start()
    return live


def _msaves():
    return [s for s in FakeStore.saved if s[0] == MOTION_KEY]


def test_motion_mode_loads_before_the_first_load_and_saves_on_change(env):
    async def go():
        hass = FakeHass()
        stored = {"p1": {"r1": {"mode": "manual", "since": time.time(), "by": "button"}}}
        live = await _mstart(env, hass, stored=stored, pir="on")
        assert live.engine.motion_modes() == stored and _msaves() == []
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "manual" and hass.services.calls == []

    asyncio.run(go())


def test_motion_manual_switch_saves_the_mode(env):
    async def go():
        hass = FakeHass()
        live = await _mstart(env, hass)
        assert "binary_sensor.pir" in env.tracked[-1]["ids"] and "light.k" in env.tracked[-1]["ids"]
        _boiler_event(env, hass, "light.k", "on", old="off")  # a person, foreign context: never the mode
        await asyncio.gather(*hass.tasks)
        assert _msaves() == [] and live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "auto"
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # the button: manual
        await asyncio.gather(*hass.tasks)
        (key, saved), = _msaves()
        assert key == MOTION_KEY and saved == live.engine.motion_modes() and saved["p1"]["r1"]["mode"] == "manual"
        assert [c[1] for c in hass.services.calls] == ["turn_off"]

    asyncio.run(go())


def test_motion_stop_flushes_the_modes_and_an_entry_reload_restores_them(env):
    async def go():
        hass = FakeHass()
        live = await _mstart(env, hass)
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # manual
        modes = live.engine.motion_modes()
        assert modes["p1"]["r1"]["mode"] == "manual"
        n = len(_msaves())
        await live.async_stop()
        assert (MOTION_KEY, modes) in FakeStore.flushed and FakeStore.contents[MOTION_KEY] == modes
        assert len(_msaves()) == n and not [e for e in env.later if e["on"]]
        live2 = env.live.LiveRuntime(hass, FakePlans([_motion_plan()]))
        await live2.async_start()
        assert live2.engine.motion_modes() == modes

    asyncio.run(go())


def test_motion_restored_auto_waits_for_ha_started(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        live = await _mstart(env, hass, pir="on")
        assert hass.services.calls == [] and hass.tasks == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        assert live.engine.snapshot("p1")["r1"]["verdict"] is True

    asyncio.run(go())


def _armed(env, delay):
    return [t for t in env.later if t["on"] and abs(t["delay"] - delay) < 1e-6]


def test_a_stuck_motion_sensor_counts_from_last_changed_and_from_a_return_from_no_data(env):
    """0.31.0 (owner decisions §5): a motion sensor of a Light motion control rule reading motion counts from HA's
    last_changed of its state; one back from no data reading motion counts from the return (a Held input takes that
    return as changed long ago: _changed_at, -inf). A report of the unchanged state is not delivered to the rules."""
    async def go():
        clock = [10_000.0]
        env.live.time = types.SimpleNamespace(time=lambda: clock[0], monotonic=lambda: clock[0])
        hass = FakeHass()
        pir = "binary_sensor.pir"
        hass.states.changed[pir] = 9_000.0  # reads motion since 1000 s before the runtime starts
        live = await _mstart(env, hass, pir="on")
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        (wake,) = _armed(env, 200)  # 1200 s after last_changed
        seen = []
        live.engine.handle_state = lambda *a, **k: seen.append(a)
        env.reported[-1]["cb"](_ev(pir, _st("on", 10_050)))  # the same state reported again: the statistics only
        assert seen == [] and wake["on"]
        del live.engine.handle_state
        clock[0] = hass.states.changed[pir] = 10_100.0
        _boiler_event(env, hass, pir, "unavailable", old="on")
        assert not wake["on"]
        clock[0] = hass.states.changed[pir] = 10_110.0
        _boiler_event(env, hass, pir, "on", old="unavailable")  # back reading motion
        assert live._changed_at(pir) == -math.inf
        (wake,) = _armed(env, 1200)  # from the return
        tr = live.engine.snapshot("p1")["r1"]
        assert tr["motionLight"]["sensors"][0]["state"] == "on" and "pending" not in tr
        clock[0] = 11_310.0
        wake["on"] = False
        wake["action"](datetime.datetime.now())
        tr = live.engine.snapshot("p1")["r1"]
        assert tr["motionLight"]["sensors"][0]["state"] == "stuck" and tr["pending"]["at"] == 11_490_000

    asyncio.run(go())


def test_info_answers_the_manifest_version(env):
    sent = []
    hass = FakeHass()
    hass.data["plan_studio"]["manifest_version"] = "9.8.7"
    conn = types.SimpleNamespace(send_result=lambda i, r=None: sent.append((i, r)))
    env.ws.ws_info(hass, conn, {"id": 3})
    assert sent == [(3, {"version": "9.8.7"})]
    assert "plan_studio/info" in env.cmds


def test_reading_plans_and_readings_needs_an_administrator_info_does_not(env):
    """0.31.0 (owner decisions §3): plans/list, plans/get and readings/get are admin-only; info stays open."""
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.data["plan_studio"]["live"] = live
        hass.data["plan_studio"]["store"] = types.SimpleNamespace(
            list=lambda: [{"id": "p1", "name": "P", "revision": 1}], get=lambda pid: {"id": pid})
        hass.data["plan_studio"]["manifest_version"] = "9.8.7"
        reads = [("plan_studio/plans/list", {"id": 1}), ("plan_studio/plans/get", {"id": 2, "plan_id": "p1"}),
                 ("plan_studio/readings/get", {"id": 3, "entity_ids": ["sensor.a"]})]
        sent = []
        for user in (USER, None):
            conn = types.SimpleNamespace(user=user, send_result=lambda i, r=None: sent.append((i, r)),
                                         send_error=lambda *a: sent.append(a))
            for t, msg in reads:
                with pytest.raises(Unauthorized):
                    env.cmds[t](hass, conn, msg)
            assert sent == []
            env.cmds["plan_studio/info"](hass, conn, {"id": 4})
            assert sent == [(4, {"version": "9.8.7"})]
            sent.clear()
        conn = types.SimpleNamespace(user=ADMIN, send_result=lambda i, r=None: sent.append((i, r)),
                                     send_error=lambda *a: sent.append(a))
        for t, msg in reads:
            env.cmds[t](hass, conn, msg)
        assert isinstance(sent[2][1].pop("now"), int)  # the server time (test_readings_get_command)
        assert sent == [(1, {"plans": [{"id": "p1", "name": "P", "revision": 1}]}), (2, {"plan": {"id": "p1"}}),
                        (3, {"readings": {"sensor.a": {"last": None, "period": None, "count": 0}}})]

    asyncio.run(go())


ADMIN_ONLY = [
    ("plan_studio/plans/list", {}),
    ("plan_studio/plans/get", {"plan_id": "p1"}),
    ("plan_studio/plans/save", {"plan": {"id": "p1"}, "expected_revision": 1, "force": False}),
    ("plan_studio/plans/delete", {"plan_id": "p1"}),
    ("plan_studio/readings/get", {"entity_ids": ["sensor.a"]}),
    ("plan_studio/power/subscribe", {"plan_id": "p1", "power": {}, "devices": {}}),
    ("plan_studio/power/set_position", {"plan_id": "p1", "block_id": "b", "position": "A"}),
]
OPEN_TO_ALL = [
    ("plan_studio/info", {}),
    ("plan_studio/view/plans", {}),
    ("plan_studio/view/subscribe", {"plan_id": "p1"}),
    ("plan_studio/view/power/subscribe", {"plan_id": "p1"}),
    ("plan_studio/containers/subscribe", {"plan_id": "p1"}),
    ("plan_studio/rules/subscribe", {"plan_id": "p1"}),
    ("plan_studio/virtual/subscribe", {"plan_id": "p1"}),
    ("plan_studio/device/command", {"plan_id": "p1", "device_id": "sw", "do": "toggle"}),
    ("plan_studio/rule/press", {"plan_id": "p1", "rule_id": "r1", "do": "auto"}),
]


@pytest.mark.parametrize("command,msg", ADMIN_ONLY, ids=[c for c, _ in ADMIN_ONLY])
def test_a_non_admin_user_is_refused_the_admin_only_commands(env, command, msg):
    """Pins the require_admin decorators of the commands that carry the plans, the power schematic and the readings."""
    async def go():
        conn = types.SimpleNamespace(user=types.SimpleNamespace(is_admin=False, id="u7"))
        with pytest.raises(Unauthorized):
            call = env.cmds[command](FakeHass(), conn, {"id": 1, "type": command, **msg})
            if asyncio.iscoroutine(call):
                await call

    asyncio.run(go())


@pytest.mark.parametrize("command,msg", OPEN_TO_ALL, ids=[c for c, _ in OPEN_TO_ALL])
def test_a_non_admin_user_is_answered_by_the_open_commands(env, command, msg):
    """The dashboard cards' commands (and the live subscriptions) work for any user; the view frame holds no power."""
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.data["plan_studio"]["live"] = live
        hass.data["plan_studio"]["manifest_version"] = "9.8.7"
        plan = {"id": "p1", "name": "P", "revision": 1, "levels": [], "rules": []}
        hass.data["plan_studio"]["store"] = types.SimpleNamespace(
            plans=lambda: [plan], list=lambda: [{"id": "p1", "name": "P", "revision": 1}], get=lambda pid: dict(plan),
            subscribe=lambda cb: (lambda: None))
        out = []
        conn = types.SimpleNamespace(
            user=types.SimpleNamespace(is_admin=False, id="u7", permissions=_Perms(True)), subscriptions={},
            send_result=lambda i, r=None: out.append(("result", r)),
            send_error=lambda i, code, text: out.append(("error", code)),
            send_message=lambda m: out.append(("message", m["event"])))
        call = env.cmds[command](hass, conn, {"id": 1, "type": command, **msg})
        if asyncio.iscoroutine(call):
            await call
        assert out and not [o for o in out if o[0] == "error" and o[1] == "unauthorized"]
        for kind, body in out:
            if kind == "message" and "plan" in body:
                assert body["plan"]["id"] == "p1" and "power" not in body and "power" not in body["plan"]
        if command == "plan_studio/view/subscribe":
            assert [o for o in out if o[0] == "message" and o[1]["plan"]["id"] == "p1"]  # the first frame
        if command == "plan_studio/view/power/subscribe":  # the first event: the saved plan has no schematic
            assert [o for o in out if o[0] == "message"] == [("message", {
                "version": "9.8.7", "view": {"id": "p1", "name": "P", "revision": 1, "power": None, "devices": []},
                "frame": None})]

    asyncio.run(go())


class PlanStore:
    """The plan store of the view subscriptions: list / get / subscribe, `fire` stands for a save or delete."""

    def __init__(self, plans: dict) -> None:
        self.plans = plans
        self.listeners = []

    def list(self):
        return [{"id": k, "name": v.get("name", ""), "revision": v.get("revision", 0)} for k, v in self.plans.items()]

    def get(self, pid):
        return self.plans.get(pid)

    def subscribe(self, cb):
        self.listeners.append(cb)
        return lambda: self.listeners.remove(cb)

    def fire(self, pid):
        for cb in list(self.listeners):
            cb(pid)


def _power_view_plan(grid="sensor.grid_w", revision=1):
    """A saved plan whose schematic is a grid feeding a socket that is not on the plan."""
    pc = {"id": "pc", "name": "PC", "placement": {"mode": "none"}, "props": {"kind": "socket"},
          "bindings": {"power": "sensor.pc_w", "control": "switch.pc"}}
    return {"id": "p1", "name": "Home", "revision": revision, "levels": [{"id": "l", "devices": [pc]}], "rules": [],
            "power": {"blocks": [{"id": "g", "kind": "grid", "power": grid},
                                 {"id": "b", "kind": "device", "deviceId": "pc"}],
                      "wires": [{"id": "w", "from": {"block": "g", "port": "OUT"},
                                 "to": {"block": "b", "port": "IN"}}]}}


async def _power_view_env(env, store):
    hass = FakeHass()
    live = await _start(env, hass)  # the runtime's own saved plans have no schematic: tracking shows the subscription
    hass.data["plan_studio"].update(live=live, manifest_version="9.8.7", store=store)
    hass.states.d.update({"sensor.grid_w": "500", "sensor.pc_w": "120", "switch.pc": "on", "sensor.grid2": "700"})
    out = []
    conn = types.SimpleNamespace(
        user=types.SimpleNamespace(is_admin=False, id="u7"), subscriptions={},
        send_result=lambda i, r=None: out.append(("result", i, r)),
        send_error=lambda i, code, text: out.append(("error", i, code)),
        send_message=lambda m: out.append(("event", m["id"], m["event"])))
    return hass, live, conn, out


def test_view_power_subscription_streams_the_saved_schematic(env):
    """Review Focus 1-3 through the command: a non-admin gets the saved schematic's view and frames (a schematic in the
    message is never read), a save replaces the hub subscription and the tracking follows, the end releases all."""
    async def go():
        store = PlanStore({"p1": _power_view_plan()})
        hass, live, conn, out = await _power_view_env(env, store)
        own = {"blocks": [{"id": "x", "kind": "grid", "power": "sensor.evil"}], "wires": []}
        env.cmds["plan_studio/view/power/subscribe"](hass, conn, {
            "id": 5, "type": "plan_studio/view/power/subscribe", "plan_id": "p1", "power": own,
            "devices": {"x": {"power": "sensor.evil"}}})
        assert out[0] == ("result", 5, None)
        (_, i, first), = out[1:]
        assert i == 5 and set(first) == {"version", "view", "frame"} and first["version"] == "9.8.7"
        assert first["view"]["power"] == _power_view_plan()["power"]
        assert [d["id"] for d in first["view"]["devices"]] == ["pc"]
        assert first["frame"]["wires"]["w"] == {"power": 500.0, "state": "live"}
        assert first["frame"]["blocks"]["b"] == {"power": 120.0, "switch": "on"}
        assert live.power.entity_ids() == {"sensor.grid_w", "sensor.pc_w", "switch.pc"}
        assert {"sensor.grid_w", "sensor.pc_w", "switch.pc"} <= set(env.tracked[-1]["ids"])
        assert "sensor.evil" not in env.tracked[-1]["ids"] and len(store.listeners) == 1

        hass.states.d["sensor.grid_w"] = "650"  # a state change: a frame alone
        env.tracked[-1]["cb"](_ev("sensor.grid_w", hass.states.get("sensor.grid_w")))
        assert out[-1][2] == {"version": "9.8.7", "frame": out[-1][2]["frame"]}
        assert out[-1][2]["frame"]["wires"]["w"]["power"] == 650.0

        store.plans["p1"] = _power_view_plan(grid="sensor.grid2", revision=2)  # the admin saves a changed schematic
        store.fire("p1")
        event = out[-1][2]
        assert set(event) == {"version", "view", "frame"} and event["view"]["revision"] == 2
        assert event["frame"]["wires"]["w"]["power"] == 700.0
        assert live.power.entity_ids() == {"sensor.grid2", "sensor.pc_w", "switch.pc"}
        assert "sensor.grid2" in env.tracked[-1]["ids"] and "sensor.grid_w" not in env.tracked[-1]["ids"]

        n = len(out)
        conn.subscriptions[5]()  # unsubscribe / connection close
        assert live.power.entity_ids() == set() and store.listeners == []
        assert not {"sensor.grid2", "sensor.pc_w", "switch.pc"} & set(env.tracked[-1]["ids"])
        store.fire("p1")
        assert len(out) == n

    asyncio.run(go())


def test_view_power_subscription_takes_only_a_plan_id(env):
    """Review Focus 1: the command's schema has no room for a schematic or devices of the client's own."""
    import voluptuous as vol
    schema = vol.Schema(env.schemas["plan_studio/view/power/subscribe"])
    schema({"type": "plan_studio/view/power/subscribe"})
    schema({"type": "plan_studio/view/power/subscribe", "plan_id": "p1"})
    for extra in ({"power": {"blocks": [], "wires": []}}, {"devices": {}}):
        with pytest.raises(vol.Invalid):
            schema({"type": "plan_studio/view/power/subscribe", "plan_id": "p1", **extra})


def test_view_power_subscription_without_a_live_runtime(env):
    hass = FakeHass()
    store = PlanStore({"p1": _power_view_plan()})
    hass.data["plan_studio"].update(manifest_version="9.8.7", store=store)
    out = []
    conn = types.SimpleNamespace(user=USER, subscriptions={}, send_result=lambda *a: out.append(("result",) + a),
                                 send_error=lambda i, code, text: out.append(("error", i, code)),
                                 send_message=lambda m: out.append(("event", m)))
    env.cmds["plan_studio/view/power/subscribe"](hass, conn, {"id": 2, "plan_id": "p1"})
    assert out == [("error", 2, "not_loaded")] and conn.subscriptions == {} and store.listeners == []


def _ev(eid, new, old=None):
    return types.SimpleNamespace(data={"entity_id": eid, "old_state": old, "new_state": new}, context=Context())


def _st(state, at):
    d = datetime.datetime.fromtimestamp(at, datetime.timezone.utc)
    return types.SimpleNamespace(state=state, attributes={}, last_changed=d, last_updated=d, last_reported=d)


def test_readings_fed_by_state_change_and_state_report(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        eid = "binary_sensor.leak"
        assert env.reported[-1]["ids"] == env.tracked[-1]["ids"]
        env.tracked[-1]["cb"](_ev(eid, _st("on", 100)))
        env.reported[-1]["cb"](_ev(eid, _st("on", 105)))
        assert live.readings.stats(eid) == {"last": 105000, "period": None, "count": 2}
        env.reported[-1]["cb"](_ev(eid, _st("unavailable", 106)))
        assert live.readings.stats(eid)["count"] == 2

    asyncio.run(go())


def test_engine_reads_the_report_statistics(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        for at in (100, 105, 110, 115):
            live.readings.report("sensor.grid", "500", at)
        assert live.engine._reports("sensor.grid") == (115, 5)
        assert live.engine._reports("sensor.none") == (None, None)

    asyncio.run(go())


def test_state_report_does_not_reach_engine_or_power(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        seen = []
        live.engine.handle_state = lambda *a, **k: seen.append(a)
        live.power.handle_state = lambda *a, **k: seen.append(a)
        live.runtime.handle_state = lambda *a, **k: seen.append(a)
        env.reported[-1]["cb"](_ev("binary_sensor.leak", _st("off", 100)))
        assert seen == []
        env.tracked[-1]["cb"](_ev("binary_sensor.leak", _st("off", 101)))
        assert len(seen) == 3

    asyncio.run(go())


def test_saved_plan_power_schematic_entities_are_tracked_without_subscription(env):
    async def go():
        hass = FakeHass()
        plan = _plan()
        plan["power"] = {"blocks": [{"id": "g", "kind": "grid", "power": "sensor.grid_w", "voltage": "sensor.grid_v"},
                                    {"id": "d", "kind": "device", "deviceId": "pc"}]}
        plan["levels"][0]["devices"].append(
            {"id": "pc", "name": "pc", "props": {"kind": "socket"}, "bindings": {"power": "sensor.pc_w", "control": "switch.pc"}}
        )
        live = await _start(env, hass, plan)
        ids = env.tracked[-1]["ids"]
        for e in ("sensor.grid_w", "sensor.grid_v", "sensor.pc_w"):
            assert e in ids and e in env.reported[-1]["ids"]
        live.readings.report("sensor.stale", "1", 1.0)
        live.retrack()
        assert live.readings.last("sensor.stale") is None

    asyncio.run(go())


def test_a_tracked_entity_keeps_its_history_across_retrack(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        eid = "binary_sensor.leak"
        for at in (100, 105, 110):
            env.reported[-1]["cb"](_ev(eid, _st("off", at)))
        live.retrack()
        assert live.readings.stats(eid)["count"] == 3

    asyncio.run(go())


def test_a_failing_report_does_not_block_the_event(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        seen = []
        live.engine.handle_state = lambda *a, **k: seen.append("engine")
        live.power.handle_state = lambda *a, **k: seen.append("power")
        live.runtime.handle_state = lambda *a, **k: seen.append("runtime")
        junk = types.SimpleNamespace(state="on", attributes={}, last_changed=None, last_updated="x", last_reported="x")
        env.tracked[-1]["cb"](_ev("binary_sensor.leak", junk))  # "x".timestamp() raises
        assert seen == ["runtime", "power", "engine"]

    asyncio.run(go())


def test_retrack_and_stop_untrack_both_trackers(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        live.retrack()
        assert [e["on"] for e in env.tracked] == [False, True] and [e["on"] for e in env.reported] == [False, True]
        await live.async_stop()
        assert not env.tracked[-1]["on"] and not env.reported[-1]["on"]

    asyncio.run(go())


def test_readings_get_command(env):
    async def go():
        hass = FakeHass()
        live = await _start(env, hass)
        hass.data["plan_studio"]["live"] = live
        live.readings.report("sensor.a", "1", 10.0)
        sent = []
        conn = types.SimpleNamespace(user=ADMIN, send_result=lambda i, r=None: sent.append((i, r)),
                                     send_error=lambda *a: sent.append(a))
        before = time.time() * 1000
        env.cmds["plan_studio/readings/get"](hass, conn, {"id": 7, "entity_ids": ["sensor.a", "sensor.b"]})
        after = time.time() * 1000
        now = sent[0][1].pop("now")  # review-fixes-d S8: the server time (epoch ms) the panel takes the ages from
        assert isinstance(now, int) and before - 1 <= now <= after + 1
        assert sent == [(7, {"readings": {
            "sensor.a": {"last": 10000, "period": None, "count": 1},
            "sensor.b": {"last": None, "period": None, "count": 0},
        }})]
        import voluptuous as vol
        schema = vol.Schema(env.schemas["plan_studio/readings/get"])
        schema({"type": "plan_studio/readings/get", "entity_ids": ["x"] * 200})
        with pytest.raises(vol.Invalid):
            schema({"type": "plan_studio/readings/get", "entity_ids": ["x"] * 201})

    asyncio.run(go())


# --- expected state of commanded entities ("our optimistic") ---------------------------


def _ws_plan():
    """A wet sensor switches a socket on; a wall switch container reads the same relay (its presses are intents)."""
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [{"devices": [
            dev("leak", "leak_sensor", {"leak": "binary_sensor.leak"}),
            dev("sw", "socket", {"control": "switch.sock"}),
            dev("ws", "wall_switch", {"state": "switch.sock"}),
        ]}],
        "rules": [{
            "id": "r1", "name": "R", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [{"source": {"device": "leak"}}], "onTrue": [{"device": "sw", "do": "on"}], "onFalse": [],
        }],
    }


async def _xstart(env, hass, plan, clock, **states):
    """Start with a manual monotonic clock for the expected states."""
    hass.services.known |= {("switch", "turn_on"), ("switch", "turn_off")}
    hass.states.d.update(states)
    live = env.live.LiveRuntime(hass, FakePlans([plan]))
    live._now = lambda: clock[0]
    await live.async_start()
    return live


def _tick(env, clock, to):
    """Move the clock and fire the timers that are armed (a fired timer is gone)."""
    clock[0] = to
    for t in [t for t in env.later if t["on"]]:
        t["on"] = False
        t["action"](datetime.datetime.now())


def _press(live, did="ws"):
    return live.runtime.snapshot("p1")[did].get("last")


WS_OFF = {"binary_sensor.leak": "off", "switch.sock": "off"}


def test_a_confirmation_7_s_late_with_a_foreign_context_is_ours_not_a_press(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        clock[0] = 7.0
        _boiler_event(env, hass, "switch.sock", "on", old="off")  # outside HA's context window: a foreign context
        assert _press(live) is None
        _tick(env, clock, 10.0)
        _tick(env, clock, 60.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1  # confirmed: never sent again
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "ok" and "error" not in trace["last"]
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # the record is used up: a person's flip is a press
        assert _press(live)["value"] == "off"

    asyncio.run(go())


def test_a_late_boiler_confirmation_is_no_wall_switch_press_and_no_take_over(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan("wall_switch"), clock, **{
            "switch.relay": "off", "sensor.grid": "500", "sensor.bp": "0", "sensor.act": ""})
        await asyncio.gather(*hass.tasks)  # auto sent on
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        clock[0] = 7.0
        _boiler_event(env, hass, "switch.relay", "on", old="off")  # the slow relay confirms without the context
        assert _press(live, "btn") is None
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "auto"

    asyncio.run(go())


def test_a_lost_on_is_sent_once_more_at_10_s_and_not_confirmed_at_60_s(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        _tick(env, clock, 9.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1
        _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [("switch", "turn_on", {"entity_id": "switch.sock"})] * 2
        first, again = hass.services.calls[0][4], hass.services.calls[1][4]
        assert again is not first and live.runtime.is_own((again.id, None))  # Plan Studio's own context
        _tick(env, clock, 30.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2  # once only
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"
        with caplog.at_level("WARNING"):
            _tick(env, clock, 60.0)
        assert "switch.sock did not confirm turn_on within 60 s" in caplog.text
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["reason"] == "not confirmed"
        assert trace["last"]["error"] == "not confirmed"
        assert not [t for t in env.later if t["on"]]  # nothing left to wake for
        _boiler_event(env, hass, "switch.sock", "on", old="off")  # the device reaches the state at last
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "ok" and "error" not in trace["last"]

    asyncio.run(go())


def test_a_person_flipping_to_another_state_is_a_press_and_drops_the_record(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **{**WS_OFF, "switch.sock": "on"})
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")  # an on while the relay reads on already
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        clock[0] = 2.0
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # a person
        assert _press(live)["value"] == "off"
        clock[0] = 3.0
        _boiler_event(env, hass, "switch.sock", "on", old="off")  # the record is gone: not swallowed as ours
        assert _press(live)["value"] == "on"
        _tick(env, clock, 10.0)
        _tick(env, clock, 60.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1  # no retry
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def test_a_command_its_rule_no_longer_wants_is_not_sent_again(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        clock[0] = 3.0
        _boiler_event(env, hass, "binary_sensor.leak", "off", old="on")  # a newer firing (no action): the on is stale
        _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_an_unavailable_entity_is_not_sent_again_at_10_s(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        clock[0] = 5.0
        _boiler_event(env, hass, "switch.sock", "unavailable", old="off")
        _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1
        _tick(env, clock, 60.0)
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["last"]["error"] == "not confirmed"

    asyncio.run(go())


def test_a_command_to_an_entity_already_there_is_never_retried_nor_an_error(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **{**WS_OFF, "switch.sock": "on"})
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")  # no state change will come
        await asyncio.gather(*hass.tasks)
        _tick(env, clock, 10.0)
        _tick(env, clock, 60.0)
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def test_a_burst_keeps_one_record_for_the_last_command(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        for do in ("turn_on", "turn_off", "turn_on"):
            live._call("switch", do, "switch.sock", on_error=lambda *a: None, by=("p1", "r1"))
        await asyncio.gather(*hass.tasks)
        asked = []
        live.engine.still_wants = lambda by, eid, state: asked.append((by, eid, state)) or True
        _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        assert asked == [(("p1", "r1"), "switch.sock", "on")]  # one record: the last command
        assert [c[1] for c in hass.services.calls] == ["turn_on", "turn_off", "turn_on", "turn_on"]  # the last, once

    asyncio.run(go())


BOILER_ON_LOST = {"switch.relay": "off", "sensor.grid": "500", "sensor.bp": "0", "sensor.act": ""}
BOILER_HEATING = {**BOILER_ON_LOST, "switch.relay": "on", "sensor.bp": "1500"}


async def _boiler_on_lost(env, hass, clock):
    """Auto sends the relay on; the device loses it (the relay stays off)."""
    FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
    live = await _xstart(env, hass, _boiler_plan(), clock, **BOILER_ON_LOST)
    await asyncio.gather(*hass.tasks)
    assert [c[1] for c in hass.services.calls] == ["turn_on"]
    clock[0] = 3.0
    return live


def _calls_after_retry(env, hass, clock):
    async def go():
        _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        return [c[1] for c in hass.services.calls]

    return go()


def test_a_lost_boiler_on_is_not_sent_again_into_the_power_limit(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _boiler_on_lost(env, hass, clock)
        _boiler_event(env, hass, "sensor.grid", "2000", old="500")  # 2000 + 1400 > 3000: limit
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "limit"
        assert await _calls_after_retry(env, hass, clock) == ["turn_on"]

    asyncio.run(go())


def test_a_lost_boiler_on_is_not_sent_again_in_a_blackout(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _boiler_on_lost(env, hass, clock)
        _boiler_event(env, hass, "sensor.grid", "unavailable", old="500")
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "blackout"
        assert await _calls_after_retry(env, hass, clock) == ["turn_on"]

    asyncio.run(go())


def test_a_lost_boiler_on_is_not_sent_again_after_a_set_off_that_sent_nothing(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _boiler_on_lost(env, hass, clock)
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "off"})  # relay reads off: manual, nothing sent
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "manual"
        assert await _calls_after_retry(env, hass, clock) == ["turn_on"]

    asyncio.run(go())


def test_a_lost_boiler_limit_off_is_sent_once_more(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        states = {**BOILER_ON_LOST, "switch.relay": "on", "sensor.bp": "1500"}
        live = await _xstart(env, hass, _boiler_plan(), clock, **states)
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []  # heating, the relay on already
        _boiler_event(env, hass, "sensor.grid", "3200", old="500")  # 3200 + 1400 - 1500 > 3000: the safety off
        await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "limit"
        assert await _calls_after_retry(env, hass, clock) == ["turn_off", "turn_off"]

    asyncio.run(go())


async def _motion_toggle_on_lost(env, hass, clock):
    hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
    live = await _xstart(env, hass, _motion_plan(), clock, **{"light.k": "off", "binary_sensor.pir": "off"})
    live.engine.on_intent("p1", "btn", {"action": "toggle"})  # manual, a direct on the device loses
    await asyncio.gather(*hass.tasks)
    assert [c[1] for c in hass.services.calls] == ["turn_on"]
    clock[0] = 3.0
    return live


def test_a_lost_press_on_is_not_sent_again_after_a_set_off_that_sent_nothing(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _motion_toggle_on_lost(env, hass, clock)
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "off"})  # the light reads off: nothing sent
        assert await _calls_after_retry(env, hass, clock) == ["turn_on"]

    asyncio.run(go())


def test_a_lost_press_on_is_not_sent_again_after_auto_without_motion(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _motion_toggle_on_lost(env, hass, clock)
        live.engine.on_intent("p1", "btn", {"action": "auto"})  # no motion, the light reads off: nothing sent
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "auto"
        assert await _calls_after_retry(env, hass, clock) == ["turn_on"]

    asyncio.run(go())


def test_a_lost_slot_off_is_not_sent_again_after_a_set_on_that_sent_nothing(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        plan = _motion_plan()
        plan["rules"][0]["offDelay"] = 0
        live = await _xstart(env, hass, plan, clock, **{"light.k": "on", "binary_sensor.pir": "on"})  # found on, held
        _boiler_event(env, hass, "binary_sensor.pir", "off", old="on")  # the motion ends: the slot's off, lost
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off"]
        clock[0] = 3.0
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "on"})  # the light reads on: manual, nothing sent
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "manual"
        assert await _calls_after_retry(env, hass, clock) == ["turn_off"]

    asyncio.run(go())


def _control_plan():
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [{"devices": [dev("btn", "smart_button", {"action": "sensor.act"}),
                                dev("l1", "socket", {"control": "switch.l1"})]}],
        "rules": [{
            "id": "r1", "name": "LC", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [], "onTrue": [], "onFalse": [],
            "control": {"sources": [{"button": "btn"}], "on": [{"device": "l1", "do": "on"}],
                        "off": [{"device": "l1", "do": "off"}], "toggle": []},
        }],
    }


async def _control_on_lost(env, hass, clock):
    live = await _xstart(env, hass, _control_plan(), clock, **{"switch.l1": "off", "sensor.act": ""})
    live.engine.on_intent("p1", "btn", {"action": "set", "value": "on"})
    await asyncio.gather(*hass.tasks)
    assert [c[1] for c in hass.services.calls] == ["turn_on"]
    clock[0] = 3.0
    return live


def test_a_lost_load_control_on_is_sent_again_after_a_repeated_press_and_its_latest_entry_shows_the_error(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _control_on_lost(env, hass, clock)
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "on"})  # nothing happened: pressed again
        assert live.engine.snapshot("p1")["r1"]["last"]["sent"] is False  # the on is on its way: nothing sent
        assert await _calls_after_retry(env, hass, clock) == ["turn_on", "turn_on"]  # the rule's latest decision
        _tick(env, clock, 60.0)
        tr = live.engine.snapshot("p1")["r1"]
        assert tr["status"] == "error" and tr["reason"] == "not confirmed"
        assert tr["last"]["error"] == "not confirmed" and tr["last"]["sent"] is False  # the latest event's entry
        _boiler_event(env, hass, "switch.l1", "on", old="off")
        assert "error" not in live.engine.snapshot("p1")["r1"]["last"]

    asyncio.run(go())


def test_a_lost_load_control_on_is_not_sent_again_after_an_opposite_event(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _control_on_lost(env, hass, clock)
        live.engine.on_intent("p1", "btn", {"action": "set", "value": "off"})
        assert await _calls_after_retry(env, hass, clock) == ["turn_on", "turn_off"]

    asyncio.run(go())


def test_a_lost_boiler_release_off_is_sent_once_more(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan(), clock, **BOILER_HEATING)
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []  # auto heating, the relay on already
        gone = _boiler_plan()
        gone["rules"] = []
        live._plans._plans = [gone]
        live.reload()  # the rule is deleted in auto: its relay goes off (inverter protection)
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off"]
        assert await _calls_after_retry(env, hass, clock) == ["turn_off", "turn_off"]

    asyncio.run(go())


def test_a_lost_boiler_release_off_is_not_sent_again_once_another_boiler_rule_in_auto_owns_the_relay(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan(), clock, **BOILER_HEATING)
        await asyncio.gather(*hass.tasks)
        renamed = _boiler_plan()
        renamed["rules"][0]["id"] = "r2"
        live._plans._plans = [renamed]
        live.reload()  # r1 deleted in auto (its off is lost), r2 new in manual
        await asyncio.gather(*hass.tasks)
        live.engine.on_intent("p1", "btn", {"action": "auto"})  # r2 auto: the relay reads on, heating, nothing sent
        assert live.engine.snapshot("p1")["r2"]["boiler"]["mode"] == "auto"
        assert await _calls_after_retry(env, hass, clock) == ["turn_off"]

    asyncio.run(go())


def test_a_lost_slot_on_with_nothing_changed_is_sent_once_more(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        plan = _ws_plan()
        plan["rules"][0]["onFalse"] = [{"device": "sw", "do": "off"}]  # an on / off pair: the holder slots
        await _xstart(env, hass, plan, clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off", "turn_on"]  # the start's off, then the on (lost)
        assert await _calls_after_retry(env, hass, clock) == ["turn_off", "turn_on", "turn_on"]

    asyncio.run(go())


def test_a_no_data_blip_back_in_the_old_state_keeps_the_record(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        clock[0] = 2.0
        _boiler_event(env, hass, "switch.sock", "unavailable", old="off")
        clock[0] = 3.0
        _boiler_event(env, hass, "switch.sock", "off", old="unavailable")  # back, the command not applied
        assert _press(live) is None
        assert await _calls_after_retry(env, hass, clock) == ["turn_on", "turn_on"]
        _tick(env, clock, 60.0)
        assert live.engine.snapshot("p1")["r1"]["last"]["error"] == "not confirmed"

    asyncio.run(go())


def test_a_safety_off_the_relay_ignores_is_repeated_and_not_confirmed_60_s_after_the_first(env):
    async def go():
        hass, clock = FakeHass(), [5000.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan(), clock, **BOILER_HEATING)
        live.engine._now = lambda: clock[0]  # the rule's clock follows the test's too
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []
        _boiler_event(env, hass, "sensor.grid", "3200", old="500")  # limit: the safety off, ignored by the relay
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off"]
        trace = lambda: live.engine.snapshot("p1")["r1"]  # noqa: E731
        offs = 1
        for k in range(1, 6):  # +10 .. +50 s: the off again, no error yet
            _tick(env, clock, 5000.0 + 10 * k)
            await asyncio.gather(*hass.tasks)
            n = len(hass.services.calls)
            assert n > offs and set(c[1] for c in hass.services.calls) == {"turn_off"}
            offs = n
            assert trace()["status"] == "ok"
        _tick(env, clock, 5060.0)  # 60 s after the first off
        await asyncio.gather(*hass.tasks)
        assert trace()["status"] == "error" and trace()["reason"] == "not confirmed"
        assert trace()["last"]["error"] == "not confirmed" and trace()["last"]["reason"] == "power limit"
        assert trace()["last"]["at"] == 5060000  # the latest entry
        _tick(env, clock, 5070.0)  # repeated again: the error stays on the newest entry
        await asyncio.gather(*hass.tasks)
        assert trace()["last"]["at"] == 5070000 and trace()["last"]["error"] == "not confirmed"
        clock[0] = 5072.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # it got through at last
        assert trace()["status"] == "ok" and "error" not in trace()["last"]
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "auto"
        n = len(hass.services.calls)
        for t in (5080.0, 5090.0, 5150.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == n  # the repeats stopped

    asyncio.run(go())


def test_a_repeat_at_the_expiry_is_still_ours_when_confirmed_late_and_the_episode_shows_not_confirmed(env):
    """Round 5 J1 (the reviewer's probe): the boiler's +60 s repeat and the expiry come together."""
    async def go():
        hass, clock = FakeHass(), [5000.0]
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan("wall_switch"), clock, **BOILER_HEATING)
        live.engine._now = lambda: clock[0]
        await asyncio.gather(*hass.tasks)
        _boiler_event(env, hass, "sensor.grid", "3200", old="500")  # the safety off, ignored by the relay
        await asyncio.gather(*hass.tasks)
        for k in range(1, 7):
            _tick(env, clock, 5000.0 + 10 * k)
            await asyncio.gather(*hass.tasks)
        _tick(env, clock, 5060.0)  # whatever is still due at +60 s
        await asyncio.gather(*hass.tasks)
        assert "switch.relay" in live._expected._records  # the +60 s off has a record
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["last"]["error"] == "not confirmed"
        clock[0] = 5067.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # confirmed 7 s late, without the context
        assert _press(live, "btn") is None
        assert live.engine.snapshot("p1")["r1"]["boiler"]["mode"] == "auto"
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def test_the_expiry_warning_comes_once_per_episode(env, caplog):
    """Round 5 J2: identical repeats of a lost command warn at their first expiry only; another command or the
    entity reaching a state starts a new episode."""
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        live.engine.still_wants = lambda *a: False
        async def send(do, at, by=("p1", "x")):
            clock[0] = at
            live._call("switch", do, "switch.sock", on_error=lambda *a: None, by=by)
            await asyncio.gather(*hass.tasks)

        def warned():
            return [r for r in caplog.records if "did not confirm" in r.getMessage() and r.levelname == "WARNING"]

        def noted():
            return [r for r in caplog.records if "did not confirm" in r.getMessage() and r.levelname == "DEBUG"]

        with caplog.at_level("DEBUG"):
            await send("turn_on", 0.0)
            _tick(env, clock, 10.0)
            _tick(env, clock, 60.0)
            assert len(warned()) == 1
            await send("turn_on", 70.0)  # the same command again, still lost: the same episode
            _tick(env, clock, 80.0)
            _tick(env, clock, 130.0)
            assert len(warned()) == 1 and len(noted()) == 1
            await send("turn_on", 140.0, by=("p1", "y"))  # another command (another sender): a new episode
            _tick(env, clock, 150.0)
            _tick(env, clock, 200.0)
            assert len(warned()) == 2
            clock[0] = 205.0
            _boiler_event(env, hass, "switch.sock", "unavailable", old="off")
            _boiler_event(env, hass, "switch.sock", "off", old="unavailable")  # it reached a state: a new episode
            await send("turn_on", 210.0, by=("p1", "y"))  # the same command again
            _tick(env, clock, 220.0)
            _tick(env, clock, 270.0)
            assert len(warned()) == 3 and len(noted()) == 1

    asyncio.run(go())


def test_a_failing_still_wants_is_logged_and_the_other_records_go_on(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        live._call("switch", "turn_on", "switch.a", on_error=lambda *a: None, by=("p1", "r1"))
        live._call("switch", "turn_on", "switch.b", on_error=lambda *a: None, by=("p1", "r1"))
        hass.states.d.update({"switch.a": "off", "switch.b": "off"})
        await asyncio.gather(*hass.tasks)

        def boom(by, eid, state):
            if eid == "switch.a":
                raise RuntimeError("bug")
            return True

        live.engine.still_wants = boom
        with caplog.at_level("ERROR"):
            _tick(env, clock, 10.0)
        await asyncio.gather(*hass.tasks)
        assert [c[2]["entity_id"] for c in hass.services.calls] == ["switch.a", "switch.b", "switch.b"]
        assert "bug" in caplog.text
        assert [t for t in env.later if t["on"]]  # re-armed for the expiries

    asyncio.run(go())


def test_stop_leaves_no_expected_state_timer(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert [t for t in env.later if t["on"]]
        await live.async_stop()
        assert not [t for t in env.later if t["on"]]

    asyncio.run(go())


def test_a_heating_done_due_during_the_stop_store_writes_is_not_half_applied(env, monkeypatch):
    """L1: time passes while async_stop awaits its store writes. A rule timer due then (here the boiler's "heating
    done -> manual + off") must not send a command whose new state the stopped runtime no longer stores: after the
    reload the rule would be restored into the older state (back in auto, switching the boiler on again)."""
    async def go():
        hass = FakeHass()
        FakeStore.contents[BOILER_KEY] = {"p1": {"r1": "auto"}}
        live = await _xstart(env, hass, _boiler_plan(), [0.0], **{**BOILER_HEATING, "sensor.bp": "0"})
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == [] and live.engine.snapshot("p1")["r1"]["boiler"]["phase"] == "heating"
        clock = [time.time() + 61]  # past the 60 s grace of auto entered with the relay on: "heating done" is due
        live.engine._now = lambda: clock[0]
        save = FakeStore.async_save

        async def slow_save(self, data):  # a store write takes time: the timers armed meanwhile fire
            await save(self, data)
            for t in [t for t in env.later if t["on"]]:
                t["on"] = False
                t["action"](datetime.datetime.now())

        monkeypatch.setattr(FakeStore, "async_save", slow_save)
        await live.async_stop()
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []  # the engine stopped before the first write: nothing sent while stopping
        assert FakeStore.contents[BOILER_KEY] == {"p1": {"r1": "auto"}}  # the state at the stop, as sent

    asyncio.run(go())


# --- the bounce filter: a device switching back right after it confirmed a command -------------------------------------


async def _light_start(env, hass, clock, plan=None, **states):
    """The kitchen light motion control rule (light.k, binary_sensor.pir) with a manual clock for the expected states."""
    hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
    # the sensor's last_changed: now (a fake state otherwise dates from 1970, a motion sensor reading on is stuck)
    hass.states.changed.setdefault("binary_sensor.pir", time.time())
    return await _xstart(env, hass, plan or _motion_plan(), clock,
                         **{"light.k": "off", "binary_sensor.pir": "off", **states})


def _told(live, eid):
    """(consumer, state it read) for every change of the entity the power hub, the runtime and the engine are told of;
    the power hub reads the device as it is, the runtime and the engine read it through their own lookup."""
    got = []
    reads = {"power": live._lookup, "runtime": live.runtime._lookup, "engine": live.engine._lookup}
    for name in ("power", "runtime", "engine"):
        obj = getattr(live, name)

        def spy(entity_id, *a, _orig=obj.handle_state, _name=name, **k):
            if entity_id == eid:
                got.append((_name, reads[_name](entity_id)[0]))
            return _orig(entity_id, *a, **k)

        obj.handle_state = spy
    return got


def _ml(live):
    return live.engine.snapshot("p1")["r1"]


RELEASED = "switched off elsewhere: waits for new motion"


async def _light_on_confirmed(env, hass, clock, live):
    """Motion: the rule switches the light on; the dimmer confirms 60 ms later under the call's context."""
    _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
    await asyncio.gather(*hass.tasks)
    assert [c[1] for c in hass.services.calls] == ["turn_on"]
    ctx = hass.services.calls[0][4]
    clock[0] = 100.06
    _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")
    return ctx


def test_a_bounce_right_after_the_confirmation_is_filtered_and_the_on_is_sent_once_more(env):
    """Review focus 1, the live sequence: on at +0.06 s, off at +0.07 s under the call's context."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        ctx = await _light_on_confirmed(env, hass, clock, live)
        assert told == [("runtime", "on"), ("power", "on"), ("engine", "on")]
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # the dimmer switches back by itself
        assert told[3:] == [("power", "off")]  # the power hub only
        assert live.engine._lookup("light.k")[0] == "on"  # the rules keep reading the commanded state
        tr = _ml(live)
        assert tr["verdict"] is True and "waiting" not in tr["motionLight"] and tr["last"]["reason"] != RELEASED
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [("light", "turn_on", {"entity_id": "light.k"})] * 2  # at once
        again = hass.services.calls[1][4]
        assert again is not ctx and live.runtime.is_own((again.id, None))
        clock[0] = 100.15
        _boiler_event(env, hass, "light.k", "on", ctx=again, old="off")  # the second on holds
        await asyncio.gather(*hass.tasks)
        assert told[4:] == [("runtime", "on"), ("power", "on"), ("engine", "on")]
        tr = _ml(live)
        assert tr["verdict"] is True and tr["status"] == "ok" and "waiting" not in tr["motionLight"]
        for t in (110.15, 111.0, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2  # nothing else: no retry, no third command
        assert _ml(live)["status"] == "ok"

    asyncio.run(go())


def test_an_off_that_bounces_back_on_is_filtered_and_the_off_is_sent_once_more(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock, **{"light.k": "on", "binary_sensor.pir": "on"})  # found on, held
        _boiler_event(env, hass, "binary_sensor.pir", "off", old="on")  # the motion ends: off after 180 s
        _tick(env, clock, 100.0)  # the off delay is over
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off"]
        ctx = hass.services.calls[0][4]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")  # back on by itself: not "found on" (held 180 s)
        tr = _ml(live)
        assert tr["verdict"] is False and tr["last"]["reason"] != "found on"
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off", "turn_off"]
        clock[0] = 100.15
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[1][4], old="on")
        for t in (110.15, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        # nothing else (the light has no repeatOff: its switch-off is not repeated)
        assert [c[1] for c in hass.services.calls] == ["turn_off"] * 2
        assert _ml(live)["verdict"] is False and _ml(live)["status"] == "ok"

    asyncio.run(go())


@pytest.mark.parametrize("after,filtered", [(0.9, True), (1.1, False), (2.0, False)])
def test_the_bounce_window_is_1_s_after_the_confirmation(env, after, filtered):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        ctx = await _light_on_confirmed(env, hass, clock, live)
        clock[0] = 100.06 + after
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
        await asyncio.gather(*hass.tasks)
        tr = _ml(live)
        if filtered:
            assert len(hass.services.calls) == 2 and tr["verdict"] is True and tr["last"]["reason"] != RELEASED
        else:
            assert len(hass.services.calls) == 1 and tr["verdict"] is False and tr["last"]["reason"] == RELEASED

    asyncio.run(go())


def test_a_person_switching_off_3_s_after_the_confirmation_is_a_switch_elsewhere(env):
    """Review focus 2."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        await _light_on_confirmed(env, hass, clock, live)
        clock[0] = 103.1
        _boiler_event(env, hass, "light.k", "off", old="on")  # the wall dimmer by hand
        tr = _ml(live)
        assert tr["verdict"] is False and tr["motionLight"]["waiting"] is True and tr["last"]["reason"] == RELEASED
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


async def _bounce_resent(env, hass, clock, ctx, at, n):
    """The light goes off at `at` right after an on was confirmed (a bounce): the filter sends the on once more at
    once (the n-th call); the dimmer confirms it 0.1 s later. Returns the re-send's context."""
    clock[0] = at
    _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
    await asyncio.gather(*hass.tasks)
    assert [c[1] for c in hass.services.calls] == ["turn_on"] * n
    again = hass.services.calls[-1][4]
    clock[0] = at + 0.1
    _boiler_event(env, hass, "light.k", "on", ctx=again, old="off")
    await asyncio.gather(*hass.tasks)
    return again


def test_the_dimmer_switching_off_again_3_s_after_the_re_sent_on_is_filtered_and_re_sent_again(env):
    """Review focus 3, the live sequence: on, off at +0.54 s, the on once more, on, off again 3.0 s after it."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        ctx = await _light_on_confirmed(env, hass, clock, live)  # on at 100.06
        again = await _bounce_resent(env, hass, clock, ctx, 100.6, 2)  # confirmed at 100.7
        n = len(told)
        clock[0] = 103.7
        _boiler_event(env, hass, "light.k", "off", ctx=again, old="on")
        assert told[n:] == [("power", "off")]  # hidden from the runtime and the rules
        assert live.engine._lookup("light.k")[0] == "on"
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 3  # sent once more, at once
        third = hass.services.calls[2][4]
        assert live.runtime.is_own((third.id, None))
        clock[0] = 103.8
        _boiler_event(env, hass, "light.k", "on", ctx=third, old="off")  # the on stays
        await asyncio.gather(*hass.tasks)
        for t in (113.8, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 3  # no retry, no further command
        tr = _ml(live)
        assert tr["verdict"] is True and tr["status"] == "ok" and "waiting" not in tr["motionLight"]
        assert "error" not in tr["last"] and tr["last"]["reason"] != RELEASED

    asyncio.run(go())


@pytest.mark.parametrize("after,filtered", [(2.0, True), (4.9, True), (6.0, False)])
def test_the_window_after_a_re_sent_on_is_5_s(env, after, filtered):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        ctx = await _light_on_confirmed(env, hass, clock, live)
        await _bounce_resent(env, hass, clock, ctx, 100.5, 2)  # confirmed at 100.6
        clock[0] = 100.6 + after
        _boiler_event(env, hass, "light.k", "off", old="on")  # by hand, or the dimmer again
        await asyncio.gather(*hass.tasks)
        tr = _ml(live)
        if filtered:
            assert len(hass.services.calls) == 3 and tr["verdict"] is True and tr["last"]["reason"] != RELEASED
        else:  # a change as any other: the light was switched off elsewhere
            assert len(hass.services.calls) == 2 and tr["verdict"] is False and tr["last"]["reason"] == RELEASED
            assert tr["status"] == "ok" and "error" not in tr["last"]

    asyncio.run(go())


def test_a_fourth_bounce_is_a_switch_elsewhere_and_the_rule_shows_device_switched_back(env, caplog):
    """Review focus 3: three re-sends in one episode; the fourth bounce is delivered, the error on the sender's entry,
    no fifth command."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        ctx = await _light_on_confirmed(env, hass, clock, live)
        for n, at in ((2, 100.5), (3, 103.5), (4, 106.5)):
            ctx = await _bounce_resent(env, hass, clock, ctx, at, n)
        assert _ml(live)["status"] == "ok" and _ml(live)["verdict"] is True
        clock[0] = 109.5
        with caplog.at_level("WARNING"):
            _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # the fourth: not filtered
        assert told[-3:] == [("runtime", "off"), ("power", "off"), ("engine", "off")]
        tr = _ml(live)
        assert tr["verdict"] is False and tr["motionLight"]["waiting"] is True
        assert tr["status"] == "error" and tr["reason"] == "device switched back"
        assert tr["last"]["error"] == "device switched back" and tr["last"]["action"] == "on"
        assert len([r for r in caplog.records if "switched back" in r.getMessage()]) == 1
        await asyncio.gather(*hass.tasks)
        for t in (119.5, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 4  # no fifth command
        clock[0] = 200.0
        _boiler_event(env, hass, "binary_sensor.pir", "off", old="on")
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")  # new motion: the rule's next on
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 5
        assert _ml(live)["status"] == "ok" and "error" not in _ml(live)["last"]
        ctx = hass.services.calls[4][4]
        clock[0] = 200.06
        _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")
        await _bounce_resent(env, hass, clock, ctx, 200.5, 6)  # a new episode: filtered again

    asyncio.run(go())


def test_a_second_bounce_its_sender_no_longer_wants_is_a_change_as_today(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        asked = []
        bounced = live.engine.command_bounced
        live.engine.command_bounced = lambda *a: (asked.append(a[2]), bounced(*a))[1]
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        clock[0] = 0.06
        _boiler_event(env, hass, "switch.sock", "on", ctx=hass.services.calls[0][4], old="off")
        clock[0] = 0.5
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # the first bounce: re-sent
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 2 and _press(live) is None
        clock[0] = 0.6
        _boiler_event(env, hass, "switch.sock", "on", ctx=hass.services.calls[1][4], old="off")
        clock[0] = 1.0
        _boiler_event(env, hass, "binary_sensor.leak", "off", old="on")  # a newer firing (no action): the on is stale
        clock[0] = 2.6
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # within 5 s, but nobody wants the on any more
        assert asked == ["on", "on"]  # a bounce again, asked
        assert _press(live)["value"] == "off"  # delivered: the wall switch sees a press
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2
        tr = live.engine.snapshot("p1")["r1"]
        assert tr["status"] == "ok" and "error" not in tr["last"]

    asyncio.run(go())


def test_a_lost_second_re_send_is_retried_and_the_rules_see_the_device_at_its_retry_point(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        ctx = await _light_on_confirmed(env, hass, clock, live)
        ctx = await _bounce_resent(env, hass, clock, ctx, 100.5, 2)  # confirmed at 100.6
        clock[0] = 103.6
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # filtered; the second re-send is lost
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 3
        clock[0] = 113.5
        assert live.engine._lookup("light.k")[0] == "on" and _ml(live)["verdict"] is True  # still hidden
        n = len(told)
        _tick(env, clock, 113.6)  # a fresh 10 s from the second re-send
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 4  # the retry goes out
        assert told[n:] == [("runtime", "off"), ("engine", "off")]  # the change they did not see
        tr = _ml(live)
        assert tr["verdict"] is False and tr["motionLight"]["waiting"] is True and tr["last"]["reason"] == RELEASED
        _tick(env, clock, 163.6)
        tr = _ml(live)
        assert tr["status"] == "error" and tr["reason"] == "not confirmed" and tr["last"]["error"] == "not confirmed"
        assert len(hass.services.calls) == 4

    asyncio.run(go())


async def _bounce_lost(env, hass, clock, live):
    """On confirmed, the bounce at +0.07 s, the re-send goes out and the device loses it."""
    ctx = await _light_on_confirmed(env, hass, clock, live)
    clock[0] = 100.07
    _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
    await asyncio.gather(*hass.tasks)
    assert len(hass.services.calls) == 2
    return ctx


def test_a_lost_re_send_is_retried_and_the_rules_see_the_device_at_its_retry_point(env):
    """Controller ruling: the hiding ends at the re-send's retry point at the latest; the change the rules did not
    see is delivered then; the retry still goes out and "not confirmed" still comes at +60 s."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        await _bounce_lost(env, hass, clock, live)
        clock[0] = 110.0
        assert live.engine._lookup("light.k")[0] == "on" and _ml(live)["verdict"] is True  # still hidden
        n = len(told)
        _tick(env, clock, 110.07)  # a fresh 10 s from the re-send
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 3  # the retry goes out
        assert told[n:] == [("runtime", "off"), ("engine", "off")]  # the change they did not see
        assert live.engine._lookup("light.k")[0] == "off"  # any reader sees the device as it is
        tr = _ml(live)
        assert tr["verdict"] is False and tr["motionLight"]["waiting"] is True and tr["last"]["reason"] == RELEASED
        _tick(env, clock, 160.07)
        tr = _ml(live)
        assert tr["status"] == "error" and tr["reason"] == "not confirmed" and tr["last"]["error"] == "not confirmed"
        assert len(hass.services.calls) == 3

    asyncio.run(go())


def test_an_attribute_update_inside_a_hidden_bounce_goes_to_the_power_hub_only(env):
    """Review important 1: the update must not read as the command arriving (the retry and "not confirmed" stay)."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        told = _told(live, "light.k")
        ctx = await _bounce_lost(env, hass, clock, live)
        n = len(told)
        clock[0] = 100.1
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="off")  # an attribute update, the same value
        assert told[n:] == [("power", "off")]
        _tick(env, clock, 110.07)
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"] * 3
        _tick(env, clock, 160.07)
        tr = _ml(live)
        assert tr["status"] == "error" and tr["reason"] == "not confirmed"

    asyncio.run(go())


def _power_fails(live):
    """The power hub raises on every state change it is told of; returns the entities it was told of."""
    failed = []

    def boom(entity_id):
        failed.append(entity_id)
        raise RuntimeError("power evaluation failed")

    live.power.handle_state = boom
    return failed


def test_a_power_evaluation_that_raises_never_stops_the_containers_and_the_rules(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        failed = _power_fails(live)
        with caplog.at_level("ERROR"):
            _boiler_event(env, hass, "switch.sock", "on", old="off")  # a person flips the relay
            assert _press(live)["value"] == "on"  # the containers runtime got the change
            _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
            await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["r1"]["verdict"] is True  # the rules engine got the change
        assert [c[1] for c in hass.services.calls] == ["turn_on"]
        assert failed == ["switch.sock", "binary_sensor.leak"]
        assert caplog.text.count("power evaluation of") == 2

    asyncio.run(go())


def test_a_power_evaluation_that_raises_inside_a_bounce_never_stops_the_filter(env, caplog):
    """The bounce path and the attribute update of a hidden bounce tell the power hub only: its failure is logged."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        ctx = await _light_on_confirmed(env, hass, clock, live)
        failed = _power_fails(live)
        with caplog.at_level("ERROR"):
            clock[0] = 100.07
            _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # the dimmer switches back by itself
            await asyncio.gather(*hass.tasks)
            assert [c[1] for c in hass.services.calls] == ["turn_on"] * 2  # re-sent
            clock[0] = 100.1
            _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="off")  # an attribute update inside the bounce
        assert failed == ["light.k", "light.k"]
        assert caplog.text.count("power evaluation of light.k failed") == 2
        assert live.engine._lookup("light.k")[0] == "on" and _ml(live)["verdict"] is True  # still hidden

    asyncio.run(go())


def test_a_load_control_rule_reading_the_light_sees_a_lost_re_send_at_its_retry_point(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        plan = _motion_plan()
        plan["levels"][0]["devices"].append(
            {"id": "sw", "name": "sw", "props": {"kind": "socket"}, "bindings": {"control": "switch.sock"}})
        plan["rules"].append({
            "id": "lc", "name": "Follow", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [], "onTrue": [], "onFalse": [],
            "control": {"sources": [{"source": {"device": "lamp"}}], "on": [{"device": "sw", "do": "on"}],
                        "off": [{"device": "sw", "do": "off"}], "toggle": []},
        })
        live = await _light_start(env, hass, clock, plan, **{"switch.sock": "off"})
        ctx = await _light_on_confirmed(env, hass, clock, live)
        await asyncio.gather(*hass.tasks)
        sock = next(c[4] for c in hass.services.calls if c[2]["entity_id"] == "switch.sock")
        clock[0] = 100.065
        _boiler_event(env, hass, "switch.sock", "on", ctx=sock, old="off")  # the follower confirms
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # filtered: no off event
        await asyncio.gather(*hass.tasks)

        def calls(eid):
            return [c[1] for c in hass.services.calls if c[2]["entity_id"] == eid]

        assert calls("switch.sock") == ["turn_on"] and calls("light.k") == ["turn_on"] * 2
        _tick(env, clock, 110.07)  # the re-send was lost: the off reaches the rule now, a change as any other
        await asyncio.gather(*hass.tasks)
        assert calls("switch.sock") == ["turn_on", "turn_off"] and calls("light.k") == ["turn_on"] * 3

    asyncio.run(go())


@pytest.mark.parametrize("own", [True, False])
def test_the_late_delivery_keeps_the_bounce_context_for_a_wall_switch(env, own):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        ctx = hass.services.calls[0][4]
        clock[0] = 0.06
        _boiler_event(env, hass, "switch.sock", "on", ctx=ctx, old="off")
        clock[0] = 0.07
        _boiler_event(env, hass, "switch.sock", "off", ctx=ctx if own else Context(), old="on")
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2 and _press(live) is None
        _tick(env, clock, 10.07)  # the re-send was lost
        await asyncio.gather(*hass.tasks)
        assert _press(live) is None if own else _press(live)["value"] == "off"  # as it would have been at the bounce

    asyncio.run(go())


def test_no_data_between_the_confirmation_and_another_state_is_no_bounce(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        told = _told(live, "switch.sock")
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        ctx = hass.services.calls[0][4]
        clock[0] = 0.06
        _boiler_event(env, hass, "switch.sock", "on", ctx=ctx, old="off")
        clock[0] = 0.5
        _boiler_event(env, hass, "switch.sock", "unavailable", ctx=ctx, old="on")
        clock[0] = 0.8
        _boiler_event(env, hass, "switch.sock", "off", old="unavailable")  # back: a fresh reading
        assert told[-3:] == [("runtime", "off"), ("power", "off"), ("engine", "off")]
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_a_bounce_its_sender_no_longer_wants_is_a_change_as_today(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        ctx = hass.services.calls[0][4]
        clock[0] = 0.03
        _boiler_event(env, hass, "binary_sensor.leak", "off", old="on")  # a newer firing (no action): the on is stale
        clock[0] = 0.06
        _boiler_event(env, hass, "switch.sock", "on", ctx=ctx, old="off")
        clock[0] = 0.07
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # within 1 s, but nobody wants the on any more
        assert _press(live)["value"] == "off"  # delivered: the wall switch sees a press
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_a_bounce_is_no_wall_switch_press(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")
        await asyncio.gather(*hass.tasks)
        clock[0] = 0.06
        _boiler_event(env, hass, "switch.sock", "on", ctx=hass.services.calls[0][4], old="off")
        clock[0] = 0.07
        _boiler_event(env, hass, "switch.sock", "off", old="on")  # whatever its context
        assert _press(live) is None
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on", "turn_on"]

    asyncio.run(go())


def test_a_rule_evaluated_inside_the_bounce_reads_the_commanded_state(env):
    """Between the filtered bounce and the re-send's confirmation another input moves: a condition rule reading the
    light must not act on the bounced state."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        plan = _motion_plan()
        plan["levels"][0]["devices"] += [
            {"id": "leak", "name": "leak", "props": {"kind": "leak_sensor"}, "bindings": {"leak": "binary_sensor.leak"}},
            {"id": "sw", "name": "sw", "props": {"kind": "socket"}, "bindings": {"control": "switch.sock"}},
        ]
        plan["rules"].append({
            "id": "r2", "name": "Lamp or leak", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [{"source": {"device": "lamp"}}, {"source": {"device": "leak"}}],
            "onTrue": [{"device": "sw", "do": "on"}], "onFalse": [{"device": "sw", "do": "off"}],
        })
        live = await _light_start(env, hass, clock, plan, **{"binary_sensor.leak": "off", "switch.sock": "off"})
        ctx = None
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass.tasks)
        ctx = next(c[4] for c in hass.services.calls if c[2]["entity_id"] == "light.k")
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")
        await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["r2"]["verdict"] is True
        n = len(hass.services.calls)
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # filtered
        _boiler_event(env, hass, "binary_sensor.leak", "unavailable", old="off")  # r2 evaluated inside the bounce
        assert live.engine.snapshot("p1")["r2"]["verdict"] is True
        await asyncio.gather(*hass.tasks)
        assert [c[2]["entity_id"] for c in hass.services.calls[n:]] == ["light.k"]  # the re-send only, no sock off

    asyncio.run(go())


# --- brightness on switch-on: every light.turn_on of a light device with the prop carries brightness_pct ----------------

LAMP_ON = ("light", "turn_on", {"entity_id": "light.k", "brightness_pct": 49})


def _bright_plan(brightness=49):
    plan = _motion_plan()
    plan["levels"][0]["devices"][0]["props"]["brightness"] = brightness
    return plan


def _sent(hass):
    return [c[:3] for c in hass.services.calls]


def test_a_light_switches_on_with_its_brightness_and_off_plainly(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock, _bright_plan())
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [LAMP_ON]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "on", ctx=hass.services.calls[0][4], old="off")
        assert "light.k" not in live._expected._records  # the plain "on" confirms it
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # manual off
        await asyncio.gather(*hass.tasks)
        assert _sent(hass)[1] == ("light", "turn_off", {"entity_id": "light.k"})

    asyncio.run(go())


def test_a_retry_and_a_bounce_re_send_of_a_light_carry_its_brightness(env):
    """Review focus 4."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        await _light_start(env, hass, clock, _bright_plan())
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass.tasks)
        _tick(env, clock, 110.0)  # lost: the retry
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [LAMP_ON] * 2
        clock[0] = 110.06
        _boiler_event(env, hass, "light.k", "on", ctx=hass.services.calls[1][4], old="off")
        clock[0] = 110.07
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[1][4], old="on")  # the bounce
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [LAMP_ON] * 3

    asyncio.run(go())


def test_a_call_held_until_ha_has_started_carries_the_brightness(env):
    async def go():
        hass = FakeHass()
        hass.state = CoreState.not_running
        plan = _bright_plan()
        plan["rules"] = [{"id": "r1", "name": "R", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                          "inputs": [{"source": {"device": "pir"}}], "onTrue": [{"device": "lamp", "do": "on"}],
                          "onFalse": []}]
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        hass.states.d.update({"light.k": "off", "binary_sensor.pir": "off"})
        live = env.live.LiveRuntime(hass, FakePlans([plan]))
        await live.async_start()
        hass.states.d["binary_sensor.pir"] = "on"
        live.engine.handle_state("binary_sensor.pir")  # fires during the boot: the call is held
        assert [d[:3] for d in live._deferred] == [("light", "turn_on", "light.k")] and hass.tasks == []
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [LAMP_ON]

    asyncio.run(go())


def test_a_switch_entity_and_a_light_without_the_prop_switch_on_plainly(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        plan = _bright_plan()
        plan["levels"][0]["devices"][0]["bindings"]["control"] = "switch.k"  # a relay behind a ceiling light
        await _light_start(env, hass, clock, plan, **{"switch.k": "off"})
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [("switch", "turn_on", {"entity_id": "switch.k"})]

        hass2 = FakeHass()
        await _light_start(env, hass2, [100.0])  # no brightness prop
        _boiler_event(env, hass2, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass2.tasks)
        assert _sent(hass2) == [("light", "turn_on", {"entity_id": "light.k"})]

    asyncio.run(go())


def test_the_first_light_device_of_a_shared_entity_gives_the_brightness_and_a_save_updates_it(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        plan = _bright_plan(30)
        second = {"id": "lamp2", "name": "lamp2", "props": {"kind": "wall_light", "brightness": 70},
                  "bindings": {"control": "light.k"}}
        plan["levels"].append({"devices": [second]})
        other = {"id": "p0", "levels": [{"devices": [
            {"id": "x", "name": "x", "props": {"kind": "ceiling_light"}, "bindings": {"control": "light.k"}},
            {"id": "y", "name": "y", "props": {"kind": "wall_light", "brightness": 20}, "bindings": {"control": "light.z"}},
        ]}]}
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        hass.states.d.update({"light.k": "off", "binary_sensor.pir": "off"})
        live = env.live.LiveRuntime(hass, FakePlans([other, plan]))
        live._now = lambda: clock[0]
        await live.async_start()
        live._call("light", "turn_on", "light.k", on_error=lambda *a: None)  # p0's x has no prop: the next device
        live._call("light", "turn_on", "light.z", on_error=lambda *a: None)
        await asyncio.gather(*hass.tasks)
        assert [c[2] for c in hass.services.calls] == [
            {"entity_id": "light.k", "brightness_pct": 30}, {"entity_id": "light.z", "brightness_pct": 20}]
        plan["levels"][0]["devices"][0]["props"]["brightness"] = 55
        live.reload()  # a save
        live._call("light", "turn_on", "light.k", on_error=lambda *a: None)
        live._call("light", "turn_off", "light.z", on_error=lambda *a: None)
        await asyncio.gather(*hass.tasks)
        assert [c[2] for c in hass.services.calls[2:]] == [
            {"entity_id": "light.k", "brightness_pct": 55}, {"entity_id": "light.z"}]

    asyncio.run(go())


# --- virtual switches (kept by the integration, never Home Assistant entities) -----------------------------------------

VIRTUAL_KEY = "plan_studio.virtual"


def _vplan(sleep=True):
    """A smart button toggles the virtual switch Sleep (Load control); a wet leak sensor switches a socket on only while
    Sleep is on (the gate)."""
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    devices = [dev("btn", "smart_button", {"action": "sensor.act"}),
               dev("leak", "leak_sensor", {"leak": "binary_sensor.leak"}),
               dev("sw", "socket", {"control": "switch.sock"})]
    if sleep:
        devices.append(dev("sleep", "virtual_switch", {"control": "virtual.sleep"}))
    return {
        "id": "p1",
        "levels": [{"devices": devices}],
        "rules": [
            {"id": "lc", "name": "Sleep button", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
             "inputs": [], "onTrue": [], "onFalse": [],
             "control": {"sources": [{"button": "btn"}], "on": [], "off": [],
                         "toggle": [{"device": "sleep", "do": "toggle"}]}},
            {"id": "r1", "name": "R", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
             "inputs": [{"source": {"device": "leak"}}], "gate": {"source": {"device": "sleep"}},
             "onTrue": [{"device": "sw", "do": "on"}], "onFalse": []},
        ],
    }


async def _vstart(env, hass, stored=None, clock=None, plan=None):
    if stored is not None:
        FakeStore.contents[VIRTUAL_KEY] = stored
    hass.services.known |= {("switch", "turn_on"), ("switch", "turn_off")}
    hass.states.d.update({"binary_sensor.leak": "on", "switch.sock": "off", "sensor.act": ""})
    live = env.live.LiveRuntime(hass, FakePlans([plan or _vplan()]))
    if clock is not None:
        live._now = lambda: clock[0]
    await live.async_start()
    return live


def _vsaves():
    return [s for s in FakeStore.saved if s[0] == VIRTUAL_KEY]


def _spy_engine(live):
    seen = []
    orig = live.engine.handle_state
    live.engine.handle_state = lambda eid, own=False: (seen.append((eid, own)), orig(eid, own=own))[1]
    return seen


def test_a_virtual_switch_is_answered_by_the_runtime_and_never_tracked_through_ha(env):
    async def go():
        hass = FakeHass()
        live = await _vstart(env, hass)
        assert live._lookup("virtual.sleep") == ("off", {})  # default off
        assert live._lookup("virtual.nope") is None
        assert "virtual.sleep" in live.engine.entity_ids()  # the gate reads it, the load control rule switches it
        for entry in (env.tracked[-1], env.reported[-1]):
            assert entry["ids"] and not [e for e in entry["ids"] if e.startswith("virtual.")]
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == []  # wet, but Sleep is off: the gate is closed

    asyncio.run(go())


def test_a_load_control_toggle_switches_the_virtual_switch_at_once_as_an_own_change_without_ha(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock)
        seen = _spy_engine(live)
        live.engine.on_intent("p1", "btn", {"action": "toggle"})
        assert hass.services.calls == [] and seen == []  # a task: the change cannot re-enter the firing
        await asyncio.gather(*hass.tasks)
        assert live._lookup("virtual.sleep") == ("on", {}) and live.virtual.state("virtual.sleep") == "on"
        assert ("virtual.sleep", True) in seen  # the engine got the change as Plan Studio's own
        assert "virtual.sleep" not in live._expected._records  # confirmed at once: no retry, no expiry
        assert live.readings.stats("virtual.sleep")["count"] == 1  # fed like a report
        assert _vsaves()[-1] == (VIRTUAL_KEY, {"p1": {"sleep": "on"}})
        lc = live.engine.snapshot("p1")["lc"]
        assert lc["status"] == "ok" and lc["last"]["action"] == "on" and "error" not in lc["last"]
        # the gate opened: the condition rule applies its verdict (the socket is a real HA entity)
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [("switch", "turn_on", {"entity_id": "switch.sock"})]
        assert not [c for c in hass.services.calls if c[0] == "virtual"]
        _tick(env, clock, 10.0)
        _tick(env, clock, 60.0)
        await asyncio.gather(*hass.tasks)
        assert live.engine.snapshot("p1")["lc"]["status"] == "ok"  # never "not confirmed"
        live.reload()  # a plan save keeps the state of a virtual switch still in the plan
        assert live.virtual.state("virtual.sleep") == "on"
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # toggles back off
        await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "off" and _vsaves()[-1] == (VIRTUAL_KEY, {"p1": {"sleep": "off"}})
        assert ("virtual.sleep", True) in seen[1:]

    asyncio.run(go())


def test_a_gate_on_the_virtual_switch_opens_and_closes_a_holder_slot_of_a_light(env):
    async def go():
        hass = FakeHass()
        plan = _vplan()
        plan["levels"][0]["devices"].append(
            {"id": "lamp", "name": "lamp", "props": {"kind": "ceiling_light"}, "bindings": {"control": "light.k"}})
        plan["rules"][1].update({"onTrue": [{"device": "lamp", "do": "on"}], "onFalse": [{"device": "lamp", "do": "off"}]})
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        hass.states.d["light.k"] = "off"
        live = await _vstart(env, hass, plan=plan)
        await asyncio.gather(*hass.tasks)
        assert hass.services.calls == [] and "holders" not in live.engine.snapshot("p1")["r1"]
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # Sleep on: the gate opens, the wet rule holds the lamp
        await asyncio.gather(*hass.tasks)
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [("light", "turn_on", {"entity_id": "light.k"})]
        assert live.engine.snapshot("p1")["r1"]["holders"] == ["R"]
        _boiler_event(env, hass, "light.k", "on", old="off")
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # Sleep off: the gate closes, the hold is released
        await asyncio.gather(*hass.tasks)
        await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "off" and "holders" not in live.engine.snapshot("p1")["r1"]
        assert len(hass.services.calls) == 1  # a closed gate sends nothing

    asyncio.run(go())


def test_a_turn_on_to_a_virtual_switch_already_on_changes_nothing_and_leaves_no_record(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, stored={"p1": {"sleep": "on"}}, clock=clock)
        await asyncio.gather(*hass.tasks)
        seen, n = _spy_engine(live), len(_vsaves())
        errors = []
        assert live._call("virtual", "turn_on", "virtual.sleep", errors.append) is False
        await asyncio.gather(*hass.tasks)
        assert seen == [] and errors == [] and len(_vsaves()) == n and "virtual.sleep" not in live._expected._records
        live._call("virtual", "toggle", "virtual.sleep", errors.append)  # a toggle service is resolved here
        await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "off" and ("virtual.sleep", True) in seen
        with pytest.raises(RuntimeError):
            live._call("virtual", "open_valve", "virtual.sleep", errors.append)
        assert not [c for c in hass.services.calls if c[0] == "virtual"]

    asyncio.run(go())


def test_a_virtual_command_to_a_device_removed_before_it_applies_leaves_no_record(env):
    async def go():
        hass = FakeHass()
        plans = FakePlans([_vplan()])
        live = env.live.LiveRuntime(hass, plans)
        await live.async_start()
        live._call("virtual", "turn_on", "virtual.sleep", lambda *_: None)
        assert "virtual.sleep" in live._expected._records
        plans._plans = [_vplan(sleep=False)]
        live.reload()  # saved without the device before the command's task ran
        await asyncio.gather(*hass.tasks)
        assert live._lookup("virtual.sleep") is None and "virtual.sleep" not in live._expected._records

    asyncio.run(go())


def test_a_virtual_command_before_ha_has_started_is_not_held_for_the_start(env):
    async def go():
        hass = FakeHass()
        live = await _vstart(env, hass)
        hass.state = CoreState.starting
        assert live._call("virtual", "turn_on", "virtual.sleep", lambda *_: None) is False
        await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "on"
        # the gate opened: the socket's call waits for the start; nothing of the virtual switch does
        assert [d[:3] for d in live._deferred] == [("switch", "turn_on", "switch.sock")]

    asyncio.run(go())


def test_the_virtual_state_is_restored_at_start_and_flushed_at_stop(env):
    async def go():
        hass = FakeHass()
        live = await _vstart(env, hass, stored={"p1": {"sleep": "on"}})
        assert live._lookup("virtual.sleep") == ("on", {})
        await asyncio.gather(*hass.tasks)
        # the gate reads the restored state: the condition rule's start verdict is sent
        assert [c[:3] for c in hass.services.calls] == [("switch", "turn_on", {"entity_id": "switch.sock"})]
        live.engine.on_intent("p1", "btn", {"action": "toggle"})
        await asyncio.gather(*hass.tasks)
        await live.async_stop()
        assert (VIRTUAL_KEY, {"p1": {"sleep": "off"}}) in FakeStore.flushed
        live2 = env.live.LiveRuntime(hass, FakePlans([_vplan()]))
        await live2.async_start()
        assert live2._lookup("virtual.sleep") == ("off", {})
        live2.engine.on_intent("p1", "btn", {"action": "toggle"})
        await asyncio.gather(*hass.tasks)
        assert live2.virtual.state("virtual.sleep") == "on"
        live3 = env.live.LiveRuntime(hass, FakePlans([_vplan()]))
        await live2.async_stop()
        await live3.async_start()
        assert live3._lookup("virtual.sleep") == ("on", {})

    asyncio.run(go())


def test_a_virtual_switch_removed_from_the_saved_plan_drops_its_state_at_reload(env):
    async def go():
        hass = FakeHass()
        plans = FakePlans([_vplan()])
        FakeStore.contents[VIRTUAL_KEY] = {"p1": {"sleep": "on", "gone": "on"}, "deleted": {"x": "on"}}
        live = env.live.LiveRuntime(hass, plans)
        await live.async_start()
        assert live.virtual.dump() == {"p1": {"sleep": "on"}} and _vsaves()[-1] == (VIRTUAL_KEY, {"p1": {"sleep": "on"}})
        plans._plans = [_vplan(sleep=False)]
        live.reload()
        assert live._lookup("virtual.sleep") is None and live.virtual.dump() == {}
        assert _vsaves()[-1] == (VIRTUAL_KEY, {})
        n = len(_vsaves())
        live.reload()  # nothing changed: nothing saved
        assert len(_vsaves()) == n

    asyncio.run(go())


def _held_vplan():
    """A Held input over the virtual switch Sleep (on for 30 min) switches the socket on."""
    def dev(i, kind, bindings):
        return {"id": i, "name": i, "props": {"kind": kind}, "bindings": bindings}

    return {
        "id": "p1",
        "levels": [{"devices": [dev("sleep", "virtual_switch", {"control": "virtual.sleep"}),
                                dev("sw", "socket", {"control": "switch.sock"})]}],
        "rules": [{"id": "r1", "name": "R", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                   "inputs": [{"source": {"held": {"sources": [{"device": "sleep"}], "state": "on", "seconds": 1800}}}],
                   "onTrue": [{"device": "sw", "do": "on"}], "onFalse": []}],
    }


def test_held_over_a_virtual_switch_counts_from_its_change_not_from_a_save(env):
    """review-fixes-d S3: a changed Save reads the switch's own change time (Home Assistant has no state for it); a
    state restored at the load and unchanged since counts as changed long ago (as an HA entity back from no data)."""
    async def go():
        hass = FakeHass()
        live = await _vstart(env, hass, stored={"p1": {"sleep": "on"}}, plan=_held_vplan())  # running: not the start

        def r1():
            return live.engine.snapshot("p1")["r1"]

        assert r1()["inputs"][0]["detail"] == "on 30 / 30 min" and r1()["verdict"] is True
        live._call("virtual", "turn_off", "virtual.sleep", lambda *_: None)
        await asyncio.gather(*hass.tasks)
        live.virtual._now = lambda: time.time() - 7200  # switched on again 2 h ago
        live._call("virtual", "turn_on", "virtual.sleep", lambda *_: None)
        await asyncio.gather(*hass.tasks)
        live.engine.load_plans([])
        live.reload()  # the rule starts anew, as after a changed Save
        assert r1()["inputs"][0]["detail"] == "on 30 / 30 min" and r1()["verdict"] is True

    asyncio.run(go())


def test_a_failure_inside_the_virtual_path_does_not_block_the_ha_state_path(env, caplog):
    async def go():
        hass = FakeHass()
        live = await _vstart(env, hass)
        orig = live.power.handle_state

        def boom(eid):
            if eid.startswith("virtual."):
                raise RuntimeError("bug")
            orig(eid)

        live.power.handle_state = boom
        errors = []
        with caplog.at_level("ERROR"):
            live._call("virtual", "turn_on", "virtual.sleep", errors.append)
            await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "on" and errors == [] and "bug" in caplog.text
        seen = _spy_engine(live)
        _boiler_event(env, hass, "binary_sensor.leak", "off", old="on")  # an HA state change still gets through
        assert seen == [("binary_sensor.leak", False)]

    asyncio.run(go())


def test_virtual_subscribe_sends_result_then_the_states_then_every_change(env):
    async def go():
        hass = FakeHass()
        plans = FakePlans([_vplan()])
        live = env.live.LiveRuntime(hass, plans)
        hass.states.d.update({"binary_sensor.leak": "off", "switch.sock": "off", "sensor.act": ""})
        await live.async_start()
        hass.data["plan_studio"]["live"] = live
        sent, subs = [], {}
        conn = types.SimpleNamespace(
            user=ADMIN,
            subscriptions=subs,
            send_result=lambda i, r=None: sent.append(("result", i)),
            send_message=lambda m: sent.append(("msg", m)),
            send_error=lambda i, code, text: sent.append(("error", code)),
        )
        env.ws.ws_virtual_subscribe(hass, conn, {"id": 5, "plan_id": "p1"})
        assert sent[0] == ("result", 5)
        assert sent[1] == ("msg", {"id": 5, "type": "event", "event": {"states": {"sleep": "off"}}})
        live.engine.on_intent("p1", "btn", {"action": "toggle"})
        await asyncio.gather(*hass.tasks)
        assert sent[-1] == ("msg", {"id": 5, "type": "event", "event": {"states": {"sleep": "on"}}})
        plans._plans = [_vplan(sleep=False)]
        live.reload()
        assert sent[-1] == ("msg", {"id": 5, "type": "event", "event": {"states": {}}})
        subs[5]()
        n = len(sent)
        plans._plans = [_vplan()]
        live.reload()
        assert len(sent) == n
        hass.data["plan_studio"].pop("live")
        env.ws.ws_virtual_subscribe(hass, conn, {"id": 6, "plan_id": "p1"})
        assert sent[-1] == ("error", "not_loaded")
        assert "plan_studio/virtual/subscribe" in env.cmds

    asyncio.run(go())


async def _drain(hass, rounds=20):
    """Run the tasks until none is pending; False when they still go on after `rounds` turns (a loop)."""
    for _ in range(rounds):
        pending = [t for t in hass.tasks if not t.done()]
        if not pending:
            return True
        await asyncio.gather(*pending)
    return not [t for t in hass.tasks if not t.done()]


def test_a_two_way_link_between_a_virtual_switch_and_a_light_ends(env):
    async def go():
        hass = FakeHass()
        plan = _vplan()
        plan["levels"][0]["devices"].append(
            {"id": "lamp", "name": "lamp", "props": {"kind": "ceiling_light"}, "bindings": {"control": "light.k"}})

        def control(rid, source, target):
            return {"id": rid, "name": rid, "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
                    "inputs": [], "onTrue": [], "onFalse": [],
                    "control": {"sources": [{"source": {"device": source}}], "on": [{"device": target, "do": "on"}],
                                "off": [{"device": target, "do": "off"}], "toggle": []}}

        plan["rules"] = [plan["rules"][0], control("a", "sleep", "lamp"), control("b", "lamp", "sleep")]
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        hass.states.d["light.k"] = "off"
        clock = [0.0]
        live = await _vstart(env, hass, plan=plan, clock=clock)
        assert await _drain(hass)
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # Sleep on (load control): the lamp follows
        assert await _drain(hass)
        assert live.virtual.state("virtual.sleep") == "on"
        assert [c[:3] for c in hass.services.calls] == [("light", "turn_on", {"entity_id": "light.k"})]
        _boiler_event(env, hass, "light.k", "on", ctx=hass.services.calls[-1][4], old="off")  # the lamp confirms
        assert await _drain(hass)
        assert live.virtual.state("virtual.sleep") == "on" and len(hass.services.calls) == 1  # a real echo: b is quiet
        clock[0] = 3.0
        _boiler_event(env, hass, "light.k", "off", old="on")  # a person: Sleep follows, the lamp is not switched again
        assert await _drain(hass)
        assert live.virtual.state("virtual.sleep") == "off" and len(hass.services.calls) == 1
        assert live.engine.snapshot("p1")["a"]["last"]["sent"] is False  # the lamp already read off

    asyncio.run(go())


def test_a_due_record_of_a_virtual_switch_reads_its_state_from_the_runtime(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, stored={"p1": {"sleep": "on"}}, clock=clock)
        await asyncio.gather(*hass.tasks)
        live._expected.sent("virtual.sleep", "on", 0.0, None)  # a record left behind while it reads on already
        live._arm()
        _tick(env, clock, 10.0)
        assert "virtual.sleep" not in live._expected._records  # confirmed silently: never "not confirmed"

    asyncio.run(go())


LOOP_LOG = "changes too fast: a rule loop; changes refused for 10 s"


def _loop_plan(rules):
    """_vplan's button rule (toggle Sleep) plus the given rules, and a second virtual switch v2."""
    p = _vplan()
    p["levels"][0]["devices"].append(
        {"id": "v2", "name": "v2", "props": {"kind": "virtual_switch"}, "bindings": {"control": "virtual.v2"}})
    p["rules"] = [p["rules"][0]] + rules
    return p


def _lc(rid, source, target, dos):
    """A load control rule: the source's on / off events switch the target to dos[0] / dos[1]."""
    return {"id": rid, "name": rid, "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [], "onTrue": [], "onFalse": [],
            "control": {"sources": [{"source": {"device": source}}], "on": [{"device": target, "do": dos[0]}],
                        "off": [{"device": target, "do": dos[1]}], "toggle": []}}


def _cond(rid, source, target, dos):
    """A condition rule: true / false switch the target to dos[0] / dos[1]."""
    return {"id": rid, "name": rid, "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 0,
            "inputs": [{"source": {"device": source}}], "onTrue": [{"device": target, "do": dos[0]}],
            "onFalse": [{"device": target, "do": dos[1]}]}


def test_a_load_control_loop_over_two_virtual_switches_stops_and_the_switch_works_again_after_10_s(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock, plan=_loop_plan(
            [_lc("a", "sleep", "v2", ("on", "off")), _lc("b", "v2", "sleep", ("off", "on"))]))
        assert await _drain(hass)
        frames = []
        live.virtual.subscribe("p1", lambda f: frames.append(f["states"]))
        with caplog.at_level("ERROR"):
            live.engine.on_intent("p1", "btn", {"action": "toggle"})
            assert await _drain(hass)  # the loop stopped
        assert len(frames) == 10  # five changes of each switch; Sleep's sixth within 1 s is refused
        assert caplog.text.count(LOOP_LOG) == 1 and "virtual.sleep " + LOOP_LOG in caplog.text
        b = live.engine.snapshot("p1")["b"]
        assert b["status"] == "error" and b["reason"] == "virtual switch loop"
        assert b["last"]["error"] == "virtual switch loop"
        assert "virtual.sleep" not in live._expected._records  # nothing retries the refused change
        state = live.virtual.state("virtual.sleep")
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # still refused within the 10 s
        assert await _drain(hass)
        assert live.virtual.state("virtual.sleep") == state and len(frames) == 10
        assert live.engine.snapshot("p1")["lc"]["reason"] == "virtual switch loop"
        clock[0] = 10.0
        with caplog.at_level("ERROR"):
            live.engine.on_intent("p1", "btn", {"action": "toggle"})  # accepted again; still a loop: trips again
            assert await _drain(hass)
        assert frames[10]["sleep"] != state  # the first change after the 10 s was applied
        assert caplog.text.count(LOOP_LOG) == 2  # one log per episode

    asyncio.run(go())


def test_a_condition_rule_loop_over_two_virtual_switches_stops(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        with caplog.at_level("ERROR"):
            live = await _vstart(env, hass, clock=clock, plan=_loop_plan(
                [_cond("x", "sleep", "v2", ("on", "off")), _cond("y", "v2", "sleep", ("off", "on"))]))
            assert await _drain(hass)
        assert caplog.text.count(LOOP_LOG) == 1
        reasons = {rid: live.engine.snapshot("p1")[rid].get("reason") for rid in ("x", "y")}
        assert "virtual switch loop" in reasons.values()

    asyncio.run(go())


def test_normal_use_of_a_virtual_switch_never_trips_the_loop_breaker(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock)
        assert await _drain(hass)
        with caplog.at_level("ERROR"):
            live.engine.on_intent("p1", "btn", {"action": "toggle"})
            live.engine.on_intent("p1", "btn", {"action": "toggle"})  # a double press in one turn
            assert await _drain(hass)
            assert live.virtual.state("virtual.sleep") == "off"
            for _ in range(3):  # five changes within the same second: still normal use
                live.engine.on_intent("p1", "btn", {"action": "toggle"})
                assert await _drain(hass)
        assert live.virtual.state("virtual.sleep") == "on" and LOOP_LOG not in caplog.text
        assert live.engine.snapshot("p1")["lc"]["status"] == "ok"

    asyncio.run(go())


# --- announcements (say, play, notify) ------------------------------------------------

AUTO_MP3 = "media-source://media_source/local/Auto.mp3"
ANNOUNCE_SERVICES = {("tts", "speak"), ("media_player", "play_media"), ("notify", "mobile_app_phone")}


def _announce_plan(*actions):
    """The leak rule switching the socket off, plus announcements when true (all three by default)."""
    p = _plan()
    p["levels"][0]["devices"] += [
        {"id": "sp", "name": "Speaker", "props": {"kind": "speaker"},
         "bindings": {"player": "media_player.vlc", "voice": "tts.piper"}},
        {"id": "ph", "name": "Phone", "props": {"kind": "phone", "notify": "mobile_app_phone"}, "bindings": {}},
    ]
    p["rules"][0]["onTrue"] += list(actions) or [
        {"device": "sp", "do": "say", "text": "Go bathe"},
        {"device": "sp", "do": "play", "media": AUTO_MP3},
        {"device": "ph", "do": "notify", "text": "Go bathe", "title": "Boiler"},
    ]
    return p


def test_announcements_are_one_call_each_with_their_service_data_own_context_and_no_expected_state(env):
    async def go():
        hass = FakeHass()
        hass.services.known |= ANNOUNCE_SERVICES
        hass.states.d["media_player.vlc"] = "idle"
        live = await _start(env, hass, _announce_plan())
        ignored = []
        orig = live.runtime.ignore_context
        live.runtime.ignore_context = lambda cid: (ignored.append(cid), orig(cid))[1]
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert hass.services.calls == []  # tasks: no reentrancy
        await asyncio.gather(*hass.tasks)
        assert [c[:4] for c in hass.services.calls] == [
            ("switch", "turn_off", {"entity_id": "switch.sock"}, True),
            ("tts", "speak", {"entity_id": "tts.piper", "media_player_entity_id": "media_player.vlc",
                              "message": "Go bathe"}, True),
            ("media_player", "play_media", {"entity_id": "media_player.vlc", "media_content_id": AUTO_MP3,
                                            "media_content_type": "music"}, True),
            ("notify", "mobile_app_phone", {"message": "Go bathe", "title": "Boiler"}, True),
        ]
        assert ignored == [c[4].id for c in hass.services.calls]
        assert set(live._expected._records) == {"switch.sock"}  # the socket's expected state only
        assert live.engine.snapshot("p1")["r1"]["status"] == "ok"

    asyncio.run(go())


def test_an_announcement_is_never_held_until_ha_has_started(env):
    async def go():
        hass = FakeHass()
        hass.services.known |= ANNOUNCE_SERVICES
        hass.states.d["media_player.vlc"] = "idle"
        hass.state = CoreState.not_running
        live = await _start(env, hass, _announce_plan())
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")  # fired while HA starts: the socket waits, nothing is said
        assert [d[:3] for d in live._deferred] == [("switch", "turn_off", "switch.sock")]
        with pytest.raises(RuntimeError, match="not running"):
            live._call("notify", "mobile_app_phone", None, lambda *a: None, data={"message": "x"})
        assert len(live._deferred) == 1
        _fire_started(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [c[:2] for c in hass.services.calls] == [("switch", "turn_off")]

    asyncio.run(go())


def test_a_failed_announcement_is_service_failed_and_never_sent_again(env):
    async def go():
        hass = FakeHass()
        hass.services.known |= ANNOUNCE_SERVICES
        hass.states.d["media_player.vlc"] = "idle"
        plan = _announce_plan()
        plan["rules"][0]["onTrue"] = [{"device": "sp", "do": "play", "media": AUTO_MP3}]
        live = await _start(env, hass, plan)
        hass.services.fail = "boom"
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["status"] == "error" and trace["reason"] == "service failed"
        assert {"action": "play", "error": "service failed"}.items() <= trace["last"].items()
        hass.services.fail = None
        hass.states.d["media_player.vlc"] = "playing"
        live.engine.handle_state("media_player.vlc")
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert [c[:2] for c in hass.services.calls] == [("media_player", "play_media")]

    asyncio.run(go())


# --- a light's switch-off is sent twice, 1 s apart, when its device has repeatOff (a dimmer may drop it while
# Zigbee2MQTT reports off at once) -------------------------------------------------------------------------------------

LAMP_OFF = ("light", "turn_off", {"entity_id": "light.k"})


def _repeat_plan():
    """The kitchen light motion control rule; the light device sends its switch-off twice (repeatOff)."""
    plan = _motion_plan()
    plan["levels"][0]["devices"][0]["props"]["repeatOff"] = True
    return plan


def _repeats(env):
    """The armed repeats of a light's switch-off: the only 1 s timers."""
    return [t for t in env.later if t["on"] and t["delay"] == env.live.REPEAT_OFF]


def _fire(timers):
    for t in timers:
        t["on"] = False
        t["action"](datetime.datetime.now())


async def _light_off_sent(env, hass, clock, plan=None):
    """The light found on under motion; the motion ends, the off delay is over: the rule switches it off at 100.0. The
    light has repeatOff unless another plan is given."""
    live = await _light_start(env, hass, clock, plan or _repeat_plan(), **{"light.k": "on", "binary_sensor.pir": "on"})
    _boiler_event(env, hass, "binary_sensor.pir", "off", old="on")
    _tick(env, clock, 100.0)
    await asyncio.gather(*hass.tasks)
    assert [c[:3] for c in hass.services.calls] == [LAMP_OFF]
    return live


def test_a_light_switch_off_is_sent_once_more_1_s_later_and_the_rule_sees_nothing_of_it(env):
    """Review focus 1."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        first = hass.services.calls[0][4]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=first, old="on")  # Zigbee2MQTT reports off at once
        await asyncio.gather(*hass.tasks)
        before = _ml(live)
        assert before["verdict"] is False and before["status"] == "ok"
        (repeat,) = _repeats(env)
        assert repeat["delay"] == 1
        seen = _spy_engine(live)
        clock[0] = 101.0
        _fire([repeat])
        await asyncio.gather(*hass.tasks)
        assert [c[:4] for c in hass.services.calls] == [(*LAMP_OFF, True)] * 2
        again = hass.services.calls[1][4]
        assert again is not first and live.runtime.is_own((again.id, None))  # its change, if any, is no press
        assert "light.k" not in live._expected._records  # nothing recorded: no retry, no expiry of the repeat
        assert _ml(live) == before and seen == []  # the engine never hears of it
        assert not _repeats(env)  # the repeat is not repeated
        for t in (110.0, 160.0, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2 and _ml(live) == before

    asyncio.run(go())


def test_a_light_without_repeat_off_gets_one_switch_off(env):
    """Review focus 4."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock, _motion_plan())
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[0][4], old="on")
        await asyncio.gather(*hass.tasks)
        assert not _repeats(env)
        for t in (101.0, 110.0, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF]
        assert _ml(live)["verdict"] is False and _ml(live)["status"] == "ok"

    asyncio.run(go())


def _repeat_off_plans():
    """p1: light.k of a ceiling light without the prop and a wall light with it (a shared entity); p0: light.z with
    the prop, a socket bound to light.s with it (not a light kind), a ceiling light over switch.w with it (not a light
    entity) and a wall light over light.n with a value other than true."""
    plan = _motion_plan()
    second = {"id": "lamp2", "name": "lamp2", "props": {"kind": "wall_light", "repeatOff": True},
              "bindings": {"control": "light.k"}}
    plan["levels"].append({"devices": [second]})
    other = {"id": "p0", "levels": [{"devices": [
        {"id": "z", "name": "z", "props": {"kind": "ceiling_light", "repeatOff": True}, "bindings": {"control": "light.z"}},
        {"id": "s", "name": "s", "props": {"kind": "socket", "repeatOff": True}, "bindings": {"control": "light.s"}},
        {"id": "w", "name": "w", "props": {"kind": "ceiling_light", "repeatOff": True}, "bindings": {"control": "switch.w"}},
        {"id": "n", "name": "n", "props": {"kind": "wall_light", "repeatOff": "yes"}, "bindings": {"control": "light.n"}},
    ]}]}
    return other, plan, second


async def _repeat_off_start(env, hass, plans):
    hass.services.known |= {("light", "turn_on"), ("light", "turn_off"), ("switch", "turn_off")}
    hass.states.d.update({"light.k": "off", "light.z": "off", "light.s": "off", "light.n": "off", "switch.w": "off",
                          "binary_sensor.pir": "off"})
    live = env.live.LiveRuntime(hass, FakePlans(plans))
    live._now = lambda: 100.0
    await live.async_start()
    return live


def test_any_light_device_of_a_shared_entity_with_repeat_off_enables_it(env):
    async def go():
        hass = FakeHass()
        other, plan, _ = _repeat_off_plans()
        live = await _repeat_off_start(env, hass, [other, plan])
        for eid in ("light.k", "light.z", "light.s", "light.n", "switch.w"):
            live._call(eid.split(".")[0], "turn_off", eid, on_error=lambda *a: None)
        await asyncio.gather(*hass.tasks)
        assert len(_repeats(env)) == 2
        _fire(_repeats(env))
        await asyncio.gather(*hass.tasks)
        assert [c[2]["entity_id"] for c in hass.services.calls[5:]] == ["light.k", "light.z"]

    asyncio.run(go())


def test_a_save_removing_repeat_off_stops_the_repeat(env):
    async def go():
        hass = FakeHass()
        other, plan, second = _repeat_off_plans()
        live = await _repeat_off_start(env, hass, [other, plan])
        live._call("light", "turn_off", "light.k", on_error=lambda *a: None)
        await asyncio.gather(*hass.tasks)
        (armed,) = _repeats(env)
        del second["props"]["repeatOff"]
        live.reload()  # a save
        _fire([armed])  # armed before the save: not sent any more
        live._call("light", "turn_on", "light.k", on_error=lambda *a: None)
        live._call("light", "turn_off", "light.k", on_error=lambda *a: None)
        await asyncio.gather(*hass.tasks)
        assert not _repeats(env)
        assert [c[1] for c in hass.services.calls] == ["turn_off", "turn_on", "turn_off"]

    asyncio.run(go())


def test_a_failed_repeat_is_only_logged(env, caplog):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[0][4], old="on")
        await asyncio.gather(*hass.tasks)
        before = _ml(live)
        hass.services.fail = "boom"
        _fire(_repeats(env))
        await asyncio.gather(*hass.tasks, return_exceptions=True)
        assert len(hass.services.calls) == 2 and _ml(live) == before
        warned = [r for r in caplog.records if r.levelname == "WARNING" and "light.k" in r.getMessage()]
        assert len(warned) == 1 and "boom" in warned[0].getMessage()

    asyncio.run(go())


@pytest.mark.parametrize("state", ["unavailable", "unknown", None])
def test_a_light_without_data_at_the_repeat_still_gets_it(env, state):
    async def go():
        hass, clock = FakeHass(), [100.0]
        await _light_off_sent(env, hass, clock)
        if state is None:
            hass.states.d.pop("light.k")
        else:
            hass.states.d["light.k"] = state
        _fire(_repeats(env))
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF] * 2

    asyncio.run(go())


def test_a_newer_command_within_the_1_s_cancels_the_repeat(env):
    """Review focus 2: motion again right after the off: the rule switches the light on; the off is not repeated."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[0][4], old="on")
        (repeat,) = _repeats(env)
        clock[0] = 100.5
        _boiler_event(env, hass, "binary_sensor.pir", "on", old="off")
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_off", "turn_on"]
        assert not repeat["on"] and not _repeats(env)  # cancelled; a switch-on is never repeated
        for t in (101.0, 110.5):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert "turn_off" not in [c[1] for c in hass.services.calls[1:]]
        assert _ml(live)["verdict"] is True

    asyncio.run(go())


def test_a_light_reading_on_at_the_repeat_is_left_alone(env):
    """Review focus 3, the device (or a person) keeps it on: the off is not confirmed by +1 s."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        before = _ml(live)
        clock[0] = 101.0
        _fire(_repeats(env))
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1 and _ml(live) == before

    asyncio.run(go())


def test_a_bounce_back_on_is_re_sent_by_the_filter_and_not_repeated_while_the_light_reads_on(env):
    """Review focus 3, a bounce: the filter's re-send goes at once; the light still reads on at +1 s (the re-send is
    lost): no repeat (the 10 s retry covers it)."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        ctx = hass.services.calls[0][4]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")  # back on by itself
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF] * 2  # the filter's re-send, at once
        (repeat,) = _repeats(env)  # the re-send's own; the first one is cancelled by it
        clock[0] = 101.07
        _fire([repeat])
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 2 and _ml(live)["verdict"] is False

    asyncio.run(go())


def test_a_bounce_right_after_the_repeat_is_still_filtered_and_re_sent(env):
    """The repeat and a bounce at the same time, the repeat first: it goes (the light still reads off); the bounce is
    filtered and re-sent as ever; the re-send gets its own repeat; no error."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        ctx = hass.services.calls[0][4]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")
        clock[0] = 101.0
        _fire(_repeats(env))
        _boiler_event(env, hass, "light.k", "on", ctx=ctx, old="off")  # the bounce, inside its 1 s window
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF] * 3  # first, repeat, the filter's re-send
        assert live.engine._lookup("light.k")[0] == "off"  # hidden from the rules
        clock[0] = 101.1
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[2][4], old="on")
        for t in (102.0, 111.1, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF] * 4  # the re-send's own repeat
        tr = _ml(live)
        assert tr["verdict"] is False and tr["status"] == "ok" and "error" not in tr["last"]

    asyncio.run(go())


def _light_rule_plan():
    """A wet sensor switches a ceiling light (light.k, repeatOff) off."""
    plan = _plan()
    plan["levels"][0]["devices"][1] = {
        "id": "sw", "name": "sw", "props": {"kind": "ceiling_light", "repeatOff": True},
        "bindings": {"control": "light.k"}}
    return plan


def test_a_switch_off_a_light_on_and_a_virtual_switch_are_sent_once(env):
    """Review focus 4."""
    async def go():
        hass = FakeHass()
        await _start(env, hass)  # a wet sensor switches switch.sock off
        _event(env, hass, "binary_sensor.leak", "on")
        await asyncio.gather(*hass.tasks)
        assert [c[:2] for c in hass.services.calls] == [("switch", "turn_off")]
        assert not _repeats(env)
        _fire([t for t in env.later if t["on"]])
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        await _light_on_confirmed(env, hass, clock, live)
        assert not _repeats(env)
        _fire([t for t in env.later if t["on"] and t["delay"] != 180])
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]

        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock, stored={"p1": {"sleep": "on"}})
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # Sleep off
        await asyncio.gather(*hass.tasks)
        assert live.virtual.state("virtual.sleep") == "off"
        assert not _repeats(env) and not [c for c in hass.services.calls if c[0] in ("light", "virtual")]

    asyncio.run(go())


def test_unload_within_the_1_s_sends_no_repeat_and_leaves_no_timer(env):
    """Review focus 5."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_off_sent(env, hass, clock)
        (repeat,) = _repeats(env)
        await live.async_stop()
        assert not repeat["on"] and not [t for t in env.later if t["on"]]
        await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1

    asyncio.run(go())


def test_an_off_held_until_ha_has_started_is_repeated_1_s_after_its_actual_send(env):
    async def go():
        hass = FakeHass()
        hass.services.known |= {("light", "turn_on"), ("light", "turn_off")}
        hass.state = CoreState.not_running
        hass.states.d["light.k"] = "on"
        live = await _start(env, hass, _light_rule_plan())
        hass.states.d["binary_sensor.leak"] = "on"
        live.engine.handle_state("binary_sensor.leak")
        assert hass.services.calls == [] and not _repeats(env)  # held for the start
        _fire_started(env, hass)
        (repeat,) = _repeats(env)
        await asyncio.gather(*hass.tasks)
        hass.states.d["light.k"] = "off"
        _fire([repeat])
        await asyncio.gather(*hass.tasks)
        assert [c[:3] for c in hass.services.calls] == [LAMP_OFF] * 2

    asyncio.run(go())


# --- the hand command: a dashboard card's tap switches a device as a person's hand on its switch would ----------------


async def _refused(env, live, did, do="toggle", plan="p1"):
    """(code, text) of the CommandError a tap answers."""
    with pytest.raises(env.live.CommandError) as err:
        await live.user_command(plan, did, do, "u1")
    return err.value.code, str(err.value)


def _rules_off(plan):
    plan["rules"] = []
    return plan


def test_a_tap_toggles_from_the_state_the_entity_reads_and_on_off_are_literal(env):
    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        await live.user_command("p1", "sw", "toggle", "u1")  # reads off: switched on
        hass.states.d["switch.sock"] = "on"
        await live.user_command("p1", "sw", "toggle", "u1")  # reads on: switched off
        await live.user_command("p1", "sw", "on", "u1")  # literal, whatever it reads
        hass.states.d["switch.sock"] = "off"
        await live.user_command("p1", "sw", "off", "u1")
        assert [c[:4] for c in hass.services.calls] == [
            ("switch", s, {"entity_id": "switch.sock"}, True) for s in ("turn_on", "turn_off", "turn_on", "turn_off")]
        assert [c[4].user_id for c in hass.services.calls] == ["u1"] * 4  # the logbook names the person
        assert hass.tasks == []  # awaited: the answer is the call's outcome

    asyncio.run(go())


def test_a_tap_on_a_dimmer_carries_its_brightness(env):
    """Review focus 4."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock, _bright_plan())
        await live.user_command("p1", "lamp", "toggle", "u1")
        hass.states.d["light.k"] = "on"
        await live.user_command("p1", "lamp", "toggle", "u1")
        assert _sent(hass) == [LAMP_ON, LAMP_OFF]

    asyncio.run(go())


@pytest.mark.parametrize("state", [None, "unavailable", "unknown"])
def test_a_tap_on_a_device_without_data_answers_unavailable_and_sends_nothing(env, state):
    """Review focus 4."""
    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        if state is None:
            hass.states.d.pop("switch.sock")
        else:
            hass.states.d["switch.sock"] = state
        for do in ("toggle", "on", "off"):
            assert (await _refused(env, live, "sw", do))[0] == "unavailable"
        assert hass.services.calls == [] and hass.tasks == []

    asyncio.run(go())


def test_a_tap_answers_not_found_and_not_allowed(env):
    async def go():
        hass = FakeHass()
        plan = _ws_plan()

        def dev(i, kind, bindings, props=None):
            return {"id": i, "name": i, "props": {"kind": kind, **(props or {})}, "bindings": bindings}

        plan["levels"][0]["devices"] += [
            dev("valve", "valve", {"state": "valve.water"}),
            dev("pir", "motion_sensor", {"motion": "binary_sensor.pir"}),
            dev("eq", "equipment", {"control": "switch.eq"}),
            dev("eq2", "equipment", {"control": "switch.eq2"}, {"controllable": True}),
        ]
        live = await _xstart(env, hass, plan, [0.0], **WS_OFF, **{
            "valve.water": "open", "binary_sensor.pir": "off", "switch.eq": "off", "switch.eq2": "off"})
        assert (await _refused(env, live, "sw", plan="nope"))[0] == "not_found"
        assert (await _refused(env, live, "nope"))[0] == "not_found"
        # a valve, a motion sensor, equipment without Controllable, a wall switch (a mode button)
        for did in ("valve", "pir", "eq", "ws"):
            for do in ("toggle", "on", "off"):
                assert (await _refused(env, live, did, do))[0] == "not_allowed"
        assert hass.services.calls == []
        await live.user_command("p1", "eq2", "toggle", "u1")  # controllable equipment
        assert _sent(hass) == [("switch", "turn_on", {"entity_id": "switch.eq2"})]

    asyncio.run(go())


@pytest.mark.parametrize("core", [CoreState.not_running, CoreState.starting])
def test_a_tap_before_ha_has_started_answers_not_ready(env, core):
    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        hass.state = core
        assert (await _refused(env, live, "sw"))[0] == "not_ready"
        assert hass.services.calls == [] and hass.tasks == []

    asyncio.run(go())


def test_a_tap_whose_call_raises_or_hangs_answers_failed(env, monkeypatch):
    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        hass.services.fail = "boom"
        assert await _refused(env, live, "sw") == ("failed", "boom")
        hass.services.fail = None

        async def hang(*a, **k):
            await asyncio.sleep(1)

        monkeypatch.setattr(env.live, "CALL_TIMEOUT", 0.01)
        hass.services.async_call = hang
        assert await _refused(env, live, "sw") == ("failed", "TimeoutError")  # an error without text: its type

    asyncio.run(go())


def test_a_tap_on_a_light_whose_relay_is_its_wall_switch_button_is_no_press_and_the_mode_stays_auto(env):
    """Review focus 3, Entrance: the light's relay is also the wall switch the light motion control rule takes as its
    button (a flip of it = manual). A tap switches the relay, yet the mode never changes."""
    async def go():
        hass, clock = FakeHass(), [100.0]

        def dev(i, kind, bindings, props=None):
            return {"id": i, "name": i, "props": {"kind": kind, **(props or {})}, "bindings": bindings}

        plan = {"id": "p1", "levels": [{"devices": [
            dev("lamp", "ceiling_light", {"control": "switch.relay"}),
            dev("ws", "wall_switch", {"state": "switch.relay"}, {"autoByDoubleToggle": True}),
            dev("pir", "motion_sensor", {"motion": "binary_sensor.pir"}),
        ]}], "rules": [{
            "id": "r1", "name": "Entrance", "zoneId": None, "combine": "any", "onDelay": 0, "offDelay": 180,
            "inputs": [], "onTrue": [], "onFalse": [],
            "motionLight": {"light": "lamp", "sensors": ["pir"], "minOn": 0, "buttons": ["ws"], "autoAfter": 0},
        }]}
        hass.states.changed["binary_sensor.pir"] = time.time()
        live = await _xstart(env, hass, plan, clock, **{"switch.relay": "off", "binary_sensor.pir": "off"})
        await live.user_command("p1", "lamp", "toggle", "u1")
        (call,) = hass.services.calls
        assert call[:3] == ("switch", "turn_on", {"entity_id": "switch.relay"})
        _boiler_event(env, hass, "switch.relay", "on", ctx=call[4], old="off")  # the relay follows, the tap's context
        await asyncio.gather(*hass.tasks)
        tr = live.engine.snapshot("p1")["r1"]
        assert _press(live, "ws") is None and tr["motionLight"]["mode"] == "auto" and live.engine.motion_modes() == {}
        assert len(hass.services.calls) == 1
        clock[0] = 110.0
        _boiler_event(env, hass, "switch.relay", "off", old="on")  # the same by a hand on the wall switch: a press
        assert _press(live, "ws")["value"] == "off"
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "manual"

    asyncio.run(go())


def test_a_tap_ends_a_timed_switch_run(env):
    """Review focus 3."""
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _tstart(env, hass, _timed_plan())
        live._now = lambda: clock[0]
        live.engine.on_intent("p1", "btn", {"action": "toggle"})  # the run starts: on
        await asyncio.gather(*hass.tasks)
        _boiler_event(env, hass, "switch.relay", "on", ctx=hass.services.calls[0][4], old="off")
        assert live.engine.snapshot("p1")["r1"]["timed"]["running"] is True
        clock[0] = 5.0  # past the bounce window of the run's on
        await live.user_command("p1", "v", "toggle", "u1")  # reads on: off
        _boiler_event(env, hass, "switch.relay", "off", ctx=hass.services.calls[-1][4], old="on")
        await asyncio.gather(*hass.tasks)
        trace = live.engine.snapshot("p1")["r1"]
        assert trace["timed"]["running"] is False and trace["last"]["reason"] == "ended: switched elsewhere"
        assert _tcalls(hass) == ["turn_on", "turn_off"]

    asyncio.run(go())


def test_a_tap_pauses_an_outside_light_rule(env):
    """Review focus 3."""
    async def go():
        hass = FakeHass()
        live = await _ostart(env, hass)
        await asyncio.gather(*hass.tasks)
        assert [c[1] for c in hass.services.calls] == ["turn_on"]  # the start's on
        await live.user_command("p1", "ext", "toggle", "u1")  # reads on: off
        _boiler_event(env, hass, "switch.ext", "off", ctx=hass.services.calls[-1][4], old="on")
        await asyncio.gather(*hass.tasks)
        (key, saved), = _osaves()
        assert list(saved["p1"]) == ["r1"] and live.engine.pauses() == saved
        assert [c[1] for c in hass.services.calls] == ["turn_on", "turn_off"]  # the tap only: the rule is paused

    asyncio.run(go())


def test_a_tap_s_change_is_own_for_the_containers_and_a_person_s_change_for_the_rules(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _xstart(env, hass, _ws_plan(), clock, **WS_OFF)
        seen = _spy_engine(live)
        await live.user_command("p1", "sw", "toggle", "u1")
        tap = hass.services.calls[-1][4]
        _boiler_event(env, hass, "switch.sock", "on", ctx=tap, old="off")
        assert _press(live) is None and seen == [("switch.sock", False)]
        # a change caused by the tap (an HA automation reacting to it: the tap's context is its parent): no press either
        child = Context()
        child.parent_id = tap.id
        clock[0] = 10.0
        _boiler_event(env, hass, "switch.sock", "off", ctx=child, old="on")
        assert _press(live) is None and seen[-1] == ("switch.sock", False)
        # Plan Studio's own context stays own for both
        own = Context()
        live.runtime.ignore_context(own.id)
        clock[0] = 20.0
        _boiler_event(env, hass, "switch.sock", "on", ctx=own, old="off")
        assert _press(live) is None and seen[-1] == ("switch.sock", True)
        # so does a change that brings the state a rule's command is on its way to
        hass.states.d["switch.sock"] = "off"
        clock[0] = 30.0
        _boiler_event(env, hass, "binary_sensor.leak", "on", old="off")  # r1: socket on
        await asyncio.gather(*hass.tasks)
        assert "switch.sock" in live._expected._records
        await live.user_command("p1", "sw", "toggle", "u1")  # reads off: on
        _boiler_event(env, hass, "switch.sock", "on", ctx=hass.services.calls[-1][4], old="off")
        assert _press(live) is None and seen[-1] == ("switch.sock", True)
        assert "switch.sock" not in live._expected._records

    asyncio.run(go())


def test_the_hand_contexts_kept_are_the_newest_200(env):
    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        for _ in range(201):
            await live.user_command("p1", "sw", "on", "u1")
        first, second = hass.services.calls[0][4], hass.services.calls[1][4]
        _boiler_event(env, hass, "switch.sock", "on", ctx=second, old="off")  # the oldest one kept: no press
        assert _press(live) is None
        _boiler_event(env, hass, "switch.sock", "off", ctx=first, old="on")  # forgotten: a flip of the wall switch
        assert _press(live)["value"] == "off"

    asyncio.run(go())


def test_a_tap_records_no_expected_state_and_a_bounce_after_it_goes_everywhere(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock, _rules_off(_motion_plan()))
        told = _told(live, "light.k")
        await live.user_command("p1", "lamp", "toggle", "u1")
        assert live._expected._records == {} and live._expected.next_at() is None  # no retry, no "not confirmed"
        assert not [t for t in env.later if t["on"]]
        tap = hass.services.calls[0][4]
        clock[0] = 100.06
        _boiler_event(env, hass, "light.k", "on", ctx=tap, old="off")
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "off", ctx=tap, old="on")  # the dimmer switches back by itself
        assert told == [("runtime", "on"), ("power", "on"), ("engine", "on"),
                        ("runtime", "off"), ("power", "off"), ("engine", "off")]
        for t in (110.0, 170.0):
            _tick(env, clock, t)
            await asyncio.gather(*hass.tasks)
        assert len(hass.services.calls) == 1  # never sent again

    asyncio.run(go())


def test_a_tap_inside_the_bounce_window_of_a_rule_s_command_is_a_person_s_change_not_a_bounce(env):
    """The rule switched the light on under motion; 0.4 s after the confirmation a tap switches it off: the person's
    change, not the device switching back (no re-send): the rule waits for new motion as for any switch-off
    elsewhere."""
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        await _light_on_confirmed(env, hass, clock, live)
        await live.user_command("p1", "lamp", "toggle", "u1")  # reads on: off
        assert hass.services.calls[-1][:2] == ("light", "turn_off")
        told = _told(live, "light.k")
        clock[0] = 100.46
        _boiler_event(env, hass, "light.k", "off", ctx=hass.services.calls[-1][4], old="on")
        await asyncio.gather(*hass.tasks)
        assert told == [("runtime", "off"), ("power", "off"), ("engine", "off")]
        assert [c[1] for c in hass.services.calls] == ["turn_on", "turn_off"]  # not re-sent
        tr = _ml(live)
        assert tr["verdict"] is False and tr["last"]["reason"] == RELEASED and tr["motionLight"]["mode"] == "auto"

    asyncio.run(go())


def test_a_tap_reads_the_device_as_it_is_while_a_bounce_is_hidden(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock)
        ctx = await _light_on_confirmed(env, hass, clock, live)
        clock[0] = 100.07
        _boiler_event(env, hass, "light.k", "off", ctx=ctx, old="on")  # a bounce: hidden, the on re-sent
        await asyncio.gather(*hass.tasks)
        assert live.engine._lookup("light.k")[0] == "on"  # the rules read the commanded state
        await live.user_command("p1", "lamp", "toggle", "u1")  # the device reads off: on
        assert hass.services.calls[-1][:2] == ("light", "turn_on")

    asyncio.run(go())


def test_a_tap_sets_a_virtual_switch_its_readers_see_it_and_a_refused_change_answers_failed(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock)  # the leak is wet; the socket rule waits for Sleep (the gate)
        assert await _drain(hass) and hass.services.calls == []
        frames = []
        live.virtual.subscribe("p1", lambda f: frames.append(f["states"]))
        seen = _spy_engine(live)
        await live.user_command("p1", "sleep", "toggle", "u1")
        assert live.virtual.state("virtual.sleep") == "on" and frames == [{"sleep": "on"}]
        assert seen == [("virtual.sleep", False)]  # a person's change for the rules
        assert await _drain(hass)
        assert _sent(hass) == [("switch", "turn_on", {"entity_id": "switch.sock"})]  # the gate opened
        assert "virtual.sleep" not in live._expected._records
        refused = []
        live.engine.command_refused = lambda *a: refused.append(a)
        for _ in range(4):  # five changes within 1 s
            await live.user_command("p1", "sleep", "toggle", "u1")
        assert await _drain(hass)
        assert await _refused(env, live, "sleep") == ("failed", "virtual switch loop")
        assert live.virtual.state("virtual.sleep") == "on" and len(frames) == 5
        assert refused == [] and "virtual.sleep" not in live._expected._records  # no rule is told, nothing used up

    asyncio.run(go())


def test_a_hand_command_that_trips_the_loop_breaker_does_not_blame_a_rule(env, caplog):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock)
        assert await _drain(hass)
        with caplog.at_level("ERROR"):
            for _ in range(5):
                await live.user_command("p1", "sleep", "toggle", "u1")
            with pytest.raises(env.live.CommandError):
                await live.user_command("p1", "sleep", "toggle", "u1")
        assert "virtual.sleep changes too fast; changes refused for 10 s" in caplog.text
        assert "rule loop" not in caplog.text

    asyncio.run(go())


def test_a_tap_off_of_a_repeat_off_light_is_repeated_and_a_tap_ends_a_pending_repeat(env):
    async def go():
        hass, clock = FakeHass(), [100.0]
        live = await _light_start(env, hass, clock, _rules_off(_repeat_plan()), **{"light.k": "on"})
        await live.user_command("p1", "lamp", "toggle", "u1")  # reads on: off
        (repeat,) = _repeats(env)
        hass.states.d["light.k"] = "off"
        _fire([repeat])
        await asyncio.gather(*hass.tasks)
        assert _sent(hass) == [LAMP_OFF] * 2
        live._call("light", "turn_off", "light.k", on_error=lambda *a: None)  # a rule's off: its repeat is pending
        await asyncio.gather(*hass.tasks)
        (pending,) = _repeats(env)
        await live.user_command("p1", "lamp", "on", "u1")
        assert not pending["on"] and not _repeats(env)
        assert [c[1] for c in hass.services.calls] == ["turn_off", "turn_off", "turn_off", "turn_on"]

    asyncio.run(go())


class _Perms:
    """connection.user.permissions: check_entity answers `ok` and records (entity_id, policy)."""

    def __init__(self, ok):
        self.ok, self.asked = ok, []

    def check_entity(self, entity_id, policy):
        self.asked.append((entity_id, policy))
        return self.ok


def test_device_command_needs_control_permission_for_the_entity_virtual_ones_too(env):
    async def go():
        hass, clock = FakeHass(), [0.0]
        live = await _vstart(env, hass, clock=clock)
        assert await _drain(hass)
        hass.data["plan_studio"]["live"] = live
        cmd = env.cmds["plan_studio/device/command"]
        for ok in (False, True):
            perms, sent = _Perms(ok), []
            conn = types.SimpleNamespace(
                user=types.SimpleNamespace(is_admin=False, id="u7", permissions=perms),
                send_result=lambda i, r=None: sent.append(("result", i)),
                send_error=lambda i, code, text: sent.append(("error", i, code, text)))
            calls, hands = len(hass.services.calls), dict(live._hand)
            for n, did in enumerate(("sw", "sleep")):
                await cmd(hass, conn, {"id": n, "plan_id": "p1", "device_id": did, "do": "on"})
            ents = [e for e, _ in perms.asked]
            assert ents == ["switch.sock", "virtual.sleep"] and {p for _, p in perms.asked} == {"control"}
            if ok:
                assert sent == [("result", 0), ("result", 1)] and live.virtual.state("virtual.sleep") == "on"
            else:
                assert sent == [("error", n, "unauthorized", "not allowed for this user") for n in (0, 1)]
                assert live.virtual.state("virtual.sleep") == "off"
                assert len(hass.services.calls) == calls and live._hand == hands  # nothing sent, no hand context

    asyncio.run(go())


def test_device_command_is_open_to_every_user_and_answers_the_error_codes(env):
    import voluptuous as vol

    async def go():
        hass = FakeHass()
        live = await _xstart(env, hass, _ws_plan(), [0.0], **WS_OFF)
        hass.data["plan_studio"]["live"] = live
        sent = []
        conn = types.SimpleNamespace(
            user=types.SimpleNamespace(is_admin=False, id="u7", permissions=_Perms(True)),
            send_result=lambda i, r=None: sent.append(("result", i, r)),
            send_error=lambda i, code, text: sent.append(("error", i, code)),
        )
        cmd = env.cmds["plan_studio/device/command"]
        await cmd(hass, conn, {"id": 1, "plan_id": "p1", "device_id": "sw", "do": "toggle"})
        assert sent == [("result", 1, {})] and hass.services.calls[-1][4].user_id == "u7"
        await cmd(hass, conn, {"id": 2, "plan_id": "p1", "device_id": "leak", "do": "on"})
        await cmd(hass, conn, {"id": 3, "plan_id": "p1", "device_id": "nope", "do": "on"})
        hass.services.fail = "boom"
        await cmd(hass, conn, {"id": 4, "plan_id": "p1", "device_id": "sw", "do": "off"})
        hass.data["plan_studio"].pop("live")
        await cmd(hass, conn, {"id": 5, "plan_id": "p1", "device_id": "sw", "do": "off"})
        assert sent[1:] == [("error", 2, "not_allowed"), ("error", 3, "not_found"), ("error", 4, "failed"),
                            ("error", 5, "not_loaded")]
        schema = vol.Schema(env.schemas["plan_studio/device/command"])
        schema({"type": "plan_studio/device/command", "plan_id": "p1", "device_id": "sw", "do": "toggle"})
        with pytest.raises(vol.Invalid):
            schema({"type": "plan_studio/device/command", "plan_id": "p1", "device_id": "sw", "do": "open"})

    asyncio.run(go())


def test_rule_press_is_open_to_every_user_and_answers_the_error_codes(env):
    """Spec modes card §4.2: a dashboard card's mode button; the engine's screen_press does the work."""
    import voluptuous as vol

    async def go():
        hass = FakeHass()
        live = await _mstart(env, hass, light="on")
        hass.data["plan_studio"]["live"] = live
        sent = []
        conn = types.SimpleNamespace(
            user=types.SimpleNamespace(is_admin=False, id="u7", permissions=_Perms(True)),
            send_result=lambda i, r=None: sent.append(("result", i, r)),
            send_error=lambda i, code, text: sent.append(("error", i, code, text)),
        )
        cmd = env.cmds["plan_studio/rule/press"]

        async def press(n, rule_id, do):
            call = cmd(hass, conn, {"id": n, "plan_id": "p1", "rule_id": rule_id, "do": do})
            if asyncio.iscoroutine(call):
                await call

        await press(1, "r1", "manual")
        await asyncio.gather(*hass.tasks)
        assert sent == [("result", 1, {})] and hass.services.calls == []
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "manual"
        (_key, saved), = _msaves()
        assert saved["p1"]["r1"]["mode"] == "manual"
        sent.clear()
        await press(2, "nope", "auto")
        hass.states.d["light.k"] = "unavailable"
        await press(3, "r1", "manual")
        await press(4, "r1", "auto")
        hass.data["plan_studio"].pop("live")
        await press(5, "r1", "manual")
        assert [s[:3] for s in sent] == [("error", 2, "not_found"), ("error", 3, "unavailable"), ("result", 4, {}),
                                         ("error", 5, "not_loaded")]
        assert all(isinstance(s[3], str) and s[3] for s in sent if s[0] == "error")
        assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "auto"
        schema = vol.Schema(env.schemas["plan_studio/rule/press"])
        schema({"type": "plan_studio/rule/press", "plan_id": "p1", "rule_id": "r1", "do": "auto"})
        with pytest.raises(vol.Invalid):
            schema({"type": "plan_studio/rule/press", "plan_id": "p1", "rule_id": "r1", "do": "toggle"})

    asyncio.run(go())


def test_rule_press_needs_control_permission_for_the_controlled_entity(env):
    """Review fix 1: a user who may not control the light gets unauthorized and nothing changes."""

    async def go():
        hass = FakeHass()
        live = await _mstart(env, hass, light="on")
        hass.data["plan_studio"]["live"] = live
        cmd = env.cmds["plan_studio/rule/press"]
        for ok in (False, True):
            perms, sent = _Perms(ok), []
            conn = types.SimpleNamespace(
                user=types.SimpleNamespace(is_admin=False, id="u7", permissions=perms),
                send_result=lambda i, r=None: sent.append(("result", i)),
                send_error=lambda i, code, text: sent.append(("error", i, code, text)),
            )
            before, calls = live.engine.snapshot("p1"), len(hass.services.calls)
            for n, do in enumerate(("manual", "auto")):
                call = cmd(hass, conn, {"id": n, "plan_id": "p1", "rule_id": "r1", "do": do})
                if asyncio.iscoroutine(call):
                    await call
            await asyncio.gather(*hass.tasks)
            assert {e for e, _ in perms.asked} == {"light.k"} and {p for _, p in perms.asked} == {"control"}
            if ok:
                assert sent == [("result", 0), ("result", 1)]
            else:
                assert sent == [("error", n, "unauthorized", "not allowed for this user") for n in (0, 1)]
                assert live.engine.snapshot("p1") == before and len(hass.services.calls) == calls
                assert live.engine.snapshot("p1")["r1"]["motionLight"]["mode"] == "auto" and _msaves() == []

    asyncio.run(go())


def test_every_websocket_command_is_registered(env):
    got = []
    env.ws.websocket_api.async_register_command = lambda hass, fn: got.append(fn)
    env.ws.async_register(FakeHass())
    assert env.ws.ws_rule_press in got and len(got) == len(set(got)) == len(env.cmds)


# --- open live subscriptions follow the runtime across an entry reload ------------------------------------------------

FOLLOW_COMMANDS = {
    "plan_studio/containers/subscribe": lambda live: live.runtime._subs,
    "plan_studio/rules/subscribe": lambda live: live.engine._subs,
    "plan_studio/virtual/subscribe": lambda live: live.virtual._subs,
    "plan_studio/power/subscribe": lambda live: live.power._subs,
    "plan_studio/view/power/subscribe": lambda live: live.power._subs,
}


def _follow_msg(command):
    msg = {"id": 5, "type": command, "plan_id": "p1"}
    if command == "plan_studio/power/subscribe":
        msg.update(power=_power_view_plan()["power"], devices={"pc": {"power": "sensor.pc_w", "controllable": True}})
    return msg


async def _follow_env(env, command):
    """A hass with runtime A attached and one open subscription of `command`; runtime B waits to be attached."""
    store = PlanStore({"p1": _power_view_plan()})
    hass, a, conn, out = await _power_view_env(env, store)
    conn.user = ADMIN
    hass.data["plan_studio"].setdefault("store", store)
    b = env.live.LiveRuntime(hass, FakePlans([_plan()]))
    await b.async_start()
    env.cmds[command](hass, conn, _follow_msg(command))
    return hass, a, b, conn, out


@pytest.mark.parametrize("command", list(FOLLOW_COMMANDS))
def test_an_open_subscription_follows_the_runtime_across_a_reload(env, command):
    async def go():
        hass, a, b, conn, out = await _follow_env(env, command)
        # B is told apart from A where the first event shows it
        b.runtime.snapshot = lambda pid: {"from_b": {"state": "on"}}
        b.virtual.states = lambda pid: {"sleep": "on"}
        subs = FOLLOW_COMMANDS[command]
        assert subs(a) and not subs(b)
        events = [o for o in out if o[0] == "event"]
        assert len(events) == 1  # the first event, built from A
        env.ws.detach_live(hass)
        assert not subs(a) and a.power.entity_ids() == set()
        hass.data["plan_studio"]["live"] = b
        env.ws.attach_live(hass, b)
        events = [o for o in out if o[0] == "event"]
        assert len(events) == 2 and subs(b) and not subs(a)
        second = events[1][2]  # the full first event again, from B
        if command == "plan_studio/containers/subscribe":
            assert second == {"full": True, "containers": {"from_b": {"state": "on"}}}
        elif command == "plan_studio/rules/subscribe":
            assert second["full"] is True and set(second["rules"]) == {"r1"}
        elif command == "plan_studio/virtual/subscribe":
            assert second == {"states": {"sleep": "on"}}
        elif command == "plan_studio/power/subscribe":
            assert second["wires"]["w"]["power"] == 500.0
        else:
            assert set(second) == {"version", "view", "frame"} and second["frame"]["wires"]["w"]["power"] == 500.0
            assert b.power.entity_ids() == {"sensor.grid_w", "sensor.pc_w", "switch.pc"}
        # a change in B reaches the client, a change in A does not
        n = len(out)

        def poke(live):
            if command == "plan_studio/containers/subscribe":
                live.runtime._notify("p1", False, {"c": {}})
            elif command == "plan_studio/virtual/subscribe":
                live.virtual._notify("p1")
            elif command == "plan_studio/rules/subscribe":
                hass.states.d["binary_sensor.leak"] = "on" if hass.states.d["binary_sensor.leak"] == "off" else "off"
                live.engine.handle_state("binary_sensor.leak")
            else:
                hass.states.d["sensor.grid_w"] = str(int(hass.states.d["sensor.grid_w"]) + 100)
                live.power.handle_state("sensor.grid_w")

        poke(b)
        assert len(out) == n + 1
        poke(a)
        assert len(out) == n + 1

    asyncio.run(go())


def test_a_failing_first_event_leaves_no_subscriber_on_the_command_path_and_the_attach_path(env):
    async def go():
        for command, obj, method in (("plan_studio/containers/subscribe", "runtime", "snapshot"),
                                     ("plan_studio/rules/subscribe", "engine", "snapshot"),
                                     ("plan_studio/virtual/subscribe", "virtual", "states")):
            hass, a, b, conn, out = await _follow_env(env, command)
            subs = FOLLOW_COMMANDS[command]

            def boom(*args):
                raise RuntimeError("first event boom")

            setattr(getattr(a, obj), method, boom)  # command path: the first attach raises
            conn.subscriptions.pop(5)()
            assert not subs(a) and hass.data["plan_studio"]["followers"] == [], command
            with pytest.raises(RuntimeError):
                env.cmds[command](hass, conn, _follow_msg(command))
            assert not subs(a) and hass.data["plan_studio"]["followers"] == [] and 5 not in conn.subscriptions, command
            # attach path: a follower attached to B whose first event raises leaves nothing on B
            setattr(getattr(a, obj), method, getattr(b, obj).__class__.__dict__[method].__get__(getattr(a, obj)))
            env.cmds[command](hass, conn, _follow_msg(command))
            env.ws.detach_live(hass)
            setattr(getattr(b, obj), method, boom)
            hass.data["plan_studio"]["live"] = b
            env.ws.attach_live(hass, b)
            assert not subs(b) and not subs(a), command

    asyncio.run(go())


def test_a_raising_retrack_leaves_no_hub_subscription(env):
    async def go():
        command = "plan_studio/power/subscribe"
        hass, a, b, conn, out = await _follow_env(env, command)
        conn.subscriptions.pop(5)()
        a.retrack = lambda: (_ for _ in ()).throw(RuntimeError("retrack boom"))
        with pytest.raises(RuntimeError):
            env.cmds[command](hass, conn, _follow_msg(command))
        assert a.power._subs == [] and hass.data["plan_studio"]["followers"] == []

    asyncio.run(go())


def test_an_unsubscribe_that_raises_in_detach_is_logged_and_the_others_still_detach(env, caplog):
    async def go():
        hass, a, b, conn, out = await _follow_env(env, "plan_studio/containers/subscribe")
        env.cmds["plan_studio/rules/subscribe"](hass, conn, {"id": 6, "type": "plan_studio/rules/subscribe", "plan_id": "p1"})
        first = hass.data["plan_studio"]["followers"][0]

        def bad():
            raise RuntimeError("unsub boom")

        first.unsub = bad
        env.ws.detach_live(hass)
        assert "detaching a live subscription failed" in caplog.text
        assert first.unsub is None and not a.engine._subs

    asyncio.run(go())


@pytest.mark.parametrize("command", list(FOLLOW_COMMANDS))
def test_closing_a_subscription_while_detached_leaves_nothing_to_attach(env, command):
    async def go():
        hass, a, b, conn, out = await _follow_env(env, command)
        env.ws.detach_live(hass)
        conn.subscriptions[5]()
        n = len(out)
        hass.data["plan_studio"]["live"] = b
        env.ws.attach_live(hass, b)
        assert len(out) == n and not FOLLOW_COMMANDS[command](b) and hass.data["plan_studio"]["followers"] == []

    asyncio.run(go())


@pytest.mark.parametrize("command", list(FOLLOW_COMMANDS))
def test_closing_a_subscription_while_attached_releases_the_runtime_objects(env, command):
    async def go():
        hass, a, b, conn, out = await _follow_env(env, command)
        env.ws.detach_live(hass)
        hass.data["plan_studio"]["live"] = b
        env.ws.attach_live(hass, b)
        env.tracked.clear()
        conn.subscriptions[5]()
        assert not FOLLOW_COMMANDS[command](b) and hass.data["plan_studio"]["followers"] == []
        if command.startswith("plan_studio/power") or command.endswith("power/subscribe"):
            assert b.power.entity_ids() == set()
            assert env.tracked and not {"sensor.grid_w", "sensor.pc_w"} & set(env.tracked[-1]["ids"])  # re-tracked

    asyncio.run(go())


def test_a_follower_that_fails_to_attach_does_not_stop_the_others(env, caplog):
    async def go():
        hass, a, b, conn, out = await _follow_env(env, "plan_studio/containers/subscribe")
        env.cmds["plan_studio/rules/subscribe"](hass, conn, {"id": 6, "type": "plan_studio/rules/subscribe", "plan_id": "p1"})
        first = hass.data["plan_studio"]["followers"][0]
        real = first.attach

        def boom(live):
            raise RuntimeError("attach boom")

        first.attach = boom
        env.ws.detach_live(hass)
        hass.data["plan_studio"]["live"] = b
        env.ws.attach_live(hass, b)
        assert first.unsub is None and not b.runtime._subs and b.engine._subs  # the second one is attached
        assert "attaching a live subscription" in caplog.text
        first.attach = real
        env.ws.attach_live(hass, b)  # a later attach retries the detached one only
        assert b.runtime._subs and len(b.engine._subs["p1"]) == 1

    asyncio.run(go())


def test_a_subscription_without_a_runtime_is_refused_and_no_follower_is_left(env):
    hass = FakeHass()
    out = []
    conn = types.SimpleNamespace(user=ADMIN, subscriptions={}, send_result=lambda *a: out.append(a),
                                 send_error=lambda i, code, text: out.append(("error", code)),
                                 send_message=lambda m: out.append(m))
    for command in FOLLOW_COMMANDS:
        env.cmds[command](hass, conn, _follow_msg(command))
    assert out == [("error", "not_loaded")] * len(FOLLOW_COMMANDS)
    assert conn.subscriptions == {} and hass.data["plan_studio"].get("followers", []) == []
