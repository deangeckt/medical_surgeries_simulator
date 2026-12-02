/**
 * Small helpers the procedure definitions share.
 */
import type { StructureId } from '../regions/thorax/structures.ts';
import type { Vec3 } from '../viewer/geometry/curve.ts';
import type { Pose, SceneState, Step } from '../viewer/types.ts';
import type { StepCopy } from './copy.ts';

/** 0 below `from`, 1 above `to`, easing in and out between them. */
export const ramp = (value: number, from: number, to: number): number => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A camera pose in viewer space (metres; +x patient-left, +y up, +z towards the front). */
export const pose = (position: Vec3, target: Vec3): Pose => ({ position, target });

type StepSettings<Id extends string> = Pick<
  Step<Id>,
  'camera' | 'cameraHold' | 'cameraArrive' | 'motion' | 'opacity' | 'highlight' | 'duration' | 'sources'
>;

/** Builds steps from a walkthrough's words (by step id) and the settings of its picture. */
export function stepBuilder<Id extends string = StructureId>(copy: Record<string, StepCopy>) {
  return (id: string, settings: StepSettings<Id>): Step<Id> => {
    const words = copy[id];
    if (!words) throw new Error(`No text for step "${id}"`);
    return { id, title: words.title, body: words.body, hint: words.hint, caveat: words.caveat, notShown: words.notShown, ...settings };
  };
}

/**
 * How visible something is that belongs to the steps from `first` to `last` (indices on the
 * timeline): 1 while one of them is on screen, fading in and out on the way to and from them.
 */
export const duringSteps =
  (first: number, last: number = first) =>
  (scene: SceneState): number =>
    ramp(scene.u, first - 0.45, first - 0.08) * (1 - ramp(scene.u, last + 0.08, last + 0.45));
