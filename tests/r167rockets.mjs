// 1.67: rocket fixes (owner, 2026-12-15). Any rocket lands on an open launch pad or landing pad (a Moon colony with only a
// launch pad gets its freight); none open: it waits in orbit, one rocket a pad; an idle reusable rocket is taken back to a
// rocket factory for storage and refitted there one model a visit; the factory builds the best model it can pay for (a
// lower one when that's enough); the big settler ship carries 60 and half as much again; a stalled load leaves after 75 s;
// stations go round planets, never moons; a hand-flown rocket with settlers that reaches the Moon founds a colony where
// you tap, with the rocket as its tower (saved). Usage: node r167rockets.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await page.goto(`http://localhost:${port}/?seed=4242`);
await page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
const res = await page.evaluate(async () => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  G.stopSaving(); E('tutEnd()'); E('CUT.on && cutEnd()'); E('game.started = true');
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const A = G.activeCountry();
  for (const t of ['wheel', 'rocketry', 'electricity', 'spaceflight', 'reusable', 'domes', 'computing']) G.completeTech(t, true);
  const fill = C => { for (const r of ['iron', 'stone', 'oil', 'wood', 'wheat', 'chips', 'silicon', 'cobalt', 'gold']) C.res[r] = 3000; C.people = Math.max(C.people, 300); };
  const spotIn = (C, type, r0 = 3) => { for (let r = r0; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(C.lx) + dx, Math.floor(C.ly) + dy); if (!G.canBuild(i, type) && G.countryAt(i) === C) return i; } return -1; };
  const build = (C, type, r0) => { fill(C); const i = spotIn(C, type, r0); G.tryBuild(i, type); for (let k = 0; k < 900 && G.buildingAt(i) && G.buildingAt(i).site; k++) { fill(C); run(1); } return i; };
  fill(A);
  build(A, 'computer', 4);
  const pi = build(A, 'pad', 3);
  // a colony on the Moon
  const pad = G.buildingAt(pi); pad.rocket = { fuel: 400 }; fill(A);
  G.startColony(pad, 1);
  const M = G.arrays(); let site = -1; for (let r = 0; r < 200 && site < 0; r++) { const i = G.idx(500 + r, 500); if (M.biome[i] === 2 && M.depositOf[i] < 0) site = i; }
  G.pickColonySite(site);
  for (let k = 0; k < 200 && !E('game.mq.length === 0'); k++) { fill(A); run(1); }
  run(40);
  G.viewWorld(1);
  const C2 = G.activeCountry();
  ok('a colony on the Moon', !!C2 && E('WORLD') === 1);
  const mp = build(C2, 'pad', 2);
  ok('the Moon colony has a launch pad and no landing pad', !!G.buildingAt(mp) && !E("byType('lpad').some(b => b.type === 'lpad' && owner[b.i])"));
  G.viewWorld(0);
  // 1) a reusable rocket flying to the Moon's launch pad lands on it (it used to need a landing pad)
  const fly = (id, to, cargo) => E(`game.shuttles.push({ id: ${id}, w: 0, c: ${A.id}, pad: ${pi}, at: ${pi}, state: 'fly', fuel: 0, cargo: ${JSON.stringify(cargo || {})}, people: 0, plan: [{ w: 1, i: ${to}, leg: 'trip', from: 0 }], runs: 0, t: 0, T: 0.05, launchW: 0, launchAt: ${pi}, since: game.time })`);
  fly(901, mp, { wood: 40 });
  run(1);
  const s1 = () => g.shuttles.find(s => s.id === 901), s2 = () => g.shuttles.find(s => s.id === 902);
  ok('it landed on the Moon\'s launch pad', s1() && s1().w === 1 && ['landed', 'docked'].includes(s1().state), s1() && s1().state, s1() && s1().w);
  run(5);
  ok('it is on that pad (docked)', s1() && s1().state === 'docked' && s1().pad === mp, s1() && s1().state);
  // 1/5) a second one to the same pad: no open pad, it waits in orbit
  fly(902, mp, { stone: 30 });
  run(1);
  ok('a second rocket waits in orbit (one rocket a pad)', s2() && s2().state === 'orbit' && s2().orbW === 1, s2() && s2().state);
  ok('it counts as coming to the Moon', E('reuseComing(1)') >= 1);
  // a landing pad goes up there: it comes down on it
  G.viewWorld(1); const ml = build(C2, 'lpad', 4); G.viewWorld(0);
  run(3);
  ok('once a pad is open it lands there', s2() && s2().w === 1 && s2().state !== 'orbit' && s2().state !== 'fly', s2() && s2().state);
  // 2/5) a rocket factory on the Moon: an idle rocket is taken there for storage, and refitted to Mk II there
  G.viewWorld(1); const mf = build(C2, 'rocketfab', 3); fill(C2);
  for (let k = 0; k < 400 && !(s1() && s1().state === 'stored'); k++) { fill(C2); run(1); }
  ok('an idle rocket is taken back to the factory and stored', s1() && s1().state === 'stored' && s1().at === mf, s1() && s1().state);
  for (let k = 0; k < 30 && !(s1() && s1().mk); k++) { fill(C2); run(1); }
  ok('in store it is refitted one model (Mk I to Mk II)', s1() && s1().mk === 1, s1() && s1().mk);
  run(20); fill(C2);
  ok('one model a visit', s1() && s1().mk === 1);
  // the factory card says so
  E(`cardOf = ${mf}; refreshCard(true)`);
  ok('the factory card lists the stored rockets', /stored here/.test(document.getElementById('bc-body').textContent));
  E('showBuildingCard(null)');
  G.viewWorld(0);
  // 4/12) the factory builds the best model it can pay for, or a lower one that's enough
  fill(A);
  ok('with plenty: the best model researched (Mk II)', E(`fabMk(activeCountry())`) === 1, E(`fabMk(activeCountry())`));
  A.res.cobalt = 20; A.res.chips = 15;           // enough for a Mk I only
  ok('short for Mk II: a Mk I when nothing farther is needed', E('fabMk(activeCountry(), 0)') === 0);
  ok('short for Mk II and the trip needs more than a Mk I reaches: it waits', E('fabMk(activeCountry(), 999)') === -1);
  fill(A);
  // 6/11/10) the big settler ship and the stalled-load time
  ok('the big settler ship carries 60 settlers', E('SETTLE.people') === 60);
  ok('and half as much again (Mk I hold 600)', E('settleHold(0)') === 600 && E('settleHold(1)') === 975);
  ok('a stalled load leaves after 75 s', E('STORE.wait') === 75);
  // 9) stations: planets, not moons
  ok('the Moon is a moon, Aries is not', E('isMoonWorld(1)') && !E('isMoonWorld(2)') && !E('isMoonWorld(0)'));
  const q0 = E('game.mq.length'); E("missionAdd({ k: 'station', w: 1 })");
  ok('no station mission round the Moon', E('game.mq.length') === q0);
  E("missionAdd({ k: 'station', w: 2 })");
  ok('a station mission round Aries is allowed', E('game.mq.length') === q0 + 1 && E('game.mq[game.mq.length - 1].w') === 2);
  E('game.mq.pop()');
  // 7) a hand-flown rocket with settlers reaches the Moon and founds a colony with the rocket as its tower
  fill(A); pad.rocket = { fuel: 400 };
  const nC0 = E('onWorld(1, () => game.countries.filter(c => c.alive).length)'), p0 = A.people;
  E(`launchRocket(buildingAt(${pi}))`);
  const f = g.flights[g.flights.length - 1];
  ok('it carries a colony ship\'s settlers and kit, taken at launch', f && f.col && f.col.n === 40 && p0 - A.people === 40, f && f.col);
  E('(() => { const f = game.flights[game.flights.length - 1], p = navPos("moon"); f.x = p[0]; f.y = p[1]; f.vx = 0; f.vy = 0; f.landed = false; f.left = true; })()');
  run(0.2); await new Promise(r => setTimeout(r, 50)); run(0.1);
  ok('reaching the Moon: you tap where it comes down', E('WORLD') === 1 && E('game.colonyPick') && !!E('game.colonyFrom && game.colonyFrom.rk'), E('WORLD'), E('game.colonyPick'));
  const M1 = G.arrays(); let site2 = -1;
  for (let r = 0; r < 300 && site2 < 0; r++) { const i = G.idx(300 + r, 640); if (M1.biome[i] === 2 && M1.depositOf[i] < 0 && !M1.aiOf[i] && !M1.owner[i]) site2 = i; }
  G.pickColonySite(site2);
  run(4);
  const rkS = E("byType('settlement').filter(b => b.type === 'settlement' && b.rk).map(b => b.i)");
  ok('a new colony with the rocket as its tower', rkS.length === 1 && E('game.countries.filter(c => c.alive).length') === nC0 + 1, rkS, E('game.countries.filter(c => c.alive).length'), nC0);
  ok('the tower is saved', E("JSON.stringify(worldSave().buildings || []).includes('\"rk\":1')"));
  E(`cam.x = ${rkS[0]} % W + 0.5; cam.y = Math.floor(${rkS[0]} / W) + 0.5; cam.zoom = 22`);
  document.querySelectorAll('.toast, #notes, .note, #toasts').forEach(el => el.style.display = 'none');
  return { log, bad };
});
for (const l of res.log) console.log(...l);
await page.waitForTimeout(800);
await page.screenshot({ path: '/tmp/r167tower.png' });
console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no errors');
if (errs.length) res.bad.push('errors');
console.log(res.bad.length ? 'FAILED: ' + res.bad.join(', ') : 'ALL OK');
await browser.close();
process.exit(res.bad.length ? 1 : 0);
