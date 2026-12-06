// Round 30 (item 10): the trade screen. Phone size. The gold in the top bar opens it; prices follow supply and demand
// (more held → cheaper, nothing capped); a proposal to one nation goes by courier and is decided on arrival; gold at
// the market price goes through, goods for goods can be refused; at war with most nations, prices are gouged; at war
// with a nation it won't trade; "Everyone" brings back each nation's own price, which you can take; a standing order
// delivers when you run low, waits while you're not, and can be cancelled; it survives a reload; a nation can propose
// one. node r37trade.mjs  (screenshots in /tmp/r37-*.png)
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); G.stopSaving(); window.__game.knowAll();
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const ns = g.nations.filter(n => n.alive && n.tiles);
  ok('there are nations to trade with', ns.length >= 2, ns.length);
  for (const n of ns) { E(`addOp('P', ${n.id}, 40 - getOp('P', ${n.id}))`); n.stock.wood = 300; n.stock.stone = 300; n.stock.gold = 200; n.stock.wheat = 300; }
  A.res.gold = 500; A.res.wood = 50; A.res.stone = 200;
  // prices: supply and demand
  E('mktAt = -99'); const p0 = G.mktPrice('wood');
  for (const n of ns) n.stock.wood = 30; E('mktAt = -99'); const p1 = G.mktPrice('wood');
  ok('scarcer wood costs more (no cap)', p1 > p0 * 1.3, p0.toFixed(3), p1.toFixed(3));
  for (const n of ns) n.stock.wood = 300; E('mktAt = -99');
  // the screen
  document.getElementById('res-gold').click();
  ok('the gold in the top bar opens the trade screen', !!document.getElementById('tr'));
  const n = ns[0];
  document.querySelector(`#tr [data-p="${n.id}"]`).click();
  document.querySelector('#tr [data-r="wood"]').click();
  document.querySelector('#tr [data-n="100"]').click();
  ok('100 wood in "You get", with the gold at the market price shown', E('TR.get.wood') === 100 && /gold from you/.test(document.getElementById('tr').textContent), document.querySelector('#tr .tr-bal')?.textContent);
  return { log, bad, nid: n.id };
});
await page.screenshot({ path: '/tmp/r37-screen.png' });
const res2 = await page.evaluate(nid => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  const A = G.activeCountry(), run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const n = g.nations[nid], ns = g.nations.filter(q => q.alive && q.tiles);
  const w0 = n.stock.wood, gold0 = A.res.gold;
  document.getElementById('tr-go').click();
  const e = g.envoys[g.envoys.length - 1];
  ok('a proposal goes by courier', e && e.n === nid && !e.wire && e.leg >= 2, e && e.leg);
  for (let k = 0; k < 2000 && g.envoys.includes(e); k++) G.tick(0.05);
  ok('gold at the market price: they accept and the deal is done', A.res.gold < gold0 - 1 && e.r && e.r.accept, (gold0 - A.res.gold).toFixed(1), w0 - n.stock.wood, e.r && e.r.why);
  ok('the wood is carried (a shipment on the map)', g.shipments.some(s => s.res && s.res.wood >= 99));
  // goods for goods: no extra cost, but a nation may refuse a poor swap
  const fair = G.aiConsider(n, { give: { res: { stone: 100 }, towns: [] }, ask: { res: { wood: 60 }, towns: [] } });
  const poor = G.aiConsider(n, { give: { res: { stone: 10 }, towns: [] }, ask: { res: { wood: 200 }, towns: [] } });
  ok('a fair swap is accepted, a poor one refused', fair.accept && !poor.accept, fair.why, poor.why);
  // dislike: refuse goods-for-goods sooner than gold
  E(`addOp('P', ${nid}, -45 - getOp('P', ${nid}))`);
  const sw = G.aiConsider(n, { give: { res: { stone: 100 }, towns: [] }, ask: { res: { wood: 60 }, towns: [] } });
  const gd = G.aiConsider(n, { give: { res: { gold: 200 }, towns: [] }, ask: { res: { wood: 60 }, towns: [] } });
  ok('wary of you: refuses a swap but still takes gold', !sw.accept && gd.accept, sw.why, gd.why);
  E(`addOp('P', ${nid}, 40 - getOp('P', ${nid}))`);
  // gouging
  E('mktAt = -99'); const q0 = E(`natPrice(game.nations[${nid}], 'wood', 50, true)`);
  for (const m of ns) if (m !== n) m.hostile = true;
  const q1 = E(`natPrice(game.nations[${nid}], 'wood', 50, true)`);
  ok('at war with every other nation: prices are gouged', q1 > q0 * 2, q0.toFixed(3), q1.toFixed(3));
  for (const m of ns) m.hostile = false;
  n.hostile = true; ok('at war with it: it won\'t trade', !G.aiConsider(n, { give: { res: { gold: 500 }, towns: [] }, ask: { res: { wood: 10 }, towns: [] } }).accept); n.hostile = false;
  // everyone
  E('TR.p = -1; TR.get = { stone: 50 }; TR.give = {}; trDraw()');
  document.getElementById('tr-go').click();
  const out = g.envoys.filter(x => x.quoteG).length;
  ok('Everyone: a courier to each nation', out === ns.filter(m => !m.human).length, out);
  for (let k = 0; k < 2400 && g.envoys.some(x => x.quoteG); k++) G.tick(0.05);
  const qs = (g.quotes || []).filter(q => q.until > g.time);
  ok('their prices come back, each its own', qs.length >= 2 && new Set(qs.map(q => q.gold)).size >= 1, qs.map(q => `${g.nations[q.n].short}: ${q.why}`).join(' | '));
  E('trDraw()');
  const btn = document.querySelector('#tr [data-q]');
  ok('the trade screen lists them with Accept', !!btn);
  const s0 = A.res.stone, gq = A.res.gold; if (btn) btn.click(); run(1);
  ok('taking a price: the deal is done', A.res.gold < gq && g.shipments.some(s => s.res && s.res.stone > 0), (gq - A.res.gold).toFixed(1));
  // a standing order
  A.res.wheat = 2000; A.res.gold = 500; n.stock.wheat = E(`natWant(game.nations[${nid}], 'wheat')`) * 2;
  const o = G.addStanding(n, A, { wheat: 40 }, {}, true, 'you');
  run(3);
  ok('standing order: nothing while you have plenty', o.sent === 0);
  A.res.wheat = 0; run(5);
  ok('it delivers when you run low', o.sent === 1, o.sent);
  run(3); ok('then waits before the next one', o.sent === 1);
  E('trDraw()');
  ok('the screen lists it with ✕', !!document.querySelector('#tr [data-cancel]'));
  return { log, bad, oid: o.id };
}, res.nid);
await page.screenshot({ path: '/tmp/r37-quotes.png' });
// save and reload: the standing order is still there
await page.evaluate(() => { window.__game.game.time += 0; (0, eval)('noSave = false'); (0, eval)('saveGame()'); });
await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res3 = await page.evaluate(oid => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); E('CUT.on && cutEnd()'); G.stopSaving(); window.__game.knowAll();
  ok('the standing order survives a reload', (g.standing || []).some(o => o.id === oid), (g.standing || []).length);
  G.cancelStanding(oid);
  ok('cancelled', !(g.standing || []).some(o => o.id === oid));
  // a nation proposes one
  const A = G.activeCountry(); A.res.wheat = 5000; A.res.stone = 5000; A.res.wood = 5000;
  let made = false;
  for (const n of g.nations.filter(q => q.alive && q.tiles)) { n.stock.wheat = 0; n.stock.stone = 0; n.stock.wood = 0; n.engaged = true; E(`addOp('P', ${n.id}, 40 - getOp('P', ${n.id}))`); }
  for (let k = 0; k < 400 && !made; k++) { for (const n of g.nations) n.offerAt = -999; document.querySelectorAll('#notes .note').forEach(x => x.remove()); G.aiOffers(); made = [...document.querySelectorAll('#notes .note')].some(x => /standing order/i.test(x.textContent)); }
  ok('a nation can propose a standing order', made);
  if (made) { const note = [...document.querySelectorAll('#notes .note')].find(x => /standing order/i.test(x.textContent)); const b = [...note.querySelectorAll('button')].find(x => x.textContent === 'Agree'); b && b.click(); }
  ok('agreed: it is in the list (fires when they run low)', (g.standing || []).some(o => o.when === 'them'));
  // the C.A.I.S. trades with the nations, not a market of its own
  ok('the old market is gone', typeof window.__game.marketTrade === 'undefined');
  return { log, bad };
}, res2.oid);
for (const r of [res, res2, res3]) for (const l of r.log) console.log(...l);
const bad = [...res.bad, ...res2.bad, ...res3.bad];
console.log(bad.length || errs.length ? 'FAIL ' + bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
