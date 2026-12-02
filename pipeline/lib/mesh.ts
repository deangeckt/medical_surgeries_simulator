/** Small indexed-triangle-mesh utilities used by the asset pipeline. */

export interface TriMesh {
  /** xyz interleaved */
  positions: Float32Array;
  indices: Uint32Array;
}

/** Concatenates meshes without welding across them. */
export function mergeMeshes(meshes: readonly TriMesh[]): TriMesh {
  const vertexTotal = meshes.reduce((sum, mesh) => sum + mesh.positions.length, 0);
  const indexTotal = meshes.reduce((sum, mesh) => sum + mesh.indices.length, 0);
  const positions = new Float32Array(vertexTotal);
  const indices = new Uint32Array(indexTotal);
  let vertexOffset = 0;
  let indexOffset = 0;
  for (const mesh of meshes) {
    positions.set(mesh.positions, vertexOffset);
    const base = vertexOffset / 3;
    for (let i = 0; i < mesh.indices.length; i++) indices[indexOffset + i] = mesh.indices[i]! + base;
    vertexOffset += mesh.positions.length;
    indexOffset += mesh.indices.length;
  }
  return { positions, indices };
}

/**
 * Midpoint subdivision: every triangle becomes four, new vertices sit exactly on the
 * existing edges.  The surface shape is unchanged; this only adds the vertex density a
 * smooth local indentation needs.
 */
export function subdivide(mesh: TriMesh, levels: number): TriMesh {
  let current = mesh;
  for (let level = 0; level < levels; level++) {
    const positions: number[] = Array.from(current.positions);
    const indices: number[] = [];
    const midpointCache = new Map<number, number>();
    const vertexCount = current.positions.length / 3;
    const midpoint = (a: number, b: number): number => {
      const key = a < b ? a * vertexCount + b : b * vertexCount + a;
      const cached = midpointCache.get(key);
      if (cached !== undefined) return cached;
      const index = positions.length / 3;
      for (let axis = 0; axis < 3; axis++) {
        positions.push((positions[a * 3 + axis]! + positions[b * 3 + axis]!) / 2);
      }
      midpointCache.set(key, index);
      return index;
    };
    for (let i = 0; i < current.indices.length; i += 3) {
      const a = current.indices[i]!;
      const b = current.indices[i + 1]!;
      const c = current.indices[i + 2]!;
      const ab = midpoint(a, b);
      const bc = midpoint(b, c);
      const ca = midpoint(c, a);
      indices.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    }
    current = { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
  }
  return current;
}

/** Area-weighted vertex normals. */
export function computeNormals(mesh: TriMesh): Float32Array {
  const { positions, indices } = mesh;
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]! * 3;
    const b = indices[i + 1]! * 3;
    const c = indices[i + 2]! * 3;
    const ux = positions[b]! - positions[a]!;
    const uy = positions[b + 1]! - positions[a + 1]!;
    const uz = positions[b + 2]! - positions[a + 2]!;
    const vx = positions[c]! - positions[a]!;
    const vy = positions[c + 1]! - positions[a + 1]!;
    const vz = positions[c + 2]! - positions[a + 2]!;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) {
      normals[v] = normals[v]! + nx;
      normals[v + 1] = normals[v + 1]! + ny;
      normals[v + 2] = normals[v + 2]! + nz;
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const length = Math.hypot(normals[i]!, normals[i + 1]!, normals[i + 2]!) || 1;
    normals[i] = normals[i]! / length;
    normals[i + 1] = normals[i + 1]! / length;
    normals[i + 2] = normals[i + 2]! / length;
  }
  return normals;
}

/** Signed volume; positive when triangles wind counter-clockwise seen from outside. */
export function signedVolume(mesh: TriMesh): number {
  const { positions, indices } = mesh;
  let volume = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]! * 3;
    const b = indices[i + 1]! * 3;
    const c = indices[i + 2]! * 3;
    volume +=
      positions[a]! * (positions[b + 1]! * positions[c + 2]! - positions[b + 2]! * positions[c + 1]!) -
      positions[a + 1]! * (positions[b]! * positions[c + 2]! - positions[b + 2]! * positions[c]!) +
      positions[a + 2]! * (positions[b]! * positions[c + 1]! - positions[b + 1]! * positions[c]!);
  }
  return volume / 6;
}

export function centroid(positions: Float32Array): [number, number, number] {
  const sum: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < positions.length; i += 3) {
    sum[0] += positions[i]!;
    sum[1] += positions[i + 1]!;
    sum[2] += positions[i + 2]!;
  }
  const count = positions.length / 3;
  return [sum[0] / count, sum[1] / count, sum[2] / count];
}

/** Number of edges not shared by exactly two triangles (0 for a closed manifold surface). */
export function countOpenEdges(mesh: TriMesh): number {
  const vertexCount = mesh.positions.length / 3;
  const uses = new Map<number, number>();
  for (let i = 0; i < mesh.indices.length; i += 3) {
    for (let edge = 0; edge < 3; edge++) {
      const a = mesh.indices[i + edge]!;
      const b = mesh.indices[i + ((edge + 1) % 3)]!;
      const key = a < b ? a * vertexCount + b : b * vertexCount + a;
      uses.set(key, (uses.get(key) ?? 0) + 1);
    }
  }
  let open = 0;
  for (const count of uses.values()) if (count !== 2) open++;
  return open;
}

/**
 * Splits every edge longer than `maxEdge` whose midpoint lies inside `box`, repeating until
 * none is left.  Each long edge is split once for both triangles that share it, so the
 * surface stays watertight (no T-junctions that would open into cracks when it is
 * deformed).  New vertices sit on existing edges: the shape is unchanged.
 */
export function refineLongEdges(
  mesh: TriMesh,
  maxEdge: number,
  box: { min: readonly number[]; max: readonly number[] },
  maxPasses = 8,
): TriMesh {
  const positions: number[] = Array.from(mesh.positions);
  let indices: number[] = Array.from(mesh.indices);
  const inBox = (x: number, y: number, z: number) =>
    x >= box.min[0]! && x <= box.max[0]! && y >= box.min[1]! && y <= box.max[1]! && z >= box.min[2]! && z <= box.max[2]!;
  for (let pass = 0; pass < maxPasses; pass++) {
    const midpoints = new Map<string, number>();
    const split = (a: number, b: number): number | null => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      const cached = midpoints.get(key);
      if (cached !== undefined) return cached;
      const ax = positions[a * 3]!, ay = positions[a * 3 + 1]!, az = positions[a * 3 + 2]!;
      const bx = positions[b * 3]!, by = positions[b * 3 + 1]!, bz = positions[b * 3 + 2]!;
      if (Math.hypot(ax - bx, ay - by, az - bz) <= maxEdge) return null;
      const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
      if (!inBox(mx, my, mz)) return null;
      const index = positions.length / 3;
      positions.push(mx, my, mz);
      midpoints.set(key, index);
      return index;
    };
    const next: number[] = [];
    for (let i = 0; i < indices.length; i += 3) {
      const v = [indices[i]!, indices[i + 1]!, indices[i + 2]!];
      const m = [split(v[0]!, v[1]!), split(v[1]!, v[2]!), split(v[2]!, v[0]!)];
      const count = m.filter((x) => x !== null).length;
      if (count === 0) {
        next.push(v[0]!, v[1]!, v[2]!);
      } else if (count === 3) {
        next.push(v[0]!, m[0]!, m[2]!, m[0]!, v[1]!, m[1]!, m[2]!, m[1]!, v[2]!, m[0]!, m[1]!, m[2]!);
      } else {
        // Rotate so that edge 0 (a→b) is split, and for two splits edge 1 (b→c) as well.
        let r = 0;
        if (count === 1) r = m.findIndex((x) => x !== null);
        else r = (m.findIndex((x) => x === null) + 1) % 3;
        const a = v[r]!, b = v[(r + 1) % 3]!, c = v[(r + 2) % 3]!;
        const ab = m[r]!;
        if (count === 1) next.push(a, ab, c, ab, b, c);
        else {
          const bc = m[(r + 1) % 3]!;
          next.push(ab, b, bc, a, ab, bc, a, bc, c);
        }
      }
    }
    indices = next;
    if (midpoints.size === 0) break;
  }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices) };
}
