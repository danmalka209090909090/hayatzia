/* מנוע הדמויות: הקבוצות, הסמלים, החולצות, הצביעה והטעינה. משותף לכל מסכי המשחק.
   הדף שמשתמש בו צריך להגדיר renderer ו־scene לפני שטוענים דמות. */
"use strict";
const CHARACTERS = [
  ["Male_Adult_01", "m002"], ["Male_Adult_02", "m003"], ["Male_Adult_05", "m009"],
  ["Male_Adult_08", "m014"], ["Male_Adult_11", "m001"], ["Male_Adult_13", "m010"], ["Male_Adult_17", "m022"], ["Male_Adult_20", "m027"]
];
const LONG = ["Male_Adult_02", "Male_Adult_05", "Male_Adult_13", "Male_Adult_17"];   // שרוולים ארוכים
const PATTERNED = ["Male_Adult_13", "Male_Adult_17"];    // בד עם דוגמה מודפסת, שלא צריכה להופיע מתחת לחולצה שלנו
const $ = id => document.getElementById(id);
const KEY = "yatzia.hero";
const TEAM_COLORS = {
  "הפועל באר שבע": ["#c1121f", "#f2f2f2"], "מכבי תל אביב": ["#f5c400", "#1b3fa0"], "הפועל תל אביב": ["#d00f1c", "#f2f2f2"],
  "מכבי חיפה": ["#0b7a3b", "#f2f2f2"], "בית\"ר ירושלים": ["#f2c200", "#151515"], "מכבי נתניה": ["#f0c808", "#151515"],
  "בני סכנין": ["#c8102e", "#f2f2f2"], "הפועל חיפה": ["#b3101b", "#151515"], "מכבי פתח תקווה": ["#1457b8", "#f2f2f2"],
  "הפועל פתח תקווה": ["#1b4fa8", "#f2f2f2"], "הפועל רמת גן": ["#c4161c", "#151515"], "עירוני קריית שמונה": ["#1747a6", "#f2f2f2"],
  "הפועל ירושלים": ["#c8102e", "#151515"], "עירוני טבריה": ["#1d5fbf", "#f2f2f2"]
};

let hero = null;
try { hero = JSON.parse(localStorage.getItem(KEY)); } catch { /* אין דמות שמורה */ }
const team = hero && TEAM_COLORS[hero.team] ? hero.team : "הפועל באר שבע";
const [main, second] = TEAM_COLORS[team];
/* ששת הפריטים */
const PALETTE = [...new Set([main, second, "#151515", "#f2f2f2", "#6b6e76", "#1d2a4a", "#b9a06c"])];
const look = Object.assign({ shirt: main, pattern: "חלקה", pants: "#151515", shoes: "#f2f2f2", character: 0, skin: "טבעי", hairColor: "טבעי", height: "רגיל", build: "רגיל", glasses: "בלי", logo: "", emblem: "המכוסה", scarf: main, cap: "בלי", mask: "בלי", print: "אולטראס" }, hero?.clothes);
if (look.print === "אולטראס" && ORGS[team][0]) look.print = ORGS[team][0];   // שם ברירת המחדל הישן
if (!look.design) { look.design = "הקלאסית"; if (look.emblem === "בלי") look.emblem = "המכוסה"; }   // לוק שנשמר לפני שהיו חולצות מוכנות

if (!CHARACTERS[look.character]) look.character = 0;

const SKIN = { "בהיר": [1.08, 1.06, 1.05], "טבעי": [1, 1, 1], "שזוף": [0.87, 0.79, 0.72], "חום": [0.68, 0.56, 0.47], "כהה": [0.48, 0.37, 0.3] };
const HAIR = { "טבעי": null, "שחור": [28, 24, 22], "חום": [92, 58, 36], "בלונד": [176, 143, 98], "ג'ינג'י": [138, 68, 36], "אפור": [142, 141, 140] };
const HEIGHT = { "נמוך": 0.94, "רגיל": 1, "גבוה": 1.06 };
const BUILD = { "רזה": 0.92, "רגיל": 1, "רחב": 1.13 };
/* סמלים מקוריים של המשחק, לא של ארגונים אמיתיים */
const CITY = { "הפועל באר שבע": "באר שבע", "מכבי תל אביב": "תל אביב", "הפועל תל אביב": "תל אביב", "מכבי חיפה": "חיפה", "בית\"ר ירושלים": "ירושלים",
  "מכבי נתניה": "נתניה", "בני סכנין": "סכנין", "הפועל חיפה": "חיפה", "מכבי פתח תקווה": "פתח תקווה", "הפועל פתח תקווה": "פתח תקווה",
  "הפועל רמת גן": "רמת גן", "עירוני קריית שמונה": "קריית שמונה", "הפועל ירושלים": "ירושלים", "עירוני טבריה": "טבריה" };
const EMBLEMS = { "המכוסה": drawHooded, "הנשר": drawEagle, "האריה": drawLion, "הזאב": drawWolf };
const INK = "#0b0b0e", PAPER = "#f4efe6";
function poly(g, points, fill, stroke, width) {
  g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.lineJoin = "round"; g.stroke(); }
}
function both(g, points, fill, stroke, width) {          // צורה ותמונת הראי שלה
  poly(g, points, fill, stroke, width);
  poly(g, points.map(([x, y]) => [1024 - x, y]), fill, stroke, width);
}
function drawHooded(g) {
  for (const x of [170, 854]) {                          // אבוקות עם להבה ועשן
    for (let i = 0; i < 9; i++) {
      const gr = g.createRadialGradient(x + Math.sin(i * 2.1) * 35, 370 - i * 24, 4, x + Math.sin(i * 2.1) * 35, 370 - i * 24, 70 - i * 3);
      gr.addColorStop(0, i < 3 ? "#fff3b0" : main); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(x - 120, 60, 240, 400);
    }
    poly(g, [[x - 20, 400], [x + 20, 400], [x + 16, 640], [x - 16, 640]], PAPER, INK, 8);
  }
  poly(g, [[512, 170], [660, 225], [720, 380], [735, 530], [830, 700], [194, 700], [289, 530], [304, 380], [364, 225]], "#1b1b21", PAPER, 14);
  poly(g, [[512, 250], [615, 300], [645, 430], [610, 560], [512, 610], [414, 560], [379, 430], [409, 300]], "#000000", main, 10);
  both(g, [[428, 400], [496, 428], [486, 446], [440, 436]], PAPER);          // עיניים
  poly(g, [[382, 462], [512, 490], [642, 462], [625, 575], [512, 640], [399, 575]], main, INK, 10);   // צעיף על הפנים
  g.save(); g.clip();
  g.fillStyle = PAPER; for (let x = 330; x < 720; x += 70) poly(g, [[x, 440], [x + 30, 440], [x - 20, 660], [x - 50, 660]], PAPER);
  g.restore();
}
function drawEagle(g) {
  for (const side of [-1, 1]) for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 9 - layer; i++) {
    g.save(); g.translate(512 + side * 70, 400 + layer * 26); g.scale(side, 1); g.rotate(-0.62 + i * 0.13 + layer * 0.06);
    const length = 390 - i * 24 - layer * 78;
    poly(g, [[0, -20], [length * 0.8, -24], [length, 2], [length * 0.78, 22], [0, 20]], [PAPER, main, PAPER][layer], INK, 7);
    g.restore();
  }
  poly(g, [[430, 360], [594, 360], [612, 520], [560, 620], [600, 700], [512, 660], [424, 700], [464, 620], [412, 520]], "#24242c", PAPER, 10);
  poly(g, [[440, 250], [530, 205], [610, 240], [640, 300], [590, 290], [612, 350], [560, 320], [580, 400], [444, 400]], PAPER, INK, 10);
  poly(g, [[590, 262], [680, 290], [700, 350], [668, 372], [660, 326], [592, 312]], "#f2b01e", INK, 8);   // מקור
  poly(g, [[530, 262], [582, 270], [552, 292]], main, INK, 7);
}
function drawLion(g) {
  for (const [radius, color, turn] of [[300, main, 0], [252, "#e08a1e", 0.11], [205, "#8a4a14", 0.22]]) {   // רעמה בשכבות
    const points = [];
    for (let i = 0; i < 36; i++) {
      const a = turn + i / 36 * Math.PI * 2, r = i % 2 ? radius * 0.7 : radius * (0.95 + 0.08 * Math.sin(i * 3));
      points.push([512 + Math.cos(a) * r, 420 + Math.sin(a) * r]);
    }
    poly(g, points, color, INK, 9);
  }
  poly(g, [[408, 300], [616, 300], [656, 420], [600, 540], [512, 600], [424, 540], [368, 420]], "#e6a94a", INK, 10);
  both(g, [[400, 310], [370, 225], [455, 275]], "#e6a94a", INK, 10);                  // אוזניים
  both(g, [[410, 372], [494, 408], [478, 424], [428, 418]], PAPER, INK, 8);          // עיניים
  both(g, [[402, 352], [500, 396], [497, 376], [412, 332]], INK);                     // גבות זועמות
  poly(g, [[470, 455], [554, 455], [512, 500]], INK);
  poly(g, [[512, 500], [592, 520], [566, 592], [512, 612], [458, 592], [432, 520]], "#3a0a0c", INK, 10);   // פה שואג
  both(g, [[448, 522], [478, 528], [465, 570]], PAPER, INK, 4);
  both(g, [[468, 592], [488, 556], [500, 600]], PAPER, INK, 4);
}
function drawWolf(g) {
  both(g, [[512, 250], [390, 270], [290, 120], [270, 330], [190, 470], [300, 470], [235, 560], [360, 550], [430, 640], [512, 700]], "#c9ccd4", INK, 12);
  both(g, [[318, 185], [372, 268], [312, 315]], main);                                 // אוזניים
  both(g, [[512, 270], [420, 300], [330, 420], [430, 450], [512, 540]], "#7d818d", INK, 6);
  both(g, [[370, 385], [478, 432], [462, 456], [400, 440]], "#ffcf2e", INK, 9);        // עיניים
  both(g, [[428, 404], [440, 449], [452, 412]], INK);
  poly(g, [[512, 430], [556, 530], [590, 590], [512, 640], [434, 590], [468, 530]], PAPER, INK, 9);
  poly(g, [[478, 540], [546, 540], [512, 580]], INK);
  poly(g, [[452, 600], [512, 622], [572, 600], [545, 668], [512, 680], [479, 668]], "#3a0a0c", INK, 9);
  both(g, [[468, 610], [488, 614], [480, 650]], PAPER);
}

/* הדפס שלם: קרניים, הציור, שם בקשת, סרט עם העיר ושחיקה של דפוס */
function emblem(kind, size = 1024) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"); g.scale(size / 1024, size / 1024);
  g.save(); g.translate(512, 430);
  for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); poly(g, [[0, 0], [470, -34], [470, 34]], i % 2 ? main : second); }
  g.restore();
  g.globalCompositeOperation = "destination-in";         // הקרניים נשארות בתוך עיגול
  g.beginPath(); g.arc(512, 430, 360, 0, 7); g.fill();
  g.globalCompositeOperation = "source-over";
  g.lineWidth = 22; g.strokeStyle = PAPER; g.beginPath(); g.arc(512, 430, 366, 0, 7); g.stroke();
  g.lineWidth = 14; g.strokeStyle = INK; g.beginPath(); g.arc(512, 430, 346, 0, 7); g.stroke();
  EMBLEMS[kind](g);

  const name = look.print.trim() || "אולטראס", letters = [...name];
  if (/[א-ת]/.test(name)) letters.reverse();             // עברית נכתבת מימין לשמאל
  g.font = `900 ${letters.length > 9 ? 80 : 104}px "Segoe UI Black", Arial`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.direction = "ltr";
  const widths = letters.map(l => g.measureText(l).width + 8), radius = 415;
  let angle = -Math.PI / 2 - widths.reduce((a, b) => a + b) / 2 / radius;
  letters.forEach((letter, i) => {
    angle += widths[i] / 2 / radius;
    g.save(); g.translate(512 + Math.cos(angle) * radius, 478 + Math.sin(angle) * radius); g.rotate(angle + Math.PI / 2);
    g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(letter, 0, 0);
    g.lineWidth = 10; g.strokeStyle = main; g.strokeText(letter, 0, 0);
    g.fillStyle = PAPER; g.fillText(letter, 0, 0); g.restore();
    angle += widths[i] / 2 / radius;
  });

  both(g, [[190, 760], [60, 735], [105, 810], [55, 885], [210, 875]], second, INK, 10);   // זנבות הסרט
  poly(g, [[160, 720], [512, 752], [864, 720], [864, 850], [512, 882], [160, 850]], main, PAPER, 14);
  g.direction = "rtl"; g.fillStyle = PAPER; g.font = `900 92px "Segoe UI Black", Arial`;
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(CITY[team], 512, 804, 620); g.fillText(CITY[team], 512, 804, 620);
  g.direction = "ltr"; g.font = `900 78px Impact, "Arial Black"`;
  g.strokeText("★ ULTRAS ★", 512, 950); g.fillText("★ ULTRAS ★", 512, 950);

  g.globalCompositeOperation = "destination-out";        // נקודות שחיקה, כמו הדפס על בד
  g.beginPath();
  for (let i = 0; i < 2600; i++) g.rect((i * 487.3) % 1024, (i * 251.9 + i * i * 0.37) % 1024, 2 + i % 3, 2 + i % 2);
  g.globalAlpha = 0.55; g.fill();
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  return c;
}
/* חולצות מוכנות: x ו־y במטרים על הגוף (0,0 = מרכז החזה), arm = שרוול. מחזיר איזה צבע מהרשימה */
const DARK = "#151515";
const DESIGNS = {
  "הקלאסית": { colors: [DARK], at: () => 0, gl: "0" },
  "שרוולים": { colors: [DARK, main], at: (x, y, arm) => arm ? 1 : 0, gl: "arm ? 1 : 0" },
  "הקבוצתית": { colors: [main, second], at: (x, y, arm) => arm ? 1 : 0, gl: "arm ? 1 : 0" },
  "חצי חצי": { colors: [main, second === DARK ? DARK : second], at: x => x > 0 ? 1 : 0, gl: "x > 0. ? 1 : 0" },
  "פס חזה": { colors: [DARK, main, second], at: (x, y, arm) => arm || Math.abs(y + 0.03) > 0.075 ? 0 : Math.abs(y + 0.03) > 0.055 ? 2 : 1,
    gl: "arm || abs(y + .03) > .075 ? 0 : abs(y + .03) > .055 ? 2 : 1" },
  "אלכסון": { colors: [main, second], at: (x, y, arm) => !arm && Math.abs(x - y * 0.8 - 0.02) < 0.055 ? 1 : 0,
    gl: "!arm && abs(x - y * .8 - .02) < .055 ? 1 : 0" },
  "טבעות": { colors: [main, second], at: (x, y, arm) => Math.floor(((arm ? x : y) + 3) / 0.07) % 2, gl: "int(mod(floor(((arm ? x : y) + 3.) / .07), 2.))" },
  "פסים": { colors: [main, second], at: x => Math.floor((x + 3.03) / 0.06) % 2, gl: "int(mod(floor((x + 3.03) / .06), 2.))" },
  "הסוואה": { colors: [DARK, main, "#4a4d55"], at: (x, y) => {
    const n = Math.sin(x * 31 + Math.sin(y * 23) * 1.7) + Math.sin(y * 37 + Math.sin(x * 27) * 1.9);
    return n > 0.75 ? 1 : n < -0.8 ? 2 : 0; }, gl: "camo(x, y)" }
};
if (!DESIGNS[look.design]) look.design = "הקלאסית";
let badgeArt = null, badgeKey = "", badgeSmall = null;
function shrink(picture) {
  const c = document.createElement("canvas"); c.width = c.height = 120;
  const g = c.getContext("2d"), k = 120 / Math.max(picture.width, picture.height); g.imageSmoothingQuality = "high";
  g.drawImage(picture, (120 - picture.width * k) / 2, (120 - picture.height * k) / 2, picture.width * k, picture.height * k);
  return c;
}
function badge() {                                       // הסמל שנבחר, מצויר פעם אחת
  if (logo) {
    if (badgeKey !== look.logo) { badgeSmall = shrink(logo); badgeKey = look.logo; }
    return logo;
  }
  if (!EMBLEMS[look.emblem]) return null;
  const key = look.emblem + "|" + look.print;
  if (key !== badgeKey) { badgeArt = emblem(look.emblem, 2048); badgeKey = key; badgeSmall = shrink(badgeArt); }
  return badgeArt;
}
let logo = null;
function loadLogo() {
  if (!look.logo) { logo = null; return Promise.resolve(); }
  const image = new Image(); image.src = look.logo;
  return image.decode().then(() => { logo = image; }, () => { logo = null; });
}
/* ---------- צביעת הבגדים על תמונת הדמות ---------- */
const SIZE = DEVICE.skin;                                       // רזולוציה מלאה של התמונה המקורית
const SHIRT = 1, PANTS = 2, SHOES = 3, WAIST = 4, HAND = 5;
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

/* לפי העצם שמזיזה כל משולש יודעים אם הוא חולצה, מכנסיים, נעל או יד */
function regionOf(bone) {
  if (/Hand|Finger/.test(bone)) return HAND;
  if (/Foot|Toe/.test(bone)) return SHOES;
  if (/Thigh|Calf/.test(bone)) return PANTS;
  if (/Pelvis/.test(bone)) return WAIST;
  if (/Spine|Clavicle|UpperArm|Forearm|UpArm|ForeArm/.test(bone)) return SHIRT;
  return 0;
}

function triangles(model) {
  const list = [], v = new THREE.Vector3();
  model.updateMatrixWorld(true);
  model.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    const g = mesh.geometry, pos = g.attributes.position, uv = g.attributes.uv;
    const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const mats = [].concat(mesh.material);
    const groups = g.groups.length ? g.groups : [{ start: 0, count: pos.count, materialIndex: 0 }];
    for (const group of groups) {
      const material = mats[group.materialIndex].name, isHead = /head/i.test(material);
      if (!isHead && !/body/i.test(material)) continue;
      for (let i = group.start; i < group.start + group.count; i += 3) {
        const weight = {}, p = [], t = [];
        for (let k = i; k < i + 3; k++) {
          const n = g.index ? g.index.getX(k) : k;
          for (const axis of ["getX", "getY", "getZ", "getW"]) {
            const bone = si[axis](n);
            weight[bone] = (weight[bone] || 0) + sw[axis](n);
          }
          p.push(v.fromBufferAttribute(pos, n).applyMatrix4(mesh.matrixWorld).toArray());
          t.push([uv.getX(n) * SIZE, (1 - uv.getY(n)) * SIZE]);
        }
        const top = Object.keys(weight).reduce((a, b) => weight[a] > weight[b] ? a : b);
        const bone = mesh.skeleton.bones[top].name;
        list.push({ region: isHead ? 0 : regionOf(bone), arm: /Arm/i.test(bone) || /Hand/.test(bone), head: isHead, p, t });
      }
    }
  });
  return list;
}

/* מציירים מפה: לכל נקודה בתמונה, לאיזה פריט לבוש היא שייכת */
function regionMap(tris) {
  const map = new Uint8Array(SIZE * SIZE);
  for (const { region, t: [[ax, ay], [bx, by], [cx, cy]] } of tris) {
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (!region || !det) continue;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy)) - 1); y <= Math.min(SIZE - 1, Math.max(ay, by, cy) + 1); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1); x <= Math.min(SIZE - 1, Math.max(ax, bx, cx) + 1); x++) {
        const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det;
        const w = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det;
        if (u >= -0.03 && w >= -0.03 && u + w <= 1.03) map[y * SIZE + x] = region;
      }
  }
  return map;
}

/* לכל נקודה בתמונת הבגד: איפה היא על הגוף (בעשיריות מילימטר), ואם היא שרוול, חזה או גב */
const ARM = 1, FRONT = 2, BACK = 4;
function bodyMap(tris, center, open) {
  const at = new Int16Array(SIZE * SIZE * 4);
  for (const { region, head, arm, p, t: [[ax, ay], [bx, by], [cx, cy]] } of tris) {
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (head || !det) continue;
    const z = (p[0][2] + p[1][2] + p[2][2]) / 3;
    const nz = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]);
    const flags = (arm ? ARM : 0) | (region === SHIRT && z >= 0 && nz > 0 && !open ? FRONT : 0) | (region === SHIRT && z <= 0.02 && nz < 0 ? BACK : 0);
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy)) - 1); y <= Math.min(SIZE - 1, Math.max(ay, by, cy) + 1); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1); x <= Math.min(SIZE - 1, Math.max(ax, bx, cx) + 1); x++) {
        const a = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det, b = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det, c = 1 - a - b;
        if (a < -0.03 || b < -0.03 || c < -0.03) continue;
        const n = (y * SIZE + x) * 4;
        at[n] = (a * p[0][0] + b * p[1][0] + c * p[2][0]) * 1e4;
        at[n + 1] = (a * p[0][1] + b * p[1][1] + c * p[2][1] - center) * 1e4;
        at[n + 2] = flags;
      }
  }
  return at;
}

/* בדמות הראשונה מדדנו ביד איפה כל בגד בתמונה (בגודל 800), וזה מדויק יותר */
function measured(data) {
  const map = new Uint8Array(SIZE * SIZE), unit = SIZE / 800;
  const fill = (region, x1, y1, x2, y2, skinToo) => {
    for (let y = Math.round(y1 * unit); y < Math.round(y2 * unit); y++)
      for (let x = Math.round(x1 * unit); x < Math.round(x2 * unit); x++) {
        const i = (y * SIZE + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2], max = Math.max(r, g, b);
        const bright = (r + g + b) / 3 >= 8;                             // לא הרקע השחור
        if (bright && (skinToo || (max - Math.min(r, g, b)) / max <= 0.22)) map[y * SIZE + x] = region;   // צבע עז בנעל הוא עור
      }
  };
  fill(SHIRT, 256, 18, 544, 692, true); fill(SHIRT, 0, 350, 250, 498, true); fill(SHIRT, 550, 350, 800, 498, true);
  fill(PANTS, 0, 0, 245, 200, true); fill(PANTS, 555, 0, 800, 200, true);
  fill(SHOES, 163, 560, 256, 692); fill(SHOES, 163, 692, 338, 800); fill(SHOES, 544, 560, 637, 692); fill(SHOES, 462, 692, 637, 800);
  return map;
}
function lightness(data, map) {
  const lights = [0, 0, 0, 0], counts = [0, 0, 0, 0];
  for (let n = 0; n < map.length; n += 5) if (map[n]) { lights[map[n]] += data[n * 4] + data[n * 4 + 1] + data[n * 4 + 2]; counts[map[n]]++; }
  return lights.map((l, i) => l / (counts[i] || 1) / 3);   // בהירות ממוצעת של כל פריט, כדי לשמור קפלים
}

const chroma = (r, g, b) => { const s = r + g + b || 1; return [r / s, g / s]; };
function average(data, map, region) {
  const sum = [0, 0, 0]; let n = 0;
  for (let i = 0; i < map.length; i += 7) if (map[i] === region) { sum[0] += data[i * 4]; sum[1] += data[i * 4 + 1]; sum[2] += data[i * 4 + 2]; n++; }
  return sum.map(c => c / (n || 1));
}

/* שיער: בכל הדמויות הפנים יושבות באותו מקום בתמונה. בודקים כמה כל נקודה כהה מהעור, ומקבלים מעבר רך בקו השיער */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function blurred(values, radius) {                 // ממוצע של הסביבה
  let from = values;
  for (const [step, line] of [[1, SIZE], [SIZE, 1]]) {
    const to = new Float32Array(SIZE * SIZE);
    for (let k = 0; k < SIZE; k++) {
      let sum = 0; const at = i => from[k * line + Math.min(SIZE - 1, Math.max(0, i)) * step];
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < SIZE; i++) { to[k * line + i * step] = sum / (radius * 2 + 1); sum += at(i + radius + 1) - at(i - radius); }
    }
    from = to;
  }
  return from;
}
function hairMap(data) {
  const light = new Float32Array(SIZE * SIZE);
  for (let n = 0; n < light.length; n++) light[n] = (data[n * 4] + data[n * 4 + 1] + data[n * 4 + 2]) / 3;
  const around = blurred(light, Math.round(14 * SIZE / 2048)), weight = new Float32Array(SIZE * SIZE);
  let skin = 0, count = 0;                          // בהירות הלחיים
  for (let y = 0.33; y < 0.37; y += 0.002) for (const x of [0.41, 0.42, 0.58, 0.59]) { skin += light[(y * SIZE | 0) * SIZE + (x * SIZE | 0)]; count++; }
  skin /= count;
  for (let n = 0; n < weight.length; n++) {
    const x = Math.abs((n % SIZE) / SIZE - 0.5), y = (n / SIZE | 0) / SIZE;
    const face = smooth(0.17, 0.15, x) * smooth(0.19, 0.215, y);           // גבות, עיניים ופנים
    const zone = (1 - face) * smooth(0.52, 0.47, y);
    if (zone) weight[n] = zone * smooth(0.8, 0.55, (light[n] * 0.4 + around[n] * 0.6) / skin);
  }
  return { weight, around };
}
/* מפרידים עור מבד, ומחליטים אם אזור המותן הוא חולצה או מכנסיים */
function refine(data, map, covered, neck) {   // covered: שרוולים ומכנסיים ארוכים, רק בצוואר (neck) יש עור לשמור עליו
  const skin = average(data, map, HAND), shirt = average(data, map, SHIRT), pants = average(data, map, PANTS);
  const tone = chroma(...skin), light = skin[0] + skin[1] + skin[2];
  const far = (i, c) => (data[i] - c[0]) ** 2 + (data[i + 1] - c[1]) ** 2 + (data[i + 2] - c[2]) ** 2;
  for (let n = 0; n < map.length; n++) {
    if (!map[n]) continue;
    const i = n * 4, r = data[i], g = data[i + 1], b = data[i + 2], sum = r + g + b;
    const [cr, cg] = chroma(r, g, b);
    if (map[n] === SHOES) continue;
    if (map[n] === HAND && covered && !neck && far(i, shirt) < far(i, skin)) { map[n] = SHIRT; continue; }   // חפת של ז'קט
    if (map[n] === HAND || (!(covered && !(neck && neck[n])) && Math.hypot(cr - tone[0], cg - tone[1]) < 0.028 && sum > light * 0.55 && sum < light * 1.5)) map[n] = 0;
    else if (map[n] === WAIST) map[n] = far(i, shirt) < far(i, pants) ? SHIRT : PANTS;
  }
  return lightness(data, map);
}

/* ---------- צביעה בכרטיס המסך: כל החלפה מיידית, והבד מצויר ב־4096 נקודות ---------- */
const GLSL = `
precision highp float; precision highp int; precision highp isampler2D;
in vec2 vUv; out vec4 color;
const float SIZE = ${SIZE}.;
float grey(vec3 c) { return (c.r + c.g + c.b) / 3.; }
vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
vec3 dye(vec3 c, vec3 tint, float around, float darkest) { return tint * clamp(.3 + .7 * grey(c) / (around + .016), darkest, 1.75); }
`;
const layerScene = new THREE.Scene(), layerCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const layerQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); layerQuad.frustumCulled = false; layerScene.add(layerQuad);
function layer(size, uniforms, code) {             // תמונה שכרטיס המסך מצייר לתוכה
  const target = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, encoding: THREE.sRGBEncoding, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: renderer.capabilities.getMaxAnisotropy() });
  const material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
    vertexShader: "out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: GLSL + code });
  let last = "";
  return { texture: target.texture, target, paint(key, values) {
    if (key === last) return;                        // לא השתנה כלום בשכבה הזאת
    last = key;
    for (const k in values) material.uniforms[k].value = values[k];
    layerQuad.material = material;
    renderer.setRenderTarget(target); renderer.render(layerScene, layerCamera); renderer.setRenderTarget(null);
  } };
}
const V = () => new THREE.Vector3();
function makeLayers(bodySize, headSize = bodySize, strandSize = headSize / 2) {
if (DEVICE.light) { const k = DEVICE.layer; bodySize = Math.max(256, bodySize * k); headSize = Math.max(256, headSize * k); strandSize = Math.max(64, strandSize * k); }
const bodyLayer = layer(bodySize, { uBody: null, uMask: null, uAt: null, uArt: null, uTone: V(), uShirt: [V(), V(), V()], uPants: V(), uShoes: V(), uLight: V(), uDesign: 0, uFront: V(), uBack: V() }, `
uniform sampler2D uBody, uMask, uArt; uniform isampler2D uAt;
uniform vec3 uTone, uShirt[3], uPants, uShoes, uLight, uFront, uBack; uniform int uDesign;
int camo(float x, float y) {
  float n = sin(x * 31. + sin(y * 23.) * 1.7) + sin(y * 37. + sin(x * 27.) * 1.9);
  return n > .75 ? 1 : n < -.8 ? 2 : 0;
}
int pattern(float x, float y, bool arm) {
  ${Object.values(DESIGNS).map((d, i) => `if (uDesign == ${i}) return ${d.gl};`).join("\n  ")}
  return 0;
}
vec4 art(vec2 p, vec3 place, float side, float lod) {     // place: מרכז וגודל במטרים
  if (place.z <= 0.) return vec4(0.);
  vec2 q = vec2((p.x - place.x) * side, place.y - p.y) / place.z + .5;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return vec4(0.);
  return textureLod(uArt, q, lod);
}
void main() {
  vec2 uv = vec2(vUv.x, 1. - vUv.y), st = uv * SIZE - .5;
  vec3 src = texture(uBody, uv).rgb; vec4 m = texture(uMask, uv);
  ivec4 here = texelFetch(uAt, clamp(ivec2(uv * SIZE), ivec2(0), ivec2(SIZE) - 1), 0);
  vec2 p = vec2(0.); float total = 0.;                    // מיקום חלק בין הנקודות, בלי לערבב חלקי בד שונים
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec4 near = texelFetch(uAt, clamp(ivec2(floor(st)) + ivec2(i, j), ivec2(0), ivec2(SIZE) - 1), 0);
    vec2 f = abs(vec2(1 - i, 1 - j) - fract(st));
    if (distance(vec2(near.xy), vec2(here.xy)) < 150.) { p += vec2(near.xy) * f.x * f.y; total += f.x * f.y; }
  }
  p = (total > 0. ? p / total : vec2(here.xy)) / 1e4;
  float step_ = max(length(dFdx(p)), length(dFdy(p))) * float(textureSize(uArt, 0).x);
  float lum = grey(src);
  vec3 cloth = uShirt[pattern(p.x, p.y, (here.z & 1) != 0)] * clamp(.55 + .45 * lum / uLight.x, .82, 1.1);
  vec4 a = vec4(0.);
  if ((here.z & 4) != 0) a = art(p, uBack, -1., clamp(log2(step_ / max(uBack.z, .01)), 0., 4.));
  else if ((here.z & 2) != 0) a = art(p, uFront, 1., clamp(log2(step_ / max(uFront.z, .01)), 0., 5.));
  cloth = a.rgb + cloth * (1. - a.a);
  vec3 c = src * uTone * max(0., 1. - m.r - m.g - m.b) + cloth * m.r
    + uPants * min(1.3, .35 + .65 * lum / uLight.y) * m.g + uShoes * min(1.3, .35 + .65 * lum / uLight.z) * m.b;
  color = vec4(toLinear(clamp(c, 0., 1.)), 1.);
}`);
const headLayer = layer(headSize, { uHead: null, uHair: null, uTone: V(), uTint: V(), uDye: false, uCap: false, uKind: 0, uMain: V(), uSecond: V() }, `
uniform sampler2D uHead, uHair; uniform vec3 uTone, uTint, uMain, uSecond; uniform bool uDye, uCap; uniform int uKind;
vec4 veil(vec2 q) {                                       // מסכה: בד שנצבע על הפנים עצמן, ולכן זז איתן
  if (uKind == 0 || (q.x < .19 && q.y > .58) || (q.x < .38 && q.y > .8)) return vec4(0.);   // שם שמורות העיניים והפה
  float side = abs(q.x - .5);
  if (uKind == 3) {                                       // גרב
    float eyes = pow(side / .135, 4.) + pow((q.y - .268) / .036, 4.);
    return vec4(eyes < 1.5 ? vec3(.17, .17, .2) : vec3(.086, .086, .1), smoothstep(.97, 1.03, eyes));
  }
  float edge = .312 + .12 * smoothstep(.13, .22, side) + .012 * smoothstep(0., .05, side);   // מעל האף, ומתחת לאוזניים
  vec3 c = uKind == 1 ? (q.y < edge + .006 ? vec3(.19, .19, .21) : vec3(.086, .086, .1)) : mod(floor((q.y - edge) / .03), 2.) > .5 ? uSecond : uMain;
  return vec4(c, smoothstep(edge - .0005, edge + .0005, q.y));
}
void main() {
  vec2 uv = vec2(vUv.x, 1. - vUv.y);
  vec3 c = texture(uHead, uv).rgb; vec2 hair = texture(uHair, uv).rg;     // כמה זה שיער, וכמה בהירה הסביבה
  if (uCap && ((uv.y < .245 && abs(uv.x - .5) > .19) || (uv.y > .7 && uv.x > .2))) { color = vec4(toLinear(c), 1.); return; }   // הכובע של בחור 7 הוא לא שיער
  c *= mix(uTone, vec3(1.), hair.r);
  if (uDye) c = mix(c, dye(c, uTint, hair.g, .4), hair.r);
  vec4 v = veil(uv);
  c = mix(c, v.rgb * (mod(floor(uv.y * 2048.), 6.) < 2. ? .86 : 1.), v.a);
  color = vec4(toLinear(clamp(c, 0., 1.)), 1.);
}`);
const strandLayer = layer(strandSize, { uHair: null, uTint: V(), uDye: false, uAround: 0.2 }, `
uniform sampler2D uHair; uniform vec3 uTint; uniform bool uDye; uniform float uAround;
void main() {
  vec4 c = texture(uHair, vec2(vUv.x, 1. - vUv.y));
  color = vec4(toLinear(clamp(uDye ? dye(c.rgb, uTint, uAround, .78) : c.rgb, 0., 1.)), c.a);
}`);
return { body: bodyLayer, head: headLayer, strands: strandLayer };
}
function rawTexture(data, format = THREE.RGBAFormat, type = THREE.UnsignedByteType) {
  const t = new THREE.DataTexture(data, SIZE, SIZE, format, type);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

let artTexture = null, artKey = null;
function artwork(textColor) {                       // הסמל, או רק השם כשבוחרים "בלי"
  const picture = badge(), name = look.print.trim();
  const key = logo ? "file" + look.logo.length + look.logo.slice(-40) : picture ? badgeKey : name + textColor;
  if (key !== artKey) {
    const c = document.createElement("canvas"); c.width = c.height = 2048;
    const g = c.getContext("2d");
    if (picture) {
      const k = 2048 / Math.max(picture.width, picture.height);
      g.drawImage(picture, (2048 - picture.width * k) / 2, (2048 - picture.height * k) / 2, picture.width * k, picture.height * k);
    } else {
      g.fillStyle = textColor; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl"; g.font = "900 460px Arial";
      g.fillText(name, 1024, 1024, 2000);
    }
    artTexture?.dispose();
    artTexture = new THREE.CanvasTexture(c); artTexture.flipY = false; artTexture.premultiplyAlpha = true;
    artTexture.minFilter = THREE.LinearMipmapLinearFilter; artKey = key;
  }
  return { texture: artTexture, picture: !!picture, key };
}

/* מלביש דמות לפי look. לכל דמות אפשר לתת look אחר */
function paintPerson(person, look) {
  const { id, skin, light, layers } = person;
  const vec = c => new THREE.Vector3(...c), share = hex => vec(rgb(hex).map(c => c / 255));
  const tone = vec(SKIN[look.skin] || SKIN["טבעי"]), hair = HAIR[look.hairColor], tint = vec((hair || [0, 0, 0]).map(c => c / 255));
  const colors = look.colors || DESIGNS[look.design].colors, bright = rgb(colors[0]).reduce((a, b) => a + b) > 450;
  const art = look.art || artwork(bright ? "#151515" : "#ffffff"), up = 1.78 * 0.01;
  layers.body.paint([id, look.skin, look.design, look.pants, look.shoes, art.key, !!look.plain, look.colors].join("|"), {
    uBody: skin.body, uMask: skin.mask, uAt: skin.at, uArt: art.texture, uTone: tone, uDesign: Object.keys(DESIGNS).indexOf(look.design),
    uShirt: [0, 1, 2].map(i => share(colors[i] || colors[0])), uPants: share(look.pants), uShoes: share(look.shoes),
    uLight: vec([1, 2, 3].map(i => (light[i] || 128) / 255)),
    uBack: look.plain ? vec([0, 0, 0]) : art.picture ? vec([0, 0, 0.34]) : vec([0, 0.02, 0.3]),              // גדול בגב
    uFront: look.plain ? vec([0, 0, 0]) : art.picture ? vec([0.075, up, 0.11]) : vec([0, 0, 0.22])            // קטן בצד החזה
  });
  layers.head.paint([id, look.skin, look.hairColor, look.mask].join("|"), {
    uHead: skin.head, uHair: skin.hair, uTone: tone, uTint: tint, uDye: !!hair, uCap: id === 6,
    uKind: Math.max(0, ["בלי", "שחורה", "בצבעי הקבוצה", "גרב"].indexOf(look.mask)), uMain: share(main), uSecond: share(second)
  });
  return { tint, hair };
}
function outfit(person, look) { person.masked = !!look.mask && look.mask !== "בלי";
  const { id, lashes, model, base, glasses, layers } = person, { scarfMat, capGroup, capMat } = person.extras, { tint, hair } = paintPerson(person, look);
  if (lashes) {                                     // שכבת השיער השקופה
    layers.strands.paint(id + look.hairColor, { uHair: lashes.texture, uTint: tint, uDye: !!hair, uAround: lashes.around / 255 });
    lashes.material.visible = look.mask !== "גרב" && !lashes.messy;   // הגרב מכסה את השיער
  }
  const tall = HEIGHT[look.height] || 1, wide = BUILD[look.build] || 1;
  model.scale.set(base * tall * wide, base * tall, base * tall * wide);
  glasses.group.visible = look.glasses === "ראייה" || look.glasses === "שמש";
  glasses.lens.opacity = look.glasses === "שמש" ? 0.92 : 0.12;

  scarfMat.visible = look.scarf !== "בלי";
  if (scarfMat.visible) paintScarf(scarfMat, look.scarf);
  capGroup.visible = look.cap !== "בלי";
  if (capGroup.visible) capMat.color.set(look.cap).convertSRGBToLinear();
}

/* הצעיף: פסים בשני צבעים וסריגה */
function paintScarf(scarfMat, color) {
  const c = scarfMat.map.image, g = c.getContext("2d"), other = color === main ? second : main;
  for (let y = 0; y < 256; y++) {
    g.fillStyle = Math.floor(y / 32) % 2 ? other : color; g.fillRect(0, y, 64, 1);
    if (y % 4 < 1) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, 64, 1); }
  }
  scarfMat.map.needsUpdate = true;
}
/* קצה של צעיף ששוכב על החזה, לפי צורת הגוף */
function scarfTail(tris, x, top, length) {
  const steps = 12, half = 0.036, points = [], uv = [], index = [];
  const surface = (px, py) => {
    let z = -1;
    for (const { head, p: [a, b, c] } of tris) {
      const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      if (head || !det) continue;
      const u = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / det, w = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / det;
      if (u >= 0 && w >= 0 && u + w <= 1) z = Math.max(z, u * a[2] + w * b[2] + (1 - u - w) * c[2]);
    }
    return z;
  };
  let last = null;
  for (let i = 0; i <= steps; i++) {
    const y = top - length * i / steps;
    let z = Math.max(surface(x - half, y), surface(x, y), surface(x + half, y));
    if (z < 0) z = last ?? 0.08;
    if (last !== null) z = Math.max(z, last - 0.012);    // בד תלוי, לא נדבק לכל שקע
    last = z;
    for (const [dx, dz] of [[-half, 0.012], [half, 0.012], [half, 0.001], [-half, 0.001]]) { points.push(x + dx, y, z + dz); uv.push(dx > 0 ? 1 : 0, i / steps); }
    if (i) for (let k = 0; k < 4; k++) { const a = (i - 1) * 4 + k, b = (i - 1) * 4 + (k + 1) % 4; index.push(a, a + 4, b, b, a + 4, b + 4); }
  }
  const e = steps * 4; index.push(e, e + 2, e + 1, e, e + 3, e + 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(index); geo.computeVertexNormals();
  return geo;
}

/* צעיף וכובע: צורות שמחוברות לעצמות, וזזות יחד עם הדמות */
function accessories(model, tris) {
  model.updateMatrixWorld(true);
  const at = name => model.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  const knit = document.createElement("canvas"); knit.width = 64; knit.height = 256;
  const wool = new THREE.CanvasTexture(knit); wool.encoding = THREE.sRGBEncoding; wool.wrapS = wool.wrapT = THREE.RepeatWrapping;
  const scarfMat = new THREE.MeshStandardMaterial({ roughness: 1, map: wool, side: THREE.DoubleSide });
  const capMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const scarf = new THREE.Group(), capGroup = new THREE.Group();
  const add = (parent, geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  const ringGeo = new THREE.TorusGeometry(0.074, 0.026, 12, 36), ringUv = ringGeo.attributes.uv;
  for (let i = 0; i < ringUv.count; i++) ringUv.setXY(i, ringUv.getY(i), ringUv.getX(i) * 2);   // הפסים לרוחב הצעיף
  add(scarf, ringGeo, scarfMat, 0, 0.005, 0.005).rotation.x = Math.PI / 2 + 0.25;
  const neck = at("Bip01_Neck");
  scarf.position.copy(neck);
  const tails = new THREE.Group();                       // שני הקצוות בצד אחד, כדי לא להסתיר את הסמל
  add(tails, scarfTail(tris, -0.05, neck.y - 0.01, 0.34), scarfMat, 0, 0, 0);
  add(tails, scarfTail(tris, -0.078, neck.y - 0.03, 0.25), scarfMat, 0, 0, 0.008);
  const head = at("Bip01_Head");
  add(capGroup, new THREE.SphereGeometry(0.108, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), capMat, 0, 0, 0).scale.set(1, 0.85, 1.14);
  add(capGroup, new THREE.CylinderGeometry(0.075, 0.075, 0.012, 24, 1, false, -Math.PI / 2, Math.PI), capMat, 0, 0.004, 0.11);
  capGroup.position.set(head.x, head.y + 0.115, head.z + 0.018);
  const glasses = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.35, metalness: 0.5 });
  const lens = new THREE.MeshStandardMaterial({ color: 0x06080a, roughness: 0.1, envMapIntensity: 0.25, transparent: true, opacity: 0.12, depthWrite: false });
  for (const x of [-0.033, 0.033]) {
    add(glasses, new THREE.TorusGeometry(0.022, 0.0022, 8, 28), frame, x, 0, 0).scale.y = 0.75;
    add(glasses, new THREE.CircleGeometry(0.022, 28), lens, x, 0, 0).scale.y = 0.75;
    add(glasses, new THREE.BoxGeometry(0.0025, 0.0025, 0.1), frame, x * 2.15, 0.003, -0.05);
  }
  add(glasses, new THREE.BoxGeometry(0.022, 0.0025, 0.0025), frame, 0, 0.004, 0);
  /* המשקפיים יושבים על העיניים של הפנים האלה, לא על גובה ממוצע */
  const eyes = model.getObjectByName("Bip01_LEye") && model.getObjectByName("Bip01_REye") ? [at("Bip01_LEye"), at("Bip01_REye")] : null;
  if (eyes) glasses.position.set((eyes[0].x + eyes[1].x) / 2, (eyes[0].y + eyes[1].y) / 2, (eyes[0].z + eyes[1].z) / 2 + 0.024); else glasses.position.set(head.x, head.y + 0.081, head.z + 0.114);
  scene.add(scarf, tails, capGroup, glasses);
  model.getObjectByName("Bip01_Spine2").attach(tails);
  model.getObjectByName("Bip01_Neck").attach(scarf);
  model.getObjectByName("Bip01_Head").attach(capGroup);
  model.getObjectByName("Bip01_Head").attach(glasses);
  return { extras: { scarfMat, capGroup, capMat }, glasses: { group: glasses, lens } };
}

/* ---------- טעינה ---------- */
const DIR = "assets/rocketbox/";
/* צורות, דמויות ותאורה שמורות ארוזות (gz). פותחים אותן כאן, וכל השאר לא מרגיש הבדל */
{ const load = THREE.FileLoader.prototype.load; THREE.FileLoader.prototype.load = function (url, ok, ...rest) { return this.responseType === "arraybuffer" && /(^|\/)assets\/.*\.(fbx|bin|hdr)$/.test((this.path || "") + url) ? load.call(this, url + ".gz", b => { const u = new Uint8Array(b); ok(u[0] === 31 && u[1] === 139 ? fflate.gunzipSync(u).buffer : b); }, ...rest) : load.call(this, url, ok, ...rest); }; }
const manager = new THREE.LoadingManager();
const blank = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
manager.setURLModifier(url => /\.(tga|png|jpg)$/i.test(url) && !url.startsWith("data:") ? blank : url);
const fbx = new THREE.FBXLoader(manager);
/* בטלפון נטענות אותן תמונות בגרסה קטנה, מתיקיית phone */
/* כל סוג חומר עולה לכרטיס המסך עד חמישית שנייה בטעינה. לכן כל החומרים מקבלים את אותו מבנה: מה שאין לו תמונה מקבל נקודה לבנה */
const white_ = (r, g, b, color) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); if (color) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t; };
const PLAIN_ = { map: white_(255, 255, 255, true), normalMap: white_(128, 128, 255), roughnessMap: white_(255, 255, 255), metalnessMap: white_(255, 255, 255), emissiveMap: white_(255, 255, 255, true) }, simple_ = new Map();
function alike(root = scene) {
  const one = m => {
    if (!m || !m.isMeshStandardMaterial || Object.hasOwn(m, "onBeforeCompile")) return m;
    if (m.isMeshPhysicalMaterial && !m.transmission && !m.clearcoat && !m.sheen && !m.iridescence) { let p = simple_.get(m); if (!p) { p = new THREE.MeshStandardMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(p, m); p.envMapIntensity = m.envMapIntensity * Math.min(1, m.specularIntensity + 0.15); simple_.set(m, p); } m = p; }
    for (const k in PLAIN_) if (!m[k]) { m[k] = PLAIN_[k]; m.needsUpdate = true; } return m;
  };
  root.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
}
/* מכין את החומרים מאחורי הקלעים. הדף ממשיך לזוז, ומחכים עד שכרטיס המסך סיים */
async function warmUp(target = null) {
  alike(); const gl = renderer.getContext(); renderer.setRenderTarget(target); renderer.compile(scene, camera); renderer.setRenderTarget(null); await cardDone(gl);
}
async function cardDone(gl) { const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), end = performance.now() + 20000; gl.flush(); while (mark && performance.now() < end && gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED) await new Promise(r => setTimeout(r, 20)); if (mark) gl.deleteSync(mark); }
/* האור שחוזר מהקירות: מצלמים את החדר פעם אחת לכל הכיוונים, עם חומר פשוט שמוכן מהר */
async function lightAround(far, y) {
  const hidden = scene.children.filter(o => o.isGroup && o.getObjectByName("Bip01") && o.visible), old = [], copies = new Map(); hidden.forEach(o => { o.visible = false; });
  const flat = m => { if (!m?.isMeshStandardMaterial || Object.hasOwn(m, "onBeforeCompile")) return m; let c = copies.get(m); if (!c) { c = new THREE.MeshLambertMaterial({ map: m.map || PLAIN_.map, color: m.color.clone().multiplyScalar(1 - 0.35 * m.metalness), emissive: m.emissive, emissiveMap: m.emissiveMap || PLAIN_.emissiveMap, emissiveIntensity: m.emissiveIntensity, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, vertexColors: m.vertexColors, depthWrite: m.depthWrite, visible: m.visible }); copies.set(m, c); } return c; };
  scene.traverse(o => { if (o.material && !o.isSprite) { old.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(flat) : flat(o.material); } });
  const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(0.1, far, cube); eye.position.set(0, y, 0.4); scene.add(eye); renderer.shadowMap.needsUpdate = true;
  const mapping = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; eye.update(renderer, scene); renderer.toneMapping = mapping; scene.remove(eye);
  for (const [o, m] of old) o.material = m; for (const c of copies.values()) c.dispose(); hidden.forEach(o => { o.visible = true; });
  scene.environment = pm.fromCubemap(cube.texture).texture; pm.dispose(); cube.dispose(); renderer.shadowMap.needsUpdate = true; await cardDone(renderer.getContext());
}
function lightLoads() { renderer.debug.checkShaderErrors = new URLSearchParams(location.search).has("check"); renderer.capabilities.getMaxAnisotropy = (f => () => Math.min(DEVICE.sharp, f()))(renderer.capabilities.getMaxAnisotropy); }
THREE.DefaultLoadingManager.setURLModifier(url => {       // תמונות בפורמט קטן, ולמכשיר חלש גם צורות ותמונות קלות
  if (!/(^|\/)assets\/.*\.(jpg|gltf|(hdr|bin)(\.gz)?)$/.test(url)) return url; if (DEVICE.light && !/assets\/phone\//.test(url)) url = url.replace(/(^|\/)assets\//, "$1assets/phone/"); return url.replace(/\.jpg$/, ".webp");
});
const pictureLoader = new THREE.TextureLoader();
async function pixels(name) {                            // תמונה כמספרים, בגודל שהמכשיר מחזיק
  const img = (await pictureLoader.loadAsync(`${DIR}${name}.jpg`)).image, c = document.createElement("canvas"); c.width = c.height = SIZE; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, SIZE, SIZE);
  const data = new Uint8Array(g.getImageData(0, 0, SIZE, SIZE).data.buffer); c.width = c.height = 0; return data;
}
/* טלפון טוען דמות או שתיים בכל רגע, כדי לא למלא את הזיכרון */
let loading_ = 0; const line_ = []; const turn_in = () => loading_ < DEVICE.loads ? (loading_++, null) : new Promise(go => line_.push(go)), turn_out = () => { const next = line_.shift(); if (next) next(); else loading_--; };
function prepare({ tris, index, long, patterned, open, knitted, height, body, face, strands }) {
  const { weight, around } = hairMap(face), hair = new Uint8Array(SIZE * SIZE * 2);
  for (let n = 0; n < weight.length; n++) { hair[n * 2] = weight[n] * 255; hair[n * 2 + 1] = around[n]; }
  let sum = 0, count = 0;                                // בהירות ממוצעת של שכבת השיער
  if (strands) for (let i = 0; i < strands.length; i += 28) if (strands[i + 3] > 100) { sum += strands[i] + strands[i + 1] + strands[i + 2]; count++; }
  const map = index ? regionMap(tris) : measured(body);
  const neckline = knitted ? regionMap(tris.filter(t => t.region === SHIRT && !t.arm && t.p.every(v => v[1] > height * 0.76 && Math.abs(v[0]) < 0.1))) : null;
  const at = bodyMap(tris, height * 0.735, open);        // בחור 3: ז'קט פתוח, בלי סמל מקדימה
  if (index) for (let n = 0; n < map.length; n++) if (map[n] === SHOES && at[n * 4 + 1] / 1e4 + height * 0.735 > 0.09) map[n] = PANTS;   // שולי המכנסיים
  let light = index ? refine(body, map, long, neckline) : lightness(body, map);
  if (patterned) {                                       // משאירים רק את הקפלים, בלי הדוגמה
    for (let n = 0; n < map.length; n++) if (map[n] === SHIRT) {
      const i = n * 4, l = 120 * Math.pow(Math.max(4, (body[i] + body[i + 1] + body[i + 2]) / 3) / 120, 0.04);
      body[i] = body[i + 1] = body[i + 2] = l;
    }
    light = lightness(body, map);
  }
  const mask = new Uint8Array(SIZE * SIZE * 4);          // ערוץ לכל בגד
  for (let n = 0; n < map.length; n++) if (map[n] >= SHIRT && map[n] <= SHOES) mask[n * 4 + map[n] - 1] = 255;
  return { hair, strandLight: sum / 3 / (count || 1), at, light, mask, cloth: patterned ? body : null };
}
const workerCode = `const SIZE = ${SIZE}, SHIRT = 1, PANTS = 2, SHOES = 3, WAIST = 4, HAND = 5, ARM = 1, FRONT = 2, BACK = 4;
const chroma = ${chroma}; const smooth = ${smooth};
${[regionMap, bodyMap, measured, lightness, average, blurred, hairMap, refine, prepare].join("\n")}
onmessage = e => { const out = prepare(e.data); postMessage(out, [out.hair.buffer, out.at.buffer, out.mask.buffer]); };`;
const workerUrl = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }));
function prepareAside(input) {
  return new Promise((done, fail) => {
    const worker = new Worker(workerUrl);
    worker.onmessage = e => { worker.terminate(); done(e.data); };
    worker.onerror = e => { worker.terminate(); fail(new Error(e.message)); };
    worker.postMessage(input);
  });
}

/* תנועה ארוזה: ראש קצר שמתאר כל עצם, ואחריו המספרים. קטן פי ארבעים מהקובץ המקורי */
function unpackMove(b) {
  const n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n;
  return new THREE.AnimationClip("move", head.duration, head.tracks.map(([name, turn, k, t, v]) => { const times = Float32Array.from(new Uint16Array(b, at + t, k), x => x / 65535 * head.duration); return turn ? new THREE.QuaternionKeyframeTrack(name, times, Float32Array.from(new Int16Array(b, at + v, k * 4), x => x / 32767)) : new THREE.VectorKeyframeTrack(name, times, new Float32Array(b, at + v, k * 3)); }));
}
const clips = {};                                        // התנועות משותפות לכל הדמויות, טוענים פעם אחת
const motion = file => clips[file] || (clips[file] = fetch(DIR + file).then(async r => { if (!r.ok) throw new Error(file); return unpackMove(await r.arrayBuffer()); }).catch(e => { delete clips[file]; throw e; }));
const breath = () => new Promise(done => setTimeout(done));   // נותן למסך להמשיך לזוז בין שלבי הטעינה
const bases = {};
const loadBase = index => bases[index] || (bases[index] = (async () => { await turn_in(); try { return await makeBase(index); } finally { turn_out(); } })().catch(e => { delete bases[index]; throw e; }));
async function makeBase(index) {
  const [folder, code] = CHARACTERS[index];
  const strands = async () => { const [data, alpha] = await Promise.all([pixels(`${code}_opacity_color`), pixels(`${code}_opacity_alpha`)]); for (let i = 3; i < data.length; i += 4) data[i] = alpha[i - 1]; return data; }, depth = name => pictureLoader.loadAsync(`${DIR}${code}_${name}_normal.jpg`);
  const [model, idle, walk, cheer, body, face, hair, bodyDepth, faceDepth] = await Promise.all([
    fbx.loadAsync(`${DIR}${folder}.fbx`), ...["m_idle_neutral_01.move", "m_walk_neutral.move", "m_cheer_03.move"].map(motion),
    pixels(`${code}_body_color`), pixels(`${code}_head_color`), index > 0 && index < 4 ? strands() : null,   // רק לחלק מהדמויות יש שכבת שיער נפרדת
    depth("body"), depth("head")   // קמטים ועומק בבד ובעור
  ]);
  bodyDepth.anisotropy = faceDepth.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const original = body;
  const lashes = hair ? { texture: rawTexture(hair) } : null;
  await breath();

  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  const height = 1.78;
  model.scale.multiplyScalar(height / size.y);
  const tris = triangles(model);
  await breath();
  const long = LONG.includes(folder);
  if (index) for (const t of tris) {
    if (long && t.region === HAND) {                     // סוף השרוול זז עם כף היד, אבל הוא בד
      const onSleeve = ["L", "R"].some(k => {
        const [elbow, hand] = ["Forearm", "Hand"].map(b => model.getObjectByName(`Bip01_${k}_${b}`).getWorldPosition(new THREE.Vector3()));
        return t.p.every(v => elbow.distanceTo(new THREE.Vector3(...v)) < elbow.distanceTo(hand) + 0.012);
      });
      if (onSleeve) t.region = SHIRT;
    }
    if (index >= 4 && (t.region === PANTS || t.region === WAIST)) {   // בדמויות האלה החולצה תמיד באמצע התמונה, והמכנסיים בצדדים
      const u = (t.t[0][0] + t.t[1][0] + t.t[2][0]) / 3 / SIZE; t.region = u > 0.31 && u < 0.69 ? SHIRT : PANTS;
    }
    if (folder === "Male_Adult_05" && t.region === PANTS && Math.min(...t.p.map(v => v[1])) > height * 0.475) t.region = WAIST;   // הז'קט יורד מתחת למותן
  }
  const { hair: hairInfo, strandLight, at: onBody, light, mask, cloth } = await prepareAside({ tris, index, long, patterned: PATTERNED.includes(folder), open: folder === "Male_Adult_05",
    knitted: folder === "Male_Adult_02", height, body: original, face, strands: hair });
  if (lashes) {
    lashes.around = strandLight;
    lashes.messy = folder === "Male_Adult_02";           // אצלו הקווצות הנפרדות נראו כמו פסים, בלעדיהן השיער חלק
  }
  const at = rawTexture(onBody, THREE.RGBAIntegerFormat, THREE.ShortType);
  at.internalFormat = "RGBA16I"; at.minFilter = at.magFilter = THREE.NearestFilter;
  const skin = { body: rawTexture(cloth || original), mask: rawTexture(mask), at, head: rawTexture(face), hair: rawTexture(hairInfo, THREE.RGFormat) };
  await breath();
  return { index, model, tris, skin, lashes, light, bodyDepth, faceDepth, motions: { idle, walk, cheer } };
}

/* אדם חדש. alone: אדם אחד בלבד מהבסיס הזה, בלי לשכפל */
async function makePerson(index, layers, alone) {
  const base = await loadBase(index), { tris, skin, light, bodyDepth, faceDepth, motions } = base;
  const model = alone ? base.model : THREE.SkeletonUtils.clone(base.model);
  const lashes = base.lashes && { ...base.lashes, material: new THREE.MeshStandardMaterial({ map: layers.strands.texture, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }) };
  model.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.frustumCulled = false;
    const list = [].concat(o.material).map(m => {
      if (/opacity/i.test(m.name)) return lashes ? lashes.material : new THREE.MeshStandardMaterial({ visible: false });
      const head = /head/i.test(m.name), tex = head ? layers.head.texture : /body/i.test(m.name) ? layers.body.texture : null;
      return new THREE.MeshStandardMaterial({ map: tex, normalMap: tex ? (head ? faceDepth : bodyDepth) : null, roughness: head ? 0.62 : 0.8, visible: !!tex });
    });
    o.material = Array.isArray(o.material) ? list : list[0];
  });
  scene.add(model);
  const { extras, glasses } = accessories(model, tris);

  const mixer = new THREE.AnimationMixer(model), acts = {};
  for (const [name, file] of Object.entries(motions)) {
    const clip = file.clone();
    // רק חלקים שקיימים בדמות, ובלי תזוזה מהמקום
    clip.tracks = clip.tracks.filter(t => model.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName));
    for (const t of clip.tracks) if (t.name === "Bip01.position")
      for (let i = 0; i < t.values.length; i += 3) { t.values[i] = t.values[0]; t.values[i + 2] = t.values[2]; }
    acts[name] = mixer.clipAction(clip);
  }
  for (const t of [...Object.values(skin), bodyDepth, faceDepth, lashes?.texture]) if (t) { renderer.initTexture(t); await breath(); }   // שולח מראש לכרטיס המסך
  model.visible = false;
  return { id: index, layers, skin, model, mixer, acts, extras, glasses, lashes, base: model.scale.x, light };
}

