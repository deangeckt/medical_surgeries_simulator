/**
 * Centerline of a curved tube, measured by marching a cutting plane along it.
 *
 * The axis-aligned slices in extract-landmarks.ts work for tubes that run mostly along one
 * axis.  A tube that bends back on itself (the aortic arch, a coronary artery wrapping round
 * the heart) needs a plane that turns with it: at each station the mesh is cut by the plane
 * perpendicular to the current direction, the area-weighted centroid of the outline nearest
 * the expected position is the centerline sample, and the next plane is placed one step
 * further along the direction the samples are heading in.
 *
 * Source millimetres in, source millimetres out.
 */
export type P3 = [number, number, number];

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: P3, s: number): P3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: P3): P3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Segments where the mesh crosses the plane through `origin` with unit normal `normal`. */
function planeCut(positions: Float32Array, indices: Uint32Array, origin: P3, normal: P3): Array<[P3, P3]> {
  const segments: Array<[P3, P3]> = [];
  const side = (i: number) =>
    (positions[i]! - origin[0]) * normal[0] + (positions[i + 1]! - origin[1]) * normal[1] + (positions[i + 2]! - origin[2]) * normal[2];
  for (let i = 0; i < indices.length; i += 3) {
    const crossing: P3[] = [];
    for (let edge = 0; edge < 3; edge++) {
      const a = indices[i + edge]! * 3;
      const b = indices[i + ((edge + 1) % 3)]! * 3;
      const da = side(a);
      const db = side(b);
      if ((da < 0 && db >= 0) || (da >= 0 && db < 0)) {
        const t = da / (da - db);
        crossing.push([
          positions[a]! + t * (positions[b]! - positions[a]!),
          positions[a + 1]! + t * (positions[b + 1]! - positions[a + 1]!),
          positions[a + 2]! + t * (positions[b + 2]! - positions[a + 2]!),
        ]);
      }
    }
    if (crossing.length === 2) segments.push([crossing[0]!, crossing[1]!]);
  }
  return segments;
}

/** Groups segments into connected outlines (segments sharing an end point). */
function outlines(segments: Array<[P3, P3]>): Array<Array<[P3, P3]>> {
  const key = (p: P3) => `${p[0].toFixed(3)},${p[1].toFixed(3)},${p[2].toFixed(3)}`;
  const byPoint = new Map<string, number[]>();
  segments.forEach(([a, b], index) => {
    for (const k of [key(a), key(b)]) {
      const list = byPoint.get(k);
      if (list) list.push(index);
      else byPoint.set(k, [index]);
    }
  });
  const group = new Int32Array(segments.length).fill(-1);
  const result: Array<Array<[P3, P3]>> = [];
  for (let seed = 0; seed < segments.length; seed++) {
    if (group[seed] !== -1) continue;
    const members: Array<[P3, P3]> = [];
    const stack = [seed];
    group[seed] = result.length;
    while (stack.length) {
      const current = stack.pop()!;
      members.push(segments[current]!);
      for (const k of [key(segments[current]![0]), key(segments[current]![1])]) {
        for (const next of byPoint.get(k) ?? []) {
          if (group[next] === -1) {
            group[next] = result.length;
            stack.push(next);
          }
        }
      }
    }
    result.push(members);
  }
  return result;
}

/** Area and area-weighted centroid of one planar outline. */
function outlineStats(outline: Array<[P3, P3]>, normal: P3): { area: number; centroid: P3 } | null {
  if (outline.length < 3) return null;
  let ref: P3 = [0, 0, 0];
  for (const [a, b] of outline) ref = add(ref, mul(add(a, b), 1 / (2 * outline.length)));
  let area = 0;
  let centroid: P3 = [0, 0, 0];
  for (const [a, b] of outline) {
    const triangle = Math.abs(dot(cross(sub(a, ref), sub(b, ref)), normal)) / 2;
    area += triangle;
    centroid = add(centroid, mul(add(add(ref, a), b), triangle / 3));
  }
  return area > 0 ? { area, centroid: mul(centroid, 1 / area) } : null;
}

export interface TraceSpec {
  /** A point on or near the centerline at the starting end. */
  start: P3;
  /** Roughly which way the tube runs from there. */
  direction: P3;
  /** Distance between samples. */
  step: number;
  /** Stops after this many samples, or sooner where the tube ends. */
  maxPoints: number;
}

export function traceTube(
  positions: Float32Array,
  indices: Uint32Array,
  spec: TraceSpec,
): { points: P3[]; radii: number[] } {
  const points: P3[] = [];
  const radii: number[] = [];
  let direction = norm(spec.direction);
  let expected: P3 = [...spec.start];
  for (let k = 0; k < spec.maxPoints; k++) {
    const candidates = outlines(planeCut(positions, indices, expected, direction))
      .map((outline) => outlineStats(outline, direction))
      .filter((stats): stats is { area: number; centroid: P3 } => stats !== null);
    if (candidates.length === 0) break;
    // The outline of this tube is the one centred closest to where the last samples point.
    let best = candidates[0]!;
    for (const candidate of candidates) {
      if (Math.hypot(...sub(candidate.centroid, expected)) < Math.hypot(...sub(best.centroid, expected))) best = candidate;
    }
    const radius = Math.sqrt(best.area / Math.PI);
    if (Math.hypot(...sub(best.centroid, expected)) > Math.max(2.5 * radius, spec.step)) break;
    const previous = points[points.length - 1];
    points.push(best.centroid);
    radii.push(radius);
    if (previous) direction = norm(add(mul(direction, 0.35), mul(norm(sub(best.centroid, previous)), 0.65)));
    expected = add(best.centroid, mul(direction, spec.step));
  }
  return { points, radii };
}
