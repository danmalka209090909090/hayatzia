/* הקהל ביציעים. מי שקרוב למצלמה הוא אדם תלת ממדי מלא שזז, וכל השאר תמונות של אותם אנשים בדיוק,
   שצולמו כאן בטעינה מכל הכיוונים ובכל התנוחות. ככה כל האצטדיון מלא והמחשב לא נתקע */
"use strict";
const FANS = [], VIEWS = 5, POSES = 8, [CELL_W, CELL_H] = DEVICE.cell, COLS = 32, KINDS = 18, CELL_M = 1.3, NEAR = 8.5, NEAR_MAX = DEVICE.near;
setMoves([["idle", IDLE_], ["clapStand", 64], ["pumpStand", 64], ["singStand", 64], ["upStand", 64], ["booStand", 64], ["headStand", WALK_], ["flagStand", 64], ["flareStand", WALK_], ["sit", 1], ["walk", WALK_], ["run", WALK_], ["runUp", WALK_]]);
/* מצב הרוח של כל קבוצת קהל: 0 שלנו, 1 האולטראס שלהם, 2 שאר הקהל הביתי, 3 סדרנים */
const MOOD = { now: [1, 1, 0, 0], was: [0, 0, 0, 0], since: [9, 9, 9, 9], level: [0.7, 0.6, 0.1, 0] }, WATCH = 0, SING = 1, GOAL = 2, SAD = 3, BOO = 4, CLAP = 5, DOWN = 6;
function mood(side, mode, level = MOOD.level[side]) { MOOD.level[side] = level; if (MOOD.now[side] === mode) return; MOOD.was[side] = MOOD.now[side]; MOOD.now[side] = mode; MOOD.since[side] = 0; }
const modeOf = p => (MOOD.since[p.side] > p.phase * 0.8 ? MOOD.now[p.side] : MOOD.was[p.side]);

const atlas = new THREE.WebGLRenderTarget(COLS * CELL_W, Math.ceil(KINDS * VIEWS * POSES / COLS) * CELL_H, { encoding: THREE.sRGBEncoding, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 8 });
const booth = new THREE.Scene(), lens_ = new THREE.OrthographicCamera(-CELL_M / 2, CELL_M / 2, CELL_M * CELL_H / CELL_W / 2, -CELL_M * CELL_H / CELL_W / 2, 0.1, 20); lens_.position.set(0, 1.1375 + Math.sin(0.2) * 6, Math.cos(0.2) * 6); lens_.lookAt(0, 1.1375, 0);
booth.add(new THREE.HemisphereLight(0xdde6f8, 0x3a4438, 1.5)); for (const [x, z, k] of [[3, 4, 1.7], [-4, 1, 0.9]]) { const l = new THREE.DirectionalLight(0xffffff, k); l.position.set(x, 5, z); booth.add(l); }
const scarfArt = drawing(64, 256, g => { for (let y = 0; y < 256; y++) { g.fillStyle = Math.floor(y / 32) % 2 ? soft(second, 0.85) : soft(main, 0.85); g.fillRect(0, y, 64, 1); if (y % 4 < 1) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, y, 64, 1); } } });
const scarfRing = new THREE.TorusGeometry(0.082, 0.03, 9, 24); { const uv = scarfRing.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i) * 2); scarfRing.rotateX(Math.PI / 2 + 0.25); }
const scarfMat_ = std({ map: scarfArt, roughness: 1 });
/* מצלם סוג אחד של אוהד: 5 כיוונים כפול 8 תנוחות */
const SHOTS = [["idle", 0.2], ["clapStand", 0], ["clapStand", 0.125], ["pumpStand", 0], ["pumpStand", 0.125], ["upStand", 0], ["headStand", 0], ["sit", 0]];
function picture(kind, group, scarfed) {
  const was = [renderer.toneMapping, renderer.autoClear, renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha()], ring = new THREE.Mesh(scarfRing, scarfMat_), m = new THREE.Matrix4();
  renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.setClearColor(0, 0); for (const x of group.meshes) { booth.add(x); x.count = 1; x.visible = true; } if (scarfed) booth.add(ring);
  for (let pose_ = 0; pose_ < POSES; pose_++) for (let view = 0; view < VIEWS; view++) {
    const [name, t] = SHOTS[pose_], yaw = view * Math.PI / 4, row = MOVES[name].row + Math.floor(MOVES[name].n * t), n = kind * VIEWS * POSES + pose_ * VIEWS + view, p = { group, row, x: 0, z: 0, yaw, wide: 1, tall: 1 };
    m.makeRotationY(yaw); for (const x of group.meshes) { x.setMatrixAt(0, m); x.instanceMatrix.needsUpdate = true; } group.move.setXYZ(0, row, 0, 0); group.move.needsUpdate = true; handOf(p, 2, ring.position); ring.position.y += 0.012; ring.rotation.y = yaw;
    atlas.viewport.set(n % COLS * CELL_W, Math.floor(n / COLS) * CELL_H, CELL_W, CELL_H); atlas.scissor.copy(atlas.viewport); atlas.scissorTest = true; renderer.setRenderTarget(atlas); renderer.clear(); renderer.render(booth, lens_);
  }
  renderer.setRenderTarget(null); for (const x of group.meshes) { scene.add(x); x.count = 0; } ring.removeFromParent(); [renderer.toneMapping, renderer.autoClear] = was; renderer.setClearColor(was[2], was[3]);
}

/* ---------- התמונות באצטדיון ---------- */
let cards = null, hideAt = null;
const cardMat = new THREE.ShaderMaterial({
  uniforms: { uAtlas: { value: atlas.texture }, uBeat: { value: 0 }, uTime: { value: 0 }, uNow: { value: MOOD.now }, uWas: { value: MOOD.was }, uSince: { value: MOOD.since }, uLevel: { value: MOOD.level }, uFog: { value: scene.fog.color }, uDense: { value: scene.fog.density }, uFire: { value: 0 } },
  vertexShader: `attribute vec3 iAt; attribute vec4 iLook; attribute vec2 iSide; uniform float uBeat, uTime, uNow[4], uWas[4], uSince[4], uLevel[4], uFire; varying vec2 vUv, vCell; varying float vFar, vTint, vLow, vFire;
void main() {
  float yaw = iLook.x, kind = iLook.y, phase = iLook.z, keen = iLook.w; int side = int(iSide.x + .5);
  float now = uNow[side], was = uWas[side], since = uSince[side], level = uLevel[side], mode = since > phase * .8 ? now : was;
  float t = uBeat + (fract(phase * 7.) - .5) * .18, hit = pow(abs(cos(t * 3.14159)), 3.), pose = 0., jump = 0.; bool on = keen < level;
  if (mode < .5) pose = side == 2 && keen > .1 ? 7. : 0.;
  else if (mode < 1.5) { if (on) { pose = phase < .5 ? (hit > .5 ? 1. : 2.) : (hit > .5 ? 3. : 4.); jump = keen < level - .45 ? abs(sin(t * 3.14159)) * .13 : 0.; } else pose = side == 2 && keen > .75 ? 7. : 0.; }
  else if (mode < 2.5) { pose = keen < .9 ? 5. : 3.; jump = abs(sin(uTime * (6. + phase * 1.5) + phase * 20.)) * .32 * exp(-since * .12); }
  else if (mode < 3.5) pose = keen < .62 ? 6. : 0.;
  else if (mode < 4.5) pose = keen < .7 ? (fract(uTime * 1.7 + phase) > .5 ? 3. : 4.) : 0.;
  else if (mode < 5.5) pose = fract(uTime * 2.3 + phase) > .5 ? 1. : 2.;
  else pose = keen < .95 ? 7. : 0.;
  if (iSide.y > 1.5) { pose = iSide.y > 2.5 ? 0. : 5.; jump = 0.; }
  vec2 to = cameraPosition.xz - iAt.xz; float rel = yaw - atan(to.x, to.y); rel = atan(sin(rel), cos(rel)); float view = floor(abs(rel) / .785398 + .5), flip = rel < 0. ? -1. : 1.;
  float n = kind * 40. + pose * 5. + view; vCell = vec2(mod(n, 32.), floor(n / 32.)); vUv = vec2(position.x * flip + .5, position.y); vLow = position.y; vTint = .82 + fract(phase * 13.) * .3;
  vec3 right = normalize(vec3(to.y, 0., -to.x)); float s = .95 + fract(phase * 31.) * .11; vec3 at = iAt + right * position.x * ${CELL_M.toFixed(3)} * s + vec3(0., position.y * ${(CELL_M * CELL_H / CELL_W).toFixed(4)} * s + jump, 0.);
  vec4 v = viewMatrix * vec4(at, 1.); vFar = -v.z; vFire = side == 0 ? uFire : 0.; gl_Position = iSide.y > .5 && iSide.y < 1.5 ? vec4(2., 2., 2., 1.) : projectionMatrix * v;
}`,
  fragmentShader: `uniform sampler2D uAtlas; uniform vec3 uFog; uniform float uDense; varying vec2 vUv, vCell; varying float vFar, vTint, vLow, vFire;
void main() {
  vec2 size = vec2(${COLS}., ${atlas.height / CELL_H}.); vec2 uv = (vCell + clamp(vUv, .012, .988)) / size; vec4 c = texture2D(uAtlas, uv); if (c.a < .45) discard;
  vec3 col = c.rgb / c.a * vTint * mix(.2, .84, smoothstep(.0, .5, vLow)); col *= mix(vec3(1.), vec3(1.5, .62, .52), vFire); float f = 1. - exp(-vFar * vFar * uDense * uDense); gl_FragColor = vec4(mix(col, uFog, f), 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}` });

/* ---------- מי יושב איפה ---------- */
const EYE = (() => { const s = stands[OURS], r = Math.min(s.rows.length - 2, Math.round(s.rows.length * 0.36)), [y, d] = s.rows[r]; return new THREE.Vector3(-LX - 8 - d - 0.4, y + 1.98, -3.2); })();   // המקום שלך ביציע
const kinds = [];                                        // 0 עד 7 שלנו, 8 עד 11 קהל ביתי, 12 עד 15 אוהדי היריבה, 16 סדרנים, 17 שוטרים
const GUARD_ = [];                                       // הסדרנים והשוטרים, שמורים לריצה על הדשא
function place(seat, side, kind, extra) { const p = { x: seat.x + (Math.random() - 0.5) * 0.12, y: seat.y, z: seat.z + (Math.random() - 0.5) * 0.12, yaw: seat.yaw + (Math.random() - 0.5) * 0.22, side, kind, seat, tall: 0.95 + Math.random() * 0.1, wide: 0.95 + Math.random() * 0.12, move: "idle", last: "idle", mix: 0, phase: Math.random(), keen: Math.random(), pace: 0.94 + Math.random() * 0.12, walked: Math.random() * 9, hidden: false, ...extra }; p.floor = p.y; p.no = FANS.length; FANS.push(p); return p; }
function seatEveryone() {
  const pick = list => list[Math.floor(Math.random() * list.length)], shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const regular = [8, 9, 10, 11], foes = [12, 12, 13, 13, 14, 15], ours = [0, 1, 2, 3, 4, 5, 6, 7], end = stands[OURS].seats, far = stands["end+"] || stands["side-"] || stands["side+"], used = new Set(), dressed = new Map(), unlike = s => { const near_ = [[-SEAT_W, 0], [SEAT_W, 0], [0, -1], [0, 1]].map(([a, r]) => dressed.get(`${Math.round((s.along + a) * 4)}|${s.row + r}`)); let k; do k = pick(ours); while (near_.includes(k)); dressed.set(`${Math.round(s.along * 4)}|${s.row}`, k); return k; };   // שכנים לא לבושים אותו דבר
  /* המשפחה שלנו: גוש אחד צפוף באמצע */
  const near = end.slice().sort((a, b) => Math.abs(a.along) + a.row * 0.35 - Math.abs(b.along) - b.row * 0.35), n = Math.min(M.ours, Math.floor(end.length * (M.us ? 0.985 : 1))); near.slice(0, n).forEach(s => { used.add(s); if (Math.random() < 0.985 && Math.hypot(s.x - EYE.x, s.z - EYE.z) > 0.75) place(s, 0, unlike(s)); });
  const wide = n < end.length * 0.9 ? Math.max(...near.slice(0, n).map(s => Math.abs(s.along))) + 6 : 99;
  /* האולטראס שלהם: בחוץ הם אורחים בפינה, ובבית שלהם הם כל היציע מולנו */
  const theirs = M.us ? Math.min(M.crowd.away, far.seats.length * 0.6) : Math.min(M.crowd.total * 0.3, far.seats.length * 0.97), block = far.seats.slice().sort((a, b) => (M.us ? a.along - b.along : Math.abs(a.along) - Math.abs(b.along)) + (a.row - b.row) * 0.4).slice(0, theirs); block.forEach(s => { used.add(s); if (Math.random() < 0.97) place(s, 1, pick(foes)); });
  const line = M.us && block.length ? Math.max(...block.map(s => s.along)) + 4 : -999;
  const rest = shuffle(SEATING.filter(s => !used.has(s) && (s.stand !== OURS || Math.abs(s.along) > wide) && !(M.us && far.seats.includes(s) && s.along < line))), left = Math.max(0, Math.min(rest.length * 0.985, (M.crowd.total - M.crowd.away) * Math.min(1, SEATING.length / SEATS) - (M.us ? n : theirs))); rest.slice(0, left).forEach(s => place(s, 2, pick(regular)));
  for (let i = 0; i < 9; i++) place({ x: -LX - 6.9, y: 0, z: -26 + i * 6.5 + (Math.abs(i - 4) < 1 ? 2.8 : 0), yaw: -Math.PI / 2 }, 3, 16);
  for (const x of [-12, 12]) for (let i = 0; i < 7; i++) place({ x: x - 3 + i * 0.98, y: 0.42, z: LZ + 6, yaw: Math.PI }, 3, x < 0 ? regular[i % 2] : foes[i % 2], { benched: true });
  const geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); geo.index = q.index; geo.attributes.position = q.attributes.position; const a = new Float32Array(FANS.length * 3), b = new Float32Array(FANS.length * 4), c = new Float32Array(FANS.length * 2);
  FANS.forEach((p, i) => { a.set([p.x, p.y - 0.02, p.z], i * 3); b.set([p.yaw, p.kind, p.phase, p.keen], i * 4); c.set([p.side, 0], i * 2); });
  geo.setAttribute("iAt", new THREE.InstancedBufferAttribute(a, 3)); geo.setAttribute("iLook", new THREE.InstancedBufferAttribute(b, 4)); hideAt = new THREE.InstancedBufferAttribute(c, 2); hideAt.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("iSide", hideAt); geo.instanceCount = FANS.length;
  cards = new THREE.Mesh(geo, cardMat); cards.frustumCulled = false; scene.add(cards);
}
async function loadFans(tick) {
  const all = others.slice(), designs = Object.keys(DESIGNS).filter(d => d !== look.design), foe = Season.club(M.foe), plain = (colors, o) => ({ ...plainLook, plain: true, colors, ...o });
  const hairs = ["טבעי", "שחור", "חום", "טבעי", "אפור", "שחור", "חום", "טבעי"], pants = ["#151515", "#1d2a4a", "#39424a", "#1d2a4a", "#6b6e76"], tee = (c, i) => plain([c.color, i % 2 ? c.color2 : c.color, c.color2], { design: i % 2 ? "הקבוצתית" : "הקלאסית", pants: pants[i % 5], hairColor: hairs[(i * 3) % 8], skin: ["טבעי", "שזוף", "בהיר", "חום"][i % 4] });
  const looks = [...Array.from({ length: 8 }, (_, i) => [i, { ...plainLook, design: designs[(i * 3) % designs.length], hairColor: hairs[i], pants: pants[i % 5], shoes: "#151515", skin: ["טבעי", "שזוף", "טבעי", "בהיר", "חום"][i % 5], mask: ["בלי", "בלי", "שחורה", "בלי", "בלי", "בצבעי הקבוצה", "בלי", "בלי"][i] }]),
    [0, tee(HOME, 0)], [3, tee(HOME, 1)], [1, plain(["#39424a"], { pants: "#1d2a4a" })], [4, plain(["#8d8f94"], { hairColor: "אפור" })], [2, tee(foe, 2)], [5, tee(foe, 3)], [6, plain(["#1a1b1f"], { pants: "#151515" })], [1, plain(["#565b63"], { hairColor: "שחור" })], [3, plain(["#e8641b", "#1b1c20"], { design: "שרוולים", pants: "#151515" })], [4, plain(["#b9c71c", "#1b2436", "#1b2436"], { design: "שרוולים", pants: "#161c2b", shoes: "#101010" })]];
  const run = await motion("m_run_neutral.move"); for (const i of new Set(looks.map(([k]) => all[k % all.length]).concat(look.character))) (await loadBase(i)).motions.run = run;
  for (const [kind, [i, o]] of looks.entries()) {
    const list = await dressFlock(all[i % all.length], o, kind < 8 ? NEAR_MAX : 1, 1024), group = list[0].group, scarfed = kind < 8 && kind % 3 !== 2 && kind !== 5; CROWD.length = 0; flock.length = 0; group.people = [];
    picture(kind, group, scarfed); if (kind < 8) kinds[kind] = Object.assign(group, { scarfed }); else if (kind > 15) GUARD_.push(group); else for (const m of group.meshes) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); for (const l of Object.values(group.layers)) l.target.dispose(); } tick(); await breath();
  }
  flock.push(...kinds);
}

/* ---------- דגלים ושלטים ביציע שלנו ---------- */
const ART = [0, 1, 2, 3].map(k => drawing(1024, 700, () => {})), POLES = [], SIZES = [[2.1, 1.43, 3.2], [3.9, 2.66, 5.4]];
const poles = SIZES.map(([, , h]) => new THREE.InstancedMesh(tube(0.016, 0.024, h, 8), std({ color: 0xa9a59b, roughness: 0.5, metalness: 0.3 }), 220)), cloths = SIZES.map(([w, h]) => ART.map(map => new THREE.InstancedMesh(new THREE.PlaneGeometry(1, h / w, 22, 10).translate(0.5, 0, 0).scale(w, w, 1), printed(waving(std({ map, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.6 }), "2.")), 90)));
for (const m of [...poles, ...cloths.flat()]) { m.frustumCulled = false; m.count = 0; m.userData.crowd = true; scene.add(m); }
const scarves = new THREE.InstancedMesh(scarfRing, scarfMat_, NEAR_MAX * 8); scarves.frustumCulled = false; scarves.userData.crowd = true; scene.add(scarves);
function raise() {
  ART.slice(0, 2).forEach(paintFlag); const foe = Season.club(M.foe);
  ART.slice(2).forEach((t, k) => { const g = t.image.getContext("2d"), a = soft(k ? foe.color2 : foe.color, 0.85), b = soft(k ? foe.color : foe.color2, 0.85); g.fillStyle = a; g.fillRect(0, 0, 1024, 700); g.fillStyle = b; if (k) for (let i = 0; i < 3; i++) g.fillRect(0, 100 + i * 200, 1024, 100); else { g.fillRect(0, 0, 512, 350); g.fillRect(512, 350, 512, 350); } dirt(g, 1024, 700, 700); t.needsUpdate = true; });
  flags_(0, 16, 120, 1200); flags_(1, 6, 46, 700); hideAt.needsUpdate = true;
  boards_();
}
function flags_(side, bigs, smalls, full) {
  const own = FANS.filter(p => p.side === side), rows = Math.max(...own.map(p => p.seat.row)); const add_ = (n, big, from, to) => { for (let i = 0; i < n; i++) { const list = own.filter(p => !p.job && p.seat.row >= from * rows && p.seat.row <= to * rows && !POLES.some(q => Math.hypot(q.p.x - p.x, q.p.z - p.z) < (big ? 4.6 : 1.7)) && !(p.x > EYE.x - 2 && p.x < EYE.x + (big ? 14 : 8) && Math.abs(p.z - EYE.z) < (big ? 8 : 4))), p = list[Math.floor(Math.random() * list.length)]; if (!p) continue; p.job = "flag"; hideAt.setY(p.no, 2); POLES.push({ p, big, k: i % 2 + side * 2 }); } };
  if (!own.length) return; const k = Math.min(1, own.length / full) * DEVICE.flags; add_(Math.round(bigs * k), 1, 0.05, 0.85); add_(Math.round(smalls * k), 0, 0.02, 0.97);
}
function boards_() {
  const words = [ORG, `${PLACE} לא הולכת לבד`, "קול אחד"], art = badge();
  words.forEach((text, i) => { const w = i ? 13 : 20, map = drawing(2048, Math.round(2048 * 1.12 / w), (g, W, H) => { const dark = i !== 1; g.fillStyle = dark ? "#141418" : soft(main, 0.85); g.fillRect(0, 0, W, H); g.fillStyle = dark ? soft(main, 0.85) : soft(second, 0.85); g.fillRect(0, 0, W, H * 0.09); g.fillRect(0, H * 0.91, W, H * 0.09); if (art && !i) for (const x of [H * 0.4, W - H * 1.3]) g.drawImage(art, x, H * 0.08, H * 0.84, H * 0.84); g.fillStyle = "#f1ebdf"; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${H * 0.66}px 'Segoe UI Black', Arial`; g.fillText(text, W / 2, H * 0.53, W * (i ? 0.94 : 0.76)); dirt(g, W, H, 700); });
    const geo = new THREE.PlaneGeometry(w, 1.12, w * 3, 5), p = geo.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j); p.setZ(j, Math.sin(x * 2.3) * 0.03 + Math.sin(x * 5.1) * 0.015); p.setY(j, y - Math.abs(Math.sin(x * 1.5)) * 0.05 * (y + 0.56)); } geo.computeVertexNormals(); const m = put(geo, std({ map, roughness: 0.95, envMapIntensity: 0.5 }), -LX - 7.86, 0.72, [0, 18.6, -18.6][i]); m.rotation.y = Math.PI / 2; });
}
const fA = new THREE.Vector3(), fB = new THREE.Vector3(), fE = new THREE.Euler(), fQ = new THREE.Quaternion(), fM = new THREE.Matrix4(), fOne = new THREE.Vector3(1, 1, 1);
function wave(dt, beat) {
  wind.value += dt; const c = [[0, 0, 0, 0], [0, 0, 0, 0]], n = [0, 0], ks = wave.k ||= [1, 1]; for (const i of [0, 1]) ks[i] += ((modeOf({ side: i, phase: 0 }) === SAD ? 0.15 : 1) - ks[i]) * Math.min(1, dt * 2);
  POLES.forEach((f, i) => { const { p } = f, k_ = ks[p.side]; if (f.off) return; const b = f.big, [, , h] = SIZES[b]; fA.set(p.x, p.floor + 1.35, p.z).addScaledVector(fB.set(Math.sin(p.yaw), 0, Math.cos(p.yaw)), 0.3); const swing = beat * Math.PI / (b ? 4 : 2) + i * 1.7, s = Math.sin(swing) * (b ? 0.34 : 0.3) * k_, f_ = Math.cos(swing) * 0.16 * k_ + (1 - k_) * 0.5;
    fE.set(0.1 + f_, p.yaw, s, "YXZ"); fQ.setFromEuler(fE); fB.set(0, h / 2 - 0.35, 0).applyQuaternion(fQ).add(fA); poles[b].setMatrixAt(n[b]++, fM.compose(fB, fQ, fOne)); fB.set(0, h - 0.35 - SIZES[b][1] / 2, 0).applyQuaternion(fQ).add(fA); fE.set(0, p.yaw + (Math.cos(swing) > 0 ? 0 : Math.PI) * 0 + 0.25 + Math.sin(wind.value * 0.6 + i) * 0.4, s, "YXZ"); fQ.setFromEuler(fE); cloths[b][f.k].setMatrixAt(c[b][f.k]++, fM.compose(fB, fQ, fOne)); });
  poles.forEach((m, b) => { m.count = n[b]; m.instanceMatrix.needsUpdate = true; cloths[b].forEach((x, k) => { x.count = c[b][k]; x.instanceMatrix.needsUpdate = true; }); });
}

/* ---------- כל תמונה ---------- */
let turn_ = 0; const nearNow = new Set();
const posed = p => (p.job === "away" ? 1 : p.job === "hold" && !SHOW.cards ? 3 : 2);   // 2: ידיים למעלה, 3: עומד מתחת לבד
function chooseNear() {                                  // מי קרוב עכשיו, והופך לאדם מלא
  const c = camera.position, found = []; for (const p of FANS) { if (p.side || p.job === "away") continue; const d = (p.x - c.x) ** 2 + (p.y + 1 - c.y) ** 2 + (p.z - c.z) ** 2; if (d < NEAR * NEAR) found.push([d, p]); } found.sort((a, b) => a[0] - b[0]);
  for (const g of kinds) g.people = []; const next = new Set(); for (const [, p] of found) { const g = kinds[p.kind]; if (g.people.length < NEAR_MAX) { p.group = g; g.people.push(p); next.add(p); } }
  let changed = false; for (const p of nearNow) if (!next.has(p)) { hideAt.setY(p.no, p.job ? posed(p) : 0); changed = true; } for (const p of next) if (!nearNow.has(p)) { hideAt.setY(p.no, 1); p.mix = 0; changed = true; } if (changed) hideAt.needsUpdate = true; nearNow.clear(); for (const p of next) nearNow.add(p);
}
function wants(p) {                                      // אותם כללים כמו בתמונות, כדי שלא יראו הבדל
  if (p.job === "hold") return "upStand"; if (p.job) return p.job + "Stand"; const mode = modeOf(p), level = MOOD.level[0];
  return mode === WATCH ? "idle" : mode === SING ? (p.keen < level ? (p.phase < 0.5 ? "clapStand" : "pumpStand") : "singStand") : mode === GOAL ? (p.keen < 0.9 ? "upStand" : "pumpStand") : mode === SAD ? (p.keen < 0.62 ? "headStand" : "idle") : mode === DOWN ? (p.keen < 0.95 ? "sit" : "idle") : mode === BOO ? (p.keen < 0.7 ? "booStand" : "idle") : "clapStand";
}
function liveStands(dt, beat, fire) {
  for (let i = 0; i < 4; i++) MOOD.since[i] += dt; const u = cardMat.uniforms; u.uBeat.value = beat; u.uTime.value = (u.uTime.value + dt) % 1000; u.uFire.value += (fire - u.uFire.value) * Math.min(1, dt * 3); if (turn_++ % 6 === 0) chooseNear(); const time = u.uTime.value;
  for (const p of nearNow) { act_(p, wants(p)); const mode = modeOf(p), t = beat + ((p.phase * 7 % 1) - 0.5) * 0.18; p.y = p.floor + (mode === GOAL ? Math.abs(Math.sin(time * (6 + p.phase * 1.5) + p.phase * 20)) * 0.32 * Math.exp(-MOOD.since[0] * 0.12) : mode === SING && p.keen < MOOD.level[0] - 0.45 ? Math.abs(Math.sin(t * Math.PI)) * 0.13 : 0); }
  moveCrowd(dt, beat); wave(dt, beat); let n = 0; for (const p of nearNow) if (p.seen && p.group.scarfed) { handOf(p, 2, fA); fA.y += 0.012; fQ.setFromAxisAngle(upAxis, p.yaw); scarves.setMatrixAt(n++, fM.compose(fA, fQ, fOne)); } scarves.count = n; scarves.instanceMatrix.needsUpdate = true;
}
/* אבוקות ועשן ביציע */
function torch(p, left, smoke, wait_ = 0, loud = false) {   // אדם אחד ביציע מדליק אבוקה, או רימון עשן בצבע
  later(wait_, () => {
    p.job = "flare"; if (!nearNow.has(p)) { hideAt.setY(p.no, 2); hideAt.needsUpdate = true; } const s = Math.sin(p.yaw), c = Math.cos(p.yaw), f = burn(out => (nearNow.has(p) && p.seen ? handOf(p, 0, out) : out.set(p.x + s * 0.12 - c * 0.24, p.floor + 2.02, p.z + c * 0.12 + s * 0.24)), left, smoke); f.wide = 2.5; if (f.pool) f.pool.visible = false; if (loud) hiss(left);
    later(left, () => { p.job = null; if (!nearNow.has(p)) { hideAt.setY(p.no, 0); hideAt.needsUpdate = true; } });
  });
}
/* גל של אבוקות ורימוני עשן על כל היציע, וענן שנשאר תלוי מעליו. side: 0 שלנו, 1 שלהם */
const inSight = (x, z, wide) => x > EYE.x - 2.5 && Math.abs(z - EYE.z) < wide;   // לא חוסמים לשחקן את הדשא
function blazeUp(seconds, count = 24, side = 0) {
  const all = FANS.filter(p => p.side === side), rows = Math.max(1, ...all.map(p => p.seat.row)), own = all.filter(p => !p.job && p.seat.row > 0 && p.seat.row < rows * 0.92 && !(side === 0 && inSight(p.x, p.z, 3.4))), foe = side ? Season.club(M.foe) : null, tints = side ? [foe.color, foe.color2] : [main, second], smoke = tints.map(c => soft(new THREE.Color(c).getHSL({}).l < 0.16 ? tints.find(t => t !== c) || "#cfcfcf" : c, 0.9)).concat("#d8d8d8"), lit = []; if (!side) own.sort((a, b) => Math.abs(a.z) - Math.abs(b.z));   // רוב האש באמצע, איפה שהאולטראס
  for (let i = 0; i < count && own.length; i++) {        // מפוזרים: לא שתי אבוקות צמודות
    let p = null; for (let t = 0; t < 8; t++) { const q = own[Math.floor((side ? Math.random() : Math.random() ** 1.5) * own.length)]; if (!q.job && !lit.includes(q) && (t === 7 || lit.every(o => Math.hypot(o.x - q.x, o.z - q.z) > 2.4))) { p = q; break; } } if (!p) continue;
    lit.push(p); torch(p, seconds * (0.75 + Math.random() * 0.25), i % 7 < 4 ? null : smoke[i % 7 - 4], i * Math.min(0.28, 5 / count) + Math.random() * 0.2, i % 6 === 0);
  }
  const n = Math.min(170, Math.round(seconds * count / 6)); for (let i = 0; i < n; i++) later(2 + i / n * (seconds - 1), () => { const p = lit[Math.floor(Math.random() * lit.length)]; if (!p) return; const x = p.x + (Math.random() - 0.5) * 5, z = p.z + (Math.random() - 0.5) * 6; if (side === 0 && inSight(x, z, 7)) { if (i % 2) cloud(x + 2, p.floor + 5.5 + Math.random() * 2, z, i % 4 < 2 ? null : smoke[i % 3], 7, 9, 0.17); return; } cloud(x, p.floor + 2.8 + Math.random() * 2, z, i % 5 < 2 ? null : smoke[i % 5 - 2], side ? 9 : 11, 14, side ? 0.4 : 0.58); });
}
/* כל המשחק: מדי פעם מישהו מדליק, אצלנו או אצלם */
const HEAT_ = TALE.caught ? 0 : TALE.how === "fire" ? 1 : M.size > 2 ? 0.85 : 0.7;
let nextFire = 24;
function embers(dt) { nextFire -= dt; if (nextFire > 0 || FLARES.length > 26) return; nextFire = 15 + Math.random() * 16; const ours = HEAT_ && Math.random() < 0.7; blazeUp(20 + Math.random() * 8, ours ? Math.round((6 + Math.random() * 7) * HEAT_) : 4 + Math.floor(Math.random() * 5), ours ? 0 : 1); }
