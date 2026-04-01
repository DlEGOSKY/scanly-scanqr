// sw.js
// Service Worker de SCANLY — estrategia Cache-First con Network Fallback.
// La app funciona completamente offline después de la primera carga.
// Incrementar CACHE_VERSION al desplegar cambios obliga a los clientes
// a limpiar la caché vieja y descargar los assets actualizados.

const CACHE_VERSION = 'scanly-v1';

// Assets críticos que se cachean en la instalación.
// Si alguno falla, la instalación falla completa — sin assets parciales.
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/css/tokens.css',
  '/css/base.css',
  '/css/layout.css',
  '/css/components.css',
  '/css/animations.css',
  '/js/main.js',
  '/js/state.js',
  '/js/router.js',
  '/js/modules/scanner.js',
  '/js/modules/generator.js',
  '/js/modules/history.js',
  '/js/modules/skins.js',
  '/js/modules/share.js',
  '/js/modules/detector.js',
  '/js/ui/viewfinder.js',
  '/js/ui/result-sheet.js',
  '/js/ui/skin-sheet.js',
  '/js/ui/toast.js',
  '/js/ui/icons.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// CDN assets: se cachean en el primer acceso (no en instalación).
// Si no hay red y no están en caché, el SW los omite silenciosamente —
// jsQR y qrcode.js son esenciales, pero las fuentes de Google Fonts
// tienen fallbacks en el sistema.
const CDN_CACHE = 'scanly-cdn-v1';

// ─── INSTALACIÓN ─────────────────────────────────────────────────
// Se ejecuta una vez al registrar el SW por primera vez,
// o cuando CACHE_VERSION cambia.

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()) // Activar inmediatamente sin esperar
  );
});

// ─── ACTIVACIÓN ──────────────────────────────────────────────────
// Limpiamos cachés viejas cuando se activa una nueva versión del SW.
// clients.claim() toma control de las tabs abiertas sin recargar.

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_VERSION && name !== CDN_CACHE)
            .map((name) => caches.delete(name))
        );
      })
      .then(() => self.clients.claim())
  );
});

// ─── INTERCEPCIÓN DE FETCH ────────────────────────────────────────
// Estrategia según el origen de la request:
//   Assets propios   → Cache First (offline garantizado)
//   CDN externo      → Network First con fallback a caché
//   API / stream     → Siempre red (cámara, etc.)

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // No interceptar requests que no sean GET
  if (request.method !== 'GET') return;

  // No interceptar el stream de la cámara ni otros blobs
  if (url.protocol === 'blob:' || url.protocol === 'data:') return;

  // Assets del CDN (Google Fonts, jsQR, qrcode.js)
  if (url.hostname !== self.location.hostname) {
    event.respondWith(networkFirstCDN(request));
    return;
  }

  // Assets propios — Cache First
  event.respondWith(cacheFirst(request));
});

// Cache First: sirve desde caché, va a red solo si no está cacheado.
// Ideal para assets que no cambian entre versiones.
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    // Solo cacheamos responses válidas
    if (response.ok) {
      const cache = await caches.open(CACHE_VERSION);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Si no hay red y no hay caché, devolvemos la página principal
    // como fallback (el router manejará el estado)
    const fallback = await caches.match('/index.html');
    return fallback || new Response('Sin conexión', { status: 503 });
  }
}

// Network First para CDN: intenta red, cae a caché si falla.
// Los assets del CDN no forman parte del CACHE_VERSION principal
// para no contaminar la limpieza de caché con activos externos.
async function networkFirstCDN(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CDN_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request, { cacheName: CDN_CACHE });
    return cached || new Response('', { status: 503 });
  }
}
