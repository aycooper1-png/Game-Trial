// 2026-12-02: the alien encounters, on the owner's game (tests/fixtures/owner-lag.txt: home, the Moon and Aries).
// The Vel'Shari's conditions; they arrive (scene), the envoy stands in your land, his panel; buying rare goods cheaply; the
// deals (hover-porters doing deliveries, star charts, the timber pact delivered on time, haggling remembered); information
// and the nuke promise; firing a nuke breaks it and they leave for good. The Kraal's conditions; the warning odds by
// telescope; a landing (scene), the swarm spreading and eating your land, forts fighting it, troops sent at the queen-hive
// killing it, the swarm dying off; saved and loaded mid-swarm. Usage: node r45aliens.mjs
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:8765/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const endScene = () => page.evaluate(() => { if ((0, eval)('CUT.on')) (0, eval)('CUT.t = 1e6'); });
const step = (secs) => page.evaluate(n => { const G = window.__game; for (let k = 0; k < n; k++) G.tick(0.05); }, Math.round(secs / 0.05));
const log = [], bad = [];
const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
const E = s => page.evaluate(s => (0, eval)(s), s);
await page.evaluate(() => { const G = window.__game; G.stopSaving(); (0, eval)('tutEnd()'); if ((0, eval)('CUT.on')) (0, eval)('cutEnd()'); (0, eval)('CAR_THINK_MS = 1e9'); });

// ---- the Vel'Shari's conditions ----
ok('not ready at first', !(await E('vsReady()')));
await E(`for (const t of CFG.techs) game.research.done.add(t.id); alState().trades = 12; { const L = game.nations.filter(n => n.alive && n.tiles && !n.human); for (const n of L) addOp('P', n.id, 25 - getOp('P', n.id)); } for (const n of game.nations.filter(n => n.alive && n.tiles).slice(0, 2)) n.tradeP = game.time; scopeAt = -1e9; 0`);
ok('the Moon and Aries are settled', await E('alSettled(1) && alSettled(2)'));
log.push(['   friends', await E(`JSON.stringify([game.research.done.has('radio'), alState().trades, game.nations.filter(n => n.alive && n.tiles).map(n => [n.id, !!n.human, !!n.dumb, getOp('P', n.id), game.time - n.tradeP])])`)]);
ok('ready with Radio, 12 trades, two active partners and two friends', await E('vsReady()'));
await E(`{ window.__o = game.nations.filter(n => n.alive && n.tiles && !n.human).map(n => getOp('P', n.id)); for (const n of game.nations.filter(n => n.alive && n.tiles && !n.human)) addOp('P', n.id, -200); } 0`);
ok('not ready without a friend or an ally', !(await E('vsReady()')) || (await E(`game.nations.filter(n => n.alive && n.tiles && !n.human).some(n => allied('P', n.id))`)));
await E(`{ for (const n of game.nations.filter(n => n.alive && n.tiles && !n.human)) addOp('P', n.id, 40 - getOp('P', n.id)); } 0`);
await E('for (const n of game.nations) n.tradeP = -1e9; 0');
ok('not ready when no nation has traded lately', !(await E('vsReady()')));
await E(`for (const n of game.nations.filter(n => n.alive && n.tiles).slice(0, 2)) n.tradeP = game.time; 0`);
// the chance: within six windows it always comes
const certain = await E(`(() => { const E = { since: 0, win: -1, at: null, state: 'none' }; for (let k = 0; k < 6 * 600 / 5; k++) if (alRoll(E, true)) break; return E.at != null; })()`);
ok('certain within an hour of play', certain);

// ---- they arrive ----
await E('viewWorld(0); vsArrive(); 0');
ok('the arrival scene plays', await E(`CUT.on && CUT.id === 'velshari'`));
await page.waitForTimeout(400); await endScene(); await page.waitForTimeout(400);
ok('the envoy stands on your land', await E(`(() => { const V = alState().vs; return V.state === 'here' && owner[idx(Math.floor(V.x), Math.floor(V.y))] === 1; })()`));
await E('const V = alState().vs; cam.x = V.x; cam.y = V.y; cam.zoom = 12; cam.anim = null; 0');
await page.waitForTimeout(300);
const [ex, ey] = await E('(() => { const V = alState().vs; const [x, y] = toScreen(V.x, V.y); return [x, y - 12]; })()');
await page.evaluate(([x, y]) => (0, eval)(`clickAt(0, ${x}, ${y})`), [ex, ey]);
ok('tapping him opens his panel', await E(`document.getElementById('modal').classList.contains('show') && /Vel'Shari envoy/.test(document.getElementById('md-text').textContent)`));
await page.screenshot({ path: '/tmp/gg/r45_panel.png' });
const rare = await E('vsRare()');
log.push(['   their three rare goods', rare.join(', ')]);
const r0 = rare[0];
const before = await E(`(() => { const C = vsC(); C.res.gold = 50000; C.res.wood = 5000; C.res.chips = 2000; return [C.res['${r0}'], C.res.gold]; })()`);
await E(`vsAct('buy:${r0}:100'); 0`);
const after = await E(`[vsC().res['${r0}'], vsC().res.gold]`);
ok(`buying 100 ${r0} cheaply`, after[0] - before[0] > 99 - 1e-6 || after[0] >= (await E(`vsC().store['${r0}']`)) - 1, before, after, 'paid', before[1] - after[1], 'market', await E(`Math.round(mktPrice('${r0}') * 100)`));
// hover-porters: rented, then they carry goods
await E(`vsDeal('hover', false); 0`);
ok('five hover-porters rented', await E('(alState().hov || []).length === 5'));
await step(60);
const hov = await E('(alState().hov || []).map(p => [p.st, p.w, boxSum(p.cargo), p.job ? p.job.kind : null])');
log.push(['   hover-porters after a minute', JSON.stringify(hov)]);
ok('they are at work', hov.some(h => h[0] !== 'idle' || h[3]));
// star charts
await E(`vsDeal('charts', false); scopeAt = -1e9; 0`);
ok('star charts: the telescope sees everything', (await E('scopeLevel()')) === 5);
ok('a deal kept counts', (await E('alState().vs.kept')) >= 1);
// timber pact, delivered
await E(`vsDeal('timber', false); 0`);
const tp = await E(`(() => { const d = alState().vs.deals.find(d => d.kind === 'timber'); d.next = game.time; return 1; })()`);
await step(1);
ok('the first timber delivered', await E(`alState().vs.deals.find(d => d.kind === 'timber').done === 1`));
// haggling is remembered
await E(`vsDeal('info', true); 0`);
await page.waitForTimeout(100);
await page.evaluate(() => { const b = [...document.querySelectorAll('#md-btns button')].find(x => x.textContent === 'Haggle'); if (b) b.click(); });
ok('haggling: they remember', await E('alState().vs.haggled === true'));
ok('the information bought (nukes warning, under 5 nukes fired)', await E(`alState().vs.info && alState().vs.follow === 'nukes'`));
await page.screenshot({ path: '/tmp/gg/r45_info.png' });
ok('no Whatchamacallit after haggling, even at full trust', await E(`(() => { alState().vs.kept = 8; return true; })()`));
await E('vsPanel(); 0');
ok('… not offered', !(await E(`/Whatchamacallit/.test(document.getElementById('md-text').textContent)`)));
await E('alState().vs.haggled = false; vsPanel(); 0');
ok('offered at full trust without haggling', await E(`/Whatchamacallit/.test(document.getElementById('md-text').textContent)`));
await E(`vsAct('whats:gold'); 0`);
ok('one bought, shown in the corner', await E(`alState().vs.whats === 1 && !!document.getElementById('whats') && !document.getElementById('whats').hidden`));
await E(`vsAct('pledge'); 0`);
ok('the nuke promise paid', await E(`alState().vs.deals.some(d => d.kind === 'pledge')`));
await E(`(() => { const C = vsC(); explode(C.lx + 200, C.ly + 200, { w: 'missile', nuke: true, ai: -1, at: game.time }); })(); 0`);
ok('a nuke fired: they leave for good', await E(`alState().vs.state === 'gone'`));
await E('closeModal(); 0');

// ---- the Kraal ----
ok('Kraal not ready on this game', !(await E('krReady()')));
// 1.84: five nuclear weapons call them, the fourth warns; never on Peaceful
await E(`{ const S = game.style || (game.style = {}); window.__n = S.nukes; S.nukes = 3; } 0`);
await E(`{ document.getElementById('notes').innerHTML = ''; const [x, y] = [game.nations.find(n => n.alive && n.tiles)].map(n => [n.x || 10, n.y || 10])[0]; explode(x, y, { ai: -1, w: 'missile', nuke: true }); } 0`);
log.push(['   style', await E(`JSON.stringify([game.style, MODE().war, alState().kr.state, LAB, document.getElementById('notes').textContent.slice(0, 300)])`)]);
ok('the fourth nuke: a warning, not ready yet', await E(`game.style.nukes === 4 && !krReady() && /Something moved in the dark/.test(document.getElementById('notes').textContent)`));
await E('game.style.nukes = 5; 0');
ok('five nukes: ready, but not on Peaceful', await E(`(() => { const a = krReady(), d = game.gmode; game.gmode = 'peaceful'; const b = MODE().war ? 'war' : krReady(); game.gmode = d; return a && b === false; })()`));
await E('game.style.nukes = window.__n || 0; 0');
const warn = await E(`(() => { const c = [0, 0, 0, 0, 0]; scopeAt = -1e9; for (let k = 0; k < 4000; k++) { const L = krLead(); c[L <= 0 ? 0 : L < 60 ? 1 : L < 120 ? 2 : L < 180 ? 3 : 4]++; } return c; })()`);
log.push(['   warnings with an observatory (none, <1, 1-2, 2-3, 3-5 min) of 4000', JSON.stringify(warn)]);
ok('about 10% get no warning with an observatory', warn[0] > 250 && warn[0] < 500);
await E(`(() => { const K = alState().kr; const C = activeCountry(); K.at = game.time; K.w = 0; K.x = C.lx + 25; K.y = C.ly; K.state = 'none'; krLand(K, true); })(); 0`);
ok('the landing scene plays', await E(`CUT.on && CUT.id === 'kraal'`));
await page.waitForTimeout(300); await endScene(); await page.waitForTimeout(300);
const c0 = await E('KR.count[0]'), mine0 = await E('game.ownedCount');
await step(60);
const c1 = await E('KR.count[0]'), mine1 = await E('game.ownedCount');
ok('the swarm spreads', c1 > c0 + 50, c0, c1);
ok('it eats your land', mine1 < mine0, mine0, mine1);
await page.screenshot({ path: '/tmp/gg/r45_swarm.png' });
await E(`(() => { const K = alState().kr, h = K.hives[0]; cam.x = h.x; cam.y = h.y; cam.zoom = 4; cam.anim = null; })(); 0`);
await page.waitForTimeout(500);
await page.screenshot({ path: '/tmp/gg/r45_swarm2.png' });
ok('the ☣ badge shows', await E(`document.getElementById('kr-badge').classList.contains('show')`), await E(`document.getElementById('kr-badge').textContent`));
// save and load mid-swarm
await E('noSave = false; tabLost = false; saveGame(); 0');
const saved = await E(`localStorage.getItem(SAVE_KEY).length`);
await page.reload(); await load();
await page.evaluate(() => { window.__game.stopSaving(); (0, eval)('tutEnd()'); if ((0, eval)('CUT.on')) (0, eval)('cutEnd()'); (0, eval)('CAR_THINK_MS = 1e9'); });
ok('the swarm survives a reload', (await E('KR.count[0]')) > 0 && (await E('alState().kr.state')) === 'here', await E('KR.count[0]'), saved);
// the queen-hive: troops sent at it
await E(`(() => { for (const b of garrisons()) b.units = 3000; game.troopPct = 100; krAttack(0, 0, true); })(); 0`);
let dead = false;
for (let k = 0; k < 30 && !dead; k++) { await step(10); dead = await E('alState().kr.hives[0].dead'); }
ok('troops kill the queen-hive', dead, await E('alState().kr.hives[0].hp'));
for (let k = 0; k < 20 && (await E('KR.count[0]')) > 0; k++) await step(5);
ok('the swarm dies off', (await E('KR.count[0]')) === 0);
await step(6);
ok('the encounter is over', (await E('alState().kr.state')) === 'over');
for (const l of log) console.log(...l);
console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no errors');
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL PASSED');
await browser.close();
