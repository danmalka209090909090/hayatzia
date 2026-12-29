/* שומר את התמונות והדמויות במכשיר. קוד המשחק תמיד נלקח מהרשת קודם, כדי שעדכונים יגיעו מיד */
const HEAVY = "yatzia-assets-1", CODE = "yatzia-code-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("yatzia-") && k !== HEAVY && k !== CODE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const keep = async (name, req, res) => { if (res.ok && res.status === 200) try { await (await caches.open(name)).put(req, res.clone()); } catch { /* אין מקום פנוי */ } return res; };
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || r.headers.has("range")) return;
  const lib = u.hostname === "cdn.jsdelivr.net", mine = u.origin === location.origin; if (!lib && !mine) return;
  if (lib || (u.pathname.includes("/assets/") && !u.pathname.endsWith(".tga"))) e.respondWith(caches.open(HEAVY).then(c => c.match(r)).then(hit => hit || fetch(r).then(res => keep(HEAVY, r, res))));
  else if (!u.pathname.endsWith(".tga")) { const plain = u.origin + u.pathname; e.respondWith(fetch(r).then(res => keep(CODE, plain, res)).catch(async () => (await (await caches.open(CODE)).match(plain)) || Response.error())); }
});
