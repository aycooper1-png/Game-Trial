// What each drawing part costs on a saved game (round 27): NAMES=drawVehicles,drawSpace,... node perf_parts.mjs <payload.txt> 1,0.3,3
// (each named function is switched off in turn; the printout is how many ms a frame it was taking)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [saveFile, zooms = '1,0.3,3'] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0; sessionStorage.setItem('gt-fresh', '1'); });
const page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR', e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.goto(`http://localhost:8765/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); sessionStorage.setItem('eq-norf', '1'); }, v);
await page.reload(); await load();
const out = await page.evaluate(([zs, NM]) => {
  const G = window.__game, E = s => (0, eval)(s), C = G.activeCountry();
  E('tutEnd()'); for (let k = 0; k < 40; k++) E('tickAll(0.05)');
  const names = NM.split(',');
  const time = () => { E('render()'); const ts = []; for (let k = 0; k < 7; k++) { const t = performance.now(); E('render()'); E('ctx').getImageData(0, 0, 1, 1); ts.push(performance.now() - t); } ts.sort((p, q) => p - q); return ts[3]; };
  const res = {};
  for (const z of zs.split(',').map(Number)) {
    G.cam.zoom = z; G.cam.x = C.lx; G.cam.y = C.ly;
    const base = time(); const row = { base: +base.toFixed(1) };
    for (const nm of names) {
      let orig; try { orig = E(nm); } catch (e) { continue; }
      if (typeof orig !== 'function') continue;
      E(`${nm} = function () {}`); const t = time(); E(nm + ' = window.__orig'); 
      row[nm] = +(base - t).toFixed(1);
      window.__orig = orig; E(`${nm} = window.__orig`);
    }
    res['z' + z] = Object.fromEntries(Object.entries(row).filter(([k, x]) => k === 'base' || x > 2).sort((a, b) => b[1] - a[1]));
  }
  return res;
}, [zooms, process.env.NAMES || 'drawVehicles,drawWorldImage,drawSpace,drawRoads,drawSettlementPixels,drawTroops,drawWallLine,drawStations,drawCountryLabels,drawSites,cachedLayer']);
console.log(JSON.stringify(out, null, 1));
await browser.close();
