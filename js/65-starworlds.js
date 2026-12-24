'use strict';
// Game Trial · js/65-starworlds.js · 2.0: the opened galaxy: worlds of other stars as places to settle, starships, harsh worlds and their technologies, planets that sleep.
// Part 65 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (docs/tech-notes.md, 2026-12-24): jumps of 3,000 light years (10,000 with pulsars), about a minute for every 1,000; no fixed
// limit on settled planets; maps at least 300 across; harsh worlds as on harsh.html: one lock, one key, nothing extra to build, and a
// price that follows how harsh the land is; a world that never turns has a narrow strip everybody can settle. Ice worlds are water for
// all, barren ones iron and cheap launches, scorched ones cobalt and uranium. (Every number is the AI's unless marked.)
// A star's world joins WORLDS when somebody first sets out for it; game.far keeps the list, so a save names them in the same order.
// =====================================================================================================
const STAR = {
  jump: 3000, jumpP: 10000, minPer1000: 60, minTiles: 300,          // (owner)
  strip: 0.10, light: 1, dark: 0.4,                                 // the settleable strip's share of a world that never turns; the top price of heat and of cold
  town: 26,                                                         // without Xenobiology a living world holds one town: land within so many tiles
  sleepAfter: 90, awake: 2, forecast: 10,                           // planets nobody watches fall asleep; so many stay awake; the forecast's step, seconds
  flareEvery: [240, 420], flare: 60, flareSafe: 20, vet: 0.15,
  nation: 1200, nationReach: 6000,                                  // a nation with starships claims a star every so often
};
const far = () => game.far || (game.far = { W: [], names: {}, claims: {}, vet: 0 });
// ---------- the eleven technologies of the harsh worlds ----------
const HARSH = {
  subglacial: { name: 'Subglacial Habitats', k: [0.15, 0.40], what: 'towns under the ice' }, heatshell: { name: 'Heat-Proof Shells', k: [0.50, 1.00], what: 'white shells against the heat' },
  scrubbers: { name: 'Atmospheric Scrubbers', k: [0.20, 0.50], what: 'towers that clean the poisonous air' }, oxygen: { name: 'Oxygen Extraction', k: [0.20, 0.40], what: 'plants that make air to breathe' },
  exo: { name: 'Powered Exoskeletons', k: [0.20, 0.70], what: 'frames that carry people under heavy gravity' }, magshield: { name: 'Magnetic Shielding', k: [0.30, 0.80], what: 'bubbles that turn radiation aside' },
  seastead: { name: 'Seasteading', k: [0.10, 0.35], what: 'towns that float on the waves' }, pressurehab: { name: 'Pressure Habitats', k: [0.60, 1.00], what: 'steel domes on the sea floor' },
  xenobio: { name: 'Xenobiology', k: [0.05, 0.20], what: 'a way to live beside native life' }, floatship: { name: 'Floatships', k: [0.80, 1.50], what: 'towns that hang in the clouds' },
};
// what a world of the galaxy is: { lock, k, sort, locked, flare, ... } (one lock, one key: the harshest thing decides)
function harshOf(b) {
  const T = b.T, g = b.g, u = v => clamp(v, 0, 1), H = b.hazards || [], at = (id, v) => ({ lock: id, k: Math.round(lerp(...HARSH[id].k, u(v)) * 100) / 100 });
  let o;
  if (b.kind !== 'rocky' || b.type === 'venus') o = { ...at('floatship', b.type === 'hotjup' ? 1 : b.type === 'venus' ? 0.7 : hash2(b.star.id, b.i, 3)), sort: b.type === 'venus' ? 'venus' : 'giant' };
  else if (b.type === 'hycean') o = { ...at('pressurehab', (b.p - 10) / 50), sort: 'deep' };
  else if (b.type === 'ocean') o = { ...at('seastead', (b.p - 0.3) / 3), sort: 'ocean' };
  else if (b.locked && T < 420 && T > 170 && b.p > 0.006) o = { lock: null, k: 0, sort: 'twilight', locked: true };
  else if (T > 330) o = { ...at('heatshell', (T - 330) / 900), sort: T > 900 || b.type === 'lava' ? 'lava' : 'scorch' };
  else if (['ice', 'iceocean', 'titan', 'rogue'].includes(b.type) || T < 200 && b.type !== 'volcanic' && !b.carbon) o = { ...at('subglacial', (225 - T) / 190), sort: b.type === 'titan' ? 'titan' : 'ice' };
  else if (b.type === 'volcanic' || H.includes('radiation belts') || H.includes('pulsar radiation')) o = { ...at('magshield', b.type === 'volcanic' ? 0.6 : H.includes('pulsar radiation') ? 1 : 0.25 + hash2(b.star.id, b.i, 5) * 0.4), sort: b.type === 'volcanic' ? 'volcanic' : 'radiation' };
  else if (b.carbon || (b.air === 'carbon dioxide' && b.p > 0.5)) o = { ...at('oxygen', b.carbon ? 0.6 : 0.2 + b.p / 8), sort: b.carbon ? 'carbon' : 'co2' };
  else if (H.includes('toxic air') || b.p > 6) o = { ...at('scrubbers', b.p / 20), sort: 'poison' };
  else if (g > 1.5) o = { ...at('exo', (g - 1.5) / 1.5), sort: 'heavy' };
  else if (b.life) o = { lock: null, soft: 'xenobio', k: at('xenobio', hash2(b.star.id, b.i, 9)).k, sort: 'living' };
  else o = { lock: null, k: 0, sort: { barren: 'barren', iron: 'barren', stripped: 'barren', desert: 'desert', colddes: 'colddes', tundra: 'tundra', seas: 'seas' }[b.type] || 'barren' };
  o.flare = H.includes('stellar flares'); o.heavy = g > 1.5; o.breath = !!b.o2;
  return o;
}
const SORT_NAME = { giant: 'Cloud world', venus: 'Greenhouse world', deep: 'Deep warm ocean', ocean: 'Ocean world', twilight: 'World of endless evening', lava: 'Lava world', scorch: 'Scorched world', titan: 'Methane world', ice: 'Ice world', volcanic: 'Volcanic moon', radiation: 'World in a radiation belt', carbon: 'Carbon world', co2: 'World without oxygen', poison: 'World with poisonous air', heavy: 'Heavy world', living: 'Living world', barren: 'Barren world', desert: 'Desert world', colddes: 'Cold desert', tundra: 'Tundra world', seas: 'Lifeless sea world' };
const SORT_GOOD = { ice: 'Ice is water: no colony of yours runs dry any more.', titan: 'Lakes of methane: oil without end, and ice that is water for every colony.', barren: 'Three times the iron, and rockets leave on half the fuel.', scorch: 'By far the most cobalt and uranium.', lava: 'By far the most cobalt and uranium; the lava gives free power to what stands beside it.', heavy: 'The biggest maps and the best soldiers.', carbon: 'Silicon and gold on the surface, and tar seas that are oil.', living: 'Breathable, green, and full of life of its own.', ocean: 'Every town a port, and fish for everyone.', deep: 'Rich mines on the sea floor, and nothing can reach you there.', poison: 'It turns green half again as fast as other worlds.', co2: 'The more plants, the faster it turns green.', volcanic: 'Rare metals, and volcanoes for free power.', radiation: 'Rare metals, and nobody else wants it.', twilight: 'Metals towards the light, water towards the dark.', desert: 'Silicon and oil under warm skies.', colddes: 'Much like Aries.', tundra: 'Water, and land that greens quickly.', seas: 'Seas and good land, waiting for somebody to make the air.', giant: 'All the fuel you will ever need.', venus: 'Fuel and rare gases, above the clouds.' };
// how each kind of world is made: water, mountains, colours of the land, of the heights, of the sea, of the poles; how many mines; how much a field gives
const SORT_MAP = {
  ice: { w: 0.02, m: 0.13, d: [[226, 238, 248], [178, 206, 230]], t: [[196, 214, 232], [246, 250, 254]], s: [[70, 120, 170], [40, 80, 130]], x: { iron: 0.8 }, f: 0 }, titan: { w: 0.18, m: 0.12, d: [[196, 142, 74], [160, 108, 56]], t: [[150, 116, 84], [222, 190, 140]], s: [[110, 62, 26], [66, 36, 18]], x: { oil: 5 }, f: 0 },
  lava: { w: 0.24, m: 0.22, d: [[74, 62, 60], [44, 38, 40]], t: [[92, 80, 78], [150, 134, 128]], s: [[255, 150, 40], [214, 60, 18]], x: { cobalt: 3.5, uranium: 3.5, iron: 1.3 }, f: 0, lava: 1 }, scorch: { w: 0.06, m: 0.2, d: [[158, 96, 66], [112, 66, 50]], t: [[126, 88, 74], [196, 150, 124]], s: [[255, 150, 40], [214, 60, 18]], x: { cobalt: 3, uranium: 3 }, f: 0, lava: 1 },
  carbon: { w: 0.14, m: 0.15, d: [[78, 74, 76], [50, 48, 52]], t: [[92, 90, 98], [176, 186, 200]], s: [[30, 24, 22], [12, 10, 12]], x: { silicon: 3, gold: 2.5, oil: 4 }, f: 0.4 }, co2: { w: 0.12, m: 0.14, d: [[206, 170, 126], [170, 130, 94]], t: [[150, 116, 90], [224, 200, 170]], s: null, x: {}, f: 0.6 },
  poison: { w: 0.2, m: 0.14, d: [[190, 172, 92], [146, 128, 66]], t: [[128, 114, 74], [206, 196, 140]], s: [[132, 140, 60], [84, 96, 44]], x: { silicon: 1.5 }, f: 0.5 }, heavy: { w: 0.22, m: 0.24, d: [[176, 140, 110], [134, 102, 82]], t: [[104, 88, 82], [172, 156, 148]], s: null, x: { iron: 2.2, gold: 1.6 }, f: 0.7 },
  volcanic: { w: 0.1, m: 0.18, d: [[226, 200, 92], [196, 158, 66]], t: [[150, 112, 66], [238, 226, 170]], s: [[255, 140, 40], [200, 60, 20]], x: { cobalt: 2.5, uranium: 2.5, gold: 1.5 }, f: 0.3, lava: 1 }, radiation: { w: 0, m: 0.14, d: [[150, 146, 150], [108, 104, 112]], t: [[128, 124, 134], [206, 204, 214]], s: null, x: { uranium: 2.5, cobalt: 1.8 }, f: 0.3 },
  ocean: { w: 0.03, m: 0.012, d: [[52, 124, 186], [34, 92, 158]], t: [[116, 168, 96], [214, 206, 160]], s: [[24, 70, 130], [14, 46, 98]], x: { oil: 2 }, f: 1.1, deck: 1 }, deep: { w: 0.05, m: 0.12, d: [[24, 60, 84], [14, 38, 60]], t: [[34, 62, 78], [86, 128, 142]], s: [[8, 18, 34], [4, 10, 22]], x: { iron: 1.6, cobalt: 2, gold: 2 }, f: 0.5, deep: 1 },
  giant: { w: 0.03, m: 0.02, d: [[226, 196, 150], [188, 146, 108]], t: [[240, 226, 200], [255, 250, 238]], s: [[150, 92, 60], [104, 58, 44]], x: { oil: 5, iron: 0.4, stone: 0.4 }, f: 0.8, deck: 1 }, venus: { w: 0.03, m: 0.02, d: [[238, 214, 146], [214, 178, 104]], t: [[250, 236, 190], [255, 250, 226]], s: [[196, 140, 60], [150, 96, 40]], x: { silicon: 2, iron: 0.6 }, f: 0.9, deck: 1 },
  twilight: { w: 0.12, m: 0.13, d: [[176, 146, 104], [132, 112, 84]], t: [[120, 106, 96], [208, 196, 184]], s: null, x: { cobalt: 2, uranium: 2 }, f: 0.9, strip: 1 }, living: { w: 0.45, m: 0.12, g: 1, d: [[204, 178, 120], [172, 146, 96]], t: null, s: null, x: {}, f: 1, life: 1 },
  seas: { w: 0.5, m: 0.14, d: [[190, 160, 116], [150, 122, 90]], t: [[134, 116, 100], [214, 204, 190]], s: null, x: {}, f: 0.7 }, barren: { w: 0, m: 0.12, d: [[158, 152, 146], [116, 110, 106]], t: [[136, 130, 126], [220, 216, 210]], s: null, x: { iron: 3 }, f: 0.45 },
  desert: { w: 0.03, m: 0.13, d: [[222, 180, 112], [190, 142, 84]], t: [[150, 112, 76], [220, 190, 146]], s: null, x: { silicon: 2, oil: 2 }, f: 0.6 }, colddes: { w: 0.05, m: 0.16, d: [[196, 118, 78], [156, 88, 58]], t: [[134, 80, 58], [214, 160, 120]], s: null, x: {}, f: 0.6 }, tundra: { w: 0.22, m: 0.14, g: 0.25, d: [[176, 180, 168], [140, 148, 142]], t: [[130, 134, 138], [230, 234, 238]], s: null, x: {}, f: 0.6 },
};
const starBody = d => { GAL.genSys(GAL.stars[d.st]); const b = GAL.stars[d.st].sys.bodies[d.b]; return d.m >= 0 ? b.moons[d.m] : b; };
const starKeyOf = b => (b.parent ? { st: b.star.id, b: b.parent.i, m: b.i } : { st: b.star.id, b: b.i, m: -1 });
const starWorldOf = b => { const k = starKeyOf(b); return WORLDS.find(P => P.star && P.star.st === k.st && P.star.b === k.b && P.star.m === k.m) || null; };
const starName = b => (far().names[[b.star.id, b.parent ? b.parent.i : b.i, b.parent ? b.i : -1].join()] || b.name);
// a world of the galaxy joins the game's list of worlds (the same place in the list in every save)
function starJoin(d) {
  const b = starBody(d), h = harshOf(b), M = SORT_MAP[h.sort]; if (!M) return null;
  const id = WORLDS.length, key = 'star' + id, R = b.R || 1, size = Math.min(1, Math.max(STAR.minTiles / (2 * DISK_R0), 0.5 * Math.pow(R, 0.75) * (h.heavy ? 1.2 : 1)));
  const deps = ['stone', 'iron', 'gold', 'uranium', 'silicon', 'cobalt'].concat(['desert', 'colddes', 'carbon', 'titan', 'living', 'seas', 'ocean', 'deep', 'giant'].includes(h.sort) ? ['oil'] : []);
  const P = { id, key, name: starName(b), short: starName(b), star: { st: d.st, b: d.b, m: d.m }, trip: Math.round(starTime(b.star.dist)), shrink: Math.round(size * 1000) / 1000, cap: h.sort === 'living' ? 1 : 0.28, farm: M.f, dome: 50, deps, air: h.breath || undefined, h, map: M,
    gen: { waterFraction: Math.max(M.w, 0.0001), desertShare: M.g ? 1 - 0.75 * M.g : 1, mountainShare: M.m, continentScale: 130 + 70 * hash2(d.st, d.b, 4), poles: { start: h.sort === 'ice' || h.sort === 'lava' || h.sort === 'deep' || h.sort === 'ocean' ? 0.97 : 0.86, wobble: 0.04, strait: 0 } }, craters: b.p < 0.05 ? 160 : b.p < 0.4 ? 40 : 0,
    blurb: `${SORT_NAME[h.sort]}. ${SORT_GOOD[h.sort]}` };
  WORLDS.push(P);
  PAL[key] = { desert: M.d, mtn: M.t || [[134, 124, 112], [226, 222, 216]], rim: M.lava ? [[60, 40, 38], [30, 20, 22]] : [[120, 130, 146], [70, 80, 100]], polar: M.lava ? M.d : [[232, 238, 244], [192, 206, 220]], sea: M.s, fn: h.locked ? starStripColor : null };
  CLIMW[key] = { tilt: 0, year: 0, air: h.sort === 'living' || h.sort === 'seas' ? 'earth' : b.p > 0.02 ? 'thin' : 'none' };
  return P;
}
// ---------- worlds that never turn: noon on the left, midnight on the right, a strip of evening between ----------
const starStrip = x => { const u = (x + 0.5 - DISK.cx) / DISK.R; return Math.abs(u) <= STAR.strip ? 0 : u < 0 ? -(-u - STAR.strip) / (1 - STAR.strip) : (u - STAR.strip) / (1 - STAR.strip); };   // -1 the full heat ... 0 the strip ... 1 the deepest cold
function starStripColor(i, b) {
  const u = starStrip(i % W), D = detail[i], n = (D - 0.5) * 0.22 + (elev[i] - (seaLevel + mtnLevel) / 2) * 0.35; if (b === MOUNTAIN || b === ICE) return null; const v = clamp(u + (u ? n : 0), -1, 1);
  if (b === OCEAN) return v < -0.3 ? mix([255, 150, 40], [206, 56, 18], D) : v > 0.18 ? mix([206, 226, 242], [160, 192, 222], D) : null;
  if (b === GRASS) return null;
  if (v < 0) return v > -0.4 ? mix([176, 146, 104], [226, 176, 104], -v / 0.4) : v > -0.75 ? mix([200, 132, 84], [120, 76, 62], (-v - 0.4) / 0.35) : mix([92, 62, 56], [58, 42, 44], D);
  return v < 0.3 ? mix([150, 146, 128], [214, 224, 232], v / 0.3) : mix([222, 234, 244], [170, 200, 228], clamp((v - 0.3) / 0.7 + n, 0, 1));
}
// which technology this land needs, or null: a whole world's lock, or a place on a world that never turns, or the one town of a living world
function starLock(i, w = WORLD) {
  const P = WORLDS[w]; if (!P || !P.star) return null;
  const R = game.research.done;
  if (P.h.lock && !R.has(P.h.lock)) return P.h.lock;
  if (P.h.locked && i >= 0) { const u = starStrip(i % W); if (u < 0 && !R.has('heatshell')) return 'heatshell'; if (u > 0 && !R.has('subglacial')) return 'subglacial'; }
  if (P.h.soft && !R.has(P.h.soft) && i >= 0) { const C = game.countries.find(c => c.alive && c.tiles); if (C && C.cap0 && Math.hypot(i % W - C.cap0[0], ((i / W) | 0) - C.cap0[1]) > STAR.town) return P.h.soft; if (C && !C.cap0) C.cap0 = [Math.round(C.lx), Math.round(C.ly)]; }
  return null;
}
// how much dearer building is here (0.35 = +35%): the world's own price, and on a world that never turns the distance from the evening
function starDear(i = -1, w = WORLD) {
  const P = WORLDS[w]; if (!P || !P.star || shellOn('garden') || game.research.done.has('adapted')) return 0;
  if (P.h.locked) { if (i < 0) return 0; const u = starStrip(i % W); return u < 0 ? -u * STAR.light : u * STAR.dark; }
  return P.h.soft && !game.research.done.has(P.h.soft) ? 0 : P.h.k;
}
const starCost = (cost, i) => { const k = 1 + starDear(i); if (k === 1) return cost; const o = {}; for (const r in cost) o[r] = Math.ceil(cost[r] * k); return o; };
function starWhy(i, type) {                          // why something can't stand on this land
  const P = WORLDS[WORLD]; if (!P || !P.star) return null;
  const L = starLock(i); if (L) return `This land needs ${HARSH[L].name}`;
  const def = CFG.buildings[type];
  if (P.map.f === 0 && def && def.farm) return 'Nothing grows in the open here: use grow-light farms, or bring wheat in';
  if (P.h.locked && def && def.farm && Math.abs(starStrip(i % W)) > 0.35) return 'Too far from the evening: fields only grow in and near the strip';
  if (P.map.lava && (type === 'port' || type === 'fishhut')) return 'No ship sails on lava';
  return null;
}
// ---------- starships ----------
const starShips = () => !!(game.warp && game.warp.stage === 'ready');
const starTime = ly => Math.max(20, ly / 1000 * STAR.minPer1000);
const starJump = () => (game.research.done.has('pulsar') ? STAR.jumpP : STAR.jump);
// the way there, star by star, from home or any world of yours; { ly, path } or null
function starRoute(st) {
  const S = GAL.stars, J = starJump(), from = [0, ...WORLDS.filter(P => P.star && starSettled(P.id)).map(P => P.star.st)], best = new Map(from.map(i => [i, [0, -1]])), done = new Set(), q = [...from];
  while (q.length) {
    let k = 0; for (let j = 1; j < q.length; j++) if (best.get(q[j])[0] < best.get(q[k])[0]) k = j;
    const a = q.splice(k, 1)[0]; if (done.has(a)) continue; done.add(a);
    if (a === st.id) { const P = []; for (let c = a; c >= 0; c = best.get(c)[1]) P.push(c); return { ly: best.get(a)[0], path: P.reverse() }; }
    for (const s of S) { if (done.has(s.id)) continue; const d = Math.hypot(s.x - S[a].x, s.y - S[a].y); if (d > J) continue; const t = best.get(a)[0] + d; if (!best.has(s.id) || t < best.get(s.id)[0] - 1e-6) { best.set(s.id, [t, a]); q.push(s.id); } }
  }
  return null;
}
const starSettled = w => { const d = WORLDS[w] && (w === WORLD ? game : asleep[w] ? null : worldData[w] && worldData[w].g); return asleep[w] ? asleep[w].C.length > 0 : !!d && d.countries.some(c => c.alive && c.tiles > 0); };
// why you can't settle this world of the galaxy now, or null
function starNo(b) {
  const h = harshOf(b), R = game.research.done, own = far().claims[b.star.id];
  if (h.lock === 'floatship' && !gift('floatships')) return 'Nobody on Earth knows how to live in the clouds. Perhaps somebody out there does.';
  if (h.lock && h.lock !== 'floatship' && !R.has(h.lock)) return `Needs ${HARSH[h.lock].name}: ${HARSH[h.lock].what}.`;
  if (own != null && game.nations[own] && game.nations[own].alive) return `${game.nations[own].full} holds this star.`;
  if (!R.has('domes')) return 'Needs Bubble Habitats.';
  if (!starShips()) return 'Needs a starship: build the Alcubierre drive (The Casimir Effect).';
  if (game.warp.busy != null) return 'The Alcubierre drive is busy with another ship.';
  if (!starRoute(b.star)) return `Too far: one jump reaches ${fmtNum(starJump())} light years${R.has('pulsar') ? '' : ' (10,000 with Pulsar Navigation)'}, and there is no star in between.`;
  return null;
}
function starPads() { const L = []; forWorlds(() => { for (const b of byType('pad')) if (b.type === 'pad' && owner[b.i] && !underway(b)) L.push({ w: WORLD, b, why: colonyReady(b) }); }); return L; }
function starSettle(st, bi, m) {                     // an order (MP_ORDERS)
  const b = starBody({ st, b: bi, m }), no = starNo(b); if (no) { toast(no); return false; }
  const L = starPads(), P = L.find(p => !p.why); if (!P) { toast(L.length ? L[0].why : 'A colony ship leaves from a launch pad: build one.'); return false; }
  const route = starRoute(b.star), T = starTime(route.ly);
  const world = starWorldOf(b) || starJoin({ st, b: bi, m }); if (!world) return false;
  if (!far().W.some(q => q.st === st && q.b === bi && q.m === m)) far().W.push({ st, b: bi, m });
  onWorld(P.w, () => {
    const pad = P.b, C = countryAt(pad.i), need = addCost(COLONY.kit, COLONY.cost); for (const r in need) C.res[r] -= need[r];
    C.people -= COLONY.people; pad.rocket = null; const [fx, fy] = tileCenter(pad.i);
    game.colonyShips.push({ w: world.id, tx: -1, ty: -1, n: COLONY.people, kit: { ...COLONY.kit }, t: 0, T, fx, fy, from: P.w, star: route.path, warp: false });
    floatText(fx, fy - 1.5, `Starship to ${world.short}!`, '#f2c14e');
  });
  evLog('🌌', `A starship set out for ${world.name}, ${fmtNum(b.star.dist)} light years away`);
  toast(`The starship is on its way: ${route.path.length - 1} jump${route.path.length > 2 ? 's' : ''}, ${T >= 90 ? Math.round(T / 60) + ' minutes' : Math.round(T) + ' seconds'}.`); return true;
}
// a good place to land when nobody has marked one: open land near ore, on a world that never turns in the strip
function starSite(w) {
  return onWorld(w, () => {
    const mk = far().mark && far().mark[w]; if (mk != null && isLand(mk) && !starLock(mk)) return mk;
    let best = -1, bs = -1e9; const r = mulberry32((SEED * 7 + w * 131) >>> 0), cen = deposits.map(d => [d.cx, d.cy, d.type]);
    for (let k = 0; k < 900; k++) {
      const a = r() * 6.283, q = Math.sqrt(r()) * DISK.R * 0.75, x = Math.floor(DISK.cx + Math.cos(a) * q), y = Math.floor(DISK.cy + Math.sin(a) * q), i = inb(x, y) ? idx(x, y) : -1;
      if (i < 0 || !isLand(i) || biome[i] === MOUNTAIN || biome[i] === POLAR || depositOf[i] >= 0 || aiOf[i] || starLock(i)) continue;
      let s = biome[i] === GRASS ? 6 : 0, open = 0; const seen = {}; for (const [cx, cy, t] of cen) { const d = Math.hypot(cx - x, cy - y); if (d < 16) seen[t] = 1; }
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (inb(x + dx, y + dy) && isLand(idx(x + dx, y + dy)) && biome[idx(x + dx, y + dy)] !== MOUNTAIN) open++;
      s += Object.keys(seen).length * 4 + (seen.iron ? 5 : 0) + (seen.stone ? 5 : 0) + open / 12; if (open < 60) s -= 20;
      if (s > bs) { bs = s; best = i; }
    }
    return best;
  });
}
// ---------- the map of a new world: what the common machinery (js/20 genWorld) leaves to do ----------
function starShape(P) {
  if (!P.star) return;
  const M = P.map, h = P.h, r = mulberry32((SEED * 53 + P.id * 977) >>> 0);
  if (M.life) for (let i = 0; i < N; i++) if (biome[i] === GRASS && depositOf[i] < 0 && detail[i] > 0.63 && r() < 0.012) addDeposit('forest', growBlob(i % W, (i / W) | 0, 10 + ((r() * 24) | 0), j => biome[j] === GRASS && depositOf[j] < 0));
  if (h.sort === 'ice' || M.lava || M.deep) for (let i = 0; i < N; i++) if (biome[i] === POLAR) biome[i] = DESERT;
  if (h.locked) for (let i = 0; i < N; i++) { const u = starStrip(i % W) + (elev[i] - (seaLevel + mtnLevel) / 2) * 0.5 + (detail[i] - 0.5) * 0.12; if (biome[i] === DESERT && Math.abs(u) < 0.13 && detail[i] > 0.34) biome[i] = GRASS; else if (biome[i] === GRASS && Math.abs(u) > 0.2) biome[i] = DESERT; else if (biome[i] === POLAR) biome[i] = DESERT; }
  for (const t in M.x) {                              // more of what this kind of world is rich in
    if (M.x[t] <= 1 || !P.deps.includes(t)) continue; const have = deposits.filter(d => d.type === t).length, want = Math.round(have * (M.x[t] - 1)) + 4;
    for (let k = 0, made = 0; k < want * 60 && made < want; k++) { const i = (r() * N) | 0; if ((biome[i] !== DESERT && biome[i] !== MOUNTAIN) || depositOf[i] >= 0 || Math.hypot(i % W - DISK.cx, ((i / W) | 0) - DISK.cy) > DISK_R0) continue; if (h.locked && (t === 'cobalt' || t === 'uranium') && starStrip(i % W) > -0.1) continue; const n = deposits.length; addDeposit(t, growBlob(i % W, (i / W) | 0, 8 + ((r() * 9) | 0), j => (biome[j] === DESERT || biome[j] === MOUNTAIN) && depositOf[j] < 0)); if (deposits.length > n) made++; }
  }
}

// ---------- planets that sleep ----------
// A planet of another star that nobody looks at, with nothing urgent going on, is put away: its save is kept (about 80 KB) and its map is
// made again from the map's number when somebody looks, or when anything needs it. Meanwhile its towns go on by their last measured rates.
const asleep = [];                                   // [w] = { sv: its save, C: [{ id, people, cap, res, rates, store, name }], t, k }
const starIdle = {};
function sleepWorld(w) {
  const sv = onWorld(w, worldSave), d = worldData[w]; if (!sv || !d) return false;
  asleep[w] = { sv, t: game.time, C: sleepC(d) };
  worldData[w] = undefined; delete worldData[w]; PICS.recent = PICS.recent.filter(q => q !== w); return true;
}
function wakeWorld(w) {
  const Z = asleep[w]; if (!Z) return false;
  sleepForecast(Z, game.time - Z.t); asleep[w] = undefined; const was = WORLD;
  for (const c of Z.C) { const sc = Z.sv.countries && Z.sv.countries[c.id]; if (sc) { sc.people = c.people; sc.res = { ...sc.res, ...c.res }; } }
  genWorld(w); onWorld(w, () => loadGame(Z.sv)); jumpAcc[w] = 0; starIdle[w] = 0;
  if (WORLD !== was) useWorld(was); return true;
}
// what its towns did meanwhile: goods by their last rates, never past the store or below nothing; people towards what the homes hold
function sleepForecast(Z, dt) {
  if (dt <= 0) return; Z.t += dt;
  for (const c of Z.C) {
    let hungry = false;
    for (const r in c.rates) { const v = c.rates[r] || 0; if (!v || c.res[r] == null) continue; const top = c.store[r] ?? Infinity, was = c.res[r]; c.res[r] = clamp(was + v * dt, 0, Math.max(was, top)); if (r === 'wheat' && c.res[r] <= 0 && v < 0) hungry = true; }
    c.people = hungry ? Math.max(20, c.people * Math.exp(-dt / 900)) : c.cap > c.people ? c.cap - (c.cap - c.people) * Math.exp(-dt / 400) : c.people;
    if (hungry && !c.told) { c.told = 1; const w = asleep.indexOf(Z); notify('🌾 A colony is hungry', `${c.n} on ${WORLDS[w] ? WORLDS[w].name : 'a far world'} has run out of wheat.`, [{ label: 'Go there', act: () => viewWorld(w) }]); } else if (!hungry) c.told = 0;
  }
}
const sleepSum = f => asleep.reduce((a, Z) => a + (Z ? Z.C.reduce((x, c) => x + f(c), 0) : 0), 0);
let starT = 0;
function starStep(dt) {                              // with the home world, each step
  starT += dt; if (starT < 1) return; const T = starT; starT = 0;
  let awake = 0;
  for (const P of WORLDS) { if (!P.star) continue; const w = P.id;
    if (asleep[w]) { if (game.time - asleep[w].t >= STAR.forecast) sleepForecast(asleep[w], game.time - asleep[w].t); continue; }
    if (!worldData[w] && w !== viewW) continue;
    const d = worldData[w], busy = w === viewW || (MP.role && MP.peerWorld === w) || !d || !d.g || d.g.attacks.length || d.g.raids.length || d.g.armies.length || (d.g.buildings.some(b => b.site || b.type === 'university' || b.type === 'computer')) || game.shuttles.some(sh => sh.w === w && sh.state !== 'fly') || (KR.m[w] && KR.count && KR.count[w] > 0);
    starIdle[w] = busy ? 0 : (starIdle[w] || 0) + T; awake++;
  }
  if (awake > STAR.awake && !MP.role) { const w = WORLDS.filter(P => P.star && worldData[P.id] && (starIdle[P.id] || 0) > STAR.sleepAfter).sort((a, b) => starIdle[b.id] - starIdle[a.id])[0]; if (w) sleepWorld(w.id); }
  starFlares(T); starNations(T); lookStep();
}
// ---------- the flares of small red stars ----------
function starFlares(dt) {
  const F = far(); F.fl = F.fl || {};
  for (const P of WORLDS) {
    if (!P.star || !P.h.flare || !worldData[P.id] || !starSettled(P.id)) continue;
    const f = F.fl[P.id] || (F.fl[P.id] = { next: game.time + STAR.flareEvery[0] + Math.random() * (STAR.flareEvery[1] - STAR.flareEvery[0]), end: 0 });
    if (game.time >= f.next) { const safe = game.research.done.has('flareshelter'); f.end = game.time + (safe ? STAR.flareSafe : STAR.flare); f.next = f.end + STAR.flareEvery[0] + Math.random() * (STAR.flareEvery[1] - STAR.flareEvery[0]);
      if (P.id === viewW) toast(safe ? `The red sun flares: everybody goes inside for ${STAR.flareSafe} seconds, and the batteries fill.` : `The red sun flares: all work on ${P.short} stops for a minute. Flare Shelters would cut that to 20 seconds.`);
      if (safe) onWorld(P.id, () => { for (const c of game.countries) if (c.alive) c.charge = (c.res.batteries || 0) * BATTERY.store; }); }
  }
}
const starFlareOn = (w = WORLD) => { const f = game.far && game.far.fl && game.far.fl[w]; return !!f && game.time < f.end; };
// how well people work on this world right now (a flare stops all work; a world whose shield or air has failed slows down)
function starWork(c) {
  const P = WORLDS[WORLD]; if (!P || !P.star) return 1;
  if (starFlareOn()) return 0;
  const lim = { magshield: 5, scrubbers: 300, oxygen: 600 }[P.h.lock]; if (!lim) return 1;
  const low = c.pw && c.pw.need > 0.5 && (c.sat ?? 1) < 0.3; c.dark = low ? (c.dark || 0) + 1 : 0;
  if (low && c.dark === 60 && lim > 60) notify('⚡ The air is running out', `${c.short} on ${P.name} has no power for its ${P.h.lock === 'oxygen' ? 'oxygen plants' : 'scrubbers'}. It has air for a few minutes; then work stops until the power is back.`, [{ label: 'Go there', act: () => viewWorld(P.id) }]);
  return low && c.dark / 10 > lim ? 0.1 : 1;
}
// free power from the lava beside a building: 10 MW each, no more than 60 for one territory
function starHeat(c) { const P = WORLDS[WORLD]; if (!P || !P.star || !P.map.lava) return 0; const k = bldVer + ':' + WORLD; if (c.lavaK !== k) { c.lavaK = k; c.lavaMW = Math.min(60, 10 * game.buildings.filter(b => owner[b.i] && countryOf[b.i] === c.id && !underway(b) && isCoastal(b.i)).length); } return c.lavaMW; }
// ice worlds send their water to every dry colony
const starWater = () => WORLDS.some(P => P.star && (P.h.sort === 'ice' || P.h.sort === 'titan') && starSettled(P.id));
const starWet = w => { const P = WORLDS[w]; return !!P && !!P.star && (['ice', 'titan', 'living', 'seas', 'ocean', 'deep', 'tundra', 'twilight'].includes(P.h.sort)); };
// rockets leave a barren rock on half the fuel, a heavy world on twice
const starFuel = w => { const P = WORLDS[w]; return !P || !P.star ? 1 : P.h.heavy ? 2 : P.h.sort === 'barren' ? 0.5 : 1; };
// soldiers trained on a heavy world are 15% stronger for the rest of their lives: their share among all your troops counts
const starVets = () => { const v = game.far && game.far.vet; return v ? 1 + STAR.vet * clamp(v / Math.max(1, totalUnits()), 0, 1) : 1; };

// ---------- the nations among the stars ----------
function starNations(dt) {
  const F = far(); F.nt = (F.nt || 0) + dt; if (F.nt < 60) return; F.nt = 0;
  if (typeof MP !== 'undefined' && MP.role && mpRival()) return;
  for (const n of game.nations) {
    if (!n.alive || n.dumb || n.human || !n.tiles || !n.R.has('casimir') || !n.R.has('domes')) continue;
    if (game.time - (n.starAt ?? -1e9) < STAR.nation / MODE().expand) continue;
    const S = GAL.stars.filter(s => !s.sol && s.dist < STAR.nationReach && F.claims[s.id] == null && !WORLDS.some(P => P.star && P.star.st === s.id) && (GAL.genSys(s), s.sys.bodies.some(b => b.kind === 'rocky' && harshOf(b).sort !== 'venus'))).sort((a, b) => a.dist - b.dist);
    if (!S.length) continue; const s = S[(Math.random() * Math.min(4, S.length)) | 0]; n.starAt = game.time; F.claims[s.id] = n.id; n.stars = (n.stars || 0) + 1; n.people += 60;
    if (isKnown(n)) news(`🌌 ${n.short} settles another star`, `${n.full} has founded a colony at ${s.name}, ${fmtNum(s.dist)} light years away.`, false); evLog('🌌', `${n.full} settled the star ${s.name}`);
  }
}

// ---------- the galaxy map's cards ----------
const LY1 = () => 63241 * SUN.dist;
// under a world's name on its card: what it is for a settler, what it needs, what it costs, and the button
function starCardHtml(b) {
  const h = harshOf(b), P = starWorldOf(b), mine = P && starSettled(P.id), no = mine ? null : starNo(b), under = P && game.colonyShips.find(s => s.w === P.id), pct = Math.round(h.k * 100);
  let t = `<div class="gset"><b>${SORT_NAME[h.sort]}</b><br>${SORT_GOOD[h.sort]}`;
  t += h.locked ? '<br>It never turns: a strip between day and night can be settled; the heat beyond needs Heat-Proof Shells, the cold Subglacial Habitats.' : pct ? `<br>Building costs <b>+${pct}%</b> here.` : '';
  if (h.soft && !game.research.done.has(h.soft)) t += `<br>Without ${HARSH[h.soft].name} only one town can live among its germs.`;
  if (h.flare && !game.research.done.has('flareshelter')) t += '<br>Its red sun flares: all work stops for a minute each time. Flare Shelters help.';
  if (mine) t += '<br><button class="gbtn go" data-far="go">Go there</button>';
  else if (under) t += `<br><span class="gok">Your starship arrives in ${Math.max(1, Math.ceil((under.T - under.t) / 60))} min.</span>`;
  else if (no) t += `<br><span class="gno">${no}</span>`;
  else { const r = starRoute(b.star); t += `<br><button class="gbtn go" data-far="settle">Settle it · ${COLONY.people} people, ${Math.max(1, Math.round(starTime(r.ly) / 60))} min</button>`; }
  return t + lookCardHtml(b) + '</div>';
}
function starCardBind(el, b) {
  const k = starKeyOf(b);
  for (const q of el.querySelectorAll('[data-far]')) q.onclick = () => { const a = q.dataset.far; if (a === 'go') { const P = starWorldOf(b); GAL.close(); GAL.stop(); viewWorld(P.id); cam.zoom = Math.max(cam.zoom, 6); } else if (a === 'settle') { if (starSettle(k.st, k.b, k.m) !== false) GAL.showBody(b); } else if (typeof lookCard === 'function') lookCard(a, b); };
}
// on the galaxy map: your worlds, the nations' stars, starships under way (js/26 calls it with its own helpers)
function starDraw(z, starXY, stars) {
  if (!CUT.on) lookDraw(z, starXY, stars);         // sails, pulsars, signals (js/66)
  if (CUT.on || !game.far && !game.colonyShips.some(s => s.star)) return;
  const at = id => toScreen(...starXY(stars[id])), ring = (id, col, r) => { const [x, y] = at(id); if (x < -20 || y < -20 || x > cw + 20 || y > ch + 20) return; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); };
  for (const P of WORLDS) if (P.star && starSettled(P.id)) ring(P.star.st, '#7fe0a0', 8);
  if (game.far) for (const id in game.far.claims) { const n = game.nations[game.far.claims[id]]; if (n && n.alive && isKnown(n)) ring(id, `rgb(${n.col.join(',')})`, 6); }
  for (const s of game.colonyShips) { if (!s.star || s.done) continue;
    const pts = s.star.map(at), seg = []; let L = 0; for (let k = 1; k < pts.length; k++) { const a = stars[s.star[k - 1]], b = stars[s.star[k]], d = Math.hypot(a.x - b.x, a.y - b.y); seg.push(d); L += d; }
    ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(242,193,78,0.8)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    let q = s.t / s.T * L, k = 0; while (k < seg.length - 1 && q > seg[k]) q -= seg[k++]; const u = clamp(q / seg[k], 0, 1), x = lerp(pts[k][0], pts[k + 1][0], u), y = lerp(pts[k][1], pts[k + 1][1], u); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#f2c14e'; ctx.stroke();
  }
}
// ---------- on the ground: what tells you which world you are on ----------
const STAR_DOME = { subglacial: 'rgba(150,210,255,0.22)', heatshell: 'rgba(255,236,214,0.30)', magshield: 'rgba(110,170,255,0.26)', pressurehab: 'rgba(130,220,230,0.24)' };
function drawStarWorld(z) {
  const P = WORLDS[WORLD]; if (!P || !P.star) return;
  const t = game.time;
  if (z >= 2) for (const b of byType('settlement')) {
    if (b.type !== 'settlement' || (!owner[b.i] && !aiOf[b.i]) || underway(b)) continue;
    const [sx, sy] = toScreen(b.i % W + 0.5, ((b.i / W) | 0) + 0.5), r = z * (3.2 + settlementLevel(b) * 0.7); if (sx < -r * 3 || sy < -r * 3 || sx > cw + r * 3 || sy > ch + r * 3) continue;
    const L = P.h.lock;
    if (L === 'subglacial') { const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 1.3); g.addColorStop(0, 'rgba(255,170,80,0.30)'); g.addColorStop(0.6, 'rgba(255,150,70,0.12)'); g.addColorStop(1, 'rgba(255,150,70,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r * 1.3, 0, 6.283); ctx.fill(); }
    if (STAR_DOME[L]) { const pulse = L === 'magshield' ? 0.75 + 0.25 * Math.sin(t * 2 + b.i) : 1, g = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.35, r * 0.1, sx, sy, r); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(0.82, STAR_DOME[L].replace(/[\d.]+\)$/, m => (parseFloat(m) * 0.45 * pulse).toFixed(3) + ')')); g.addColorStop(1, STAR_DOME[L]); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = `rgba(230,245,255,${0.45 * pulse})`; ctx.lineWidth = Math.max(1, z * 0.07); ctx.beginPath(); ctx.arc(sx, sy, r, 3.4, 5.2); ctx.stroke(); }
    if ((L === 'scrubbers' || L === 'oxygen') && z >= 4) { const x = sx + z * 2.1, y = sy - z * 0.4, s = z * 0.9; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x + s * 0.2, y + s * 0.1, s * 0.6, s * 0.2, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = L === 'oxygen' ? '#eef2f5' : '#c2c9cf'; ctx.strokeStyle = '#39434d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - s * 0.42, y); ctx.lineTo(x - s * 0.26, y - s * 2); ctx.lineTo(x + s * 0.26, y - s * 2); ctx.lineTo(x + s * 0.42, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = L === 'oxygen' ? '#4aa6e0' : '#6a7a52'; ctx.fillRect(x - s * 0.3, y - s * 1.2, s * 0.6, s * 0.22);
      for (let k = 0; k < 3; k++) { const f = (t * 0.25 + k / 3) % 1; ctx.fillStyle = `rgba(235,250,255,${0.45 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + f * s * 0.7, y - s * 2.1 - f * s * 1.6, s * (0.2 + f * 0.4), 0, 6.283); ctx.fill(); } }
  }
  if (P.map.lava && z >= 1.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,90,20,${0.04 + 0.02 * Math.sin(t * 0.8)})`; ctx.fillRect(0, 0, cw, ch); ctx.restore(); }
  if (P.h.sort === 'poison') { ctx.fillStyle = 'rgba(170,150,50,0.10)'; ctx.fillRect(0, 0, cw, ch); } else if (P.map.deep) { ctx.fillStyle = 'rgba(4,30,54,0.22)'; ctx.fillRect(0, 0, cw, ch); } else if (P.h.sort === 'titan') { ctx.fillStyle = 'rgba(214,140,50,0.10)'; ctx.fillRect(0, 0, cw, ch); }
  if (P.h.locked && z < 14) { const [a] = toScreen(DISK.cx - DISK.R * STAR.strip, 0), [b] = toScreen(DISK.cx + DISK.R * STAR.strip, 0), [, y0] = toScreen(0, DISK.cy - DISK.R), [, y1] = toScreen(0, DISK.cy + DISK.R); ctx.setLineDash([8, 8]); ctx.lineWidth = 1.5; for (const [x, c] of [[a, 'rgba(255,190,110,0.7)'], [b, 'rgba(150,200,255,0.7)']]) if (x > 0 && x < cw) { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x, Math.max(0, y0)); ctx.lineTo(x, Math.min(ch, y1)); ctx.stroke(); } ctx.setLineDash([]);
    const [m] = toScreen(DISK.cx, 0), night = ctx.createLinearGradient(m, 0, toScreen(DISK.cx + DISK.R, 0)[0], 0); night.addColorStop(0, 'rgba(6,10,30,0)'); night.addColorStop(0.35, 'rgba(6,10,30,0.28)'); night.addColorStop(1, 'rgba(4,8,26,0.6)'); ctx.fillStyle = night; ctx.fillRect(Math.max(0, m), 0, cw, ch); }
  if (starFlareOn()) { const f = game.far.fl[WORLD], k = clamp((f.end - t) / 4, 0, 1); ctx.fillStyle = `rgba(255,120,90,${0.16 + 0.1 * k * Math.sin(t * 5)})`; ctx.fillRect(0, 0, cw, ch); }
}
// ---------- saving ----------
const farSave = () => (game.far ? { ...game.far } : undefined);
function farLoad(d) {                                // before the other worlds are loaded: put the star worlds back in the list
  WORLDS.length = 3; asleep.length = 0; game.far = d ? { W: [], names: {}, claims: {}, vet: 0, ...d } : null;
  if (game.far) for (const q of game.far.W) starJoin(q);
}
// one world's piece of the save, awake or asleep; and back: worlds of other stars are loaded asleep, and wake when somebody looks
const sleepC = d => d.g.countries.filter(c => c.alive && c.tiles).map(c => ({ id: c.id, n: c.short, people: Math.round(c.people), cap: c.cap || c.people, res: { ...c.res }, rates: { ...c.rates }, store: { ...(c.store || {}) } }));
function starSaveOf(w) {
  if (asleep[w]) { const Z = asleep[w]; sleepForecast(Z, game.time - Z.t); for (const c of Z.C) { const sc = Z.sv.countries && Z.sv.countries[c.id]; if (sc) { sc.people = c.people; sc.res = { ...sc.res, ...c.res }; } } return { ...Z.sv, zz: Z.C }; }
  if (!worldData[w] && w !== WORLD) return null;
  const sv = onWorld(w, () => { const s = worldSave(); stashWorld(); return s; }); return sv ? { ...sv, zz: sleepC(worldData[w]) } : null;
}
function starLoadOf(w, sw) { const { zz, ...sv } = sw; worldData[w] = undefined; delete worldData[w]; asleep[w] = { sv, t: game.time, C: zz || [] }; }
// how long a freighter takes between two worlds of which one is another star's
function starLeg(a, b) { const S = w => (WORLDS[w].star ? GAL.stars[WORLDS[w].star.st] : GAL.stars[0]), p = S(a), q = S(b); return p === q ? 40 : starTime(Math.hypot(p.x - q.x, p.y - q.y)) / pulsarK(); }
const WORLD_PIC = { barren: 'barren', desert: 'desert', colddes: 'desert', tundra: 'tundra', ice: 'ice', titan: 'ice', lava: 'lava', scorch: 'lava', volcanic: 'lava', poison: 'air', co2: 'oxy', carbon: 'oxy', heavy: 'heavy', radiation: 'mag', ocean: 'sea', seas: 'sea', deep: 'deep', living: 'life', giant: 'giant', venus: 'giant', twilight: 'twilight' };
function starLanded(w, name) {
  const P = WORLDS[w], h = P.h, first = !far().first; far().first = 1;
  evLog('🌌', `The first people stepped out on ${P.name}`, null, null, w);
  const pic = WORLD_PIC[h.sort]; notify(`🌌 ${first ? 'Under another star' : 'A new world'}: ${P.name}`, `${pic ? `<div class="vs-pic small" style="background-image:url(visits/worlds/${pic}.jpg)"></div>` : ''}<b>${SORT_NAME[h.sort]}.</b> ${SORT_GOOD[h.sort]} ${name && !name.joined ? `The colony of ${name} is down. ` : 'Your settlers are down. '}${h.k ? `Building costs ${Math.round(h.k * 100)}% more here.` : ''}`, [{ label: 'Go there', cls: 'go', act: () => viewWorld(w) }], null, () => viewWorld(w));
}
