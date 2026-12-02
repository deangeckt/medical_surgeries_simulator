/**
 * Shape of the left pulmonary artery at every moment of the repair.
 *
 * `lpaShape(m)` is a pure function of the motion parameter m (anatomical millimetres out):
 *
 *   m = 0        the sling as found: attached to the right pulmonary artery
 *   0 → 1        DIVIDE     the artery is cut at its origin; the cut end springs back a little
 *   1 → 2        WITHDRAW   the cut end is drawn back along the artery's own track, out from
 *                           behind the trachea; the freed length gathers as a loop on the left
 *   2 → 3        RECONNECT  the free end is brought forward, the artery is trimmed to length
 *                           and its end joined to the pulmonary trunk
 *   m = 3        repaired
 *
 * Physical rules the construction guarantees (and __tests__/motion.test.ts checks):
 * - the hilum end never moves;
 * - the artery never gets longer;
 * - it gets shorter only twice — the recoil after the cut and the trim — and both are
 *   stated in the step text; everywhere else its length is constant, so what leaves the
 *   tunnel behind the trachea reappears in the loop instead of vanishing;
 * - inside the tunnel the artery only ever occupies space it already occupied, so it cannot
 *   pass through the trachea on its way out.
 */
import {
  add,
  distance,
  lerp,
  normalize,
  polylineLength,
  resample,
  scale,
  splineCenterline,
  sub,
  type Centerline,
  type ControlPoint,
  type MutVec3,
  type Vec3,
} from '../../viewer/geometry/curve.ts';
import { REPAIRED_LEFT, SLING_LEFT, TRUNK_AND_RIGHT } from './vessels.ts';

/** Samples in every returned centerline. */
export const LPA_RINGS = 65;
export const MOTION_END = 3;

/** How far the cut end springs back from the right artery's wall when it is divided (mm). */
const SPRING_BACK_MM = 8;
/** The track counts as "out from behind the trachea" once it is this far left (mm). */
const EXIT_LEFT_MM = 15;
/** Direction the freed loop is drawn out in: forwards and to the left, slightly up. */
const LOOP_DIRECTION: Vec3 = normalize([0.62, -0.76, 0.2]);
/** The free end is swung round to the front through this side (left, slightly down); chosen by a clearance search. */
const SWING_VIA: Vec3 = normalize([0.94, 0, -0.34]);
/** Reconnect phase: fractions spent presenting the free end, then trimming, then joining. */
export const PRESENT_UNTIL = 0.56;
const TRIM_UNTIL = 0.76;

const FINE = 241;
const sling = splineCenterline(SLING_LEFT, FINE);
const repaired = splineCenterline(REPAIRED_LEFT, FINE);
export const SLING_LENGTH_MM = polylineLength(sling.points);
export const REPAIRED_LENGTH_MM = polylineLength(repaired.points);
/**
 * The drawn centerline runs on inside the right pulmonary artery so the two vessels join
 * without a gap.  The cut is made at the right artery's wall, so that buried length is
 * removed together with the spring-back.
 */
const BURIED_MM = (() => {
  const parent = splineCenterline(TRUNK_AND_RIGHT, 121);
  let buried = 0;
  for (let i = FINE - 1; i > 0; i--) {
    const p = sling.points[i]!;
    let nearest = Infinity;
    let radius = 0;
    parent.points.forEach((q, k) => {
      const d = distance(p, q);
      if (d < nearest) {
        nearest = d;
        radius = parent.radii[k]!;
      }
    });
    if (nearest >= radius) break;
    buried += distance(p, sling.points[i - 1]!);
  }
  return buried;
})();
const RECOIL_MM = BURIED_MM + SPRING_BACK_MM;
/** Length of artery left after the cut and spring-back; constant until the trim. */
export const FREE_LENGTH_MM = SLING_LENGTH_MM - RECOIL_MM;

const exitIndex = sling.points.findIndex((p) => p[0] <= EXIT_LEFT_MM);
const EXIT_LENGTH_MM = polylineLength(sling.points.slice(0, exitIndex + 1));

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** First `lengthMm` of a centerline, measured from its first point. */
function head(line: Centerline, lengthMm: number): Centerline {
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

/** Radius as a function of distance from the hilum along the artery's own wall. */
function materialRadii(points: readonly Vec3[]): number[] {
  const cumulative: number[] = [0];
  for (let i = 1; i < sling.points.length; i++) {
    cumulative.push(cumulative[i - 1]! + distance(sling.points[i - 1]!, sling.points[i]!));
  }
  let travelled = 0;
  let cursor = 0;
  return points.map((p, i) => {
    if (i > 0) travelled += distance(points[i - 1]!, p);
    while (cursor < cumulative.length - 2 && cumulative[cursor + 1]! < travelled) cursor++;
    const span = cumulative[cursor + 1]! - cumulative[cursor]!;
    const t = span > 1e-9 ? Math.min(1, (travelled - cumulative[cursor]!) / span) : 0;
    return sling.radii[cursor]! + (sling.radii[cursor + 1]! - sling.radii[cursor]!) * t;
  });
}

// ── Withdraw: a loop between the fixed hilum and the tunnel exit ─────────────────────────

const track = sling.points.slice(0, exitIndex + 1);

/** The part of the artery outside the tunnel, bowed out by `bulgeMm`. */
function loop(bulgeMm: number): MutVec3[] {
  const last = track.length - 1;
  return track.map((p, i) => add(p, scale(LOOP_DIRECTION, bulgeMm * Math.sin((Math.PI * i) / last) ** 2)));
}

/** Bulge that makes the loop exactly `lengthMm` long (bisection; length grows with bulge). */
function bulgeForLength(lengthMm: number): number {
  if (lengthMm <= EXIT_LENGTH_MM) return 0;
  let low = 0;
  let high = 200;
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (polylineLength(loop(mid)) < lengthMm) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function withdrawn(w: number): Centerline {
  const tip = FREE_LENGTH_MM + (EXIT_LENGTH_MM - FREE_LENGTH_MM) * w;
  const outside = loop(bulgeForLength(FREE_LENGTH_MM - (tip - EXIT_LENGTH_MM)));
  const inside = head(sling, tip).points.slice(exitIndex + 1);
  const points = [...outside, ...inside];
  return { points, radii: materialRadii(points) };
}

// ── Reconnect: present the free end, trim, join ──────────────────────────────────────────

/**
 * Where the freed artery is held before trimming: along its future course over the left
 * main bronchus and on forwards past the left side of the pulmonary trunk, towards the
 * surgeon.  Same length as the freed artery.
 */
const PRESENTED_CONTROLS: ControlPoint[] = [
  ...REPAIRED_LEFT.slice(0, REPAIRED_LEFT.length - 2),
  { p: [51, -120, 1279], r: 6 },
  { p: [54, -138, 1283], r: 6 },
  { p: [57, -158, 1288], r: 6 },
  { p: [59, -176, 1292], r: 6 },
  { p: [60, -196, 1295], r: 6 },
];

/** Turns unit vector a towards unit vector b at a constant angular rate. */
function slerp(a: Vec3, b: Vec3, t: number): MutVec3 {
  const cosine = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const angle = Math.acos(cosine);
  if (angle < 1e-5) return normalize(lerp(a, b, t));
  const sine = Math.sin(angle);
  return add(scale(a, Math.sin((1 - t) * angle) / sine), scale(b, Math.sin(t * angle) / sine));
}

/**
 * Blends two curves of equal length by blending their directions point by point and
 * re-integrating from the fixed first point.  Unlike blending positions, this keeps the
 * length exactly constant, so the artery is never shown stretching or shrinking.
 */
function blendByDirection(a: Centerline, b: Centerline, t: number, count: number, swingVia?: Vec3): Centerline {
  const from = resample(a, count);
  const to = resample(b, count);
  const stepLength = polylineLength(from.points) / (count - 1);
  const points: MutVec3[] = [[...from.points[0]!] as MutVec3];
  for (let i = 0; i < count - 1; i++) {
    const da = normalize(sub(from.points[i + 1]!, from.points[i]!));
    const db = normalize(sub(to.points[i + 1]!, to.points[i]!));
    let direction: MutVec3;
    if (swingVia) {
      // Where the two directions oppose each other the turn is taken through `swingVia`
      // (out to the side) rather than through the middle of the chest, at a steady rate.
      const opposition = (1 - (da[0] * db[0] + da[1] * db[1] + da[2] * db[2])) / 2;
      const middle = normalize(add(scale(add(da, db), (1 - opposition) / 2), scale(swingVia, opposition)));
      direction = t < 0.5 ? slerp(da, middle, t * 2) : slerp(middle, db, t * 2 - 1);
    } else {
      direction = normalize(lerp(da, db, t));
    }
    points.push(add(points[i]!, scale(direction, stepLength)));
  }
  return { points, radii: from.radii.map((radius, i) => radius + (to.radii[i]! - radius) * t) };
}

const BLEND_SAMPLES = 129;
const fullLoop: Centerline = (() => {
  const points = loop(bulgeForLength(FREE_LENGTH_MM));
  return { points, radii: materialRadii(points) };
})();
const presented: Centerline = (() => {
  const line = head(splineCenterline(PRESENTED_CONTROLS, FINE), FREE_LENGTH_MM);
  return { points: line.points, radii: materialRadii(line.points) };
})();
const presentedTrimmed = head(presented, REPAIRED_LENGTH_MM);

/** The freed loop being opened out towards the front; t runs 0 → 1. Exported for tuning. */
export function presentingShape(t: number, via: Vec3 = SWING_VIA): Centerline {
  return blendByDirection(fullLoop, presented, t, BLEND_SAMPLES, via);
}

function reconnecting(r: number): Centerline {
  if (r < PRESENT_UNTIL) return presentingShape(ease(r / PRESENT_UNTIL));
  if (r < TRIM_UNTIL) {
    const t = ease((r - PRESENT_UNTIL) / (TRIM_UNTIL - PRESENT_UNTIL));
    return head(presented, FREE_LENGTH_MM + (REPAIRED_LENGTH_MM - FREE_LENGTH_MM) * t);
  }
  return blendByDirection(presentedTrimmed, repaired, ease((r - TRIM_UNTIL) / (1 - TRIM_UNTIL)), BLEND_SAMPLES);
}

/** Centerline of the left pulmonary artery at motion parameter m ∈ [0, 3]. */
export function lpaShape(m: number): Centerline {
  const clamped = Math.min(MOTION_END, Math.max(0, m));
  let line: Centerline;
  if (clamped <= 1) line = head(sling, SLING_LENGTH_MM - RECOIL_MM * ease(clamped));
  else if (clamped <= 2) line = withdrawn(ease(clamped - 1));
  else line = reconnecting(clamped - 2);
  return resample(line, LPA_RINGS);
}

/** Where the sling artery leaves the right pulmonary artery (for the closure marker). */
export const SLING_ORIGIN_MM: Vec3 = sling.points[FINE - 1]!;
/** Direction the sling artery leaves its origin in (pointing away from the right artery). */
export const SLING_ORIGIN_DIRECTION: Vec3 = normalize(sub(sling.points[FINE - 14]!, sling.points[FINE - 1]!));
/** Where the repaired artery ends inside the pulmonary trunk, and the direction it arrives from. */
export const REPAIRED_END_MM: Vec3 = repaired.points[FINE - 1]!;
export const REPAIRED_END_DIRECTION: Vec3 = normalize(sub(repaired.points[FINE - 14]!, repaired.points[FINE - 1]!));
/** The whole sling track, for remembering the indentation it leaves behind. */
export const SLING_CENTERLINE: Centerline = resample(sling, LPA_RINGS);
export const REPAIRED_CENTERLINE: Centerline = resample(repaired, LPA_RINGS);
