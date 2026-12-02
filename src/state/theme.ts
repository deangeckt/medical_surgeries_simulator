/**
 * Dark or light screen, shared by every page.  Dark is the default; the reader's choice is
 * stored in the browser and applied to the whole document (`data-theme` on <html>).
 */
import { set, store } from './store.ts';

const THEME_KEY = 'surgery-simulations-theme';
const THEME_COLOR = { dark: '#0b1016', light: '#eef0f1' } as const;

function storedTheme(): 'dark' | 'light' {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function apply(theme: 'dark' | 'light', save: boolean): void {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  if (!save) return;
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private browsing can refuse storage; the choice then lasts for this visit only.
  }
}

/** Applies the stored theme and keeps the document in step with later changes. Call once. */
export function initTheme(): void {
  set({ theme: storedTheme() });
  apply(store.getState().theme, false);
  store.subscribe((state, previous) => {
    if (state.theme !== previous.theme) apply(state.theme, true);
  });
}
