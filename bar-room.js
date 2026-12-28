/* הבר עצמו: חדר, רהיטים, תאורה, חפצים וקול. כל הציורים והצלילים נוצרים בקוד */
"use strict";
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const FULL = 3840 * 2160;
let quality = 0.7;                                       // בבר יש הרבה אנשים, אז מתחילים מעט מתחת ל־4K ומורידים אם צריך
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0709); scene.fog = new THREE.FogExp2(0x1a100c, 0.022);
const camera = new THREE.PerspectiveCamera(52, 1, 0.08, 40);
function resize() {
  renderer.setPixelRatio(Math.min(4, Math.max(1, Math.sqrt(FULL * quality / Math.max(1, innerWidth * innerHeight)))));
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 0.9 ? 66 : 52; camera.updateProjectionMatrix();
}
resize(); addEventListener("resize", resize);
let settle = 60, frames = 0, spent = 0;
function pace(dt) {
  if (settle > 0 || document.hidden || dt > 0.25) { settle--; frames = spent = 0; return; }
  frames++; spent += dt; if (frames < 45) return;
  if (spent / frames > 1 / 34 && quality > 0.12) { quality *= 0.75; resize(); settle = 20; }
  frames = spent = 0;
}

/* ---------- חומרים ---------- */
const ROOM = { w: 12, d: 9, h: 3.1 };
const BLOCKS = [];                                       // מה שאי אפשר ללכת דרכו: מרכז, רוחב ועומק
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function drawing(w, h, paint, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function planks(base, count, contrast) {                 // לוחות עץ: תמונה ומפת גובה
  const grain = [], tones = Array.from({ length: count * 3 }, () => 1 - rnd() * contrast);
  for (let i = 0; i < 1500; i++) grain.push([rnd(), rnd(), 60 + rnd() * 260, rnd()]);
  const paint = bump => (g, w, h) => {
    const row = h / count;
    for (let i = 0; i < count; i++) for (let k = 0; k < 2; k++) {
      const x = ((i % 3) * 0.31 + k * 0.5) * w, t = tones[i * 2 + k];
      g.fillStyle = bump ? "#999" : `rgb(${base.map(c => c * t | 0)})`;
      g.fillRect(x, i * row, w / 2 + 1, row); g.fillRect(x - w, i * row, w / 2 + 1, row);
    }
    for (const [x, y, l, s] of grain) { g.fillStyle = bump ? `rgba(0,0,0,${s * 0.2})` : s > 0.8 ? "rgba(255,220,170,.05)" : `rgba(10,4,0,${s * 0.2})`; g.fillRect(x * w, y * h, l, 1 + s); g.fillRect(x * w - w, y * h, l, 1 + s); }
    g.fillStyle = bump ? "#111" : "rgba(8,4,2,.8)";
    for (let i = 0; i < count; i++) { g.fillRect(0, i * row, w, 3); for (let k = 0; k < 2; k++) g.fillRect((((i % 3) * 0.31 + k * 0.5) % 1) * w, i * row, 3, row); }
  };
  return { map: drawing(1024, 1024, paint(false)), bumpMap: drawing(1024, 1024, paint(true), false) };
}
function bricks() {
  const spots = Array.from({ length: 24 * 8 }, () => [rnd(), rnd()]), dirt = Array.from({ length: 5000 }, () => [rnd(), rnd(), rnd()]);
  const paint = bump => (g, w, h) => {
    g.fillStyle = bump ? "#333" : "#4a4039"; g.fillRect(0, 0, w, h);
    for (let r = 0, n = 0; r < 24; r++) for (let c = 0; c < 8; c++, n++) {
      const bw = w / 8, bh = h / 24, x = c * bw + (r % 2) * bw / 2, [a, b] = spots[n];
      g.fillStyle = bump ? `rgb(${[170, 170, 170].map(v => v + a * 60 | 0)})` : `rgb(${[92 + a * 46, 46 + a * 22 + b * 10, 34 + b * 16].map(v => v | 0)})`;
      for (const o of [0, -w]) g.fillRect(x + 3 + o, r * bh + 3, bw - 6, bh - 6);
    }
    for (const [x, y, s] of dirt) { g.fillStyle = s > 0.6 ? "rgba(0,0,0,.16)" : "rgba(255,225,200,.05)"; g.fillRect(x * w, y * h, 2 + s * 6, 1 + s * 4); }
  };
  return { map: drawing(1024, 1024, paint(false)), bumpMap: drawing(1024, 1024, paint(true), false) };
}
const tiled = (set, x, y) => Object.fromEntries(Object.entries(set).map(([k, t]) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return [k, c]; }));
const std = o => new THREE.MeshStandardMaterial(o);
const floorWood = planks([96, 62, 40], 10, 0.4), darkWood = planks([70, 40, 24], 5, 0.25), brick = bricks();
const WOOD = std({ ...darkWood, bumpScale: 0.004, roughness: 0.42, metalness: 0.05 });
const METAL = std({ color: 0x2a2a2e, roughness: 0.35, metalness: 0.85 }), BRASS = std({ color: 0xb08a4a, roughness: 0.28, metalness: 0.95 }), BLACK = std({ color: 0x121114, roughness: 0.75 });
function put(geo, mat, x, y, z, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), tube = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);

/* ---------- קירות ---------- */
const floor = put(new THREE.PlaneGeometry(ROOM.w, ROOM.d), std({ ...tiled(floorWood, 5.5, 4.1), bumpScale: 0.006, roughness: 0.38 }), 0, 0, 0); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
const ceiling = put(new THREE.PlaneGeometry(ROOM.w, ROOM.d), std({ color: 0x1c1614, roughness: 1 }), 0, ROOM.h, 0); ceiling.rotation.x = Math.PI / 2; ceiling.castShadow = false;
for (let i = -2; i <= 2; i++) put(box(0.16, 0.2, ROOM.d), WOOD, i * 2.5, ROOM.h - 0.1, 0).castShadow = false;
for (const [w, x, z, ry] of [[ROOM.w, 0, -ROOM.d / 2, 0], [ROOM.w, 0, ROOM.d / 2, Math.PI], [ROOM.d, -ROOM.w / 2, 0, Math.PI / 2], [ROOM.d, ROOM.w / 2, 0, -Math.PI / 2]]) {
  const m = put(new THREE.PlaneGeometry(w, ROOM.h), std({ ...tiled(brick, w / 2, ROOM.h / 1.9), bumpScale: 0.012, roughness: 0.92 }), x, ROOM.h / 2, z); m.rotation.y = ry; m.castShadow = false;
  const trim = put(box(w, 0.95, 0.05), std({ ...tiled(darkWood, w / 1.4, 0.7), bumpScale: 0.004, roughness: 0.5 }), x, 0.475, z); trim.rotation.y = ry; trim.castShadow = false;
  const rail = put(box(w, 0.05, 0.09), WOOD, x, 0.97, z); rail.rotation.y = ry; rail.castShadow = false;
}
put(box(1.1, 2.15, 0.08), std({ color: 0x3a1512, roughness: 0.5 }), -4.2, 1.08, ROOM.d / 2 - 0.05); put(tube(0.02, 0.02, 0.5), BRASS, -3.8, 1.1, ROOM.d / 2 - 0.13);

/* ---------- הבר ---------- */
put(box(7.2, 1.04, 0.55), std({ ...tiled(darkWood, 5, 0.8), bumpScale: 0.004, roughness: 0.45 }), 0.6, 0.52, -3.05); put(box(7.4, 0.06, 0.78), std({ ...tiled(darkWood, 5, 0.6), bumpScale: 0.002, roughness: 0.16 }), 0.6, 1.08, -3.03);
const rail = put(tube(0.022, 0.022, 7.2), BRASS, 0.6, 0.2, -2.68); rail.rotation.z = Math.PI / 2; BLOCKS.push([0.6, -3.1, 7.4, 0.8], [0.6, -4.0, 7.4, 1]);
for (let i = 0; i < 6; i++) { const x = -2.4 + i * 1.2; if (Math.abs(x - 0.2) < 0.7) continue; put(tube(0.17, 0.16, 0.06), std({ color: 0x4a1a14, roughness: 0.5 }), x, 0.76, -2.35); put(tube(0.025, 0.025, 0.72), METAL, x, 0.38, -2.35); put(tube(0.19, 0.2, 0.02), METAL, x, 0.01, -2.35); BLOCKS.push([x, -2.35, 0.2, 0.2]); }
const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.56, 0.22) });
const profile = [[0, 0], [0.037, 0], [0.037, 0.17], [0.03, 0.2], [0.013, 0.235], [0.013, 0.3], [0, 0.3]].map(p => new THREE.Vector2(...p)), bottleGeo = new THREE.LatheGeometry(profile, 14);
const bottles = new THREE.InstancedMesh(bottleGeo, std({ roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 }), 84), M = new THREE.Matrix4(), tint = new THREE.Color(); let count = 0;
for (let s = 0; s < 3; s++) {
  const y = 1.25 + s * 0.52; put(box(5.4, 0.035, 0.26), WOOD, 0.6, y, -4.32); const strip = put(box(5.4, 0.012, 0.02), glow, 0.6, y + 0.03, -4.44); strip.castShadow = false;
  for (let i = 0; i < 28; i++) { M.makeScale(0.9 + rnd() * 0.35, 0.85 + rnd() * 0.35, 0.9 + rnd() * 0.35).setPosition(-1.95 + i * 0.19 + rnd() * 0.04, y + 0.018, -4.3 + rnd() * 0.06); bottles.setMatrixAt(count, M); bottles.setColorAt(count++, tint.set(["#6b3410", "#1f4a24", "#b0702a", "#7a1c18", "#d8c9a4", "#27405e"][rnd() * 6 | 0]).convertSRGBToLinear()); }
}
scene.add(bottles);
const beerGlass = std({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05 }), beer = std({ color: 0xd98a1c, roughness: 0.2, emissive: 0x7a3a00, emissiveIntensity: 0.35 }), foam = std({ color: 0xfff6e2, roughness: 0.9 });
function pint(x, y, z, full = 0.8) { const g = new THREE.Group(); g.position.set(x, y, z); put(tube(0.04, 0.032, 0.15, 16), beerGlass, 0, 0.075, 0, g).castShadow = false; put(tube(0.036, 0.03, 0.13 * full, 16), beer, 0, 0.007 + 0.065 * full, 0, g); put(tube(0.037, 0.036, 0.018, 16), foam, 0, 0.015 + 0.13 * full, 0, g); scene.add(g); }
for (const [x, z, f] of [[-2.7, -2.85, 0.5], [-0.9, -2.9, 0.9], [1.1, -2.85, 0.7], [2.7, -2.9, 0.9], [3.5, -2.86, 0.3]]) pint(x, 1.11, z, f);
for (let i = 0; i < 3; i++) { put(tube(0.03, 0.035, 0.34), BRASS, 1.35 + i * 0.16, 1.28, -3.12); put(box(0.03, 0.12, 0.03), i ? BLACK : std({ color: main, roughness: 0.4 }), 1.35 + i * 0.16, 1.49, -3.1); }

/* ---------- שולחנות גבוהים ---------- */
for (const [x, z] of [[-3.75, 2.35], [3.35, 2.05 + 0.6], [-4.3, -0.55]]) {
  put(tube(0.42, 0.42, 0.045, 40), std({ ...darkWood, roughness: 0.25 }), x, 1.08, z); put(tube(0.035, 0.035, 1.06), METAL, x, 0.53, z); put(tube(0.28, 0.3, 0.03, 32), METAL, x, 0.015, z); BLOCKS.push([x, z, 0.62, 0.62]);
  pint(x - 0.15, 1.1, z + 0.12, 0.8); pint(x + 0.17, 1.1, z - 0.06, 0.4);
}
/* שולחן התפקידים */
put(box(1.5, 0.05, 0.62), WOOD, 2.6, 0.9, -1.55); for (const [a, b] of [[-0.68, -0.25], [0.68, -0.25], [-0.68, 0.25], [0.68, 0.25]]) put(box(0.05, 0.88, 0.05), METAL, 2.6 + a, 0.44, -1.55 + b); BLOCKS.push([2.6, -1.55, 1.5, 0.62]);

/* ---------- תמונות ובדים של הקבוצה ---------- */
const flagArt = drawing(1024, 1024, g => { g.fillStyle = main; g.fillRect(0, 0, 1024, 1024); g.fillStyle = second; g.fillRect(0, 0, 90, 1024); g.fillRect(934, 0, 90, 1024); });
function dressRoom() {                                   // אחרי שהסמל של השחקן נטען
  const art = badge(), g = flagArt.image.getContext("2d"); if (art) g.drawImage(art, 130, 130, 764, 764); flagArt.needsUpdate = true;
  if (art) { const g2 = skinArt.image.getContext("2d"); g2.drawImage(art, 56, 56, 400, 400); skinArt.needsUpdate = true; }
}
const clothGeo = new THREE.PlaneGeometry(2.3, 2.1, 30, 20); { const p = clothGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.035 + Math.sin(p.getX(i) * 13 + p.getY(i)) * 0.012); clothGeo.computeVertexNormals(); }
const banner = put(clothGeo, std({ map: flagArt, roughness: 0.95, side: THREE.DoubleSide }), ROOM.w / 2 - 0.08, 1.95, 1.0); banner.rotation.y = -Math.PI / 2;
const stripes = drawing(512, 64, g => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? main : second; g.fillRect(i * 32, 0, 32, 64); } for (let i = 0; i < 64; i += 3) { g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(0, i, 512, 1); } });
for (const [x, y, z, ry, tilt] of [[-2.2, 2.35, ROOM.d / 2 - 0.05, Math.PI, 0.06], [0.2, 2.3, ROOM.d / 2 - 0.05, Math.PI, -0.05], [2.6, 2.4, ROOM.d / 2 - 0.05, Math.PI, 0.04], [-ROOM.w / 2 + 0.05, 2.45, 2.4, Math.PI / 2, 0.05], [-ROOM.w / 2 + 0.05, 2.5, -3.2, Math.PI / 2, -0.05]]) { const s = put(new THREE.PlaneGeometry(1.5, 0.2), std({ map: stripes, roughness: 1 }), x, y, z); s.rotation.set(0, ry, tilt); }
for (const [x, title] of [[-1, "1958"], [1.4, "1986"], [3.9, "2004"]]) {   // תמונות ישנות של היציע
  const pic = drawing(256, 200, g => { const k = g.createLinearGradient(0, 0, 0, 200); k.addColorStop(0, "#b8a88c"); k.addColorStop(1, "#5a4c3a"); g.fillStyle = k; g.fillRect(0, 0, 256, 200); for (let i = 0; i < 260; i++) { const y = 80 + rnd() * 110, r = 3 + (y - 80) * 0.05; g.fillStyle = `rgba(${30 + rnd() * 50 | 0},${24 + rnd() * 36 | 0},20,.8)`; g.beginPath(); g.arc(rnd() * 256, y, r, 0, 7); g.fill(); } g.fillStyle = "rgba(255,245,220,.85)"; g.font = "bold 20px Georgia"; g.fillText(title, 10, 190); });
  put(box(0.72, 0.58, 0.03), BLACK, x, 1.62, ROOM.d / 2 - 0.03); const p = put(new THREE.PlaneGeometry(0.62, 0.48), std({ map: pic, roughness: 0.35 }), x, 1.62, ROOM.d / 2 - 0.05); p.rotation.y = Math.PI;
}

/* ---------- שלט ניאון וטלוויזיה ---------- */
const neonArt = drawing(1024, 320, g => { g.clearRect(0, 0, 1024, 320); g.font = "900 230px 'Segoe UI Black', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.lineJoin = "round";
  for (const [w, c, b] of [[16, main, 46], [11, main, 18], [5, "#fff4ea", 4]]) { g.lineWidth = w; g.strokeStyle = c; g.shadowColor = main; g.shadowBlur = b; g.strokeText("היציע", 512, 160); } });
const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.72), new THREE.MeshBasicMaterial({ map: neonArt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); neon.position.set(-3.95, 2.35, -ROOM.d / 2 + 0.06); scene.add(neon);
const tv = document.createElement("canvas"); tv.width = 512; tv.height = 288; const tvArt = new THREE.CanvasTexture(tv); tvArt.encoding = THREE.sRGBEncoding;
put(box(0.06, 0.92, 1.58), BLACK, -ROOM.w / 2 + 0.08, 1.95, 0.3); const tvFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.84), new THREE.MeshBasicMaterial({ map: tvArt, toneMapped: false })); tvFace.position.set(-ROOM.w / 2 + 0.12, 1.95, 0.3); tvFace.rotation.y = Math.PI / 2; scene.add(tvFace);
const men = Array.from({ length: 21 }, (_, i) => ({ x: rnd() * 512, y: 60 + rnd() * 200, vx: 0, vy: 0, side: i % 2 })), ball = { x: 256, y: 150, tx: 300, ty: 150 };
function television() {
  const g = tv.getContext("2d"); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#2f7a35" : "#286d2f"; g.fillRect(i * 64, 0, 64, 288); }
  g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.strokeRect(14, 40, 484, 234); g.beginPath(); g.moveTo(256, 40); g.lineTo(256, 274); g.stroke(); g.beginPath(); g.arc(256, 157, 36, 0, 7); g.stroke();
  if (Math.hypot(ball.tx - ball.x, ball.ty - ball.y) < 8) { const m = men[Math.random() * men.length | 0]; ball.tx = m.x; ball.ty = m.y; }
  ball.x += (ball.tx - ball.x) * 0.16; ball.y += (ball.ty - ball.y) * 0.16;
  for (const m of men) { const d = Math.hypot(ball.x - m.x, ball.y - m.y) || 1; m.vx = m.vx * 0.8 + (ball.x - m.x) / d * (d < 110 ? 0.7 : 0.12) + (Math.random() - 0.5); m.vy = m.vy * 0.8 + (ball.y - m.y) / d * (d < 110 ? 0.5 : 0.1) + (Math.random() - 0.5); m.x = Math.max(20, Math.min(492, m.x + m.vx)); m.y = Math.max(48, Math.min(266, m.y + m.vy)); g.fillStyle = m.side ? main : "#e9e9ee"; g.fillRect(m.x - 3, m.y - 8, 6, 9); g.fillStyle = "#c99a74"; g.fillRect(m.x - 2, m.y - 12, 4, 4); }
  g.fillStyle = "#fff"; g.beginPath(); g.arc(ball.x, ball.y, 3, 0, 7); g.fill();
  g.fillStyle = "rgba(10,10,16,.85)"; g.fillRect(0, 0, 512, 32); g.fillStyle = "#fff"; g.font = "bold 18px Arial"; g.direction = "rtl"; g.textAlign = "right"; g.fillText(`שידור חוזר · ${team} · מחר 20:00`, 500, 22); tvArt.needsUpdate = true;
}

/* ---------- התוף והחפצים ---------- */
const DRUM = { hit: 0 }, skinArt = drawing(512, 512, g => { g.fillStyle = "#e9e2d2"; g.fillRect(0, 0, 512, 512); });
const drumBox = new THREE.Group(); drumBox.position.set(5.0, 0.72, -0.95); drumBox.rotation.y = -Math.PI / 2 + 0.35; scene.add(drumBox);
const shell = put(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 40, 1, true), std({ color: main, roughness: 0.3, metalness: 0.2 }), 0, 0, 0, drumBox); shell.rotation.x = Math.PI / 2;
const drumSkin = put(new THREE.CircleGeometry(0.41, 40), std({ map: skinArt, roughness: 0.7 }), 0, 0, 0.212, drumBox); for (const z of [-0.2, 0.2]) put(new THREE.TorusGeometry(0.425, 0.018, 8, 40), METAL, 0, 0, z, drumBox);
for (const x of [-0.28, 0.28]) { const leg = put(box(0.04, 0.6, 0.5), METAL, x, -0.45, 0, drumBox); leg.rotation.z = x * 0.4; } BLOCKS.push([5.0, -0.95, 0.7, 0.8]);
const ITEMS = {};
function item(id, name, labelText, mesh, x, y, z, height, extra) {
  mesh.position.set(x, y, z); scene.add(mesh);
  const pick = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial()); pick.position.set(x, y + 0.1, z); pick.visible = false; scene.add(pick);
  pick.userData.item = ITEMS[id] = { name, label: labelText, mesh, x, z, height, pick, ...extra };
}
{
  const roll = new THREE.Group(), body = put(tube(0.11, 0.11, 1.25), std({ map: stripes, roughness: 1 }), 0, 0, 0, roll); body.rotation.z = Math.PI / 2; for (const x of [-0.35, 0.35]) { const s = put(new THREE.TorusGeometry(0.115, 0.012, 6, 20), BLACK, x, 0, 0, roll); s.rotation.y = Math.PI / 2; }
  roll.rotation.y = 0.5; item("cloth", "הבד של התפאורה", "להרים את הבד", roll, -1.6, 0.12, 3.9, 0.6);
  const beater = new THREE.Group(); for (const s of [-1, 1]) { const stick = put(tube(0.012, 0.012, 0.36), WOOD, s * 0.05, 0, 0, beater); stick.rotation.set(Math.PI / 2, 0, s * 0.18); put(new THREE.SphereGeometry(0.04, 16, 12), std({ color: 0xe9e2d2, roughness: 1 }), s * 0.05, 0.01, -0.19, beater); }
  item("beater", "תוף", "לקחת את מקלות התוף", beater, 2.15, 0.955, -1.4, 1.25, { role: "תוף" });
  const flag = new THREE.Group(); put(box(0.34, 0.07, 0.24), std({ map: flagArt, roughness: 1 }), 0, 0.02, 0, flag); put(box(0.32, 0.03, 0.23), std({ color: second, roughness: 1 }), 0, 0.07, 0, flag);
  item("flag", "דגל", "לקחת את הדגל", flag, 2.6, 0.94, -1.38, 1.25, { role: "דגל" });
  const horn = new THREE.Group(), cone = put(new THREE.CylinderGeometry(0.035, 0.12, 0.26, 28, 1, true), std({ color: 0xf0eee8, roughness: 0.4, side: THREE.DoubleSide }), 0, 0.11, 0, horn); cone.rotation.x = -Math.PI / 2; const end = put(tube(0.045, 0.045, 0.09), std({ color: main, roughness: 0.4 }), 0, 0.11, -0.17, horn); end.rotation.x = Math.PI / 2; put(box(0.03, 0.11, 0.04), BLACK, 0, 0.03, -0.1, horn);
  item("horn", "מגפון", "לקחת את המגפון", horn, 3.05, 0.935, -1.4, 1.3, { role: "מגפון" });
}

/* ---------- תאורה ---------- */
scene.add(new THREE.HemisphereLight(0xffd9b0, 0x2a1a12, 0.16));
const key = new THREE.SpotLight(0xffc68a, 46, 14, 1.12, 0.75, 2); key.position.set(0.3, 4.6, 1.0); key.target.position.set(0, 0, -0.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.near = 1.8; scene.add(key, key.target);
renderer.physicallyCorrectLights = true;
const beam = drawing(64, 128, g => { const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, "rgba(255,200,130,.55)"); k.addColorStop(1, "rgba(255,180,110,0)"); g.fillStyle = k; g.fillRect(0, 0, 64, 128); });
function lamp(x, z, drop, power) {
  put(tube(0.006, 0.006, drop), BLACK, x, ROOM.h - drop / 2, z).castShadow = false;
  const shade = put(new THREE.CylinderGeometry(0.05, 0.19, 0.17, 28, 1, true), std({ color: 0x1b1a1c, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }), x, ROOM.h - drop, z); shade.castShadow = false;
  const bulb = put(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.15, 0.7), toneMapped: false }), x, ROOM.h - drop - 0.05, z); bulb.castShadow = false;
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.75, 1.25, 28, 1, true), new THREE.MeshBasicMaterial({ map: beam, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); cone.position.set(x, ROOM.h - drop - 0.7, z); scene.add(cone);
  if (power) { const l = new THREE.PointLight(0xffb06a, power, 7, 2); l.position.set(x, ROOM.h - drop - 0.16, z); scene.add(l); }
}
lamp(-1.4, -2.75, 0.95, 0); lamp(0.6, -2.75, 0.95, 9); lamp(2.6, -2.75, 0.95, 0); lamp(-3.9, 1.9, 0.9, 11); lamp(3.6, 2.3, 0.9, 11); lamp(2.6, -1.3, 0.8, 0);
const shelfLight = new THREE.PointLight(0xff9a4a, 7, 4.5, 2); shelfLight.position.set(0.6, 1.9, -3.8); scene.add(shelfLight);
const neonLight = new THREE.PointLight(main, 13, 6, 2); neonLight.position.set(-3.9, 2.2, -3.7); scene.add(neonLight);
const drumLight = new THREE.PointLight(0xffc890, 8, 5, 2); drumLight.position.set(4.6, 2.5, 0.2); scene.add(drumLight);
function lightFromRoom() {                               // האור שחוזר מהקירות, והשתקפויות במתכת ובזכוכית
  dressRoom();
  const people_ = scene.children.filter(o => o.isGroup && o.getObjectByName("Bip01")); people_.forEach(o => { o.visible = false; });
  const pm = new THREE.PMREMGenerator(renderer);
  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(0.1, 30, cube); eye.position.set(0, 1.6, 0.4); scene.add(eye);
  const mapping = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; eye.update(renderer, scene); renderer.toneMapping = mapping; scene.remove(eye);
  scene.environment = pm.fromCubemap(cube.texture).texture; pm.dispose(); cube.dispose(); people_.forEach(o => { o.visible = true; });
}
let tvTime = 0, flicker = 0;
function liveRoom(dt) {
  tvTime += dt; if (tvTime > 0.12) { tvTime = 0; television(); }
  flicker -= dt; if (flicker < -7) flicker = 0.25; const on = flicker > 0 && Math.random() < 0.5 ? 0.35 : 1; neon.material.opacity = on; neonLight.intensity = 13 * on;
  DRUM.hit = Math.max(0, DRUM.hit - dt * 5); drumSkin.position.z = 0.212 - Math.sin(DRUM.hit * 9) * 0.012 * DRUM.hit; drumBox.scale.setScalar(1 + DRUM.hit * 0.025);
}

/* ---------- קול ---------- */
let audio = null, master = null, noise = null, muted = false;
const clockNow = () => audio ? audio.currentTime : performance.now() / 1000;
function setVolume() { master?.gain.setTargetAtTime(muted ? 0 : 0.8, audio.currentTime, 0.05); }
function startSound() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)(); master = audio.createGain(); master.gain.value = 0.8; master.connect(audio.destination);
  noise = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const [f, q, v, speed] of [[260, 1.1, 0.05, 0.31], [520, 1.6, 0.035, 0.47], [980, 2.2, 0.014, 0.73]]) {       // המולה של אנשים
    const s = audio.createBufferSource(), b = audio.createBiquadFilter(), g = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain();
    s.buffer = noise; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.value = v; l.frequency.value = speed * 5; lg.gain.value = v * 0.45; l.connect(lg).connect(g.gain); s.connect(b).connect(g).connect(master); s.start(0, Math.random() * 3); l.start();
  }
  (function clink() { setTimeout(() => { if (Math.random() < 0.7) for (const f of [2900, 4350, 6100]) tone(f * (0.95 + Math.random() * 0.1), 0.012, 0.18, "sine"); clink(); }, 4000 + Math.random() * 7000); })();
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
