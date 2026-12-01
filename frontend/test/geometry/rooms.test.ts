import { describe, it, expect, vi } from 'vitest';
import polygonClipping from 'polygon-clipping';
import type { Level, Pt, Wall, Zone } from '../../src/model/types';
import { outlineFromHoles, roomHoles } from '../../src/geometry/rooms';
import { wallsUnion } from '../../src/geometry/walls';
import { addWallsZone, deleteZone, refreshZones, renameZone } from '../../src/model/zones';
import { addBox, addWallSegment, deleteWall, moveNode, moveWall, type WallProps } from '../../src/model/ops';
import { addOpening } from '../../src/model/openings';
import { polygonArea } from '../../src/geometry/vec';
import { rectRoomLevel } from '../fixtures';

/** A walls zone's shape. */
function ws(z: Zone): { seed: Pt; outline: Pt[]; broken: boolean } {
  if (z.shape.kind !== 'walls') throw new Error('not a walls zone');
  return z.shape;
}
const areaM2 = (outline: Pt[]): number => Math.round(Math.abs(polygonArea(outline)) / 1e6 * 100) / 100;
const findRoomOutline = (level: Level, seed: { x: number; y: number }) => outlineFromHoles(roomHoles(level), seed);

const part: WallProps = { type: 'partition', thickness: 100, baseline: 'center' };
const bearing: WallProps = { type: 'bearing', thickness: 400, baseline: 'center' };
const empty = (): Level => ({ id: 'l', name: 'L', kind: 'floor', order: 0, nodes: [], walls: [], openings: [], zones: [], devices: [] });
const free = (x: number, y: number) => ({ kind: 'free' as const, pt: { x, y } });
const wall = (id: string, a: string, b: string, thickness: number): Wall =>
  ({ id, a, b, thickness, type: 'partition', baseline: 'center' });

/** Box 3000x4000 (axis, 400 thick) split by a 100 partition at x=1500. */
function splitRoom() {
  const room = rectRoomLevel(3000, 4000, 400);
  const r = addWallSegment(room, { kind: 'wall', wallId: 'w0', offset: 1500 }, { kind: 'wall', wallId: 'w2', offset: 1500 }, part);
  return { level: r.level, partId: r.wallId! };
}

describe('findRoomOutline', () => {
  it('rectangle: inner face, 9.36 m2', () => {
    const o = findRoomOutline(rectRoomLevel(3000, 4000, 400), { x: 1500, y: 2000 })!;
    expect(o).not.toBeNull();
    expect(areaM2(o)).toBe(9.36);
    for (const p of o) {
      expect([200, 2800]).toContain(p.x);
      expect([200, 3800]).toContain(p.y);
    }
  });
  it('seed outside -> null', () => {
    expect(findRoomOutline(rectRoomLevel(3000, 4000, 400), { x: 5000, y: 2000 })).toBeNull();
  });
  it('seed inside a wall body -> null', () => {
    expect(findRoomOutline(rectRoomLevel(3000, 4000, 400), { x: 1500, y: 0 })).toBeNull();
  });
  it('partition splits into 2 distinct outlines', () => {
    const { level } = splitRoom();
    const a = findRoomOutline(level, { x: 700, y: 2000 })!;
    const b = findRoomOutline(level, { x: 2300, y: 2000 })!;
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(Math.min(...a.map(p => p.x))).toBe(200);
    expect(Math.max(...a.map(p => p.x))).toBe(1450);
    expect(Math.min(...b.map(p => p.x))).toBe(1550);
  });
  it('closed 3-wall chain is a room', () => {
    let l = addWallSegment(empty(), free(0, 0), free(3000, 0), part);
    const start = l.level.walls[0].a;
    l = addWallSegment(l.level, { kind: 'node', nodeId: l.endNodeId! }, free(1500, 2500), part);
    l = addWallSegment(l.level, { kind: 'node', nodeId: l.endNodeId! }, { kind: 'node', nodeId: start }, part);
    const o = findRoomOutline(l.level, { x: 1500, y: 800 });
    expect(o).not.toBeNull();
    expect(areaM2(o!)).toBeGreaterThan(2);
  });
  it('node-less cross inside a box -> 4 distinct outlines', () => {
    const base = rectRoomLevel(3000, 4000, 400);
    base.nodes.push(
      { id: 'v0', x: 1500, y: 0 }, { id: 'v1', x: 1500, y: 4000 },
      { id: 'h0', x: 0, y: 2000 }, { id: 'h1', x: 3000, y: 2000 },
    );
    base.walls.push(wall('wv', 'v0', 'v1', 100), wall('wh', 'h0', 'h1', 100));
    const seeds = [{ x: 700, y: 1000 }, { x: 2300, y: 1000 }, { x: 700, y: 3000 }, { x: 2300, y: 3000 }];
    const outs = seeds.map(s => findRoomOutline(base, s)!);
    expect(outs.every(o => o !== null)).toBe(true);
    const keys = new Set(outs.map(o =>
      `${Math.abs(polygonArea(o)).toFixed(2)}|${Math.min(...o.map(p => p.x))}|${Math.min(...o.map(p => p.y))}`));
    expect(keys.size).toBe(4);
  });
});

describe('zones', () => {
  it('addWallsZone on room, second zone in same room returns the existing one', () => {
    const room = rectRoomLevel(3000, 4000, 400);
    const r = addWallsZone(room, { x: 1500, y: 2000 }, 'Hall');
    expect(r.zoneId).not.toBeNull();
    expect(r.level.zones[0]).toMatchObject({ name: 'Hall', shape: { kind: 'walls', broken: false } });
    const r2 = addWallsZone(r.level, { x: 500, y: 500 }, 'Again');
    expect(r2).toEqual({ level: r.level, zoneId: r.zoneId, existing: true });
    expect(r2.level.zones).toHaveLength(1);
  });
  it('addWallsZone outside -> null', () => {
    expect(addWallsZone(rectRoomLevel(3000, 4000, 400), { x: 9000, y: 9000 }, 'x').zoneId).toBeNull();
  });
  it('rename / delete', () => {
    const r = addWallsZone(rectRoomLevel(3000, 4000, 400), { x: 1500, y: 2000 }, 'A');
    const renamed = renameZone(r.level, r.zoneId!, 'B');
    expect(renamed.zones[0].name).toBe('B');
    expect(deleteZone(renamed, r.zoneId!).zones).toHaveLength(0);
  });
  it('door in partition does not merge rooms', () => {
    const { level, partId } = splitRoom();
    const d = addOpening(level, partId, 'door', 2000).level;
    expect(d.openings).toHaveLength(1);
    const z1 = addWallsZone(d, { x: 700, y: 2000 }, 'L');
    const z2 = addWallsZone(z1.level, { x: 2300, y: 2000 }, 'R');
    expect(z1.zoneId).not.toBeNull();
    expect(z2.zoneId).not.toBeNull();
    expect(refreshZones(z2.level).zones.every(z => !ws(z).broken)).toBe(true);
  });
  it('deleting the partition breaks the second zone only', () => {
    const { level, partId } = splitRoom();
    const z1 = addWallsZone(level, { x: 700, y: 2000 }, 'L');
    const z2 = addWallsZone(z1.level, { x: 2300, y: 2000 }, 'R');
    const after = deleteWall(z2.level, partId);
    expect(ws(after.zones[0]).broken).toBe(false);
    expect(ws(after.zones[1]).broken).toBe(true);
    expect(ws(after.zones[1]).outline).toEqual(ws(z2.level.zones[1]).outline);
  });
  it('deleting a box wall breaks the zone, outline kept', () => {
    const z = addWallsZone(rectRoomLevel(3000, 4000, 400), { x: 1500, y: 2000 }, 'A');
    const after = deleteWall(z.level, 'w1');
    expect(ws(after.zones[0]).broken).toBe(true);
    expect(ws(after.zones[0]).outline).toEqual(ws(z.level.zones[0]).outline);
  });
});

describe('zones follow edits', () => {
  it('moving a box corner updates the zone outline', () => {
    const z = addWallsZone(rectRoomLevel(3000, 4000, 400), { x: 1000, y: 1000 }, 'A');
    const moved = moveNode(z.level, 'n2', { x: 4000, y: 4000 });
    expect(ws(moved.zones[0]).broken).toBe(false);
    expect(ws(moved.zones[0]).outline).not.toEqual(ws(z.level.zones[0]).outline);
    expect(areaM2(ws(moved.zones[0]).outline)).toBeGreaterThan(9.36);
  });
  it('addBox then moveWall keeps zones fresh', () => {
    const box = addBox(empty(), { x: 0, y: 0 }, { x: 3000, y: 4000 }, bearing, 'axis');
    const z = addWallsZone(box, { x: 1500, y: 2000 }, 'A');
    const moved = moveWall(z.level, z.level.walls[1].id, { x: 500, y: 0 });
    expect(Math.max(...ws(moved.zones[0]).outline.map(p => p.x))).toBeGreaterThan(2800);
  });
});

/** p rotated by `deg` degrees about the origin. */
function rotated(p: Pt, deg: number): Pt {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/**
 * A 6000 x 4000 house of four 100 mm walls (axes) drawn at `deg` degrees, split by a 100 mm partition drawn from wall
 * to wall (two T-nodes): `across` from the top wall at x = `at` to the bottom wall, else from the right wall at
 * y = `at` to the left wall. Returns the level and a point in the middle of each room (unrotated, then rotated).
 */
function rotatedHouse(deg: number, at: number, across: boolean): { level: Level; seeds: [Pt, Pt] } {
  const cs = [{ x: 0, y: 0 }, { x: 6000, y: 0 }, { x: 6000, y: 4000 }, { x: 0, y: 4000 }].map(p => rotated(p, deg));
  let r = addWallSegment(empty(), free(cs[0].x, cs[0].y), free(cs[1].x, cs[1].y), part);
  const start = r.level.walls[0].a;
  for (const c of [cs[2], cs[3]]) r = addWallSegment(r.level, { kind: 'node', nodeId: r.endNodeId! }, free(c.x, c.y), part);
  r = addWallSegment(r.level, { kind: 'node', nodeId: r.endNodeId! }, { kind: 'node', nodeId: start }, part);
  const [top, right, bottom, left] = r.level.walls.map(w => w.id);
  const p = across
    ? addWallSegment(r.level, { kind: 'wall', wallId: top, offset: at }, { kind: 'wall', wallId: bottom, offset: 6000 - at }, part)
    : addWallSegment(r.level, { kind: 'wall', wallId: right, offset: at }, { kind: 'wall', wallId: left, offset: 4000 - at }, part);
  expect(p.wallId).not.toBeNull();
  const seeds: [Pt, Pt] = across
    ? [{ x: at / 2, y: 2000 }, { x: (at + 6000) / 2, y: 2000 }]
    : [{ x: 3000, y: at / 2 }, { x: 3000, y: (at + 4000) / 2 }];
  return { level: p.level, seeds: seeds.map(s => rotated(s, deg)) as [Pt, Pt] };
}

describe('rotated plans: rooms are detected', () => {
  it('a house drawn at 17 degrees with a partition from wall to wall has two rooms', () => {
    const { level, seeds } = rotatedHouse(17, 1750, false);
    expect(roomHoles(level)).toHaveLength(2);
    const a = addWallsZone(level, seeds[0], 'A');
    const b = addWallsZone(a.level, seeds[1], 'B');
    expect(a.zoneId).not.toBeNull();
    expect(b.zoneId).not.toBeNull();
    expect(b.existing).toBe(false);
    // 5900 wide inside; the partition (inner faces 50 either side of y 1750) leaves 1650 and 2150.
    const [za, zb] = b.level.zones.map(z => Math.abs(polygonArea(ws(z).outline)));
    expect(Math.abs(za - 5900 * 1650)).toBeLessThan(20);
    expect(Math.abs(zb - 5900 * 2150)).toBeLessThan(20);
    // The next wall edit keeps both zones.
    const moved = moveNode(b.level, b.level.walls[0].a, rotated({ x: -10, y: 0 }, 17));
    expect(moved.zones.map(z => ws(z).broken)).toEqual([false, false]);
  });

  it('seeded fuzz: rotated houses with a partition always have two rooms', () => {
    let s = 20261201;
    const rnd = (): number => {
      // mulberry32
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const failed: string[] = [];
    for (let i = 0; i < 60; i++) {
      const deg = Math.round(rnd() * 3600) / 10;
      const across = rnd() < 0.5;
      const at = Math.round(500 + rnd() * ((across ? 6000 : 4000) - 1000));
      const { level, seeds } = rotatedHouse(deg, at, across);
      const holes = roomHoles(level);
      const outlines = seeds.map(p => outlineFromHoles(holes, p));
      if (holes.length !== 2 || outlines.some(o => o === null) || outlines[0] === outlines[1]) {
        failed.push(`${deg} deg, ${across ? 'across' : 'along'} at ${at}: ${holes.length} holes`);
      }
    }
    expect(failed).toEqual([]);
  });
});

describe('zones stay in their own room when a wall moves past their seed', () => {
  /** A 3000 x 3000 box (100 mm walls on the axes) split by a partition at x 1500; zones Right (click 1750) then Left. */
  function split() {
    const box = addBox(empty(), { x: 0, y: 0 }, { x: 3000, y: 3000 }, part, 'axis');
    const [top, , bottom] = box.walls.map(w => w.id);
    const p = addWallSegment(box, { kind: 'wall', wallId: top, offset: 1500 }, { kind: 'wall', wallId: bottom, offset: 1500 }, part);
    const right = addWallsZone(p.level, { x: 1750, y: 1500 }, 'Right');
    const left = addWallsZone(right.level, { x: 700, y: 1500 }, 'Left');
    return { level: left.level, partId: p.wallId! };
  }
  const xs = (z: Zone): [number, number] => [Math.min(...ws(z).outline.map(p => p.x)), Math.max(...ws(z).outline.map(p => p.x))];
  const byName = (l: Level, name: string): Zone => l.zones.find(z => z.name === name)!;
  const seedInside = (z: Zone): boolean => {
    const { seed, outline } = ws(z);
    return outlineFromHoles([outline], seed) !== null;
  };

  it('a partition moved 400 mm past the click of the right zone', () => {
    const { level, partId } = split();
    const moved = moveWall(level, partId, { x: 400, y: 0 });
    const right = byName(moved, 'Right'), left = byName(moved, 'Left');
    expect([ws(right).broken, ws(left).broken]).toEqual([false, false]);
    expect(xs(right)).toEqual([1950, 2950]);
    expect(xs(left)).toEqual([50, 1850]);
    expect(seedInside(right) && seedInside(left)).toBe(true);
    // A click in the left room finds Left, not Right.
    const again = addWallsZone(moved, { x: 1000, y: 1500 }, 'X');
    expect(again).toMatchObject({ existing: true, zoneId: left.id });
  });

  it('a partition moved 1100 mm in one drag, past the middle of the right room', () => {
    const { level, partId } = split();
    const moved = moveWall(level, partId, { x: 1100, y: 0 });
    expect(xs(byName(moved, 'Right'))).toEqual([2650, 2950]);
    expect(xs(byName(moved, 'Left'))).toEqual([50, 2550]);
    expect(moved.zones.map(z => ws(z).broken)).toEqual([false, false]);
    expect(moved.zones.every(seedInside)).toBe(true);
  });

  // A drag redetects from the level at its start, so the whole move is one edit.
  for (const order of [['Right', 'Left'], ['Left', 'Right']]) {
    it(`a partition dragged across most of a 6000 mm box in one gesture (${order.join(' then ')})`, () => {
      const box = addBox(empty(), { x: 0, y: 0 }, { x: 6000, y: 3000 }, part, 'axis');
      const [top, , bottom] = box.walls.map(w => w.id);
      const p = addWallSegment(box, { kind: 'wall', wallId: top, offset: 1500 }, { kind: 'wall', wallId: bottom, offset: 4500 }, part);
      let level = p.level;
      for (const name of order) level = addWallsZone(level, { x: name === 'Right' ? 1750 : 700, y: 1500 }, name).level;
      for (const dx of [2500, 3000, 4000]) {
        const moved = moveWall(level, p.wallId!, { x: dx, y: 0 });
        expect(moved.zones.map(z => ws(z).broken)).toEqual([false, false]);
        expect(xs(byName(moved, 'Right'))).toEqual([1550 + dx, 5950]);
        expect(xs(byName(moved, 'Left'))).toEqual([50, 1450 + dx]);
        expect(moved.zones.every(seedInside)).toBe(true);
      }
    });
  }

  it('a closet built around the middle of a zoned room leaves the zone in the room', () => {
    const box = addBox(empty(), { x: 0, y: 0 }, { x: 6000, y: 4000 }, part, 'axis');
    const z = addWallsZone(box, { x: 3000, y: 2000 }, 'Room');
    const closet = addBox(z.level, { x: 2000, y: 1000 }, { x: 4000, y: 3000 }, part, 'axis');
    const room = closet.zones[0];
    expect(ws(room).broken).toBe(false);
    expect(ws(room).outline).toEqual(ws(z.level.zones[0]).outline);
    // The seed left the closet: a click in the closet makes a new zone, a click in the room finds Room.
    expect(outlineFromHoles(roomHoles(closet), ws(room).seed)).toEqual(ws(room).outline);
    expect(addWallsZone(closet, { x: 3000, y: 2000 }, 'Closet')).toMatchObject({ existing: false });
    expect(addWallsZone(closet, { x: 500, y: 500 }, 'X')).toMatchObject({ existing: true, zoneId: z.zoneId });
  });

  it('the far wall moved out grows the room; the zone keeps it', () => {
    const { level } = split();
    const rightWall = level.walls[1].id;
    const moved = moveWall(level, rightWall, { x: 2000, y: 0 });
    expect(xs(byName(moved, 'Right'))).toEqual([1550, 4950]);
    expect(xs(byName(moved, 'Left'))).toEqual([50, 1450]);
  });

  it('an outline that differs from the detected one by float noise only is kept (no change to save)', () => {
    const { level } = split();
    const noisy: Level = {
      ...level,
      zones: level.zones.map(z => (z.shape.kind === 'walls'
        ? { ...z, shape: { ...z.shape, outline: z.shape.outline.map(p => ({ x: p.x + 1e-9, y: p.y - 1e-9 })) } }
        : z)),
    };
    expect(refreshZones(noisy)).toBe(noisy);
  });

  it('an edit that leaves a room alone keeps its zone object, seed included', () => {
    const { level } = split();
    const moved = moveWall(level, level.walls[1].id, { x: 500, y: 0 });
    expect(byName(moved, 'Left')).toBe(byName(level, 'Left'));
    expect(ws(byName(moved, 'Right')).seed).not.toEqual({ x: 1750, y: 1500 }); // re-seeded inside the accepted outline
    expect(seedInside(byName(moved, 'Right'))).toBe(true);
  });
});

describe('wallsUnion fallback', () => {
  it('outlines from the rounded retry keep the zones of a rotated plan as they are', () => {
    const { level, seeds } = rotatedHouse(17, 1750, false);
    const zoned = addWallsZone(addWallsZone(level, seeds[0], 'A').level, seeds[1], 'B').level;
    const spy = vi.spyOn(polygonClipping, 'union').mockImplementationOnce(() => { throw new Error('boom'); });
    try {
      expect(refreshZones(zoned)).toBe(zoned);
    } finally {
      spy.mockRestore();
    }
  });
  it('runs again on rounded rings when the exact union fails', () => {
    const level = rectRoomLevel(3000, 4000, 400);
    const spy = vi.spyOn(polygonClipping, 'union').mockImplementationOnce(() => { throw new Error('boom'); });
    try {
      const u = wallsUnion(level, false);
      expect(spy).toHaveBeenCalledTimes(2);
      expect(u).toHaveLength(1);
      expect(u[0]).toHaveLength(2);
    } finally {
      spy.mockRestore();
    }
  });
  it('returns un-unioned polygons without holes when polygonClipping throws; zones become broken', () => {
    const z = addWallsZone(rectRoomLevel(3000, 4000, 400), { x: 1500, y: 2000 }, 'A');
    const spy = vi.spyOn(polygonClipping, 'union').mockImplementation(() => { throw new Error('boom'); });
    try {
      const u = wallsUnion(z.level, false);
      expect(u).toHaveLength(4);
      expect(u.every(p => p.length === 1)).toBe(true);
      const r = refreshZones(z.level);
      expect(ws(r.zones[0]).broken).toBe(true);
      expect(ws(r.zones[0]).outline).toEqual(ws(z.level.zones[0]).outline);
    } finally {
      spy.mockRestore();
    }
  });
});
