// 1.65: the realm's events (owner, 2026-12-14). In the test lab "realm" (lab.html → Your people): the hidden mood is kept,
// each event fires with its banner and its effect, the statues stand; then on the owner's game
// (tests/fixtures/owner-dec06.txt) the mood and a statue survive a save and a reload, and nothing breaks over a minute of
// play. Pictures: /tmp/r165-statues.png.   Usage: node r165realm.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const E = s => p.evaluate(s => (0, eval)(s), s);
const notes = () => p.evaluate(() => [...document.querySelectorAll('#notes .note')].map(n => n.innerText.replace(/\s+/g, ' ')).join(' | '));
await p.goto(`http://localhost:${port}/?lab=realm`); await load();
await p.waitForTimeout(6000);
ok(await E('!!activeCountry().realm && activeCountry().realm.m > 0'), 'the territory has a mood', await E('activeCountry().realm && Math.round(activeCountry().realm.m)'));
// 1 golden age
await E('{ const C = activeCountry(); realmGolden(C, realmOf(C)); }');
ok((await notes()).includes('Golden Age'), 'a golden age is announced');
ok(await E('Math.abs(realmGoldK(activeCountry()) - 1.1) < 1e-9 && Math.abs(realmGrowK(activeCountry()) - 1.1) < 1e-9'), 'it brings 10% more gold and faster growth');
// 3 festival
await E('{ const C = activeCountry(); realmFestival(C, realmOf(C)); }');
ok((await notes()).includes('harvest festival') && await E('realmGrowK(activeCountry()) > 1.2'), 'a harvest festival speeds growth');
// 2 triumph
const s0 = await E('yourStrength()');
await E('labTriumph(false)');
ok((await notes()).includes('Triumph') && await E('realmAtkK()') > 1.1 && await E('realmFearK()') > 1.2, 'a triumph: troops fight harder, nations think twice', [s0, await E('realmFearK()')]);
await E('labTriumph(true)');
ok(await E("game.buildings.some(b => b.type === 'statue2' || b.type === 'statue3')"), 'a great triumph raises a statue');
// 6 every statue
await E("STATUE_TYPES.forEach(k => realmStatue(k, activeCountry(), 'a test', CFG.buildings[k].desc))");
const st = await E("STATUE_TYPES.filter(k => game.buildings.some(b => b.type === k)).length");
ok(st === 7, 'all seven statues stand', st);
ok(await E("bmTypes().every(t => !/^statue/.test(t))"), 'statues are never in the Build menu');
await E("{ const s = game.buildings.filter(b => /^statue/.test(b.type)); const x = s.reduce((a, b) => a + b.i % W, 0) / s.length, y = s.reduce((a, b) => a + ((b.i / W) | 0), 0) / s.length; cam.anim = null; cam.x = x + 0.5; cam.y = y + 0.5; cam.zoom = 14; document.querySelectorAll('#notes .note').forEach(n => n.remove()); const mb = document.querySelector('#modal.show button'); if (mb) mb.click(); }");
await p.waitForTimeout(900);
await p.screenshot({ path: '/tmp/r165-statues.png' });
// 4 jubilee
await E("realmG().jub = 0; activeCountry().res.gold = 2000");
await p.waitForTimeout(3500);
const jub = await p.$('#notes .note button.go');
ok(!!jub && (await notes()).includes('jubilee'), 'a jubilee offer comes');
if (jub) { const g0 = await E('activeCountry().res.gold'); await jub.evaluate(el => el.click()); await p.waitForTimeout(300); ok((await E('activeCountry().res.gold')) < g0, 'holding the feast costs gold'); }
// 19 petition
await E("{ const G = realmG(); G.pet = null; G.petAt = 0; activeCountry().res.wheat = 10; }");
await p.waitForFunction(() => (0, eval)('!!realmG().pet'), null, { timeout: 30000, polling: 500 }).catch(() => {});
ok(await E('!!realmG().pet'), 'a petition comes', await E('realmG().pet && realmG().pet.k'));
// 10 strike: dearer, and much rarer when things are good
await E("evRun('strike', activeCountry(), {})");
const sk = await notes();
ok(/Pay (\d+) gold/.test(sk) && +sk.match(/Pay (\d+) gold/)[1] >= 120, 'the strike costs more', sk.match(/Pay (\d+) gold/));
const k = await E("{ const C = activeCountry(), R = realmOf(C), keep = [C.res.gold, R.busy, R.m]; C.res.gold = 2000; R.busy = 0.3; R.m = 80; const good = strikeK(C); C.res.gold = 10; R.busy = 0.95; R.m = 40; const badK = strikeK(C); [C.res.gold, R.busy, R.m] = keep; [good, badK] }");
ok(k[0] < 0.1 && k[1] > 2, 'a strike is far likelier when gold is short and work hard', k);
// 17 deserters, 5 Peaceful
await E("{ const C = activeCountry(); labPlace(C, 'fort', 4, 10); const g = garrisons().find(q => countryAt(q.i) === C); if (g) g.units = 50; }");
const u0 = await E("garrisons().filter(g => countryAt(g.i) === activeCountry()).reduce((a, g) => a + (g.units || 0), 0)");
const hungry = mode => E(`{ game.gmode = '${mode}'; const C = activeCountry(), R = realmOf(C), G = realmG(); G.mSum = 0; G.mN = 0; C.hungry = true; R.hungT = 200; R.desT = -1e9; realmTerritory(C, 2, G, 0.5, 0); C.hungry = false; }`);
await hungry('peaceful');
const u1 = await E("garrisons().filter(g => countryAt(g.i) === activeCountry()).reduce((a, g) => a + (g.units || 0), 0)");
ok(u1 < u0, 'on Peaceful hungry troops still desert (your own doing)', [u0, u1]);
await hungry('normal');
const u2 = await E("garrisons().filter(g => countryAt(g.i) === activeCountry()).reduce((a, g) => a + (g.units || 0), 0)");
ok(u2 < u1, 'hungry troops desert, a few at a time', [u1, u2]);
// 8 loyal volunteers
const vv = await E("(() => { const C = activeCountry(), g = garrisons().find(q => countryAt(q.i) === C), n = game.nations.find(q => q.alive) || game.nations[0]; if (!g || !n) return null; const u = g.units; realmOf(C).m = 90; n.war0 = { at: game.time }; game.raids.push({ n: n.id, budget: 1, start: 1, work: 0, tx: g.i % W, ty: (g.i / W) | 0, lx: g.i % W, ly: (g.i / W) | 0, dom: C.id }); realmRealm(2, realmG()); const r = [u, g.units]; game.raids.pop(); return r; })()");
ok(vv && vv[1] > vv[0], 'loyal volunteers join the fort when a content territory is invaded', vv);
ok(!errs.length, 'no errors in the lab', errs.slice(0, 3));
// the owner's game: the mood and a statue survive a reload; a minute of play
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString(), seed = JSON.parse(v).seed;
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await p.evaluate(s => { localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await p.reload(); await load();
await E("tutEnd()");
await p.waitForTimeout(8000);
const r = await E("{ const C = game.countries.find(c => c.alive && c.tiles); realmStatue('statue1', C, 'a test of saving', 'test'); const s = game.buildings.find(b => b.type === 'statue1'); const m = C.realm && C.realm.m; saveGame(); [C.id, m, s && s.i] }");
ok(r[1] > 0 && r[2] != null, 'the mood is kept and a statue stands', r);
await p.reload(); await load();
const r2 = await E(`{ const C = game.countries.find(c => c.id === ${r[0]}), s = buildingAt(${r[2]}); [C && C.realm && C.realm.m, s && s.type, s && s.why, !!game.realm] }`);
ok(r2[0] > 0 && r2[1] === 'statue1' && r2[2] === 'a test of saving' && r2[3], 'after a reload: mood, statue and its reason, the realm', r2);
await E("game.speed = 4");
await p.waitForTimeout(15000);
ok(!errs.length, 'no errors over play', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
