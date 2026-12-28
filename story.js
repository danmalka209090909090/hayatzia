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
const says = (id, ...lines) => lines.reduce((p, t) => p.then(() => say(P(id), t)), Promise.resolve());
const choose = (...options) => ask(options);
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
const SPOTS = [[-3, 3.05, 2.6], [-4.9, 0.35, 0.9], [4.3, 0.95, -2.2], [3, 3, 2.9], [3.75, 2.35, -1.5], [0.2, -2.05, 0], [-1.7, 0.4, 0.6], [1.5, 0.7, -0.8], [-0.2, 2.6, 2.8], [-2.6, -0.9, 1.2]];
function away_(id, i = 0) { const a = P(id); a.gone = true; a.path = []; a.root.visible = false; a.root.position.set(60 + i * 2, 0, 60); }
function put_(id, x, z, yaw) { const a = P(id); a.gone = false; a.path = []; a.face = null; a.watch = true; a.moving = false; a.root.visible = true; a.root.position.set(x, 0, z); a.yaw = a.wasYaw = yaw; a.root.rotation.y = yaw; if (a.act === "cheer") a.play("idle"); }
const missing = id => (F.away?.[id] || 0) > st.turn;
function arrange(ids) {
  const spots = mix(SPOTS); Object.keys(people).forEach((id, i) => { if (!ids.includes(id) || missing(id)) return away_(id, i); if (id === "moti") return put_(id, 1.9, -3.95, 0); if (id === "stranger") return put_(id, -3.35, -2.1, 2.5); put_(id, ...spots.pop()); });
  me.path = []; me.root.position.set(-4.2, 0, 3.3); me.yaw = me.root.rotation.y = Math.PI - 0.5; camYaw = Math.PI - 0.5; $("goal").hidden = false;
}
const ALL_ = ["sasson", "nir", "avi", "omer", "moti", "dudu", "roi"];

/* מחכים שהשחקן ידבר עם מישהו. comes: האיש ניגש אליו לבד */
let waiting = null;
async function beat(id, script, text, comes) {
  await free_(); const a = P(id);
  if (comes) {
    goal(text || `${a.name} בא אליך`, a);
    for (let i = 0; i < 4 && mode === "walk" && Math.hypot(a.x - me.x, a.z - me.z) > 1.6; i++) { const d = Math.atan2(a.x - me.x, a.z - me.z), spot = [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2, 3.1].map(o => [me.x + Math.sin(d + o) * 1.15, me.z + Math.cos(d + o) * 1.15]).find(p => free(...p)); if (!spot) break; await Promise.race([a.goTo(...spot), wait(7000)]); }
    if (mode === "walk" && Math.hypot(a.x - me.x, a.z - me.z) < 2.6) { a.path = []; await talk(a, script); save(); goal("הערב עוד ארוך. אפשר לדבר עם מי שרוצים"); return; }
  }
  goal(text || `${a.name} מחכה לך`, a); await new Promise(done => { waiting = { id, script, done }; }); save(); goal("הערב עוד ארוך. אפשר לדבר עם מי שרוצים");
}
async function onTalk(a) {
  if (waiting?.id === a.id) { const w = waiting; waiting = null; await w.script(a); w.done(); return; }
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
    if (await choose("זה נשאר בינינו.", "אבי, הם חייבים לדעת.") === 0) { F.aviSecret = true; add("loyalty", 3); await says("avi", "אתה הבן של אבא שלך."); }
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
    await choose("אני לא יודע מה להגיד.", "הוא יהיה איתי בכל משחק."); add("loyalty", 10); add("respect", 5); await says("avi", "אל תגיד כלום. תרים אותו מחר, שיראה."); F.scarf = true; F.match = "הצעיף של אבא באוויר. אבי מוריד את המשקפיים."; remember("קיבלת את הצעיף של אבא");
  } }
],
leak: [
  { who: "omer", text: "עומר מסמן לך, בשקט", run: async () => {
    await says("omer", "בוא לפה. בלי שישמעו.", "אתמול בדקו את המחסן שלנו. ידעו בדיוק איזה דלת. רק אנחנו יודעים איזה דלת.");
    if (hero?.bar?.leaked) await says("omer", "ואל תגיד לי שזה מהזר ההוא מהבר. זה היה מזמן, והמחסן חדש.");
    await says("omer", "מישהו מפה מדבר.");
    if (await choose("נבדוק בשקט. אני ואתה.", "אני שואל את כולם, עכשיו.") === 0) { F.leak = "quiet"; add("respect", 4); await says("omer", "טוב. אני אפתח עיניים. אתה תפתח אוזניים."); }
    else { F.leak = "loud"; add("loyalty", -5); add("respect", 2); await says("omer", "אתה תשאל, וכולם יסתכלו אחד על השני. ככה מתפרקים. אבל אתה המנהל."); message("דודו", "אז עכשיו כולנו חשודים? נחמד."); }
    add("heat", 8);
  } },
  { who: "stranger", with: ["stranger"], text: "הזר חזר. הוא יושב בקצה הבר", run: async () => {
    await says("stranger", "אתה זוכר אותי.", "אני לא מחפש אתכם. אני מחפש מישהו אחד, ואני רוצה שהוא יגיע הביתה בשלום.");
    if (await choose("מי אתה? תגיד עכשיו או שתצא.", "שב. תדבר.") === 0) { add("respect", 4); await says("stranger", "אם אגיד לך, אני הורס לו את החיים פה. תשאל את רועי. בעדינות."); }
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
    if (await choose("ניר. תסתכל עליי. איפה הכסף?", "אני אשלים. אל תגיד לאף אחד.") === 0) { F.nir = "asked"; add("respect", 4); await says("nir", "אני… תן לי שבוע. בבקשה. אני אסביר."); }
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
  kid: { who: "dudu", once: true, run: async () => {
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
  owner: { who: "moti", run: async () => {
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
  bench: { who: "moti", once: true, run: async () => {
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
  const walks = ALL_.filter(id => id !== "moti" && here(id)).slice(0, 6).map((id, i) => { const [x, z] = RING[i]; return P(id).goTo(x, z, Math.atan2(0.2 - x, -1.95 - z)); }); walks.push(me.goTo(0.2, -1.95, 0)); await Promise.race([Promise.all(walks), wait(8000)]);
  for (const a of cast()) if (!a.gone) a.face = me; shot = FACE;
}
async function cheer(lines) {
  $("talk").hidden = true; shot = WIDE; for (const a of [...cast(), me]) if (!a.gone) { a.face = null; a.person.acts.cheer.timeScale = 0.9 + Math.random() * 0.2; a.play("cheer"); } roar(0.7);
  for (const t of lines) { $("chant").textContent = t; await wait(1400); } await chorus(pick(THEIRS), pick([0, 2]), 2); for (const a of [...cast(), me]) if (a.act === "cheer") a.play("idle"); shot = null; mode = "walk";
}
/* איך באים למשחק. הבחירה נשמרת ומשפיעה ביציע */
async function plan(id) {
  await says(id, pick(c.size >= 4 ? ["כולם מסתכלים על היציע שלנו מחר. מה הם יראו?", "זה לא עוד משחק. איך באים?"] : c.home ? ["אז איך באים מחר?", "מה אתה רוצה שיהיה ביציע מחר?"] : ["אנחנו מעטים שם מחר. איך באים?", "מחר ביציע של אחרים. מה לוקחים?"]));
  const i = await choose("רק קול. תשעים דקות בלי להפסיק.", "דגלים. שכל היציע יזוז.", "אבוקות. שיזכרו אותנו."), how = ["voice", "flags", "fire"][i], caught = how === "fire" && Math.random() * 100 < stats.heat - 25;
  st.plan = { key: `${Season.state.year}-${c.m.round}`, how, caught }; add(...[["loyalty", 3], ["respect", 3], ["heat", 9]][i]); if (i === 2) add("respect", 4);
  await says(id, [pick(["אז שותים תה הלילה, ולא מדברים עד מחר.", "רק קול. ככה התחלנו."]), pick(["יש לנו ארבעים דגלים ושלושים מקלות. נסתדר.", "אז שהרוח תהיה איתנו."]), stats.heat > 45 ? "המשטרה עלינו חזק עכשיו. ייתכן שיעצרו אותן בשער." : "טוב. אז שיהיה אור."][i]);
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
  const ids = lost ? mix(ALL_.filter(i => i !== "moti" && !missing(i))).slice(0, 4).concat("moti") : ALL_; await black(win ? "ניצחון" : lost ? "הפסד" : "תיקו", `${r.mine === r.his ? `${r.mine}:${r.his}` : score} ${r.us ? "בבית" : "בחוץ"} נגד ${r.foe}. לילה, חזרה בבר.`, () => arrange(ids));
  add("respect", win ? 2 : 0); add("loyalty", lost ? -1 : 1); add("heat", -3); const who = id => (here(id) ? id : ["dudu", "omer", "nir", "roi", "avi", "sasson"].find(here));
  if (win) { mode = "scene"; await cheer(r.d > 2 ? ["איזה לילה!", `${score}!`, "עוד פעם!"] : ["ניצחנו!", "יחד!"]); }
  const teller = who(pick(win ? ["dudu", "roi", "omer"] : ["avi", "omer", "roi", "nir"]));
  await beat(teller, async () => {
    await says(teller, fresh(win ? (r.d > 2 ? "big" : r.d === 1 ? "one" : "two") : lost ? (r.d < -2 ? "bad" : "loss") : "draw", win ? (r.d > 2 ? ["תגיד לי שזה קרה. תגיד לי שלא חלמתי.", "אין לי קול. אין לי קול ולא אכפת לי.", "אמא שלי התקשרה לשאול אם זה באמת. גם אני שאלתי."] : r.d === 1 ? ["מבחינתי זה נגמר עשרה אפס.", "שער אחד. ספרתי את הדקות על הקיר.", "שער אחד מספיק. הלב שלי ביקש שניים.", "בדקות האחרונות לא נשמתי."] : ["זה היה נקי. הרגשתי את זה כבר בבוקר.", "ראית אותם אחרי השער השני? נגמר להם האוויר.", "מחר אני הולך לעבודה עם הצעיף. שישאלו."])
      : lost ? (r.d < -2 ? ["אני לא רוצה לדבר על זה. שב.", `${score}. בסוף רק אנחנו נשארנו לשיר.`] : ["פעם אחת הכדור היה נכנס, והכול היה אחרת.", "אני בסדר. אל תשאל אותי מחר, אבל היום אני בסדר.", "אתה יודע מה מעצבן? שהם היו טובים.", "שרנו גם אחרי השער האחרון שלהם. שמישהו יזכור את זה."]) : ["נקודה. אני לא יודע מה לעשות עם הפרצוף שלי.", "תיקו זה כמו נשיקה מדודה.", "חצי בר שמח, חצי בר עצוב. תבחר צד.", "בעוד חודשיים נגיד תודה על הנקודה הזאת. או שנקלל אותה."]));
    if (p && st.saw !== r.key) await says(teller, fresh("tv", ["מוזר לראות את היציע שלנו מהמסך. חיפשתי אותנו כל המשחק.", "השדרן אמר 'האוהדים הנהדרים'. ואני ישבתי פה עם בוטנים.", "בפעם הבאה אנחנו שם. לא פה."]));
    else if (p) await says(teller, p.how === "fire" ? (p.caught ? "ולקחו לנו את האבוקות בשער. ידעו מה לחפש. צריך להוריד פרופיל." : "אבל האבוקות… כל האצטדיון הסתובב אלינו.") : p.how === "flags" ? "אמא שלי ראתה את הדגלים בטלוויזיה. שלחה לי תמונה. מטושטשת." : pick(["תשעים דקות לא הפסקנו. ספרתי.", "שמעו אותנו בשידור יותר משמעו את השדרן."]));
    if (lost) { if (await choose("ראש למעלה. שבוע הבא אנחנו שם.", "מותר להיות עצובים. הערב יושבים.") === 0) { add("respect", 3); await says(teller, "ראש למעלה. בסדר. מחר. היום אני רק שותה."); } else { add("loyalty", 4); await says(teller, "תודה שאמרת את זה. תביא כיסא."); } }
    else if (win) { if (await choose("סיבוב על חשבוני!", "נהדר. מחר שוב עובדים.") === 0) { add("loyalty", 3); await says(here("moti") ? "moti" : teller, "על חשבונך? שמעתי. כולם שמעו."); } else { add("respect", 3); await says(teller, "תן לי לילה אחד, מנהל. לילה אחד."); } }
  }, null, Math.random() < 0.5);
  if (F.bet === r.key && r.d) { F.bet = null; const nir = who("nir"); await beat(nir, async () => { await says(nir, win ? `הגיע מגש כנאפה. מ${org(r.foe)}. עם פתק: 'קרה, אבל כבדו'.` : `אז… שלחתי להם כנאפה. ${org(r.foe)} החזירו תמונה של מגש ריק.`, win ? "דודו אכל חצי לפני שקראתי את הפתק." : "לפחות הם אמרו תודה. בפעם הבאה הם שולחים."); add("respect", win ? 4 : 1); }, win ? "ניר מחזיק מגש" : "ניר רוצה לספר לך משהו", true); } else if (F.bet === r.key) F.bet = null;
  if (F.dudu === "test" && here("dudu")) { F.dudu = win ? "with" : "wait"; await beat("dudu", async () => { await says("dudu", "אמרת משחק אחד. ספרתי.", win ? "אז בסדר. ניצחון זה ניצחון. ומה שעשית מול היציע… בסדר, אמרתי." : "לא ניצחנו. אבל לא הורדת את המגפון אפילו לרגע. את זה גם ספרתי."); add("loyalty", 5); if (!win) F.dudu = "with"; }, "דודו הבטיח לך תשובה", true); }
  const all = Season.state.news, news = all.filter(n => n.day === all[0]?.day).map(n => n.text).find(t => /פירקה|לקחה|פלייאוף|תיקו \d/.test(t)); if (news && here("moti")) message("מוטי הברמן", `בטלוויזיה אמרו: ${news}`);
  st.count = (st.count || 0) + 1; save();
}

/* ---------- סוף עונה ---------- */
async function ending() {
  const o = Season.state.over, champ = o.champion === team, up = o.up.includes(team), down = o.down.includes(team); await black("סוף העונה", `מקום ${o.rank}`, () => arrange(ALL_)); await gather(); shot = ROOM_;
  await says(here("sasson") ? "sasson" : "nir", champ ? "אלופים." : down ? "ירדנו. אני אומר את זה פעם אחת, ולא עוד." : up ? "עלינו. חזרנו לאן ששייכים." : `מקום ${o.rank}. ${o.cup === team ? "והגביע אצלנו!" : o.europe[team] ? "ובקיץ אורזים מזוודה, אירופה." : `האלופה היא ${o.champion}. לא נורא. הם לא שרים כמונו.`}`, champ ? "עשרים ושתיים שנה חיכיתי להגיד את המילה הזאת, ועכשיו אין לי קול." : down ? "עכשיו רואים מי אוהד ומי סתם בא למשחקים." : "עונה שלמה. הסתכלתי עליכם. אתם נראים אחרת.");
  if (F.book) await says(here("avi") ? "avi" : "nir", F.book === "me" ? "המחברת מלאה. קניתי לך חדשה." : "נגמרו הדפים במחברת. קניתי חדשה.");
  shot = FACE; const i = await choose("בשנה הבאה, גדולים יותר.", "בשנה הבאה, אותם אנשים."); add(i ? "loyalty" : "respect", 6); await cheer(champ ? ["אלופים!", "אלופים!", "אלופים!"] : down ? ["ביחד יורדים", "ביחד עולים!"] : ["עוד עונה!", "עוד שיר!"]);
  Season.newSeason(); F.away = {}; context(); st.seen = lastGame()?.key || null; save(); await black("הקיץ עבר", `עונת ${Season.state.year}/${String(Season.state.year + 1).slice(2)} מתחילה`, () => arrange(ALL_));
}

/* ---------- ערב לפני משחק ---------- */
function choice() {                                        // איזה פרקים יקרו הערב
  for (const k in ARCS) { const e = ARCS[k][st.arc[k] || 0]; if (e?.now && !e.when()) st.arc[k]++; }   // הרגע עבר, הסיפור ממשיך בלעדיו
  const ok = e => !missing(e.who) && !(e.need || []).some(missing) && (!e.when || e.when()), arcs = mix(Object.keys(ARCS)).map(k => [k, ARCS[k][st.arc[k] || 0]]).filter(([k, e]) => e && ok(e) && st.turn - (st.arcAt[k] ?? -9) >= 2).sort((a, b) => !!b[1].now - !!a[1].now || (st.arcAt[a[0]] ?? -9) - (st.arcAt[b[0]] ?? -9));
  const weeks = mix(Object.keys(WEEKS)).filter(k => ok(WEEKS[k]) && !(WEEKS[k].once && st.done[k]) && !st.recent.includes(k)).sort((a, b) => !!WEEKS[b].when - !!WEEKS[a].when), out = [];
  if (arcs[0] && (st.turn < 4 || arcs[0][1].now || Math.random() < 0.68)) out.push(["arc", arcs[0][0]]); if (weeks[0] && (!out.length || Math.random() < 0.75)) out.push(["week", weeks[0]]); return mix(out);
}
async function evening() {
  context(); for (const k of ["respect", "loyalty"]) add(k, Math.round((50 - stats[k]) * 0.07)); const now = `${Season.state.year}-${c.m.round}`; if (st.night !== now) { st.night = now; st.turn++; } const list = choice(), extra = list.flatMap(([t, k]) => (t === "arc" ? ARCS[k][st.arc[k] || 0].with || [] : [])), when = c.m.day - (st.day || c.m.day - 7);
  await black(c.size >= 4 ? c.m.label : pick(["ערב לפני המשחק", "עוד ערב אצל מוטי", "הלילה שלפני"]), `מחזור ${c.m.round}. מחר ${c.home ? "בבית" : `ב${c.m.ground}`}, נגד ${c.foe}.`, () => arrange([...ALL_, ...extra])); st.day = c.m.day;
  for (const [type, k] of list) {
    const e = type === "arc" ? ARCS[k][st.arc[k] || 0] : WEEKS[k]; if (!here(e.who)) continue;
    await beat(e.who, e.run, e.text, !e.text && e.who !== "moti"); e.after?.();
    if (type === "arc") { st.arc[k] = (st.arc[k] || 0) + 1; st.arcAt[k] = st.turn; } else { st.done[k] = 1; st.recent = [k, ...st.recent].slice(0, 7); } save(); await wait(1200);
  }
  const lead = ["sasson", "omer", "nir", "dudu"].filter(here);
  if (c.size >= 3) { await gather(); await says(lead[0], c.m.why); await plan(lead[0]); await cheer(["יחד!", "כל היציע!", "קול אחד!"]); }
  else await beat(pick(lead), async a => { if (Math.random() < 0.6) await says(a.id, c.m.round > 1 ? `${c.foe}, מקום ${c.foeRank}. אנחנו במקום ${c.rank}.` : "משחק ראשון. אני לא ישן כבר שבוע."); await plan(a.id); }, "צריך להחליט איך באים מחר");
  save();
}
/* הדלת: יוצאים */
let leave = null;
async function door() {
  if (!leave) return; const { m } = c; mode = "talk"; keys.clear(); me.path = []; me.moving = false; $("talk").hidden = false; const b = document.createElement("b"), s = document.createElement("span"); b.textContent = "למחרת"; s.textContent = m.us ? `${m.ground} מחכה. כולם כבר בחוץ, עם הדגלים.` : `האוטובוס מניע. הדרך ל${m.ground}, מול ${c.them}.`; $("line").replaceChildren(b, s);
  const i = await ask(m.us ? ["צועדים עם כולם לאצטדיון", "ישר ליציע", "נשאר לראות פה, על המסך", "עוד לא"] : ["עולים לאוטובוס", "נשאר לראות פה, על המסך", "עוד לא"]), go = m.us ? ["march", "match", "tv", ""][i] : ["match", "tv", ""][i]; $("talk").hidden = true; if (!go) { mode = "walk"; return; }
  const l = leave; leave = null; if (go !== "tv") st.saw = st.plan?.key; save(); if (go === "tv") { Season.finish(m, Season.match(m).score); save(); mode = "walk"; return l(); } mode = "scene"; $("black").classList.add("on"); $("blackTitle").textContent = m.us ? "יוצאים" : "על הכביש"; $("blackSub").textContent = ""; await wait(1000); location.href = go === "march" ? `march.html?match=${m.march}` : "match.html";
}

/* ---------- הטלפון ---------- */
function badge() { $("phoneN").textContent = st.unread > 9 ? "9+" : st.unread || ""; $("phoneN").hidden = !st.unread; }
function phone(on = $("phone").hidden) {
  if (on && (mode !== "walk" || !st)) return; $("phone").hidden = !on; if (on) { save(); $("phoneIn").src = "manage.html?phone&t=" + Date.now(); mode = "phone"; keys.clear(); me.path = []; st.unread = 0; badge(); save(); } else { $("phoneIn").src = "about:blank"; if (mode === "phone") mode = "walk"; $("phoneBtn").blur(); }
}

/* ---------- התחלה ---------- */
function setup() {
  if (!Season.load(read(SAVE)?.[team])) Season.start(team);
  st = { v: 1, turn: 0, arc: {}, arcAt: {}, done: {}, recent: [], said: {}, msgs: [], facts: {}, ...read(MINE)?.[team] }; F = st.facts; F.away ??= {}; Object.assign(stats, read(KEY)?.stats); delete stats.mood; context(); save(); badge();
  item("door", "הדלת", "לצאת", new THREE.Group(), -4.2, 1.1, 4.25, 2.35, { way: true });
}
const title = () => (!F.opened ? ["סוף הקיץ", "עברו כמה חודשים מאז הערב הראשון שלך בבר. מחר מתחילה עונה חדשה."] : c.last && st.seen !== c.last.key ? ["אחרי המשחק", `${c.last.mine}:${c.last.his} נגד ${c.last.foe}. כולם חזרו לבר.`] : ["הסיפור ממשיך", c.m ? `מחר נגד ${c.foe}. ${c.m.label}.` : "העונה נגמרה."]);
async function run() {
  let ready_ = F.opened && c.m && st.plan?.key === `${Season.state.year}-${c.m.round}`;   // כבר החלטתם איך באים, נשאר רק לצאת
  if (ready_) arrange(ALL_);
  if (!F.opened) { await opening(); ready_ = true; }
  for (;;) {
    context(); const l = c.last;
    if (l && st.seen !== l.key) { await after(l); context(); ready_ = false; await wait(1500); await free_(); }
    if (Season.state.over) { await ending(); ready_ = false; }
    if (!ready_) await evening(); ready_ = false;
    await free_(); goal("כשאתה מוכן, צא מהדלת", ITEMS.door); await new Promise(done => { leave = done; });
  }
}
return { setup, run, title, onTalk, door, phone, get open() { return !!leave; }, get state() { return st; }, ARCS, WEEKS };
})();
