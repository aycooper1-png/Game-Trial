'use strict';
// Game Trial · js/42-storage-sales.js · Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card.
// Part 42 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Full stores (owner, 2026-12-09): once a territory's store of a good is full, its collectors of that good fill their
// own yard and then stop, using no power or anything else, and no hauler is sent for it ("why should the work get eaten
// on nothing?"); gold too. Storage buildings (js/01-config.js, STORE_BLD) make the stores bigger.
// Sell excess (owner): one switch per good, for all your territories. With it on, the collectors keep producing; what
// the store can't hold waits beside it (`C.sale`, up to one store's worth more) and is sold to the nations for gold:
// every few seconds a lot goes to the known nation (at peace with you, with the gold to pay) that pays best, carried as
// any other trade (your haulers to your port when there is water between, `shipGoods`), and its gold comes back to the
// territory with the goods' arrival. The price "always follows the rules of supply and demand" (`natPrice`, from the
// market's supply and demand: selling lowers it, a good only you have fetches more). On a world with no nations, the
// excess waits there and rides home on any reusable rocket already flying home, or gets a rocket of its own only when
// the load is worth SELL.rocket times the flight's fuel (owner: "rockets will only be used if necessary and the trade
// is significant in some way"); at home it is sold like the rest.
// (Gold and water are never sold: gold is what you are paid in; water only matters on dry worlds.)

const sellOn = r => !!(game.sellX && game.sellX[r]) && r !== 'gold' && r !== 'water';
// how much more of good r can wait beside C's full store to be sold
function saleLeft(C, r) {
  if (!sellOn(r) || !C.store || C.store[r] == null) return 0;
  return Math.max(0, C.store[r] * SELL.pile - ((C.sale && C.sale[r]) || 0));
}
// C's store of good r is full, with nowhere else for more to go
function storeFull(C, r) {
  return !!(C && C.store && C.store[r] != null) && (C.res[r] || 0) >= C.store[r] - 0.5 && saleLeft(C, r) < 0.5;
}
// a collector's yard holds only goods its territory has no room for: no hauler is sent, and once full it stops
function yardStopped(b, C) {
  if (!b.buf || !C) return false;
  let any = false;
  for (const r in b.buf) { if (b.buf[r] < 0.01) continue; any = true; if (!storeFull(C, r)) return false; }
  return any;
}
// goods arriving that the store can't hold: kept to be sold when the switch is on (otherwise they are lost, as before)
function saleTake(C, r, n) {
  const k = Math.min(n, saleLeft(C, r));
  if (k <= 0) return;
  (C.sale || (C.sale = {}))[r] = ((C.sale && C.sale[r]) || 0) + k;
}
// the switch (an order: the second player can use it too)
function setSellExcess(r, on) {
  if (!RESOURCES.includes(r) || r === 'gold' || r === 'water') return;
  const X = game.sellX || (game.sellX = {});
  if (on) X[r] = true; else delete X[r];
  toast(on ? `Selling excess ${saleWord(r)}: what your stores can't hold goes to the nations for gold` : `Not selling excess ${saleWord(r)} any more`);
}
const saleWord = r => r === 'wheat' ? 'food' : (r === 'rfuel' ? 'rocket fuel' : r);

// ---------- selling, every few seconds (on each world in hand, from tickAll) ----------
function stepSales() {
  const T = stepSales.t || (stepSales.t = {});        // (a clock for each world: each takes its turn in the tick)
  if (game.time < (T[WORLD] || 0)) return;
  T[WORLD] = game.time + SELL.every;
  for (const C of game.countries) {
    if (!C.alive || !C.sale) continue;
    for (const r in C.sale) {
      if (!(C.sale[r] >= 0.01)) { delete C.sale[r]; continue; }
      if (!sellOn(r)) { storeIn0(C, r, C.sale[r]); delete C.sale[r]; continue; }   // switched off: back into the store (what fits)
      if (WORLD) continue;                        // another world: it waits for a rocket home (saleRockets)
      if (C.sale[r] < SELL.min) continue;
      sellLot(C, r);
    }
  }
  if (WORLD) saleRocket();
}
// put n of r back into C's store, as far as it holds
function storeIn0(C, r, n) { const cap = C.store ? C.store[r] : Infinity; C.res[r] += Math.max(0, Math.min(n, cap - C.res[r])); }
// one lot of good r from territory C to the nation that pays best for it
function sellLot(C, r) {
  let best = null, bp = 0, amt = Math.min(C.sale[r], SELL.lot);
  for (const n of tradeNations()) {
    if (n.hostile || n.human || tradeBlock(n)) continue;   // at war, embargoed (1.55): no trade; the other player trades with you in person
    const p = natPrice(n, r, amt, false), gold = natHave(n, 'gold');
    if (gold < p * SELL.min) continue;           // can't pay for even a small lot
    if (p > bp) { bp = p; best = n; }
  }
  if (!best) return false;
  amt = Math.min(amt, Math.floor(natHave(best, 'gold') / bp));
  if (amt < SELL.min) return false;
  const pay = Math.round(amt * bp * 10) / 10;
  C.sale[r] -= amt;
  best.stock.gold = Math.max(0, (best.stock.gold || 0) - pay);   // (set aside now: it travels back with your goods' arrival)
  shipGoods({ side: 'P', C }, { side: best.id }, { [r]: amt }, { pay: { c: C.id, gold: pay } });
  mktAt = -99;                                     // the price moves with what changed hands
  (C.sold || (C.sold = {}))[r] = { n: amt, gold: pay, to: best.id, t: game.time };
  addOp('P', best.id, SELL.warm);                  // 1.55 (owner): every trade warms relations a little
  return true;
}
// a shipment of sold goods reaches its buyer: the gold is paid into the territory that sold it
function salePaid(S) {
  if (!S.pay) return;
  onWorld(0, () => { const C = liveCountry(S.pay.c); if (C) storeIn(C, { gold: realmGoldIn(C, S.pay.gold) }); });   // (1.65: a golden age)
}
// ---------- other worlds: the excess goes home by rocket, only when it must ----------
const saleValue = box => { let v = 0; for (const r in box || {}) v += (box[r] || 0) * mktPrice(r); return v; };
function saleRocket() {
  if (!mqReuseOk() || !worldGenerated(0)) return;
  if (mqAll().some(m => m.sale && m.w === WORLD)) return;    // one is planned already
  const pads = worldBuildings(0, 'lpad').length + worldBuildings(0, 'pad').length;
  if (!pads) return;
  const fuel = CFG.shuttle.legs.trip * PRICE.rfuel / PRICE.gold;   // (the flight's fuel at its base worth: rocket fuel has hardly any market)
  for (const C of game.countries) {
    if (!C.alive || !C.sale || !padsOf(C).length) continue;
    if (saleValue(C.sale) < SELL.rocket * fuel) continue;
    mqAll().push({ id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'freight', w: WORLD, to: 0, auto: true, sale: C.id });
    return;
  }
}
// the goods for sale a reusable rocket from world w to home can take along, in `room` units: taken off C's pile
function saleLoad(C, room) {
  const box = {};
  if (!C || !C.sale) return box;
  for (const r of Object.keys(C.sale).sort((a, b) => mktPrice(b) - mktPrice(a))) {   // the most valuable first
    const k = Math.floor(Math.min(C.sale[r], room));
    if (k < 1) continue;
    box[r] = k; C.sale[r] -= k; room -= k;
    if (room < 1) break;
  }
  return box;
}
// landed at home with goods for sale: they join that territory's pile and are sold from there
function saleLanded(D, box) {
  for (const r in box) if (box[r] >= 0.5) (D.sale || (D.sale = {}))[r] = ((D.sale && D.sale[r]) || 0) + box[r];
}

// ---------- the resource card: tap a resource in the top bar ----------
function showResCard(rs) {
  const C = activeCountry();
  if (!C) return;
  const P = mktPrices();
  let h = `<div class="md-title">${rs.length > 1 ? 'Materials' : resLabel(rs[0])} · ${C.short}</div><div class="md-body">`;
  for (const r of rs) {
    const have = C.res[r] || 0, cap = C.store ? C.store[r] : 0, rate = (C.rates && C.rates[r]) || 0, full = storeFull(C, r);
    h += `<p><b>${resLabel(r)}</b>: ${fmtNum(have)} of ${fmtNum(cap)} stored · ${rate >= 0 ? '+' : ''}${fmtNum(rate)}/s${r !== 'gold' && r !== 'water' && !WORLD ? ` · market ${fmtNum(P[r])} gold a unit` : ''}</p>`;
    if (full) h += `<p class="a">Full: its collectors stop once their yards fill${r !== 'gold' && r !== 'water' ? ' (switch on Sell excess to keep them working)' : ''}. A storage building holds more.</p>`;
    const sale = (C.sale && C.sale[r]) || 0, sold = C.sold && C.sold[r];
    if (sellOn(r)) h += `<p class="g">Selling the excess${sale >= 0.5 ? `: ${fmtNum(sale)} waiting ${WORLD ? 'for a rocket home' : 'for a buyer'}` : ''}${sold && game.time - sold.t < 120 ? ` · last lot ${fmtNum(sold.n)} for ${fmtNum(sold.gold)} gold` : ''}.</p>`;
  }
  h += `<p class="muted">Sell excess: when the store is full, the collectors keep working and haulers carry what it can't hold to the nation that pays best (the price follows supply and demand). On another world it waits for a rocket home, which flies only when the load is worth it.</p></div>`;
  const btns = rs.filter(r => r !== 'gold' && r !== 'water').map(r => ({ label: `${sellOn(r) ? '✓ ' : ''}Sell excess ${saleWord(r)}: ${sellOn(r) ? 'on' : 'off'}`, cls: sellOn(r) ? 'go' : '', act: () => { setSellExcess(r, !sellOn(r)); setTimeout(() => showResCard(rs), 0); } }));
  btns.push({ label: 'Close', act: () => {} });
  showModal(h, btns);
}
const resLabel = r => ({ wheat: 'Food', rfuel: 'Rocket fuel', chips: 'Chips', batteries: 'Batteries' })[r] || r.charAt(0).toUpperCase() + r.slice(1);
// tapping the resources in the top bar (gold keeps opening the market)
function bindResCards() {
  for (const el of document.querySelectorAll('#topbar .res[data-r]')) {
    const r = el.dataset.r;
    if (r === 'gold' || el.dataset.card) continue;
    el.dataset.card = '1'; el.classList.add('clickable');
    el.addEventListener('click', () => showResCard([r]));
  }
  const tech = $('res-tech');
  if (tech && !tech.dataset.card) {
    tech.dataset.card = '1'; tech.classList.add('clickable');
    tech.addEventListener('click', () => showResCard(['silicon', 'cobalt', 'chips', 'batteries', 'rfuel'].filter(r => r !== 'rfuel' || game.research.done.has('spaceflight'))));
  }
}

// ---------- (1.59, owner 2026-12-11) "Upgrade all", like the porters' ----------
// On a farm's or a collector's card: switch it on and every one of that kind, in every domain, is
// upgraded to the next version you have researched, one at a time per domain, the cheapest first, and only when the
// domain has the whole cost in its own stores (so it never empties them or asks to import). Off by default.
const UPFAM = { fish: { name: 'fisheries', types: ['fishhut','fishdock','fishery','fishplant'] }, farm: { name: 'farms', types: ['farm', 'farm2', 'farm3', 'farm4'] }, mine: { name: 'cabins, camps and derricks', types: ['cabin', 'camp', 'derrick', 'rig'] } };   // (owner: not the telescope: there is only one)
const upFamOf = type => Object.keys(UPFAM).find(f => UPFAM[f].types.includes(type)) || null;
// the next version of a building that you have researched (or null)
function nextUp(type) {
  for (const [t, d] of Object.entries(CFG.buildings)) {
    const f = Array.isArray(d.from) ? d.from : d.from ? [d.from] : [];
    if (f.includes(type) && isUnlocked(t)) return t;
  }
  return null;
}
function setAutoUp(fam, on) { if (!UPFAM[fam] && fam !== 'mega') return; (game.autoUp || (game.autoUp = {}))[fam] = !!on; }
const autoUpT = [];                              // (each world its own clock)
function stepAutoUp(dt) {
  const A = game.autoUp;
  if (!A || !(A.farm || A.fish || A.mine) || (autoUpT[WORLD] = (autoUpT[WORLD] || 0) + dt) < 3) return;
  autoUpT[WORLD] = 0;
  for (const fam of Object.keys(UPFAM)) {
    if (!A[fam]) continue;
    const T = UPFAM[fam].types, busy = new Set(), best = new Map();
    for (const b of game.buildings) if (b.site && T.includes(b.site.type) && owner[b.i]) busy.add(countryOf[b.i]);   // one at a time per domain
    for (const b of game.buildings) {
      if (!T.includes(b.type) || b.site || underway(b) || !owner[b.i] || busy.has(countryOf[b.i])) continue;
      const nx = nextUp(b.type);
      if (!nx || (nx === 'farm4' && !A.mega)) continue;
      const c = boxSum(CFG.buildings[nx].cost), was = best.get(countryOf[b.i]);
      if (!was || c < was.c) best.set(countryOf[b.i], { b, nx, c });
    }
    for (const [cid, o] of best) {
      const C = game.countries[cid];
      if (!C || !C.alive || Object.keys(shortfall(CFG.buildings[o.nx].cost, C)).length || canBuild(o.b.i, o.nx)) continue;
      tryBuild(o.b.i, o.nx);
    }
  }
}
