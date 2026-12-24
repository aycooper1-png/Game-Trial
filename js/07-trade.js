'use strict';
// Game Trial · js/07-trade.js · Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.
// Part 7 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- trade: what things are worth to a nation ----------
const PRICE = { wood: 1, stone: 1, iron: 2.5, oil: 4, wheat: 0.6, uranium: 12, gold: 6, silicon: 9, cobalt: 11, chips: 28, batteries: 24, rfuel: 5, water: 0.4 };
// the land a settlement serves: tiles of its owner within its reach, nearer to it than to any other settlement of theirs
function settlementLand(b) {
  const side = sideOf(b.i), R = CFG.settlement.reach, bx = b.i % W, by = (b.i / W) | 0, others = game.buildings.filter(q => q !== b && q.type === 'settlement' && sideOf(q.i) === side);
  const out = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const x = bx + dx, y = by + dy;
    if (!inb(x, y) || dx * dx + dy * dy > R * R) continue;
    const t = idx(x, y);
    if (sideOf(t) !== side) continue;
    const d = dx * dx + dy * dy;
    if (others.some(q => (q.i % W - x) ** 2 + (((q.i / W) | 0) - y) ** 2 < d)) continue;
    out.push(t);
  }
  return out;
}
function settlementValue(b) { const land = settlementLand(b).length; return 60 + land * 2.5 + (owner[b.i] ? (countryAt(b.i) || {}).people || 0 : 0) * 0.1; }
function offerValue(side) {
  let v = 0;
  for (const r in side.res || {}) v += (side.res[r] || 0) * (PRICE[r] || 1);
  for (const t of side.towns || []) { const b = buildingAt(t); if (b) v += settlementValue(b); }
  return v;
}
// ---------- trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there ----------
// an end of a trade: one of your domains, or a nation; where its goods leave from or arrive at (a settlement near the other)
function tradeEnd(e, toward) {
  let best = -1, bd = Infinity;
  for (const b of game.buildings) {
    if (b.type !== 'settlement' || underway(b)) continue;
    if (e.side === 'P' ? countryAt(b.i) !== e.C : aiOf[b.i] !== e.side + 1) continue;
    const d = Math.hypot(b.i % W - toward[0], ((b.i / W) | 0) - toward[1]);
    if (d < bd) { bd = d; best = b.i; }
  }
  if (best >= 0) return best;
  const [x, y] = e.side === 'P' ? [e.C.lx, e.C.ly] : [game.nations[e.side].lx, game.nations[e.side].ly];
  return idx(Math.floor(x), Math.floor(y));
}
// the goods go the way the sender's own tech allows: porters, carts, horses, carriages or trucks over land (never across
// water), a boat of their era from coast to coast, a plane only once they can fly (and only for long hauls or the sea)
const techOf = side => (side === 'P' ? game.research.done : game.nations[side].R);
const tierSpeed = id => { for (const k of ['car', 'boat', 'plane']) { const t = FLEET[k].tiers.find(x => x.id === id); if (t) return t.speed; } return 4; };
function legOf(kind, spr, line, speed) { return { kind, spr, pts: line.pts, cum: line.cum, len: line.len, speed }; }
function straightLeg(ax, ay, bx, by) { const L = Math.hypot(bx - ax, by - ay); return { pts: [[ax, ay], [bx, by]], cum: [0, L], len: L }; }
function polyLeg(pts) { const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
const overland = (a, b, max = 40000) => tilePath(a, b, i => (wet(i) ? Infinity : NET[i] ? 0.5 : 1 / terrSpeed(i)), max);
// the land tile next to a coast (ocean) tile, on a given landmass
function shoreOf(ocean, g) {
  const x = ocean % W, y = (ocean / W) | 0;
  for (const [dx, dy] of DIRS8) { const nx = x + dx, ny = y + dy; if (inb(nx, ny) && isLand(idx(nx, ny)) && landGroup(idx(nx, ny)) === g) return idx(nx, ny); }
  return -1;
}
// the way goods go between two places, over land and sea together: walking (or driving) on land, sailing on the sea,
// with a stop to load the boat at each coast. Returns the tiles, or null. A boat is only boarded at a coast.
let TP_G = null, TP_FROM = null, TP_ST = null, tpStamp = 0, tradeCache = new Map();
function tradePath(a, b, seaCost = 0.6, board = 25, maxExp = 700000, blk = false) {
  if (!TP_G) { TP_G = new Float64Array(N); TP_FROM = new Int32Array(N); TP_ST = new Int32Array(N); }
  const st = ++tpStamp, bx = b % W, by = (b / W) | 0, hk = 1;   // a greedy lean toward the goal: quick, and near enough the best
  const heapI = [], heapF = [];
  const push = (i, f) => { let k = heapI.length; heapI.push(i); heapF.push(f); while (k > 0) { const p = (k - 1) >> 1; if (heapF[p] <= f) break; heapI[k] = heapI[p]; heapF[k] = heapF[p]; k = p; } heapI[k] = i; heapF[k] = f; };
  const pop = () => { const top = heapI[0], li = heapI.pop(), lf = heapF.pop(); if (heapI.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heapI.length) break; if (c + 1 < heapI.length && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= lf) break; heapI[k] = heapI[c]; heapF[k] = heapF[c]; k = c; } heapI[k] = li; heapF[k] = lf; } return top; };
  const sea = i => biome[i] === OCEAN && !bridgeAt[i], ok = i => (sea(i) || isLand(i) || bridgeAt[i]) && !(blk && WBLK[i] && i !== a && i !== b);   // goods porters don't go through your walls
  TP_ST[a] = st; TP_G[a] = 0; TP_FROM[a] = -1; push(a, 0);
  let exp = 0, found = false;
  while (heapI.length && exp++ < maxExp) {
    const i = pop();
    if (i === b) { found = true; break; }
    const x = i % W, y = (i / W) | 0, g = TP_G[i], si = sea(i);
    for (const [dx, dy, d] of D8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (!ok(n)) continue;
      const sn = sea(n);
      if (dx && dy && (sn !== sea(idx(x + dx, y)) || sn !== sea(idx(x, y + dy)))) continue;   // no slipping between land and sea at a corner
      const ng = g + d * (sn ? seaCost : 1 / terrSpeed(n)) + (sn !== si ? board : 0);
      if (TP_ST[n] === st && TP_G[n] <= ng) continue;
      TP_ST[n] = st; TP_G[n] = ng; TP_FROM[n] = i;
      push(n, ng + Math.hypot(nx - bx, ny - by) * hk);
    }
  }
  tradePath.exp = exp;
  if (!found) return null;
  const out = [];
  for (let p = b; p !== -1; p = TP_FROM[p]) out.push(p);
  return out.reverse();
}
// opt (all optional): a, b = start and end tiles; troops = how many soldiers ride along (they walk where carts would
// go); on = what happens when it arrives (troops into a garrison, or onto a rocket)
// a port of domain C on the landmass of tile t, nearest tile u (-1: none)
function portOn(C, t, u) {
  let best = -1, bd = Infinity;
  for (const b of game.buildings) {
    if (b.type !== 'port' || underway(b) || countryAt(b.i) !== C || !sameLand(b.i, t)) continue;
    const d = Math.hypot(b.i % W - u % W, ((b.i / W) | 0) - ((u / W) | 0));
    if (d < bd) { bd = d; best = b.i; }
  }
  return best;
}
const QUAY_WAIT = 3;                               // seconds goods sit on the quay between the porter and the boat
function shipGoods(from, to, res, opt = {}) {
  const cen = e => e.side === 'P' ? [e.C.lx, e.C.ly] : [game.nations[e.side].lx, game.nations[e.side].ly];
  let a = opt.a ?? tradeEnd(from, cen(to)), b = opt.b ?? tradeEnd(to, cen(from));
  // goods traded over the water go through your ports: your haulers carry them out to your port (and the boat leaves
  // from there), and what comes to you lands at your port, where your haulers take it on into stock
  if (!opt.troops && !opt.fromPort) {
    const R0 = techOf(from.side), flies = R0.has('flight');
    const ck0 = WORLD + ':' + a + '>' + b + ':' + game.bridges.length + ':w' + wallVer;
    if (!tradeCache.has(ck0)) { if (tradeCache.size > 60) tradeCache.clear(); tradeCache.set(ck0, tradePath(a, b, undefined, undefined, opt.maxExp, true)); }
    const P0 = tradeCache.get(ck0), wetWay = P0 && P0.some(t => biome[t] === OCEAN && !bridgeAt[t]);
    if (wetWay && !flies) {
      if (from.side === 'P' && opt.a == null) {
        const port = portOn(from.C, a, b);
        if (port >= 0 && hasCarOn(from.C, a)) {
          game.hubJobs.push({ c: from.C.id, at: a, res: { ...res }, then: { type: 'tradeOut', port, to: to.side === 'P' ? { side: 'P', c: to.C.id } : { side: to.side }, ...(opt.pay ? { pay: { ...opt.pay, n: boxSum(res) } } : {}) }, car: null, since: game.time });
          return;
        }
      }
      if (to.side === 'P' && opt.b == null) {
        const port = portOn(to.C, b, a);
        if (port >= 0) { b = port; opt = { ...opt, on: { kind: 'yard', c: to.C.id, hub: port } }; }
      }
    }
  }
  const R = techOf(from.side), cart = opt.troops ? 'soldier' : roadTier(R), boat = boatTier(R), air = R.has('flight') ? (R.has('computing') ? 'cargojet' : R.has('rocketry') ? 'jet' : 'plane') : null;
  const [ax, ay] = tileCenter(a), [bx, by] = tileCenter(b);
  const smooth = P => {                           // straight stretches between corners, never over water
    const all = P.map(t => [t % W + 0.5, ((t / W) | 0) + 0.5]), key = [all[0]];
    for (let i = 0; i < all.length - 1;) { let j = Math.min(all.length - 1, i + 30); while (j > i + 1 && (gw ? crossesBlock : crossesWater)(all[i][0], all[i][1], all[j][0], all[j][1])) j--; key.push(all[j]); i = j; }
    return polyLeg(key);
  };
  const legs = [];
  const gw = !opt.troops && WBLK_ANY();             // goods (not troops) go round your walls
  const ck = WORLD + ':' + a + '>' + b + ':' + game.bridges.length + (opt.troops ? '' : ':w' + wallVer);   // the same two towns trade often: remember the way
  if (!tradeCache.has(ck)) { if (tradeCache.size > 60) tradeCache.clear(); tradeCache.set(ck, tradePath(a, b, undefined, undefined, opt.maxExp, gw)); }
  let P = tradeCache.get(ck);
  if (opt.landOnly) P = overland(a, b, 60000) || P;
  const runs = [];                                 // the path cut into stretches of land and of sea
  if (P) for (const t of P) { const sea = biome[t] === OCEAN && !bridgeAt[t]; if (!runs.length || runs[runs.length - 1].sea !== sea) runs.push({ sea, tiles: [] }); runs[runs.length - 1].tiles.push(t); }
  if (air && !opt.landOnly && (!P || P.length > 120 || runs.some(r => r.sea))) legs.push(legOf('air', air, straightLeg(ax, ay, bx, by), tierSpeed(air)));
  else if (P) for (let k = 0; k < runs.length; k++) {
    const r = runs[k];
    if (r.sea) {                                   // set down on the quay; the boat takes it across; set down on the far quay
      const T = [runs[k - 1] ? runs[k - 1].tiles.at(-1) : r.tiles[0], ...r.tiles, runs[k + 1] ? runs[k + 1].tiles[0] : r.tiles.at(-1)];
      const line = smoothLine(T, i => biome[i] === OCEAN || i === T[0] || i === T[T.length - 1]);
      const quay = p => ({ kind: 'quay', spr: null, pts: [p, p], cum: [0, 1], len: 1, speed: 1 / QUAY_WAIT });
      legs.push(quay(line.pts[0]));
      legs.push(legOf('sea', boat, line, tierSpeed(boat)));
      legs.push(quay(line.pts[line.pts.length - 1]));
    } else if (r.tiles.length > 1) legs.push(legOf('land', cart, smooth(r.tiles), tierSpeed(cart) * 0.9));
  }
  if (!legs.length) legs.push(legOf('sea', boat, straightLeg(ax, ay, bx, by), tierSpeed(boat)));   // no way at all: straight over, by boat
  if (opt.troops) for (const L of legs) if (L.kind === 'land') L.speed = Math.max(L.speed, unitStats().speed * 0.6);   // soldiers march (or ride their own trucks)
  game.shipments.push({ legs, li: 0, d: 0, res: { ...res }, w: WORLD, ...(opt.pay ? { pay: opt.pay } : {}), ...(opt.troops ? { troops: opt.troops } : {}), ...(opt.on ? { on: opt.on } : {}), fs: from.side === 'P' ? 'P' : from.side, to: to.side === 'P' ? { side: 'P', c: to.C.id } : { side: to.side } });   // (fs: who sent it, 1.65)
}
function stepShipments(dt) {
  for (const S of game.shipments) {
    if (!S.legs) { S.done = true; continue; }
    const L = S.legs[S.li];
    if (L.kind === 'quay' && (S.w || 0) === WORLD && navHolds(S.legs[S.li + 1], S.fs === 'P' ? 0 : S.fs + 1)) continue;   // 2.0: closed by warships
    if (L.kind === 'land' && game.bridges.length && (S.w || 0) === WORLD) {   // a bridge ahead: troops first, the rest take turns
      const [x0, y0] = shipmentPos(S), d0 = S.d; S.d = Math.min(L.len, S.d + 1); const [x1, y1] = shipmentPos(S); S.d = d0;
      if (!bridgeGate(shipKind(S), x0, y0, x1, y1)) continue;
    }
    S.d += L.speed * dt;
    if (S.d < L.len) continue;
    if (S.li < S.legs.length - 1) { S.li++; S.d = 0; continue; }
    S.done = true;
    const arrive = () => {
      if (S.on && S.on.kind === 'yard') { const C = liveCountry(S.on.c); if (C) toYard(C, buildingAt(S.on.hub) ? S.on.hub : -1, S.res, { type: 'stock' }); return; }
      if (S.on && S.on.kind === 'quayTroops') return troopsAtQuay(S.on);
      if (S.on && S.on.kind === 'troopsLanded') { const C = liveCountry(S.on.c); if (C) troopLeg(S.on.q, C, S.on.hub); else arriveTroops(S.on.q.on, L.pts[L.pts.length - 1]); return; }
      if (S.on) return arriveTroops(S.on, L.pts[L.pts.length - 1]);
      if (S.to.side === 'P') { const C = liveCountry(S.to.c) || nearestDomain(...L.pts[L.pts.length - 1]); if (C) { if (S.res.gold > 0 && S.fs != null && S.fs !== 'P') S.res.gold = realmGoldIn(C, S.res.gold); storeIn(C, S.res); } }   // (1.65: trade gold, a golden age)
      else { const n = game.nations[S.to.side]; if (n) for (const r in S.res) { if (r === 'iron') n.iron = (n.iron || 0) + S.res[r]; else n.stock[r] = (n.stock[r] || 0) + S.res[r]; } if (S.pay) salePaid(S); }   // (v104: goods you sold: their gold comes back)
    };
    if (S.w && S.w !== WORLD && worldGenerated(S.w)) onWorld(S.w, arrive); else arrive();
  }
  if (game.shipments.some(S => S.done)) game.shipments = game.shipments.filter(S => !S.done);
}
function shipmentPos(S) {
  const L = S.legs[S.li];
  let k = 1;
  while (k < L.cum.length - 1 && L.cum[k] < S.d) k++;
  const f = clamp((S.d - L.cum[k - 1]) / Math.max(1e-6, L.cum[k] - L.cum[k - 1]), 0, 1);
  const [x0, y0] = L.pts[k - 1], [x1, y1] = L.pts[k];
  return [lerp(x0, x1, f), lerp(y0, y1, f), Math.atan2(y1 - y0, x1 - x0)];
}
function drawShipments(z) {
  for (const S of game.shipments) {
    if (!S.legs || (S.w || 0) !== WORLD) continue;   // goods on another world's roads
    const L = S.legs[S.li], [x, y, ang] = shipmentPos(S), [sx, sy] = toScreen(x, y);
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    if (L.kind === 'quay') {                       // a pile of crates on the quay
      const s2 = clamp(z * 0.9, 8, 22);
      for (const [ox, oy] of [[-0.35, 0.1], [0.3, 0.12], [-0.02, -0.28]]) { ctx.fillStyle = '#a7743f'; ctx.fillRect(sx + ox * s2 - s2 * 0.22, sy + oy * s2 - s2 * 0.22, s2 * 0.44, s2 * 0.44); ctx.strokeStyle = '#5c3d1e'; ctx.lineWidth = 1; ctx.strokeRect(sx + ox * s2 - s2 * 0.22, sy + oy * s2 - s2 * 0.22, s2 * 0.44, s2 * 0.44); }
      if (z >= 2) { if (S.troops) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm }); else cargoBadge(sx, sy - Math.max(16, z * 1.4), S.res); }
      continue;
    }
    if (L.kind === 'amph') {                       // troops that turned their vehicles into boats: green, low in the water, slow
      const s2 = clamp(z * 1.3, 14, 36), spr = RAS[L.spr] || RAS.soldier;
      ctx.save(); ctx.translate(sx, sy); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-s2 * 0.35, s2 * 0.18, s2 * 0.45, s2 * 0.1, 0, 0, Math.PI * 2); ctx.fill();   // the wake
      if (spr) ctx.drawImage(spriteTint(spr[s2 * dpr > 44 ? 0 : 1], 'sepia(1) hue-rotate(55deg) saturate(3.2) brightness(0.85)'), -s2 / 2, -s2 * 0.6, s2, s2);
      ctx.restore();
      if (z >= 2) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm });
      continue;
    }
    if (L.kind === 'air') drawPlane({ t: S.d, grounded: false, kind: 'plane', tier: Math.max(0, FLEET.plane.tiers.findIndex(t => t.id === L.spr)) }, sx, sy, ang, z, { path: { length: L.len + 1 } });
    else {
      const s2 = L.kind === 'sea' ? Math.max(18, z * 1.6) : clamp(z * 1.15, 12, 34), spr = RAS[L.spr];
      ctx.save(); ctx.translate(sx, sy); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      if (spr) ctx.drawImage(spr[s2 * dpr > 44 ? 0 : 1], -s2 / 2, L.kind === 'sea' ? -s2 / 2 : -s2 * 0.6, s2, s2);
      ctx.restore();
    }
    if (z >= 2) { if (S.troops) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm }); else cargoBadge(sx, sy - Math.max(16, z * 1.4), S.res); }
  }
}
// ---------- spending gold: the market, rushing a building, hiring troops ----------
const goldOf = C => Math.max(0, (C && C.res.gold) || 0);
const MK_ORDER = ['gold', 'wood', 'stone', 'iron', 'wheat', 'oil', 'uranium', 'silicon', 'cobalt', 'chips', 'batteries'];
// ---------- trade (round 30): one screen for the market and for trading with nations ----------
// Owner's rules: pick who (one nation, or everyone), what you get and what you give; prices come from supply and demand
// across the map, with nothing capping them but what really limits a market (no one can sell what they don't have, or pay
// gold they don't have). Gold goes through at the market price unless you're at war with that nation; at war with most
// of the others, you get gouged. Goods for goods costs nothing extra, and anyone may refuse (refusing gold is much rarer).
// "Everyone": each nation answers with its own price (or what it would pay). Standing orders repeat a deal whenever the
// side that receives runs low (a lower level for goods that are rare on that world), never taking from a side that is low
// itself; either side may cancel at any time; nations may propose them too. Goods go by porter (by boat across water).
const TRADE = {
  e: 0.6,          // (AI's numbers) how strongly the price follows scarcity: price ~ (wanted / held) ^ e
  own: 0.5,        // how strongly a nation's own shortage or plenty moves its price
  hold: 0.5,       // a realm wants to hold this share of what it can store
  gougeFrom: 0.5,  // at war with more than this share of the other nations, prices to you rise ...
  gougeMax: 3,     // ... up to this many times, at war with all of them
  quoteLife: 90,   // seconds a nation's price stands
  standGap: 45,    // seconds between two deliveries of one standing order
  low: 0.25,       // "running low": below this share of storage (times how common the good is on that world)
  sizes: [1, 10, 100],
};
// what a nation holds of a good, and how much it wants to hold (only goods it can use)
const natHave = (n, r) => (r === 'iron' ? n.iron || 0 : (n.stock || {})[r] || 0);
function natWant(n, r) {
  const scap = 200 + (n.tiles || 0) * 0.5;
  if (r === 'iron') return (n.ironCap || CFG.storage.iron.base) * TRADE.hold;
  if (r === 'oil' && !n.R.has('petroleum')) return 0;
  if (r === 'uranium') return n.R.has('fission') ? 60 * TRADE.hold : 0;
  if (r === 'silicon' || r === 'cobalt') return n.R.has('electronics') ? 55 * TRADE.hold : 0;
  if (r === 'chips' || r === 'batteries') return 0;
  return scap * (r === 'gold' ? 0.6 : 1) * TRADE.hold;
}
// how common a good is on the world in hand: 1 for what is everywhere (fields, forests), less for rare finds
let rarAt = null, rarV = {};
function rarity(r) {
  const key = WORLD + ':' + deposits.length;
  if (rarAt !== key) {
    rarAt = key; rarV = {};
    const cnt = {}; let top = 1;
    for (const d of deposits) { const k = d.type === 'forest' ? 'wood' : d.type; cnt[k] = (cnt[k] || 0) + d.tiles.length; }
    for (const k in cnt) if (k !== 'wheat') top = Math.max(top, cnt[k]);
    for (const q of RESOURCES) rarV[q] = q === 'wheat' || q === 'wood' || q === 'stone' ? 1 : q === 'chips' || q === 'batteries' ? 0.3 : clamp(Math.sqrt((cnt[q] || 0) / top), 0.15, 1);
  }
  return rarV[r] ?? 1;
}
// "running low" for one of your territories, and for a nation
const lowOf = (C, r) => ((C.store && C.store[r]) || 500) * TRADE.low * rarity(r);
const natLow = (n, r) => natWant(n, r) * TRADE.low * 2 * rarity(r);
// the market price of a good, in gold a unit: worked out from everything held across the map against everything wanted
// (every nation, every territory of yours on the home world), every 2 s
let mktAt = -99, mktV = {};
function mktPrices() {
  if (game.time - mktAt < 2 && game.time >= mktAt) return mktV;
  mktAt = game.time;
  const S = {}, D = {};
  for (const r of RESOURCES) { S[r] = 0; D[r] = 0; }
  for (const n of game.nations) if (n.alive && n.tiles && n.stock && !n.dumb) for (const r of RESOURCES) { S[r] += natHave(n, r); D[r] += natWant(n, r); }
  onWorld(0, () => { for (const c of game.countries) if (c.alive && c.tiles) for (const r of RESOURCES) { S[r] += Math.max(0, c.res[r] || 0); D[r] += ((c.store && c.store[r]) || 0) * TRADE.hold; } });
  const v = {};
  for (const r of RESOURCES) v[r] = r === 'gold' ? 1 : PRICE[r] / PRICE.gold * Math.pow((D[r] + 1) / (S[r] + 1), TRADE.e);
  return (mktV = v);
}
const mktPrice = r => mktPrices()[r] || 1;
const mktValue = box => { let v = 0; for (const r in box || {}) v += (box[r] || 0) * mktPrice(r); return v; };
// prices to you rise when you're at war with most of the other nations (owner: "price gouged")
function gouge(n) {
  const others = game.nations.filter(m => m.alive && m.tiles && m !== n && !m.human && !m.dumb);
  if (!others.length) return 1;
  const share = others.filter(m => m.hostile).length / others.length;
  return share <= TRADE.gougeFrom ? 1 : 1 + (share - TRADE.gougeFrom) / (1 - TRADE.gougeFrom) * (TRADE.gougeMax - 1);
}
// a nation's own price for a good: the market price, moved by its own shortage or plenty after the deal
function natPrice(n, r, amt, selling) {
  if (r === 'gold') return 1;
  const want = natWant(n, r), have = natHave(n, r) + (selling ? -amt / 2 : amt / 2);
  const own = Math.pow((want + 1) / Math.max(1, have + 1), TRADE.own);
  return mktPrice(r) * clamp(own, 0.2, 5) * (selling ? gouge(n) : 1 / gouge(n));   // (its own leaning is kept moderate; the market sets the level)
}
// gold value to the nation of what it gives and what it gets
function natSide(n, box, selling) { let v = 0; for (const r in box || {}) v += (box[r] || 0) * natPrice(n, r, box[r] || 0, selling); return v; }
const greedOf = n => (n.pers.id === 'opportunist' ? 1.08 : n.pers.id === 'scholar' ? 0.97 : 1.02);
// the territory that trades: the one on screen if it is on the home world (where the nations are), else your biggest there
function tradeC() {
  if (!WORLD) return activeCountry();
  return onWorld(0, () => game.countries.filter(c => c.alive && c.tiles).sort((a, b) => b.tiles - a.tiles)[0] || null);
}
const tradeNations = () => game.nations.filter(n => n.alive && n.tiles && !n.dumb && (isKnown(n) || (typeof TR !== 'undefined' && TR.p === n.id)));   // (v94: discovered ones, or one whose counter-offer you are answering)

// ---------- a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more) ----------
// offer = { give: { res, towns }, ask: { res, towns } } (give = what you give)
function aiConsider(n, offer) {
  const op = getOp('P', n.id), get = offer.give.res || {}, giv = offer.ask.res || {};
  if (n.hostile) return { accept: false, why: "It won't trade with you while you're at war. Ask for peace first." };
  for (const r in giv) if ((giv[r] || 0) > natHave(n, r) + 0.01) return { accept: false, why: `It doesn't have ${fmtNum(giv[r])} ${saleWord(r)} to give.` };
  const gold = (get.gold || 0) > 0 || (giv.gold || 0) > 0, towns = (offer.ask.towns || []).length + (offer.give.towns || []).length;
  // anyone can refuse: a nation that dislikes you won't deal at all (much less likely when gold is on the table)
  if (op < (gold ? -60 : -30)) return { accept: false, why: `It doesn't want to deal with you (${opWord(op).toLowerCase()}).` };
  if (!towns && !boxSum(giv)) return { accept: true, why: 'Gift accepted.' };
  const townV = list => list.reduce((v, t) => { const b = buildingAt(t); return v + (b ? settlementValue(b) / PRICE.gold : 0); }, 0);
  const landPenalty = (offer.ask.towns || []).length ? 1.6 - op / 250 : 1;
  const theyGet = natSide(n, get, false) + townV(offer.give.towns || []);
  const theyGive = (natSide(n, giv, true) + townV(offer.ask.towns || []) * landPenalty) * greedOf(n);
  if (theyGet * (1 + op / 400) >= theyGive - 0.01) return { accept: true, why: op > 30 ? 'A pleasure doing business with a friend.' : 'Agreed.' };
  const more = Math.ceil(theyGive / (1 + op / 400) - theyGet);
  return { accept: false, why: `Not enough in it for them (about ${Math.max(1, more)} gold short${(offer.ask.towns || []).length ? '; land is dear' : ''}).`, more: Math.max(1, more) };
}
// carry out a trade between you (the territory nearest them on the home world) and a nation: the goods are carried
function doTrade(n, offer, C0) {
  typeof reveal === 'function' && reveal('trade');   // (2026-12-17) standing deals, once you've traded
  onWorld(0, () => {
    const C = C0 || nearestDomain(n.lx, n.ly);
    const give = {}, get = {};
    for (const r in offer.give.res || {}) { const k = Math.min(offer.give.res[r] || 0, Math.max(0, C.res[r])); C.res[r] -= k; if (k > 0) give[r] = k; }
    for (const r in offer.ask.res || {}) { const k = Math.min(offer.ask.res[r] || 0, natHave(n, r)); if (r === 'iron') n.iron -= k; else n.stock[r] -= k; if (k > 0) get[r] = k; }
    if (boxSum(give)) shipGoods({ side: 'P', C }, { side: n.id }, give);
    if (boxSum(get)) shipGoods({ side: n.id }, { side: 'P', C }, get);
    for (const t of offer.give.towns || []) handOver(t, n);
    for (const t of offer.ask.towns || []) handOver(t, 'P', C);
    addOp('P', n.id, 4 + Math.min(10, Math.max(0, mktValue(give) - mktValue(get)) / 10));
    (n.trades || (n.trades = {})).P = Math.min(25, ((n.trades || {}).P || 0) + 3);   // a trading partner earns lasting trust
    kingMem(n.id, 'P', 'trade', 3);                 // (1.82) and its king's
    alTrade(n);                                    // (the Vel'Shari's conditions count trades)
    researchDid('trade');                          // learning by doing (v89)
    mktAt = -99;                                   // the prices move with what changed hands
    game.bldDirty = true; game.landDirty = true;
  });
}
// a nation's price for what you want (and/or what it would pay for what you offer), when everyone is asked:
// it sells only what it has beyond its own low level; it pays only gold it has. Returns { accept, why, quote }
function quoteFrom(n, want, offer, C) {
  if (n.hostile) return { accept: false, why: "At war with you: it won't trade." };
  const op = getOp('P', n.id), gold = !!(want.gold || offer.gold || !boxSum(want) || !boxSum(offer));
  if (op < (gold ? -60 : -30)) return { accept: false, why: `It doesn't want to deal with you (${opWord(op).toLowerCase()}).` };
  const get = {};                                  // what it can spare of what you want
  for (const r in want) { if (r === 'gold') continue; const k = Math.floor(Math.min(want[r], natHave(n, r) - natLow(n, r))); if (k >= 1) get[r] = k; }
  const off = {}; for (const r in offer) if (r !== 'gold' && offer[r] > 0) off[r] = offer[r];
  if (boxSum(want) && !boxSum(get) && !boxSum(off)) return { accept: false, why: `It has none to spare (${Object.keys(want).join(', ')}).` };
  // the balance in gold, at its own prices: > 0 you pay, < 0 it pays you
  let bal = natSide(n, get, true) * greedOf(n) - natSide(n, off, false) * (1 + op / 400);
  bal += (want.gold || 0) - (offer.gold || 0);
  bal = Math.round(bal * 10) / 10;
  if (bal < 0 && -bal > natHave(n, 'gold')) {
    if (!boxSum(get)) return { accept: false, why: `It can't afford it (it has ${fmtNum(natHave(n, 'gold'))} gold).` };
    bal = -Math.floor(natHave(n, 'gold'));
  }
  const q = { n: n.id, get, give: off, gold: bal, until: game.time + TRADE.quoteLife, C: C.id };
  const words = [boxSum(get) ? `sells ${costText(get)}` : '', boxSum(off) ? `takes your ${costText(off)}` : '', bal > 0 ? `for ${perSec(bal)} gold` : bal < 0 ? `and pays you ${perSec(-bal)} gold` : 'straight swap'].filter(Boolean).join(' ');
  return { accept: true, why: words[0].toUpperCase() + words.slice(1) + '.', quote: q };
}
// a quote as a deal: { give: what you give, ask: what you get }
function quoteDeal(q) {
  const give = { ...q.give }, ask = { ...q.get };
  if (q.gold > 0) give.gold = (give.gold || 0) + q.gold; else if (q.gold < 0) ask.gold = (ask.gold || 0) - q.gold;
  return { give: { res: give, towns: [] }, ask: { res: ask, towns: [] } };
}
// you take a nation's price: done if they still have the goods and you the gold (a quote stands while it lasts)
function takeQuote(id) {
  const q = (game.quotes || []).find(x => x.id === id), n = q && game.nations[q.n];
  if (!q || !n || !n.alive) return toast('That price is no longer on offer');
  if (game.time > q.until) return toast(`${n.short}'s price has expired: ask again`);
  if (n.hostile) return toast(`You're at war with ${n.short}`);
  const C = onWorld(0, () => liveCountry(q.C)) || tradeC(), deal = quoteDeal(q);
  for (const r in deal.give.res) if (deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return toast(`${C.short} doesn't have ${fmtNum(deal.give.res[r])} ${saleWord(r)}`);
  for (const r in deal.ask.res) if (deal.ask.res[r] > natHave(n, r) + 0.01) return toast(`${n.short} no longer has ${fmtNum(deal.ask.res[r])} ${saleWord(r)}`);
  doTrade(n, deal, C);
  game.quotes = game.quotes.filter(x => x !== q);
  notify(`✓ Deal with ${n.short}`, `${costText(deal.ask.res)} on its way to ${C.short}${boxSum(deal.give.res) ? `; your ${costText(deal.give.res)} goes to them` : ''}.`);
  TR.msg = `✓ Deal done with ${n.short}`;
  trDraw();
}

// ---------- 1.55 (owner): trade never works against your diplomacy (idea 35) ----------
// why you can't trade with a nation now (null: you can): at war; you promised another nation not to trade with it; an
// embargo between you (or a protectorate's terms); it has come to dislike you badly (−40 or worse)
function tradeBlock(n) {
  if (!n || !n.alive) return 'it is gone';
  if (n.hostile) return "you're at war";
  const T = tradeOffWith(n.id);
  if (T) return `you promised ${shortOf(T.by)} not to trade with them`;
  if (tradeBanned('P', n.id)) return 'an embargo';
  if (getOp('P', n.id) < -40) return 'they dislike you too much';
  return null;
}
// ---------- standing orders ----------
// { id, n, C, get (what you receive each time), give (what you pay; with mkt the gold is worked out at the market price
//   each time), mkt, when: 'you' (fires when you run low on what you get) | 'them' (when they run low on what you give),
//   next (not before), sent (deliveries so far) }
function standLabel(o) {
  const n = game.nations[o.n];
  const pay = o.mkt ? `${boxSum(o.give) ? costText(o.give) + ' + ' : ''}gold at the market price` : costText(o.give) || 'nothing';
  return o.when === 'you' ? `${costText(o.get)} from ${n ? n.short : '?'} whenever you run low, for ${pay}` : `${costText(o.give)} to ${n ? n.short : '?'} whenever they run low, for ${o.mkt ? `${boxSum(o.get) ? costText(o.get) + ' + ' : ''}gold at the market price` : costText(o.get) || 'nothing'}`;
}
function addStanding(n, C, get, give, mkt, when) {
  const o = { id: (game.standSeq = (game.standSeq || 0) + 1), n: n.id, C: C.id, get: { ...get }, give: { ...give }, mkt: !!mkt, when, next: game.time + 5, sent: 0 };
  (game.standing || (game.standing = [])).push(o);
  return o;
}
function cancelStanding(id) {
  const o = (game.standing || []).find(x => x.id === id);
  if (!o) return;
  game.standing = game.standing.filter(x => x !== o);
  const n = game.nations[o.n]; if (n && n.alive) addOp('P', n.id, -2);
  toast('Standing order cancelled');
  if (trOpen()) trDraw();
}
// every 2 s on the home world: an order whose receiving side has run low delivers once (then waits TRADE.standGap)
// every 2 s on the home world: an order whose receiving side has run low delivers once (then waits TRADE.standGap).
// 1.55 (owner): war still ends it; an embargo, a promise or a nation that dislikes you pauses it (it says why, and goes on
// once that's over); you can switch one off; with "Let deals run by themselves" off, each delivery asks you first.
function stepStanding() {
  if (WORLD || !(game.standing || []).length || game.time - (stepStanding.t || 0) < 2) return;
  stepStanding.t = game.time;
  for (const o of game.standing.slice()) {
    const n = game.nations[o.n], C = liveCountry(o.C);
    if (!n || !n.alive || !C) { game.standing = game.standing.filter(x => x !== o); continue; }
    if (n.hostile) {                               // war ends it (as before 1.55)
      game.standing = game.standing.filter(x => x !== o);
      notify(`✕ ${n.short} cancels a standing order`, `${standLabel(o)}: you're at war.`, null, null, null, true);
      continue;
    }
    o.why = tradeBlock(n) || null;                 // paused, and why
    if (o.why || o.off || o.asked || game.time < o.next) continue;
    const deal = standDeal(o, n, C);
    if (!deal) continue;
    if (game.standAuto === false) {                // you asked to be asked first
      o.asked = true;
      notify(`🔁 A standing deal is due`, `${standLabel(o)}.`, [{ label: 'Go ahead', act: () => standingGo(o.id) }, { label: 'Skip this time', act: () => standingSkip(o.id) }], () => standingSkip(o.id), null, true);
      continue;
    }
    doTrade(n, deal, C);
    o.next = game.time + TRADE.standGap; o.sent++;
  }
}
// what a standing order would hand over now (null when nobody needs it, or a side would go low)
function standDeal(o, n, C) {
  const low = o.when === 'you' ? Object.keys(o.get).some(r => (C.res[r] || 0) < lowOf(C, r)) : Object.keys(o.give).some(r => natHave(n, r) < natLow(n, r));
  if (!low) return null;
  const pay = { ...o.give }, get = { ...o.get };
  if (o.mkt) { const d = mktValue(get) - mktValue(pay); if (d > 0) pay.gold = (pay.gold || 0) + Math.round(d * 10) / 10; else if (d < 0) get.gold = (get.gold || 0) + Math.round(-d * 10) / 10; }
  // nobody gives what they're low on themselves
  if (Object.keys(pay).some(r => (C.res[r] || 0) - pay[r] < (r === 'gold' ? 0 : lowOf(C, r)))) return null;
  if (Object.keys(get).some(r => natHave(n, r) - get[r] < (r === 'gold' ? 0 : natLow(n, r)))) return null;
  return { give: { res: pay, towns: [] }, ask: { res: get, towns: [] } };
}
// your answers to "a standing deal is due", and the switches (multiplayer orders)
function standingGo(id) {
  const o = (game.standing || []).find(x => x.id === id); if (!o) return;
  o.asked = false;
  const n = game.nations[o.n], C = liveCountry(o.C), deal = n && C && !tradeBlock(n) && standDeal(o, n, C);
  if (!deal) return toast('That deal is no longer due.');
  doTrade(n, deal, C); o.next = game.time + TRADE.standGap; o.sent++;
}
function standingSkip(id) { const o = (game.standing || []).find(x => x.id === id); if (o) { o.asked = false; o.next = game.time + TRADE.standGap; } }
function setStandingOn(id, on) { const o = (game.standing || []).find(x => x.id === id); if (o) { o.off = !on; o.asked = false; } if (trOpen()) trDraw(); }
function setStandAuto(on) { game.standAuto = !!on; if (on) for (const o of game.standing || []) o.asked = false; if (trOpen()) trDraw(); }
function setStandAsk(v) { game.standAsk = v === 'never' ? 'never' : 'ask'; if (trOpen()) trDraw(); }

// ---------- the trade screen ----------
const TR = { p: -1, get: {}, give: {}, side: 'get', pick: 'wood', mkt: true, stand: false, towns: { give: [], ask: [] }, custom: false, msg: '', swap: false, amt: 100 };
const trOpen = () => !!$('tr');
function showTrade(p) {
  if (p != null) { if (p !== TR.p) { TR.towns = { give: [], ask: [] }; TR.stand = false; } TR.p = p; }
  if (TR.p !== -1 && !(game.nations[TR.p] && game.nations[TR.p].alive)) TR.p = -1;
  TR.msg = '';
  toggleCmdMenu(false, true); toggleBuildMenu(false);
  showModal('<div id="tr"></div>', [{ label: 'Close', act: () => {} }]);
  trDraw();
}
const showMarket = () => showTrade();             // (the gold in the top bar and the settlement's button open it)
const fmtG = v => (v >= 100 ? fmtNum(Math.round(v)) : v >= 10 ? (Math.round(v * 10) / 10).toString() : v >= 0.1 ? (Math.round(v * 100) / 100).toString() : v > 0 ? v.toPrecision(2) : '0');
// what you get and give as one deal, with the difference in gold at the market price if that's switched on
function trDeal() {
  const give = { ...TR.give }, ask = { ...TR.get };
  for (const k of [give, ask]) for (const r in k) if (!(k[r] > 0)) delete k[r];
  let bal = 0;
  if (TR.mkt) {
    bal = Math.round((mktValue(ask) - mktValue(give)) * 10) / 10;
    if (bal > 0) give.gold = (give.gold || 0) + bal; else if (bal < 0) ask.gold = (ask.gold || 0) - bal;
  }
  return { give: { res: give, towns: TR.towns.give.slice() }, ask: { res: ask, towns: TR.towns.ask.slice() }, bal };
}
// the swap screen (goods for goods, settlements): the trade screen as it was before 1.55, behind "Swap goods ▸"
function trDrawSwap() {
  const el = $('tr');
  if (!el) return;
  TR.mkt = true;                                   // (1.55: the difference is always settled in gold at the market price)
  const C = tradeC();
  if (!C) { el.innerHTML = '<div class="md-title">Trade</div><div class="md-body">You have no territory on your home world to trade from.</div>'; return; }
  const list = MK_ORDER.filter(r => resKnown(r) || TR.get[r] || TR.give[r]);
  if (!list.includes(TR.pick)) TR.pick = list[0];
  const ns = tradeNations(), n = TR.p >= 0 ? game.nations[TR.p] : null, human = n && n.human && rivals();
  const coin = `<span class="mk-coin">${SVG.goldI}</span>`;
  const chip = (box, side) => Object.keys(box).filter(r => box[r] > 0).map(r => `<span class="tr-item"><span class="ri">${SVG[RES_ICON[r]]}</span>${fmtNum(box[r])} ${saleWord(r)}<button data-del="${side}:${r}" title="Remove">✕</button></span>`).join('') || '<span class="d">nothing yet</span>';
  const deal = trDeal(), mv = r => mktPrice(r);
  const balTxt = TR.mkt && deal.bal ? (deal.bal > 0 ? `<div class="tr-bal">+ ${fmtG(deal.bal)} gold from you, at the market price</div>` : `<div class="tr-bal g">+ ${fmtG(-deal.bal)} gold to you, at the market price</div>`) : '';
  const towns = side => {                          // land: only with one nation
    const L = byType('settlement').filter(b => !underway(b) && (side === 'give' ? countryAt(b.i) === C : aiOf[b.i] === n.id + 1))
      .sort((p, q) => (side === 'give' ? tileDist(p.i, n.lx, n.ly) - tileDist(q.i, n.lx, n.ly) : tileDist(p.i, C.lx, C.ly) - tileDist(q.i, C.lx, C.ly))).slice(0, 3);
    return L.length ? `<div class="tr-towns">${L.map(b => `<label><input type="checkbox" data-town="${side}:${b.i}" ${TR.towns[side].includes(b.i) ? 'checked' : ''}> ${side === 'give' ? 'Your' : 'Their'} ${CFG.settlement.levels[settlementLevel(b)].name.toLowerCase()} (${settlementLand(b).length} tiles)</label>`).join('')}</div>` : '';
  };
  const quotes = (game.quotes || []).filter(q => q.until > game.time && game.nations[q.n] && game.nations[q.n].alive);
  const asking = (game.envoys || []).filter(e => e.quoteG).length;
  const stand = (game.standing || []).filter(o => game.nations[o.n]);
  const r = TR.pick, have = Math.floor(Math.max(0, C.res[r] || 0));
  const canStand = n && !human && boxSum(TR.get) + boxSum(TR.give) > 0;
  const go = TR.p === -1 ? 'Ask everyone for their prices' : human ? `Offer to ${n.short}` : TR.stand ? `Propose a standing order to ${n.short}` : `Propose to ${n.short}`;
  el.innerHTML = `
    <div class="mk-head"><b>Trade</b><span class="mk-gold">${coin}${fmtNum(goldOf(C))}<small>${C.short}</small></span></div>
    <div class="tr-who"><button class="tr-p${TR.p === -1 ? ' sel' : ''}" data-p="-1">🌐 Everyone</button>${ns.map(m => `<button class="tr-p${TR.p === m.id ? ' sel' : ''}${m.hostile ? ' war' : ''}" data-p="${m.id}" title="${m.full}${m.hostile ? ' (at war)' : ''}"><i style="background:${m.hex}"></i>${m.short}${m.hostile ? ' ⚔' : ''}</button>`).join('') || '<span class="d">No nations left to trade with.</span>'}</div>
    ${n && n.hostile ? `<div class="mk-why">You're at war with ${n.short}: it won't trade until there's peace.</div>` : ''}
    ${gouge(n) > 1.01 ? `<div class="mk-why">At war with most nations: prices to you are ${Math.round((gouge(n) - 1) * 100)}% worse.</div>` : ''}
    <div class="tr-deal">
      <div class="tr-sec${TR.side === 'get' ? ' on' : ''}" data-side="get"><div class="lbl">YOU GET</div>${chip(TR.get, 'get')}${TR.side !== 'get' ? '' : ''}${n && !human ? towns('ask') : ''}</div>
      <div class="tr-sec${TR.side === 'give' ? ' on' : ''}" data-side="give"><div class="lbl">YOU GIVE</div>${chip(TR.give, 'give')}${n && !human ? towns('give') : ''}</div>
    </div>
    ${balTxt}
    <div class="tr-tabs"><button class="${TR.side === 'get' ? 'sel' : ''}" data-tab="get">Add to: You get</button><button class="${TR.side === 'give' ? 'sel' : ''}" data-tab="give">Add to: You give</button></div>
    <div class="mk-grid">${list.map(k => `<button class="mk-tile${k === r ? ' sel' : ''}" data-r="${k}"><span class="mk-ic">${SVG[RES_ICON[k]]}</span><span class="tr-price">${k === 'gold' ? 'gold' : fmtG(mv(k)) + ' g'}</span></button>`).join('')}</div>
    <div class="mk-line"><b>${r[0].toUpperCase() + r.slice(1)}</b> · ${r === 'gold' ? '' : `market ${fmtG(mv(r))} gold each · `}you have ${fmtNum(have)}</div>
    <div class="mk-sizes">${TRADE.sizes.map(k => `<button class="mk-chip" data-n="${k}">+${k}</button>`).join('')}<button class="mk-chip${TR.custom ? ' sel' : ''}" data-n="c">✎</button></div>
    ${TR.custom ? `<div class="tr-custom"><input id="tr-n" type="number" min="0" step="1" placeholder="how many"><button data-n="set">Set</button></div>` : ''}
    <div class="tr-back"><button data-swap="0">‹ Back to Buy and Sell</button><span class="d">The difference is settled in gold at the market price.</span></div>
    ${n && !human ? `<label class="tr-opt${canStand ? '' : ' off'}"><input type="checkbox" id="tr-stand" ${TR.stand ? 'checked' : ''} ${canStand ? '' : 'disabled'}> Standing order: repeat whenever ${C.short} runs low on what it gets</label>` : ''}
    <button class="mk-buy tr-go" id="tr-go">${go}</button>
    <div class="mk-msg${TR.msg ? ' on' : ''}">${TR.msg || '&nbsp;'}</div>
    ${TR.p === -1 && (quotes.length || asking) ? `<div class="lbl">THEIR PRICES${asking ? ` · ${asking} answer${asking > 1 ? 's' : ''} still on the way` : ''}</div>
      <div class="tr-quotes">${quotes.map(q => `<div class="tr-q"><i style="background:${game.nations[q.n].hex}"></i><b>${game.nations[q.n].short}</b> <span>${q.why}</span> <span class="d">${Math.max(0, Math.ceil(q.until - game.time))} s</span><button data-q="${q.id}">Accept</button></div>`).join('') || '<span class="d">Waiting for answers…</span>'}</div>` : ''}
    ${stand.length ? `<div class="lbl">STANDING ORDERS</div><div class="tr-quotes">${stand.map(o => `<div class="tr-q"><i style="background:${game.nations[o.n].hex}"></i><span>${standLabel(o)}${o.sent ? ` · ${o.sent} sent` : ''}</span><button data-cancel="${o.id}" title="Cancel this standing order">✕</button></div>`).join('')}</div>` : ''}`;
  for (const b of el.querySelectorAll('[data-p]')) b.onclick = () => { const p = +b.dataset.p; if (p !== TR.p) { TR.towns = { give: [], ask: [] }; TR.stand = false; } TR.p = p; TR.msg = ''; trDraw(); };
  for (const b of el.querySelectorAll('[data-tab]')) b.onclick = () => { TR.side = b.dataset.tab; trDraw(); };
  for (const b of el.querySelectorAll('.tr-sec')) b.onclick = e => { if (e.target.closest('button,input,label')) return; TR.side = b.dataset.side; trDraw(); };
  for (const b of el.querySelectorAll('[data-r]')) b.onclick = () => { TR.pick = b.dataset.r; trDraw(); };
  for (const b of el.querySelectorAll('[data-del]')) b.onclick = () => { const [s, q] = b.dataset.del.split(':'); delete TR[s][q]; trDraw(); };
  for (const b of el.querySelectorAll('[data-town]')) b.onchange = () => { const [s, t] = b.dataset.town.split(':'), L = TR.towns[s]; if (b.checked) L.push(+t); else L.splice(L.indexOf(+t), 1); trDraw(); };
  for (const b of el.querySelectorAll('[data-n]')) b.onclick = () => {
    const v = b.dataset.n, box = TR[TR.side];
    if (v === 'c') { TR.custom = !TR.custom; return trDraw(); }
    if (v === 'set') { const k = Math.max(0, Math.floor(+($('tr-n') || {}).value || 0)); if (k) box[TR.pick] = k; else delete box[TR.pick]; TR.custom = false; return trDraw(); }
    box[TR.pick] = (box[TR.pick] || 0) + +v; trDraw();
  };
  for (const b of el.querySelectorAll('[data-swap]')) b.onclick = () => { TR.swap = b.dataset.swap === '1'; trDraw(); };
  if ($('tr-stand')) $('tr-stand').onchange = () => { TR.stand = $('tr-stand').checked; trDraw(); };
  for (const b of el.querySelectorAll('[data-q]')) b.onclick = () => takeQuote(+b.dataset.q);
  for (const b of el.querySelectorAll('[data-cancel]')) b.onclick = () => cancelStanding(+b.dataset.cancel);
  $('tr-go').onclick = () => {
    const get = {}, give = {};
    for (const q in TR.get) if (TR.get[q] > 0) get[q] = TR.get[q];
    for (const q in TR.give) if (TR.give[q] > 0) give[q] = TR.give[q];
    if (!boxSum(get) && !boxSum(give) && !TR.towns.give.length && !TR.towns.ask.length) { TR.msg = 'Pick what you want or what you offer first'; return trDraw(); }
    const res = TR.p === -1 ? tradeAskAll(get, give, C.id) : tradePropose(TR.p, get, give, { mkt: TR.mkt, stand: TR.stand && !human, towns: TR.towns, C: C.id });
    TR.msg = (res && res.why) || '';
    if (res && res.accept) { TR.get = {}; TR.give = {}; TR.towns = { give: [], ask: [] }; TR.stand = false; }
    trDraw();
  };
}
// the trade screen (1.55, owner): tap a good, pick how much, Buy or Sell; "every time I run low" makes a buy a standing
// deal; "Sell what won't fit" per good; your standing deals with their switches. Swapping goods for goods is a button away.
function trDraw() {
  if (TR.swap) return trDrawSwap();
  const el = $('tr');
  if (!el) return;
  const C = tradeC();
  if (!C) { el.innerHTML = '<div class="md-title">Trade</div><div class="md-body">You have no territory on your home world to trade from.</div>'; return; }
  const list = MK_ORDER.filter(r => r !== 'gold' && resKnown(r));
  if (!list.includes(TR.pick)) TR.pick = list[0];
  const ns = tradeNations(), n = TR.p >= 0 ? game.nations[TR.p] : null, human = n && n.human && rivals();
  const r = TR.pick, have = Math.floor(Math.max(0, C.res[r] || 0)), cap = C.store && C.store[r] != null ? Math.floor(C.store[r]) : null;
  const block = n && !human ? tradeBlock(n) : null;
  const price = mktPrice(r) * (n ? gouge(n) : 1), gold = goldOf(C);
  const maxBuy = price > 0 ? Math.floor(gold / price) : 0, top = Math.max(10, have, maxBuy);
  TR.amt = clamp(Math.round(TR.amt || 0), 0, top);
  const amt = TR.amt, cost = amt * price;
  const coin = `<span class="mk-coin">${SVG.goldI}</span>`;
  const quotes = (game.quotes || []).filter(q => q.until > game.time && game.nations[q.n] && game.nations[q.n].alive);
  const asking = (game.envoys || []).filter(e => e.quoteG).length;
  const stand = (game.standing || []).filter(o => game.nations[o.n]);
  const selling = MK_ORDER.filter(sellOn);
  const sw = (on, attr) => `<span class="tsw"><button class="${on ? 'on' : ''}" ${attr}="1">On</button><button class="${on ? '' : 'on off'}" ${attr}="0">Off</button></span>`;
  const canRepeat = n && !human && !block;
  el.innerHTML = `
    <div class="mk-head"><b>Trade</b><span class="mk-gold">${coin}${fmtNum(gold)}<small>${C.short}</small></span></div>
    <div class="tr-who"><button class="tr-p${TR.p === -1 ? ' sel' : ''}" data-p="-1">🌐 Everyone</button>${ns.map(m => `<button class="tr-p${TR.p === m.id ? ' sel' : ''}${m.hostile || tradeBlock(m) ? ' war' : ''}" data-p="${m.id}" title="${m.full}${tradeBlock(m) ? ': ' + tradeBlock(m) : ''}"><i style="background:${m.hex}"></i>${m.short}${m.hostile ? ' ⚔' : tradeBlock(m) ? ' 🚫' : ''}</button>`).join('')}</div>
    ${block ? `<div class="mk-why">🚫 You can't trade with ${n.short} now: ${block}.</div>` : ''}
    ${gouge(n) > 1.01 ? `<div class="mk-why">At war with most nations: prices to you are ${Math.round((gouge(n) - 1) * 100)}% worse.</div>` : ''}
    <div class="mk-grid">${list.map(k => `<button class="mk-tile${k === r ? ' sel' : ''}" data-r="${k}"><span class="mk-ic">${SVG[RES_ICON[k]]}</span><span class="tr-price">${fmtG(mktPrice(k))} g</span></button>`).join('')}</div>
    <div class="mk-line"><b>${r[0].toUpperCase() + r.slice(1)}</b> · ${fmtG(price)} gold each · you have ${fmtNum(have)}${cap != null ? ` of ${fmtNum(cap)}` : ''}</div>
    <div class="tr-amt"><input type="range" id="tr-range" min="0" max="${top}" step="${top > 2000 ? 10 : 1}" value="${amt}"><input type="number" id="tr-num" min="0" value="${amt}" ${TR.edit ? '' : 'hidden'}></div>
    <div class="tr-amt-row"><span><b class="tr-edit" title="Tap to type an amount">${fmtNum(amt)} ${saleWord(r)}</b> ≈ ${fmtG(cost)} gold</span><span><button class="mk-chip" data-set="${have}">All I have</button><button class="mk-chip" data-set="${maxBuy}">All I can buy</button></span></div>
    ${n && revealed('trade') ? `<div class="lbl">HOW OFTEN (BUYING)</div><div class="tr-rep"><button class="${TR.stand ? '' : 'sel'}" data-rep="0">Once</button><button class="${TR.stand ? 'sel' : ''}${canRepeat ? '' : ' off'}" data-rep="1" ${canRepeat ? '' : 'disabled'}>Every time I run low</button></div>` : '<div class="d tr-hint">Pick a nation to make a buy repeat every time you run low.</div>'}
    <div class="tr-go2"><button class="mk-buy" id="tr-buy" ${amt < 1 || cost > gold + 0.01 || block ? 'disabled' : ''}>Buy · ${fmtG(cost)} gold</button><button class="mk-sell" id="tr-sell" ${amt < 1 || amt > have || block ? 'disabled' : ''}>Sell · +${fmtG(cost)} gold</button></div>
    <div class="mk-msg${TR.msg ? ' on' : ''}">${TR.msg || '&nbsp;'}</div>
    <div class="tr-swap"><button data-swap="1">Swap goods for goods ▸</button></div>
    ${TR.p === -1 && (quotes.length || asking) ? `<div class="lbl">THEIR PRICES${asking ? ` · ${asking} answer${asking > 1 ? 's' : ''} still on the way` : ''}</div>
      <div class="tr-quotes">${quotes.map(q => `<div class="tr-q"><i style="background:${game.nations[q.n].hex}"></i><b>${game.nations[q.n].short}</b> <span>${q.why}</span> <span class="d">${Math.max(0, Math.ceil(q.until - game.time))} s</span><button data-q="${q.id}">Take it</button></div>`).join('')}</div>` : ''}
    <div class="tr-stand">
      <div class="lbl">🔁 STANDING DEALS${stand.length + selling.length ? ` (${stand.length + selling.length})` : ''}</div>
      ${stand.map(o => `<div class="tr-srow${o.off || o.why ? ' paused' : ''}"><i style="background:${game.nations[o.n].hex}"></i><span>${standLabel(o)}<br><span class="d">${o.why ? `paused: ${o.why}` : o.off ? 'switched off' : `${o.sent || 0} time${o.sent === 1 ? '' : 's'} so far`}</span></span>${sw(!o.off, `data-so="${o.id}" data-v`)}<button class="tr-x" data-cancel="${o.id}" title="Cancel it">✕</button></div>`).join('')}
      ${selling.map(k => `<div class="tr-srow"><span class="ri">${SVG[RES_ICON[k]]}</span><span><b>Sell ${saleWord(k)} that won't fit</b><br><span class="d">to whoever pays most${(() => { const s = (C.sold || {})[k]; return s ? ` · last: ${fmtNum(s.n)} for ${fmtG(s.gold)} gold` : ''; })()}</span></span>${sw(true, `data-sxk="${k}" data-v`)}</div>`).join('')}
      ${r !== 'water' && !sellOn(r) ? `<div class="tr-srow"><span class="ri">${SVG[RES_ICON[r]]}</span><span><b>Sell ${saleWord(r)} that won't fit</b><br><span class="d">when your stores are full, to whoever pays most</span></span>${sw(false, 'data-sx')}</div>` : ''}
      ${!stand.length && !selling.length ? '<div class="d" style="font-size:12px">None yet. Buy with "Every time I run low", or switch on selling what won\'t fit.</div>' : ''}
      <button class="tr-cfg-b" data-cfg="1">⚙ ${TR.cfg ? 'Hide settings' : 'Settings'}</button>
      ${TR.cfg ? `<div class="tr-srow"><span><b>Let deals run by themselves</b><br><span class="d">Off: each one asks you first</span></span>${sw(game.standAuto !== false, 'data-sa')}</div>
      <div class="tr-srow"><span><b>Nations may propose new ones</b></span><span class="tsw"><button class="${game.standAsk === 'never' ? '' : 'on'}" data-sk="ask">Ask me</button><button class="${game.standAsk === 'never' ? 'on off' : ''}" data-sk="never">Never</button></span></div>` : ''}
    </div>`;
  for (const b of el.querySelectorAll('[data-p]')) b.onclick = () => { const p = +b.dataset.p; if (p !== TR.p) { TR.stand = false; } TR.p = p; TR.msg = ''; trDraw(); };
  for (const b of el.querySelectorAll('[data-r]')) b.onclick = () => { TR.pick = b.dataset.r; TR.msg = ''; trDraw(); };
  const setAmt = v => { TR.amt = Math.max(0, Math.floor(+v || 0)); trDraw(); };
  $('tr-range').oninput = () => { $('tr-num').value = $('tr-range').value; TR.amt = +$('tr-range').value; };
  $('tr-range').onchange = () => setAmt($('tr-range').value);
  $('tr-num').onchange = () => setAmt($('tr-num').value);
  for (const b of el.querySelectorAll('[data-set]')) b.onclick = () => setAmt(b.dataset.set);
  for (const b of el.querySelectorAll('[data-rep]')) b.onclick = () => { if (!b.disabled) { TR.stand = b.dataset.rep === '1'; trDraw(); } };
  for (const b of el.querySelectorAll('[data-swap]')) b.onclick = () => { TR.swap = b.dataset.swap === '1'; trDraw(); };
  for (const b of el.querySelectorAll('[data-sx]')) b.onclick = () => { setSellExcess(r, b.dataset.sx === '1'); trDraw(); };
  for (const b of el.querySelectorAll('[data-sxk]')) b.onclick = () => { setSellExcess(b.dataset.sxk, b.dataset.v === '1'); trDraw(); };
  for (const b of el.querySelectorAll('[data-sa]')) b.onclick = () => setStandAuto(b.dataset.sa === '1');
  for (const b of el.querySelectorAll('[data-cfg]')) b.onclick = () => { TR.cfg = !TR.cfg; trDraw(); };
  for (const b of el.querySelectorAll('.tr-edit')) b.onclick = () => { TR.edit = true; trDraw(); const x = $('tr-num'); if (x) { x.focus(); x.select(); } };
  for (const b of el.querySelectorAll('[data-so]')) b.onclick = () => setStandingOn(+b.dataset.so, b.dataset.v === '1');
  for (const b of el.querySelectorAll('[data-sk]')) b.onclick = () => setStandAsk(b.dataset.sk);
  for (const b of el.querySelectorAll('[data-q]')) b.onclick = () => takeQuote(+b.dataset.q);
  for (const b of el.querySelectorAll('[data-cancel]')) b.onclick = () => cancelStanding(+b.dataset.cancel);
  const go = (get, give, stand) => {
    // (1.59) "Everyone": straight to the nation best placed to take the deal (no asking round for prices first)
    const best = TR.p === -1 ? bestPartner(get, give) : null;
    if (TR.p === -1 && !best) { TR.msg = 'No nation can take that deal just now.'; return trDraw(); }
    const res = tradePropose(best ? best.id : TR.p, get, give, { mkt: true, stand: stand && !human && !best, C: C.id });
    if (best && res && res.why) res.why = `${best.short}: ${res.why}`;
    TR.msg = (res && res.why) || ''; if (res && res.accept) TR.stand = false;
    trDraw();
  };
  $('tr-buy').onclick = () => { if (amt >= 1) go({ [r]: amt }, {}, TR.stand); };
  $('tr-sell').onclick = () => { if (amt >= 1) go({}, { [r]: amt }, false); };
}
// (1.59) the nation best placed to take a deal: one you may trade with, that has what you want to buy (or wants what you
// sell, having little of it), and likes you best
function bestPartner(get, give) {
  const ns = tradeNations().filter(n => !n.hostile && !n.human && !tradeBlock(n));
  let best = null, bs = -Infinity;
  for (const n of ns) {
    const st = n.stock || {};
    if (Object.keys(get).some(r => (r === 'iron' ? n.iron || 0 : st[r] || 0) < get[r])) continue;
    const want = Object.keys(give).reduce((a, r) => a - (r === 'iron' ? n.iron || 0 : st[r] || 0), 0);
    const sc = getOp('P', n.id) + want * 0.01;
    if (sc > bs) { bs = sc; best = n; }
  }
  return best;
}
// refresh the open screen now and then (countdowns, answers arriving)
function stepTradeUI() { if (trOpen() && game.time - (stepTradeUI.t || 0) > 1 && !document.activeElement?.closest?.('#tr')) { stepTradeUI.t = game.time; trDraw(); } }

// ---------- the orders (multiplayer orders: plain data) ----------
// propose one deal (or a standing order) to one nation, or to the other human player
function tradePropose(nid, get, give, opt = {}) {
  const n = game.nations[nid];
  if (!n || !n.alive) return { accept: false, why: 'That nation is gone.' };
  const C = onWorld(0, () => liveCountry(opt.C)) || tradeC();
  if (!C) return { accept: false, why: 'No territory to trade from.' };
  const towns = opt.towns || { give: [], ask: [] };
  const deal = { give: { res: { ...give }, towns: (towns.give || []).slice() }, ask: { res: { ...get }, towns: (towns.ask || []).slice() } };
  if (opt.mkt) { const d = Math.round((mktValue(get) - mktValue(give)) * 10) / 10; if (d > 0) deal.give.res.gold = (deal.give.res.gold || 0) + d; else if (d < 0) deal.ask.res.gold = (deal.ask.res.gold || 0) - d; }
  for (const r in deal.give.res) if (!opt.stand && deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return { accept: false, why: `${C.short} only has ${fmtNum(Math.max(0, C.res[r] || 0))} ${saleWord(r)}.` };
  if (rivals() && n.human) { rivOffer('trade', { give: deal.give.res, ask: deal.ask.res }, n.id); return { accept: true, why: 'Offer sent: they decide.' }; }
  if (n.hostile) return { accept: false, why: `You're at war with ${n.short}.` };
  { const why = tradeBlock(n); if (why) return { accept: false, why: `Embargoed: ${why}.` }; }   // (1.55: idea 35)
  if (opt.stand) {
    const label = `Proposing a standing order: ${costText(get)} whenever ${C.short} runs low`;
    return envoyTo(n, label, () => {
      const r = aiConsider(n, deal);
      if (r.accept) { addStanding(n, C, get, give, opt.mkt, 'you'); return { accept: true, why: r.why }; }
      return r;
    }, `It runs until either of you cancels it (in the trade screen).`);
  }
  const what = [boxSum(deal.ask.res) ? `you get ${costText(deal.ask.res)}` : '', boxSum(deal.give.res) ? `you give ${costText(deal.give.res)}` : '', deal.give.towns.length || deal.ask.towns.length ? 'settlements' : ''].filter(Boolean).join('; ');
  const gift = !boxSum(deal.ask.res) && !deal.ask.towns.length;
  return envoyTo(n, gift ? `Sending a gift (${what})` : `Proposing a trade (${what})`, () => {
    for (const r in deal.give.res) if (deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return { accept: false, why: `${C.short} no longer has ${fmtNum(deal.give.res[r])} ${saleWord(r)}.` };
    const r = gift ? { accept: true, why: 'They gladly accept your gift (opinion up).' } : aiConsider(n, deal);
    if (r.accept) doTrade(n, deal, C);
    return r.accept ? r : withCounter(n, r, 'trade', { offer: deal });
  }, gift ? 'Your gift is on its way to them.' : `${boxSum(deal.ask.res) ? `${costText(deal.ask.res)} on its way to ${C.short}` : 'Done'}${boxSum(deal.give.res) ? `; your ${costText(deal.give.res)} goes to them` : ''}.`);
}
// ask every nation for its price: a courier (or message) to each; the prices come back one by one into the trade screen
function tradeAskAll(get, give, cid) {
  const C = onWorld(0, () => liveCountry(cid)) || tradeC(), ns = tradeNations().filter(n => !n.human && !tradeBlock(n));   // (1.55: not those you may not trade with)
  if (!C || !ns.length) return { accept: false, why: 'No nation to ask.' };
  if ((game.envoys || []).some(e => e.quoteG)) return { accept: false, why: 'Your couriers are still out: wait for their answers.' };
  const g = { id: (game.quoteSeq = (game.quoteSeq || 0) + 1), left: 0, yes: 0, all: 0 };
  game.quotes = (game.quotes || []).filter(q => q.until > game.time);
  for (const n of ns) {
    g.left++; g.all++;
    envoyTo(n, `Asking their price (${[boxSum(get) ? 'you want ' + costText(get) : '', boxSum(give) ? 'you offer ' + costText(give) : ''].filter(Boolean).join('; ')})`, () => quoteFrom(n, get, give, C), null, {
      quiet: true, quoteG: g.id,
      onBack: r => {
        replyLog(n, { ok: r.accept ? 'yes' : 'no', label: 'Asked their price', why: r.why, then: r.accept ? 'Their price stands for a minute and a half.' : 'Nothing changes.' });
        if (r.quote) { r.quote.id = (game.quoteSeq = (game.quoteSeq || 0) + 1); r.quote.why = r.why; r.quote.until = game.time + TRADE.quoteLife; game.quotes.push(r.quote); g.yes++; }
        if (--g.left === 0) notify(`✉ Prices are in: ${g.yes} of ${g.all} nations will deal`, g.yes ? 'Open the trade screen to take one.' : 'Nobody would deal on those terms.', null, null, () => showTrade(-1), true);
        if (trOpen()) trDraw();
      },
    });
  }
  const wire = bestComputer() >= 0 || game.research.done.has('radio');
  notify(wire ? '✉ Messages sent to every nation' : '✉ Couriers sent to every nation', wire ? 'Their prices come back in a few seconds.' : 'You can watch them on the map: each price comes back with its courier.');
  return { accept: true, why: wire ? 'Messages sent: their prices come back in a few seconds.' : 'Couriers sent: their prices come back as the couriers return.' };
}
// rush: gold pays for what's still missing (at market prices, a quarter more) and the crew's overtime: it's finished at once
function rushCost(b) {
  const S = b.site;
  if (!S) return 0;
  let g = 4 + boxSum(S.cost || {}) * 0.05;
  for (const r in S.need || {}) if (S.need[r] > 0) g += S.need[r] * mktPrice(r) * 1.25;
  return Math.ceil(g);
}
function rushSite(b) {
  const C = countryAt(b.i), g = rushCost(b);
  if (!C || !b.site) return;
  if (goldOf(C) < g) return toast(`${C.short} needs ${g} gold to rush this`);
  C.res.gold -= g;
  for (const v of game.cars) if (v.job && v.job.site === b.i) { v.job = null; v.pts = null; v.cargo = {}; }   // its car can turn round
  finishSite(b);
}
// mercenaries: troops for gold, at once (dearer as your troops get better)
const MERC = { n: 10, each: 3 };
const mercCost = () => Math.ceil(MERC.n * MERC.each * techFactor(game.research.done));
function hireTroops(b, price) {
  const C = countryAt(b.i), g = price > 0 ? Math.min(price, mercCost()) : mercCost(), room = garrisonCap(b) - (b.units || 0);
  if (!C) return;
  if (room < 1) return toast('No room for more troops here');
  if (goldOf(C) < g) {                             // short of gold here: your other territories can send it
    if (buildAuto !== 'imported' && askBuyImport(b, 'troops', { gold: g }, `${MERC.n} hired troops`)) return;
    return toast(`${C.short} needs ${g} gold to hire ${MERC.n} troops (it has ${fmtNum(goldOf(C))})`);
  }
  C.res.gold -= g; b.units = (b.units || 0) + Math.min(MERC.n, room);
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1, `+${Math.min(MERC.n, Math.floor(room))} hired`, '#f2c14e');
}
let cardOf = -1, CARD_HELD = 0;                // (CARD_HELD: when a finger or the mouse went down on the building card)
function refreshCard(force) {
  if (force) $('bcard').dataset.key = '';
  if (cardOf <= -1000) { const st = stationByN(-1000 - cardOf); return st ? showStationCard(st) : showBuildingCard(null); }
  if (cardOf === -2) return showWallCard(game.wallSel);
  if (cardOf === -3) return showRoadCard(roadSel);
  if (cardOf === -4) return showBridgeCard(bridgeSel);
  const b = cardOf >= 0 && buildingAt(cardOf);
  if (b && (owner[b.i] || game.time === 0)) showBuildingCard(b); else showBuildingCard(null);
}
function showStationCard(st) {
  cardOf = -1000 - st.n;
  const S = CFG.station, n = st.nation != null ? game.nations[st.nation] : null, cap = stationCap(st), o = orbitOf(st.x, st.y, st.vx, st.vy);
  $('bc-ic').innerHTML = SVG.rocket;
  $('bc-title').textContent = n ? `${n.short} space station` : `Space Station ${st.n}`;
  const lines = [], btns = [], inc = incomingStation(st);
  lines.push(`<b>${Math.floor(st.people)} / ${cap} people</b>${inc.people ? ` · <span class="g">+${inc.people} on the way up</span>` : ''}`);
  if (n) lines.push(`Run by ${n.full}.`);
  else {
    lines.push(`Stock: ${['wood', 'stone', 'iron'].map(r => `${Math.floor(st.res[r])} ${saleWord(r)}`).join(', ')} · level ${st.level}`);
    lines.push(`Water: ${fmtNum(st.res.water || 0)}${st.res.water > 0 ? '' : ' · <span class="a">its people are dying of thirst: a supply rocket brings water</span>'}${game.research.done.has('waterloop') ? ` (recycles ${recyclingPercent()}%)` : ''}`);
    lines.push(`Its people are all scientists: each counts ${S.research}x toward your research.`);
    const E = S.expand, can = Object.keys(E).every(r => st.res[r] >= E[r]);
    btns.push({ label: `Expand: +${S.cap} room · ${costText(E)} from its stock`, cls: can ? 'go' : '', act: () => { expandStation(st); refreshCard(true); }, off: !can });
    lines.push(bestComputer() >= 0 ? 'Supplied by your launch pads: a supply mission joins their queue whenever it needs people or goods.' : '<span class="a">Supply rockets need a computer to steer them: build a central computer and your launch pads supply it by themselves.</span>');
    orbCard(st, lines, btns);                      // 2.0 (js/67)
    dockCard(st, lines, btns);                     // 2.0 (js/64)
    lines.push(`${st.runs} supply run${st.runs === 1 ? '' : 's'} so far`);
  }
  lines.push(`Orbit: ${o.escape ? 'escaping' : `${Math.round(o.pe - DISK.R)} to ${Math.round(o.ap - DISK.R)} tiles up, once round every ${Math.round(o.period)} s`}`);
  fillCard(lines, btns);
}
// the Request boat / train / plane button on a hub's card (greyed with the reason when none can come)
function vesselBtn(b, lines, btns) {
  const kind = HUB_LINK[b.type], word = VESSEL_WORD[kind], P = vesselPlan(b.i);
  const coming = game.links.filter(L => L.a === b.i || L.b === b.i).reduce((t, L) => t + L.ships.filter(V => V.transit > 0).length, 0);
  if (coming) lines.push(`<span class="g">${coming} ${word}${coming > 1 ? 's' : ''} on the way here, as you asked.</span>`);
  if (!game.links.some(L => L.kind === kind && (L.a === b.i || L.b === b.i))) return;   // no route here yet: nothing to ask for
  btns.push(P.why ? { label: `Request ${word}: ${P.why.charAt(0).toLowerCase() + P.why.slice(1)}`, off: true, act: () => {} } : { label: `Request ${word}`, act: () => { requestVessel(b.i); refreshCard(true); } });
}
function showBuildingCard(b) {
  game.wallSel = null;
  if (!b) { $('bcard').classList.remove('show'); $('bcard').dataset.key = ''; cardOf = -1; roadSel = null; bridgeSel = null; return; }
  cardOf = b.i;
  const def = CFG.buildings[b.type], C = countryAt(b.i), lines = [], btns = [];
  $('bc-ic').innerHTML = SVG[b.type];
  $('bc-title').textContent = def.name + (underway(b) ? ' (under construction)' : '');
  if (b.site && C) { const g = rushCost(b); btns.push({ label: `Rush it with gold · ${g} gold`, cls: goldOf(C) >= g ? 'go' : '', act: () => { rushSite(b); refreshCard(true); }, off: goldOf(C) < g }); }
  if (b.site && b.site.shipIn != null && boxSum(b.site.need) >= 0.5) {
    const o = game.shipIns.find(x => x.site === b.i && x.to === WORLD);
    lines.push(`<span class="g">Materials coming by reusable rocket from ${WORLDS[b.site.shipIn].name}${o ? `: ${costText(o.res)} still to come${o.sh != null ? ' (one is on its way)' : ''}` : ''}.</span>`);
  }
  if (b.site && b.site.wet && !(b.site.cars > 0)) lines.push('<span class="r">Its materials are across the water: porters, carts and trucks can\'t swim. Build a bridge, or a port or airport at both ends.</span>');
  else if (b.site) lines.push(`<span class="a">${(b.site.cars || 0) > 0 ? `Materials on their way: ${b.site.cars} hauler${b.site.cars > 1 ? 's' : ''}${boxSum(siteHaul(b.site)) - (b.site.claim || 0) >= 0.5 ? `, ${Math.ceil(boxSum(siteHaul(b.site)) - (b.site.claim || 0))} more to carry` : ''}` : (b.site.pending || 0) > 0.5 ? 'Materials on their way by train' : b.site.ready ? 'Waiting for a free car (buy more at any settlement)' : 'Waiting for ' + (Object.entries(b.site.need).filter(([, v]) => v >= 0.5).map(([r, v]) => `${Math.ceil(v)} ${saleWord(r)}`).join(', ') || 'a delivery')}</span>`);
  if (b.type === 'settlement') lines.push(`Holds ${Math.round(settlementCap(b))} people from ${b.tiles} tiles in reach. Roads join it to the other settlements of ${C ? C.short : 'its domain'} by themselves, and haulers bring harvests here.`);
  if ((b.type === 'base' || b.type === 'fort') && !underway(b) && C && unitStats().type) btns.push({ label: `Hire ${MERC.n} troops · ${mercCost()} gold${goldOf(C) < mercCost() && buyImportPlan(b, { gold: mercCost() }) ? ' (import…)' : ''}`, act: () => { hireTroops(b); refreshCard(true); }, off: (goldOf(C) < mercCost() && !buyImportPlan(b, { gold: mercCost() })) || (b.units || 0) >= garrisonCap(b) - 0.5 });
  // (1.55, owner: the settlement's Trade button is gone: trade opens from the gold in the top bar and from diplomacy)
  if (b.type === 'settlement') for (const key of (game.noRoad || []).filter(k => k.split(':').map(Number).includes(b.i))) btns.push({ kind: 'more', label: 'Rebuild the deleted road', act: () => { roadRebuild(key); refreshCard(true); } });
  if (b.type === 'settlement' && !underway(b) && C) {     // its share of the domain's stock
    const inv = invOf(b), list = RESOURCES.filter(r => (inv[r] || 0) >= 0.5 && resKnown(r));
    const P = invPull(b, C);
    // laid out like the stock at the top of the screen: icon, name, amount, and how full its share of the stores is
    const box = r => { const cap = C.store && C.store[r] ? C.store[r] : 0, f = cap ? clamp((inv[r] || 0) / cap, 0, 1) : 0;
      return `<div class="inv-res"><span class="ic">${SVG[RES_ICON[r]] || ''}</span><div><div class="lbl">${r.toUpperCase()}</div><div class="val">${fmtNum(inv[r] || 0)}</div>${cap ? `<div class="store"><div style="width:${Math.round(f * 100)}%;background:${RES_COLOR[r] || '#c9ced6'}"></div></div>` : ''}</div></div>`; };
    lines.push(list.length ? `<div class="inv-grid" title="Goods gather here because it is ${P.why.join(', ')}. Whoever captures it takes what is stored in it.">${list.map(box).join('')}</div>` : '<span class="d">Nothing stored here yet.</span>');
  }
  if (b.type === 'base' || b.type === 'fort') lines.push(`<b class="g">${Math.floor(b.units || 0)} / ${garrisonCap(b)} ${unitStats().type.name}</b>${b.training ? ' · training' : ''}${b.incoming ? ` · ${b.incoming} on the way` : ''}${b.oil != null && unitStats().type.oil ? ` · ${fmtNum(b.oil)} oil` : ''}`);
  // 1.55 (owner): the army switches moved here from the Command menu; each still applies to every base or fort
  if (b.type === 'base' && !underway(b)) btns.push({ kind: 'switch', label: 'All bases train troops', on: !!game.recruit, act: on => { setRecruit(on); toast(on ? 'Your bases are training troops' : 'Your bases have stopped training troops'); } });
  if (b.type === 'fort' && !underway(b)) {
    btns.push({ kind: 'switch', label: 'All forts defend by themselves', tip: 'Off: they hold back and wait for your orders', on: !!game.autoDefend, act: on => setAutoDefend(on) });
    if (game.research.done.has('cais')) btns.push({ kind: 'switch', label: 'Fighting withdrawal', tip: 'Your troops back away while they shoot', on: !!game.fallback, act: on => { if (setFallBack(on)) game.fallback = on; } });
  }
  if (b.type === 'fort' && !underway(b)) {
    const st = fortState(b), ws = fortWalls(b.i);
    lines.push(st === 'breached' ? '<span class="r">Breached: it shelters no one until your soldiers mend it.</span>' : `Land within ${CFG.walls.fortReach} tiles is ${(CFG.walls.fortDefense * wallDefTech() * (st === 'cracked' ? 0.6 : 1)).toFixed(1)}x harder for raiders to take${st === 'cracked' ? ' (cracked: weaker until mended)' : ''}.`);
    lines.push(`Health ${Math.ceil(fortMax(b) - (b.dmg || 0))} / ${Math.ceil(fortMax(b))}${b.dmg > 0.01 ? (game.armies.some(a => a.rep === 'f' + b.i) ? ' · <span class="g">being mended</span>' : ' · waiting to be mended') : ''}`);
    if (ws.length) btns.push({ label: `Wall: upgrades and repairs (${wallGroupOf(ws[0]).length} stretch${wallGroupOf(ws[0]).length > 1 ? 'es' : ''})`, act: () => showWallCard(ws[0]) });
  }
  if (HARVESTS[b.type] && b.work) {
    const w = DEP_KINDS.filter(k => b.work[k]).map(k => `${b.work[k]} ${k === 'wheat' ? (CFG.buildings[b.type].fish ? 'water' : 'field') : k} tiles`).join(', ');
    const load = boxSum(b.buf || {});
    lines.push(`Works ${w || 'nothing in reach'}`);
    lines.push(`Pickup yard · ${fmtNum(load)} / ${fmtNum(yardCapacity(b))}${load >= 0.5 ? ' waiting for a hauler' : ''}`);
    if (b.stopFull || (b.full && C && yardStopped(b, C))) lines.push(`<span class="a">Stopped: ${C.short}'s store of ${Object.keys(b.buf).filter(r => b.buf[r] >= 0.01).map(saleWord).join(' and ')} is full.</span> A storage building holds more; Sell excess (tap it in the top bar) keeps it working.`);
  }
  if (b.type !== 'settlement' && !underway(b)) {
    if (isConnected(b)) lines.push('<span class="g">On the road network: haulers and troops move fast from here.</span>');
    else {
      const P = connectPlan(b);
      lines.push(P.why ? `<span class="d">Not on a road (${P.why.toLowerCase()}). Haulers and troops go slower off-road.</span>` : '<span class="d">Not on a road yet: haulers and troops go slower off-road.</span>');
    }
    // Connect to road (round 28): two choices, the nearest road or a spot you pick within 30 tiles; one of each
    if (!isConnected(b) || connectChoices(b).some(o => !o.off)) btns.push({ label: 'Connect to road…', cls: isConnected(b) ? '' : 'go', act: () => askConnect(b) });
  }
  if ((b.type === 'fort' || b.type === 'base' || b.type === 'settlement') && !underway(b) && (b.units || 0) >= 1) btns.push({ kind: 'more', label: 'Transfer troops…', act: () => showTransfer(b) });
  if (b.type === 'settlement' && (b.units || 0) >= 1) lines.push(`<b>${Math.floor(b.units)} troops</b> stay here: this territory has no fortress or base left.`);
  if (b.type === 'fort' && !underway(b) && isUnlocked('fort')) btns.push({ label: 'Build a wall…', act: () => { game.wallFrom = b.i; showBuildingCard(null); wallHint(); } });
  // a settlement, port or airport: your cars, boats or planes. Buy more; order the whole fleet upgraded.
  const fk = { settlement: 'car', port: 'boat', airport: 'plane' }[b.type];
  if (fk && !underway(b) && tierOpen(fk) >= 0) {
    const F = fleetSummary(fk), T = FLEET[fk].tiers[Math.max(0, F.tgt)], busy = fk === 'car' ? F.list.filter(v => v.job).length : F.list.filter(v => v.cargo).length;
    const tiers = {};
    for (const v of F.list) { const n = FLEET[fk].tiers[workTier(v)].name; tiers[n] = (tiers[n] || 0) + 1; }
    // 1.55 (owner: "much more clear that the button ... is for buying porters, and ... that is the cost of a porter")
    const one = T.name.toLowerCase().replace(/s$/, ''), mix = Object.keys(tiers).length > 1;
    lines.push(`<div class="fleet-line"><span class="fl-ic">${SVG[T.id] || ''}</span><span><b>${F.count} ${mix ? FLEET[fk].name : (F.count === 1 ? one : T.name.toLowerCase())}</b>${mix ? ` (${Object.entries(tiers).map(([n, k]) => `${k} ${n.toLowerCase()}`).join(', ')})` : ''}${F.count ? ` · ${busy} busy` : ''}${fk === 'car' ? ` · carry ${T.cargo} each` : ''}</span></div>`);
    const imp = fk === 'car' && C && missingFor(T.cost, C) && buyImportPlan(b, T.cost);
    btns.push({ label: `Buy 1 ${one} · ${costText(T.cost)}`, html: `<span class="buy-plus">＋</span><span class="buy-t"><b>Buy 1 ${one}</b><span class="buy-c">costs ${costHtml(T.cost, C)}${imp ? ' (import…)' : ''}</span></span>`, cls: 'go buy', act: () => { buyVehicle(fk, b.i); if (!modalOpen) showBuildingCard(b); } });
    if (fk === 'car' && C) {                         // call one over from where your haulers have least to do
      const coming = game.cars.filter(v => !v.gone && v.call && v.call.to === b.i && (v.call.w || 0) === WORLD).length;
      if (coming) lines.push(`<span class="g">${coming} hauler${coming > 1 ? 's' : ''} on the way here, as you asked.</span>`);
      btns.push({ label: `Request ${carWord()}`, act: () => askPorter(b) });
    }
    if (fk !== 'car') vesselBtn(b, lines, btns);   // round 30: Request boat / plane
    if (F.behind && F.tgt > 0) lines.push(`<span class="a">Upgrading to ${FLEET[fk].tiers[F.tgt].name.toLowerCase()}: ${F.behind} still to refit (${costText(F.leftCost)} left), each as it next calls in.</span>`);
    if (F.up) btns.push({ label: `Upgrade all to ${F.up.name.toLowerCase()} · ${costText(F.upCost)}`, html: `<span class="buy-plus">⬆</span><span class="buy-t"><b>Upgrade all</b><span class="buy-c">to ${F.up.name.toLowerCase()} · ${boxSum(F.upCost) ? costHtml(F.upCost, C) : 'free'}</span></span>`, cls: 'buy', act: () => { orderUpgrade(fk); showBuildingCard(b); } });
  }
  // a rail station: upgrade every train (steam, diesel, electric bullet trains)
  if (b.type === 'station' && !underway(b) && tierOpen('rail') >= 0) {
    vesselBtn(b, lines, btns);                     // round 30: Request train
    const F = fleetSummary('rail'), T = FLEET.rail.tiers, tiers = {};
    for (const v of F.list) { const n = T[Math.max(0, v.tier)].name; tiers[n] = (tiers[n] || 0) + 1; }
    lines.push(`<b>${F.count} train${F.count === 1 ? '' : 's'}</b>${F.count ? ` (${Object.entries(tiers).map(([n, k]) => `${k} ${n.toLowerCase()}`).join(', ')})` : ': each rail line comes with one'}`);
    if (F.behind && F.tgt > 0) lines.push(`<span class="a">Upgrading to ${T[F.tgt].name.toLowerCase()}: ${F.behind} still to refit (${costText(F.leftCost)} left).</span>`);
    if (F.behind) lines.push('A porter brings parts to stranded trains. Trackside work closes the line for ' + (5 * SCHED.stop) + ' seconds.');
    if (F.up) btns.push({ label: `Upgrade all trains to ${F.up.name.toLowerCase()} · ${costText(F.upCost)}`, cls: 'go', act: () => { orderUpgrade('rail'); showBuildingCard(b); } });
    else if (!F.behind) {
      const nx = T.find(t => t.tech && !game.research.done.has(t.tech));
      lines.push(`<span class="d">Your trains are the best you can build${nx ? `. Next: ${nx.name.toLowerCase()} (${TECH[nx.tech].name})` : ''}.</span>`);
    }
    const run = F.list.filter(v => v.tier >= 0 && v.tier < (v.paid ?? 0)).length;
    if (run) lines.push(`<span class="a">${run} running a tier lower for want of ${T[2].mw && F.list.some(v => (v.paid ?? 0) >= 2) ? 'power or oil' : 'oil'}.</span>`);
  }
  // a station, port or airport: what's in its inventory (goods off the trains waiting for a hauler, or waiting to board)
  if (linkKind(b.type) && !underway(b)) {
    const box = {}, add = o => { for (const r in o) if (o[r] >= 0.5) box[r] = (box[r] || 0) + o[r]; };
    let toSite = 0;
    for (const H of game.hubJobs) if (!H.done && H.at === b.i) { add(H.res); if (H.then && H.then.type === 'site') toSite++; }
    for (const L of game.links) for (const e of ['a', 'b']) if ((e === 'a' ? L.a : L.b) === b.i) { add((L.out || {})[e] || {}); for (const q of (L.req || {})[e] || []) add(q.res); }
    const txt = Object.entries(box).filter(([, v]) => v >= 0.5).map(([r, v]) => `${fmtNum(v)} ${saleWord(r)}`).join(', ');
    lines.push(txt ? `<b>In this ${HUB_NAME[linkKind(b.type)]}:</b> ${txt}${toSite ? ` · ${toSite} load${toSite > 1 ? 's' : ''} for building sites, waiting for a hauler` : ''}` : `Its inventory is empty.`);
    if (linkKind(b.type) === 'rail') lines.push(stationNearSettlement(C, b.i) ? 'By a settlement: goods for your stock are unloaded straight into it here.' : 'Goods unloaded here wait for a hauler to take them on.');
  }
  if (b.type === 'computer' && !underway(b) && C) computerLines(b, C, lines, btns);
  if (b.type === 'datacenter' && !underway(b) && C) { const cb = compOf(C); lines.push(cb ? ((cb.lvl || 0) >= 3 ? `Part of the AI's brain in ${C.short}: compute ${aiCompute(C)}.` : `Makes ${C.short}'s ${COMP[cb.lvl || 0].short} 1% more effective.`) : `<span class="a">No central computer in ${C.short} yet: it does nothing until there is one.</span>`); }
  if (b.type === 'chipfab' && !underway(b) && C) chipCard(b, C, lines, btns);
  if (b.type === 'rocketfab' && !underway(b) && C) fabCard(b, C, lines, btns);
  if (b.type === 'university' && !underway(b) && C) {   // what it costs now, and why; the on/off switch (owner, 2026-12-03)
    const B = uniBill();
    lines.push(game.uniOff ? '<b class="a">Closed by you:</b> no upkeep, and no research from Mechanics on.' : b.unpaid ? `<b class="r">Closed:</b> your territories${WORLD ? ' here' : ''} can't pay its gold, or even half its wheat. Research from Mechanics on has stopped; it reopens by itself once they can.` : uniWheatK < 0.98 ? `<b>Open:</b> research is ${Math.round((uniBonus() - 1) * 100)}% faster <span class="a">(short of wheat: only ${Math.round(uniWheatK * 100)}% of it paid; all of it makes it 15%)</span>.` : '<b>Open:</b> research is 15% faster.');
    lines.push(`Upkeep: <b>${perSec(B.gold)} gold and ${perSec(B.wheat)} food a second</b> (${Math.round(B.share * 100)}% of your realm's gold income and of its wheat to spare). It grows with your realm's size, income and progress. Gold must be paid in full; with less than half the wheat it closes.`);
    const canExplore = () => !game.uniOff && !b.unpaid && uniWorks() && myUni() === b;
    if (canExplore()) {
      const question = 'Do you want to explore the secrets of the world?';
      btns.push({ label: question, html: `<small style="color:#ff7878;font-weight:700;font-size:13px">${question}</small>`, act: () => {
        if (canExplore()) window.open('https://aycooper1-png.github.io/Pirate-World/', '_blank', 'noopener,noreferrer');
        else refreshCard(true);
      } });
    }
    btns.push({ kind: 'switch', label: '🎓 University open', tip: 'Off: no upkeep, and no research from Mechanics on', on: !game.uniOff, act: on => setUniOn(on) });   // (1.55: a switch)
  }
  if (b.type === 'pad' && !underway(b)) padCard(b, C, lines, btns);   // missions, the queue, Build…, Colony ship…, Fly the rocket
  if (b.type === 'receiver' && !underway(b)) lines.push(dysonStage() === 'done' ? `<span class="g">Receiving ${CFG.buildings.receiver.gen} MW from the Dyson swarm round the sun.</span>` : dysonStage() === 'building' ? `Receiving ${Math.round(CFG.buildings.receiver.gen * dysonPower())} MW: the swarm is still being built.` : '<span class="a">Idle: there is no Dyson swarm yet. Start it from a launch pad at home. (Receivers can only draw on the nearest star: your sun.)</span>');
  if (b.type === 'terraformer' && !underway(b)) {
    lines.push(`Greening the desert within ${CFG.buildings.terraformer.reach} tiles${C && (C.sat ?? 1) < 0.3 ? ': <span class="r">not enough power</span>' : ''}. Green land holds people like home does.`);
    const P = terraOf(), have = poweredTerraformers(), need = terraNeed();
    lines.push(P.done ? '<span class="g">This whole world is terraformed.</span>' : have >= need ? `<span class="g">The whole planet is greening: ${terraPct()}% done.</span> When it's finished, the bubble habitats come down.` : `<b>${have} of ${need}</b> powered terraformers on this world: with ${need}, the whole planet starts to green (${terraPct()}% green so far).`);
  }
  if (b.type === 'lpad' && !underway(b)) {
    const n = game.shuttles.filter(sh => sh.state === 'fly' && sh.plan.some(p => (p.w || 0) === WORLD && p.i === b.i)).length;
    const here = game.shuttles.filter(sh => sh.w === WORLD && sh.at === b.i && sh.state !== 'docked');
    lines.push(`Reusable rockets land here: trucks take the cargo away, then tow the rocket to a launch pad to load and fuel.${n ? ` <b>${n} on the way.</b>` : ''}`);
    for (const sh of here) lines.push(sh.note ? `<span class="a">A rocket waits here: ${sh.note.toLowerCase()}.</span>` : sh.state === 'tow' ? 'A rocket is being towed to the launch pad.' : 'A rocket has just landed.');
  }
  lookBtns(b, C, lines, btns);                     // 2.0 (js/66)
  skyCard(b, lines);                               // 2.0 (js/63)
  navCard(b, C, lines, btns);                      // 2.0 (js/62)
  groundCard(b, C, lines);                         // 2.0 (js/60)
  waterCardLines(b, C, lines);                     // ice drills, ice melters and water recyclers (v97)
  const fam = upFamOf(b.type);                     // (1.59) upgrade every one of this kind as you can afford it
  if (fam && !b.site && (nextUp(b.type) || UPFAM[fam].types.some(t => t !== b.type && nextUp(t)))) {
    btns.push({ kind: 'switch', label: `Upgrade all ${UPFAM[fam].name}`, tip: 'Every one in every domain is upgraded to the best version you have researched, one at a time, whenever that domain can pay for it', on: !!(game.autoUp && game.autoUp[fam]), act: on => setAutoUp(fam, on) });
    if (fam === 'farm' && isUnlocked('farm4')) btns.push({ kind: 'switch', label: 'Include Mega Farms', tip: 'Allow automatic upgrades to spend 5 chips per Mega Farm. Manual upgrades are always available.', on: !!game.autoUp?.mega, act: on => setAutoUp('mega', on) });
  }
  for (const [t, d] of Object.entries(CFG.buildings)) {          // upgrades that sit on this one
    const from = Array.isArray(d.from) ? d.from : [d.from];
    if (!underway(b) && !b.site && from.includes(b.type) && isUnlocked(t)) btns.push({ label: `Upgrade: ${d.name}`, act: () => { showBuildingCard(null); setTool(t); if (game.ghost) { game.ghost.i = b.i; game.ghost.set = true; updateConfirm(); } } });
  }
  if (idleCollector(b)) lines.push('<span class="r">Nothing to harvest here: nothing in its reach is left for it to work. Deconstruct it, or build it somewhere else.</span>');
  if (owner[b.i] && C) {                           // taking it down
    if (b.raze) lines.push(b.raze.stage === 'haul' ? `<span class="a">${b.raze.abort ? 'Aborted' : 'Being taken down'}: waiting for a hauler to carry ${b.raze.h && boxSum(b.raze.h.res) >= 0.5 ? costText(Object.fromEntries(Object.entries(b.raze.h.res).map(([r, n]) => [r, Math.round(n)]))) : 'the materials'} to the nearest settlement.</span>` : '<span class="a">Coming down…</span>');
    else if (b.site) btns.push({ label: b.site.type !== b.type ? 'Abort upgrade' : 'Abort construction', act: () => askAbort(b) });
    else btns.push({ kind: 'trash', label: 'Deconstruct', act: () => askRaze(b) });   // (1.55: a 🗑 in the card's corner)
  }
  fillCard(lines, btns);
}
