/* הבר עצמו: חדר, רהיטים, תאורה, חפצים וקול.
   חומרים ורהיטים מצולמים מ־Poly Haven (CC0). שאר הדברים והצלילים נוצרים בקוד */
"use strict";
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const FULL = 3840 * 2160;
let quality = 0.26;                                      // מתחת ל־4K כי יש הרבה אנשים, ויורד אם צריך
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.physicallyCorrectLights = true;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x050304); scene.fog = new THREE.FogExp2(0x1c120c, 0.03);
const camera = new THREE.PerspectiveCamera(52, 1, 0.08, 40);
function resize() {
  renderer.setPixelRatio(Math.min(4, Math.max(0.85, Math.sqrt(FULL * quality / Math.max(1, innerWidth * innerHeight)))));
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 0.9 ? 66 : 52; camera.updateProjectionMatrix();
}
resize(); addEventListener("resize", resize);
let settle = 60, frames = 0, spent = 0;
function pace(dt) {
  if (settle > 0 || document.hidden || dt > 0.25) { settle--; frames = spent = 0; return; }
  frames++; spent += dt; if (frames < 45) return;
  if (spent / frames > 1 / 38 && quality > 0.1) { quality *= 0.75; resize(); settle = 20; }
  frames = spent = 0;
}

/* ---------- חומרים ---------- */
const ROOM = { w: 12, d: 9, h: 3.1 };
const BLOCKS = [];                                       // מה שאי אפשר ללכת דרכו: מרכז, רוחב ועומק
const HAVEN = "assets/polyhaven/";
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pending_ = [];                                     // כל מה שצריך לסיים להיטען לפני שנכנסים
const pictures_ = new THREE.TextureLoader();
function photo(url, color = true) {
  let t; pending_.push(new Promise((ok, no) => { t = pictures_.load(url, ok, undefined, () => no(new Error(url))); }));
  if (color) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const std = o => new THREE.MeshStandardMaterial(o);
const scanned = (name, extra) => std({ map: photo(`${HAVEN}${name}/color.jpg`), normalMap: photo(`${HAVEN}${name}/normal.jpg`, false), roughnessMap: photo(`${HAVEN}${name}/rough.jpg`, false), ...extra });
const BRICK = scanned("red_brick_03", { color: 0x9a8578, envMapIntensity: 0.6 });
const FLOOR = scanned("old_wood_floor", { color: 0xc9a88c, roughness: 0.62 });
const WOOD = scanned("wood_table_worn", { color: 0x8a6a55, roughness: 0.85 });
const DARKWOOD = Object.assign(WOOD.clone(), { color: new THREE.Color(0x40352e) });
const COUNTER = Object.assign(WOOD.clone(), { color: new THREE.Color(0xa87f62), roughness: 0.42 });
const PLASTER = scanned("worn_plaster_wall", { color: 0x2b2520 });
const METAL = std({ color: 0x35353a, roughness: 0.42, metalness: 0.9 }), CHROME = std({ color: 0xc8ccd2, roughness: 0.16, metalness: 1 });
const BRASS = std({ color: 0xa8824a, roughness: 0.32, metalness: 1 }), BLACK = std({ color: 0x0d0d0f, roughness: 0.7 });
function drawing(w, h, paint, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d", { willReadFrequently: true }), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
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

/* ---------- קירות, רצפה ותקרה ---------- */
const floor = put(real(new THREE.PlaneGeometry(ROOM.w, ROOM.d), 2.6), FLOOR, 0, 0, 0); floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
const ceiling = put(real(new THREE.PlaneGeometry(ROOM.w, ROOM.d), 3), PLASTER, 0, ROOM.h, 0); ceiling.rotation.x = Math.PI / 2; ceiling.castShadow = false;
for (let i = -2; i <= 2; i++) plank(0.2, 0.22, ROOM.d, DARKWOOD, i * 2.5 + 0.1, ROOM.h - 0.1, 0).castShadow = false;
for (const [w, x, z, ry] of [[ROOM.w, 0, -ROOM.d / 2, 0], [ROOM.w, 0, ROOM.d / 2, Math.PI], [ROOM.d, -ROOM.w / 2, 0, Math.PI / 2], [ROOM.d, ROOM.w / 2, 0, -Math.PI / 2]]) {
  const wall = new THREE.Group(); wall.position.set(x, 0, z); wall.rotation.y = ry; scene.add(wall);
  put(real(new THREE.PlaneGeometry(w, ROOM.h), 1.05), BRICK, 0, ROOM.h / 2, 0, wall).castShadow = false;
  plank(w, 0.98, 0.02, DARKWOOD, 0, 0.49, 0.01, wall).castShadow = false;                 // חיפוי עץ עם מסגרות
  plank(w, 0.16, 0.045, DARKWOOD, 0, 0.08, 0.02, wall); plank(w, 0.1, 0.04, DARKWOOD, 0, 0.88, 0.02, wall); plank(w, 0.035, 0.085, WOOD, 0, 0.98, 0.04, wall);
  const n = Math.round(w / 0.62); for (let i = 0; i <= n; i++) plank(0.09, 0.68, 0.04, DARKWOOD, -w / 2 + i * w / n, 0.5, 0.02, wall).castShadow = false;
  const s = Math.sin(ry), c = Math.cos(ry);
  shade(w, 0.9, x + s * 0.45, 0.004, z + c * 0.45, -Math.PI / 2, ry + Math.PI, Math.PI * 0);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.8), FADE); top.rotation.z = Math.PI; top.position.set(0, ROOM.h - 0.4, 0.006); wall.add(top);
  const low = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.35), FADE); low.position.set(0, 1.17, 0.006); wall.add(low);
}
/* דלת הכניסה, עם זכוכית ואור רחוב */
const night = drawing(256, 384, g => {
  g.fillStyle = "#0c1018"; g.fillRect(0, 0, 256, 384);
  for (const [x, y, r, c] of [[70, 120, 95, "255,160,70"], [190, 210, 60, "255,120,60"], [150, 60, 45, "120,160,255"], [40, 290, 50, "255,70,50"], [215, 330, 40, "255,210,150"]]) { const k = g.createRadialGradient(x, y, 2, x, y, r); k.addColorStop(0, `rgba(${c},.8)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(0, 0, 256, 384); }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,240,220,${rnd() * 0.12})`; g.fillRect(rnd() * 256, rnd() * 384, 1, 3 + rnd() * 9); }
});
{
  const door = new THREE.Group(); door.position.set(-4.2, 0, ROOM.d / 2 - 0.02); door.rotation.y = Math.PI; scene.add(door);
  for (const x of [-0.58, 0.58]) plank(0.13, 2.28, 0.16, DARKWOOD, x, 1.14, 0.02, door); plank(1.29, 0.13, 0.16, DARKWOOD, 0, 2.25, 0.02, door);
  for (const x of [-0.42, 0.42]) plank(0.18, 2.16, 0.06, WOOD, x, 1.09, 0.02, door); for (const [y, h] of [[0.14, 0.27], [0.92, 0.16], [2.08, 0.18]]) plank(0.68, h, 0.06, WOOD, 0, y, 0.02, door);
  plank(0.68, 0.62, 0.02, DARKWOOD, 0, 0.55, 0.02, door);
  const pane = put(new THREE.PlaneGeometry(0.68, 1.02), new THREE.MeshBasicMaterial({ map: night, color: 0x9a9a9a }), 0, 1.5, 0.025, door); pane.castShadow = false;
  plank(0.03, 1.02, 0.05, WOOD, 0, 1.5, 0.03, door); plank(0.68, 0.03, 0.05, WOOD, 0, 1.5, 0.03, door);
  put(tube(0.013, 0.013, 0.32), BRASS, 0.42, 1.12, 0.1, door); for (const y of [0.98, 1.26]) { const m = put(tube(0.01, 0.01, 0.06), BRASS, 0.42, y, 0.07, door); m.rotation.x = Math.PI / 2; }
}
/* צינור אוורור וכבל חשמל */
{ const duct = put(tube(0.17, 0.17, ROOM.w, 28), std({ color: 0x77736c, roughness: 0.45, metalness: 0.85 }), 0, ROOM.h - 0.42, 3.75); duct.rotation.z = Math.PI / 2; for (let x = -5.5; x < 6; x += 1.1) { const r = put(new THREE.TorusGeometry(0.172, 0.009, 6, 28), METAL, x, ROOM.h - 0.42, 3.75); r.rotation.y = Math.PI / 2; } }

/* ---------- הבר ---------- */
plank(7.2, 1.03, 0.5, DARKWOOD, 0.6, 0.515, -3.05); plank(7.24, 0.16, 0.56, DARKWOOD, 0.6, 0.08, -3.05); plank(7.24, 0.09, 0.56, DARKWOOD, 0.6, 0.97, -3.05);
for (let i = 0; i <= 9; i++) plank(0.1, 0.82, 0.05, DARKWOOD, -2.95 + i * 0.789, 0.53, -2.79);
{ const s = new THREE.Shape(), w = 3.72, d = 0.4, r = 0.06; s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d); s.lineTo(-w, d); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
  const top = put(real(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.012, bevelSegments: 4 }), 1.3), COUNTER, 0.6, 1.052, -3.03); top.rotation.x = Math.PI / 2; top.position.y = 1.098; top.castShadow = true; }
const footrail = put(tube(0.024, 0.024, 7.1), BRASS, 0.6, 0.2, -2.6); footrail.rotation.z = Math.PI / 2;
for (let i = 0; i < 6; i++) { const b = put(tube(0.013, 0.013, 0.2), BRASS, -2.7 + i * 1.32, 0.2, -2.69); b.rotation.x = Math.PI / 2; }
shade(7.4, 0.6, 0.6, 0.005, -2.47, -Math.PI / 2, Math.PI);
BLOCKS.push([0.6, -3.1, 7.4, 0.8], [0.6, -4.0, 7.4, 1]);
const seats = []; for (let i = 0; i < 6; i++) { const x = -2.4 + i * 1.2; if (Math.abs(x - 0.2) < 0.7) continue; seats.push([x + rnd() * 0.1, 0, -2.3 + rnd() * 0.08, rnd() * 6, 1.02]); BLOCKS.push([x, -2.3, 0.3, 0.3]); under(x, -2.3, 0.75); }
model("bar_chair_round_01", seats);

/* קיר הבקבוקים */
plank(6.0, 0.9, 0.42, DARKWOOD, 0.6, 0.45, -4.28); plank(6.1, 0.05, 0.48, WOOD, 0.6, 0.93, -4.27);
for (const x of [-2.35, -0.38, 1.58, 3.55]) plank(0.09, 1.72, 0.3, DARKWOOD, x, 1.8, -4.34); plank(6.1, 0.14, 0.36, DARKWOOD, 0.6, 2.7, -4.32);
const mirror = std({ color: 0x140f0c, roughness: 0.6, metalness: 0.2 }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.26), toneMapped: true });
put(new THREE.PlaneGeometry(5.8, 1.68), mirror, 0.6, 1.8, -4.47).castShadow = false;
const LABELS = drawing(512, 512, g => {                  // תוויות של משקאות שלא קיימים
  [["#e9dfc6", "#5a1a12", "OLD GATE"], ["#14110e", "#d3a653", "NEGEV 12"], ["#f2efe8", "#1c3a5c", "ARAK 50"], ["#7d1717", "#f0dcb0", "SHAKED"]].forEach(([bg, ink, t], i) => {
    const y = i * 128; g.fillStyle = bg; g.fillRect(0, y, 512, 128); g.fillStyle = ink; for (const x of [0, 256]) { g.fillRect(x + 52, y + 12, 152, 3); g.fillRect(x + 52, y + 112, 152, 3); g.font = "bold 30px Georgia"; g.textAlign = "center"; g.fillText(t, x + 128, y + 62); g.font = "13px Georgia"; g.fillText("RESERVE · 40% · 700ml", x + 128, y + 90); }
  }); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,40,20,${rnd() * 0.12})`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 4, 1); }
});
const shape = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 18), dummy = new THREE.Object3D(), tint = new THREE.Color();
const spirits = [shape([[0, 0], [0.036, 0], [0.039, 0.006], [0.039, 0.165], [0.034, 0.19], [0.016, 0.215], [0.0135, 0.23], [0.0135, 0.285], [0.016, 0.288], [0.016, 0.3], [0, 0.3]]), shape([[0, 0], [0.044, 0], [0.047, 0.008], [0.047, 0.12], [0.04, 0.15], [0.02, 0.17], [0.015, 0.18], [0.015, 0.225], [0.018, 0.228], [0.018, 0.25], [0, 0.25]])];
const inside_ = [shape([[0, 0.008], [0.034, 0.008], [0.034, 0.125], [0, 0.125]]), shape([[0, 0.008], [0.042, 0.008], [0.042, 0.09], [0, 0.09]])], capGeo = tube(0.016, 0.016, 0.032, 14);
const wineAt = [], fills = ["#5e2606", "#8a4a10", "#b9791f", "#3a1204", "#d9cda8", "#1d3a16"];
const bottleGlass = std({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.24, envMapIntensity: 2.2, depthWrite: false });
{
  const rows = [[], []]; for (let s = 0; s < 3; s++) {
    const y = 1.0 + s * 0.53; if (s) plank(5.9, 0.03, 0.27, WOOD, 0.6, y - 0.017, -4.33); if (s) { const strip = put(box(5.7, 0.008, 0.012), glow, 0.6, y - 0.036, -4.42); strip.castShadow = false; }
    for (let i = 0; i < 40; i++) { const x = -2.22 + i * 0.146 + rnd() * 0.03; if ([-2.35, -0.38, 1.58, 3.55].some(c => Math.abs(c - x) < 0.1) || rnd() < 0.12) continue; const z = -4.33 + (i % 2 ? 0.055 : -0.03) + rnd() * 0.02; if (s === 0 && i % 3 === 0 && wineAt.length < 12) wineAt.push([x, y - 0.045, z, rnd() * 6]); else rows[(i / 3 + s | 0) % 2].push([x, s ? y : y - 0.045, z]); } }
  rows.forEach((list, k) => {
    const glass = new THREE.InstancedMesh(spirits[k], bottleGlass, list.length), drink = new THREE.InstancedMesh(inside_[k], std({ roughness: 0.15, envMapIntensity: 1.4 }), list.length), cap = new THREE.InstancedMesh(capGeo, std({ roughness: 0.4, metalness: 0.5 }), list.length);
    const wraps = [0, 1, 2, 3].map(() => []);
    list.forEach(([x, y, z], i) => {
      const f = 0.55 + rnd() * 0.5, turn = rnd() * 0.8 - 0.4; dummy.position.set(x, y, z); dummy.rotation.set(0, turn, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); glass.setMatrixAt(i, dummy.matrix);
      dummy.scale.set(1, f, 1); dummy.updateMatrix(); drink.setMatrixAt(i, dummy.matrix); drink.setColorAt(i, tint.set(fills[rnd() * 6 | 0]).convertSRGBToLinear());
      dummy.scale.set(1, 1, 1); dummy.position.y = y + (k ? 0.245 : 0.295); dummy.updateMatrix(); cap.setMatrixAt(i, dummy.matrix); cap.setColorAt(i, tint.set(["#111111", "#8a6a2c", "#5a1210"][rnd() * 3 | 0]).convertSRGBToLinear());
      wraps[rnd() * 4 | 0].push([x, y + (k ? 0.065 : 0.09), z, turn]);
    });
    wraps.forEach((w, l) => { const g = new THREE.CylinderGeometry(k ? 0.0475 : 0.0395, k ? 0.0475 : 0.0395, k ? 0.07 : 0.09, 16, 1, true, -1.25, 2.5), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, 1 - (l + 1 - uv.getY(i)) / 4); const m = new THREE.InstancedMesh(g, std({ map: LABELS, roughness: 0.75 }), w.length); w.forEach(([x, y, z, t], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, t, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); scene.add(m); });
    glass.renderOrder = 2; scene.add(drink, cap, glass);
  });
}
pending_.push(gltf.loadAsync(HAVEN + "wine_bottles_01/wine_bottles_01.gltf").then(({ scene: s }) => {
  s.traverse(o => { if (o.isMesh && o.material.transmission) Object.assign(o.material, { transmission: 0, transparent: false, roughness: 0.08, envMapIntensity: 1.6, color: new THREE.Color(0x0b1208) }); });
  wineAt.forEach(([x, y, z, t], i) => { const b = s.children[i % s.children.length].clone(); b.position.set(x, y, z); b.rotation.y = t; scene.add(b); });
}));

/* כוסות בירה */
const foamArt = drawing(64, 64, g => { g.fillStyle = "#f3e6c8"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 500; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(255,255,245,.6)" : "rgba(170,130,70,.22)"; g.beginPath(); g.arc(rnd() * 64, rnd() * 64, 0.5 + rnd() * 2, 0, 7); g.fill(); } });
const beerArt = drawing(16, 128, g => { const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, "#e09a2a"); k.addColorStop(1, "#8a4a08"); g.fillStyle = k; g.fillRect(0, 0, 16, 128); });
const beer = std({ map: beerArt, roughness: 0.12, emissive: 0x6a3200, emissiveIntensity: 0.22, envMapIntensity: 1.5 }), foam = std({ map: foamArt, roughness: 0.95 }), mat_ = std({ map: drawing(128, 128, g => { g.fillStyle = "#cbb994"; g.fillRect(0, 0, 128, 128); g.strokeStyle = main; g.lineWidth = 9; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.strokeStyle = "rgba(80,50,20,.35)"; g.lineWidth = 4; g.beginPath(); g.arc(70, 58, 34, 0, 7); g.stroke(); }), roughness: 1 });
const pintGeo = shape([[0, 0.004], [0.029, 0.004], [0.029, 0], [0.032, 0.004], [0.033, 0.06], [0.04, 0.115], [0.0405, 0.13], [0.038, 0.155], [0.0365, 0.155], [0.0385, 0.13], [0.03, 0.06]]);
function pint(x, y, z, full = 0.8) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = x * 9; scene.add(g);
  put(tube(0.048, 0.048, 0.002, 28), mat_, 0, 0.001, 0, g).castShadow = false; under(0, 0, 0.17, 0.17, g, 0.0006);
  const h = 0.012 + 0.125 * full, r = 0.0285 + 0.0095 * full; put(tube(r, 0.027, h, 22), beer, 0, 0.006 + h / 2, 0, g).castShadow = false; put(tube(r + 0.0005, r, 0.004 + 0.012 * full, 22), foam, 0, 0.007 + h + 0.006 * full, 0, g).castShadow = false;
  const glass = put(pintGeo, bottleGlass, 0, 0.003, 0, g); glass.castShadow = false; glass.renderOrder = 3;
}
for (const [x, z, f] of [[-2.7, -2.85, 0.45], [-0.9, -2.88, 0.95], [1.1, -2.83, 0.7], [1.22, -2.93, 0.15], [2.72, -2.88, 0.9], [3.5, -2.86, 0.3]]) pint(x, 1.111, z, f);
{ /* ברזי הבירה */
  const t = new THREE.Group(); t.position.set(1.72, 1.11, -3.14); scene.add(t); put(tube(0.05, 0.06, 0.02), CHROME, 0, 0.01, 0, t); put(tube(0.034, 0.038, 0.32), CHROME, 0, 0.17, 0, t); const bar_ = put(tube(0.034, 0.034, 0.5), CHROME, 0, 0.34, 0, t); bar_.rotation.z = Math.PI / 2; for (const x of [-0.25, 0.25]) put(new THREE.SphereGeometry(0.034, 18, 12), CHROME, x, 0.34, 0, t);
  [main, "#1a1a1a", second].forEach((c, i) => { const x = -0.17 + i * 0.17; const s = put(tube(0.011, 0.014, 0.1), CHROME, x, 0.3, 0.07, t); s.rotation.x = 0.35; const h = put(tube(0.017, 0.01, 0.15), std({ color: new THREE.Color(c).multiplyScalar(0.75), roughness: 0.3 }), x, 0.45, 0.03, t); h.rotation.x = -0.12; }); plank(0.6, 0.012, 0.16, METAL, 0, 0.006, 0.15, t);
  const cloth_ = put(new THREE.PlaneGeometry(0.28, 0.2, 10, 8), std({ color: 0x9a948a, roughness: 1, side: THREE.DoubleSide }), -0.42, 0.012, 0.1, t); cloth_.rotation.set(-Math.PI / 2, 0, 0.5); const p = cloth_.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin(p.getX(i) * 31 + p.getY(i) * 17)) * 0.014); cloth_.geometry.computeVertexNormals();
}

/* ---------- שולחנות ---------- */
const HIGH = [[-3.75, 2.35], [3.35, 2.65], [-4.3, -0.55]];
model("round_wooden_table_01", HIGH.map(([x, z], i) => [x, 0, z, i * 1.3, 0.62, 1.08, 0.62]));
for (const [x, z] of HIGH) { BLOCKS.push([x, z, 0.62, 0.62]); under(x, z, 1.2); pint(x - 0.15, 1.082, z + 0.12, 0.8); pint(x + 0.17, 1.082, z - 0.06, 0.4); }
model("metal_stool_01", [[-4.62, 0, 2.6, 0.4, 0.88], [4.1, 0, 3.05, 2, 0.88], [-5.2, 0, -0.75, 1, 0.88]]); for (const [x, z] of [[-4.62, 2.6], [4.1, 3.05], [-5.2, -0.75]]) { BLOCKS.push([x, z, 0.25, 0.25]); under(x, z, 0.65); }
model("wooden_table_02", [[2.6, 0, -1.55, 0, 1.32, 1.12, 0.9]], (o, m) => { m.color.set(0x8a6f5c); }); BLOCKS.push([2.6, -1.55, 1.5, 0.62]); under(2.6, -1.55, 2.1, 1.1);
model("wine_barrel_01", [[5.45, 0, -3.95, 0.4], [5.5, 0, 3.85, 2]]); model("plastic_crate_02", [[4.75, 0, -4.15, 0.12], [4.77, 0.24, -4.13, 0.2], [4.85, 0, 4.1, 1.7]], (o, m) => { m.color.set(0x77706a); });
for (const [x, z, r] of [[5.45, -3.95, 1.1], [5.5, 3.85, 1.1], [4.75, -4.15, 0.8], [4.85, 4.1, 0.8]]) { under(x, z, r); BLOCKS.push([x, z, r * 0.6, r * 0.6]); }
model("side_table_tall_01", [[-5.65, 0, 1.55, 0, 1.1]]); under(-5.65, 1.55, 0.6); pint(-5.65, 0.837, 1.55, 0.2); BLOCKS.push([-5.65, 1.55, 0.35, 0.35]);

/* ---------- בדים של הקבוצה ---------- */
const weave = drawing(256, 256, g => { const d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const x = i % 256, y = i >> 8, v = 128 + ((x + (y >> 1)) % 4 < 2 ? 26 : -26) + ((y % 4) < 2 ? 14 : -14) + rnd() * 34 - 17; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); }, false);
const soft = (hex, k = 0.8) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
function dirt(g, w, h, n = 1500) { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.6 ? `rgba(0,0,0,${rnd() * 0.09})` : `rgba(255,240,220,${rnd() * 0.05})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 26, 1 + rnd() * 5); } }
const flagArt = drawing(1024, 1024, g => { g.fillStyle = soft(main); g.fillRect(0, 0, 1024, 1024); g.fillStyle = soft(second); g.fillRect(0, 0, 90, 1024); g.fillRect(934, 0, 90, 1024); });
const skinArt = drawing(512, 512, g => { g.fillStyle = "#d3c8b2"; g.fillRect(0, 0, 512, 512); });
const fabric = o => { const w = weave.clone(); w.needsUpdate = true; w.repeat.set(9, 9); return std({ roughness: 1, bumpMap: w, bumpScale: 0.0012, side: THREE.DoubleSide, envMapIntensity: 0.5, ...o }); };
const sticker = drawing(256, 256, () => {}), STICK = std({ map: sticker, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3 });
function dressRoom() {                                   // אחרי שהסמל של השחקן נטען
  const art = badge(), g = flagArt.image.getContext("2d"), g2 = skinArt.image.getContext("2d"), g3 = sticker.image.getContext("2d");
  if (art) { g.drawImage(art, 130, 130, 764, 764); g2.globalAlpha = 0.85; g2.drawImage(art, 56, 56, 400, 400); g2.globalAlpha = 1; g3.drawImage(art, 4, 4, 248, 248); }
  else { g3.fillStyle = main; g3.fillRect(20, 80, 216, 96); g3.fillStyle = "#fff"; g3.font = "900 44px Arial"; g3.textAlign = "center"; g3.fillText(look.print, 128, 144, 200); }
  dirt(g, 1024, 1024); const k = g2.createRadialGradient(256, 256, 10, 256, 256, 150); k.addColorStop(0, "rgba(70,55,40,.42)"); k.addColorStop(1, "rgba(70,55,40,0)"); g2.fillStyle = k; g2.fillRect(0, 0, 512, 512); dirt(g2, 512, 512, 500);
  for (const t of [flagArt, skinArt, sticker]) t.needsUpdate = true;
}
const clothGeo = new THREE.PlaneGeometry(2.3, 2.1, 50, 40); { const p = clothGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), low = (1.05 - y) / 2.1, pull = Math.abs(Math.sin(x * 2.73)); p.setZ(i, 0.05 + low * (Math.sin(x * 6 + Math.sin(y * 2) * 0.6) * 0.045 + Math.sin(x * 14.5 + y * 1.3) * 0.014)); p.setY(i, y - (1 - low) * (1 - pull) * 0.05); } clothGeo.computeVertexNormals(); }
const banner = put(clothGeo, fabric({ map: flagArt }), ROOM.w / 2 - 0.09, 1.95, 1.0); banner.rotation.y = -Math.PI / 2;
/* צעיפים סרוגים עם פרנזים */
const scarfArt = [ORGS[team][0] || CITY[team], CITY[team], "ULTRAS", "תמיד איתכם"].map((text, k) => drawing(1024, 128, g => {
  const a = k % 2 ? soft(second, 0.82) : soft(main, 0.78), b = k % 2 ? soft(main, 0.78) : soft(second, 0.82); g.fillStyle = a; g.fillRect(40, 0, 944, 128); g.fillStyle = b;
  for (const x of [70, 118, 166, 830, 878, 926]) g.fillRect(x, 0, 24, 128); g.fillRect(210, 8, 604, 6); g.fillRect(210, 114, 604, 6);
  g.font = "900 82px 'Segoe UI Black', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillText(text, 512, 68, 560);
  for (let y = 0; y < 128; y += 3) { g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(40, y, 944, 1); } for (let x = 40; x < 984; x += 4) { g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(x, 0, 1, 128); }
  for (let y = 1; y < 128; y += 5) { g.fillStyle = y % 2 ? a : b; g.fillRect(4 + rnd() * 10, y, 40, 3); g.fillRect(980, y, 28 + rnd() * 12, 3); }
}));
function scarf(k, x, y, z, ry, tilt, sag) {
  const geo = new THREE.PlaneGeometry(1.42, 0.18, 40, 5), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.71, v = p.getY(i); p.setY(i, v * (1 - 0.1 * Math.cos(u * 5)) + (u * u - 1) * sag); p.setZ(i, 0.02 + Math.sin(u * 7 + k) * 0.012 + Math.sin(v * 60) * 0.005); } geo.computeVertexNormals();
  put(geo, fabric({ map: scarfArt[k % 4], alphaTest: 0.5 }), x, y, z).rotation.set(0, ry, tilt);
}
[[-2.35, 2.18], [-0.75, 2.24], [0.9, 2.2], [2.5, 2.23], [4.1, 2.19]].forEach(([x, y], i) => { scarf(i, x, y, ROOM.d / 2 - 0.02, Math.PI, 0.03 * (i % 3 - 1), 0.05 + (i % 3) * 0.02); });
[[3.4, 2.32], [3.35, 2.1], [2.05, 2.55], [-2.05, 2.5], [-3.5, 2.42], [-3.45, 2.2]].forEach(([z, y], i) => scarf(i + 1, -ROOM.w / 2 + 0.02, y, z, Math.PI / 2, 0.04 * (i % 3 - 1), 0.05));
[[-2.6, 2.4], [3.2, 2.35], [3.25, 2.12]].forEach(([z, y], i) => scarf(i, ROOM.w / 2 - 0.02, y, z, -Math.PI / 2, 0.03 * (i % 2 ? 1 : -1), 0.06));
/* מדבקות: על החיפוי, הבר והדלת */
const stick = (x, y, z, ry, s) => { const m = put(new THREE.PlaneGeometry(s, s), STICK, x, y, z); m.rotation.set(0, ry, rnd() - 0.5, "YXZ"); m.castShadow = false; };
for (let i = 0; i < 7; i++) stick(-2.95 + 0.789 * ([1, 2, 2, 4, 5, 7, 8][i] + 0.35 + rnd() * 0.3), 0.35 + (i % 3) * 0.19, -2.793, 0, 0.11 + rnd() * 0.07);
for (let i = 0; i < 9; i++) stick(-3 + rnd() * 8, 0.3 + rnd() * 0.45, ROOM.d / 2 - 0.045, Math.PI, 0.09 + rnd() * 0.09); for (const [x, y, s] of [[-4.0, 0.6, 0.17], [-4.36, 0.42, 0.11], [-3.8, 1.75, 0.1]]) stick(x, y, ROOM.d / 2 - 0.085, Math.PI, s);
/* תמונות ישנות של אצטדיונים */
pending_.push(gltf.loadAsync(HAVEN + "hanging_picture_frame_01/hanging_picture_frame_01.gltf").then(({ scene: s }) => {
  [[-1.55, 1.52, 0], [-0.85, 1.56, 1], [0.15, 1.5, 2], [1.75, 1.54, 3], [2.45, 1.5, 1], [3.6, 1.55, 0]].forEach(([x, y, k], i) => {
    const f = s.clone(); f.traverse(o => { if (!o.isMesh) return; if (/glass/.test(o.material.name)) o.visible = false; if (/artwork/.test(o.material.name)) { const map = photo(`assets/bar/photo${k + 1}.jpg`); map.flipY = false; const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv.clone(); for (let n = 0; n < p.count; n++) uv.setXY(n, (p.getX(n) + 0.26) / 0.52, 1 - (p.getY(n) + 0.38) / 0.76); o.geometry = o.geometry.clone(); o.geometry.setAttribute("uv", uv); o.material = std({ map, roughness: 0.22, envMapIntensity: 1.2 }); } });
    f.position.set(x, y, ROOM.d / 2 - 0.02); f.rotation.set(0, Math.PI, (i % 3 - 1) * 0.012); f.scale.setScalar(0.82); scene.add(f); });
}));

/* ---------- שלט ניאון וטלוויזיה ---------- */
const neonArt = drawing(1024, 320, g => { g.clearRect(0, 0, 1024, 320); g.font = "900 220px 'Segoe UI', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.lineJoin = "round"; for (const [w, c, b] of [[13, main, 60], [9, main, 22], [4, "#fff4ea", 3]]) { g.lineWidth = w; g.strokeStyle = c; g.shadowColor = main; g.shadowBlur = b; g.strokeText("היציע", 512, 160); } });
const neonBack = put(box(1.9, 0.62, 0.03), std({ color: 0x0a0a0c, roughness: 0.95, envMapIntensity: 0.2 }), -4.35, 2.3, -ROOM.d / 2 + 0.05); neonBack.castShadow = false;
const neon = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.61), new THREE.MeshBasicMaterial({ map: neonArt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); neon.position.set(-4.35, 2.3, -ROOM.d / 2 + 0.085); scene.add(neon);
const tv = document.createElement("canvas"); tv.width = 640; tv.height = 360; const tvArt = new THREE.CanvasTexture(tv); tvArt.encoding = THREE.sRGBEncoding;
const pitch = new Image(); pending_.push(new Promise((ok, no) => { pitch.onload = ok; pitch.onerror = no; pitch.src = "assets/bar/tv.jpg"; }));
put(box(0.05, 0.84, 1.46), BLACK, -ROOM.w / 2 + 0.1, 1.95, 0.3); put(box(0.08, 0.2, 0.3), METAL, -ROOM.w / 2 + 0.04, 1.95, 0.3);
const tvFace = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.8), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.18, emissive: 0xffffff, emissiveMap: tvArt, emissiveIntensity: 0.85 })); tvFace.position.set(-ROOM.w / 2 + 0.128, 1.95, 0.3); tvFace.rotation.y = Math.PI / 2; scene.add(tvFace);
let tvClock = 0;
function television() {                                  // לפני המשחק: האצטדיון מתחמם, מצלמה זזה לאט
  const g = tv.getContext("2d"), z = 1.18 + Math.sin(tvClock * 0.05) * 0.1, x = (z - 1) * 320 * (1 + Math.sin(tvClock * 0.09)); g.drawImage(pitch, -x, -(z - 1) * 170, 640 * z, 360 * z);
  g.fillStyle = "rgba(8,14,26,.5)"; g.fillRect(0, 0, 640, 360); g.direction = "rtl"; g.textAlign = "right"; g.fillStyle = main; g.fillRect(20, 292, 600, 42); g.fillStyle = "rgba(10,12,18,.92)"; g.fillRect(20, 292, 500, 42); g.fillStyle = "#fff"; g.font = "bold 22px Arial"; g.fillText(`${team} · מחר 20:00`, 505, 320); g.textAlign = "center"; g.fillText("ישיר", 570, 320); tvArt.needsUpdate = true;
}

/* ---------- התוף והחפצים ---------- */
const DRUM = { hit: 0 };
const drumBox = new THREE.Group(); drumBox.position.set(5.0, 0.72, -0.95); drumBox.rotation.y = -Math.PI / 2 + 0.35; scene.add(drumBox);
const shellArt = drawing(512, 128, g => { g.fillStyle = soft(main, 0.62); g.fillRect(0, 0, 512, 128); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "0,0,0" : "255,230,200"},${rnd() * 0.12})`; g.fillRect(rnd() * 512, rnd() * 128, 10 + rnd() * 90, 1); } });
put(new THREE.CylinderGeometry(0.42, 0.42, 0.42, 48, 1, true), std({ map: shellArt, roughness: 0.35 }), 0, 0, 0, drumBox).rotation.x = Math.PI / 2;
const drumSkin = put(new THREE.CircleGeometry(0.41, 48), std({ map: skinArt, roughness: 0.75 }), 0, 0, 0.212, drumBox);
for (const z of [-0.2, 0.2]) { const h = put(new THREE.CylinderGeometry(0.432, 0.432, 0.045, 48, 1, true), std({ color: 0xb9bcc2, roughness: 0.3, metalness: 1, side: THREE.DoubleSide }), 0, 0, z, drumBox); h.rotation.x = Math.PI / 2; }
for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; const l = put(tube(0.007, 0.007, 0.4), CHROME, Math.cos(a) * 0.445, Math.sin(a) * 0.445, 0, drumBox); l.rotation.x = Math.PI / 2; put(box(0.035, 0.035, 0.06), CHROME, Math.cos(a) * 0.435, Math.sin(a) * 0.435, 0, drumBox).rotation.z = a; }
for (const x of [-0.27, 0.27]) for (const s of [-1, 1]) { const leg = put(tube(0.013, 0.013, 0.72), METAL, x, -0.44, s * 0.12, drumBox); leg.rotation.x = -s * 0.42; } under(5.0, -0.95, 1.3); BLOCKS.push([5.0, -0.95, 0.7, 0.8]);
const ITEMS = {};
function item(id, name, labelText, mesh, x, y, z, height, extra) {
  mesh.position.set(x, y, z); scene.add(mesh);
  const pick = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial()); pick.position.set(x, y + 0.1, z); pick.visible = false; scene.add(pick);
  pick.userData.item = ITEMS[id] = { name, label: labelText, mesh, x, z, height, pick, ...extra };
}
{
  /* גליל בד: בחוץ הצד האחורי של הבד, עם צבע שמציץ, וחבלים */
  const rollArt = drawing(1024, 256, g => { g.fillStyle = soft(main, 0.55); g.fillRect(0, 0, 1024, 256); g.fillStyle = soft(second, 0.6); g.fillRect(0, 196, 1024, 60); g.fillStyle = soft(second, 0.6); g.font = "900 190px Arial"; g.fillText("ULTRAS", 160, 160); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * 0.16})`; g.fillRect(rnd() * 1024, 0, 1 + rnd() * 5, 256); } dirt(g, 1024, 256); });
  rollArt.center.set(0.5, 0.5); rollArt.rotation = Math.PI / 2;
  const spiral = drawing(256, 256, g => { g.fillStyle = "#8d8371"; g.fillRect(0, 0, 256, 256); g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 60; a += 0.1) g.lineTo(128 + Math.cos(a) * a * 2.1, 128 + Math.sin(a) * a * 2.1); g.strokeStyle = "#2c2620"; g.stroke(); });
  const geo = new THREE.CylinderGeometry(0.105, 0.105, 1.25, 40, 40), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), tie = Math.min(Math.abs(y - 0.35), Math.abs(y + 0.35)), k = 1 - 0.13 * Math.exp(-tie * tie * 300) + Math.sin(a * 3 + y * 5) * 0.03 + Math.sin(a * 7 + y * 13) * 0.012; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.93); } geo.computeVertexNormals();
  const roll = new THREE.Group(), body = put(geo, [fabric({ map: rollArt }), fabric({ map: spiral }), fabric({ map: spiral })], 0, 0, 0, roll); body.rotation.z = Math.PI / 2; for (const x of [-0.35, 0.35]) for (const s of [-0.008, 0.008]) put(new THREE.TorusGeometry(0.095, 0.006, 6, 28), std({ color: 0x6d5a3c, roughness: 1 }), x + s, 0, 0, roll).rotation.y = Math.PI / 2;
  roll.rotation.y = 0.5; item("cloth", "הבד של התפאורה", "להרים את הבד", roll, -1.6, 0.1, 3.75, 0.6);
  const beater = new THREE.Group(); for (const s of [-1, 1]) { const stick_ = put(tube(0.009, 0.013, 0.36), COUNTER, s * 0.05, 0, 0, beater); stick_.rotation.set(Math.PI / 2, 0, s * 0.18); const h = put(new THREE.SphereGeometry(0.036, 20, 14), fabric({ color: 0xb9ae98 }), s * 0.085, 0.01, -0.18, beater); h.scale.set(1, 0.9, 1.15); }
  item("beater", "תוף", "לקחת את מקלות התוף", beater, 2.15, 0.927, -1.4, 1.25, { role: "תוף" });
  const flag = new THREE.Group(); for (let i = 0; i < 5; i++) { const g = new THREE.BoxGeometry(0.34 - i * 0.006, 0.017, 0.25 - i * 0.005, 12, 1, 10), q = g.attributes.position; for (let n = 0; n < q.count; n++) q.setY(n, q.getY(n) + Math.sin(q.getX(n) * 19 + i * 2) * 0.004 + Math.sin(q.getZ(n) * 23 + i) * 0.003); g.computeVertexNormals(); put(g, fabric(i === 4 ? { map: flagArt } : { color: new THREE.Color(i % 2 ? soft(second, 0.7) : soft(main, 0.7)).convertSRGBToLinear() }), rnd() * 0.012, i * 0.018, rnd() * 0.012, flag); }
  item("flag", "דגל", "לקחת את הדגל", flag, 2.6, 0.913, -1.38, 1.25, { role: "דגל" });
  const horn = new THREE.Group(), white = std({ color: 0xc9c6be, roughness: 0.45, side: THREE.DoubleSide }), bell = put(new THREE.LatheGeometry([[0.028, 0], [0.034, 0.05], [0.045, 0.11], [0.066, 0.17], [0.1, 0.215], [0.108, 0.222], [0.106, 0.226]].map(p => new THREE.Vector2(...p)), 36), white, 0, 0.11, 0, horn); bell.rotation.x = Math.PI / 2; put(new THREE.CircleGeometry(0.062, 28), BLACK, 0, 0.11, 0.165, horn); put(new THREE.SphereGeometry(0.026, 18, 12), white, 0, 0.11, 0.17, horn).scale.z = 0.7;
  const back_ = put(tube(0.044, 0.05, 0.1), std({ color: new THREE.Color(soft(main, 0.7)).convertSRGBToLinear(), roughness: 0.5 }), 0, 0.11, -0.045, horn); back_.rotation.x = Math.PI / 2; put(tube(0.047, 0.047, 0.012), BLACK, 0, 0.11, -0.1, horn).rotation.x = Math.PI / 2; const grip = put(box(0.028, 0.11, 0.04), BLACK, 0, 0.045, -0.04, horn); grip.rotation.x = 0.12; put(box(0.012, 0.03, 0.012), CHROME, 0, 0.065, -0.012, horn); put(new THREE.TorusGeometry(0.06, 0.004, 6, 20, 3), BLACK, 0.04, 0.05, -0.06, horn);
  horn.rotation.y = -0.4; item("horn", "מגפון", "לקחת את המגפון", horn, 3.05, 0.908, -1.45, 1.3, { role: "מגפון" });
}

/* ---------- תאורה: מעט מנורות חמות, והרבה חושך ביניהן ---------- */
scene.add(new THREE.HemisphereLight(0xffcfa0, 0x20130c, 0.1));
const key = new THREE.SpotLight(0xffb872, 38, 13, 1.12, 0.9, 2); key.position.set(0.35, 3.9, 0.7); key.target.position.set(0.1, 0, -0.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; key.shadow.camera.near = 1.2; scene.add(key, key.target);
const halo = drawing(128, 128, g => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, "rgba(255,214,150,.9)"); k.addColorStop(0.12, "rgba(255,180,100,.42)"); k.addColorStop(0.4, "rgba(255,150,70,.1)"); k.addColorStop(1, "rgba(255,140,60,0)"); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
function shine(x, y, z, size, color = 0xffffff, power = 0.5) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, opacity: power, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, y, z); s.scale.setScalar(size); scene.add(s); return s; }
const LAMPS = [[-1.5, -2.7, 0], [0.7, -2.7, 0], [2.9, -2.7, 0], [-3.75, 2.2, 15], [3.35, 2.5, 7], [2.6, -1.35, 0], [-4.3, -0.5, 0]];
model("hanging_industrial_lamp", LAMPS.map(([x, z], i) => [x, ROOM.h + 0.02, z, i * 1.7, 0.72, 0.78]), (o, m) => { o.castShadow = false; if (/glass/.test(m.name)) { m.opacity = 0.9; m.color.set(0xffd9a0); m.emissive.set(0xffb765); m.emissiveIntensity = 1.3; m.emissiveMap = null; } else { m.color.set(0x8d867a); } });
for (const [x, z, power] of LAMPS) { shine(x, ROOM.h - 0.93, z, 1.15, 0xffffff, 0.55); if (power) { const l = new THREE.SpotLight(0xffb469, power, 6, 1.15, 0.85, 2); l.position.set(x, ROOM.h - 0.95, z); l.target.position.set(x, 0, z); scene.add(l, l.target); } }
const shelfLight = new THREE.PointLight(0xff9a4c, 9, 5, 2); shelfLight.position.set(0.7, 1.95, -3.5); scene.add(shelfLight);
const neonLight = new THREE.PointLight(main, 9, 5, 2); neonLight.position.set(-4.3, 2.2, -3.8); scene.add(neonLight);
const WALL_LAMPS = [[-2.95, 1.85, ROOM.d / 2 - 0.02, Math.PI], [0.95, 1.6, ROOM.d / 2 - 0.02, Math.PI], [4.6, 1.6, ROOM.d / 2 - 0.02, Math.PI], [ROOM.w / 2 - 0.02, 1.7, -2.6, -Math.PI / 2], [-ROOM.w / 2 + 0.02, 1.7, -2.6, Math.PI / 2]];
model("industrial_wall_lamp", WALL_LAMPS.map(p => [...p, 0.62]), (o, m) => { o.castShadow = false; if (/glass/.test(m.name)) { m.color.set(0xffd2a0); m.opacity = 0.95; m.emissive.set(0xffab5c); m.emissiveIntensity = 1.3; m.emissiveMap = null; } });
for (const [x, y, z] of WALL_LAMPS) shine(x * 0.985, y, z * 0.98, 1.5, 0xffffff, 0.42);
function lightFromRoom() {                               // האור שחוזר מהקירות, והשתקפויות במתכת ובזכוכית
  television(); const hidden = scene.children.filter(o => o.isGroup && o.getObjectByName("Bip01")); hidden.forEach(o => { o.visible = false; });
  const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(0.1, 30, cube); eye.position.set(0, 1.6, 0.4); scene.add(eye);
  const mapping = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; eye.update(renderer, scene); renderer.toneMapping = mapping; scene.remove(eye);
  scene.environment = pm.fromCubemap(cube.texture).texture; pm.dispose(); cube.dispose(); hidden.forEach(o => { o.visible = true; });
}
/* מאחד את כל מה שלא זז לכמה גושים לפי חומר, כדי שכרטיס המסך יצייר הכול מהר */
function settleRoom() {
  const moving = new Set([drumBox, drumSkin, neon, tvFace, ...Object.values(ITEMS).map(i => i.mesh)]), groups = new Map(), gone = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  scene.updateMatrixWorld(true);
  (function visit(o) {
    if (moving.has(o) || !o.visible || (o.isGroup && o.getObjectByName("Bip01"))) return;   // בלי האנשים
    if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.geometry.attributes.uv) {
      const k = o.material.uuid + o.castShadow + o.receiveShadow + o.renderOrder; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o);
    }
    o.children.forEach(visit);
  })(scene);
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
    const m = new THREE.Mesh(g, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; scene.add(m);
  }
  scene.traverse(o => { if (o.isMesh) o.renderOrder = [FLOOR, BRICK, PLASTER].includes(o.material) ? 5 : [WOOD, DARKWOOD].includes(o.material) ? 3 : o.renderOrder; });   // קודם מה שקרוב, כדי לא לצייר קיר שמוסתר
  gone.forEach(o => o.children.length ? (o.geometry = new THREE.BufferGeometry(), o.visible = true) : o.removeFromParent());
}
const roomReady = Promise.all(pending_).then(settleRoom);
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
let tvTime = 0, flicker = 0, odd = 0;
function liveRoom(dt) {
  if (odd++ % 2) renderer.shadowMap.needsUpdate = true;  // הצללים מתעדכנים בכל תמונה שנייה, לא רואים הבדל
  tvTime += dt; tvClock += dt; if (tvTime > 0.1 && pitch.complete) { tvTime = 0; television(); }
  flicker -= dt; if (flicker < -9) flicker = 0.25; const on = flicker > 0 && Math.random() < 0.5 ? 0.35 : 1; neon.material.opacity = on; neonLight.intensity = 9 * on;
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
