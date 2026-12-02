"""Plan Studio integration."""

from __future__ import annotations

import hashlib
import json
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import websocket_api as ps_ws
from .const import CARDS_JS, DOMAIN, PANEL_JS, PANEL_URL_PATH, STATIC_URL
from .live import LiveRuntime
from .store import PlanStore

_LOGGER = logging.getLogger(__name__)

FRONTEND_DIR = Path(__file__).parent / "frontend"


def _versions() -> tuple[str, str]:
    """The manifest version and the cache-busting token (manifest version plus a short hash of the bundle contents)."""
    manifest = json.loads((Path(__file__).parent / "manifest.json").read_text(encoding="utf-8"))
    digest = hashlib.sha256((FRONTEND_DIR / PANEL_JS).read_bytes()).hexdigest()[:8]
    return manifest["version"], f"{manifest['version']}-{digest}"


def _cards_token() -> str | None:
    """The cache-busting token of the cards bundle (manifest version plus 8 hex of its sha256), or None when the bundle
    file is missing."""
    path = FRONTEND_DIR / CARDS_JS
    if not path.is_file():
        return None
    manifest = json.loads((Path(__file__).parent / "manifest.json").read_text(encoding="utf-8"))
    return f"{manifest['version']}-{hashlib.sha256(path.read_bytes()).hexdigest()[:8]}"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    data = hass.data.setdefault(DOMAIN, {})
    if "version" not in data:
        data["manifest_version"], data["version"] = await hass.async_add_executor_job(_versions)
    if "store" not in data:
        store = PlanStore(hass)
        await store.async_load()
        data["store"] = store
        ps_ws.async_register(hass)
    if "live" not in data:
        live = LiveRuntime(hass, data["store"])
        try:
            await live.async_start()
        except Exception:  # noqa: BLE001 - the editor panel must load even when the container runtime cannot start
            # Without data["live"], subscribe answers `not_loaded` and save/delete skip the reload.
            _LOGGER.exception("container runtime failed to start; the panel loads without live state and events")
            # What it armed before failing (rule timers, tracking, the start waits) must not run on next to the
            # runtime of a later entry reload; its stores are not written (it may not have read them).
            try:
                await live.async_stop(save=False)
            except Exception:  # noqa: BLE001 - the setup goes on; the start error is logged above
                _LOGGER.exception("stopping the runtime that failed to start failed")
        else:
            data["live"] = live
            ps_ws.attach_live(hass, live)  # open subscriptions follow the new runtime
    if not data.get("static_registered"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
        )
        data["static_registered"] = True

    if "cards_url" not in data:
        token = await hass.async_add_executor_job(_cards_token)
        if token is None:
            # Not an error: the panel works without the dashboard cards.
            _LOGGER.warning("the dashboard cards bundle %s is missing; the cards are not registered", CARDS_JS)
        else:
            data["cards_url"] = f"{STATIC_URL}/{CARDS_JS}?v={token}"
            frontend.add_extra_js_url(hass, data["cards_url"])

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name="plan-studio-panel",
        frontend_url_path=PANEL_URL_PATH,
        module_url=f"{STATIC_URL}/{PANEL_JS}?v={data['version']}",
        sidebar_title="Plan Studio",
        sidebar_icon="mdi:floor-plan",
        require_admin=True,
        config={},
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    frontend.async_remove_panel(hass, PANEL_URL_PATH)
    cards_url = hass.data.get(DOMAIN, {}).pop("cards_url", None)
    live = hass.data.get(DOMAIN, {}).pop("live", None)
    ps_ws.detach_live(hass)  # open subscriptions leave the runtime while it still runs and wait for the next one
    try:
        if live is not None:
            await live.async_stop()
    finally:
        # The runtime stops (and writes its stores) first: a failing removal must not keep it running.
        if cards_url is not None:
            frontend.remove_extra_js_url(hass, cards_url)
    return True
