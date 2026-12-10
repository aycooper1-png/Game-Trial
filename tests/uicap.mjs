// UI review (owner, 2026-12-09): full-length phone shots of each control panel from the owner's game, for the
// before/after simplification page. Usage: node uicap.mjs [port]  → /tmp/ui/shots/*.png
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765, OUT = '/tmp/ui/shots/'; fs.mkdirSync(OUT, { recursive: true });
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '1.54.2'); } }, v);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
const E = s => p.evaluate(s => (0, eval)(s), s);
await E(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; paused=true`).catch(() => {});
await E('paused=false').catch(()=>{}); await p.waitForTimeout(9000); await p.screenshot({ path: OUT + 'main-notes.png' }); await E('paused=true').catch(()=>{});
await p.addStyleTag({ content: '#notes{display:none!important} #toast{display:none!important}' });
await p.waitForTimeout(2500);
const close = async () => { await E(`showBuildingCard(null); toggleBuildMenu(false); toggleCmdMenu(false); $('diplo').classList.remove('show'); $('modal').classList.remove('show')`).catch(() => {}); await p.waitForTimeout(300); };
// a whole panel, unscrolled to its full length
async function full(sel, name) {
  await p.setViewportSize({ width: 390, height: 2600 }); await p.waitForTimeout(400);
  await p.evaluate(sel => { const d = document.querySelector(sel); d.dataset.mh = d.style.maxHeight; d.style.maxHeight = 'none'; d.style.overflow = 'visible'; d.style.height = 'auto'; }, sel);
  await p.waitForTimeout(200);
  const el = await p.$(sel); await el.screenshot({ path: OUT + name + '.png' }).catch(e => console.log(name, e.message));
  await p.evaluate(sel => { const d = document.querySelector(sel); d.style.maxHeight = ''; d.style.overflow = ''; d.style.height = ''; }, sel);
  await p.setViewportSize({ width: 390, height: 844 });
}
await p.screenshot({ path: OUT + 'main.png' });
await p.$('#topbar').then(e => e.screenshot({ path: OUT + 'topbar.png' }));
await p.$('#bottom').then(e => e.screenshot({ path: OUT + 'bottom.png' }));
await E('toggleCmdMenu(true)'); await full('#cmdmenu', 'command'); await close(); await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'map.png' });
await E('toggleBuildMenu(true)'); await full('#buildmenu', 'build-full'); await close();
await E('toggleBuildMenu(true)'); await p.waitForTimeout(300); await p.$('#buildmenu').then(e => e.screenshot({ path: OUT + 'build.png' })); await close();
for (const t of ['settlement', 'port', 'airport', 'station', 'pad', 'base', 'fort', 'farm', 'university', 'computer', 'derrick']) {
  const ok = await E(`(()=>{const b=game.buildings.find(b=>b.type==='${t}'&&!b.site&&countryAt(b.i)&&game.countries.includes(countryAt(b.i))); if(!b) return false; showBuildingCard(b); return true})()`).catch(e => String(e));
  if (ok === true) await full('#bcard', 'card-' + t); else console.log('no', t, ok);
  await close();
}
// diplomacy: a nation at war with you and one at peace
const ks = await E(`JSON.stringify(game.nations.map((n,k)=>[k,n]).filter(x=>x[1].alive).map(([k,n])=>[k, !!n.hostile]))`).catch(e => { console.log('ks', e.message); return '[]'; });
console.log('nations', ks);
const arr = JSON.parse(ks); const war = arr.find(x => x[1]), peace = arr.find(x => !x[1]);
await E(`game.nations[${arr[1][0]}].hostile=false`);
for (const [k, tag] of [[arr[0][0], 'war'], [arr[1][0], 'peace']]) { if (k == null) continue; await E(`(()=>{const n=game.nations[${k}]; if('${tag}'==='peace'){n.hostile=false; n.opinion=60;} openDiplomacy(n)})()`).catch(e => console.log('dip', e.message)); await full('#diplo', 'diplo-' + tag); await close(); }
await E(`showMarket()`).catch(e => console.log('mkt', e.message)); await p.waitForTimeout(500); await p.$('#modal .md-box').then(e => e && e.screenshot({ path: OUT + 'trade.png' })); await close();
// placing a building: the confirm bar
await E(`toggleBuildMenu(true)`); await p.waitForTimeout(300);
await p.click('#bm-grid .bm-card:not(.locked)', { timeout: 3000 }).catch(e => console.log('pick', e.message)); await p.waitForTimeout(400);
await p.mouse.click(195, 420); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'placing.png' });
await b.close();
