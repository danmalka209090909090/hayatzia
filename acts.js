/* מה שהמנהל מחליט ביציע תוך כדי המשחק: לעודד, להרים את כולם, אבוקות, לזרוק לדשא ולפרוץ למגרש.
   בפריצה השחקן רץ בעצמו, סדרנים ושוטרים רודפים אחריו, ומי שנתפס בוחר אם לברוח או ללכת למעצר.
   לכל דבר יש מחיר, והסיפור (story.js) ממשיך ממנו */
"use strict";
const ACTS = (() => {
  const rec = { key: `${Season.state.year}-${M.round}`, cheer: 0, lift: 0, fire: 0, throws: 0, run: 0, caught: 0 }, pick = list => list[Math.floor(Math.random() * list.length)], rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RUN_LEN = 2.6;
  let stock = TALE.caught ? 0 : TALE.how === "fire" ? 5 : 3, busy = false, hot = false, tired = {}, hero_ = null, clock_ = 0, party = false, offered = [0, 0];
  /* כל מה שקרה נשמר, גם אם סוגרים את הדף באמצע */
  function keep(more) { if (DEMO) return; try { const all = JSON.parse(localStorage.getItem("yatzia.story")) || {}; all[team] = { ...all[team], stand: rec, ...more }; localStorage.setItem("yatzia.story", JSON.stringify(all)); } catch { /* לא נשמר */ } }

  /* ---------- שיחה קצרה ביציע ---------- */
  const talk = document.createElement("div"); talk.id = "talk"; talk.hidden = true; talk.innerHTML = '<div id="line" role="status"></div><div id="answers"></div>'; document.body.append(talk);
  const panel = document.createElement("div"); panel.id = "acts"; panel.hidden = true; document.body.append(panel);
  const hint = document.createElement("div"); hint.id = "breath"; hint.hidden = true; hint.innerHTML = "<b></b><i><u></u></i>"; document.body.append(hint);
  const dark = document.createElement("div"); dark.id = "dark"; dark.innerHTML = "<h2></h2><p></p>"; document.body.append(dark);
  let closing = null;
  function say_(name, text) { const b = document.createElement("b"), s = document.createElement("span"); b.textContent = name; s.textContent = text; $("line").replaceChildren(b, s); $("answers").replaceChildren(); talk.hidden = false; $("song").hidden = true; }
  const hush = () => { talk.hidden = true; $("song").hidden = false; };
  function ask_(name, text, options, seconds) {          // עונים בלחיצה או עם 1 עד 3. מי שלא עונה, נבחרת האחרונה
    closing?.(options.length - 1); say_(name, text); return new Promise(done => {
      let timer = null; const end = i => { if (closing !== end) return; closing = null; clearTimeout(timer); hush(); done(i); }; closing = end; end.n = options.length; if (seconds) timer = setTimeout(() => end(options.length - 1), seconds * 1000);
      $("answers").replaceChildren(...options.map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = `${i + 1}. ${t}`; b.onclick = () => end(i); return b; }));
    });
  }
  addEventListener("keydown", e => { let n = /^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1]; if (!n) return; n = +n || 10; if (closing) { if (n <= closing.n) { e.stopImmediatePropagation(); closing(n - 1); } } else if (n >= 5 && !panel.hidden) panel.children[n - 5]?.click(); }, true);

  /* ---------- הכפתורים ---------- */
  const LIST = [["cheer", () => "לעודד", cheer], ["lift", () => "להרים את כולם", lift], ["boo", () => "לשרוק להם", jeer], ["fire", () => `אבוקות (${stock})`, fire], ["toss", () => "לזרוק לדשא", toss], ["storm", () => (S.over ? "לרדת לחגוג על הדשא" : "לפרוץ למגרש"), storm]];
  let shown = "";
  function draw() {
    const on = !TRY && !paused && $("cover").hidden && !hot && (!S.over || (lead() > 0 && !rec.run)); panel.hidden = !on; if (!on) return;
    const list = LIST.filter(([id]) => !S.over || id === "storm").map(([id, name, f]) => [id, name(), f, busy || (S.over ? view !== "home" : !S.run) || simT < (tired[id] || 0) || (id === "fire" && !stock) || (id === "storm" && rec.run)]), key = JSON.stringify(list); if (key === shown) return; shown = key;
    panel.replaceChildren(...list.map(([id, name, f, off], i) => { const b = document.createElement("button"); b.type = "button"; b.disabled = off; b.dataset.act = id; const k = document.createElement("small"); k.textContent = S.over ? "" : (i + 5) % 10; b.append(name, k); b.onclick = () => { b.blur(); f(); }; return b; }));
  }
  const rest = (id, s) => { tired[id] = simT + s; };

  /* ---------- קול ---------- */
  function cheer() {
    rec.cheer++; keep(); rest("cheer", 26); S.push = simT + 24; calm(); S.noise = 1.2; roar(1.3); thud(1); cut("fans", 6);
    tell(rec.cheer > 5 ? "הקול שלך כבר כמעט נגמר, והם עדיין עונים." : pick(["אתה מרים את המגפון, וכל היציע נכנס איתך.", "מהשורה הראשונה עד האחרונה. כולם שרים.", "גם אלה שישבו, קמו."]), "קול אחד!"); later(24.2, () => { if (S.run) calm(); });
  }
  async function lift() {                                // כולם יורדים, סופרים, וקופצים ביחד
    busy = true; rec.lift++; keep(); rest("lift", 55); cut("fans", 13); mood(0, DOWN, 1); S.quiet = 4.6; S.noise = 0.1; tell("אתה מוריד את היד. כולם יורדים למטה, ושקט."); await rest_(1.9);
    for (const t of ["שלוש", "שתיים", "אחת"]) { if (S.over || MOOD.now[0] !== DOWN) { busy = false; return; } $("shout").textContent = t; thud(0.9); await rest_(0.85); } $("shout").textContent = ""; busy = false; if (S.over || MOOD.now[0] !== DOWN) return;
    mood(0, GOAL, 1); S.noise = 1.4; roar(2.4); thud(1); tell("כל היציע באוויר. הבטון רועד.", "למעלה!!!"); if (HEAT_ && stock) blazeUp(16, 10); later(9, () => { if (MOOD.now[0] === GOAL && S.run) calm(); });
  }
  function jeer() { rest("boo", 30); mood(0, BOO, 1); boo(); later(1.6, boo); S.noise = 1.1; cut("fans", 5); tell(pick(["שריקות מכל היציע. השוער שלהם מסתכל אחורה.", "הם לא שומעים את המאמן שלהם.", "בוז אחד ארוך, מקיר לקיר."]), "בוווז!"); later(7, () => { if (MOOD.now[0] === BOO && S.run) calm(); }); }
  function fire() { if (!stock) return; stock--; rec.fire++; keep(); rest("fire", 34); blazeUp(34, 46); S.push = simT + 14; calm(); roar(1.5); cut("fans", 8); tell(stock ? pick(["כל היציע נדלק. לא רואים את השורה העליונה.", "אדום מקיר לקיר. האצטדיון הסתובב אלינו."]) : "אלה היו האחרונות. שיזכרו אותן.", "אש!"); }

  /* ---------- אנשים על הדשא ---------- */
  const MEN = [], pools = {}; const rows = stands[OURS].rows, FRONT = -LX - 8 - rows[0][1], BOARD = -LX - 4.6;
  /* אותם אנשים מהיציע, עם גוף מלא שרץ. אותם בדים ואותו ציור, בלי זיכרון נוסף */
  function pool(key, from, size) {
    if (pools[key]) return pools[key]; const move = new THREE.InstancedBufferAttribute(new Float32Array(size * 3), 3); move.setUsage(THREE.DynamicDrawUsage);
    const g = { hands: from.hands, layers: from.layers, people: [], move, size, meshes: from.meshes.map(m => { const geo = new THREE.BufferGeometry(); geo.setIndex(m.geometry.index); for (const a in m.geometry.attributes) if (a !== "aMove") geo.setAttribute(a, m.geometry.attributes[a]); geo.setAttribute("aMove", move); const x = new THREE.InstancedMesh(geo, m.material, size); x.frustumCulled = false; x.count = 0; x.userData.crowd = true; x.castShadow = false; scene.add(x); return x; }) };
    flock.push(g); return pools[key] = g;
  }
  function man(kind, x, z, more) {
    const g = kind === "guard" ? pool(kind, GUARD_[0], 14) : kind === "cop" ? pool(kind, GUARD_[1], 14) : pool(kind, kinds[kind], 16); if (g.people.length >= g.size) return null;
    const p = { group: g, kind, x, z, y: 0, vx: 0, vz: 0, yaw: Math.PI / 2, tall: 0.96 + Math.random() * 0.09, wide: 0.96 + Math.random() * 0.1, move: "idle", last: "idle", mix: 0, phase: Math.random(), pace: 1, walked: Math.random() * 9, v: 0, top: 5, path: [], hidden: false, stun: 0, ...more }; g.people.push(p); MEN.push(p); return p;
  }
  function gone_(p) { p.group.people.splice(p.group.people.indexOf(p), 1); MEN.splice(MEN.indexOf(p), 1); if (p.fan) { p.fan.job = null; hideAt.setY(p.fan.no, 0); hideAt.needsUpdate = true; } }
  /* גובה הרגליים: מדרגות היציע, קפיצה מעל המעקה וקפיצה מעל שלטי הפרסום */
  function floor_(x, z) {
    if (x > FRONT + 1.7) return Math.abs(z) > 6 ? Math.max(0, 1 - ((x - BOARD) / 0.95) ** 2) * 1.05 : 0; const d = -LX - 8 - x;
    if (d < rows[0][1]) { const k = clamp((FRONT + 1.7 - x) / 1.7, 0, 1); return rows[0][0] * k + Math.sin(k * Math.PI) * 0.95; } let r = 0; while (r < rows.length - 1 && rows[r + 1][1] < d) r++; const a = rows[r], b = rows[r + 1] || a, k = clamp((d - a[1] - 0.3) / Math.max(0.1, b[1] - a[1] - 0.3), 0, 1); return a[0] + (b[0] - a[0]) * k;
  }
  /* לא עוברים דרך השער והרשת */
  function goalPost(p) { for (const s of [-1, 1]) { const x = p.x * s; if (x > LX - 0.4 && x < LX + 2.6 && Math.abs(p.z) < 4.5) { if (x < LX + 0.3) p.x = s * (LX - 0.4); else p.z = 4.5 * (Math.sign(p.z) || 1); } } }
  function step(p, dt) {
    if (p.stun > 0) { p.stun -= dt; p.v += (0 - p.v) * Math.min(1, dt * 6); } const t = p.path[0]; let want = 0;
    if (t && !(p.stun > 0)) { const dx = t[0] - p.x, dz = t[1] - p.z, d = Math.hypot(dx, dz); if (d < (t[2] || 0.9)) { p.path.shift(); p.done?.(p); } else { want = p.top; let a = Math.atan2(dx, dz) - p.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); p.yaw += a * Math.min(1, dt * 7); } }
    p.v += (want - p.v) * Math.min(1, dt * 4); p.vx = Math.sin(p.yaw) * p.v; p.vz = Math.cos(p.yaw) * p.v; p.x += p.vx * dt; p.z += p.vz * dt; if (p.x > FRONT + 1) goalPost(p); p.y = floor_(p.x, p.z);
    p.speed = p.v < 2.4 ? p.v / 1.35 : p.v / RUN_LEN * 1.0667; act_(p, p.v < 0.4 ? p.still || "idle" : p.v < 2.4 ? "walk" : p.glad ? "runUp" : "run");
  }
  function apart(list) { for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > 0.01 && d < 0.75 && a.x > FRONT + 1 && b.x > FRONT + 1) { const k = (0.75 - d) / d * 0.4; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; } } }
  const posts = () => FANS.filter(p => p.side === 3 && !p.benched), HOLE = [0, LZ + 7];
  function guards(n, top) { const list = posts().filter(p => !p.away).sort(() => Math.random() - 0.5).slice(0, n); return list.map(p => { const g = man("guard", p.x, p.z, { top, post: p }); if (!g) return null; p.away = true; hideAt.setY(p.no, 1); hideAt.needsUpdate = true; return g; }).filter(Boolean); }
  function cops(n, top) { const out = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, p = man("cop", i % 4 < 2 ? -LX - 3 + Math.random() * 2 : rand(-6, 6), i % 4 < 2 ? s * (LZ + 2 + Math.random() * 2) : LZ + 3 + Math.random() * 2, { top, yaw: s > 0 ? Math.PI : 0 }); if (p) out.push(p); } return out; }
  function home_(p) { if (p.post) { p.top = 2.2; p.path = [[p.post.x, p.post.z, 0.5]]; p.done = q => { q.post.away = false; hideAt.setY(q.post.no, 0); hideAt.needsUpdate = true; gone_(q); }; } else { p.top = 2.2; p.path = [[clamp(p.x, -30, 30), LZ + 2], [HOLE[0], HOLE[1], 1.5]]; p.done = q => { if (!q.path.length) gone_(q); }; } }

  /* ---------- עוצרים את המשחק וממשיכים אותו ---------- */
  function halt(far) { S.held = true; S.run = false; stop_(); whistle(); Object.assign(ball, { vx: 0, vy: 0, vz: 0, owner: null, to: null, script: true }); for (const s of [0, 1]) for (const p of active(s)) { p.act = null; p.script = true; p.pace = far ? 4.5 : 2.6; p.face = far ? null : { x: -LX - 10, z: 0 }; p.goal = far ? { x: rand(-9, 9), z: LZ - 1.5 - Math.random() * 3 } : { x: Math.max(p.x, -LX + 18 + Math.random() * 6), z: p.z * 0.9 }; } referee.script = true; referee.pace = 4; referee.goal = far ? { x: 0, z: LZ - 6 } : { x: -LX + 17, z: 6 }; }
  async function resume() { for (const s of [0, 1]) for (const p of active(s)) { p.script = false; p.act = null; p.face = null; } referee.script = false; referee.goal = null; const p = active(1 - OURS_AT)[5]; ball.x = p.x; ball.z = p.z; ball.y = 0.13; ball.script = false; await rest_(1.2); if (S.over) return; whistle(); take(p); p.think = 1.2; PLAYING.live = true; S.held = false; S.run = true; calm(); }

  /* ---------- זורקים אבוקות לדשא ---------- */
  async function toss() {
    if (rec.throws >= 3) return void ask_("ששון", "לא. עוד אחת כזאת, והשופט מפוצץ את המשחק. לא ככה מפסידים.", ["צודק. שרים."], 6);
    if (!stock) return void ask_("ששון", TALE.caught ? "עם מה? הכול נשאר אצל השוטרים בשער." : "נגמר. אין לי יותר אפילו אחת.", ["אז בקול."], 5);
    busy = true; const n = await ask_("ששון", rec.throws ? "שוב? הם כבר מצלמים אותנו. הקנס רק גדל." : "אתה יודע שזה עולה לנו, כן? קנס, והשופט עוצר הכול.", ["זורקים. עכשיו.", "לא. שיישאר ביד."], 9); if (n || S.over) { busy = false; return; }
    await when(() => S.run || S.over); if (S.over) { busy = false; return; } stock--; rec.throws++; keep(); rest("toss", 40); rest("fire", 12); $("bar").hidden = true; view = "auto"; cut("throw", 9);
    const own = FANS.filter(p => p.side === 0 && !p.job && p.seat.row > 0 && p.seat.row < 8 && Math.abs(p.z) < 24 && !inSight(p.x, p.z, 2)).sort(() => Math.random() - 0.5).slice(0, 7 + rec.throws), down = [];
    own.forEach((p, i) => later(0.2 + i * 0.32, () => {
      p.job = "flare"; if (!nearNow.has(p)) { hideAt.setY(p.no, 2); hideAt.needsUpdate = true; } const from = new THREE.Vector3(p.x, p.floor + 2.02, p.z), to = [rand(-LX + 1, -LX + 11), clamp(p.z * 0.6 + rand(-7, 7), -17, 17)], fly = 1.25 + Math.random() * 0.35; let t = -0.9;
      const f = burn(out => { t += f.tick || 0; f.tick = 0; const k = clamp(t / fly, 0, 1), y = from.y + (0.05 - from.y) * k + Math.sin(k * Math.PI) * (3.2 + fly); out.set(from.x + (to[0] - from.x) * k, y, from.z + (to[1] - from.z) * k); if (t > 0 && k < 1) f.stick.rotation.x += 0.35; if (k >= 1 && !f.down) { f.down = true; f.stick.rotation.set(0, Math.random() * 6, Math.PI / 2); f.pool.visible = true; thump(0.4); } }, 26); f.wide = 2; f.pool.visible = false; f.toss = to; down.push(f); if (i % 3 === 0) hiss(5);
      later(1.5, () => { p.job = null; if (!nearNow.has(p)) { hideAt.setY(p.no, 0); hideAt.needsUpdate = true; } });
    }));
    await rest_(1.8); halt(rec.throws > 1); roar(1.6); tell("אבוקות על הדשא. השופט עוצר את המשחק.", "המשחק נעצר"); mood(2, BOO, 0.5); await rest_(4);
    const team_ = guards(4, 5.2); let left = down.slice(); const next = g => { left = left.filter(f => f.left > 1.2); const f = left.sort((a, b) => Math.hypot(a.toss[0] - g.x, a.toss[1] - g.z) - Math.hypot(b.toss[0] - g.x, b.toss[1] - g.z))[0]; if (!f) return home_(g); left.splice(left.indexOf(f), 1); g.top = 5.2; g.path = [[f.toss[0], f.toss[1], 0.8]]; g.done = () => { g.stun = 0.9; g.path = []; later(0.8, () => { f.left = Math.min(f.left, 0.4); drip(0.8); next(g); }); }; }; team_.forEach(next);
    say_("הכרוז", rec.throws > 2 ? "אזהרה אחרונה! אבוקה נוספת, והמשחק יופסק סופית." : "קהל נכבד, חל איסור להשליך חפצים לכר הדשא. המשחק יחודש כשהמגרש יתפנה."); cut("throw", 9); await rest_(rec.throws > 2 ? 9 : 6); hush(); await when(() => down.every(f => f.left < 1), 22); for (const f of down) f.left = Math.min(f.left, 0.4);
    mood(2, WATCH, 0.15); $("bar").hidden = S.over; if (!S.over) { tell(`המגרש נקי. ממשיכים. ${rec.throws > 1 ? "המשקיף רושם הכול." : "מישהו כבר כותב את הקנס."}`); await resume(); } busy = false;
  }

  /* ---------- פורצים למגרש ---------- */
  let padded = false; const steer = { l: 0, r: 0, up: 0, drag: null, idle: 9 }, WAY = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowUp: "up", KeyW: "up", Space: "up" };
  addEventListener("keydown", e => { const k = WAY[e.code]; if (!k || !hot || closing) return; steer[k] = 1; steer.idle = 0; e.preventDefault(); }); addEventListener("keyup", e => { const k = WAY[e.code]; if (k) steer[k] = 0; }); addEventListener("blur", () => { steer.l = steer.r = steer.up = 0; });
  stage.addEventListener("pointerdown", e => { if (hot) { steer.drag = [e.clientX, 0, e.clientY, 0]; steer.idle = 0; } }); addEventListener("pointermove", e => { if (steer.drag) { steer.drag[1] = clamp((e.clientX - steer.drag[0]) / 90, -1, 1); steer.drag[3] = steer.drag[2] - e.clientY > 40 ? 1 : 0; } }); for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => { steer.drag = null; });
  async function storm() {
    party = S.over; busy = true;
    const n = await ask_("ששון", party ? "כולם כבר על הגדר. יורדים אליהם?" : "אתה מבין מה זה? שוטרים, קנס, ואולי לילה בתא. אם אתה קופץ, מאה איש קופצים אחריך.", [party ? "יורדים. כולם!" : "קופצים. כולם אחריי!", party ? "לא. חוגגים מפה." : "לא. נשארים ביציע."], 14); if (n) { busy = false; if (!party) tell("ששון נושם. 'טוב. אז בקול.'"); return; }
    await when(() => S.run || S.over); if (S.over && !party) { busy = false; return; } rec.run = 1; rec.party = party; keep(); if (!party) halt(true); hot = true; clock_ = 0; panel.hidden = $("bar").hidden = true; view = "auto"; cut("run", 999); S.push = simT + 60; mood(0, GOAL, 1); roar(2.6); S.noise = 1.4; mood(2, party ? CLAP : BOO, 0.6); mood(1, BOO, 1); tell(party ? "כל השורה הראשונה על הדשא!" : "השער נפתח, וכולם אחריך!", "לדשא!!!");
    /* מאה איש יורדים מהשורות הראשונות */
    const list = FANS.filter(p => p.side === 0 && !p.job && p.seat.row < 6 && Math.abs(p.z) > 6.5 && Math.abs(p.z) < 27).sort((a, b) => a.seat.row - b.seat.row + Math.random() * 3 - 1.5).slice(0, 96); let i = 0;
    for (const p of list) { const at = 0.2 + (i++ / list.length) * 6 + Math.random(); later(at, () => { if (!hot || p.job) return; const r = man(p.kind, p.x, p.z, { fan: p, top: 4.6 + Math.random() * 1.8, glad: Math.random() < 0.45, still: "upStand", yaw: Math.PI / 2, y: p.floor }); if (!r) return; p.job = "away"; nearNow.delete(p); hideAt.setY(p.no, 1); hideAt.needsUpdate = true; r.gate = p.z + rand(-1.5, 1.5); r.path = [[FRONT + 1.6, p.z, 0.6], [-LX + rand(1, 6), r.gate], ...roam()]; r.done = q => { if (!q.path.length && !q.back && !q.held) q.path = [party && Math.random() < 0.6 ? [clamp(TEAM_[OURS_AT][4].x + rand(-5, 5), -LX + 1, 10), rand(-9, 9), 1.5] : roam()[0]]; }; }); }
    /* אתה */
    hero_ = { x: HERO_AT.x, z: HERO_AT.z, y: HERO_AT.y, yaw: Math.PI / 2, v: 0, air: 1, free: 0, hits: 0, home: false }; steer.idle = 9; me.running = true; hint.hidden = false; hint.firstChild.textContent = DEVICE.touch ? "הג'ויסטיק מכוון, ולמעלה זה ספרינט. חוזרים ליציע לפני שתופסים אותך" : "ימינה ושמאלה: פונים · למעלה: ספרינט · חוזרים ליציע לפני שתופסים אותך";
    later(1.2, () => guards(party ? 4 : 8, party ? 4.4 : 5.2)); later(party ? 14 : 7, () => { if (hot) cops(party ? 3 : 7, party ? 4.9 : 5.9); }); if (!party) later(20, () => { if (hot) { cops(6, 6.3); tell("עוד שוטרים נכנסים מהמנהרה. זמן לחזור!"); } });
  }
  const roam = () => Array.from({ length: 2 }, () => [rand(-LX + 6, 8), rand(-24, 24), 1.5]);
  const loose = () => MEN.filter(p => p.fan && !p.held && !p.back && p.x > -LX - 3);
  function chase(dt) {
    const hunters = MEN.filter(p => !p.fan && !p.lead && hot), h = hero_, wild = h && !h.busy && !h.home, near_ = hunters.slice().sort((a, b) => Math.hypot(a.x - (h?.x || 0), a.z - (h?.z || 0)) - Math.hypot(b.x - (h?.x || 0), b.z - (h?.z || 0))), many = party ? (clock_ < 14 ? 0 : 1) : clock_ < 5 ? 1 : clock_ < 13 ? 2 : clock_ < 24 ? 4 : 6, taken = new Set();
    near_.forEach((c, i) => {
      if (wild && i < many) { const d = Math.hypot(h.x - c.x, h.z - c.z), t = Math.min(1.1, d / 8); c.path = [[h.x + Math.sin(h.yaw) * h.v * t, h.z + Math.cos(h.yaw) * h.v * t, 0.1]]; c.done = null; if (d < 1.05 && !(c.stun > 0) && !h.free) grab(c); return; }
      let best = null, top = 1e9; for (const r of loose()) { if (taken.has(r)) continue; const d = Math.hypot(r.x - c.x, r.z - c.z); if (d < top) { top = d; best = r; } } if (!best || (party && i % 2)) { if (!c.path.length) c.path = [[rand(-LX + 5, -10), rand(-20, 20), 1.5]]; return; } taken.add(best); c.path = [[best.x + best.vx * 0.5, best.z + best.vz * 0.5, 0.1]]; c.done = null;
      if (top < 0.95 && !(c.stun > 0)) { if (Math.random() < (party ? 0.2 : 0.42)) { best.held = true; best.glad = false; best.top = c.top = 2.3; best.path = [[clamp(best.x, -30, 30), LZ + 2], [...HOLE, 1.5]]; best.done = q => { if (!q.path.length) { rec.caught++; keep(); gone_(q); } }; c.lead = best; c.done = null; } else { c.stun = 1.6; best.top = 6.6; best.path = roam(); } }
    });
    for (const c of MEN.slice()) if (c.lead) { const q = c.lead; if (!MEN.includes(q)) { c.lead = null; c.top = 5.4; if (!hot) home_(c); continue; } c.path = [[q.x - Math.cos(q.yaw) * 0.55, q.z + Math.sin(q.yaw) * 0.55, 0.2]]; c.top = Math.hypot(q.x - c.x, q.z - c.z) > 1.2 ? 3.4 : 2.35; }
  }
  /* הריצה של השחקן: רץ לבד קדימה, והחיצים או האצבע מכוונים. מי שלא נוגע, רץ לעיגול האמצע וחוזר */
  function dash(dt) {
    if (PAD.on) { steer.l = Math.max(0, -PAD.s); steer.r = Math.max(0, PAD.s); steer.up = PAD.f > 0 ? 1 : 0; padded = true; } else if (padded) { steer.l = steer.r = steer.up = 0; padded = false; }
    const h = hero_; if (!h || h.home) return; h.free = Math.max(0, h.free - dt); let turn = 0, fast = 0;
    if (h.busy) h.v += (0 - h.v) * Math.min(1, dt * 8);
    else {
      steer.idle += dt; if (steer.l || steer.r || steer.up || steer.drag) steer.idle = 0; turn = steer.drag ? -steer.drag[1] : steer.l - steer.r; fast = steer.up || steer.drag?.[3] || 0;
      if (clock_ < 1.1) { turn = 0; h.yaw = Math.PI / 2; }                                       // יורד מהבמה
      else if (h.x < -LX + 0.5 && Math.abs(h.z) < 7 && clock_ < 5) { const a = -h.yaw + Math.atan2(0.9, 5.4); turn = steer.idle < 0.1 && turn ? turn : clamp(a * 3, -1, 1); }   // עוקף את השער
      else if (steer.idle > 1.6) { const [tx, tz] = clock_ < 11 ? [-6, 0] : [-LX - 5.4, 5.3], ax = clock_ >= 11 && h.x > -LX + 4 ? [-LX + 2, 7.5] : [tx, tz]; let a = Math.atan2(ax[0] - h.x, ax[1] - h.z) - h.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); turn = clamp(a * 2.5, -1, 1); fast = clock_ > 11 && h.air > 0.3 ? 1 : 0; }
      if (fast && h.air > 0) h.air = Math.max(0, h.air - dt * 0.2); else { fast = 0; h.air = Math.min(1, h.air + dt * 0.09); }
      h.yaw += turn * 2.5 * dt; h.v += ((fast ? 7.5 : 5.7) - h.v) * Math.min(1, dt * 4);
    }
    h.x += Math.sin(h.yaw) * h.v * dt; h.z += Math.cos(h.yaw) * h.v * dt; goalPost(h); h.z = clamp(h.z, -LZ - 3.2, LZ + 3.2); h.x = Math.min(LX + 3, h.x); if (h.x < -LX - 5.6 && clock_ > 1.5) h.x = -LX - 5.6; h.y = h.x < -LX - 5.2 && clock_ < 1.2 ? 0.95 * clamp((-LX - 4.9 - h.x) / 1.2, 0, 1) : floor_(h.x, h.z);
    me.root.position.x = h.x; me.root.position.z = h.z; HERO_AT.y = h.y; me.yaw = me.root.rotation.y = h.yaw; me.moving = h.v > 0.4; me.running = h.v > 2.4; me.speed = Math.max(0.6, h.v); hint.lastChild.firstChild.style.width = h.air * 100 + "%";
    if (!h.busy && clock_ > 6 && h.x < -LX - 4) safe();
  }
  async function grab(c) {                                // יד על הכתף
    const h = hero_; h.busy = true; h.hits++; whistle(); thud(0.8); c.stun = 99; const cop = c.kind === "cop", around = MEN.filter(p => !p.fan && Math.hypot(p.x - h.x, p.z - h.z) < 7).length, tough = clamp(0.68 - around * 0.07 - h.hits * 0.12, 0.12, 0.7);
    const i = await ask_(cop ? "שוטר" : "סדרן", h.hits > 1 ? "אתה שוב? די, זה נגמר. בוא." : cop ? "עצור! ידיים איפה שאני רואה." : "תפסתי אותך. אל תעשה שטויות, בוא איתי.", [`להשתחרר ולברוח (${tough > 0.5 ? "יש סיכוי" : tough > 0.3 ? "מסוכן" : "מסוכן מאוד"})`, "ללכת איתו בשקט"], 12);
    if (!i && Math.random() < tough) { h.broke = true; h.free = 2.6; h.air = Math.max(h.air, 0.75); h.busy = false; steer.idle = 0; for (const p of MEN) if (!p.fan && Math.hypot(p.x - h.x, p.z - h.z) < 5) p.stun = 2.2; roar(1.8); tell("השתחררת! רוץ ליציע, אל תסתכל אחורה!", "רוץ!"); return; }
    if (i && party) { tell("הוא מחייך. 'יאללה, חזרה ליציע, אלוף.'"); return safe(); }
    if (!i) { tell("ניסית. הם שלושה, ואתה אחד.", "תפסו אותך"); await rest_(1.6); } jail(!i ? "fight" : "quiet");
  }
  /* חזרת ליציע. אם השתחררת משוטר, הם באים לחפש אותך בין האנשים */
  async function safe() {
    const h = hero_; h.home = true; me.moving = me.running = false; hint.hidden = true; add_home(); cut("fans", 5); roar(2); tell("קפצת חזרה. עשר ידיים מושכות אותך פנימה.", "ביחד!"); recall(); await rest_(4.5);
    if (h.broke || (!party && clock_ > 26)) {
      const i = await ask_("ששון", "הם נכנסים ליציע. מחפשים אותך, שורה אחרי שורה. מה עושים?", ["מחליף חולצה עם דודו ונעלם בקהל", "יוצא מהשער האחורי, עכשיו", "עומד מולם. שלא ייקחו מישהו אחר"], 14), luck = Math.random();
      if (i === 0) { if (luck < 0.62) { rec.hunted = h.broke; tell("שוטר עמד מטר ממך. הסתכל, והמשיך הלאה."); } else { tell("הצעיף. הוא זיהה את הצעיף.", "תפסו אותך"); await rest_(2); return jail("hide"); } }
      if (i === 1) { rec.hunted = true; rec.left = true; keep(); await over_("יצאת בזמן", "רצת שלושה רחובות עם הלב בגרון. את המשחק שמעת מרדיו של נהג מונית. אבל המצלמות ראו אותך."); return leave_("bar.html"); }
      if (i === 2) return jail("stood");
    } else tell(party ? "עשב בנעליים, וחיוך שלא יורד." : "אף אחד לא זיהה אותך. הפעם.");
    keep(); await finish_();
  }
  function add_home() { HERO_AT.x = HOME_X; HERO_AT.z = HOME_Z; HERO_AT.y = 0.95; me.root.position.set(HOME_X, 0.95, HOME_Z); me.yaw = me.root.rotation.y = -Math.PI / 2; me.speed = 1; }
  const HOME_X = HERO_AT.x, HOME_Z = HERO_AT.z;
  function recall() { for (const p of MEN) if (p.fan && !p.held && !p.back) { p.back = true; p.glad = false; p.top = 5 + Math.random() * 1.4; p.path = [[-LX + 1.5, p.gate, 1.6], [FRONT + 1.6, p.fan.z, 0.8], [p.fan.x, p.fan.z, 0.5]]; p.done = q => { if (!q.path.length) gone_(q); }; } }
  async function finish_() {
    await when(() => !MEN.some(p => p.fan && (!p.held || p.z < LZ)), 26); hot = false; for (const p of MEN.slice()) { if (p.fan && !p.held) gone_(p); else if (!p.fan && !p.lead) home_(p); } shot = null; busy = false; mood(2, WATCH, 0.15); shown = "";
    if (party) { view = "home"; $("bar").hidden = false; buttons(); return; }
    tell(rec.caught ? `${rec.caught} מהחבר'ה נעצרו. השחקנים חוזרים לדשא.` : "אף אחד לא נעצר. השחקנים חוזרים לדשא."); cut("pitch", 6); await rest_(5); $("bar").hidden = false; if (!S.over) await resume();
  }
  const over_ = async (title, text) => { closing?.(0); dark.querySelector("h2").textContent = title; dark.querySelector("p").textContent = text; dark.classList.add("on"); await new Promise(r => setTimeout(r, 5200)); };
  function leave_(url) { if (!S.over) end(true); hot = false; location.href = DEMO ? location.href : url; }
  async function jail(how) {
    const h = hero_; h.busy = true; hint.hidden = true; rec.jail = how; rec.hunted = false; keep({ site: "cell", jail: { how, key: rec.key, broke: !!h.broke, party, minute: Math.floor(S.t) } }); recall(); whistle();
    await over_("עצור", how === "fight" ? "אזיקים, מנהרה, ניידת. מאחוריך היציע שר את השם שלך." : how === "stood" ? "ירדת אליהם לבד. כל היציע קם ומחא כפיים." : "הולכים אותך דרך המנהרה. מאחוריך היציע שר את השם שלך."); leave_("bar.html");
  }

  /* ---------- כל תמונה ---------- */
  function live(dt) {
    draw(); if (hot) clock_ += dt; for (const f of FLARES) if (f.toss) f.tick = dt; if (hero_ && hot) dash(dt); if (MEN.length) { chase(dt); apart(MEN); for (const p of MEN.slice()) step(p, dt); }
    /* פעם או פעמיים במשחק ששון שואל, במקום שתחפש כפתור */
    if (S.run && !busy && !closing && !TRY) { const k = S.half === 2 ? 1 : 0; if (!offered[k] && S.t > (k ? 66 : 24) + offset[k]) { offered[k] = 1; offer(); } }
  }
  const offset = [Math.random() * 12, Math.random() * 12];
  async function offer() {
    const d = lead(), late = S.half === 2, i = await ask_("ששון", d < 0 ? pick(["הם שומעים אותנו נגמרים. מה עושים?", "אנחנו מפסידים, ואנשים מתחילים לשבת. תגיד לי מה."]) : d > 0 ? pick(["הם על הקרשים. ממשיכים ללחוץ?", "תראה אותם. עוד דחיפה אחת מאיתנו."]) : late ? "זה הזמן. מי שישיר עכשיו חזק יותר, ינצח. מה עושים?" : pick(["היציע חצי ישן. מעירים אותם?", "תן לי משהו, מנהל. אני רוצה לשמוע את הגג."]), ["מורידים את כולם, ואז קופצים", stock ? "אבוקות. עכשיו" : "שרים, הכי חזק שיש", "לא נוגעים. שישירו לבד"], 13);
    if (!S.run || busy) return; if (i === 0) lift(); else if (i === 1) (stock ? fire : cheer)();
  }
  function angle(from, to) { const h = hero_ || HERO_AT; if (h.busy) { const a = h.yaw + 0.75; from.set(h.x + Math.sin(a) * 3.1, 1.75, h.z + Math.cos(a) * 3.1); to.set(h.x - Math.sin(h.yaw) * 0.4, 1.35, h.z - Math.cos(h.yaw) * 0.4); return 46; } const s = Math.sin(h.yaw ?? 1.57), c = Math.cos(h.yaw ?? 1.57); from.set(h.x - s * 5.4 , (h.y || 0) * 0.5 + 2.9, h.z - c * 5.4); to.set(h.x + s * 5, 1.1, h.z + c * 5); return 58; }
  return { live, angle, rec, get hot() { return hot; }, get men() { return MEN; }, get hero() { return hero_; }, get asking() { return !!closing; }, answer: i => closing?.(i), run: { cheer, lift, jeer, fire, toss, storm } };
})();
