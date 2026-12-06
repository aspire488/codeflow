// service-worker.js - CodeFlow PWA service worker
const CACHE_VERSION = 'codeflow-v13';

const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/assets/fonts/bricolage-grotesque-latin.woff2',
  '/assets/fonts/atkinson-hyperlegible-next-latin.woff2',
  '/src/core/theme.js',
  '/styles.css',
  '/css/home.css',
  '/css/learn.css',
  '/css/studio.css',
  '/css/dsa.css',
  '/data/topicsDB.js',
  '/data/quizDB.js',
  '/data/outputPredictionDB.js',
  '/data/knowledgeBase.js',
  '/data/logicQuestDB.js',
  '/data/dsa/registry.js',
  '/data/dsa/code.generated.js',
  '/data/dsa/m01-foundations.js',
  '/data/dsa/m02-arrays.js',
  '/data/dsa/m03-linked-lists.js',
  '/data/dsa/m04-stacks.js',
  '/data/dsa/m05-queues.js',
  '/data/dsa/m06-trees.js',
  '/data/dsa/m07-graphs.js',
  '/data/dsa/m08-searching.js',
  '/data/dsa/m09-sorting.js',
  '/data/dsa/m10-hashing.js',
  '/data/dsa/m11-design.js',
  '/data/dsa/practice.js',
  '/src/core/syntaxHighlighter.js',
  '/src/engines/visualizationEngine.js',
  '/src/engines/outputPredictionEngine.js',
  '/src/engines/logicAnalyzerEngine.js',
  '/src/engines/logicQuestEngine.js',
  '/src/engines/adaptivePracticeEngine.js',
  '/src/engines/quizEngine.js',
  '/src/dsa/core.js',
  '/src/dsa/arrays.js',
  '/src/dsa/lists.js',
  '/src/dsa/linear.js',
  '/src/dsa/trees.js',
  '/src/dsa/graphs.js',
  '/src/dsa/sorting.js',
  '/src/dsa/hashing.js',
  '/src/dsa/design.js',
  '/src/ui/dashboardRenderer.js',
  '/src/ui/dsaLesson.js',
  '/src/ui/lessonRenderer.js',
  '/src/ui/quizRenderer.js',
  '/src/ui/chatbotRenderer.js',
  '/src/ui/logicRenderer.js',
  '/src/ui/dsaViews.js',
  '/src/ui/dsaLabRenderer.js',
  '/src/core/router.js',
  '/src/core/app.js',
  '/assets/fonts/Inter-OFL.txt',
  '/assets/fonts/jetbrains-mono-latin.woff2',
  '/assets/fonts/Material-Symbols-Apache-2.0.txt',
  '/assets/fonts/material-symbols-outlined.woff2',
  '/assets/fonts/README.md',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    // Cache each asset independently: one missing file must not abort install.
    await Promise.all(PRECACHE.map(async (asset) => {
      try {
        await cache.add(new Request(asset, { cache: 'reload' }));
      } catch (error) {
        console.warn('[sw] Skipped precache for', asset, error);
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name !== CACHE_VERSION).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (!url.protocol.startsWith('http')) return;
  if (url.origin !== self.location.origin) return;

  // Navigations: network first so a new deploy is picked up, offline fallback to the shell.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put('/index.html', fresh.clone());
        }
        return fresh;
      } catch (error) {
        const cached = await caches.match('/index.html');
        return cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      }
    })());
    return;
  }

  // Code and styles: network first, so new HTML never runs against old scripts.
  // A cached copy is only used when the network is unavailable.
  if (/\.(js|css|json)$/.test(url.pathname)) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, fresh.clone());
        }
        return fresh;
      } catch (error) {
        return (await caches.match(request)) || new Response('Offline', { status: 503 });
      }
    })());
    return;
  }

  // Fonts and icons: stale-while-revalidate.
  event.respondWith((async () => {
    const cached = await caches.match(request);
    const network = fetch(request).then((response) => {
      if (response && response.ok) {
        caches.open(CACHE_VERSION).then((cache) => cache.put(request, response.clone()));
      }
      return response;
    }).catch(() => null);

    return cached || (await network) || new Response('Offline', { status: 503 });
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
