import { useCallback, useEffect, useMemo, useRef } from 'react';
import { REGIONS } from './regions/index.ts';
import { partsFor } from './regions/parts.ts';
import { set, store, useApp } from './state/store.ts';
import { isDevOverlay, parseRoute, readStepFromUrl, writeStepToUrl } from './state/urlSync.ts';
import { AboutSources } from './ui/AboutSources.tsx';
import { Controls } from './ui/Controls.tsx';
import { HoverCard } from './ui/HoverCard.tsx';
import { Logo } from './ui/Logo.tsx';
import { OrientationChip } from './ui/OrientationChip.tsx';
import { StepPanel } from './ui/StepPanel.tsx';
import { Timeline } from './ui/Timeline.tsx';
import { Viewer } from './viewer/engine/Viewer.ts';
import { Player } from './viewer/timeline/player.ts';
import type { ProcedureDefinition } from './viewer/types.ts';

const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The walkthrough page for one procedure.  Mounted by `Site.tsx` for `#/<procedure id>/<step>`,
 * with a fresh instance for each procedure.
 */
export function App({ procedure }: { procedure: ProcedureDefinition }) {
  const LAST_STEP = procedure.steps.length - 1;
  const region = REGIONS[procedure.region]!;
  const parts = useMemo(() => partsFor(region, procedure), [region, procedure]);
  /** Pause on each step while playing, long enough to read it. */
  const dwellFor = useCallback(
    (step: number): number => {
      const words = procedure.steps[step]!.body.join(' ').split(/\s+/).length;
      return Math.max(4000, words * 330);
    },
    [procedure],
  );
  const container = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer<string> | null>(null);
  const ready = useApp((state) => state.ready);
  const error = useApp((state) => state.error);
  const progress = useApp((state) => state.progress);
  const panel = useApp((state) => state.panel);
  const optionsOpen = useApp((state) => state.optionsOpen);

  const player = useMemo(
    () =>
      new Player(
        () => store.getState().u,
        (u) => set({ u }),
        (step) => procedure.steps[step]!.duration,
        prefersReducedMotion,
      ),
    [procedure],
  );

  const goTo = useCallback(
    (target: number, keepPlaying = false) => {
      const step = Math.min(LAST_STEP, Math.max(0, target));
      // Moving to another step hands the camera back to the walkthrough.
      set({ step, pinned: null, hover: null, userCamera: false, playing: keepPlaying && step < LAST_STEP });
      // Do not leave the About panel covering a step the reader has just moved to.
      if (store.getState().panel === 'about') set({ panel: 'none' });
      viewer.current?.resetCamera();
      writeStepToUrl(procedure.id, step);
      void player.goTo(step).then((arrived) => {
        if (!arrived || !store.getState().playing) return;
        if (step >= LAST_STEP) set({ playing: false });
        else player.wait(dwellFor(step), () => store.getState().playing && goTo(step + 1, true));
      });
    },
    [player, procedure, LAST_STEP, dwellFor],
  );

  const togglePlay = useCallback(() => {
    const { playing, step } = store.getState();
    if (playing) {
      player.stop();
      set({ playing: false, u: store.getState().step });
      return;
    }
    set({ playing: true });
    goTo(step >= LAST_STEP ? 0 : step + 1, true);
  }, [goTo, player, LAST_STEP]);

  const scrub = useCallback(
    (u: number) => {
      player.stop();
      const step = Math.round(u);
      set({ u, step, playing: false, pinned: null, userCamera: false });
      viewer.current?.resetCamera();
      writeStepToUrl(procedure.id, step);
    },
    [player, procedure],
  );

  // Create the engine once.
  useEffect(() => {
    if (!container.current) return;
    const initial = readStepFromUrl(procedure.id, procedure.steps.length);
    // The store outlives this page (the reader can go home and come back): start clean.
    set({
      step: initial,
      u: initial,
      playing: false,
      hidden: procedure.hiddenAtStart ?? [],
      hover: null,
      pinned: null,
      userCamera: false,
      orientation: null,
      ready: false,
      progress: 0,
      error: null,
      panel: 'none',
      optionsOpen: false,
    });
    const styles = Object.fromEntries(
      Object.values(parts.info).map((info) => [info!.id, { color: info!.color, context: info!.context }]),
    ) as Record<string, { color: string; context?: boolean }>;
    const instance = new Viewer<string>(
      container.current,
      procedure,
      styles,
      region.colors,
      {
        onHover: (hit) => !store.getState().pinned && set({ hover: hit }),
        onPick: (hit) => set({ pinned: hit, hover: null }),
        onUserCamera: () => set({ userCamera: true }),
        onOrientation: (orientation) => set({ orientation }),
        onProgress: (fraction) => set({ progress: fraction }),
        onReady: () => set({ ready: true }),
        onError: (message) => set({ error: message }),
      },
      { showReference: isDevOverlay() },
    );
    viewer.current = instance;
    instance.setHidden(procedure.hiddenAtStart ?? []);
    if (import.meta.env.DEV) Object.assign(window, { __atlas: { viewer: instance, store, procedure } });
    // The document itself follows the theme through state/theme.ts.  Faint structures need
    // to be fainter on a dark stage, where they glow.
    const applyTheme = (theme: 'dark' | 'light') => instance.setContextOpacity(theme === 'dark' ? 0.13 : 0.24);
    applyTheme(store.getState().theme);
    instance.setScene(procedure.evaluate(initial), 'snap');
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.u !== previous.u) instance.setScene(procedure.evaluate(state.u));
      if (state.hoverEnabled !== previous.hoverEnabled) instance.setHoverEnabled(state.hoverEnabled);
      if (state.hidden !== previous.hidden) instance.setHidden(state.hidden);
      if (state.theme !== previous.theme) applyTheme(state.theme);
    });
    // A step link typed or pasted into the address.  Leaving for another page is Site's job:
    // reacting to it here would rewrite the address back to this procedure.
    const onHashChange = () => {
      if (parseRoute(window.location.hash, [procedure.id]).page !== 'procedure') return;
      goTo(readStepFromUrl(procedure.id, procedure.steps.length));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      unsubscribe();
      player.stop();
      instance.dispose();
      viewer.current = null;
    };
  }, [goTo, player, procedure, parts, region]);

  // Keyboard: arrows step, space plays, Escape closes whatever is open.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName) && event.key !== 'Escape') return;
      if (event.key === 'ArrowRight') goTo(store.getState().step + 1);
      else if (event.key === 'ArrowLeft') goTo(store.getState().step - 1);
      else if (event.key === ' ') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'Escape') set({ pinned: null, panel: 'none', optionsOpen: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, togglePlay]);

  return (
    <div className="app">
      {/* Touching the model folds the phone drawer of view options away again. */}
      <div className="stage" ref={container} onPointerDown={() => store.getState().optionsOpen && set({ optionsOpen: false })} />
      <div className="vignette" aria-hidden="true" />

      <div className="left-column">
        <a className="card brand" href="#/" title="All procedures">
          <Logo />
          <span className="brand-name">Surgery Simulations</span>
        </a>
        <header className="card title-card">
          <h1>{procedure.title}</h1>
          {procedure.review.status === 'unreviewed' && (
            <button type="button" className="badge" onClick={() => set({ panel: 'about' })} title={procedure.review.note}>
              <span className="badge-dot" aria-hidden="true" />
              Not yet reviewed by a clinician
            </button>
          )}
        </header>
        <StepPanel procedure={procedure} />
      </div>
      {/* Phones only: opens the view options and list of parts, folded away to the side. */}
      <button
        type="button"
        className="card options-toggle"
        aria-expanded={optionsOpen}
        aria-controls="view-options"
        onClick={() => set({ optionsOpen: !optionsOpen })}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
          <circle cx="15" cy="7" r="2" />
          <circle cx="9" cy="17" r="2" />
        </svg>
        <span>Options</span>
      </button>
      <Controls
        parts={parts}
        offAtStart={procedure.hiddenAtStart ?? []}
        onView={(direction) => viewer.current?.lookFrom(direction)}
        onResetView={() => {
          set({ userCamera: false });
          viewer.current?.resetCamera();
        }}
        onFocusStructure={(id) => viewer.current?.setHovered(id)}
      />
      <Timeline procedure={procedure} onGoTo={goTo} onTogglePlay={togglePlay} onScrub={scrub} />
      <OrientationChip />
      <HoverCard parts={parts} />

      <footer className="footer">
        <button type="button" className="about-button" onClick={() => set({ panel: 'about' })}>
          About &amp; sources
        </button>
      </footer>

      {panel === 'about' && <AboutSources procedure={procedure} />}

      {!ready && !error && (
        <div className="loading" role="status">
          <div className="loading-bar">
            <div style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p>Loading the 3D model…</p>
        </div>
      )}
      {error && (
        <div className="loading" role="alert">
          <p>The 3D model could not be loaded.</p>
          <p className="quiet">{error}</p>
        </div>
      )}
    </div>
  );
}
