// 2.0: the opened galaxy (js/65-starworlds.js): one breathable world near, hot Jupiters, what each kind of world needs and costs, routes, a
// starship from launch to landing, maps of every kind, worlds that never turn, sleeping planets against awake ones, save and load, flares.
//   node tests/r2stars.mjs [quick]
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const open = async seed => {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 5).join(' ')); });
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=' + seed + '&mode=normal'); await p.waitForFunction(() => !document.getElementById('loading'));
  await p.evaluate(() => { const E = window.E = s => (0, eval)(s), G = window.__game; try { E('tutEnd()'); } catch (e) {} E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];notify=(t,b)=>{says.push(t+" | "+b)};toast=t=>{toasts.push(t)}'); G.stopSaving(); window.gg = E('game'); window.AA = G.activeCountry(); });
  return p;
};
if (!process.argv[2]) for (const seed of [42, 7, 1234, 99]) {
  const p = await open(seed); const r = await p.evaluate(() => { const S = E('GAL').stars, n = {}; let hot = 0, near = 1e9; for (const s of S) { E('GAL').genSys(s); for (const b of s.sys.bodies) for (const q of [b, ...b.moons]) { if (q.type === 'hotjup') hot++; if (q.o2) near = Math.min(near, s.dist); const h = E('harshOf')(q); n[h.sort] = (n[h.sort] || 0) + 1; } } return { hot, near: Math.round(near), n }; });
  ok(`map ${seed}: a breathable world within 5,000 light years, about ten hot Jupiters`, r.near < 5000 && r.hot >= 4 && r.hot <= 20, [r.near, r.hot]); if (seed === 42) console.log(JSON.stringify(r.n)); await p.context().close();
}
const p = await open(42);
const a = await p.evaluate(() => {
  const o = {}, g = gg, A = AA, S = E('GAL').stars, all = window.ALL = []; for (const s of S) { if (s.sol) continue; E('GAL').genSys(s); for (const b of s.sys.bodies) for (const q of [b, ...b.moons]) all.push(q); }
  const by = window.BY = k => all.filter(q => E('harshOf')(q).sort === k).sort((x, y) => x.star.dist - y.star.dist)[0];
  o.need = E('starNo')(by('scorch')); o.giant = E('starNo')(by('giant'));
  for (const t of E('CFG').techs) g.research.done.add(t.id); g.research.done.delete('adapted'); o.drive = E('starNo')(by('living')); g.warp = { stage: 'ready', w: 0, busy: null };
  const L = by('living'); o.route = E('starRoute')(L.star); o.far = Math.round(L.star.dist); g.research.done.delete('pulsar'); o.steps3000 = E('starRoute')(L.star); g.research.done.add('pulsar');
  let i = -1; for (let r = 2; r < 12 && i < 0; r++) for (let k = 0; k < 40 && i < 0; k++) { const x = Math.floor(A.lx + Math.cos(k) * r), y = Math.floor(A.ly + Math.sin(k) * r), j = E('idx')(x, y); if (E('owner')[j] && !E('building')[j] && E('depositOf')[j] < 0) i = j; }
  E('placeBuilding')(i, 'pad'); window.PAD = E('buildingAt')(i); PAD.rocket = { fuel: E('CFG').rocket.tank }; for (const r in A.res) A.res[r] = 3000; A.people = 500; E('placeBuilding')(i + 2, 'computer');
  const k = E('starKeyOf')(L); o.go = E('starSettle')(k.st, k.b, k.m); o.ship = g.colonyShips.length && [g.colonyShips[0].star.length, Math.round(g.colonyShips[0].T)]; const T = g.colonyShips[0].T; const t0 = performance.now(); g.time += T; E('stepColonyShips')(T + 1); o.ms = Math.round(performance.now() - t0); window.LW = 3; o.world = E('WORLDS')[3].name; o.settled = E('starSettled')(3); o.said = says.slice(-1)[0]; o.toast = toasts.slice(-2);
  return o;
});
console.log(JSON.stringify(a));
ok('a world says what it needs', /Needs Heat-Proof Shells/.test(a.need) && /Nobody on Earth/.test(a.giant) && /starship/.test(a.drive)); ok('routes hop from star to star', a.route && (!a.steps3000 || a.steps3000.path.length >= a.route.path.length), [a.far, a.route.path.length, a.steps3000 && a.steps3000.path.length]); ok('a starship goes, lands, and a colony stands', a.go && a.settled && /Living world/.test(a.said), [a.ship, a.ms]);
await p.evaluate(() => { E('viewWorld')(3); const C = gg.countries.find(c => c.alive); Object.assign(E('cam'), { anim: null, x: C.lx, y: C.ly, zoom: 11 }); }); await p.waitForTimeout(900); await p.screenshot({ path: '/tmp/st_living.png' });
// a map of every kind
const kinds = ['ice', 'lava', 'scorch', 'poison', 'carbon', 'heavy', 'volcanic', 'ocean', 'deep', 'twilight', 'titan', 'barren', 'tundra', 'desert', 'co2', 'radiation', 'seas', 'colddes'], made = [];
for (const k of kinds) {
  const r = await p.evaluate(k => { const b = BY(k); if (!b) return null; const d = E('starKeyOf')(b), P = E('starJoin')(d); E('far')().W.push(d); const t0 = performance.now(); E('genWorld')(P.id); const ms = performance.now() - t0, s = E('starSite')(P.id); return E('onWorld')(P.id, () => { const land = gg.landTiles, D = E('deposits'), n = {}; for (const q of D) n[q.type] = (n[q.type] || 0) + 1; const lock = s >= 0 ? E('starLock')(s) : 'none'; if (s >= 0) E('arrive')({ tx: s % E('W') + 0.5, ty: (s / E('W') | 0) + 0.5, n: 60, kit: { iron: 200, stone: 200, wood: 200, wheat: 200 } }, true); const C = gg.countries.find(c => c.alive); return { id: P.id, w: Math.round(P.shrink * 2 * E('DISK_R0')), land, s, lock, ms: Math.round(ms), tiles: C && C.tiles, k: P.h.k, n }; }); }, k);
  if (!r) { console.log('none in this galaxy:', k); continue; } made.push([k, r]);
  await p.evaluate(id => { E('viewWorld')(id); const C = gg.countries.find(c => c.alive); Object.assign(E('cam'), { anim: null, x: C ? C.lx : E('DISK').cx, y: C ? C.ly : E('DISK').cy, zoom: 9 }); }, r.id); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/st_${k}.png`, clip: { x: 0, y: 130, width: 390, height: 440 } });
}
for (const [k, r] of made) console.log(k, JSON.stringify(r));
ok('every kind has a map at least 300 across, land, and a place to land', made.every(([, r]) => r.w >= 299 && r.land > 20000 && r.s >= 0 && !r.lock && r.tiles > 5));
await p.evaluate(() => { const w = E('WORLDS').find(P => P.h && P.h.locked); if (w) { E('viewWorld')(w.id); Object.assign(E('cam'), { anim: null, x: E('DISK').cx, y: E('DISK').cy, zoom: 340 / (2 * E('DISK').R) }); } }); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/st_whole.png', clip: { x: 0, y: 130, width: 390, height: 440 } });
const b = await p.evaluate(() => {
  const o = {}, g = gg, w = E('WORLDS').find(P => P.h && P.h.locked), W = E('W');
  if (w) E('onWorld')(w.id, () => { const y = Math.floor(E('DISK').cy), at = u => E('idx')(Math.floor(E('DISK').cx + u * E('DISK').R), y); const R = g.research.done; R.delete('heatshell'); R.delete('subglacial'); o.lock = [-0.6, 0, 0.6].map(u => E('starLock')(at(u))); R.add('heatshell'); R.add('subglacial'); o.dear = [-0.95, -0.4, 0, 0.4, 0.95].map(u => +E('starDear')(at(u)).toFixed(2)); });
  const hot = E('WORLDS').find(P => P.h && P.h.sort === 'lava') || E('WORLDS').find(P => P.h && P.h.sort === 'scorch'); E('onWorld')(hot.id, () => { const C = g.countries.find(c => c.alive); o.cost = [E('totalCost')('settlement', null, C ? 5 : 5), E('CFG').buildings.settlement.cost, hot.h.k]; o.farm = E('starWhy')(5, 'farm'); });
  o.water = E('starWater')(); o.fuel = [E('dockFuel')(0), ...['heavy', 'barren'].map(s => { const P = E('WORLDS').find(q => q.h && q.h.sort === s); return P ? E('dockFuel')(P.id) : null; })];
  return o;
});
console.log(JSON.stringify(b));
ok('the strip is free, heat and cold need their technologies, and get dearer', !b.lock || (b.lock.join() === 'heatshell,,subglacial' && b.dear[0] > 0.9 && b.dear[2] === 0 && b.dear[4] > 0.36), [b.lock, b.dear]); ok('building costs more by the land\'s own price', b.cost[0].wood === Math.ceil(b.cost[1].wood * (1 + b.cost[2])), b.cost); ok('no fields on burning worlds', /grow-light/.test(b.farm)); ok('ice gives water to all; heavy worlds cost twice the fuel, barren half', b.water && b.fuel[1] === 2 && b.fuel[2] === 0.5, b.fuel);
// sleeping: against the same planet awake
const c = await p.evaluate(() => {
  const o = {}, g = gg; E('viewWorld')(0); const w = E('WORLDS').find(P => P.h && P.h.sort === 'tundra' || P.h && P.h.sort === 'desert').id; E('onWorld')(w, () => { const C = g.countries.find(c => c.alive); C.res.wheat = 5000; E('placeBuilding')(E('nearestFrontierOwned') ? [...Array(E('N')).keys()].find(i => E('owner')[i] && !E('building')[i] && E('depositOf')[i] < 0) : 0, 'solar'); });
  const run = s => { for (let k = 0; k < s * 10; k++) { g.time += 0.1; E('useWorld')(w); E('tick')(0.1, false); E('useWorld')(0); } }; run(120);
  const snap = JSON.stringify(E('starSaveOf')(w)), t0 = g.time; run(300); const A1 = E('sleepC')(E('worldData')[w])[0]; 
  g.time = t0; E('starLoadOf')(w, JSON.parse(snap)); o.kb = Math.round(snap.length / 1024); o.gone = !E('worldData')[w]; o.pop = E('sleepSum')(c => c.people) > 0; g.time += 300; const t1 = performance.now(); E('viewWorld')(w); o.wake = Math.round(performance.now() - t1); const C = g.countries.find(c => c.alive); o.a = [A1.people, A1.res.wheat, A1.res.stone, A1.res.gold].map(Math.round); o.b = [C.people, C.res.wheat, C.res.stone, C.res.gold].map(Math.round); o.tiles = C.tiles; E('viewWorld')(0); return o;
});
console.log(JSON.stringify(c)); ok('a planet that slept five minutes wakes much as if it had been awake', c.gone && c.pop && Math.abs(c.a[0] - c.b[0]) < c.a[0] * 0.15 + 5 && Math.abs(c.a[1] - c.b[1]) < c.a[1] * 0.1 + 20, [c.a, c.b, c.wake + ' ms', c.kb + ' KB']);
const d = await p.evaluate(() => { const o = {}, g = gg; for (let k = 0; k < 400; k++) { g.time += 1; E('starStep')(1); } o.awake = E('WORLDS').filter(P => P.star && E('worldData')[P.id]).length; const G = window.__game, t0 = performance.now(); for (let k = 0; k < 1500; k++) G.tick(0.1); o.ms = (performance.now() - t0) / 1500; const f = E('far')(); const P = E('WORLDS').find(q => q.h && q.h.flare); if (P) { E('viewWorld')(P.id); E('viewW = ' + P.id); f.fl = f.fl || {}; f.fl[P.id] = { next: g.time, end: 0 }; E('starFlares')(1); o.flare = [f.fl[P.id].end - g.time, E('starWork')({ pw: {} })]; } E('viewWorld')(0); for (const n of g.nations) { n.R.add('casimir'); n.R.add('domes'); } for (let k = 0; k < 70; k++) E('starNations')(1); o.claims = Object.keys(f.claims).length; return o; });
console.log(JSON.stringify(d)); ok('only two star worlds stay awake, and the game runs on', d.awake <= 2 && d.ms < 40, d); ok('a flare with shelters: 20 seconds without work', !d.flare || (Math.round(d.flare[0]) === 20 && d.flare[1] === 0), d.flare); ok('nations with the drive settle stars of their own', d.claims > 0, d.claims);
// the whole save, and back
const e = await p.evaluate(async () => { const g = gg, n = E('WORLDS').length, name = E('WORLDS')[3].name; E('useWorld')(0); const sv = E('worldSave')(); sv.worlds = E('WORLDS').map(P => P.star ? E('starSaveOf')(P.id) : null); const txt = JSON.stringify(sv); window.SAVE = txt; const s2 = JSON.parse(txt); E('loadGame')(s2); return [n, E('WORLDS').length, name, E('WORLDS')[3].name, E('starSettled')(3), Math.round(txt.length / 1024)]; }); ok('saved and loaded: the same worlds in the same order, still settled', e[0] === e[1] && e[2] === e[3] && e[4], e);
// the galaxy card
await p.evaluate(() => { E('scopeLevel = () => 5'); E('viewWorld')(0); const b = BY('living'); E('GAL').showBody(b); E('GAL').flyTo(b, E('GAL').fitBody(b), 10); }); await p.waitForTimeout(900); await p.screenshot({ path: '/tmp/st_card.png' }); const card = await p.evaluate(() => document.getElementById('galcard').innerText.slice(0, 400)); ok('its card says what it is for a settler', /Living world/.test(card) && /Go there/.test(card), card.slice(0, 160));
await p.evaluate(() => { const s = E('GAL').stars[0]; E('GAL').close(); E('GAL').stop(); const [x, y] = E('GAL').solXY(); Object.assign(E('cam'), { x, y, zoom: 390 / (14000 * 63241 * E('SUN').dist) }); gg.colonyShips.push({ w: 4, star: E('starRoute')(BY('titan').star).path, t: 40, T: 100, n: 1, kit: {} }); }); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/st_gal.png' });
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
