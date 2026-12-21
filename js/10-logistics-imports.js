'use strict';
// Game Trial · js/10-logistics-imports.js · Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.
// Part 10 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
// (inside a domain, roads do the carrying). A vehicle shuttles along each link. It carries each end's share of the other's new output
// (as before), people moving toward room, and consignments: goods bound for a construction site somewhere,
// which board first. A consignment rides link after link until it reaches its domain. Troops use the links too.
// ======================================================================
const CARGO_RES = RESOURCES;
const emptyBox = resBox;
const boxSum = o => { let t = 0; for (const k in o) t += o[k] || 0; return t; };
const underway = b => !!((b.site && b.site.type === b.type) || (b.raze && !b.raze.keep));   // still being built, or being taken down (an upgrade keeps working meanwhile)
// what one vehicle on a link of this kind carries, and how fast, with your techs
const LINK_FLEET = { sea: 'boat', air: 'plane', rail: 'rail', road: 'car' };
function rideSpeed(kind) { const f = LINK_FLEET[kind], t = Math.max(0, tierOpen(f)); return FLEET[f].tiers[t].speed; }
function linkStats(kind, R = game.research.done) {
  const T = CFG.transport[kind], st = { cargo: T.cargo, people: T.people, speed: T.speed };
  for (const id of R) {
    const fx = CFG.techFx[id] && CFG.techFx[id][kind];
    if (fx) { st.cargo *= fx.cargo || 1; st.people *= fx.cargo || 1; st.speed *= fx.speed || 1; }
  }
  return st;
}
function unloadAt(V, C, hub = -1) {
  const cg = V.cargo;
  if (cg && C) {
    const goods = {};
    for (const r of CARGO_RES) if (cg[r]) goods[r] = cg[r];
    if (boxSum(goods) > 0) toYard(C, hub, goods, { type: 'stock' });
    C.people += cg.people || 0;
    for (const q of cg.req || []) { if (q.intra) intraArrive(C, hub, q); else deliver(q, C, hub); }
  }
  V.cargo = null; V.to = -1;
}
// goods carried inside a domain reach a station: change trains if there's another line to ride, else get off here.
// Bound for the stock at a station by a settlement, they go straight into stock; otherwise they wait in its yard
function intraArrive(C, hub, q) {
  const next = (q.hops || [])[0], NL = next && game.links.find(L => L.a === next.a && L.b === next.b);
  if (NL && next.from === hub && buildingAt(hub)) {
    (NL.req || (NL.req = { a: [], b: [] }))[next.end].push({ intra: true, res: { ...q.res }, then: q.then, hops: q.hops.slice(1) });
    return;
  }
  if ((!q.then || q.then.type === 'stock') && hub >= 0 && stationNearSettlement(C, hub)) return storeIn(C, q.res);
  toYard(C, hub, q.res, q.then);
}
// goods set down at a station, port or airport wait in its yard for a truck to take them on
// (a domain with no cars, or a hub that's gone: they go straight where they're going)
function toYard(C, hub, res, then) {
  const hasCars = game.cars.some(v => v.country === C.id);
  if (hub < 0 || !hasCars || !buildingAt(hub)) return yardDone(C, res, then);
  game.hubJobs.push({ c: C.id, at: hub, res: { ...res }, then: then || { type: 'stock' }, car: null, since: game.time });
}
function yardDone(C, res, then) {
  if (then && then.type === 'site' && then.imp) return impArrive(C, then.site, res);
  if (then && then.type === 'board') return boardLink(C, then, null);
  if (then && then.type === 'tradeOut') return tradeFromPort(C, then, res);
  if (then && then.type === 'site') {
    const b = buildingAt(then.site);
    if (b && b.site) { siteArrived(b, res); return; }
  }
  storeIn(C, res);
}
// ---------- goods sent between your territories ----------
// They never change shape on the way. A hauler of the sending territory carries them from its stock out to its port
// (or station, or airport) and sets them down there; the boat (train, plane) takes them across; at the far end they
// wait in the yard until a hauler of that territory takes them on to the building site. A territory with no haulers
// of its own gets one: a hauler boards the boat with the goods and stays there. Haulers ride only when they must.
const linkByEnds = (a, b) => game.links.find(L => L.a === a && L.b === b);
const hasCarOn = (C, t) => game.cars.some(v => v.country === C.id && carReach(v, t));
// a quay holds a great deal, but not without end: past this, goods wait at home for room
const QUAY_MAX = 20000;
const quayLoad = (L, e) => boxSum((L.out || {})[e] || {}) + ((L.req || {})[e] || []).reduce((t, q) => t + boxSum(q.res || {}), 0);
// consignment q ({ dest, site, res, imp? }) leaves D: from D's stock (at < 0), or from the hub of D it came in at
function sendConsignment(D, q, at = -1) {
  const dest = liveCountry(q.dest);
  if (!dest) return at >= 0 ? toYard(D, at, q.res, { type: 'stock' }) : storeIn(D, q.res);
  if (dest === D) {                                // it's home: on to its site
    if (at >= 0) return toYard(D, at, q.res, { type: 'site', site: q.site, imp: true });
    return impArrive(D, q.site, q.res);
  }
  let hop = null;
  if (q.via && q.via.length) {                     // the way chosen when it set off (round 28): the next link on it
    const h = q.via[0], L = linkByEnds(h.a, h.b);
    if (L && countryAt(h.end === 'a' ? L.a : L.b) === D) { hop = { L, end: h.end }; q.via = q.via.slice(1); }
    else delete q.via;                             // that link is gone (or it's somewhere else): the usual way from here
  }
  if (!hop) hop = routesTo(dest).get(D.id);
  if (!hop) return at >= 0 ? toYard(D, at, q.res, { type: 'stock' }) : storeIn(D, q.res);   // the way on is gone
  const hub = hop.end === 'a' ? hop.L.a : hop.L.b, then = { type: 'board', a: hop.L.a, b: hop.L.b, end: hop.end };
  // the hauler's leg: from where the goods are now out to the hub
  let from = at;
  if (from < 0) { const S = nearestSettlement(D, ...tileCenter(hub)); from = S && sameLand(S.i, hub) ? S.i : -1; }
  if (from < 0 || from === hub || !hasCarOn(D, from)) return boardLink(D, then, q);
  game.hubJobs.push({ c: D.id, at: from, res: { ...q.res }, then: { ...then, q }, car: null, since: game.time });
}
// a consignment set down at a hub's quay: it goes aboard the next boat (train, plane). If the territory it's for has
// no hauler of its own, the one that brought it (or one from this territory) goes along, and stays there.
function boardLink(C, then, q, v = null) {
  q = q || then.q;
  const L = linkByEnds(then.a, then.b), dest = liveCountry(q.dest);
  if (!L) return storeIn(C, q.res);
  if (dest && dest !== C && !game.cars.some(c => c.country === dest.id) && !dest.riderComing && !q.rider) {
    let rider = v;
    if (!rider) { const hub = then.end === 'a' ? L.a : L.b; rider = game.cars.filter(c => c.country === C.id && !c.job && carReach(c, hub)).sort((p, q2) => Math.hypot(p.x - hub % W, p.y - hub / W) - Math.hypot(q2.x - hub % W, q2.y - hub / W))[0]; }
    if (rider && game.cars.filter(c => c.country === C.id && !c.gone).length > 1) {   // never the last one a territory has
      dropCarJob(rider);
      q.rider = { tier: rider.tier };
      rider.gone = true; rider.boarded = true;
      dest.riderComing = true;
      floatText(rider.x, rider.y - 1, `A ${FLEET.car.tiers[rider.tier].name.toLowerCase().replace(/s$/, '')} boards for ${dest.short}`, '#9fd0ff');
    }
  }
  (L.req || (L.req = { a: [], b: [] }))[then.end].push(q);
}
// traded goods set down on your quay: the boat takes them on to the other side
function tradeFromPort(C, then, res) {
  const to = then.to.side === 'P' ? { side: 'P', C: liveCountry(then.to.c) } : { side: then.to.side };
  if ((to.side === 'P' && !to.C) || (to.side !== 'P' && !(game.nations[to.side] || {}).alive)) return storeIn(C, res);
  const pay = then.pay ? { c: then.pay.c, gold: then.pay.gold * Math.min(1, boxSum(res) / Math.max(1e-9, then.pay.n)) } : null;   // (v104: goods sold go in loads: each brings back its share of the gold)
  shipGoods({ side: 'P', C }, to, res, { a: buildingAt(then.port) ? then.port : undefined, fromPort: true, ...(pay ? { pay } : {}) });
}
// goods waiting on a quay for a boat (train, plane) that can't run: after LINK_DEAD seconds with nothing able to move
// on the route, goods for a building site on the same land are taken on by road instead (round 28; AI's number 20 s).
// Troops, riders and haulers you called keep waiting, as before.
const LINK_DEAD = 20;
function rescueQuay(L, dt) {
  if (!L.req || (!L.req.a.length && !L.req.b.length)) { L.deadT = 0; return; }
  if (L.ships.some(V => !V.grounded && !V.stalled && linkRuns(L, V))) { L.deadT = 0; return; }
  L.deadT = (L.deadT || 0) + dt;
  if (L.deadT < LINK_DEAD) return;
  for (const e of ['a', 'b']) {
    const hub = e === 'a' ? L.a : L.b, C = countryAt(hub);
    if (!C) continue;
    L.req[e] = L.req[e].filter(q => {
      if (q.intra || q.troops || q.porter || q.rider || q.site == null || !sameLand(hub, q.site)) return true;
      const dest = liveCountry(q.dest), by = hasCarOn(C, hub) ? C : dest && hasCarOn(dest, hub) ? dest : null;
      if (by) game.hubJobs.push({ c: by.id, at: hub, res: { ...q.res }, then: { type: 'site', site: q.site, imp: true }, car: null, since: game.time });
      else impArrive(dest || C, q.site, q.res);
      floatText(...tileCenter(hub), `No ${L.kind === 'rail' ? 'train' : L.kind === 'sea' ? 'boat' : 'plane'} running: on by road`, '#f0a64a');
      return false;
    });
  }
}
// ---------- troops between your territories across the water ----------
// They march to their port and go aboard a boat on the sea route. With Electronics (mechanized infantry and later),
// if no boat is free they turn their own vehicles into boats at the port: a few seconds' work, then they cross
// themselves (green, low in the water, slowly). Earlier troops wait on the quay for a boat.
const troopW = q => (q.troops || 0) * 2;
const amphibious = () => game.research.done.has('electronics');
function troopLeg(q, C, at) {
  const dest = liveCountry(q.dest), g = q.on.g;
  if (!dest || dest === C || sameLand(at, g)) return shipGoods({ side: 'P', C }, { side: 'P', C: dest || C }, {}, { a: at, b: g, troops: q.troops, on: q.on, landOnly: true });
  let R = routesTo(dest);
  if (R.get(C.id)) {                               // (2026-12-17) troop boats too: two boats or more in a row, and one may sail them straight there
    const via = []; let id = C.id;
    for (let h = R.get(id); h && via.length < 12; h = R.get(id)) { via.push({ a: h.L.a, b: h.L.b, end: h.end }); id = h.next.id; }
    if (via.length >= 2) { directFor(via); R = routesTo(dest); }
  }
  const hop = R.get(C.id), hub = hop ? (hop.end === 'a' ? hop.L.a : hop.L.b) : -1;
  if (!hop || !sameLand(at, hub)) {                // no sea route on from here: they join the nearest garrison of this territory
    const G2 = garrisons().filter(b => countryAt(b.i) === C && sameLand(b.i, at)).sort((p, q2) => tileDist(p.i, ...tileCenter(at)) - tileDist(q2.i, ...tileCenter(at)))[0];
    notify('⚓ Troops stopped', `No sea route on from ${C.short} to ${dest.short}: link them with ports. The ${q.troops} troops join ${C.short}'s garrison.`);
    if (G2) return shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: at, b: G2.i, troops: q.troops, on: { ...q.on, g: G2.i, c: C.id }, landOnly: true });
    return arriveTroops({ ...q.on, c: C.id }, tileCenter(at));
  }
  shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: at, b: hub, troops: q.troops, landOnly: true, on: { kind: 'quayTroops', q, c: C.id, link: { a: hop.L.a, b: hop.L.b, end: hop.end } } });
}
function troopsAtQuay(on) {
  const L = linkByEnds(on.link.a, on.link.b), C = liveCountry(on.c), q = on.q;
  if (!L || !C) return arriveTroops(q.on, tileCenter(on.link.end === 'a' ? on.link.a : on.link.b));
  const hub = on.link.end === 'a' ? L.a : L.b, far = on.link.end === 'a' ? L.b : L.a, D = countryAt(far);
  const boats = L.ships.some(V => !V.grounded && !V.stalled);
  if (boats || !amphibious() || !D) {               // aboard the next boat (or wait on the quay for one)
    (L.req || (L.req = { a: [], b: [] }))[on.link.end].push(q);
    if (!boats) notify('⚓ Troops waiting for a boat', `${q.troops} troops are on the quay in ${C.short}: buy a boat for the sea route to ${D ? D.short : 'the far side'} (tap the port).`);
    return;
  }
  // no boat: they make their own. A few seconds' work at the port, then across, slowly
  const pts = L.path.map(t => tileCenter(t)), line = on.link.end === 'a' ? polyLeg(pts) : polyLeg([...pts].reverse());
  const legs = [{ kind: 'quay', spr: null, pts: [line.pts[0], line.pts[0]], cum: [0, 1], len: 1, speed: 1 / 5 }, legOf('amph', 'soldier', line, 3)];
  game.shipments.push({ legs, li: 0, d: 0, res: {}, w: WORLD, troops: q.troops, on: { kind: 'troopsLanded', q, c: D.id, hub: far }, to: { side: 'P', c: D.id } });
  floatText(...tileCenter(hub), `${q.troops} troops: no boat free, converting their vehicles`, '#7bd389');
}
// goods reach the site they were sent for: what it still needs, it takes; anything over goes into the stock
function impArrive(C, site, res) {
  const b = buildingAt(site), C2 = (b && countryAt(b.i)) || C;
  if (b && !b.site && b.type === 'reactor' && res.water > 0) { res = { ...res }; coolArrive(b, res.water); delete res.water; if (boxSum(res) < 0.01) return; }   // (2026-12-17) cooling water
  if (!b || !b.site) { if (!buyArrived(site, res, C2)) storeIn(C2, res); return; }
  const S = b.site;
  S.imported = S.imported || {};
  for (const r in res) {
    const give = Math.min(res[r], Math.max(0, S.need[r] || 0));
    S.need[r] = (S.need[r] || 0) - give;
    S.imported[r] = (S.imported[r] || 0) + res[r];
    if (res[r] - give > 0) C2.res[r] += res[r] - give;
  }
  if (boxSum(res) >= 1) floatText(site % W + 0.5, ((site / W) | 0) - 0.6, `+${costText(res)}`, '#7bd389');
  siteCheck(b);
}
// a consignment has reached domain C at one of its hubs: its hauler (if one came along) gets off, and the goods go on
function deliver(q, C, hub = -1) {
  if (q.troops) return troopLeg(q, C, hub >= 0 ? hub : tileAt(C.lx, C.ly));
  if (q.porter) return porterLands(q.porter, C, hub);   // a hauler you called: it gets off and carries on by itself
  if (q.rider) {
    const at = hub >= 0 ? hub : (nearestSettlement(C, C.lx, C.ly) || {}).i;
    const D = liveCountry(q.dest) || C;
    if (at != null) { const v = addCar(C, { i: at }, q.rider.tier); floatText(v.x, v.y - 1, `A ${FLEET.car.tiers[v.tier].name.toLowerCase().replace(/s$/, '')} arrives to work in ${C.short}`, '#9fd0ff'); }
    D.riderComing = false; C.riderComing = false;
    delete q.rider;
  }
  return sendConsignment(C, q, hub);
}
// what share of `from`'s output goes to `to` over one link
function outputShare(from, to) {
  const m = CFG.minShare, pop = from.people + to.people;
  return clamp(pop > 0 ? to.people / pop : 0.5, m, 1 - m) / Math.max(1, from.nLinks);
}
// how full a vehicle is (0 empty .. 1 full): a heavy load slows cars, carts and boats, and costs trains, planes and rockets more fuel
const LOAD_DRAG = 0.3;
function linkLoad(V) {
  const c = V.cargo;
  if (!c) return 0;
  let t = (c.people || 0) * 2;
  for (const r of CARGO_RES) t += c[r] || 0;
  for (const q of c.req || []) t += boxSum(q.res || {});
  return clamp(t / Math.max(1, tierOf(V).cargo), 0, 1);
}
const carFull = v => clamp(boxSum(v.cargo || {}) / Math.max(1, carProf(v).cargo), 0, 1);
// Boats, trains and planes keep a timetable: a few seconds in port, then off. If they have room and a hauler is on
// the way with goods for them, they hold on a while longer (never past maxWait) and top up as the goods come in.
const SCHED = { stop: 3, maxWait: 15 };
// a hauler on its way to this hub (or about to set off) with goods to go aboard here
function inboundTo(L, end) {
  for (const v of game.cars) { const J = v.job; if (!J) continue; if ((J.type === 'board' && J.then && J.then.a === L.a && J.then.b === L.b && J.then.end === end) || ((J.type === 'export') && J.L === L && J.e === end)) return true; }
  return game.hubJobs.some(H => !H.done && (H.cars || 0) > 0 && H.then.type === 'board' && H.then.a === L.a && H.then.b === L.b && H.then.end === end);
}
function loadAt(L, V, src, dst, end, append = false) {
  if (append && V.cargo && V.to === dst.id) return topUp(L, V, src, dst, end);
  if (append && V.cargo) return;
  V.cargo = null; V.to = -1;
  if (!src || !dst) return;
  if (src === dst) {                               // inside one domain: only the loads trucks have brought to be carried across
    if (!L.req) return;
    const T = tierOf(V), cargo = { ...resBox(), people: 0, req: [] };
    let room = T.cargo;
    while (L.req[end].length && room >= 1) {
      const q = L.req[end][0], tot = boxSum(q.res) + troopW(q);
      if (tot <= room) { cargo.req.push(L.req[end].shift()); room -= tot; continue; }
      if (q.troops) break;
      const k = room / tot, part = { intra: true, then: q.then, hops: q.hops, res: {} };
      for (const r in q.res) { part.res[r] = q.res[r] * k; q.res[r] -= part.res[r]; }
      cargo.req.push(part); room = 0;
    }
    if (cargo.req.length) { V.cargo = cargo; V.to = dst.id; }
    return;
  }
  if (!L.req) L.req = { a: [], b: [] };
  const T = tierOf(V), cargo = { ...resBox(), people: 0, req: [] };
  let room = T.cargo;
  const waiting = L.req[end];                      // consignments first: they're what a site is waiting for
  while (waiting.length && room >= 1) {
    const q = waiting[0], tot = boxSum(q.res) + troopW(q);
    if (tot <= room) { cargo.req.push(waiting.shift()); room -= tot; continue; }
    if (q.troops) {                                // as many soldiers as there's room for; the rest wait for the next boat
      const n = Math.floor(room / 2);
      if (n < 1) break;
      const part = { ...q, troops: n, on: { ...q.on, n } };
      q.troops -= n; q.on = { ...q.on, n: q.troops };
      cargo.req.push(part); room -= n * 2;
      break;
    }
    const k = room / tot, part = { dest: q.dest, site: q.site, res: {} };
    for (const r in q.res) { part.res[r] = q.res[r] * k; q.res[r] -= part.res[r]; }
    cargo.req.push(part); room = 0;
  }
  const box = L.out[end];                          // then the share of output waiting at this stop
  let total = 0;
  for (const r of CARGO_RES) total += Math.floor(box[r] || 0);
  const k = total > room ? room / total : 1;
  for (const r of CARGO_RES) { cargo[r] = Math.floor(Math.floor(box[r] || 0) * k); box[r] -= cargo[r]; }
  const full = c => (c.cap > 0 ? c.people / c.cap : 0);   // people in a domain with no settlement stay put
  if (full(src) > full(dst) + 0.05) {
    cargo.people = Math.floor(Math.min(T.cargo * 0.5, Math.max(0, dst.cap - dst.people), freePeople(src) * 0.5));
    src.people -= cargo.people;
  }
  if (cargo.people + cargo.req.length + CARGO_RES.reduce((t, r) => t + cargo[r], 0) > 0) { V.cargo = cargo; V.to = dst.id; }
}
// in port, more has come in: on board it goes, as far as there's room
function topUp(L, V, src, dst, end) {
  const room0 = tierOf(V).cargo * (1 - linkLoad(V));
  if (room0 < 1) return;
  const was = V.cargo;
  loadAt(L, V, src, dst, end);
  if (!V.cargo) { V.cargo = was; V.to = dst.id; return; }
  // merge what was just loaded into what was already aboard (loadAt took at most a full load: put back the excess)
  const add = V.cargo, out = was;
  let room = room0;
  out.req = out.req || [];
  for (const q of add.req || []) { const t = boxSum(q.res); if (t <= room) { out.req.push(q); room -= t; } else (L.req[end] || []).unshift(q); }
  for (const r of CARGO_RES) { const t = Math.min(add[r] || 0, Math.max(0, room)); out[r] = (out[r] || 0) + t; room -= t; if ((add[r] || 0) > t) L.out[end][r] = (L.out[end][r] || 0) + add[r] - t; }
  out.people = (out.people || 0) + (add.people || 0);
  V.cargo = out; V.to = dst.id;
}
// goods (and people) on their way to a domain right now
function incomingTo(C) {
  const inc = { ...resBox(), people: 0 };
  for (const L of game.links) {
    for (const V of L.ships) if (V.cargo && liveCountry(V.to) === C) {
      for (const r in inc) inc[r] += V.cargo[r] || 0;
      for (const q of V.cargo.req || []) if (liveCountry(q.dest) === C) for (const r in q.res) inc[r] += q.res[r];
    }
    if (!L.out) continue;                          // plus what's waiting at the other end's stop for it
    const A = countryAt(L.a), B = countryAt(L.b);
    if (B === C && A !== C) for (const r of CARGO_RES) inc[r] += Math.floor(L.out.a[r] || 0);
    if (A === C && B !== C) for (const r of CARGO_RES) inc[r] += Math.floor(L.out.b[r] || 0);
  }
  return inc;
}
// the domains joined by links: for each domain, its links and who is at the other end
let graphCache = null, graphStamp = -1, graphVer = 0;
function linkGraph() {
  const stamp = game.time + ':' + graphVer;
  if (graphCache && graphStamp === stamp) return graphCache;
  const g = new Map(), add = (C, e) => { if (!g.has(C.id)) g.set(C.id, []); g.get(C.id).push(e); };
  for (const L of game.links) {
    const A = countryAt(L.a), B = countryAt(L.b);
    if (!A || !B || A === B) continue;
    add(A, { L, end: 'a', to: B }); add(B, { L, end: 'b', to: A });
  }
  graphCache = g; graphStamp = stamp;
  return g;
}
// every domain that can reach `to`, nearest (fewest links) first: the link it boards first and at which end.
// get(to.id) is null (you're there); get(id) is undefined when there's no way.
function routesTo(to) {
  const g = linkGraph(), hop = new Map([[to.id, null]]), q = [to];
  for (let h = 0; h < q.length; h++) {
    const C = q[h];
    for (const e of g.get(C.id) || []) {
      if (hop.has(e.to.id)) continue;
      hop.set(e.to.id, { L: e.L, end: e.end === 'a' ? 'b' : 'a', next: C });
      q.push(e.to);
    }
  }
  return hop;
}
// (1.61, owner: "normally porters are supposed to be able to transport that stuff") the territories that can send goods
// to tile `site` of C: the ones joined to it by links (routesTo, fewest links first), then the ones on the same land,
// nearest first, whose haulers walk it over (before 1.61 only linked ones could, so the Moon's territories, which
// have no trains or ports, could never help each other)
function giversTo(C, site) {
  const out = [...routesTo(C)];
  const near = game.countries.filter(D => D.alive && D !== C && D.tiles && !out.some(e => e[0] === D.id) && importWay(D, C, site) === 'land')
    .sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly));
  for (const D of near) out.push([D.id, 'land']);
  return out;
}
// what territory D keeps for its own building sites (it gives only what is above that)
function siteNeeds(D, r) {
  let n = 0;
  for (const b of game.buildings) if (b.site && b.site.country === D.id) n += b.site.need[r] || 0;
  return n;
}
// Every second: each construction site takes what its own domain has, then asks the nearest linked domains
// that can spare it (keeping what their own sites need) to send the rest. Nothing is sent twice.
function dispatchSupplies() {
  const sites = game.buildings.filter(b => b.site);
  if (!sites.length) return;
  const moving = new Map(), reserve = new Map();
  const count = q => { if (!moving.has(q.site)) moving.set(q.site, resBox()); const m = moving.get(q.site); for (const r in q.res) m[r] += q.res[r]; };
  for (const L of game.links) {
    if (L.req) for (const e of ['a', 'b']) for (const q of L.req[e]) count(q);
    for (const V of L.ships) if (V.cargo && V.cargo.req) for (const q of V.cargo.req) count(q);
  }
  for (const H of game.hubJobs) {                  // waiting in a yard, or on a hauler's back
    if (H.done) continue;
    if (H.then.type === 'board' && H.then.q) count({ site: H.then.q.site, res: H.res });
    else if (H.then.imp) count({ site: H.then.site, res: H.res });
  }
  for (const v of game.cars) {
    const J = v.job;
    if (J && J.type === 'board' && J.then && J.then.q) count(J.then.q);
    else if (J && J.type === 'impSite') count({ site: J.site, res: v.cargo });
  }
  for (const b of sites) {
    const C = liveCountry(b.site.country);
    if (!C) continue;
    if (!reserve.has(C.id)) reserve.set(C.id, resBox());
    for (const r in b.site.need) reserve.get(C.id)[r] += b.site.need[r];
  }
  for (const b of [...sites]) {
    const S = b.site, C = countryAt(b.i);
    if (!C) { cancelSite(b); continue; }           // the land it stood on was lost
    S.country = C.id;
    for (const r in S.need) { const take = Math.min(S.need[r], Math.max(0, C.res[r])); C.res[r] -= take; S.need[r] -= take; }
    if (boxSum(S.need) < 0.01) { if (!S.convoy) startDelivery(b); continue; }
    if (S.imp) {                                   // its goods are on their way from another territory: it waits for them
      if (boxSum(moving.get(b.i) || {}) >= 0.5) { S.impIdle = 0; continue; }
      S.impIdle = (S.impIdle || 0) + 1;            // ...unless they were lost on the way (a route cut, a bridge gone): after 20 s with nothing coming, it asks again like any site
      if (S.impIdle < 20) continue;
    }
    const routes = giversTo(C, b.i), mv = moving.get(b.i) || resBox();
    S.waiting = null;
    for (const r in S.need) {
      let want = S.need[r] - (mv[r] || 0);
      if (want < 0.05) continue;
      for (const [id, hop] of routes) {
        if (!hop) continue;
        const D = game.countries[id], keep = (reserve.get(id) || {})[r] || 0, spare = D.res[r] - keep;
        if (spare < 0.5) continue;
        const amt = Math.min(spare, want);
        D.res[r] -= amt; want -= amt;
        sendBy(D, C, b.i, { [r]: amt }, false);   // walked over or by train, boat or plane, whichever is better (round 28)
        if (want < 0.05) break;
      }
      if (want >= 0.05 && !(mv[r] > 0)) S.waiting = r;   // nobody linked to it has any: it waits for production
    }
  }
}
// ---------- (1.61) food and water for a territory running out ----------
// Owner (2026-12-13, "a"): territories on the same land help each other by haulers over land: building goods for sites
// (dispatchSupplies) and, when one is running out of wheat (or of water, on a world with none to drink), the nearest
// ones that can spare it send some, as they would to a building site (walked over, or by a link when that is better).
// AI's numbers: a territory is "running out" below a minute of what it uses (at least 20); it is filled to three minutes
// (at least 60); a giver keeps three minutes of its own use (at least 60); the same territory is sent the same thing at
// most once a minute, at most a minute of its use or one hauler's load (whichever is more) each time, so a small
// territory's only hauler isn't kept from its own fields (on the owner's Moon the givers starved when it was).
const SHARE = { lowSec: 60, lowMin: 20, fillSec: 180, fillMin: 60, keepSec: 180, keepMin: 60, again: 60, least: 5, perSec: 60 };
function shareNeeds() {
  const list = ['wheat'];
  if (!worldWet(WORLD)) list.push('water');
  for (const C of game.countries) {
    if (!C.alive || !C.tiles) continue;
    for (const r of list) {
      const use = Math.max(0, -((C.rates && C.rates[r]) || 0));
      if (!(C.people >= 1) && !(C.cap > 0)) continue;   // nobody there to feed, and no room for anyone
      if ((C.res[r] || 0) >= Math.max(SHARE.lowMin, use * SHARE.lowSec)) continue;
      C.helpAt = C.helpAt || {};
      if (game.time - (C.helpAt[r] ?? -1e9) < SHARE.again) continue;
      const S = nearestSettlement(C, C.lx, C.ly);
      if (!S) continue;
      let want = Math.max(SHARE.fillMin, use * SHARE.fillSec) - (C.res[r] || 0);
      for (const [id, hop] of giversTo(C, S.i)) {
        if (!hop) continue;
        const D = game.countries[id];
        const keep = Math.max(SHARE.keepMin, Math.max(0, -((D.rates && D.rates[r]) || 0)) * SHARE.keepSec) + siteNeeds(D, r);
        let load = Infinity;                       // one load of the giver's own smallest hauler here (the haulers it really has)
        for (const v of game.cars) if (v.country === D.id) load = Math.min(load, FLEET.car.tiers[Math.max(0, v.tier)].cargo);
        if (!isFinite(load)) load = FLEET.car.tiers[0].cargo;
        const amt = Math.floor(Math.min(want, (D.res[r] || 0) - keep, Math.max(load, use * SHARE.perSec)));
        if (amt < SHARE.least) continue;
        D.res[r] -= amt; want -= amt;
        C.helpAt[r] = game.time;
        // over land the territory in need sends its own hauler to fetch it, when it has one that can get there: the
        // giver's haulers stay with its own fields (a small colony's only hauler otherwise left them to starve)
        const SD = hop === 'land' && nearestSettlement(D, ...tileCenter(S.i));
        if (SD && hasCarOn(C, SD.i)) game.hubJobs.push({ c: C.id, at: SD.i, res: { [r]: amt }, then: { type: 'site', site: S.i, imp: true }, car: null, since: game.time });
        else sendBy(D, C, S.i, { [r]: amt }, true);   // into its stock when it arrives
        if (want < SHARE.least) break;
      }
    }
  }
}
function finishSite(b) {
  const S = b.site;
  game.puffs.push({ x: b.i % W + 0.5, y: ((b.i / W) | 0) + 0.5, t: 0, seed: Math.random() * 6 });
  b.site = null;
  placeBuilding(b.i, S.type);
  planCache.key = null;
  afterBuilt(b.i, S.type, null);                   // a hub links to whatever other hubs stand now (some may have finished meanwhile)
  if (S.type === 'settlement') roadToBridge(b);
  if (owner[b.i]) researchDid(S.type);            // learning by doing (v89): a new farm, port, camp... teaches your scholars
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1, `${CFG.buildings[S.type].name} finished`, '#7bd389');
  if (owner[b.i]) typeof sfx === 'function' && sfx('built', b.i % W + 0.5, ((b.i / W) | 0) + 0.5);
  if (owner[b.i]) objCount((S.type === 'farm' || S.type === 'fishhut') ? 'farm' : S.type === 'cabin' || S.type === 'camp' ? 'collect' : 'other');   // (2026-12-17) the first goals
  recomputeBuildings();
}
function cancelSite(b) {
  if (b.site.type === b.type && !b.site.repair) removeBuilding(b.i); else b.site = null;   // (a repair given up: the building stays)
}
// which of your countries is closest to a spot (measured to its border)
function nearestCountryTo(tx, ty) {
  let best = -1, bd = Infinity;
  for (const i of frontier) {
    const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  if (best >= 0) {
    const x = best % W, y = (best / W) | 0;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (inb(nx, ny) && owner[idx(nx, ny)]) { const c = countryAt(idx(nx, ny)); if (c) return { country: c, tile: best }; }
    }
  }
  return { country: activeCountry(), tile: best >= 0 ? best : idx(spawn.x, spawn.y) };
}

// ---------- shipping materials between worlds ----------
// Territories on different worlds can't be linked by ports, rail or airports: only by reusable rockets, and only
// between territories that each have a launch pad (to send) and a landing pad (to receive). Building something a
// territory lacks the materials for, you're asked whether to ship them in from the nearest world that has them.
// game.shipIns: [{ id, to: world, c: domain there, lpad: tile, site: tile, from: world, src: domain there, res, sh }]
let shipInId = 0, buildAuto = null;
const worldGap = (a, b) => (a === b ? 0 : !a || !b ? WORLDS[a || b].trip : Math.abs(WORLDS[a].trip - WORLDS[b].trip) + 20);
function rocketPorts(w, cid) {                      // a territory's launch pad and landing pad (both, or null)
  const pad = worldBuildings(w, 'pad').find(x => x.c === cid), lp = worldBuildings(w, 'lpad').find(x => x.c === cid);
  return pad && lp ? { pad: pad.b.i, lpad: lp.b.i } : null;
}
const hasAI = (w, cid) => worldBuildings(w, 'computer').some(x => x.c === cid && (x.b.lvl || 0) >= 3);
// ---------- importing from your other territories on this world ----------
// Nearest first, each giving what it can spare (it keeps a little and what its own building sites need).
// How it can get there: over land (the two share a landmass, or a bridge), or by a sea route, rail line or air route
// between them (through your other territories if need be). Across water with none of those, it can't.
function importWay(D, C, site) {
  const S = nearestSettlement(D, ...tileCenter(site));
  if (S && sameLand(S.i, site)) return 'land';
  return routesTo(C).get(D.id) ? 'link' : null;
}
// ---------- round 28: which way goods go between your territories ----------
// Walking all the way, or carried to a station (port, airport), across by train (boat, plane), and taken on by the far
// territory's haulers. Each way gets a score in seconds: when the goods arrive, plus how long haulers are kept busy
// (the owner: a hauler can fetch more while the train carries the load; counted the same, owner's answer), plus the
// extra fuel it burns (wheat for walking people and animals, oil for trucks, the train's or plane's extra burn for the
// load) turned into seconds: cheap while the territory has plenty, dear when it's nearly out (owner: "fuel matters
// more when it's scarce, otherwise time matters more"). Planes must beat the next best way by a clear margin.
// AI's numbers: plenty = 500 in stock, a unit of fuel is worth 2 s then, up to 40 s with none left; planes 1.5x.
const WAY = { plenty: 500, secLo: 2, secHi: 40, air: 1.5, keep: 30 };
function fuelSec(C, r) {
  if (game.debug) return WAY.secLo;
  const f = clamp(1 - Math.max(0, (C && C.res[r]) || 0) / WAY.plenty, 0, 1);
  return WAY.secLo + (WAY.secHi - WAY.secLo) * f * f;
}
// can this vehicle keep going both ways? A train burns wood, oil or power from the territory it leaves: with none at
// either end it gets stuck there (the owner's Moon had two such trains)
function linkRuns(L, V) {
  if (V.kind !== 'rail') return true;
  return trainTier(countryAt(L.a), V.tier, V.paid ?? 0) >= 0 && trainTier(countryAt(L.b), V.tier, V.paid ?? 0) >= 0;
}
const wayMemo = new Map();
// seconds a hauler of territory C takes from tile a to tile b (remembered a while: the road network changes slowly)
function haulSecs(C, a, b) {
  if (a === b) return 0;
  const k = WORLD + '|' + a + '|' + b + '|' + fleetTarget('car'), m = wayMemo.get(k);
  if (m && game.time - m.t < WAY.keep) return m.s;
  if (wayMemo.size > 3000) wayMemo.clear();
  const r = findRoute(...tileCenter(a), ...tileCenter(b), haulProf(C));
  const s = r && isFinite(r.len) ? r.len : Infinity;
  wayMemo.set(k, { s, t: game.time });
  return s;
}
// what a hauler leg costs: amt goods from a to b by C's haulers (by `by`'s when C has none: a rider or the sender's)
function legScore(C, a, b, amt) {
  if (a === b || a < 0 || b < 0) return 0;
  const T = FLEET.car.tiers[Math.max(0, fleetTarget('car'))], t = haulSecs(C, a, b);
  if (!isFinite(t)) return Infinity;
  const trips = Math.max(1, Math.ceil(amt / T.cargo)), busy = 2 * trips * t, arrive = (2 * trips - 1) * t;
  const fuel = ((T.walk || T.feed || 0) - (T.feed || 0)) * busy * fuelSec(C, 'wheat') + (T.fuel || 0) * busy * fuelSec(C, 'oil');
  return arrive + busy + fuel;
}
// a link's ride: waiting for the next departure (half a round trip, shared by its vehicles), the ride, and the extra
// fuel the load costs; Infinity if nothing runs on it
function rideScore(L, amt, from) {
  const run = L.ships.filter(V => !V.grounded && !V.stalled && linkRuns(L, V));
  if (!run.length) return Infinity;
  const T = tierOf(run[0]), len = Math.max(1, L.path.length - 1), ride = len / Math.max(1, T.speed);
  const wait = (2 * ride + 2 * SCHED.stop) / 2 / run.length, share = clamp(amt / Math.max(1, T.cargo), 0, 1);
  let fuel = 0;
  if (L.kind === 'rail') fuel = ((T.oil || 0) * fuelSec(from, 'oil') + (T.wood || 0) * fuelSec(from, 'wood')) * share * ride;
  else if (T.fuel) fuel = T.fuel * (L.kind === 'air' ? 0.6 : 0.2) * share * ride * fuelSec(from, 'oil');
  return wait + ride + fuel;
}
// the best way for amt goods from territory D to tile `site` of territory C: { kind: 'land' }, { kind: 'link', via:
// [{ a, b, end }, ...] } (the links to ride, in order), or null when there is none. Walking needs a shared landmass.
function bestWay(D, C, site, amt) {
  const S = nearestSettlement(D, ...tileCenter(site)), start = S ? S.i : -1;
  const walker = game.cars.some(v => v.country === D.id) ? D : C;
  let best = null, bs = Infinity;
  if (S && sameLand(S.i, site)) { bs = legScore(walker, S.i, site, amt); best = { kind: 'land', score: bs }; }
  // the links: cheapest path over territories, the haulers' legs between hubs counted on the way
  const g = linkGraph(), dist = new Map(), q = [{ C: D, at: start, s: 0, via: [], air: false }];
  dist.set(D.id + ':' + start, 0);
  for (let n = 0; q.length && n < 400; n++) {
    q.sort((p, r) => p.s - r.s);
    const cur = q.shift();
    if (cur.C === C && cur.via.length) {
      const sc = (cur.s + legScore(game.cars.some(v => v.country === C.id) ? C : D, cur.at, site, amt)) * (cur.air ? WAY.air : 1);
      if (sc < bs) { bs = sc; best = { kind: 'link', via: cur.via, score: sc }; }
      continue;
    }
    for (const e of g.get(cur.C.id) || []) {
      if (cur.via.some(h => liveCountry(countryAt(h.end === 'a' ? h.b : h.a)) === e.to)) continue;   // no going back
      const hub = e.end === 'a' ? e.L.a : e.L.b, far = e.end === 'a' ? e.L.b : e.L.a;
      if (cur.at >= 0 && !sameLand(cur.at, hub)) continue;   // (a hub across water from here is another link's job)
      const leg = cur.at < 0 ? 0 : legScore(game.cars.some(v => v.country === cur.C.id) ? cur.C : C, cur.at, hub, amt);
      const s = cur.s + leg + rideScore(e.L, amt, cur.C);
      if (!isFinite(s)) continue;
      const k = e.to.id + ':' + far;
      if (dist.has(k) && dist.get(k) <= s) continue;
      dist.set(k, s);
      q.push({ C: e.to, at: far, s, via: [...cur.via, { a: e.L.a, b: e.L.b, end: e.end }], air: cur.air || e.L.kind === 'air' });
    }
  }
  if (!best && routesTo(C).get(D.id)) return { kind: 'link', via: null, score: Infinity };   // nothing runs right now: the old way (it waits on the quay)
  return best;
}
function importPlan(C, short, site = -1) {
  const doms = game.countries.filter(D => D.alive && D !== C && D.tiles && (site < 0 || importWay(D, C, site))).sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly));
  const left = { ...short }, from = [];
  for (const D of doms) {
    const give = {};
    for (const r in left) { const k = Math.floor(Math.min(left[r], Math.max(0, (D.res[r] || 0) - siteNeeds(D, r)))); if (k >= 1) { give[r] = k; left[r] -= k; } }   // (1.61: it keeps what its own sites need; it used to keep 20 of each, so a small colony's neighbours never had enough)
    if (boxSum(give)) from.push({ id: D.id, res: give });
    if (Object.values(left).every(n => n < 1)) return { to: C.id, from, short };
  }
  return null;                                     // this world can't cover it
}
function askImport(i, type, P) {
  const def = CFG.buildings[type], C = game.countries[P.to], what = costText(P.short);
  const srcs = P.from.map(f => `${game.countries[f.id].short} (${costText(f.res)})`).join(', ');
  const go = () => importAndBuild(i, type, P);
  if (buildAuto === 'ai') return go();             // the domain's AI decides for itself
  if (buildAuto === 'remote') return false;
  showModal(`<div class="md-title">Import from your other territories?</div><div class="md-body">${C.short} doesn't have the materials for a ${def.name.toLowerCase()}: it's short of <b>${what}</b>.
    <br><br>Your nearest territories have it: ${srcs}. Their haulers carry it over land, or out to their port, station or airport for the boat, train or plane across; ${C.short}'s haulers take it from there. The ${def.name.toLowerCase()} is built when it arrives.</div>`,
    [{ label: `Import ${what}`, cls: 'go', act: go }, { label: 'No', act: () => {} }]);
  return false;
}
function importAndBuild(i, type, P) {
  const C = game.countries[P.to];
  if (!C || !C.alive) return false;
  for (const f of P.from) { const D = game.countries[f.id]; for (const r in f.res) if (!D.alive || (D.res[r] || 0) < f.res[r]) { toast(`${D.short} no longer has ${f.res[r]} ${r} to spare`); return false; } }
  const was = buildAuto; buildAuto = 'imported';
  let ok = false;
  try { ok = tryBuild(i, type); } finally { buildAuto = was; }
  if (!ok) return false;
  sendImports(P, C, i);
  toast(`Importing ${costText(P.short)} into ${C.short} from ${P.from.map(f => game.countries[f.id].short).join(', ')}.`);
  return true;
}
// the goods of an import plan leave their territories for tile i of C (a building site, or a building that's waiting for them)
function sendImports(P, C, i) {
  for (const f of P.from) {                        // take it now and send it on its way
    const D = game.countries[f.id];
    for (const r in f.res) D.res[r] -= f.res[r];
    sendBy(D, C, i, f.res, true);
  }
}
// goods res leave D for tile i of C by the best way (round 28): walked over, or handed to a train, boat or plane
function sendBy(D, C, i, res, imp) {
  const way = bestWay(D, C, i, boxSum(res));
  if (way && way.kind === 'land') {                // overland: a hauler of the sender's (or else the builder's) walks it over
    const S = nearestSettlement(D, ...tileCenter(i)), by = hasCarOn(D, S.i) ? D : hasCarOn(C, S.i) ? C : null;
    if (by) game.hubJobs.push({ c: by.id, at: S.i, res: { ...res }, then: { type: 'site', site: i, imp: true }, car: null, since: game.time });
    else impArrive(C, i, res);
    return;
  }
  const q = { dest: C.id, site: i, res: { ...res } };
  if (imp) q.imp = true;
  if (way && way.via) { q.via = way.via.map(h => ({ ...h })); directFor(way.via); }   // (2026-12-17) a boat may leave its route to sail straight there next time
  sendConsignment(D, q);
}
// ---------- importing for something you hire or buy (troops at a base or fort, a hauler at a settlement) ----------
// The territory is short of what it costs, and your other territories on this world can send it: you're asked, the
// goods travel like any import, and the hiring or buying is done by itself when the last of them arrives.
// game.pendingBuys: [{ kind: 'troops' | 'car', at: tile, need: what is still on its way }]
function buyImportPlan(b, cost) {
  const C = b && countryAt(b.i);
  if (!C) return null;
  const short = shortfall(cost, C);
  return Object.keys(short).length ? importPlan(C, short, b.i) : null;
}
function askBuyImport(b, kind, cost, what) {
  const P = buyImportPlan(b, cost), C = countryAt(b.i);
  if (!P) return false;
  if (buildAuto === 'remote') return true;         // a second player's order: their own game asks them, and sends the answer
  if ((game.pendingBuys || []).some(x => x.at === b.i && x.kind === kind && x.w === WORLD)) { toast(`The goods for that are already on their way to ${C.short}.`); return true; }
  const srcs = P.from.map(f => `${game.countries[f.id].short} (${costText(f.res)})`).join(', '), short = costText(P.short);
  showModal(`<div class="md-title">Import from your other territories?</div><div class="md-body">${C.short} doesn't have enough for ${what}: it's short of <b>${short}</b>.
    <br><br>Your nearest territories have it: ${srcs}. Their haulers carry it over land, or out to their port, station or airport for the boat, train or plane across. ${kind === 'troops' ? 'The troops are hired' : 'It is bought'} as soon as it arrives.</div>`,
    [{ label: `Import ${short}`, cls: 'go', act: () => importAndBuy(b, kind, P, cost) }, { label: 'No', act: () => {} }]);
  return true;
}
function importAndBuy(b, kind, P, cost) {
  const C = game.countries[P.to];
  if (!C || !C.alive || !b || !buildingAt(b.i)) return false;
  for (const f of P.from) { const D = game.countries[f.id]; for (const r in f.res) if (!D.alive || (D.res[r] || 0) < f.res[r]) { toast(`${D.short} no longer has ${f.res[r]} ${r} to spare`); return false; } }
  (game.pendingBuys || (game.pendingBuys = [])).push({ kind, at: b.i, w: WORLD, need: { ...P.short }, short: { ...P.short }, cost: cost || null });
  toast(`Importing ${costText(P.short)} into ${C.short} from ${P.from.map(f => game.countries[f.id].short).join(', ')}.`);
  sendImports(P, C, b.i);
  return true;
}
// imported goods reach tile `at`: if something there is waiting to be bought with them, they are kept for it (not
// lost to a full store), and when the last of them is in, it is bought. true: the goods were taken for that.
function buyArrived(at, res, C) {
  const x = (game.pendingBuys || []).find(q => q.at === at && q.w === WORLD);
  if (!x) return false;
  x.got = x.got || {};
  for (const r in res) { x.got[r] = (x.got[r] || 0) + res[r]; if (x.need[r] != null) x.need[r] -= res[r]; }
  if (Object.values(x.need).some(n => n > 0.5)) return true;
  game.pendingBuys = game.pendingBuys.filter(q => q !== x);
  for (const r in x.got) C.res[r] = (C.res[r] || 0) + Math.max(x.got[r], (x.short || {})[r] || 0);   // straight to the purchase (loads are shared out in fractions: made whole again here)
  const b = buildingAt(at);
  if (!b || !owner[at]) return true;
  const was = buildAuto; buildAuto = 'imported';   // (no second question if it's still a little short)
  try { if (x.kind === 'troops') hireTroops(b, x.cost && x.cost.gold); else buyVehicle('car', at); } finally { buildAuto = was; }   // troops at the price agreed when the gold was sent for
  return true;
}
// what's short (beyond what this world's linked domains can send), and the nearest world that can send all of it
function shipInPlan(C, i, short, linked) {
  if (!game.research.done.has('reusable')) return null;
  const need = {};
  for (const r in short) { const n = short[r] - Math.max(0, linked[r] || 0); if (n > 0.5) need[r] = Math.ceil(n); }
  if (!boxSum(need)) return null;
  const here = rocketPorts(WORLD, C.id);
  const worlds = WORLDS.map(P => P.id).filter(w => w !== WORLD && (w === WORLD ? true : worldData[w] || w === 0)).sort((a, b) => worldGap(a, WORLD) - worldGap(b, WORLD));
  let near = null;
  for (const w of worlds) {
    const doms = (w === WORLD ? game.countries : worldData[w] ? worldData[w].g.countries : []).filter(D => D.alive);
    for (const D of doms) {
      if (!Object.keys(need).every(r => (D.res[r] || 0) - 20 >= need[r])) continue;
      const ports = rocketPorts(w, D.id);
      const plan = { w, D, need, ports, here, to: WORLD, c: C.id, site: i };
      if (ports && here) return plan;
      if (!near) near = plan;                     // has the goods, but the rocket ports aren't there yet: say what's missing
    }
  }
  return near;
}
function askShipIn(i, type, P) {
  const def = CFG.buildings[type], C = game.countries[P.c], wn = WORLDS[P.w].name, what = costText(P.need);
  const go = () => {
    if (!buildAuto) buildAuto = 'shipIn';
    try { return tryBuildShipped(i, type, P); } finally { if (buildAuto === 'shipIn') buildAuto = null; }
  };
  if (!P.ports || !P.here) {
    const miss = [!P.here ? `${C.short} (here)` : '', !P.ports ? `${P.D.short} on ${wn}` : ''].filter(Boolean).join(' and ');
    toast(`${C.short} is short of ${what}. ${P.D.short} on ${wn} has it, but worlds are linked only by reusable rockets: ${miss} need${!P.here && !P.ports ? '' : 's'} a launch pad and a landing pad.`);
    return false;
  }
  if (buildAuto === 'ai') return hasAI(P.w, P.D.id) && hasAI(WORLD, C.id) ? go() : false;   // two AIs settle it between them
  if (buildAuto === 'remote') return false;        // a co-op friend's build: they answer the question on their own screen
  const rockets = game.shuttles.filter(sh => sh.w === P.w && canReachWorld(sh, P.to === 0 ? P.w : P.to)).length;
  showModal(`<div class="md-title">Ship in from ${wn}?</div><div class="md-body">${C.short} doesn't have the materials for a ${def.name.toLowerCase()}: it's short of <b>${what}</b>.
    <br><br>${P.D.short} on ${wn} has them. A reusable rocket can bring them to ${C.short}'s landing pad${rockets ? '' : ` <span class="a">(${P.D.short} has no reusable rocket that reaches here yet: buy one at its launch pad)</span>`}. The ${def.name.toLowerCase()} is built when they land.</div>`,
    [{ label: `Ship in ${what}`, cls: 'go', act: go }, { label: 'No', act: () => {} }]);
  return false;
}
// start the site; what this world can't supply is ordered from the other world, whose rocket loads it from stock
function tryBuildShipped(i, type, P) {
  const C = game.countries[P.c], def = CFG.buildings[type], D = worldCountry(P.w, P.D.id);
  if (!C || !C.alive || !D || !D.alive) return false;
  const why = canBuild(i, type);
  if (why) { toast(why); return false; }
  for (const r in P.need) if ((D.res[r] || 0) < P.need[r]) { toast(`${D.short} no longer has ${P.need[r]} ${r}`); return false; }
  const plan = planFor(i, type), cost = totalCost(type, plan, i), settlers = def.people || 0;
  if (freePeople(C) < settlers) { toast(`${C.short} needs ${settlers} free people to found a settlement`); return false; }
  C.people -= settlers;
  const short = shortfall(cost, C);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= Math.min(n, Math.max(0, C.res[r]));
  const site = { type, need: short, country: C.id, plan, cost, shipIn: P.w };
  let b = buildingAt(i);
  if (b) b.site = site;
  else { building[i] = BLD_CODE[type]; b = { i, type, site }; game.buildings.push(b); bldVer++; }
  game.shipIns.push({ id: ++shipInId, to: WORLD, c: C.id, lpad: P.here.lpad, site: i, from: P.w, src: D.id, res: { ...P.need }, sh: null });
  toast(`Ordered from ${WORLDS[P.w].name}: ${costText(P.need)}. A reusable rocket brings it to ${C.short}'s landing pad; the rest comes from here.`);
  return true;
}
function tryBuild(i, type) {
  const def = CFG.buildings[type];
  if (protObey('build', type, () => tryBuild(i, type))) return false;   // a protectorate's terms (v90)
  if (!isUnlocked(type)) { toast(`${def.name} needs ${TECH[def.tech].name}`); return false; }
  const why = canBuild(i, type);
  if (why) { toast(why); return false; }
  const C = countryAt(i), plan = planFor(i, type), cost = totalCost(type, plan, i);
  const settlers = def.people || 0;                // a settlement is founded by people, like an expedition
  if (freePeople(C) < settlers) { toast(`${C.short} needs ${settlers} free people to found a settlement`); return false; }
  const short = shortfall(cost, C);
  if (Object.keys(short).length && buildAuto !== 'imported') {
    // short here: first your other territories on this world (asked, then carried over by truck, boat or plane),
    // and only if none of them has it, another world's (asked, then flown in by reusable rocket)
    const here = importPlan(C, short, i);
    if (here) return askImport(i, type, here);
    const cut = importPlan(C, short);              // the goods are there, but no way to bring them over
    if (cut) { toast(`${C.short} is short of ${costText(short)}. ${cut.from.map(f => game.countries[f.id].short).join(', ')} ${cut.from.length > 1 ? 'have' : 'has'} it, but across the water: link them with ports (or stations, or airports) and their haulers can send it.`); return false; }
    const fromWorld = shipInPlan(C, i, short, {});
    if (fromWorld) return askShipIn(i, type, fromWorld);
    const lack = Object.keys(short)[0], all = game.countries.filter(D => D.alive).reduce((a, D) => a + Math.max(0, D.res[lack] || 0), 0);
    toast(game.countries.filter(D => D.alive && D.tiles).length > 1 ? `Not enough ${lack}: ${C.short} needs ${fmtNum(cost[lack])}, and all your territories on ${WORLDS[WORLD].name} have ${fmtNum(all)} between them.` : `Not enough ${lack}: ${C.short} needs ${fmtNum(cost[lack])} and has ${fmtNum(Math.max(0, C.res[lack] || 0))}.`);
    return false;
  }
  C.people -= settlers;
  for (const [r, n] of Object.entries(cost)) C.res[r] -= Math.min(n, Math.max(0, C.res[r]));
  // every building is a construction site until its materials arrive: carted out from the nearest settlement,
  // and shipped in from your linked domains first if this one is short
  const site = { type, need: short, country: C.id, plan, cost, ...(buildAuto === 'imported' ? { imp: true } : {}) };
  const old = buildingAt(i);
  let b = old;
  if (old) old.site = site;
  else { building[i] = BLD_CODE[type]; b = { i, type, site }; game.buildings.push(b); bldVer++; }
  if (Object.keys(short).length) toast(`${def.name} under construction in ${C.short}: waiting for ${Object.entries(short).map(([r, n]) => `${Math.ceil(n)} ${r}`).join(', ')} from your other territories`);
  else startDelivery(b);
  return true;
}

// =====================================================================================================
// ---------- (2026-12-17, owner: "any ship can sail from any port to any port"; then "keep routes, but boats can leave
// when needed", troop boats too, and both territories still need a port) boats that leave their routes. When goods (or
// troops) for a territory would change boats at one or more ports on the way, a boat leaves its route and sails
// straight from the first port to the last: a direct sailing (a link with `direct: true`, its boat's own route in
// `home`). Everything sent afterwards goes the quick way. When it has carried nothing for DIRECT.idle seconds, the
// boat sails back to its own route and the direct sailing ends. A route lends its only boat only when nothing waits
// on it; at most DIRECT.max at once on a world. Numbers are the AI's.
// =====================================================================================================
const DIRECT = { idle: 90, max: 4 };
// a sea consignment's way (bestWay's `via`): two or more boats in a row means a direct sailing would save the changes
function directFor(via) {
  if (!via || via.length < 2) return;
  for (const h of via) { const L = linkByEnds(h.a, h.b); if (!L || L.kind !== 'sea') return; }
  const f = via[0], l = via[via.length - 1];
  directSail(f.end === 'a' ? f.a : f.b, l.end === 'a' ? l.b : l.a);
}
const isWaiting = L => boxSum(L.out.a) + boxSum(L.out.b) + boxSum(L.owe.a) + boxSum(L.owe.b) + L.req.a.length + L.req.b.length > 0.5;
const boatFree = V => !V.cargo && !(V.transit > 0) && !(V.dwell > 0);
// a direct sailing from port p1 to port p2, if a boat can be spared for it
function directSail(p1, p2) {
  if (linkByEnds(p1, p2) || linkByEnds(p2, p1)) return;
  const A = countryAt(p1), B = countryAt(p2);
  if (!A || !B || A === B || !buildingAt(p1) || !buildingAt(p2)) return;
  if (game.links.filter(L => L.direct).length >= DIRECT.max) return;
  const r = seaPath(p1, [p2]);
  if (!r || r.to !== p2) return;
  // a boat: from a route at this port (one of several, or its only one when nothing waits there), else one that can be spared elsewhere
  const at = game.links.filter(L => L.kind === 'sea' && !L.direct && (L.a === p1 || L.b === p1) && countryAt(L.a) && countryAt(L.b));
  let home = null, V = null, secs = 0;
  for (const L of at) { const v = L.ships.find(boatFree); if (v && (L.ships.length >= 2 || !isWaiting(L))) { home = L; V = v; break; } }
  if (!V) {
    const donors = game.links.filter(L => L.kind === 'sea' && !L.direct && countryAt(L.a) && countryAt(L.b) && L.ships.filter(x => !(x.transit > 0)).length >= 2 && L.ships.some(boatFree));
    if (!donors.length) return;
    home = donors[0]; V = home.ships.find(boatFree);
    const [vx, vy] = vehiclePos(home, V), [hx, hy] = tileCenter(p1);
    secs = Math.max(3, Math.hypot(vx - hx, vy - hy) / Math.max(1, FLEET.boat.tiers[Math.max(0, V.tier)].speed));
  }
  home.ships = home.ships.filter(x => x !== V);
  V.t = 0; V.dir = 1; V.cargo = undefined; V.to = -1; V.transit = secs; V.dwell = 0; V.held = 0;
  game.links.push({ kind: 'sea', a: p1, b: p2, path: r.path, req: { a: [], b: [] }, out: { a: emptyBox(), b: emptyBox() }, owe: { a: emptyBox(), b: emptyBox() },
    ships: [V], direct: true, home: [home.a, home.b], idle: 0 });
  graphVer++;
  floatText(p1 % W + 0.5, ((p1 / W) | 0) - 1, `A boat sails straight for ${B.short}`, '#9fd0ff');
}
// every second: a direct sailing that has carried nothing for a while ends, and its boat goes home
function stepDirect(dt) {
  for (const L of game.links.slice()) {
    if (!L.direct) continue;
    const busy = isWaiting(L) || L.ships.some(V => V.cargo && boxSum(V.cargo) > 0.5 || (V.cargo && V.cargo.req && V.cargo.req.length));
    L.idle = busy ? 0 : (L.idle || 0) + dt;
    if (L.idle < DIRECT.idle || L.ships.some(V => !boatFree(V))) continue;
    const home = (L.home && linkByEnds(L.home[0], L.home[1])) || game.links.find(X => X.kind === 'sea' && !X.direct && (X.a === L.a || X.b === L.a || X.a === L.b || X.b === L.b));
    if (home) for (const V of L.ships) {
      const end = V.t <= 0 ? L.a : L.b, atA = home.a === end || home.b !== end && Math.hypot(home.a % W - end % W, ((home.a / W) | 0) - ((end / W) | 0)) < Math.hypot(home.b % W - end % W, ((home.b / W) | 0) - ((end / W) | 0));
      const to = atA ? home.a : home.b, secs = Math.max(3, Math.hypot(to % W - end % W, ((to / W) | 0) - ((end / W) | 0)) / Math.max(1, FLEET.boat.tiers[Math.max(0, V.tier)].speed));
      V.t = atA ? 0 : home.path.length - 1; V.dir = atA ? 1 : -1; V.cargo = undefined; V.to = -1; V.transit = secs; V.dwell = 0;
      home.ships.push(V);
    }
    else if (L.ships.length) continue;             // nowhere for the boat to go back to: the sailing stays
    game.links = game.links.filter(X => X !== L);
    graphVer++;
  }
}

// =====================================================================================================
// ---------- (2026-12-17, owner: "I want nuclear power plants to be able to function away from water if they can be given
// water either from ice or from porters bringing water from the ocean periodically"; the rest at the AI's discretion)
// A reactor on the coast is cooled by the sea (and so is any reactor on a world with no sea, as before). One inland keeps
// its own tank of cooling water (b.cool, saved) and runs only while there is some. When the tank is half empty, a load is
// sent for: from the territory's stock of water (its ice melters), else fetched by a porter from the sea at the
// territory's nearest building on the coast, on the same land (a port is ideal). With neither, a notice says what to build.
// Every number is the AI's.
// =====================================================================================================
const RWATER = { cap: 120, use: 0.5, ask: 0.5, load: 60, again: 45 };
const needsCool = b => b.type === 'reactor' && !isCoastal(b.i) && worldHasSea();
function coolArrive(b, amt) {
  const was = b.cool > 0;
  b.cool = Math.min(RWATER.cap, (b.cool || 0) + amt); b.coolAsk = 0;
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 0.6, `💧 +${Math.round(amt)} cooling water`, '#9fd0ff');
  if (!was) game.bldDirty = true;                  // back on
}
// every second: inland reactors use their water, and ask for more in time
function stepReactorWater(dt) {
  for (const b of byType('reactor')) {
    if (b.site || !owner[b.i] || !needsCool(b)) continue;
    const C = countryAt(b.i);
    if (!C) continue;
    if (b.cool > 0 && !(b.zapped > game.time)) { b.cool = Math.max(0, b.cool - RWATER.use * dt); if (b.cool <= 0) { game.bldDirty = true; floatText(b.i % W + 0.5, ((b.i / W) | 0) - 0.6, 'Out of cooling water: stopped', '#ff7a6b'); } }
    if ((b.cool || 0) >= RWATER.cap * RWATER.ask || game.time - (b.coolAsk || -1e9) < RWATER.again) continue;
    if (game.hubJobs.some(h => !h.done && h.then && h.then.site === b.i && h.res.water > 0.5)) continue;   // a load is already on its way
    b.coolAsk = game.time;
    if ((C.res.water || 0) >= RWATER.load && (!worldWet(WORLD) || byType('melter').some(m => !m.site && countryAt(m.i) === C))) {   // from the ice melters' water
      const S = nearestSettlement(C, ...tileCenter(b.i));
      if (S && sameLand(S.i, b.i)) { C.res.water -= RWATER.load; game.hubJobs.push({ c: C.id, at: S.i, res: { water: RWATER.load }, then: { type: 'site', site: b.i, imp: true }, car: null, since: game.time }); continue; }
    }
    let best = -1, bd = Infinity;                  // from the sea: at the nearest building of this territory on the coast
    for (const o of game.buildings) {
      if (o.site || !isCoastal(o.i) || countryAt(o.i) !== C || !sameLand(o.i, b.i)) continue;
      const d = tileDist(o.i, ...tileCenter(b.i));
      if (d < bd) { bd = d; best = o.i; }
    }
    if (best >= 0) { game.hubJobs.push({ c: C.id, at: best, res: { water: RWATER.load }, then: { type: 'site', site: b.i, imp: true }, car: null, since: game.time }); continue; }
    if (!b.coolWarned) { b.coolWarned = true; notify('☢ A reactor needs cooling water', `The reactor inland in ${C.short} has no water. Build something of ${C.short}'s on the coast (a port is best) so porters can fetch water from the sea, or ice melters for water of your own.`, null, null, null, false, 'warn'); }
  }
}
