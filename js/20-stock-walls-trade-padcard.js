'use strict';
// Game Trial · js/20-stock-walls-trade-padcard.js · Settlement stock; walls part 2 (health, mending, upgrades, drawing, card); gold, trade, standing orders, the trade screen; the launch pad card.
// Part 20 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- where the goods are: each settlement holds a share of its domain's stock ----------
// The top bar shows the domain's total (spendable anywhere: haulers fetch from whichever settlement holds it).
// Goods gather where real goods would: in safe, well-defended towns away from enemies, at busy crossroads (stations,
// ports, airports, roads), and near the mines, farms and camps that make them. They drift there slowly.
// Whoever captures a settlement takes what's stored in it.
// =====================================================================================================
const INV = { drift: 0.012, every: 1, near: 15 };
let invTimer = 0;
const settlementsOf = C => byType('settlement').filter(b => b.type === 'settlement' && !underway(b) && owner[b.i] && countryAt(b.i) === C);
// how strongly a settlement draws goods to itself, and why (for its card)
function invPull(b, C) {
  const x0 = b.i % W, y0 = (b.i / W) | 0, why = [];
  // A) safety: far from enemy land (nations at war with you count fully, others a little), behind walls and forts
  let foe = 999;
  for (const n of game.nations) if (n.alive && n.tiles) { const d = Math.hypot(n.lx - x0, n.ly - y0) - Math.sqrt(n.tiles / Math.PI); foe = Math.min(foe, n.hostile ? d : d + 60); }
  let safe = clamp(foe / 80, 0.25, 1.4);
  let def = 0;
  for (const q of byTypes('fort', 'base')) if (owner[q.i] && (q.type === 'fort' || q.type === 'base') && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) def += 0.25 + Math.min(0.5, (q.units || 0) / 80);
  def += (DEFM[b.i] || 0) / 60;
  safe *= 1 + Math.min(1, def);
  why.push(safe >= 1.2 ? 'safe and well defended' : safe >= 0.8 ? 'fairly safe' : 'exposed to the enemy');
  // B) traffic: stations, ports, airports and launch pads nearby; roads running through
  let traffic = 0;
  for (const q of byTypes(...Object.keys(CFG.buildings).filter(t => linkKind(t)), 'pad')) if (owner[q.i] && (linkKind(q.type) || q.type === 'pad') && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) traffic += 0.6;
  let rd = 0;
  for (const [dx, dy] of DIRS8) { const x = x0 + dx * 2, y = y0 + dy * 2; if (inb(x, y) && (NET[idx(x, y)] & 1)) rd++; }
  traffic += rd * 0.12;
  if (traffic >= 0.6) why.push('a busy crossroads');
  // C) production: collectors nearby
  let prod = 0;
  for (const q of byTypes(...Object.keys(HARVESTS))) if (owner[q.i] && HARVESTS[q.type] && !underway(q) && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) prod += 0.2;
  if (prod >= 0.6) why.push(`near ${Math.round(prod / 0.2)} producers`);
  return { w: safe * (0.4 + traffic + prod) * (0.5 + settlementLevel(b) * 0.25), why };
}
function stepInventories(dt) {
  if ((invTimer += dt) < INV.every) return;
  const T = invTimer; invTimer = 0;
  for (const C of game.countries) {
    if (!C.alive) continue;
    const S = settlementsOf(C);
    if (!S.length) continue;
    const pulls = S.map(b => invPull(b, C).w), tot = pulls.reduce((a, v) => a + v, 0) || 1;
    for (const b of S) if (!b.inv) b.inv = {};
    for (const r of RESOURCES) {
      // first, square the books with the domain total: new goods arrive where they're drawn; spending draws from all
      let sum = 0;
      for (const b of S) sum += b.inv[r] || 0;
      const have = Math.max(0, C.res[r] || 0), delta = have - sum;
      if (delta > 0) S.forEach((b, k) => { b.inv[r] = (b.inv[r] || 0) + delta * pulls[k] / tot; });
      else if (delta < 0 && sum > 0) { const f = have / sum; for (const b of S) b.inv[r] = (b.inv[r] || 0) * f; }
      // then drift a little toward where they're drawn
      const k = Math.min(1, INV.drift * T);
      S.forEach((b, j) => { const target = have * pulls[j] / tot; b.inv[r] += (target - b.inv[r]) * k; });
    }
  }
}
// what a settlement holds right now
const invOf = b => b.inv || {};
// a settlement falls: whoever takes it takes what was stored there
function lootSettlement(b, fromC, toNation) {
  if (!b || b.type !== 'settlement' || !fromC) return;
  const got = {};
  for (const r of RESOURCES) { const k = Math.min(Math.max(0, fromC.res[r] || 0), (b.inv || {})[r] || 0); if (k >= 0.5) { fromC.res[r] -= k; got[r] = k; } }
  b.inv = {};
  if (toNation) for (const r in got) { if (r === 'iron') toNation.iron = (toNation.iron || 0) + got[r]; else toNation.stock[r] = (toNation.stock[r] || 0) + got[r]; }
  const txt = resWord(got);
  if (txt) toast(`${toNation ? toNation.short : 'The enemy'} seized ${txt} stored in a settlement you lost.`);
}
// you take one of a nation's settlements: you get its share of their stores (by the land it served)
function lootNation(b, n, C) {
  if (!b || b.type !== 'settlement' || !n || !C) return;
  const f = clamp(settlementLand(b).length / Math.max(1, n.tiles), 0.05, 0.5), got = {};
  for (const r of RESOURCES) {
    const have = r === 'iron' ? n.iron || 0 : (n.stock || {})[r] || 0, k = have * f;
    if (k < 0.5) continue;
    if (r === 'iron') n.iron -= k; else n.stock[r] -= k;
    got[r] = k;
  }
  storeIn(C, got);
  const txt = resWord(got);
  if (txt) { floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, 'Captured stores', '#f2c14e'); toast(`You captured ${txt} stored in ${n.short}'s settlement.`); }
}
// the settlement a hauler should fetch a resource from: plenty of it, not too far
function sourceSettlement(C, r, x, y, fallback) {
  let best = fallback, bs = -Infinity;
  for (const b of settlementsOf(C)) {
    const have = invOf(b)[r] || 0;
    if (have < 1) continue;
    const s = Math.log(1 + have) * 30 - Math.hypot(b.i % W + 0.5 - x, ((b.i / W) | 0) + 0.5 - y) - (landGroup(b.i) !== landGroup(tileOf(x, y)) ? 500 : 0);
    if (s > bs) { bs = s; best = b; }
  }
  return best;
}
// =====================================================================================================
// ---------- walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
// upgrades (a wall broken right through in the middle becomes two). Damage shows: cracked, then breached. Walls and
// forts are only gone for good if a war ends with their land still lost. Soldiers mend them: in a lull in a war they
// fetch the stone themselves; in peacetime your haulers bring it and the garrison builds.
// =====================================================================================================
const wkey = w => w.a + '-' + w.b;
const WALL_TECH = { masonry: 0.25, metallurgy: 0.2, gunpowder: 0.15, steam: 0.15, electricity: 0.3, armor: 0.25, fission: 0.2 };
function wallTech() { let m = 1; for (const t in WALL_TECH) if (game.research.done.has(t)) m += WALL_TECH[t]; return m; }
const wallDefTech = () => 1 + (wallTech() - 1) * 0.5;   // how much harder your techs make troops on the wall to beat
const WALLUP = {
  turret: { name: 'Fort turrets', tech: 'gunpowder', desc: 'Guns on every fortress of the wall: they cut down raiders that come near.', fort: { iron: 40, stone: 20 } },
  aa:     { name: 'Air defenses', tech: 'flight', desc: 'Anti-aircraft guns along the wall: they shoot down missiles and shells coming down nearby.', tile: { iron: 1.2, oil: 0.4 } },
  iron:   { name: 'Iron wall', tech: 'electricity', desc: 'Clad in steel: planes and missiles crossing it are stopped (not ones that go round it or come from other worlds). Troops on it are far harder to beat, and it is far harder to break.', tile: { iron: 4 }, base: { iron: 120 } },
};
const wallMax = w => (6 + w.len * 0.5) * wallTech() * (w.up && w.up.iron ? 3 : 1);
const fortWalls = i => game.walls.filter(w => w.a === i || w.b === i);
const fortHas = (b, u) => fortWalls(b.i).some(w => w.up && w.up[u]);
const fortMax = b => 8 * wallTech() * (fortHas(b, 'iron') ? 2 : 1);
const stateOf = f => (f >= 1 ? 'breached' : f >= 0.45 ? 'cracked' : 'ok');
const wallState = w => stateOf((w.dmg || 0) / wallMax(w));
const fortState = b => stateOf((b.dmg || 0) / fortMax(b));
const STATE_WORD = { ok: 'intact', cracked: 'cracked', breached: 'breached' };
// the stretches joined to w through shared fortresses: one wall
function wallGroupOf(w) {
  const out = [w], seen = new Set([w]);
  for (let k = 0; k < out.length; k++) for (const v of game.walls) if (!seen.has(v) && (v.a === out[k].a || v.a === out[k].b || v.b === out[k].a || v.b === out[k].b)) { seen.add(v); out.push(v); }
  return out;
}
function damageWall(w, amt) {
  if (amt <= 0) return;
  const before = wallState(w);
  w.dmg = Math.min(wallMax(w), (w.dmg || 0) + amt);
  const after = wallState(w);
  if (before !== after) {
    markNet();
    const [x, y] = w.pts[Math.floor(w.pts.length / 2)];
    floatText(x, y - 1, after === 'breached' ? 'Wall breached!' : 'Wall cracked', '#ff7a6b');
    if (after === 'breached' && owner[w.a]) toast('A stretch of your wall has been breached. Your soldiers will mend it when there is a lull in the fighting.');
  }
}
function damageFort(b, amt) {
  if (amt <= 0) return;
  const before = fortState(b);
  b.dmg = Math.min(fortMax(b), (b.dmg || 0) + amt);
  const after = fortState(b);
  if (before !== after) { markNet(); floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1, after === 'breached' ? 'Fortress breached!' : 'Fortress cracked', '#ff7a6b'); }
}
// the wall stretch a tile belongs to, if any
function wallAtTile(i) {
  if (!(NET[i] & 2) && !game.walls.length) return null;
  for (const w of game.walls) if (w.tiles.includes(i)) return w;
  return null;
}
// a wall under siege: a wave of raiders near it batters the nearest stretch (and fortress)
function siegeWalls(r, dt) {
  if (r.lx == null || !game.walls.length) return;
  let best = null, bd = 3.5;
  for (const w of game.walls) {
    if (!owner[w.a] && !owner[w.b]) continue;
    for (let k = 0; k < w.tiles.length; k += 2) { const d = tileDist(w.tiles[k], r.lx, r.ly); if (d < bd) { bd = d; best = w; } }
  }
  const hit = dt * (0.05 + 0.006 * r.budget);
  if (best && wallState(best) !== 'breached') damageWall(best, hit);
  for (const b of game.buildings) if (b.type === 'fort' && owner[b.i] && tileDist(b.i, r.lx, r.ly) < 3.5) damageFort(b, hit * 0.6);
}
// after a war: walls and forts whose land is still lost are gone for good
function wallsAfterWar(n) {
  const theirs = t => n == null ? !owner[t] : aiOf[t] === n.id + 1;
  const gone = game.walls.filter(w => theirs(w.a) || theirs(w.b) || w.tiles.filter(t => !owner[t]).length > w.tiles.length * 0.5);
  if (gone.length) { game.walls = game.walls.filter(w => !gone.includes(w)); toast(`${gone.length} stretch${gone.length > 1 ? 'es' : ''} of wall on land you lost ${gone.length > 1 ? 'are' : 'is'} gone for good.`); }
  for (const b of game.buildings.slice()) if (b.type === 'fort' && !owner[b.i] && theirs(b.i)) { removeBuilding(b.i); game.lostForts.delete(b.i); }
  markNet();
}
// ---------- mending ----------
const repKey = T => (T.w ? 'w' + wkey(T.w) : 'f' + T.b.i);
function repairTargets() {
  const out = [];
  for (const w of game.walls) if ((w.dmg || 0) > 0.01 && owner[w.a] && owner[w.b] && w.tiles.every(t => owner[t] || isRuinedWater(t))) out.push({ w, at: w.pts[Math.floor(w.pts.length / 2)], C: countryAt(w.a) });
  for (const b of game.buildings) if (b.type === 'fort' && (b.dmg || 0) > 0.01 && owner[b.i] && !underway(b)) { const [x, y] = tileCenter(b.i); out.push({ b, at: [x - 1.3, y + 0.9], C: countryAt(b.i) }); }   // the crew works beside it
  return out.filter(T => T.C);
}
const isRuinedWater = t => !isLand(t) && !bridgeAt[t];
const repNeed = T => T.w ? (T.w.dmg || 0) * (T.w.len * CFG.walls.stonePerTile) / wallMax(T.w) : (T.b.dmg || 0) * ((CFG.buildings.fort.cost || {}).stone || 40) / fortMax(T.b);
const repStock = T => (T.w ? T.w : T.b);       // where delivered stone and the work done are kept
const carryEach = () => { const R = game.research.done; return 1 + (R.has('wheel') ? 0.5 : 0) + (R.has('horses') ? 1 : 0) + (R.has('carriages') ? 1 : 0) + (R.has('automobile') ? 3 : 0); };
const atWarNow = () => game.nations.some(n => n.alive && n.hostile);
function threatNear(x, y, d = 25) { return game.raids.some(r => !r.done && r.lx != null && r.budget >= 1 && Math.hypot(r.lx - x, r.ly - y) < d); }
let repTimer = 0;
function stepRepairs(dt) {
  const war = atWarNow(), targets = repairTargets(), byKey = new Map(targets.map(T => [repKey(T), T]));
  // the crews at work
  for (const a of game.armies) {
    if (!a.rep) continue;
    const T = byKey.get(a.rep);
    const home = () => { a.rep = null; const r = armyRoute(nearestFrontierOwned(idx(Math.floor(a.x), Math.floor(a.y))), ...tileCenter(a.home), countryAt(a.home)); if (r && buildingAt(a.home)) Object.assign(a, { pts: r.pts, spd: r.spd, ride: r.ride, k: 0, f: 0, done: false, purpose: 'home', dest: a.home, carry: 0 }); else { a.done = true; const g = buildingAt(a.home); if (g) g.units = (g.units || 0) + a.n; } };
    if (!T || threatNear(a.x, a.y)) { if (a.carry && T) repStock(T).stock = (repStock(T).stock || 0) + a.carry; home(); continue; }
    if (a.purpose !== 'work') continue;
    const S = repStock(T);
    if ((S.stock || 0) > 0.01) {                    // building: faster with more hands
      const per = repNeed(T) / Math.max(1e-6, T.w ? T.w.dmg : T.b.dmg);   // stone per point of health
      const fix = Math.min(a.n * 0.12 * dt * (1 + (wallTech() - 1) * 0.3), (S.stock || 0) / Math.max(1e-6, per), T.w ? T.w.dmg : T.b.dmg);
      const before = T.w ? wallState(T.w) : fortState(T.b);
      if (T.w) T.w.dmg -= fix; else T.b.dmg -= fix;
      S.stock = Math.max(0, (S.stock || 0) - fix * per);
      a.workT = game.time;
      if ((T.w ? wallState(T.w) : fortState(T.b)) !== before) markNet();
      if ((T.w ? T.w.dmg : T.b.dmg) <= 0.01) { if (T.w) T.w.dmg = 0; else T.b.dmg = 0; floatText(T.at[0], T.at[1] - 1, T.w ? 'Wall mended' : 'Fortress mended', '#7bd389'); markNet(); home(); }
    } else if (war) {                               // in a war, the soldiers fetch the stone themselves
      const C = T.C, Sx = nearestSettlement(C, a.x, a.y);
      if (!Sx || C.res.stone < 1) continue;
      const r = armyRoute(nearestFrontierOwned(idx(Math.floor(a.x), Math.floor(a.y))), ...tileCenter(Sx.i), C);
      if (r) Object.assign(a, { pts: r.pts, spd: r.spd, ride: r.ride, k: 0, f: 0, done: false, purpose: 'fetch', from: Sx.i });
    }
  }
  if ((repTimer += dt) < 1) return;
  repTimer = 0;
  // a crew for each damaged stretch or fortress, from the nearest fortress or base with troops to spare
  for (const T of targets) {
    const key = repKey(T);
    if (game.armies.some(a => a.rep === key)) continue;
    if (threatNear(T.at[0], T.at[1])) continue;     // not while the enemy is at the gates
    const src = garrisons().filter(g => countryAt(g.i) === T.C && (g.units || 0) >= 2).sort((p, q) => tileDist(p.i, ...T.at) - tileDist(q.i, ...T.at))[0];
    if (!src || tileDist(src.i, ...T.at) > 80) continue;
    const n = Math.max(1, Math.min(20, Math.floor(src.units * 0.5)));
    const r = armyRoute(src.i, ...T.at, T.C);
    if (!r) continue;
    sendArmy(src, n, r, 'toWork', { rep: key, dest: src.i });
  }
}
// a crew arrives: at the site it starts work (with any stone it brought); at a settlement it loads stone
function crewArrives(a) {
  const T = repairTargets().find(T2 => repKey(T2) === a.rep);
  if (!T) { a.rep = null; return false; }
  if (a.purpose === 'fetch') {
    const C = T.C, need = repNeed(T) - (repStock(T).stock || 0), take = Math.min(C.res.stone, need, a.n * carryEach() * 4);
    C.res.stone -= Math.max(0, take); a.carry = Math.max(0, take);
    const r = findRoute(a.x, a.y, ...T.at, troopProf());
    Object.assign(a, { pts: r.pts, spd: r.spd, ride: null, k: 0, f: 0, done: false, purpose: 'toWork' });
    return true;
  }
  if (a.purpose === 'toWork') {
    if (a.carry) { const S = repStock(T); S.stock = (S.stock || 0) + a.carry; a.carry = 0; }
    a.purpose = 'work'; a.done = false; a.pts = [[a.x, a.y], [a.x, a.y]]; a.spd = [1]; a.k = 1;
    return true;
  }
  return false;
}
// peacetime: a hauler brings stone out to a damaged stretch or fortress (soldiers don't carry in peace)
function repairHaulJob(v, C) {
  if (atWarNow()) return false;
  for (const T of repairTargets()) {
    if (T.C !== C) continue;
    const S = repStock(T), want = repNeed(T) - (S.stock || 0) - (S.inbound || 0);
    if (want < 2 || C.res.stone < 1 || S.car != null) continue;
    const Sx = nearestSettlement(C, ...T.at);
    if (!Sx) continue;
    const take = Math.min(want, carProf(v).cargo, C.res.stone);
    S.car = v.id; S.inbound = take;
    v.job = { type: 'mend', key: repKey(T), take };
    carGo(v, ...tileCenter(Sx.i), 'loadMend');
    return true;
  }
  return false;
}
function mendArrive(v, C, act) {
  const J = v.job, T = repairTargets().find(T2 => repKey(T2) === J.key);
  if (act === 'loadMend') {
    if (!T) { v.job = null; return; }
    const t = Math.min(J.take, Math.max(0, C.res.stone));
    C.res.stone -= t; v.cargo = { stone: t };
    return carGo(v, ...T.at, 'dropMend');
  }
  if (T) { const S = repStock(T); S.stock = (S.stock || 0) + (v.cargo.stone || 0); S.car = null; S.inbound = 0; }
  else storeIn(C, v.cargo);
  v.cargo = {}; v.job = null;
}
// ---------- upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay) ----------
function upgradeCost(G, u) {
  const U = WALLUP[u], cost = {};
  const add = (o, k = 1) => { for (const r in o) cost[r] = (cost[r] || 0) + o[r] * k; };
  const lack = G.filter(w => !(w.up && w.up[u]));
  if (!lack.length) return null;
  if (U.tile) add(U.tile, lack.reduce((t, w) => t + w.len, 0));
  if (U.fort) { const forts = new Set(); for (const w of lack) for (const f of [w.a, w.b]) if (!fortWalls(f).some(v => v !== w && v.up && v.up[u])) forts.add(f); add(U.fort, forts.size); }
  if (U.base && lack.length === G.length) add(U.base);
  for (const r in cost) cost[r] = Math.ceil(cost[r]);
  return cost;
}
function buyWallUpgrade(w, u) {
  const G = wallGroupOf(w), C = countryAt(w.a), cost = upgradeCost(G, u);
  if (!C || !cost) return;
  const miss = missingFor(cost, C);
  if (miss) return toast(`${C.short} doesn't have enough ${miss} (needs ${costText(cost)})`);
  for (const r in cost) C.res[r] -= cost[r];
  for (const v of G) (v.up || (v.up = {}))[u] = true;
  markNet();
  floatText(w.pts[0][0], w.pts[0][1] - 1, WALLUP[u].name, '#9fd0ff');
}
// fort turrets: each fortress of an upgraded wall shoots at waves that come near, like a gun turret
function fortGuns(dt) {
  const T = CFG.turret;
  for (const b of game.buildings) {
    if (b.type !== 'fort' || !owner[b.i] || fortState(b) === 'breached' || !fortHas(b, 'turret')) continue;
    const C = countryAt(b.i), bx = b.i % W + 0.5, by = ((b.i / W) | 0) + 0.5;
    for (const w of game.raids) {
      if (w.done || w.lx == null || w.budget <= 0 || Math.hypot(w.lx - bx, w.ly - by) > T.range + 2) continue;
      const kill = Math.min(w.budget, T.kills * dt * 0.25), cost = kill * T.iron * 4;
      if (!C || C.res.iron < cost) break;
      C.res.iron -= cost; w.budget -= kill; w.killed = (w.killed || 0) + kill;
      b.fire = game.time; b.aim = [w.lx, w.ly];
      break;
    }
  }
}
// an incoming missile or shell: air defenses on a wall may shoot it down near where it comes down
function wallAA(m) {
  if (m.ai < 0) return false;
  const A = CFG.airDefense;
  for (const w of game.walls) {
    if (!(w.up && w.up.aa) || !owner[w.a] || wallState(w) === 'breached' || (w.aaReady || 0) > game.time) continue;
    let near = false;
    for (let k = 0; k < w.pts.length; k += 3) if (Math.hypot(w.pts[k][0] - m.x1, w.pts[k][1] - m.y1) < A.range) { near = true; break; }
    if (!near) continue;
    const C = countryAt(w.a);
    if (!C || C.res.iron < A.cost.iron) continue;
    C.res.iron -= A.cost.iron; w.aaReady = game.time + A.reload / Math.max(0.25, C.sat ?? 1);
    const gx = lerp(m.x0, m.x1, m.t), gy = lerp(m.y0, m.y1, m.t), air = { dist: Math.hypot(m.x1 - m.x0, m.y1 - m.y0), arc: CFG.weapons[m.w].arc, e: m.t };
    let src = w.pts[0], bd = Infinity;
    for (const p of w.pts) { const d = Math.hypot(p[0] - gx, p[1] - gy); if (d < bd) { bd = d; src = p; } }
    game.blasts.push({ x: gx, y: gy, t: 0, R: 0.4, life: 0.8, big: false, seed: (gx * 13 + gy * 7) | 0, air });
    game.tracers.push({ x0: src[0], y0: src[1], x1: gx, y1: gy, air, t: 0 });
    floatText(gx, gy - 2.5, 'Intercepted', '#7bd389');
    m.done = true;
    return true;
  }
  return false;
}
// the iron wall: a missile whose path crosses an iron-clad stretch is stopped right there, wherever it was headed
function segCross(ax, ay, bx, by, cx, cy, dx, dy) {
  const r = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(r) < 1e-9) return -1;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / r, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / r;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : -1;
}
function ironWallCross(x0, y0, x1, y1) {
  let best = -1;
  for (const w of game.walls) {
    if (!(w.up && w.up.iron) || !owner[w.a] || !owner[w.b] || wallState(w) === 'breached') continue;
    for (let k = 1; k < w.pts.length; k++) { const t = segCross(x0, y0, x1, y1, ...w.pts[k - 1], ...w.pts[k]); if (t >= 0 && (best < 0 || t < best)) best = t; }
  }
  return best;
}
function ironWallStep(m) {
  if (m.ai < 0) return;
  if (m.ironT == null) m.ironT = ironWallCross(m.x0, m.y0, m.x1, m.y1);
  if (m.ironT < 0 || m.t < m.ironT) return;
  const gx = lerp(m.x0, m.x1, m.ironT), gy = lerp(m.y0, m.y1, m.ironT), air = { dist: Math.hypot(m.x1 - m.x0, m.y1 - m.y0), arc: CFG.weapons[m.w].arc, e: m.ironT };
  game.blasts.push({ x: gx, y: gy, t: 0, R: 0.6, life: 0.9, big: false, seed: (gx * 13 + gy * 7) | 0, air });
  floatText(gx, gy - 2.5, 'Stopped by the iron wall', '#9fd0ff');
  m.done = true;
}
// ---------- drawing: cracks, breaches, steel, guns ----------
function drawWallLine(wl, z) {
  const st = wallState(wl), iron = wl.up && wl.up.iron, concrete = game.research.done.has('electricity'), sel = game.wallSel && wallGroupOf(game.wallSel).includes(wl);
  const body = iron ? '#7f8b98' : concrete ? '#c8ccd0' : '#9aa1a8', top = iron ? '#aebccb' : concrete ? '#e6e9ec' : '#c5cad0';
  if (sel) { traceLine(wl); ctx.strokeStyle = 'rgba(159,208,255,0.55)'; ctx.lineWidth = Math.max(7, z * 1.1); ctx.stroke(); }
  if (st === 'breached') {                         // broken: stumps of wall with rubble between
    traceLine(wl); ctx.setLineDash([z * 0.5, z * 0.9]); ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgba(30,32,36,0.7)'; ctx.lineWidth = Math.max(3, z * 0.62); ctx.stroke();
    traceLine(wl); ctx.strokeStyle = '#7d756b'; ctx.lineWidth = Math.max(2, z * 0.42); ctx.stroke(); ctx.setLineDash([]);
    if (z >= 2.5) for (let k = 1; k < wl.pts.length; k += 1) {
      const [x, y] = wl.pts[k], h = hash2(Math.floor(x * 7), Math.floor(y * 7), 5), [sx, sy] = toScreen(x + (h - 0.5) * 0.5, y + (hash2(Math.floor(x * 3), Math.floor(y * 3), 9) - 0.5) * 0.5);
      ctx.fillStyle = '#6b645b'; ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.2, z * 0.12), 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineCap = 'round';
    return;
  }
  traceLine(wl); ctx.strokeStyle = 'rgba(30,32,36,0.75)'; ctx.lineWidth = Math.max(3, z * 0.62); ctx.stroke();
  traceLine(wl); ctx.strokeStyle = body; ctx.lineWidth = Math.max(2, z * 0.45); ctx.stroke();
  if (z >= 3) { traceLine(wl); ctx.setLineDash([z * 0.22, z * 0.22]); ctx.lineCap = 'butt'; ctx.strokeStyle = top; ctx.lineWidth = Math.max(1.2, z * 0.2); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; }
  if (wl.gaps && wl.gaps.length && z >= 1.5) for (const t of wl.gaps) {   // the gaps left for the roads that were there first
    const [sx, sy] = toScreen(t % W + 0.5, ((t / W) | 0) + 0.5), r = Math.max(2, z * 0.42);
    ctx.fillStyle = 'rgba(30,32,36,0.75)'; ctx.fillRect(sx - r - 1, sy - r - 1, 2 * r + 2, 2 * r + 2);
    ctx.fillStyle = '#a08a62'; ctx.fillRect(sx - r, sy - r, 2 * r, 2 * r);
  }
  if (st === 'cracked' && z >= 2) for (let k = 1; k < wl.pts.length; k += 2) {   // dark zigzag cracks
    const [x0, y0] = wl.pts[k - 1], [x1, y1] = wl.pts[k], [sx, sy] = toScreen((x0 + x1) / 2, (y0 + y1) / 2), s = Math.max(2.5, z * 0.28);
    ctx.beginPath(); ctx.moveTo(sx - s, sy - s * 0.6); ctx.lineTo(sx - s * 0.2, sy + s * 0.3); ctx.lineTo(sx + s * 0.3, sy - s * 0.4); ctx.lineTo(sx + s, sy + s * 0.5);
    ctx.strokeStyle = 'rgba(25,20,18,0.85)'; ctx.lineWidth = Math.max(1, z * 0.07); ctx.stroke();
  }
  if (wl.up && wl.up.aa && z >= 3) for (let k = 4; k < wl.pts.length - 2; k += 8) {   // AA guns along it
    const [sx, sy] = toScreen(...wl.pts[k]), s = Math.max(3, z * 0.3);
    ctx.fillStyle = '#3c4652'; ctx.beginPath(); ctx.arc(sx, sy, s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9d3dd'; ctx.lineWidth = Math.max(1, z * 0.08);
    ctx.beginPath(); ctx.moveTo(sx - s * 0.3, sy); ctx.lineTo(sx - s * 0.9, sy - s * 1.6); ctx.moveTo(sx + s * 0.3, sy); ctx.lineTo(sx + s * 0.9, sy - s * 1.6); ctx.stroke();
  }
  if (iron && z >= 5) for (let k = 1; k < wl.pts.length; k++) {   // rivets
    const [sx, sy] = toScreen(...wl.pts[k]);
    ctx.fillStyle = '#566270'; ctx.fillRect(sx - 1, sy - 1, 2, 2);
  }
}
// on top of the fortresses: cracks, rubble, turrets; and the soldiers' tools where they're mending
function drawWallFx(z) {
  if ((game.wallFrom >= 0) !== !!$('wall-hint')) wallHint();   // the banner shows exactly while you're picking
  if (game.wallFrom >= 0) {                        // picking the second fortress: the ones in reach glow
    const a = buildingAt(game.wallFrom), pulse = 0.55 + 0.45 * Math.sin(game.time * 5);
    if (a) for (const b of game.buildings) {
      if (b.type !== 'fort' || !owner[b.i] || underway(b)) continue;
      const [sx, sy] = toScreen(...tileCenter(b.i)), me = b === a, P = me ? null : wallPlanCached(a, b);
      if (!me && P.why) continue;
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(22, z * 1.6) + pulse * 5, 0, Math.PI * 2);
      ctx.strokeStyle = me ? 'rgba(242,193,78,0.95)' : `rgba(123,211,137,${0.5 + 0.5 * pulse})`; ctx.lineWidth = 3; ctx.stroke();
    }
    const h = a && !TOUCH && mouse.in ? fortPick(mouse.x, mouse.y) : null;   // where the wall would run, for the fort under the pointer
    if (h && h !== a) {
      const P = wallPlanCached(a, h);
      if (P.line) {
        ctx.save(); ctx.setLineDash([Math.max(4, z * 0.6), Math.max(3, z * 0.4)]); ctx.lineWidth = Math.max(2, z * 0.35); ctx.strokeStyle = 'rgba(242,193,78,0.9)';
        ctx.beginPath(); P.line.pts.forEach((p, k) => { const [x, y] = toScreen(p[0], p[1]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
      }
    }
  }
  if (z < 1.2) return;
  for (const b of game.buildings) {
    if (b.type !== 'fort') continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    const st = fortState(b), s = Math.max(6, z * 0.5);
    if (fortHas(b, 'turret') && st !== 'breached') {
      const ang = b.aim && game.time - (b.fire || -9) < 1 ? Math.atan2(b.aim[1] - (sy), b.aim[0] - sx) : -Math.PI / 2;
      ctx.fillStyle = '#2f3740'; ctx.beginPath(); ctx.arc(sx + s * 0.9, sy - s * 0.9, s * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1e242a'; ctx.lineWidth = Math.max(1.5, z * 0.1);
      const tgt = b.aim && game.time - (b.fire || -9) < 1 ? toScreen(b.aim[0], b.aim[1]) : null, a2 = tgt ? Math.atan2(tgt[1] - (sy - s * 0.9), tgt[0] - (sx + s * 0.9)) : ang;
      ctx.beginPath(); ctx.moveTo(sx + s * 0.9, sy - s * 0.9); ctx.lineTo(sx + s * 0.9 + Math.cos(a2) * s * 0.8, sy - s * 0.9 + Math.sin(a2) * s * 0.8); ctx.stroke();
      if (tgt && game.time - (b.fire || -9) < 0.12) { ctx.strokeStyle = 'rgba(255,236,150,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(sx + s * 0.9, sy - s * 0.9); ctx.lineTo(lerp(sx, tgt[0], 0.6), lerp(sy, tgt[1], 0.6)); ctx.stroke(); }
    }
    if (st === 'cracked') {
      ctx.strokeStyle = 'rgba(20,16,14,0.9)'; ctx.lineWidth = Math.max(1.4, z * 0.06);
      ctx.beginPath(); ctx.moveTo(sx - s * 0.6, sy - s * 0.7); ctx.lineTo(sx - s * 0.15, sy - s * 0.1); ctx.lineTo(sx - s * 0.45, sy + s * 0.25); ctx.lineTo(sx, sy + s * 0.7);
      ctx.moveTo(sx + s * 0.55, sy - s * 0.5); ctx.lineTo(sx + s * 0.2, sy); ctx.lineTo(sx + s * 0.5, sy + s * 0.4); ctx.stroke();
    } else if (st === 'breached') {                // broken: a heap of rubble over it, a dark gap
      ctx.fillStyle = 'rgba(20,18,16,0.6)'; ctx.fillRect(sx - s * 0.3, sy - s, s * 0.6, s * 1.6);   // the gap blown through it
      for (let k = 0; k < 11; k++) {                // a heap of stones over the foot of it
        const h = hash2(b.i % 997, k, 3), h2 = hash2(k, b.i % 991, 7);
        ctx.fillStyle = k % 3 === 0 ? '#8c847a' : k % 3 === 1 ? '#6d665d' : '#57514a';
        ctx.beginPath(); ctx.arc(sx + (h - 0.5) * s * 1.9, sy + s * 0.45 + (h2 - 0.5) * s * 0.7, s * (0.17 + h2 * 0.16), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(20,18,16,0.5)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
  }
  for (const a of game.armies) if (a.rep && (a.purpose === 'work' || a.carry)) {   // a crew at work: hammer; carrying: a stone
    const [sx, sy] = toScreen(a.x, a.y);
    if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) continue;
    pill(sx, sy - Math.max(16, z * 1.2), a.purpose === 'work' ? 'Mending' : `Carrying ${Math.round(a.carry)} stone`, { size: 9, fg: '#f2c14e' });
  }
}
// ---------- the wall's card: click anywhere on a wall ----------
function showWallCard(w) {
  if (!w || !game.walls.includes(w)) { game.wallSel = null; return showBuildingCard(null); }
  cardOf = -2; game.wallSel = w;
  const G = wallGroupOf(w), C = countryAt(w.a), lines = [], btns = [];
  const forts = new Set(); for (const v of G) { forts.add(v.a); forts.add(v.b); }
  $('bc-ic').innerHTML = SVG.fort;
  $('bc-title').textContent = G.length > 1 ? `Wall (${G.length} stretches)` : 'Wall';
  const len = G.reduce((t, v) => t + v.len, 0), cnt = { ok: 0, cracked: 0, breached: 0 };
  for (const v of G) cnt[wallState(v)]++;
  lines.push(`<b>${Math.round(len)} tiles</b> between ${forts.size} fortresses · ${['ok', 'cracked', 'breached'].filter(k => cnt[k]).map(k => `${cnt[k]} ${STATE_WORD[k]}`).join(', ')}`);
  lines.push(`This stretch: ${Math.round(w.len)} tiles, ${STATE_WORD[wallState(w)]} · health ${Math.ceil(wallMax(w) - (w.dmg || 0))} / ${Math.ceil(wallMax(w))}`);
  lines.push(`Your techs make it ${wallTech().toFixed(2)}x as tough to break, and troops on it ${wallDefTech().toFixed(2)}x as hard to beat.`);
  const crews = game.armies.filter(a => a.rep && G.some(v => a.rep === 'w' + wkey(v)) || a.rep && [...forts].some(f => a.rep === 'f' + f));
  const dmgd = G.filter(v => (v.dmg || 0) > 0.01).length + [...forts].filter(f => { const b = buildingAt(f); return b && (b.dmg || 0) > 0.01; }).length;
  if (dmgd) lines.push(crews.length ? `<span class="g">${crews.reduce((t, a) => t + a.n, 0)} soldiers mending it${atWarNow() ? ' (they fetch the stone themselves)' : ' (haulers bring the stone)'}.</span>` : `<span class="a">${dmgd} part${dmgd > 1 ? 's' : ''} damaged: ${!owner[w.a] || !owner[w.b] ? 'retake the land and your soldiers will mend it' : atWarNow() ? 'soldiers mend it in a lull in the fighting' : 'soldiers from a nearby fortress or base will mend it'}.</span>`);
  const lostF = [...forts].filter(f => !owner[f]).length;
  if (lostF) lines.push(`<span class="r">${lostF} of its fortresses are in enemy hands. If the war ends before you take them back, they and their walls are gone for good.</span>`);
  for (const [u, U] of Object.entries(WALLUP)) {
    const has = G.filter(v => v.up && v.up[u]).length, cost = upgradeCost(G, u), open = game.research.done.has(U.tech);
    if (has === G.length) { lines.push(`<span class="g">✓ ${U.name}</span>`); continue; }
    lines.push(`<b>${U.name}</b>${has ? ` (${has} of ${G.length} stretches)` : ''}: ${U.desc}${open ? '' : ` <span class="d">Needs ${TECH[U.tech].name}.</span>`}`);
    if (open && C) btns.push({ label: `${has ? 'Finish' : 'Add'} ${U.name.toLowerCase()} · ${costText(cost)}`, cls: missingFor(cost, C) ? '' : 'go', act: () => { buyWallUpgrade(w, u); refreshCard(true); }, off: !!missingFor(cost, C) });
  }
  fillCard(lines, btns);
}
// the wall under a click (within about a tile, or a few pixels zoomed out)
function wallNear(wx, wy) {
  const r = Math.max(1.2, 14 / cam.zoom);
  let best = null, bd = r;
  for (const w of game.walls) for (let k = 1; k < w.pts.length; k++) {
    const [ax, ay] = w.pts[k - 1], [bx, by] = w.pts[k], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const u = clamp(((wx - ax) * dx + (wy - ay) * dy) / L, 0, 1), d = Math.hypot(ax + dx * u - wx, ay + dy * u - wy);
    if (d < bd) { bd = d; best = w; }
  }
  return best;
}
// the fortress a click is meant for while picking a wall's far end: the nearest one on screen within a big radius
// (bigger still on a touch screen), preferring forts the wall can actually reach
// The first fortress only counts when the click is right on it and nearer than any other: a click meant for the
// second fortress never cancels the wall.
function fortPick(x, y) {
  const a = buildingAt(game.wallFrom);
  if (!a) return null;
  const R = Math.max(TOUCH ? 130 : 110, cam.zoom * 4), onA = Math.max(TOUCH ? 22 : 14, cam.zoom * 0.7);
  const [ax, ay] = toScreen(...tileCenter(a.i)), dA = Math.hypot(ax - x, ay - y);
  let good = null, gd = Infinity, other = null, od = Infinity;
  for (const b of game.buildings) {
    if (b === a || b.type !== 'fort' || !owner[b.i] || underway(b)) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i)), d = Math.hypot(sx - x, sy - y);
    if (d > R) continue;
    if (!wallPlanCached(a, b).why) { if (d < gd) { gd = d; good = b; } }
    else if (d < od) { od = d; other = b; }
  }
  if (dA <= onA && dA < Math.min(gd, od)) return a;
  return good || other;
}
// building a wall: a banner says what to do, with a way out
function wallHint() {
  let el = $('wall-hint');
  if (game.wallFrom < 0) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'wall-hint';
    el.innerHTML = `<span>${say('Building a wall: click another fortress (the glowing ones are in reach)', 'Building a wall: tap another fortress (the glowing ones are in reach)')}</span><button>Cancel</button>`;
    el.querySelector('button').onclick = () => cancelWall();
    document.body.appendChild(el);
  }
}
function cancelWall() { game.wallFrom = -1; wallHint(); toast('Wall cancelled'); }
// picking where a colony ship lands: a banner with a Cancel button (a phone has no Esc)
function colonyHint() {
  let el = $('colony-hint');
  if (!game.colonyPick) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement('div'); el.id = 'colony-hint';
  el.innerHTML = `<span>${say('Colony ship: click where it should land', 'Colony ship: tap where it should land')}</span><button>Cancel</button>`;
  el.querySelector('button').onclick = () => { if (game.colonyPick) cancelAll(); colonyHint(); };
  document.body.appendChild(el);
}
// the fortress nearest a click, generously (the second fort of a new wall is easy to miss)
function fortNear(wx, wy) {
  const r = Math.max(2.5, 34 / cam.zoom);
  let best = null, bd = r;
  for (const b of game.buildings) if (b.type === 'fort' && owner[b.i] && !underway(b)) { const d = Math.hypot(b.i % W + 0.5 - wx, ((b.i / W) | 0) + 0.5 - wy); if (d < bd) { bd = d; best = b; } }
  return best;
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
  for (const n of game.nations) if (n.alive && n.tiles && n.stock) for (const r of RESOURCES) { S[r] += natHave(n, r); D[r] += natWant(n, r); }
  onWorld(0, () => { for (const c of game.countries) if (c.alive && c.tiles) for (const r of RESOURCES) { S[r] += Math.max(0, c.res[r] || 0); D[r] += ((c.store && c.store[r]) || 0) * TRADE.hold; } });
  const v = {};
  for (const r of RESOURCES) v[r] = r === 'gold' ? 1 : PRICE[r] / PRICE.gold * Math.pow((D[r] + 1) / (S[r] + 1), TRADE.e);
  return (mktV = v);
}
const mktPrice = r => mktPrices()[r] || 1;
const mktValue = box => { let v = 0; for (const r in box || {}) v += (box[r] || 0) * mktPrice(r); return v; };
// prices to you rise when you're at war with most of the other nations (owner: "price gouged")
function gouge(n) {
  const others = game.nations.filter(m => m.alive && m.tiles && m !== n && !m.human);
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
const tradeNations = () => game.nations.filter(n => n.alive && n.tiles);

// ---------- a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more) ----------
// offer = { give: { res, towns }, ask: { res, towns } } (give = what you give)
function aiConsider(n, offer) {
  const op = getOp('P', n.id), get = offer.give.res || {}, giv = offer.ask.res || {};
  if (n.hostile) return { accept: false, why: "It won't trade with you while you're at war. Ask for peace first." };
  for (const r in giv) if ((giv[r] || 0) > natHave(n, r) + 0.01) return { accept: false, why: `It doesn't have ${fmtNum(giv[r])} ${r} to give.` };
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
    alTrade(n);                                    // (the Vel'Shari's conditions count trades)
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
  for (const r in deal.give.res) if (deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return toast(`${C.short} doesn't have ${fmtNum(deal.give.res[r])} ${r}`);
  for (const r in deal.ask.res) if (deal.ask.res[r] > natHave(n, r) + 0.01) return toast(`${n.short} no longer has ${fmtNum(deal.ask.res[r])} ${r}`);
  doTrade(n, deal, C);
  game.quotes = game.quotes.filter(x => x !== q);
  notify(`✓ Deal with ${n.short}`, `${costText(deal.ask.res)} on its way to ${C.short}${boxSum(deal.give.res) ? `; your ${costText(deal.give.res)} goes to them` : ''}.`);
  TR.msg = `✓ Deal done with ${n.short}`;
  trDraw();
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
function stepStanding() {
  if (WORLD || !(game.standing || []).length || game.time - (stepStanding.t || 0) < 2) return;
  stepStanding.t = game.time;
  for (const o of game.standing.slice()) {
    const n = game.nations[o.n], C = liveCountry(o.C);
    // either side may cancel: a nation calls it off at war, or when it has come to dislike you
    if (!n || !n.alive || !C) { game.standing = game.standing.filter(x => x !== o); continue; }
    if (n.hostile || getOp('P', n.id) < -40) {
      game.standing = game.standing.filter(x => x !== o);
      notify(`✕ ${n.short} cancels a standing order`, `${standLabel(o)}: ${n.hostile ? "you're at war" : 'they no longer want to deal with you'}.`, null, null, null, true);
      continue;
    }
    if (game.time < o.next) continue;
    const low = o.when === 'you' ? Object.keys(o.get).some(r => (C.res[r] || 0) < lowOf(C, r)) : Object.keys(o.give).some(r => natHave(n, r) < natLow(n, r));
    if (!low) continue;
    const pay = { ...o.give }, get = { ...o.get };
    if (o.mkt) { const d = mktValue(get) - mktValue(pay); if (d > 0) pay.gold = (pay.gold || 0) + Math.round(d * 10) / 10; else if (d < 0) get.gold = (get.gold || 0) + Math.round(-d * 10) / 10; }
    // nobody gives what they're low on themselves
    if (Object.keys(pay).some(r => (C.res[r] || 0) - pay[r] < (r === 'gold' ? 0 : lowOf(C, r)))) continue;
    if (Object.keys(get).some(r => natHave(n, r) - get[r] < (r === 'gold' ? 0 : natLow(n, r)))) continue;
    doTrade(n, { give: { res: pay, towns: [] }, ask: { res: get, towns: [] } }, C);
    o.next = game.time + TRADE.standGap; o.sent++;
  }
}

// ---------- the trade screen ----------
const TR = { p: -1, get: {}, give: {}, side: 'get', pick: 'wood', mkt: true, stand: false, towns: { give: [], ask: [] }, custom: false, msg: '' };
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
function trDraw() {
  const el = $('tr');
  if (!el) return;
  const C = tradeC();
  if (!C) { el.innerHTML = '<div class="md-title">Trade</div><div class="md-body">You have no territory on your home world to trade from.</div>'; return; }
  const list = MK_ORDER.filter(r => resKnown(r) || TR.get[r] || TR.give[r]);
  if (!list.includes(TR.pick)) TR.pick = list[0];
  const ns = tradeNations(), n = TR.p >= 0 ? game.nations[TR.p] : null, human = n && n.human && rivals();
  const coin = `<span class="mk-coin">${SVG.goldI}</span>`;
  const chip = (box, side) => Object.keys(box).filter(r => box[r] > 0).map(r => `<span class="tr-item"><span class="ri">${SVG[RES_ICON[r]]}</span>${fmtNum(box[r])} ${r}<button data-del="${side}:${r}" title="Remove">✕</button></span>`).join('') || '<span class="d">nothing yet</span>';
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
    <label class="tr-opt"><input type="checkbox" id="tr-mkt" ${TR.mkt ? 'checked' : ''}> Settle the difference in gold at the market price</label>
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
  if ($('tr-mkt')) $('tr-mkt').onchange = () => { TR.mkt = $('tr-mkt').checked; trDraw(); };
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
  for (const r in deal.give.res) if (!opt.stand && deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return { accept: false, why: `${C.short} only has ${fmtNum(Math.max(0, C.res[r] || 0))} ${r}.` };
  if (rivals() && n.human) { rivOffer('trade', { give: deal.give.res, ask: deal.ask.res }); return { accept: true, why: 'Offer sent: they decide.' }; }
  if (n.hostile) return { accept: false, why: `You're at war with ${n.short}.` };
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
    for (const r in deal.give.res) if (deal.give.res[r] > Math.max(0, C.res[r] || 0) + 0.01) return { accept: false, why: `${C.short} no longer has ${fmtNum(deal.give.res[r])} ${r}.` };
    const r = gift ? { accept: true, why: 'They gladly accept your gift (opinion up).' } : aiConsider(n, deal);
    if (r.accept) doTrade(n, deal, C);
    return r.accept ? r : withCounter(n, r, 'trade', { offer: deal });
  }, gift ? 'Your gift is on its way to them.' : `${boxSum(deal.ask.res) ? `${costText(deal.ask.res)} on its way to ${C.short}` : 'Done'}${boxSum(deal.give.res) ? `; your ${costText(deal.give.res)} goes to them` : ''}.`);
}
// ask every nation for its price: a courier (or message) to each; the prices come back one by one into the trade screen
function tradeAskAll(get, give, cid) {
  const C = onWorld(0, () => liveCountry(cid)) || tradeC(), ns = tradeNations().filter(n => !n.human);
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
    lines.push(`Stock: ${['wood', 'stone', 'iron'].map(r => `${Math.floor(st.res[r])} ${r}`).join(', ')} · level ${st.level}`);
    lines.push(`Its people are all scientists: each counts ${S.research}x toward your research.`);
    const E = S.expand, can = Object.keys(E).every(r => st.res[r] >= E[r]);
    btns.push({ label: `Expand: +${S.cap} room · ${costText(E)} from its stock`, cls: can ? 'go' : '', act: () => { expandStation(st); refreshCard(true); }, off: !can });
    lines.push(bestComputer() >= 0 ? 'Supplied by your launch pads: a supply mission joins their queue whenever it needs people or goods.' : '<span class="a">Supply rockets need a computer to steer them: build a central computer and your launch pads supply it by themselves.</span>');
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
  else if (b.site) lines.push(`<span class="a">${(b.site.cars || 0) > 0 ? `Materials on their way: ${b.site.cars} hauler${b.site.cars > 1 ? 's' : ''}${boxSum(siteHaul(b.site)) - (b.site.claim || 0) >= 0.5 ? `, ${Math.ceil(boxSum(siteHaul(b.site)) - (b.site.claim || 0))} more to carry` : ''}` : (b.site.pending || 0) > 0.5 ? 'Materials on their way by train' : b.site.ready ? 'Waiting for a free car (buy more at any settlement)' : 'Waiting for ' + (Object.entries(b.site.need).filter(([, v]) => v >= 0.5).map(([r, v]) => `${Math.ceil(v)} ${r}`).join(', ') || 'a delivery')}</span>`);
  if (b.type === 'settlement') lines.push(`Holds ${Math.round(settlementCap(b))} people from ${b.tiles} tiles in reach. Roads join it to the other settlements of ${C ? C.short : 'its domain'} by themselves, and haulers bring harvests here.`);
  if ((b.type === 'base' || b.type === 'fort') && !underway(b) && C && unitStats().type) btns.push({ label: `Hire ${MERC.n} troops · ${mercCost()} gold${goldOf(C) < mercCost() && buyImportPlan(b, { gold: mercCost() }) ? ' (import…)' : ''}`, act: () => { hireTroops(b); refreshCard(true); }, off: (goldOf(C) < mercCost() && !buyImportPlan(b, { gold: mercCost() })) || (b.units || 0) >= garrisonCap(b) - 0.5 });
  if (b.type === 'settlement' && !underway(b)) btns.push({ label: `Trade · ${fmtNum(goldOf(C))} gold`, tip: 'Buy, sell and swap with the nations', act: () => showMarket() });
  if (b.type === 'settlement') for (const key of (game.noRoad || []).filter(k => k.split(':').map(Number).includes(b.i))) btns.push({ label: 'Rebuild the deleted road', act: () => { roadRebuild(key); refreshCard(true); } });
  if (b.type === 'settlement' && !underway(b) && C) {     // its share of the domain's stock
    const inv = invOf(b), list = RESOURCES.filter(r => (inv[r] || 0) >= 0.5 && resKnown(r));
    const P = invPull(b, C);
    // laid out like the stock at the top of the screen: icon, name, amount, and how full its share of the stores is
    const box = r => { const cap = C.store && C.store[r] ? C.store[r] : 0, f = cap ? clamp((inv[r] || 0) / cap, 0, 1) : 0;
      return `<div class="inv-res"><span class="ic">${SVG[RES_ICON[r]] || ''}</span><div><div class="lbl">${r.toUpperCase()}</div><div class="val">${fmtNum(inv[r] || 0)}</div>${cap ? `<div class="store"><div style="width:${Math.round(f * 100)}%;background:${RES_COLOR[r] || '#c9ced6'}"></div></div>` : ''}</div></div>`; };
    lines.push(list.length ? `<div class="inv-grid" title="Goods gather here because it is ${P.why.join(', ')}. Whoever captures it takes what is stored in it.">${list.map(box).join('')}</div>` : '<span class="d">Nothing stored here yet.</span>');
  }
  if (b.type === 'base' || b.type === 'fort') lines.push(`<b class="g">${Math.floor(b.units || 0)} / ${garrisonCap(b)} ${unitStats().type.name}</b>${b.training ? ' · training' : ''}${b.incoming ? ` · ${b.incoming} on the way` : ''}${b.oil != null && unitStats().type.oil ? ` · ${fmtNum(b.oil)} oil` : ''}`);
  if (b.type === 'fort' && !underway(b)) {
    const st = fortState(b), ws = fortWalls(b.i);
    lines.push(st === 'breached' ? '<span class="r">Breached: it shelters no one until your soldiers mend it.</span>' : `Land within ${CFG.walls.fortReach} tiles is ${(CFG.walls.fortDefense * wallDefTech() * (st === 'cracked' ? 0.6 : 1)).toFixed(1)}x harder for raiders to take${st === 'cracked' ? ' (cracked: weaker until mended)' : ''}.`);
    lines.push(`Health ${Math.ceil(fortMax(b) - (b.dmg || 0))} / ${Math.ceil(fortMax(b))}${b.dmg > 0.01 ? (game.armies.some(a => a.rep === 'f' + b.i) ? ' · <span class="g">being mended</span>' : ' · waiting to be mended') : ''}`);
    if (ws.length) btns.push({ label: `Wall: upgrades and repairs (${wallGroupOf(ws[0]).length} stretch${wallGroupOf(ws[0]).length > 1 ? 'es' : ''})`, act: () => showWallCard(ws[0]) });
  }
  if (HARVESTS[b.type] && b.work) {
    const w = DEP_KINDS.filter(k => b.work[k]).map(k => `${b.work[k]} ${k === 'wheat' ? 'field' : k} tiles`).join(', ');
    const load = boxSum(b.buf || {});
    lines.push(`Works ${w || 'nothing in reach'}${load >= 0.5 ? ` · ${fmtNum(load)} waiting for a hauler` : ''}`);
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
  if ((b.type === 'fort' || b.type === 'base' || b.type === 'settlement') && !underway(b) && (b.units || 0) >= 1) btns.push({ label: 'Transfer troops…', act: () => showTransfer(b) });
  if (b.type === 'settlement' && (b.units || 0) >= 1) lines.push(`<b>${Math.floor(b.units)} troops</b> stay here: this territory has no fortress or base left.`);
  if (b.type === 'fort' && !underway(b) && isUnlocked('fort')) btns.push({ label: 'Build a wall…', act: () => { game.wallFrom = b.i; showBuildingCard(null); wallHint(); } });
  // a settlement, port or airport: your cars, boats or planes. Buy more; order the whole fleet upgraded.
  const fk = { settlement: 'car', port: 'boat', airport: 'plane' }[b.type];
  if (fk && !underway(b) && tierOpen(fk) >= 0) {
    const F = fleetSummary(fk), T = FLEET[fk].tiers[Math.max(0, F.tgt)], busy = fk === 'car' ? F.list.filter(v => v.job).length : F.list.filter(v => v.cargo).length;
    const tiers = {};
    for (const v of F.list) { const n = FLEET[fk].tiers[workTier(v)].name; tiers[n] = (tiers[n] || 0) + 1; }
    lines.push(`<b>${F.count} ${FLEET[fk].name}</b>${F.count ? ` (${Object.entries(tiers).map(([n, k]) => `${k} ${n.toLowerCase()}`).join(', ')}) · ${busy} busy` : ''}${fk === 'car' ? ` · carrying ${T.cargo} each` : ''}`);
    btns.push({ label: `Buy ${T.name.toLowerCase().replace(/s$/, '')} · ${costText(T.cost)}${fk === 'car' && C && missingFor(T.cost, C) && buyImportPlan(b, T.cost) ? ' (import…)' : ''}`, cls: 'go', act: () => { buyVehicle(fk, b.i); if (!modalOpen) showBuildingCard(b); } });
    if (fk === 'car' && C) {                         // call one over from where your haulers have least to do
      const coming = game.cars.filter(v => !v.gone && v.call && v.call.to === b.i && (v.call.w || 0) === WORLD).length;
      if (coming) lines.push(`<span class="g">${coming} hauler${coming > 1 ? 's' : ''} on the way here, as you asked.</span>`);
      btns.push({ label: `Request ${carWord()}`, act: () => askPorter(b) });
    }
    if (fk !== 'car') vesselBtn(b, lines, btns);   // round 30: Request boat / plane
    if (F.behind && F.tgt > 0) lines.push(`<span class="a">Upgrading to ${FLEET[fk].tiers[F.tgt].name.toLowerCase()}: ${F.behind} still to refit (${costText(F.leftCost)} left), each as it next calls in.</span>`);
    if (F.up) btns.push({ label: `Upgrade all to ${F.up.name.toLowerCase()} · ${costText(F.upCost)}`, act: () => { orderUpgrade(fk); showBuildingCard(b); } });
  }
  // a rail station: upgrade every train (steam, diesel, electric bullet trains)
  if (b.type === 'station' && !underway(b) && tierOpen('rail') >= 0) {
    vesselBtn(b, lines, btns);                     // round 30: Request train
    const F = fleetSummary('rail'), T = FLEET.rail.tiers, tiers = {};
    for (const v of F.list) { const n = T[Math.max(0, v.tier)].name; tiers[n] = (tiers[n] || 0) + 1; }
    lines.push(`<b>${F.count} train${F.count === 1 ? '' : 's'}</b>${F.count ? ` (${Object.entries(tiers).map(([n, k]) => `${k} ${n.toLowerCase()}`).join(', ')})` : ': each rail line comes with one'}`);
    if (F.behind && F.tgt > 0) lines.push(`<span class="a">Upgrading to ${T[F.tgt].name.toLowerCase()}: ${F.behind} still to refit (${costText(F.leftCost)} left).</span>`);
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
    const txt = Object.entries(box).filter(([, v]) => v >= 0.5).map(([r, v]) => `${fmtNum(v)} ${r}`).join(', ');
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
    lines.push(`Upkeep: <b>${perSec(B.gold)} gold and ${perSec(B.wheat)} wheat a second</b> (${Math.round(B.share * 100)}% of your realm's gold income and of its wheat to spare). It grows with your realm's size, income and progress. Gold must be paid in full; with less than half the wheat it closes.`);
    btns.push(game.uniOff ? { label: '🎓 Open the university', tip: 'Start paying its upkeep again', act: () => setUniOn(true) } : { label: '🎓 Close the university', tip: 'Stops the upkeep and research from Mechanics on', act: () => setUniOn(false) });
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
  if (b.type === 'drill' && !underway(b)) lines.push(`Pumps ${(CFG.rocket.drillFuel * (C ? C.sat ?? 1 : 1)).toFixed(2)} fuel/s into the rockets on ${C ? C.short : 'its domain'}'s launch pads${C && C.space && C.space.pads ? '' : ' (no launch pad yet: it waits)'}.`);
  for (const [t, d] of Object.entries(CFG.buildings)) {          // upgrades that sit on this one
    const from = Array.isArray(d.from) ? d.from : [d.from];
    if (!underway(b) && !b.site && from.includes(b.type) && isUnlocked(t)) btns.push({ label: `Upgrade: ${d.name}`, act: () => { showBuildingCard(null); setTool(t); if (game.ghost) { game.ghost.i = b.i; game.ghost.set = true; updateConfirm(); } } });
  }
  if (idleCollector(b)) lines.push('<span class="r">Nothing to harvest here: nothing in its reach is left for it to work. Deconstruct it, or build it somewhere else.</span>');
  if (owner[b.i] && C) {                           // taking it down
    if (b.raze) lines.push(b.raze.stage === 'haul' ? `<span class="a">${b.raze.abort ? 'Aborted' : 'Being taken down'}: waiting for a hauler to carry ${b.raze.h && boxSum(b.raze.h.res) >= 0.5 ? costText(Object.fromEntries(Object.entries(b.raze.h.res).map(([r, n]) => [r, Math.round(n)]))) : 'the materials'} to the nearest settlement.</span>` : '<span class="a">Coming down…</span>');
    else if (b.site) btns.push({ label: b.site.type !== b.type ? 'Abort upgrade' : 'Abort construction', act: () => askAbort(b) });
    else btns.push({ label: 'Deconstruct', act: () => askRaze(b) });
  }
  fillCard(lines, btns);
}
// ---------- the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons ----------
let PADINFO = false, MQD = null, mqBound = false;
function padCard(b, C, lines, btns) {
  const info = lines.splice(0), keep = btns.splice(0);   // the general lines go under ⓘ, hidden (owner); Connect to road goes last
  const R = CFG.rocket, sp = (C && C.space) || { drills: 0 }, mine = shDocked(b);
  info.push(sp.drills ? `Fuel from ${sp.drills} ice drill${sp.drills > 1 ? 's' : ''} (${(sp.drills * R.drillFuel * (C.sat ?? 1)).toFixed(1)}/s, shared)` : `<span class="a">No ice drills in ${C ? C.short : 'this domain'}: fuel comes from burning oil (${R.padOil}/s for ${R.padOil * R.oilFuel} fuel/s). Ice drills on the polar caps are free.</span>`);
  if (mine) info.push(`Reusable rocket here: ${shMk(mine).name} (cargo ${shCargo(mine)}, range ${Math.round(shRange(mine))}: ${WORLDS.filter(P => P.id !== WORLD && reachFrom(mine, WORLD, P.id)).map(P => P.short).join(', ') || 'stations only'}).`);
  if (game.shuttles.some(x => x.w === WORLD && x.pad === b.i && x.state === 'aside')) info.push('A reusable rocket waits beside the pad while a one-way rocket uses it.');
  const away = C ? game.shuttles.filter(x => !x.dead && x.c === C.id && x !== mine).length : 0;
  if (away) info.push(`${away} more reusable rocket${away > 1 ? 's' : ''} of ${C.short} elsewhere (on other pads, flying, or landed).`);
  if (game.research.done.has('reusable') && bestComputer() < 0) info.push('<span class="a">Reusable rockets fly themselves: they need a central computer (Computing) somewhere in your empire.</span>');
  info.push('Rockets are made at a rocket factory and brought to the pads. Missions to supply your space stations and your other worlds are added by themselves (AUTO).');
  const now = padNow(b), nx = padNext(b), Q = mqQueue(WORLD), x = id => `<button class="mq-x" data-del="${id}" title="Take it off">✕</button>`;
  const row = (m, cls, extra, n, S) => `<div class="mq-row ${cls}" data-id="${m.id}">${n ? `<b class="mq-n">${n}</b>` : ''}<span class="mq-ic">${mqIcon(m)}</span><div class="mq-tx"><div class="mq-nm">${mqName(m)}${m.auto ? '<span class="mq-auto">AUTO</span>' : ''}</div><div class="mq-dt${S && S.warn ? ' a' : ''}">${S ? S.t : mqDetail(m)}</div>${S && S.f >= 0 ? `<div class="mq-bar"><i style="width:${Math.round(clamp(S.f, 0, 1) * 100)}%"></i></div>` : ''}</div>${extra}</div>`;
  let h = '<div class="mq-sec">THIS PAD</div>';
  h += now ? row(now, 'now', `<span class="mq-tag">NOW</span>${x(now.id)}`, 0, mqStatus(b, now)) : '<div class="mq-empty">No mission. Add one with Build… or Colony ship…, or fly the rocket yourself.</div>';
  if (nx) h += row(nx, 'next', `<span class="mq-tag">NEXT</span>${x(nx.id)}`);
  h += `<div class="mq-sec">WAITING FOR ANY PAD ${WORLD ? 'ON ' + WORLDS[WORLD].name.toUpperCase() : 'ON YOUR HOME WORLD'} <span>${Q.length} mission${Q.length === 1 ? '' : 's'}</span></div>`;
  h += Q.length ? `<div class="mq-q">${Q.map((m, j) => row(m, '', `${x(m.id)}<span class="mq-grip" data-id="${m.id}">≡</span>`, j + 1)).join('')}</div><div class="mq-hint">The top one goes to the first pad here with room. Drag ≡ to change the order (up as far as NEXT). ✕ takes one off.</div>` : '<div class="mq-empty">Nothing waiting.</div>';
  h += `<details class="mq-info"${PADINFO ? ' open' : ''}><summary>ⓘ About this pad</summary>${info.map(l => `<div>${l}</div>`).join('')}</details>`;
  lines.push(h);
  btns.push({ label: 'Build…', tip: 'space station, megaprojects', cls: 'blue', act: () => buildSheet(b) });
  const domes = game.research.done.has('domes');
  btns.push({ label: 'Colony ship…', tip: domes ? 'to a world in reach' : 'needs Bubble Habitats', cls: 'blue', off: !domes, act: () => colonySheet(b) });
  const st = rocketState(b), fly = padBusy(b) ? 'a reusable rocket is on the pad' : st === 'ready' ? '' : st === 'fuelling' ? `rocket fuelling: ${Math.floor(b.rocket.fuel / R.tank * 100)}%` : 'no one-way rocket on the pad';
  btns.push({ label: 'Fly the rocket', tip: fly || 'you steer it; skips the queue', cls: fly ? '' : 'go', off: !!fly, act: () => launchRocket(b) });
  if (mine && game.research.done.has('reusable')) { const nk = SHUTTLE_MK[(mine.mk || 0) + 1]; if (nk) btns.push({ label: `Refit to ${nk.name} · ${costText(nk.cost)}`, tip: 'bigger hold, longer range', act: () => { upgradeShuttle(mine, C); refreshCard(true); }, off: !game.research.done.has(nk.tech) || (C && !!missingFor(nk.cost, C)) }); }
  for (const k of keep) { k.cls = ((k.cls || '').replace('go', '') + ' mini').trim(); btns.push(k); }
  mqBind();
}
// the card's mission rows: ✕, dragging by ≡, and the ⓘ section (bound once to the card's body)
function mqBind() {
  if (mqBound) return;
  mqBound = true;
  const body = $('bc-body');
  body.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('mq-info')) PADINFO = e.target.open; }, true);
  body.addEventListener('click', e => { const d = e.target.closest('[data-del]'); if (d) { missionDrop(+d.dataset.del); refreshCard(true); } });
  body.addEventListener('pointerdown', e => {
    const g = e.target.closest('.mq-grip'), el = g && g.closest('.mq-row');
    if (!el) return;
    e.preventDefault();
    MQD = { id: +g.dataset.id, el, y0: e.clientY, to: null, pad: cardOf };
    el.classList.add('drag');
    try { g.setPointerCapture(e.pointerId); } catch (er) { /* (older browsers) */ }
  });
  const move = e => {
    if (!MQD) return;
    e.preventDefault();
    MQD.el.style.transform = `translateY(${e.clientY - MQD.y0}px)`;
    const box = body.querySelector('.mq-q'), next = body.querySelector('.mq-row.next') || body.querySelector('.mq-row.now'), r = box.getBoundingClientRect();
    if (e.clientY < r.top + 16) box.scrollTop -= 8; else if (e.clientY > r.bottom - 16) box.scrollTop += 8;
    const rows = [...box.querySelectorAll('.mq-row')].filter(q => q !== MQD.el);
    MQD.to = undefined;
    for (const q of rows) { const qr = q.getBoundingClientRect(); if (e.clientY < qr.top + qr.height / 2) { MQD.to = +q.dataset.id; break; } }
    if (MQD.to === undefined) MQD.to = null;
    if (next && e.clientY < next.getBoundingClientRect().bottom) MQD.to = 'next';
    body.querySelectorAll('.mq-row.drop').forEach(q => q.classList.remove('drop'));
    const at = MQD.to === 'next' ? body.querySelector('.mq-row.next') || body.querySelector('.mq-row.now') : MQD.to != null ? rows.find(q => +q.dataset.id === MQD.to) : null;
    if (at) at.classList.add('drop');
  };
  const up = () => {
    if (!MQD) return;
    const D = MQD; MQD = null;
    if (D.to === 'next') missionMove(D.id, WORLD, D.pad, null);
    else if (D.to !== undefined) missionMove(D.id, null, null, D.to);
    refreshCard(true);
  };
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
// a pop-up list of rows, each with its own buttons (Build…, Colony ship…)
function sheetModal(title, sub, rows) {
  showModal(`<div class="md-title">${title}</div><div class="md-body">${sub}</div><div class="sh-rows">${rows.map((r, k) => `<div class="sh-row${r.off ? ' off' : ''}"><span class="sh-ic">${r.ic}</span><div class="sh-tx"><div class="sh-nm">${r.name}</div><div class="sh-dt">${r.dt || ''}</div>${r.prog != null ? `<div class="mq-bar"><i style="width:${Math.round(clamp(r.prog, 0, 1) * 100)}%"></i></div>` : ''}</div><div class="sh-bt">${(r.btns || []).map((x, j) => `<button data-k="${k}:${j}" class="${x.cls || ''}"${x.off ? ' disabled' : ''}>${x.label}</button>`).join('')}</div></div>`).join('')}</div>`, [{ label: 'Close', act: () => {} }]);
  document.querySelectorAll('#md-text .sh-row button').forEach(el => el.addEventListener('click', () => { const [k, j] = el.dataset.k.split(':').map(Number); closeModal(); rows[k].btns[j].act(); }));
}
function buildSheet(b) {
  const rows = [], cost = STATION_ORDER.cost;
  rows.push({ ic: '🛰', name: 'Space station', dt: WORLD ? `Stations orbit ${WORLDS[0].name} only: add one from a pad there` : `${costText(cost)} · one mission; supplied by itself after`, off: !!WORLD,
    btns: [{ label: 'Add', cls: 'go', off: !!WORLD, act: () => { missionAdd({ k: 'station' }); refreshCard(true); } }] });
  for (const k of ['dyson', 'warp']) {
    const K = MEGA[k], M = megaOf(k), tech = k === 'dyson' ? 'dyson' : 'casimir', ic = k === 'dyson' ? '☀️' : '🌀';
    if (k === 'dyson') normalizeDyson();
    if (!game.research.done.has(tech)) { rows.push({ ic, name: K.name, dt: `Needs ${TECH[tech] ? TECH[tech].name : tech}`, off: true }); continue; }
    const re = () => refreshCard(true);
    if (!M) rows.push({ ic, name: K.name, dt: `${K.runs} loads of ${costText(megaChunk(k))} · ${k === 'dyson' ? 'power for every world, from the sun' : 'reach other worlds almost at once'}`, btns: [{ label: 'Start', cls: 'go', act: () => { startMega(k, b); re(); } }] });
    else if (M.stage === 'building') rows.push({ ic, name: `${K.name} · ${M.runs} of ${K.runs} loads up`, prog: M.runs / K.runs,
      dt: M.paused ? `Paused: what is built stays${k === 'dyson' && M.runs ? ' and gives its power' : ''}` : `${k === 'dyson' && M.runs ? `each receiver gets ${Math.round(CFG.buildings.receiver.gen * dysonPower())} MW now · ` : ''}its loads are in the queue`,
      btns: [M.paused ? { label: 'Resume', cls: 'go', act: () => { megaResume(k); re(); } } : { label: 'Pause', act: () => { megaPause(k, true); re(); } }, { label: 'Cancel…', cls: 'danger', act: () => askMegaCancel(k) }] });
    else if (M.stage === 'boom') rows.push({ ic, name: K.name, dt: 'Self-destructing' });
    else if (M.stage === 'down') rows.push({ ic, name: K.name, prog: M.t / M.T, dt: 'Your reusable rockets are bringing it down: half of what it cost comes back' });
    else rows.push({ ic, name: K.name, dt: k === 'dyson' ? 'Complete: Dyson receivers on any world pour out power' : `Ready, in orbit round ${WORLDS[M.w].name}`, btns: [{ label: 'Dismantle…', act: () => askMegaCancel(k) }] });
  }
  sheetModal('Build in space', 'Each choice adds its missions to the end of the queue.', rows);
}
function colonySheet(b) {
  const C = countryAt(b.i), why = colonyReady(b, true), rows = [];
  for (const P of WORLDS) {
    if (P.id === WORLD) continue;
    const n = worldGenerated(P.id) ? new Set(worldBuildings(P.id, 'settlement').map(x => x.c)).size : 0;
    rows.push({ ic: P.id === 1 ? '🌕' : P.id === 2 ? '🔴' : '🌍', name: P.id ? WORLDS[P.id].name.replace(/^the /, 'The ') : 'Your home world',
      dt: `${worldGap(WORLD, P.id)} s trip · ${P.id ? 'no air to breathe: bubble habitats' : 'air, water, green land'}${n ? ` · you have ${n} territor${n > 1 ? 'ies' : 'y'} there` : ''}`,
      btns: [{ label: 'Choose', cls: 'go', act: () => (mqReuseOk() ? askColonyKind(b, P.id) : startColony(b, P.id)) }] });
  }
  sheetModal('Send a colony ship', `${COLONY.people} settlers from ${C ? C.short : 'this territory'}; then you pick the landing spot.${why ? ` <span class="a">${why}.</span>` : ''}`, rows);
}
// with reusable rockets: an ordinary colony ship, or a big settler ship that uses one up (round 29, kept: owner's answer a)
function askColonyKind(b, w) {
  const big = bigColonyWhy(b, w);
  showModal(`<div class="md-title">Colony ship to ${WORLDS[w].name}</div><div class="md-body"><b>Ordinary:</b> a one-way rocket, ${COLONY.people} settlers and a starter kit; a new colony gets a greenhouse farm.<br><b>Big settler ship:</b> uses up a reusable rocket: ${SETTLE.people} settlers, a full hold of goods you choose, and half of what the rocket cost.${big ? `<br><span class="a">Big settler ship: ${big.charAt(0).toLowerCase() + big.slice(1)}.</span>` : ''}</div>`,
    [{ label: 'Ordinary colony ship', cls: 'go', act: () => startColony(b, w) }, { label: 'Big settler ship…', off: !!big, act: () => askSettleGoods(b, w) }, { label: 'Cancel', act: () => {} }]);
}
// the rocket factory's card: the kind it makes (one picked, the others greyed), Make one, and what it's doing
function fabCard(b, C, lines, btns) {
  const F = fabState(b), kinds = fabKinds(), off = fabOff(), w = WORLD, n = byType('rocketfab').filter(q => q.type === 'rocketfab' && owner[q.i] && !underway(q)).length;
  btns.unshift({ label: off ? 'Rocket factories: OFF · switch on' : 'Rocket factories: ON · switch off', tip: `all ${n > 1 ? n + ' of them' : 'of them'} on ${w ? WORLDS[w].name : 'this world'}`, cls: off ? 'go' : '', act: () => { setRocketFabs(w, off); refreshCard(true); } });
  if (off) lines.push(`<span class="a">Switched off</span> (every rocket factory of yours on ${w ? WORLDS[w].name : 'this world'}): no rockets are made, and no power is used. A rocket half built waits.`);
  if (kinds.length && !kinds.includes(F.kind)) F.kind = kinds[0];
  const cur = F.cur ? `<b>Building:</b> a ${FAB_NAME[F.cur.kind].toLowerCase()}${F.cur.auto ? ' for a launch pad that needs one' : ''}, ${Math.min(99, Math.floor(F.t / FAB.T[F.cur.kind] * 100))}%.` : F.wait ? `<span class="a">Next rocket: ${F.wait}.</span>` : 'Idle.';
  lines.push(cur);
  if (F.q.length) lines.push(`On order: ${F.q.length} (${['oneway', 'reuse'].map(k => [k, F.q.filter(x => x === k).length]).filter(x => x[1]).map(([k, n]) => `${n} ${FAB_NAME[k].toLowerCase()}${n > 1 ? 's' : ''}`).join(', ')}).`);
  if (F.st) lines.push(`<span class="g">${F.st} one-way rocket${F.st > 1 ? 's' : ''} ready here:</span> haulers carry ${F.st > 1 ? 'them' : 'it'} to empty launch pads.`);
  const away = game.shuttles.filter(sh => sh.w === WORLD && sh.at === b.i && (sh.state === 'landed' || sh.state === 'tow'));
  if (away.length) lines.push(away[0].note ? `<span class="a">A reusable rocket waits here: ${away[0].note.toLowerCase()}.</span>` : 'A reusable rocket is being towed to a launch pad.');
  lines.push('It also makes, by itself, the rockets your launch pads\' missions are waiting for (reusable ones only until there are enough).');
  for (const k of ['oneway', 'reuse']) {
    const why = fabWhy(k, C);
    if (k === 'reuse' && !game.research.done.has('reusable')) continue;   // not shown until it's researched
    btns.push({ label: (F.kind === k ? '● ' : '') + FAB_NAME[k], tip: why || costText(fabCost(k, C)), cls: F.kind === k ? 'mini sel' : 'mini dim', off: !!why, act: () => { setFabKind(b.i, k); refreshCard(true); } });
  }
  const why = fabWhy(F.kind, C);
  btns.push({ label: 'Make one', tip: why || `a ${FAB_NAME[F.kind].toLowerCase()} · ${costText(fabCost(F.kind, C))}`, cls: why ? '' : 'go', off: !!why || F.q.length >= FAB.maxQ, act: () => { fabMakeOne(b.i); refreshCard(true); } });
  if (F.q.length) btns.push({ label: 'Cancel one', tip: 'the last one ordered', act: () => { fabCancel(b.i); refreshCard(true); } });
}
// the card's text and buttons (left alone when nothing changed, so a refresh never swallows a tap)
function fillCard(lines, btns) {
  game.cardAt = game.time;
  if (MQD || (CARD_HELD && Date.now() - CARD_HELD < 4000)) return;   // (a finger is on the card: rebuilding it now would swallow the tap or the drag)
  const key = cardOf + '@' + lines.join('|') + '#' + btns.map(x => x.label + (x.tip || '') + !!x.off).join('|');
  if ($('bcard').dataset.key === key && $('bcard').classList.contains('show')) return;
  $('bcard').dataset.key = key;
  $('bc-body').innerHTML = lines.map(l => `<div>${l}</div>`).join('');
  const wrap = $('bc-btns');
  wrap.innerHTML = '';
  for (const x of btns) {
    const el = document.createElement('button');
    el.textContent = x.label; if (x.cls) el.className = x.cls; el.disabled = !!x.off;
    if (x.tip) { const t = document.createElement('small'); t.textContent = x.tip; el.appendChild(t); el.classList.add('tipped'); }   // what it does, in small print on the button
    el.addEventListener('click', x.act);
    wrap.appendChild(el);
  }
  $('bcard').classList.add('show');
}

