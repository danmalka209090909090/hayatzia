/* האצטדיון: דשא, שערים, יציעים, גגות, זרקורים, שלטים ומסך התוצאה. נבנה לפי גודל המגרש האמיתי וצבעי הקבוצה המארחת.
   x לאורך המגרש, z לרוחב, 0 במרכז. היציע שלנו תמיד מאחורי השער בצד x שלילי */
"use strict";
const LX = 52.5, LZ = 34, GOAL_W = 3.66, GOAL_H = 2.44;
const HOME = Season.club(M.home), AWAY = Season.club(M.away), SEATS = M.crowd.seats;
camera.near = 0.12; camera.far = 700; scene.background = null;
scene.fog.color.set(0x0b0f18); scene.fog.density = 0.0016; renderer.toneMappingExposure = 0.92; renderer.shadowMap.enabled = false;
/* צבע של שידור לילה: פחות רווי, צללים עמוקים וקרירים */
THREE.ShaderChunk.encodings_fragment += `
#ifdef TONE_MAPPING
{ vec3 c_ = clamp(gl_FragColor.rgb, 0., 1.); float l_ = dot(c_, vec3(.3, .59, .11)); c_ = mix(vec3(l_), c_, .84); c_ = mix(c_, c_ * c_ * (3. - 2. * c_), .45); gl_FragColor.rgb = c_ * mix(vec3(.93, .98, 1.06), vec3(1.), smoothstep(0., .6, l_)); }
#endif`;
const lin = hex => new THREE.Color(hex).convertSRGBToLinear();

/* ---------- שמיים, עיר ואור ---------- */
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vAt; void main() { vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 vAt; void main() { float h = normalize(vAt).y; vec3 c = mix(vec3(.030, .036, .055), vec3(.0035, .005, .012), smoothstep(0., .5, h)); c += vec3(.055, .036, .022) * exp(-max(h, 0.) * 9.); gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }` })); sky.renderOrder = -5; sky.frustumCulled = false; scene.add(sky);
  /* שכונה מסביב: בניינים עם חלונות מוארים */
  const wall = drawing(256, 512, (g, w, h) => { g.fillStyle = "#1a1b20"; g.fillRect(0, 0, w, h); for (let y = 10; y < h - 10; y += 25) for (let x = 12; x < w - 14; x += 30) { const r = rnd(); g.fillStyle = r < 0.24 ? "#ffd896" : r < 0.33 ? "#dfe9ff" : r < 0.37 ? "#ffb562" : "#0c0d11"; g.fillRect(x, y, 14, 12); if (r < 0.33) { g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y, 14, rnd() * 7); } } });
  const mat = new THREE.MeshBasicMaterial({ map: wall, color: 0x8f8f96 });
  for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283 + rnd() * 0.06, d = 165 + rnd() * 130, w = 14 + rnd() * 16, h = 14 + rnd() * 26; const b = box(w, h, w * 0.8), uv = b.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / 22, uv.getY(k) * h / 44); put(b, mat, Math.cos(a) * d, h / 2, Math.sin(a) * d).rotation.y = -a + rnd(); }
  put(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), std({ color: 0x020203, roughness: 1 }), 0, -0.35, 0);
}
scene.add(new THREE.HemisphereLight(0xcfdcf5, 0x2b322e, 0.72));
for (const [x, z, k] of [[60, 70, 2], [-60, -70, 1.25], [70, -60, 0.6]]) { const l = new THREE.DirectionalLight(0xf3f7ff, k); l.position.set(x, 62, z); scene.add(l); }

/* ---------- הדשא ---------- */
const EDGE = 5.5, PW = (LX + EDGE) * 2, PH = (LZ + EDGE) * 2;
{
  const W = Math.min(4096, renderer.capabilities.maxTextureSize), k = W / PW, H = Math.round(PH * k);
  const map = drawing(W, H, g => {
    g.fillStyle = "#456228"; g.fillRect(0, 0, W, H); g.save(); g.scale(k, k); g.translate(PW / 2, PH / 2);
    const lane = LX * 2 / 18; for (let i = -1; i < 19; i++) { g.fillStyle = i % 2 ? "rgba(150,175,90,.10)" : "rgba(18,40,12,.13)"; g.fillRect(-LX + i * lane, -PH / 2, lane, PH); }
    for (let i = 0; i < 900; i++) { const x = (rnd() - 0.5) * PW, z = (rnd() - 0.5) * PH, r = 1 + rnd() * 5, s = g.createRadialGradient(x, z, 0, x, z, r); s.addColorStop(0, rnd() < 0.5 ? "rgba(20,50,10,.07)" : "rgba(170,190,90,.055)"); s.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = s; g.fillRect(x - r, z - r, r * 2, r * 2); }
    for (const s of [-1, 1]) for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()), x = s * (LX - 3 + Math.cos(a) * d * 3.4), z = Math.sin(a) * d * 3.6; g.fillStyle = `rgba(128,108,62,${0.05 + rnd() * 0.09})`; g.beginPath(); g.ellipse(x, z, 0.15 + rnd() * 0.5, 0.1 + rnd() * 0.3, a, 0, 7); g.fill(); }   // שחוק ליד השערים
    g.strokeStyle = "rgba(244,250,240,.93)"; g.fillStyle = "rgba(244,250,240,.93)"; g.lineWidth = 0.13;
    g.strokeRect(-LX, -LZ, LX * 2, LZ * 2); g.beginPath(); g.moveTo(0, -LZ); g.lineTo(0, LZ); g.stroke(); g.beginPath(); g.arc(0, 0, 9.15, 0, 7); g.stroke(); const dot = x => { g.beginPath(); g.arc(x, 0, 0.12, 0, 7); g.fill(); }; dot(0);
    for (const s of [-1, 1]) { const at = (d, w) => g.strokeRect(s > 0 ? LX - d : -LX, -w, d, w * 2); at(16.5, 20.16); at(5.5, 9.16); dot(s * (LX - 11)); const a = Math.acos(5.5 / 9.15); g.beginPath(); g.arc(s * (LX - 11), 0, 9.15, s > 0 ? Math.PI - a : -a, s > 0 ? Math.PI + a : a); g.stroke(); for (const t of [-1, 1]) { g.beginPath(); const b = s > 0 ? (t > 0 ? Math.PI : Math.PI / 2) : t > 0 ? Math.PI * 1.5 : 0; g.arc(s * LX, t * LZ, 1, b, b + Math.PI / 2); g.stroke(); } }
    g.restore();
  });
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping; map.anisotropy = 16;
  const blades = drawing(512, 512, g => { g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 15000; i++) { const x = rnd() * 512, y = rnd() * 512, a = rnd() * 6.28, l = 5 + rnd() * 12, v = 70 + rnd() * 130 | 0; g.strokeStyle = `rgba(${v},${v},${v * 0.8 | 0},.55)`; g.lineWidth = 0.7 + rnd() * 1.1; for (const [ox, oy] of [[0, 0], [x < 20 ? 512 : x > 492 ? -512 : 0, y < 20 ? 512 : y > 492 ? -512 : 0]]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); } } }, false);
  blades.anisotropy = 16;
  const mat = std({ map, roughness: 0.93, envMapIntensity: 0.35 });
  mat.onBeforeCompile = s => { s.uniforms.uBlades = { value: blades }; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uBlades;").replace("#include <map_fragment>", `#include <map_fragment>
vec2 g_ = vUv * vec2(${PW.toFixed(1)}, ${PH.toFixed(1)}); float b_ = texture2D(uBlades, g_ / 1.15).r * texture2D(uBlades, g_.yx / 4.7).r * 4.; diffuseColor.rgb *= mix(1., b_, .75);`); };
  put(new THREE.PlaneGeometry(PW, PH).rotateX(-Math.PI / 2), mat, 0, 0, 0);
  const track = std({ color: 0x07080a, roughness: 1, envMapIntensity: 0.15 }); put(new THREE.PlaneGeometry(PW + 26, PH + 26).rotateX(-Math.PI / 2), track, 0, -0.03, 0);
}

/* ---------- שערים. הרשת קופצת כשהכדור נכנס ---------- */
const WHITE = std({ color: 0xf2f4f6, roughness: 0.35 }), NETS = {};
const netArt = drawing(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = "rgba(240,244,250,.95)"; g.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } });
for (const s of [-1, 1]) {
  const g = new THREE.Group(), post = tube(0.06, 0.06, GOAL_H, 14), back = 2; g.position.x = s * LX; g.scale.x = s; scene.add(g);
  for (const z of [-GOAL_W, GOAL_W]) { put(post, WHITE, 0, GOAL_H / 2, z, g); put(tube(0.03, 0.03, back, 8), WHITE, back / 2, 0.03, z, g).rotation.z = Math.PI / 2; }
  put(tube(0.06, 0.06, GOAL_W * 2 + 0.12, 14), WHITE, 0, GOAL_H, 0, g).rotation.x = Math.PI / 2; put(tube(0.03, 0.03, GOAL_W * 2, 8), WHITE, back, 0.03, 0, g).rotation.x = Math.PI / 2;
  const mat = new THREE.MeshBasicMaterial({ map: netArt, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xc4c9d2, opacity: 0.8 }), pos = [], uv = [], idx = [];
  const sheet = (n, m, f) => { const b = pos.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, y, z, u, v] = f(i / n, j / m); pos.push(x, y, z); uv.push(u / 0.48, v / 0.48); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j; idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } };
  const deep = h => 0.9 + (back - 0.9) * (1 - h);                                         // למעלה הרשת קצרה, למטה עמוקה
  sheet(24, 10, (i, j) => [deep(j), j * GOAL_H, (i * 2 - 1) * GOAL_W, i * GOAL_W * 2, j * 2.7]); sheet(24, 3, (i, j) => [j * 0.9, GOAL_H, (i * 2 - 1) * GOAL_W, i * GOAL_W * 2, j * 0.9]);
  for (const z of [-1, 1]) sheet(6, 8, (i, j) => [i * deep(j), j * GOAL_H, z * GOAL_W, i * deep(j), j * GOAL_H]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); const m = put(geo, mat, 0, 0, 0, g); m.renderOrder = 4; NETS[s] = { geo, flat: pos.slice(), hit: null, t: 9 };
}
function shakeNets(dt) { for (const n of Object.values(NETS)) { if (n.t > 2.2) continue; n.t += dt; const p = n.geo.attributes.position, k = Math.exp(-n.t * 2.4) * Math.cos(n.t * 9) * 0.55 + Math.max(0, 1 - n.t) * 0.25; for (let i = 0; i < p.count; i++) { const x = n.flat[i * 3], y = n.flat[i * 3 + 1], z = n.flat[i * 3 + 2], d = (y - n.hit[0]) ** 2 + (z - n.hit[1]) ** 2; p.setX(i, x + (x > 0.3 ? Math.exp(-d * 0.8) * k : 0)); } p.needsUpdate = true; } }
for (const x of [-1, 1]) for (const z of [-1, 1]) { put(tube(0.018, 0.018, 1.5, 8), WHITE, x * LX, 0.75, z * LZ); put(new THREE.PlaneGeometry(0.42, 0.3), std({ color: lin(HOME.color), side: THREE.DoubleSide }), x * LX + 0.21, 1.34, z * LZ); }

/* ---------- יציעים ---------- */
const SEATING = [];                                      // כל מקום ישיבה: x, y, z, לאן פונים, באיזה יציע, שורה
const concrete = scanned("concrete_wall_007", { color: 0x8b8f95, roughness: 0.95, envMapIntensity: 0.4 }), stepMat = std({ color: 0x2b2d30, roughness: 0.95 }), roofMat = std({ color: 0x5d636b, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide }), beam = std({ color: 0x868c94, roughness: 0.5, metalness: 0.4 });
const DEEP = 0.8, SEAT_W = 0.52, OURS = "end-", stands = {};
/* name, איפה, סיבוב, אורך, שורות, גג. המקומי: x לאורך היציע, z אחורה */
function stand(name, x, z, turn, length, rows, roof) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g); g.updateMatrixWorld(true);
  const pos = [], uv = [], idx = [], quad = (a, b, c, d) => { const n = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (const p of [a, b, c, d]) { const flatX = a[0] === b[0] && b[0] === c[0]; uv.push((flatX ? p[2] : p[0]) / 3.2, (p[1] + p[2]) / 3.2); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const h = length / 2, tier = rows > 27 ? 17 : 99, at = []; let y = 1.15, d = 0;
  quad([-h, 0, 0], [h, 0, 0], [h, y, 0], [-h, y, 0]);
  for (let r = 0; r < rows; r++) {
    const rise = r < tier ? 0.4 : 0.53; if (r === tier) { quad([-h, y, d], [h, y, d], [h, y, d + 1.6], [-h, y, d + 1.6]); d += 1.6; quad([-h, y, d], [h, y, d], [h, y + 2.6, d], [-h, y + 2.6, d]); y += 2.6; }
    at.push([y, d]); quad([-h, y, d], [h, y, d], [h, y, d + DEEP], [-h, y, d + DEEP]); for (const s of [-1, 1]) { const a = [s * h, 0, d], b = [s * h, 0, d + DEEP], c = [s * h, y, d + DEEP], e = [s * h, y, d]; s > 0 ? quad(a, b, c, e) : quad(b, a, e, c); }
    d += DEEP; quad([-h, y, d], [h, y, d], [h, y + rise, d], [-h, y + rise, d]); y += rise;
  }
  quad([-h, y, d], [h, y, d], [h, y + 2.6, d], [-h, y + 2.6, d]); quad([h, 0, d + 0.3], [-h, 0, d + 0.3], [-h, y + 2.6, d + 0.3], [h, y + 2.6, d + 0.3]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx.map((v, i) => idx[i - i % 3 + [0, 2, 1][i % 3]])); geo.computeVertexNormals(); concrete.side = THREE.DoubleSide; put(geo, concrete, 0, 0, 0, g);
  const s = stands[name] = { g, length, rows: at, top: y, depth: d, turn, seats: [] }, block = Math.floor(17 / SEAT_W) * SEAT_W, gap = 1.25, blocks = Math.max(1, Math.round((length - 1) / (block + gap))), wide = (length - 1 - gap * (blocks - 1)) / blocks, each = Math.floor(wide / SEAT_W), v = new THREE.Vector3();
  for (let r = 0; r < rows; r++) for (let b = 0; b < blocks; b++) {
    const left = -h + 0.5 + b * (wide + gap), [ry, rd] = at[r]; if (b) for (const half of [0, 0.4]) put(box(gap - 0.1, 0.2, 0.4), stepMat, left - gap / 2, ry + 0.1 - (half ? 0 : 0.0), rd + half + 0.2, g).scale.y = half ? 1 : 0.02;
    for (let i = 0; i < each; i++) { v.set(left + (i + 0.5) * SEAT_W, ry, rd + 0.36).applyMatrix4(g.matrixWorld); const seat = { x: v.x, y: v.y, z: v.z, yaw: turn + Math.PI, stand: name, row: r, along: left + (i + 0.5) * SEAT_W }; s.seats.push(seat); SEATING.push(seat); }
  }
  const rail = std({ color: 0x8d9298, roughness: 0.4, metalness: 0.5 }); put(tube(0.03, 0.03, length, 8), rail, 0, 2.0, -0.02, g).rotation.z = Math.PI / 2; put(tube(0.02, 0.02, length, 8), rail, 0, 1.6, -0.02, g).rotation.z = Math.PI / 2; for (let i = 0; i <= length / 2.5; i++) put(tube(0.022, 0.022, 0.9, 6), rail, -h + i * 2.5, 1.57, -0.02, g);
  if (tier < 99 && rows > tier) put(tube(0.03, 0.03, length, 8), rail, 0, at[tier][0] + 0.85, at[tier][1] - 0.02, g).rotation.z = Math.PI / 2;
  if (roof) {
    const top = y + 6.2, front = Math.max(-1, d * 0.12), len = d + 1.5 - front, slab = put(box(length + 2, 0.14, len), roofMat, 0, top + 0.9, front + len / 2, g); slab.rotation.x = 0.055;
    for (let i = 0; i <= length / 7.5; i++) { const px = -h + i * 7.5; put(box(0.22, 0.42, len), beam, px, top + 0.55, front + len / 2, g).rotation.x = 0.055; put(tube(0.16, 0.16, top, 10), beam, px, top / 2, d + 0.7, g); put(tube(0.07, 0.07, len * 0.75, 8), beam, px, top - 0.35, front + len * 0.66, g).rotation.x = Math.PI / 2 - 0.16; }
    lampRow(g, length * 0.92, top + 0.95, front - 0.1);
  }
  return s;
}
const LAMP = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5.2, 5.6), fog: false }), glare = [];
function lampRow(g, length, y, z) { const n = Math.round(length / 4.4), v = new THREE.Vector3(); for (let i = 0; i < n; i++) { const x = -length / 2 + (i + 0.5) * length / n; put(box(1.5, 0.5, 0.25), BLACK, x, y, z, g); for (const k of [-0.48, 0, 0.48]) put(box(0.4, 0.36, 0.06), LAMP, x + k, y - 0.02, z - 0.13, g); v.set(x, y, z - 0.4).applyMatrix4(g.matrixWorld); glare.push(shine(v.x, v.y, v.z, 5.5, 0xdfe9ff, 0.42)); } }
function mast(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -z); scene.add(g); g.updateMatrixWorld(true); const top = 34;
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = put(tube(0.09, 0.13, top, 8), beam, a * 0.8, top / 2, b * 0.8, g); p.rotation.set(-b * 0.012, 0, a * 0.012); }
  for (let y = 1; y < top; y += 2.2) for (const s of [-1, 1]) { put(box(1.6, 0.06, 0.06), beam, 0, y, s * 0.8, g); put(box(0.06, 0.06, 1.6), beam, s * 0.8, y, 0, g); put(box(0.05, 2.75, 0.05), beam, 0, y + 1.1, s * 0.8, g).rotation.z = s * 0.62; }
  const head = new THREE.Group(); head.position.set(0, top + 2, 0.7); head.rotation.x = 0.3; g.add(head); put(box(6.6, 4.4, 0.2), BLACK, 0, 0, 0, head); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) put(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14).rotateX(Math.PI / 2), LAMP, -2.65 + i * 1.06, -1.55 + j * 1.03, 0.13, head);
  const v = new THREE.Vector3(0, top + 2, 1.4).applyMatrix4(g.matrixWorld); glare.push(shine(v.x, v.y, v.z, 26, 0xdce8ff, 0.6), shine(v.x, v.y, v.z, 9, 0xffffff, 0.7));
}
const per = Math.floor(100 / SEAT_W), endPer = Math.floor(66 / SEAT_W), clampRows = (n, a, b) => Math.max(a, Math.min(b, Math.round(n)));
const BIG_GROUND = SEATS > 9000, sides = SEATS > 4000 ? 2 : 1, ownRows = clampRows(SEATS / 700, 11, 30), restRows = BIG_GROUND ? clampRows((SEATS - ownRows * endPer) / (2 * per + endPer), 9, 44) : clampRows((SEATS - ownRows * endPer) / (sides * per), 7, 24);
{
  const sideAt = LZ + 7.5, endAt = LX + 8;
  stand(OURS, -endAt, 0, -Math.PI / 2, 68, ownRows, SEATS > 20000);
  stand("side+", 0, sideAt, 0, 104, restRows, true); if (sides > 1) stand("side-", 0, -sideAt, Math.PI, 104, restRows, SEATS > 9000);
  if (BIG_GROUND) stand("end+", endAt, 0, Math.PI / 2, 68, restRows, SEATS > 20000);
  if (SEATS <= 20000) for (const x of [-1, 1]) for (const z of [-1, 1]) mast(x * 66, z * (BIG_GROUND ? 50 : 47));
  /* גדר וקיר איפה שאין יציע */
  const fence = std({ color: 0x6b7178, roughness: 0.8 }); if (sides < 2) put(box(130, 2.6, 0.2), fence, 0, 1.3, -sideAt - 4); if (!BIG_GROUND) put(box(0.2, 2.6, 84), fence, endAt + 4, 1.3, 0);
}

/* הכיסאות: צורה אחת קטנה, אלפי פעמים, בצבעי הקבוצה המארחת */
{
  const shape = new THREE.Shape([[0, 0], [0.4, 0.02], [0.43, 0.42], [0.39, 0.42], [0.36, 0.07], [0, 0.05]].map(p => new THREE.Vector2(...p))), geo = DEVICE.light ? new THREE.BufferGeometry() : new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: false }); if (DEVICE.light) { geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.04, 0, 0, 0.04, 0.42, 0.38, 0.05, 0.42, 0.38, 0.05, 0, 0.38, 0.05, 0, 0.38, 0.05, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); geo.computeVertexNormals(); } geo.translate(0, 0, -0.21).rotateY(-Math.PI / 2); geo.translate(0, 0.36, -0.12);
  const mesh = new THREE.InstancedMesh(geo, std({ color: 0xffffff, roughness: 0.55, side: DEVICE.light ? THREE.DoubleSide : THREE.FrontSide }), SEATING.length), m = new THREE.Matrix4(), a = lin(HOME.color).multiplyScalar(0.75), b = lin(HOME.color2).multiplyScalar(0.45), c = new THREE.Color();
  SEATING.forEach((s, i) => { m.makeRotationY(s.yaw + Math.PI).setPosition(s.x, s.y, s.z); mesh.setMatrixAt(i, m); const stripe = Math.sin(s.along * 0.24 + s.row * 0.5) > 0.72; c.copy(stripe ? b : a).multiplyScalar(0.8 + rnd() * 0.25); mesh.setColorAt(i, c); }); mesh.frustumCulled = false; mesh.userData.crowd = true; scene.add(mesh);
}

/* ---------- שלטי פרסום מסביב לדשא, ספסלים ומסך ---------- */
const adArt = drawing(4096, 96, g => { const list = [["פלאפל השכונה", "#0c3a1a", "#ffe9a8"], ["היציע", "#101014", "#ffffff"], ["מוסך אבי ובניו", "#0d2a6b", "#ffffff"], ["קפה שלוש בלילה", "#5a1212", "#ffd9b0"], ["קול אחד", "#f2f2f2", "#111111"], ["מאפיית הבוקר", "#c98a12", "#1a1206"], ["הובלות דודו", "#13343a", "#baf5ff"], [M.home, HOME.color, HOME.color2]]; list.forEach(([t, bg, fg], i) => { g.fillStyle = bg; g.fillRect(i * 512, 0, 512, 96); g.fillStyle = fg; g.direction = "rtl"; g.font = "900 62px 'Segoe UI Black', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, i * 512 + 256, 50, 470); }); });
adArt.wrapT = THREE.ClampToEdgeWrapping; adArt.anisotropy = 16;
{
  const mat = new THREE.MeshBasicMaterial({ map: adArt, color: new THREE.Color(1.15, 1.15, 1.15) }), board = (x, z, turn, length) => { const g = new THREE.PlaneGeometry(length, 0.92), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * length / 40); const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = turn; scene.add(h); put(g, mat, 0, 0.5, 0.06, h); put(box(length, 0.98, 0.1), BLACK, 0, 0.49, 0, h); };
  board(0, -LZ - 4.2, 0, 98); board(0, LZ + 4.2, Math.PI, 98); for (const s of [-1, 1]) for (const z of [-1, 1]) board(s * (LX + 4.6), z * 19.5, -s * Math.PI / 2, 27);
  const glass = std({ color: 0x9fb4c4, roughness: 0.1, transparent: true, opacity: 0.28, side: THREE.DoubleSide }), seat = std({ color: lin(HOME.color).multiplyScalar(0.6), roughness: 0.6 });
  for (const x of [-12, 12]) { put(box(8, 0.08, 1.6), std({ color: 0xe9ecef, roughness: 0.4 }), x, 2.15, LZ + 5.9); put(box(8, 2.1, 0.06), glass, x, 1.1, LZ + 6.6); for (let i = 0; i < 8; i++) put(box(0.55, 0.9, 0.55), seat, x - 3.4 + i * 0.97, 0.45, LZ + 6.1); }
}
const screenArt = drawing(1024, 420, () => {});
{
  const w = BIG_GROUND ? 15 : 9, h = w * 0.41, e = stands["end+"], x = e ? LX + 8 + e.depth + 1 : LX + 14, y = e ? e.top + 2.6 + h / 2 + (SEATS > 20000 ? -2 : 0) : 7.5, g = new THREE.Group(); g.position.set(SEATS > 20000 ? LX + 9 : x, SEATS > 20000 ? e.top + 5 : y, SEATS > 20000 ? 0 : -16); g.rotation.y = -Math.PI / 2; scene.add(g);
  put(box(w + 0.5, h + 0.5, 0.4), BLACK, 0, 0, -0.25, g); put(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: screenArt, color: new THREE.Color(1.3, 1.3, 1.3), fog: false }), 0, 0, 0, g); if (SEATS <= 20000) for (const s of [-1, 1]) put(tube(0.2, 0.2, g.position.y, 10), METAL, s * w * 0.35, -g.position.y / 2, -0.5, g);
}
function drawScreen(score, clock) {
  const g = screenArt.image.getContext("2d"), side = (c, x, name, n) => { g.fillStyle = c.color; g.fillRect(x, 84, 512, 336); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, 330, 512, 90); g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 12; g.lineJoin = "round"; g.font = "900 210px 'Segoe UI Black', Arial"; g.strokeText(n, x + 256, 214); g.fillText(n, x + 256, 214); g.font = "700 48px 'Segoe UI', Arial"; g.lineWidth = 7; g.strokeText(name, x + 256, 374, 480); g.fillText(name, x + 256, 374, 480); };
  g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillStyle = "#07080b"; g.fillRect(0, 0, 1024, 420); side(HOME, 512, M.home, score[0]); side(AWAY, 0, M.away, score[1]); g.fillStyle = "#07080b"; g.fillRect(0, 0, 1024, 84); g.fillStyle = "#ffd36a"; g.font = "800 58px 'Segoe UI', Arial"; g.fillText(clock, 512, 44); screenArt.needsUpdate = true;
}
function liveGround(dt) { shakeNets(dt); adArt.offset.x = (adArt.offset.x + dt * 0.006) % 1; }
