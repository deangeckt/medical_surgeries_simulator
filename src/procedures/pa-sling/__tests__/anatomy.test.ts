/**
 * The anatomical claims the model makes, checked against the BodyParts3D meshes.
 * If one of these fails, the picture on the site no longer matches the published
 * description of a pulmonary artery sling or of its repair.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import landmarks from '../../../regions/thorax/landmarks.generated.json';
import { loadRegion, millimetreField, smallestGap, warped, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, minBendRadius, type Vec3 } from '../../../viewer/geometry/curve.ts';
import { REPAIRED_CENTERLINE, REPAIRED_LENGTH_MM, SLING_CENTERLINE, SLING_LENGTH_MM } from '../motion.ts';
import { normalLeft, paSling, REPAIR_JOIN_SITE, SLING_ORIGIN_SITE, trunkAndRight } from '../procedure.ts';

const tube = (name: keyof typeof landmarks.tubes) => landmarks.tubes[name].points as unknown as Vec3[];
const trachea = tube('trachea');
const esophagus = tube('esophagus');
const rightBronchus = tube('right_main_bronchus');
/** The lowest measured cross-section of the trachea sits just above the carina. */
const CARINA_UP = trachea[trachea.length - 1]![2] - 8;
const sling = SLING_CENTERLINE;
const repaired = REPAIRED_CENTERLINE;

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion();
});

describe('the sling', () => {
  it('starts from the right pulmonary artery, to the right of the trachea', () => {
    const origin = sling.points[sling.points.length - 1]!;
    const onRight = closestOnPolyline(trunkAndRight.points, origin);
    expect(onRight.distance).toBeLessThan(trunkAndRight.radii[onRight.index]!); // inside the right artery
    expect(onRight.index / (trunkAndRight.points.length - 1)).toBeGreaterThan(0.45); // beyond the trunk
    expect(origin[0]).toBeLessThan(trachea[trachea.length - 1]![0] - 9); // right of the tracheal wall
  });

  it('leaves the back of the right pulmonary artery', () => {
    expect(SLING_ORIGIN_SITE.normal[1]).toBeGreaterThan(0); // posterior component
    expect(SLING_ORIGIN_SITE.normal[2]).toBeGreaterThan(0); // and upwards, towards the bronchus it hooks over
  });

  it('hooks over the right main bronchus', () => {
    const above = sling.points.filter((p) => p[0] < -13 && p[0] > -24 && p[1] > -90);
    expect(above.length).toBeGreaterThan(0);
    for (const p of above) {
      const bronchus = closestOnPolyline(rightBronchus, p);
      expect(p[2]).toBeGreaterThan(bronchus.point[2]);
    }
  });

  it('crosses the midline behind the trachea, in front of the esophagus, just above the carina', () => {
    const crossing = sling.points.reduce((best, p) => (Math.abs(p[0]) < Math.abs(best[0]) ? p : best));
    const tracheaAxis = closestOnPolyline(trachea, crossing).point;
    const esophagusAxis = closestOnPolyline(esophagus, crossing).point;
    expect(crossing[1]).toBeGreaterThan(tracheaAxis[1] + 5); // behind the middle of the trachea
    expect(crossing[1]).toBeLessThan(esophagusAxis[1]); // in front of the middle of the esophagus
    expect(crossing[2]).toBeGreaterThan(CARINA_UP);
    expect(crossing[2]).toBeLessThan(CARINA_UP + 15);
  });

  it('ends in the left lung hilum at the same place as a normal left pulmonary artery', () => {
    expect(sling.points[0]).toEqual(normalLeft.points[0]);
    expect(sling.points[0]![0]).toBeGreaterThan(50);
  });

  it('threads between its neighbours: its centerline is inside none of them', () => {
    for (const id of [...paSling.warp!.radial.map((entry) => entry.structure), 'ascending_aorta', 'superior_vena_cava', 'heart']) {
      const mesh = region.get(id)!;
      const field = millimetreField(mesh.positions, mesh.indices);
      // Beyond 42 mm left the artery is inside the lung hilum, where vessels and airways interleave.
      const inside = sling.points.filter((p) => p[0] < 42 && field(p) < 0);
      expect(inside, `centerline inside ${id}`).toHaveLength(0);
    }
  });

  it('is given room by the warp: no neighbour is left overlapping it', () => {
    for (const id of [...paSling.warp!.radial.map((entry) => entry.structure), 'esophagus']) {
      const mesh = region.get(id)!;
      const field = millimetreField(warped(mesh, paSling.warp!, sling), mesh.indices);
      const gap = smallestGap(sling, field, (p) => p[0] < 42);
      expect(gap, `${id} overlaps the sling artery by ${(-gap).toFixed(2)} mm`).toBeGreaterThan(-0.35);
    }
  });

  it('does not touch the structures that are not moved', () => {
    for (const id of ['ascending_aorta', 'superior_vena_cava', 'heart']) {
      const mesh = region.get(id)!;
      const gap = smallestGap(sling, millimetreField(mesh.positions, mesh.indices));
      expect(gap, id).toBeGreaterThan(0);
    }
  });
});

describe('the repair', () => {
  it('joins the left wall of the pulmonary trunk', () => {
    const end = repaired.points[repaired.points.length - 1]!;
    const onTrunk = closestOnPolyline(trunkAndRight.points, end);
    expect(onTrunk.distance).toBeLessThan(trunkAndRight.radii[onTrunk.index]!);
    expect(onTrunk.index / (trunkAndRight.points.length - 1)).toBeLessThan(0.3); // on the trunk, not the right branch
    expect(REPAIR_JOIN_SITE.normal[0]).toBeGreaterThan(0.5); // facing the patient's left
  });

  it('never passes behind the airway: it stays to the left and in front, like a normal artery', () => {
    for (const p of repaired.points) {
      expect(p[0]).toBeGreaterThan(20); // never near the midline
      const axis = closestOnPolyline(trachea, p).point;
      if (p[0] < 44) expect(p[1]).toBeLessThan(axis[1]); // in front of the airway once clear of the hilum
    }
  });

  it('follows the normal artery closely', () => {
    const furthest = Math.max(...repaired.points.map((p) => closestOnPolyline(normalLeft.points, p).distance));
    expect(furthest).toBeLessThan(16);
  });

  it('is not kinked', () => {
    const widest = Math.max(...repaired.radii);
    expect(minBendRadius(repaired.points)).toBeGreaterThan(1.4 * widest);
  });

  it('keeps a share of the artery within the range surgeons report (42–71 %, Recco 2026)', () => {
    const kept = REPAIRED_LENGTH_MM / SLING_LENGTH_MM;
    expect(kept).toBeGreaterThan(0.42);
    expect(kept).toBeLessThan(0.71);
  });

  it('clears every neighbour outside the hilum', () => {
    for (const id of ['trachea', 'right_main_bronchus', 'aortic_arch', 'descending_aorta', 'ascending_aorta', 'esophagus']) {
      const mesh = region.get(id)!;
      const gap = smallestGap(repaired, millimetreField(mesh.positions, mesh.indices), (p) => p[0] < 44);
      expect(gap, id).toBeGreaterThan(0);
    }
  });
});
