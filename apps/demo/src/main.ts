/*!
 * SPDX-License-Identifier: CPAL-1.0
 */

// Desktop builds no longer use a PWA service worker. Unregister any stale SW left
// in the WebView2 profile so it cannot serve old cached assets on launch.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
    if (registrations.length === 0) return;
    await Promise.all(registrations.map((registration) => registration.unregister()));
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
    // Reload once so the next load is no longer controlled by a stale SW.
    if (!sessionStorage.getItem('sw-cleared')) {
      sessionStorage.setItem('sw-cleared', '1');
      location.reload();
    }
  });
}

const atlas = document.getElementById('atlas') as HTMLElement & { theme?: string | null };

const syncTheme = (mode?: string | null) => {
  const theme = mode ?? atlas.getAttribute('theme');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.style.colorScheme = 'light';
    if (meta) meta.setAttribute('content', '#F3F6FA');
  } else if (theme === 'auto') {
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    document.documentElement.setAttribute('data-theme', prefersLight ? 'light' : 'dark');
    document.documentElement.style.colorScheme = 'dark light';
    if (meta) meta.setAttribute('content', prefersLight ? '#F3F6FA' : '#10151D');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.style.colorScheme = 'dark';
    if (meta) meta.setAttribute('content', '#10151D');
  }
};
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
}
syncTheme(atlas.getAttribute('theme'));

atlas.addEventListener('anatomy:theme', (e) => {
  const detail = (e as CustomEvent<{ theme?: string }>).detail;
  syncTheme(detail?.theme ?? null);
});
window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
  if (atlas.getAttribute('theme') === 'auto') syncTheme('auto');
});

const stateFromHash = () => new URLSearchParams(location.hash.slice(1)).get('s');
const initial = stateFromHash();
if (initial) atlas.setAttribute('state', initial);

window.addEventListener('hashchange', () => {
  const next = stateFromHash();
  if (next && next !== atlas.getAttribute('state')) atlas.setAttribute('state', next);
});

// Register the element after initial attributes are in place.
await import('@authorod/svitylo-3d-anatomy-atlas');
