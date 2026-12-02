/**
 * Cutting a closed mesh in two with a plane, and closing both pieces with a flat cap.
 *
 * Used where BodyParts3D models as one element something a procedure needs to take apart:
 * the right main bronchus element includes the first centimetre or two of the branch to
 * the upper lobe, which a lobectomy removes with the lobe.
 */
import type { TriMesh } from './mesh.ts';

type Vec3 = [number, number, number];

export interface PlaneCut {
  /** A point on the plane and its normal; the piece on the side the normal points to is cut away. */
  point: Vec3;
  normal: Vec3;
  /**
   * Only triangles whose centre lies in this box are cut or taken; the rest of the mesh
   * stays whatever side of the plane it is on.  The box must hold the whole cross-section
   * being cut and nothing else that crosses the plane.
   */
  zone: { min: Vec3; max: Vec3 };
}

/**
 * Returns the mesh without the piece in front of the plane (`kept`) and that piece (`cut`),
 * each closed by a cap on the plane.  Throws if the cut does not leave clean, closed loops.
 */
export function cutByPlane(mesh: TriMesh, { point, normal, zone }: PlaneCut): { kept: TriMesh; cut: TriMesh } {
  const scale = Math.hypot(...normal);
  const n: Vec3 = [normal[0] / scale, normal[1] / scale, normal[2] / scale];

  // Weld by position so that neighbouring triangles share vertices.
  const positions: number[] = [];
  const welded = new Map<string, number>();
  const remap = new Uint32Array(mesh.positions.length / 3);
  for (let i = 0; i < remap.length; i++) {
    const x = mesh.positions[i * 3]!;
    const y = mesh.positions[i * 3 + 1]!;
    const z = mesh.positions[i * 3 + 2]!;
    const key = `${Math.round(x * 1e7)},${Math.round(y * 1e7)},${Math.round(z * 1e7)}`;
    let index = welded.get(key);
    if (index === undefined) {
      index = positions.length / 3;
      positions.push(x, y, z);
      welded.set(key, index);
    }
    remap[i] = index;
  }
  const at = (i: number): Vec3 => [positions[i * 3]!, positions[i * 3 + 1]!, positions[i * 3 + 2]!];
  const side: number[] = [];
  const sideOf = (i: number): number => {
    if (side[i] === undefined) {
      const p = at(i);
      const s = (p[0] - point[0]) * n[0] + (p[1] - point[1]) * n[1] + (p[2] - point[2]) * n[2];
      // A vertex exactly on the plane counts as behind it, so no triangle is cut into a sliver.
      side[i] = Math.abs(s) < 1e-9 ? -1e-9 : s;
    }
    return side[i]!;
  };
  const inZone = (a: number, b: number, c: number): boolean => {
    const [pa, pb, pc] = [at(a), at(b), at(c)];
    return [0, 1, 2].every((k) => {
      const centre = (pa[k]! + pb[k]! + pc[k]!) / 3;
      return centre >= zone.min[k]! && centre <= zone.max[k]!;
    });
  };

  // Where an edge crosses the plane, one new vertex shared by the triangles on both sides.
  const onPlane = new Set<number>();
  const crossings = new Map<string, number>();
  const crossing = (a: number, b: number): number => {
    const key = a < b ? `${a}:${b}` : `${b}:${a}`;
    let index = crossings.get(key);
    if (index === undefined) {
      const [pa, pb] = [at(a), at(b)];
      const t = sideOf(a) / (sideOf(a) - sideOf(b));
      index = positions.length / 3;
      positions.push(pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t, pa[2] + (pb[2] - pa[2]) * t);
      crossings.set(key, index);
      onPlane.add(index);
    }
    return index;
  };

  const kept: number[] = [];
  const cut: number[] = [];
  for (let t = 0; t < mesh.indices.length; t += 3) {
    const tri = [remap[mesh.indices[t]!]!, remap[mesh.indices[t + 1]!]!, remap[mesh.indices[t + 2]!]!] as const;
    if (tri[0] === tri[1] || tri[1] === tri[2] || tri[0] === tri[2]) continue;
    if (!inZone(tri[0], tri[1], tri[2])) {
      kept.push(...tri);
      continue;
    }
    const front = tri.map((i) => sideOf(i) > 0);
    const count = front.filter(Boolean).length;
    if (count === 0) kept.push(...tri);
    else if (count === 3) cut.push(...tri);
    else {
      // Rotate so that `a` is the vertex alone on its side.
      const alone = count === 1 ? front.indexOf(true) : front.indexOf(false);
      const a = tri[alone]!;
      const b = tri[(alone + 1) % 3]!;
      const c = tri[(alone + 2) % 3]!;
      const ab = crossing(a, b);
      const ac = crossing(a, c);
      const [tip, rest] = count === 1 ? [cut, kept] : [kept, cut];
      tip.push(a, ab, ac);
      rest.push(ab, b, c, ab, c, ac);
    }
  }
  if (cut.length === 0) throw new Error('cutByPlane: nothing lies in front of the plane inside the zone');

  const close = (triangles: number[], capNormal: Vec3): TriMesh => {
    // Edges used once, in the direction their triangle uses them: the rim of the cut.
    const edges = new Set<string>();
    for (let t = 0; t < triangles.length; t += 3) {
      for (let k = 0; k < 3; k++) edges.add(`${triangles[t + k]}:${triangles[t + ((k + 1) % 3)]}`);
    }
    const rim: Array<[number, number]> = [];
    for (const edge of edges) {
      const [a, b] = edge.split(':').map(Number) as [number, number];
      if (!edges.has(`${b}:${a}`)) rim.push([a, b]);
    }
    if (rim.length < 3) throw new Error('cutByPlane: the cut left no rim to close');
    for (const [a, b] of rim) {
      if (!onPlane.has(a) || !onPlane.has(b)) throw new Error('cutByPlane: the zone cuts through the surface away from the plane');
    }
    // The cap is a fan round the middle of the rim, with its own vertices so that its edge
    // stays crisp when normals are averaged.
    const out = [...triangles];
    const capPositions: number[] = [];
    const copy = new Map<number, number>();
    const base = positions.length / 3;
    const copyOf = (i: number): number => {
      let index = copy.get(i);
      if (index === undefined) {
        index = base + capPositions.length / 3;
        capPositions.push(...at(i));
        copy.set(i, index);
      }
      return index;
    };
    // The rim must be one loop: each rim vertex is left by exactly one rim edge.
    const next = new Map<number, number>();
    for (const [a, b] of rim) {
      if (next.has(a)) throw new Error('cutByPlane: the rim touches itself');
      next.set(a, b);
    }
    let walked = 1;
    for (let v = next.get(rim[0]![0])!; v !== rim[0]![0]; v = next.get(v)!) {
      if (v === undefined || walked++ > rim.length) throw new Error('cutByPlane: the rim is not closed');
    }
    if (walked !== rim.length) throw new Error(`cutByPlane: the plane cuts ${walked} of ${rim.length} rim edges in one loop; the rim is more than one loop`);
    const middle: Vec3 = [0, 0, 0];
    for (const [a] of rim) at(a).forEach((value, k) => (middle[k]! += value / rim.length));
    for (const [a, b] of rim) {
      // The cap faces away from the piece: check each fan triangle against the wanted normal.
      const [pa, pb] = [at(a), at(b)];
      const u: Vec3 = [pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]];
      const v: Vec3 = [middle[0] - pb[0], middle[1] - pb[1], middle[2] - pb[2]];
      const facing =
        (u[1] * v[2] - u[2] * v[1]) * capNormal[0] + (u[2] * v[0] - u[0] * v[2]) * capNormal[1] + (u[0] * v[1] - u[1] * v[0]) * capNormal[2];
      if (facing < 0) throw new Error('cutByPlane: the rim is not a simple loop round its middle');
      out.push(copyOf(b), copyOf(a), -1);
    }
    const middleIndex = base + capPositions.length / 3;
    capPositions.push(...middle);
    const all = new Float32Array([...positions, ...capPositions]);
    // Drop the vertices this piece does not use.
    const used = new Map<number, number>();
    const compact: number[] = [];
    const indices = new Uint32Array(out.length);
    out.forEach((raw, i) => {
      const index = raw === -1 ? middleIndex : raw;
      let next = used.get(index);
      if (next === undefined) {
        next = compact.length / 3;
        compact.push(all[index * 3]!, all[index * 3 + 1]!, all[index * 3 + 2]!);
        used.set(index, next);
      }
      indices[i] = next;
    });
    return { positions: new Float32Array(compact), indices };
  };

  return { kept: close(kept, n), cut: close(cut, [-n[0], -n[1], -n[2]]) };
}
