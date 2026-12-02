import { describe, expect, it } from 'vitest';
import { closestOnPolyline, type Centerline } from '../geometry/curve.ts';
import { computeFrames } from '../geometry/sweptTube.ts';
import { directionalPush, offsetVessel, radialRemap, radialWarp, withResidual } from './warp.ts';

const params = { clearance: 0.4, reach: 2.6 };
const vessel: Centerline = {
  points: Array.from({ length: 21 }, (_, i) => [i - 10, 0, 0] as [number, number, number]),
  radii: Array.from({ length: 21 }, () => 4),
};

/** A flat sheet of points at height `y`, as xyz-interleaved positions. */
function sheet(y: number): Float32Array {
  const points: number[] = [];
  for (let x = -6; x <= 6; x += 0.5) for (let z = -14; z <= 14; z += 0.5) points.push(x, y, z);
  return new Float32Array(points);
}

describe('radialRemap', () => {
  it('empties the vessel, fades out at its reach and never reverses order', () => {
    expect(radialRemap(0, 4, params)).toBeCloseTo(4.4);
    const reach = 4.4 * 2.6;
    expect(radialRemap(reach, 4, params)).toBeCloseTo(reach);
    expect(radialRemap(reach + 3, 4, params)).toBe(reach + 3);
    let previous = -Infinity;
    for (let d = 0; d <= reach + 1; d += 0.05) {
      const mapped = radialRemap(d, 4, params);
      expect(mapped).toBeGreaterThan(previous);
      expect(mapped).toBeGreaterThanOrEqual(d);
      previous = mapped;
    }
  });
});

describe('radialWarp', () => {
  it('refuses a reach that could fold the surface', () => {
    const rest = sheet(1);
    expect(() => radialWarp(rest, rest.slice(), vessel, { clearance: 0.4, reach: 1.5 })).toThrow();
  });

  it('leaves nothing inside the vessel and does not move distant points', () => {
    const rest = sheet(1.5);
    const out = rest.slice();
    const largest = radialWarp(rest, out, vessel, params);
    expect(largest).toBeGreaterThan(2);
    for (let i = 0; i < out.length; i += 3) {
      const d = closestOnPolyline(vessel.points, [out[i]!, out[i + 1]!, out[i + 2]!]).distance;
      expect(d).toBeGreaterThanOrEqual(4.4 - 1e-4);
      if (Math.abs(rest[i + 2]!) > 12) expect(out[i + 2]).toBe(rest[i + 2]);
    }
  });

  it('keeps a sheet on its own side of the vessel', () => {
    const rest = sheet(1.5);
    const out = rest.slice();
    radialWarp(rest, out, vessel, params);
    for (let i = 0; i < out.length; i += 3) expect(out[i + 1]).toBeGreaterThanOrEqual(rest[i + 1]! - 1e-6);
  });
});

describe('offsetVessel', () => {
  const neighbour: Centerline = { points: [[-20, 9, 0], [20, 9, 0]], radii: [5, 5] };

  it('returns a tube that contains the original vessel and lies further from the neighbour', () => {
    const seen = offsetVessel(vessel, neighbour, 2, 6);
    seen.points.forEach((p, i) => {
      const shift = Math.hypot(p[0] - vessel.points[i]![0], p[1] - vessel.points[i]![1], p[2] - vessel.points[i]![2]);
      expect(seen.radii[i]! - shift).toBeGreaterThanOrEqual(vessel.radii[i]! - 1e-9); // contains the vessel
      expect(p[1]).toBeLessThan(vessel.points[i]![1]); // moved away from the neighbour above it
    });
  });

  it('leaves the vessel alone where the neighbour is far away', () => {
    const far: Centerline = { points: [[-20, 40, 0], [20, 40, 0]], radii: [5, 5] };
    expect(offsetVessel(vessel, far, 2, 6)).toEqual(vessel);
  });
});

describe('directionalPush', () => {
  const axis: Centerline = { points: [[0, 0, -30], [0, 0, 30]], radii: [5, 5] };
  // A tube of radius 5 along z, crossed broadside by a vessel 3 units in front of its near wall.
  const crossing: Centerline = {
    points: Array.from({ length: 21 }, (_, i) => [i - 10, -6, 0] as [number, number, number]),
    radii: Array.from({ length: 21 }, () => 3),
  };
  const ring: number[] = [];
  for (let z = -12; z <= 12; z += 1) {
    for (let a = 0; a < 24; a++) ring.push(5 * Math.cos((a / 24) * 2 * Math.PI), 5 * Math.sin((a / 24) * 2 * Math.PI), z);
  }
  const rest = new Float32Array(ring);
  const push = { direction: [0, 1, 0] as [number, number, number], axis, clearance: 0.4, spread: 1.9, follow: 0.55 };

  it('moves the tube only along the given direction and clears the vessel', () => {
    const out = rest.slice();
    const largest = directionalPush(rest, out, crossing, push);
    expect(largest).toBeGreaterThan(1);
    for (let i = 0; i < out.length; i += 3) {
      expect(out[i]).toBe(rest[i]);
      expect(out[i + 2]).toBe(rest[i + 2]);
      expect(out[i + 1]).toBeGreaterThanOrEqual(rest[i + 1]!);
      expect(closestOnPolyline(crossing.points, [out[i]!, out[i + 1]!, out[i + 2]!]).distance).toBeGreaterThanOrEqual(3);
    }
  });

  it('flattens rather than only shifts: the far wall moves less than the near wall', () => {
    const out = rest.slice();
    directionalPush(rest, out, crossing, push);
    const moveAt = (angle: number) => out[angle * 3 + 12 * 24 * 3 + 1]! - rest[angle * 3 + 12 * 24 * 3 + 1]!;
    expect(moveAt(18)).toBeGreaterThan(moveAt(6)); // index 18 = near wall (y = −5), 6 = far wall (y = +5)
    expect(moveAt(6)).toBeGreaterThan(0);
  });
});

describe('withResidual', () => {
  it('keeps the larger of the live push and a fraction of the remembered one', () => {
    const rest = new Float32Array([0, 0, 0, 0, 0, 0]);
    const live = new Float32Array([0, 1, 0, 0, 0, 0]);
    const remembered = new Float32Array([0, 2, 0, 0, 4, 0]);
    const out = new Float32Array(6);
    withResidual(rest, live, remembered, 0.4, out);
    expect(Array.from(out)).toEqual([0, 1, 0, 0, expect.closeTo(1.6), 0]);
  });
});

describe('computeFrames', () => {
  it('gives unit, perpendicular frames that do not flip along an S-bend', () => {
    const points = Array.from({ length: 60 }, (_, i) => {
      const t = i / 59;
      return [Math.sin(t * 6) * 10, t * 40, Math.cos(t * 5) * 8] as [number, number, number];
    });
    const { tangents, normals } = computeFrames(points);
    normals.forEach((n, i) => {
      expect(Math.hypot(n[0], n[1], n[2])).toBeCloseTo(1, 5);
      expect(Math.abs(n[0] * tangents[i]![0] + n[1] * tangents[i]![1] + n[2] * tangents[i]![2])).toBeLessThan(1e-3);
      if (i > 0) {
        const previous = normals[i - 1]!;
        expect(n[0] * previous[0] + n[1] * previous[1] + n[2] * previous[2]).toBeGreaterThan(0.8);
      }
    });
  });
});
