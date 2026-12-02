/**
 * Developer aid: prints name, triangle count and bounds for the elements of one or
 * more FMA concepts (or raw FJ ids).  Usage: tsx pipeline/inspect.ts FMA7088 FJ2541
 */
import { boundsOf, loadConceptTable, loadElements } from './lib/bp3d.ts';

const table = loadConceptTable();
const ids = new Set<string>();
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('FMA')) for (const id of table.get(arg)?.elements ?? []) ids.add(id);
  else ids.add(arg);
}
const elements = loadElements([...ids]);
const fmt = (v: number[]) => v.map((x) => x.toFixed(0).padStart(5)).join(',');
for (const id of [...ids].sort()) {
  const element = elements.get(id)!;
  const { min, max } = boundsOf(element.positions);
  console.log(
    `${id.padEnd(8)} ${String(element.indices.length / 3).padStart(6)} tris  [${fmt(min)}]..[${fmt(max)}]  ${element.conceptId} ${element.englishName}`,
  );
}
