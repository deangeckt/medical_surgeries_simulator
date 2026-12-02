/**
 * Coronary artery bypass with one vein graft to the right coronary artery: the procedure
 * definition handed to the viewer.
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import { normalPulmonaryArteries, stepOpacity } from '../../regions/thorax/vessels.ts';
import { advanced, reversed, type Centerline } from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import { SOURCES } from './sources.ts';
import {
  AORTIC_JOIN,
  AORTIC_JOIN_NORMAL,
  ARTERY_RINGS,
  CORONARY_JOIN,
  CORONARY_JOIN_NORMAL,
  GRAFT_RADIUS_AT_AORTA,
  GRAFT_RINGS,
  NARROWING_POINT,
  graft,
  narrowedArtery,
} from './vessels.ts';

// ── The narrowing appearing between "normal" and "a narrowed artery" ─────────────────────
/**
 * Step 1 shows healthy coronary arteries; on the way to step 2 the narrowing is drawn in.
 * It is a way of showing the difference: in life a narrowing builds up over years.
 */
function transitionExtras(from: number, _to: number, progress: number): Record<string, number> {
  return { narrow: from === 0 ? ramp(progress, 0.45, 0.95) : 1 };
}
const narrowed = (scene: SceneState): number => scene.extra.narrow ?? 1;

// ── The graft ────────────────────────────────────────────────────────────────────────────
/** The graft, walked from the coronary artery up to the aorta. */
const GRAFT_FROM_CORONARY: Centerline = reversed(graft);
/**
 * `motion`: 0 no graft · 1 the graft in place, sewn at both ends.
 * In between it is traced in from the coronary artery to the aorta.
 */
export const graftTraced = (motion: number): number => ramp(motion, 0.06, 0.9);

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const CAMERA = {
  front: pose([0.03, -0.01, 0.68], [0.004, -0.035, 0.02]),
  narrowing: pose([-0.04, 0.012, 0.3], [0.0, -0.016, 0.055]),
  access: pose([0.0, 0.03, 0.62], [0.002, -0.03, 0.02]),
  graft: pose([-0.19, 0.0, 0.37], [-0.004, -0.02, 0.05]),
  others: pose([0.2, 0.0, 0.52], [0.015, -0.035, 0.03]),
  result: pose([-0.1, 0.0, 0.62], [0.002, -0.03, 0.02]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('normal', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: ['right_coronary_artery', 'right_coronary_branches', 'left_coronary_artery'],
    duration: 1800,
    sources: ['bodyparts3d', 'openstaxHeart', 'teachMeAnatomy'],
  }),
  step('narrowing', {
    camera: CAMERA.narrowing,
    cameraArrive: 0.45,
    motion: 0,
    opacity: {},
    highlight: ['right_coronary_artery'],
    duration: 5200,
    sources: ['nhlbiDisease', 'bhfCabg', 'nhlbiCabg'],
  }),
  step('access', {
    camera: CAMERA.access,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 2800,
    sources: ['nhlbiDuring', 'nhsCabg', 'bhfCabg', 'nhlbiCabg', 'medlineplusCabg', 'texasHeart'],
  }),
  step('graft', {
    camera: CAMERA.graft,
    cameraArrive: 0.3,
    motion: 1,
    opacity: {},
    highlight: ['bypass_graft'],
    duration: 7200,
    sources: ['medlineplusCabg', 'ahaCabg', 'texasHeart', 'statpearlsCabg', 'cabgTechnique2021'],
  }),
  step('others', {
    camera: CAMERA.others,
    motion: 1,
    opacity: {},
    highlight: ['left_coronary_artery'],
    duration: 3000,
    sources: ['medlineplusCabg', 'statpearlsCabg', 'cabgTechnique2021', 'conduits2013', 'nhsCabg'],
  }),
  step('result', {
    camera: CAMERA.result,
    motion: 1,
    opacity: {},
    highlight: [],
    duration: 2800,
    sources: ['nhlbiDuring', 'nhlbiRecovery', 'nhsCabg', 'medlineplusCabg'],
  }),
];

// ── Markers and labels ───────────────────────────────────────────────────────────────────
const MARKERS: MarkerDef<StructureId>[] = [
  {
    key: 'coronary-join',
    kind: 'suture-ring',
    position: CORONARY_JOIN,
    normal: CORONARY_JOIN_NORMAL,
    radiusMm: graft.radii[GRAFT_RINGS - 1]! * 1.2,
    structure: 'bypass_graft',
    amount: (scene) => ramp(scene.motion, 0.04, 0.16),
  },
  {
    key: 'aortic-join',
    kind: 'suture-ring',
    position: AORTIC_JOIN,
    normal: AORTIC_JOIN_NORMAL,
    radiusMm: GRAFT_RADIUS_AT_AORTA * 1.2,
    structure: 'bypass_graft',
    amount: (scene) => ramp(scene.motion, 0.9, 1),
  },
];

const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'narrowing',
    text: 'The narrowing',
    tone: 'problem',
    position: NARROWING_POINT,
    offset: [110, -90],
    structure: 'right_coronary_artery',
    amount: (scene) => ramp(narrowed(scene), 0.6, 1) * (1 - ramp(scene.u, 1.08, 1.45)),
  },
  {
    key: 'beyond',
    text: 'Joined to the artery beyond the narrowing',
    tone: 'normal',
    position: CORONARY_JOIN,
    offset: [70, 110],
    structure: 'bypass_graft',
    amount: (scene) => ramp(scene.motion, 0.2, 0.4) * duringSteps(3)(scene),
  },
  {
    key: 'from-aorta',
    text: 'Joined to the aorta',
    tone: 'normal',
    position: AORTIC_JOIN,
    offset: [-40, -150],
    structure: 'bypass_graft',
    amount: (scene) => ramp(scene.motion, 0.92, 1) * duringSteps(3)(scene),
  },
  {
    key: 'still-there',
    text: 'The narrowing stays; blood goes round it',
    tone: 'normal',
    position: NARROWING_POINT,
    offset: [120, -70],
    structure: 'right_coronary_artery',
    amount: (scene) => ramp(scene.motion, 0.92, 1) * duringSteps(3)(scene),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const coronaryBypass: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'coronary-bypass',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [
      ...NEVER_DRAWN,
      'the veins of the heart',
      'the artery inside the chest wall that is used for the usual graft to the front of the heart',
      'the leg vein the graft is taken from',
    ],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'heart',
    'right_coronary_artery',
    'right_coronary_branches',
    'left_coronary_artery',
    'bypass_graft',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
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
      rings: ARTERY_RINGS,
      shape: (scene) => narrowedArtery(narrowed(scene)),
      opacity: stepOpacity('right_coronary_artery'),
      dynamic: true,
    },
    {
      key: 'graft',
      structure: 'bypass_graft',
      color: PALETTE.graft,
      rings: GRAFT_RINGS,
      shape: (scene) => advanced(GRAFT_FROM_CORONARY, graftTraced(scene.motion), GRAFT_RINGS),
      opacity: stepOpacity('bypass_graft'),
      dynamic: true,
    },
  ],
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u, transitionExtras),
});
