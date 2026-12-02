/**
 * The cystic artery, the gallbladder's own artery, drawn by this project.
 *
 * BodyParts3D has no cystic artery, and an operation that seals and cuts it cannot be shown
 * without one.  The route below is AUTHORED, not measured: it leaves the right-hand end of
 * the model's hepatic artery, runs down and to the right through the gap between the liver
 * and the bile ducts, and ends on the neck of the gallbladder.  That is the usual textbook
 * arrangement; in real people the origin and course of this artery differ a good deal.
 *
 * What was checked against the model (see __tests__/anatomy.test.ts): it starts inside the
 * hepatic artery, ends on the gallbladder, and stays clear of the bile ducts.  What does not
 * fit: part of it lies a few millimetres inside the model's liver outline.
 *
 * Every point is in anatomical millimetres [left, posterior, up] with the radius at that point.
 */
import { PALETTE, type AbdomenId } from '../../regions/abdomen/structures.ts';
import { slice, splineCenterline, tangents, type Centerline, type ControlPoint, type Vec3 } from '../../viewer/geometry/curve.ts';
import type { SceneState, VesselDef } from '../../viewer/types.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

export const CYSTIC_ARTERY: ControlPoint[] = [
  cp(-28, -148.5, 1111, 1.1), // inside the right-hand end of the model's hepatic artery
  cp(-32, -151.5, 1107.8, 1.1),
  cp(-36, -150.5, 1102.5, 1.0),
  cp(-39.8, -147, 1096.5, 1.0),
  cp(-41.8, -142.5, 1090.5, 0.9),
  cp(-42.3, -140.2, 1087.6, 0.9), // on the neck of the gallbladder
];

const RINGS = 41;
export const cysticArtery: Centerline = splineCenterline(CYSTIC_ARTERY, RINGS);

/** How far along the artery it is cut, as a fraction of its length.  Chosen by this project. */
export const ARTERY_CUT_AT = 0.4;
const STUMP_RINGS = 17;
const REMOVED_RINGS = 25;
/** The part that stays on the hepatic artery, and the part that leaves with the gallbladder. */
export const cysticArteryStump: Centerline = slice(cysticArtery, 0, ARTERY_CUT_AT, STUMP_RINGS);
export const cysticArteryRemoved: Centerline = slice(cysticArtery, ARTERY_CUT_AT, 1, REMOVED_RINGS);

/** Where it is cut: the point, the direction towards the gallbladder, and the radius there. */
export const ARTERY_CUT: { position: Vec3; normal: Vec3; radiusMm: number } = {
  position: cysticArteryStump.points.at(-1)!,
  normal: tangents(cysticArteryStump.points).at(-1)!,
  radiusMm: cysticArteryStump.radii.at(-1)!,
};

type Opacity = (scene: SceneState) => number;

/**
 * The artery as two vessels that meet at the cut: `staying` sets how see-through the stump
 * is, `leaving` the part that goes with the gallbladder.
 */
export function cysticArteryVessels(staying: Opacity, leaving: Opacity): VesselDef<AbdomenId>[] {
  return [
    { key: 'cystic-artery-stump', structure: 'cystic_artery', color: PALETTE.artery, rings: STUMP_RINGS, shape: () => cysticArteryStump, opacity: staying, dynamic: false },
    { key: 'cystic-artery-removed', structure: 'cystic_artery', color: PALETTE.artery, rings: REMOVED_RINGS, shape: () => cysticArteryRemoved, opacity: leaving, dynamic: false },
  ];
}
