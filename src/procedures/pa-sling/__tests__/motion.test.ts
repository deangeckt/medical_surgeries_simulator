/**
 * Physical plausibility of the animated artery: it is anchored, it never stretches, and it
 * never passes through anything on its way from behind the trachea to its new connection.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadRegion, millimetreField, smallestGap, warped, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, distance, polylineLength } from '../../../viewer/geometry/curve.ts';
import {
  FREE_LENGTH_MM,
  LPA_RINGS,
  MOTION_END,
  PRESENT_UNTIL,
  REPAIRED_LENGTH_MM,
  SLING_LENGTH_MM,
  lpaShape,
} from '../motion.ts';
import { paSling, trunkAndRight } from '../procedure.ts';

const frames = Array.from({ length: 61 }, (_, i) => (i / 60) * MOTION_END);
const shapes = frames.map((m) => ({ m, line: lpaShape(m) }));

describe('the moving artery', () => {
  it('always has the same number of well-defined points', () => {
    for (const { line } of shapes) {
      expect(line.points).toHaveLength(LPA_RINGS);
      expect(line.points.flat().every(Number.isFinite)).toBe(true);
      expect(line.radii.every((r) => r > 2 && r < 9)).toBe(true);
    }
  });

  it('stays anchored in the left lung hilum', () => {
    const anchor = shapes[0]!.line.points[0]!;
    for (const { line } of shapes) expect(distance(line.points[0]!, anchor)).toBeLessThan(0.01);
  });

  it('never gets longer', () => {
    let previous = Infinity;
    for (const { m, line } of shapes) {
      const length = polylineLength(line.points);
      expect(length, `at m = ${m.toFixed(2)}`).toBeLessThan(previous + 0.4);
      previous = length;
    }
  });

  it('keeps its length while it is withdrawn and brought forward', () => {
    for (const { m, line } of shapes) {
      if (m < 1 || m > 2 + PRESENT_UNTIL - 0.01) continue;
      expect(Math.abs(polylineLength(line.points) - FREE_LENGTH_MM), `at m = ${m.toFixed(2)}`).toBeLessThan(0.6);
    }
  });

  it('starts as the sling and ends as the repaired artery', () => {
    expect(polylineLength(lpaShape(0).points)).toBeCloseTo(SLING_LENGTH_MM, 0);
    expect(polylineLength(lpaShape(MOTION_END).points)).toBeCloseTo(REPAIRED_LENGTH_MM, 0);
  });

  it('moves smoothly: no point jumps between neighbouring instants', () => {
    // 1/100 of a phase is about 1/20 s on screen; the fastest part is the free end swinging forward.
    let previous = lpaShape(0).points;
    for (let m = 0.01; m <= MOTION_END + 1e-9; m += 0.01) {
      const current = lpaShape(m).points;
      const jump = Math.max(...previous.map((p, k) => distance(p, current[k]!)));
      expect(jump, `just before m = ${m.toFixed(2)}`).toBeLessThan(20);
      previous = current;
    }
  });
});

describe('the moving artery and its neighbours', () => {
  let region: Map<string, RegionMesh>;
  beforeAll(async () => {
    region = await loadRegion();
  });
  /** Inside the hilum (far left) vessels and airways interleave; the check covers the mediastinum. */
  const mediastinal = (p: readonly [number, number, number]) => p[0] < 42;
  const sampled = shapes.filter((_, i) => i % 3 === 0);

  it('never passes through a structure that the model pushes aside', { timeout: 120_000 }, () => {
    for (const id of [...paSling.warp!.radial.map((entry) => entry.structure), 'esophagus']) {
      const mesh = region.get(id)!;
      for (const { m, line } of sampled) {
        const field = millimetreField(warped(mesh, paSling.warp!, line), mesh.indices);
        const gap = smallestGap(line, field, mediastinal);
        expect(gap, `${id} at m = ${m.toFixed(2)}: overlap ${(-gap).toFixed(2)} mm`).toBeGreaterThan(-0.35);
      }
    }
  });

  it('never passes through a structure that stays put', () => {
    for (const id of ['ascending_aorta', 'superior_vena_cava', 'heart']) {
      const mesh = region.get(id)!;
      const field = millimetreField(mesh.positions, mesh.indices);
      for (const { m, line } of sampled) {
        expect(smallestGap(line, field), `${id} at m = ${m.toFixed(2)}`).toBeGreaterThan(0);
      }
    }
  });

  it('touches the trunk and right artery only where it is attached to them', () => {
    for (const { m, line } of shapes) {
      // Attached at its origin until it has sprung back (m < 1), and at the join at the end.
      if (m < 1.2 || m > 2.75) continue;
      let gap = Infinity;
      line.points.forEach((p, i) => {
        const hit = closestOnPolyline(trunkAndRight.points, p);
        gap = Math.min(gap, hit.distance - trunkAndRight.radii[hit.index]! - line.radii[i]!);
      });
      expect(gap, `at m = ${m.toFixed(2)}`).toBeGreaterThan(0);
    }
  });
});
