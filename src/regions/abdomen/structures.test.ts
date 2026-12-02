/**
 * The abdomen's tables hang together, every link is one that was checked, and they describe
 * the model file that was built.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { partsFor, restOfRegion } from '../parts.ts';
import { loadRegion, type RegionMesh } from '../../testing/region.ts';
import { ABDOMEN } from './region.ts';
import { PART_GROUPS, PIECES, STRUCTURES, STRUCTURE_IDS } from './structures.ts';
import { VERIFIED_WIKIPEDIA } from './verifiedLinks.ts';

describe('structures of the abdomen', () => {
  it('each have a name, a description and a verified Wikipedia link', () => {
    for (const id of STRUCTURE_IDS) {
      const info = STRUCTURES[id];
      expect(info.id).toBe(id);
      expect(info.name.length).toBeGreaterThan(2);
      expect(info.description.length).toBeGreaterThan(40);
      expect(VERIFIED_WIKIPEDIA.has(info.wikipedia), `${id}: ${info.wikipedia}`).toBe(true);
    }
    // No two parts share a name in the list.
    expect(new Set(STRUCTURE_IDS.map((id) => STRUCTURES[id].name)).size).toBe(STRUCTURE_IDS.length);
  });

  it('say so where a part is this project’s drawing and not the model body’s data', () => {
    for (const id of STRUCTURE_IDS) {
      const info = STRUCTURES[id];
      if (info.source === 'vessel' || info.placedByAnOperation) expect(info.description, id).toMatch(/by this project/);
    }
  });
});

describe('part groups of the abdomen', () => {
  it('list every structure exactly once', () => {
    const listed = PART_GROUPS.flatMap((group) => group.parts);
    expect([...listed].sort()).toEqual([...STRUCTURE_IDS].sort());
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('are cut down to what one procedure shows', () => {
    const parts = partsFor(ABDOMEN, { structures: ['liver', 'gallbladder', 'right_kidney'] });
    expect(parts.ids).toEqual(['liver', 'gallbladder', 'right_kidney']);
    expect(parts.groups.map((group) => group.id)).toEqual(['biliary', 'liver', 'urinary']);
  });
});

describe('the rest of the abdomen, offered by every walkthrough', () => {
  it('is every part of the body in the model that the walkthrough does not list, whole or by piece', () => {
    const rest = restOfRegion(ABDOMEN, new Set(['liver_segment_4', 'gallbladder', 'cystic_duct_stump', 'cystic_duct_end']));
    // The liver is partly listed: its other seven segments are offered, not the whole.
    expect(rest).not.toContain('liver');
    expect(rest.filter((id) => id.startsWith('liver_segment_')).length).toBe(7);
    expect(rest).not.toContain('cystic_duct');
    expect(rest).toContain('right_kidney');
    expect(rest).toContain('pelvic_bones');
  });

  it('never includes what an operation puts in, or what a walkthrough has to draw itself', () => {
    const rest = restOfRegion(ABDOMEN, new Set());
    expect(rest).not.toContain('donor_kidney');
    for (const id of rest) expect(STRUCTURES[id].source).toBe('mesh');
    expect(rest).toContain('liver');
    expect(rest).toContain('cystic_duct');
  });
});

describe('the abdomen model against its tables', () => {
  let model: Map<string, RegionMesh>;
  beforeAll(async () => {
    model = await loadRegion('abdomen');
  });

  it('contains every structure drawn from a mesh', () => {
    for (const id of STRUCTURE_IDS) if (STRUCTURES[id].source === 'mesh') expect(model.get(id), id).toBeDefined();
  });

  it('stores in pieces exactly the structures the region says it does', () => {
    const inModel = Object.fromEntries([...model.values()].filter((mesh) => mesh.pieces).map((mesh) => [mesh.id, mesh.pieces]));
    expect(inModel).toEqual(PIECES);
  });

  it('marks as surroundings what the manifest gives the role "context"', () => {
    for (const id of STRUCTURE_IDS) {
      if (STRUCTURES[id].source !== 'mesh') continue;
      expect(STRUCTURES[id].context === true, id).toBe(model.get(id)!.role === 'context');
    }
  });
});
