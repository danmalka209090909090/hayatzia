/* המשחק על הדשא: 22 שחקנים, שופט, קוונים וכדור. האירועים והתוצאה מגיעים ממנוע העונה,
   ומה שביניהם (מסירות, ריצות, לחץ) קורה כאן בזמן אמת */
"use strict";
/* ---------- שעון של המשחק ---------- */
const timers = []; let simT = 0;
const later = (s, f) => { timers.push({ at: simT + s, f }); };
const rest_ = s => new Promise(done => later(s, done));
const when = (test, most = 99) => new Promise(done => { timers.push({ test, at: simT + most, f: done }); });
function runTimers(dt) { simT += dt; const due = timers.filter(t => simT >= t.at || t.test?.()); for (const t of due) timers.splice(timers.indexOf(t), 1); for (const t of due) t.f(); }   // מה שנוסף עכשיו יחכה לתמונה הבאה

/* ---------- תנועות של שחקן ---------- */
const PLAY = {}; { let row = 0; for (const [name, n] of [["idle", 48], ["walk", 32], ["run", 32], ["sprint", 32], ["kick", 24], ["joy", 32], ["card", 1], ["clap", 32], ["ready", 24], ["dive", 1], ["lie", 1], ["knee", 1]]) { PLAY[name] = { row, n }; row += n; } PLAY.total = row; }
const legs_ = model => Object.fromEntries(["L", "R"].map(s => [s, ["Thigh", "Calf", "Foot"].map(b => model.getObjectByName(`Bip01_${s}_${b}`))]));
function leg(l, side, thigh, calf) { aim_(l[side][0], l[side][1], thigh); aim_(l[side][1], l[side][2], calf); }
function playFrame(name, i, n, { act, mixer, model, arms }) {
  const k = i / n, base = { walk: "walk", run: "run", sprint: "sprint", joy: "sprint" }[name] || "idle", a = act[base], d = a.getClip().duration; if (!i) { mixer.stopAllAction(); a.reset().play(); }
  a.time = base === "idle" ? (name === "idle" ? k * d : 0.4 + k * 0.4 + (n === 1 ? PLAY[name].row * 0.003 : 0)) : k * d; mixer.update(0); model.position.y = 0; model.updateMatrixWorld(true); const l = legs_(model), P = Math.PI, set = (R, L) => { for (const [s, v] of [["R", R], ["L", L]]) { aim_(arms[s][0], arms[s][1], v[0]); aim_(arms[s][1], arms[s][2], v[1]); } };
  if (name === "kick") {                                 // הנפה לאחור, בעיטה והמשך התנועה
    const s = k < 0.35 ? -k / 0.35 * 0.95 : k < 0.6 ? -0.95 + (k - 0.35) / 0.25 * 1.9 : 0.95 * (1 - (k - 0.6) / 0.4), bend = k < 0.5 ? Math.min(1, k / 0.3) * 1.15 : Math.max(0, 1 - (k - 0.5) / 0.1) * 1.15, w = Math.sin(k * P);
    leg(l, "R", [-0.05, -Math.cos(s), Math.sin(s)], [-0.03, -Math.cos(s - bend), Math.sin(s - bend)]); leg(l, "L", [0.06, -1, 0.12 * w], [0, -1, -0.16 * w]); set([[-0.7 * w - 0.2, -0.6, -0.5 * w], [-0.4, -0.5, 0.1]], [[0.75 * w + 0.2, -0.45, 0.45 * w], [0.4, 0.1, 0.5]]);
  } else if (name === "joy") set([[-0.75, 0.6, 0.1], [-0.4, 0.9, 0.1]], [[0.75, 0.6, 0.1], [0.4, 0.9, 0.1]]);
  else if (name === "card") set([[-0.25, 0.95, 0.15], [-0.05, 1, 0.1]], [[0.2, -1, 0.05], [0.05, -0.8, 0.4]]);
  else if (name === "clap") { const c = Math.abs(Math.cos(k * P * 2)); set([[-0.35, 0.7, 0.45], [0.5 - c * 0.45, 0.85, 0.15]], [[0.35, 0.7, 0.45], [-0.5 + c * 0.45, 0.85, 0.15]]); }
  else if (name === "ready") { const b = Math.sin(k * P * 2) * 0.03; model.position.y = -0.1 + b; model.updateMatrixWorld(true); leg(l, "R", [-0.3, -0.86, 0.42], [-0.02, -0.92, -0.38]); leg(l, "L", [0.3, -0.86, 0.42], [0.02, -0.92, -0.38]); set([[-0.6, -0.6, 0.35], [-0.25, -0.1, 0.9]], [[0.6, -0.6, 0.35], [0.25, -0.1, 0.9]]); }
  else if (name === "dive") { set([[-0.25, 1, 0.12], [0.05, 1, 0.1]], [[0.25, 1, 0.12], [-0.05, 1, 0.1]]); leg(l, "R", [-0.1, -0.95, 0.25], [0, -0.85, -0.5]); leg(l, "L", [0.16, -1, -0.1], [0.05, -1, -0.15]); }
  else if (name === "lie") { set([[-0.6, 0.4, 0.4], [0.1, 0.5, 0.7]], [[0.5, -0.6, 0.4], [-0.3, -0.4, 0.8]]); leg(l, "R", [-0.05, -0.7, 0.7], [0, -0.75, -0.65]); leg(l, "L", [0.08, -0.95, 0.3], [0, -0.95, -0.25]); }
  else if (name === "knee") { model.position.y = -0.47; model.updateMatrixWorld(true); leg(l, "R", [-0.12, -1, 0.05], [0, -0.12, -1]); leg(l, "L", [0.12, -1, 0.05], [0, -0.12, -1]); set([[-0.8, 0.45, 0.15], [-0.5, 0.85, 0.1]], [[0.8, 0.45, 0.15], [0.5, 0.85, 0.1]]); }
  model.updateMatrixWorld(true);
}
const STRIDE = { walk: 1.44, run: 2.5, sprint: 3.7 };   // כמה מטרים עוברים במחזור אחד. נמדד מההקלטה בטעינה
const ROCK = "assets/rocketbox/";
async function loadBody(i) {
  const [model, idle, walk, run, sprint] = await Promise.all([fbx.loadAsync(`${ROCK}Sports_Male_0${i + 1}.fbx`), ...["m_idle_neutral_01", "m_walk_neutral", "m_run_neutral", "m_run_fast_01"].map(n => motion(n + ".move"))]), size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()), k = 1.81 / size.y; model.scale.multiplyScalar(k); model.updateMatrixWorld(true);
  const unit = new THREE.Vector3().setFromMatrixScale(model.getObjectByName("Bip01").parent.matrixWorld).x; for (const [n, clip] of [["run", run], ["sprint", sprint]]) { const v = clip.tracks.find(t => t.name === "Bip01.position").values, e = v.length - 3, far = Math.hypot(v[e] - v[0], v[e + 1] - v[1], v[e + 2] - v[2]) * unit; if (far > 1 && far < 6) STRIDE[n] = far; }
  const pic = (n, c) => photo(`${ROCK}player${i}_${n}.jpg`, c, true), skin = { body: pic("body"), head: pic("head"), bodyDepth: pic("bodydepth", false), headDepth: pic("headdepth", false) }; await Promise.all(pending_);
  return { ...(await bakeMoves({ model, motions: { idle, walk, run, sprint } }, PLAY, playFrame)), skin };
}

/* ---------- מדים: מציירים על תמונת הבד האמיתית. המידות באלפיות של התמונה ---------- */
const near_c = (a, b) => { const [x, y] = [a, b].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))); return Math.hypot(...x.map((v, i) => v - y[i])) < 135; }, dark_c = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 < 130; };
const KIT = (() => {
  const home = { shirt: HOME.color, trim: HOME.color2, shorts: HOME.color2 === "#f2f2f2" ? HOME.color : HOME.color2, socks: HOME.color }; let c = AWAY.color, t = AWAY.color2; if (near_c(c, home.shirt)) [c, t] = [t, c]; if (near_c(c, home.shirt)) [c, t] = home.shirt === "#f2f2f2" ? ["#1b1c22", "#f2f2f2"] : ["#f2f2f2", "#1b1c22"];
  const keeper = ["#39b54a", "#f28c1e", "#35c3d6", "#b84fc9"].filter(k => !near_c(k, home.shirt) && !near_c(k, c)); return [home, { shirt: c, trim: t, shorts: near_c(t, home.shorts) ? c : t, socks: c }, { shirt: keeper[0], trim: "#101114", shorts: keeper[0], socks: keeper[0] }, { shirt: keeper[1], trim: "#101114", shorts: "#17181c", socks: keeper[1] }, near_c("#17181c", home.shirt) || near_c("#17181c", c) ? { shirt: "#e6dc2e", trim: "#17181c", shorts: "#17181c", socks: "#17181c" } : { shirt: "#17181c", trim: "#e6dc2e", shorts: "#17181c", socks: "#17181c" }];
})();
const TONES = ["#ffffff", "#f1d9c6", "#d6b196", "#b98a68", "#8a6148"];
function sew(source, kit, number, tone) {
  return drawing(512, 512, g => {
    const k = 0.512; g.drawImage(source, 0, 0, 512, 512); g.globalCompositeOperation = "multiply"; g.fillStyle = tone; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = "source-over"; g.scale(k, k); const f = (c, ...r) => { g.fillStyle = soft(c, 0.9); g.fillRect(...r); };
    f(kit.shorts, 0, 0, 345, 206); f(kit.shorts, 655, 0, 345, 206); f(kit.trim, 0, 197, 290, 9); f(kit.trim, 710, 197, 290, 9);
    f(kit.socks, 0, 308, 259, 264); f(kit.socks, 741, 308, 259, 264); f(kit.trim, 0, 335, 259, 12); f(kit.trim, 741, 335, 259, 12);
    f(kit.shirt, 259, 300, 482, 282); f(kit.shirt, 272, 580, 456, 38); f(kit.shirt, 326, 0, 348, 862); f(kit.shirt, 385, 860, 230, 58);   // גוף ושרוולים
    f(kit.trim, 259, 300, 14, 318); f(kit.trim, 727, 300, 14, 318); g.strokeStyle = soft(kit.trim, 0.9); g.lineWidth = 11; g.beginPath(); g.ellipse(500, 478, 43, 36, 0, 0, 7); g.stroke(); f("#1a1512", 470, 458, 60, 34);
    if (number) { g.save(); g.translate(500, 282); g.rotate(Math.PI); g.fillStyle = dark_c(kit.shirt) ? "#f6f6f6" : "#131418"; g.font = "900 185px 'Arial Black', Impact, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(number, 0, 0, 200); g.restore(); g.font = "900 46px 'Arial Black', Arial"; g.fillStyle = dark_c(kit.shorts) ? "#f6f6f6" : "#131418"; g.textAlign = "center"; g.fillText(number, 172, 176); }
  });
}

/* ---------- השחקנים ---------- */
const SPOTS = [[0.02, 0], [0.19, -0.72], [0.14, -0.25], [0.14, 0.25], [0.19, 0.72], [0.38, -0.42], [0.33, 0.03], [0.4, 0.45], [0.62, -0.7], [0.68, 0], [0.62, 0.7]], NUMBERS = [[1, 2, 4, 5, 3, 8, 6, 10, 7, 9, 11], [1, 22, 15, 4, 13, 20, 14, 8, 17, 19, 21]];
const TEAM_ = [[], []], EXTRA = [], ALL = []; let referee = null;
async function loadTeams(tick) {
  const bodies = await Promise.all([0, 1].map(async i => { const b = await loadBody(i + 1); tick(); return b; })), heads = {};
  const make = (body, kit, number, tone, x, z) => {
    const b = bodies[body], key = body + "|" + tone; heads[key] ||= drawing(512, 512, g => { g.drawImage(b.skin.head.image, 0, 0, 512, 512); g.globalCompositeOperation = "multiply"; g.fillStyle = TONES[tone]; g.fillRect(0, 0, 512, 512); });
    const move = new THREE.InstancedBufferAttribute(new Float32Array(3), 3); move.setUsage(THREE.DynamicDrawUsage); const cloth_ = sew(b.skin.body.image, kit, number, TONES[tone]); cloth_.anisotropy = 4;
    const meshes = b.parts.map(({ kind, geo }) => { const g = geo.clone(), head = kind === "head"; g.setAttribute("aMove", move); const m = new THREE.InstancedMesh(g, movingMaterial({ map: head ? heads[key] : cloth_, normalMap: head ? b.skin.headDepth : b.skin.bodyDepth, roughness: head ? 0.6 : 0.78, envMapIntensity: 0.6 }, b.moves), 1); m.frustumCulled = false; m.userData.crowd = true; scene.add(m); return m; });
    const p = { meshes, moveAt: move, hands: b.hands, number, x, z, y: 0, vx: 0, vz: 0, yaw: 0, tall: 0.96 + Math.random() * 0.07, move: "idle", last: "idle", mix: 0, t: Math.random(), once: 0, tilt: 0, roll: 0, top: 6.9 + Math.random() * 0.9, goal: null, pace: 4 }; ALL.push(p); return p;
  };
  for (const side of [0, 1]) for (let i = 0; i < 11; i++) { const p = make((i * 5 + side * 3) % 3 ? 0 : 1, i ? KIT[side] : KIT[2 + side], NUMBERS[side][i], [0, 1, 2, 0, 3, 1, 0, 4, 2, 1, 0][(i + side * 4) % 11], 0, 0); Object.assign(p, { side, i, spot: SPOTS[i], keeper: i === 0 }); TEAM_[side].push(p); if (i % 6 === 5) await breath(); }
  referee = make(0, KIT[4], "", 1, 6, 4); referee.top = 6; for (const s of [-1, 1]) { const l = make(0, KIT[4], "", 0, 0, s * (LZ + 1)); l.line = s; l.top = 7; EXTRA.push(l); } tick();
}
/* כדור וצללים: ארבעה זרקורים, ולכן לכל אחד ארבעה צללים בהירים */
const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(0.13, 28, 20), std({ roughness: 0.35, map: drawing(512, 256, g => { g.fillStyle = "#f7f8fa"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * 57 + (j % 2) * 28, 32 + j * 64); g.rotate(i + j); g.fillStyle = ["#15171c", "#1f55c4", "#d22c36"][(i + j) % 3]; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(Math.cos(k * 1.2566) * 15, Math.sin(k * 1.2566) * 15); g.fill(); g.restore(); } }) })); scene.add(ballMesh);
const shadeArt = drawing(64, 128, g => { const d = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const v = y / 127, w = Math.abs(x - 31.5) / 32 / (0.42 + v * 0.5), a = Math.max(0, 1 - w * w) * (1 - v) * Math.min(1, v * 14); d.data[(y * 64 + x) * 4 + 3] = a * 255; } g.putImageData(d, 0, 0); });
const shades = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 2.4).rotateX(-Math.PI / 2).translate(0, 0, -1.15), new THREE.MeshBasicMaterial({ map: shadeArt, transparent: true, depthWrite: false, opacity: 0.34, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 26 * 4); shades.frustumCulled = false; shades.renderOrder = 1; scene.add(shades);
const spots_ = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2), SPOT, 26); spots_.frustumCulled = false; spots_.renderOrder = 1; scene.add(spots_);
const cardProp = new THREE.Mesh(box(0.075, 0.11, 0.004), new THREE.MeshBasicMaterial({ color: 0xffd400 })); cardProp.visible = false; scene.add(cardProp);
const sM = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sQ2 = new THREE.Quaternion(), sP = new THREE.Vector3(), sS = new THREE.Vector3(1, 1, 1), sE = new THREE.Euler();
function playerHand(p, out) { const h = p.hands, at = p.row * 9, c = Math.cos(p.yaw), s = Math.sin(p.yaw); return out.set(p.x + h[at] * c + h[at + 2] * s, p.y + h[at + 1], p.z - h[at] * s + h[at + 2] * c); }
function drawPlayers(dt) {
  let n = 0, k = 0; const row = (p, name) => PLAY[name].row + Math.min(PLAY[name].n - 1, Math.floor((name === "kick" ? Math.min(0.999, p.once) : ((p.t % 1) + 1) % 1) * PLAY[name].n));
  for (const p of ALL) {
    for (const m of p.meshes) m.visible = !p.gone; if (p.gone) continue; const v = Math.hypot(p.vx, p.vz); let want = p.act || (v < 0.3 ? "idle" : v < 2.3 ? "walk" : v < 5.4 ? "run" : "sprint"); if (want === "joy" && v < 1.5) want = "clap";
    if (p.once < 1 && p.kicking) { want = "kick"; p.once += dt / 0.55; if (p.once >= 1) p.kicking = false; } if (want !== p.move) { p.last = p.move; p.move = want; p.mix = 1; }
    p.mix = Math.max(0, p.mix - dt * (want === "kick" ? 11 : 6)); p.t += dt * (want in STRIDE ? v / STRIDE[want] : want === "joy" ? v / STRIDE.sprint : want === "clap" ? 1 : want === "ready" ? 0.9 : 0.09);
    p.row = row(p, p.move); p.moveAt.setXYZ(0, p.row, p.mix > 0 ? row(p, p.last === "kick" ? "idle" : p.last) : 0, p.mix); p.moveAt.needsUpdate = true;
    sQ.setFromAxisAngle(upAxis, p.yaw); if (p.tilt || p.roll) sQ.multiply(sQ2.setFromEuler(sE.set(p.tilt, 0, p.roll))); sM.compose(sP.set(p.x, p.y, p.z), sQ, sS.setScalar(p.tall)); for (const m of p.meshes) { m.setMatrixAt(0, sM); m.instanceMatrix.needsUpdate = true; }
    if (Math.abs(p.roll) < 0.5 && Math.abs(p.tilt) < 0.5) for (const [lx, lz] of [[66, 50], [-66, 50], [66, -50], [-66, -50]]) { sQ.setFromAxisAngle(upAxis, Math.atan2(lx - p.x, lz - p.z)); shades.setMatrixAt(n++, sM.compose(sP.set(p.x, 0.015, p.z), sQ, sS.set(1, 1, 1))); }
    sQ.identity(); spots_.setMatrixAt(k++, sM.compose(sP.set(p.x, 0.012, p.z), sQ, sS.setScalar(1)));
  }
  sQ.identity(); const far = Math.max(0.15, 0.45 - ball.y * 0.05); spots_.setMatrixAt(k++, sM.compose(sP.set(ball.x, 0.013, ball.z), sQ, sS.set(far, 1, far))); shades.count = n; spots_.count = k; shades.instanceMatrix.needsUpdate = spots_.instanceMatrix.needsUpdate = true;
  ballMesh.position.set(ball.x, ball.y, ball.z); const v = Math.hypot(ball.vx, ball.vz) || (ball.owner ? Math.hypot(ball.owner.vx, ball.owner.vz) : 0); if (v > 0.1) { const a = ball.owner || ball; ballMesh.quaternion.premultiply(sQ.setFromAxisAngle(sP.set(a.vz / v, 0, -a.vx / v).normalize(), v * dt / 0.16)); }
  if (cardProp.visible) { playerHand(referee, cardProp.position); cardProp.position.y += 0.1; cardProp.rotation.y = referee.yaw; }
}

/* ---------- הכדור והמשחק ---------- */
const ball = { x: 0, y: 0.13, z: 0, vx: 0, vy: 0, vz: 0, owner: null, to: null, last: null, free: 0, script: false, tried: new Set() };
const PLAYING = { half: 1, live: false, force: null, press: true, box: null }, OURS_AT = M.us ? 0 : 1;
/* במחצית השנייה הקבוצה שלנו תוקפת לכיוון היציע שלנו */
const dirOf = side => ((side === OURS_AT) === (PLAYING.half === 1) ? 1 : -1), ahead = (side, x) => (x * dirOf(side) + LX) / (LX * 2);
const gap_ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)), active = side => TEAM_[side].filter(p => !p.gone && !p.off);
function kickBall(p, tx, ty, tz, time, script = false) {  // בועט כך שהכדור יגיע לנקודה בזמן
  p.kicking = true; p.once = script ? 0.4 : 0.42; const lift_ = ty > 0.5 || time > 1.35; ball.owner = null; ball.last = p; ball.free = 0; ball.script = script; ball.tried.clear(); ball.y = Math.max(ball.y, 0.16); const slow = lift_ ? 1 : 0.5 * time / (1 - Math.exp(-0.5 * time));
  ball.vx = (tx - ball.x) / time * slow; ball.vz = (tz - ball.z) / time * slow; ball.vy = lift_ ? (ty - ball.y) / time + 4.9 * time : 0; ball.air = lift_; p.yaw = Math.atan2(tx - p.x, tz - p.z); thump(0.5);
}
function pass(p, to, high) { const d = gap_(p, to), t = high || d > 27 ? d / 17 : d / (10 + d * 0.32), x = clamp_(to.x + to.vx * t * 0.75, -LX + 1.5, LX - 1.5), z = clamp_(to.z + to.vz * t * 0.75, -LZ + 1.5, LZ - 1.5); kickBall(p, x, high || d > 27 ? 0.3 : 0.13, z, high || d > 27 ? Math.max(1.4, t) : t); ball.to = to; }
function take(p) { ball.owner = p; ball.to = null; ball.script = false; ball.vx = ball.vy = ball.vz = 0; ball.air = false; p.think = p.keeper ? 1.6 : 0.5 + Math.random() * 1.5; p.carry = 0; }
function moveBall(dt) {
  const o = ball.owner; if (o) { const v = Math.hypot(o.vx, o.vz), reach = 0.48 + Math.abs(Math.sin(o.t * 6.283)) * 0.07 * v, held = o.keeper && o.hold; const tx = o.x + Math.sin(o.yaw) * (held ? 0.32 : reach), tz = o.z + Math.cos(o.yaw) * (held ? 0.32 : reach), k = Math.min(1, dt * 14); ball.x += (tx - ball.x) * k; ball.z += (tz - ball.z) * k; ball.y += ((held ? 1.15 : 0.13) - ball.y) * Math.min(1, dt * 12); return; }
  ball.free += dt; ball.x += ball.vx * dt; ball.z += ball.vz * dt; ball.y += ball.vy * dt; if (ball.y > 0.131 || ball.vy > 0) ball.vy -= 9.8 * dt; if (ball.y < 0.13) { ball.y = 0.13; if (ball.vy < -1.2) { ball.vy *= -0.5; ball.vx *= 0.78; ball.vz *= 0.78; } else ball.vy = 0; } if (ball.y <= 0.14 && !ball.script) { const f = Math.exp(-0.5 * dt); ball.vx *= f; ball.vz *= f; }
  if (Math.abs(ball.x) > LX + 4.3) { ball.x = Math.sign(ball.x) * (LX + 4.3); ball.vx *= -0.25; } if (Math.abs(ball.z) > LZ + 3.9) { ball.z = Math.sign(ball.z) * (LZ + 3.9); ball.vz *= -0.25; }
}
function free_play(dt) {                                 // מי לוקח את הכדור
  if (ball.owner || ball.script) return; const list = [...active(0), ...active(1)];
  for (const p of list) { if (p === ball.last && ball.free < 0.5) continue; const d = gap_(p, ball), reach = p.keeper && Math.abs(p.x) > LX - 17 ? 1.7 : 0.95; if (d > reach || ball.y > (p.keeper ? 2.4 : 1.5)) continue; if (p === ball.to || !ball.to || ball.free > 3) return take(p); if (p.side === ball.last?.side) { if (Math.random() < dt * 5) return take(p); continue; } if (ball.tried.has(p)) continue; ball.tried.add(p); if (PLAYING.force === ball.last?.side ? false : PLAYING.force !== null ? true : Math.random() < 0.34) return take(p); }
  if (ball.free > 0.6 && (Math.abs(ball.x) > LX || Math.abs(ball.z) > LZ)) throwIn();
}
function throwIn() { const side = PLAYING.force ?? (ball.last ? 1 - ball.last.side : 0), x = clamp_(ball.x, -LX + 0.4, LX - 0.4), z = clamp_(ball.z, -LZ + 0.2, LZ - 0.2), goalKick = Math.abs(ball.x) > LX, list = active(side), p = goalKick ? list.find(q => q.keeper) || list[0] : list.filter(q => !q.keeper).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; ball.vx = ball.vy = ball.vz = 0; ball.y = 0.13; ball.x = goalKick ? -dirOf(side) * (LX - 5.5) : x; ball.z = goalKick ? Math.sign(z) * 4 : z; ball.to = p; ball.last = null; ball.free = 0; ball.waiting = true; }
function carrier(p, dt) {                                // מה עושה מי שהכדור אצלו
  const dir = dirOf(p.side), forced = PLAYING.force === p.side, prog = ahead(p.side, p.x), foes = active(1 - p.side), close = foes.reduce((a, b) => (gap_(a, p) < gap_(b, p) ? a : b)); p.think -= dt; p.carry += dt; ball.waiting = false;
  if (p.keeper) { p.hold = true; p.goal = { x: p.x + dir * 0.01, z: p.z }; p.yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2; if (p.think < 0) { p.hold = false; const list = active(p.side).filter(q => !q.keeper && ahead(p.side, q.x) < 0.75); pass(p, list[Math.floor(Math.random() * list.length)], true); } return; }
  if (PLAYING.run) { const gx = dir * LX, d = Math.hypot(gx - p.x, p.z); p.goal = { x: gx, z: p.z * 0.5 }; p.pace = 6.6; if (d < PLAYING.run) { PLAYING.run = 0; PLAYING.ready = p; } return; }
  const wide = prog > 0.82 && !forced ? 0.2 : 1, dodge = gap_(close, p) < 4 && (close.x - p.x) * dir > 0 ? Math.sign(p.z - close.z || 1) * 5 : 0; p.goal = { x: p.x + dir * 6 * wide, z: clamp_(p.z + dodge + (forced ? -p.z * 0.15 : 0), -LZ + 2, LZ - 2) }; p.pace = forced ? 6 : 4.6;
  if (p.think > 0 && !(gap_(close, p) < 1.6 && Math.random() < dt * 3)) return;
  let best = null, top = -99; for (const q of active(p.side)) { if (q === p || q.keeper && prog > 0.3) continue; const d = gap_(p, q); if (d < 6 || d > 40) continue; const open = Math.min(9, ...foes.map(f => { const t = clamp_(((f.x - p.x) * (q.x - p.x) + (f.z - p.z) * (q.z - p.z)) / (d * d), 0.1, 1); return Math.hypot(p.x + (q.x - p.x) * t - f.x, p.z + (q.z - p.z) * t - f.z); })), gain = (q.x - p.x) * dir, s = open * 1.1 + gain * (forced ? 0.42 : prog > 0.74 ? -0.25 : 0.13) - Math.abs(d - 15) * 0.09 + Math.random() * 5; if (s > top) { top = s; best = q; } }
  if (best) pass(p, best); else p.think = 0.6;
}
function shape(side, dt) {                               // כל אחד מחזיק את המקום שלו, והקבוצה כולה זזה עם הכדור
  const list = active(side), dir = dirOf(side), o = ball.owner, have = (o || ball.last)?.side === side, at = ahead(side, ball.x), foes = active(1 - side), lastLine = foes.map(p => ahead(side, p.x)).sort((a, b) => b - a)[1] ?? 1, order = list.filter(p => !p.keeper && p !== o).sort((a, b) => gap_(a, ball) - gap_(b, ball));
  for (const p of list) {
    if (p.script) continue; if (p === o) { carrier(p, dt); continue; }
    const [sx, sz] = p.spot; let x = 0.06 + sx * 0.72 + (at - 0.5) * 0.52 + (have ? 0.07 : -0.05), z = sz * LZ * (have ? 0.98 : 0.68) + ball.z * (have ? 0.12 : 0.32); p.pace = 4.4;
    if (p.keeper) { p.goal = { x: -dir * (LX - 0.9 - clamp_((at - 0.3) * 14, 0, 9)), z: clamp_(ball.z * 0.14, -2.6, 2.6) }; p.pace = 4; p.act = Math.abs(ball.x + dir * LX) < 30 && Math.hypot(p.vx, p.vz) < 0.8 ? "ready" : null; continue; }
    x += Math.sin(simT * 0.35 + p.i * 2.1 + side) * 0.02; z += Math.cos(simT * 0.29 + p.i * 1.3) * 2.4; if (have) x = Math.min(x, Math.max(lastLine - 0.012, 0.5)); p.goal = { x: (clamp_(x, 0.05, 0.955) * 2 - 1) * LX * dir, z: clamp_(z, -LZ + 1.5, LZ - 1.5) };
    if (ball.to === p) { const t = Math.min(1.3, gap_(p, ball) / (Math.hypot(ball.vx, ball.vz) + 6)); p.goal = { x: ball.x + ball.vx * t, z: ball.z + ball.vz * t }; p.pace = 7.2; if (ball.waiting && gap_(p, ball) < 1) take(p); }
    else if (!have && PLAYING.press && (p === order[0] || p === order[1])) { const first = p === order[0], keep = PLAYING.force === 1 - side ? 2.6 : first ? 0.7 : 5.5, tx = ball.x - dir * keep, dz = first ? 0 : (0 - ball.z) * 0.12; p.goal = { x: tx, z: ball.z + dz }; p.pace = first ? 6.5 : 5.4; if (o && !o.keeper && first && gap_(p, o) < 1.35 && PLAYING.force !== o.side && Math.random() < dt * (PLAYING.force === side ? 4 : 0.75)) { take(p); o.stun = 0.5; } }
    if (!ball.owner && !ball.to && !ball.script && order[0] === p) { p.goal = { x: ball.x + ball.vx * 0.3, z: ball.z + ball.vz * 0.3 }; p.pace = 7; }
  }
}
function movePlayers(dt) {
  for (const p of ALL) {
    if (p.gone) continue; const g = p.goal; let vx = 0, vz = 0; if (p.stun > 0) p.stun -= dt; else if (g) { const dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz), v = Math.min(p.top, p.pace, d * 1.7); if (d > 0.25) { vx = dx / d * v; vz = dz / d * v; } }
    const k = Math.min(1, dt * 4); p.vx += (vx - p.vx) * k; p.vz += (vz - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; const v = Math.hypot(p.vx, p.vz), want = p.face ? Math.atan2(p.face.x - p.x, p.face.z - p.z) : v > 0.9 ? Math.atan2(p.vx, p.vz) : Math.atan2(ball.x - p.x, ball.z - p.z); let t = want - p.yaw; t = Math.atan2(Math.sin(t), Math.cos(t)); if (!p.kicking && !p.down) p.yaw += t * Math.min(1, dt * 8);
  }
  for (let i = 0; i < ALL.length; i++) for (let j = i + 1; j < ALL.length; j++) { const a = ALL[i], b = ALL[j]; if (a.gone || b.gone) continue; const dx = b.x - a.x, dz = b.z - a.z, d = dx * dx + dz * dz; if (d > 0.36 || d < 1e-6) continue; const r = Math.sqrt(d), s = (0.6 - r) / 2 / r; a.x -= dx * s; a.z -= dz * s; b.x += dx * s; b.z += dz * s; }
}
function officials() { if (!referee.script) { const o = ball; referee.goal = { x: clamp_(o.x - 8 * Math.sign(o.x || 1), -44, 44), z: clamp_(o.z + (o.z > 0 ? -9 : 9), -28, 28) }; referee.pace = 5; } for (const l of EXTRA) { const s = l.line, xs = [...active(0), ...active(1)].filter(p => !p.keeper).map(p => p.x * s); l.goal = { x: s * clamp_(Math.max(0, ...xs), 0, LX), z: s * (LZ + 0.9) }; l.pace = 6; } }
function livePitch(dt) {
  runTimers(dt); if (PLAYING.live) { shape(0, dt); shape(1, dt); free_play(dt); } officials(); movePlayers(dt); moveBall(dt);
}

/* ---------- רגעים מיוחדים ---------- */
const thump = v => { if (audio && !muted) { const near = clamp_(1.3 - Math.hypot(ball.x - camera.position.x, ball.z - camera.position.z) / 70, 0.12, 1); tone(150, 0.35 * v * near, 0.09, "sine", 0, 60); } };
const stop_ = () => { PLAYING.live = false; PLAYING.force = null; PLAYING.run = 0; };
function lineUp(side, snap) {                            // מסדרים לפתיחה. side פותח
  for (const s of [0, 1]) for (const p of active(s)) { Object.assign(p, { script: false, act: null, roll: 0, tilt: 0, y: 0, down: false, hold: false, face: null, stun: 0, pace: 5 }); const [sx, sz] = p.spot, dir = dirOf(s); let x = Math.min(0.485, 0.03 + sx * 0.7), z = sz * LZ * 0.8; if (s === side && p.i === 9) { x = 0.498; z = 0.3; } if (s === side && p.i === 6) { x = 0.47; z = 2.4; } if (s !== side && Math.hypot((x * 2 - 1) * LX, z) < 9.6) x = 0.5 - 9.8 / LX / 2; p.goal = { x: (x * 2 - 1) * LX * dir, z }; if (snap) { p.x = p.goal.x; p.z = p.goal.z; p.vx = p.vz = 0; } }
  Object.assign(ball, { x: 0, y: 0.13, z: 0, vx: 0, vy: 0, vz: 0, owner: null, to: null, last: null, script: true, waiting: false });
}
async function kickOff(side, snap) { lineUp(side, snap); if (!snap) { await when(() => [...active(0), ...active(1)].every(p => Math.hypot(p.x - p.goal.x, p.z - p.goal.z) < 1.5), 7); lineUp(side, true); } await rest_(snap ? 1.6 : 0.5); whistle(); await rest_(0.5); const p = TEAM_[side].find(q => q.i === 9 && !q.gone) || active(side)[5], to = TEAM_[side].find(q => q.i === 6 && !q.gone) || active(side)[3]; ball.x = 0; ball.z = 0; ball.script = false; PLAYING.live = true; pass(p, to); }
/* מוביל את הכדור עד לשער, ואז בועט. מחזיר את הבועט */
async function attack(side) { PLAYING.force = side; await when(() => ball.owner?.side === side && !ball.owner.keeper && ahead(side, ball.owner.x) > 0.66 && Math.abs(ball.owner.z) < 24, 15); if (ball.owner?.side !== side || ball.owner.keeper) { const p = active(side).filter(q => !q.keeper).sort((a, b) => gap_(a, ball) - gap_(b, ball))[0]; take(p); } PLAYING.ready = null; PLAYING.run = 15 + Math.random() * 7; await when(() => PLAYING.ready, 14); PLAYING.run = 0; return PLAYING.ready || ball.owner || active(side)[9]; }
async function shoot(p, how) {                           // how: goal, miss, save, post
  const dir = dirOf(p.side), gx = dir * LX, keeper = TEAM_[1 - p.side][0], s = Math.random() < 0.5 ? -1 : 1, d = Math.hypot(gx - ball.x, ball.z), T = clamp_(d / 25, 0.45, 1.1); let z, y;
  if (how === "goal") { z = s * (2.1 + Math.random() * 1.15); y = Math.random() < 0.55 ? 0.3 + Math.random() * 0.5 : 1.3 + Math.random() * 0.85; } else if (how === "save") { z = s * (1.2 + Math.random() * 1.7); y = 0.5 + Math.random() * 1.3; } else if (how === "post") { const bar = Math.random() < 0.45; z = bar ? s * Math.random() * 2.6 : s * GOAL_W; y = bar ? GOAL_H : 0.5 + Math.random() * 1.4; } else { const over = Math.random() < 0.5; z = over ? s * Math.random() * 3.4 : s * (GOAL_W + 0.45 + Math.random() * 1.9); y = over ? GOAL_H + 0.35 + Math.random() * 1.3 : 0.3 + Math.random() * 1.6; }
  ball.owner = null; p.script = true; p.goal = { x: p.x + dir, z: p.z }; kickBall(p, gx, Math.max(0.51, y), z, T, true); thump(1);
  if (!keeper.gone) { keeper.script = true; const miss_ = how === "goal" ? 0.72 : 1, reach = clamp_(z * miss_, -3.1, 3.1), from = keeper.z, x = gx - dir * 0.7, k0 = keeper.x; keeper.goal = null; keeper.face = p; await rest_(T * 0.3); const side_ = Math.sign(reach - from) || 1, far = Math.abs(reach - from), until_ = simT + T * 0.7, start = simT; keeper.face = null; keeper.down = true; keeper.act = "dive"; const lean = far > 0.9 ? 1.38 : 0.35; keeper.yaw = Math.atan2(-dir, 0);
    const step = () => { const q = Math.min(1, (simT - start) / Math.max(0.2, until_ - start)); keeper.x = k0 + (x - k0) * q; keeper.z = from + (reach - side_ * (far > 0.9 ? 1.25 : 0.1) - from) * q; keeper.roll = -lean * Math.sin(q * 1.57) * side_ * dir; keeper.y = far > 0.9 ? Math.sin(q * 2.6) * Math.max(0.25, y * 0.55) : 0; if (q < 1) later(0, step); else fall(); }, fall = () => { keeper.y = Math.max(0, keeper.y - 0.09); if (keeper.y > 0.16) later(0, fall); else keeper.y = far > 0.9 ? 0.16 : 0; }; step(); later(T + 1.9, () => { Object.assign(keeper, { roll: 0, y: 0, down: false, act: null, script: false }); }); }
  await when(() => (gx - ball.x) * dir <= 0.05, 2.4); later(1.2, () => { p.script = false; });
  if (how === "goal") { const n = NETS[dir]; n.hit = [ball.y, ball.z]; n.t = 0; ball.vx = dir * 2.2; ball.vz *= 0.15; ball.vy = -0.5; const stopNet = () => { if ((ball.x - gx) * dir > 1.2) { ball.vx = 0; ball.vz = 0; } else later(0, stopNet); }; stopNet(); }
  else if (how === "post") { ball.vx = -dir * (7 + Math.random() * 4); ball.vz = s * (Math.random() * 6 - 1); ball.vy = 1.5; ball.air = true; if (audio && !muted) tone(720, 0.25, 0.5, "triangle", 0, 640); }
  else if (how === "save") { ball.vx = -dir * 2.5; ball.vz = Math.sign(ball.z || 1) * 8; ball.vy = 2.4; }
}
function rush(p, spot, pace, act) { p.script = true; p.goal = spot; p.pace = pace; p.act = act; p.face = null; }
async function celebrate(p, ours) {
  const x = ours ? (ball.x < 0 ? -LX - 2.6 : LX - 3) : p.x > 0 ? LX - 3 : -LX + 3, z = ours && ball.x < 0 ? (Math.abs(p.z) < 6 ? 7 * (Math.sign(p.z) || 1) : p.z * 0.8) : (Math.sign(p.z) || 1) * 27; p.stun = 0; rush(p, { x, z }, 7.4, "joy"); const mates = active(p.side).filter(q => q !== p && !q.keeper).sort((a, b) => gap_(a, p) - gap_(b, p)); mates.slice(0, 6).forEach((q, i) => later(0.3 + i * 0.15, () => rush(q, { x: x + (i % 3 - 1) * 0.9 - Math.sign(x) * (0.9 + Math.floor(i / 3) * 0.8), z: z + (i - 2.5) * 0.55 }, 7.2, "joy")));
  for (const q of active(1 - p.side)) if (!q.keeper) { q.script = true; q.goal = { x: q.x * 0.6, z: q.z }; q.pace = 1.5; } later(3.4, () => { if (gap_(p, { x, z }) < 2.5) { p.act = "knee"; p.goal = null; p.face = { x: x * 3, z }; } });
}
async function penalty(side) { const dir = dirOf(side), sx = dir * (LX - 11), p = active(side).find(q => q.i === 9) || active(side)[8], keeper = TEAM_[1 - side][0]; stop_(); Object.assign(ball, { x: sx, z: 0, y: 0.13, vx: 0, vy: 0, vz: 0, owner: null, to: null, script: true }); for (const s of [0, 1]) active(s).forEach((q, i) => { q.act = null; if (q === p) rush(q, { x: sx - dir * 3.2, z: -0.7 }, 4); else if (q === keeper) { rush(q, { x: dir * (LX - 0.25), z: 0 }, 4, null); q.face = ball; } else { rush(q, { x: sx - dir * (7.2 + (i % 3) * 1.5), z: (i - 5) * 2.7 + s * 1.2 }, 5); q.face = ball; } }); referee.script = true; referee.goal = { x: sx - dir * 2, z: 7 }; p.face = ball; await rest_(5.5); keeper.act = "ready"; keeper.x = dir * (LX - 0.25); keeper.z = 0; p.x = sx - dir * 3.2; p.z = -0.7; whistle(); await rest_(1.3); p.face = null; p.goal = { x: sx - dir * 0.3, z: -0.15 }; p.pace = 6; await rest_(0.72); referee.script = false; return p; }
async function foul(side, red) {                         // side: מי שמקבל את הכרטיס
  PLAYING.force = 1 - side; await when(() => ball.owner?.side === 1 - side && !ball.owner.keeper, 9); let v = ball.owner; if (!v || v.side === side) { v = active(1 - side)[5]; take(v); } v.think = 9; const q = active(side).filter(p => !p.keeper).sort((a, b) => gap_(a, v) - gap_(b, v))[0]; q.script = true; q.pace = 7.6; const chase = () => { if (q.script && gap_(q, v) > 0.95) { q.goal = { x: v.x + v.vx * 0.2, z: v.z + v.vz * 0.2 }; later(0, chase); } }; chase(); await when(() => gap_(q, v) < 1, 4);
  stop_(); ball.owner = null; ball.script = false; ball.vx = v.vx * 0.6; ball.vz = v.vz * 0.6; for (const s of [0, 1]) for (const p of active(s)) { p.script = true; p.goal = { x: p.x + p.vx * 0.5, z: p.z + p.vz * 0.5 }; p.pace = 2; } v.down = true; v.act = "lie"; const t0 = simT, drop = () => { const k = Math.min(1, (simT - t0) / 0.45); v.tilt = 1.45 * k * k; v.y = 0.15 * k; if (k < 1) later(0, drop); }; drop(); whistle(); await rest_(0.9);
  referee.script = true; const a = Math.atan2(referee.x - q.x, referee.z - q.z); referee.goal = { x: q.x + Math.sin(a) * 1.7, z: q.z + Math.cos(a) * 1.7 }; referee.pace = 6; q.goal = null; q.vx = q.vz = 0; await when(() => gap_(referee, q) < 2.3, 6); referee.goal = null; referee.face = q; q.face = referee; await rest_(0.5); cardProp.material.color.set(red ? 0xe01020 : 0xffd400); cardProp.visible = true; referee.act = "card"; return { q, v };
}
async function afterFoul({ q, v }, red) { await rest_(2.3); cardProp.visible = false; Object.assign(referee, { act: null, script: false, face: null }); Object.assign(v, { tilt: 0, y: 0, down: false, act: null }); q.face = null; if (red) { q.off = true; q.script = true; q.goal = { x: 0, z: LZ + 5 }; q.pace = 2.6; q.act = null; later(30, () => { q.gone = true; }); } for (const s of [0, 1]) for (const p of active(s)) { p.script = false; p.act = null; } ball.x = v.x + 0.5; ball.z = v.z; ball.y = 0.13; take(v); v.think = 1; PLAYING.live = true; }
function goalKick(side) { for (const s of [0, 1]) for (const p of active(s)) if (!p.down) { p.script = false; p.act = null; } PLAYING.live = true; PLAYING.force = null; const k = TEAM_[side][0]; ball.vx = ball.vy = ball.vz = 0; ball.x = -dirOf(side) * (LX - 5.5); ball.z = 3; ball.y = 0.13; if (k.gone) take(active(side)[0]); else { take(k); k.x = ball.x - dirOf(side) * 1; k.z = ball.z; } }
