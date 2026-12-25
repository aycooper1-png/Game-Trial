'use strict';
// Game Trial · js/16-tick-save.js · The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten).
// Part 16 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// simulation tick
// ======================================================================
let netTimer = 0, landTimer = 0, aiTimer = 0, aiFireTimer = 0, supplyTimer = 0;
// every world advances each step: home first (it also runs research, nations and space), then the others
// (1.57, owner 2026-12-10) Dozens of planets: home runs every moment (it carries the whole game: research, nations,
// space). Every other planet runs every moment while someone is looking at it (you, or the other player). One that
// nobody is looking at, where a player has land, runs in bigger jumps: a few moments at once, its turn spread so that
// only about JUMP.perStep such planets run in any one moment, never more than JUMP.most moments at a time. A planet with
// nothing of the players' on it runs once every JUMP.quiet moments (owner: "do exactly what you suggest"). AI's numbers.
const JUMP = { perStep: 1, most: 20, quiet: 20 };
const jumpAcc = [];                                // time each planet has waiting for its next jump
let jumpN = 0, viewW = 0;
// a planet a player has land on (any living domain there)
const planetBusy = w => { const d = worldData[w]; return !!(d && d.g && d.g.countries.some(c => c.alive && c.tiles > 0)); };
// the planets someone is looking at: the one on this screen, and in multiplayer the other player's
function watchedPlanet(w, was) { return w === was || (MP.role && MP.peerWorld === w); }
function stepPlanets(dt, was) {
  jumpN++;
  let busy = 0;
  for (let w = 1; w < WORLDS.length; w++) if (worldData[w] && !watchedPlanet(w, was) && planetBusy(w)) busy++;
  const K = clamp(Math.ceil(busy / JUMP.perStep), 1, JUMP.most);
  for (let w = 1; w < WORLDS.length; w++) {
    if (!worldData[w]) continue;
    jumpAcc[w] = (jumpAcc[w] || 0) + dt;
    const k = watchedPlanet(w, was) ? 1 : planetBusy(w) ? K : JUMP.quiet;
    if (k > 1 && (jumpN + w) % k !== 0) continue;  // not its turn yet
    const t = jumpAcc[w]; jumpAcc[w] = 0;
    useWorld(w); tick(t, false);
  }
}
// A saved, per-world sequence for simulation decisions. Render/audio randomness
// outside a synchronous step cannot move this sequence.
game.simState=SEED>>>0;
function simRandom() {
  let n=game.simState=(game.simState+0x6D2B79F5)>>>0;
  n=Math.imul(n^(n>>>15),n|1);
  n^=n+Math.imul(n^(n>>>7),n|61);
  return ((n^(n>>>14))>>>0)/4294967296;
}
function tickAll(dt) {
  const prior=Math.random;
  try { Math.random=simRandom; tickSimulation(dt); }
  finally { Math.random=prior; }
}
function tickSimulation(dt) {
  if (MP.waiting || (mpGuest() && !MP.joined)) return;   // multiplayer: the game starts when both players are in
  if (mpGuest() && !mpRival() && !LINK.up) return;       // co-op: the host's game is the world; while the line is down, wait for it
  const was = WORLD;
  viewW = was;                                     // (between steps the world in hand is the one on screen)
  useWorld(0); tick(dt, true);
  stepPlanets(dt, was);
  if (MP.role === 'host') { useWorld(0); mpHostTick(dt); }
  if (MP.role) { useWorld(0); if (ROOM) roomTick(dt); else rivTick(dt); }
  useWorld(0); stepEnvoys(); stepTradeUI(); stepAliens(dt); climTickAll(dt); fogTick(dt);
  let g = 0;                                       // the treasury: every domain's gold, on every world
  for (const P of WORLDS) { const cs = P.id === WORLD ? game.countries : worldData[P.id] ? worldData[P.id].g.countries : []; for (const c of cs) if (c.alive) g += Math.max(0, c.res.gold || 0); }
  game.goldStock = g + sleepSum(c => Math.max(0, c.res.gold || 0));
  useWorld(was);
}
const totalPop = () => WORLDS.reduce((a, P) => a + (P.id === WORLD ? game.population : worldData[P.id] ? worldData[P.id].g.population || 0 : 0), 0) + sleepSum(c => c.people);
function tick(dt, global = true) {
  if (global) game.time += dt;
  netTimer += dt;
  landTimer += dt;
  stepAutoUp(dt);                                  // (1.59) Upgrade all: farms, collectors, the telescope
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
    c.staff = (c.pw.workers > 0 ? Math.min(1, c.people / c.pw.workers) : 1) * (WORLD > 2 ? starWork(c) : 1);   // too few people: collectors slow down
    c.stopMW = 0;                                  // v104: power not drawn by collectors stopped by a full store
  }
  for (const b of game.buildings) {
    if (!owner[b.i] || !HARVESTS[b.type] || !b.work || underway(b)) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const rig = b.type === 'rig', farm = B[b.type].fish || B[b.type].farm || 1;
    if (!b.buf) b.buf = {};
    // v104: its yard full and its territory's store full of what it holds: it stops, and draws no power (owner)
    b.stopFull = !!b.full && yardStopped(b, C);
    if (b.stopFull) { C.stopMW += B[b.type].use || 0; continue; }
    for (const k of DEP_KINDS) {
      const n = b.work[k];
      if (!n) continue;
      // cobalt is hard rock: a miner's camp only scratches at it (a quarter speed); a mining rig cuts it properly (double)
      const hard = k === 'cobalt' ? (rig ? CFG.cobaltRig : CFG.cobaltCamp) : 1;
      const rate = k === 'wheat' ? n * WH.perTile * farm * C.staff * (B[b.type].fish ? 1 : worldFarm()) * (1 + ((C.fx && C.fx.wheat) || 0)) * (b.climK ?? 1) : n * CFG.prodPerTile[k] * hard * (rig ? CFG.power.rigMult * (C.sat ?? 1) : b.type === 'refinery' ? C.staff * (C.sat ?? 1) : C.staff);
      const rk = rate * (k === 'gold' ? realmGoldK(C) : realmWorkK(C)) * (k === 'wheat' ? giftHarvest() : giftMine());   // (2.0: what visitors taught, js/68)
        // (1.65) a golden age's gold; war weariness slows work
      if (k === 'gold') { gold += rk; C.goldRate += rk; }
      const r = DEP_RES[k];
      b.buf[r] = (b.buf[r] || 0) + rk * dt; C.prod[r] += rk;
    }
    const load = boxSum(b.buf);                  // it waits here for a car; a full yard stops the work
    const capacity = yardCapacity(b);
    if (load >= capacity) { const k = capacity / load; for (const r in b.buf) b.buf[r] *= k; b.full = true; pingYard(C, b); }
  }
  game.goldRate = gold;
  groundStep(dt);                                  // 2.0: geothermal wells, grow-light farms, seismographs (js/60)
  iceStep(dt);                                     // v97: ice drills (rocket fuel) and ice melters (water) pile up their output
  for (const c of game.countries) {
    if (!c.alive) continue;
    // power: solar first (free), then reactors (uranium), oil plants (oil), steam plants (wood).
    // While a reactor is short of coolant the water systems get first call on emergency power.
    const P = c.pw;
    const beamed = P.receivers * B.receiver.gen * dysonPower() + (P.geo || 0) + (WORLD > 2 ? starHeat(c) : 0) + giftMW(c);   // free power: the Dyson swarm, and the heat below (2.0)
    // the computer cuts what everything else uses; the AI draws its share of the spare power; batteries soak up the rest
    const fx = c.fx || compFx(c), ai = aiOfDomain(c);
    const base = (Math.max(0, P.need - (c.stopMW || 0)) + (c.trainMW || 0) + (c.carMW || 0) + dockMW(c)) * (1 - fx.power) + P.compMW;
    c.aiMW = 0;
    if (ai) c.aiMW = aiPowerDraw(c, aiState(ai).energy, P.solar * B.solar.gen * giftSun() + beamed, base, [
      [P.reactors * B.reactor.gen, P.reactors * F.reactor, c.res.uranium], [P.oilplants * B.oilplant.gen, P.oilplants * F.oilplant, c.res.oil],
      [P.burners * B.burner.gen, P.burners * CFG.power.burnerWood, c.res.wood]]);   // (1.86) only from plants that have fuel
    const batCap = (c.res.batteries || 0) * BATTERY.store, batRate = (c.res.batteries || 0) * BATTERY.rate;
    c.charge = Math.min(c.charge || 0, batCap);
    const charging = batCap - c.charge > 0.5 ? Math.min(batRate, (batCap - c.charge) / Math.max(dt, 1e-3)) : 0;
    let need = base + c.aiMW + charging, made = Math.min(need, P.solar * B.solar.gen * giftSun() + beamed);
    const burnFrom = (count, gen, perMax, stock) => {
      const max = count * gen;
      let out = Math.min(Math.max(0, need - made), max), use = max ? out / gen * (perMax) : 0;
      if (use * dt > Math.max(0, stock)) { const k = use ? Math.max(0, stock) / (use * dt) : 0; use *= k; out *= k; }
      made += out;
      return { use, max };
    };
    if (P.plants) prepareCooling(c);
    const rx = burnFrom(P.reactors, B.reactor.gen, F.reactor, c.res.uranium);
    const op = burnFrom(P.oilplants, B.oilplant.gen, F.oilplant, c.res.oil - c.fuel * dt);
    const bn = burnFrom(P.burners, B.burner.gen, CFG.power.burnerWood, c.res.wood);
    c.res.uranium -= rx.use * dt; c.fuel += op.use; c.res.wood -= bn.use * dt;
    need -= charging;                              // the batteries take what's left over, or cover a shortfall
    if (made >= need) c.charge = Math.min(batCap, c.charge + (made - need) * dt);
    else { const take = Math.min(need - made, batRate, c.charge / Math.max(dt, 1e-3)); made += take; c.charge -= take * dt; }
    made = Math.min(made, need);
    allocateWaterPower(c, made, need, 1 - fx.power);
    const cooling = P.plants ? spendCoolant(c, rx, dt) : 0;
    c.mw = { gen: made, max: P.solar * B.solar.gen * giftSun() + beamed + rx.max + op.max + bn.max, need, burn: bn.use };
    c.housing = c.capBase + P.capPow * c.sat + giftHomes(c);
    c.store = {};                                  // how much of each resource this domain can hold
    for (const r in CFG.storage) c.store[r] = (CFG.storage[r].base + CFG.storage[r].perCap * c.housing) * (r === 'wheat' && game.research.done.has('refrigeration') ? 1.5 : 1) + ((c.pw.store && c.pw.store[r]) || 0);   // granaries hold wheat for the winter; v104: every storage building its goods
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
    if (starving) { c.res.wheat = 0; if (c.people > c.foodCap && !WORLD) typeof tip === 'function' && tip('starve'); }
    c.cap = c.housing;
    if (starving && c.people > c.foodCap && !objActive()) {   // (2026-12-17) nobody starves while the first goals last        // the stores are empty: people drift down to what the fields feed
      c.growth = -Math.max(0.05, (c.people - c.foodCap) * WH.starveShrink);
      c.people = Math.max(c.foodCap, c.people + c.growth * dt);
      c.hungry = true;
    } else if (c.cap > 0 && c.people < c.cap && (c.prod.wheat >= eat || c.res.wheat > 0)) {
      // nobody goes hungry while there's wheat in store, even if the fields feed fewer than eat
      c.hungry = false;
      c.growth = (CFG.growthRate * c.people * (1 - c.people / c.cap) + CFG.growthBase) * (WORLD > 2 && WORLDS[WORLD].star && game.research.done.has('adapted') ? 1.5 : 1);   // (2.0: adapted colonists)
      if (c.prod.wheat >= eat) c.growth = Math.min(c.growth, (c.foodCap - c.people) * 0.5 + 0.05);   // no faster than the food allows
      c.growth *= realmGrowK(c);                    // (1.65) golden ages and harvest festivals
      c.people = Math.min(c.cap, c.people + Math.max(0, c.growth) * dt);
    } else if (c.people > c.cap + 0.5) {           // more people than the land in reach of its settlements can hold
      c.hungry = false;
      c.growth = -(c.people - c.cap) * CFG.settlement.shrink - 0.05;
      c.people = Math.max(c.cap, c.people + c.growth * dt);
    } else { c.growth = 0; c.hungry = false; }
    waterStep(c, dt);
    c.rates.water -= cooling;                              // v97: water on worlds without liquid water
    pop += c.people;
  }
  empireOil = game.countries.reduce((a, c) => a + (c.alive ? c.res.oil : 0), 0);
  game.population = pop;
  if (global && totalPop() > game.peakPop) game.peakPop = totalPop();
  if (global) stepTreaties();
  if (global) stationWater(dt);                    // v97: your space stations drink too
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
  stepRaze(dt); stepIdleFleet(dt); stepBridges(dt); if (global) { stepStyle(dt); checkVictory(); stepWins(dt); stepChronicle(); }
  stepRoadWorks();
  stepAIs(dt);
  stepCars(dt);
  stepSales();                                     // v104: goods your stores can't hold, sold to the nations
  if (global) { stepSpace(dt); stepColonyShips(dt); stepShipments(dt); stepDyson(dt); stepIPBMs(dt); stepMissions(); }
  stepBombers(dt);
  stepUniversity(dt); stepStanding(); stepFabs(dt); stepPads(dt); stepShuttlesGround(dt);   // the university; launch pads and reusable rockets on every world
  stepTerraform(dt);
  stepPlanetTerraform(dt);
  if (!WORLD) starStep(dt);                        // 2.0: planets that sleep, flares, nations among the stars (js/65)
  if (!WORLD) { brainStep(); brainKeep(); nationNukes(dt); }   // 2.0: the Brain, and nuclear weapons in other hands (js/70)
  if (!WORLD) visitsStep(dt);                      // 2.0: the twelve visitors (js/68)
  if (!WORLD) orbStep(dt);                         // 2.0: war between worlds (js/67)
  if (!WORLD) visStep(dt);                         // 2.0: comets, asteroids, tugs (js/64)
  skyStep(dt);                                     // 2.0: fighters and carriers (js/63)
  navyStep(dt);                                    // 2.0: warships and submarines (js/62)
  supplyStep(dt);                                  // 2.0: is the way behind the troops open? (js/61)
  for (const at of game.attacks) stepAttack(at, dt);
  for (const at of game.attacks) if (at.done) endAttack(at);
  game.attacks = game.attacks.filter(at => !at.done);
  for (const e of game.expeditions) stepExpedition(e, dt);
  game.expeditions = game.expeditions.filter(e => !e.done);
  BLAST.on = true;                                 // shells landing now share one recount (blastFlush)
  try { for (const m of game.missiles) { m.t += dt / m.dur; ironWallStep(m); if (m.done) continue; if (m.t >= 1) { m.done = true; explode(m.x1, m.y1, m); } else if (m.t > 0.45) tryIntercept(m); } }
  finally { blastFlush(); }
  for (const tr of game.tracers) tr.t += dt / 0.5;
  game.tracers = game.tracers.filter(tr => tr.t < 1);
  game.missiles = game.missiles.filter(m => !m.done);
  for (const b of game.blasts) b.t += dt / b.life;
  game.blasts = game.blasts.filter(b => b.t < 1);
  for (const sc of game.scorch) sc.t += dt / 45;
  game.scorch = game.scorch.filter(sc => sc.t < 1);
  aiTimer += dt; aiFireTimer += dt; supplyTimer += dt;
  if (roadsDirty && Math.abs(game.time - roadsAt) > 1) { const t0 = performance.now(); buildRoads(); game.roadMs = Math.max(game.roadMs || 0, performance.now() - t0); }   // at most once a second
  if (supplyTimer > 1) { supplyTimer = 0; dispatchSupplies(); shareNeeds(); stepDirect(1); stepReactorWater(); }
  if (aiFireTimer > 0.5) {
    aiFireTimer = 0; if (global) { aiFire(); yourMortars(); }
    for (const b of game.buildings) if (b.dmg && b.type !== 'fort') {     // damage mends slowly (fortresses need mending by soldiers), and a mending settlement holds more again
      b.dmg = Math.max(0, b.dmg - 0.5 / CFG.hp.repairSec);
      if (b.type === 'settlement') game.landDirty = true;
    }
  }
  if (aiTimer > CFG.ai.think / Math.max(1, MODE().think)) { aiTimer = 0; if (global && !mpGuest()) for (const n of game.nations) if (!n.human && Math.random() < MODE().think) aiThink(n); }   // easy nations think half as often; hard ones more often
  if (global) stepNationsWorld(dt);
  if (global) tidyStep(dt);                        // (1.83) smooth borders: spikes, holes and scraps
  if (global) pocketStep(dt);                      // (1.62) small cut-off pockets of land pass to the enemy around them
  if (global) for (const n of game.nations) {
    if (!n.alive) continue;
    if (ROOM && n.human) continue;
    // AI nations mine iron (the tiles their camps work, plus a trickle) into the same kind of capped store as yours
    const have = n.iron ?? CFG.iron.aiStart, cap = n.ironCap || CFG.storage.iron.base;
    n.ironRate = (n.ironTiles || 0) * CFG.prodPerTile.iron + CFG.iron.aiTrickle;
    n.iron = Math.max(have, Math.min(cap, have + n.ironRate * dt));
    aiResearch(n, dt);
    aiTrain(n, dt);
    // their other goods (what they can trade): a little a second for each tile they own, up to what they can store
    const S = n.stock || (n.stock = resBox()), scap = 200 + n.tiles * 0.5;
    // A caretaker must not discard an empire's existing stores to fit the smaller AI cap.
    const keep = n.caretaker ? { ...S } : null;
    S.wood = Math.min(scap, S.wood + n.tiles * 0.0012 * dt); S.stone = Math.min(scap, S.stone + n.tiles * 0.001 * dt);
    S.wheat = Math.min(scap, S.wheat + n.tiles * 0.0012 * dt * (WORLD ? 1 : nationWheat(n)));   // (the seasons reap for them too)
    if (n.R.has("petroleum")) S.oil = Math.min(scap * 0.5, S.oil + n.tiles * 0.0003 * dt);
    if (n.R.has('fission')) S.uranium = Math.min(60, S.uranium + n.tiles * 0.00004 * dt);
    S.gold = Math.min(scap * 0.6, (S.gold || 0) + n.tiles * 0.0002 * dt * natGrowK(n));   // their treasury (1.65: more in a golden age)
    if (n.R.has('electronics')) { S.silicon = Math.min(60, (S.silicon || 0) + n.tiles * 0.00002 * dt); S.cobalt = Math.min(50, (S.cobalt || 0) + n.tiles * 0.000015 * dt); }
    if (keep) for (const k of RESOURCES) if (keep[k] > S[k]) S[k] = keep[k];
    // on Hard and Murder, an advanced nation runs its own central computer (and in time an AI)
    n.comp = MODE().smart ? ['computing', 'mccs', 'qca', 'cais'].filter(t => n.R.has(t)).length : 0;
    // and regrow toward their capacity
    if (!(n.people > 0)) n.people = 0;               // never below zero (a nuked or emptied nation)
    if (n.people >= n.cap || n.cap <= 0) { n.growth = 0; n.people = Math.min(n.people, Math.max(0, n.cap)); continue; }
    n.growth = (CFG.growthRate * n.people * (1 - n.people / n.cap) + CFG.growthBase) * CFG.ai.growth * natGrowK(n);   // (1.65: a golden age)
    n.people = Math.min(n.cap, n.people + n.growth * dt);
  }
  for (const c of game.countries) { c.nLinks = 0; c.trainMW = 0; c.nCars = 0; }
  for (const v of game.cars) { const C2 = game.countries[v.country]; if (C2) C2.nCars++; }
  for (const L of game.links) {
    const A = countryAt(L.a), B = countryAt(L.b);
    if (A && B && A !== B && !L.direct) { A.nLinks++; B.nLinks++; }   // (2026-12-17: not a direct sailing)
  }
  for (const L of game.links) {
    const A = countryAt(L.a), B = countryAt(L.b);
    if (L.kind === 'rail' && stepRailWork(L, dt)) continue;
    if (!L.out) L.out = { a: emptyBox(), b: emptyBox() };   // out.a: waiting at end a for b; out.b the other way
    if (!L.owe) L.owe = { a: emptyBox(), b: emptyBox() };   // owe: set aside at home, not yet trucked out to the hub
    if (A && !A.nCars) for (const r of CARGO_RES) if (L.owe.a[r]) { L.out.a[r] += L.owe.a[r]; L.owe.a[r] = 0; }
    if (B && !B.nCars) for (const r of CARGO_RES) if (L.owe.b[r]) { L.out.b[r] += L.owe.b[r]; L.owe.b[r] = 0; }
    if (!L.req) L.req = { a: [], b: [] };
    if (!L.ships) L.ships = [];
    if (A && B && A !== B && !L.direct) {          // (2026-12-17: a direct sailing carries what is sent, it doesn't share the two ends' output)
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
        if (V.tier < 0 || V.stalled) {
          const t = trainTier(from, V.tier, V.paid ?? 0);
          if (t < 0) { V.stalled = true; continue; }
          // Fuel returned before work began. Release the pickup and refund staged parts.
          delete V.porter;
          if (V.parts) { storeIn(from, V.parts); delete V.parts; delete V.fieldGoal; }
          V.tier = t;
          V.stalled = false;
        }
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
      if ((V.dwell > 0 || V.held > 0 || V.t <= 0 || V.t >= end) && navLinkHeld(L)) continue;   // 2.0: the port is closed by enemy warships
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
  if (MP.role) return;
  if (!game.debug) return askCreative();
  showModal('<div class="md-title">Switch creative mode off?</div><div class="md-body">Keep this map: your stock goes back to what it was before you switched creative mode on (technologies you have stay researched). Or start a new map without it.</div>',
    [{ label: 'Off, keep this map', cls: 'go', act: debugOff }, { label: 'Off, and start a new map', cls: 'danger', act: () => newGame(game.gmode) }, { label: 'Keep it on', act: () => {} }]);
}
// creative mode on (after the warning): infinite stock, every technology
function debugOn() {
  if (MP.role) return;
  if (game.debug) return;
  {
    game.debug = true;
    // remember every domain's stock (on every world), to put it back when creative mode is switched off
    game.debugSnap = {};
    forWorlds(() => { game.debugSnap[WORLD] = game.countries.filter(c => c.alive).map(c => [c.id, { ...c.res }]); });
    for (const t of CFG.techs) if (!game.research.done.has(t.id)) completeTech(t.id, true);   // every technology, at once
    game.research.cur = null; game.research.pts = 0; game.research.q = []; game.research.head = {};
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
const SAVE_T = { ms: 0, at: 0 };                 // (1.57) how long the last save took, and when
function saveGame() {
  if (noSave || !game.started || game.over || CUT.on) return;
  const was = WORLD, t0 = performance.now();
  try {
    useWorld(0);
    const data = worldSave();
    if (ROOM) data.roomState = roomState();
    data.worlds = WORLDS.map(P => (P.star ? starSaveOf(P.id) : P.id && worldData[P.id] ? onWorld(P.id, worldSave) : null));
    if (was !== 0 && camOf[0]) data.cam = camOf[0];   // the view saved is home's
    useWorld(was);
    if (!tabOwnsSave()) return;                    // another copy of this game has the save now
    const json = JSON.stringify(data);
    if (json.length < SAVE_PACK_AT) { try { localStorage.setItem(SAVE_KEY, json); } catch (e) { localStorage.setItem(SAVE_KEY, packSave(json)); } }   // (1.57) too big for the storage as it is: packed
    else localStorage.setItem(SAVE_KEY, packSave(json));
    game.savedAt = game.time;
    SAVE_T.ms = performance.now() - t0; SAVE_T.at = performance.now();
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
      v: SAVE_V, seed: SEED, savedAt: Date.now(), options:worldOptions, aiPair:game.aiPair, simState:game.simState, gmode: game.gmode, time: game.time, active: game.active, peakPop: game.peakPop,
      battleTarget: !MP.role ? game.battle?.n : undefined, sendPct: game.sendPct, troopPct: game.troopPct, recruit: game.recruit, warhead: game.warhead, debug: !!game.debug, debugSnap: game.debugSnap || null,
      connects: game.connects.map(c => (c.lanes > 1 ? [c.a, c.b, packLine(c), c.pick ? 1 : 0, c.lanes] : c.pick ? [c.a, c.b, packLine(c), 1] : [c.a, c.b, packLine(c)])),   // (lanes saved since 2026-11-29: they were lost on reload)
      walls: game.walls.map(w => [w.a, w.b, packLine(w), { dmg: w.dmg || 0, up: w.up || null, stock: w.stock || 0, gaps: w.gaps || null }]),
      roads: roads.map(r => ({ k: r.key, s: r.side, a: r.a, b: r.b, c: r.cut ?? null, p: packLine(r), ...(roadWorks(r) ? { w: Math.round(r.works - game.time) } : {}), ...(r.len0 != null ? { l0: Math.round(r.len0 * 10) / 10 } : {}), ...(r.lanes > 1 ? { n: r.lanes } : {}) })),
      bridges: game.bridges.filter(br => !br.closing).map(br => [br.s, br.b, br.len, br.tiles, br.up ? 1 : 0]),
      research: { done: [...game.research.done], cur: game.research.cur, pts: game.research.pts, q: game.research.q || [], got: game.research.got || {}, head: game.research.head || {}, manual: !!game.research.manual }, raiders: WORLD ? undefined : game.raiders || [], raidX: WORLD ? undefined : game.raidX || null, raidNext: WORLD ? undefined : game.raidNext || 0, protect: WORLD ? undefined : game.protect || [], tribs: WORLD ? undefined : game.tribs || [], hidden: WORLD ? undefined : game.hidden || [], promises: WORLD ? undefined : { peaceWith: game.peaceWith || {}, noTradeP: game.noTradeP || {}, backoffN: game.backoffN || {} }, style: game.style || null, mus: WORLD ? undefined : game.mus || null, evlog: WORLD ? undefined : game.evlog || [], tips: WORLD ? undefined : game.tips || null, reveal: WORLD ? undefined : game.reveal || null, obj: WORLD ? undefined : game.obj || null, more: WORLD ? undefined : game.more || null, evNew: WORLD ? undefined : game.evNew || 0, cutState: game.cutState || null, aliens: WORLD ? undefined : alSaveObj(), noRoad: game.noRoad || [], sellX: WORLD ? undefined : game.sellX || {},
      wv: WORLD ? undefined : 1,                   // (v97: saved after water came in)
      clim: WORLD ? undefined : climSaveObj(), climMap: WORLD ? undefined : CLIM_NEW ? 1 : 0, volcMap: WORLD ? undefined : VOLC_NEW ? 1 : 0, dumbMap: WORLD ? undefined : DUMB_NEW ? 1 : 0,
      countries: game.countries.map(c => {
        const res = {};
        for (const r of RESOURCES) res[r] = c.res[r] + back[c.id][r];
        return { short: c.short, full: c.full, tier: c.tier, alive: c.alive, mergedInto: c.mergedInto, hex: c.hex, sign: c.sign, people: c.people + back[c.id].people, res, chip: c.chip || null, wg: c.wg ? 1 : undefined, sale: c.sale && boxSum(c.sale) >= 0.5 ? c.sale : undefined, rm: c.realm || undefined };   // (rm: 1.65, the people's mood)
      }),
      far: WORLD ? undefined : farSave(),          // 2.0 (js/65)
      visits: WORLD ? undefined : visitSave(),     // 2.0 (js/68)
      orb: WORLD ? undefined : orbSave(),          // 2.0 (js/67)
      vis: WORLD ? undefined : visSave(),          // 2.0 (js/64)
      navy: WORLD ? undefined : navSave(),         // 2.0 (js/62)
      realm: WORLD ? undefined : game.realm || null,   // (1.65) the realm's events (with the home world)
      dip: { op: game.dip.op, wars: [...game.dip.wars] }, treaties: game.treaties, standing: game.standing || [], standSeq: game.standSeq || 0, standAuto: game.standAuto !== false, standAsk: game.standAsk || 'ask', alliances: game.alliances, autoDefend: game.autoDefend, fallback: !!game.fallback, mpNid: game.mpNid ?? null,
      nations: game.nations.map(n => ({ people: n.people, alive: n.alive, hostile: !!n.hostile, iron: n.iron ?? CFG.iron.aiStart, stock: n.stock,
        units: n.units + n._back, R: [...n.R], rpts: n.rpts, pers: n.pers, lastRaid: n.lastRaid ?? null, outposts: n.outposts || null, trades: n.trades || null, king: n.king || undefined, proj: n.proj || undefined, war0: n.war0 || null, engaged: !!n.engaged, kp: n.knowsP ? 1 : 0, pa: n.peaceAt || undefined, nk: n.nk || undefined })),
      buildings: game.buildings.map(b => ({ i: b.i, t: b.type, ...(b.pl >= 1 ? { pl: Math.floor(b.pl) } : {}), ...(b.yard && b.yard.length ? { yd: b.yard.map(Y => [Y.k, Math.round(Y.t)]) } : {}), ...(b.rk ? { rk: 1 } : {}), ready: b.ready || 0, units: (b.units || 0) + (homeUnits.get(b.i) || 0), oil: b.oil || 0, gl: b.gl != null ? b.gl : undefined, cool: b.cool || undefined, gr: GROUND_ART[b.type] ? [b.gp ?? null, b.gsrc || null, Math.round(b.ear || 0), b.finds || 0, b.grown ?? 1, b.veins ?? null] : undefined,
        buf: b.buf && boxSum(b.buf) >= 0.5 ? b.buf : null, why: b.why || undefined, when: b.why ? b.when : undefined, lvl: b.lvl || undefined, ai: b.ai ? { ...b.ai, asked: 0 } : undefined, inv: b.type === 'settlement' && b.inv ? Object.fromEntries(Object.entries(b.inv).map(([r, v]) => [r, Math.round(v * 10) / 10])) : undefined,
        fab: b.type === 'rocketfab' && b.fab ? { kind: b.fab.kind, q: b.fab.q, cur: b.fab.cur, t: b.fab.t, st: b.fab.st + game.cars.filter(v => v.job && v.job.type === 'rocketHaul' && v.job.fab === b.i).length } : undefined,
        sp: b.type === 'pad' ? { rocket: b.rocket ? b.rocket.fuel : null, made: b.made || 0, ...(b.pst ? { pf: [Math.round(b.pst.rfuel), Math.round(b.pst.oil)] } : {}) } : undefined,
        site: b.site ? { type: b.site.type, need: b.site.need, country: b.site.country, cost: b.site.cost, shipIn: b.site.shipIn, imp: b.site.imp, ...(b.site.repair ? { repair: true } : {}) } : null, raze: b.raze ? { abort: b.raze.abort, keep: b.raze.keep, stage: b.raze.stage, t: b.raze.t, T: b.raze.T } : undefined,
        field: b.field != null && deposits[b.field] ? deposits[b.field].tiles : null, sow: b.toSow && b.toSow.length ? b.toSow : undefined })),
      shipments: game.shipments.map(S => ({ res: S.res, to: S.to, w: S.w, troops: S.troops, on: S.on, ...(S.pay ? { pay: S.pay } : {}) })),
      // (a load in a hauler's hands is saved as goods waiting with no yard: on loading it goes straight on to where it was headed)
      hubJobs: [...game.hubJobs.filter(H => !H.done).map(H => ({ c: H.c, at: H.at, res: H.res, then: H.then })), ...(mpLiveSave ? [] : game.cars.filter(inHand).map(v => ({ c: v.country, at: -1, res: v.cargo, then: v.job.type === 'impSite' ? { type: 'site', site: v.job.site, imp: true } : v.job.then })))], idleFleet: game.idleFleet || [],
      links: game.links.map(L => ({ kind: L.kind, a: L.a, b: L.b, path: L.path, out: L.out || null, req: L.req || null, owe: L.owe || null, ...(L.direct ? { direct: 1, home: L.home, idle: L.idle || 0 } : {}),
        ships: (L.ships || []).map(V => ({ kind: V.kind, tier: V.tier, paid: V.paid, ...(V.stalled ? { stalled: true } : {}), ...(V.parts ? { parts: V.parts, fieldGoal: V.fieldGoal, refit: V.refit } : {}), t: V.t, dir: V.dir, cargo: V.cargo || null, to: V.to ?? -1 })) })),
      cars: game.cars.map(v => ({ c: v.country, tier: v.tier, x: v.x, y: v.y, ...(v.space ? { sp: 1 } : {}), ...(v.call ? { call: { to: v.call.to, c: v.call.c, w: v.call.w || 0 } } : {}) })), fleetTarget: game.fleetTarget, tv: 2,
      space: {                                     // what's in orbit stays there; anything mid-flight comes home
        counts: [rocketCount, stationCount, shuttleId],
        flights: game.flights.filter(f => !f.done && f.orbit).map(f => ({ ...f, trail: f.trail.slice(-60) })),
        orbitals: game.orbitals,
        shuttles: game.shuttles.map(sh => ({ id: sh.id, w: sh.state === 'fly' || sh.state === 'orbit' ? sh.launchW ?? sh.w : sh.w, c: sh.c, pad: sh.state === 'fly' || sh.state === 'orbit' ? sh.launchAt ?? sh.pad : sh.pad, fuel: sh.state === 'docked' || sh.state === 'aside' || sh.state === 'stored' ? sh.fuel : 0, runs: sh.runs, cargo: sh.sale ? Object.fromEntries(RESOURCES.map(r => [r, ((sh.cargo || {})[r] || 0) + (sh.sale[r] || 0)]).filter(e => e[1] > 0)) : sh.cargo, ...(sh.mk ? { mk: sh.mk } : {}), ...(sh.state === 'aside' ? { aside: sh.asideSeen ? 2 : 1 } : {}), ...(sh.state === 'stored' ? { sto: 1 } : {}), ...((sh.state === 'landed' || sh.state === 'tow') && sh.w === (sh.launchW ?? sh.w) ? { gr: 1, at: sh.at } : {}) })),
        returning: game.supplyRuns.map(r => r.cargo),
        colonyShips: game.colonyShips, dyson: game.dyson, warp: game.warp ? { ...game.warp, busy: null } : null, troopFlights: game.troopFlights, orders: game.stationOrders, shipIns: game.shipIns.map(o => ({ ...o, sh: null })),
        mq: mqAll().map(m => ({ ...m, sh: undefined, as: undefined, asT: undefined })), mqSeq: game.mqSeq || 0,   // the launch missions (2026-12-02)
        fabOff: game.fabOffW || {}, uniOff: game.uniOff ? 1 : 0, autoUp: game.autoUp || {},
      },
      runs, cam: { x: cam.x, y: cam.y, zoom: cam.zoom },
      fog: fogSave(), fogV: WORLD ? undefined : 1, known: WORLD ? undefined : knownList(), fogT0: WORLD ? undefined : game.fogT0 ?? null,   // exploring (v94)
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
  pocketAll = true;                                // (1.62) the first pocket check after a load looks at the whole map
  landVer++;
  if (!WORLD) { FOG_LEGACY = !sv.fogV; game.known = sv.fogV ? (sv.known || {}) : null; game.fogT0 = sv.fogT0 ?? null; game.explorers = []; }   // exploring (v94)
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
    if (sc.sale) c.sale = sc.sale;                 // v104: goods waiting to be sold
    if (sc.rm) c.realm = sc.rm;                   // (1.65) the people's mood and what is under way
    if (sc.wg) c.wg = 1;                           // its first water was given (v97)
  }
  // a chain of merges that goes round in a circle (an older save) is cut: those territories simply stay gone
  for (const c of game.countries) { const seen = new Set(); let d = c; while (d && !d.alive && d.mergedInto >= 0) { if (seen.has(d.id)) { d.mergedInto = -1; break; } seen.add(d.id); d = game.countries[d.mergedInto]; } }
  const home = WORLD === 0;                        // research, nations, diplomacy and space are loaded once, with home
  if (home) game.nations.forEach((n, k) => {
    const sn = sv.nations[k];
    if (!sn) return;
    Object.assign(n, { people: sn.people, alive: sn.alive, hostile: !!sn.hostile, units: sn.units || 0, rpts: sn.rpts || 0, lastRaid: sn.lastRaid ?? undefined });
    if (sn.iron != null) n.iron = sn.iron;
    if (sn.R) n.R = techMigrate(new Set(sn.R), !sv.wv);
    if (sn.pers) n.pers = sn.pers;
    if (sn.stock) n.stock = sn.stock;
    if (sn.outposts) n.outposts = sn.outposts;
    n.nk = sn.nk || null;                          // 2.0 (js/70)
    if (sn.trades) n.trades = sn.trades;
    n.king = sn.king || null; n.proj = sn.proj || 0;   // (1.82) its king; how far its great work is
    if (sn.war0) n.war0 = sn.war0;
    n.peaceAt = sn.pa || {};                       // (1.83) with whom it made peace, and when: the truce
    n.engaged = !!sn.engaged;
    n.knowsP = sn.kp == null ? !sv.fogV : !!sn.kp;   // (older saves: every nation knows you, v94)
  });
  const RS = sv.research || {};
  if (home) game.more = sv.more || {};           // (1.81) the university goal, and what later parts keep
  if (home) farLoad(sv.far);                       // 2.0: the worlds of other stars join the list first (js/65)
  if (home) visitLoad(sv.visits);                  // 2.0 (js/68)
  if (home) orbLoad(sv.orb);                       // 2.0 (js/67)
  if (home) visLoad(sv.vis);                       // 2.0: the sky's visitors (js/64)
  if (home) navLoad(sv.navy);                      // 2.0: the fleets (js/62)
  if (home) game.realm = sv.realm || null;      // (1.65) the realm's events
  if (home) { game.research.done = techMigrate(new Set(RS.done || []), !sv.wv); game.research.cur = RS.cur || null; game.research.pts = RS.pts || 0; game.research.q = (RS.q || []).filter(id => TECH[id] && !game.research.done.has(id)); game.research.got = RS.got || {}; game.research.head = RS.head || {}; game.research.manual = !!RS.manual; game.raiders = sv.raiders || []; game.raidX = sv.raidX || null; game.raidNext = sv.raidNext || 0; game.protect = sv.protect || []; game.tribs = sv.tribs || []; game.hidden = sv.hidden || []; { const Pr = sv.promises || {}; game.peaceWith = Pr.peaceWith || {}; game.noTradeP = Pr.noTradeP || {}; game.backoffN = Pr.backoffN || {}; } game.style = sv.style || { out: {}, hungry: 0, lost: 0 }; game.mus = sv.mus || (sv.time > 600 ? { start: 1 } : {}); game.evlog = sv.evlog || []; game.evNew = sv.evNew || 0; game.tips = sv.tips || (sv.evlog ? {} : { warn: 1, starve: 1, raid: 1, war: 1, fallen: 1, disaster: 1, strike: 1, thirst: 1 }); /* (2026-12-16) first-time tips: an older game has seen them all */ game.reveal = sv.reveal || null; game.obj = sv.obj || null; /* (2026-12-17) an older game sees everything */ game.cutState = sv.cutState || null; alLoadObj(sv.aliens); game.noRoad = sv.noRoad || []; game.sellX = sv.sellX || {}; }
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
    if (sb.rk) b.rk = 1;                          // (1.67) a colony founded by a hand-flown rocket: the rocket is its tower
    if (sb.gl != null) b.gl = sb.gl;
    if (sb.pl) b.pl = sb.pl;
    if (sb.yd) b.yard = sb.yd.map(Y => ({ k: Y[0], t: Y[1] }));   // 2.0 (js/62)
    if (sb.gr) { if (sb.gr[0] != null) b.gp = sb.gr[0]; if (sb.gr[1]) b.gsrc = sb.gr[1]; b.ear = sb.gr[2]; b.finds = sb.gr[3]; b.grown = sb.gr[4]; if (sb.gr[5] != null) b.veins = sb.gr[5]; }   // 2.0 (js/60)
    if (sb.cool) b.cool = sb.cool;                 // (2026-12-17) an inland reactor's cooling water
    if (sb.why) { b.why = sb.why; b.when = sb.when; }   // (1.65) a statue: why the people raised it               // a fortress of the C.A.I.S.'s border line
    if (sb.ai) b.ai = sb.ai;
    if (sb.fab) b.fab = { kind: sb.fab.kind || 'oneway', q: sb.fab.q || [], cur: sb.fab.cur || null, t: sb.fab.t || 0, st: sb.fab.st || 0 };
    if (sb.sp && sb.sp.pf) b.pst = { rfuel: sb.sp.pf[0] || 0, oil: sb.sp.pf[1] || 0 };   // the pad's own fuel store (v97)
    else if (sb.t === 'pad' && !sb.site) b.pst = { rfuel: CFG.rocket.storeFuel, oil: CFG.rocket.storeOil };   // a pad from before v97 starts full, so nothing stalls (AI's choice)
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
    Object.assign(game, { aiPair:validPair(sv.aiPair), simState:sv.simState == null ? SEED : sv.simState >>> 0, debugSnap: sv.debugSnap || null, murderSet: true, gmode: MODES[sv.gmode] ? sv.gmode : 'normal', debug: !!sv.debug, time: sv.time, peakPop: sv.peakPop, sendPct: sv.sendPct || 25, troopPct: sv.troopPct || 50, recruit: sv.recruit !== false, warhead: sv.warhead || 'conventional' });
    if (!MP.role) game.battle = !params.has('shared') && Number.isInteger(sv.battleTarget) ? { n: sv.battleTarget } : null;
    game.troopPct = game.sendPct; setPct(game.sendPct);   // (1.55: one Send per tap share for people and troops)
    game.dip = { op: (sv.dip && sv.dip.op) || {}, wars: new Set((sv.dip && sv.dip.wars) || []) }; game.treaties = sv.treaties || []; game.standing = sv.standing || []; game.standAuto = sv.standAuto !== false; game.standAsk = sv.standAsk === 'never' ? 'never' : 'ask'; for (const o of game.standing) o.asked = false;   // (1.55) game.standSeq = sv.standSeq || 0;
    game.alliances = sv.alliances || []; game.autoDefend = sv.autoDefend !== false; game.fallback = !!sv.fallback; game.mpNid = sv.mpNid ?? null;
    if (MP_KEEP_CLIM) climRemote(sv.clim);         // (1.61) the friend's update with the climate's land changes as they were: only its clock and weather (replaying them repainted every world)
    else climLoadObj(sv.clim);                     // the climate: its clock, disasters under way, the land it changed (2026-12-02)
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
    game.shuttles = (SP.shuttles || []).map(sh => ({ ...sh, w: sh.w || 0, c: sh.c ?? sh.home ?? 0, at: sh.gr ? sh.at : sh.pad, state: sh.sto ? 'stored' : sh.aside ? 'aside' : sh.gr ? 'landed' : 'docked', upDone: !!sh.sto, asideSeen: sh.aside === 2, cargo: sh.cargo || {}, people: 0, plan: [], since: 0 }));
    for (const cargo of SP.returning || []) { const st = game.orbitals[0]; if (st && st.nation == null) unloadStation(st, cargo, cargo.people); }
    game.colonyShips = SP.colonyShips || []; game.stationOrders = SP.orders || [];
    game.shipIns = SP.shipIns || []; shipInId = game.shipIns.reduce((m, o) => Math.max(m, o.id), 0);
    game.dyson = SP.dyson || null; game.warp = SP.warp || null; game.troopFlights = SP.troopFlights || []; game.bombers = []; game.ipbms = [];
    game.mq = SP.mq || []; game.mqSeq = SP.mqSeq || game.mq.reduce((t, m) => Math.max(t, m.id || 0), 0); game.mqSkip = {}; game.fabOffW = SP.fabOff || {}; game.uniOff = !!SP.uniOff; game.autoUp = SP.autoUp || {}; game.mqLast = {};
    scanNationTiles();
  }
  for (const m of mqLegacy.splice(0)) { m.id = game.mqSeq = (game.mqSeq || 0) + 1; mqAll().push(m); }   // (older saves: the pads' job lists)
  if (home) buildFronts();                         // the nations' fronts are on the home map (another world's load must not wipe them)
  recomputeNetwork();
  if (picsWanted(WORLD)) paintPictures();         // wheat fields and (if known) oil; who holds what (1.57: only for a world that will be seen)
  else putPicturesAway();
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
  for (const b of game.buildings) { b.claim = 0; b.supplying = false; b.fueler = null; }
  game.fog = fogLoad(sv.fog);                       // exploring (v94): an older save's worlds you were on are fully explored
  if (home && !game.known) { game.known = {}; for (const n of game.nations) game.known[n.id] = 1; }   // (and every nation known)
  if (sv.cam && home) Object.assign(cam, sv.cam);
  game.savedAt = game.time;
  if (home) (sv.worlds || []).forEach((sw, w) => { if (sw && WORLDS[w]) { if (WORLDS[w].star) return starLoadOf(w, sw); if (!worldGenerated(w)) genWorld(w); onWorld(w, () => loadGame(sw)); } });
}
function newGame(mode,pair='',options='') {
  noSave = true;
  try { sessionStorage.setItem(TITLE.newKey, '1'); localStorage.removeItem(TITLE.hostKey); } catch (e) { /* private mode */ }   // (2026-12-16) the new world opens with the opening; it is no hosted game                                   // don't let the unload autosave bring the old game back
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked: nothing to clear */ }
  const q = options || pair || (mode && mode !== 'normal') ? '?mode=' + mode + aiQuery(pair)+options : '';
  if (location.search === q) location.reload(); else location.search = q;   // the same address again: reload, or nothing would happen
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
  return (S.wars || 0) * 1 + (S.betray || 0) * 3 + (S.missiles || 0) * 0.5 + (S.nukes || 0) * 3 + (S.hnukes || 0) * 6;   // (a hydrogen bomb: as 3 nukes)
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
  if (worldOptions.goal==='orbit' && game.orbitals.some(st=>!st.dead && st.nation==null)) {
    S.won=game.time;
    notify('🏆 Space race won','Your first station is in orbit. Keep exploring!');
    cheer({ icon: '🛰', title: 'Space race won!', text: 'Your first station is in orbit.', secs: 6 });
    return;
  }
  if (game.nations.some(n => n.alive && n.tiles > 0)) return;
  S.won = game.time;
  winBy('conquest');                               // (1.82, owner) the great window (js/56-council.js)
}
