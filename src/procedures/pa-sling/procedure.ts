/**
 * Pulmonary artery sling repair: the procedure definition handed to the viewer.
 *
 * Camera poses are in viewer space (metres; +x patient-left, +y up, +z towards the front).
 */
import landmarks from '../../regions/thorax/landmarks.generated.json';
import { withRestOfChest } from '../../regions/thorax/rest.ts';
import { NEVER_DRAWN, PALETTE, type StructureId } from '../../regions/thorax/structures.ts';
import {
  closestOnPolyline,
  normalize,
  slice,
  splineCenterline,
  sub,
  type Centerline,
  type MutVec3,
  type Vec3,
} from '../../viewer/geometry/curve.ts';
import { evaluateSteps } from '../../viewer/timeline/evaluate.ts';
import type { LabelDef, MarkerDef, Pose, ProcedureDefinition, SceneState, Step } from '../../viewer/types.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST, DISCLAIMER, PROCEDURE_TITLE, REVIEW, STEP_COPY, STRUCTURE_NOTES } from './content.en.ts';
import {
  LPA_RINGS,
  REPAIRED_CENTERLINE,
  SLING_CENTERLINE,
  lpaShape,
} from './motion.ts';
import { SOURCES } from './sources.ts';
import { NORMAL_LEFT, TRUNK_AND_RIGHT } from './vessels.ts';

const TRUNK_RINGS = 73;
export const trunkAndRight: Centerline = splineCenterline(TRUNK_AND_RIGHT, TRUNK_RINGS);
export const normalLeft: Centerline = splineCenterline(NORMAL_LEFT, LPA_RINGS);
/**
 * The trunk and the right branch are one continuous centerline, drawn as two vessels that
 * meet at this ring so each can be named, highlighted and hidden on its own.
 */
const SPLIT_RING = Math.round(0.3 * (TRUNK_RINGS - 1));
const trunkPart: Centerline = {
  points: trunkAndRight.points.slice(0, SPLIT_RING + 1),
  radii: trunkAndRight.radii.slice(0, SPLIT_RING + 1),
};
const rightPart: Centerline = {
  points: trunkAndRight.points.slice(SPLIT_RING),
  radii: trunkAndRight.radii.slice(SPLIT_RING),
};

// ── Cameras ──────────────────────────────────────────────────────────────────────────────
const pose = (position: Vec3, target: Vec3): Pose => ({ position, target });
const CAMERA = {
  front: pose([0.03, 0.06, 0.62], [0.01, 0.012, 0]),
  slingFromBehind: pose([-0.03, 0.25, -0.31], [0, 0.03, -0.02]),
  access: pose([-0.06, 0.1, 0.6], [0.01, 0.012, 0]),
  detach: pose([-0.31, 0.14, 0.09], [-0.018, 0.022, -0.006]),
  free: pose([0.14, 0.27, -0.31], [0.012, 0.03, -0.02]),
  reconnect: pose([0.36, 0.17, 0.33], [0.03, 0.02, 0]),
  result: pose([0.12, 0.09, 0.6], [0.012, 0.012, 0]),
};

// ── Steps ────────────────────────────────────────────────────────────────────────────────
/** See-through layers used whenever the view is from behind. */
const LOOK_PAST_BACK: Partial<Record<StructureId, number>> = {
  esophagus: 0.24,
  descending_aorta: 0.26,
  aortic_arch: 0.42,
};

function step(
  id: keyof typeof STEP_COPY & string,
  settings: Pick<Step<StructureId>, 'camera' | 'cameraHold' | 'cameraArrive' | 'motion' | 'opacity' | 'highlight' | 'duration' | 'sources'>,
): Step<StructureId> {
  const copy = STEP_COPY[id]!;
  return { id, title: copy.title, body: copy.body, hint: copy.hint, caveat: copy.caveat, notShown: copy.notShown, ...settings };
}

export const STEPS: Step<StructureId>[] = [
  step('normal', {
    camera: CAMERA.front,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 1800,
    sources: ['wikipediaAnatomy', 'bodyparts3d'],
  }),
  step('sling', {
    camera: CAMERA.slingFromBehind,
    // Hold the front view briefly while the normal branch fades to an outline, then move
    // round to the back early, so the artery is watched being traced in from behind.
    cameraHold: 0.07,
    cameraArrive: 0.5,
    motion: 0,
    opacity: LOOK_PAST_BACK,
    highlight: ['left_pulmonary_artery'],
    duration: 8200,
    sources: ['newman2010', 'hirsig2018'],
  }),
  step('access', {
    camera: CAMERA.access,
    motion: 0,
    opacity: {},
    highlight: [],
    duration: 2600,
    sources: ['backer2012', 'childrenswi', 'sicim2025'],
  }),
  step('detach', {
    camera: CAMERA.detach,
    motion: 1,
    // Seen from the patient's right: the vein in front and the lung branches are faded out.
    opacity: { ...LOOK_PAST_BACK, superior_vena_cava: 0.22, right_lung_arteries: 0.15, right_lung_airways: 0.15 },
    highlight: ['left_pulmonary_artery'],
    duration: 4200,
    sources: ['childrenswi', 'sicim2025', 'backer2012'],
  }),
  step('free', {
    camera: CAMERA.free,
    motion: 2,
    opacity: LOOK_PAST_BACK,
    highlight: ['left_pulmonary_artery'],
    duration: 5600,
    sources: ['backer1992', 'childrenswi'],
  }),
  step('reconnect', {
    camera: CAMERA.reconnect,
    motion: 3,
    opacity: { aortic_arch: 0.5, left_lung_arteries: 0.4, left_lung_airways: 0.4 },
    highlight: ['left_pulmonary_artery'],
    duration: 6400,
    sources: ['backer1992', 'sengupta2020', 'fiore2005', 'recco2026'],
  }),
  step('result', {
    camera: CAMERA.result,
    motion: 3,
    opacity: {},
    highlight: [],
    duration: 2600,
    sources: ['backer2012', 'yong2019', 'newman2010'],
  }),
];

const ramp = (value: number, from: number, to: number): number => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

// ── From "normal" to "sling": showing what is wrong ──────────────────────────────────────
/**
 * The change from step 1 to step 2 is told in order, so the difference is seen rather than
 * swapped in:
 *   1. the normal left branch fades to a faint outline ("where it normally runs");
 *   2. the view moves round to the back;
 *   3. seen from there, the sling artery is traced from where it wrongly starts, over the
 *      right bronchus, behind the windpipe, to the left lung;
 *   4. the windpipe and food pipe give way as the artery reaches them.
 * Tracing the artery in is a way of showing its route.  It is not something that happens
 * in the body: a sling is there from before birth.
 */
const GHOST_OPACITY = 0.4;
function transitionExtras(from: number, to: number, progress: number): Record<string, number> {
  if (from === 0 && to === 1) {
    return {
      normal: 1 - (1 - GHOST_OPACITY) * ramp(progress, 0.02, 0.16),
      // Tracing starts once the view is most of the way round (the camera arrives at 0.5).
      grow: ramp(progress, 0.4, 0.97),
      explain: ramp(progress, 0.1, 0.24),
    };
  }
  if (from === 1) {
    return { normal: GHOST_OPACITY * (1 - ramp(progress, 0, 0.5)), grow: 1, explain: 1 - ramp(progress, 0, 0.3) };
  }
  return { normal: 0, grow: 1, explain: 0 };
}
/** How much of the sling artery has been traced in, 0…1. */
const grown = (scene: SceneState): number => scene.extra.grow ?? 1;
/** Opacity of the normal left branch: 1 in step 1, a faint outline in step 2, then gone. */
const normalOpacity = (scene: SceneState): number => scene.extra.normal ?? 0;
const explaining = (scene: SceneState): number => scene.extra.explain ?? 0;
const slingPresent = (scene: SceneState): number => (grown(scene) > 0.001 ? 1 : 0);

/** The sling artery at a scene: partly traced in during the 1 → 2 transition, whole afterwards. */
function leftArtery(scene: SceneState): Centerline | null {
  const g = grown(scene);
  if (g <= 0.001) return null;
  // Asked for more than once per frame (to draw the artery, and to push its neighbours aside).
  if (lastArtery && lastArtery.motion === scene.motion && lastArtery.grown === g) return lastArtery.line;
  const whole = lpaShape(scene.motion);
  // Traced from its origin on the right artery (the last point) towards the lung.
  const line = g >= 0.999 ? whole : slice(whole, 1 - Math.max(0.03, g), 1, LPA_RINGS);
  lastArtery = { motion: scene.motion, grown: g, line };
  return line;
}
let lastArtery: { motion: number; grown: number; line: Centerline } | null = null;

// ── Markers ──────────────────────────────────────────────────────────────────────────────
/** Point where a vessel that ends inside the trunk-and-right vessel crosses its wall. */
function wallCrossing(line: Centerline): { position: MutVec3; normal: MutVec3; radius: number } {
  for (let i = line.points.length - 1; i > 0; i--) {
    const hit = closestOnPolyline(trunkAndRight.points, line.points[i]!);
    if (hit.distance >= trunkAndRight.radii[hit.index]!) {
      return {
        position: [...line.points[i]!] as MutVec3,
        normal: normalize(sub(line.points[i]!, hit.point)),
        radius: line.radii[i]!,
      };
    }
  }
  throw new Error('Vessel never leaves the trunk');
}
const origin = wallCrossing(SLING_CENTERLINE);
const join = wallCrossing(REPAIRED_CENTERLINE);
export const SLING_ORIGIN_SITE = origin;
export const REPAIR_JOIN_SITE = join;

const MARKERS: MarkerDef<StructureId>[] = [
  {
    key: 'origin-opening',
    kind: 'opening',
    position: origin.position,
    normal: origin.normal,
    radiusMm: origin.radius,
    structure: 'right_pulmonary_artery',
    amount: (scene) => slingPresent(scene) * ramp(scene.motion, 0.12, 0.4) * (1 - ramp(scene.motion, 0.55, 0.9)),
  },
  {
    key: 'origin-closure',
    kind: 'closure',
    position: origin.position,
    normal: origin.normal,
    radiusMm: origin.radius * 1.15,
    structure: 'right_pulmonary_artery',
    amount: (scene) => slingPresent(scene) * ramp(scene.motion, 0.55, 0.95),
  },
  {
    key: 'join-sutures',
    kind: 'suture-ring',
    position: join.position,
    normal: join.normal,
    radiusMm: join.radius * 1.08,
    structure: 'left_pulmonary_artery',
    amount: (scene) => ramp(scene.motion, 2.9, 3),
  },
];

// ── Labels ───────────────────────────────────────────────────────────────────────────────
const behindWindpipe = SLING_CENTERLINE.points.reduce((best, p) => (Math.abs(p[0]) < Math.abs(best[0]) ? p : best));
const normalMiddle = normalLeft.points[Math.round(LPA_RINGS * 0.62)]!;

const LABELS: LabelDef<StructureId>[] = [
  {
    key: 'normal-branch',
    text: 'Left branch, normal route',
    tone: 'normal',
    position: normalMiddle,
    offset: [70, -46],
    structure: 'left_pulmonary_artery',
    amount: (scene) => ramp(normalOpacity(scene), 0.7, 1),
  },
  {
    key: 'normal-outline',
    text: 'Where the left branch normally runs',
    tone: 'normal',
    position: normalMiddle,
    offset: [-150, 64],
    structure: 'left_pulmonary_artery',
    amount: (scene) => explaining(scene) * ramp(normalOpacity(scene), 0.02, 0.15) * (1 - ramp(normalOpacity(scene), 0.5, 0.75)),
  },
  {
    key: 'wrong-origin',
    text: 'In a sling it starts here instead, from the right branch',
    tone: 'problem',
    position: origin.position,
    offset: [84, -58],
    structure: 'left_pulmonary_artery',
    amount: (scene) => explaining(scene) * ramp(grown(scene), 0.02, 0.12),
  },
  {
    key: 'squeeze',
    text: 'It loops behind the windpipe and presses on it',
    tone: 'problem',
    position: behindWindpipe,
    offset: [-170, -84],
    structure: 'left_pulmonary_artery',
    amount: (scene) => explaining(scene) * ramp(grown(scene), 0.34, 0.5),
  },
];

// ── The definition ───────────────────────────────────────────────────────────────────────
const measured = (name: keyof typeof landmarks.tubes): Centerline => ({
  points: landmarks.tubes[name].points as MutVec3[],
  radii: landmarks.tubes[name].radii,
});
const esophagusAxis = measured('esophagus');
/** The arch is too curved for the slice-based measurement; this axis is read off the slice tables. */
const archAxis: Centerline = {
  points: [
    [5, -125, 1284],
    [10, -108, 1303],
    [18, -90, 1305],
    [21, -76, 1302],
    [20, -67, 1296],
  ],
  radii: [12, 11.5, 11, 10, 9],
};

const envelope: Centerline[] = [0, 0.5, 1, 1.25, 1.5, 1.75, 2].map((m) => lpaShape(m));

export const paSling: ProcedureDefinition<StructureId> = withRestOfChest({
  id: 'pa-sling',
  title: PROCEDURE_TITLE,
  about: {
    summary: DISCLAIMER,
    trust: ABOUT_TRUST,
    caveats: ABOUT_CAVEATS,
    notDrawn: [...NEVER_DRAWN, 'ligamentum arteriosum', 'branches of the aortic arch'],
  },
  region: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: [
    'trachea',
    'right_main_bronchus',
    'left_main_bronchus',
    'esophagus',
    'ascending_aorta',
    'aortic_arch',
    'descending_aorta',
    'superior_vena_cava',
    'heart',
    'pulmonary_trunk',
    'right_pulmonary_artery',
    'left_pulmonary_artery',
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
    {
      key: 'trunk',
      structure: 'pulmonary_trunk',
      color: PALETTE.pulmonaryArtery,
      rings: trunkPart.points.length,
      shape: () => trunkPart,
      opacity: () => 1,
      dynamic: false,
    },
    {
      key: 'right',
      structure: 'right_pulmonary_artery',
      color: PALETTE.pulmonaryArtery,
      rings: rightPart.points.length,
      shape: () => rightPart,
      opacity: () => 1,
      dynamic: false,
    },
    {
      key: 'left-normal',
      structure: 'left_pulmonary_artery',
      color: PALETTE.pulmonaryArteryFocus,
      rings: LPA_RINGS,
      shape: (scene) => (normalOpacity(scene) > 0.005 ? normalLeft : null),
      opacity: normalOpacity,
      dynamic: false,
    },
    {
      key: 'left',
      structure: 'left_pulmonary_artery',
      color: PALETTE.pulmonaryArteryFocus,
      rings: LPA_RINGS,
      cutEnd: true,
      shape: leftArtery,
      opacity: slingPresent,
      dynamic: true,
    },
  ],
  markers: MARKERS,
  labels: LABELS,
  warp: {
    vessel: leftArtery,
    strength: slingPresent,
    radial: [
      { structure: 'trachea', axis: measured('trachea') },
      { structure: 'right_main_bronchus', axis: measured('right_main_bronchus') },
      { structure: 'left_main_bronchus', axis: measured('left_main_bronchus') },
      { structure: 'aortic_arch', axis: archAxis },
      { structure: 'descending_aorta', axis: measured('descending_aorta') },
    ],
    offsetMm: 2,
    clearanceMm: 0.4,
    reach: 2.6,
    directional: [
      // Viewer space: −z is towards the back.  The esophagus is pushed backwards.
      { structure: 'esophagus', direction: [0, 0, -1], axis: esophagusAxis, spread: 1.9, follow: 0.55 },
    ],
    residual: { trachea: 0.4, right_main_bronchus: 0.4, left_main_bronchus: 0.4 },
    // No remembered dent while the artery is still being traced in for the first time.
    residualStrength: (scene) => ramp(grown(scene), 0.9, 1),
    remembered: SLING_CENTERLINE,
    influenceMm: 30,
    envelope,
  },
  evaluate: (u) => evaluateSteps(STEPS, u, transitionExtras),
});
