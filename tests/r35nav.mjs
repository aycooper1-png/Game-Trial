// Round 30 part 5: the navigation menu for hand flight. With a computer: Fly the rocket opens it with a big yellow
// countdown from 10; orbit and the Moon lit, far worlds greyed; picking one draws the dotted line; the engine can't
// start before zero and doesn't start by itself at zero. Without a computer: no menu. Phone. node r35nav.mjs [shot.png]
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
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  G.debugOff();
  const pad = G.buildingAt(pi), tank = E('CFG.rocket.tank');
  // no computer: no menu
  pad.rocket = { fuel: tank }; E(`launchRocket(buildingAt(${pi}))`);
  ok('no computer: no navigation menu', !E('game.flying.nav'));
  E('game.flying.done = true; game.flying = null');
  E('debugOn()'); const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci); G.debugOff(); g.research.done.delete('orbital');   // Orbital Mechanics doubles the reach
  pad.rocket = { fuel: tank }; E(`launchRocket(buildingAt(${pi}))`);
  E('navHud()');
  const el = document.getElementById('nav-menu');
  ok('menu with the countdown at 10', el && el.style.display === 'block' && el.querySelector('.nav-count').textContent === '10');
  const items = [...el.querySelectorAll('button[data-nav]')].map(b => (b.disabled ? '(grey) ' : '') + b.firstChild.textContent);
  ok('orbit and the Moon lit, Aries greyed', items[0] === 'Orbit (a space station)' && items.includes('The Moon') && items.some(t => /\(grey\) Aries/.test(t)), items.join(' | '));
  E('toggleEngine(game.flying)');
  ok('the engine will not start during the countdown', !E('game.flying.engine'));
  el.querySelector('button[data-nav="moon"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  ok('picked the Moon', E('game.flying.nav.pick') === 'moon');
  for (let k = 0; k < 4; k++) { run(1); E('navHud()'); }
  ok('counting down', /^[5-7]$/.test(el.querySelector('.nav-count').textContent), el.querySelector('.nav-count').textContent);
  for (let k = 0; k < 7; k++) { run(1); E('navHud()'); }
  ok('at zero: GO, engine still off', el.querySelector('.nav-count').textContent === 'GO' && !E('game.flying.engine') && E('game.flying.landed'));
  E('toggleEngine(game.flying)'); run(2);
  E('navHud()');
  ok('the player starts it: it lifts off, the menu steps aside', E('game.flying.engine') && !E('game.flying.landed') && el.style.display === 'none');
  ok('the Moon still within reach after burning fuel', E('navList(game.flying)').find(o => o.id === 'moon').ok);
  E('navHud()');
  const [x, y] = E('[game.flying.x, game.flying.y]'); G.cam.x = x; G.cam.y = y; G.cam.zoom = 0.04;
  return { log, bad };
});
for (const l of res.log) console.log(...l);
if (shot) { await page.waitForTimeout(600); await page.screenshot({ path: shot }); }
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
