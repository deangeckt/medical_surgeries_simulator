/**
 * The chest as a region: its parts, its model, and what any chest walkthrough can offer.
 */
import type { ProcedureDefinition, VesselDef } from '../../viewer/types.ts';
import { withRestOfRegion, type Region } from '../parts.ts';
import { PALETTE, PART_GROUPS, PIECES, STRUCTURES, type StructureId } from './structures.ts';
import { VERIFIED_WIKIPEDIA } from './verifiedLinks.ts';
import { rightCoronaryArtery, stepOpacity } from './vessels.ts';

/**
 * Parts of the chest that are not meshes of the region model but can be drawn the same way
 * in any walkthrough: the trunk of the right coronary artery, along its measured centerline.
 */
const DRAWN_THE_SAME_EVERYWHERE: VesselDef<StructureId>[] = [
  {
    key: 'right-coronary',
    structure: 'right_coronary_artery',
    color: PALETTE.coronary,
    rings: rightCoronaryArtery.points.length,
    shape: () => rightCoronaryArtery,
    opacity: stepOpacity('right_coronary_artery'),
    dynamic: false,
  },
];

export const THORAX: Region<StructureId> = {
  id: 'thorax',
  modelUrl: 'models/thorax.glb',
  structures: STRUCTURES,
  pieces: PIECES,
  groups: PART_GROUPS,
  colors: PALETTE,
  verifiedLinks: VERIFIED_WIKIPEDIA,
  drawnTheSameEverywhere: DRAWN_THE_SAME_EVERYWHERE,
  focus: { centre: [0, 0, 0], radius: 0.12 },
};

/** Adds the rest of the chest to a walkthrough's list of parts, switched off at the start. */
export const withRestOfChest = (procedure: ProcedureDefinition<StructureId>): ProcedureDefinition<StructureId> =>
  withRestOfRegion(THORAX, procedure);
