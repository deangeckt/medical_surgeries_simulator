/**
 * The procedure's data hangs together and its story is told in order.
 * (What every procedure must satisfy is in ../../procedures.test.ts; the region's own
 * tables and model are checked in regions/thorax/structures.test.ts.)
 */
import { describe, expect, it } from 'vitest';
import { STRUCTURE_IDS, type StructureId } from '../../../regions/thorax/structures.ts';
import { paSling } from '../procedure.ts';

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
    for (const entry of [...paSling.warp!.radial, ...paSling.warp!.directional]) expect(ids.has(entry.structure)).toBe(true);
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
