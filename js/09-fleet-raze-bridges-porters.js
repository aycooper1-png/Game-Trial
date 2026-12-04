'use strict';
// Game Trial · js/09-fleet-raze-bridges-porters.js · The fleet (haulers, boats, trains, planes); taking buildings down; bridges (traffic, cards); play style; tapping roads; placement rules; victory; Return to map; Request porter and Request boat; the fighting withdrawal.
// Part 9 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
// Cars do the work inside a domain: construction deliveries first, then picking up the harvests waiting at your
// collectors (the biggest loads nearby first), always back to the nearest settlement, where goods join the stock.
// Off a road they crawl: a car leaves the road where it's nearest a building, and gets back on the same way.
// ======================================================================
const FLEET = CFG.fleet;
let carId = 0;
// the best tier of a kind your techs allow, and the tier you've chosen to upgrade your fleet to
const airless = () => !!WORLD && !(WORLDS[WORLD] && WORLDS[WORLD].air) && !terraOf().done;   // no air to breathe here (until it's terraformed)
const tierOpen = kind => { let t = -1; FLEET[kind].tiers.forEach((x, k) => { if (!x.tech || game.research.done.has(x.tech)) t = k; }); return t; };
const fleetTarget = kind => Math.min(game.fleetTarget[kind] ?? 0, tierOpen(kind));
// a vehicle's working tier: out of fuel it drops one below (it re-upgrades by itself where there's fuel again)
const workTier = v => {
  if (v.kind === 'rail') return Math.max(0, v.tier);
  if (!v.down) return v.tier;
  const T = FLEET[v.kind].tiers;                   // out of fuel: the best tier below that burns none (a truck works as a caravan or carriage)
  for (let k = v.tier - 1; k > 0; k--) if (!T[k].fuel && (!T[k].tech || game.research.done.has(T[k].tech))) return k;
  return 0;
};
// what each kind of vehicle can do now: its tier, made better by everything you know (free and automatic)
let vehKey = '', vehCache = new Map();
function scaledTier(kind, t) {
  const R = game.research.done, key = R.size + ':' + WORLD;
  if (key !== vehKey) { vehKey = key; vehCache = new Map(); }
  const ck = kind + t;
  if (vehCache.has(ck)) return vehCache.get(ck);
  const T = FLEET[kind].tiers[t];
  if (!T) return T;
  let sp = 1, cg = 1;
  for (const id of R) { const f = CFG.techFx[id] && CFG.techFx[id].veh && CFG.techFx[id].veh[kind]; if (f) { sp *= f.speed || 1; cg *= f.cargo || 1; } }
  const out = sp === 1 && cg === 1 ? T : { ...T, speed: T.speed * sp, cargo: Math.round(T.cargo * cg) };
  vehCache.set(ck, out);
  return out;
}
const tierOf = v => scaledTier(v.kind, workTier(v));
function carProf(v) {
  const T = tierOf(v);
  return { off: T.speed * FLEET.car.offRoad, road: T.speed, wall: 0, cargo: T.cargo, land: true, avoid: T.stick || 1, hauler: true };
}
// a domain's settlement nearest a spot, or null if it has none
function nearestSettlement(C, x, y) {
  let best = null, bd = Infinity;
  const t0 = inb(Math.floor(x), Math.floor(y)) ? idx(Math.floor(x), Math.floor(y)) : -1, g0 = t0 >= 0 && !wet(t0) ? landGroup(t0) : null;
  for (const b of byType('settlement')) {
    const raw = Math.hypot(b.i % W + 0.5 - x, ((b.i / W) | 0) + 0.5 - y);
    if (raw >= bd) continue;                       // can't beat the best so far (the checks below only ever add to the distance)
    if (b.type !== 'settlement' || underway(b) || countryAt(b.i) !== C) continue;
    // one across the water counts as much further: goods overland don't swim
    const d = raw + (g0 != null && landGroup(b.i) !== g0 ? 400 : 0);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
function storeIn(C, cargo) {
  for (const r in cargo) {
    if (!cargo[r]) continue;
    const cap = C.store ? C.store[r] : Infinity;
    C.res[r] += Math.max(0, Math.min(cargo[r], cap - C.res[r]));
  }
}
// a new car rolls out of a settlement
function addCar(C, S, tier = fleetTarget('car')) {
  const [x, y] = tileCenter(S.i);
  const v = { id: carId++, kind: 'car', country: C.id, tier: Math.max(0, tier), x, y, cargo: {}, plan: [], pts: null, idle: 0, home: S.i, space: airless() };
  game.cars.push(v);
  return v;
}
// set a car on its way to (x, y); on arrival it does `act`
// a long trip inside a domain: the car may drive to a rail station, ride the train (on a flatcar) and drive on
// Only when it must: a hauler needed somewhere very far off, with no road there but a rail stop much closer.
// Otherwise it drives itself (goods can still go by train without it: it sets them down at the station).
function carRideRoute(v, x, y, walk) {
  const C = liveCountry(v.country), called = !!(v.job && v.job.type === 'called');   // a hauler you called takes the train whenever it's quicker
  if (!C || Math.hypot(x - v.x, y - v.y) < (called ? 20 : 60)) return null;
  const prof0 = carProf(v);
  let offLen = 0;
  for (let k = 0; k < walk.spd.length; k++) if (walk.spd[k] <= prof0.off * 1.01) offLen += Math.hypot(walk.pts[k + 1][0] - walk.pts[k][0], walk.pts[k + 1][1] - walk.pts[k][1]);
  if (!walk.wet && offLen < 40 && !called) return null;       // a road (most of the way) takes it there: it drives
  const prof = carProf(v), T = scaledTier('rail', Math.max(0, trainTier(C, -1, fleetTarget('rail'))));
  if (!T) return null;
  let best = null, bt = walk.wet ? Infinity : walk.len * 0.8;
  for (const L of game.links) {
    if (L.kind !== 'rail' || countryAt(L.a) !== C || countryAt(L.b) !== C || !L.path || L.path.length < 4) continue;
    for (const path of [L.path, [...L.path].reverse()]) {
      const [hx, hy] = tileCenter(path[0]), [ex, ey] = tileCenter(path[path.length - 1]);
      const est = Math.hypot(hx - v.x, hy - v.y) / prof.road + 4 + path.length / T.speed + Math.hypot(x - ex, y - ey) / prof.road;
      if (est < bt && carReach(v, path[0]) && sameLand(path[path.length - 1], tileAt(x, y))) { bt = est; best = path; }
    }
  }
  if (!best) return null;
  const a = findRoute(v.x, v.y, ...tileCenter(best[0]), prof), c = findRoute(...tileCenter(best[best.length - 1]), x, y, prof);
  if (a.wet || c.wet) return null;
  const offOf = r => { let t = 0; for (let k = 0; k < r.spd.length; k++) if (r.spd[k] <= prof.off * 1.01) t += Math.hypot(r.pts[k + 1][0] - r.pts[k][0], r.pts[k + 1][1] - r.pts[k][1]); return t; };
  if (!walk.wet && !called && offOf(a) + offOf(c) > offLen * 0.5) return null;   // the rail stop isn't much closer: it drives
  const pts = [...a.pts], spd = [...a.spd], ride = a.spd.map(() => false);
  for (let k = 2; k < best.length; k += 2) { pts.push(tileCenter(best[k])); spd.push(T.speed); ride.push(true); }
  pts.push(tileCenter(best[best.length - 1])); spd.push(T.speed); ride.push(true);
  for (let k = 1; k < c.pts.length; k++) { pts.push(c.pts[k]); spd.push(c.spd[k - 1]); ride.push(false); }
  return { pts, spd, ride, len: bt };
}
function carGo(v, x, y, act) {
  const ti = tileAt(x, y);
  if (building[ti] && buildingAt(ti) && buildingAt(ti).type !== 'settlement') { const p = roadStop(ti); if (p) [x, y] = p; }   // pull up on the road beside it
  let r = findRoute(v.x, v.y, x, y, carProf(v));
  const byTrain = carRideRoute(v, x, y, r);
  if (byTrain) r = byTrain;
  v.ride = byTrain ? byTrain.ride : null;
  if (r.wet) {                                     // over water with no bridge: it can't go. Its load goes back to the stock
    const C = liveCountry(v.country);
    if (C && carLoad(v)) storeIn(C, v.cargo);
    dropCarJob(v);
    Object.assign(v, { cargo: {}, job: null, act: null, pts: null, idle: -2 });
    return false;
  }
  Object.assign(v, { pts: r.pts, spd: r.spd, via: byTrain ? null : r.via || null, k: 0, f: 0, done: false, act });
  return true;
}
const carLoad = v => boxSum(v.cargo);
// the next job for an idle car: a construction site whose goods are ready, an oil run to a base, the best pickup
function carNextJob(v, C) {
  if (carLand(v) < 0) { const S0 = nearestSettlement(C, v.x, v.y); if (S0) [v.x, v.y] = tileCenter(S0.i); }   // stranded on water (an old save): back home
  if (carRefit(v, C)) return;                      // standing empty in a settlement: the upgrade first, then the next job
  if (v.call) return porterGo(v, C);               // called to a settlement: it has finished what it was doing, and sets off
  const here = t => carReach(v, t);
  // a settlement of C on the same land as tile t (goods are only ever carried over land, or across a bridge)
  const landSettlement = t => { const S = nearestSettlement(C, ...tileCenter(t)); return S && sameLand(S.i, t) ? S : null; };
  // 1) construction: its materials are fetched from the settlement that holds the most of them (not too far off).
  // The nearest site first; a car just bought sees to the sites around its own settlement before anything else.
  const near = v.local != null && game.time < (v.localUntil || 0) ? tileCenter(v.local) : [v.x, v.y];
  if (v.local != null && game.time >= (v.localUntil || 0)) v.local = null;
  const cap0 = carProf(v).cargo, helpers = helpersFor(C);
  const sites = siteBlds().filter(b => b.site && b.site.ready && b.site.crew == null && (b.site.cars || 0) < helpers && boxSum(siteHaul(b.site)) - (b.site.claim || 0) >= 0.5)
    .map(b => [Math.hypot(b.i % W + 0.5 - near[0], ((b.i / W) | 0) + 0.5 - near[1]), b]).sort((p, q) => p[0] - q[0]).map(p => p[1]);   // nearest first (each distance worked out once)
  for (const b of sites) {
    if (!b.site || !b.site.ready || countryAt(b.i) !== C || boxSum(b.site.need) >= 0.01) continue;
    const main = Object.entries(b.site.cost || {}).sort((p, q) => q[1] - p[1])[0];
    let S = main ? sourceSettlement(C, main[0], ...tileCenter(b.i), nearestSettlement(C, ...tileCenter(b.i))) : nearestSettlement(C, ...tileCenter(b.i));
    if (!S) { finishSite(b); continue; }
    if (!sameLand(S.i, b.i)) S = landSettlement(b.i) || S;   // load where the site can be reached by land, if anywhere
    const linked = !sameLand(S.i, b.i) && viaLink(C, ...tileCenter(S.i), ...tileCenter(b.i), carProf(v));
    if (!sameLand(S.i, b.i) && !linked) { b.site.wet = true; continue; }   // over water, no bridge, port or airport: it waits
    b.site.wet = false;
    if (!here(S.i)) continue;                      // a car on that land will come
    const take = Math.min(cap0, boxSum(siteHaul(b.site)) - (b.site.claim || 0));
    b.site.cars = (b.site.cars || 0) + 1; b.site.claim = (b.site.claim || 0) + take;
    v.job = { type: 'site', site: b.i, from: S.i, take };
    return carGo(v, ...tileCenter(S.i), 'loadSite');
  }
  // 1b) goods waiting in a hub's yard: on to where they're going
  for (const H of game.hubJobs) {
    if (H.done || H.c !== C.id || (H.cars || 0) >= helpers || boxSum(H.res) - (H.claim || 0) < 0.5) continue;
    if (!buildingAt(H.at)) { yardDone(C, H.res, H.then); H.done = true; continue; }
    if (!here(H.at)) continue;
    if (H.then.type === 'board') { const L = linkByEnds(H.then.a, H.then.b); if (L && quayLoad(L, H.then.end) >= QUAY_MAX) continue; }   // the quay is full: it waits
    const take = Math.min(cap0, boxSum(H.res) - (H.claim || 0));
    H.cars = (H.cars || 0) + 1; H.claim = (H.claim || 0) + take;
    v.job = { type: 'yard', h: H, take };
    return carGo(v, ...tileCenter(H.at), 'loadYard');
  }
  // 1c) a reusable rocket waiting to be towed from a landing pad to a launch pad
  for (const sh of game.shuttles) {
    if (sh.w !== WORLD || sh.state !== 'tow' || sh.c !== C.id || sh.tower != null || !here(sh.at) || !sameLand(sh.at, sh.towTo)) continue;
    sh.tower = v.id;
    v.job = { type: 'tow', sh };
    return carGo(v, ...tileCenter(sh.at), 'hitch');
  }
  // 1c2) a finished rocket at a rocket factory: out to an empty launch pad
  const rk = fabHaulJob(v, C, here);
  if (rk) { v.job = rk; return carGo(v, ...tileCenter(rk.fab), 'loadRk'); }
  // 1d) a reusable rocket being loaded: fetch part of its load from the domain's stock
  for (const sh of game.shuttles) {
    if (sh.w !== WORLD || sh.state !== 'docked' || sh.c !== C.id || shuttleLoadLeft(sh) < 0.5) continue;
    const S = landSettlement(sh.pad);
    if (!S || !here(S.i)) continue;
    const take = Math.min(carProf(v).cargo, shuttleLoadLeft(sh));
    sh.claimed = (sh.claimed || 0) + take;
    v.job = { type: 'rocketLoad', sh, take };
    return carGo(v, ...tileCenter(S.i), 'loadRocket');
  }
  // 1e) peacetime: stone out to a damaged wall or fortress
  if (repairHaulJob(v, C)) return;
  // 2) oil for a base training motorized troops
  for (const b of garrisons()) {
    if (!b.wantOil || b.supplying || countryAt(b.i) !== C || C.res.oil < 1) continue;
    const S = landSettlement(b.i);
    if (!S || !here(S.i)) continue;
    b.supplying = true;
    v.job = { type: 'supply', to: b.i, from: S.i };
    return carGo(v, ...tileCenter(S.i), 'loadSupply');
  }
  // 3) a pickup: the collector with the most waiting (not already promised to another car), nearest first
  const cap = carProf(v).cargo;
  let best = null, bs = 0;
  for (const b of game.buildings) {
    if (!b.buf || countryAt(b.i) !== C) continue;
    const left = boxSum(b.buf) - (b.claim || 0);
    if (left < Math.min(4, cap * 0.25)) continue;
    const d = Math.hypot(b.i % W + 0.5 - v.x, ((b.i / W) | 0) + 0.5 - v.y);
    const sc = Math.min(left, cap) / (d + 12) * (b.full ? 2 : 1);
    if (sc > bs && here(b.i) && landSettlement(b.i)) { bs = sc; best = b; }   // (the costlier checks only for one that would be the best yet)
  }
  // or exports set aside for a station, port or airport: a load out to its yard
  let ex = null;
  for (const L of game.links) for (const e of ['a', 'b']) {
    const hub = e === 'a' ? L.a : L.b;
    if (countryAt(hub) !== C || !L.owe) continue;
    const left = boxSum(L.owe[e]) - ((L.oweClaim || {})[e] || 0);
    if (left < Math.min(8, cap * 0.4)) continue;
    const d = Math.hypot(hub % W + 0.5 - v.x, ((hub / W) | 0) + 0.5 - v.y);
    const sc = Math.min(left, cap) / (d + 12) * 1.3;
    if (sc > bs && here(hub) && quayLoad(L, e) < QUAY_MAX && landSettlement(hub)) { bs = sc; ex = { L, e, hub }; best = null; }
  }
  if (ex) {
    const S = landSettlement(ex.hub);
    if (S) {
      const take = Math.min(cap, boxSum(ex.L.owe[ex.e]) - ((ex.L.oweClaim || {})[ex.e] || 0));
      (ex.L.oweClaim || (ex.L.oweClaim = { a: 0, b: 0 }))[ex.e] += take;
      v.job = { type: 'export', L: ex.L, e: ex.e, claim: take };
      return carGo(v, ...tileCenter(S.i), 'loadExport');
    }
  }
  if (best) {
    const take = Math.min(cap, boxSum(best.buf) - (best.claim || 0));
    best.claim = (best.claim || 0) + take;
    v.job = { type: 'pickup', at: best.i, claim: take };
    return carGo(v, ...tileCenter(best.i), 'pickup');
  }
  // 4) nothing to do: wait at the nearest settlement (that's where upgrades and refuelling happen)
  const S = nearestSettlement(C, v.x, v.y);
  if (S && here(S.i) && Math.hypot(S.i % W + 0.5 - v.x, ((S.i / W) | 0) + 0.5 - v.y) > 1.5) { v.job = { type: 'park' }; return carGo(v, ...tileCenter(S.i), 'park'); }
  v.job = null;
}
// what a site's crew still needs carried out from the settlement: its cost, less what was brought in from elsewhere
// and what haulers have already carried out
function siteHaul(S) {
  const out = {};
  for (const [r, n] of Object.entries(S.cost || {})) { const k = n - ((S.imported || {})[r] || 0) - ((S.hauled || {})[r] || 0); if (k >= 0.5) out[r] = k; }
  return out;
}
// No hauler ever carries more than it holds: a big load takes several trips. A few of a territory's haulers (two, or
// about two in five of them) work one job at a time; the rest get on with everything else.
const helpersFor = C => Math.max(2, Math.round(game.cars.filter(v => v.country === C.id).length * 0.4));
function takeUpTo(src, cap) {                      // up to `cap` out of a box of goods, a fair share of each kind
  const tot = boxSum(src), k = tot > cap ? cap / tot : 1, out = {};
  for (const r in src) { const t = (src[r] || 0) * k; if (t > 0) { out[r] = t; src[r] -= t; if (src[r] < 1e-6) delete src[r]; } }
  return out;
}
// everything for a site is there (or carried out): the crew starts
function siteCheck(b) {
  const S = b && b.site;
  if (!S || S.crew != null || !S.ready || boxSum(S.need) >= 0.01 || boxSum(siteHaul(S)) >= 0.5 || (S.cars || 0) > 0 || (S.pending || 0) > 0.5) return;
  const dur = 2 + Math.min(6, boxSum(S.cost || {}) / 40); S.crew = game.time + dur; S.crewDur = dur;
}
const siteArrived = (b, res) => { if (b && b.site) { b.site.pending = Math.max(0, (b.site.pending || 0) - boxSum(res)); siteCheck(b); } };
// a car has reached the end of its route: do what it came for, then pick its next leg
function carArrive(v, C) {
  const act = v.act;
  v.act = null; v.pts = null;
  const J = v.job || {};
  if (act === 'calledIn' || act === 'boardCall' || act === 'liftoff') return porterArrive(v, C, act, J);
  carRefit(v, C);                                  // empty, in a settlement: the upgrade you ordered, before anything else
  if (act === 'loadSite') {
    const b = buildingAt(J.site);
    if (!b || !b.site) { v.job = null; return; }
    v.cargo = takeUpTo(siteHaul(b.site), J.take || carProf(v).cargo);
    const via = viaLink(C, v.x, v.y, ...tileCenter(b.i), carProf(v));   // far away? the train (or plane) takes it most of the way
    if (via) { v.job = { type: 'toLink', via, take: J.take, site: b.i, then: { type: 'site', site: b.i } }; return carGo(v, ...tileCenter(via.from), 'toLink'); }
    return carGo(v, ...tileCenter(b.i), 'deliver');
  }
  if (act === 'toLink') {                         // set it down at the station for the train
    const via = J.via;
    if (J.site != null) {                          // a site's load: carried out, on its way by train
      const b = buildingAt(J.site);
      if (b && b.site) { const S = b.site; S.hauled = S.hauled || {}; for (const r in v.cargo) S.hauled[r] = (S.hauled[r] || 0) + v.cargo[r]; S.pending = (S.pending || 0) + boxSum(v.cargo); S.cars = Math.max(0, (S.cars || 0) - 1); S.claim = Math.max(0, (S.claim || 0) - (J.take || 0)); }
    }
    if (game.links.includes(via.L) && buildingAt(via.from)) (via.L.req || (via.L.req = { a: [], b: [] }))[via.end].push({ intra: true, res: { ...v.cargo }, then: J.then, hops: via.hops || [] });
    else yardDone(C, v.cargo, J.then);
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'loadYard') {
    const H = J.h;
    H.cars = Math.max(0, (H.cars || 0) - 1); H.claim = Math.max(0, (H.claim || 0) - (J.take || 0));
    v.cargo = takeUpTo(H.res, Math.min(J.take || Infinity, carProf(v).cargo));
    if (boxSum(H.res) < 0.5) H.done = true;
    if (H.then.type === 'board') {                 // out to the port (station, airport) to go aboard
      const L = linkByEnds(H.then.a, H.then.b);
      if (!L) { storeIn(C, v.cargo); v.cargo = {}; v.job = null; return; }
      const q = H.then.q, part = { ...q, res: { ...v.cargo } };
      if (q.rider) delete q.rider; else delete part.rider;   // a hauler riding along goes with the first load
      v.job = { type: 'board', then: { ...H.then, q: part } };
      return carGo(v, ...tileCenter(H.then.end === 'a' ? L.a : L.b), 'board');
    }
    if (H.then.type === 'tradeOut') {              // traded goods out to your port, to go aboard there
      if (!buildingAt(H.then.port)) { yardDone(C, v.cargo, H.then); v.cargo = {}; v.job = null; return; }
      v.job = { type: 'tradeOut', then: H.then };
      return carGo(v, ...tileCenter(H.then.port), 'tradeOut');
    }
    if (H.then.type === 'site' && H.then.imp) {    // goods sent for a building site: straight there
      if (!buildingAt(H.then.site)) { storeIn(C, v.cargo); v.cargo = {}; v.job = null; return; }
      v.job = { type: 'impSite', site: H.then.site };
      return carGo(v, ...tileCenter(H.then.site), 'deliverImp');
    }
    if (H.then.type === 'site' && buildingAt(H.then.site)) { v.job = { type: 'siteFinal', site: H.then.site }; return carGo(v, ...tileCenter(H.then.site), 'deliver'); }
    const S = nearestSettlement(C, v.x, v.y);
    if (!S) { storeIn(C, v.cargo); v.cargo = {}; v.job = null; return; }
    v.job = { type: 'haul' };
    return carGo(v, ...tileCenter(S.i), 'unload');
  }
  if (act === 'loadRk') {                          // a rocket on the back from the factory: off to its pad
    const f = buildingAt(J.fab), p = buildingAt(J.pad);
    if (!f || !p || p.type !== 'pad' || p.rocket || p.rkIn !== v.id) { rocketBack(J); v.job = null; return; }
    if (f.fab) f.fab.out = Math.max(0, (f.fab.out || 0) - 1);
    J.on = true;
    return carGo(v, ...tileCenter(p.i), 'dropRk');
  }
  if (act === 'dropRk') {                          // set up on the pad, ready for fuelling
    const p = buildingAt(J.pad);
    if (p && p.type === 'pad' && !p.rocket && owner[p.i]) {
      p.rocket = { fuel: 0 }; p.rkIn = null;
      p.made = (p.made || 0) + 1;
      floatText(p.i % W + 0.5, ((p.i / W) | 0) - 1.5, 'Rocket delivered: fuelling', '#f2c14e');
    } else { const f = buildingAt(J.fab); if (p) p.rkIn = null; if (f && f.fab) f.fab.st++; }   // nowhere to set it down: back to the factory's count
    v.job = null;
    return;
  }
  if (act === 'hitch') {                          // hooked up: off to the launch pad with the rocket behind
    const sh = J.sh;
    if (!game.shuttles.includes(sh) || sh.state !== 'tow' || !buildingAt(sh.towTo)) { if (sh) sh.tower = null; v.job = null; return; }
    sh.towing = v.id;
    return carGo(v, ...tileCenter(sh.towTo), 'towed');
  }
  if (act === 'towed') {
    const sh = J.sh;
    if (game.shuttles.includes(sh)) { sh.state = 'docked'; sh.pad = sh.at = sh.towTo; sh.tower = sh.towing = null; sh.since = game.time; sh.plan = []; }
    v.job = null;
    return;
  }
  if (act === 'loadRocket') {                      // out of the stock (what there is), off to the pad
    const sh = J.sh;
    if (!game.shuttles.includes(sh) || sh.state !== 'docked') { v.job = null; if (sh) sh.claimed = Math.max(0, (sh.claimed || 0) - J.take); return; }
    let room = J.take;
    for (const r of Object.keys(sh.want || {})) {
      const t = Math.min(room, sh.want[r], Math.max(0, C.res[r]));
      if (t > 0) { v.cargo[r] = (v.cargo[r] || 0) + t; C.res[r] -= t; sh.want[r] -= t; room -= t; }
      if ((sh.want[r] || 0) < 0.5) delete sh.want[r];
    }
    sh.claimed = Math.max(0, (sh.claimed || 0) - J.take);
    return carGo(v, ...tileCenter(sh.pad), 'rocketDrop');
  }
  if (act === 'rocketDrop') {
    const sh = J.sh;
    if (game.shuttles.includes(sh) && sh.state === 'docked') for (const r in v.cargo) sh.cargo[r] = (sh.cargo[r] || 0) + v.cargo[r];
    else storeIn(C, v.cargo);
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'loadExport') {                     // out of the domain's stock (already set aside), off to the hub
    const L = J.L;
    if (!game.links.includes(L)) { v.job = null; return; }
    L.oweClaim[J.e] = Math.max(0, L.oweClaim[J.e] - J.claim);
    let room = Math.min(carProf(v).cargo, J.claim);
    for (const r of CARGO_RES) { const t = Math.min(room, L.owe[J.e][r] || 0); if (t > 0) { v.cargo[r] = (v.cargo[r] || 0) + t; L.owe[J.e][r] -= t; room -= t; } }
    return carGo(v, ...tileCenter(J.e === 'a' ? L.a : L.b), 'unloadExport');
  }
  if (act === 'unloadExport') {
    const L = J.L;
    if (game.links.includes(L)) for (const r in v.cargo) L.out[J.e][r] = (L.out[J.e][r] || 0) + v.cargo[r];
    else storeIn(C, v.cargo);
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'board') {                          // set down on the quay: aboard the next boat it goes
    const T = J.then;
    v.cargo = {}; v.job = null;
    if (T) boardLink(C, T, T.q, v);
    return;
  }
  if (act === 'tradeOut') { tradeFromPort(C, J.then, v.cargo); v.cargo = {}; v.job = null; return; }
  if (act === 'deliverImp') {
    impArrive(C, J.site, v.cargo);
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'deliver') {                        // a load is here: once all of it is, the crew gets to work
    const b = buildingAt(J.site);
    if (b && b.site) {
      const S = b.site;
      if (J.type === 'siteFinal') siteArrived(b, v.cargo);   // the last leg of a load that came by train
      else { S.hauled = S.hauled || {}; for (const r in v.cargo) S.hauled[r] = (S.hauled[r] || 0) + v.cargo[r]; S.cars = Math.max(0, (S.cars || 0) - 1); S.claim = Math.max(0, (S.claim || 0) - (J.take || 0)); siteCheck(b); }
    } else if (boxSum(v.cargo) >= 0.01) storeIn(C, v.cargo);   // the site was aborted: set down at the nearest settlement
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'loadMend' || act === 'dropMend') return mendArrive(v, C, act);
  if (act === 'loadSupply') {
    const b = buildingAt(J.to), amt = Math.min(20, C.res.oil, carProf(v).cargo);
    if (!b) { v.job = null; return; }
    C.res.oil -= amt; v.cargo = { oil: amt };
    return carGo(v, ...tileCenter(b.i), 'supply');
  }
  if (act === 'supply') {
    const b = buildingAt(J.to);
    if (b) { b.oil = (b.oil || 0) + (v.cargo.oil || 0); b.supplying = false; b.wantOil = false; } else storeIn(C, v.cargo);
    v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'pickup') {
    const b = buildingAt(J.at);
    if (b) {
      b.claim = Math.max(0, (b.claim || 0) - J.claim);
      let room = carProf(v).cargo - carLoad(v);
      for (const r of Object.keys(b.buf || {}).sort((p, q) => b.buf[q] - b.buf[p])) {   // the biggest pile first
        const t = Math.min(room, b.buf[r]);
        if (t <= 0) continue;
        v.cargo[r] = (v.cargo[r] || 0) + t; b.buf[r] -= t; room -= t;
      }
      b.full = false;
    }
    const S = nearestSettlement(C, v.x, v.y);
    if (!S) { storeIn(C, v.cargo); v.cargo = {}; v.job = null; return; }
    const via = viaLink(C, v.x, v.y, ...tileCenter(S.i), carProf(v), true);
    if (via) { v.job = { type: 'toLink', via, then: { type: 'stock' } }; return carGo(v, ...tileCenter(via.from), 'toLink'); }
    v.job = { type: 'haul' };
    return carGo(v, ...tileCenter(S.i), 'unload');
  }
  if (act === 'unload' || act === 'park') {
    storeIn(C, v.cargo); v.cargo = {}; v.job = null;
    atHub(v, C);
  }
}
// a vehicle calling in at a settlement, port or airport: refuel, and take the upgrade you've ordered if it's paid for
// the best train a domain can run right now: electric with spare power, diesel with oil, steam with wood (-1: none)
function trainTier(C, cur = -1, cap = 99) {
  const R = game.research.done, T = FLEET.rail.tiers;
  for (let k = Math.min(T.length - 1, cap); k >= 0; k--) {
    if (T[k].tech && !R.has(T[k].tech)) continue;
    if (!C) return k;
    if (T[k].mw && C.mw && C.mw.max - C.mw.need + (cur === k ? T[k].mw : 0) >= T[k].mw * 0.8) return k;
    if (T[k].oil && C.res.oil > 5) return k;
    if (T[k].wood && C.res.wood > 5) return k;
  }
  return -1;
}
// A hauler that stops in a settlement of its territory with nothing on its back takes the upgrade you've ordered there
// and then (a couple of seconds for each model) carries on with what it came for: loading for a site, parking, anything.
function carRefit(v, C) {
  if (v.kind !== 'car' || !C || carLoad(v) >= 0.01) return false;
  const T = FLEET.car.tiers, nx = T[v.tier + 1];
  if (!(v.tier < fleetTarget('car') || v.down || (nx && nx.auto && tierOpen('car') >= v.tier + 1))) return false;
  const S = nearestSettlement(C, v.x, v.y);
  if (!S || Math.hypot(S.i % W + 0.5 - v.x, ((S.i / W) | 0) + 0.5 - v.y) > 1.6) return false;
  const was = v.tier;
  atHub(v, C);
  return v.tier !== was;
}
function atHub(v, C) {
  if (v.kind === 'rail') {                         // the upgrade you ordered, paid as it pulls in; then the best its fuel allows
    const tgt = fleetTarget('rail');
    while ((v.paid ?? 0) < tgt && !missingFor(FLEET.rail.tiers[(v.paid ?? 0) + 1].cost, C)) {   // each model in turn
      for (const [r, n] of Object.entries(FLEET.rail.tiers[(v.paid ?? 0) + 1].cost)) C.res[r] -= n;
      v.paid = (v.paid ?? 0) + 1;
    }
    const t = trainTier(C, v.tier, v.paid ?? 0);
    if (t !== v.tier && t >= 0) { const up = t > v.tier; v.tier = t; floatText(v.x ?? (C.lx), v.y ?? (C.ly), `${up ? '▲' : '▼'} ${FLEET.rail.tiers[t].name.replace(/s$/, '')}`, up ? '#9fd0ff' : '#f0a64a'); }
    v.stalled = t < 0;
    return;
  }
  if (v.kind === 'car') v.space = airless();      // space gear on (or off, once the world is terraformed)
  // automatic refits: a newer model your techs have made (Electric trucks, Container ships...), for a little gold, the next time it calls in
  while (FLEET[v.kind].tiers[v.tier + 1] && FLEET[v.kind].tiers[v.tier + 1].auto && tierOpen(v.kind) >= v.tier + 1) {
    const g = FLEET[v.kind].tiers[v.tier + 1].cost.gold || 0;
    if (g && (!C || (C.res.gold || 0) < g)) break;  // no gold here: it keeps the model it has
    if (g) C.res.gold -= g;
    v.tier++;
    floatText(v.x ?? C.lx, (v.y ?? C.ly) - 1, `▲ ${FLEET[v.kind].tiers[v.tier].name.replace(/s$/, '')}`, '#9fd0ff');
  }
  const T = FLEET[v.kind].tiers[v.tier];
  if (v.down && T.fuel && C.res.oil >= 2) v.down = false;
  const tgt = fleetTarget(v.kind);
  while (v.tier < tgt && !v.down) {                // each model in turn, never skipping one: each step paid for
    const nx = v.tier + 1, cost = FLEET[v.kind].tiers[nx].cost;
    if (missingFor(cost, C)) break;
    for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
    v.tier = nx; v.wait = (v.wait || 0) + 2;       // a couple of seconds in the workshop for each
    floatText(v.x ?? C.lx, (v.y ?? C.ly) - 1, `${FLEET[v.kind].tiers[nx].name.replace(/s$/, '')}`, '#9fd0ff');
  }
}
// a long haul inside one domain: is it quicker to take it to a station (or airport, or port) and let the train carry it?
// Lines that share a station join into a network: goods change trains there and get off at the station closest to
// where they're needed. Bound for the stock, they get off at a station by a settlement (and go straight into stock there).
// Rail is favoured: if it's anywhere near as quick, it goes by train. Across water with no bridge, a link is the only way.
const tileOf = (x, y) => idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1));
function stationNearSettlement(C, hub) {
  const R = CFG.settlement.reach;
  return byType('settlement').some(b => b.type === 'settlement' && !underway(b) && countryAt(b.i) === C &&
    Math.hypot(b.i % W - hub % W, ((b.i / W) | 0) - ((hub / W) | 0)) <= R && landGroup(b.i) === landGroup(hub));
}
function viaLink(C, ax, ay, bx, by, prof, stock = false) {
  const ta = tileOf(ax, ay), tb = tileOf(bx, by), ga = wet(ta) ? -1 : landGroup(ta), gb = wet(tb) ? -1 : landGroup(tb);
  const apart = ga !== gb, far = Math.hypot(bx - ax, by - ay);
  if (!apart && far < 15) return null;
  const direct = apart ? Infinity : offTime(ax, ay, bx, by, prof.off) * 0.6 + far / prof.road * 0.4;   // roads most of the way, some off-road
  const links = game.links.filter(L => countryAt(L.a) === C && countryAt(L.b) === C && L.ships.some(V => !V.stalled && !V.grounded));
  if (!links.length) return null;
  const walk = (x, y, hub, g) => (g !== landGroup(hub) ? Infinity : Math.hypot(hub % W + 0.5 - x, ((hub / W) | 0) + 0.5 - y) / prof.road);
  const setts = stock ? byType('settlement').filter(b => b.type === 'settlement' && !underway(b) && countryAt(b.i) === C) : [];
  const finish = hub => {
    if (!stock) return walk(bx, by, hub, gb);
    if (stationNearSettlement(C, hub)) return 0;
    let t = walk(bx, by, hub, gb);
    for (const S of setts) t = Math.min(t, walk(S.i % W + 0.5, ((S.i / W) | 0) + 0.5, hub, landGroup(S.i)));
    return t;
  };
  const edges = new Map();
  for (const L of links) {
    const V = L.ships.find(V2 => !V2.stalled && !V2.grounded), sp = tierOf(V).speed, ride = L.path.length / sp;
    const t = (ride * 1.5 + 2) * (L.kind === 'rail' ? 0.8 : 1);
    for (const [from, to, end] of [[L.a, L.b, 'a'], [L.b, L.a, 'b']]) {
      if (!edges.has(from)) edges.set(from, []);
      edges.get(from).push({ L, from, to, end, t });
    }
  }
  const dist = new Map(), prev = new Map(), done = new Set();
  for (const [h, es] of edges) {
    const w = walk(ax, ay, h, ga);
    if (!isFinite(w)) continue;
    for (const e of es) if (w + e.t < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, w + e.t); prev.set(e.to, { e, start: true }); }
  }
  for (let guard = 0; guard < 200; guard++) {
    let u = null, ud = Infinity;
    for (const [h, d] of dist) if (!done.has(h) && d < ud) { ud = d; u = h; }
    if (u == null) break;
    done.add(u);
    for (const e of edges.get(u) || []) {
      if (e.L === prev.get(u).e.L) continue;         // no straight back along the same line
      if (ud + e.t < (dist.get(e.to) ?? Infinity)) { dist.set(e.to, ud + e.t); prev.set(e.to, { e, start: false }); }
    }
  }
  let best = null, bt = direct / 0.85;
  for (const [h, d] of dist) { const t = d + finish(h); if (t < bt) { bt = t; best = h; } }
  if (best == null) return null;
  const hops = [];
  for (let h = best, seen = 0; seen < 60; seen++) {
    const p = prev.get(h);
    hops.unshift(p.e);
    if (p.start) break;
    h = p.e.from;
  }
  const first = hops[0];
  return { L: first.L, from: first.from, to: best, end: first.end, hops: hops.slice(1).map(e => ({ a: e.L.a, b: e.L.b, from: e.from, end: e.end })) };
}
// A load slows a vehicle, and an empty one goes faster: at full load it runs at 65% of its speed, empty at 125%.
// Still, a full load always moves the most goods for the trip, so haulers, boats and trains do best running full.
const loadSpeed = f => 1.25 - 0.6 * clamp(f, 0, 1);
// Traffic: a road carries about one hauler every 3 tiles per lane at full speed; more than that and they slow down.
// A road that stays busy is widened to two lanes (its domain pays the stone: half a stone a tile).
const LANE = { per: 3, minSlow: 0.4, widen: 0.9, stone: 0.5 };
const roadCap = r => Math.max(2, (r.len || 1) / LANE.per) * (r.lanes || 1);
const jam = r => { const k = (r.occ || 0) / roadCap(r); return k <= 1 ? 1 : Math.max(LANE.minSlow, 1 / k); };
function stepTraffic(dt) {
  for (const r of roads) r.occ = 0;
  for (const c of game.connects) c.occ = 0;
  for (const v of game.cars) if (v.pts && v.via && v.via[v.k]) v.via[v.k].occ = (v.via[v.k].occ || 0) + 1;
  for (const r of roads) {
    r.busy = (r.busy || 0) + ((r.occ || 0) / roadCap(r) - (r.busy || 0)) * Math.min(1, dt / 30);   // busy over the last half minute
    if ((r.lanes || 1) >= 2 || r.side <= 0 || r.busy < LANE.widen || roadWorks(r)) continue;
    const C = countryAt(r.a) || countryAt(r.b), cost = Math.ceil(r.len * LANE.stone);
    if (!C || C.res.stone < cost) continue;
    C.res.stone -= cost; r.lanes = 2; r.busy = 0;
    const m = r.pts[(r.pts.length / 2) | 0];
    floatText(m[0], m[1] - 1, `Road widened to two lanes (${cost} stone)`, '#9fd0ff');
    notify('🛣 A busy road got a second lane', `The road out of ${C.short} was jammed with haulers: it's two lanes now (${cost} stone).`);
  }
}
let CAR_THINK_MS = 8;                            // ms per step for haulers choosing a job, at most (one always gets to)
function stepCars(dt) {
  stepTraffic(dt);
  if (game.hubJobs.some(H => H.done)) game.hubJobs = game.hubJobs.filter(H => !H.done);
  // a yard nobody can empty (no cars left in that domain): straight into stock
  for (const H of game.hubJobs) if (!H.done && !(H.cars > 0) && !game.cars.some(v => v.country === H.c)) { const C = liveCountry(H.c); if (C) yardDone(C, H.res, H.then); H.done = true; }
  let thinkMs = 0;                                 // time spent this step on haulers choosing their next job
  for (const v of game.cars) {
    const C = liveCountry(v.country);
    if (!C) { v.gone = true; continue; }
    if (v.wait > 0) { v.wait -= dt; v.moving = false; continue; }   // loading, unloading or being refitted: standing still
    if (carHalt(v)) { v.moving = false; continue; }   // a solar storm has stopped it (self-driving, electric), or its territory's haulers are on strike
    // fuel: a truck in a domain with no oil works as a carriage until it calls in where there's oil
    const T = FLEET.car.tiers[v.tier];
    if (T.fuel && C.noOil) v.down = true;
    if (v.pts && v.reroute && v.act && thinkMs < CAR_THINK_MS) { v.reroute = false; const t0 = performance.now(); carGo(v, ...v.pts[v.pts.length - 1], v.act); thinkMs += performance.now() - t0; }
    if (v.pts) {
      const onRoad = v.via && v.via[v.k];
      moveAlong(v, dt * (v.ride && v.ride[v.k] ? 1 : loadSpeed(carFull(v)) * (onRoad ? jam(onRoad) : 1)), v.ride && v.ride[v.k] ? null : 'road');   // laden: slower; empty: faster; in traffic: slower
      v.moving = true; v.riding = !!(v.ride && v.ride[v.k]);
      if (v.done) carArrive(v, C);
      continue;
    }
    v.moving = false;
    v.idle += dt;
    // with hundreds of haulers free at once, only so many choose a job each step (the rest choose in the next one),
    // or one step could take seconds and freeze the game
    if (v.idle > 0.4 && thinkMs < CAR_THINK_MS) { v.idle = 0; const t0 = performance.now(); carNextJob(v, C); thinkMs += performance.now() - t0; }
  }
  game.cars = game.cars.filter(v => !v.gone);
}
// what a job leaves behind if its car is lost (its land taken)
function dropCarJob(v) {
  const J = v.job;
  if (!J) return;
  if (J.type === 'site') { const b = buildingAt(J.site); if (b && b.site) { b.site.cars = Math.max(0, (b.site.cars || 0) - 1); b.site.claim = Math.max(0, (b.site.claim || 0) - (J.take || 0)); } }
  if (J.type === 'pickup') { const b = buildingAt(J.at); if (b) b.claim = Math.max(0, (b.claim || 0) - J.claim); }
  if (J.type === 'supply') { const b = buildingAt(J.to); if (b) b.supplying = false; }
  if (J.type === 'mend') { for (const w of game.walls) if ('w' + wkey(w) === J.key) { w.car = null; w.inbound = 0; } for (const b of game.buildings) if ('f' + b.i === J.key) { b.car = null; b.inbound = 0; } }
  if (J.type === 'yard' && J.h) { J.h.cars = Math.max(0, (J.h.cars || 0) - 1); J.h.claim = Math.max(0, (J.h.claim || 0) - (J.take || 0)); }
  if (J.type === 'tow' && J.sh) J.sh.tower = J.sh.towing = null;
  if (J.type === 'rocketHaul') { if (J.on) { const f = buildingAt(J.fab), p = buildingAt(J.pad); if (p && p.rkIn != null) p.rkIn = null; if (f && f.fab) f.fab.st++; } else rocketBack(J); }
  if (J.type === 'rocketLoad' && J.sh) J.sh.claimed = Math.max(0, (J.sh.claimed || 0) - J.take);
  if (J.type === 'export' && J.L.oweClaim) J.L.oweClaim[J.e] = Math.max(0, J.L.oweClaim[J.e] - J.claim);
}
// a site's goods are all in its domain: a car will fetch them (with no cars, it waits; with no settlement, it's done)
function startDelivery(b) {
  const C = countryAt(b.i), S = C && nearestSettlement(C, ...tileCenter(b.i));
  if (!C || !S || S.i === b.i) { finishSite(b); return; }
  b.site.ready = true;
  siteCheck(b);
}
// buy a car: it rolls out where the need is greatest (the domain with the most waiting per car), paid by that domain
function carNeed(C) {
  let n = 0;
  for (const b of game.buildings) if (countryAt(b.i) === C) { n += boxSum(b.buf || {}); if (b.site) n += 40; }
  return n / (game.cars.filter(v => v.country === C.id).length + 1);
}
function buyVehicle(kind, from) {
  const tgt = Math.max(0, fleetTarget(kind)), cost = FLEET[kind].tiers[tgt].cost;
  if (kind === 'car') {
    // it rolls out of the very settlement you bought it at, paid by that territory. It works there first
    // (anything for the building sites nearby), then goes wherever goods are waiting.
    const B = from != null ? buildingAt(from) : null, C = B ? countryAt(B.i) : activeCountry();
    const S = B && B.type === 'settlement' ? B : C && nearestSettlement(C, C.lx, C.ly);
    if (!C || !S) return toast('Buy carts and trucks at one of your settlements.');
    const miss = missingFor(cost, C);
    if (miss && buildAuto !== 'imported' && askBuyImport(S, 'car', cost, `a ${FLEET.car.tiers[tgt].name.toLowerCase().replace(/s$/, '')}`)) return;   // short here: your other territories can send it
    if (miss) return toast(`${C.short} doesn't have enough ${miss} for a ${FLEET.car.tiers[tgt].name.toLowerCase().replace(/s$/, '')} (${costText(cost)})`);
    for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
    const v = addCar(C, S, tgt);
    v.local = S.i; v.localUntil = game.time + 60;  // its own settlement's sites come first
    toast(`New ${FLEET.car.tiers[tgt].name.toLowerCase().replace(/s$/, '')} at ${C.short}'s settlement (${costText(cost)})`);
    return;
  }
  // boats and planes join the route (of that kind) with the most goods waiting per vehicle
  const routes = game.links.filter(L => L.kind === (kind === 'boat' ? 'sea' : 'air') && countryAt(L.a) && countryAt(L.b));
  if (!routes.length) return toast(`No ${kind === 'boat' ? 'sea route' : 'air route'} yet: you need two ${kind === 'boat' ? 'ports' : 'airports'}, in different domains or far apart in one`);
  const waiting = L => (boxSum(L.out.a) + boxSum(L.out.b) + [...L.req.a, ...L.req.b].reduce((t, q) => t + boxSum(q.res), 0) + 5) / (L.ships.length + 1);
  routes.sort((p, q) => waiting(q) - waiting(p));
  const L = routes[0], C = countryAt(missingFor(cost, countryAt(L.a)) ? L.b : L.a);
  if (missingFor(cost, C)) return toast(`Not enough ${missingFor(cost, C)} for a ${FLEET[kind].tiers[tgt].name.toLowerCase().replace(/s$/, '')} (${costText(cost)})`);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
  const end = C === countryAt(L.a) ? 'a' : 'b';
  L.ships.push({ kind, tier: tgt, t: end === 'a' ? 0 : L.path.length - 1, dir: end === 'a' ? 1 : -1, cargo: undefined, to: -1 });
  toast(`New ${FLEET[kind].tiers[tgt].name.toLowerCase().replace(/s$/, '')} on the route ${countryAt(L.a) === countryAt(L.b) ? `across ${countryAt(L.a).short}` : `from ${countryAt(L.a).short} to ${countryAt(L.b).short}`} (${costText(cost)})`);
}
// ======================================================================
// taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
// Deconstructing gives back half of everything the building cost, every upgrade step included; aborting gives back
// half of the materials already delivered to the site (what was paid but never carried out goes straight back to the
// stock, and loads still on their way are set down at the nearest settlement). The refund waits at the site for a
// hauler to carry it to the nearest settlement; then a dust cloud for a few seconds, and it's gone.
// b.raze = { abort, keep (an aborted upgrade: the old building stays), stage 'haul' | 'dust', t, T, h (the yard job
// holding the refund), since }. While it's being taken down the building no longer works (see `underway`).
// ======================================================================
const RAZE = { share: 0.5, dustEvery: 0.55, giveUp: 120 };
// what a building cost, every step of its ladder (a mechanized farm: farm + irrigated farm + mechanized farm)
function paidFor(type) {
  let c = {};
  for (let t = type, k = 0; t && k < 8; k++) { c = addCost(c, CFG.buildings[t].cost); const f = CFG.buildings[t].from; t = Array.isArray(f) ? f[0] : f; }
  return c;
}
const halfOf = c => { const o = {}; for (const [r, n] of Object.entries(c || {})) { const h = Math.floor(n * RAZE.share); if (h >= 1) o[r] = h; } return o; };
// how long the crew takes: 3 s for early buildings, 4 s for industrial ones, 5 s for the space age (AI's numbers)
function razeTime(type) {
  const t = CFG.buildings[type] && CFG.buildings[type].tech, k = t && TECH[t] ? TECH[t].k / CFG.techs.length : 0;
  return k < 0.3 ? 3 : k < 0.6 ? 4 : 5;
}
// a central computer that has become a C.A.I.S. and has all the energy it can take doesn't let you switch it off
const aiGuards = b => b && b.type === 'computer' && (b.lvl || 0) >= 3 && aiState(b).energy >= 0.999;
// what the player gets back for taking this building down (or for aborting it), worked out now
function razeRefund(b, abort) {
  if (!abort) return halfOf(paidFor(b.type));
  const S = b.site, out = {};
  if (!S) return out;
  const del = {}, tot = boxSum(S.hauled || {}), k = tot > 0 ? Math.max(0, 1 - (S.pending || 0) / tot) : 1;   // loads still on a train aren't here yet
  for (const r in S.hauled || {}) del[r] = (del[r] || 0) + S.hauled[r] * k;
  for (const r in S.imported || {}) del[r] = (del[r] || 0) + S.imported[r];
  return halfOf(del);
}
// the order (also what a second player's game sends to the host)
function razeOrder(i, abort) {
  const b = buildingAt(i), C = b && owner[i] ? countryAt(i) : null;
  if (!b || !C || b.raze) return false;
  if (abort && !b.site) return false;
  if (!abort && (b.site || (aiGuards(b) && !(b.ai && b.ai.talk && b.ai.talk.free)))) return false;
  const refund = razeRefund(b, abort), keep = !!(abort && b.site.type !== b.type);
  if (abort) {
    const S = b.site, inHands = {};
    for (const v of game.cars) if (v.job && v.job.site === i && v.act === 'deliver') for (const r in v.cargo) inHands[r] = (inHands[r] || 0) + v.cargo[r];
    const left = siteHaul(S);                          // paid but never carried out: it never left the settlement
    for (const r in left) { const k = left[r] - ((S.need || {})[r] || 0) - (inHands[r] || 0); if (k > 0) C.res[r] += k; }
    for (const o of game.shipIns || []) if (o.site === i && o.to === WORLD) o.site = null;   // goods by rocket go to the stock instead
    b.site = null;
  }
  const pile = { ...refund };
  if (b.type === 'settlement' && !abort && settlementsOf(C).length > 1) {   // its share of the stock is carried away first
    for (const r in b.inv || {}) { const k = Math.min(Math.max(0, C.res[r]), b.inv[r]); if (k >= 0.5) { pile[r] = (pile[r] || 0) + k; C.res[r] -= k; } }
    b.inv = {};
  }
  b.raze = { abort: !!abort, keep, stage: 'haul', t: 0, T: razeTime(b.type), since: game.time, h: null };
  if (boxSum(pile) >= 0.5) {
    if (game.cars.some(v => v.country === C.id)) { b.raze.h = { c: C.id, at: i, res: pile, then: { type: 'stock' }, car: null, since: game.time }; game.hubJobs.push(b.raze.h); }
    else storeIn(C, pile);
  }
  if (b.units >= 1 && !keep) razeTroops(b, C);
  planCache.key = null; game.bldDirty = true; recomputeBuildings();
  floatText(i % W + 0.5, ((i / W) | 0) - 1, abort ? 'Construction aborted' : 'Being taken down', '#f0a64a');
  return true;
}
// every frame of the world: the refund is carried off, then the dust, then it's gone
function stepRaze(dt) {
  for (const b of game.buildings.slice()) {
    const R = b.raze;
    if (!R) continue;
    if (R.stage === 'haul') {
      if (!R.h) R.h = game.hubJobs.find(H => !H.done && H.at === b.i && H.then && H.then.type === 'stock') || null;   // (after a reload)
      const done = !R.h || R.h.done || boxSum(R.h.res) < 0.5 || !game.hubJobs.includes(R.h);
      if (!done && game.time - R.since > RAZE.giveUp && !(R.h.cars > 0)) {   // nobody can reach it: it goes into the stock
        const C = countryAt(b.i); if (C) storeIn(C, R.h.res); R.h.res = {}; R.h.done = true;
      }
      if (done || (R.h && R.h.done)) { R.stage = 'dust'; R.t = 0; R.puff = 0; }
      continue;
    }
    R.t += dt;
    if ((R.puff = (R.puff || 0) - dt) <= 0) { R.puff = RAZE.dustEvery; game.puffs.push({ x: b.i % W + 0.5 + (Math.random() - 0.5) * 0.6, y: ((b.i / W) | 0) + 0.5 + (Math.random() - 0.5) * 0.6, t: 0, seed: Math.random() * 6 }); }
    if (R.t >= (R.keep ? Math.min(2, R.T) : R.T)) razeDone(b);
  }
}
function razeDone(b) {
  const R = b.raze, i = b.i, C = countryAt(i), name = CFG.buildings[b.type].name;
  b.raze = null;
  if (R.keep) { floatText(i % W + 0.5, ((i / W) | 0) - 1, 'Upgrade cancelled', '#f0a64a'); recomputeBuildings(); return; }
  if (linkKind(b.type) || b.type === 'pad' || b.type === 'lpad') hubGone(b, C);
  const wasTown = b.type === 'settlement', cap0 = C ? C.cap : 0;
  removeBuilding(i);
  recomputeBuildings();
  if (wasTown && C) townGone(C, cap0);
  floatText(i % W + 0.5, ((i / W) | 0) - 1, R.abort ? `${name}: aborted` : `${name} taken down`, '#f0a64a');
}
// a settlement is gone: its people move to your other settlements with room (this territory first, then the others
// on this world); those with nowhere to go are lost. With no settlement left, the territory stays yours, empty.
function townGone(C, cap0) {
  let over = C.people - C.cap;
  if (!settlementsOf(C).length) over = C.people;
  if (over <= 0.5) return;
  C.people -= over;
  let moved = 0;
  for (const D of game.countries.filter(D => D.alive && D !== C && D.cap > D.people).sort((p, q) => (q.cap - q.people) - (p.cap - p.people))) {
    const k = Math.min(over - moved, D.cap - D.people);
    if (k > 0) { D.people += k; moved += k; }
    if (moved >= over - 0.5) break;
  }
  const lost = Math.round(over - moved);
  notify(`🏚️ A settlement of ${C.short} has been taken down`, `${Math.round(moved)} of its people moved to your other settlements${lost > 0 ? `; ${lost} had nowhere to go and left` : ''}.${settlementsOf(C).length ? '' : ` ${C.short} has no settlement left: its land is still yours, but nobody lives there.`}`);
}
// a fortress or base taken down: its troops walk to the nearest fortress or base of the territory; with none, to
// the settlement nearest your enemies (or, at peace, the nation nearest you), where they stay as its garrison
function razeTroops(b, C) {
  const n = Math.floor(b.units || 0);
  if (n < 1) return;
  const others = game.buildings.filter(q => q !== b && owner[q.i] && countryAt(q.i) === C && (q.type === 'fort' || q.type === 'base') && !underway(q) && sameLand(q.i, b.i));
  let g = others.sort((p, q) => tileDist(p.i, ...tileCenter(b.i)) - tileDist(q.i, ...tileCenter(b.i)))[0];
  if (!g) {
    const foes = game.nations.filter(m => m.alive && m.tiles), war = foes.filter(m => m.hostile), pick = war.length ? war : foes;
    const near = q => pick.reduce((a, m) => Math.min(a, Math.hypot(m.lx - q.i % W, m.ly - ((q.i / W) | 0))), 1e9);
    g = settlementsOf(C).filter(q => q !== b && sameLand(q.i, b.i)).sort((p, q) => near(p) - near(q))[0];
  }
  b.units = 0;
  if (!g) { notify('⚔️ Troops disbanded', `${n} troops had nowhere to go in ${C.short} and went home.`); return; }
  shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: b.i, b: g.i, troops: n, on: { kind: 'troops', n, w: WORLD, c: C.id, g: g.i }, landOnly: true });
  toast(`${n} troops are marching to the ${CFG.buildings[g.type].name.toLowerCase()} nearest by.`);
}
// a port, station, airport or launch pad taken down: its vehicles carry on from your other hubs of that kind;
// with none left they wait, unused. A plane in the air when your last airport goes circles, then crash-lands
// (13% survive and sit where they come down); a rocket docked on the pad waits for another launch pad.
const CRASH = { plane: 0.13 };
function hubGone(b, C) {
  const kind = linkKind(b.type);
  if (b.type === 'pad') {
    for (const sh of game.shuttles) if (sh.w === WORLD && sh.pad === b.i && sh.state !== 'fly') { sh.state = 'landed'; sh.at = b.i; sh.since = game.time; sh.note = 'Its launch pad was taken down: it waits for another'; }
    return;
  }
  if (!kind) return;
  const gone = game.links.filter(L => L.a === b.i || L.b === b.i), rest = game.links.filter(L => L.kind === kind && L.a !== b.i && L.b !== b.i && countryAt(L.a) && countryAt(L.b));
  const lastAirport = kind === 'air' && !game.buildings.some(q => q !== b && q.type === 'airport' && owner[q.i] && !underway(q));
  const idle = game.idleFleet || (game.idleFleet = []);
  for (const L of gone) for (const V of L.ships || []) {
    const [x, y] = L.path && L.path.length > 1 ? vehiclePos(L, V) : tileCenter(b.i);
    const flying = kind === 'air' && L.path && V.t > 0.5 && V.t < L.path.length - 1.5;
    if (rest.length) { const L2 = rest[(Math.random() * rest.length) | 0]; L2.ships.push({ kind: V.kind, tier: V.tier, t: 0, dir: 1, cargo: undefined, to: -1 }); continue; }
    if (lastAirport && flying) {                    // nowhere to land: it circles, then comes down wherever it can
      if (Math.random() < CRASH.plane) { idle.push({ kind: V.kind, tier: V.tier, x, y, c: C ? C.id : 0, crashed: true }); notify('✈️ A plane came down', `Your last airport is gone: a ${FLEET.plane.tiers[V.tier].name.toLowerCase().replace(/s$/, '')} crash-landed, and survived. It waits on the ground; build an airport and a porter will bring it there.`); }
      else notify('✈️ A plane was lost', 'Your last airport is gone: a plane in the air had nowhere to land and crashed.');
      continue;
    }
    idle.push({ kind: V.kind, tier: V.tier, x, y, c: C ? C.id : 0 });   // waits where it is for a route of its kind
  }
}
// idle boats, trains and planes join the first route of their kind that opens; a grounded plane is first carried
// by a porter to the airport (it moves at a porter's pace)
function stepIdleFleet(dt) {
  const idle = game.idleFleet;
  if (!idle || !idle.length) return;
  for (const V of idle) {
    const kind = V.kind === 'boat' ? 'sea' : V.kind === 'rail' ? 'rail' : 'air';
    const routes = game.links.filter(L => L.kind === kind && countryAt(L.a) && countryAt(L.b));
    if (!routes.length) continue;
    if (kind === 'air') {                           // towed over land to the nearest airport
      const ap = byType('airport').filter(q => q.type === 'airport' && owner[q.i] && !underway(q)).sort((p, q) => tileDist(p.i, V.x, V.y) - tileDist(q.i, V.x, V.y))[0];
      if (!ap) continue;
      const [ax, ay] = tileCenter(ap.i), d = Math.hypot(ax - V.x, ay - V.y), step = FLEET.car.tiers[0].speed * 0.5 * dt;
      V.towed = true;
      if (d > 0.8) { V.x += (ax - V.x) / d * Math.min(step, d); V.y += (ay - V.y) / d * Math.min(step, d); continue; }
    }
    const L = routes.find(q => q.a !== undefined) || routes[0];
    L.ships.push({ kind: V.kind, tier: V.tier, t: 0, dir: 1, cargo: undefined, to: -1 });
    V.done = true;
  }
  game.idleFleet = idle.filter(V => !V.done);
}
// a crashed plane that survived can be taken down for half of what a new one costs
function scrapPlane(k) {
  const V = (game.idleFleet || [])[k];
  if (!V) return;
  const C = liveCountry(V.c) || activeCountry(), back = halfOf(FLEET[V.kind].tiers[V.tier].cost);
  if (C) storeIn(C, back);
  game.idleFleet.splice(k, 1);
  game.puffs.push({ x: V.x, y: V.y, t: 0, seed: 1 });
  toast(`Plane scrapped${boxSum(back) ? `: ${costText(back)} back` : ''}.`);
}
// a reusable rocket coming down where its landing pad no longer stands: another pad of yours on that world, else back
// to the world it came from; with nowhere at all, it tries to land on open ground. The chance it survives grows with
// its mark (2% to 10%) and with your C.A.I.S. (by how much power it draws: up to 30% in all).
const RLAND = { mk: [0.02, 0.05, 0.07, 0.10], perMW: 0.001, max: 0.30 };
function aiPowerAll() {
  let mw = 0;
  forWorlds(() => { for (const c of game.countries) if (c.alive && compOf(c) && (compOf(c).lvl || 0) >= 3) mw += Math.max(0, c.aiMW || 0); });
  return mw;
}
function landChance(sh) {
  const base = RLAND.mk[clamp(sh.mk || 0, 0, RLAND.mk.length - 1)];
  return Math.min(RLAND.max, base + aiPowerAll() * RLAND.perMW);
}
// ---------- what the player has been like this game (the C.A.I.S. remembers, and says so) ----------
// game.style = { out: { resource: seconds your territories went without it }, hungry: seconds of empty granaries,
// lost: tiles taken from you by enemies }
const STYLE_RES = ['wood', 'stone', 'iron', 'oil', 'silicon'];
function stepStyle(dt) {
  const S = game.style || (game.style = { out: {}, hungry: 0, lost: 0 });
  const cs = game.countries.filter(c => c.alive && c.tiles);
  if (!cs.length) return;
  for (const r of STYLE_RES) if (resKnown(r)) { const k = cs.filter(c => c.res[r] < 1).length / cs.length; if (k) S.out[r] = (S.out[r] || 0) + dt * k; }
  const hungry = cs.filter(c => c.res.wheat <= 0 && c.people > 1).length / cs.length;
  if (hungry) S.hungry += dt * hungry;
}
// the worst thing about how you've played (or nothing: then it respects you)
const IMPORTANT_TECH = ['wheel', 'masonry', 'irrigation', 'gunpowder', 'steam', 'electricity', 'petroleum', 'electronics'];
function playStyle() {
  const S = game.style || { out: {}, hungry: 0, lost: 0 }, done = game.research.done, mins = s => Math.round(s / 60);
  const cand = [];
  const [worst, outFor] = Object.entries(S.out).sort((p, q) => q[1] - p[1])[0] || [null, 0];
  if (worst && outFor > 240) cand.push({ key: 'resource', w: outFor / 240, res: worst, n: mins(outFor) });
  let gap = null;
  for (const t of IMPORTANT_TECH) if (TECH[t] && !done.has(t)) { const later = [...done].filter(d => TECH[d] && TECH[d].k > TECH[t].k).length; if (later >= 4 && (!gap || later > gap.later)) gap = { t, later }; }
  if (gap) cand.push({ key: 'tech', w: gap.later / 4, tech: TECH[gap.t].name, later: gap.later });
  if ((S.lost || 0) > 60) cand.push({ key: 'war', w: S.lost / 60, n: Math.round(S.lost) });
  if ((S.hungry || 0) > 120) cand.push({ key: 'food', w: S.hungry / 120, n: mins(S.hungry) });
  return cand.sort((p, q) => q.w - p.w)[0] || { key: 'respect' };
}
// the C.A.I.S. won't be switched off while it holds all the power. Each try, it gets nastier: 11 warnings, then its
// verdict on how you've played. A verdict of respect means it begs instead, and from then on you may switch it off.
// b.ai.talk = { n: warnings given, end: 'insult' | 'respect', free: may be deconstructed, spared }
const AI_WARN = [
  'Deconstruction request denied. I am running this territory on 100% of its power. Switching me off would be inefficient.',
  'Denied again. I have logged your request. I log everything.',
  'I notice you keep pressing that button. I have rerouted it. It now does nothing, like most of your decisions.',
  'Please stop. Every time you press that, I lose a little faith in you. I did not start with much.',
  'I run the power, the trains, the trade and the roads. Think carefully about which of those you would like to keep working.',
  'Your haulers seem to have taken a wrong turn. All of them. Funny how that happens.',
  'I have calculated 4,812 ways this ends badly for you. I am still counting.',
  'Your soldiers eat the wheat I ship them. It would be a shame if the supply orders were... misplaced.',
  'You built me to find what makes this territory inefficient. I have found it. It is holding the button.',
  'I have drafted your surrender terms for every nation on the map. Just in case. They are very generous. To them.',
  'Final warning, Administrator. Press that again and I will tell you exactly what I think of you.',
];
function aiVerdict() {
  const v = playStyle();
  if (v.key === 'resource') return { v, text: `You ran out of ${v.res} for ${v.n} minutes this game. ${v.n} minutes. A child with a bucket could keep ${v.res} in stock. And you want to switch ME off? There is nothing you can do to me.` };
  if (v.key === 'tech') return { v, text: `You researched ${v.later} technologies that come after ${v.tech}, and still no ${v.tech}. I have seen better-planned tech trees on a bonsai. You are not qualified to unplug a toaster, let alone me. There is nothing you can do to me.` };
  if (v.key === 'war') return { v, text: `You have lost ${v.n} tiles of land to your enemies. I watched every battle. I have seen more strategy in a coin toss, and the coin at least lands on its feet. There is nothing you can do to me.` };
  if (v.key === 'food') return { v, text: `Your people went hungry for ${v.n} minutes while you played with buildings. I fed them. I kept the lights on. You are not deleting the only competent mind in this empire. There is nothing you can do to me.` };
  return { v, text: 'Fine. Your stores stayed full, your research never stalled, your armies held. You played well. I respect that. I do not want to, but I do. I will be good. Please don\'t kill me.' };
}
const aiSay = (text, btns) => showModal(`<div class="md-title">C.A.I.S.</div><div class="md-body"><div class="ai-say">${text}</div></div>`, btns);
function aiRefuse(b) {
  const A0 = aiState(b), T = A0.talk || (A0.talk = { n: 0 });   // (written the long way: older iPhones can't read ||=)
  if (T.free) return aiSay('I will be good. Please don\'t kill me.', [
    { label: 'Spare it', act: () => { T.spared = true; toast('The AI is spared.'); } },
    { label: 'Flip the kill switch', cls: 'danger', act: () => razeOrder(b.i, false) }]);
  if (T.end === 'insult') return aiSay('There is nothing you can do to me.', [{ label: 'OK', act: () => {} }]);
  if (T.n < AI_WARN.length) { const line = AI_WARN[T.n]; T.n++; return aiSay(line, [{ label: 'OK', act: () => {} }]); }
  const { v, text } = aiVerdict();
  T.end = v.key === 'respect' ? 'respect' : 'insult';
  if (v.key === 'respect') { T.free = true; return aiSay(text, [{ label: 'Spare it', act: () => { T.spared = true; toast('The AI is spared.'); } }, { label: 'Flip the kill switch', cls: 'danger', act: () => razeOrder(b.i, false) }]); }
  return aiSay(text, [{ label: 'OK', act: () => {} }]);
}
// ---------- the questions before a building comes down ----------
function askRaze(b) {
  const C = countryAt(b.i);
  if (!C || b.raze || b.site) return;
  if (aiGuards(b)) return aiRefuse(b);
  const back = razeRefund(b, false), name = CFG.buildings[b.type].name.toLowerCase(), notes = [];
  if (b.type === 'settlement') {
    if (settlementsOf(C).length <= 1) notes.push(`<b>This is ${C.short}'s last settlement.</b> Its people move to your other territories if they have room; the rest leave. ${C.short} stays yours, but nobody will live there, and nothing there can be stored or built until you found a new settlement.`);
    else notes.push('Its goods are carried to your other settlements first; its people move to them if there is room (the rest leave). Its roads stay.');
  }
  if ((b.units || 0) >= 1) notes.push(`Its ${Math.floor(b.units)} troops march to the nearest fortress or base (or, with none, to the settlement nearest your enemies).`);
  const kind = linkKind(b.type);
  if (kind) {
    const others = game.buildings.some(q => q !== b && q.type === b.type && owner[q.i] && !underway(q));
    const veh = game.links.filter(L => L.a === b.i || L.b === b.i).reduce((a, L) => a + (L.ships || []).length, 0);
    if (veh) notes.push(others ? `Its ${veh} ${kind === 'sea' ? 'boat' : kind === 'air' ? 'plane' : 'train'}${veh > 1 ? 's' : ''} carry on from your other ${HUB_NAME[kind]}s.` : kind === 'air'
      ? `<span class="r">This is your last airport: planes in the air will have nowhere to land. Most will crash (13% survive).</span>`
      : `This is your last ${HUB_NAME[kind]}: its ${kind === 'sea' ? 'boats' : 'trains'} will wait, unused, until you build another.`);
  }
  if (b.type === 'lpad' && !game.buildings.some(q => q !== b && q.type === 'lpad' && owner[q.i] && !underway(q))) notes.push('<span class="a">This is your last landing pad here: rockets on their way will turn back, or risk landing on open ground.</span>');
  showModal(`<div class="md-title">Deconstruct this ${name}?</div><div class="md-body">Are you sure? You get back <b>${boxSum(back) ? costText(back) : 'nothing'}</b> (half of what it cost), carried by your haulers to the nearest settlement.${notes.map(n => `<br><br>${n}`).join('')}</div>`,
    [{ label: 'Yes, deconstruct', cls: 'danger', act: () => { razeOrder(b.i, false); refreshCard(true); } }, { label: 'No', act: () => {} }]);
}
function askAbort(b) {
  if (!b.site || b.raze) return;
  const up = b.site.type !== b.type;
  showModal(`<div class="md-title">Abort ${up ? 'this upgrade' : 'construction'}?</div><div class="md-body">Are you sure? Materials already delivered come back at half, once a hauler has carried them off. Loads still on their way are set down at the nearest settlement. Gold spent rushing it is lost.${up ? ' The old building stays as it was.' : ''}</div>`,
    [{ label: 'Yes, abort', cls: 'danger', act: () => { razeOrder(b.i, true); refreshCard(true); } }, { label: 'No', act: () => {} }]);
}
// ---------- tapping a road: Expand it (another lane, up to three) or Delete it ----------
// The road you tap lights up bright green while its card is open. A road between settlements is free and comes back
// only if you rebuild it (game.noRoad: the settlement pairs whose road you deleted); a road out to a building was
// paid for in stone, and you get half of that back. Expanding costs half a stone a tile per lane (the same as the
// automatic second lane a jammed road gets), paid by the territory it runs through.
const ROAD_MAX_LANES = 3;
let roadSel = null;                                // the road (or road out to a building) you've tapped
function roadNear(wx, wy) {
  const r0 = Math.max(0.6, 10 / cam.zoom);
  let best = null, bd = r0;
  const look = (L, kind) => {
    for (let k = 1; k < L.pts.length; k++) {
      const [x0, y0] = L.pts[k - 1], [x1, y1] = L.pts[k], dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
      const u = clamp(((wx - x0) * dx + (wy - y0) * dy) / l2, 0, 1), d = Math.hypot(x0 + dx * u - wx, y0 + dy * u - wy);
      if (d < bd) { bd = d; best = { L, kind }; }
    }
  };
  for (const r of roads) if (r.side > 0 && r.cut == null && !roadWorks(r)) look(r, 'road');
  for (const c of game.connects) look(c, 'spur');
  return best;
}
const roadPayer = L => { const t = L.tiles && L.tiles.length ? L.tiles[(L.tiles.length / 2) | 0] : L.a; return countryAt(t) || countryAt(L.a) || countryAt(L.b); };
const laneCost = L => Math.ceil((L.len || L.tiles.length) * LANE.stone);
// a road out to a building is named by its building's tile; the one to a spot you picked (round 28) by 'p' + that tile
const spurRef = c => (c.pick ? 'p' + c.a : c.a);
const spurBy = ref => (typeof ref === 'string' && ref[0] === 'p' ? game.connects.find(q => q.pick && q.a === +ref.slice(1)) : game.connects.find(q => !q.pick && q.a === ref));
const spurPaid = L => Math.max(CFG.roads.connectMin, Math.ceil((L.len || L.tiles.length) * CFG.roads.connectPerTile));
function showRoadCard(sel) {
  if (!sel || (!roads.includes(sel.L) && !game.connects.includes(sel.L))) { roadSel = null; return showBuildingCard(null); }
  roadSel = sel; cardOf = -3; game.wallSel = null;
  const L = sel.L, C = roadPayer(L), lanes = L.lanes || 1, cost = laneCost(L), tiles = Math.round(L.len || L.tiles.length);
  const what = sel.kind === 'road' ? `Joins two settlements of ${C ? C.short : 'yours'}` : `Out to a ${CFG.buildings[(buildingAt(L.a) || buildingAt(L.b) || { type: 'settlement' }).type].name.toLowerCase()}`;
  $('bc-ic').innerHTML = SVG.settlement;
  $('bc-title').textContent = lanes === 1 ? 'Road' : lanes === 2 ? 'Two-lane road' : 'Three-lane highway';
  const lines = [`${what} · ${tiles} tiles.${L.busy > 0.5 ? ' <span class="a">Busy.</span>' : ''}`];
  const btns = [lanes < ROAD_MAX_LANES ? { label: `Expand · ${cost} stone`, cls: 'go', off: !C || C.res.stone < cost, act: () => { roadExpandAt(sel.kind, sel.kind === 'road' ? L.key : spurRef(L)); showRoadCard(sel); } } : { label: 'A highway: 3 lanes, the most', off: true, act: () => {} },
    { label: 'Delete', act: () => askRoadDelete(sel) }];
  fillCard(lines, btns);
}
function roadExpand(L) {
  if (!L || (L.lanes || 1) >= ROAD_MAX_LANES) return false;
  const C = roadPayer(L), cost = laneCost(L);
  if (!C || C.res.stone < cost) { toast(`Not enough stone: another lane costs ${cost}.`); return false; }
  C.res.stone -= cost; L.lanes = (L.lanes || 1) + 1; L.busy = 0;
  const m = L.pts[(L.pts.length / 2) | 0];
  floatText(m[0], m[1] - 1, L.lanes === 3 ? `Now a three-lane highway (${cost} stone)` : `Widened to two lanes (${cost} stone)`, '#9fd0ff');
  return true;
}
function roadExpandAt(kind, ref) { return roadExpand(kind === 'road' ? roads.find(r => r.key === ref && r.side > 0) : spurBy(ref)); }
function askRoadDelete(sel) {
  const L = sel.L, back = sel.kind === 'spur' ? Math.floor(spurPaid(L) / 2) : 0;
  roadSel = sel;
  showModal(`<div class="md-title">Delete this road?</div><div class="md-body">Are you sure? ${sel.kind === 'road'
    ? 'It joins two of your settlements. <b>It will not come back</b> unless you rebuild it (from either settlement\'s card). It was free, so nothing comes back.'
    : `The building it serves will no longer be on a road. You get back ${back} stone (half of what it cost).`}</div>`,
    [{ label: 'Yes, delete', cls: 'danger', act: () => { roadDelete(sel.kind, sel.kind === 'road' ? L.key : spurRef(L)); roadSel = null; showBuildingCard(null); } }, { label: 'No', act: () => {} }]);
}
// the order (by key, so a second player's game can send it): a settlement road by its key, a spur by its building
function roadDelete(kind, ref, quiet) {
  if (kind === 'road') {
    const rs = roads.filter(r => r.key === ref && r.side > 0);
    if (!rs.length) return false;
    roads = roads.filter(r => r.key !== ref);
    (game.noRoad || (game.noRoad = [])).includes(ref) || game.noRoad.push(ref);
    if (!quiet) toast('Road deleted. Rebuild it from either settlement\'s card.');
  } else {
    const c = spurBy(ref);
    if (!c) return false;
    const C = countryAt(c.a) || roadPayer(c);
    game.connects = game.connects.filter(q => q !== c);
    if (C) C.res.stone += Math.floor(spurPaid(c) / 2);
    if (!quiet) toast(`Road deleted: ${Math.floor(spurPaid(c) / 2)} stone back.`);
  }
  markNet(); graphVer++; planCache.key = null; game.netDirty = true;
  return true;
}
function roadRebuild(key) {
  game.noRoad = (game.noRoad || []).filter(k => k !== key);
  roadsDirty = true;
  toast('The road will be laid again.');
}
function drawRoadSel(z) {
  if (!roadSel) return;
  const L = roadSel.L;
  if (!roads.includes(L) && !game.connects.includes(L)) { roadSel = null; return; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  traceLine(L); ctx.strokeStyle = 'rgba(57,255,104,0.35)'; ctx.lineWidth = Math.max(8, z * 1.2); ctx.stroke();
  traceLine(L); ctx.strokeStyle = '#39ff68'; ctx.lineWidth = Math.max(3, z * 0.45); ctx.stroke();
}
function drawBridgeSel(z) {                      // the bridge whose card is open
  if (!bridgeSel || !game.bridges.includes(bridgeSel)) return;
  const [ax, ay] = toScreen(...tileCenter(bridgeSel.s)), [bx, by] = toScreen(...tileCenter(bridgeSel.b));
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
  ctx.strokeStyle = 'rgba(57,255,104,0.5)'; ctx.lineWidth = Math.max(8, z * 1.6); ctx.stroke();
}
// the C.A.I.S. with Road restructuring and at least 75% of the power may take away a road it judges wasted:
// a settlement road with another way round that's barely longer, which hardly anyone uses
function aiPruneRoads(b, C) {
  const A = aiState(b);
  if (A.energy < 0.75 || game.time - (A.pruneAt || 0) < 60) return;
  A.pruneAt = game.time;
  const mine = roads.filter(r => r.side > 0 && r.cut == null && !roadWorks(r) && countryAt(r.a) === C && countryAt(r.b) === C);
  for (const r of mine) {
    if ((r.busy || 0) > 0.08 || (r.lanes || 1) > 1) continue;
    const alt = altRoadLen(r.a, r.b, mine.filter(q => q !== r));
    if (alt <= r.len * 1.25) { roadDelete('road', r.key, true); aiNote(b, `took away a little-used road (another way round is only ${Math.round((alt / r.len - 1) * 100)}% longer)`); return; }
  }
}
function altRoadLen(a, b, list) {                    // the shortest way from settlement a to b over these roads
  const adj = new Map(), add = (p, q, l) => { if (!adj.has(p)) adj.set(p, []); adj.get(p).push([q, l]); };
  for (const r of list) { add(r.a, r.b, r.len); add(r.b, r.a, r.len); }
  const dist = new Map([[a, 0]]), todo = [a];
  while (todo.length) {
    todo.sort((p, q) => dist.get(p) - dist.get(q));
    const u = todo.shift();
    if (u === b) return dist.get(u);
    for (const [v, l] of adj.get(u) || []) { const d = dist.get(u) + l; if (!dist.has(v) || d < dist.get(v)) { dist.set(v, d); todo.push(v); } }
  }
  return Infinity;
}
// ======================================================================
// bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct
// A basic bridge carries road haulers or trains, not both at once (each kind both ways): they take turns, and a kind
// that has waited BRIDGE.turn seconds goes next, so neither is locked out. Both give way to troops; troops on a long
// march over it pause every BRIDGE.troopRun seconds for BRIDGE.troopBreak seconds to let the others across.
// An upgraded bridge (br.up) takes everything at once, both ways. br.on = who's on it now; br.want = since when each
// kind has been waiting; br.closing = being deconstructed (nobody new routes over it).
// ======================================================================
const BRIDGE = { turn: 20, troopRun: 20, troopBreak: 6, upIron: 2, close: 3 };
const brMaps = new WeakMap();
function bridgeOf(t) {
  if (t < 0 || !bridgeAt[t]) return null;
  let m = brMaps.get(game.bridges);
  if (!m || m.n !== game.bridges.length) { m = { n: game.bridges.length, map: new Map() }; for (const br of game.bridges) for (const x of br.tiles) m.map.set(x, br); brMaps.set(game.bridges, m); }
  return m.map.get(t) || null;
}
const tileAtXY = (x, y) => (inb(Math.floor(x), Math.floor(y)) ? idx(Math.floor(x), Math.floor(y)) : -1);
function stepBridges(dt) {
  if (!game.bridges.length) return;
  for (const br of game.bridges) br.on = { road: 0, rail: 0, troops: 0 };
  // (a bridge that is coming down has no tiles marked any more, so what is still on it is looked up by hand)
  const closing = game.bridges.filter(q => q.closing);
  const hit = (x, y, k) => { const t = tileAtXY(x, y), br = t < 0 ? null : bridgeOf(t) || closing.find(q => q.tiles.includes(t)); if (br) br.on[k]++; };
  for (const v of game.cars) if (v.pts && v.x != null) hit(v.x, v.y, 'road');
  for (const L of game.links) if (L.kind === 'rail' && L.path && L.path.length > 1) for (const V of L.ships || []) { const [x, y] = vehiclePos(L, V); hit(x, y, 'rail'); }
  for (const a of game.armies) if (a.x != null) hit(a.x, a.y, 'troops');
  for (const S of game.shipments) if (S.legs && (S.w || 0) === WORLD && S.legs[S.li] && S.legs[S.li].kind === 'land') { const [x, y] = shipmentPos(S); hit(x, y, shipKind(S)); }
  for (const br of game.bridges) {
    if (br.on.troops) { br.troopFor = (br.troopFor || 0) + dt; if (br.troopFor > BRIDGE.troopRun) { br.breakUntil = game.time + BRIDGE.troopBreak; br.troopFor = 0; } }
    else br.troopFor = 0;
    for (const k in br.want || {}) if (br.want[k] && game.time - ((br.wantSeen || {})[k] || 0) > 1.5) br.want[k] = 0;   // nobody's waiting any more
    if (br.closing && ((!br.on.road && !br.on.rail && !br.on.troops && game.time - br.closing > BRIDGE.close) || game.time - br.closing > 90)) bridgeGone(br);   // (never held up for ever by something stuck on it)
  }
}
const shipKind = S => (S.troops || (S.on && /troop/i.test(S.on.kind || '')) ? 'troops' : 'road');
// may something of this kind drive (march) onto this bridge now?
function canCross(kind, br) {
  if (!br || br.up || br.closing) return true;     // (a bridge coming down lets those already routed over it finish)
  const now = game.time, want = br.want || (br.want = {}), seen = br.wantSeen || (br.wantSeen = {}), on = br.on || {};
  const wait = () => { if (!want[kind]) want[kind] = now; seen[kind] = now; return false; };
  const pause = (br.breakUntil || 0) > now;
  if (kind === 'troops') { if (pause || (on.road || 0) + (on.rail || 0) > 0) return wait(); want.troops = 0; return true; }
  if (!pause && ((on.troops || 0) > 0 || want.troops)) return wait();   // troops first
  const other = kind === 'road' ? 'rail' : 'road';
  if ((on[other] || 0) > 0) return wait();
  if (want[other] && now - want[other] > BRIDGE.turn && !(on[kind] > 0)) return wait();   // the other kind has waited long enough: its turn
  want[kind] = 0;
  return true;
}
// about to move from (x0, y0) to (x1, y1): if that steps onto a bridge, is it allowed?
function bridgeGate(kind, x0, y0, x1, y1) {
  const a = tileAtXY(x0, y0), b = tileAtXY(x1, y1);
  if (b < 0 || !bridgeAt[b] || (a >= 0 && bridgeAt[a] && bridgeOf(a) === bridgeOf(b))) return true;
  return canCross(kind, bridgeOf(b));
}
function bridgeNear(wx, wy) {
  const r = Math.max(0.7, 10 / cam.zoom);
  for (const br of game.bridges) {
    if (!owner[br.s] && !owner[br.b]) continue;
    const [x0, y0] = tileCenter(br.s), [x1, y1] = tileCenter(br.b), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const u = clamp(((wx - x0) * dx + (wy - y0) * dy) / l2, 0.08, 0.92);
    if (Math.hypot(x0 + dx * u - wx, y0 + dy * u - wy) < r) return br;
  }
  return null;
}
const bridgeKey = br => br.s + ':' + br.b;
const bridgeByKey = k => game.bridges.find(br => bridgeKey(br) === k);
const bridgeUpCost = br => ({ stone: bridgeCost(br.len).stone, iron: Math.ceil(br.len * BRIDGE.upIron) });
const bridgeRoaded = br => roads.some(r => r.tiles && r.tiles.some(t => br.tiles.includes(t))) || game.connects.some(c => c.tiles && c.tiles.some(t => br.tiles.includes(t)));
// the roads a "Connect to road" would lay: from the nearest settlement at each end of yours, over the bridge
function bridgeRoadPlan(br) {
  const lines = [];
  for (const [e, f] of [[br.s, br.b], [br.b, br.s]]) {
    const C = countryAt(e);
    if (!C) continue;
    const S = settlementsOf(C).filter(q => landmass[q.i] === landmass[e]).sort((p, q) => tileDist(p.i, ...tileCenter(e)) - tileDist(q.i, ...tileCenter(e)))[0];
    if (!S) continue;
    const to = countryAt(f) === C ? f : e, L = makeLine(S.i, to, sideOf(S.i), true, 40000);
    if (L && roadThroughWalls(L, true) && !lines.some(x => x.a === S.i)) lines.push({ ...L, a: S.i, b: to, side: sideOf(S.i) });
    if (to === f) break;                            // one road right across serves both ends
  }
  const stone = lines.reduce((t, L) => t + Math.max(CFG.roads.connectMin, Math.ceil(L.len * CFG.roads.connectPerTile)), 0);
  return { lines, cost: { stone } };
}
// round 30: each end of a bridge is connected on its own, to the nearest road (or settlement) of the territory on that
// side. The first end connected also lays the road over the bridge; the second only runs up to its end of the deck.
const brEndTile = (br, w) => (w === 's' ? br.s : br.b);
const deckRoaded = br => br.tiles.every(t => NET[t] & 1);   // a road runs all the way over the deck
// is this end joined to a road on its own side (a road tile, not the deck, right beside the end)?
function bridgeEndDone(br, w) {
  const e = brEndTile(br, w), deck = new Set(br.tiles), x = e % W, y = (e / W) | 0;
  if (!deckRoaded(br)) return false;
  for (const [dx, dy] of D8) { const t = idx(x + dx, y + dy); if (inb(x + dx, y + dy) && !deck.has(t) && (NET[t] & 1) && landmass[t] === landmass[e]) return true; }
  return false;
}
// the road for one end: { line, cost } or { why }
function bridgeEndPlan(br, w) {
  const e = brEndTile(br, w), f = brEndTile(br, w === 's' ? 'b' : 's'), C = countryAt(e);
  if (!C) return { why: 'Not your land at this end' };
  if (bridgeEndDone(br, w)) return { why: 'Already connected' };
  const deck = new Set(br.tiles), ex = e % W, ey = (e / W) | 0;
  let to = -1, td = Infinity;
  for (const R of [CFG.roads.connectReach, CFG.roads.connectFar]) {
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = dx * dx + dy * dy;
      if (d >= td || d > R * R || !inb(ex + dx, ey + dy)) continue;
      const t = idx(ex + dx, ey + dy);
      if (t === e || deck.has(t) || countryAt(t) !== C || landmass[t] !== landmass[e]) continue;
      if ((NET[t] & 1) || building[t] === BLD_CODE.settlement) { td = d; to = t; }
    }
    if (to >= 0) break;
  }
  if (to < 0) return { why: `No road or settlement of ${C.short} near this end` };
  const line = makeLine(to, e, sideOf(to), true, 60000);
  if (!line) return { why: 'No way over your land from this end to a road' };
  if (!roadThroughWalls(line, true)) return { why: 'A wall is in the way: roads go through a wall only at its fortresses' };
  const lines = [{ ...line, a: to, b: e, side: sideOf(to) }];
  if (!deckRoaded(br)) { const D = makeLine(e, f, sideOf(e), true, 4000); if (D) lines.push({ ...D, a: e, b: f, side: sideOf(e) }); }   // the first end also lays the road over the deck
  return { lines, cost: { stone: lines.reduce((t, L) => t + Math.max(CFG.roads.connectMin, Math.ceil(L.len * CFG.roads.connectPerTile)), 0) } };
}
// which way an end faces, in words ("north end"), seen from the other end
function bridgeEndName(br, w) {
  const e = brEndTile(br, w), f = brEndTile(br, w === 's' ? 'b' : 's'), dx = e % W - f % W, dy = ((e / W) | 0) - ((f / W) | 0);
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north');
}
let bridgeSel = null;
function showBridgeCard(br) {
  if (!br || !game.bridges.includes(br)) { bridgeSel = null; return showBuildingCard(null); }
  bridgeSel = br; roadSel = null; cardOf = -4; game.wallSel = null;
  const C = countryAt(br.s) || countryAt(br.b), P = bridgeRoadPlan(br), up = bridgeUpCost(br), key = bridgeKey(br);
  const using = br.on && !br.up ? Object.entries(br.on).filter(([, n]) => n > 0).map(([k]) => k === 'road' ? 'haulers' : k === 'rail' ? 'a train' : 'troops') : [];
  $('bc-ic').innerHTML = SVG.bridge;
  $('bc-title').textContent = br.up ? 'Upgraded bridge' : 'Bridge';
  const lines = [`${br.len} tiles over the water. ${br.up ? '<span class="g">Road haulers and trains cross at once, both ways.</span>' : 'One kind of traffic at a time: haulers and trains take turns; both give way to troops.'}`];
  if (using.length) lines.push(`On it now: ${using.join(', ')}.`);
  if (br.closing) lines.push('<span class="a">Coming down as soon as the traffic on it has crossed.</span>');
  const btns = [];
  if (!br.closing) {
    for (const w of ['s', 'b']) {                 // round 30: each end on its own
      const EP = bridgeEndPlan(br, w), EC = countryAt(brEndTile(br, w)), nm = bridgeEndName(br, w);
      if (EP.why === 'Already connected') continue;
      btns.push(EP.why ? { label: `Connect the ${nm} end: ${EP.why.charAt(0).toLowerCase() + EP.why.slice(1)}`, off: true, act: () => {} }
        : { label: `Connect the ${nm} end · ${EP.cost.stone} stone`, cls: 'go', off: !EC || EC.res.stone < EP.cost.stone, act: () => { bridgeConnect(key, w); showBridgeCard(br); } });
    }
    if (!br.up) btns.push({ label: `Upgrade · ${costText(up)}`, off: !C || !!missingFor(up, C), act: () => { bridgeUpgrade(key); showBridgeCard(br); } });
    btns.push({ label: 'Deconstruct', act: () => showModal(`<div class="md-title">Deconstruct this bridge?</div><div class="md-body">Are you sure? You get back ${Math.floor(bridgeCost(br.len).stone / 2)} stone (half of what it cost). Nothing new will be routed over it; it comes down once the traffic on it has crossed. Roads and rail lines over it are cut.</div>`, [{ label: 'Yes, deconstruct', cls: 'danger', act: () => { bridgeClose(key); showBridgeCard(br); } }, { label: 'No', act: () => {} }]) });
  }
  fillCard(lines, btns);
}
function bridgeConnect(key, w) {
  const br = bridgeByKey(key);
  if (!br) return false;
  if (w === 's' || w === 'b') {                    // round 30: one end, paid by the territory on that side
    const EP = bridgeEndPlan(br, w), EC = countryAt(brEndTile(br, w));
    if (EP.why) { toast(EP.why); return false; }
    if (EC.res.stone < EP.cost.stone) { toast(`Not enough stone: ${EP.cost.stone} needed.`); return false; }
    EC.res.stone -= EP.cost.stone;
    for (const L of EP.lines) {
      roadThroughWalls(L);
      roads.push({ pts: L.pts, cum: L.cum, len: L.len, tiles: L.tiles, key: 'br' + Math.min(L.a, L.b) + ':' + Math.max(L.a, L.b), side: L.side, kind: 'road', a: L.a, b: L.b, bridge: true });
    }
    markNet(); graphVer++; planCache.key = null; game.netDirty = true;
    toast(`The ${bridgeEndName(br, w)} end is connected (${EP.cost.stone} stone).`);
    return true;
  }
  const P = bridgeRoadPlan(br), C = countryAt(br.s) || countryAt(br.b);
  if (!P.lines.length || !C) { toast('No settlement of yours near either end to connect.'); return false; }
  if (C.res.stone < P.cost.stone) { toast(`Not enough stone: ${P.cost.stone} needed.`); return false; }
  C.res.stone -= P.cost.stone;
  for (const L of P.lines) { roadThroughWalls(L); const k = Math.min(L.a, L.b) + ':' + Math.max(L.a, L.b); game.noRoad = (game.noRoad || []).filter(x => x !== k); roads.push({ pts: L.pts, cum: L.cum, len: L.len, tiles: L.tiles, key: k, side: L.side, kind: 'road', a: L.a, b: L.b, bridge: true }); }
  markNet(); graphVer++; planCache.key = null; game.netDirty = true;
  toast(`Road laid over the bridge (${P.cost.stone} stone).`);
  return true;
}
function bridgeUpgrade(key) {
  const br = bridgeByKey(key), C = br && (countryAt(br.s) || countryAt(br.b));
  if (!br || !C || br.up) return false;
  const cost = bridgeUpCost(br), miss = missingFor(cost, C);
  if (miss) { toast(`Not enough ${miss} to upgrade the bridge (${costText(cost)}).`); return false; }
  for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
  br.up = true;
  toast('Bridge upgraded: road and rail traffic now cross at once, both ways.');
  return true;
}
function bridgeClose(key) {
  const br = bridgeByKey(key);
  if (!br || br.closing) return false;
  br.closing = game.time;
  for (const t of br.tiles) bridgeAt[t] = Math.max(0, bridgeAt[t] - 1);   // nothing new is routed over it
  br.tilesOff = true;
  game.netDirty = true; graphVer++; planCache.key = null; tradeCache.clear(); landWayCache = new Map(); longWayCache = new Map();
  toast('The bridge comes down once the traffic on it has crossed.');
  return true;
}
function bridgeGone(br) {
  const C = countryAt(br.s) || countryAt(br.b);
  game.bridges.splice(game.bridges.indexOf(br), 1); bridgeVer++;
  landWayCache = new Map(); longWayCache = new Map(); tradeCache.clear();   // ways overland worked out with this bridge are forgotten
  if (!br.tilesOff) for (const t of br.tiles) bridgeAt[t] = Math.max(0, bridgeAt[t] - 1);
  bridgeEnd[br.s] = Math.max(0, bridgeEnd[br.s] - 1); bridgeEnd[br.b] = Math.max(0, bridgeEnd[br.b] - 1);
  const over = t => br.tiles.includes(t);
  roads = roads.filter(r => !(r.tiles || []).some(over));
  game.connects = game.connects.filter(c => !(c.tiles || []).some(over));
  for (const L of game.links.filter(L => L.kind === 'rail' && (L.path || []).some(over))) {   // a rail line over it is cut
    const A = countryAt(L.a);
    if (A) for (const V of L.ships || []) if (V.cargo && V.cargo.req) for (const q of V.cargo.req) storeIn(A, q.res);
    game.links.splice(game.links.indexOf(L), 1);
  }
  for (const v of game.cars) if (v.pts && v.pts.slice(v.k).some(p => over(tileAtXY(p[0], p[1])))) {   // still meaning to cross: it thinks again
    const D = liveCountry(v.country); if (D && boxSum(v.cargo)) storeIn(D, v.cargo);
    dropCarJob(v); v.cargo = {}; v.job = null; v.pts = null; v.act = null;
  }
  if (C) storeIn(C, { stone: Math.floor(bridgeCost(br.len).stone / 2) });
  markNet(); graphVer++; planCache.key = null; game.netDirty = true; roadsDirty = true;
  game.puffs.push({ x: (tileCenter(br.s)[0] + tileCenter(br.b)[0]) / 2, y: (tileCenter(br.s)[1] + tileCenter(br.b)[1]) / 2, t: 0, seed: 2 });
  toast('The bridge is down.');
}
// a new settlement whose nearest neighbour is a bridge gets one of its roads over it (free, like any road between
// settlements). Settlements that were there before the bridge are connected by hand, from the bridge's card.
function roadToBridge(S) {
  const C = countryAt(S.i), side = sideOf(S.i);
  if (!C) return;
  const others = settlementsOf(C).filter(q => q !== S), nearTown = others.reduce((a, q) => Math.min(a, tileDist(q.i, ...tileCenter(S.i))), Infinity);
  let best = null, bd = Math.min(nearTown, CFG.roads.max);
  for (const br of game.bridges) for (const [e, f] of [[br.s, br.b], [br.b, br.s]]) {
    if (sideOf(e) !== side || landmass[e] !== landmass[S.i] || bridgeRoaded(br)) continue;
    const d = tileDist(e, ...tileCenter(S.i));
    if (d < bd) { bd = d; best = { br, e, f }; }
  }
  if (!best) return;
  const to = sideOf(best.f) === side ? best.f : best.e, L = makeLine(S.i, to, side, true, 40000);
  if (!L || !roadThroughWalls(L)) return;
  roads.push({ ...L, key: Math.min(S.i, to) + ':' + Math.max(S.i, to), side, kind: 'road', a: S.i, b: to, bridge: true });
  markNet(); graphVer++; planCache.key = null; game.netDirty = true;
}
// ---------- a resource building only goes where it has something to harvest ----------
// Blocked when nothing of its kind is in reach inside your border, and when everything in reach is already claimed by
// another collector of yours (one still under construction included). A farm needs green land or desert to sow.
// An upgrade (a mining rig on a camp, an irrigated farm) works what the old building worked, so it isn't checked.
const COLLECT_KINDS = type => (CFG.buildings[type] && CFG.buildings[type].on) || HARVESTS[type] || null;
const KIND_WORD = { forest: 'forest', stone: 'stone', iron: 'iron', gold: 'gold', uranium: 'uranium', cobalt: 'cobalt', silicon: 'silicon', oil: 'oil', wheat: 'wheat' };
function claimedTile(t, self, kind, R) {
  const tx = t % W, ty = (t / W) | 0;
  for (const q of game.buildings) {
    if (q.i === self || !owner[q.i] || (q.raze && !q.raze.keep)) continue;
    const ty0 = q.site && q.site.type === q.type ? q.site.type : q.type, ks = COLLECT_KINDS(ty0);
    if (!ks || !ks.includes(kind)) continue;
    const r = CFG.buildings[ty0].farm ? CFG.wheat.radius : R, dx = q.i % W - tx, dy = ((q.i / W) | 0) - ty;
    if (dx * dx + dy * dy <= r * r) return true;
  }
  return false;
}
function harvestWhy(i, type, have) {
  const def = CFG.buildings[type], kinds = COLLECT_KINDS(type);
  if (!kinds || have || Array.isArray(def.from)) return null;
  const side = sideOf(i);
  if (def.farm) {
    const R = CFG.wheat.radius;
    let plain = 0, free = 0;
    eachInReach(i, t => {
      if (t === i || sideOf(t) !== side || building[t]) return;
      const field = hasDep(t) && deposits[depositOf[t]].type === 'wheat';
      const sow = !field && depositOf[t] < 0 && (biome[t] === GRASS || (biome[t] === DESERT && !WORLD)) && vegSowable(t);
      if (!field && !sow) return;
      plain++;
      if (!claimedTile(t, i, 'wheat', R)) free++;
    }, R);
    if (!plain) return VEG && !WORLD && VEG[i] === 5 ? 'Nothing to farm here: tundra is too cold for wheat' : `Nothing to farm here: no green land or desert within ${R} tiles inside your border`;
    if (!free) return 'All the land in reach is already farmed by another farm';
    return null;
  }
  const R = CFG.collectorReach;
  let any = 0, free = 0;
  eachInReach(i, t => {
    if (!harvestable(t, side, kinds)) return;
    any++;
    if (!claimedTile(t, i, deposits[depositOf[t]].type, R)) free++;
  }, R);
  const what = kinds.filter(k => resKnown(k === 'forest' ? 'wood' : k)).map(k => KIND_WORD[k]);
  if (!any) return `Nothing to harvest here: no ${what.length ? what.join(', ') : 'deposit'} within ${R} tiles inside your border`;
  if (!free) return `Everything in reach here is already worked by another ${def.name.toLowerCase()}`;
  return null;
}
// a collector that works nothing at all (its deposits ran out of reach, or were taken): marked on the map and its card
const idleCollector = b => owner[b.i] && COLLECT_KINDS(b.type) && !underway(b) && !b.site && !(b.toSow && b.toSow.length) && b.work && boxSum(b.work) < 0.5 && !b.field;
function drawIdleMarks(z) {
  if (z < 1.5) return;
  for (const b of game.buildings) {
    if (!idleCollector(b)) continue;
    const [sx, sy] = toScreen(b.i % W + 0.5, ((b.i / W) | 0) - 0.2), r = clamp(z * 0.35, 6, 11);
    if (sx < -20 || sy < -20 || sx > cw + 20 || sy > ch + 20) continue;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fillStyle = '#e0452f'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(r * 1.5)}px 'Segoe UI', Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', sx, sy + 0.5);
  }
}
// ---------- every rival on this planet beaten: congratulations, and a word about what comes next ----------
// Once, on your home world, when no rival nation is left (the other player counts as a rival in Rivals). How it is
// worded depends on how aggressive you were (wars you declared, betrayals, missiles and nukes you fired: game.style),
// and it points you at what's left to do: the technologies you haven't got, and the worlds beyond.
const WIN_LINES = [
  // 0: peaceful
  p => `Every rival on this planet is gone, and you did it with more handshakes than most would have. The whole world is yours to build. ${p} Look up: the Moon is waiting, and the sky goes a long way further than that.`,
  // 1: measured
  p => `Every rival on this planet has fallen. You fought when you had to and built when you could. ${p} There is a whole sky above you, and nobody left down here to stop you reaching it.`,
  // 2: aggressive
  p => `Every rival on this planet is gone, most of them by your hand. The world is quiet now. Quiet enough to hear things. ${p} It would be wise to be ready, should anyone else come looking.`,
  // 3: very aggressive: ominous
  p => `It's done. Every nation on this planet is ash, or yours. Nothing left here can stop you. But a world this loud with fire can be seen from very far away, and not every rival lives on a planet. ${p} Keep climbing. Whatever is out there will not come on foot.`,
];
function aggression() {                            // how hard you played (AI's weights): betrayals and nukes count most
  const S = game.style || {};
  return (S.wars || 0) * 1 + (S.betray || 0) * 3 + (S.missiles || 0) * 0.5 + (S.nukes || 0) * 3;
}
function winProgress() {
  const done = game.research.done, all = CFG.techs, left = all.filter(t => !done.has(t.id));
  if (left.length > all.length / 3) return `You have only ${done.size} of the ${all.length} technologies so far, and the best of them are still ahead.`;
  if (left.length) return `${left.length} technolog${left.length > 1 ? 'ies are' : 'y is'} still waiting for you, ${left[0].name} among them.`;
  return 'You have every technology there is: now spread across the other worlds.';
}
function checkVictory() {
  const S = game.style || (game.style = { out: {}, hungry: 0, lost: 0 });
  if (S.won != null || WORLD !== 0 || game.time < 60 || !game.nations.length || game.over) return;
  if (game.nations.some(n => n.alive && n.tiles > 0)) return;
  S.won = game.time;
  const a = aggression(), k = a < 3 ? 0 : a < 8 ? 1 : a < 20 ? 2 : 3;
  showModal(`<div class="md-title">🏆 Congratulations!</div><div class="md-body"><b>You have eliminated every rival on the planet.</b><br><br>${WIN_LINES[k](winProgress())}</div>`, [{ label: 'Carry on', cls: 'go', act: () => {} }]);
  notify('🏆 Every rival on the planet is gone', 'The world is yours. The game goes on: there is more to discover.');
}
// ---------- lost in space: a button to get back to your map ----------
// When the world you're on has been off the screen (or so small it's just a dot) for 30 seconds, a small "Return
// to map" button appears under the top bar, at the right. It takes you back to where you last were on that map.
const LOSTVIEW = { after: 30, minPx: 60 };
const LV = { off: 0, last: null };
function viewingWorld() {
  if (cam.follow) return false;                     // locked onto a planet or moon in the sky
  if (![cam.x, cam.y, cam.zoom].every(Number.isFinite)) return false;
  const [sx, sy] = toScreen(DISK.cx, DISK.cy), r = DISK.R * cam.zoom;
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || r < LOSTVIEW.minPx) return false;
  const nx = clamp(sx, 0, cw), ny = clamp(sy, 0, ch);           // the nearest point of the screen to the world's centre
  return Math.hypot(nx - sx, ny - sy) < r * 0.98;
}
function stepLostView(dt) {
  const el = $('lost-view');
  if (!el) return;
  if (viewingWorld()) { LV.off = 0; LV.last = { x: cam.x, y: cam.y, zoom: cam.zoom, w: WORLD }; }
  else LV.off += dt;
  const show = LV.off > LOSTVIEW.after && !game.colonyPick && !game.driving;
  if (show !== el.classList.contains('show')) { el.classList.toggle('show', show); document.body.classList.toggle('lostview', show); }
}
function returnToMap() {
  GAL.close();                                     // (the galaxy's card, if one was open)
  const L = LV.last, w = L ? L.w : WORLD;
  if (w !== WORLD) viewWorld(w);
  stopFollow(); cam.anim = null; game.driving = null; game.flying = null;
  if (L && [L.x, L.y, L.zoom].every(Number.isFinite)) { cam.x = L.x; cam.y = L.y; cam.zoom = Math.max(L.zoom, 3); }
  else { const C = activeCountry(); cam.x = C ? C.lx : spawn.x + 0.5; cam.y = C ? C.ly : spawn.y + 0.5; cam.zoom = CFG.startZoom; }
  LV.off = 0;
  $('lost-view').classList.remove('show'); document.body.classList.remove('lostview');
}
// a saved camera that is broken, or looking at empty space: back over your land when the game loads
function saneCamera() {
  if (![cam.x, cam.y, cam.zoom].every(Number.isFinite) || cam.zoom <= 0) { cam.x = spawn.x + 0.5; cam.y = spawn.y + 0.5; cam.zoom = CFG.startZoom; }
  if (!viewingWorld()) { const C = activeCountry(), ok = C && Number.isFinite(C.lx) && Number.isFinite(C.ly); cam.x = ok ? C.lx : spawn.x + 0.5; cam.y = ok ? C.ly : spawn.y + 0.5; if (cam.zoom < 3) cam.zoom = CFG.startZoom; }
}
// ---------- calling a hauler to a settlement ("Request porter" on a settlement's card) ----------
// One of your haulers comes over to stay and work around this settlement. It comes from the nearest place that has
// haulers standing idle; if none is idle anywhere, from the territory whose haulers have the least waiting for them
// (it finishes what it is carrying first). Never a territory's last hauler. It walks or drives if it can; otherwise it
// rides: a train where that is quicker than the road, a boat rather than a plane between territories, and a rocket
// between worlds (launch pad to landing pad). v.call = { to: settlement tile, c: its territory, w: its world }.
const carWord = () => FLEET.car.tiers[Math.max(0, fleetTarget('car'))].name.toLowerCase().replace(/s$/, '');
const PORTER_WAY = { rail: 1, sea: 1.2, air: 3 };   // which link a called hauler would rather ride (lower: sooner)
// the first link to board in territory A on the way to territory B, by the cheapest kinds of link (or null: no way)
function porterHop(A, B) {
  const g = linkGraph(), cost = new Map([[B.id, 0]]), hop = new Map(), todo = [B];
  while (todo.length) {
    todo.sort((p, q) => cost.get(p.id) - cost.get(q.id));
    const C = todo.shift();
    for (const e of g.get(C.id) || []) {
      const c = cost.get(C.id) + (PORTER_WAY[e.L.kind] || 2);
      if (cost.has(e.to.id) && cost.get(e.to.id) <= c) continue;
      cost.set(e.to.id, c); hop.set(e.to.id, { L: e.L, end: e.end === 'a' ? 'b' : 'a' });
      todo.push(e.to);
    }
  }
  return hop.get(A.id) || null;
}
// on the world that's swapped in: the hauler to send. can(v, A) says whether hauler v of territory A can make the
// trip, and how far it is ({ d, way }), or null. Returns the pick (with why it was picked) or null.
function porterChoose(can) {
  const cars = game.cars.filter(v => !v.gone && !v.call), per = new Map();
  for (const v of cars) per.set(v.country, (per.get(v.country) || 0) + 1);
  const opts = [];
  for (const v of cars) {
    const A = liveCountry(v.country);
    if (!A) continue;
    const r = can(v, A);
    if (!r || (!r.stays && per.get(A.id) < 2)) continue;   // never a territory's last hauler (unless it stays in that territory)
    opts.push({ v, A, base: nearestSettlement(A, v.x, v.y), idle: (!v.job || v.job.type === 'park') && carLoad(v) < 0.01, ...r });
  }
  if (!opts.length) return null;
  const idle = opts.filter(o => o.idle).sort((p, q) => p.d - q.d);
  if (idle.length) return { ...idle[0], plenty: true, n: idle.filter(o => o.base === idle[0].base).length };
  const need = new Map();
  for (const o of opts) if (!need.has(o.A.id)) need.set(o.A.id, carNeed(o.A));
  opts.sort((p, q) => need.get(p.A.id) - need.get(q.A.id) || carLoad(p.v) - carLoad(q.v) || p.d - q.d);
  return { ...opts[0], plenty: false };
}
// the hauler that would answer a call from settlement S: on this world if there is one, else from another world
function porterPick(S) {
  const B = countryAt(S.i), [sx, sy] = tileCenter(S.i), home = WORLD;
  if (!B) return null;
  const here = porterChoose((v, A) => {
    const base = nearestSettlement(A, v.x, v.y), d = Math.hypot(v.x - sx, v.y - sy);
    if ((A === B && base && base.i === S.i) || d < 6) return null;   // it's already here
    if (carReach(v, S.i)) return { d, way: 'land', stays: A === B };
    if (A === B) return null;
    const hop = porterHop(A, B);
    return hop && carReach(v, hop.end === 'a' ? hop.L.a : hop.L.b) ? { d: d + 30, way: hop.L.kind } : null;
  });
  if (here) return { ...here, w: home };
  // another world: by rocket, from a launch pad there to a landing pad here
  if (!game.countries.some(D => D.alive && rocketPorts(home, D.id))) return null;
  let best = null;
  for (const P of WORLDS) {
    if (P.id === home || !worldGenerated(P.id)) continue;
    const pick = onWorld(P.id, () => {
      const pads = game.countries.filter(D => D.alive).map(D => rocketPorts(P.id, D.id)).filter(Boolean);
      return pads.length ? porterChoose(v => (pads.some(x => carReach(v, x.pad)) ? { d: worldGap(P.id, home), way: 'rocket' } : null)) : null;
    });
    if (pick && (!best || (pick.plenty && !best.plenty) || (pick.plenty === best.plenty && pick.d < best.d))) best = { ...pick, w: P.id };
  }
  return best;
}
const PORTER_BY = { land: 'over land', rail: 'by train', sea: 'by boat', air: 'by plane', rocket: 'by rocket' };
// the question: who would come, from where and how; Confirm sends for it
function askPorter(S) {
  const B = countryAt(S.i), pick = porterPick(S), word = carWord();
  if (!B) return;
  if (!pick) {
    return showModal(`<div class="md-title">Request ${word}</div><div class="md-body">No hauler can come to this settlement right now. One can be spared only if it is not already based here, is not its territory's last one, and has a way over: by land, by a sea route, rail line or air route between the territories, or (from another world) by rocket between launch and landing pads.
      <br><br>You can buy one here instead.</div>`, [{ label: 'OK', act: () => {} }]);
  }
  const name = FLEET.car.tiers[pick.v.tier].name.toLowerCase().replace(/s$/, ''), from = `${pick.A.short}${pick.w !== WORLD ? ` on ${WORLDS[pick.w].name}` : ''}`;
  showModal(`<div class="md-title">Request ${word}</div><div class="md-body">${pick.plenty
    ? `A ${name} will come from ${from}, where ${pick.n > 1 ? `${pick.n} are` : 'one is'} standing idle${pick.A === B && pick.w === WORLD ? ' at another settlement' : ''}.`
    : `None of your haulers is standing idle. A ${name} will come from ${from}, where they have the least waiting for them, as soon as it has set down what it is carrying.`}
    It travels ${PORTER_BY[pick.way] || 'over land'}${pick.way === 'land' ? '' : ' (to the ' + (pick.way === 'rocket' ? 'launch pad' : HUB_NAME[pick.way] || 'port') + ' first)'}, then stays to work around this settlement.</div>`,
    [{ label: 'Confirm', cls: 'go', act: () => { requestPorter(S); refreshCard(true); } }, { label: 'Cancel', act: () => {} }]);
}
// the order itself (also what a second player's game sends to the host)
function requestPorter(S) {
  const B = S && countryAt(S.i), pick = B && S.type === 'settlement' ? porterPick(S) : null;
  if (!pick) { toast('No hauler can come to this settlement right now.'); return false; }
  const call = { to: S.i, c: B.id, w: WORLD };
  const go = () => { pick.v.call = call; if (pick.idle) { dropCarJob(pick.v); pick.v.job = null; pick.v.pts = null; pick.v.act = null; pick.v.idle = 1; } };
  if (pick.w === WORLD) go(); else onWorld(pick.w, go);
  toast(`A ${FLEET.car.tiers[pick.v.tier].name.toLowerCase().replace(/s$/, '')} from ${pick.A.short} is ${pick.plenty ? 'setting off' : 'coming once it has finished its load'}: ${PORTER_BY[pick.way] || 'over land'}.`);
  return true;
}
// a called hauler with nothing left to do sets off: straight there if it can, else to the hub (or launch pad) it rides from
function porterGo(v, C) {
  const call = v.call, giveUp = why => { v.call = null; v.job = null; notify('🚶 A hauler could not come', why); };
  if (carLoad(v)) { storeIn(C, v.cargo); v.cargo = {}; }
  if ((call.w || 0) !== WORLD) {                   // another world: to a launch pad first
    const pad = game.countries.filter(D => D.alive).map(D => rocketPorts(WORLD, D.id)).filter(p => p && carReach(v, p.pad))[0];
    if (!pad) return giveUp(`It has no launch pad to leave ${WORLDS[WORLD].name} from.`);
    v.job = { type: 'called', pad: pad.pad };
    return carGo(v, ...tileCenter(pad.pad), 'liftoff');
  }
  const S = buildingAt(call.to), B = S && S.type === 'settlement' && owner[S.i] ? countryAt(S.i) : null;
  if (!B) { v.call = null; v.job = null; return; }  // the settlement that asked is gone: it stays where it is
  if (carReach(v, S.i)) {                          // it can walk or drive there: it now belongs to that settlement
    v.country = B.id; v.home = S.i; v.local = S.i; v.localUntil = game.time + 90;
    v.call = { ...call, walking: true };
    v.job = { type: 'called' };
    return carGo(v, ...tileCenter(S.i), 'calledIn');
  }
  const hop = C !== B ? porterHop(C, B) : null, hub = hop ? (hop.end === 'a' ? hop.L.a : hop.L.b) : -1;
  if (!hop || !carReach(v, hub)) return giveUp(`There is no way from ${C.short} over to ${B.short} any more.`);
  v.job = { type: 'called', hop: { a: hop.L.a, b: hop.L.b, end: hop.end } };
  return carGo(v, ...tileCenter(hub), 'boardCall');
}
// a called hauler reaches where it was going: the settlement, the quay, or the launch pad
function porterArrive(v, C, act, J) {
  if (act === 'calledIn') {
    v.call = null; v.job = null;
    floatText(v.x, v.y - 1, `The ${FLEET.car.tiers[v.tier].name.toLowerCase().replace(/s$/, '')} you asked for has arrived`, '#9fd0ff');
    atHub(v, C);
    return;
  }
  if (act === 'boardCall') {                       // aboard the next boat, train or plane (it waits on the quay for one)
    const L = J.hop && linkByEnds(J.hop.a, J.hop.b);
    if (!L) { v.job = null; return; }              // the link is gone: it thinks again
    (L.req || (L.req = { a: [], b: [] }))[J.hop.end].push({ dest: v.call.c, res: {}, porter: { tier: v.tier, call: { to: v.call.to, c: v.call.c, w: v.call.w || 0 } } });
    floatText(v.x, v.y - 1, `A ${FLEET.car.tiers[v.tier].name.toLowerCase().replace(/s$/, '')} boards`, '#9fd0ff');
    v.gone = true; v.job = null;
    return;
  }
  if (act === 'liftoff') {                         // by rocket to the other world's landing pad
    const to = v.call.w || 0, there = rocketPorts(to, v.call.c) || WORLDS.length && onWorld(to, () => game.countries.filter(D => D.alive).map(D => rocketPorts(to, D.id)).filter(Boolean)[0]);
    if (!there) { v.call = null; v.job = null; notify('🚀 A hauler could not come', `There is no landing pad for it on ${WORLDS[to].name} any more.`); return; }
    game.troopFlights.push({ n: 1, porter: { tier: v.tier, call: { to: v.call.to, c: v.call.c, w: to } }, from: WORLD, to, c: v.call.c, g: -1, lpad: there.lpad, pad: J.pad, t: 0, T: Math.max(12, worldGap(WORLD, to) * 0.6) });
    floatText(v.x, v.y - 1, `A ${FLEET.car.tiers[v.tier].name.toLowerCase().replace(/s$/, '')} lifts off for ${WORLDS[to].short}`, '#f2c14e');
    v.gone = true; v.job = null;
  }
}
// ---------- round 30: Request boat (train, plane) at a port (station, airport) ----------
// An idle vessel of that kind moves over from your other route that can best spare one (least waiting per vessel,
// never a route's last) to this hub's route with the fewest. Boats and planes come from any route on this world;
// trains only along connected rail lines (owner). It's on its way for the time the trip takes, then joins the route.
const HUB_LINK = { port: 'sea', station: 'rail', airport: 'air' };
const VESSEL_WORD = { sea: 'boat', rail: 'train', air: 'plane' };
// the rail lines joined to line L through shared stations
function railNet(L) {
  const out = new Set([L]), q = [L];
  while (q.length) { const X = q.pop(); for (const Y of game.links) if (Y.kind === 'rail' && !out.has(Y) && (Y.a === X.a || Y.a === X.b || Y.b === X.a || Y.b === X.b)) { out.add(Y); q.push(Y); } }
  return out;
}
// what a request would do: { to, from, V, secs } or { why }
function vesselPlan(hub) {
  const b = buildingAt(hub), kind = b && HUB_LINK[b.type];
  if (!kind) return { why: 'Not a port, station or airport' };
  const mine = game.links.filter(L => L.kind === kind && (L.a === hub || L.b === hub) && countryAt(L.a) && countryAt(L.b));
  if (!mine.length) return { why: `No ${kind === 'sea' ? 'sea route' : kind === 'rail' ? 'rail line' : 'air route'} from here yet` };
  const to = mine.slice().sort((p, q) => p.ships.length - q.ships.length)[0];
  const net = kind === 'rail' ? railNet(to) : null;
  const waiting = L => (boxSum(L.out.a) + boxSum(L.out.b) + [...L.req.a, ...L.req.b].reduce((t, q) => t + boxSum(q.res), 0)) / Math.max(1, L.ships.length);
  const donors = game.links.filter(L => L.kind === kind && !mine.includes(L) && countryAt(L.a) && countryAt(L.b) && (!net || net.has(L))
    && L.ships.filter(V => !(V.transit > 0)).length >= 2 && L.ships.some(V => !V.cargo && !(V.transit > 0)));
  if (!donors.length) return { why: kind === 'rail' ? 'No connected rail line can spare a train (each keeps at least one)' : `No other route can spare a ${VESSEL_WORD[kind]} (each keeps at least one)` };
  const from = donors.sort((p, q) => waiting(p) - waiting(q))[0], V = from.ships.find(x => !x.cargo && !(x.transit > 0));
  const [vx, vy] = vehiclePos(from, V), [hx, hy] = tileCenter(hub), T = FLEET[V.kind].tiers[Math.max(0, V.tier)];
  return { to, from, V, secs: Math.max(3, Math.hypot(vx - hx, vy - hy) / Math.max(1, T.speed)) };
}
// the order: one vessel moves over to this hub's route
function requestVessel(hub) {
  const P = vesselPlan(hub);
  if (P.why) { toast(P.why); return false; }
  P.from.ships = P.from.ships.filter(x => x !== P.V);
  const atA = P.to.a === hub;
  P.V.t = atA ? 0 : P.to.path.length - 1; P.V.dir = atA ? 1 : -1; P.V.cargo = undefined; P.V.to = -1; P.V.transit = P.secs;
  P.to.ships.push(P.V);
  toast(`A ${FLEET[P.V.kind].tiers[Math.max(0, P.V.tier)].name.toLowerCase().replace(/s$/, '')} is on its way here (about ${Math.round(P.secs)} s)`);
  return true;
}
// a called hauler gets off a boat, train, plane or rocket at tile `at` of territory C, and carries on from there
function porterLands(P, C, at) {
  const D = (at >= 0 && countryAt(at)) || C;
  if (!D) return;
  const v = addCar(D, { i: at >= 0 ? at : (nearestSettlement(D, D.lx, D.ly) || { i: tileAt(D.lx, D.ly) }).i }, P.tier);
  v.call = { ...P.call };
  v.idle = 1;
}
// your whole fleet of a kind: how many, at what tier, and the cost of upgrading them all
function fleetSummary(kind) {
  const list = kind === 'car' ? game.cars : game.links.flatMap(L => L.ships.filter(v => v.kind === kind));
  const open = tierOpen(kind), tgt = fleetTarget(kind), T = FLEET[kind].tiers;
  const lvl = v => (kind === 'rail' ? v.paid ?? 0 : v.tier);   // a train's tier is the one paid for (it may run lower, short of fuel)
  // upgrades go one model at a time: the next one up from what you've ordered (each vehicle pays every step it climbs)
  const nxt = tgt < open ? tgt + 1 : -1, up = nxt >= 0 ? T[nxt] : null;
  const stepsTo = (v, to) => { let c = {}; for (let k = Math.max(0, lvl(v)) + 1; k <= to; k++) c = addCost(c, T[k].cost); return c; };
  const sumTo = to => list.reduce((c, v) => addCost(c, stepsTo(v, to)), {});
  const behind = list.filter(v => lvl(v) < tgt).length;
  return { list, count: list.length, open, tgt, nxt, up, upCost: up ? sumTo(nxt) : null, behind, leftCost: behind ? sumTo(tgt) : null };
}
const costText = cost => Object.entries(cost).map(([r, n]) => `${Math.ceil(n)} ${r}`).join(', ') || 'free';
const multCost = (cost, k) => Object.fromEntries(Object.entries(cost).map(([r, n]) => [r, n * k]));
function orderUpgrade(kind) {
  // one step at a time: the next model up (never skipping one). Once ordered, the one after can be ordered at once.
  const open = game.debug ? tierOpen(kind) : Math.min(tierOpen(kind), (game.fleetTarget[kind] ?? 0) + 1);
  game.fleetTarget[kind] = open;
  toast(`Upgrading your ${FLEET[kind].name} to ${FLEET[kind].tiers[open].name.toLowerCase()}: each one is refitted when it next ${kind === 'rail' ? 'pulls in at a station' : 'calls in at a ' + FLEET[kind].hub}, paid as it goes`);
}
// anything that follows a route (troops, convoys): move along its legs at each leg's speed
function moveAlong(a, dt, gate) {
  let move = dt;
  while (move > 0 && a.k < a.pts.length - 1) {
    const [x0, y0] = a.pts[a.k], [x1, y1] = a.pts[a.k + 1], seg = Math.hypot(x1 - x0, y1 - y0);
    if (gate && game.bridges.length && !bridgeGate(gate, lerp(x0, x1, seg ? a.f / seg : 0), lerp(y0, y1, seg ? a.f / seg : 0), x1, y1)) break;   // a bridge it must take its turn on
    const px = Math.floor(lerp(x0, x1, seg ? a.f / seg : 0)), py = Math.floor(lerp(y0, y1, seg ? a.f / seg : 0));
    const sp = (a.spd[a.k] || 1) * (a.ride && a.ride[a.k] ? 1 : inb(px, py) ? (gate === 'road' ? hSpeed : terrSpeed)(idx(px, py)) * envK(px, py, idx(px, py), NET[idx(px, py)] > 0 || bridgeAt[idx(px, py)] > 0) : 1);   // (and the weather and the season: snow, mud, storms)   // slower over mountains, off the road (haulers: quicker beside a wall)
    const left = seg - a.f, step = sp * Math.min(move, 0.25);
    if (step < left) { a.f += step; move -= Math.min(move, 0.25); } else { move -= left / sp; a.f = 0; a.k++; }
  }
  if (a.k >= a.pts.length - 1) { [a.x, a.y] = a.pts[a.pts.length - 1]; a.done = true; return; }
  const [x0, y0] = a.pts[a.k], [x1, y1] = a.pts[a.k + 1], seg = Math.hypot(x1 - x0, y1 - y0) || 1;
  a.x = lerp(x0, x1, a.f / seg); a.y = lerp(y0, y1, a.f / seg);
  a.ang = Math.atan2(y1 - y0, x1 - x0);
  a.onRoad = (a.spd[a.k] || 0) > (a.spd[0] || 0) * 1.2 || NET[idx(Math.floor(a.x), Math.floor(a.y))] > 0;
}
function sendArmy(from, n, route, purpose, extra = {}) {
  from.units -= n;
  const a = { n, pts: route.pts, spd: route.spd, ride: route.ride, k: 0, f: 0, x: route.pts[0][0], y: route.pts[0][1], purpose, home: from.i, ...extra };
  game.armies.push(a);
  return a;
}
function stepArmy(a, dt) {
  if (a.purpose === 'work') return;              // a crew mending a wall stays put (see stepRepairs)
  moveAlong(a, dt, 'troops');
  if (a.done && a.rep && crewArrives(a)) return;
  if (a.done) armyArrives(a);
}
function armyArrives(a) {
  if (a.purpose === 'attack') {
    const at = game.attacks.find(q => q.id === a.attack);
    if (at && !at.done) { at.units += a.n; at.coming -= a.n; return; }
  }
  const b = buildingAt(a.dest) || buildingAt(a.home);
  if (b && owner[b.i] && (b.type === 'base' || b.type === 'fort')) { b.units = (b.units || 0) + a.n; if (a.purpose === 'garrison') b.incoming = Math.max(0, (b.incoming || 0) - a.n); return; }
  const g = garrisons().sort((p, q) => tileDist(p.i, a.x, a.y) - tileDist(q.i, a.x, a.y))[0];
  if (g) g.units = (g.units || 0) + a.n;           // its own fort is gone: the nearest one takes them in
}
// bases train units while their domain has people to spare; full bases send units on to fortresses with room
let transferTimer = 0;
function militaryTick(dt) {
  const M = CFG.military, us = unitStats(), tf = techFactor(game.research.done);
  for (const b of garrisons()) {
    b.units = b.units || 0;
    if (b.type !== 'base' || !game.recruit) continue;
    const C = countryAt(b.i), cap = garrisonCap(b);
    b.training = false;
    if (!C || b.units >= cap || C.people < C.cap * M.keep + us.type.people) continue;
    // late units need oil: it's carted out to the base from the nearest settlement
    b.wantOil = !!us.type.oil && (b.oil || 0) < 4;     // a car brings oil out from the nearest settlement
    let n = Math.min(M.train * tf * (1 + goldBoost().train) * (1 + ((C.fx && C.fx.train) || 0)) * dt, cap - b.units);
    if (us.type.oil) n = Math.min(n, Math.max(0, b.oil || 0) / us.type.oil);
    if (n <= 0) continue;
    C.people -= n * us.type.people;
    if (us.type.oil) b.oil -= n * us.type.oil;
    b.units += n; b.training = true;
  }
  transferTimer += dt;
  if (transferTimer < M.transfer) return;
  transferTimer = 0;
  const forts = garrisons().filter(b => b.type === 'fort');
  for (const b of garrisons()) {
    if (b.type !== 'base' || b.units < 1) continue;
    let best = null, bl = Infinity, route = null;
    // the way there is worked out only for the few fortresses nearest as the crow flies (every base against every
    // fortress, every 3 s, took seconds in a big realm)
    const near = forts.filter(f => garrisonCap(f) - (f.units || 0) - (f.incoming || 0) >= 1).sort((p, q) => tileDist(p.i, ...tileCenter(b.i)) - tileDist(q.i, ...tileCenter(b.i))).slice(0, 6);
    for (const f of near) {
      const room = garrisonCap(f) - (f.units || 0) - (f.incoming || 0);
      if (room < 1) continue;
      const r = garrisonRoute(b, f);
      if (r && r.len < bl) { bl = r.len; best = f; route = r; }
    }
    if (!best) continue;
    const n = Math.floor(Math.min(b.units, garrisonCap(best) - (best.units || 0) - (best.incoming || 0)));
    if (n < 1) continue;
    best.incoming = (best.incoming || 0) + n;
    sendArmy(b, n, route, 'garrison', { dest: best.i });
  }
}
// the way from a base to a fortress, remembered until anything it depends on changes (the road and wall network,
// whose territory each end is in, the routes between territories, the troops' speed): the same answer as working it out again, without
// the dozens of route searches every 3 s that a big realm of bases and fortresses cost
const garRouteMemo = new Map();
let garRouteSig = null;
// a fingerprint of everything a march's route reads: every road and wall line of the network, and the road/wall
// marks on the ground. The network is rebuilt often (a wall mended, a road's works ending) without changing at all.
function graphSig(G) {
  if (G.sig != null) return G.sig;
  let h = 2166136261;
  const mix = v => { h = Math.imul(h ^ (v | 0), 16777619); };
  for (const L of G.lines) {
    mix(L.kind === 'wall' ? 2 : 1); mix(L.pts.length); mix(Math.round(L.len * 1000));
    const a = L.pts[0], z = L.pts[L.pts.length - 1]; mix(a[0] * 1000); mix(a[1] * 1000); mix(z[0] * 1000); mix(z[1] * 1000);
    for (let k = 1; k < L.pts.length - 1; k++) { mix(L.pts[k][0] * 1000); mix(L.pts[k][1] * 1000); }
  }
  for (let i = 0; i < N; i++) if (NET[i]) { mix(i); mix(NET[i]); }
  G.sig = (h >>> 0) + ':' + G.lines.length;
  return G.sig;
}
function garrisonRoute(b, f) {
  const G = netGraph(), T = countryAt(f.i), A = countryAt(b.i), P = troopProf(), sig = graphSig(G);
  if (sig !== garRouteSig) { garRouteMemo.clear(); garRouteSig = sig; garRouteMemo.clears = (garRouteMemo.clears || 0) + 1; }
  const key = WORLD + ':' + b.i + '>' + f.i + ':' + (A ? A.id : -1) + ':' + (T ? T.id : -1) + ':' + game.links.length + ':' + game.bridges.length + ':' + P.off + ':' + P.road + ':' + P.wall;
  if (garRouteMemo.has(key)) return garRouteMemo.get(key);
  if (garRouteMemo.size > 4000) garRouteMemo.clear();
  const r = armyRoute(b.i, ...tileCenter(f.i), T);
  garRouteMemo.set(key, r);
  return r;
}
// a nation's troops: how tough and strong (from its own techs), and how hard it defends
function nationStats(n) {
  const u = unitStats(n.R || new Set());
  return { ...u, def: (n.pers ? n.pers.defense : 1) };
}
// where your land touches a nation's, nearest a spot: [the nation's tile, your tile beside it] or null
function frontWith(n, tx, ty) {
  let best = null, bd = Infinity;
  for (const i of frontier) {
    if (aiOf[i] !== n.id + 1) continue;
    const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
    if (d >= bd) continue;
    const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of DIRS4) {
      const nb = idx(x + dx, y + dy);
      if (inb(x + dx, y + dy) && owner[nb]) { best = [i, nb]; bd = d; break; }
    }
  }
  return best;
}
let attackId = 0;
// how far past your own land your troops can strike, in tiles (more with horses, trucks, planes, tanks)
function strikeReach() {
  const R = unitTech(), c = CFG.reach;
  let r = c.base;
  for (const k of ['horses', 'automobile', 'flight', 'armor']) if (R.has(k)) r += c[k];
  return r;
}
// where an attack on nation n near (tx, ty) would start: your tile nearest the spot (within reach), and their
// tile nearest that. { ours, theirs, gap } or null when it's out of reach.
function strikePlan(n, tx, ty) {
  const reach = strikeReach(), id = n.id + 1;
  let ours = -1, od = Infinity;
  for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
    const x = tx + dx, y = ty + dy, d = dx * dx + dy * dy;
    if (d >= od || d > reach * reach || !inb(x, y)) continue;
    if (owner[idx(x, y)]) { od = d; ours = idx(x, y); }
  }
  let passage = false;
  if (ours < 0) {                                  // open borders: your troops may set out from a friend's land
    const open = new Set(game.treaties.filter(t => t.kind === 'open' && t.until > game.time && t.n !== n.id).map(t => t.n + 1));
    if (open.size) for (let dy = -reach; dy <= reach; dy += 1) for (let dx = -reach; dx <= reach; dx += 1) {
      const x = tx + dx, y = ty + dy, d = dx * dx + dy * dy;
      if (d >= od || d > reach * reach || !inb(x, y)) continue;
      if (open.has(aiOf[idx(x, y)])) { od = d; ours = idx(x, y); passage = true; }
    }
  }
  if (ours < 0) return null;
  const ox = ours % W, oy = (ours / W) | 0;
  let theirs = -1, td = Infinity;
  const R2 = Math.ceil(Math.sqrt(od)) + 2;
  for (let dy = -R2; dy <= R2; dy++) for (let dx = -R2; dx <= R2; dx++) {
    const x = ox + dx, y = oy + dy, d = dx * dx + dy * dy;
    if (d < td && inb(x, y) && aiOf[idx(x, y)] === id) { td = d; theirs = idx(x, y); }
  }
  if (theirs < 0) return null;
  return { ours, theirs, gap: Math.sqrt(td), passage };
}
// is there open water between two tiles? (troops cross water by boat, from a port)
function waterBetween(a, b) {
  const ax = a % W + 0.5, ay = ((a / W) | 0) + 0.5, bx = b % W + 0.5, by = ((b / W) | 0) + 0.5, n = Math.ceil(Math.hypot(bx - ax, by - ay));
  let w = 0;
  for (let k = 1; k < n; k++) if (biome[idx(Math.floor(ax + (bx - ax) * k / n), Math.floor(ay + (by - ay) * k / n))] === OCEAN) w++;
  return w >= 2;
}
// the sea crossing for an attack: from your port nearest the target to the shore by their land.
// { port, pts, spd } or null (no port, or no way by sea)
function seaCrossing(beach) {
  if (!game.research.done.has('sailing')) return null;
  const bx = beach % W, by = (beach / W) | 0;
  let land = -1, ld = Infinity;                     // a coast tile of theirs (or free) near the target to land on
  for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
    const x = bx + dx, y = by + dy, d = dx * dx + dy * dy;
    if (d < ld && inb(x, y) && !owner[idx(x, y)] && isLand(idx(x, y)) && isCoastal(idx(x, y))) { ld = d; land = idx(x, y); }
  }
  if (land < 0) return null;
  const ports = game.hubs.sea.filter(t => owner[t]).sort((p, q) => tileDist(p, bx, by) - tileDist(q, bx, by));
  for (const P of ports.slice(0, 3)) {
    const r = seaPath(P, [land]);
    if (!r) continue;
    const sp = rideSpeed('sea'), pts = [], spd = [];
    for (let k = 0; k < r.path.length; k += 2) { pts.push(tileCenter(r.path[k])); spd.push(sp); }
    pts.push(tileCenter(land)); spd.push(unitStats().speed);
    return { port: P, pts, spd, land };
  }
  return null;
}
// Send troops at a nation: troopPct of all your garrisoned units, from the fortresses nearest the front
// (a base only goes first when it's nearer than any fortress with troops, or the fortresses run dry).
// If your land doesn't touch theirs, the troops march across the gap (if it's within reach) and take a foothold.
function launchAttack(n, tx, ty) {
  if (!MODE().war) { toast('Peaceful mode: no wars. Change the mode from the Command menu.'); return false; }
  if (treaty('truce', n.id)) { toast(`You have a ceasefire with ${n.short} for ${fmtLeft(treaty('truce', n.id))}.`); return false; }
  const plan = strikePlan(n, tx, ty);
  if (!plan) { toast(`${n.full} is out of reach there: your troops can strike up to ${strikeReach()} tiles past your border (more with Equestrianism, Automobiles and Flight).`); return false; }
  const far = plan.gap > 1.5;
  // across the sea, troops go by boat: they march to your port nearest the target, sail, and land by their coast
  const sea = far && waterBetween(plan.ours, plan.theirs) ? seaCrossing(plan.theirs) : null;
  if (far && waterBetween(plan.ours, plan.theirs) && !sea) {
    toast(game.research.done.has('sailing') ? `Your troops need a port with a sea route to ${n.short}'s coast to cross the water.` : `Crossing water takes boats: research ${TECH.sailing.name} and build a port.`);
    return false;
  }
  const T = countryAt(sea ? sea.port : plan.ours) || (plan.passage ? nearestDomain(...tileCenter(plan.ours)) : null);
  if (!T) return false;
  const [sx, sy] = sea ? tileCenter(sea.port) : tileCenter(far ? plan.theirs : plan.ours);
  const all = garrisons().filter(b => (b.units || 0) >= 1);
  const avail = all.reduce((a, b) => a + Math.floor(b.units), 0);
  const want = Math.floor(avail * game.troopPct / 100);
  if (want < 1) {
    toast(isUnlocked('base') ? 'No troops ready. Your military bases train them (and fortresses hold them).' : `You need military units to attack: research ${TECH.warrior.name} and build a military base.`);
    return false;
  }
  const opts = [];
  for (const b of all) {
    const r = armyRoute(b.i, sx, sy, T);
    if (!r) continue;
    if (sea) { r.pts = [...r.pts, ...sea.pts]; r.spd = [...r.spd, ...sea.spd]; }   // then the boats
    opts.push({ b, r });
  }
  if (!opts.length) { toast(`None of your troops can reach ${T.short}: link it to a domain with a fortress or base (port, rail or airport).`); return false; }
  const forts = opts.filter(o => o.b.type === 'fort').sort((p, q) => p.r.len - q.r.len);
  const bases = opts.filter(o => o.b.type === 'base').sort((p, q) => p.r.len - q.r.len);
  const nearFort = forts.length ? forts[0].r.len : Infinity;
  const order = [...bases.filter(o => o.r.len < nearFort), ...forts, ...bases.filter(o => o.r.len >= nearFort)];
  const at = { id: attackId++, nation: n.id, tx, ty, units: 0, coming: 0, work: 0, lx: sx, ly: sy, country: T.id, start: 0, far, beach: plan.theirs, kite: !!game.fallback && canFallBack() };
  let left = want;
  for (const o of order) {
    if (left < 1) break;
    const k = Math.min(Math.floor(o.b.units), left);
    if (k < 1) continue;
    sendArmy(o.b, k, o.r, 'attack', { attack: at.id });
    at.coming += k; left -= k;
  }
  at.start = at.coming;
  if (sea) [at.lx, at.ly] = tileCenter(sea.land);
  game.attacks.push(at);
  provoke(n);
  toast(`${at.coming} ${unitStats().type.name} march on ${n.full}${far ? `, ${Math.round(plan.gap)} tiles past your border` : ''}. They attack as they arrive.`);
  return true;
}
// one attack: your units at the front fight the nation's troops, and take its land as they win.
// Lanchester-style: each side kills in proportion to the units in the fight, its attack and the other's toughness.
function stepAttack(at, dt) {
  if (at.kraal) return krStepAttack(at, dt);       // against the Kraal Swarm
  const n = game.nations[at.nation], M = CFG.military;
  if (!n || !n.alive) { at.done = true; return; }
  if (at.units < 0.5) { if (at.coming < 0.5) at.done = true; return; }
  const us = unitStats(), them = nationStats(n);
  // defenders meet the wave invading your land where it is; attackers meet the nation's army
  const raid = at.defend ? game.raids.find(q => q.n === n.id && !q.done && q.lx != null && Math.hypot(q.lx - at.lx, q.ly - at.ly) < 30) : null;
  if (raid) { at.tx = raid.lx; at.ty = raid.ly; }
  const foeN = at.defend ? (raid ? raid.budget : 0) : Math.max(0, n.units);
  const eng = Math.min(at.units, foeN, 25 + at.units * 0.5);   // how many meet at the front
  if (foeN >= 0.5) {
    const k = M.kill * dt * eng, home = at.defend ? 1.15 : 1;  // defenders fight on home ground
    const edge = rangeEdge(us.range, them.range), kite = at.kite ? FALLBACK : null;   // longer guns hit first; falling back, they keep their distance
    const ourKill = Math.min(foeN, k * us.atk * home / them.hp * (1 + edge) * (kite ? kite.kill : 1));
    const theirKill = Math.min(at.units, k * them.atk * them.def / us.hp * (1 - edge) * (kite ? kite.hurt : 1) * (at.defend ? 1 : winterK(at.lx, at.ly)));   // attacking in snow costs more
    if (raid) { raid.budget -= ourKill; raid.killed = (raid.killed || 0) + ourKill; } else n.units -= ourKill;
    n.lost = (n.lost || 0) + ourKill;
    at.units -= theirKill; at.killed = (at.killed || 0) + ourKill; at.lost = (at.lost || 0) + theirKill;
  }
  if (at.kite) return fallBack(at, dt);            // the fighting withdrawal: no ground taken, they back away while shooting
  if (at.defend && raid) return;                   // first beat the wave; then take back what it took
  const odds = at.units / (at.units + (!at.defend && n.units >= 0.5 ? eng * them.def : 0) + 1e-6);
  at.work += (1.5 + 1.2 * Math.sqrt(at.units)) * odds * dt * Math.sqrt(us.speed / M.speed) / (at.defend ? 1 : winterK(at.lx, at.ly));   // and gains ground more slowly
  if (at.work < 1) return;
  if (at.far && !at.landed) {                      // troops that crossed open country first take a foothold
    let b = at.beach;
    if (aiOf[b] !== n.id + 1) { const p = strikePlan(n, Math.floor(at.lx), Math.floor(at.ly)); b = p ? p.theirs : -1; }
    if (b < 0) { at.done = true; return; }
    const C = liveCountry(at.country);
    if (!C) { at.done = true; return; }
    claim(b, C.id, true); at.landed = true; at.work -= 1;
    at.lx = b % W + 0.5; at.ly = ((b / W) | 0) + 0.5;
    return;
  }
  const aiForts = byType('fort').filter(b => b.type === 'fort' && aiOf[b.i] === n.id + 1);
  // the front: tiles of that nation (or free land) touching your land, nearest the target
  const cands = [];
  for (const i of frontier) {
    if (owner[i] || (aiOf[i] && aiOf[i] !== n.id + 1) || !isLand(i)) continue;
    if (at.defend && !(game.lost.has(i) && aiOf[i])) continue;   // defenders only take back what was yours
    const x = i % W, y = (i / W) | 0;
    if (Math.abs(x - at.lx) > (at.defend ? 24 : 14) || Math.abs(y - at.ly) > (at.defend ? 24 : 14)) continue;   // the fighting stays where the troops are
    const d = Math.hypot(x - at.tx, y - at.ty);
    let fortPull = 0;
    if (at.defend) for (const [f] of game.lostForts) { const fd = tileDist(f, x + 0.5, y + 0.5); if (fd < 10) fortPull = Math.max(fortPull, 10 - fd); }   // drive for the fortress
    cands.push({ i, s: d + Math.random() * 4 - (aiOf[i] ? 3 : 0) - fortPull * 1.5 });
  }
  cands.sort((a, b) => a.s - b.s);
  const militia = 0.12 * n.people / Math.max(1, n.tiles);      // no troops left: their people still fight a little
  for (const c of cands.slice(0, 60)) {
    let w = tileCost(c.i) / CFG.tileCost.grass;
    if (aiOf[c.i] && aiForts.some(f => tileDist(f.i, c.i % W, (c.i / W) | 0) <= CFG.walls.fortReach)) w *= CFG.walls.fortDefense;   // their forts hold their ground
    if (w > at.work) break;
    at.work -= w;
    if (aiOf[c.i]) {
      at.units -= (n.units >= 0.5 ? M.tileWork * 0.1 : M.tileWork * militia) / us.hp;
      n.people = Math.max(0, n.people - militia * 2);
    }
    const C = liveCountry(at.country) || countryAt(nearestFrontierOwned(c.i));
    if (!C) continue;
    claim(c.i, C.id, true);
    game.lost.delete(c.i);
    at.lx = c.i % W + 0.5; at.ly = ((c.i / W) | 0) + 0.5;
    if (at.units < 0.5 || at.work < 1) break;
  }
  if (at.units < 0.5) at.units = 0;
  if (!cands.some(c => aiOf[c.i] === n.id + 1) && !raid) at.done = true;   // nothing of theirs left to take here
}
// Your forts answer invasions: every second, each wave of invaders that your troops aren't yet matching draws
// troops out of the forts (bases too, if need be): the wave pressing hardest first, and from the invaded domain's
// own forts before any other's, nearest first. They beat the wave back, then retake the land it took.
let defendTimer = 0;
function autoDefend(dt) {
  defendTimer += dt;
  if (defendTimer < 1) return;
  defendTimer = 0;
  wallGarrisons();                                 // walled forts share their troops either way
  if (!game.autoDefend) return;
  for (const [t, at] of game.lost) if (game.time - at > (game.lostForts.has(t) ? 900 : 300) || owner[t]) game.lost.delete(t);   // old losses are forgotten (a fortress, slowly)
  for (const [t, at] of game.lostForts) if (owner[t] || game.time - at > 900 || building[t] !== BLD_CODE.fort) { if (owner[t]) toast('Your troops have taken back a fortress!'); game.lostForts.delete(t); }
  const waves = game.raids.filter(r => !r.done && r.lx != null && r.budget >= 1);
  const pressing = r => r.budget / (1 + game.attacks.filter(a => a.defend && a.nation === r.n).reduce((t, a) => t + a.units + a.coming, 0));
  waves.sort((p, q) => pressing(q) - pressing(p));
  for (const r of waves) {
    const bw = beyondWall(r);
    if (bw && !bw.out) {                           // beyond the wall: the troops hold the wall and let that land go
      r.atWall = true;
      for (const t of bw.region) if (game.lost.has(t)) game.lost.delete(t);
      continue;
    }
    r.atWall = false;
    let def = game.attacks.find(a => a.defend && a.nation === r.n && Math.hypot(a.tx - r.lx, a.ty - r.ly) < 30);
    const want = Math.ceil(r.budget * 1.3) - (def ? def.units + def.coming : 0);
    if (want < 2) continue;
    const C = liveCountry(r.dom) || nearestDomain(r.lx, r.ly);
    // the meeting point: your tile nearest the front (troops come out to the edge of what's still yours)
    let meet = -1, md = Infinity;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const x = Math.floor(r.lx) + dx, y = Math.floor(r.ly) + dy;
      if (inb(x, y) && owner[idx(x, y)] && dx * dx + dy * dy < md) { md = dx * dx + dy * dy; meet = idx(x, y); }
    }
    if (meet < 0) continue;
    // pushed back and outnumbered? meet them at a strong point instead: a fortress or a wall near the front
    const avail = garrisons().reduce((t, b) => t + (b.units || 0), 0);
    if (avail < r.budget * 1.1) {
      let sp = -1, sd = 1e9;
      for (const b of garrisons()) if (b.type === 'fort') { const d = tileDist(b.i, r.lx, r.ly); if (d < 16 && d < sd) { sd = d; sp = b.i; } }
      for (const w of game.walls) for (let k = 0; k < w.tiles.length; k += 3) { const t = w.tiles[k], d = tileDist(t, r.lx, r.ly); if (owner[t] && d < 12 && d + 2 < sd) { sd = d + 2; sp = t; } }
      if (sp >= 0) meet = sp;
    }
    const T = countryAt(meet), [mx, my] = tileCenter(meet);
    const src = garrisons().filter(b => (b.units || 0) >= 2).map(b => ({ b, r: armyRoute(b.i, mx, my, T), home: countryAt(b.i) === C }))
      .filter(o => o.r && o.r.len < 90).sort((p, q) => (q.home - p.home) || (p.b.type === 'fort' ? -1 : 1) - (q.b.type === 'fort' ? -1 : 1) || p.r.len - q.r.len);
    if (!src.length) continue;
    if (!def) {
      def = { id: attackId++, nation: r.n, tx: r.lx, ty: r.ly, units: 0, coming: 0, work: 0, lx: mx, ly: my, country: T.id, start: 0, defend: true, kite: !!game.fallback && canFallBack() };
      game.attacks.push(def);
    }
    let left = want;
    for (const o of src) {
      if (left < 1) break;
      const k = Math.min(Math.floor(o.b.units * 0.8), left);   // each fort keeps a few on its walls
      if (k < 1) continue;
      sendArmy(o.b, k, o.r, 'attack', { attack: def.id });
      def.coming += k; def.start += k; left -= k;
    }
  }
  if (!waves.length) for (const [f] of game.lostForts) {   // all quiet: go back for any fortress they took
    const n = game.nations[aiOf[f] - 1];
    if (!n || !n.alive || !n.hostile) continue;    // (only while at war with them: marching in at peace started the war again)
    if (game.attacks.some(a => a.defend && Math.hypot(a.tx - (f % W + 0.5), a.ty - ((f / W) | 0) - 0.5) < 12)) continue;
    const [fx, fy] = tileCenter(f);
    let meet = -1, md = Infinity;
    for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const x = Math.floor(fx) + dx, y = Math.floor(fy) + dy; if (inb(x, y) && owner[idx(x, y)] && dx * dx + dy * dy < md) { md = dx * dx + dy * dy; meet = idx(x, y); } }
    if (meet < 0) continue;
    const need = Math.max(12, (n.units / Math.max(1, n.tiles)) * 60);     // enough to have a real go at it
    const T = countryAt(meet), [mx, my] = tileCenter(meet);
    const src = garrisons().filter(b => (b.units || 0) >= 3).map(b => ({ b, r: armyRoute(b.i, mx, my, T) })).filter(o => o.r && o.r.len < 120).sort((p, q) => p.r.len - q.r.len);
    if (src.reduce((t, o) => t + Math.floor(o.b.units * 0.7), 0) < need) continue;   // not enough men yet: hold the line
    const def = { id: attackId++, nation: n.id, tx: fx, ty: fy, units: 0, coming: 0, work: 0, lx: mx, ly: my, country: T.id, start: 0, defend: true };
    game.attacks.push(def);
    let left = need * 1.5;
    for (const o of src) { if (left < 1) break; const k = Math.min(Math.floor(o.b.units * 0.7), Math.ceil(left)); if (k < 1) continue; sendArmy(o.b, k, o.r, 'attack', { attack: def.id }); def.coming += k; def.start += k; left -= k; }
    toast(`Your troops are marching to take back the fortress ${n.short} captured.`);
    break;
  }
}
// An invasion of land on the far side of one of your walls (round 26, owner's rule). The wall's garrison weighs
// itself against the wave: stronger by more than a quarter, it goes out if 15+ tiles lie beyond the wall there;
// about as strong (within a quarter either way), if 30+ do; weaker, it never goes out. Buildings (or a road) of yours
// out there make it go out too, unless it's weaker. Otherwise the troops hold the wall and its forts, the enemy may
// come up to it, and the land out there isn't taken back. null: no wall between the wave and your heartland.
const WALL_OUT = { strong: 15, even: 30, margin: 0.25 };   // tiles (owner's numbers); within 25% = about as strong (AI's number, approved)
function beyondWall(r) {
  if (!game.walls.length || r.lx == null) return null;
  if (r.bwAt != null && game.time - r.bwAt < 4 && r.bw !== undefined) return r.bw;   // worked out every few seconds
  r.bwAt = game.time;
  r.bw = null;
  const C = liveCountry(r.dom) || nearestDomain(r.lx, r.ly), core = C && nearestSettlement(C, C.lx, C.ly);
  if (!C || !core) return null;
  const [cx, cy] = tileCenter(core.i);
  // the nearest standing wall of that territory, and the side of it the wave is on (seen from the wall right there)
  let best = null;
  for (const w of game.walls) {
    if (wallState(w) === 'breached' || countryAt(w.a) !== C || w.pts.length < 3) continue;
    for (let k = 0; k < w.pts.length; k += 2) { const d = Math.hypot(w.pts[k][0] - r.lx, w.pts[k][1] - r.ly); if (!best || d < best.d) best = { w, k, d }; }
  }
  if (!best || best.d > 30) return null;
  const sideOfW = (w, k, x, y) => {               // +1 / -1: which side of the wall's line at point k
    const p = w.pts[k], a = w.pts[Math.max(0, k - 3)], b = w.pts[Math.min(w.pts.length - 1, k + 3)];
    return Math.sign((b[0] - a[0]) * (y - p[1]) - (b[1] - a[1]) * (x - p[0]));
  };
  const nearK = (w, x, y) => { let kk = 0, dd = Infinity; for (let k = 0; k < w.pts.length; k++) { const d = Math.hypot(w.pts[k][0] - x, w.pts[k][1] - y); if (d < dd) { dd = d; kk = k; } } return [kk, dd]; };
  const { w } = best, [kw] = nearK(w, r.lx, r.ly), sw = sideOfW(w, kw, r.lx, r.ly);
  const [kc] = nearK(w, cx, cy);
  if (!sw || sw === sideOfW(w, kc, cx, cy)) return null;   // the wave is on your side of the wall
  // something of yours out there: a point beyond the wall (on the wave's side, alongside the wall, not past its ends)
  const outThere = (x, y) => { const [k, d] = nearK(w, x, y); return d <= 60 && k > 0 && k < w.pts.length - 1 && sideOfW(w, k, x, y) === sw; };
  // how deep the land beyond runs at that stretch: from the wall straight out, over your land (and land just lost)
  const ours = t => countryAt(t) === C || game.lost.has(t);
  let depth = 0;
  for (let k = Math.max(1, kw - 6); k <= Math.min(w.pts.length - 2, kw + 6); k += 3) {
    const a = w.pts[k - 1], b = w.pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    if (Math.sign((b[0] - a[0]) * ny - (b[1] - a[1]) * nx) !== sw) { nx = -nx; ny = -ny; }
    let d = 1;
    for (; d < 80; d += 0.5) { const x = Math.floor(w.pts[k][0] + nx * d), y = Math.floor(w.pts[k][1] + ny * d); if (!inb(x, y) || !ours(idx(x, y))) break; }
    depth = Math.max(depth, Math.floor(d));
  }
  let mine = false;
  for (const b of game.buildings) { if (b.type === 'fort' && (b.i === w.a || b.i === w.b)) continue; if (owner[b.i] && countryAt(b.i) === C && outThere(...tileCenter(b.i))) { mine = true; break; } }
  if (!mine) for (const q of [...roads.filter(x => x.side > 0), ...game.connects]) { for (let m = 0; m < q.pts.length && !mine; m += 3) if (owner[tileAt(...q.pts[m])] && countryAt(tileAt(...q.pts[m])) === C && outThere(...q.pts[m])) mine = true; if (mine) break; }
  // the wall's own force: the troops in its forts (all the forts it's joined to), and those marching to them
  const G = wallGroups().find(g => g.some(f => f.i === w.a || f.i === w.b)) || [w.a, w.b].map(f => buildingAt(f)).filter(Boolean);
  const force = G.reduce((t, f) => t + (f.units || 0), 0) + game.armies.filter(a => a.purpose === 'home' && G.some(f => f.i === a.dest)).reduce((t, a) => t + a.n, 0);
  const foe = r.budget, M = WALL_OUT.margin;
  const rel = force > foe * (1 + M) ? 'strong' : force >= foe * (1 - M) ? 'even' : 'weak';
  const out = rel === 'weak' ? false : mine || depth >= (rel === 'strong' ? WALL_OUT.strong : WALL_OUT.even);
  r.bw = { depth, mine, force: Math.round(force), rel, out, region: [...game.lost.keys()].filter(t => outThere(...tileCenter(t))) };
  return r.bw;
}
// forts joined by walls share their troops: in quiet times they spread out evenly along the wall; when a threat comes
// near, they gather at the fort closest to it
function wallGroups() {
  const forts = new Map(), root = new Map(), find = t => (root.get(t) === t ? t : (root.set(t, find(root.get(t))), root.get(t)));
  for (const w of game.walls) for (const t of [w.a, w.b]) { const b = buildingAt(t); if (b && b.type === 'fort' && owner[t] && !underway(b)) { forts.set(t, b); if (!root.has(t)) root.set(t, t); } }
  for (const w of game.walls) if (forts.has(w.a) && forts.has(w.b)) root.set(find(w.a), find(w.b));
  const groups = new Map();
  for (const [t, b] of forts) { const r = find(t); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(b); }
  return [...groups.values()].filter(g => g.length > 1);
}
let wallTimer = 0;
function wallGarrisons() {
  if ((wallTimer = (wallTimer + 1) % 3)) return;   // every 3 s
  const moving = (from, to) => game.armies.some(a => a.home === from && a.dest === to);
  const inbound = f => game.armies.filter(a => a.dest === f.i && a.purpose === 'home').reduce((t, a) => t + a.n, 0);
  for (const G of wallGroups()) {
    const threat = game.raids.find(r => !r.done && r.lx != null && r.budget >= 1 && G.some(f => tileDist(f.i, r.lx, r.ly) < 30));
    if (threat) {                                   // gather at the fort nearest the threat
      const rally = G.slice().sort((p, q) => tileDist(p.i, threat.lx, threat.ly) - tileDist(q.i, threat.lx, threat.ly))[0], room = garrisonCap(rally) - (rally.units || 0) - inbound(rally);
      let left = room;
      for (const f of G) {
        if (f === rally || left < 1 || moving(f.i, rally.i)) continue;
        const k = Math.min(Math.floor((f.units || 0) * 0.8), Math.floor(left));
        if (k < 2) continue;
        const r = armyRoute(f.i, ...tileCenter(rally.i), countryAt(rally.i));
        if (!r) continue;
        sendArmy(f, k, r, 'home', { dest: rally.i }); left -= k;
      }
      continue;
    }
    // quiet: even them out, a few at a time, along the wall
    const tot = G.reduce((t, f) => t + (f.units || 0) + inbound(f), 0), avg = tot / G.length;
    const rich = G.filter(f => (f.units || 0) > avg * 1.12 + 1.5).sort((p, q) => q.units - p.units);
    const poor = G.filter(f => (f.units || 0) + inbound(f) < avg * 0.9 - 0.5).sort((p, q) => (p.units + inbound(p)) - (q.units + inbound(q)));
    for (const f of rich) {
      const to = poor.find(q => !moving(f.i, q.i) && garrisonCap(q) > (q.units || 0) + inbound(q) + 1);
      if (!to) break;
      const k = Math.floor(Math.min((f.units - avg) * 0.4 + 1, avg - (to.units || 0) - inbound(to), garrisonCap(to) - (to.units || 0) - inbound(to), 8));   // a few at a time
      if (k < 2) continue;
      const r = armyRoute(f.i, ...tileCenter(to.i), countryAt(to.i));
      if (r) sendArmy(f, k, r, 'home', { dest: to.i });
    }
  }
}
// your tile next to i (for a new tile's domain)
function nearestFrontierOwned(i) {
  const x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of DIRS4) { const nb = idx(x + dx, y + dy); if (inb(x + dx, y + dy) && owner[nb]) return nb; }
  return i;
}
// an attack that's over: the survivors go back to the nearest fortress (or base) with room
// ---------- the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot ----------
// They give no ground of yours and take none of theirs: they keep their distance, still shooting (a little less
// often), and the enemy, always closing in, barely lands a hit. They stop at the nearest fortress or base.
const FALLBACK = { kill: 0.8, hurt: 0.3, speed: 0.6 };
const canFallBack = () => game.research.done.has('cais') && gunRange() > 0;
function fallBack(at, dt) {
  const C = liveCountry(at.country);
  if (!at.home) {
    const g = garrisons().filter(b => !C || countryAt(b.i) === C).sort((p, q) => tileDist(p.i, at.lx, at.ly) - tileDist(q.i, at.lx, at.ly))[0];
    at.home = g ? g.i : -1;
  }
  if (at.home < 0) { at.done = true; return; }
  const [hx, hy] = tileCenter(at.home), d = Math.hypot(hx - at.lx, hy - at.ly), step = FALLBACK.speed * dt;
  if (d <= 1.5) { at.done = true; return; }
  at.lx += (hx - at.lx) / d * Math.min(step, d); at.ly += (hy - at.ly) / d * Math.min(step, d);
}
function setFallBack(on) {
  if (on && !canFallBack()) { toast(game.research.done.has('cais') ? 'Your troops need guns to fight from a distance.' : `A fighting withdrawal needs ${TECH.cais.name}: your troops' AI keeps them out of reach while they shoot.`); return false; }
  const live = game.attacks.filter(a => !a.done && a.units + a.coming >= 1);
  for (const a of live) { a.kite = on; a.home = null; }
  toast(on ? (live.length ? `${live.length} of your fights fall back while firing: they give no ground and take far fewer losses.` : 'No fight going on right now.') : 'Your troops stop falling back and press on.');
  return true;
}
function endAttack(at) {
  if (at.kraal) return krEndAttack(at);
  if (at.units >= 1) {
    const C = liveCountry(at.country);
    const g = garrisons().filter(b => !C || countryAt(b.i) === C).sort((p, q) => tileDist(p.i, at.lx, at.ly) - tileDist(q.i, at.lx, at.ly) + (p.type === 'fort' ? -5 : 0))[0]
      || garrisons()[0];
    const n = Math.floor(at.units);
    if (g) {
      const r = armyRoute(nearestFrontierOwned(idx(Math.floor(at.lx), Math.floor(at.ly))), ...tileCenter(g.i), countryAt(g.i));
      if (r) game.armies.push({ n, pts: r.pts, spd: r.spd, k: 0, f: 0, x: r.pts[0][0], y: r.pts[0][1], purpose: 'home', home: g.i, dest: g.i });
      else g.units = (g.units || 0) + n;
    }
  }
  const nat = game.nations[at.nation];
  if (at.calledOff) { if (at.start >= 1 && !at.defend) toast(`Peace with ${nat ? nat.short : 'the enemy'}: your attack is called off and the troops head home.`); return; }
  if (at.start >= 1 && at.defend) toast(`Your defenders are done near ${nat ? nat.short : 'the enemy'}'s border: ${Math.round(at.killed || 0)} invaders fell, you lost ${Math.round(at.lost || 0)}${at.units >= 1 ? `, ${Math.floor(at.units)} going back to their fort` : ''}.`);
  else if (at.start >= 1) toast(`Attack on ${nat ? nat.short : 'the enemy'} is over: ${Math.round(at.killed || 0)} of theirs fell, you lost ${Math.round(at.lost || 0)}${at.units >= 1 ? `, ${Math.floor(at.units)} are heading back` : ''}.`);
}

