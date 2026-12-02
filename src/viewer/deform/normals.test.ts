import { BufferAttribute, BufferGeometry, TorusKnotGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { normalPatch, updateNormals } from './normals.ts';

describe('updateNormals', () => {
  it('matches a full recomputation after some vertices have moved', () => {
    const source = new TorusKnotGeometry(10, 3, 80, 12);
    const positions = (source.getAttribute('position').array as Float32Array).slice();
    const index = Array.from(source.getIndex()!.array);
    const count = positions.length / 3;

    // Start from fully computed normals, as the viewer does.
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const normals = (geometry.getAttribute('normal').array as Float32Array).slice();

    // Move the vertices on one side of the knot.
    const movable: number[] = [];
    for (let vertex = 0; vertex < count; vertex++) if (positions[vertex * 3]! > 4) movable.push(vertex);
    expect(movable.length).toBeGreaterThan(50);
    expect(movable.length).toBeLessThan(count / 2);
    const patch = normalPatch(index, count, Uint32Array.from(movable));
    expect(patch.ring.length).toBeGreaterThan(movable.length);
    expect(patch.ring.length).toBeLessThan(count);
    for (const vertex of movable) {
      positions[vertex * 3 + 1]! += Math.sin(vertex) * 1.5;
      positions[vertex * 3 + 2]! += Math.cos(vertex * 0.7) * 1.5;
    }

    updateNormals(positions, normals, patch);
    geometry.computeVertexNormals();
    const expected = geometry.getAttribute('normal').array as Float32Array;
    for (let i = 0; i < expected.length; i++) expect(normals[i]).toBeCloseTo(expected[i]!, 5);
  });
});
