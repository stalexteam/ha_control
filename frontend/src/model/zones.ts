/**
 * Pure ops on zones (`Level.zones`) and device opt-outs (`Device.zoneBlacklist`). They only replace those two: the
 * walls, nodes and openings arrays stay by reference (render caches key on them). A refused or empty edit returns the
 * same level.
 */
import { newId } from './ids';
import type { Device, Id, Level, Pt, Zone, ZoneShape, ZoneVertex } from './types';
import { outlineFaces, outlineFromHoles, roomHoles, sameOutline } from '../geometry/rooms';
import { pointInPolygon, polygonArea } from '../geometry/vec';
import { selfIntersects, vertexPoint, zoneInvalidReason, zoneLabelPoint, zoneOutline } from '../geometry/zones';

/** A polygon zone needs at least this many vertices. */
const MIN_VERTICES = 3;

type WallsZone = Zone & { shape: Extract<ZoneShape, { kind: 'walls' }> };
type PolygonZone = Zone & { shape: Extract<ZoneShape, { kind: 'polygon' }> };

const withZones = (level: Level, zones: Zone[]): Level => ({ ...level, zones });
const replaceZone = (level: Level, z: Zone, next: Zone): Level => withZones(level, level.zones.map(x => (x === z ? next : x)));

/** A free vertex at p that was anchored and lost its anchor. */
export const lostVertex = (p: Pt): ZoneVertex => ({ kind: 'free', x: p.x, y: p.y, lost: true });

const samePts = (a: Pt[], b: Pt[]): boolean => a.length === b.length && a.every((p, i) => p.x === b[i].x && p.y === b[i].y);

// sameVertex, sameShape and sameZone compare field by field: update them whenever ZoneVertex or Zone gains a field.
function sameVertex(a: ZoneVertex, b: ZoneVertex): boolean {
  if (a.x !== b.x || a.y !== b.y) return false;
  switch (a.kind) {
    case 'free': return b.kind === 'free' && a.lost === b.lost;
    case 'node': return b.kind === 'node' && a.nodeId === b.nodeId;
    case 'wall': return b.kind === 'wall' && a.wallId === b.wallId && a.offset === b.offset && a.side === b.side;
  }
}

function sameShape(s: ZoneShape, t: ZoneShape): boolean {
  if (s.kind === 'walls') {
    return t.kind === 'walls' && s.broken === t.broken && s.seed.x === t.seed.x && s.seed.y === t.seed.y
      && samePts(s.outline, t.outline);
  }
  return t.kind === 'polygon' && s.vertices.length === t.vertices.length
    && s.vertices.every((v, i) => sameVertex(v, t.vertices[i]));
}

function sameZone(a: Zone, b: Zone): boolean {
  return a.id === b.id && a.name === b.name && a.automation === b.automation && a.invalid === b.invalid
    && sameShape(a.shape, b.shape);
}

/**
 * The vertex with its cached x,y set to where it resolves now; a node or wall vertex whose anchor is gone becomes a
 * lost free vertex at its cached x,y. Same object when nothing changes.
 */
function refreshVertex(level: Level, v: ZoneVertex): ZoneVertex {
  if (v.kind === 'free') return v;
  const p = vertexPoint(level, v);
  if (!p) return lostVertex(v);
  return p.x === v.x && p.y === v.y ? v : { ...v, x: p.x, y: p.y };
}

/** The polygon zone with fresh vertex caches; same object when nothing changes. */
function refreshPolygon(level: Level, z: PolygonZone): Zone {
  const s = z.shape;
  const vertices = s.vertices.map(v => refreshVertex(level, v));
  return vertices.some((v, i) => v !== s.vertices[i]) ? { ...z, shape: { kind: 'polygon', vertices } } : z;
}

/**
 * Points inside a ring: its label point (zoneLabelPoint) when that lies inside, then, widest first, the middles of the
 * gaps inside the ring between the edges of the ring and of `others` (rings within it to keep clear of) along
 * horizontal lines halfway between consecutive vertex heights. None for fewer than 3 points.
 */
function insidePoints(ring: Pt[], others: Pt[][] = []): Pt[] {
  if (ring.length < 3) return [];
  const rings = [ring, ...others];
  const gaps: { p: Pt; w: number }[] = [];
  const ys = [...new Set(rings.flatMap(r => r.map(p => p.y)))].sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) {
    const y = (ys[i - 1] + ys[i]) / 2;
    const xs = rings.flatMap(r => r.flatMap((a, k) => {
      const b = r[(k + 1) % r.length];
      return (a.y > y) !== (b.y > y) ? [a.x + ((y - a.y) * (b.x - a.x)) / (b.y - a.y)] : [];
    })).sort((u, v) => u - v);
    for (let k = 0; k + 1 < xs.length; k++) {
      const p = { x: (xs[k] + xs[k + 1]) / 2, y };
      if (xs[k + 1] > xs[k] && pointInPolygon(p, ring)) gaps.push({ p, w: xs[k + 1] - xs[k] });
    }
  }
  gaps.sort((a, b) => b.w - a.w);
  const label = zoneLabelPoint(ring);
  return [...(pointInPolygon(label, ring) ? [label] : []), ...gaps.map(x => x.p)];
}

/** Jaccard index of two sets: shared / all; 0 when both are empty. */
function jaccard(a: Set<string>, b: Set<string>): number {
  let shared = 0;
  for (const x of a) if (b.has(x)) shared++;
  const all = a.size + b.size - shared;
  return all === 0 ? 0 : shared / all;
}

/**
 * The hole each walls zone takes, one zone per hole. A hole fits a zone when it overlaps the zone's last outline at
 * least one way: an inside point of either lies in the other, or the zone's seed lies in the hole (a zone whose last
 * outline has no inside point fits only the hole of its seed). Fitting pairs are taken best first, by:
 * 1. the hole has the zone's last outline (sameOutline);
 * 2. with `before` (the level the last outlines were detected on): the share of wall faces they have in common
 *    (outlineFaces of the last outline against `before` and of the hole against `level`, Jaccard index), then the
 *    seed's hole, then two-way overlap (an inside point of each lies in the other), then level order;
 * 3. without `before`: two-way overlap, then level order, then the seed's hole;
 * 4. the smaller hole.
 * A wall dragged across a room in one gesture moves faces but keeps wall ids, so each zone keeps the room bounded by
 * its own faces however far the wall went; a new wall splitting a zoned room adds faces neither part had, so the zone
 * keeps the part with its seed.
 */
function assignHoles(level: Level, zones: WallsZone[], holes: Pt[][], before?: Level): Map<WallsZone, Pt[]> {
  const inside = holes.map(h => insidePoints(h)[0]);
  const area = holes.map(h => Math.abs(polygonArea(h)));
  const holeFaces = before ? holes.map(h => outlineFaces(level, h)) : [];
  const pairs: { z: WallsZone; i: number; rank: number[] }[] = [];
  zones.forEach((z, zi) => {
    const s = z.shape;
    const own = outlineFromHoles(holes, s.seed);
    const last = insidePoints(s.outline)[0];
    const faces = before ? outlineFaces(before, s.outline) : null;
    holes.forEach((h, i) => {
      const p = inside[i];
      const a = last !== undefined && pointInPolygon(last, h);
      const b = last !== undefined && p !== undefined && pointInPolygon(p, s.outline);
      if (!(last === undefined ? h === own : a || b || h === own)) return;
      const same = sameOutline(h, s.outline) ? 1 : 0;
      const two = (last === undefined ? h === own : a && b) ? 1 : 0;
      const mine = h === own ? 1 : 0;
      const rank = faces ? [same, jaccard(faces, holeFaces[i]), mine, two, -zi, -area[i]] : [same, two, -zi, mine, -area[i]];
      pairs.push({ z, i, rank });
    });
  });
  pairs.sort((x, y) => {
    for (let k = 0; k < x.rank.length; k++) if (x.rank[k] !== y.rank[k]) return y.rank[k] - x.rank[k];
    return 0;
  });
  const got = new Map<WallsZone, Pt[]>();
  const taken = new Set<number>();
  for (const { z, i } of pairs) {
    if (got.has(z) || taken.has(i)) continue;
    got.set(z, holes[i]);
    taken.add(i);
  }
  return got;
}

/**
 * The walls zone with outline `o` (see assignHoles); null makes it broken with its last outline. An outline within
 * 1e-3 mm of the last one (sameOutline: float noise of the union) with the seed still in it (its smallest hole) keeps
 * the zone as it is; otherwise the outline is taken and the seed moves to a point inside it whose smallest hole is
 * that outline (the seed stays when none is). Same object when nothing changes.
 */
function redetect(z: WallsZone, o: Pt[] | null, holes: Pt[][]): Zone {
  const s = z.shape;
  if (!o) return s.broken ? z : { ...z, shape: { ...s, broken: true } };
  if (!s.broken && sameOutline(o, s.outline) && outlineFromHoles(holes, s.seed) === o) return z;
  const seed = insidePoints(o, holes.filter(h => h !== o)).find(p => outlineFromHoles(holes, p) === o) ?? s.seed;
  return { ...z, shape: { ...s, seed: { x: seed.x, y: seed.y }, outline: o, broken: false } };
}

/** The zone with `invalid` recomputed; same object when it holds. */
function withInvalid(level: Level, z: Zone): Zone {
  const invalid = zoneInvalidReason(level, z) !== null;
  return z.invalid === invalid ? z : { ...z, invalid };
}

/** A polygon zone with fresh vertex caches and `invalid`. */
const refreshOne = (level: Level, z: PolygonZone): Zone => withInvalid(level, refreshPolygon(level, z));

/**
 * Post-edit step for zones: walls outlines are re-detected (assignHoles: each keeps the room that overlaps its last
 * outline and shares the most wall faces with it on `before`, the level before the edit; a zone with no own loop
 * becomes broken and keeps its outline), anchored polygon vertices re-resolve their cached x,y (a vertex whose node or
 * wall is gone becomes a lost free vertex at its cached x,y), and `invalid` is recomputed. Same level (and the same
 * zone objects) when nothing changes.
 */
export function refreshZones(level: Level, before?: Level): Level {
  const zones = level.zones;
  if (zones.length === 0) return level;
  const walls = zones.filter((z): z is WallsZone => z.shape.kind === 'walls');
  const holes = walls.length > 0 ? roomHoles(level) : [];
  const got = assignHoles(level, walls, holes, before);
  const next = zones.map(z => withInvalid(level,
    z.shape.kind === 'walls' ? redetect(z as WallsZone, got.get(z as WallsZone) ?? null, holes) : refreshPolygon(level, z as PolygonZone)));
  return next.some((z, i) => z !== zones[i]) ? withZones(level, next) : level;
}

/**
 * `level` with every zone equal to the zone of the same id in `before` replaced by that object (the zones array of
 * `before` when all are), so an edit that leaves the zones alone keeps their objects.
 */
export function reuseZones(level: Level, before: Level): Level {
  const zones = level.zones, prev = before.zones;
  const next = zones.map(z => {
    const p = prev.find(x => x.id === z.id);
    return p && p !== z && sameZone(p, z) ? p : z;
  });
  if (next.length === prev.length && next.every((z, i) => z === prev[i])) return zones === prev ? level : withZones(level, prev);
  return next.some((z, i) => z !== zones[i]) ? withZones(level, next) : level;
}

/**
 * A walls zone whose outline is the smallest closed wall loop around `seed`. A seed in a loop that already holds a
 * (not broken) walls zone returns that zone with `existing: true` and the same level. Outside every loop: the same
 * level, null.
 */
export function addWallsZone(level: Level, seed: Pt, name: string): { level: Level; zoneId: Id | null; existing: boolean } {
  const holes = roomHoles(level);
  const outline = outlineFromHoles(holes, seed);
  if (!outline) return { level, zoneId: null, existing: false };
  for (const z of level.zones) {
    if (z.shape.kind !== 'walls' || z.shape.broken) continue;
    const o = outlineFromHoles(holes, z.shape.seed);
    if (o && sameOutline(o, outline)) return { level, zoneId: z.id, existing: true };
  }
  const zone: Zone = { id: newId(), name, shape: { kind: 'walls', seed: { x: seed.x, y: seed.y }, outline, broken: false }, invalid: false };
  return { level: withZones(level, [...level.zones, zone]), zoneId: zone.id, existing: false };
}

/** A vertex placed by the user: a free vertex never keeps `lost`. */
const placed = (v: ZoneVertex): ZoneVertex => (v.kind === 'free' && v.lost ? { kind: 'free', x: v.x, y: v.y } : v);

/**
 * A polygon zone through `vertices` (caches resolved; a free vertex never keeps `lost`). Fewer than 3 vertices or a
 * self-intersecting outline: same level, null.
 */
export function addPolygonZone(level: Level, vertices: ZoneVertex[], name: string): { level: Level; zoneId: Id | null } {
  if (vertices.length < MIN_VERTICES) return { level, zoneId: null };
  const zone = refreshOne(level, { id: newId(), name, shape: { kind: 'polygon', vertices: vertices.map(placed) }, invalid: false });
  if (selfIntersects(zoneOutline(level, zone))) return { level, zoneId: null };
  return { level: withZones(level, [...level.zones, zone]), zoneId: zone.id };
}

/** Same level for an unknown id or an unchanged name. */
export function renameZone(level: Level, id: Id, name: string): Level {
  const z = level.zones.find(x => x.id === id);
  if (!z || z.name === name) return level;
  return replaceZone(level, z, { ...z, name });
}

/** on: the zone takes part in automation (the field is removed); off: `automation: false`. Same level for no change. */
export function setZoneAutomation(level: Level, id: Id, on: boolean): Level {
  const z = level.zones.find(x => x.id === id);
  if (!z || (z.automation !== false) === on) return level;
  if (!on) return replaceZone(level, z, { ...z, automation: false });
  const { automation: _dropped, ...rest } = z;
  return replaceZone(level, z, rest);
}

/** The device with blacklist `ids`; an empty list removes the field. */
function withBlacklist(d: Device, ids: Id[]): Device {
  if (ids.length > 0) return { ...d, zoneBlacklist: ids };
  const { zoneBlacklist: _dropped, ...rest } = d;
  return rest;
}

/** Removes the zone and its id from every device's blacklist (an emptied blacklist goes). Unknown id: same level. */
export function deleteZone(level: Level, id: Id): Level {
  if (!level.zones.some(z => z.id === id)) return level;
  const devices = level.devices.map(d =>
    (d.zoneBlacklist?.includes(id) ? withBlacklist(d, d.zoneBlacklist.filter(x => x !== id)) : d));
  return {
    ...level,
    zones: level.zones.filter(z => z.id !== id),
    devices: devices.some((d, i) => d !== level.devices[i]) ? devices : level.devices,
  };
}

/** The polygon zone `id`, or null (unknown id or a walls zone). */
function polygonOf(level: Level, id: Id): PolygonZone | null {
  const z = level.zones.find(x => x.id === id);
  return z && z.shape.kind === 'polygon' ? (z as PolygonZone) : null;
}

/** Commits new vertices of polygon zone z (caches and `invalid` refreshed); same level when nothing changes. */
function withVertices(level: Level, z: PolygonZone, vertices: ZoneVertex[]): Level {
  const next = refreshOne(level, { ...z, shape: { kind: 'polygon', vertices } });
  return sameZone(next, z) ? level : replaceZone(level, z, next);
}

const isIndex = (i: number, n: number): boolean => Number.isInteger(i) && i >= 0 && i < n;

/**
 * Replaces vertex `index` of a polygon zone by `v` (a free vertex never keeps `lost`), then refreshes the zone's
 * caches and `invalid`; a self-intersecting result is kept as invalid. Same level for an unknown zone, a walls zone,
 * an index out of range, or no change.
 */
export function moveZoneVertex(level: Level, id: Id, index: number, v: ZoneVertex): Level {
  const z = polygonOf(level, id);
  if (!z || !isIndex(index, z.shape.vertices.length)) return level;
  return withVertices(level, z, z.shape.vertices.map((x, i) => (i === index ? placed(v) : x)));
}

/**
 * Inserts `v` (a free vertex never keeps `lost`) before vertex `index` of a polygon zone (index = the vertex count
 * appends); a self-intersecting result is kept as invalid. Same level for an unknown zone, a walls zone or an index
 * out of range.
 */
export function insertZoneVertex(level: Level, id: Id, index: number, v: ZoneVertex): Level {
  const z = polygonOf(level, id);
  if (!z || !isIndex(index, z.shape.vertices.length + 1)) return level;
  const vertices = [...z.shape.vertices];
  vertices.splice(index, 0, placed(v));
  return withVertices(level, z, vertices);
}

/** Removes vertex `index` of a polygon zone; refused (same level) at 3 vertices, for a walls zone or a bad index. */
export function removeZoneVertex(level: Level, id: Id, index: number): Level {
  const z = polygonOf(level, id);
  if (!z || z.shape.vertices.length <= MIN_VERTICES || !isIndex(index, z.shape.vertices.length)) return level;
  return withVertices(level, z, z.shape.vertices.filter((_, i) => i !== index));
}

/**
 * A walls zone becomes a polygon of lost free vertices along its cached outline (so it is invalid until its vertices
 * are placed again), keeping its id, name and automation flag (device opt-outs keep matching). Same level for an
 * unknown id, a polygon zone or an outline under 3 points.
 */
export function keepZoneOutline(level: Level, id: Id): Level {
  const z = level.zones.find(x => x.id === id);
  if (!z || z.shape.kind !== 'walls' || z.shape.outline.length < MIN_VERTICES) return level;
  const vertices = z.shape.outline.map(lostVertex);
  return replaceZone(level, z, refreshOne(level, { ...z, shape: { kind: 'polygon', vertices } }));
}

/**
 * Opts the device out of the zone (participates false: the id joins its blacklist) or back in (the id leaves it; an
 * emptied blacklist goes). Same level for an unknown device, an unknown zone when opting out, or no change.
 */
export function setZoneParticipation(level: Level, deviceId: Id, zoneId: Id, participates: boolean): Level {
  const d = level.devices.find(x => x.id === deviceId);
  if (!d) return level;
  const list = d.zoneBlacklist ?? [];
  if (list.includes(zoneId) !== participates) return level;
  if (!participates && !level.zones.some(z => z.id === zoneId)) return level;
  const next = withBlacklist(d, participates ? list.filter(x => x !== zoneId) : [...list, zoneId]);
  return { ...level, devices: level.devices.map(x => (x === d ? next : x)) };
}
