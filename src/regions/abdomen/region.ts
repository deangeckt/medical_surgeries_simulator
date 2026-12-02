/**
 * The abdomen as a region: its parts, its model, and what any abdomen walkthrough can offer.
 *
 * The abdomen model is built in the same frame as the chest (same origin), so anatomical
 * millimetres convert to viewer space exactly as in src/regions/thorax/frame.ts.  The centre
 * of the abdomen therefore lies below the viewer's origin, which is in the chest.
 */
import type { ProcedureDefinition } from '../../viewer/types.ts';
import { withRestOfRegion, type Region } from '../parts.ts';
import { PALETTE, PART_GROUPS, PIECES, STRUCTURES, type AbdomenId } from './structures.ts';
import { VERIFIED_WIKIPEDIA } from './verifiedLinks.ts';

export const ABDOMEN: Region<AbdomenId> = {
  id: 'abdomen',
  modelUrl: 'models/abdomen.glb',
  structures: STRUCTURES,
  pieces: PIECES,
  groups: PART_GROUPS,
  colors: PALETTE,
  verifiedLinks: VERIFIED_WIKIPEDIA,
  drawnTheSameEverywhere: [],
  // Between the liver (about 0.15 m below the chest origin) and the pelvis (about 0.4 m below it).
  focus: { centre: [0, -0.28, 0], radius: 0.2 },
};

/** Adds the rest of the abdomen to a walkthrough's list of parts, switched off at the start. */
export const withRestOfAbdomen = (procedure: ProcedureDefinition<AbdomenId>): ProcedureDefinition<AbdomenId> =>
  withRestOfRegion(ABDOMEN, procedure);
