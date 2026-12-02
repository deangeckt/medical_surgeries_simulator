/**
 * Measures centerlines and radii of the tubular structures directly from the BodyParts3D
 * meshes and writes src/regions/thorax/landmarks.generated.json.
 *
 * Method: a structure is cut by parallel planes along a chosen axis; each cut is a closed
 * outline whose area-weighted centroid is a centerline sample.  The radius is that of the
 * circle with the same area as the cut, corrected for the cut being oblique to the vessel.
 * Tubes that bend too much for parallel cuts (the aortic arch, the branches of the arch, a
 * coronary artery) are measured with a cutting plane that turns with the tube instead
 * (lib/trace.ts).
 * All values are anatomical millimetres [left, posterior, up].
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadElements } from './lib/bp3d.ts';
import { traceTube, type TraceSpec } from './lib/trace.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
type P3 = [number, number, number];

interface TubeSpec {
  element: string;
  /** 0 = left-right, 1 = front-back, 2 = up-down */
  axis: 0 | 1 | 2;
  from: number;
  to: number;
  step: number;
}

const TUBES: Record<string, TubeSpec> = {
  trachea: { element: 'FJ2541', axis: 2, from: 1390, to: 1296, step: -4 },
  esophagus: { element: 'FJ2563', axis: 2, from: 1380, to: 1200, step: -6 },
  right_main_bronchus: { element: 'FJ2539', axis: 0, from: -10, to: -34, step: -3 },
  left_main_bronchus: { element: 'FJ2450', axis: 0, from: 10, to: 52, step: 3 },
  pulmonary_trunk: { element: 'FJ2966', axis: 2, from: 1259, to: 1283, step: 3 },
  right_pulmonary_artery: { element: 'FJ3019', axis: 0, from: 14, to: -52, step: -3 },
  left_pulmonary_artery: { element: 'FJ2924', axis: 0, from: 26, to: 70, step: 3 },
  descending_aorta: { element: 'FJ1931', axis: 2, from: 1294, to: 1200, step: -6 },
  ascending_aorta: { element: 'FJ3413', axis: 2, from: 1240, to: 1280, step: 4 },
  superior_vena_cava: { element: 'FJ3645', axis: 2, from: 1306, to: 1278, step: -4 },
  inferior_vena_cava: { element: 'FJ3441', axis: 2, from: 1100, to: 1188, step: 8 },
};

/** Curved tubes, measured with a turning plane from the given end. */
const TRACED: Record<string, { element: string } & TraceSpec> = {
  // From the ascending aorta, over the top, to where the descending aorta takes over.
  aortic_arch: { element: 'FJ3411', start: [5, -125, 1286], direction: [0.2, 0.5, 1], step: 4, maxPoints: 40 },
  // The whole descending aorta in the chest, from the arch down to the diaphragm.
  descending_aorta_whole: { element: 'FJ1931', start: [20, -66, 1292], direction: [0, 0.2, -1], step: 8, maxPoints: 40 },
  // The three branches of the arch, each from the arch upwards.
  brachiocephalic_artery: { element: 'FJ3417', start: [11, -112, 1311], direction: [-0.3, 0, 1], step: 4, maxPoints: 20 },
  left_common_carotid_artery: { element: 'FJ3483', start: [17, -100, 1310], direction: [0, 0, 1], step: 5, maxPoints: 20 },
  left_subclavian_artery: { element: 'FJ3479', start: [21.7, -91, 1310], direction: [0, 0, 1], step: 5, maxPoints: 30 },
  // From its opening on the aorta, forwards and then down the groove between the right atrium and ventricle.
  right_coronary_trunk: { element: 'FJ2723', start: [5, -133.5, 1247.5], direction: [0, -1, 1], step: 3, maxPoints: 80 },
};

const elements = loadElements([...new Set([...Object.values(TUBES), ...Object.values(TRACED)].map((tube) => tube.element))]);


/** Plane cut → list of segments in the two in-plane coordinates. */
function cut(positions: Float32Array, indices: Uint32Array, axis: number, level: number): Array<[P3, P3]> {
  const segments: Array<[P3, P3]> = [];
  for (let i = 0; i < indices.length; i += 3) {
    const crossing: P3[] = [];
    for (let edge = 0; edge < 3; edge++) {
      const a = indices[i + edge]! * 3;
      const b = indices[i + ((edge + 1) % 3)]! * 3;
      const da = positions[a + axis]! - level;
      const db = positions[b + axis]! - level;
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

/** Area and centroid of the outline(s) formed by unordered segments (Green's theorem). */
function outlineStats(segments: Array<[P3, P3]>, axis: number): { area: number; centroid: P3 } | null {
  if (segments.length < 3) return null;
  const u = (axis + 1) % 3;
  const v = (axis + 2) % 3;
  // Reference point inside the cut so segment orientation does not matter.
  const ref: P3 = [0, 0, 0];
  for (const [a, b] of segments) for (let k = 0; k < 3; k++) ref[k] = ref[k]! + (a[k]! + b[k]!) / (2 * segments.length);
  let area = 0;
  const centroid: P3 = [0, 0, 0];
  for (const [a, b] of segments) {
    const triangle = Math.abs((a[u]! - ref[u]!) * (b[v]! - ref[v]!) - (b[u]! - ref[u]!) * (a[v]! - ref[v]!)) / 2;
    area += triangle;
    for (let k = 0; k < 3; k++) centroid[k] = centroid[k]! + (triangle * (ref[k]! + a[k]! + b[k]!)) / 3;
  }
  if (area <= 0) return null;
  for (let k = 0; k < 3; k++) centroid[k] = centroid[k]! / area;
  return { area, centroid };
}

const round = (value: number) => Math.round(value * 10) / 10;
const output: Record<string, { points: P3[]; radii: number[] }> = {};

for (const [name, tube] of Object.entries(TUBES)) {
  const element = elements.get(tube.element)!;
  const samples: Array<{ centroid: P3; area: number }> = [];
  for (let level = tube.from; tube.step > 0 ? level <= tube.to : level >= tube.to; level += tube.step) {
    const stats = outlineStats(cut(element.positions, element.indices, tube.axis, level), tube.axis);
    if (stats) samples.push(stats);
  }
  const points: P3[] = [];
  const radii: number[] = [];
  samples.forEach((sample, i) => {
    const previous = samples[Math.max(0, i - 1)]!.centroid;
    const next = samples[Math.min(samples.length - 1, i + 1)]!.centroid;
    const tangent: P3 = [next[0] - previous[0], next[1] - previous[1], next[2] - previous[2]];
    const length = Math.hypot(...tangent) || 1;
    const obliquity = Math.abs(tangent[tube.axis]! / length);
    points.push([round(sample.centroid[0]), round(sample.centroid[1]), round(sample.centroid[2])]);
    radii.push(round(Math.sqrt((sample.area * obliquity) / Math.PI)));
  });
  output[name] = { points, radii };
  console.log(`\n${name}  (${tube.element})`);
  points.forEach((point, i) =>
    console.log(`   [${point.map((value) => value.toFixed(1).padStart(7)).join(',')}]  r ${radii[i]!.toFixed(1)}`),
  );
}

for (const [name, spec] of Object.entries(TRACED)) {
  const element = elements.get(spec.element)!;
  const traced = traceTube(element.positions, element.indices, spec);
  // The closed ends of a mesh give ever smaller outlines; they are not part of the tube.
  const typical = [...traced.radii].sort((a, b) => a - b)[Math.floor(traced.radii.length / 2)]!;
  let first = 0;
  let last = traced.radii.length - 1;
  while (first < last && traced.radii[first]! < 0.75 * typical) first++;
  while (last > first && traced.radii[last]! < 0.75 * typical) last--;
  const points = traced.points.slice(first, last + 1).map((p) => [round(p[0]), round(p[1]), round(p[2])] as P3);
  const radii = traced.radii.slice(first, last + 1).map(round);
  output[name] = { points, radii };
  console.log(`
${name}  (${spec.element}, traced)`);
  points.forEach((point, i) =>
    console.log(`   [${point.map((value) => value.toFixed(1).padStart(7)).join(',')}]  r ${radii[i]!.toFixed(1)}`),
  );
}

const outPath = join(ROOT, 'src', 'regions', 'thorax', 'landmarks.generated.json');
writeFileSync(
  outPath,
  JSON.stringify(
    {
      comment:
        'Generated by pipeline/extract-landmarks.ts from BodyParts3D 4.0. Anatomical millimetres [left, posterior, up]. Do not edit.',
      tubes: output,
    },
    null,
    1,
  ) + '\n',
);
console.log(`\nWrote ${outPath}`);
