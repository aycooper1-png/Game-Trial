// 2.0, group 1 (js/60-ground.js): geothermal plants (ice, volcano, nowhere else), drilling and power, grow-light farms, seismographs,
// saves, the three on the tree.   node tests/r2ground.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); });
await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&mode=peaceful'); await p.waitForFunction(() => !document.getElementById('loading'));
const boot = () => p.evaluate(() => {
  const E = window.E = s => (0, eval)(s), G = window.__game; try { E('tutEnd()'); } catch (e) {}
  E('game.paused=true;game.obj=null;game.recruit=false'); E("window.says=[];notify=(t,b,btn)=>{says.push(t+' '+b)}"); window.g = E('game');
  window.run = s => { for (let k = 0; k < s * 10; k++) G.tick(0.1); }; window.A = G.activeCountry();
});
await boot();
const r = await p.evaluate(() => {
  const G = window.__game, o = {};
  for (const t of E('CFG').techs) g.research.done.add(t.id);
  for (const k of E('RESOURCES')) A.res[k] = 5000;
  A.people = 3000; const cx = Math.floor(A.lx), cy = Math.floor(A.ly), idx = E('idx'), biome = E('biome'), canBuild = E('canBuild');
  // a patch of ice in our land, and plain land without
  let plain = -1; for (let d = 3; d < 14 && plain < 0; d++) for (let a = 0; a < 6; a += .3) { const i = idx(Math.floor(cx + Math.cos(a) * d), Math.floor(cy + Math.sin(a) * d)); if (E('owner')[i] && !canBuild(i, 'burner') && !E('geoSource')(i)) { plain = i; break; } }
  o.no = canBuild(plain, 'geoplant'); const was = biome[plain]; biome[plain] = E('POLAR'); o.ice = canBuild(plain, 'geoplant');
  const put = (t, i) => { const b = E('placeBuilding')(i, t); E('recomputeBuildings()'); return b; };
  const near = t => { for (let d = 2; d < 16; d++) for (let a = 0; a < 6.28; a += .2) { const i = idx(Math.floor(cx + Math.cos(a) * d), Math.floor(cy + Math.sin(a) * d)); if (!canBuild(i, t)) return i; } return -1; };
  const b = window.geo = put('geoplant', plain); o.gp0 = b.gp; for (let k = 0; k < 6; k++) put('burner', near('burner'));
  A.res.wood = 1e5; run(30); o.gp30 = b.gp; o.sat = A.sat; o.mwDrill = A.pw.need;
  const w = A.res.wood; A.res.wood = 0; A.res.batteries = 0; for (const k of ['oil', 'uranium']) A.res[k] = 0; run(1); const g1 = b.gp; for (let k = 0; k < 20; k++) { A.res.wood = 0; run(1); } o.waits = b.gp - g1; o.satOff = A.sat;
  for (let k = 0; k < 40 && b.gp < 1; k++) { A.res.wood = 1e5; run(10); } o.gpEnd = b.gp; run(2); o.geoMW = A.pw.geo; A.res.wood = 0; run(3); o.free = [A.mw.gen, A.mw.max, A.sat];
  // the volcano kind
  const V = E('volcanoes()'); o.volc = V.length; if (V.length) { const v = V[0]; let c = 0; for (let y = Math.floor(v.y) - 20; y < v.y + 20; y++) for (let x = Math.floor(v.x) - 20; x < v.x + 20; x++) if (E('inb')(x, y) && E('geoSource')(idx(x, y)) === 'volcano') c++; o.volcTiles = c; }
  // the grow-light farm: on ice, in winter
  A.res.wood = 1e5; const gi = near('growfarm'); biome[gi] = E('POLAR'); o.gwhy = E('canBuild')(gi, 'growfarm'); const f = window.gf = put('growfarm', gi); run(20); o.wheatRate = A.prod.wheat; o.buf = f.buf && f.buf.wheat; o.lit = f.lit;
  // the seismograph
  const s = window.sei = put('seismo', near('seismo')), dn = E('deposits').length; s.ear = 178; run(4); o.finds = s.finds; o.newDeps = E('deposits').length - dn; o.said = says.filter(q => /needle/.test(q)).length;
  const D = Math.random; E('CL').dis = []; E("quakeSpotWas=quakeSpot;quakeSpot=()=>({x:" + (cx + 5) + ",y:" + (cy + 3) + "})"); E("disStart('quake',0)"); const q = E('CL').dis.at(-1); o.lead = q.at - g.time; o.hears = E('seismoHears')(cx + 5, cy + 3); o.far = E('seismoHears')(cx + 300, cy);
  b.gp = 0.41; E('game.bldDirty=true'); run(1);
  return o;
});
console.log(JSON.stringify(r));
ok('not on plain land', /Only on ice/.test(r.no)); ok('on ice', !r.ice, r.ice || ''); ok('drills', r.gp0 === 0 && r.gp30 > 0.06 && r.gp30 < 0.14, r.gp30); ok('waits without power', r.waits < 0.002, r.waits);
ok('done: 15 MW for ever', r.gpEnd === 1 && r.geoMW === 15 && r.free[1] >= 15, r.free.join()); ok('volcanoes have good ground', !r.volc || r.volcTiles > 20, r.volcTiles);
ok('grow-light farm on ice', !r.gwhy && r.lit && r.buf > 5, r.buf); ok('it finds ore', r.finds === 1 && r.newDeps >= 1 && r.said === 1, r.newDeps); ok('a minute before a quake', r.hears && !r.far && Math.abs(r.lead - 60) < 1, r.lead);
for (const [n, ex] of [['drill', 'geo.gp=0.41;geo.drilling=true;cam.x=geo.i%W+1;cam.y=Math.floor(geo.i/W)'], ['done', 'geo.gp=1;geo.gburst=game.time-1'], ['grow', 'cam.x=gf.i%W+1;cam.y=Math.floor(gf.i/W);gf.lit=true'], ['seismo', 'cam.x=sei.i%W+1;cam.y=Math.floor(sei.i/W)']]) { await p.evaluate(s => { (0, eval)(s + ';cam.zoom=46'); }, ex); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/g_${n}.png` }); }
// saved and loaded
await p.evaluate(() => { geo.gp = 0.55; sei.ear = 77; E('saveGame()'); window.sv = 1; }); const i0 = await p.evaluate(() => [geo.i, sei.i]);
await p.reload(); await p.waitForFunction(() => !document.getElementById('loading')); await boot();
const s = await p.evaluate(([a, b]) => { const G = E('buildingAt'); return [G(a) && G(a).type, G(a) && G(a).gp, G(b) && G(b).ear, G(b) && G(b).finds]; }, i0);
ok('kept in the save', s[0] === 'geoplant' && Math.abs(s[1] - 0.55) < 0.02 && s[2] >= 77 && s[3] === 1, JSON.stringify(s));
console.log(bad ? bad + ' FAILED' : 'ALL OK'); await browser.close();
