/* שרת בדיקה: מגיש את המשחק, נכנס לבד לכל מסך במכשיר שפתח אותו, וכותב מה עבד.
   node tests/devices.mjs <שם> <פקודת צילום עם {}> */
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process";
const [, , name = "local", shotCommand = ""] = process.argv, ROOT = process.cwd(), OUT = path.join(ROOT, "out"), PORT = 8899; fs.mkdirSync(OUT, { recursive: true });
const PAGES = ["clothes.html", "tifo.html", "bar.html?site=bar", "bar.html?site=garage", "march.html", "match.html"], TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" }, results = [];
const probe = page => `<script>(() => { const er = []; addEventListener("error", e => er.push(e.message || "resource " + (e.target.src || e.target.href)), true); addEventListener("unhandledrejection", e => er.push("promise " + (e.reason?.stack || e.reason))); const ce = console.error; console.error = (...a) => { er.push(a.map(x => x?.stack || x).join(" ").slice(0, 900)); ce(...a); };
  localStorage.setItem("yatzia.hero", JSON.stringify({ name: "בדיקה", team: "הפועל באר שבע", clothes: {}, role: "מגפון", bar: { leaked: false } }));
  const wait = ms => new Promise(r => setTimeout(r, ms)), t0 = Date.now(), post = (u, b) => fetch(u, { method: "POST", body: JSON.stringify(b) });
  addEventListener("load", async () => { const $ = id => document.getElementById(id), go = $("enter"); let up = false;
    while (Date.now() - t0 < 200000) { await wait(400); if (go ? !go.disabled : document.querySelector("#options button, #tools button")) { up = true; break; } if (er.length && Date.now() - t0 > 60000) break; } const loaded = Date.now() - t0; if (up && go) go.click(); await wait(go ? 7000 : 5000);
    let n = 0, on = true, s = performance.now(); const tick = () => { n++; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); await wait(4000); on = false; const fps = n / (performance.now() - s) * 1000; let gl = ""; try { const g = renderer.getContext(), x = g.getExtension("WEBGL_debug_renderer_info"); gl = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); } catch {}
    let q = null, tex = null; try { q = quality; tex = renderer.info.memory.textures; } catch {} await post("/shot", { page: ${JSON.stringify(page)} });
    const r = await (await post("/done", { page: ${JSON.stringify(page)}, up, loaded, fps: +fps.toFixed(1), quality: q, textures: tex, gl, device: [DEVICE.kind, DEVICE.level, DEVICE.touch], view: [innerWidth, innerHeight, devicePixelRatio], pad: PAD.shown, errors: er })).json(); if (r.next) location.href = r.next; else document.body.innerHTML = "done"; }); })();</script>`;
let at = 0; http.createServer((q, s) => {
  const u = new URL(q.url, "http://x");
  if (q.method === "POST") { let b = ""; q.on("data", d => b += d); q.on("end", () => { const d = JSON.parse(b), file = path.join(OUT, `${name}-${at}-${d.page.replace(/\W+/g, "-")}.png`); if (u.pathname === "/shot") { try { if (shotCommand) execSync(shotCommand.replace("{}", file), { timeout: 60000 }); } catch (e) { console.log("no shot", e.message.slice(0, 200)); } s.end("{}"); return; }
    results.push(d); console.log(JSON.stringify(d)); fs.writeFileSync(path.join(OUT, name + ".json"), JSON.stringify(results, null, 1)); at++; s.end(JSON.stringify({ next: at < PAGES.length ? "/" + PAGES[at] : null })); if (at >= PAGES.length) setTimeout(() => process.exit(results.every(r => r.up && !r.errors.length) ? 0 : 1), 1500); }); return; }
  if (u.pathname === "/") { s.writeHead(302, { location: "/" + PAGES[at] }); return s.end(); }
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } let data = fs.readFileSync(f); const ext = path.extname(f);
  if (ext === ".html") data = data.toString().replace("<head>", "<head>" + probe(PAGES[at])); s.writeHead(200, { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "no-store" }); s.end(data);
}).listen(PORT, () => console.log("ready", PORT));
setTimeout(() => { console.log("TIMEOUT at", PAGES[at]); try { if (shotCommand) execSync(shotCommand.replace("{}", path.join(OUT, name + "-timeout.png"))); } catch {} process.exit(2); }, 20 * 60000);
