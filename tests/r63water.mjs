// v97 (owner, 2026-12-07): water on worlds with no liquid water, ice melters and water recyclers, rocket fuel as a resource
// that haulers carry, and the launch pads' own fuel stores; notices that fade by kind. On the owner's game of 2026-12-02 (owner-lag: colonies on the Moon and Aries)
// (three worlds). Usage: node r63water.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const log = [], bad = [];
const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
const E = s => page.evaluate(s => (0, eval)(s), s);
const run = async s => { for (let k = 0; k < s * 20; k += 200) await E(`for (let k = 0; k < ${Math.min(200, s * 20 - k)}; k++) window.__game.tick(0.05); 0`); };
await E("window.__game.stopSaving(); tutEnd(); CUT.on && cutEnd(); viewWorld(0); 0");
// 1) an old game with colonies: the two water techs, and 25 minutes of water on the dry worlds
let r = JSON.parse(await E(`JSON.stringify({ ice: game.research.done.has('iceharvest'), loop: game.research.done.has('waterloop'), domes: game.research.done.has('domes'), wet: [0, 1, 2].map(worldWet) })`));
ok('an older game that had colony ships gets Ice Harvesting and Closed-loop Water Recycling', !r.domes || (r.ice && r.loop), JSON.stringify(r));
ok('home is wet, the Moon dry', r.wet[0] && !r.wet[1], JSON.stringify(r.wet));
r = JSON.parse(await E(`JSON.stringify((() => { const P = planetTerra[2], keep = P ? { ...P } : null; planetTerra[2] = { start: 1000, desert: 500 }; const half = worldWet(2); planetTerra[2] = { start: 1000, desert: 100 }; const most = worldWet(2); if (keep) planetTerra[2] = keep; else delete planetTerra[2]; return { half, most }; })())`));
ok('Aries is still dry at 50% terraformed and wet past 85% (owner)', !r.half && r.most, JSON.stringify(r));
await E("if (typeof JUMP !== 'undefined') JUMP.most = 1; 0");   // (1.57: this check is about the water given, so every planet runs every moment here, as when you watch it)
await run(1);
r = JSON.parse(await E(`JSON.stringify([1, 2].filter(w => worldGenerated(w)).map(w => onWorld(w, () => game.countries.filter(c => c.alive && c.people > 0 && !worldWet(w)).map(c => ({ w, c: c.short, p: Math.round(c.people), water: Math.round(c.res.water), use: c.wUse, wg: c.wg, mins: c.wUse ? c.res.water / c.wUse / 60 : null })))).flat())`));
ok('every colony on a dry world got its water, about 25 minutes of it', r.length && r.every(x => x.wg && x.mins > 20 && x.mins < 30), JSON.stringify(r));
const wet0 = JSON.parse(await E(`JSON.stringify(game.countries.filter(c => c.alive).map(c => [c.res.water, c.store.water]))`));
ok('on the home world water is simply there (full)', wet0.every(([a, b]) => a === b), JSON.stringify(wet0.slice(0, 3)));
await E('updateHud(); 0');
r = JSON.parse(await E(`JSON.stringify({ hid: document.getElementById('res-water').hidden, val: document.getElementById('val-water').textContent, mat: document.getElementById('val-tech').innerHTML.includes('rocket fuel') })`));
ok('the WATER box shows -- -- at home, and rocket fuel sits beside the chips', !r.hid && r.val.startsWith('-- --') && r.mat, JSON.stringify(r));
// 2) recyclers: more of them, less water drunk
r = JSON.parse(await E(`JSON.stringify(onWorld(1, () => { const C = game.countries.filter(c => c.alive && c.people > 0).sort((a, b) => b.people - a.people)[0]; if (!C) return null;
  const before = waterUse(C), had = byType('recycler').length;
  const t = settlementsOf(C)[0]; let placed = 0;
  for (let d = 2; d < 30 && placed < Math.ceil(C.people / 200) + 1; d++) for (let k = 0; k < 8 && placed < Math.ceil(C.people / 200) + 1; k++) { const x = t.i % W + Math.round(Math.cos(k) * d), y = ((t.i / W) | 0) + Math.round(Math.sin(k) * d), i = idx(x, y); if (inb(x, y) && owner[i] && countryAt(i) === C && !building[i] && isLand(i)) { placeBuilding(i, 'recycler'); placed++; } }
  return { before, after: waterUse(C), placed, people: C.people, had }; }))`));
ok('water recyclers cut what a colony drinks by nearly all (95% of those they cover)', r && r.placed && r.after < r.before * 0.2, JSON.stringify(r));
// 3) running dry: people leave or die, faster than from hunger
r = JSON.parse(await E(`JSON.stringify(onWorld(1, () => { const C = game.countries.filter(c => c.alive && c.people > 20).sort((a, b) => b.people - a.people)[0]; if (!C) return null;
  for (const b of byType('recycler').filter(q => countryAt(q.i) === C)) removeBuilding(b.i);
  C.wg = 1; C.res.water = 0; const p0 = C.people; for (let k = 0; k < 100; k++) window.__game.tickOne(0.05, false); return { p0, p1: C.people, thirsty: C.thirsty }; }))`));
ok('out of water, the colony shrinks fast and says it is thirsty', r && r.thirsty && r.p1 < r.p0 * 0.95, JSON.stringify(r));
// 4) ice drills: rocket fuel piles up beside them, haulers take it in; the pads hold their own fuel and fill rockets from it
r = JSON.parse(await E(`JSON.stringify((() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0]; if (!C) return null;
  const pads = padsOf(C), drills = byType('drill').filter(b => countryAt(b.i) === C);
  return { pads: pads.length, drills: drills.length, store: pads.map(b => padStore(b)), fuel: C.res.rfuel, buf: drills.map(b => (b.buf || {}).rfuel || 0) }; })())`));
ok('the home territory has pads to test with', r && r.pads, JSON.stringify(r));
// (this game has no ice drills: two are put down on its land, finished, to see the fuel flow)
if (!r.drills) await E(`(() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0], S = settlementsOf(C)[0]; let n = 0;
  for (let d = 3; d < 40 && n < 2; d++) for (let k = 0; k < 12 && n < 2; k++) { const x = S.i % W + Math.round(Math.cos(k / 2) * d), y = ((S.i / W) | 0) + Math.round(Math.sin(k / 2) * d), i = idx(x, y); if (inb(x, y) && owner[i] && countryAt(i) === C && !building[i] && isLand(i) && !hasDep(i)) { placeBuilding(i, 'drill'); n++; } } return n; })()`);
await run(90);
r = JSON.parse(await E(`JSON.stringify((() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0];
  const pads = padsOf(C);
  return { store: pads.map(b => ({ f: Math.round(padStore(b).rfuel), o: Math.round(padStore(b).oil), rk: b.rocket ? Math.round(b.rocket.fuel) : null })), fuel: Math.round(C.res.rfuel), prod: C.prod.rfuel, jobs: game.cars.filter(v => v.job && v.job.type === 'padFuel').length,
    drillBuf: byType('drill').filter(b => countryAt(b.i) === C).map(b => Math.round((b.buf || {}).rfuel || 0)) }; })())`));
ok('ice drills now make rocket fuel as a resource (it shows in the stock)', r.prod > 0 && (r.fuel > 0 || r.drillBuf.some(x => x > 0) || r.store.some(s => s.f > 0)), JSON.stringify(r));
ok('haulers carry fuel out to the pads\' own stores', r.store.some(s => s.f > 0 || s.o > 0) || r.jobs > 0, JSON.stringify(r));
// a pad with an empty store can't fuel its rocket; with fuel in its store, it does
r = JSON.parse(await E(`JSON.stringify((() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0], b = padsOf(C).find(p => !padBusy(p)) || padsOf(C)[0];
  b.rocket = { fuel: 0 }; padStore(b).rfuel = 0; padStore(b).oil = 0; b.fueler = -1;
  const keep = [C.res.rfuel, C.res.oil]; C.res.rfuel = 0; C.res.oil = 0;
  for (let k = 0; k < 40; k++) stepPads(0.05);
  const empty = b.rocket ? b.rocket.fuel : null;
  padStore(b).rfuel = 300; for (let k = 0; k < 40; k++) stepPads(0.05);
  const fed = b.rocket ? b.rocket.fuel : null, left = padStore(b).rfuel;
  C.res.rfuel = keep[0]; C.res.oil = keep[1]; b.fueler = null;
  return { empty, fed, left }; })())`));
ok('a pad with nothing in its store can\'t fuel a rocket', r.empty === 0, JSON.stringify(r));
ok('with fuel in its store it fills its rocket (or the reusable one on it) from it', r.left < 300, JSON.stringify(r));
// 4b) a reusable rocket at home that needs water: a hauler fills up at the nearest water, not from the stock
r = JSON.parse(await E(`JSON.stringify((() => { const sh = game.shuttles.find(x => !x.dead && x.w === 0 && x.state === 'docked'); if (!sh) return null;
  const C = liveCountry(sh.c); sh.want = { water: 40 }; sh.cargo = {}; sh.claimed = 0; sh.wclaim = 0;
  const spot = waterSpot(sh.pad), v = game.cars.find(q => q.country === C.id && carReach(q, spot));
  if (!v) return { spot, car: null };
  dropCarJob(v); v.job = null; v.cargo = {}; v.call = null; carNextJob(v, C);
  const job = v.job && v.job.type; if (job === 'rocketWater') waterArrive(v, C, 'loadWater');
  return { spot, job, cargo: v.cargo, left: sh.want.water || 0 }; })())`));
if (r) ok('water for a rocket at home is fetched by a hauler from the water\'s edge', r.job === 'rocketWater' && r.cargo.water > 0, JSON.stringify(r));
else ok('(no reusable rocket docked at home to test the water run)', true);
// 5) the pad's card shows its store; the melter only on polar ice; it rests where there is liquid water
r = JSON.parse(await E(`JSON.stringify((() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0], b = padsOf(C)[0]; showBuildingCard(b); const t = document.getElementById('bcard').innerText;
  let grass = -1; for (let i = 0; i < biome.length && grass < 0; i++) if (biome[i] === GRASS && owner[i] && countryAt(i) === C && !building[i]) grass = i;
  return { card: /Fuel store/.test(t) && /Rocket fuel/.test(t), grass: canBuild(grass, 'melter') }; })())`));
ok('the pad\'s card shows its fuel store', r.card, JSON.stringify(r));
ok('an ice melter can\'t go on grass', /polar ice/.test(String(r.grass)), JSON.stringify(r));
// 6) saving keeps the pads' stores and the water already given
r = JSON.parse(await E(`JSON.stringify((() => { const C = game.countries.filter(c => c.alive && padsOf(c).length)[0], b = padsOf(C)[0]; padStore(b).rfuel = 345; padStore(b).oil = 67;
  const s = JSON.parse(JSON.stringify(worldSave())); const sb = s.buildings.find(x => x.i === b.i); const moon = onWorld(1, () => worldSave());
  return { pf: sb.sp && sb.sp.pf, wv: s.wv, wg: moon.countries.filter(c => c.alive && c.people > 0).every(c => c.wg === 1) }; })())`));
ok('a pad\'s fuel store and the colonies\' water mark are saved', JSON.stringify(r.pf) === '[345,67]' && r.wv === 1 && r.wg, JSON.stringify(r));
await page.setViewportSize({ width: 1300, height: 900 }); await E('showBuildingCard(null); document.querySelectorAll("#notes .note").forEach(e => e.remove()); 0');
// 7) notices fade by kind: weather 4 s, news 8 s, warnings 10 s; "Show me" alone is not a question
r = JSON.parse(await E(`(() => { notify('🌀 test weather', 'a', [{ label: 'Show me', act: () => {} }], null, null, true, 'weather'); notify('test news', 'b'); notify('⚠ test warn', 'c', [{ label: 'Show me', act: () => {} }], null, null, true);
  const els = [...document.querySelectorAll('#notes .note')].slice(0, 3);
  return JSON.stringify(els.map(e => ({ t: e.querySelector('.nt').textContent, k: e._kind, offer: e.classList.contains('offer'), btn: !!e.querySelector('.nbtns button') }))); })()`));
ok('a weather notice with Show me is weather, not an offer, and keeps its button', r.some(x => x.t.includes('weather') && x.k === 'weather' && !x.offer && x.btn), JSON.stringify(r));
ok('a disaster notice (Show me) is a warning', r.some(x => x.t.includes('warn') && x.k === 'warn' && !x.offer), JSON.stringify(r));
r = await E(`new Promise(res => { setTimeout(() => res(JSON.stringify([...document.querySelectorAll('#notes .note')].map(e => [e.querySelector('.nt').textContent, e.classList.contains('fade')]))), 5200); })`);
ok('after about 5 s the weather notice is fading and the news is not', /test weather",true/.test(r) && /test news",false/.test(r), r);
await page.screenshot({ path: '/tmp/r63-phone.png' });
ok('no errors', !errs.length, errs.slice(0, 3).join('\n'));
for (const l of log) console.log(...l);
console.log(bad.length ? `\n${bad.length} FAILED` : '\nALL OK');
await browser.close();
process.exit(bad.length ? 1 : 0);
