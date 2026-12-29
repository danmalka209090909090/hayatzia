/* הבר עצמו: חדר, רהיטים, תאורה, חפצים וצלילי הרקע. נבנה מעל world.js.
   חומרים ורהיטים מצולמים מ־Poly Haven (CC0). שאר הדברים והצלילים נוצרים בקוד */
"use strict";
const ROOM = { w: 12, d: 9, h: 3.1 };
const BLOCKS = [];                                       // מה שאי אפשר ללכת דרכו: מרכז, רוחב ועומק
const BRICK = scanned("red_brick_03", { color: 0x9a8578, envMapIntensity: 0.6 });
const FLOOR = scanned("old_wood_floor", { color: 0xc9a88c, roughness: 0.62 });
const WOOD = scanned("wood_table_worn", { color: 0x8a6a55, roughness: 0.85 });
const DARKWOOD = Object.assign(WOOD.clone(), { color: new THREE.Color(0x40352e) });
const COUNTER = Object.assign(WOOD.clone(), { color: new THREE.Color(0xa87f62), roughness: 0.42 });
const PLASTER = scanned("worn_plaster_wall", { color: 0x2b2520 });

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
const mirror = new THREE.MeshBasicMaterial({ map: drawing(1024, 296, g => {   // מראה ישנה וכהה: כתמי אור חמים מתחת למדפים, ובבואה מטושטשת של הבקבוקים
  const k = g.createLinearGradient(0, 0, 0, 296); [[0, "#0c0705"], [0.3, "#3a1d0d"], [0.36, "#120a06"], [0.62, "#40200e"], [0.68, "#120a06"], [1, "#070403"]].forEach(c => k.addColorStop(...c)); g.fillStyle = k; g.fillRect(0, 0, 1024, 296); g.filter = "blur(7px)";
  for (let i = 0; i < 90; i++) { g.fillStyle = ["rgba(150,80,30,.3)", "rgba(20,8,4,.6)", "rgba(190,120,50,.2)", "rgba(110,20,20,.3)"][i % 4]; const s = i % 3; g.fillRect(rnd() * 1024, s * 98 + 34 + rnd() * 10, 12 + rnd() * 12, 58); } g.filter = "none"; dirt(g, 1024, 296, 500);
}) }), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.26), toneMapped: true });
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
const flagArt = drawing(1024, 1024, g => { g.fillStyle = soft(main); g.fillRect(0, 0, 1024, 1024); g.fillStyle = soft(second); g.fillRect(0, 0, 90, 1024); g.fillRect(934, 0, 90, 1024); });
const skinArt = drawing(512, 512, g => { g.fillStyle = "#d3c8b2"; g.fillRect(0, 0, 512, 512); });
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
for (let i = 0; i < 7; i += 3) stick(-2.95 + 0.789 * ([1, 2, 2, 4, 5, 7, 8][i] + 0.35 + rnd() * 0.3), 0.35 + (i % 3) * 0.19, -2.793, 0, 0.11 + rnd() * 0.07);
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
const pitch = new Image(); pending_.push(new Promise((ok, no) => { pitch.onload = ok; pitch.onerror = no; pitch.src = "assets/bar/tv.webp"; }));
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
scene.add(new THREE.HemisphereLight(0xffc48c, 0x1a0f0a, 0.05));
const key = new THREE.SpotLight(0xffb06a, 17, 13, 1.12, 0.9, 2); key.position.set(0.35, 3.9, 0.7); key.target.position.set(0.1, 0, -0.7); key.castShadow = true; key.shadow.mapSize.set(DEVICE.shadow, DEVICE.shadow); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; key.shadow.camera.near = 1.2; scene.add(key, key.target);
const LAMPS = [[-1.5, -2.7, 0], [0.7, -2.7, 0], [2.9, -2.7, 0], [-3.75, 2.2, 15], [3.35, 2.5, 7], [2.6, -1.35, 0], [-4.3, -0.5, 0]];
model("hanging_industrial_lamp", LAMPS.map(([x, z], i) => [x, ROOM.h + 0.02, z, i * 1.7, 0.72, 0.78]), (o, m) => { o.castShadow = false; if (/glass/.test(m.name)) { m.opacity = 0.9; m.color.set(0xffd9a0); m.emissive.set(0xffb765); m.emissiveIntensity = 1.3; m.emissiveMap = null; } else { m.color.set(0x8d867a); } });
for (const [x, z, power] of LAMPS) { shine(x, ROOM.h - 0.93, z, 1.15, 0xffffff, 0.55); if (power) { const l = new THREE.SpotLight(0xffb469, power, 6, 1.15, 0.85, 2); l.position.set(x, ROOM.h - 0.95, z); l.target.position.set(x, 0, z); scene.add(l, l.target); } }
const shelfLight = new THREE.PointLight(0xff9a4c, 8, 5.5, 2); shelfLight.position.set(0.7, 1.95, -3.5); scene.add(shelfLight);
const neonLight = new THREE.PointLight(main, 15, 6, 2); neonLight.position.set(-4.3, 2.2, -3.8); scene.add(neonLight);
const WALL_LAMPS = [[-2.95, 1.85, ROOM.d / 2 - 0.02, Math.PI], [0.95, 1.6, ROOM.d / 2 - 0.02, Math.PI], [4.6, 1.6, ROOM.d / 2 - 0.02, Math.PI], [ROOM.w / 2 - 0.02, 1.7, -2.6, -Math.PI / 2], [-ROOM.w / 2 + 0.02, 1.7, -2.6, Math.PI / 2]];
model("industrial_wall_lamp", WALL_LAMPS.map(p => [...p, 0.62]), (o, m) => { o.castShadow = false; if (/glass/.test(m.name)) { m.color.set(0xffd2a0); m.opacity = 0.95; m.emissive.set(0xffab5c); m.emissiveIntensity = 1.3; m.emissiveMap = null; } });
for (const [x, y, z] of WALL_LAMPS) shine(x * 0.985, y, z * 0.98, 1.5, 0xffffff, 0.42);
const lightFromRoom = () => { television(); return lightAround(30, 1.6); };   // האור שחוזר מהקירות, והשתקפויות במתכת ובזכוכית
const roomReady = Promise.all(pending_).then(() => settleRoom([drumBox, drumSkin, neon, tvFace, ...Object.values(ITEMS).map(i => i.mesh)], [FLOOR, BRICK, PLASTER], [WOOD, DARKWOOD]));
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
let tvTime = 0, flicker = 0, odd = 0;
function liveRoom(dt) {
  if (odd++ % (DEVICE.light ? 4 : 2) === 1) renderer.shadowMap.needsUpdate = true;  // הצללים מתעדכנים בכל תמונה שנייה, לא רואים הבדל
  tvTime += dt; tvClock += dt; if (tvTime > 0.1 && pitch.complete) { tvTime = 0; television(); }
  flicker -= dt; if (flicker < -9) flicker = 0.25; const on = flicker > 0 && Math.random() < 0.5 ? 0.35 : 1; neon.material.opacity = on; neonLight.intensity = 15 * on;
  DRUM.hit = Math.max(0, DRUM.hit - dt * 5); drumSkin.position.z = 0.212 - Math.sin(DRUM.hit * 9) * 0.012 * DRUM.hit; drumBox.scale.setScalar(1 + DRUM.hit * 0.025);
}

function barSounds() {
  for (const [f, q, v, speed] of [[260, 1.1, 0.05, 0.31], [520, 1.6, 0.035, 0.47], [980, 2.2, 0.014, 0.73]]) {       // המולה של אנשים
    const s = audio.createBufferSource(), b = audio.createBiquadFilter(), g = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain();
    s.buffer = noise; s.loop = true; b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; g.gain.value = v; l.frequency.value = speed * 5; lg.gain.value = v * 0.45; l.connect(lg).connect(g.gain); s.connect(b).connect(g).connect(master); s.start(0, Math.random() * 3); l.start();
  }
  (function clink() { setTimeout(() => { if (Math.random() < 0.7) for (const f of [2900, 4350, 6100]) tone(f * (0.95 + Math.random() * 0.1), 0.012, 0.18, "sine"); clink(); }, 4000 + Math.random() * 7000); })();
}
