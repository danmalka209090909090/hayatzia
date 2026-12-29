/* המנוע המשותף לכל המקומות: מסך, חומרים מצולמים, רהיטים, הצללה, איחוד גופים וקול.
   כל מקום (הבר, הרחוב) נבנה בקובץ משלו מעל זה */
"use strict";
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const FULL = 3840 * 2160;
let quality = DEVICE.quality, lowest = DEVICE.lowest;                                      // מתחת ל־4K כי יש הרבה אנשים, ויורד אם צריך
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.physicallyCorrectLights = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.append(renderer.domElement); lightLoads();
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050304); scene.fog = new THREE.FogExp2(0x1c120c, 0.03);
const camera = new THREE.PerspectiveCamera(52, 1, 0.08, 40);
function resize() {
  renderer.setPixelRatio(Math.min(4, Math.max(0.85, Math.sqrt(FULL * quality / Math.max(1, innerWidth * innerHeight)))));
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 0.9 ? 66 : 52; camera.updateProjectionMatrix();
}
resize(); addEventListener("resize", resize);
let settle = 60, frames = 0, spent = 0, before_ = null, stuck = 0;
function pace(dt) {
  if (settle > 0 || document.hidden || dt > 1) { settle--; frames = spent = 0; return; }
  frames++; spent += Math.min(0.2, dt); if (frames < 45 && spent < 4) return; const each = spent / frames;
  /* אם הקטנו פעמיים וזה לא עזר, הבעיה לא בגודל התמונה (למשל אייפון בחיסכון סוללה): מחזירים ולא נוגעים */
  if (before_ && each > before_.each * 0.94 && ++stuck > 1) { quality = before_.first; lowest = 9; before_ = null; resize(); settle = 20; }
  else if (each > 1 / 38 && quality > lowest) { before_ = { each, first: before_?.first ?? quality }; if (each < before_.each) stuck = 0; quality = Math.max(lowest, quality * (each > 1 / 20 ? 0.62 : 0.8)); resize(); settle = 20; } else { before_ = null; stuck = 0; }
  frames = spent = 0;
}

/* השמיים מאירים את המקום. אייפון והרבה טלפונים לא יודעים לקרוא תמונה במספרים ארוכים, אז ממירים לקצרים */
function skyLight(hdr, change) {
  const d = hdr.image.data, half = new Uint16Array(d.length); change(d); for (let i = 0; i < d.length; i++) half[i] = THREE.DataUtils.toHalfFloat(Math.min(65000, d[i])); hdr.image.data = half; hdr.type = THREE.HalfFloatType; hdr.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
}

/* ---------- חומרים ---------- */
const HAVEN = "assets/polyhaven/";
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pending_ = [];                                     // כל מה שצריך לסיים להיטען לפני שנכנסים
const pictures_ = new THREE.ImageLoader(), bits_ = new Map();
/* הפענוח של התמונה קורה מחוץ לדף, אז שום דבר לא נתקע. ספארי ישן מקבל את הדרך הרגילה */
const BITS = typeof createImageBitmap === "function" && !(DEVICE.kind === "ios" || /^((?!chrome|android).)*safari/i.test(navigator.userAgent));
function picture_(url, raw) { url = THREE.DefaultLoadingManager.resolveURL(url); let p = bits_.get(url); if (!p) { p = BITS && !raw ? fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.blob(); }).then(b => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" })) : pictures_.loadAsync(url); bits_.set(url, p); } return p; }
let up_ = Promise.resolve(); const nextUp = () => up_ = up_.then(() => new Promise(r => setTimeout(r)));
function photo(url, color = true, raw = false) {         // raw: מציירים ממנה אחר כך על בד, אז שתישאר ישרה
  const t = new THREE.Texture(); pending_.push(picture_(url, raw).then(async img => { t.image = img; t.needsUpdate = true; if (img instanceof ImageBitmap) t.flipY = false; await nextUp(); renderer.initTexture(t); }));
  if (color) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, DEVICE.sharp); return t;
}
const std = o => new THREE.MeshStandardMaterial(o);
const scanned = (name, extra) => std({ map: photo(`${HAVEN}${name}/color.jpg`), normalMap: photo(`${HAVEN}${name}/normal.jpg`, false), roughnessMap: photo(`${HAVEN}${name}/rough.jpg`, false), ...extra });
const METAL = std({ color: 0x35353a, roughness: 0.42, metalness: 0.9 }), CHROME = std({ color: 0xc8ccd2, roughness: 0.16, metalness: 1 });
const BRASS = std({ color: 0xa8824a, roughness: 0.32, metalness: 1 }), BLACK = std({ color: 0x0d0d0f, roughness: 0.7 });
function drawing(w, h, paint, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, DEVICE.sharp); return t;
}
function put(geo, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tube = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);
function real(geo, size, shift = 0) {                    // מידות אמיתיות: תמונה אחת מכסה size מטרים, בכיוון הארוך של הלוח
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; geo.computeBoundingBox();
  const s = geo.boundingBox.getSize(new THREE.Vector3()), long = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2;
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)], a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], f = a.indexOf(Math.max(...a));
    const axes = [0, 1, 2].filter(k => k !== f); if (axes[1] === long) axes.reverse();
    uv.setXY(i, v[axes[0]] / size + shift, v[axes[1]] / size + shift * 1.7);
  }
  return geo;
}
let plankNo = 0;
const plank = (w, h, d, mat, x, y, z, parent) => put(real(box(w, h, d), 1.1, (plankNo++ * 0.37) % 1), mat, x, y, z, parent);

/* רהיטים מצולמים */
const gltf = new THREE.GLTFLoader();
function model(name, places, change) {
  pending_.push(gltf.loadAsync(`${HAVEN}${name}/${name}.gltf`).then(({ scene: source }) => {
    source.traverse(o => {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
      const m = o.material; if (m.transmission) { m.transmission = 0; m.transparent = true; m.opacity = 0.3; m.depthWrite = false; o.castShadow = false; }   // זכוכית קלה למחשב
      change?.(o, m);
    });
    for (const [x, y, z, turn = 0, sx = 1, sy = sx, sz = sx] of places) { const c = source.clone(); c.position.set(x, y, z); c.rotation.y = turn; c.scale.set(sx, sy, sz); scene.add(c); }
    return source;
  }));
}

/* ---------- הצללה בפינות: זה מה שגורם לדברים "לשבת" בחדר ---------- */
const fade = drawing(8, 128, g => { const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, "rgba(0,0,0,0)"); k.addColorStop(0.6, "rgba(0,0,0,.28)"); k.addColorStop(1, "rgba(0,0,0,.85)"); g.fillStyle = k; g.fillRect(0, 0, 8, 128); });
const spot = drawing(128, 128, g => { const k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, "rgba(0,0,0,.8)"); k.addColorStop(0.5, "rgba(0,0,0,.4)"); k.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
const shadeMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const FADE = shadeMat(fade), SPOT = shadeMat(spot);
function shade(w, h, x, y, z, rx, ry, rz = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), FADE); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, "YXZ"); m.renderOrder = 1; scene.add(m); }
function under(x, z, w, d = w, parent = scene, y = 0.006) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), SPOT); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; parent.add(m); return m; }
const halo = drawing(128, 128, g => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, "rgba(255,214,150,.9)"); k.addColorStop(0.12, "rgba(255,180,100,.42)"); k.addColorStop(0.4, "rgba(255,150,70,.1)"); k.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
function shine(x, y, z, size, color = 0xffffff, power = 0.5) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, opacity: power, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); return s; }

/* ---------- בדים ---------- */
const weave = drawing(256, 256, g => { const d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = i % 256, y = i >> 8, v = 128 + ((x + (y >> 1)) % 4 < 2 ? 26 : -26) + ((y % 4) < 2 ? 14 : -14) + rnd() * 34 - 17; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); }, false);
const soft = (hex, k = 0.8) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
function dirt(g, w, h, n = 1500) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.6 ? `rgba(0,0,0,${rnd() * 0.09})` : `rgba(255,240,220,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 26, 1 + rnd() * 5); } }
const fabric = o => { const w = weave.clone(); w.needsUpdate = true; w.repeat.set(9, 9); return std({ roughness: 1, bumpMap: w, bumpScale: 0.0012, side: THREE.DoubleSide, envMapIntensity: 0.5, ...o }); };

/* מאחד את כל מה שלא זז לכמה גושים לפי חומר, כדי שכרטיס המסך יצייר הכול מהר */
function settleRoom(still = [], last = [], middle = [], root = scene) {   // still: מה שזז ולא מאחדים. last ו־middle: חומרים שמציירים בסוף
  const moving = new Set(still), groups = new Map(), gone = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  root.updateMatrixWorld(true);
  (function visit(o) {
    if (moving.has(o) || !o.visible || (o.isGroup && o.getObjectByName("Bip01"))) return;   // בלי האנשים
    if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.geometry.attributes.uv) {
      const k = o.material.uuid + o.castShadow + o.receiveShadow + o.renderOrder; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o);
    }
    o.children.forEach(visit);
  })(root);
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const pos = [], nor = [], uvs = [], idx = []; let base = 0;
    for (const o of list) {
      const { position: p, normal: n, uv } = o.geometry.attributes, flip = o.matrixWorld.determinant() < 0; nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); uvs.push(uv.getX(i), uv.getY(i)); }
      const index = o.geometry.index, count = index ? index.count : p.count; for (let i = 0; i < count; i += 3) { const t = [0, 1, 2].map(j => base + (index ? index.getX(i + j) : i + j)); idx.push(t[0], t[flip ? 2 : 1], t[flip ? 1 : 2]); }
      base += p.count; gone.push(o);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; m.applyMatrix4(root.matrixWorld.clone().invert()); root.add(m);
  }
  root.traverse(o => { if (o.isMesh) o.renderOrder = last.includes(o.material) ? 5 : middle.includes(o.material) ? 3 : o.renderOrder; });   // קודם מה שקרוב, כדי לא לצייר קיר שמוסתר
  gone.forEach(o => o.children.length ? (o.geometry = new THREE.BufferGeometry(), o.visible = true) : o.removeFromParent());
}

/* ---------- קול ---------- */
let audio = null, master = null, noise = null, muted = false, ducked = false;           // ducked: מישהו מדבר, אז כל השאר נחלש
const clockNow = () => audio ? audio.currentTime : performance.now() / 1000;
function setVolume() { master?.gain.setTargetAtTime(muted ? 0 : ducked ? 0.42 : 0.8, audio.currentTime, ducked ? 0.08 : 0.25); if (typeof VOICE !== "undefined") VOICE.sound(); }
function startSound(ambience = () => {}) {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)(); master = audio.createGain(); master.gain.value = 0.8; master.connect(audio.destination);
  noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  ambience();
}
function tone(freq, volume, length, type = "sine", when = 0, to = freq) {
  if (!audio) return; const t = audio.currentTime + when, o = audio.createOscillator(), g = audio.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length); o.connect(g).connect(master); o.start(t); o.stop(t + length + 0.02);
}
function thud(volume = 1, when = 0) {                    // תוף גדול
  if (!audio) return; tone(118, volume * 0.9, 0.42, "sine", when, 44); const t = audio.currentTime + when, s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = noise; f.type = "lowpass"; f.frequency.value = 900;
  g.gain.setValueAtTime(volume * 0.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + 0.1);
}
const tock = () => tone(900, 0.12, 0.06, "square");
function whistle() { for (const [t, l] of [[0, 0.28], [0.36, 0.7]]) { tone(2350, 0.09, l, "sine", t, 2700); tone(2380, 0.06, l, "triangle", t, 2660); } }
function babble(who) {                                   // דיבור לא ברור, גובה קול קבוע לכל אחד
  if (!audio) return; const pitch = 92 + (who.name.charCodeAt(0) * 7 + who.name.length * 13) % 58;
  for (let i = 0; i < 6; i++) { const t = audio.currentTime + i * 0.13, o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain(); o.type = "sawtooth"; o.frequency.value = pitch * (0.92 + Math.random() * 0.2); f.type = "bandpass"; f.Q.value = 3; f.frequency.value = 420 + Math.random() * 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.03); g.gain.linearRampToValueAtTime(0, t + 0.11); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + 0.12); }
}
function chantSound() {                                  // שירה של קבוצה, מנגינה שלנו
  for (let i = 0; i < 16; i++) thud(i % 4 === 3 ? 0.55 : 1, i * 0.6);
  if (!audio) return; const notes = [0, 0, 3, 5, 5, 3, 0, -2, 0, 0, 3, 5, 7, 5, 3, 0];
  notes.forEach((n, i) => { for (let v = 0; v < 7; v++) { const t = audio.currentTime + i * 0.6 + Math.random() * 0.05, o = audio.createOscillator(), a = audio.createBiquadFilter(), g = audio.createGain(); o.type = "sawtooth"; o.frequency.value = 146.8 * 2 ** (n / 12) * (v % 3 === 2 ? 0.5 : 1) * (0.985 + Math.random() * 0.03); a.type = "bandpass"; a.Q.value = 1.4; a.frequency.value = v % 2 ? 560 : 900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 0.07); g.gain.setValueAtTime(0.055, t + 0.4); g.gain.linearRampToValueAtTime(0, t + 0.58); o.connect(a).connect(g).connect(master); o.start(t); o.stop(t + 0.6); } });
}
