import { describe, expect, it } from 'vitest';
import { CATALOG } from '../procedures/catalog.ts';
import { parseRoute } from './urlSync.ts';

const known = ['pa-sling'];

describe('parseRoute', () => {
  it('sends an empty or bare address to the home page', () => {
    for (const hash of ['', '#', '#/', '#about']) expect(parseRoute(hash, known)).toEqual({ page: 'home' });
  });

  it('opens a procedure from its step links', () => {
    for (const hash of ['#/pa-sling', '#/pa-sling/', '#/pa-sling/1', '#/pa-sling/7']) {
      expect(parseRoute(hash, known)).toEqual({ page: 'procedure', id: 'pa-sling' });
    }
  });

  it('falls back to the home page for an unknown procedure', () => {
    expect(parseRoute('#/no-such-operation/2', known)).toEqual({ page: 'home' });
    expect(parseRoute('#/pa-slingshot/1', known)).toEqual({ page: 'home' });
  });
});

describe('catalogue', () => {
  it('has a unique id, both card texts and a picture for every procedure', () => {
    expect(new Set(CATALOG.map((entry) => entry.id)).size).toBe(CATALOG.length);
    for (const entry of CATALOG) {
      expect(entry.condition.length).toBeGreaterThan(40);
      expect(entry.operation.length).toBeGreaterThan(40);
      expect(entry.image).toMatch(/^images\/.+\.(webp|jpg|png)$/);
      expect(entry.steps).toBeGreaterThan(0);
    }
  });
});
