// Speed work (1.57): the game with dozens of planets. Loads a saved game, then adds PLANETS test planets (test only,
// never in the real game), each a copy of the home realm (same land, buildings, roads, haulers) so every one is as
// busy as home. Prints the ms per game step, memory, and how long switching to a planet takes.
// Usage: node perf_planets.mjs <payload.txt> [planets=30] [port=8765] [steps=100]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [saveFile, PL = 30, port = 8765, STEPS = 100] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw;
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => {
  let a = 12345; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0;
  sessionStorage.setItem('gt-fresh', '1');
});
const page = await ctx.newPage(); const cdp = process.env.CPU ? await ctx.newCDPSession(page) : null; page.on('pageerror', e => console.log('PAGEERROR', e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); sessionStorage.setItem('eq-norf', '1'); }, v);
await page.reload(); await load();
if (cdp) await page.exposeFunction('__cpu', async on => { if (on) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); } else { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync('/tmp/planets.cpuprofile', JSON.stringify(profile)); } });
if (process.env.PROF) await page.evaluate(() => { window.__PROF = 1; });
const r = await page.evaluate(async ([PL, STEPS]) => {
  const E = s => (0, eval)(s); E('noSave = true'); E('tutEnd()');
  const mem = () => { if (window.gc) window.gc(); return performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1; };
  const out = { before: mem() };
  const t0 = performance.now();
  E(`(() => {
    useWorld(0);
    const S = worldSave(), A = { elev, moist, detail, oceanDist, iceT, biome, landmass, depositOf }, deps = JSON.stringify(deposits);
    for (let k = 0; k < ${PL}; k++) {
      const w = WORLDS.length;
      WORLDS.push({ id: w, key: 'test' + k, name: 'Test planet ' + (k + 1), short: 'T' + (k + 1), trip: 60, cap: 1, farm: 1, dome: 50, deps: ['stone', 'iron'], gen: {}, craters: 0, test: true });
      genWorld(w);
      onWorld(w, () => {
        for (const n in A) window['__' + n] = A[n];
        elev.set(A.elev); if (moist) moist.set(A.moist); detail.set(A.detail); oceanDist.set(A.oceanDist); iceT.set(A.iceT); biome.set(A.biome); landmass.set(A.landmass); depositOf.set(A.depositOf);
        deposits = JSON.parse(deps); for (const d of deposits) d.tiles = d.tiles.slice();
        paintTerrain();
        loadGame(JSON.parse(JSON.stringify(S)));
      });
    }
  })()`);
  out.addMs = Math.round(performance.now() - t0);
  out.planets = E('WORLDS.length');
  for (let k = 0; k < 20; k++) E('tickAll(0.05)');
  out.after = mem();
  if (window.__PROF) E(`tick = (function (o) { window.__tk = { home: 0, homeN: 0, jump: 0, jumpN: 0 }; return function (dt, g) { const t = performance.now(); try { return o.apply(this, arguments); } finally { const d = performance.now() - t, k = window.__tk; if (g) { k.home += d; k.homeN++; } else { k.jump += d; k.jumpN++; } } }; })(tick)`);
  if (window.__cpu) await window.__cpu(true);
  const ts = [];
  for (let k = 0; k < STEPS; k++) { const t = performance.now(); E('tickAll(0.05)'); ts.push(performance.now() - t); }
  if (window.__cpu) await window.__cpu(false);
  ts.sort((a, b) => a - b);
  if (window.__tk) out.ticks = window.__tk;
  out.step = +(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(1); out.stepMedian = +ts[ts.length >> 1].toFixed(1); out.worstStep = Math.round(ts[ts.length - 1]);
  // switching to a far planet and back
  const s0 = performance.now(); E('useWorld(' + (E('WORLDS.length') - 1) + '); render(); useWorld(0); render()'); out.switchMs = Math.round(performance.now() - s0);
  // a save of everything
  const sv0 = performance.now(); let size = 0; try { E('noSave = false'); E('saveGame()'); size = (localStorage.getItem('game-trial-save-v2') || '').length; } catch (e) { out.saveErr = String(e); } out.saveMs = Math.round(performance.now() - sv0); out.saveChars = size; E('noSave = true');
  out.cars = E('WORLDS.reduce((a, P) => a + (P.id === WORLD ? game.cars.length : worldData[P.id] ? worldData[P.id].g.cars.length : 0), 0)');
  return out;
}, [+PL, +STEPS]);
if (r.saveChars) {   // the save comes back after a reload (the test planets themselves aren't in the game, so only home and the real planets load)
  const head = await page.evaluate(() => localStorage.getItem('game-trial-save-v2').slice(0, 2));
  await page.reload(); await load();
  r.reload = await page.evaluate(() => ({ time: Math.round((0, eval)('game.time')), blds: (0, eval)('game.buildings.length') }));
  r.packed = head === 'Z1';
}
console.log(JSON.stringify(r));
await browser.close();
