/*!
 * SPDX-License-Identifier: CPAL-1.0
 *
 * The contents of this file are subject to the Common Public Attribution License
 * Version 1.0 (the "License"); you may not use this file except in compliance with
 * the License. You may obtain a copy of the License at
 * https://opensource.org/license/CPAL-1.0 and in the accompanying LICENSE.md.
 * The License is based on the Mozilla Public License Version 1.1 but Sections 14
 * and 15 have been added to cover use of software over a computer network and
 * provide for limited attribution for the Original Developer. In addition,
 * Exhibit A has been modified to be consistent with Exhibit B.
 *
 * Software distributed under the License is distributed on an "AS IS" basis,
 * WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for
 * the specific language governing rights and limitations under the License.
 *
 * The Original Code is Svitylo 3D Anatomy Atlas.
 * The Original Developer is the Initial Developer.
 * The Initial Developer of the Original Code is authorOd.
 * All portions of the code written by authorOd are Copyright (c) 2026 authorOd.
 * All Rights Reserved.
 * Contributor(s): see the source history and accompanying copyright notices.
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, defaultClientConditions, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..');
const fixtures = join(repoRoot, 'test/fixtures/anatomy-data');

const TYPES: Record<string, string> = {
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.md': 'text/markdown; charset=utf-8',
};

/** Development/test only: serves the synthetic fixture datasets under /test-data/. */
function fixtureData(): Plugin {
  return {
    name: 'svitylo-fixture-data',
    configureServer(server) {
      server.middlewares.use('/test-data', (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost');
        const file = normalize(join(fixtures, decodeURIComponent(url.pathname)));
        if (!file.startsWith(fixtures) || !existsSync(file) || !statSync(file).isFile()) {
          res.statusCode = 404;
          res.end('Not found');
          return;
        }
        res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
        res.setHeader('Content-Length', String(statSync(file).size));
        res.setHeader('Cache-Control', 'no-cache');
        createReadStream(file).pipe(res);
        void next;
      });
    },
  };
}

export default defineConfig({
  resolve: {
    // Use the library sources directly inside the workspace.
    conditions: ['source', ...defaultClientConditions],
  },
  plugins: [
    fixtureData(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
      manifest: {
        id: '/',
        name: 'Atlas 3D de Anatomía Humana',
        short_name: 'Atlas 3D',
        description: 'Atlas interactivo 3D de anatomía humana con modelos descargables y funcionamiento completo sin conexión.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#0e1320',
        background_color: '#0e1320',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/anatomy-data/**'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/anatomy-data/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'svitylo-anatomy-data-v1',
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: 'module',
        navigateFallback: 'index.html',
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    watch: {
      // Tauri/Rust build output contains locked Windows binaries; watching it crashes Vite.
      ignored: ['**/src-tauri/target/**', '**/src-tauri/gen/**'],
    },
  },
  preview: { host: '0.0.0.0', port: 3000, strictPort: true, allowedHosts: true },
  build: {
    target: 'es2022',
    rolldownOptions: {
      input: {
        main: resolve(fileURLToPath(new URL('.', import.meta.url)), 'index.html'),
        // A note with embeds rendered from Markdown.
        notes: resolve(fileURLToPath(new URL('.', import.meta.url)), 'notes.html'),
      },
    },
  },
});
