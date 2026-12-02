/**
 * Reading BodyParts3D 4.0 element meshes out of the cached archive.
 *
 * Source coordinates (verified from the OBJ headers and by pipeline/validate-assets.ts):
 *   millimetres; +Z superior (towards the head); +Y posterior; +X patient-left.
 */
import { unzipSync } from 'fflate';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CACHE_DIR = join(ROOT, '.cache', 'bp3d');
/**
 * The part-of archive holds almost everything; the is-a archive is consulted only for
 * elements the part-of archive lacks (FJ2428, wall of ventricle).
 */
export const ZIP_NAMES = ['partof_BP3D_4.0_obj_99.zip', 'isa_BP3D_4.0_obj_99.zip'] as const;
export const ELEMENT_PARTS = 'partof_element_parts.txt';
/**
 * BodyParts3D 3.0 (2011), the same body one release earlier.  It is read only for what 4.0
 * left out: the lobes of the lungs as solid shapes.  Its files are named by concept
 * (FMA7333.obj) and carry no header fields; names come from its parts list.
 */
export const ZIP_3_0 = 'BodyParts3D_3.0_obj_99.zip';
export const PARTS_LIST_3_0 = 'BodyParts3D_3.0_parts_list_e.txt';
/** How an element of the 3.0 release is written in a manifest and in the element lists. */
export const RELEASE_3_0_PREFIX = '3.0/';

export interface Bp3dElement {
  fileId: string;
  conceptId: string;
  englishName: string;
  /** Source-space positions in millimetres, xyz interleaved. */
  positions: Float32Array;
  indices: Uint32Array;
}

/** Extracts and parses the requested element files (e.g. "FJ2541") from the archive. */
export function loadElements(fileIds: readonly string[]): Map<string, Bp3dElement> {
  const decoder = new TextDecoder();
  const result = new Map<string, Bp3dElement>();
  for (const zipName of ZIP_NAMES) {
    const missing = fileIds.filter((id) => !result.has(id));
    if (missing.length === 0) break;
    const wanted = new Set(missing.map((id) => `${id}.obj`));
    const zip = readFileSync(join(CACHE_DIR, zipName));
    const files = unzipSync(zip, { filter: (file) => wanted.has(file.name.split('/').pop() ?? '') });
    for (const [name, bytes] of Object.entries(files)) {
      const element = parseObj(decoder.decode(bytes));
      const expected = (name.split('/').pop() ?? '').replace(/\.obj$/, '');
      if (element.fileId !== expected) throw new Error(`${name}: header File ID is ${element.fileId}`);
      result.set(element.fileId, element);
    }
  }
  for (const id of fileIds) if (!result.has(id)) throw new Error(`Element ${id} not found in any archive`);
  return result;
}

/** Reads whole concepts (e.g. "FMA7333") out of the 3.0 archive.  Their file id is "3.0/" + the concept id. */
export function loadRelease3Elements(conceptIds: readonly string[]): Map<string, Bp3dElement> {
  const result = new Map<string, Bp3dElement>();
  if (conceptIds.length === 0) return result;
  const names = new Map<string, string>();
  for (const line of readFileSync(join(CACHE_DIR, PARTS_LIST_3_0), 'utf8').split('\n').slice(1)) {
    const [id, name] = line.trim().split('\t');
    if (id && name) names.set(id, name);
  }
  const wanted = new Set(conceptIds.map((id) => `${id}.obj`));
  const base = (name: string) => name.split(/[\\/]/).pop() ?? '';
  const files = unzipSync(readFileSync(join(CACHE_DIR, ZIP_3_0)), { filter: (file) => wanted.has(base(file.name)) });
  const decoder = new TextDecoder();
  for (const [name, bytes] of Object.entries(files)) {
    const conceptId = base(name).replace(/\.obj$/, '');
    const englishName = names.get(conceptId);
    if (!englishName) throw new Error(`${conceptId} is not in the 3.0 parts list`);
    const parsed = parseObj(decoder.decode(bytes));
    result.set(RELEASE_3_0_PREFIX + conceptId, { ...parsed, fileId: RELEASE_3_0_PREFIX + conceptId, conceptId, englishName });
  }
  for (const id of conceptIds) if (!result.has(RELEASE_3_0_PREFIX + id)) throw new Error(`Concept ${id} not found in the 3.0 archive`);
  return result;
}

export function parseObj(text: string): Bp3dElement {
  const positions: number[] = [];
  const indices: number[] = [];
  let fileId = '';
  let conceptId = '';
  let englishName = '';
  for (const line of text.split('\n')) {
    if (line.startsWith('v ')) {
      const parts = line.split(/\s+/);
      positions.push(Number(parts[1]), Number(parts[2]), Number(parts[3]));
    } else if (line.startsWith('f ')) {
      const parts = line.trim().split(/\s+/);
      if (parts.length !== 4) throw new Error(`Non-triangular face: ${line}`);
      for (let i = 1; i < 4; i++) indices.push(parseInt(parts[i]!, 10) - 1);
    } else if (line.startsWith('# File ID')) {
      fileId = line.split(':')[1]!.trim();
    } else if (line.startsWith('# Concept ID')) {
      conceptId = line.split(':')[1]!.trim();
    } else if (line.startsWith('# English name')) {
      englishName = line.split(':')[1]!.trim();
    }
  }
  if (positions.some((value) => !Number.isFinite(value))) throw new Error(`${fileId}: non-finite vertex`);
  return { fileId, conceptId, englishName, positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}

/** concept id → { name, element file ids } from partof_element_parts.txt. */
export function loadConceptTable(): Map<string, { name: string; elements: string[] }> {
  const text = readFileSync(join(CACHE_DIR, ELEMENT_PARTS), 'utf8');
  const table = new Map<string, { name: string; elements: string[] }>();
  for (const line of text.split('\n').slice(1)) {
    const [conceptId, name, fileId] = line.trim().split('\t');
    if (!conceptId || !name || !fileId) continue;
    let entry = table.get(conceptId);
    if (!entry) table.set(conceptId, (entry = { name, elements: [] }));
    entry.elements.push(fileId);
  }
  return table;
}

export function boundsOf(positions: Float32Array): { min: [number, number, number]; max: [number, number, number] } {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let axis = 0; axis < 3; axis++) {
      const value = positions[i + axis]!;
      if (value < min[axis]!) min[axis] = value;
      if (value > max[axis]!) max[axis] = value;
    }
  }
  return { min, max };
}
