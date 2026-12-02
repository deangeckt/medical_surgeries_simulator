/**
 * The region's tables hang together, every link is one that was checked, and the model
 * file is the body it claims to be, the right way round.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { signedVolume } from '../../../pipeline/lib/mesh.ts';
import { loadRegion, type RegionMesh } from '../../testing/region.ts';
import { viewerToAnatomical } from './frame.ts';
import { PART_GROUPS, PIECES, STRUCTURES, STRUCTURE_IDS, partsFor } from './structures.ts';
import { VERIFIED_WIKIPEDIA } from './verifiedLinks.ts';

describe('structures', () => {
  it('each have a name, a description and a verified Wikipedia link', () => {
    for (const id of STRUCTURE_IDS) {
      const info = STRUCTURES[id];
      expect(info.id).toBe(id);
      expect(info.name.length).toBeGreaterThan(2);
      expect(info.description.length).toBeGreaterThan(40);
      expect(VERIFIED_WIKIPEDIA.has(info.wikipedia), `${id}: ${info.wikipedia}`).toBe(true);
    }
  });
});

describe('part groups', () => {
  it('list every structure exactly once', () => {
    const listed = PART_GROUPS.flatMap((group) => group.parts);
    expect([...listed].sort()).toEqual([...STRUCTURE_IDS].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('are cut down to what one procedure shows, with its own words on top', () => {
    const parts = partsFor({
      structures: ['heart', 'trachea'],
      structureNotes: { heart: { description: 'Said differently here.' } },
    });
    expect(parts.ids).toEqual(['trachea', 'heart']);
    expect(parts.groups.map((group) => group.parts)).toEqual([['heart'], ['trachea']]);
    expect(parts.info.heart!.description).toBe('Said differently here.');
    expect(parts.info.heart!.name).toBe(STRUCTURES.heart.name);
    expect(parts.info.trachea).toEqual(STRUCTURES.trachea);
    expect(parts.info.esophagus).toBeUndefined();
  });
});

describe('region model', () => {
  let region: Map<string, RegionMesh>;
  beforeAll(async () => {
    region = await loadRegion();
  });
  const centroid = (mesh: RegionMesh): [number, number, number] => {
    const sum = [0, 0, 0];
    for (let i = 0; i < mesh.positions.length; i += 3) for (let k = 0; k < 3; k++) sum[k]! += mesh.positions[i + k]!;
    const count = mesh.positions.length / 3;
    return viewerToAnatomical([sum[0]! / count, sum[1]! / count, sum[2]! / count]);
  };

  it('contains every structure drawn from a mesh, and reference meshes are marked as such', () => {
    for (const id of STRUCTURE_IDS) {
      if (STRUCTURES[id].source === 'mesh') expect(region.get(id), id).toBeDefined();
    }
    for (const mesh of region.values()) {
      if (mesh.id.startsWith('ref_')) expect(mesh.role).toBe('reference');
    }
  });

  it('stores in pieces exactly the structures the region says it does', () => {
    const inModel = Object.fromEntries([...region.values()].filter((mesh) => mesh.pieces).map((mesh) => [mesh.id, mesh.pieces]));
    expect(inModel).toEqual(PIECES);
    for (const [whole, pieces] of Object.entries(PIECES)) {
      const total = pieces.reduce((sum, id) => sum + region.get(id)!.indices.length, 0);
      expect(region.get(whole)!.indices.length).toBe(total);
    }
  });

  it('has outward-facing surfaces (not turned inside out)', () => {
    for (const mesh of region.values()) expect(signedVolume(mesh), mesh.id).toBeGreaterThan(0);
  });

  it('is the right way round: left is left, front is front, up is up', () => {
    const at = (id: string) => centroid(region.get(id)!);
    // Left/right, from three independent pairs.
    expect(at('left_lung_airways')[0]).toBeGreaterThan(at('right_lung_airways')[0] + 40);
    expect(at('superior_vena_cava')[0]).toBeLessThan(at('trachea')[0]); // the vena cava is on the right
    expect(at('descending_aorta')[0]).toBeGreaterThan(at('trachea')[0]); // the descending aorta on the left
    expect(at('heart')[0]).toBeGreaterThan(at('trachea')[0]); // the heart lies mostly to the left
    // Front/back: heart in front of esophagus, which is behind the trachea.
    expect(at('heart')[1]).toBeLessThan(at('esophagus')[1] - 20);
    expect(at('ref_pulmonary_trunk')[1]).toBeLessThan(at('descending_aorta')[1] - 40);
    // Up/down: the trachea is above the heart.
    expect(at('trachea')[2]).toBeGreaterThan(at('heart')[2] + 60);
  });

  it('has the heart’s chambers and great veins where anatomy puts them', () => {
    const at = (id: string) => centroid(region.get(id)!);
    const atrium = at('ref_cavity_right_atrium');
    const ventricle = at('ref_cavity_right_ventricle');
    // The right atrium is to the right of and behind the right ventricle.
    expect(atrium[0]).toBeLessThan(ventricle[0] - 10);
    expect(atrium[1]).toBeGreaterThan(ventricle[1] + 10);
    // The inferior vena cava comes up from below into the right atrium; the superior one down from above.
    expect(at('inferior_vena_cava')[2]).toBeLessThan(atrium[2] - 40);
    expect(at('superior_vena_cava')[2]).toBeGreaterThan(atrium[2] + 40);
    expect(Math.abs(at('inferior_vena_cava')[0] - atrium[0])).toBeLessThan(15);
    // The coronary arteries lie on the heart: right one on the right, left one on the left.
    expect(at('ref_right_coronary_trunk')[0]).toBeLessThan(at('left_coronary_artery')[0] - 15);
  });
});
