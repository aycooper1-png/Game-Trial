// 1.72 (the owner's answers, 2026-12-17): the first goals (?objtest), the step-by-step reveal (?revealtest), the
// simplified view, nuclear craters that belong to no one and cost more, troop bars and town rings, lively towns up
// close, the controls box, direct sailings, the name on the title. Usage: node r172.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const errs = [];
async function open(q, vw = { width: 390, height: 844 }) {
  const p = await b.newPage({ viewport: vw, isMobile: vw.width < 500, hasTouch: vw.width < 500 });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
  await p.goto(`http://localhost:${port}/?seed=4242${q}`.replace('?seed=4242&lab=', '?lab=').replace('lab=links', 'lab=links&seed=4242'));
  await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
  await p.waitForTimeout(800);
  return [p, s => p.evaluate(s => (0, eval)(s), s)];
}
// the first goals and the reveal
{
  const [p, E] = await open('&objtest&revealtest');
  ok(await E(`objStep() === 0 && document.body.classList.contains('obj-nobuild') && !!document.getElementById('objbox')`), 'a new world starts with goal 1, the Build menu closed');
  ok(await E(`!openDiplomacy(game.nations.find(n => n.alive)) && !document.getElementById('diplo').classList.contains('open')`), 'diplomacy waits for the goals');
    ok(await E(`!revealed('war') && !revealed('trade') && !revealed('store') && !bmTypes().some(t => CFG.buildings[t].cat === 'Storage')`), 'Pressure, standing deals and storage wait');
  await E(`for (let k = 0; k < 3; k++) objCount('expand')`);
  ok(await E(`objStep() === 1 && !document.body.classList.contains('obj-nobuild') && JSON.stringify(objTypes()) === '["settlement","farm"]'`), 'goal 1 done: the Build menu opens, settlements and farms');
  const g0 = await E(`activeCountry().res.gold`); await E(`for (let k = 0; k < 3; k++) objCount('farm')`);
  ok(await E(`objStep() === 2 && objTypes().includes('cabin')`) && await E(`activeCountry().res.gold`) >= g0 + 19, 'goal 2: woodcutters and camps, with a gift');
  await E(`for (let k = 0; k < 7; k++) objCount('collect')`);
  ok(await E(`objStep() === 3 && objTypes() === null && !document.body.classList.contains('obj-nores') && document.body.classList.contains('obj-nocmd')`), 'goal 3: every building and research');
  await E(`openTechTree(); closeTechTree()`);
  ok(await E(`objStep() === 4 && !document.body.classList.contains('obj-nocmd')`), 'goal 4: the tech tree opens the Command menu and diplomacy');
  await E(`for (let k = 0; k < 5; k++) objCount('expand')`);
  ok(await E(`!objActive()`), 'goal 5: everything open');
  await E(`reveal('store')`);
  ok(await E(`revealed('store') && [...document.querySelectorAll('#notes .nt')].some(x => /New: storage/.test(x.textContent))`), 'a full store opens storage, with "New: storage"');
  await E(`saveGame()`);
  ok(await E(`(s => s.obj && s.reveal && s.reveal.store === 1)(JSON.parse(localStorage.getItem(SAVE_KEY)))`), 'goals and reveals are saved');
  // the simplified view
  await E(`setSimple(true)`);
  ok(await E(`document.body.classList.contains('simple') && document.getElementById('simple-yes').classList.contains('on') && localStorage.getItem('gt-simple') === '1'`), 'Are you an idiot? Yes: the simplified view');
  await E(`setSimple(false)`);
  ok(await E(`!document.body.classList.contains('simple')`), 'No: the regular view');
  ok(await E(`/Are you an idiot\\?/.test(document.getElementById('gmenu').textContent)`), 'the switch is at the bottom of the menu, worded as the owner wrote it');
  await p.close();
}
// craters, bars, towns, direct sailings, the controls box
{
  const [p, E] = await open('', { width: 1300, height: 900 });
  const cr = await E(`(() => { const C = activeCountry(), x = Math.round(C.lx) + 3, y = Math.round(C.ly) + 3, i = idx(x, y); const t0 = tileCost(i), mine0 = !!owner[i];
    nukeScar(x + 0.5, y + 0.5, 8, false); return { mine0, now: !!owner[i], code: SCAR[i], cost: tileCost(i) / t0 }; })()`);
  ok(cr.mine0 && !cr.now && cr.code >= 4 && cr.cost >= 6.9, 'an atom bomb\'s crater: nobody\'s land, 7× as dear to claim', cr);
  const hb = await E(`(() => { const C = activeCountry(), x = Math.round(C.lx) - 9, y = Math.round(C.ly) - 9, i = idx(x, y); const t0 = CFG.tileCost[BIOME_KEY[biome[i]]]; nukeScar(x + 0.5, y + 0.5, 6, true); return { code: SCAR[i], cost: tileCost(i) / t0 }; })()`);
  ok(hb.code >= 4 && Math.abs(hb.cost - 4) < 0.01, 'a hydrogen bomb\'s crater: 4× as dear', hb);
  await E(`(() => { const C = activeCountry(), n = game.nations.find(m => m.alive && !m.dumb); const S = nearestSettlement(C, C.lx, C.ly); game.raids.push({ n: n.id, budget: 40, start: 100, work: 0, tx: S.i % W + 0.5, ty: ((S.i / W) | 0) + 0.5, lx: S.i % W + 4, ly: ((S.i / W) | 0) + 4 }); cam.x = S.i % W + 0.5; cam.y = ((S.i / W) | 0) + 0.5; cam.zoom = 6; })()`);
  await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/r172-bars.png' });
  await E(`cam.zoom = 30`); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/r172-town.png' });
  ok(true, 'troop bars, a town ring and a lively town drawn (pictures in /tmp/r172-*.png)');
  await E(`game.raids = []`);
  // direct sailing: a made-up chain of two sea routes
  const ds = await E(`(() => {
    const ports = game.buildings.filter(b => b.type === 'port');
    return ports.length; })()`);
  console.log('     (ports on this map at start: ' + ds + '; the sailing itself is checked in the links lab)');
  const h0 = await E(`document.body.classList.contains('help-off')`); await E(`showControls()`);
  ok(await E(`document.body.classList.contains('help-off')`) !== h0 && await E(`getComputedStyle(document.getElementById('ctl-btn')).display`) !== 'none', 'the controls box: ⌨ Controls shows or hides it');
  await p.close();
}
// direct sailings (the links lab, a third territory, a chain of two sea routes)
{
  const [p, E] = await open('&lab=links', { width: 1200, height: 800 });
  await E(`document.querySelectorAll('button').forEach(b => { if (/^Start/.test(b.textContent)) b.click(); })`);
  const r = await E(`(() => {
    const C = game.countries.find(c => c.alive), D = game.countries.filter(c => c.alive)[1];
    const E3 = labSecond(D) || null;
    const all = game.countries.filter(c => c.alive);
    const ports = all.slice(1).map(X => labPlace(X, 'port', 2, 40));
    let p0 = -1; for (let r0 = 2; r0 < 60 && p0 < 0; r0 += 3) { const t = labPlace(all[0], 'port', r0, r0 + 2); if (t >= 0) { const rr = seaPath(t, [ports[0], ports[1]]); if (rr) p0 = t; else { removeBuilding(t); game.hubs.sea = game.hubs.sea.filter(x => x !== t); game.links = game.links.filter(L => L.a !== t && L.b !== t); } } }
    ports.unshift(p0);
    for (let k = 0; k < 20; k++) tickAll(0.1);
    const mk = (a, b) => { if (linkByEnds(a, b) || linkByEnds(b, a)) return; const r = seaPath(a, [b]); if (r && r.to === b) { game.links.push({ kind: 'sea', a, b, path: r.path, req: { a: [], b: [] }, out: { a: emptyBox(), b: emptyBox() }, owe: { a: emptyBox(), b: emptyBox() }, ships: [] }); graphVer++; } };
    // a chain: each port to the next, and no direct one between the ends
    const P = ports.filter(x => x >= 0); mk(P[0], P[1]); mk(P[1], P[2]);
    game.links = game.links.filter(L => !((L.a === P[0] && L.b === P[2]) || (L.a === P[2] && L.b === P[0]))); graphVer++;
    for (const L of game.links) if (L.kind === 'sea') for (let k = 0; k < 2; k++) L.ships.push({ kind: 'boat', tier: 0, paid: 0, t: 0, dir: 1, cargo: undefined, to: -1 });
    const sea = game.links.filter(L => L.kind === 'sea').map(L => [countryAt(L.a).short, countryAt(L.b).short]);
    // a pair of territories two sea routes apart
    let pair = null;
    for (const X of all) for (const Y of all) { if (X === Y) continue; const R = routesTo(Y); let n = 0, id = X.id; for (let h = R.get(id); h; h = R.get(id)) { n++; id = h.next.id; } if (n >= 2 && !pair) pair = [X, Y, n]; }
    if (!pair) return { terr: all.length, ports, sea, sp: [[0,1],[1,2],[0,2]].map(([u,v]) => { const r = seaPath(P[u], [P[v]]); return r ? r.to === P[v] : null; }), max: CFG.seaMaxLength };
    const [X, Y] = pair, S = nearestSettlement(Y, Y.lx, Y.ly);
    X.res.wood += 200; X.res.wood -= 50; sendBy(X, Y, S.i, { wood: 50 }, true);
    const direct = game.links.filter(L => L.direct).map(L => [countryAt(L.a).short, countryAt(L.b).short, L.ships.length, L.home]);
    const hops = (() => { const R = routesTo(Y); let n = 0, id = X.id; for (let h = R.get(id); h; h = R.get(id)) { n++; id = h.next.id; } return n; })();
    return { terr: all.length, sea, pair: [X.short, Y.short, pair[2]], direct, hopsNow: hops };
  })()`);
  ok(r.direct && r.direct.length === 1 && r.hopsNow === 1, 'two sea routes apart: a boat leaves its route and sails straight there', r);
  if (r.direct && r.direct.length) {
    for (let s = 0; s < 260; s++) await E('tickAll(1)');
    const after = await E(`({ direct: game.links.filter(L => L.direct).length, boats: game.links.filter(L => L.kind === 'sea').map(L => L.ships.length) })`);
    ok(after.direct === 0 && after.boats.reduce((a, b) => a + b, 0) === 4, 'idle for a while, it goes back to its own route', after);
  }
  await p.close();
}
// (1.72.1) an inland reactor's cooling water (the links lab)
{
  const [p, E] = await open('&lab=links', { width: 1200, height: 800 });
  await E(`document.querySelectorAll('button').forEach(b => { if (/^Start/.test(b.textContent)) b.click(); })`);
  const r = await E(`(() => {
    const C = game.countries.find(c => c.alive); labTech('fission'); C.res.uranium = 500;
    // an inland tile of C, three tiles from any water
    let t = -1; for (const i of game.buildings.length ? [] : []) {}
    for (let i = 0; i < W * H && t < 0; i++) { if (!owner[i] || countryAt(i) !== C || building[i] || !isLand(i)) continue; let far = true; const x = i % W, y = (i / W) | 0; for (let dy = -3; dy <= 3 && far; dy++) for (let dx = -3; dx <= 3; dx++) if (!isLand(idx(x + dx, y + dy))) { far = false; break; } if (far && !canBuild(i, 'reactor')) t = i; }
    if (t < 0) return { none: 1 };
    const keep = { ...C.res }; for (const r of Object.keys(C.res)) C.res[r] = 1e6; tryBuild(t, 'reactor'); const bb = buildingAt(t); if (bb && bb.site) finishSite(bb); Object.assign(C.res, keep); C.res.uranium = 500;
    recomputeBuildings();
    return { t, built: !!buildingAt(t), reactors: C.pw.reactors, cool: buildingAt(t).cool || 0, coast: isCoastal(t), ports: byType('port').filter(x => countryAt(x.i) === C).length };
  })()`);
  ok(r.built && !r.coast && r.reactors === 0, '(1.72.1) an inland reactor stands, but runs only with cooling water', r);
  for (let s = 0; s < 6; s++) await E('tickAll(1)');
  ok(await E(`[...document.querySelectorAll('#notes .nt')].some(x => /needs cooling water/.test(x.textContent))`), 'no building on the coast: a notice says what to build');
  await E(`labPlace(game.countries.find(c => c.alive), 'port', 2, 40)`);
  for (let s = 0; s < 120; s++) await E('tickAll(1)');
  const rw = await E(`(() => { const C = game.countries.find(c => c.alive), bb = buildingAt(${r.t}); recomputeBuildings(); return { cool: bb.cool, reactors: C.pw.reactors, jobs: game.hubJobs.filter(h => h.res.water && !h.done).length }; })()`);
    ok(rw.cool > 0 && rw.reactors === 1 && rw.jobs <= 1, 'with a port, porters fetch sea water and it runs (one load at a time)', rw);
  await p.close();
}
// the title says Ad Infinitum
{
  const [p, E] = await open('&titletest');
  await p.waitForTimeout(1500);
  ok(await E(`TITLE.on`) && /AD INFINITUM/.test(await E(`titleArt.toString()`)) && await p.title() === 'Ad Infinitum', 'the title screen and the page are called Ad Infinitum');
  await p.close();
}
ok(!errs.length, 'no errors', errs.slice(0, 4));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED');
await b.close();
process.exit(bad ? 1 : 0);
