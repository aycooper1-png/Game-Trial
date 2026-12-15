// Round 30 part 4: pausing, cancelling and dismantling megaprojects. Pause keeps it half built (power of what's built)
// and takes its loads off the pads' missions (2026-12-02: from Build…); resume; cancel self-destructs (explosion, nothing back, gone after the blast); a finished one can
// only self-destruct without reusable rockets, and with them can be brought down for half its cost.
// node r33mega.mjs [shot.png]
import { chromium, CHROME } from './pw.mjs';
const shot = process.argv[2];
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const fill = () => { for (const r of ['wood', 'stone', 'iron', 'oil', 'wheat', 'gold', 'silicon', 'cobalt', 'chips', 'uranium']) A.res[r] = 9000; };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  const btns = i => { E(`cardOf = ${i}; refreshCard(true)`); return [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent); };
  const modal = () => [...document.querySelectorAll('#modal.show #md-btns button')].map(x => x.textContent);
  const press = t => { const x = [...document.querySelectorAll('#modal.show #md-text .sh-row button, #modal.show #md-btns button, #bc-btns button')].find(x => (x.firstChild || x).textContent.startsWith(t)); if (x) x.click(); return !!x; };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  const fi = spot('rocketfab'); G.tryBuild(fi, 'rocketfab'); done(fi);
  const ri = spot('reactor'); G.tryBuild(ri, 'reactor'); done(ri);
  const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci);
  G.debugOff(); fill();
  G.completeTech('dyson', true);
  E(`startMega('dyson', buildingAt(${pi}))`);
  for (let k = 0; k < 400 && E('game.dyson.runs') < 2; k++) { fill(); run(1); }
  ok('two loads up', E('game.dyson.runs') >= 2, E('game.dyson.runs'));
  const sheet = () => { btns(pi); E(`buildSheet(buildingAt(${pi}))`); return [...document.querySelectorAll('#modal.show #md-text .sh-row button')].map(x => (x.disabled ? '(grey) ' : '') + x.textContent); };
  const b1 = sheet();
  ok('Build… offers Pause and Cancel for the swarm', b1.includes('Pause') && b1.includes('Cancel…'), b1.join(' | '));
  press('Pause');
  const runs0 = E('game.dyson.runs'), pw = E('dysonPower()');
  for (let k = 0; k < 60; k++) { fill(); run(1); }
  ok('paused: no more loads, no Dyson missions left, power kept', E('game.dyson.runs') <= runs0 + 1 && !E(`mqAll().some(m => m.k === 'mega' && m.m === 'dyson')`) && E('dysonPower()') > 0, E('game.dyson.runs'), pw);
  const b2 = sheet();
  ok('paused: Build… offers Resume', b2.includes('Resume'), b2.join(' | '));
  press('Resume');
  for (let k = 0; k < 200 && E('game.dyson.runs') <= runs0 + 1; k++) { fill(); run(1); }
  ok('resumed: loads go up again', E('game.dyson.runs') > runs0 + 1, E('game.dyson.runs'));
  const iron0 = A.res.iron;
  sheet(); press('Cancel…');
  ok('cancel asks first', modal().includes('Self-destruct'), modal().join(' | '));
  press('Self-destruct'); run(0.5);
  ok('self-destructing', E('game.dyson && game.dyson.stage') === 'boom');
  return { log, bad, pi, iron0 };
});
// the explosion, half way through
if (shot) {
  await page.evaluate(() => { const G = window.__game, E = s => (0, eval)(s); for (let k = 0; k < 24; k++) G.tick(0.05); E('showBuildingCard(null)'); const [x, y] = E('sunPos()'); G.cam.x = x; G.cam.y = y; G.cam.zoom = 0.9; });
  await page.waitForTimeout(400); await page.screenshot({ path: shot });
}
const res2 = await page.evaluate(({ pi, iron0 }) => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  run(6);
  ok('after the blast it is gone, nothing back', !E('game.dyson') && E('dysonPower()') === 0);
  const modal = () => [...document.querySelectorAll('#modal.show #md-btns button')].map(x => x.textContent);
  // a finished one, no reusable rockets: self-destruct only
  g.warp = { stage: 'ready', pad: pi, padW: 0, w: 0, runs: 8, run: null, ang: 0 };
  g.shuttles.length = 0;                           // (the factory may have made reusable rockets for the loads)
  E('askMegaCancel("warp")');
  ok('finished, no reusable rockets: self-destruct only', !modal().some(t => /half/.test(t)) && modal().includes('Self-destruct'), modal().join(' | '));
  E('closeModal && closeModal()');
  G.completeTech('reusable', true); g.shuttles.push({ id: 99, w: 0, c: A.id, pad: pi, at: pi, state: 'docked', fuel: 0, cargo: {}, people: 0, plan: [], runs: 0, since: 0 });
  E('askMegaCancel("warp")');
  ok('with reusable rockets: bring it down or self-destruct', modal().some(t => /Bring it down/.test(t)) && modal().includes('Self-destruct'), modal().join(' | '));
  A.res.cobalt = 0; const cobalt0 = 0;
  const x = [...document.querySelectorAll('#modal.show #md-btns button')].find(x => /Bring it down/.test(x.textContent)); x.click();
  ok('coming down', E('game.warp.stage') === 'down');
  for (let k = 0; k < 80 && E('game.warp'); k++) run(1);
  // (1.67: an idle reusable rocket is stored at the factory and refitted there: its refit's cobalt is spent meanwhile)
  const refit = g.shuttles.reduce((t, sh) => { let c = 0; for (let k = 1; k <= (sh.mk || 0); k++) c += E(`SHUTTLE_MK[${k}].cost.cobalt || 0`); return t + c; }, 0);
  ok('it came down: half the cost back', !E('game.warp') && Math.round(A.res.cobalt - cobalt0 + refit) === Math.floor(E('MEGA.warp.cost.cobalt') / 2), Math.round(A.res.cobalt - cobalt0), 'refits', refit);
  return { log, bad };
}, res);
for (const l of [...res.log, ...res2.log]) console.log(...l);
const bad = [...res.bad, ...res2.bad];
console.log(bad.length || errs.length ? 'FAIL ' + bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
