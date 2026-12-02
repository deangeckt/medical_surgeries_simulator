/**
 * The artery, vein and ureter of the transplanted kidney, drawn by this project.
 *
 * The transplanted kidney in the region model is a copy of the model body's own left kidney,
 * moved as one rigid body to the right side of the pelvis (pipeline/manifest/abdomen.json,
 * `place`).  A kidney mesh has no vessels attached, so the three tubes that an operation joins
 * up are AUTHORED here, not measured: each leaves the hollow on the kidney's inner side and
 * runs to where the sources say it is joined.
 * - artery → the side of the right external iliac artery
 * - vein → the right external iliac vein, crossing in front of the artery to reach it
 * - ureter → the upper right of the bladder
 *
 * What was checked against the model (see __tests__/anatomy.test.ts): each starts in the
 * kidney's hollow, ends on the vessel or the bladder it is joined to, and stays clear of the
 * kidney's surface, the hip bone, the other two tubes and the iliac vessels it is not joined
 * to.  What does not fit: the model's bowel lies where the kidney and these tubes are drawn,
 * so the bowel starts switched off.
 *
 * Every point is in anatomical millimetres [left, posterior, up] with the radius at that point.
 */
import { PALETTE, type AbdomenId } from '../../regions/abdomen/structures.ts';
import { splineCenterline, tangents, type Centerline, type ControlPoint, type Vec3 } from '../../viewer/geometry/curve.ts';
import type { SceneState, VesselDef } from '../../viewer/types.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

export const DONOR_ARTERY: ControlPoint[] = [
  cp(-79.5, -126.3, 888.5, 2.7), // in the hollow of the kidney
  cp(-74, -120.5, 890, 2.7),
  cp(-68, -111, 884, 2.7),
  cp(-62, -99, 870, 2.7),
  cp(-57.3, -88.2, 857.4, 2.7), // just inside the wall of the external iliac artery
];

export const DONOR_VEIN: ControlPoint[] = [
  cp(-73.1, -129, 879.1, 3.6), // in the hollow of the kidney, below the artery
  cp(-64, -121.6, 882.3, 3.6),
  cp(-58, -108.5, 868.5, 3.6),
  cp(-52, -107.5, 850, 3.6), // passing in front of the external iliac artery
  cp(-48, -105, 839.5, 3.6),
  cp(-46.1, -98, 834, 3.6), // inside the external iliac vein
];

export const DONOR_URETER: ControlPoint[] = [
  cp(-74.9, -125.6, 873.2, 2.2), // in the hollow of the kidney, lowest of the three
  cp(-66, -116, 870, 2.2),
  cp(-52, -119.5, 862, 2.2),
  cp(-42, -122, 848, 2.2),
  cp(-34, -119, 837, 2.2),
  cp(-25, -109.5, 828.5, 2.2),
  cp(-13.5, -100, 821, 2.2), // just inside the wall of the bladder
];

const RINGS = 49;
export const donorArtery: Centerline = splineCenterline(DONOR_ARTERY, RINGS);
export const donorVein: Centerline = splineCenterline(DONOR_VEIN, RINGS);
export const donorUreter: Centerline = splineCenterline(DONOR_URETER, RINGS);

export interface Join {
  /** Where the tube passes through the wall of what it is joined to. */
  position: Vec3;
  /** Unit vector along the tube there, pointing onwards. */
  normal: Vec3;
  /** Radius of the ring of stitches drawn round the join. */
  radiusMm: number;
}

/** The join of a tube: the point measured on the model, with the tube's direction where it is nearest. */
function join(line: Centerline, position: Vec3): Join {
  let nearest = 0;
  line.points.forEach((p, i) => {
    const d = Math.hypot(p[0] - position[0], p[1] - position[1], p[2] - position[2]);
    const best = line.points[nearest]!;
    if (d < Math.hypot(best[0] - position[0], best[1] - position[1], best[2] - position[2])) nearest = i;
  });
  return { position, normal: tangents(line.points)[nearest]!, radiusMm: line.radii[nearest]! + 0.7 };
}

/** Measured on the region model: where each drawn tube crosses the surface of what it joins. */
export const ARTERY_JOIN: Join = join(donorArtery, [-57.4, -88.4, 857.6]);
export const VEIN_JOIN: Join = join(donorVein, [-46.8, -101.1, 836.1]);
export const URETER_JOIN: Join = join(donorUreter, [-14.7, -101.0, 821.8]);

type Opacity = (scene: SceneState) => number;

/** The three tubes; `vessels` says how visible the artery and vein are, `ureter` the ureter. */
export function donorVessels(vessels: Opacity, ureter: Opacity): VesselDef<AbdomenId>[] {
  return [
    { key: 'donor-artery', structure: 'donor_renal_artery', color: PALETTE.artery, rings: RINGS, shape: () => donorArtery, opacity: vessels, dynamic: false },
    { key: 'donor-vein', structure: 'donor_renal_vein', color: PALETTE.vein, rings: RINGS, shape: () => donorVein, opacity: vessels, dynamic: false },
    { key: 'donor-ureter', structure: 'donor_ureter', color: PALETTE.ureter, rings: RINGS, shape: () => donorUreter, opacity: ureter, dynamic: false },
  ];
}
