/**
 * The vessels and catheter routes the procedures share are the model body's own anatomy:
 * each drawn vessel follows the BodyParts3D mesh it stands in for, and each catheter route
 * stays inside the blood it travels in.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { anyOf, fieldOf, loadRegion, tubeDepth, type RegionMesh } from '../../testing/region.ts';
import { closestOnPolyline, splineCenterline, type Centerline, type Vec3 } from '../../viewer/geometry/curve.ts';
import {
  ABOVE_THE_CARINA,
  BRONCHOSCOPE_RADIUS_MM,
  CATHETER_RADIUS_MM,
  ROUTES_PART,
  TO_LEFT_MAIN_BRONCHUS,
  TO_PULMONARY_TRUNK,
  TO_RIGHT_LOWER_LOBE,
  TO_RIGHT_PULMONARY_ARTERY,
  UP_THE_AORTA_TO_THE_HEART,
  fractionNear,
  route,
} from './routes.ts';
import {
  ARCH_AND_DESCENDING_AORTA,
  LEFT_SUBCLAVIAN_ORIGIN,
  measured,
  normalLeftArtery,
  normalPulmonaryArteries,
  normalTrunkAndRight,
  rightCoronaryArtery,
} from './vessels.ts';

let region: Map<string, RegionMesh>;
let field: (id: string) => (p: Vec3) => number;
beforeAll(async () => {
  region = await loadRegion();
  const cache = new Map<string, (p: Vec3) => number>();
  field = (id) => {
    if (!cache.has(id)) cache.set(id, fieldOf(region, id));
    return cache.get(id)!;
  };
});

describe('the drawn aorta', () => {
  const aorta = splineCenterline(ARCH_AND_DESCENDING_AORTA, 241);

  it('follows the measured centerline of the model body’s arch and descending aorta', () => {
    for (const name of ['aortic_arch', 'descending_aorta_whole'] as const) {
      const whole = measured(name);
      // The model's arch and descending aorta are separate meshes.  The tapered end of the
      // arch mesh overlaps the top of the descending one, a few millimetres to one side of
      // it.  Through that centimetre the drawn aorta passes from one to the other, so the
      // cross-sections measured inside the overlap (the arch's last two, the descending
      // aorta's first) are not compared.
      const [from, to] = name === 'aortic_arch' ? [0, whole.points.length - 2] : [1, whole.points.length];
      const real = { points: whole.points.slice(from, to), radii: whole.radii.slice(from, to) };
      real.points.forEach((point, i) => {
        const hit = closestOnPolyline(aorta.points, point);
        expect(hit.distance, `${name} ${i}`).toBeLessThan(2.5);
        // Within a few millimetres of the measured width; the model's arch is wider than
        // its descending aorta where the two meshes meet, and the drawn one tapers evenly.
        expect(Math.abs(aorta.radii[hit.index]! - real.radii[i]!), `${name} ${i} radius`).toBeLessThan(3.2);
      });
    }
  });

  it('runs down the middle of the model body’s own aorta from end to end', () => {
    const inAorta = anyOf(field('ascending_aorta'), field('aortic_arch'), field('descending_aorta'));
    // Each mesh is closed by a flat cap where it meets the next, so "distance to the nearest
    // surface" says nothing there.  Instead: every point 4 mm from the centerline, in six
    // directions, is still inside the aorta.
    const CLEAR = 4;
    aorta.points.forEach(([x, y, z], i) => {
      expect(inAorta([x, y, z])).toBeLessThan(0);
      // The model's aorta ends a few millimetres below the last point of the drawn one.
      if (i > aorta.points.length - 8) return;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
        expect(inAorta([x + dx * CLEAR, y + dy * CLEAR, z + dz * CLEAR]), `sample ${i}`).toBeLessThan(0);
      }
    });
  });

  it('starts inside the ascending aorta, so the two join without a gap', () => {
    expect(field('ascending_aorta')(aorta.points[0]!)).toBeLessThan(-6);
  });

  it('gives off the left subclavian artery from the top of its arch', () => {
    const hit = closestOnPolyline(aorta.points, LEFT_SUBCLAVIAN_ORIGIN);
    expect(LEFT_SUBCLAVIAN_ORIGIN[2]).toBeGreaterThan(hit.point[2]); // the branch leaves upwards
    expect(hit.distance).toBeLessThan(aorta.radii[hit.index]! + 2);
    // …after the other two branches, which leave further forward (nearer the heart).
    for (const earlier of ['brachiocephalic_artery', 'left_common_carotid_artery'] as const) {
      expect(closestOnPolyline(aorta.points, measured(earlier).points[0]!).index).toBeLessThan(hit.index);
    }
  });
});

describe('the drawn right coronary artery', () => {
  it('lies along the model body’s own right coronary artery', () => {
    const real = field('ref_right_coronary_trunk');
    const beyondRoot = rightCoronaryArtery.points.slice(12);
    for (const point of beyondRoot) expect(real(point)).toBeLessThan(1);
  });

  it('comes out of the aorta just above the heart and stays on the heart’s surface', () => {
    const opening = rightCoronaryArtery.points[0]!;
    expect(anyOf(field('ascending_aorta'), field('heart'))(opening)).toBeLessThan(0.5);
    // The root of the aorta, where the coronary arteries begin, belongs to the model's heart mesh.
    expect(field('ascending_aorta')(opening)).toBeLessThan(4);
    const heart = field('heart');
    for (const point of rightCoronaryArtery.points) expect(Math.abs(heart(point))).toBeLessThan(3);
  });

  it('runs to the right of the pulmonary trunk and round the right side of the heart to its underside', () => {
    const trunkStart = normalTrunkAndRight.points[0]!;
    const rightmost = rightCoronaryArtery.points.reduce((best, p) => (p[0] < best[0] ? p : best));
    expect(rightmost[0]).toBeLessThan(trunkStart[0] - 40);
    const end = rightCoronaryArtery.points.at(-1)!;
    expect(end[1]).toBeGreaterThan(rightmost[1] + 25); // ends further back than its rightmost point…
    expect(end[2]).toBeLessThan(rightCoronaryArtery.points[0]![2] - 40); // …and well below where it began
  });
});

describe('the normal pulmonary arteries', () => {
  it('are three vessels that together cover the trunk and both branches', () => {
    const vessels = normalPulmonaryArteries();
    expect(vessels.map((vessel) => vessel.structure)).toEqual(['pulmonary_trunk', 'right_pulmonary_artery', 'left_pulmonary_artery']);
    const scene = { u: 0, motion: 0, opacity: {}, highlight: {}, camera: { position: [0, 0, 1], target: [0, 0, 0] }, extra: {} } as const;
    const [trunk, right, left] = vessels.map((vessel) => vessel.shape(scene)!);
    expect(trunk!.points.at(-1)).toEqual(right!.points[0]);
    expect(left).toBe(normalLeftArtery);
    for (const vessel of vessels) {
      expect(vessel.opacity(scene)).toBe(1);
      expect(vessel.opacity({ ...scene, opacity: { [vessel.structure]: 0.3 } })).toBe(0.3);
    }
  });
});

describe('catheter routes', () => {
  it('a catheter in the vein goes vena cava → right atrium → right ventricle → pulmonary artery', () => {
    const line = route(TO_RIGHT_PULMONARY_ARTERY);
    const spaces: Array<[string, (p: Vec3) => number]> = [
      ['vena cava', field('inferior_vena_cava')],
      ['right atrium', field('ref_cavity_right_atrium')],
      ['right ventricle', field('ref_cavity_right_ventricle')],
      ['pulmonary artery', tubeDepth(normalTrunkAndRight)],
    ];
    const visited: string[] = [];
    line.points.forEach((point, i) => {
      const depths = spaces.map(([, depth]) => depth(point));
      const deepest = Math.min(...depths);
      // Always in blood.  Where the model's two chamber cavities meet (the valve), they only just touch.
      expect(deepest, `sample ${i}`).toBeLessThan(0.3);
      const name = spaces[depths.indexOf(deepest)]![0];
      if (visited.at(-1) !== name) visited.push(name);
    });
    expect(visited).toEqual(['vena cava', 'right atrium', 'right ventricle', 'pulmonary artery']);
  });

  it('…and never passes through the wall of the heart', () => {
    const heart = field('heart');
    for (const point of route(TO_RIGHT_PULMONARY_ARTERY).points) expect(heart(point)).toBeGreaterThan(CATHETER_RADIUS_MM);
  });

  it('…ending in the right pulmonary artery, beyond the trunk', () => {
    const line = route(TO_RIGHT_PULMONARY_ARTERY);
    const end = line.points.at(-1)!;
    expect(tubeDepth(normalTrunkAndRight)(end)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(closestOnPolyline(normalTrunkAndRight.points, end).index / (normalTrunkAndRight.points.length - 1)).toBeGreaterThan(0.5);
    // The shorter route stops at the top of the trunk.
    const trunkEnd = route(TO_PULMONARY_TRUNK).points.at(-1)!;
    expect(tubeDepth(normalTrunkAndRight)(trunkEnd)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(fractionNear(line, trunkEnd)).toBeLessThan(0.9);
  });

  it('a catheter in the artery stays inside the aorta all the way to just above the heart', () => {
    const line = route(UP_THE_AORTA_TO_THE_HEART);
    const inAorta = anyOf(field('descending_aorta'), field('aortic_arch'), field('ascending_aorta'));
    const drawn = tubeDepth(splineCenterline(ARCH_AND_DESCENDING_AORTA, 241));
    for (const point of line.points) {
      expect(inAorta(point)).toBeLessThan(0);
      // Clear of the wall.  Where two of the aorta's meshes meet, the flat cap between them is
      // the nearest surface, so the drawn aorta (checked against the meshes above) is asked too.
      expect(Math.min(inAorta(point), drawn(point))).toBeLessThan(-CATHETER_RADIUS_MM);
    }
    // It comes up the descending aorta, goes over the top of the arch, and comes down again.
    const top = line.points.reduce((best, p) => (p[2] > best[2] ? p : best));
    expect(field('aortic_arch')(top)).toBeLessThan(0);
    expect(field('descending_aorta')(line.points[0]!)).toBeLessThan(0);
    const end = line.points.at(-1)!;
    expect(field('ascending_aorta')(end)).toBeLessThan(-CATHETER_RADIUS_MM);
    expect(end[2]).toBeLessThan(top[2] - 40);
  });

  it('…and ends where the coronary arteries begin, without entering the heart', () => {
    const end = route(UP_THE_AORTA_TO_THE_HEART).points.at(-1)!;
    const opening = rightCoronaryArtery.points[0]!;
    expect(Math.hypot(end[0] - opening[0], end[1] - opening[1], end[2] - opening[2])).toBeLessThan(20);
    expect(field('heart')(end)).toBeGreaterThan(CATHETER_RADIUS_MM);
  });
});

describe('bronchoscope routes', () => {
  const routes = [
    ['right', TO_RIGHT_LOWER_LOBE],
    ['left', TO_LEFT_MAIN_BRONCHUS],
  ] as const;

  it('stay inside the windpipe and the bronchi, with room for the bronchoscope all round', () => {
    const airway = anyOf(field('trachea'), field('right_main_bronchus'), field('left_main_bronchus'));
    // The windpipe and each main bronchus are separate closed meshes that meet at the carina:
    // on the seam a point can be a fraction of a millimetre outside both.
    const SEAM = 0.5;
    for (const [name, controls] of routes) {
      route(controls).points.forEach(([x, y, z], i) => {
        expect(airway([x, y, z]), `${name} ${i}`).toBeLessThan(SEAM);
        const r = BRONCHOSCOPE_RADIUS_MM;
        for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as const) {
          expect(airway([x + dx * r, y + dy * r, z + dz * r]), `${name} ${i}`).toBeLessThan(SEAM);
        }
      });
    }
  });

  it('go down the windpipe from its top, then into one main bronchus each', () => {
    const spaces: Array<[string, (p: Vec3) => number]> = [
      ['windpipe', field('trachea')],
      ['right bronchus', field('right_main_bronchus')],
      ['left bronchus', field('left_main_bronchus')],
    ];
    const top = measured('trachea').points.reduce((best, p) => (p[2] > best[2] ? p : best));
    for (const [name, controls] of routes) {
      const line = route(controls);
      expect(line.points[0]).toEqual(top);
      const visited: string[] = [];
      for (const point of line.points) {
        const depths = spaces.map(([, depth]) => depth(point));
        const space = spaces[depths.indexOf(Math.min(...depths))]![0];
        if (visited.at(-1) !== space) visited.push(space);
      }
      expect(visited).toEqual(['windpipe', `${name} bronchus`]);
      expect(field(`${name}_main_bronchus`)(line.points.at(-1)!)).toBeLessThan(-BRONCHOSCOPE_RADIUS_MM);
    }
  });

  it('follow the measured middle of the windpipe and of each main bronchus', () => {
    const along = (line: Centerline, name: 'trachea' | 'right_main_bronchus' | 'left_main_bronchus') => {
      // The first cross-section of a main bronchus is at the carina, where the route is still
      // turning into it.  The right one is measured as a single tube only as far as its branch
      // to the upper lobe (the first five cross-sections); beyond that the route keeps to the
      // part that carries on down to the lower lobe.  The route into the left one stops two
      // cross-sections short of where its measurement ends.
      const points =
        name === 'trachea' ? measured(name).points : measured(name).points.slice(1, name === 'right_main_bronchus' ? 5 : -2);
      for (const point of points) expect(closestOnPolyline(line.points, point).distance, name).toBeLessThan(2.5);
    };
    const [right, left] = routes.map(([, controls]) => route(controls)) as [Centerline, Centerline];
    along(right, 'trachea');
    along(right, 'right_main_bronchus');
    along(left, 'trachea');
    along(left, 'left_main_bronchus');
  });

  it('are the same curve down to the point where the tip is drawn back to, above the carina', () => {
    const [right, left] = routes.map(([, controls]) => route(controls)) as [Centerline, Centerline];
    expect(ROUTES_PART[2]).toBeGreaterThan(ABOVE_THE_CARINA[2]);
    const shared = right.points.filter((point) => point[2] >= ROUTES_PART[2]);
    expect(shared.length).toBeGreaterThan(60);
    for (const point of shared) expect(closestOnPolyline(left.points, point).distance).toBeLessThan(0.02);
    for (const line of [right, left]) {
      expect(closestOnPolyline(line.points, ROUTES_PART).distance).toBeLessThan(0.5);
      expect(closestOnPolyline(line.points, ABOVE_THE_CARINA).distance).toBeLessThan(0.5);
    }
  });
});
