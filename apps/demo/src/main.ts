/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import { initDesktopPwa } from './offline-desktop.js';

const atlas = document.getElementById('atlas')!;
const params = new URLSearchParams(location.search);

// Development only: `?data=` picks one of the fixture datasets; a link never passes its own URL.
const DATASETS: Record<string, string> = import.meta.env.DEV
  ? { fixture: '/test-data/1.0.0/', 'fixture-next': '/test-data/1.1.0/' }
  : {};
const dataset = params.get('data');
if (dataset && dataset in DATASETS) atlas.setAttribute('data-url', DATASETS[dataset]!);
const uiLang = params.get('ui');
if (uiLang === 'en' || uiLang === 'uk' || uiLang === 'es') atlas.setAttribute('ui-lang', uiLang);
const termLang = params.get('lang');
if (termLang === 'en' || termLang === 'uk' || termLang === 'la' || termLang === 'es') atlas.setAttribute('lang', termLang);
// ?theme=light|dark previews a theme; without it the atlas uses the saved preference or system colour scheme.
const theme = params.get('theme');
if (theme === 'light' || theme === 'dark') {
  atlas.setAttribute('theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
}

const stateFromHash = () => new URLSearchParams(location.hash.slice(1)).get('s');
const initial = stateFromHash();
if (initial) atlas.setAttribute('state', initial);

window.addEventListener('hashchange', () => {
  const next = stateFromHash();
  if (next && next !== atlas.getAttribute('state')) atlas.setAttribute('state', next);
});

initDesktopPwa(atlas);

// Register the element only after the offline fetch bridge & attributes are in place.
await import('@authorod/svitylo-3d-anatomy-atlas');
