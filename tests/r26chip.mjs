// Round 26, item 7: chip factories: one switch per territory; "stop at N chips" with a central computer; "keep N
// silicon" with an M.C.C.S.; switched off or paused they make nothing and draw no power; the card on a phone.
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
  const fill = () => { for (const r of ['wood', 'stone', 'iron', 'gold', 'wheat', 'oil']) A.res[r] = 3000; };
  fill(); run(3);
  const b = G.buildingAt(fi); log.push(['chip factory built', !b.site, 'power sat', A.sat]);
  A.res.silicon = 400; A.res.gold = 400; A.res.chips = 0;
  fill(); run(10); const made1 = A.res.chips; log.push(['makes chips', made1.toFixed(1)]);
  E(`setChipFabs(${A.id}, 'off', true)`); run(1); const need0 = A.pw.need; const c0 = A.res.chips; run(10);
  log.push(['switched off: no chips made', A.res.chips === c0, 'halt', b.halt]);
  E(`setChipFabs(${A.id}, 'off', false)`); run(2); log.push(['power need off vs on', need0, A.pw.need]);
  // no computer: no rules shown
  E(`cardOf = ${fi}; refreshCard(true)`);
  log.push(['card buttons (no computer)', [...document.querySelectorAll('#bc-btns button')].map(x => (x.firstChild || x).textContent).join(' | ')]);
  // a computer: stop at N
  E('debugOn()'); const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci); G.debugOff(); fill(); run(2);
  A.res.silicon = 400; A.res.gold = 400; A.res.chips = 0;
  E(`setChipFabs(${A.id}, 'stop', 3)`); run(60);
  log.push(['stop at 3: chips', A.res.chips.toFixed(2), 'halt', b.halt]);
  A.res.chips = 0; run(3); log.push(['used some: starts again', b.halt, A.res.chips.toFixed(2)]);
  E(`cardOf = ${fi}; refreshCard(true)`);
  log.push(['card buttons (computer)', [...document.querySelectorAll('#bc-btns button')].map(x => (x.firstChild || x).textContent).join(' | ')]);
  // M.C.C.S.: keep silicon
  E(`setChipFabs(${A.id}, 'stop', false)`);
  log.push(['computer', ci, JSON.stringify(G.canBuild(ci, 'computer')), !!G.buildingAt(ci)]); if (!G.buildingAt(ci)) return log; G.buildingAt(ci).lvl = 1; A.res.silicon = 104; A.res.chips = 0;
  E(`setChipFabs(${A.id}, 'keep', 100)`); run(60);
  log.push(['keep 100 silicon: silicon', A.res.silicon.toFixed(2), 'halt', b.halt]);
  E(`cardOf = ${fi}; refreshCard(true)`);
  log.push(['card (M.C.C.S.)', [...document.querySelectorAll('#bc-body div')].map(x => (x.firstChild || x).textContent).join(' / ').slice(0, 200), [...document.querySelectorAll('#bc-btns button')].map(x => (x.firstChild || x).textContent).join(' | ')]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
// tap the number button and set a new value
await page.evaluate(() => [...document.querySelectorAll('#bc-btns button')].find(x => (x.firstChild || x).textContent.includes('✎')).click());
await page.fill('#chip-n', '50');
await page.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(x => x.textContent === 'Set').click());
console.log(JSON.stringify(['after setting 50 by hand', await page.evaluate(() => JSON.stringify(window.__game.activeCountry().chip))]));
await page.screenshot({ path: '/tmp/r26_chip.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
