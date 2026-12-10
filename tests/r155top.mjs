// 1.55: the top bar with icons only, on the owner's game, at four widths: its height against the published version's
// (node r155top.mjs [port] [oldPort]); screenshots to /tmp/ui/top155-<w>.png
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [port = 8765] = process.argv.slice(2);
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const out = {};
for (const w of [390, 800, 1280, 1700]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '9.9'); } }, v);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
  await p.evaluate(() => (0, eval)(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; try{toggleCmdMenu(false)}catch(e){}`));
  await p.addStyleTag({ content: '#notes{display:none!important}' }); await p.waitForTimeout(7000);
  const r = await p.evaluate(() => { const t = document.getElementById('topbar').getBoundingClientRect(); const icons = [...document.querySelectorAll('#topbar .res:not(.country) > .ic')].filter(e => e.offsetParent && getComputedStyle(e).display !== 'none').length; const words = [...document.querySelectorAll('#topbar .res[data-r] .lbl')].map(l => l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.textContent.trim() : '').filter(Boolean); return { h: Math.round(t.height), icons, words, overflow: document.getElementById('topbar').scrollWidth > innerWidth + 1 }; });
  await p.screenshot({ path: `/tmp/ui/top155-${w}.png`, clip: { x: 0, y: 0, width: w, height: r.h + 6 } });
  out[w] = { ...r, errs }; await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
