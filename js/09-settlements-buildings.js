'use strict';
// Game Trial · js/09-settlements-buildings.js · Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds.
// Part 9 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- settlements: the land holds the capacity, a settlement unlocks what's in its reach ----------
const servStamp = new Int32Array(N), servD = new Uint16Array(N), servBy = new Int32Array(N);
let servN = 0;
// landVer goes up whenever any tile changes hands or its ground changes (paintTerr / repaintTile, which every such change
// calls, and the relabelling when territories merge). With it and the settlement list unchanged, a recount of the land
// would come out exactly as last time, so recomputeLand reuses it (shells and building work recount often).
let landVer = 0, landKey = null;
const sideOf = i => (owner[i] ? countryOf[i] + 1 : -aiOf[i]);        // whose land a tile is: +country, -nation, 0 nobody
// how fast you can go over a tile, off the network: mountains and ice are slow going (roads and walls are full speed)
const terrSpeed = i => NET[i] || bridgeAt[i] ? 1 : biome[i] === MOUNTAIN ? CFG.terrainSpeed.mountain : biome[i] === POLAR ? CFG.terrainSpeed.polar : 1;
// seconds to go straight across country from a to b at `off` tiles/s, slowed by the ground on the way
function offTime(ax, ay, bx, by, off, hauler = false) {
  const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.min(120, Math.ceil(len))), spf = hauler ? hSpeed : terrSpeed;
  let t = 0;
  for (let k = 0; k < n; k++) {
    const f = (k + 0.5) / n, x = Math.floor(ax + (bx - ax) * f), y = Math.floor(ay + (by - ay) * f);
    t += len / n / (off * (inb(x, y) ? spf(idx(x, y)) : 1));
  }
  return t;
}
const landCapAt = i => (CFG.landCap[BIOME_KEY[biome[i]]] || 0) * (biome[i] === GRASS ? 1 : worldCap());   // off home: only domes and green land hold many
const isServed = i => servStamp[i] === servN;
// the offsets of the tiles within R, in the order the loops below always went over them (worked out once for each R)
const reachOffs = new Map();
function reachOf(R) {
  let o = reachOffs.get(R);
  if (o) return o;
  const L = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d2 = dx * dx + dy * dy; if (d2 <= R * R) L.push(dx, dy, d2); }
  o = Float64Array.from(L);
  reachOffs.set(R, o);
  return o;
}
function eachInReach(i, fn, R = CFG.settlement.reach) {             // every tile within R (a settlement's reach, by default) of tile i
  const cx = i % W, cy = (i / W) | 0, o = reachOf(R);
  for (let k = 0; k < o.length; k += 3) {
    const x = cx + o[k], y = cy + o[k + 1];
    if (x >= 0 && y >= 0 && x < W && y < H) fn(y * W + x, o[k + 2]);
  }
}
// (1.64) the mega farm: its fields and the land it harvests are a square, def.sq tiles out each way (owner: "a square"),
// listed in the same order as reachOf's; other farms sow a circle of CFG.wheat.radius and harvest within collectorReach
const sqOffs = new Map();
function squareOf(S) {
  let o = sqOffs.get(S);
  if (o) return o;
  const L = [];
  for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) L.push(dx, dy, dx * dx + dy * dy);
  o = Float64Array.from(L);
  sqOffs.set(S, o);
  return o;
}
const sqOf = type => (CFG.buildings[type] && CFG.buildings[type].sq) || 0;
const fieldOffs = type => sqOf(type) ? squareOf(sqOf(type)) : reachOf(CFG.wheat.radius);   // where a farm sows
const harvOffs = type => CFG.buildings[type]?.fish ? reachOf(3) : sqOf(type) ? squareOf(sqOf(type)) : reachOf(CFG.collectorReach);  // where a collector harvests
function eachInOffs(i, o, fn) {
  const cx = i % W, cy = (i / W) | 0;
  for (let k = 0; k < o.length; k += 3) {
    const x = cx + o[k], y = cy + o[k + 1];
    if (x >= 0 && y >= 0 && x < W && y < H) fn(y * W + x, o[k + 2]);
  }
}
// Each owned land tile goes to the nearest settlement of the same country (or nation) within reach;
// a settlement's `base` is the capacity of the land it ends up with.
function recomputeLand() {
  const S = byType('settlement').filter(b => b.type === 'settlement'), o = reachOf(CFG.settlement.reach), no = o.length;
  const K = landKey, same = K && K.owner === owner && K.ver === landVer && K.blds === game.buildings && K.n === S.length && K.bv === bldVer && K.tv === typeVer;
  if (same) S.forEach(b => { b.base = b._lb; b.tiles = b._lt; b._n = -1; });
  else {
  servN++;
  S.forEach((b, k) => {
    const side = sideOf(b.i);
    b.base = 0; b.tiles = 0; b._n = -1;
    if (!side) return;
    const cx = b.i % W, cy = (b.i / W) | 0;        // (eachInReach, written out: this runs for every settlement on every recount)
    for (let q = 0; q < no; q += 3) {
      const x = cx + o[q], y = cy + o[q + 1];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = y * W + x, d2 = o[q + 2];
      if (sideOf(t) !== side || !isLand(t)) continue;
      if (servStamp[t] !== servN || d2 < servD[t]) { servStamp[t] = servN; servD[t] = d2; servBy[t] = k; }
    }
  });
  S.forEach((b, k) => {
    if (sideOf(b.i)) {
      const cx = b.i % W, cy = (b.i / W) | 0;
      for (let q = 0; q < no; q += 3) {
        const x = cx + o[q], y = cy + o[q + 1];
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const t = y * W + x;
        if (servStamp[t] === servN && servBy[t] === k) { b.base += landCapAt(t); b.tiles++; }
      }
    }
    b._lb = b.base; b._lt = b.tiles;
  });
  landKey = { owner, ver: landVer, blds: game.buildings, n: S.length, bv: bldVer, tv: typeVer };
  }
  // each age a realm reaches, its settlements hold more on the same land (v90; owner: "each age they improve regardless of
  // size", about 15% an age, twice as much by the space age), for you and the nations alike; on top of the land rule above
  const kYou = ageGrowth(game.research.done), kN = game.nations.map(n => ageGrowth(n.R));
  S.forEach(b => {
    b.base *= owner[b.i] ? kYou : aiOf[b.i] ? kN[aiOf[b.i] - 1] || 1 : 1;
    if (WORLD && owner[b.i] && !terraOf().done) b.base += WORLDS[WORLD].dome;   // off home, every settlement is a dome: room inside it
    b.full = b.base;                                 // what it would hold undamaged
    if (b.dmg) b.base *= Math.max(0, 1 - b.dmg / hpOf(b));
  });
  game.landDirty = false;
  roadsDirty = true;
}
// how much more a realm's settlements hold for the ages it has reached: AGE_GROW per age past the first (AI's number)
const AGE_GROW = 0.15;
function ageGrowth(R) {
  let e = 0;
  if (R) for (const id of R) { const t = TECH[id]; if (t && t.era > e) e = t.era; }
  return 1 + AGE_GROW * e;
}
// what a settlement holds right now: the part above `powerAbove` only counts as far as its country has power
function settlementCap(b) {
  const T = CFG.settlement.powerAbove, base = b.base || 0;
  if (base <= T || !owner[b.i]) return base;
  const c = countryAt(b.i);
  return T + (base - T) * (c ? c.sat : 1);
}
function levelOfCap(cap) {
  const L = CFG.settlement.levels;
  let k = 0;
  while (k + 1 < L.length && cap >= L[k + 1].cap) k++;
  return k;
}
const settlementLevel = b => levelOfCap(settlementCap(b));
// hits a building can take; a settlement's toughness goes by the size it would be undamaged
const hpOf = b => (b.type === 'fort' ? fortMax(b) : b.type === 'settlement' ? CFG.hp.settlement[levelOfCap(b.full ?? b.base ?? 0)] : CFG.hp.other);
// a settlement shelled down to nothing is a ruin: it stays on the map, houses nobody, and isn't worth another shell until it mends
const isRuin = b => b.type === 'settlement' && hpOf(b) - (b.dmg || 0) < 1;
// what a new settlement on tile i would add: the land in reach that nothing serves yet (and how much is already taken)
function settlementGain(i) {
  marksHere();
  const side = sideOf(i);
  let gain = 0, fresh = 0, shared = 0;
  if (side) eachInReach(i, t => {
    if (sideOf(t) !== side || !isLand(t)) return;
    if (isServed(t)) shared++; else { fresh++; gain += landCapAt(t); }
  });
  return { gain, fresh, shared };
}

// ---------- collectors: each works the deposit tiles within its reach ----------
const HARVESTS = { cabin: ['forest'], camp: ['stone', 'iron', 'gold', 'uranium', 'cobalt'], derrick: ['oil'], rig: ['forest', 'stone', 'iron', 'gold', 'oil', 'uranium', 'cobalt'], refinery: ['silicon'],
  fishhut: [], fishdock: [], fishery: [], fishplant: [], farm: ['wheat'], farm2: ['wheat'], farm3: ['wheat'], farm4: ['wheat'] };
// Compute once from the upgrade chain. Rigs have three equivalent starting
// buildings. A newly placed top-tier collector gets the same yard as an upgrade.
const yardSizes = Object.create(null);
for (const type of Object.keys(HARVESTS)) {
  let capacity = CFG.fleet.car.store, parent = CFG.buildings[type].from;
  while (parent) {
    const prev = Array.isArray(parent) ? parent[0] : parent;
    if (!HARVESTS[prev]) break;
    capacity *= 3;
    parent = CFG.buildings[prev].from;
  }
  yardSizes[type] = capacity;
}
const yardCapacity = b => yardSizes[b.type] ?? CFG.fleet.car.store;
const harvStamp = new Int32Array(N), harvD = new Uint16Array(N), harvBy = new Int32Array(N);
let harvN = 0;
// the served/worked marks above are one set, shared by every world: which world they were last worked out for
let stampWorld = 0;
function marksHere() { if (stampWorld !== WORLD) recomputeBuildings(); }   // call before reading them for the world in hand
const isHarvested = i => harvStamp[i] === harvN;
// can a collector of this type work tile t? `side` is whose land it stands on (see sideOf): yours or a nation's
const harvestable = (t, side, kinds) => hasDep(t) && sideOf(t) === side && kinds.includes(deposits[depositOf[t]].type) && (!scarN || WORLD || !treeBare(t) || deposits[depositOf[t]].type !== 'forest');   // (a burnt or nuked forest gives no wood until it grows back)
// Every deposit tile goes to the nearest collector that can work it. For your countries the counts land in the
// country's totals (people-run and rig-run separately) and on the collector itself (b.work, for the hover text).
// Nations mine the same way; all that matters for them is how many iron tiles they work.
function recomputeHarvest() {
  harvN++;
  const R = CFG.collectorReach, list = game.buildings.filter(b => HARVESTS[b.type] && sideOf(b.i) && !underway(b));
  if (!WORLD) for (const n of game.nations) n.ironTiles = 0;   // the nations' mines are counted at home (another world's recount must not zero them)
  // (1.56) the reach loops are written out, tiles with no deposit are passed over first, and whether a kind of deposit
  // can be seen is worked out once per kind: the same tiles in the same order as before
  const o0 = reachOf(R), seen = {};
  const canSee = d => { const ty = deposits[d].type; return seen[ty] !== undefined ? seen[ty] : (seen[ty] = depVisible(d)); };
  list.forEach((b, k) => {
    const fishing = CFG.buildings[b.type].fish;
    const side = sideOf(b.i), kinds = HARVESTS[b.type], sq = sqOf(b.type), o = sq || fishing ? harvOffs(b.type) : o0, no = o.length;
    b.work = depBox(); b.sample = [];             // a few of the tiles it works, for its workers to walk out to
    const cx = b.i % W, cy = (b.i / W) | 0;
    for (let q = 0; q < no; q += 3) {
      const x = cx + o[q], y = cy + o[q + 1];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = y * W + x, d = depositOf[t];
      if (fishing ? biome[t] !== OCEAN : d < 0 || !canSee(d) || sideOf(t) !== side || !kinds.includes(deposits[d].type) || !(!scarN || WORLD || !treeBare(t) || deposits[d].type !== 'forest')) continue;
      const d2 = sq && deposits[d].farm === b.i ? 0 : o[q + 2];   // (1.64) a mega farm's own fields are its own, whoever stands nearer
      if (harvStamp[t] !== harvN || d2 < harvD[t]) { harvStamp[t] = harvN; harvD[t] = d2; harvBy[t] = k; }
    }
  });
  list.forEach((b, k) => {
    const o = sqOf(b.type) || CFG.buildings[b.type].fish ? harvOffs(b.type) : o0, no = o.length;
    const fishing = CFG.buildings[b.type].fish;
    if (fishing) b.fishLane = 0;
    const mine = owner[b.i], pw = mine ? game.countries[countryOf[b.i]].pw : null, into = mine ? (b.type === 'rig' ? pw.rigDep : pw.colDep) : null;
    const cx = b.i % W, cy = (b.i / W) | 0;
    for (let q = 0; q < no; q += 3) {
      const x = cx + o[q], y = cy + o[q + 1];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = y * W + x;
      if (harvStamp[t] !== harvN || harvBy[t] !== k || (!fishing && depositOf[t] < 0)) continue;
      if (fishing) {
        b.work.wheat++;
        if (mine) { into.wheat++; pw.fields += fishing; }
        // Decorative boats sail only along a continuous straight strip of worked water.
        if (CFG.buildings[b.type].boat && (!o[q] || !o[q+1]) && o[q+2] > b.fishLane ** 2) {
          const step = Math.sign(o[q]) + W * Math.sign(o[q+1]);
          const len = Math.sqrt(o[q+2]);
          let j = 1;
          while (j < len && harvStamp[b.i+j*step] === harvN && harvBy[b.i+j*step] === k) j++;
          if (j === len) { b.fishLane = len; b.fishDX = Math.sign(o[q]); b.fishDY = Math.sign(o[q+1]); }
        }
        continue;
      }
      const kind = deposits[depositOf[t]].type;
      b.work[kind]++;
      if (b.sample.length < 6 && (b.work[kind] * 7) % 5 < 2) b.sample.push(t);
      if (mine) { into[kind] += kind === 'wheat' && biome[t] === DESERT ? DESERT_WHEAT.harvest : 1; if (kind === 'wheat') pw.fields += CFG.buildings[b.type].farm || 1; }
      else if (kind === 'iron' && !WORLD) game.nations[aiOf[b.i] - 1].ironTiles++;
    }
  });
}
// what a new collector of this type on tile i would work: tiles nobody works yet, by kind, and tiles already taken
function harvestGain(i, type) {
  marksHere();
  const side = sideOf(i), kinds = HARVESTS[type], fresh = depBox();
  let shared = 0;
  if (side) eachInOffs(i, harvOffs(type), t => {
    if (!harvestable(t, side, kinds)) return;
    if (isHarvested(t)) shared++; else fresh[deposits[depositOf[t]].type]++;
  });
  return { fresh, shared };
}

// every deposit tile of the world in hand, in one flat list (made again whenever a deposit gains or loses tiles):
// counting your deposit tiles went through every deposit's own list each time, which on a big map is a lot of lists
const depFlats = new WeakMap();
function depositTiles() {
  let F = depFlats.get(deposits), ok = !!F && F.tl.length === deposits.length;
  for (let k = 0; ok && k < deposits.length; k++) { const d = deposits[k]; if (F.tl[k] !== d.tiles || F.lens[k] !== d.tiles.length || F.kinds[k] !== d.type) ok = false; }
  if (ok) return F;
  let n = 0;
  for (const d of deposits) n += d.tiles.length;
  F = { tl: deposits.map(d => d.tiles), lens: deposits.map(d => d.tiles.length), kinds: deposits.map(d => d.type), flat: new Int32Array(n), type: new Array(n) };
  let j = 0;
  for (const d of deposits) for (const t of d.tiles) { F.flat[j] = t; F.type[j++] = d.type; }
  depFlats.set(deposits, F);
  return F;
}
function recomputeBuildings() {
  recomputeLand();
  for (const c of game.countries) { c.capBase = 0; c.ownedDep = depBox(); c.pw = newPower(); c.geo.port = 0; }
  for (const b of game.buildings) {
    if (!owner[b.i] || underway(b)) continue;      // an AI nation's building, or one still being built
    const def = CFG.buildings[b.type], c = game.countries[countryOf[b.i]];
    if (b.type === 'settlement') {
      const T = CFG.settlement.powerAbove;
      c.capBase += Math.min(b.base, T); c.pw.capPow += Math.max(0, b.base - T);
      if (b.base > T) c.pw.need += CFG.settlement.cityUse;
      const lvl = settlementLevel(b);              // tell the player when one grows up (not on the first look, and never twice)
      if (b.peak !== undefined && lvl > b.peak && game.started) {
        floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, `Now a ${CFG.settlement.levels[lvl].name}`, '#f2c14e');
      }
      b.peak = Math.max(b.peak ?? lvl, lvl);
    }
    if (def.use && !(b.type === 'chipfab' && b.halt) && !(b.type === 'rocketfab' && fabOff())) c.pw.need += def.use;   // a chip or rocket factory switched off or paused draws nothing
    if (b.type === 'computer') c.pw.compMW += COMP[b.lvl || 0].mw;   // the computer itself is exempt from its own saving
    const zap = b.zapped > game.time;             // struck by lightning: out for half a minute
    if (b.type === 'granary' && !underway(b)) c.pw.granaries = (c.pw.granaries || 0) + 1;
    if (def.store) { const S = c.pw.store || (c.pw.store = {}), box = typeof def.store === 'number' ? { wheat: def.store } : def.store; for (const r in box) S[r] = (S[r] || 0) + box[r]; }   // v104: what its storage buildings hold
    if (b.type === 'burner' && !zap) c.pw.burners++;
    if (b.type === 'solar' && !zap) c.pw.solar++;
    if (b.type === 'receiver' && !zap) c.pw.receivers++;
    if (b.type === 'oilplant' && !zap) c.pw.oilplants++;
    if (b.type === 'reactor') (c.pw.plants || (c.pw.plants = [])).push(b);
    if (b.type === 'recycler') (c.pw.loops || (c.pw.loops = [])).push(b);
    if (def.workers) c.pw.workers += def.workers;
    if (b.type === 'port') c.geo.port++;
  }
  for (const c of game.countries) if (c.pw.plants) connectCoolant(c.pw);
  recomputeHarvest();
  for (const c of game.countries) c.cap = c.capBase + c.pw.capPow * c.sat;
  for (const c of game.countries) if (c.alive && c.tiles) retitle(c, !game.started);
  const DT = depositTiles();
  for (let j = 0; j < DT.flat.length; j++) { const t = DT.flat[j]; if (owner[t] && depositOf[t] >= 0) game.countries[countryOf[t]].ownedDep[DT.type[j]]++; }
  recomputeNations();
  game.bldDirty = false; stampWorld = WORLD;
  roadsDirty = true;                               // settlements or land changed: the roads are checked again (at most once a second)
  markDefense();
}

// ======================================================================
// buildings
// ======================================================================
function isCoastal(i) {
  const x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of DIRS4) {
    const nx = x + dx, ny = y + dy;
    if (inb(nx, ny) && biome[idx(nx, ny)] === OCEAN) return true;
  }
  return false;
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
    const r = CFG.buildings[ty0].farm ? CFG.wheat.radius : R, dx = q.i % W - tx, dy = ((q.i / W) | 0) - ty, sq = sqOf(ty0);
    if (sq ? Math.abs(dx) <= sq && Math.abs(dy) <= sq : dx * dx + dy * dy <= r * r) return true;
  }
  return false;
}
function harvestWhy(i, type, have) {
  const def = CFG.buildings[type], kinds = COLLECT_KINDS(type);
  if (def.fish) {
    if (!isCoastal(i)) return 'Place on land directly beside water';
    if (have) return null;
    // At least three tiles between centres guarantees every dock retains its first
    // adjacent water tile. Include construction sites. Use the local grid, not a realm scan.
    const near = [];
    const cx = i%W, cy = Math.floor(i/W);
    for (let y=Math.max(0,cy-6); y<=Math.min(H-1,cy+6); y++) {
      for (let x=Math.max(0,cx-6); x<=Math.min(W-1,cx+6); x++) {
        const t = y*W+x;
        if (!building[t]) continue;
        const b = buildingAt(t);
        if (!b || !CFG.buildings[b.type]?.fish) continue;
        if ((cx-x)**2+(cy-y)**2 < 9) return 'Leave at least 3 tiles between fisheries';
        near.push(b);
      }
    }
    let free = false;
    eachInReach(i, t => {
      if (biome[t] === OCEAN && !near.some(b => (b.i%W - t%W)**2 + (Math.floor(b.i/W)-Math.floor(t/W))**2 <= 9)) free = true;
    }, 3);
    return free ? null : 'All fishing grounds here are already worked';
  }
  if (!kinds || have) return null;                 // (an upgrade works what the old one worked; 1.59: a mining rig built straight away is checked)
  const side = sideOf(i);
  if (def.farm) {
    const R = CFG.wheat.radius;
    let plain = 0, free = 0;
    eachInOffs(i, fieldOffs(type), t => {
      if (t === i || sideOf(t) !== side || building[t]) return;
      const field = hasDep(t) && deposits[depositOf[t]].type === 'wheat';
      const sow = !field && depositOf[t] < 0 && (biome[t] === GRASS || (biome[t] === DESERT && !WORLD)) && vegSowable(t);
      if (!field && !sow) return;
      plain++;
      if (!claimedTile(t, i, 'wheat', R)) free++;
    });
    if (!plain) return VEG && !WORLD && VEG[i] === 5 ? 'Nothing to farm here: tundra is too cold for wheat' : `Nothing to farm here: no green land or desert within ${sqOf(type) || R} tiles inside your border`;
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
  const uniDown = !game.uniOff && !uniWorks();      // v89: your university closed (unpaid), not switched off by hand: a red ! over it too
  for (const b of game.buildings) {
    if (!idleCollector(b) && !(uniDown && b.type === 'university' && owner[b.i] && !underway(b))) continue;
    const [sx, sy] = toScreen(b.i % W + 0.5, ((b.i / W) | 0) - 0.2), r = clamp(z * 0.35, 6, 11);
    if (sx < -20 || sy < -20 || sx > cw + 20 || sy > ch + 20) continue;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fillStyle = '#e0452f'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(r * 1.5)}px 'Segoe UI', Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', sx, sy + 0.5);
  }
}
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
// (1.56) a quick look before the distance: more than INV.near away along either axis is too far
const nearInv = (i, x0, y0) => Math.abs(i % W - x0 - 0.5) < INV.near && Math.abs(((i / W) | 0) - y0 - 0.5) < INV.near;
function invPull(b, C) {
  const x0 = b.i % W, y0 = (b.i / W) | 0, why = [];
  // A) safety: far from enemy land (nations at war with you count fully, others a little), behind walls and forts
  let foe = 999;
  for (const n of game.nations) if (n.alive && n.tiles) { const d = Math.hypot(n.lx - x0, n.ly - y0) - Math.sqrt(n.tiles / Math.PI); foe = Math.min(foe, n.hostile ? d : d + 60); }
  let safe = clamp(foe / 80, 0.25, 1.4);
  let def = 0;
  for (const q of byTypes('fort', 'base')) if (nearInv(q.i, x0, y0) && owner[q.i] && (q.type === 'fort' || q.type === 'base') && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) def += 0.25 + Math.min(0.5, (q.units || 0) / 80);
  def += (DEFM[b.i] || 0) / 60;
  safe *= 1 + Math.min(1, def);
  why.push(safe >= 1.2 ? 'safe and well defended' : safe >= 0.8 ? 'fairly safe' : 'exposed to the enemy');
  // B) traffic: stations, ports, airports and launch pads nearby; roads running through
  let traffic = 0;
  for (const q of byTypes(...Object.keys(CFG.buildings).filter(t => linkKind(t)), 'pad')) if (nearInv(q.i, x0, y0) && owner[q.i] && (linkKind(q.type) || q.type === 'pad') && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) traffic += 0.6;
  let rd = 0;
  for (const [dx, dy] of DIRS8) { const x = x0 + dx * 2, y = y0 + dy * 2; if (inb(x, y) && (NET[idx(x, y)] & 1)) rd++; }
  traffic += rd * 0.12;
  if (traffic >= 0.6) why.push('a busy crossroads');
  // C) production: collectors nearby
  let prod = 0;
  for (const q of byTypes(...Object.keys(HARVESTS))) if (nearInv(q.i, x0, y0) && owner[q.i] && HARVESTS[q.type] && !underway(q) && tileDist(q.i, x0 + 0.5, y0 + 0.5) < INV.near) prod += 0.2;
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
  typeof evLog === 'function' && evLog('🏰', `You took a town from ${n.full}`, b.i % W, (b.i / W) | 0);   // (2026-12-16) the event log
  typeof sfx === 'function' && sfx('capture');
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
