// v104: storage buildings, full stores stop the work, Sell excess, and that it all survives a save.
// 1) a lumber yard holds 400 more wood; its two upgrades 1000 and 2400 (and the Storage kind is in the Build menu)
// 2) wood store full, Sell excess off: a logger's yard fills, it stops (stopFull), no hauler is sent, the card says so
// 3) Sell excess on: the cabin works again, what the store can't hold waits for sale, lots go to a nation as shipments
//    and their gold comes back; the market price of wood falls a little
// 4) the switch and the goods waiting are saved; the resource card opens and its button switches it off
// Usage: node r104storage.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', e => errs.push(e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=42`); await load();
const out = await page.evaluate(() => {
  const E = s => (0, eval)(s), R = {}; E('tutEnd()'); window.__game.stopSaving();
  const C = E('activeCountry()'); E('labGrow')(C, 30);
  for (let k = 0; k < 20; k++) E('tickAll(0.05)');
  const w0 = C.store.wood;
  const at = E('labPlace')(C, 'lumberyard', 6, 16);
  E('game.bldDirty = true'); for (let k = 0; k < 10; k++) E('tickAll(0.05)');
  R.lumberyard = [at >= 0, Math.round(C.store.wood - w0)];
  const keep = { ...C.res }; for (const r in C.res) C.res[r] = 1e5;
  E('game.research.done.add("mechanics"); game.research.done.add("railways")');
  E('tryBuild')(at, 'lumberyard2'); let bb = E('buildingAt')(at); if (bb.site) E('finishSite')(bb);
  E('game.bldDirty = true'); for (let k = 0; k < 10; k++) E('tickAll(0.05)');
  R.large = [bb.type, Math.round(C.store.wood - w0)];
  E('tryBuild')(at, 'lumberyard3'); bb = E('buildingAt')(at); if (bb.site) E('finishSite')(bb);
  E('game.bldDirty = true'); for (let k = 0; k < 10; k++) E('tickAll(0.05)');
  R.great = [bb.type, Math.round(C.store.wood - w0)];
  Object.assign(C.res, keep);
  R.storageKind = E("CATEGORIES").includes('Storage') && Object.values(E('CFG.buildings')).filter(d => d.cat === 'Storage').length;
  // 2) full store, no selling: the cabin stops
  const cab = E('labPlace')(C, 'cabin', 4, 14); E('labCars')(C, 3);
  E('game.bldDirty = true'); for (let k = 0; k < 40; k++) E('tickAll(0.05)');
  const cb = E('buildingAt')(cab);
  const fillWood = () => { C.res.wood = C.store.wood; };
  cb.buf = { wood: 79 };                          // (its yard nearly full, to save waiting for it)
  for (let k = 0; k < 2400 && !cb.stopFull; k++) { fillWood(); E('tickAll(0.05)'); }
  const powerNeedStopped = C.stopMW;
  const sent = E('game.cars').filter(v => v.job && v.job.type === 'pickup' && v.job.at === cab).length;
  R.stopped = [!!cb.stopFull, 'haulers sent', sent];
  E('showBuildingCard')(cb); R.cardSays = /Stopped: .* store of wood is full/.test(document.body.innerText); E('showBuildingCard')(null);
  // 3) Sell excess on
  const n = E('labNear')(C); E('labMeet')(n); n.stock.gold = 5000; n.hostile = false;
  const p0 = E("mktPrice('wood')"), g0 = C.res.gold;
  E("setSellExcess('wood', true)");
  let maxSale = 0, shipped = 0;
  const S0 = E('game.shipments').length;
  for (let k = 0; k < 4800; k++) { fillWood(); E('tickAll(0.05)'); maxSale = Math.max(maxSale, (C.sale && C.sale.wood) || 0); if (k % 20 === 0) shipped = Math.max(shipped, E('game.shipments').filter(S => S.pay).length); }
  R.selling = { cabinWorks: !cb.stopFull, maxWaiting: Math.round(maxSale), shipmentsPaid: shipped, gold: Math.round(C.res.gold - g0), priceBefore: +p0.toFixed(3), priceAfter: +E("mktPrice('wood')").toFixed(3), lastLot: C.sold && C.sold.wood };
  // 4) saved?
  C.sale = { wood: 33 };
  const sv = E('worldSave()');
  R.savedSwitch = !!(sv.sellX && sv.sellX.wood); R.savedPile = (sv.countries || []).some(c => c.sale && c.sale.wood === 33);
  return R;
});
console.log(JSON.stringify(out));
// the card
await page.evaluate(() => { (0, eval)('showResCard')(['wood']); });
const cardText = await page.evaluate(() => document.body.innerText.includes('Sell excess wood: on'));
await page.screenshot({ path: '/tmp/r104-card.png' });
await page.evaluate(() => { const btn = [...document.querySelectorAll('button')].find(x => /Sell excess wood/.test(x.textContent)); if (btn) btn.click(); });
const off = await page.evaluate(() => !(0, eval)("sellOn('wood')"));
console.log(JSON.stringify({ cardShowsOn: cardText, buttonSwitchesOff: off }));
console.log(errs.length ? errs : 'no errors');
await b.close();
