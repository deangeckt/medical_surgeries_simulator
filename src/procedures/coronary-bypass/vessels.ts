/**
 * Geometry authored for the coronary bypass walkthrough: the narrowing in the right
 * coronary artery and the graft that carries blood round it.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts)
 * with the vessel radius at that point.
 *
 * WHERE THE NUMBERS COME FROM
 * - The right coronary artery is the model body's own (regions/thorax/vessels.ts).
 * - The narrowing is authored: a smooth dip in the artery's radius in its upper part, where
 *   the artery lies on the front of the heart.
 * - `GRAFT` is authored.  It leaves the front of the ascending aorta, lies on the surface
 *   of the heart and ends on the right coronary artery beyond the narrowing, as the sources
 *   describe a vein graft (MedlinePlus; Texas Heart Institute; AHA).
 *   __tests__/anatomy.test.ts checks that it starts inside the aorta, ends on the artery
 *   downstream of the narrowing and passes through nothing else.
 *
 * MODELLING CHOICES A CLINICIAN SHOULD KNOW ABOUT (also in docs/medical-accuracy.md)
 * - The graft is joined to the middle of the right coronary artery, on the front-right of
 *   the heart, so that it can be seen.  Right-sided grafts are usually joined further
 *   along (distal artery or its posterior descending branch).
 * - The sources do not say where on the aorta's circumference a graft is placed; the front
 *   is a choice.
 * - How tight and how long the narrowing is are illustrative.
 */
import { measured, rightCoronaryArtery } from '../../regions/thorax/vessels.ts';
import {
  closestOnPolyline,
  normalize,
  polylineLength,
  splineCenterline,
  sub,
  type Centerline,
  type ControlPoint,
  type MutVec3,
} from '../../viewer/geometry/curve.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

// ── The narrowed artery ──────────────────────────────────────────────────────────────────
export const ARTERY: Centerline = rightCoronaryArtery;
export const ARTERY_RINGS = ARTERY.points.length;
export const ARTERY_LENGTH = polylineLength(ARTERY.points);
/** Distance along the artery (mm from its opening on the aorta) of each of its samples. */
export const arteryArc = (index: number): number => (index / (ARTERY_RINGS - 1)) * ARTERY_LENGTH;

/** Middle of the narrowing, and half its length (mm along the artery). */
export const NARROWING_ARC = 48;
export const NARROWING_HALF_LENGTH = 7;
/** At its tightest the drawn narrowing has this fraction of the artery's radius. */
export const NARROWEST_FRACTION = 0.38;

/** The right coronary artery with `narrow` (0…1) of the narrowing present. */
export function narrowedArtery(narrow: number): Centerline {
  if (narrow <= 0) return ARTERY;
  const radii = ARTERY.radii.map((radius, i) => {
    const offCentre = Math.min(1, Math.abs(arteryArc(i) - NARROWING_ARC) / NARROWING_HALF_LENGTH);
    const bell = Math.cos((Math.PI / 2) * offCentre) ** 2;
    return radius * (1 - (1 - NARROWEST_FRACTION) * narrow * bell);
  });
  return { points: ARTERY.points, radii };
}
export const NARROWING_POINT = ARTERY.points[Math.round((NARROWING_ARC / ARTERY_LENGTH) * (ARTERY_RINGS - 1))]!;

// ── The graft ────────────────────────────────────────────────────────────────────────────
/** Aorta → coronary artery.  The first point lies inside the aorta, the last on the artery. */
export const GRAFT: ControlPoint[] = [
  cp(4.5, -130, 1271, 2.2), // inside the ascending aorta
  cp(1, -138.5, 1271, 2.2), // out through its front wall
  cp(-4.5, -149, 1266, 2.2),
  cp(-11.5, -158, 1253, 2.1), // over the front of the right side of the heart
  cp(-16, -162.5, 1239, 2),
  cp(-17.5, -163.3, 1227, 1.9),
  cp(-16.3, -161.8, 1220.5, 1.8),
  cp(-14.5, -159.4, 1218.4, 1.8), // on the right coronary artery
];
export const GRAFT_RINGS = 81;
export const graft: Centerline = splineCenterline(GRAFT, GRAFT_RINGS);

/** Where the graft meets the coronary artery, and how far along the artery that is. */
export const CORONARY_JOIN = graft.points[GRAFT_RINGS - 1]!;
export const CORONARY_JOIN_ARC = arteryArc(closestOnPolyline(ARTERY.points, CORONARY_JOIN).index);
export const CORONARY_JOIN_NORMAL = normalize(sub(graft.points[GRAFT_RINGS - 4]!, CORONARY_JOIN));

/** Where the graft comes out through the wall of the aorta (from the aorta's measured centerline and radius). */
const ascending = measured('ascending_aorta');
const aorticJoinIndex = graft.points.findIndex((point) => {
  const hit = closestOnPolyline(ascending.points, point);
  return hit.distance >= ascending.radii[hit.index]!;
});
export const AORTIC_JOIN: MutVec3 = graft.points[aorticJoinIndex]!;
export const AORTIC_JOIN_NORMAL = normalize(sub(graft.points[aorticJoinIndex + 3]!, AORTIC_JOIN));
export const GRAFT_RADIUS_AT_AORTA = graft.radii[aorticJoinIndex]!;
