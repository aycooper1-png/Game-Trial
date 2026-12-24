'use strict';
// Game Trial · js/40-water.js · Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them.
// Part 40 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-07: "introduce water as an additional resource for survival on planets or moons without liquid water. On
// planets with liquid water, the inventory will show '-- --' as its value. When supplying other worlds, porters can put
// water in the rockets inventory by acquiring it from the closest or most easily accessible body of water to them. Water
// will be consumed based on the amount of people and porters (automatic trucks don't consume water) ... building the
// closed loop water recycling in that settlement can reduce water consumption to almost nothing for a certain number of
// people ... Polar icecaps can be harvested for water." Answers: the Moon is dry, Aries until it is 85% terraformed (owner's
// change; first 40%, when it gets Earth's weather), space stations too; out of water it goes like hunger, but faster; colonies already there get
// 25 minutes of water. And: "rocket fuel should be a resource that must be transported ... the launch pad should have an
// inventory that stores fuel of either kind. The rockets fuel the same way once they are on the pad, but the pad has to
// have fuel." The numbers are in CFG.water and CFG.rocket (AI's, but the 25 minutes).
const WT = CFG.water;
// does world w have liquid water (home always; Aries once terraformed past WET_ARIES; the Moon never). Owner, 2026-12-07:
// "I want it to be 85% terraformed before not having to look at the water resource anymore and not having to have it
// transported" (was 40%, when Aries gets Earth's weather; the weather still turns at 40%)
const WET_ARIES = 0.85;
const worldWet = w => w === 0 || (w === 2 && terraFrac(2) > WET_ARIES) || starWet(w) || starWater();   // (2.0: js/65)
// a hauler with a driver (or a porter on foot) drinks; a self-driving one doesn't
const drinks = v => tierOf(v).id !== 'autohauler';
// Use the highest known milestone even if the branches were researched out of order.
function waterRecovery() {
  const R = game.research.done;
  if (!R.has('waterloop')) return 0;
  return R.has('dyson') ? .9999 : R.has('casimir') ? .999 : R.has('qca') ? .995 : R.has('terraform') ? .99 : WT.recycled;
}
const recyclingPercent = () => +(100 * waterRecovery()).toFixed(2);

// Rebuild only with the territory's building list. A buried line can cross roads and buildings.
// Range is the distance between centres. Both right-angle routes have the same length.
function connectCoolant(P) {
  for (const b of P.plants) {
    b.pipe = null;
    if (!WORLD || !P.loops) continue;
    const [x,y] = tileCenter(b.i);
    let best = RWATER.range ** 2;
    for (const q of P.loops) {
      const [u,v] = tileCenter(q.i), d = (x-u)**2 + (y-v)**2;
      if (d > best || (d === best && b.pipe && q.i > b.pipe.source)) continue;
      best = d;
      b.pipe = { source:q.i, pts:[[u,v],[x,v],[x,y]] };
    }
  }
}
// A ten-second supply supports full output. Supply efficient loops first, sharing proportionally
// within each group, leaving a short drinking reserve and never requiring a whole truckload.
function prepareCooling(c) {
  const P = c.pw, dry = !worldWet(WORLD);
  P.reactors = 0;
  P.shortCooling = false;
  let draw = 0, linked = 0;
  for (const b of P.plants) {
    b.output = b.coolUse = b.capacity = 0;
    b.coolRate = b.zapped > game.time || !needsCool(b) ? 0 : RWATER.use * (b.pipe ? RWATER.loss : 1);
    if (dry) {
      const demand = Math.max(0, b.coolRate * 10 - (b.cool || 0));
      if (b.pipe) linked += demand;
      else draw += demand;
    }
  }
  const available = dry ? Math.max(0,(c.res.water || 0) - (c.wUse || 0) * 10) : 0;
  const loopShare = linked ? Math.min(1,available / linked) : 0;
  const otherShare = draw ? Math.min(1,Math.max(0,available-linked) / draw) : 0;
  for (const b of P.plants) {
    if (b.zapped > game.time) continue;
    const share = b.pipe ? loopShare : otherShare;
    const full = b.coolRate * 10, tank = b.cool || 0;
    const f = full ? Math.min(1,tank / full + Math.max(0,1-tank/full)*share) : 1;
    b.capacity = RWATER.dry + (1-RWATER.dry)*f;
    if (f < 1) P.shortCooling = true;
    P.reactors += b.capacity;
  }
}
// Only the output above the dry baseline consumes water. Idle plants and empty
// uranium stores cannot drain a colony. Tank water is used before colony stock.
function spendCoolant(c,rx,dt) {
  const load = rx.max ? rx.use / (CFG.fuel.reactor * c.pw.reactors) : 0;
  let spent = 0;
  for (const b of c.pw.plants) {
    b.output = b.capacity * CFG.buildings.reactor.gen * load;
    b.coolUse = b.coolRate * Math.max(0,b.capacity - RWATER.dry) / (1-RWATER.dry) * load;
    const amount = b.coolUse * dt, tank = b.cool || 0;
    b.cool = Math.max(0,tank - amount);
    if (!worldWet(WORLD)) spent += Math.max(0,amount - tank);
  }
  if (spent) c.res.water = Math.max(0,c.res.water-spent);
  return dt ? spent/dt : 0;
}
function allocateWaterPower(c,made,need,discount) {
  c.waterSat = c.sat = need > 0 ? Math.min(1,made/need) : 1;
  if (!c.pw.shortCooling || !c.waterMW || made >= need || !made) return;
  const water = Math.min(need,c.waterMW*discount);
  if (!water || water >= need) return;
  // Keep a share for the rest of the colony, including electric haulers.
  const first = Math.min(water,Math.max(water*c.sat,made*.8));
  c.waterSat = first/water;
  c.sat = (made-first)/(need-water);
}
function drawCoolantPipes(z) {
  ctx.save();
  ctx.lineJoin = 'miter';
  for (const c of game.countries) {
    if (!c.alive || !c.pw.plants) continue;
    for (const b of c.pw.plants) {
      if (!b.pipe) continue;
      const [[x,y],,[u,v]] = b.pipe.pts;
      if (Math.max(x,u)<VIEW.x0-1 || Math.min(x,u)>VIEW.x1+1 || Math.max(y,v)<VIEW.y0-1 || Math.min(y,v)>VIEW.y1+1) continue;
      ctx.beginPath();
      ctx.moveTo(...toScreen(x,y)); ctx.lineTo(...toScreen(u,y)); ctx.lineTo(...toScreen(u,v));
      ctx.strokeStyle='#143047'; ctx.lineWidth=Math.max(2.4,z*.29); ctx.stroke();
      ctx.strokeStyle=b.capacity>RWATER.dry?'#43bef6':'#658aa6'; ctx.lineWidth=Math.max(1.25,z*.16); ctx.stroke();
      if (z>=7 && b.coolUse>0) {
        ctx.setLineDash([z*.36,z*.92]); ctx.lineDashOffset=-game.time*z;
        ctx.strokeStyle='#d4ffff'; ctx.lineWidth=Math.max(1,z*.08); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
  ctx.restore();
}

// how many people one territory's water recyclers look after (on full power)
function recyclersCover(c) {
  return (c.pw.loops?.length || 0) * CFG.buildings.recycler.covers * (c.waterSat ?? c.sat ?? 1);
}
// the water a territory drinks a second, and how much of it the recyclers save
let wDrv = null, wDrvKey = '';
function waterUse(c) {
  const key = WORLD + ':' + game.time;
  if (wDrvKey !== key) { wDrvKey = key; wDrv = {}; for (const v of game.cars) if (drinks(v)) wDrv[v.country] = (wDrv[v.country] || 0) + 1; }
  const people = Math.max(0, c.people), cov = Math.min(people, recyclersCover(c));
  return (people - cov) * WT.person + cov * WT.person * (1 - waterRecovery()) + (wDrv[c.id] || 0) * WT.hauler;
}
// each territory, each step (from tick, after its food): on a wet world water is simply there ("-- --"); on a dry one
// its people and drivers drink it, and with none left they leave or die, faster than from hunger
function waterStep(c, dt) {
  if (worldWet(WORLD)) { c.res.water = c.store ? c.store.water : 0; c.thirsty = false; c.wUse = 0; c.rates.water = 0; return; }
  const use = waterUse(c);
  if (!c.wg) { c.wg = 1; c.res.water = Math.max(c.res.water || 0, WT.startMin * 60 * use); }   // a new colony, or one from before v97: 25 minutes of water
  c.wUse = use; c.res.water -= use * dt; c.rates.water -= use;
  if (c.res.water > 0) { c.thirsty = false; return; }
  c.res.water = 0; c.thirsty = use > 0;
  if (c.people > 0 && c.thirsty) {
    typeof tip === 'function' && tip('thirst');
    if ((c.growth || 0) > 0) c.people -= c.growth * dt;   // nobody new is born without water (undo this step's growth)
    const g = -Math.max(0.2, c.people * WT.thirst);
    c.growth = g; c.people = Math.max(0, c.people + g * dt);
  }
}
// drills and melters on the polar ice: rocket fuel and water pile up beside them for a hauler to collect (from tick)
function iceStep(dt) {
  for (const c of game.countries) c.waterMW = (c.pw.loops?.length || 0) * CFG.buildings.recycler.use;
  for (const t of ['drill', 'melter']) for (const b of byType(t)) {
    b.pumping = false;
    if (underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const r = t === 'drill' ? 'rfuel' : 'water';
    if (r === 'water' && worldWet(WORLD)) continue;   // there's water here already: a melter rests
    if (!b.buf) b.buf = {};
    if (boxSum(b.buf) >= yardCapacity(b)) { b.full = true; b.stopFull = yardStopped(b, C); if (!b.stopFull) pingYard(C, b); if (b.stopFull) C.stopMW += CFG.buildings[t].use || 0; continue; }   // (v104: a full store too: no power)
    if (t === 'melter') C.waterMW += CFG.buildings.melter.use;
    const rate = t === 'drill' ? CFG.rocket.drillFuel * (C.sat ?? 1) : WT.melter * (C.waterSat ?? C.sat ?? 1);
    b.buf[r] = (b.buf[r] || 0) + rate * dt; C.prod[r] += rate; b.pumping = rate > 0;
    if (boxSum(b.buf) >= yardCapacity(b)) { b.full = true; pingYard(C, b); }
  }
}
// ---------- the launch pads' own stores ----------
const padStore = b => b.pst || (b.pst = { rfuel: 0, oil: 0 });
// with no haulers in the territory at all, a pad takes its fuel straight from the stock (as everything else does then)
function padTopUp(b, C) {
  const R = CFG.rocket, ps = padStore(b);
  const f = Math.min(R.storeFuel - ps.rfuel, Math.max(0, C.res.rfuel)); ps.rfuel += f; C.res.rfuel -= f;
  if (ps.rfuel < 1) { const o = Math.min(R.storeOil - ps.oil, Math.max(0, C.res.oil - R.oilKeep)); ps.oil += o; C.res.oil -= o; }
}
// a hauler of C free to take fuel (or oil when there is no rocket fuel) from a settlement out to a pad running low
function padFuelJob(v, C, here, landSettlement) {
  const R = CFG.rocket;
  for (const b of padsOf(C)) {
    if (b.fueler != null || underway(b)) continue;
    const ps = padStore(b);
    let r = null;
    if (ps.rfuel < R.storeFuel * R.padAsk && C.res.rfuel >= 1) r = 'rfuel';
    else if (ps.rfuel < 1 && ps.oil < R.storeOil * R.padAsk && C.res.oil - R.oilKeep >= 1 && !(C.res.rfuel >= 1)) r = 'oil';
    if (!r) continue;
    const S = landSettlement(b.i);
    if (!S || !here(S.i)) continue;
    b.fueler = v.id;
    v.job = { type: 'padFuel', pad: b.i, r };
    carGo(v, ...tileCenter(S.i), 'loadPadFuel');
    return true;
  }
  return false;
}
// water for a reusable rocket on a world with liquid water: fetched from the nearest water, not from the stock
function rocketWaterJob(v, C, here) {
  if (!worldWet(WORLD)) return false;
  for (const sh of game.shuttles) {
    if (sh.w !== WORLD || sh.state !== 'docked' || sh.c !== C.id) continue;
    const left = (sh.want && sh.want.water || 0) - (sh.wclaim || 0);
    if (left < 1) continue;
    const spot = waterSpot(sh.pad);
    if (spot == null || !here(spot)) continue;
    const take = Math.min(carProf(v).cargo, left);
    sh.wclaim = (sh.wclaim || 0) + take;
    v.job = { type: 'rocketWater', sh, take };
    carGo(v, ...tileCenter(spot), 'loadWater');
    return true;
  }
  return false;
}
// the land tile nearest to a pad that touches water (the sea or a lake), on the pad's own land; kept per pad
const wSpots = new Map();
function waterSpot(i) {
  const k = WORLD + ':' + i, got = wSpots.get(k);
  if (got !== undefined && (got == null || landmass[got] === landmass[i])) return got;
  const x0 = i % W, y0 = (i / W) | 0;
  let best = null;
  for (let r = 1; r <= 80 && best == null; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = x0 + dx, y = y0 + dy;
    if (!inb(x, y)) continue;
    const t = idx(x, y);
    if (!isLand(t) || landmass[t] !== landmass[i]) continue;
    if (DIRS4.some(([ax, ay]) => inb(x + ax, y + ay) && !isLand(idx(x + ax, y + ay)))) { best = t; break; }
  }
  wSpots.set(k, best);
  return best;
}
// a hauler on one of these jobs arrives somewhere (from carArrive)
function waterArrive(v, C, act) {
  const J = v.job, R = CFG.rocket;
  if (act === 'loadPadFuel') {
    const b = buildingAt(J.pad);
    if (!b || b.type !== 'pad') { v.job = null; return; }
    const ps = padStore(b), room = J.r === 'rfuel' ? R.storeFuel - ps.rfuel : R.storeOil - ps.oil;
    const amt = Math.max(0, Math.min(carProf(v).cargo, room, J.r === 'oil' ? C.res.oil - R.oilKeep : C.res.rfuel));
    if (amt < 0.5) { b.fueler = null; v.job = null; return; }
    C.res[J.r] -= amt; v.cargo = { [J.r]: amt };
    return carGo(v, ...tileCenter(b.i), 'dropPadFuel');
  }
  if (act === 'dropPadFuel') {
    const b = buildingAt(J.pad);
    if (b && b.type === 'pad') {
      const ps = padStore(b), cap = J.r === 'rfuel' ? R.storeFuel : R.storeOil, put = Math.min(v.cargo[J.r] || 0, cap - ps[J.r]);
      ps[J.r] += put; v.cargo[J.r] -= put; b.fueler = null;
    }
    storeIn(C, v.cargo); v.cargo = {}; v.job = null;
    return;
  }
  if (act === 'loadWater') {                       // filled up at the water's edge: off to the rocket
    const sh = J.sh;
    if (!game.shuttles.includes(sh) || sh.state !== 'docked') { if (sh) sh.wclaim = Math.max(0, (sh.wclaim || 0) - J.take); v.job = null; return; }
    const t = Math.min(J.take, (sh.want && sh.want.water) || 0);
    sh.wclaim = Math.max(0, (sh.wclaim || 0) - J.take);
    if (t > 0) { v.cargo = { water: t }; sh.want.water -= t; if (sh.want.water < 0.5) delete sh.want.water; }
    floatText(v.x, v.y - 1, `+${Math.round(t)} water`, '#7cc4ff');
    return carGo(v, ...tileCenter(sh.pad), 'rocketDrop');
  }
}
// a hauler lost on one of these jobs lets go of its claim (from dropCarJob)
function waterDropJob(J) {
  if (J.type === 'padFuel') { const b = buildingAt(J.pad); if (b) b.fueler = null; }
  if (J.type === 'rocketWater' && J.sh) J.sh.wclaim = Math.max(0, (J.sh.wclaim || 0) - J.take);
}
// the pad's store, for its card
function padStoreLine(b, C) {
  const R = CFG.rocket, ps = padStore(b), bar = (v, cap, col) => `<span class="pst-bar"><i style="width:${Math.round(clamp(v / cap, 0, 1) * 100)}%;background:${col}"></i></span>`;
  const wait = b.fueler != null ? ' · <span class="g">a hauler is bringing more</span>' : C && C.res.rfuel < 1 && C.res.oil - R.oilKeep < 1 ? ' · <span class="a">nothing to bring: build ice drills on the polar ice</span>' : '';
  return `<b>Fuel store</b>${wait}<div class="pst">${SVG.fuelI.replace('width="64" height="64"', 'width="15" height="15"')} Rocket fuel ${fmtNum(ps.rfuel)} / ${R.storeFuel} ${bar(ps.rfuel, R.storeFuel, '#8fe0ff')}</div>` +
    `<div class="pst">${SVG.oilI.replace('width="64" height="64"', 'width="15" height="15"')} Oil ${fmtNum(ps.oil)} / ${R.storeOil} ${bar(ps.oil, R.storeOil, '#9aa1a8')}</div>`;
}
// ---------- space stations drink too (they recycle most of it once you know Closed-loop Water Recycling) ----------
function stationWater(dt) {
  const loop = game.research.done.has('waterloop');
  for (const st of myStations()) {
    if (!st.res) continue;
    const use = Math.max(0, st.people) * WT.station * (loop ? 1 - waterRecovery() : 1);
    if (!st.wg) { st.wg = 1; st.res.water = Math.max(st.res.water || 0, WT.startMin * 60 * use); }
    st.res.water = (st.res.water || 0) - use * dt;
    if (st.res.water <= 0) { st.res.water = 0; if (st.people > 0 && use > 0) st.people = Math.max(0, st.people - Math.max(0.1, st.people * WT.thirst) * dt); }
  }
}
// what a station wants of water: ten minutes ahead (AI's number)
const stationWaterWant = (st, inc) => Math.max(0, Math.max(0, st.people) * WT.station * (game.research.done.has('waterloop') ? 1 - waterRecovery() : 1) * 600 - (st.res.water || 0) - (inc.water || 0));
// what a building of these kinds says on its card
function waterCardLines(b, C, lines) {
  if (b.type === 'melter' && !underway(b)) lines.push(worldWet(WORLD) ? 'There is liquid water on this world: the melter rests (it works on the Moon, and on Aries until it is 85% terraformed).'
    : `Melts ${(WT.melter * (C ? C.waterSat ?? C.sat ?? 1 : 1)).toFixed(2)} water a second; haulers take it to ${C ? C.short : 'its territory'}'s settlements.`
      + (C && (C.waterSat ?? C.sat ?? 1) < 0.99 ? ` <span class="r">${(C.waterSat ?? C.sat ?? 1) < 0.01 ? `No power: melting nothing.` : `Short of power: melting ${Math.round((C.waterSat ?? C.sat ?? 1) * 100)}% of what it could.`} It needs 5 MW: build a power plant in ${C.short}.</span>` : ''));   // (1.61: on the owner's Moon one stood idle with nothing to say why)
  if (C && b.type === 'reactor' && !underway(b)) {
    const max = (b.capacity ?? 0)*CFG.buildings.reactor.gen;
    lines.push(`☢ ${(b.output || 0).toFixed(1)} MW generated · ${max.toFixed(1)} MW capacity with current cooling.`);
    if (b.zapped > game.time) lines.push('Temporarily offline after a strike.');
    else if (!(C.res.uranium > 0)) lines.push('No uranium. Supply uranium to restart.');
    if (!needsCool(b)) lines.push('The sea cools this plant.');
    else {
      lines.push(`💧 ${(b.coolUse || 0).toFixed(5)} water/s · ${worldWet(WORLD) ? (b.cool || 0).toFixed(1)+' in tank' : 'from colony stores'}.`);
      if (b.capacity < 1 && b.capacity > 0) lines.push('Cooling water low. Water equipment gets priority during shortages.');
    }
    if (WORLD) lines.push(b.pipe ? 'Blue pipe connected · 99.9% coolant recovery.' : 'Place a recycler within 15 tiles in this territory to recover coolant.');
  }
  if (WORLD && C && b.type === 'recycler' && !underway(b)) {
    const count = C.pw.plants?.filter(q=>q.pipe?.source === b.i).length || 0;
    lines.push(`💧 ${count} reactor${count===1?'':'s'} connected · 15-tile range · 99.9% coolant recovery.`);
  }
  if (b.type === 'recycler' && !underway(b)) {
    if (worldWet(WORLD)) lines.push('Drinking water is plentiful here.');
    else if (C) { const n = byType('recycler').filter(q => owner[q.i] && !underway(q) && countryAt(q.i) === C).length; lines.push(`${n} recycler${n === 1 ? '' : 's'} in ${C.short} · ${fmtNum(Math.min(C.people, recyclersCover(C)))} of ${fmtNum(C.people)} people covered (${CFG.buildings.recycler.covers} per recycler). Covered residents use ${recyclingPercent()}% less water.`); }
  }
  if (b.type === 'drill' && !underway(b)) lines.push(`Makes ${(CFG.rocket.drillFuel * (C ? C.sat ?? 1 : 1)).toFixed(2)} rocket fuel a second; haulers take it to the settlements and on to the launch pads.`);
}
