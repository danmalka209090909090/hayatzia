/* הקולות של האנשים. כל משפט הוקלט מראש, וכל דמות בקול שלה.
   משפט עם מספר או שם שמשתנה: שומעים רק את החלק הקבוע. משפט שלא הוקלט: המלמול הרגיל. */
"use strict";
const VOICE = (() => {
  const DIR = "assets/voice/1/", NAMES_ = { "ניר": "nir", "אבי": "avi", "עומר": "omer", "דודו": "dudu", "רועי": "roi", "מוטי הברמן": "moti", "מוטי": "moti", "הזר": "stranger" }, KNOWN = ["sasson", "nir", "avi", "omer", "moti", "dudu", "roi", "stranger", "cop", "me"];
  let list = null, run = 0, bus = null, ear = null, bits = null, now_ = [], quiet = null; const files = new Map();
  const real = new Set(), read_ = f => fetch(f).then(r => (r.ok ? r.text() : "")).catch(() => "").then(t => t.split("\n").filter(Boolean));   // real: הקלטות של אנשים אמיתיים, וגם "!" ושם של כל דמות שיש לה כזה
  Promise.all([read_("voice-list.txt"), read_("voice-real.txt")]).then(([a, b]) => { b.forEach(k => real.add(k)); list = new Set([...a, ...b]); });
  const key = (v, t) => { let a = 0x811c9dc5, b = 5381; const s = v + "|" + t; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; } return a.toString(36) + b.toString(36); };
  const sum = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
  function whose(who) { const n = who.name || ""; if (/שוטר|משטרה/.test(n)) return ["cop"]; if (/^ששון/.test(n)) return ["sasson"]; if (NAMES_[n]) return [NAMES_[n]]; if (KNOWN.includes(who.id)) return [who.id]; const i = sum(n) % 3; return [0, 1, 2].map(k => "g" + ((i + k) % 3 + 1)); }
  const can = (v, t) => { const k = key(v, t); return list.has(k) && (real.has(k) || !real.has("!" + v)) && k; };   // לדמות עם קול אמיתי לא מערבבים קול של מחשב
  const plain = t => t.replace(/\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
  function find(voices, text) {                          // רשימת הקבצים של המשפט, או null
    if (!list?.size) return null; const name = typeof NAME !== "undefined" && NAME, tries = [plain(text)]; if (name && text.includes(name)) tries.unshift(plain(text.split(name).join("אחי")));
    for (const v of voices) for (const t of tries) { const k = can(v, t); if (k) return [k]; }
    for (const v of voices) for (const t of tries) { const l = (t.match(/[^.!?…]+[.!?…]*/g) || []).map(x => can(v, x.trim().replace(/^[\s,.]+/, ""))).filter(Boolean); if (l.length) return l; } return null;
  }
  const load = k => { if (!files.has(k)) { if (files.size > 60) files.delete(files.keys().next().value); files.set(k, fetch(`${real.has(k) ? "assets/voice/r/" : DIR}${k}.mp3`).then(r => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => audio.decodeAudioData(b, ok, no))).catch(() => { files.delete(k); return null; })); } return files.get(k); };
  function hush(on) { clearTimeout(quiet); if (on) { ducked = true; setVolume(); } else quiet = setTimeout(() => { ducked = false; setVolume(); }, 350); }
  function stop() { run++; for (const s of now_) try { s.stop(); } catch { /* נגמר */ } now_ = []; if (ducked) hush(false); }
  /* null: אין הקלטה. אחרת: length כמה שניות (0 אם לא ירד), over כשנגמר */
  function say(who, text) {
    stop(); const got = audio && find(whose(who), text); if (!got) return null; const id = run; let tell, end; const length = new Promise(r => { tell = r; }), over = new Promise(r => { end = r; });
    Promise.all(got.map(load)).then(all => {
      const list_ = all.filter(Boolean); if (id !== run || !list_.length) { tell(0); return end(); }
      if (!bus) { bus = audio.createGain(); ear = audio.createAnalyser(); ear.fftSize = 512; bits = new Uint8Array(512); bus.connect(ear); ear.connect(audio.destination); } bus.gain.value = muted ? 0 : 1; hush(true);
      const far = who.root && me && who !== me ? Math.hypot(who.x - me.x, who.z - me.z) : 0, g = audio.createGain(); g.gain.value = Math.max(0.5, 1.15 / (1 + Math.max(0, far - 2) / 9)); let out = g;
      if (audio.createStereoPanner && far > 0.5) { const p = audio.createStereoPanner(), side = camera.worldToLocal(new THREE.Vector3(who.x, 1.6, who.z)); p.pan.value = Math.max(-0.6, Math.min(0.6, side.x / Math.max(2, Math.hypot(side.x, side.z)))); g.connect(p); out = p; } out.connect(bus);
      let at = audio.currentTime + 0.03; const from = at; now_ = list_.map(b => { const s = audio.createBufferSource(); s.buffer = b; s.connect(g); s.start(at); at += b.duration + 0.12; return s; });
      now_[now_.length - 1].onended = () => { if (id === run) { now_ = []; hush(false); } end(); }; tell(at - from);
    }); return { length, over };
  }
  function warm(who, texts) { if (audio) for (const t of texts) if (typeof t === "string") for (const k of find(whose(who), t) || []) load(k); }
  function mouth() { if (!now_.length || !ear) return null; ear.getByteTimeDomainData(bits); let m = 0; for (let i = 0; i < 512; i += 4) m = Math.max(m, Math.abs(bits[i] - 128)); return Math.min(1, m / 60); }
  return { say, stop, warm, mouth, find, whose, get ready() { return !!list; }, sound() { if (bus) bus.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, 0.05); } };
})();
