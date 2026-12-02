/**
 * Downloads the BodyParts3D 4.0 OBJ archives and their mapping tables, and the 3.0 archive
 * (for the lobes of the lungs), into the git-ignored .cache/ directory.
 *
 * Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
 * Licence: CC BY 4.0 — "BodyParts3D, © The Database Center for Life Science
 * licensed under CC Attribution 4.0 International".
 *
 * The archive hash is pinned so that a silently changed upstream file is
 * noticed instead of quietly changing the anatomy shown on the site.
 */
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { rename, unlink } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CACHE_DIR = join(ROOT, '.cache', 'bp3d');
const BASE = 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/';

export const BP3D_FILES = {
  zip: 'partof_BP3D_4.0_obj_99.zip',
  elementParts: 'partof_element_parts.txt',
  partsList: 'partof_parts_list_e.txt',
  /** Needed only for FJ2428 (wall of ventricle), which the part-of archive lacks. */
  isaZip: 'isa_BP3D_4.0_obj_99.zip',
  isaElementParts: 'isa_element_parts.txt',
} as const;

/**
 * BodyParts3D 3.0 (2011), the same body one release earlier, from the same archive and under
 * the same licence page.  Read only for the lobes of the lungs, which 4.0 no longer has as
 * solid shapes.  `as` is the name the file is kept under in the cache.
 */
const BASE_3_0 = 'https://dbarchive.biosciencedbc.jp/data/bodyparts3d/20110915/';
export const BP3D_3_0_FILES = [
  { name: 'BodyParts3D_3.0_obj_99.zip', as: 'BodyParts3D_3.0_obj_99.zip' },
  { name: 'parts_list_e.txt', as: 'BodyParts3D_3.0_parts_list_e.txt' },
] as const;

/** SHA-256 of each archive, recorded after the first verified download. */
export const PINNED_SHA256: Record<string, string | null> = {
  [BP3D_FILES.zip]: '1fba9424c85fafa28ccebf939fd4a6b36cce216f51ae5936f790b0419cccee11',
  [BP3D_FILES.isaZip]: 'ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793',
  'BodyParts3D_3.0_obj_99.zip': '2125f6d761b14ead4ee64f71713f56f3f0f29982693ff20aac63474470cb92f4',
  'BodyParts3D_3.0_parts_list_e.txt': '824a34ed939a53375037d0d68b88ad2b63b1f0ae15a585632af2a63c2ab2e4af',
};

export function sha256File(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

async function download(name: string, base = BASE, as = name): Promise<void> {
  const target = join(CACHE_DIR, as);
  if (existsSync(target) && statSync(target).size > 0) {
    console.log(`  cached   ${as}`);
    return;
  }
  const response = await fetch(base + name, { headers: { 'User-Agent': 'surgery-atlas-asset-pipeline' } });
  if (!response.ok || !response.body) throw new Error(`Download failed for ${name}: HTTP ${response.status}`);
  const partial = target + '.part';
  await pipeline(Readable.fromWeb(response.body as never), createWriteStream(partial));
  if (existsSync(target)) await unlink(target);
  await rename(partial, target);
  console.log(`  fetched  ${as} (${(statSync(target).size / 1e6).toFixed(1)} MB)`);
}

async function main(): Promise<void> {
  mkdirSync(CACHE_DIR, { recursive: true });
  console.log('BodyParts3D 4.0 and 3.0 → ' + CACHE_DIR);
  for (const name of Object.values(BP3D_FILES)) await download(name);
  for (const file of BP3D_3_0_FILES) await download(file.name, BASE_3_0, file.as);

  for (const [name, pinned] of Object.entries(PINNED_SHA256)) {
    const hash = sha256File(join(CACHE_DIR, name));
    console.log(`  sha256   ${hash}  ${name}`);
    if (pinned === null) {
      console.warn(`  WARNING: no pinned hash for ${name}; record it in pipeline/fetch-bp3d.ts`);
    } else if (hash !== pinned) {
      throw new Error(`Archive hash mismatch for ${name}.\n  expected ${pinned}\n  actual   ${hash}`);
    }
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
