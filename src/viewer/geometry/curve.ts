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
  // Runs for every vertex near a moving vessel, so it works on plain numbers: no temporary
  // arrays, and distances are compared squared.
  const px = p[0];
  const py = p[1];
  const pz = p[2];
  let index = 0;
  let bestT = 0;
  let bx = points[0]![0];
  let by = points[0]![1];
  let bz = points[0]![2];
  let best = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const ax = a[0];
    const ay = a[1];
    const az = a[2];
    const abx = b[0] - ax;
    const aby = b[1] - ay;
    const abz = b[2] - az;
    const denominator = abx * abx + aby * aby + abz * abz;
    const t =
      denominator > 1e-18
        ? Math.min(1, Math.max(0, ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / denominator))
        : 0;
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    const cz = az + abz * t;
    const squared = (cx - px) * (cx - px) + (cy - py) * (cy - py) + (cz - pz) * (cz - pz);
    if (squared < best) {
      best = squared;
      index = i;
      bestT = t;
      bx = cx;
      by = cy;
      bz = cz;
    }
  }
  return { index, t: bestT, point: [bx, by, bz], distance: Math.sqrt(best) };
}

/**
 * A polyline prepared for many closest-point queries (one per mesh vertex, every frame).
 *
 * Gives the same answer as `closestOnPolyline`, but the segments are grouped into short runs,
 * each wrapped in a capsule (its chord, fattened by how far the run strays from it), so a
 * query only looks closely at the runs that could hold the closest point.  The answer to the
 * last query is left in the public fields, so a query allocates nothing.
 */
export class PolylineLookup {
  /** Segment the closest point is on, and where along it (0…1). */
  index = 0;
  t = 0;
  /** The closest point. */
  x = 0;
  y = 0;
  z = 0;
  distance = Infinity;

  private readonly segments: number;
  /** Per segment: start point (3), direction to the end point (3), squared length (1). */
  private readonly data: Float64Array;
  private readonly runLength: number;
  private readonly runs: number;
  /** Per run: start of its chord (3), direction to the chord's end (3), squared length (1), slack (1). */
  private readonly capsules: Float64Array;
  private readonly bounds: Float64Array;

  constructor(points: readonly Vec3[], runLength = 8) {
    const segments = Math.max(0, points.length - 1);
    this.segments = segments;
    this.runLength = runLength;
    this.data = new Float64Array(segments * 7);
    for (let i = 0; i < segments; i++) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const abx = b[0] - a[0];
      const aby = b[1] - a[1];
      const abz = b[2] - a[2];
      this.data.set([a[0], a[1], a[2], abx, aby, abz, abx * abx + aby * aby + abz * abz], i * 7);
    }
    this.runs = Math.ceil(segments / runLength);
    this.capsules = new Float64Array(this.runs * 8);
    this.bounds = new Float64Array(this.runs);
    for (let run = 0; run < this.runs; run++) {
      const first = run * runLength;
      const last = Math.min(segments, first + runLength);
      const chord = [points[first]!, points[last]!];
      // No point of the run is further from the chord than its furthest corner is.
      let stray = 0;
      for (let i = first + 1; i < last; i++) stray = Math.max(stray, closestOnPolyline(chord, points[i]!).distance);
      const a = chord[0]!;
      const ab = sub(chord[1]!, a);
      // A hair of slack, so rounding can never rule out the run that holds the closest point.
      this.capsules.set([a[0], a[1], a[2], ab[0], ab[1], ab[2], dot(ab, ab), stray * (1 + 1e-9) + 1e-12], run * 8);
    }
  }

  /**
   * Finds the closest point to (px, py, pz).  With `within`, points at that distance or
   * further are of no interest: the query then returns false and leaves the fields alone.
   */
  query(px: number, py: number, pz: number, within = Infinity): boolean {
    const { capsules, bounds, runs, data, runLength, segments } = this;
    // How close each run could possibly come (squared), and which run to try first.
    let nearest = 0;
    let nearestBound = Infinity;
    for (let run = 0, o = 0; run < runs; run++, o += 8) {
      const ax = capsules[o]!;
      const ay = capsules[o + 1]!;
      const az = capsules[o + 2]!;
      const abx = capsules[o + 3]!;
      const aby = capsules[o + 4]!;
      const abz = capsules[o + 5]!;
      const denominator = capsules[o + 6]!;
      const t =
        denominator > 1e-18
          ? Math.min(1, Math.max(0, ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / denominator))
          : 0;
      const dx = px - (ax + abx * t);
      const dy = py - (ay + aby * t);
      const dz = pz - (az + abz * t);
      const gap = Math.sqrt(dx * dx + dy * dy + dz * dz) - capsules[o + 7]!;
      const bound = gap > 0 ? gap * gap : 0;
      bounds[run] = bound;
      if (bound < nearestBound) {
        nearestBound = bound;
        nearest = run;
      }
    }
    let best = within * within;
    if (nearestBound >= best) return false;
    let found = -1;
    let foundT = 0;
    let foundX = 0;
    let foundY = 0;
    let foundZ = 0;
    // The likeliest run first, so that most of the others can be ruled out without a look.
    for (let visit = -1; visit < runs; visit++) {
      const run = visit < 0 ? nearest : visit;
      if (visit >= 0 && (run === nearest || bounds[run]! > best)) continue;
      const last = Math.min(segments, (run + 1) * runLength);
      for (let i = run * runLength, o = i * 7; i < last; i++, o += 7) {
        const ax = data[o]!;
        const ay = data[o + 1]!;
        const az = data[o + 2]!;
        const abx = data[o + 3]!;
        const aby = data[o + 4]!;
        const abz = data[o + 5]!;
        const denominator = data[o + 6]!;
        const t =
          denominator > 1e-18
            ? Math.min(1, Math.max(0, ((px - ax) * abx + (py - ay) * aby + (pz - az) * abz) / denominator))
            : 0;
        const cx = ax + abx * t;
        const cy = ay + aby * t;
        const cz = az + abz * t;
        const squared = (cx - px) * (cx - px) + (cy - py) * (cy - py) + (cz - pz) * (cz - pz);
        // On an exact tie the earlier segment wins, as in `closestOnPolyline`.
        if (squared < best || (squared === best && i < found)) {
          best = squared;
          found = i;
          foundT = t;
          foundX = cx;
          foundY = cy;
          foundZ = cz;
        }
      }
    }
    if (found < 0) return false;
    this.index = found;
    this.t = foundT;
    this.x = foundX;
    this.y = foundY;
    this.z = foundZ;
    this.distance = Math.sqrt(best);
    return true;
  }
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

/** The first `lengthMm` of a centerline, measured along it from its first point. */
export function head(line: Centerline, lengthMm: number): Centerline {
  const points: MutVec3[] = [[...line.points[0]!] as MutVec3];
  const radii: number[] = [line.radii[0]!];
  let travelled = 0;
  for (let i = 1; i < line.points.length; i++) {
    const step = distance(line.points[i - 1]!, line.points[i]!);
    if (travelled + step >= lengthMm) {
      const t = step > 1e-9 ? (lengthMm - travelled) / step : 0;
      points.push(lerp(line.points[i - 1]!, line.points[i]!, t));
      radii.push(line.radii[i - 1]! + (line.radii[i]! - line.radii[i - 1]!) * t);
      return { points, radii };
    }
    travelled += step;
    points.push([...line.points[i]!] as MutVec3);
    radii.push(line.radii[i]!);
  }
  return { points, radii };
}

/** The same centerline walked from its last point to its first. */
export function reversed(line: Centerline): Centerline {
  return { points: [...line.points].reverse(), radii: [...line.radii].reverse() };
}

/**
 * Something fed in from the first point of `route` (a catheter, a vessel being traced in):
 * the part of the route it covers once `fraction` (0…1) of the way along, as `rings`
 * samples, or null before there is anything to draw.
 */
export function advanced(route: Centerline, fraction: number, rings: number): Centerline | null {
  const reach = polylineLength(route.points) * Math.min(1, Math.max(0, fraction));
  if (reach < 0.5) return null;
  return resample(head(route, reach), rings);
}
