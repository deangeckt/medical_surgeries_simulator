/**
 * The contract between the reusable viewer and a procedure.
 * The viewer knows nothing about any particular operation: a procedure hands it this data.
 */
import type { Centerline, Vec3 } from './geometry/curve.ts';

/** Camera position and the point it looks at, in viewer space (metres). */
export interface Pose {
  position: Vec3;
  target: Vec3;
}

export interface SourceRef {
  id: string;
  label: string;
  url: string;
}

/** One screen of the walkthrough. */
export interface Step<Id extends string = string> {
  id: string;
  /** Short label above the title, e.g. "Step 4 of 7". */
  title: string;
  /** Paragraphs of plain-language explanation. */
  body: string[];
  /** A plain usage hint, shown in a quieter style. */
  hint?: string;
  /** One short line about the limits of the picture; shown with a link to the About panel. */
  caveat?: string;
  camera: Pose;
  /** Fraction of the transition into this step during which the previous view is held. */
  cameraHold?: number;
  /** Fraction of the transition by which the camera has reached this step's view (default 1). */
  cameraArrive?: number;
  /** Procedure-defined motion parameter reached at this step. */
  motion: number;
  /** Opacity per structure id; anything not listed is fully opaque. */
  opacity: Partial<Record<Id, number>>;
  /** Structures picked out in this step. */
  highlight: Id[];
  /** Milliseconds the transition into this step takes. */
  duration: number;
  sources: string[];
  /** Things that are part of this step in reality but are not drawn. */
  notShown?: string[];
}

/** A vessel drawn from a centerline (anatomical millimetres in, the viewer converts). */
export interface VesselDef<Id extends string = string> {
  key: string;
  /** Which structure this vessel is (for hover, highlighting and show/hide). */
  structure: Id;
  color: string;
  rings: number;
  /**
   * An instrument rather than tissue.  It is drawn over see-through layers, so that it reads
   * clearly inside a vessel or chamber the step has made see-through; anything solid in
   * front still hides it.
   */
  instrument?: boolean;
  /** Shows a cut face (wall ring and lumen) on the last point. */
  cutEnd?: boolean;
  /** Centerline for a given scene state, or null to hide the vessel. */
  shape: (scene: SceneState) => Centerline | null;
  opacity: (scene: SceneState) => number;
  /** True if `shape` changes with the scene and must be rebuilt as it plays. */
  dynamic: boolean;
}

/** A small mark on a vessel: an opening, a closure, a suture line, or a plug placed inside it. */
export interface MarkerDef<Id extends string = string> {
  key: string;
  /** The marker is hidden together with this structure. */
  structure?: Id;
  /**
   * 'plug' is a closure device left inside a vessel: a short body lying along `normal`
   * with a wider flat rim at the end `normal` points to.
   */
  kind: 'opening' | 'closure' | 'suture-ring' | 'plug';
  /** Anatomical millimetres. */
  position: Vec3;
  /** Unit vector the marker faces along. */
  normal: Vec3;
  radiusMm: number;
  /** 'plug' only: length of the body. */
  lengthMm?: number;
  amount: (scene: SceneState) => number;
}

/** A short label pinned to a point on the model. */
export interface LabelDef<Id extends string = string> {
  key: string;
  text: string;
  /** 'problem' labels point at what is abnormal; 'normal' ones at ordinary anatomy. */
  tone: 'normal' | 'problem';
  /** Anatomical millimetres. */
  position: Vec3;
  /** Where the text sits relative to the point, in screen pixels. */
  offset: readonly [number, number];
  /** The label is hidden together with this structure. */
  structure?: Id;
  amount: (scene: SceneState) => number;
}

export interface WarpDef<Id extends string = string> {
  /** Vessel whose position pushes the neighbours aside (anatomical mm). */
  vessel: (scene: SceneState) => Centerline | null;
  /** How strongly the push applies, 0…1 (e.g. 0 while normal anatomy is shown). */
  strength: (scene: SceneState) => number;
  /** Structures moved radially away from the vessel, each with its own axis (anatomical mm). */
  radial: Array<{ structure: Id; axis: Centerline }>;
  /** How far the vessel is shifted away from a neighbour's axis before pushing it (see offsetVessel). */
  offsetMm: number;
  clearanceMm: number;
  reach: number;
  /** Structures pushed in one direction (viewer-space unit vector). */
  directional: Array<{
    structure: Id;
    direction: Vec3;
    /** Centerline of the pushed structure itself (anatomical mm). */
    axis: Centerline;
    spread: number;
    follow: number;
  }>;
  /** Indentation kept after the vessel has gone: structure → fraction of `remembered`. */
  residual: Partial<Record<Id, number>>;
  /** Scales `residual`, 0…1 (0 before the vessel has ever been there). */
  residualStrength: (scene: SceneState) => number;
  /** The vessel position whose indentation is remembered (anatomical mm). */
  remembered: Centerline;
  /** Only vertices within this distance (mm) of any vessel position can ever move. */
  influenceMm: number;
  /** Vessel positions used to work out which vertices can ever move. */
  envelope: Centerline[];
}

/** Everything the viewer needs to draw one instant. */
export interface SceneState<Id extends string = string> {
  /** Continuous timeline position: step index, fractional while moving between steps. */
  u: number;
  motion: number;
  opacity: Partial<Record<Id, number>>;
  highlight: Partial<Record<Id, number>>;
  camera: Pose;
  /** Procedure-specific scalars (e.g. how much of the abnormal anatomy is shown). */
  extra: Record<string, number>;
}

/** Words about one structure that differ in this procedure from the region's general text. */
export interface StructureNote {
  description?: string;
  /** Further reading; must be a link the region's tests list as checked. */
  wikipedia?: string;
  /** Overrides whether the structure is drawn as faint surroundings (false: drawn solid). */
  context?: boolean;
}

export interface ProcedureDefinition<Id extends string = string> {
  id: string;
  title: string;
  region: string;
  modelUrl: string;
  /**
   * Every structure this procedure shows: the region's meshes it uses and whatever it draws
   * itself (`vessels`).  A region mesh that is not listed is left out of the picture and of
   * the list of parts.
   */
  structures: Id[];
  /**
   * Listed structures that are switched off when the walkthrough opens, to keep the picture
   * uncluttered.  They stay in the list of parts, where the reader can switch them on.
   */
  hiddenAtStart?: Id[];
  /**
   * Listed structures the walkthrough itself has no use for: the rest of the region, offered
   * in the list of parts for a reader who wants to see it.  All of them are in `hiddenAtStart`,
   * and no step, label or marker refers to them.
   */
  optional?: Id[];
  /** What to say about a structure in this procedure, where the region's general text does not fit. */
  structureNotes?: Partial<Record<Id, StructureNote>>;
  steps: Step<Id>[];
  vessels: VesselDef<Id>[];
  markers: MarkerDef<Id>[];
  labels: LabelDef<Id>[];
  /** Only for a procedure in which a vessel pushes its neighbours aside. */
  warp?: WarpDef<Id>;
  sources: Record<string, SourceRef>;
  review: { status: 'unreviewed' | 'reviewed'; note: string; updated: string };
  /** Text of the About panel: what this is, how far to trust it, and what in the pictures is illustrative. */
  about: {
    summary: string;
    /** Points about this procedure's picture, listed under "How far to trust it". */
    trust: Array<{ title: string; text: string }>;
    caveats: Array<{ title: string; text: string }>;
    /** Things in the body that matter here but are not in the picture. */
    notDrawn: readonly string[];
  };
  /** Maps a timeline position to the scene. */
  evaluate: (u: number) => SceneState<Id>;
}
