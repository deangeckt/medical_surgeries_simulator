/**
 * Kidney transplant: what the steps say about where the new kidney goes and what it is joined
 * to, checked against the model body.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { signedVolume } from '../../../../pipeline/lib/mesh.ts';
import { viewerToAnatomical } from '../../../regions/thorax/frame.ts';
import { fieldOf, loadRegion, smallestGap, tubeDepth, type RegionMesh } from '../../../testing/region.ts';
import { minBendRadius, polylineLength, type Centerline, type Vec3 } from '../../../viewer/geometry/curve.ts';
import type { SceneState } from '../../../viewer/types.ts';
import { ABOUT_TRUST } from '../content.en.ts';
import {
  AORTA,
  BLADDER,
  ILIAC_ARTERY,
  LEFT_KIDNEY,
  LEFT_URETER,
  NEW_KIDNEY,
  RIGHT_KIDNEY,
  STEPS,
  VENA_CAVA,
  kidneyTransplant,
  ureterDrawn,
  ureterJoined,
  vesselsDrawn,
  vesselsJoined,
} from '../procedure.ts';
import { ARTERY_JOIN, URETER_JOIN, VEIN_JOIN, donorArtery, donorUreter, donorVein, type Join } from '../vessels.ts';

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion('abdomen');
});

const vertices = (id: string): Vec3[] => {
  const { positions } = region.get(id)!;
  const out: Vec3[] = [];
  for (let i = 0; i < positions.length; i += 3) out.push(viewerToAnatomical([positions[i]!, positions[i + 1]!, positions[i + 2]!]));
  return out;
};
const middle = (id: string): Vec3 => {
  const points = vertices(id);
  return [0, 1, 2].map((k) => points.reduce((sum, p) => sum + p[k]!, 0) / points.length) as unknown as Vec3;
};
/** How close a structure comes to another: the smallest distance from its vertices to the other's surface. */
const closest = (id: string, to: string): number => {
  const field = fieldOf(region, to);
  return Math.min(...vertices(id).map(field));
};
/** The part of a drawn tube beyond its first `skip` rings, which lie in the hollow of the kidney. */
const beyondTheHilum = (line: Centerline, skip: number): Centerline => ({ points: line.points.slice(skip), radii: line.radii.slice(skip) });

describe('the person’s own kidneys in the model body', () => {
  it('has a kidney on each side, each with an artery from the aorta, a vein to the vena cava and a ureter to the bladder', () => {
    expect(middle('right_kidney')[0]).toBeLessThan(-30);
    expect(middle('left_kidney')[0]).toBeGreaterThan(30);
    for (const side of ['right', 'left']) {
      expect(closest(`${side}_renal_artery`, 'abdominal_aorta'), side).toBeLessThan(1.5);
      expect(closest(`${side}_renal_vein`, 'inferior_vena_cava'), side).toBeLessThan(1.5);
      expect(closest(`${side}_renal_artery`, `${side}_kidney`), side).toBeLessThan(1.5);
      expect(closest(`${side}_ureter`, 'urinary_bladder'), side).toBeLessThan(6);
      // A ureter runs most of the way from the kidney to the bladder.
      const heights = vertices(`${side}_ureter`).map((p) => p[2]);
      expect(Math.max(...heights) - Math.min(...heights), side).toBeGreaterThan(200);
    }
  });

  it('keeps them in every step: nothing of the person’s own is removed', () => {
    for (const step of STEPS) for (const [id, value] of Object.entries(step.opacity)) if (id !== 'donor_kidney') expect(value, `${step.id}: ${id}`).toBeGreaterThan(0.3);
  });
});

describe('the transplanted kidney', () => {
  it('is the model’s left kidney, moved without changing its size', () => {
    const donor = Math.abs(signedVolume(region.get('donor_kidney')!));
    const own = Math.abs(signedVolume(region.get('left_kidney')!));
    expect(donor / own).toBeGreaterThan(0.999);
    expect(donor / own).toBeLessThan(1.001);
    expect(region.get('donor_kidney')!.positions.length).toBe(region.get('left_kidney')!.positions.length);
  });

  it('lies low on the right, far below the person’s own kidneys and above the bladder', () => {
    const donor = middle('donor_kidney');
    expect(donor[0]).toBeLessThan(-60);
    expect(middle('right_kidney')[2] - donor[2]).toBeGreaterThan(100);
    expect(donor[2]).toBeGreaterThan(middle('urinary_bladder')[2] + 40);
    // In the hollow of the right hip bone: the bone reaches higher, lower and further out than the kidney's middle.
    const bone = vertices('pelvic_bones').filter((p) => p[0] < 0);
    expect(Math.max(...bone.map((p) => p[2]))).toBeGreaterThan(donor[2]);
    expect(Math.min(...bone.map((p) => p[0]))).toBeLessThan(donor[0] - 20);
  });

  it('is clear of the bone and of the iliac vessels, by what the About panel says', () => {
    const fromBone = closest('donor_kidney', 'pelvic_bones');
    expect(fromBone).toBeGreaterThan(9);
    expect(fromBone).toBeLessThan(12);
    expect(closest('donor_kidney', 'iliac_arteries')).toBeGreaterThan(8);
    expect(closest('donor_kidney', 'iliac_veins')).toBeGreaterThan(8);
    expect(closest('donor_kidney', 'urinary_bladder')).toBeGreaterThan(5);
    expect(ABOUT_TRUST.map((entry) => entry.text).join(' ')).toMatch(/about 10 millimetres clear of the bone/);
  });

  it('overlaps the model’s bowel, which is why no step shows the bowel', () => {
    const inside = (id: string) => {
      const field = fieldOf(region, id);
      return vertices('donor_kidney').filter((p) => field(p) < 0).length;
    };
    expect(inside('colon') + inside('small_intestine')).toBeGreaterThan(100);
    for (const id of ['colon', 'small_intestine', 'appendix', 'rectum'] as const) {
      expect(kidneyTransplant.optional, id).toContain(id);
      expect(kidneyTransplant.hiddenAtStart, id).toContain(id);
    }
  });
});

describe('the new kidney’s artery, vein and ureter, drawn by this project', () => {
  const tubes: Array<[string, Centerline, Join, string]> = [
    ['artery', donorArtery, ARTERY_JOIN, 'iliac_arteries'],
    ['vein', donorVein, VEIN_JOIN, 'iliac_veins'],
    ['ureter', donorUreter, URETER_JOIN, 'urinary_bladder'],
  ];

  it('each start in the hollow on the kidney’s inner side', () => {
    const kidney = fieldOf(region, 'donor_kidney');
    const centre = middle('donor_kidney');
    for (const [name, line] of tubes) {
      const start = line.points[0]!;
      // Outside the kidney's surface but within its outline: the hollow where its vessels enter.
      expect(kidney(start), name).toBeGreaterThan(0);
      expect(kidney(start), name).toBeLessThan(7);
      expect(Math.hypot(start[0] - centre[0], start[1] - centre[1], start[2] - centre[2]), name).toBeLessThan(14);
    }
  });

  it('each end on what the sources say it is joined to, where the ring of stitches is drawn', () => {
    for (const [name, line, site, target] of tubes) {
      const field = fieldOf(region, target);
      expect(field(line.points.at(-1)!), name).toBeLessThan(0);
      expect(Math.abs(field(site.position)), name).toBeLessThan(0.6);
      expect(tubeDepth(line)(site.position), name).toBeLessThan(0);
      expect(Math.hypot(...site.normal), name).toBeCloseTo(1, 6);
      expect(site.radiusMm, name).toBeGreaterThan(2.5);
    }
    // The right side, and the vessels to the leg: both joins are below where the right common iliac artery divides.
    expect(ARTERY_JOIN.position[0]).toBeLessThan(-40);
    expect(ARTERY_JOIN.position[2]).toBeLessThan(880);
    expect(VEIN_JOIN.position[0]).toBeLessThan(-30);
    // The ureter reaches the upper right of the bladder.
    expect(URETER_JOIN.position[0]).toBeLessThan(0);
    expect(URETER_JOIN.position[2]).toBeGreaterThan(middle('urinary_bladder')[2]);
  });

  it('stay clear of the kidney, the bone, each other and what they are not joined to', () => {
    const kidney = fieldOf(region, 'donor_kidney');
    const bone = fieldOf(region, 'pelvic_bones');
    for (const [name, line] of tubes) {
      expect(smallestGap(beyondTheHilum(line, 12), kidney), `${name} and the kidney`).toBeGreaterThan(0.5);
      expect(smallestGap(line, bone), `${name} and the bone`).toBeGreaterThan(5);
    }
    expect(smallestGap(beyondTheHilum(donorArtery, 6), tubeDepth(donorVein))).toBeGreaterThan(2);
    expect(smallestGap(beyondTheHilum(donorUreter, 6), tubeDepth(donorVein))).toBeGreaterThan(1.2);
    expect(smallestGap(beyondTheHilum(donorUreter, 6), tubeDepth(donorArtery))).toBeGreaterThan(5);
    // The vein crosses in front of the external iliac artery without touching it.
    expect(smallestGap(donorVein, fieldOf(region, 'iliac_arteries'))).toBeGreaterThan(1.5);
    expect(smallestGap(donorArtery, fieldOf(region, 'iliac_veins'))).toBeGreaterThan(5);
    expect(smallestGap(donorUreter, fieldOf(region, 'iliac_arteries'))).toBeGreaterThan(10);
    expect(smallestGap(donorUreter, fieldOf(region, 'iliac_veins'))).toBeGreaterThan(5);
    // The person's own right ureter is left alone.
    for (const [name, line] of tubes) expect(smallestGap(line, fieldOf(region, 'right_ureter')), name).toBeGreaterThan(15);
  });

  it('are of plausible size and bend gently', () => {
    expect(polylineLength(donorArtery.points)).toBeGreaterThan(40);
    expect(polylineLength(donorArtery.points)).toBeLessThan(70);
    expect(polylineLength(donorVein.points)).toBeGreaterThan(50);
    expect(polylineLength(donorVein.points)).toBeLessThan(85);
    expect(polylineLength(donorUreter.points)).toBeGreaterThan(70);
    expect(polylineLength(donorUreter.points)).toBeLessThan(120);
    // No kinks: every bend is wider than one and a half times the tube's own radius.
    for (const [name, line] of tubes) expect(minBendRadius(line.points), name).toBeGreaterThan(line.radii[0]! * 1.5);
  });
});

describe('what the picture does', () => {
  const at = (u: number): SceneState => kidneyTransplant.evaluate(u) as SceneState;
  const drawn = (key: string, u: number): number => kidneyTransplant.vessels.find((vessel) => vessel.key === key)!.opacity(at(u));

  it('shows no new kidney until the third step', () => {
    for (const u of [0, 1]) {
      expect(at(u).opacity.donor_kidney, `at ${u}`).toBe(0);
      for (const key of ['donor-artery', 'donor-vein', 'donor-ureter']) expect(drawn(key, u), key).toBe(0);
    }
    for (const u of [2, 3, 4, 5]) expect(at(u).opacity.donor_kidney ?? 1, `at ${u}`).toBe(1);
  });

  it('joins the artery and vein in the fourth step and the ureter in the fifth', () => {
    expect(drawn('donor-artery', 2)).toBe(0);
    expect(drawn('donor-ureter', 3)).toBe(0);
    for (const u of [3, 4, 5]) {
      expect(drawn('donor-artery', u), `at ${u}`).toBe(1);
      expect(drawn('donor-vein', u)).toBe(1);
      expect(vesselsDrawn(at(u))).toBe(1);
      expect(vesselsJoined(at(u))).toBe(1);
    }
    for (const u of [4, 5]) {
      expect(drawn('donor-ureter', u), `at ${u}`).toBe(1);
      expect(ureterDrawn(at(u))).toBe(1);
      expect(ureterJoined(at(u))).toBe(1);
    }
    expect(vesselsJoined(at(2))).toBe(0);
    expect(ureterJoined(at(3))).toBe(0);
    // A ring of stitches never shows before the tube it closes.
    for (let u = 0; u <= 5; u += 0.05) {
      expect(vesselsJoined(at(u))).toBeLessThanOrEqual(vesselsDrawn(at(u)) + 1e-9);
      expect(ureterJoined(at(u))).toBeLessThanOrEqual(ureterDrawn(at(u)) + 1e-9);
    }
  });

  it('ties its labels to the parts they name', () => {
    const inside = (id: string, point: Vec3, slack = 0) => expect(fieldOf(region, id)(point), id).toBeLessThan(slack);
    inside('right_kidney', RIGHT_KIDNEY);
    inside('left_kidney', LEFT_KIDNEY);
    inside('abdominal_aorta', AORTA);
    inside('inferior_vena_cava', VENA_CAVA);
    inside('left_ureter', LEFT_URETER, 1);
    inside('urinary_bladder', BLADDER);
    inside('donor_kidney', NEW_KIDNEY);
    inside('iliac_arteries', ILIAC_ARTERY);
    expect(ILIAC_ARTERY[2]).toBeLessThan(ARTERY_JOIN.position[2]);
  });
});
