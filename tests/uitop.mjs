// UI review draft 2: the top bar as it is and with the words taken off (icons only), phone and desktop, from the owner's game.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const OUT = '/tmp/ui/shots/';
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
for (const [w, h, tag] of [[390, 844, 'phone'], [1280, 800, 'desk']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '1.54.2'); } }, v);
  const p = await ctx.newPage();
  await p.goto('http://localhost:8765/'); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
  await p.evaluate(() => (0, eval)(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; toggleCmdMenu(false)`)).catch(() => {});
  await p.addStyleTag({ content: '#notes{display:none!important}' });
  await p.waitForTimeout(2500);
  await p.evaluate(() => (0, eval)('paused=true')).catch(() => {});
  const box = await p.$('#topbar').then(e => e.boundingBox()); const clip = { x: 0, y: 0, width: w, height: Math.ceil(box.y + box.height + 4) };
  await p.screenshot({ path: OUT + `top-${tag}-before.png`, clip });
  // icons only: the word goes, the rate and the number stay; the icon grows a little to carry the meaning
  await p.addStyleTag({ content: '#topbar .res:not(.country) .lbl{font-size:0!important; letter-spacing:0!important} #topbar .res:not(.country) .lbl .rate{font-size:11px!important} #topbar .res:not(.country) .ic{transform:scale(1.25); transform-origin:center} #topbar .res:not(.country) .ic{display:inline-block!important}' });
  await p.waitForTimeout(300);
  const box2 = await p.$('#topbar').then(e => e.boundingBox()); console.log(tag, 'bar height', box.height, '→', box2.height);
  await p.screenshot({ path: OUT + `top-${tag}-after.png`, clip: { x: 0, y: 0, width: w, height: Math.ceil(Math.max(box.y + box.height, box2.y + box2.height) + 4) } });
  await ctx.close();
}
await b.close();
