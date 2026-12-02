/**
 * Centerlines of the pulmonary arteries for the pulmonary artery sling procedure.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts)
 * with the vessel radius at that point.
 *
 * WHERE THE NUMBERS COME FROM
 * - `TRUNK_AND_RIGHT` and `NORMAL_LEFT` are the normal anatomy of the model body, shared with
 *   the other procedures of the chest (regions/thorax/vessels.ts).  They follow the
 *   centerlines measured from the BodyParts3D pulmonary trunk, right and left pulmonary
 *   artery meshes (pipeline/extract-landmarks.ts → regions/thorax/landmarks.generated.json).
 * - `SLING_LEFT` is authored.  It encodes the textbook course of an anomalous left pulmonary
 *   artery (Newman & Cho 2010): origin from the posterior wall of the right pulmonary artery
 *   to the right of the trachea, over the right main bronchus, leftward between trachea and
 *   esophagus just above the carina, then to the left lung hilum.  The anatomical invariants
 *   are enforced by __tests__/anatomy.test.ts.
 *
 * MODELLING CHOICES A CLINICIAN SHOULD KNOW ABOUT (also in docs/medical-accuracy.md)
 * - The body is an adult; an adult chest has no spare room where a sling passes, so the
 *   sling artery is drawn narrower behind the trachea than at its two ends, and the airway
 *   and esophagus are shown pushed aside by it (viewer/deform).
 * - All left-artery lines start at the same fixed point in the left lung hilum.
 */
import { LEFT_HILUM, NORMAL_LEFT, TRUNK_AND_RIGHT } from '../../regions/thorax/vessels.ts';
import type { ControlPoint } from '../../viewer/geometry/curve.ts';

export { NORMAL_LEFT, TRUNK_AND_RIGHT };

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

/** Anomalous (sling) left pulmonary artery, hilum → origin on the right pulmonary artery. */
export const SLING_LEFT: ControlPoint[] = [
  ...LEFT_HILUM,
  cp(48, -76, 1271, 6),
  cp(38, -82.5, 1278.5, 5.5),
  cp(27, -84, 1281, 4.8), // over the left main bronchus, under the aortic arch
  cp(19, -83.5, 1287, 4.2),
  cp(16, -83, 1292, 4),
  cp(11.5, -77.5, 1294.5, 4), // round the left side of the lowest trachea
  cp(2, -76.7, 1293.5, 4.3), // behind the trachea, in front of the esophagus
  cp(-4, -76.5, 1295.5, 4.5),
  cp(-10, -76.5, 1297, 4.7),
  cp(-15.5, -80, 1298, 5), // right tracheobronchial angle, above the right main bronchus
  cp(-19.5, -86, 1296, 5.3),
  cp(-21.5, -92, 1287, 5.8),
  cp(-20, -94.5, 1273, 6), // inside the right pulmonary artery (posterior-superior wall)
];

/**
 * Left pulmonary artery after the repair, hilum → new connection on the left wall of the
 * pulmonary trunk.  Authored to follow the normal artery's course over the left main
 * bronchus (see NORMAL_LEFT); sources describe the connection as on the left or
 * front-left wall "at a site approximating normal anatomy" (Sengupta 2020; Fiore 2005).
 */
export const REPAIRED_LEFT: ControlPoint[] = [
  ...LEFT_HILUM,
  cp(50, -75, 1270, 6.5),
  cp(48, -88, 1275, 6.3),
  cp(49, -104, 1277.5, 6.2),
  cp(46.5, -120, 1280.5, 6.2),
  cp(30, -130, 1280, 6.2), // inside the trunk; the vessel meets its left wall end-to-side
];
