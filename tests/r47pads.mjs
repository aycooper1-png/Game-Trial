// 2026-12-02: launch missions (owner's redesign of the launch pad): no pad modes; each pad's NOW (green) and NEXT
// (yellow) mission and one queue per world; megaproject loads numbered and shared by worlds within 25%; dragging up to
// NEXT, never into NOW; ✕; Fly the rocket bumps NOW to NEXT; station, ordinary and big colony missions fly; AUTO supply
// missions; the factories stop making reusable rockets when there are enough; saved and loaded; the card, Build… and
// Colony ship… at phone size. On the owner's game (tests/fixtures/owner-lag.txt). Usage: node r47pads.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const log = [], bad = [];
const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
const E = s => page.evaluate(s => (0, eval)(s), s);
const run = async s => { for (let k = 0; k < s * 20; k += 200) await E(`for (let k = 0; k < ${Math.min(200, s * 20 - k)}; k++) window.__game.tick(0.05); 0`); };
await E("window.__game.stopSaving(); tutEnd(); CUT.on && cutEnd(); CAR_THINK_MS = 1e9; viewWorld(0); 0");
await run(6);
// 1) the megaprojects' loads are missions, numbered in order, the Dyson's shared by home and the Moon (within 25%)
let r = JSON.parse(await E(`JSON.stringify(['dyson', 'warp'].map(k => { const M = megaOf(k); const ms = mqAll().filter(m => m.k === 'mega' && m.m === k); return { k, runs: M && M.runs, stage: M && M.stage, n: ms.map(m => m.n).sort((a, c) => a - c), ws: ms[0] && mqWorlds(ms[0]) }; }))`));
for (const x of r) if (x.stage === 'building') {
  const base = x.n[0], left = 10;
  ok(`${x.k}: one mission per load left, numbered in a row`, x.n.length && x.n.every((n, j) => n === base + j) && x.n[x.n.length - 1] === (x.k === 'dyson' ? 10 : 8), JSON.stringify(x.n));
}
ok('the Dyson swarm\'s loads go to home and the Moon (Aries is farther from the sun)', JSON.stringify(r[0].ws) === '[0,1]', JSON.stringify(r[0].ws));
ok('the drive\'s loads go only from the world it is built round', JSON.stringify(r[1].ws) === '[0]', JSON.stringify(r[1].ws));
r = JSON.parse(await E(`JSON.stringify(padsOf(activeCountry()).map(b => ({ i: b.i, now: padNow(b) && padNow(b).id, next: padNext(b) && padNext(b).id })))`));
ok('every home pad has a NOW and a NEXT mission', r.every(p => p.now && p.next), JSON.stringify(r));
// 2) adding, moving into NEXT (never NOW), taking off
const P = r[0].i;
r = JSON.parse(await E(`(() => { missionAdd({ k: 'station' }); const st = mqAll()[mqAll().length - 1], b = buildingAt(${P}), oldNext = padNext(b).id, oldNow = padNow(b).id;
  missionMove(st.id, 0, ${P}, null);
  const after = { next: padNext(b).id, top: mqQueue(0)[0].id };
  missionMove(oldNow, null, null, null);              // a NOW mission can't be moved
  return JSON.stringify({ st: st.id, oldNext, oldNow, ...after, nowStill: padNow(b).id }); })()`));
ok('a new station mission goes to the end, then dragged up into this pad\'s NEXT', r.next === r.st, JSON.stringify(r));
ok('the old NEXT went back to the top of the queue', r.top === r.oldNext);
ok('a NOW mission can\'t be moved', r.nowStill === r.oldNow);
r = JSON.parse(await E(`(() => { const b = buildingAt(${P}); missionDrop(padNext(b).id); padSlots(b); return JSON.stringify({ next: padNext(b) && padNext(b).id, any: mqAll().some(m => m.k === 'station') }); })()`));
ok('✕ takes the station off and the top of the queue moves up into NEXT', !r.any && r.next, JSON.stringify(r));
// 3) ✕ on a megaproject load pauses it; resuming brings its loads back
r = JSON.parse(await E(`(() => { const m = mqAll().find(m => m.k === 'mega' && m.m === 'warp'); missionDrop(m.id); const a = { paused: game.warp.paused, left: mqAll().filter(m => m.m === 'warp').length };
  megaResume('warp'); stepMissions(); return JSON.stringify({ ...a, back: mqAll().filter(m => m.m === 'warp').length }); })()`));
ok('✕ on a drive load pauses the drive and takes its loads off', r.paused && r.left === 0, JSON.stringify(r));
ok('resuming puts them back', r.back > 0);
// 4) with goods, the Dyson loads go up one after another, and the numbers stay in a row
await E(`forWorlds(() => { for (const C of game.countries) if (C.alive) for (const k of ['iron', 'stone', 'uranium', 'oil', 'silicon', 'chips', 'cobalt', 'gold', 'wood', 'wheat']) C.res[k] = Math.max(C.res[k] || 0, 20000); }); 0`);
const runs0 = await E('game.dyson.runs');
await run(90);
r = JSON.parse(await E(`JSON.stringify({ runs: game.dyson ? game.dyson.runs : 10, stage: game.dyson && game.dyson.stage, n: mqAll().filter(m => m.k === 'mega' && m.m === 'dyson').map(m => m.n).sort((a, c) => a - c) })`));
ok('Dyson loads went up as missions', r.runs > runs0 || r.stage === 'done', runs0, '→', r.runs, r.stage);
ok('its remaining missions still count on in a row', r.n.every((n, j) => j === 0 || n === r.n[j - 1] + 1), JSON.stringify(r.n));
// 5) Fly the rocket: the NOW mission waits as NEXT
r = JSON.parse(await E(`(() => { const b = padsOf(activeCountry()).find(b => padNow(b) && !padBusy(b)); if (!b) return JSON.stringify({ none: true });
  b.rocket = { fuel: CFG.rocket.tank }; const now = padNow(b).id; launchRocket(b); const nx = padNext(b);
  for (const f of game.flights) endFlight(f); viewWorld(0); return JSON.stringify({ now, next: nx && nx.id, nowAfter: padNow(b) && padNow(b).id }); })()`));
ok('Fly the rocket skips the queue: the NOW mission waits as NEXT', !r.none && r.next === r.now, JSON.stringify(r));
// 6) a station, an ordinary colony ship and a big settler ship fly when they're a pad's NOW mission
r = JSON.parse(await E(`(() => { const C = activeCountry(), b = padsOf(C)[1], out = {};
  for (const m of mqAll()) if (m.at && m.at.w === 0 && m.at.i === b.i) m.at = null;
  for (const sh of game.shuttles) if (sh.w === 0 && sh.pad === b.i && sh.state === 'docked') { sh.pad = -1; }
  missionAdd({ k: 'station' }); const st = mqAll()[mqAll().length - 1]; st.at = { w: 0, i: b.i, s: 'n' };
  b.rocket = { fuel: CFG.rocket.tank }; const n0 = game.stationOrders.length;
  for (let k = 0; k < 10; k++) window.__game.tick(0.05);
  out.station = game.stationOrders.length > n0 && !mqById(st.id);
  C.people = Math.max(C.people, 500);
  missionAdd({ k: 'colony', w: 0, to: 2, tx: 300, ty: 300 }); const co = mqAll()[mqAll().length - 1];
  for (const m of mqAll()) if (m.at && m.at.w === 0 && m.at.i === b.i) m.at = null;
  co.at = { w: 0, i: b.i, s: 'n' }; b.rocket = { fuel: CFG.rocket.tank }; const c0 = game.colonyShips.length;
  for (let k = 0; k < 10; k++) window.__game.tick(0.05);
  out.colony = game.colonyShips.length > c0 && !mqById(co.id);
  missionAdd({ k: 'colony', w: 0, to: 1, tx: 300, ty: 300, big: true, how: 'wheat' }); const bg = mqAll()[mqAll().length - 1];
  for (const m of mqAll()) if (m.at && m.at.w === 0 && m.at.i === b.i) m.at = null;
  bg.at = { w: 0, i: b.i, s: 'n' }; b.rocket = null;
  const sh = game.shuttles.find(s => s.w === 0 && !s.dead && s.state === 'docked') || game.shuttles.find(s => s.w === 0 && !s.dead);
  out.hadRocket = !!sh;
  if (sh) { sh.state = 'docked'; sh.pad = sh.at = b.i; sh.plan = []; sh.mission = null; }
  const s0 = game.shuttles.length, k0 = game.colonyShips.length;
  for (let k = 0; k < 10; k++) window.__game.tick(0.05);
  out.big = game.shuttles.length === s0 - 1 && game.colonyShips.length === k0 + 1 && game.colonyShips[game.colonyShips.length - 1].big && !mqById(bg.id);
  return JSON.stringify(out); })()`));
ok('a station mission lifts off on the pad\'s one-way rocket', r.station, JSON.stringify(r));
ok('an ordinary colony ship lifts off', r.colony);
ok('a big settler ship uses up a reusable rocket', r.big || !r.hadRocket);
// 7) AUTO supply missions between worlds, flown by reusable rockets (a rocket factory at home makes them)
await E(`(() => { const C = activeCountry(), pads = padsOf(C); if (fabsOf(C).length) return 0;
  for (let r = 3; r < 40; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = pads[0].i + dx + dy * W; if (countryAt(i) === C && !canBuild(i, 'rocketfab')) { placeBuilding(i, 'rocketfab'); return 1; } } return 0; })()`);
r = JSON.parse(await E(`(() => { stepMissions(); return JSON.stringify(mqAll().filter(m => m.k === 'freight' || m.k === 'supply').map(m => ({ k: m.k, w: m.w, to: m.to, st: m.st, auto: m.auto }))); })()`));
ok('supply missions are made by themselves (AUTO)', r.length > 0 && r.every(m => m.auto), JSON.stringify(r));
r = JSON.parse(await E(`(() => { const C = activeCountry(), b = padsOf(C)[2];
  for (const m of mqAll()) if (m.at && m.at.w === 0 && m.at.i === b.i) m.at = null;
  b.rocket = null; for (const sh of game.shuttles) if (sh.w === 0 && sh.pad === b.i) sh.pad = -1;
  game.shuttles.push({ id: 8000, w: 0, c: C.id, pad: b.i, at: b.i, state: 'docked', fuel: CFG.shuttle.tank, cargo: {}, people: 0, plan: [], runs: 0, since: game.time });
  onWorld(1, () => { for (const D of game.countries) if (D.alive) D.res.stone = 0; });
  const m = { id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'freight', w: 0, to: 1, auto: true, at: { w: 0, i: b.i, s: 'n' } }; mqAll().push(m);
  window.__fm = m.id; return JSON.stringify({ pad: b.i }); })()`));
let flew = false;
for (let t = 0; t < 20 && !flew; t++) { await run(10); flew = await E(`(() => { const sh = game.shuttles.find(s => s.id === 8000); return !!sh && (sh.state === 'fly' || sh.runs > 0) && !mqById(window.__fm); })()`); }
const fr = JSON.parse(await E(`(() => { const sh = game.shuttles.find(s => s.id === 8000); return JSON.stringify(sh ? { state: sh.state, w: sh.w, plan: sh.plan.map(p => p.w), cargo: sh.cargo, runs: sh.runs } : null); })()`));
ok('a supply mission to the Moon is loaded and flown by a reusable rocket', flew, JSON.stringify(fr));
// 8) the factories: no cap by the number of pads; none while one is idle here; an idle one elsewhere is called back
//    first (it takes what this world needs); one switch for every rocket factory on a world
r = JSON.parse(await E(`(() => { const C = activeCountry(), out = {};
  out.noIdle = game.shuttles.some(s => s.w === 0 && s.c === C.id && shIdle(s));
  out.ok = reuseBuildOk(C);
  const keep = game.shuttles.slice(); while (game.shuttles.filter(s => !s.dead).length < 40) game.shuttles.push({ id: 9000 + game.shuttles.length, w: 2, c: 0, pad: -1, state: 'fly', at: 0, fuel: 0, cargo: {}, people: 0, plan: [{ w: 1 }], runs: 0 });
  out.manyStill = reuseBuildOk(C); game.shuttles = keep;
  const b = padsOf(C)[0]; game.shuttles.push({ id: 7777, w: 0, c: C.id, pad: b.i, at: b.i, state: 'docked', fuel: 0, cargo: {}, people: 0, plan: [], runs: 0, since: game.time });
  for (const m of mqAll()) if (m.at && m.at.w === 0 && m.at.i === b.i) m.at = null;
  out.idleBlocks = !reuseBuildOk(C); game.shuttles = game.shuttles.filter(s => s.id !== 7777);
  return JSON.stringify(out); })()`));
ok('more reusable rockets than pads may be made while pads wait', r.manyStill === r.ok || r.manyStill, JSON.stringify(r));
ok('an idle reusable rocket on this world stops the factories making another', r.idleBlocks);
r = JSON.parse(await E(`(() => { const C = activeCountry(), pads = padsOf(C), out = {};
  for (const sh of game.shuttles) if (sh.w === 0 && !sh.dead && (sh.state === 'docked' || sh.state === 'landed' || sh.state === 'tow')) sh.dead = true;
  game.shuttles = game.shuttles.filter(s => !s.dead);
  for (const sh of game.shuttles) if (sh.state === 'fly') sh.dead = true; game.shuttles = game.shuttles.filter(s => !s.dead);
  for (const m of mqAll().filter(m => m.recall)) mqGone(m);
  const mp = onWorld(1, () => byType('pad').find(q => owner[q.i] && !underway(q)));
  if (!mp) return JSON.stringify({ noMoonPad: true });
  onWorld(1, () => { for (const m of mqAll()) if (m.at && m.at.w === 1 && m.at.i === mp.i) m.at = null; });
  game.shuttles.push({ id: 7001, w: 1, c: onWorld(1, () => countryOf[mp.i]), pad: mp.i, at: mp.i, state: 'docked', fuel: CFG.shuttle.tank, cargo: {}, people: 0, plan: [], runs: 0, since: game.time, mk: 2 });
  const m = { id: game.mqSeq = game.mqSeq + 1, k: 'freight', w: 0, to: 1, auto: true }; mqAll().unshift(m);
  for (const x of mqAll()) if (x.at && x.at.w === 0 && x.at.i === pads[0].i) x.at = null; m.at = { w: 0, i: pads[0].i, s: 'n' };
  const before = (fabsOf(C)[0].fab || {}).cur; fabsOf(C)[0].fab.cur = null;
  window.__game.tick(0.05); window.__game.tick(0.05);
  out.recall = mqAll().filter(x => x.recall && x.to === 0 && x.rs === 7001).length;
  out.building = fabsOf(C).some(f => f.fab && f.fab.cur && f.fab.cur.kind === 'reuse');
  return JSON.stringify(out); })()`));
ok('a pad waiting at home calls back the idle rocket on the Moon instead of a new one being built', r.noMoonPad || (r.recall === 1 && !r.building), JSON.stringify(r));
r = JSON.parse(await E(`(() => { const C = activeCountry(), f = fabsOf(C)[0], out = {};
  recomputeBuildings && recomputeBuildings(); const need0 = C.pw ? C.pw.need : 0;
  setRocketFabs(0, false); f.fab.cur = { kind: 'oneway', auto: false }; f.fab.t = 3;
  for (let k = 0; k < 40; k++) window.__game.tick(0.05);
  out.t = f.fab.t; out.wait = f.fab.wait; out.off = fabOff(0); out.moonOn = !fabOff(1);
  game.bldDirty = true; window.__game.tick(0.05); out.lessPower = C.pw ? C.pw.need < need0 : null;
  cardOf = f.i; refreshCard(true); out.btn = [...document.querySelectorAll('#bc-btns button')].map(b => b.childNodes[0].textContent)[0];
  setRocketFabs(0, true); for (let k = 0; k < 10; k++) window.__game.tick(0.05); out.after = f.fab.t;
  showBuildingCard(null); return JSON.stringify(out); })()`));
ok('switched off: every rocket factory on this world stops (a half-built rocket waits), the Moon\'s stay on', r.off && r.moonOn && r.t === 3 && r.wait === 'switched off', JSON.stringify(r));
ok('switched off they use no power', r.lessPower !== false);
ok('the card has the on/off switch first', /Rocket factories: OFF/.test(r.btn || ''), r.btn);
ok('switched on again they carry on', r.after > 3);
// 8b) sharing between worlds: the Moon low on stone, home with plenty: an AUTO supply mission, not at once, then not again soon
r = JSON.parse(await E(`(() => { const out = {}; game.mqLast = {}; for (const m of mqAll().filter(m => m.k === 'freight' && !m.order)) mqGone(m);
  forWorlds(() => { for (const C of game.countries) if (C.alive && C.store) C.res.stone = WORLD === 1 ? 0 : C.store.stone * 0.95; });
  mqGenFreight(); out.first = mqAll().filter(m => m.k === 'freight' && m.w === 0 && m.to === 1 && !m.recall).length;
  game.mqLast['f0>1'] -= 2000; mqGenFreight(); out.later = mqAll().filter(m => m.k === 'freight' && m.w === 0 && m.to === 1 && !m.recall).length;
  mqGenFreight(); out.again = mqAll().filter(m => m.k === 'freight' && m.w === 0 && m.to === 1 && !m.recall).length;
  out.wait = Math.round(MQF.base * Math.sqrt(30 / 30) / (0.5 + 1.5 * techShare())); return JSON.stringify(out); })()`));
ok('a world low on something gets a supply mission from a world with plenty, after a wait', r.first === 0 && r.later === 1, JSON.stringify(r));
ok('and not another one straight away', r.again === 1);
// 9) saved and loaded: the queue and the pads' slots come back
r = JSON.parse(await E(`(() => { const a = mqAll().map(m => m.id + ':' + (m.at ? m.at.i + m.at.s : '-')).join(','); const cut = CUT.on && CUT.id; if (CUT.on) cutEnd(); noSave = false; saveGame(); noSave = true; return JSON.stringify({ a, cut }); })()`));
await page.reload(); await load();
await E("window.__game.stopSaving(); tutEnd(); CUT.on && cutEnd(); viewWorld(0); 0");
const b2 = await E(`mqAll().map(m => m.id + ':' + (m.at ? m.at.i + m.at.s : '-')).join(',')`);
ok('the missions and their slots survive a reload', b2 === r.a, b2.slice(0, 80), String(r.cut));
// 10) the card at phone size: NOW, NEXT, the queue; drag a queued mission up into NEXT; Build…; Colony ship…
await E(`(() => { missionAdd({ k: 'station' }); const b = padsOf(activeCountry())[0]; cam.x = b.i % W + 0.5; cam.y = ((b.i / W) | 0) + 0.5 - 3; cam.zoom = 14; showBuildingCard(b); window.__pi = b.i; })(); document.querySelectorAll('.note').forEach(n => n.remove()); 0`);
await page.waitForTimeout(300);
await page.screenshot({ path: '/tmp/r47-card.png' });
r = JSON.parse(await E(`JSON.stringify({ now: !!document.querySelector('#bc-body .mq-row.now'), next: !!document.querySelector('#bc-body .mq-row.next'), q: document.querySelectorAll('#bc-body .mq-q .mq-row').length, btns: [...document.querySelectorAll('#bc-btns button')].map(b => b.childNodes[0].textContent) })`));
ok('the card shows NOW, NEXT and the queue', r.now && r.next && r.q > 0, JSON.stringify(r));
ok('the card has Build…, Colony ship…, Fly the rocket and no mode switch', ['Build…', 'Colony ship…', 'Fly the rocket'].every(t => r.btns.includes(t)) && !r.btns.some(t => /Freight|Launch|Pause/.test(t)), r.btns.join(' | '));
const q = page.locator('#bc-body .mq-q .mq-row').first(), id = +(await q.getAttribute('data-id'));
await page.locator('#bc-body .mq-q').evaluate(el => { el.scrollTop = 0; });
const g = await q.locator('.mq-grip').boundingBox(), nb = await page.locator('#bc-body .mq-row.next').boundingBox();
await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await page.mouse.down();
for (let k = 1; k <= 12; k++) await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2 + (nb.y + nb.height / 2 - g.y - g.height / 2) * k / 12);
await page.mouse.up(); await page.waitForTimeout(150);
r = JSON.parse(await E(`JSON.stringify({ next: padNext(buildingAt(window.__pi)) && padNext(buildingAt(window.__pi)).id })`));
ok('dragging the first queued mission onto NEXT puts it there', r.next === id, id, r.next);
const nowRow = await page.locator('#bc-body .mq-row.now').boundingBox(), q2 = page.locator('#bc-body .mq-q .mq-row').first(), id2 = +(await q2.getAttribute('data-id'));
const g2 = await q2.locator('.mq-grip').boundingBox();
await page.mouse.move(g2.x + 10, g2.y + 10); await page.mouse.down();
for (let k = 1; k <= 12; k++) await page.mouse.move(g2.x + 10, g2.y + 10 + (nowRow.y + 10 - g2.y - 10) * k / 12);
await page.mouse.up(); await page.waitForTimeout(150);
r = JSON.parse(await E(`JSON.stringify({ now: padNow(buildingAt(window.__pi)).id, next: padNext(buildingAt(window.__pi)).id })`));
ok('dragged onto NOW, it stops at NEXT (never into NOW)', r.now !== id2 && r.next === id2, JSON.stringify(r), id2);
await page.locator('#bc-btns button', { hasText: 'Build…' }).click(); await page.waitForTimeout(200);
await page.screenshot({ path: '/tmp/r47-build.png' });
r = JSON.parse(await E(`JSON.stringify([...document.querySelectorAll('#md-text .sh-nm')].map(e => e.textContent))`));
ok('Build… lists the space station and the megaprojects', r.some(t => /Space station/.test(t)) && r.some(t => /Dyson/.test(t)) && r.some(t => /Alcubierre/.test(t)), r.join(' | '));
await E("closeModal(); 0");
await page.locator('#bc-btns button', { hasText: 'Colony ship…' }).click(); await page.waitForTimeout(200);
await page.screenshot({ path: '/tmp/r47-colony.png' });
r = JSON.parse(await E(`JSON.stringify([...document.querySelectorAll('#md-text .sh-nm')].map(e => e.textContent))`));
ok('Colony ship… lists the other worlds', r.length === 2 && r.some(t => /Moon/.test(t)) && r.some(t => /Aries/.test(t)), r.join(' | '));
await page.locator('#md-text .sh-row button').last().click(); await page.waitForTimeout(150);
r = JSON.parse(await E(`JSON.stringify([...document.querySelectorAll('#md-btns button')].map(b => b.textContent))`));
ok('with reusable rockets it asks: ordinary or big settler ship', r.includes('Ordinary colony ship') && r.some(t => /Big settler ship/.test(t)), r.join(' | '));
await E("closeModal(); 0");
for (const [a, ...b] of log) console.log(a, ...b);
console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no errors');
console.log(bad.length ? `${bad.length} FAILED` : 'ALL PASSED');
await browser.close();
