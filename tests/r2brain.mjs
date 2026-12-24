// 2.0: the Matrioshka Brain (js/70): shells, what each does, the Sun's light, "that was only a thought" (a real reload); and nuclear
// weapons for the nations: who may, a warning, broken silo, peace, the blast, the answer to yours, never on Peaceful.   node tests/r2brain.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const open = async (mode, q = '&seed=42') => {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 6).join(' ')); });
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&nofilm=1' + q + '&mode=' + mode); await p.waitForFunction(() => !document.getElementById('loading'));
  await p.evaluate(() => {
    const E = window.E = s => (0, eval)(s), G = window.__game; try { E('tutEnd()'); } catch (e) {} E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];notify=(t,b)=>{says.push(t+" | "+b)};toast=t=>{toasts.push(t)}');
    window.gg = E('game'); const g = gg; window.HOME = g.countries.find(c => c.alive && c.tiles); window.fill = () => { for (const r of ['wood', 'stone', 'iron', 'gold', 'oil', 'wheat', 'silicon', 'chips', 'cobalt', 'uranium']) HOME.res[r] = 90000; }; fill();
    const f = []; for (let i = 0; i < E('N') && f.length < 6; i++) if (E('owner')[i] && !E('building')[i] && E('depositOf')[i] < 0 && E('isLand')(i) && E('countryAt')(i) === HOME) f.push(i); window.free = f; E('placeBuilding')(f[0], 'base'); E('buildingAt')(f[0]).units = 900; E('placeBuilding')(f[2], 'pad'); E('placeBuilding')(f[3], 'solar'); E('recomputeBuildings')();
  }); return p;
};
const p = await open('normal');
const a = await p.evaluate(() => {
  const o = {}, g = gg, run = s => { for (let k = 0; k < s; k++) { g.time++; E('brainStep')(); } }; o.no = E('brainShell')('hand'); g.research.done.add('matrioshka'); o.no2 = E('brainShell')('hand'); g.dyson = { stage: 'done', runs: 10 }; const mine0 = E('giftMine')(), fort0 = E('fortMax')({}), sun0 = E('dysonPower')();
  o.go = E('brainShell')('hand'); const s0 = HOME.res.silicon; run(260); o.paid = s0 - HOME.res.silicon; o.shells = E('shellsDone')(); o.mine = E('giftMine')() / mine0; o.sun = E('dysonPower')() / sun0; for (const k of ['shield', 'garden', 'loom']) { E('brainShell')(k); run(260); } o.n = E('shellsDone')(); o.fort = E('fortMax')({}) / fort0; o.dark = E('dysonPower')(); o.awake = E('brainAwake')(); o.loom = E('brainLoom')(); o.garden = E('brainGarden')(); o.said = says.length; return o;
});
ok('needs the technology and a finished swarm', !a.no && !a.no2); ok('a shell costs 2,000 silicon in five loads', a.go && a.paid === 2000 && a.shells === 1, a); ok('the Hand, the Shield, the Garden, the Loom; the Sun goes dark', a.mine === 1.25 && a.sun === 0.75 && a.n === 4 && Math.abs(a.fort - 1.2) < 1e-9 && a.dark === 0 && a.loom === 2 && a.garden === 2 && a.awake, a);
await p.evaluate(() => { const s = E('sunPos')(); E('cam').x = s[0]; E('cam').y = s[1]; E('cam').zoom = 110 / E('SUN').r; E('cam').anim = null; }); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/visits/brain.png' }); await p.evaluate(() => E('brainOpen')()); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/visits/brain2.png' });
const b = await p.evaluate(async () => {
  E('closeModal')(); const g = gg; E('noSave=false'); window.T0 = g.time; HOME.res.gold = 7777; const t0 = g.time, times = []; for (let k = 0; k < 14; k++) { E('brainAt=-1e9'); const q = performance.now(); E('brainKeep')(); times.push(performance.now() - q); g.time += 20; HOME.res.gold = 7777 - (k + 1) * 100; } return [t0, g.time, E('brainReach')(), E('brainPast').length, Math.max(...times), E('brainPast')[0][1].length];
});
ok('copies are kept for three minutes', b[2] >= 180 && b[2] <= 220 && b[3] <= 12, b);
await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.evaluate(() => { E('brainThought')(); })]).catch(e => { bad++; console.log('FAIL no reload', e.message.slice(0, 80)); });
await p.waitForFunction(() => !document.getElementById('loading') && window.__game, null, { timeout: 60000 }); await p.waitForTimeout(500);
const c = await p.evaluate(() => { const E = window.E = s => (0, eval)(s), g = E('game'), C = g.countries.find(c => c.alive && c.tiles); return { t: g.time, gold: Math.round(C.res.gold), awake: E('brainAwake')(), wait: E('brainWait')(), q: location.search, seen: sessionStorage.getItem('adinf_thought') }; });
ok('the last three minutes never happened, and it needs 20 minutes to rest', c.t < b[1] - 170 && c.t > b[1] - 230 && c.awake && c.wait > 1100 && c.gold > 7000, [c, b[1]]);
// nations
const q = await open('normal');
const n = await q.evaluate(() => {
  const o = {}, g = gg, R = g.nations.filter(x => x.alive && !x.dumb), n = window.nn = R.sort((x, y) => Math.hypot(x.lx - HOME.lx, x.ly - HOME.ly) - Math.hypot(y.lx - HOME.lx, y.ly - HOME.ly))[0]; const D = g.nations.find(x => x.alive && x.dumb); o.dumb = D ? (D.R.add('nukes'), D.hostile = true, E('nukeWill')(D)) : 'none'; if (D) D.hostile = false;
  let s = -1; for (let i = 0; i < E('N') && s < 0; i++) if (E('aiOf')[i] === n.id + 1 && !E('building')[i] && E('isLand')(i)) s = i; E('placeBuilding')(s, 'silo'); // a base of yours out in reach, away from the capital
  const W = E('W'); let far = -1; for (let i = 0; i < E('N') && far < 0; i++) { const x = i % W, y = i / W | 0; if (E('isLand')(i) && !E('building')[i] && !E('aiOf')[i] && !E('owner')[i] && E('biome')[i] !== E('MOUNTAIN') && Math.hypot(x - s % W, y - (s / W | 0)) < 70 && Math.hypot(x - HOME.lx, y - HOME.ly) > 30) far = i; } E('claim')(far, HOME.id); E('placeBuilding')(far, 'base'); E('buildingAt')(far).units = 500; E('recomputeBuildings')(); window.silo = s; window.farT = far; E('CFG').weapons.missile.range = Math.max(110, Math.hypot(far % W - s % W, (far / W | 0) - (s / W | 0)) + 5);
  n.iron = 5000; n.stock.uranium = 60; n.hostile = true; n.pers.aggression = 1; const go = secs => { for (let k = 0; k < secs; k += 2) { g.time += 2; n.iron = 5000; E('nationNukes')(2); if (n.nk && n.nk.aim) return k; } return -1; }; window.go = go;
  o.without = go(3000); n.R.add('nukes'); n.R.add('fission'); n.nk = { next: 0 }; o.first = go(4000); o.aim = n.nk.aim; o.warn = says.slice(-1)[0]; return o;
});
ok('the grey nations never, and nobody without the technology', (n.dumb === 0 || n.dumb === 'none') && n.without === -1, n); ok('an aggressive enemy who knows it fuels one, not in the first five minutes, and you are told', n.first > 290 && !!n.aim && /fuelling/.test(n.warn), n.first);
await q.evaluate(() => { E('cam').x = nn.nk.aim.x; E('cam').y = nn.nk.aim.y; E('cam').zoom = 7; E('viewWorld'); }); await q.waitForTimeout(500); await q.screenshot({ path: '/tmp/visits/nuke.png' });
const m = await q.evaluate(() => {
  const o = {}, g = gg; const step = s => { for (let k = 0; k < s; k++) { g.time++; nn.iron = 5000; E('nationNukes')(1); } }; const save = JSON.stringify(nn.nk); o.there = [!!E('buildingAt')(farT), E('owner')[farT], E('building')[farT], farT, E('WORLD')];
  E('removeBuilding')(silo); step(4); o.broken = [nn.nk.aim, says.slice(-1)[0]]; E('placeBuilding')(silo, 'silo'); nn.nk = JSON.parse(save); nn.nk.aim.at = g.time + 60; nn.hostile = false; step(4); o.peace = [nn.nk.aim, says.slice(-1)[0]]; nn.hostile = true; nn.nk = JSON.parse(save); nn.nk.aim.at = g.time + 3; g.missiles.length = 0; step(6); o.fly = g.missiles.map(x => [x.ai === nn.id, x.nuke]); const u = E('buildingAt')(farT); const before = !!u; for (const x of g.missiles.slice()) E('explode')(x.x1, x.y1, x); o.hit = [before, !!E('buildingAt')(farT)]; g.missiles.length = 0;
  nn.pers.aggression = 0; nn.nk = { next: 0, war: g.time - 900, land: nn.tiles }; E('styleAdd')('x', 1); g.style.nukes = 0; nn.units = 99999; o.calm = E('nukeWill')(nn); E('explode')(nn.lx, nn.ly, { ai: -1, w: 'missile', nuke: true }); o.answer = [nn.nk.hit, E('nukeWill')(nn) > 1]; o.saved = E('worldSave')().nations[nn.id].nk; return o;
});
ok('break the silo or make peace, and it does not fly', !m.broken[0] && /gone/.test(m.broken[1]) && !m.peace[0] && /put the missile away/.test(m.peace[1]), m); ok('it flies, and it is a nuclear one', m.fly.length === 1 && m.fly[0][0] && m.fly[0][1] && m.hit[0] && !m.hit[1], m); ok('a calm king does not, until you strike him with one', m.calm < 0.6 && m.answer[0] === 1 && m.answer[1] && !!m.saved, m);
const pe = await open('peaceful'); const z = await pe.evaluate(() => { const n = gg.nations.find(x => x.alive && !x.dumb); n.R.add('nukes'); n.hostile = true; n.nk = { next: 0, hit: 1 }; return E('nukeWill')(n); }); ok('never on Peaceful', z === 0, z);
console.log(bad ? `${bad} FAILED` : 'ALL OK'); await browser.close(); process.exit(bad ? 1 : 0);
