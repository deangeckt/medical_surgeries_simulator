/**
 * Test support: loads the built region model in Node and answers distance questions in
 * anatomical millimetres, with or without the neighbour-pushing warp applied.
 */
import { NodeIO } from '@gltf-transform/core';
import { fileURLToPath } from 'node:url';
import { distanceField, type DistanceField } from '../../pipeline/lib/distance.ts';
import { anatomicalToViewer, MM } from '../regions/thorax/frame.ts';
import { directionalPush, offsetVessel, radialWarp } from '../viewer/deform/warp.ts';
import type { Centerline, MutVec3, Vec3 } from '../viewer/geometry/curve.ts';
import type { WarpDef } from '../viewer/types.ts';

export interface RegionMesh {
  id: string;
  role: string;
  /** Viewer space, metres. */
  positions: Float32Array;
  indices: Uint32Array;
}

const MODEL = fileURLToPath(new URL('../../public/models/thorax.glb', import.meta.url));

export async function loadRegion(): Promise<Map<string, RegionMesh>> {
  const document = await new NodeIO().read(MODEL);
  const meshes = new Map<string, RegionMesh>();
  for (const node of document.getRoot().listNodes()) {
    const primitive = node.getMesh()?.listPrimitives()[0];
    if (!primitive) continue;
    const extras = node.getExtras() as { id: string; role: string };
    meshes.set(extras.id, {
      id: extras.id,
      role: extras.role,
      positions: primitive.getAttribute('POSITION')!.getArray() as Float32Array,
      indices: Uint32Array.from(primitive.getIndices()!.getArray()!),
    });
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
