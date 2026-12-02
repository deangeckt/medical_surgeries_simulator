/**
 * The aorta of the coarctation walkthrough: where the narrowing is, and how its three
 * pieces (above the narrowing, the narrow section, below it) are placed at each moment.
 *
 * Lengths are millimetres along the aorta's centerline, measured from where the drawn
 * aorta starts inside the ascending aorta.  A piece is described twice over: by the stretch
 * of aorta it is made of ("material") and by the stretch of the path it currently occupies
 * ("place").  Before the repair the two are the same.
 *
 * WHAT IS SOURCED AND WHAT IS A CHOICE (also in docs/medical-accuracy.md)
 * - The path is the model body's own aorta (regions/thorax/vessels.ts).
 * - Position: just beyond the left subclavian artery (Children's Wisconsin; Torok 2015).
 * - The length cut out, the depth of the narrowing and its smooth shape are illustrative.
 * - Joining: both ends stay on the aorta's own path and slide along it until they meet,
 *   the lower one moving three times as far as the upper.  Surgeons free ("mobilise") the
 *   aorta on both sides so the ends meet without strain (Omeje 2004); how far each end
 *   really travels is not something the sources give.
 */
import { ARCH_AND_DESCENDING_AORTA, LEFT_SUBCLAVIAN_ORIGIN } from '../../regions/thorax/vessels.ts';
import {
  closestOnPolyline,
  normalize,
  polylineLength,
  splineCenterline,
  sub,
  type Centerline,
  type MutVec3,
} from '../../viewer/geometry/curve.ts';
import { mix, ramp } from '../kit.ts';

const SAMPLES = 481;
/** The whole drawn aorta, samples equally spaced along it. */
export const AORTA: Centerline = splineCenterline(ARCH_AND_DESCENDING_AORTA, SAMPLES);
export const AORTA_LENGTH = polylineLength(AORTA.points);
const SPACING = AORTA_LENGTH / (SAMPLES - 1);

/** Point on the aorta's path at a given distance along it. */
export function placeAt(arc: number): MutVec3 {
  const f = Math.min(SAMPLES - 1, Math.max(0, arc / SPACING));
  const i = Math.min(SAMPLES - 2, Math.floor(f));
  const a = AORTA.points[i]!;
  const b = AORTA.points[i + 1]!;
  const t = f - i;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
/** Direction the aorta runs in at a given distance along it (unit vector, downstream). */
export const directionAt = (arc: number): MutVec3 => normalize(sub(placeAt(arc + 0.5), placeAt(arc - 0.5)));
/** Radius of the normal aorta at a given distance along it. */
export function normalRadiusAt(arc: number): number {
  const f = Math.min(SAMPLES - 1, Math.max(0, arc / SPACING));
  const i = Math.min(SAMPLES - 2, Math.floor(f));
  return mix(AORTA.radii[i]!, AORTA.radii[i + 1]!, f - i);
}

/** Where the left subclavian artery, the last branch of the arch, leaves the aorta. */
export const SUBCLAVIAN_ARC = closestOnPolyline(AORTA.points, LEFT_SUBCLAVIAN_ORIGIN).index * SPACING;
/** The two cuts: the narrow section between them is removed. */
export const CUT_UPPER = SUBCLAVIAN_ARC + 7;
export const CUT_LOWER = SUBCLAVIAN_ARC + 23;
export const REMOVED_LENGTH = CUT_LOWER - CUT_UPPER;
export const NARROWEST_ARC = (CUT_UPPER + CUT_LOWER) / 2;
/** At its narrowest the drawn coarctation has this fraction of the normal radius. */
export const NARROWEST_FRACTION = 0.42;
/** Share of the gap closed by the upper end; the lower end, which has more free length, closes the rest. */
const UPPER_SHARE = 0.25;
/** Where the two ends meet. */
export const JOIN_ARC = CUT_UPPER + UPPER_SHARE * REMOVED_LENGTH;

/** Radius of the aorta at a point of its material, with `narrow` (0…1) of the coarctation present. */
export function radiusAt(material: number, narrow: number): number {
  const offCentre = Math.min(1, Math.abs(material - NARROWEST_ARC) / (REMOVED_LENGTH / 2));
  const bell = Math.cos((Math.PI / 2) * offCentre) ** 2;
  return normalRadiusAt(material) * (1 - (1 - NARROWEST_FRACTION) * narrow * bell);
}

/**
 * `motion`: 0–1 nothing moves · 1→2 the narrow section is cut free and lifted away ·
 * 2→3 the two ends are brought together.
 */
const lifted = (motion: number): number => ramp(motion, 1.3, 1.9);
const joined = (motion: number): number => ramp(motion, 2.08, 2.92);
/** How visible the removed section is. */
export const removedOpacity = (motion: number): number => 1 - ramp(motion, 1.62, 1.96);

/** Towards the surgeon: out to the patient's left, a little backwards and upwards (anatomical axes). */
const LIFT_DIRECTION = normalize([0.85, 0.45, 0.25]);
const LIFT_MM = 30;

/** The two ends are slightly different widths; each is eased to the width of the join over its last stretch. */
export const JOIN_RADIUS = (normalRadiusAt(CUT_UPPER) + normalRadiusAt(CUT_LOWER)) / 2;
const BLEND_MM = 14;

function piece(material: [number, number], place: [number, number], rings: number, radius: (material: number) => number): Centerline {
  const points: MutVec3[] = [];
  const radii: number[] = [];
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    points.push(placeAt(mix(place[0], place[1], t)));
    radii.push(radius(mix(material[0], material[1], t)));
  }
  return { points, radii };
}

export const UPPER_RINGS = 97;
export const LOWER_RINGS = 129;
export const REMOVED_RINGS = 33;

/** The aorta above the narrowing, heart end first; its last point is the cut. */
export function upperAorta(motion: number): Centerline {
  const j = joined(motion);
  return piece([0, CUT_UPPER], [0, mix(CUT_UPPER, JOIN_ARC, j)], UPPER_RINGS, (material) => {
    const nearCut = 1 - ramp(CUT_UPPER - material, 0, BLEND_MM);
    return mix(normalRadiusAt(material), JOIN_RADIUS, j * nearCut);
  });
}
/** The aorta below the narrowing, far end first; its last point is the cut. */
export function lowerAorta(motion: number): Centerline {
  const j = joined(motion);
  return piece([AORTA_LENGTH, CUT_LOWER], [AORTA_LENGTH, mix(CUT_LOWER, JOIN_ARC, j)], LOWER_RINGS, (material) => {
    const nearCut = 1 - ramp(material - CUT_LOWER, 0, BLEND_MM);
    return mix(normalRadiusAt(material), JOIN_RADIUS, j * nearCut);
  });
}
/** The section between the cuts: in place, then lifted away. */
export function removedSection(motion: number, narrow: number): Centerline {
  const line = piece([CUT_UPPER, CUT_LOWER], [CUT_UPPER, CUT_LOWER], REMOVED_RINGS, (material) => radiusAt(material, narrow));
  const lift = lifted(motion) * LIFT_MM;
  if (lift > 0) {
    for (const point of line.points) {
      point[0] += LIFT_DIRECTION[0] * lift;
      point[1] += LIFT_DIRECTION[1] * lift;
      point[2] += LIFT_DIRECTION[2] * lift;
    }
  }
  return line;
}
