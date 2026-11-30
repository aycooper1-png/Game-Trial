// Round 26, item 5: one-way rockets on order. A pad's first rocket is built by itself; after that each is ordered (they
// queue, one on the pad at a time); the price drops with the computer; a pad building the Dyson swarm is occupied (its
// card says so, other buttons greyed) and pays a rocket per load; with reusable rockets the loads fly with them and
// they come back to their pad.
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
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  const di = spot('drill'); if (di >= 0) { G.tryBuild(di, 'drill'); done(di); }
  const fi = spot('rocketfab'); G.tryBuild(fi, 'rocketfab'); done(fi);   // since round 30 part 3 rockets come from a factory
  const ri = spot('reactor'); G.tryBuild(ri, 'reactor'); done(ri);
  G.debugOff();
  const pad = G.buildingAt(pi), fill = () => { for (const r of ['wood', 'stone', 'iron', 'oil', 'wheat', 'gold', 'silicon', 'cobalt', 'chips', 'uranium']) A.res[r] = 5000; };
  fill(); const wait = () => { for (let k = 0; k < 150 && !pad.rocket; k++) { fill(); run(1); } };
  wait();
  log.push(['first rocket built by itself', !!pad.rocket, 'made', pad.made]);
  pad.rocket = null; fill(); run(5);                  // it flew off
  log.push(['after it is used: no new rocket by itself', !pad.rocket]);
  E(`orderRocket(${pi}); orderRocket(${pi})`);
  const iron0 = A.res.iron; wait();
  log.push(['ordered two: one on the pad', !!pad.rocket, 'queued', pad.rocketQ, 'iron paid', iron0 - A.res.iron]);
  run(5); log.push(['the second waits while the pad holds one', pad.rocketQ === 1]);
  pad.rocket = null; wait(); log.push(['pad free: the queued one is built', !!pad.rocket, 'queued', pad.rocketQ]);
  // card while not occupied
  E(`cardOf = ${pi}; refreshCard(true)`);
  log.push(['card', [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent).join(' | ')]);
  // discount with a computer
  E('debugOn()'); const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci); G.debugOff(); fill();
  const cb = G.buildingAt(ci); const prices = [];
  for (const L of [0, 1, 2, 3]) { cb.lvl = L; prices.push(E('rocketCost(activeCountry())')); }
  log.push(['rocket price by computer (central, M.C.C.S., Q.C.A., C.A.I.S.)', prices.join(', ')]);
  cb.lvl = 0;
  // the Dyson swarm from this pad: occupied
  G.completeTech('dyson', true); pad.rocket = null; pad.rocketQ = 0;
  E(`startMega('dyson', buildingAt(${pi}))`); fill();
  const ironA = A.res.iron; for (let k = 0; k < 150 && !E('game.dyson.run'); k++) { fill(); run(1); } fill();
  log.push(['Dyson first load: iron taken', ironA - A.res.iron, 'chunk iron', E("megaChunk('dyson').iron"), 'job', E(`padJob(buildingAt(${pi}))`)]);
  E(`cardOf = ${pi}; refreshCard(true)`);
  log.push(['occupied card top', document.querySelector('#bc-body div').textContent]);
  log.push(['occupied buttons', [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent).join(' | ')]);
  // reusable rockets: the loads go with them, the pad is free
  G.completeTech('reusable', true); fill();
  E(`buyShuttle(buildingAt(${pi}))`);
  log.push(['bought a reusable rocket', g.shuttles.length, 'pad job now', E(`padJob(buildingAt(${pi}))`)]);
  const sh = g.shuttles[0];
  for (let k = 0; k < 120 && !(sh.state === 'mega'); k++) { fill(); run(1); }
  log.push(['a reusable rocket took a load', sh.state, 'runs', E('game.dyson.runs')]);
  let back = null; for (let k = 0; k < 800 && !back; k++) { fill(); run(0.05); if (sh.state === 'docked') back = { runs: E('game.dyson.runs'), fuel: Math.round(sh.fuel), pad: sh.pad === pi }; }
  log.push(['it came back to its pad, empty, to refuel', JSON.stringify(back)]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
await page.screenshot({ path: '/tmp/r26_pad.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
