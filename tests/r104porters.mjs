// v104: the porters' two ways of working, side by side on the same saved game (same random numbers):
// 'old' = each free hauler picks its own job (until v103), 'new' = each territory's dispatcher gives each job to the
// nearest free hauler, and idle haulers move on to where the work is (js/41-dispatch.js).
// Prints, for each: goods delivered, how far haulers went loaded and empty (empty share = "deadhead"), how much of the
// time they stood idle, how long building sites waited for haulage, how long collectors stood stopped with a full yard,
// and the time a game step took. Usage: node r104porters.mjs <save file> [game seconds] [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
import zlib from 'zlib';
const [saveFile, SECS = 120, port = 8765] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const save = raw[0] === '{' ? JSON.parse(raw) : { k: 'game-trial-save-v2', v: raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString() };
const seed = JSON.parse(save.v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
async function run(mode) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => {
    let a = 12345; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0;
    sessionStorage.setItem('gt-fresh', '1');
  });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
  await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
  await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem(s.k, s.v); sessionStorage.setItem('eq-norf', '1'); }, save);
  await page.reload(); await load();
  if (process.env.EVERY) await page.evaluate(e => { window.__every = e; }, process.env.EVERY);
  const r = await page.evaluate(([mode, SECS]) => {
    const G = window.__game, E = s => (0, eval)(s); G.stopSaving(); E('tutEnd()');
    E(`PORTER_MODE = '${mode}'`); if (window.__every) E('DISPATCH.every = ' + window.__every);
    const M = { delivered: 0, loaded: 0, empty: 0, idle: 0, carSec: 0, siteWait: 0, fullYard: 0, steps: 0, ms: 0, worst: 0 };
    const DELIV = new Set(['unload', 'deliver', 'board', 'unloadExport', 'toLink', 'deliverImp', 'rocketDrop', 'supply', 'dropMend', 'tradeOut', 'dropPadFuel']);
    const ca = E('carArrive');
    E('carArrive = ' + function (v, C) { if (DELIV_SET.has(v.act)) DELIV_N.n += carLoad(v); return ORIG(v, C); }.toString().replace('DELIV_SET', 'window.__dset').replace('DELIV_N', 'window.__dn').replace('ORIG', 'window.__ca'));
    window.__dset = DELIV; window.__dn = { n: 0 }; window.__ca = ca;
    const dt = 0.05, n = Math.round(SECS / dt);
    for (let k = 0; k < n; k++) {
      const cars = E('game.cars'), pos = new Map();
      for (const v of cars) pos.set(v, [v.x, v.y, E('carLoad')(v)]);
      const t = performance.now(); E('tickAll(0.05)'); const ms = performance.now() - t;
      M.ms += ms; M.worst = Math.max(M.worst, ms); M.steps++;
      for (const v of E('game.cars')) {
        const p = pos.get(v); if (!p) continue;
        const d = Math.hypot(v.x - p[0], v.y - p[1]);
        if (!v.riding) { if (p[2] > 0.01) M.loaded += d; else M.empty += d; }
        M.carSec += dt; if (!v.pts && !(v.wait > 0)) M.idle += dt;
      }
      for (const b of E('game.buildings')) {
        if (b.site && b.site.ready && b.site.crew == null && E('boxSum')(E('siteHaul')(b.site)) >= 0.5) M.siteWait += dt;
        if (b.buf && b.full === true) M.fullYard += dt;
      }
    }
    return { mode, cars: E('game.cars').length, delivered: Math.round(window.__dn.n), loadedTiles: Math.round(M.loaded), emptyTiles: Math.round(M.empty),
      emptyShare: +(M.empty / Math.max(1, M.loaded + M.empty)).toFixed(3), idleShare: +(M.idle / Math.max(1, M.carSec)).toFixed(3),
      siteWaitS: Math.round(M.siteWait), fullYardS: Math.round(M.fullYard), msPerStep: +(M.ms / M.steps).toFixed(2), worstMs: Math.round(M.worst),
      moved: E('DISPATCH.moved') || 0, perTile: +(window.__dn.n / Math.max(1, M.loaded + M.empty)).toFixed(3) };
  }, [mode, +SECS]);
  r.errors = errs.length ? errs : 'no errors';
  await ctx.close();
  return r;
}
for (const mode of (process.env.ORDER || 'old,new').split(',')) console.log(JSON.stringify(await run(mode)));
await browser.close();
