// 2.0: comets, asteroids, the Space Telescope, docking stations, comet tugs, pulsars (js/64-visitors.js).   node tests/r2sky2.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' ')); });
await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&mode=normal'); await p.waitForFunction(() => !document.getElementById('loading'));
const a = await p.evaluate(() => {
  const E = window.E = s => (0, eval)(s), G = window.__game, o = {}; try { E('tutEnd()'); } catch (e) {}
  E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];window.lastBtns=[];notify=(t,b,c)=>{says.push(t+" | "+b);lastBtns=c||[]};toast=t=>{toasts.push(t)}'); G.stopSaving(); const g = window.gg = E('game'), A = window.AA = G.activeCountry();
  for (const r in A.res) A.res[r] = 5000;
  // how often: 60 hours of sky
  const V = E('vis')(); V.last = 0; let rocks = 0, comets = 0, most = 0; const t0 = g.time; g.time = 60; const add = E('visAdd'); E('visAddWas = visAdd'); E('visAdd = v => { window.seenV = (window.seenV||[]); seenV.push(v.k); return visAddWas(v); }');
  for (let m = 1; m < 3600; m++) { g.time = m * 60 + 1; E('visStep')(0); most = Math.max(most, V.L.filter(v => v.k === 'rock').length); }
  o.rocks = seenV.filter(k => k === 'rock').length / 3600; o.comets = seenV.filter(k => k === 'comet').length / 3600 * 30; o.most = most; V.L = []; g.time = t0; V.last = Math.floor(t0 / 60); E('visAdd = visAddWas'); says.length = 0; E('CL.dis = []');
  // side branches don't raise prices
  const R = new Set(['fire', 'wheel']), c0 = E('techCost')(R); R.add('navalwar'); o.side = E('techCost')(R) === c0; R.add('pulsar'); o.main = E('techCost')(R) > c0; o.sci = [E('winState')().all, E('CFG').techs.length];
  // the telescope's warning, 5 minutes ahead, and the strike without it
  const v = window.v1 = E('visRock')(0); o.arr = v.T; E('visStep')(0); o.quiet = says.filter(s => /on course/.test(s)).length; V.scope = 1; E('visStep')(0); o.told = says.filter(s => /on course/.test(s)).length; g.time += 280; E('visStep')(0); g.time += 21; E('visStep')(0); g.time += 2; const D = E('CL').dis.find(d => d.vis === v.id); o.dis = D && [Math.round(D.at - v.t0), D.x === v.x]; E('disStep')(0.1); o.hit = says.some(s => /meteor struck/.test(s)); return o;
});
console.log(JSON.stringify(a));
ok('about one asteroid in 8 minutes, one comet in 30 or a little more, three rocks at most', Math.abs(a.rocks - 1 / 8) < 0.03 && a.comets > 0.5 && a.comets < 1.3 && a.most <= 3, [a.rocks, a.comets, a.most]); ok('side branches cost the others nothing', a.side && a.main && a.sci[0] < a.sci[1], a.sci);
ok('five minutes on its way; without the telescope no early warning, with it one', a.arr === 300 && a.quiet === 0 && a.told === 1); ok('it strikes where and when it should', a.dis && Math.abs(a.dis[0] - 300) <= 3 && a.dis[1] && a.hit, a.dis);
const b = await p.evaluate(() => {
  const o = {}, E = window.E, g = gg, A = AA, V = E('vis')();
  // a pad, a rocket, the Space Telescope
  let i = -1; for (let r = 2; r < 12 && i < 0; r++) for (let k = 0; k < 40 && i < 0; k++) { const x = Math.floor(A.lx + Math.cos(k) * r), y = Math.floor(A.ly + Math.sin(k) * r), j = E('idx')(x, y); if (E('owner')[j] && !E('building')[j] && E('depositOf')[j] < 0) i = j; }
  E('placeBuilding')(i, 'pad'); const B = window.PAD = E('buildingAt')(i); for (const t of E('CFG').techs) if (!['docking', 'comet', 'pulsar', 'spacescope'].includes(t.id)) g.research.done.add(t.id); V.scope = null;
  o.no = E('visLaunch')(i); g.research.done.add('spacescope'); o.empty = E('visLaunch')(i); B.rocket = { fuel: E('CFG').rocket.tank }; o.up = E('visLaunch')(i); o.paid = [5000 - A.res.iron, B.rocket, V.scope != null]; o.twice = E('visLaunch')(i);
  // a station, made a docking station
  const R = E('DISK').R + 60, st = window.ST = { n: 1, x: E('DISK').cx + R, y: E('DISK').cy, vx: 0, vy: Math.sqrt(1), home: A.id, pad: i, people: 0, level: 1, res: { wood: 0, stone: 0, iron: 0, water: 99 }, runs: 0, a: 0 }; g.orbitals.push(st);
  o.dockNo = E('dockBuild')(1); g.research.done.add('docking'); o.dock = E('dockBuild')(1); o.fuel = [E('dockFuel')(0), E('dockFuel')(1), E('dockMW')(A)];
  const sh = { w: 0, plan: [{ w: 1, leg: 'trip' }], pad: i, mk: 0 }; E('startLeg')(sh, [0, 0]); const T0 = sh.T; g.research.done.add('pulsar'); E('startLeg')(sh, [0, 0]); o.pulsar = T0 / sh.T;
  // tugs
  o.tugNo = E('tugBuild')(1); g.research.done.add('comet'); o.tug = E('tugBuild')(1); V.L = []; const v = E('visAdd')({ k: 'rock', s: 1, T: 300, a: 1, b: 2.5, r: 'cobalt', spin: 0.3 }); const u0 = A.res.uranium, co = A.res.cobalt = 0; A.store && (A.store.cobalt = 1e6); o.send = E('tugSend')(v.id); o.busy = E('tugSend')(v.id); o.ur = u0 - A.res.uranium;
  for (let k = 0; k < 186; k++) { g.time += 1; E('visStep')(1); } o.home = [V.out.length, V.park.length, V.L.length]; for (let k = 0; k < 605; k++) { g.time += 1; E('visStep')(1); } o.metal = [Math.round(A.res.cobalt), V.park.length];
  // a rock pushed aside by a rocket
  V.L = []; says.length = 0; const w = E('visRock')(0); E('visStep')(0); const S = { id: 77, w: 0, c: A.id, pad: i, state: 'docked', fuel: E('CFG').shuttle.tank, cargo: {}, mk: 0, plan: [] }; g.shuttles.push(S); o.push = lastBtns[1] && lastBtns[1].label; lastBtns[1].act(); o.pushed = [w.w, S.fuel < E('CFG').shuttle.tank]; g.shuttles = []; E('CL').dis = []; for (let k = 0; k < 370; k++) { g.time += 1; E('visStep')(1); } o.gone = [V.L.includes(w), E('CL').dis.length]; return o;
});
console.log(JSON.stringify(b));
ok('one launch puts the Space Telescope up, once', !b.no && !b.empty && b.up && b.paid[0] === 60 && b.paid[1] === null && b.paid[2] && !b.twice); ok('docking: a quarter of the fuel from that world only, 10 MW', !b.dockNo && b.dock && b.fuel.join() === '0.25,1,10', b.fuel); ok('pulsars: a quarter faster', Math.abs(b.pulsar - 1.25) < 0.001);
ok('a tug brings the rock home and it is mined out', !b.tugNo && b.tug && b.send && !b.busy && b.ur === 20 && b.home[1] === 1 && Math.abs(b.metal[0] - 3500) < 5 && b.metal[1] === 0, [b.home, b.metal]); ok('pushed aside: it misses', b.push === 'Push it aside' && b.pushed[0] === null && b.pushed[1] && !b.gone[0] && b.gone[1] === 0);
// the map, and catching a comet by hand
await p.evaluate(() => { const E = window.E, V = E('vis')(); E('scopeLevel = () => 3'); V.L = []; const c = E('visComet')(false, 0.6); c.t0 -= 170; window.COM = c; E('visAdd')({ k: 'rock', s: 2, T: 300, a: 2, b: 2.4, r: 'iron', spin: 0.8 }).t0 -= 120; E('genWorld')(1); const w = E('visRock')(1); w.t0 -= 60; E('visStep')(0); E('visFocus')(c); });
await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/vis_a.png' });
const at = await p.evaluate(() => { const E = window.E; return E('toScreen')(...E('visAt')(COM)); }); await p.touchscreen.tap(...at); await p.waitForTimeout(300); const card = await p.evaluate(() => document.getElementById('md-text').innerText); await p.screenshot({ path: '/tmp/vis_b.png' }); ok('a tap on the comet: what it is, and Catch it', /comet/i.test(card) && /Catching it costs/.test(card), card);
await p.locator('#md-btns button', { hasText: 'Catch it' }).tap(); await p.waitForTimeout(200); await p.locator('#md-btns button').first().tap(); await p.waitForTimeout(500);
await p.evaluate(() => { const E = window.E; E('cam').x = AA.lx; E('cam').y = AA.ly + 14; E('cam').zoom = 9; E('cam').anim = null; }); await p.waitForTimeout(300); await p.touchscreen.tap(195, 420); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/vis_c.png' }); const t2 = await p.evaluate(() => [...document.querySelectorAll('#md-btns button')].map(x => x.innerText)); console.log(t2);
const yes = t2.findIndex(x => /Yes|Drop it there/.test(x)); if (yes >= 0) await p.locator('#md-btns button').nth(yes).tap(); await p.waitForTimeout(200);
const f = await p.evaluate(() => { const E = window.E, V = E('vis')(), o = { out: V.out.length, dest: V.out[0] && V.out[0].dest }; for (let k = 0; k < 177; k++) { gg.time += 1; E('visStep')(1); } return o; }); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/vis_d.png' });
const h = await p.evaluate(() => { const E = window.E, V = E('vis')(), D = V.out[0].dest, i = E('idx')(Math.floor(D.x), Math.floor(D.y)); for (let k = 0; k < 6; k++) { gg.time += 1; E('visStep')(1); } return [E('biome')[i] === E('OCEAN'), says.filter(s => /has fallen/.test(s)).length, V.out.length]; }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/vis_e.png' }); ok('the comet comes down and leaves a lake', f.out === 1 && h[0] && h[1] === 1 && h[2] === 0, h);
await p.evaluate(() => { const E = window.E; ST.dock = 1; E('vis')().park.push({ r: 'iron', left: 4000, all: 6000, st: 1, spin: 0.2, s: 2 }); window.keepST = setInterval(() => { E('cam').anim = null; E('cam').x = ST.x; E('cam').y = ST.y; E('cam').zoom = 9; }, 10); }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/vis_f.png' }); await p.evaluate(() => { clearInterval(keepST); const E = window.E, V = E('vis')(); const v = E('visComet')(false, 1); E('tugSend')(v.id, { w: 0, x: AA.lx, y: AA.ly + 20 }); for (let k = 0; k < 176; k++) { gg.time += 1; E('visStep')(1); } gg.time += 0.6; E('cam').x = AA.lx; E('cam').y = AA.ly + 14; E('cam').zoom = 9; }); await p.waitForTimeout(250); await p.screenshot({ path: '/tmp/vis_g.png' });
// on the Moon: water and green; great comet: no wars
const m = await p.evaluate(() => { const E = window.E, o = {}; E('onWorld')(1, () => { const W = E('W'); let i = -1; for (let k = 0; k < 9000 && i < 0; k++) { const j = Math.floor(Math.random() * E('N')); if (E('isLand')(j) && E('biome')[j] === E('DESERT')) i = j; } const g0 = E('biome').reduce((a, b) => a + (b === E('GRASS')), 0); E('terraOf')(); E('cometFall')(1, i % W + 0.5, (i / W | 0) + 0.5, false); o.green = E('biome').reduce((a, b) => a + (b === E('GRASS')), 0) - g0; o.start = E('terraOf')().start; o.sea = E('biome')[i] === E('OCEAN'); });
  const n = gg.nations.find(q => q.alive && !q.hostile); E('visComet')(true); E('setWar')('P', n.id, true); o.peace = !n.hostile; E('vis')().peace = 0; E('setWar')('P', n.id, true); o.war = n.hostile; const d = JSON.parse(JSON.stringify(E('visSave')())); E('visLoad')(d); o.saved = E('vis')().L.length > 0 && E('vis')().tugs === 1; return o; });
console.log(JSON.stringify(m)); ok('on the Moon: a lake, and 5% of it greener', m.sea && Math.abs(m.green / m.start - 0.05) < 0.01, m); ok('while the great comet shines no nation starts a war', m.peace && m.war); ok('saved', m.saved);
const t = await p.evaluate(() => { const G = window.__game, t0 = performance.now(); for (let k = 0; k < 3000; k++) G.tick(0.1); return (performance.now() - t0) / 3000; }); ok('the whole game runs on', t < 30, t);
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
