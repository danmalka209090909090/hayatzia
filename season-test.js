/* בדיקה של מנוע העונה: node season-test.js */
"use strict";
const S = require("./season.js"), assert = require("assert"), avg = {}, champs = {}; let goals = 0, games = 0, down = 0, seasons = 0, sizes = {}, derby = 0, crowds = {};
const YEARS = +process.argv[2] || 12;
for (const team of Object.keys(S.CLUBS).filter(n => S.CLUBS[n][0] === "A")) {
  S.start(team, team.length * 7919 + seasons);
  for (let y = 0; y < YEARS; y++) {
    const [A, B] = [S.league("A"), S.league("B")], L = S.mine(); let played = 0, last = -1e9;
    assert.equal(new Set(A.teams).size, 14); assert.equal(new Set(B.teams).size, 16); assert(!A.teams.some(t => B.teams.includes(t)));
    for (let m; (m = S.next());) { assert(m.day > last, `סדר ימים ${team} ${m.day} ${last}`); last = m.day; sizes[m.size + m.kind] = (sizes[m.size + m.kind] || 0) + 1; assert(m.crowd.total <= m.crowd.seats && m.ours >= 0 && m.ours <= m.crowd.total); const r = S.match(m); assert.equal(r.events.filter(e => e.type === "goal").length, r.score[0] + r.score[1]); S.finish(m, r.score); played++; if (played === 14 && y === 0) S.load(JSON.parse(JSON.stringify(S.state))); }
    const LG = S.mine(), up = LG.groups[0].includes(LG.teams.indexOf(team)); assert.equal(played, LG.kind === "A" ? (up ? 36 : 33) : 37);
    for (const [k, n] of [["A", 14], ["B", 16]]) {
      const lg = S.league(k), all = lg.rounds.flatMap(r => r.games), meet = {}; assert(all.every(g => g[2] !== null)); for (const r of lg.rounds) { const t = r.games.flatMap(g => [g[0], g[1]]); assert.equal(new Set(t).size, t.length); }
      for (const g of lg.rounds.slice(0, lg.regular).flatMap(r => r.games)) meet[g[0] + "-" + g[1]] = (meet[g[0] + "-" + g[1]] || 0) + 1; assert.equal(Object.keys(meet).length, n * (n - 1)); assert(Object.values(meet).every(v => v === 1));
      const home = {}, tot = {}; for (const g of lg.rounds.slice(lg.regular).flatMap(r => r.games)) { home[g[0]] = (home[g[0]] || 0) + 1; for (const x of [g[0], g[1]]) tot[x] = (tot[x] || 0) + 1; }
      lg.groups.forEach((g, i) => g.forEach((x, s) => { const want = k === "A" && i === 0 ? 5 : s < 4 ? 4 : 3; assert.equal(home[x], want, `ביתיות ${k}${i} ${s}`); assert.equal(tot[x], k === "A" && i === 0 ? 10 : 7); }));
      if (k === "A") { for (const g of all) { goals += g[2] + g[3]; games++; } }
    }
    const o = S.state.over; assert(o && Object.keys(o.europe).length === 4 && o.down.length === 2 && o.up.length === 2 && !o.out.includes(team)); champs[o.champion] = (champs[o.champion] || 0) + 1; for (const n of o.down) down += n === "מכבי תל אביב"; S.table("A").forEach((r, i) => { const v = avg[r.name] ||= [0, 0]; v[0] += i + 1; v[1]++; }); seasons++;
    S.newSeason();
  }
}
console.log(seasons, "עונות.", (goals / games).toFixed(2), "שערים למשחק. אלופות:", champs, "\nסוגי משחקים:", sizes);
console.log(Object.entries(avg).map(([n, [s, c]]) => [n, (s / c).toFixed(1), c]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).slice(0, 20).map(r => r.join(" ")).join("\n"));
console.log("גודל שמירה:", JSON.stringify(S.state).length);
