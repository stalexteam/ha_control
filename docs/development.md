# Plan Studio: development

## Build and test

```
npm install
npm test            # unit tests
npm run dev         # dev harness (sample HA states and registries for the Binding step)
npm run build       # both bundles to custom_components/plan_studio/frontend/ (plan-studio-panel.js, plan-studio-cards.js)
```

Deploy to a live instance (builds, copies over ssh as root, restarts core). `PLAN_STUDIO_HOST` is required:

```
PLAN_STUDIO_HOST=<HA_HOST> bash scripts/deploy.sh
```

Websocket API smoke test (long-lived admin access token, never commit it). It saves and deletes a throwaway plan, and sets and then removes the `binary_sensor.plan_studio_smoke` entity through the REST API:

```
HA_URL=http://<HA_HOST>:8123 HA_TOKEN=... node scripts/smoke_ws.mjs
```

Expected output: `SMOKE OK`.

The dashboard cards are a second, self-contained bundle (`frontend/src/cards`, `vite.cards.config.ts`): it is loaded on every Home Assistant page, so it must not import the panel. The dev harness shows a card with `?card=plan` (plus the usual `scene` and `dark` parameters). A release commits both built bundles; bump the manifest version before building, because both bundles carry it.

## Acceptance checklist

Manual scenario on a live instance.

1. Open Plan Studio. Draw a box 6000 x 4000 mm measured by inner face. Draw a balcony with a railing outside (wall chain using Shift and typed lengths). Add two partitions joined with T-nodes. Add doors in the partitions and windows in the load-bearing walls. Create three named zones by walls. Save. Expected: walls join without gaps, zone areas are plausible, the indicator says "saved".
2. Restart Home Assistant core and reopen the panel. Expected: the plan is intact and looks the same; edit and save still work and the revision increases.
3. Open the panel in two tabs. Save in the second, then save in the first. Expected: a conflict dialog; "Save as new" creates a second plan with its rules disabled and leaves the first untouched.
4. Zones. On a plan with the spaces kitchen, entrance, WC and main, add a zone by walls for each. Draw the polygon zones "door" (at the entrance door) and "middle" (in the middle of the main room), renaming them in the properties, and one zone outdoors. Expected: every device is listed in each zone that contains it (member lists, list counts and the Equipment "Zones" list). Uncheck Participates for one device, move the device out of the zone and back: the opt-out stays. Delete a wall under a polygon vertex: the zone turns invalid with "A vertex lost its wall or corner: drag it to place it again."; Ctrl+Z restores the wall and the zone is valid again. Save and reopen: the zones, memberships and opt-outs are intact.
5. Power. Set the grid source's power entity. Place the inverter as a Device with "Inverter" checked, a battery on its battery port, a metered Device ("New device", Power and Switch) after it, and a transfer switch (2 inputs → 1 output) with A from the meter and B from a bus fed by the grid. Wire the transfer output to a bus with two plan devices and a remainder. Expected: values appear in the blocks, energized wires glow with arrows in the flow direction, and the remainder shows the consumption no meter accounts for. Click B on the transfer switch: the energized path moves to B at once, with no Save. Make one load's entity unavailable: its block shows "—" with an alert mark, and the remainder on its bus says "incl. <name>". Delete a wire and press Ctrl+Z: it comes back. Save and reopen: the schematic is intact.
