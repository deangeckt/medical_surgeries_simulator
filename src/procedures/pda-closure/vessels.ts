/**
 * Geometry authored for the PDA walkthrough: the open duct, the plug that closes it and
 * the route of the catheter that delivers the plug.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts)
 * with the vessel radius at that point.
 *
 * WHERE THE NUMBERS COME FROM
 * - The model body has no duct.  `DUCTUS` is authored to the published anatomy (Matsui,
 *   McCarthy & Ho 2008): it leaves the start of the left pulmonary artery, beside the
 *   division of the pulmonary trunk, and joins the underside (inner curve) of the aorta
 *   just beyond the left subclavian artery; it is funnel-shaped, wide at the aorta and
 *   narrowest at the pulmonary end.  __tests__/anatomy.test.ts enforces each of these.
 * - `THROUGH_THE_DUCT` is the route the delivery catheter takes (Rao 2024): the shared
 *   route from the inferior vena cava to the pulmonary trunk, then through the duct into
 *   the descending aorta.
 *
 * MODELLING CHOICES A CLINICIAN SHOULD KNOW ABOUT (also in docs/medical-accuracy.md)
 * - The duct spans the gap between an adult's left pulmonary artery and aorta, so it is
 *   longer (about 15 mm between the two walls) than a newborn's (7 to 11 mm), and it meets
 *   the aorta at a steeper angle than the 30 to 35 degrees described in a newborn.
 * - The plug is a schematic of a duct occluder (a body with a retention rim at the aortic
 *   end), scaled to the drawn duct.
 */
import { CATHETER_RADIUS_MM, TO_PULMONARY_TRUNK } from '../../regions/thorax/routes.ts';
import { ARCH_AND_DESCENDING_AORTA, normalLeftArtery } from '../../regions/thorax/vessels.ts';
import {
  closestOnPolyline,
  normalize,
  splineCenterline,
  sub,
  type Centerline,
  type ControlPoint,
  type MutVec3,
} from '../../viewer/geometry/curve.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

/** The open duct, pulmonary end → aortic end.  Both ends lie inside the vessel they join. */
export const DUCTUS: ControlPoint[] = [
  cp(37.5, -101, 1280.5, 2.2), // inside the start of the left pulmonary artery
  cp(33.5, -94.5, 1285.5, 2.3), // the narrowest part, at the pulmonary end
  cp(30, -89, 1288.8, 2.9),
  cp(27, -84.8, 1291.5, 3.9), // widening into the ampulla
  cp(24.6, -80.8, 1294.6, 4.7),
  cp(23.2, -78, 1298.2, 4.8), // inside the aorta
];

export const DUCT_RINGS = 49;
export const ductus: Centerline = splineCenterline(DUCTUS, DUCT_RINGS);

const at = (left: number, posterior: number, up: number): ControlPoint => cp(left, posterior, up, CATHETER_RADIUS_MM);

/** Vein → right heart → pulmonary trunk → through the duct → tip in the descending aorta. */
export const THROUGH_THE_DUCT: ControlPoint[] = [
  ...TO_PULMONARY_TRUNK,
  at(32, -113, 1281.5), // into the start of the left pulmonary artery
  at(37, -102, 1280.5),
  at(33.5, -94.5, 1285.5), // through the duct
  at(30, -89, 1288.8),
  at(27, -84.8, 1291.5),
  at(24.6, -80.8, 1294.6),
  at(22.8, -74, 1294.5), // turning down inside the aorta
  at(21, -67, 1286),
  at(19.8, -63.6, 1272),
  at(19.3, -62.6, 1254), // descending aorta
];

// ── Where the duct meets the two arteries ────────────────────────────────────────────────
const aorta = splineCenterline(ARCH_AND_DESCENDING_AORTA, 241);
const insideTube = (tube: Centerline, point: MutVec3): boolean => {
  const hit = closestOnPolyline(tube.points, point);
  return hit.distance < tube.radii[hit.index]!;
};
/** Arc length (mm) along the duct at each of its samples. */
const ductArc: number[] = ductus.points.reduce<number[]>((arc, point, i) => {
  if (i === 0) return [0];
  const previous = ductus.points[i - 1]!;
  arc.push(arc[i - 1]! + Math.hypot(point[0] - previous[0], point[1] - previous[1], point[2] - previous[2]));
  return arc;
}, []);

/** First sample of the duct outside the left pulmonary artery, and the last one outside the aorta. */
const pulmonaryMouthIndex = ductus.points.findIndex((point) => !insideTube(normalLeftArtery, point));
const aorticMouthIndex = ductus.points.findLastIndex((point) => !insideTube(aorta, point));
export const PULMONARY_MOUTH = ductus.points[pulmonaryMouthIndex]!;
export const AORTIC_MOUTH = ductus.points[aorticMouthIndex]!;
/** Length of the duct between the walls of the two arteries (mm). */
export const DUCT_LENGTH_MM = ductArc[aorticMouthIndex]! - ductArc[pulmonaryMouthIndex]!;

// ── The plug ─────────────────────────────────────────────────────────────────────────────
/** Length of the plug's body.  A real duct occluder is about 7 mm long; this one is scaled to the drawn duct. */
export const PLUG_LENGTH_MM = 10;
/** Index of the duct sample at a given distance (mm) back from the aortic mouth. */
const backFromAorta = (mm: number): number => {
  const target = ductArc[aorticMouthIndex]! - mm;
  return ductArc.findIndex((arc) => arc >= target);
};
const rimIndex = backFromAorta(1);
const tailIndex = backFromAorta(1 + PLUG_LENGTH_MM);
/** The rim sits in the wide mouth of the duct, just inside it: not out in the aorta's channel. */
export const PLUG_RIM = ductus.points[rimIndex]!;
/** The far end of the body, towards the pulmonary artery. */
export const PLUG_TAIL = ductus.points[tailIndex]!;
/** Unit vector along the plug, pointing to its rim (the aortic end). */
export const PLUG_AXIS = normalize(sub(PLUG_RIM, PLUG_TAIL));
export const PLUG_CENTRE: MutVec3 = [
  (PLUG_RIM[0] + PLUG_TAIL[0]) / 2,
  (PLUG_RIM[1] + PLUG_TAIL[1]) / 2,
  (PLUG_RIM[2] + PLUG_TAIL[2]) / 2,
];
/**
 * Radius of the body at its rim end.  The viewer tapers the body to 0.8 of this at the far
 * end and draws the rim 1.55 times as wide, which fits the mouth of the duct.
 */
export const PLUG_RADIUS_MM = 2.5;
/** Radius of the duct where the rim sits and where the body ends (mm). */
export const DUCT_RADIUS_AT_RIM = ductus.radii[rimIndex]!;
export const DUCT_RADIUS_AT_TAIL = ductus.radii[tailIndex]!;
