/* המופע ביציע: הבד הענק או השלטים שהשחקן צייר, המשפט על המעקה, והאבוקות במקומות שהוא בחר.
   נבנה מעל stands.js ו־flares.js */
"use strict";
const SHOW = (() => {
  const plan = TRY ? TIFO.read() : TALE.show && !TALE.hate ? TIFO.read(true) : null; if (!plan) return null;
  let rect = null, sheet = null, tiles_ = null, words_ = null, up = 0, goal_ = 0, speed = 0.2, time = 0, holders = [], used = false; const NO = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, "YXZ"), X4 = new THREE.Matrix4(), S3 = new THREE.Vector3();
  /* עקומה שעוברת מעל הראשים, משורה לשורה, לפי האורך האמיתי שלה */
  function build() {
    const own = FANS.filter(p => p.side === 0), rows = stands[OURS].rows, top = Math.max(...own.map(p => p.seat.row)), reach = Math.max(...own.filter(p => p.seat.row < top * 0.6).map(p => Math.abs(p.z))) + 0.4;
    if (plan.on) {
      const from = 1, last = Math.min(top, from + TIFO.SIZES[plan.size].rows), path = [[0, -LX - 8 - rows[from][1] + 0.1, rows[from][0] + 1.55]]; for (let r = from; r <= last; r++) { const x = -LX - 8 - rows[r][1] - 0.36, y = rows[r][0] + 2.16, p = path[path.length - 1]; path.push([p[0] + Math.hypot(x - p[1], y - p[2]), x, y]); }
      const w = Math.min(path[path.length - 1][0] * 2, reach * 2), h = w / 2; rect = { from, last, w, h, path }; holders = own.filter(p => Math.abs(p.z) < w / 2 && p.seat.row >= from && along(p.x) <= h + 0.3);
      if (plan.kind === "cards") cards_(); else cloth_();
    }
    if (plan.slogan?.trim()) { const w = Math.min(44, reach * 1.7), map = drawing(4096, Math.round(4096 * 1.75 / w), (g, W, H) => { g.fillStyle = TIFO.PAPER; g.fillRect(0, 0, W, H); TIFO.words(g, plan.slogan.trim(), W / 2, H * 0.52, H * 0.66, W * 0.95, TIFO.INK); dirt(g, W, H, 500); }), geo = new THREE.PlaneGeometry(w, 1.75, Math.round(w * 2), 5).translate(0, 0.875, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.9) * 0.05 + Math.sin(p.getX(i) * 4.7) * 0.02); geo.computeVertexNormals(); words_ = new THREE.Mesh(geo, std({ map, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.6 })); words_.position.set(-LX - 7.74, 1.34, 0); words_.rotation.y = Math.PI / 2; words_.visible = false; words_.userData.crowd = true; scene.add(words_); }
  }
  const along = x => { const p = rect.path; for (let i = 1; i < p.length; i++) if (x >= p[i][1]) return p[i - 1][0] + (p[i][0] - p[i - 1][0]) * (p[i - 1][1] - x) / (p[i - 1][1] - p[i][1]); return 1e9; };
  function point(s, out) { const p = rect.path; let i = 1; while (i < p.length - 1 && p[i][0] < s) i++; const t = (s - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); out.x = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t; out.y = p[i - 1][2] + (p[i][2] - p[i - 1][2]) * t; return out; }
  function cloth_() {
    const c = TIFO.canvasOf(plan, plan.size ? 4096 : 2048), map = new THREE.CanvasTexture(c); map.encoding = THREE.sRGBEncoding; map.anisotropy = 8; const geo = new THREE.PlaneGeometry(1, 1, 90, 46); geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
    sheet = new THREE.Mesh(geo, std({ map, roughness: 0.96, side: THREE.DoubleSide, envMapIntensity: 0.65 })); sheet.frustumCulled = false; sheet.visible = false; sheet.userData.crowd = true; scene.add(sheet);
  }
  function shapeCloth() {                                // אלפי ידיים מתחת: הבד נושם, מתקמט ומושך
    const p = sheet.geometry.attributes.position, uv = sheet.geometry.attributes.uv, { w, h } = rect, edge = up * h, calm_ = 0.4 + 0.6 * Math.min(1, Math.abs(goal_ - up) * 3 + 0.25);
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i), z = -(u - 0.5) * w, lag = Math.sin(u * 11 + 1) * 0.35 + Math.sin(u * 29) * 0.14, e = Math.max(0, edge + (up < 1 && up > 0 ? lag : 0)), s = Math.min(v * h, e), roll = up < 1 ? Math.exp(-((s - e) ** 2) * 3) * 0.35 : 0; point(s, NO);
      const bump = Math.sin(z * 0.75 + time * 1.9) * Math.sin(s * 0.9 - time * 1.5) * 0.17 + Math.sin(z * 2.3 - time * 2.6 + s * 1.7) * 0.055 + Math.sin(s * 5.1 + z * 0.4) * 0.035; p.setXYZ(i, NO.x + bump * 0.4, NO.y + Math.max(-0.1, bump * calm_) + roll, z + Math.sin(s * 1.3 + time) * 0.03); }
    p.needsUpdate = true; sheet.geometry.computeVertexNormals();
  }
  function cards_() {
    const cols = Math.round(rect.w / SEAT_W), rows = rect.last - rect.from, px = TIFO.mosaic(plan, cols, rows), c = new THREE.Color(); tiles_ = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.78), std({ roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.7 }), holders.length); tiles_.frustumCulled = false; tiles_.visible = false; tiles_.userData.crowd = true;
    holders.forEach((p, i) => { const a = Math.max(0, Math.min(cols - 1, Math.floor((0.5 - p.seat.z / rect.w) * cols))), b = Math.max(0, Math.min(rows - 1, Math.floor((1 - along(p.seat.x) / rect.h) * rows))), o = (b * cols + a) * 4, k = 0.93 + p.phase * 0.12; tiles_.setColorAt(i, c.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255).convertSRGBToLinear().multiplyScalar(k)); }); scene.add(tiles_);
  }
  function shapeCards() { holders.forEach((p, i) => { const own = Math.max(0, Math.min(1, up * 1.7 - (0.5 + p.seat.z / rect.w) * 0.55 - p.phase * 0.15)), shake = Math.sin(time * (3 + p.phase * 3) + p.phase * 40) * 0.05; NO.set(p.x + 0.16, p.floor + 1.05 + own * 1.02 + shake * 0.3, p.z); E.set(-0.62 + shake, Math.PI / 2 + (p.phase - 0.5) * 0.12, shake * 0.6 + (p.keen - 0.5) * 0.06); tiles_.setMatrixAt(i, X4.compose(NO, Q.setFromEuler(E), S3.setScalar(own > 0.02 ? 1 : 0.001))); }); tiles_.instanceMatrix.needsUpdate = true; }
  function hands(on) { for (const p of holders) { if (on === (p.job === "hold")) continue; if (on) { p.was = p.job || null; p.job = "hold"; } else p.job = p.was; if (!nearNow.has(p)) hideAt.setY(p.no, on ? posed(p) : 0); } for (const f of POLES) f.off = on && holders.includes(f.p); hideAt.needsUpdate = true; }
  /* מי מחזיק: האדם הכי קרוב למקום שסומן בשולחן הציור */
  const chosen = {};
  function choose_(when) {
    const own = FANS.filter(p => p.side === 0 && p.seat.row > 0 && p.job !== "flag" && p.was !== "flag" && Math.hypot(p.x - EYE.x, p.z - EYE.z) > 1.6), taken = new Set(), top = Math.max(...own.map(p => p.seat.row)), wide = Math.min(62, Math.max(...own.map(p => Math.abs(p.z))) * 2);
    return plan.spots[when].map(s => { const z = -(s.u - 0.5) * wide, r = 1 + s.v * (top - 1); let best = null, d0 = 1e9; for (const p of own) { const d = (p.z - z) ** 2 + ((p.seat.row - r) * 0.9) ** 2; if (d < d0 && !taken.has(p)) { d0 = d; best = p; } } taken.add(best); return { s, p: best, under: when === "open" && holders.includes(best) }; }).filter(x => x.p);
  }
  function light(when, seconds, only) { const colors = TIFO.smoke(); (chosen[when] ||= choose_(when)).filter(x => only === undefined || x.under === only).forEach(({ s, p }, i) => torch(p, seconds, s.k ? soft(colors[s.k - 1], 0.95) : null, TIFO.delay(plan.way[when], s.u) + Math.random() * 0.25, i % 3 === 0)); }
  function live(dt) {
    time += dt; if (up === goal_ && !up) return; up = goal_ > up ? Math.min(goal_, up + dt * speed) : Math.max(goal_, up - dt * speed * 1.35); const on = up > 0.002; if (sheet) { sheet.visible = on; if (on) shapeCloth(); } if (tiles_) { tiles_.visible = on; if (on) shapeCards(); } if (words_) { words_.visible = on; words_.scale.y = Math.max(0.01, Math.min(1, up * 2.2)); }
  }
  async function open() {                                // הסדר כמו במציאות: הבד עולה, מחזיקים, יורד, ואז האש
    const fire = !TALE.caught && plan.spots.open.length; cut("show", 60); if (plan.on) { tell(plan.kind === "cards" ? "כל אחד מרים את השלט שלו. מהמגרש רואים תמונה אחת." : "הבד יוצא. מעבירים אותו מיד ליד, עד למעלה."); hands(true); goal_ = 1; mood(0, SING, 0.8); await rest_(6.2); $("shout").textContent = ""; roar(1.6); mood(2, CLAP, 1); if (fire) light("open", 26, false); await rest_(8.5); goal_ = 0; if (fire && holders.length) tell("הבד יורד. עכשיו האש."); await rest_(3.9); hands(false); if (fire) light("open", 24, true); }
    else if (plan.slogan?.trim() || fire) { goal_ = 1; await rest_(1.5); tell("הידיים למעלה. שהאצטדיון יראה."); light("open", 28); roar(1.4); }
    if (fire) await rest_(10); goal_ = 0; await rest_(1.5); shot = null; calm();
  }
  function goal(again) { if ((used && !again) || TALE.caught || !plan.spots.goal.length) return false; used = true; light("goal", 22); return true; }
  /* המצלמה על כר הדשא, רחוק מספיק כדי לראות את הכול */
  function angle_(from, to, drift) { const w = Math.max(rect ? rect.w : 44, up || !plan.spots.open.length ? 0 : 54), far = Math.max(w * 0.6 / Math.min(1.75, camera.aspect) * 2.05, 18), mid = rect ? point(rect.h * 0.46, NO).clone() : new THREE.Vector3(-LX - 14, 5, 0), s = Math.sin(drift * 0.13) * w * 0.09; from.set(mid.x + far, mid.y + far * 0.2 + 1, s); to.set(mid.x, mid.y - 1.2, s * 0.15); return 46; }
  return { plan, cards: plan.kind === "cards", build, live, open, goal, angle: angle_, get up() { return up; }, get rect() { return rect; } };
})();
async function rehearse() {                              // חזרה: רק המופע, בלי משחק ובלי לשמור כלום
  $("board").hidden = true; for (;;) { lineUp(0, true); calm(); tell("חזרה. ככה זה ייראה ביום המשחק."); await SHOW.open(); if (SHOW.plan.spots.goal.length) { tell("ועכשיו, כאילו נכנס גול.", "גול!!!"); mood(0, GOAL, 1); roar(2.4); SHOW.goal(true); cut("show", 16); await rest_(15); calm(); } view = "auto"; cut("fans", 6); tell("זהו. עוד פעם, או חזרה לשולחן."); await rest_(9); }
}
