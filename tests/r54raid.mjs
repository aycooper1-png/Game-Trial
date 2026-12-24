// v89: raider camps (spawn, strike, beaten off by a garrison, attack, pay off, saved, scatter with Gunpowder), the early
// events (merchant, ruins, royal wedding) and ten nations on a new map. node r54raid.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
  E('tutEnd()'); G.stopSaving(); window.toast = () => {};
  for (let k = 0; k < 40; k++) G.tick(0.05);
  ok('ten nations on a new map', g.nations.filter(n => !n.dumb).length === 10, g.nations.filter(n => !n.dumb).length);
  const C = G.activeCountry(), S = E('nearestSettlement')(C, C.lx, C.ly);
  // a farm next to home, finished
  let fi = -1; for (let r = 3; r < 9 && fi < 0; r++) for (let a = 0; a < 6.28 && fi < 0; a += 0.3) { const i = E('idx')(Math.floor(C.lx + Math.cos(a) * r), Math.floor(C.ly + Math.sin(a) * r)); if (!E('canBuild')(i, 'farm')) fi = i; }
  E(`placeBuilding(${fi}, 'farm')`); E('recomputeBuildings()');
  // (the raids themselves, 1.87: tests/r87raiders.mjs)
  g.raiders = []; E('raidSpawn()');
  ok('a camp pitches outside the border', g.raiders.length === 1 && !E('owner')[E('idx')(Math.floor(g.raiders[0].x), Math.floor(g.raiders[0].y))]);
  const c = g.raiders[0]; C.res.gold = 2000; const cost = E('raidBribe')(c);
  E(`bribeRaiders(${c.id})`);
  ok('paying them buys a truce', g.raiders.length === 1 && C.res.gold === 2000 - cost && c.truce > g.time, C.res.gold, cost);
  E('loadGame(JSON.parse(JSON.stringify(worldSave())))');
  const g2 = window.__game.game;
  ok('camps survive a save', g2.raiders.length === 1 && g2.raiders[0].lead.n === c.lead.n);
  ok('attacking and paying are multiplayer orders', E("MP_ORDERS.includes('attackRaiders') && MP_ORDERS.includes('bribeRaiders')"));
  G.completeTech('gunpowder', true); g2.raiders[0].rank = 0; g2.raiders[0].next = 0; E('raidStep(1)');
  ok('with Gunpowder the bands scatter', !g2.raiders.length, g2.raiders.length);
  // the events run, and their buttons do what they say
  document.getElementById('notes').innerHTML = '';
  const C2 = window.__game.activeCountry(); C2.res.gold = 300; C2.res.wood = 10; C2.res.stone = 400; C2.res.wheat = 300;
  E('EARLY_EV.merchant(activeCountry(), () => {})');
  let note = [...document.querySelectorAll('#notes .note')].find(n => /merchant/i.test(n.textContent));
  const low = ['wood', 'stone', 'wheat', ...(E("resKnown('iron')") ? ['iron'] : [])].sort((a, b) => C2.res[a] - C2.res[b])[0], had = C2.res[low];
  ok('a travelling merchant offers what you lack most', !!note && note.textContent.includes(`have ${low} to sell`), low, note && note.textContent.slice(0, 120));
  note.querySelector('button').click();
  ok('buying from the merchant', C2.res[low] >= had + 59 && C2.res.gold < 300, low, C2.res[low], C2.res.gold);
  const RS = g2.research; RS.cur = null; RS.q = []; const p0 = RS.pts;
  E('EARLY_EV.ruins(activeCountry(), () => {})');
  note = [...document.querySelectorAll('#notes .note')].find(n => /ruins/i.test(n.textContent));
  ok('ancient ruins: study, dig or leave', !!note && note.querySelectorAll('button').length === 3);
  note.querySelector('button').click();
  ok('studying them adds to research', RS.pts > p0, p0, RS.pts);
  const n = E('weddingNation(activeCountry())');
  if (n) { const op0 = E(`getOp('P', ${n.id})`); E('EARLY_EV.wedding(activeCountry())'); note = [...document.querySelectorAll('#notes .note')].find(x => /wedding/i.test(x.textContent)); note.querySelector('button').click();
    ok('a royal wedding: friendship and a non-aggression treaty', E(`getOp('P', ${n.id})`) > op0 && !!E(`treaty('nonagg', ${n.id})`), op0, E(`getOp('P', ${n.id})`)); }
  else ok('a nation to marry into', false);
  return { log };
});
await page.evaluate(() => { const E = s => (0, eval)(s), G = window.__game; E('raidSpawn()'); const c = G.game.raiders[0]; G.cam.x = c.x; G.cam.y = c.y; G.cam.zoom = 8; E('render()'); });
await page.screenshot({ path: '/tmp/r54-camp.png' });
for (const l of r.log) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
if (errs.length) { console.log(errs); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
