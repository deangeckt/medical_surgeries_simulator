/**
 * The anatomical claims the PDA walkthrough makes, checked against the BodyParts3D meshes
 * and the drawn arteries.  If one of these fails, the picture on the site no longer
 * matches the published description of a patent ductus arteriosus or of its closure.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CATHETER_RADIUS_MM } from '../../../regions/thorax/routes.ts';
import {
  ARCH_AND_DESCENDING_AORTA,
  LEFT_SUBCLAVIAN_ORIGIN,
  measured,
  normalLeftArtery,
  normalTrunkAndRight,
} from '../../../regions/thorax/vessels.ts';
import { anyOf, fieldOf, loadRegion, smallestGap, tubeDepth, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, polylineLength, splineCenterline, type Vec3 } from '../../../viewer/geometry/curve.ts';
import { DELIVERY_ROUTE, catheterReach, pdaClosure, plugOpened } from '../procedure.ts';
import {
  AORTIC_MOUTH,
  DUCT_LENGTH_MM,
  DUCT_RADIUS_AT_RIM,
  DUCT_RADIUS_AT_TAIL,
  PLUG_AXIS,
  PLUG_LENGTH_MM,
  PLUG_RADIUS_MM,
  PLUG_RIM,
  PLUG_TAIL,
  PULMONARY_MOUTH,
  ductus,
} from '../vessels.ts';

const aortaLine = splineCenterline(ARCH_AND_DESCENDING_AORTA, 241);
const aortaSpacing = polylineLength(aortaLine.points) / (aortaLine.points.length - 1);
/** Distance along the aorta (mm) of the point nearest to `p`. */
const alongAorta = (p: Vec3): number => closestOnPolyline(aortaLine.points, p).index * aortaSpacing;

let region: Map<string, RegionMesh>;
let aorta: (p: Vec3) => number;
beforeAll(async () => {
  region = await loadRegion();
  aorta = anyOf(fieldOf(region, 'aortic_arch'), fieldOf(region, 'descending_aorta'));
});

describe('the open duct', () => {
  it('joins the left pulmonary artery to the aorta: one end inside each', () => {
    expect(tubeDepth(normalLeftArtery)(ductus.points[0]!)).toBeLessThan(-3);
    expect(aorta(ductus.points.at(-1)!)).toBeLessThan(-3);
  });

  it('leaves the first part of the left pulmonary artery, beside the division of the trunk', () => {
    // The left artery is listed lung → trunk, so its last samples are its beginning.
    const along = closestOnPolyline(normalLeftArtery.points, PULMONARY_MOUTH).index / (normalLeftArtery.points.length - 1);
    expect(along).toBeGreaterThan(0.6);
    // Within about two centimetres of the wall of the pulmonary trunk (an adult-sized model).
    expect(tubeDepth(normalTrunkAndRight)(PULMONARY_MOUTH)).toBeLessThan(22);
    // From the upper surface of the artery, towards the aorta above.
    expect(PULMONARY_MOUTH[2]).toBeGreaterThan(closestOnPolyline(normalLeftArtery.points, PULMONARY_MOUTH).point[2] + 3);
  });

  it('joins the aorta just beyond the left subclavian artery', () => {
    const beyond = alongAorta(AORTIC_MOUTH) - alongAorta(LEFT_SUBCLAVIAN_ORIGIN);
    const subclavianRadius = measured('left_subclavian_artery').radii[0]!;
    expect(beyond).toBeGreaterThan(subclavianRadius); // clear of the branch itself
    expect(beyond).toBeLessThan(20); // "about a centimetre" in a newborn; an adult model is larger
    // …and before the aorta has turned to run straight down.
    expect(AORTIC_MOUTH[2]).toBeGreaterThan(1285);
  });

  it('joins the underside (inner curve) of the aorta', () => {
    const axis = closestOnPolyline(aortaLine.points, AORTIC_MOUTH);
    expect(AORTIC_MOUTH[2]).toBeLessThan(axis.point[2] - 0.5 * aortaLine.radii[axis.index]!);
    // On the model body's own aorta, not just the drawn one: the mouth is at its surface.
    expect(Math.abs(aorta(AORTIC_MOUTH))).toBeLessThan(1.5);
  });

  it('is funnel-shaped: wide at the aorta, narrowest at the pulmonary end', () => {
    const mouthIndex = (point: Vec3) => ductus.points.findIndex((p) => p === point);
    const pulmonary = ductus.radii[mouthIndex(PULMONARY_MOUTH)]!;
    const aortic = ductus.radii[mouthIndex(AORTIC_MOUTH)]!;
    expect(aortic).toBeGreaterThan(1.5 * pulmonary);
    const narrowest = ductus.radii.indexOf(Math.min(...ductus.radii));
    expect(narrowest).toBeLessThan(ductus.points.length / 2);
    // It never widens towards the pulmonary end.
    for (let i = 1; i < ductus.radii.length; i++) expect(ductus.radii[i]!).toBeGreaterThanOrEqual(ductus.radii[i - 1]! - 1e-9);
  });

  it('is a short vessel outside the heart, and passes through nothing else', () => {
    expect(DUCT_LENGTH_MM).toBeGreaterThan(8);
    expect(DUCT_LENGTH_MM).toBeLessThan(20);
    const between = (p: Vec3) => tubeDepth(normalLeftArtery)(p) > 0 && aorta(p) > 0;
    for (const id of ['heart', 'trachea', 'left_main_bronchus', 'esophagus', 'arch_branches', 'ascending_aorta', 'superior_vena_cava']) {
      expect(smallestGap(ductus, fieldOf(region, id)), id).toBeGreaterThan(3);
    }
    expect(smallestGap(ductus, tubeDepth(normalTrunkAndRight), between)).toBeGreaterThan(2);
  });

  it('is absent from the first step and present from the second', () => {
    const duct = pdaClosure.vessels.find((vessel) => vessel.key === 'ductus')!;
    expect(duct.shape(pdaClosure.evaluate(0))).toBeNull();
    for (let step = 1; step < pdaClosure.steps.length; step++) {
      expect(duct.shape(pdaClosure.evaluate(step))).toBe(ductus);
      expect(duct.opacity(pdaClosure.evaluate(step))).toBeGreaterThan(0.3);
    }
    let previous = 0;
    for (let u = 0; u <= 1; u += 0.02) {
      const shown = pdaClosure.evaluate(u).extra.duct!;
      expect(shown).toBeGreaterThanOrEqual(previous);
      previous = shown;
    }
  });
});

describe('the delivery catheter', () => {
  it('goes vein → right heart → pulmonary artery → through the duct → aorta, always inside them', () => {
    const spaces: Array<[string, (p: Vec3) => number]> = [
      ['vena cava', fieldOf(region, 'inferior_vena_cava')],
      ['right atrium', fieldOf(region, 'ref_cavity_right_atrium')],
      ['right ventricle', fieldOf(region, 'ref_cavity_right_ventricle')],
      ['pulmonary artery', anyOf(tubeDepth(normalTrunkAndRight), tubeDepth(normalLeftArtery))],
      ['duct', tubeDepth(ductus)],
      ['aorta', aorta],
    ];
    const firstInside = spaces.map(() => -1);
    DELIVERY_ROUTE.points.forEach((point, i) => {
      const depths = spaces.map(([, depth]) => depth(point));
      expect(Math.min(...depths), `sample ${i}`).toBeLessThan(0.3);
      depths.forEach((depth, space) => {
        if (depth < 0 && firstInside[space] === -1) firstInside[space] = i;
      });
    });
    expect(firstInside.every((index) => index >= 0)).toBe(true);
    expect([...firstInside].sort((a, b) => a - b)).toEqual(firstInside);
    const heart = fieldOf(region, 'heart');
    for (const point of DELIVERY_ROUTE.points) expect(heart(point)).toBeGreaterThan(CATHETER_RADIUS_MM);
  });

  it('passes along the duct itself, and its tip ends in the descending aorta', () => {
    const inDuct = DELIVERY_ROUTE.points.filter((p) => tubeDepth(normalLeftArtery)(p) > 0 && aorta(p) > 0 && tubeDepth(ductus)(p) < 0);
    expect(inDuct.length).toBeGreaterThan(3);
    for (const point of inDuct) expect(tubeDepth(ductus)(point)).toBeLessThan(-0.8);
    const tip = DELIVERY_ROUTE.points.at(-1)!;
    expect(fieldOf(region, 'descending_aorta')(tip)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(tip[2]).toBeLessThan(AORTIC_MOUTH[2] - 25);
  });

  it('is fed in, drawn back into the pulmonary artery while the plug opens, then taken out', () => {
    expect(catheterReach(0)).toBe(0);
    expect(catheterReach(1)).toBe(1);
    expect(catheterReach(3)).toBe(0);
    const line = pdaClosure.vessels.find((vessel) => vessel.key === 'delivery-catheter')!;
    const tip = line.shape(pdaClosure.evaluate(4))!.points.at(-1)!;
    expect(anyOf(tubeDepth(normalTrunkAndRight), tubeDepth(normalLeftArtery))(tip)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(tubeDepth(ductus)(tip)).toBeGreaterThan(0);
    expect(line.shape(pdaClosure.evaluate(5))).toBeNull();
    for (let motion = 1; motion <= 3; motion += 0.02) expect(catheterReach(motion + 0.02)).toBeLessThanOrEqual(catheterReach(motion) + 1e-9);
  });
});

describe('the plug', () => {
  it('lies along the duct, inside it', () => {
    for (const point of [PLUG_RIM, PLUG_TAIL]) expect(closestOnPolyline(ductus.points, point).distance).toBeLessThan(0.01);
    expect(Math.hypot(PLUG_RIM[0] - PLUG_TAIL[0], PLUG_RIM[1] - PLUG_TAIL[1], PLUG_RIM[2] - PLUG_TAIL[2])).toBeCloseTo(PLUG_LENGTH_MM, 0);
    // The duct is nearly straight over the plug's length, so a straight body stays inside it.
    const middle: Vec3 = [(PLUG_RIM[0] + PLUG_TAIL[0]) / 2, (PLUG_RIM[1] + PLUG_TAIL[1]) / 2, (PLUG_RIM[2] + PLUG_TAIL[2]) / 2];
    expect(closestOnPolyline(ductus.points, middle).distance).toBeLessThan(0.6);
  });

  it('has its rim at the aortic end, seated in the mouth of the duct and not out in the aorta', () => {
    const toAorta = [AORTIC_MOUTH[0] - PULMONARY_MOUTH[0], AORTIC_MOUTH[1] - PULMONARY_MOUTH[1], AORTIC_MOUTH[2] - PULMONARY_MOUTH[2]];
    expect(PLUG_AXIS[0] * toAorta[0]! + PLUG_AXIS[1] * toAorta[1]! + PLUG_AXIS[2] * toAorta[2]!).toBeGreaterThan(0);
    expect(aorta(PLUG_RIM)).toBeGreaterThan(-0.5); // not inside the aorta's channel
    expect(aorta(PLUG_RIM)).toBeLessThan(3); // but right at its wall
    // The viewer draws the rim 1.55 times as wide as the body: it fills the mouth without overhanging it.
    expect(PLUG_RADIUS_MM * 1.55).toBeLessThanOrEqual(DUCT_RADIUS_AT_RIM + 0.2);
    expect(PLUG_RADIUS_MM * 1.55).toBeGreaterThan(DUCT_RADIUS_AT_RIM - 0.8);
  });

  it('has a body that reaches across the narrow part of the duct and fits inside it', () => {
    // The viewer tapers the body to 0.8 of its radius at the far end.
    expect(PLUG_RADIUS_MM * 0.8).toBeLessThanOrEqual(DUCT_RADIUS_AT_TAIL + 0.1);
    expect(DUCT_RADIUS_AT_TAIL).toBeLessThan(1.25 * Math.min(...ductus.radii)); // the tail is in the narrow part
    expect(tubeDepth(normalLeftArtery)(PLUG_TAIL)).toBeGreaterThan(0); // and does not stick out into the lung artery
  });

  it('appears only once the catheter has been drawn back past it, rim first, and then stays', () => {
    const marker = pdaClosure.markers.find((entry) => entry.kind === 'plug')!;
    for (const step of [0, 1, 2, 3]) expect(marker.amount(pdaClosure.evaluate(step))).toBe(0);
    for (const step of [4, 5]) expect(marker.amount(pdaClosure.evaluate(step))).toBe(1);
    const routeLength = polylineLength(DELIVERY_ROUTE.points);
    const spacing = routeLength / (DELIVERY_ROUTE.points.length - 1);
    const rimOnRoute = closestOnPolyline(DELIVERY_ROUTE.points, PLUG_RIM).index * spacing;
    let previous = 0;
    for (let motion = 1; motion <= 2.0001; motion += 0.01) {
      const opened = plugOpened(motion);
      expect(opened).toBeGreaterThanOrEqual(previous - 1e-9);
      // No part of the plug is shown while the catheter's tip is still well beyond its rim.
      if (opened > 0.02) expect(catheterReach(motion) * routeLength).toBeLessThan(rimOnRoute + 2.5);
      previous = opened;
    }
  });
});
