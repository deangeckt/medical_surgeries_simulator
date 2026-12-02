/**
 * Gallbladder removal: what the steps say about where the gallbladder is attached and what is
 * cut, checked against the model body.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { viewerToAnatomical } from '../../../regions/thorax/frame.ts';
import { fieldOf, loadRegion, type RegionMesh } from '../../../testing/region.ts';
import { polylineLength, type Vec3 } from '../../../viewer/geometry/curve.ts';
import type { SceneState } from '../../../viewer/types.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST } from '../content.en.ts';
import { ARTERY_CAP, DUCT_BELOW_JOIN, DUCT_AT_GUT, DUCT_CUT, GALLBLADDER_BODY, LIVER_FRONT, MAIN_DUCT, STEPS, closed, gallbladderRemoval } from '../procedure.ts';
import { ARTERY_CUT, ARTERY_CUT_AT, cysticArtery, cysticArteryRemoved, cysticArteryStump } from '../vessels.ts';

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion('abdomen');
});

const between = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const vertices = (id: string): Vec3[] => {
  const { positions } = region.get(id)!;
  const out: Vec3[] = [];
  for (let i = 0; i < positions.length; i += 3) out.push(viewerToAnatomical([positions[i]!, positions[i + 1]!, positions[i + 2]!]));
  return out;
};
/** How close a structure comes to another: the smallest distance from its vertices to the other's surface (negative: inside it). */
const closest = (id: string, to: string): number => {
  const field = fieldOf(region, to);
  return Math.min(...vertices(id).map(field));
};
/** Signed distance of a point from the plane of the duct cut, positive on the gallbladder's side. */
const pastTheCut = (p: Vec3): number =>
  (p[0] - DUCT_CUT.position[0]) * DUCT_CUT.normal[0] + (p[1] - DUCT_CUT.position[1]) * DUCT_CUT.normal[1] + (p[2] - DUCT_CUT.position[2]) * DUCT_CUT.normal[2];

describe('the gallbladder and the bile ducts of the model body', () => {
  it('has the gallbladder against the underside of the liver, on the patient’s right', () => {
    expect(closest('gallbladder', 'liver')).toBeLessThan(1);
    const points = vertices('gallbladder');
    expect(Math.max(...points.map((p) => p[0]))).toBeLessThan(-15);
    // Under and in front: the liver reaches higher than the gallbladder does.
    expect(Math.max(...vertices('liver').map((p) => p[2]))).toBeGreaterThan(Math.max(...points.map((p) => p[2])) + 50);
  });

  it('joins the gallbladder to the main bile duct by the cystic duct, stored in two pieces', () => {
    expect(region.get('cystic_duct')!.pieces).toEqual(['cystic_duct_stump', 'cystic_duct_end']);
    expect(closest('cystic_duct_end', 'gallbladder')).toBeLessThan(1);
    expect(closest('cystic_duct_stump', 'hepatic_ducts')).toBeLessThan(1);
    // The piece that stays does not reach the gallbladder, and the piece that leaves does not reach the main duct.
    expect(closest('cystic_duct_stump', 'gallbladder')).toBeGreaterThan(1);
    expect(closest('cystic_duct_end', 'hepatic_ducts')).toBeGreaterThan(1);
  });

  it('carries the main bile duct from the liver’s ducts down to the duodenum', () => {
    expect(closest('hepatic_ducts', 'liver_bile_ducts')).toBeLessThan(1);
    expect(closest('hepatic_ducts', 'duodenum')).toBeLessThan(1);
    const heights = vertices('hepatic_ducts').map((p) => p[2]);
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(80);
  });

  it('has a cystic duct as thin and short as the About panel says', () => {
    const points = [...vertices('cystic_duct_stump'), ...vertices('cystic_duct_end')];
    const lo = [0, 1, 2].map((k) => Math.min(...points.map((p) => p[k]!)));
    const hi = [0, 1, 2].map((k) => Math.max(...points.map((p) => p[k]!)));
    const diagonal = Math.hypot(hi[0]! - lo[0]!, hi[1]! - lo[1]!, hi[2]! - lo[2]!);
    expect(diagonal).toBeGreaterThan(12);
    expect(diagonal).toBeLessThan(22);
    expect(ABOUT_CAVEATS.map((entry) => entry.text).join(' ')).toMatch(/about 2 millimetres wide and 16 millimetres long/);
  });
});

describe('where the duct is cut', () => {
  it('is the flat cut between the two pieces of the cystic duct', () => {
    expect(Math.hypot(...DUCT_CUT.normal)).toBeCloseTo(1, 6);
    for (const p of vertices('cystic_duct_stump')) expect(pastTheCut(p)).toBeLessThan(0.05);
    for (const p of vertices('cystic_duct_end')) expect(pastTheCut(p)).toBeGreaterThan(-0.05);
    // The marked point lies on the duct itself, not just on the plane.
    expect(Math.min(...vertices('cystic_duct_stump').map((p) => between(p, DUCT_CUT.position)))).toBeLessThan(1.6);
    expect(Math.min(...vertices('cystic_duct_end').map((p) => between(p, DUCT_CUT.position)))).toBeLessThan(1.6);
  });

  it('leaves the main bile duct alone', () => {
    // The cut is clear of the main duct's wall (by about 2 mm in this small duct), and no step fades or removes the main duct or the stump.
    expect(fieldOf(region, 'hepatic_ducts')(DUCT_CUT.position)).toBeGreaterThan(1.5);
    for (const step of STEPS) {
      expect(step.opacity.hepatic_ducts, step.id).toBeUndefined();
      expect(step.opacity.cystic_duct_stump, step.id).toBeUndefined();
    }
  });
});

describe('the cystic artery, drawn by this project', () => {
  it('runs from the model’s hepatic artery to the gallbladder', () => {
    const hepatic = fieldOf(region, 'hepatic_artery');
    const gallbladder = fieldOf(region, 'gallbladder');
    expect(hepatic(cysticArtery.points[0]!)).toBeLessThan(0);
    expect(Math.abs(gallbladder(cysticArtery.points.at(-1)!))).toBeLessThan(1.2);
    const length = polylineLength(cysticArtery.points);
    expect(length).toBeGreaterThan(22);
    expect(length).toBeLessThan(40);
    for (const radius of cysticArtery.radii) {
      expect(radius).toBeGreaterThan(0.8);
      expect(radius).toBeLessThan(1.2);
    }
  });

  it('stays clear of the bile ducts all the way', () => {
    // Half a millimetre from the main duct and the cystic duct; it passes closer to one small duct inside the liver.
    for (const [id, gap] of [['hepatic_ducts', 0.5], ['cystic_duct_stump', 0.5], ['cystic_duct_end', 0.5], ['liver_bile_ducts', 0.3]] as const) {
      const field = fieldOf(region, id);
      cysticArtery.points.forEach((p, i) => expect(field(p) - cysticArtery.radii[i]!, `${id} at ring ${i}`).toBeGreaterThan(gap));
    }
  });

  it('lies partly inside the model’s liver outline, by no more than the About panel says', () => {
    const liver = fieldOf(region, 'liver');
    const deepest = Math.min(...cysticArtery.points.map(liver));
    expect(deepest).toBeLessThan(0);
    expect(deepest).toBeGreaterThan(-6);
    expect(ABOUT_TRUST.map((entry) => entry.text).join(' ')).toMatch(/a few millimetres inside the model’s liver outline/);
  });

  it('is cut where it has left the hepatic artery, into a stump that stays and a part that goes', () => {
    expect(ARTERY_CUT_AT).toBeGreaterThan(0.2);
    expect(ARTERY_CUT_AT).toBeLessThan(0.6);
    expect(fieldOf(region, 'hepatic_artery')(ARTERY_CUT.position)).toBeGreaterThan(2);
    expect(between(cysticArteryStump.points.at(-1)!, cysticArteryRemoved.points[0]!)).toBeLessThan(0.01);
    expect(between(cysticArteryStump.points[0]!, cysticArtery.points[0]!)).toBeLessThan(0.01);
    expect(between(cysticArteryRemoved.points.at(-1)!, cysticArtery.points.at(-1)!)).toBeLessThan(0.01);
    expect(Math.hypot(...ARTERY_CAP.normal)).toBeCloseTo(1, 6);
    // The cap faces along the artery towards the gallbladder.
    const onward = cysticArteryRemoved.points[3]!;
    const direction = [onward[0] - ARTERY_CAP.position[0], onward[1] - ARTERY_CAP.position[1], onward[2] - ARTERY_CAP.position[2]];
    expect(direction[0]! * ARTERY_CAP.normal[0] + direction[1]! * ARTERY_CAP.normal[1] + direction[2]! * ARTERY_CAP.normal[2]).toBeGreaterThan(0);
  });
});

describe('what the picture does', () => {
  const at = (u: number): SceneState => gallbladderRemoval.evaluate(u) as SceneState;
  const drawn = (key: string, u: number): number => gallbladderRemoval.vessels.find((vessel) => vessel.key === key)!.opacity(at(u));

  it('closes the duct and the artery in the fourth step and not before', () => {
    for (const u of [0, 1, 2]) expect(closed(at(u)), `at ${u}`).toBe(0);
    for (const u of [3, 4, 5]) expect(closed(at(u)), `at ${u}`).toBe(1);
    expect(gallbladderRemoval.markers.map((marker) => marker.structure).sort()).toEqual(['cystic_artery', 'cystic_duct_stump']);
  });

  it('takes out the gallbladder with its end of the duct and of the artery, and nothing else', () => {
    for (const u of [0, 1, 2, 3]) {
      const scene = at(u);
      expect(scene.opacity.gallbladder ?? 1, `at ${u}`).toBe(1);
      expect(scene.opacity.cystic_duct_end ?? 1).toBe(1);
      expect(drawn('cystic-artery-removed', u)).toBe(1);
    }
    for (const u of [4, 5]) {
      const scene = at(u);
      expect(scene.opacity.gallbladder, `at ${u}`).toBe(0);
      expect(scene.opacity.cystic_duct_end).toBe(0);
      expect(drawn('cystic-artery-removed', u)).toBe(0);
      expect(drawn('cystic-artery-stump', u)).toBe(1);
    }
    const removedByAStep = new Set(STEPS.flatMap((step) => Object.entries(step.opacity).filter(([, value]) => value === 0).map(([id]) => id)));
    expect([...removedByAStep].sort()).toEqual(['cystic_duct_end', 'gallbladder']);
  });

  it('ties its labels to the parts they name', () => {
    expect(fieldOf(region, 'gallbladder')(GALLBLADDER_BODY)).toBeLessThan(0);
    expect(fieldOf(region, 'liver')(LIVER_FRONT)).toBeLessThan(0);
    const duct = fieldOf(region, 'hepatic_ducts');
    for (const point of [MAIN_DUCT, DUCT_BELOW_JOIN, DUCT_AT_GUT]) expect(duct(point)).toBeLessThan(1.5);
    // The lowest of them is where the duct meets the duodenum.
    expect(Math.abs(fieldOf(region, 'duodenum')(DUCT_AT_GUT))).toBeLessThan(6);
  });
});
