// Service Worker de Pasaporte Mágico (v4)
// Estrategias (rúbrica 2.2):
//  - Cache First:               archivos con hash (/assets/*.js|css|jpg…): nunca cambian de contenido.
//  - Stale-While-Revalidate:    íconos, manifest e imágenes sin hash: responde rápido y se actualiza en segundo plano.
//  - Network First:             navegación (index.html) y mosaicos del mapa, con respaldo en caché sin conexión.
//  - La API (otro origen) NO se intercepta: los datos del usuario van a la red / IndexedDB.
// Ciclo de vida: install (precarga el App Shell completo) → activate (borra cachés viejas) → update (la página avisa con
// SKIP_WAITING; si no, la versión nueva se activa al cerrar todas las pestañas).
const VERSION = 'v4';
const SHELL = `shell-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const TILES = `tiles-${VERSION}`;
const MAX_TILES = 150;
const PRECACHE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

// Precarga el App Shell COMPLETO: además de index.html, los JS/CSS con hash que éste referencia.
// Así la app abre sin conexión incluso si el usuario nunca llegó a navegar por todas las pantallas.
async function precargar() {
  const cache = await caches.open(SHELL);
  await cache.addAll(PRECACHE);
  try {
    const html = await (await cache.match('./index.html')).text();
    const rutas = [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map((m) => new URL(m[1], self.registration.scope).href);
    await Promise.all(rutas.map((u) => cache.add(u).catch(() => {})));
  } catch { /* en desarrollo no hay /assets/: se ignora */ }
}

self.addEventListener('install', (e) => {
  e.waitUntil(precargar().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => ![SHELL, RUNTIME, TILES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

// IMPORTANTE: res.clone() se hace de forma SÍNCRONA, antes de devolver la respuesta al navegador.
// (La versión anterior clonaba dentro de un .then: para entonces el cuerpo ya se había consumido, clone() fallaba en silencio
// y la caché de ejecución se quedaba siempre vacía → sin conexión la app salía en blanco.)
const guardar = (cacheNombre, req, res, estatico = false) => {
  const tipo = res.headers.get('content-type') || '';
  const mosaico = cacheNombre === TILES && res.type === 'opaque'; // los mosaicos del mapa llegan como respuesta opaca
  const valida = mosaico || (res.status === 200 && (res.type === 'basic' || res.type === 'cors') && !(estatico && tipo.includes('text/html')));
  if (valida) {
    const copia = res.clone();
    caches.open(cacheNombre).then((c) => c.put(req, copia)).catch(() => {});
  }
  return res;
};

const redPrimero = (req, cacheNombre, respaldo) =>
  fetch(req)
    .then((r) => guardar(cacheNombre, req, r))
    .catch(async () => (await caches.match(req)) || (respaldo && (await caches.match(respaldo))) || Response.error());

const cachePrimero = async (req) => {
  const guardado = await caches.match(req);
  if (guardado) return guardado;
  return fetch(req).then((r) => guardar(RUNTIME, req, r, true));
};

const revalidar = async (req) => {
  const guardado = await caches.match(req);
  const red = fetch(req).then((r) => guardar(RUNTIME, req, r, true)).catch(() => null);
  return guardado || (await red) || Response.error();
};

// Mantiene pocos mosaicos de mapa para no llenar el almacenamiento del teléfono
const limitarTiles = async () => {
  const c = await caches.open(TILES);
  const ks = await c.keys();
  await Promise.all(ks.slice(0, Math.max(0, ks.length - MAX_TILES)).map((k) => c.delete(k)));
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return; // no tocar descargas parciales (video/audio)
  const url = new URL(req.url);
  if (req.mode === 'navigate') return e.respondWith(redPrimero(req, SHELL, './index.html'));
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    e.waitUntil(limitarTiles());
    return e.respondWith(redPrimero(req, TILES));
  }
  if (url.origin !== location.origin) return;
  // Archivos con hash en el nombre (-AbC123xy.ext): inmutables → Cache First. El resto → Stale-While-Revalidate.
  if (/-[\w-]{8}\.(js|css|jpg|jpeg|png|webp|woff2?)$/.test(url.pathname)) return e.respondWith(cachePrimero(req));
  e.respondWith(revalidar(req));
});
