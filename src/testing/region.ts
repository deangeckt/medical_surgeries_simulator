/**
 * Test support: loads the built region model in Node and answers distance questions in
 * anatomical millimetres, with or without the neighbour-pushing warp applied.
 */
import { NodeIO } from '@gltf-transform/core';
import { fileURLToPath } from 'node:url';
import { distanceField, type DistanceField } from '../../pipeline/lib/distance.ts';
import { anatomicalToViewer, MM } from '../regions/thorax/frame.ts';
import { directionalPush, offsetVessel, radialWarp } from '../viewer/deform/warp.ts';
import { closestOnPolyline, type Centerline, type MutVec3, type Vec3 } from '../viewer/geometry/curve.ts';
import type { WarpDef } from '../viewer/types.ts';

export interface RegionMesh {
  id: string;
  role: string;
  /** Viewer space, metres. */
  positions: Float32Array;
  indices: Uint32Array;
  /** For a structure the model stores in pieces: the ids of the pieces. */
  pieces?: string[];
}

function joined(id: string, a: RegionMesh, b: RegionMesh): RegionMesh {
  const positions = new Float32Array(a.positions.length + b.positions.length);
  positions.set(a.positions);
  positions.set(b.positions, a.positions.length);
  const indices = new Uint32Array(a.indices.length + b.indices.length);
  indices.set(a.indices);
  const offset = a.positions.length / 3;
  b.indices.forEach((index, i) => (indices[a.indices.length + i] = index + offset));
  return { id, role: a.role, positions, indices, pieces: [...(a.pieces ?? []), b.id] };
}

/** Loads a built region model: the chest unless another is named. */
export async function loadRegion(region = 'thorax'): Promise<Map<string, RegionMesh>> {
  const document = await new NodeIO().read(fileURLToPath(new URL('../../public/models/' + region + '.glb', import.meta.url)));
  const meshes = new Map<string, RegionMesh>();
  for (const node of document.getRoot().listNodes()) {
    const primitive = node.getMesh()?.listPrimitives()[0];
    if (!primitive) continue;
    const extras = node.getExtras() as { id: string; role: string; within?: string };
    const mesh: RegionMesh = {
      id: extras.id,
      role: extras.role,
      positions: primitive.getAttribute('POSITION')!.getArray() as Float32Array,
      indices: Uint32Array.from(primitive.getIndices()!.getArray()!),
    };
    meshes.set(extras.id, mesh);
    // A piece of a larger structure also counts towards the whole (as in the viewer).
    if (extras.within) {
      const whole = meshes.get(extras.within);
      meshes.set(extras.within, whole ? joined(extras.within, whole, mesh) : { ...mesh, id: extras.within, pieces: [extras.id] });
    }
  }
  return meshes;
}

export const toViewerLine = (line: Centerline): Centerline => ({
  points: line.points.map((p) => anatomicalToViewer(p) as MutVec3),
  radii: line.radii.map((r) => r * MM),
});

/** Vertex positions of a structure after the warp for a given vessel position. */
export function warped(mesh: RegionMesh, warp: WarpDef<string>, vessel: Centerline): Float32Array {
  const out = mesh.positions.slice();
  const line = toViewerLine(vessel);
  const radial = warp.radial.find((entry) => entry.structure === mesh.id);
  if (radial) {
    const seen = offsetVessel(line, toViewerLine(radial.axis), warp.offsetMm * MM, 6 * MM);
    radialWarp(mesh.positions, out, seen, { clearance: warp.clearanceMm * MM, reach: warp.reach });
  }
  const directional = warp.directional.find((entry) => entry.structure === mesh.id);
  if (directional) {
    directionalPush(mesh.positions, out, line, {
      direction: directional.direction,
      axis: toViewerLine(directional.axis),
      clearance: warp.clearanceMm * MM,
      spread: directional.spread,
      follow: directional.follow,
    });
  }
  return out;
}

/** Signed distance in millimetres from an anatomical point to a surface (negative = inside). */
export function millimetreField(positions: Float32Array, indices: Uint32Array): (p: Vec3) => number {
  const field: DistanceField = distanceField(positions, indices);
  return (p) => field.signedDistance(anatomicalToViewer(p)) / MM;
}

/** Smallest gap (mm) between a vessel's wall and a surface; negative means overlap. */
export function smallestGap(
  vessel: Centerline,
  field: (p: Vec3) => number,
  include: (p: Vec3) => boolean = () => true,
): number {
  let smallest = Infinity;
  vessel.points.forEach((point, i) => {
    if (!include(point)) return;
    smallest = Math.min(smallest, field(point) - vessel.radii[i]!);
  });
  return smallest;
}

/** Signed distance (mm) from a point to the wall of a drawn vessel; negative = inside it. */
export const tubeDepth =
  (tube: Centerline) =>
  (p: Vec3): number => {
    const hit = closestOnPolyline(tube.points, p);
    return hit.distance - tube.radii[hit.index]!;
  };

/** Signed distance (mm) to the nearest of several surfaces; negative = inside at least one. */
export const anyOf =
  (...fields: Array<(p: Vec3) => number>) =>
  (p: Vec3): number =>
    Math.min(...fields.map((field) => field(p)));

/** The field of a region mesh by id. */
export function fieldOf(region: Map<string, RegionMesh>, id: string): (p: Vec3) => number {
  const mesh = region.get(id);
  if (!mesh) throw new Error(`The region model has no "${id}"`);
  return millimetreField(mesh.positions, mesh.indices);
}
