// 1.55: building cards: 🗑 and ⋯ in the corner, the ⋯ list, On / Off switches (army, university), the clear buy button,
// no Trade on the settlement card; shots to /tmp/ui/c155-<type>.png (owner's game, phone size)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 2000 }, deviceScaleFactor: 2 });
await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '9.9'); } }, v);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
const E = s => p.evaluate(s => (0, eval)(s), s);
await E(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; try{toggleCmdMenu(false)}catch(e){}; paused = true`);
await p.addStyleTag({ content: '#notes{display:none!important} #bcard{max-height:none!important}' }); await p.waitForTimeout(1500);
const R = {};
const open = t => E(`(()=>{const b=game.buildings.find(b=>b.type==='${t}'&&!b.site&&countryAt(b.i)&&game.countries.includes(countryAt(b.i))); if(!b) return false; showBuildingCard(b); return true})()`);
const card = () => E(`({ tools: [...document.querySelectorAll('#bc-tools button')].map(x=>x.title||x.textContent), btns: [...document.querySelectorAll('#bc-btns > button')].map(x=>x.innerText.replace(/\\s+/g,' ')), more: [...document.querySelectorAll('#bc-btns .bc-more button')].map(x=>x.textContent), sw: [...document.querySelectorAll('#bc-btns .bc-switch')].map(x=>x.innerText.replace(/\\s+/g,' ')) })`);
for (const t of ['settlement', 'port', 'fort', 'base', 'university', 'farm']) {
  if (await open(t) !== true) { R[t] = 'none'; continue; }
  await p.waitForTimeout(300); R[t] = await card();
  await p.$('#bcard').then(e => e.screenshot({ path: `/tmp/ui/c155-${t}.png` }));
}
// the ⋯ list opens; a switch flips the setting; the 🗑 asks first
await open('fort'); await p.waitForTimeout(200);
const d0 = await E('game.autoDefend');
await p.click('#bc-btns .bc-switch button[data-v="0"]'); await p.waitForTimeout(200);
R.switchFlips = [d0, await E('game.autoDefend')];
await p.click('#bc-btns .bc-switch button[data-v="1"]'); await p.waitForTimeout(200);
const moreB = await p.$('#bc-tools button[title="More"]');
if (moreB) { await moreB.click(); await p.waitForTimeout(200); R.moreOpen = await E(`!document.querySelector('#bc-btns .bc-more').hidden`); }
await p.click('#bc-tools button[title="Deconstruct"]'); await p.waitForTimeout(300);
R.trashAsks = await E(`document.getElementById('modal').classList.contains('show') && document.getElementById('modal').innerText.slice(0,80)`);
R.errs = errs;
console.log(JSON.stringify(R, null, 1));
await b.close();
