// 2.0: fighters and carriers (js/63-sky.js): planes at airports and their price, the circle, troops and bombers under it, two
// skies meeting, air defense, carriers at sea against warships, Strike and its limits, the nations, save.   node tests/r2sky.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' ')); });
await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&mode=normal'); await p.waitForFunction(() => !document.getElementById('loading'));
const a = await p.evaluate(() => {
  const E = window.E = s => (0, eval)(s), G = window.__game, o = {}; try { E('tutEnd()'); } catch (e) {}
  E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];notify=(t,b)=>{says.push(t)};toast=t=>{toasts.push(t)}'); G.stopSaving(); const g = window.g = E('game'), A = window.A = G.activeCountry(), W = window.WW = E('W');
  E('navNations = () => {}'); window.run = s => { for (let k = 0; k < s * 10; k++) { E('skyStep')(0.1); E('navyStep')(0.1); g.time += 0.1; } };
  let i = -1; for (let r = 2; r < 9 && i < 0; r++) for (let k = 0; k < 40 && i < 0; k++) { const x = Math.floor(A.lx + Math.cos(k) * r), y = Math.floor(A.ly + Math.sin(k) * r), j = E('idx')(x, y); if (E('owner')[j] && !E('building')[j] && E('depositOf')[j] < 0) i = j; }
  E('placeBuilding')(i, 'airport'); E('afterBuilt')(i, 'airport'); const B = window.B0 = E('buildingAt')(i); for (const r in A.res) A.res[r] = 500;
  run(50); o.none = B.pl || 0; for (const t of ['flight', 'electronics', 'navalwar', 'carriers']) g.research.done.add(t); run(200); o.four = B.pl; o.cost = [500 - A.res.iron, 500 - A.res.oil];
  const n = window.n = g.nations.find(q => q.alive && !q.dumb && q.tiles > 20), s = window.s = n.id + 1; n.hostile = true; const x = i % W + 0.5, y = (i / W | 0) + 0.5; window.APT = [x, y];
  o.under = [E('skyTroops')(x + 15, y, 0), E('skyTroops')(x + 25, y, 0), E('skyOver')(x, y, 0)];
  // the enemy's town: its fighters, a bomber's danger
  n.R.add('flight'); n.R.add('carriers'); n.iron = 9999; const T = E('skyBases')(s)[0]; window.TOWN = T; const d0 = E('skyDanger')(T.x + 9, T.y); run(200); o.theirs = T.o.pl; o.danger = [d0, E('skyDanger')(T.x + 9, T.y)];
  o.far = Math.hypot(T.x - x, T.y - y);
  return o;
});
console.log(JSON.stringify(a));
ok('no fighters before Carriers', !a.none); ok('four per airport, 20 iron and 10 oil each', a.four === 4 && a.cost[0] === 80 && a.cost[1] === 40, a.cost); ok('a circle of 20 tiles: troops 10% better', a.under.join() === '1.1,1,true', a.under); ok('the nations have theirs, and your bombers feel it', a.theirs === 4 && a.danger[1] > a.danger[0] + 0.4, a.danger);
const b = await p.evaluate(() => {
  const o = {}, sea = (x, y) => E('navNearSea')(x, y, 60), put = (s, i, c) => { const F = { id: g.fleetSeq = (g.fleetSeq || 0) + 1, s, w: 0, x: i % WW + 0.5, y: (i / WW | 0) + 0.5, war: 0, sub: 0, car: 0, a: 0, home: -1, ...c }; E('navFleets')().push(F); return F; }; window.put = put;
  // a quiet piece of sea far from both
  let q = -1; for (let k = 0; k < 60000 && q < 0; k++) { const i = Math.floor(Math.random() * WW * E('H')), x = i % WW, y = i / WW | 0; if (E('navBig')(i) && E('biome')[i] === E('OCEAN') && Math.hypot(x - APT[0], y - APT[1]) > 60 && Math.hypot(x - TOWN.x, y - TOWN.y) > 60 && [[10, 0], [-10, 0], [0, 10], [0, -10], [12, 0]].every(([u, v]) => E('inb')(x + u, y + v) && E('navSea')(E('idx')(x + u, y + v)))) q = i; } window.QSEA = q; const R = (dx, dy = 0) => q + dx + dy * WW;
  g.research.done.add('spaceflight'); 
  // planes against ships: from 12 tiles, out of their guns' reach
  const F = put(0, q, { car: 1, pl: 4 }), S = put(s, R(12), { war: 2 }); run(20); o.air = [F.car, S.war]; g.fleets = [];
  // two carriers: the planes fight; equal ends quickly, more win
  const C1 = put(0, q, { car: 2, pl: 8 }), C2 = put(s, R(10), { car: 1, pl: 4 }); let k = 0; while (k++ < 60 && C2.pl >= 1) run(1); o.dog = [C1.pl, C2.pl, k]; run(120); o.held = C2.pl; g.fleets = [];
  return o;
});
console.log(JSON.stringify(b));
ok('a carrier hurts warships it can reach and they cannot', b.air[0] === 1 && b.air[1] < 1.6, b.air); ok('two skies: over in seconds, the bigger wins, and the loser builds none under it', b.dog[0] >= 5 && b.dog[1] < 1 && b.dog[2] < 30 && b.held < 1, b);
// Strike, tapped
await p.evaluate(() => { window.CA = put(0, E('navNearSea')(QSEA % WW, QSEA / WW | 0), { car: 1, war: 3, pl: 4 }); window.EN = put(s, QSEA + 7 * WW, { war: 3 }); EN.y = CA.y + 9; EN.x = CA.x; E('NAVY').hitWas = E('NAVY').hit; E('NAVY').hit = 0; run(1); Object.assign(E('cam'), { anim: null, x: CA.x, y: CA.y, zoom: 17 }); }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/sky_a.png' });
await p.touchscreen.tap(195, 422); await p.waitForTimeout(250); const hint = await p.evaluate(() => document.getElementById('navy-hint')?.innerText); await p.locator('#navy-hint button[data-a=strike]').tap(); await p.waitForTimeout(250); await p.screenshot({ path: '/tmp/sky_b.png' });
const tgt = await p.evaluate(() => E('toScreen')(EN.x, EN.y)); await p.touchscreen.tap(...tgt); await p.waitForTimeout(100); const fly = await p.evaluate(() => { const o = [(g.strikes || []).length, EN.war]; run(0.3); return o; }); await p.waitForTimeout(250); await p.screenshot({ path: '/tmp/sky_c.png' });
const c = await p.evaluate(() => { const o = {}; run(4); o.war = EN.war; o.home = (g.strikes || []).length; o.again = E('skyStrike')(CA.id, EN.x, EN.y); o.say = toasts.slice(-1)[0]; g.time += 130; o.far = E('skyStrike')(CA.id, CA.x + 25, CA.y); n.hostile = false; o.peace = E('navFoe')(0, s); n.hostile = true;
  // a building on their land, and air defenses there
  const T = TOWN; CA.x = T.x + 10; CA.y = T.y; const t = E('aiSpot')(n, T.x, T.y, 5); E('placeBuilding')(t, 'cabin'); o.bld = !!E('buildingAt')(t); E('skyStrike')(CA.id, t % WW + 0.5, (t / WW | 0) + 0.5); run(3); o.gone = !E('buildingAt')(t) || E('buildingAt')(t).dmg > 0 || E('buildingAt')(t).type !== 'cabin';
  const d = JSON.parse(JSON.stringify(E('navSave')())); E('navLoad')(d); const F = g.fleets.find(f => f.car); o.saved = [F.car, F.pl, F.stT != null]; E('NAVY').hit = E('NAVY').hitWas; return o; });
console.log(JSON.stringify(c), hint);
ok('Strike: button, target, planes fly, ships hit', /Strike/.test(hint) && fly[0] === 1 && fly[1] === 3 && c.war < 2.2, [fly, c.war]); ok('ready again after 2 minutes, only inside the circle', c.again === false && /made ready/.test(c.say) && c.far === false); ok('it hits buildings too', c.bld && c.gone); ok('carriers are saved', c.saved[0] === 1 && c.saved[2], c.saved);
await p.evaluate(() => { g.fleets = []; Object.assign(E('cam'), { anim: null, x: APT[0], y: APT[1], zoom: 14 }); B0.pl = 4; run(1); E('showBuildingCard')(B0); }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/sky_d.png' });
const t = await p.evaluate(() => { const G = window.__game; for (const m of g.nations) for (const k of ['sailing', 'navalwar', 'flight', 'carriers', 'submarines']) m.R.add(k); const t0 = performance.now(); for (let k = 0; k < 4000; k++) G.tick(0.1); return (performance.now() - t0) / 4000; }); ok('the whole game runs on, quick enough', t < 25, t);
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
