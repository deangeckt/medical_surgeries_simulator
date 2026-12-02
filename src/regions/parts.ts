/**
 * What every region (chest, abdomen) supplies about its parts, and the list of parts one
 * walkthrough shows.  The viewer and the interface work from these and know no region by name.
 */
import type { ProcedureDefinition, StructureNote, VesselDef } from '../viewer/types.ts';

export interface StructureInfo<Id extends string = string> {
  id: Id;
  name: string;
  /** Everyday name shown next to the anatomical one, when there is one. */
  alsoCalled?: string;
  description: string;
  wikipedia: string;
  color: string;
  /**
   * 'mesh' = BodyParts3D geometry from the region model; 'vessel' = drawn from a centerline
   * by the procedures that show it.  (A procedure may also draw a 'mesh' structure itself,
   * in which case its drawing replaces the mesh.)
   */
  source: 'mesh' | 'vessel';
  /** Faint surroundings rather than a main structure. */
  context?: boolean;
  /**
   * In the region model, but not part of the body: something one operation puts in (a donor
   * kidney).  It is never offered by a walkthrough that does not list it.
   */
  placedByAnOperation?: boolean;
}

export interface PartGroup<Id extends string = string> {
  id: string;
  name: string;
  parts: Id[];
}

/** The structures one procedure shows, with what it says about them, for the interface. */
export interface Parts<Id extends string = string> {
  ids: Id[];
  info: Partial<Record<Id, StructureInfo<Id>>>;
  /** The region's groups, without the structures (and groups) this procedure does not show. */
  groups: PartGroup<Id>[];
}

/** Colours the viewer needs that belong to no structure. */
export interface StageColors {
  hover: string;
  lumen: string;
  suture: string;
  patch: string;
  device: string;
}

export interface Region<Id extends string = string> {
  id: string;
  /** Relative to the site root. */
  modelUrl: string;
  structures: Record<Id, StructureInfo<Id>>;
  /** Structures the model stores in pieces: listed whole or by piece, never both. */
  pieces: Partial<Record<Id, Id[]>>;
  /** How the list of parts is grouped.  Every structure belongs to exactly one group. */
  groups: PartGroup<Id>[];
  colors: StageColors;
  /** The "further reading" links that were checked. */
  verifiedLinks: ReadonlySet<string>;
  /** Parts drawn from a centerline that any walkthrough of the region can offer as they are. */
  drawnTheSameEverywhere: VesselDef<Id>[];
  /** Where the cameras of its walkthroughs look: a point (viewer metres) and how far from it a view may be centred. */
  focus: { centre: readonly [number, number, number]; radius: number };
}

type Listing<Id extends string> = {
  structures: readonly Id[];
  structureNotes?: Partial<Record<Id, StructureNote>>;
};

export function partsFor<Id extends string>(region: Pick<Region<Id>, 'structures' | 'groups'>, procedure: Listing<Id>): Parts<Id> {
  const shown = new Set(procedure.structures);
  const ids = (Object.keys(region.structures) as Id[]).filter((id) => shown.has(id));
  const info: Partial<Record<Id, StructureInfo<Id>>> = {};
  for (const id of ids) info[id] = { ...region.structures[id], ...procedure.structureNotes?.[id] };
  const groups = region.groups
    .map((group) => ({ ...group, parts: group.parts.filter((id) => shown.has(id)) }))
    .filter((group) => group.parts.length > 0);
  return { ids, info, groups };
}

/**
 * The parts of the region model a walkthrough does not list, by whole or by piece as fits
 * its list.  Things an operation puts in are left out.
 */
export function restOfRegion<Id extends string>(region: Pick<Region<Id>, 'structures' | 'pieces'>, listed: ReadonlySet<Id>): Id[] {
  const pieceIds = new Set((Object.values(region.pieces) as Id[][]).flat());
  const rest: Id[] = [];
  for (const id of Object.keys(region.structures) as Id[]) {
    const info = region.structures[id];
    if (info.source !== 'mesh' || info.placedByAnOperation || listed.has(id) || pieceIds.has(id)) continue;
    const pieces = region.pieces[id];
    if (!pieces) rest.push(id);
    // Stored in pieces: the whole if the walkthrough shows none of it, otherwise the pieces it lacks.
    else if (!pieces.some((piece) => listed.has(piece))) rest.push(id);
    else rest.push(...pieces.filter((piece) => !listed.has(piece)));
  }
  return rest;
}

/**
 * Adds the rest of the region to a walkthrough's list of parts, switched off, so that a
 * reader can switch on whatever they want to see (the lung tissue in a heart walkthrough,
 * say).
 *
 * The added parts are the model body's ordinary anatomy.  No step mentions them, fades them
 * or moves them, so they are drawn as the region describes them: solid, or faint where the
 * region marks them as surroundings.
 */
export function withRestOfRegion<Id extends string>(region: Region<Id>, procedure: ProcedureDefinition<Id>): ProcedureDefinition<Id> {
  const listed = new Set(procedure.structures);
  const vessels = region.drawnTheSameEverywhere.filter((vessel) => !listed.has(vessel.structure));
  const optional = [...restOfRegion(region, listed), ...new Set(vessels.map((vessel) => vessel.structure))];
  return {
    ...procedure,
    structures: [...procedure.structures, ...optional],
    hiddenAtStart: [...(procedure.hiddenAtStart ?? []), ...optional],
    optional,
    vessels: [...procedure.vessels, ...vessels],
  };
}
