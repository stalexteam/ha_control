"""Entry setup: a failing container runtime must not keep the panel from loading (no Home Assistant needed)."""

import asyncio
import importlib.util
import logging
import sys
import types
from pathlib import Path

import pytest

PKG = Path(__file__).resolve().parents[2] / "custom_components" / "plan_studio"
NAME = "ps_init_under_test"


class FakeHass:
    def __init__(self) -> None:
        # A preset version skips reading the bundle from disk.
        self.data = {"plan_studio": {"version": "test"}}
        self.http = types.SimpleNamespace(async_register_static_paths=self._static)
        self.static = []

    async def async_add_executor_job(self, func, *args):
        return func(*args)

    async def _static(self, paths) -> None:
        self.static.extend(paths)


def _module(name: str, **attrs) -> types.ModuleType:
    mod = types.ModuleType(name)
    for k, v in attrs.items():
        setattr(mod, k, v)
    return mod


@pytest.fixture
def setup_module(monkeypatch):
    """Import __init__.py as a package with Home Assistant and the HA-bound submodules stubbed."""
    panels = []
    extra_js = []

    async def register_panel(hass, **kwargs) -> None:
        panels.append(kwargs)

    ws_calls = []  # attach_live / detach_live / async_stop in call order

    class PlanStore:
        def __init__(self, hass) -> None:
            pass

        async def async_load(self) -> None:
            pass

    class LiveRuntime:
        stops: list = []  # the save flag of every async_stop
        stop_error: "Exception | None" = None
        start_error: "Exception | None" = RuntimeError("runtime start failed")

        def __init__(self, hass, store) -> None:
            pass

        async def async_start(self) -> None:
            if LiveRuntime.start_error is not None:
                raise LiveRuntime.start_error

        async def async_stop(self, save: bool = True) -> None:
            ws_calls.append(("stop", save))
            LiveRuntime.stops.append(save)
            if LiveRuntime.stop_error is not None:
                raise LiveRuntime.stop_error

    frontend = _module(
        "homeassistant.components.frontend",
        async_remove_panel=lambda hass, path: None,
        add_extra_js_url=lambda hass, url: extra_js.append(("add", url)),
        remove_extra_js_url=lambda hass, url: extra_js.append(("remove", url)),
    )
    panel_custom = _module("homeassistant.components.panel_custom", async_register_panel=register_panel)
    stubs = {
        "homeassistant": _module("homeassistant"),
        "homeassistant.components": _module("homeassistant.components", frontend=frontend, panel_custom=panel_custom),
        "homeassistant.components.frontend": frontend,
        "homeassistant.components.panel_custom": panel_custom,
        "homeassistant.components.http": _module(
            "homeassistant.components.http", StaticPathConfig=lambda *a, **kw: (a, kw)
        ),
        "homeassistant.config_entries": _module("homeassistant.config_entries", ConfigEntry=object),
        "homeassistant.core": _module("homeassistant.core", HomeAssistant=object),
        f"{NAME}.websocket_api": _module(
            f"{NAME}.websocket_api",
            async_register=lambda hass: None,
            attach_live=lambda hass, live: ws_calls.append(("attach", live)),
            detach_live=lambda hass: ws_calls.append(("detach",)),
        ),
        f"{NAME}.live": _module(f"{NAME}.live", LiveRuntime=LiveRuntime),
        f"{NAME}.store": _module(f"{NAME}.store", PlanStore=PlanStore),
    }
    for name, mod in stubs.items():
        monkeypatch.setitem(sys.modules, name, mod)
    spec = importlib.util.spec_from_file_location(
        NAME, PKG / "__init__.py", submodule_search_locations=[str(PKG)]
    )
    module = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, NAME, module)
    spec.loader.exec_module(module)
    module.extra_js = extra_js
    module.ws_calls = ws_calls
    module.live_class = sys.modules[f"{NAME}.live"].LiveRuntime
    yield module, panels
    for name in [m for m in sys.modules if m.startswith(f"{NAME}.")]:
        sys.modules.pop(name, None)


def test_runtime_failure_still_registers_the_panel(setup_module, caplog):
    module, panels = setup_module
    hass = FakeHass()
    with caplog.at_level(logging.ERROR):
        assert asyncio.run(module.async_setup_entry(hass, None)) is True
    assert [p["frontend_url_path"] for p in panels] == ["plan-studio"]
    assert "live" not in hass.data["plan_studio"]
    assert "store" in hass.data["plan_studio"]
    assert any(r.exc_info and "runtime start failed" in str(r.exc_info[1]) for r in caplog.records)
    # Unloading without a runtime is fine too.
    assert asyncio.run(module.async_unload_entry(hass, None)) is True


@pytest.mark.parametrize("stop_error", [None, RuntimeError("stop failed too")])
def test_a_runtime_that_failed_to_start_is_stopped_without_saving(setup_module, caplog, stop_error):
    """review-fixes-d S6: what the half-started runtime armed (rule timers, tracking, the start wait) must not run on
    next to the runtime of a later entry reload: it is stopped, without writing its stores (it may hold none of the
    stored states). The start error stays in the log, and a failing stop does not fail the setup."""
    module, panels = setup_module
    runtime = sys.modules[f"{NAME}.live"].LiveRuntime
    runtime.stops, runtime.stop_error = [], stop_error
    hass = FakeHass()
    with caplog.at_level(logging.ERROR):
        assert asyncio.run(module.async_setup_entry(hass, None)) is True
    assert runtime.stops == [False]
    assert "live" not in hass.data["plan_studio"] and [p["frontend_url_path"] for p in panels] == ["plan-studio"]
    assert any(r.exc_info and "runtime start failed" in str(r.exc_info[1]) for r in caplog.records)
    if stop_error is not None:
        assert any(r.exc_info and "stop failed too" in str(r.exc_info[1]) for r in caplog.records)


def _with_bundle(module, tmp_path, present: bool):
    if present:
        (tmp_path / "plan-studio-cards.js").write_bytes(b"console.log(1)")
    module.FRONTEND_DIR = tmp_path


def test_cards_bundle_is_added_once_and_removed_at_unload(setup_module, tmp_path):
    module, panels = setup_module
    _with_bundle(module, tmp_path, True)
    hass = FakeHass()
    asyncio.run(module.async_setup_entry(hass, None))
    asyncio.run(module.async_setup_entry(hass, None))  # a second setup without an unload adds nothing
    adds = [u for kind, u in module.extra_js if kind == "add"]
    assert len(adds) == 1
    assert adds[0].startswith("/plan_studio_static/plan-studio-cards.js?v=")
    asyncio.run(module.async_unload_entry(hass, None))
    assert module.extra_js[-1] == ("remove", adds[0])
    asyncio.run(module.async_setup_entry(hass, None))  # reload: added again, once
    assert [k for k, _ in module.extra_js] == ["add", "remove", "add"]
    asyncio.run(module.async_unload_entry(hass, None))
    asyncio.run(module.async_unload_entry(hass, None))  # nothing left to remove
    assert [k for k, _ in module.extra_js] == ["add", "remove", "add", "remove"]


def test_a_missing_cards_bundle_warns_once_and_does_not_fail_the_setup(setup_module, tmp_path, caplog):
    module, panels = setup_module
    _with_bundle(module, tmp_path, False)
    hass = FakeHass()
    with caplog.at_level(logging.WARNING):
        assert asyncio.run(module.async_setup_entry(hass, None)) is True
    assert module.extra_js == []
    assert [p["frontend_url_path"] for p in panels] == ["plan-studio"]
    assert sum("plan-studio-cards.js" in r.getMessage() for r in caplog.records) == 1
    assert asyncio.run(module.async_unload_entry(hass, None)) is True
    assert module.extra_js == []


def test_a_failing_cards_removal_does_not_keep_the_runtime_from_stopping(setup_module, tmp_path):
    module, panels = setup_module
    _with_bundle(module, tmp_path, True)
    hass = FakeHass()
    asyncio.run(module.async_setup_entry(hass, None))
    stopped = []

    class Live:
        async def async_stop(self, save: bool = True) -> None:
            stopped.append(save)

    hass.data["plan_studio"]["live"] = Live()

    def boom(hass, url):
        raise RuntimeError("remove failed")

    module.frontend.remove_extra_js_url = boom
    with pytest.raises(RuntimeError, match="remove failed"):
        asyncio.run(module.async_unload_entry(hass, None))
    assert stopped == [True]


def test_unload_detaches_the_subscriptions_before_the_runtime_stops(setup_module):
    module, _panels = setup_module
    module.live_class.start_error = None
    hass = FakeHass()
    asyncio.run(module.async_setup_entry(hass, None))
    module.ws_calls.clear()
    assert asyncio.run(module.async_unload_entry(hass, None)) is True
    assert module.ws_calls == [("detach",), ("stop", True)]
    module.ws_calls.clear()
    assert asyncio.run(module.async_unload_entry(hass, None)) is True  # no runtime: the walk still runs, nothing stops
    assert module.ws_calls == [("detach",)]


def test_setup_attaches_the_subscriptions_to_a_runtime_that_started_and_only_then(setup_module):
    module, _panels = setup_module
    hass = FakeHass()
    asyncio.run(module.async_setup_entry(hass, None))  # the start fails
    assert [c for c in module.ws_calls if c[0] == "attach"] == []
    module.ws_calls.clear()
    module.live_class.start_error = None
    asyncio.run(module.async_setup_entry(hass, None))
    live = hass.data["plan_studio"]["live"]
    assert module.ws_calls == [("attach", live)]
