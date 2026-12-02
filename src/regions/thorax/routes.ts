/**
 * The ways an instrument travels through the chest, as centerlines: a catheter through the
 * blood vessels and the heart, a bronchoscope through the airways.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see frame.ts).  The routes
 * are authored, and vessels.test.ts checks that each stays inside what it travels in: a
 * catheter inside the BodyParts3D inferior vena cava, the cavities of the right atrium and
 * right ventricle, the drawn pulmonary arteries, or the aorta, and never inside the wall of
 * the heart; a bronchoscope inside the BodyParts3D windpipe and bronchi.
 *
 * A real instrument is not centred like this: it leans on the outside of each bend and is
 * steered by the operator.  The routes say which vessels, chambers and airways it passes
 * through, not where in each it lies.
 */
import { splineCenterline, type Centerline, type ControlPoint } from '../../viewer/geometry/curve.ts';

/**
 * Radius the catheter is drawn with (mm).  Diagnostic catheters are roughly 1.3 to 2 mm
 * across; this is nearer 2.4 mm so that the tube can be seen at all.
 */
export const CATHETER_RADIUS_MM = 1.2;

const at = (left: number, posterior: number, up: number): ControlPoint => ({ p: [left, posterior, up], r: CATHETER_RADIUS_MM });

/**
 * From the lowest drawn part of the inferior vena cava, through the right atrium, the
 * tricuspid valve, the right ventricle and the pulmonary valve, to the top of the
 * pulmonary trunk.  The way in from a vein in the leg lies below the model.
 */
export const TO_PULMONARY_TRUNK: ControlPoint[] = [
  at(-15.4, -115, 1098), // inferior vena cava
  at(-15.4, -115, 1150),
  at(-15.6, -114.5, 1182),
  at(-16.5, -114.5, 1198), // right atrium
  at(-13.5, -121, 1211),
  at(-7, -130, 1217), // through the tricuspid valve
  at(2, -139, 1216), // right ventricle
  at(10, -145, 1214),
  at(20, -151, 1220),
  at(27, -152, 1236), // turning up into the outflow
  at(31, -146, 1252), // through the pulmonary valve
  at(28.5, -137, 1269), // pulmonary trunk
  at(26.5, -126, 1280),
];

/** …and on into the right pulmonary artery. */
export const TO_RIGHT_PULMONARY_ARTERY: ControlPoint[] = [
  ...TO_PULMONARY_TRUNK,
  at(17, -108, 1282),
  at(4, -98, 1277),
  at(-12, -95, 1272),
  at(-26, -93, 1267),
];

/**
 * Against the flow of blood: up the descending aorta from below, round the arch, and down
 * the ascending aorta to just above the aortic valve, where the coronary arteries begin.
 * The way in from an artery in the leg lies below the model.
 */
export const UP_THE_AORTA_TO_THE_HEART: ControlPoint[] = [
  at(11.6, -90.4, 1136),
  at(14.6, -77, 1180.5),
  at(18.2, -65.3, 1227),
  at(19.3, -62, 1262),
  at(20.5, -64.5, 1284),
  at(23, -74, 1299.5),
  at(21.5, -88, 1306.5), // top of the arch
  at(16, -104, 1307),
  at(9.5, -116, 1300),
  at(6, -123.5, 1285),
  at(8, -124, 1267), // ascending aorta
  at(13.5, -121, 1251), // just above the aortic valve
];

// ── Bronchoscope ─────────────────────────────────────────────────────────────────────────

/**
 * Radius the bronchoscope is drawn with (mm): about the real size of the flexible
 * bronchoscope used in an adult, which is roughly 5 to 6 mm across.
 */
export const BRONCHOSCOPE_RADIUS_MM = 2.6;

const scope = (left: number, posterior: number, up: number): ControlPoint => ({ p: [left, posterior, up], r: BRONCHOSCOPE_RADIUS_MM });

/**
 * Down the middle of the windpipe, from its upper end to just above the point where it
 * divides (the carina).  The way in, through the nose or mouth and the voice box, lies
 * above the model.  These points are the measured centerline of the BodyParts3D trachea.
 */
const DOWN_THE_WINDPIPE: ControlPoint[] = [
  scope(-0.6, -101.8, 1390),
  scope(-0.7, -99.5, 1374),
  scope(-0.6, -96.9, 1358),
  scope(-0.7, -94.4, 1342),
  scope(-0.7, -91.4, 1326),
  scope(-0.7, -88.4, 1310),
  scope(-0.6, -86, 1300), // just above the carina
];

/** Where the tip is when the scope has reached the carina. */
export const ABOVE_THE_CARINA: readonly [number, number, number] = [-0.6, -86, 1300];
/**
 * Where the tip is pulled back to before it is turned into the other lung.  Down to here
 * the two routes below are the same curve, point for point.
 */
export const ROUTES_PART: readonly [number, number, number] = [-0.7, -89, 1313];

/** …and on into the right main bronchus and down to the branch that serves the right lower lobe. */
export const TO_RIGHT_LOWER_LOBE: ControlPoint[] = [
  ...DOWN_THE_WINDPIPE,
  scope(-4.5, -84.6, 1293),
  scope(-10, -82.8, 1285.2), // right main bronchus
  scope(-16, -81.1, 1277.1),
  scope(-22, -79.7, 1268.3),
  scope(-25.5, -78.1, 1260),
  scope(-29.5, -77.1, 1252),
  scope(-34, -74.6, 1243),
  scope(-38, -72.6, 1234), // the bronchus of the lower lobe
  scope(-42, -70.1, 1225),
  scope(-44.2, -67.9, 1216.5),
];

/** …or into the left main bronchus, which is longer and lies flatter than the right. */
export const TO_LEFT_MAIN_BRONCHUS: ControlPoint[] = [
  ...DOWN_THE_WINDPIPE,
  scope(4.5, -84.2, 1293),
  scope(10, -82, 1285.8), // left main bronchus
  scope(16, -79.7, 1279.4),
  scope(22, -77.5, 1272.3),
  scope(28, -75.5, 1265.8),
  scope(34, -74.1, 1260.3),
  scope(40, -73.1, 1255.6),
  scope(46, -73, 1252.7),
];

/** How many samples each route is drawn with. */
export const ROUTE_RINGS = 121;

export const route = (controls: readonly ControlPoint[]): Centerline => splineCenterline(controls, 241);

/** Arc-length fraction of a route at which it is closest to a point (anatomical mm). */
export function fractionNear(line: Centerline, point: readonly [number, number, number]): number {
  let best = 0;
  let nearest = Infinity;
  line.points.forEach((p, i) => {
    const d = Math.hypot(p[0] - point[0], p[1] - point[1], p[2] - point[2]);
    if (d < nearest) {
      nearest = d;
      best = i;
    }
  });
  // Samples are equally spaced by arc length.
  return best / (line.points.length - 1);
}
