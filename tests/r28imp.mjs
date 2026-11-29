// Round 28: goods between your territories go by train when that is better than walking (the owner's Moon:
// Lortha -> Rahquais, 60 tiles apart with a rail line). Builds a site in Rahquais whose goods must come from Lortha
// and times it; prints which way the goods went. Usage: node r28imp.mjs [port]   (8766 = the published code, to compare)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765, FUEL = process.argv[3] === 'fuel';   // fuel: give every Moon territory wood, so the trains run
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 900, height: 700 } })).newPage();
let errs = 0; page.on('pageerror', e => { errs++; console.log('PAGEERROR', e.message); });
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); let a = 777; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const r = await page.evaluate(FUEL => {
  const E = s => (0, eval)(s); window.__game.stopSaving(); E('tutEnd()'); E('CAR_THINK_MS = 1e9');
  E('useWorld(1)'); window.__fuel = FUEL; window.__dbg = 0; window.__log = [];
  return E(`(() => {
    const C = n => game.countries.find(c => c.alive && c.short === n), Ra = C('Rahquais'), Lo = C('Lortha');
    const S = game.buildings.find(b => b.type === 'settlement' && countryAt(b.i) === Ra);
    const type = 'fort', cost = CFG.buildings[type].cost;
    if (window.__fuel) for (const c of game.countries) if (c.alive) c.res.wood = Math.max(c.res.wood, 2000);
    for (const r in cost) { if (window.__fuel && r === 'wood') continue; Ra.res[r] = 0; Lo.res[r] = (Lo.res[r] || 0) + cost[r] * 3; }
    for (const c of game.countries) if (c !== Lo && c !== Ra) for (const r in cost) if (!(window.__fuel && r === 'wood')) c.res[r] = 0;
    toast = m => (window.__t = m);
    let spot = -1, ok = false, P = null;
    for (let r = 2; r < 14 && !ok; r++) for (let dy = -r; dy <= r && !ok; dy++) for (let dx = -r; dx <= r && !ok; dx++) { const i = S.i + dy * W + dx; if (countryAt(i) === Ra && !canBuild(i, type)) { P = importPlan(Ra, shortfall(cost, Ra), i); if (P && importAndBuild(i, type, P)) { spot = i; ok = true; } } }
    if (!ok) return { err: window.__t };
    const seen = { board: 0, walk: 0, rode: 0 };
    let t = 0, done = -1;
    for (; t < 240; t += 0.05) {
      tickAll(0.05);
      for (const H of game.hubJobs) { if (H.then.type === 'board') seen.board = 1; if (H.then.imp && H.then.type === 'site' && H.c === Lo.id) seen.walk = 1; }
      for (const L of game.links) for (const V of L.ships) if (V.cargo && (V.cargo.req || []).some(q => q.site === spot)) seen.rode = 1;
      if (Math.abs(t % 20) < 0.05 && window.__dbg) { const Lk = game.links.find(L => L.kind === 'rail' && countryAt(L.a) === Lo); window.__log.push({ t: +t.toFixed(0), hub: game.hubJobs.filter(H => !H.done && H.c === Lo.id).map(H => ({ at: H.at, then: H.then.type, cars: H.cars, car: H.car })), cars: game.cars.filter(v => v.country === Lo.id).map(v => ({ x: Math.round(v.x), y: Math.round(v.y), job: v.job && v.job.type, act: v.act, cargo: v.cargo && boxSum(v.cargo) })), req: Lk && [Lk.req.a.length, Lk.req.b.length], ships: Lk && Lk.ships.map(V => ({ t: Math.round(V.t), st: V.stalled, gr: V.grounded, tier: V.tier })) }); }
      const b = buildingAt(spot);
      if (b && (!b.site || boxSum(b.site.need) < 0.01 && !(b.site.imp && boxSum(b.site.imported || {}) < 1))) { if (b.site && b.site.crew == null && boxSum(b.site.need) < 0.01 && done < 0 && boxSum(b.site.imported || {}) >= 1) done = t; if (!b.site) { if (done < 0) done = t; break; } }
    }
    return { log: window.__log, ok, cost, from: P.from, seen, goodsIn: done < 0 ? null : +done.toFixed(1) };
  })()`);
}, FUEL);
console.log(JSON.stringify(r)); console.log(errs ? errs + ' errors' : 'no errors');
await browser.close();
