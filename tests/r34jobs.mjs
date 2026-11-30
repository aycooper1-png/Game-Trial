// Round 30 part 4: a launch pad's job list and its two modes. Jobs wait their turn (first goes when the rocket is
// fuelled); ↑ moves one up, ✕ takes one off; flying by hand skips the list; a megaproject shares the pad (a load, then
// the next job, then a load); Launch / Freight switch (one lit); going freight asks, ends the list, and the rocket on the
// ground goes back to the factory. Phone size. node r34jobs.mjs [shot.png]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const shot = process.argv[2];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const fill = () => { for (const r of ['wood', 'stone', 'iron', 'oil', 'wheat', 'gold', 'silicon', 'cobalt', 'chips', 'uranium']) A.res[r] = 9000; A.people = Math.max(A.people, 300); };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  const btns = i => { E(`cardOf = ${i}; refreshCard(true)`); return [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent); };
  const press = t => { const x = [...document.querySelectorAll('#modal.show #md-btns button, #bc-btns button')].find(x => (x.firstChild || x).textContent.replace(/^★ /, '').startsWith(t)); if (x) x.click(); return !!x; };
  const names = pad => E(`padJobsSync(buildingAt(${pad.i}))`).map(j => E('padJobName')(j));
  const waitRocket = pad => { for (let k = 0; k < 150 && E(`rocketState(buildingAt(${pad.i}))`) !== 'ready'; k++) { fill(); run(1); } };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  const di = spot('drill'); if (di >= 0) { G.tryBuild(di, 'drill'); done(di); }
  const fi = spot('rocketfab'); G.tryBuild(fi, 'rocketfab'); done(fi);
  const ri = spot('reactor'); G.tryBuild(ri, 'reactor'); done(ri);
  const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci);
  G.debugOff(); fill();
  for (const t of ['domes', 'dyson', 'reusable']) G.completeTech(t, true);
  const pad = G.buildingAt(pi);
  // three jobs: station, colony to the Moon, station
  btns(pi); press('Build a space station');
  E(`padJobAdd(${pi}, { k: 'colony', w: 1, tx: 500, ty: 500 })`);
  btns(pi); press('Build a space station');
  ok('three jobs in order', names(pad).join(' | ') === 'Space station | Colony ship to Moon | Space station', names(pad).join(' | '));
  btns(pi); press('↑ 2');
  ok('↑ moves the colony ship first', names(pad)[0] === 'Colony ship to Moon', names(pad).join(' | '));
  btns(pi); press('✕ 3.');
  ok('✕ takes one off', names(pad).length === 2, names(pad).join(' | '));
  waitRocket(pad); fill(); run(1);
  ok('the first job (the colony ship) flew with the fuelled rocket', names(pad)[0] !== 'Colony ship to Moon', names(pad).join(' | '));
  // flying by hand skips the list
  pad.jobs = [{ k: 'station' }]; pad.supply = null; pad.rocket = { fuel: E('CFG.rocket.tank') };
  const b1 = btns(pi);
  ok('Fly the rocket offered while a job waits', b1.includes('Fly the rocket') && names(pad).length === 1, b1.join(' | '));
  pad.jobs = []; pad.supply = null;
  // megaproject shares the pad: a load, then the station, then a load
  E(`game.research.done.delete('reusable')`);
  E(`startMega('dyson', buildingAt(${pi}))`);
  btns(pi); press('Build a space station');
  ok('list: Dyson load, then station', names(pad).join(' | ') === 'Dyson swarm load | Space station', names(pad).join(' | '));
  for (let k = 0; k < 200 && !E('game.dyson.run'); k++) { fill(); run(1); }
  ok('a Dyson load went up and moved to the back', !!E('game.dyson.run') && names(pad).join(' | ') === 'Space station | Dyson swarm load', names(pad).join(' | '));
  const st0 = g.stationOrders.length + g.orbitals.length;
  for (let k = 0; k < 200 && g.stationOrders.length + g.orbitals.length === st0; k++) { fill(); run(1); }
  ok('then the station took its turn', g.stationOrders.length + g.orbitals.length > st0 && names(pad).join(' | ') === 'Dyson swarm load', names(pad).join(' | '));
  const b2 = btns(pi);
  ok('OCCUPIED banner, nothing greyed by it', !!document.querySelector('#bc-body .occupied') && !b2.some(b => /^\(grey\) (Build a space|Supply)/.test(b)), b2.join(' | '));
  // modes
  E(`game.research.done.add('reusable')`);
  E('megaPause("dyson", true)');
  btns(pi); press('Build a space station');
  waitRocket(pad);
  E(`buildingAt(${pi}).jobs = [{ k: 'station' }]`);   // keep one job waiting with the rocket on the pad
  pad.paused = true;                                   // (so it doesn't fly before we switch)
  const b3 = btns(pi);
  ok('mode switch: Launch lit, Freight greyed', b3.includes('● Launch') && b3.includes('Freight'), b3.join(' | '));
  const st1 = E(`buildingAt(${fi}).fab.st`);
  press('Freight');
  ok('freight with jobs asks first', !!document.querySelector('#modal.show') && press('Yes, freight'));
  ok('freight: list ended, rocket back at the factory', pad.shuttleOnly && !pad.rocket && E(`padJobsSync(buildingAt(${pi}))`).length === 0 && E(`buildingAt(${fi}).fab.st`) === st1 + 1);
  const b4 = btns(pi);
  ok('freight mode shows no launch jobs', !b4.some(b => /space station|Colony ship/.test(b)) && b4.includes('● Freight'), b4.join(' | '));
  press('Launch'); pad.paused = false;
  btns(pi); press('Build a space station'); E(`padJobAdd(${pi}, { k: 'colony', w: 1, tx: 500, ty: 500 })`);
  btns(pi); document.querySelectorAll('.note, #toast').forEach(e => e.remove());
  return { log, bad };
});
for (const l of res.log) console.log(...l);
if (shot) await page.screenshot({ path: shot });
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
