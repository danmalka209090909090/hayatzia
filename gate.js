/* רחבת השער, שעה לפני המשחק: עמדת התפילין, המדבקות, העגלה של מוטי והבידוק.
   המשפטים על המדבקות הם פתגמים ידועים של רבי נחמן מברסלב. האנשים והאירועים מומצאים. נבנה מעל places.js */
"use strict";
/* ---------- המדבקות: דף אחד גדול עם כולן ---------- */
const SAYINGS = ["מצווה גדולה להיות בשמחה תמיד", "אין שום ייאוש בעולם כלל", "כל העולם כולו גשר צר מאוד, והעיקר לא לפחד כלל", "אם אתה מאמין שיכולים לקלקל, תאמין שיכולים לתקן", "לדון כל אדם לכף זכות", "במקום שמחשבתו של האדם, שם הוא כולו"];
const OURS = [ORG, gateOf(team), "ביחד נכנסים, ביחד יוצאים", "תשעים דקות. קול אחד.", "פה עומדים. מי שיושב, שישב בבית"];
const NANACH = "נ נח נחמ נחמן מאומן", MATCH_ = (() => { try { return Season.load(JSON.parse(localStorage.getItem("yatzia.season"))?.[team]) ? Season.next() : null; } catch { return null; } })();
const NO_STALL = ["בני סכנין", "מכבי בני ריינה", "מ.ס. כפר קאסם", "מכבי אחי נצרת", "הפועל אום אל פחם"].some(n => n === (MATCH_?.home || team));   // שם עומד במקומו דוכן קפה
const SHEET = [...[["#ffffff", "#1a49a8"], ["#ffe34d", "#b3151b"], ["#1a49a8", "#ffffff"]].map(c => [NANACH, ...c]), ...SAYINGS.map((t, i) => [t, ...[["#ffffff", "#16397f"], ["#fff7da", "#8c1c13"], ["#1d3f8f", "#ffffff"], ["#fdfdfd", "#1b6b34"], ["#f7c948", "#1c1c1c"], ["#ffffff", "#6a1b7a"]][i]]), ...OURS.map((t, i) => [t, i % 2 ? "#f2efe8" : soft(main, 0.95), i % 2 ? "#141414" : "#ffffff"]), ["", "#101013", "#fff"], [`${MATCH_?.foe || "האורחים"} היו פה`, "#d9d9d6", "#333333"]];
const FIRST_OURS = 3 + SAYINGS.length, LOGO_ = FIRST_OURS + OURS.length, FOE_ = LOGO_ + 1;
function split_(g, text, wide) { const out = [""]; for (const w of text.split(" ")) { const t = (out.at(-1) + " " + w).trim(); if (g.measureText(t).width > wide && out.at(-1)) out.push(w); else out[out.length - 1] = t; } return out; }
const sheetArt = drawing(2048, 1024, g => paintSheet(g, null));
function paintSheet(g, logo) {
  g.clearRect(0, 0, 2048, 1024); SHEET.forEach(([text, back, ink], i) => {
    const x = (i % 4) * 512 + 10, y = Math.floor(i / 4) * 204.8 + 8, w = 492, h = 188; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 16); g.clip(); g.fillStyle = back; g.fillRect(x, y, w, h);
    if (i === LOGO_) { g.fillStyle = soft(main, 0.9); g.fillRect(x, y, w, 22); g.fillRect(x, y + h - 22, w, 22); if (logo) for (const k of [0, 1, 2]) g.drawImage(logo, x + 22 + k * 156, y + 28, 134, 134); }
    else { g.strokeStyle = ink; g.lineWidth = 5; g.globalAlpha = 0.8; g.strokeRect(x + 11, y + 11, w - 22, h - 22); g.globalAlpha = 1; g.fillStyle = ink; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; let size = 86, lines; do { size -= 4; g.font = `900 ${size}px Arial`; lines = split_(g, text, w - 56); } while (lines.length * size * 1.08 > h - 44 || lines.some(l => g.measureText(l).width > w - 56)); lines.forEach((l, n) => g.fillText(l, x + w / 2, y + h / 2 + (n - (lines.length - 1) / 2) * size * 1.1 + 3)); }
    for (let n = 0; n < 60; n++) { g.fillStyle = `rgba(60,50,40,${rnd() * 0.1})`; g.fillRect(x + rnd() * w, y + rnd() * h, 2 + rnd() * 50, 1 + rnd() * 3); } g.restore(); });
}
const VINYL = std({ map: sheetArt, roughness: 0.62, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, envMapIntensity: 0.7, side: THREE.DoubleSide });
function sticker(k, w, x, y, z, ry, tilt = 0, parent = scene) {
  const g = new THREE.PlaneGeometry(w, w * 0.382), uv = g.attributes.uv, a = (k % 4) * 512 + 10, b = Math.floor(k / 4) * 204.8 + 8; for (let i = 0; i < 4; i++) uv.setXY(i, (a + uv.getX(i) * 492) / 2048, 1 - (b + (1 - uv.getY(i)) * 188) / 1024);
  const m = put(g, VINYL, x, y, z, parent); m.rotation.set(0, ry, tilt, "YXZ"); m.castShadow = false; return m;
}
/* מכסה משטח במדבקות, אחת על השנייה, כמו בכל אצטדיון */
function plaster(x, y, z, ry, w, h, n, size = 0.24) { for (let i = 0; i < n; i++) { const u = (rnd() - 0.5) * w, k = NO_STALL ? FIRST_OURS + Math.floor(rnd() * 6) : rnd() < 0.62 ? Math.floor(rnd() * FIRST_OURS) : FIRST_OURS + Math.floor(rnd() * 6), o = 0.002 + i * 0.0006; sticker(k, size * (0.75 + rnd() * 0.6), x + Math.cos(ry) * u + Math.sin(ry) * o, y + (rnd() - 0.5) * h, z - Math.sin(ry) * u + Math.cos(ry) * o, ry, (rnd() - 0.5) * 0.5); } }
function around(x, z, r, y, h, n) { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, w = Math.min(0.2, r * 1.5); sticker(NO_STALL ? FIRST_OURS + i % 6 : Math.floor(rnd() * LOGO_), w, x + Math.sin(a) * (r + 0.004), y + rnd() * h, z + Math.cos(a) * (r + 0.004), a, Math.PI / 2 * (rnd() < 0.3 ? 1 : 0) + (rnd() - 0.5) * 0.2); } }

/* ---------- המקום ---------- */
const STALL = { x: -5.4, z: -2.1 }, CART = { x: 7.6, z: 1.6 }, SPOTS = {}, crowd_ = [];
const words = (w, h, back, paint) => drawing(w, h, g => { g.fillStyle = back; g.fillRect(0, 0, w, h); g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; paint(g); dirt(g, w, h, 160); });
const STEEL_ = std({ color: 0x5b6066, roughness: 0.4, metalness: 0.75 });
function gateScene() {
  sky("#22345f", "#7a6388", "#f2a066", 60, null); scene.fog = new THREE.FogExp2(0x8a6a66, 0.0062);
  const PAV = scanned("square_concrete_pavers", { color: 0x9d9a98, roughness: 0.9 }), ROADM = scanned("asphalt_02", { color: 0x8a868a, roughness: 0.95 }), CON = scanned("concrete_wall_007", { color: 0xc4b8aa, envMapIntensity: 0.6 }), DARK = scanned("concrete_wall_007", { color: 0x85797a, envMapIntensity: 0.5 }), BACK = -7.2;
  ground_(PAV, 34, 24, 2.4); LOWLAST.push(PAV, ROADM); const road = put(real(new THREE.PlaneGeometry(120, 26), 4.2), ROADM, 0, -0.09, 25); road.rotation.x = -Math.PI / 2; road.castShadow = false; put(box(120, 0.1, 0.2), stepGrey, 0, -0.04, 12.05);
  /* האצטדיון: קיר, עמודים, שער וגומחות, ומעליהם היציע */
  const wall = (w, h, x, y, z, m = CON, d = 0.6) => put(real(box(w, h, d), 2.8), m, x, y, z); wall(31, 7, -14.1, 3.5, BACK); wall(26, 7, 21.4, 3.5, BACK); wall(7, 2.9, 4.9, 5.55, BACK); for (let x = -28; x <= 34; x += 5.2) if (x < 0.6 || x > 9) wall(0.6, 7.6, x, 3.8, BACK + 0.36, DARK);
  for (let i = 0; i < 9; i++) wall(74, 0.9, 2, 7.5 + i * 1.02, BACK - 1.2 - i * 1.3, i % 2 ? CON : DARK, 1.35); wall(78, 0.6, 2, 18.6, BACK - 8, DARK, 12); for (let x = -32; x <= 36; x += 8.5) wall(0.5, 11.5, x, 13, BACK - 12.4, CON);
  for (const x of [-31, 35]) { put(tube(0.35, 0.65, 34, 12), stepGrey, x, 17, BACK - 13); put(box(7.4, 4, 0.5), METAL, x, 34, BACK - 13); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) put(new THREE.CircleGeometry(0.44, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 4, 4.3), fog: false }), x - 2.9 + i * 1.16, 32.9 + j * 1.15, BACK - 12.7).castShadow = false; shine(x, 34, BACK - 12, 26, 0xdfe8ff, 0.7); }
  /* המעבר שמאחורי השער: תקרה נמוכה, מנורות, ומדרגות שעולות אל האור של הדשא */
  const IN = scanned("concrete_wall_007", { color: 0x7f776e, envMapIntensity: 0.12 }), GREEN = new THREE.MeshBasicMaterial({ map: drawing(512, 308, g => { const k = g.createLinearGradient(0, 0, 0, 90); k.addColorStop(0, "#2a2f55"); k.addColorStop(1, "#b98a72"); g.fillStyle = k; g.fillRect(0, 0, 512, 90); g.fillStyle = "#54505a"; g.fillRect(0, 62, 512, 12); for (let i = 0; i < 5200; i++) { g.fillStyle = [soft(main, 0.7), soft(second, 0.7), "#3a3640", "#8d7a6a", "#22202a"][rnd() * 5 | 0]; g.fillRect(rnd() * 512, 74 + rnd() * 116, 3, 4); } g.fillStyle = "#e4e2dc"; g.fillRect(0, 190, 512, 12); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? "#4f8a3e" : "#437a35"; g.fillRect(0, 202 + i * 12, 512, 12); } g.fillStyle = "#e8efe2"; g.fillRect(0, 236, 512, 3); }), fog: false });
  put(real(box(0.3, 4.2, 11), 2.8), IN, 1.3, 2.1, BACK - 5.6); put(real(box(0.3, 4.2, 11), 2.8), IN, 8.5, 2.1, BACK - 5.6); put(real(box(7.4, 0.3, 11), 2.8), IN, 4.9, 4.12, BACK - 5.6); put(real(box(7.4, 4.2, 0.3), 2.8), IN, 4.9, 6.1, BACK - 11); for (const x of [2.1, 7.7]) put(real(box(1.6, 4.2, 0.3), 2.8), IN, x, 2.1, BACK - 7.4);
  for (let i = 0; i < 9; i++) put(real(box(4, 0.2 * (i + 1), 0.36), 2.4), IN, 4.9, 0.1 * (i + 1), BACK - 7.6 - i * 0.35); put(new THREE.PlaneGeometry(4, 2.4), GREEN, 4.9, 2.95, BACK - 10.8).castShadow = false; for (const x of [2.75, 7.05]) put(real(box(0.3, 4.2, 3.8), 2.8), IN, x, 2.1, BACK - 9.3); shine(4.9, 3, BACK - 10.2, 4.4, 0xd8e8ff, 0.16); for (const z of [2, 4.6]) { put(box(2.6, 0.06, 0.14), BULB, 4.9, 3.93, BACK - z).castShadow = false; shine(4.9, 3.85, BACK - z, 3, 0xffe2b8, 0.35); } point(4.9, 3.4, BACK - 4, 0xffd9a8, 20, 9); point(4.9, 3.2, BACK - 9.6, 0xd4e6ff, 12, 7); for (let i = 0; i <= 4; i++) { const x = 1.9 + i * 1.5; put(box(0.32, 1.1, 1.3), STEEL_, x, 0.55, BACK + 0.2); put(box(0.34, 0.05, 1.32), CHROME, x, 1.12, BACK + 0.2); if (i < 4) for (let k = 0; k < 3; k++) { const b = put(tube(0.018, 0.018, 0.62, 8), CHROME, x + 0.46, 0.9 - k * 0.24, BACK + 0.2); b.rotation.z = Math.PI / 2; } }
  const sign = words(1024, 200, soft(main, 0.8), g => { g.fillStyle = "#fff"; g.font = "900 112px Arial"; g.fillText(MATCH_ && !MATCH_.us ? "שער האורחים" : gateOf(team), 512, 84, 960); g.font = "700 44px Arial"; g.fillText(`${ORG} · נא להכין כרטיס`, 512, 164, 960); }); put(box(6.8, 1.33, 0.14), std({ map: sign, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 0.42, roughness: 0.6 }), 4.9, 4.95, BACK + 0.4);
  for (const x of [2, 7.8]) { put(box(0.7, 0.14, 0.2), BULB, x, 4, BACK + 0.42).castShadow = false; shine(x, 4, BACK + 0.6, 2.6, 0xffd9a0, 0.4); } point(4.9, 3.2, BACK + 1.4, 0xffdfb0, 13, 8);
  spray(5.2, -11.4, 2.3, BACK + 0.31, 0); hang(-1.2, 3.6, BACK + 0.72, 0, 1.15); hang(11.6, 3.5, BACK + 0.72, 0, 1.1); plaster(-3.6, 1.45, BACK + 0.31, 0, 4, 1.9, 130, 0.36); plaster(0.3, 1.5, BACK + 0.31, 0, 1.3, 1.9, 44, 0.34); plaster(10.6, 1.4, BACK + 0.31, 0, 2.6, 1.8, 70, 0.34); for (const x of [-4.6, 0.6]) plaster(x, 1.5, BACK + 0.67, 0, 0.42, 1.8, 26, 0.26); for (let i = 0; i <= 4; i++) plaster(1.9 + i * 1.5, 0.62, BACK + 0.855, 0, 0.12, 0.7, 7, 0.17);
  /* גדרות ברזל שמסדרות תור */
  const fence = (x, z, turn, n = 1) => { for (let k = 0; k < n; k++) { const g = new THREE.Group(); g.position.set(x + Math.sin(turn + Math.PI / 2) * k * 2.05, 0, z + Math.cos(turn + Math.PI / 2) * k * 2.05); g.rotation.y = turn; scene.add(g); for (const y of [0.2, 1.08]) put(tube(0.02, 0.02, 1.95, 8), CHROME, 0, y, 0, g).rotation.z = Math.PI / 2; for (let i = 0; i <= 13; i++) put(tube(i % 13 ? 0.008 : 0.02, i % 13 ? 0.008 : 0.02, 0.88, 6), CHROME, -0.96 + i * 0.148, 0.64, 0, g); for (const s of [-0.75, 0.75]) put(box(0.05, 0.03, 0.6), METAL, s, 0.02, 0, g); } };
  for (const x of [3.95, 5.85]) for (const z of [-5.5, -3.45]) { fence(x, z, Math.PI / 2); BLOCKS.push([x, z, 0.12, 2]); } BLOCKS.push([2.7, -4.5, 1.6, 4.2], [7.1, -4.5, 1.6, 4.2]);
  /* גושי בטון, ארון חשמל ופח. על כולם מדבקות */
  const side = new THREE.Shape([[-0.3, 0], [0.3, 0], [0.3, 0.14], [0.14, 0.4], [0.1, 0.88], [-0.1, 0.88], [-0.14, 0.4], [-0.3, 0.14]].map(p => new THREE.Vector2(...p))), jersey = real(new THREE.ExtrudeGeometry(side, { depth: 1.9, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), 2);
  for (const x of [-3.2, -0.7, 1.8]) { const m = put(jersey, CON, x, 0, 6.1); m.rotation.y = Math.PI / 2; under(x + 0.95, 6.1, 2.5, 1.3); BLOCKS.push([x + 0.95, 6.1, 2, 0.6]); for (let i = 0; i < 7; i++) { const s = sticker(NO_STALL ? FIRST_OURS + i % 6 : Math.floor(rnd() * LOGO_), 0.3, x + 0.25 + rnd() * 1.4, 0.62 + rnd() * 0.12, 5.972 + i * -0.0007, Math.PI, (rnd() - 0.5) * 0.4); s.rotation.x = -0.09; } }
  model("utility_box_01", [[-1.4, 0, -5.9, 0, 1.25]]); block(-1.4, -5.9, 1, 0.7, 1.7); plaster(-1.4, 0.78, -5.615, 0, 0.42, 0.95, 20, 0.2); for (const q of [-1, 1]) plaster(-1.4 + q * 0.328, 0.78, -5.88, q * Math.PI / 2, 0.3, 0.95, 12, 0.18); model("metal_trash_can", [[8.6, 0, -1.7, 0]]); block(8.1, -1.7, 0.7, 0.7, 1.1); model("trashbag", [[9.2, 0, -2.3, 0.5]]); chairs([[-8.1, -0.2, 1.2], [-8.3, 1.2, 1.7], [5.4, 3.3, 2.6]]); model("covered_car", [[-9, -0.09, 16, Math.PI / 2], [3.5, -0.09, 16.2, -Math.PI / 2], [14, -0.09, 16, Math.PI / 2]]);
  for (const x of [-9.3, 0.9, 9.6]) { put(tube(0.07, 0.11, 6.4, 14), stepGrey, x, 3.2, 4.9); put(box(0.9, 0.1, 0.3), METAL, x, 6.4, 4.7); put(box(0.7, 0.03, 0.22), BULB, x, 6.33, 4.7).castShadow = false; shine(x, 6.3, 4.7, 2.6, 0xffcf90, 0.45); BLOCKS.push([x, 4.9, 0.3, 0.3]); under(x, 4.9, 0.8); around(x, 4.9, 0.1, 0.85, 1.2, 16); }
  stall_(); cart_();
  for (let i = 0; i < 13; i++) tower(-66 + i * 11, 42 + rnd() * 3, 10, 10, 12 + (rnd() * 4 | 0) * 3, 0); city(0, 58, 130, 46, 1.4, (x, z) => z < 20); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tower(s * (44 + i * 9), 4 + i * 9, 10, 10, 12 + (rnd() * 4 | 0) * 3, 0);
  scene.add(new THREE.HemisphereLight(0x8f98d0, 0x6a5148, 0.5)); lamp(-21, 12.5, 15, 0xffb27a, 4300, 90, 0, -1.5, 0.52, true); lamp(0.9, 6.2, 4.6, 0xffc890, 40, 13, 0.6, 1.5, 1.1);
}
/* הדוכן: גגון לבן, שולחן כחול, רמקול, ועליו כל מה שצריך */
function stall_() {
  const { x, z } = STALL, W = 3.1, D = 2.5, H = 2.35, CLOTH_ = fabric({ color: 0xf4f2ec }), post = (a, b) => { put(box(0.045, H, 0.045), stepGrey, x + a * W / 2, H / 2, z + b * D / 2); BLOCKS.push([x + a * W / 2, z + b * D / 2, 0.1, 0.1]); }; for (const a of [-1, 1]) for (const b of [-1, 1]) post(a, b);
  const roof = put(new THREE.ConeGeometry(W * 0.74, 0.75, 4, 1, true), CLOTH_, x, H + 0.55, z); roof.rotation.y = Math.PI / 4; roof.scale.z = D / W * 1.02;
  const line = NO_STALL ? "קפה על חשבון הבית" : NANACH, band = words(1024, 116, "#fbfaf4", g => { g.fillStyle = NO_STALL ? "#6b3a16" : "#1a49a8"; g.font = "900 86px Arial"; g.fillText(line, 512, 62, 960); }), flap = std({ map: band, roughness: 0.95 }); for (const [px, pz, w, ry] of [[x, z + D / 2 + 0.02, W, 0], [x + W / 2 + 0.02, z, D, Math.PI / 2], [x - W / 2 - 0.02, z, D, -Math.PI / 2]]) put(new THREE.PlaneGeometry(w + 0.1, 0.33), flap, px, H + 0.06, pz).rotation.y = ry; for (const [px, pz, w, ry] of [[x, z + D / 2 + 0.014, W, Math.PI], [x + W / 2 + 0.014, z, D, -Math.PI / 2], [x - W / 2 - 0.014, z, D, Math.PI / 2]]) put(new THREE.PlaneGeometry(w + 0.1, 0.33), CLOTH_, px, H + 0.06, pz).rotation.y = ry;
  const front = z + 0.75, skirt = words(1024, 330, NO_STALL ? "#5a2f16" : "#173f8f", g => { g.fillStyle = "#fff"; g.font = "900 132px Arial"; g.fillText(NO_STALL ? "אהלן וסהלן" : "הנחת תפילין", 512, 120, 940); g.font = "700 60px Arial"; g.fillText(NO_STALL ? "קפה, תה, ומילה טובה" : "דקה אחת. בחינם. באהבה.", 512, 246, 940); }), board = std({ map: skirt, roughness: 0.95 }); put(box(2.5, 0.05, 0.78), std({ color: NO_STALL ? 0x3a1f0f : 0x0d2350, roughness: 0.95 }), x, 0.8, front); put(new THREE.PlaneGeometry(2.5, 0.78), board, x, 0.41, front + 0.4); for (const s of [-1, 1]) put(box(0.02, 0.78, 0.78), std({ color: NO_STALL ? 0x331a0c : 0x0c1f47, roughness: 0.95 }), x + s * 1.24, 0.41, front); block(x, front, 2.6, 0.85, 0); under(x, z + 0.3, 4, 3.4); point(x, 2.1, z + 0.5, 0xffe2b4, 11, 6); put(tube(0.035, 0.05, 0.13, 12), BULB, x, 2.28, z + 0.5).castShadow = false;
  const T = 0.826;
  if (NO_STALL) { for (let i = 0; i < 12; i++) put(tube(0.032, 0.024, 0.07, 14), std({ color: 0xf5f3ee, roughness: 0.6 }), x - 0.9 + (i % 6) * 0.13, T + 0.035, front + (i > 5 ? 0.14 : 0)); for (const k of [0.25, 0.6]) { put(tube(0.05, 0.085, 0.2, 20), BRASS, x + k, T + 0.1, front); const h = put(tube(0.011, 0.011, 0.26, 8), BRASS, x + k + 0.15, T + 0.2, front); h.rotation.z = -1.1; } }
  else {
    /* שקיות קטיפה, זוג פתוח על השולחן, כיפות וספרים קטנים */
    const VELVET = std({ map: words(256, 256, "#1c2350", g => { g.strokeStyle = "#cfae5a"; g.lineWidth = 7; g.strokeRect(16, 16, 224, 224); g.fillStyle = "#cfae5a"; g.font = "700 60px 'Times New Roman'"; g.fillText("תפילין", 128, 132); }), roughness: 1 }), LEATHER = std({ color: 0x040404, roughness: 0.5, envMapIntensity: 0.4 });
    for (const [a, t] of [[-0.95, 0.1], [-0.6, -0.2], [-0.78, 0.5]]) { const m = put(box(0.24, 0.075, 0.21), VELVET, x + a, T + 0.04 + (t === 0.5 ? 0.08 : 0), front + (t === 0.5 ? -0.02 : 0)); m.rotation.y = t; }
    for (const a of [-0.1, 0.22]) { put(box(0.085, 0.014, 0.1), LEATHER, x + a, T + 0.008, front - 0.02); put(box(0.052, 0.052, 0.052), LEATHER, x + a, T + 0.04, front - 0.01); for (let i = 0; i < 4; i++) { const r = put(new THREE.TorusGeometry(0.055 + i * 0.012, 0.005, 5, 26), LEATHER, x + a + 0.02, T + 0.006 + i * 0.004, front + 0.17); r.rotation.x = Math.PI / 2; r.scale.z = 0.4; } }
    for (let i = 0; i < 7; i++) kippa(x + 0.62, T + 0.012 + i * 0.012, front - 0.12, 0.085); for (let i = 0; i < 9; i++) put(box(0.1, 0.012, 0.14), std({ color: [0xd8c9a0, 0x274a8f, 0x8c1c13][i % 3], roughness: 0.8 }), x + 0.98, T + 0.008 + i * 0.0125, front - 0.05).rotation.y = i * 0.13;
    for (let i = 0; i < 9; i++) { const m = sticker(i, 0.2, x - 1.02 + (i % 5) * 0.23, T + 0.004 + i * 0.0006, front + 0.29 - (i > 4 ? 0.04 : 0), 0, 0); m.rotation.set(-Math.PI / 2, 0, (rnd() - 0.5) * 0.5); }
    /* שני דגלים גבוהים ליד הדוכן, זזים ברוח */
    for (const [a, k] of [[-W / 2 - 0.35, 0], [W / 2 + 0.35, 1]]) { put(tube(0.018, 0.026, 3.7, 8), CHROME, x + a, 1.85, z - D / 2 - 0.35); put(tube(0.2, 0.22, 0.06, 18), METAL, x + a, 0.03, z - D / 2 - 0.35); const art = words(192, 768, k ? "#ffe34d" : "#ffffff", g => { g.fillStyle = k ? "#b3151b" : "#1a49a8"; g.font = "900 88px Arial"; NANACH.split(" ").forEach((w, i) => g.fillText(w, 96, 110 + i * 138, 176)); }), geo = new THREE.PlaneGeometry(0.62, 2.4, 10, 14).translate(0.32, 0, 0), m = put(geo, std({ map: art, roughness: 1, side: THREE.DoubleSide }), x + a, 2.4, z - D / 2 - 0.35), p = geo.attributes.position, base = Float32Array.from(p.array); STILL.push(m); let t = k * 3; LIVE.push(dt => { t += dt; for (let i = 0; i < p.count; i++) { const u = base[i * 3]; p.array[i * 3 + 2] = Math.sin(t * 2.6 - u * 6 + base[i * 3 + 1]) * 0.09 * u / 0.6; } p.needsUpdate = true; m.rotation.y = Math.sin(t * 0.4) * 0.3; }); BLOCKS.push([x + a, z - D / 2 - 0.35, 0.4, 0.4]); }
  }
  /* רמקול על חצובה */
  const s = [x + 1.05, z - 0.75]; put(tube(0.02, 0.02, 1.3, 8), METAL, s[0], 0.65, s[1]); put(box(0.36, 0.56, 0.32), BLACK, s[0], 1.55, s[1]); for (const [y, r] of [[1.46, 0.13], [1.7, 0.05]]) { put(new THREE.CircleGeometry(r, 26), std({ color: 0x26262a, roughness: 0.6 }), s[0], y, s[1] + 0.162); put(new THREE.TorusGeometry(r, 0.012, 8, 30), METAL, s[0], y, s[1] + 0.163); } if (!NO_STALL) sticker(0, 0.26, s[0], 1.32, s[1] + 0.163, 0, 0.06); block(s[0], s[1], 0.4, 0.4, 0.9);
}
const KNIT = drawing(256, 256, g => { g.fillStyle = "#f3f1ea"; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 6) for (let x = 0; x < 256; x += 6) { g.fillStyle = `rgba(90,84,70,${(x / 6 + y / 6) % 2 ? 0.16 : 0.03})`; g.fillRect(x, y, 5, 5); } g.fillStyle = "#1a49a8"; g.fillRect(0, 218, 256, 14); });
const KIPPA = std({ map: KNIT, roughness: 1, side: THREE.DoubleSide });
function kippa(x, y, z, r, parent = scene) { const m = put(new THREE.SphereGeometry(r, 26, 10, 0, Math.PI * 2, 0, 1.25), KIPPA, x, y, z, parent); m.scale.y = 0.62; m.position.y -= r * 0.18; return m; }
/* העגלה של מוטי */
function cart_() {
  const { x, z } = CART, RED = std({ color: col(soft(main, 0.7)), roughness: 0.45 }), art = words(1024, 256, "#f6e7c4", g => { g.fillStyle = "#7a1c12"; g.font = "900 118px Arial"; g.fillText("העגלה של מוטי", 512, 96, 960); g.font = "700 58px Arial"; g.fillText("נקניקיות · גרעינים · שתייה קרה", 512, 196, 960); });
  put(box(0.95, 0.62, 2), RED, x, 0.66, z); put(new THREE.PlaneGeometry(1.95, 0.5), std({ map: art, roughness: 0.7 }), x - 0.48, 0.68, z).rotation.y = -Math.PI / 2; put(box(1.05, 0.05, 2.1), ALU_, x, 1, z); for (const s of [-0.7, 0.7]) for (const k of [-0.36, 0.36]) { const w = put(new THREE.TorusGeometry(0.21, 0.035, 10, 28), BLACK, x + k, 0.24, z + s); w.rotation.y = Math.PI / 2; } block(x, z, 1.1, 2.15, 2.5);
  put(tube(0.02, 0.02, 1.5, 8), METAL, x + 0.1, 1.75, z); const top = put(new THREE.ConeGeometry(1.35, 0.42, 10, 1, true), std({ map: drawing(320, 32, g => { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#efe9da" : soft(main, 0.85); g.fillRect(i * 32, 0, 32, 32); } }), roughness: 1, side: THREE.DoubleSide }), x + 0.1, 2.55, z); top.rotation.y = 0.2;
  put(box(0.6, 0.12, 0.75), METAL, x, 1.08, z - 0.45); for (let i = 0; i < 7; i++) { const m = put(new THREE.CapsuleGeometry(0.018, 0.13, 4, 10), std({ color: 0x8a3322, roughness: 0.32 }), x - 0.05 + (i % 2) * 0.05, 1.165, z - 0.74 + i * 0.09); m.rotation.z = Math.PI / 2; } for (let i = 0; i < 6; i++) { const m = put(new THREE.CapsuleGeometry(0.036, 0.11, 6, 12), std({ color: 0xc98f4a, roughness: 0.85 }), x - 0.12, 1.07 + (i > 2 ? 0.06 : 0), z + 0.12 + (i % 3) * 0.09); m.rotation.z = Math.PI / 2; } for (const [c, k] of [[0xb3151b, 0.5], [0xd9a514, 0.6]]) { put(tube(0.028, 0.03, 0.16, 14), std({ color: c, roughness: 0.4 }), x - 0.2, 1.1, z + k); put(new THREE.ConeGeometry(0.02, 0.06, 12), std({ color: c, roughness: 0.4 }), x - 0.2, 1.21, z + k); }
  for (let i = 0; i < 8; i++) put(tube(0.03, 0.03, 0.12, 14), std({ color: [0xa3161c, 0x1b6b34, 0xd9d9d9, 0x1b4fa8][i % 4], roughness: 0.28, metalness: 0.5 }), x + 0.18 + (i % 2) * 0.08, 1.085, z + 0.35 + (i >> 1) * 0.08); point(x - 0.4, 1.9, z, 0xffd9a0, 6, 4);
}

/* ---------- אנשים שמגיעים לשער ---------- */
let feet_ = null;
async function gateCrowd() {
  paintSheet(sheetArt.image.getContext("2d"), badge()); sheetArt.needsUpdate = true;
  setMoves([["walk", WALK_], ["idle", IDLE_], ["clapStand", WALK_ * 2]]); const each = DEVICE.fans, looks = [["הקלאסית", "#1d2a4a"], ["פס חזה", "#151515"], ["שרוולים", "#6b6e76"], ["אלכסון", "#1d2a4a"]], idx = others.slice(0, DEVICE.light ? 3 : 4);
  for (let i = 0; i < idx.length; i++) crowd_.push(...await dressFlock(idx[i], { ...plainLook, design: looks[i][0], pants: looks[i][1], hairColor: ["שחור", "חום", "טבעי", "שחור"][i], ...(i === 3 && { plain: true, colors: ["#4a5560"] }) }, each, DEVICE.light ? 512 : 1024));
  const list = crowd_.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]), spots = [];
  for (const x of [2.3, 3.2, 6.6, 7.5]) for (let i = 0; i < 4; i++) spots.push([x + (Math.random() - 0.5) * 0.25, -6 + i * 0.95 + Math.random() * 0.2, Math.PI + (Math.random() - 0.5) * 0.7]);
  for (const [cx, cz, n] of [[-12.2, 1, 4], [-11.8, 5, 3], [12.4, 3.6, 4], [12, -3.5, 3], [-6, 8.4, 4], [4.6, 8.6, 3]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.5; spots.push([cx + Math.sin(a) * 0.75, cz + Math.cos(a) * 0.75, a + Math.PI]); }
  list.forEach((p, i) => { if (i < 12) Object.assign(p, { move: "walk", go: i % 2 ? 1 : -1, x: (Math.random() - 0.5) * 44, z: 9.9 + (i % 4) * 0.55, speed: 1.05 }); else if (spots[i - 12]) { [p.x, p.z, p.yaw] = spots[i - 12]; p.move = Math.random() < 0.14 ? "clapStand" : "idle"; } else p.hidden = true; if (p.go) p.yaw = p.go * Math.PI / 2; });
  feet_ = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.75, 0.62).rotateX(-Math.PI / 2), SPOT, list.length); feet_.frustumCulled = false; feet_.renderOrder = 1; scene.add(feet_);
}
const step_ = new THREE.Matrix4(); let beat_ = 0;
function liveGate(dt) {
  if (!feet_) return; beat_ += dt / BEAT; let n = 0;
  for (const p of crowd_) { if (p.hidden) continue; if (p.go) { p.x += p.go * dt * 1.12 * p.pace; if (Math.abs(p.x) > 24) p.x = -p.go * 24; } feet_.setMatrixAt(n++, step_.makeTranslation(p.x, 0.012, p.z)); }
  feet_.count = n; feet_.instanceMatrix.needsUpdate = true; moveCrowd(dt, beat_);
}

/* ---------- התפילין על הדמות ---------- */
ARMS.wrap = t => ({ L: [[0.34, -0.7, 0.5], [-0.42, 0.12, 0.85]], R: [[-0.32, -0.72, 0.45], [0.62, 0.16 + Math.sin(t * Math.PI) * 0.07, 0.66]] });
ARMS.pray = () => ({ L: [[0.34, -0.7, 0.5], [-0.42, 0.12, 0.85]], R: [[-0.42, -0.02, 0.72], [0.72, 0.62, -0.16]] });
const LEATHER_ = std({ color: 0x020202, roughness: 0.5, envMapIntensity: 0.35 }), boneAt = n => { const b = me.person.model.getObjectByName("Bip01_" + n); b.updateWorldMatrix(true, false); return [b, new THREE.Vector3().setFromMatrixPosition(b.matrixWorld)]; };
const worn = [];
/* הנקודות האמיתיות של הגוף בעולם, כדי שכיפה ורצועה ישבו על הראש ועל היד הזאת בדיוק */
function skinPoints(person, near) { const v = new THREE.Vector3(), out = []; person.person.model.updateMatrixWorld(true); person.person.model.traverse(o => { if (!o.isSkinnedMesh || !o.visible) return; const p = o.geometry.attributes.position; o.skeleton.update(); for (let i = 0; i < p.count; i++) { o.boneTransform(i, v.fromBufferAttribute(p, i)); v.applyMatrix4(o.matrixWorld); if (near(v)) out.push(v.clone()); } }); return out; }
function skull(person) {
  const bone = person.person.model.getObjectByName("Bip01_Head"); bone.updateWorldMatrix(true, false); const base = new THREE.Vector3().setFromMatrixPosition(bone.matrixWorld), y = person.root.rotation.y, ahead = new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), side = new THREE.Vector3(Math.cos(y), 0, -Math.sin(y)), pts = skinPoints(person, v => v.y > base.y + 0.03 && v.distanceTo(base) < 0.34); let top = -9; for (const p of pts) top = Math.max(top, p.y);
  const band_ = pts.filter(p => Math.abs(p.y - (top - 0.09)) < 0.02), f = band_.map(p => p.clone().sub(base).dot(ahead)), mid = base.clone().addScaledVector(ahead, (Math.max(...f) + Math.min(...f)) / 2); mid.y = top - 0.1; const rays = pts.map(p => { const d = p.clone().sub(mid), l = d.length(); return [d.divideScalar(l || 1), l]; });
  const reach = d => { const all = []; for (const [q, l] of rays) if (q.dot(d) > 0.982) all.push(l); all.sort((a, b) => a - b); return all[Math.floor(all.length * 0.72)] || 0.1; }, dir = (a, up) => ahead.clone().multiplyScalar(Math.cos(a) * Math.cos(up)).addScaledVector(side, Math.sin(a) * Math.cos(up)).setY(Math.sin(up));
  return { bone, mid, ahead, side, reach, dir, y };
}
const hug = (mesh, bone) => { mesh.castShadow = true; scene.add(mesh); mesh.updateMatrixWorld(true); bone.attach(mesh); return mesh; };
/* wide: חצי הזווית של הכיפה. נוטה קצת אחורה, כמו שחובשים */
function cover(person, wide = 0.78) {
  const h = skull(person), R = 9, N = 36, pos = [], uv = [], idx = [], pole = h.ahead.clone().multiplyScalar(-0.42).setY(0.9).normalize(), a = h.side, b = new THREE.Vector3().crossVectors(pole, a);
  const rad = []; for (let i = 0; i <= R; i++) for (let j = 0; j < N; j++) { const t = i / R * wide, q = j / N * 6.2832; rad.push([pole.clone().multiplyScalar(Math.cos(t)).addScaledVector(a, Math.sin(t) * Math.cos(q)).addScaledVector(b, Math.sin(t) * Math.sin(q)), 0]); } for (const o of rad) o[1] = h.reach(o[0]);
  for (let i = 0; i <= R; i++) for (let j = 0; j < N; j++) { const at_ = (y, x) => rad[Math.max(0, Math.min(R, y)) * N + (x + N) % N][1], l = i ? (at_(i, j) * 2 + at_(i, j - 1) + at_(i, j + 1) + at_(i - 1, j) + at_(i + 1, j)) / 6 : rad.slice(0, N).reduce((q, o) => q + o[1], 0) / N, p = h.mid.clone().addScaledVector(rad[i * N + j][0], l + 0.006); pos.push(p.x, p.y, p.z); uv.push(j / N * 2, 1 - i / R); if (i < R) { const k = i * N + j, n = i * N + (j + 1) % N; idx.push(k, k + N, n, n, k + N, n + N); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return hug(new THREE.Mesh(g, KIPPA), h.bone);
}
/* סרט עור שטוח שעובר בין נקודות, צמוד לגוף */
function ribbon(points, across, w) { const pos = [], idx = [], n = points.length; points.forEach((p, i) => { for (const s of [-1, 1]) { const q = p.clone().addScaledVector(across, s * w / 2); pos.push(q.x, q.y, q.z); } const k = i * 2, m = (i + 1) % n * 2; idx.push(k, m, k + 1, k + 1, m, m + 1); }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, STRAP_); }
const STRAP_ = std({ color: 0x020202, roughness: 0.55, envMapIntensity: 0.35, side: THREE.DoubleSide });
function headBox() {
  const h = skull(me), N = 40, ring = Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832; return h.dir(a, 0.36 * Math.cos(a) + 0.02); }), l = ring.map(h.reach), points = ring.map((d, i) => h.mid.clone().addScaledVector(d, (l[i] * 2 + l[(i + 1) % N] + l[(i + N - 1) % N]) / 4 + 0.004)); worn.push(hug(ribbon(points, UP, 0.011), h.bone));
  const g = new THREE.Group(), d = h.dir(0, 0.52); put(box(0.05, 0.05, 0.011), LEATHER_, 0, 0, 0, g); put(box(0.034, 0.034, 0.034), LEATHER_, 0, 0.002, 0.021, g); g.position.copy(h.mid).addScaledVector(d, h.reach(d) + 0.006); g.rotation.order = "YXZ"; g.rotation.set(-0.5, h.y, 0); worn.push(hug(g, h.bone));
}
/* חתך אחד של היד: כמה רחוק העור מהעצם בכל כיוון */
function slice_(from, to, t) {
  const [bone, a] = boneAt(from), [, b] = boneAt(to), axis = b.clone().sub(a), len = axis.length(); axis.normalize(); const u = new THREE.Vector3().crossVectors(axis, UP).normalize(), w = new THREE.Vector3().crossVectors(axis, u), N = 28, best = Array(N).fill(0), c = a.clone().addScaledVector(axis, len * t), d = new THREE.Vector3();
  for (const p of skinPoints(me, v => v.distanceTo(c) < 0.11)) { d.copy(p).sub(c); if (Math.abs(d.dot(axis)) > 0.03) continue; const x = d.dot(u), y = d.dot(w), i = Math.floor(((Math.atan2(y, x) / 6.2832 + 1) % 1) * N), r = Math.hypot(x, y); for (const k of [i - 1, i, i + 1]) best[(k + N) % N] = Math.max(best[(k + N) % N], r * (k === i ? 1 : 0.985)); }
  const known = best.filter(Boolean), mean = known.reduce((q, v) => q + v, 0) / (known.length || 1) || 0.045, r = best.map(v => v || mean), smooth = r.map((v, i) => (v * 2 + r[(i + 1) % N] + r[(i + N - 1) % N]) / 4 + 0.003); return { bone, axis, c, u, w, N, points: smooth.map((v, i) => { const q = (i + 0.5) / N * 6.2832; return c.clone().addScaledVector(u, Math.cos(q) * v).addScaledVector(w, Math.sin(q) * v); }) };
}
function armBox() {
  const s = slice_("L_UpperArm", "L_Forearm", 0.6), y = me.root.rotation.y, want = new THREE.Vector3(Math.sin(y) - Math.cos(y) * 0.25, 0.1, Math.cos(y) + Math.sin(y) * 0.25); worn.push(hug(ribbon(s.points, s.axis, 0.012), s.bone)); let p = s.points[0]; for (const q of s.points) if (q.clone().sub(s.c).normalize().dot(want) > p.clone().sub(s.c).normalize().dot(want)) p = q;
  const out = p.clone().sub(s.c).normalize(), g = new THREE.Group(); put(box(0.048, 0.048, 0.011), LEATHER_, 0, 0, 0, g); put(box(0.033, 0.033, 0.034), LEATHER_, 0, 0, 0.021, g); g.position.copy(p).addScaledVector(out, 0.003); g.up.copy(s.axis); g.lookAt(p.clone().addScaledVector(out, 1)); worn.push(hug(g, s.bone));
}
function turnOf(i) { const s = slice_("L_Forearm", "L_Hand", 0.24 + i * 0.105); s.points = s.points.map((p, k) => p.addScaledVector(s.axis, Math.sin(k / s.N * 6.2832) * 0.006 * (i % 2 ? 1 : 1.5))); worn.push(hug(ribbon(s.points, s.axis, 0.009), s.bone)); }
function unwrap() { for (const m of worn.splice(0)) m.removeFromParent(); }

/* ---------- מה קורה ברחבה ---------- */
const MAN = "new1", KID_ = "new2", mixed = l => l.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
/* מנגינה קופצת משלנו */
function hora(sec) { const n = [0, 0, 3, 5, 7, 7, 5, 3, 5, 5, 3, 2, 0, 2, 3, 0]; for (let i = 0; i < sec / 0.21; i++) { const f = 293.7 * 2 ** (n[i % 16] / 12); tone(f, 0.075, 0.2, "square", i * 0.21); tone(f * 2, 0.03, 0.15, "triangle", i * 0.21); if (i % 2 === 0) thud(i % 4 ? 0.35 : 0.75, i * 0.21); else tone(5200, 0.02, 0.04, "square", i * 0.21); } }
function gateNight(T) {
  const { st, c, F, P, says, beat, add, can, pay, nis, remember, save, message, pick, fresh } = T, man = P(MAN), kid = P(KID_), guard = P("stranger"), S = st.gate ??= { times: 0, laid: 0, own: 0, words: 0, stuck: {} }, WHERE = c.m.ground, wall = S.stuck[WHERE] ??= []; let left = false, laidNow = false;
  const run = f => async () => { await T.free(); if (!left) await f(); }, choose = (...o) => ask(o), close = () => { $("talk").hidden = true; };
  /* מי איפה */
  function place() {
    for (const id in people) T.away(id, 3); outfit(man.person, { ...plainLook, plain: true, colors: ["#e9e6dc", "#e9e6dc"], pants: "#15161c", shoes: "#101010", hairColor: "חום", glasses: "ראייה" }); outfit(kid.person, { ...plainLook, design: "הקבוצתית", hairColor: "שחור", scarf: main }); outfit(guard.person, { ...plainLook, plain: true, colors: ["#d8e021", "#15161c"], design: "שרוולים", pants: "#15161c", shoes: "#101010", hairColor: "שחור" });
    man.name = NO_STALL ? "אבו סאמי" : "גדי מהדוכן"; kid.name = "בחור בלי כרטיס"; guard.name = "המאבטח"; man.who = kid.who = null; man.shape = { nose: 1.16, jaw: 1.04, head: 1.02 };
    T.put(MAN, STALL.x + 0.1, STALL.z - 0.1, 0); T.put("stranger", 4.9, -5.9, 0); T.put("moti", CART.x + 1.05, CART.z - 0.2, -Math.PI / 2); T.put("sasson", 0.6, -0.9, 0.3); T.put("omer", 1.7, 0.2, -1.4); T.put("dudu", -0.5, 0.5, 1.5); T.put("nir", 1.4, -2.2, 0.2); T.put(KID_, -8.4, 3.4, 1.2);
    me.path = []; me.root.position.set(-1.6, 0, 4.4); me.yaw = me.root.rotation.y = Math.PI; camYaw = Math.PI; if (!NO_STALL) cover(man, 1.12); for (const s of wall) glue(...s);
  }
  /* ---------- מדבקות: מה שהדבקת נשאר פה, גם במשחקים הבאים ---------- */
  const PLACES = { wall: ["הקיר ליד השער", -3.5, 1.45, -6.885, 0, 2.6, 0.9], box: ["ארון החשמל", -1.4, 0.8, -5.63, 0, 0.3, 0.6], cart: ["העגלה של מוטי", CART.x - 0.484, 0.68, CART.z, -Math.PI / 2, 1.5, 0.3] };
  function glue(where, k, u, v, tilt, n = 0) { const p = PLACES[where]; if (!p) return null; const o = 0.034 + n * 0.0007; return sticker(k, where === "wall" ? 0.42 : 0.26, p[1] + Math.cos(p[4]) * u + Math.sin(p[4]) * o, p[2] + v, p[3] - Math.sin(p[4]) * u + Math.cos(p[4]) * o, p[4], tilt); }
  for (const id in PLACES) { const [name, x, y, z, ry] = PLACES[id], out = 0.55; item("spot_" + id, name, "להדביק מדבקה", new THREE.Group(), x + Math.sin(ry) * out, y, z + Math.cos(ry) * out, y + 0.75, { can: () => S.own + S.words > 0, use: () => stickOn(id) }); }
  const foe = mixed(["wall", "box"])[0]; { const m = glue(foe, FOE_, 0.05, 0.1, -0.12, 150); SPOTS[foe] = m; }
  async function stickOn(id) {
    mode = "talk"; me.path = []; keys.clear(); $("talk").hidden = false; const rival = SPOTS[id], b = document.createElement("b"), t = document.createElement("span"); b.textContent = PLACES[id][0]; t.textContent = rival ? `מישהו כבר הדביק פה: "${MATCH_.foe} היו פה". מה מדביקים מעל?` : `נשארו לך ${S.own + S.words} מדבקות. מה מדביקים?`; $("line").replaceChildren(b, t);
    const o = [...(S.words ? mixed(SAYINGS.map((x, i) => [x, 3 + i])).slice(0, 2).concat([[NANACH, Math.floor(Math.random() * 3)]]) : []), ...(S.own ? [[`של ${ORG}`, LOGO_], mixed(OURS.slice(2).map((x, i) => [x, FIRST_OURS + 2 + i]))[0]] : [])], i = await ask([...o.map(x => x[0]), "עוד לא"]); close(); if (!o[i]) { mode = "walk"; return; }
    const k = o[i][1], p = PLACES[id], s = [id, k, rival ? 0.05 : (Math.random() - 0.5) * p[5], rival ? 0.1 : (Math.random() - 0.5) * p[6], (Math.random() - 0.5) * 0.4, rival ? 160 : 20 + wall.length % 120], n = [Math.sin(p[4]), Math.cos(p[4])]; if (k >= FIRST_OURS) S.own--; else S.words--;
    mode = "scene"; const m = glue(...s); shot = { from: [m.position.x + n[0] * 1.25 + n[1] * 0.3, m.position.y + 0.15, m.position.z + n[1] * 1.25 - n[0] * 0.3], to: [m.position.x, m.position.y, m.position.z] }; me.root.visible = false; m.visible = false; await wait(700); m.visible = true; m.scale.setScalar(1.25); noiseBurst(1700, 0.8, 0.25, 0.14, "bandpass", 0.003); await wait(90); m.scale.setScalar(1); await wait(1500);
    wall.push(s); if (wall.length > 40) wall.shift(); add("respect", rival ? 4 : 1); if (rival) SPOTS[id] = null; remember(rival ? "כיסית אותם" : "המדבקה תישאר פה גם במשחקים הבאים"); save(); shot = null; me.root.visible = true; mode = "walk";
  }
  /* ---------- הדוכן ---------- */
  async function coffee() {
    await says(MAN, fresh("sami", ["שב, שב. קודם קפה, אחר כך כדורגל.", "אתם מהאוטובוס? תביא את כולם. הפינג'ן גדול.", "ארבעים שנה אני שופך פה קפה. שתי קבוצות, אותו קפה."])); const i = await choose("שחור, בלי סוכר.", "תן שניים. אחד בשביל ששון."); add("loyalty", 2); await says(MAN, i ? "למי שחושב על אחרים אני נותן גם עוגייה." : "ככה. קודם מר, אחר כך טוב. כמו עונה."); if (!laidNow) { laidNow = true; S.own += 3; await says("nir", "קח שלוש מדבקות שלנו. אבל תשאל את אבו סאמי איפה מותר."); }
  }
  async function stand() {
    if (NO_STALL) return coffee(); const last = c.last;
    if (laidNow) { await says(MAN, fresh("gadiAgain", ["פעם אחת ביום זה מספיק. עכשיו לך לשיר.", "אתה שוב? טוב, קח חיבוק.", `"${SAYINGS[Math.floor(Math.random() * SAYINGS.length)]}". תחשוב על זה בדקה התשעים.`])); return; }
    await says(MAN, S.laid && last && S.lastKey === last.key ? (last.d > 0 ? "אתה! בפעם שעברה הנחת, וניצחתם. אני לא אומר כלום. אני רק אומר." : last.d < 0 ? "בפעם שעברה הנחת, והפסדתם. זה לא עובד ככה, אחי. זה לא אוטומט של קולה." : "בפעם שעברה יצא תיקו. אולי הנחת רק חצי בכוונה.") : fresh("gadi", ["צדיק! בוא, דקה אחת. הנחת היום תפילין?", "אחי היקר! לפני שאתה צועק תשעים דקות, תן דקה אחת בשקט.", "הנה הגיע בן אדם עם פנים טובות. הנחת היום?", "עוד יש שמש. בוא, תספיק. הנחת היום?"]));
    const i = await choose("יאללה, בוא נניח.", "לא היום, אחי. אבל תן מדבקות.", "איך אתה תמיד שמח?");
    if (i === 2) { await says(MAN, fresh("happy", ["מי אמר תמיד? יש ימים שאני שמח בכוח. הרבי אמר מצווה, לא אמר קל.", "אני אוהד של קבוצה בליגה ג'. אם לא אהיה שמח מזה, ממה אהיה?"])); if (await choose("שכנעת. בוא נניח.", "אז תן לי קצת מזה, במדבקה.") === 0) await lay(); } else if (i === 0) await lay();
    if (!laidNow) { laidNow = true; await says(MAN, "אין לחץ, אין כעס. מדבקה כולם לוקחים."); }
    S.words = Math.min(12, S.words + 4); S.own = Math.min(12, S.own + 2); save(); await says(MAN, "קח ארבע. תדביק איפה שמישהו צריך לקרוא את זה."); remember("קיבלת מדבקות. אפשר להדביק על הקיר, על ארון החשמל ועל העגלה");
  }
  async function lay() {
    await says(MAN, look.mask !== "בלי" ? "קודם תוריד רגע את המסכה. פה אף אחד לא מצלם." : "יד שמאל. תרים שרוול. ככה, יפה."); close(); mode = "scene"; keys.clear(); me.path = []; focus = null; man.face = null; me.face = null;
    if (look.mask !== "בלי") outfit(me.person, { ...look, mask: "בלי" }); me.root.position.set(STALL.x + 0.35, 0, STALL.z + 1.85); me.yaw = me.root.rotation.y = 0.35; man.path = []; man.root.position.set(STALL.x + 1.62, 0, STALL.z + 1.75); man.yaw = man.root.rotation.y = -1.35; man.face = me; me.arm = "wrap"; me.beat = 0; const a = me.yaw, at_ = (r, u, h) => [me.x + Math.sin(a + u) * r, h, me.z + Math.cos(a + u) * r];
    shot = { from: at_(1.15, 0.55, 1.5), to: [me.x + Math.cos(a) * 0.14, 1.2, me.z - Math.sin(a) * 0.14 + 0.15] }; await wait(1300); me.life(0); armBox(); if (look.cap === "בלי") worn.push(cover(me)); await wait(500);
    $("drum").hidden = false; $("ringText").textContent = "לכרוך"; $("drumInfo").textContent = "שבע כריכות על היד"; await new Promise(done => { let n = 0; strike = () => { if (n >= 7) return; turnOf(n++); me.beat = n * 0.5; tone(240 + n * 22, 0.05, 0.12, "triangle"); $("drumInfo").textContent = `${n} מתוך 7`; if (n === 7) { strike = null; setTimeout(done, 600); } }; }); $("drum").hidden = true;
    shot = { from: at_(1.05, 0.3, 1.72), to: [me.x, 1.62, me.z] }; await wait(900); headBox(); await wait(1400); mode = "talk"; await says(MAN, "עכשיו תעצום עיניים, ותגיד אחריי. לאט, מילה מילה."); close(); mode = "scene"; me.arm = "pray"; master?.gain.setTargetAtTime(muted ? 0 : 0.16, audio.currentTime, 0.5); shot = { from: at_(1.5, -0.35, 1.7), to: [me.x, 1.5, me.z] }; $("chant").textContent = ""; await wait(4200);
    mode = "talk"; $("talk").hidden = false; const b = document.createElement("b"), t = document.createElement("span"); b.textContent = NAME; t.textContent = "לרגע לא שומעים את הרחוב. על מה אתה חושב?"; $("line").replaceChildren(b, t); const w = await choose("על אבא. שישמע אותנו מהיציע.", "שכולם יחזרו הביתה בשלום.", "על שלוש נקודות. לא מתבייש."); close(); mode = "scene"; await wait(1200); setVolume(); me.arm = null; add(w === 2 ? "respect" : "loyalty", 5); if (w === 1) add("heat", -4);
    mode = "talk"; await says(MAN, ["הוא שומע. תאמין לי שהוא שומע.", "זאת הבקשה הכי יפה ששמעתי היום. ושמעתי הרבה.", "גם זה בסדר. מבקשים מה שיש בלב."][w]); close(); unwrap(); if (look.mask !== "בלי") outfit(me.person, look); laidNow = true; S.laid++; S.lastKey = `${Season.state.year}-${c.m.round}`; F.match ||= w === 0 ? "רגע אחד של שקט, ואז מישהו לידך מתחיל את השיר של אבא שלך." : "על המעקה מולך יש מדבקה קטנה: \"אין שום ייאוש בעולם כלל\"."; shot = null; T.put(MAN, STALL.x + 0.1, STALL.z - 0.1, 0); me.root.position.set(STALL.x + 0.2, 0, STALL.z + 1.75); me.yaw = Math.PI; remember(S.laid === 1 ? "הנחת תפילין לפני המשחק" : `הנחת לפני ${S.laid} משחקים`); save();
  }
  /* ---------- עוד דברים שקורים, בכל פעם אחרים ---------- */
  const EXTRA = {
    dance: run(async () => {
      if (NO_STALL) return; await beat(MAN, async () => {
        await says(MAN, "רגע, רגע. הרמקול התעורר לחיים. אי אפשר לעמוד ככה!"); const i = await choose("כולם למעגל!", "תרקדו אתם, אני מצלם."); close(); mode = "scene"; focus = null; for (const [id, x, z] of [["dudu", -1.2, 1.4], ["omer", 0.5, 2.3], ["nir", -0.4, 3.2], [MAN, -1.9, 2.6]]) { P(id).path = []; P(id).root.position.set(x, 0, z); P(id).lookAt(-0.7, 2.3); P(id).face = null; } me.path = []; me.root.position.set(i ? -0.7 : -0.3, 0, i ? 4.6 : 1.6); me.lookAt(-0.7, 2.3); shot = { from: [-2.6, 2, 5.4], to: [-0.6, 1.15, 2.2] }; hora(9);
        const D = [P("dudu"), P("omer"), P("nir"), man, ...(i ? [] : [me])]; D.forEach((a, n) => { a.arm = n % 2 ? "clap" : "up"; }); let t = 0, was = performance.now() / 1000; const spin = setInterval(() => { const now = performance.now() / 1000; t += Math.min(0.1, now - was); was = now; D.forEach((a, n) => { const q = t * 0.7 + n / D.length * 6.283; a.root.position.set(-0.7 + Math.sin(q) * 0.92, Math.abs(Math.sin(t * 7.48)) * 0.085, 2.4 + Math.cos(q) * 0.92); a.yaw = q + Math.PI + 0.3; a.moving = true; a.beat = t * 2.38 + (n % 2) * 0.5; }); }, 30); $("chant").textContent = "לה לה לה לה, היי!"; await wait(9000); clearInterval(spin); $("chant").textContent = ""; for (const a of D) { a.root.position.y = 0; a.arm = null; a.moving = false; } shot = null; mode = "talk";
        add("loyalty", i ? 2 : 5); await says(MAN, i ? "יצא מטושטש, נכון? ככה זה, שמחה לא מצטלמת." : `ראית את ${P("nir").name}? הוא חייך. תרשום תאריך.`); T.put(MAN, STALL.x + 0.1, STALL.z - 0.1, 0); T.put("omer", 1.7, 0.2, -1.4); T.put("dudu", -0.5, 0.5, 1.5); T.put("nir", 1.4, -2.2, 0.2); me.root.position.set(-1.2, 0, 3.4);
      }, "המוזיקה בדוכן התחזקה. מה קורה שם?");
    }),
    kippot: run(async () => {
      if (NO_STALL) return; await T.free(); noiseBurst(500, 0.4, 0.3, 2.2, "lowpass", 0.6); remember("משב רוח! הכיפות של גדי עפו לכל הרחבה"); let got = 0; const all = mixed([[-2.6, 1.2], [-7.6, 2.3], [-3.4, 3.7], [2.6, 3.4], [-0.9, -3], [4.4, 1.3], [-8.7, -0.9]]).slice(0, 5), done = () => got === all.length;
      all.forEach(([x, z], i) => { const m = kippa(0, 0, 0, 0.085); m.position.set(0, 0, 0); m.rotation.set(Math.random() * 0.5, Math.random() * 6, Math.random() * 0.4); item("kip" + i, "כיפה", "להרים את הכיפה", m, x, 0.04, z, 0.5, { can: () => m.visible, use: () => { m.visible = false; got++; tone(700 + got * 90, 0.06, 0.12, "triangle"); goal(done() ? "תחזיר לגדי את הכיפות" : `לאסוף את הכיפות של גדי: ${got} מתוך ${all.length}`, done() ? man : ITEMS["kip" + all.findIndex((_, n) => ITEMS["kip" + n].mesh.visible)]); } }); }); goal(`לאסוף את הכיפות של גדי: 0 מתוך ${all.length}`, ITEMS.kip0);
      for (let i = 0; i < 500 && !done() && !left; i++) await wait(200); if (left) return; if (!done()) { all.forEach((_, i) => { ITEMS["kip" + i].mesh.visible = false; }); return; }
      await beat(MAN, async () => { await says(MAN, "חמש מתוך חמש! השישית בדרך לאילת, שיהיה לה בכיף.", "אתה יודע מה? מי שמתכופף בשביל אחרים, הגב שלו לא כואב. לא כתוב בשום מקום, המצאתי עכשיו."); add("loyalty", 3); add("respect", 3); S.words += 3; }, "תחזיר לגדי את הכיפות");
    }),
    ticket: run(async () => { await beat(KID_, async () => {
      await says(KID_, fresh("ticket", ["סליחה, אתה מהארגון, נכון? יש לך במקרה כרטיס מיותר?", "אחי, נגמרו הכרטיסים. נסעתי שעתיים. שעתיים!", "אבא שלי לקח אותי לפה בפעם הראשונה כשהייתי בן שש. היום נגמר לי הכסף בתחנת הדלק."])); const cheap = can(90), i = await choose(cheap ? `קח, על חשבון הקופה. (${nis(90)})` : "אין לי כסף לכרטיס, אבל בוא איתנו.", "תעמוד לידנו, אולי מישהו לא יגיע.", "היום לא, אחי. מצטער.");
      if (!i && cheap) { pay(-90, "כרטיס לבחור מהרחבה"); add("loyalty", 5); st.members++; await says(KID_, "אתה רציני? אני… איפה נרשמים אצלכם?"); message("ניר", "הבחור עם הכרטיס נרשם. הוא הביא גם חבר. אתה יודע מה זה עולה לנו?"); st.members++; }
      else if (i < 2) { const ok = Math.random() < 0.55; await says(KID_, "טוב. אני עומד פה. אני טוב בלעמוד."); if (ok) { await says("nir", "רועי חולה. יש כרטיס. תגיד לו שייכנס לפני שרועי מבריא."); add("loyalty", 4); st.members++; } else { await says("nir", "כולם הגיעו הפעם. אפילו דודו."); await says(KID_, "אז אשמע מבחוץ. גם משם שומעים אתכם."); add("loyalty", 1); } } else { add("loyalty", -2); await says(KID_, "הכול טוב. בהצלחה היום."); }
      kid.goTo(-9.3, 1.5); }, "מישהו מסתובב ברחבה ומחפש משהו", true); }),
    old: run(async () => { await beat("sasson", async () => {
      await says("sasson", fresh("gateBear", ["אתה רואה את האבן הזאת, מימין לשער? כל משחק אני נוגע בה. עשרים ושתיים שנה.", "לפני שנים לא היו פה מחסומים. היה שומר אחד, ודלי לקליפות."])); const i = await choose("גם אני נוגע.", "ואם שוכחים?"); await says("sasson", i ? "פעם שכחתי. ירדנו ליגה. אני לא אומר שזה קשור. אני אומר שלא שכחתי מאז." : "עכשיו זה גם שלך. ואל תספר לדודו, הוא יעשה מזה שיר."); add(i ? "respect" : "loyalty", 3); }, "ששון מסמן לך לבוא"); })
  };
  /* ---------- עגלה, ושיחות קטנות ---------- */
  async function food() {
    await says("moti", fresh("cartMoti", ["ביום משחק הבר נוסע אליכם. ארבעה גלגלים, אותם מחירים.", "נקניקייה בלחמנייה, חרדל, ובלי שאלות.", "גדי מהדוכן קנה ממני רק מים. אמרתי לו שהגרעינים כשרים. הוא לקח שלוש שקיות."])); if (S.fed === S.times) return says("moti", "אכלתם כבר. תשאירו משהו לאחרים."); const i = await choose(can(120) ? `אוכל לכל החבר'ה. (${nis(120)})` : "משהו קטן, רק בשבילי.", "רק באתי להגיד שלום."); if (i) return says("moti", "שלום. הנה, קיבלת שלום. חינם."); S.fed = S.times; if (can(120)) { pay(-120, "אוכל ברחבה"); add("loyalty", 3); await says("moti", "שמונה עם הכול, ואחת לדודו בלי כלום. הוא בדיאטה עד השריקה."); } else await says("moti", "קח, ותגיד לאמא שלך שאכלת.");
  }
  const TALKS = { sasson: ["תסתכל על הפנים שלהם עכשיו. בעוד שעה הם ייראו אחרת.", "השער נפתח. לא רצים. מי שרץ מגיע עייף."], omer: ["התוף כבר בפנים. אני מרגיש ערום בלעדיו.", "שמעת את הרמקול שם? הוא לא על הקצב. זה הורג אותי."], dudu: ["הדבקתי מדבקה על הגב של ניר. אל תגיד לו.", "ראית מי מגיע היום? כולם. אפילו השכן שלי, והוא שונא רעש."], nir: ["ספרתי אותנו פעמיים. יצא לי מספר אחר בכל פעם.", "מדבקות על הקיר, לא על הרכב של המשטרה. זה היה פעם אחת."], [KID_]: ["אתם נכנסים עכשיו? תשירו חזק. אני אשמע."] };
  const talk_ = a => (a === man ? stand() : a.id === "moti" ? food() : a === guard ? search() : says(a.id, fresh("gate" + a.id, TALKS[a.id])));
  /* ---------- הבידוק: מגלים אם מה שהבאתם עובר ---------- */
  let going = false;
  async function search() {
    const p = st.plan; await says("stranger", fresh("guard", ["ערב טוב. כרטיסים ביד, תיקים פתוחים, ידיים מהכיסים.", "עוד פעם אתם. טוב. מי ראשון?", "תעמדו בטור. טור זה אחד אחרי השני, למי ששכח."])); const i = await choose("בדוק. אין לנו מה להסתיר.", "רגע, עוד לא. יש לי עוד משהו ברחבה."); if (i) { await says("stranger", "אני פה. לצערי."); return; }
    if (p?.caught) { await says("stranger", "ומה זה, בתוך הבד? …אבוקות. יפה. אלה נשארות אצלי."); if (await choose("הן שלי. רק שלי.", "אין לי מושג איך זה הגיע לשם.") === 0) { add("respect", 6); add("heat", 5); await says("stranger", "רשמתי. תיכנסו, לפני שאני מתחרט."); } else { add("loyalty", -3); add("heat", 2); await says("stranger", "אף פעם אף אחד לא יודע. תיכנסו."); } }
    else if (p?.how === "fire") { await says("stranger", "למה התוף הזה כל כך כבד?"); if (await choose("כי הלב שלנו בפנים.", "תרים אותו אתה, ותגיד לי.") === 0) await says("stranger", "…עשרים שנה בעבודה, וכזה עוד לא שמעתי. לכו, לכו."); else { add("heat", 2); await says("stranger", "יש לי גב. תעברו."); } }
    else if (p?.tifo) await says("stranger", "וכל הבד הזה, מה מצויר עליו?", "אל תגיד לי. אני אראה מלמטה."); else await says("stranger", wall.length ? "המדבקות על הקיר, זה אתם? …השנייה מימין דווקא יפה." : "הכול בסדר. שיהיה משחק טוב.");
    going = true;
  }
  T.talk = async a => { await talk_(a); if (going && !left) { left = true; save(); T.exit(); } };
  T.go = async () => {
    S.times++; await wait(1200); remember(S.times === 1 ? "שעה למשחק. אפשר להסתובב, או ללכת ישר לשער" : pick(["שעה למשחק. הרחבה מתמלאת.", "הגעתם מוקדם. יש זמן."]));
    const extras = mixed(NO_STALL ? ["ticket", "old"] : ["dance", "kippot", "ticket", "old"].filter(k => k !== S.lastExtra)).slice(0, 2); S.lastExtra = extras[0]; await T.free(); await beat(MAN, stand, NO_STALL ? "יש ריח של קפה. לך לדוכן" : "מישהו צועק לך מהדוכן הלבן: \"צדיק!\"");
    for (const k of extras) { if (left) return; await wait(3500 + Math.random() * 3000); await EXTRA[k](); save(); } if (!left) goal("כשאתה מוכן, לך לשער", ITEMS.door);
  };
  return { place };
}
