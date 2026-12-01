"""Persistent plan storage."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import STORAGE_KEY, STORAGE_VERSION
from .repo import PlanRepo

_LOGGER = logging.getLogger(__name__)


class PlanStore:
    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._repo = PlanRepo(None)
        # One save or delete at a time, from the change to the end of its write: a failed write then rolls back only its
        # own change (an overlapping save would be undone in memory while its write reached the disk).
        self._lock = asyncio.Lock()
        self._listeners: list[Callable[[str], None]] = []

    async def async_load(self) -> None:
        self._repo = PlanRepo(await self._store.async_load())
        for key, error in self._repo.unreadable.items():
            _LOGGER.warning("stored plan %s cannot be read and is kept aside unchanged: %s", key, error)
        if self._repo.migrated:
            # Converted plans are written back at once (revisions unchanged). A failed write keeps them in memory:
            # the panel works, and the next load converts the old data again.
            try:
                await self._store.async_save(self._repo.to_dict())
            except Exception:  # noqa: BLE001 - the panel must load even when the write-back fails
                _LOGGER.warning("could not save migrated plans %s", self._repo.migrated, exc_info=True)

    def list(self) -> list[dict]:
        return self._repo.list()

    def plans(self) -> list[dict]:
        return self._repo.plans()

    def get(self, plan_id: str) -> dict | None:
        return self._repo.get(plan_id)

    async def async_save(self, plan: dict, expected_revision: int | None, force: bool = False) -> int:
        async with self._lock:
            snapshot = self._repo.snapshot()
            revision = self._repo.save(plan, expected_revision, force)
            await self._persist(snapshot)
            self._notify(plan["id"])
            return revision

    async def async_delete(self, plan_id: str) -> bool:
        async with self._lock:
            snapshot = self._repo.snapshot()
            deleted = self._repo.delete(plan_id)
            if deleted:
                await self._persist(snapshot)
                self._notify(plan_id)
            return deleted

    async def _persist(self, snapshot: dict) -> None:
        """Write the repo; if writing fails, roll the in-memory state back so it matches the disk."""
        try:
            await self._store.async_save(self._repo.to_dict())
        except Exception:
            self._repo.restore(snapshot)
            raise

    def subscribe(self, cb: Callable[[str], None]) -> Callable[[], None]:
        """Call `cb(plan_id)` after every successful save and after every delete that removed a plan (after the write:
        a failed write calls nothing). A failing listener is logged and does not fail the save or the other listeners.
        Returns the function that removes the listener."""
        self._listeners.append(cb)

        def unsubscribe() -> None:
            if cb in self._listeners:
                self._listeners.remove(cb)

        return unsubscribe

    def _notify(self, plan_id: str) -> None:
        for cb in list(self._listeners):
            try:
                cb(plan_id)
            except Exception:  # noqa: BLE001 - a listener must not fail the save that already reached the disk
                _LOGGER.exception("plan store listener failed")
