/* מתאים את המשחק למכשיר: אנדרואיד, אייפון, אייפד, ווינדוס ומק. נטען לפני כל השאר.
   בודק מה המכשיר, בוחר איכות, מוסיף ג'ויסטיק לאצבע, מעיר את הקול ומציע להתקין כאפליקציה.
   לבדיקה במחשב: ?device=iphone / android / weak / mac / windows */
"use strict";
const DEVICE = (() => {
  const box_ = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* הדפדפן חסם */ } } };
  let ask = null; try { ask = new URLSearchParams(location.search).get("device"); } catch { /* אין */ } if (ask) box_.set("yatzia.device", ask); ask = box_.get("yatzia.device");
  const ua = navigator.userAgent, fingers = navigator.maxTouchPoints || 0;
  const kind = { iphone: "ios", ipad: "ios", weak: "android" }[ask] || ask || (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && fingers > 1) ? "ios" : /Android/.test(ua) ? "android" : /Macintosh/.test(ua) ? "mac" : "windows");
  const phone = kind === "ios" || kind === "android", memory = navigator.deviceMemory || (phone ? 6 : 8), down = +box_.get("yatzia.down") || 0;
  /* מחשב שהדפדפן שלו עובד על כרטיס המסך החלש המובנה: אותו משחק, עם תמונות קטנות יותר */
  let card = box_.get("yatzia.card"); if (card === null && !phone) { card = ""; try { const gl = document.createElement("canvas").getContext("webgl"), i = gl?.getExtension("WEBGL_debug_renderer_info"); card = (i && gl.getParameter(i.UNMASKED_RENDERER_WEBGL)) || ""; gl?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* אין */ } box_.set("yatzia.card", card); }
  const slow = !phone && !ask && /Intel(?!.*Arc)|Radeon(\(TM\))? (Graphics|Vega)|Vega \d+ Graphics|SwiftShader|Basic Render|llvmpipe/i.test(card || "");
  const level = Math.max(0, (phone ? (ask === "weak" || memory <= 3 ? 0 : 1) : memory <= 4 || slow ? 1 : 2) - down);      // 2 מחשב, 1 טלפון, 0 מכשיר חלש
  const at = (...list) => list[level];
  return { kind, phone, slow, level, box: box_, touch: phone || (matchMedia("(pointer:coarse)").matches && fingers > 0), app: matchMedia("(display-mode:standalone), (display-mode:fullscreen)").matches || !!navigator.standalone, light: level < 2,
    skin: at(1024, 1024, 2048), layer: at(0.25, 0.5, 1), quality: at(0.055, 0.09, 0.26), lowest: at(0.03, 0.04, 0.1), full: at(0.1, 0.2, 1), shadow: at(1024, 1024, 2048), sharp: at(2, 4, 16), smoke: at(200, 380, 1000), thin: at(2.6, 1.8, 1), near: at(6, 8, 26), flags: at(0.4, 0.6, 1), fans: at(6, 8, 12), cell: at([64, 112], [96, 168], [128, 224]), loads: phone ? at(1, 2, 8) : 8 };
})();

/* ---------- ג'ויסטיק: f קדימה ואחורה, s לצדדים, מ־1- עד 1 ---------- */
const PAD = { f: 0, s: 0, on: false, el: null, shown: false, show(want) {
  want = want && DEVICE.touch; if (want === this.shown) return; this.shown = want; if (want && !this.el) this.make(); if (this.el) this.el.hidden = !want; if (!want) this.stop();
}, stop() { this.f = this.s = 0; this.on = false; this.id = null; if (this.el) this.el.firstChild.style.transform = ""; }, id: null, make() {
  const el = this.el = document.createElement("div"), R = 46; el.id = "pad"; el.append(document.createElement("i")); document.body.append(el);
  const move = e => { const r = el.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / R, y = (e.clientY - r.top - r.height / 2) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } el.firstChild.style.transform = `translate(${x * R}px, ${y * R}px)`; this.on = d > 0.2; this.f = !this.on ? 0 : y < -0.3 ? 1 : y > 0.6 ? -1 : 0; this.s = Math.abs(x) < 0.16 ? 0 : x; if (this.on && !this.f && !this.s) this.f = 1; };
  el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); this.id = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch { /* מגע מדומה */ } move(e); });
  el.addEventListener("pointermove", e => { e.stopPropagation(); if (e.pointerId === this.id) move(e); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(k, e => { e.stopPropagation(); if (e.pointerId === this.id) this.stop(); });
} };
addEventListener("blur", () => PAD.stop());

(() => {
  const root = document.documentElement; root.translate = false; root.dataset.device = DEVICE.kind; root.classList.toggle("touch", DEVICE.touch);
  /* מחשב עם מסך מגע: ברגע שנוגעים, הג'ויסטיק מופיע */
  addEventListener("pointerdown", e => { if (e.pointerType === "touch" && !DEVICE.touch) { DEVICE.touch = true; root.classList.add("touch"); } }, true);
  /* אצבע אחת מסתכלת. אצבע שנייה על המסך לא מקפיצה את המצלמה */
  let look_ = null; const onStage = e => e.pointerType === "touch" && e.target?.closest?.("#stage");
  addEventListener("pointerdown", e => { if (!onStage(e)) return; if (look_ === null) look_ = e.pointerId; else e.stopImmediatePropagation(); }, true);
  addEventListener("pointermove", e => { if (onStage(e) && e.pointerId !== look_) e.stopImmediatePropagation(); }, true);
  for (const k of ["pointerup", "pointercancel"]) addEventListener(k, e => { if (e.pointerId === look_) look_ = null; else if (onStage(e)) e.stopImmediatePropagation(); }, true);
  /* במק, מקש Command בולע את העזיבה של מקשים אחרים, והדמות הייתה ממשיכה ללכת לבד */
  addEventListener("keyup", e => { if (e.key === "Meta") dispatchEvent(new Event("blur")); });
  addEventListener("contextmenu", e => { if (DEVICE.touch && e.target?.closest?.("#stage, #pad, button")) e.preventDefault(); });
  for (const k of ["gesturestart", "dblclick"]) document.addEventListener(k, e => { if (DEVICE.phone) e.preventDefault(); }, { passive: false });
  /* אייפון מדווח על הגודל החדש רק קצת אחרי שמסובבים אותו */
  addEventListener("orientationchange", () => { for (const t of [120, 400, 900]) setTimeout(() => dispatchEvent(new Event("resize")), t); });

  /* הקול: אייפון עוצר אותו אחרי שיחה או מעבר בין אפליקציות */
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* רק באייפון חדש */ }
  const wake = () => { try { if (typeof audio !== "undefined" && audio && audio.state !== "running" && audio.state !== "closed") audio.resume(); } catch { /* אין קול בדף הזה */ } };
  addEventListener("pointerup", wake, true); addEventListener("keydown", wake, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { try { if (DEVICE.phone && typeof audio !== "undefined") audio?.suspend(); } catch { /* אין */ } } else { wake(); stayOn(); } });
  /* המסך לא נכבה באמצע משחק */
  let lock = null; async function stayOn() { if (!DEVICE.phone || document.hidden || (lock && !lock.released)) return; try { lock = await navigator.wakeLock?.request("screen"); } catch { /* סוללה חלשה */ } } addEventListener("pointerup", stayOn);

  /* נגמר הזיכרון: טוענים שוב, קל יותר. הסיפור שמור */
  const busy = "yatzia.busy", heavy = () => !!document.getElementById("stage"); let leaving = false;
  const lighter = () => DEVICE.box.set("yatzia.down", Math.min(2, (+DEVICE.box.get("yatzia.down") || 0) + 1));
  if (DEVICE.phone && DEVICE.box.get(busy) === location.pathname) lighter();                                     // הדף הקודם נסגר לבד באמצע
  document.addEventListener("DOMContentLoaded", () => { if (DEVICE.phone && heavy()) DEVICE.box.set(busy, location.pathname); });
  addEventListener("pagehide", () => { leaving = true; DEVICE.box.set(busy, null); try { if (DEVICE.phone && typeof renderer !== "undefined") { renderer.setAnimationLoop(null); renderer.forceContextLoss(); } } catch { /* דף בלי ציור */ } });
  document.addEventListener("visibilitychange", () => { if (DEVICE.phone && heavy() && !leaving) DEVICE.box.set(busy, document.hidden ? null : location.pathname); });   // ברקע מותר לטלפון לסגור
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
  document.addEventListener("webglcontextlost", e => {
    e.preventDefault(); if (leaving) return; const again = (+DEVICE.box.get("yatzia.lost") || 0) + 1; DEVICE.box.set("yatzia.lost", again); lighter();
    const d = document.createElement("div"); d.id = "lost"; d.textContent = again < 4 ? "רגע, מסדרים את התמונה…" : "למכשיר נגמר הזיכרון. סגור אפליקציות אחרות ונסה שוב."; document.body.append(d); if (again < 4) setTimeout(() => location.reload(), 900);
  }, true);

  /* התקנה כאפליקציה */
  let offer = null; const line = document.createElement("p"); line.id = "install"; line.hidden = true;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; tellInstall(); }); addEventListener("appinstalled", () => { offer = null; line.hidden = true; });
  function tellInstall() {
    if (DEVICE.app) return; const safari = /Safari/.test(ua_) && !/Chrome|CriOS|FxiOS|Edg/.test(ua_);
    if (offer) { const b = document.createElement("button"); b.type = "button"; b.textContent = "להתקין כאפליקציה"; b.onclick = async () => { const o = offer; offer = null; line.hidden = true; await o.prompt(); }; line.replaceChildren(b); }
    else if (DEVICE.kind === "ios") line.textContent = "להתקנה באייפון: כפתור השיתוף, ואז \"הוספה למסך הבית\". כדאי לעשות את זה לפני שמתחילים, כי האפליקציה שומרת משחק נפרד.";
    else if (DEVICE.kind === "mac" && safari) line.textContent = "להתקנה במק: בתפריט \"קובץ\", ואז \"הוסף ל־Dock\".";
    else return; line.hidden = false;
  }
  const ua_ = navigator.userAgent;
  document.addEventListener("DOMContentLoaded", () => {
    if (DEVICE.touch) for (const el of document.querySelectorAll("[data-touch]")) el.innerHTML = el.dataset.touch;
    const place = document.querySelector("[data-install]"); if (place && top === self) { place.append(line); tellInstall(); }
  });
  /* אחרי הטעינה הראשונה הכול נשמר במכשיר, והפעם הבאה מהירה */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || new URLSearchParams(location.search).has("sw")) && top === self) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
})();
