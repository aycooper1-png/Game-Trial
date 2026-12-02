// 2026-12-02: climate, seasons, weather, disasters and events, on the owner's game (tests/fixtures/owner-lag.txt: home,
// the Moon and Aries; a game saved before the climate came, so its map keeps its old biomes) and on a new map.
// Usage: node r46climate.mjs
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
const step = (secs) => page.evaluate(n => { const G = window.__game; for (let k = 0; k < n; k++) G.tick(0.05); }, Math.round(secs / 0.05));
const log = [], bad = [];
const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
const E = s => page.evaluate(s => (0, eval)(s), s);
await page.evaluate(() => { const G = window.__game; G.stopSaving(); (0, eval)('tutEnd()'); if ((0, eval)('CUT.on')) (0, eval)('cutEnd()'); (0, eval)('CAR_THINK_MS = 1e9'); });

// ---- an old game keeps its map; its climate clock starts now, in spring ----
ok('old game: old map rules, no new biomes', !(await E('CLIM_NEW')) && (await E('VEG')) === null);
ok('its clock starts at load: spring in the north', await E('seasonAt(10) === 0 && seasonAt(H - 10) === 2'));
await step(2);
ok('the season badge shows', /Spring|Autumn/.test(await E("document.getElementById('season').textContent")), await E("document.getElementById('season').textContent"));
ok('weather forms on home and Aries, none on the Moon', await E('WXS[0].list.length > 0 && WXS[2].list.length > 0 && (!WXS[1] || WXS[1].list.length === 0)'), await E('[WXS[0].list.length, WXS[2] && WXS[2].list.length, WXS[1] && WXS[1].list.length]'));
ok('Aries has only dust and frost (not terraformed)', await E("WXS[2].list.every(s => ['devil', 'dust', 'frost'].includes(s.type))"), await E('WXS[2].list.map(s => s.type).join()'));
ok('the same weather after a reload (from the seed and the clock)', await E('JSON.stringify(WXS[0].list.map(s => [s.k, s.type])) === JSON.stringify((() => { const k = WXS[0].list.map(s => s.k); return k.map(q => { const s = onWorld(0, () => wxMake(0, q)); return [s.k, s.type]; }); })())'));

// ---- seasons: winter in the north ----
await E('CL.t0 = game.time - 3 * CLIM.season - 30; 0');
ok('north in winter, south in summer', await E('seasonAt(10) === 3 && seasonAt(H - 10) === 1'));
ok('temperate wheat in winter -40%', Math.abs(await E('seasonWheat(DISK.cy - DISK.R * 45 / 90)') - 0.6) < 1e-6);
ok('subarctic wheat in winter -80%', Math.abs(await E('seasonWheat(DISK.cy - DISK.R * 60 / 90)') - 0.2) < 1e-6);
ok('tropics: wet season in summer, dry in winter', await E('seasonWheat(DISK.cy + DISK.R * 15 / 90) === 1.2 && seasonWheat(DISK.cy - DISK.R * 15 / 90) === 0.8'));
await step(1.2);
const farmK = await E(`(() => { const f = game.buildings.filter(b => owner[b.i] && CFG.buildings[b.type].farm); return f.map(b => [latOf((b.i / W) | 0) | 0, isNorth((b.i / W) | 0), +(b.climK || 0).toFixed(2), +seasonWheat((b.i / W) | 0).toFixed(2)]).slice(0, 6); })()`);
ok('each farm carries its climate factor', farmK.length && farmK.every(f => f[2] > 0), JSON.stringify(farmK));
ok('snow slows haulers off the road in the north (winter)', await E('(() => { const y = Math.floor(DISK.cy - DISK.R * 70 / 90); return envK(Math.floor(DISK.cx), y, idx(Math.floor(DISK.cx), y), false) < 0.8; })()'));
ok('a northern port freezes in winter (old boats wait), not a southern one', await E(`(() => { const n = idx(Math.floor(DISK.cx), Math.floor(DISK.cy - DISK.R * 60 / 90)), s = idx(Math.floor(DISK.cx), Math.floor(DISK.cy + DISK.R * 30 / 90)); return portFrozen({ kind: 'sea', a: n, b: s }) && !portFrozen({ kind: 'sea', a: s, b: s }); })()`));
ok('attacks in snow cost a fifth more', await E('winterK(DISK.cx, DISK.cy - DISK.R * 70 / 90) === 1.2 && winterK(DISK.cx, DISK.cy) === 1'));
ok('nations reap by season too', await E('game.nations.some(n => n.alive && nationWheat(n) !== 1)'));
ok('Aries has seasons (a longer year), the Moon none', await E('seasonPhase(2) != null && seasonPhase(1) == null && CLIMW.aries.year > 1.8'));

// ---- damage and repair: a quake ----
await E('CL.next = 1e12; 0');                      // no disaster of its own while we test
const quake = await E(`(() => { const b = game.buildings.find(b => owner[b.i] && b.type === 'cabin' && !b.site) || game.buildings.find(b => owner[b.i] && CFG.buildings[b.type].farm && !b.site);
  const [x, y] = tileCenter(b.i); const d = { id: ++CL.seq, k: 'quake', w: 0, x, y, mag: 7.8, r: 30, at: game.time, st: 'warn', t0: game.time }; CL.dis.push(d);
  const before = game.buildings.filter(q => q.site && q.site.repair).length; disRun(d, 1); const after = game.buildings.filter(q => q.site && q.site.repair); return { before, after: after.length, one: after[0] && after[0].i, cost: after[0] && after[0].site.cost, roads: roads.filter(r => r.works > game.time).length }; })()`);
ok('an earthquake damages buildings: they become repair sites', quake.after > quake.before, JSON.stringify(quake));
ok('cracked roads close for mending', quake.roads > 0);
ok('a repair costs a tenth of the price in stone and wood', quake.cost && quake.cost.stone > 0 && quake.cost.wood > 0);
let mended = false;
for (let k = 0; k < 8 && !mended; k++) { await step(30); mended = await E(`(() => { const b = buildingAt(${quake.one}); return b && !b.site; })()`); }
ok('your haulers carry it out and the builders mend it', mended);
ok('a repair given up keeps the building', await E(`(() => { const b = game.buildings.find(b => owner[b.i] && b.type === 'cabin' && !b.site); if (!b) return true; climHit(b); cancelSite(b); return !!buildingAt(b.i); })()`));

// ---- a volcano ----
const volc = await E(`(() => { const V = volcanoes(); if (!V.length) return { none: true }; disStart('volcano', 0); const d = CL.dis[CL.dis.length - 1]; d.at = game.time; return { n: V.length, name: d.name }; })()`);
ok('volcanoes on the home map', volc.n > 0, JSON.stringify(volc));
await step(40);
const lava = await E(`(() => { const d = CL.dis.find(q => q.k === 'volcano'); return { st: d.st, lava: (d.lava || []).length, eds: CL.landEd.filter(e => e[3] === 1).length, ash: CL.fx.some(f => f.k === 'ash'), scar: scarN }; })()`);
ok('lava runs down its slopes and cools to rock, ash falls', lava.lava > 20 && lava.eds === lava.lava && lava.ash && lava.scar > 0, JSON.stringify(lava));

// ---- flood, fire, drought ----
const fl = await E(`(() => { disStart('flood', 0); const d = CL.dis[CL.dis.length - 1]; if (!d || d.k !== 'flood') return null; d.at = game.time; disRun(d, 1); return { tiles: d.tiles.length, closed: roads.filter(r => r.floodBy === d.id).length }; })()`);
ok('a flood covers the low coast', fl && fl.tiles > 0, JSON.stringify(fl));
const fire = await E(`(() => { disStart('fire', 0); const d = CL.dis[CL.dis.length - 1]; return d && d.k === 'fire' ? d.id : null; })()`);
ok('a wildfire starts', !!fire);
await step(8);
const fire2 = await E(`(() => { const d = CL.dis.find(q => q.id === ${fire}); return { burning: d.burn.length, burnt: d.burnt.length, st: d.st }; })()`);
ok('it burns (and spreads where it can)', fire2.burnt + fire2.burning >= 1, JSON.stringify(fire2));
await E(`fireTroops(${fire}); 0`);
ok('troops can be sent to fight it', await E(`(CL.dis.find(q => q.id === ${fire}) || {}).crew > 0 || (CL.dis.find(q => q.id === ${fire}) || {}).st === 'done'`));
const dr = await E(`(() => { const b = game.buildings.find(b => owner[b.i] && CFG.buildings[b.type].farm); const [x, y] = tileCenter(b.i); const d = { id: ++CL.seq, k: 'drought', w: 0, x, y, r: 80, at: game.time, st: 'warn', t0: game.time, dur: 60 }; CL.dis.push(d); disRun(d, 1); const k0 = climFarm(b, countryAt(b.i)); d.st = 'done'; const k1 = climFarm(b, countryAt(b.i)); return [k0, k1]; })()`);
ok('a drought cuts the harvest where it lies', dr[0] < dr[1], JSON.stringify(dr));

// ---- meteors: the Moon too, and a crater that stays ----
const met = await E(`(() => { disStart('meteor', 1); const d = CL.dis[CL.dis.length - 1]; d.at = game.time; d.shower = 0; const c0 = CL.craters.length; onWorld(1, () => disRun(d, 1)); return { craters: CL.craters.length - c0, c: CL.craters[CL.craters.length - 1] }; })()`);
ok('a meteor on the Moon leaves a crater', met.craters === 1, JSON.stringify(met));
const crBiome = await E(`onWorld(1, () => { const c = CL.craters[CL.craters.length - 1]; return biome[idx(Math.floor(c[1]), Math.floor(c[2]))]; })`);

// ---- solar storm, Aries dust ----
await E(`(() => { const d = { id: ++CL.seq, k: 'solar', w: 0, x: 0, y: 0, at: game.time, st: 'warn', t0: game.time, dur: 30 }; CL.dis.push(d); disRun(d, 1); })(); 0`);
ok('a solar storm stops computers', await E('solarDown() && game.countries.every(c => !compOf(c))'));
await E("game.research.done.add('shielding'); 0");
ok('shielding protects them', await E('!solarDown()'));
await E("game.research.done.delete('shielding'); CL.solar = null; 0");
await E(`(() => { const d = { id: ++CL.seq, k: 'gdust', w: 2, x: 0, y: 0, at: game.time, st: 'warn', t0: game.time, dur: 40 }; CL.dis.push(d); onWorld(2, () => disRun(d, 1)); })(); 0`);
await step(1.2);
ok('a global dust storm slows everything on Aries', await E('WXG[2].off.every(v => v <= 0.61)'));

// ---- no disasters on Peaceful ----
ok('Peaceful: no disasters', await E("(() => { const g = game.gmode; game.gmode = 'peaceful'; const r = disOn(); game.gmode = g; return !r; })()"));

// ---- events ----
const evs = await E(`(() => { const C = onWorld(0, () => activeCountry()); const out = []; for (const k of ['bumper', 'pests', 'comet', 'migrants', 'strike', 'wreck', 'bandits', 'goldrush', 'signal']) { try { onWorld(0, () => evRun(k, C, { mines: [], coast: settlementsOf(C), hurt: [] })); out.push(k); } catch (e) { out.push(k + ':' + e.message); } } return out; })()`);
ok('every event runs', evs.every(e => !e.includes(':')), evs.join());
ok('a comet speeds research', await E('climResearchK() > 1'));

// ---- the granary, the new techs ----
const gran = await E(`(() => { const C = onWorld(0, () => activeCountry()); const s0 = C.store.wheat; C.pw.granaries = 2; return [s0, CFG.buildings.granary.store]; })()`);
ok('a granary stores 150 more wheat', gran[1] === 150);
ok('the new techs', await E("['meteorology', 'seismology', 'quakeproof', 'weathersat', 'shielding'].every(t => CFG.techs.some(q => q.id === t))"));

// ---- saved and loaded ----
await E(`noSave = false; tabLost = false; game.started = true; saveGame(); 0`);
const saved = await E(`(() => { const s = JSON.parse(localStorage.getItem('game-trial-save-v2')); return { climMap: s.climMap, craters: s.clim.craters.length, ed: s.clim.landEd.length, t0: s.clim.t0 }; })()`);
ok('the climate is saved (old map flag kept)', saved.climMap === 0 && saved.craters >= 1 && saved.ed > 0, JSON.stringify(saved));
await page.reload(); await load();
await page.evaluate(() => { window.__game.stopSaving(); (0, eval)('tutEnd()'); if ((0, eval)('CUT.on')) (0, eval)('cutEnd()'); });
const after = await E(`({ craters: CL.craters.length, ed: CL.landEd.length, lava: CL.landEd.filter(e => e[3] === 1).every(e => biome[e[1]] === e[2] && SCAR && SCAR[e[1]] === 1), moon: onWorld(1, () => { const c = CL.craters[CL.craters.length - 1]; return biome[idx(Math.floor(c[1]), Math.floor(c[2]))]; }), north: seasonAt(10) })`);
ok('after a reload: lava rock, the Moon crater and the season are back', after.craters === saved.craters && after.lava && after.moon === crBiome && after.north === 3, JSON.stringify(after));

// ---- the forecast and the climate map (phone) ----
await E('viewWorld(0); cam.x = DISK.cx; cam.y = DISK.cy - DISK.R * 0.5; cam.zoom = 2; showForecast(); 0');
await page.waitForTimeout(300);
await page.screenshot({ path: '/tmp/r46-forecast.png' });
ok('the forecast opens', await E("!!document.querySelector('.wx-body')"));
await E('closeModal(); toggleClimateMap(); cam.zoom = fitZoom(); 0');
await page.waitForTimeout(300);
await page.screenshot({ path: '/tmp/r46-climmap.png' });
await E('toggleClimateMap(); 0');
await step(20);

// ---- a new map: the bands' biomes and deserts ----
await page.evaluate(() => localStorage.clear());
await page.goto(`http://localhost:8765/?seed=777`); await load();
await page.evaluate(() => { window.__game.stopSaving(); (0, eval)('tutEnd()'); if ((0, eval)('CUT.on')) (0, eval)('cutEnd()'); });
const nm = await E(`(() => { const h = new Array(9).fill(0), d = new Array(9).fill(0); for (let i = 0; i < N; i += 5) { const b = Math.min(8, Math.floor(latOf((i / W) | 0) / 10)); if (isLand(i) && biome[i] !== POLAR) { h[b]++; if (biome[i] === DESERT) d[b]++; } } const v = {}; for (let i = 0; i < N; i += 5) if (VEG && biome[i] === GRASS) v[VEG_NAME[VEG[i]]] = (v[VEG_NAME[VEG[i]]] || 0) + 1; return { share: d.map((x, k) => h[k] ? +(x / h[k]).toFixed(2) : 0), v, spawnVeg: VEG_NAME[VEG[capitalTile]] }; })()`);
ok('new map: deserts mostly in the dry belts (20–40°)', nm.share[2] + nm.share[3] > 2 * (nm.share[0] + nm.share[6] + nm.share[7]), JSON.stringify(nm.share));
ok('new map: rainforest at the equator, taiga and tundra towards the poles', nm.v.Rainforest > 0 && nm.v.Taiga > 0 && nm.v.Tundra > 0, JSON.stringify(nm.v));
ok('new map: not started in rainforest, taiga or tundra', !['Rainforest', 'Taiga', 'Tundra'].includes(nm.spawnVeg), nm.spawnVeg);
await step(30);
await page.screenshot({ path: '/tmp/r46-newmap.png' });

for (const l of log) console.log(...l);
console.log(errs.length ? errs.slice(0, 6).join('\n') : 'no errors');
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL PASSED');
await browser.close();
