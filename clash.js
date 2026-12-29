/* עימות מפתיע בצעדה: חבורה יריבה (בדיונית) קופצת מהסמטה, ואז מגיעה המשטרה עם מגנים, סוסים ורימוני הלם.
   נטען רק בערב שבו זה באמת קורה. השוטר והסוס מספריית Rocketbox של Microsoft, רישיון MIT */
"use strict";
Object.assign(ARMS, {
  punch: t => { const a = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 2), b = Math.pow(Math.max(0, -Math.sin(t * Math.PI * 2)), 2); return { R: [lift([-0.45, -0.55, 0.45], [-0.05, 0.12, 1], a), lift([0.25, 0.75, 0.6], [0.12, 0.1, 1], a)], L: [lift([0.45, -0.55, 0.45], [0.05, 0.1, 1], b), lift([-0.25, 0.75, 0.6], [-0.12, 0.08, 1], b)] }; },
  toss: t => { const k = Math.min(1, (t % 1) * 1.6), s = k * k * (3 - 2 * k); return { R: [lift([-0.35, 0.75, -0.6], [-0.1, 0.1, 1], s), lift([-0.1, 0.9, -0.5], [0, -0.25, 1], s)] }; },
  shield: t => ({ L: [[0.2, -0.5, 0.75], [-0.35, 0.35, 0.85]], R: [[-0.45, -0.55, 0.05 + Math.sin(t * 3.14) * 0.06], [0.05, 0.85, 0.5]] }),
  strike: t => { const k = Math.pow(Math.abs(Math.sin(t * Math.PI)), 3); return { L: [[0.2, -0.5, 0.75], [-0.35, 0.35, 0.85]], R: [lift([-0.4, 0.55, -0.15], [-0.15, 0.05, 1], k), lift([-0.1, 1, -0.1], [0.1, -0.35, 1], k)] }; },
  ride: () => ({ L: [[0.18, -0.8, 0.45], [-0.2, 0.05, 1]], R: [[-0.22, -0.8, 0.4], [0.18, 0.08, 1]] }),
  cuffed: () => ({ L: [[0.28, -0.85, -0.45], [-0.55, -0.5, -0.45]], R: [[-0.28, -0.85, -0.45], [0.55, -0.5, -0.45]] }),
  shove: t => { const k = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.6); return { R: [lift([-0.35, -0.6, 0.35], [-0.12, 0.1, 1], k), lift([0, 0.6, 0.8], [0.02, 0.15, 1], k)], L: [lift([0.35, -0.6, 0.35], [0.12, 0.1, 1], k), lift([0, 0.6, 0.8], [-0.02, 0.15, 1], k)] }; }
});
setMoves([...Object.entries(MOVES).filter(([k]) => k !== "total").map(([k, v]) => [k, v.n]), ["run", WALK_], ["runShield", WALK_], ["runToss", WALK_], ["punchStand", 64], ["tossStand", WALK_], ["headStand", WALK_], ["shieldStand", WALK_], ["strikeStand", 64], ["cuffedStand", WALK_], ["shoveStand", 64], ["ride", 1], ["fall", WALK_], ["kneel", 1]]);
/* נופל, כורע, רוכב: הגוף כולו משנה תנוחה */
const plainFrame = crowdFrame;
crowdFrame = function (name, i, n, o) {                  // eslint-disable-line no-func-assign
  const { model, arms } = o; model.rotation.x = 0; model.position.z = 0;
  plainFrame(name === "fall" || name === "kneel" || name === "ride" ? "idle" : name.startsWith("run") ? "run" : name, i, n, o); const leg = (s, thigh, calf) => { const [t, c, f] = ["Thigh", "Calf", "Foot"].map(b => model.getObjectByName(`Bip01_${s}_${b}`)); aim_(t, c, thigh); aim_(c, f, calf); };
  if (name === "runShield" || name === "runToss") pose(arms, name === "runToss" ? "toss" : "shield", name === "runToss" ? 0.1 : 0);
  if (name === "fall") { const k = Math.min(1, i / 20), s = k * k; pose(arms, k < 0.6 ? "up" : "head", 0); for (const [d, x] of [["L", 0.12], ["R", -0.12]]) leg(d, [x, -1, 0.15 + s * 0.9], [x, -1, -s * 0.75]); model.rotation.x = -s * 1.45; model.position.y = s * 0.16; }
  if (name === "kneel") { model.position.y = -0.45; for (const [d, x] of [["L", 0.14], ["R", -0.14]]) leg(d, [x, -1, 0.12], [0, -0.12, -1]); pose(arms, "head", 0); }
  if (name === "ride") { for (const [d, x] of [["L", 1], ["R", -1]]) leg(d, [x * 0.62, -0.55, 0.62], [x * -0.02, -1, -0.22]); pose(arms, "ride", 0); }
  model.updateMatrixWorld(true);
};

/* ---------- השוטר והסוס ---------- */
const GAIT = { hwalk: WALK_, hrun: WALK_, hidle: 64, hrear: WALK_ };
{ let row = 0; for (const k in GAIT) { GAIT[k] = { row, n: GAIT[k] }; row += GAIT[k].n; } GAIT.total = row; }
const X_ = new THREE.Vector3(1, 0, 0);
function horseFrame(name, i, n, { model, rest }) {
  const k = i / n, tau = Math.PI * 2, b = s => model.getObjectByName("horse_" + s); model.rotation.set(0, 0, 0); model.position.set(0, 0, 0); for (const [o, q] of rest) o.quaternion.copy(q); model.updateMatrixWorld(true);
  const spin = (bone, a) => { if (!bone || !a) return; bone.parent.getWorldQuaternion(QB); QA.setFromAxisAngle(X_, a); bone.quaternion.premultiply(QB).premultiply(QA).premultiply(QB.invert()); bone.updateMatrixWorld(true); };
  const run = name === "hrun", walk_ = name === "hwalk", go = run ? 1 : walk_ ? 0.52 : 0, at = run ? { LH: 0, RH: 0.12, LF: 0.42, RF: 0.56 } : { LH: 0, LF: 0.25, RH: 0.5, RF: 0.75 };
  if (name === "hrear") { const s = Math.sin(Math.min(1, k * 1.05) * Math.PI) ** 0.8; model.rotation.x = -s * 0.62; model.position.set(0, 0.78 * Math.sin(s * 0.62), -0.78 * (1 - Math.cos(s * 0.62))); model.updateMatrixWorld(true); for (const d of ["L", "R"]) { const w = Math.sin(k * tau * 3 + (d === "L" ? 0 : 2)) * 0.25; spin(b(d + "_UpperArm"), -s * (0.7 + w)); spin(b(d + "_Hand"), s * (1.35 + w)); spin(b(d + "_Thigh"), s * 0.5); } spin(b("Neck1"), s * 0.35); return; }
  for (const d of ["L", "R"]) {
    let p = (k + at[d + "F"]) * tau, s = Math.sin(p), up = Math.max(0, Math.cos(p)); spin(b(d + "_UpperArm"), -s * 0.52 * go - up * 0.12 * go); spin(b(d + "_Forearm"), -up * 0.35 * go); spin(b(d + "_Hand"), up * 1.35 * go); spin(b(d + "_Finger0"), up * 0.7 * go);
    p = (k + at[d + "H"]) * tau; s = Math.sin(p); up = Math.max(0, Math.cos(p)); spin(b(d + "_Thigh"), -s * 0.5 * go - up * 0.15 * go); spin(b(d + "_Calf"), up * 0.75 * go); spin(b(d + "_Foot"), -up * 0.8 * go); spin(b(d + "_Toe0"), up * 0.8 * go);
  }
  const bob = Math.sin(k * tau * (run ? 1 : 2)); model.position.y = run ? 0.05 + bob * 0.05 : walk_ ? bob * 0.012 : 0; if (run) model.rotation.x = Math.sin(k * tau + 0.8) * 0.055;
  spin(b("Neck1"), go ? bob * 0.07 * go + (run ? 0.16 : 0) : Math.sin(k * tau) * 0.05); spin(b("Head"), go ? -bob * 0.05 : Math.sin(k * tau * 2) * 0.03); spin(b("Tail"), go * 0.45 - 1.05); spin(b("Tail1"), go * 0.1 - 0.3 + Math.sin(k * tau * 2) * 0.08); spin(b("Tail2"), -0.1 + Math.sin(k * tau + 1) * 0.1);
}
/* כל החלקים של השוטר (קסדה, אפוד, ציוד) בתמונה אחת, כדי שיהיה ציור אחד */
async function packed(file, name, table, frame_, motions, rects, height) {
  const model = await fbx.loadAsync(DIR + file); model.traverse(o => { if (o.isLight) o.visible = false; }); const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()); model.scale.multiplyScalar(height / size.y); model.updateMatrixWorld(true);
  const rec = await bakeMoves({ model, motions, rects }, table, frame_), map = photo(`${DIR}${name}_color.jpg`), normalMap = photo(`${DIR}${name}_normal.jpg`, false); return { ...rec, map, normalMap };
}
function troop(rec, count, table, rough = 0.75) {
  const group = { hands: rec.hands, people: [], meshes: [], table, move: new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3) }; group.move.setUsage(THREE.DynamicDrawUsage);
  for (const { geo } of rec.parts) { const g = geo.clone(); g.setAttribute("aMove", group.move); const m = new THREE.InstancedMesh(g, movingMaterial({ map: rec.map, normalMap: rec.normalMap, roughness: rough }, rec.moves), count); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.userData.crowd = true; m.renderOrder = -1; scene.add(m); group.meshes.push(m); }
  for (let i = 0; i < count; i++) { const p = { group, x: 0, z: 60, yaw: 0, tall: 0.98 + Math.random() * 0.06, wide: 1, move: table ? "hidle" : "shieldStand", last: "idle", mix: 0, phase: Math.random(), pace: 0.95 + Math.random() * 0.1, walked: 0, hidden: true, clash: true }; if (table) p.last = "hidle"; group.people.push(p); CROWD.push(p); }
  flock.push(group); return group.people.slice();
}

const CLASH = (() => {
  let on = false, them = [], riot = [], horses = [], riders = [], ours = [], shields, batons, glass, bang = 0, bangAt = new THREE.Vector3(), flash_, ring_ = 0, hint = "", target = null, phase = "", hits = 0, helped = 0, taken = 0, hurt = 0, swing = 0, chaseMe = false, caught = null, blue = [], shake = 0;
  const veil = document.createElement("div"); veil.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:#fff"; document.body.append(veil);
  const red = document.createElement("div"); red.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .5s;box-shadow:inset 0 0 190px 60px #7a0a08"; document.body.append(red);
  const NAMES = ["הצללים", "חבורת המסילה", "הגב השחור", "רחוב 13"], crew = NAMES[Math.random() * NAMES.length | 0];

  /* ---------- טעינה ---------- */
  async function load(all, full = true) {
    const [idle, walk_, run_] = await Promise.all(["m_idle_neutral_01.move", "m_walk_neutral.move", "m_run_neutral.move"].map(motion));
    const R = { body: [0, 0.5, 0.5, 0.5], helmet: [0.5, 0.5, 0.5, 0.5], head: [0, 0, 0.5, 0.5], equipment: [0.5, 0, 0.5, 0.5] }, H = { main: [0, 0.2, 1, 0.8], reins: [0, 0, 1, 0.2] };
    const [cop_, horse_] = await Promise.all([packed("Riot_01.fbx", "riot", MOVES, crowdFrame, { idle, walk: walk_, run: run_ }, R, 1.86), full ? packed("Horse_01.fbx", "horse", GAIT, horseFrame, {}, H, 2.08) : null]);
    riot = troop(cop_, full ? (DEVICE.light ? 10 : 14) : 5); if (full) horses = troop(horse_, DEVICE.light ? 2 : 4, GAIT, 0.62); riders = riot.splice(0, horses.length); riders.forEach((p, i) => { p.on = horses[i]; p.move = p.last = "ride"; p.tall = p.wide = 0.98; });
    const dark = [["#17181c"], ["#23262d"], ["#1b1c20", "#2b2f38"]]; for (let i = 0; i < 3 && full; i++) { const l = await dressFlock(all[(i + 1) % all.length], { ...plainLook, plain: true, colors: dark[i], design: "הקלאסית", pants: ["#151515", "#1d2a4a", "#39424a"][i], shoes: ["#f2f2f2", "#151515", "#6b6e76"][i], mask: i === 1 ? "בלי" : "שחורה", hairColor: ["שחור", "חום", "שחור"][i] }, DEVICE.light ? 4 : 5, 1024); them.push(...l); }
    for (const p of them) Object.assign(p, { clash: true, hidden: true });
    glass = std({ color: 0xbfd0dc, transparent: true, opacity: 0.34, roughness: 0.12, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 1.6, depthWrite: false, map: drawing(256, 512, g => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 512); g.strokeStyle = "#0b0d12"; g.lineWidth = 14; g.strokeRect(5, 5, 246, 502); g.fillStyle = "#0b1a3a"; g.fillRect(16, 120, 224, 74); g.fillStyle = "#fff"; g.font = "900 58px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.fillText("משטרה", 128, 159); }) });
    const sg = new THREE.PlaneGeometry(0.56, 1.02, 10, 1), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, -sp.getX(i) * sp.getX(i) * 0.9); sg.computeVertexNormals(); shields = new THREE.InstancedMesh(sg, glass, riot.length); batons = new THREE.InstancedMesh(tube(0.014, 0.017, 0.66, 8), std({ color: 0x0c0c0e, roughness: 0.5 }), riot.length + riders.length);
    for (const m of [shields, batons]) { m.frustumCulled = false; m.count = 0; m.userData.crowd = true; scene.add(m); } shields.renderOrder = 3;
    flash_ = glowSprite(halo, 0xffffff, 1); flash_.visible = false; blue = [-3.4, 3.4].map((x, i) => { const s = glowSprite(halo, i ? 0xff2a20 : 0x2a62ff, 0); s.scale.setScalar(7); return s; });
  }

  /* ---------- קולות ---------- */
  const smash = () => { noiseBurst(5200, 0.7, 0.3, 0.3, "highpass", 0.004); for (let i = 0; i < 7; i++) tone(2600 + Math.random() * 3800, 0.05, 0.16, "triangle", 0.03 + Math.random() * 0.22); };
  const punch_ = () => { noiseBurst(260, 0.8, 0.5, 0.12, "lowpass", 0.004); tone(130, 0.25, 0.12, "sine", 0, 55); };
  function siren(seconds) { if (!audio) return; const t = audio.currentTime, o = audio.createOscillator(), l = audio.createOscillator(), k = audio.createGain(), f = audio.createBiquadFilter(), g = audio.createGain(); o.type = "sawtooth"; o.frequency.value = 950; l.frequency.value = 0.42; k.gain.value = 380; l.connect(k).connect(o.frequency); f.type = "bandpass"; f.frequency.value = 1300; f.Q.value = 0.8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.075, t + 3); g.gain.setValueAtTime(0.075, t + seconds - 3); g.gain.linearRampToValueAtTime(0, t + seconds); o.connect(f).connect(g).connect(master); o.start(t); l.start(t); o.stop(t + seconds); l.stop(t + seconds); }
  function hoof(p, fast) { if (!audio || Math.hypot(p.x - me.x, p.z - me.z) > 22) return; const v = 0.16 / (1 + Math.hypot(p.x - me.x, p.z - me.z) * 0.16); for (const at of fast ? [0, 0.07, 0.2] : [0, 0.27]) { tone(880 + Math.random() * 300, v, 0.05, "triangle", at, 300); tone(210, v * 1.4, 0.06, "sine", at, 90); } }

  /* ---------- רימון הלם: נזרק, קופץ, הבזק, פיצוץ וצפצוף באוזניים ---------- */
  const cans = [];
  function throwBang(fx, fz, x, z) { const m = put(tube(0.028, 0.028, 0.13, 12), canMat, fx, 1.6, fz); cans.push({ m, fx, fz, x, z, t: 0 }); }
  function blast(x, z) {
    bang = 1; bangAt.set(x, 0.6, z); const d = Math.hypot(x - me.x, z - me.z), near = 1 / (1 + d * d * 0.03); veil.style.opacity = Math.min(0.92, near * 1.1); shake = Math.max(shake, near); ring_ = Math.max(ring_, near);
    for (const [v, w] of [[1.6, 0], [0.8, 0.05], [0.35, 0.21]]) thud(v, w); noiseBurst(2600, 0.3, 0.9, 0.18, "lowpass", 0.002); noiseBurst(320, 0.4, 0.7, 1.1, "lowpass", 0.004);
    if (audio && near > 0.25) { const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 5900; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035 * near, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0004, t + 3.6); o.connect(g).connect(audio.destination); if (!muted) { o.start(t); o.stop(t + 3.7); } master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(muted ? 0 : 0.22, t + 0.12, 0.05); master.gain.setTargetAtTime(muted ? 0 : 0.8, t + 1.3, 0.9); }
    for (let i = 0; i < 70; i++) { const s = sparks[sparkNo++ % SPARK_MAX], a = Math.random() * 6.283, v = 3 + Math.random() * 7; s.life = 0.25 + Math.random() * 0.5; s.p.set(x, 0.25, z); s.v.set(Math.cos(a) * v, 1 + Math.random() * 5, Math.sin(a) * v); }
    for (let i = 0; i < 7; i++) cloud(x + (Math.random() - 0.5) * 1.6, 0.5 + Math.random() * 0.7, z + (Math.random() - 0.5) * 1.6, "#b9bcc2", 4.2, 7, 0.6);
    for (const p of [...them, ...ours]) if (!p.gone && Math.hypot(p.x - x, p.z - z) < 4) { p.stun = 1.4 + Math.random(); p.foe = null; }
  }

  /* ---------- מי עושה מה ---------- */
  const go = (p, x, z, v, dt, how = "run") => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.12) return true; const s = Math.min(1, v * dt / d); p.x += dx * s; p.z += dz * s; const want = Math.atan2(dx, dz), t = want - p.yaw; p.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 9); p.speed = how.startsWith("run") ? v / 3.4 : v / 1.35; act_(p, how); return false; };
  const face = (p, o, dt) => { const t = Math.atan2(o.x - p.x, o.z - p.z) - p.yaw; p.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 10); };
  const down = p => { p.fell = 0; p.foe = null; p.lie = 3.5 + Math.random() * 4; p.frame = 0; act_(p, "fall"); punch_(); };
  const fit = p => !p.hidden && !p.gone && p.fell === undefined && !p.held && !(p.stun > 0);
  function apart_(list) { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j], r = (a.r || 0.36) + (b.r || 0.36), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < r && d > 0.001 && !a.on && !b.on) { const k = (r - d) / d / 2; if (!a.still) { a.x -= dx * k; a.z -= dz * k; } if (!b.still) { b.x += dx * k; b.z += dz * k; } } } }
  function step(p, dt, mates, foes) {
    p.y = Math.abs(p.x) > ROAD + 0.05 ? 0.14 : 0;
    if (p.held) { act_(p, p.held === "kneel" ? "kneel" : "cuffedStand"); return; }
    if (p.fell !== undefined) { p.fell += dt; p.frame = Math.min(0.99, p.fell / 0.9); act_(p, "fall"); if (p.fell > p.lie) { p.frame = Math.max(0, 0.99 - (p.fell - p.lie) / 0.8); if (p.frame <= 0) { p.fell = p.frame = undefined; p.weak = true; if (p.enemy) p.gone = true; } } return; }
    if (p.stun > 0) { p.stun -= dt; act_(p, "headStand"); return; }
    if (p.gone) { if (go(p, p.hx, p.hz, 3.5 + p.phase * 0.7, dt)) { if (p.enemy) p.hidden = true; else p.gone = false; } return; }
    if (phase === "police") { if (p.enemy) p.gone = true; else if (p.tx !== undefined) { if (go(p, p.tx, p.tz, 3.1, dt)) { p.yaw = Math.PI; act_(p, "headStand"); } } return; }
    if (!p.foe || !fit(p.foe)) { p.foe = foes.filter(fit).map(o => [Math.hypot(o.x - p.x, o.z - p.z) + (o.busy_ || 0) * 2.5, o]).sort((a, b) => a[0] - b[0])[0]?.[1] || null; }
    if (!p.foe) { act_(p, p.enemy ? "idle" : "flareStand"); return; }
    const d = Math.hypot(p.foe.x - p.x, p.foe.z - p.z);
    if (p.can > 0 && d < 11 && d > 5) { p.can--; p.toss = 0.65; }                          // אבוקות ובקבוקים עפים לפני שמתקרבים
    if (p.toss > 0) { face(p, p.foe, dt); p.toss -= dt; p.frame = 1 - p.toss / 0.65; act_(p, "tossStand"); if (p.toss <= 0) { p.frame = undefined; lob(p, p.foe); } return; }
    if (d > 0.95) { go(p, p.foe.x, p.foe.z, 3.2 + p.phase * 0.7, dt); return; }
    face(p, p.foe, dt); act_(p, "punchStand"); p.hit = (p.hit ?? 0.4 + Math.random()) - dt; if (p.hit <= 0) { p.hit = 0.7 + Math.random() * 0.8; punch_(); const f = p.foe; if (f === hero__) { if (Math.random() < 0.55) wound(); return; } f.hp -= 0.6 + Math.random() * 0.6; if (f.hp <= 0) down(f); }
  }
  const things = [];
  function lob(p, o) { const kind = Math.random() < 0.55, m = kind ? put(tube(0.03, 0.035, 0.22, 10), std({ color: 0x1f3a22, roughness: 0.15 }), p.x, 1.8, p.z) : null, s = { kind, m, p: new THREE.Vector3(p.x, 1.8, p.z), fx: p.x, fz: p.z, x: o.x + (Math.random() - 0.5) * 2.4, z: o.z + (Math.random() - 0.5) * 2.4, t: 0 }; things.push(s); if (!kind) burn(out => out.copy(s.p), 13); }
  const hero__ = { get x() { return me.x; }, get z() { return me.z; }, hidden: false };
  function wound() { hurt++; shake = Math.max(shake, 0.45); red.style.opacity = 0.9; setTimeout(() => { red.style.opacity = Math.min(0.5, hurt * 0.12); }, 220); const a = Math.random() * 6.283; me.root.position.x = Math.max(-6, Math.min(6, me.x + Math.sin(a) * 0.3)); }

  /* ---------- השחקן ---------- */
  function look_() {                                     // מה אפשר לעשות עכשיו, לפי מי שלידך
    hint = ""; target = null; if (!on || mode !== "walk") return; if (phase === "snatch") { if (tug.play) hint = "למשוך אותו חזרה! מהר!"; return; } const close = (list, r) => list.map(p => [Math.hypot(p.x - me.x, p.z - me.z), p]).filter(x => x[0] < r).sort((a, b) => a[0] - b[0])[0]?.[1];
    const mate = close(ours.filter(p => p.fell > 0.9 && p.frame > 0.9), 1.9); if (mate) { hint = "להרים אותו"; target = ["help", mate]; return; }
    if (phase === "fight") { const foe = close(them.filter(fit), 1.7); if (foe) { hint = "להדוף אותו"; target = ["push", foe]; } }
  }
  function act() {
    if (phase === "snatch") { tug.power = Math.min(1.6, tug.power + 0.34); me.arm = "shove"; swing = 0.3; return true; } if (!on || !target) return on; if (swing > 0) return true; const [what, p] = target; swing = 0.5; me.arm = "shove"; me.swing = 0; me.yaw = Math.atan2(p.x - me.x, p.z - me.z);
    if (what === "help") { helped++; p.lie = 0; add("loyalty", 4); if (helped === 1) notice({ name: "הבחור על הרצפה" }, "תודה אחי. אני בסדר, אני בסדר."); }
    else { hits++; p.hp -= 1.2; const d = Math.hypot(p.x - me.x, p.z - me.z) || 1; p.x += (p.x - me.x) / d * 0.5; p.z += (p.z - me.z) / d * 0.5; punch_(); if (p.hp <= 0) { down(p); add("respect", 1); } else p.foe = hero__; } return true;
  }

  /* ---------- כל תמונה ---------- */
  let was = 0, blueT = 0, clock = 0;                       // clock: הזמן של המשחק, כדי שמחשב איטי לא יפספס את הקרב
  const tug = { v: 0, power: 0, play: false };
  function live(dt) {
    clock += dt;
    if (!on) { if (shields) shields.count = batons.count = 0; return; }
    if (swing > 0) { swing -= dt; if (swing <= 0) me.arm = me.always || null; } look_();
    const enemy = them.filter(p => !p.hidden), foesOfThem = [...ours, ...(phase === "fight" && Math.min(...enemy.map(p => Math.hypot(p.x - me.x, p.z - me.z))) < 2.6 ? [hero__] : [])]; hero__.busy_ = 1.2;
    for (const p of [...enemy, ...ours]) p.busy_ = 0; for (const p of [...enemy, ...ours]) if (p.foe) p.foe.busy_ = (p.foe.busy_ || 0) + 1;
    if (phase !== "charge") for (const p of enemy) step(p, dt, enemy, foesOfThem); for (const p of ours) step(p, dt, ours, enemy); police(dt); if (phase === "snatch") tugging(dt); apart_([...enemy, ...ours, ...riot.filter(p => !p.hidden)].filter(p => p.fell === undefined && !p.held));
    for (let i = things.length - 1; i >= 0; i--) { const s = things[i]; s.t += dt / 0.85; const k = Math.min(1, s.t); s.p.set(s.fx + (s.x - s.fx) * k, 1.8 + Math.sin(k * Math.PI) * 1.9 - k * 1.76, s.fz + (s.z - s.fz) * k); if (s.m) { s.m.position.copy(s.p); s.m.rotation.x += dt * 13; } if (k >= 1) { if (s.m) { s.m.removeFromParent(); smash(); } s.p.y = -0.05; things.splice(i, 1); } }
    for (let i = cans.length - 1; i >= 0; i--) { const s = cans[i]; s.t += dt; const k = Math.min(1, s.t / 0.95), r = Math.max(0, s.t - 0.95); s.m.position.set(s.fx + (s.x - s.fx) * k, r ? 0.05 + Math.abs(Math.sin(r * 9)) * 0.16 * Math.max(0, 1 - r * 1.6) : 1.6 + Math.sin(k * Math.PI) * 2.6 - k * 1.55, s.fz + (s.z - s.fz) * k); s.m.rotation.x += dt * (r ? 5 : 11); if (s.t > 1.6) { blast(s.x, s.z); s.m.removeFromParent(); cans.splice(i, 1); } }
    bang = Math.max(0, bang - dt * 5); flash_.visible = bang > 0; flash_.position.copy(bangAt); flash_.scale.setScalar(3 + 9 * bang); flash_.material.opacity = bang; if (bang > 0) { const l = flareLights[0]; l.color.set(0xffffff); l.position.copy(bangAt).setY(2); l.intensity = 90 * bang; was = 1; } else if (was) { flareLights[0].color.set(0xff2a1c); was = 0; }
    if (+veil.style.opacity > 0) veil.style.opacity = Math.max(0, veil.style.opacity - dt * 0.75).toFixed(3); shake = Math.max(0, shake - dt * 0.9);
    if (shake > 0) { camera.position.x += (Math.random() - 0.5) * 0.14 * shake; camera.position.y += (Math.random() - 0.5) * 0.12 * shake; camera.rotateZ((Math.random() - 0.5) * 0.03 * shake); camera.updateMatrixWorld(); }
    /* מי שעומד במקום, המבט שלו נמשך לאן שקורה משהו */
    if (phase === "fight" && mode === "walk" && !me.moving) { const near = [...enemy, ...ours].filter(fit).filter(p => Math.hypot(p.x - me.x, p.z - me.z) < 16); if (near.length) { const x = near.reduce((a, p) => a + p.x, 0) / near.length, z = near.reduce((a, p) => a + p.z, 0) / near.length, w = Math.atan2(x - me.x, z - me.z), t = w - camYaw; camYaw += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 1.4); if (swing <= 0) me.yaw = w; } }
    blueT += dt; blue.forEach((s, i) => { s.material.opacity = phase === "police" && Math.sin(blueT * 11 + i * Math.PI) > 0.1 ? 0.75 : 0; });
  }
  function kit() {                                       // מגנים ואלות ביד של מי שכבר חושב לו מקום
    if (!on) return; let n = 0, m = 0; const v = kit.v ||= new THREE.Vector3(), f = kit.f ||= new THREE.Vector3(), up = kit.u ||= new THREE.Vector3(), q = kit.q ||= new THREE.Quaternion(), M = kit.m ||= new THREE.Matrix4(), one_ = kit.o ||= new THREE.Vector3(1, 1, 1);
    for (const p of [...riot, ...riders]) { if (p.hidden || !p.seen) continue; const s = Math.sin(p.yaw), c = Math.cos(p.yaw); if (!p.on) { handOf(p, 1, v); v.x += s * 0.1; v.z += c * 0.1; v.y -= 0.12; q.setFromAxisAngle(upAxis, p.yaw + 0.12); shields.setMatrixAt(n++, M.compose(v, q, one_)); } handOf(p, 0, v); up.set(s * 0.45, 0.9, c * 0.45).normalize(); f.copy(v).addScaledVector(up, 0.24); q.setFromUnitVectors(upAxis, up); batons.setMatrixAt(m++, M.compose(f, q, one_)); }
    shields.count = n; batons.count = m; shields.instanceMatrix.needsUpdate = batons.instanceMatrix.needsUpdate = true;
  }
  function police(dt) {
    for (const p of riot) { if (p.hidden) continue; p.y = Math.abs(p.x) > ROAD + 0.05 ? 0.14 : 0;
      if (p.prey) { const o = p.prey, d = Math.hypot(o.x - p.x, o.z - p.z); if (o === hero__) { if (chaseMe && d < 0.95) { chaseMe = false; caught?.(); } } else if (d < 1 && !o.held) { o.held = "kneel"; o.fell = o.frame = undefined; o.stun = 0; o.gone = false; p.prey = null; p.tx = p.x; p.tz = p.z; taken++; continue; } if (o !== hero__ || chaseMe) { if (go(p, o.x, o.z, o === hero__ ? 2.55 : 3.9, dt, "runShield") && 0) return; } else p.prey = null; continue; }
      if (p.tx !== undefined && !go(p, p.tx, p.tz, p.pacev || 2.6, dt, "runShield")) continue; const t = p.face_ - p.yaw; if (p.face_ !== undefined) p.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 5); act_(p, p.beat_ ? "strikeStand" : "shieldStand"); }
    horses.forEach((h, i) => { const r = riders[i]; if (h.hidden) { r.hidden = true; return; } r.hidden = false; h.y = Math.abs(h.x) > ROAD + 0.05 ? 0.14 : 0; h.hoof = (h.hoof || 0) - dt;
      if (h.rear > 0) { h.rear -= dt; h.frame = 1 - Math.max(0, h.rear) / 1.5; act_(h, "hrear"); if (h.rear <= 0) h.frame = undefined; }
      else { const [x, z, v] = h.path?.[0] || [h.x, h.z, 0], dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz); if (d < 0.35 || !h.path?.length) { h.path?.shift(); if (!h.path?.length) act_(h, "hidle"); } else { const t = Math.atan2(dx, dz) - h.yaw; h.yaw += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 2.6); h.x += Math.sin(h.yaw) * v * dt; h.z += Math.cos(h.yaw) * v * dt; h.speed = v > 3 ? 1.75 : 0.95; act_(h, v > 3 ? "hrun" : "hwalk"); if (h.hoof <= 0) { h.hoof = v > 3 ? 0.55 : 0.9; hoof(h, v > 3); } } }
      for (const p of [...them, ...ours]) if (fit(p) && Math.hypot(p.x - h.x, p.z - h.z) < 1.5) { const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz) || 1; p.x += dx / d * dt * 4; p.z += dz / d * dt * 4; }   // מי שמול סוס, זז
      const md = Math.hypot(me.x - h.x, me.z - h.z); if (md < 1.35) { me.root.position.x = Math.max(-6, Math.min(6, me.x + (me.x - h.x) / (md || 1) * dt * 3)); me.root.position.z += (me.z - h.z) / (md || 1) * dt * 3; }
      r.yaw = h.yaw; r.row = undefined; const tilt = h.move === "hrear" ? Math.sin(Math.min(1, (h.frame || 0) * 1.05) * Math.PI) ** 0.8 : 0; h.row ??= 0; handOf(h, 2, seat_); r.x = seat_.x - Math.sin(h.yaw) * 0.12; r.z = seat_.z - Math.cos(h.yaw) * 0.12; r.y = seat_.y - 0.79 + tilt * 0.06; });
  }
  const seat_ = new THREE.Vector3();

  /* ---------- הסיפור ---------- */
  const quick = (who, text, options, seconds) => new Promise(done => { mode = "talk"; keys.clear(); me.path = []; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = who; s.textContent = text; $("line").replaceChildren(b, s); $("talk").hidden = false; let over = false; const end = i => { if (over) return; over = true; clearTimeout(t); $("answers").replaceChildren(); $("talk").hidden = true; mode = "walk"; done(i); }, t = setTimeout(() => end(options.length - 1), seconds * 1000); VOICE.say({ name: who }, text) || babble({ name: who }); ask(options, true).then(end); });
  const until_ = (f, most) => new Promise(done => { const t0 = clock; const i = setInterval(() => { if (f() || clock - t0 > most) { clearInterval(i); done(); } }, 100); });
  async function run() {
    if (on || result) return; const side = Math.random() < 0.5 ? -1 : 1, z0 = front - 15; on = true; going = false; S.done.includes("clash") || S.done.push("clash"); smash(); await wait(350); smash(); Sing.tape(null, -1); $("song").hidden = $("drum").hidden = true;
    them.forEach((p, i) => Object.assign(p, { hidden: false, enemy: true, x: side * (6.4 + (i % 3) * 0.7), z: z0 - i * 0.55, y: 0.14, yaw: -side * Math.PI / 2, hx: side * 7.2, hz: z0 - 4 - Math.random() * 16, hp: 1.7 + Math.random() * 1.4, can: Math.random() < 0.5 ? 1 : 0, job: null, foe: null, gone: false, held: null, fell: undefined, frame: undefined })); phase = "charge";
    for (const p of them) { p.stun = 0; } roar(1.1); shake = 0.2; const cut_ = shot = { from: [-side * 3.6, 1.7, z0 + 6.5], to: [side * 5.6, 1.3, z0 - 1.5] }; eye.set(...shot.from); aim.set(...shot.to); them.forEach((p, i) => { p.x = side * (7.2 + (i % 3) * 0.5); p.foe = { x: side * 2.6 + (i % 4) * 0.7 - 1, z: z0 + 2 - (i % 5) * 0.8, busy_: 0 }; p.peek = true; }); for (let i = 0; i < 26; i++) { await wait(80); for (const p of them) go(p, p.foe.x, p.foe.z, 3.4, 0.08); } for (const p of them) { p.foe = null; p.peek = false; } if (shot === cut_) shot = null;
    for (const p of them) act_(p, "pumpStand"); const pick_ = mix(CROWD.filter(p => p.fan && !p.job && p.oz < 9)).slice(0, them.length - 1); ours = [];
    const c = await quick("ששון \"הדוב\"", choose_([`${crew}! מהסמטה, ימינה! ${NAME}, מה עושים?`, `ידעתי שהם ייבואו. ${crew}. ${NAME}, תגיד מהר!`, `בקבוקים! כולם להסתכל קדימה! ${NAME}?`]).replace("ימינה", side > 0 ? "מימין" : "משמאל"), ["עומדים צפוף. אף אחד לא רץ.", "רצים עליהם!", "הצעירים אחורה, מהר."], 7);
    ours = pick_.slice(0, c === 1 ? pick_.length : c === 0 ? Math.ceil(pick_.length * 0.75) : Math.ceil(pick_.length * 0.5)); for (const p of ours) Object.assign(p, { clash: true, enemy: false, scarfed: p.scarfed, hp: (c === 0 ? 2.6 : 2) + Math.random() * 1.2, foe: null, fell: undefined, frame: undefined, held: null, gone: false, stun: 0, tx: undefined });
    me.root.position.z = Math.min(me.z, front + 3.2); slot_ = people.sasson.slot; if (slot_) people.sasson.slot = [side * -2.7, slot_[1]]; phase = "fight"; add("heat", c === 1 ? 14 : c === 0 ? 7 : 4); add("respect", c === 1 ? 5 : c === 0 ? 6 : 1); add("loyalty", c === 2 ? 8 : c === 0 ? 5 : 0); goal(c === 2 ? "תשמור על מי שנפל" : "תהדוף אותם, ותרים את מי שנופל"); notice(people.sasson, c === 0 ? "כתף אל כתף! לא זזים מילימטר!" : c === 1 ? "אחריי!" : "ילדים אחורה! השאר איתי!");
    const t0 = clock; let told = false; await until_(() => { if (!told && ours.some(p => p.fell > 1) && clock - t0 > 4) { told = true; notice(people.nir || people.sasson, "אחד שלנו על הרצפה! תרימו אותו!"); } return them.filter(p => !p.gone && p.fell === undefined).length < 3; }, 17);
    await cops(side); await after(c, side);
  }
  async function cops(side) {
    siren(19); await wait(1500); notice({ name: "כרוז המשטרה" }, "כאן המשטרה! התפזרו מיד! מי שנשאר ברחוב, ייעצר!"); await wait(1900); const z = front - 2;
    riot.forEach((p, i) => { const k = i - (riot.length - 1) / 2; Object.assign(p, { hidden: false, x: k * 1.0, z: z - 25 - Math.abs(k) * 0.3, yaw: 0, tx: k * 1.0, tz: z - 9.5, face_: 0, pacev: 3, prey: null, beat_: false }); }); blue.forEach((s, i) => s.position.set(i ? 3.4 : -3.4, 2.3, z - 30));
    for (let i = 0; i < 3; i++) setTimeout(() => throwBang((i - 1) * 2, z - 16, (i - 1) * 2.1 + Math.random() - 0.5, z - 3.5 - Math.random() * 3), 900 + i * 1300);
    horses.forEach((h, i) => { const s = i % 2 ? 1 : -1, x = s * (1.7 + (i >> 1) * 1.7); Object.assign(h, { hidden: false, x, z: z - 34 - i * 2.2, yaw: 0, frame: undefined, rear: 0, path: [[x, z - 14, 6], [s * 4.3, z - 3 + (i >> 1) * 4, 4.6], [s * 4.6, z + 6 + (i >> 1) * 4, 1.5]] }); });
    await wait(2700); phase = "police"; for (const p of ours) if (p.fell === undefined) { p.tx = Math.max(-4, Math.min(4, p.x * 0.7)); p.tz = front + 2.5 + Math.random() * 5; } add("mood", -12); goal("אל תעמוד להם בדרך. זוז אחורה, אל כולם");
    const slow = them.filter(p => !p.hidden).sort((a, b) => (b.fell !== undefined) - (a.fell !== undefined) || b.z - a.z).slice(0, 3); await wait(1500); slow.forEach((p, i) => { if (riot[i * 2]) { p.gone = false; p.stun = 9; riot[i * 2].prey = p; } });
    setTimeout(() => { const h = horses[0]; if (on && h) { h.rear = 1.5; h.path = h.path?.slice(-1); if (audio) { tone(900, 0.09, 0.5, "sawtooth", 0, 1500); tone(1500, 0.08, 0.7, "sawtooth", 0.4, 480); } } }, 2600);
    /* שוטר אחד מסמן אותך, אם נשארת קדימה או היית חם מדי */
    await wait(2300); const bold = me.z < front + 1 || hits > 3 || stats.heat > 60; let how = "clear";
    if (bold) {
      const o = riot.filter(p => !p.prey).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0], c = await quick("שוטר עם מגן", "אתה! עם הצעיף! לא לזוז!", ["ידיים למעלה. לא עשיתי כלום.", "לרוץ אחורה, אל תוך הקהל!"], 6);
      if (c === 0) { me.arm = "up"; me.keep = 3; await wait(1300); if (Math.random() < 0.3 + Math.min(0.45, hits * 0.07)) how = "held"; else { how = "hands"; notice({ name: "שוטר עם מגן" }, "תזוז אחורה. ותוריד את הטון של החברים שלך."); } }
      else { chaseMe = true; if (o) o.prey = hero__; goal("רוץ! תיעלם בין האנשים"); how = await new Promise(done => { caught = () => done("held"); until_(() => !chaseMe, 6.5).then(() => { if (chaseMe) { chaseMe = false; done("ran"); } }); }); caught = null; if (how === "ran") notice(people.nir || people.sasson, "בפנים, בפנים! תוריד את הצעיף, אל תסתכל אחורה."); }
    }
    result = { how, crew, hits, helped, taken, hurt };
    if (how === "held") return; await wait(2500);
  }
  let result = null, slot_ = null;
  async function after(c, side) {
    const { how } = result; $("prompt").hidden = true; hero && (hero.clash = { ...result, at: Date.now(), choice: c });
    if (how === "held") { add("heat", 16); add("respect", 6); mode = "scene"; $("talk").hidden = true; const d = document.createElement("div"); d.style.cssText = "position:fixed;inset:0;z-index:20;background:#050406;display:grid;place-content:center;text-align:center;padding:24px;opacity:0;transition:opacity .7s"; const h = document.createElement("h2"), t = document.createElement("p"); h.textContent = "עוכבת"; t.textContent = "פרטים, תמונה, אזהרה. אחרי עשרים דקות אמרו לך ללכת. הארגון חיכה לך ליד השער."; d.append(h, t); document.body.append(d); await wait(60); d.style.opacity = 1; await wait(4200); finished = true; stop(); finish(); $("coverTitle").textContent = "הגעת לשער, אחרון"; setTimeout(() => d.remove(), 300); return; }
    riot.forEach((p, i) => { p.prey = null; p.tx = (i % 2 ? 1 : -1) * (5.7 + (i % 3) * 0.35); p.tz = front - 4 - i * 1.1; p.face_ = i % 2 ? -Math.PI / 2 : Math.PI / 2; p.pacev = 1.5; }); horses.forEach((h, i) => { const s = i % 2 ? 1 : -1; h.path = [[s * 5, h.z + 3, 1.4], [s * 5.2, front + 26 + i * 3, 1.5]]; });
    await wait(1400); await chat(people.sasson, async a => {
      await say(a, how === "ran" ? "ראיתי אותך רץ. מזל שיש לנו קהל גדול. כולם פה?" : helped > 1 ? "ראיתי אותך מרים אנשים מהרצפה. את זה אני זוכר, לא את המכות." : hurt > 2 ? "תראה את הפנים שלך. שב רגע. הכול במקום?" : "כולם פה? תספרו אחד את השני. עכשיו.");
      await say(a, taken ? `המשטרה לקחה ${taken} מהם. ${crew} לא יחזרו הלילה.` : `${crew} ברחו. הם תמיד בורחים.`); const i = await ask(["נגמר. ממשיכים לשיר, בלי נקמות.", "בפעם הבאה אנחנו מחכים להם."]); hero && (hero.clash.next = i ? "revenge" : "calm");
      if (i) { add("respect", 5); add("heat", 8); await say(a, "אולי. אבל לא הלילה. הלילה יש משחק."); } else { add("loyalty", 7); await say(a, "ככה מדבר מישהו שאפשר לסמוך עליו. תוף!"); }
    }); for (const p of ours) { Object.assign(p, { clash: false, fell: undefined, frame: undefined, stun: 0, foe: null, tx: undefined, gone: false }); } ours = []; red.style.opacity = 0; phase = "calm"; $("drum").hidden = false; songStart = Math.ceil(beatNow() / 8) * 8; going = true; add("mood", 22); free(); setTimeout(stop, 26000);
  }
  /* ---------- חשד לפירוטכניקה: באים לקחת מישהו, והאנשים מנסים לא לתת ---------- */
  const meter = document.createElement("div"); meter.style.cssText = `position:fixed;top:${innerWidth < 700 ? 128 : 14}px;left:50%;transform:translateX(-50%);width:min(340px,60vw);height:16px;border-radius:9px;background:#2a5bd8;overflow:hidden;box-shadow:0 2px 12px #000a;z-index:5;display:none`; const mine_ = document.createElement("i"); mine_.style.cssText = "display:block;height:100%;width:50%;background:var(--team);transition:width .12s"; meter.append(mine_); document.body.append(meter);
  function tugging(dt) {
    const { man, side, gang } = tug; if (!man) return; tug.time += dt; tug.power *= Math.exp(-dt * 1.7);
    if (tug.play) tug.v += (tug.power * 0.42 + tug.help - tug.force * (0.8 + 0.5 * Math.sin(tug.time * 1.7) + 0.3 * Math.sin(tug.time * 4.1))) * dt; tug.v = Math.max(-1, Math.min(1, tug.v)); mine_.style.width = (tug.v + 1) * 50 + "%";
    for (const p of CROWD) if (p.fan && !p.clash && Math.abs(p.z - tug.z - 1.6) < 3 && p.x * side > -1.2) { p.x -= side * dt * 2.6; }   // מפנים מקום
    if (tug.lock) { man.x = tug.x - side * tug.v * 1.1 + Math.sin(tug.time * 9) * 0.05; man.z = tug.z; man.yaw = side * Math.PI / 2; act_(man, "headStand"); gang.forEach((p, i) => { const tx = man.x - side * (0.62 + (i >> 1) * 0.5), tz = man.z + (i % 2 ? 0.42 : -0.42) + (i >> 1) * 0.12; p.x += (tx - p.x) * Math.min(1, dt * 6); p.z += (tz - p.z) * Math.min(1, dt * 6); p.y = 0; p.yaw = side * Math.PI / 2; act_(p, "shoveStand"); }); riot.slice(0, 2).forEach((p, i) => { p.tx = p.x = man.x + side * 0.66; p.tz = p.z = man.z + (i ? 0.36 : -0.36); p.yaw = p.face_ = -side * Math.PI / 2; p.beat_ = true; }); }
  }
  let snatched = false;
  async function snatch() {
    if (on || snatched) return; snatched = true; const side = Math.random() < 0.5 ? -1 : 1, pool = mix(CROWD.filter(p => p.fan && !p.job && !p.hidden && Math.sign(p.ox) === side && p.oz > 2 && p.oz < 9)); const man = pool[0]; if (!man) return;
    man.job = "flare"; burn(out => handOf(man, 0, out), 8); hiss(8); add("mood", 8); await wait(6500); on = true; phase = "snatch"; going = false; man.job = null; Sing.tape(null, -1); $("song").hidden = $("drum").hidden = true; whistle();
    const x = side * 3.3, z = man.z; Object.assign(tug, { v: 0.1, power: 0, play: false, lock: false, man, side, x, z, time: 0, gang: [], help: stats.loyalty / 900, force: 0.17 + stats.heat / 900 + Math.random() * 0.12 });
    riot.forEach((p, i) => Object.assign(p, { hidden: false, x: side * (6.6 + i * 0.2), z: z + 5 + i * 0.9, yaw: Math.PI, tx: side * (4.0 + (i > 1 ? 0.25 : 0)), tz: z + (i < 2 ? i * 0.75 - 0.36 : i * 0.8 - 0.6), face_: -side * Math.PI / 2, pacev: 2.9, prey: null, beat_: false }));
    man.clash = true; man.fell = man.frame = undefined; notice({ name: "שוטר עם מגן" }, "אתה! ראינו את האבוקה. בוא איתנו, עכשיו."); const cut = shot = { from: [side * 5.9, 2.0, z - 4.3], to: [side * 2.9, 1.2, z + 0.3] };
    const go_ = setInterval(() => { if (phase === "snatch" && !tug.lock) { man.x += (x - man.x) * 0.08; man.yaw = side * Math.PI / 2; act_(man, "headStand"); } }, 40); await wait(2300);
    const c = await quick(people.nir ? "ניר" : "ששון \"הדוב\"", choose_(["הם לוקחים אותו! הוא רק החזיק אותה רגע! מה עושים?", "זה הילד של אבי! חשד לפירוטכניקה, הם אומרים. מה עושים?", "שניים עליו כבר. אם לא עכשיו, הוא בניידת."]), ["מחזיקים אותו! לא נותנים!", "אני מדבר איתם. יפה.", "לא מתערבים. יהיה לו עורך דין."], 7); clearInterval(go_);
    let free_ = false;
    if (c === 0) {
      tug.gang = pool.slice(1, 3 + Math.round(stats.loyalty / 25)); for (const p of tug.gang) { p.clash = true; p.fell = p.frame = undefined; } tug.lock = tug.play = true; meter.style.display = "block"; goal("תמשוך אותו חזרה! לוחצים מהר"); roar(1.1);
      await until_(() => Math.abs(tug.v) >= 1, 12); tug.play = false; meter.style.display = "none"; free_ = tug.v >= 1 || (tug.v > -1 && Math.random() < 0.5 + tug.v * 0.5); tug.lock = false; add("heat", free_ ? 13 : 9); add("respect", free_ ? 9 : 4); add("loyalty", free_ ? 9 : 6);
    } else if (c === 1) {
      const i = await quick("שוטר עם מגן", "מי אתה? האחראי? יש לי עליו אבוקה בסרטון.", ["תרשום אותי, ותשחרר אותו. אני ערב לו.", "הוא בן שבע עשרה. אבא שלו עומד פה."], 9); free_ = Math.random() < 0.62 - stats.heat / 170 + stats.respect / 400; add("respect", 5); add("heat", free_ ? -2 : 3); if (free_ && i === 0) add("heat", 5);
    } else add("loyalty", -8);
    if (free_) { notice(people.sasson, c === 0 ? "הוא אצלנו! תבלעו אותו באמצע! אף אחד לא מסתובב!" : "שחררו אותו. מילה טובה שווה יותר מעשר אבוקות."); roar(1.5); man.clash = false; add("mood", 24); riot.forEach((p, i) => { p.beat_ = false; p.tx = side * 5.9; p.tz = z - 1 - i * 1.1; }); }
    else { notice(people.sasson, c === 2 ? "ראיתי מי עמד בצד. כולנו ראינו." : "לקחו אותו. תשיגו את השם שלו, ותוציאו כסף מהקופה לעורך דין."); man.yaw = side * Math.PI / 2; act_(man, "cuffedStand"); add("mood", -14); for (const p of riot) p.beat_ = false; const t0 = performance.now(), i_ = setInterval(() => { man.x += side * 0.045; man.z -= 0.05; man.y = Math.abs(man.x) > ROAD ? 0.14 : 0; man.yaw = side * 2.4; act_(man, "walk"); riot.forEach((p, i) => { p.tx = man.x + (i % 2 ? 0.75 : -0.75); p.tz = man.z + 0.5 + (i >> 1) * 0.8; p.face_ = side * 2.4; p.pacev = 1.6; }); if (performance.now() - t0 > 6000 || Math.abs(man.x) > 7.2) { clearInterval(i_); man.hidden = true; } }, 40); }
    hero && (hero.snatch = { free: free_, how: ["held", "talked", "left"][c], at: Date.now() }); for (const p of tug.gang) p.clash = false; await wait(3200); if (shot === cut) shot = null; phase = "calm"; $("drum").hidden = false; songStart = Math.ceil(beatNow() / 8) * 8; going = true; free(); setTimeout(() => { if (phase === "calm") stop(); }, 14000);
  }
  function stop() { if (slot_) { people.sasson.slot = slot_; slot_ = null; } on = false; phase = ""; for (const p of [...them, ...riot, ...riders, ...horses]) p.hidden = true; if (shields) shields.count = batons.count = 0; veil.style.opacity = red.style.opacity = 0; for (const s of blue) s.material.opacity = 0; }
  return { load, run, snatch, tug, get wide() { return on && (phase === "charge" || phase === "fight" || phase === "police"); }, live, kit, act, get on() { return on; }, get hot() { return on && phase !== "calm"; }, get hint() { return hint; }, get state() { return { phase, hits, helped, taken, hurt, them, ours, riot, horses, riders }; }, blast };
})();
EVENTS.clash = { cast: [], run: CLASH.run }; EVENTS.snatch = { cast: [], run: CLASH.snatch };
