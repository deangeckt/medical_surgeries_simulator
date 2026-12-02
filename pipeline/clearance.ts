/**
 * Developer aid: for a vessel centerline, prints the gap between the vessel wall and each
 * neighbouring structure at regular stations (millimetres; negative = overlap).
 * Usage: tsx pipeline/clearance.ts [sling|normal|trunk]
 */
import { NORMAL_LEFT, SLING_LEFT, TRUNK_AND_RIGHT } from '../src/procedures/pa-sling/vessels.ts';
import { splineCenterline } from '../src/viewer/geometry/curve.ts';
import { loadElements } from './lib/bp3d.ts';
import { distanceField } from './lib/distance.ts';

const NEIGHBOURS: Record<string, string> = {
  trachea: 'FJ2541',
  rBronch: 'FJ2539',
  lBronch: 'FJ2450',
  esoph: 'FJ2563',
  arch: 'FJ3411',
  descAo: 'FJ1931',
  ascAo: 'FJ3413',
  svc: 'FJ3645',
};

const which = process.argv[2] ?? 'sling';
const CENTRE = process.argv.includes('--centre');
const controls = which === 'normal' ? NORMAL_LEFT : which === 'trunk' ? TRUNK_AND_RIGHT : SLING_LEFT;
const line = splineCenterline(controls, 41);
const elements = loadElements(Object.values(NEIGHBOURS));
const fields = Object.entries(NEIGHBOURS).map(([name, id]) => {
  const element = elements.get(id)!;
  return { name, field: distanceField(element.positions, element.indices) };
});

console.log(`${which}: ${CENTRE ? "distance from centerline to" : "gap between vessel wall and"} neighbour, mm (blank = more than 12 mm)`);
console.log('  #     left   post     up    r | ' + fields.map((f) => f.name.padStart(7)).join(' '));
line.points.forEach((point, i) => {
  const cells = fields.map(({ field }) => {
    const gap = field.signedDistance(point) - (CENTRE ? 0 : line.radii[i]!);
    return gap > 12 ? '       ' : gap.toFixed(1).padStart(7);
  });
  console.log(
    `${String(i).padStart(3)} ${point.map((v) => v.toFixed(1).padStart(6)).join(' ')} ${line.radii[i]!.toFixed(1).padStart(4)} | ${cells.join(' ')}`,
  );
});
