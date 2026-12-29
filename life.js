/* הבר כמו בסרט: מצלמה שנחתכת לפנים של מי שמדבר, רקע מטושטש, תאורת פנים, כתוביות דקות,
   ואנשים שיושבים, שותים, צוחקים ומדברים גם בלעדיך. התנועות הוקלטו מאנשים אמיתיים (Rocketbox, רישיון MIT) */
"use strict";
const Life = (() => {
const MOVES = { sitA: "sit_chair_idle_relaxed_01", sitB: "sit_chair_idle_neutral_02", hold: "drink_idle", sip: "drink_drinking", laugh: "gestic_laugh_loud", hearA: "gestic_listen_neutral_01", hearB: "gestic_listen_relaxed_01", sayA: "gestic_talk_relaxed_01", sayB: "gestic_talk_neutral_02", sayC: "gestic_talk_excited_01", restA: "idle_neutral_04", restB: "idle_waiting_01", phone: "cell_phone_textmessage" };
const got = {}, pick = l => l[Math.floor(Math.random() * l.length)], between = (a, b) => a + Math.random() * (b - a), SEAT = 0.3;
document.body.classList.add("film");

/* ---------- תנועות ---------- */
async function fetchMove(k) {
  const c = await motion(`m_${MOVES[k]}.move`), p = c.tracks.find(t => t.name === "Bip01.position");
  if (p) for (let i = 0; i < p.values.length; i += 3) p.values[i] = p.values[i + 2] = 0;   // בלי תזוזה מהמקום
  got[k] = c;
}
function knows(a, k) {
  const { acts, mixer, model } = a.person; if (acts[k]) return true; if (!got[k]) return false;
  const c = got[k]; acts[k] = mixer.clipAction(new THREE.AnimationClip(k, c.duration, c.tracks.filter(t => model.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName)))); return true;
}
const LOOSE = new Set(Object.keys(MOVES).filter(k => k !== "laugh"));   // אפשר להתחיל מהאמצע, כדי שלא כולם יזוזו ביחד
const started = (a, name) => { if (LOOSE.has(name)) a.person.acts[name].time = Math.random() * a.person.acts[name].getClip().duration; };

/* ---------- מה כל אחד עושה כשלא מדברים איתו ---------- */
const HABIT = { sasson: ["hold", "sip", "restA"], nir: ["phone", "restB", "hold"], avi: ["restA", "hold"], omer: ["restB", "restA", "sip"], moti: ["restA", "restB"], dudu: ["hold", "sip"], roi: ["phone", "sip", "hold"], stranger: ["hold", "phone"] };
const inScene = a => a === me ? !!focus : a === focus || (mode === "scene" && !!a.face);
function rest(a) {
  if (a.seat) return knows(a, a.sit) ? a.sit : "idle";
  let want = a.mood;
  if (inScene(a)) { if (a.talking) a.speech = 0.7; want = a.speech > 0 ? a.gesture || (a.gesture = pick(["sayA", "sayB", "sayB", "sayC"])) : a.hear || (a.hear = pick(["hearA", "hearB"])); if (!(a.speech > 0)) a.gesture = null; }
  else if (a === me) want = null;
  return want && knows(a, want) ? want : "idle";
}
const still = a => !a.gone && !a.path.length && !a.moving && !inScene(a) && a.act !== "cheer";
let round = 0;
function gossip(dt) {                                    // מי שעומד ליד חבר, מדבר איתו. מי שלבד, שותה או מסתכל בטלפון
  if ((round -= dt) > 0) return; round = 0.4; const list = cast().filter(still);
  for (const a of cast()) if (!list.includes(a)) a.pal = null;
  for (const a of list) {
    let best = 2.1, pal = null; for (const b of list) if (b !== a && b.id !== "stranger" && a.id !== "stranger") { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < best) { best = d; pal = b; } }
    a.pal = pal; if ((a.moodT = (a.moodT || 0) - 0.4) > 0) continue;
    if (pal && pal.gab) { a.gab = 0; a.mood = pick(["hearA", "hearB", "hold"]); a.moodT = Math.max(1, pal.moodT || 0); if (Math.random() < 0.22) { a.mood = "laugh"; a.moodT = 4; } }
    else if (pal && Math.random() < 0.75) { a.gab = 1; a.mood = pick(["sayA", "sayB", "sayC"]); a.moodT = between(3, 7); }
    else { a.gab = 0; a.mood = pick(HABIT[a.id] || ["restA", "restB", "hold"]); a.moodT = between(8, 16); }
  }
}

/* ---------- כוס וטלפון ביד ---------- */
const GLASS = (() => { const g = new THREE.Group(), add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); return o; }; add(tube(0.0365, 0.027, 0.105, 20), beer, 0.0585); add(tube(0.037, 0.0365, 0.014, 20), foam, 0.118); add(pintGeo, bottleGlass, 0).renderOrder = 3; return g; })();
const PHONE = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.148, 0.008), std({ color: 0x0c0c10, roughness: 0.25, emissive: 0x27405e, emissiveIntensity: 0.12 }));
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), QA = new THREE.Quaternion();
function props(a) {
  const cup = !a.seat && (a.act === "hold" || a.act === "sip"), tel = a.act === "phone";
  if (cup && !a.cup) scene.add(a.cup = GLASS.clone()); if (tel && !a.tel) scene.add(a.tel = PHONE.clone());
  for (const [o, on] of [[a.cup, cup], [a.tel, tel]]) if (o) {
    o.visible = on && !a.gone && a.root.visible; if (!o.visible) continue;
    const hand = a.palm || (a.palm = a.person.model.getObjectByName("Bip01_R_Hand")), tip = a.tip || (a.tip = a.person.model.getObjectByName("Bip01_R_Finger2") || hand), thumb = a.thumb || (a.thumb = a.person.model.getObjectByName("Bip01_R_Finger01") || tip);
    hand.getWorldPosition(V1); tip.getWorldPosition(V2); o.position.lerpVectors(V1, V2, 1.05).lerp(thumb.getWorldPosition(V2), 0.42);
    if (o === a.cup) { o.position.y -= 0.07; const tilt = Math.max(0, Math.min(1, (o.position.y - a.root.position.y - 1.28) / 0.14)); o.rotation.set(0, a.root.rotation.y, 0); o.rotateX(-tilt * 0.75); }
    else { o.rotation.set(0, a.root.rotation.y + Math.PI, 0); o.rotateX(0.75); }
  }
}
function after(a, dt) {                                  // אחרי כל תנועה: גובה הישיבה והחפצים
  a.speech = Math.max(0, (a.speech || 0) - dt);
  if (a.seat && (a.path.length || a.moving)) a.seat = null;
  if (a.seat && a.act === "cheer") { a.seat = null; a.root.position.x += Math.sin(a.yaw) * 0.45; a.root.position.z += Math.cos(a.yaw) * 0.45; }
  a.lift = (a.lift || 0) + ((a.seat ? SEAT : 0) - (a.lift || 0)) * Math.min(1, dt * 7); if (a.snap) { a.lift = a.seat ? SEAT : 0; a.snap = 0; }
  a.root.position.y = a.lift; if (a.floor) a.floor.position.y = 0.008 - a.lift; props(a);
}
function sit(a, on = true) { a.seat = on || null; a.sit = pick(["sitA", "sitB"]); a.snap = 1; }
const chair = i => [seats[i][0], seats[i][2]];
const SPOTS = [[...chair(0), 0.5, 1], [...chair(2), 0.3, 1], [...chair(3), -0.4, 1], [4.1, 3.05, -2.5, 1], [-5.2, -0.75, 1.3, 1]];

/* ---------- מצלמה של סרט ---------- */
const filmKey = new THREE.SpotLight(0xffbe88, 0, 4, 0.6, 0.9, 2), rim = new THREE.PointLight(main, 0, 3, 2); scene.add(filmKey, filmKey.target, rim);
const face = (a, v) => { a.head.getWorldPosition(v); v.y += 0.07; return v; };
let pair = null, side = 1, on = null, kind = "", since = 0, lines = 0, was = "", wasOn = null, live = false;
const from = new THREE.Vector3(), eyeAt = new THREE.Vector3(), aimAt = new THREE.Vector3(), S = new THREE.Vector3(), L = new THREE.Vector3(), D = new THREE.Vector3(), N = new THREE.Vector3();
let lensWant = 34, soft_ = 0.008, hideOther = false;
function layer(a, n) { for (const r of [a.root, a.cup, a.tel]) r?.traverse(o => o.layers.set(n)); }
function begin(a) {
  if (pair) for (const p of pair) layer(p, 0); pair = [me, a]; lines = 0; was = ""; wasOn = null; kind = ""; a.gab = 0; document.body.classList.add("talking"); if (a.seat && knows(a, a.sit)) { const s = a.person.acts[a.sit]; s.time = 0; s.timeScale = 0.12; }   // יושב ומקשיב לך, לא מסתכל הצידה
  const dx = a.x - me.x, dz = a.z - me.z, d = Math.hypot(dx, dz) || 1, room_ = s => { const x = (a.x + me.x) / 2 + dz / d * 1.8 * s, z = (a.z + me.z) / 2 - dx / d * 1.8 * s; return Math.min(ROOM.w / 2 - Math.abs(x), ROOM.d / 2 - Math.abs(z)) + (z < -2.7 ? -1 : 0); }; side = room_(1) >= room_(-1) ? 1 : -1;
}
function end() {
  if (pair) for (const p of pair) { layer(p, 0); for (const k of ["sitA", "sitB"]) if (p.person.acts[k]) p.person.acts[k].timeScale = 1; } pair = null; live = false; on = null; me.root.visible = true; filmKey.intensity = rim.intensity = 0; document.body.classList.remove("talking"); lens(0);
}
function lens(fov) { const f = fov || (camera.aspect < 0.9 ? 66 : 52); if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } }
/* חיתוך: מי שמדבר עכשיו, ובאיזה גודל. תמיד מאותו צד של השיחה, כמו בקולנוע */
function cut(who, tight) {
  if (!pair || !pair.includes(who)) return; const tall = camera.aspect < 0.9; on = who;
  let k = tight ? "close" : lines === 0 && !tall ? "two" : wasOn !== who ? (was === "over" ? "close" : "over") : was === "over" ? "close" : "over"; lines++; if (who === me) k = "close"; was = k; wasOn = who; kind = k; since = 0;
  const other = who === me ? pair[1] : me; face(who, S); face(other, L); D.subVectors(S, L); D.y = 0; const far = D.length() || 1; D.divideScalar(far); const s = who === me ? -side : side; N.set(D.z * s, 0, -D.x * s);   // הצד נשאר קבוע בחדר
  hideOther = false;
  if (k === "two") { from.addVectors(S, L).multiplyScalar(0.5); aimAt.copy(from); aimAt.y -= 0.16; from.addScaledVector(N, 1.75 + Math.max(0, far - 1.2) * 0.6); from.y -= 0.04; lensWant = 42; soft_ = 0.0055; }
  else if (k === "over") { from.copy(L).addScaledVector(D, -0.5).addScaledVector(N, 0.36); from.y = Math.max(L.y, S.y) + 0.04; aimAt.copy(S); aimAt.y -= 0.07; lensWant = tall ? 46 : 34; soft_ = 0.0085; }
  else { const r = tall ? 1.2 : 1.05; from.copy(S).addScaledVector(D, -r * 0.9).addScaledVector(N, r * 0.44); from.y = S.y + 0.01; aimAt.copy(S); aimAt.y -= 0.075; lensWant = tall ? 38 : 31; soft_ = 0.012; hideOther = true; }
  from.x = Math.max(-ROOM.w / 2 + 0.3, Math.min(ROOM.w / 2 - 0.3, from.x)); from.z = Math.max(-ROOM.d / 2 + 0.3, Math.min(ROOM.d / 2 - 0.3, from.z));
  filmKey.position.copy(S).addScaledVector(D, -0.75).addScaledVector(N, -0.85); filmKey.position.y += 0.5; filmKey.target.position.copy(S); filmKey.target.updateMatrixWorld(); filmKey.intensity = 3.1; rim.position.copy(S).addScaledVector(D, 0.5).addScaledVector(N, 0.55); rim.position.y += 0.35; rim.intensity = 2.8;
  settle = Math.max(settle, 8);
}
let t_ = 0;
function film(dt, eye, aim) {
  t_ += dt; live = !!(pair && focus && !shot && mode === "talk" && on); me.root.visible = true;
  if (!live) { lens(0); filmKey.intensity = rim.intensity = 0; return false; }
  since += dt; const two = kind === "two"; if (!two) { face(on, S); S.y -= 0.072; aimAt.lerp(S, 1 - Math.exp(-dt * 3)); }
  eyeAt.copy(from).lerp(aimAt, Math.min(0.1, since * 0.011));   // מתקרבת לאט
  eyeAt.x += Math.sin(t_ * 0.9) * 0.004 + Math.sin(t_ * 2.3) * 0.0016; eyeAt.y += Math.sin(t_ * 1.3 + 1) * 0.0035;   // כמו מצלמה על כתף
  eye.copy(eyeAt); aim.copy(aimAt); lens(lensWant); camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();
  if (hideOther) (on === me ? pair[1] : me).root.visible = false;
  return true;
}
/* מי שעומד בין המצלמה לשחקן לא מצולם */
function blocked(a) {
  if (!live) return false; if (pair.includes(a)) return hideOther && a !== on;
  const cx = camera.position.x, cz = camera.position.z; return [on, ...(hideOther ? [] : pair)].some(p => { const dx = p.x - cx, dz = p.z - cz, l = dx * dx + dz * dz, t = ((a.x - cx) * dx + (a.z - cz) * dz) / l; return t > -0.25 && t < 1 && Math.hypot(a.x - cx - dx * t, a.z - cz - dz * t) < 0.42; });
}

/* ---------- רקע מטושטש: מציירים את החדר קטן, מטשטשים, ומעליו את מי שבשיחה חד ---------- */
let back = null, tiny = null, turn = 0; const flat = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), size = new THREE.Vector2();
const blur = new THREE.ShaderMaterial({ uniforms: { pic: { value: null }, deep: { value: null }, r: { value: 0.01 }, shape: { value: 1 } }, depthFunc: THREE.AlwaysDepth, fog: false, toneMapped: false,
  vertexShader: "varying vec2 at; void main(){ at = uv; gl_Position = vec4(position.xy, 0., 1.); }",
  fragmentShader: "uniform sampler2D pic, deep; uniform float r, shape; varying vec2 at; void main(){ vec3 c = vec3(0.); float n = 0.; for(int i = 0; i < 26; i++){ float k = sqrt((float(i) + .5) / 26.), a = float(i) * 2.39996; vec3 p = texture2D(pic, at + vec2(cos(a) / shape, sin(a)) * k * r).rgb; float w = 1. + 5. * pow(max(p.r, max(p.g, p.b)), 4.); c += p * w; n += w; } gl_FragColor = vec4(c / n, 1.); gl_FragDepthEXT = texture2D(deep, at).r; }" });
{ const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blur); q.frustumCulled = false; flat.add(q); }
function target(w, h) { const t = new THREE.WebGLRenderTarget(w, h, { encoding: THREE.sRGBEncoding, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); t.isXRRenderTarget = true; t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); return t; }   // אותם צבעים כמו על המסך, בלי להכין חומרים מחדש
function render() {
  if (!live) { camera.layers.enableAll(); renderer.render(scene, camera); return; }
  renderer.getDrawingBufferSize(size); const w = Math.max(320, Math.min(960, Math.round(size.x * 0.55))), h = Math.round(w * size.y / size.x);
  if (!back || back.width !== w || back.height !== h) { back?.depthTexture.dispose(); back?.dispose(); back = target(w, h); tiny ??= target(2, 2); }
  for (const p of pair) if (p.cup && p.cup.children[0].layers.mask !== 2 || p.tel && p.tel.layers.mask !== 2) layer(p, 1); if (!(pair[0].root.layers.mask === 2)) pair.forEach(p => layer(p, 1));
  const shadows = renderer.shadowMap.needsUpdate && turn++ % 2 === 0; renderer.shadowMap.needsUpdate = false;
  if (shadows) { renderer.shadowMap.needsUpdate = true; camera.layers.enableAll(); renderer.setRenderTarget(tiny); renderer.render(scene, camera); }
  camera.layers.set(0); renderer.setRenderTarget(back); renderer.render(scene, camera); renderer.setRenderTarget(null);
  blur.uniforms.pic.value = back.texture; blur.uniforms.deep.value = back.depthTexture; blur.uniforms.r.value = soft_; blur.uniforms.shape.value = camera.aspect; renderer.render(flat, flatCam);
  const bg = scene.background; scene.background = null; renderer.autoClear = false; camera.layers.set(1); renderer.render(scene, camera); renderer.autoClear = true; scene.background = bg; camera.layers.enableAll();
}

/* ---------- אוויר: אובך דק מתחת למנורות ---------- */
const haze = [];
function air() {
  const art = drawing(256, 256, g => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const x = 50 + Math.random() * 156, y = 78 + Math.random() * 100, r = 22 + Math.random() * 46, k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, "rgba(255,255,255,.075)"); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, 256, 256); } });
  for (let i = 0; i < (DEVICE.level ? 7 : 4); i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2), new THREE.MeshBasicMaterial({ map: art, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.1, color: i % 3 ? 0xffb676 : main, fog: false })); m.position.set(between(-4.5, 4.5), between(1.9, 2.5), between(-3, 3)); m.renderOrder = 6; m.userData.v = between(-0.05, 0.05); scene.add(m); haze.push(m); }
}
function tick(dt) { gossip(dt); for (const a of cast()) if (a.gone) { if (a.cup) a.cup.visible = false; if (a.tel) a.tel.visible = false; } for (const m of haze) { m.position.x += m.userData.v * dt; if (Math.abs(m.position.x) > 5) m.userData.v *= -1; m.quaternion.copy(camera.quaternion); m.material.opacity = 0.1 * Math.min(1, Math.max(0, (m.position.distanceTo(camera.position) - 0.9) / 1.6)); } }

/* ---------- מדדים ומשימה: רק כשמשהו משתנה, או כשעומדים ולא יודעים לאן ---------- */
function flash(id, cls, secs) { let t = 0; const show = () => { document.body.classList.add(cls); clearTimeout(t); t = setTimeout(() => document.body.classList.remove(cls), secs * 1000); }; new MutationObserver(show).observe($(id), { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style", "hidden"] }); return show; }
const showGoal = flash("goal", "show-goal", 6); flash("meters", "show-meters", 4); let idle_ = 0; setInterval(() => { idle_ = mode === "walk" && me && !me.moving ? idle_ + 1 : 0; if (idle_ > 6) { idle_ = 0; showGoal(); } }, 1000);

async function setup() {
  scene.traverse(o => { if (o.isLight) o.layers.enableAll(); }); air();
  for (const a of [me, ...cast()]) { a.floor = a.root.children.find(o => o.isMesh && o !== a.pick) || null; }
  const list = Object.keys(MOVES), now = ["sitA", "sitB", "hold", "restA", "phone"]; await Promise.all(now.map(k => fetchMove(k).catch(() => {}))); list.filter(k => !now.includes(k)).reduce((p, k) => p.then(() => fetchMove(k)).catch(() => {}), Promise.resolve());
  if (!STORY) for (const [id, s] of [["avi", SPOTS[4]], ["stranger", SPOTS[0]], ["dudu", SPOTS[3]]]) { const a = people[id]; a.root.position.set(s[0], 0, s[1]); a.yaw = a.root.rotation.y = s[2]; sit(a); }
}
return { rest, after, started, sit, SPOTS, begin, end, cut, film, blocked, render, tick, setup, get live() { return live; }, get kind() { return kind; }, get on() { return on; }, got };
})();
