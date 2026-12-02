/**
 * What every procedure must satisfy, whatever it shows: its data hangs together, each step
 * is reproducible from its position on the timeline, it draws only what it lists, and it
 * says plainly that it has not been clinically reviewed.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { REGIONS } from '../regions/index.ts';
import { partsFor, restOfRegion } from '../regions/parts.ts';
import { loadRegion, type RegionMesh } from '../testing/region.ts';
import type { ProcedureDefinition } from '../viewer/types.ts';
import { bronchoscopy } from './bronchoscopy/procedure.ts';
import { cardiacCath } from './cardiac-cath/procedure.ts';
import { CATALOG } from './catalog.ts';
import { coarctation } from './coarctation/procedure.ts';
import { coronaryBypass } from './coronary-bypass/procedure.ts';
import { gallbladderRemoval } from './gallbladder-removal/procedure.ts';
import { kidneyTransplant } from './kidney-transplant/procedure.ts';
import { lobectomy } from './lobectomy/procedure.ts';
import { paSling } from './pa-sling/procedure.ts';
import { pdaClosure } from './pda-closure/procedure.ts';

const PROCEDURES = [paSling, cardiacCath, pdaClosure, coarctation, coronaryBypass, bronchoscopy, lobectomy, gallbladderRemoval, kidneyTransplant] as unknown as ProcedureDefinition[];

/** The built model of each region, by region name. */
const models: Record<string, Map<string, RegionMesh>> = {};
beforeAll(async () => {
  for (const name of Object.keys(REGIONS)) models[name] = await loadRegion(name);
});

describe('the catalogue', () => {
  it('lists exactly the procedures that exist, each with a page, a card picture and the right step count', () => {
    expect(CATALOG.map((entry) => entry.id).sort()).toEqual(PROCEDURES.map((procedure) => procedure.id).sort());
    const site = readFileSync(fileURLToPath(new URL('../Site.tsx', import.meta.url)), 'utf8');
    const pages = site.slice(site.indexOf('const PAGES'), site.indexOf('const LAZY_PAGES'));
    for (const entry of CATALOG) {
      const procedure = PROCEDURES.find((item) => item.id === entry.id)!;
      expect(entry.title).toBe(procedure.title);
      expect(entry.steps).toBe(procedure.steps.length);
      expect(entry.reviewed).toBe(procedure.review.status === 'reviewed');
      expect(entry.labels.condition.length).toBeGreaterThan(3);
      expect(entry.labels.operation.length).toBeGreaterThan(3);
      expect(pages, `Site.tsx has no page for ${entry.id}`).toMatch(new RegExp(`['\\s]${entry.id}'?: page\\(`));
      expect(pages).toContain(`./procedures/${entry.id}/procedure.ts`);
      const picture = fileURLToPath(new URL(`../../public/${entry.image}`, import.meta.url));
      expect(readFileSync(picture).length, entry.image).toBeGreaterThan(2000);
    }
  });
});

describe.each(PROCEDURES.map((procedure) => [procedure.id, procedure] as const))('%s', (_id, procedure) => {
  const listed = new Set<string>(procedure.structures);
  const region = REGIONS[procedure.region]!;
  const known = new Set(Object.keys(region.structures));
  const samples: number[] = [];
  for (let u = 0; u <= procedure.steps.length - 1 + 1e-9; u += 0.05) samples.push(Math.min(procedure.steps.length - 1, u));

  it('lists structures that exist, each drawn from the region model or by the procedure itself', () => {
    expect(new Set(procedure.structures).size).toBe(procedure.structures.length);
    const drawn = new Set(procedure.vessels.map((vessel) => vessel.structure));
    for (const id of procedure.structures) {
      expect(known.has(id), id).toBe(true);
      if (drawn.has(id)) continue;
      expect(region.structures[id]!.source, `${id} is listed but nothing draws it`).toBe('mesh');
      expect(models[procedure.region]!.get(id), id).toBeDefined();
    }
    // A structure the model stores in pieces is listed whole or by its pieces, not both.
    for (const [whole, pieces] of Object.entries(region.pieces)) {
      if (listed.has(whole)) for (const piece of pieces!) expect(listed.has(piece), `${whole} and ${piece}`).toBe(false);
    }
    // Nothing is drawn, marked or labelled that the list of parts could not switch off.
    for (const vessel of procedure.vessels) expect(listed.has(vessel.structure), vessel.key).toBe(true);
    for (const marker of procedure.markers) if (marker.structure) expect(listed.has(marker.structure), marker.key).toBe(true);
    for (const label of procedure.labels) if (label.structure) expect(listed.has(label.structure), label.key).toBe(true);
    expect(new Set(procedure.vessels.map((vessel) => vessel.key)).size).toBe(procedure.vessels.length);
  });

  it('switches off at the start only parts it lists, and none that a step points at', () => {
    const off = procedure.hiddenAtStart ?? [];
    expect(new Set(off).size).toBe(off.length);
    const pointedAt = new Set<string>([
      ...procedure.steps.flatMap((step) => step.highlight),
      ...procedure.labels.flatMap((label) => (label.structure ? [label.structure] : [])),
      ...procedure.markers.flatMap((marker) => (marker.structure ? [marker.structure] : [])),
    ]);
    for (const id of off) {
      expect(listed.has(id), id).toBe(true);
      expect(pointedAt.has(id), `${id} is hidden at the start but a step needs it`).toBe(false);
    }
  });

  it('offers the rest of its region in the list of parts, switched off, and never refers to it', () => {
    // Nothing of the region's model is left that the reader could not switch on.
    expect(restOfRegion(region, listed)).toEqual([]);
    const optional = new Set<string>(procedure.optional ?? []);
    expect(optional.size).toBeGreaterThan(0);
    const off = new Set<string>(procedure.hiddenAtStart ?? []);
    for (const id of optional) {
      expect(off.has(id), id).toBe(true);
      expect(region.structures[id]!.placedByAnOperation, id).not.toBe(true);
      expect(procedure.structureNotes?.[id], id).toBeUndefined();
      for (const step of procedure.steps) expect(Object.keys(step.opacity).includes(id) || step.highlight.includes(id), `${step.id}: ${id}`).toBe(false);
    }
  });

  it('has steps that refer only to listed structures and to sources that exist', () => {
    expect(new Set(procedure.steps.map((step) => step.id)).size).toBe(procedure.steps.length);
    for (const step of procedure.steps) {
      for (const id of [...Object.keys(step.opacity), ...step.highlight]) expect(listed.has(id), `${step.id}: ${id}`).toBe(true);
      expect(step.sources.length, step.id).toBeGreaterThan(0);
      for (const source of step.sources) expect(procedure.sources[source], `${step.id}: ${source}`).toBeDefined();
      expect(step.title.length).toBeGreaterThan(3);
      expect(step.body.length).toBeGreaterThan(0);
      for (const paragraph of step.body) expect(paragraph.length).toBeGreaterThan(20);
      expect(step.duration).toBeGreaterThan(500);
    }
    // The last step always carries the reminder that this is not advice.
    expect(procedure.steps.at(-1)!.caveat).toMatch(/not medical advice/);
  });

  it('cites every source it carries, with a described https link', () => {
    const cited = new Set(procedure.steps.flatMap((step) => step.sources));
    for (const [key, source] of Object.entries(procedure.sources)) {
      expect(source.id).toBe(key);
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.label.length).toBeGreaterThan(30);
      expect(cited.has(key), `${key} is never cited`).toBe(true);
    }
  });

  it('uses only checked links and real structures in what it says about the parts', () => {
    for (const [id, note] of Object.entries(procedure.structureNotes ?? {})) {
      expect(listed.has(id), id).toBe(true);
      if (note!.wikipedia) expect(region.verifiedLinks.has(note!.wikipedia), note!.wikipedia).toBe(true);
      if (note!.description) expect(note!.description.length).toBeGreaterThan(40);
    }
    const parts = partsFor(region, procedure);
    expect(parts.ids.length).toBe(procedure.structures.length);
    expect(parts.groups.flatMap((group) => group.parts).sort()).toEqual([...procedure.structures].sort());
  });

  it('reproduces each step exactly at its own position on the timeline', () => {
    procedure.steps.forEach((step, index) => {
      const scene = procedure.evaluate(index);
      expect(scene.motion).toBeCloseTo(step.motion);
      scene.camera.position.forEach((value, axis) => expect(value).toBeCloseTo(step.camera.position[axis]!, 5));
      scene.camera.target.forEach((value, axis) => expect(value).toBeCloseTo(step.camera.target[axis]!, 5));
      for (const [id, value] of Object.entries(step.opacity)) expect(scene.opacity[id]).toBeCloseTo(value!);
      for (const id of step.highlight) expect(scene.highlight[id]).toBeCloseTo(1);
    });
  });

  it('never runs the operation backwards as the walkthrough advances', () => {
    let previous = -Infinity;
    for (const u of samples) {
      const motion = procedure.evaluate(u).motion;
      expect(motion).toBeGreaterThanOrEqual(previous - 1e-9);
      previous = motion;
    }
  });

  it('draws well-formed vessels, markers and labels at every moment', () => {
    for (const u of samples) {
      const scene = procedure.evaluate(u);
      for (const vessel of procedure.vessels) {
        const opacity = vessel.opacity(scene);
        expect(opacity, `${vessel.key} at ${u}`).toBeGreaterThanOrEqual(0);
        expect(opacity).toBeLessThanOrEqual(1);
        const line = vessel.shape(scene);
        if (!line) continue;
        expect(line.points.length, `${vessel.key} at ${u}`).toBe(vessel.rings);
        expect(line.radii.length).toBe(vessel.rings);
        for (const point of line.points) for (const value of point) expect(Number.isFinite(value)).toBe(true);
        for (const radius of line.radii) expect(radius, `${vessel.key} at ${u}`).toBeGreaterThan(0.2);
      }
      for (const item of [...procedure.markers, ...procedure.labels]) {
        const amount = item.amount(scene);
        expect(amount, `${item.key} at ${u}`).toBeGreaterThanOrEqual(0);
        expect(amount).toBeLessThanOrEqual(1);
      }
    }
    for (const marker of procedure.markers) {
      expect(Math.hypot(...marker.normal)).toBeCloseTo(1, 3);
      expect(marker.radiusMm).toBeGreaterThan(0.5);
    }
  });

  it('keeps the camera at a sensible distance, looking at the model', () => {
    for (const u of samples) {
      const { position, target } = procedure.evaluate(u).camera;
      const distance = Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2]);
      expect(distance, `at ${u}`).toBeGreaterThan(0.2);
      expect(distance).toBeLessThan(0.9);
      // Looking at its own region: the chest's middle is the viewer's origin, the abdomen's is below it.
      const { centre, radius } = region.focus;
      expect(Math.hypot(target[0] - centre[0], target[1] - centre[1], target[2] - centre[2]), `at ${u}`).toBeLessThan(radius);
    }
  });

  it('shows no sign of the problem while the first step shows normal anatomy', () => {
    const start = procedure.evaluate(0);
    for (const label of procedure.labels.filter((entry) => entry.tone === 'problem')) expect(label.amount(start), label.key).toBe(0);
    for (const marker of procedure.markers) expect(marker.amount(start), marker.key).toBe(0);
    expect(procedure.steps[0]!.motion).toBe(0);
  });

  it('says what it is, how far to trust it and what is left out', () => {
    expect(procedure.review.status).toBe('unreviewed');
    expect(procedure.review.note).toMatch(/Not yet reviewed by a clinician/);
    expect(procedure.about.summary).toMatch(/not medical advice/);
    expect(procedure.about.trust.length).toBeGreaterThan(0);
    expect(procedure.about.caveats.length).toBeGreaterThan(1);
    expect(procedure.about.notDrawn.length).toBeGreaterThan(5);
    expect(procedure.modelUrl).toBe(region.modelUrl);
    expect(procedure.modelUrl).toBe(`models/${procedure.region}.glb`);
  });
});
