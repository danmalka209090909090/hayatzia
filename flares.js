/* אבוקות ועשן צבעוני: להבה, ניצוצות, עשן סמיך שמואר מבפנים, ואור על האנשים והבניינים.
   נבנה מעל world.js, ומתאים לכל מקום במשחק. הכול בציור אחד לכרטיס המסך לכל סוג */
"use strict";
const FLARES = [], SMOKE_MAX = DEVICE.smoke, SPARK_MAX = 420;
const cloudArt = (() => {                                // ענן לא סימטרי, מרעש בכמה גדלים
  const n = 128, c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"), d = g.createImageData(n, n), grid = Array.from({ length: 4096 }, Math.random), at = (x, y) => grid[((y & 63) << 6) + (x & 63)], s = t => t * t * (3 - 2 * t);
  const noise_ = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let f = 0, a = 0.5; for (let o = 0, k = 4 / n; o < 5; o++, k *= 2.1, a *= 0.52) f += noise_(x * k + o * 9, y * k + o * 5) * a; const r = Math.hypot(x / n - 0.5, y / n - 0.5) * 2, e = Math.max(0, Math.min(1, (1 - r) * 1.7 + (f - 0.5) * 1.5)), i = (y * n + x) * 4; d.data[i] = f * 255; d.data[i + 1] = e * 255; d.data[i + 2] = 0; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return new THREE.CanvasTexture(c);
})();
const smokeGeo = new THREE.InstancedBufferGeometry(); { const p = new THREE.PlaneGeometry(1, 1); smokeGeo.index = p.index; smokeGeo.attributes.position = p.attributes.position; smokeGeo.attributes.uv = p.attributes.uv; }
const smokeAt = new THREE.InstancedBufferAttribute(new Float32Array(SMOKE_MAX * 4), 4), smokeLook = new THREE.InstancedBufferAttribute(new Float32Array(SMOKE_MAX * 4), 4), smokeTint = new THREE.InstancedBufferAttribute(new Float32Array(SMOKE_MAX * 3), 3);
for (const [n, a] of [["iAt", smokeAt], ["iLook", smokeLook], ["iTint", smokeTint]]) { a.setUsage(THREE.DynamicDrawUsage); smokeGeo.setAttribute(n, a); }
const smokeMesh = new THREE.Mesh(smokeGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCloud: { value: cloudArt } },
  vertexShader: `attribute vec4 iAt, iLook; attribute vec3 iTint; varying vec2 vUv; varying vec4 vLook; varying vec3 vTint;
void main() { vUv = uv; vLook = iLook; vTint = iTint; float c = cos(iLook.z), s = sin(iLook.z); vec4 p = viewMatrix * vec4(iAt.xyz, 1.); p.xy += mat2(c, s, -s, c) * position.xy * iAt.w; gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform sampler2D uCloud; varying vec2 vUv; varying vec4 vLook; varying vec3 vTint;
void main() { vec2 t = texture2D(uCloud, vUv).rg; float a = smoothstep(vLook.y * .55, vLook.y * .55 + .5, t.g) * vLook.x; if (a < .004) discard;
  vec3 c = vTint * (.35 + t.r * .95) * (.5 + vLook.w * 2.4) + vec3(1., .72, .55) * pow(vLook.w, 3.) * t.g * 1.6; gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}` }));   // iLook: שקיפות, גיל, סיבוב, קרבה ללהבה
smokeMesh.frustumCulled = false; smokeMesh.renderOrder = 7; smokeMesh.userData.crowd = true; scene.add(smokeMesh);
const puffs = [], sparks = Array.from({ length: SPARK_MAX }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); let sparkNo = 0;
const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPARK_MAX * 6), 3)); sparkGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(SPARK_MAX * 6), 3));
const sparkMesh = new THREE.LineSegments(sparkGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sparkMesh.frustumCulled = false; sparkMesh.renderOrder = 8; scene.add(sparkMesh);
const flameArt = [0, 1, 2].map(() => drawing(128, 256, g => { g.globalCompositeOperation = "lighter"; for (let i = 0; i < 34; i++) { const u = i / 34, x = 64 + (Math.random() - 0.5) * 46 * u, y = 214 - u * 178, r = 40 * (1 - u) + 7; const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, u < 0.35 ? "rgba(255,250,235,.55)" : "rgba(255,170,96,.32)"); k.addColorStop(0.5, u < 0.4 ? "rgba(255,150,110,.2)" : "rgba(255,60,30,.16)"); k.addColorStop(1, "rgba(255,20,10,0)"); g.fillStyle = k; g.fillRect(0, 0, 128, 256); } }));
const glowSprite = (map, color, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = 8; s.userData.crowd = true; scene.add(s); return s; };
/* שני אורות אמיתיים עוברים בין האבוקות, והשאר כתמי אור על הכביש */
const flareLights = [0, 1].map(() => { const l = new THREE.PointLight(0xff2a1c, 0, 17, 1.5); scene.add(l); return l; });
const FIRE = new THREE.Color(1, 0.22, 0.14), stickMat = std({ color: 0x8a1a14, roughness: 0.6 }), canMat = std({ color: 0x3a3d40, roughness: 0.4, metalness: 0.6 });
/* at: פונקציה שכותבת לתוך וקטור איפה היד עכשיו. smoke: צבע לרימון עשן, או כלום לאבוקה */
function burn(at, seconds = 30, smoke = null) {
  const f = { at, left: seconds, total: seconds, puff: 0, spark: 0, pos: new THREE.Vector3(), fire: !smoke, tint: smoke ? new THREE.Color(smoke).convertSRGBToLinear().lerp(new THREE.Color(1, 1, 1), 0.06) : new THREE.Color(0.95, 0.32, 0.26), seed: Math.random() * 9 };
  f.stick = put(tube(smoke ? 0.026 : 0.014, smoke ? 0.026 : 0.014, smoke ? 0.14 : 0.26, 10), smoke ? canMat : stickMat, 0, -9, 0); f.stick.castShadow = false; f.parts = [f.stick];
  if (f.fire) { f.flame = glowSprite(flameArt[0], 0xffffff, 1); f.flame.center.set(0.5, 0.18); f.core = glowSprite(halo, 0xffe6dc, 1); f.glow = glowSprite(halo, 0xff2a16, 0.7); f.pool = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: halo, color: 0xff2412, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); f.pool.rotation.x = -Math.PI / 2; f.pool.renderOrder = 6; scene.add(f.pool); f.parts.push(f.flame, f.core, f.glow, f.pool); }
  FLARES.push(f); return f;
}
/* ענן גדול ואיטי: העשן שנשאר תלוי מעל כולם אחרי שהאבוקות נדלקו */
function cloud(x, y, z, color, big = 8, long = 13, thick = 0.5) {
  if (puffs.length >= SMOKE_MAX - 40) return; const tint = color ? new THREE.Color(color).convertSRGBToLinear().lerp(new THREE.Color(0.5, 0.5, 0.5), 0.22) : new THREE.Color(0.55, 0.3, 0.27);
  puffs.push({ x, y, z, vx: (Math.random() - 0.5) * 0.5, vy: 0.35 + Math.random() * 0.4, vz: (Math.random() - 0.5) * 0.5, life: 0, long: long * (0.8 + Math.random() * 0.4), turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.12, big: big * (0.75 + Math.random() * 0.5), tint, fire: false, thick });
}
const gust = new THREE.Vector3(), baseFog = scene.fog.color.clone(), warm = new THREE.Color(0.32, 0.05, 0.035); let blaze = 0, windT = 0;
function liveFlares(dt) {
  windT += dt; gust.set(Math.sin(windT * 0.21) * 0.35 + 0.18, 0, 0.35 + Math.sin(windT * 0.13) * 0.2); let total = 0;
  for (let i = FLARES.length - 1; i >= 0; i--) {
    const f = FLARES[i]; f.left -= dt; if (f.left <= 0) { for (const p of f.parts) { p.removeFromParent(); if (p !== f.stick) p.material.dispose(); } FLARES.splice(i, 1); continue; }
    f.at(f.pos); f.stick.position.copy(f.pos); f.stick.position.y += 0.07; f.pos.y += f.fire ? 0.21 : 0.15; const k = Math.min(1, f.left / 1.5, (f.total - f.left) * 2.5), shake = 0.8 + Math.random() * 0.2 + Math.sin(windT * 31 + f.seed) * 0.08; f.power = f.fire ? k * shake : 0; total += f.power;
    if (f.fire) {
      f.flame.position.copy(f.pos); f.flame.material.map = flameArt[Math.random() * 3 | 0]; f.flame.material.rotation = -gust.x * 0.5 + (Math.random() - 0.5) * 0.35; f.flame.scale.set(0.2 * k * shake, (0.42 + Math.random() * 0.12) * k, 1); f.core.position.copy(f.pos); f.core.scale.setScalar(0.42 * k * shake); f.glow.position.copy(f.pos); const away = f.pos.distanceTo(camera.position), far_ = 1 + Math.max(0, away - 9) / 13; f.glow.scale.setScalar(2.5 * k * shake * far_); f.core.scale.multiplyScalar(1 + (far_ - 1) * 1.4); f.flame.scale.multiplyScalar(1 + (far_ - 1) * 0.5); f.pool.position.set(f.pos.x, 0.02, f.pos.z); f.pool.material.opacity = 0.2 * k * shake;
      f.spark += dt * 34 * k; while (f.spark > 1) { f.spark--; const s = sparks[sparkNo++ % SPARK_MAX]; s.life = 0.35 + Math.random() * 0.75; s.p.copy(f.pos); const a = Math.random() * 6.283, v = 0.4 + Math.random() * 1.5; s.v.set(Math.cos(a) * v, 0.9 + Math.random() * 1.9, Math.sin(a) * v); }
    }
    f.puff -= dt; if (f.puff <= 0 && k > 0.4) { f.puff = (f.fire ? (FLARES.length > 5 ? 0.24 : 0.13) : FLARES.length > 5 ? 0.12 : 0.1) * Math.max(1, FLARES.length / 15) * DEVICE.thin; if (puffs.length >= SMOKE_MAX) puffs.shift(); puffs.push({ x: f.pos.x, y: f.pos.y + (f.fire ? 0.16 : 0.03), z: f.pos.z, vx: (Math.random() - 0.5) * 0.35, vy: f.fire ? 0.95 + Math.random() * 0.5 : 0.55 + Math.random() * 0.35, vz: (Math.random() - 0.5) * 0.35, life: 0, long: (f.fire ? 5 : 7) + Math.random() * 2.5, turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.5, big: ((f.fire ? 1.7 : 2.4) + Math.random() * 0.9) * (f.wide || 1), tint: f.tint, fire: f.fire }); }
  }
  /* העשן: עולה, נסחף ברוח, מתרחב ומתפורר */
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.life += dt / p.long; if (p.life >= 1) { puffs.splice(i, 1); continue; } const slow = Math.exp(-p.life * 2.2), w = Math.min(1, p.life * 3); p.x += (p.vx * slow + gust.x * w) * dt; p.y += p.vy * (slow * 0.85 + 0.15) * dt; p.z += (p.vz * slow + gust.z * w) * dt; p.turn += p.spin * dt; const c = camera.position; p.far = (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2; }
  puffs.sort((a, b) => b.far - a.far); blaze += (Math.min(1, total / 5) - blaze) * Math.min(1, dt * 5);
  puffs.forEach((p, i) => { let lit = 0; for (const f of FLARES) if (f.power) { const d = (p.x - f.pos.x) ** 2 + (p.y - f.pos.y) ** 2 + (p.z - f.pos.z) ** 2; lit += f.power / (1 + d * 2.4); } const near = Math.min(1, Math.sqrt(p.far) / 2.2 - 0.25), k = p.thick || (p.fire ? 0.62 : 0.88); smokeAt.setXYZW(i, p.x, p.y, p.z, 0.16 + (1 - Math.pow(1 - p.life, 1.7)) * p.big); smokeLook.setXYZW(i, Math.max(0, near) * k * Math.min(1, p.life * (p.thick ? 5 : 16)) * Math.pow(1 - p.life, 0.8), p.life, p.turn, Math.min(1, lit + (p.thick ? 0.1 + blaze * 0.16 : 0))); const g = p.fire ? Math.min(0.75, p.life * 1.3) : p.life * 0.25; smokeTint.setXYZ(i, p.tint.r * (1 - g) + 0.24 * g, p.tint.g * (1 - g) + 0.2 * g, p.tint.b * (1 - g) + 0.21 * g); });
  smokeGeo.instanceCount = puffs.length; smokeMesh.visible = puffs.length > 0; smokeAt.needsUpdate = smokeLook.needsUpdate = smokeTint.needsUpdate = true;
  /* ניצוצות עם זנב קצר */
  const sp = sparkGeo.attributes.position.array, sc = sparkGeo.attributes.color.array; let alive = false;
  sparks.forEach((s, i) => { const o = i * 6; if (s.life <= 0) { sp.fill(0, o, o + 6); sc.fill(0, o, o + 6); return; } alive = true; s.life -= dt; s.v.y -= 4.6 * dt; s.v.multiplyScalar(1 - dt * 0.9); s.p.addScaledVector(s.v, dt); if (s.p.y < 0.02) { s.p.y = 0.02; s.v.y *= -0.3; } const b = Math.min(1, s.life * 3); for (let k = 0; k < 3; k++) { const v = s.p.getComponent(k); sp[o + k] = v; sp[o + 3 + k] = v - s.v.getComponent(k) * 0.035; } sc.set([2.6 * b, 1.5 * b, 0.7 * b, 0.9 * b, 0.2 * b, 0.05 * b], o); });
  sparkMesh.visible = alive; sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true;
  /* אור: שתי הקבוצות הקרובות למצלמה */
  const lit = FLARES.filter(f => f.power > 0), half = [lit.filter((f, i) => i % 2 === 0), lit.filter((f, i) => i % 2)];
  flareLights.forEach((l, i) => { const list = half[i]; if (!list.length) { l.intensity = 0; return; } l.position.set(0, 0, 0); let sum = 0; for (const f of list) { l.position.add(f.pos); sum += f.power; } l.position.divideScalar(list.length); l.position.y = Math.max(3.7, l.position.y + 1.3); l.intensity = 13 * Math.sqrt(sum); });
  scene.fog.color.copy(baseFog).lerp(warm, blaze * 0.55);
}
