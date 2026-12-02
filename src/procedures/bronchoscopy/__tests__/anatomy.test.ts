/**
 * Bronchoscopy: what the steps say about where the bronchoscope is, checked against the
 * model body's airways.  (That the routes stay inside the airways is checked with the
 * routes themselves, in regions/thorax/vessels.test.ts.)
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { ABOVE_THE_CARINA, BRONCHOSCOPE_RADIUS_MM } from '../../../regions/thorax/routes.ts';
import { measured } from '../../../regions/thorax/vessels.ts';
import { fieldOf, loadRegion, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, polylineLength, type Vec3 } from '../../../viewer/geometry/curve.ts';
import { ABOUT_TRUST } from '../content.en.ts';
import { LEFT_ROUTE, RIGHT_ROUTE, STEPS, TURN, bronchoscopeAt, bronchoscopy } from '../procedure.ts';

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion();
});
const tipAt = (motion: number): Vec3 => bronchoscopeAt(motion)!.points.at(-1)!;
const between = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('where the bronchoscope is at each step', () => {
  it('is not there at the start or at the end', () => {
    expect(bronchoscopeAt(STEPS[0]!.motion)).toBeNull();
    expect(bronchoscopeAt(STEPS.at(-1)!.motion)).toBeNull();
  });

  it('always enters at the top of the windpipe, the end nearest the voice box', () => {
    const trachea = measured('trachea');
    const top = trachea.points.reduce((best, p) => (p[2] > best[2] ? p : best));
    for (const motion of [1, 2, 3, 3.5, 4]) expect(between(bronchoscopeAt(motion)!.points[0]!, top)).toBeLessThan(1);
  });

  it('“in the upper part of the windpipe”: the tip is inside the windpipe, in its upper half', () => {
    const tip = tipAt(STEPS[1]!.motion);
    const heights = measured('trachea').points.map((p) => p[2]);
    expect(fieldOf(region, 'trachea')(tip)).toBeLessThan(-BRONCHOSCOPE_RADIUS_MM);
    expect(tip[2]).toBeGreaterThan((Math.min(...heights) + Math.max(...heights)) / 2);
  });

  it('“the carina”: the tip stops in the windpipe just above where the two main bronchi begin', () => {
    const tip = tipAt(STEPS[2]!.motion);
    expect(between(tip, ABOVE_THE_CARINA)).toBeLessThan(1);
    expect(fieldOf(region, 'trachea')(tip)).toBeLessThan(-BRONCHOSCOPE_RADIUS_MM);
    // Both main bronchi begin within two centimetres below it, one on each side.
    const right = measured('right_main_bronchus').points[0]!;
    const left = measured('left_main_bronchus').points[0]!;
    for (const start of [right, left]) {
      expect(between(tip, start)).toBeLessThan(22);
      expect(start[2]).toBeLessThan(tip[2]);
    }
    expect(right[0]).toBeLessThan(tip[0]);
    expect(left[0]).toBeGreaterThan(tip[0]);
  });

  it('“the bronchus of the right lower lobe”: the tip is in the right bronchus, below the branch to the upper lobe', () => {
    const tip = tipAt(STEPS[3]!.motion);
    expect(fieldOf(region, 'right_bronchus_trunk')(tip)).toBeLessThan(-BRONCHOSCOPE_RADIUS_MM);
    const upperLobeBranch = region.get('right_upper_lobe_bronchus')!;
    let lowest = Infinity; // viewer space: +y is up, in metres from the model's origin
    for (let i = 1; i < upperLobeBranch.positions.length; i += 3) lowest = Math.min(lowest, upperLobeBranch.positions[i]!);
    expect((tip[2] - 1260) / 1000).toBeLessThan(lowest - 0.04);
    // …and the airways of the lower lobe begin within a centimetre or two of it.
    expect(fieldOf(region, 'right_lower_lobes_airways')(tip)).toBeLessThan(15);
  });

  it('is drawn back to above the carina before it is turned, with no jump in the picture', () => {
    const before = bronchoscopeAt(TURN)!;
    const after = bronchoscopeAt(TURN + 1e-6)!;
    expect(between(before.points.at(-1)!, after.points.at(-1)!)).toBeLessThan(0.05);
    expect(before.points.at(-1)![2]).toBeGreaterThan(ABOVE_THE_CARINA[2]);
    before.points.forEach((point, i) => expect(between(point, after.points[i]!)).toBeLessThan(0.05));
  });

  it('“the other main bronchus”: the tip ends inside the left main bronchus', () => {
    const tip = tipAt(STEPS[4]!.motion);
    expect(fieldOf(region, 'left_main_bronchus')(tip)).toBeLessThan(-BRONCHOSCOPE_RADIUS_MM);
    expect(tip[0]).toBeGreaterThan(30);
  });

  it('moves smoothly: the tip never jumps as the walkthrough plays', () => {
    let previous: Vec3 | null = null;
    for (let u = 0; u <= STEPS.length - 1; u += 0.01) {
      const line = bronchoscopeAt(bronchoscopy.evaluate(u).motion);
      const tip = line ? line.points.at(-1)! : null;
      if (tip && previous) expect(between(tip, previous), `at ${u.toFixed(2)}`).toBeLessThan(6);
      previous = tip;
    }
  });
});

describe('the two main bronchi', () => {
  it('“runs further before it first divides”: no branch leaves the left as early as the upper lobe’s leaves the right', () => {
    const firstBranch = (name: 'right_main_bronchus' | 'left_main_bronchus', branches: string) => {
      const line = measured(name);
      const field = fieldOf(region, branches);
      const index = line.points.findIndex((point, i) => field(point) < line.radii[i]! + 2);
      const upTo = index === -1 ? line.points : line.points.slice(0, index + 1);
      return polylineLength(upTo);
    };
    const right = firstBranch('right_main_bronchus', 'right_upper_lobe_bronchus');
    const left = firstBranch('left_main_bronchus', 'left_lung_airways');
    expect(right).toBeLessThan(30);
    expect(left).toBeGreaterThan(right + 15);
  });
});

describe('the bronchoscope as drawn', () => {
  it('is the size the About panel says, within the range of adult bronchoscopes', () => {
    const across = BRONCHOSCOPE_RADIUS_MM * 2;
    expect(across).toBeGreaterThanOrEqual(4.9);
    expect(across).toBeLessThanOrEqual(5.5);
    expect(ABOUT_TRUST.map((item) => item.text).join(' ')).toContain(`${across} millimetres`);
    for (const line of [RIGHT_ROUTE, LEFT_ROUTE]) for (const radius of line.radii) expect(radius).toBeCloseTo(BRONCHOSCOPE_RADIUS_MM);
  });

  it('follows the route it is on: every point of it lies on that route', () => {
    for (const [motion, line] of [[2.6, RIGHT_ROUTE], [3.8, LEFT_ROUTE]] as const) {
      for (const point of bronchoscopeAt(motion)!.points) expect(closestOnPolyline(line.points, point).distance).toBeLessThan(0.05);
    }
  });
});
