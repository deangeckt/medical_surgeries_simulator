/**
 * Lung lobectomy: what the steps say about where the right upper lobe is attached and what
 * is cut, checked against the model body.
 * Coordinates are anatomical millimetres [left, posterior, up].
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { viewerToAnatomical } from '../../../regions/thorax/frame.ts';
import { normalTrunkAndRight } from '../../../regions/thorax/vessels.ts';
import { fieldOf, loadRegion, tubeDepth, type RegionMesh } from '../../../testing/region.ts';
import type { Vec3 } from '../../../viewer/geometry/curve.ts';
import type { SceneState } from '../../../viewer/types.ts';
import { ABOUT_CAVEATS, ABOUT_TRUST } from '../content.en.ts';
import {
  BRONCHUS_CUT,
  FIRST_ARTERY_CUT,
  SECOND_ARTERY_CUT,
  STEPS,
  VEIN_CUT,
  arteriesCut,
  bronchusCut,
  lobectomy,
  veinsCut,
  type CutSite,
} from '../procedure.ts';

const UPPER_LOBE = ['right_upper_lobe_bronchus', 'right_upper_lobe_airways', 'right_upper_lobe_arteries', 'right_upper_lobe_veins'] as const;

let region: Map<string, RegionMesh>;
beforeAll(async () => {
  region = await loadRegion();
});

const between = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const along = (site: CutSite, mm: number): Vec3 => [
  site.position[0] + site.normal[0] * mm,
  site.position[1] + site.normal[1] * mm,
  site.position[2] + site.normal[2] * mm,
];
const vertices = (id: string): Vec3[] => {
  const mesh = region.get(id)!;
  const out: Vec3[] = [];
  for (let i = 0; i < mesh.positions.length; i += 3) {
    out.push(viewerToAnatomical([mesh.positions[i]!, mesh.positions[i + 1]!, mesh.positions[i + 2]!]) as Vec3);
  }
  return out;
};
/** The vertices of a piece that lie on the flat face it was cut with, and how far they reach from its middle. */
const cutFace = (id: string, site: CutSite) => {
  const rim = vertices(id).filter(
    (p) => Math.abs((p[0] - site.position[0]) * site.normal[0] + (p[1] - site.position[1]) * site.normal[1] + (p[2] - site.position[2]) * site.normal[2]) < 0.15 && between(p, site.position) < 15,
  );
  const reach = rim.map((p) => between(p, site.position));
  return { count: rim.length, mean: reach.reduce((sum, r) => sum + r, 0) / reach.length, max: Math.max(...reach) };
};

describe('the lobes of the model body', () => {
  it('“three on the right”: the right lung is built from three lobes, the upper one kept apart', () => {
    const manifest = JSON.parse(readFileSync('pipeline/manifest/thorax.json', 'utf8')) as {
      structures: Array<{ id: string; fromConcept?: string | string[] }>;
    };
    const lobesOf = (id: string) => [manifest.structures.find((structure) => structure.id === id)!.fromConcept!].flat();
    for (const kind of ['airways', 'arteries', 'veins']) {
      // FMA7333 right upper lobe, FMA7383 middle lobe, FMA7337 right lower lobe.
      expect(lobesOf(`right_upper_lobe_${kind}`)).toEqual(['FMA7333']);
      expect(lobesOf(`right_lower_lobes_${kind}`)).toEqual(['FMA7383', 'FMA7337']);
    }
  });

  it('the upper lobe is above the other two', () => {
    const middleHeight = (id: string) => {
      const heights = vertices(id).map((p) => p[2]);
      return heights.reduce((sum, z) => sum + z, 0) / heights.length;
    };
    for (const kind of ['airways', 'arteries', 'veins']) {
      expect(middleHeight(`right_upper_lobe_${kind}`)).toBeGreaterThan(middleHeight(`right_lower_lobes_${kind}`) + 40);
    }
  });

  it('“three on the right… two on the left”: the lung tissue is three lobes on the patient’s right and two on the left', () => {
    const side = (id: string) => vertices(id).reduce((sum, p) => sum + p[0], 0) / vertices(id).length;
    for (const id of ['right_upper_lobe_tissue', 'right_middle_lobe_tissue', 'right_lower_lobe_tissue']) expect(side(id)).toBeLessThan(-25);
    for (const id of ['left_upper_lobe_tissue', 'left_lower_lobe_tissue']) expect(side(id)).toBeGreaterThan(25);
    expect([...region.keys()].filter((id) => id.endsWith('_lobe_tissue')).sort()).toEqual(
      ['left_lower_lobe_tissue', 'left_upper_lobe_tissue', 'right_lower_lobe_tissue', 'right_middle_lobe_tissue', 'right_upper_lobe_tissue'],
    );
  });

  it('the first-step labels point into the lung tissue of the lobe they name', () => {
    const label = (key: string) => lobectomy.labels!.find((entry) => entry.key === key)!.position as Vec3;
    expect(fieldOf(region, 'right_upper_lobe_tissue')(label('upper'))).toBeLessThan(-5);
    expect(fieldOf(region, 'right_middle_lobe_tissue')(label('middle'))).toBeLessThan(-5);
    expect(fieldOf(region, 'right_lower_lobe_tissue')(label('lower'))).toBeLessThan(-5);
    expect(fieldOf(region, 'left_upper_lobe_tissue')(label('left'))).toBeLessThan(0);
    expect(fieldOf(region, 'right_lower_lobe_tissue')(label('kept'))).toBeLessThan(-5);
  });

  it('the first-step labels are also next to the branches of the lobe they name', () => {
    const label = (key: string) => lobectomy.labels!.find((entry) => entry.key === key)!.position as Vec3;
    const toUpperLobe = Math.min(...(['airways', 'arteries', 'veins'] as const).map((kind) => Math.abs(fieldOf(region, `right_upper_lobe_${kind}`)(label('upper')))));
    expect(toUpperLobe).toBeLessThan(8);
    // The middle lobe is in front of the lower lobe.
    expect(label('middle')[1]).toBeLessThan(label('lower')[1] - 30);
    expect(label('upper')[2]).toBeGreaterThan(label('middle')[2] + 60);
  });
});

describe('the lung tissue (BodyParts3D 3.0) against the branches inside it (4.0)', () => {
  const upperOutline = () => fieldOf(region, 'right_upper_lobe_tissue');
  const anyOutline = () => {
    const fields = ['right_upper_lobe_tissue', 'right_middle_lobe_tissue', 'right_lower_lobe_tissue'].map((id) => fieldOf(region, id));
    return (p: Vec3) => Math.min(...fields.map((field) => field(p)));
  };

  it('“almost all of the upper lobe’s branches lie inside its outline”', () => {
    const outline = upperOutline();
    for (const [id, share] of [['right_upper_lobe_airways', 0.97], ['right_upper_lobe_arteries', 0.93], ['right_upper_lobe_veins', 0.89]] as const) {
      const depths = vertices(id).map(outline);
      expect(depths.filter((depth) => depth <= 0).length / depths.length).toBeGreaterThan(share);
      // What is outside is at the root of the lung, where the branches enter and leave.
      expect(Math.max(...depths)).toBeLessThan(6);
    }
  });

  it('“a few branches of the neighbouring lobes cross up to 8 millimetres into it”', () => {
    const outline = upperOutline();
    expect(ABOUT_TRUST.some((point) => point.text.includes('up to 8 millimetres into it'))).toBe(true);
    for (const id of ['right_lower_lobes_airways', 'right_lower_lobes_arteries', 'right_lower_lobes_veins']) {
      const depths = vertices(id).map(outline);
      expect(depths.filter((depth) => depth < 0).length / depths.length).toBeLessThan(0.08);
      expect(-Math.min(...depths)).toBeLessThan(8);
    }
  });

  it('“some branches reach up to 16 millimetres outside the outlines”, away from the root of the lung', () => {
    const outline = anyOutline();
    expect(ABOUT_TRUST.some((point) => point.text.includes('up to 16 millimetres outside the outlines'))).toBe(true);
    let furthest = 0;
    for (const id of ['right_lower_lobes_airways', 'right_lower_lobes_arteries', 'right_lower_lobes_veins']) {
      for (const p of vertices(id)) if (Math.abs(p[0]) > 45) furthest = Math.max(furthest, outline(p));
    }
    expect(furthest).toBeGreaterThan(12);
    expect(furthest).toBeLessThan(16.5);
  });

  it('the lobes are separate shapes that touch: none reaches more than a millimetre into another', () => {
    const lobes = ['right_upper_lobe_tissue', 'right_middle_lobe_tissue', 'right_lower_lobe_tissue', 'left_upper_lobe_tissue', 'left_lower_lobe_tissue'];
    for (const a of lobes) {
      for (const b of lobes) {
        if (a === b) continue;
        const other = fieldOf(region, b);
        expect(Math.min(...vertices(a).map(other))).toBeGreaterThan(-1);
      }
    }
  });
});

describe('where the upper lobe is cut free', () => {
  it('the bronchus: the cut face divides the bronchus of the upper lobe from the right main bronchus', () => {
    const trunk = fieldOf(region, 'right_bronchus_trunk');
    const branch = fieldOf(region, 'right_upper_lobe_bronchus');
    expect(Math.abs(trunk(BRONCHUS_CUT.position))).toBeLessThan(0.3);
    expect(Math.abs(branch(BRONCHUS_CUT.position))).toBeLessThan(0.3);
    expect(branch(along(BRONCHUS_CUT, 2))).toBeLessThan(0);
    expect(trunk(along(BRONCHUS_CUT, 2))).toBeGreaterThan(0);
    expect(trunk(along(BRONCHUS_CUT, -2))).toBeLessThan(0);
    expect(branch(along(BRONCHUS_CUT, -2))).toBeGreaterThan(0);
  });

  it('the bronchus: every airway of the upper lobe hangs from that one piece', () => {
    const trunk = fieldOf(region, 'right_bronchus_trunk');
    const rest = fieldOf(region, 'right_lower_lobes_airways');
    for (const p of vertices('right_upper_lobe_airways')) {
      expect(trunk(p)).toBeGreaterThan(0);
      expect(rest(p)).toBeGreaterThan(0);
    }
    const stem = fieldOf(region, 'right_upper_lobe_bronchus');
    expect(vertices('right_upper_lobe_airways').some((p) => stem(p) < 0)).toBe(true);
  });

  it('the first artery: the cut face divides the artery of the upper lobe from the stretch that stays', () => {
    const lobe = fieldOf(region, 'right_upper_lobe_arteries');
    const stays = fieldOf(region, 'right_lower_lobes_arteries');
    expect(Math.abs(lobe(FIRST_ARTERY_CUT.position))).toBeLessThan(0.3);
    expect(Math.abs(stays(FIRST_ARTERY_CUT.position))).toBeLessThan(0.3);
    expect(lobe(along(FIRST_ARTERY_CUT, 2))).toBeLessThan(0);
    expect(stays(along(FIRST_ARTERY_CUT, 2))).toBeGreaterThan(0);
    expect(stays(along(FIRST_ARTERY_CUT, -2))).toBeLessThan(0);
    expect(lobe(along(FIRST_ARTERY_CUT, -2))).toBeGreaterThan(0);
  });

  it('the first artery: it is cut where it has lifted clear of the drawn right pulmonary artery', () => {
    const depth = tubeDepth(normalTrunkAndRight);
    // The middle of the cut face is outside the drawn artery; a centimetre nearer the heart it is not yet.
    expect(depth(FIRST_ARTERY_CUT.position)).toBeGreaterThan(4);
    const face = cutFace('right_upper_lobe_arteries', FIRST_ARTERY_CUT);
    expect(depth(FIRST_ARTERY_CUT.position)).toBeGreaterThan(face.mean - 2);
  });

  it('the second artery: its cap sits on the wall of the drawn artery, where that artery of the lobe comes out', () => {
    const depth = tubeDepth(normalTrunkAndRight);
    const lobe = fieldOf(region, 'right_upper_lobe_arteries');
    expect(Math.abs(depth(SECOND_ARTERY_CUT.position))).toBeLessThan(0.1);
    expect(lobe(SECOND_ARTERY_CUT.position)).toBeLessThan(0.5);
    expect(lobe(along(SECOND_ARTERY_CUT, 2))).toBeLessThan(0);
  });

  it('the arteries: the lobe’s arteries meet the drawn artery only at the two cuts', () => {
    const depth = tubeDepth(normalTrunkAndRight);
    const inside = vertices('right_upper_lobe_arteries').filter((p) => depth(p) < -0.5);
    expect(inside.length).toBeGreaterThan(0);
    for (const p of inside) {
      const nearFirst = between(p, FIRST_ARTERY_CUT.position) < FIRST_ARTERY_CUT.radiusMm + 2;
      // The second artery's first centimetre lies inside the drawn artery.
      const nearSecond = between(p, SECOND_ARTERY_CUT.position) < 12;
      expect(nearFirst || nearSecond).toBe(true);
    }
  });

  it('the veins: the lobe’s veins join the veins that stay at one place, and the cap covers it', () => {
    const stays = fieldOf(region, 'right_lower_lobes_veins');
    const joining = vertices('right_upper_lobe_veins').filter((p) => stays(p) < 0);
    expect(joining.length).toBeGreaterThan(0);
    for (const p of joining) expect(between(p, VEIN_CUT.position)).toBeLessThan(VEIN_CUT.radiusMm + 2);
    // Towards the lobe there is only the lobe's vein; the trunk it joined is still there behind the cap.
    const lobe = fieldOf(region, 'right_upper_lobe_veins');
    expect(stays(along(VEIN_CUT, -4))).toBeLessThan(0);
    expect(lobe(along(VEIN_CUT, 6))).toBeLessThan(1.5);
    expect(stays(along(VEIN_CUT, 6))).toBeGreaterThan(0);
  });

  it('each cap is about the size of what it closes', () => {
    const bronchus = cutFace('right_upper_lobe_bronchus', BRONCHUS_CUT);
    expect(bronchus.count).toBeGreaterThan(8);
    expect(BRONCHUS_CUT.radiusMm).toBeGreaterThan(bronchus.mean);
    expect(BRONCHUS_CUT.radiusMm).toBeLessThan(bronchus.max + 1.5);
    const artery = cutFace('right_upper_lobe_arteries', FIRST_ARTERY_CUT);
    expect(artery.count).toBeGreaterThan(8);
    expect(FIRST_ARTERY_CUT.radiusMm).toBeGreaterThan(artery.mean);
    expect(FIRST_ARTERY_CUT.radiusMm).toBeLessThan(artery.max + 1.5);
  });

  it('“about 15 millimetres across”: the first artery, at its cut', () => {
    const artery = cutFace('right_upper_lobe_arteries', FIRST_ARTERY_CUT);
    expect(ABOUT_CAVEATS.some((caveat) => caveat.text.includes('about 15 millimetres across'))).toBe(true);
    expect(artery.mean * 2).toBeGreaterThan(13.5);
    expect(artery.mean * 2).toBeLessThan(16.5);
  });
});

describe('what the steps show', () => {
  /** The picture once a step has finished playing. */
  const at = (stepIndex: number) => ({ motion: STEPS[stepIndex]!.motion }) as SceneState;
  const when = (motion: number) => ({ motion }) as SceneState;

  it('nothing is cut before the step that says so', () => {
    for (const stepIndex of [0, 1, 2]) {
      const scene = at(stepIndex);
      expect(veinsCut(scene) + arteriesCut(scene) + bronchusCut(scene)).toBe(0);
    }
  });

  it('“veins, then arteries, then bronchus”: the caps appear in that order, and all are there by the end of the step', () => {
    expect(veinsCut(when(0.34))).toBe(1);
    expect(arteriesCut(when(0.34))).toBe(0);
    expect(arteriesCut(when(0.66))).toBe(1);
    expect(bronchusCut(when(0.66))).toBe(0);
    const scene = at(3);
    expect(veinsCut(scene)).toBe(1);
    expect(arteriesCut(scene)).toBe(1);
    expect(bronchusCut(scene)).toBe(1);
  });

  it('the lobe is whole until it is free, and gone afterwards', () => {
    for (const stepIndex of [0, 1, 2, 3]) for (const id of UPPER_LOBE) expect(STEPS[stepIndex]!.opacity[id] ?? 1).toBeGreaterThan(0.5);
    for (const stepIndex of [4, 5]) for (const id of UPPER_LOBE) expect(STEPS[stepIndex]!.opacity[id]).toBe(0);
  });

  it('the lobe’s lung tissue is there until the lobe is free, and gone afterwards; the other lobes’ tissue stays', () => {
    for (const stepIndex of [0, 1, 2, 3]) expect(STEPS[stepIndex]!.opacity.right_upper_lobe_tissue ?? 1).toBeGreaterThan(0.1);
    for (const stepIndex of [4, 5]) expect(STEPS[stepIndex]!.opacity.right_upper_lobe_tissue).toBe(0);
    for (const step of STEPS) {
      for (const id of ['right_middle_lobe_tissue', 'right_lower_lobe_tissue', 'left_upper_lobe_tissue', 'left_lower_lobe_tissue'] as const) {
        expect(step.opacity[id] ?? 1).toBeGreaterThan(0.05);
      }
    }
  });

  it('the rest of the right lung is never taken away', () => {
    for (const step of STEPS) {
      for (const id of ['right_lower_lobes_airways', 'right_lower_lobes_arteries', 'right_lower_lobes_veins', 'right_bronchus_trunk'] as const) {
        expect(step.opacity[id] ?? 1).toBeGreaterThan(0.25);
      }
    }
  });

  it('every cap is on a part that stays', () => {
    for (const marker of lobectomy.markers!) expect(UPPER_LOBE).not.toContain(marker.structure);
  });
});
