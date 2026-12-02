/**
 * Coordinate frames for the thorax region.
 *
 * "Anatomical millimetres" is the BodyParts3D source frame and the frame all hand-authored
 * geometry in this project is written in, because it reads like a CT report:
 *   [left, posterior, up]  —  +x towards the patient's left, +y towards the back,
 *                             +z towards the head, in millimetres.
 *
 * "Viewer space" is what three.js draws: metres, +x patient-left, +y up, +z anterior
 * (towards a viewer standing in front of the patient).  The mapping is a pure rotation
 * plus translation and scale, so left and right are never mirrored.
 */
export type Vec3 = readonly [number, number, number];

/** Region origin in anatomical millimetres; must match pipeline/manifest/thorax.json. */
export const ORIGIN_MM: Vec3 = [0, -105, 1260];

export function anatomicalToViewer(p: Vec3): [number, number, number] {
  return [(p[0] - ORIGIN_MM[0]) / 1000, (p[2] - ORIGIN_MM[2]) / 1000, -(p[1] - ORIGIN_MM[1]) / 1000];
}

export function viewerToAnatomical(p: Vec3): [number, number, number] {
  return [p[0] * 1000 + ORIGIN_MM[0], -p[2] * 1000 + ORIGIN_MM[1], p[1] * 1000 + ORIGIN_MM[2]];
}

/** Millimetres → viewer units (metres). */
export const MM = 0.001;
