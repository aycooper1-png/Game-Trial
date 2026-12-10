// Speed work (1.56): which parts of a game step make the long steps (the stutters). Wraps the named functions with a
// timer, runs N steps of a saved game, prints each part's total and its worst single call, and what the worst steps held.
// Usage: node perf_spikes.mjs <payload.txt> [steps] [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [saveFile, STEPS = 600, port = 8765] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw;
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => {
  let a = 12345; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0;
  sessionStorage.setItem('gt-fresh', '1');
});
const page = await ctx.newPage(); page.on('pageerror', e => console.log('PAGEERROR', e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); sessionStorage.setItem('eq-norf', '1'); }, v);
await page.reload(); await load();
if (process.env.NAMES) await page.evaluate(s => { window.__NAMES = s.split(','); }, process.env.NAMES);
const r = await page.evaluate(STEPS => {
  const E = s => (0, eval)(s); window.__game.stopSaving(); E('tutEnd()');
  const names = (window.__NAMES || []).concat(['recomputeBuildings', 'recomputeLand', 'recomputeHarvest', 'recomputeNations', 'buildRoads', 'stepCars', 'dispatchAll', 'stepNationsWorld', 'aiRelations', 'stepInventories', 'blastFlush', 'markDefense', 'stepTraffic', 'aiThink', 'findRoute', 'stepTroops', 'stepAttacks', 'stepLinks', 'stepRockets', 'stepWeather', 'stepClimate', 'aiTick', 'stepAI', 'stepStanding', 'stepSales', 'stepExplore', 'growPeople', 'stepPeople', 'stepWalls', 'stepMissiles', 'stepShells', 'nationsTick', 'tradeTick', 'stepWorlds', 'tickWorld', 'stepColonies', 'retitle', 'saveGame', 'recountLand', 'aiDo']);
  const S = {}, cur = {}; window.__S = S;
  for (const n of names) {
    let f; try { f = E(n); } catch (e) { continue; } if (typeof f !== 'function') continue;
    S[n] = { tot: 0, max: 0, calls: 0 };
    E(`${n} = (function (orig, rec) { return function () { const t = performance.now(); try { return orig.apply(this, arguments); } finally { rec(performance.now() - t); } }; })(${n}, window.__rec_${n} = (d) => { const s = window.__S['${n}']; s.tot += d; s.calls++; if (d > s.max) s.max = d; window.__cur['${n}'] = (window.__cur['${n}'] || 0) + d; })`);
  }
  window.__cur = cur;
  for (let k = 0; k < 40; k++) E('tickAll(0.05)');
  for (const n in S) S[n] = { tot: 0, max: 0, calls: 0 };
  const worst = [];
  for (let k = 0; k < STEPS; k++) {
    for (const n in window.__cur) delete window.__cur[n];
    const t = performance.now(); E('tickAll(0.05)'); const d = performance.now() - t;
    worst.push({ d: Math.round(d), parts: Object.entries(window.__cur).filter(([, x]) => x > 3).map(([n, x]) => n + ' ' + Math.round(x)).join(', ') });
  }
  worst.sort((a, b) => b.d - a.d);
  return { parts: Object.entries(S).filter(([, s]) => s.calls).sort((a, b) => b[1].tot - a[1].tot).slice(0, 22).map(([n, s]) => `${n}: total ${Math.round(s.tot)} ms, worst ${Math.round(s.max)}, calls ${s.calls}`), worst: worst.slice(0, 10) };
}, +STEPS);
console.log(r.parts.join('\n')); console.log('WORST STEPS'); for (const w of r.worst) console.log(w.d, '·', w.parts);
await browser.close();
