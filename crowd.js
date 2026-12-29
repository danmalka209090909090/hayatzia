/* הקהל: עשרות אנשים מאותן דמויות מציאותיות. כל התנועות מחושבות פעם אחת בטעינה,
   ואז כרטיס המסך מזיז את כולם יחד. לכל קבוצת אנשים עם אותו לבוש יש ציור אחד */
"use strict";
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion();
/* מכוון עצם לכיוון מסוים בעולם: כך מרימים יד, מחזיקים דגל או מתופפים מעל ההליכה הרגילה */
function aim_(bone, child, dir) {
  bone.updateWorldMatrix(true, true);
  V1.setFromMatrixPosition(bone.matrixWorld); V2.setFromMatrixPosition(child.matrixWorld).sub(V1).normalize();
  QA.setFromUnitVectors(V2, V3.set(...dir).normalize());
  bone.parent.getWorldQuaternion(QB); bone.quaternion.premultiply(QB).premultiply(QA).premultiply(QB.invert());
  bone.updateWorldMatrix(false, true);
}
/* תנוחות ידיים. t הוא חלק מהביט (0 עד 1), side 1- לימין הדמות. הכיוונים ביחס לדמות שפונה ל־z+ */
const lift = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), hitting = t => Math.pow(Math.abs(Math.cos(t * Math.PI)), 3);
const ARMS = {
  pump: t => ({ R: [lift([-0.3, 0.45, 0.5], [-0.22, 0.9, 0.3], hitting(t)), lift([-0.05, 0.8, 0.2], [-0.05, 1, 0.12], hitting(t))] }),
  clap: t => { const k = 1 - hitting(t); return { R: [[-0.42 - k * 0.2, 0.75, 0.4], [0.55 - k * 0.5, 0.8, 0.1]], L: [[0.42 + k * 0.2, 0.75, 0.4], [-0.55 + k * 0.5, 0.8, 0.1]] }; },
  flag: t => { const w = Math.sin(t * Math.PI) * 0.12; return { R: [[-0.3 + w, -0.35, 0.65], [0.05 + w, 0.75, 0.5]], L: [[0.25 + w, -0.6, 0.5], [-0.62 + w, 0.35, 0.55]] }; },
  flare: () => ({ R: [[-0.35, 0.85, 0.15], [-0.12, 1, 0.1]] }),
  drum: t => { const k = hitting(t); return { R: [[-0.25, -0.75, 0.35], [0.12, 0.35 - k * 0.6, 0.8]], L: [[0.25, -0.75, 0.35], [-0.12, 0.35 - (1 - k) * 0.5, 0.8]] }; },
  hold: () => ({ R: [[-0.18, -0.85, 0.3], [0.02, 0.35, 0.9]], L: [[0.18, -0.85, 0.3], [-0.02, 0.35, 0.9]] }),       // מחזיקים את השלט
  horn: () => ({ R: [[-0.4, -0.25, 0.65], [0.5, 0.75, 0.25]] }),
  up: t => { const k = hitting(t); return { R: [[-0.42, 0.75, 0.12 + k * 0.3], [-0.14 - k * 0.12, 1, 0.12]], L: [[0.42, 0.75, 0.12 + k * 0.3], [0.14 + k * 0.12, 1, 0.12]] }; },   // גול
  head: () => ({ R: [[-0.85, 0.36, 0.3], [0.8, 0.62, -0.18]], L: [[0.85, 0.36, 0.3], [-0.8, 0.62, -0.18]] }),       // ידיים על הראש
  boo: t => { const k = hitting(t); return { R: [[-0.25, 0.25 + k * 0.25, 0.9], [-0.05, 0.45 + k * 0.4, 0.9]] }; },
  scarf: t => { const w = Math.sin(t * Math.PI) * 0.12; return { R: [[-0.6 + w, 0.75, 0.15], [-0.25 + w, 1, 0.12]], L: [[0.6 + w, 0.75, 0.15], [0.25 + w, 1, 0.12]] }; }
};
function pose(bones, name, t, turn = 0) {
  if (!ARMS[name]) return; const c = Math.cos(turn), s = Math.sin(turn), spin = d => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
  for (const [side, [upper, fore]] of Object.entries(ARMS[name](t))) { const [a, b, h] = bones[side]; aim_(a, b, spin(upper)); aim_(b, h, spin(fore)); }
}
const armBones = model => { const f = n => model.getObjectByName("Bip01_" + n); return { L: ["L_UpperArm", "L_Forearm", "L_Hand"].map(f), R: ["R_UpperArm", "R_Forearm", "R_Hand"].map(f) }; };

/* ---------- הקלטת התנועות לתמונה של מספרים ---------- */
const WALK_ = 32, IDLE_ = 96;                            // תמונות בכל תנועה
const MOVES = {};                                        // שם → שורה ראשונה ומספר שורות. זהה לכל הדמויות
function setMoves(list) { for (const k in MOVES) delete MOVES[k]; let row = 0; for (const [name, n] of list) { MOVES[name] = { row, n }; row += n; } MOVES.total = row; }   // כל מקום מבקש רק את התנועות שהוא צריך
setMoves([["walk", WALK_], ["idle", IDLE_], ["pump", WALK_ * 2], ["clap", WALK_ * 2], ["flag", WALK_ * 2], ["flare", WALK_], ["hold", WALK_], ["drum", WALK_ * 2], ["pumpStand", WALK_ * 2], ["clapStand", WALK_ * 2], ["flagStand", WALK_ * 2], ["flareStand", WALK_], ["holdStand", WALK_]]);
function welded(g, group) {                              // מאחד נקודות זהות, כדי שכרטיס המסך יעבוד פחות
  const names = ["position", "normal", "uv", "skinIndex", "skinWeight"], out = Object.fromEntries(names.map(n => [n, []])), seen = new Map(), index = [];
  for (let i = group.start; i < group.start + group.count; i++) {
    const n = g.index ? g.index.getX(i) : i; let key = "";
    for (const a of names.slice(0, 3)) { const t = g.attributes[a]; for (let k = 0; k < t.itemSize; k++) key += Math.round(t.array[n * t.itemSize + k] * (a === "position" ? 100 : a === "uv" ? 4096 : 12)) + ","; }
    let at = seen.get(key);
    if (at === undefined) { at = seen.size; seen.set(key, at); for (const a of names) { const t = g.attributes[a]; for (let k = 0; k < t.itemSize; k++) out[a].push(t.array[n * t.itemSize + k]); } }
    index.push(at);
  }
  const geo = new THREE.BufferGeometry(); for (const a of names) geo.setAttribute(a, a === "skinIndex" ? new THREE.Uint16BufferAttribute(out[a], 4) : new THREE.Float32BufferAttribute(out[a], g.attributes[a].itemSize));
  geo.setIndex(index); return geo;
}
/* עם מסכה הפה נשאר סגור: עצמות הלסת זזות בדיוק כמו הראש */
function masked_(rec) {
  if (rec.shut) return rec.shut; const { data, width, height } = rec.moves.image, d = data.slice(), names = rec.bones, head = names.indexOf("Bip01_Head"); if (head < 0) return rec.moves;
  names.forEach((n, b) => { if (/MJaw|MouthBottom|BottomLip|Tongue/.test(n)) for (let r = 0; r < height; r++) d.copyWithin((r * width + b * 3) * 4, (r * width + head * 3) * 4, (r * width + head * 3 + 3) * 4); });
  rec.shut = new THREE.DataTexture(d, width, height, THREE.RGBAFormat, THREE.FloatType); rec.shut.needsUpdate = true; return rec.shut;
}
const recorded = {};
const record = index => recorded[index] || (recorded[index] = recordMoves(index));
const recordMoves = async index => bakeMoves(await loadBase(index), MOVES, crowdFrame);
/* מי ששר פותח את הפה, שתי הברות בכל פעימה. בגול הפה פתוח לגמרי */
function sings_(model, name, beat) {
  const jaw = model.getObjectByName("Bip01_MJaw"); if (!jaw) return; const rest = jaw.userData.rest ||= jaw.quaternion.clone(); jaw.quaternion.copy(rest);
  const wide = /^(up|runUp|boo)/.test(name) ? 0.32 : /^(idle|sit|walk|run|head)/.test(name) ? 0 : 0.26 * Math.pow(Math.abs(Math.sin(beat * Math.PI * 2)), 0.7) * [1, 0.6, 0.85, 0.5, 1, 0.7, 1, 0.9][Math.floor(beat * 2) % 8]; if (wide) jaw.rotateZ(wide);
}
/* איך עומד אדם בקהל בתמונה אחת של תנועה */
function crowdFrame(name, i, n, { act, mixer, model, arms }) {
  const still = name === "idle" || name === "sit" || name.endsWith("Stand"), a = still ? act.idle : name.startsWith("run") && act.run || act.walk, k = i / n, d = a.getClip().duration, loops = n / WALK_;
  if (!i) { mixer.stopAllAction(); a.reset().play(); } a.time = still ? (name === "idle" ? k * d : 0.6 + Math.sin(k * Math.PI * 2) * 0.35) : (k * loops * d) % d; mixer.update(0);
  model.position.y = name === "sit" ? -0.43 : 0; model.updateMatrixWorld(true);
  if (name === "sit") for (const [s, x] of [["L", 0.12], ["R", -0.12]]) { const [t, c, f] = ["Thigh", "Calf", "Foot"].map(b => model.getObjectByName(`Bip01_${s}_${b}`)); aim_(t, c, [x, -0.05, 1]); aim_(c, f, [0, -1, 0.12]); }
  else pose(arms, name === "runUp" ? "up" : name.replace("Stand", ""), k * loops * 2 % 2); sings_(model, name, k * loops * 2); model.updateMatrixWorld(true);
}
async function bakeMoves(base, table, frame_) {
  const model = THREE.SkeletonUtils.clone(base.model), holder = new THREE.Group(); holder.add(model); model.position.set(0, 0, 0); model.rotation.set(0, 0, 0);
  const meshes = []; model.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  const mesh = meshes[0], { bones, boneInverses } = mesh.skeleton, wide = bones.length * 3, data = new Float32Array(wide * table.total * 4), hands = new Float32Array(table.total * 9), neck = model.getObjectByName("Bip01_Neck") || model.getObjectByName("horse_Spine1"), arms = armBones(model), rest = bones.map(b => [b, b.quaternion.clone()]);
  const mixer = new THREE.AnimationMixer(model), act = {};
  for (const name of Object.keys(base.motions)) {
    const clip = base.motions[name].clone(); clip.tracks = clip.tracks.filter(t => model.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName));
    for (const t of clip.tracks) if (t.name === "Bip01.position") for (let i = 0; i < t.values.length; i += 3) { t.values[i] = t.values[0]; t.values[i + 2] = t.values[2]; }
    act[name] = mixer.clipAction(clip);
  }
  const m = new THREE.Matrix4(), hand = new THREE.Vector3(); let since = performance.now();
  for (const [name, { row, n }] of Object.entries(table)) {
    if (name === "total") continue;
    for (let i = 0; i < n; i++) {
      frame_(name, i, n, { act, mixer, model, arms, rest });
      for (let b = 0; b < bones.length; b++) { m.multiplyMatrices(bones[b].matrixWorld, boneInverses[b]).multiply(mesh.bindMatrix); const e = m.elements, at = ((row + i) * wide + b * 3) * 4; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) data[at + r * 4 + c] = e[c * 4 + r]; }
      ["R", "L"].forEach((s, j) => { hand.setFromMatrixPosition((arms[s][2] || neck).matrixWorld); hands.set([hand.x, hand.y, hand.z], (row + i) * 9 + j * 3); }); hand.setFromMatrixPosition(neck.matrixWorld); hands.set([hand.x, hand.y, hand.z], (row + i) * 9 + 6);
      if (performance.now() - since > 14) { await breath(); since = performance.now(); }
    }
  }
  const moves = new THREE.DataTexture(data, wide, table.total, THREE.RGBAFormat, THREE.FloatType); moves.needsUpdate = true;
  const parts = [], mats = [].concat(mesh.material), g = mesh.geometry;
  const join = list => { const all = list.map(x => welded(g, x)); return all.length === 1 ? all[0] : fuse(all); };
  if (base.rects) {                                      // כמה חומרים בתמונה אחת: כל חלק עובר לרבע שלו
    const list = []; for (const x of g.groups) { const n = mats[x.materialIndex].name, k = Object.keys(base.rects).find(k => n.includes(k)); if (!k) continue; const [u, v, w, h] = base.rects[k], q = welded(g, x), t = q.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, u + Math.max(0, Math.min(1, t.getX(i))) * w, v + Math.max(0, Math.min(1, t.getY(i))) * h); list.push(q); } parts.push({ kind: "all", geo: fuse(list) });
  } else for (const kind of ["head", "body"]) { const groups = g.groups.filter(x => new RegExp(kind, "i").test(mats[x.materialIndex].name)); if (groups.length) parts.push({ kind, geo: join(groups) }); }
  return { base, moves, hands, parts, bones: bones.map(b => b.name) };
}
function fuse(list) {
  const geo = new THREE.BufferGeometry(), index = []; let shift = 0;
  for (const g of list) { for (const i of g.index.array) index.push(i + shift); shift += g.attributes.position.count; }
  for (const a of Object.keys(list[0].attributes)) { const size = list[0].attributes[a].itemSize, all = list.flatMap(g => Array.from(g.attributes[a].array)); geo.setAttribute(a, a === "skinIndex" ? new THREE.Uint16BufferAttribute(all, size) : new THREE.Float32BufferAttribute(all, size)); }
  geo.setIndex(index); return geo;
}
/* חומר רגיל, עם תוספת שמזיזה כל נקודה לפי התמונה של התנועות */
function movingMaterial(options, moves) {
  const m = new THREE.MeshStandardMaterial(options);
  m.onBeforeCompile = s => {
    s.uniforms.uMoves = { value: moves };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
attribute vec4 skinIndex, skinWeight; attribute vec3 aMove; uniform highp sampler2D uMoves;
mat4 oneBone(int b, int row) { b *= 3; return transpose(mat4(texelFetch(uMoves, ivec2(b, row), 0), texelFetch(uMoves, ivec2(b + 1, row), 0), texelFetch(uMoves, ivec2(b + 2, row), 0), vec4(0., 0., 0., 1.))); }
mat4 bodyAt(int row) { mat4 m = oneBone(int(skinIndex.x), row) * skinWeight.x; if (skinWeight.y > 0.) m += oneBone(int(skinIndex.y), row) * skinWeight.y; if (skinWeight.z > 0.) m += oneBone(int(skinIndex.z), row) * skinWeight.z; if (skinWeight.w > 0.) m += oneBone(int(skinIndex.w), row) * skinWeight.w; return m; }`)
      .replace("#include <beginnormal_vertex>", `mat4 body_ = bodyAt(int(aMove.x)); if (aMove.z > 0.) body_ = body_ * (1. - aMove.z) + bodyAt(int(aMove.y)) * aMove.z;
vec3 objectNormal = normalize(mat3(body_) * normal);`)
      .replace("#include <begin_vertex>", "vec3 transformed = (body_ * vec4(position, 1.)).xyz;");
  };
  m.customProgramCacheKey = () => "crowd"; return m;
}

/* ---------- קבוצת אנשים עם אותו לבוש ---------- */
const CROWD = [];                                        // כל האנשים בקהל
const flock = [];
async function dressFlock(index, look, count, detail = 1024) {
  const rec = await record(index), { base, hands, parts } = rec, moves = look.mask && look.mask !== "בלי" ? masked_(rec) : rec.moves, layers = makeLayers(detail, detail, 64);
  paintPerson({ id: index, skin: base.skin, light: base.light, layers }, look);
  const group = { index, layers, hands, people: [], meshes: [], move: new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3) }; group.move.setUsage(THREE.DynamicDrawUsage);
  for (const { kind, geo } of parts) {
    const g = geo.clone(); g.setAttribute("aMove", group.move); const head = kind === "head";
    const mesh = new THREE.InstancedMesh(g, movingMaterial({ map: head ? layers.head.texture : layers.body.texture, normalMap: head ? base.faceDepth : base.bodyDepth, roughness: head ? 0.62 : 0.8 }, moves), count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.count = 0; mesh.userData.crowd = true; mesh.renderOrder = -1; scene.add(mesh); group.meshes.push(mesh);
  }
  for (let i = 0; i < count; i++) {
    const p = { group, x: 0, z: 0, yaw: 0, tall: 0.95 + Math.random() * 0.1, wide: 0.95 + Math.random() * 0.13, move: "idle", last: "idle", mix: 0, phase: Math.random(), pace: 0.94 + Math.random() * 0.12, walked: 0, hidden: false };
    p.wide *= p.tall; group.people.push(p); CROWD.push(p);
  }
  flock.push(group); return group.people;
}
const rowOf = (p, name, t) => { const { row, n } = (p.group.table || MOVES)[name]; if (p.frame !== undefined && name === p.move) return row + Math.min(n - 1, Math.floor(p.frame * n)); return row + Math.floor((((t % 1) + 1) % 1) * n) % n; };
const mat_4 = new THREE.Matrix4(), upAxis = new THREE.Vector3(0, 1, 0), qYaw = new THREE.Quaternion(), sizeV = new THREE.Vector3(), posV = new THREE.Vector3(), ballV = new THREE.Sphere(new THREE.Vector3(), 1.3), sight = new THREE.Frustum(), viewM = new THREE.Matrix4();
/* beat: כמה פעימות עברו. מי ששר מניף ידיים בדיוק על הקצב */
function moveCrowd(dt, beat) {
  sight.setFromProjectionMatrix(viewM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const group of flock) {
    let n = 0;
    for (const p of group.people) {
      p.walked += dt * (p.speed ?? 1) * p.pace / 1.0667; p.mix = Math.max(0, p.mix - dt * 3.5);
      if (p.hidden) continue;
      const at = name => rowOf(p, name, name === "idle" || name === "flareStand" || name === "holdStand" ? p.phase + p.walked * 0.09 : (ARMS[name.replace("Stand", "")] || name === "singStand") && MOVES[name].n > WALK_ ? beat / 4 + Math.floor(p.phase * 4) / 4 + (p.phase * 7 % 1 - 0.5) * 0.045 : p.phase + p.walked);
      p.row = at(p.move); posV.set(p.x, p.y || 0, p.z); ballV.center.set(p.x, (p.y || 0) + 1, p.z);
      if (!sight.intersectsSphere(ballV) || Math.hypot(p.x - camera.position.x, p.z - camera.position.z) < 0.7) { p.seen = false; continue; }
      p.seen = true;
      mat_4.compose(posV, qYaw.setFromAxisAngle(upAxis, p.yaw), sizeV.set(p.wide, p.tall, p.wide));
      for (const m of group.meshes) m.setMatrixAt(n, mat_4);
      group.move.setXYZ(n, p.row, p.mix > 0 ? at(p.last) : 0, p.mix); n++;
    }
    group.move.needsUpdate = true; for (const m of group.meshes) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
  }
}
function act_(p, name) { if (p.move === name) return; p.last = p.move; p.move = name; p.mix = 1; }
/* איפה היד או הצוואר של אדם בקהל עכשיו. which: 0 יד ימין, 1 יד שמאל, 2 צוואר */
function handOf(p, which, out) {
  const at = p.row * 9 + which * 3, h = p.group.hands, c = Math.cos(p.yaw), s = Math.sin(p.yaw), x = h[at] * p.wide, z = h[at + 2] * p.wide;
  return out.set(p.x + x * c + z * s, (p.y || 0) + h[at + 1] * p.tall, p.z - x * s + z * c);
}
