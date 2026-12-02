/**
 * The anatomical claims the bypass walkthrough makes, checked against the BodyParts3D
 * meshes: where the narrowing is, where each end of the graft is joined, and that the
 * graft lies on the heart without passing through anything.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { measured, normalTrunkAndRight } from '../../../regions/thorax/vessels.ts';
import { fieldOf, loadRegion, smallestGap, tubeDepth, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, polylineLength, type Vec3 } from '../../../viewer/geometry/curve.ts';
import { coronaryBypass, graftTraced } from '../procedure.ts';
import {
  AORTIC_JOIN,
  AORTIC_JOIN_NORMAL,
  ARTERY,
  ARTERY_LENGTH,
  CORONARY_JOIN,
  CORONARY_JOIN_ARC,
  NARROWEST_FRACTION,
  NARROWING_ARC,
  NARROWING_HALF_LENGTH,
  NARROWING_POINT,
  arteryArc,
  graft,
  narrowedArtery,
} from '../vessels.ts';

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion();
});

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('the narrowing', () => {
  it('is in the upper part of the right coronary artery, on the front of the heart', () => {
    expect(NARROWING_ARC + NARROWING_HALF_LENGTH).toBeLessThan(ARTERY_LENGTH * 0.4);
    expect(NARROWING_ARC - NARROWING_HALF_LENGTH).toBeGreaterThan(10); // clear of the artery's opening on the aorta
    // In front of the aorta it came from, i.e. on the surface facing the breastbone.
    expect(NARROWING_POINT[1]).toBeLessThan(ARTERY.points[0]![1] - 15);
  });

  it('narrows the artery smoothly over a short length and leaves the rest untouched', () => {
    expect(narrowedArtery(0)).toBe(ARTERY);
    const narrowed = narrowedArtery(1);
    expect(narrowed.points).toBe(ARTERY.points); // the artery does not move
    let tightest = 1;
    narrowed.radii.forEach((radius, i) => {
      const fraction = radius / ARTERY.radii[i]!;
      tightest = Math.min(tightest, fraction);
      if (Math.abs(arteryArc(i) - NARROWING_ARC) >= NARROWING_HALF_LENGTH) expect(fraction).toBe(1);
      else expect(fraction).toBeLessThan(1);
    });
    expect(tightest).toBeCloseTo(NARROWEST_FRACTION, 1);
    // Narrowed, not shut: the picture does not claim a complete blockage.
    expect(Math.min(...narrowed.radii)).toBeGreaterThan(0.4);
  });

  it('is absent in the first step, present from the second, and still there after the bypass', () => {
    const artery = coronaryBypass.vessels.find((vessel) => vessel.key === 'right-coronary')!;
    expect(artery.shape(coronaryBypass.evaluate(0))).toBe(ARTERY);
    for (let step = 1; step < coronaryBypass.steps.length; step++) {
      const line = artery.shape(coronaryBypass.evaluate(step))!;
      const index = Math.round((NARROWING_ARC / ARTERY_LENGTH) * (ARTERY.points.length - 1));
      expect(line.radii[index]! / ARTERY.radii[index]!, `step ${step + 1}`).toBeLessThan(0.45);
    }
  });
});

describe('the graft', () => {
  it('starts inside the ascending aorta and comes out through its front wall, above the heart', () => {
    const aorta = fieldOf(region, 'ascending_aorta');
    expect(aorta(graft.points[0]!)).toBeLessThan(-3);
    expect(Math.abs(aorta(AORTIC_JOIN))).toBeLessThan(1.5); // the stitches are at the aorta's surface
    const axis = closestOnPolyline(measured('ascending_aorta').points, AORTIC_JOIN).point;
    expect(AORTIC_JOIN[1]).toBeLessThan(axis[1] - 8); // on the front
    expect(AORTIC_JOIN_NORMAL[1]).toBeLessThan(0); // and the graft leaves forwards
    expect(fieldOf(region, 'heart')(AORTIC_JOIN)).toBeGreaterThan(3); // above the heart, not on it
    // Above where the coronary artery itself begins.
    expect(AORTIC_JOIN[2]).toBeGreaterThan(ARTERY.points[0]![2] + 15);
  });

  it('ends on the right coronary artery, beyond the narrowing', () => {
    const hit = closestOnPolyline(ARTERY.points, CORONARY_JOIN);
    expect(hit.distance).toBeLessThan(ARTERY.radii[hit.index]! + graft.radii.at(-1)!); // touching the artery
    expect(fieldOf(region, 'ref_right_coronary_trunk')(CORONARY_JOIN)).toBeLessThan(1); // the model body's own artery
    expect(CORONARY_JOIN_ARC).toBeGreaterThan(NARROWING_ARC + NARROWING_HALF_LENGTH + 15);
    // Still on the part of the artery that can be seen from the front (the usual site is further round).
    expect(CORONARY_JOIN_ARC).toBeLessThan(ARTERY_LENGTH * 0.6);
  });

  it('lies on the surface of the heart and passes through nothing', () => {
    const heart = fieldOf(region, 'heart');
    const aorta = fieldOf(region, 'ascending_aorta');
    const outsideAorta = (p: Vec3) => aorta(p) > 0;
    const awayFromJoin = (p: Vec3) => outsideAorta(p) && distance(p, CORONARY_JOIN) > 6;
    expect(smallestGap(graft, heart, awayFromJoin)).toBeGreaterThan(0);
    graft.points.filter(awayFromJoin).forEach((point, i) => expect(heart(point), `sample ${i}`).toBeLessThan(9));
    expect(smallestGap(graft, tubeDepth(normalTrunkAndRight))).toBeGreaterThan(5);
    for (const id of ['superior_vena_cava', 'left_coronary_artery', 'aortic_arch']) {
      expect(smallestGap(graft, fieldOf(region, id)), id).toBeGreaterThan(5);
    }
    // It does not cross the coronary artery or its branches on the way to the join.
    const branches = fieldOf(region, 'right_coronary_branches');
    const trunk = fieldOf(region, 'ref_right_coronary_trunk');
    expect(smallestGap(graft, branches, awayFromJoin)).toBeGreaterThan(0);
    expect(smallestGap(graft, trunk, awayFromJoin)).toBeGreaterThan(0);
  });

  it('is a plausible vein graft: a few millimetres wide, several centimetres long, with gentle bends', () => {
    for (const radius of graft.radii) {
      expect(radius).toBeGreaterThan(1.5);
      expect(radius).toBeLessThan(2.6);
    }
    const length = polylineLength(graft.points);
    expect(length).toBeGreaterThan(50);
    expect(length).toBeLessThan(110);
  });

  it('is traced in from the coronary artery to the aorta, and stays', () => {
    const vessel = coronaryBypass.vessels.find((entry) => entry.key === 'graft')!;
    for (const step of [0, 1, 2]) expect(vessel.shape(coronaryBypass.evaluate(step))).toBeNull();
    const half = vessel.shape(coronaryBypass.evaluate(2.5))!;
    expect(distance(half.points[0]!, CORONARY_JOIN)).toBeLessThan(1e-6);
    expect(fieldOf(region, 'ascending_aorta')(half.points.at(-1)!)).toBeGreaterThan(5); // not yet at the aorta
    for (const step of [3, 4, 5]) {
      const whole = vessel.shape(coronaryBypass.evaluate(step))!;
      expect(distance(whole.points[0]!, CORONARY_JOIN)).toBeLessThan(1e-6);
      expect(distance(whole.points.at(-1)!, graft.points[0]!)).toBeLessThan(0.01);
    }
    for (let motion = 0; motion < 1; motion += 0.02) expect(graftTraced(motion + 0.02)).toBeGreaterThanOrEqual(graftTraced(motion));
  });

  it('is stitched at the coronary end first and at the aorta once it has reached it', () => {
    const [coronary, aortic] = ['coronary-join', 'aortic-join'].map((key) => coronaryBypass.markers.find((marker) => marker.key === key)!);
    expect(distance(coronary!.position, CORONARY_JOIN)).toBeLessThan(1e-6);
    expect(distance(aortic!.position, AORTIC_JOIN)).toBeLessThan(1e-6);
    const halfway = coronaryBypass.evaluate(2.5);
    expect(coronary!.amount(halfway)).toBe(1);
    expect(aortic!.amount(halfway)).toBe(0);
    expect(aortic!.amount(coronaryBypass.evaluate(3))).toBe(1);
  });
});
