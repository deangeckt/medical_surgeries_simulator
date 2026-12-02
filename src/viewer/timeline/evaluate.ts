/**
 * Turns a timeline position into a scene by interpolating between the two neighbouring
 * steps.  The result depends only on `u`, so scrubbing, stepping backwards and opening a
 * step from its link all give the same picture.
 */
import type { Pose, SceneState, Step } from '../types.ts';

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Interpolates camera poses on an arc around the target rather than through it. */
export function interpolatePose(a: Pose, b: Pose, t: number): Pose {
  const target: [number, number, number] = [
    a.target[0] + (b.target[0] - a.target[0]) * t,
    a.target[1] + (b.target[1] - a.target[1]) * t,
    a.target[2] + (b.target[2] - a.target[2]) * t,
  ];
  const spherical = (pose: Pose) => {
    const x = pose.position[0] - pose.target[0];
    const y = pose.position[1] - pose.target[1];
    const z = pose.position[2] - pose.target[2];
    const radius = Math.hypot(x, y, z);
    return { radius, polar: Math.acos(Math.min(1, Math.max(-1, y / radius))), azimuth: Math.atan2(x, z) };
  };
  const from = spherical(a);
  const to = spherical(b);
  let turn = to.azimuth - from.azimuth;
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const radius = from.radius + (to.radius - from.radius) * t;
  const polar = from.polar + (to.polar - from.polar) * t;
  const azimuth = from.azimuth + turn * t;
  return {
    target,
    position: [
      target[0] + radius * Math.sin(polar) * Math.sin(azimuth),
      target[1] + radius * Math.cos(polar),
      target[2] + radius * Math.sin(polar) * Math.cos(azimuth),
    ],
  };
}

export function evaluateSteps<Id extends string>(
  steps: Step<Id>[],
  u: number,
  /** Procedure-specific scalars; `progress` runs 0 → 1 at constant rate between the two steps. */
  extra: (from: number, to: number, progress: number) => Record<string, number> = () => ({}),
): SceneState<Id> {
  const clamped = Math.min(steps.length - 1, Math.max(0, u));
  const index = Math.min(steps.length - 2, Math.floor(clamped));
  const from = steps[index]!;
  const to = steps[index + 1] ?? from;
  const linear = clamped - index;
  // A step can hold the previous view for the first part of its transition.
  // …and can have the camera arrive before the transition ends, so what follows is watched
  // from the new view.
  const hold = Math.min(0.9, Math.max(0, to.cameraHold ?? 0));
  const arrive = Math.min(1, Math.max(hold + 0.05, to.cameraArrive ?? 1));
  const cameraT = smooth(Math.min(1, Math.max(0, (linear - hold) / (arrive - hold))));

  const ids = new Set<Id>([
    ...(Object.keys(from.opacity) as Id[]),
    ...(Object.keys(to.opacity) as Id[]),
    ...from.highlight,
    ...to.highlight,
  ]);
  const opacity: Partial<Record<Id, number>> = {};
  const highlight: Partial<Record<Id, number>> = {};
  for (const id of ids) {
    const a = from.opacity[id] ?? 1;
    const b = to.opacity[id] ?? 1;
    // See-through layers belong to the view, so they change with the camera.
    if (a !== 1 || b !== 1) opacity[id] = a + (b - a) * cameraT;
    const ha = from.highlight.includes(id) ? 1 : 0;
    const hb = to.highlight.includes(id) ? 1 : 0;
    if (ha || hb) highlight[id] = ha + (hb - ha) * cameraT;
  }
  return {
    u: clamped,
    // Motion runs at constant rate across the step; the motion itself supplies the easing.
    motion: from.motion + (to.motion - from.motion) * linear,
    opacity,
    highlight,
    camera: interpolatePose(from.camera, to.camera, cameraT),
    extra: extra(index, index + 1, linear),
  };
}
