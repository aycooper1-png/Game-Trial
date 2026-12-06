// Round 30 part 6: slower research, the university and the new techs. Costs 2.5x; without a working university
// Mechanics and everything built on it can't be researched (the bar says why); one university only; its upkeep is a
// share of the realm's income (size, income, progress) and closes when its territory can't pay; +15% research; Printing +10%; Railways unlock trains;
// Refrigeration +50% wheat storage; Radio makes proposals instant; old saves keep what they had. node r36uni.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  const RS = g.research;
  ok('a tech costs 2.5x', Math.round(E("techCost(new Set(), 'wheel')")) === 150, E("techCost(new Set(), 'wheel')"));
  ok('the gate: Mechanics and what follows', E("UNI_GATE.has('mechanics') && UNI_GATE.has('steam') && UNI_GATE.has('cais') && !UNI_GATE.has('carriages') && !UNI_GATE.has('irrigation')"));
  for (const t of ['wheel', 'warrior', 'masonry', 'horses', 'metallurgy', 'carriages', 'sailing', 'irrigation', 'shipbuilding', 'caravans']) G.completeTech(t, true);
  RS.cur = null; run(1);   // v88: the player chooses; with no university, Mechanics can't even be chosen
  ok('no university: nothing past the middle ages', !E("chooseResearch('mechanics')") && /university/i.test(E("researchWhy('mechanics')")) && RS.cur === null, RS.cur, E("researchWhy('mechanics')"));
  E('updateHud && updateHud()');
  ok('the research bar asks you to choose', /choose/i.test(document.getElementById('rb-label').textContent), document.getElementById('rb-label').textContent);
  const ui = spot('university'); E('placeBuilding')(ui, 'university');   // (not creative mode: it would hand over every tech)
  ok('university built', G.buildingAt(ui) && G.buildingAt(ui).type === 'university' && !G.buildingAt(ui).site);
  const u2 = spot('university');
  ok('a second one is refused', u2 < 0 || G.canBuild(u2, 'university') === 'Only one university in your whole realm', u2 >= 0 && G.canBuild(u2, 'university'));
  A.res.gold = 100; A.res.wheat = 200; run(1); E('uniBillAt = -99'); const B = E('uniBill()'); const g0 = A.res.gold, w0 = A.res.wheat; run(1);
  console.log('bill', JSON.stringify(B), 'prod', JSON.stringify({ g: A.prod.gold, w: A.prod.wheat }));
  ok('upkeep: its share of the realm\'s gold and wheat income, paid', B.share > 0.05 && B.share < 0.6 && Math.abs((g0 - A.res.gold) - B.gold) < Math.max(0.05, B.gold * 0.15) && Math.abs((w0 - A.res.wheat) - B.wheat) < Math.max(0.3, B.wheat * 0.15) + A.prod.wheat, B.share.toFixed(3), (g0 - A.res.gold).toFixed(2), B.gold.toFixed(2), (w0 - A.res.wheat).toFixed(2), B.wheat.toFixed(2));
  ok('a bigger realm pays a bigger share; more techs, more again', E('uniShare(1000, 10) < uniShare(4000, 10) && uniShare(4000, 10) < uniShare(4000, 30) && uniShare(1e9, 42) <= 0.61'));
  const nn = g.nations.find(n => n.alive && n.tiles); nn.R.add('irrigation'); nn.stock.gold = 50; nn.stock.wheat = 50; const ng = nn.stock.gold; E('stepNationUni')(nn, 1);
  ok('a nation pays the same rule from its own income and has a university', nn.uni && ng - nn.stock.gold > 0 && ng - nn.stock.gold < nn.tiles * 0.0002, (ng - nn.stock.gold).toFixed(3));
  nn.stock.gold = 0; E('stepNationUni')(nn, 1); ok('a nation that can\'t pay: closed', !nn.uni);
  E("chooseResearch('mechanics')"); run(1);
  ok('with it, Mechanics is researched', RS.cur === 'mechanics', RS.cur);
  const fill = () => g.countries.forEach(c => { if (c.alive) c.people = c.cap; });   // (v90: a new age raises the room, so people would still be growing)
  fill(); run(0.2); fill(); run(0.1); const r1 = RS.rate; for (let k = 0; k < 20; k++) { A.res.gold = 0; A.res.wheat = 0; G.tick(0.05); }
  ok('no gold: it closes, research of Mechanics pauses (kept, v88)', !E('uniWorks()') && RS.cur === 'mechanics' && RS.rate === 0 && G.buildingAt(ui).unpaid, RS.cur, E('uniWorks()'), G.buildingAt(ui).unpaid, A.res.gold, E('uniPaidAt'), E('game.time'));
  A.res.gold = 500; A.res.wheat = 500; fill(); run(1); fill(); run(0.1);
  ok('paid again: it reopens and research is 15% faster', E('uniWorks()') && RS.cur === 'mechanics' && Math.abs(RS.rate / (r1 / 1.15) - 1.15) < 0.02, (RS.rate / r1).toFixed(3));
  // railways unlock trains; refrigeration; radio
  G.completeTech('mechanics', true); G.completeTech('steam', true);
  ok('Steam alone: no rail station', !E("isUnlocked('station')"));
  G.completeTech('railways', true);
  ok('Railways: rail stations', E("isUnlocked('station')"));
  G.completeTech('electricity', true); run(1); const st0 = A.store.wheat; G.completeTech('refrigeration', true); run(1);   // (Electricity first: the same age before and after, v90)
  ok('Refrigeration: 50% more wheat storage', Math.abs(A.store.wheat / st0 - 1.5) < 0.01, st0, A.store.wheat);
  G.completeTech('radio', true);
  const n = g.nations.find(q => q.alive); E(`setWar('P', ${n.id}, true)`); E(`dipAction(game.nations[${n.id}], 'peace')`);
  const envs = E('game.envoys') || []; const env = envs[envs.length - 1];
  ok('Radio: the proposal goes as a message, not a courier', env && env.wire, env && env.wire);
  // an old save keeps what it had
  ok('old saves: Steam brings Mechanics and Railways, Reusable brings Orbital Mechanics', E("(() => { const R = techMigrate(new Set(['steam', 'reusable'])); return R.has('mechanics') && R.has('railways') && R.has('orbital'); })()"));
  return { log, bad };
});
for (const l of res.log) console.log(...l);
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
