'use strict';
// Game Trial · js/10-tick-save-weapons.js · The simulation step (tick, tickAll); creative mode; saving and loading; mortars and missiles.
// Part 10 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// simulation tick
// ======================================================================
let netTimer = 0, landTimer = 0, aiTimer = 0, aiFireTimer = 0, supplyTimer = 0;
// every world advances each step: home first (it also runs research, nations and space), then the others
function tickAll(dt) {
  if (MP.waiting || (mpGuest() && !MP.joined)) return;   // multiplayer: the game starts when both players are in
  if (mpGuest() && !mpRival() && !LINK.up) return;       // co-op: the host's game is the world; while the line is down, wait for it
  const was = WORLD;
  useWorld(0); tick(dt, true);
  for (let w = 1; w < WORLDS.length; w++) if (worldData[w]) { useWorld(w); tick(dt, false); }
  if (MP.role === 'host') { useWorld(0); mpHostTick(dt); }
  if (MP.role) { useWorld(0); rivTick(dt); }
  useWorld(0); stepEnvoys(); stepTradeUI(); stepAliens(dt); climTickAll(dt);
  let g = 0;                                       // the treasury: every domain's gold, on every world
  for (const P of WORLDS) { const cs = P.id === WORLD ? game.countries : worldData[P.id] ? worldData[P.id].g.countries : []; for (const c of cs) if (c.alive) g += Math.max(0, c.res.gold || 0); }
  game.goldStock = g;
  useWorld(was);
}
const totalPop = () => WORLDS.reduce((a, P) => a + (P.id === WORLD ? game.population : worldData[P.id] ? worldData[P.id].g.population || 0 : 0), 0);
function tick(dt, global = true) {
  if (global) game.time += dt;
  netTimer += dt;
  landTimer += dt;
  if (game.netDirty && netTimer > 0.25) { recomputeNetwork(); netTimer = 0; landTimer = 0; }   // only when domains merge
  else if (game.bldDirty || (game.landDirty && landTimer > (game.buildings.length > 400 ? 1 : 0.3))) { recomputeBuildings(); landTimer = 0; }   // (a big realm recounts its land at most once a second)   // the border moved: settlements hold more (or less)

  // every domain: power, fuel, harvests (carted to its settlements), food, and its people
  let pop = 0, gold = 0;
  const WH = CFG.wheat, F = CFG.fuel, B = CFG.buildings;
  // what burns oil (and wood, for early steamships) in each domain this second
  for (const c of game.countries) { c.fuel = 0; c.fuelWood = 0; c.prod = resBox(); c.goldRate = 0; c.fx = c.alive ? compFx(c) : null; }
  const R0 = game.research.done;
  // haulers' upkeep: porters, horses and drivers eat (wheat), electric trucks draw power; trucks burn oil as they drive
  for (const c of game.countries) { c.feedWheat = 0; c.carMW = 0; }
  for (const v of game.cars) {
    const T = tierOf(v), C = liveCountry(v.country);
    if (!C) continue;
    if (T.fuel && v.moving) C.fuel += T.fuel;
    // moving on its own feet or wheels it eats `walk`, standing (or riding a train or boat) only `feed` (owner, 2026-11-29)
    C.feedWheat += (v.moving && !v.riding ? T.walk : T.feed) || T.feed || 0; C.carMW += T.mw || 0;
  }
  // troops eat too: every unit in a garrison, an army or an attack
  const feedUnit = CFG.military.feed;
  for (const b of garrisons()) { const C = countryAt(b.i); if (C) C.feedWheat += (b.units || 0) * feedUnit; }
  for (const a of game.armies) { const C = countryAt(a.home); if (C) C.feedWheat += a.n * feedUnit; }
  for (const at of game.attacks) { const C = liveCountry(at.country); if (C) C.feedWheat += at.units * feedUnit; }
  for (const L of game.links) {                   // boats and planes burn fuel at both ends of their route, half each
    const A = countryAt(L.a), Bc = countryAt(L.b);
    if (!A || !Bc || A === Bc) continue;
    for (const V of L.ships || []) {
      const T = tierOf(V);
      if (!T.fuel || V.grounded) continue;
      const heavy = V.kind === 'plane' ? 1 + 0.6 * linkLoad(V) : 1;   // a laden plane burns more
      if (V.kind === 'boat' && !R0.has('petroleum')) { A.fuelWood += T.woodFuel / 2; Bc.fuelWood += T.woodFuel / 2; }
      else { A.fuel += T.fuel * heavy / 2; Bc.fuel += T.fuel * heavy / 2; }
    }
  }
  const ut = unitStats(R0).type, perUnit = ut.tech === 'armor' ? F.tank : ut.tech === 'automobile' ? F.motor : 0;
  if (perUnit) {
    for (const b of garrisons()) { const C = countryAt(b.i); if (C) C.fuel += (b.units || 0) * perUnit; }
    for (const a of game.armies) { const C = countryAt(a.home); if (C) C.fuel += a.n * perUnit; }
    for (const at of game.attacks) { const C = liveCountry(at.country); if (C) C.fuel += at.units * perUnit; }
  }
  // harvests: each collector piles up what it works; a hauler takes a cartload to the nearest settlement
  for (const c of game.countries) if (c.alive) {
    c.staff = c.pw.workers > 0 ? Math.min(1, c.people / c.pw.workers) : 1;   // too few people: collectors slow down
  }
  for (const b of game.buildings) {
    if (!owner[b.i] || !HARVESTS[b.type] || !b.work || underway(b)) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const rig = b.type === 'rig', farm = B[b.type].farm || 1;
    if (!b.buf) b.buf = {};
    for (const k of DEP_KINDS) {
      const n = b.work[k];
      if (!n) continue;
      // cobalt is hard rock: a miner's camp only scratches at it (a quarter speed); a mining rig cuts it properly (double)
      const hard = k === 'cobalt' ? (rig ? CFG.cobaltRig : CFG.cobaltCamp) : 1;
      const rate = k === 'wheat' ? n * WH.perTile * farm * C.staff * worldFarm() * (1 + ((C.fx && C.fx.wheat) || 0)) * (b.climK ?? 1) : n * CFG.prodPerTile[k] * hard * (rig ? CFG.power.rigMult * (C.sat ?? 1) : b.type === 'refinery' ? C.staff * (C.sat ?? 1) : C.staff);
      if (k === 'gold') { gold += rate; C.goldRate += rate; }
      const r = DEP_RES[k];
      b.buf[r] = (b.buf[r] || 0) + rate * dt; C.prod[r] += rate;
    }
    const load = boxSum(b.buf);                  // it waits here for a car; a full yard stops the work
    if (load > FLEET.car.store) { const k = FLEET.car.store / load; for (const r in b.buf) b.buf[r] *= k; b.full = true; }
  }
  game.goldRate = gold;
  for (const c of game.countries) {
    if (!c.alive) continue;
    // power: solar first (free), then reactors (uranium), oil plants (oil), steam plants (wood).
    // Short of power, every machine in the domain slows down evenly.
    const P = c.pw;
    const beamed = P.receivers * B.receiver.gen * dysonPower();   // free power from the Dyson swarm
    // the computer cuts what everything else uses; the AI draws its share of the spare power; batteries soak up the rest
    const fx = c.fx || compFx(c), ai = aiOfDomain(c);
    const base = (P.need + (c.trainMW || 0) + (c.carMW || 0)) * (1 - fx.power) + P.compMW;
    c.aiMW = ai ? aiState(ai).energy * Math.max(0, ((c.mw && c.mw.max) || 0) - base) : 0;
    const batCap = (c.res.batteries || 0) * BATTERY.store, batRate = (c.res.batteries || 0) * BATTERY.rate;
    c.charge = Math.min(c.charge || 0, batCap);
    const charging = batCap - c.charge > 0.5 ? Math.min(batRate, (batCap - c.charge) / Math.max(dt, 1e-3)) : 0;
    let need = base + c.aiMW + charging, made = Math.min(need, P.solar * B.solar.gen + beamed);
    const burnFrom = (count, gen, perMax, stock) => {
      const max = count * gen;
      let out = Math.min(Math.max(0, need - made), max), use = max ? out / gen * (perMax) : 0;
      if (use * dt > Math.max(0, stock)) { const k = use ? Math.max(0, stock) / (use * dt) : 0; use *= k; out *= k; }
      made += out;
      return { use, max };
    };
    const rx = burnFrom(P.reactors, B.reactor.gen, F.reactor, c.res.uranium);
    const op = burnFrom(P.oilplants, B.oilplant.gen, F.oilplant, c.res.oil - c.fuel * dt);
    const bn = burnFrom(P.burners, B.burner.gen, CFG.power.burnerWood, c.res.wood);
    c.res.uranium -= rx.use * dt; c.fuel += op.use; c.res.wood -= bn.use * dt;
    need -= charging;                              // the batteries take what's left over, or cover a shortfall
    if (made >= need) c.charge = Math.min(batCap, c.charge + (made - need) * dt);
    else { const take = Math.min(need - made, batRate, c.charge / Math.max(dt, 1e-3)); made += take; c.charge -= take * dt; }
    made = Math.min(made, need);
    c.sat = need > 0 ? Math.min(1, made / need) : 1;
    c.mw = { gen: made, max: P.solar * B.solar.gen + beamed + rx.max + op.max + bn.max, need, burn: bn.use };
    c.housing = c.capBase + P.capPow * c.sat;
    c.store = {};                                  // how much of each resource this domain can hold
    for (const r in CFG.storage) c.store[r] = (CFG.storage[r].base + CFG.storage[r].perCap * c.housing) * (r === 'wheat' && game.research.done.has('refrigeration') ? 1.5 : 1) + (r === 'wheat' ? (c.pw.granaries || 0) * CFG.buildings.granary.store : 0);   // granaries hold wheat for the winter
    // fuel: oil burned by trucks, planes, ships, motorized troops and oil plants; wood by early steamships
    c.res.oil -= c.fuel * dt; c.res.wood -= c.fuelWood * dt;
    c.noOil = c.res.oil <= 0 && c.fuel > 0; c.noWood = c.res.wood <= 0 && c.fuelWood > 0;
    if (c.res.oil < 0) c.res.oil = 0;
    if (c.res.wood < 0) c.res.wood = 0;
    for (const r of RESOURCES) c.rates[r] = c.prod[r];
    c.rates.wood -= bn.use + c.fuelWood; c.rates.oil -= c.fuel; c.rates.uranium -= rx.use;
    // food: everyone eats. Short of wheat, nobody new is born; out of wheat, people go hungry and leave.
    const eat = c.people * WH.perPerson + (c.feedWheat || 0);   // people, plus the upkeep of its haulers and troops
    c.res.wheat -= eat * dt;
    c.rates.wheat -= eat;
    c.eat = eat;
    c.foodCap = Math.max(0, c.prod.wheat - (c.feedWheat || 0)) / WH.perPerson;   // how many people the fields feed (after haulers and troops)
    const starving = c.res.wheat <= 0;
    if (starving) c.res.wheat = 0;
    c.cap = c.housing;
    if (starving && c.people > c.foodCap) {        // the stores are empty: people drift down to what the fields feed
      c.growth = -Math.max(0.05, (c.people - c.foodCap) * WH.starveShrink);
      c.people = Math.max(c.foodCap, c.people + c.growth * dt);
      c.hungry = true;
    } else if (c.cap > 0 && c.people < c.cap && (c.prod.wheat >= eat || c.res.wheat > 0)) {
      // nobody goes hungry while there's wheat in store, even if the fields feed fewer than eat
      c.hungry = false;
      c.growth = CFG.growthRate * c.people * (1 - c.people / c.cap) + CFG.growthBase;
      if (c.prod.wheat >= eat) c.growth = Math.min(c.growth, (c.foodCap - c.people) * 0.5 + 0.05);   // no faster than the food allows
      c.people = Math.min(c.cap, c.people + Math.max(0, c.growth) * dt);
    } else if (c.people > c.cap + 0.5) {           // more people than the land in reach of its settlements can hold
      c.hungry = false;
      c.growth = -(c.people - c.cap) * CFG.settlement.shrink - 0.05;
      c.people = Math.max(c.cap, c.people + c.growth * dt);
    } else { c.growth = 0; c.hungry = false; }
    pop += c.people;
  }
  empireOil = game.countries.reduce((a, c) => a + (c.alive ? c.res.oil : 0), 0);
  game.population = pop;
  if (global && totalPop() > game.peakPop) game.peakPop = totalPop();
  if (global) stepTreaties();
  if (global) researchTick(dt, game.debug ? 0.5 : (game.goldStock || 0) / CFG.gold.perRate);
  militaryTick(dt);

  for (const p of game.pushes) stepPush(p, dt);
  gunStep(dt); fortGuns(dt);
  for (const r of game.raids) stepRaid(r, dt);
  autoDefend(dt);
  for (const r of game.raids) if (r.done && r.budget >= 0.5) game.nations[r.n].units += r.budget;
  game.raids = game.raids.filter(r => !r.done);
  for (const p of game.pushes) if (p.done && p.budget > 0) { const c = liveCountry(p.country); if (c) c.people += p.budget; }
  game.pushes = game.pushes.filter(p => !p.done);
  for (const a of game.armies) stepArmy(a, dt);
  game.armies = game.armies.filter(a => !a.done);
  stepRepairs(dt);
  stepInventories(dt);
  stepChipFabs(dt);
  stepSowing(dt);
  stepRaze(dt); stepIdleFleet(dt); stepBridges(dt); if (global) { stepStyle(dt); checkVictory(); }
  stepRoadWorks();
  stepAIs(dt);
  stepCars(dt);
  if (global) { stepSpace(dt); stepColonyShips(dt); stepShipments(dt); stepDyson(dt); stepIPBMs(dt); stepMissions(); }
  stepBombers(dt);
  stepUniversity(dt); stepStanding(); stepFabs(dt); stepPads(dt); stepShuttlesGround(dt);   // the university; launch pads and reusable rockets on every world
  stepTerraform(dt);
  stepPlanetTerraform(dt);
  for (const at of game.attacks) stepAttack(at, dt);
  for (const at of game.attacks) if (at.done) endAttack(at);
  game.attacks = game.attacks.filter(at => !at.done);
  for (const e of game.expeditions) stepExpedition(e, dt);
  game.expeditions = game.expeditions.filter(e => !e.done);
  for (const m of game.missiles) { m.t += dt / m.dur; ironWallStep(m); if (m.done) continue; if (m.t >= 1) { m.done = true; explode(m.x1, m.y1, m); } else if (m.t > 0.45) tryIntercept(m); }
  for (const tr of game.tracers) tr.t += dt / 0.5;
  game.tracers = game.tracers.filter(tr => tr.t < 1);
  game.missiles = game.missiles.filter(m => !m.done);
  for (const b of game.blasts) b.t += dt / b.life;
  game.blasts = game.blasts.filter(b => b.t < 1);
  for (const sc of game.scorch) sc.t += dt / 45;
  game.scorch = game.scorch.filter(sc => sc.t < 1);
  aiTimer += dt; aiFireTimer += dt; supplyTimer += dt;
  if (roadsDirty && Math.abs(game.time - roadsAt) > 1) { const t0 = performance.now(); buildRoads(); game.roadMs = Math.max(game.roadMs || 0, performance.now() - t0); }   // at most once a second
  if (supplyTimer > 1) { supplyTimer = 0; dispatchSupplies(); }
  if (aiFireTimer > 0.5) {
    aiFireTimer = 0; if (global) { aiFire(); yourMortars(); }
    for (const b of game.buildings) if (b.dmg && b.type !== 'fort') {     // damage mends slowly (fortresses need mending by soldiers), and a mending settlement holds more again
      b.dmg = Math.max(0, b.dmg - 0.5 / CFG.hp.repairSec);
      if (b.type === 'settlement') game.landDirty = true;
    }
  }
  if (aiTimer > CFG.ai.think / Math.max(1, MODE().think)) { aiTimer = 0; if (global && !mpGuest()) for (const n of game.nations) if (!n.human && Math.random() < MODE().think) aiThink(n); }   // easy nations think half as often; hard ones more often
  if (global) stepNationsWorld(dt);
  if (global) for (const n of game.nations) {
    if (!n.alive) continue;
    // AI nations mine iron (the tiles their camps work, plus a trickle) into the same kind of capped store as yours
    const have = n.iron ?? CFG.iron.aiStart, cap = n.ironCap || CFG.storage.iron.base;
    n.ironRate = (n.ironTiles || 0) * CFG.prodPerTile.iron + CFG.iron.aiTrickle;
    n.iron = Math.max(have, Math.min(cap, have + n.ironRate * dt));
    aiResearch(n, dt);
    aiTrain(n, dt);
    // their other goods (what they can trade): a little a second for each tile they own, up to what they can store
    const S = n.stock || (n.stock = resBox()), scap = 200 + n.tiles * 0.5;
    S.wood = Math.min(scap, S.wood + n.tiles * 0.0012 * dt); S.stone = Math.min(scap, S.stone + n.tiles * 0.001 * dt);
    S.wheat = Math.min(scap, S.wheat + n.tiles * 0.0012 * dt * (WORLD ? 1 : nationWheat(n)));   // (the seasons reap for them too)
    if (n.R.has("petroleum")) S.oil = Math.min(scap * 0.5, S.oil + n.tiles * 0.0003 * dt);
    if (n.R.has('fission')) S.uranium = Math.min(60, S.uranium + n.tiles * 0.00004 * dt);
    S.gold = Math.min(scap * 0.6, (S.gold || 0) + n.tiles * 0.0002 * dt);   // their treasury
    if (n.R.has('electronics')) { S.silicon = Math.min(60, (S.silicon || 0) + n.tiles * 0.00002 * dt); S.cobalt = Math.min(50, (S.cobalt || 0) + n.tiles * 0.000015 * dt); }
    // on Hard and Murder, an advanced nation runs its own central computer (and in time an AI)
    n.comp = MODE().smart ? ['computing', 'mccs', 'qca', 'cais'].filter(t => n.R.has(t)).length : 0;
    // and regrow toward their capacity
    if (!(n.people > 0)) n.people = 0;               // never below zero (a nuked or emptied nation)
    if (n.people >= n.cap || n.cap <= 0) { n.growth = 0; n.people = Math.min(n.people, Math.max(0, n.cap)); continue; }
    n.growth = (CFG.growthRate * n.people * (1 - n.people / n.cap) + CFG.growthBase) * CFG.ai.growth;
    n.people = Math.min(n.cap, n.people + n.growth * dt);
  }
  for (const c of game.countries) { c.nLinks = 0; c.trainMW = 0; c.nCars = 0; }
  for (const v of game.cars) { const C2 = game.countries[v.country]; if (C2) C2.nCars++; }
  for (const L of game.links) {
    const A = countryAt(L.a), B = countryAt(L.b);
    if (A && B && A !== B) { A.nLinks++; B.nLinks++; }
  }
  for (const L of game.links) {
    const A = countryAt(L.a), B = countryAt(L.b);
    if (!L.out) L.out = { a: emptyBox(), b: emptyBox() };   // out.a: waiting at end a for b; out.b the other way
    if (!L.owe) L.owe = { a: emptyBox(), b: emptyBox() };   // owe: set aside at home, not yet trucked out to the hub
    if (A && !A.nCars) for (const r of CARGO_RES) if (L.owe.a[r]) { L.out.a[r] += L.owe.a[r]; L.owe.a[r] = 0; }
    if (B && !B.nCars) for (const r of CARGO_RES) if (L.owe.b[r]) { L.out.b[r] += L.owe.b[r]; L.owe.b[r] = 0; }
    if (!L.req) L.req = { a: [], b: [] };
    if (!L.ships) L.ships = [];
    if (A && B && A !== B) {
      const fa = outputShare(A, B), fb = outputShare(B, A);
      for (const r of CARGO_RES) {
        if (r === 'wheat' || (!A.prod[r] && !B.prod[r])) continue;   // food stays home: each domain feeds itself (sites can still ask for it); nothing made at either end: nothing to share
        const ga = Math.min(Math.max(0, A.res[r]), A.prod[r] * fa * dt), gb = Math.min(Math.max(0, B.res[r]), B.prod[r] * fb * dt);
        // set aside for export: a truck takes it out to the hub's yard (with no cars, it's simply there)
        if (ga > 0) { A.res[r] -= ga; (A.nCars ? L.owe.a : L.out.a)[r] += ga; }
        if (gb > 0) { B.res[r] -= gb; (B.nCars ? L.owe.b : L.out.b)[r] += gb; }
        const ra = A.prod[r] * fa, rb = B.prod[r] * fb;
        A.rates[r] += rb - ra; B.rates[r] += ra - rb;
      }
    } else if (A && A === B) {                     // a line inside one domain: what was waiting to cross goes back to stock
      for (const r of CARGO_RES) if (L.out.a[r] || L.out.b[r]) { A.res[r] += L.out.a[r] + L.out.b[r]; L.out.a[r] = L.out.b[r] = 0; }   // (only what's there: most of these are empty every step)
      for (const e of ['a', 'b']) if (L.req[e].length && L.req[e].some(q => !q.intra)) { for (const q of L.req[e]) if (!q.intra) deliver(q, A); L.req[e] = L.req[e].filter(q => q.intra); }
    }
    if (A && B && A !== B) rescueQuay(L, dt);
    // each boat, plane or train on the route shuttles between its ends, loading and unloading at each
    const end = L.path.length - 1;
    for (const V of L.ships) {
      if (V.transit > 0) { V.transit -= dt; continue; }   // round 30: a requested vessel still on its way over from another route
      const from = V.dir > 0 ? A : B, T = FLEET[V.kind].tiers[V.tier];
      if (V.kind === 'rail') {                     // a train burns wood, oil or power from the domain it's leaving
        if (!from) { V.stalled = true; continue; }
        if (V.tier < 0 || V.stalled) { const t = trainTier(from, V.tier, V.paid ?? 0); if (t < 0) { V.stalled = true; continue; } V.tier = t; V.stalled = false; }   // fuel back: it runs again
        const TT = FLEET.rail.tiers[V.tier], heavy = 1 + linkLoad(V);   // a full train burns twice what an empty one does
        if (TT.wood) { if (from.res.wood < TT.wood * heavy * dt) V.stalled = true; else from.res.wood -= TT.wood * heavy * dt; }
        if (TT.oil) { if (from.res.oil < TT.oil * heavy * dt) V.stalled = true; else { from.res.oil -= TT.oil * heavy * dt; from.fuel += TT.oil * heavy; } }
        if (TT.mw) from.trainMW += TT.mw * heavy;
        if (V.stalled && from) { V.tier = trainTier(from, V.tier, V.paid ?? 0); V.stalled = V.tier < 0; }
        if (V.stalled) continue;
      } else if (T.fuel && from && (V.kind === 'boat' && !game.research.done.has('petroleum') ? from.noWood : from.noOil)) V.down = true;
      V.grounded = V.kind === 'plane' && V.down && V.tier === 0;   // a propeller plane with no oil can't fly at all
      const speed = V.grounded || (L.frozen && V.kind === 'boat' && V.tier < 2) ? 0 : tierOf(V).speed * loadSpeed(linkLoad(V)) * wxVessel(L, V);   // laden: slower; running light: faster; storms and fog slow them; a frozen port holds boats older than steamships
      if (V.cargo === undefined) { loadAt(L, V, V.dir > 0 ? A : B, V.dir > 0 ? B : A, V.dir > 0 ? 'a' : 'b'); V.dwell = 0; }   // a new one loads at its first stop
      // in port: it keeps to its timetable, but holds on a little for goods a hauler is bringing, if it has room
      if (V.dwell > 0 || V.held > 0) {
        const at = V.dir > 0 ? 'a' : 'b', src = V.dir > 0 ? A : B, dst = V.dir > 0 ? B : A;
        V.dwell -= dt;
        if (src && dst) loadAt(L, V, src, dst, at, true);   // top up with whatever has come in
        if (V.dwell > 0) continue;
        const room = linkLoad(V) < 0.97, coming = room && inboundTo(L, at);
        if (coming && (V.held || 0) < SCHED.maxWait) { V.held = (V.held || 0) + dt; continue; }
        V.held = 0; V.dwell = 0;
      }
      if (L.kind === 'rail' && game.bridges.length && L.path) {   // a basic bridge ahead: the train takes its turn
        const p = L.path, a = p[clamp(Math.round(V.t), 0, p.length - 1)], b2 = p[clamp(Math.round(V.t + V.dir * 0.9), 0, p.length - 1)];
        if (!bridgeGate('rail', ...tileCenter(a), ...tileCenter(b2))) continue;
      }
      V.t += speed * dt * V.dir;
      if (V.t >= end) { V.t = end; V.dir = -1; unloadAt(V, B, L.b); if (B) atHub(V, B); loadAt(L, V, B, A, 'b'); V.dwell = SCHED.stop; V.held = 0; }
      else if (V.t <= 0) { V.t = 0; V.dir = 1; unloadAt(V, A, L.a); if (A) atHub(V, A); loadAt(L, V, A, B, 'a'); V.dwell = SCHED.stop; V.held = 0; }
    }
  }
  for (const b of game.buildings) if (b.site && b.site.crew != null && game.time >= b.site.crew) finishSite(b);   // the crew is done
  for (const p of game.puffs) p.t += dt / 1.2;
  game.puffs = game.puffs.filter(p => p.t < 1);
  for (const f of game.floats) f.t += dt;
  game.floats = game.floats.filter(f => f.t < 2.4);
  if (game.debug) for (const c of game.countries) if (c.alive) {   // creative mode: never runs out of anything
    for (const r of RESOURCES) c.res[r] = DEBUG_RES;
    if (c.cap > 0) c.people = Math.max(c.people, c.cap);         // people spent are replaced at once, up to what the settlements hold
  }
}
// ---------- debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map ----------
const DEBUG_RES = 1e7;
function toggleDebug() {
  if (!game.debug) return askCreative();
  showModal('<div class="md-title">Switch creative mode off?</div><div class="md-body">Keep this map: your stock goes back to what it was before you switched creative mode on (technologies you have stay researched). Or start a new map without it.</div>',
    [{ label: 'Off, keep this map', cls: 'go', act: debugOff }, { label: 'Off, and start a new map', cls: 'danger', act: () => newGame(game.gmode) }, { label: 'Keep it on', act: () => {} }]);
}
// creative mode on (after the warning): infinite stock, every technology
function debugOn() {
  if (game.debug) return;
  {
    game.debug = true;
    // remember every domain's stock (on every world), to put it back when creative mode is switched off
    game.debugSnap = {};
    forWorlds(() => { game.debugSnap[WORLD] = game.countries.filter(c => c.alive).map(c => [c.id, { ...c.res }]); });
    for (const t of CFG.techs) if (!game.research.done.has(t.id)) completeTech(t.id, true);   // every technology, at once
    game.research.cur = null; game.research.pts = 0;
    forWorlds(() => { for (const c of game.countries) if (c.alive) { for (const r of RESOURCES) c.res[r] = DEBUG_RES; if (c.cap > 0) c.people = Math.max(c.people, c.cap); } });   // filled at once (not only from the next step: the tutorial may be pausing the game)
    if (buildOpen) renderBuildMenu();
    toast('Creative mode on: every resource is infinite, people refill at once and every technology is researched. Press it again to switch it off: your stock goes back to what it was.');
    updateCmdMenu();
  }
}
function debugOff() {
  const snap = game.debugSnap || {};
  game.debug = false;
  forWorlds(() => {
    const was = new Map((snap[WORLD] || []).map(([id, res]) => [id, res]));
    for (const c of game.countries) {
      if (!c.alive) continue;
      const r0 = was.get(c.id);
      c.res = { ...resBox(), ...(r0 || { wheat: 60 }) };   // a domain founded during creative mode starts with a little food
      c.charge = 0;
    }
  });
  game.debugSnap = null;
  if (buildOpen) renderBuildMenu();
  updateCmdMenu();
  toast('Creative mode off: your stock is back to what it was before.');
}

// ---------- saving ----------
let noSave = false;
let saveWarned = false;
let slowFrames = 0;                                // frames whose game steps were cut short to keep the screen moving
function saveGame() {
  if (noSave || !game.started || game.over || CUT.on) return;
  const was = WORLD;
  try {
    useWorld(0);
    const data = worldSave();
    data.worlds = WORLDS.map(P => P.id && worldData[P.id] ? onWorld(P.id, worldSave) : null);
    if (was !== 0 && camOf[0]) data.cam = camOf[0];   // the view saved is home's
    useWorld(was);
    if (!tabOwnsSave()) return;                    // another copy of this game has the save now
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    game.savedAt = game.time;
    saveWarned = false;
  } catch (e) {
    useWorld(was); console.warn('Autosave failed', e);
    // the browser's storage is full (a very big realm): say so once, rather than let the player find an old game after a reload
    if (!saveWarned && /quota|exceed|full/i.test(String(e && (e.name + ' ' + e.message)))) { saveWarned = true; notify('⚠ The game could not be saved', 'Your realm has grown too big for this browser\'s storage, so the last few minutes are not saved. Closing the tab now would bring back an older game.'); }
  }
}
// a load on a hauler's back that belongs to somebody: an import for a site, a consignment for a quay, traded goods for the port
const inHand = v => !!v.job && boxSum(v.cargo) >= 0.01 && (v.job.type === 'impSite' || ((v.job.type === 'board' || v.job.type === 'tradeOut') && !!v.job.then));
function worldSave() {
  {
    // territory as runs of one code per tile: 0 = nobody, +k = your domain k-1, -k = AI nation k-1
    const runs = [];
    let prev = null, count = 0;
    for (let i = 0; i < N; i++) {
      const v = owner[i] ? countryOf[i] + 1 : aiOf[i] ? -aiOf[i] : 0;
      if (v === prev) count++; else { if (prev !== null) runs.push(prev, count); prev = v; count = 1; }
    }
    runs.push(prev, count);
    // people, supplies and troops still out on a push, expedition, march or attack go back home in the save
    const back = game.countries.map(() => ({ people: 0, ...resBox() }));
    if (!mpLiveSave) for (const q of game.pushes) { const c = liveCountry(q.country); if (c) back[c.id].people += q.budget; }
    if (!mpLiveSave) for (const e of game.expeditions) { const c = liveCountry(e.from); if (c) { back[c.id].people += e.n; for (const r in e.kit) back[c.id][r] += e.kit[r]; } }
    if (!mpLiveSave) for (const v of game.cars) { const c = liveCountry(v.country); if (c && !(v.job && v.job.type === 'site') && !inHand(v)) for (const r in v.cargo) back[c.id][r] += v.cargo[r] || 0; }
    // goods already in for a purchase that is waiting on more (hiring troops, buying a hauler) are in nobody's stock yet: back they go
    if (!mpLiveSave) for (const x of game.pendingBuys || []) if ((x.w || 0) === WORLD && x.got) { const c = countryAt(x.at); if (c) for (const r in x.got) if (back[c.id][r] != null) back[c.id][r] += x.got[r]; }
    const homeUnits = new Map();
    const sendHome = (tile, n) => { const b = buildingAt(tile) && owner[tile] ? tile : (garrisons()[0] || {}).i; if (b != null) homeUnits.set(b, (homeUnits.get(b) || 0) + n); };
    if (!mpLiveSave) for (const a of game.armies) sendHome(a.dest ?? a.home, a.n);
    if (!mpLiveSave) for (const at of game.attacks) { const g = garrisons()[0]; if (g) sendHome(g.i, at.units); }
    for (const n of game.nations) n._back = 0;
    if (!mpLiveSave) for (const r of game.raids) game.nations[r.n]._back += r.budget;
    const data = {
      green: WORLD ? greenRuns() : undefined, terra: WORLD ? planetTerra[WORLD] || null : undefined, sk: WORLD ? shrinkOf(WORLD) : undefined,
      v: SAVE_V, seed: SEED, savedAt: Date.now(), gmode: game.gmode, time: game.time, active: game.active, peakPop: game.peakPop,
      sendPct: game.sendPct, troopPct: game.troopPct, recruit: game.recruit, warhead: game.warhead, debug: !!game.debug, debugSnap: game.debugSnap || null,
      connects: game.connects.map(c => (c.lanes > 1 ? [c.a, c.b, packLine(c), c.pick ? 1 : 0, c.lanes] : c.pick ? [c.a, c.b, packLine(c), 1] : [c.a, c.b, packLine(c)])),   // (lanes saved since 2026-11-29: they were lost on reload) walls: game.walls.map(w => [w.a, w.b, packLine(w), { dmg: w.dmg || 0, up: w.up || null, stock: w.stock || 0, gaps: w.gaps || null }]),
      roads: roads.map(r => ({ k: r.key, s: r.side, a: r.a, b: r.b, c: r.cut ?? null, p: packLine(r), ...(roadWorks(r) ? { w: Math.round(r.works - game.time) } : {}), ...(r.len0 != null ? { l0: Math.round(r.len0 * 10) / 10 } : {}), ...(r.lanes > 1 ? { n: r.lanes } : {}) })),
      bridges: game.bridges.filter(br => !br.closing).map(br => [br.s, br.b, br.len, br.tiles, br.up ? 1 : 0]),
      research: { done: [...game.research.done], cur: game.research.cur, pts: game.research.pts }, style: game.style || null, cutState: game.cutState || null, aliens: WORLD ? undefined : alSaveObj(), noRoad: game.noRoad || [],
      clim: WORLD ? undefined : climSaveObj(), climMap: WORLD ? undefined : CLIM_NEW ? 1 : 0,
      countries: game.countries.map(c => {
        const res = {};
        for (const r of RESOURCES) res[r] = c.res[r] + back[c.id][r];
        return { short: c.short, full: c.full, tier: c.tier, alive: c.alive, mergedInto: c.mergedInto, hex: c.hex, sign: c.sign, people: c.people + back[c.id].people, res, chip: c.chip || null };
      }),
      dip: { op: game.dip.op, wars: [...game.dip.wars] }, treaties: game.treaties, standing: game.standing || [], standSeq: game.standSeq || 0, alliances: game.alliances, autoDefend: game.autoDefend, fallback: !!game.fallback, mpNid: game.mpNid ?? null,
      nations: game.nations.map(n => ({ people: n.people, alive: n.alive, hostile: !!n.hostile, iron: n.iron ?? CFG.iron.aiStart, stock: n.stock,
        units: n.units + n._back, R: [...n.R], rpts: n.rpts, pers: n.pers, lastRaid: n.lastRaid ?? null, outposts: n.outposts || null, trades: n.trades || null, war0: n.war0 || null, engaged: !!n.engaged })),
      buildings: game.buildings.map(b => ({ i: b.i, t: b.type, ready: b.ready || 0, units: (b.units || 0) + (homeUnits.get(b.i) || 0), oil: b.oil || 0, gl: b.gl != null ? b.gl : undefined,
        buf: b.buf && boxSum(b.buf) >= 0.5 ? b.buf : null, lvl: b.lvl || undefined, ai: b.ai ? { ...b.ai, asked: 0 } : undefined, inv: b.type === 'settlement' && b.inv ? Object.fromEntries(Object.entries(b.inv).map(([r, v]) => [r, Math.round(v * 10) / 10])) : undefined,
        fab: b.type === 'rocketfab' && b.fab ? { kind: b.fab.kind, q: b.fab.q, cur: b.fab.cur, t: b.fab.t, st: b.fab.st + game.cars.filter(v => v.job && v.job.type === 'rocketHaul' && v.job.fab === b.i).length } : undefined,
        sp: b.type === 'pad' ? { rocket: b.rocket ? b.rocket.fuel : null, made: b.made || 0 } : undefined,
        site: b.site ? { type: b.site.type, need: b.site.need, country: b.site.country, cost: b.site.cost, shipIn: b.site.shipIn, imp: b.site.imp, ...(b.site.repair ? { repair: true } : {}) } : null, raze: b.raze ? { abort: b.raze.abort, keep: b.raze.keep, stage: b.raze.stage, t: b.raze.t, T: b.raze.T } : undefined,
        field: b.field != null && deposits[b.field] ? deposits[b.field].tiles : null, sow: b.toSow && b.toSow.length ? b.toSow : undefined })),
      shipments: game.shipments.map(S => ({ res: S.res, to: S.to, w: S.w, troops: S.troops, on: S.on })),
      // (a load in a hauler's hands is saved as goods waiting with no yard: on loading it goes straight on to where it was headed)
      hubJobs: [...game.hubJobs.filter(H => !H.done).map(H => ({ c: H.c, at: H.at, res: H.res, then: H.then })), ...(mpLiveSave ? [] : game.cars.filter(inHand).map(v => ({ c: v.country, at: -1, res: v.cargo, then: v.job.type === 'impSite' ? { type: 'site', site: v.job.site, imp: true } : v.job.then })))], idleFleet: game.idleFleet || [],
      links: game.links.map(L => ({ kind: L.kind, a: L.a, b: L.b, path: L.path, out: L.out || null, req: L.req || null, owe: L.owe || null,
        ships: (L.ships || []).map(V => ({ kind: V.kind, tier: V.tier, paid: V.paid, t: V.t, dir: V.dir, cargo: V.cargo || null, to: V.to ?? -1 })) })),
      cars: game.cars.map(v => ({ c: v.country, tier: v.tier, x: v.x, y: v.y, ...(v.space ? { sp: 1 } : {}), ...(v.call ? { call: { to: v.call.to, c: v.call.c, w: v.call.w || 0 } } : {}) })), fleetTarget: game.fleetTarget, tv: 2,
      space: {                                     // what's in orbit stays there; anything mid-flight comes home
        counts: [rocketCount, stationCount, shuttleId],
        flights: game.flights.filter(f => !f.done && f.orbit).map(f => ({ ...f, trail: f.trail.slice(-60) })),
        orbitals: game.orbitals,
        shuttles: game.shuttles.map(sh => ({ id: sh.id, w: sh.state === 'fly' ? sh.launchW ?? sh.w : sh.w, c: sh.c, pad: sh.state === 'fly' ? sh.launchAt ?? sh.pad : sh.pad, fuel: sh.state === 'docked' || sh.state === 'aside' ? sh.fuel : 0, runs: sh.runs, cargo: sh.cargo, ...(sh.mk ? { mk: sh.mk } : {}), ...(sh.state === 'aside' ? { aside: sh.asideSeen ? 2 : 1 } : {}), ...((sh.state === 'landed' || sh.state === 'tow') && sh.w === (sh.launchW ?? sh.w) ? { gr: 1, at: sh.at } : {}) })),
        returning: game.supplyRuns.map(r => r.cargo),
        colonyShips: game.colonyShips, dyson: game.dyson, warp: game.warp ? { ...game.warp, busy: null } : null, troopFlights: game.troopFlights, orders: game.stationOrders, shipIns: game.shipIns.map(o => ({ ...o, sh: null })),
        mq: mqAll().map(m => ({ ...m, sh: undefined, as: undefined, asT: undefined })), mqSeq: game.mqSeq || 0,   // the launch missions (2026-12-02)
        fabOff: game.fabOffW || {}, uniOff: game.uniOff ? 1 : 0,
      },
      runs, cam: { x: cam.x, y: cam.y, zoom: cam.zoom },
    };
    return data;
  }
}
// lay a save over the freshly generated (same seed, so same) world
// the land terraformers have turned green on another world, as runs [start, length, ...] (so a reload keeps it)
function greenRuns() {
  const out = [];
  let st = -1;
  for (let i = 0; i <= N; i++) {
    const g = i < N && biome[i] === GRASS;
    if (g && st < 0) st = i; else if (!g && st >= 0) { out.push(st, i - st); st = -1; }
  }
  return out;
}
function loadGame(sv) {
  landVer++;
  if (WORLD === 0) (sv.worlds || []).forEach((sw, w) => { if (sw && w && shrinkOf(w) < 1 && sw.sk !== shrinkOf(w)) migrateShrink(sv, sw, w, shrinkOf(w)); });                                       // (a land count from before the load is never reused)
  // refuse a save that doesn't fit this version of the game (map size, building types), before touching anything
  const tiles = (sv.runs || []).reduce((a, v, k) => (k % 2 ? a + v : a), 0);
  if (tiles !== N || !Array.isArray(sv.countries) || (!sv.countries.length && !WORLD) || !Array.isArray(sv.links) ||   // (another world you have only looked at has no territory yet: that's fine)
      !Array.isArray(sv.buildings) || sv.buildings.some(b => !CFG.buildings[b.t])) throw new Error('save does not fit this version');
  owner.fill(0); countryOf.fill(-1); aiOf.fill(0); building.fill(0); frontier.clear();
  if (WORLD && sv.green) {                         // green land on another world
    for (let k = 0; k < sv.green.length; k += 2) for (let i = sv.green[k]; i < sv.green[k] + sv.green[k + 1]; i++) if (biome[i] === DESERT) { biome[i] = GRASS; repaintTile(i); }
  }
  if (WORLD && sv.terra) planetTerra[WORLD] = { ...sv.terra, desert: null };   // recounted when needed
  for (const d of deposits) if (d.type === 'wheat') { for (const t of d.tiles) if (depositOf[t] >= 0 && deposits[depositOf[t]] === d) depositOf[t] = -1; d.tiles = []; }
  while (deposits.length && deposits[deposits.length - 1].type === 'wheat' && !deposits[deposits.length - 1].tiles.length) deposits.pop();   // fields are laid out again below
  game.buildings = []; bldVer++; for (const k in game.hubs) game.hubs[k] = []; game.countries = []; game.ownedCount = 0;
  for (const sc of sv.countries) {
    const c = newCountry({ people: sc.people, res: sc.res });
    Object.assign(c, { short: sc.short, full: sc.full, tier: sc.tier, alive: sc.alive, mergedInto: sc.mergedInto, hex: sc.hex, sign: sc.sign });
    if (sc.chip) c.chip = sc.chip;
  }
  // a chain of merges that goes round in a circle (an older save) is cut: those territories simply stay gone
  for (const c of game.countries) { const seen = new Set(); let d = c; while (d && !d.alive && d.mergedInto >= 0) { if (seen.has(d.id)) { d.mergedInto = -1; break; } seen.add(d.id); d = game.countries[d.mergedInto]; } }
  const home = WORLD === 0;                        // research, nations, diplomacy and space are loaded once, with home
  if (home) game.nations.forEach((n, k) => {
    const sn = sv.nations[k];
    if (!sn) return;
    Object.assign(n, { people: sn.people, alive: sn.alive, hostile: !!sn.hostile, units: sn.units || 0, rpts: sn.rpts || 0, lastRaid: sn.lastRaid ?? undefined });
    if (sn.iron != null) n.iron = sn.iron;
    if (sn.R) n.R = techMigrate(new Set(sn.R));
    if (sn.pers) n.pers = sn.pers;
    if (sn.stock) n.stock = sn.stock;
    if (sn.outposts) n.outposts = sn.outposts;
    if (sn.trades) n.trades = sn.trades;
    if (sn.war0) n.war0 = sn.war0;
    n.engaged = !!sn.engaged;
  });
  const RS = sv.research || {};
  if (home) { game.research.done = techMigrate(new Set(RS.done || [])); game.research.cur = RS.cur || null; game.research.pts = RS.pts || 0; game.style = sv.style || { out: {}, hungry: 0, lost: 0 }; game.cutState = sv.cutState || null; alLoadObj(sv.aliens); game.noRoad = sv.noRoad || []; }
  let i = 0;
  for (let k = 0; k < sv.runs.length; k += 2) {
    const v = sv.runs[k], n = sv.runs[k + 1];
    for (let j = 0; j < n; j++, i++) {
      if (v > 0) { owner[i] = 1; countryOf[i] = v - 1; game.ownedCount++; } else if (v < 0) aiOf[i] = -v;
    }
  }
  for (const sb of sv.buildings) {
    building[sb.i] = BLD_CODE[sb.t];
    const b = { i: sb.i, type: sb.t };
    if (sb.ready) b.ready = sb.ready;
    if (sb.units) b.units = sb.units;
    if (sb.oil) b.oil = sb.oil;
    if (sb.buf) b.buf = sb.buf;
    if (sb.inv) b.inv = sb.inv;
    if (sb.sow) b.toSow = sb.sow;
    if (sb.lvl) b.lvl = sb.lvl;
    if (sb.gl != null) b.gl = sb.gl;               // a fortress of the C.A.I.S.'s border line
    if (sb.ai) b.ai = sb.ai;
    if (sb.fab) b.fab = { kind: sb.fab.kind || 'oneway', q: sb.fab.q || [], cur: sb.fab.cur || null, t: sb.fab.t || 0, st: sb.fab.st || 0 };
    if (sb.sp) { if (sb.sp.rocket != null) b.rocket = { fuel: sb.sp.rocket, told: true }; b.made = sb.sp.made ?? (sb.sp.rocket != null ? 1 : 0); for (const j of sb.sp.jobs || []) mqLegacy.push(j.k === 'colony' ? { k: 'colony', w: WORLD, to: j.w, tx: j.tx, ty: j.ty } : { k: 'station', w: 0 }); }   // (a pad's old job list joins the queue)
    if (sb.site) b.site = { ...sb.site, cost: sb.site.cost || {} };   // its delivery (if one was on the way) sets out again
    if (sb.raze) b.raze = { ...sb.raze, since: game.time, h: null };
    if (sb.field) {
      b.field = deposits.length;
      const ft = sb.field.filter(t => depositOf[t] < 0);
      deposits.push({ type: 'wheat', tiles: ft, cx: sb.i % W, cy: (sb.i / W) | 0, farm: sb.i });
      for (const t of ft) depositOf[t] = b.field;
    }
    game.buildings.push(b);
    const kind = linkKind(sb.t);
    if (kind && !underway(b)) game.hubs[kind].push(sb.i);
  }
  const oldTiers = !sv.tv;                         // saves from before Caravans and station upgrades
  game.links = sv.links.map(L => ({ ...L, req: L.req || { a: [], b: [] }, out: L.out || { a: emptyBox(), b: emptyBox() }, owe: L.owe || { a: emptyBox(), b: emptyBox() }, ships: (L.ships || []).map(V => (V.kind === 'rail' && V.paid == null ? { ...V, paid: oldTiers ? 9 : 0 } : V)) }));
  game.hubJobs = (sv.hubJobs || []).map(H => ({ ...H, car: null, cars: 0, claim: 0, since: 0 }));
  game.idleFleet = Array.isArray(sv.idleFleet) ? sv.idleFleet : [];
  if (home) { game.shipments = []; for (const S of sv.shipments || []) { S.legs = [{ kind: 'land', spr: 'porter', pts: [[0, 0], [0, 0]], cum: [0, 0], len: 0, speed: 1 }]; S.li = 0; S.d = 1; game.shipments.push(S); } }   // goods on the road arrive next step
  for (let t = 0; t < N; t++) {
    if (!owner[t]) continue;
    const x = t % W, y = (t / W) | 0;
    for (const [dx, dy] of DIRS4) {
      if (!inb(x + dx, y + dy)) continue;
      const n = idx(x + dx, y + dy);
      if (!owner[n] && isLand(n)) frontier.add(n);
    }
  }
  game.active = sv.active;
  if (home) {
    Object.assign(game, { debugSnap: sv.debugSnap || null, murderSet: true, gmode: MODES[sv.gmode] ? sv.gmode : 'normal', debug: !!sv.debug, time: sv.time, peakPop: sv.peakPop, sendPct: sv.sendPct || 25, troopPct: sv.troopPct || 50, recruit: sv.recruit !== false, warhead: sv.warhead || 'conventional' });
    game.dip = { op: (sv.dip && sv.dip.op) || {}, wars: new Set((sv.dip && sv.dip.wars) || []) }; game.treaties = sv.treaties || []; game.standing = sv.standing || []; game.standSeq = sv.standSeq || 0;
    game.alliances = sv.alliances || []; game.autoDefend = sv.autoDefend !== false; game.fallback = !!sv.fallback; game.mpNid = sv.mpNid ?? null;
    climLoadObj(sv.clim);                          // the climate: its clock, disasters under way, the land it changed (2026-12-02)
    game.fleetTarget = { car: 0, boat: 0, plane: 0, rail: 0, ...(sv.fleetTarget || {}) };
    if (!sv.tv) { if (game.fleetTarget.car >= 4) game.fleetTarget.car++; game.fleetTarget.rail = 9; }   // Caravans slot in before Trucks; old trains keep running as they did
  }
  game.armies = []; game.attacks = []; game.lost = new Map(); game.lostForts = new Map();
  game.cars = (sv.cars || []).map(c => ({ id: carId++, kind: 'car', country: c.c, tier: oldTiers && c.tier >= 4 ? c.tier + 1 : c.tier, x: c.x, y: c.y, cargo: {}, plan: [], pts: null, idle: 0, space: !!c.sp, ...(c.call ? { call: c.call } : {}) }));
  game.bridges = []; bridgeAt.fill(0); bridgeEnd.fill(0);
  for (const [s0, b, len, tiles, up] of sv.bridges || []) addBridge({ s: s0, b, len, tiles, t0: -99, ...(up ? { up: true } : {}) });
  if (home) {
    const SP = sv.space || {};
    [rocketCount, stationCount, shuttleId] = SP.counts || [0, 0, 0];
    game.flights = SP.flights || []; game.orbitals = SP.orbitals || []; game.supplyRuns = []; game.flying = null;
    game.shuttles = (SP.shuttles || []).map(sh => ({ ...sh, w: sh.w || 0, c: sh.c ?? sh.home ?? 0, at: sh.gr ? sh.at : sh.pad, state: sh.aside ? 'aside' : sh.gr ? 'landed' : 'docked', asideSeen: sh.aside === 2, cargo: sh.cargo || {}, people: 0, plan: [], since: 0 }));
    for (const cargo of SP.returning || []) { const st = game.orbitals[0]; if (st && st.nation == null) unloadStation(st, cargo, cargo.people); }
    game.colonyShips = SP.colonyShips || []; game.stationOrders = SP.orders || [];
    game.shipIns = SP.shipIns || []; shipInId = game.shipIns.reduce((m, o) => Math.max(m, o.id), 0);
    game.dyson = SP.dyson || null; game.warp = SP.warp || null; game.troopFlights = SP.troopFlights || []; game.bombers = []; game.ipbms = [];
    game.mq = SP.mq || []; game.mqSeq = SP.mqSeq || game.mq.reduce((t, m) => Math.max(t, m.id || 0), 0); game.mqSkip = {}; game.fabOffW = SP.fabOff || {}; game.uniOff = !!SP.uniOff; game.mqLast = {};
    scanNationTiles();
  }
  for (const m of mqLegacy.splice(0)) { m.id = game.mqSeq = (game.mqSeq || 0) + 1; mqAll().push(m); }   // (older saves: the pads' job lists)
  if (home) buildFronts();                         // the nations' fronts are on the home map (another world's load must not wipe them)
  recomputeNetwork();
  paintTerrain();                                  // wheat fields and (if known) oil
  fillLayer.img.data.fill(0); borderLayer.img.data.fill(0);
  for (let t = 0; t < N; t++) if (owner[t] || aiOf[t]) paintTerr(t);
  markDirty(fillLayer, 0, 0); markDirty(fillLayer, W - 1, H - 1); markDirty(borderLayer, 0, 0); markDirty(borderLayer, W - 1, H - 1);
  if (home && !game.countries.some(c => c.alive && c.tiles) && !(sv.worlds || []).some(Boolean)) throw new Error('save has no living domain');
  // roads out to buildings and walls between forts: worked out again over the restored land
  game.connects = []; game.walls = [];
  // roads come back exactly as they were laid (older saves: worked out once, now)
  roads = (sv.roads || []).map(r => ({ ...unpackLine(r.p), key: r.k, side: r.s, kind: 'road', a: r.a, b: r.b, ...(r.c != null ? { cut: r.c } : {}), ...(r.w ? { works: (sv.time || 0) + r.w } : {}), ...(r.l0 != null ? { len0: r.l0, bent: true } : {}), ...(r.n ? { lanes: r.n } : {}) }));
  buildRoads();
  for (const [a, b, P, pk, n] of sv.connects || []) { const L = P ? unpackLine(P) : building[a] && makeLine(a, b, sideOf(a), true, 20000); if (L && building[a]) game.connects.push({ a, b, ...L, ...(pk ? { pick: true } : {}), ...(n > 1 ? { lanes: n } : {}) }); }
  for (const [a, b, P, X] of sv.walls || []) { const L = P ? unpackLine(P) : building[a] && building[b] && wallLine(a, b, sideOf(a)); if (L && building[a] && building[b]) game.walls.push({ a, b, ...L, dmg: (X && X.dmg) || 0, up: (X && X.up) || {}, stock: (X && X.stock) || 0, gaps: (X && X.gaps) || undefined }); }
  markNet();
  for (const b of game.buildings) if (b.site) { b.site.car = null; b.site.cars = 0; b.site.claim = 0; b.site.ready = boxSum(b.site.need) < 0.01; }
  for (const b of game.buildings) { b.claim = 0; b.supplying = false; }
  if (sv.cam && home) Object.assign(cam, sv.cam);
  game.savedAt = game.time;
  if (home) (sv.worlds || []).forEach((sw, w) => { if (sw && WORLDS[w]) { if (!worldGenerated(w)) genWorld(w); onWorld(w, () => loadGame(sw)); } });
}
function newGame(mode) {
  noSave = true;                                   // don't let the unload autosave bring the old game back
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked: nothing to clear */ }
  const q = mode && mode !== 'normal' ? '?mode=' + mode : '';
  if (location.search === q) location.reload(); else location.search = q;   // the same address again: reload, or nothing would happen
}

// ---------- weapons: mortars (short range, quick) and missile silos (long range, slow, powered) ----------
const weaponOf = b => CFG.weapons[CFG.buildings[b.type].weapon];
const weaponsOf = () => game.buildings.filter(b => owner[b.i] && CFG.buildings[b.type].weapon && !underway(b));
const silosOf = () => game.buildings.filter(b => owner[b.i] && b.type === 'silo' && !underway(b));
function setAiming(on) {
  if (on && !silosOf().length && game.research.done.has('ipbm') && ipbmSilos().length) { game.aiming = true; setTool(null); toast(say('Interplanetary strike: click a target on this world · Esc to stop', 'Interplanetary strike: tap a target on this world')); return; }
  if (on && !silosOf().length) return toast(isUnlocked('silo') ? 'Build a missile silo first: silos are the weapon you aim (cannons and machine guns fire by themselves)' : `You aim missile silos, which need ${TECH.rocketry.name}. Cannons and machine guns fire by themselves.`);
  game.aiming = on;
  if (on) { setTool(null); toast(say('Aiming: click a target in range · F or Esc to stop', 'Aiming: tap a target in range, then tap it again to fire')); }
}
// which of your weapons would fire at a spot: the lightest one in range that's loaded
function pickWeapon(tx, ty) {
  const inR = silosOf().map(b => ({ b, Wp: weaponOf(b), d: tileDist(b.i, tx, ty) })).filter(o => o.d <= o.Wp.range)
    .sort((p, q) => p.Wp.range - q.Wp.range || p.d - q.d);
  return { inR, ready: inR.find(o => (o.b.ready || 0) <= game.time) };
}
// Air defense: a shot in the back half of its flight is knocked down by the other side's air defense, if one covers
// its target, is loaded and can pay. It bursts in the air and does nothing.
function tryIntercept(m) {
  const A = CFG.airDefense, byYou = m.ai < 0, tx = Math.floor(m.x1), ty = Math.floor(m.y1);
  if (!byYou && wallAA(m)) return;
  for (const b of game.buildings) {
    if (b.type !== 'airdef' || (b.ready || 0) > game.time) continue;
    if (byYou ? !aiOf[b.i] : !owner[b.i]) continue;               // only the side being shot at defends
    if (tileDist(b.i, tx, ty) > A.range) continue;
    if (byYou) {
      const n = game.nations[aiOf[b.i] - 1];
      if ((n.iron || 0) < A.cost.iron) continue;
      n.iron -= A.cost.iron; b.rd = A.reload;
    } else {
      const C = countryAt(b.i);
      if (!C || C.res.iron < A.cost.iron) continue;
      C.res.iron -= A.cost.iron; b.rd = A.reload / Math.max(0.25, C.sat);
    }
    b.ready = game.time + b.rd;
    const gx = lerp(m.x0, m.x1, m.t), gy = lerp(m.y0, m.y1, m.t);
    const air = { dist: Math.hypot(m.x1 - m.x0, m.y1 - m.y0), arc: CFG.weapons[m.w].arc, e: m.t };   // how high up it was
    game.blasts.push({ x: gx, y: gy, t: 0, R: 0.4, life: 0.8, big: false, seed: (gx * 13 + gy * 7) | 0, air });
    game.tracers.push({ x0: b.i % W + 0.5, y0: ((b.i / W) | 0) + 0.5, x1: gx, y1: gy, air, t: 0 });
    floatText(gx, gy - 2.5, byYou ? 'Shot down' : 'Intercepted', byYou ? '#ff7a6b' : '#7bd389');
    m.done = true;
    return;
  }
}
// Your mortars pick their own targets: the buildings of nations at war with you, weapons and defenses first,
// then everything else, and settlements last (never ruins). They hold fire below the iron reserve.
function yourMortars() {
  const Wp = CFG.weapons.shell;
  let theirs = null;
  for (const b of game.buildings) {
    if (b.type !== 'mortar' || !owner[b.i] || (b.ready || 0) > game.time) continue;
    const C = countryAt(b.i);
    if (!C || C.res.iron < Wp.cost.iron + CFG.mortarReserve) continue;
    theirs = theirs || game.buildings.filter(q => aiOf[q.i] && game.nations[aiOf[q.i] - 1].hostile && !isRuin(q));
    const bx = b.i % W, by = (b.i / W) | 0;
    let tgt = null, best = Infinity;
    for (const q of theirs) {
      const d = tileDist(q.i, bx, by);
      if (d > shellRange(b)) continue;
      const def = CFG.buildings[q.type], score = d + (def.weapon || def.defense || def.gun ? 0 : q.type === 'settlement' ? 200 : 100);
      if (score < best) { best = score; tgt = q; }
    }
    if (!tgt) continue;
    C.res.iron -= Wp.cost.iron;
    b.rd = Wp.reload; b.ready = game.time + b.rd;
    launchShot(b, ...tileCenter(tgt.i), 'shell');
  }
}
// Gun turrets: each one thins out an enemy push whose front is within its range, a few soldiers every tick,
// paying a little iron per soldier. Yours shoot nations' waves; theirs shoot your pushes.
function gunStep(dt) {
  const T = CFG.turret;
  for (const b of game.buildings) {
    if (b.type !== 'turret') continue;
    const bx = b.i % W + 0.5, by = ((b.i / W) | 0) + 0.5, mine = !!owner[b.i];
    if (!mine && !aiOf[b.i]) continue;
    const waves = mine ? game.raids : game.attacks, key = mine ? 'budget' : 'units';
    for (const w of waves) {
      if (w.done || w.lx == null || w[key] <= 0 || (!mine && w.nation !== aiOf[b.i] - 1) || Math.hypot(w.lx - bx, w.ly - by) > turretRange(b)) continue;
      const kill = Math.min(w[key], T.kills * dt * 0.25 * gunMult(techOfTile(b.i))), cost = kill * T.iron * 4;
      if (mine) { const C = countryAt(b.i); if (!C || C.res.iron < cost) break; C.res.iron -= cost; }
      else { const n = game.nations[aiOf[b.i] - 1]; if (!n.alive || (n.iron || 0) < cost) break; n.iron -= cost; }
      w[key] -= kill;
      if (!mine) w.lost = (w.lost || 0) + kill; else w.killed = (w.killed || 0) + kill;
      b.fire = game.time; b.aim = [w.lx, w.ly];
      b.acc = (b.acc || 0) + kill;
      if (b.acc >= 5) { floatText(w.lx, w.ly - 1.2, `-${Math.round(b.acc)}`, mine ? '#7bd389' : '#ff7a6b'); b.acc = 0; }
      break;                                       // one target at a time
    }
  }
}
function launchShot(b, x1, y1, w, nation = null, nuke = false) {
  const Wp = CFG.weapons[w], [x0, y0] = tileCenter(b.i);
  game.missiles.push({ at: game.time, x0, y0, x1, y1, t: 0, dur: Math.max(0.6, Math.hypot(x1 - x0, y1 - y0) / Wp.speed) * (nuke ? 1.3 : 1), w, ai: nation ? nation.id : -1, nuke });
}
function fireMissile(tx, ty) {
  const { inR, ready } = pickWeapon(tx, ty);
  if (!inR.length && game.research.done.has('ipbm') && ipbmSilos().length) return fireIPBM(tx, ty);   // from a silo on another world
  if (!inR.length) return toast(`Out of range: missile silos reach ${CFG.weapons.missile.range} tiles`);
  if (!ready) return toast(`Reloading: ${Math.ceil(Math.min(...inR.map(o => o.b.ready)) - game.time)}s`);
  const s = ready.b, Wp = ready.Wp, C = countryAt(s.i);
  const nuke = game.warhead === 'nuke' && Wp === CFG.weapons.missile && game.research.done.has('nukes');
  const cost = nuke ? CFG.nuke.cost : Wp.cost, miss = missingFor(cost, C);
  if (miss) return toast(`${C.short} doesn't have enough ${miss} for a ${nuke ? 'nuclear missile' : Wp.name.toLowerCase()} (needs ${Object.entries(cost).map(([r, n]) => `${n} ${r}`).join(', ')})`);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
  if (nuke) { s.ready = game.time + Wp.reload * 3; launchShot(s, tx + 0.5, ty + 0.5, 'missile', null, true); toast('Nuclear missile launched.'); return; }
  // a powered weapon reloads slower when its country is short of power
  s.rd = Wp.reload / (CFG.buildings[s.type].use ? Math.max(0.25, C.sat) : 1);
  s.ready = game.time + s.rd;
  launchShot(s, tx + 0.5, ty + 0.5, CFG.buildings[s.type].weapon);
}
function removeBuilding(i) {
  const b = buildingAt(i);
  if (!b) return;
  building[i] = 0;
  game.buildings.splice(game.buildings.indexOf(b), 1);
  bldVer++;
  for (const arr of Object.values(game.hubs)) { const k = arr.indexOf(i); if (k >= 0) arr.splice(k, 1); }
  for (const L of game.links) if (L.a === i || L.b === i) {   // what was aboard, on the quays or set aside for a lost route goes home
    const farT = L.a === i ? L.b : L.a, home = countryAt(farT) || countryAt(i);
    const back = (C, q) => {
      if (q.rider) { const D = liveCountry(q.dest); if (D) D.riderComing = false; }
      if (q.troops && q.on) { arriveTroops(q.on, tileCenter(farT)); return; }   // troops go on to their garrison
      if (!C) return;
      const tier = q.porter ? q.porter.tier : q.rider ? q.rider.tier : null, S = tier != null ? nearestSettlement(C, ...tileCenter(farT)) : null;
      if (S) addCar(C, S, tier);                   // a hauler that was riding gets off and stays
      if (q.res) storeIn(C, q.res);
    };
    for (const V of L.ships || []) if (V.cargo) {
      if (home) { for (const r of CARGO_RES) if (V.cargo[r] > 0) storeIn(home, { [r]: V.cargo[r] }); home.people += V.cargo.people || 0; }
      for (const q of V.cargo.req || []) back(home, q);
    }
    for (const e of ['a', 'b']) {
      const C = countryAt(e === 'a' ? L.a : L.b) || home;
      for (const q of (L.req || {})[e] || []) back(C, q);
      if (C && L.out && L.out[e]) storeIn(C, L.out[e]);
      if (C && L.owe && L.owe[e]) storeIn(C, L.owe[e]);
    }
  }
  game.links = game.links.filter(L => L.a !== i && L.b !== i);
  unsowFields(b);
  planCache.key = null; graphVer++;
  if (b.type === 'settlement') roadsDirty = true;
  if (b.type === 'fort' || game.connects.some(c => c.a === i)) markNet();
}
const everyone = () => game.countries.reduce((a, c) => a + (c.alive ? c.people : 0), 0) + game.nations.reduce((a, n) => a + n.people, 0);
// A settlement that is destroyed or captured takes its share of its country's people with it.
// (A nation's people are simply cut down to its new capacity when its buildings are recounted.)
// `frac` = the share of the people living there who are lost (1 = all of them; a hit that doesn't destroy it takes fewer)
function loseSettlement(i, frac = 1) {
  const b = buildingAt(i), who = countryAt(i) || nationAt(i);
  if (!b || b.type !== 'settlement' || !who || who.cap <= 0) return;
  who.people -= Math.min(who.people, who.people * settlementCap(b) / who.cap * frac);
}
function explode(x, y, m) {
  const Wp0 = CFG.weapons[m.w], Wp = m.nuke ? { ...Wp0, radius: CFG.nuke.radius, damage: CFG.nuke.damage } : Wp0;
  const R = Wp.radius, cx = Math.floor(x), cy = Math.floor(y), before = everyone();
  if (m.ai < 0 && (m.w === 'missile' || m.nuke)) styleAdd(m.nuke ? 'nukes' : 'missiles', 1);   // yours
  if (m.ai < 0 && m.nuke) vsOnNuke();               // a promise to the Vel'Shari broken
  krBlast(x, y, R, !!m.nuke);                       // the swarm under it burns
  if (m.nuke) nukeFallout(x, y, R, m);
  const foe = m.ai >= 0 ? game.nations[m.ai] : null;
  const hit = new Map();                           // nation or country -> tiles hit
  let wrecked = 0, damaged = 0, ruined = 0, touched = !!m.nuke;   // touched: a building or wall was in the blast
  for (let dy = -Math.ceil(R); dy <= Math.ceil(R); dy++) for (let dx = -Math.ceil(R); dx <= Math.ceil(R); dx++) {
    if (dx * dx + dy * dy > R * R + 0.5 || !inb(cx + dx, cy + dy)) continue;
    const i = idx(cx + dx, cy + dy);
    if (building[i]) {
      touched = true;
      const b = buildingAt(i), hp = hpOf(b), left = hp - (b.dmg || 0);
      if (b.units) b.units *= 0.6;                 // a garrison under fire loses troops
      if (b.type === 'settlement') {               // never wiped off the map: at zero it's a ruin until it mends
        if (left > 0.01) {
          loseSettlement(i, Math.min(1, Wp.damage / left));    // each hit kills its share of the people living there
          b.dmg = Math.min(hp, (b.dmg || 0) + Wp.damage);
          if (b.dmg >= hp) ruined++; else damaged++;
        }
      } else if (b.type === 'fort') {              // a fortress isn't flattened: it's breached, and can be mended
        if (fortState(b) !== 'breached') { damageFort(b, Wp.damage * (m.nuke ? 4 : 1)); damaged++; }
      } else {
        b.dmg = (b.dmg || 0) + Wp.damage;
        if (b.dmg >= hp) { removeBuilding(i); wrecked++; } else damaged++;
      }
    }
    const who = nationAt(i) || countryAt(i);
    if (who) hit.set(who, (hit.get(who) || 0) + 1);
  }
  for (const w of game.walls) {                    // walls caught in the blast
    let k = 0;
    for (const t of w.tiles) if (Math.hypot(t % W + 0.5 - x, ((t / W) | 0) + 0.5 - y) <= R + 0.5) k++;
    if (k) { damageWall(w, Wp.damage * Math.min(4, 0.6 + k * 0.4) * (m.nuke ? 3 : 1)); touched = true; }
  }
  if (!foe) for (const who of hit.keys()) if (who.col && !firedBeforePeace(m, who)) provoke(who);   // you shelled a nation: that's war (not a shot fired before peace was made)
  let lost = 0;                                    // expeditions caught in the blast are gone
  for (const e of game.expeditions) {
    if (e.done || Math.hypot(e.x - x, e.y - y) > R + 0.8) continue;
    e.done = true; lost += Math.floor(e.n);
    if (game.driving === e) game.driving = null;
    toast(foe ? `Your expedition was destroyed by ${foe.full}!` : 'Your expedition was caught in the blast.');
  }
  if (touched) recomputeBuildings();               // lost settlements: nations lose the people who lived there (a shell on open ground changes nothing to count)
  const killed = Math.round(before - everyone()) + lost;
  game.blasts.push({ x, y, t: 0, R, life: m.nuke ? 3.2 : m.w === 'missile' ? 1.7 : 1.1, big: m.w === 'missile', nuke: !!m.nuke, seed: (x * 31 + y * 17) | 0 });
  game.scorch.push({ x, y, R, t: 0 });
  const parts = [];
  if (killed) parts.push(`${killed} killed`);
  if (wrecked) parts.push(`${wrecked} building${wrecked === 1 ? '' : 's'} destroyed`);
  if (ruined) parts.push(`${ruined} settlement${ruined === 1 ? '' : 's'} in ruins`);
  if (damaged) parts.push(`${damaged} damaged`);
  if (parts.length) floatText(x, y - R - 1.5, parts.join(' · '), '#ff7a6b');
}

function floatText(x, y, text, color) { game.floats.push({ x, y, text, color, t: 0 }); }
// a nuclear blast: besides wrecking every building in reach, it kills the people and troops of whoever lives there,
// in proportion to how much of their land it covers, and burns out the land at its centre
function nukeFallout(x, y, R, m) {
  const share = new Map();
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R || !inb(Math.floor(x) + dx, Math.floor(y) + dy)) continue;
    const i = idx(Math.floor(x) + dx, Math.floor(y) + dy), who = nationAt(i) || countryAt(i);
    if (who) share.set(who, (share.get(who) || 0) + 1);
    if (aiOf[i] && dx * dx + dy * dy < R * R * 0.25) {   // ground zero: nobody's land any more
      const n = game.nations[aiOf[i] - 1];
      n.tiles--; n.sx -= i % W; n.sy -= (i / W) | 0; aiOf[i] = 0; n.front && n.front.delete(i); paintTerr(i); if (building[i]) removeBuilding(i);
    }
  }
  for (const [who, t] of share) {
    const f = Math.min(0.8, 3 * t / Math.max(1, who.tiles));
    who.people *= 1 - f;
    if (who.units != null) who.units *= 1 - f;
    if (who.col && !firedBeforePeace(m, who)) provoke(who);
  }
  for (const at of game.attacks) if (Math.hypot(at.lx - x, at.ly - y) < R) at.units *= 0.2;
  for (const r of game.raids) if (r.lx != null && Math.hypot(r.lx - x, r.ly - y) < R) r.budget *= 0.2;
  game.landDirty = true; game.bldDirty = true;
}

