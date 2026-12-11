// Rede primeiro; cópia em cache para rezar sem internet.
const CACHE = "terco-v1";
const BASE = ["./", "index.html", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Dados da Homilia: sempre da rede; sem internet, a página calcula a cor sozinha.
  if (url.pathname.startsWith("/Homilia/")) return;
  const chave = url.origin === location.origin ? url.origin + url.pathname : req.url;
  e.respondWith(
    fetch(req)
      .then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(chave, c)); } return r; })
      .catch(() => caches.match(chave).then(r => r || caches.match("index.html")))
  );
});
