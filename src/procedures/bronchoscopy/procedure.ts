/**
 * Bronchoscopy: the procedure definition handed to the viewer.
 *
 * Nothing in the body changes in this walkthrough.  What moves is the bronchoscope: down the
 * windpipe to the carina, into the right lung, back to the carina and into the left (see
 * regions/thorax/routes.ts for the two routes and how they are checked).
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import {
  ABOVE_THE_CARINA,
  ROUTES_PART,
  ROUTE_RINGS,
  TO_LEFT_MAIN_BRONCHUS,
  TO_RIGHT_LOWER_LOBE,
  fractionNear,
  route,
} from '../../regions/thorax/routes.ts';
import { measured, normalPulmonaryArteries } from '../../regions/thorax/vessels.ts';
import { advanced, polylineLength, type Centerline, type Vec3 } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, ProcedureDefinition, Step } from '../../viewer/types.ts';
import { duringSteps, mix, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';

// ── The two routes ───────────────────────────────────────────────────────────────────────
export const RIGHT_ROUTE: Centerline = route(TO_RIGHT_LOWER_LOBE);
export const LEFT_ROUTE: Centerline = route(TO_LEFT_MAIN_BRONCHUS);

/** How far along the right route the tip is when it has just entered the windpipe. */
export const IN_UPPER_WINDPIPE = fractionNear(RIGHT_ROUTE, [-0.7, -95.4, 1348]);
/** …when it has reached the carina… */
export const AT_CARINA = fractionNear(RIGHT_ROUTE, ABOVE_THE_CARINA);
/** …and where it is drawn back to before it is turned into the left lung (the same place on both routes). */
export const PARTING = (() => {
  // The same distance from the top of the windpipe on both routes, so exactly the same point.
  const fromTop = fractionNear(RIGHT_ROUTE, ROUTES_PART) * polylineLength(RIGHT_ROUTE.points);
  return { right: fromTop / polylineLength(RIGHT_ROUTE.points), left: fromTop / polylineLength(LEFT_ROUTE.points) };
})();
/** The moment, in `motion`, at which the drawing changes from the right route to the left. */
export const TURN = 3.5;

/**
 * `motion` counts the stops of the walkthrough:
 *   0 no bronchoscope · 1 tip in the upper windpipe · 2 tip at the carina · 3 tip in the
 *   bronchus of the right lower lobe · 4 drawn back and into the left main bronchus ·
 *   5 taken out.
 * Returns the bronchoscope as it lies at that moment, or null when it is out.
 */
export function bronchoscopeAt(motion: number): Centerline | null {
  if (motion <= TURN) {
    let reach: number;
    if (motion <= 1) reach = IN_UPPER_WINDPIPE * ramp(motion, 0, 1);
    else if (motion <= 2) reach = mix(IN_UPPER_WINDPIPE, AT_CARINA, ramp(motion, 1, 2));
    else if (motion <= 3) reach = mix(AT_CARINA, 1, ramp(motion, 2, 3));
    else reach = mix(1, PARTING.right, ramp(motion, 3, TURN));
    return advanced(RIGHT_ROUTE, reach, ROUTE_RINGS);
  }
  const reach = motion <= 4 ? mix(PARTING.left, 1, ramp(motion, TURN, 4)) : 1 - ramp(motion, 4, 4.85);
  return advanced(LEFT_ROUTE, reach, ROUTE_RINGS);
}

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const CAMERA = {
  front: pose([0.02, 0.06, 0.62], [0.0, 0.035, -0.02]),
  entry: pose([0.2, 0.16, 0.4], [0.0, 0.085, -0.01]),
  carina: pose([0.12, 0.1, 0.36], [0.0, 0.05, -0.02]),
  rightLung: pose([-0.1, 0.03, 0.42], [-0.02, 0.0, -0.03]),
  leftLung: pose([0.14, 0.04, 0.42], [0.015, 0.01, -0.03]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
/** The airways the bronchoscope is inside are drawn see-through. */
const AIRWAY_OPENED: Partial<Record<StructureId, number>> = {
  trachea: 0.3,
  right_main_bronchus: 0.3,
  left_main_bronchus: 0.3,
  esophagus: 0.25,
};

const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('airways', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'nhlbiLungTests', 'alukBronch', 'medlineplusBronch'],
  }),
  step('entry', {
    camera: CAMERA.entry,
    cameraArrive: 0.6,
    motion: 1,
    opacity: AIRWAY_OPENED,
    highlight: ['bronchoscope'],
    duration: 4200,
    sources: ['glosBronch', 'merckProBronch', 'crukBronch', 'alukBronch', 'alaBronch', 'chelwestBronch', 'goshBronch', 'kidshealthNzBronch'],
  }),
  step('carina', {
    camera: CAMERA.carina,
    cameraArrive: 0.5,
    motion: 2,
    opacity: AIRWAY_OPENED,
    highlight: ['bronchoscope'],
    duration: 4600,
    sources: ['jtdScopes', 'merckHomeBronch', 'statpearlsBronch', 'dudleyBronch', 'crukBronch'],
  }),
  step('rightLung', {
    camera: CAMERA.rightLung,
    cameraArrive: 0.5,
    motion: 3,
    // The first branches inside the lung wrap round the bronchus the tip is in.
    opacity: { ...AIRWAY_OPENED, right_lung_airways: 0.35 },
    highlight: ['bronchoscope'],
    duration: 5600,
    sources: ['statpearlsBronch', 'merckProBronch', 'merckHomeBronch', 'medlineplusBronch', 'jtdScopes'],
  }),
  step('leftLung', {
    camera: CAMERA.leftLung,
    cameraArrive: 0.5,
    motion: 4,
    opacity: { ...AIRWAY_OPENED, left_lung_airways: 0.35 },
    highlight: ['bronchoscope'],
    duration: 6400,
    sources: ['statpearlsBronch', 'kidshealthNzBronch', 'medlineplusBronch', 'merckProBronch', 'merckHomeBronch', 'nhlbiLungTests', 'bodyparts3d'],
  }),
  step('after', {
    camera: CAMERA.front,
    motion: 5,
    opacity: {},
    highlight: [],
    duration: 3800,
    sources: ['alukBronch', 'crukBronch', 'glosBronch', 'alaBronch', 'dudleyBronch', 'chelwestBronch', 'medlineplusBronch', 'goshBronch', 'kidshealthNzBronch', 'merckProBronch', 'indianPediatricsScopes'],
  }),
];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
/** A point on the food pipe below the carina, where it shows between the two main bronchi. */
const FOOD_PIPE: Vec3 = measured('esophagus').points.reduce((best, p) => (Math.abs(p[2] - 1225) < Math.abs(best[2] - 1225) ? p : best));

const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'windpipe',
    text: 'Windpipe',
    tone: 'normal',
    position: [-0.7, -96, 1352],
    offset: [130, -50],
    structure: 'trachea',
    amount: duringSteps(0),
  },
  {
    key: 'food-pipe',
    text: 'Food pipe',
    tone: 'normal',
    position: FOOD_PIPE,
    offset: [90, 50],
    structure: 'esophagus',
    amount: duringSteps(0),
  },
  {
    key: 'main-bronchi',
    text: 'The two main bronchi',
    tone: 'normal',
    position: [16, -79.7, 1279.4],
    offset: [150, 20],
    structure: 'left_main_bronchus',
    amount: duringSteps(0),
  },
  {
    key: 'from-above',
    text: 'From the voice box, above',
    tone: 'normal',
    position: [-0.6, -101.8, 1392],
    offset: [120, -30],
    structure: 'bronchoscope',
    amount: duringSteps(1),
  },
  {
    key: 'carina',
    text: 'The carina, where the windpipe divides',
    tone: 'normal',
    position: [0, -84, 1290],
    offset: [90, 80],
    structure: 'trachea',
    amount: duringSteps(2),
  },
  {
    key: 'right-main',
    text: 'Right main bronchus',
    tone: 'normal',
    position: [-16, -81.1, 1277.1],
    offset: [150, -120],
    structure: 'right_main_bronchus',
    amount: duringSteps(3),
  },
  {
    key: 'lower-lobe',
    text: 'Bronchus of the right lower lobe',
    tone: 'normal',
    position: [-42, -70.1, 1225],
    offset: [150, 70],
    structure: 'right_main_bronchus',
    amount: duringSteps(3),
  },
  {
    key: 'left-main',
    text: 'Left main bronchus',
    tone: 'normal',
    position: [28, -75.5, 1265.8],
    offset: [120, -110],
    structure: 'left_main_bronchus',
    amount: duringSteps(4),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const bronchoscopy: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'bronchoscopy',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'the nose, mouth, throat and voice box', 'the tools passed through the bronchoscope'],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'bronchoscope',
    'trachea',
    'right_main_bronchus',
    'left_main_bronchus',
    'esophagus',
    'right_lung_airways',
    'left_lung_airways',
    'right_upper_lobe_tissue',
    'right_middle_lobe_tissue',
    'right_lower_lobe_tissue',
    'left_upper_lobe_tissue',
    'left_lower_lobe_tissue',
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
    'ascending_aorta',
    'aortic_arch',
    'descending_aorta',
    'superior_vena_cava',
  ],
  // The heart and the great vessels are there for whoever wants to see where the airways
  // lie among them, but they hide the airways: off until asked for.
  hiddenAtStart: [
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
  vessels: [
    ...normalPulmonaryArteries(),
    {
      key: 'bronchoscope',
      structure: 'bronchoscope',
      color: PALETTE.catheter,
      instrument: true,
      rings: ROUTE_RINGS,
      shape: (scene) => bronchoscopeAt(scene.motion),
      opacity: () => 1,
      dynamic: true,
    },
  ],
  markers: [],
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u),
});
