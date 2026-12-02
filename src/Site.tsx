/**
 * The site: the home page (`#/`) or one procedure's walkthrough (`#/<id>/<step>`).
 *
 * Walkthrough pages are loaded on demand, so the home page arrives without the 3D viewer.
 * Routing uses the address hash only, so the static host needs no server-side rules.
 */
import { lazy, Suspense, useEffect, useSyncExternalStore, type ComponentType } from 'react';
import { CATALOG } from './procedures/catalog.ts';
import { parseRoute } from './state/urlSync.ts';
import { Home } from './ui/Home.tsx';

const SITE_NAME = 'Surgery Simulations';

/** Loaders for each procedure's page, by procedure id.  Every catalogue entry needs one. */
const PAGES: Record<string, () => Promise<{ default: ComponentType }>> = {
  'pa-sling': () => import('./App.tsx').then((module) => ({ default: module.App })),
};
const LAZY_PAGES = Object.fromEntries(Object.entries(PAGES).map(([id, load]) => [id, lazy(load)]));
const KNOWN = CATALOG.map((entry) => entry.id).filter((id) => id in PAGES);

/** Starts fetching a walkthrough's code early, e.g. when the pointer rests on its card. */
export const preloadProcedure = (id: string): void => void PAGES[id]?.();

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};
const currentHash = () => window.location.hash;

export function Site() {
  const route = parseRoute(useSyncExternalStore(subscribe, currentHash), KNOWN);
  const id = route.page === 'procedure' ? route.id : null;

  useEffect(() => {
    const entry = CATALOG.find((item) => item.id === id);
    document.title = entry ? `${entry.title} — ${SITE_NAME}` : SITE_NAME;
  }, [id]);

  if (!id) return <Home onPreload={preloadProcedure} />;
  const Page = LAZY_PAGES[id]!;
  return (
    <Suspense
      fallback={
        <div className="loading" role="status">
          <p>Loading…</p>
        </div>
      }
    >
      {/* Keyed by id so moving between procedures builds a fresh viewer. */}
      <Page key={id} />
    </Suspense>
  );
}
