/**
 * The claims the coarctation walkthrough makes, checked against the model body and
 * against simple bookkeeping: the narrowing is where the sources put it, exactly the
 * section between the cuts is removed, and the two ends meet without the aorta leaving
 * its own path.
 * Lengths are millimetres; coordinates anatomical [left, posterior, up].
 */
import { describe, expect, it } from 'vitest';
import { LEFT_SUBCLAVIAN_ORIGIN, measured } from '../../../regions/thorax/vessels.ts';
import { closestOnPolyline, polylineLength, type Centerline } from '../../../viewer/geometry/curve.ts';
import {
  AORTA,
  AORTA_LENGTH,
  CUT_LOWER,
  CUT_UPPER,
  JOIN_ARC,
  JOIN_RADIUS,
  NARROWEST_ARC,
  NARROWEST_FRACTION,
  REMOVED_LENGTH,
  SUBCLAVIAN_ARC,
  lowerAorta,
  normalRadiusAt,
  placeAt,
  radiusAt,
  removedOpacity,
  removedSection,
  upperAorta,
} from '../motion.ts';
import { coarctation } from '../procedure.ts';

const gap = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const onPath = (line: Centerline) => Math.max(...line.points.map((point) => closestOnPolyline(AORTA.points, point).distance));

describe('the narrowing', () => {
  it('lies just beyond the left subclavian artery, the last branch of the arch', () => {
    const subclavianRadius = measured('left_subclavian_artery').radii[0]!;
    expect(gap(placeAt(SUBCLAVIAN_ARC), LEFT_SUBCLAVIAN_ORIGIN)).toBeLessThan(15); // the branch really leaves the aorta here
    expect(CUT_UPPER - SUBCLAVIAN_ARC).toBeGreaterThan(subclavianRadius + 2); // the branch itself is not cut
    expect(NARROWEST_ARC - SUBCLAVIAN_ARC).toBeLessThan(25);
    // It is at the end of the arch, where the aorta turns downwards: not yet in the straight descending part.
    expect(placeAt(NARROWEST_ARC)[2]).toBeGreaterThan(1288);
    expect(placeAt(NARROWEST_ARC)[1]).toBeGreaterThan(LEFT_SUBCLAVIAN_ORIGIN[1]); // further back than the branch
  });

  it('is a short stretch, narrowest in the middle, with normal aorta at both cuts', () => {
    expect(REMOVED_LENGTH).toBeGreaterThan(8);
    expect(REMOVED_LENGTH).toBeLessThan(25);
    expect(radiusAt(NARROWEST_ARC, 1)).toBeCloseTo(NARROWEST_FRACTION * normalRadiusAt(NARROWEST_ARC), 6);
    for (const cut of [CUT_UPPER, CUT_LOWER]) expect(radiusAt(cut, 1)).toBeCloseTo(normalRadiusAt(cut), 6);
    // Nothing outside the removed section is narrowed.
    for (const arc of [0, CUT_UPPER - 5, CUT_LOWER + 5, AORTA_LENGTH]) expect(radiusAt(arc, 1)).toBe(normalRadiusAt(arc));
    // No lumen is drawn closed.
    expect(radiusAt(NARROWEST_ARC, 1)).toBeGreaterThan(3);
  });

  it('is absent in the first step and fully drawn from the second', () => {
    const between = coarctation.vessels.find((vessel) => vessel.key === 'aorta-between')!;
    const narrow = coarctation.vessels.find((vessel) => vessel.key === 'narrow-section')!;
    const start = coarctation.evaluate(0);
    expect(narrow.shape(start)).toBeNull();
    const plain = between.shape(start)!;
    plain.radii.forEach((radius, i) => {
      const arc = CUT_UPPER + (i / (plain.radii.length - 1)) * REMOVED_LENGTH;
      expect(radius).toBeCloseTo(normalRadiusAt(arc), 6);
    });
    const shown = narrow.shape(coarctation.evaluate(1))!;
    expect(between.shape(coarctation.evaluate(1))).toBeNull();
    expect(Math.min(...shown.radii)).toBeCloseTo(NARROWEST_FRACTION * normalRadiusAt(NARROWEST_ARC), 1);
    let previous = 0;
    for (let u = 0; u <= 1; u += 0.02) {
      const amount = coarctation.evaluate(u).extra.narrow!;
      expect(amount).toBeGreaterThanOrEqual(previous);
      previous = amount;
    }
  });
});

describe('before the cuts', () => {
  it('the three pieces make one unbroken aorta along the model body’s own', () => {
    const upper = upperAorta(1);
    const lower = lowerAorta(1);
    const middle = removedSection(1, 1);
    expect(gap(upper.points.at(-1)!, middle.points[0]!)).toBeLessThan(1e-6);
    expect(gap(middle.points.at(-1)!, lower.points.at(-1)!)).toBeLessThan(1e-6);
    expect(upper.radii.at(-1)!).toBeCloseTo(middle.radii[0]!, 6);
    expect(lower.radii.at(-1)!).toBeCloseTo(middle.radii.at(-1)!, 6);
    expect(polylineLength(upper.points) + polylineLength(middle.points) + polylineLength(lower.points)).toBeCloseTo(AORTA_LENGTH, 0);
    for (const piece of [upper, lower, middle]) expect(onPath(piece)).toBeLessThan(0.05);
  });
});

describe('the repair', () => {
  it('lifts out exactly the section between the cuts, and nothing else moves while it does', () => {
    const before = [upperAorta(1), lowerAorta(1)];
    const during = [upperAorta(2), lowerAorta(2)];
    before.forEach((piece, i) => piece.points.forEach((point, j) => expect(gap(point, during[i]!.points[j]!)).toBeLessThan(1e-9)));
    const lifted = removedSection(2, 1);
    for (const point of lifted.points) expect(closestOnPolyline(AORTA.points, point).distance).toBeGreaterThan(20);
    expect(polylineLength(lifted.points)).toBeCloseTo(REMOVED_LENGTH, 1);
    expect(removedOpacity(1)).toBe(1);
    expect(removedOpacity(2)).toBe(0);
    // The gap left behind is as long as what was taken out.
    expect(polylineLength([during[0]!.points.at(-1)!, during[1]!.points.at(-1)!])).toBeGreaterThan(REMOVED_LENGTH * 0.85);
  });

  it('brings the two ends together on the aorta’s own path, the lower end moving further', () => {
    let previousGap = Infinity;
    for (let motion = 2; motion <= 3.0001; motion += 0.05) {
      const upper = upperAorta(motion);
      const lower = lowerAorta(motion);
      const between = gap(upper.points.at(-1)!, lower.points.at(-1)!);
      expect(between).toBeLessThanOrEqual(previousGap + 1e-9);
      previousGap = between;
      expect(onPath(upper)).toBeLessThan(0.05);
      expect(onPath(lower)).toBeLessThan(0.05);
    }
    const upper = upperAorta(3);
    const lower = lowerAorta(3);
    expect(gap(upper.points.at(-1)!, lower.points.at(-1)!)).toBeLessThan(1e-6);
    expect(gap(upper.points.at(-1)!, placeAt(JOIN_ARC))).toBeLessThan(1e-6);
    expect(JOIN_ARC - CUT_UPPER).toBeLessThan(CUT_LOWER - JOIN_ARC);
    // Neither far end has moved: the aorta is still attached to the heart and still reaches the diaphragm.
    expect(gap(upper.points[0]!, placeAt(0))).toBeLessThan(1e-9);
    expect(gap(lower.points[0]!, placeAt(AORTA_LENGTH))).toBeLessThan(1e-9);
  });

  it('stretches each piece only slightly and joins them at one width', () => {
    const stretch = (piece: Centerline, original: number) => polylineLength(piece.points) / original - 1;
    expect(stretch(upperAorta(3), CUT_UPPER)).toBeLessThan(0.08);
    expect(stretch(lowerAorta(3), AORTA_LENGTH - CUT_LOWER)).toBeLessThan(0.1);
    expect(upperAorta(3).radii.at(-1)!).toBeCloseTo(JOIN_RADIUS, 6);
    expect(lowerAorta(3).radii.at(-1)!).toBeCloseTo(JOIN_RADIUS, 6);
    // The join is as wide as normal aorta on either side of where the narrowing was.
    expect(JOIN_RADIUS).toBeGreaterThan(Math.min(normalRadiusAt(CUT_UPPER), normalRadiusAt(CUT_LOWER)) - 1e-9);
  });

  it('marks the join with stitches only once the ends have met, where they meet', () => {
    const sutures = coarctation.markers.find((marker) => marker.kind === 'suture-ring')!;
    expect(gap(sutures.position, placeAt(JOIN_ARC))).toBeLessThan(1e-6);
    for (const step of [0, 1, 2, 3]) expect(sutures.amount(coarctation.evaluate(step))).toBe(0);
    for (const step of [4, 5]) expect(sutures.amount(coarctation.evaluate(step))).toBe(1);
    expect(sutures.radiusMm).toBeGreaterThan(JOIN_RADIUS);
    expect(sutures.radiusMm).toBeLessThan(JOIN_RADIUS * 1.1);
  });

  it('leaves no narrowing in the finished aorta', () => {
    const end = coarctation.evaluate(coarctation.steps.length - 1);
    for (const key of ['aorta-upper', 'aorta-lower']) {
      const line = coarctation.vessels.find((vessel) => vessel.key === key)!.shape(end)!;
      expect(Math.min(...line.radii)).toBeGreaterThan(8);
    }
    expect(coarctation.vessels.find((vessel) => vessel.key === 'narrow-section')!.shape(end)).toBeNull();
    expect(coarctation.vessels.find((vessel) => vessel.key === 'aorta-between')!.shape(end)).toBeNull();
  });
});
