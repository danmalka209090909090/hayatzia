/* האנשים בסיפור, איך הם זזים ומדברים, והשיחות. משותף לכל המקומות במשחק */
"use strict";
document.documentElement.style.setProperty("--team", main);
document.documentElement.style.setProperty("--glow", "#ffcf5a");
const wait = ms => new Promise(done => setTimeout(done, ms));
const NAME = hero?.name?.trim().split(/\s+/)[0] || "אחי", ORG = look.print.trim() || "הארגון";

/* ---------- אנשים ---------- */
class Actor {
  constructor(id, name, person, x, z, yaw) {
    Object.assign(this, { id, name, person, yaw, home: [x, z, yaw], path: [], speed: 1.35, talking: 0, act: "", blink: Math.random() * 4, nod: Math.random() * 9, watch: true, face: null });
    this.root = new THREE.Group(); this.root.add(person.model); this.root.position.set(x, 0, z); this.root.rotation.y = yaw;
    scene.add(this.root); person.model.visible = true; under(0, 0, 0.72, 0.6, this.root, 0.008);
    const bone = n => person.model.getObjectByName("Bip01_" + n);
    this.head = bone("Head"); this.jaw = bone("MJaw"); this.shut = this.jaw?.quaternion.clone(); this.lids = [bone("LEyeBlinkTop"), bone("REyeBlinkTop")]; this.nose = bone("MNose");
    this.pick = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.85, 8), new THREE.MeshBasicMaterial()); this.pick.position.y = 0.92; this.pick.visible = false; this.pick.userData.actor = this; this.root.add(this.pick);
    this.turn = 0;
    this.play("idle"); person.acts.idle.time = Math.random() * 11; person.acts.idle.timeScale = 0.85 + Math.random() * 0.3;
  }
  get x() { return this.root.position.x; } get z() { return this.root.position.z; }
  play(name) {
    if (this.act === name) return;
    const { acts } = this.person;
    const life = typeof Life !== "undefined", t = life ? 0.45 : 0.25; acts[this.act]?.fadeOut(t); acts[name].reset().fadeIn(t).play(); if (life) Life.started(this, name); this.act = name;
  }
  goTo(x, z, yaw) { this.path = route(this.x, this.z, x, z, this); this.end = yaw; return new Promise(done => { this.arrived = done; }); }
  lookAt(x, z) { this.end = undefined; this.yaw = Math.atan2(x - this.x, z - this.z); }
  update(dt) {
    if (this.path.length) {
      const [tx, tz] = this.path[0], dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz), step = this.speed * dt;
      if (d <= step) { this.root.position.set(tx, 0, tz); this.path.shift(); if (!this.path.length) { if (this.end !== undefined) this.yaw = this.end; this.arrived?.(); this.arrived = null; } }
      else { this.root.position.x += dx / d * step; this.root.position.z += dz / d * step; this.yaw = Math.atan2(dx, dz); }
      this.moving = true;
    } else if (this !== me && !this.led) this.moving = false;   // led: צועד עם הקהל
    if (this.act !== "cheer" || this.moving) this.play(this.moving ? (this.running && this.person.acts.run ? "run" : "walk") : typeof Life !== "undefined" ? Life.rest(this) : "idle"); if (this.act === "run") this.person.acts.run.timeScale = this.speed / 3.4;
    if (this.act === "walk") this.person.acts.walk.timeScale = this.speed / 1.35;
    let turn = this.yaw - this.root.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    this.root.rotation.y += turn * Math.min(1, dt * 9);
    this.person.mixer.update(dt);
    if (typeof Life !== "undefined") Life.after(this, dt);
    this.life(dt);
  }
  life(dt) {                                             // מבט, דיבור ומצמוץ, מעל התנועה עצמה
    const target = this.face || (this.pal && this.act !== "phone" && Math.hypot(me.x - this.x, me.z - this.z) > 1.5 ? this.pal : null) || (this !== me && this.watch && Math.hypot(me.x - this.x, me.z - this.z) < 3 ? me : null);
    let want = 0;
    if (target && this.act !== "cheer") { want = Math.atan2(target.x - this.x, target.z - this.z) - this.root.rotation.y; want = Math.atan2(Math.sin(want), Math.cos(want)); if (Math.abs(want) > 1.9) want = 0; want = Math.max(-0.95, Math.min(0.95, want)); }
    this.turn += (want - this.turn) * Math.min(1, dt * 4);
    this.nod += dt;
    const parent = this.head.parent.getWorldQuaternion(Q1), nod = this.talking ? Math.sin(this.nod * 5.1) * 0.035 + Math.sin(this.nod * 2.3) * 0.03 : 0;
    Q2.setFromAxisAngle(UP, this.turn * 0.85);
    if (nod) Q2.multiply(Q3.setFromAxisAngle(SIDE.set(Math.cos(this.root.rotation.y), 0, -Math.sin(this.root.rotation.y)), nod));
    this.head.quaternion.premultiply(parent).premultiply(Q2).premultiply(parent.invert());
    if (this.arm) pose(this.arms || (this.arms = armBones(this.person.model)), this.arm, (this.beat || 0) % 2, this.root.rotation.y);
    if (this.jaw) { const loud = !this.talking && (this.arm || this.act === "cheer" || this.led) && typeof Sing !== "undefined" ? Sing.mouth() : 0; this.jaw.quaternion.copy(this.shut); if (this.person.masked) { /* מתחת לבד לא רואים */ } else if (this.talking) this.jaw.rotateZ(JAW * (VOICE.mouth() ?? Math.max(0, Math.sin(this.nod * 13) * 0.6 + Math.sin(this.nod * 7.7) * 0.5))); else if (loud) this.jaw.rotateZ(WIDE * loud); else if (this.gab && this.pal) this.jaw.rotateZ(JAW * Math.max(0, Math.sin(this.nod * 13) * 0.6 + Math.sin(this.nod * 7.7) * 0.5)); }
    if (this.shape) { this.nose?.scale.setScalar(this.shape.nose); this.jaw?.scale.set(this.shape.jaw, 1, this.shape.jaw); this.head.scale.setScalar(this.shape.head); }
  }
}
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3(), JAW = 0.09, WIDE = 0.27;

/* כולם בנויים מהדמויות המציאותיות, אבל אף אחד לא מקבל את הדמות שהשחקן בחר */
const others = CHARACTERS.map((c, i) => i).filter(i => i !== look.character);
const pickBase = (...wish) => wish.find(i => others.includes(i));
const plainLook = { pants: "#1d2a4a", shoes: "#151515", skin: "טבעי", hairColor: "טבעי", height: "רגיל", build: "רגיל", glasses: "בלי", scarf: "בלי", cap: "בלי", mask: "בלי", design: "הקלאסית" };
const light = second === "#151515" ? "#6b6e76" : second;
const CAST = {
  sasson: { name: "ששון \"הדוב\"", at: [0.2, -2.05, 0], base: pickBase(2, 5), look: { build: "רחב", height: "גבוה", design: "הקלאסית", pants: "#151515", shoes: "#6b6e76", scarf: main, hairColor: "אפור" }, shape: { nose: 1.12, jaw: 1.08, head: 1.04 } },
  nir: { name: "ניר", at: [-3.0, 3.05, 2.6], base: pickBase(0, 4), look: { build: "רזה", design: "חצי חצי", shoes: light, hairColor: "ג'ינג'י" }, shape: { nose: 0.95, jaw: 0.95, head: 0.99 } },
  avi: { name: "אבי", at: [-4.9, 0.35, 0.9], base: pickBase(5, 1), look: { build: "רחב", hairColor: "אפור", design: "הקבוצתית", glasses: "ראייה", height: "נמוך" }, shape: { nose: 1.2, jaw: 1.05, head: 1.01 } },
  omer: { name: "עומר", at: [4.3, 0.95, -2.2], base: pickBase(6, 1), look: { design: "הסוואה" }, shape: { nose: 1, jaw: 0.96, head: 1 } },
  stranger: { name: "הזר", at: [-3.35, -2.1, 2.5], base: pickBase(7, 1), look: { plain: true, glasses: "שמש", pants: "#6b6e76" }, shape: { nose: 1.08, jaw: 1, head: 1 } },
  moti: { name: "מוטי הברמן", at: [1.9, -3.95, 0], base: pickBase(3, 1), look: { plain: true, skin: "שזוף", hairColor: "שחור", build: "רחב" }, shape: { nose: 1.16, jaw: 1.1, head: 1.02 } },
  dudu: { name: "דודו", at: [3.0, 3.0, 2.9], base: pickBase(4, 1), look: { hairColor: "שחור", skin: "שזוף", design: "פס חזה", height: "נמוך" }, shape: { nose: 0.96, jaw: 0.94, head: 0.98 } },
  roi: { name: "רועי", at: [3.75, 2.35, -1.5], base: pickBase(1, 0), look: { skin: "שזוף", hairColor: "שחור", design: "אלכסון", glasses: "ראייה", height: "גבוה", pants: "#151515" }, shape: { nose: 1.1, jaw: 1.03, head: 1 } }
};
for (const c of Object.values(CAST)) {                   // אף אחד לא לובש בדיוק מה שהשחקן לובש
  if (!c.look.plain && c.look.design === look.design) c.look.design = look.design === "שרוולים" ? "הקלאסית" : "שרוולים";
  if (c.look.mask && c.look.mask === look.mask) c.look.mask = look.mask === "שחורה" ? "בצבעי הקבוצה" : "שחורה";
}
let me = null; const people = {};
const cast = () => Object.values(people);

/* ---------- שיחה ---------- */
let advance = null, speaking = null;
async function say(who, text) {
  $("talk").hidden = false; $("answers").replaceChildren();
  if (typeof Life !== "undefined") return subtitle(who, text);
  const line = $("line"), b = document.createElement("b"), span = document.createElement("span"), more = document.createElement("small");
  b.textContent = who.name; more.textContent = DEVICE.touch ? "לחיצה להמשך" : "לחיצה או רווח להמשך"; line.replaceChildren(b, span);
  if (speaking) speaking.talking = 0;
  speaking = who; who.talking = 1; let step = 24; const voice = VOICE.say(who, text); if (!voice) babble(who); else voice.length.then(s => { if (s) step = Math.max(12, Math.min(95, s * 820 / text.length)); else babble(who); });   // הכתב רץ יחד עם הקול
  let skip = false; advance = () => { skip = true; };
  for (let i = 1; i <= text.length && !skip; i++) { span.textContent = text.slice(0, i); await wait(step); }
  span.textContent = text; if (voice) voice.over.then(() => { if (speaking === who && span.isConnected) who.talking = 0; }); else who.talking = 0; line.append(more);
  await new Promise(done => { advance = done; }); advance = null; who.talking = 0; VOICE.stop();
}
/* בבר: כתובית שלמה, בלי ללחוץ. ממשיך לבד כשגמרו לדבר, ולחיצה מקצרת */
async function subtitle(who, text) {
  const b = document.createElement("b"), span = document.createElement("span"); b.textContent = who.name; span.textContent = text; $("line").replaceChildren(b, span);
  if (speaking) speaking.talking = 0; speaking = who; who.talking = 1; Life.cut(who); const read = Math.max(1700, text.length * 72), voice = VOICE.say(who, text); let over = null;
  const skip = new Promise(done => { advance = done; }), mumble = () => { babble(who); return wait(read); };
  if (voice) over = Promise.race([voice.length.then(s => (s ? Promise.race([voice.over, wait(s * 1000 + 900)]).then(() => wait(280)) : mumble()))]); else over = mumble();
  await Promise.race([over, skip]); advance = null; who.talking = 0; VOICE.stop();
}
/* hot: רגע חם. יש כמה שניות לענות, ומי ששותק בחר את התשובה שמספרה hot */
function ask(options, now = false, hot = null) {                                  // שתי תשובות לכל היותר, במילים של השחקן
  if (me) VOICE.warm({ id: "me" }, options);
  if (typeof Life !== "undefined" && speaking && speaking !== me) Life.cut(speaking, true);
  return new Promise(done => {
    let late = 0; if (hot !== null) { const bar = document.createElement("i"), t0 = 9000; bar.id = "hurry"; bar.style.animationDuration = t0 + "ms"; $("line").append(bar); late = setTimeout(() => { bar.remove(); $("answers").replaceChildren(); const s = $("line"); s.replaceChildren(Object.assign(document.createElement("span"), { textContent: "(שתקת)" })); if (typeof Life !== "undefined" && me) Life.cut(me); wait(1300).then(() => done(hot)); }, t0); }
    $("answers").replaceChildren(...options.map((text, i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = text;
      b.onclick = async () => { clearTimeout(late); $("hurry")?.remove(); $("answers").replaceChildren(); const voice = VOICE.say({ id: "me" }, text); if (voice && !now) await mine(text, voice); done(i); }; return b;
    }));
  });
}
async function mine(text, voice) {                       // שומעים גם אותך. לחיצה מדלגת
  const b = document.createElement("b"), span = document.createElement("span"); b.textContent = hero?.name || "אתה"; span.textContent = text.replace(/\s*\([^)]*\)/g, ""); $("line").replaceChildren(b, span); if (speaking) speaking.talking = 0; if (me) me.talking = 1; if (typeof Life !== "undefined" && me) Life.cut(me);
  await Promise.race([voice.over, wait(9000), new Promise(done => { advance = done; })]); advance = null; if (me) me.talking = 0; VOICE.stop();
}
/* ---------- שמות מעל הראש ---------- */
const tags = new Map(), at = new THREE.Vector3();
function label(thing, text, height, target) {
  let t = tags.get(thing); if (!t) { t = document.createElement("div"); t.className = "tag"; $("tags").append(t); tags.set(thing, t); }
  at.set(thing.x, height, thing.z).project(camera);
  const show = at.z < 1 && Math.abs(at.x) < 1.05 && Math.abs(at.y) < 1.1 && (mode === "walk" || mode === "choose") && (target || Math.hypot(thing.x - me.x, thing.z - me.z) < 3.2);
  t.hidden = !show; if (!show) return;
  t.textContent = text; t.classList.toggle("goal", !!target);
  t.style.transform = `translate(${(at.x + 1) / 2 * innerWidth}px, ${(1 - at.y) / 2 * innerHeight}px) translate(-50%, -100%)`;
}

