/**
 * Closing a patent ductus arteriosus by catheter: the procedure definition handed to the viewer.
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import { ROUTE_RINGS, fractionNear, route } from '../../regions/thorax/routes.ts';
import { normalPulmonaryArteries, stepOpacity } from '../../regions/thorax/vessels.ts';
import { advanced, polylineLength, type Centerline } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, mix, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';
import {
  DUCT_RINGS,
  PLUG_AXIS,
  PLUG_CENTRE,
  PLUG_LENGTH_MM,
  PLUG_RADIUS_MM,
  PLUG_RIM,
  PLUG_TAIL,
  THROUGH_THE_DUCT,
  ductus,
} from './vessels.ts';

// ── The catheter ─────────────────────────────────────────────────────────────────────────
export const DELIVERY_ROUTE: Centerline = route(THROUGH_THE_DUCT);
const ROUTE_LENGTH_MM = polylineLength(DELIVERY_ROUTE.points);
/** How far along its route the tip is when it has been drawn back out of the duct, into the pulmonary artery. */
const BACK_IN_PULMONARY_ARTERY = fractionNear(DELIVERY_ROUTE, [32, -113, 1281.5]);
const RIM_ON_ROUTE_MM = fractionNear(DELIVERY_ROUTE, PLUG_RIM) * ROUTE_LENGTH_MM;
const TAIL_ON_ROUTE_MM = fractionNear(DELIVERY_ROUTE, PLUG_TAIL) * ROUTE_LENGTH_MM;

/**
 * `motion`: 0 no catheter · 1 the catheter lies through the duct with its tip in the aorta ·
 * 2 it has been drawn back into the pulmonary artery, leaving the plug in the duct ·
 * 3 it has been taken out.
 */
export function catheterReach(motion: number): number {
  if (motion <= 1) return ramp(motion, 0, 1);
  if (motion <= 2) return mix(1, BACK_IN_PULMONARY_ARTERY, ramp(motion, 1, 2));
  return BACK_IN_PULMONARY_ARTERY * (1 - ramp(motion, 2, 2.9));
}
/** The plug appears where the catheter has uncovered it: rim first, then the body. */
export function plugOpened(motion: number): number {
  if (motion <= 1) return 0;
  if (motion >= 2) return 1;
  const tipMm = catheterReach(motion) * ROUTE_LENGTH_MM;
  return 1 - ramp(tipMm, TAIL_ON_ROUTE_MM, RIM_ON_ROUTE_MM + 2);
}

// ── The duct appearing between "normal" and "the duct that stayed open" ──────────────────
/**
 * Step 1 shows the chest without a duct, as it is once the duct has closed; step 2 adds the
 * open duct.  Fading it in is a way of pointing at it.  It is not something that happens in
 * the body: an open duct has been there since before birth.
 */
function transitionExtras(from: number, _to: number, progress: number): Record<string, number> {
  return { duct: from === 0 ? ramp(progress, 0.35, 0.9) : 1 };
}
const ductShown = (scene: SceneState): number => scene.extra.duct ?? 1;

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const DUCT_TARGET = [0.027, 0.028, -0.014] as const;
const CAMERA = {
  front: pose([0.03, 0.03, 0.68], [0.004, -0.02, 0.0]),
  duct: pose([0.27, 0.1, 0.1], DUCT_TARGET),
  choices: pose([0.31, 0.14, 0.0], DUCT_TARGET),
  catheter: pose([0.34, 0.0, 0.58], [0.008, -0.035, 0.01]),
  plug: pose([0.27, 0.09, 0.06], DUCT_TARGET),
  result: pose([0.34, 0.11, 0.16], DUCT_TARGET),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('normal', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'ahaPda'],
  }),
  step('duct', {
    camera: CAMERA.duct,
    cameraArrive: 0.45,
    motion: 0,
    opacity: { left_lung_arteries: 0.25, left_lung_airways: 0.25 },
    highlight: ['ductus_arteriosus'],
    duration: 5200,
    sources: ['ahaPda', 'medlineplusPda', 'chopPda', 'matsui2008', 'forsey2009'],
  }),
  step('choices', {
    camera: CAMERA.choices,
    motion: 0,
    opacity: { left_lung_arteries: 0.25, left_lung_airways: 0.25 },
    highlight: ['ductus_arteriosus'],
    duration: 2800,
    sources: ['ahaPda', 'medlineplusPda', 'medlineplusSurgery', 'cincinnatiPda', 'forsey2009'],
  }),
  step('catheter', {
    camera: CAMERA.catheter,
    cameraArrive: 0.35,
    motion: 1,
    opacity: {
      heart: 0.26,
      inferior_vena_cava: 0.36,
      pulmonary_trunk: 0.36,
      left_pulmonary_artery: 0.4,
      right_pulmonary_artery: 0.6,
      ductus_arteriosus: 0.5,
      aortic_arch: 0.4,
      descending_aorta: 0.4,
      left_lung_arteries: 0.25,
      left_lung_airways: 0.25,
    },
    highlight: ['catheter'],
    duration: 8200,
    sources: ['goshPda', 'rao2024', 'cincinnatiPda', 'sydneyPda'],
  }),
  step('plug', {
    camera: CAMERA.plug,
    cameraArrive: 0.4,
    motion: 2,
    opacity: {
      pulmonary_trunk: 0.4,
      left_pulmonary_artery: 0.4,
      ductus_arteriosus: 0.42,
      aortic_arch: 0.36,
      descending_aorta: 0.36,
      left_lung_arteries: 0.2,
      left_lung_airways: 0.2,
    },
    highlight: [],
    duration: 6400,
    sources: ['rao2024', 'goshPda', 'matsui2008'],
  }),
  step('result', {
    camera: CAMERA.result,
    motion: 3,
    opacity: { ductus_arteriosus: 0.5, left_lung_arteries: 0.25, left_lung_airways: 0.25 },
    highlight: [],
    duration: 4200,
    sources: ['sydneyPda', 'nicePda', 'chopPda', 'goshPda', 'ahaPda'],
  }),
];

// ── Markers and labels ───────────────────────────────────────────────────────────────────
const MARKERS: MarkerDef<StructureId>[] = [
  {
    key: 'plug',
    kind: 'plug',
    position: PLUG_CENTRE,
    normal: PLUG_AXIS,
    radiusMm: PLUG_RADIUS_MM,
    lengthMm: PLUG_LENGTH_MM,
    structure: 'ductus_arteriosus',
    amount: (scene) => plugOpened(scene.motion),
  },
];

const ductMiddle = ductus.points[Math.round(DUCT_RINGS * 0.45)]!;

const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'open-duct',
    text: 'The duct: still open between the two arteries',
    tone: 'problem',
    position: ductMiddle,
    offset: [80, -130],
    structure: 'ductus_arteriosus',
    amount: (scene) => ramp(ductShown(scene), 0.6, 1) * (1 - ramp(scene.u, 1.08, 1.45)),
  },
  {
    key: 'plug',
    text: 'The plug, with its rim in the mouth of the duct',
    tone: 'normal',
    position: PLUG_CENTRE,
    offset: [90, -140],
    structure: 'ductus_arteriosus',
    amount: (scene) => ramp(plugOpened(scene.motion), 0.9, 1) * duringSteps(4)(scene),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const pdaClosure: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'pda-closure',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [
      ...NEVER_DRAWN,
      'the valves and inner walls of the heart',
      'the nerve to the voice box, which passes under the duct',
      'the vessels of the legs',
    ],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'catheter',
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
    'ductus_arteriosus',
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
    'right_lung_airways',
    'left_lung_airways',
  ],
  structureNotes: STRUCTURE_NOTES,
  steps: STEPS,
  sources: SOURCES,
  review: REVIEW,
  vessels: [
    ...normalPulmonaryArteries(),
    {
      key: 'ductus',
      structure: 'ductus_arteriosus',
      color: PALETTE.ductus,
      rings: DUCT_RINGS,
      shape: (scene) => (ductShown(scene) > 0.005 ? ductus : null),
      opacity: (scene) => ductShown(scene) * stepOpacity('ductus_arteriosus')(scene),
      dynamic: false,
    },
    {
      key: 'delivery-catheter',
      structure: 'catheter',
      color: PALETTE.catheter,
      instrument: true,
      rings: ROUTE_RINGS,
      shape: (scene) => advanced(DELIVERY_ROUTE, catheterReach(scene.motion), ROUTE_RINGS),
      opacity: () => 1,
      dynamic: true,
    },
  ],
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u, transitionExtras),
});
