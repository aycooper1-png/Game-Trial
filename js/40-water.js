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
const worldWet = w => w === 0 || (w === 2 && terraFrac(2) > WET_ARIES);
// a hauler with a driver (or a porter on foot) drinks; a self-driving one doesn't
const drinks = v => tierOf(v).id !== 'autohauler';
// how many people one territory's water recyclers look after (on full power)
function recyclersCover(c) {
  let n = 0;
  for (const b of byType('recycler')) if (owner[b.i] && !underway(b) && countryAt(b.i) === c) n++;
  return n * CFG.buildings.recycler.covers * (c.sat ?? 1);
}
// the water a territory drinks a second, and how much of it the recyclers save
let wDrv = null, wDrvKey = '';
function waterUse(c) {
  const key = WORLD + ':' + game.time;
  if (wDrvKey !== key) { wDrvKey = key; wDrv = {}; for (const v of game.cars) if (drinks(v)) wDrv[v.country] = (wDrv[v.country] || 0) + 1; }
  const people = Math.max(0, c.people), cov = Math.min(people, recyclersCover(c));
  return (people - cov) * WT.person + cov * WT.person * (1 - WT.recycled) + (wDrv[c.id] || 0) * WT.hauler;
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
  for (const t of ['drill', 'melter']) for (const b of byType(t)) {
    b.pumping = false;
    if (underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const r = t === 'drill' ? 'rfuel' : 'water';
    if (r === 'water' && worldWet(WORLD)) continue;   // there's water here already: a melter rests
    if (!b.buf) b.buf = {};
    if (boxSum(b.buf) >= FLEET.car.store) { b.full = true; b.stopFull = yardStopped(b, C); if (b.stopFull) C.stopMW += CFG.buildings[t].use || 0; continue; }   // (v104: a full store too: no power)
    const rate = (t === 'drill' ? CFG.rocket.drillFuel : WT.melter) * (C.sat ?? 1);
    b.buf[r] = (b.buf[r] || 0) + rate * dt; C.prod[r] += rate; b.pumping = rate > 0;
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
    const use = Math.max(0, st.people) * WT.station * (loop ? 1 - WT.recycled : 1);
    if (!st.wg) { st.wg = 1; st.res.water = Math.max(st.res.water || 0, WT.startMin * 60 * use); }
    st.res.water = (st.res.water || 0) - use * dt;
    if (st.res.water <= 0) { st.res.water = 0; if (st.people > 0 && use > 0) st.people = Math.max(0, st.people - Math.max(0.1, st.people * WT.thirst) * dt); }
  }
}
// what a station wants of water: ten minutes ahead (AI's number)
const stationWaterWant = (st, inc) => Math.max(0, Math.max(0, st.people) * WT.station * (game.research.done.has('waterloop') ? 1 - WT.recycled : 1) * 600 - (st.res.water || 0) - (inc.water || 0));
// what a building of these kinds says on its card
function waterCardLines(b, C, lines) {
  if (b.type === 'melter' && !underway(b)) lines.push(worldWet(WORLD) ? 'There is liquid water on this world: the melter rests (it works on the Moon, and on Aries until it is 85% terraformed).'
    : `Melts ${(WT.melter * (C ? C.sat ?? 1 : 1)).toFixed(2)} water a second; haulers take it to ${C ? C.short : 'its territory'}'s settlements.`
      + (C && (C.sat ?? 1) < 0.99 ? ` <span class="r">${(C.sat ?? 1) < 0.01 ? `No power: melting nothing.` : `Short of power: melting ${Math.round((C.sat ?? 1) * 100)}% of what it could.`} It needs 5 MW: build a power plant in ${C.short}.</span>` : ''));   // (1.61: on the owner's Moon one stood idle with nothing to say why)
  if (b.type === 'recycler' && !underway(b)) {
    if (worldWet(WORLD)) lines.push('There is liquid water on this world: nothing to recycle here.');
    else if (C) { const n = byType('recycler').filter(q => owner[q.i] && !underway(q) && countryAt(q.i) === C).length; lines.push(`${C.short}'s ${n} recycler${n > 1 ? 's' : ''} look after ${fmtNum(Math.min(C.people, recyclersCover(C)))} of its ${fmtNum(C.people)} people (each one ${CFG.buildings.recycler.covers}). Their water use is cut by ${Math.round(WT.recycled * 100)}%.`); }
  }
  if (b.type === 'drill' && !underway(b)) lines.push(`Makes ${(CFG.rocket.drillFuel * (C ? C.sat ?? 1 : 1)).toFixed(2)} rocket fuel a second; haulers take it to the settlements and on to the launch pads.`);
}
