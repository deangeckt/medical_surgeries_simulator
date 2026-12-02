/**
 * How neighbouring structures make room for a vessel that presses on them.
 *
 * Two deformers, both pure functions on vertex arrays (viewer units):
 *
 * 1. `radialWarp` — every vertex closer than R to the vessel centerline is moved straight
 *    away from it, from distance d to
 *        g(d) = d + (r + c) · (1 − d/R)²        with R ≥ 2 (r + c).
 *    g is strictly increasing, so the surface can never fold; g(0) = r + c, so nothing is
 *    left inside the vessel; g(R) = R, so the effect fades out smoothly.  It is a single
 *    field in space, so adjacent meshes (trachea / bronchi, arch / descending aorta) move
 *    together and no seams open between them.
 *    Where the centerline all but touches a surface, "straight away from the centerline"
 *    is ill-defined: neighbouring vertices would be sent to opposite sides and the surface
 *    would be stretched round the vessel.  `offsetVessel` guards against that: for each
 *    neighbour the vessel is replaced by a slightly fatter tube shifted away from that
 *    neighbour's own axis.  The fatter tube contains the real vessel, so clearing it clears
 *    the vessel, and its centerline is safely outside the neighbour.
 *
 * 2. `directionalPush` — for a soft tube the vessel crosses broadside (the esophagus):
 *    the near wall is pushed in one fixed direction far enough to clear the vessel and the
 *    far wall follows by a fraction, so the tube is both displaced and flattened.
 *
 * The amounts are geometric consequences of the vessel's position, not measurements of
 * any patient; the site says so wherever the indentation is visible.
 */
import { closestOnPolyline, dot, sub, type Centerline, type Vec3 } from '../geometry/curve.ts';

export interface RadialWarpParams {
  /** Extra gap left between vessel wall and neighbour. */
  clearance: number;
  /** R as a multiple of (r + c); must be ≥ 2. */
  reach: number;
}

/** The remap g(d) described above. */
export function radialRemap(d: number, radius: number, params: RadialWarpParams): number {
  const core = radius + params.clearance;
  const R = core * params.reach;
  if (d >= R) return d;
  const k = 1 - d / R;
  return d + core * k * k;
}

/**
 * Writes displaced positions into `out` for the vertices listed in `subset` (all vertices
 * when omitted).  `rest` and `out` are xyz-interleaved and may not alias.
 * Returns the largest displacement applied.
 */
export function radialWarp(
  rest: Float32Array,
  out: Float32Array,
  vessel: Centerline,
  params: RadialWarpParams,
  subset?: Uint32Array,
): number {
  if (params.reach < 2) throw new Error('radialWarp: reach must be at least 2 or the surface can fold');
  let maximum = 0;
  const count = subset ? subset.length : rest.length / 3;
  for (let k = 0; k < count; k++) {
    const i = (subset ? subset[k]! : k) * 3;
    const p: Vec3 = [rest[i]!, rest[i + 1]!, rest[i + 2]!];
    const hit = closestOnPolyline(vessel.points, p);
    const radius =
      vessel.radii[hit.index]! + (vessel.radii[hit.index + 1]! - vessel.radii[hit.index]!) * hit.t;
    const d = hit.distance;
    const target = radialRemap(d, radius, params);
    const move = target - d;
    if (move <= 0 || d < 1e-9) {
      out[i] = p[0];
      out[i + 1] = p[1];
      out[i + 2] = p[2];
      continue;
    }
    const f = move / d;
    out[i] = p[0] + (p[0] - hit.point[0]) * f;
    out[i + 1] = p[1] + (p[1] - hit.point[1]) * f;
    out[i + 2] = p[2] + (p[2] - hit.point[2]) * f;
    if (move > maximum) maximum = move;
  }
  return maximum;
}

/**
 * The vessel as seen by one neighbour: every point within reach of the neighbour is moved
 * up to `shift` directly away from the neighbour's axis and its radius is increased by the
 * same amount, so the returned tube always contains the original vessel.
 */
export function offsetVessel(vessel: Centerline, neighbourAxis: Centerline, shift: number, fade: number): Centerline {
  const points: Array<[number, number, number]> = [];
  const radii: number[] = [];
  vessel.points.forEach((q, i) => {
    const hit = closestOnPolyline(neighbourAxis.points, q);
    const ownRadius =
      neighbourAxis.radii[hit.index]! + (neighbourAxis.radii[hit.index + 1]! - neighbourAxis.radii[hit.index]!) * hit.t;
    const touching = ownRadius + vessel.radii[i]!;
    const x = Math.min(1, Math.max(0, (hit.distance - touching) / fade));
    const amount = shift * (1 - x * x * (3 - 2 * x));
    const away = hit.distance > 1e-9 ? amount / hit.distance : 0;
    points.push([
      q[0] + (q[0] - hit.point[0]) * away,
      q[1] + (q[1] - hit.point[1]) * away,
      q[2] + (q[2] - hit.point[2]) * away,
    ]);
    radii.push(vessel.radii[i]! + amount);
  });
  return { points, radii };
}

export interface DirectionalPushParams {
  /** Unit vector the structure is pushed along (for the esophagus: towards the back). */
  direction: Vec3;
  /** Centerline and radius of the pushed structure itself. */
  axis: Centerline;
  clearance: number;
  /** Half-width of the dent across the vessel, as a multiple of (r + c). */
  spread: number;
  /** Fraction of the near-wall movement that the far wall follows (0 = flatten, 1 = shift). */
  follow: number;
}

/**
 * Pushes a soft tube away from the vessel along `direction`.  For each vertex the vessel
 * surface height along `direction` at the vertex's lateral position is compared with the
 * tube's own near wall; the shortfall is the push, scaled from 1 at the near wall to
 * `follow` at the far wall.  Returns the largest displacement applied.
 */
export function directionalPush(
  rest: Float32Array,
  out: Float32Array,
  vessel: Centerline,
  params: DirectionalPushParams,
  subset?: Uint32Array,
): number {
  const n = params.direction;
  let maximum = 0;
  const count = subset ? subset.length : rest.length / 3;
  for (let k = 0; k < count; k++) {
    const i = (subset ? subset[k]! : k) * 3;
    const p: Vec3 = [rest[i]!, rest[i + 1]!, rest[i + 2]!];
    out[i] = p[0];
    out[i + 1] = p[1];
    out[i + 2] = p[2];
    const hit = closestOnPolyline(vessel.points, p);
    const radius =
      vessel.radii[hit.index]! + (vessel.radii[hit.index + 1]! - vessel.radii[hit.index]!) * hit.t;
    const core = radius + params.clearance;
    const offset = sub(p, hit.point);
    const s = dot(offset, n);
    const lateral = Math.sqrt(Math.max(0, dot(offset, offset) - s * s));
    const halfWidth = core * params.spread;
    if (lateral >= halfWidth) continue;
    // Height of the (smoothed) vessel surface above its centerline along n.
    const surface = core * Math.cos((Math.PI * lateral) / (2 * halfWidth));
    // Where this tube's own near and far walls are, measured the same way.
    const own = closestOnPolyline(params.axis.points, p);
    const ownRadius = params.axis.radii[own.index]! + (params.axis.radii[own.index + 1]! - params.axis.radii[own.index]!) * own.t;
    const axisHeight = dot(sub(own.point, hit.point), n);
    const nearWall = axisHeight - ownRadius;
    const shortfall = surface - nearWall;
    if (shortfall <= 0) continue;
    const depth = Math.min(1, Math.max(0, (s - nearWall) / (2 * ownRadius)));
    const move = shortfall * (1 - (1 - params.follow) * depth);
    out[i] = p[0] + n[0] * move;
    out[i + 1] = p[1] + n[1] * move;
    out[i + 2] = p[2] + n[2] * move;
    if (move > maximum) maximum = move;
  }
  return maximum;
}

/**
 * Keeps part of an earlier indentation after the vessel has gone: for each vertex the
 * displacement with the larger magnitude of (live, fraction × remembered) wins.
 */
export function withResidual(
  rest: Float32Array,
  live: Float32Array,
  remembered: Float32Array,
  fraction: number,
  out: Float32Array,
  subset?: Uint32Array,
): void {
  const count = subset ? subset.length : rest.length / 3;
  for (let k = 0; k < count; k++) {
    const i = (subset ? subset[k]! : k) * 3;
    const lx = live[i]! - rest[i]!;
    const ly = live[i + 1]! - rest[i + 1]!;
    const lz = live[i + 2]! - rest[i + 2]!;
    const mx = (remembered[i]! - rest[i]!) * fraction;
    const my = (remembered[i + 1]! - rest[i + 1]!) * fraction;
    const mz = (remembered[i + 2]! - rest[i + 2]!) * fraction;
    const useLive = lx * lx + ly * ly + lz * lz >= mx * mx + my * my + mz * mz;
    out[i] = rest[i]! + (useLive ? lx : mx);
    out[i + 1] = rest[i + 1]! + (useLive ? ly : my);
    out[i + 2] = rest[i + 2]! + (useLive ? lz : mz);
  }
}
