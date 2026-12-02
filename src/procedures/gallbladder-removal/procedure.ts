/**
 * Gallbladder removal (laparoscopic cholecystectomy): the procedure definition handed to the viewer.
 *
 * The liver, gallbladder, bile ducts and their neighbours are the model body's own anatomy.
 * The region model stores the gallbladder's duct in two pieces, divided where this project
 * chose to cut it, so that one piece can stay and the other leave with the gallbladder.  The
 * gallbladder's artery is not in the model body's data and is drawn by this project
 * (./vessels.ts).  Nothing moves: the closed ends are marked, and the gallbladder fades away.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts,
 * which the abdomen shares).  Camera poses are in viewer space (metres; +x patient-left, +y up,
 * +z towards the front); the abdomen lies below the viewer's origin, which is in the chest.
 */
import { withRestOfAbdomen } from '../../regions/abdomen/region.ts';
import { NEVER_DRAWN, type AbdomenId } from '../../regions/abdomen/structures.ts';
import { normalize, type Vec3 } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';
import { ARTERY_CUT, cysticArteryVessels } from './vessels.ts';

// ── Where the gallbladder is attached ────────────────────────────────────────────────────
// Measured from the region model (see __tests__/anatomy.test.ts, which checks each of them).

export interface CutSite {
  position: Vec3;
  /** Unit vector pointing from what stays towards the gallbladder. */
  normal: Vec3;
  radiusMm: number;
}

/**
 * The cystic duct, at the flat cut the region model divides it with
 * (pipeline/manifest/abdomen.json, `cutAway`).  The duct itself is about 0.9 mm in radius
 * there; the cap that stands for the clips is drawn wider so that it can be seen.
 */
export const DUCT_CUT: CutSite = {
  position: [-25.5, -133.2, 1087.2],
  normal: normalize([-0.5, -0.5, 0.7]),
  radiusMm: 2.1,
};

/** The drawn cystic artery, where this project cuts it.  The cap is again wider than the vessel. */
export const ARTERY_CAP: CutSite = { position: ARTERY_CUT.position, normal: ARTERY_CUT.normal, radiusMm: 2.1 };

/** Points the labels are tied to. */
export const GALLBLADDER_BODY: Vec3 = [-47.5, -155.1, 1068.9];
export const MAIN_DUCT: Vec3 = [-27.5, -115.8, 1065];
/** The main duct just below where the cystic duct joins it. */
export const DUCT_BELOW_JOIN: Vec3 = [-21.5, -127.2, 1077];
export const DUCT_AT_GUT: Vec3 = [-41.5, -119.2, 1022];
export const LIVER_FRONT: Vec3 = [-70, -176, 1130];

// ── Timeline ─────────────────────────────────────────────────────────────────────────────
/**
 * `motion`: 0 nothing done · 1 the duct and the artery closed and cut · 2 the gallbladder out.
 * The two closures appear together: the sources do not give an order for them.
 */
export const closed = (scene: SceneState): number => ramp(scene.motion, 0.25, 0.8);

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const UPPER_ABDOMEN: Vec3 = [-0.02, -0.17, 0.03];
const NECK: Vec3 = [-0.03, -0.175, 0.035];
const CAMERA = {
  front: pose([-0.02, -0.15, 0.62], UPPER_ABDOMEN),
  pouch: pose([-0.1, -0.2, 0.42], [-0.035, -0.178, 0.04]),
  keyhole: pose([-0.07, -0.34, 0.29], NECK),
  neck: pose([-0.1, -0.24, 0.25], NECK),
  result: pose([-0.08, -0.2, 0.44], [-0.03, -0.182, 0.04]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
const REMOVED: AbdomenId[] = ['gallbladder', 'cystic_duct_end'];
const NEIGHBOURS: AbdomenId[] = ['stomach', 'pancreas'];

const all = (ids: AbdomenId[], opacity: number): Partial<Record<AbdomenId, number>> =>
  Object.fromEntries(ids.map((id) => [id, opacity]));

/** Looking at the neck of the gallbladder: the liver over it and the organs beside it are faded. */
const NECK_IN_VIEW = { liver: 0.14, ...all(NEIGHBOURS, 0.1), duodenum: 0.3, portal_vein: 0.55, liver_bile_ducts: 0.55 };

const step = stepBuilder<AbdomenId>(STEP_COPY);

export const STEPS: Step<AbdomenId>[] = [
  step('gallbladder', {
    camera: CAMERA.front,
    motion: 0,
    opacity: { liver: 0.32 },
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'hopkinsCholecystectomy', 'acsCholecystectomy', 'statpearlsBileDucts', 'seattleGallstones', 'statpearlsGallbladder'],
  }),
  step('stones', {
    camera: CAMERA.pouch,
    cameraArrive: 0.7,
    motion: 0,
    opacity: { liver: 0.25, ...all(NEIGHBOURS, 0.3), duodenum: 0.55 },
    highlight: ['gallbladder'],
    duration: 3800,
    sources: ['niddkGallstones', 'nhsGallstones', 'niddkTreatment', 'aapChildren', 'goshGallstones', 'seattleGallstones'],
  }),
  step('access', {
    camera: CAMERA.keyhole,
    cameraArrive: 0.7,
    motion: 0,
    opacity: { liver: 0.2, ...all(NEIGHBOURS, 0.15), duodenum: 0.4, portal_vein: 0.7 },
    highlight: [],
    duration: 4200,
    sources: ['nhsHowItsDone', 'medlineplusLaparoscopic', 'sagesPatient', 'statpearlsOperation', 'hopkinsCholecystectomy', 'glosLeaflet'],
  }),
  step('divide', {
    camera: CAMERA.neck,
    cameraArrive: 0.3,
    motion: 1,
    opacity: NECK_IN_VIEW,
    highlight: [],
    duration: 8000,
    sources: ['sagesSafeCholecystectomy', 'sagesGuideline', 'statpearlsOperation', 'statpearlsGallbladder', 'cysticArteryReview', 'cysticDuctStudy', 'medlineplusLaparoscopic', 'glosLeaflet'],
  }),
  step('remove', {
    camera: CAMERA.neck,
    motion: 2,
    opacity: { ...NECK_IN_VIEW, ...all(REMOVED, 0) },
    highlight: [],
    duration: 5200,
    sources: ['statpearlsOperation', 'goshGallstones', 'hopkinsCholecystectomy', 'nhsHowItsDone', 'acsCholecystectomy'],
  }),
  step('after', {
    camera: CAMERA.result,
    cameraArrive: 0.8,
    motion: 2,
    opacity: { liver: 0.25, ...all(NEIGHBOURS, 0.3), duodenum: 0.55, ...all(REMOVED, 0) },
    highlight: [],
    duration: 3800,
    sources: ['niddkTreatment', 'nhsRecovery', 'nhsComplications', 'medlineplusLaparoscopic', 'sagesPatient', 'sagesSafeCholecystectomy', 'sagesGuideline', 'acsCholecystectomy', 'aapSurgery', 'goshGallstones'],
  }),
];

// ── What this project draws itself ───────────────────────────────────────────────────────
const opacityOf =
  (id: AbdomenId) =>
  (scene: SceneState): number =>
    (scene.opacity as Partial<Record<AbdomenId, number>>)[id] ?? 1;
const arteryOpacity = opacityOf('cystic_artery');
const gallbladderOpacity = opacityOf('gallbladder');

const closure = (key: string, site: CutSite, structure: AbdomenId): MarkerDef<AbdomenId> => ({
  key,
  kind: 'closure',
  position: site.position,
  normal: site.normal,
  radiusMm: site.radiusMm,
  structure,
  amount: closed,
});

const MARKERS: MarkerDef<AbdomenId>[] = [closure('duct-closed', DUCT_CUT, 'cystic_duct_stump'), closure('artery-closed', ARTERY_CAP, 'cystic_artery')];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
const LABELS: LabelDef<AbdomenId>[] = [
  {
    key: 'liver',
    text: 'Liver, drawn see-through',
    tone: 'normal',
    position: LIVER_FRONT,
    offset: [50, -130],
    structure: 'liver',
    amount: duringSteps(0),
  },
  {
    key: 'gallbladder',
    text: 'Gallbladder',
    tone: 'normal',
    position: GALLBLADDER_BODY,
    offset: [-30, 120],
    structure: 'gallbladder',
    amount: duringSteps(0, 1),
  },
  {
    key: 'bile-duct',
    text: 'Main bile duct',
    tone: 'normal',
    position: MAIN_DUCT,
    offset: [130, 60],
    structure: 'hepatic_ducts',
    amount: duringSteps(0, 1),
  },
  {
    key: 'gut',
    text: 'Duodenum: bile enters the gut here',
    tone: 'normal',
    position: DUCT_AT_GUT,
    offset: [140, 55],
    structure: 'duodenum',
    amount: duringSteps(0),
  },
  {
    key: 'cystic-duct',
    text: 'Cystic duct',
    tone: 'normal',
    position: DUCT_CUT.position,
    offset: [150, -30],
    structure: 'cystic_duct_stump',
    amount: duringSteps(2, 3),
  },
  {
    key: 'cystic-artery',
    text: 'Cystic artery',
    tone: 'normal',
    position: ARTERY_CAP.position,
    offset: [-110, -120],
    structure: 'cystic_artery',
    amount: duringSteps(2, 3),
  },
  {
    key: 'leave-alone',
    text: 'Main bile duct: left alone',
    tone: 'normal',
    position: DUCT_BELOW_JOIN,
    offset: [120, 150],
    structure: 'hepatic_ducts',
    amount: duringSteps(2, 4),
  },
  {
    key: 'duct-stump',
    text: 'Duct, closed',
    tone: 'normal',
    position: DUCT_CUT.position,
    offset: [150, -30],
    structure: 'cystic_duct_stump',
    amount: duringSteps(4),
  },
  {
    key: 'artery-stump',
    text: 'Artery, closed',
    tone: 'normal',
    position: ARTERY_CAP.position,
    offset: [-110, -120],
    structure: 'cystic_artery',
    amount: duringSteps(4),
  },
  {
    key: 'straight-through',
    text: 'Bile runs straight to the gut',
    tone: 'normal',
    position: MAIN_DUCT,
    offset: [90, 80],
    structure: 'hepatic_ducts',
    amount: duringSteps(5),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const gallbladderRemoval: ProcedureDefinition<AbdomenId> = withRestOfAbdomen({
  id: 'gallbladder-removal',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'gallstones', 'the fat and tissue around the neck of the gallbladder', 'the small cuts, the gas and the instruments'],
  },
  region: 'abdomen',
  modelUrl: 'models/abdomen.glb',
  structures: [
    'gallbladder',
    'cystic_duct_end',
    'cystic_duct_stump',
    'cystic_artery',
    'hepatic_ducts',
    'liver_bile_ducts',
    'liver',
    'hepatic_artery',
    'portal_vein',
    'stomach',
    'duodenum',
    'pancreas',
    'diaphragm',
  ],
  structureNotes: STRUCTURE_NOTES,
  steps: STEPS,
  sources: SOURCES,
  review: REVIEW,
  vessels: cysticArteryVessels(arteryOpacity, (scene) => arteryOpacity(scene) * gallbladderOpacity(scene)),
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u),
});
