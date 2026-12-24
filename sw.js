// Service worker: guarda a "casca" da app para abrir depressa, instalar e abrir sem internet.
// Quando publicar uma versão nova, aumente o número em VERSAO.
const VERSAO = "v10";
const CASCA = ["./", "index.html", "app.js", "manifest.json", "imgs.js", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;                       // pedidos à API (POST) nunca são guardados
  const u = new URL(r.url);
  if (u.hostname === "cdnjs.cloudflare.com") {          // biblioteca do QR: guardada para funcionar offline
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(x => x.put(r, c)); return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // rede primeiro (para receber actualizações); se falhar, usa a cópia guardada
  e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(x => x.put(r, c)); return res; }).catch(() => caches.match(r).then(m => m || caches.match("index.html"))));
});
