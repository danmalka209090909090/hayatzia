/* דגלים ושלטים: בד שזז ברוח, מודפס משני הצדדים. משותף לצעדה ולמשחק */
"use strict";
const wind = { value: 0 };
function waving(material, force) { material.onBeforeCompile = s => { s.uniforms.uWind = wind; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uWind;").replace("#include <begin_vertex>", `vec3 transformed = position; float w_ = uv.x * ${force}; float o_ = 0.;
#ifdef USE_INSTANCING
o_ = instanceMatrix[3].x * 3. + instanceMatrix[3].z;
#endif
transformed.z += (sin(uv.x * 7. - uWind * 5. + o_) * .16 + sin(uv.x * 13. - uWind * 8. + uv.y * 4. + o_) * .05) * w_; transformed.y -= uv.x * uv.x * .14 * w_ + sin(uWind * 3. + uv.x * 4. + o_) * .03 * w_;`); }; material.customProgramCacheKey = () => "wind" + force; return material; }
/* בד מודפס משני הצדדים: הכיתוב והסמל קריאים גם מלפנים וגם מאחור */
function printed(m) {
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", THREE.ShaderChunk.map_fragment.replace(/\bvUv\b/g, "(gl_FrontFacing ? vUv : vec2(1. - vUv.x, vUv.y))")); };
  m.customProgramCacheKey = () => "printed" + before.toString(); return m;
}
/* דגל בצבעי הקבוצה עם הסמל של הארגון. k: 0 או 1, שני עיצובים */
function paintFlag(t, k) { const art = badge(); const g = t.image.getContext("2d"), a = soft(k ? second : main, 0.85), b = soft(k ? main : second, 0.85); g.fillStyle = a; g.fillRect(0, 0, 1024, 700); g.fillStyle = b; if (k) { g.fillRect(0, 0, 1024, 90); g.fillRect(0, 610, 1024, 90); } else { g.beginPath(); g.moveTo(0, 700); g.lineTo(0, 560); g.lineTo(1024, 0); g.lineTo(1024, 140); g.fill(); } if (art) g.drawImage(art, 262, 100, 500, 500); dirt(g, 1024, 700, 700); t.needsUpdate = true; }
/* המגפון */
const hornProp = new THREE.Group();
{ const w = std({ color: 0xc9c6be, roughness: 0.45, side: THREE.DoubleSide }), b = put(new THREE.LatheGeometry([[0.028, 0], [0.034, 0.05], [0.045, 0.11], [0.066, 0.17], [0.1, 0.215], [0.108, 0.222]].map(p => new THREE.Vector2(...p)), 28), w, 0, 0.09, 0.02, hornProp); b.rotation.x = Math.PI / 2; put(tube(0.044, 0.05, 0.1), BLACK, 0, 0.09, -0.03, hornProp).rotation.x = Math.PI / 2; put(box(0.028, 0.11, 0.04), BLACK, 0, 0.02, -0.02, hornProp); }
