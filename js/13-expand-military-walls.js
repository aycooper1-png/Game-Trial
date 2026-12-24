'use strict';
// Game Trial · js/13-expand-military-walls.js · Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).
// Part 13 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  researchDid('expand');                           // learning by doing (v89)
  game.puffs.push({ x: tx + 0.5, y: ty + 0.5, t: 0, seed: 0, ring: 'rgba(255,236,170,1)', r: 3 });   // (2026-12-16) a ring where you expand
  typeof sfx === 'function' && sfx('expand');
  objCount('expand');                              // (2026-12-17) the first goals                      // (2026-12-16) the game's own sounds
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
  for (const m of mine) if (m.d <= minD + band) cands.push({ i: m.i, s: (m.d - minD) / band * 1.2 - m.on * 0.6 + rng() * 0.8 });
  cands.sort((a, b) => a.s - b.s);
  for (const c of cands) {
    if (owner[c.i] || aiOf[c.i] || (WORLD > 2 && starLock(c.i))) continue;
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
  if (bySea) researchDid('expedition');            // an expedition over the water teaches sailing (v89)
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
  fogExpedition(e);                                // it sees what it passes (v94)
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
      add(ride, L.kind === 'rail' ? [L.a, L.b] : true);
      [cx, cy] = tileCenter(path[path.length - 1]);
      C = hop.next;
    }
  }
  // inside a domain, a far march may go quicker by train (or plane, or boat) between two of its own hubs
  const walk = findRoute(cx, cy, tx, ty, prof);
  let bestRide = null, bt = walk.len * 0.85;
  for (const L of game.links) {
    if (railClosed(L) || countryAt(L.a) !== C || countryAt(L.b) !== C || Math.hypot(tx - cx, ty - cy) < 20) continue;
    const vs = L.kind === 'rail' ? FLEET.rail.tiers[Math.max(0, trainTier(C))].speed : Math.max(rideSpeed(L.kind), prof.off);
    for (const path of [L.path, [...L.path].reverse()]) {
      const [hx, hy] = tileCenter(path[0]), [ex, ey] = tileCenter(path[path.length - 1]);
      const est = Math.hypot(hx - cx, hy - cy) / prof.road + path.length / vs + Math.hypot(tx - ex, ty - ey) / prof.road;
      if (est < bt) { bt = est; bestRide = { path, vs, track: L.kind === 'rail' ? [L.a, L.b] : true }; }
    }
  }
  if (bestRide) {
    const { path, vs } = bestRide;
    add(findRoute(cx, cy, ...tileCenter(path[0]), prof));
    const rd = { pts: [tileCenter(path[0])], spd: [] };
    for (let k = 1; k < path.length; k += 2) { rd.pts.push(tileCenter(path[k])); rd.spd.push(vs); }
    rd.pts.push(tileCenter(path[path.length - 1])); rd.spd.push(vs);
    add(rd, bestRide.track);
    add(findRoute(...tileCenter(path[path.length - 1]), tx, ty, prof));
  } else add(walk);
  let len = 0;
  for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) / spd[k - 1];
  return { pts, spd, len, ride };
}
// ---------- moving troops between your territories ----------
// From a fort or base: how many, and to which territory (on any world). They go by road, rail, boat or plane as the
// way allows, through your other territories if need be; to another world, to a launch pad first, then by rocket to
// the destination's landing pad (both territories need a launch pad and a landing pad), then on to its garrison.
const garrisonsOf = (w, cid) => [...worldBuildings(w, 'fort'), ...worldBuildings(w, 'base')].filter(x => x.c === cid);
function transferTroops(from, n, toW, toC) {
  const b = buildingAt(from), A = countryAt(from);
  n = Math.floor(Math.min(n, b ? b.units || 0 : 0));
  if (!b || !A || n < 1) { toast('No troops to send.'); return false; }
  const D = worldCountry(toW, toC), G = garrisonsOf(toW, toC);
  if (!D || !D.alive || !G.length) { toast('That territory has no fortress or base to take them.'); return false; }
  const g = G.sort((p, q) => (q.b.units || 0) - (p.b.units || 0))[0].b;
  if (toW === WORLD) {
    if (D === A && g.i === from) { toast('They are already there.'); return false; }
    const on = { kind: 'troops', n, w: toW, c: toC, g: g.i };
    if (!sameLand(from, g.i) && !routesTo(D).get(A.id)) { toast(`${D.short} is across the water: link the two with ports (a sea route) first.`); return false; }
    b.units -= n;
    if (sameLand(from, g.i)) shipGoods({ side: 'P', C: A }, { side: 'P', C: D }, {}, { a: from, b: g.i, troops: n, on, landOnly: true });
    else troopLeg({ troops: n, on, dest: D.id, res: {} }, A, from);
    toast(`${n} troops set off from ${A.short} for ${D.short}${sameLand(from, g.i) ? '' : ', by way of the port'}.`);
    return true;
  }
  // another world: by rocket, between launch pads and landing pads
  const here = game.countries.filter(C => C.alive).map(C => ({ C, p: rocketPorts(WORLD, C.id) })).filter(x => x.p).sort((p, q) => (p.C === A ? -1 : 0) - (q.C === A ? -1 : 0))[0];
  const there = rocketPorts(toW, toC);
  if (!here || !there) { toast(`Troops cross between worlds only by rocket: ${!here ? `a territory on ${WORLDS[WORLD].name}` : ''}${!here && !there ? ' and ' : ''}${!there ? D.short : ''} need${!here && !there ? '' : 's'} a launch pad and a landing pad.`); return false; }
  b.units -= n;
  shipGoods({ side: 'P', C: A }, { side: 'P', C: here.C }, {}, { a: from, b: here.p.pad, troops: n, on: { kind: 'troops', n, w: toW, c: toC, g: g.i, rocket: { from: WORLD, pad: here.p.pad, lpad: there.lpad } } });
  toast(`${n} troops set off for the launch pad: then by rocket to ${D.short} on ${WORLDS[toW].name}.`);
  return true;
}
function arriveTroops(on, at) {
  if (on.rocket && on.rocket.from === WORLD) {    // at the launch pad: up they go
    const trip = Math.max(12, worldGap(WORLD, on.w) * 0.6);
    game.troopFlights.push({ n: on.n, from: WORLD, to: on.w, c: on.c, g: on.g, lpad: on.rocket.lpad, pad: on.rocket.pad, t: 0, T: trip });
    floatText(at[0], at[1] - 1, `${on.n} troops lift off for ${WORLDS[on.w].short}`, '#f2c14e');
    return;
  }
  let g = buildingAt(on.g);
  if (!g || !(['fort', 'base'].includes(g.type) || (g.type === 'settlement' && on.g === g.i)) || !owner[g.i] || underway(g)) {   // their garrison is gone: the nearest one of theirs
    const C = liveCountry(on.c) || nearestDomain(at[0], at[1]);
    g = garrisons().filter(q => countryAt(q.i) === C)[0] || garrisons()[0];
  }
  if (!g) return;
  g.units = (g.units || 0) + on.n;
  floatText(g.i % W + 0.5, ((g.i / W) | 0) - 1, `+${on.n} troops arrived`, '#7bd389');
}
function stepTroopFlights(dt) {
  for (const f of game.troopFlights) {
    f.t += dt;
    if (f.t < f.T) continue;
    f.done = true;
    if (f.porter) {                                // a hauler you called from another world
      if (worldGenerated(f.to)) onWorld(f.to, () => porterLands(f.porter, liveCountry(f.c) || game.countries.find(D => D.alive), f.lpad));
      notify(`🚀 Your hauler has landed on ${WORLDS[f.to].name}`, 'It makes its way from the landing pad to the settlement that asked for it.');
      continue;
    }
    const land = () => { const C = liveCountry(f.c); if (!C) return; const g = buildingAt(f.g); shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: f.lpad, b: g ? g.i : f.lpad, troops: f.n, on: { kind: 'troops', n: f.n, w: f.to, c: f.c, g: f.g } }); };
    if (worldGenerated(f.to)) onWorld(f.to, land);
    notify(`🚀 ${f.n} troops landed on ${WORLDS[f.to].name}`, 'They march from the landing pad to their garrison.');
  }
  if (game.troopFlights.some(f => f.done)) game.troopFlights = game.troopFlights.filter(f => !f.done);
}
function drawTroopFlights(z) {
  for (const f of game.troopFlights) {
    const pos = lead => { const u = clamp((f.t + lead) / f.T, 0, 1), e = u * u * (3 - 2 * u), a = f.from ? worldAnchor(f.from) : tileCenter(f.pad), b = f.to ? worldAnchor(f.to) : tileCenter(f.lpad);
      const x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * 60; return [x + dx / d * bow, y + dy / d * bow]; };
    const [x, y] = pos(0), [x2, y2] = pos(0.05);
    drawMovingRocket(x, y, x2, y2, z * 1.3, 'rocket');
    const [sx, sy] = toScreen(x, y); if (z >= 0.5 && !f.porter) badge(sx, sy - 18, f.n, { icon: unitStats().helm });
  }
}
// the transfer dialog: how many, then where (grouped by world), then confirm
function showTransfer(b) {
  const A = countryAt(b.i), have = Math.floor(b.units || 0);
  if (have < 1) return toast('No troops here to send.');
  let n = Math.max(1, Math.round(have / 2));
  const groups = WORLDS.map(P => P.id).filter(w => worldGenerated(w)).map(w => ({ w, doms: (w === WORLD ? game.countries : worldData[w] ? worldData[w].g.countries : []).filter(D => D.alive && garrisonsOf(w, D.id).length && !(w === WORLD && D === A && garrisonsOf(w, D.id).length < 2)) })).filter(g => g.doms.length);
  showModal(`<div class="md-title">Transfer troops from ${A.short}</div><div class="md-body">
    <div class="lbl">HOW MANY</div><div class="tt-n"><input id="tt-range" type="range" min="1" max="${have}" value="${n}"><b id="tt-val">${n}</b> of ${have}</div>
    <div class="lbl" style="margin-top:8px">TO WHICH TERRITORY</div>
    ${groups.length ? groups.map(g => `<div class="tt-world">${WORLDS[g.w].name}</div><div class="tt-list">${g.doms.map(D => `<button class="mode-btn small" data-w="${g.w}" data-c="${D.id}"><b>${D.short}</b><span>${garrisonsOf(g.w, D.id).reduce((a, x) => a + Math.floor(x.b.units || 0), 0)} troops there</span></button>`).join('')}</div>`).join('') : '<span class="d">None of your other territories has a fortress or base to take them.</span>'}
  </div>`, [{ label: 'Cancel', act: () => {} }]);
  const R = $('tt-range');
  R.oninput = () => { n = +R.value; $('tt-val').textContent = n; };
  for (const el of document.querySelectorAll('#md-text [data-w]')) el.onclick = () => {
    const w = +el.dataset.w, c = +el.dataset.c, D = worldCountry(w, c), far = w !== WORLD;
    setTimeout(() => showModal(`<div class="md-title">Send ${n} troops to ${D.short}?</div><div class="md-body">From ${A.short} to ${D.short}${far ? ` on ${WORLDS[w].name}` : ''}. They travel by road, rail, boat or plane as the way allows${far ? ', then by rocket from a launch pad to its landing pad' : ''}, and join its garrison when they arrive.</div>`,
      [{ label: 'Confirm', cls: 'go', act: () => transferTroops(b.i, n, w, c) }, { label: 'Cancel', act: () => {} }]), 0);
  };
}
// ---------- guns: range ----------
// Each gun tech lets troops shoot from further off (and guns on buildings reach further and hit harder). In a fight,
// the side that outranges the other hits it while it closes in, and takes less in return.
const GUN_RANGE = { gunpowder: 1, firearms: 2, armor: 1, electronics: 1.5, computing: 1.5, cais: 2 };   // tiles added by each
const gunRange = (R = game.research.done) => { let r = 0; for (const t in GUN_RANGE) if (R.has(t)) r += GUN_RANGE[t]; return r; };
const gunTechs = (R = game.research.done) => Object.keys(GUN_RANGE).filter(t => R.has(t)).length;
const gunMult = (R = game.research.done) => 1 + 0.15 * gunTechs(R);   // guns on buildings: reach and firepower
const techOfTile = i => (aiOf[i] ? game.nations[aiOf[i] - 1].R || new Set() : game.research.done);
const turretRange = b => CFG.turret.range * gunMult(techOfTile(b.i));
const shellRange = b => CFG.weapons.shell.range * gunMult(techOfTile(b.i));
// the edge one side's range gives it over the other: + for us, - for them (at most +-45%)
const rangeEdge = (ours, theirs) => clamp((ours - theirs) * 0.07, -0.45, 0.45);
function unitStats(R = unitTech()) {
  let hp = 1, atk = 1, speed = CFG.military.speed, type = CFG.units[0];
  for (const id of R) {
    const fx = CFG.techFx[id] && CFG.techFx[id].unit;
    if (fx) { hp *= fx.hp || 1; atk *= fx.atk || 1; speed *= fx.speed || 1; }
  }
  for (const u of CFG.units) if (!u.tech || R.has(u.tech)) type = u;
  const mine = R === game.research.done || R === unitTech();
  if (mine) { const g = goldBoost().power; hp *= 1 + g; atk *= 1 + g; }
  return { hp, atk, speed, type, power: hp * atk, helm: type.helm, range: gunRange(R) };
}
// bases and fortresses hold more, and bases train faster, the more you know
function techFactor(R) {
  let m = 1 + 0.05 * R.size;
  for (const id of R) m += (CFG.techFx[id] && CFG.techFx[id].capMult) || 0;
  return m;
}
const garrisonCap = b => Math.round((b.type === 'fort' ? CFG.military.fortCap : CFG.military.baseCap) * techFactor(game.research.done)) * (b.type === 'settlement' ? 3 : 1);   // troops staying in a settlement (no fortress or base left) fit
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
// ---------- smooth borders (1.83, owner: "there's like a tiny bit of that territory belongs to several other people") ----------
// how many of the 8 tiles round i belong to a side (0 = you, k = nation k - 1); the more, the more a tile fills a notch
const sideAt = j => (owner[j] ? 0 : aiOf[j] ? aiOf[j] : -1);
function nearSide(i, s) {
  const x = i % W; let k = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if ((!dx && !dy) || x + dx < 0 || x + dx >= W) continue; const j = i + dx + dy * W; if (j >= 0 && j < N && sideAt(j) === s) k++; }
  return k;
}
// The tidy-up: the whole map every 15 s, a strip a step. Three things: a nation's tile sticking out into another's land
// (at most 2 of the 8 round it its own, 5 or more of one other side) joins that side; a hole of free land shut in by one nation joins it;
// a scrap of a nation's land cut off from the rest (at most POCKET.most tiles, no town, military building or troops) that
// touches several sides, or is tiny (12), joins the side it borders most. Your own land is never taken by this; larger
// scraps wholly inside one side still follow the war rule below (pocketStep). (AI's numbers)
const TIDY = { every: 15, tiny: 12, own: 2, other: 5 };
let tidyI = 0, tidySeen = null, tidyStamp = 0, tidyQ = null, tidyOut = [];   // tidyOut: [tile, from, to] found on this sweep, handed over together at its end
function tidyStep(dt, whole) {
  if (WORLD !== 0 || mpGuest() || !game.nations.length || LAB && !LAB.nations) return;
  if (!tidySeen || tidySeen.length !== N) { tidySeen = new Uint32Array(N); tidyQ = new Int32Array(POCKET.most + 8); tidyI = 0; tidyStamp = 0; tidyOut = []; }
  if (tidyI >= N) tidyI = 0;
  if (!tidyI || whole) { tidyStamp += 2; tidyOut = []; }
  const i1 = whole ? N : Math.min(N, tidyI + Math.ceil(N * dt / TIDY.every)), nat = k => (k > 0 ? game.nations[k - 1] : null), human = k => !!(nat(k) && nat(k).human);
  const give = (i, to) => tidyOut.push([i, aiOf[i], to]);
  const hand = ([i, was, to]) => { if (aiOf[i] !== was || owner[i] || (building[i] && pocketProtected.has(building[i])) || (to > 0 && !nat(to).alive)) return; const from = nat(was);
    if (to === 0) { const D = nearestDomain(i % W + 0.5, ((i / W) | 0) + 0.5); if (!D) return; quietClaim++; try { claim(i, D.id, true); } finally { quietClaim--; } }
    else if (from) aiSeize(nat(to), from, i); else aiClaim(nat(to), i); };
  const troops = (k, T) => { const at = (x, y) => x != null && T.has(idx(Math.floor(x), Math.floor(y))); return game.raids.some(r => !r.done && r.n === k - 1 && at(r.lx, r.ly)); };
  const cnt = new Map();
  for (let i = whole ? 0 : tidyI; i < i1; i++) {
    const s = sideAt(i), x = i % W;
    if (s === 0 || (s < 0 && !freeLand(i)) || human(s)) continue;
    // only at a border: all four neighbours the same is nothing to do
    if (x && x < W - 1 && i >= W && i < N - W && sideAt(i - 1) === s && sideAt(i + 1) === s && sideAt(i - W) === s && sideAt(i + W) === s) continue;
    if (s < 0) {                                   // free land
      if (SCAR && SCAR[i] >= 4) continue;          // a nuclear crater stays nobody's
      let to = 0, sea = 0; for (const [dx, dy] of DIRS4) { if (!inb(x + dx, ((i / W) | 0) + dy)) continue; const j = i + dx + dy * W; if (sideAt(j) > 0) to = sideAt(j); else if (!isLand(j)) sea++; }
      if (to && !human(to) && nearSide(i, to) >= 6 - Math.min(2, sea)) give(i, to);
      continue;
    }
    if (building[i]) { if (pocketProtected.has(building[i])) continue; }
    else if (nearSide(i, s) <= TIDY.own) {
      cnt.clear(); for (const [dx, dy] of DIRS4) { if (!inb(x + dx, ((i / W) | 0) + dy)) continue; const q = sideAt(i + dx + dy * W); if (q >= 0 && q !== s && !human(q)) cnt.set(q, nearSide(i, q)); }
      let to = -1, b = TIDY.other - 1; for (const [q, k] of cnt) if (k > b) { b = k; to = q; }
      if (to >= 0 && nat(s).tiles > 1 && !troops(s, new Set([i]))) { give(i, to); continue; }
    }
    if (tidySeen[i] >= tidyStamp) continue;
    // the whole scrap this tile is part of
    let h = 0, t = 0, big = false, held = false, free = 0; cnt.clear(); tidyQ[t++] = i; tidySeen[i] = tidyStamp;
    while (h < t && !big) {
      const a = tidyQ[h++], ax = a % W, ay = (a / W) | 0; if (pocketProtected.has(building[a])) held = true;
      for (const [dx, dy] of DIRS4) { if (!inb(ax + dx, ay + dy)) continue; const j = a + dx + dy * W, q = sideAt(j);
        if (q === s) { if (tidySeen[j] === tidyStamp + 1) { big = true; break; } if (tidySeen[j] !== tidyStamp) { if (t > POCKET.most) { big = true; break; } tidySeen[j] = tidyStamp; tidyQ[t++] = j; } }
        else if (q >= 0) cnt.set(q, (cnt.get(q) || 0) + 1); else if (isLand(j)) free++; }
    }
    if (big || t > POCKET.most) { for (let k = 0; k < t; k++) tidySeen[tidyQ[k]] = tidyStamp + 1; continue; }
    if (held || !cnt.size || t >= nat(s).tiles) continue;
    let to = -1, b = 0, all = 0; for (const [q, k] of cnt) { all += k; if (k > b && !human(q)) { b = k; to = q; } }
    if (to < 0 || free > all || (cnt.size < 2 && t > TIDY.tiny)) continue;
    const T = Array.from(tidyQ.subarray(0, t)); if (troops(s, new Set(T))) continue;
    for (const j of T) if (aiOf[j] === s) give(j, to);
  }
  tidyI = i1;
  if (tidyI >= N) { const L = tidyOut; tidyOut = []; for (const q of L) hand(q); }
}
// Cut-off pockets on the home world. Civilian buildings and transport links pass with the land.
// Only settlements, military buildings and active defenders protect a pocket (1.77).
const pocketProtected = new Set(Object.keys(BLD_CODE).filter(k => k === 'settlement' || CFG.buildings[k]?.cat === 'Military').map(k => BLD_CODE[k]));
const POCKET = { most: 60, every: 5 };
// Only land near tiles that changed hands is looked at (pocketNote, from claim, aiTake and aiSeize): a pocket is always
// made by a change beside it. The first check after a load looks at the whole map once.
let pocketT = 0, pocketQ = null, pocketSeen = null, pocketScan = 0, pocketQ2 = null, pocketSeen2 = null, pocketScan2 = 0, pocketAll = true, pocketRecent = [];
function pocketNote(i) {
  if (WORLD !== 0) return;
  if (pocketRecent.length < 50000) pocketRecent.push(i);
  else pocketAll = true;
}
// (1.63, owner: "b") when a war ends, the peace hands over the pockets it cut off: the next check looks over the whole
// map once more and treats the two sides as still at war (sides: 0 = you, k = nation k - 1)
let pocketPairs = [];
function pocketPeace(a, b) { pocketPairs.push(a < b ? a + ':' + b : b + ':' + a); pocketAll = true; }
let pocketJob = null;                              // (1.81) a look over the whole map under way: { pairs, i (the next tile), stamp }
function pocketStep(dt, whole = dt === 0 || dt >= POCKET.every) {
  if (pocketJob && WORLD !== 0) return;
  if (!pocketJob) {
    if ((pocketT += dt) < POCKET.every) return;
    pocketT = 0;
  }
  if (WORLD !== 0) return;
  // (1.81) the look over the whole map (after a war begins or ends) goes on over about a second, a strip of the map a step,
  // instead of stopping everything for a moment; the same pockets are found by the same rules
  const J = pocketJob, recent = J ? [] : pocketRecent, pairs = J ? J.pairs : new Set(pocketPairs);
  if (!J) { pocketRecent = []; pocketPairs = []; }
  pocketJob = null;
  if (mpGuest()) return;                           // the host's game decides the land (co-op); the friend's follows
  if (!MODE().war && !pairs.size && !game.nations.some(n => n.alive && n.hostile)) return;   // (1.65.2: on Peaceful, a war you started)
  const nn = game.nations.length, warring = new Uint8Array(nn + 1);   // 0 = you, k = nation k - 1
  for (const n of game.nations) if (n.alive && n.hostile && !n.human) warring[0] = warring[n.id + 1] = 1;
  for (const k of game.dip.wars) { const [a, b] = k.split('|').map(Number); if (a >= 0 && b >= 0 && a < nn && b < nn) { warring[a + 1] = 1; warring[b + 1] = 1; } }
  for (const k of pairs) for (const x of k.split(':')) if (+x <= nn) warring[+x] = 1;
  if (!warring.some(x => x)) return;
  const human = k => k > 0 && !!game.nations[k - 1].human;
  const foes = (a, b) => a !== b && !human(a) && !human(b) && (pairs.has(a < b ? a + ':' + b : b + ':' + a) || (a === 0 ? !!game.nations[b - 1].hostile : b === 0 ? !!game.nations[a - 1].hostile : atWar(a - 1, b - 1)));
  if (!pocketSeen || pocketSeen.length !== N) { pocketSeen = new Uint32Array(N); pocketQ = new Int32Array(N); pocketSeen2 = new Uint32Array(N); pocketQ2 = new Int32Array(N); }
  const seen2 = pocketSeen2, C2 = pocketQ2;
  const seen = pocketSeen, Q = pocketQ, stamp = J ? J.stamp : (pocketScan += 2), most = POCKET.most;
  const all = !!J || pocketAll; if (!J) pocketAll = false;
  const found = [];
  // one piece of a side's land from tile i0: its tiles (at most most + 1),
  // whether a protected building is on it, and the one side all round it (-1: more than one, or free land)
  const look = i0 => {
    const s0 = owner[i0] ? 0 : aiOf[i0] ? aiOf[i0] : -1;
    if (s0 < 0 || !warring[s0] || seen[i0] >= stamp) return;
    nbs.length = 0;
    let head = 0, tail = 0, ring = -2, built = false, mixed = false;
    Q[tail++] = i0; seen[i0] = stamp;
    // A later seed touching an aborted search belongs to the same oversized component.
    const tooBig = () => { for (let k = 0; k < tail; k++) seen[Q[k]] = stamp + 1; };
    while (head < tail) {
      if (tail > most) return tooBig();             // too big to be a pocket
      const i = Q[head++], x = i % W;
      if (!built && pocketProtected.has(building[i])) built = true;
      for (let d = 0; d < 4; d++) {                // (written out: on the whole-map look this runs over most of the map)
        let j;
        if (d === 0) { if (x === W - 1) continue; j = i + 1; } else if (d === 1) { if (x === 0) continue; j = i - 1; }
        else if (d === 2) { j = i + W; if (j >= N) continue; } else { j = i - W; if (j < 0) continue; }
        const sj = owner[j] ? 0 : aiOf[j] ? aiOf[j] : -1;
        if (sj === s0) { if (seen[j] === stamp + 1) return tooBig(); if (seen[j] !== stamp) { seen[j] = stamp; Q[tail++] = j; } continue; }
        if (sj >= 0 && nbs.length < 6 && !nbs.includes(sj)) nbs.push(sj);
        if (ring === -1) continue;
        if (sj < 0) { if (isLand(j)) { ring = -1; mixed = true; } continue; }   // free land beside it: not cut off by itself (the sea is fine)
        if (ring === -2) ring = sj; else if (ring !== sj) { ring = -1; mixed = true; }   // two neighbours: not wholly surrounded by one
      }
    }
    if (tail > most || built) return;
    if (ring >= 0) { if (foes(s0, ring)) found.push({ from: s0, to: ring, tiles: Array.from(Q.subarray(0, tail)) }); return; }
    if (mixed) for (const R of nbs) if (cluster(i0, R)) return;
  };
  // (1.64.1) a small piece of land shut in together with others: two enemies' pockets side by side, or a pocket beside a
  // patch of free land that is itself shut in (a corner by the sea), all inside one side R. The whole group (at most
  // POCKET.most tiles, no protected buildings) counts as one pocket; each side in it at war with R gives up its tiles to R.
  const nbs = [];
  const cluster = (i0, R) => {
    const st = ++pocketScan2;
    let head = 0, tail = 0;
    C2[tail++] = i0; seen2[i0] = st;
    while (head < tail) {
      if (tail > most) return false;
      const i = C2[head++], x = i % W;
      if (pocketProtected.has(building[i])) return false;
      for (let d = 0; d < 4; d++) {
        let j;
        if (d === 0) { if (x === W - 1) continue; j = i + 1; } else if (d === 1) { if (x === 0) continue; j = i - 1; }
        else if (d === 2) { j = i + W; if (j >= N) continue; } else { j = i - W; if (j < 0) continue; }
        if (seen2[j] === st) continue;
        const sj = owner[j] ? 0 : aiOf[j] ? aiOf[j] : -1;
        if (sj === R || (sj < 0 && !isLand(j))) continue;   // the side round it, or the sea
        seen2[j] = st; C2[tail++] = j;
      }
    }
    const by = {};
    for (let k = 0; k < tail; k++) { const t = C2[k], sk = owner[t] ? 0 : aiOf[t] ? aiOf[t] : -1; seen[t] = stamp; if (sk >= 0 && foes(sk, R)) (by[sk] = by[sk] || []).push(t); }
    let any = false;
    for (const k in by) { found.push({ from: +k, to: R, tiles: by[k] }); any = true; }
    return any;
  };
  if (all) {
    const i0 = J ? J.i : 0, i1 = whole || CAR_THINK_MS >= 1e6 ? N : Math.min(N, i0 + Math.ceil(N / 24));
    for (let i = i0; i < i1; i++) look(i);
    if (i1 < N) pocketJob = { pairs, i: i1, stamp };
  }
  else for (const c of recent) { const x = c % W, y = (c / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy)) look(idx(x + dx, y + dy)); }
  if (!found.length) return;
  // Revisit only defended pockets on the next pass, even if no border changes as troops leave.
  const moved = found.filter(m => {
    const T = new Set(m.tiles);
    const at = (x, y) => x != null && y != null && T.has(idx(Math.floor(x), Math.floor(y)));
    const held = m.from === 0
      ? game.armies.some(a => !a.done && a.n >= 1 && at(a.x, a.y)) ||
        game.attacks.some(a => !a.done && a.units >= 1 && at(a.lx, a.ly))
      : game.raids.some(r => !r.done && r.n === m.from - 1 && r.budget >= 1 && at(r.lx, r.ly));
    if (held) pocketNote(m.tiles[0]);
    return !held;
  });
  if (!moved.length) return;
  const got = {}, lost = {};
  for (const m of moved) {
    if (m.to === 0) {                              // to you: into your nearest territory, no new war
      const n = game.nations[m.from - 1];
      quietClaim++;
      try { for (const i of m.tiles) { const D = nearestDomain(i % W + 0.5, ((i / W) | 0) + 0.5); if (D) claim(i, D.id, true); } } finally { quietClaim--; }
      got[n.short] = (got[n.short] || 0) + m.tiles.length;
    } else if (m.from === 0) {                     // yours, to a nation
      const n = game.nations[m.to - 1];
      for (const i of m.tiles) if (owner[i]) aiTake(n, i);
      lost[n.short] = (lost[n.short] || 0) + m.tiles.length;
    } else {                                       // between two nations
      const win = game.nations[m.to - 1], lose = game.nations[m.from - 1];
      for (const i of m.tiles) if (aiOf[i] === lose.id + 1) aiSeize(win, lose, i);
    }
  }
  game.landDirty = true;
  const say = o => Object.entries(o).map(([k, v]) => `${v} tile${v === 1 ? '' : 's'} of ${k}`).join(', ');
  if (Object.keys(got).length) toast(`🏳 Cut off and surrounded, ${say(got)} ${Object.values(got).reduce((a, b) => a + b, 0) === 1 ? 'gives' : 'give'} up: the land is yours.`);
  if (Object.keys(lost).length) toast(`⚠ Cut off and surrounded, your pockets fall: ${Object.entries(lost).map(([k, v]) => `${v} tile${v === 1 ? '' : 's'} to ${k}`).join(', ')}.`);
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
    const rng = shellRange(b);
    for (const q of theirs) {
      if (Math.abs(q.i % W - bx) > rng || Math.abs(((q.i / W) | 0) - by) > rng) continue;   // (1.56: out of range along one axis: out of range)
      const d = tileDist(q.i, bx, by);
      if (d > rng) continue;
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
  const hb = game.warhead === 'hbomb' && Wp === CFG.weapons.missile && game.research.done.has('hbomb');   // (1.68)
  const nuke = hb || (game.warhead === 'nuke' && Wp === CFG.weapons.missile && game.research.done.has('nukes'));
  const cost = hb ? CFG.hbomb.cost : nuke ? CFG.nuke.cost : Wp.cost, miss = missingFor(cost, C);
  if (miss) return toast(`${C.short} doesn't have enough ${miss} for a ${hb ? 'hydrogen bomb' : nuke ? 'nuclear missile' : Wp.name.toLowerCase()} (needs ${Object.entries(cost).map(([r, n]) => `${n} ${r}`).join(', ')})`);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= n;
  if (nuke) { s.ready = game.time + Wp.reload * (hb ? 5 : 3); launchShot(s, tx + 0.5, ty + 0.5, 'missile', null, hb ? 'h' : true); toast(hb ? 'Hydrogen bomb launched.' : 'Nuclear missile launched.'); return; }
  // a powered weapon reloads slower when its country is short of power
  s.rd = Wp.reload / (CFG.buildings[s.type].use ? Math.max(0.25, C.sat) : 1);
  s.ready = game.time + s.rd;
  launchShot(s, tx + 0.5, ty + 0.5, CFG.buildings[s.type].weapon);
}
function removeBuilding(i) {
  const b = buildingAt(i);
  if (!b) return;
  pocketNote(i);                                   // (1.62) a pocket it was keeping may give up now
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
  const hb = m.nuke === 'h', N = hb ? CFG.hbomb : CFG.nuke;   // (1.68) a hydrogen bomb: m.nuke is 'h'
  const Wp0 = CFG.weapons[m.w], Wp = m.nuke ? { ...Wp0, radius: N.radius, damage: N.damage } : Wp0;
  const R = Wp.radius, cx = Math.floor(x), cy = Math.floor(y), before = everyone();
  if (m.ai < 0 && (m.w === 'missile' || m.nuke)) styleAdd(m.nuke ? 'nukes' : 'missiles', 1);   // yours
  if (m.ai < 0 && m.nuke) councilNuked();           // (1.82) the World Council's ban, if there is one
  if (m.ai < 0 && hb) styleAdd('hnukes', 1);        // (1.68, owner) a hydrogen bomb weighs as 3 nukes on how you play (one for the aliens)
  if (m.ai < 0 && m.nuke) { vsOnNuke(); krHint(); }   // a promise to the Vel'Shari broken; the fourth is a warning (js/28)
  krBlast(x, y, R, !!m.nuke);                       // the swarm under it burns
  nukeStruck(m, x, y);                             // 2.0: a nation you strike with one answers, if it can (js/70)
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
  // lost settlements: nations lose the people who lived there (a shell on open ground changes nothing to count). Shells
  // landing in one step of the game (a battle: dozens a second) share one recount at the end of that step (v89: each
  // recount goes over the whole realm, and one per shell froze phones in big wars); the people killed are then shown
  // once, on the last of them (blastFlush)
  if (BLAST.on) { if (touched) BLAST.dirty = true; BLAST.list.push({ x, y, R, before, lost }); }
  else if (touched) recomputeBuildings();
  const killed = BLAST.on ? 0 : Math.round(before - everyone()) + lost;
  game.blasts.push({ x, y, t: 0, R, life: hb ? 5 : m.nuke ? 3.2 : m.w === 'missile' ? 1.7 : 1.1, big: m.w === 'missile', nuke: !!m.nuke, ...(hb ? { hb: 1 } : {}), seed: (x * 31 + y * 17) | 0 });
  game.scorch.push({ x, y, R, t: 0 });
  const parts = [];
  if (killed) parts.push(`${killed} killed`);
  if (wrecked) parts.push(`${wrecked} building${wrecked === 1 ? '' : 's'} destroyed`);
  if (ruined) parts.push(`${ruined} settlement${ruined === 1 ? '' : 's'} in ruins`);
  if (damaged) parts.push(`${damaged} damaged`);
  if (parts.length) floatText(x, y - R - 1.5, parts.join(' · '), '#ff7a6b');
}

// shells of one step: recount once, then say how many were killed (all of them together, over the last blast)
const BLAST = { on: false, dirty: false, list: [] };
function blastFlush() {
  BLAST.on = false;
  const L = BLAST.list; BLAST.list = [];
  if (!L.length) return;
  if (BLAST.dirty) recomputeBuildings();
  BLAST.dirty = false;
  const killed = Math.round(L[0].before - everyone()) + L.reduce((a, q) => a + q.lost, 0), q = L[L.length - 1];
  if (killed > 0) floatText(q.x, q.y - q.R - 3, `${killed} killed`, '#ff7a6b');
}
function floatText(x, y, text, color) {
  const m = /^(\d+) killed$/.exec(text);              // (1.81) "N killed" rising where another still shows: one label with the total
  if (m) for (const f of game.floats) {
    const q = /^(\d+) killed$/.exec(f.text);
    if (q && f.t < 1 && Math.abs(f.x - x) * cam.zoom < 80 && Math.abs(f.y - y) * cam.zoom < 30) { f.text = `${+q[1] + +m[1]} killed`; return; }
  }
  game.floats.push({ x, y, text, color, t: 0 });
}
// a nuclear blast: besides wrecking every building in reach, it kills the people and troops of whoever lives there,
// in proportion to how much of their land it covers, and burns out the land at its centre
function nukeFallout(x, y, R, m) {
  const share = new Map(), hb = m && m.nuke === 'h', gz = hb ? 1 : 0.25, K = hb ? CFG.hbomb.kill : 1;   // (1.68) a hydrogen bomb: all of it burnt out, ten times the killing
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R || !inb(Math.floor(x) + dx, Math.floor(y) + dy)) continue;
    const i = idx(Math.floor(x) + dx, Math.floor(y) + dy), who = nationAt(i) || countryAt(i);
    if (who) share.set(who, (share.get(who) || 0) + 1);
    if (aiOf[i] && dx * dx + dy * dy < R * R * gz) {   // ground zero: nobody's land any more
      const n = game.nations[aiOf[i] - 1];
      n.tiles--; n.sx -= i % W; n.sy -= (i / W) | 0; aiOf[i] = 0; n.front && n.front.delete(i); paintTerr(i); if (building[i]) removeBuilding(i);
    }
  }
  for (const [who, t] of share) {
    const f = Math.min(hb ? 0.98 : 0.8, 3 * K * t / Math.max(1, who.tiles));
    who.people *= 1 - f;
    if (who.units != null) who.units *= 1 - f;
    if (who.col && !firedBeforePeace(m, who)) { if (m && m.ai < 0) kingMem(who.id, 'P', 'nuke'); provoke(who); }
  }
  for (const at of game.attacks) if (Math.hypot(at.lx - x, at.ly - y) < R) at.units *= hb ? 0.02 : 0.2;
  for (const r of game.raids) if (r.lx != null && Math.hypot(r.lx - x, r.ly - y) < R) r.budget *= hb ? 0.02 : 0.2;
  if (typeof nukeScar === 'function') nukeScar(x, y, R, hb);   // (2026-12-16) the scar, the trees, a direct hit on uranium
  game.landDirty = true; game.bldDirty = true;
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
const wallMax = w => brainGuard() * (6 + w.len * 0.5) * wallTech() * (w.up && w.up.iron ? 3 : 1);
const fortWalls = i => game.walls.filter(w => w.a === i || w.b === i);
const fortHas = (b, u) => fortWalls(b.i).some(w => w.up && w.up[u]);
const fortMax = b => brainGuard() * 8 * wallTech() * (fortHas(b, 'iron') ? 2 : 1);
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
