import { newId } from './ids';
import type { Baseline, Id, Level, PlanNode, Pt, Side, Wall, WallType } from './types';
import { add, dist, lerp, norm, projectT, scale, sub } from '../geometry/vec';
import { findNode, nodePos } from '../geometry/walls';
import { refreshOpenings } from './openings';
import { refreshDevices } from './devices';
import { refreshZones, reuseZones } from './zones';

/** Result of snapping a cursor point. */
export type Endpoint =
  | { kind: 'node'; nodeId: Id }
  | { kind: 'wall'; wallId: Id; offset: number } // point on a wall axis -> T-node
  | { kind: 'free'; pt: Pt };

export interface WallProps { type: WallType; thickness: number; baseline: Baseline }

const EPS = 1; // mm

export function clone(level: Level): Level {
  return structuredClone(level);
}

function findWall(level: Level, id: Id): Wall {
  const w = level.walls.find(x => x.id === id);
  if (!w) throw new Error(`wall not found: ${id}`);
  return w;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/**
 * Point on the host wall's axis at `at`: an offset from its node A, or a point projected onto the axis.
 * The offset is clamped to [0, len].
 */
export function hostPoint(level: Level, w: Wall, at: number | Pt): { pt: Pt; offset: number } {
  const a = nodePos(level, w.a);
  const b = nodePos(level, w.b);
  const l = dist(a, b);
  const offset = clamp(typeof at === 'number' ? at : projectT(at, a, b) * l, 0, l);
  return { pt: l === 0 ? a : lerp(a, b, offset / l), offset };
}

/**
 * Mutating: keep every T-node at its current world position projected onto its host's (possibly new) axis,
 * clamped to the host, and recompute its offset. Moving or stretching a host therefore only stretches the
 * hosted walls; their hosted ends never slide along the host. Explicit sliding goes through placeNode,
 * which writes the new position before this step runs.
 */
function settleNodes(out: Level): void {
  // Hosts can themselves end in T-nodes; iterate so chains settle regardless of node order.
  for (let pass = 0; pass <= out.nodes.length; pass++) {
    let changed = false;
    for (const n of out.nodes) {
      if (!n.host) continue;
      const w = out.walls.find(x => x.id === n.host!.wallId);
      if (!w) continue;
      const { pt, offset } = hostPoint(out, w, n);
      if (Math.abs(n.x - pt.x) > 1e-9 || Math.abs(n.y - pt.y) > 1e-9) changed = true;
      n.x = pt.x;
      n.y = pt.y;
      n.host.offset = offset;
    }
    if (!changed) break;
  }
}

/**
 * Shared post-edit step on a private clone: settle T-nodes, re-anchor openings, wall devices and zone wall vertices of
 * walls whose node A moved (needs `before`), refresh opening and device validity, then zones. With `before`, zones
 * keep the rooms bounded by their wall faces (refreshZones) and zones the edit left alone keep their objects.
 */
function postEdit(out: Level, before?: Level): Level {
  settleNodes(out);
  if (before) reanchorHosted(before, out);
  const next = refreshZones(refreshDevices(refreshOpenings(out)), before);
  return before ? reuseZones(next, before) : next;
}

/** Post-edit step for a level already edited by the caller; `before` enables opening re-anchoring. */
export function finalize(level: Level, before?: Level): Level {
  return postEdit(clone(level), before);
}

/** Mutating helper on a private clone: place node (T-nodes slide along their host axis). */
function placeNode(level: Level, nodeId: Id, to: Pt): void {
  const n = findNode(level, nodeId);
  const w = n.host && level.walls.find(x => x.id === n.host!.wallId);
  if (n.host && w) {
    const { pt, offset } = hostPoint(level, w, to);
    n.host.offset = offset;
    n.x = pt.x;
    n.y = pt.y;
  } else {
    n.x = to.x;
    n.y = to.y;
  }
}

function resolve(level: Level, e: Endpoint): { pt: Pt; nodeId?: Id; host?: { wallId: Id; offset: number } } {
  if (e.kind === 'free') return { pt: e.pt };
  if (e.kind === 'node') return { pt: nodePos(level, e.nodeId), nodeId: e.nodeId };
  const w = findWall(level, e.wallId);
  const { pt, offset } = hostPoint(level, w, e.offset);
  const l = dist(nodePos(level, w.a), nodePos(level, w.b));
  if (offset <= EPS) return { pt: nodePos(level, w.a), nodeId: w.a };
  if (l - offset <= EPS) return { pt: nodePos(level, w.b), nodeId: w.b };
  return { pt, host: { wallId: e.wallId, offset } };
}

function materialize(level: Level, r: ReturnType<typeof resolve>): Id {
  if (r.nodeId) return r.nodeId;
  const node: PlanNode = { id: newId(), x: r.pt.x, y: r.pt.y };
  if (r.host) node.host = { ...r.host };
  level.nodes.push(node);
  return node.id;
}

/**
 * A wall from `from` to `to` (T-nodes made on walls as needed). Ends closer than 1 mm: nothing (null ids). Ends a
 * wall already joins: nothing added, wallId null, endNodeId the node at `to`.
 */
export function addWallSegment(
  level: Level, from: Endpoint, to: Endpoint, props: WallProps,
): { level: Level; wallId: Id | null; endNodeId: Id | null } {
  const rf = resolve(level, from);
  const rt = resolve(level, to);
  if (dist(rf.pt, rt.pt) < EPS) return { level, wallId: null, endNodeId: null };
  const out = clone(level);
  const a = materialize(out, rf);
  const b = materialize(out, rt);
  if (a === b) return { level, wallId: null, endNodeId: null };
  // A wall already joins them: nothing to add; a chain goes on from b.
  if (out.walls.some(w => samePair(w, a, b))) return { level, wallId: null, endNodeId: b };
  const wall: Wall = { id: newId(), a, b, thickness: props.thickness, type: props.type, baseline: props.baseline };
  out.walls.push(wall);
  return { level: finalize(out, level), wallId: wall.id, endNodeId: b };
}

/**
 * Axis corners of a box drawn from c1 to c2 measured at `measure` (inner faces, axes or outer faces), starting
 * at the min-x/min-y corner. Null when the box collapses (outer measure on a box thinner than the wall).
 */
export function boxCorners(c1: Pt, c2: Pt, thickness: number, measure: 'inner' | 'axis' | 'outer'): Pt[] | null {
  const h = measure === 'inner' ? thickness / 2 : measure === 'outer' ? -thickness / 2 : 0;
  const x0 = Math.min(c1.x, c2.x) - h, x1 = Math.max(c1.x, c2.x) + h;
  const y0 = Math.min(c1.y, c2.y) - h, y1 = Math.max(c1.y, c2.y) + h;
  if (x1 - x0 < EPS || y1 - y0 < EPS) return null;
  return [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
}

export function addBox(level: Level, c1: Pt, c2: Pt, props: WallProps, measure: 'inner' | 'axis' | 'outer'): Level {
  const corners = boxCorners(c1, c2, props.thickness, measure);
  // Outer measure on a box thinner than the wall collapses: nothing sensible to build.
  if (!corners) return level;
  const out = clone(level);
  const ids = corners.map(c => {
    const n: PlanNode = { id: newId(), x: c.x, y: c.y };
    out.nodes.push(n);
    return n.id;
  });
  for (let i = 0; i < 4; i++) {
    out.walls.push({
      id: newId(), a: ids[i], b: ids[(i + 1) % 4],
      thickness: props.thickness, type: props.type, baseline: 'center',
    });
  }
  return finalize(out, level);
}

export function moveNode(level: Level, nodeId: Id, to: Pt): Level {
  const out = clone(level);
  placeNode(out, nodeId, to);
  return postEdit(out, level);
}

/**
 * Mutating on `out`: walls whose node A moved keep their openings, wall devices and zone wall vertices at the same
 * world position.
 */
function reanchorHosted(before: Level, out: Level): void {
  const hosted: { wallId: Id; offset: number }[] = [
    ...out.openings,
    ...out.devices.flatMap(d => (d.placement.mode === 'wall' ? [d.placement] : [])),
    ...out.zones.flatMap(z => (z.shape.kind === 'polygon' ? z.shape.vertices : []))
      .flatMap(v => (v.kind === 'wall' ? [v] : [])),
  ];
  for (const w of out.walls) {
    const oldW = before.walls.find(x => x.id === w.id);
    if (!oldW || oldW.a !== w.a) continue;
    const oa = before.nodes.find(n => n.id === oldW.a), ob = before.nodes.find(n => n.id === oldW.b);
    const na = out.nodes.find(n => n.id === w.a), nb = out.nodes.find(n => n.id === w.b);
    if (!oa || !ob || !na || !nb) continue;
    if (oa.x === na.x && oa.y === na.y) continue;
    const nl = dist(na, nb);
    if (nl === 0) continue;
    const odir = norm(sub(ob, oa));
    for (const h of hosted) {
      if (h.wallId === w.id) h.offset = projectT(add(oa, scale(odir, h.offset)), na, nb) * nl;
    }
  }
}

export function moveWall(level: Level, wallId: Id, delta: Pt): Level {
  const out = clone(level);
  const w = findWall(out, wallId);
  const ids = w.a === w.b ? [w.a] : [w.a, w.b];
  const targets = ids.map(id => ({ id, to: add(nodePos(out, id), delta) }));
  for (const t of targets) placeNode(out, t.id, t.to);
  return finalize(out, level);
}

/** Mutating: drops nodes no wall uses. */
export function dropOrphans(level: Level): void {
  level.nodes = level.nodes.filter(n => level.walls.some(w => w.a === n.id || w.b === n.id));
}

/** Mutating: zone node vertices on `fromId` point at `intoId`. */
function repointZoneNodes(level: Level, fromId: Id, intoId: Id): void {
  for (const z of level.zones) {
    if (z.shape.kind !== 'polygon') continue;
    for (const v of z.shape.vertices) if (v.kind === 'node' && v.nodeId === fromId) v.nodeId = intoId;
  }
}

/**
 * Gives the wall end a new node at the same place. When no other wall uses the old node, it is dropped and the zone
 * node vertices on it move to the new node.
 */
export function detachWallEnd(level: Level, wallId: Id, end: 'a' | 'b'): { level: Level; nodeId: Id } {
  const out = clone(level);
  const w = findWall(out, wallId);
  const old = w[end];
  const p = nodePos(out, old);
  const node: PlanNode = { id: newId(), x: p.x, y: p.y };
  out.nodes.push(node);
  w[end] = node.id;
  if (!out.walls.some(x => x.a === old || x.b === old)) repointZoneNodes(out, old, node.id);
  dropOrphans(out);
  return { level: finalize(out, level), nodeId: node.id };
}

/** The wall joins nodes a and b (either direction). */
const samePair = (w: Wall, a: Id, b: Id): boolean => (w.a === a && w.b === b) || (w.a === b && w.b === a);

const flipSide = (s: Side): Side => (s === 'left' ? 'right' : 'left');

/**
 * Mutating on `out`: a wall on the same pair of nodes as another goes; a wall in `repointed` goes before one that is
 * not. The openings, wall devices, hosted nodes and zone wall vertices of a dropped wall move to the wall that stays,
 * at the same place along it: when that wall runs the other way, offsets are measured from the other end and sides,
 * hinges and window outsides flip.
 */
function dropTwins(out: Level, repointed: Set<Id>): void {
  const kept: Wall[] = [];
  const twin = new Map<Id, { to: Wall; reversed: boolean; len: number }>();
  for (const w of [...out.walls.filter(x => !repointed.has(x.id)), ...out.walls.filter(x => repointed.has(x.id))]) {
    const k = kept.find(x => samePair(x, w.a, w.b));
    if (!k) kept.push(w);
    else twin.set(w.id, { to: k, reversed: k.a !== w.a, len: dist(nodePos(out, w.a), nodePos(out, w.b)) });
  }
  if (twin.size === 0) return;
  /** Moves a hosted item (`width` along the wall from its offset); true when the wall it moved to runs the other way. */
  const move = (h: { wallId: Id; offset: number }, width = 0): boolean => {
    const t = twin.get(h.wallId);
    if (!t) return false;
    h.wallId = t.to.id;
    if (t.reversed) h.offset = t.len - h.offset - width;
    return t.reversed;
  };
  for (const o of out.openings) {
    if (!move(o, o.width)) continue;
    if (o.hinge) o.hinge = o.hinge === 'start' ? 'end' : 'start';
    if (o.swing) o.swing = flipSide(o.swing);
    if (o.outside) o.outside = flipSide(o.outside);
  }
  for (const d of out.devices) if (d.placement.mode === 'wall' && move(d.placement)) d.placement.side = flipSide(d.placement.side);
  for (const n of out.nodes) if (n.host) move(n.host);
  for (const z of out.zones) {
    if (z.shape.kind !== 'polygon') continue;
    for (const v of z.shape.vertices) if (v.kind === 'wall' && move(v)) v.side = flipSide(v.side);
  }
  out.walls = out.walls.filter(w => !twin.has(w.id));
}

/**
 * Re-points every wall end and zone node vertex at `fromId` to `intoId`; walls that collapse (a === b) go with their
 * openings and wall devices, a re-pointed wall that now joins the same two nodes as another goes (its openings, wall
 * devices, hosted nodes and zone wall vertices move to the other: dropTwins), and a node no longer lies hosted on a
 * wall that ends at it.
 */
export function mergeNodes(level: Level, fromId: Id, intoId: Id): Level {
  if (fromId === intoId) return level;
  const out = clone(level);
  const repointed = new Set<Id>();
  for (const w of out.walls) {
    if (w.a === fromId) { w.a = intoId; repointed.add(w.id); }
    if (w.b === fromId) { w.b = intoId; repointed.add(w.id); }
  }
  const dead = new Set(out.walls.filter(w => w.a === w.b).map(w => w.id));
  out.walls = out.walls.filter(w => !dead.has(w.id));
  out.openings = out.openings.filter(o => !dead.has(o.wallId));
  out.devices = out.devices.filter(d => d.placement.mode !== 'wall' || !dead.has(d.placement.wallId));
  dropTwins(out, repointed);
  for (const n of out.nodes) {
    const host = n.host && out.walls.find(w => w.id === n.host!.wallId);
    if (n.host && (!host || host.a === n.id || host.b === n.id)) delete n.host;
  }
  repointZoneNodes(out, fromId, intoId);
  out.nodes = out.nodes.filter(n => n.id !== fromId);
  dropOrphans(out);
  return finalize(out, level);
}

export function deleteWall(level: Level, wallId: Id): Level {
  const out = clone(level);
  out.walls = out.walls.filter(w => w.id !== wallId);
  out.openings = out.openings.filter(o => o.wallId !== wallId);
  out.devices = out.devices.filter(d => d.placement.mode !== 'wall' || d.placement.wallId !== wallId);
  for (const n of out.nodes) if (n.host?.wallId === wallId) delete n.host;
  dropOrphans(out);
  return finalize(out, level);
}

export function setWallProps(level: Level, wallId: Id, patch: Partial<WallProps>): Level {
  const out = clone(level);
  Object.assign(findWall(out, wallId), patch);
  return finalize(out, level);
}
