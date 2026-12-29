/* הקהל שר את המילים. כל שורה כתובה גם כהברות, ומקהלה של גברים הוגה אותן על הקצב.
   הקול נבנה כאן במחשב, בלי הקלטה של אף אחד. הקלטות של השחקן נשמרות רק בדפדפן שלו */
"use strict";
/* רץ ברקע, כדי שהמשחק לא ייתקע. מחזיר שני ערוצים, שמאל וימין */
function choir({ words, tune, beat, singers, seed, rate, solo }) {
  let s = seed | 0; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const V = { a: [780, 1250, 2550], e: [520, 1800, 2520], i: [310, 2200, 2950], o: [500, 880, 2500], u: [340, 800, 2350] };
  /* לכל עיצור: משך, תהודות, עוצמת קול, עוצמת רעש, גובה הרעש ורוחבו */
  const C = { m: [0.075, [280, 1000, 2200], 0.4], n: [0.07, [290, 1500, 2500], 0.4], l: [0.06, [370, 1200, 2700], 0.55], r: [0.065, [480, 1150, 2250], 0.45, 0.05, 1300, 500], y: [0.06, [300, 2200, 2950], 0.6], v: [0.06, [320, 1100, 2300], 0.35, 0.05, 3500, 2500], z: [0.075, [300, 1600, 2500], 0.3, 0.22, 5600, 1600], b: [0.055, [250, 900, 2200], 0.12, 0, 0, 0, [0.3, 900, 700]], d: [0.05, [260, 1700, 2600], 0.12, 0, 0, 0, [0.35, 3800, 1500]], g: [0.055, [260, 1900, 2400], 0.12, 0, 0, 0, [0.35, 1900, 700]],
    p: [0.07, null, 0, 0, 0, 0, [0.5, 1000, 900]], t: [0.07, null, 0, 0, 0, 0, [0.7, 4300, 1800]], k: [0.075, null, 0, 0, 0, 0, [0.7, 1900, 800]], s: [0.1, null, 0, 0.5, 6200, 1700], S: [0.11, null, 0, 0.75, 2900, 1100], T: [0.11, null, 0, 0.5, 6000, 1700], x: [0.095, null, 0, 0.6, 1500, 700], f: [0.085, null, 0, 0.22, 4800, 3500], h: [0.05, null, 0.15, 0.2, 1300, 1400] };
  const syl = words.split(" ").map(w => { const loud = w !== w.toLowerCase(), l = [...w.toLowerCase().replace(/sh/g, "S").replace(/ts/g, "T")], a = l.findIndex(c => V[c]); let b = a; while (V[l[b + 1]]) b++; return { on: l.slice(0, a), v: l.slice(a, b + 1), off: l.slice(b + 1), loud }; });
  /* מחלקים 16 חצאי פעימות: הברה מודגשת ארוכה, האחרונה הכי ארוכה */
  const n = syl.length, len = syl.map(() => 2); let left = 15 - 2 * n; const short = [...syl.keys()].filter(i => i < n - 1).sort((a, b) => syl[a].loud - syl[b].loud || a - b); for (const i of short) { if (left >= 0) break; len[i] = 1; left++; }
  if (left > 0 && n < 7) for (let i = 0; i < n - 1 && left > 1; i++) if (syl[i].loud) { len[i]++; left--; }
  let at = 0; syl.forEach((x, i) => { x.at = at * beat / 2; at += len[i]; }); const end = Math.min(16, at + 1) * beat / 2, total = Math.ceil((8 * beat + 0.35) * rate), L = new Float32Array(total), R = new Float32Array(total);
  const over = Math.max(1, (at * beat / 2) / (8 * beat - 0.1)); if (over > 1) syl.forEach(x => { x.at /= over; });
  for (let v = 0; v < singers; v++) {
    const size = 0.92 + rnd() * 0.17, late = solo ? 0.09 : 0.07 + rnd() * 0.13, off = (rnd() - 0.5) * (solo ? 0.2 : 1.1), force = solo ? 1 : 0.45 + rnd() * 0.55, sub = rnd() * 0.35 * force, wob = 4.6 + rnd() * 1.6, deep = v % 5 === 4 ? 0.5 : 1, vol = 0.6 + rnd() * 0.6, pan = rnd(), rough = 0.08 + rnd() * 0.24 * force, seg = [];
    syl.forEach((x, i) => {
      const hz = 146.8 * 2 ** ((tune[Math.min(7, Math.floor(x.at / beat + 0.01))] + off + (rnd() - 0.5) * 0.35) / 12) * deep, k = x.loud ? 1 : 0.78, start = x.at + late + (rnd() - 0.5) * 0.03, next = i + 1 < n ? syl[i + 1].at + late : Math.min(end, 8 * beat - 0.12) + late; let t = start - x.on.reduce((a, c) => a + (C[c]?.[0] || 0.02), 0);
      const put = (c, t0) => { const q = C[c]; if (!q) return t0; const [d, F, av, an = 0, nf = 0, nb = 0, burst] = q; seg.push({ t: t0, F: F || null, av: av * k, an: an * k, nf, nb, hz }); if (burst) seg.push({ t: t0 + d - 0.022, F: F || null, av: av * k * 0.5, an: burst[0] * k, nf: burst[1], nb: burst[2], hz }); return t0 + d; };
      for (const c of x.on) t = put(c, t); const tail = x.off.reduce((a, c) => a + (C[c]?.[0] || 0), 0), nextOn = i + 1 < n ? syl[i + 1].on.reduce((a, c) => a + (C[c]?.[0] || 0.02), 0) : 0, stop = Math.max(start + 0.07, next - nextOn - tail - 0.015);
      x.v.forEach((c, j) => seg.push({ t: start + (stop - start) * j * 0.6, scoop: j ? 0 : x.loud ? 0.9 : 0.955, F: V[c], av: k * { a: 1, e: 1.15, i: 1.5, o: 1.1, u: 1.6 }[c], an: 0, nf: 0, nb: 0, hz })); t = stop; for (const c of x.off) t = put(c, t); if (i + 1 === n || t < next - nextOn - 0.02) seg.push({ t, F: null, av: 0, an: 0, nf: 0, nb: 0, hz });
    });
    seg.sort((a, b) => a.t - b.t); let odd = 0, g = -1, hold = 0, ph = rnd(), old = 0, f = [500, 1500, 2500, 3400], tf = [...f], av = 0, an = 0, hz = 140, tv = 0, tn = 0, th = 140, nf = 3000, nb = 1000, drift = 0; const y = new Float64Array(10), A = new Float64Array(5), B = new Float64Array(5), D = new Float64Array(5), BW = [95, 120, 180, 280], gl = vol * Math.cos(pan * Math.PI / 2), gr = vol * Math.sin(pan * Math.PI / 2);
    for (let i = 0; i < total; i++) {
      if (i % 24 === 0) {
        const now = i / rate; while (g + 1 < seg.length && seg[g + 1].t <= now) { const q = seg[++g]; if (q.F) for (let j = 0; j < 3; j++) tf[j] = q.F[j] * size * (j ? 1 + 0.03 * force : 1 + 0.17 * force); tv = q.av; tn = q.an; th = q.hz; if (q.scoop) hz = th * q.scoop; if (q.nf) { nf = q.nf; nb = q.nb; } }
        const kf = 1 - Math.exp(-24 / rate / 0.016); for (let j = 0; j < 3; j++) f[j] += (tf[j] - f[j]) * kf; f[3] = 3450 * size; hz += (th - hz) * (1 - Math.exp(-24 / rate / 0.045)); drift += (rnd() - 0.5) * (0.004 + 0.007 * force) - drift * 0.02;
        for (let j = 0; j < 5; j++) { const fr = j < 4 ? f[j] : Math.min(nf, rate * 0.46), bw = j < 4 ? BW[j] : nb, r = Math.exp(-Math.PI * bw / rate); D[j] = -r * r; B[j] = 2 * r * Math.cos(2 * Math.PI * fr / rate); A[j] = j < 4 ? 1 - B[j] - D[j] : (1 - r) * 1.6; }
      }
      av += (tv - av) * 0.006; an += (tn - an) * 0.012; ph += hz * (1 + drift + Math.sin(i / rate * 6.283 * wob) * 0.003) / rate; if (ph >= 1) { ph -= 1; odd = 1 - odd; }
      const up = 0.42 - 0.12 * force, shut = 0.08 - 0.045 * force, p = (ph < up ? 0.5 - 0.5 * Math.cos(Math.PI * ph / up) : ph < up + shut ? Math.cos(Math.PI / 2 * (ph - up) / shut) : 0) * (odd ? 1 - sub : 1), w = rnd() * 2 - 1; let x = ((p - old) * 6 + w * rough * 0.6 * (0.3 + p)) * av; old = p;
      for (let j = 0; j < 4; j++) { const o = A[j] * x + B[j] * y[j * 2] + D[j] * y[j * 2 + 1]; y[j * 2 + 1] = y[j * 2]; y[j * 2] = o; x = o; }
      const o = A[4] * w * an + B[4] * y[8] + D[4] * y[9]; y[9] = y[8]; y[8] = o; const out = (x - hold * 0.55) * 2.2 + o * 0.33; hold = x; L[i] += out * gl; R[i] += out * gr;
    }
  }
  let sum = 0; for (let i = 0; i < total; i++) sum += L[i] * L[i] + R[i] * R[i]; const k = 0.16 / Math.sqrt(sum / total / 2 || 1); for (let i = 0; i < total; i++) { L[i] = Math.tanh(L[i] * k * 1.7) / 1.15; R[i] = Math.tanh(R[i] * k * 1.7) / 1.15; } return [L, R];
}

const Sing = (() => {
  const RATE = 24000, CROWD_N = DEVICE.light ? 20 : 30, made = new Map(), jobs = new Map(); let worker = null, hall = null, id = 0, own = null;
  function room() {                                      // הד של אצטדיון
    if (hall) return hall; const n = audio.sampleRate * 1.7 | 0, b = audio.createBuffer(2, n, audio.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 5.5) * Math.min(1, i / 500); }
    const wet = audio.createConvolver(), g = audio.createGain(), low = audio.createBiquadFilter(); wet.buffer = b; low.type = "lowpass"; low.frequency.value = 3200; g.gain.value = 0.42; hall = audio.createGain(); hall.connect(master); hall.connect(wet).connect(low).connect(g).connect(master); return hall;
  }
  function work() { if (worker) return worker; const url = URL.createObjectURL(new Blob([choir.toString() + ";onmessage=e=>{const o=choir(e.data);postMessage({id:e.data.id,o},o.map(x=>x.buffer))}"], { type: "text/javascript" })); worker = new Worker(url); worker.onmessage = e => { jobs.get(e.data.id)?.(e.data.o); jobs.delete(e.data.id); }; return worker; }
  /* כמה הפה פתוח בכל רגע: לפי עוצמת השורה עצמה, 50 פעמים בשנייה */
  let now_ = null; const shape_ = x => { const n = Math.ceil(x.length / 480), e = new Float32Array(n); let top = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = i * 480; j < Math.min(x.length, i * 480 + 480); j++) s += Math.abs(x[j]); e[i] = s; top = Math.max(top, s); } return e.map(v => Math.min(1, v / top * 1.25)); };
  const mouth = () => { if (!audio || muted) return 0; if (own) return own.on ? 0.35 + 0.35 * Math.sin(audio.currentTime * 13) + 0.2 * Math.sin(audio.currentTime * 7.7) : 0; if (!now_) return 0; const e = now_.env[Math.floor((audio.currentTime - now_.t) * 50)]; return e > 0.12 ? e : 0; };
  function line(song, i, solo = false) {
    const key = song.name + i + (solo ? "solo" : ""); if (!made.has(key)) { const slot = { buf: null }; made.set(key, slot); const n = ++id; jobs.set(n, ([l, r]) => { slot.env = shape_(l); slot.buf = audio.createBuffer(2, l.length, RATE); slot.buf.copyToChannel(l, 0); slot.buf.copyToChannel(r, 1); slot.done?.(); }); work().postMessage({ id: n, words: song.say[i], tune: song.tune, beat: BEAT, singers: solo ? 1 : CROWD_N, solo, seed: n * 977, rate: RATE }); } return made.get(key);
  }
  const prepare = song => { if (audio && song?.say) { for (let i = 0; i < 4; i++) line(song, i); line(song, 0, true); } };
  const ready = song => Promise.all([0, 1, 2, 3].map(i => { const x = line(song, i); return x.buf || new Promise(ok => { x.done = ok; }); }));
  /* שר שורה אחת. מתחילים מעט לפני הפעימה, כי לעיצור הראשון לוקח זמן */
  let far = null, horn = null;
  function back() { if (far) return far; far = audio.createBiquadFilter(); far.type = "lowpass"; far.frequency.value = 1500; far.connect(room()); return far; }    // סוף היציע: עמום ומאחר
  function mega() {                                      // המגפון: צר, צורם וקצת שרוף
    if (horn) return horn; horn = audio.createBiquadFilter(); horn.type = "highpass"; horn.frequency.value = 520; const w = audio.createWaveShaper(), l = audio.createBiquadFilter(), g = audio.createGain(); w.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 5)); l.type = "peaking"; l.frequency.value = 1900; l.Q.value = 1.1; l.gain.value = 9; const top = audio.createBiquadFilter(); top.type = "lowpass"; top.frequency.value = 3600; g.gain.value = 0.2; horn.connect(w).connect(l).connect(top).connect(g).connect(room()); return horn;
  }
  let hands = null;
  /* מאות זוגות ידיים, אף פעם לא בדיוק ביחד */
  function clap(volume = 1, when = 0) {
    if (!audio || muted) return; if (!hands) { const r = audio.sampleRate, n = r * 0.42 | 0; hands = audio.createBuffer(2, n, r); for (let c = 0; c < 2; c++) { const d = hands.getChannelData(c); for (let k = 0; k < 90; k++) { const at = Math.max(0, 0.045 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.05) * r | 0, f = 850 + Math.random() * 1500, q = 0.004 + Math.random() * 0.007, g = (0.3 + Math.random()) * 0.075; let a = 0, b = 0; const w = 2 * Math.cos(6.283 * f / r) * 0.93, z = -0.865; for (let i = 0; i < r * 0.07 && at + i < n; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / r / q) + w * a + z * b; b = a; a = x; d[at + i] += x * g; } } } }
    const s = audio.createBufferSource(), g = audio.createGain(); s.buffer = hands; s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = volume; s.connect(g).connect(room()); s.start(audio.currentTime + when);
  }
  function play(buf, volume, when) { const q = [[1, 0, 1, 0], [0.988, 0.03, 0.62, 0], [1.011, 0.055, 0.62, 0], [0.98, 0.12, 0.95, 1], [1.016, 0.17, 0.8, 1]]; for (const [speed, wait_, g, deep] of q) { const s = audio.createBufferSource(), a = audio.createGain(); s.buffer = buf; s.playbackRate.value = speed; a.gain.value = Math.min(1.15, volume) * g * 0.56; s.connect(a).connect(deep ? back() : room()); s.start(when + wait_); } }
  function sing(song, i, volume = 1) {
    if (!audio || muted) return; if (song.own) return; const x = line(song, i % 4); prepare(song); if (x.buf) { const first = i === 0 && line(song, 0, true).buf; if (first) { const s = audio.createBufferSource(), a = audio.createGain(); s.buffer = first; a.gain.value = Math.min(1.1, volume); s.connect(a).connect(mega()); s.start(); } now_ = { t: audio.currentTime, env: x.env }; play(x.buf, volume * (first ? 0.4 : 1), audio.currentTime); } else voices(song.tune.map((v, k) => [v, k * BEAT, BEAT * 0.94]), volume);
  }

  /* ---------- הקלטות של השחקן ---------- */
  const db = () => new Promise((ok, no) => { const r = indexedDB.open("yatzia.songs", 1); r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const list = async t => { try { const d = await db(); return await new Promise((ok, no) => { const r = d.transaction("songs").objectStore("songs").getAll(); r.onsuccess = () => ok(r.result.filter(x => x.team === t)); r.onerror = () => no(r.error); }); } catch { return []; } };
  const change = async f => { const d = await db(); await new Promise((ok, no) => { const x = d.transaction("songs", "readwrite"); f(x.objectStore("songs")); x.oncomplete = ok; x.onerror = x.onabort = () => no(x.error); }); };
  const keep = x => change(s => s.put(x)), drop = id => change(s => s.delete(id));
  async function mine() {                                // הופך כל הקלטה לשיר ברשימה
    const out = []; for (const x of await list(team)) try { const buf = await audio.decodeAudioData(await x.blob.arrayBuffer()), beats = Math.max(8, Math.min(320, Math.ceil(buf.duration / BEAT / 8) * 8)); out.push({ name: x.name, own: true, buf, beats, lines: [x.name, x.name, x.name, x.name], tune: [0, 0, 0, 0, 0, 0, 0, 0] }); } catch { /* קובץ שהדפדפן לא מנגן */ } return out;
  }
  /* נקרא כל הזמן: מנגן את ההקלטה כשהשיר שלה תורו, ומשתיק כשהיציע משתתק */
  function tape(song, since, on, volume) {
    if (!audio) return; if (own && own.song !== song) { const o = own; own = null; o.g.gain.setTargetAtTime(0, audio.currentTime, 0.25); setTimeout(() => { try { o.s.stop(); } catch { /* כבר נגמר */ } }, 1500); }
    if (song?.own && !own && since >= 0 && since < song.beats - 1) { const s = audio.createBufferSource(), g = audio.createGain(); s.buffer = song.buf; g.gain.value = 0; s.connect(g).connect(room()); s.start(0, Math.min(since * BEAT, song.buf.duration - 0.1)); own = { song, s, g }; }
    if (own) own.on = on; if (own) own.g.gain.setTargetAtTime(on ? volume : 0.0001, audio.currentTime, 0.2);
  }
  return { sing, clap, mouth, prepare, ready, mine, tape, list, keep, drop, reset: () => { hall = far = horn = hands = null; own = null; now_ = null; } };
})();
