// Profile a saved game (round 27): node perf_prof.mjs <payload.txt> render <zoom> | steps  -> top functions by self and total time
// profile the owner's game: render at a zoom, or steps; prints top functions by self time
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [saveFile, what = 'render', zoom = '1', port = 8765] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw;
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0; sessionStorage.setItem('gt-fresh', '1'); });
const page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); sessionStorage.setItem('eq-norf', '1'); }, v);
await page.reload(); await load();
await page.evaluate(() => { const E = s => (0, eval)(s); window.__game.stopSaving(); E('tutEnd()'); for (let k = 0; k < 40; k++) E('tickAll(0.05)'); });
const cdp = await ctx.newCDPSession(page);
if (process.env.PAN) await page.evaluate(p => { window.__PAN = +p; }, process.env.PAN);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
await cdp.send('Profiler.start');
const t = await page.evaluate(([what, zoom]) => {
  const G = window.__game, E = s => (0, eval)(s), C = G.activeCountry();
  const t0 = performance.now(); const times = [];
  if (what === 'render') { G.cam.zoom = +zoom; G.cam.x = C.lx; G.cam.y = C.ly; for (let k = 0; k < 30; k++) { G.cam.x += (window.__PAN || 0); const a = performance.now(); E('render()'); E('ctx').getImageData(0, 0, 1, 1); times.push(performance.now() - a); } }
  else { for (let k = 0; k < 600; k++) { const a = performance.now(); E('tickAll(0.05)'); times.push(performance.now() - a); } }
  times.sort((p, q) => q - p);
  return { total: performance.now() - t0, worst: times.slice(0, 8).map(x => Math.round(x)) };
}, [what, zoom]);
const { profile } = await cdp.send('Profiler.stop');
const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n]));
const dt = []; for (let k = 0; k < profile.samples.length; k++) dt.push(profile.timeDeltas[k] || 0);
for (let k = 0; k < profile.samples.length; k++) { const n = byId.get(profile.samples[k]); const key = n.callFrame.functionName + ':' + n.callFrame.lineNumber; self.set(key, (self.get(key) || 0) + dt[k] / 1000); }
// inclusive time per function (sum over samples of every distinct function in the stack)
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const incl = new Map();
for (let k = 0; k < profile.samples.length; k++) { const seen = new Set(); let id = profile.samples[k]; while (id != null) { const n = byId.get(id); const key = n.callFrame.functionName + ':' + n.callFrame.lineNumber; if (!seen.has(key)) { seen.add(key); incl.set(key, (incl.get(key) || 0) + dt[k] / 1000); } id = parent.get(id); } }
console.log(JSON.stringify(t));
console.log('SELF', [...self].sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => k + ' ' + v.toFixed(0)).join('\n'));
console.log('INCL', [...incl].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => k + ' ' + v.toFixed(0)).join('\n'));
await browser.close();
// LINES=fn1,fn2: the lines inside those functions that took the most samples (file:line count)
if (process.env.LINES) {
  const want = new Set(process.env.LINES.split(',')), L = new Map();
  for (const n of profile.nodes) if (want.has(n.callFrame.functionName) && n.positionTicks) for (const p of n.positionTicks) { const k = n.callFrame.url.split('/').pop().split('?')[0] + ':' + p.line; L.set(k, (L.get(k) || 0) + p.ticks); }
  console.log('LINES', [...L].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => k + ' ' + v).join('\n'));
}
// CALLERS=fn: who calls that function, by samples spent in it (file:line of the caller's function)
if (process.env.CALLERS) {
  const par = new Map(); for (const n of profile.nodes) for (const c of n.children || []) par.set(c, n);
  const tot = n => (n.hitCount || 0) + (n.children || []).reduce((a, c) => a + tot(profile.nodes.find(q => q.id === c)), 0);
  const C = new Map();
  for (const n of profile.nodes) if (n.callFrame.functionName === process.env.CALLERS) { const p = par.get(n.id), k = p ? p.callFrame.functionName + '@' + p.callFrame.url.split('/').pop().split('?')[0] + ':' + p.callFrame.lineNumber : '?'; C.set(k, (C.get(k) || 0) + n.hitCount); }
  console.log('CALLERS', [...C].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => k + ' ' + v).join('\n'));
}
