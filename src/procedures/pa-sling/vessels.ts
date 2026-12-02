/**
 * Centerlines of the pulmonary arteries for the pulmonary artery sling procedure.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts)
 * with the vessel radius at that point.
 *
 * WHERE THE NUMBERS COME FROM
 * - `TRUNK_AND_RIGHT` and `NORMAL_LEFT` follow the centerlines measured from the BodyParts3D
 *   pulmonary trunk, right and left pulmonary artery meshes (pipeline/extract-landmarks.ts →
 *   regions/thorax/landmarks.generated.json).  They are the normal anatomy of the model body.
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
import type { ControlPoint } from '../../viewer/geometry/curve.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

/** Pulmonary trunk continuing into the right pulmonary artery, drawn as one vessel. */
export const TRUNK_AND_RIGHT: ControlPoint[] = [
  cp(33, -144, 1254, 12), // inside the right ventricle outflow tract
  cp(28, -140, 1266, 13.5),
  cp(28, -132, 1276, 13.8),
  cp(26, -121, 1283.5, 12.5), // top of the trunk, turning backwards and to the right
  cp(19, -109, 1282.5, 11.2),
  cp(8, -100, 1278.4, 10.8),
  cp(-7, -95, 1273.3, 10.5), // crossing the midline in front of and below the carina
  cp(-22, -94.4, 1268.8, 9.2),
  cp(-34, -89.9, 1263.9, 8.5),
  cp(-43, -84.2, 1255.6, 7.7),
  cp(-52, -74.9, 1240.8, 7.3), // right lung hilum
];

/** Fixed end of every left pulmonary artery line: inside the left lung hilum. */
const LEFT_HILUM: ControlPoint[] = [cp(68, -64.8, 1243.4, 5.6), cp(62, -66.5, 1253.9, 6.2), cp(56, -69.4, 1263.3, 6.6)];

/** Normal left pulmonary artery, hilum → trunk.  Shown as a faint comparison only. */
export const NORMAL_LEFT: ControlPoint[] = [
  ...LEFT_HILUM,
  cp(50, -74.4, 1270.2, 7.6),
  cp(44, -83, 1276, 8),
  cp(40, -95, 1279, 8.3),
  cp(34, -110, 1281, 8.5),
  cp(27, -124, 1281, 8.5), // inside the trunk
];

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
