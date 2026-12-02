/**
 * The abdomen model (public/models/abdomen.glb): that it holds what the manifest says, the
 * right way round, in the same frame as the chest model.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { signedVolume } from '../../../pipeline/lib/mesh.ts';
import { loadRegion, type RegionMesh } from '../../testing/region.ts';
import { ORIGIN_MM, viewerToAnatomical } from '../thorax/frame.ts';

interface ManifestStructure {
  id: string;
  role: string;
  within?: string;
}
const manifest = JSON.parse(readFileSync('pipeline/manifest/abdomen.json', 'utf8')) as { originMm: number[]; structures: ManifestStructure[] };

let abdomen: Map<string, RegionMesh>;
let chest: Map<string, RegionMesh>;
beforeAll(async () => {
  abdomen = await loadRegion('abdomen');
  chest = await loadRegion();
});

/** The middle of a structure's vertices. */
const middle = (region: Map<string, RegionMesh>, id: string): [number, number, number] => {
  const { positions } = region.get(id)!;
  const sum = [0, 0, 0];
  for (let i = 0; i < positions.length; i += 3) {
    const p = viewerToAnatomical([positions[i]!, positions[i + 1]!, positions[i + 2]!]);
    for (let k = 0; k < 3; k++) sum[k]! += p[k]!;
  }
  const count = positions.length / 3;
  return [sum[0]! / count, sum[1]! / count, sum[2]! / count];
};
const litres = (id: string) => signedVolume(abdomen.get(id)!) * 1000;

describe('the abdomen model', () => {
  it('holds exactly the structures of its manifest', () => {
    const wholes = new Set(manifest.structures.map((structure) => structure.within).filter(Boolean));
    const expected = [...manifest.structures.map((structure) => structure.id), ...wholes].sort();
    expect([...abdomen.keys()].sort()).toEqual(expected);
  });

  it('shares the chest model’s frame, so the two can be shown together', () => {
    expect(manifest.originMm).toEqual([...ORIGIN_MM]);
    // The vena cava runs through both models: where the chest's piece ends, the abdomen's continues.
    const upper = middle(chest, 'inferior_vena_cava');
    const lower = middle(abdomen, 'inferior_vena_cava');
    expect(Math.abs(upper[0] - lower[0])).toBeLessThan(15);
    expect(Math.abs(upper[1] - lower[1])).toBeLessThan(15);
    // The diaphragm sits under the heart.
    expect(middle(abdomen, 'diaphragm')[2]).toBeLessThan(middle(chest, 'heart')[2]);
  });

  it('is the right way round: liver and gallbladder on the patient’s right, stomach and spleen on the left', () => {
    expect(middle(abdomen, 'liver')[0]).toBeLessThan(-20);
    expect(middle(abdomen, 'gallbladder')[0]).toBeLessThan(-20);
    expect(middle(abdomen, 'appendix')[0]).toBeLessThan(-20);
    expect(middle(abdomen, 'stomach')[0]).toBeGreaterThan(20);
    expect(middle(abdomen, 'spleen')[0]).toBeGreaterThan(50);
    expect(middle(abdomen, 'right_kidney')[0]).toBeLessThan(-30);
    expect(middle(abdomen, 'left_kidney')[0]).toBeGreaterThan(30);
    // The aorta lies to the left of the vena cava.
    expect(middle(abdomen, 'abdominal_aorta')[0]).toBeGreaterThan(middle(abdomen, 'inferior_vena_cava')[0]);
  });

  it('is the right way up and front to back', () => {
    const height = (id: string) => middle(abdomen, id)[2];
    expect(height('liver')).toBeGreaterThan(height('right_kidney'));
    expect(height('right_kidney')).toBeGreaterThan(height('appendix'));
    expect(height('appendix')).toBeGreaterThan(height('urinary_bladder'));
    // The kidneys lie at the back, behind the gut.
    expect(middle(abdomen, 'right_kidney')[1]).toBeGreaterThan(middle(abdomen, 'small_intestine')[1] + 30);
    // The right kidney sits a little lower than the left, under the liver.
    expect(height('right_kidney')).toBeLessThan(height('left_kidney'));
  });

  it('stores the liver as eight segments that add up to one adult liver', () => {
    const segments = manifest.structures.filter((structure) => structure.within === 'liver').map((structure) => structure.id);
    expect(segments).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `liver_segment_${n}`));
    expect(abdomen.get('liver')!.pieces!.sort()).toEqual(segments);
    const total = segments.reduce((sum, id) => sum + litres(id), 0);
    expect(total).toBeGreaterThan(1.2);
    expect(total).toBeLessThan(2.0);
    // Segments 2 to 4 are the left half, 5 to 8 the right half.
    for (const n of [2, 3]) expect(middle(abdomen, `liver_segment_${n}`)[0]).toBeGreaterThan(middle(abdomen, 'liver_segment_4')[0]);
    for (const n of [5, 6, 7, 8]) expect(middle(abdomen, `liver_segment_${n}`)[0]).toBeLessThan(middle(abdomen, 'liver_segment_4')[0]);
  });

  it('has organs of believable size', () => {
    for (const kidney of ['right_kidney', 'left_kidney']) {
      expect(litres(kidney)).toBeGreaterThan(0.08);
      expect(litres(kidney)).toBeLessThan(0.25);
    }
    expect(litres('spleen')).toBeGreaterThan(0.06);
    expect(litres('spleen')).toBeLessThan(0.35);
    expect(litres('gallbladder')).toBeGreaterThan(0.008);
    expect(litres('gallbladder')).toBeLessThan(0.08);
  });
});
