/** Signed distance from points to closed triangle meshes, via three-mesh-bvh. */
import { BufferAttribute, BufferGeometry, DoubleSide, Ray, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';

export interface DistanceField {
  /** Positive outside the surface, negative inside; same units as the mesh. */
  signedDistance(p: readonly [number, number, number]): number;
}

/** Three unrelated directions; a point is inside if most rays cross the surface an odd number of times. */
const DIRECTIONS = [
  new Vector3(0.531, 0.412, 0.741).normalize(),
  new Vector3(-0.672, 0.711, -0.209).normalize(),
  new Vector3(0.193, -0.846, -0.497).normalize(),
];

export function distanceField(positions: Float32Array, indices: Uint32Array): DistanceField {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  const bvh = new MeshBVH(geometry);
  const query = new Vector3();
  const ray = new Ray();
  const target = { point: new Vector3(), distance: 0, faceIndex: 0 };
  return {
    signedDistance(p) {
      query.set(p[0], p[1], p[2]);
      const hit = bvh.closestPointToPoint(query, target);
      if (!hit) return Infinity;
      // Inside/outside by ray parity.  (Judging by the nearest triangle's normal is unreliable
      // when the nearest point lies on an edge or vertex.)
      let insideVotes = 0;
      for (const direction of DIRECTIONS) {
        ray.origin.copy(query);
        ray.direction.copy(direction);
        const crossings = new Set(bvh.raycast(ray, DoubleSide).map((entry) => entry.distance.toFixed(7)));
        if (crossings.size % 2 === 1) insideVotes++;
      }
      return insideVotes >= 2 ? -hit.distance : hit.distance;
    },
  };
}
