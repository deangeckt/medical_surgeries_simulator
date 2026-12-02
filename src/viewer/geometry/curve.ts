/**
 * Centerline maths shared by the viewer, the asset pipeline and the tests.
 * Pure functions on plain arrays; no three.js dependency.
 */
export type Vec3 = readonly [number, number, number];
export type MutVec3 = [number, number, number];

export const add = (a: Vec3, b: Vec3): MutVec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): MutVec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): MutVec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): MutVec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const distance = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp = (a: Vec3, b: Vec3, t: number): MutVec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export function normalize(a: Vec3): MutVec3 {
  const l = length(a);
  return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
}

/** A sampled centerline: points with a radius at each point. */
export interface Centerline {
  points: MutVec3[];
  radii: number[];
}

export interface ControlPoint {
  p: Vec3;
  /** Vessel radius at this point. */
  r: number;
}

/** Centripetal Catmull–Rom through the control points (no overshoot loops). */
function catmullRom(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): MutVec3 {
  const knot = (a: Vec3, b: Vec3) => Math.max(Math.sqrt(distance(a, b)), 1e-6);
  const t0 = 0;
  const t1 = t0 + knot(p0, p1);
  const t2 = t1 + knot(p1, p2);
  const t3 = t2 + knot(p2, p3);
  const u = t1 + (t2 - t1) * t;
  const mix = (a: Vec3, b: Vec3, ta: number, tb: number): MutVec3 =>
    add(scale(a, (tb - u) / (tb - ta)), scale(b, (u - ta) / (tb - ta)));
  const a1 = mix(p0, p1, t0, t1);
  const a2 = mix(p1, p2, t1, t2);
  const a3 = mix(p2, p3, t2, t3);
  const b1 = mix(a1, a2, t0, t2);
  const b2 = mix(a2, a3, t1, t3);
  return mix(b1, b2, t1, t2);
}

export function polylineLength(points: readonly Vec3[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distance(points[i - 1]!, points[i]!);
  return total;
}

/** Resamples a centerline to `count` points equally spaced by arc length. */
export function resample(line: Centerline, count: number): Centerline {
  const { points, radii } = line;
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1]! + distance(points[i - 1]!, points[i]!));
  const total = cumulative[cumulative.length - 1]!;
  const outPoints: MutVec3[] = [];
  const outRadii: number[] = [];
  let segment = 0;
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1);
    while (segment < points.length - 2 && cumulative[segment + 1]! < target) segment++;
    const span = cumulative[segment + 1]! - cumulative[segment]!;
    const t = span > 1e-12 ? (target - cumulative[segment]!) / span : 0;
    outPoints.push(lerp(points[segment]!, points[segment + 1]!, t));
    outRadii.push(radii[segment]! + (radii[segment + 1]! - radii[segment]!) * t);
  }
  return { points: outPoints, radii: outRadii };
}

/** Smooth centerline through control points, `count` samples equally spaced by arc length. */
export function splineCenterline(controls: readonly ControlPoint[], count: number): Centerline {
  if (controls.length < 2) throw new Error('A centerline needs at least two control points');
  const dense: MutVec3[] = [];
  const denseRadii: number[] = [];
  const steps = 24;
  for (let i = 0; i < controls.length - 1; i++) {
    const p1 = controls[i]!;
    const p2 = controls[i + 1]!;
    // Phantom end points mirror the neighbour so the curve starts and ends straight.
    const p0 = controls[i - 1]?.p ?? sub(scale(p1.p, 2), p2.p);
    const p3 = controls[i + 2]?.p ?? sub(scale(p2.p, 2), p1.p);
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      dense.push(catmullRom(p0, p1.p, p2.p, p3, t));
      const smooth = t * t * (3 - 2 * t);
      denseRadii.push(p1.r + (p2.r - p1.r) * smooth);
    }
  }
  const last = controls[controls.length - 1]!;
  dense.push([last.p[0], last.p[1], last.p[2]]);
  denseRadii.push(last.r);
  return resample({ points: dense, radii: denseRadii }, count);
}

/** Portion of a centerline between arc-length fractions a and b (0…1), resampled to `count`. */
export function slice(line: Centerline, a: number, b: number, count: number): Centerline {
  const fine = resample(line, 257);
  const from = Math.round(Math.min(a, b) * 256);
  const to = Math.max(from + 1, Math.round(Math.max(a, b) * 256));
  return resample({ points: fine.points.slice(from, to + 1), radii: fine.radii.slice(from, to + 1) }, count);
}

/** Closest point on a polyline: segment index, parameter within it, point and distance. */
export function closestOnPolyline(
  points: readonly Vec3[],
  p: Vec3,
): { index: number; t: number; point: MutVec3; distance: number } {
  let best = { index: 0, t: 0, point: [points[0]![0], points[0]![1], points[0]![2]] as MutVec3, distance: Infinity };
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const ab = sub(b, a);
    const denominator = dot(ab, ab);
    const t = denominator > 1e-18 ? Math.min(1, Math.max(0, dot(sub(p, a), ab) / denominator)) : 0;
    const candidate = add(a, scale(ab, t));
    const d = distance(candidate, p);
    if (d < best.distance) best = { index: i, t, point: candidate, distance: d };
  }
  return best;
}

/** Unit tangents by central differences. */
export function tangents(points: readonly Vec3[]): MutVec3[] {
  return points.map((_, i) =>
    normalize(sub(points[Math.min(points.length - 1, i + 1)]!, points[Math.max(0, i - 1)]!)),
  );
}

/** Smallest radius of curvature along a polyline (same units as the points). */
export function minBendRadius(points: readonly Vec3[]): number {
  let minimum = Infinity;
  for (let i = 1; i < points.length - 1; i++) {
    const a = distance(points[i - 1]!, points[i]!);
    const b = distance(points[i]!, points[i + 1]!);
    const c = distance(points[i - 1]!, points[i + 1]!);
    const s = (a + b + c) / 2;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    if (area > 1e-12) minimum = Math.min(minimum, (a * b * c) / (4 * area));
  }
  return minimum;
}
