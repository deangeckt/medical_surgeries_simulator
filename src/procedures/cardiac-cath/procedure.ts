/**
 * Cardiac catheterization: the procedure definition handed to the viewer.
 *
 * Nothing in the body changes in this walkthrough.  What moves is the catheter: one fed up
 * a vein through the right side of the heart, then another fed up the aorta (see
 * regions/thorax/routes.ts for the two routes and how they are checked).
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import {
  ROUTE_RINGS,
  TO_RIGHT_PULMONARY_ARTERY,
  UP_THE_AORTA_TO_THE_HEART,
  fractionNear,
  route,
} from '../../regions/thorax/routes.ts';
import { normalPulmonaryArteries, rightCoronaryArtery, stepOpacity } from '../../regions/thorax/vessels.ts';
import { advanced, type Centerline } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, mix, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';

// ── The two routes ───────────────────────────────────────────────────────────────────────
export const VENOUS_ROUTE: Centerline = route(TO_RIGHT_PULMONARY_ARTERY);
export const ARTERIAL_ROUTE: Centerline = route(UP_THE_AORTA_TO_THE_HEART);

/** How far along the venous route the tip is when it is at the top of the vein, just below the heart. */
export const AT_TOP_OF_VEIN = fractionNear(VENOUS_ROUTE, [-15.5, -114.9, 1176]);
/** …and when it lies in the middle of the right ventricle. */
export const IN_RIGHT_VENTRICLE = fractionNear(VENOUS_ROUTE, [10, -145, 1214]);

/**
 * `motion` counts the stops of the walkthrough:
 *   0 no catheter · 1 tip at the top of the vein · 2 tip in the right ventricle ·
 *   3 tip in the right pulmonary artery · 4 that catheter out, another up the aorta to the
 *   heart · 5 nothing left inside.
 * Each function gives the fraction of its route a catheter covers.
 */
export function venousReach(motion: number): number {
  if (motion <= 1) return AT_TOP_OF_VEIN * ramp(motion, 0, 1);
  if (motion <= 2) return mix(AT_TOP_OF_VEIN, IN_RIGHT_VENTRICLE, ramp(motion, 1, 2));
  if (motion <= 3) return mix(IN_RIGHT_VENTRICLE, 1, ramp(motion, 2, 3));
  return 1 - ramp(motion, 3, 3.42);
}
export function arterialReach(motion: number): number {
  if (motion <= 4) return ramp(motion, 3.45, 4);
  return 1 - ramp(motion, 4, 4.8);
}

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const CAMERA = {
  front: pose([0.03, -0.01, 0.7], [0.0, -0.04, 0.01]),
  entry: pose([-0.2, -0.1, 0.56], [-0.008, -0.075, 0.015]),
  rightHeart: pose([-0.13, -0.02, 0.5], [0.0, -0.04, 0.03]),
  lungArtery: pose([0.02, 0.13, 0.52], [0.004, -0.012, 0.022]),
  arteryRoute: pose([0.68, 0.03, 0.1], [0.012, -0.03, 0.0]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
/** The heart's own arteries lie on its surface; they are faded while the reader looks inside it. */
const HEART_OPENED: Partial<Record<StructureId, number>> = {
  heart: 0.28,
  inferior_vena_cava: 0.36,
  right_coronary_artery: 0.14,
  right_coronary_branches: 0.14,
  left_coronary_artery: 0.14,
};

const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('heart', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'nhlbiCath'],
  }),
  step('entry', {
    camera: CAMERA.entry,
    cameraArrive: 0.6,
    motion: 1,
    opacity: { inferior_vena_cava: 0.36 },
    highlight: ['catheter'],
    duration: 4200,
    sources: ['nhlbiCath', 'nhlbiDuring', 'medlineplusCath', 'goshCath', 'kidshealthCath', 'catheterSizes'],
  }),
  step('rightHeart', {
    camera: CAMERA.rightHeart,
    cameraArrive: 0.45,
    motion: 2,
    opacity: HEART_OPENED,
    highlight: ['catheter'],
    duration: 5200,
    sources: ['merckPro', 'hullRightHeart', 'medlineplusCath', 'kidshealthCath'],
  }),
  step('lungArtery', {
    camera: CAMERA.lungArtery,
    cameraArrive: 0.5,
    motion: 3,
    opacity: { ...HEART_OPENED, pulmonary_trunk: 0.36, right_pulmonary_artery: 0.36, left_pulmonary_artery: 0.6 },
    highlight: ['catheter'],
    duration: 5200,
    sources: ['merckPro', 'merckPulmonary', 'nhlbiDuring'],
  }),
  step('arteryRoute', {
    camera: CAMERA.arteryRoute,
    cameraArrive: 0.5,
    motion: 4,
    opacity: {
      heart: 0.3,
      ascending_aorta: 0.34,
      aortic_arch: 0.34,
      descending_aorta: 0.34,
      pulmonary_trunk: 0.3,
      left_pulmonary_artery: 0.3,
      right_pulmonary_artery: 0.3,
      left_lung_arteries: 0.3,
    },
    highlight: ['catheter'],
    duration: 7600,
    sources: ['medlineplusLeft', 'merckPro', 'merckHome', 'nhsAngiography'],
  }),
  step('after', {
    camera: CAMERA.front,
    motion: 5,
    opacity: {},
    highlight: [],
    duration: 3600,
    sources: ['medlineplusCath', 'merckHome', 'ahaCath', 'kidshealthCath', 'goshCath'],
  }),
];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'vein',
    text: 'The large vein from the lower body',
    tone: 'normal',
    position: [-15.4, -115, 1150],
    offset: [90, 60],
    structure: 'inferior_vena_cava',
    amount: duringSteps(1),
  },
  {
    key: 'right-atrium',
    text: 'Right atrium',
    tone: 'normal',
    position: [-18, -110, 1224],
    offset: [50, -170],
    structure: 'heart',
    amount: duringSteps(2),
  },
  {
    key: 'right-ventricle',
    text: 'Right ventricle',
    tone: 'normal',
    position: [8, -147, 1212],
    offset: [70, 80],
    structure: 'heart',
    amount: duringSteps(2),
  },
  {
    key: 'lung-artery',
    text: 'Pulmonary artery, to the lungs',
    tone: 'normal',
    position: [-12, -95, 1272],
    offset: [70, -165],
    structure: 'right_pulmonary_artery',
    amount: duringSteps(3),
  },
  {
    key: 'coronaries',
    text: 'The arteries of the heart begin here',
    tone: 'normal',
    position: [13.5, -121, 1251],
    offset: [120, 60],
    structure: 'ascending_aorta',
    amount: duringSteps(4),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
const catheter = (key: string, line: Centerline, reach: (motion: number) => number) => ({
  key,
  structure: 'catheter' as const,
  color: PALETTE.catheter,
  instrument: true,
  rings: ROUTE_RINGS,
  shape: (scene: SceneState) => advanced(line, reach(scene.motion), ROUTE_RINGS),
  opacity: () => 1,
  dynamic: true,
});

export const cardiacCath: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'cardiac-cath',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'the valves and inner walls of the heart', 'the vessels of the legs, arms and neck'],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'catheter',
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
    'right_coronary_artery',
    'right_coronary_branches',
    'left_coronary_artery',
    'ascending_aorta',
    'aortic_arch',
    'arch_branches',
    'descending_aorta',
    'superior_vena_cava',
    'inferior_vena_cava',
    'trachea',
    'right_main_bronchus',
    'left_main_bronchus',
    'right_lung_arteries',
    'left_lung_arteries',
  ],
  structureNotes: STRUCTURE_NOTES,
  steps: STEPS,
  sources: SOURCES,
  review: REVIEW,
  vessels: [
    ...normalPulmonaryArteries(),
    {
      key: 'right-coronary',
      structure: 'right_coronary_artery',
      color: PALETTE.coronary,
      rings: rightCoronaryArtery.points.length,
      shape: () => rightCoronaryArtery,
      opacity: stepOpacity('right_coronary_artery'),
      dynamic: false,
    },
    catheter('venous-catheter', VENOUS_ROUTE, venousReach),
    catheter('arterial-catheter', ARTERIAL_ROUTE, arterialReach),
  ],
  markers: [],
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u),
});
