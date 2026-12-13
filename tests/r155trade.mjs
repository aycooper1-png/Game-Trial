// 1.55: the trade screen: Buy / Sell (to a nation and to everyone), how often, Sell what won't fit, standing deals with
// their switches, a paused deal under an embargo (promise), the permission switch asking first, nations told never.
// A new game at phone size (no war): shots /tmp/ui/t155-*.png
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${port}/?seed=21`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
const E = s => p.evaluate(s => (0, eval)(s), s);
await E(`try{tutEnd()}catch(e){}`); await p.waitForTimeout(1500);
await p.addStyleTag({ content: '#notes{display:none!important}' });
const R = {};
// everyone known, peace, wire messages (answers in seconds), a computer-free world: give radio for instant couriers
await E(`for (const n of game.nations) { if (n.alive) { knownList()[n.id] = true; setWar('P', n.id, false); n.hostile = false; game.dip.op[opKey('P', n.id)] = 30; n.stock = n.stock || {}; n.stock.gold = 5000; n.stock.wood = 3000; n.stock.wheat = 3000; } } game.research.done.add('radio'); for (const c of game.countries) if (c.alive) { c.res.gold += 2000; c.res.wood += 300; }`);
await E('showMarket()'); await p.waitForTimeout(400);
R.screen = await E(`document.getElementById('tr').innerText.replace(/\\s+/g,' ').slice(0, 400)`);
await p.screenshot({ path: '/tmp/ui/t155-main.png' });
const nid = await E(`tradeNations().find(n => !n.human).id`);
// pick a nation and wood, set 50, buy once
await p.click(`#tr [data-p="${nid}"]`); await p.waitForTimeout(200);
await p.click('#tr [data-r="wood"]'); await p.waitForTimeout(200);
await p.click('#tr .tr-edit'); await p.waitForTimeout(150); await p.fill('#tr-num', '50'); await p.dispatchEvent('#tr-num', 'change'); await p.waitForTimeout(200);
R.btns = await E(`[document.getElementById('tr-buy').textContent, document.getElementById('tr-sell').textContent]`);
const op0 = await E(`getOp('P', ${nid})`);
await p.click('#tr-sell'); await p.waitForTimeout(6000);
R.sellMsg = await E(`document.querySelector('#tr .mk-msg') && document.querySelector('#tr .mk-msg').textContent`);
R.opAfterTrade = [op0, await E(`getOp('P', ${nid})`)];
// a standing deal: buy wheat every time you run low
await p.click('#tr [data-r="wheat"]'); await p.waitForTimeout(200);
await p.click('#tr .tr-edit'); await p.waitForTimeout(150); await p.fill('#tr-num', '100'); await p.dispatchEvent('#tr-num', 'change'); await p.waitForTimeout(200);
await p.click('#tr [data-rep="1"]'); await p.waitForTimeout(200);
await p.click('#tr-buy'); await p.waitForTimeout(6000);
R.standing = await E(`(game.standing||[]).map(o => standLabel(o))`);
// Sell what won't fit, on
await p.click('#tr [data-r="wood"]'); await p.waitForTimeout(200);
await p.click('#tr [data-sx="1"]'); await p.waitForTimeout(300);
R.sellOn = await E(`sellOn('wood')`);
await E('trDraw()'); await p.waitForTimeout(200);
R.standRows = await E(`[...document.querySelectorAll('#tr .tr-srow')].map(r=>r.innerText.replace(/\\s+/g,' '))`);
await p.screenshot({ path: '/tmp/ui/t155-stand.png', fullPage: false });
// (1.59) Everyone: Buy goes straight to the nation best placed to take it (no round of asking for prices)
await p.click('#tr [data-p="-1"]'); await p.waitForTimeout(200);
await p.click('#tr [data-r="wood"]'); await p.waitForTimeout(200);
await p.click('#tr-buy'); await p.waitForTimeout(500);
R.everyone = await E(`({ msg: (document.querySelector('#tr .mk-msg') || {}).textContent || '', quotes: (game.quotes || []).length, envoys: (game.envoys || []).length })`);
R.settingsHidden = await E(`!document.querySelector('#tr [data-sa]')`);
// a promise not to trade with them: the deal pauses, and new deals are refused
await E(`game.noTradeP = game.noTradeP || {}; game.noTradeP[${nid}] = { by: ${nid === 0 ? 1 : 0}, until: game.time + 600 }; stepStanding.t = -9; stepStanding()`);
R.paused = await E(`(game.standing||[]).map(o => o.why)`);
R.refused = await E(`tradePropose(${nid}, { wood: 10 }, {}, { mkt: true }).why`);
await E(`game.noTradeP[${nid}] = null; stepStanding.t = -9; stepStanding()`); R.resumed = await E(`(game.standing||[]).map(o => o.why)`);
// switch a deal off; ask-first
const sid = await E('(game.standing[0]||{}).id');
if (sid) { await E(`setStandingOn(${sid}, false)`); R.off = await E(`game.standing[0].off`); await E(`setStandingOn(${sid}, true)`); }
await E('setStandAuto(false); setStandAsk("never")'); R.flags = await E('[game.standAuto, game.standAsk]');
await E('saveGame()'); R.saved = await E(`(s => [s.standAuto, s.standAsk])(JSON.parse(localStorage.getItem('game-trial-save-v2')))`);
// the swap view and back
await p.click('#tr [data-swap="1"]'); await p.waitForTimeout(200); R.swap = await E(`!!document.querySelector('#tr .tr-deal') && !!document.querySelector('#tr [data-swap="0"]')`);
await p.click('#tr [data-swap="0"]'); await p.waitForTimeout(200); R.back = await E(`!!document.getElementById('tr-buy')`);
R.errs = errs;
console.log(JSON.stringify(R, null, 1));
await b.close();
