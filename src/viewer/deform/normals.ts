/**
 * Smooth shading normals for a mesh of which only some vertices ever move.
 *
 * Recomputing every normal of a mesh each time a few of its vertices are pushed is the
 * expensive part of a deformation.  A vertex's normal depends only on the triangles around
 * it, so it is enough to redo the moved vertices and their immediate neighbours.  The result
 * for those vertices is the same as three.js `computeVertexNormals` (area-weighted).
 */

export interface NormalPatch {
  /** Vertices whose normal can change: the movable ones and their neighbours. */
  ring: Uint32Array;
  /** Corners (three per triangle) of every triangle that touches a ring vertex. */
  faces: Uint32Array;
  /** 1 for ring vertices, by vertex index. */
  inRing: Uint8Array;
}

/**
 * Works out, once, which normals have to follow the vertices listed in `movable`.
 * `index` holds three vertex indices per triangle.
 */
export function normalPatch(index: ArrayLike<number>, vertexCount: number, movable: Uint32Array): NormalPatch {
  const moves = new Uint8Array(vertexCount);
  for (const vertex of movable) moves[vertex] = 1;
  const inRing = new Uint8Array(vertexCount);
  for (let i = 0; i + 2 < index.length; i += 3) {
    const a = index[i]!;
    const b = index[i + 1]!;
    const c = index[i + 2]!;
    if (moves[a] || moves[b] || moves[c]) inRing[a] = inRing[b] = inRing[c] = 1;
  }
  const faces: number[] = [];
  for (let i = 0; i + 2 < index.length; i += 3) {
    const a = index[i]!;
    const b = index[i + 1]!;
    const c = index[i + 2]!;
    if (inRing[a] || inRing[b] || inRing[c]) faces.push(a, b, c);
  }
  const ring: number[] = [];
  for (let vertex = 0; vertex < vertexCount; vertex++) if (inRing[vertex]) ring.push(vertex);
  return { ring: Uint32Array.from(ring), faces: Uint32Array.from(faces), inRing };
}

/** Rewrites the normals of the patch's ring vertices from the current positions (both xyz-interleaved). */
export function updateNormals(positions: Float32Array, normals: Float32Array, patch: NormalPatch): void {
  const { ring, faces, inRing } = patch;
  for (const vertex of ring) {
    normals[vertex * 3] = 0;
    normals[vertex * 3 + 1] = 0;
    normals[vertex * 3 + 2] = 0;
  }
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i]!;
    const b = faces[i + 1]!;
    const c = faces[i + 2]!;
    const bx = positions[b * 3]!;
    const by = positions[b * 3 + 1]!;
    const bz = positions[b * 3 + 2]!;
    const ux = positions[c * 3]! - bx;
    const uy = positions[c * 3 + 1]! - by;
    const uz = positions[c * 3 + 2]! - bz;
    const vx = positions[a * 3]! - bx;
    const vy = positions[a * 3 + 1]! - by;
    const vz = positions[a * 3 + 2]! - bz;
    // Not normalised: its length is twice the triangle's area, which is the weighting.
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    if (inRing[a]) {
      normals[a * 3]! += nx;
      normals[a * 3 + 1]! += ny;
      normals[a * 3 + 2]! += nz;
    }
    if (inRing[b]) {
      normals[b * 3]! += nx;
      normals[b * 3 + 1]! += ny;
      normals[b * 3 + 2]! += nz;
    }
    if (inRing[c]) {
      normals[c * 3]! += nx;
      normals[c * 3 + 1]! += ny;
      normals[c * 3 + 2]! += nz;
    }
  }
  for (const vertex of ring) {
    const x = normals[vertex * 3]!;
    const y = normals[vertex * 3 + 1]!;
    const z = normals[vertex * 3 + 2]!;
    const scale = 1 / (Math.sqrt(x * x + y * y + z * z) || 1);
    normals[vertex * 3] = x * scale;
    normals[vertex * 3 + 1] = y * scale;
    normals[vertex * 3 + 2] = z * scale;
  }
}
