'use strict';
// Game Trial · js/20-worlds.js · Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats.
// Part 20 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in" ----------
// =====================================================================================================
// Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
// worldData[w] while another world is swapped in. Research, diplomacy, nations and space are shared.
const WORLDS = [
  { id: 0, key: 'home', name: 'Home', short: 'Home' },
  { id: 1, key: 'moon', name: 'the Moon', short: 'Moon', body: 'moon', trip: 30, shrink: 0.83, cap: 0.22, farm: 0.45, dome: 45, deps: ['stone', 'iron', 'gold', 'uranium', 'silicon', 'cobalt'],
    gen: { waterFraction: 0, desertShare: 1, mountainShare: 0.08, continentScale: 150, poles: { start: 0.86, wobble: 0.04, strait: 0.0 } }, craters: 260,
    blurb: 'Grey dust and craters, ice at the poles. Nothing grows outside the bubble habitats.' },
  { id: 2, key: 'aries', name: 'Aries', short: 'Aries', body: 'aries', trip: 80, cap: 0.3, farm: 0.6, dome: 55, deps: ['stone', 'iron', 'gold', 'uranium', 'oil', 'silicon', 'cobalt'],
    gen: { waterFraction: 0.1, desertShare: 1, mountainShare: 0.16, continentScale: 190, poles: { start: 0.8, wobble: 0.06, strait: 0.02 } }, craters: 70,
    blurb: 'The red planet: rust deserts, old canyons and frozen poles. Terraform it green.' },
];
let WORLD = 0;
const worldData = [];
const GAME_KEYS = ['countries', 'active', 'landTiles', 'ownedCount', 'buildings', 'links', 'hubs', 'pushes', 'expeditions', 'floats', 'cars', 'connects', 'walls',
  'puffs', 'hubJobs', 'idleFleet', 'bridges', 'armies', 'attacks', 'missiles', 'blasts', 'scorch', 'tracers', 'raids', 'lost', 'lostForts', 'fog', 'netDirty', 'bldDirty', 'landDirty', 'population', 'driving'];
const worldGenerated = w => w === 0 || !!worldData[w];
function stashWorld() {
  const d = worldData[WORLD] || (worldData[WORLD] = {});
  Object.assign(d, { elev, moist, detail, oceanDist, iceT, biome, landmass, owner, depositOf, building, aiOf, comp, countryOf, NET, DEFM, WBLK, WSIDE, wallVer, wallSig, slowVer, slowSig, hbVer, hbSig, bridgeAt, bridgeEnd,
    deposits, seaLevel, mtnLevel, maxElev, spawn, capitalTile, frontier, roads, roadsDirty, roadsAt, graphNet, lastSettlements, graphCache, graphStamp, planCache,
    netTimer, landTimer, aiTimer, aiFireTimer, supplyTimer, transferTimer, defendTimer, terraTimer, invTimer, repTimer, aiTimer2, terrainCanvas, terrainCtx, fillLayer, borderLayer, picsOff, terrVer });
  d.g = {};
  for (const k of GAME_KEYS) d.g[k] = game[k];
}
function useWorld(w) {
  if (w === WORLD) return;
  stashWorld();
  if (asleep[w]) { wakeWorld(w); if (WORLD === w) return; stashWorld(); }   // 2.0: a planet that slept (js/65)
  const d = worldData[w];
  ({ elev, moist, detail, oceanDist, iceT, biome, landmass, owner, depositOf, building, aiOf, comp, countryOf, NET, DEFM, WBLK, WSIDE, wallVer, wallSig, slowVer, slowSig, hbVer, hbSig, bridgeAt, bridgeEnd,
    deposits, seaLevel, mtnLevel, maxElev, spawn, capitalTile, frontier, roads, roadsDirty, roadsAt, graphNet, lastSettlements, graphCache, graphStamp, planCache,
    netTimer, landTimer, aiTimer, aiFireTimer, supplyTimer, transferTimer, defendTimer, terraTimer, invTimer, repTimer, aiTimer2, terrainCanvas, terrainCtx, fillLayer, borderLayer, picsOff, terrVer } = d);
  for (const k of GAME_KEYS) game[k] = d.g[k];
  WORLD = w;                                       // (the building indexes and the link graph are kept per world: nothing to throw away)
  DISK.R = DISK_R0 * shrinkOf(w);                  // each world's own size (the Moon is smaller)
  KRW = KR.m[w] || null;                           // the swarm's land there, if any
}
// how big a world's map is against your home world's (owner, 2026-12-01: the Moon shrinks halfway to its planned size
// now, 0.83 of home's width; the rest waits until the galaxy's worlds can be reached)
const shrinkOf = w => (WORLDS[w] && WORLDS[w].shrink) || 1;
// ---------- (1.57) the pictures of planets nobody is looking at are put away ----------
// Each planet's map is three full-size pictures (the land, the territory tint, the borders): about 20 MB, and a
// phone's browser allows only so much of that. They are kept for the planet on screen and the last few seen (PICS.keep,
// AI's number); the others are put away and painted again when the planet is next seen. A planet you are heading to
// (followed in the sky) is painted ahead, a slice per frame, so the arrival is quick (owner: "minimize that wait").
const PICS = { keep: 3, recent: [], job: null };
const picsWanted = w => w === viewW || PICS.recent.includes(w) || (!PICS.recent.length && !w);
// the world in hand: paint its land and its territory layers whole
function paintPictures() {
  const job = PICS.job && PICS.job.w === WORLD && PICS.job.y >= H && PICS.job.v === terrVer ? PICS.job : null;
  if (job) { terrainCanvas.width = W; terrainCanvas.height = H; terrainCtx = terrainCanvas.getContext('2d'); terrainCtx.putImageData(job.img, 0, 0); }
  else paintTerrain();
  PICS.job = null;
  for (const L of [fillLayer, borderLayer]) {
    if (L.c.width !== W) { L.c.width = W; L.c.height = H; }
    if (!L.img) L.img = L.g.createImageData(W, H); else L.img.data.fill(0);
  }
  const lv = landVer;
  for (let t = 0; t < N; t++) if (owner[t] || aiOf[t]) paintTerr(t);
  landVer = lv + 1;                                // (the pictures changed, the land didn't: one step of landVer, not one per tile)
  markDirty(fillLayer, 0, 0); markDirty(fillLayer, W - 1, H - 1); markDirty(borderLayer, 0, 0); markDirty(borderLayer, W - 1, H - 1);
  picsOff = false;
}
// the world in hand: free its pictures (what they show stays in the world's own data)
function putPicturesAway() {
  terrainCanvas.width = terrainCanvas.height = 0; terrainCtx = null;
  for (const L of [fillLayer, borderLayer]) { L.c.width = L.c.height = 0; L.img = null; L.dirty = false; }
  if (typeof FOGC !== 'undefined') FOGC.blur[WORLD] = null;
  picsOff = true;
}
// called as the map is drawn: the planet on screen has its pictures; only the last few seen keep theirs
function picsUse() {
  if (PICS.recent[0] === WORLD && !picsOff) return;
  if (picsOff) paintPictures();
  PICS.recent = [WORLD].concat(PICS.recent.filter(w => w !== WORLD)).slice(0, PICS.keep);
  for (let w = 0; w < WORLDS.length; w++) if (w !== WORLD && worldData[w] && !worldData[w].picsOff && !PICS.recent.includes(w)) onWorld(w, putPicturesAway);
}
// a planet followed in the sky, likely to be visited: its land painted ahead, a band of rows per frame
function picsAhead(w) {
  if (w === WORLD || !worldData[w] || !worldData[w].picsOff) return;
  let J = PICS.job;
  if (!J || J.w !== w) J = PICS.job = { w, y: 0, img: new ImageData(W, H), v: -1 };
  if (J.y >= H) return;
  const t0 = performance.now();
  onWorld(w, () => {
    if (J.y === 0) J.v = terrVer;
    if (J.v !== terrVer) { J.y = 0; J.v = terrVer; }   // the ground there changed meanwhile: start again
    const d = J.img.data;
    while (J.y < H && performance.now() - t0 < 4) {
      for (let x = 0, i = J.y * W; x < W; x++, i++) {
        const o = i * 4;
        if (biome[i] === VOID) { d[o + 3] = 0; continue; }
        const c = tileColor(i); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
      J.y++;
    }
  });
}
// do something on another world, then come back
function onWorld(w, fn) {
  const was = WORLD;
  useWorld(w);
  try { return fn(); } finally { useWorld(was); }
}
// run fn on every world that exists (home first)
function forWorlds(fn) { for (const P of WORLDS) if (!P.id || worldData[P.id]) onWorld(P.id, fn); }
const worldCap = () => WORLD ? WORLDS[WORLD].cap : 1;        // land capacity off home, outside terraformed land (domes)
const worldFarm = () => WORLD ? WORLDS[WORLD].farm : 1;      // greenhouse farms grow less
// make a new world's map: same machinery as home, different settings, its own seed
function genWorld(w) {
  if (worldGenerated(w)) return;
  if (asleep[w]) return void wakeWorld(w);          // 2.0 (js/65)
  const was = WORLD, P = WORLDS[w];
  stashWorld();
  elev = new Float32Array(N); moist = new Float32Array(N); detail = new Float32Array(N); oceanDist = new Uint8Array(N); iceT = new Float32Array(N);
  biome = new Uint8Array(N); landmass = new Int32Array(N).fill(-1); owner = new Uint8Array(N); depositOf = new Int16Array(N).fill(-1);
  building = new Uint8Array(N); aiOf = new Uint8Array(N); comp = new Int32Array(N).fill(-1); countryOf = new Int16Array(N).fill(-1);
  NET = new Uint8Array(N); DEFM = new Uint8Array(N); WBLK = new Uint8Array(N); WSIDE = new Uint8Array(N); wallSig = ''; bridgeAt = new Uint8Array(N); bridgeEnd = new Uint8Array(N);
  deposits = []; frontier = new BattleFront(); roads = []; roadsDirty = true; roadsAt = -9; graphNet = null; lastSettlements = -1; graphCache = null; graphStamp = -1;
  planCache = { key: null, val: null }; netTimer = landTimer = aiTimer = aiFireTimer = supplyTimer = transferTimer = defendTimer = terraTimer = invTimer = repTimer = aiTimer2 = 0;   // every world keeps its own clocks (a shared one gave each job to one world only)
  terrainCanvas = document.createElement('canvas'); terrainCtx = null; fillLayer = makeLayer(); borderLayer = makeLayer(); picsOff = false; terrVer = 0;
  Object.assign(game, { countries: [], active: 0, landTiles: 0, ownedCount: 0, buildings: [], links: [], hubs: { road: [], sea: [], rail: [], air: [] },
    pushes: [], expeditions: [], floats: [], cars: [], connects: [], walls: [], puffs: [], hubJobs: [], idleFleet: [], bridges: [], armies: [], attacks: [], missiles: [], blasts: [],
    scorch: [], tracers: [], raids: [], lost: new Map(), lostForts: new Map(), netDirty: true, bldDirty: true, landDirty: false, population: 0, driving: null });
  WORLD = w; DISK.R = DISK_R0;                     // (made at full size, then shrunk: see shrinkTerrain)
  const rngWas = rng, keep = {};
  rng = mulberry32((SEED * 31 + w * 1013) >>> 0);
  for (const k in P.gen) { keep[k] = CFG[k]; CFG[k] = P.gen[k]; }
  try { generateTerrain(); } finally { for (const k in keep) CFG[k] = keep[k]; }
  stampCraters(P.craters);
  spawn = { x: Math.floor(DISK.cx), y: Math.floor(DISK.cy) };
  scatterDeposits(P.deps);
  starShape(P);                                    // 2.0: a star's world (js/65)
  if (shrinkOf(w) < 1) shrinkTerrain(shrinkOf(w));
  paintTerrain();
  moist = null;                                    // (1.57) only the making of a map reads the moisture: 4 MB less for every planet
  rng = rngWas;
  if (CL.craters.length || CL.landEd.length || CL.deps.length) { stashWorld(); climEdits(w); }   // craters and metal the climate left there
  stashWorld();
  useWorld(was);
}
// craters: a raised rim (mountain) round a dusty floor, darker inside
function stampCraters(n) {
  for (let k = 0; k < n; k++) {
    const a = rng() * Math.PI * 2, r0 = Math.sqrt(rng()) * DISK.R * 0.85, cx = DISK.cx + Math.cos(a) * r0, cy = DISK.cy + Math.sin(a) * r0;
    const R = 3 + Math.pow(rng(), 2.2) * 26;
    for (let dy = -Math.ceil(R + 2); dy <= R + 2; dy++) for (let dx = -Math.ceil(R + 2); dx <= R + 2; dx++) {
      const x = Math.floor(cx + dx), y = Math.floor(cy + dy);
      if (!inb(x, y)) continue;
      const i = idx(x, y), d = Math.hypot(dx, dy) / R;
      if (biome[i] !== DESERT && biome[i] !== MOUNTAIN) continue;
      if (d < 0.82) { detail[i] = Math.max(0, detail[i] - 0.22 * (1 - d)); if (biome[i] === MOUNTAIN && R > 6) biome[i] = DESERT; }
      else if (d < 1.08 && R > 5) { biome[i] = MOUNTAIN; elev[i] = Math.max(elev[i], mtnLevel + (maxElev - mtnLevel) * 0.3 * (1.08 - d) / 0.26); }
      else if (d < 1.35) detail[i] = Math.min(1, detail[i] + 0.08);   // the bright splash round it
    }
  }
}
// A smaller world: the map made at full size is drawn in towards its middle by k (each tile takes the tile it came
// from), so it is the same Moon, only smaller; its deposits come along. The space beyond is the void.
function shrinkTerrain(k) {
  const { cx, cy } = DISK, src = new Int32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ox = Math.round(cx + (x - cx) / k), oy = Math.round(cy + (y - cy) / k);
    src[y * W + x] = ox >= 0 && ox < W && oy >= 0 && oy < H && Math.hypot(x - cx, y - cy) <= DISK_R0 * k ? oy * W + ox : -1;
  }
  for (const [A, none] of [[elev, 0], [moist, 0], [detail, 0], [iceT, 0], [biome, VOID], [depositOf, -1]]) {
    const c = A.slice();
    for (let i = 0; i < N; i++) A[i] = src[i] < 0 ? none : c[src[i]];
  }
  for (const d of deposits) d.tiles = [];
  for (let i = 0; i < N; i++) if (depositOf[i] >= 0) deposits[depositOf[i]].tiles.push(i);
  for (const d of deposits) if (d.tiles.length) { let sx = 0, sy = 0; for (const t of d.tiles) { sx += t % W; sy += (t / W) | 0; } d.cx = sx / d.tiles.length; d.cy = sy / d.tiles.length; }
  game.landTiles = 0;
  for (let i = 0; i < N; i++) if (isLand(i)) game.landTiles++;
  landmass.fill(-1);
  terrainFinish();
  DISK.R = DISK_R0 * k;
}
// An older save of a world that has since shrunk: everything on it is moved in towards the middle by k, so nothing
// falls off the edge (owner, 2026-12-01). Territory follows the land; buildings keep their places in proportion (one
// that would land on another's tile, or off the land, takes the nearest free tile); roads, rail lines and walls come
// along; goods waiting on a quay go back into their territory's stock. Things saved with home that point at this world
// (rockets on its pads, flights to it, colony ships, called haulers) are moved the same way.
function migrateShrink(sv, sw, w, k) {
  if (!worldGenerated(w)) genWorld(w);
  const { cx, cy } = DISK, fx = x => cx + (x - cx) * k, fy = y => cy + (y - cy) * k;
  const fwd = t => idx(clamp(Math.round(fx(t % W)), 0, W - 1), clamp(Math.round(fy((t / W) | 0)), 0, H - 1));
  const bmap = new Map(), mapT = t => (typeof t === 'number' && t >= 0 ? (bmap.has(t) ? bmap.get(t) : fwd(t)) : t);
  const dedupe = a => a.filter((t, j) => j === 0 || t !== a[j - 1]);
  onWorld(w, () => {
    const old = new Int32Array(N); let i = 0;
    for (let q = 0; q < sw.runs.length; q += 2) for (let j = 0; j < sw.runs[q + 1]; j++) old[i++] = sw.runs[q];
    const neu = new Int32Array(N), oldOf = t => { const x = t % W, y = (t / W) | 0, ox = Math.round(cx + (x - cx) / k), oy = Math.round(cy + (y - cy) / k); return ox >= 0 && ox < W && oy >= 0 && oy < H ? oy * W + ox : -1; };
    for (let t = 0; t < N; t++) { const o = oldOf(t); if (o >= 0 && isLand(t)) neu[t] = old[o]; }
    const used = new Set();
    const free = t => !used.has(t) && isLand(t);
    for (const b of sw.buildings) {
      let t = fwd(b.i);
      if (!free(t)) {
        const x0 = t % W, y0 = (t / W) | 0;
        search: for (let r = 1; r <= 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !inb(x0 + dx, y0 + dy)) continue;
          const u = idx(x0 + dx, y0 + dy);
          if (free(u)) { t = u; break search; }
        }
      }
      used.add(t); bmap.set(b.i, t); if (old[b.i]) neu[t] = old[b.i];
      b.i = t;
      if (b.field) b.field = [...new Set(b.field.map(fwd))];
      if (b.sow) b.sow = [...new Set(b.sow.map(fwd))];
      if (b.site && typeof b.site.shipIn === 'number') b.site.shipIn = mapT(b.site.shipIn);
    }
    const runs = []; let prev = null, count = 0;
    for (let t = 0; t < N; t++) { const v = neu[t]; if (v === prev) count++; else { if (prev !== null) runs.push(prev, count); prev = v; count = 1; } }
    runs.push(prev, count); sw.runs = runs;
    if (sw.green) {
      const g = new Uint8Array(N), out = [];
      for (let q = 0; q < sw.green.length; q += 2) for (let t = sw.green[q]; t < sw.green[q] + sw.green[q + 1]; t++) g[t] = 1;
      let st = -1;
      for (let t = 0; t <= N; t++) { const o = t < N ? oldOf(t) : -1, on = o >= 0 && g[o]; if (on && st < 0) st = t; else if (!on && st >= 0) { out.push(st, t - st); st = -1; } }
      sw.green = out;
    }
    const scaleP = P => { const o = []; for (let q = 0; q < P.length; q += 2) o.push(Math.round(fx(P[q] / 10) * 10), Math.round(fy(P[q + 1] / 10) * 10)); return o; };
    sw.connects = (sw.connects || []).map(([a, b, P, pk, n]) => [mapT(a), mapT(b), null, pk || 0, n || 1]);
    sw.walls = (sw.walls || []).map(([a, b, P, X]) => [mapT(a), mapT(b), null, { ...(X || {}), gaps: null }]);
    sw.roads = (sw.roads || []).map(r => { const a = mapT(r.a), b = mapT(r.b); return { ...r, a, b, p: scaleP(r.p), k: (String(r.k).startsWith('br') ? 'br' : '') + Math.min(a, b) + ':' + Math.max(a, b) }; });
    sw.bridges = [];
    for (const L of sw.links || []) {
      const n0 = (L.path || []).length;
      L.a = mapT(L.a); L.b = mapT(L.b);
      if (L.path) { L.path = dedupe(L.path.map(fwd)); L.path[0] = L.a; L.path[L.path.length - 1] = L.b; }
      const n1 = (L.path || []).length;
      for (const V of L.ships || []) V.t = n0 > 1 && n1 > 1 ? Math.min(n1 - 1, V.t * (n1 - 1) / (n0 - 1)) : 0;
      for (const end of ['a', 'b']) for (const q of (L.req && L.req[end]) || []) {     // consignments on a quay: their goods go into the stock of the territory they were for
        const c = sw.countries[q.dest] || sw.countries.find(x => x.alive);
        if (c && q.res) for (const r in q.res) if (c.res[r] != null) c.res[r] += q.res[r];
      }
      L.req = { a: [], b: [] };
    }
    for (const H of sw.hubJobs || []) { H.at = mapT(H.at); if (H.then && H.then.type !== 'stock') H.then = { type: 'stock' }; }
    for (const V of sw.idleFleet || []) { if (V.x != null) { V.x = fx(V.x); V.y = fy(V.y); } }
    for (const c of sw.cars || []) { c.x = fx(c.x); c.y = fy(c.y); }
  });
  // references to this world kept with home (and on other worlds)
  const SP = sv.space || {};
  for (const sh of SP.shuttles || []) if ((sh.w || 0) === w) { sh.pad = mapT(sh.pad); if (sh.at != null) sh.at = mapT(sh.at); }
  for (const S of SP.colonyShips || []) if (S.w === w && S.tx != null) { S.tx = Math.round(fx(S.tx)); S.ty = Math.round(fy(S.ty)); }
  for (const f of SP.troopFlights || []) { if (f.to === w) f.lpad = mapT(f.lpad); if (f.from === w) f.pad = mapT(f.pad); if (f.porter && f.porter.call && f.porter.call.w === w) f.porter.call.to = mapT(f.porter.call.to); }
  for (const o of SP.shipIns || []) if (o.to === w) { o.lpad = mapT(o.lpad); o.site = mapT(o.site); }
  for (const S of sv.shipments || []) if (S.w === w) S.to = mapT(S.to);
  for (const W2 of [sv, ...(sv.worlds || [])]) if (W2) for (const c of W2.cars || []) if (c.call && (c.call.w || 0) === w) c.call.to = mapT(c.call.to);
  sw.sk = k;
}
function scatterDeposits(kinds) {
  const specs = [
    { type: 'stone', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles / 1500, min: 8, max: 16 },
    { type: 'iron', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles / 1300, min: 8, max: 16 },
    { type: 'gold', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles * CFG.gold.count, min: 5, max: 10 },
    { type: 'oil', ok: b => b === DESERT, count: game.landTiles * CFG.oil.count, min: 8, max: 18 },
    { type: 'uranium', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles * CFG.uranium.count * 1.6, min: 4, max: 9 },
    { type: 'silicon', ok: b => b === DESERT, count: game.landTiles * CFG.rare.away, min: 8, max: 16 },
    { type: 'cobalt', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles * CFG.rare.away * 0.8, min: 7, max: 14 },
  ].filter(sp => kinds.includes(sp.type));
  const mainRng = rng;
  for (const sp of specs) {
    if ((sp.type === 'silicon' || sp.type === 'cobalt') && rng === mainRng) rng = mulberry32((SEED * 911 + kinds.length * 17) >>> 0);   // own dice: older worlds come out as before
    let made = 0, tries = 0;
    while (made < sp.count && tries++ < sp.count * 30) {
      const i = (rng() * N) | 0;
      if (!sp.ok(biome[i]) || depositOf[i] >= 0) continue;
      const before = deposits.length;
      addDeposit(sp.type, growBlob(i % W, (i / W) | 0, sp.min + ((rng() * (sp.max - sp.min)) | 0), j => sp.ok(biome[j]) && depositOf[j] < 0));
      if (deposits.length > before) made++;
    }
  }  rng = mainRng;
}
// the colours of another world: grey regolith, or rust
const PAL = {
  moon: { desert: [[150, 150, 146], [112, 112, 110]], mtn: [[170, 170, 166], [226, 226, 222]], rim: [[96, 96, 98], [60, 60, 64]], polar: [[226, 232, 238], [184, 194, 206]] },
  aries: { desert: [[198, 112, 70], [160, 84, 52]], mtn: [[132, 70, 46], [214, 150, 108]], rim: [[150, 92, 78], [96, 54, 46]], polar: [[240, 232, 228], [206, 190, 184]] },
};
const worldPal = () => WORLD ? PAL[WORLDS[WORLD].key] : null;

// ---------- seeing another world ----------
const camOf = [];
function viewWorld(w) {
  if (w === WORLD) return;
  if (!worldGenerated(w)) genWorld(w);
  camOf[WORLD] = { x: cam.x, y: cam.y, zoom: cam.zoom };
  if (game.colonyPick && !(game.colonyFrom && game.colonyFrom.w === w)) { if (game.colonyFrom && game.colonyFrom.rk) rkDown(game.colonyFrom.rk); game.colonyPick = false; game.colonyFrom = null; }   // (1.67) a rocket waiting to come down lands by itself if you look away   // leaving the world you were picking a landing site on: the pick is off
  stopFollow(); cam.anim = null; setTool(null); setAiming(false); aimOnly(); showBuildingCard(null); closeDiplomacy();
  game.flying = null;
  useWorld(w);
  const c = camOf[w] || (() => { const C = activeCountry(); return C ? { x: C.lx, y: C.ly, zoom: 6 } : { x: DISK.cx, y: DISK.cy, zoom: fitZoom() }; })();
  Object.assign(cam, c);
  if (![cam.x, cam.y, cam.zoom].every(Number.isFinite) || cam.zoom <= 0 || !viewingWorld()) {   // a kept view that shows no land: start over this world
    const C = activeCountry(), ok = C && C.alive && Number.isFinite(C.lx) && Number.isFinite(C.ly);
    cam.x = ok ? C.lx : DISK.cx; cam.y = ok ? C.ly : DISK.cy; cam.zoom = ok ? 6 : fitZoom();
  }
  if (w && !game.countries.some(c2 => c2.alive)) toast(`${WORLDS[w].name[0].toUpperCase() + WORLDS[w].name.slice(1)}: ${WORLDS[w].blurb}`);
  updateCmdMenu && cmdOpen && updateCmdMenu();
}
const worldsWithYou = () => WORLDS.filter(P => asleep[P.id] ? asleep[P.id].C.length > 0 : worldGenerated(P.id) && (P.id === WORLD ? game.countries : worldData[P.id].g.countries).some(c => c.alive));

// ---------- colony ships: a ready rocket on a launch pad carries settlers and a kit to another world ----------
const COLONY = { people: 40, kit: { iron: 80, stone: 80, wood: 40, wheat: 120 }, cost: { iron: 120 } };
function colonyReady(b, listing = false) {
  const C = countryAt(b.i);
  if (!game.research.done.has('domes')) return 'Research Bubble Habitats first';
  if (listing) return !C || C.people < COLONY.people + 20 ? `Needs ${COLONY.people} settlers to spare` : null;   // (added to the list: the rocket comes later)
  if (padBusy(b)) return 'A reusable rocket is using the pad';
  if (rocketState(b) !== 'ready') return b.rocket ? 'The pad needs a fuelled rocket' : 'The pad needs a rocket: make one at a rocket factory';
  if (!C || C.people < COLONY.people + 20) return `Needs ${COLONY.people} settlers to spare`;
  const need = addCost(COLONY.kit, COLONY.cost), miss = missingFor(need, C);
  return miss ? `Short of ${miss} (needs ${costText(need)})` : null;
}
// pick where they land: you look at that world and tap a spot. rs = { big: true, how } for a big settler ship (it
// uses up a reusable rocket: round 29, kept as a choice inside Colony ship… (owner, 2026-12-02)).
function startColony(b, w, rs = null) {
  if (needsComputer('A colony ship')) return;
  const why = rs && rs.big ? bigColonyWhy(b, w) : colonyReady(b, true);
  if (why) return toast(why);
  game.colonyFrom = { pad: b.i, w, home: WORLD, ...(rs ? { rs } : {}) };
  viewWorld(w);
  game.colonyPick = true;
  toast(say(`Click where your colony should land on ${WORLDS[w].name} (Esc to cancel)`, `Tap where your colony should land on ${WORLDS[w].name}`));
}
function pickColonySite(t) {
  const F = game.colonyFrom;
  if (!F || F.w !== WORLD) { game.colonyPick = false; game.colonyFrom = null; return; }
  if (t < 0) return;
  if (!isLand(t) || biome[t] === POLAR) return toast('Land on open ground, not ice or water');
  if (aiOf[t]) return toast('Someone has already settled there');
  game.colonyPick = false;
  const tx = t % W + 0.5, ty = ((t / W) | 0) + 0.5;
  if (F.charter) { game.colonyFrom = null; viewWorld(F.home); return vaultOrder({ ...F.charter, i: t }); }
  if (F.rk) { game.colonyFrom = null; return rkDown(F.rk, tx, ty); }   // (1.67) a hand-flown rocket comes down here
  viewWorld(F.home);
  game.colonyFrom = null;
  if (F.rs && F.rs.big) {                          // a big settler ship: it asks first, because the rocket won't come back
    showModal(`<div class="md-title">Are you sure?</div><div class="md-body">This will <b>use up a reusable rocket</b>: it lands on ${WORLDS[F.w].name} for good with its settlers and goods, and will not come back. The mission joins the end of the queue.</div>`,
      [{ label: 'Yes, add it', cls: 'go', act: () => missionAdd({ k: 'colony', w: F.home, to: F.w, tx, ty, big: true, how: F.rs.how }) }, { label: 'Cancel', act: () => {} }]);
    return;
  }
  missionAdd({ k: 'colony', w: F.home, to: F.w, tx, ty });
}
// (older code and the second player's old orders: a colony ship from this pad's world becomes a mission)
function sendColony(pad, w, tx, ty) { missionAdd({ k: 'colony', w: WORLD, to: w, tx, ty }); }
// why a big settler ship can't go to world w from here (or null)
function bigColonyWhy(b, w) {
  const C = countryAt(b.i), mk = Math.max(0, ...game.shuttles.map(sh => sh.mk || 0));
  if (!game.research.done.has('domes')) return 'Research Bubble Habitats first';
  if (!mqReuseOk()) return 'Needs Reusable Rockets and a computer to steer them';
  if (worldGap(WORLD, w) > shRange({ mk }) && !warpFree(WORLD)) return 'Out of your reusable rockets\' range: refit one, or build the Alcubierre drive';
  if (!C || C.people < SETTLE.people + 20) return `Needs ${SETTLE.people} settlers to spare`;
  return null;
}
function launchColony(pad, w, tx, ty) {
  const F = { pad, w };
  const b = buildingAt(F.pad), C = b && countryAt(b.i), why = b ? colonyReady(b) : 'The pad is gone';
  if (why) return toast(why);
  const need = addCost(COLONY.kit, COLONY.cost);
  for (const r in need) C.res[r] -= need[r];
  C.people -= COLONY.people;
  b.rocket = null;
  const [fx, fy] = tileCenter(b.i);
  const warp = warpFree(WORLD) && WORLDS[F.w].trip > 40;   // a long way: through the Alcubierre drive, if it's here
  const trip = worldGap(WORLD, F.w);              // (from wherever the pad is: the Moon to Aries is not the trip from home)
  game.colonyShips.push({ w: F.w, tx, ty, n: COLONY.people, kit: { ...COLONY.kit }, t: 0, T: warp ? WARP.trip : trip, fx, fy, from: WORLD, warp });
  if (typeof colonyFirst === 'function') colonyFirst(fx, fy, F.w);   // (2026-12-16) the first colony ship's scene and Shower
  if (warp) game.warp.busy = 'colony';
  floatText(fx, fy - 1.5, `Colony ship to ${WORLDS[F.w].short}!`, '#f2c14e');
  toast(warp ? `The colony ship docks with the Alcubierre drive: ${WORLDS[F.w].name} in ${WARP.trip} s.` : `The colony ship is on its way to ${WORLDS[F.w].name}: ${trip} s.`);
}
function stepColonyShips(dt) {
  for (const s of game.colonyShips) {
    s.t += dt;
    if (s.t < s.T) continue;
    s.done = true;
    genWorld(s.w);
    if (s.star) { const t = starSite(s.w); if (t >= 0) { s.tx = t % W + 0.5; s.ty = ((t / W) | 0) + 0.5; } else { s.tx = DISK.cx; s.ty = DISK.cy; } }   // 2.0
    const name = onWorld(s.w, () => {
      const before = game.countries.length;
      let t = idx(Math.floor(s.tx), Math.floor(s.ty));
      if (!isLand(t) || aiOf[t]) {                 // the spot was taken: the nearest open ground
        let best = -1, bd = 1e9;
        for (let r = 1; r < (s.rk ? 200 : 40) && best < 0; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) {
          const j = idx(Math.floor(s.tx) + dx, Math.floor(s.ty) + dy);
          if (inb(Math.floor(s.tx) + dx, Math.floor(s.ty) + dy) && isLand(j) && !aiOf[j] && biome[j] !== POLAR && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = j; }
        }
        if (best >= 0) { s.tx = best % W + 0.5; s.ty = ((best / W) | 0) + 0.5; }
      }
      arrive({ tx: s.tx, ty: s.ty, n: s.n, kit: s.kit }, true);
      const C = game.countries[before] ? liveCountry(game.countries[before].id) : null;   // only a brand-new colony (owner, round 29): one joining your territory gets no free farm
      if (C) {                                     // a domed colony: a greenhouse farm beside its first dome
        const S = byType('settlement').find(b => b.type === 'settlement' && countryAt(b.i) === C);
        if (S && s.rk) { S.rk = 1; settleLayer.key = ''; }   // (1.67, owner) the rocket that brought them is its tower
        if (S) {
          let farmAt = -1;
          for (let r = 2; r < 6 && farmAt < 0; r++) for (let dx = -r; dx <= r && farmAt < 0; dx++) { const j = S.i + dx + r * W; if (owner[j] && countryAt(j) === C && !building[j] && depositOf[j] < 0 && isLand(j) && biome[j] !== MOUNTAIN && biome[j] !== POLAR) farmAt = j; }
          // the greenhouse: a small patch of soil under glass, the only green on this world until terraformers arrive
          if (farmAt >= 0) eachInReach(farmAt, t => { if (owner[t] && biome[t] === DESERT && depositOf[t] < 0 && !building[t]) { biome[t] = GRASS; repaintTile(t); } }, 2);
          if (farmAt >= 0) { placeBuilding(farmAt, 'farm'); sowFields(farmAt, true); }
          recomputeNetwork();
        }
      }
      if (!C) { const J = countryAt(idx(Math.floor(s.tx), Math.floor(s.ty))); return J ? { joined: J.short } : null; }
      return C.short;
    });
    if (name && name.joined) { notify(`Landed on ${WORLDS[s.w].name}`, `${s.n} settlers and their goods joined ${name.joined}. <b>${say('Click', 'Tap')} here to go there</b>.`, null, null, () => viewWorld(s.w)); continue; }
    if (s.star) { starLanded(s.w, name); continue; }
    notify(`Landed on ${WORLDS[s.w].name}`, `${name ? `The colony of ${name} is down` : 'The settlers are down'}: bubble habitats up, and a small greenhouse farm going. Wheat grows only on green land here, and the land outside the habitats holds few people, until terraformers turn it green. <b>${say('Click', 'Tap')} here to go there</b> (or use Worlds in the Command menu).`,
      null, null, () => viewWorld(s.w));
  }
  if (game.colonyShips.some(s => s.done)) game.colonyShips = game.colonyShips.filter(s => !s.done);
}
// where a colony ship is, seen from home: climbing away toward its world
function colonyShipPos(s, lead = 0) {
  const P = WORLDS[s.w], body = LOCK[P.body], u = clamp((s.t + lead) / s.T, 0, 1);
  const [bx, by] = !s.w ? [DISK.cx, DISK.cy] : body ? body.pos() : [DISK.cx + DISK.R * 4, DISK.cy];
  const fb = s.from && LOCK[WORLDS[s.from].body], [fx, fy] = fb ? fb.pos() : [s.fx, s.fy];   // (seen from home: one sent from another world starts there)
  if (s.warp && game.warp) return warpPath([fx, fy], [bx, by], u, game.warp);
  const e = u * u * (3 - 2 * u);
  let x = lerp(fx, bx, e), y = lerp(fy, by, e);
  const dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * 120;
  return [x + dx / d * bow, y + dy / d * bow];
}

// ---------- the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
// settlements there come out from under their domes. (A world with breathable air never needed domes.) ----------
const TERRA = { perLand: 1 / 80000, min: 4, rate: 50 };   // terraformers needed (per land tile, at least `min`); tiles a second
const planetTerra = {};                            // world -> { desert, start, done }
function terraOf(w = WORLD) {
  if (!w || (WORLDS[w] && WORLDS[w].air)) return { done: true };
  if (!planetTerra[w]) planetTerra[w] = { done: false };
  const P = planetTerra[w];
  if (P.desert == null && w === WORLD) { let d = 0; for (let i = 0; i < N; i++) if (biome[i] === DESERT) d++; P.desert = d; P.start = P.start || d; }
  return P;
}
const terraNeed = () => Math.max(TERRA.min, Math.round(game.landTiles * TERRA.perLand));
function poweredTerraformers() {
  let n = 0;
  for (const b of game.buildings) if (b.type === 'terraformer' && !underway(b) && owner[b.i]) { const C = countryAt(b.i); if (C && (C.sat ?? 1) >= 0.6) n++; }
  return n;
}
function greened(i) { const P = terraOf(); if (P.desert != null) P.desert = Math.max(0, P.desert - 1); }
function stepPlanetTerraform(dt) {
  if (!WORLD) return;
  const P = terraOf();
  if (P.done || (P.timer = (P.timer || 0) + dt) < 1) return;   // each world keeps its own clock
  P.timer = 0;
  const have = poweredTerraformers(), need = terraNeed();
  P.active = have >= need;
  if (!P.active) return;
  const k = Math.round(TERRA.rate * Math.min(3, have / need) * brainGarden());
  for (let t = 0, tries = 0; t < k && tries < k * 40; tries++) {
    const i = (Math.random() * N) | 0;
    if (biome[i] !== DESERT) continue;
    biome[i] = GRASS; repaintTile(i); greened(i); t++;
    if (owner[i] || aiOf[i]) game.landDirty = true;
  }
  if (P.desert != null && P.desert < Math.max(30, P.start * 0.004)) {   // the last scraps: done
    for (let i = 0; i < N; i++) if (biome[i] === DESERT) { biome[i] = GRASS; repaintTile(i); }
    P.desert = 0; P.done = true; game.landDirty = true;
    notify(`🌍 ${WORLDS[WORLD].name[0].toUpperCase() + WORLDS[WORLD].name.slice(1)} is fully terraformed`, 'The whole world is green and the air is fit to breathe: the bubble habitats come down, and the land holds people like home does.');
  }
}
const terraPct = () => { const P = terraOf(); return P.done ? 100 : P.start ? Math.floor((1 - P.desert / P.start) * 100) : 0; };
// ---------- bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats) ----------
// Off home, until a world is terraformed, every settlement lives in a cluster of sealed, inflated bubbles: a big one
// over the town, smaller ones round it joined by short tunnels. Each bubble is a thin film: nearly clear, an iridescent
// rim (the colours of a soap bubble), a bright glint and a soft reflection.
function bubble(sx, sy, r, z) {
  const g = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.35, r * 0.05, sx, sy, r);
  g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(0.6, 'rgba(190,230,255,0.07)'); g.addColorStop(0.9, 'rgba(170,215,255,0.16)'); g.addColorStop(1, 'rgba(200,170,255,0.32)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  const rim = ctx.createLinearGradient(sx - r, sy - r, sx + r, sy + r);   // the film's colours shift round the edge
  rim.addColorStop(0, 'rgba(255,150,220,0.75)'); rim.addColorStop(0.3, 'rgba(140,230,255,0.75)'); rim.addColorStop(0.55, 'rgba(255,240,150,0.65)');
  rim.addColorStop(0.8, 'rgba(150,255,190,0.6)'); rim.addColorStop(1, 'rgba(190,160,255,0.75)');
  ctx.strokeStyle = rim; ctx.lineWidth = Math.max(1, z * 0.07); ctx.stroke();
  ctx.beginPath(); ctx.arc(sx, sy, r * 0.93, Math.PI * 0.15, Math.PI * 0.85); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = Math.max(0.6, z * 0.05); ctx.stroke();   // the film's far side
  ctx.beginPath(); ctx.ellipse(sx - r * 0.42, sy - r * 0.45, r * 0.2, r * 0.09, -0.75, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();   // the glint
  ctx.beginPath(); ctx.arc(sx, sy, r * 0.78, Math.PI * 0.05, Math.PI * 0.42); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(0.6, z * 0.04); ctx.stroke();   // a soft reflection
}
// a settlement's cluster: the big bubble and 2 to 4 small ones (by its size), always the same for the same town
function bubbleCluster(b, sx, sy, r, z) {
  const n = 2 + Math.min(2, Math.floor((b.base || 0) / 60)), h = (b.i * 2654435761) >>> 0, sats = [];
  for (let k = 0; k < n; k++) {
    const a = ((h >>> (k * 5)) % 360) * Math.PI / 180 * 0.35 + k * Math.PI * 2 / n, rr = r * (0.42 + ((h >>> (k * 3 + 7)) % 20) / 100);
    sats.push([sx + Math.cos(a) * (r + rr * 0.55), sy + Math.sin(a) * (r + rr * 0.55), rr]);
  }
  ctx.strokeStyle = 'rgba(200,225,245,0.35)'; ctx.lineWidth = Math.max(1.5, r * 0.18); ctx.lineCap = 'round';   // the tunnels between them
  for (const [x, y, rr] of sats) { const d = Math.hypot(x - sx, y - sy) || 1, ux = (x - sx) / d, uy = (y - sy) / d; ctx.beginPath(); ctx.moveTo(sx + ux * r * 0.88, sy + uy * r * 0.88); ctx.lineTo(x - ux * rr * 0.88, y - uy * rr * 0.88); ctx.stroke(); }
  ctx.lineCap = 'butt';
  for (const [x, y, rr] of sats) bubble(x, y, rr, z);
  bubble(sx, sy, r, z);
}
// zoomed out: a small bubble cluster over every settlement on a world you can't yet breathe on
function drawDomes(z) {
  if (!WORLD || terraOf().done || z < 1.5 || z >= CFG.detailZoom) return;   // up close, drawDome draws each town's full cluster
  for (const b of game.buildings) {
    if (b.type !== 'settlement' || (!owner[b.i] && !aiOf[b.i])) continue;
    const [sx, sy] = toScreen(b.i % W + 0.5, ((b.i / W) | 0) + 0.5), r = Math.max(7, z * (0.6 + Math.min(0.5, settlementLevel(b) * 0.12)));
    if (sx < -r * 2.5 || sy < -r * 2.5 || sx > cw + r * 2.5 || sy > ch + r * 2.5) continue;
    bubbleCluster(b, sx, sy, r, z);
  }
}
// ---------- terraforming: a terraformer slowly turns the dust around it green (and so fit to live on) ----------
let terraTimer = 0;
function stepTerraform(dt) {
  terraTimer += dt;
  if (terraTimer < 1) return;
  terraTimer = 0;
  const T = CFG.buildings.terraformer;
  for (const b of game.buildings) {
    if (b.type !== 'terraformer' || underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C || (C.sat ?? 1) < 0.3) continue;
    for (let k = 0; k < T.rate * (C.sat ?? 1) * brainGarden(); k++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * T.reach;
      const x = Math.floor(b.i % W + 0.5 + Math.cos(a) * r), y = Math.floor(((b.i / W) | 0) + 0.5 + Math.sin(a) * r);
      if (!inb(x, y)) continue;
      const i = idx(x, y);
      if (biome[i] !== DESERT) continue;
      // green spreads from green: the first tiles go anywhere near, then it grows outward
      let near = 0;
      for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && biome[idx(x + dx, y + dy)] === GRASS) near++;
      if (!near && r > 2 && Math.random() < 0.8) continue;
      biome[i] = GRASS; repaintTile(i); greened(i);
      if (owner[i]) game.landDirty = true;
    }
  }
}
