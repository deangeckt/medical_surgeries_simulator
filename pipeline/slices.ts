/**
 * Developer aid: axial "CT-like" slice table of the mediastinum in source millimetres
 * (+X patient-left, +Y posterior, +Z superior).  For each level it prints the left-right
 * and front-back extent of every structure, which is how the room available for the
 * sling course between trachea and esophagus was assessed.
 * Usage: tsx pipeline/slices.ts [zFrom] [zTo] [step]
 */
import { loadElements } from './lib/bp3d.ts';

const STRUCTURES: Record<string, string> = {
  trachea: 'FJ2541',
  rBronchus: 'FJ2539',
  lBronchus: 'FJ2450',
  esophagus: 'FJ2563',
  ascAorta: 'FJ3413',
  arch: 'FJ3411',
  descAorta: 'FJ1931',
  svc: 'FJ3645',
  trunk: 'FJ2966',
  rpa: 'FJ3019',
  lpa: 'FJ2924',
};

const zFrom = Number(process.argv[2] ?? 1250);
const zTo = Number(process.argv[3] ?? 1320);
const step = Number(process.argv[4] ?? 5);
const elements = loadElements(Object.values(STRUCTURES));

/** Intersects every triangle with the plane z = level and returns the crossing points. */
function slice(positions: Float32Array, indices: Uint32Array, level: number): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i < indices.length; i += 3) {
    for (let edge = 0; edge < 3; edge++) {
      const a = indices[i + edge]! * 3;
      const b = indices[i + ((edge + 1) % 3)]! * 3;
      const za = positions[a + 2]! - level;
      const zb = positions[b + 2]! - level;
      if (za * zb < 0) {
        const t = za / (za - zb);
        points.push([
          positions[a]! + t * (positions[b]! - positions[a]!),
          positions[a + 1]! + t * (positions[b + 1]! - positions[a + 1]!),
        ]);
      }
    }
  }
  return points;
}

for (let z = zTo; z >= zFrom; z -= step) {
  console.log(`\n── z = ${z} mm ───────────────  x: right(−) … left(+)      y: front(−) … back(+)`);
  for (const [name, id] of Object.entries(STRUCTURES)) {
    const element = elements.get(id)!;
    const points = slice(element.positions, element.indices, z);
    if (points.length === 0) continue;
    const xs = points.map((p) => p[0]);
    const ys = points.map((p) => p[1]);
    const f = (v: number) => v.toFixed(0).padStart(5);
    console.log(
      `  ${name.padEnd(10)} x ${f(Math.min(...xs))} …${f(Math.max(...xs))}   y ${f(Math.min(...ys))} …${f(Math.max(...ys))}`,
    );
  }
}
