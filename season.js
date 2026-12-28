/* מנוע העונה: ליגת העל והליגה הלאומית, לוח, תוצאות, טבלה, פלייאוף, אירופה, ירידות, ועונה חדשה בלי סוף.
   רק חשבון, בלי מסך: אפשר להריץ גם בבדיקות (node season-test.js).
   המקורות (דצמבר 2026): לוח המשחקים והתוצאות מוויקיפדיה, ממוצעי הקהל מוואלה ספורט, החוקים מתקנון האליפות של ההתאחדות, גרסת אוגוסט 2026 */
"use strict";
const Season = (() => {
/* שם: [ליגה, שערי זכות, שערי חובה, מחזורים שנבדקו, ממוצע קהל, אצטדיון, מקומות, צבע, צבע שני]. בלאומית הקהל הוא הערכה שלנו, חוץ מאשדוד וריינה */
const CLUBS = {
  "הפועל באר שבע": ["A", 27, 18, 15, 14133, "טרנר", 16126, "#c1121f", "#f2f2f2"], "מכבי תל אביב": ["A", 39, 12, 15, 20228, "בלומפילד", 29400, "#f5c400", "#1b3fa0"],
  "הפועל תל אביב": ["A", 26, 10, 15, 18613, "בלומפילד", 29400, "#d00f1c", "#f2f2f2"], "מכבי חיפה": ["A", 27, 23, 15, 23933, "סמי עופר", 30942, "#0b7a3b", "#f2f2f2"],
  "בית\"ר ירושלים": ["A", 20, 16, 15, 24685, "טדי", 31733, "#f2c200", "#151515"], "מכבי נתניה": ["A", 24, 14, 15, 6478, "מרים", 13610, "#f0c808", "#151515"],
  "בני סכנין": ["A", 9, 8, 15, 2100, "דוחה", 8500, "#c8102e", "#f2f2f2"], "הפועל חיפה": ["A", 17, 25, 15, 4330, "סמי עופר", 30942, "#b3101b", "#151515"],
  "מכבי פתח תקווה": ["A", 20, 27, 15, 2600, "המושבה", 11500, "#1457b8", "#f2f2f2"], "הפועל פתח תקווה": ["A", 10, 24, 15, 5815, "המושבה", 11500, "#1b4fa8", "#f2f2f2"],
  "הפועל רמת גן": ["A", 9, 25, 15, 2400, "רחובות", 6000, "#c4161c", "#151515"], "עירוני קריית שמונה": ["A", 10, 21, 15, 2678, "מרים", 13610, "#1747a6", "#f2f2f2"],
  "הפועל ירושלים": ["A", 18, 28, 15, 4836, "טדי", 31733, "#c8102e", "#151515"], "עירוני טבריה": ["A", 15, 20, 15, 1917, "גרין", 5200, "#1d5fbf", "#f2f2f2"],
  "בני יהודה": ["B", 43, 18, 17, 1400, "שכונת התקווה", 2700, "#f07a1a", "#151515"], "מ.ס. אשדוד": ["B", 32, 15, 17, 2812, "הי\"א", 7800, "#d0202a", "#f2d21b"],
  "הפועל כפר שלם": ["B", 36, 25, 17, 700, "שכונת התקווה", 2700, "#c8102e", "#f2f2f2"], "הפועל רעננה": ["B", 32, 23, 17, 500, "הרצליה", 8100, "#c8102e", "#151515"],
  "הפועל עפולה": ["B", 27, 22, 17, 700, "עפולה עילית", 3000, "#c8102e", "#f2f2f2"], "מ.ס. קריית ים": ["B", 40, 30, 17, 600, "עכו", 5000, "#1d5fbf", "#f2f2f2"],
  "מכבי בני ריינה": ["B", 28, 22, 17, 1869, "גרין", 5200, "#1b8a4a", "#f2f2f2"], "הפועל ראשון לציון": ["B", 29, 26, 17, 800, "הברפלד", 6000, "#c8102e", "#f2f2f2"],
  "מכבי קריית גת": ["B", 22, 20, 17, 600, "רחובות", 6000, "#f0c808", "#1b3fa0"], "הפועל כפר סבא": ["B", 25, 30, 17, 1200, "לויטה", 5800, "#1b8a4a", "#f2f2f2"],
  "מכבי הרצליה": ["B", 17, 19, 17, 500, "הרצליה", 8100, "#f0c808", "#1b3fa0"], "מ.ס. כפר קאסם": ["B", 27, 26, 17, 600, "בת ים", 2800, "#1b8a4a", "#f2f2f2"],
  "מכבי אחי נצרת": ["B", 18, 26, 17, 900, "עילוט", 4932, "#f0c808", "#1b8a4a"], "עירוני מודיעין": ["B", 22, 40, 17, 400, "לוד", 3000, "#1747a6", "#f2f2f2"],
  "מכבי יפו": ["B", 17, 40, 17, 600, "בת ים", 2800, "#f0c808", "#1b3fa0"], "הפועל עכו": ["B", 9, 42, 17, 500, "עכו", 5000, "#c8102e", "#f2f2f2"],
  "הפועל נוף הגליל": ["C", 20, 24, 17, 500, "גרין", 5200, "#c8102e", "#f2f2f2"], "הפועל חדרה": ["C", 20, 25, 17, 600, "חדרה", 2000, "#c8102e", "#f2f2f2"],
  "הפועל אום אל פחם": ["C", 20, 26, 17, 700, "השלום", 5300, "#1b8a4a", "#f2f2f2"], "מ.ס. דימונה": ["C", 18, 26, 17, 500, "דימונה", 3000, "#c8102e", "#f2f2f2"],
  "הפועל מרמורק": ["C", 19, 26, 17, 300, "רחובות", 6000, "#c8102e", "#f2f2f2"], "שמשון תל אביב": ["C", 18, 27, 17, 300, "בת ים", 2800, "#f07a1a", "#151515"]
};
/* הלוח האמיתי של 2026/27. לכל מחזור: ימים מ־22.8.2026, ואז משחקים: מארחת, אורחת, באיזה יום של המחזור */
const REAL = "0:8b0 d90 3a0 c11 562 073 243|7:bd0 9c0 a00 680 450 721 132|14:cb0 8d0 390 572 2a2 642 012|22:900 a51 761 b31 121 dc2 482|27:290 6a1 8c1 511 3d1 0b1 471|49:d00 780 b20 950 160 a41 c32|56:2d0 7a0 690 5b0 830 0c1 412|63:c20 b60 d50 a80 170 941 302|70:4b0 790 6d0 5c0 801 a12 232|76:180 9a1 351 c61 b71 d41 022|97:820 631 ab1 7d1 191 4c1 503|101:da0 c70 890 b10 341 062 252|105:1d0 9b0 ac0 730 401 582 622|111:9d0 651 a31 b81 1c1 703 423|118:c90 271 db1 861 541 0a2 313|129:bc0 d80 930 460 751 a21 101|133:3b0 5a0 cd0 670 840 091 212|140:740 a60 150 920 b00 d30 c80|147:3c0 0d0 2b0 590 610 4a0 870|154:a70 140 960 b50 d20 c00 380|161:030 2c0 5d0 6b0 490 710 8a0|168:1a0 970 b40 d60 c50 320 080|175:200 530 6c0 4d0 7b0 a90 810|182:910 ba0 d70 c40 360 050 280|189:520 600 430 7c0 ad0 1b0 980|196:b90 d10 ca0 370 040 260 850"
  .split("|").map(r => { const [day, games] = r.split(":"); return { day: +day, games: games.split(" ").map(g => [parseInt(g[0], 16), parseInt(g[1], 16), +g[2]]) }; });
const TOP = Object.keys(CLUBS).filter(n => CLUBS[n][0] === "A"), START = Date.UTC(2026, 7, 22), DAY = 864e5;
const DERBY = [["מכבי תל אביב", "הפועל תל אביב", "דרבי תל אביב"], ["מכבי חיפה", "הפועל חיפה", "דרבי חיפה"], ["בית\"ר ירושלים", "הפועל ירושלים", "דרבי ירושלים"], ["מכבי פתח תקווה", "הפועל פתח תקווה", "דרבי פתח תקווה"]];
const RIVALS = [["מכבי תל אביב", "מכבי חיפה"], ["מכבי תל אביב", "הפועל באר שבע"], ["מכבי תל אביב", "בית\"ר ירושלים"], ["הפועל תל אביב", "בית\"ר ירושלים"], ["בית\"ר ירושלים", "בני סכנין"], ["מכבי חיפה", "בית\"ר ירושלים"], ["הפועל תל אביב", "מכבי חיפה"], ["הפועל תל אביב", "הפועל באר שבע"]];
const pair = (list, a, b) => list.find(p => (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b));
const club = n => { const [league, gf, ga, played, crowd, ground, seats, color, color2] = CLUBS[n]; return { name: n, league, crowd, ground, seats, color, color2 }; };

/* ---------- מקריות שנשמרת ---------- */
let S = null;
const rnd = () => { S.seed = (S.seed + 0x6D2B79F5) | 0; let t = Math.imul(S.seed ^ (S.seed >>> 15), 1 | S.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = list => list[Math.floor(rnd() * list.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = list => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const goals = mean => { let n = 0, p = Math.exp(-mean), u = rnd(), sum = p; while (u > sum && n < 12) { n++; p *= mean / n; sum += p; } return n; };

/* ---------- רמה: לפי השערים האמיתיים, מתוקן קצת לממוצע כי 15 מחזורים הם מעט ---------- */
function level(n) {
  const [league, gf, ga, played] = CLUBS[n], mean = league === "A" ? 1.376 : 1.62, a = 1 + 0.7 * (gf / played / mean - 1), d = 1 + 0.7 * (ga / played / mean - 1), k = league === "A" ? 1 : league === "B" ? 0.7 : 0.55;
  return [a * k, d / k];
}
/* לאורך שנים, קבוצה עם הרבה אוהדים חוזרת לצמרת גם אחרי עונה חלשה */
const lasting = n => { const [a, d] = level(n), big = clamp(CLUBS[n][4] / 20000, 0, 1.15); return CLUBS[n][0] === "A" ? [a * 0.45 + (0.72 + 0.62 * big) * 0.55, d * 0.45 + (1.3 - 0.55 * big) * 0.55] : [a, d]; };
const power = n => S.power[n][0] / S.power[n][1];
const expect = (h, a) => [clamp(1.52 * S.power[h][0] * S.power[a][1], 0.15, 5), clamp(1.24 * S.power[a][0] * S.power[h][1], 0.12, 4.6)];

/* ---------- לוחות ---------- */
function circle(n) {                                     // סיבוב אחד: כל אחת נגד כל אחת, עם חלוקת ביתיות מאוזנת
  const rounds = []; for (let r = 0; r < n - 1; r++) { const g = [[n - 1, r]]; if (r % 2) g[0].reverse(); for (let i = 1; i < n / 2; i++) { const x = (r + i) % (n - 1), y = (r - i + n - 1) % (n - 1); g.push(i % 2 ? [x, y] : [y, x]); } rounds.push(g); } return rounds;
}
const game = (h, a, off = 0) => [h, a, null, null, off];
function newLeague(kind, teams, shift) {
  let rounds;
  if (kind === "A") rounds = REAL.map(r => ({ day: r.day + shift, games: r.games.map(([h, a, o]) => game(h, a, o)) }));
  else { const one = circle(16); rounds = [...one, ...one.map(r => r.map(([a, b]) => [b, a]))].map((r, i) => ({ day: -4 + shift + i * 7 - (i > 14 ? 3 : 0), games: r.map(([a, b]) => game(a, b)) })); }
  return { kind, teams, rounds, regular: rounds.length, groups: null };
}
/* מי שסיימה גבוה יותר מארחת יותר. בפלייאוף העליון שני סיבובים, והביתיות מתהפכת */
function playoff(L) {
  const order = table(L).map(r => r.i), size = L.kind === "A" ? 6 : 8, up = order.slice(0, size), low = order.slice(size), last = L.rounds.at(-1).day; L.groups = [up, low];
  const seeded = g => { const n = g.length, home = {}, rounds = circle(n), quota = i => (i < n / 2 ? n / 2 : n / 2 - 1); let best = null, off = 99;
    for (let k = 0; k < 400 && off; k++) { const h = Array(n).fill(0), t = rounds.map(r => r.map(([a, b]) => { const need = quota(a) - h[a] - quota(b) + h[b], first = need + (rnd() - 0.5) * 3 > 0; h[first ? a : b]++; return first ? [a, b] : [b, a]; })), e = h.reduce((s, v, i) => s + Math.abs(v - quota(i)), 0); if (e < off) { off = e; best = t; } }
    return best.map(r => r.map(([a, b]) => game(g[a], g[b]))); };
  const upper = seeded(up), lower = seeded(low); if (L.kind === "A") upper.push(...upper.slice(0, 5).map(r => r.map(([h, a]) => game(a, h))));
  upper.forEach((r, i) => L.rounds.push({ day: last + 7 * (i + 1 + (L.kind === "A" && i > 1 ? 1 : 0)), games: [...r, ...(lower[i] || [])] }));
}

/* ---------- טבלה, לפי סעיף 50 בתקנון ---------- */
function rows(L, games, only) {
  const t = L.teams.map((name, i) => ({ i, name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }));
  for (const [h, a, x, y] of games) { if (x === null || (only && !(only.has(h) && only.has(a)))) continue; const H = t[h], A = t[a]; H.p++; A.p++; H.gf += x; H.ga += y; A.gf += y; A.ga += x; if (x > y) { H.w++; A.l++; H.pts += 3; } else if (x < y) { A.w++; H.l++; A.pts += 3; } else { H.d++; A.d++; H.pts++; A.pts++; } }
  return t;
}
const basic = (a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.w - a.w || b.gf - a.gf;
function table(L) {
  const games = L.rounds.flatMap(r => r.games), all = rows(L, games).sort(basic);
  const settle = list => {
    list.sort(basic); const out = [];
    for (let i = 0; i < list.length;) { let j = i + 1; while (j < list.length && basic(list[i], list[j]) === 0) j++; const tie = list.slice(i, j); if (tie.length > 1) { const ids = new Set(tie.map(r => r.i)), mini = rows(L, games, ids); tie.sort((a, b) => basic(mini[a.i], mini[b.i]) || (S.before[a.name] ?? 50) - (S.before[b.name] ?? 50)); } out.push(...tie); i = j; }
    return out;
  };
  return L.groups ? L.groups.flatMap(g => settle(all.filter(r => g.includes(r.i)))) : settle(all);
}

/* ---------- עונה ---------- */
function start(team, seed = Date.now()) {
  S = { v: 1, seed: seed | 0, team, year: 2026, power: {}, before: {}, leagues: [], news: [], history: [], over: null, form: {} };
  for (const n in CLUBS) S.power[n] = level(n);
  open(TOP, Object.keys(CLUBS).filter(n => CLUBS[n][0] === "B")); return S;
}
function open(a, b) {
  const shift = (S.year - 2026) * 364; S.over = null; S.news = []; S.form = {};
  S.leagues = [newLeague("A", S.year === 2026 ? [...a] : shuffle(a), shift), newLeague("B", shuffle(b), shift)];
}
const mine = () => S.leagues.find(L => L.teams.includes(S.team));
const date = day => new Date(START + day * DAY);
/* המשחק הבא שלך, עם כל מה שצריך לדעת עליו */
function next() {
  const L = mine(), me = L.teams.indexOf(S.team);
  for (let r = 0; r < L.rounds.length; r++) { const g = L.rounds[r].games.find(x => x[2] === null && (x[0] === me || x[1] === me)); if (g) return about(L, r, g); }
  return null;
}
function about(L, r, g) {
  const home = L.teams[g[0]], away = L.teams[g[1]], us = home === S.team, foe = us ? away : home, t = table(L), rank = n => t.findIndex(x => x.name === n) + 1, left = L.rounds.length - r, out = { league: L.kind, round: r + 1, day: L.rounds[r].day + g[4], home, away, us, foe, ground: CLUBS[home][5], playoff: r >= L.regular ? (L.groups[0].includes(g[0]) ? "עליון" : "תחתון") : null, rank: rank(S.team), foeRank: rank(foe) };
  const derby = pair(DERBY, home, away), rival = pair(RIVALS, home, away), P = i => t[i].pts, my = t[out.rank - 1], his = t[out.foeRank - 1], open_ = left * 3, top = L.kind === "A" ? 0 : 1, safe = L.kind === "A" ? 11 : 13;
  let kind = "regular", size = 1, label = "משחק ליגה", why = "משחק רגיל. אולי כדאי לחסוך למשחק הגדול הבא.";
  if (rival) { kind = "rival"; size = 2; label = "משחק מתוח"; why = "יריבות ישנה. היציע יבוא חם."; }
  if (r === 0) { size = Math.max(size, 2); label = rival ? label : "פתיחת העונה"; why = "משחק ראשון אחרי קיץ ארוך. כולם רוצים להרים משהו."; }
  if (left <= 12 && r > 12 && my.pts >= P(safe) - 4 && out.rank >= safe - 2 && my.pts - (t.at(-2)?.pts ?? 0) <= Math.min(6, open_) && (!L.groups || out.playoff === "תחתון")) { kind = "drop"; size = 3; label = "קרב ירידה"; why = "כל נקודה יכולה להשאיר את הקבוצה בליגה. צריך יציע שלא שותק."; }
  if (!L.groups && L.kind === "A" && L.regular - r <= 5 && out.rank >= 5 && out.rank <= 8 && Math.abs(my.pts - P(out.rank <= 6 ? 6 : 5)) <= (L.regular - r) * 3) { kind = "cut"; size = 3; label = "קרב על הפלייאוף העליון"; why = "שש ראשונות עולות לפלייאוף העליון, ואתם על הקו."; }
  if (derby) { kind = "derby"; size = 4; label = derby[2]; why = "דרבי. כל העיר מחכה לראות מה תעשו ביציע. מצופה מכם תפאורה או אבוקות."; }
  const need = P(0) - my.pts, title = (out.playoff === "עליון" || (!L.groups && L.regular - r <= 3)) && L.kind === "A" && need <= Math.min(open_, 7) && (left <= 6 || out.foeRank <= 2);
  if (title) { kind = "title"; size = derby ? 5 : 4; label = derby ? derby[2] + ", על האליפות" : "קרב על האליפות"; why = "האליפות על הפרק. זה הזמן לתפאורה הכי גדולה ולאבוקות."; }
  if (title && out.rank === 1 && my.pts + 3 > P(1) + (left - 1) * 3) { size = 5; label = "משחק אליפות"; why = "ניצחון, ואתם אלופים. שמרתם כסף? זה הערב."; }
  if (!title || need) { /* עוד לא */ } else if (my.pts > P(1) + open_) { kind = "title"; size = 3; label = "האלופה משחקת"; why = "האליפות כבר שלכם. זה ערב לחגוג עם כולם."; }
  Object.assign(out, { kind, size, label, why, derby: !!derby, march: kind === "title" ? "title" : derby ? "derby" : "regular", crowd: crowd(home, away, size, rank(home), L.teams.length) });
  out.ours = us ? out.crowd.total - out.crowd.away : out.crowd.away; return out;
}
/* כמות הקהל: הממוצע האמיתי של המארחת, ועליו האוהדים שהאורחת מביאה */
function crowd(home, away, size, rank, teams) {
  const H = CLUBS[home], A = CLUBS[away], own = Math.max(250, H[4] - 1300) * (0.9 + size * 0.05) * (1.12 - 0.24 * rank / teams), guests = Math.min(H[6] * 0.4, A[4] * (0.08 + size * 0.025)), total = Math.min(H[6], own + guests);
  return { total: Math.round(total), away: Math.round(Math.min(guests, total * 0.75)), seats: H[6] };
}

/* ---------- משחק ---------- */
const quick = (L, g) => { const [x, y] = expect(L.teams[g[0]], L.teams[g[1]]); g[2] = goals(x); g[3] = goals(y); };
/* המשחק שלך, דקה אחרי דקה. היציע ב־3D ישתמש באותם אירועים */
function match(info) {
  const [x, y] = expect(info.home, info.away), ev = [], extra = [1 + Math.floor(rnd() * 4), 2 + Math.floor(rnd() * 6)];
  const minute = () => { const second = rnd() < 0.55, m = 1 + Math.floor(rnd() * (45 + extra[second ? 1 : 0])); return { half: second ? 2 : 1, m: m + (second ? 45 : 0) }; };
  const put = (type, side, more) => ev.push({ ...minute(), type, side, ...more });
  [[0, x], [1, y]].forEach(([side, mean]) => {
    const n = goals(mean); for (let i = 0; i < n; i++) put("goal", side, { pen: rnd() < 0.11 });
    for (let i = goals(mean * 2.1 + 0.8); i > 0; i--) put(rnd() < 0.22 ? "post" : "miss", side);
    for (let i = goals(1.9); i > 0; i--) put("yellow", side); if (rnd() < 0.08) put("red", side); if (rnd() < 0.045) put("penmiss", side); if (rnd() < 0.09) put("var", side);
  });
  ev.sort((a, b) => a.half - b.half || a.m - b.m); let s = [0, 0]; for (const e of ev) { if (e.type === "goal") s[e.side]++; e.score = [...s]; e.ours = (e.side === 0) === info.us; e.clock = e.half === 1 && e.m > 45 ? `45+${e.m - 45}` : e.m > 90 ? `90+${e.m - 90}` : `${e.m}`; }
  return { ...info, ends: [45 + extra[0], 90 + extra[1]], extra, events: ev, score: s };
}
/* מסיים את המחזור שלך ואת כל מה ששוחק עד אותו יום בשתי הליגות */
function finish(info, score) {
  const L = mine(), g = L.rounds[info.round - 1].games.find(x => L.teams[x[0]] === info.home && L.teams[x[1]] === info.away); g[2] = score[0]; g[3] = score[1];
  const was = table(L)[0].name; until(L.rounds[info.round - 1].day + 3); report(L, info, score, was); if (!next()) end();
}
function until(day) { for (const L of S.leagues) for (let r = 0; r < L.rounds.length; r++) { if (L.rounds[r].day > day) break; for (const g of L.rounds[r].games) if (g[2] === null) quick(L, g); if (r === L.regular - 1 && !L.groups) playoff(L); } }
function report(L, info, score) {
  const say = text => S.news.unshift({ day: info.day, text }), t = table(L), r = L.rounds[info.round - 1], ours = info.us ? score[0] - score[1] : score[1] - score[0], rank = t.findIndex(x => x.name === S.team) + 1;
  const big = r.games.map(g => [Math.abs(g[2] - g[3]), g]).sort((a, b) => b[0] - a[0])[0]; if (big[0] >= 4) { const [h, a, x, y] = big[1]; say(`${L.teams[x > y ? h : a]} פירקה את ${L.teams[x > y ? a : h]} ${Math.max(x, y)}:${Math.min(x, y)}.`); }
  for (const g of r.games) { const d = pair(DERBY, L.teams[g[0]], L.teams[g[1]]); if (d && L.teams[g[0]] !== S.team && L.teams[g[1]] !== S.team) say(`${d[2]}: ${g[2] === g[3] ? "תיקו " + g[2] + ":" + g[3] : L.teams[g[2] > g[3] ? g[0] : g[1]] + " לקחה " + Math.max(g[2], g[3]) + ":" + Math.min(g[2], g[3])}.`); }
  if (info.round === L.regular) say(L.kind === "A" ? (rank <= 6 ? `סיימתם את העונה הסדירה במקום ${rank}. פלייאוף עליון!` : `סיימתם במקום ${rank}. פלייאוף תחתון, ועכשיו כל משחק הוא מלחמה.`) : `העונה הסדירה נגמרה, אתם במקום ${rank}.`);
  say(ours > 0 ? pick(["ניצחון! בקבוצה של הארגון אף אחד לא הולך לישון.", "שלוש נקודות. היציע שר עוד חצי שעה אחרי השריקה.", "ניצחון. מחר כולם באים עם הצעיף לעבודה."]) : ours < 0 ? pick(["הפסד. נסיעה שקטה הביתה.", "הפסד. בקבוצה של הארגון כבר מתווכחים מי אשם.", "הפסד. אבל מי ששר עד הסוף, כולם ראו."]) : pick(["תיקו. אף אחד לא יודע אם לשמוח.", "נקודה. היו ימים גרועים יותר."]));
  S.news.length = Math.min(S.news.length, 40);
}

/* ---------- סוף עונה ---------- */
function end() {
  until(1e9); const [A, B] = S.leagues; if (!A.groups || !B.groups) until(1e9); until(1e9); const a = table(A), b = table(B), names = [...a, ...b].map(r => r.name);
  let cup = shuffle(names); while (cup.length > 1) { const nextRound = []; const byes = cup.length & (cup.length - 1) ? 2 ** Math.ceil(Math.log2(cup.length)) - cup.length : 0; nextRound.push(...cup.slice(0, byes)); for (let i = byes; i < cup.length; i += 2) { const p = power(cup[i]) ** 1.3, q = power(cup[i + 1]) ** 1.3; nextRound.push(rnd() < p / (p + q) ? cup[i] : cup[i + 1]); } cup = nextRound; }
  /* האלופה לליגת האלופות, מחזיקת הגביע לליגה האירופית, ושתי הבאות בטבלה לקונפרנס */
  const champion = a[0].name, cupTop = cup[0], europe = { [champion]: "מוקדמות ליגת האלופות" }; let spots = 2; if (cupTop !== champion) europe[cupTop] = "מוקדמות הליגה האירופית"; else spots = 3;
  for (const r of a.slice(1)) if (spots && !europe[r.name]) { europe[r.name] = cupTop === champion && spots === 3 ? "מוקדמות הליגה האירופית" : "מוקדמות הקונפרנס ליג"; spots--; }
  const down = a.slice(-2).map(r => r.name), up = b.slice(0, 2).map(r => r.name), pool = shuffle(Object.keys(CLUBS).filter(n => !names.includes(n))).slice(0, 2);
  let out = b.slice(-2).map(r => r.name), saved = false; if (out.includes(S.team)) { saved = true; out = b.slice(-3).map(r => r.name).filter(n => n !== S.team); }
  const L = mine(), t = L.kind === "A" ? a : b, rank = t.findIndex(r => r.name === S.team) + 1;
  S.over = { year: S.year, league: L.kind, rank, champion, cup: cupTop, europe, down, up, out, pool, saved, mine: t[rank - 1] };
  S.history.unshift({ year: S.year, league: L.kind, rank, pts: t[rank - 1].pts, champion, cup: cupTop, europe: europe[S.team] || "" }); S.before = Object.fromEntries(names.map((n, i) => [n, i]));
}
function newSeason() {
  const o = S.over, [A, B] = S.leagues, a = A.teams.filter(n => !o.down.includes(n)).concat(o.up), b = B.teams.filter(n => !o.up.includes(n) && !o.out.includes(n)).concat(o.down, o.pool).slice(0, 16);
  /* כל קיץ הקבוצות משתנות קצת, אבל גדולה נשארת גדולה */
  for (const n in CLUBS) { const base = lasting(n), p = S.power[n]; for (const k of [0, 1]) p[k] = p[k] * 0.72 + base[k] * 0.28 + (rnd() - 0.5) * 0.24; if (a.includes(n)) { p[0] = Math.max(p[0], 0.66); p[1] = Math.min(p[1], 1.4); } p[0] = clamp(p[0], 0.35, 1.75); p[1] = clamp(p[1], 0.5, 2.1); }
  S.year++; open(a, b);
}
return { CLUBS, DERBY, club, start, next, match, finish, newSeason, table: k => table(S.leagues[k === "B" ? 1 : 0]), league: k => S.leagues[k === "B" ? 1 : 0], mine, date, about, get state() { return S; }, load(saved) { if (saved?.v !== 1 || !CLUBS[saved.team]) return false; S = saved; return true; } };
})();
if (typeof module !== "undefined") module.exports = Season;
