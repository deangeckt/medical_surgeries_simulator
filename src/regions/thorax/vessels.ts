/**
 * Vessels of the chest that the procedures draw themselves, as tubes along centerlines,
 * instead of taking them from the region model.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see frame.ts) with the
 * vessel radius at that point.
 *
 * WHERE THE NUMBERS COME FROM
 * All of these follow centerlines measured from the BodyParts3D meshes of the same vessels
 * (pipeline/extract-landmarks.ts → landmarks.generated.json): they are the normal anatomy of
 * the model body.  vessels.test.ts checks each against its measurement.
 * - The pulmonary arteries are drawn because the procedures reshape or reconnect them.
 * - The aorta beyond the heart is drawn only by a procedure that operates on it.  The model
 *   body's arch mesh is wider than its descending aorta where the two meet; the drawn aorta
 *   tapers evenly between them instead.
 */
import landmarks from './landmarks.generated.json';
import { PALETTE, type StructureId } from './structures.ts';
import { splineCenterline, type Centerline, type ControlPoint, type MutVec3 } from '../../viewer/geometry/curve.ts';
import type { SceneState, VesselDef } from '../../viewer/types.ts';

const cp = (left: number, posterior: number, up: number, r: number): ControlPoint => ({ p: [left, posterior, up], r });

/** A centerline measured from the region model. */
export const measured = (name: keyof typeof landmarks.tubes): Centerline => ({
  points: landmarks.tubes[name].points as MutVec3[],
  radii: landmarks.tubes[name].radii,
});

// ── Pulmonary arteries ───────────────────────────────────────────────────────────────────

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

/** Where every left pulmonary artery line begins: inside the left lung hilum. */
export const LEFT_HILUM: ControlPoint[] = [cp(68, -64.8, 1243.4, 5.6), cp(62, -66.5, 1253.9, 6.2), cp(56, -69.4, 1263.3, 6.6)];

/** Normal left pulmonary artery, hilum → trunk. */
export const NORMAL_LEFT: ControlPoint[] = [
  ...LEFT_HILUM,
  cp(50, -74.4, 1270.2, 7.6),
  cp(44, -83, 1276, 8),
  cp(40, -95, 1279, 8.3),
  cp(34, -110, 1281, 8.5),
  cp(27, -124, 1281, 8.5), // inside the trunk
];

const TRUNK_RINGS = 73;
const LEFT_RINGS = 65;
/** Where the one trunk-and-right centerline is divided into the two vessels the reader sees. */
const SPLIT_RING = Math.round(0.3 * (TRUNK_RINGS - 1));

export const normalTrunkAndRight: Centerline = splineCenterline(TRUNK_AND_RIGHT, TRUNK_RINGS);
export const normalLeftArtery: Centerline = splineCenterline(NORMAL_LEFT, LEFT_RINGS);

/** A drawn vessel is as see-through as the current step makes its structure. */
export const stepOpacity =
  (structure: StructureId) =>
  (scene: SceneState): number =>
    (scene.opacity as Partial<Record<StructureId, number>>)[structure] ?? 1;

/**
 * The normal pulmonary arteries as three vessels (trunk, right branch, left branch), for a
 * procedure in which they are not operated on.  A step can make them see-through like any
 * other structure.
 */
export function normalPulmonaryArteries(): VesselDef<StructureId>[] {
  const whole = normalTrunkAndRight;
  const trunk: Centerline = { points: whole.points.slice(0, SPLIT_RING + 1), radii: whole.radii.slice(0, SPLIT_RING + 1) };
  const right: Centerline = { points: whole.points.slice(SPLIT_RING), radii: whole.radii.slice(SPLIT_RING) };
  const still = (key: string, structure: StructureId, color: string, line: Centerline): VesselDef<StructureId> => ({
    key,
    structure,
    color,
    rings: line.points.length,
    shape: () => line,
    opacity: stepOpacity(structure),
    dynamic: false,
  });
  return [
    still('trunk', 'pulmonary_trunk', PALETTE.pulmonaryArtery, trunk),
    still('right', 'right_pulmonary_artery', PALETTE.pulmonaryArtery, right),
    still('left', 'left_pulmonary_artery', PALETTE.pulmonaryArtery, normalLeftArtery),
  ];
}

// ── Coronary arteries ────────────────────────────────────────────────────────────────────

/**
 * The right coronary artery of the model body: the BodyParts3D vessel's own centerline, from
 * its opening on the aorta, forwards and to the right, down the groove between the right
 * atrium and the right ventricle, and round to the underside of the heart.  It is drawn (and
 * not taken as a mesh) so that a procedure can show a narrowing in it.
 *
 * The measurement begins a few millimetres outside the aorta, where the vessel's first full
 * cross-section is; the drawn artery is continued straight back from there into the aorta's
 * wall so that it is seen to come out of it.
 */
const CORONARY_ROOT_MM = 5;
export const rightCoronaryArtery: Centerline = (() => {
  const { points, radii } = measured('right_coronary_trunk');
  // The measured radii jump about by a few tenths of a millimetre from one cut to the next.
  const smoothed = radii.map((_, i) => {
    const window = radii.slice(Math.max(0, i - 2), i + 3);
    return window.reduce((sum, r) => sum + r, 0) / window.length;
  });
  const [first, second] = [points[0]!, points[1]!];
  const back = Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
  const opening: MutVec3 = [0, 1, 2].map((k) => first[k]! + ((first[k]! - second[k]!) / back) * CORONARY_ROOT_MM) as MutVec3;
  return splineCenterline(
    [{ p: opening, r: smoothed[0]! }, ...points.map((p, i) => ({ p, r: smoothed[i]! }))],
    193,
  );
})();

// ── Aorta ────────────────────────────────────────────────────────────────────────────────

/**
 * The aorta from the top of its ascending part, over the arch and down the chest.
 * The first two points lie inside the region's ascending aorta mesh, so the drawn vessel
 * comes out of it without a gap.
 */
export const ARCH_AND_DESCENDING_AORTA: ControlPoint[] = [
  cp(7.9, -124.5, 1266.2, 11.4), // inside the ascending aorta
  cp(5.8, -125.4, 1276.1, 11.5),
  cp(4.8, -125.4, 1286.3, 11.6),
  cp(7.2, -120.4, 1294.6, 11.8),
  cp(11.3, -114, 1301.4, 12), // the three branches leave the top of the arch from here on
  cp(15.5, -105.2, 1305, 12),
  cp(18.9, -95.5, 1305.4, 11.6),
  cp(21.7, -85.9, 1303.8, 11.1), // just beyond the left subclavian artery
  cp(23.3, -76.7, 1299.6, 10.5), // the isthmus, turning downwards
  cp(22.8, -69.6, 1293, 9.8),
  cp(20.7, -65.4, 1285, 9.2),
  cp(19.8, -63.9, 1276, 8.8),
  cp(19.4, -62.7, 1264.8, 8.5),
  cp(19.1, -62.5, 1250, 8.5),
  cp(18.2, -65.3, 1227, 8.3),
  cp(16.5, -70.6, 1203.5, 8.3),
  cp(14.6, -77, 1180.5, 8.5),
  cp(13.1, -83.5, 1158, 8.6),
  cp(11.6, -90.4, 1136, 9), // towards the diaphragm
];

/** Where the left subclavian artery, the last of the arch's three branches, leaves the arch. */
export const LEFT_SUBCLAVIAN_ORIGIN = measured('left_subclavian_artery').points[0]!;
