/* הסיפור. מה קורה בין משחק למשחק: מי ניגש אליך, מה הוא רוצה, ומה הבחירה שלך עושה אחר כך.
   כל הדמויות והאירועים כאן מומצאים. רץ בתוך bar.html, אחרי ערב ההיכרות */
"use strict";
const Story = (() => {
const SAVE = "yatzia.season", MINE = "yatzia.story";
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify({ ...read(k), [team]: v })); } catch { /* הדפדפן חסם שמירה */ } };
let st = null, F = null, c = null;                        // st: מה שנשמר, F: מה שקרה בסיפור, c: המצב בליגה עכשיו
const pick = list => list[Math.floor(Math.random() * list.length)];
/* בוחר משפט שלא נאמר לאחרונה */
function fresh(key, list) { const said = st.said[key] || [], open = list.filter(t => !said.includes(t)), t = pick(open.length ? open : list); st.said[key] = [t, ...said].slice(0, Math.max(1, list.length - 1)); return t; }
const mix = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
const org = n => (n === team ? ORG : ORGS[n]?.[0] || `האוהדים של ${n}`);

/* ---------- שמירה ומצב הליגה ---------- */
function save() {
  write(SAVE, Season.state); write(MINE, st);
  const h = read(KEY); if (h) try { localStorage.setItem(KEY, JSON.stringify({ ...h, stats: { ...stats }, ...(F.opened && { role: "מגפון" }) })); } catch { /* לא נשמר */ }
}
function lastGame() {
  const L = Season.mine(), i = L.teams.indexOf(team); let out = null;
  L.rounds.forEach((r, n) => { for (const g of r.games) if ((g[0] === i || g[1] === i) && g[2] !== null) { const us = g[0] === i; out = { key: `${Season.state.year}-${n + 1}`, round: n + 1, us, foe: L.teams[us ? g[1] : g[0]], mine: us ? g[2] : g[3], his: us ? g[3] : g[2] }; out.d = out.mine - out.his; } });
  return out;
}
function streak() {
  const L = Season.mine(), i = L.teams.indexOf(team); let n = 0;
  for (const r of L.rounds) for (const g of r.games) if ((g[0] === i || g[1] === i) && g[2] !== null) { const d = Math.sign(g[0] === i ? g[2] - g[3] : g[3] - g[2]); n = d === 0 ? 0 : Math.sign(n) === d ? n + d : d; }
  return n;
}
function context() { const m = Season.next(), last = lastGame(); c = { m, last, foe: m?.foe, them: m && org(m.foe), rank: m?.rank, foeRank: m?.foeRank, streak: streak(), size: m?.size || 1, home: m?.us }; }

/* ---------- כלים לסצנות ---------- */
const P = id => people[id], here = id => P(id) && !P(id).gone;
const says = (id, ...lines) => (VOICE.warm(P(id), lines), lines.reduce((p, t) => p.then(() => say(P(id), t)), Promise.resolve()));
const choose = (...options) => ask(options), quick = (silent, ...options) => ask(options, false, silent);   // quick: רגע חם, גם שתיקה היא תשובה
const message = (who, text) => { st.msgs.unshift({ who, text }); st.msgs.length = Math.min(30, st.msgs.length); st.unread = (st.unread || 0) + 1; badge(); };
let noteT = 0;
function remember(text) { $("note").textContent = text; $("note").classList.add("on"); clearTimeout(noteT); noteT = setTimeout(() => $("note").classList.remove("on"), 4200); }
const free_ = async () => { while (mode !== "walk") await wait(120); };
async function black(title, sub, change) {
  mode = "scene"; keys.clear(); me.path = []; $("talk").hidden = $("goal").hidden = $("prompt").hidden = true; $("blackTitle").textContent = title; $("blackSub").textContent = sub || ""; $("black").classList.add("on");
  await wait(900); change?.(); settle = Math.max(settle, 30); await wait(2300); $("black").classList.remove("on"); shot = null; mode = "walk"; await wait(500);
}
/* ככל שכבר מעריכים אותך, קשה יותר לעלות עוד */
function add(k, n) { globalThis.add(k, k !== "heat" && n > 0 ? Math.max(1, Math.round(n * (1.1 - stats[k] / 90))) : n); }
/* איפה אנשים עומדים. כל ערב בסידור אחר */
const BAR_SPOTS = [[-3, 3.05, 2.6], [-4.9, 0.35, 0.9], [4.3, 0.95, -2.2], [3, 3, 2.9], [3.75, 2.35, -1.5], [0.2, -2.05, 0], [-1.7, 0.4, 0.6], [1.5, 0.7, -0.8], [-0.2, 2.6, 2.8], [-2.6, -0.9, 1.2], ...(typeof Life !== "undefined" ? Life.SPOTS : [])], spots_ = () => SITE.spots || BAR_SPOTS;
function away_(id, i = 0) { const a = P(id); a.gone = true; a.path = []; a.root.visible = false; a.root.position.set(60 + i * 2, 0, 60); }
function put_(id, x, z, yaw, seat) { const a = P(id); if (typeof Life !== "undefined") Life.sit(a, !!seat); a.gone = false; a.path = []; a.face = null; a.watch = true; a.moving = false; a.root.visible = true; a.root.position.set(x, 0, z); a.yaw = a.wasYaw = yaw; a.root.rotation.y = yaw; if (a.act === "cheer") a.play("idle"); }
const missing = id => (F.away?.[id] || 0) > st.turn || (id === "moti" && SITE_ID !== "bar" && !st.where?.moti);   // מוטי לא תמיד עוזב את הבר
function arrange(ids) {
  ids = [...ids, ...regulars()];
  const spots = mix(spots_()); Object.keys(people).forEach((id, i) => { if (!ids.includes(id) || missing(id)) return away_(id, i); if (id === "moti" && SITE_ID === "bar") return put_(id, 1.9, -3.95, 0); if (id === "stranger" && SITE_ID === "bar") return put_(id, -3.35, -2.1, 2.5); put_(id, ...spots.pop()); });
  me.path = []; me.root.position.set(-4.2, 0, 3.3); me.yaw = me.root.rotation.y = Math.PI - 0.5; camYaw = Math.PI - 0.5; $("goal").hidden = false;
}
const ALL_ = ["sasson", "nir", "avi", "omer", "moti", "dudu", "roi"];

/* מחכים שהשחקן ידבר עם מישהו. comes: האיש ניגש אליו לבד */
let waiting = null;
async function come(a) {                               // ניגש אליך, ומוכן לדבר
  for (let i = 0; i < 4 && mode === "walk" && Math.hypot(a.x - me.x, a.z - me.z) > 1.6; i++) { const d = Math.atan2(a.x - me.x, a.z - me.z), spot = [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.1].map(o => [me.x + Math.sin(d + o) * 1.15, me.z + Math.cos(d + o) * 1.15]).find(p => free(...p)); if (!spot) break; await Promise.race([a.goTo(...spot), wait(7000)]); }
  if (mode === "walk" && Math.hypot(a.x - me.x, a.z - me.z) < 2.6) { a.path = []; return true; } return false;
}
async function beat(id, script, text, comes) {
  await free_(); const a = P(id); if (typeof Life !== "undefined" && id !== "moti" && Math.random() < 0.7) comes = true;   // בבר רוב האנשים באים אליך
  if (comes) {
    goal(text || `${a.name} בא אליך`, a);
    if (await come(a)) { await talk(a, script); save(); goal(SITE.event ? "יש עוד זמן עד השריקה. אפשר להסתובב" : "הערב עוד ארוך. אפשר לדבר עם מי שרוצים"); return; }
  }
  goal(text || `${a.name} מחכה לך`, a); await new Promise(done => { waiting = { id, script, done }; }); save(); goal(SITE.event ? "יש עוד זמן עד השריקה. אפשר להסתובב" : "הערב עוד ארוך. אפשר לדבר עם מי שרוצים");
}
async function onTalk(a) {
  if (waiting?.id === a.id) { const w = waiting; waiting = null; await w.script(a); w.done(); return; }
  if (rich() && a.id === (here("nir") ? "nir" : "moti")) return desk(a.id);
  if (SITE.event) return scene_.talk(a);
  if (SITE.small) return cellTalk(a);
  if (a.who) return says(a.id, fresh("crew" + a.who.name, a.who.talk || TALK));
  await smalltalk(a.id);
}
/* שיחה קצרה, לפי מה שקורה באמת בליגה */
function smalltalk(id) {
  const { m, last } = c, r = m?.rank, first = m?.round === 1, L = {
    moti: [first ? "קיץ שלם הבר היה ריק. טוב שחזרתם, אפילו שאתם שוברים לי כיסאות." : `לפי הטלוויזיה אתם במקום ${r}. לפי החשבון שלכם אצלי, אתם במקום ראשון.`, "מי שגומר ראשון את הקולה, סוחב ארגז. ככה זה פה.", m && `${m.foe}? יש לי לקוח אחד שלהם. אדם שקט. מזמין תה.`, "אני לא מבין בכדורגל. אני מבין בפנים. והפנים פה הערב בסדר."],
    dudu: [m && `${m.foe} במקום ${m.foeRank}. אני הייתי שם אותם נמוך יותר.`, "יש לי שיר חדש. שתי שורות. השורה השנייה עוד לא קיימת.", last && (last.d > 0 ? `${last.mine}:${last.his} על ${last.foe}. ראיתי את זה שלוש פעמים מאז.` : `אל תדבר איתי על ${last.foe}. עוד לא ישנתי מאז.`), m && (m.us ? "מחר בבית. מי ששותק מחר, אני זוכר לו." : "משחק חוץ. שם לומדים מי באמת אוהב.")],
    roi: ["אמא שלי שואלת מתי אתחתן. אמרתי לה, אחרי אליפות. היא הפסיקה לשאול.", m && `בדקתי, ${m.ours.toLocaleString("he-IL")} שלנו מחר. ספרתי גם את דודו, אז תוריד אחד.`, "דודו אומר שיש לו קול. אני אומר שיש לו רעש."],
    omer: ["החלפתי עור לתוף. עכשיו הוא נשמע כמו לב של מישהו שרץ.", "קצב זה לא כמה חזק אתה מכה. זה כמה אנשים מכים איתך.", "אם אתה רואה אותי עוצם עיניים מחר, אני לא ישן. אני סופר."],
    avi: ["אבא שלך היה מגיע שעה לפני כולם. אמר שהוא רוצה לשמוע את היציע מתמלא.", "פעם לא היו מסכים. ידעת מה קרה לפי הרעש.", first ? "עוד עונה. אני כבר לא סופר אותן, אני מודה עליהן." : `מקום ${r}. ראיתי מקום יותר גרוע, וראיתי יותר טוב. באתי גם לזה וגם לזה.`],
    nir: ["אני על השולחן, על הרשימות ועל הטלפון. מישהו חייב.", m && `${m.us ? "מחר כולם נפגשים פה" : "האוטובוס יוצא מפה"}. כתבתי בקבוצה שלוש פעמים, ועדיין ישאלו.`, "אתה ישן בכלל? כי אתה נראה כמו מנהל של ארגון."],
    sasson: ["תסתכל עליהם. עוד רגע הם יסתכלו עליך.", "לא צריך לצעוק כדי שיקשיבו. את זה למדתי מאוחר מדי.", F.throat ? "אני שותה תה עם דבש. אם תספר למישהו, אני מכחיש." : "כשהייתי בגילך, גם אני חשבתי שאני יודע."],
    stranger: ["…"]
  }[id].filter(Boolean);
  const said = st.said[id] || [], open = L.map((t, i) => i).filter(i => !said.includes(i)), i = pick(open.length ? open : L.map((t, n) => n)); st.said[id] = [i, ...said].slice(0, Math.max(1, L.length - 1));
  return says(id, L[i]);
}

/* ---------- הקופה. ניר מחזיק אותה, ואתה מחליט ---------- */
const nis = n => `${Math.abs(Math.round(n)).toLocaleString("he-IL")} ₪`, rich = () => st.cash != null, can = n => st.cash >= n;
const some = id => (here(id) ? id : ["nir", "moti", "omer", "dudu", "roi", "sasson", "avi"].find(here)), has = trait => st.crew.some(x => x.trait === trait && !x.trial);
const pickOf = async list => { const l = list.filter(Boolean); return l[await ask(l.map(x => x[0]))][1]; };
function showCash() { $("cash").hidden = !rich(); if (rich()) { $("cashN").textContent = (st.cash < 0 ? "חוב " : "") + nis(st.cash); $("cashN").style.color = st.cash < 0 ? "#ff8a8e" : ""; } }
function pay(n, text, quiet) { n = Math.round(n / 10) * 10; if (!n || !rich()) return; st.cash += n; st.book = [{ n, text, r: c.m?.round || 0 }, ...st.book].slice(0, 40); showCash(); if (!quiet) { remember(`${n > 0 ? "נכנסו" : "יצאו"} ${nis(n)} · ${text}`); tone(n > 0 ? 1320 : 520, 0.05, 0.18); } }
/* מחירים לפי גודל המשחק */
const COST = { flags: s => (300 + s * 120) * (has("painter") ? 0.6 : 1) * (st.gear.flag ? 0.6 : 1), fire: s => 700 + s * 350, tifo: s => (500 + s * 220) * (has("painter") ? 0.6 : 1), bus: s => (900 + s * 200) * (has("driver") ? 0.6 : 1) }, cost = (k, s = c.size) => Math.round(COST[k](s) * Math.max(1, st.members / 60) ** 0.9 / 10) * 10;   // ארגון גדול עולה יותר
const GOODS = { scarf: { many: "צעיפים", buy: 22, low: 40, high: 60 }, shirt: { many: "חולצות", buy: 38, low: 70, high: 100 } };
const GEAR = { drum: { price: 1400, ask: "תוף חדש, עמוק", done: "התוף החדש בפנים. עומר לא מפסיק ללטף אותו." }, flag: { price: 2200, ask: "דגל ענק למעקה", done: "עשרה מטר של בד. צריך ארבעה אנשים רק לקפל אותו." }, store: { price: 900, ask: "מנעול ומדפים למחסן", done: "עכשיו המחסן נראה כמו מחסן. ואף אחד לא נכנס בלי מפתח." } };
async function openBox() {                               // הפעם הראשונה שרואים כמה כסף יש
  const id = some("nir");
  await says(id, "בוא שנייה, מנהל. יש משהו שרק ששון ראה עד היום.", "קופסת פח של עוגיות. זאת הקופה של כל הארגון."); st.cash = 3400; showCash();
  await says(id, `${nis(3400)}. זה הכול. ${st.members} איש שמשלמים עשרים שקל בחודש, מה שנכנס מצעיפים, ומה ששמים בדלי ביציע.`, "ומזה דגלים, אבוקות, אוטובוסים וקנסות. לא יספיק להכול. אף פעם לא מספיק להכול.");
  if (await choose("כל שקל עובר דרכך, ואני רואה כל שקל.", "תתלה פתק על הקיר. שכולם יידעו כמה יש.") === 0) { add("respect", 4); await says(id, "יפה. אני כותב הכול במחברת, ובטלפון שלך."); } else { add("loyalty", 5); await says(id, "על הקיר? דודו ישאל כל יום למה אין פיצה. אבל בסדר, זה הוגן."); }
  await says(id, "רוצה להזמין צעיפים, או לקנות משהו? תבוא אליי מתי שבא לך."); remember("הקופה אצלך. לענייני כסף מדברים עם ניר");
}
/* מתי שרוצים: ניגשים לניר ומדברים על כסף */
async function desk(id) {
  await says(id, st.cash < 0 ? `אנחנו בחוב. ${nis(st.cash)}. תגיד לי שיש לך רעיון.` : `יש לנו ${nis(st.cash)}. ${pick(["מה עושים איתם?", "דיברת, אז אני מקשיב.", "ספרתי פעמיים."])}`);
  const gear = Object.keys(GEAR).filter(k => !st.gear[k]), v = await pickOf([["להזמין סחורה", "goods"], ["לקנות משהו לארגון", "gear"], ["סתם באתי להגיד שלום", ""]]);
  if (!v) return smalltalk(id);
  if (v === "goods") {
    await says(id, `נשארו לנו ${st.stock.scarf} צעיפים ו־${st.stock.shirt} חולצות. מוכרים אותם לפני כל משחק.`); const o = [["scarf", 50], ["scarf", 120], ["shirt", 40]].map(([k, n]) => [k, n, GOODS[k].buy * n]).filter(x => can(x[2]));
    if (!o.length) return says(id, "אבל אין לנו כסף להזמנה. אפילו לא לקטנה.");
    const g = await pickOf([...o.map(x => [`${x[1]} ${GOODS[x[0]].many}, ${nis(x[2])}`, x]), ["לא עכשיו", null]]); if (!g) return says(id, "אין בעיה. הם לא בורחים לשום מקום.");
    const [k, n, sum] = g, w = GOODS[k]; await says(id, "ובכמה מוכרים?"); const low = await choose(`${w.low} שקל. שכל אחד יוכל.`, `${w.high} שקל. זה הולך לארגון.`) === 0;
    st.stock[k] += n; st.price[k] = low ? w.low : w.high; pay(-sum, `${n} ${w.many}`); if (low) add("loyalty", 1); return says(id, low ? "יפה. גם ילדים יקנו." : "יקר, אבל זה שלנו. מי שאוהב ישלם.");
  }
  const g = await pickOf([...gear.filter(k => can(GEAR[k].price)).map(k => [`${GEAR[k].ask}, ${nis(GEAR[k].price)}`, k]), can(350) && st.fed !== st.turn && [`פיצות לכולם הערב, ${nis(350)}`, "food"], ["לא עכשיו", null]]);
  if (!g) return says(id, "חכם. כסף ששומרים הוא כסף שיש.");
  if (g === "food") { st.fed = st.turn; pay(-350, "פיצות לכולם"); add("loyalty", 4); return says(id, "עשר פיצות. דודו כבר שאל אם שתיים מהן שלו."); }
  st.gear[g] = 1; pay(-GEAR[g].price, GEAR[g].ask); add("respect", 4); if (g === "flag") F.match = "הדגל הענק נפתח לראשונה. לרגע אחד לא רואים את המגרש."; if (g === "drum") F.match = "עומר נותן מכה אחת בתוף החדש. כל היציע מרגיש אותה בבטן."; return says(id, GEAR[g].done);
}
/* שלושה רעיונות לתפאורה, לפי מה שקורה עכשיו. לא חוזרים על מה שכבר הוצע לאחרונה */
function ideas() {
  const key = `${Season.state.year}-${c.m.round}`; if (st.ideas?.key === key) return st.ideas.list; const old = st.ideasOld || [], w = { memory: here("avi") && !F.shimon ? 2 : 0, sting: c.size > 1 ? 2 : 1, board: 1.2, tickets: c.home ? 1.2 : 0, kids: c.home ? 1.2 : 0, norace: 1 + (F.hates || 0) * 2, city: 1.3, beast: c.home ? 1.6 : 0, still: c.last?.d < 0 ? 4 : 0, dream: c.rank <= 3 && st.turn > 3 ? 3 : 0, road: c.home ? 0 : 4 };
  const list = Object.keys(w).filter(k => w[k]).map(k => [k, Math.random() ** (1 / w[k]) * (old.includes(k) ? 0.3 : 1)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); st.ideas = { key, list }; st.ideasOld = [...list, ...old].slice(0, 7); return list;
}
/* שולחן הציור: השחקן מעצב, רואה מחיר, ומאשר או מוותר */
const prices = () => { const t = cost("tifo"), f = cost("fire") / 11, n = x => Math.round(x / 10) * 10; return { cloth: [0.9, 2, 3.8].map(k => n(t * k)), cards: [0.5, 1.1, 2].map(k => n(t * k)), slogan: n(t * 0.25), fire: n(f), smoke: n(f * 0.7), cash: Math.max(0, st.cash), ban: (st.ban || 0) > st.turn, sug: ideas(), ctx: { them: c.them, seed: c.m.round * 7 + Season.state.year } }; };
function table(tab) { save(); keys.clear(); const f = $("table"); return new Promise(done => { window.designed = made => { window.designed = null; f.hidden = true; f.src = "about:blank"; window.focus(); done(made); }; f.src = `tifo.html?tab=${tab}&plan=${encodeURIComponent(JSON.stringify(prices()))}`; f.hidden = false; f.focus(); }); }
/* אחרי ההחלטה איך באים: הנסיעה והדלי */
async function roads(id) {
  if (!c.home) {
    const sum = cost("bus"); await says(id, `והאוטובוס. ${nis(sum)}. מי משלם?`);
    const v = await pickOf([can(sum) && ["הקופה. שכולם יוכלו לבוא.", 1], can(sum / 2) && ["חצי הקופה, חצי הנוסעים.", 0.5], ["כל אחד על עצמו הפעם.", 0]]); if (v) pay(-sum * v, `אוטובוס ל${c.m.ground}`); add("loyalty", v === 1 ? 6 : v ? 2 : -3); await says(id, v === 1 ? "אז אף אחד לא נשאר בבית." : v ? "הוגן." : "אני אגיד להם. יהיו כמה פרצופים.");
  }
  if (st.turn - (st.bucket ?? -9) < 2 && c.size < 4) return;
  await says(id, pick(["מעבירים דלי ביציע מחר?", "ודלי? להעביר מחר בין השורות?"])); if (await choose("כן. מי שיכול, שישים.", "לא. נותנים להם לנוח מזה.") === 0) { if (st.turn - (st.bucket ?? -9) < 2) add("loyalty", -3); st.bucket = st.turn; st.plan.bucket = true; } else add("loyalty", 1);
}
/* מה נכנס ומה יצא במשחק. התרומות אף פעם לא יותר מ־5,000 */
function income(r, p) {
  const win = r.d > 0, lost = r.d < 0, size = p?.size || 1, ours = Math.max(150, p?.ours || 600), out = [], near = 0.85 + Math.random() * 0.3; let sum = 0; const got = (n, text) => { n = Math.round(n / 10) * 10; sum += n; pay(n, text, true); };
  for (const k in GOODS) { const w = GOODS[k], n = Math.min(st.stock[k], Math.round(Math.sqrt(ours) * (k === "scarf" ? 0.28 : 0.13) * (win ? 1.35 : lost ? 0.7 : 1) * (st.price[k] === w.high ? 0.6 : 1) * (has("camera") ? 1.3 : 1) * (r.us ? 1 : 0.6) * near)); if (n) { st.stock[k] -= n; got(n * st.price[k], `נמכרו ${n} ${w.many}`); out.push(`${n} ${w.many}`); } }
  let given = 0; if (p?.bucket) { given = Math.min(5000, Math.round([0, 380, 750, 1350, 2400, 3900][size] * Math.max(0.35, Math.min(1.25, ours / 9000)) * (win ? 1.2 : lost ? 0.8 : 1) * (0.8 + stats.loyalty / 250) * near / 10) * 10); got(given, "הדלי ביציע"); }
  st.members = Math.max(30, st.members + (win ? Math.floor(Math.random() * (st.members > 140 ? 2 : 4)) : lost ? -Math.floor(Math.random() * (st.members > 140 ? 5 : 3)) : 0)); let dues = 0; if (st.turn - (st.dues ?? 0) >= 4) { st.dues = st.turn; dues = st.members * 20 * (has("money") ? 1.3 : 1); got(dues, "דמי חבר"); }
  let fine = 0; if (p?.how === "fire" && !p.caught && Math.random() < 0.2 + size * 0.03 + stats.heat / 350) { fine = 700 + size * 200; got(-fine, "קנס על האבוקות"); }
  return { sum, out, given, dues, fine };
}
async function count(r, p) {
  if (!rich()) return; const i = income(r, p); save();
  const lines = [i.out.length && `מכרנו ${i.out.join(" ו־")}.`, i.given && (i.given >= 4500 ? `הדלי חזר עם ${nis(i.given)}. אנשים שמו שטרות מקופלים, בלי להסתכל.` : `בדלי היו ${nis(i.given)}. וגם כפתור, וכרטיס אוטובוס.`), i.dues && `נכנסו דמי חבר, ${nis(i.dues)}. אנחנו כבר ${st.members}.`, i.fine && `ויש קנס על האבוקות. ${nis(i.fine)}. הגיע לפני שהעשן ירד.`].filter(Boolean); if (!lines.length) return;
  const id = some("nir"), end = st.cash < 0 ? `אנחנו במינוס ${nis(st.cash)}. צריך לדבר על זה.` : `בקופה עכשיו ${nis(st.cash)}.`;
  if (i.fine || i.given >= 2500 || (st.counted = (st.counted || 0) + 1) < 3) await beat(id, async () => { await says(id, lines[0], [...lines.slice(1), end].join(" ")); tone(1320, 0.05, 0.18); }, id === "nir" ? "ניר סופר את הקופה" : "ספרו את הקופה, ומחכים לך", Math.random() < 0.6);
  else { message(P("nir").name, [...lines, end].join(" ")); remember(`הקופה: ${i.sum < 0 ? "יצאו" : "נכנסו"} ${nis(i.sum)}`); }
}

/* ---------- אנשים חדשים. מבקשים להצטרף, ואתה מחליט. חלק לא מה שהם נראים ---------- */
const JOIN = [
  { name: "עידו", slot: 0, trait: "painter", look: { hairColor: "חום", design: "פס חזה" }, hi: ["אמרו לי לבקש את המנהל. זה אתה, נכון?", "אני צובע בתים. קיר של שלושה מטר, בלי רעידה ביד. ובלילה אני מצייר, ואף אחד לא רואה."], ask: [["למה דווקא אצלנו?", "ראיתי את השלט שלכם מהכביש. הוא היה עקום. זה הציק לי שבוע."], ["תצייר לי משהו עכשיו.", "הנה, על מפית. זה מוטי. אל תראה לו."]], in: "עידו כבר בדק את הצבעים במחסן. חצי מהם יבשו, הוא אומר. יצא לנו זול יותר לעשות דגלים.", talk: ["צבע אדום זה הכי קשה. הוא תמיד רוצה להיות ורוד.", "אל תיגע, זה עוד רטוב."] },
  { name: "ברק", slot: 1, trait: "hot", look: { hairColor: "שחור", skin: "שזוף", build: "רחב", pants: "#151515" }, hi: ["אני בא לעמוד לידכם. מי שמסתכל עליכם עקום, שיבוא אליי.", "אתם צריכים אחד כמוני."], ask: [["מה אתה אוהב בקבוצה?", "בקבוצה? … את האווירה."], ["ואם אני מבקש ממך לעמוד בשקט?", "אני? בשקט? תלוי מי מבקש."]], in: "ברק עומד בשורה הראשונה. קרוב מדי לשוטרים, אם תשאל אותי.", talk: ["הסדרן הזה הסתכל עליי. ראית איך הוא הסתכל?", "אני רגוע. מה, לא רואים שאני רגוע?"] },
  { name: "יוסי", slot: 0, trait: "money", look: { hairColor: "אפור", glasses: "ראייה", build: "רחב", design: "הקלאסית" }, hi: ["אני רואה חשבון. שלושים שנה אני יושב ביציע הרגיל, עם כרית.", "נמאס לי מהכרית."], ask: [["ואתה תעמוד תשעים דקות?", "אעמוד שמונים. עשר דקות אני אדבר עם הגב שלי."], ["מה אתה יודע לעשות?", "לשאול אנשים איפה דמי החבר שלהם. בנימוס. הם תמיד משלמים."]], in: "יוסי עבר על המחברת שלי. מצא שלוש טעויות, וחייך כל הלילה. מעכשיו דמי החבר נכנסים כמו שצריך.", talk: ["תשמור קבלות. בסוף תודה לי.", "עמדתי שמונים ושתיים דקות. שיא."] },
  { name: "אלי", slot: 1, trait: "spy", look: { hairColor: "חום", plain: true, colors: ["#39424a"] }, hi: ["שלום. אני חדש בעיר. תמיד אהבתי אווירה.", "אפשר להצטרף? אני יכול לעזור בכול."], ask: [["מאיזו שכונה אתה?", "מ… מהמרכז. איפה שהבניינים."], ["איזה משחק אתה הכי זוכר?", "את כולם. אבל ספר לי אתה, כמה אנשים אתם? ואיפה שומרים את הציוד?"]], in: "אלי עוזר בכול. הוא גם שואל על הכול.", talk: ["אז מתי נפגשים מחר? סתם, שאדע.", "תזכיר לי, מי מחזיק את המפתח?"] },
  { name: "שחר", slot: 0, trait: "camera", look: { hairColor: "בלונד", design: "אלכסון", build: "רזה" }, hi: ["אני מצלם חתונות. תמיד אותה חתונה, עם אנשים אחרים.", "אתם הדבר היחיד בעיר שלא מבקש ממני לחייך."], ask: [["מה תעשה עם התמונות?", "אשים את הצעיפים שלכם על אנשים אמיתיים. תראה איך הם נמכרים."], ["ואם מישהו לא רוצה להצטלם?", "אז אני מוחק. מול העיניים שלו."]], in: "שחר העלה תמונה אחת של הצעיף. קיבלנו ארבעים הודעות.", talk: ["תזוז חצי צעד שמאלה. יפה. לא, אני לא מצלם, סתם יפה.", "האור פה נורא. אני אוהב אותו."] },
  { name: "חיים", slot: 1, trait: "driver", look: { hairColor: "אפור", skin: "שזוף", build: "רחב", design: "הקלאסית" }, hi: ["אני נהג אוטובוס. כל לילה חוזר לחניון עם חמישים מושבים ריקים.", "חשבתי, חבל."], ask: [["ומה הבוס שלך אומר?", "הבוס שלי יושב איתכם ביציע. שורה תשע."], ["אתה נוסע מהר?", "אני נוסע נכון. מהר זה לאנשים שיצאו מאוחר."]], in: "חיים סידר לנו מחיר על האוטובוסים. הוא מבקש רק שלא יאכלו גרעינים.", talk: ["חגורות. אני לא מתניע בלי חגורות.", "קליפה אחת על הרצפה ואני עוצר בצד."] },
  { name: "ג'וני", slot: 0, trait: "rich", look: { hairColor: "ג'ינג'י", cap: "בלי", glasses: "שמש", pants: "#b9a06c" }, hi: ["תשמע, אני אדם פשוט. אבא שלי פחות.", "אלפיים שקל לקופה, עכשיו. ואני עומד לידך על המעקה."], ask: [["ואם אני אומר שורה עשרים?", "עשרים? … אפשר חמש־עשרה?"], ["מתי היית במשחק בפעם האחרונה?", "ראיתי תקציר. זה נחשב, לא?"]], in: "ג'וני שילם. דודו שאל כמה עולה המקום שלו.", talk: ["יש פה חניה מסודרת?", "אבא שלי שאל אם נותנים קבלה."] },
  { name: "נתנאל", slot: 1, trait: "heart", look: { hairColor: "שחור", glasses: "ראייה", build: "רזה" }, hi: ["אני לא יודע אם זה המקום. עברתי לעיר לבד, לעבודה.", "אני גר מעל המכולת. אני שומע אתכם מהחלון, ואני כבר יודע חצי מהשירים."], ask: [["איזה חצי?", "את החצי שצועקים. השאר אני ממציא."], ["יש לך עם מי ללכת למשחק?", "עוד לא."]], in: "נתנאל ישב הערב ליד אבי שלוש שעות. לא ראיתי את אבי צוחק ככה מזמן.", talk: ["אתמול בעבודה שרתי בלי לשים לב. כולם הסתכלו.", "אמא שלי שאלה אם הכרתי אנשים. שלחתי לה תמונה של כל היציע."] },
  { name: "אורן", slot: 0, trait: "rival", look: { hairColor: "שחור", skin: "שזוף", design: "חצי חצי", height: "נמוך" }, hi: ["אני אגיד את זה מההתחלה, שלא יגידו לך אחרים. עד גיל שתים־עשרה אהדתי קבוצה אחרת.", "ואז חבר לקח אותי ליציע שלכם. זהו. נגמר."], ask: [["ואם נשחק נגדם?", "אז אני אצעק הכי חזק. אני הרי יודע מה כואב להם."], ["מי החבר?", "הוא בחוץ, עם עוד חמישה. הם מתביישים להיכנס."]], in: "אורן הביא שישה חברים. דודו עדיין מסתכל עליו עקום, אבל שמר לו מקום.", talk: ["אל תספר לדודו, אבל עוד יש לי את הצעיף הישן. במרתף. בארגז סגור.", "הבאתי עוד אחד. הוא בסדר, הוא רק שקט."] }
];
const NAMES = ["אסף", "ליאור", "גיל", "עמית", "רן", "איציק", "יניב", "שלומי", "אדיר", "בני", "קובי", "תומר", "מוחמד", "סלים", "ולדי", "אבבה", "אלמוג", "צחי", "נדב", "רמי"], JOBS = [["טבח", "אני מבשל למאתיים איש ביום. תנו לי סיר."], ["חשמלאי", "אם משהו פה מהבהב, זה כבר מציק לי."], ["סטודנט", "יש לי מבחן ביום ראשון. אז באתי לפה."], ["שליח", "אני מכיר כל רחוב וכל קיצור בעיר."], ["מורה", "אני צועק כל היום על ילדים. הקול שלי מוכן."], ["גנן", "אני רגיל לחכות שמשהו יגדל."], ["מוסכניק", "הידיים שחורות, זה לא יורד. אל תיבהלו."], ["אח בבית חולים", "אחרי משמרת לילה אני צריך לצעוק איפה שמותר."]];
const WHYS = [["אבא שלי הביא אותי כשהייתי ילד. עכשיו אני רוצה לבוא לבד.", "heart"], ["החברים שלי התחתנו. נשארתי עם הקבוצה.", "heart"], ["ראיתי אתכם צועדים מתחת לבית, וירדתי בנעלי בית.", "heart"], ["אני יודע לתפור. גם בד של עשרה מטר.", "painter"], ["שמעתי שיש אצלכם אקשן.", "hot"], ["אני רוצה לעמוד קרוב. הכי קרוב לשוטרים שאפשר.", "hot"], ["אני פשוט רוצה לדעת איך הכול עובד אצלכם. הכול.", "spy"], ["יש לי שמונה חברים שמחכים לשמוע אם זה בסדר.", "rival"]];
const TALK = ["פעם ראשונה שאני עומד פה ולא בחוץ.", "למדתי עוד שיר. נשארו לי ארבעה.", "מישהו שמר לי מקום אתמול. אני לא יודע מי, אבל תודה."];
function candidate() {
  const met = st.met || [], left = JOIN.filter(j => !met.includes(j.name)), taken = st.crew.map(x => x.name), names = NAMES.filter(n => !taken.includes(n) && !met.slice(0, 12).includes(n));
  if (left.length && (met.length < 3 || Math.random() < 0.7)) { const { hi, ask, in: _, ...rest } = pick(left); return rest; }
  const [job, line] = pick(JOBS), [why, trait] = pick(WHYS);
  return { name: pick(names.length ? names : NAMES), slot: Math.floor(Math.random() * 2), trait, job, line, why, talk: TALK, look: { hairColor: pick(["שחור", "חום", "טבעי", "אפור", "בלונד"]), skin: pick(["טבעי", "שזוף", "חום"]), build: pick(["רגיל", "רזה", "רחב"]), glasses: pick(["בלי", "בלי", "ראייה"]), design: pick(Object.keys(DESIGNS)), height: pick(["רגיל", "גבוה", "נמוך"]) } };
}
const GUESTS = ["new1", "new2"];
/* מי מהחדשים נמצא הערב. לכל אחד מהשניים יש גוף אחד, ומלבישים אותו מחדש כשהמסך שחור */
function regulars() {
  const out = []; GUESTS.forEach((id, slot) => {
    const a = P(id); if (!a) return; const x = st.guest?.slot === slot ? st.guest : pick(st.crew.filter(y => y.slot === slot).slice(0, 8)); if (!x) return;
    if (a.wears !== x.name) { outfit(a.person, { ...plainLook, ...x.look }); a.wears = x.name; } a.name = x.name; a.who = x; out.push(id);
  }); return out;
}
async function joins() {                                 // מישהו חדש מחכה ליד הדלת
  const g = st.guest, id = GUESTS[g.slot], full = JOIN.find(j => j.name === g.name && !g.job); if (!here(id)) return;
  await beat(id, async () => {
    await says(id, ...(full ? full.hi : [`שלום. אני ${g.name}. ${g.job}.`, `${g.line} ${g.why}`]));
    const qs = full ? full.ask : [["ואם מפסידים חמש פעמים ברצף?", g.trait === "hot" ? "אז מישהו ישלם על זה." : g.trait === "spy" ? "אז… מה אתם עושים במקרה כזה? איפה נפגשים?" : "אז אני בא גם בשישית."], ["מה אתה יכול לתת לארגון?", g.trait === "hot" ? "ידיים." : g.trait === "spy" ? "תגיד לי מה צריך, ומי אחראי על מה." : g.trait === "rival" ? "שמונה זוגות ידיים. ומכונית אחת." : "את הזמן שלי. יש לי הרבה."]], q = await choose(...qs.map(x => x[0])); await says(id, qs[q][1]);
    const v = await choose("ברוך הבא. אתה איתנו.", "שלושה משחקים איתנו, ואז נחליט.", "לא הפעם, אחי."); st.met = [g.name, ...(st.met || [])]; st.guest = null; st.lastGuest = st.turn;
    if (v === 2) { add("respect", g.trait === "hot" || g.trait === "spy" ? 3 : -1); await says(id, g.trait === "spy" ? "בטוח? … טוב. חבל." : "הבנתי. נתראה ביציע הרגיל."); P(id).goTo(-4.2, 4).then(() => away_(id, 9)); return; }
    st.crew.unshift({ ...g, trial: v === 1, turn: st.turn }); st.crew.length = Math.min(30, st.crew.length); st.members++; st.later.push({ turn: st.turn + 3, name: g.name });
    if (v === 0) { add("loyalty", 2); if (g.trait === "rich") { pay(2000, "ג'וני, בשביל המעקה"); add("loyalty", -5); } await says(id, g.trait === "heart" ? "באמת? … תודה. אני לא יודע מה עושים עכשיו. עומדים פשוט?" : "לא תצטער על זה."); if (full?.in) message("ניר", full.in); } else await says(id, "שלושה משחקים. אני אהיה שם לפני כולם.");
  }, "מישהו חדש שואל עליך");
}
/* מה יצא מהאנשים שקיבלת */
function results() {
  for (const l of st.later.filter(l => l.turn <= st.turn)) {
    const x = st.crew.find(y => y.name === l.name); if (!x) continue; const bad = x.trait === "hot" || x.trait === "spy", out = () => { st.crew = st.crew.filter(y => y !== x); st.members--; };
    if (x.trial) { x.trial = false; if (bad) { out(); add("respect", 3); message("ניר", `שלושה משחקים הספיקו לי. ${x.name} לא בשבילנו. ${x.trait === "hot" ? "כל משחק הוא חיפש עם מי לריב." : "הוא שאל את עומר ארבע פעמים איפה המחסן."} נפרדנו יפה.`); } else { add("loyalty", 2); message("ניר", `${x.name} עבר את שלושת המשחקים. הגיע ראשון לכולם. הוא בפנים.`); if (x.trait === "rich") pay(2000, "ג'וני, בשביל המעקה"); if (x.trait === "rival") st.members += 6; } continue; }
    if (x.trait === "hot") { out(); add("heat", 8); pay(-900, `קנס בגלל ${x.name}`, true); message("ניר", `${x.name} הסתבך עם סדרן, והארגון קיבל קנס של ${nis(900)}. אמרתי לו שלא יבוא יותר.`); }
    else if (x.trait === "spy") { out(); add("heat", 11); pay(-300, "מנעולים חדשים", true); message("עומר", `${x.name} לא עונה, והמספר שלו לא קיים. אתה זוכר כמה הוא שאל? החלפתי את כל המנעולים.`); }
    else if (x.trait === "heart") { add("loyalty", 4); message(x.name, "אתמול מישהו מהיציע זיהה אותי ברחוב ואמר לי שלום. רציתי שתדע."); }
    else if (x.trait === "rival") { st.members += 6; message("ניר", `${x.name} הביא עוד שישה. אני צריך מחברת גדולה יותר.`); }
    else if (x.trait === "rich") { add("respect", -3); message("דודו", "ג'וני עזב בדקה השבעים, בגלל הפקקים. אני לא אומר כלום."); }
  }
  st.later = st.later.filter(l => l.turn > st.turn);
}

/* ---------- הסיפורים הארוכים. כל אחד נמשך על פני העונה, פרק פה ופרק שם ---------- */
const ARCS = {
avi: [
  { who: "avi", text: "אבי מחזיק משהו ורוצה להראות לך", run: async () => {
    await says("avi", "בוא. חיכיתי שתהיה לבד.", "זאת המחברת של אבא שלך ושלי. כל משחק שהיינו בו ביחד. תאריך, תוצאה, ומי שכח להביא גרעינים.");
    if (hero?.bar?.avi) await says("avi", "אתה זוכר שסיפרתי לך עליו? אז הנה הכתב שלו. נורא, כמו השירה שלו.");
    await says("avi", "העמוד האחרון ריק. לא היה לי לב לכתוב בו.");
    if (await choose("אני אכתוב בו. מהמשחק מחר.", "תמשיך לכתוב אתה, אבי.") === 0) { F.book = "me"; add("loyalty", 6); await says("avi", "אז קח. ותכתוב גם כשמפסידים. במיוחד כשמפסידים."); remember("המחברת של אבא אצלך"); }
    else { F.book = "avi"; add("respect", 4); await says("avi", "טוב. אבל אתה מכתיב לי. העיניים שלי כבר לא מה שהיו."); remember("אבי ממשיך לכתוב במחברת"); }
  } },
  { who: "avi", text: "אבי יושב בצד. הוא לא נראה טוב", run: async () => {
    await says("avi", "לא, לא, הכול טוב. סתם שיעול.", "טוב. לא סתם. הרופא אומר בלי יציע השנה. מדרגות, קור, צעקות.", "תעשה לי טובה. אל תספר להם. אני לא רוצה שיסתכלו עליי ככה.");
    if (await quick(0, "זה נשאר בינינו.", "אבי, הם חייבים לדעת.") === 0) { F.aviSecret = true; add("loyalty", 3); await says("avi", "אתה הבן של אבא שלך."); }
    else { F.aviSecret = false; add("respect", 3); await says("avi", "אתה עקשן. גם הוא היה.", "טוב. תגיד לששון. רק לו."); }
    F.away.avi = st.turn + 5; remember("אבי לא יבוא בתקופה הקרובה"); message("אבי", "תשירו חזק. אני שומע מהחלון.");
  } },
  { who: "nir", now: true, when: () => missing("avi"), text: "ניר שואל על אבי", run: async () => {
    await says("nir", "המקום של אבי ריק כבר כמה שבועות. התקשרתי, הוא אומר 'שפעת'.");
    if (F.aviSecret) { if (await choose("הוא חולה. הוא ביקש שלא אספר.", "אם הוא אמר שפעת, אז שפעת.") === 0) { add("respect", 4); await says("nir", "ואתה סחבת את זה לבד? בפעם הבאה תסחוב איתי."); } else { add("loyalty", -6); await says("nir", "בסדר. אבל אני רואה עליך שאתה משקר, אחי."); F.nirDoubt = true; } }
    else await says("nir", "ששון סיפר לי. למה אתה לא סיפרת?");
    await says("nir", "אז מה עושים? הוא יושב לבד בבית כשאנחנו שרים.");
    if (await choose("הולכים אליו כולם, עם התוף.", "מתקשרים אליו מהיציע, שישמע.") === 0) { F.aviVisit = "home"; add("loyalty", 8); add("heat", 2); await says("nir", "עם התוף? השכנים שלו ימותו. מתי יוצאים?"); message("אבי", "השכנה מלמטה הזמינה משטרה. אחר כך היא ביקשה עוד שיר. תודה, ילדים."); }
    else { F.aviVisit = "call"; add("loyalty", 5); F.match = "ניר מרים את הטלפון גבוה. אבי על הקו, שומע הכול."; await says("nir", "אני מחזיק את הטלפון למעלה כל המשחק. שייפול לי היד."); }
  } },
  { who: "avi", when: () => !missing("avi"), text: "אבי חזר!", run: async () => {
    await says("avi", "מה אתם מסתכלים? לא ראיתם איש זקן?", !F.aviVisit ? "ספרתי את השבועות. גם את השירים, מהחלון." : F.aviVisit === "home" ? "מאז שבאתם עם התוף, כל הבניין אוהד. חוץ מהשכן בקומה שלוש, הוא של כדורסל." : "שמעתי כל שיר בטלפון. בדקה השבעים דודו מזייף, תגיד לו.");
    await says("avi", "הרופא אמר משחק אחד. בישיבה.");
    if (await choose("אתה פותח מחר את השיר הראשון.", "אתה יושב לידי, ליד המעקה.") === 0) { add("respect", 7); F.match = "שקט ביציע. אבי מתחיל לבד, בקול רועד. ואז כולם נכנסים."; await says("avi", "אני? אני אשכח את המילים.", "לא. לא אשכח."); }
    else { add("loyalty", 7); F.match = "אבי ליד המעקה, עם הצעיף. הוא לא מסתכל על המשחק. הוא מסתכל על היציע."; await says("avi", "ליד המעקה. שם עמדנו, הוא ואני."); }
  } },
  { who: "avi", when: () => !missing("avi"), text: "לאבי יש משהו בשבילך", run: async () => {
    await says("avi", "תן יד. לא, פתוחה.", "זה הצעיף של אבא שלך. האמיתי. הוא נתן לי אותו במשחק האחרון שלו ואמר: תן לו כשהוא יעמוד מולם.", "אז הנה. אתה עומד מולם.");
    await quick(0, "אני לא יודע מה להגיד.", "הוא יהיה איתי בכל משחק."); add("loyalty", 10); add("respect", 5); await says("avi", "אל תגיד כלום. תרים אותו מחר, שיראה."); F.scarf = true; F.match = "הצעיף של אבא באוויר. אבי מוריד את המשקפיים."; remember("קיבלת את הצעיף של אבא");
  } }
],
leak: [
  { who: "omer", text: "עומר מסמן לך, בשקט", run: async () => {
    await says("omer", "בוא לפה. בלי שישמעו.", "אתמול בדקו את המחסן שלנו. ידעו בדיוק איזה דלת. רק אנחנו יודעים איזה דלת.");
    if (hero?.bar?.leaked) await says("omer", "ואל תגיד לי שזה מהזר ההוא מהבר. זה היה מזמן, והמחסן חדש.");
    await says("omer", "מישהו מפה מדבר.");
    if (await quick(0, "נבדוק בשקט. אני ואתה.", "אני שואל את כולם, עכשיו.") === 0) { F.leak = "quiet"; add("respect", 4); await says("omer", "טוב. אני אפתח עיניים. אתה תפתח אוזניים."); }
    else { F.leak = "loud"; add("loyalty", -5); add("respect", 2); await says("omer", "אתה תשאל, וכולם יסתכלו אחד על השני. ככה מתפרקים. אבל אתה המנהל."); message("דודו", "אז עכשיו כולנו חשודים? נחמד."); }
    add("heat", 8);
  } },
  { who: "stranger", with: ["stranger"], when: () => SITE_ID === "bar", text: "הזר חזר. הוא יושב בקצה הבר", run: async () => {
    await says("stranger", "אתה זוכר אותי.", "אני לא מחפש אתכם. אני מחפש מישהו אחד, ואני רוצה שהוא יגיע הביתה בשלום.");
    if (await quick(1, "מי אתה? תגיד עכשיו או שתצא.", "שב. תדבר.") === 0) { add("respect", 4); await says("stranger", "אם אגיד לך, אני הורס לו את החיים פה. תשאל את רועי. בעדינות."); }
    else { add("loyalty", 3); await says("stranger", "אני שוטר. לא בתפקיד. יש לי אח קטן, והוא עומד אצלכם ביציע.", "קוראים לו רועי."); F.knows = true; }
    remember("הזר מכיר את רועי");
  }, after: () => { P("stranger").goTo(-4.2, 4).then(() => away_("stranger", 4)); } },
  { who: "roi", text: "רועי לא מסתכל לך בעיניים", run: async () => {
    await says("roi", "אתה יודע, נכון?", F.knows ? "כן. הזר הוא אח שלי. והוא שוטר." : "הזר מהבר. הוא אח שלי. והוא שוטר.", "הוא מתקשר לפני כל משחק, שואל איפה אני. אני עונה. לא חשבתי שהוא מעביר את זה הלאה.", "לא מכרתי אף אחד. פשוט עניתי לאח שלי.");
    if (await choose("אתה נשאר. אבל אתה מספר לכולם בעצמך.", "תצא לכמה שבועות. שזה יירגע.") === 0) { F.roi = "stay"; add("loyalty", 8); await says("roi", "מול כולם? טוב. עדיף ממני ולא מדודו."); message("רועי", "חבר'ה, אני צריך להגיד לכם משהו, ואני רוצה שתשמעו את זה ממני."); }
    else { F.roi = "out"; F.away.roi = st.turn + 3; add("respect", 4); add("loyalty", -4); await says("roi", "מגיע לי.", "רק תגיד לדודו שיפסיק לספור אותי."); message("דודו", "רועי עזב את הקבוצה. מה קרה??"); }
    add("heat", -6);
  } },
  { who: "roi", when: () => !missing("roi"), text: "רועי ביקש לדבר איתך", run: async () => {
    if (F.roi === "out") {
      await says("roi", "עמדתי בחוץ בשלושת המשחקים האחרונים. ליד הגדר. שרתי משם.", "אפשר להיכנס?");
      if (await choose("תיכנס. הדגל שלך חיכה.", "תיכנס. אבל מתחילים מהתחלה.") === 0) { add("loyalty", 8); await says("roi", "דודו שמר עליו?", "אל תגיד לו שהתרגשתי."); } else { add("respect", 5); await says("roi", "סוחב ארגזים? אני סוחב ארגזים. כל השנה, אם צריך."); }
    } else {
      await says("roi", "אח שלי התקשר. הפעם אני שאלתי אותו.", "מחר יש בדיקה כפולה בשער. מי שלא מביא שטויות, נכנס רגיל.", "הוא אמר: תשמור עליהם. עלינו, הוא התכוון.");
      await choose("תגיד לו תודה.", "עכשיו יש לך שתי משפחות."); add("heat", -18); await says("roi", "כן. אחת מהן שרה יותר טוב."); remember("המשטרה רגועה יותר");
    }
  } }
],
nir: [
  { who: "nir", text: "ניר ליד הקופה, והוא חיוור", run: async () => {
    await says("nir", "אני צריך להגיד לך משהו לפני שמישהו אחר יגיד.", "הכסף של ההסעה. שמונה מאות שקל. הוא לא בקופסה.");
    if (await quick(0, "ניר. תסתכל עליי. איפה הכסף?", "אני אשלים. אל תגיד לאף אחד.") === 0) { F.nir = "asked"; add("respect", 4); await says("nir", "אני… תן לי שבוע. בבקשה. אני אסביר."); }
    else { F.nir = "covered"; add("loyalty", 5); await says("nir", "לא שאלת אפילו. למה לא שאלת?"); }
  } },
  { who: "nir", text: "ניר רוצה להסביר", run: async () => {
    await says("nir", "ניתקו לאמא שלי את החשמל. ביום חמישי, עם המקרר מלא.", "הקופסה הייתה ביד שלי. אני לא חיפשתי תירוץ, חיפשתי שמונה מאות שקל.");
    if (await choose("למה לא באת אלינו? בשביל זה אנחנו פה.", "אתה מחזיר כל שקל. ואף אחד לא יודע.") === 0) { F.nirPot = true; add("loyalty", 10); await says("nir", "כי התביישתי.", "דודו כבר שם מאתיים. איך הוא ידע?"); message("דודו", "אמא של ניר הכינה קובה לכל הארגון. כל החובות נמחקו."); }
    else { F.nirPot = false; add("respect", 6); await says("nir", "כל שקל. תודה שזה נשאר בינינו."); }
  } },
  { who: "nir", text: "לניר יש חדשות", run: async () => {
    await says("nir", "מצאתי עבודה. טובה. עם תלוש ועם הכול.", "היא בצפון. שעתיים וחצי מפה. משמרות גם בשבת.", "אם אתה אומר לי להישאר, אני נשאר.");
    if (await choose("סע. היציע לא בורח.", "תישאר. נמצא לך משהו פה.") === 0) { F.nirGone = "went"; F.away.nir = st.turn + 5; add("loyalty", 6); await says("nir", "ידעתי שתגיד את זה. קיוויתי שלא.", "הרשימות על השולחן. אל תיתן אותן לדודו."); message("ניר", "חדר קטן, חלון לים. תליתי את הצעיף במקום תמונה."); }
    else { F.nirGone = "stayed"; add("loyalty", 2); await says("nir", "מוטי אמר שיש אצלו משמרות בערב. אז אני נשאר.", "אני מקווה ששנינו לא נצטער."); }
  } },
  { who: "nir", when: () => !missing("nir"), text: "ניר פה!", run: async () => {
    if (F.nirGone === "went") { await says("nir", "החלפתי משמרת עם חצי מפעל כדי להיות פה.", "ולא באתי לבד. יש שם שנים־עשר אוהדים שלנו. לא היה להם עם מי לראות משחק. עכשיו יש."); await choose("אתה מנהל הסניף הראשון שלנו.", "אתה חסר פה, אתה יודע."); add("respect", 9); add("loyalty", 5); await says("nir", "כבר ציירתי להם שלט. יצא עקום. מושלם."); F.match = "שלט חדש ועקום על הגדר: הסניף של ניר."; remember("יש לארגון סניף בצפון"); }
    else { await says("nir", "אתה יודע מה קורה כשעובדים אצל מוטי? שומעים הכול.", "הוא רוצה לסגור את הבר. השכירות עלתה."); if (await choose("לא סוגרים. נעשה פה ערב לכל השכונה.", "אדבר עם מוטי לבד.") === 0) { add("respect", 7); await says("nir", "ערב שכונה. אני על הרשימות, ברור."); message("מוטי הברמן", "מאה וארבעים איש. נגמרה הקולה. לא סוגר."); } else { add("loyalty", 5); await says("nir", "הוא לא ידבר. אבל הוא יראה שבאת."); message("מוטי הברמן", "נשארים עוד שנה. אל תעשה מזה עניין."); } }
  } }
],
drum: [
  { who: "omer", text: "עומר ודודו רבים ליד התוף", need: ["dudu"], run: async () => {
    await says("omer", "תגיד לו שהשיר איטי. שיר צריך לנשום.");
    await says("dudu", "שיר איטי זה שיר ערש! היציע נרדם!");
    if (await choose("עומר צודק. לאט, שכולם ייכנסו.", "דודו צודק. מהר, שירעד הבטון.") === 0) { F.drum = "omer"; add("respect", 3); await says("omer", "תודה."); await says("dudu", "יופי. תביאו גם שמיכות."); } else { F.drum = "dudu"; add("respect", 3); await says("dudu", "הא! שמעת, מטרונום?"); await says("omer", "שמעתי. בהצלחה לידיים שלך."); }
    remember(F.drum === "omer" ? "דודו נפגע" : "עומר נפגע");
  } },
  { who: "roi", text: "רועי מודאג", run: async () => {
    const hurt = F.drum === "omer" ? "דודו" : "עומר"; await says("roi", `${hurt} לא עונה לי. מאז הריב על השיר הוא מגיע, עומד, הולך.`, "הם חברים מכיתה ג'. אני לא יודע להיות באמצע של זה.");
    if (await choose("אני הולך אליו עוד הערב.", "תן לזה זמן. הם יסתדרו.") === 0) { F.peace = true; add("loyalty", 7); await says("roi", "תביא לו שווארמה. זה עובד מכיתה ג'."); message(hurt, "קיבלתי את השווארמה. אני עדיין צודק. אבל תודה."); } else { F.peace = false; add("loyalty", -4); await says("roi", "מקווה. פעם אחת זה לקח להם שנתיים."); }
  } },
  { who: "omer", text: "קרה משהו לתוף", need: ["dudu"], run: async () => {
    await says("omer", "העור נקרע. ערב לפני משחק. אין לי עוד אחד.");
    await says("dudu", F.peace ? "יש לי. קניתי לך אחד ליום הולדת. אז קח עכשיו." : "אני… יש לי אחד. קניתי מזמן. לפני הריב.");
    await says("omer", "אתה קנית לי עור לתוף?"); await says("dudu", "אל תעשה פרצוף. תחזיק את הצד הזה.");
    if (await choose("תכתבו עליו את שני השמות.", "תכתבו עליו רק את שם הארגון.") === 0) { add("loyalty", 8); await says("dudu", "השם שלי ראשון. לפי האלף־בית. לא? אז לפי הגובה."); } else { add("respect", 6); await says("omer", "נכון. זה לא שלי ולא שלו."); }
    F.match = "עומר מכה, דודו שר. בפעם הראשונה מזה חודש, באותו קצב."; add("respect", 3);
  } }
],
bear: [
  { who: "nir", need: ["sasson"], text: "ניר רוצה לספר לך משהו על ששון", run: async () => {
    await says("nir", "אתמול במשחק, כשביקשת שקט, ששון הרים יד. וכולם הסתכלו עליו. לא עליך.", "הוא לא עשה את זה בכוונה. עשרים שנה היד שלו עולה לבד.");
    if (await choose("אני מדבר איתו.", "תן לו. הוא עוד לומד לרדת.") === 0) { F.bear = "talk"; add("respect", 6); await says("nir", "אתה הראשון שמדבר איתו על זה. תביא תה."); message("ששון \"הדוב\"", "צדקת. מחר הידיים שלי בכיסים."); } else { F.bear = "let"; add("loyalty", 5); await says("nir", "יפה מצדך. רק שלא יהיו לנו שני קברניטים."); }
  } },
  { who: "sasson", text: "ששון מחזיק מכתב", run: async () => {
    await says("sasson", "תקרא לי את זה. שכחתי משקפיים.", "לא שכחתי. אני רק רוצה לשמוע את זה ממישהו אחר.", "חמישה משחקים בלי כניסה לאצטדיון. בגלל ויכוח עם סדרן. אמרתי לו 'תתבייש'. זה כל מה שאמרתי.");
    if (await choose("אנחנו עומדים בחוץ איתך, דקה לפני כל משחק.", "נגיש ערעור. מסודר, עם עורך דין.") === 0) { F.ban = "stand"; add("loyalty", 8); add("heat", 5); await says("sasson", "דקה? ואז אתם נכנסים. מבטיחים לי שאתם נכנסים."); F.match = "לפני שנכנסתם, כל הארגון עמד דקה בחוץ, ליד ששון."; } else { F.ban = "law"; add("heat", -5); add("respect", 5); await says("sasson", "עורך דין. בזמני היינו הולכים הביתה וחוזרים עם כובע."); }
    F.away.sasson = st.turn + 4; F.throat = true;
  } },
  { who: "moti", now: true, when: () => missing("sasson"), text: "מוטי רוצה לספר לך על ששון", run: async () => {
    await says("moti", "הוא יושב פה כשאתם במגרש. לבד. מכבה את הקול בטלוויזיה.", "אומר שהוא שומע אתכם מהחלון. האצטדיון במרחק של שלושה קילומטר. אני לא אומר לו כלום.");
    if (await choose("מחר תלוי שלט: הדוב איתנו.", "מחר כולנו מתקשרים אליו בשריקת הסיום.") === 0) { add("loyalty", 7); add("respect", 3); F.match = "השלט נפתח לאורך כל המעקה: הדוב איתנו."; await says("moti", "אני אדליק את הטלוויזיה בזמן. ואביא מפיות. לעצמי."); } else { add("loyalty", 6); await says("moti", "כולכם? הטלפון שלו מלפני המבול. הוא יתפוצץ."); message("ששון \"הדוב\"", "מאתיים שיחות. עניתי לכולן. עכשיו באמת אין לי קול."); }
  } },
  { who: "sasson", when: () => !missing("sasson"), text: "ששון חזר, והוא מחייך", run: async () => {
    await says("sasson", "נגמר. אני נכנס מחר מהשער, כמו בן אדם.", "כל השבועות האלה שמעתי אתכם. ואתה יודע מה? לא הייתי חסר.", "זה הדבר הכי טוב שמישהו עשה לי, והכי כואב.");
    if (await choose("אתה תמיד חסר. תרים מחר יד, פעם אחת.", "אתה בנית את זה. אני רק שומר.") === 0) F.match = "ששון מרים יד. אלפי אנשים שותקים. הוא מסתכל עליך, ומוריד."; add("respect", 8); add("loyalty", 6); await says("sasson", "ילד טוב. תזמין לי תה. עם דבש.");
  } }
]
};

/* ---------- מה קורה השבוע. כל אירוע לפי המצב, ולא חוזר סמוך ---------- */
const WEEKS = {
  broke: { who: "nir", when: () => rich() && st.cash < 400 && !st.loan, run: async () => {
    await says("nir", st.cash < 0 ? `אנחנו בחוב, מנהל. ${nis(st.cash)}.` : `נשארו ${nis(st.cash)}. זה לא מספיק אפילו לסרט הדבקה.`, "אפשר לבקש מכולם לשים קצת. או שמוטי ילווה לנו.");
    if (await choose("כל אחד שם מה שהוא יכול. אני ראשון.", "תבקש ממוטי. נחזיר לו.") === 0) { pay(st.members * 16, "כולם שמו מהכיס"); add("loyalty", -3); add("respect", 3); await says("nir", "אבי שם חמישים ואמר שלא אספר. אז לא סיפרתי."); } else { pay(1800, "הלוואה ממוטי"); st.loan = st.turn + 4; await says("nir", "הוא אמר כן. הוא גם אמר 'ארבעה משחקים', והסתכל עליי ככה."); }
  } },
  hummus: { who: "roi", once: true, when: () => rich(), run: async () => {
    await says("roi", "הבעלים של החומוסייה פה ברחוב רוצה שהשם שלו יהיה על הצעיפים שלנו.", `הוא נותן ${nis(1500)}. ומנה על חשבונו.`);
    if (await choose("קח את הכסף. חומוס זה גם מסורת.", "על הצעיף יש רק שם אחד.") === 0) { pay(1500, "החומוסייה"); add("respect", -5); await says("roi", "צעיף עם חומוס. דודו כבר צוחק עלינו."); } else { add("loyalty", 6); await says("roi", "ככה אמרתי לו. בערך. הוא נתן לי את המנה בכל זאת."); }
  } },
  help: { who: "omer", when: () => rich() && st.cash > 900, run: async () => {
    await says("omer", fresh("help", ["האיש מהשורה השנייה, עם הכובע. שבוע הוא בבית חולים, ויש לו שלושה ילדים.", "לבחור שמוכר אצלנו את הצעיפים נשרף המטבח. הוא לא ביקש כלום. אני מבקש.", "הילד של אחד מהוותיקים צריך טיפול בחוץ לארץ. כל היציעים בעיר אוספים."]), "חשבתי שהקופה יכולה לעזור.");
    if (await choose(`${nis(800)} מהקופה. עוד הערב.`, "נעביר כובע פה, עכשיו. שכל אחד ישים.") === 0) { pay(-800, "עזרה לאחד משלנו"); add("loyalty", 9); await says("omer", "אני לוקח את זה אליו עכשיו. בלי לעשות מזה סיפור."); } else { add("loyalty", 4); await says("omer", "הכובע חזר מלא. גם דודו שם, וחשב שאף אחד לא ראה."); }
  } },
  missing: { who: "nir", once: true, when: () => rich() && st.cash > 900, run: async () => {
    await says("nir", "ספרתי שלוש פעמים.", `חסרים ${nis(400)} בקופה.`); pay(-400, "חסר. אף אחד לא יודע למה", true);
    if (await choose("תברר. בשקט, בלי להאשים.", "עזוב. נתחיל לספור מהתחלה.") === 0) { add("loyalty", 6); await says("nir", "כבר ביררתי. זה דודו.", "לרועי לא היה לשכירות. דודו שילם לו, והתבייש להגיד לי. הוא מחזיר חמישים בשבוע."); pay(400, "דודו החזיר"); } else { add("respect", -2); await says("nir", "אתה המנהל. אבל אני לא אשן."); }
  } },
  fake: { who: "dudu", when: () => rich() && c.home, run: async () => {
    await says("dudu", "מישהו מוכר צעיפים מזויפים ליד השער. בעשרים שקל. כתוב עליהם השם שלנו עם שגיאה.");
    if (await choose("תביא אותו אליי. שימכור את שלנו.", "עזוב אותו. שלכל ילד יהיה צעיף.") === 0) { const n = Math.min(st.stock.scarf, 15); st.stock.scarf -= n; pay(n * 30 || 200, n ? `${n} צעיפים, דרך המוכר מהשער` : "המוכר מהשער"); add("respect", 3); await says("dudu", "הוא נבהל, ואז חייך. הוא מוכר יותר טוב מרועי."); } else { add("loyalty", 5); await says("dudu", "עם השגיאה? טוב. לילד זה לא משנה."); }
  } },
  kid: { who: "dudu", once: true, when: () => !SITE.out, run: async () => {
    await says("dudu", "יש בחוץ ילד. איתי, בן חמש־עשרה. שעה הוא עומד שם ולא נכנס.", "אמר לי: תגיד למנהל שאני יודע את כל השירים.");
    if (await choose("שיבוא מחר עם אבא שלו, ויעמוד לידי.", "שיחכה עוד שנה. הוא קטן.") === 0) { F.kid = true; add("loyalty", 6); await says("dudu", "הוא ישמח. אבא שלו פחות."); F.match = "איתי, הילד, עומד לידך. הוא באמת יודע את כל השירים."; } else { add("respect", 2); await says("dudu", "אמרתי לו. הוא אמר: אז אני אחכה בחוץ שנה."); }
  } },
  typo: { who: "roi", when: () => c.size > 1, run: async () => {
    await says("roi", "אל תכעס.", "השלט מוכן. שלושה לילות עבודה. רק שכתוב בו 'לנצח ביחד' בלי האות צדי.", "'לנח ביחד'.");
    if (await choose("צובעים מחדש. כל הלילה, אני איתכם.", "תולים אותו ככה. שיצחקו.") === 0) { add("loyalty", 6); await says("roi", "אז אני מביא קפה, ואתה תשמור שדודו לא יכתוב."); F.match = "השלט תלוי. האות צדי עוד רטובה."; } else { add("respect", 3); await says("roi", "'לנח ביחד'. אתה יודע מה? זה יהיה השיר הבא."); F.match = "חצי אצטדיון מצלם את השלט: לנח ביחד."; }
  } },
  bet: { who: "nir", when: () => c.size > 1, run: async () => {
    await says("nir", `קיבלנו הודעה. מהמנהל של ${c.them}.`, "'מי שמפסיד מחר שולח מגש כנאפה למפסידים'. הוא כתב את זה ככה, לא אני.");
    if (await choose("תכתוב לו: סגור. ותכינו כסף.", "תכתוב לו: אנחנו מדברים ביציע.") === 0) { F.bet = `${Season.state.year}-${c.m.round}`; add("respect", 3); await says("nir", "שלחתי. הוא החזיר אגודל. האגודל נראה לי מזלזל."); } else { add("respect", 4); await says("nir", "קשוח. אני הייתי לוקח את הכנאפה."); }
  } },
  papers: { who: "nir", run: async () => {
    await says("nir", "עיתונאית מהרדיו רוצה לראיין אותך. חמש דקות, על האוהדים.", "היא נשמעה הוגנת. אבל תמיד הם נשמעים הוגנים.");
    if (await choose("אני מתראיין. שישמעו אותנו מאיתנו.", "בלי ראיונות. היציע מדבר בשבילנו.") === 0) { add("respect", 5); add("heat", -4); await says("nir", "רק אל תגיד 'משפחה'. כולם אומרים משפחה."); message("ניר", "היית טוב ברדיו. אמרת 'משפחה' ארבע פעמים."); } else { add("loyalty", 4); await says("nir", "ידעתי. כבר כתבתי לה שאתה ביישן."); }
  } },
  song: { who: "dudu", run: async () => {
    await says("dudu", "כתבתי שיר. אמיתי הפעם, עם סוף.", "אני לא יודע אם הוא על הקבוצה או על אבא שלי. תגיד לי אתה.");
    if (await choose("שרים אותו מחר. אתה פותח.", "הוא יפה. תעבוד עליו עוד שבוע.") === 0) { add("loyalty", 6); await says("dudu", "אני פותח? לבד? מול כולם?", "אני הולך להקיא. תודה."); F.match = "דודו מתחיל את השיר שלו. בבית השני כבר כולם איתו."; } else { add("respect", 3); await says("dudu", "שבוע. בסדר. ואז אתה בוכה, אני מזהיר אותך."); }
  } },
  police: { who: "omer", when: () => c.home, run: async () => {
    await says("omer", "קצין מהתחנה התקשר. רוצה לדעת מאיזה רחוב הולכים מחר.", "אם אומרים לו, הוא סוגר את הכביש בשבילנו. אם לא, הוא בא עם יותר שוטרים.");
    if (await choose("תגיד לו. שיסגור את הכביש.", "שילמד מהרעש.") === 0) { add("heat", -10); add("respect", -1); await says("omer", "הגיוני. דודו יתלונן, אבל הגיוני."); } else { add("heat", 10); add("respect", 5); await says("omer", "אז מחר יהיו הרבה כחולים. תכין את כולם שיהיו רגועים."); }
  } },
  owner: { who: "moti", when: () => SITE_ID === "bar", run: async () => {
    await says("moti", "היה פה מישהו מהמועדון. חליפה, נעליים נקיות. השאיר לך מעטפה.", "כתוב שאם לא תתלו שלטים נגד ההנהלה, יש מאה כרטיסים בחינם.");
    if (await choose("תחזיר לו. אנחנו קונים כרטיסים כמו כולם.", "ניקח, וניתן אותם לילדים מהשכונה.") === 0) { add("loyalty", 7); add("respect", 5); await says("moti", "חשבתי שתגיד ככה. כבר סגרתי אותה בחזרה."); } else { add("respect", 2); add("loyalty", -3); F.match = "מאה ילדים מהשכונה בפינת היציע. הם צועקים בכל פעם שהכדור זז."; await says("moti", "ילדים זה יפה. אבל הוא יזכור לך שלקחת."); }
  } },
  bus: { who: "nir", when: () => !c.home, run: async () => {
    await says("nir", "האוטובוס התקלקל. הנהג אומר 'מחר בבוקר, בעזרת השם'.", `ומחר אנחנו ב${c.m.ground}.`);
    if (await choose("כל מי שיש לו רכב, לוקח ארבעה.", "רכבת. כולם ביחד, עם התוף.") === 0) { add("loyalty", 5); await says("nir", "אני עם דודו באוטו? שעתיים? תהרוג אותי עכשיו."); } else { add("respect", 4); add("heat", 3); await says("nir", "רכבת שלמה שרה. הכרטיסן יבקש העברה."); }
  } },
  angry: { who: "dudu", when: () => c.streak <= -2, run: async () => {
    await says("dudu", `${-c.streak} הפסדים ברצף. החבר'ה רוצים לשרוק לשחקנים מחר. מהדקה הראשונה.`, "ואני, האמת, איתם.");
    if (await choose("תשעים דקות שרים. אחרי זה תשרקו כמה שתרצו.", "עשר דקות שקט. שיבינו מה זה בלעדינו.") === 0) { add("respect", 6); await says("dudu", "תשעים דקות. בשבילך. לא בשבילם."); } else { F.silent = true; add("loyalty", 4); add("respect", -2); await says("dudu", "שקט. זה יכאב יותר משריקות."); F.match = "עשר דקות של שקט. שמעתם את הכדור. ואז התוף, ולא הפסקתם יותר."; }
  } },
  proud: { who: "roi", when: () => c.streak >= 3, run: async () => {
    await says("roi", `${c.streak} ניצחונות ברצף, ופתאום לכולם יש צעיף.`, "שלושים חדשים ביקשו להצטרף השבוע. בהפסדים לא ראיתי אף אחד מהם.");
    if (await choose("כולם פעם היו חדשים. שיבואו.", "שיבואו גם אחרי הפסד. אז נדבר.") === 0) { add("loyalty", 2); add("respect", 5); await says("roi", "אז אני מלמד אותם את המילים. לאט."); } else { add("loyalty", 6); await says("roi", "כתבתי את זה על הדלת. במילים קצת פחות יפות."); }
  } },
  bench: { who: "moti", once: true, when: () => SITE_ID === "bar", run: async () => {
    await says("moti", "אל תסתובב. ליד הדלת, עם הכובע. זה לא הבחור מהספסל שלכם?", "הוא שאל אותי אם האוהדים שונאים אותו. בן תשע־עשרה.");
    if (await choose("תגיד לו שמחר נקרא בשם שלו.", "תגיד לו שיתאמן, ואז נדבר.") === 0) { add("loyalty", 6); await says("moti", "הוא השאיר טיפ יותר גדול מהחשבון. ילד טוב."); F.match = "כל היציע קורא לילד מהספסל. הוא מסתכל לרצפה ומחייך."; } else { add("respect", 3); await says("moti", "אמרתי לו. הוא אמר שזה מגיע לו."); }
  } },
  top: { who: "avi", when: () => c.m.round > 8 && c.rank <= 3, run: async () => {
    await says("avi", `מקום ${c.rank}. אתה יודע מה הכי קשה? לא להגיד את המילה.`, "בשנה ההיא אמרנו אותה מוקדם מדי, ונגמר לנו האוויר בסוף.");
    if (await choose("אף אחד לא אומר אותה. עד הסוף.", "אני אומר אותה: אליפות.") === 0) { add("loyalty", 5); await says("avi", "יפה. אני אגיד אותה רק בלב."); } else { add("respect", 5); await says("avi", "אוי. טוב. עכשיו חייבים."); }
  } },
  bottom: { who: "avi", when: () => c.m.round > 8 && c.foeRank && c.rank >= 11, run: async () => {
    await says("avi", `מקום ${c.rank}. ירדתי ליגה עם הקבוצה הזאת פעם אחת. ואתה יודע מי חיכה לי בלאומית?`, "אותם אנשים. בדיוק אותם אנשים.");
    if (await choose("השנה לא יורדים.", "ואם יורדים, יורדים איתם.") === 0) { add("respect", 5); await says("avi", "אז מחר אני שר גם בדקה התשעים."); } else { add("loyalty", 7); await says("avi", "עכשיו אתה מדבר כמו אחד שהיה שם."); }
  } }
};

/* ---------- כינוס: אתה מדבר, והם מקשיבים ---------- */
const RING = [[-1.15, -0.65], [-1.95, -1.1], [1.7, 0.2], [0.75, 0.75], [-0.05, 1.3], [0.05, 0.05]];
const FACE = { from: [0.95, 1.72, 0.75], to: [0.15, 1.6, -1.95] }, ROOM_ = { from: [-0.9, 1.66, -1.35], to: [0.2, 1.5, 0.4] }, WIDE = { from: [3.1, 2.15, 2.6], to: [0, 1.3, -0.6] };
async function gather() {
  await free_(); mode = "scene"; me.path = []; $("prompt").hidden = true; goal("כולם מקשיבים לך"); whistle(); shot = { from: [2.9, 2.0, 2.9], to: [0.1, 1.35, -1.2] };
  const walks = ALL_.filter(id => (id !== "moti" || SITE_ID !== "bar") && here(id)).slice(0, 6).map((id, i) => { const [x, z] = RING[i]; return P(id).goTo(x, z, Math.atan2(0.2 - x, -1.95 - z)); }); walks.push(me.goTo(0.2, -1.95, 0)); await Promise.race([Promise.all(walks), wait(8000)]);
  for (const a of cast()) if (!a.gone) a.face = me; shot = FACE;
}
async function cheer(lines) {
  $("talk").hidden = true; shot = SITE.small ? { from: [2.5, 1.95, -1.9], to: [-0.8, 1.25, 0.7] } : WIDE; for (const a of [...cast(), me]) if (!a.gone) { a.face = null; a.person.acts.cheer.timeScale = 0.9 + Math.random() * 0.2; a.play("cheer"); } roar(0.7);
  for (const t of lines) { $("chant").textContent = t; await wait(1400); } await chorus(pick(THEIRS), pick([0, 2]), 2); for (const a of [...cast(), me]) if (a.act === "cheer") a.play("idle"); shot = null; mode = "walk";
}
/* איך באים למשחק. הבחירה נשמרת ומשפיעה ביציע */
async function plan(id) {
  await says(id, pick(c.size >= 4 ? ["כולם מסתכלים על היציע שלנו מחר. מה הם יראו?", "זה לא עוד משחק. איך באים?"] : c.home ? ["אז איך באים מחר?", "מה אתה רוצה שיהיה ביציע מחר?"] : ["אנחנו מעטים שם מחר. איך באים?", "מחר ביציע של אחרים. מה לוקחים?"]));
  const price = k => (rich() ? cost(k) : 0), tag = k => (rich() ? ` (${nis(price(k))})` : ""), fits = k => !rich() || can(price(k)); if (!fits("fire") || !fits("flags")) await says(id, `רק שתדע, בקופה ${st.cash < 0 ? `חוב של ${nis(st.cash)}` : `יש ${nis(st.cash)}`}. להכול לא יספיק.`);
  const big = rich() && c.m.ours > 500, banned = (st.ban || 0) > st.turn, table_ = big && !banned && can(prices().cards[0]); if (big && banned) await says(id, `ותזכור, אין לנו תפאורה. ועדת המשמעת. עוד ${st.ban - st.turn === 1 ? "משחק אחד" : `${st.ban - st.turn} משחקים`}.`);
  for (;;) {
    const i = await pickOf([["רק קול. תשעים דקות בלי להפסיק.", 0], fits("flags") && ["דגלים. שכל היציע יזוז." + tag("flags"), 1], table_ && [`תפאורה. אנחנו מציירים אותה. (מ־${nis(prices().cards[0])})`, 3], fits("fire") && ["אבוקות. שיזכרו אותנו." + (big ? "" : tag("fire")), 2]]);
    let how = ["voice", "flags", "fire"][i], made = null; if (i === 3 || (i === 2 && big)) { made = await table(i === 2 ? "fire" : "draw"); if (!made) { await says(id, pick(["אז לא. מה כן?", "בסדר. הצבע לא יברח. איך באים?"])); continue; } how = made.fires ? "fire" : "tifo"; }
    const caught = how === "fire" && Math.random() * 100 < stats.heat - 25 - (st.gear.store ? 15 : 0); if (made) pay(-made.sum, made.tifo ? (made.fires ? "תפאורה ואבוקות" : "תפאורה") : "אבוקות"); else if (i) pay(-price(how), i === 1 ? "בד, צבע ומקלות" : "אבוקות");
    st.plan = { key: `${Season.state.year}-${c.m.round}`, how, caught, size: c.size, ours: c.m.ours, ...(made && { show: true, tifo: made.tifo && !made.hate ? made.kind : "", idea: made.idea || null, hate: !!made.hate }) };
    if (made?.hate) { add("loyalty", -10); add("respect", -6); F.away.avi = st.turn + 4; F.match = null; await says(id, "אתה רציני. טוב. אתה המנהל."); await says(id, "אבי קם, שם את הצעיף על השולחן, והלך. ארבעים שנה הוא לא השאיר אותו באף מקום."); break; }
    if (made?.idea) F.match = IDEA[made.idea]?.match || F.match;
    if (made) { if (made.tifo) { add("respect", 3 + made.size * 2); add("loyalty", 4 + made.size); } if (made.fires) { add("respect", 2 + Math.round(made.fires / 6)); add("heat", 3 + Math.round(made.fires / 2.5)); } } else { add(...[["loyalty", 3], ["respect", 3], ["heat", 9]][i]); if (i === 2) add("respect", 4); }
    if (made?.tifo) await says(id, ...pick([["אז הערב אף אחד לא הולך לישון. המחסן פתוח, הצבע כבר שם.", "עד הבוקר זה מתייבש. ואף מילה בחוץ. שיראו את זה כשזה עולה."], ["אני אוסף אנשים. מי שיודע לצייר, ומי שיודע להחזיק מברשת בלי לדבר.", "בשש בבוקר מקפלים. בפעם הקודמת קיפלנו הפוך, וזה עלה עם הרגליים למעלה."], ["ראיתי את הציור. אני לא אומר כלום. רק תראה לי את הידיים, הן רועדות.", "מתחילים מהרקע. מי שנוגע בבד עם נעליים, מנקה מברשות עד סוף העונה."]]));
    await says(id, [pick(["אז שותים תה הלילה, ולא מדברים עד מחר.", "רק קול. ככה התחלנו."]), pick(["יש לנו ארבעים דגלים ושלושים מקלות. נסתדר.", "אז שהרוח תהיה איתנו."]), stats.heat > 45 ? "המשטרה עלינו חזק עכשיו. ייתכן שיעצרו אותן בשער." : made ? `${made.fires === 1 ? "אבוקה אחת" : `${made.fires} אבוקות`}. כל אחד יודע איפה הוא עומד ומתי.` : "טוב. אז שיהיה אור.", "מחר כשהם עולים לדשא, הם יסתכלו עלינו."][made && !made.fires ? 3 : how === "fire" ? 2 : i]); break;
  }
  if (rich()) await roads(id);
}

/* ---------- פרק ראשון: ששון יורד מהמעקה ---------- */
async function opening() {
  arrange(ALL_); await beat("sasson", async () => {
    await says("sasson", `${NAME}. בוא רגע. רחוק מהאחרים.`, "עשרים ושתיים שנה אני עומד על המעקה, עם הגב לדשא. אתה יודע כמה גולים ראיתי? אולי שלושה.");
    await says("sasson", hero?.bar?.leaked ? "בערב ההוא טעית. סיפרת לזר איפה נפגשים. אבל נשארת, ועבדת, ולא ברחת מזה. זה מה שראיתי." : "בערב ההוא, כשהזר ניסה להוציא ממך איפה נפגשים, שתקת. אף אחד לא ביקש ממך. אני ראיתי.");
    await says("sasson", "הרופא אומר שהגרון שלי גמור. עוד עונה של צעקות, ולא יישאר לי קול.", "אז אני יורד מהמעקה. ואתה עולה. הארגון שלך.");
    await says("sasson", await choose("אני? יש פה ותיקים ממני.", "אני מוכן.") === 0 ? "בדיוק בגלל זה. מי שרוצה את זה יותר מדי, לא מקבל." : "אף אחד לא מוכן. אבל אהבתי איך אמרת את זה.");
    await says("sasson", "יש כלל אחד. אף אחד לא נשאר לבד. לא ביציע, ולא מחוץ לו.", "עכשיו בוא. צריך להגיד להם.");
  }, "ששון עומד לבד. לך אליו");
  await gather(); shot = ROOM_; await says("sasson", "שקט רגע!", `מהיום ${NAME} על המעקה. מה שהוא אומר, אני אומר.`);
  await says("dudu", "רגע. למה הוא? אני פה שמונה שנים.");
  shot = FACE; const i = await choose("אתה צודק. אז תוביל איתי.", "תן לי משחק אחד. אחר כך תגיד לי."); shot = ROOM_; F.dudu = i ? "test" : "with";
  await says("dudu", i ? "משחק אחד. אני סופר." : "איתך? … טוב. איתך זה בסדר."); add(i ? "respect" : "loyalty", 5); await says("nir", `אז מנהל, מחר ${c.home ? "בבית" : "בחוץ"} נגד ${c.foe}. ${c.m.why}`); await plan("sasson"); save();
  await cheer(["יחד הולכים!", "יחד נכנסים!", "קול אחד!"]); F.opened = true;
  message("ניר", `הקבוצה החדשה של ההנהלה. ${NAME} מנהל, אני על הרשימות, דודו על העצבים.`);
}

/* ---------- אחרי המשחק ---------- */
async function after(r) {
  const win = r.d > 0, lost = r.d < 0, score = `${Math.max(r.mine, r.his)}:${Math.min(r.mine, r.his)}`, p = st.plan?.key === r.key ? st.plan : null; st.seen = r.key; F.match = null;
  const ids = lost ? mix(ALL_.filter(i => i !== "moti" && !missing(i))).slice(0, 4).concat("moti") : ALL_; await black(win ? "ניצחון" : lost ? "הפסד" : "תיקו", `${r.mine === r.his ? `${r.mine}:${r.his}` : score} ${r.us ? "בבית" : "בחוץ"} נגד ${r.foe}. לילה, ${SITE.back}.`, () => arrange(ids));
  add("respect", win ? 2 : 0); add("loyalty", lost ? -1 : 1); add("heat", -3); const who = id => (here(id) ? id : ["dudu", "omer", "nir", "roi", "avi", "sasson"].find(here));
  if (win) { mode = "scene"; await cheer(r.d > 2 ? ["איזה לילה!", `${score}!`, "עוד פעם!"] : ["ניצחנו!", "יחד!"]); }
  const teller = who(pick(win ? ["dudu", "roi", "omer"] : ["avi", "omer", "roi", "nir"]));
  await beat(teller, async () => {
    await says(teller, fresh(win ? (r.d > 2 ? "big" : r.d === 1 ? "one" : "two") : lost ? (r.d < -2 ? "bad" : "loss") : "draw", win ? (r.d > 2 ? ["תגיד לי שזה קרה. תגיד לי שלא חלמתי.", "אין לי קול. אין לי קול ולא אכפת לי.", "אמא שלי התקשרה לשאול אם זה באמת. גם אני שאלתי."] : r.d === 1 ? ["מבחינתי זה נגמר עשרה אפס.", "שער אחד. ספרתי את הדקות על הקיר.", "שער אחד מספיק. הלב שלי ביקש שניים.", "בדקות האחרונות לא נשמתי."] : ["זה היה נקי. הרגשתי את זה כבר בבוקר.", "ראית אותם אחרי השער השני? נגמר להם האוויר.", "מחר אני הולך לעבודה עם הצעיף. שישאלו."])
      : lost ? (r.d < -2 ? ["אני לא רוצה לדבר על זה. שב.", `${score}. בסוף רק אנחנו נשארנו לשיר.`] : ["פעם אחת הכדור היה נכנס, והכול היה אחרת.", "אני בסדר. אל תשאל אותי מחר, אבל היום אני בסדר.", "אתה יודע מה מעצבן? שהם היו טובים.", "שרנו גם אחרי השער האחרון שלהם. שמישהו יזכור את זה."]) : ["נקודה. אני לא יודע מה לעשות עם הפרצוף שלי.", "תיקו זה כמו נשיקה מדודה.", "חצי מאיתנו שמח, חצי עצוב. תבחר צד.", "בעוד חודשיים נגיד תודה על הנקודה הזאת. או שנקלל אותה."]));
    if (p && st.saw !== r.key) await says(teller, !SITE.tv ? fresh("radio", ["שמענו את היציע שלנו ברדיו. השדרן היה צריך לצעוק מעלינו.", "ברדיו כל בעיטה נשמעת כמו שער. הזדקנתי בעשור.", "בפעם הבאה אנחנו שם. לא עם רדיו על ארגז."]) : fresh("tv", ["מוזר לראות את היציע שלנו מהמסך. חיפשתי אותנו כל המשחק.", "השדרן אמר 'האוהדים הנהדרים'. ואני ישבתי פה עם בוטנים.", "בפעם הבאה אנחנו שם. לא פה."]));
    else if (p) { if (p.tifo && IDEA[p.idea]) await says(teller, IDEA[p.idea].next); else if (p.tifo) await says(teller, fresh("tifo", ["כשזה עלה, השוער שלהם הסתובב. עמד ככה, עם הגב למשחק, והסתכל.", "לא ראיתי את התפאורה. הייתי מתחתיה. אבל שמעתי את האצטדיון משתתק.", "זקן אחד מהיציע השני בא לשאול מי צייר. אמרתי לו, כולנו.", "עוד יש לי צבע מתחת לציפורניים. אני לא מוריד אותו."])); if (!p.tifo || p.how === "fire") await says(teller, p.how === "fire" ? (p.caught ? "ולקחו לנו את האבוקות בשער. ידעו מה לחפש. צריך להוריד פרופיל." : "אבל האבוקות… כל האצטדיון הסתובב אלינו.") : p.how === "flags" ? "אמא שלי ראתה את הדגלים בטלוויזיה. שלחה לי תמונה. מטושטשת." : pick(["תשעים דקות לא הפסקנו. ספרתי.", "שמעו אותנו בשידור יותר משמעו את השדרן."])); }
    if (lost) { if (await choose("ראש למעלה. שבוע הבא אנחנו שם.", "מותר להיות עצובים. הערב יושבים.") === 0) { add("respect", 3); await says(teller, "ראש למעלה. בסדר. מחר. היום אני רק שותה."); } else { add("loyalty", 4); await says(teller, "תודה שאמרת את זה. תביא כיסא."); } }
    else if (win) { if (await choose("סיבוב על חשבוני!", "נהדר. מחר שוב עובדים.") === 0) { add("loyalty", 3); await says(here("moti") ? "moti" : teller, "על חשבונך? שמעתי. כולם שמעו."); } else { add("respect", 3); await says(teller, "תן לי לילה אחד, מנהל. לילה אחד."); } }
  }, null, Math.random() < 0.5);
  await answerFor(r); await streets(); if (p?.hate) await hearing(p); else if (p?.idea && IDEA[p.idea]) await IDEA[p.idea].after?.(r, win, lost);
  await count(r, p);
  if (F.bet === r.key && r.d) { F.bet = null; const nir = who("nir"); await beat(nir, async () => { await says(nir, win ? `הגיע מגש כנאפה. מ${org(r.foe)}. עם פתק: 'קרה, אבל כבדו'.` : `אז… שלחתי להם כנאפה. ${org(r.foe)} החזירו תמונה של מגש ריק.`, win ? "דודו אכל חצי לפני שקראתי את הפתק." : "לפחות הם אמרו תודה. בפעם הבאה הם שולחים."); add("respect", win ? 4 : 1); }, win ? "ניר מחזיק מגש" : "ניר רוצה לספר לך משהו", true); } else if (F.bet === r.key) F.bet = null;
  if (F.dudu === "test" && here("dudu")) { F.dudu = win ? "with" : "wait"; await beat("dudu", async () => { await says("dudu", "אמרת משחק אחד. ספרתי.", win ? "אז בסדר. ניצחון זה ניצחון. ומה שעשית מול היציע… בסדר, אמרתי." : "לא ניצחנו. אבל לא הורדת את המגפון אפילו לרגע. את זה גם ספרתי."); add("loyalty", 5); if (!win) F.dudu = "with"; }, "דודו הבטיח לך תשובה", true); }
  const all = Season.state.news, news = all.filter(n => n.day === all[0]?.day).map(n => n.text).find(t => /פירקה|לקחה|פלייאוף|תיקו \d/.test(t)); if (news && here("moti")) message("מוטי הברמן", `בטלוויזיה אמרו: ${news}`);
  st.count = (st.count || 0) + 1; save();
}

/* ---------- מה קורה אחרי כל רעיון לתפאורה ---------- */
const IDEA = {
  memory: { match: "אף אחד לא מתופף. דקה אחת. כיסא אחד בשורה השלישית נשאר ריק, עם צעיף עליו.", next: "דקה שלמה בלי תוף. שמעתי את הרוח ביציע. גם הם, בצד השני, קמו.", after: async () => { F.shimon = true; add("loyalty", 5); later(1, "shimon"); } },
  sting: { match: "ביציע שלהם מתחילים לקרוא את הבד. ואז מישהו שם מתחיל לצחוק.", next: "ראית אותם קוראים? שורה אחרי שורה. חצי צחקו, חצי חיפשו מי ראש הארגון.", after: async () => { add("respect", 3); if (Math.random() < 0.55) { add("heat", 3); message("ניר", `הם העלו תמונה של השלט שלנו, וכתבו: 'נתראה בסיבוב הבא'. לא יודע אם זו בדיחה.`); hero && (hero.clash = { ...(hero.clash || {}), next: "revenge" }); } } },
  board: { match: "ביציע הכבוד אנשים בחליפות מצלמים את הבד. אחד מהם לא מצלם. הוא מתקשר.", next: "ההנהלה ראתה. אחד מהם שפך על עצמו את הקפה, אני נשבע לך.", after: async () => { const a = anyone("nir", "omer"); await beat(a, async () => { await says(a, "התקשרו מהמועדון. מהקומה למעלה.", "הם רוצים לשבת איתך. 'שיחה פתוחה', הם קראו לזה."); if (await choose("אני בא. ומביא רשימה.", "שיבואו הם אלינו.") === 0) { add("respect", 5); add("heat", -4); pay(1200, "המועדון משתתף בחומרים"); await says(a, "ישבת שם שעתיים. הם יוצאים מזה עם כאב ראש, ואנחנו עם כסף לצבע."); } else { add("respect", 7); await says(a, "הם לא יבואו. אבל עכשיו הם יודעים איפה זה."); } }, "יש שיחה מהמועדון", true); } },
  tickets: { match: "אבא אחד מרים את הילד על הכתפיים, שיראה את מה שכתוב.", next: "אנשים שלא הכרתי באו ללחוץ לי יד. בגלל המשפט ההוא.", after: async () => { if (Math.random() < 0.55) { st.members += 9; add("respect", 5); message("המועדון", "החל מהמשחק הבא: ילד שמגיע עם הורה נכנס בעשרה שקלים. תודה לאוהדים שהזכירו לנו."); } else message("המועדון", "קיבלנו את המסר. מחירי הכרטיסים ייבחנו בסוף העונה. בברכה, מחלקת הכרטיסים."); } },
  kids: { match: "שלושים ילדים עומדים בשורה הראשונה, עם צבע על הידיים.", next: "יש לי טביעת יד כחולה על הגב. היא לא יורדת. אני לא מנסה.", after: async () => { st.members += 6; add("loyalty", 5); message("רועי", "אמא של אחד הילדים שאלה מתי הפעם הבאה. והיא שאלה גם מי מכבס."); } },
  norace: { match: "כל היציע מחזיק ידיים, משורה לשורה. גם מי שבא לבד.", next: "מישהו בא אליי אחרי המשחק. הוא לא אמר כלום. רק חיבק אותי.", after: async () => { add("heat", -8); add("respect", 4); if (F.hates) { F.hates = 0; add("loyalty", 8); message("אבי", "ראיתי את הבד. ככה. עכשיו אתם מדברים."); if (missing("avi")) F.away.avi = 0; } else message("המועדון", "גאים ביציע שלנו. פשוט גאים."); } },
  city: { match: "גם מי שיושב ביציע השני קם. זו העיר של כולם.", next: "הנהג באוטובוס שאל אם אני מהיציע ההוא. לא לקח ממני כסף.", after: async () => { st.members += 4; add("respect", 4); } },
  beast: { match: "השחקנים שלהם עולים מהמנהרה, מרימים את הראש, ונעצרים לשנייה.", next: "השוער שלהם עלה, הסתכל, והדק את הכפפות. ראיתי.", after: async (r, win) => { add("respect", win ? 6 : 2); } },
  still: { match: "הקפטן מצביע על הבד, ומראה לכולם. בחימום.", next: "הם באו אלינו אחרי השריקה. כולם. אחד מהם בכה, והוא זר, הוא אפילו לא קורא עברית.", after: async () => { add("loyalty", 8); } },
  dream: { match: "הגביע מצויר בגודל של בית. מישהו ביציע לוחש: בלי עין הרע.", next: "עכשיו כתבנו את זה. אי אפשר לקחת חזרה.", after: async (r, win, lost) => { if (win) { add("loyalty", 6); add("respect", 3); } else if (lost) { add("respect", -4); message("דודו", "מישהו שלח לי תמונה של הגביע שלנו, עם פרצוף עצוב. מצאתי מי. אני עונה לו בתמונה של אמא שלו עם הצעיף שלנו."); } } },
  road: { match: "שלוש מאות איש, בפינה, עושים רעש של שלושת אלפים.", next: "באוטובוס חזרה אף אחד לא ישן. גם הנהג שר בסוף.", after: async () => { add("loyalty", 6); } }
};
/* כתובת שנאה: הבד לא נכנס, אבל כולם כבר יודעים. גינוי, דוח, ועדה וקנס */
async function hearing(p) {
  F.hates = (F.hates || 0) + 1; const again = F.hates > 1, who = anyone("nir", "omer"), fine = Math.round((2200 + (p.size || 1) * 500) * (again ? 1.8 : 1) / 10) * 10; st.members = Math.max(30, Math.round(st.members * (again ? 0.78 : 0.88))); add("respect", -10); add("loyalty", -8); add("heat", 16);
  message("המועדון", "המועדון מגנה בכל תוקף את הכתובת שאוהדים ניסו להכניס למשחק. מי שכתב אותה לא מייצג אותנו, ולא יהיה לו מקום ביציע."); message("דוח משקיף המשחק", "בשער נתפס בד ועליו כתובת גזענית. הבד הוחרם. הדוח הועבר לבית הדין של ההתאחדות."); message("עומר", "אחי הקטן שאל אותי אם זה אנחנו. לא ידעתי מה לענות לו.");
  await beat(who, async () => {
    await says(who, "הסדרנים פתחו את הבד בשער. קראו, וקיפלו אותו חזרה. בלי מילה.", "אבל מישהו הספיק לצלם. בבוקר זה היה בכל מקום.");
    await says(who, `המועדון קיבל זימון לוועדת משמעת. קנס, ${again ? "ויציע סגור" : "ואזהרה על סגירת יציע"}.`, `והם מעבירים אלינו את החלק שלנו. ${nis(fine)}.`);
    const v = await pickOf([["אני כתבתי את זה. אני בא לוועדה, ומתנצל בפנים.", 0], ["מישהו אחר שתל את זה. אנחנו לא יודעים כלום.", 1]]);
    if (v === 0) { pay(-fine * 0.6, "קנס על כתובת גזענית"); st.ban = st.turn + (again ? 5 : 2); add("respect", 4); await says(who, "עמדת שם, וקראת להם את השמות של מי שנפגע. השופט הוריד חצי מהקנס.", `אין תפאורה ${again ? "חמישה משחקים" : "שני משחקים"}. ויש אנשים ביציע שמחכים לשמוע את זה ממך, לא מהשופט.`); later(2, "repair"); }
    else { pay(-fine, "קנס על כתובת גזענית"); st.ban = st.turn + (again ? 8 : 4); add("respect", -9); st.members = Math.max(30, st.members - 8); await says(who, "הראו להם סרטון שלנו, מהמחסן. עם הצבע ביד.", "קנס מלא, ואין תפאורה לכמה זמן. ושמונה אנשים החזירו לי היום את הצעיף."); if (Math.random() < 0.6) later(3, "repair"); }
  }, "הגיע זימון לוועדת משמעת", true); save();
}
/* מה שקרה ברחוב בצעדה: העימות, והמעצר על האבוקה */
async function streets() {
  const k = hero?.clash, s = hero?.snatch;
  if (k?.at && st.clashAt !== k.at) {
    st.clashAt = k.at; message("חדשות הערב", `עימות בין קבוצות אוהדים לפני המשחק. המשטרה הפעילה פרשים ורימוני הלם, ועצרה ${k.taken || 1} חשודים.`); const w = anyone("nir", "omer", "roi");
    await beat(w, async () => {
      await says(w, k.how === "held" ? "קיבלת טופס? תן לי. יש לי כבר תיקייה כזאת." : k.how === "ran" ? "איך נעלמת להם? הייתי שתי שורות ממך, ולא ראיתי לאן." : k.how === "hands" ? "עמדת מולם עם הידיים למעלה. לא זזת. ראיתי את זה מהצד." : "הסוסים. אני עוד שומע אותם.", k.helped ? "ומי שהרמת מהרצפה? הוא בסדר. שני תפרים, ומספר לכולם." : "שניים אצלנו עם תפרים. כלום חמור. אמא של אחד מהם לא חושבת ככה.");
      if (rich() && k.choice === 1) { pay(-900, "קנס על ההתפרעות ברחוב"); await says(w, `ויש קנס. ${nis(900)}. הם ספרו מי רץ ראשון.`); }
      const i = await choose("מהיום הולכים בקבוצה אחת, והצעירים באמצע.", "הם חיפשו אותנו. שיחפשו עוד פעם."); if (i === 0) { add("loyalty", 6); add("heat", -5); k.next = "calm"; await says(w, "אני מכין רשימה. מי הולך איפה. כמו טיול שנתי, רק עם דודו."); } else { add("respect", 4); add("heat", 6); k.next = "revenge"; await says(w, `${k.crew || "הם"} כבר כתבו משהו על הקיר ליד התחנה. אני רק אומר.`); }
    }, "כולם מדברים על מה שהיה ברחוב", true);
  }
  if (s?.at && st.snatchAt !== s.at) {
    st.snatchAt = s.at; const w = anyone("nir", "avi");
    await beat(w, async () => {
      if (s.free) { add("loyalty", 3); await says(w, "הילד עם האבוקה. שמשכתם חזרה.", "הוא יושב בחוץ. הוא לא יודע אם מותר לו להיכנס."); if (await choose("שייכנס. ותגיד לו שהאבוקות עלינו, לא עליו.", "שייכנס. ושידע שבפעם הבאה אין מי שימשוך.") === 0) add("loyalty", 5); else { add("respect", 4); add("heat", -4); } }
      else { await says(w, "הוא יצא בארבע בבוקר. חשד לפירוטכניקה, והרחקה מהמגרשים לחודש.", "אבא שלו חיכה לו בחוץ. לא דיברו כל הדרך."); const v = await pickOf([can(800) && [`הקופה משלמת לעורך דין. (${nis(800)})`, 1], ["אני הולך לדבר עם אבא שלו.", 2], ["הוא ידע מה הוא מחזיק.", 0]]); if (v === 1) { pay(-800, "עורך דין לילד עם האבוקה"); add("loyalty", 8); await says(w, "סגרו את התיק. לא היה להם סרטון ברור. כולם זזו יותר מדי."); } else if (v === 2) { add("loyalty", 6); add("respect", 3); await says(w, "ישבתם שם שעה. בסוף הוא שאל אם יש כרטיס גם בשבילו."); } else { add("loyalty", -7); await says(w, "אני לא אגיד לו שאמרת את זה."); } }
    }, s.free ? "מישהו עומד בחוץ ומהסס" : "ניר עם חדשות מהתחנה", true);
  }
  if (hero) try { const now = JSON.parse(localStorage.getItem("yatzia.hero")); localStorage.setItem("yatzia.hero", JSON.stringify({ ...now, clash: hero.clash, snatch: hero.snatch })); } catch { /* לא נשמר */ } save();
}

/* ---------- המחיר של מה שעשית ביציע (acts.js שומר, וכאן משלמים) ---------- */
async function answerFor(r) {
  const d = st.stand; if (!d || d.key !== r.key || d.told) return; d.told = 1; const size = c.last && st.plan?.size || 1, n = d.caught || 0, who = some("nir"), hard = d.run && !d.party;
  add("respect", Math.min(4, d.lift + (d.cheer > 2 ? 1 : 0)) + (d.run ? (d.party ? 4 : 7) : 0) + (d.jail === "stood" ? 8 : 0)); add("loyalty", Math.min(3, d.lift) + (d.run ? 3 : 0)); add("heat", d.throws * 6 + (hard ? 20 : d.run ? 7 : 0) + (d.jail === "fight" ? 8 : 0));
  if (d.hunted) later(1 + Math.floor(Math.random() * 3), "hunted"); const fine = d.throws * (400 + size * 150) + (hard ? 1800 + size * 400 : d.run ? 500 : 0);
  if (!d.throws && !d.run) { if (d.lift && Math.random() < 0.6) await beat(anyone("dudu", "omer", "roi"), a => says(a.id, fresh("lift", ["כשהורדת את כולם למטה… שמעתי את הדשא. ואז הכול התפוצץ.", "הברכיים שלי עוד רועדות מהקפיצה ההיא.", "ילד לידי שאל אם זה רעידת אדמה. אמרתי לו, כן."])), null, true); return save(); }
  if (fine) pay(-fine, hard ? "קנס על הפריצה למגרש" : d.run ? "קנס על החגיגה בדשא" : "קנס על האבוקות בדשא", true);
  await beat(who, async () => {
    await says(who, d.run ? (d.party ? "עוד יש לי דשא בנעליים. והגיע חשבון." : "ראיתי אותך רץ. מאה איש מאחוריך. הלב שלי עצר, וגם המשחק.") : `זרקנו ${d.throws > 1 ? "שוב ושוב" : "פעם אחת"}, והשופט עצר הכול.`, rich() ? `הקנס: ${nis(fine)}. הם לא חיכו אפילו לבוקר.` : "המכתב מההתאחדות כבר בדרך.");
    if (await choose("אני לוקח את זה עליי.", "אף אחד לא נפגע. ממשיכים.") === 0) { add("respect", 3); await says(who, "ידעתי שתגיד את זה. בגלל זה הם רצו אחריך."); } else await says(who, "הפעם. בפעם הבאה אולי כן. תחשוב על זה.");
    if (n) {
      const sum = Math.min(3000, n * 150); await says(who, `ויש ${n === 1 ? "אחד שנעצר" : `${n} שנעצרו`}. המשפחות מתקשרות אליי.`, `עורך דין לכולם, ${nis(sum)}.`);
      const v = await pickOf([can(sum) && ["הקופה משלמת. לא משאירים אף אחד.", 1], ["אני נוסע לתחנה, ויושב שם עד שכולם יוצאים.", 2], ["כל אחד ידע לאן הוא רץ.", 0]]); if (v === 1) { pay(-sum, "עורך דין לעצורים"); add("loyalty", 9); await says(who, "הם יצאו לפני הבוקר. אחד מהם בכה, ואמר שזה מהאבק."); } else if (v === 2) { add("loyalty", 6); add("heat", 3); await says(who, "ישבנו שם עד שבע בבוקר. היומנאי הביא לך קפה. הוא אוהד כדורסל."); } else { add("loyalty", -10); await says(who, "אני אגיד להם. אני לא אגיד להם שזה ממך."); }
    }
    if (hard) { st.members += 3; message("ניר", "שלושה ביקשו להצטרף אחרי מה שהיה. ושכנה אחת ביקשה שנעבור דירה."); }
  }, who === "nir" ? "ניר מחזיק מכתב" : "הגיע מכתב", true); save();
}

/* ---------- תא המעצר: בערך חצי דקה. קליטה, רגע אחד, והביתה. אפשר גם לדלג ---------- */
const COP = "new1", KID = "new2"; let mate_ = null, scene_ = null;
function locked() {
  if (SITE.event) { scene_ = { st, c, F, P, says, beat, add, can, pay, nis, remember, save, message, pick, fresh, free: free_, away: away_, put: put_, exit: () => leave?.() }; return gateNight(scene_).place(); }
  for (const id in people) away_(id, 3); mate_ = pick(["omer", "dudu", "roi"]); const cop = P(COP), kid = P(KID);
  outfit(cop.person, { ...plainLook, plain: true, colors: ["#b9c71c", "#1b2436", "#1b2436"], design: "שרוולים", pants: "#161c2b", shoes: "#101010", hairColor: "אפור" }); outfit(kid.person, { ...plainLook, design: "הקבוצתית", build: "רזה", scarf: main }); cop.name = "רס\"ב חזן"; kid.name = "איתי"; cop.who = kid.who = null;
  put_(COP, 0.5, -3.35, 0); put_(mate_, -1.9, 0.9, 2.2); put_(KID, 1.0, 0.9, -2.4); me.path = []; me.root.position.set(0.4, 0, -1.6); me.yaw = me.root.rotation.y = Math.PI; camYaw = Math.PI; if (!st.jail) { st.site = "bar"; save(); travel("bar.html"); }
}
const cellTalk = a => says(a.id, fresh("cell" + (a.id === mate_ ? "mate" : a.id), a.id === COP ? ["לשבת.", "יש לך עוד זמן. אני גם.", "הבן שלי ביציע שלכם. אל תגיד לו שאמרתי."] : a.id === KID ? ["זה תמיד ככה קר פה?", "ספרתי את הסורגים. חמישים ואחד.", "אמא שלי חושבת שאני בסרט."] : ["הספסל הזה עוצב על ידי מישהו ששונא אנשים.", "לקחו לי את השרוכים. מה אני אעשה איתם? אקשור מישהו?", "אתה יודע שהיינו כבר יכולים להיות בבר, כן?"]));
async function jail() {
  const j = st.jail, g = c.last && c.last.key === j.key ? c.last : null; let left = { fight: 34, hide: 30 }[j.how] || 26, out_ = false, skip_ = false;
  const show = () => { $("goalText").textContent = left > 0 ? `משתחררים בעוד ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}` : "פותחים את הדלת"; }, time = n => { left = Math.max(0, left + Math.round(n / 7)); show(); }, tick = setInterval(() => { left = Math.max(0, left - 1); show(); }, 1000), m = mate_;
  const cop = async f => { await free_(); mode = "scene"; const a = P(COP); a.path = [[0.5, -3.35]]; a.speed = 1.3; await Promise.race([me.goTo(0.4, -1.75, Math.PI), wait(4000)]); while (a.path.length) await wait(100); mode = "walk"; await talk(a, f); a.path = [[0.5, -4.4]]; }, idle = async s => { for (let i = 0; i < s * 5 && left > 0 && !out_; i++) await wait(200); }, skip = document.createElement("button"); skip.type = "button"; skip.id = "skip"; skip.textContent = "לדלג"; skip.onclick = () => { skip_ = true; left = 0; skip.remove(); show(); }; document.body.append(skip);
  show(); goalTarget = null; await wait(600);
  const LIST = {
    name: () => cop(async a => { await says(a.id, "טלפון, שרוכים, חגורה. שם?"); const i = await choose(`${NAME}.`, "שותק."); if (i) { time(15); add("respect", 2); await says(a.id, "גם שתיקה אני רושם. יש לי טופס לזה."); } else await says(a.id, j.how === "fight" ? "אתה זה שהשתולל? נראית גבוה יותר במצלמה." : j.how === "stood" ? "אתה זה שירד לבד אל השוטרים. לא רואים את זה כל יום." : j.how === "ban" ? "עם כובע. חשבת שכובע יעזור." : "שב. זה ייקח כמה דקות."); }),
    mate: () => beat(m, async a => { await says(a.id, j.how === "found" ? "גם אותי אספו. אמרו לי 'רק כמה שאלות'." : "ראיתי שלוקחים אותך, אז הלכתי אחריך. לא חשבתי על זה עד הסוף.", "פעם ראשונה שלך פה?"); if (await choose("כן. ואתה?", "אמור לי שזה שווה את זה.") === 0) await says(a.id, "פעם שנייה. בראשונה סתם שאלתי איפה השירותים."); else await says(a.id, "תשאל אותי עוד עשרים שנה. אני חושב שאספר את זה לנכדים."); add("loyalty", 2); }, `${P(m).name} מתקרב אליך`, true),
    kid: () => beat(KID, async a => { await says(a.id, "אתה המנהל, נכון? אני איתי. בן תשע עשרה.", "אבא שלי יהרוג אותי. הידיים שלי לא מפסיקות."); if (await choose("שב לידי. אני אדבר איתו.", "תנשום. בבוקר זה כבר סיפור.") === 0) { add("loyalty", 6); st.members++; message("אבא של איתי", "תודה שישבת איתו. הוא מספר עליך כל היום. אני עדיין כועס."); await says(a.id, "באמת? …תודה. הן כבר פחות רועדות."); } else { add("respect", 2); await says(a.id, "סיפור. כן. סיפור טוב, לא?"); } }, "הילד בפינה מסתכל עליך", true),
    sing: () => beat(m, async a => { await says(a.id, "שמעת? מהתא ליד. מישהו מתופף על הקיר.", "זה הקצב שלנו. אני נשבע לך."); if (await choose("עונים להם. על הסורגים, חזק.", "לא עכשיו. אני רוצה הביתה.") === 0) { mode = "scene"; for (let i = 0; i < 8; i++) { tone(410, 0.09, 0.3, "triangle", i * 0.4, 380); thud(i % 2 ? 0.3 : 0.7, i * 0.4); } await wait(3400); await cheer(["גם מפה", "שומעים אותנו!"]); add("loyalty", 6); mode = "talk"; time(20); await says(COP, "כתוב שם על הלוח: אין לשיר!", "…אבל אתם לא מזייפים. את זה אני מודה."); } else { time(-10); await says(a.id, "בסדר. אני עונה להם חלש. שיידעו שאנחנו פה."); } }, null, true),
    radio: () => cop(async a => { if (g) await says(a.id, `אתה רוצה לדעת איך נגמר? ${g.d > 0 ? "ניצחתם" : g.d < 0 ? "הפסדתם" : "תיקו"}. ${Math.max(g.mine, g.his)}:${Math.min(g.mine, g.his)}. שמעתי ברדיו.`, g.d > 0 ? "אל תצעק. טוב, צעקה אחת." : g.d < 0 ? "לפחות פה לא יורד גשם." : "נקודה זה נקודה."); else await says(a.id, "הרדיו אומר שמחר יורד גשם. לך זה כבר לא משנה, נכון?"); if (await choose("תודה שסיפרת לי.", g?.d > 0 ? "יששששש!!!" : "אתה אוהד של מישהו?") === 1) await says(a.id, g?.d > 0 ? "אמרתי אחת!" : "של השקט."); }),
    ask: () => cop(async a => { await says(a.id, j.how === "found" || j.how === "ban" ? "שאלה אחת, ואז נייר. מי עזר לך להסתתר?" : "שאלה אחת. מי פתח את השער של היציע?"); const i = await choose("אני. רק אני.", "לא ראיתי כלום.", "תשאל את המצלמות."); if (!i) { add("respect", 8); add("heat", 4); time(25); await says(a.id, "אתה יודע שאני רואה שזה לא נכון, כן? …רשמתי."); } else if (i === 1) { add("loyalty", 3); await says(a.id, "אף אחד לא רואה אף פעם כלום. מדהים איך אתם מוצאים את הכיסא."); } else { add("heat", 5); time(15); await says(a.id, "המצלמות מדברות יפה. יותר ממך."); } }),
    call: () => cop(async a => { await says(a.id, "שיחה אחת. דקה. תבחר טוב."); const i = await pickOf([can(900) && [`לניר. שיביא עורך דין (${nis(900)})`, 1], ["לאמא. שלא תדאג.", 2], ["לששון. שישמור על החבר'ה.", 3]]); if (i === 1) { pay(-900, "עורך דין בלילה"); time(-70); await says(a.id, "העורך דין שלך כבר פה. הוא בפיג'מה. הוא צודק בכל מילה."); } else if (i === 2) { time(-20); await says(a.id, "היא ביקשה לדבר איתי. אמרתי לה שאכלת. תאכל משהו."); } else { add("loyalty", 5); await says(a.id, "מי זה הדוב? הוא אמר לי 'תשמור עליו', וניתק. לא יודע למה אמרתי לו 'כן'."); } }),
    open: async () => { await free_(); tone(190, 0.05, 0.4, "square", 0, 90); await beat(m, async a => { await says(a.id, "אל תסתובב. הוא יצא לעשן, והמנעול… לא נסגר עד הסוף.", "אנחנו יכולים פשוט ללכת. עכשיו."); if (await choose("הולכים. בשקט. (מסוכן)", "יושבים. כמה דקות, ויוצאים מהדלת.") === 0) { if (Math.random() < 0.45) { out_ = true; later(1 + Math.floor(Math.random() * 2), "hunted"); add("heat", 14); await says(a.id, "אל תרוץ. תלך כאילו אתה עובד פה."); } else { time(70); add("heat", 7); whistle(); await says(COP, "ולאן אתם חושבים שאתם הולכים?", "הלכתי להביא לכם מים, אתם יודעים."); } } else { add("respect", 3); await says(COP, "ראיתי שהשארתי פתוח. וראיתי שנשארתם. את זה אני גם רושם."); time(-30); } }, null, true); }
  };
  const order = ["name", Math.random() < 0.35 ? "open" : fresh("cellScene", ["mate", "kid", "sing", "radio", "ask", "call"])];
  for (const k of order) { if (skip_ || out_) break; await LIST[k](); save(); if (!out_) await idle(1.5); }
  clearInterval(tick); left = 0; show(); skip.remove(); st.ban = out_ ? st.ban : 1;
  if (!out_ && !skip_) { await cop(async a => { await says(a.id, "זהו. חתימה פה, ופה. שרוכים בשקית.", j.how === "ban" ? "ושלא תחזור עם כובע אחר." : "והרחקה מהמגרש. משחק אחד. אתה לא נכנס בשער, גם לא עם כובע."); if (await choose("חותם.", "חותם. ותודה על המים.") === 1) await says(a.id, "לך הביתה. …ותשירו חזק בשבת, הבן שלי שם."); }); }
  st.jail = null; st.site = other("bar", "kiosk", "roof", "fire"); if (st.where) { st.where.site = st.site; st.where.moved = true; } save(); mode = "scene"; $("talk").hidden = $("prompt").hidden = $("goal").hidden = true; tone(190, 0.08, 0.8, "square", 0, 70); $("blackTitle").textContent = out_ ? "ברחתם" : "בחוץ"; $("blackSub").textContent = out_ ? "שני רחובות בהליכה, שלישי בריצה. הם ימצאו את השם שלך בטופס." : pick(["ארבע בבוקר. ששון ישן באוטו, והמנוע דולק.", "כולם חיכו לך בחוץ. מישהו הביא בורקס.", "האוויר בחוץ. לא ידעת שיש לו טעם."]); $("black").classList.add("on"); await wait(2600); travel("bar.html"); await new Promise(() => {});
}
async function arrested(how, title, sub) { st.jail = { how, key: c.last?.key }; st.site = "cell"; save(); mode = "scene"; $("talk").hidden = $("prompt").hidden = $("goal").hidden = true; whistle(); $("blackTitle").textContent = title; $("blackSub").textContent = sub; $("black").classList.add("on"); await wait(2000); travel("bar.html"); await new Promise(() => {}); }

/* ---------- סוף עונה ---------- */
async function ending() {
  const o = Season.state.over, champ = o.champion === team, up = o.up.includes(team), down = o.down.includes(team); await black("סוף העונה", `מקום ${o.rank}`, () => arrange(ALL_)); await gather(); shot = ROOM_;
  await says(here("sasson") ? "sasson" : "nir", champ ? "אלופים." : down ? "ירדנו. אני אומר את זה פעם אחת, ולא עוד." : up ? "עלינו. חזרנו לאן ששייכים." : `מקום ${o.rank}. ${o.cup === team ? "והגביע אצלנו!" : o.europe[team] ? "ובקיץ אורזים מזוודה, אירופה." : `האלופה היא ${o.champion}. לא נורא. הם לא שרים כמונו.`}`, champ ? "עשרים ושתיים שנה חיכיתי להגיד את המילה הזאת, ועכשיו אין לי קול." : down ? "עכשיו רואים מי אוהד ומי סתם בא למשחקים." : "עונה שלמה. הסתכלתי עליכם. אתם נראים אחרת.");
  if (F.book) await says(here("avi") ? "avi" : "nir", F.book === "me" ? "המחברת מלאה. קניתי לך חדשה." : "נגמרו הדפים במחברת. קניתי חדשה.");
  if (rich()) await says(some("nir"), `ובקופה ${st.cash < 0 ? `חוב של ${nis(st.cash)}` : nis(st.cash)}, ו־${st.members} חברים. כתבתי הכול.`);
  if (rich() && st.cash > 3000) {                        // בקיץ משלמים על כל מה שדחינו
    const sum = Math.round((st.cash - 2500) * 0.75 / 100) * 100 + 500; await says(some("nir"), `ולקיץ יש חשבון. מחסן לשנה, בד, תיקון התופים, וחולצות לוותיקים. ${nis(sum)}.`);
    if (await choose("תשלם הכול. מתחילים נקי.", "תשלם חצי, ובלי החולצות.") === 0) { pay(-sum, "הקיץ: מחסן, בד ותיקונים"); add("loyalty", 8); add("respect", 4); } else { pay(-sum / 2, "הקיץ: מחסן ותיקונים"); add("loyalty", -5); }
  }
  shot = FACE; const i = await choose("בשנה הבאה, גדולים יותר.", "בשנה הבאה, אותם אנשים."); add(i ? "loyalty" : "respect", 6); await cheer(champ ? ["אלופים!", "אלופים!", "אלופים!"] : down ? ["ביחד יורדים", "ביחד עולים!"] : ["עוד עונה!", "עוד שיר!"]);
  Season.newSeason(); F.away = {}; context(); st.seen = lastGame()?.key || null; save(); await black("הקיץ עבר", `עונת ${Season.state.year}/${String(Season.state.year + 1).slice(2)} מתחילה`, () => arrange(ALL_));
}

/* ---------- הפתעות: דברים שקורים באמצע הערב, בלי שאף אחד תכנן ---------- */
const OUT = () => SITE.out, inBar = () => SITE_ID === "bar", anyone = (...ids) => ids.find(here) || ALL_.find(here);
const later = (n, k, more) => (st.due ??= []).push({ at: st.turn + n, k, ...more });
let extra = null;                                        // אור אחד נוסף: פנס של טלפון, או ניידת שעוברת
function sweep(sec, colors, power, at) {
  extra ??= (() => { const l = new THREE.PointLight(0xffffff, 0, 16, 2); scene.add(l); return l; })(); const mine = sweep.on = {}, start = performance.now();
  (function tick() { if (sweep.on !== mine) return; const t = (performance.now() - start) / 1000; if (t > sec) { extra.intensity = 0; return; } const k = Math.floor(t * 5) % colors.length; extra.color.set(colors[k]); extra.intensity = power * (colors.length > 1 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 15.7)) : 1); extra.position.set(...at); setTimeout(tick, 40); })();
}
const patrol = sec => { sweep(sec, [0x2a5cff, 0xff2a2a], 260, [-5.2, 2.2, 4]); for (let i = 0; i < 3; i++) tone(620, 0.05, 0.5, "triangle", i * 0.9, 930); };
async function together(lines) { mode = "scene"; await cheer(lines); }
/* עוברים מקום באמצע הערב. הסיפור ממשיך שם, מאותה נקודה */
async function move(to, why) {
  $("talk").hidden = true; mode = "scene"; keys.clear(); me.path = []; st.where = { ...st.where, site: to, why, moved: true, moti: Math.random() < 0.3 }; st.site = to; remember_(to); save();
  $("blackTitle").textContent = `עוברים אל ${SITES[to].name}`; $("blackSub").textContent = why; $("goal").hidden = $("prompt").hidden = true; $("black").classList.add("on"); await wait(2600); travel("bar.html"); await new Promise(() => {});
}
const remember_ = site => { st.places = [site, ...(st.places || [])].slice(0, 6); };
const open_ = site => !SITES[site].small && !SITES[site].event && !((st.shut?.[site] || 0) > st.turn) && !(site === "bar" && stats.heat > 62);
const shut = (site, n) => { (st.shut ??= {})[site] = st.turn + n; };
const other = (...want) => mix(want).find(s => s !== SITE_ID && open_(s)) || mix(Object.keys(SITES)).find(s => s !== SITE_ID && open_(s)) || "bar";
const TWISTS = {
  dark: { when: () => !OUT(), run: async () => {
    const was = renderer.toneMappingExposure; mode = "scene"; thud(0.5); renderer.toneMappingExposure = was * 0.13; await wait(1800); mode = "walk"; const a = anyone("roi", "dudu", "nir");
    sweep(60, [0xdfe8ff], 160, [me.x + 0.6, 1.5, me.z + 0.4]);
    try { await beat(a, async () => {
      await says(a, "מי נגע בחשמל?!", inBar() ? "לא אני. כל הרחוב חשוך. תסתכל מהחלון." : "כל הבניין נפל. אני לא רואה את הידיים שלי.");
      if (await choose("אז שרים בחושך.", "כולם פנסים. ממשיכים כרגיל.") === 0) { add("loyalty", 7); await together(["בלי אור", "רק קול!"]); mode = "talk"; await says(a, "עמדתי עם עיניים עצומות. ואז קלטתי שאין הבדל."); } else { add("respect", 4); await says(a, "ארבעה־עשר פנסים על התקרה. נראה כמו חללית ענייה."); }
    }, "החשמל נפל", true); } finally { renderer.toneMappingExposure = was; sweep.on = null; if (extra) extra.intensity = 0; tone(90, 0.12, 0.6, "square"); }
  } },
  rain: { when: OUT, run: async () => {
    RAIN.on = true; await wait(3500); const a = anyone("avi", "nir", "omer"); await beat(a, async () => {
      await says(a, "זה טפטוף, או שאני מדמיין?", "זה לא טפטוף.");
      if (await choose("נשארים. כמה גשם כבר יכול לרדת?", "בורחים מפה, עכשיו!") === 0) { add("loyalty", 6); await together(["שיירד גשם!", "אנחנו פה!"]); const ill = ["dudu", "roi", "omer"].find(i => here(i) && !missing(i)); if (ill && Math.random() < 0.6) later(1, "sick", { who: ill }); return; }
      add("respect", 2); await move(other("garage", "bar", "store"), "גשם. כולם רצו, חצי מהדרך עם התוף על הראש.");
    }, "מתחיל לרדת גשם", true); RAIN.on = false;
  } },
  patrol: { when: () => !inBar() && SITE_ID !== "store", run: async () => {
    patrol(26); await wait(2200); const a = anyone("omer", "nir"); await beat(a, async () => {
      await says(a, "ניידת. עצרה פה ליד.", fresh("cop", ["השוטר אומר שמישהו התלונן על רעש. הוא נראה עייף יותר ממנו.", "הוא שואל אם זאת הפגנה. אמרתי לו: עוד לא.", "הוא מבקש לדעת מי אחראי. כולם הסתכלו עליך."]));
      const i = await ask(["אני מדבר איתו. בנימוס.", "מתפזרים, וממשיכים במקום אחר.", "שרים לו שיר."]);
      if (i === 0) { add("heat", -6); add("respect", 4); await says(a, "מה אמרת לו? הוא לחץ לך יד.", "הוא ביקש רק בלי תוף אחרי אחת־עשרה."); }
      else if (i === 1) { add("heat", -2); shut(SITE_ID, 3); await move(other("bar", "store", "roof"), "כל אחד הלך לכיוון אחר. חצי שעה אחר כך, כולם שם."); }
      else { add("heat", 9); add("loyalty", 6); await together(["ערב טוב, אדוני!", "מה שלומך, אדוני!"]); mode = "talk"; await says(a, "הוא התאפק. ראיתי שהוא התאפק לא לצחוק.", "אבל הוא רשם מספרי רכב."); }
    }, "אורות כחולים ברחוב", true);
  } },
  neighbor: { when: () => SITE_ID === "roof" && !F.neighbor, run: async () => { const a = anyone("roi", "avi"); await beat(a, async () => {
    await says(a, "השכן מקומה ארבע. בפיג'מה, על המדרגות.", "הוא אומר שהוא קם בחמש לעבודה, ושהתוף עומד לו בדיוק מעל המיטה.");
    if (await choose("תזמין אותו לעלות. שיישב איתנו.", "תגיד לו עוד חמש דקות.") === 0) { F.neighbor = "friend"; add("loyalty", 4); later(3, "neighbor"); await says(a, "הוא עלה. שתה קפה, אמר שאנחנו מזייפים, ותיקן לנו את הבית השני."); } else { F.neighbor = "angry"; later(2, "neighbor"); await says(a, "הוא אמר: גם אני יודע להעיר אנשים."); }
  }, "מישהו דופק על דלת הגג", true); } },
  leaked: { when: () => !inBar(), run: async () => { const a = anyone("dudu", "roi"); await beat(a, async () => {
    await says(a, "אל תהרוג אותי.", "שלחתי את המיקום לקבוצה הלא נכונה. הגדולה. זאת של כל האוהדים.", "יש למטה איזה ארבעים איש.");
    if (await choose("שיבואו כולם. מהיום הם מכירים אותנו.", "זזים מפה לפני שהם מגיעים.") === 0) { add("respect", 6); add("heat", 6); if (rich()) st.members += 6; for (let i = 0; i < 6; i++) thud(0.6, i * 0.45); roar(0.6); await says(a, "ארבעים איש. אחד מהם הביא את סבא שלו.", rich() ? "שישה כבר ביקשו להצטרף. אז… בבקשה?" : "חצי מהם ידעו את כל המילים."); shut(SITE_ID, 2); }
    else { add("loyalty", 2); shut(SITE_ID, 2); await move(other("bar", "store", "garage"), "ארבעים אוהדים הגיעו למקום ריק. דודו משלם על זה עוד הרבה זמן."); }
  }, "מישהו עשה טעות", true); } },
  locked: { when: () => SITE_ID === "store", run: async () => { const a = anyone("omer", "nir"); thud(0.9); await beat(a, async () => {
    await says(a, "התריס ירד. והוא לא עולה.", "אנחנו נעולים. עם שלושה דליי צבע ודודו.");
    if (await choose("עד שיבוא מישהו, גומרים את התפאורה.", "דוחפים ביחד. אחת, שתיים…") === 0) { add("loyalty", 6); add("respect", 3); await says(a, "ארבע שעות. לא היה לאף אחד לאן לברוח, אז סיימנו הכול.", "צריך להינעל פה יותר."); } else { const ok = Math.random() < 0.6; await together(["אחת!", "שתיים!", "שלוש!"]); mode = "talk"; if (ok) { add("respect", 5); await says(a, "עלה! שמעת את הגב של אבי? אני שמעתי את הגב של אבי."); } else { if (rich()) pay(-250, "תיקון התריס של המחסן"); await says(a, rich() ? `הוא עלה. ונשאר למעלה לתמיד. ${nis(250)} תיקון.` : "הוא עלה. ונשאר למעלה לתמיד."); } }
  }, "רעש חזק מהכניסה", true); } },
  fight: { when: () => here("dudu") && here("roi") && !F.split, run: async () => { await beat("dudu", async () => {
    await says("dudu", "תגיד לו שיפסיק!"); await says("roi", "שאני אפסיק? הוא מכר את הכרטיס שלי!"); await says("dudu", "השאלתי! לבן דוד שלי!");
    const i = await ask(["דודו, זה הכרטיס שלו.", "רועי, זה רק כרטיס.", "שניכם החוצה. תחזרו כשתירגעו."]);
    if (i === 2) { add("respect", 5); F.split = 1; later(1, "peace"); await says("roi", "איתו? בחוץ? לבד?"); await says("dudu", "הוא מתחיל!"); return; }
    const hurt = i ? "roi" : "dudu"; add("respect", 2); add("loyalty", -2); F.split = 1; F.away[hurt] = st.turn + 2; later(2, "peace"); await says(hurt, "יפה. אז עכשיו אני יודע באיזה צד אתה.", "אל תתקשר אליי השבוע."); if (hurt === "roi" || hurt === "dudu") P(hurt).goTo(-4.2, 4).then(() => away_(hurt, 5));
  }, "שניים מתחילים לצעוק", true); } },
  birthday: { when: () => F.birthday !== Season.state.year && c.m.round > 4, run: async () => { F.birthday = Season.state.year; const a = anyone("nir", "avi");
    await beat(a, async () => { await says(a, "יש לנו בעיה. רצינית. תעמוד פה, ותקשיב טוב."); }, "יש בעיה. ככה הם אומרים", true); await black("שקט.", "כולם מסתכלים על הרצפה. אף אחד לא מדבר."); await together(["הפתעה!", "יום הולדת!", `${NAME}!`]);
    mode = "talk"; await says(a, "חשבת ששכחנו? דודו כמעט סיפר לך שלוש פעמים היום.", "כולם שמו כסף. זה פעמון של אופניים, למגפון. אל תשאל."); add("loyalty", 8); mode = "walk"; $("talk").hidden = true;
  } },
  rival: { when: () => c.size > 1, run: async () => { const a = anyone("nir", "omer"); await beat(a, async () => {
    await says(a, `מוזר. מתקשרים אליי מ${c.them}.`, "האוטובוס שלהם נתקע בכביש, רבע שעה מפה. ארבעים איש, חושך, ואין להם מצבר.", "הם מבקשים עזרה. מאיתנו.");
    if (await choose("יוצאים אליהם. מחר נהיה יריבים.", "שיתקשרו לגרר.") === 0) { add("loyalty", 6); add("respect", 3); later(2, "favor", { them: c.them }); await says(a, "הלכנו שישה. הם לא ידעו מה להגיד, אז הם נתנו לנו צעיף.", "דודו מחזיק אותו עם שתי אצבעות."); } else { add("respect", 2); add("loyalty", -2); await says(a, "אמרתי להם. הוא שתק, ואמר 'הבנתי'. זה היה יותר גרוע מקללה."); }
  }, "טלפון ממספר לא מוכר", true); } },
  lost: { when: () => rich() && st.cash > 700, run: async () => { const a = anyone("nir", "roi"), n = Math.round(Math.min(900, st.cash * 0.3) / 50) * 50; await beat(a, async () => {
    await says(a, "תגיד לי שהתיק אצלך.", `התיק עם הקופה. ${nis(n)} היו בפנים. הוא היה על הכיסא ברחוב לפני דקה.`); pay(-n, "תיק שנשכח ברחוב", true); const i = await choose("כולם יוצאים לחפש. עכשיו.", "תולים שלט: מי שמצא, שיחזיר.") ; add(i ? "respect" : "loyalty", 3); later(1, "found", { n, sign: i }); await says(a, i ? "שלט. בשכונה הזאת. טוב, אני תולה." : "חיפשנו בכל פח ברחוב. ריח כזה עוד לא היה לנו.");
  }, `${P(a).name} מחפש משהו, בלחץ`, true); } },
  printer: { when: () => rich() && st.cash > 900 && !(st.due || []).some(d => d.k === "print"), run: async () => { const a = anyone("roi", "dudu"); await beat(a, async () => {
    await says(a, "יש לי בן דוד עם בית דפוס. חמישים צעיפים, בחצי מחיר.", `רק שצריך לשלם מראש. ${nis(600)}. והוא קצת… הוא בסדר. בגדול.`);
    if (await choose("תן לו. ניקח סיכון.", "לבן דוד שלך? לא תודה.") === 0) { pay(-600, "בן הדוד של בית הדפוס"); later(2, "print"); await says(a, "הוא אמר שבוע. אצלו שבוע זה מושג."); } else { add("respect", 2); await says(a, "חכם. גם אמא שלי לא קונה ממנו."); }
  }, "למישהו יש הצעה", true); } },
  star: { when: () => ["kiosk", "bar"].includes(SITE_ID) && !F.star, run: async () => { F.star = true; const a = anyone("avi", "omer"); await beat(a, async () => {
    await says(a, "אל תסתכל. שם, עם הכובע והשקית. זה הוא. הקשר משנות התשעים.", "עשרים ושבע שנה לא ראיתי אותו. הוא קנה חלב.");
    if (await choose("שרים את השיר שלו. חלש, שישמע.", "תן לו לקנות חלב בשקט.") === 0) { add("loyalty", 8); await together(["אנחנו זוכרים", "כל שער, כל שיר!"]); mode = "talk"; await says(a, "הוא עמד עם הגב אלינו. לא הסתובב. הכתפיים שלו רעדו.", "הוא שכח את החלב."); F.match = "איש עם כובע יושב ביציע, בצד. רק אבי יודע מי זה."; } else { add("respect", 4); await says(a, "כן. גם זה כבוד.", "הוא הלך. ואז חזר, ואמר: 'תגידו להם שאני רואה כל משחק'."); }
  }, "מישהו מוכר עבר פה", true); } },
  closed: { when: () => inBar(), run: async () => { const a = anyone("moti"); await beat(a, async () => {
    await says(a, "חבר'ה, סליחה. הצינור מתחת לדלפק. יש פה בריכה.", "עוד עשר דקות אתם שוחים. אני סוגר.");
    if (await choose("כולם מרימים שרוולים. מתקנים.", "ממשיכים במקום אחר. בהצלחה, מוטי.") === 0) { add("loyalty", 6); await says(a, "רועי עם ראש בתוך הארון, עומר מחזיק פנס, ודודו נותן הוראות.", "תיקנתם. אל תשאלו אותי איך. קולה לכולם."); } else { shut("bar", 2); await move(other("kiosk", "roof", "fire", "store"), "מוטי נשאר עם הדלי. אנחנו מצאנו מקום אחר."); }
  }, "יש מים על הרצפה", false); } }
};
/* דברים שחוזרים אליך אחרי שבוע או חודש, בגלל מה שבחרת */
const DUE = {
  shimon: () => ({ who: anyone("avi", "nir"), run: async w => { await says(w, "יש פה מישהי. הבת של שמעון.", "היא ראתה את הבד בטלוויזיה. היא הביאה משהו."); if (await choose("תן לה את הכיסא הכי טוב. ותביא לה תה.", "שתבוא איתנו למשחק. במקום שלו.") === 0) { add("loyalty", 5); await says(w, "היא השאירה את המנוי שלו. ארבעים כרטיסים, אחד לכל שנה, בגומייה."); } else { add("loyalty", 7); F.match = "בשורה השלישית יושבת אישה עם צעיף ישן. היא יודעת את כל המילים."; await says(w, "היא אמרה שהיא לא מבינה בכדורגל. ואז תיקנה אותי על הרכב משנות התשעים."); } } }),
  repair: () => ({ who: anyone("nir", "omer"), run: async w => { await says(w, "זוכר את יוסף? שורה שבע, תמיד עם הגרעינים. הוא לא בא מאז השלט ההוא.", "היום ראיתי אותו. הוא שאל אם אני עוד שם."); const i = await choose("אני הולך אליו. לבד, בלי צעיף.", "תגיד לו שהדלת פתוחה."); if (i === 0) { add("loyalty", 10); st.members += 5; await says(w, "הוא אמר שישבת אצלו במטבח ולא ניסית להסביר. רק הקשבת.", "הוא חוזר. והוא מביא את הגרעינים."); if (missing("avi")) { F.away.avi = 0; message("אבי", "שמעתי שהלכת ליוסף. אני בא ביום רביעי. תחזיר לי את הצעיף."); } } else { add("loyalty", 2); await says(w, "אמרתי לו. הוא אמר 'יפה', והמשיך ללכת."); } } }),
  hunted: () => ({ who: anyone("nir", "omer", "roi", "dudu"), run: async w => {
    patrol(7); await says(w, "אל תסתובב. יש ניידת בחוץ. והם מחזיקים תמונה שלך, מהדשא.", "הם נכנסים עוד דקה. מה עושים?");
    const v = await pickOf([[OUT() ? "נעלם בין הבניינים. (מסוכן)" : "יוצא מאחור, עכשיו. (מסוכן)", 1], ["הולך איתם. נגמר לברוח.", 2], can(1200) && [`עורך הדין יתקשר אליהם. (${nis(1200)})`, 3]]);
    if (v === 1) { if (Math.random() < 0.5) { add("heat", 4); add("respect", 3); await says(w, "חיפשו רבע שעה. שאלו את כולם, ואף אחד לא מכיר אותך. גם אני לא.", "אבל הם יחזרו. הם תמיד חוזרים."); if (Math.random() < 0.4) later(2, "hunted"); } else { add("heat", 6); await says(w, "עצור! הם גם מאחור!"); await arrested("fight", "תפסו אותך", "שני רחובות. לזה הספקת."); } }
    else if (v === 2) { add("respect", 4); add("heat", -8); await says(w, "אני בא אחריך. לא באותה ניידת, אבל אחריך."); await arrested("found", "הלכת איתם", "כולם עמדו בשקט עד שהניידת פנתה בפינה."); }
    else { pay(-1200, "עורך דין"); add("heat", -10); await says(w, "הוא דיבר איתם שתי דקות. הם קיפלו את התמונה והלכו.", "אני לא יודע מה הוא אמר. אני רוצה שהוא יבוא לחתונה שלי."); }
  } }),
  sick: d => ({ who: anyone("nir", "avi"), run: async w => { F.away[d.who] = st.turn + 1; const n = P(d.who).name; if (here(d.who)) away_(d.who, 6); await says(w, `${n} לא בא. ארבעים חום. מהגשם ההוא.`, "הוא שלח הקלטה שלו שר. אי אפשר להבין מילה."); if (await choose("עוברים אצלו בדרך, עם מרק.", "שינוח. נשלח לו הודעה.") === 0) add("loyalty", 5); message(n, "אני בסדר גמור. מי הביא מרק? הוא היה קר. תודה."); } }),
  neighbor: () => ({ who: anyone("roi", "avi"), run: async w => { if (F.neighbor === "friend") { add("loyalty", 5); add("heat", -6); await says(w, "זוכר את השכן בפיג'מה? השוטר בא לבניין, והשכן אמר לו: אין פה שום רעש, זה הטלוויזיה שלי.", "ואז הוא ביקש צעיף."); if (await choose("תן לו את שלי.", "תן לו לבחור.") === 0) add("respect", 3); } else { add("heat", 8); shut("roof", 6); await says(w, "השכן מקומה ארבע. הוא הדביק עלינו מודעה בכל הבניין. עם תמונה.", "התמונה דווקא יצאה טובה. אבל הגג סגור לנו לכמה זמן."); await choose("מגיע לנו.", "תביא לו פרחים. ואטמי אוזניים."); } } }),
  peace: () => ({ who: here("dudu") ? "dudu" : anyone("nir"), run: async w => { F.split = 0; await says(w, w === "dudu" ? "דיברנו. אני ורועי." : "דודו ורועי דיברו.", w === "dudu" ? "גיליתי שהבן דוד מכר את הכרטיס למישהו אחר. אז רועי צדק. אל תגיד לו שאמרתי." : "ישבו באוטו שעתיים. יצאו משם צוחקים. אף אחד לא מספר."); if (await choose("ככה זה אחים.", "בפעם הבאה, בלי צעקות.") === 0) add("loyalty", 5); else add("respect", 3); } }),
  favor: d => ({ who: anyone("omer", "nir"), run: async w => { add("respect", 6); add("loyalty", 3); if (rich()) pay(500, `תודה מ${d.them}`); await says(w, `זוכר את האוטובוס שנתקע? של ${d.them}?`, rich() ? `הם שלחו מעטפה. ${nis(500)}, ופתק: 'על המצבר, ועל הלילה'.` : "הם שלחו פתק: 'על המצבר, ועל הלילה'."); if (await choose("תולים את הפתק על הקיר.", "תשלח להם תשובה: בשמחה, ותפסידו.") === 1) message("ניר", "הם ענו: 'גם אתם'. עם לב. אני לא יודע מה לעשות עם הלב."); } }),
  found: d => ({ who: anyone("nir", "roi"), run: async w => { if (d.sign || Math.random() < 0.45) { pay(d.n - 50, "התיק חזר"); add("loyalty", 5); await says(w, "התיק. הוא פה!", `ילד מהרחוב הביא אותו. הכול בפנים, חוץ מ${nis(50)}, ופתק: 'קניתי פיצה. סליחה'.`); if (await choose("תמצא אותו. שיבוא איתנו למשחק.", "הוא הרוויח את הפיצה.") === 0) F.match = "ילד עם כתם פיצה על החולצה עומד בשורה הראשונה. הוא מחזיק את הדגל בשתי ידיים."; } else { await says(w, "התיק נמצא. בלי הכסף.", "מי שלקח השאיר לנו את הרשימות. לפחות הוא מסודר."); if (await choose("ממשיכים. מתחילים לאסוף מחדש.", "מהיום הקופה לא יוצאת מהבית.") === 1) add("respect", 3); } } }),
  print: () => ({ who: anyone("roi", "dudu"), run: async w => { const luck = Math.random(); if (luck < 0.5) { st.stock.scarf += 50; add("respect", 4); await says(w, "הצעיפים הגיעו. והם… יפים?", "חמישים. אני בעצמי בהלם. אמרתי לבן דוד שלי שאני אוהב אותו."); await choose("תבדוק שהצבע לא יורד.", "אמרתי לך שיהיה בסדר."); } else if (luck < 0.8) { st.stock.scarf += 25; await says(w, "הצעיפים הגיעו. יש חדשות טובות, ויש חדשות ירוקות.", "חצי מהם בצבע של ארטיק. עשרים וחמישה יצאו בסדר."); if (await choose("את הירוקים נחלק בפורים.", "שיחזיר חצי מהכסף.") === 1) { pay(150, "בן הדוד החזיר משהו"); await says(w, "הוא נתן מאה וחמישים, ובכה."); } } else { add("respect", -3); await says(w, "בית הדפוס נסגר. הוא בחופשה. באוקראינה, או באילת, תלוי את מי שואלים.", "אני יודע. אמא שלי אמרה."); await choose("אתה סוחב ארגזים חודש.", "קורה. למדנו."); } } })
};
/* איפה נפגשים הערב. לא פעמיים ברצף באותו מקום, ולפעמים מקום נסגר */
function meet(key) {
  const last = st.places || [], w = { bar: 2.2, store: c.size >= 3 || st.plan?.tifo ? 3 : 1.4, roof: 1.6, fire: 1.4, garage: 1.2, kiosk: 1.6 }, list = Object.keys(SITES).filter(s => open_(s) && s !== last[0]); if (stats.heat > 45) { w.kiosk *= 0.4; w.garage *= 1.8; }
  let sum = 0; for (const s of list) { w[s] /= last.slice(1, 4).includes(s) ? 3 : 1; sum += w[s]; } let r = Math.random() * sum; const site = list.find(s => (r -= w[s]) <= 0) || list[0] || "bar"; remember_(site); st.site = site;
  const why = fresh("why" + site, SITES[site].why), mood = Math.random();
  return { key, site, why, moti: site !== "store" && Math.random() < 0.35, mood: c.size >= 3 || st.turn < 2 ? "full" : mood < 0.14 ? "few" : mood < 0.4 ? "late" : mood < 0.5 ? "first" : "full" };
}
/* מי שמאחר נכנס מהדלת, אחד אחד */
function trickle(ids) { ids.forEach((id, i) => { const a = P(id), x = a.x, z = a.z, yaw = a.yaw; if (a.gone) return; away_(id, i); setTimeout(() => { if (!a.gone || missing(id)) return; put_(id, -4.2, 3.9, Math.PI); const s = free(x, z) ? [x, z] : spots_().find(p => free(p[0], p[1])) || [x, z]; a.goTo(s[0], s[1], yaw); if (mode === "walk") remember(`${a.name} הגיע`); }, 9000 + i * 11000 + Math.random() * 6000); }); }

/* ---------- ערב לפני משחק ---------- */
function choice() {                                        // איזה פרקים יקרו הערב
  for (const k in ARCS) { const e = ARCS[k][st.arc[k] || 0]; if (e?.now && !e.when()) st.arc[k]++; }   // הרגע עבר, הסיפור ממשיך בלעדיו
  const ok = e => !missing(e.who) && !(e.need || []).some(missing) && (!e.when || e.when()), arcs = mix(Object.keys(ARCS)).map(k => [k, ARCS[k][st.arc[k] || 0]]).filter(([k, e]) => e && ok(e) && st.turn - (st.arcAt[k] ?? -9) >= 2).sort((a, b) => !!b[1].now - !!a[1].now || (st.arcAt[a[0]] ?? -9) - (st.arcAt[b[0]] ?? -9));
  const weeks = mix(Object.keys(WEEKS)).filter(k => ok(WEEKS[k]) && !(WEEKS[k].once && st.done[k]) && !st.recent.includes(k)).sort((a, b) => !!WEEKS[b].when - !!WEEKS[a].when), out = [];
  if (arcs[0] && (st.turn < 4 || arcs[0][1].now || Math.random() < 0.6)) out.push(["arc", arcs[0][0]]); if (weeks[0] && Math.random() < (out.length ? 0.4 : 0.8)) out.push(["week", weeks[0]]); 
  const due = (st.due || []).filter(d => d.at <= st.turn); if (due[0]) { st.due.splice(st.due.indexOf(due[0]), 1); out.push(["due", due[0]]); }
  const odd = mix(Object.keys(TWISTS)).filter(k => !(st.odd || []).includes(k) && TWISTS[k].when()); if (odd[0] && !st.where.moved && st.turn > 1 && (!out.length || Math.random() < (st.calm || 0) * 0.3 + 0.3)) { out.push(["twist", odd[0]]); st.odd = [odd[0], ...(st.odd || [])].slice(0, 7); st.calm = 0; } else st.calm = (st.calm || 0) + 1;
  if (st.where.moved) out.length = Math.min(out.length, 1); return mix(out);
}
async function evening() {
  context(); const now_ = `${Season.state.year}-${c.m.round}`; if (st.where?.key !== now_) st.where = meet(now_); const w = st.where; if (w.site !== SITE_ID) { st.site = w.site; save(); mode = "scene"; $("blackTitle").textContent = "כמה ימים אחר כך"; $("blackSub").textContent = `הודעה מניר: ${w.why}`; $("goal").hidden = $("prompt").hidden = $("talk").hidden = true; $("black").classList.add("on"); await wait(2600); travel("bar.html"); await new Promise(() => {}); }
  for (const k of ["respect", "loyalty"]) add(k, Math.round((50 - stats[k]) * 0.07)); const now = `${Season.state.year}-${c.m.round}`; if (st.night !== now) { st.night = now; st.turn++; if (rich()) { results(); if (!st.guest && st.turn - (st.lastGuest ?? st.turn - 9) >= 3) st.guest = candidate(); } } let list = choice(); const guests = list.flatMap(([t, k]) => (t === "arc" ? ARCS[k][st.arc[k] || 0].with || [] : [])), when = c.m.day - (st.day || c.m.day - 7);
  await black(c.size >= 4 ? c.m.label : pick(SITE.night), `מחזור ${c.m.round}. מחר ${c.home ? "בבית" : `ב${c.m.ground}`}, נגד ${c.foe}.`, () => {
    const must = list.map(([t, k]) => (t === "arc" ? ARCS[k][st.arc[k] || 0].who : t === "week" ? WEEKS[k].who : null)).filter(Boolean).concat(guests, list.flatMap(([t, k]) => (t === "arc" ? ARCS[k][st.arc[k] || 0].need || [] : []))), lead = ["sasson", "omer", "nir", "dudu"].find(i => !missing(i));
    if (w.mood === "few") arrange([...new Set([...must, lead, ...mix(ALL_).filter(i => !missing(i)).slice(0, 2)])]); else { arrange([...ALL_, ...guests]); if (w.mood === "late") trickle(mix(ALL_).filter(i => i !== lead && !must.includes(i) && i !== "moti").slice(0, 3)); }
  }); st.day = c.m.day; if (w.mood === "few") remember(pick(["הערב כמעט אף אחד לא הגיע", "ערב קטן. רק כמה אנשים", "חצי ארגון תקוע בעבודה"]));
  let set_ = false; if (w.mood === "first" && !w.moved) { await decide(); set_ = true; await wait(1200); }   // יש ערבים שמחליטים קודם, ומדברים אחר כך
  for (const [type, k] of list) {
    if (type === "twist") { await free_(); await wait(3000 + Math.random() * 9000); await free_(); if (TWISTS[k].when()) await TWISTS[k].run(); save(); await wait(1200); continue; }
    if (type === "due") { const e = DUE[k.k](k); await beat(e.who, () => e.run(e.who), null, true); save(); await wait(1200); continue; }
    const e = type === "arc" ? ARCS[k][st.arc[k] || 0] : WEEKS[k]; if (!here(e.who)) continue;
    await beat(e.who, e.run, e.text, !e.text && e.who !== "moti"); e.after?.();
    if (type === "arc") { st.arc[k] = (st.arc[k] || 0) + 1; st.arcAt[k] = st.turn; } else { st.done[k] = 1; st.recent = [k, ...st.recent].slice(0, 7); } save(); await wait(1200);
  }
  if (!rich()) { const id = some("nir"); await beat(id, openBox, `${P(id).name} רוצה להראות לך משהו`, true); await wait(1200); }
  else if (st.loan && st.turn >= st.loan && here("moti")) { await beat("moti", async () => { await says("moti", `ארבעה משחקים עברו. ${nis(1800)}. אני לא לוחץ. אני רק עומד פה.`); if (await pickOf([can(1800) && ["הנה, הכול. ותודה.", 1], ["עוד קצת זמן, מוטי.", 0]])) { pay(-1800, "החזרנו למוטי"); st.loan = 0; add("respect", 5); await says("moti", "ידעתי. קולה על חשבון הבית."); } else { st.loan = st.turn + 3; add("respect", -6); await says("moti", "זמן יש לי. סבלנות, פחות."); } }, "מוטי רוצה לדבר על ההלוואה"); }
  if (st.guest) { await joins(); await wait(1200); }
  if (!set_) await decide(); save();
}
async function decide() {
  const lead = ["sasson", "omer", "nir", "dudu", "avi", "roi"].filter(here);
  if (c.size >= 3) { await gather(); await says(lead[0], c.m.why); await plan(lead[0]); await cheer(["יחד!", "כל היציע!", "קול אחד!"]); }
  else await beat(pick(lead), async a => { if (Math.random() < 0.6) await says(a.id, c.m.round > 1 ? `${c.foe}, מקום ${c.foeRank}. אנחנו במקום ${c.rank}.` : "משחק ראשון. אני לא ישן כבר שבוע."); await plan(a.id); }, "צריך להחליט איך באים מחר");
}
/* הדלת: יוצאים */
let leave = null;
async function door() {
  if (!leave) return; if (SITE.event) return talk(P("stranger"), onTalk); const { m } = c; mode = "talk"; keys.clear(); me.path = []; me.moving = false; $("talk").hidden = false; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = "למחרת"; s.textContent = m.us ? `${m.ground} מחכה. כולם כבר בחוץ, עם הדגלים.` : `האוטובוס מניע. הדרך ל${m.ground}, מול ${c.them}.`; $("line").replaceChildren(b, s);
  const stay = SITE.tv ? "נשאר לראות פה, על המסך" : "נשאר לשמוע פה, ברדיו"; if (st.ban) s.textContent = "חתמת על הרחקה. המשחק הזה בלעדיך, או עם כובע ותפילה.";
  const i = await ask(st.ban ? ["כובע, משקפיים, ונכנס עם כולם (אסור)", stay, "עוד לא"] : m.us ? ["צועדים עם כולם לאצטדיון", "ישר ליציע", stay, "עוד לא"] : ["עולים לאוטובוס", stay, "עוד לא"]), go = m.us && !st.ban ? ["march", "match", "tv", ""][i] : ["match", "tv", ""][i]; $("talk").hidden = true; if (!go) { mode = "walk"; return; }
  const sneak = st.ban && go === "match"; st.ban = 0; if (sneak && Math.random() < 0.35) { leave = null; add("heat", 8); st.saw = st.plan?.key; Season.finish(m, Season.match(m).score); context(); return arrested("ban", "זיהו אותך בשער", "המאבטח הסתכל בתמונה, ובך, ובתמונה."); }
  const l = leave; leave = null; if (go !== "tv") { st.saw = st.plan?.key; if (Math.random() < 0.6) st.site = other("bar", "kiosk", "fire", "roof"); } save(); if (go === "tv") { Season.finish(m, Season.match(m).score); save(); mode = "walk"; return l(); } mode = "scene"; $("black").classList.add("on"); $("blackTitle").textContent = m.us ? "יוצאים" : "על הכביש"; $("blackSub").textContent = ""; await wait(1000); location.href = go === "march" ? `march.html?match=${m.march}` : "bar.html?site=gate";
}

/* ---------- הטלפון ---------- */
function badge() { $("phoneN").textContent = st.unread > 9 ? "9+" : st.unread || ""; $("phoneN").hidden = !st.unread; }
function phone(on = $("phone").hidden) {
  if (on && (mode !== "walk" || !st)) return; $("phone").hidden = !on; if (on) { save(); $("phoneIn").src = "manage.html?phone&t=" + Date.now(); mode = "phone"; keys.clear(); me.path = []; st.unread = 0; badge(); save(); } else { $("phoneIn").src = "about:blank"; if (mode === "phone") mode = "walk"; $("phoneBtn").blur(); }
}

/* ---------- התחלה ---------- */
function setup() {
  if (!Season.load(read(SAVE)?.[team])) Season.start(team);
  st = { v: 1, turn: 0, arc: {}, arcAt: {}, done: {}, recent: [], said: {}, msgs: [], facts: {}, book: [], stock: { scarf: 0, shirt: 0 }, price: { scarf: 40, shirt: 70 }, gear: {}, crew: [], later: [], members: 60, ...read(MINE)?.[team] }; F = st.facts; F.away ??= {}; Object.assign(stats, read(KEY)?.stats); delete stats.mood; context(); save(); badge(); showCash();
  item("door", SITE.exit[0], SITE.exit[1], new THREE.Group(), SITE.door?.[0] ?? -4.2, 1.1, SITE.door?.[1] ?? 4.25, 2.35, { way: true });
}
const title = () => (SITE.event ? ["לפני המשחק", c.m ? `${c.m.ground}, שעה לפני השריקה. ${c.m.home} נגד ${c.m.away}.` : ""] : SITE.small ? ["תא המעצר", "שלושה קירות, סורגים, ומנורה שמהבהבת. כמה דקות, והן ארוכות."] : !F.opened ? ["סוף הקיץ", "עברו כמה חודשים מאז הערב הראשון שלך בבר. מחר מתחילה עונה חדשה."] : c.last && st.seen !== c.last.key ? ["אחרי המשחק", `${c.last.mine}:${c.last.his} נגד ${c.last.foe}. ${SITE.back}.`] : [SITE.name, c.m ? `${st.where?.site === SITE_ID ? st.where.why + " " : ""}מחר נגד ${c.foe}. ${c.m.label}.` : "העונה נגמרה."]);
async function run() {
  if (SITE.small) return jail();
  if (SITE.event) { const out = new Promise(done => { leave = done; }); $("goal").hidden = false; goal(`אפשר להסתובב. כשאתה מוכן, ${SITE.leave}`); scene_.go(); await out; leave = null; mode = "scene"; $("talk").hidden = $("prompt").hidden = $("goal").hidden = true; $("blackTitle").textContent = "נכנסים"; $("blackSub").textContent = pick(["המדרגות, החושך, ואז פתאום הדשא.", "עוד שתי קומות. כבר שומעים את התוף.", "מישהו דוחף, מישהו צוחק, ואז האור."]); $("black").classList.add("on"); await wait(2400); location.href = "match.html"; return; }
  let ready_ = F.opened && c.m && st.plan?.key === `${Season.state.year}-${c.m.round}`;   // כבר החלטתם איך באים, נשאר רק לצאת
  if (ready_) arrange(ALL_);
  if (!F.opened) { await opening(); ready_ = true; }
  for (;;) {
    context(); const l = c.last;
    if (l && st.seen !== l.key) { await after(l); context(); ready_ = false; await wait(1500); await free_(); }
    if (Season.state.over) { await ending(); ready_ = false; }
    if (!ready_) await evening(); ready_ = false;
    await free_(); goal(`כשאתה מוכן, ${SITE.leave}`, ITEMS.door); await new Promise(done => { leave = done; });
  }
}
return { come: async (a, script, text) => { goal(text, a); if (await come(a)) await talk(a, script); }, locked, setup, run, title, onTalk, door, phone, get open() { return !!leave; }, get state() { return st; }, ARCS, WEEKS, TWISTS, DUE, IDEA, hearing, streets, prices };
})();
