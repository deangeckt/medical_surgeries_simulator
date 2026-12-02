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
import { loadConceptTable, loadElements, loadRelease3Elements, RELEASE_3_0_PREFIX, type Bp3dElement } from './lib/bp3d.ts';
import { cutByPlane } from './lib/cut.ts';
import { computeNormals, mergeMeshes, refineLongEdges, signedVolume, subdivide, type TriMesh } from './lib/mesh.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REGION = process.argv[2] ?? 'thorax';

interface ManifestStructure {
  id: string;
  role: 'anatomy' | 'context' | 'reference';
  fma: string;
  /**
   * "3.0": the structure comes from the BodyParts3D 3.0 release, where `elements` are whole
   * concepts (the lobes of the lungs, which 4.0 no longer has as solid shapes).
   */
  release?: '3.0';
  elements?: string[];
  expect?: string | string[];
  /** One FMA concept, or several, whose elements make up the structure. */
  fromConcept?: string | string[];
  /** Element files added to those of `fromConcept`. */
  plus?: string[];
  /** Element files of `fromConcept` to leave out. */
  exclude?: string[];
  /** The larger structure this is a piece of: a procedure may list that one and get all its pieces as one. */
  within?: string;
  nameFilter?: string;
  expectPattern?: string;
  subdivide?: number;
  deformable?: boolean;
  /**
   * Cuts off the part of this structure in front of a plane (anatomical millimetres; the
   * normal points at the part to remove) and hands it to a structure further down the list.
   * Only what lies inside the zone box is cut.
   */
  /**
   * Makes the structure a moved copy of its elements: rotated and shifted as one rigid body,
   * never mirrored or scaled.  Each frame is a centre and two directions (anatomical
   * millimetres): the long axis, and the way a chosen face points.  The copy is set down so
   * that the `from` frame lands on the `to` frame.
   */
  place?: { from: PlaceFrame; to: PlaceFrame };
  cutAway?: {
    to: string;
    /** Element files the cut applies to; the structure's other elements are left whole. */
    only?: string[];
    pointMm: [number, number, number];
    normalMm: [number, number, number];
    zoneMm: [[number, number, number], [number, number, number]];
  };
}
interface PlaceFrame {
  centreMm: [number, number, number];
  longMm: [number, number, number];
  faceMm: [number, number, number];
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
  if (structure.release === '3.0') return { structure, ids: structure.elements!.map((id) => RELEASE_3_0_PREFIX + id) };
  if (structure.elements) return { structure, ids: structure.elements };
  const ids = new Set<string>();
  for (const conceptId of [structure.fromConcept!].flat()) {
    const concept = concepts.get(conceptId);
    if (!concept) throw new Error(`${structure.id}: unknown concept ${conceptId}`);
    for (const id of concept.elements) if (!claimed.has(id)) ids.add(id);
  }
  for (const id of structure.plus ?? []) ids.add(id);
  for (const id of structure.exclude ?? []) {
    if (!ids.delete(id)) throw new Error(`${structure.id}: excluded element ${id} is not in the concept`);
  }
  return { structure, ids: [...ids] };
});

const allIds = [...new Set(resolved.flatMap((entry) => entry.ids))];
const elements = new Map([
  ...loadElements(allIds.filter((id) => !id.startsWith(RELEASE_3_0_PREFIX))),
  ...loadRelease3Elements(allIds.filter((id) => id.startsWith(RELEASE_3_0_PREFIX)).map((id) => id.slice(RELEASE_3_0_PREFIX.length))),
]);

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

type Triple = [number, number, number];
/** Right-handed unit axes of a placement frame: the long axis, the facing direction squared up to it, and their cross product. */
function axesOf(frame: PlaceFrame): [Triple, Triple, Triple] {
  const unit = (v: Triple): Triple => {
    const l = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const a = unit(frame.longMm);
  const along = frame.faceMm[0] * a[0] + frame.faceMm[1] * a[1] + frame.faceMm[2] * a[2];
  const b = unit([frame.faceMm[0] - along * a[0], frame.faceMm[1] - along * a[1], frame.faceMm[2] - along * a[2]]);
  return [a, b, [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]];
}

/** The element moved as a rigid body from one frame to another (source millimetres). */
function placed(element: Bp3dElement, { from, to }: NonNullable<ManifestStructure['place']>): Bp3dElement {
  const A = axesOf(from);
  const B = axesOf(to);
  const positions = new Float32Array(element.positions.length);
  for (let i = 0; i < positions.length; i += 3) {
    const v = [element.positions[i]! - from.centreMm[0], element.positions[i + 1]! - from.centreMm[1], element.positions[i + 2]! - from.centreMm[2]];
    const local = A.map((axis) => v[0]! * axis[0] + v[1]! * axis[1] + v[2]! * axis[2]);
    for (let k = 0; k < 3; k++) positions[i + k] = to.centreMm[k]! + local[0]! * B[0][k]! + local[1]! * B[1][k]! + local[2]! * B[2][k]!;
  }
  return { ...element, positions };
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
/** Pieces cut off one structure, waiting for the structure they belong to. */
const handedOver = new Map<string, TriMesh[]>();

for (const { structure, ids } of resolved) {
  let selected = ids.map((id) => elements.get(id)!);
  if (structure.nameFilter) {
    const filter = structure.nameFilter;
    selected = selected.filter((element) => element.englishName.toLowerCase().includes(filter));
  }
  const received = handedOver.get(structure.id) ?? [];
  handedOver.delete(structure.id);
  if (selected.length === 0 && received.length === 0) throw new Error(`${structure.id}: no elements selected`);
  selected.forEach((element, index) => checkName(structure, element, index));
  if (structure.place) selected = selected.map((element) => placed(element, structure.place!));

  // A cut may be limited to some of the structure's elements; the others are left whole.
  const toCut = structure.cutAway?.only;
  if (toCut) for (const id of toCut) if (!selected.some((element) => element.fileId === id)) throw new Error(`${structure.id}: element ${id} to cut is not in the structure`);
  const whole = toCut ? selected.filter((element) => !toCut.includes(element.fileId)) : [];
  let mesh = mergeMeshes(toCut ? selected.filter((element) => toCut.includes(element.fileId)).map(toViewerSpace) : [...selected.map(toViewerSpace), ...received]);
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
  if (structure.cutAway) {
    const [ox, oy, oz] = manifest.originMm;
    const { to, pointMm, normalMm, zoneMm } = structure.cutAway;
    const corners = zoneMm.map(([x, y, z]) => [(x - ox) / 1000, (z - oz) / 1000, -(y - oy) / 1000]);
    const pieces = cutByPlane(mesh, {
      point: [(pointMm[0] - ox) / 1000, (pointMm[2] - oz) / 1000, -(pointMm[1] - oy) / 1000],
      normal: [normalMm[0], normalMm[2], -normalMm[1]],
      zone: {
        min: [0, 1, 2].map((k) => Math.min(corners[0]![k]!, corners[1]![k]!)) as [number, number, number],
        max: [0, 1, 2].map((k) => Math.max(corners[0]![k]!, corners[1]![k]!)) as [number, number, number],
      },
    });
    mesh = toCut ? mergeMeshes([pieces.kept, ...whole.map(toViewerSpace), ...received]) : pieces.kept;
    handedOver.set(to, [...(handedOver.get(to) ?? []), pieces.cut]);
    report.push(`  cut ${(signedVolume(pieces.cut) * 1e6).toFixed(2)} cm³ off ${structure.id} for ${to}`);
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
      ...(structure.within ? { within: structure.within } : {}),
      elements: selected.map((element) => element.fileId),
    });
  scene.addChild(node);

  report.push(
    `${structure.id.padEnd(28)} ${structure.role.padEnd(9)} ${String(selected.length).padStart(3)} el ` +
      `${String(mesh.indices.length / 3).padStart(7)} tris  vol ${(volume * 1e6).toFixed(1).padStart(7)} cm³`,
  );
  attributionRows.push(
    `| ${structure.id} | ${structure.fma} | ${selected.map((element) => element.fileId).join(' ') || '(part of the element above)'} | ${[structure.subdivide ? `midpoint subdivision ×${structure.subdivide}` : '', structure.deformable ? 'long edges split near the carina' : '', structure.cutAway ? `the part beyond a plane cut off and moved to ${structure.cutAway.to}; both pieces closed with a flat cap` : '', received.length ? 'with the piece cut off a structure above' : '', structure.exclude ? `without ${structure.exclude.join(' and ')}, which lie far from the lung` : '', structure.place ? 'a copy, rotated and shifted as one rigid body to another place (not mirrored, not scaled)' : ''].filter(Boolean).join('; ') || '—'} |`,
  );
}

if (handedOver.size > 0) throw new Error(`Nothing received the piece cut off for: ${[...handedOver.keys()].join(', ')}`);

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
