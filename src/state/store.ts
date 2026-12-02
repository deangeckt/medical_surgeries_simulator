/**
 * App state shared by the React interface and the 3D engine.
 */
import { useSyncExternalStore } from 'react';
import { createStore } from 'zustand/vanilla';
import type { Orientation } from '../viewer/engine/Viewer.ts';

export interface PointerHit {
  id: string;
  x: number;
  y: number;
}

export interface AppState {
  /** Step the walkthrough is on, or heading to. */
  step: number;
  /** Continuous timeline position; equals `step` when at rest. */
  u: number;
  playing: boolean;
  hoverEnabled: boolean;
  /** Ids of structures the user has switched off. */
  hidden: string[];
  listOpen: boolean;
  /** Phones: the view options and list of parts are folded away to the side until asked for. */
  optionsOpen: boolean;
  theme: 'dark' | 'light';
  hover: PointerHit | null;
  pinned: PointerHit | null;
  /** True once the user has turned the model themselves. */
  userCamera: boolean;
  orientation: Orientation | null;
  ready: boolean;
  progress: number;
  error: string | null;
  panel: 'none' | 'about';
}

export const store = createStore<AppState>(() => ({
  step: 0,
  u: 0,
  playing: false,
  hoverEnabled: true,
  hidden: [],
  // Open on wide screens, which have room for it, and on phones, where it sits in a drawer
  // that is itself closed until asked for.
  listOpen: typeof window !== 'undefined' && (window.innerWidth >= 1100 || window.innerWidth <= 760),
  optionsOpen: false,
  theme: 'dark',
  hover: null,
  pinned: null,
  userCamera: false,
  orientation: null,
  ready: false,
  progress: 0,
  error: null,
  panel: 'none',
}));

export function useApp<T>(selector: (state: AppState) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState()),
  );
}

export const set = (partial: Partial<AppState>): void => store.setState(partial);
