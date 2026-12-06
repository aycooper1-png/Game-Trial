// Round 30 (first part): each end of a bridge is connected on its own; Request train/boat/plane at a hub (a vessel
// moves over from another route that can spare one, trains only along connected lines); diplomacy couriers (seen on the
// map, they decide when it arrives, the answer comes when it's back; with a computer the message is instant and the
// reply takes a few seconds; the panel shows what's in progress). Usage: node r30.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
// --- bridges
const b1 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s); E('tutEnd()'); G.stopSaving(); window.__game.knowAll();
  const A = G.activeCountry(), M = G.arrays();
  let coast = -1, far = -1;
  for (let i = 0; i < G.W * G.W && coast < 0; i += 7) { if (!G.isLand(i) || M.aiOf[i] || M.owner[i]) continue; const x = i % G.W, y = (i / G.W) | 0;
    for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = E('bridgePlan')(i, G.idx(x + ex * 12, y + ey * 12)); if (p.s != null && p.tiles && p.tiles.length >= 2 && p.tiles.length <= 8 && /own land/.test(p.why || '')) {
      const e2 = p.tiles[p.tiles.length - 1];
      for (const c of [p.s, G.idx(x + ex * 12, y + ey * 12)]) for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) { const j = G.idx((c % G.W) + dx, ((c / G.W) | 0) + dy); if (G.isLand(j) && !M.owner[j] && !M.aiOf[j]) G.claim(j, A.id); }
      const p2 = E('bridgePlan')(p.s, G.idx(x + ex * 12, y + ey * 12)); if (M.owner[p.s] && !p2.why) { coast = p.s; far = G.idx(x + ex * 12, y + ey * 12); break; } } } }
  if (coast < 0) return { err: 'no coast' };
  for (const C of g.countries) C.res.stone = 5000;
  E('buildBridge')(coast, far); const br = g.bridges[g.bridges.length - 1];
  // a settlement at each end so there's something to connect to
  E('debugOn()');
  for (const e of [br.s, br.b]) { const C = G.countryAt(e); let done = false; for (let r = 4; r < 9 && !done; r++) for (let dy = -r; dy <= r && !done; dy++) for (let dx = -r; dx <= r && !done; dx++) { const j = G.idx(e % G.W + dx, ((e / G.W) | 0) + dy); if (G.countryAt(j) && !G.canBuild(j, 'settlement') && G.tryBuild(j, 'settlement')) done = true; } }
  for (let k = 0; k < 600; k++) G.tick(0.05);
  G.debugOff(); for (const C of g.countries) C.res.stone = 5000;
  E('showBridgeCard')(br);
  const btn0 = [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent);
  const key = E('bridgeKey')(br);
  const P0 = E('bridgeEndPlan')(br, 's'); window.__p0 = P0.why || P0.lines.length;
  const r1 = E('bridgeConnect')(key, 's');
  const deck = br.tiles.every(t => E('NET')[t] & 1), s1 = E('bridgeEndDone')(br, 's'), b1 = E('bridgeEndDone')(br, 'b');
  E('showBridgeCard')(br);
  const btn1 = [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent);
  const r2 = E('bridgeConnect')(key, 'b');
  const dbg = { p0: window.__p0, r1, r2, deckNet: br.tiles.map(t => E('NET')[t]), s: br.s, b: br.b, tiles: br.tiles, roads: E('roads').filter(r => r.bridge).map(r => ({ a: r.a, b: r.b, n: r.tiles.length, has: br.tiles.filter(t => r.tiles.includes(t)).length, side: r.side })) };
  return { dbg, btn0, r1, deck, s1, b1, btn1, r2, b2: E('bridgeEndDone')(br, 'b'), why: E('bridgeEndPlan')(br, 'b').why };
});
console.log(JSON.stringify(b1.dbg));
if (b1.err) console.log('skip bridges: ' + b1.err);
else {
  ok(b1.btn0.filter(t => /Connect the \w+ end/.test(t)).length === 2, 'the bridge card has one button per end: ' + b1.btn0.join(' | '));
  ok(b1.r1 && b1.deck && b1.s1, 'the first end is connected, and the road runs over the deck');
  ok(b1.btn1.filter(t => /Connect the \w+ end/.test(t)).length === 1, 'then only the other end is offered: ' + b1.btn1.join(' | '));
  ok(b1.r2 && b1.b2, 'the second end is connected on its own (' + (b1.why || 'done') + ')');
}
// --- request a train
await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const t1 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s); E('tutEnd()'); G.stopSaving(); window.__game.knowAll(); localStorage.clear();
  const A = G.activeCountry();
  E('debugOn()');
  for (let dy = -60; dy <= 60; dy++) for (let dx = -60; dx <= 60; dx++) { const j = G.idx(Math.round(A.lx) + dx, Math.round(A.ly) + dy); if (dx * dx + dy * dy < 3600 && G.isLand(j) && !G.arrays().owner[j] && !G.arrays().aiOf[j]) G.claim(j, A.id); }
  const st = [];
  for (const R of [8, 30, 52, 20, 40]) { if (st.length >= 3) break; let done = false; for (let k = 0; k < 360 && !done; k += 10) { const a = k * Math.PI / 180, i = G.idx(Math.round(A.lx + Math.cos(a) * R), Math.round(A.ly + Math.sin(a) * R)); const why = G.canBuild(i, 'station'); if (G.countryAt(i) === A) window.__sw = why; if (G.countryAt(i) === A && !why) { if (G.tryBuild(i, 'station')) { st.push(i); done = true; E('finishSite')(G.buildingAt(i)); for (let q = 0; q < 20; q++) G.tick(0.05); } else window.__sw = 'tryBuild: ' + document.getElementById('toast').textContent; } } }
  for (const i of st) if (G.buildingAt(i).site) E('finishSite')(G.buildingAt(i));
  for (let k = 0; k < 40; k++) G.tick(0.05);
  const L = g.links.filter(x => x.kind === 'rail');
  if (L.length < 2) return { err: 'only ' + L.length + ' rail lines', st: st.length, why: window.__sw };
  L[0].ships.push({ kind: 'rail', tier: 0, paid: 0, t: 0, dir: 1, cargo: undefined, to: -1 });
  const hub = [L[1].a, L[1].b].find(h => h !== L[0].a && h !== L[0].b) ?? L[1].a;
  const n0 = L[0].ships.length, P = E('vesselPlan')(hub);
  E(`showBuildingCard(buildingAt(${hub}))`);
  const btns = [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent);
  const ok1 = E('requestVessel')(hub), target = g.links.find(x => (x.a === hub || x.b === hub) && x.ships.some(V => V.transit > 0));
  const moved = L[0].ships.length === n0 - 1, transit = target && Math.round(target.ships.find(V => V.transit > 0).transit);
  for (let k = 0; k < 400; k++) G.tick(0.05);
  const arrived = target && target.ships.every(V => !(V.transit > 0));
  const again = E('vesselPlan')(hub).why;
  return { lines: L.length, why: P.why, btns, ok1, moved, transit, arrived, again };
});
if (t1.err) console.log('skip trains: ' + JSON.stringify(t1));
else {
  ok(t1.btns.includes('Request train'), 'a station has Request train: ' + t1.btns.join(' | '));
  ok(t1.ok1 && t1.moved && t1.transit >= 3, 'a spare train leaves its line and is on its way (' + t1.transit + ' s)');
  ok(t1.arrived, 'it arrives and joins this line');
  ok(/spare/.test(t1.again || ''), 'with no line able to spare another, it says why: ' + t1.again);
}
// --- couriers
const c1 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s); G.debugOff(); g.research.done.delete('radio');   // Radio also sends messages
  const n = g.nations.find(x => x.alive);
  G.openDiplomacy(n);
  E('dipAction')(n, 'peace');
  const e = g.envoys[g.envoys.length - 1];
  if (!e) return { err: 'no envoy', msg: document.querySelector('#dip') && document.querySelector('#dip').textContent.slice(0, 200) };
  const leg = e.leg, decidedEarly = !!e.r;
  E('render()');
  let decidedAt = null, notedAt = null; const t0 = g.time, notes0 = document.querySelectorAll('.note').length;
  for (let k = 0; k < 2400 && g.envoys.includes(e); k++) { G.tick(0.05); if (e.r && decidedAt == null) decidedAt = g.time - t0; }
  notedAt = g.time - t0;
  const panel = !!document.querySelector('.envoy-prog');
  return { leg: Math.round(leg * 10) / 10, wire: e.wire, decidedEarly, decidedAt: decidedAt && Math.round(decidedAt), notedAt: Math.round(notedAt), panel };
});
if (c1.err) console.log('courier: ' + JSON.stringify(c1));
else {
  ok(!c1.wire && c1.leg >= 2 && !c1.decidedEarly, 'without a computer a courier walks there (' + c1.leg + ' s each way)');
  ok(Math.abs(c1.decidedAt - c1.leg) <= 1 && Math.abs(c1.notedAt - 2 * c1.leg) <= 1, `they decide when it arrives (${c1.decidedAt} s) and the answer comes when it's back (${c1.notedAt} s)`);
}
const c2 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E('debugOn()'); const A = G.activeCountry(); let ci = -1;
  for (let r = 3; r < 30 && ci < 0; r++) for (let dx = -r; dx <= r && ci < 0; dx++) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + r); if (G.countryAt(i) === A && !G.canBuild(i, 'computer') && G.tryBuild(i, 'computer')) ci = i; }
  if (G.buildingAt(ci).site) E('finishSite')(G.buildingAt(ci));
  for (let k = 0; k < 40; k++) G.tick(0.05);
  window.__ci = [ci, E('bestComputer()'), G.buildingAt(ci) && G.buildingAt(ci).type, G.buildingAt(ci) && !!G.buildingAt(ci).site];
  G.debugOff();
  const n = g.nations.filter(x => x.alive)[1] || g.nations.find(x => x.alive);
  G.openDiplomacy(n); E('dipAction')(n, 'peace');
  const e = g.envoys[g.envoys.length - 1];
  const html = document.querySelector('.envoy-prog') ? document.querySelector('.envoy-prog').textContent : '';
  const t0 = g.time; for (let k = 0; k < 400 && g.envoys.includes(e); k++) G.tick(0.05);
  return { ci: window.__ci, wire: e && e.wire, leg: e && e.leg, took: Math.round(g.time - t0), html };
});
console.log(JSON.stringify(c2.ci));
ok(c2.wire && c2.leg === 0 && c2.took >= 3 && c2.took <= 5, `with a computer the message is instant, and the reply takes ${c2.took} s`);
ok(/Message delivered|thinking/.test(c2.html), 'the diplomacy panel shows it in progress: ' + c2.html);
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
