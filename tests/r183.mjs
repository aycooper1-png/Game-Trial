// 1.83: smooth borders (spikes, holes, scraps, your attack's front), the truce and the shortest war, chosen goals, peace votes,
// no rival bloc before two hours. Serve on port 8765, then: node tests/r183.mjs [packed]
import { chromium, CHROME } from './pw.mjs';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (v, what, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + what + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const errs = [], B = 'http://localhost:8765/?' + (process.argv[2] === 'packed' ? '' : 'source=1&');
const open = async q => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await c.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); window.requestAnimationFrame = () => 0; }); p.ready = () => p.waitForFunction(() => !document.getElementById('loading') && window.__game, null, { timeout: 120000, polling: 300 }); await p.goto(B + q); await p.ready(); return p; };
let p = await open('seed=777&objtest');
let r = await p.evaluate(() => {
  __game.stopSaving(); objEnd();
  // a clear square of inland ground, given to nation A on the left and B on the right
  const [A, B2, D] = game.nations.filter(n => n.alive && !n.dumb), S = 24; let ox = -1, oy = -1;
  find: for (let y = 20; y < H - 60; y += 7) for (let x = 20; x < W - 60; x += 7) { let good = true; for (let j = 0; j < S && good; j++) for (let i = 0; i < S; i++) { const t = idx(x + i, y + j); if (!freeLand(t) || building[t]) { good = false; break; } } if (good) { ox = x; oy = y; break find; } }
  const at = (x, y) => idx(ox + x, oy + y);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) aiClaim(x < 12 ? A : B2, at(x, y));
  aiSeize(B2, A, at(5, 5));                                       // one stray tile of B in A
  aiSeize(D, A, at(11, 9)); aiSeize(D, A, at(11, 10)); aiSeize(D, B2, at(12, 9)); aiSeize(D, B2, at(12, 10)); aiSeize(D, B2, at(13, 9));   // a scrap of D between the two
  aiSeize(A, B2, at(12, 18)); aiSeize(A, B2, at(13, 18)); aiSeize(A, B2, at(14, 18));    // a thin spike of A into B
  aiRelease(A, at(3, 14)); aiRelease(A, at(3, 15));                // a hole of free land
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) aiSeize(B2, A, at(2 + x, 18 + y));   // 16 tiles wholly inside A: the war rule's business
  const s0 = [A.tiles, B2.tiles, D.tiles].reduce((a, b) => a + b, 0);
  for (let k = 0; k < 6; k++) tidyStep(1, true);
  const o = { stray: aiOf[at(5, 5)] === A.id + 1, scrap: [[11, 9], [11, 10], [12, 9], [12, 10], [13, 9]].every(([x, y]) => aiOf[at(x, y)] !== D.id + 1), spike: aiOf[at(14, 18)] === B2.id + 1 && aiOf[at(13, 18)] === B2.id + 1, hole: aiOf[at(3, 14)] === A.id + 1 && aiOf[at(3, 15)] === A.id + 1, big: aiOf[at(3, 19)] === B2.id + 1 };
  const T = game.nations.map(n => n.tiles); scanNationTiles(); o.count = game.nations.every((n, k) => n.tiles === T[k]);
  // a scrap with a town on it stays
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) aiSeize(D, B2, at(17 + x, 5 + y)); placeBuilding(at(18, 6), 'settlement'); for (let k = 0; k < 3; k++) tidyStep(1, true); o.town = aiOf[at(18, 6)] === D.id + 1 && aiOf[at(17, 5)] === D.id + 1;
  const mine = game.ownedCount; o.mine = mine; for (let k = 0; k < 3; k++) tidyStep(1, true); o.kept = game.ownedCount >= mine; return o;
});
ok(r.stray, 'a stray tile inside another nation joins it'); ok(r.scrap, 'a scrap wedged between two nations goes'); ok(r.spike, 'a thin spike is worn away'); ok(r.hole, 'a hole of free land is filled');
ok(r.big, 'a larger piece wholly inside one nation is left to the war rule'); ok(r.town, 'a scrap with a town stays'); ok(r.count, 'the count of land stays right'); ok(r.kept, 'your land is never taken by it');
// truce, shortest war
r = await p.evaluate(() => { const [A, B2] = game.nations.filter(n => n.alive && !n.dumb), rnd = Math.random; Math.random = () => 0; const o = {}; setWar(A.id, B2.id, false); setWar(A.id, B2.id, true); addOp(A.id, B2.id, -200); relatePair(A, B2); o.early = atWar(A.id, B2.id); game.more.warAt[pairKey(A.id, B2.id)] -= 200; relatePair(A, B2); o.late = atWar(A.id, B2.id); const g = canReach; aiBorders.set(pairKey(A.id, B2.id), [A.lx | 0, B2.lx | 0]); addOp(A.id, B2.id, -300); relatePair(A, B2); o.truce = atWar(A.id, B2.id); A.peaceAt[B2.id] -= 700; B2.peaceAt[A.id] -= 700; addOp(A.id, B2.id, -300); A.pers = { ...A.pers, aggression: 0.5 }; relatePair(A, B2); o.after = atWar(A.id, B2.id); Math.random = rnd; return o; });
ok(r.early && !r.late, 'a real war lasts at least three minutes', r); ok(!r.truce && r.after, 'ten minutes of truce after a peace, then war is possible again');
r = await p.evaluate(() => { const q = game.nations.filter(n => n.alive), g = q.find(n => n.dumb), n = q.find(m => !m.dumb), was = game.notes ? game.notes.length : 0, f = document.querySelectorAll('.note').length; const rnd = Math.random; Math.random = () => 0; aiBorders.set(pairKey(g.id, n.id), [1, 2]); setWar(g.id, n.id, false); g.peaceAt = {}; n.peaceAt = {}; dumbPair(g, n, false, true); const w = atWar(g.id, n.id); Math.random = rnd; return { w, quiet: document.querySelectorAll('.note').length === f }; });
ok(r.w && r.quiet, 'no news of a grey nation\'s war', r);
// goals you choose
r = await p.evaluate(() => { const M = moreG(); M.wins = {}; M.aim = undefined; closeModal(); winBy('science'); const o = { note: !modalOpen }; councilOpen('race'); const bs = [...document.querySelectorAll('#council [data-aim]')]; o.btn = bs.map(q => q.dataset.aim).join(); bs.find(q => q.dataset.aim === 'science').click(); o.win = !!modalOpen && /reached your goal/.test(document.getElementById('md-text').textContent) && /End my story/.test(document.getElementById('modal').textContent); [...document.querySelectorAll('#md-btns button')][1].click(); o.end = game.more.chron.end && game.more.chron.end.k; const c = document.getElementById('chron'); o.book = !!c; if (c) c.remove(); return o; });
ok(r.note, 'science without choosing it: a notice, no window'); ok(r.btn === 'science,diplomacy', 'the two can be made your goal', r.btn); ok(r.win && r.end === 'science' && r.book, 'as your goal: a window, and the story can end there', r);
r = await p.evaluate(() => { const R = realNations(); game.time = 3000; game.more.race = {}; const al = { id: 77, leader: R[0].id, members: R.map(n => n.id), name: 'the Test' }; game.alliances = [al]; stepRace(1); const a = !!game.more.race.dip; game.time = 7300; stepRace(1); return { a, b: !!game.more.race.dip }; });
ok(!r.a && r.b, 'no rival bloc before two hours', r);
await p.context().close();
// your own attack: the front stays smooth
p = await open('lab=war&seed=42');
r = await p.evaluate(() => { const n = game.nations.find(m => m.hostile && touchesYou(m)), f = [...n.warFront][0]; for (const q of garrisons()) q.units = 400; n.units = 5; game.troopPct = 100; const o = game.ownedCount; launchAttack(n, n.lx | 0, n.ly | 0); for (let k = 0; k < 3000; k++) tickAll(0.05); let edge = 0, rough = 0, stray = 0; for (let i = 0; i < N; i++) { if (!aiOf[i] || !isLand(i)) continue; const x = i % W; let k = 0; for (const [dx, dy] of DIRS4) if (inb(x + dx, ((i / W) | 0) + dy) && owner[i + dx + dy * W]) k++; if (k) edge++; if (k === 3) rough++; if (k === 4) stray++; } return { took: game.ownedCount - o, edge, rough, stray }; });
ok(r.took > 20 && r.stray <= 1 && r.rough <= Math.max(3, r.edge * 0.08), 'your attack takes land along a smooth line', r);
ok(!errs.length, 'no errors', errs.slice(0, 4)); console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
