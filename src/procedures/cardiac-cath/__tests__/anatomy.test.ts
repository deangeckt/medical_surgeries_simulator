/**
 * The claims the catheterization walkthrough makes, checked against the BodyParts3D
 * meshes: at each step the tip of the catheter is in the vessel or chamber the text names.
 * (That the routes themselves stay inside the blood is checked in
 * regions/thorax/vessels.test.ts.)
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CATHETER_RADIUS_MM } from '../../../regions/thorax/routes.ts';
import { normalTrunkAndRight, rightCoronaryArtery } from '../../../regions/thorax/vessels.ts';
import { fieldOf, loadRegion, tubeDepth, type RegionMesh } from '../../../testing/region.ts';
import { closestOnPolyline, polylineLength, type Vec3 } from '../../../viewer/geometry/curve.ts';
import { AT_TOP_OF_VEIN, IN_RIGHT_VENTRICLE, arterialReach, cardiacCath, venousReach } from '../procedure.ts';

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion();
});

const vessel = (key: string) => cardiacCath.vessels.find((entry) => entry.key === key)!;
/** Tip of a catheter at a step (index on the timeline), or null if that catheter is not in the body. */
const tipAt = (key: string, step: number): Vec3 | null => vessel(key).shape(cardiacCath.evaluate(step))?.points.at(-1) ?? null;

describe('the catheter in the vein', () => {
  it('is not there to begin with, and comes in at the bottom of the model', () => {
    expect(tipAt('venous-catheter', 0)).toBeNull();
    const early = vessel('venous-catheter').shape(cardiacCath.evaluate(0.5))!;
    expect(fieldOf(region, 'inferior_vena_cava')(early.points[0]!)).toBeLessThan(0);
    expect(early.points[0]![2]).toBeLessThan(1105);
  });

  it('step 2: has come up the inferior vena cava and stops just below the heart', () => {
    const tip = tipAt('venous-catheter', 1)!;
    expect(fieldOf(region, 'inferior_vena_cava')(tip)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(fieldOf(region, 'ref_cavity_right_atrium')(tip)).toBeGreaterThan(5); // not yet in the heart
    expect(fieldOf(region, 'ref_cavity_right_atrium')(tip)).toBeLessThan(25); // but close below it
  });

  it('step 3: has passed through the right atrium and its tip is in the right ventricle', () => {
    const line = vessel('venous-catheter').shape(cardiacCath.evaluate(2))!;
    const atrium = fieldOf(region, 'ref_cavity_right_atrium');
    const ventricle = fieldOf(region, 'ref_cavity_right_ventricle');
    expect(ventricle(line.points.at(-1)!)).toBeLessThan(-8);
    expect(line.points.some((point) => atrium(point) < -3)).toBe(true);
    expect(IN_RIGHT_VENTRICLE).toBeGreaterThan(AT_TOP_OF_VEIN + 0.1);
  });

  it('step 4: its tip is in the pulmonary artery, beyond the heart, and goes no further', () => {
    const tip = tipAt('venous-catheter', 3)!;
    expect(tubeDepth(normalTrunkAndRight)(tip)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(fieldOf(region, 'ref_cavity_right_ventricle')(tip)).toBeGreaterThan(20);
    expect(venousReach(3)).toBe(1);
    // It ends in a main branch, not out in the lung.
    expect(closestOnPolyline(normalTrunkAndRight.points, tip).index).toBeLessThan(normalTrunkAndRight.points.length - 8);
  });

  it('only ever advances until it is withdrawn', () => {
    let previous = 0;
    for (let motion = 0; motion <= 3; motion += 0.02) {
      expect(venousReach(motion)).toBeGreaterThanOrEqual(previous - 1e-9);
      previous = venousReach(motion);
    }
  });
});

describe('the catheter in the artery', () => {
  it('is a separate catheter: it goes in only after the first has been taken out', () => {
    for (let motion = 0; motion <= 5; motion += 0.01) {
      expect(Math.min(venousReach(motion), arterialReach(motion)), `motion ${motion.toFixed(2)}`).toBeLessThan(1e-6);
    }
    expect(tipAt('venous-catheter', 4)).toBeNull();
  });

  it('step 5: has come up the aorta and round the arch, and its tip is where the coronary arteries begin', () => {
    const line = vessel('arterial-catheter').shape(cardiacCath.evaluate(4))!;
    const tip = line.points.at(-1)!;
    expect(fieldOf(region, 'ascending_aorta')(tip)).toBeLessThan(-CATHETER_RADIUS_MM);
    const opening = rightCoronaryArtery.points[0]!;
    expect(Math.hypot(tip[0] - opening[0], tip[1] - opening[1], tip[2] - opening[2])).toBeLessThan(20);
    // Against the flow: it enters low in the descending aorta and passes over the arch.
    expect(fieldOf(region, 'descending_aorta')(line.points[0]!)).toBeLessThan(0);
    expect(Math.max(...line.points.map((point) => point[2]))).toBeGreaterThan(tip[2] + 40);
    expect(polylineLength(line.points)).toBeGreaterThan(250);
  });

  it('step 6: nothing is left inside', () => {
    expect(tipAt('venous-catheter', 5)).toBeNull();
    expect(tipAt('arterial-catheter', 5)).toBeNull();
    expect(cardiacCath.markers).toEqual([]);
  });
});

describe('the picture', () => {
  it('makes see-through whatever the catheter is inside, in the steps where it is inside it', () => {
    const through = (step: number, id: string) => (cardiacCath.steps[step]!.opacity as Record<string, number>)[id] ?? 1;
    expect(through(1, 'inferior_vena_cava')).toBeLessThan(0.6);
    for (const step of [2, 3]) expect(through(step, 'heart')).toBeLessThan(0.6);
    for (const id of ['pulmonary_trunk', 'right_pulmonary_artery']) expect(through(3, id)).toBeLessThan(0.6);
    for (const id of ['ascending_aorta', 'aortic_arch', 'descending_aorta']) expect(through(4, id)).toBeLessThan(0.6);
    // The catheters are drawn as instruments, readable inside see-through layers.
    for (const key of ['venous-catheter', 'arterial-catheter']) expect(vessel(key).instrument).toBe(true);
  });

  it('draws the catheter thicker than a real one, and says so', () => {
    expect(CATHETER_RADIUS_MM * 2).toBeGreaterThan(2); // real diagnostic catheters: about 1.3 to 2 mm across
    expect(cardiacCath.about.caveats.some((caveat) => /too thick/.test(caveat.title))).toBe(true);
  });
});
