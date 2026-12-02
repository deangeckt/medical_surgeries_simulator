/**
 * Builds public/models/<region>.glb from BodyParts3D element meshes.
 *
 * - One named glTF node per structure in the manifest, metadata in `extras`.
 * - Coordinates: source is millimetres with +X patient-left, +Y posterior, +Z superior.
 *   Output is metres, Y-up, with +X patient-left, +Y superior, +Z anterior.  The mapping
 *   (x, y, z) → (x, z, −y) is a pure rotation, so left and right are never mirrored.
 * - Geometry is not simplified.  Deformable structures are midpoint-subdivided, which
 *   adds vertices without changing the surface.
 */
import { Document, NodeIO } from '@gltf-transform/core';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConceptTable, loadElements, type Bp3dElement } from './lib/bp3d.ts';
import { computeNormals, mergeMeshes, refineLongEdges, signedVolume, subdivide, type TriMesh } from './lib/mesh.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REGION = process.argv[2] ?? 'thorax';

interface ManifestStructure {
  id: string;
  role: 'anatomy' | 'context' | 'reference';
  fma: string;
  elements?: string[];
  expect?: string | string[];
  fromConcept?: string;
  nameFilter?: string;
  expectPattern?: string;
  subdivide?: number;
  deformable?: boolean;
}
interface Manifest {
  region: string;
  source: string;
  originMm: [number, number, number];
  /** Deformable structures get extra vertices inside this box (anatomical mm) so dents are smooth. */
  refine?: { maxEdgeMm: number; boxMm: [[number, number, number], [number, number, number]] };
  structures: ManifestStructure[];
}

const manifest = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'manifest', `${REGION}.json`), 'utf8')) as Manifest;
const concepts = loadConceptTable();

// Resolve every structure to an explicit element list.
const claimed = new Set<string>();
for (const structure of manifest.structures) for (const id of structure.elements ?? []) claimed.add(id);
const resolved = manifest.structures.map((structure) => {
  if (structure.elements) return { structure, ids: structure.elements };
  const concept = concepts.get(structure.fromConcept!);
  if (!concept) throw new Error(`${structure.id}: unknown concept ${structure.fromConcept}`);
  return { structure, ids: concept.elements.filter((id) => !claimed.has(id)) };
});

const allIds = [...new Set(resolved.flatMap((entry) => entry.ids))];
const elements = loadElements(allIds);

function checkName(structure: ManifestStructure, element: Bp3dElement, index: number): void {
  const name = element.englishName.toLowerCase();
  if (structure.expect !== undefined) {
    const expected = Array.isArray(structure.expect) ? structure.expect[index]! : structure.expect;
    if (!name.startsWith(expected.toLowerCase())) {
      throw new Error(`${structure.id}: ${element.fileId} is "${element.englishName}", expected "${expected}"`);
    }
  }
  if (structure.expectPattern !== undefined && !name.includes(structure.expectPattern)) {
    throw new Error(`${structure.id}: ${element.fileId} is "${element.englishName}", expected /${structure.expectPattern}/`);
  }
}

function toViewerSpace(element: Bp3dElement): TriMesh {
  const [ox, oy, oz] = manifest.originMm;
  const source = element.positions;
  const positions = new Float32Array(source.length);
  for (let i = 0; i < source.length; i += 3) {
    positions[i] = (source[i]! - ox) / 1000;
    positions[i + 1] = (source[i + 2]! - oz) / 1000;
    positions[i + 2] = -(source[i + 1]! - oy) / 1000;
  }
  return { positions, indices: element.indices };
}

const doc = new Document();
doc.getRoot().getAsset().generator = 'surgery-atlas pipeline/build-region.ts';
doc.getRoot().getAsset().copyright =
  'Anatomy: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Modified (see ATTRIBUTION.md).';
const buffer = doc.createBuffer();
const scene = doc.createScene(REGION);
const report: string[] = [];
const attributionRows: string[] = [];

for (const { structure, ids } of resolved) {
  let selected = ids.map((id) => elements.get(id)!);
  if (structure.nameFilter) {
    const filter = structure.nameFilter;
    selected = selected.filter((element) => element.englishName.toLowerCase().includes(filter));
  }
  if (selected.length === 0) throw new Error(`${structure.id}: no elements selected`);
  selected.forEach((element, index) => checkName(structure, element, index));

  let mesh = mergeMeshes(selected.map(toViewerSpace));
  if (structure.subdivide) mesh = subdivide(mesh, structure.subdivide);
  if (structure.deformable && manifest.refine) {
    // The box is given in anatomical millimetres; convert its corners the same way as the vertices.
    const [ox, oy, oz] = manifest.originMm;
    const [lo, hi] = manifest.refine.boxMm;
    const corners = [lo, hi].map(([x, y, z]) => [(x - ox) / 1000, (z - oz) / 1000, -(y - oy) / 1000]);
    const min = [0, 1, 2].map((k) => Math.min(corners[0]![k]!, corners[1]![k]!));
    const max = [0, 1, 2].map((k) => Math.max(corners[0]![k]!, corners[1]![k]!));
    mesh = refineLongEdges(mesh, manifest.refine.maxEdgeMm / 1000, { min, max });
  }
  const volume = signedVolume(mesh);
  if (!(volume > 0)) throw new Error(`${structure.id}: signed volume ${volume} is not positive (inverted winding?)`);
  const normals = computeNormals(mesh);

  const primitive = doc
    .createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(mesh.positions).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(normals).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(mesh.indices).setBuffer(buffer));
  const node = doc
    .createNode(structure.id)
    .setMesh(doc.createMesh(structure.id).addPrimitive(primitive))
    .setExtras({
      id: structure.id,
      role: structure.role,
      fma: structure.fma,
      deformable: structure.deformable === true,
      elements: selected.map((element) => element.fileId),
    });
  scene.addChild(node);

  report.push(
    `${structure.id.padEnd(28)} ${structure.role.padEnd(9)} ${String(selected.length).padStart(3)} el ` +
      `${String(mesh.indices.length / 3).padStart(7)} tris  vol ${(volume * 1e6).toFixed(1).padStart(7)} cm³`,
  );
  attributionRows.push(
    `| ${structure.id} | ${structure.fma} | ${selected.map((element) => element.fileId).join(' ')} | ${[structure.subdivide ? `midpoint subdivision ×${structure.subdivide}` : '', structure.deformable ? 'long edges split near the carina' : ''].filter(Boolean).join('; ') || '—'} |`,
  );
}

const outDir = join(ROOT, 'public', 'models');
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, `${REGION}.glb`);
const glb = await new NodeIO().writeBinary(doc);
writeFileSync(outPath, glb);
writeFileSync(
  join(outDir, `${REGION}.elements.md`),
  `# ${REGION}.glb — source elements\n\nGenerated by \`pipeline/build-region.ts\`. Do not edit.\n\n` +
    `| Structure | FMA concept | BodyParts3D element files | Geometry change |\n|---|---|---|---|\n${attributionRows.join('\n')}\n`,
);

console.log(report.join('\n'));
console.log(`\nWrote ${outPath} (${(glb.byteLength / 1e6).toFixed(2)} MB)`);
