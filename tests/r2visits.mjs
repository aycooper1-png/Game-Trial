// 2.0: the twelve visitors (js/68, js/69): every one arrives, is drawn, every choice runs, what they teach works, three at most,
// none before the time or on Peaceful where it is a monster, the Bloom and its ring, the Leviathan, the Gravemaw, save, natural arrivals.
// node tests/r2visits.mjs [shots]
import { chromium, CHROME } from './pw.mjs';
import { mkdirSync } from 'fs';
const shots = process.argv.includes('shots'), D = '/tmp/visits'; mkdirSync(D, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x === '' ? '' : JSON.stringify(x)); };
const open = async mode => {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 6).join(' ')); });
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?source=1&seed=42&nofilm=1&mode=' + mode); await p.waitForFunction(() => !document.getElementById('loading'));
  await p.evaluate(() => {
    const E = window.E = s => (0, eval)(s), G = window.__game; try { E('tutEnd()'); } catch (e) {} E('game.paused=true;game.obj=null;game.recruit=false'); E('window.says=[];window.toasts=[];window.notify0=notify;notify=(t,b)=>{says.push(t+" | "+b)};toast=t=>{toasts.push(t)}');
    window.gg = E('game'); const g = gg; window.HOME = g.countries.find(c => c.alive && c.tiles); window.fill = () => { HOME.res = { ...HOME.res, wood: 30000, stone: 30000, iron: 30000, gold: 30000, oil: 30000, wheat: 30000, uranium: 5000, cobalt: 5000, silicon: 5000, chips: 5000 }; HOME.people = Math.max(HOME.people, 200); }; fill();
    const f = []; for (let i = 0; i < E('N') && f.length < 6; i++) if (E('owner')[i] && !E('building')[i] && E('depositOf')[i] < 0 && E('isLand')(i) && E('countryAt')(i) === HOME) f.push(i); window.free = f; E('placeBuilding')(f[0], 'base'); E('buildingAt')(f[0]).units = 5000; E('placeBuilding')(f[1], 'university'); E('placeBuilding')(f[2], 'pad'); E('placeBuilding')(f[3], 'silo'); E('recomputeBuildings')();
    window.men = n => E('onWorld')(0, () => { let b = E('buildingAt')(f[0]); if (!b) { b = E('placeBuilding')(f[0], 'base'); E('recomputeBuildings')(); } b.units = n; }); window.stp = (s, d = 1) => { for (let k = 0; k < s; k += d) { g.time += d; E('visitsStep')(d); } }; window.come = id => { E('vst')().last = -1e9; const v = E('visitSign')(id); g.time = v.at + 1; E('visitArrive')(id); return v; };
  }); return p;
};
const p = await open('normal');
const ids = await p.evaluate(() => Object.keys(E('VISITOR'))); const res = {};
for (const id of ids) {
  const r = await p.evaluate(id => {
    const o = {}; fill(); men(5000); const v = come(id); o.at = [v.w, Math.round(v.x || 0), Math.round(v.y || 0)]; o.st = v.st; E('visitPanel')(id); o.btns = document.querySelectorAll('#md-btns button').length; return o;
  }, id); await p.waitForTimeout(500);
  if (shots) await p.screenshot({ path: `${D}/${id}_panel.png` });
  await p.evaluate(id => { E('closeModal')(); E('visitFocus')(id); if (id === 'choir') { const s = E('sunPos')(); E('cam').x = s[0]; E('cam').y = s[1]; E('cam').zoom = 1.2; } if (id === 'lev') { E('goHome')(); gg.time += 1; E('vOf')('lev').d.bite = { t: gg.time - 3 }; } if (id === 'bloom') stp(400); if (id === 'maw') { const v = E('vOf')('maw'); v.d.bite = { x: v.x + 3, y: v.y + 2, t: gg.time - 1.2 }; } }, id); await p.waitForTimeout(700);
  if (shots) await p.screenshot({ path: `${D}/${id}_map.png` });
  // every choice, each on a fresh copy
  r.acts = await p.evaluate(id => {
    const o = [], n = E('V_DO')[id](E('vOf')(id)).filter(Boolean).length, keep = JSON.stringify(E('vOf')(id)), G0 = JSON.stringify(E('vst')().G);
    for (let k = 0; k < n; k++) { gg.visits.V[id] = JSON.parse(keep); gg.visits.G = JSON.parse(G0); fill(); men(5000); const L = E('V_DO')[id](E('vOf')(id)).filter(Boolean)[k]; if (!L) continue; let r; try { r = E('vact')(id, k); } catch (e) { r = 'ERR ' + e.message + (e.stack || '').split('\n')[1]; } let mb = [...document.querySelectorAll('#md-btns button')].length; o.push([L[0].slice(0, 26), r, E('vOf')(id).st]); try { stp(30); } catch (e) { o.push(['after ' + L[0], 'ERR ' + e.message]); } if (mb && !/Milder/.test(L[0])) E('closeModal')(); if (gg.over) gg.over = false; }
    gg.visits.V[id] = JSON.parse(keep); gg.visits.G = JSON.parse(G0); E('closeModal')(); E('visitAim=null;visitHint()'); if (E('WORLD')) E('viewWorld')(0); return o;
  }, id);
  r.long = await p.evaluate(id => { fill(); men(5000); const t0 = gg.time; try { let k = 0; while (E('vOf')(id).st === 'here' && k++ < 4200) { stp(1); if (k % 60 === 0) { fill(); men(5000); } } } catch (e) { return 'ERR ' + e.message + (e.stack || '').split('\n')[1]; } const o = [E('vOf')(id).st, Math.round((gg.time - t0) / 60)]; E('vOf')(id).st = 'none'; delete gg.visits.V[id]; gg.visits.G = {}; return o; }, id);
  ok(`${id}: comes, is met, ${r.acts.length} choices, and what happens when nobody does anything`, r.st === 'here' && r.btns >= 3 && r.acts.every(a => a[1] === true) && Array.isArray(r.long), r); res[id] = r;
}
const g1 = await p.evaluate(() => {
  const o = {}, gv = k => { E('vst')().G[k] = 1; }; E('vst')().G = {}; o.mine0 = E('giftMine')(); for (const k in E('V_TECH')) E('give')(k); o.n = Object.keys(E('vst')().G).length; o.mine = E('giftMine')(); o.atk = E('giftAtk')(); o.hurt = E('giftHurt')({ defend: 1 }); o.res = E('giftResearch')(); o.harv = E('giftHarvest')(); o.haul = E('giftHaul')(); fill();
  o.use = ['grown', 'assembly', 'mindupload', 'floatships', 'aerostat', 'blackhole', 'gift_grammar'].map(k => { fill(); return [k, E('giftUse')(k)]; }); gg.nations[0].hostile = true; o.speak = E('giftUse')('gift_grammar'); o.mw = E('giftMW')(E('vCap')()); E('vst')().bhW = 0; o.mw = E('giftMW')(E('vCap')()); E('vst')().tide = HOME.id; o.homes = E('giftHomes')(HOME); o.cost = [E('totalCost')('farm', null), E('totalCost')('warehouse', null), E('totalCost')('base', null)]; const w0 = gg.time; stp(1300); o.minds = E('vst')().minds; for (let k = 0; k < 40; k++) { gg.time += 0.2; E('tick')(0.2); } o.cap = HOME.cap; o.mwMax = HOME.mw.max; E('visitsOpen')(); o.rows = document.querySelectorAll('.sh-row').length; return o;
}); await p.waitForTimeout(300); if (shots) await p.screenshot({ path: `${D}/list.png` });
ok('every gift works', g1.mine > 1.3 && g1.atk >= 1.25 && g1.hurt < 0.6 && g1.res > 1.2 && g1.harv > 1.1 && g1.haul > 1.3 && g1.minds > 20 && g1.cap > 2000 && g1.mwMax > 5000 && g1.rows >= 20, g1); ok('grown buildings cost wheat', g1.cost[0].wheat > 0 && !g1.cost[0].wood, g1.cost);
await p.evaluate(() => { E('closeModal')(); E('goHome')(); }); await p.waitForTimeout(600); if (shots) await p.screenshot({ path: `${D}/skytown.png` });
const sv = await p.evaluate(() => { const a = E('visitSave')(); come('bloom'); const s = JSON.parse(JSON.stringify(E('visitSave')())); E('visitLoad')(null); const none = [E('giftMine')(), E('giftCost')({ wood: 5 }, 'farm').wood, E('giftMW')(HOME)]; E('visitLoad')(s); return [Object.keys(s.G).length, E('vOf')('bloom').st, Object.keys(E('vOf')('bloom').d.c).length, none, JSON.stringify(s).length]; });
ok('saved and loaded; without visitors nothing changes', sv[0] > 10 && sv[1] === 'here' && sv[2] === 5 && sv[3].join() === '1,5,0', sv);
const bl = await p.evaluate(() => { E('visitLoad')(null); const v = come('bloom'); fill(); const o = []; const n = () => Object.keys(E('vOf')('bloom').d.c || {}).length; for (let m = 0; m < 10; m++) { stp(60); o.push(n()); } const D = E('onWorld')(v.w, () => E('nearestDomain')(v.x, v.y) || E('activeCountry')()); fill(); const ring = E('bloomRing')(); let t = 0; while (E('vOf')('bloom').st === 'here' && t < 600) { stp(1); t++; } return [o, ring, t, E('vOf')('bloom').st]; });
ok('the Bloom grows for ten minutes, and a ring starves it', bl[0][9] > 60 && bl[0][9] < 9000 && bl[1] && bl[3] === 'gone', bl);
const nat = await p.evaluate(() => { // the rules of coming
  const o = {}; E('visitLoad')(null); const W0 = E('V_WHEN'), keep = { ...W0 }; for (const k in W0) W0[k] = () => 1; gg.time = 100; stp(1600, 2); o.early = E('visitCount')(); const T = []; for (let k = 0; k < 9000 * 3; k += 2) { gg.time += 2; E('visitsStep')(2); const S = E('vst')(); if (S.last > 0 && T[T.length - 1] !== Math.round(S.last)) T.push(Math.round(S.last)); for (const id in S.V) if (S.V[id].st === 'here') S.V[id].st = 'gone'; } o.T = T; o.n = E('visitCount')(); Object.assign(W0, keep); E('visitLoad')(null); const E2 = []; for (const k in W0) { try { W0[k](); } catch (e) { E2.push(k + ' ' + e.message); } } o.err = E2; return o;
});
ok('none in the first half hour, twenty minutes between, three at most', nat.early === 0 && nat.n === 3 && nat.T.length === 3 && nat.T[0] >= 1800 && nat.T[1] - nat.T[0] >= 1200, nat); ok('every condition can be asked', !nat.err.length, nat.err);
const q = await open('peaceful');
const pe = await q.evaluate(() => { const W0 = E('V_WHEN'); for (const k in W0) W0[k] = () => 1; const seen = new Set(); for (let r = 0; r < 12; r++) { E('visitLoad')(null); gg.time = 2000; for (let k = 0; k < 9000; k += 2) { gg.time += 2; E('visitsStep')(2); for (const id in E('vst')().V) if (E('vst')().V[id].st !== 'none') { seen.add(id); E('vst')().V[id].st = 'gone'; } } } return [...seen]; });
ok('on Peaceful no monster and no hostile one comes', pe.length && !pe.some(x => ['bloom', 'skaari', 'lev', 'maw'].includes(x)), pe);
const sg = await q.evaluate(() => { E('visitLoad')(null); gg.far = gg.far || {}; E('far')().obs = { t0: gg.time - 99999 }; const L = E('signalList')(); E('signalAnswer')(L[0], 1); E('visitsOpen')(); return [L, E('obsOn')(), document.querySelectorAll('.sh-row').length]; }); ok('the Observatory hears them', sg[0].length >= 3 && sg[2] >= 3, sg);
console.log(bad ? `${bad} FAILED` : 'ALL OK'); await browser.close(); process.exit(bad ? 1 : 0);
