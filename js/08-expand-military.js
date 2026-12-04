'use strict';
// Game Trial · js/08-expand-military.js · Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids.
// Part 8 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// pushes (left-click) and expeditions (right-click)
// ======================================================================
let pushId = 0;
// people per click come from the country that will do the work
const sendFrom = C => Math.floor((C ? freePeople(C) : 0) * game.sendPct / 100);

function startPush(tx, ty) {
  const b = biome[idx(tx, ty)];
  if (b === OCEAN) return toast(`Can't expand into water. ${say('Right-click', 'Long-press')} to send a boat expedition.`);
  if (b === ICE || b === VOID) return toast('Nothing to claim there: that is the edge of the world.');
  if (!frontier.size) return toast('Nowhere left to expand');
  const { country: src } = nearestCountryTo(tx, ty);
  const n = sendFrom(src);
  if (n < 1) return toast(`${src.short} doesn't have enough people. Wait for them to regrow.`);
  src.people -= n;
  game.pushes.push({ id: pushId++, country: src.id, tx, ty, budget: n, start: n, work: 0, mx: null, my: null, lx: null, ly: null });
}

function stepPush(p, dt) {
  const owner0 = liveCountry(p.country);           // follow merges
  if (!owner0) { p.done = true; return; }
  const cid = p.country = owner0.id;
  p.work += CFG.pushWorkPerSec(p.budget) * dt;
  const grassCost = CFG.tileCost.grass;
  if (p.work < 1) return;
  // The front: this country's frontier tiles within a band of the closest one to the target.
  // Inside the band, pick randomly (preferring tiles already hugged by territory),
  // so the border advances as a wide, slightly ragged front instead of a spike.
  let minD = Infinity;
  const mine = [];
  for (const i of frontier) {
    if (aiOf[i]) continue;                         // people only claim free land: taking a nation's land is for troops
    const x = i % W, y = (i / W) | 0;
    let on = 0, ours = false;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (owner[n]) { on++; const c = liveCountry(countryOf[n]); if (c && c.id === cid) ours = true; }
    }
    if (!ours) continue;
    const d = Math.hypot(x - p.tx, y - p.ty);
    mine.push({ i, d, on });
    if (d < minD) minD = d;
  }
  const band = 4 + Math.sqrt(p.start) * 1.3;
  const cands = [];
  for (const m of mine) if (m.d <= minD + band) cands.push({ i: m.i, s: (m.d - minD) / band * 1.2 - m.on * 0.45 + rng() });
  cands.sort((a, b) => a.s - b.s);
  for (const c of cands) {
    if (owner[c.i] || aiOf[c.i]) continue;
    const cost = tileCost(c.i), work = cost / grassCost;
    if (cost > p.budget) continue;
    if (work > p.work) break;
    p.work -= work; p.budget -= cost;
    claim(c.i, cid);
    // marker follows the part of the front closest to the target
    const cx = c.i % W + 0.5, cy = ((c.i / W) | 0) + 0.5;
    if (p.lx == null || Math.hypot(cx - p.tx, cy - p.ty) < Math.hypot(p.lx - p.tx, p.ly - p.ty) + 1.5) { p.lx = cx; p.ly = cy; }
    if (p.work < 1) break;
  }
  const cheapest = cands.length ? Math.min(...cands.slice(0, 40).map(c => tileCost(c.i))) : Infinity;
  if (!cands.length || p.budget < cheapest || p.budget < grassCost) p.done = true;
}

// the tile just outside a country's border that's closest to a spot (falls back to its centre)
function borderTileOf(C, tx, ty) {
  let best = -1, bd = Infinity;
  for (const i of frontier) {
    const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
    if (d >= bd) continue;
    const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of DIRS4) {
      const n = idx(x + dx, y + dy);
      if (inb(x + dx, y + dy) && owner[n] && liveCountry(countryOf[n]) === C) { best = i; bd = d; break; }
    }
  }
  return best >= 0 ? best : idx(Math.floor(C.lx), Math.floor(C.ly));
}
// Right-click sends an expedition out of the country you're viewing, from its border nearest the click.
// You drive it yourself (see driveStep); `auto` is the old straight-line trip, kept for the playtest bot.
function launchExpedition(tx, ty, { auto = false } = {}) {
  // co-op: the second player's expeditions find their own way to the spot (the host's game runs them, and nobody there is at the wheel)
  const coop = !!MP.role && !mpRival() && (mpGuest() || buildAuto === 'remote');
  if (coop) auto = true;
  const t = idx(tx, ty);
  if (owner[t]) return toast(`That land is already yours. ${say('Right-click', 'Long-press')} outside your border to send an expedition that way.`);
  if (auto) {
    if (!isLand(t)) return toast('Pick a land tile for the expedition');
    if (aiOf[t]) return toast(`That's ${nationAt(t).full}. Take it by pushing in from your border (${say('left-click', 'tap')}), or shell it first.`);
  }
  const near = nearestCountryTo(tx, ty), src = activeCountry() || (near && near.country);
  if (!src || !src.alive) return toast('You have no territory on this world yet.');
  const tile = borderTileOf(src, tx, ty);
  const n = sendFrom(src);
  if (n < 2) return toast(`${src.short} doesn't have enough people for an expedition`);
  let [sx, sy] = [tile % W + 0.5, ((tile / W) | 0) + 0.5];
  const crossesWater = (ax, ay) => {
    const d = Math.hypot(tx - ax, ty - ay), steps = Math.ceil(d);
    for (let k = 1; k < steps; k++) if (biome[idx(Math.floor(ax + (tx - ax) * k / steps), Math.floor(ay + (ty - ay) * k / steps))] === OCEAN) return true;
    return false;
  };
  const bySea = biome[t] === OCEAN || crossesWater(sx, sy);
  if (bySea) {                                     // boats leave from your nearest port, if you have one
    const ports = game.hubs.sea.filter(pt => countryAt(pt) === src);
    if (ports.length) {
      const pt = ports.reduce((a, b) => (Math.hypot(a % W - tx, ((a / W) | 0) - ty) <= Math.hypot(b % W - tx, ((b / W) | 0) - ty) ? a : b));
      [sx, sy] = [pt % W + 0.5, ((pt / W) | 0) + 0.5];
    }
  }
  let kind = 'truck';
  if (bySea && !auto) {                            // a boat needs water to start on: the sea beside your coast nearest the target
    let best = -1, bd = Infinity;
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const x = Math.floor(sx) + dx, y = Math.floor(sy) + dy, d = dx * dx + dy * dy;
      if (d < bd && inb(x, y) && biome[idx(x, y)] === OCEAN) { bd = d; best = idx(x, y); }
    }
    if (best < 0) {                                // not by the border tile: any coast of this domain, nearest the target
      let cd = Infinity;
      for (let i = 0; i < N; i++) {
        if (!owner[i] || liveCountry(countryOf[i]) !== src) continue;
        const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
        if (d >= cd) continue;
        const x = i % W, y = (i / W) | 0;
        for (const [ddx, ddy] of DIRS4) if (inb(x + ddx, y + ddy) && biome[idx(x + ddx, y + ddy)] === OCEAN) { cd = d; best = idx(x + ddx, y + ddy); break; }
      }
    }
    if (best >= 0) { kind = 'boat'; sx = best % W + 0.5; sy = ((best / W) | 0) + 0.5; }
    // no coast of its own: it sets out over land, and takes to the water when it reaches the shore
  }
  src.people -= n;
  const kit = {};                                  // supplies to get the colony started, if home can spare them
  for (const r of CARGO_RES) {
    const want = Math.max(CFG.expeditionKit[r] || 0, src.res[r] * game.sendPct / 100);
    kit[r] = Math.floor(Math.min(want, src.res[r]));
    src.res[r] -= kit[r];
  }
  const e = { x: sx, y: sy, tx: tx + 0.5, ty: ty + 0.5, n, kit, from: src.id, auto };
  if (!auto) {
    Object.assign(e, { kind, vx: 0, vy: 0, a: Math.atan2(ty + 0.5 - sy, tx + 0.5 - sx), supplies: CFG.drive.supplies, trail: [[sx, sy]] });
    takeWheel(e);
    toast(`${kind === 'boat' ? 'Boat' : 'Wagon'} ready with ${n} people${kind !== 'boat' && bySea ? ' (it becomes a boat at the shore)' : ''}. ${say('Arrow keys or WASD to drive, Space to settle, Esc to let go', 'Steer with the pad, and tap Settle when you like the spot')}.`);
  }
  game.expeditions.push(e);
  if (coop && mpGuest()) toast(`${n} people set out for the spot you picked: they find their own way and settle there.`);
}
function takeWheel(e) {
  stopFollow(); cam.anim = null;
  game.driving = e;
  if (e) { setTool(null); setAiming(false); cam.zoom = Math.max(cam.zoom, 9); }
}
// X: hop into the next expedition that's waiting for a driver
function nextVehicle() {
  const fl = game.flights.filter(f => !f.done);
  if (fl.length && !game.driving) { takeRocket(fl[(fl.indexOf(game.flying) + 1) % fl.length]); return; }
  const list = game.expeditions.filter(e => !e.auto && !e.done);
  if (!list.length) return toast(`No expedition is out. ${say('Right-click', 'Long-press')} outside your border to send one.`);
  takeWheel(list[(list.indexOf(game.driving) + 1) % list.length]);
}
// expeditions go anywhere but the ice wall and outer space: over land they're a wagon (or truck), on water a boat
const canDriveOn = (e, x, y) => inb(Math.floor(x), Math.floor(y)) &&
  (biome[idx(Math.floor(x), Math.floor(y))] === OCEAN || isLand(idx(Math.floor(x), Math.floor(y))));

function stepExpedition(e, dt) {
  if (!e.auto) return driveStep(e, dt);
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
  const step = CFG.expeditionSpeed * dt;
  if (d <= step) { e.x = e.tx; e.y = e.ty; e.done = true; arrive(e); return; }
  e.x += dx / d * step; e.y += dy / d * step;
}
// One physics model for every vehicle: thrust along the heading, drag from what's underneath.
// A truck grips (no sideways slide) and crawls through desert and mountains; a boat drifts and turns wide.
function driveStep(e, dt) {
  const under = biome[idx(Math.floor(e.x), Math.floor(e.y))];
  if (inb(Math.floor(e.x), Math.floor(e.y))) {
    const k = under === OCEAN ? 'boat' : 'truck';
    if (k !== e.kind) { e.kind = k; e.vx *= 0.4; e.vy *= 0.4; if (game.driving === e) toast(k === 'boat' ? 'Into the water: the expedition takes to its boat' : 'Ashore: the expedition goes on by land'); }
  }
  const D = CFG.drive, V = D[e.kind], on = game.driving === e && !buildOpen && !modalOpen;
  const key = (...ks) => on && ks.some(k => keys.has(k));
  const thr = key('arrowup', 'w') ? 1 : key('arrowdown', 's') ? -0.5 : 0;
  const turn = (key('arrowright', 'd') ? 1 : 0) - (key('arrowleft', 'a') ? 1 : 0);
  e.a += turn * V.turn * dt;
  const hx = Math.cos(e.a), hy = Math.sin(e.a);
  const drag = e.kind === 'boat' ? V.drag : V.drag[BIOME_KEY[biome[idx(Math.floor(e.x), Math.floor(e.y))]]] || 3;
  e.vx += (hx * thr * V.accel - e.vx * drag) * dt;
  e.vy += (hy * thr * V.accel - e.vy * drag) * dt;
  if (e.kind === 'truck') {                        // wheels: kill the sideways part of the motion quickly
    const f = e.vx * hx + e.vy * hy, k = Math.exp(-10 * dt);
    e.vx = f * hx + (e.vx - f * hx) * k; e.vy = f * hy + (e.vy - f * hy) * k;
  }
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  if (canDriveOn(e, nx, e.y)) e.x = nx; else e.vx = 0;      // blocked (coast, ice wall): slide along it
  if (canDriveOn(e, e.x, ny)) e.y = ny; else e.vy = 0;
  const last = e.trail[e.trail.length - 1];
  if (Math.hypot(e.x - last[0], e.y - last[1]) > 1.5) { e.trail.push([e.x, e.y]); if (e.trail.length > 600) e.trail.shift(); }
  e.supplies -= dt;
  if (e.supplies < 0) {
    e.n -= D.starve * dt;
    if (e.n < 1) {
      e.done = true;
      if (game.driving === e) game.driving = null;
      toast('The expedition ran out of supplies and was lost.');
    }
  }
}
// where this expedition would settle right now: under a truck, or the nearest shore for a boat.
// { i, how: 'found' | 'join' } or null when there's nowhere (deep water, an AI nation's land)
function settleSite(e) {
  const cx = Math.floor(e.x), cy = Math.floor(e.y), R = e.kind === 'boat' ? CFG.drive.landReach : 0;
  let best = null, bd = Infinity;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const x = cx + dx, y = cy + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!isLand(i) || aiOf[i]) continue;
    const d = dx * dx + dy * dy + (owner[i] ? 100 : 0);        // free land first; your own land only if that's all there is
    if (d < bd) { bd = d; best = { i, how: owner[i] ? 'join' : 'found' }; }
  }
  return best;
}
function settleExpedition(e) {
  const site = settleSite(e);
  if (!site) {
    const here = idx(Math.floor(e.x), Math.floor(e.y));
    return toast(aiOf[here] ? `This is ${nationAt(here).full}. Drive on to free land.` : 'Bring the boat alongside free land first.');
  }
  e.tx = site.i % W + 0.5; e.ty = ((site.i / W) | 0) + 0.5;
  e.n = Math.floor(e.n);
  e.done = true;
  game.driving = null;
  arrive(e);
  const c = countryAt(site.i);
  if (c) game.active = c.id;
}

// an expedition that lands on free land founds a new country (a colony) with its own people and stockpile
function arrive(e, quiet = false) {
  const cx = Math.floor(e.tx), cy = Math.floor(e.ty);
  const there = countryAt(idx(cx, cy));
  if (there) {                                     // your territory got there first: they just join that country
    there.people += e.n;
    for (const r in e.kit) there.res[r] += e.kit[r];
    floatText(e.tx, e.ty, `${e.n} joined ${there.short}`, '#f2c14e');
    return;
  }
  const col = newCountry({ people: e.n, res: e.kit });
  const r = CFG.outpostRadius;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r + 1) continue;
    const x = cx + dx, y = cy + dy;
    if (inb(x, y)) claim(idx(x, y), col.id);
  }
  // the settlers found a settlement: on the landing spot, or the nearest clear tile if that's a deposit
  let site = -1, sd = Infinity;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = cx + dx, y = cy + dy, d = dx * dx + dy * dy;
    if (d >= sd || !inb(x, y)) continue;
    const t = idx(x, y);
    if (owner[t] && countryOf[t] === col.id && depositOf[t] < 0 && !building[t]) { site = t; sd = d; }
  }
  if (site >= 0) placeBuilding(site, 'settlement');
  recomputeNetwork();
  const live = liveCountry(col.id);
  if (live !== col) { if (live) toast(`The settlers joined ${live.full}`); return; }
  if (site >= 0) addCar(col, buildingAt(site), 0);   // the expedition's own wagon becomes the colony's first car
  const kitTxt = Object.entries(e.kit).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`).join(', ') || 'nothing';
  if (!quiet) toast(`Founded ${col.full}! Its settlement grows as you claim the land around it. It has its own stockpile (${kitTxt}); link it home to share people and cargo.`);
}


const tileDist = (i, x, y) => Math.hypot(i % W - x, ((i / W) | 0) - y);
// ======================================================================
// military: bases train people into units; units march to fortresses; attacks are launched from
// fortresses first (bases only when they're closer to the fight, or the fortresses are empty).
// Units travel over your land on foot and ride your links between domains.
// ======================================================================
const garrisons = () => byTypes('base', 'fort', 'settlement').filter(b => owner[b.i] && (b.type === 'base' || b.type === 'fort' || (b.type === 'settlement' && (b.units || 0) >= 0.5)) && !underway(b));
const unitsIn = C => garrisons().reduce((a, b) => a + (countryAt(b.i) === C ? b.units || 0 : 0), 0);
function totalUnits() {
  let n = 0;
  for (const b of garrisons()) n += b.units || 0;
  for (const a of game.armies) n += a.n;
  for (const a of game.attacks) n += a.units;
  return n;
}
// a route for troops from tile g to a point in domain T: on foot inside a domain, riding links between domains.
// { pts: [[x, y]...], spd: [tiles/s per leg], len } or null when there's no way.
function armyRoute(g, tx, ty, T) {
  const A = countryAt(g);
  if (!A || !T) return null;
  const prof = troopProf(), pts = [], spd = [], ride = [];
  const add = (r, riding = false) => { if (!pts.length) pts.push(r.pts[0]); for (let k = 1; k < r.pts.length; k++) { pts.push(r.pts[k]); spd.push(r.spd[k - 1]); ride.push(riding); } };
  let [cx, cy] = tileCenter(g), C = A, guard = 0;
  if (A !== T) {
    const routes = routesTo(T);
    if (!routes.get(A.id)) return null;
    while (C !== T && guard++ < 40) {
      const hop = routes.get(C.id), L = hop.L, path = hop.end === 'a' ? L.path : [...L.path].reverse();
      const vs = Math.max(rideSpeed(L.kind), prof.off);   // troops bring their own boats and planes: the best your techs allow
      add(findRoute(cx, cy, ...tileCenter(path[0]), prof));          // to the stop, by road where it helps
      const ride = { pts: [tileCenter(path[0])], spd: [] };
      for (let k = 1; k < path.length; k += 2) { ride.pts.push(tileCenter(path[k])); ride.spd.push(vs); }
      ride.pts.push(tileCenter(path[path.length - 1])); ride.spd.push(vs);
      add(ride, true);
      [cx, cy] = tileCenter(path[path.length - 1]);
      C = hop.next;
    }
  }
  // inside a domain, a far march may go quicker by train (or plane, or boat) between two of its own hubs
  const walk = findRoute(cx, cy, tx, ty, prof);
  let bestRide = null, bt = walk.len * 0.85;
  for (const L of game.links) {
    if (countryAt(L.a) !== C || countryAt(L.b) !== C || Math.hypot(tx - cx, ty - cy) < 20) continue;
    const vs = L.kind === 'rail' ? FLEET.rail.tiers[Math.max(0, trainTier(C))].speed : Math.max(rideSpeed(L.kind), prof.off);
    for (const path of [L.path, [...L.path].reverse()]) {
      const [hx, hy] = tileCenter(path[0]), [ex, ey] = tileCenter(path[path.length - 1]);
      const est = Math.hypot(hx - cx, hy - cy) / prof.road + path.length / vs + Math.hypot(tx - ex, ty - ey) / prof.road;
      if (est < bt) { bt = est; bestRide = { path, vs }; }
    }
  }
  if (bestRide) {
    const { path, vs } = bestRide;
    add(findRoute(cx, cy, ...tileCenter(path[0]), prof));
    const rd = { pts: [tileCenter(path[0])], spd: [] };
    for (let k = 1; k < path.length; k += 2) { rd.pts.push(tileCenter(path[k])); rd.spd.push(vs); }
    rd.pts.push(tileCenter(path[path.length - 1])); rd.spd.push(vs);
    add(rd, true);
    add(findRoute(...tileCenter(path[path.length - 1]), tx, ty, prof));
  } else add(walk);
  let len = 0;
  for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) / spd[k - 1];
  return { pts, spd, len, ride };
}
