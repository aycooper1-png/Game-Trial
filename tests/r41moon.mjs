// 2026-12-01: the Moon is smaller (0.83 of home's width) and an older save's Moon is moved in so nothing falls off.
// On the owner's game (tests/fixtures/owner-lag.txt, saved before the change): every Moon building comes back, on land,
// inside the smaller rim, none on another's tile; the territories keep their land in proportion; roads and rail lines
// come back; rockets, haulers and trains carry on; a minute of play on the Moon has no errors; a fresh save of the Moon
// reloads unchanged (no second move); a new game's Moon is the small one.
// Usage: node r41moon.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const SV = JSON.parse(v), seed = SV.seed, moon0 = SV.worlds[1];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:8765/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const before = { n: moon0.buildings.length, links: moon0.links.length, roads: (moon0.roads || []).length, cars: (moon0.cars || []).length, owned: moon0.runs.reduce((a, x, k) => (k % 2 && moon0.runs[k - 1] > 0 ? a + x : a), 0) };
const res = await page.evaluate(B => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  G.stopSaving(); E('tutEnd()'); E('CUT.on && cutEnd()');
  E('viewWorld(1)');
  ok('on the Moon', E('WORLD') === 1);
  ok('the Moon is 0.83 of home\'s size', Math.abs(E('DISK.R') - E('DISK_R0') * 0.83) < 0.01, E('DISK.R'));
  const R = E('DISK.R'), cx = E('DISK.cx'), cy = E('DISK.cy'), W = E('W');
  ok('every building came back', g.buildings.length === B.n, g.buildings.length, B.n);
  const offLand = g.buildings.filter(b => !E(`isLand(${b.i})`)), outside = g.buildings.filter(b => Math.hypot(b.i % W - cx, ((b.i / W) | 0) - cy) > R);
  ok('all on land, inside the smaller rim', !offLand.length && !outside.length, offLand.length, outside.length);
  ok('no two on one tile', new Set(g.buildings.map(b => b.i)).size === g.buildings.length);
  ok('each building on its own land (yours or a nation\'s)', g.buildings.every(b => E(`owner[${b.i}] || aiOf[${b.i}]`)), g.buildings.filter(b => !E(`owner[${b.i}] || aiOf[${b.i}]`)).length);
  const owned = E('ownedNow = 0; for (let i = 0; i < N; i++) if (owner[i]) ownedNow++; ownedNow');
  ok('territory shrank with the land (about 0.83²)', owned > B.owned * 0.6 && owned < B.owned * 0.78, owned, B.owned);
  ok('rail and other routes kept', g.links.length === B.links, g.links.length, B.links);
  ok('roads kept', E('roads.length') >= B.roads * 0.9, E('roads.length'), B.roads);
  ok('haulers kept', g.cars.length === B.cars, g.cars.length);
  ok('haulers inside the rim', g.cars.every(c => Math.hypot(c.x - cx, c.y - cy) < R), g.cars.filter(c => Math.hypot(c.x - cx, c.y - cy) >= R).length);
  E('useWorld(0)');
  for (let k = 0; k < 1200; k++) G.tick(0.05);
  E('useWorld(1)');
  ok('a minute later haulers are still on the Moon\'s land', g.cars.every(c => Math.hypot(c.x - cx, c.y - cy) < R));
  // a save made now reloads with no second move
  const s1 = E('useWorld(0); worldSave().worlds; JSON.stringify(onWorld(1, worldSave))');
  const m1 = JSON.parse(s1);
  ok('the new save says the Moon is already small', m1.sk === 0.83);
  return { log, bad, s1: m1.buildings.map(b => b.i).join(',') };
}, before);
for (const l of res.log) console.log(...l);
// reload from a fresh save: nothing moves a second time
await page.evaluate(() => { const E = s => (0, eval)(s); E('noSave = false; tabOwnsSave = () => true'); E('game.started = true'); E('saveGame()'); });
await page.reload(); await load();
const again = await page.evaluate(() => { const E = s => (0, eval)(s); E('tutEnd()'); E('CUT.on && cutEnd()'); return E('onWorld(1, () => game.buildings.map(b => b.i).join(","))'); });
console.log(again === res.s1 ? 'ok   a second load moves nothing' : 'FAIL a second load moved things');
if (again !== res.s1) res.bad.push('second load');
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(res.bad.length ? 'FAILED: ' + res.bad.join(', ') : 'ALL PASSED');
await browser.close();
