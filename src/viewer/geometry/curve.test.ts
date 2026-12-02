import { describe, expect, it } from 'vitest';
import { closestOnPolyline, PolylineLookup, type MutVec3 } from './curve.ts';

/** Repeatable pseudo-random numbers in [0, 1). */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe('PolylineLookup', () => {
  const next = random(7);
  // A wandering curve with uneven spacing, one repeated point and a sharp turn back on itself.
  const points: MutVec3[] = [];
  for (let i = 0; i < 65; i++) {
    const t = i / 64;
    points.push([Math.sin(t * 7) * 20 + next(), t * 60 + next() * 3, Math.cos(t * 5) * 15 + next()]);
  }
  points.splice(20, 0, [...points[20]!] as MutVec3);
  points.push([...points[40]!] as MutVec3);
  const lookup = new PolylineLookup(points);
  const queries = Array.from({ length: 4000 }, () => [next() * 90 - 45, next() * 100 - 20, next() * 80 - 40] as const);

  it('finds the same closest point as closestOnPolyline', () => {
    for (const [x, y, z] of queries) {
      const expected = closestOnPolyline(points, [x, y, z]);
      expect(lookup.query(x, y, z)).toBe(true);
      expect(lookup.distance).toBe(expected.distance);
      expect(lookup.index).toBe(expected.index);
      expect(lookup.t).toBe(expected.t);
      expect([lookup.x, lookup.y, lookup.z]).toEqual(expected.point);
    }
  });

  it('reports nothing at or beyond the given distance, and the same point within it', () => {
    let inside = 0;
    for (const [x, y, z] of queries) {
      const expected = closestOnPolyline(points, [x, y, z]);
      const found = lookup.query(x, y, z, 12);
      expect(found).toBe(expected.distance < 12);
      if (!found) continue;
      inside++;
      expect(lookup.distance).toBe(expected.distance);
      expect(lookup.index).toBe(expected.index);
    }
    expect(inside).toBeGreaterThan(200);
    expect(inside).toBeLessThan(queries.length - 200);
  });

  it('handles a polyline of a single segment', () => {
    const single = new PolylineLookup([[0, 0, 0], [10, 0, 0]]);
    expect(single.query(4, 3, 0)).toBe(true);
    expect([single.index, single.t, single.distance]).toEqual([0, 0.4, 3]);
  });
});
