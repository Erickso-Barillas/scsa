const CACHE_NAME = 'scsa-v4-cache';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './Icono/favicon-32x32.png',
  './Icono/android-icon-192x192.png',
  './Icono/ms-icon-310x310.png',
  './Icono/apple-icon-180x180.png',
  './Fotos/Camiones%20de%20suministros/s1.png',
  './Fotos/Camiones%20de%20suministros/s2.png',
  './Fotos/Camiones%20de%20suministros/s3.png',
  './Fotos/Camiones%20de%20suministros/s4.png',
  './Fotos/Camiones%20de%20suministros/s5.png',
  './Fotos/Camiones%20de%20suministros/s6.png',
  './Fotos/Tipo%20panel/pa1.png',
  './Fotos/Tipo%20panel/pa2.png',
  './Fotos/Tipo%20panel/pa3.png',
  './Fotos/Tipo%20panel/pa4.png',
  './Fotos/Tipo%20panel/pa5.png',
  './Fotos/Pick%20up/p1.png',
  './Fotos/Pick%20up/p2.png',
  './Fotos/Pick%20up/p3.png',
  './Fotos/Pick%20up/p4.png',
  './Fotos/Pick%20up/p5.png',
  './Fotos/Pick%20up/p6.png',
  './Fotos/Pick%20up/p7.png',
  './Fotos/Tracto%20remolque/t1.png',
  './Fotos/Tracto%20remolque/t2.png',
  './Fotos/Tracto%20remolque/t3.png',
  './Fotos/Tracto%20remolque/t4.png',
  './Fotos/Tracto%20remolque/t5.png',
  './Fotos/Tracto%20remolque/t6.png'
];

// Instalación tolerante a fallos individuales
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Descargando recursos esenciales para el puesto de control...');
        // Usamos Promise.all con catch individual para que si falta una foto, el SW se instale igual
        return Promise.all(
          ASSETS_TO_CACHE.map(url => {
            return cache.add(url).catch(err => console.warn('No se pudo cachear el archivo individual:', url, err));
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

// Activación: Limpieza inmediata
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

// Intercepción inteligente (Estrategia: Caché Primero para velocidad offline)
self.addEventListener('fetch', event => {
  // Manejo exclusivo de recursos locales o fuentes conocidas
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        // Retorno inmediato desde la tablet
        return cachedResponse;
      }

      // Si no está cacheado (como la fuente de Google), intenta ir a la red
      return fetch(event.request).catch(() => {
        // SI NO HAY RED y es la carga inicial de la página, forzamos el index.html de la memoria local
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});