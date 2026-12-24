// 2.0: warships and submarines (js/62-navy.js): building, sailing, tapping, closing a port, fights and who beats whom, cannon,
// escorts, sinking boats, submarines unseen and heard, closed straits, the nations' fleets and warnings, Peaceful, save and load.
//   node tests/r2navy.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const open = async mode => {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' ')); });
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&mode=' + mode); await p.waitForFunction(() => !document.getElementById('loading'));
  await p.evaluate(() => {
    const E = window.E = s => (0, eval)(s), G = window.__game; try { E('tutEnd()'); } catch (e) {}
    E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];notify=(t,b)=>{says.push(t)};toast=t=>{toasts.push(t)}'); G.stopSaving(); window.g = E('game'); window.A = G.activeCountry();
    // a coast tile on the big sea nearest a spot, on free land; claims it for a side and puts a port there
    window.coast = (x, y, skip = []) => { const W = E('W'), H = E('H'); let b = -1, bd = 1e9; for (let i = 0; i < W * H; i++) { if (!E('isLand')(i) || E('building')[i] || E('depositOf')[i] >= 0 || !E('isCoastal')(i)) continue; const d = Math.hypot(i % W - x, (i / W | 0) - y); if (d < bd && !skip.some(s => Math.hypot(s % W - i % W, (s / W | 0) - (i / W | 0)) < 25) && E('navBig')(E('navNearSea')(i % W, i / W | 0, 2))) { bd = d; b = i; } } return b; };
    window.port = (i, side) => { if (side) { const n = g.nations[side - 1]; if (E('aiOf')[i] !== side) E('aiClaim')(n, i); } else if (!E('owner')[i]) E('claim')(i, A.id, true); E('placeBuilding')(i, 'port'); if (!side) E('afterBuilt')(i, 'port'); return E('buildingAt')(i); };
    window.fleet = (s, t, o) => { const W = E('W'), F = { id: g.fleetSeq = (g.fleetSeq || 0) + 1, s, w: 0, x: t % W + 0.5, y: (t / W | 0) + 0.5, war: 0, sub: 0, car: 0, a: 0, home: -1, ...o }; E('navFleets')().push(F); return F; };
    window.run = (s, f = () => {}) => { for (let k = 0; k < s * 10; k++) { E('navyStep')(0.1); g.time += 0.1; f(); } };
    window.off = (t, d) => { const W = E('W'), a = E('navNearSea')(t % W, t / W | 0, 3), S = new Set([a]), q = [a]; let best = a, e = 1e9; for (let h = 0; h < q.length && h < 60000; h++) { const i = q[h], m = Math.abs(Math.hypot(i % W - t % W, (i / W | 0) - (t / W | 0)) - d); if (m < e) { e = m; best = i; } if (e < 0.4) break; for (const j of [i - 1, i + 1, i - W, i + W]) if (!S.has(j) && E('navSea')(j)) { S.add(j); q.push(j); } } return best; };
  });
  return p;
};
const p = await open('normal');
const a = await p.evaluate(() => {
  const o = {}, W = E('W'), n = window.n = g.nations.find(q => q.alive && !q.dumb && q.tiles > 20), s = window.s = n.id + 1; E('navNations_ = navNations'); E('navNations = () => {}');
  const mine = window.mine = coast(A.lx, A.ly), P = window.P = port(mine, 0), other = window.other = coast(n.lx, n.ly, [mine]), Q = window.Q = port(other, s);
  for (const r in A.res) A.res[r] = 5000;
  o.no = E('navBuild')(mine, 'war'); g.research.done.add('navalwar'); o.yes = E('navBuild')(mine, 'war'); o.cost = [5000 - A.res.iron, 5000 - A.res.wood]; E('navBuild')(mine, 'war'); o.subNo = E('navBuild')(mine, 'sub');
  run(19); o.early = E('navFleets')().length; run(22); const F = window.F = E('navFleets')()[0]; o.fleet = [E('navFleets')().length, F && F.war]; o.told = says.filter(t => /first ship/.test(t)).length;
  const dock = E('navDock')(Q), t0 = performance.now(); o.go = E('navGo')(F.id, other); o.ms = performance.now() - t0; o.len = F.path && F.path.length;
  o.dry = true; let k = 0; while (F.path && k++ < 4000) { run(0.1); if (!E('navSea')(E('idx')(Math.floor(F.x), Math.floor(F.y)))) o.dry = false; } o.there = Math.hypot(F.x - other % W, F.y - (other / W | 0)); o.took = k / 10;
  o.peace = !!E('navShutTile')(other, s); n.hostile = true; o.shut = !!E('navShutTile')(other, s); o.say = toasts.slice(-1)[0];
  return o;
});
console.log(JSON.stringify(a));
ok('nothing before the technology; then 60 iron and 20 wood', a.no === false && a.yes === true && a.cost.join() === '60,20' && a.subNo === false, a.cost); ok('two ships, one fleet, told once', a.early === 0 && a.fleet[0] === 1 && a.fleet[1] === 2 && a.told === 1, a.fleet);
ok('it sails there, always on water', a.go && a.dry && a.there < 5, [a.there, a.took]); ok('the way is found quickly', a.ms < 200, a.ms); ok('closed only at war', !a.peace && a.shut);
await p.evaluate(() => { E('cam').x = F.x; E('cam').y = F.y; E('cam').zoom = 18; g.paused = true; }); await p.waitForTimeout(700); await p.screenshot({ path: '/tmp/nav_block.png' });
const b = await p.evaluate(() => {
  const o = {}, NF = E('navFleets'), duel = (x, y, sec = 400) => { g.fleets = []; const t = off(other, 14), u = E('navNearSea')(t % E('W') + 1, t / E('W') | 0); const X = fleet(0, t, x), Y = fleet(s, u, y); let k = 0; while (k++ < sec && !X.done && !Y.done) run(1); return [+(X.war + X.sub + X.car).toFixed(2), +(Y.war + Y.sub + Y.car).toFixed(2), k]; };
  n.navShut = null; const lost0 = n.lost || 0; E('navNations_')(5.1); o.weary = [n.navShut, (n.lost || 0) > lost0];
  n.R.add('navalwar'); o.same = duel({ war: 4 }, { war: 4 }); o.more = duel({ war: 6 }, { war: 4 }); o.sub = duel({ war: 3 }, { sub: 3 }); o.carrier = duel({ war: 0, car: 2 }, { sub: 3 }); 
  // cannon on the coast
  g.fleets = []; const X = fleet(0, E('navDock')(Q), { war: 1 }); let c = -1; for (let k = 0; k < 60 && c < 0; k++) { const j = E('aiSpot')(n, other % E('W'), other / E('W') | 0, 3); if (j >= 0 && Math.hypot(j % E('W') + 0.5 - X.x, (j / E('W') | 0) + 0.5 - X.y) < 5) c = j; } const c2 = c >= 0 ? c : other; if (c >= 0) { E('placeBuilding')(c, 'mortar'); E('bldVer++'); run(20); o.gun = [c, X.war]; }
  return o;
});
console.log(JSON.stringify(b));
ok('a nation whose ports are all closed tires of the war', b.weary[0] === true && b.weary[1]); ok('equal fleets: both nearly gone', b.same[0] < 0.6 && b.same[1] < 0.6, b.same); ok('the bigger fleet wins and keeps ships', b.more[0] > 2 && b.more[1] < 0.03, b.more); ok('warships beat submarines', b.sub[0] > 1.2 && b.sub[1] === 0, b.sub); ok('submarines beat carriers', b.carrier[0] === 0 && b.carrier[1] > 1, b.carrier); ok('cannon on the coast hurt ships', !b.gun || b.gun[1] < 0.8, b.gun);
const c = await p.evaluate(() => {
  const o = {}, W = E('W'); g.fleets = []; g.research.done.add('batteries'); g.research.done.add('submarines'); n.R.add('submarines');
  const U = fleet(s, off(mine, 12), { sub: 2 }); o.unseen = E('navSeen')(U); const V = fleet(0, E('navNearSea')(U.x + 5, U.y), { war: 1 }); o.heard = E('navSeen')(U); V.done = true; g.fleets = [U]; U.shown = g.time + 5; o.shown = E('navSeen')(U); U.shown = 0;
  // a boat passing: sunk, then 30 seconds of quiet; guarded: mostly not
  const tile = E('idx')(Math.floor(U.x), Math.floor(U.y)); const boats = () => ({ kind: 'sea', a: mine, b: mine, path: [tile, tile, tile], ships: [1, 2, 3].map(() => ({ kind: 'boat', tier: 0, t: 1, dir: 1 })) });
  const keep = g.links; g.links = [boats()]; run(3); o.sunk1 = 3 - g.links[0].ships.length; run(20); o.sunk2 = 3 - g.links[0].ships.length; run(12); o.sunk3 = 3 - g.links[0].ships.length; o.gave = U.shown > g.time - 40;
  // cargo between nations and you
  U.next = 0; g.links = [boats()]; g.links[0].ships = []; g.shipments = [{ legs: [{ kind: 'sea', spr: 'boat', pts: [[U.x, U.y], [U.x + 1, U.y]], cum: [0, 1], len: 1, speed: 0 }], li: 0, d: 0, res: { gold: 5 }, w: 0, fs: 'P', to: { side: n.id } }]; run(1); o.cargo = g.shipments[0].done === true; g.shipments = []; g.links = keep;
  // troops on the water, alone and with an escort
  const army = g.armies; g.fleets = [fleet(s, tile, { war: 2 })]; g.armies = [{ n: 100, x: U.x, y: U.y, purpose: 'attack' }]; run(1); o.troops = g.armies[0].n; g.fleets = [fleet(s, tile, { war: 2 }), fleet(0, tile, { war: 2 })]; g.fleets = g.fleets.slice(-2); g.armies = [{ n: 100, x: U.x, y: U.y, purpose: 'attack' }]; run(1); o.guarded = g.armies[0].n; g.armies = army;
  // a strait shut to submarines: a wall of water tiles only passable through the sonar
  g.fleets = []; const S = fleet(0, off(mine, 14), { sub: 1 }), far = off(mine, 30); o.free = E('navSail')(S, far); const mid = S.path[S.path.length >> 1]; const G1 = fleet(s, E('idx')(Math.floor(mid[0]), Math.floor(mid[1])), { war: 2 }); S.path = null; const r = E('navSail')(S, E('idx')(Math.floor(mid[0]), Math.floor(mid[1]))); o.shut = r;
  // a port of yours closed: boats don't leave, goods wait on the quay
  g.fleets = []; o.open = E('navLinkHeld')({ kind: 'sea', a: mine, b: mine }); fleet(s, E('navOff')(E('navDock')(P)), { war: 3 }); o.held = E('navLinkHeld')({ kind: 'sea', a: mine, b: mine }); const D = E('navDock')(P); o.quay = E('navHolds')({ kind: 'sea', pts: [[D % W, D / W | 0], [D % W + 40, D / W | 0]] }, 0); fleet(0, D, { war: 4 }); o.freed = E('navLinkHeld')({ kind: 'sea', a: mine, b: mine });
  return o;
});
console.log(JSON.stringify(c));
ok('submarines: unseen, heard by a warship near, shown after firing', !c.unseen && c.heard && c.shown); ok('one boat, then half a minute of quiet, then another', c.sunk1 === 1 && c.sunk2 === 1 && c.sunk3 === 2, [c.sunk1, c.sunk2, c.sunk3]); ok('cargo at sea is sunk', c.cargo); ok('troops at sea: lost alone, safe with an escort', c.troops < 80 && c.guarded === 100, [c.troops, c.guarded]);
ok('two warships close a strait to submarines', c.free === true && c.shut === 'shut', c.shut); ok('a closed port holds boats and goods; a stronger fleet of yours opens it', !c.open && c.held && c.quay && !c.freed);
// tapping: the fleet, then the sea
const d = await p.evaluate(() => { g.fleets = []; n.hostile = false; window.FLT = fleet(0, off(mine, 4), { war: 3 }); E('cam').anim = null; E('cam').x = FLT.x; E('cam').y = FLT.y; E('cam').zoom = 20; return true; }); await p.waitForTimeout(500);
await p.touchscreen.tap(195, 422); await p.waitForTimeout(300); const sel = await p.evaluate(() => [E('navSel') === FLT.id, document.getElementById('navy-hint')?.innerText]); await p.screenshot({ path: '/tmp/nav_sel.png' });
const goal = await p.evaluate(() => { const t = off(E('idx')(Math.floor(FLT.x), Math.floor(FLT.y)), 6), W = E('W'); const [x, y] = E('toScreen')(t % W + 0.5, (t / W | 0) + 0.5); return [x, y, t, FLT.x, FLT.y]; }); console.log('goal', goal); await p.touchscreen.tap(goal[0], goal[1]); await p.waitForTimeout(300); const went = await p.evaluate(() => [!!FLT.path, E('navSel')]); ok('tap the fleet, tap the sea: it goes', sel[0] && /send them there/.test(sel[1]) && went[0] && went[1] === null, [sel, went]);
await p.evaluate(() => { run(1); }); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/nav_go.png' });
await p.evaluate(() => E('showBuildingCard')(P)); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/nav_card.png' }); await p.evaluate(() => E('showBuildingCard')(null));
// all the ships
await p.evaluate(() => { g.fleets = []; const t = E('navNearSea')(FLT.x, FLT.y); let k = 0; for (const [tech, war, sub, car] of [[null, 1, 0, 0], ['petroleum', 1, 0, 0], ['electronics', 1, 0, 0], ['spaceflight', 5, 0, 0], [null, 0, 2, 0], [null, 2, 0, 1]]) { } window.T0 = t; });
for (const [k, tech] of [[0, null], [1, 'petroleum'], [2, 'electronics'], [3, 'spaceflight']]) { await p.evaluate(([k, tech]) => { if (tech) g.research.done.add(tech); g.fleets = []; fleet(0, T0, k < 3 ? { war: 4 } : { war: 4, car: 1 }); const F2 = fleet(0, E('navNearSea')(T0 % E('W'), (T0 / E('W') | 0) - 5), { sub: 2, a: 0.6 }); E('cam').x = FLT.x; E('cam').y = FLT.y; E('cam').zoom = 30; }, [k, tech]); await p.waitForTimeout(350); await p.screenshot({ path: `/tmp/nav_t${k}.png`, clip: { x: 0, y: 200, width: 390, height: 420 } }); }
// save and load
const s2 = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(E('navSave')())); E('navLoad')(d); return [g.fleets.length, g.fleets[0].war, g.fleets[0].car]; }); ok('fleets are saved', s2[0] === 2 && s2[1] === 4 && s2[2] === 1, s2);
// the nations: ports, ships, a warning, a blockade, home again
const e = await p.evaluate(() => { const o = {}; E('navNations = navNations_'); g.fleets = []; says.length = 0; for (const m of g.nations) { m.R.add('sailing'); m.R.add('navalwar'); m.iron = 5000; } n.hostile = true; let first = null, closed = 0; for (let k = 0; k < 12000; k++) { E('navyStep')(0.1); g.time += 0.1; n.iron = 5000; if (k % 10 === 0) { if (says.some(t => /put to sea/.test(t)) && first == null) first = k / 10; if (E('navShutTile')(mine, 0)) closed++; } } o.first = first; o.closed = closed; o.ports = g.buildings.filter(b => b.type === 'port' && E('aiOf')[b.i]).length; o.fleets = g.fleets.map(F => [F.s, F.war, F.sub]); o.most = Math.max(0, ...g.nations.map(m => g.fleets.filter(F => F.s === m.id + 1).reduce((a, F) => a + E('navShips')(F), 0))); return o; });
console.log(JSON.stringify(e)); ok('nations build ports and fleets, at most 8 ships', e.fleets.length > 0 && e.most <= 8, e.most); ok('at war one comes to close your port, with a warning, and leaves again', e.first != null && e.closed > 60 && e.closed < 900, [e.first, e.closed]);
const long = await p.evaluate(() => { const G = window.__game; const t = performance.now(); for (let k = 0; k < 6000; k++) G.tick(0.1); return [(performance.now() - t) / 6000, g.fleets.length]; }); ok('ten minutes of the whole game run on', long[0] < 20, long);
console.log('peaceful'); await p.context().close();
const q = await open('peaceful'); const f = await q.evaluate(() => { const n = g.nations.find(m => m.alive && !m.dumb); port(coast(A.lx, A.ly), 0); for (const m of g.nations) { m.R.add('sailing'); m.R.add('navalwar'); } E('warByYou = true'); n.hostile = true; for (let k = 0; k < 12000; k++) { E('navyStep')(0.1); g.time += 0.1; for (const m of g.nations) m.iron = 5000; } return [says.filter(t => /put to sea/.test(t)).length, g.fleets.length]; }); ok('Peaceful: they keep to their own waters, even in a war you started', f[0] === 0, f);
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
