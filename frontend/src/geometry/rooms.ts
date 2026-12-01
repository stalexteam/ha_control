/** Outline detection for walls zones: the closed loops (holes) of the wall union. */
import type { Level, Pt } from '../model/types';
import { dist, dot, perpLeft, pointInPolygon, polygonArea, sub } from './vec';
import { wallFrame, wallsUnion } from './walls';

/** All holes of the wall union (no opening cut-outs), i.e. enclosed empty regions. */
export function roomHoles(level: Level): Pt[][] {
  const holes: Pt[][] = [];
  for (const poly of wallsUnion(level, false)) for (const r of poly.slice(1)) holes.push(r);
  return holes;
}

/** The smallest hole containing the seed, or null. */
export function outlineFromHoles(holes: Pt[][], seed: Pt): Pt[] | null {
  let best: Pt[] | null = null;
  let bestArea = Infinity;
  for (const h of holes) {
    if (!pointInPolygon(seed, h)) continue;
    const a = Math.abs(polygonArea(h));
    if (a < bestArea) { best = h; bestArea = a; }
  }
  return best;
}

const TOL = 1e-3;

const perimeter = (r: Pt[]): number => r.reduce((s, p, i) => s + dist(p, r[(i + 1) % r.length]), 0);

/**
 * Same ring regardless of start vertex / direction: every vertex within 1e-3 mm of one of the other's, and areas that
 * differ by no more than such vertex shifts can make (the rounded union retry moves vertices by up to 5e-4 mm).
 */
export function sameOutline(a: Pt[], b: Pt[]): boolean {
  if (a.length !== b.length) return false;
  if (Math.abs(Math.abs(polygonArea(a)) - Math.abs(polygonArea(b))) > 2 * TOL * perimeter(a)) return false;
  return a.every(p => b.some(q => Math.abs(p.x - q.x) <= TOL && Math.abs(p.y - q.y) <= TOL));
}

/** An outline edge within this distance (mm) of a wall face line, at both ends, runs along that face. */
const FACE_TOL = 0.5;

/**
 * The wall faces an outline runs along, as `<wallId>:<side>` keys: an edge counts for a face when both its ends lie
 * within FACE_TOL of the face line and it shares more than FACE_TOL of its length with the wall's axis span.
 */
export function outlineFaces(level: Level, ring: Pt[]): Set<string> {
  const out = new Set<string>();
  for (const w of level.walls) {
    const f = wallFrame(level, w);
    if (f.len < 1e-9) continue;
    const L = perpLeft(f.dir);
    for (let i = 0; i < ring.length; i++) {
      const p = sub(ring[i], f.a), q = sub(ring[(i + 1) % ring.length], f.a);
      const sp = dot(p, L), sq = dot(q, L);
      const tp = dot(p, f.dir), tq = dot(q, f.dir);
      if (Math.min(f.len, Math.max(tp, tq)) - Math.max(0, Math.min(tp, tq)) <= FACE_TOL) continue;
      if (Math.abs(sp - f.leftOff) <= FACE_TOL && Math.abs(sq - f.leftOff) <= FACE_TOL) out.add(`${w.id}:left`);
      if (Math.abs(sp + f.rightOff) <= FACE_TOL && Math.abs(sq + f.rightOff) <= FACE_TOL) out.add(`${w.id}:right`);
    }
  }
  return out;
}
