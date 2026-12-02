/**
 * Coarctation of the aorta, repaired by cutting out the narrow section and joining the
 * ends: the procedure definition handed to the viewer.
 *
 * The arch and the descending aorta are drawn as tubes (see motion.ts) in place of the
 * region's meshes, so that the aorta can be shown narrowed, cut and rejoined.
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import { measured, normalPulmonaryArteries, stepOpacity } from '../../regions/thorax/vessels.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { duringSteps, pose, ramp, stepBuilder } from '../kit.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import {
  JOIN_ARC,
  JOIN_RADIUS,
  LOWER_RINGS,
  NARROWEST_ARC,
  REMOVED_RINGS,
  UPPER_RINGS,
  directionAt,
  lowerAorta,
  placeAt,
  removedOpacity,
  removedSection,
  upperAorta,
} from './motion.ts';
import { SOURCES } from './sources.ts';

// ── The narrowing appearing between "normal" and "the narrowing" ─────────────────────────
/**
 * Step 1 shows a normal aorta; on the way to step 2 the narrow section is drawn in.
 * It is a way of showing the difference.  It is not something that happens in the body:
 * a coarctation is there from before birth.
 */
function transitionExtras(from: number, _to: number, progress: number): Record<string, number> {
  return { narrow: from === 0 ? ramp(progress, 0.4, 0.92) : 1 };
}
const narrowed = (scene: SceneState): number => scene.extra.narrow ?? 1;
/** Below this the section between the cuts is still ordinary aorta. */
const VISIBLY_NARROW = 0.02;

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const SITE = [0.022, 0.036, -0.027] as const;
const CAMERA = {
  front: pose([0.03, 0.05, 0.7], [0.008, -0.01, 0.0]),
  narrowing: pose([0.42, 0.15, 0.1], SITE),
  access: pose([0.46, 0.12, -0.22], [0.02, 0.02, -0.025]),
  remove: pose([0.33, 0.1, -0.17], SITE),
  join: pose([0.32, 0.12, -0.12], SITE),
  result: pose([0.44, 0.1, 0.34], [0.014, 0.0, -0.012]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
/** The lung branches lie between the viewer and the aorta when it is seen from the left. */
const LOOK_PAST_LUNG: Partial<Record<StructureId, number>> = { left_lung_arteries: 0.2, left_lung_airways: 0.2 };

const step = stepBuilder(STEP_COPY);

export const STEPS: Step<StructureId>[] = [
  step('normal', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 1800,
    sources: ['bodyparts3d', 'cdcCoa'],
  }),
  step('narrowing', {
    camera: CAMERA.narrowing,
    cameraArrive: 0.45,
    motion: 0,
    opacity: LOOK_PAST_LUNG,
    highlight: ['aortic_narrowing'],
    duration: 5600,
    sources: ['childrenswiCoa', 'cincinnatiCoa', 'sickkidsCoa', 'ahaCoa', 'cdcCoa', 'torok2015'],
  }),
  step('access', {
    camera: CAMERA.access,
    motion: 1,
    opacity: LOOK_PAST_LUNG,
    highlight: ['aortic_narrowing'],
    duration: 3200,
    sources: ['childrensmnCoa', 'childrenswiCoa', 'sickkidsCoa', 'bostonCoa', 'omeje2004'],
  }),
  step('remove', {
    camera: CAMERA.remove,
    cameraArrive: 0.3,
    motion: 2,
    opacity: LOOK_PAST_LUNG,
    highlight: ['aortic_narrowing'],
    duration: 5200,
    sources: ['childrensmnCoa', 'chopCoa', 'medlineplusCoa', 'omeje2004'],
  }),
  step('join', {
    camera: CAMERA.join,
    motion: 3,
    opacity: LOOK_PAST_LUNG,
    highlight: [],
    duration: 5600,
    sources: ['omeje2004', 'medlineplusCoa', 'torok2015', 'cincinnatiCoa', 'bhfCoa'],
  }),
  step('result', {
    camera: CAMERA.result,
    motion: 3,
    opacity: {},
    highlight: [],
    duration: 3000,
    sources: ['childrensmnCoa', 'childrenswiCoa', 'ahaCoa', 'cdcCoa', 'medlineplusCoa', 'sickkidsCoa', 'torok2015'],
  }),
];

// ── Markers and labels ───────────────────────────────────────────────────────────────────
const MARKERS: MarkerDef<StructureId>[] = [
  {
    key: 'join-sutures',
    kind: 'suture-ring',
    position: placeAt(JOIN_ARC),
    normal: directionAt(JOIN_ARC),
    radiusMm: JOIN_RADIUS * 1.03,
    structure: 'descending_aorta',
    amount: (scene) => ramp(scene.motion, 2.9, 3),
  },
];

const subclavian = measured('left_subclavian_artery');

const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'narrow-section',
    text: 'The narrow section',
    tone: 'problem',
    position: placeAt(NARROWEST_ARC),
    offset: [90, -110],
    structure: 'aortic_narrowing',
    amount: (scene) => ramp(narrowed(scene), 0.6, 1) * (1 - ramp(scene.u, 1.08, 1.45)),
  },
  {
    key: 'left-arm-branch',
    text: 'Branch to the left arm',
    tone: 'normal',
    position: subclavian.points[Math.min(5, subclavian.points.length - 1)]!,
    offset: [40, -120],
    structure: 'arch_branches',
    amount: duringSteps(1),
  },
  {
    key: 'join',
    text: 'The two ends, sewn together',
    tone: 'normal',
    position: placeAt(JOIN_ARC),
    offset: [100, -100],
    structure: 'descending_aorta',
    amount: (scene) => ramp(scene.motion, 2.9, 3) * duringSteps(4)(scene),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
export const coarctation: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'coarctation',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'the duct, or the cord it leaves behind', 'the small arteries that leave the aorta for the chest wall'],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
    'ascending_aorta',
    'aortic_arch',
    'arch_branches',
    'aortic_narrowing',
    'descending_aorta',
    'superior_vena_cava',
    'trachea',
    'right_main_bronchus',
    'left_main_bronchus',
    'esophagus',
    'right_lung_arteries',
    'left_lung_arteries',
    'right_lung_airways',
    'left_lung_airways',
  ],
  // The airway, the food pipe and the lungs take no part in this repair: off until asked for.
  hiddenAtStart: [
    'trachea',
    'right_main_bronchus',
    'left_main_bronchus',
    'esophagus',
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
      key: 'aorta-upper',
      structure: 'aortic_arch',
      color: PALETTE.aorta,
      rings: UPPER_RINGS,
      cutEnd: true,
      shape: (scene) => upperAorta(scene.motion),
      opacity: stepOpacity('aortic_arch'),
      dynamic: true,
    },
    {
      key: 'aorta-lower',
      structure: 'descending_aorta',
      color: PALETTE.aorta,
      rings: LOWER_RINGS,
      cutEnd: true,
      shape: (scene) => lowerAorta(scene.motion),
      opacity: stepOpacity('descending_aorta'),
      dynamic: true,
    },
    {
      // While the aorta is still normal, the stretch between the future cuts is plain aorta.
      key: 'aorta-between',
      structure: 'aortic_arch',
      color: PALETTE.aorta,
      rings: REMOVED_RINGS,
      shape: (scene) => (narrowed(scene) < VISIBLY_NARROW ? removedSection(0, 0) : null),
      opacity: stepOpacity('aortic_arch'),
      dynamic: false,
    },
    {
      key: 'narrow-section',
      structure: 'aortic_narrowing',
      color: PALETTE.aorta,
      rings: REMOVED_RINGS,
      cutEnd: true,
      shape: (scene) =>
        narrowed(scene) >= VISIBLY_NARROW && removedOpacity(scene.motion) > 0.01
          ? removedSection(scene.motion, narrowed(scene))
          : null,
      opacity: (scene) => removedOpacity(scene.motion),
      dynamic: true,
    },
  ],
  markers: MARKERS,
  labels: LABELS,
  evaluate: (u) => evaluateSteps(STEPS, u, transitionExtras),
});
