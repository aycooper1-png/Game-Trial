// Speed work (1.56): the picture must stay the same. Draws the same saved game with the old code (port 8766) and the new
// (port 8765) from the same camera spots, twice each (the second frame uses the still pictures), and counts the pixels
// that differ. Usage: node perf_vis.mjs <payload.txt> [zooms]   → per zoom: differing pixels (and the worst difference)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [saveFile, zooms = '0.3,1,3,8'] = process.argv.slice(2);
const raw = fs.readFileSync(saveFile, 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw;
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
async function shots(port) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => {
    let a = 12345; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0;
    sessionStorage.setItem('gt-fresh', '1');
  });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log(port, 'PAGEERROR', e.message));
  const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
  await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
  await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); sessionStorage.setItem('eq-norf', '1'); }, v);
  await page.reload(); await load();
  const out = await page.evaluate(zs => {
    const G = window.__game, E = s => (0, eval)(s); G.stopSaving(); E('tutEnd()');
    for (let k = 0; k < 20; k++) E('tickAll(0.05)');
    const C = G.activeCountry(), res = {};
    for (const z of zs) for (const [dx, dy] of [[0, 0], [37, -21]]) {
      G.cam.zoom = z; G.cam.x = C.lx + dx; G.cam.y = C.ly + dy;
      E('render()'); E('render()'); E('render()');
      res[z + '@' + dx] = E('canvas').toDataURL('image/png');
    }
    return res;
  }, zooms.split(',').map(Number));
  await ctx.close();
  return out;
}
const A = await shots(8766), B = await shots(+(process.env.NEWPORT || 8765));
// compare in a page (decode both PNGs, count differing pixels)
const ctx = await browser.newContext(); const p = await ctx.newPage();
for (const k of Object.keys(A)) {
  const r = await p.evaluate(async ([a, b]) => {
    const load = src => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = src; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const g = c.getContext('2d');
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
    g.clearRect(0, 0, c.width, c.height); g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0, worst = 0;
    for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])); if (d > 2) { n++; if (d > worst) worst = d; } }
    return { differ: n, of: da.length / 4, worst };
  }, [A[k], B[k]]);
  console.log(k, JSON.stringify(r));
  if (r.differ) { fs.writeFileSync(`/tmp/ui/vis-${k}-old.png`, Buffer.from(A[k].split(',')[1], 'base64')); fs.writeFileSync(`/tmp/ui/vis-${k}-new.png`, Buffer.from(B[k].split(',')[1], 'base64')); }
}
await browser.close();
