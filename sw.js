// Controle de Portas — busca sempre a versão nova quando tem internet;
// sem internet, abre a última versão guardada.
const PREFIXO = 'portas-app-';
const CACHE = PREFIXO + 'v20';
const ARQUIVOS = ['./', './index.html', './manifest.json', './logo192.png', './logo512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
});

// Apaga só as versões antigas DESTE app: os outros apps dividem o mesmo endereço.
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && (r.ok || r.type === 'opaque')) {
          const copia = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })
        .then(r => r || (e.request.mode === 'navigate' ? c.match('./index.html') : Response.error()))))
  );
});
