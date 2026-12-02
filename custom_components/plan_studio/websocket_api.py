"""Websocket API for Plan Studio."""

from __future__ import annotations

import logging
import time

import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_CONTROL
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .live import CommandError
from .power import POSITIONS
from .repo import RevisionConflict, validate_revision
from .view import plan_summaries, subscribe_power_view, subscribe_view


_LOGGER = logging.getLogger(__name__)


def _store(hass: HomeAssistant):
    return hass.data[DOMAIN]["store"]


def _live(hass: HomeAssistant):
    """The running LiveRuntime, or None while the config entry is unloaded."""
    return hass.data[DOMAIN].get("live")


class _Follower:
    """One open live subscription: how to attach it to a runtime, and the unsubscribe while it is attached."""

    def __init__(self, attach) -> None:
        self.attach = attach  # attach(live) -> unsubscribe; sends the first full event
        self.unsub = None  # None while detached


def _follow(hass: HomeAssistant, connection, msg_id: int, attach) -> None:
    """Register an open live subscription and attach it to the current runtime at once. The subscription follows the
    runtime across a reload of the config entry (`detach_live` / `attach_live`); the client's unsubscribe or the end of
    the connection forgets it."""
    followers = hass.data[DOMAIN].setdefault("followers", [])
    follower = _Follower(attach)
    followers.append(follower)

    @callback
    def close() -> None:
        if follower in followers:
            followers.remove(follower)
        unsub, follower.unsub = follower.unsub, None
        if unsub is not None:
            unsub()

    connection.subscriptions[msg_id] = close
    try:
        follower.unsub = attach(_live(hass))
    except Exception:
        followers.remove(follower)
        connection.subscriptions.pop(msg_id, None)
        raise


@callback
def detach_live(hass: HomeAssistant) -> None:
    """End every follower's subscription on the stopping runtime (called before it stops); the followers stay."""
    for follower in list(hass.data.get(DOMAIN, {}).get("followers", [])):
        unsub, follower.unsub = follower.unsub, None
        if unsub is None:
            continue
        try:
            unsub()
        except Exception:  # noqa: BLE001 - one failing follower must not keep the others attached
            _LOGGER.exception("detaching a live subscription failed")


@callback
def attach_live(hass: HomeAssistant, live) -> None:
    """Attach every detached follower to the new runtime; each sends its first full event again. A follower that
    raises is logged and stays detached."""
    for follower in list(hass.data.get(DOMAIN, {}).get("followers", [])):
        if follower.unsub is not None:
            continue
        try:
            follower.unsub = follower.attach(live)
        except Exception:  # noqa: BLE001 - one failing follower must not keep the others detached
            _LOGGER.exception("attaching a live subscription to the new runtime failed")


def _reload_live(hass: HomeAssistant) -> None:
    live = _live(hass)
    if live is not None:
        live.reload()


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_info)
    websocket_api.async_register_command(hass, ws_list)
    websocket_api.async_register_command(hass, ws_get)
    websocket_api.async_register_command(hass, ws_save)
    websocket_api.async_register_command(hass, ws_delete)
    websocket_api.async_register_command(hass, ws_containers_subscribe)
    websocket_api.async_register_command(hass, ws_rules_subscribe)
    websocket_api.async_register_command(hass, ws_virtual_subscribe)
    websocket_api.async_register_command(hass, ws_power_subscribe)
    websocket_api.async_register_command(hass, ws_power_set_position)
    websocket_api.async_register_command(hass, ws_readings_get)
    websocket_api.async_register_command(hass, ws_view_plans)
    websocket_api.async_register_command(hass, ws_view_subscribe)
    websocket_api.async_register_command(hass, ws_view_power_subscribe)
    websocket_api.async_register_command(hass, ws_device_command)
    websocket_api.async_register_command(hass, ws_rule_press)


# RuleEngine.screen_press error codes -> their text
PRESS_ERRORS = {
    "not_found": "Rule not found",
    "not_allowed": "This rule has no mode button, is disabled or is broken",
    "not_ready": "Home Assistant has not started yet",
    "unavailable": "The device has no data",
    "unauthorized": "not allowed for this user",
}


@websocket_api.websocket_command({vol.Required("type"): "plan_studio/info"})
@callback
def ws_info(hass, connection, msg):
    """The integration version (manifest), so an open panel can tell it was updated under it."""
    connection.send_result(msg["id"], {"version": hass.data[DOMAIN]["manifest_version"]})


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/readings/get", vol.Required("entity_ids"): vol.All([str], vol.Length(max=200))}
)
@websocket_api.require_admin
@callback
def ws_readings_get(hass, connection, msg):
    """Report statistics (last, period in epoch / duration ms, count) of tracked entities; unknown ones have count 0.
    now: the server time (epoch ms, the clock of the report times), so the panel takes ages without the browser clock."""
    live = _live(hass)
    if live is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    readings = {e: live.readings.stats(e) for e in msg["entity_ids"]}
    connection.send_result(msg["id"], {"readings": readings, "now": round(time.time() * 1000)})


@websocket_api.websocket_command({vol.Required("type"): "plan_studio/plans/list"})
@websocket_api.require_admin
@callback
def ws_list(hass, connection, msg):
    connection.send_result(msg["id"], {"plans": _store(hass).list()})


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/plans/get", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@callback
def ws_get(hass, connection, msg):
    plan = _store(hass).get(msg["plan_id"])
    if plan is None:
        connection.send_error(msg["id"], "not_found", "Plan not found")
        return
    connection.send_result(msg["id"], {"plan": plan})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "plan_studio/plans/save",
        vol.Required("plan"): dict,
        vol.Required("expected_revision"): validate_revision,
        vol.Optional("force", default=False): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    try:
        revision = await _store(hass).async_save(
            msg["plan"], msg["expected_revision"], msg["force"]
        )
    except RevisionConflict as err:
        connection.send_error(msg["id"], "revision_conflict", str(err))
    except vol.Invalid as err:
        connection.send_error(msg["id"], "invalid_plan", str(err))
    else:
        connection.send_result(msg["id"], {"revision": revision})
        _reload_live(hass)


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/plans/delete", vol.Required("plan_id"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_delete(hass, connection, msg):
    deleted = await _store(hass).async_delete(msg["plan_id"])
    connection.send_result(msg["id"], {})
    if deleted:
        _reload_live(hass)


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/containers/subscribe", vol.Required("plan_id"): str}
)
@callback
def ws_containers_subscribe(hass, connection, msg):
    """Stream container state and events of one plan: a full snapshot first, then changes.

    Ends with HA's standard `unsubscribe_events` or when the connection closes. Follows the runtime across a reload of
    the config entry (a full snapshot again).
    """
    if _live(hass) is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    plan_id = msg["plan_id"]

    @callback
    def forward(full: bool, containers: dict) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], {"full": full, "containers": containers})
        )

    def attach(live):
        runtime = live.runtime
        unsub = runtime.subscribe(plan_id, forward)
        try:
            forward(True, runtime.snapshot(plan_id))
        except Exception:
            unsub()  # a first event that fails leaves no subscriber on the runtime
            raise
        return unsub

    connection.send_result(msg["id"])
    _follow(hass, connection, msg["id"], attach)


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/rules/subscribe", vol.Required("plan_id"): str}
)
@callback
def ws_rules_subscribe(hass, connection, msg):
    """Stream the live trace of one plan's rules: a full snapshot first, then changed rules.

    Ends with HA's standard `unsubscribe_events` or when the connection closes. Follows the runtime across a reload of
    the config entry (a full snapshot again).
    """
    if _live(hass) is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    plan_id = msg["plan_id"]

    @callback
    def forward(full: bool, rules: dict) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {"full": full, "rules": rules}))

    def attach(live):
        engine = live.engine
        unsub = engine.subscribe(plan_id, forward)
        try:
            forward(True, engine.snapshot(plan_id))
        except Exception:
            unsub()
            raise
        return unsub

    connection.send_result(msg["id"])
    _follow(hass, connection, msg["id"], attach)


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/virtual/subscribe", vol.Required("plan_id"): str}
)
@callback
def ws_virtual_subscribe(hass, connection, msg):
    """Stream the states of one plan's virtual switches: every event is the whole map {"states": {device id: "on" |
    "off"}}, first at once, then on every change (a state, or a virtual switch added to / removed from the saved plan).

    Ends with HA's standard `unsubscribe_events` or when the connection closes. Follows the runtime across a reload of
    the config entry (the whole map again).
    """
    if _live(hass) is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    plan_id = msg["plan_id"]

    @callback
    def forward(frame: dict) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], frame))

    def attach(live):
        virtual = live.virtual
        unsub = virtual.subscribe(plan_id, forward)
        try:
            forward({"states": virtual.states(plan_id)})
        except Exception:
            unsub()
            raise
        return unsub

    connection.send_result(msg["id"])
    _follow(hass, connection, msg["id"], attach)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "plan_studio/power/subscribe",
        vol.Required("plan_id"): str,
        vol.Required("power"): dict,
        vol.Required("devices"): dict,
    }
)
@websocket_api.require_admin
@callback
def ws_power_subscribe(hass, connection, msg):
    """Stream live power frames of a schematic (the panel's draft); every event is a full frame.

    Ends with HA's standard `unsubscribe_events` or when the connection closes. Follows the runtime across a reload of
    the config entry (a full frame again).
    """
    if _live(hass) is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return

    @callback
    def forward(frame: dict) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], frame))

    def attach(live):
        unsub = live.power.subscribe(msg["plan_id"], msg["power"], msg["devices"], forward)  # sends the first frame
        try:
            live.retrack()
        except Exception:
            unsub()  # no hub subscription is left behind
            raise

        @callback
        def unsubscribe() -> None:
            unsub()
            live.retrack()

        return unsubscribe

    connection.send_result(msg["id"])
    _follow(hass, connection, msg["id"], attach)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "plan_studio/power/set_position",
        vol.Required("plan_id"): str,
        vol.Required("block_id"): str,
        vol.Required("position"): vol.In(POSITIONS),
    }
)
@websocket_api.require_admin
@callback
def ws_power_set_position(hass, connection, msg):
    """Set a transfer block's position: live state, stored by the integration, no plan revision."""
    live = _live(hass)
    if live is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    live.power.set_position(msg["plan_id"], msg["block_id"], msg["position"])
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): "plan_studio/view/plans"})
@callback
def ws_view_plans(hass, connection, msg):
    """The readable plans {id, name} in store order, for the dashboard card's plan picker. Open to every user."""
    connection.send_result(msg["id"], {"plans": plan_summaries(_store(hass).plans())})


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/view/subscribe", vol.Optional("plan_id"): str}
)
@callback
def ws_view_subscribe(hass, connection, msg):
    """Stream the card view of a plan: {"plan": view | null, "version": manifest version}, first at once, then after
    every save / delete that concerns it. Without plan_id it follows the first plan of the store; a missing plan gives
    null (the card recovers when the plan appears). Open to every user; the view holds no power, no rule configuration.

    Ends with HA's standard `unsubscribe_events` or when the connection closes.
    """
    version = hass.data[DOMAIN]["manifest_version"]

    @callback
    def forward(view) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {"plan": view, "version": version}))

    connection.send_result(msg["id"])
    connection.subscriptions[msg["id"]] = subscribe_view(_store(hass), msg.get("plan_id"), forward)


@websocket_api.websocket_command(
    {vol.Required("type"): "plan_studio/view/power/subscribe", vol.Optional("plan_id"): str}
)
@callback
def ws_view_power_subscribe(hass, connection, msg):
    """Stream the live power view of a saved plan for the power card: every event has the manifest `version` and
    `view` (the power view or null) and / or `frame` (a full power frame or null): {version, view, frame} first and
    after every save / delete that concerns it, {version, frame} on every new frame between them. Without plan_id it
    follows the first plan of the store. Open to every user: it takes only a plan id and evaluates only the SAVED
    schematic (`power/subscribe` evaluates a client's draft and stays admin-only).

    Ends with HA's standard `unsubscribe_events` or when the connection closes. Follows the runtime across a reload of
    the config entry (the view and a frame again).
    """
    if _live(hass) is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    version = hass.data[DOMAIN]["manifest_version"]

    @callback
    def forward(event: dict) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], {"version": version, **event}))

    def attach(live):
        return subscribe_power_view(_store(hass), live.power, msg.get("plan_id"), forward, live.retrack)

    connection.send_result(msg["id"])
    _follow(hass, connection, msg["id"], attach)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "plan_studio/device/command",
        vol.Required("plan_id"): str,
        vol.Required("device_id"): str,
        vol.Required("do"): vol.In(("on", "off", "toggle")),
    }
)
@websocket_api.async_response
async def ws_device_command(hass, connection, msg):
    """Switch a device of a saved plan as a person's hand on its switch would (a dashboard card's tap): {} once the call
    is done, or an error with the code of LiveRuntime.user_command's CommandError (not_loaded without a live runtime).
    Open to every user who may control the device's entity."""
    live = _live(hass)
    if live is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    try:
        await live.user_command(
            msg["plan_id"], msg["device_id"], msg["do"], connection.user.id,
            allowed=lambda entity_id: connection.user.permissions.check_entity(entity_id, POLICY_CONTROL),
        )
    except CommandError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "plan_studio/rule/press",
        vol.Required("plan_id"): str,
        vol.Required("rule_id"): str,
        vol.Required("do"): vol.In(("auto", "manual")),
    }
)
@callback
def ws_rule_press(hass, connection, msg):
    """A dashboard card's mode button of a rule (Light motion control, Cost effective boiler): one more button of the
    rule (RuleEngine.screen_press). {} once taken, or an error with the engine's code (not_loaded without a live
    runtime). Open to every user who may control the rule's device."""
    live = _live(hass)
    if live is None:
        connection.send_error(msg["id"], "not_loaded", "Plan Studio is not loaded")
        return
    code = live.engine.screen_press(
        msg["plan_id"], msg["rule_id"], msg["do"],
        lambda entity_id: connection.user.permissions.check_entity(entity_id, POLICY_CONTROL),
    )
    if code is not None:
        connection.send_error(msg["id"], code, PRESS_ERRORS.get(code, code))
        return
    _LOGGER.info(
        "Screen mode press by user %s: plan %s, rule %s, %s", connection.user.id, msg["plan_id"], msg["rule_id"], msg["do"]
    )
    connection.send_result(msg["id"], {})
