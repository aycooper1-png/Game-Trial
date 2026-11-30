// 2026-11-30: chips are carried from the chip factory by haulers, like cobalt and silicon from their collectors:
// they pile up in the factory's yard, a hauler takes them to a settlement, a full yard stops the factory, and
// "stop at N chips" counts the chips still waiting in the yard.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const out = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [];
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry();
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  E('debugOn()');
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  const bs = []; for (let k = 0; k < 4; k++) { const i = spot('burner'); G.tryBuild(i, 'burner'); bs.push(i); }
  const fi = spot('chipfab'); G.tryBuild(fi, 'chipfab');
  for (const i of [...bs, fi]) done(i);
  G.debugOff();
  const fill = () => { for (const r of ['wood', 'stone', 'iron', 'wheat', 'oil']) A.res[r] = 3000; };
  { const S = E(`nearestSettlement(game.countries[${A.id}], ${A.lx}, ${A.ly})`); for (let k = 0; k < 8; k++) E(`addCar(game.countries[${A.id}], buildingAt(${S.i}))`); }
  fill(); A.res.silicon = 600; A.res.gold = 600; A.res.chips = 0; run(1);
  const b = G.buildingAt(fi);
  log.push(['haulers', g.cars.filter(v => v.country === A.id).length]);
  run(20); fill();
  log.push(['after 20 s: in the yard', (b.buf.chips || 0).toFixed(2), 'in stock', A.res.chips.toFixed(2), 'silicon used', (600 - A.res.silicon).toFixed(1)]);
  let carried = false, maxStock = 0;
  for (let k = 0; k < 120; k++) { run(1); fill(); if (g.cars.some(v => v.job && v.job.type === 'pickup' && v.job.at === fi)) carried = true; maxStock = Math.max(maxStock, A.res.chips); }
  log.push(['a hauler came for them', carried, 'chips in stock rose to', maxStock.toFixed(2), 'yard now', (b.buf.chips || 0).toFixed(2)]);
  // a full yard stops the work
  for (const v of g.cars) { v.job = null; v.pts = null; } g.cars.length = 0;
  b.buf.chips = (E('FLEET').car.store);
  const s0 = A.res.silicon; run(5);
  log.push(['full yard: no silicon used', Math.abs(A.res.silicon - s0) < 1e-6, 'full', b.full]);
  E(`cardOf = ${fi}; refreshCard(true)`);
  log.push(['card', [...document.querySelectorAll('#bc-body div')].map(x => x.textContent).join(' / ').slice(0, 300)]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
await page.screenshot({ path: '/tmp/r40_chips.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
