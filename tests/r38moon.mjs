// 2026-11-30 (owner's option a): one-way rockets on every world. On the owner's Moon (tests/fixtures/owner-lag.txt):
// a pad's card has the Launch / Freight switch and colony ships; a rocket factory there makes a one-way rocket, a hauler
// brings it to a pad, it is fuelled; flown by hand, its navigation menu lists your home world and doesn't offer to make
// a station (stations go up from home only); a colony ship from the Moon goes to Aries on the Moon-to-Aries trip time.
// Usage: node r38moon.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:8765/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  G.stopSaving(); E('tutEnd()'); E('CUT.on && cutEnd()'); E('CAR_THINK_MS = 1e9');
  E('viewWorld(1)');
  ok('on the Moon', E('WORLD') === 1);
  const pads = g.buildings.filter(b => b.type === 'pad' && b.owner !== 0 && E(`owner[${b.i}]`) && !b.site);
  ok('the owner\'s Moon has launch pads', pads.length > 0, pads.length);
  const pad = pads.find(b => !b.shuttleOnly) || pads[0];
  if (pad.shuttleOnly) E(`setPadOnly(buildingAt(${pad.i}), false)`);
  const C = G.countryAt(pad.i);
  G.showBuildingCard(pad);
  const btns = [...document.querySelectorAll('#bcard button')].map(b => (b.firstChild || b).textContent.trim());
  ok('the pad card has the Launch / Freight switch on the Moon', btns.some(t => /Launch$/.test(t)) && btns.some(t => /Freight$/.test(t)), btns.join(' | '));
  ok('colony ships can be sent from the Moon (to your home world too)', btns.some(t => /Colony ship to Aries/.test(t)) && btns.some(t => new RegExp('Colony ship to ' + E('WORLDS[0].short')).test(t)), btns.filter(t => /Colony/.test(t)).join(' | '));
  ok('no "Build a space station" on the Moon (home only)', !btns.some(t => /space station/.test(t)));
  // a rocket factory on the Moon makes a one-way rocket
  ok('a factory there may make one-way rockets', E("fabKinds().includes('oneway') && !fabWhy('oneway', activeCountry())"));
  let fi = -1;
  for (let r = 3; r < 30 && fi < 0; r++) for (let dx = -r; dx <= r && fi < 0; dx++) for (const dy of [-r, r]) { const i = pad.i + dx + dy * E('W'); if (G.countryAt(i) === C && !G.canBuild(i, 'rocketfab')) { fi = i; break; } }
  ok('room for a factory beside the pad', fi >= 0);
  E(`placeBuilding(${fi}, 'rocketfab')`);
  pad.rocket = null; pad.rkIn = null; pad.paused = false; pad.jobs = [];
  for (const sh of g.shuttles) if (sh.w === 1 && sh.pad === pad.i) sh.pad = -1;
  C.res.iron = Math.max(C.res.iron, 2000); C.res.oil = Math.max(C.res.oil || 0, 2000);
  E(`setFabKind(${fi}, 'oneway'); fabMakeOne(${fi})`);
  E(`buildingAt(${pad.i}).rocketQ = 1`);   // this pad wants it
  let t = 0; for (; t < 240 * 20 && !pad.rocket; t++) G.tick(0.05);
  ok('the factory built it and a hauler brought it to the pad', !!pad.rocket, (t / 20).toFixed(0) + ' s', JSON.stringify(G.buildingAt(fi).fab));
  for (let k = 0; k < 300 * 20 && pad.rocket && E(`rocketState(buildingAt(${pad.i}))`) !== 'ready'; k++) { C.res.oil = 2000; G.tick(0.05); }
  ok('fuelled', E(`rocketState(buildingAt(${pad.i}))`) === 'ready');
  // fly it by hand
  E(`launchRocket(buildingAt(${pad.i}))`);
  const f = g.flying;
  ok('flown by hand from the Moon', f && f.w === 1);
  const nav = f && f.nav ? E('navList(game.flying)') : [];
  ok('its navigation lists your home world', nav.some(o => o.id === 'home'), nav.map(o => `${o.name}${o.ok ? '' : ' (grey)'} ${o.trip}`).join(' | '));
  ok('and no station from orbit (home only)', /Orbit round/.test(nav[0] && nav[0].name || ''));
  for (let k = 0; k < 220; k++) G.tick(0.05);
  f.engine = true; for (let k = 0; k < 200; k++) G.tick(0.05);
  ok('it flies over the Moon', f.done || Math.hypot(f.vx, f.vy) > 0.1, f.vx, f.vy, f.done);
  E('render()');
  if (g.flying) E('endFlight(game.flying)');
  // a colony ship from the Moon
  pad.rocket = { fuel: E('CFG.rocket.tank') }; C.people = Math.max(C.people, 200);
  for (const r in E('COLONY.kit')) C.res[r] = Math.max(C.res[r] || 0, 500); C.res.iron = 2000;
  const n0 = g.colonyShips.length;
  E(`launchColony(${pad.i}, 2, 100, 100)`);
  const s = g.colonyShips[n0];
  ok('a colony ship leaves the Moon for Aries on the Moon-to-Aries trip', s && s.from === 1 && s.T === E('worldGap(1, 2)'), s && s.T, E('worldGap(1, 2)'), E('WORLDS[2].trip'));
  E('viewWorld(0)'); E('render()');
  return { log, bad };
});
for (const l of res.log) console.log(...l);
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
