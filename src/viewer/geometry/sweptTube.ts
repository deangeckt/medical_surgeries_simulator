/**
 * A vessel drawn as a tube swept along a centerline with a radius that varies along it.
 *
 * - Cross-section frames are rotation-minimising (double-reflection method) and always
 *   propagated from the first point with the same reference normal, so the tube does not
 *   twist or flip when the centerline moves between frames.
 * - Both ends are closed.  The far end can show a "cut" face: a wall ring around a darker
 *   lumen, which is how a divided vessel is drawn.
 * - Topology is fixed by (rings, sides); `update` only rewrites vertex positions/normals.
 */
import { BufferAttribute, BufferGeometry } from 'three';
import { cross, dot, normalize, scale, sub, type Centerline, type MutVec3, type Vec3 } from './curve.ts';

export interface TubeFrames {
  tangents: MutVec3[];
  normals: MutVec3[];
  binormals: MutVec3[];
}

/** Rotation-minimising frames (Wang et al. 2008, double reflection). */
export function computeFrames(points: readonly Vec3[], reference: Vec3 = [0, 1, 0]): TubeFrames {
  const count = points.length;
  const tangents: MutVec3[] = points.map((_, i) =>
    normalize(sub(points[Math.min(count - 1, i + 1)]!, points[Math.max(0, i - 1)]!)),
  );
  const first = tangents[0]!;
  let seed: Vec3 = reference;
  if (Math.abs(dot(seed, first)) > 0.92) seed = [1, 0, 0];
  const normals: MutVec3[] = [normalize(sub(seed, scale(first, dot(seed, first))))];
  for (let i = 0; i < count - 1; i++) {
    const v1 = sub(points[i + 1]!, points[i]!);
    const c1 = dot(v1, v1);
    if (c1 < 1e-18) {
      normals.push([...normals[i]!] as MutVec3);
      continue;
    }
    const rL = sub(normals[i]!, scale(v1, (2 / c1) * dot(v1, normals[i]!)));
    const tL = sub(tangents[i]!, scale(v1, (2 / c1) * dot(v1, tangents[i]!)));
    const v2 = sub(tangents[i + 1]!, tL);
    const c2 = dot(v2, v2);
    const next = c2 < 1e-18 ? rL : sub(rL, scale(v2, (2 / c2) * dot(v2, rL)));
    normals.push(normalize(next));
  }
  const binormals = tangents.map((t, i) => cross(t, normals[i]!));
  return { tangents, normals, binormals };
}

export interface SweptTubeOptions {
  /** Number of centerline samples the tube is built for. */
  rings: number;
  /** Vertices around the tube. */
  sides?: number;
  /** Fraction of the radius occupied by the lumen on a cut end face (0 = plain cap). */
  lumenFraction?: number;
}

/**
 * Geometry groups: 0 = vessel wall (side surface, caps' wall ring), 1 = lumen disc at the
 * last point (the "proximal" / cut end).  Use a two-material array on the mesh.
 */
export class SweptTube {
  readonly geometry = new BufferGeometry();
  readonly rings: number;
  readonly sides: number;
  private readonly lumenFraction: number;
  private readonly position: BufferAttribute;
  private readonly normal: BufferAttribute;

  constructor(options: SweptTubeOptions) {
    this.rings = options.rings;
    this.sides = options.sides ?? 20;
    this.lumenFraction = options.lumenFraction ?? 0.72;
    const { rings, sides } = this;
    // side: rings*sides | start cap: sides + 1 | end wall ring: 2*sides | end lumen: sides + 1
    const vertexCount = rings * sides + (sides + 1) + 2 * sides + (sides + 1);
    this.position = new BufferAttribute(new Float32Array(vertexCount * 3), 3);
    this.normal = new BufferAttribute(new Float32Array(vertexCount * 3), 3);
    const indices: number[] = [];
    for (let ring = 0; ring < rings - 1; ring++) {
      for (let side = 0; side < sides; side++) {
        const a = ring * sides + side;
        const b = ring * sides + ((side + 1) % sides);
        const c = a + sides;
        const d = b + sides;
        indices.push(a, b, c, b, d, c);
      }
    }
    const startCap = rings * sides;
    for (let side = 0; side < sides; side++) {
      indices.push(startCap + sides, startCap + ((side + 1) % sides), startCap + side);
    }
    const endRing = startCap + sides + 1;
    for (let side = 0; side < sides; side++) {
      const outerA = endRing + side;
      const outerB = endRing + ((side + 1) % sides);
      const innerA = endRing + sides + side;
      const innerB = endRing + sides + ((side + 1) % sides);
      indices.push(outerA, outerB, innerA, outerB, innerB, innerA);
    }
    const wallIndexCount = indices.length;
    const lumen = endRing + 2 * sides;
    for (let side = 0; side < sides; side++) {
      indices.push(lumen + sides, lumen + side, lumen + ((side + 1) % sides));
    }
    this.geometry.setAttribute('position', this.position);
    this.geometry.setAttribute('normal', this.normal);
    this.geometry.setIndex(indices);
    this.geometry.addGroup(0, wallIndexCount, 0);
    this.geometry.addGroup(wallIndexCount, indices.length - wallIndexCount, 1);
  }

  /** Rewrites the vertices for a centerline with exactly `rings` samples. */
  update(line: Centerline): void {
    const { rings, sides } = this;
    if (line.points.length !== rings) throw new Error(`SweptTube expects ${rings} samples, got ${line.points.length}`);
    const frames = computeFrames(line.points);
    const pos = this.position.array as Float32Array;
    const nor = this.normal.array as Float32Array;
    let cursor = 0;
    const put = (p: Vec3, n: Vec3) => {
      pos[cursor] = p[0];
      pos[cursor + 1] = p[1];
      pos[cursor + 2] = p[2];
      nor[cursor] = n[0];
      nor[cursor + 1] = n[1];
      nor[cursor + 2] = n[2];
      cursor += 3;
    };
    const ringPoint = (ring: number, side: number, radiusScale: number): [MutVec3, MutVec3] => {
      const angle = (side / sides) * Math.PI * 2;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const n = frames.normals[ring]!;
      const b = frames.binormals[ring]!;
      const direction: MutVec3 = [
        n[0] * cosine + b[0] * sine,
        n[1] * cosine + b[1] * sine,
        n[2] * cosine + b[2] * sine,
      ];
      const radius = line.radii[ring]! * radiusScale;
      const c = line.points[ring]!;
      return [[c[0] + direction[0] * radius, c[1] + direction[1] * radius, c[2] + direction[2] * radius], direction];
    };
    for (let ring = 0; ring < rings; ring++) {
      for (let side = 0; side < sides; side++) {
        const [p, n] = ringPoint(ring, side, 1);
        put(p, n);
      }
    }
    const back = scale(frames.tangents[0]!, -1);
    for (let side = 0; side < sides; side++) put(ringPoint(0, side, 1)[0], back);
    put(line.points[0]!, back);
    const last = rings - 1;
    const front = frames.tangents[last]!;
    for (let side = 0; side < sides; side++) put(ringPoint(last, side, 1)[0], front);
    for (let side = 0; side < sides; side++) put(ringPoint(last, side, this.lumenFraction)[0], front);
    // The lumen disc sits a hair inside the wall ring so it reads as a hollow.
    const inset = scale(front, -line.radii[last]! * 0.12);
    for (let side = 0; side < sides; side++) {
      const p = ringPoint(last, side, this.lumenFraction)[0];
      put([p[0] + inset[0], p[1] + inset[1], p[2] + inset[2]], front);
    }
    const c = line.points[last]!;
    put([c[0] + inset[0], c[1] + inset[1], c[2] + inset[2]], front);
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
    this.geometry.computeBoundingSphere();
    this.geometry.computeBoundingBox();
  }

  dispose(): void {
    this.geometry.dispose();
  }
}
