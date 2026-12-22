'use strict';
// Game Trial · js/03-world-mapgen.js · World state (the game object, tile arrays); map generation; wheat fields.
// Part 3 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// world state
// ======================================================================
const OCEAN = 0, GRASS = 1, DESERT = 2, MOUNTAIN = 3, ICE = 4, VOID = 5, POLAR = 6;   // ICE: the rim wall; POLAR: the polar ice caps (land)
const BIOME_NAME = ['Ocean', 'Grassland', 'Desert', 'Mountains', 'Ice wall', 'Space', 'Polar ice'];
const BIOME_KEY = [null, 'grass', 'desert', 'mountain', null, null, 'polar'];

const params = new URLSearchParams(location.search);
// autosave lives in this browser (localStorage). Opening the game without ?seed= resumes it.
// a game someone sent you (save.html unpacks it into this tab's window.name, then opens ?shared=1): it opens as a copy to
// look at, under a key of its own, and is never saved, so your own game is left as it is
const SHARED = params.has('shared') ? (() => { try { return window.name.startsWith('gtshared:') ? JSON.parse(window.name.slice(9)) : null; } catch (e) { return null; } })() : null;
const LAB_ID = params.get('lab') || null;        // the test lab (v96, js/39-labs.js): its own key, never saved, never loads your game
const SAVE_KEY = LAB_ID ? 'game-trial-lab' : params.has('shared') ? 'game-trial-shared-view' : params.get('join') ? 'game-trial-mp-' + params.get('join') : 'game-trial-save-v2';   // a friend's realm in a rivals game keeps its own save
const SAVE_V = 1;
// (1.57) A very big realm (dozens of planets) is packed before it is saved, so it fits the browser's storage (about 5 MB on
// an iPhone): deflated (fflate.min.js), then 15 bits to a character ("Z1", the byte count, ":", the characters). A save
// smaller than SAVE_PACK_AT characters stays plain text, as before. Reading takes either.
const SAVE_PACK_AT = 1000000;                      // AI's number
function packSave(json) {
  const z = fflate.deflateSync(fflate.strToU8(json), { level: 1 }), out = [];
  let acc = 0, bits = 0, part = '';
  for (let i = 0; i < z.length; i++) {
    acc = (acc << 8) | z[i]; bits += 8;
    if (bits >= 15) { bits -= 15; out.push(0x20 + ((acc >> bits) & 0x7fff)); acc &= (1 << bits) - 1; }
    if (out.length >= 8192) { part += String.fromCharCode.apply(null, out); out.length = 0; }
  }
  if (bits > 0) out.push(0x20 + ((acc << (15 - bits)) & 0x7fff));
  return 'Z1' + z.length + ':' + part + String.fromCharCode.apply(null, out);
}
function unpackSave(t) {
  if (!t || t.slice(0, 2) !== 'Z1') return t;
  const c = t.indexOf(':'), n = +t.slice(2, c), z = new Uint8Array(n);
  let acc = 0, bits = 0, k = 0;
  for (let i = c + 1; i < t.length && k < n; i++) {
    acc = (acc << 15) | (t.charCodeAt(i) - 0x20); bits += 15;
    while (bits >= 8 && k < n) { bits -= 8; z[k++] = (acc >> bits) & 0xff; }
    acc &= (1 << bits) - 1;
  }
  return fflate.strFromU8(fflate.inflateSync(z));
}
const readSave = key => unpackSave(localStorage.getItem(key));
const SAVED = LAB_ID ? null : SHARED && SHARED.v === SAVE_V ? SHARED : (() => { try { const v = JSON.parse(readSave(SAVE_KEY)); return v && v.v === SAVE_V ? v : null; } catch (e) { return null; } })();
// Only one copy of a game saves (2026-11-29): a tab opened (or reloaded) later claims the save, and an older tab still
// open stops saving instead of writing its older realm over the newer one (a player lost a night's progress that way).
// The check is one small read before each save. (No Math.random here: tests fix its numbers.)
const TAB_KEY = SAVE_KEY + ':tab', TAB_ID = Date.now().toString(36) + '-' + Math.floor(performance.now() * 1000).toString(36);
try { localStorage.setItem(TAB_KEY, TAB_ID); } catch (e) { /* storage blocked: nothing to guard */ }
let tabLost = false;
function tabOwnsSave() {
  if (tabLost) return false;
  let now = null;
  try { now = localStorage.getItem(TAB_KEY); } catch (e) { return true; }
  if (now == null || now === TAB_ID) return true;
  tabLost = true; noSave = true;
  notify('⚠ This game is open somewhere else', 'You opened this game in another tab or window, so this copy has stopped saving (it would have written an older game over the newer one). Reload to carry on here with the latest save.',
    [{ label: 'Reload', act: () => location.reload() }], null, null, true);
  return false;
}
const SEED = params.has('seed') ? (parseInt(params.get('seed'), 10) || 1) : LAB_ID ? 4242 : SAVED ? SAVED.seed : ((Math.random() * 1e6) | 0);
const RESUME = SAVED && SAVED.seed === SEED && (!params.get('join') || params.get('style') === 'rivals') ? SAVED : null;   // a friend joining a game never loads their own save
// A world's geometry belongs to its save. Labs and network worlds always
// generate the standard map, even if someone adds solo options to their URL.
const worldOptions=(()=>{
  const raw=RESUME ? RESUME.options||{} : Object.fromEntries(params);
  const s=LAB_ID || params.has('join') || params.has('mp') ? {} : raw;
  return {
    size:['compact','large'].includes(s.size)?s.size:'standard',
    resources:['scarce','rich'].includes(s.resources)?s.resources:'normal',
    research:['slow','fast'].includes(s.research)?s.research:'normal',
    start:['steam','spaceflight'].includes(s.start)?s.start:'wheel',
    disasters:s.disasters==='off'?'off':'on', guide:s.guide==='off'?'off':'on',
    goal:s.goal==='orbit'?'orbit':'conquest'
  };
})();
const mapScale=worldOptions.size==='compact'?0.8:worldOptions.size==='large'?1.2:1;
const W=Math.round(CFG.mapW*mapScale), H=Math.round(CFG.mapH*mapScale), N=W*H;
CFG.research.perPerson*=worldOptions.research==='slow'?0.5:worldOptions.research==='fast'?2:1;
let rng = mulberry32(SEED);
const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIRS8 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [1, 1, 1], [1, -1, 1], [-1, 1, 1], [-1, -1, 1]];
const idx = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

let elev = new Float32Array(N), moist = new Float32Array(N), detail = new Float32Array(N);
// climate (2026-12-02): home maps made from now on (CLIM_NEW) lay out deserts and biomes by the climate bands; a game
// saved before keeps its map exactly as it was (owner, answer 1b). A friend joining is told the host's (mpOnMsg, 'hello').
const CLIM_NEW = (() => { try { const j = params.get('join'), v = j && localStorage.getItem('gt-clim-' + j); if (j && v != null) return v === '1'; } catch (e) { /* storage blocked */ } return RESUME ? !!RESUME.climMap : true; })();
// volcanoes (v102): home maps made from now on (VOLC_NEW) have them in the land itself (volcGen); a game saved before keeps
// its land as it was (owner: "don't bother with worlds already playing"). A friend joining is told the host's ('hello').
const VOLC_NEW = (() => { try { const j = params.get('join'), v = j && localStorage.getItem('gt-volc-' + j); if (j && v != null) return v === '1'; } catch (e) { /* storage blocked */ } return RESUME ? !!RESUME.volcMap : true; })();
// (1.58) maps made from now on (DUMB_NEW): you start anywhere on the globe, the dumb nations (grey) are there, and the real
// nations start further from you. A game saved before keeps its old map; a friend joining is told by the host (as VOLC_NEW).
const DUMB_NEW = (() => { try { const j = params.get('join'), v = j && localStorage.getItem('gt-dumb-' + j); if (j && v != null) return v === '1'; } catch (e) { /* storage blocked */ } return LAB_ID ? LAB_ID === 'dumb' : RESUME ? !!RESUME.dumbMap : true; })();   // (the test lab: only in its own lab)
let VEG = null;                                    // home's biome inside grassland, new maps only (VEG_NAME); null on older maps
let oceanDist = new Uint8Array(N);
let iceT = new Float32Array(N);          // 0 = inner face of the ice wall, 1 = outer edge
let biome = new Uint8Array(N);
const isLand = i => (biome[i] >= GRASS && biome[i] <= MOUNTAIN) || biome[i] === POLAR;
const DISK = { cx: W / 2, cy: H / 2, R: Math.min(W, H) / 2 - 2 };   // outer edge of the ice wall (of the world in hand: smaller on the Moon, see shrinkOf)
const DISK_R0 = DISK.R;                            // home's (a full-size world's) edge
let landmass = new Int32Array(N).fill(-1);
let owner = new Uint8Array(N);
let depositOf = new Int16Array(N).fill(-1);
let building = new Uint8Array(N);
let aiOf = new Uint8Array(N);              // which AI nation owns each tile (0 = none; else nation id + 1)
let deposits = [];
let seaLevel = 0, mtnLevel = 0, maxElev = 1;
let spawn = { x: 0, y: 0 };
let capitalTile = 0;

const game = {
  gmode: params.get('mode') && ['peaceful', 'easy', 'normal', 'hard', 'murder'].includes(params.get('mode')) ? params.get('mode') : 'normal',   // the game mode (how the nations play)
  countries: [],          // every domain you have founded (merged ones stay, marked not alive)
  realm: null,            // (1.65) the realm's events: js/45-realm.js
  active: 0,              // the domain the HUD is showing
  population: 0, peakPop: 0,
  time: 0, landTiles: 0, ownedCount: 0,
  buildings: [], links: [],
  hubs: { road: [], sea: [], rail: [], air: [] },   // ports, stations, airports (tiles)
  pushes: [], expeditions: [], floats: [],
  cars: [],                        // your cars (porters, carts, horses, carriages, trucks), each with its job
  fleetTarget: { car: 0, boat: 0, plane: 0 },   // the tier you've ordered each kind of vehicle upgraded to
  connects: [],                    // roads you built out to your buildings
  walls: [],                       // walls you built between forts
  puffs: [],                       // dust clouds where a building has just gone up
  hubJobs: [],                     // goods in a station's, port's or airport's yard, waiting for a truck
  shipments: [],                   // traded goods on their way (truck, boat or plane)
  flights: [], orbitals: [], supplyRuns: [], shuttles: [], flying: null, stationOrders: [], shipIns: [],
  colonyShips: [], colonyPick: false, colonyFrom: null,
  dyson: null, warp: null, troopFlights: [], bombers: [], ipbms: [],             // the Dyson swarm project; bombers in the air; missiles between worlds   // colony ships on their way to another world; picking where one lands   // rockets in flight, space stations, supply rockets, reusable rockets
  bridges: [],                     // { s, b, tiles, len }: from your land tile s over the water to land tile b
  warhead: 'conventional',         // what your next missile carries
  wallFrom: -1,                    // the fort you're building a wall from (waiting for you to pick the other)
  sendPct: 25, troopPct: 50, tool: null, netDirty: true,
  mode: 'command',                 // 'command': clicks expand / attack · 'build': clicks place the building you picked
  cmd: 'expand',                   // what a click does in command mode: expand, attack, expedition
  ghost: null,                     // the building you're placing: { type, i } until you confirm
  recruit: true,                   // bases train units
  nations: [],                     // AI nations
  research: { done: new Set(), cur: null, pts: 0, rate: 0, gold: 0, q: [] },   // q: the player's line of next research (v88)
  armies: [],                      // units on the move (to a fortress, to the front, home again)
  attacks: [],                     // your units pushing into a nation's land
  missiles: [], blasts: [], scorch: [], tracers: [], aiming: false,
  raids: [],                       // waves of a nation's troops pushing into your land
  driving: null,                   // the expedition you're steering right now
  notes: [],                       // notifications (tech discoveries)
  dip: { op: {}, wars: new Set() }, treaties: [],// opinions between every pair of players, and wars between nations
  alliances: [],                   // { id, name, leader, members: ['P' or nation ids] }
  autoDefend: true,                // your forts send troops to meet invaders by themselves
  lost: new Map(),                 // tiles invaders took from you (and when): your defenders take them back
  lostForts: new Map(),            // your fortresses they captured: worth a real effort to retake
};
// Large battles only need the nearby border. Index lazily per world and keep Set
// insertion order to preserve tie breaks and the order of random draws in stepAttack.
class BattleFront extends Set {
  bucket(i) { return Math.floor(i%W/16) + Math.floor(i/W/16)*Math.ceil(W/16); }
  indexTile(i) {
    const key = this.bucket(i);
    if (!this.blocks.has(key)) this.blocks.set(key,new Set());
    this.blocks.get(key).add(i);
    this.order.set(i,this.nextOrder++);
  }
  add(i) {
    if (this.blocks && !this.has(i)) this.indexTile(i);
    return super.add(i);
  }
  delete(i) {
    if (this.blocks && this.order.delete(i)) this.blocks.get(this.bucket(i)).delete(i);
    return super.delete(i);
  }
  clear() { this.blocks=null; this.order=null; super.clear(); }
  near(x,y,r) {
    if (this.size < 800) return this;
    if (!this.blocks) {
      this.blocks = new Map(); this.order = new Map(); this.nextOrder = 0;
      for (const i of this) this.indexTile(i);
    }
    const hits=[], cols=Math.ceil(W/16);
    for (let by=Math.max(0,Math.floor((y-r)/16)); by<=Math.floor((y+r)/16); by++) {
      for (let bx=Math.max(0,Math.floor((x-r)/16)); bx<cols && bx<=Math.floor((x+r)/16); bx++) {
        const block=this.blocks.get(by*cols+bx);
        if (block) for (const i of block) if (Math.abs(i%W-x)<=r && Math.abs(Math.floor(i/W)-y)<=r) hits.push(i);
      }
    }
    return hits.sort((a,b)=>this.order.get(a)-this.order.get(b));
  }
}
let frontier = new BattleFront();   // unowned land tiles touching our territory

// ======================================================================
// map generation
// ======================================================================
function generateTerrain() {
  const s = SEED, { cx, cy, R } = DISK;
  const inside = new Uint8Array(N);   // 1 = inside the ice wall (land or ocean)
  const polar = new Uint8Array(N);    // 1 = inside a polar ice cap
  const P = CFG.poles, strait = R * P.strait;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = idx(x, y);
    detail[i] = fbm(x / 5, y / 5, s + 33, 3);
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, r = Math.hypot(dx, dy);
    if (r > R) { biome[i] = VOID; continue; }
    // ice wall thickness wobbles around the rim (noise sampled on a circle, so it wraps seamlessly)
    const ang = Math.atan2(dy, dx);
    const wall = CFG.iceWall.min + fbm(Math.cos(ang) * 7 + 50, Math.sin(ang) * 7 + 50, s + 61, 3) * CFG.iceWall.extra;
    if (r > R - wall) { biome[i] = ICE; iceT[i] = (r - (R - wall)) / wall; continue; }
    inside[i] = 1;
    const wx = x + (fbm(x / 45, y / 45, s + 5, 3) - 0.5) * 36;
    const wy = y + (fbm(x / 45, y / 45, s + 9, 3) - 0.5) * 36;
    // two scales: big continents + smaller blobs that break off as islands
    const cs = CFG.continentScale;
    let e = fbm(wx / cs, wy / cs, s, 5) * 0.7 + fbm(wx / 32, wy / 32, s + 51, 4) * 0.3;
    // land thins out toward the wall, so the rim is mostly a ring of sea (with some coasts reaching the ice)
    const edge = clamp((R - wall - r) / (R * 0.07), 0, 1);
    e = e * (0.7 + 0.3 * edge) - (1 - edge) * 0.09;
    // polar caps: how far this tile lies inside its cap (the cap line wanders along x)
    const line = R * (P.start + (fbm(x / 90, dy < 0 ? 3.5 : 9.5, s + 91, 3) - 0.5) * 2 * P.wobble);
    const pd = Math.abs(dy) - line + (fbm(x / 18, y / 18, s + 93, 3) - 0.5) * R * 0.05;
    if (pd > 0) polar[i] = 1;
    else if (pd > -strait) e -= 0.22 * (1 + pd / strait);   // sink the land in front of a cap into a strait
    elev[i] = e;
    moist[i] = fbm(x / CFG.climateScale, y / CFG.climateScale, s + 77, 4);
  }
  const sample = [];
  for (let guard = 0; sample.length < 30000 && guard < 400000; guard++) {
    const i = (rng() * N) | 0;
    if (inside[i] && !polar[i]) sample.push(elev[i]);
  }
  sample.sort((a, b) => a - b);
  seaLevel = sample[Math.floor(sample.length * CFG.waterFraction)];

  const landE = [], landM = [];
  for (let i = 0; i < N; i++) if (inside[i] && !polar[i] && elev[i] > seaLevel) { landE.push(elev[i]); landM.push(moist[i]); }
  landE.sort((a, b) => a - b); landM.sort((a, b) => a - b);
  mtnLevel = landE[Math.floor(landE.length * (1 - CFG.mountainShare))];
  maxElev = landE[landE.length - 1];
  const dryLevel = landM[Math.min(landM.length - 1, Math.floor(landM.length * CFG.desertShare))];
  const newClim = !WORLD && CLIM_NEW;              // (2026-12-02) home maps made from now on: deserts and biomes by the climate bands
  const dry = newClim ? climDryness(inside, polar) : null, dryCut = dry ? dry.cut : 0;

  for (let i = 0; i < N; i++) {
    if (!inside[i]) continue;
    if (polar[i]) biome[i] = POLAR;
    else if (elev[i] <= seaLevel) biome[i] = OCEAN;
    else if (elev[i] >= mtnLevel) biome[i] = MOUNTAIN;
    else if (dry ? dry.D[i] >= dryCut : moist[i] <= dryLevel) biome[i] = DESERT;
    else biome[i] = GRASS;
    if (isLand(i)) game.landTiles++;
  }
  if (newClim) climVegetation(dry.D, dryCut); else if (!WORLD) VEG = null;

  terrainFinish();
  if (!WORLD) volcGen();                           // (v102) a new map's volcanoes, shaped into the land
}
// the layers worked out from the biomes: distance from land (ocean shading) and landmass ids
function terrainFinish() {
  // distance from land (or the ice wall), for ocean shading
  oceanDist.fill(255);
  const q = [];
  for (let i = 0; i < N; i++) if (biome[i] !== OCEAN && biome[i] !== VOID) { oceanDist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % W, y = (i / W) | 0, d = oceanDist[i];
    if (d >= 20) continue;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (oceanDist[n] > d + 1) { oceanDist[n] = d + 1; q.push(n); }
    }
  }

  // landmass ids (rail can only link stations on the same landmass)
  let lm = 0;
  for (let s0 = 0; s0 < N; s0++) {
    if (!isLand(s0) || landmass[s0] >= 0) continue;
    const stack = [s0]; landmass[s0] = lm;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny)) continue;
        const n = idx(nx, ny);
        if (isLand(n) && landmass[n] < 0) { landmass[n] = lm; stack.push(n); }
      }
    }
    lm++;
  }
  lgMemo.clear();                                  // land groups worked out before are void now
}

// Spawn on open grassland near the middle of the disk: search the central 35% of the
// radius first, and only widen the search if nothing good is found there.
function chooseSpawn() {
  let best = null, bestScore = -1;
  for (const frac of [0.35, 0.55, 0.8]) {
    for (let t = 0; t < 4000; t++) {
      const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * DISK.R * frac;
      const x = Math.round(DISK.cx + Math.cos(a) * r), y = Math.round(DISK.cy + Math.sin(a) * r);
      if (x < 14 || y < 14 || x >= W - 14 || y >= H - 14 || biome[idx(x, y)] !== GRASS) continue;
      let grass = 0, tot = 0;
      for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) {
        if (dx * dx + dy * dy > 144) continue;
        tot++; if (biome[idx(x + dx, y + dy)] === GRASS) grass++;
      }
      // mostly "how much grass around", with a small nudge toward the exact centre
      const score = grass / tot - (r / DISK.R) * 0.05 - (VEG && VEG_HARSH[VEG[idx(x, y)]] ? 0.3 : 0) - (VGEN.some(V => Math.hypot(V.cx - x, V.cy - y) < V.R * 2.6 + 6) ? 0.5 : 0);   // (not at a volcano's foot)   // (new maps: a temperate or savanna start)
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    if (bestScore > 0.85) break;
  }
  if (DUMB_NEW) return chooseSpawnAnywhere() || best;
  return best;
}
// (1.58, owner: "start in a random part of the globe instead of always spawning in the middle") a good grassy spot anywhere
// on the disk, picked at random among the good ones (its own random numbers, so the rest of the map is made as before)
function chooseSpawnAnywhere() {
  const r = mulberry32(Math.floor(hash2(SEED, 5, 7771) * 4294967296)), good = [];
  let best = null, bestScore = -1;
  for (let t = 0; t < 6000; t++) {
    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * DISK.R * 0.85;
    const x = Math.round(DISK.cx + Math.cos(a) * rr), y = Math.round(DISK.cy + Math.sin(a) * rr);
    if (x < 30 || y < 30 || x >= W - 30 || y >= H - 30 || biome[idx(x, y)] !== GRASS) continue;
    let grass = 0, tot = 0;
    for (let dy = -12; dy <= 12; dy += 2) for (let dx = -12; dx <= 12; dx += 2) { if (dx * dx + dy * dy > 144) continue; tot++; if (biome[idx(x + dx, y + dy)] === GRASS) grass++; }
    const score = grass / tot - (VEG && VEG_HARSH[VEG[idx(x, y)]] ? 0.3 : 0) - (VGEN.some(V => Math.hypot(V.cx - x, V.cy - y) < V.R * 2.6 + 6) ? 0.5 : 0);
    if (score > 0.85) good.push({ x, y });
    if (score > bestScore) { bestScore = score; best = { x, y }; }
  }
  return good.length ? good[(r() * good.length) | 0] : best;
}

function growBlob(sx, sy, n, ok) {
  let start = -1;
  for (let r = 0; r < 6 && start < 0; r++)          // nudge to a valid start tile
    for (let dy = -r; dy <= r && start < 0; dy++) for (let dx = -r; dx <= r && start < 0; dx++) {
      if (inb(sx + dx, sy + dy) && ok(idx(sx + dx, sy + dy))) start = idx(sx + dx, sy + dy);
    }
  if (start < 0) return null;
  const tiles = [start], inSet = new Set([start]), front = [start];
  let guard = n * 60;
  while (tiles.length < n && front.length && guard-- > 0) {
    const k = (rng() * front.length) | 0, t = front[k];
    const [dx, dy] = DIRS4[(rng() * 4) | 0];
    const nx = (t % W) + dx, ny = ((t / W) | 0) + dy;
    if (inb(nx, ny)) {
      const ni = idx(nx, ny);
      if (!inSet.has(ni) && ok(ni)) { inSet.add(ni); tiles.push(ni); front.push(ni); continue; }
    }
    if (rng() < 0.2) front.splice(k, 1);
  }
  return tiles;
}

function addDeposit(type, tiles) {
  if (!tiles || tiles.length < 4) return;
  const id = deposits.length;
  let sx = 0, sy = 0;
  for (const t of tiles) { depositOf[t] = id; sx += t % W; sy += (t / W) | 0; }
  deposits.push({ type, tiles, cx: sx / tiles.length, cy: sy / tiles.length });
}

// hidden oil (before Petroleum) is just plain land to the player
const oilKnown = () => game.research.done.has('petroleum');
const uraniumKnown = () => game.research.done.has('fission');
const techKnown = () => game.research.done.has('electronics');   // silicon and cobalt: recognised once you know electronics
const resKnown = r => r !== 'rfuel' && r !== 'water' && (r !== 'oil' || oilKnown()) && (r !== 'uranium' || uraniumKnown()) && (!['silicon', 'cobalt', 'chips', 'batteries'].includes(r) || techKnown());
const depVisible = d => d >= 0 && (deposits[d].type !== 'oil' || oilKnown()) && (deposits[d].type !== 'uranium' || uraniumKnown()) && (!['silicon', 'cobalt'].includes(deposits[d].type) || techKnown());
const hasDep = i => depVisible(depositOf[i]);
const isField = i => depositOf[i] >= 0 && deposits[depositOf[i]].type === 'wheat';

// ---------- wheat fields: a farm turns the plain land around it into fields ----------
// a new farm's fields: the plain land around it turns to wheat one tile at a time, in no particular order
// (the very first farms of a game or a colony are sown at once, so nobody starts hungry)
// (1.64) a farm upgraded to a mega farm keeps its fields and sows the rest of its square the same way
function sowFields(i, now = false) {
  const b = buildingAt(i), side = sideOf(i), tiles = [];
  if (!b) return;
  const more = b.field != null;
  if (more && !(sqOf(b.type) && deposits[b.field])) return;
  eachInOffs(i, fieldOffs(b.type), t => {
    if (t === i || depositOf[t] >= 0 || building[t] || !isLand(t) || biome[t] === MOUNTAIN || biome[t] === POLAR || sideOf(t) !== side || !vegSowable(t)) return;   // (tundra: too cold for wheat)
    if (WORLD && biome[t] !== GRASS) return;       // off home, wheat grows only on land the terraformers have turned green
    tiles.push(t);
  });
  if (more) {
    for (let k = tiles.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [tiles[k], tiles[j]] = [tiles[j], tiles[k]]; }
    if (tiles.length) { b.toSow = tiles.concat(b.toSow || []); b.sowT = 0; }
    return;
  }
  b.field = deposits.length;
  if (!now) {
    for (let k = tiles.length - 1; k > 0; k--) { const j = (Math.random() * (k + 1)) | 0; [tiles[k], tiles[j]] = [tiles[j], tiles[k]]; }
    b.toSow = tiles.slice(); b.sowT = 0;
    deposits.push({ type: 'wheat', tiles: [], cx: i % W, cy: (i / W) | 0, farm: i });
    return;
  }
  deposits.push({ type: 'wheat', tiles, cx: i % W, cy: (i / W) | 0, farm: i });
  for (const t of tiles) { depositOf[t] = b.field; repaintTile(t); }
  game.bldDirty = true;
}
const SOW_EVERY = 1.2;                             // seconds between one field and the next
const DESERT_WHEAT = { sow: 3, harvest: 0.5 };     // owner's rule: desert fields spread far more slowly, and give half the wheat (AI's number: 3x slower)
function stepSowing(dt) {
  for (const b of game.buildings) {
    if (!b.toSow || !b.toSow.length || b.field == null || !deposits[b.field]) continue;
    const nx = b.toSow[b.toSow.length - 1];
    if ((b.sowT = (b.sowT || 0) + dt) < SOW_EVERY * (biome[nx] === DESERT ? DESERT_WHEAT.sow : 1) * (VEG && !WORLD ? VEG_SOW[VEG[nx]] : 1) / sowSeason(b)) continue;   // desert takes far longer to sow (forest to clear, too); spring is quicker, winter slow
    b.sowT = 0;
    const side = sideOf(b.i);
    while (b.toSow.length) {
      const t = b.toSow.pop();
      if (depositOf[t] >= 0 || building[t] || sideOf(t) !== side) continue;   // something else took that tile meanwhile
      deposits[b.field].tiles.push(t); depositOf[t] = b.field; repaintTile(t);
      game.bldDirty = true;
      break;
    }
    if (!b.toSow.length) b.toSow = null;
  }
}
function unsowFields(b) {
  if (b.field == null || !deposits[b.field]) return;
  for (const t of deposits[b.field].tiles) if (depositOf[t] === b.field) { depositOf[t] = -1; repaintTile(t); }
  deposits[b.field].tiles = [];
  b.field = null;
}

function generateWorld() {
  generateTerrain();
  spawn = chooseSpawn();
  const d2 = i => ((i % W) - spawn.x) ** 2 + (((i / W) | 0) - spawn.y) ** 2;
  const R = CFG.startRadius;

  // your first settlement: the grass tile closest to the spawn point
  let capD = Infinity;
  capitalTile = idx(spawn.x, spawn.y);
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const i = idx(spawn.x + dx, spawn.y + dy);
    if (biome[i] === GRASS && dx * dx + dy * dy < capD) { capD = dx * dx + dy * dy; capitalTile = i; }
  }
  const reserved = new Set([capitalTile]);

  // guaranteed starting forest + stone, fully inside the start circle
  const okStart = i => biome[i] === GRASS && depositOf[i] < 0 && !reserved.has(i) && d2(i) <= (R - 1) ** 2;
  const startDeps = [deposits.length];
  addDeposit('forest', growBlob(spawn.x - 5, spawn.y - 1, 18, okStart));
  startDeps.push(deposits.length);
  addDeposit('stone', growBlob(spawn.x + 5, spawn.y + 2, 12, okStart));

  // scattered deposits; iron only in mountains/desert and never near the start
  const specs = [
    { type: 'forest', ok: (b, i) => b === GRASS && (!VEG || i == null || VEG_FOREST[VEG[i]] || hash2(i, 7, SEED) < 0.3), count: game.landTiles / 650 * (VEG ? 1.2 : 1), min: 14, max: 34, minDist: R + 4 },   // (new maps: mostly in the forests)
    { type: 'stone', ok: b => b === GRASS || b === MOUNTAIN, count: game.landTiles / 1700, min: 8, max: 16, minDist: R + 4 },
    { type: 'iron', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles / 1400, min: 8, max: 16, minDist: 40 },
    { type: 'gold', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles * CFG.gold.count, min: 5, max: 10, minDist: 30 },
    { type: 'oil', ok: b => b === DESERT || b === GRASS, count: game.landTiles * CFG.oil.count, min: 8, max: 18, minDist: 45 },
    { type: 'uranium', ok: b => b === MOUNTAIN || b === DESERT, count: game.landTiles * CFG.uranium.count, min: 4, max: 9, minDist: 60 },
    // silicon (quartz sand) and cobalt are rare at home: a few small deposits, if any. Other worlds have far more.
    { type: 'silicon', ok: b => b === DESERT || b === GRASS, count: game.landTiles * CFG.rare.home * (0.4 + hash2(SEED, 3, 71) * 1.2), min: 2, max: 6, minDist: 50, rare: true },
    { type: 'cobalt', ok: b => b === MOUNTAIN, count: game.landTiles * CFG.rare.home * (0.3 + hash2(SEED, 5, 73) * 1.1), min: 2, max: 5, minDist: 50, rare: true },
  ];
  // the rare ones come last, on a dice of their own, so older maps (and saves) come out exactly as before
  const mainRng = rng;
  for (const sp of specs) {
    if (sp.rare && rng === mainRng) rng = mulberry32((SEED * 977 + 31) >>> 0);
    sp.count*=worldOptions.resources==='rich'?1.4:worldOptions.resources==='scarce'?0.7:1;
    let made = 0, tries = 0;
    while (made < sp.count && tries++ < sp.count * 30) {
      const i = (rng() * N) | 0;
      if (!sp.ok(biome[i], i) || depositOf[i] >= 0 || d2(i) < sp.minDist ** 2) continue;
      const size = sp.min + ((rng() * (sp.max - sp.min)) | 0);
      const ok = j => sp.ok(biome[j], j) && depositOf[j] < 0 && d2(j) > (R + 3) ** 2;
      const before = deposits.length;
      addDeposit(sp.type, growBlob(i % W, (i / W) | 0, size, ok));
      if (deposits.length > before) made++;
    }
  }
  rng = mainRng;
  volcDeposits();                                  // (v102) the volcanoes' own stone, iron and gold; nothing on their slopes

  // your home country: claim the start circle, place the first settlement
  const home = newCountry({ res: { ...CFG.startResources } });
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R) continue;
    const x = spawn.x + dx, y = spawn.y + dy;
    if (inb(x, y) && biome[idx(x, y)] !== OCEAN) claim(idx(x, y), home.id);
  }
  placeBuilding(capitalTile, 'settlement');
  spawnNations();
  for (const id of startDeps) {
    const d = deposits[id];
    if (!d) continue;
    const mid = t => (t % W - d.cx) ** 2 + (((t / W) | 0) - d.cy) ** 2;   // the middle of the deposit, so its reach covers it
    const t = d.tiles.reduce((a, b) => (mid(a) <= mid(b) ? a : b));
    if (owner[t]) placeBuilding(t, d.type === 'forest' ? 'cabin' : 'camp');
  }
  // and a farm, on clear land a few tiles from the settlement, so your first people have something to eat
  let farmAt = -1, fd = Infinity;
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
    const i = idx(spawn.x + dx, spawn.y + dy), d = Math.abs(dx * dx + dy * dy - 16);
    if (owner[i] && biome[i] === GRASS && depositOf[i] < 0 && !building[i] && d < fd) { fd = d; farmAt = i; }
  }
  if (farmAt >= 0) { placeBuilding(farmAt, 'farm'); sowFields(farmAt, true); }
  recomputeNetwork();
  home.people = Math.min(CFG.startPeople, home.cap);
  game.started = true;
  murderStart();
  game.population = game.peakPop = home.people;
}
