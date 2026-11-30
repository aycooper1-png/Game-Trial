// 2026-11-30: freight between worlds (on the owner's worlds from tests/fixtures/owner-lag.txt). A freight pad standing
// empty gets a reusable rocket built for it (only while the fleet has fewer rockets than freight pads); a rocket on the
// Moon flies to whichever world is short of what the Moon can spare (home, or straight to Aries), and waits when nothing
// is needed; a rocket that lands is towed to a free pad, one rocket a pad. Usage: node r39freight.mjs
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
  ok('Reusable Rockets known', g.research.done.has('reusable'));
  // 1) an empty freight pad at home gets a reusable rocket from the factory
  const A = G.activeCountry();
  const pads = E('padsOf(activeCountry())');
  ok('home has launch pads', pads.length > 0, pads.length);
  let fi = E('fabsOf(activeCountry())').map(b => b.i)[0];
  if (fi == null) { for (let r = 3; r < 40 && fi == null; r++) for (let dx = -r; dx <= r && fi == null; dx++) for (const dy of [-r, r]) { const i = pads[0].i + dx + dy * E('W'); if (G.countryAt(i) === A && !G.canBuild(i, 'rocketfab')) { fi = i; break; } } E(`placeBuilding(${fi}, 'rocketfab')`); }
  ok('a rocket factory at home', fi != null);
  for (const r of ['iron', 'stone', 'wood', 'chips', 'oil', 'cobalt']) A.res[r] = Math.max(A.res[r] || 0, 5000);
  const n0 = g.shuttles.length;
  const fp = pads.find(p => !E(`padTaken(buildingAt(${p.i}))`)) || pads[pads.length - 1];
  for (const sh of g.shuttles) if (sh.w === 0 && sh.pad === fp.i) sh.pad = -1;
  E(`setPadOnly(buildingAt(${fp.i}), true)`); fp.rocket = null; fp.paused = false;
  E('freightAt = -99');
  const owed = E('freightOwed(activeCountry())'), total = E('freightPads()');
  log.push(['   freight pads everywhere', total, 'rockets in the fleet', n0, 'owed here', owed]);
  if (owed < 1) { for (let k = 0; k < n0 - total + 1; k++) { const i = E('W') * 5 + k; } }
  // make sure the fleet is short of freight pads: turn other home pads into freight pads too
  for (const p of pads) if (E('freightPads()') <= g.shuttles.length) { E(`setPadOnly(buildingAt(${p.i}), true)`); E('freightAt = -99'); }
  let t = 0; for (; t < 200 * 20 && !g.shuttles.some(sh => sh.w === 0 && sh.pad === fp.i && sh.state === 'docked' && g.shuttles.indexOf(sh) >= n0); t++) G.tick(0.05);
  const fresh = g.shuttles.slice(n0);
  ok('the factory built a reusable rocket by itself for the empty freight pad', fresh.length >= 1, fresh.map(s => s.state + '@' + s.pad).join(', '), (t / 20).toFixed(0) + ' s', JSON.stringify(G.buildingAt(fi).fab));
  E('freightAt = -99');
  const before = g.shuttles.length; for (let k = 0; k < 120 * 20; k++) G.tick(0.05);
  ok('no more than one rocket per freight pad fleet-wide', g.shuttles.length <= Math.max(before, E('freightPads()')), g.shuttles.length, E('freightPads()'));
  // 2) a rocket docked on the Moon: where does it go?
  const moonC = E("onWorld(1, () => game.countries.filter(c => c.alive && c.tiles).sort((a, b) => b.tiles - a.tiles)[0].id)");
  const moonPad = E("onWorld(1, () => byType('pad').filter(p => owner[p.i] && !p.site).map(p => p.i)[0])");
  ok('a pad on the Moon', moonPad != null);
  const sh = { id: 9999, w: 1, c: E(`onWorld(1, () => countryOf[${moonPad}])`), pad: moonPad, at: moonPad, state: 'docked', fuel: 100, cargo: {}, people: 0, plan: [], runs: 0, since: 0, mk: 3 };
  g.shuttles.push(sh);
  const fill = (w, f) => E(`onWorld(${w}, () => { for (const c of game.countries) if (c.alive && c.store) for (const r of CARGO_RES) if (c.store[r]) c.res[r] = c.store[r] * ${f}; })`);
  fill(0, 0.9); fill(1, 0.9); fill(2, 0.9);
  ok('nothing short anywhere: it waits on its pad', E('planShuttle(game.shuttles.find(s => s.id === 9999))') === null);
  E(`onWorld(0, () => { for (const c of game.countries) if (c.alive && c.store && c.store.stone) c.res.stone = 0; })`);
  const p1 = E('planShuttle(game.shuttles.find(s => s.id === 9999))');
  ok('home short of stone the Moon has: it flies home with stone', p1 && p1.plan[0].w === 0 && p1.load.stone > 0, JSON.stringify(p1 && { to: p1.plan[0].w, load: p1.load }));
  fill(0, 0.9);
  E(`onWorld(2, () => { const S = byType('settlement').find(q => owner[q.i]); if (!S || byType('lpad').some(q => owner[q.i])) return; for (let r = 3; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = S.i + dx + dy * W; if (countryAt(i) && !canBuild(i, 'lpad')) { placeBuilding(i, 'lpad'); return; } } })`);   // (a landing pad on Aries, so it can be served)
  const aries = E("worldGenerated(2) && worldBuildings(2, 'pad').length + worldBuildings(2, 'lpad').length > 0");
  if (aries) {
    E(`onWorld(2, () => { for (const c of game.countries) if (c.alive && c.store && c.store.stone) c.res.stone = 0; })`);
    const p2 = E('planShuttle(game.shuttles.find(s => s.id === 9999))');
    ok('Aries short of stone: it flies straight from the Moon to Aries', p2 && p2.plan[0].w === 2 && p2.load.stone > 0, JSON.stringify(p2 && { to: p2.plan[0].w, load: p2.load }));
    E('game.shuttles.find(s => s.id === 9999).w = 1');
    const s2 = g.shuttles.find(s => s.id === 9999); s2.plan = [{ w: 2, leg: 'trip', from: 1, i: 0 }];
    E('startLeg(game.shuttles.find(s => s.id === 9999), [0, 0])');
    ok('the Moon-to-Aries trip takes the Moon-to-Aries time', Math.abs(s2.T * E('shMk(game.shuttles.find(s => s.id === 9999)).speed') - E('worldGap(1, 2) * CFG.shuttle.time.trip')) < 0.01, s2.T);
    s2.state = 'docked'; s2.plan = [];
  } else log.push(['   (no pad on Aries in this game: Moon-to-Aries not checked here)']);
  // 3) one rocket a pad: a rocket landing where the only free pad is taken waits
  E('viewWorld(1)');
  const others = E(`byType('pad').filter(p => owner[p.i] && !p.site && p.i !== ${moonPad}).length`);
  const lander = { id: 9998, w: 1, c: sh.c, pad: moonPad, at: moonPad, state: 'landed', fuel: 0, cargo: {}, people: 0, plan: [], runs: 1, since: -10 };
  const lp = E("byType('lpad').filter(p => owner[p.i] && !p.site).map(p => p.i)[0]");
  if (lp != null) lander.at = lp;
  g.shuttles.push(lander);
  for (let k = 0; k < 40; k++) G.tick(0.05);
  if (!others && lp != null) ok('the only pad is taken: the landed rocket waits for a free one', lander.state === 'landed' && /free launch pad/.test(lander.note || ''), lander.state, lander.note);
  else log.push(['   landed rocket', lander.state, lander.note, 'other pads', others, 'landing pad', lp]);
  E('viewWorld(0)'); E('render()');
  return { log, bad };
});
for (const l of res.log) console.log(...l);
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
