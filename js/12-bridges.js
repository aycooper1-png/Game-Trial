'use strict';
// Game Trial · js/12-bridges.js · Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.
// Part 12 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- bridges: a stone span over the water ----------
let bridgeAt = new Uint8Array(N);                // bridges over each water tile
let bridgeEnd = new Uint8Array(N);               // land tiles a bridge lands on
const bridgeCost = len => ({ stone: Math.round(CFG.bridge.stone * len + CFG.bridge.grow * len * (len - 1) / 2) });
// the bridge from your tile a aimed at tile c: along the line from a through c, over the first water to the land beyond.
// { s, b, tiles, len, cost, why }: s the last land before the water, b the land it reaches.
function bridgePlan(a, c) {
  const B = CFG.bridge, ax = a % W, ay = (a / W) | 0, dx = c % W - ax, dy = ((c / W) | 0) - ay;
  if (!dx && !dy) return { why: 'Now pick the land across the water' };
  const sx = Math.sign(dx), sy = Math.sign(dy), nx = Math.abs(dx), ny = Math.abs(dy);
  let x = ax, y = ay, ix = 0, iy = 0, s0 = a, b = -1;
  const tiles = [];
  for (let step = 0; step < 2 * W; step++) {
    if ((0.5 + ix) / nx < (0.5 + iy) / ny) { x += sx; ix++; } else { y += sy; iy++; }
    if (!inb(x, y)) break;
    const i = idx(x, y), bi = biome[i];
    if (bi === ICE || bi === VOID) return { s: s0, tiles, why: 'That runs into the ice wall' };
    if (bi === OCEAN) { tiles.push(i); if (tiles.length > 2 * B.maxLen + 2) break; continue; }
    if (!tiles.length) { s0 = i; continue; }       // still crossing land toward the coast
    b = i; break;
  }
  if (!tiles.length) return { s: s0, tiles, why: 'Aim across the water' };
  if (!owner[s0]) return { s: s0, tiles, why: 'Start the bridge on your own land' };
  if (b < 0) return { s: s0, tiles, why: `More than ${B.maxLen} tiles of water that way` };
  const len = Math.max(1, Math.round(Math.hypot(b % W - s0 % W, ((b / W) | 0) - ((s0 / W) | 0))) - 1);
  const plan = { s: s0, b, tiles, len, cost: bridgeCost(len) };
  if (len > B.maxLen) plan.why = `Too long: ${len} tiles of water (at most ${B.maxLen})`;
  else if (aiOf[b]) plan.why = `That shore belongs to ${nationAt(b).full}`;
  else if (tiles.every(t => bridgeAt[t])) plan.why = 'There is already a bridge here';
  return plan;
}
const railable = i => isLand(i) || bridgeAt[i] > 0;
// landmasses joined by bridges count as one, so a station finds the stations across a bridge
// (remembered per landmass until the world's bridges change: it was worked out afresh for every settlement in many lookups)
let lgArr = null, lgKey = '', bridgeVer = 0;
const lgMemo = new Map();
function landGroup(i) {
  const key = game.bridges.length + ':' + bridgeVer;
  if (lgArr !== game.bridges || lgKey !== key) { lgMemo.clear(); lgArr = game.bridges; lgKey = key; }
  const k0 = landmass[i], had = lgMemo.get(k0);
  if (had !== undefined) return had;
  let k = k0;
  const seenK = new Set();
  for (let changed = true; changed;) {
    changed = false;
    for (const br of game.bridges) {
      const a = landmass[br.s], b = landmass[br.b];
      if ((a === k || seenK.has(a)) && !seenK.has(b) && b !== k) { seenK.add(b); changed = true; }
      if ((b === k || seenK.has(b)) && !seenK.has(a) && a !== k) { seenK.add(a); changed = true; }
    }
  }
  const g = Math.min(k, ...seenK);
  lgMemo.set(k0, g);
  return g;
}
const bridgeEndsOf = i => game.bridges.flatMap(br => (br.s === i ? [br.b] : br.b === i ? [br.s] : []));
function addBridge(br) {
  game.bridges.push(br); bridgeVer++;
  bridgeEnd[br.s]++; bridgeEnd[br.b]++;
  for (const t of br.tiles) bridgeAt[t]++;
}
function buildBridge(a, c) {
  const p = bridgePlan(a, c);
  if (p.why) { toast(p.why); return false; }
  const C = countryAt(p.s), miss = missingFor(p.cost, C);
  if (miss) { toast(`${C.short} doesn't have enough ${miss}: this bridge costs ${fmtNum(p.cost.stone)} stone`); return false; }
  for (const [r, n] of Object.entries(p.cost)) C.res[r] -= n;
  addBridge({ s: p.s, b: p.b, tiles: p.tiles, len: p.len, t0: game.time });
  const free = !owner[p.b], other = countryAt(p.b);
  if (free) claim(p.b, C.id);                      // a bridge to free land claims the tile it lands on
  game.netDirty = true; roadsDirty = true; planCache.key = null;
  floatText(...tileCenter(p.b), `Bridge: ${p.len} tiles${free ? ` · new land for ${C.short}` : other && other !== C ? ` · joins ${other.short}` : ''}`, '#7bd389');
  return true;
}
// does the world in hand have any sea? (counted again when its land changes)
function worldHasSea() {
  const k = WORLD + ':' + landVer;
  if (worldHasSea.k !== k) { worldHasSea.k = k; worldHasSea.v = biome.indexOf(OCEAN) >= 0; }
  return worldHasSea.v;
}
function canBuild(i, type) {
  if (!isLand(i)) return biome[i] === OCEAN ? "Can't build on water" : biome[i] === ICE ? "Can't build on the ice wall" : "That's outer space";
  if (!owner[i]) return 'Must be inside your territory';
  const def = CFG.buildings[type], have = building[i] ? buildingAt(i) : null;
  if (!def) return 'Unknown building';
  if (have && have.site) return 'Already under construction here';
  if (Array.isArray(def.from) && have) {           // an upgrade (the mining rig on a cabin, camp or derrick)
    if (!def.from.includes(have.type)) return `Place it on a ${def.from.map(t => CFG.buildings[t].name.toLowerCase()).join(' or ')} to upgrade it`;
  } else if (Array.isArray(def.from)) {            // (1.59) a mining rig built straight away: like a collector, beside a deposit
    if (hasDep(i) && !isField(i)) return "Can't build on a resource deposit (collectors can go beside it)";
  } else if (have) {
    if (have.type === type) return `Already a ${def.name.toLowerCase()}`;
    if (!ladderSteps(type, have.type)) return 'Something is already built here';
  } else if (hasDep(i) && !isField(i) && (!def.on || def.farm)) return "Can't build on a resource deposit (collectors can go beside it)";
  if (type === 'port' && !isCoastal(i)) return 'Ports must be on the coast';
  // (2026-12-16, owner: "from now on plants must be built by the sea"; those already inland stay): a reactor is cooled
  // by the sea. On a world with no sea at all (the Moon, a dry Aries) it may stand anywhere (the AI's choice).
  if (type === 'drill' && biome[i] !== POLAR) return 'Ice drills go on the polar ice caps';
  if (type === 'melter' && biome[i] !== POLAR) return 'Ice melters go on the polar ice (the Moon has it at its poles too)';
  const gw = groundWhy(i, type) || starWhy(i, type); if (gw) return gw;   // 2.0: heat from below only where there is any
  if (type === 'arraystation' && !WORLD) return 'It belongs on another world: your telescope at home is the other half';
  if (type === 'laserarray' && laserOf()) return 'One laser array is enough';
  if (type === 'university' && anyUni()) return 'Only one university in your whole realm';
  if (CFG.buildings[type].scope && WORLD) return 'Telescopes are built on your home world';
  if (type === 'telescope' && onWorld(0, () => byTypes(...SCOPES).some(q => owner[q.i]))) return 'Only one telescope: tap it to upgrade it';
  if (type === 'computer' && byType('computer').some(q => q.type === 'computer' && countryAt(q.i) === countryAt(i))) return 'A domain has only one central computer (upgrade it instead)';
  return harvestWhy(i, type, have);
}
function planFor(i, type) {
  return linkKind(type) && !canBuild(i, type) ? linkPlan(i, type) : null;
}
// cost to put `type` on tile i: the ladder steps from whatever is there now, plus any track
function totalCost(type, plan, i = -1) {
  const have = i >= 0 && building[i] ? buildingAt(i).type : null;
  let cost = {};
  for (const t of ladderSteps(type, have) || [type]) cost = addCost(cost, CFG.buildings[t].cost);
  return giftCost(starCost(addCost(cost, plan && plan.extra), i), type);   // (2.0: dearer on harsh worlds, js/65)
}
function missingFor(cost, C = activeCountry()) {
  for (const [r, n] of Object.entries(cost)) if (!C || C.res[r] < n) return r;
  return null;
}
// what this domain is short of, to pay `cost` right now
function shortfall(cost, C) {
  const out = {};
  for (const [r, n] of Object.entries(cost)) if (C.res[r] < n) out[r] = n - Math.max(0, C.res[r]);
  return out;
}
const empireCap = () => game.countries.reduce((a, c) => a + (c.alive ? c.cap : 0), 0);
function placeBuilding(i, type) {
  if (isField(i)) {                                // building over a field: that tile stops growing wheat
    const d = deposits[depositOf[i]]; depositOf[i] = -1; d.tiles = d.tiles.filter(t => t !== i); repaintTile(i);
  }
  const old = buildingAt(i);
  if (old) {
    // Keep stock and outstanding reservations. A larger yard can resume work
    // even if the territory still has no room for the old load.
    if (HARVESTS[type] && yardSizes[type] > yardCapacity(old)) old.full = old.stopFull = false;
    old.type = type; building[i] = BLD_CODE[type]; typeVer++; return old;
  }
  building[i] = BLD_CODE[type];
  const b = { i, type };
  game.buildings.push(b); bldVer++;
  return b;
}
// once a building stands: farms sow their fields, hubs link up
function afterBuilt(i, type, plan) {
  const def = CFG.buildings[type], b = buildingAt(i);
  if (def.farm && b && (b.field == null || def.sq)) sowFields(i);   // (1.64: a new mega farm spreads into its square)
  if (def.base || def.fort) b.units = b.units || 0;
  const kind = def.link;
  if (kind) {
    if (!game.hubs[kind].includes(i)) game.hubs[kind].push(i);
    const p = plan || linkPlan(i, type);
    for (const r of (p && p.routes) || []) {
      if (!owner[r.to] || !buildingAt(r.to)) continue;
      game.links.push({ kind, a: i, b: r.to, path: r.path, req: { a: [], b: [] }, out: { a: emptyBox(), b: emptyBox() }, owe: { a: emptyBox(), b: emptyBox() },   // (ready at once: the map and the hub's card read them before the next step)
        ships: kind === 'rail' ? [{ kind: 'rail', tier: trainTier(countryAt(i), -1, fleetTarget('rail')), paid: Math.max(0, fleetTarget('rail')), t: 0, dir: 1, cargo: undefined, to: -1 }] : [] });   // a rail line comes with its train
      if (kind !== 'rail') toast(`${LINK_NAME[kind][0].toUpperCase() + LINK_NAME[kind].slice(1)} open. Buy ${kind === 'sea' ? 'boats' : 'planes'} for it: tap any ${kind === 'sea' ? 'port' : 'airport'}.`);
    }
    if (p && p.routes && p.routes.length) floatText(i % W + 0.5, (i / W) | 0, `${LINK_NAME[kind][0].toUpperCase() + LINK_NAME[kind].slice(1)}: ${p.tiles} tiles`, '#7bd389');
    planCache.key = null;
    graphVer++;
  }
}
// Build on tile i. The domain it stands in pays. If that domain is short, the building goes up as a
// construction site (a gear turns over it) and the rest is shipped in from your linked domains.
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
