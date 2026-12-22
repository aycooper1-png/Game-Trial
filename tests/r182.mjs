// 1.82: kings and their sons, what kings remember, the World Council, the three victories and the rivals' race, the joint study,
// the round's winner in multiplayer, goals for each age, the chronicle. Serve on port 8765, then: node tests/r182.mjs [&source=0 for the packed files]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (v, what, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + what + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const errs = [], B = 'http://localhost:8765/?' + (process.argv[2] === 'packed' ? '' : 'source=1&');
const open = async (url, save) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if ((m.type() === 'error' && !/ERR_|status of/.test(m.text())) || /^chronicle/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await c.addInitScript(() => sessionStorage.setItem('gt-fresh', '1'));
  const L = () => p.waitForFunction(() => !document.getElementById('loading') && window.__game, null, { timeout: 120000, polling: 300 });
  await p.goto(url); await L();
  if (save) { await p.evaluate(v => { __game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', v); }, save); await p.reload(); await L(); }
  p.again = async () => { await p.reload(); await L(); };
  return p;
};
const raw = fs.readFileSync(new URL('./fixtures/friend-yossi-dec13.txt', import.meta.url), 'utf8').trim(), sv = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
let p = await open(B + 'objtest&seed=' + JSON.parse(sv).seed, sv);
await p.waitForFunction(() => realNations().every(n => n.king), null, { timeout: 60000 });
ok(true, 'every real nation has a king');
ok(await p.evaluate(() => game.nations.every(n => !n.king || kingly(n)) && !game.nations.some(n => n.dumb && n.king)), 'grey nations have none');
let r = await p.evaluate(() => { const n = realNations().sort((a, b) => b.king.sons.length - a.king.sons.length)[0], T = byType('settlement').filter(q => aiOf[q.i] === n.id + 1), L = kingLands(n, T); return { lands: L.length, sons: n.king.sons.length, one: new Set(n.king.sons.map(s => s.land)).size }; });
ok(r.sons === r.lands - 1 && r.one === r.sons && r.sons > 0, 'a son for every other territory', r);
r = await p.evaluate(() => {
  const n = realNations().sort((a, b) => b.king.sons.length - a.king.sons.length)[0], id = n.id + 1, K = n.king, T = byType('settlement').filter(q => aiOf[q.i] === id), L = kingLands(n, T);
  const seatLand = landGroup(K.seat), first = kingName(n), best = L.filter(g => g.key !== seatLand)[0], heir = K.sons.find(s => s.land === best.key).name;
  kingMem(n.id, 'P', 'aid', 3); const had = kingBond(n.id, 'P');
  const one = T.filter(q => landGroup(q.i) === seatLand); if (one.length > 1) { const q = one.find(x => x.i === K.seat); aiOf[q.i] = 0; } kingCheck(n); const held = kingName(n) === first;
  for (const q of one) { aiOf[q.i] = 0; owner[q.i] = 1; } kingCheck(n);
  const res = { towns: one.length, held, first, now: kingName(n), heir, had, bond: kingBond(n.id, 'P'), sons: n.king.sons.length, was: K.sons.length };
  for (const q of one) { aiOf[q.i] = id; owner[q.i] = 0; } return res;
});
ok(r.held || r.towns === 1, 'losing one town of his land does not kill him');
ok(r.now === 'King ' + r.heir, 'his land conquered: the king falls and the most powerful son is king', r);
ok(r.had > 0 && r.bond < r.had, 'the heir keeps part of the friendship, and remembers who killed his father');
ok(await p.evaluate(() => { const n = realNations()[0]; n.king.mem = {}; const a = kingWarK(n.id, 'P'); kingMem(n.id, 'P', 'aid', 4); const f = kingWarK(n.id, 'P'), h = kingBond(n.id, 'P'); n.king.mem = {}; kingMem(n.id, 'P', 'betray', 3); const g = kingWarK(n.id, 'P'); return a === 1 && f < 1 && g > 1 && h > 0; }), 'friends hold back from war, old wrongs push a king on');
ok(await p.evaluate(() => { const n = realNations()[0]; openDiplomacy(n); const t = document.querySelector('.king').textContent; closeDiplomacy(); return /King /.test(t) && /He remembers/.test(t); }), 'his panel shows him and what he remembers');
// the council
r = await p.evaluate(() => { const M = moreG(); M.council = null; stepCouncil(); const C = councilOf(), R = realNations(); councilPut({ k: 'science' }); const v = !!C.vote; C.vote.ends = 0; for (const n of R) n.pers = { ...n.pers, aggression: 0 }; stepCouncil(); return { v, law: !!councilLaw('science'), boost: studyBoost(), again: (councilPut({ k: 'nukeban' }), !!C.vote) }; });
ok(r.v && r.law && r.boost >= 0.15 && !r.again, 'your motion for science passes, helps research, and the next has to wait', r);
r = await p.evaluate(() => { const R = realNations(), x = R[0], y = R[1], C = councilOf(); C.laws.push({ k: 'embargo', x: x.id, until: game.time + 100 }); const a = councilShuns('P', x.id), z = councilShuns('P', y.id); C.laws = [{ k: 'nukeban', until: game.time + 100 }]; const o = getOp('P', y.id); councilNuked(); const out = { a, z, drop: o - getOp('P', y.id), shunned: councilShuns('P', y.id) }; C.laws = []; return out; });
ok(r.a && !r.z && r.drop > 10 && r.shunned, 'an embargo stops trade with its target; breaking the nuclear ban costs you', r);
r = await p.evaluate(() => { const [x, y] = realNations(), C = councilOf(); setWar(x.id, y.id, true); const was = atWar(x.id, y.id); const rnd = Math.random; Math.random = () => 0.99; councilPass({ k: 'endwar', a: x.id, b: y.id, by: 'P' }, { yes: 3, rows: [] }); Math.random = rnd; return { was, now: atWar(x.id, y.id) }; });
ok(r.was && !r.now, 'a vote ends a war between two others', r);
// joint study
r = await p.evaluate(() => { const n = realNations()[0]; setWar('P', n.id, false); n.hostile = false; game.dip.op[opKey('P', n.id)] = 50; const d = nearestDomain(n.lx, n.ly); d.res.gold = 500; game.research.cur = game.research.cur || Object.keys(TECH).find(t => !game.research.done.has(t)); const q = studyStart(n), on = !!studyOn(); game.more.study.until = 0; stepStudy(); return { q, on, gold: d.res.gold, done: game.more.study.done }; });
ok(r.q.accept && r.on && r.gold === 440 && r.done === 1, 'a joint study starts, costs 60 gold and ends', r.q);
// victories
ok(await p.evaluate(() => { moreG().wins = {}; game.more.aim = 'science'; for (const t in TECH) game.research.done.add(t); winNext = 0; stepWins(1); return game.more.wins.science == null; }), 'all technologies alone are not a science victory');
ok(await p.evaluate(() => { const w = game.warp; game.warp = { stage: 'done' }; winNext = 0; stepWins(1); game.warp = w; const t = document.getElementById('md-text').textContent; closeModal(); return game.more.wins.science != null && /reached your goal: science/.test(t) && !document.getElementById('win-grand'); }), 'with the great work they are: a small window');
r = await p.evaluate(() => { for (const n of realNations()) { setWar('P', n.id, false); n.hostile = false; (game.protect = game.protect || []).push({ r: 'P', s: n.id }); } game.more.aim = 'diplomacy'; winNext = 0; stepWins(1); const a = game.more.accord; game.more.accord = game.time - WIN.accord - 1; winNext = 0; stepWins(1); const t = document.getElementById('md-text').textContent; closeModal(); game.protect = []; return { a, won: game.more.wins.diplomacy, t: t.slice(0, 40) }; });
ok(r.a != null && r.won != null && /diplomacy/.test(r.t), 'every nation with you for three minutes: diplomacy', r);
ok(await p.evaluate(() => { delete game.more.race; const n = realNations()[0]; for (const t in TECH) n.R.add(t); for (const m of realNations()) if (m !== n) setWar(m.id, n.id, false); setWar('P', n.id, false); for (const q of game.nations) if (q !== n && atWar(q.id, n.id)) setWar(q.id, n.id, false); n.proj = 0.5; n.projT = n.kTowns; stepRace(10); const up = n.proj > 0.5; n.kTowns -= 1; stepRace(0); const back = n.proj < 0.5; n.kTowns += 1; stepRace(0); n.proj = 0.9999; stepRace(100); const t = document.getElementById('md-text').textContent; closeModal(); return up && back && /reached a science victory/.test(t); }), 'a rival can finish its great work; a town lost sets it back');
ok(await p.evaluate(() => { const n = realNations()[1], g0 = game.gmode, a0 = game.aiPair; for (const t in TECH) n.R.add(t); n.proj = 0.9; const pk = Object.keys(MODES).find(k => !MODES[k].war); game.aiPair = null; game.gmode = pk; stepRace(1000); game.gmode = g0; game.aiPair = a0; return n.proj === 0.9; }), 'never on Peaceful');
ok(await p.evaluate(() => { game.more.wins = {}; winBy('conquest'); const el = document.getElementById('win-grand'), q = !!el && /rules the whole world/.test(el.textContent); el.remove(); return q; }), 'conquest: the great window');
// the round
r = await p.evaluate(() => { const m = (sci, dip, mil, ops) => ({ sci, dip, mil, ops, alive: true }), P = (...a) => a.map((q, i) => ({ id: i, name: 'P' + i, m: q }));
  return [roundJudge(P(m(50, 10, 900, {}), m(20, 5, 300, {}))), roundJudge(P(m(30, 10, 500, { 7: 1, 8: 2 }), m(30, 10, 510, { 7: 9, 8: 4 }))), roundJudge(P(m(30, 10, 500, {}))), roundJudge(P(m(30, 10, 500, {}), { ...m(9, 9, 9, {}), alive: false }))]; });
ok(r[0].how === 'score' && r[0].win === 0, 'the round: clearly ahead wins on science, diplomacy and might'); ok(r[1].how === 'vote' && r[1].win === 1, 'too close: the nations vote'); ok(r[2] === null, 'one player: no judging'); ok(r[3].how === 'conquest' && r[3].win === 0, 'the last one standing wins outright');
// chronicle, save
r = await p.evaluate(() => { evLog('🕊', 'Peace with the Realm of Oskel'); chronOpen(); const el = document.getElementById('chron'), o = { ch: el.querySelectorAll('section').length, p: el.querySelectorAll('section p').length, end: !!el.querySelector('.ch-end'), wide: document.documentElement.scrollWidth <= innerWidth, txt: chronText().length }; el.remove(); saveGame(); return { ...o, k: realNations()[0].king.name, size: JSON.stringify(game.more).length }; });
ok(r.ch > 0 && r.p > 3 && r.end && r.wide && r.txt > 200, 'the chronicle has chapters, lines and an epilogue', r);
await p.again();
ok(await p.evaluate(k => realNations()[0].king.name === k && game.more.chron.ch.length > 0 && !!game.more.council && game.more.wins.conquest != null, r.k), 'kings, council, victories and chronicle come back from the save');
await p.context().close();
// goals of the age
p = await open(B + 'seed=777&objtest');
r = await p.evaluate(() => { objEnd(); const o = {}; goalAt = 0; stepGoals(); o.btn = !document.getElementById('goal-btn').hidden; game.population = 5000; const g = activeCountry().res.gold; const f = AGE_GOALS[0][0][2]; AGE_GOALS[0][0][2] = () => [1, 1]; goalAt = 0; stepGoals(); o.gold = activeCountry().res.gold - g; o.done = game.more.goals.done.g0a != null; o.cheer = !!document.querySelector('.cheer'); goalAt = 0; stepGoals(); o.twice = activeCountry().res.gold - g; goalsToggle(true); o.list = document.querySelectorAll('#goals .gl').length; return o; });
ok(r.btn && Math.abs(r.gold - 100) < 1 && r.done && r.cheer && Math.abs(r.twice - 100) < 1 && r.list === 3, 'a goal of the age: 100 gold and a cheer, once', r);
ok(await p.evaluate(() => { let n = 0; for (const a of AGE_GOALS) for (const g of a) { const [v, q] = onWorld(0, g[2]); if (!Number.isFinite(v) || !Number.isFinite(q)) return false; n++; } return n === 30 && AGE_GOALS.length === TT_ERAS.length; }), 'three goals for each of the ten ages, all measurable');
await p.context().close();
p = await open(B + 'lab=council'); await p.waitForTimeout(3000);
ok(await p.evaluate(() => { for (const a of LAB.acts()) a.fn(); return !!document.getElementById('win-grand') && !!document.getElementById('chron'); }), 'the lab: every button works');
ok(!errs.length, 'no errors', errs.slice(0, 4));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
