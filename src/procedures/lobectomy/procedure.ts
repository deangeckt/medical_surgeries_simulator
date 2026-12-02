/**
 * Lung lobectomy (right upper lobe): the procedure definition handed to the viewer.
 *
 * Everything shown is the model body's own anatomy.  BodyParts3D assigns each airway,
 * artery and vein branch inside the lungs to a lobe; the region model keeps those of the
 * right upper lobe as separate parts, so that they can be picked out, cut free and removed.
 * The lung tissue of each lobe is a solid shape from the earlier 3.0 release of the same body.
 * Nothing moves: the cuts are marked, and the lobe's parts fade away.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts).
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, type StructureId } from '../../regions/thorax/structures.ts';
import { normalPulmonaryArteries, normalTrunkAndRight } from '../../regions/thorax/vessels.ts';
import { closestOnPolyline, normalize, type Vec3 } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';

// ── Where the lobe is attached ───────────────────────────────────────────────────────────
// Measured from the region model (see __tests__/anatomy.test.ts, which checks each of them).

export interface CutSite {
  position: Vec3;
  /** Unit vector pointing from what stays towards the lobe. */
  normal: Vec3;
  radiusMm: number;
}

/**
 * The bronchus of the upper lobe, at the flat cut the region model divides it from the
 * right main bronchus with (pipeline/manifest/thorax.json, `cutAway`).
 */
export const BRONCHUS_CUT: CutSite = {
  position: [-26.7, -81.2, 1278.3],
  normal: normalize([-0.78, 0, 0.61]),
  radiusMm: 6.6,
};

/** The two veins of the upper lobe, side by side where they join the upper trunk of the right lung's veins. */
export const VEIN_CUT: CutSite = {
  position: [-34.2, -100.3, 1253.9],
  normal: normalize([-0.65, -0.27, 0.71]),
  radiusMm: 5.4,
};

/** A cut on the drawn right pulmonary artery, where a branch whose middle is at `branch` leaves it. */
function onRightPulmonaryArtery(branch: Vec3, radiusMm: number): CutSite {
  const hit = closestOnPolyline(normalTrunkAndRight.points, branch);
  const normal = normalize([branch[0] - hit.point[0], branch[1] - hit.point[1], branch[2] - hit.point[2]]);
  const wall = normalTrunkAndRight.radii[hit.index]!;
  return {
    position: [hit.point[0] + normal[0] * wall, hit.point[1] + normal[1] * wall, hit.point[2] + normal[2] * wall],
    normal,
    radiusMm,
  };
}
/**
 * The larger artery of the upper lobe, at the flat cut the region model divides it with: where
 * it lifts clear of the right pulmonary artery it has been running along (`cutAway` again).
 */
export const FIRST_ARTERY_CUT: CutSite = { position: [-24, -96.1, 1284.5], normal: [-1, 0, 0], radiusMm: 8.2 };
/** The second, smaller artery, where it comes out through the wall of the drawn right pulmonary artery. */
export const SECOND_ARTERY_CUT = onRightPulmonaryArtery([-36.9, -86.0, 1271.1], 3.6);

// ── Timeline ─────────────────────────────────────────────────────────────────────────────
/**
 * `motion`: 0 nothing done · 1 all three kinds of connection sealed and cut · 2 the lobe out.
 * Between 0 and 1 the cuts appear in one common order: veins, arteries, bronchus.
 */
export const veinsCut = (scene: SceneState): number => ramp(scene.motion, 0.08, 0.3);
export const arteriesCut = (scene: SceneState): number => ramp(scene.motion, 0.38, 0.62);
export const bronchusCut = (scene: SceneState): number => ramp(scene.motion, 0.7, 0.95);

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const HILUM: Vec3 = [-0.028, 0.012, -0.012];
const CAMERA = {
  front: pose([0.0, -0.02, 0.86], [0.0, -0.025, -0.02]),
  lobe: pose([-0.36, 0.1, 0.7], [-0.03, 0.0, -0.02]),
  root: pose([-0.2, 0.07, 0.36], HILUM),
  cuts: pose([-0.15, 0.06, 0.3], HILUM),
  result: pose([-0.34, 0.06, 0.74], [-0.02, -0.03, -0.02]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
const UPPER_LOBE: StructureId[] = ['right_upper_lobe_bronchus', 'right_upper_lobe_airways', 'right_upper_lobe_arteries', 'right_upper_lobe_veins'];
const REST_OF_RIGHT_LUNG: StructureId[] = ['right_lower_lobes_airways', 'right_lower_lobes_arteries', 'right_lower_lobes_veins'];
const LEFT_LUNG: StructureId[] = ['left_lung_airways', 'left_lung_arteries', 'left_lung_veins'];
/** The lung tissue: the lobe that is removed, and the four that stay. */
const LOBE_TISSUE: StructureId = 'right_upper_lobe_tissue';
const OTHER_TISSUE: StructureId[] = ['right_middle_lobe_tissue', 'right_lower_lobe_tissue', 'left_upper_lobe_tissue', 'left_lower_lobe_tissue'];
const AROUND: StructureId[] = ['heart', 'ascending_aorta', 'aortic_arch', 'descending_aorta', 'superior_vena_cava', 'pulmonary_trunk', 'left_pulmonary_artery', 'left_main_bronchus'];

const all = (ids: StructureId[], opacity: number): Partial<Record<StructureId, number>> =>
  Object.fromEntries(ids.map((id) => [id, opacity]));

/** How see-through the lung tissue is: the lobe being removed, then the others. */
const tissue = (lobe: number, others: number): Partial<Record<StructureId, number>> => ({ [LOBE_TISSUE]: lobe, ...all(OTHER_TISSUE, others) });

/** Looking at the root of the right lung: the heart and great vessels in front of it are faded. */
const ROOT_IN_VIEW = { ...all(LEFT_LUNG, 0.12), ...all(AROUND, 0.14), superior_vena_cava: 0.1, ascending_aorta: 0.08, aortic_arch: 0.08 };

const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('lungs', {
    camera: CAMERA.front,
    motion: 0,
    opacity: tissue(0.4, 0.4),
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'statpearlsLungs', 'rbhtLungSurgery', 'alaLobectomy'],
  }),
  step('lobe', {
    camera: CAMERA.lobe,
    cameraArrive: 0.7,
    motion: 0,
    opacity: { ...all(REST_OF_RIGHT_LUNG, 0.3), ...all(LEFT_LUNG, 0.2), ...all(AROUND, 0.3), right_pulmonary_artery: 0.3, trachea: 0.45, right_bronchus_trunk: 0.45, ...tissue(0.45, 0.1) },
    highlight: [...UPPER_LOBE, LOBE_TISSUE],
    duration: 3800,
    sources: ['crukLungSurgery', 'statpearlsLobectomy', 'hopkinsLobectomy', 'alaLobectomy', 'cuhCpam', 'lurieLungLesions', 'jctsCpam'],
  }),
  step('access', {
    camera: CAMERA.root,
    cameraArrive: 0.7,
    motion: 0,
    opacity: { ...ROOT_IN_VIEW, ...all(REST_OF_RIGHT_LUNG, 0.75), ...tissue(0.12, 0.06) },
    highlight: [],
    duration: 4200,
    sources: ['uclhThoracic', 'medlineplusLungSurgery', 'crukLungSurgery', 'acsSurgery', 'statpearlsLobectomy', 'uhsOpen'],
  }),
  step('divide', {
    camera: CAMERA.cuts,
    cameraArrive: 0.3,
    motion: 1,
    opacity: { ...ROOT_IN_VIEW, ...all(REST_OF_RIGHT_LUNG, 0.75), ...tissue(0.12, 0.06) },
    highlight: [],
    duration: 9000,
    sources: ['statpearlsLobectomy', 'copenhagenVats', 'ctsnetRobotic', 'jtdTeaching', 'clevelandLobectomy', 'uhsVats'],
  }),
  step('remove', {
    camera: CAMERA.cuts,
    motion: 2,
    opacity: { ...ROOT_IN_VIEW, ...all(UPPER_LOBE, 0), ...tissue(0, 0.06) },
    highlight: [],
    duration: 5200,
    sources: ['clevelandLobectomy', 'copenhagenVats', 'ctsnetRobotic', 'crukLungSurgery', 'alaLobectomy'],
  }),
  step('after', {
    camera: CAMERA.result,
    cameraArrive: 0.8,
    motion: 2,
    opacity: { ...all(UPPER_LOBE, 0), ...all(AROUND, 0.5), ...all(LEFT_LUNG, 0.4), ...tissue(0, 0.35) },
    highlight: [],
    duration: 3800,
    sources: ['uclhThoracic', 'uhbHandbook', 'rbhtLungSurgery', 'acsSurgery', 'clevelandLobectomy', 'uhsVats', 'uhsOpen', 'medlineplusLungSurgery', 'statpearlsLobectomy', 'cuhCpam'],
  }),
];

// ── Markers ──────────────────────────────────────────────────────────────────────────────
const closure = (key: string, site: CutSite, structure: StructureId, amount: (scene: SceneState) => number): MarkerDef<StructureId> => ({
  key,
  kind: 'closure',
  position: site.position,
  normal: site.normal,
  radiusMm: site.radiusMm,
  structure,
  amount,
});

const MARKERS: MarkerDef<StructureId>[] = [
  closure('veins-closed', VEIN_CUT, 'right_lower_lobes_veins', veinsCut),
  closure('first-artery-closed', FIRST_ARTERY_CUT, 'right_lower_lobes_arteries', arteriesCut),
  closure('second-artery-closed', SECOND_ARTERY_CUT, 'right_pulmonary_artery', arteriesCut),
  closure('bronchus-closed', BRONCHUS_CUT, 'right_bronchus_trunk', bronchusCut),
];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'upper',
    text: 'Upper lobe',
    tone: 'normal',
    position: [-62, -88, 1300],
    offset: [-40, -90],
    structure: 'right_upper_lobe_tissue',
    amount: duringSteps(0),
  },
  {
    key: 'middle',
    text: 'Middle lobe',
    tone: 'normal',
    position: [-57, -130, 1221],
    offset: [40, 130],
    structure: 'right_middle_lobe_tissue',
    amount: duringSteps(0),
  },
  {
    key: 'lower',
    text: 'Lower lobe',
    tone: 'normal',
    position: [-68, -51, 1192],
    offset: [-10, 140],
    structure: 'right_lower_lobe_tissue',
    amount: duringSteps(0),
  },
  {
    key: 'left',
    text: 'Left lung: two lobes',
    tone: 'normal',
    position: [72, -90, 1262],
    offset: [60, -150],
    structure: 'left_upper_lobe_tissue',
    amount: duringSteps(0),
  },
  {
    key: 'picked-out',
    text: 'Right upper lobe',
    tone: 'normal',
    position: [-62, -88, 1300],
    offset: [120, -70],
    structure: 'right_upper_lobe_tissue',
    amount: duringSteps(1),
  },
  {
    key: 'veins',
    text: 'Veins of the upper lobe',
    tone: 'normal',
    position: VEIN_CUT.position,
    offset: [120, 90],
    structure: 'right_lower_lobes_veins',
    amount: duringSteps(2, 3),
  },
  {
    key: 'arteries',
    text: 'Its two arteries',
    tone: 'normal',
    position: FIRST_ARTERY_CUT.position,
    offset: [170, -10],
    structure: 'right_upper_lobe_arteries',
    amount: duringSteps(2, 3),
  },
  {
    key: 'bronchus',
    text: 'Bronchus of the upper lobe',
    tone: 'normal',
    position: BRONCHUS_CUT.position,
    offset: [150, -110],
    structure: 'right_bronchus_trunk',
    amount: duringSteps(2, 3),
  },
  {
    key: 'stump',
    text: 'Sealed stump of the bronchus',
    tone: 'normal',
    position: BRONCHUS_CUT.position,
    offset: [150, -110],
    structure: 'right_bronchus_trunk',
    amount: duringSteps(4),
  },
  {
    key: 'arteries-sealed',
    text: 'Sealed arteries',
    tone: 'normal',
    position: FIRST_ARTERY_CUT.position,
    offset: [-70, -140],
    structure: 'right_lower_lobes_arteries',
    amount: duringSteps(4),
  },
  {
    key: 'veins-sealed',
    text: 'Sealed veins',
    tone: 'normal',
    position: VEIN_CUT.position,
    offset: [150, 90],
    structure: 'right_lower_lobes_veins',
    amount: duringSteps(4),
  },
  {
    key: 'kept',
    text: 'Middle and lower lobes, kept',
    tone: 'normal',
    position: [-75, -80, 1211],
    offset: [150, 80],
    structure: 'right_lower_lobes_airways',
    amount: duringSteps(5),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const lobectomy: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'lobectomy',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [
      ...NEVER_DRAWN,
      'the clefts (fissures) between the lobes',
      'lymph glands',
      'the chest wall and the cuts made in it',
    ],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    LOBE_TISSUE,
    ...UPPER_LOBE,
    ...OTHER_TISSUE,
    ...REST_OF_RIGHT_LUNG,
    ...LEFT_LUNG,
    'trachea',
    'right_bronchus_trunk',
    'left_main_bronchus',
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
    'ascending_aorta',
    'aortic_arch',
    'descending_aorta',
    'superior_vena_cava',
  ],
  structureNotes: STRUCTURE_NOTES,
  steps: STEPS,
  sources: SOURCES,
  review: REVIEW,
  vessels: normalPulmonaryArteries(),
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u),
});
