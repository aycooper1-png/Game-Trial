// 2.0: supply lines (js/61-supply.js): near home, far away, cut by an enemy, open again, over water, the nations' waves, how much
// weaker, one notice only; nothing of it before the technology.   node tests/r2supply.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); });
await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&mode=normal'); await p.waitForFunction(() => !document.getElementById('loading'));
const r = await p.evaluate(() => {
  const E = window.E = s => (0, eval)(s), G = window.__game, o = {}; try { E('tutEnd()'); } catch (e) {}
  E('game.paused=true;game.obj=null;game.recruit=false'); E("window.says=[];notify=(t,b)=>{says.push(t)}"); const g = window.g = E('game'); G.stopSaving();
  const A = window.A = G.activeCountry(), W = E('W'), H = E('H'), idx = E('idx'), claim = E('claim'), isLand = E('isLand'), owner = E('owner'), aiOf = E('aiOf');
  // a clean strip of open land to the east of the capital: ours for 12 tiles, then nobody's
  const cx = Math.floor(A.lx), cy = Math.floor(A.ly); let row = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let k = 0; while (k < 70 && E('inb')(cx + dx * k, cy + dy * k) && isLand(idx(cx + dx * k, cy + dy * k)) && E('biome')[idx(cx + dx * k, cy + dy * k)] !== E('ICE')) k++; if (!row || k > row.k) row = { dx, dy, k }; }
  o.row = row; const at = d => [cx + row.dx * d + 0.5, cy + row.dy * d + 0.5];
  let edge = 0; for (let d = 0; d < row.k; d++) if (owner[idx(...at(d).map(Math.floor))]) edge = d;
  const n = g.nations.find(q => q.alive), T = d => { const [x, y] = at(d); return { id: 999, nation: n.id, units: 100, coming: 0, start: 100, lx: x, ly: y, country: A.id, done: false }; };
  const step = E('supplyStep');
  const a = window.testAtk = T(edge + 8); g.attacks = [a]; g.raids = []; step(2.1); o.before = [a.out, a.line]; 
  g.research.done.add('logistics'); step(2.1); o.near = [a.out, a.line && a.line.length];
  const b = T(edge + 14); g.attacks = [b]; step(2.1); o.fourteen = b.out;
  const c = T(Math.min(row.k - 1, edge + 40)); g.attacks = [c]; step(2.1); o.forty = [c.out, edge + 40 < row.k];
  // cut: an enemy wave stands on the line, on a corridor of our own land 1 tile wide
  g.attacks = [a]; const foe = { n: n.id, budget: 40, start: 40, lx: at(edge + 2)[0], ly: at(edge + 2)[1], tx: cx, ty: cy };
  E('supplyLook_ = supplyFoes'); g.raids = [foe]; a.out = 0; a.told = false; step(2.1); o.detour = a.out;   // open ground: the wagons go round
  E("supplyFoes = (side,q)=> side ? [] : (()=>{const L=[];for(let k=-30;k<=30;k++)L.push([" + at(edge + 2)[0] + "+" + (row.dy) + "*k," + at(edge + 2)[1] + "+" + (row.dx) + "*k]);return L})()");
  for (let k = 0; k < 5; k++) step(2.1); o.cut = [a.out, a.cut && Math.hypot(a.cut[0] - at(edge + 2)[0], a.cut[1] - at(edge + 2)[1]), says.filter(s => /cut off/.test(s)).length];
  o.k0 = E('supplyK')(a); a.out = 240; o.k1 = E('supplyK')(a); a.out = 900; o.k2 = E('supplyK')(a); o.shown = says.filter(s => /cut off/.test(s)).length;
  window.pic = [a.lx, a.ly]; a.out = 60;
  const t0 = performance.now(); for (let k = 0; k < 20; k++) E('supplyPath')(a.lx, a.ly, 0, []); o.ms = (performance.now() - t0) / 20;
  return o;
});
console.log(JSON.stringify(r));
ok('nothing before the technology', !r.before[0] && !r.before[1]); ok('8 tiles out: supplied', r.near[0] === 0 && r.near[1] > 5, r.near); ok('14 tiles out: supplied', r.fourteen === 0);
ok('40 tiles out: cut off', !r.forty[1] || r.forty[0] > 0, r.forty); ok('one squad in the open: the wagons go round it', r.detour === 0, r.detour);
ok('a line of enemies cuts it, one notice, at the right place', r.cut[0] > 8 && r.cut[1] < 6 && r.cut[2] === 1, r.cut); ok('at first no weaker, at most a quarter', r.k0 === 1 && r.k1 === 0.875 && r.k2 === 0.75, [r.k0, r.k1, r.k2]); ok('quick', r.ms < 6, r.ms.toFixed(2) + ' ms');
await p.evaluate(() => { E('cam').x = pic[0]; E('cam').y = pic[1]; E('cam').zoom = 14; }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/sup_cut.png' });
const s = await p.evaluate(() => { E('stepAttackWas = stepAttack; stepAttack = () => {}'); E('supplyFoes = supplyLook_'); g.raids = []; g.attacks = [testAtk]; Object.assign(testAtk, { done: false, units: 100, lx: pic[0], ly: pic[1], coming: 0 }); E('supplyStep')(2.1); return testAtk.out; }); ok('open again: supplied at once', s === 0, s); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/sup_ok.png' });
// a nation's wave: far from its own land it is cut off and hits less; beside its own town it is supplied
const w = await p.evaluate(() => { const n = g.nations.find(q => q.alive && q.tiles > 20), side = n.id + 1, b = g.buildings.find(q => q.type === 'settlement' && E('aiOf')[q.i] === side), W = E('W'); const far = { n: n.id, budget: 50, lx: pic[0], ly: pic[1] }, near = { n: n.id, budget: 50, lx: b.i % W + 6.5, ly: Math.floor(b.i / W) + 0.5 }; for (let k = 0; k < 150; k++) { E('supplyLook')(far, side, 2); E('supplyLook')(near, side, 2); } return { far: [far.out, E('supplyK')(far)], near: [near.out, E('supplyK')(near)] }; });
ok('the nations follow the same rule', w.far[0] > 200 && w.far[1] === 0.75 && w.near[0] === 0 && w.near[1] === 1, JSON.stringify(w));
const t = await p.evaluate(() => { const G = window.__game; E('stepAttack = stepAttackWas'); g.attacks = []; g.raids = []; for (let k = 0; k < 3000; k++) G.tick(0.1); return g.time; }); ok('five minutes run on', t > 290);
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
