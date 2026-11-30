// Round 29: reusable rockets and pads (phone). Pausing a pad with a reusable rocket puts its load back in stock and shows
// the paused menu (nothing extra otherwise); "Let a one-way rocket use the pad" tows it aside, a one-way rocket is built,
// flies, and the reusable one goes back on; a freight pad's wording; settling with a reusable rocket: the goods menu,
// the "Are you sure?" question, the rocket gone, a new colony on the Moon with the goods plus half the rocket's price
// and a greenhouse farm; a second one landing in that colony joins it (no second farm); freighter runs go full.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const btns = () => page.evaluate(() => [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent));
const click = t => page.evaluate(t => { const b = [...document.querySelectorAll('#bc-btns button, #md-btns button')].find(x => (x.firstChild || x).textContent.startsWith(t)); if (!b) return false; b.click(); return true; }, t);
const s1 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry();
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci);
  const fi = spot('rocketfab'); G.tryBuild(fi, 'rocketfab'); done(fi);   // rockets come from a factory (round 30, part 3)
  const ri = spot('reactor'); G.tryBuild(ri, 'reactor'); done(ri);
  G.debugOff();
  for (const t of ['reusable', 'domes']) G.completeTech(t, true);
  window.__fill = () => { for (const r of ['wood', 'stone', 'iron', 'oil', 'wheat', 'gold', 'silicon', 'cobalt', 'chips', 'uranium']) A.res[r] = 5000; A.people = Math.max(A.people, 200); };
  __fill(); run(2);
  const pad = G.buildingAt(pi); pad.rocket = null; pad.made = 1;
  E(`buyShuttle(buildingAt(${pi}))`);
  const sh = g.shuttles[0]; sh.cargo = { iron: 50 }; sh.plan = [{ w: 0, i: pi, leg: 'down' }];
  window.__pi = pi;
  E(`cardOf = ${pi}; refreshCard(true)`);
  return { pi };
});
const b0 = await btns();
ok(!b0.some(t => /one-way rocket use|Settle on/.test(t)), 'no extra buttons before pausing: ' + b0.join(' | '));
ok(b0.includes('Freight') && b0.includes('● Launch'), 'the Launch / Freight switch is there');
const s2 = await page.evaluate(() => { const A = window.__game.activeCountry(); window.__iron = A.res.iron; return true; });
await click('Pause');
const b1 = await btns();
const s3 = await page.evaluate(() => { const g = window.__game.game, A = window.__game.activeCountry(); return { back: Math.round(A.res.iron - window.__iron), cargo: Object.keys(g.shuttles[0].cargo).length, top: document.querySelector('#bc-body div').textContent }; });
ok(s3.back === 50 && s3.cargo === 0, 'pausing put its load back in stock (+' + s3.back + ' iron)');
ok(b1.some(t => t === 'Let a one-way rocket use the pad') && b1.some(t => t.startsWith('Settle on Moon')), 'paused menu: ' + b1.join(' | '));
await click('Let a one-way rocket use the pad');
const s4 = await page.evaluate(() => {
  const G = window.__game, g = G.game, pad = G.buildingAt(window.__pi), sh = g.shuttles[0], run = s => { for (let k = 0; k < s * 20; k++) { __fill(); G.tick(0.05); } };
  const st0 = sh.state; for (let k = 0; k < 120 && !pad.rocket; k++) run(1);   // the factory builds it and a hauler brings it
  const busy = (0, eval)(`padBusy(buildingAt(${window.__pi}))`), rocket = !!pad.rocket;
  pad.rocket = null; run(1);                          // the one-way rocket flew
  return { st0, busy, rocket, after: sh.state, paused: pad.paused };
});
ok(s4.st0 === 'aside' && !s4.busy && s4.rocket, 'towed aside: the pad is free and a one-way rocket is built on it');
ok(s4.after === 'docked', 'once that rocket flew, the reusable one is back on the pad');
// settling with it
await page.evaluate(() => { (0, eval)(`setPadPaused(buildingAt(${window.__pi}), true); cardOf = ${window.__pi}; refreshCard(true)`); });
await click('Settle on Moon');
const m1 = await page.evaluate(() => [...document.querySelectorAll('#md-btns button')].map(x => x.textContent));
ok(m1[0].startsWith('Fill with wheat') && m1[1].startsWith('Fill with building') && m1[2] === 'Fill with everything' && m1[3] === 'Custom…', 'goods menu: ' + m1.join(' | '));
await page.evaluate(() => { const b = [...document.querySelectorAll('#md-btns button')].find(x => x.textContent.startsWith('Fill with wheat')); b.click(); });
const s5 = await page.evaluate(() => { const E = s => (0, eval)(s), g = window.__game.game; return { pick: g.colonyPick, w: E('WORLD') }; });
ok(s5.pick && s5.w === 1, 'then you pick the spot on the Moon');
await page.evaluate(() => { const E = s => (0, eval)(s); let t = -1; for (let k = 0; k < 400000 && t < 0; k += 997) if (E('isLand')(k) && !E('aiOf')[k] && E('biome')[k] !== E('POLAR')) t = k; window.__t = t; E('pickColonySite')(t); });
const m2 = await page.evaluate(() => document.querySelector('#md-body, .md-body') && document.querySelector('.md-body').textContent);
ok(/consume this reusable rocket/.test(m2 || ''), 'it asks: ' + (m2 || '').slice(0, 70));
const s6 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), A = G.activeCountry(); const w0 = A.res.wheat;
  [...document.querySelectorAll('#md-btns button')].find(x => x.textContent.startsWith('Yes')).click();
  const gone = g.shuttles.length === 0, ship = g.colonyShips[0];
  const kit = ship && { ...ship.kit };
  for (let k = 0; k < 2000 && g.colonyShips.length; k++) G.tick(0.05);
  let moon = null; E('onWorld')(1, () => { const C = E('game').countries.filter(c => c.alive); moon = { n: C.length, wheat: C[0] && Math.round(C[0].res.wheat), iron: C[0] && Math.round(C[0].res.iron), farms: E('game').buildings.filter(b => b.type === 'farm').length }; });
  return { gone, kit, wheatTaken: Math.round(w0 - A.res.wheat), moon };
});
ok(s6.gone, 'the reusable rocket is gone');
ok(s6.kit && s6.kit.wheat >= 380 && s6.kit.iron === 75 && s6.kit.chips === 6, 'it carries a hold of wheat plus half its price: ' + JSON.stringify(s6.kit));
ok(s6.moon && s6.moon.n === 1 && s6.moon.farms === 1 && s6.moon.wheat >= 380, 'a new colony on the Moon with the goods and one greenhouse farm: ' + JSON.stringify(s6.moon));
// a second one landing in that colony joins it, no second farm
const s7 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E(`buyShuttle(buildingAt(${window.__pi}))`);
  let tx, ty; E('onWorld')(1, () => { const S = E('game').buildings.find(b => b.type === 'settlement'); tx = S.i % E('W') + 0.5; ty = Math.floor(S.i / E('W')) + 0.5; });
  E(`settleShuttle(${window.__pi}, 1, ${tx}, ${ty}, 'build')`);
  for (let k = 0; k < 2000 && g.colonyShips.length; k++) G.tick(0.05);
  let moon = null; E('onWorld')(1, () => { const C = E('game').countries.filter(c => c.alive); moon = { n: C.length, farms: E('game').buildings.filter(b => b.type === 'farm').length, stone: Math.round(C[0].res.stone) }; });
  return moon;
});
ok(s7.n === 1 && s7.farms === 1, 'a second settling rocket landing in the colony joins it, no second farm: ' + JSON.stringify(s7));
// a freighter run goes full
const s8 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E(`buyShuttle(buildingAt(${window.__pi}))`);
  let lp = -1; E('onWorld')(1, () => { const S = E('game').buildings.find(b => b.type === 'settlement'); const C = E('countryAt')(S.i); C.res.wheat = 0; C.res.wood = 0; for (let r = 3; r < 15 && lp < 0; r++) for (let dx = -r; dx <= r && lp < 0; dx++) { const i = S.i + dx + r * E('W'); if (!E('canBuild')(i, 'lpad')) { E('placeBuilding')(i, 'lpad'); lp = i; } } });
  const sh = g.shuttles[0]; sh.fuel = 300;
  const P = E('planShuttle')(sh);
  return { lp, load: P && Math.round(E('boxSum')(P.load)), hold: E('shCargo')(sh), to: P && P.plan.map(p => p.w + ':' + p.leg).join(',') };
});
ok(s8.lp >= 0 && s8.load >= s8.hold - 5, 'a freighter run is planned full: ' + JSON.stringify(s8));
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
