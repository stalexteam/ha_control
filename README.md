# Plan Studio

A floor-plan editor and automation engine for [Home Assistant](https://www.home-assistant.io/), as a custom integration with its own sidebar panel.

You draw your home once, place the devices where they really are, link them to Home Assistant entities, and build the automation on top of the plan: lights that follow motion, ventilation that follows humidity, leak protection, a power-flow schematic with live values. Everything runs inside Home Assistant; no cloud, no extra add-on.

![Automation step: zones, live device states and rules](docs/images/automation.png)

> **Status: early, single-developer project.** It runs the author's home every day, but it is young: expect rough edges and breaking changes between versions. It switches real devices — read [Before you start](#before-you-start).

## What it does

The panel works in five steps, each building on the previous one.

| Step | What you do |
|---|---|
| **1. Plan** | Draw walls, doors, windows and openings to scale (millimetres), and mark the zones of the home — rooms by their walls, or any polygon, also outdoors. |
| **2. Equipment** | Place lights, motion / illuminance / climate / leak sensors, wall switches, smart buttons, valves, sockets, fans and other devices. Motion sensors and lights show what they cover, cut by the walls. |
| **3. Binding** | Link every device to its Home Assistant entities. The plan then shows live state: what is on, power draw, timers, button presses. |
| **4. Power** | Draw the power-flow schematic — grid, inverter, battery, PV, transfer switch, buses, loads — and watch live power and voltage. |
| **5. Automation** | Add rules per zone and watch them work on a live diagram that shows why each rule decided what it did. |

<table>
<tr>
<td><img src="docs/images/plan.png" alt="Plan step: walls, openings and zones"></td>
<td><img src="docs/images/equipment.png" alt="Equipment step: devices with motion and light coverage"></td>
</tr>
<tr>
<td><img src="docs/images/binding.png" alt="Binding step: entities and live state"></td>
<td><img src="docs/images/power.png" alt="Power step: live power-flow schematic"></td>
</tr>
</table>

### Automation rules

Universal rules, for anything:

- **Condition** — inputs (devices, other rules, daylight, sun, time windows, "held for N seconds") combined with ANY / ALL, with on / off delays and actions when the result becomes true or false.
- **Timer** — the same, pre-set for "off after N minutes".
- **Load control** — reacts to events: a button press, a device switching, a rule entering a mode. Good for buttons, two-way links between relays and scene-like actions.

Purpose-built rules with short forms, for common jobs:

- **Light motion control** — a light that follows motion sensors, only when dark, with a manual / auto mode on a button, a "sleep" blocker and an optional hold while someone is still present.
- **Outside light** — on at night by a light sensor or the sun, with a pause after a manual switch.
- **Wet zone ventilation** — a fan driven by the absolute humidity difference between two climate sensors.
- **Leak protection** — closes valves while a leak sensor is wet.
- **Timed switch** — a button that runs a device for N minutes.
- **Cost effective boiler** — heats in auto mode, yields to a grid power limit and blackouts; with a button for manual / auto, or without one (always auto).
- **Beurer heater** — keeps a heating pad on while a chosen device (a PC, for example) draws power, and re-powers the pad before its own auto-off.

Rules can also **announce**: say a text through a text-to-speech entity, play a media file, or send a push notification.

Plan Studio keeps track of the commands it sends: a device that does not confirm is commanded again, a device that switches back is corrected, and a rule shows an error when its target never follows.

### Dashboard cards

The **Plan** card puts the saved floor plan with its live states on any Home Assistant dashboard, for every user, with no setup: tap a light or a socket to switch it, long-press a device for its Home Assistant dialog. For the automations a tap is a person switching the device; it never changes a mode. The **Modes and switches** card lists the automations that have a mode and the virtual switches: screen buttons Auto / Manual (one more button of the rule) and a switch per device. The **Automations** card lists the rules with their state and last action, for all zones or one, or only the ones that need attention. The **Power** card shows the saved power-flow schematic with live values.

## Requirements

- Home Assistant 2026.11 or newer.
- A desktop browser. The editor is built for mouse and keyboard.
- An administrator account: the panel is admin-only.

Plan Studio creates no entities of its own. It reads and switches the entities you bind, whatever integration they come from (Zigbee2MQTT, ZHA, ESPHome, ...).

## Install

**HACS** (custom repository):

1. HACS -> the three-dot menu -> Custom repositories.
2. Add `stalexteam/ha_control`, type Integration.
3. Install "Plan Studio" and restart Home Assistant.

**Manual:** copy `custom_components/plan_studio` into `config/custom_components/` and restart Home Assistant.

Then: Settings -> Devices & services -> Add integration -> **Plan Studio**. The panel appears in the sidebar.

## Quick start

1. **Plan** — pick the Box tool, drag a room, type its size in millimetres. Add partitions with the Wall tool, then doors and windows. Click inside a room with the Zone tool to create its zone.
2. **Equipment** — place a ceiling light, a motion sensor on a wall and a smart button or wall switch.
3. **Binding** — select each device and pick its entity. Live state appears on the plan.
4. **Automation** — select the zone, then Automations -> Light motion control: the form comes pre-filled with the zone's light, motion sensor and button. Press OK.
5. **Save.** The rule starts at once; open it again to watch the live diagram.

The full reference of every tool, device kind and rule is in the **[user guide](docs/guide.md)**.

## Before you start

- **It switches real devices.** A rule you save acts at once. Start with something harmless, and do not let Plan Studio and another automation control the same device.
- **Back up.** Plans and rule state live in `config/.storage/plan_studio.*`. They are part of a normal Home Assistant backup; take one before upgrading.
- **After an upgrade, reload the browser tab.** The panel says so when the server is newer than the open page.
- **One floor per plan** for now; the UI is English only.
- Not a safety device: do not rely on it alone for leak, fire or electrical protection.

## Development

```
npm install
npm test            # panel unit tests (vitest)
python -m pytest tests/python -q   # engine tests, run without Home Assistant
npm run build       # bundle to custom_components/plan_studio/frontend/
```

More in [docs/development.md](docs/development.md): the dev harness, deploying to a live instance, the smoke test and the manual acceptance checklist.

Backend: `custom_components/plan_studio` (Python; the rule engine is pure and testable without Home Assistant). Panel: `frontend/src` (TypeScript + Lit), bundled with Vite into the integration folder.

## Feedback

Bug reports and ideas are welcome in the [issues](https://github.com/stalexteam/ha_control/issues). Please include the Plan Studio version (shown in HACS, or `version` in `custom_components/plan_studio/manifest.json`) and, for a rule that misbehaves, a screenshot of its live diagram.

## License

[MIT](LICENSE).
