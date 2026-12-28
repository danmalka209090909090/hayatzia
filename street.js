/* הרחוב של הצעדה. נבנה מעל world.js, ובכל צעדה נבנה אחרת: בניינים, חנויות, שעה ומזג אוויר.
   חומרים ורהיטי רחוב מצולמים מ־Poly Haven (CC0). הבניינים, השלטים והאצטדיון נבנים בקוד */
"use strict";
seed = 1 + Math.floor(Math.random() * 2e9);              // רחוב חדש בכל פעם
const choose_ = list => list[Math.floor(rnd() * list.length)];
const SKY = { dusk: { name: "שעת בין ערביים", top: "#16223f", mid: "#4a4a6e", low: "#d98a5c", fog: 0x4b4456, density: 0.0125, fill: 1.15, sky: 0x8a93c8, wet: 0, exposure: 0.95 },
  night: { name: "לילה", top: "#04060d", mid: "#0c1220", low: "#2f2a34", fog: 0x15151d, density: 0.0165, fill: 0.42, sky: 0x5a6a9c, wet: 0, exposure: 1.05 },
  rain: { name: "אחרי הגשם", top: "#07090f", mid: "#141a26", low: "#3a3438", fog: 0x1c1e27, density: 0.02, fill: 0.5, sky: 0x66749a, wet: 1, exposure: 1.05 } };
const weather = new URLSearchParams(location.search).get("sky") in SKY ? new URLSearchParams(location.search).get("sky") : ["dusk", "night", "rain"][Math.random() * 3 | 0], AIR = SKY[weather];
const START = 6, END = -138, ROAD = 4.1, WALK = 7.1;     // תחילת הרחוב, השער, חצי רוחב הכביש, קו הבניינים
renderer.toneMappingExposure = AIR.exposure; quality = 0.22; lowest = 0.15; resize(); camera.far = 260; camera.updateProjectionMatrix();
scene.background = new THREE.Color(AIR.fog); scene.fog = new THREE.FogExp2(AIR.fog, AIR.density);

/* ---------- שמיים ואור ---------- */
{
  const art = drawing(1024, 512, g => {
    const k = g.createLinearGradient(0, 0, 0, 262); k.addColorStop(0, AIR.top); k.addColorStop(0.62, AIR.mid); k.addColorStop(1, AIR.low); g.fillStyle = k; g.fillRect(0, 0, 1024, 512);
    if (weather === "night") for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(230,235,255,${rnd() * 0.5})`; g.fillRect(rnd() * 1024, rnd() * 170, 1, 1); }
    for (let i = 0; i < 70; i++) { const x = rnd() * 1024, y = 90 + rnd() * 150, r = 40 + rnd() * 110; for (const s of [-1024, 0, 1024]) { const c = g.createRadialGradient(x + s, y, 0, x + s, y, r); c.addColorStop(0, weather === "dusk" ? "rgba(214,140,120,.09)" : "rgba(90,95,115,.08)"); c.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.translate(0, y * 0.72); g.scale(1, 0.28); g.fillStyle = c; g.fillRect(x + s - r, y - r, r * 2, r * 2); g.restore(); } }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 20), new THREE.MeshBasicMaterial({ map: art, side: THREE.BackSide, fog: false, depthWrite: false })); dome.renderOrder = 9; dome.frustumCulled = false; scene.add(dome); scene.userData.dome = dome;
}
scene.add(new THREE.HemisphereLight(AIR.sky, weather === "dusk" ? 0x6b4a3a : 0x2b2420, AIR.fill));
const moon = new THREE.DirectionalLight(weather === "dusk" ? 0xffb48a : 0x9db4ff, weather === "dusk" ? 1.5 : 0.7); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.03; moon.shadow.radius = 4;
Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); scene.add(moon, moon.target);

/* ---------- חומרי הרחוב ---------- */
const ASPHALT = scanned("asphalt_02", { color: AIR.wet ? 0x5c5e66 : 0x8b8b90, roughness: AIR.wet ? 0.42 : 1, envMapIntensity: AIR.wet ? 1.5 : 0.5 });
const PAVERS = scanned("square_concrete_pavers", { color: AIR.wet ? 0x857d76 : 0xb5aca2, roughness: AIR.wet ? 0.6 : 1, envMapIntensity: AIR.wet ? 1 : 0.5 });
const STUCCO = scanned("white_plaster_02", { color: 0xd8cbb8, envMapIntensity: 0.5 }), stucco = hex => Object.assign(STUCCO.clone(), { color: new THREE.Color(hex).convertSRGBToLinear() });
for (const m of [STUCCO, PAVERS]) { m.roughnessMap = null; m.roughness = m === STUCCO ? 0.95 : AIR.wet ? 0.5 : 0.92; }
const WALLS = ["#cdbb9c", "#b9b4ab", "#b3926c", "#c9c6bf", "#a4a29c", "#b98f78"].map(stucco), DIRTY = stucco("#8f8578"), CONCRETE = stucco("#8d8b88");
const ALU = std({ color: 0xb9bcc0, roughness: 0.42, metalness: 0.7 }), DARK_GLASS = std({ color: 0x0a0d13, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.6 }), WHITE = std({ color: 0xc9c5bc, roughness: 0.7 }), IRON = std({ color: 0x24262a, roughness: 0.55, metalness: 0.6 });
const LAUNDRY = ["#c9c4ba", "#53688c", "#8c3a34", "#3f4a44", "#b59a66"].map(c => std({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 1, side: THREE.DoubleSide }));
/* מה שרואים מבעד לחלון מואר */
const rooms = drawing(1024, 256, g => { for (let r = 0; r < 4; r++) {
  const x = r * 256, warm = ["#ffcf8c", "#ffe0b0", "#ffbd73", "#cfe0ff"][r]; g.save(); g.beginPath(); g.rect(x, 0, 256, 256); g.clip(); const k = g.createRadialGradient(x + 90 + r * 25, 40, 5, x + 128, 100, 230); k.addColorStop(0, "#fff6df"); k.addColorStop(0.2, warm); k.addColorStop(1, "#4a2c14"); g.fillStyle = k; g.fillRect(x, 0, 256, 256);
  g.fillStyle = "rgba(50,28,14,.75)"; g.fillRect(x + 20 + r * 30, 150, 70, 106); g.fillRect(x + 150, 185, 90, 71); g.fillRect(x + 160 - r * 20, 70, 44, 34); g.beginPath(); g.ellipse(x + 60 + r * 40, 176, 22, 40, 0, 0, 7); g.fill();
  for (const s of [0, 1]) for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${i % 2 ? "240,214,176" : "188,150,108"},.86)`; g.fillRect(x + (s ? 256 - 8 * (i + 1) : i * 8), 0, 8, 256); } g.restore(); } });
const LIT = [0, 1, 2, 3].map(i => { const m = rooms.clone(); m.needsUpdate = true; m.repeat.set(0.25, 1); m.offset.x = i / 4; return new THREE.MeshBasicMaterial({ map: m, color: new THREE.Color(0.95, 0.9, 0.85) }); });
const SHOPS = [["מכולת השכונה", "#123a6b", "#ffffff"], ["פלאפל הדקל", "#1f6b34", "#ffe9a8"], ["מספרת הדרור", "#7a1420", "#ffffff"], ["מאפיית הבוקר", "#8a4a12", "#fff1d2"], ["חשמל ואור", "#c49a10", "#1a1a1a"], ["ירקות הגליל", "#2a5a1c", "#ffffff"], ["צילום ומסגרות", "#2b2b30", "#f0d9a0"], ["כלי בית", "#0f5a66", "#ffffff"], ["פיצוחים", "#a33a12", "#fff3c8"], ["נעלי הצפון", "#33246b", "#ffffff"]];
const signMat = SHOPS.map(([text, bg, ink]) => { const map = drawing(768, 128, g => { g.fillStyle = bg; g.fillRect(0, 0, 768, 128); const k = g.createLinearGradient(0, 0, 0, 128); k.addColorStop(0, "rgba(255,255,255,.16)"); k.addColorStop(1, "rgba(0,0,0,.28)"); g.fillStyle = k; g.fillRect(0, 0, 768, 128); g.fillStyle = ink; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 78px Arial"; g.fillText(text, 384, 68, 700); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(20,14,8,${rnd() * 0.16})`; g.fillRect(rnd() * 768, rnd() * 128, 1 + rnd() * 4, 6 + rnd() * 40); } }); return std({ map, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: rnd() < 0.6 ? 0.55 : 0.05 }); });
const goods = drawing(1024, 512, g => { g.fillStyle = "#e9c890"; g.fillRect(0, 0, 1024, 512); for (let r = 0; r < 6; r++) { g.fillStyle = "#6b4a28"; g.fillRect(0, r * 84 + 74, 1024, 9); for (let x = 4; x < 1024;) { const w = 14 + rnd() * 26, h = 30 + rnd() * 36; g.fillStyle = `hsl(${rnd() * 360},${35 + rnd() * 45}%,${30 + rnd() * 35}%)`; g.fillRect(x, r * 84 + 74 - h, w, h); g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x + 3, r * 84 + 74 - h * 0.65, w - 6, h * 0.25); x += w + 2; } } const k = g.createLinearGradient(0, 0, 0, 512); k.addColorStop(0, "rgba(255,240,200,.35)"); k.addColorStop(1, "rgba(30,14,4,.6)"); g.fillStyle = k; g.fillRect(0, 0, 1024, 512); });

/* ---------- רהיטי רחוב מצולמים ---------- */
const kit = {};
const fetchKit = (name, pick) => pending_.push(gltf.loadAsync(`${HAVEN}${name}/${name}.gltf`).then(({ scene: s }) => { s.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); kit[name] = pick ? pick(s) : s; }));
const part = (s, n) => { const o = s.getObjectByName(n); o.position.set(0, 0, 0); const g = new THREE.Group(); g.add(o); return g; };
fetchKit("rollershutter_window_01", s => [part(s, "rollershutter_window_01"), part(s, "rollershutter_window_01_graffiti")]);
fetchKit("rollershutter_door", s => [part(s, "rollershutter_door"), part(s, "rollershutter_door_graffiti")]);
fetchKit("exterior_aircon_unit", s => [part(s, "exterior_aircon_unit"), part(s, "exterior_aircon_unit_rusted")]);
fetchKit("modular_electricity_poles", s => { const g = new THREE.Group(), p = s.getObjectByName("pole_large").clone(), c = s.getObjectByName("connection_large_02").clone(); p.position.set(0, 0, 0); c.position.set(0, 6.4, 0.08); g.add(p, c); return g; });
for (const n of ["covered_car", "trashbag", "utility_box_01", "plastic_monobloc_chair_01"]) fetchKit(n);
fetchKit("metal_trash_can", s => { const g = new THREE.Group(); for (const n of ["metal_trash_can", "metal_trash_can_handle_left", "metal_trash_can_handle_right"]) { const o = s.getObjectByName(n); if (o) { o.position.x -= 0.5; g.add(o); } } return g; });
function set(source, parent, x, y, z, turn = 0, sx = 1, sy = sx, sz = sx) { const c = source.clone(); c.position.set(x, y, z); c.rotation.y = turn; c.scale.set(sx, sy, sz); parent.add(c); return c; }

/* ---------- בניין דירות ---------- */
function building(mods, floors, no) {
  const b = new THREE.Group(), w = mods * 3, h = floors * 3 + 0.4, wall = WALLS[no % WALLS.length], trim = no % 3 ? DIRTY : CONCRETE, openShop = no % 3 === 0 ? Math.floor(rnd() * mods) : -1, entrance = Math.floor(rnd() * mods) === openShop ? (openShop + 1) % mods : Math.floor(mods / 2) === openShop ? (openShop + 1) % mods : Math.floor(mods / 2);
  const face = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h + 0.8], [-w / 2, h + 0.8]].map(p => new THREE.Vector2(...p))), hole = (x, y, a, c) => { const p = new THREE.Path([[x - a / 2, y], [x - a / 2, y + c], [x + a / 2, y + c], [x + a / 2, y]].map(q => new THREE.Vector2(...q))); face.holes.push(p); for (const [px, py, pw, ph] of [[x, y, a, 0.03], [x, y + c, a, 0.03], [x - a / 2, y + c / 2, 0.03, c], [x + a / 2, y + c / 2, 0.03, c]]) put(real(box(pw, ph, 0.24), 2), trim, px, py, -0.12, b); };
  const balcony = mods > 2 ? [0, mods - 1] : [mods - 1], style = no % 3;
  for (let m = 0; m < mods; m++) {
    const x = -w / 2 + 1.5 + m * 3;
    if (m === entrance) {                                // חדר מדרגות
      hole(x, 0, 1.7, 2.45); put(box(1.7, 2.45, 0.02), LIT[1], x, 1.22, -1.6, b).castShadow = false; for (const s of [-0.85, 0.85]) put(real(box(0.05, 2.45, 1.4), 2), wall, x + s, 1.22, -0.9, b); put(real(box(1.7, 0.05, 1.5), 1), PAVERS, x, 0.02, -0.9, b); for (const s of [-0.8, -0.4, 0, 0.4, 0.8]) put(box(0.035, 2.4, 0.035), IRON, x + s, 1.22, -0.12, b); put(box(1.7, 0.05, 0.05), IRON, x, 1.1, -0.12, b); put(real(box(2.3, 0.12, 0.9), 2), trim, x, 2.62, 0.4, b);
      put(box(0.5, 0.36, 0.08), ALU, x + 1.12, 1.35, 0.04, b);
    } else if (m === openShop) {                         // קיוסק פתוח
      hole(x, 0.02, 2.6, 2.4); const g = new THREE.MeshBasicMaterial({ map: goods, color: new THREE.Color(1.15, 1.02, 0.85) }); put(new THREE.PlaneGeometry(2.6, 2.4), g, x, 1.22, -1.5, b).castShadow = false; for (const s of [-1.3, 1.3]) { const p = put(new THREE.PlaneGeometry(1.4, 2.4), g, x + s, 1.22, -0.85, b); p.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; p.castShadow = false; } put(real(box(2.6, 0.04, 1.4), 1), PAVERS, x, 0.03, -0.8, b); put(new THREE.PlaneGeometry(2.6, 1.4), new THREE.MeshBasicMaterial({ color: 0xfff0d0 }), x, 2.4, -0.85, b).rotation.x = Math.PI / 2; plank(2.3, 0.95, 0.5, DIRTY, x, 0.5, -0.35, b); put(box(2.4, 0.05, 0.6), ALU, x, 1.0, -0.33, b); b.userData.kiosk = x;
    } else { hole(x, 0.02, 2.6, 2.4); set(kit.rollershutter_window_01[rnd() < 0.55 ? 1 : 0], b, x, 0.02, -0.2, 0, 1.25, 1.33, 0.8); }
    if (m !== entrance) { put(box(2.7, 0.46, 0.14), [ALU, ALU, ALU, ALU, signMat[(no * 3 + m) % signMat.length], ALU], x, 2.78, 0.1, b); }
    for (let f = 1; f < floors; f++) {
      const y = f * 3 + 0.35, out = balcony.includes(m) && style !== 1, wide = out ? 2.1 : 1.6, tall = out ? 2.15 : 1.3, low = out ? y - 0.32 : y + 0.62; hole(x, low, wide, tall);
      const state = rnd();
      if (state < 0.3) set(kit.rollershutter_window_01[0], b, x, low, -0.19, 0, wide / 2.1, tall / 1.85, 0.5);
      else {
        put(new THREE.PlaneGeometry(wide, tall), state < 0.68 ? choose_(LIT) : DARK_GLASS, x, low + tall / 2, state < 0.68 ? -0.23 : -0.17, b).castShadow = false; if (state < 0.45) set(kit.rollershutter_window_01[0], b, x, low + tall * 0.45, -0.17, 0, wide / 2.1, tall * 0.55 / 1.85, 0.45);
        for (const [fx, fw] of [[-wide / 2 + 0.03, 0.06], [0, 0.07], [wide / 2 - 0.03, 0.06]]) put(box(fw, tall, 0.05), ALU, x + fx, low + tall / 2, -0.12, b); for (const fy of [0.03, tall - 0.03]) put(box(wide, 0.06, 0.05), ALU, x, low + fy, -0.12, b);
      }
      if (out) {                                         // מרפסת
        put(real(box(2.9, 0.16, 1.2), 2), trim, x, y - 0.42, 0.6, b);
        if (style === 0) { put(real(box(2.9, 0.95, 0.1), 2), wall, x, y + 0.12, 1.15, b); for (const s of [-1.4, 1.4]) put(real(box(0.1, 0.95, 1.1), 2), wall, x + s, y + 0.12, 0.6, b); }
        else { for (let i = 0; i <= 14; i++) put(box(0.022, 0.9, 0.022), IRON, x - 1.4 + i * 0.2, y + 0.1, 1.15, b); put(box(2.86, 0.05, 0.05), IRON, x, y + 0.55, 1.15, b); for (const s of [-1.4, 1.4]) put(box(0.05, 0.05, 1.1), IRON, x + s, y + 0.55, 0.6, b); }
        if (rnd() < 0.45) for (let i = 0; i < 5; i++) { const c = put(new THREE.PlaneGeometry(0.3 + rnd() * 0.16, 0.42 + rnd() * 0.3, 4, 4), choose_(LAUNDRY), x - 1 + i * 0.48, y + 0.3, 1.24, b), p = c.geometry.attributes.position; for (let n = 0; n < p.count; n++) p.setZ(n, Math.sin(p.getX(n) * 22 + i) * 0.02); }   // כביסה
      } else { put(real(box(wide + 0.24, 0.07, 0.2), 2), trim, x, low - 0.02, 0.06, b); }
      if (rnd() < 0.32) set(kit.exterior_aircon_unit[rnd() < 0.4 ? 1 : 0], b, x + 1.28, low + 0.1, 0.24, 0, 0.82);
    }
  }
  const front = put(real(new THREE.ShapeGeometry(face), 2.4), wall, 0, 0, 0, b); front.castShadow = false;
  for (const s of [-1, 1]) { const side = put(real(new THREE.PlaneGeometry(9, h + 0.8), 2.4), wall, s * w / 2, (h + 0.8) / 2, -4.5, b); side.rotation.y = s * Math.PI / 2; const pipe = put(tube(0.055, 0.055, h, 10), DIRTY, s * (w / 2 - 0.12), h / 2 + 0.3, 0.07, b); pipe.castShadow = false; }
  for (let f = 1; f <= floors; f++) put(real(box(w, 0.1, 0.08), 2), trim, 0, f * 3 + (f === floors ? 0.4 : 0.02), 0.03, b); put(real(box(w + 0.1, 0.12, 0.3), 2), trim, 0, h + 0.84, -0.08, b);
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.8), FADE); foot.position.set(0, 0.4, 0.012); b.add(foot);
  for (let i = 0; i < 2 + rnd() * 2; i++) {              // דודי שמש וקולטים
    const x = -w / 2 + 1.4 + rnd() * (w - 2.8), z = -1.3 - rnd() * 2; const t = put(tube(0.27, 0.27, 1.15, 18), WHITE, x, h + 1.5, z, b); t.rotation.z = Math.PI / 2; const p = put(box(1.05, 0.05, 1.5), DARK_GLASS, x, h + 1.0, z + 0.85, b); p.rotation.x = 0.7; for (const s of [-0.45, 0.45]) put(box(0.04, 1.5, 0.04), IRON, x + s, h + 0.75, z, b);
  }
  { const x = (rnd() - 0.5) * w * 0.7; put(tube(0.02, 0.02, 2.4, 6), IRON, x, h + 1.9, -2, b); for (let i = 0; i < 4; i++) put(box(0.7 - i * 0.12, 0.015, 0.015), IRON, x, h + 2.4 + i * 0.16, -2, b); }
  settleRoom([], [STUCCO, ...WALLS], [], b);
  b.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = false; o.renderOrder = o.renderOrder || 3; } }); b.userData.w = w; return b;
}

/* ---------- כביש, מדרכה ואבני שפה צבועות ---------- */
const LAMPS = [], KIOSK = { x: 0, z: 0 }, PARKED = [];
function layStreet() {
  const long = START - END + 70, mid = (START + END) / 2 - 10;
  const road = put(real(new THREE.PlaneGeometry(ROAD * 2, long), 4.2), ASPHALT, 0, 0, mid); road.rotation.x = -Math.PI / 2; road.castShadow = false;
  const ends = put(real(new THREE.PlaneGeometry(90, 60), 4.2), ASPHALT, 0, -0.02, END - 30); ends.rotation.x = -Math.PI / 2; ends.castShadow = false;
  const stripes = [new THREE.MeshStandardMaterial({ color: new THREE.Color(soft(main, 0.75)).convertSRGBToLinear(), roughness: 0.85 }), std({ color: 0xb8b4ac, roughness: 0.85 })];   // אבני שפה בצבעים
  for (const s of [-1, 1]) {
    const walk = put(real(new THREE.PlaneGeometry(WALK - ROAD, long), 1.9), PAVERS, s * (WALK + ROAD) / 2, 0.14, mid); walk.rotation.x = -Math.PI / 2; walk.castShadow = false;
    for (const k of [0, 1]) { const n = Math.floor(long / 2), m = new THREE.InstancedMesh(box(0.18, 0.17, 0.97), stripes[k], n); for (let i = 0; i < n; i++) { dummy_.position.set(s * (ROAD + 0.06), 0.065, mid + long / 2 - i * 2 - k); dummy_.rotation.set(0, 0, (rnd() - 0.5) * 0.02); dummy_.updateMatrix(); m.setMatrixAt(i, dummy_.matrix); } m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
    const gutter = new THREE.Mesh(new THREE.PlaneGeometry(long, 0.7), FADE); gutter.rotation.set(-Math.PI / 2, 0, s > 0 ? Math.PI / 2 : -Math.PI / 2); gutter.position.set(s * (ROAD - 0.36), 0.006, mid); scene.add(gutter);
  }
  const paint = std({ color: 0x9c988c, roughness: 0.9, transparent: true, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let z = START; z > END; z -= 6) { const l = put(new THREE.PlaneGeometry(0.12, 2.6), paint, 0, 0.007, z); l.rotation.x = -Math.PI / 2; l.castShadow = false; }
  for (const z of [-34 - rnd() * 12, -96 - rnd() * 12]) for (let i = 0; i < 8; i++) { const l = put(new THREE.PlaneGeometry(0.5, 3), paint, -3.5 + i, 0.008, z); l.rotation.x = -Math.PI / 2; l.castShadow = false; }   // מעבר חציה
  if (AIR.wet) { const wet = std({ color: 0x07080b, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.8, envMapIntensity: 2.4, alphaMap: drawing(256, 256, g => { g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.filter = "blur(7px)"; g.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(70 + rnd() * 116, 80 + rnd() * 96, 16 + rnd() * 34, 12 + rnd() * 22, rnd() * 3, 0, 7); g.fill(); } }, false), polygonOffset: true, polygonOffsetFactor: -3 });
    for (let i = 0; i < 26; i++) { const s = 1.6 + rnd() * 2.6, m = put(new THREE.PlaneGeometry(s, s * 1.5), wet, (rnd() - 0.5) * 7, 0.009 + i * 0.0001, START - rnd() * (START - END)); m.rotation.set(-Math.PI / 2, 0, rnd() * 6); m.castShadow = false; } }
}
const dummy_ = new THREE.Object3D();
function lampPost(x, z) {                                // עמוד תאורה עם אור על הכביש
  const s = Math.sign(x), g = new THREE.Group(); g.position.set(x, 0.14, z); scene.add(g); put(tube(0.05, 0.085, 6.2, 12), CONCRETE, 0, 3.1, 0, g); const arm = put(tube(0.03, 0.04, 1.7, 8), IRON, -s * 0.8, 6.25, 0, g); arm.rotation.z = Math.PI / 2 - s * 0.12; put(box(0.62, 0.09, 0.24), IRON, -s * 1.75, 6.36, 0, g); const lens = put(box(0.5, 0.02, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.1, 1.2) }), -s * 1.75, 6.305, 0, g); lens.castShadow = false;
  const at = [x - s * 1.75, 6.4, z]; LAMPS.push(at); shine(...at, 2.6, 0xffd9a8, 0.5);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(11, 13), new THREE.MeshBasicMaterial({ map: halo, color: 0x8a5a2c, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); pool.rotation.x = -Math.PI / 2; pool.position.set(at[0], 0.16, z); pool.renderOrder = 6; pool.userData.pool = at; scene.add(pool);
  under(x, z, 0.7, 0.7, scene, 0.15);
}
/* אורות אמיתיים בודדים, שעוברים בשקט לעמודים הקרובים */
const lampLights = [0, 1, 2].map(() => { const l = new THREE.SpotLight(0xffc68e, 0, 22, 1.12, 0.8, 1.6); l.position.y = 6.3; scene.add(l, l.target); return l; });
function lampsNear(z) {
  const near = LAMPS.slice().sort((a, b) => Math.abs(a[2] - z) - Math.abs(b[2] - z)).slice(0, 3);
  lampLights.forEach((l, i) => { const [x, y, lz] = near[i], d = Math.abs(lz - z); l.position.set(x, y - 0.1, lz); l.target.position.set(x * 0.6, 0, lz); l.target.updateMatrixWorld(); l.intensity = 105 * Math.max(0, Math.min(1, (20.5 - d) / 7)); });
}

/* ---------- האצטדיון בסוף הרחוב ---------- */
const GATE = new THREE.Group();
function stadium() {
  GATE.position.set(0, 0, END - 7); scene.add(GATE);
  const wall = (w, h, x, y, z, mat = CONCRETE, d = 0.6) => put(real(box(w, h, d), 3), mat, x, y, z, GATE);
  wall(20, 6.4, -14.6, 3.2, 0); wall(20, 6.4, 14.6, 3.2, 0); wall(9.4, 2.2, 0, 5.3, 0); for (let x = -23; x <= 23; x += 3.4) if (Math.abs(x) > 4.6) wall(0.5, 6.9, x, 3.45, 0.4, DIRTY);
  for (let i = 0; i < 7; i++) wall(60, 0.7, 0, 7 + i * 0.95, -2 - i * 1.15, i % 2 ? CONCRETE : DIRTY, 1.2); wall(64, 0.5, 0, 16.4, -6, DIRTY, 9); for (let x = -28; x <= 28; x += 8) wall(0.4, 10, x, 11.5, -9.6, CONCRETE);
  const sign = drawing(1024, 224, g => { g.fillStyle = soft(main, 0.8); g.fillRect(0, 0, 1024, 224); g.strokeStyle = "#fff"; g.lineWidth = 6; g.strokeRect(16, 16, 992, 192); g.fillStyle = "#fff"; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 118px Arial"; g.fillText(gateOf(team), 512, 92, 940); g.font = "700 48px Arial"; g.fillText(`${ORG} · כניסת אוהדים`, 512, 174, 940); });
  put(box(8.4, 1.85, 0.12), std({ map: sign, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 0.75, roughness: 0.6 }), 0, 5.35, 0.4, GATE);
  put(new THREE.PlaneGeometry(9.4, 4.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.86, 0.72) }), 0, 2.1, -3, GATE).castShadow = false;
  for (let i = -4; i <= 4; i++) { put(box(0.07, 4, 0.07), IRON, i * 1.1, 2, 0.1, GATE); if (i < 4) for (const y of [0.5, 0.8, 1.1]) put(box(0.75, 0.05, 0.05), CHROME, i * 1.1 + 0.55, y, 0.5, GATE); }
  for (const x of [-26, 26]) { const m = put(tube(0.35, 0.6, 32, 12), CONCRETE, x, 16, -14, GATE); m.castShadow = false; put(box(7, 3.8, 0.5), IRON, x, 32.6, -14, GATE); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) put(new THREE.CircleGeometry(0.42, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4.4), fog: false }), x - 2.75 + i * 1.1, 31.5 + j * 1.15, -13.7, GATE).castShadow = false; const s = shine(x, 32.6, END - 20.4, 34, 0xcfdcff, 0.62); s.renderOrder = 8; const near = shine(x, 32.6, END - 20.3, 13, 0xffffff, 0.75); near.renderOrder = 8; }
  const glow_ = shine(0, 13, END - 34, 130, 0x9fb6e8, weather === "dusk" ? 0.2 : 0.32); glow_.renderOrder = 8;
  const side = new THREE.Shape([[-0.3, 0], [0.3, 0], [0.3, 0.12], [0.13, 0.38], [0.09, 0.85], [-0.09, 0.85], [-0.13, 0.38], [-0.3, 0.12]].map(p => new THREE.Vector2(...p))), block = real(new THREE.ExtrudeGeometry(side, { depth: 1.5, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), 2);
  for (const x of [-8.4, -6.7, 5.2, 6.9]) { const m = put(block, CONCRETE, x, 0, END + 3); m.rotation.y = Math.PI / 2; under(x + 0.75, END + 3, 2.2, 1.2); }
}

/* ---------- הרכבה ---------- */
const streetReady = Promise.all(pending_).then(async () => {
  layStreet();
  const kinds = []; for (let i = 0; i < 7; i++) { kinds.push(building([3, 4, 2, 5, 3, 4, 3][i], [4, 3, 4, 3, 5, 4, 3][i], i)); await breath(); }
  for (const s of [-1, 1]) {
    let z = START + 26, last = -1;
    while (z > END + 6) {
      let k; do k = Math.floor(rnd() * kinds.length); while (k === last); last = k; const b = kinds[k], w = b.userData.w; if (z - w < END - 2) break;
      const c = set(b, scene, s * WALK, 0.14, z - w / 2, -s * Math.PI / 2);
      if (b.userData.kiosk !== undefined) { const kz = z - w / 2 + s * b.userData.kiosk; if (Math.abs(kz + 70) < Math.abs(KIOSK.z + 70)) Object.assign(KIOSK, { x: s * (WALK - 0.75), z: kz, side: s }); }
      z -= w + 0.9 + rnd() * 2.2;
    }
    put(real(box(0.3, 3.4, 170), 3), DIRTY, s * (WALK + 9), 1.7, -60).castShadow = false;
    for (let z = START + 4; z > END + 14; z -= 4.5 + rnd() * 7) {   // דברים על המדרכה
      const x = s * (WALK - 0.55), k = rnd(); if (Math.abs(z - KIOSK.z) < 3.2 && s === KIOSK.side) continue;
      if (k < 0.22) { set(kit.metal_trash_can, scene, x, 0.14, z, rnd() * 6); under(x, z, 1, 1, scene, 0.147); if (rnd() < 0.6) { set(kit.trashbag, scene, x - s * 0.1, 0.14, z + 0.6, rnd() * 6); under(x, z + 0.6, 0.8, 0.8, scene, 0.147); } }
      else if (k < 0.4) { set(kit.trashbag, scene, x, 0.14, z, rnd() * 6, 1.1); set(kit.trashbag, scene, x - 0.05, 0.14, z + 0.45, rnd() * 6, 0.9); under(x, z + 0.2, 1.1, 1.4, scene, 0.147); }
      else if (k < 0.55) { set(kit.utility_box_01, scene, x, 0.14, z, -s * Math.PI / 2, 1.15); under(x, z, 1, 1, scene, 0.147); }
      else if (k < 0.65) { set(kit.plastic_monobloc_chair_01, scene, x, 0.14, z, -s * Math.PI / 2 + rnd() - 0.5); under(x, z, 0.8, 0.8, scene, 0.147); }
    }
    for (let z = START - 6 - rnd() * 8 - (s > 0 ? 6 : 0); z > END + 22; z -= 13 + rnd() * 16) { const x = s * (ROAD - 0.0); PARKED.push([x + s * 0.95, z]); const c = set(kit.covered_car, scene, x + s * 0.95, 0.07, z, (rnd() - 0.5) * 0.05 + (rnd() < 0.5 ? Math.PI : 0), 1); c.rotation.z = 0; under(x + s * 0.95, z, 2.9, 5.6, scene, 0.15); }
  }
  set(kit.plastic_monobloc_chair_01, scene, KIOSK.x, 0.14, KIOSK.z + 1.7, -KIOSK.side * 1.2);
  for (let i = 0, z = START - 2; z > END + 4; z -= 13, i++) lampPost((i % 2 ? 1 : -1) * (ROAD + 0.45), z);
  const wires = []; { const s = rnd() < 0.5 ? -1 : 1, x = s * (WALK - 0.35); let prev = null; for (let z = START + 8; z > END + 8; z -= 24) { set(kit.modular_electricity_poles, scene, x, 0.14, z, Math.PI / 2 * 0); under(x, z, 0.8, 0.8, scene, 0.148); if (prev !== null) for (const dx of [-0.5, 0, 0.5]) for (let i = 0; i < 12; i++) for (const k of [i, i + 1]) { const u = k / 12; wires.push(x + dx, 6.85 - Math.sin(u * Math.PI) * 0.55, prev + (z - prev) * u); } prev = z; } }
  const line = new THREE.BufferGeometry(); line.setAttribute("position", new THREE.Float32BufferAttribute(wires, 3)); const cable = new THREE.LineSegments(line, new THREE.LineBasicMaterial({ color: 0x08080a })); cable.frustumCulled = false; scene.add(cable);
  stadium(); if (KIOSK.side) shine(KIOSK.x * 1.02, 1.9, KIOSK.z, 4.2, 0xffd9a0, 0.4);
  const hdr = await new THREE.RGBELoader().setDataType(THREE.FloatType).loadAsync(HAVEN + "cobblestone_street_night_2k.hdr"), pm = new THREE.PMREMGenerator(renderer), power = weather === "dusk" ? 0.6 : 0.36; { const d = hdr.image.data; for (let i = 0; i < d.length; i += 4) { const g = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let k = 0; k < 3; k++) d[i + k] = Math.min(60, (d[i + k] * 0.55 + g * 0.45 * [0.9, 0.98, 1.2][k]) * power); } }   // פחות כתום, וחשוך יותר
  scene.environment = pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose();
  streetPieces();
});
/* מאחד את הדברים הקטנים לקטעים של 24 מטר, כדי שמה שלא רואים לא יצויר */
function streetPieces() {
  const cells = new Map(); scene.updateMatrixWorld(true);
  for (const o of [...scene.children]) { if (!(o.isGroup || (o.isMesh && !o.isInstancedMesh)) || o === GATE || o.userData.crowd || o.userData.w || o.userData.pool || o === scene.userData.dome || o.getObjectByName("Bip01")) continue; if (o.isMesh && o.geometry.parameters?.height > 40) continue;
    const k = Math.floor(o.position.z / 24); if (!cells.has(k)) { const g = new THREE.Group(); cells.set(k, g); } cells.get(k).add(o); }
  for (const g of cells.values()) { settleRoom([], [ASPHALT, PAVERS], [], g); scene.add(g); } settleRoom([], [CONCRETE], [], GATE);
  const farCast = GATE; farCast.traverse(o => { o.castShadow = false; });
}

/* ---------- גשם ---------- */
let drops = null, raining = 0;
function rain(on) {
  raining = on;
  if (on && !drops) { const p = []; for (let i = 0; i < 1500; i++) { const x = (Math.random() - 0.5) * 16, y = Math.random() * 9, z = (Math.random() - 0.5) * 18; p.push(x, y, z, x + 0.03, y + 0.32, z); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); drops = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xaab4c8, transparent: true, opacity: 0.2, fog: false })); drops.frustumCulled = false; scene.add(drops); }
}
function liveStreet(dt, z) {
  lampsNear(z); moon.position.set(5, 14, z + 5); moon.target.position.set(0, 0, z - 1.5); moon.target.updateMatrixWorld(); scene.userData.dome.position.set(camera.position.x, 0, camera.position.z);
  if (drops) { drops.visible = raining > 0; drops.position.set(camera.position.x, 0, camera.position.z); const p = drops.geometry.attributes.position; if (raining) { for (let i = 0; i < p.count; i += 2) { let y = p.array[i * 3 + 1] - dt * 9; if (y < 0) y += 9; p.array[i * 3 + 1] = y; p.array[i * 3 + 4] = y + 0.32; } p.needsUpdate = true; } }
}
