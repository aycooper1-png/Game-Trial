'use strict';
// Game Trial · js/14-fleet-porters.js · The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).
// Part 14 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  const R = game.research.done, key = R.size + ':' + WORLD + ':' + giftHaul();
  if (key !== vehKey) { vehKey = key; vehCache = new Map(); }
  const ck = kind + t;
  if (vehCache.has(ck)) return vehCache.get(ck);
  const T = FLEET[kind].tiers[t];
  if (!T) return T;
  let sp = kind === 'car' ? giftHaul() : 1, cg = 1;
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
    const cap = C.store ? C.store[r] : Infinity, put = Math.max(0, Math.min(cargo[r], cap - C.res[r]));
    C.res[r] += put;
    if (cargo[r] - put > 0.01) saleTake(C, r, cargo[r] - put);   // v104: what doesn't fit waits to be sold (Sell excess on)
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
  let track, best = null, bt = walk.wet ? Infinity : walk.len * 0.8;
  for (const L of game.links) {
    if (L.kind !== 'rail' || railClosed(L) || countryAt(L.a) !== C || countryAt(L.b) !== C || !L.path || L.path.length < 4) continue;
    for (const path of [L.path, [...L.path].reverse()]) {
      const [hx, hy] = tileCenter(path[0]), [ex, ey] = tileCenter(path[path.length - 1]);
      const est = Math.hypot(hx - v.x, hy - v.y) / prof.road + 4 + path.length / T.speed + Math.hypot(x - ex, y - ey) / prof.road;
      if (est < bt && carReach(v, path[0]) && sameLand(path[path.length - 1], tileAt(x, y))) { bt = est; best = path; track = [L.a, L.b]; }
    }
  }
  if (!best) return null;
  const a = findRoute(v.x, v.y, ...tileCenter(best[0]), prof), c = findRoute(...tileCenter(best[best.length - 1]), x, y, prof);
  if (a.wet || c.wet) return null;
  const offOf = r => { let t = 0; for (let k = 0; k < r.spd.length; k++) if (r.spd[k] <= prof.off * 1.01) t += Math.hypot(r.pts[k + 1][0] - r.pts[k][0], r.pts[k + 1][1] - r.pts[k][1]); return t; };
  if (!walk.wet && !called && offOf(a) + offOf(c) > offLen * 0.5) return null;   // the rail stop isn't much closer: it drives
  const pts = [...a.pts], spd = [...a.spd], ride = a.spd.map(() => false);
  for (let k = 2; k < best.length; k += 2) { pts.push(tileCenter(best[k])); spd.push(T.speed); ride.push(track); }
  pts.push(tileCenter(best[best.length - 1])); spd.push(T.speed); ride.push(track);
  for (let k = 1; k < c.pts.length; k++) { pts.push(c.pts[k]); spd.push(c.spd[k - 1]); ride.push(false); }
  return { pts, spd, ride, len: bt };
}
function carGo(v, x, y, act) {
  const x0 = x, y0 = y;
  const ti = tileAt(x, y);
  if (building[ti] && buildingAt(ti) && buildingAt(ti).type !== 'settlement') { const p = roadStop(ti); if (p) [x, y] = p; }   // pull up on the road beside it
  let r, byTrain;
  LWAY.on = game.cars.length < 1500;               // (1.81) in a fleet of thousands someone always needs a long way: there they search on the spot, as before (measured: waiting in turn lost 5% of the deliveries)
  try { r = findRoute(v.x, v.y, x, y, carProf(v)); byTrain = !(v.job && v.job.type === 'railParts') && carRideRoute(v, x, y, r); }
  catch (e) {                                      // (1.81) its way is still being searched: it stands, and asks again (stepCars)
    if (e !== WAY_PENDING) throw e;
    if (LWAY.job && LWAY.job.v == null) LWAY.job.v = v.id;
    if (!v.way) v.waySince = game.time;
    v.way = [x0, y0]; Object.assign(v, { pts: null, done: false, act, idle: 0 });
    return true;
  } finally { LWAY.on = false; }
  v.way = null;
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
// Before Radio the decision stays with the individual porter. Share the list
// of possible stops for this step, never the reservation or the chosen route.
function openYards(C, round) {
  if (!round) return game.buildings;
  if (!round.yards) {
    round.yards = new Map();
    for (const b of game.buildings) {
      if (!b.buf || boxSum(b.buf) < 0.5) continue;
      const ownerC = countryAt(b.i);
      if (!ownerC) continue;
      let list = round.yards.get(ownerC);
      if (!list) round.yards.set(ownerC, list = []);
      list.push(b);
    }
  }
  return round.yards.get(C) || [];
}
// A porter without Radio still chooses locally. Alternate full-yard trips
// with ordinary freight so a long line of hub orders cannot block harvesting.
const localPriority = new WeakMap();
function localPickup(v, C, round, cap) {
  if (localPriority.get(C)) { localPriority.delete(C); return false; }
  if (!round.full.has(C)) {
    round.full.set(C, openYards(C, round).filter(b => boxSum(b.buf) >= yardCapacity(b) - 0.01));
  }
  const piles = round.full.get(C);
  let best = null, distance = Infinity;
  for (const b of piles) {
    if (b.claim > 0 || boxSum(b.buf) < yardCapacity(b) - 0.01) continue;
    const d = (b.i % W + 0.5 - v.x) ** 2 + (((b.i / W) | 0) + 0.5 - v.y) ** 2;
    if (d >= distance || !carReach(v, b.i) || yardStopped(b, C)) continue;
    const S = nearestSettlement(C, ...tileCenter(b.i));
    if (S && sameLand(S.i, b.i)) { best = b; distance = d; }
  }
  if (!best) return false;
  localPriority.set(C, true);
  const take = Math.min(cap, boxSum(best.buf));
  best.claim = take;
  v.job = { type: 'pickup', at: best.i, claim: take };
  carGo(v, ...tileCenter(best.i), 'pickup');
  return true;
}
function carNextJob(v, C, round) {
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
  const cap0 = carProf(v).cargo;
  let helpers = round && round.helpers.get(C);
  if (!helpers) {
    helpers = helpersFor(C);
    if (round) round.helpers.set(C, helpers);
  }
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
  if (round && localPickup(v, C, round, cap0)) return;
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
  // 1c3) v97: water for a rocket, from the water's edge (a world with liquid water); fuel or oil out to a pad's store
  if (rocketWaterJob(v, C, here)) return;
  if (padFuelJob(v, C, here, landSettlement)) return;
  // 1d) a reusable rocket being loaded: fetch part of its load from the domain's stock
  for (const sh of game.shuttles) {
    const left = shuttleLoadLeft(sh) - (worldWet(WORLD) ? Math.max(0, ((sh.want || {}).water || 0) - (sh.wclaim || 0)) : 0);   // (water comes from the water's edge there: rocketWaterJob)
    if (sh.w !== WORLD || sh.state !== 'docked' || sh.c !== C.id || left < 0.5) continue;
    const S = landSettlement(sh.pad);
    if (!S || !here(S.i)) continue;
    const take = Math.min(carProf(v).cargo, left);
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
  for (const b of openYards(C, round)) {
    if (!b.buf || (!round && countryAt(b.i) !== C)) continue;
    const left = boxSum(b.buf) - (b.claim || 0);
    if (left < Math.min(4, cap * 0.25)) continue;
    const d = Math.hypot(b.i % W + 0.5 - v.x, ((b.i / W) | 0) + 0.5 - v.y);
    const sc = Math.min(left, cap) / (d + 12) * (b.full ? 2 : 1);
    if (sc > bs && !yardStopped(b, C) && here(b.i) && landSettlement(b.i)) { bs = sc; best = b; }   // (the costlier checks only for one that would be the best yet)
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
  const dur = (2 + Math.min(6, boxSum(S.cost || {}) / 40)) / brainLoom(); S.crew = game.time + dur; S.crewDur = dur;
}
const siteArrived = (b, res) => { if (b && b.site) { b.site.pending = Math.max(0, (b.site.pending || 0) - boxSum(res)); siteCheck(b); } };
// a car has reached the end of its route: do what it came for, then pick its next leg
function carArrive(v, C) {
  const act = v.act;
  v.act = null; v.pts = null;
  const J = v.job || {};
  if (act === 'fetchRail' || act === 'fitRail') return railDelivery(v, C, J, act);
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
    if (game.shuttles.includes(sh)) {
      const tb = buildingAt(sh.towTo);
      sh.state = tb && tb.type === 'rocketfab' ? 'stored' : 'docked';   // (1.67) into a rocket factory's store, or onto a pad
      sh.pad = sh.at = sh.towTo; sh.tower = sh.towing = null; sh.since = game.time; sh.plan = []; sh.upDone = false;
    }
    v.job = null;
    return;
  }
  if (act === 'loadRocket') {                      // out of the stock (what there is), off to the pad
    const sh = J.sh;
    if (!game.shuttles.includes(sh) || sh.state !== 'docked') { v.job = null; if (sh) sh.claimed = Math.max(0, (sh.claimed || 0) - J.take); return; }
    let room = J.take;
    for (const r of Object.keys(sh.want || {})) {
      if (r === 'water' && worldWet(WORLD)) continue;   // (fetched from the water's edge instead)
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
  if (act === 'loadPadFuel' || act === 'dropPadFuel' || act === 'loadWater') return waterArrive(v, C, act);   // (v97)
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
// A running train can reach a workshop. Only a stranded train needs a field crew.
// Parts on the locomotive survive saves. Cargo still on the road uses the normal
// save refund, so a replacement porter can finish the delivery after reload.
function railClosed(L) {
  return L.kind === 'rail' && L.ships.some(V => V.refit > 0);
}
function railParts(V, target) {
  const cost = {};
  for (let k = (V.paid ?? 0) + 1; k <= target; k++)
    for (const [r, n] of Object.entries(FLEET.rail.tiers[k].cost)) cost[r] = (cost[r] || 0) + n;
  for (const [r, n] of Object.entries(V.parts || {})) cost[r] = Math.max(0, (cost[r] || 0) - n);
  return cost;
}
function railCalls() {
  const calls = new Map(), target = fleetTarget('rail');
  if (target < 1) return calls;
  for (const L of game.links) {
    if (L.kind !== 'rail' || L.ships.some(v => v.refit > 0 || v.porter != null)) continue;
    for (const V of L.ships) {
      if (!V.stalled || V.transit > 0 || (V.paid ?? 0) >= target || V.porter != null) continue;
      const C = countryAt(V.dir > 0 ? L.a : L.b);
      if (!C || calls.has(C)) continue;
      if (V.t <= 0 || V.t >= L.path.length - 1) {
        atHub(V, C);
        if (!V.stalled) V.dwell = SCHED.stop;
        continue;
      }
      if (trainTier(C, V.tier, V.paid ?? 0) >= 0) continue;
      const goal = V.fieldGoal || target;
      if (missingFor(railParts(V, goal), C)) continue;
      const tile = L.path[Math.round(V.t)];
      const S = nearestSettlement(C, ...tileCenter(tile));
      if (!S || !sameLand(S.i, tile)) continue;
      calls.set(C, { type: 'railParts', L, V, goal, tile, source: S.i });
      break;
    }
  }
  return calls;
}
function railDelivery(v, C, J, act) {
  const { L, V, goal } = J;
  const valid = game.links.includes(L) && L.ships.includes(V) && V.stalled &&
    countryAt(V.dir > 0 ? L.a : L.b) === C && V.porter === v.id && !V.refit;
  if (valid && act === 'fetchRail') {
    const need = railParts(V, goal);
    if (!missingFor(need, C)) {
      // Whole units keep exact-stock jobs from stalling on fractional remainders.
      let room = Math.floor(carProf(v).cargo);
      v.cargo = {};
      for (const [r, n] of Object.entries(need)) {
        if (!room || !n) continue;
        const take = Math.min(n, room);
        v.cargo[r] = take;
        C.res[r] -= take;
        room -= take;
      }
      carGo(v, ...tileCenter(J.tile), 'fitRail');
      return;
    }
  } else if (valid) {
    V.parts = addCost(V.parts || {}, v.cargo);
    V.fieldGoal = goal;
    if (boxSum(railParts(V, goal)) === 0) {
      V.refit = 5 * SCHED.stop;
      graphVer++;
    }
  } else if (carLoad(v)) storeIn(C, v.cargo);
  if (V.porter === v.id) delete V.porter;
  v.job = null;
  v.cargo = {};
}
function stepRailWork(L, dt) {
  const V = L.ships.find(v => v.refit > 0);
  if (!V) return false;
  V.refit -= dt;
  if (V.refit <= 0) {
    V.paid = V.fieldGoal;
    delete V.parts;
    delete V.fieldGoal;
    delete V.refit;
    const C = countryAt(V.dir > 0 ? L.a : L.b);
    V.tier = C ? trainTier(C, -1, V.paid) : -1;
    V.stalled = V.tier < 0;
    graphVer++;
    floatText(...vehiclePos(L, V).slice(0, 2), 'Rail reopened', '#9fd0ff');
  }
  return true;
}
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
function carRefit(v, C, unlocked = tierOpen('car')) {
  if (v.kind !== 'car' || !C) return false;
  const T = FLEET.car.tiers, nx = T[v.tier + 1];
  const target = Math.min(game.fleetTarget.car ?? 0, unlocked);
  if (!(v.tier < target || v.down || (nx && nx.auto && unlocked >= v.tier + 1))) return false;
  if (carLoad(v) >= 0.01) return false;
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
  const links = game.links.filter(L => !railClosed(L) && countryAt(L.a) === C && countryAt(L.b) === C && L.ships.some(V => !V.stalled && !V.grounded));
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
// Continue with the first porter skipped last step, even if the front of the
// fleet is already looking for work again.
const porterCursor = new Map();
function stepCars(dt) {
  stepTraffic(dt);
  if (game.hubJobs.some(H => H.done)) game.hubJobs = game.hubJobs.filter(H => !H.done);
  // a yard nobody can empty (no cars left in that domain): straight into stock
  for (const H of game.hubJobs) if (!H.done && !(H.cars > 0) && !game.cars.some(v => v.country === H.c)) { const C = liveCountry(H.c); if (C) yardDone(C, H.res, H.then); H.done = true; }
  const shortBudget = CAR_THINK_MS * 0.625;  // 5 ms for arrivals, local searches or calls between Radio rounds
  let thinkMs = 0;                                 // time spent this step on haulers choosing their next job
  // Cache eligibility once per territory per step. Skip idle fleets between
  // rounds unless a producer has called. A null entry means no work is due.
  let regularRound = false;
  const free = new Map();
  const searching = [], asked = [];
  const calls = railCalls();
  const old = porterOld();                         // 1.54.3: before Radio, each hauler picks its own job (the old way)
  for (const v of game.cars) {
    const C = liveCountry(v.country);
    if (!C) { v.gone = true; continue; }
    if (v.wait > 0) { v.wait -= dt; v.moving = false; continue; }   // loading, unloading or being refitted: standing still
    if (v.way) {                                    // (1.81) waiting for its way to be worked out
      v.moving = false;
      if (!v.job) v.way = null;                    // its job is gone: free again
      else { asked.push(v); continue; }
    }
    if (carHalt(v)) { v.moving = false; continue; }   // a solar storm has stopped it (self-driving, electric), or its territory's haulers are on strike
    // fuel: a truck in a domain with no oil works as a carriage until it calls in where there's oil
    const T = FLEET.car.tiers[v.tier];
    if (T.fuel && C.noOil) v.down = true;
    if (v.pts && v.reroute && v.act && thinkMs < shortBudget) { v.reroute = false; const t0 = performance.now(); carGo(v, ...v.pts[v.pts.length - 1], v.act); thinkMs += performance.now() - t0; }
    if (v.pts) {
      if (!v.done) {
        const onRoad = v.via && v.via[v.k];
        moveAlong(v, dt * (v.ride && v.ride[v.k] ? 1 : loadSpeed(carFull(v)) * (onRoad ? jam(onRoad) : 1) * aiSulkK(C)), v.ride && v.ride[v.k] ? null : 'road');   // laden: slower; empty: faster; in traffic: slower
        v.moving = true; v.riding = !!(v.ride && v.ride[v.k]);
      }
      if (v.done) {
        // v104: arrivals share the thinking time too (each one plans its next leg): past it, a hauler waits at its stop
        // for the next step, so many arriving at once can't stall one step
        if (thinkMs < shortBudget) { const t0 = performance.now(); carArrive(v, C); thinkMs += performance.now() - t0; }
        else v.moving = false;
      }
      continue;
    }
    v.moving = false;
    v.idle += dt;
    const call = calls.get(C);
    if (call && !v.job && !v.call && !carLoad(v) && carReach(v, call.source)) {
      calls.delete(C);
      call.V.porter = v.id;
      v.job = call;
      carGo(v, ...tileCenter(call.source), 'fetchRail');
      continue;
    }
    if (!old) {
      let list = free.get(v.country);
      if (list === undefined) {
        const urgent = yardCalls.has(C);
        const due = game.time >= (dispAt.get(WORLD + ':' + v.country) ?? -1);
        if (due) regularRound = true;
        list = urgent || due ? [] : null;
        free.set(v.country, list);
      }
      if (list && v.idle > 0) list.push(v);
      continue;
    }
    // with hundreds of haulers free at once, only so many choose a job each step (the rest choose in the next one),
    // or one step could take seconds and freeze the game
    if (v.idle > 0.4) searching.push(v);
  }
  if (searching.length) {
    const round = { helpers: new Map(), full: new Map() };
    const deadline = performance.now() + shortBudget;
    const start = Math.max(0, searching.indexOf(porterCursor.get(WORLD)));
    porterCursor.delete(WORLD);
    for (let k = 0; k < searching.length; k++) {
      const v = searching[(start + k) % searching.length];
      if (k && performance.now() >= deadline) { porterCursor.set(WORLD, v); break; }
      const C = liveCountry(v.country);
      if (!C || v.gone || v.pts || v.wait > 0) continue;
      v.idle = 0;
      carNextJob(v, C, round);
    }
  }
  // (1.81) haulers whose long way is being searched: the search goes on for what is left of the thinking time. One search at
  // a time; when it is done its hauler sets off, and the one that has waited longest asks next
  if (asked.length) {
    const end = performance.now() + Math.max(3, CAR_THINK_MS - thinkMs);
    asked.sort((p, q) => p.waySince - q.waySince);
    do {
      const J = LWAY.job;
      if (J && J.w !== WORLD) { if (performance.now() - J.at < 15000) break; LWAY.job = null; continue; }
      const v = J ? asked.find(q => q.way && q.id === J.v) : asked.find(q => q.way);
      if (!v) { if (!J) break; LWAY.job = null; continue; }      // nobody wants it any more
      if (J && !waySlice(end - performance.now())) break;
      carGo(v, v.way[0], v.way[1], v.act);
      if (J && LWAY.job === J) LWAY.job = null;                   // the walls or roads changed meanwhile: it asks again
    } while (performance.now() < end);
  }
  for (const [cid, list] of free) if (!list || !list.length) free.delete(cid);
  if (free.size) dispatchAll(free, regularRound ? CAR_THINK_MS : shortBudget);
  game.cars = game.cars.filter(v => !v.gone);
}
// what a job leaves behind if its car is lost (its land taken)
function dropCarJob(v) {
  const J = v.job;
  if (!J) return;
  if (J.type === 'railParts' && J.V.porter === v.id) delete J.V.porter;
  if (J.type === 'site') { const b = buildingAt(J.site); if (b && b.site) { b.site.cars = Math.max(0, (b.site.cars || 0) - 1); b.site.claim = Math.max(0, (b.site.claim || 0) - (J.take || 0)); } }
  if (J.type === 'pickup') { const b = buildingAt(J.at); if (b) b.claim = Math.max(0, (b.claim || 0) - J.claim); }
  if (J.type === 'supply') { const b = buildingAt(J.to); if (b) b.supplying = false; }
  if (J.type === 'mend') { for (const w of game.walls) if ('w' + wkey(w) === J.key) { w.car = null; w.inbound = 0; } for (const b of game.buildings) if ('f' + b.i === J.key) { b.car = null; b.inbound = 0; } }
  if (J.type === 'yard' && J.h) { J.h.cars = Math.max(0, (J.h.cars || 0) - 1); J.h.claim = Math.max(0, (J.h.claim || 0) - (J.take || 0)); }
  if (J.type === 'tow' && J.sh) J.sh.tower = J.sh.towing = null;
  if (J.type === 'rocketHaul') { if (J.on) { const f = buildingAt(J.fab), p = buildingAt(J.pad); if (p && p.rkIn != null) p.rkIn = null; if (f && f.fab) f.fab.st++; } else rocketBack(J); }
  if (J.type === 'rocketLoad' && J.sh) J.sh.claimed = Math.max(0, (J.sh.claimed || 0) - J.take);
  if (J.type === 'export' && J.L.oweClaim) J.L.oweClaim[J.e] = Math.max(0, J.L.oweClaim[J.e] - J.claim);
  waterDropJob(J);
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
  while (q.length) { const X = q.pop(); for (const Y of game.links) if (Y.kind === 'rail' && !railClosed(Y) && !out.has(Y) && (Y.a === X.a || Y.a === X.b || Y.b === X.a || Y.b === X.b)) { out.add(Y); q.push(Y); } }
  return out;
}
// what a request would do: { to, from, V, secs } or { why }
function vesselPlan(hub) {
  const b = buildingAt(hub), kind = b && HUB_LINK[b.type];
  if (!kind) return { why: 'Not a port, station or airport' };
  const mine = game.links.filter(L => L.kind === kind && !railClosed(L) && (L.a === hub || L.b === hub) && countryAt(L.a) && countryAt(L.b));
  if (!mine.length) return { why: `No ${kind === 'sea' ? 'sea route' : kind === 'rail' ? 'rail line' : 'air route'} from here yet` };
  const to = mine.slice().sort((p, q) => p.ships.length - q.ships.length)[0];
  const net = kind === 'rail' ? railNet(to) : null;
  const waiting = L => (boxSum(L.out.a) + boxSum(L.out.b) + [...L.req.a, ...L.req.b].reduce((t, q) => t + boxSum(q.res), 0)) / Math.max(1, L.ships.length);
  const donors = game.links.filter(L => L.kind === kind && !railClosed(L) && !mine.includes(L) && countryAt(L.a) && countryAt(L.b) && (!net || net.has(L))
    && L.ships.filter(V => !(V.transit > 0)).length >= 2 && L.ships.some(V => !V.parts && V.porter == null && !V.cargo && !(V.transit > 0)));
  if (!donors.length) return { why: kind === 'rail' ? 'No connected rail line can spare a train (each keeps at least one)' : `No other route can spare a ${VESSEL_WORD[kind]} (each keeps at least one)` };
  const from = donors.sort((p, q) => waiting(p) - waiting(q))[0], V = from.ships.find(x => !x.parts && x.porter == null && !x.cargo && !(x.transit > 0));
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
  const stepsTo = (v, to) => { if (kind === 'rail') return railParts(v, to); let c = {}; for (let k = Math.max(0, lvl(v)) + 1; k <= to; k++) c = addCost(c, T[k].cost); return c; };
  const sumTo = to => list.reduce((c, v) => addCost(c, stepsTo(v, to)), {});
  const behind = list.filter(v => lvl(v) < tgt).length;
  return { list, count: list.length, open, tgt, nxt, up, upCost: up ? sumTo(nxt) : null, behind, leftCost: behind ? sumTo(tgt) : null };
}
const costText = cost => Object.entries(cost).map(([r, n]) => `${Math.ceil(n)} ${saleWord(r)}`).join(', ') || 'free';
const multCost = (cost, k) => Object.fromEntries(Object.entries(cost).map(([r, n]) => [r, n * k]));
function orderUpgrade(kind) {
  // one step at a time: the next model up (never skipping one). Once ordered, the one after can be ordered at once.
  const open = game.debug ? tierOpen(kind) : Math.min(tierOpen(kind), (game.fleetTarget[kind] ?? 0) + 1);
  game.fleetTarget[kind] = open;
  toast(`Upgrading your ${FLEET[kind].name} to ${FLEET[kind].tiers[open].name.toLowerCase()}: each one is refitted when it next ${kind === 'rail' ? 'pulls in, or a porter takes parts to a stranded train' : 'calls in at a ' + FLEET[kind].hub}, paid as it goes`);
}
// anything that follows a route (troops, convoys): move along its legs at each leg's speed
function moveAlong(a, dt, gate) {
  let move = dt;
  while (move > 0 && a.k < a.pts.length - 1) {
    const track = a.ride && a.ride[a.k];
    if (Array.isArray(track)) {
      const line = linkByEnds(track[0], track[1]);
      if (line && railClosed(line)) break;
    }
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
  if (a.purpose === 'hunt' || a.purpose === 'camp') return raidMarch(a, dt);   // against raiders (js/59)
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
    b.units += n; b.training = true; if (WORLD > 2 && WORLDS[WORLD].h.heavy) far().vet = Math.min(1e6, (far().vet || 0) + n);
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
  const suit = gift('watersuit');                  // 2.0: they walk along the sea floor, from any shore of yours (js/68)
  if (!game.research.done.has('sailing') && !suit) return null;
  const bx = beach % W, by = (beach / W) | 0;
  let land = -1, ld = Infinity;                     // a coast tile of theirs (or free) near the target to land on
  for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
    const x = bx + dx, y = by + dy, d = dx * dx + dy * dy;
    if (d < ld && inb(x, y) && !owner[idx(x, y)] && isLand(idx(x, y)) && isCoastal(idx(x, y))) { ld = d; land = idx(x, y); }
  }
  if (land < 0) return null;
  let ports = game.hubs.sea.filter(t => owner[t]).sort((p, q) => tileDist(p, bx, by) - tileDist(q, bx, by));
  if (suit) { ports = []; let bd = Infinity; for (let i = 0; i < N; i++) if (owner[i] && isCoastal(i)) { const d = tileDist(i, bx, by); if (d < bd) { bd = d; ports.unshift(i); } } }
  for (const P of ports.slice(0, 3)) {
    const r = seaPath(P, [land]);
    if (!r) continue;
    const sp = suit ? Math.max(unitStats().speed, 4) : rideSpeed('sea'), pts = [], spd = [];
    for (let k = 0; k < r.path.length; k += 2) { pts.push(tileCenter(r.path[k])); spd.push(sp); }
    pts.push(tileCenter(land)); spd.push(unitStats().speed);
    return { port: P, pts, spd, land };
  }
  return null;
}
// Send troops at a nation: troopPct of all your garrisoned units, from the fortresses nearest the front
// (a base only goes first when it's nearer than any fortress with troops, or the fortresses run dry).
// If your land doesn't touch theirs, the troops march across the gap (if it's within reach) and take a foothold.
function launchAttack(n, tx, ty, only = null) {           // only: { C, pct }: just that territory's troops (the C.A.I.S.)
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
  const all = garrisons().filter(b => (b.units || 0) >= 1 && (!only || countryAt(b.i) === only.C));
  const avail = all.reduce((a, b) => a + Math.floor(b.units), 0);
  const want = Math.floor(avail * (only ? only.pct : game.troopPct / 100));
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
  if (sea) navEscort(at, sea);                     // 2.0: the nearest fleet goes along (js/62)
  n.hitAt = game.time;
  provoke(n);
  toast(`${at.coming} ${unitStats().type.name} march on ${n.full}${far ? `, ${Math.round(plan.gap)} tiles past your border` : ''}. They attack as they arrive.`);
  return true;
}
const ATTACK_MOVE = 40;   // (1.64.1, AI's number) how far the troops of an attack look for more of the nation's land when the front runs out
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
  const foeN = at.defend ? (raid ? raid.budget : 0) : Math.max(0, at.pool != null ? Math.min(at.pool, n.units) : n.units);   // (2.0: on another world only the soldiers who are there: js/67)
  const eng = Math.min(at.units, foeN, 25 + at.units * 0.5);   // how many meet at the front
  if (foeN >= 0.5) {
    const k = M.kill * dt * eng, home = at.defend ? 1.15 : 1;  // defenders fight on home ground
    const edge = rangeEdge(us.range, them.range), kite = at.kite ? FALLBACK : null;   // longer guns hit first; falling back, they keep their distance
    const ourKill = Math.min(foeN, k * us.atk * home / them.hp * (1 + edge) * (kite ? kite.kill : 1) * realmAtkK() * supplyK(at) * navCover(at) * skyTroops(at.lx, at.ly, 0) * starVets() * giftAtk());   // (1.65: a triumph's glow)
    const theirKill = Math.min(at.units, k * them.atk * them.def / us.hp * (1 - edge) * (kite ? kite.hurt : 1) * (at.defend ? 1 : winterK(at.lx, at.ly)) * supplyK(raid) * supplyHurt(at) * giftHurt(at) * skyTroops(at.lx, at.ly, n.id + 1));   // attacking in snow costs more; 2.0: cut-off troops hit less, supplied ones lose fewer
    if (raid) { raid.budget -= ourKill; raid.killed = (raid.killed || 0) + ourKill; } else { n.units -= ourKill; if (at.pool != null) at.pool = Math.max(0, at.pool - ourKill); }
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
  for (const i of frontier.near(at.lx, at.ly, at.defend ? 24 : 14)) {
    if (owner[i] || (aiOf[i] && aiOf[i] !== n.id + 1) || !isLand(i)) continue;
    if (at.defend && !(game.lost.has(i) && aiOf[i])) continue;   // defenders only take back what was yours
    const x = i % W, y = (i / W) | 0;
    if (Math.abs(x - at.lx) > (at.defend ? 24 : 14) || Math.abs(y - at.ly) > (at.defend ? 24 : 14)) continue;   // the fighting stays where the troops are
    const d = Math.hypot(x - at.tx, y - at.ty);
    let fortPull = 0;
    if (at.defend) for (const [f] of game.lostForts) { const fd = tileDist(f, x + 0.5, y + 0.5); if (fd < 10) fortPull = Math.max(fortPull, 10 - fd); }   // drive for the fortress
    const nn = nearSide(i, 0);
    cands.push({ i, s: d + Math.random() * 1.5 - (aiOf[i] ? 3 : 0) - fortPull * 1.5 - (nn >= 5 ? 9 : (nn - 2) * 1.6) });   // (1.83) notches and pockets first: a smooth front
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
  if (!at.defend && at.units >= 0.5) n.hitAt = game.time;
  if (!cands.some(c => aiOf[c.i] === n.id + 1) && !raid) {   // nothing of theirs left to take here
    // (1.64.1) the troops move on to the nearest land of theirs still touching yours (within ATTACK_MOVE tiles), marching
    // there first, rather than go home and leave the stragglers (a friend's game)
    if (!at.defend && at.units >= 0.5) {
      let best = -1, bd = ATTACK_MOVE * ATTACK_MOVE;
      for (const i of frontier) {
        if (aiOf[i] !== n.id + 1 || owner[i]) continue;
        const dx = i % W + 0.5 - at.lx, dy = ((i / W) | 0) + 0.5 - at.ly, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = i; }
      }
      if (best >= 0) { at.lx = at.tx = best % W + 0.5; at.ly = at.ty = ((best / W) | 0) + 0.5; at.work = Math.min(at.work, 0) - Math.sqrt(bd) * 0.15; return; }
    }
    at.done = true;
  }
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
