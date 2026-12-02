export type Route = { page: 'home' } | { page: 'procedure'; id: string };

/**
 * Which page a location hash asks for: `#/pa-sling/3` is a procedure, anything else
 * (empty, `#/`, an unknown id) is the home page.  `known` lists the procedure ids that exist.
 */
export function parseRoute(hash: string, known: readonly string[]): Route {
  const id = hash.match(/^#\/([a-z0-9-]+)(?:\/|$)/i)?.[1];
  return id && known.includes(id) ? { page: 'procedure', id } : { page: 'home' };
}

/**
 * Step ↔ URL.  Links look like `#/pa-sling/3` (steps are numbered from 1 in the URL) so a
 * particular step can be shared, and so the site needs no server-side routing.
 */
export function readStepFromUrl(procedureId: string, stepCount: number): number {
  const match = window.location.hash.match(/^#\/([a-z0-9-]+)\/(\d+)/i);
  if (!match || match[1] !== procedureId) return 0;
  const step = Number(match[2]) - 1;
  return Number.isInteger(step) && step >= 0 && step < stepCount ? step : 0;
}

export function writeStepToUrl(procedureId: string, step: number): void {
  const hash = `#/${procedureId}/${step + 1}`;
  if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
}

/** Developer overlay (reference meshes) is enabled with `?dev` in the address. */
export const isDevOverlay = (): boolean => new URLSearchParams(window.location.search).has('dev');
