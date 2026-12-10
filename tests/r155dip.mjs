// 1.55: the diplomacy panel: tabs at peace, only what fits at war, reasons, agreed treaties with ✕, chance labels, the
// Make peace and Treaties windows, ending a treaty, peace bought with gold. Owner's game at phone size; shots /tmp/ui/d155-*.png
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '9.9'); } }, v);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
const E = s => p.evaluate(s => (0, eval)(s), s);
await E(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; try{toggleCmdMenu(false)}catch(e){}`);
await p.addStyleTag({ content: '#notes{display:none!important} #toast{display:none!important} #diplo{max-height:none!important}' }); await p.waitForTimeout(1500);
const R = {};
const ids = JSON.parse(await E(`JSON.stringify(game.nations.filter(n=>n.alive&&n.tiles).map(n=>n.id))`));
const W = ids[0], P = ids[1];
// one nation made peaceful and friendly, with a research pact
await E(`(()=>{ const n = game.nations[${P}]; setWar('P', n.id, false); n.hostile = false; game.dip.op[opKey('P', n.id)] = 30; addTreaty('research', n); addTreaty('open', n); n.trades = n.trades || {}; n.trades.P = 12; })()`);
await E(`openDiplomacy(game.nations[${P}])`); await p.waitForTimeout(500);
const panel = () => E(`({ tabs: [...document.querySelectorAll('#diplo .dp-tabs button')].map(b=>b.innerText.replace(/\\s+/g,' ')), btns: [...document.querySelectorAll('#diplo .dp-pane button')].map(b=>b.innerText.replace(/\\s+/g,' ')), why: (document.querySelector('#diplo .dp-why')||{}).textContent, agreed: [...document.querySelectorAll('#diplo .agreed .tchip')].map(c=>c.innerText.replace(/\\s+/g,' ')) })`);
R.peaceTalk = await panel(); await p.$('#diplo').then(e => e.screenshot({ path: '/tmp/ui/d155-peace.png' }));
await p.click('#diplo .dp-tabs [data-tab="deals"]'); await p.waitForTimeout(200); R.deals = (await panel()).btns;
await p.click('#diplo .dp-tabs [data-tab="pressure"]'); await p.waitForTimeout(200); R.pressure = (await panel()).btns;
await p.$('#diplo').then(e => e.screenshot({ path: '/tmp/ui/d155-pressure.png' }));
await p.click('#diplo .dp-tabs [data-tab="talk"]'); await p.waitForTimeout(200);
await p.click('#diplo [data-dp="treaties"]'); await p.waitForTimeout(300);
R.treatiesWin = await E(`[...document.querySelectorAll('#md-btns button')].map(b=>b.textContent)`);
await p.screenshot({ path: '/tmp/ui/d155-treaties.png' });
await E('closeModal()');
// end a treaty with its ✕
const op0 = await E(`getOp('P', ${P})`);
await p.click('#diplo .agreed [data-end="research"]'); await p.waitForTimeout(200);
await E(`[...document.querySelectorAll('#md-btns button')].find(b=>b.textContent==='End it').click()`); await p.waitForTimeout(200);
R.ended = [await E(`!!treaty('research', ${P})`), op0, await E(`getOp('P', ${P})`)];
// at war: only what fits
await E(`closeDiplomacy(); openDiplomacy(game.nations[${W}])`); await p.waitForTimeout(400);
R.war = await panel(); await p.$('#diplo').then(e => e.screenshot({ path: '/tmp/ui/d155-war.png' }));
await p.click('#diplo [data-dp="peacewin"]'); await p.waitForTimeout(300);
R.peaceWin = await E(`[...document.querySelectorAll('#md-btns button')].map(b=>b.textContent)`);
await p.screenshot({ path: '/tmp/ui/d155-peacewin.png' });
await E('closeModal()');
R.errs = errs;
console.log(JSON.stringify(R, null, 1));
await b.close();
