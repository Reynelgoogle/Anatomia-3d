/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import { registerSW } from 'virtual:pwa-register';

export const ANATOMY_CACHE_NAME = 'svitylo-anatomy-data-v1';
const AUTO_PREFETCH_DISABLED_KEY = 'svitylo.desktop.offline.paused.v1';

interface ManifestFile {
  file: string;
  bytes?: number;
}

interface ManifestLike {
  languages?: Record<string, { path: string }>;
  chunks?: {
    standard?: Record<string, ManifestFile>;
    economy?: Record<string, ManifestFile>;
  };
}

interface OfflineItem {
  url: string;
  bytes: number;
}

type DeskLang = 'es' | 'en' | 'uk';

interface DeskStrings {
  btnOfflineReady: string;
  btnOfflinePartial: (pct: number) => string;
  btnOfflineDownloading: (pct: number) => string;
  btnInstall: string;
  btnInstallIos: string;
  dialogTitle: string;
  statusReady: string;
  statusPartial: string;
  statusDownloading: string;
  badgeOnline: string;
  badgeOffline: string;
  badgeReady: string;
  metaSummary: (cached: number, total: number, mbDone: string, mbTotal: string) => string;
  downloadAll: string;
  verifyAll: string;
  downloadingNow: string;
  pause: string;
  clearCache: string;
  hintReady: string;
  hintPending: string;
  iosGuide: string;
}

const DESK_STRINGS: Record<DeskLang, DeskStrings> = {
  es: {
    btnOfflineReady: '100% Offline',
    btnOfflinePartial: (pct) => `Offline (${pct}%)`,
    btnOfflineDownloading: (pct) => `Descargando ${pct}%`,
    btnInstall: 'Instalar app',
    btnInstallIos: 'Instalar',
    dialogTitle: 'Almacenamiento sin conexión',
    statusReady: 'Todos los modelos descargados',
    statusPartial: 'Modelos parcialmente descargados',
    statusDownloading: 'Descargando modelos 3D…',
    badgeOnline: 'En línea',
    badgeOffline: 'Sin internet',
    badgeReady: 'Listo 100%',
    metaSummary: (cached, total, mbDone, mbTotal) =>
      `${cached} de ${total} archivos guardados (${mbDone} / ${mbTotal} MB)`,
    downloadAll: 'Descargar todos los modelos',
    verifyAll: 'Comprobar archivos',
    downloadingNow: 'Descargando…',
    pause: 'Pausar',
    clearCache: 'Borrar caché',
    hintReady:
      'Todos los modelos 3D masculinos y femeninos, diccionarios y vistas están guardados en el dispositivo. La aplicación funciona completamente sin conexión a internet.',
    hintPending:
      'Descargue todos los paquetes 3D en almacenamiento persistente para usar el atlas de anatomía en modo escritorio sin depender de internet.',
    iosGuide: 'En Safari pulse Compartir y luego «Añadir a pantalla de inicio» para instalar la aplicación.',
  },
  en: {
    btnOfflineReady: '100% Offline',
    btnOfflinePartial: (pct) => `Offline (${pct}%)`,
    btnOfflineDownloading: (pct) => `Downloading ${pct}%`,
    btnInstall: 'Install app',
    btnInstallIos: 'Install',
    dialogTitle: 'Offline storage',
    statusReady: 'All 3D models downloaded',
    statusPartial: 'Models partially cached',
    statusDownloading: 'Downloading 3D models…',
    badgeOnline: 'Online',
    badgeOffline: 'Offline',
    badgeReady: '100% Ready',
    metaSummary: (cached, total, mbDone, mbTotal) =>
      `${cached} of ${total} files stored (${mbDone} / ${mbTotal} MB)`,
    downloadAll: 'Download all models',
    verifyAll: 'Verify files',
    downloadingNow: 'Downloading…',
    pause: 'Pause',
    clearCache: 'Clear cache',
    hintReady:
      'All male and female 3D models, dictionaries and app assets are stored locally. The desktop app works completely without internet.',
    hintPending:
      'Download all 3D model packs into persistent device storage so the atlas works offline anywhere without internet.',
    iosGuide: 'In Safari, tap Share and then “Add to Home Screen” to install this app.',
  },
  uk: {
    btnOfflineReady: '100% Офлайн',
    btnOfflinePartial: (pct) => `Офлайн (${pct}%)`,
    btnOfflineDownloading: (pct) => `Завантаження ${pct}%`,
    btnInstall: 'Встановити',
    btnInstallIos: 'Встановити',
    dialogTitle: 'Офлайн-сховище моделей',
    statusReady: 'Усі 3D-моделі завантажено',
    statusPartial: 'Моделі збережено частково',
    statusDownloading: 'Завантаження 3D-моделей…',
    badgeOnline: 'Онлайн',
    badgeOffline: 'Без мережі',
    badgeReady: 'Готово 100%',
    metaSummary: (cached, total, mbDone, mbTotal) =>
      `Збережено ${cached} з ${total} файлів (${mbDone} / ${mbTotal} МБ)`,
    downloadAll: 'Завантажити всі моделі',
    verifyAll: 'Перевірити файли',
    downloadingNow: 'Завантаження…',
    pause: 'Пауза',
    clearCache: 'Очистити кеш',
    hintReady:
      'Усі чоловічі та жіночі 3D-моделі, словники й інтерфейс збережено на пристрої. Додаток повністю працює без інтернету.',
    hintPending:
      'Завантажте всі 3D-пакети у постійне сховище, щоб користуватися атласом на комп’ютері без доступу до інтернету.',
    iosGuide: 'У Safari натисніть «Поділитися» та «На екран «Домой»», щоб встановити додаток.',
  },
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !('MSStream' in window);
}

/**
 * Serves cached `/anatomy-data/*` files directly from Cache Storage even before the SW takes
 * control, and writes successful fetches to `ANATOMY_CACHE_NAME` automatically.
 */
export function installOfflineFetchBridge(): void {
  if (typeof window === 'undefined' || !('caches' in window) || typeof window.fetch !== 'function') return;

  const ownDesc = Object.getOwnPropertyDescriptor(window, 'fetch');
  if (ownDesc && ownDesc.configurable === false && ownDesc.writable === false) {
    return;
  }

  const origFetch = window.fetch.bind(window);
  const bridgedFetch: typeof window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let isAnatomyData = false;
    let cacheHref = '';
    try {
      const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const url = new URL(rawUrl, location.href);
      isAnatomyData = method === 'GET' && url.origin === location.origin && url.pathname.startsWith('/anatomy-data/');
      cacheHref = url.href;
    } catch {
      return origFetch(input, init);
    }

    if (!isAnatomyData) {
      return origFetch(input, init);
    }

    let cache: Cache | undefined;
    try {
      cache = await caches.open(ANATOMY_CACHE_NAME);
      const cached = await cache.match(cacheHref, { ignoreSearch: true });
      if (cached && cached.ok) return cached;
    } catch {
      // Fall back to network if Cache Storage lookup fails
    }

    const network = await origFetch(input, init);
    if (cache && network.ok && network.status === 200) {
      await cache.put(cacheHref, network.clone()).catch(() => undefined);
    }
    return network;
  };

  try {
    Object.defineProperty(window, 'fetch', {
      value: bridgedFetch,
      configurable: true,
      writable: true,
      enumerable: ownDesc?.enumerable ?? true,
    });
  } catch {
    // Some preview/iframe sandboxes lock down window.fetch; Workbox SW + explicit cache.put still handle offline storage.
  }
}

function isNativeShell(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    location.protocol === 'capacitor:' ||
    location.protocol === 'tauri:' ||
    'Capacitor' in window ||
    '__TAURI_INTERNALS__' in window
  );
}

export function initDesktopPwa(atlasEl: HTMLElement): void {
  installOfflineFetchBridge();

  if (!isNativeShell()) {
    try {
      registerSW({
        immediate: true,
        onOfflineReady() {
          refreshUi();
        },
      });
    } catch {
      // SW registration skipped when unsupported
    }
  }

  const offlineBtn = document.getElementById('desk-offline-btn') as HTMLButtonElement | null;
  const installBtn = document.getElementById('desk-install-btn') as HTMLButtonElement | null;
  const dialog = document.getElementById('desk-offline-dialog') as HTMLDialogElement | null;
  const closeBtn = document.getElementById('desk-offline-close') as HTMLButtonElement | null;
  const titleEl = document.getElementById('desk-offline-title');
  const statusEl = document.getElementById('desk-status-label');
  const netBadge = document.getElementById('desk-net-badge');
  const progressFill = document.getElementById('desk-progress-fill') as HTMLElement | null;
  const progressBar = progressFill?.parentElement;
  const progressMeta = document.getElementById('desk-progress-meta');
  const downloadBtn = document.getElementById('desk-download-btn') as HTMLButtonElement | null;
  const pauseBtn = document.getElementById('desk-pause-btn') as HTMLButtonElement | null;
  const clearBtn = document.getElementById('desk-clear-btn') as HTMLButtonElement | null;
  const hintEl = document.getElementById('desk-offline-hint');

  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  let items: OfflineItem[] = [];
  let cachedUrls = new Set<string>();
  let totalBytes = 0;
  let cachedBytes = 0;
  let downloading = false;
  let abortCtrl: AbortController | null = null;
  let manifestReady = false;

  const currentLang = (): DeskLang => {
    const raw = atlasEl.getAttribute('ui-lang') || atlasEl.getAttribute('lang') || document.documentElement.lang || 'es';
    if (raw === 'uk' || raw === 'en' || raw === 'es') return raw;
    return 'es';
  };

  const syncTheme = (themeAttr?: string | null) => {
    const mode = themeAttr ?? atlasEl.getAttribute('theme');
    if (mode === 'light' || mode === 'dark') {
      document.documentElement.setAttribute('data-theme', mode);
      document.documentElement.style.colorScheme = mode;
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.style.colorScheme = 'light dark';
    }
  };

  const dataBaseUrl = (): string => {
    const custom = atlasEl.getAttribute('data-url');
    if (custom) return new URL(custom, location.href).href;
    const ver =
      (atlasEl as HTMLElement & { catalog?: { manifest?: { dataVersion?: string } } }).catalog?.manifest?.dataVersion || '1.2.0';
    return new URL(`/anatomy-data/${ver}/`, location.href).href;
  };

  const scanCache = async (): Promise<void> => {
    if (!('caches' in window)) return;
    try {
      const base = dataBaseUrl();
      const cache = await caches.open(ANATOMY_CACHE_NAME);
      const manifestUrl = new URL('manifest.json', base).href;
      let res = await cache.match(manifestUrl);
      if (!res) {
        const net = await fetch(manifestUrl);
        if (!net.ok) return;
        if (net.status === 200) {
          await cache.put(manifestUrl, net.clone()).catch(() => undefined);
        }
        res = net;
      }
      const manifest = (await res.json()) as ManifestLike;
      const seen = new Set<string>();
      const collected: OfflineItem[] = [];
      const add = (rel: string, bytes = 250_000) => {
        const url = new URL(rel, base).href;
        if (seen.has(url)) return;
        seen.add(url);
        collected.push({ url, bytes });
      };
      add('manifest.json', 1_800_000);
      if (manifest.languages) {
        for (const info of Object.values(manifest.languages)) {
          if (info?.path) add(info.path, 950_000);
        }
      }
      for (const tier of [manifest.chunks?.standard, manifest.chunks?.economy]) {
        if (!tier) continue;
        for (const chunk of Object.values(tier)) {
          if (chunk?.file) add(chunk.file, chunk.bytes ?? 350_000);
        }
      }

      items = collected;
      totalBytes = collected.reduce((sum, it) => sum + it.bytes, 0);
      const keys = await cache.keys();
      const keySet = new Set(keys.map((k) => k.url));
      const nextCached = new Set<string>();
      let doneBytes = 0;
      for (const it of collected) {
        if (keySet.has(it.url)) {
          nextCached.add(it.url);
          doneBytes += it.bytes;
        }
      }
      cachedUrls = nextCached;
      cachedBytes = doneBytes;
      manifestReady = true;
      refreshUi();
    } catch {
      // Ignore scan failures while offline before first load
    }
  };

  const startDownloadAll = async (userInitiated = false): Promise<void> => {
    if (downloading || !('caches' in window)) return;
    if (userInitiated) localStorage.removeItem(AUTO_PREFETCH_DISABLED_KEY);
    if (!manifestReady) await scanCache();
    const pending = items.filter((it) => !cachedUrls.has(it.url));
    if (pending.length === 0) {
      refreshUi();
      return;
    }

    downloading = true;
    abortCtrl = new AbortController();
    refreshUi();

    try {
      await navigator.storage?.persist?.();
    } catch {
      // optional
    }

    const cache = await caches.open(ANATOMY_CACHE_NAME);
    let cursor = 0;
    const workers = Array.from({ length: 4 }, async () => {
      while (cursor < pending.length && !abortCtrl?.signal.aborted) {
        const item = pending[cursor++];
        if (!item) break;
        try {
          const resp = await fetch(item.url, { signal: abortCtrl!.signal, credentials: 'same-origin' });
          if (resp.ok) {
            if (resp.status === 200) {
              await cache.put(item.url, resp.clone()).catch(() => undefined);
            }
            await resp.arrayBuffer();
            cachedUrls.add(item.url);
            cachedBytes += item.bytes;
            refreshUi();
          }
        } catch {
          if (abortCtrl?.signal.aborted) break;
        }
      }
    });

    await Promise.all(workers);
    downloading = false;
    abortCtrl = null;
    refreshUi();
  };

  const pauseDownload = (): void => {
    localStorage.setItem(AUTO_PREFETCH_DISABLED_KEY, '1');
    abortCtrl?.abort();
    downloading = false;
    refreshUi();
  };

  const clearOfflineCache = async (): Promise<void> => {
    pauseDownload();
    if ('caches' in window) {
      await caches.delete(ANATOMY_CACHE_NAME);
    }
    cachedUrls.clear();
    cachedBytes = 0;
    await scanCache();
  };

  const updateInstallVisibility = (): void => {
    if (!installBtn) return;
    const t = DESK_STRINGS[currentLang()];
    if (isStandaloneMode()) {
      installBtn.hidden = true;
      return;
    }
    if (deferredPrompt) {
      installBtn.hidden = false;
      installBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M4 20h16"/></svg><span>${t.btnInstall}</span>`;
    } else if (isIosSafari()) {
      installBtn.hidden = false;
      installBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><path d="M4 20h16"/></svg><span>${t.btnInstallIos}</span>`;
    } else {
      installBtn.hidden = true;
    }
  };

  const refreshUi = (): void => {
    const t = DESK_STRINGS[currentLang()];
    const total = items.length;
    const cached = cachedUrls.size;
    const allReady = manifestReady && total > 0 && cached >= total;
    const pct = total > 0 ? Math.min(100, Math.round((cached / total) * 100)) : 0;

    if (offlineBtn && manifestReady) {
      offlineBtn.hidden = false;
      offlineBtn.dataset.ready = String(allReady);
      const label = allReady
        ? t.btnOfflineReady
        : downloading
          ? t.btnOfflineDownloading(pct)
          : t.btnOfflinePartial(pct);
      const icon = allReady
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><polyline points="7 10 12 15 17 10"/><line x1="4" y1="20" x2="20" y2="20"/></svg>`;
      offlineBtn.innerHTML = `${icon}<span class="desk-label-hide-md">${label}</span>`;
      offlineBtn.title = t.dialogTitle;
    }

    if (titleEl) titleEl.textContent = t.dialogTitle;
    if (statusEl) {
      statusEl.textContent = allReady ? t.statusReady : downloading ? t.statusDownloading : t.statusPartial;
    }
    if (netBadge) {
      if (!navigator.onLine) {
        netBadge.textContent = t.badgeOffline;
        netBadge.dataset.state = 'offline';
      } else if (allReady) {
        netBadge.textContent = t.badgeReady;
        netBadge.dataset.state = 'ready';
      } else {
        netBadge.textContent = t.badgeOnline;
        netBadge.dataset.state = 'online';
      }
    }
    if (progressFill && progressBar) {
      progressFill.style.width = `${pct}%`;
      progressBar.setAttribute('aria-valuenow', String(pct));
    }
    if (progressMeta) {
      progressMeta.textContent = t.metaSummary(
        cached,
        total,
        (cachedBytes / 1e6).toFixed(1),
        (totalBytes / 1e6).toFixed(1),
      );
    }
    if (downloadBtn) {
      downloadBtn.disabled = downloading || !navigator.onLine;
      downloadBtn.textContent = downloading ? t.downloadingNow : allReady ? t.verifyAll : t.downloadAll;
    }
    if (pauseBtn) {
      pauseBtn.hidden = !downloading;
      pauseBtn.textContent = t.pause;
    }
    if (clearBtn) {
      clearBtn.disabled = cached === 0;
      clearBtn.textContent = t.clearCache;
    }
    if (hintEl) {
      hintEl.textContent = allReady ? t.hintReady : t.hintPending;
    }
    updateInstallVisibility();
  };

  offlineBtn?.addEventListener('click', () => {
    void scanCache().then(() => dialog?.showModal());
  });
  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  downloadBtn?.addEventListener('click', () => {
    void startDownloadAll(true);
  });
  pauseBtn?.addEventListener('click', () => pauseDownload());
  clearBtn?.addEventListener('click', () => {
    void clearOfflineCache();
  });

  installBtn?.addEventListener('click', async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        deferredPrompt = null;
        updateInstallVisibility();
      }
    } else if (isIosSafari()) {
      const t = DESK_STRINGS[currentLang()];
      if (hintEl) hintEl.textContent = t.iosGuide;
      dialog?.showModal();
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    updateInstallVisibility();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    updateInstallVisibility();
  });
  window.addEventListener('online', refreshUi);
  window.addEventListener('offline', refreshUi);

  atlasEl.addEventListener('anatomy:lang', refreshUi);
  atlasEl.addEventListener('anatomy:theme', (e) => {
    const mode = (e as CustomEvent<{ theme?: string }>).detail?.theme;
    syncTheme(mode === 'auto' ? null : mode ?? null);
  });
  const obs = new MutationObserver(() => {
    syncTheme();
    refreshUi();
  });
  obs.observe(atlasEl, { attributes: true, attributeFilter: ['theme', 'lang', 'ui-lang'] });

  syncTheme();
  refreshUi();

  void scanCache().then(() => {
    if (!localStorage.getItem(AUTO_PREFETCH_DISABLED_KEY) && navigator.onLine) {
      setTimeout(() => {
        if (!downloading && items.length > cachedUrls.size) {
          void startDownloadAll(false);
        }
      }, 1500);
    }
  });
}
