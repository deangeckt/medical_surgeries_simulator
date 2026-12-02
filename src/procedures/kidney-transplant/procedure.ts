/**
 * Kidney transplant (the operation on the person who receives the kidney): the procedure
 * definition handed to the viewer.
 *
 * The person's own kidneys, vessels, ureters, bladder and hip bones are the model body's
 * anatomy.  The transplanted kidney is a copy of the model's own left kidney, set down low on
 * the right by this project (pipeline/manifest/abdomen.json, `place`), and its artery, vein
 * and ureter are drawn by this project (./vessels.ts).  Nothing in the body moves: the new
 * kidney and then its three connections appear.
 *
 * Every point is in anatomical millimetres [left, posterior, up] (see regions/thorax/frame.ts,
 * which the abdomen shares).  Camera poses are in viewer space (metres; +x patient-left, +y up,
 * +z towards the front); the abdomen lies below the viewer's origin, which is in the chest.
 */
import { withRestOfAbdomen } from '../../regions/abdomen/region.ts';
import { NEVER_DRAWN, type AbdomenId } from '../../regions/abdomen/structures.ts';
import type { Vec3 } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';
import { ARTERY_JOIN, URETER_JOIN, VEIN_JOIN, donorVessels, type Join } from './vessels.ts';

// ── Points the labels are tied to ────────────────────────────────────────────────────────
// Measured from the region model (see __tests__/anatomy.test.ts, which checks each of them).
export const RIGHT_KIDNEY: Vec3 = [-62, -90, 1035];
export const LEFT_KIDNEY: Vec3 = [66, -80, 1050];
export const AORTA: Vec3 = [8.1, -126.8, 1000.9];
export const VENA_CAVA: Vec3 = [-12.8, -122.4, 999.6];
export const LEFT_URETER: Vec3 = [30.5, -108.6, 897.9];
export const BLADDER: Vec3 = [2.2, -86.1, 814.1];
/** Inside the transplanted kidney, towards its front. */
export const NEW_KIDNEY: Vec3 = [-88, -140, 880];
/** The right external iliac artery, below where the new kidney's artery joins it. */
export const ILIAC_ARTERY: Vec3 = [-57.1, -92, 844.9];

// ── Timeline ─────────────────────────────────────────────────────────────────────────────
/**
 * `motion`: 0 nothing done · 1 the new kidney in place · 2 its artery and vein joined ·
 * 3 its ureter joined to the bladder.
 */
export const kidneyPlaced = (scene: SceneState): number => ramp(scene.motion, 0.1, 0.8);
export const vesselsDrawn = (scene: SceneState): number => ramp(scene.motion, 1.1, 1.6);
export const vesselsJoined = (scene: SceneState): number => ramp(scene.motion, 1.55, 1.9);
export const ureterDrawn = (scene: SceneState): number => ramp(scene.motion, 2.1, 2.6);
export const ureterJoined = (scene: SceneState): number => ramp(scene.motion, 2.55, 2.9);

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const WHOLE: Vec3 = [-0.02, -0.33, 0.02];
const CAMERA = {
  kidneys: pose([0, -0.22, 0.84], [0, -0.31, 0.02]),
  whole: pose([-0.16, -0.29, 0.8], WHOLE),
  place: pose([-0.24, -0.28, 0.62], [-0.03, -0.35, 0.01]),
  joins: pose([0.045, -0.32, 0.36], [-0.065, -0.4, 0.0]),
  bladder: pose([0.065, -0.34, 0.38], [-0.04, -0.42, 0.0]),
  result: pose([-0.12, -0.28, 0.82], WHOLE),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
const NEW: AbdomenId[] = ['donor_kidney', 'donor_renal_artery', 'donor_renal_vein', 'donor_ureter'];
const OWN_KIDNEYS: AbdomenId[] = [
  'right_kidney',
  'left_kidney',
  'right_renal_artery',
  'left_renal_artery',
  'right_renal_vein',
  'left_renal_vein',
  'right_ureter',
  'left_ureter',
];

const all = (ids: AbdomenId[], opacity: number): Partial<Record<AbdomenId, number>> =>
  Object.fromEntries(ids.map((id) => [id, opacity]));

const step = stepBuilder<AbdomenId>(STEP_COPY);

export const STEPS: Step<AbdomenId>[] = [
  step('kidneys', {
    camera: CAMERA.kidneys,
    motion: 0,
    opacity: { donor_kidney: 0 },
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'niddkKidneys', 'clevelandRenalArtery', 'clevelandRenalVein'],
  }),
  step('failure', {
    camera: CAMERA.whole,
    cameraArrive: 0.7,
    motion: 0,
    opacity: { donor_kidney: 0 },
    highlight: ['right_kidney', 'left_kidney'],
    duration: 3800,
    sources: ['nkfTransplant', 'niddkTransplant', 'nhsbtLivingDonor', 'nhsbtMedicines', 'infokidTransplant', 'nationwideChildren'],
  }),
  step('place', {
    camera: CAMERA.place,
    cameraArrive: 0.5,
    motion: 1,
    opacity: all(OWN_KIDNEYS, 0.55),
    highlight: ['donor_kidney'],
    duration: 5200,
    sources: ['nhsbtSurgery', 'niddkTransplant', 'nkfTransplant', 'cuhGuide', 'plymouthOperation', 'eauGuideline', 'bausLeaflet', 'infokidProcedure', 'statpearlsTransplant'],
  }),
  step('vessels', {
    camera: CAMERA.joins,
    cameraArrive: 0.4,
    motion: 2,
    opacity: all(OWN_KIDNEYS, 0.4),
    highlight: [],
    duration: 7000,
    sources: ['hopkinsTransplant', 'eauGuideline', 'statpearlsTransplant', 'medlineplusTransplant', 'bausLeaflet', 'plymouthOperation', 'nhsbtSurgery'],
  }),
  step('ureter', {
    camera: CAMERA.bladder,
    cameraArrive: 0.4,
    motion: 3,
    opacity: all(OWN_KIDNEYS, 0.4),
    highlight: [],
    duration: 6000,
    sources: ['nhsbtSurgery', 'hopkinsTransplant', 'bausLeaflet', 'cuhGuide', 'eauGuideline', 'infokidProcedure', 'medlineplusTransplant', 'niddkTransplant'],
  }),
  step('after', {
    camera: CAMERA.result,
    cameraArrive: 0.8,
    motion: 3,
    opacity: {},
    highlight: [],
    duration: 3800,
    sources: [
      'nhsbtLivingDonor',
      'nhsbtDelayed',
      'nhsbtRecovery',
      'nhsbtFaqs',
      'nhsbtMedicines',
      'nhsbtEarlyRisks',
      'nhsbtLaterRisks',
      'niddkTransplant',
      'nkfTransplant',
      'infokidTransplant',
      'infokidProcedure',
      'infokidRisks',
      'paediatricSurgery',
      'paediatricSeries',
    ],
  }),
];

// ── What this project draws itself ───────────────────────────────────────────────────────
const sutureRing = (key: string, site: Join, structure: AbdomenId, amount: (scene: SceneState) => number): MarkerDef<AbdomenId> => ({
  key,
  kind: 'suture-ring',
  position: site.position,
  normal: site.normal,
  radiusMm: site.radiusMm,
  structure,
  amount,
});

const MARKERS: MarkerDef<AbdomenId>[] = [
  sutureRing('artery-joined', ARTERY_JOIN, 'donor_renal_artery', vesselsJoined),
  sutureRing('vein-joined', VEIN_JOIN, 'donor_renal_vein', vesselsJoined),
  sutureRing('ureter-joined', URETER_JOIN, 'donor_ureter', ureterJoined),
];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
const LABELS: LabelDef<AbdomenId>[] = [
  {
    key: 'right-kidney',
    text: 'Right kidney',
    tone: 'normal',
    position: RIGHT_KIDNEY,
    offset: [-30, -110],
    structure: 'right_kidney',
    amount: duringSteps(0),
  },
  {
    key: 'left-kidney',
    text: 'Left kidney',
    tone: 'normal',
    position: LEFT_KIDNEY,
    offset: [40, -110],
    structure: 'left_kidney',
    amount: duringSteps(0),
  },
  {
    key: 'aorta',
    text: 'Aorta',
    tone: 'normal',
    position: AORTA,
    offset: [120, 90],
    structure: 'abdominal_aorta',
    amount: duringSteps(0),
  },
  {
    key: 'vena-cava',
    text: 'Inferior vena cava',
    tone: 'normal',
    position: VENA_CAVA,
    offset: [-60, 150],
    structure: 'inferior_vena_cava',
    amount: duringSteps(0),
  },
  {
    key: 'ureter',
    text: 'Ureter',
    tone: 'normal',
    position: LEFT_URETER,
    offset: [130, 20],
    structure: 'left_ureter',
    amount: duringSteps(0),
  },
  {
    key: 'bladder',
    text: 'Bladder',
    tone: 'normal',
    position: BLADDER,
    offset: [130, -20],
    structure: 'urinary_bladder',
    amount: duringSteps(0),
  },
  {
    key: 'new-kidney',
    text: 'New kidney',
    tone: 'normal',
    position: NEW_KIDNEY,
    offset: [-20, 150],
    structure: 'donor_kidney',
    amount: (scene) => duringSteps(2)(scene) * kidneyPlaced(scene),
  },
  {
    key: 'own-kidneys',
    text: 'Own kidneys stay',
    tone: 'normal',
    position: RIGHT_KIDNEY,
    offset: [-20, 120],
    structure: 'right_kidney',
    amount: duringSteps(2),
  },
  {
    key: 'new-artery',
    text: 'Artery of the new kidney',
    tone: 'normal',
    position: ARTERY_JOIN.position,
    offset: [90, -130],
    structure: 'donor_renal_artery',
    amount: (scene) => duringSteps(3)(scene) * vesselsDrawn(scene),
  },
  {
    key: 'new-vein',
    text: 'Vein of the new kidney',
    tone: 'normal',
    position: VEIN_JOIN.position,
    offset: [85, -10],
    structure: 'donor_renal_vein',
    amount: (scene) => duringSteps(3)(scene) * vesselsDrawn(scene),
  },
  {
    key: 'iliac',
    text: 'Iliac artery, on its way to the leg',
    tone: 'normal',
    position: ILIAC_ARTERY,
    offset: [30, 150],
    structure: 'iliac_arteries',
    amount: duringSteps(3),
  },
  {
    key: 'new-ureter',
    text: 'Ureter of the new kidney',
    tone: 'normal',
    position: URETER_JOIN.position,
    offset: [50, -150],
    structure: 'donor_ureter',
    amount: (scene) => duringSteps(4)(scene) * ureterDrawn(scene),
  },
  {
    key: 'bladder-join',
    text: 'Bladder',
    tone: 'normal',
    position: BLADDER,
    offset: [70, 90],
    structure: 'urinary_bladder',
    amount: duringSteps(4),
  },
  {
    key: 'three-kidneys',
    text: 'New kidney',
    tone: 'normal',
    position: NEW_KIDNEY,
    offset: [-10, -130],
    structure: 'donor_kidney',
    amount: duringSteps(5),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
const opacityOf =
  (id: AbdomenId) =>
  (scene: SceneState): number =>
    (scene.opacity as Partial<Record<AbdomenId, number>>)[id] ?? 1;
const arteryOpacity = opacityOf('donor_renal_artery');
const ureterOpacity = opacityOf('donor_ureter');

export const kidneyTransplant: ProcedureDefinition<AbdomenId> = withRestOfAbdomen({
  id: 'kidney-transplant',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'the stent in the new ureter', 'the cut, the catheter and the drain', 'the donor and the operation on the donor'],
  },
  region: 'abdomen',
  modelUrl: 'models/abdomen.glb',
  structures: [...NEW, ...OWN_KIDNEYS, 'urinary_bladder', 'abdominal_aorta', 'inferior_vena_cava', 'iliac_arteries', 'iliac_veins', 'pelvic_bones'],
  structureNotes: STRUCTURE_NOTES,
  steps: STEPS,
  sources: SOURCES,
  review: REVIEW,
  vessels: donorVessels(
    (scene) => arteryOpacity(scene) * vesselsDrawn(scene),
    (scene) => ureterOpacity(scene) * ureterDrawn(scene),
  ),
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u),
});
