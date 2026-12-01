"""PlanStore rollback: a failed disk write leaves the in-memory repo as it was (no Home Assistant needed)."""

import asyncio
import importlib
import sys
import types
from pathlib import Path

import pytest
import voluptuous as vol

PKG = Path(__file__).resolve().parents[2] / "custom_components" / "plan_studio"


class FailingStore:
    def __init__(self, hass, version, key) -> None:
        self.fail = False
        self.saved = None
        self.loaded = None
        self.saves = 0

    async def async_load(self):
        return self.loaded

    async def async_save(self, data) -> None:
        if self.fail:
            raise OSError("disk full")
        self.saved = data
        self.saves += 1


@pytest.fixture
def store_module(monkeypatch):
    """Import store.py inside a synthetic package with the two Home Assistant imports stubbed."""
    stubs = {
        "homeassistant": types.ModuleType("homeassistant"),
        "homeassistant.core": types.ModuleType("homeassistant.core"),
        "homeassistant.helpers": types.ModuleType("homeassistant.helpers"),
        "homeassistant.helpers.storage": types.ModuleType("homeassistant.helpers.storage"),
    }
    stubs["homeassistant.core"].HomeAssistant = object
    stubs["homeassistant.helpers.storage"].Store = FailingStore
    pkg = types.ModuleType("ps_under_test")
    pkg.__path__ = [str(PKG)]
    for name, mod in stubs.items():
        monkeypatch.setitem(sys.modules, name, mod)
    monkeypatch.setitem(sys.modules, "ps_under_test", pkg)
    monkeypatch.delitem(sys.modules, "ps_under_test.store", raising=False)
    module = importlib.import_module("ps_under_test.store")
    yield module
    sys.modules.pop("ps_under_test.store", None)


def _plan(name: str) -> dict:
    return {"id": "p1", "name": name, "schemaVersion": 2, "levels": [{"id": "l1"}]}


def test_failed_save_rolls_back_and_failed_delete_restores(store_module):
    store = store_module.PlanStore(None)

    async def run() -> None:
        await store.async_load()
        rev = await store.async_save(_plan("A"), None)
        assert store.get("p1")["name"] == "A"

        store._store.fail = True
        with pytest.raises(OSError):
            await store.async_save(_plan("B"), rev)
        assert store.get("p1")["name"] == "A"
        assert store.get("p1")["revision"] == rev

        with pytest.raises(OSError):
            await store.async_delete("p1")
        assert store.get("p1")["name"] == "A"

        store._store.fail = False
        assert await store.async_save(_plan("B"), rev) == rev + 1

    asyncio.run(run())


def _v1(pid: str) -> dict:
    room = {"id": "r1", "name": "Hall", "seed": {"x": 1, "y": 1}, "outline": [], "broken": False}
    return {"id": pid, "name": "Old", "schemaVersion": 1, "revision": 5, "levels": [{"id": "l1", "zones": [room]}]}


def test_load_saves_migrated_plans_at_once(store_module):
    store = store_module.PlanStore(None)
    store._store.loaded = {"plans": {"p1": _v1("p1")}}

    asyncio.run(store.async_load())
    assert store._store.saves == 1
    saved = store._store.saved["plans"]["p1"]
    assert saved["schemaVersion"] == 2 and saved["revision"] == 5
    assert saved["levels"][0]["zones"][0]["shape"]["kind"] == "walls"


def test_load_without_migration_does_not_save(store_module):
    store = store_module.PlanStore(None)
    store._store.loaded = {"plans": {"p1": {**_plan("A"), "revision": 2}}}
    asyncio.run(store.async_load())
    assert store._store.saves == 0
    asyncio.run(store_module.PlanStore(None).async_load())  # empty store: nothing to save either


def test_load_keeps_migrated_plans_when_the_write_fails(store_module, caplog):
    store = store_module.PlanStore(None)
    store._store.loaded = {"plans": {"p1": _v1("p1")}}
    store._store.fail = True
    asyncio.run(store.async_load())
    assert store.get("p1")["schemaVersion"] == 2
    assert "could not save" in caplog.text


class SlowStore(FailingStore):
    """Each write yields to the loop a few times (an overlapping save or delete runs meanwhile); the listed calls fail."""

    def __init__(self, failing: set[int]) -> None:
        super().__init__(None, None, None)
        self.failing = failing
        self.calls = 0

    async def async_save(self, data) -> None:
        self.calls += 1
        call = self.calls
        for _ in range(5):
            await asyncio.sleep(0)
        if call in self.failing:
            raise OSError("disk full")
        self.saved = data
        self.saves += 1


def _named(pid: str) -> dict:
    return {**_plan(pid), "id": pid}


def test_overlapping_saves_a_failed_write_does_not_undo_the_other_save(store_module):
    store = store_module.PlanStore(None)
    store._store = SlowStore({1})

    async def run() -> None:
        await store.async_load()
        a = asyncio.create_task(store.async_save(_named("pA"), None))
        b = asyncio.create_task(store.async_save(_named("pB"), None))
        ra, rb = await asyncio.gather(a, b, return_exceptions=True)
        assert isinstance(ra, OSError) and rb == 1
        assert store.get("pA") is None and store.get("pB")["revision"] == 1
        assert store._store.saved == {"plans": {"pB": store.get("pB")}}  # memory matches the disk
        assert await store.async_save(_named("pB"), 1) == 2  # no revision conflict on the next save

    asyncio.run(run())


def test_overlapping_delete_and_save_a_failed_delete_does_not_undo_the_save(store_module):
    store = store_module.PlanStore(None)
    store._store = SlowStore({2})

    async def run() -> None:
        await store.async_load()
        await store.async_save(_named("pA"), None)
        d = asyncio.create_task(store.async_delete("pA"))
        s = asyncio.create_task(store.async_save(_named("pB"), None))
        rd, rs = await asyncio.gather(d, s, return_exceptions=True)
        assert isinstance(rd, OSError) and rs == 1
        assert store.get("pA")["revision"] == 1 and store.get("pB")["revision"] == 1
        assert store._store.saved == {"plans": {"pA": store.get("pA"), "pB": store.get("pB")}}

    asyncio.run(run())


def test_unreadable_plan_is_kept_aside_and_written_back_unchanged(store_module, caplog):
    newer = {"id": "bad", "name": "Future", "schemaVersion": 99, "revision": 4, "levels": [{"id": "l1", "x": [1]}]}
    store = store_module.PlanStore(None)
    store._store.loaded = {"plans": {"bad": newer, "junk": ["not", "a", "plan"], "p1": _v1("p1")}}

    async def run() -> None:
        await store.async_load()  # p1 migrated: written back at once, with the unreadable plans unchanged
        assert store._store.saves == 1
        assert store._store.saved["plans"]["bad"] == newer and store._store.saved["plans"]["junk"] == ["not", "a", "plan"]
        assert [p["id"] for p in store.list()] == ["p1"] and [p["id"] for p in store.plans()] == ["p1"]
        assert store.get("bad") is None and store.get("junk") is None

        rev = await store.async_save({**_plan("B"), "revision": 5}, 5)
        assert rev == 6
        assert store._store.saved["plans"]["bad"] == newer and store._store.saved["plans"]["junk"] == ["not", "a", "plan"]

        with pytest.raises(vol.Invalid, match="cannot be read"):
            await store.async_save({**_plan("X"), "id": "bad"}, None, force=True)
        assert await store.async_delete("bad") is False
        assert await store.async_delete("p1") is True
        assert store._store.saved == {"plans": {"bad": newer, "junk": ["not", "a", "plan"]}}

    asyncio.run(run())
    warnings = [r for r in caplog.records if r.levelname == "WARNING" and "kept aside" in r.getMessage()]
    assert sorted(w.args[0] for w in warnings) == ["bad", "junk"]  # once per plan, at load
    assert "Future" not in caplog.text  # no plan contents in the log


def test_listeners_after_save_and_delete(store_module):
    store = store_module.PlanStore(None)
    calls = []
    unsub = store.subscribe(calls.append)

    async def run() -> None:
        await store.async_load()
        await store.async_save(_plan("A"), None)
        assert calls == ["p1"]
        assert await store.async_delete("missing") is False
        assert calls == ["p1"]
        assert await store.async_delete("p1") is True
        assert calls == ["p1", "p1"]
        unsub()
        await store.async_save(_plan("A"), None)
        assert calls == ["p1", "p1"]

    asyncio.run(run())


def test_no_listener_call_after_a_failed_write(store_module):
    store = store_module.PlanStore(None)
    calls = []
    store.subscribe(calls.append)

    async def run() -> None:
        await store.async_load()
        rev = await store.async_save(_plan("A"), None)
        calls.clear()
        store._store.fail = True
        with pytest.raises(OSError):
            await store.async_save(_plan("B"), rev)
        with pytest.raises(OSError):
            await store.async_delete("p1")
        assert calls == []

    asyncio.run(run())


def test_a_raising_listener_is_logged_and_does_not_stop_the_others(store_module, caplog):
    store = store_module.PlanStore(None)
    calls = []

    def bad(pid):
        raise RuntimeError("listener boom")

    store.subscribe(bad)
    store.subscribe(calls.append)

    async def run() -> None:
        await store.async_load()
        assert await store.async_save(_plan("A"), None) == 1

    asyncio.run(run())
    assert calls == ["p1"]
    assert "plan store listener failed" in caplog.text
