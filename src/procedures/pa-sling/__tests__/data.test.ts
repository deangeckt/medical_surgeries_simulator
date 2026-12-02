/**
 * The procedure's data hangs together: every reference resolves, every link is one that
 * was checked, and the model file is the body it claims to be, the right way round.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { signedVolume } from '../../../../pipeline/lib/mesh.ts';
import { viewerToAnatomical } from '../../../regions/thorax/frame.ts';
import { PART_GROUPS, STRUCTURES, STRUCTURE_IDS, type StructureId } from '../../../regions/thorax/structures.ts';
import { loadRegion, type RegionMesh } from '../../../testing/region.ts';
import { paSling } from '../procedure.ts';

/** Wikipedia targets verified through the MediaWiki API on 2026-12-02. */
const VERIFIED_WIKIPEDIA = new Set([
  'https://en.wikipedia.org/wiki/Trachea',
  'https://en.wikipedia.org/wiki/Bronchus',
  'https://en.wikipedia.org/wiki/Esophagus',
  'https://en.wikipedia.org/wiki/Ascending_aorta',
  'https://en.wikipedia.org/wiki/Aortic_arch',
  'https://en.wikipedia.org/wiki/Descending_aorta',
  'https://en.wikipedia.org/wiki/Superior_vena_cava',
  'https://en.wikipedia.org/wiki/Heart',
  'https://en.wikipedia.org/wiki/Pulmonary_artery#Pulmonary_trunk',
  'https://en.wikipedia.org/wiki/Pulmonary_artery#Branches',
  'https://en.wikipedia.org/wiki/Pulmonary_artery_sling',
]);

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
});

describe('procedure', () => {
  const ids = new Set<string>(STRUCTURE_IDS);

  it('refers only to structures and sources that exist', () => {
    for (const step of paSling.steps) {
      for (const id of [...Object.keys(step.opacity), ...step.highlight]) expect(ids.has(id), `${step.id}: ${id}`).toBe(true);
      expect(step.sources.length).toBeGreaterThan(0);
      for (const source of step.sources) expect(paSling.sources[source], `${step.id}: ${source}`).toBeDefined();
      expect(step.body.length).toBeGreaterThan(0);
    }
    for (const vessel of paSling.vessels) expect(ids.has(vessel.structure)).toBe(true);
    for (const entry of [...paSling.warp.radial, ...paSling.warp.directional]) expect(ids.has(entry.structure)).toBe(true);
    for (const source of Object.values(paSling.sources)) expect(source.url).toMatch(/^https:\/\//);
  });

  it('reproduces each step exactly at its own position on the timeline', () => {
    paSling.steps.forEach((step, index) => {
      const scene = paSling.evaluate(index);
      expect(scene.motion).toBeCloseTo(step.motion);
      scene.camera.position.forEach((value, axis) => expect(value).toBeCloseTo(step.camera.position[axis]!, 5));
      expect(scene.extra.grow).toBe(index === 0 ? 0 : 1);
      expect(scene.extra.normal).toBeCloseTo(index === 0 ? 1 : index === 1 ? 0.4 : 0);
      for (const [id, value] of Object.entries(step.opacity)) expect(scene.opacity[id as StructureId]).toBeCloseTo(value!);
    });
  });

  it('never moves the artery backwards as the walkthrough advances', () => {
    let previous = -Infinity;
    for (let u = 0; u <= paSling.steps.length - 1; u += 0.05) {
      const motion = paSling.evaluate(u).motion;
      expect(motion).toBeGreaterThanOrEqual(previous - 1e-9);
      previous = motion;
    }
  });

  it('shows the change from normal to sling in order: outline first, then the artery traced from its origin', () => {
    const left = paSling.vessels.find((vessel) => vessel.key === 'left')!;
    const origin = left.shape(paSling.evaluate(1))!.points.at(-1)!;
    let previousGrow = 0;
    let previousLength = 0;
    for (let u = 0; u <= 1.0001; u += 0.02) {
      const scene = paSling.evaluate(Math.min(1, u));
      const grow = scene.extra.grow!;
      expect(grow).toBeGreaterThanOrEqual(previousGrow);
      // The normal branch has already faded to its outline before any of the sling appears.
      if (grow > 0) expect(scene.extra.normal).toBeLessThan(0.5);
      const line = left.shape(scene);
      // Below a thousandth there is nothing worth drawing yet.
      if (grow <= 0.001) expect(line).toBeNull();
      else {
        // Whatever is drawn is attached at the origin on the right artery and only gets longer.
        const end = line!.points.at(-1)!;
        expect(Math.hypot(end[0] - origin[0], end[1] - origin[1], end[2] - origin[2])).toBeLessThan(0.01);
        let length = 0;
        for (let i = 1; i < line!.points.length; i++) {
          const a = line!.points[i - 1]!;
          const b = line!.points[i]!;
          length += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        }
        expect(length).toBeGreaterThanOrEqual(previousLength - 0.5);
        previousLength = length;
      }
      previousGrow = grow;
    }
    // No labels about the sling while only normal anatomy is on screen, and none once the operation starts.
    for (const label of paSling.labels.filter((entry) => entry.tone === 'problem')) {
      expect(label.amount(paSling.evaluate(0))).toBe(0);
      expect(label.amount(paSling.evaluate(1))).toBeGreaterThan(0.9);
      expect(label.amount(paSling.evaluate(2))).toBe(0);
    }
  });

  it('says plainly that it has not been clinically reviewed', () => {
    expect(paSling.review.status).toBe('unreviewed');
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

  it('contains every drawn structure, and reference meshes are marked as such', () => {
    for (const id of STRUCTURE_IDS) {
      if (STRUCTURES[id].source === 'mesh') expect(region.get(id), id).toBeDefined();
    }
    for (const mesh of region.values()) {
      if (mesh.id.startsWith('ref_')) expect(mesh.role).toBe('reference');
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
});
