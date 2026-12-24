'use strict';
// Game Trial · js/29-climate.js · Climate, seasons, weather, disasters and events.
// Part 29 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- climate, seasons, weather, natural disasters and events (2026-12-02) ----------
// The owner: climate scientifically accurate and in bands by latitude (the poles at the top and bottom of the map, the
// equator across the middle; biomes may be added); every world its own climate, weather and disasters, true to it;
// seasons of 8 minutes that are a real force to plan for; volcanoes and meteors may destroy buildings, the rest only
// damage them; meteors hit the Moon too and leave a crater; no disasters on Peaceful; plague and winter heating left
// for later. Only maps made from now on get the new biomes (answer 1b); deserts follow the real rules, with some left
// to chance (2b). The design, with the science: weather.html. Numbers are the AI's unless said.
// - Climate: each world's latitude (0 at the middle row, 90 at the top and bottom), seasons from its tilt (the top and
//   bottom halves have opposite seasons), a year as long as its orbit's (Aries' nearly twice Earth's), its air.
// - Weather: a few weather systems per world at a time, made from the map's seed and the clock (so both players of a
//   multiplayer game see the same ones, and a reload brings back the same skies), read through a coarse map.
// - Disasters: rolled by the game (the host's in multiplayer), saved; each with a warning, a counter and a picture.
// - Damage: a damaged building stops working and becomes a small construction site (10% of its price in stone and wood,
//   carried by your haulers); settlements are hurt as by shelling and mend. Destroyed buildings are gone.
// =====================================================================================================
const CLIM = {
  season: 480,                     // seconds a season lasts on your home world (owner: 8 minutes)
  slot: 12,                        // each world may form a weather system every 12 s
  cell: 16,                        // the weather's effects are read from a coarse map, one value per 16 x 16 tiles
  grace: 1200,                     // no disasters in a new game's first 20 minutes
  every: 1050,                     // a disaster somewhere on your worlds on average every 15 to 20 minutes
  evEvery: [480, 720],             // an event every 8 to 12 minutes
  repair: 0.1,                     // a repair costs a tenth of the building's price, in stone and wood
  year2: 3840,                     // two years (volcanic soil, a forest burnt down) = 8 seasons
};
// every world's climate: its tilt (seasons), its year against Earth's, its air
const CLIMW = {
  home: { tilt: 23.4, year: 1, air: 'earth' },
  moon: { tilt: 1.5, year: 0, air: 'none' },      // no seasons to speak of, no weather
  aries: { tilt: 25, year: 1.88, air: 'thin' },   // like Mars: thin, dry, cold, a long year
};
const climOf = (w = WORLD) => CLIMW[(WORLDS[w] || WORLDS[0]).key] || CLIMW.home;
// the climate's own state, saved with your home world: when its clock started, disasters, changes to the land, events
let CL = { t0: 0, dis: [], next: 0, evNext: 0, landEd: [], craters: [], deps: [], fx: [], seq: 0, warned: {} };
const climT = () => game.time - (CL.t0 || 0);
// latitude of row y (0 at the middle row, 90 at the top and bottom), north = the top half
const latOf = y => Math.min(90, Math.abs(y + 0.5 - DISK.cy) / DISK.R * 90);
const isNorth = y => y + 0.5 < DISK.cy;
// the bands of a world that spins (Earth, Aries)
const BANDS = ['Equatorial', 'Tropical', 'Dry belt', 'Temperate', 'Subarctic', 'Polar'];
const bandOf = lat => (lat < 10 ? 0 : lat < 23 ? 1 : lat < 35 ? 2 : lat < 55 ? 3 : lat < 66 ? 4 : 5);
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'], SEASON_ICON = ['🌱', '☀', '🍂', '❄'];
// where the year stands on world w for the top half (0..1: spring from 0, summer from 0.25...); null: no seasons
function seasonPhase(w = WORLD, t = climT()) {
  const P = climOf(w);
  if (!P.year) return null;
  const ph = t / (CLIM.season * 4 * P.year);
  return ph - Math.floor(ph);
}
// the season in the half of world w that row y lies in: 0 spring, 1 summer, 2 autumn, 3 winter (null: none)
function seasonAt(y, w = WORLD, t) {
  const ph = seasonPhase(w, t);
  if (ph == null) return null;
  const p = isNorth(y) ? ph : (ph + 0.5) % 1;
  return Math.floor(p * 4) % 4;
}
// how warm that half is: +1 the height of summer, -1 the depth of winter
function warmthAt(y, w = WORLD, t) {
  const ph = seasonPhase(w, t);
  if (ph == null) return 0;
  const p = isNorth(y) ? ph : (ph + 0.5) % 1;
  return Math.cos((p - 0.375) * Math.PI * 2);
}
// seconds left in the season that row y is in
function seasonLeft(y, w = WORLD) {
  const P = climOf(w), ph = seasonPhase(w);
  if (ph == null) return 0;
  const p = isNorth(y) ? ph : (ph + 0.5) % 1, len = CLIM.season * P.year;
  return (0.25 - (p % 0.25)) * 4 * len;
}
// the snow line (latitude snow reaches down to) in that half: down to about 38° in the depth of an Earth winter;
// Aries' carbon-dioxide frost reaches about 50°; no snow on the Moon
function snowLat(y, w = WORLD) {
  const P = climOf(w);
  if (!P.year) return 99;
  const c = Math.max(0, -warmthAt(y, w));
  return P.air === 'thin' ? 70 - 20 * c : 70 - 32 * Math.pow(c, 0.8);
}
const SNOW_BAND = 6;                               // the soft edge of the snow, in degrees

// ---------- biomes (home, maps made from now on) ----------
// inside grassland: 0 plain grass, 1 rainforest, 2 savanna, 3 temperate forest, 4 taiga, 5 tundra, 6 dry scrub
const VEG_NAME = ['Grassland', 'Rainforest', 'Savanna', 'Temperate forest', 'Taiga', 'Tundra', 'Dry scrub'];
const VEG_FOREST = [false, true, false, true, true, false, false];
const VEG_HARSH = [false, true, false, false, true, true, false];   // not a good place to start
const VEG_WHEAT = [1, 1.1, 1, 0.9, 0.75, 0, 0.8];   // wheat grown there (tundra: none)
const VEG_SPEED = [1, 0.8, 1, 0.95, 0.9, 0.9, 1];   // off the road, through it
const VEG_SOW = [1, 1.5, 1, 1.2, 1.2, 1, 1];        // clearing it for fields takes longer
const VEG_COL = [null, [[58, 118, 54], [76, 138, 62]], [[198, 190, 112], [178, 176, 98]], [[96, 146, 76], [112, 160, 86]], [[78, 112, 86], [96, 128, 98]],
  [[178, 184, 162], [156, 168, 150]], [[192, 182, 124], [174, 168, 112]]];
const vegAt = i => (VEG && !WORLD ? VEG[i] : 0);
// where deserts form, as on Earth: in the dry belts round 20–35° (where the air that rose at the equator comes down
// dry), deep inside continents, and in the rain shadow behind mountains (on the side away from the wind); the moisture
// noise keeps a part of it to chance (owner, 2b). The driest share of the land (as many deserts as before) is desert.
function climDryness(inside, polar) {
  const D = new Float32Array(N), dist = new Uint16Array(N).fill(65535), q = [];
  for (let i = 0; i < N; i++) if (inside[i] && elev[i] <= seaLevel && !polar[i]) { dist[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) {             // how far inland each tile lies (up to 80 tiles)
    const i = q[h], x = i % W, y = (i / W) | 0, d = dist[i];
    if (d >= 80) continue;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (inside[n] && dist[n] > d + 1) { dist[n] = d + 1; q.push(n); }
    }
  }
  const shadow = new Float32Array(N);
  for (let y = 0; y < H; y++) {                    // the rain shadow: along the wind, mountains wring the air dry
    const lat = latOf(y), fromEast = lat < 30 || lat > 60;   // trade winds and polar winds from the east, westerlies from the west
    let s = 0;
    for (let k = 0; k < W; k++) {
      const x = fromEast ? W - 1 - k : k, i = idx(x, y);
      if (!inside[i]) { s = 0; continue; }
      if (elev[i] <= seaLevel) s *= 0.9;           // over the sea the air takes up water again
      else if (elev[i] >= mtnLevel) s = Math.min(1, s + 0.08);
      else s *= 0.985;
      shadow[i] = s;
    }
  }
  const vals = [];
  for (let i = 0; i < N; i++) {
    if (!inside[i] || polar[i] || elev[i] <= seaLevel || elev[i] >= mtnLevel) continue;
    const lat = latOf((i / W) | 0);
    const belt = Math.exp(-(((lat - 27) / 9) ** 2)) - (lat < 12 ? 0.6 * (1 - lat / 12) : 0) - (lat > 48 ? Math.min(0.6, (lat - 48) / 20) : 0);
    D[i] = belt + 0.35 * Math.min(1, (dist[i] === 65535 ? 80 : dist[i]) / 60) + 0.45 * shadow[i] + 0.9 * (0.5 - moist[i]);
    vals.push(D[i]);
  }
  vals.sort((a, b) => a - b);
  return { D, cut: vals.length ? vals[Math.min(vals.length - 1, Math.floor(vals.length * (1 - CFG.desertShare)))] : 9 };
}
// the biome inside each stretch of grassland, by latitude (wandering a few degrees), moisture and how dry it lies
function climVegetation(D, cut) {
  VEG = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    if (biome[i] !== GRASS) continue;
    const x = i % W, y = (i / W) | 0, lat = latOf(y) + (fbm(x / 60, y / 60, SEED + 313, 3) - 0.5) * 9, dry = D[i] > cut - 0.25;
    VEG[i] = lat < 10 ? (dry ? 2 : 1) : lat < 23 ? (dry ? 6 : moist[i] > 0.62 ? 1 : 2) : lat < 35 ? (dry ? 6 : 2) : lat < 55 ? (moist[i] > 0.56 ? 3 : dry ? 6 : 0) : lat < 66 ? 4 : 5;
  }
}
// the colour of grassland of a biome
function vegColor(v, i, h) {
  const P = VEG_COL[v];
  return P ? mix(P[0], P[1], clamp(h + (detail[i] - 0.5) * 0.6, 0, 1)) : null;
}
// land the climate has changed (home only): 1 cooled lava, 2 burnt forest, 3 crater floor
let SCAR = null, scarN = 0;
const SCAR_COL = [null, [[52, 48, 48], [80, 72, 70]], [[58, 52, 40], [88, 78, 58]], [[64, 58, 48], [104, 92, 72]],   // 3: a rift valley a quake dropped (v97)
  [[14, 12, 12], [34, 30, 28]],                    // 4: a hydrogen bomb's crater, blackened at its heart (2026-12-16, owner)
  [[92, 104, 72], [120, 132, 92]],                 // 5: an atom bomb's crater, lighter, with a green tinge (owner)
  [[34, 30, 28], [58, 52, 46]],                    // 6: a hydrogen bomb's crater, charred, further out
  [[64, 58, 50], [92, 84, 72]],                    // 7: a hydrogen bomb's crater, scorched, at the rim
  [[118, 126, 90], [146, 152, 110]]];              // 8: an atom bomb's crater, its pale green rim
// the trees a nuclear blast stripped, and when each grows back (the burnt forests of fires are SCAR 2)
let TREEOFF = null;
const treeBare = i => !!SCAR && (SCAR[i] === 2 || (!!TREEOFF && (TREEOFF.get(i) || 0) > game.time));
// wheat lost or gained on a tile of a biome, the lie of the land: fields are sown only where wheat can grow
const vegSowable = t => !VEG || WORLD || VEG[t] !== 5;

// ---------- weather ----------
// Each kind: where and when it forms (as in reality), its size (tiles across), how long it lasts (s), its speed (tiles/s)
// and what it does where it lies (multipliers): off = haulers and troops off the road, on = on the road, farm = wheat,
// air = planes (jets fly above thunderstorms and fog: airJ), sea = boats. sev: it can do damage (a disaster: never on
// Peaceful, never in a new game's first 20 minutes).
const WX = {
  rain:     { name: 'Rain', icon: '🌧', r: [45, 100], life: [150, 280], v: 0.9, off: 0.9, farm: 1.2, sea: 0.9 },
  storm:    { name: 'Thunderstorm', icon: '⛈', r: [22, 40], life: [70, 140], v: 0.7, off: 0.85, farm: 1.1, air: 0.6, airJ: 1, sea: 0.7 },
  hurricane:{ name: 'Hurricane', icon: '🌀', r: [55, 85], life: [260, 380], v: 0.75, off: 0.6, on: 0.8, farm: 0.9, air: 0.3, airJ: 0.3, sea: 0.3, sev: true },
  tornado:  { name: 'Tornado', icon: '🌪', r: [7, 11], life: [45, 80], v: 2, off: 0.7, on: 0.8, sev: true },
  snow:     { name: 'Snow', icon: '🌨', r: [45, 90], life: [150, 260], v: 0.8, off: 0.75, on: 0.92 },
  blizzard: { name: 'Blizzard', icon: '❄', r: [35, 65], life: [90, 160], v: 1, off: 0.5, on: 0.5, air: 0.05, airJ: 0.05, sev: true },
  fog:      { name: 'Fog', icon: '🌫', r: [28, 55], life: [90, 170], v: 0.25, air: 0.8, airJ: 0.9, sea: 0.85 },
  heat:     { name: 'Heatwave', icon: '🔥', r: [70, 120], life: [200, 320], v: 0.3, farm: 0.8 },
  sand:     { name: 'Sandstorm', icon: '🏜', r: [30, 60], life: [90, 160], v: 1.1, off: 0.6, on: 0.6, air: 0.7, airJ: 0.85 },
  monsoon:  { name: 'Monsoon rains', icon: '🌧', r: [80, 130], life: [220, 340], v: 0.4, off: 0.85, farm: 1.2, sea: 0.85 },
  devil:    { name: 'Dust devil', icon: '🌪', r: [4, 8], life: [30, 60], v: 1.6, off: 0.9 },
  dust:     { name: 'Dust storm', icon: '🟤', r: [60, 120], life: [180, 300], v: 0.8, off: 0.6, on: 0.7, farm: 0.85 },
  frost:    { name: 'Carbon-dioxide frost', icon: '❄', r: [40, 70], life: [150, 240], v: 0.3, off: 0.9 },
};
const WX_MAXLIFE = 380;
// how likely a system is to form each slot, by world (the Moon has no weather)
const WX_SPAWN = { home: 0.6, aries: 0.4, moon: 0 };
// the weather system formed on world w in slot k, or none: the same for everyone, worked out from the seed alone
// (where it forms, and what forms there, depends on the land, the band and the season it forms in)
function wxMake(w, k) {
  const P = climOf(w), h = n => hash2(k, w * 7919 + n * 104729, SEED + 4242);
  if (!(h(0) < (WX_SPAWN[(WORLDS[w] || {}).key] || 0))) return null;
  const a = h(1) * Math.PI * 2, d = Math.sqrt(h(2)) * DISK.R * 0.92, x = DISK.cx + Math.cos(a) * d, y = DISK.cy + Math.sin(a) * d;
  const i = idx(Math.floor(x), Math.floor(y)), bi = biome[i];
  if (bi === VOID || bi === ICE) return null;
  const t0 = k * CLIM.slot, lat = latOf(y), s = seasonAt(y, w, t0), warm = warmthAt(y, w, t0), land = isLand(i) && bi !== POLAR, sea = bi === OCEAN;
  const C = [];                                    // [kind, weight]
  if (P.air === 'earth' || (P.air === 'thin' && terraFrac(w) > 0.4)) {   // Earth, or Aries once terraformed far enough
    if (lat >= 33 && lat < 70) C.push([warm < -0.3 && lat > 42 ? 'snow' : 'rain', s === 2 || s === 3 ? 4.5 : 3]);
    if (land && ((lat < 10) || (lat < 55 && warm > 0.2))) C.push(['storm', lat < 10 ? 2.5 : 2]);
    if (sea && lat >= 8 && lat < 22 && warm > 0.3 && (s === 1 || s === 2)) C.push(['hurricane', 1.4]);
    if (land && bi === GRASS && lat >= 33 && lat < 50 && s === 0) C.push(['tornado', 0.7]);
    if (land && lat > 48 && warm < -0.4) C.push(['blizzard', 1.4]);
    if (lat > 28 && lat < 62 && (s === 2 || s === 3) && (sea || oceanNear(i))) C.push(['fog', 1]);
    if (land && lat > 15 && lat < 50 && warm > 0.55) C.push(['heat', 0.9]);
    if (land && bi === DESERT) C.push(['sand', s === 0 ? 2.5 : 1.2]);
    if (lat >= 8 && lat < 26 && warm > 0.2) C.push(['monsoon', 1.6]);
  } else if (P.air === 'thin') {                   // Aries: dust and frost, no rain
    if (land) C.push(['devil', warm > 0 ? 3 : 1]);
    C.push(['dust', !isNorth(y) && warm > 0.3 ? 2 : 0.8]);
    if (lat > 48 && warm < -0.2) C.push(['frost', 1.3]);
  }
  if (!C.length) return null;
  let tot = 0; for (const c of C) tot += c[1];
  let r = h(3) * tot, type = C[0][0];
  for (const c of C) { r -= c[1]; if (r <= 0) { type = c[0]; break; } }
  const T = WX[type], fromEast = lat < 30 || lat > 60, sp = T.v * (0.7 + h(6) * 0.6);
  return { k, w, type, x0: x, y0: y, t0, life: T.life[0] + h(4) * (T.life[1] - T.life[0]), r: T.r[0] + h(5) * (T.r[1] - T.r[0]),
    vx: (fromEast ? -1 : 1) * sp, vy: (h(7) - 0.5) * sp * 0.5, north: isNorth(y), seed: h(9) };
}
const oceanNear = i => { const x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (inb(x + dx, y + dy) && biome[idx(x + dx, y + dy)] === OCEAN) return true; return false; };
const terraFrac = w => { if (!w) return 1; const P = planetTerra[w]; return P && P.done ? 1 : P && P.start ? clamp(1 - (P.desert || P.start) / P.start, 0, 1) : 0; };
// where a system is now, and how strong (it builds up, then dies away; a hurricane curves away from the equator and
// weakens over land)
function wxNow(s, t) {
  const age = t - s.t0, T = WX[s.type];
  let x = s.x0 + s.vx * age, y = s.y0 + s.vy * age;
  if (s.type === 'hurricane') { x = s.x0 + s.vx * age * Math.max(0.2, 1 - age / s.life); y = s.y0 + (s.north ? -1 : 1) * 0.0022 * age * age; }   // west, then curving poleward
  let str = Math.min(1, age / (s.life * 0.2), (s.life - age) / (s.life * 0.25));
  const i = inb(Math.floor(x), Math.floor(y)) ? idx(Math.floor(x), Math.floor(y)) : -1;
  if (s.type === 'hurricane' && i >= 0 && biome[i] !== OCEAN) str *= 0.6;
  if (i < 0 || biome[i] === VOID) str = 0;
  return { x, y, str: Math.max(0, str), r: s.r * (T.sev ? 1 : 0.7 + 0.3 * Math.min(1, age / (s.life * 0.3))) };
}
// the weather of each world: its systems (made as their slots come round) and the coarse map of what they do
const WXS = {};                                    // world -> { last slot looked at, systems }
const WXG = {};                                    // world -> the coarse map: { gw, gh, off, on, farm, air, airJ, sea, rain }
function wxStepWorld(w) {
  const S = WXS[w] || (WXS[w] = { k: -1, list: [] }), t = climT(), kNow = Math.floor(t / CLIM.slot);
  let k0 = S.k < 0 ? kNow - Math.ceil(WX_MAXLIFE / CLIM.slot) : Math.max(S.k + 1, kNow - Math.ceil(WX_MAXLIFE / CLIM.slot));   // (the first look: the skies as they already are)
  if (kNow - k0 > 80) k0 = kNow - 80;
  for (let k = k0; k <= kNow; k++) { const s = wxMake(w, k); if (s) S.list.push(s); }
  S.k = kNow;
  S.list = S.list.filter(s => t - s.t0 < s.life && t >= s.t0);
  // the coarse map: the season's snow and mud first, then every system
  const cs = CLIM.cell, gw = Math.ceil(W / cs), gh = Math.ceil(H / cs), n = gw * gh;
  let G = WXG[w];
  if (!G || G.gw !== gw) G = WXG[w] = { gw, gh, off: new Float32Array(n), on: new Float32Array(n), farm: new Float32Array(n), air: new Float32Array(n), airJ: new Float32Array(n), sea: new Float32Array(n), rain: new Uint8Array(n), any: false };
  G.off.fill(1); G.on.fill(1); G.farm.fill(1); G.air.fill(1); G.airJ.fill(1); G.sea.fill(1); G.rain.fill(0);
  const P = climOf(w);
  if (P.year) for (let gy = 0; gy < gh; gy++) {
    const y = gy * cs + cs / 2, lat = latOf(y), sl = snowLat(y, w), s = seasonAt(y, w), b = bandOf(lat);
    const off = lat > sl ? (P.air === 'thin' ? 0.9 : 0.7) : s === 0 && b >= 3 && b <= 4 && P.air === 'earth' ? 0.85 : 1;   // snow underfoot; the spring thaw's mud
    const on = lat > sl && P.air === 'earth' ? 0.95 : 1;
    if (off < 1 || on < 1) for (let gx = 0; gx < gw; gx++) { G.off[gy * gw + gx] = off; G.on[gy * gw + gx] = on; }
  }
  for (const d of CL.dis) if (d.k === 'gdust' && d.w === w && d.st === 'on') { for (let c = 0; c < n; c++) { G.off[c] *= 0.6; G.on[c] *= 0.6; G.air[c] *= 0.5; G.airJ[c] *= 0.6; G.farm[c] *= 0.8; } }
  G.any = false;
  for (const s of S.list) {
    const T = WX[s.type], p = wxNow(s, t);
    s.p = p;
    if (p.str <= 0.02) continue;
    G.any = true;
    const R = p.r * 0.5, c0 = Math.max(0, Math.floor((p.x - R) / cs)), c1 = Math.min(gw - 1, Math.floor((p.x + R) / cs));
    const r0 = Math.max(0, Math.floor((p.y - R) / cs)), r1 = Math.min(gh - 1, Math.floor((p.y + R) / cs));
    for (let gy = r0; gy <= r1; gy++) for (let gx = c0; gx <= c1; gx++) {
      const dd = Math.hypot(gx * cs + cs / 2 - p.x, gy * cs + cs / 2 - p.y) / R;
      if (dd > 1) continue;
      const f = p.str * (1 - dd * dd * 0.6), c = gy * gw + gx, mixK = (k, v) => k * (1 - f + f * v);
      if (T.off) G.off[c] = mixK(G.off[c], T.off);
      if (T.on) G.on[c] = mixK(G.on[c], T.on);
      if (T.farm) G.farm[c] = mixK(G.farm[c], T.farm);
      if (T.air) G.air[c] = mixK(G.air[c], T.air);
      if (T.airJ) G.airJ[c] = mixK(G.airJ[c], T.airJ);
      if (T.sea) G.sea[c] = mixK(G.sea[c], T.sea);
      if (s.type === 'rain' || s.type === 'storm' || s.type === 'monsoon' || s.type === 'hurricane' || s.type === 'snow') G.rain[c] = 1;
    }
  }
}
// what the weather and the season do where (x, y) lies on the world in hand, for something moving on or off a road
function envK(px, py, i, onRoad) {
  const G = WXG[WORLD];
  let k = 1;
  if (G) { const c = (py >> 4) * G.gw + (px >> 4); k = onRoad ? G.on[c] : G.off[c]; if (!(k > 0)) k = 1; }
  if (!onRoad && VEG && !WORLD) k *= VEG_SPEED[VEG[i]];
  return k;
}
// the cell under a point of the world in hand
const wxCell = (x, y) => { const G = WXG[WORLD]; return G ? clamp(Math.floor(y) >> 4, 0, G.gh - 1) * G.gw + clamp(Math.floor(x) >> 4, 0, G.gw - 1) : -1; };
// a boat, train or plane on its route: the weather where it is (boats in a storm, planes in fog or a blizzard)
function wxVessel(L, V) {
  const G = WXG[WORLD];
  if (!G || (!G.any && !CL.gdustOn) || V.kind === 'rail') return 1;
  const [x, y] = vehiclePos(L, V), c = wxCell(x, y);
  if (c < 0) return 1;
  return V.kind === 'boat' ? G.sea[c] : V.kind === 'plane' ? (V.tier === 0 ? G.air[c] : G.airJ[c]) : 1;
}
// ports frozen in: a sea route from a port in the subarctic or colder, in that half's winter, without an icebreaker
// (steamships and later break the ice; trains and planes keep running)
function portFrozen(L) {
  if (L.kind !== 'sea' || WORLD) return false;
  for (const t of [L.a, L.b]) { const y = (t / W) | 0; if (latOf(y) >= 55 && seasonAt(y) === 3) return true; }
  return false;
}

// ---------- what the climate does to your farms (worked out every second for each farm) ----------
// wheat by season and band (temperate: spring, summer, harvest-time autumn, winter): the tropics have wet and dry seasons
// instead; the equator is wet all year
const SEASON_WHEAT = [null, null, [1, 1.05, 1, 0.9], [1, 1.15, 1.25, 0.6], [0.8, 1.1, 1, 0.2], [0, 0.6, 0.2, 0]];
function seasonWheat(y, w = WORLD) {
  const s = seasonAt(y, w);
  if (s == null) return 1;
  const b = bandOf(latOf(y));
  if (b === 0) return 1;
  if (b === 1) return warmthAt(y, w) > 0 ? 1.2 : 0.8;   // the rain belt follows the sun: wet in that half's summer
  return SEASON_WHEAT[b][s];
}
// the regions a disaster or an event has touched (ash, rich volcanic soil, drought, floods, a bumper harvest, pests)
function climFxAt(w, x, y, C) {
  let k = 1;
  for (const f of CL.fx) {
    if (f.w !== w || game.time > f.until) continue;
    if (f.c != null ? C && f.c === C.id : Math.hypot(x - f.x, y - f.y) <= f.r) k *= f.farm || 1;
  }
  return k;
}
function climFarm(b, C) {
  const x = b.i % W + 0.5, y = ((b.i / W) | 0) + 0.5;
  let k = seasonWheat(y) * climFxAt(WORLD, x, y, C);
  const c = wxCell(x, y), G = WXG[WORLD];
  if (G && c >= 0) k *= G.farm[c];
  if (b.floodTill && game.time < b.floodTill) k = 0;  // its fields are under water: nothing this season
  if (VEG && !WORLD && b.field != null && deposits[b.field]) {   // the biome its fields lie in
    if (b._vegN !== deposits[b.field].tiles.length) {
      let s = 0; const T = deposits[b.field].tiles;
      for (const t of T) s += VEG_WHEAT[VEG[t]];
      b._vegK = T.length ? s / T.length : 1; b._vegN = T.length;
    }
    k *= b._vegK;
  }
  for (const d of CL.dis) if (d.k === 'drought' && d.w === WORLD && d.st === 'on' && Math.hypot(x - d.x, y - d.y) <= d.r) k *= droughtK(C);
  return k;
}
// a drought halves the harvest; irrigation halves the loss; a C.A.I.S. seeds the clouds and keeps most of it
const droughtK = C => (C && aiOfDomain(C) ? 0.85 : game.research.done.has('irrigation') ? 0.75 : 0.5);

// ---------- the climate's step: every world, once a second ----------
let climTimer = 0;
function climTickAll(dt) {
  if (CUT.on) return;
  if (game.raidX || (game.raiders && game.raiders.length)) onWorld(0, () => ridersTick(dt));   // raiders on the move (js/59)
  climTimer += dt;
  if (climTimer < 1) return;
  const step = climTimer; climTimer = 0;
  const was = WORLD;
  try {
    for (const P of WORLDS) if (!P.id || worldData[P.id]) {
      useWorld(P.id);
      wxStepWorld(P.id);
      for (const b of game.buildings) if (owner[b.i] && CFG.buildings[b.type] && CFG.buildings[b.type].farm) b.climK = climFarm(b, countryAt(b.i));
      for (const L of game.links) L.frozen = portFrozen(L);
      for (const b of game.buildings) if (b.zapped && b.zapped < game.time) { b.zapped = 0; game.bldDirty = true; }   // back on after the lightning
    }
    useWorld(0);
    CL.gdustOn = CL.dis.some(d => d.k === 'gdust' && d.st === 'on');
    if (!mpGuest() || mpRival()) { disStep(step); wxSevere(step); evStep(); raidStep(step); realmStep(step); }   // (1.65) the realm's events
    climFxExpire();
    updateSeason();
  } finally { useWorld(was); }
}
// what the people of a nation reap this season (the same climate for everyone: the owner's equal playing field)
const nationWheat = n => (n.ly != null ? seasonWheat(n.ly, 0) : 1);
// a nation thinking of starting a war waits for spring if winter has set in at its border (less so on harder modes)
const winterWar = n => n.ly != null && seasonAt(n.ly, 0) === 3 && latOf(n.ly) > 30 && Math.random() < (MODE().smart ? 0.4 : 0.7);
// fighting in snow: an attack in winter loses a fifth more and gains ground more slowly (the defenders have the edge)
const winterK = (x, y) => (!WORLD && latOf(y) > snowLat(y) - SNOW_BAND ? 1.2 : 1);

// ---------- natural disasters ----------
// d = { id, k (kind), w (world), x, y, r, at (when it strikes), st ('warn' | 'on' | 'done'), end, ...its own }
// Kinds: volcano (home), quake (every world: earthquake, moonquake, marsquake), tsunami (after a quake under the sea),
// flood (home), fire (home), drought (home), meteor (every world, most often where the air is thin or gone; on the
// Moon sometimes a shower), solar (every world at once), gdust (Aries: a dust storm that covers the planet).
const DIS_NAME = { volcano: 'Volcanic eruption', quake: 'Earthquake', tsunami: 'Tsunami', flood: 'Flood', fire: 'Wildfire', drought: 'Drought',
  meteor: 'Meteor strike', solar: 'Solar storm', gdust: 'Global dust storm' };
const DIS_ICON = { volcano: '🌋', quake: '🌐', tsunami: '🌊', flood: '🌊', fire: '🔥', drought: '🏜', meteor: '☄', solar: '☀', gdust: '🟤' };
// what a disaster can't damage: your hubs and their vessels, settlements (hurt and mended instead), walls, forts and
// bases (their garrisons), computers (the C.A.I.S. runs your territory), the telescope
const NO_DMG = new Set(['settlement', 'port', 'station', 'airport', 'pad', 'lpad', 'fort', 'base', 'computer', 'university', 'rocketfab']);
const quakeName = w => (w === 1 ? 'Moonquake' : w === 2 ? 'Marsquake' : 'Earthquake');
const disOn = () => worldOptions.disasters!=='off' && MODE().war !== false && game.gmode !== 'peaceful';   // owner: no disasters on Peaceful
const shielded = () => game.research.done.has('shielding') || gift('flarechannel');
const solarDown = () => !!(CL.solar && game.time < CL.solar.until && !shielded());
// a building hit: damaged (it stops until your haulers bring a tenth of its price in stone and wood and the builders
// mend it), a settlement hurt (it holds fewer people until it mends, and some of its people are lost)
function climHit(b, how = 0.4) {
  if (!b || b.raze) return null;
  realmHit(b);                                     // (1.65) a hard hit starts the clock on rising from ruin
  if (b.type === 'settlement') {
    const hp = hpOf(b);
    if (owner[b.i]) loseSettlement(b.i, how * 0.25);
    b.dmg = Math.min(hp - 0.5, (b.dmg || 0) + hp * how);
    return 'hurt';
  }
  if (b.site || NO_DMG.has(b.type) || SCOPES.includes(b.type) || !owner[b.i]) return null;
  const C = countryAt(b.i);
  if (!C) return null;
  const price = CFG.buildings[b.type].cost || {}, tot = Object.values(price).reduce((a, v) => a + v, 0);
  const cost = { stone: Math.max(2, Math.ceil(tot * CLIM.repair * 0.6)), wood: Math.max(2, Math.ceil(tot * CLIM.repair * 0.4)) };
  const short = shortfall(cost, C);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= Math.min(n, Math.max(0, C.res[r]));
  b.site = { type: b.type, need: short, country: C.id, plan: null, cost, repair: true };
  if (!Object.keys(short).length) startDelivery(b);
  game.bldDirty = true;
  return 'damaged';
}
// a building destroyed outright (lava, a meteor): gone, nothing back; a settlement takes its people with it
function climWreck(b) {
  if (!b) return;
  if (b.type === 'settlement') loseSettlement(b.i, 1);
  if (b.units) b.units = 0;
  if (b.type === 'fort' || b.type === 'base') { removeBuilding(b.i); return; }
  removeBuilding(b.i);
}
// a nation's land hit: it loses a share of its people and stock (nations mend by themselves)
function climHurtNations(x, y, r, share) {
  if (WORLD) return [];
  const hit = new Map();
  for (let k = 0; k < 120; k++) {
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r, i = idx(clamp(Math.floor(x + Math.cos(a) * d), 0, W - 1), clamp(Math.floor(y + Math.sin(a) * d), 0, H - 1));
    if (aiOf[i]) { const n = game.nations[aiOf[i] - 1]; hit.set(n, (hit.get(n) || 0) + 1); }
  }
  for (const [n, t] of hit) {
    const f = share * t / 120;
    n.people *= 1 - f;
    if (n.stock) for (const rr in n.stock) n.stock[rr] *= 1 - f * 0.5;
    n.climHit = { t: game.time, k: share };
  }
  return [...hit.keys()];
}
// the buildings of yours within r of (x, y), nearest first
function climNear(x, y, r, all = false) {
  const out = [];
  for (const b of game.buildings) { const [bx, by] = tileCenter(b.i), d = Math.hypot(bx - x, by - y); if (d <= r && (all || owner[b.i])) out.push({ b, d }); }
  return out.sort((p, q) => p.d - q.d);
}
// where a disaster should strike on world w: near your land most of the time (a random one of your buildings, a little
// way off), sometimes anywhere
function climSpot(w, pred, spread = 30) {
  return onWorld(w, () => {
    const mine = game.buildings.filter(b => owner[b.i]);
    for (let k = 0; k < 60; k++) {
      let x, y;
      if (mine.length && Math.random() < 0.75) { const [bx, by] = tileCenter(mine[(Math.random() * mine.length) | 0].i); x = bx + (Math.random() * 2 - 1) * spread; y = by + (Math.random() * 2 - 1) * spread; }
      else { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * DISK.R * 0.9; x = DISK.cx + Math.cos(a) * d; y = DISK.cy + Math.sin(a) * d; }
      if (!inb(Math.floor(x), Math.floor(y))) continue;
      const i = idx(Math.floor(x), Math.floor(y));
      if (biome[i] === VOID || biome[i] === ICE) continue;
      if (!pred || pred(i, x, y)) return { x, y, i };
    }
    return null;
  });
}
// which disasters could come now, and where (weights): only on worlds where you have land
function disChoices() {
  const out = [], mine = w => worldGenerated(w) && onWorld(w, () => game.countries.some(c => c.alive && c.tiles));
  if (mine(0)) {
    const C = onWorld(0, () => activeCountry()), y = C && Number.isFinite(C.ly) ? C.ly : DISK.cy, s = seasonAt(y, 0), warm = warmthAt(y, 0), lat = latOf(y);
    if (volcanoes().length) out.push(['volcano', 0, 0.8]);
    out.push(['quake', 0, 1.2]);
    out.push(['flood', 0, s === 0 || (lat < 26 && warm > 0.2) ? 1.3 : 0.5]);
    out.push(['fire', 0, warm > 0.3 || (lat < 30 && warm < 0) ? 1.4 : 0.3]);
    out.push(['drought', 0, warm > 0.1 ? 0.9 : 0.3]);
    out.push(['meteor', 0, 0.25]);
    out.push(['solar', 0, 0.4]);
  }
  if (mine(1)) { out.push(['meteor', 1, 2.4]); out.push(['quake', 1, 0.5]); if (!mine(0)) out.push(['solar', 1, 0.4]); }
  if (mine(2)) { out.push(['meteor', 2, 1.1]); out.push(['quake', 2, 0.5]); out.push(['gdust', 2, onWorld(2, () => warmthAt(DISK.cy + 10, 2)) > 0.3 ? 1.8 : 0.8]); }
  return out;
}
// the disasters' step (your game, or the host's in multiplayer)
function disStep(dt) {
  const t = game.time;
  if (!CL.next) CL.next = Math.max(t, (CL.t0 || 0) + CLIM.grace) + disGap() * (0.4 + Math.random() * 0.6);
  if (disOn() && (!LAB || LAB.dis) && climT() >= CLIM.grace && t >= CL.next && !CL.dis.some(d => d.st === 'warn')) {
    CL.next = t + disGap() * (0.6 + Math.random() * 0.8);
    const C = disChoices();
    let tot = 0; for (const c of C) tot += c[2];
    let r = Math.random() * tot;
    for (const [k, w] of C) { r -= C.find(c => c[0] === k && c[1] === w)[2]; if (r <= 0) { if (k === 'meteor') visRock(w); else disStart(k, w); break; }   // (2.0: a real rock, on its way for 5 minutes: js/64)
      }
  }
  for (const d of CL.dis) if (d.st !== 'done') onWorld(d.w, () => disRun(d, dt));
  if (CL.dis.length > 40) CL.dis = CL.dis.filter(d => d.st !== 'done' || t - d.at < 600);
}
const disGap = () => CLIM.every * ({ easy: 1.5, normal: 1, hard: 0.8, murder: 0.7 }[game.gmode] || 1);
// telescope level → a warning? (for meteors and solar storms: better telescopes see them sooner)
const scopeWarn = () => { let L = 0; try { L = scopeLevel(); } catch (e) { /* none */ } return L; };
// a disaster begins (with its warning, if anyone could see it coming)
function disStart(k, w, at) {
  const d = { id: ++CL.seq, k, w, st: 'warn', t0: game.time };
  const wn = WORLDS[w].name, Wn = wn[0].toUpperCase() + wn.slice(1);
  if (k === 'volcano') {
    const V = at ? volcanoes().slice().sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0] : volcanoes().sort((a, b) => volcDist(a) - volcDist(b))[Math.random() < 0.7 ? 0 : (Math.random() * volcanoes().length) | 0];
    if (!V) return;
    Object.assign(d, { x: V.x, y: V.y, r: 45, name: V.name, vk: V.kind || null, vi: volcAll().indexOf(V), at: game.time + (at && at.soon ? at.soon : 120 + Math.random() * 180) });
    disTell(d, `🌋 ${V.name} is smoking`, `Smoke and small tremors round <b>${V.name}</b>. It may erupt within minutes: lava will run down its slopes and ash will fall downwind. Don't build on its slopes.`);
  } else if (k === 'quake') {
    const p = quakeSpot(w);
    if (!p) return;
    const mag = w === 0 ? 5.5 + Math.random() * 2.5 : w === 1 ? 4 + Math.random() * 2 : 4.5 + Math.random() * 2;
    Object.assign(d, { x: p.x, y: p.y, mag, r: 6 * Math.pow(1.6, mag - 5), at: game.time + (onWorld(w, () => seismoHears(p.x, p.y)) ? SEISMO.warn : game.research.done.has('seismology') ? 10 + Math.random() * 20 : 0) });
    if (d.at > game.time + 1) disTell(d, `🌐 Seismographs: ${/^[aeiou]/i.test(quakeName(w)) ? 'an' : 'a'} ${quakeName(w).toLowerCase()} is coming`, `Your seismographs feel the first tremors near ${placeName(w, d.x, d.y)}. It strikes in about ${Math.round(d.at - game.time)} s.`);
  } else if (k === 'flood') {
    const p = climSpot(0, i => isLand(i) && coastD(i) <= 3, 40);
    if (!p) return;
    Object.assign(d, { x: p.x, y: p.y, r: 30 + Math.random() * 25, at: game.time + (game.research.done.has('meteorology') ? 40 : 3) });
    if (d.at > game.time + 5) disTell(d, '🌊 Flood warning', `Your forecasters expect the sea to rise over the low coast near ${placeName(0, d.x, d.y)}.`);
  } else if (k === 'fire') {
    const p = climSpot(0, i => flam(i) > 0.5, 35);
    if (!p) return;
    Object.assign(d, { x: p.x, y: p.y, r: 0, at: game.time, burn: [[p.i, game.time]], burnt: [] });
  } else if (k === 'drought') {
    const p = climSpot(0, (i, x, y) => isLand(i) && latOf(y) > 10 && latOf(y) < 42, 30);
    if (!p) return;
    Object.assign(d, { x: p.x, y: p.y, r: 70 + Math.random() * 40, at: game.time + (game.research.done.has('meteorology') ? 60 : 0), dur: CLIM.season });
    if (d.at > game.time + 5) disTell(d, '🏜 Drought ahead', `Your forecasters see the rains failing round ${placeName(0, d.x, d.y)}: store wheat.`);
  } else if (k === 'meteor') {
    const p = at || climSpot(w, i => isLand(i) && biome[i] !== POLAR, 30);
    if (!p) return;
    const L = scopeWarn(), seen = at ? at.seen : Math.random() < 0.15 + 0.17 * L, lead = at ? at.lead : seen ? 20 + Math.random() * 40 + 20 * L : 4;
    Object.assign(d, { x: p.x, y: p.y, R: at ? at.R : 2.5 + Math.random() * 3.5, at: game.time + lead, shower: at ? at.shower : w === 1 && Math.random() < 0.4 ? 3 + ((Math.random() * 3) | 0) : 0, ...(at ? { vis: at.vis } : {}) });   // (2.0: a rock from js/64 brings its own numbers)
    if (seen) disTell(d, '☄ Astronomers spot a meteor', `Your astronomers see a meteor heading for ${wn}, near ${placeName(w, d.x, d.y)}. It strikes in about ${Math.round(lead)} s.`);
  } else if (k === 'solar') {
    const L = scopeWarn(), lead = L ? 30 + Math.random() * 30 * Math.min(4, L) : 3;
    Object.assign(d, { x: 0, y: 0, at: game.time + lead, dur: 60 + Math.random() * 60 });
    if (L) disTell(d, '☀ A flare on the Sun', `Your astronomers see a great flare on the Sun. In about ${Math.round(lead)} s its storm reaches us: computers${shielded() ? ' (shielded: safe)' : ', the C.A.I.S. and self-driving and electric haulers'} will stop for a minute or two.`);
  } else if (k === 'gdust') {
    Object.assign(d, { x: DISK.cx, y: DISK.cy, at: game.time + 30, dur: 180 + Math.random() * 120 });
    disTell(d, '🟤 A dust storm is spreading on Aries', 'A regional dust storm on Aries is growing: soon it will cover the whole planet, slowing everything and dimming the sun for a few minutes.');
  } else if (k === 'tsunami') {
    Object.assign(d, { x: at.x, y: at.y, r: 70, at: game.time + 25 });
    disTell(d, '🌊 Tsunami!', `The quake under the sea sent a wave towards the coasts near ${placeName(0, d.x, d.y)}. It reaches them in about 25 s.`);
  }
  if (d.at == null) return;
  CL.dis.push(d);
}
// a disaster's notice, with the first-time tip on disasters (2026-12-16)
function disNote(...a) { notify(...a); typeof tip === 'function' && tip('disaster'); }
function disTell(d, title, body) { d.told = true; typeof tip === 'function' && tip('disaster'); notify(title, body, [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true); }
function disFocus(d) {
  if (d.w !== WORLD) viewWorld(d.w);
  if (d.k === 'solar') return;
  cam.anim = null; cam.x = d.x; cam.y = d.y; cam.zoom = Math.max(cam.zoom, d.k === 'meteor' ? 8 : 4);
}
// a disaster's own step
function disRun(d, dt) {
  const t = game.time;
  if (d.st === 'warn' && t >= d.at) { d.st = 'on'; disStrike(d); return; }
  if (d.st !== 'on') return;
  if (d.k === 'volcano') volcFlow(d);
  else if (d.k === 'fire') fireStep(d, dt);
  else if (d.k === 'flood' && t > d.end) { d.st = 'done'; for (const R of roads) if (R.floodBy === d.id) R.floodBy = null; }
  else if ((d.k === 'drought' || d.k === 'solar' || d.k === 'gdust') && t > d.end) { d.st = 'done'; if (d.k === 'solar') CL.solar = null; if (d.k === 'drought') droughtCreep(d); if (d.k !== 'solar') toast(`${DIS_ICON[d.k]} The ${DIS_NAME[d.k].toLowerCase()} is over`); else toast('☀ The solar storm has passed: computers are back on'); }
  else if (d.k === 'meteor' && d.shower && t >= d.next) meteorHit(d, d.x + (Math.random() * 2 - 1) * 18, d.y + (Math.random() * 2 - 1) * 18, 1.5 + Math.random() * 2);
  else if ((d.k === 'quake' || d.k === 'meteor' || d.k === 'tsunami') && t > d.at + 25) d.st = 'done';
}
// the moment it strikes
function disStrike(d) {
  const t = game.time, wn = WORLDS[d.w].name;
  if (d.k === 'volcano') {
    d.flow = volcStart(d); d.end = t + 50; d.lava = [];
    CL.fx.push({ k: 'ash', w: 0, x: d.x + windDir(d.y) * 30, y: d.y, r: 55, farm: 0.5, until: t + CLIM.season, then: 'rich' });
    climHurtNations(d.x, d.y, 30, 0.15);
    disNote(`🌋 ${d.name} erupts!`, 'Lava runs down its slopes, destroying whatever stands in its way. Ash falls downwind: the harvest there is halved this season, but the soil will be rich for years after.', [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
  } else if (d.k === 'quake') {
    let dmg = 0, hurt = 0;
    const proof = d.w === 0 && game.research.done.has('quakeproof') ? 0.3 : 1;
    for (const { b, d: dd } of climNear(d.x, d.y, d.r)) {
      const p = (1 - dd / d.r) * clamp((d.mag - 4) / 4, 0.15, 1) * proof * (seismoHears(b.i % W + 0.5, ((b.i / W) | 0) + 0.5) ? SEISMO.half : 1);   // (2.0: people near a seismograph were ready)
      if (Math.random() < p) { const r = climHit(b, 0.3); if (r === 'damaged') dmg++; else if (r === 'hurt') hurt++; }
    }
    for (const R of roads) if (R.tiles && R.tiles.some(i => Math.hypot(i % W - d.x, ((i / W) | 0) - d.y) < d.r * 0.6)) R.works = Math.max(R.works || 0, t + 45);   // cracked: closed for mending
    const nat = climHurtNations(d.x, d.y, d.r, 0.08);
    d.shake = t;
    const rup = quakeRupture(d);                   // v97: a big one breaks the surface (a ridge or a rift), and may lay bare a vein
    const nv = quakeVolcano(d);                    // v102: now and then a new volcano rises where it struck
    disNote(`🌐 ${quakeName(d.w)} (magnitude ${d.mag.toFixed(1)})`, `${placeName(d.w, d.x, d.y)} on ${wn} shook. ${dmg ? `${dmg} building${dmg > 1 ? 's' : ''} damaged (your haulers bring stone and wood to mend them).` : 'None of your buildings were damaged.'}${hurt ? ` ${hurt} settlement${hurt > 1 ? 's' : ''} hurt.` : ''}${nat.length ? ` ${nat.map(n => n.short).join(', ')} hit too.` : ''} Cracked roads are closed for mending.${rup ? ' ' + rup : ''}${nv ? ' ' + nv : ''}`, [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
    if (d.w === 0 && biome[idx(clamp(Math.floor(d.x), 0, W - 1), clamp(Math.floor(d.y), 0, H - 1))] === OCEAN && d.mag >= 6.8) disStart('tsunami', 0, { x: d.x, y: d.y });
  } else if (d.k === 'flood' || d.k === 'tsunami') {
    floodStrike(d);
  } else if (d.k === 'fire') {
    d.end = t + 400;
    disNote('🔥 Wildfire!', `A fire has broken out near ${placeName(0, d.x, d.y)}. It spreads with the wind through forest and dry grass; roads, water and bare land stop it, and rain puts it out. You can send troops to fight it.`,
      [{ label: 'Send troops', act: () => fireTroops(d.id) }, { label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
  } else if (d.k === 'drought') {
    d.end = t + d.dur;
    disNote('🏜 Drought', `The rains have failed round ${placeName(0, d.x, d.y)}: the harvest there is halved for a season${game.research.done.has('irrigation') ? ' (irrigation saves half the loss)' : ''}.`, [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
  } else if (d.k === 'meteor') {
    meteorHit(d, d.x, d.y, d.R);
    if (d.shower) { d.left = d.shower; d.next = t + 5; }
  } else if (d.k === 'solar') {
    d.end = t + d.dur; CL.solar = { until: d.end };
    if (!shielded()) disNote('☀ Solar storm', 'The storm from the Sun has reached us: your computers, the C.A.I.S. and your self-driving and electric haulers have stopped until it passes (a minute or two). Radiation Shielding would protect them.', null, null, null, true, 'warn');
    else toast('☀ A solar storm: your shielded computers ride it out. Look at the lights over the poles.');
  } else if (d.k === 'gdust') {
    d.end = t + d.dur;
    disNote('🟤 Aries: global dust storm', 'The dust covers the whole planet: everything on Aries moves slowly and the greenhouses get less light until it clears.', null, null, null, true, 'weather');
  }
}
// a place's name for a message: the nearest territory or nation
function placeName(w, x, y) {
  return onWorld(w, () => {
    const i = idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1)), C = countryAt(i), n = nationAt(i);
    if (C) return C.short;
    if (n) return n.full || n.short;
    let best = null, bd = 1e9;
    for (const c of game.countries) if (c.alive && Number.isFinite(c.lx)) { const dd = Math.hypot(c.lx - x, c.ly - y); if (dd < bd) { bd = dd; best = c; } }
    return best ? `${Math.round(bd)} tiles from ${best.short}` : 'open country';
  });
}
const windDir = y => (latOf(y) < 30 || latOf(y) > 60 ? -1 : 1);   // which way the wind carries things along the band (east = +1)

// ---- volcanoes: a few on the home map, where real ones are: chains along coasts and ranges, a hot spot or two at sea ----
let VOLC = null;
// ---- v102 (owner, 2026-12-07): on maps made from now on (VOLC_NEW) volcanoes are part of the land itself, of four kinds,
// where real ones stand: tall cones and calderas on the mountain ranges along the fault lines near the coast (as on the
// Pacific's ring of fire), cinder cones scattered round them and along the faults, lava shields over hot spots, out on
// islands where there are any (as Hawaii). Owner: "include all of them in different capacities ... make them make sense
// geographically ... exercise your own discretion"; with the extras: old lava channels down each volcano show where lava
// will run, and the ground round them holds stone, iron or gold. Older maps keep their own (unseen) volcanoes, but a quake
// may now and then raise a new cinder cone (owner: "a small chance they can appear with an earthquake"). (AI's numbers.)
const VKIND = {
  strato:  { name: 'cone', R: 7, wide: 1.0 },      // A: a tall cone, snow on its top
  caldera: { name: 'caldera', R: 7.5, wide: 1.0 }, // B: a ring of peaks round a crater lake
  shield:  { name: 'lava shield', R: 9.5, wide: 1.0 },   // C: a broad low dome of black basalt
  cinder:  { name: 'cinder cone', R: 3.6, wide: 2.3 },   // D: a small black cone in a field of ash
};
const VNAMES = ['Mount Kessra', 'Mount Ombru', 'Tarrovan', 'Mount Velik', 'Skarhold', 'Mount Ashlar', 'Pyrrha', 'Mount Calder', 'Emberfell', 'Cinderhal', 'Mount Oro', 'Basalt Crown', 'Mount Sere', 'Ashfen', 'Mount Ilun'];
let VGEN = [];                                     // home's volcanoes on a new map (made with the terrain, the same after a reload)
let VPART = null, VROLE = null;                    // home, tile by tile: which volcano (index + 1) and what part of it
const VR_CORE = 1, VR_CRATER = 2, VR_TONGUE = 3, VR_ASH = 4, VR_SULPH = 5, VR_APRON = 6;
// a volcano's own measure of how far a tile is from its summit: its outline is uneven, never a perfect circle
function volcGeom(V, x, y) {
  const dx = x - V.cx, dy = y - V.cy, a = Math.atan2(dy, dx), s = V.seed;
  const wob = 1 + 0.07 * Math.sin(2 * a + s * 2.1) + 0.07 * Math.sin(3 * a + s) + 0.06 * Math.sin(5 * a + s * 1.7) + 0.05 * Math.sin(7 * a + s * 0.3);   // (each volcano its own shape)
  return { r: Math.hypot(dx, dy) / wob + (hash2(x, y, 31 + s) - 0.5) * 0.5, a };
}
// shape a volcano into the land: its slopes become mountain (nothing is built there), raised into a cone so lava runs down
// it; its old lava channels run on past its foot (the danger zone); a cinder cone's ash and sulphur lie round it
function volcStamp(V, k) {
  const K = VKIND[V.kind], R = V.R, reach = Math.ceil(R * 2.2) + 2;
  if (!VPART) { VPART = new Int16Array(N); VROLE = new Uint8Array(N); }
  const top = mtnLevel + (maxElev - mtnLevel) * (V.kind === 'shield' ? 0.45 : V.kind === 'cinder' ? 0.35 : 0.85);
  const core = V.kind === 'shield' ? R * 0.62 : R;
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const x = V.cx + dx, y = V.cy + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!isLand(i) || biome[i] === POLAR || biome[i] === ICE || VPART[i] && VPART[i] !== k + 1) continue;
    const { r } = volcGeom(V, x, y);
    let role = 0;
    if (r < core) role = (V.kind === 'caldera' ? r < 3.2 : r < 1.1) ? VR_CRATER : VR_CORE;
    else if (V.kind === 'shield' && r < R) role = VR_APRON;
    else if (V.kind === 'cinder' && r < R * K.wide) role = hash2(x, y, 8 + V.seed) < 1 - (r - core) / (R * K.wide - core) ? (r < core + 0.8 && hash2(x, y, 7) < 0.3 ? VR_SULPH : VR_ASH) : 0;
    if (!role) continue;
    VPART[i] = k + 1; VROLE[i] = role;
    if (role === VR_CORE || role === VR_CRATER) {
      biome[i] = MOUNTAIN;
      const h = role === VR_CRATER && V.kind === 'caldera' ? 0.55 : 1 - clamp(r / core, 0, 1) * 0.9;
      elev[i] = Math.max(elev[i] * 0.2 + top * 0.8 * h + mtnLevel * 0.2 * (1 - h), mtnLevel + 1e-4);
      if (role === VR_CRATER && V.kind !== 'caldera') elev[i] = top * 1.02;   // the vent: lava starts here and runs down
    }
  }
  V.ch.forEach((ang, c) => {                       // the old lava flows: thin streaks down the slopes, on past the foot, of
    const len = core + R * (0.3 + hash2(c, 1, V.seed * 100) * 0.35), ph = hash2(c, 2, V.seed * 100) * 6.283;   // different lengths, each wandering its own way
    for (let s = core * 0.3; s < len; s += 0.35) {
      const a = ang + 0.12 * Math.sin(s * 0.7 + ph) + 0.06 * Math.sin(s * 1.9 + ph * 2), x = V.cx + Math.cos(a) * s, y = V.cy + Math.sin(a) * s;
      const lobe = s > len - 1.5 && hash2(c, 3, V.seed * 100) < 0.5;   // sometimes it spreads a little where it stopped
      for (const [ox, oy] of lobe ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) {
        const tx = Math.round(x) + ox, ty = Math.round(y) + oy;
        if (!inb(tx, ty)) continue;
        const i = idx(tx, ty);
        if (!isLand(i) || biome[i] === POLAR || VPART[i] && VPART[i] !== k + 1 || VROLE[i] === VR_CRATER) continue;
        if (VROLE[i] !== VR_TONGUE) elev[i] -= 0.006;   // a channel: lava finds it first
        VPART[i] = k + 1; VROLE[i] = VR_TONGUE;   // (on the slopes it stays mountain; past the foot, open ground)
      }
    }
  });
}
// make the volcanoes of a new home map (from generateTerrain, after the landmasses; hash dice only, so nothing else moves)
function volcGen() {
  VGEN = []; VPART = null; VROLE = null;
  if (WORLD || !VOLC_NEW) return;
  FAULTS = null;
  const F = faults(), nearFault = (x, y) => Math.min(...F.map(f => distToSeg(x, y, f)));
  const dSea = new Uint8Array(N).fill(255), q = [];   // how far each land tile is from the sea (to 40)
  for (let i = 0; i < N; i++) if (biome[i] === OCEAN) { dSea[i] = 0; q.push(i); }
  for (let h = 0; h < q.length; h++) { const i = q[h], x = i % W, y = (i / W) | 0; if (dSea[i] >= 40) continue; for (const [dx, dy] of DIRS4) { if (!inb(x + dx, y + dy)) continue; const j = idx(x + dx, y + dy); if (dSea[j] === 255 && isLand(j)) { dSea[j] = dSea[i] + 1; q.push(j); } } }
  const lmSize = {};
  for (let i = 0; i < N; i++) if (isLand(i)) lmSize[landmass[i]] = (lmSize[landmass[i]] || 0) + 1;
  const far = (x, y, d) => VGEN.every(V => Math.hypot(V.cx - x, V.cy - y) > d);
  const add = (kind, x, y) => {
    const s = hash2(x, y, SEED + 4242) * 6.283, n = (kind === 'cinder' ? 1 : 2) + Math.floor(hash2(x, y, SEED + 4243) * (kind === 'shield' ? 3 : 2));
    const ch = []; let a0 = s;                    // unevenly spaced round the summit, never a neat star
    for (let c = 0; c < n; c++) { ch.push(a0); a0 += 1.1 + hash2(c, x, y) * (6.283 / n * 1.4); }
    VGEN.push({ kind, cx: x, cy: y, x: x + 0.5, y: y + 0.5, i: idx(x, y), R: VKIND[kind].R * (0.9 + hash2(x, y, SEED + 4244) * 0.25), seed: s, ch, name: VNAMES[VGEN.length % VNAMES.length] });
  };
  // A and B: the highest peaks of the ranges along the faults, near enough to the sea (an arc), well apart
  const peaks = [];
  for (let y = 4; y < H - 4; y += 3) for (let x = 4; x < W - 4; x += 3) {
    const i = idx(x, y);
    if (biome[i] !== MOUNTAIN || dSea[i] > 38 || dSea[i] < 5) continue;
    const f = nearFault(x, y);
    if (f > 34) continue;
    peaks.push([x, y, elev[i] - f * 0.004]);
  }
  peaks.sort((a, b) => b[2] - a[2]);
  for (const [x, y] of peaks) { if (VGEN.length >= 5) break; if (far(x, y, 46)) add(hash2(x, y, SEED + 4245) < 0.35 ? 'caldera' : 'strato', x, y); }
  if (VGEN.length < 2) {                           // no ranges along the faults: the highest coastal peaks
    const alt = [];
    for (let y = 4; y < H - 4; y += 3) for (let x = 4; x < W - 4; x += 3) { const i = idx(x, y); if (biome[i] === MOUNTAIN && dSea[i] >= 5 && dSea[i] <= 38) alt.push([x, y, elev[i]]); }
    alt.sort((a, b) => b[2] - a[2]);
    for (const [x, y] of alt) { if (VGEN.length >= 3) break; if (far(x, y, 46)) add('strato', x, y); }
  }
  const arcs = VGEN.length;
  // C: hot spots: the middle of an island (a landmass well smaller than the main ones), else lowland far from any fault
  const isl = Object.keys(lmSize).map(Number).filter(m => lmSize[m] >= 140 && lmSize[m] < 7000).sort((a, b) => hash2(a, 1, SEED + 4246) - hash2(b, 1, SEED + 4246));
  for (const m of isl) {
    if (VGEN.length - arcs >= 2) break;
    let best = -1, bd = -1;
    for (let i = 0; i < N; i += 2) if (landmass[i] === m && biome[i] !== POLAR && dSea[i] > bd) { bd = dSea[i]; best = i; }
    if (best >= 0 && bd >= 5 && far(best % W, (best / W) | 0, 30)) add('shield', best % W, (best / W) | 0);
  }
  if (VGEN.length === arcs) {
    for (let t = 0; t < 400; t++) {
      const x = 10 + Math.floor(hash2(t, 2, SEED + 4247) * (W - 20)), y = 10 + Math.floor(hash2(t, 3, SEED + 4247) * (H - 20)), i = idx(x, y);
      if (isLand(i) && biome[i] !== MOUNTAIN && biome[i] !== POLAR && dSea[i] >= 10 && nearFault(x, y) > 60 && far(x, y, 50)) { add('shield', x, y); break; }
    }
  }
  // D: cinder cones round the tall volcanoes and along the faults, on lower ground
  const base = VGEN.slice(0, arcs);
  for (const [k, V] of base.entries()) {
    const n = 1 + Math.floor(hash2(k, 5, SEED + 4248) * 3);
    for (let c = 0; c < n; c++) {
      const a = hash2(k, c, SEED + 4249) * 6.283, d = 13 + hash2(c, k, SEED + 4250) * 12, x = Math.round(V.cx + Math.cos(a) * d), y = Math.round(V.cy + Math.sin(a) * d);
      if (!inb(x, y)) continue;
      const i = idx(x, y);
      if (isLand(i) && biome[i] !== MOUNTAIN && biome[i] !== POLAR && dSea[i] >= 3 && far(x, y, 10) && VGEN.length < 12) add('cinder', x, y);
    }
  }
  for (const [k, V] of VGEN.entries()) volcStamp(V, k);
}
// the volcanoes there are: a new map's own and any a quake has raised; an older map keeps its old (unseen) ones
function volcanoes() {
  if (VOLC) return VOLC;
  const born = (CL.born || []).map(V => V);
  if (VOLC_NEW) return (VOLC = VGEN.concat(born));
  VOLC = [];
  return onWorld(0, () => {
    const B = 70, names = ['Mount Kessra', 'Mount Ombru', 'Tarrovan', 'Mount Velik', 'Skarhold', 'Mount Ashlar', 'Pyrrha', 'Mount Calder', 'Emberfell'];
    for (let by = 0; by < H; by += B) for (let bx = 0; bx < W; bx += B) {
      let best = -1, be = -1;
      for (let y = by; y < Math.min(H, by + B); y += 2) for (let x = bx; x < Math.min(W, bx + B); x += 2) {
        const i = idx(x, y);
        if (biome[i] !== MOUNTAIN || elev[i] <= be) continue;
        be = elev[i]; best = i;
      }
      if (best < 0 || hash2(bx, by, SEED + 777) > 0.45 || !oceanNearR(best, 40)) continue;
      VOLC.push({ i: best, x: best % W + 0.5, y: ((best / W) | 0) + 0.5, name: names[VOLC.length % names.length] });
      if (VOLC.length >= 9) break;
    }
    VOLC.push(...born);
    return VOLC;
  });
}
// the colour of a volcano's tile on the map (from tileColor; the land's own colour comes in as c)
function volcTileColor(i, c, asRole) {
  const k = VPART[i] - 1, V = volcAll()[k], role = asRole || VROLE[i];
  if (!V) return c;
  const x = i % W, y = (i / W) | 0, { r, a } = volcGeom(V, x, y), K = V.kind, H2 = s => hash2(x, y, s + V.seed * 10);
  const lit = 0.5 + 0.5 * Math.cos(a + 2.36);       // lit from the upper left
  const shade = (col, s) => col.map(v => Math.min(255, Math.max(0, Math.round(v * s))));
  if (role === VR_TONGUE) {                        // old lava: a darker streak down the slopes, then dark basalt fading into the ground
    const core = K === 'shield' ? V.R * 0.62 : V.R, rock = mix([70, 62, 58], [52, 46, 44], H2(1));
    if (biome[i] === MOUNTAIN && r < core) return mix(volcTileColor(i, c, VR_CORE), rock, 0.5);   // (the slope's own colour, darker)
    return mix(c, rock, clamp(0.85 - (r - core) / (V.R * 0.7) * 0.5, 0.35, 0.85));
  }
  if (role === VR_ASH) return mix(c, mix([70, 64, 62], [96, 90, 80], H2(2)), 0.55 + 0.4 * (1 - r / (V.R * VKIND.cinder.wide)));
  if (role === VR_SULPH) return mix([222, 200, 70], [196, 170, 50], H2(3));
  if (role === VR_APRON) return shade(mix([84, 80, 82], [74, 76, 70], r / V.R), 0.9 + 0.15 * lit * (1 - r / V.R) + (H2(4) - 0.5) * 0.1);
  if (K === 'strato') {
    if (role === VR_CRATER) return [48, 40, 38];
    if (r < 1.9) return mix([168, 154, 140], [120, 108, 98], 1 - lit);
    const gully = Math.sin(a * 9 + V.seed) > 0.75 ? 0.82 : 1;
    let col = mix([150, 136, 124], [92, 84, 78], r / V.R);
    const snow = 2.6 + 1.8 * Math.max(0, Math.sin(a * 6 + V.seed)) * (0.6 + 0.4 * Math.sin(a * 2.3));
    if (r < snow && !worldPal()) col = mix([238, 242, 247], col, Math.max(0, (r - 1.9) / (snow - 1.9) * 0.7));
    return shade(col, (0.75 + 0.45 * lit) * gully);
  }
  if (K === 'caldera') {
    if (role === VR_CRATER) return mix([70, 150, 160], [40, 110, 130], clamp(r / 3.2, 0, 1));
    if (r < 4.2) return mix([170, 156, 140], [110, 98, 90], 1 - lit);
    return shade(mix([112, 100, 92], [100, 96, 84], (r - 4.2) / (V.R - 4.2)), 0.8 + 0.38 * lit * (1 - (r - 4.2) / (V.R - 4.2)));
  }
  if (K === 'shield') {
    if (role === VR_CRATER) return [30, 26, 26];
    return shade(mix([86, 80, 82], [72, 72, 68], r / V.R), 0.85 + 0.25 * lit * (1 - r / V.R) + (H2(5) - 0.5) * 0.12);
  }
  if (role === VR_CRATER) return [26, 22, 22];      // cinder
  return shade(mix([84, 74, 72], [52, 46, 46], 1 - lit), 0.9 + (H2(6) - 0.5) * 0.2);
}
// every volcano that is part of the land, in the order VPART numbers them: a new map's own, then those a quake raised
const volcAll = () => (VOLC_NEW ? VGEN : []).concat(CL.born || []);
// a volcano's own deposits round its foot: pumice and obsidian (stone), iron in basalt, gold by a caldera; and nothing
// left on its slopes (from generateWorld, after the scattered deposits; hash dice only)
function volcDeposits() {
  if (WORLD || !VPART) return;
  for (const dp of deposits) if (dp.tiles.some(t => VPART[t] && (VROLE[t] === VR_CORE || VROLE[t] === VR_CRATER || VROLE[t] === VR_TONGUE))) {
    dp.tiles = dp.tiles.filter(t => { const off = VPART[t] && (VROLE[t] === VR_CORE || VROLE[t] === VR_CRATER || VROLE[t] === VR_TONGUE); if (off) depositOf[t] = -1; return !off; });
  }
  for (const [k, V] of volcAll().entries()) {
    if (hash2(k, 9, SEED + 4251) > 0.8) continue;
    const roll = hash2(k, 10, SEED + 4251);
    const type = V.kind === 'caldera' ? (roll < 0.45 ? 'gold' : 'stone') : V.kind === 'shield' ? 'iron' : V.kind === 'cinder' ? (roll < 0.5 ? 'iron' : 'stone') : 'stone';
    const a = hash2(k, 11, SEED + 4251) * 6.283, d = V.R * (V.kind === 'cinder' ? 1.4 : 1.15), sx = Math.round(V.cx + Math.cos(a) * d), sy = Math.round(V.cy + Math.sin(a) * d);
    const ok = j => isLand(j) && biome[j] !== POLAR && biome[j] !== OCEAN && depositOf[j] < 0 && !(VPART[j] && (VROLE[j] === VR_CORE || VROLE[j] === VR_CRATER || VROLE[j] === VR_TONGUE)) && !building[j];
    if (!inb(sx, sy) || !ok(idx(sx, sy))) continue;
    addDeposit(type, growBlob(sx, sy, 6 + Math.floor(hash2(k, 12, SEED + 4251) * 7), ok));
  }
}
const oceanNearR = (i, r) => { const x = i % W, y = (i / W) | 0; for (let a = 0; a < 16; a++) { const nx = Math.round(x + Math.cos(a / 16 * 6.283) * r), ny = Math.round(y + Math.sin(a / 16 * 6.283) * r); if (inb(nx, ny) && biome[idx(nx, ny)] === OCEAN) return true; } return false; };
function volcDist(V) { let bd = 1e9; for (const c of game.countries) if (c.alive && Number.isFinite(c.lx)) bd = Math.min(bd, Math.hypot(c.lx - V.x, c.ly - V.y)); return bd; }
// the lava: it runs downhill from the summit, a few tiles a second, up to a size set at the start
function volcStart(d) { const i = idx(Math.floor(d.x), Math.floor(d.y)); return { front: [i], seen: new Set([i]), left: 70 + Math.floor(Math.random() * 110) }; }
function volcFlow(d) {
  const F = d.flow;
  if (!F) { d.st = 'done'; return; }
  for (let n = 0; n < 4 && F.front.length && F.left > 0; n++) {
    F.front.sort((a, b) => elev[a] - elev[b]);
    const i = F.front.pop();
    lavaTile(d, i);
    F.left--;
    const x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const j = idx(nx, ny);
      if (F.seen.has(j) || !isLand(j) || biome[j] === POLAR || elev[j] > elev[i] + 0.004) continue;   // downhill (or nearly level)
      if (d.vi >= 0 && VPART && VPART[j] === d.vi + 1 && VROLE[j] === VR_CORE) {   // (v102) on its own slopes lava keeps to the channels; only round the vent may it cross the open slope
        const V = volcAll()[d.vi];
        if (!V || Math.hypot(nx - V.cx, ny - V.cy) > Math.max(2, V.R * 0.35)) continue;
      }
      F.seen.add(j); F.front.push(j);
    }
  }
  if (!F.front.length || F.left <= 0) { if (game.time > d.end) { d.st = 'done'; d.flow = null; } }
}
function lavaTile(d, i) {
  const b = buildingAt(i);
  if (b) { climWreck(b); d.wrecked = (d.wrecked || 0) + 1; }
  if (depositOf[i] >= 0) { const dp = deposits[depositOf[i]]; dp.tiles = dp.tiles.filter(t => t !== i); depositOf[i] = -1; }
  if (biome[i] === GRASS) biome[i] = DESERT;
  climScar(0, i, 1);
  d.lava.push([i, game.time]);
}
// ---- floods: the sea over the low coast for a minute or two ----
let COAST = null;
function coastD(i) {                               // how far a home tile lies from the sea (up to 6)
  if (WORLD) return 9;
  if (!COAST) {
    COAST = new Uint8Array(N).fill(9);
    const q = [];
    for (let j = 0; j < N; j++) if (biome[j] === OCEAN) { COAST[j] = 0; q.push(j); }
    for (let h = 0; h < q.length; h++) {
      const j = q[h], x = j % W, y = (j / W) | 0, dd = COAST[j];
      if (dd >= 6) continue;
      for (const [dx, dy] of DIRS4) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const n = idx(nx, ny); if (COAST[n] > dd + 1) { COAST[n] = dd + 1; q.push(n); } }
    }
  }
  return COAST[i];
}
function floodStrike(d) {
  const t = game.time, tiles = [], R = Math.ceil(d.r);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > d.r * d.r) continue;
    const x = Math.floor(d.x) + dx, y = Math.floor(d.y) + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (isLand(i) && biome[i] !== POLAR && coastD(i) <= (d.k === 'tsunami' ? 4 : 3)) tiles.push(i);
  }
  d.tiles = tiles; d.end = t + 90;
  let farms = 0, dmg = 0;
  const set = new Set(tiles), lost = new Set();
  for (const b of game.buildings) {
    if (!set.has(b.i) || !owner[b.i]) continue;
    if (CFG.buildings[b.type].farm) { b.floodTill = t + CLIM.season; farms++; }
    else if (b.type === 'settlement') { const C = countryAt(b.i); if (C && !lost.has(C)) { lost.add(C); for (const r of ['wheat', 'wood', 'stone']) C.res[r] *= 0.9; } climHit(b, 0.25); }
    else if (Math.random() < (d.k === 'tsunami' ? 0.5 : 0.3) && climHit(b) === 'damaged') dmg++;
  }
  for (const R2 of roads) if (R2.tiles && R2.tiles.some(i => set.has(i))) { R2.works = Math.max(R2.works || 0, d.end); R2.floodBy = d.id; }
  climHurtNations(d.x, d.y, d.r, 0.05);
  disNote(d.k === 'tsunami' ? '🌊 The tsunami strikes' : '🌊 Flood', `The sea is over the low coast near ${placeName(0, d.x, d.y)}. ${farms ? `${farms} farm${farms > 1 ? 's' : ''} lost this season's harvest. ` : ''}${dmg ? `${dmg} building${dmg > 1 ? 's' : ''} damaged. ` : ''}${lost.size ? 'Settlements lost a tenth of their wheat, wood and stone. ' : ''}Roads under water are closed until it drains (about 90 s). Walls along a coast hold the sea back.`,
    [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
  // walls hold the sea back: tiles behind (or on) one of your walls stay dry
  if (game.walls.length) d.tiles = d.tiles.filter(i => !WBLK[i] && !wallShield(i));
}
const wallShield = i => { const x = i % W, y = (i / W) | 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { if (inb(x + dx, y + dy) && WBLK[idx(x + dx, y + dy)] && coastD(idx(x + dx, y + dy)) < coastD(i)) return true; } return false; };
// ---- wildfire: it spreads with the wind through what burns; roads, water and bare land stop it; rain puts it out ----
function flam(i) {
  if (WORLD || !isLand(i) || biome[i] !== GRASS || NET[i] || (SCAR && SCAR[i])) return 0;
  const dp = depositOf[i] >= 0 ? deposits[depositOf[i]].type : null;
  if (dp === 'forest') return 1;
  if (dp === 'wheat') return 0.7;
  if (!VEG) return 0.5;
  return [0.55, 0.3, 0.9, 1, 1, 0.2, 0.9][VEG[i]];
}
function fireStep(d, dt) {
  const t = game.time, G = WXG[0], wd = windDir(d.y);
  d.acc = (d.acc || 0) + dt;
  if (d.acc < 0.5) return;
  d.acc = 0;
  const next = [], on = new Set(d.burn.map(p => p[0]));
  let crew = d.crew || 0;
  for (const [i, t0] of d.burn) {
    const x = i % W, y = (i / W) | 0, c = G ? (y >> 4) * G.gw + (x >> 4) : -1;
    if (c >= 0 && G.rain[c]) { burnOut(d, i); continue; }   // rain puts it out
    if (crew > 0 && Math.random() < 0.15 * Math.min(4, crew / 10)) { burnOut(d, i, true); crew -= 0.5; continue; }   // your troops beat it out
    if (t - t0 > 5) { burnOut(d, i); continue; }
    next.push([i, t0]);
    const b = buildingAt(i);
    if (b && !b._fireAt && Math.random() < 0.5) { b._fireAt = t; if (climHit(b, 0.2)) d.dmg = (d.dmg || 0) + 1; }
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const j = idx(nx, ny);
      if (on.has(j)) continue;
      const p = flam(j) * 0.4 * (dx === wd ? 1.8 : dx === -wd ? 0.4 : 0.8);
      if (p > 0 && Math.random() < p && d.burnt.length + next.length < 1200) { next.push([j, t]); on.add(j); }
    }
  }
  if (next.length > 450) next.length = 450;
  d.burn = next;
  if (!d.burn.length) {
    d.st = 'done';
    if (d.crewFrom != null) { const g = buildingAt(d.crewFrom); if (g) g.units = (g.units || 0) + (d.crewN || 0); }
    toast(`🔥 The wildfire is out: ${d.burnt.length} tiles burnt${d.dmg ? `, ${d.dmg} building${d.dmg > 1 ? 's' : ''} damaged` : ''}. The forest grows back in a few years.`);
  }
}
function burnOut(d, i, saved) {
  if (saved) return;
  if (!SCAR || !SCAR[i]) { climScar(0, i, 2, game.time + CLIM.year2); d.burnt.push(i); }
}
// send up to 40 troops from your nearest fortress or base to fight it (they come back when it's out)
function fireTroops(id) {
  const d = CL.dis.find(q => q.id === id && q.k === 'fire' && q.st !== 'done');
  if (!d) return toast('That fire is out');
  if (d.crew) return toast('Troops are already fighting it');
  const g = onWorld(0, () => garrisons().filter(b => owner[b.i] && (b.units || 0) >= 1).sort((p, q) => tileDist(p.i, d.x, d.y) - tileDist(q.i, d.x, d.y))[0]);
  if (!g) return toast('No troops to send: build a fortress or a base');
  const n = Math.min(40, Math.floor(g.units));
  g.units -= n; d.crew = n; d.crewN = n; d.crewFrom = g.i;
  toast(`🚒 ${n} troops are fighting the fire`);
}
// ---- drought: the harvest halved for a season; at its end the desert has crept a little into the land at its edge ----
function droughtCreep(d) {
  onWorld(0, () => {
    let n = 0;
    for (let k = 0; k < 4000 && n < 30; k++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * d.r, x = Math.floor(d.x + Math.cos(a) * r), y = Math.floor(d.y + Math.sin(a) * r);
      if (!inb(x, y)) continue;
      const i = idx(x, y);
      if (biome[i] !== GRASS || building[i] || depositOf[i] >= 0) continue;
      if (!DIRS4.some(([dx, dy]) => inb(x + dx, y + dy) && biome[idx(x + dx, y + dy)] === DESERT)) continue;
      biome[i] = DESERT; climLand(0, i, DESERT); repaintTile(i); n++;
    }
  });
}
// ---- meteors: a crater where it lands (the Moon too); what stood there is gone; sometimes metal left in the crater ----
function meteorHit(d, x, y, R) {
  (d.hits || (d.hits = [])).push([x, y, R, game.time]);   // (v97: its crater glows a while)
  if (d.shower) { d.left = (d.left || 0) - 1; d.next = game.time + 4 + Math.random() * 6; if (d.left <= 0) d.shower = 0; }
  let wrecked = 0;
  for (const { b, d: dd } of climNear(x, y, R * 1.15, true)) { if (dd <= R * 1.15) { climWreck(b); wrecked++; } }
  for (const w of game.walls) { let k = 0; for (const t of w.tiles) if (Math.hypot(t % W + 0.5 - x, ((t / W) | 0) + 0.5 - y) <= R) k++; if (k) damageWall(w, 8 * k); }
  const i0 = idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1));
  if (biome[i0] !== OCEAN) {
    stampCrater(x, y, R);
    CL.craters.push([WORLD, Math.round(x * 10) / 10, Math.round(y * 10) / 10, Math.round(R * 10) / 10]);
    if (Math.random() < 0.35) {                     // metal from the rock that fell
      const r = Math.random(), type = r < 0.6 ? 'iron' : r < 0.9 ? 'cobalt' : 'uranium', tiles = [];
      for (let dy = -Math.ceil(R); dy <= R; dy++) for (let dx = -Math.ceil(R); dx <= R; dx++) {
        const j = idx(clamp(Math.floor(x) + dx, 0, W - 1), clamp(Math.floor(y) + dy, 0, H - 1));
        if (dx * dx + dy * dy <= R * R * 0.5 && depositOf[j] < 0 && !building[j] && isLand(j)) tiles.push(j);
      }
      if (tiles.length >= 3) { addDeposit(type, tiles.slice(0, 10)); for (const t of tiles.slice(0, 10)) repaintTile(t); CL.deps.push([WORLD, type, tiles.slice(0, 10)]); d.gift = type; }
    }
  }
  game.blasts.push({ x, y, t: 0, R: R * 1.3, life: 2.2, big: true, nuke: false, seed: (x * 31 + y * 17) | 0 });
  game.scorch.push({ x, y, R: R * 1.4, t: 0 });
  if (wrecked) recomputeBuildings();
  if (!d.toldHit) {
    d.toldHit = true;
    disNote('☄ A meteor struck ' + WORLDS[d.w].name, `It struck near ${placeName(d.w, x, y)} and left a crater${wrecked ? `: ${wrecked} building${wrecked > 1 ? 's' : ''} destroyed` : ''}.${d.gift ? ` It left ${d.gift} in the crater.` : ''}${d.shower ? ' More are falling: a meteor shower.' : ''}`,
      [{ label: 'Show me', act: () => disFocus(d) }], null, () => disFocus(d), true);
  }
}
// ---- (2026-12-16, owner) a nuclear blast scars the land, and the scar is not permanent: it fades slowly from the outside
// in. A hydrogen bomb leaves a large blackened crater (about a year to fade: a year is the four seasons); an atom bomb a
// smaller, lighter one with a green tinge that takes longer (closer to two years). Only the trees go (they grow back after
// 7-10 minutes for a hydrogen bomb, 20-30 for an atom bomb, longer the nearer the middle); gold and everything else stay;
// uranium goes only on a direct hit, and even then not for certain. Home world only, like the climate's other marks.
const NUKE_SCAR = { h: { scar: 4, rings: [4, 6, 7], rr: 0.75, fade: 1920, trees: [420, 600] }, a: { scar: 5, rings: [5, 5, 8], rr: 0.7, fade: 3600, trees: [1200, 1800] }, direct: 2, uranium: 0.5 };   // (fade and the direct-hit share: the AI's)
function nukeScar(x, y, R, hb) {
  if (WORLD) return;
  const S = hb ? NUKE_SCAR.h : NUKE_SCAR.a, t = game.time, CR = R * S.rr, cx = Math.floor(x), cy = Math.floor(y);
  if (!TREEOFF) TREEOFF = new Map();
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const d = Math.hypot(dx, dy);
    if (d > R || !inb(cx + dx, cy + dy)) continue;
    const i = idx(cx + dx, cy + dy);
    if (!isLand(i) || biome[i] === POLAR) continue;
    const dep = depositOf[i], tree = dep >= 0 && deposits[dep] && deposits[dep].type === 'forest';
    const treeUntil = tree ? Math.round(t + S.trees[0] + (S.trees[1] - S.trees[0]) * (1 - d / R)) : 0;
    if (tree) TREEOFF.set(i, Math.max(TREEOFF.get(i) || 0, treeUntil));
    if (d <= CR && (!SCAR || !SCAR[i] || SCAR[i] >= 4)) {
      const until = Math.round(t + S.fade * (0.3 + 0.7 * (1 - d / CR)));   // the rim fades first, the middle last
      const code = S.rings[d < CR * 0.45 ? 0 : d < CR * 0.8 ? 1 : 2];   // darkest at the heart, paler towards the rim
      climScarRaw(i, code); CL.landEd.push([0, i, biome[i], code, until, treeUntil]); craterFree(i); repaintTile(i);
    } else if (tree) { if (!SCAR) SCAR = new Uint8Array(N); CL.landEd.push([0, i, biome[i], 0, 0, treeUntil]); repaintTile(i); }
  }
  // uranium: only a direct hit, and not for certain
  const hit = new Set();
  for (let dy = -NUKE_SCAR.direct; dy <= NUKE_SCAR.direct; dy++) for (let dx = -NUKE_SCAR.direct; dx <= NUKE_SCAR.direct; dx++) {
    if (!inb(cx + dx, cy + dy)) continue;
    const dep = depositOf[idx(cx + dx, cy + dy)];
    if (dep >= 0 && deposits[dep] && deposits[dep].type === 'uranium') hit.add(dep);
  }
  for (const dep of hit) if (Math.random() < NUKE_SCAR.uranium) {
    const tiles = deposits[dep].tiles.slice();
    climDepGone(tiles); CL.deps.push([0, '-', tiles]);   // (kept, so a reload takes it away again)
  }
  game.landDirty = true;
}
// (2026-12-17, owner: scarred land "should belong to no one. and yes, it should be hard to claim for h bombs and even
// harder for regular nukes") a crater tile is nobody's any more, yours too, and what stood on it is gone
function craterFree(i) {
  const x = i % W, y = (i / W) | 0;
  if (aiOf[i]) {
    const n = game.nations[aiOf[i] - 1];
    n.tiles = Math.max(0, n.tiles - 1); n.sx -= x; n.sy -= y; if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; }
    aiOf[i] = 0; n.front && n.front.delete(i); n.warFront && n.warFront.delete(i);
    if (building[i]) removeBuilding(i);
  } else if (owner[i]) {
    const c = countryAt(i);
    if (building[i] === BLD_CODE.settlement) loseSettlement(i);
    if (building[i]) removeBuilding(i);
    if (c) {
      c.tiles--; c.sx -= x; c.sy -= y; if (c.tiles) { c.lx = c.sx / c.tiles + 0.5; c.ly = c.sy / c.tiles + 0.5; }
      if (biome[i] === MOUNTAIN) c.geo.mtn--; else if (biome[i] === DESERT) c.geo.desert--;
      if (isCoastal(i)) c.geo.coast--;
    }
    owner[i] = 0; countryOf[i] = -1; game.ownedCount--; game.netDirty = true;
  } else return;
  for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) { const nb = idx(x + dx, y + dy); paintTerr(nb); if (owner[nb]) frontier.add(i); }
  paintTerr(i); game.landDirty = game.bldDirty = true;
}
// how much harder a scarred tile is to claim: a hydrogen bomb's crater, and an atom bomb's even more (it lasts longer too)
const CRATER_CLAIM = { 4: 4, 6: 4, 7: 4, 5: 7, 8: 7 };   // by scar code (the AI's numbers)
function craterClaim(i) { return !WORLD && SCAR && SCAR[i] >= 4 ? CRATER_CLAIM[SCAR[i]] || 1 : 1; }
// a deposit's tiles stop being a deposit (a nuclear direct hit on uranium)
function climDepGone(tiles) {
  for (const t of tiles) if (depositOf[t] >= 0) { const dp = deposits[depositOf[t]]; dp.tiles = dp.tiles.filter(x => x !== t); depositOf[t] = -1; repaintTile(t); }
}
// one crater: a raised rim round a dusty floor (as the Moon's own craters are drawn), made the same way every time
function stampCrater(cx, cy, R) {
  for (let dy = -Math.ceil(R + 2); dy <= R + 2; dy++) for (let dx = -Math.ceil(R + 2); dx <= R + 2; dx++) {
    const x = Math.floor(cx + dx), y = Math.floor(cy + dy);
    if (!inb(x, y)) continue;
    const i = idx(x, y), d = Math.hypot(dx, dy) / R;
    if (!isLand(i) || biome[i] === POLAR) continue;
    if (d < 0.82) { detail[i] = Math.max(0, detail[i] - 0.22 * (1 - d)); if (biome[i] === MOUNTAIN || biome[i] === GRASS) biome[i] = DESERT; if (!WORLD) climScarRaw(i, 3); }
    else if (d < 1.08 && R > 2.2) { biome[i] = MOUNTAIN; elev[i] = Math.max(elev[i], mtnLevel + (maxElev - mtnLevel) * 0.3 * (1.08 - d) / 0.26); }
    else if (d < 1.35) detail[i] = Math.min(1, detail[i] + 0.08);
    repaintTile(i);
  }
}
// ---- the climate's changes to the land, kept so a reload brings them back ----
function climScarRaw(i, v) { if (!SCAR) SCAR = new Uint8Array(N); if (!SCAR[i] && v) scarN++; else if (SCAR[i] && !v) scarN--; SCAR[i] = v; }
function climScar(w, i, v, until) { if (w) return; climScarRaw(i, v); CL.landEd.push([0, i, biome[i], v, until || 0]); repaintTile(i); }
function climLand(w, i, b) { CL.landEd.push([w, i, b, 0, 0]); }
// apply the saved changes for world w (it has just been made, or the save loaded)
function climEdits(w) {
  onWorld(w, () => {
    for (const [w2, x, y, R] of CL.craters) if (w2 === w) stampCraterQuiet(x, y, R);
    for (const [w2, i, b, v, until, tr] of CL.landEd) if (w2 === w) { biome[i] = b; if (!w && v && (!until || until > game.time)) climScarRaw(i, v); if (!w && tr && tr > game.time) { if (!TREEOFF) TREEOFF = new Map(); if (!SCAR) SCAR = new Uint8Array(N); TREEOFF.set(i, tr); } }
    if (!w) (CL.born || []).forEach((V, j) => volcStamp(V, (VOLC_NEW ? VGEN.length : 0) + j));   // volcanoes a quake raised (v102)
    for (const [w2, type, tiles] of CL.deps) if (w2 === w) { if (type === '-') { climDepGone(tiles); continue; } const ft = tiles.filter(t => depositOf[t] < 0); if (ft.length) addDeposit(type, ft); }
    if (!w) VOLC = null, COAST = null;
    if (terrainCtx) paintTerrain();
  });
}
function stampCraterQuiet(x, y, R) { const rp = repaintTile; try { repaintTile = () => {}; stampCrater(x, y, R); } finally { repaintTile = rp; } }
// burnt forest grows back after two years; ash turns to rich soil
function climFxExpire() {
  const t = game.time;
  for (const f of CL.fx) if (f.then === 'rich' && t > f.until) { f.then = null; CL.fx.push({ k: 'rich', w: f.w, x: f.x, y: f.y, r: f.r, farm: 1.3, until: t + CLIM.year2 }); }
  if (CL.fx.length > 30 || CL.fx.some(f => t > f.until)) CL.fx = CL.fx.filter(f => t <= f.until);
  if (scarN && (CL.regrowAt || 0) < t) {
    CL.regrowAt = t + 10;
    let any = false;
    CL.landEd = CL.landEd.filter(e => { if (e[3] === 2 && e[4] && e[4] < t) { onWorld(0, () => { if (SCAR && SCAR[e[1]] === 2) { climScarRaw(e[1], 0); repaintTile(e[1]); } }); any = true; return false; } return true; });
    if (any) toast('🌲 A burnt forest has grown back');
    // (2026-12-16) a nuclear crater fades tile by tile, and the trees it stripped grow back
    let trees = false;
    CL.landEd = CL.landEd.filter(e => {
      if (e[3] < 4 && !e[5]) return true;
      let keep = false;
      if (e[5]) { if (e[5] < t) { e[5] = 0; if (TREEOFF) TREEOFF.delete(e[1]); onWorld(0, () => repaintTile(e[1])); trees = true; } else keep = true; }
      if (e[3] >= 4) { if (e[4] && e[4] < t) { e[3] = 0; onWorld(0, () => { if (SCAR && SCAR[e[1]] >= 4) { climScarRaw(e[1], 0); repaintTile(e[1]); } }); } else keep = true; }
      return keep;
    });
    if (trees && !CL.treesTold) { CL.treesTold = true; toast('🌲 The forests round the blast are growing back'); }
  }
}
// where a quake can strike: along a fault (home: a few long faults, made from the seed; Moon and Aries: anywhere)
function quakeSpot(w) {
  if (w) return climSpot(w, i => isLand(i), 40);
  const F = faults();
  return climSpot(0, (i, x, y) => F.some(f => distToSeg(x, y, f) < 14), 60);
}
let FAULTS = null;
// v97 (owner, 2026-12-07: earthquakes "should also have a more noticeable effect, sometimes creating small mountains or
// valleys in an earthquake lightning shape (draw inspiration from the form of real earthquakes) sometimes it could unearth
// a new resource vein as well"). As real surface ruptures do: a big quake breaks the ground along its fault in short
// straight pieces that step left and right (en echelon), with a few splays branching off; a thrust pushes the ground up
// into a pressure ridge (new mountain tiles), a normal fault drops it into a rift (a long dark valley). Sometimes the
// break lays bare a vein of ore along it. (AI's numbers: RUPT.) Returns what to tell the player, or ''.
const RUPT = { minMag: 5.8, len: 1.1, segMin: 2.5, segMax: 6, jag: 0.55, vein: 0.3 };
function quakeRupture(d) {
  if (d.mag < RUPT.minMag || Math.random() > clamp((d.mag - 5.5) / 1.5, 0.2, 1)) return '';
  return onWorld(d.w, () => {
    let ang = Math.random() * Math.PI;
    if (!d.w) {                                    // along the nearest fault
      let bd = 1e9;
      for (const f of faults()) { const dd = distToSeg(d.x, d.y, f); if (dd < bd) { bd = dd; ang = Math.atan2(f[3] - f[1], f[2] - f[0]); } }
    }
    const L = clamp(d.r * RUPT.len, 10, 70);
    const walk = (x, y, a, len, jag) => {          // short straight pieces, stepping left and right of the strike
      const pts = [[x, y]]; let s0 = 0, side = Math.random() < 0.5 ? 1 : -1;
      while (s0 < len) { const seg = RUPT.segMin + Math.random() * (RUPT.segMax - RUPT.segMin), aa = a + side * (0.15 + Math.random() * jag); side = -side; x += Math.cos(aa) * seg; y += Math.sin(aa) * seg; s0 += seg; pts.push([x, y]); }
      return pts;
    };
    const main = walk(d.x, d.y, ang + Math.PI, L / 2, RUPT.jag).reverse().concat(walk(d.x, d.y, ang, L / 2, RUPT.jag).slice(1));
    const lines = [main], nb = 1 + Math.floor(Math.random() * 3);
    for (let k = 0; k < nb; k++) { const p = main[1 + Math.floor(Math.random() * Math.max(1, main.length - 2))]; lines.push(walk(p[0], p[1], ang + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.6), L * (0.15 + Math.random() * 0.2), 0.7)); }
    const kind = d.w || Math.random() < 0.5 ? 'ridge' : 'rift';   // (rifts are drawn as scars, which only home keeps: other worlds get ridges)
    const tiles = [], seen = new Set(), wide = d.mag >= 7;
    const add = (x, y) => { if (!inb(Math.floor(x), Math.floor(y))) return; const i = idx(Math.floor(x), Math.floor(y)); if (!seen.has(i)) { seen.add(i); tiles.push(i); } };
    lines.forEach((ln, li) => { for (let k = 1; k < ln.length; k++) { const [ax, ay] = ln[k - 1], [bx, by] = ln[k], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.35); for (let s0 = 0; s0 <= n; s0++) { const x = ax + (bx - ax) * s0 / n, y = ay + (by - ay) * s0 / n; add(x, y); if (wide && li === 0) add(x - Math.sin(ang), y + Math.cos(ang)); } } });
    let changed = 0, hit = 0;
    const free = [];
    for (const i of tiles) {
      if (!isLand(i) || biome[i] === POLAR || biome[i] === ICE) continue;
      const b = buildingAt(i);
      if (b) { if (owner[b.i] && climHit(b, 0.6) === 'damaged') hit++; continue; }   // a building on the break is damaged, the ground under it stays
      if (NET[i] || WBLK[i] || depositOf[i] >= 0 || owner[i] && countryAt(i) && settlementsOf(countryAt(i)).some(q => q.i === i)) continue;
      if (kind === 'ridge') { if (biome[i] === MOUNTAIN) continue; biome[i] = MOUNTAIN; elev[i] = Math.max(elev[i], mtnLevel + 1e-3); climLand(d.w, i, MOUNTAIN); repaintTile(i); }
      else { if (SCAR && SCAR[i]) continue; climScar(0, i, 3); }
      changed++; free.push(i);
    }
    d.rup = { lines, kind, at: game.time };
    if (changed) landVer++;
    let vein = '';
    if (free.length >= 6 && Math.random() < RUPT.vein) {   // the break lays bare a seam of ore along part of it
      const kinds = (d.w ? WORLDS[d.w].deps : ['iron', 'gold', 'stone', 'cobalt', 'silicon']).filter(k => ['iron', 'gold', 'stone', 'cobalt', 'silicon'].includes(k));
      const w8 = { iron: 4, gold: 2, stone: 2, cobalt: 1.5, silicon: 1 }, tot = kinds.reduce((a, k) => a + w8[k], 0);
      let r = Math.random() * tot, type = kinds[0];
      for (const k of kinds) { r -= w8[k]; if (r <= 0) { type = k; break; } }
      const at = Math.floor(Math.random() * Math.max(1, free.length - 10)), run = free.slice(at, at + 6 + Math.floor(Math.random() * 7)).filter(i => depositOf[i] < 0 && !building[i]);
      if (run.length >= 4 && type) { addDeposit(type, run); for (const t of run) repaintTile(t); CL.deps.push([d.w, type, run]); d.vein = type; vein = ` The break has laid bare a vein of ${type} along the fault.`; }
    }
    if (!changed && !vein) return '';
    return `The fault broke the ground open: ${kind === 'ridge' ? 'a new ridge of rock has been pushed up' : 'the ground has dropped into a long rift'} along it${hit ? ` (${hit} building${hit > 1 ? 's' : ''} on the break damaged)` : ''}.${vein}`;
  });
}
// v102 (owner: "there is a small chance they can appear with an earthquake", on any map, older ones too): a strong quake at
// home may open a new vent nearby, as Paricutin rose out of a Mexican cornfield in 1943 after weeks of tremors: a cinder
// cone in open country (never on buildings, roads or a town), which erupts soon after. (AI's numbers: VBORN.)
const VBORN = { minMag: 6, chance: 0.06, near: 25, soon: 40 };
function quakeVolcano(d) {
  if (d.w || d.mag < VBORN.minMag || Math.random() > VBORN.chance || (CL.born || []).length >= 6) return '';
  return onWorld(0, () => {
    const used = new Set(volcanoes().map(V => V.name)), name = VNAMES.find(n => !used.has(n)) || 'Mount Nova';
    for (let t = 0; t < 60; t++) {
      const a = Math.random() * 6.283, r = 4 + Math.random() * VBORN.near, x = Math.round(d.x + Math.cos(a) * r), y = Math.round(d.y + Math.sin(a) * r);
      if (!inb(x, y) || volcanoes().some(V => Math.hypot(V.x - x, V.y - y) < 14)) continue;
      const i = idx(x, y);
      if (!isLand(i) || biome[i] === MOUNTAIN || biome[i] === POLAR) continue;
      let clear = true;
      for (let dy = -6; dy <= 6 && clear; dy++) for (let dx = -6; dx <= 6 && clear; dx++) { if (!inb(x + dx, y + dy)) { clear = false; break; } const j = idx(x + dx, y + dy); if (dx * dx + dy * dy <= 36 && (building[j] || NET[j] || WBLK[j] || !isLand(j))) clear = false; }
      if (!clear) continue;
      const s = Math.random() * 6.283, V = { kind: 'cinder', cx: x, cy: y, x: x + 0.5, y: y + 0.5, i, R: VKIND.cinder.R * (0.9 + Math.random() * 0.25), seed: s, ch: [s, s + 2.4, s + 4.1], name, born: game.time };
      if (!CL.born) CL.born = [];
      CL.born.push(V);
      volcStamp(V, volcAll().length - 1);
      for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) if (inb(x + dx, y + dy)) repaintTile(idx(x + dx, y + dy));
      VOLC = null; landVer++;
      disStart('volcano', 0, { x: V.x, y: V.y, soon: VBORN.soon });
      return `<b>The ground has split open in the fields nearby: a new volcano, ${name}, is rising out of it.</b> It will erupt soon.`;
    }
    return '';
  });
}
function faults() {
  if (FAULTS) return FAULTS;
  FAULTS = [];
  for (let k = 0; k < 6; k++) {
    const a = hash2(k, 1, SEED + 991) * Math.PI * 2, d = Math.sqrt(hash2(k, 2, SEED + 991)) * DISK_R0 * 0.8, ang = hash2(k, 3, SEED + 991) * Math.PI, L = DISK_R0 * (0.3 + hash2(k, 4, SEED + 991) * 0.5);
    const x = DISK.cx + Math.cos(a) * d, y = DISK.cy + Math.sin(a) * d;
    FAULTS.push([x - Math.cos(ang) * L / 2, y - Math.sin(ang) * L / 2, x + Math.cos(ang) * L / 2, y + Math.sin(ang) * L / 2]);
  }
  return FAULTS;
}
function distToSeg(x, y, [ax, ay, bx, by]) { const vx = bx - ax, vy = by - ay, t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(ax + vx * t - x, ay + vy * t - y); }
// ---- severe weather over your land: hurricanes and tornadoes damage what lies in their path; a hurricane coming
// ashore sends the sea over the coast; thunderstorms throw lightning (a fire, or a power plant knocked out) ----
function wxSevere(dt) {
  if (!disOn() || climT() < CLIM.grace) return;
  const S = WXS[0];
  if (!S) return;
  onWorld(0, () => {
    for (const s of S.list) {
      const p = s.p;
      if (!p || p.str < 0.4) continue;
      if (s.type === 'hurricane' || s.type === 'tornado') {
        const core = s.type === 'tornado' ? p.r * 0.6 : p.r * 0.35, per = s.type === 'tornado' ? 0.25 : 0.012;
        for (const { b } of climNear(p.x, p.y, core)) if (b.type !== 'settlement' && Math.random() < per * dt * (s.type === 'hurricane' && coastD(b.i) <= 3 ? 2 : 1) && climHit(b)) { s.dmg = (s.dmg || 0) + 1; }
        if (s.type === 'hurricane' && !s.surged) {
          const i = idx(clamp(Math.floor(p.x), 0, W - 1), clamp(Math.floor(p.y), 0, H - 1));
          if (biome[i] !== OCEAN && game.buildings.some(b => owner[b.i] && Math.hypot(b.i % W - p.x, ((b.i / W) | 0) - p.y) < 40)) {
            s.surged = true;
            disNote('🌀 A hurricane comes ashore', `It has reached the coast near ${placeName(0, p.x, p.y)}: its wind damages what lies in its path, and the storm surge brings the sea over the low coast.`, [{ label: 'Show me', act: () => { cam.x = p.x; cam.y = p.y; cam.zoom = Math.max(cam.zoom, 3); } }], null, null, true, 'weather');
            const d = { id: ++CL.seq, k: 'flood', w: 0, x: p.x, y: p.y, r: 40, at: game.time, st: 'on', t0: game.time };
            CL.dis.push(d); floodStrike(d);
          }
        }
      } else if (s.type === 'storm' && Math.random() < 0.03 * dt) {
        const a = Math.random() * 6.283, r = Math.random() * p.r * 0.5, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r, i = idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1));
        CL.bolts = (CL.bolts || []).filter(q => game.time - q.t < 0.6); CL.bolts.push({ x, y, t: game.time });
        if (game.research.done.has('electricity') && game.buildings.some(b => owner[b.i] && Math.hypot(b.i % W - x, ((b.i / W) | 0) - y) < 8)) continue;   // lightning rods
        const b = buildingAt(i);
        if (b && owner[b.i] && ['burner', 'oilplant', 'reactor', 'solar', 'receiver'].includes(b.type) && !b.site) { b.zapped = game.time + 30; game.bldDirty = true; floatText(x, y - 1, '⚡ Lightning: power plant out for 30 s', '#ffe36a'); }
        else if (flam(i) > 0.5 && seasonAt(y) === 1 && !CL.dis.some(q => q.k === 'fire' && q.st !== 'done')) disStart('fire', 0);
      }
    }
  });
}

// ---------- events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten) ----------
function evStep() {
  if (LAB && !LAB.ev) return;                      // the test lab: only its own (v96)
  const t = game.time;
  if (!CL.evNext) CL.evNext = t + 600 + Math.random() * 240;
  if (t < CL.evNext || TUT.on) return;
  CL.evNext = t + CLIM.evEvery[0] + Math.random() * (CLIM.evEvery[1] - CLIM.evEvery[0]);
  onWorld(0, () => {
    const Cs = game.countries.filter(c => c.alive && c.tiles && settlementsOf(c).length);
    if (!Cs.length) return;
    const C = Cs[(Math.random() * Cs.length) | 0], L = scopeWarn();
    const farms = game.buildings.some(b => owner[b.i] && countryAt(b.i) === C && CFG.buildings[b.type].farm);
    const mines = game.buildings.filter(b => owner[b.i] && countryAt(b.i) === C && ['camp', 'rig', 'derrick', 'refinery'].includes(b.type) && !b.site);
    const coast = settlementsOf(C).filter(S => coastD(S.i) <= 6);
    const hurt = game.nations.filter(n => n.alive && n.climHit && t - n.climHit.t < 300);
    const E = [['migrants', 1.2]];                  // (2.0: comets come by themselves, js/64)
    E.push(['strike', 0.8 * strikeK(C)]);          // (1.65, owner) gold and hard work make it likelier; much rarer when things are good; on Peaceful too: it is your own doing (1.65.1, owner)
    if (farms) E.push(['bumper', 1.2], ['pests', 0.9]);
    if (mines.length && disOn()) E.push(['collapse', 0.7]);
    if (coast.length) E.push(['wreck', 0.8]);
    if (hurt.length) E.push(['aid', 2.5]);
    if (disOn()) E.push(['bandits', 0.8]);
    E.push(['goldrush', 0.6]);
    if (L >= 4) E.push(['signal', 0.4]);
    earlyEvents(C, E);                             // the early ages' events: merchant, ruins, a royal wedding (v89)
    let tot = 0; for (const e of E) tot += e[1];
    let r = Math.random() * tot, k = E[0][0];
    for (const e of E) { r -= e[1]; if (r <= 0) { k = e[0]; break; } }
    evRun(k, C, { mines, coast, hurt });
  });
}
function evRun(k, C, X) {
  const t = game.time, S = settlementsOf(C)[0], go = () => { if (S) { cam.anim = null; cam.x = S.i % W + 0.5; cam.y = ((S.i / W) | 0) + 0.5; cam.zoom = Math.max(cam.zoom, 5); } };
  const ev = (title, body, buttons) => notify(title, body, buttons || [{ label: 'Show me', act: go }], null, go, true);
  if (EARLY_EV[k]) { EARLY_EV[k](C, go); return; }
  if (k === 'bumper') { CL.fx.push({ k, w: 0, c: C.id, farm: 2, until: t + CLIM.season }); ev('🌾 A bumper harvest', `The fields of ${C.short} are heavy with grain: twice the wheat this season.`); }
  else if (k === 'pests') { CL.fx.push({ k, w: 0, c: C.id, farm: 0.7, until: t + CLIM.season }); ev('🐛 Pests in the fields', `Pests have got into ${C.short}'s fields: the harvest there is down by almost a third this season.`); }
  else if (k === 'comet') { CL.comet = t + 240; ev('☄ A comet in the sky', 'A bright comet hangs in the night sky. Everyone is talking about the heavens: research is 10% faster for four minutes.', [{ label: 'Lovely', act: () => {} }]); }
  else if (k === 'migrants') {
    const n = 20 + Math.floor(Math.random() * 40);
    notify('🧳 Migrants at the border', `${n} people have come to ${C.short} looking for a new home. They will need housing and wheat.`,
      [{ label: 'Take them in', cls: 'go', act: () => { const room = Math.max(0, (C.cap || 0) - C.people); const k2 = Math.min(n, Math.floor(room)); C.people += k2; toast(k2 < n ? `${k2} settled in ${C.short} (no room for the rest)` : `${n} new people in ${C.short}`); } },
        { label: 'Turn them away', act: () => toast('They move on') }], null, go, true);
  } else if (k === 'strike') {
    // (1.65, owner: "raise the price when they boycott") their price grows with the number of haulers; what they say
    // follows why they stopped: too little gold, or too much work
    const nh = game.cars.filter(v => v.country === C.id).length, price = Math.max(RLM.strike.min, RLM.strike.perHauler * nh), R = realmOf(C);
    const why = (C.res.gold || 0) < 150 ? pickOne([`${C.short}'s haulers say they haven't been paid properly in weeks.`, `"No coin, no cart!" ${C.short}'s haulers have downed tools: the treasury is thin and they know it.`])
      : (R.busy || 0) > 0.8 ? pickOne([`${C.short}'s haulers have been worked off their feet. They have stopped until they get a rest and a raise.`, `Dawn to dusk, every day: ${C.short}'s haulers are exhausted, and they've stopped work.`])
      : `${C.short}'s haulers have stopped work until they get a little more.`;
    typeof tip === 'function' && tip('strike'); notify('✊ The haulers are on strike', `${why} Pay ${price} gold, or they sit for a minute.`,
      [{ label: `Pay ${price} gold`, cls: 'go', act: () => { if ((C.res.gold || 0) >= price) { C.res.gold -= price; toast('Back to work'); } else { CL.strike = { c: C.id, until: game.time + 60 }; toast(`${C.short} hasn't the gold: they sit for a minute`); } } },
        { label: 'Let them sit', act: () => { CL.strike = { c: C.id, until: game.time + 60 }; } }], null, go, true);
  } else if (k === 'collapse') {
    const b = X.mines[(Math.random() * X.mines.length) | 0];
    if (climHit(b)) ev('⛏ A mine has collapsed', `A ${CFG.buildings[b.type].name.toLowerCase()} in ${C.short} caved in. It stops until your haulers bring stone and wood to shore it up again.`, [{ label: 'Show me', act: () => { cam.x = b.i % W + 0.5; cam.y = ((b.i / W) | 0) + 0.5; cam.zoom = Math.max(cam.zoom, 8); } }]);
  } else if (k === 'wreck') {
    const r = ['iron', 'wood', 'gold', 'stone'][(Math.random() * 4) | 0], n = 40 + Math.floor(Math.random() * 80), S2 = X.coast[0];
    storeIn(C, { [r]: n });
    ev('⚓ A shipwreck', `A ship broke up off ${C.short}'s coast. Its cargo washed ashore and your haulers brought in ${n} ${r}.`, [{ label: 'Show me', act: () => { cam.x = S2.i % W + 0.5; cam.y = ((S2.i / W) | 0) + 0.5; cam.zoom = Math.max(cam.zoom, 5); } }]);
  } else if (k === 'aid') {
    const n = X.hurt[0], what = ['wheat', 'stone'][(Math.random() * 2) | 0], amt = 100;
    notify(`🤝 ${n.full || n.short} asks for help`, `A disaster has struck ${n.short}. They ask you for ${amt} ${what} to rebuild.`,
      [{ label: `Send ${amt} ${what}`, cls: 'go', act: () => { if ((C.res[what] || 0) >= amt) { C.res[what] -= amt; n.stock = n.stock || resBox(); n.stock[what] = (n.stock[what] || 0) + amt; addOp('P', n.id, 15); toast(`${n.short} won't forget this (opinion +15)`); } else toast(`${C.short} hasn't ${amt} ${what} to spare`); } },
        { label: 'Not now', act: () => { addOp('P', n.id, -3); } }], null, null, true);
    n.climHit = null;
  } else if (k === 'bandits') {
    notify('🗡 Bandits on the roads', `Bandits are robbing ${C.short}'s haulers. Send troops to clear them out, pay them off, or let them be (they take a tenth of its wood and stone).`,
      [{ label: 'Send troops', cls: 'go', act: () => { const g = garrisons().filter(b => owner[b.i] && countryAt(b.i) === C && (b.units || 0) >= 3)[0]; if (g) { const lost = 1 + Math.floor(Math.random() * 4); g.units -= lost; toast(`The bandits are gone (${lost} troops lost)`); } else { C.res.wood *= 0.9; C.res.stone *= 0.9; toast(`${C.short} has no troops: the bandits took their share`); } } },
        { label: 'Pay 60 gold', act: () => { if ((C.res.gold || 0) >= 60) { C.res.gold -= 60; toast('They take the gold and go'); } else { C.res.wood *= 0.9; C.res.stone *= 0.9; toast('Not enough gold: they took their share'); } } },
        { label: 'Let them be', act: () => { C.res.wood *= 0.9; C.res.stone *= 0.9; } }], null, go, true);
  } else if (k === 'goldrush') {
    const p = climSpot(0, i => isLand(i) && biome[i] !== OCEAN && depositOf[i] < 0 && !building[i] && countryAt(i) === C, 25);
    if (!p) return;
    const tiles = growBlob(Math.floor(p.x), Math.floor(p.y), 6, j => isLand(j) && depositOf[j] < 0 && !building[j]);
    if (!tiles) return;
    addDeposit('gold', tiles); for (const tt of tiles) repaintTile(tt); CL.deps.push([0, 'gold', tiles]);
    const room = Math.max(0, (C.cap || 0) - C.people); C.people += Math.min(15, room);
    ev('✨ Gold!', `Prospectors found gold in ${C.short}. People are flocking in. Build a miner's camp on it.`, [{ label: 'Show me', act: () => { cam.x = p.x; cam.y = p.y; cam.zoom = Math.max(cam.zoom, 8); } }]);
  } else if (k === 'signal') {
    ev('📡 A strange signal', 'Your great telescope has caught a faint, regular signal from far beyond the solar system. It repeats every few hours. Nobody knows what it means.', [{ label: 'Curious', act: () => {} }]);
  }
}
// (1.65, owner) how likely a strike is: gold and hard work above all; much less likely when things are good (AI's numbers)
function strikeK(C) {
  const R = C.realm || {}, g = C.res.gold || 0;
  const poor = g < 50 ? 2 : g < 150 ? 1 : g < 400 ? 0.5 : 0.25, work = (R.busy || 0) > 0.9 ? 2 : (R.busy || 0) > 0.75 ? 1 : 0.4, mood = (R.m || 60) >= 70 ? 0.25 : (R.m || 60) >= 55 ? 0.6 : 1.2;
  return Math.min(3, poor * work * mood);
}
const climResearchK = () => (CL.comet && game.time < CL.comet ? 1.1 : 1);
const struck = cid => !!(CL.strike && game.time < CL.strike.until && CL.strike.c === cid);

// ---------- drawing: snow, autumn, the climate map, the weather, the disasters ----------
// pictures made once per world, 1 px a tile: its land (white, for the snow), its deciduous forests (for autumn), its bands
const CLMASK = {};
function climMasks(w) {
  if (CLMASK[w]) return CLMASK[w];
  for (const k in CLMASK) delete CLMASK[k];       // only the world in view keeps its pictures (12 MB each on a phone; v89)
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const snow = mk(), fall = mk(), band = mk(), gs = snow.getContext('2d'), gf = fall.getContext('2d'), gb = band.getContext('2d');
  const is = gs.createImageData(W, H), iF = gf.createImageData(W, H), ib = gb.createImageData(W, H), ds = is.data, df = iF.data, db = ib.data;
  const thin = climOf(w).air === 'thin', bandCol = [[40, 150, 70], [120, 180, 60], [230, 190, 90], [90, 170, 120], [70, 120, 160], [200, 220, 240]];
  for (let y = 0; y < H; y++) {
    const lat = latOf(y), bc = bandCol[bandOf(lat)];
    for (let x = 0; x < W; x++) {
      const i = y * W + x, o = i * 4;
      if (!isLand(i) || biome[i] === POLAR) continue;
      const j = hash2(x, y, SEED + 61) * 14;
      ds[o] = thin ? 236 : 240 - j; ds[o + 1] = thin ? 222 : 246 - j; ds[o + 2] = thin ? 222 : 252 - j * 0.5; ds[o + 3] = biome[i] === MOUNTAIN ? 255 : 230;
      const dep = depositOf[i] >= 0 ? deposits[depositOf[i]].type : null;
      if (!w && (dep === 'forest' || (VEG && VEG[i] === 3)) && lat >= 33 && lat < 58) { const r = hash2(x, y, SEED + 62); df[o] = 200 + r * 40; df[o + 1] = 90 + r * 70; df[o + 2] = 30; df[o + 3] = 255; }
      db[o] = bc[0]; db[o + 1] = bc[1]; db[o + 2] = bc[2]; db[o + 3] = 255;
    }
  }
  gs.putImageData(is, 0, 0); gf.putImageData(iF, 0, 0); gb.putImageData(ib, 0, 0);
  return (CLMASK[w] = { snow, fall, band });
}
// a 1 px-a-tile picture drawn over the map, only between rows yA and yB
function drawWorldRows(img, yA, yB, alpha) {
  if (yB <= yA || alpha <= 0.01 || yB < VIEW.y0 || yA > VIEW.y1) return;   // (nothing of it on screen: not drawn)
  const z = cam.zoom;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cw / 2, ch / 2); ctx.rotate(cam.rot); ctx.translate(-cam.x * z, -cam.y * z); ctx.scale(z, z);
  ctx.beginPath(); ctx.rect(0, Math.max(0, yA), W, Math.min(H, yB) - Math.max(0, yA)); ctx.clip();
  drawImgPart(img, yA, yB);
  ctx.restore();
}
// only the part of a 1 px-a-tile picture that is on screen (and between rows yA and yB) is drawn: far cheaper up close
function drawImgPart(img, yA, yB) {
  const x0 = clamp(Math.floor(VIEW.x0) - 2, 0, W), x1 = clamp(Math.ceil(VIEW.x1) + 2, 0, W), y0 = clamp(Math.max(Math.floor(VIEW.y0) - 2, Math.floor(yA)), 0, H), y1 = clamp(Math.min(Math.ceil(VIEW.y1) + 2, Math.ceil(yB)), 0, H);
  if (x1 > x0 && y1 > y0) ctx.drawImage(img, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
}
// the snow's wandering edge as points: worked out once per edge (it was 49 noise sums a cap, every frame) (v89)
const CAP_EDGE = new Map();
function capEdge(north, lat, seg, cy, R) {
  const key = north + ',' + lat + ',' + cy + ',' + R + ',' + SEED;
  let pts = CAP_EDGE.get(key);
  if (pts) return pts;
  pts = [];
  for (let k = seg; k >= 0; k--) {
    const x = k / seg * W, l = clamp(lat + (fbm(x / 70, north ? 3 : 9, SEED + 517, 3) - 0.5) * 9, 0, 90);
    pts.push([x, cy + (north ? -1 : 1) * l / 90 * R]);
  }
  if (CAP_EDGE.size > 24) CAP_EDGE.clear();
  CAP_EDGE.set(key, pts);
  return pts;
}
// the same, from the pole down to a wandering line at latitude `lat` (the snow's edge is never a ruler-straight line)
function drawWorldCap(img, north, lat, alpha) {
  if (alpha <= 0.01 || lat >= 90) return;
  lat = Math.round(lat * 20) / 20;                 // the snow line creeps with the seasons: to 1/20 of a degree (a fraction of a tile), so its edge is reused
  const z = cam.zoom, R = DISK.R, cy = DISK.cy, seg = 48, edge = cy + (north ? -1 : 1) * Math.max(0, lat - 5) / 90 * R;
  if (north ? VIEW.y0 > edge : VIEW.y1 < edge) return;   // (the snow is all off screen)
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cw / 2, ch / 2); ctx.rotate(cam.rot); ctx.translate(-cam.x * z, -cam.y * z); ctx.scale(z, z);
  ctx.beginPath(); ctx.moveTo(0, north ? 0 : H); ctx.lineTo(W, north ? 0 : H);
  for (const [x, y] of capEdge(north, lat, seg, cy, R)) ctx.lineTo(x, y);
  ctx.closePath(); ctx.clip();
  if (north) drawImgPart(img, 0, cy - Math.max(0, lat - 5) / 90 * R + 1); else drawImgPart(img, cy + Math.max(0, lat - 5) / 90 * R - 1, H);
  ctx.restore();
}
let CLIMV = false;                                 // the climate map (the bands) is showing
// over the terrain, under everything else
function drawClimateLayer(z) {
  const P = climOf();
  if (!P.year && !CLIMV) return;
  if (WORLD && P.air === 'none') return;
  const M = climMasks(WORLD), toRow = lat => lat / 90 * DISK.R;
  ctx.imageSmoothingEnabled = z < 1.5;
  if (P.year) {
    for (const north of [true, false]) {          // the snow, from each pole down to that half's snow line (a soft edge, then deep snow)
      const y = north ? DISK.cy - 1 : DISK.cy + 1, sl = snowLat(y);
      drawWorldCap(M.snow, north, Math.max(0, sl - SNOW_BAND), 0.25);
      drawWorldCap(M.snow, north, sl, 0.55);
      if (!WORLD) {                                // autumn colours in the temperate forests
        const ph = seasonPhase(), p = north ? ph : (ph + 0.5) % 1, fa = p > 0.47 && p < 0.78 ? Math.sin((p - 0.47) / 0.31 * Math.PI) * 0.6 : 0;
        if (fa > 0.02) { if (north) drawWorldRows(M.fall, 0, DISK.cy, fa); else drawWorldRows(M.fall, DISK.cy, H, fa); }
      }
    }
  }
  if (CLIMV) drawWorldRows(M.band, 0, H, 0.5);
  ctx.imageSmoothingEnabled = true;
}
// the climate map's labels: each band's name, at the middle of the screen
function drawClimateLabels(z) {
  if (!CLIMV) return;
  const [, wy] = toWorld(cw / 2, ch / 2), cx = cam.x;
  const lines = [[0, 10], [10, 23], [23, 35], [35, 55], [55, 66], [66, 90]];
  lines.forEach(([a, b], k) => {
    for (const s of [-1, 1]) {
      const y = DISK.cy + s * ((a + b) / 2) / 90 * DISK.R, [sx, sy] = toScreen(cx, y);
      if (sy < 40 || sy > ch - 40 || Math.abs(y - wy) > ch / Math.max(z, 1e-6)) continue;
      pill(sx, sy, `${BANDS[k]}${WORLD ? '' : ''}`, { size: 12, fg: '#fff', bg: 'rgba(10,14,22,0.75)' });
    }
  });
}
// the weather systems: soft areas from afar; up close, cloud shadows, rain, snow, lightning, fog, haze, spirals
const WX_COL = { rain: '60,80,110', storm: '40,50,80', hurricane: '230,235,245', tornado: '60,60,70', snow: '235,240,250', blizzard: '240,244,252', fog: '235,238,242',
  heat: '255,150,60', sand: '200,150,80', monsoon: '50,80,120', devil: '190,120,80', dust: '190,110,70', frost: '240,228,228' };
function drawWeather(z) {
  const S = WXS[WORLD];
  if (!S || !S.list.length) return;
  const t = performance.now() / 1000, ct = climT(), [vx, vy] = toWorld(cw / 2, ch / 2), half = Math.max(cw, ch) / z;
  let rainHere = 0, snowHere = 0, sandHere = 0, fogHere = 0;
  ctx.save();
  for (const s of S.list) {
    const p = s.p || wxNow(s, ct);
    if (!p || p.str <= 0.02) continue;
    if (Math.abs(p.x - vx) > half + p.r || Math.abs(p.y - vy) > half + p.r) continue;
    const [sx, sy] = toScreen(p.x, p.y), R = p.r * 0.5 * z, col = WX_COL[s.type], a = p.str;
    if (s.type === 'hurricane') drawHurricane(sx, sy, p.r * z, t, a, s.north);
    else if (s.type === 'tornado' || s.type === 'devil') drawTwister(sx, sy, Math.max(6, p.r * 0.35 * z), t, a, col);
    else {
      const g = ctx.createRadialGradient(sx, sy, R * 0.1, sx, sy, R);
      const k = s.type === 'fog' || s.type === 'snow' || s.type === 'blizzard' || s.type === 'frost' ? 0.42 : s.type === 'heat' ? 0.16 : s.type === 'sand' || s.type === 'dust' ? 0.34 : 0.3;
      g.addColorStop(0, `rgba(${col},${k * a})`); g.addColorStop(0.6, `rgba(${col},${k * 0.7 * a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.fill();
    }
    if (z < 3 && R > 14) { ctx.font = `${Math.round(clamp(R * 0.35, 12, 22))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = Math.min(1, a * 1.3); ctx.fillText(WX[s.type].icon, sx, sy); ctx.globalAlpha = 1; }
    const dd = Math.hypot(vx - p.x, vy - p.y) / (p.r * 0.5), f = dd < 1 ? a * (1 - dd * dd) : 0;   // how much of it is over the middle of the screen
    if (f > 0) {
      if (['rain', 'storm', 'monsoon', 'hurricane'].includes(s.type)) rainHere = Math.max(rainHere, f * (s.type === 'storm' || s.type === 'hurricane' ? 1 : 0.7));
      if (s.type === 'snow' || s.type === 'blizzard' || s.type === 'frost') snowHere = Math.max(snowHere, f * (s.type === 'blizzard' ? 1 : 0.6));
      if (s.type === 'sand' || s.type === 'dust') sandHere = Math.max(sandHere, f);
      if (s.type === 'fog') fogHere = Math.max(fogHere, f);
    }
    if (s.type === 'hurricane' && game.research.done.has('meteorology') && z < 6) {   // the forecast: where it will go
      ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let k = 0; k <= 12; k++) { const q = wxNow(s, ct + k * 15); const [qx, qy] = toScreen(q.x, q.y); if (k) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy); if (ct + k * 15 > s.t0 + s.life) break; }
      ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.restore();
  if (z >= 3) {                                    // up close: what falls from the sky over the middle of the screen
    if (rainHere > 0.05) drawRain(t, rainHere);
    if (snowHere > 0.05) drawSnow(t, snowHere, WORLD === 2);
    if (sandHere > 0.05) { ctx.fillStyle = `rgba(190,140,80,${0.22 * sandHere})`; ctx.fillRect(0, 0, cw, ch); drawRain(t, sandHere * 0.6, '210,170,110', 2.2); }
    if (fogHere > 0.05) { ctx.fillStyle = `rgba(230,234,240,${0.35 * fogHere})`; ctx.fillRect(0, 0, cw, ch); }
  }
  for (const q of CL.bolts || []) if (WORLD === 0 && performance.now() / 1000 - (q.rt || (q.rt = performance.now() / 1000)) < 0.4) drawBolt(q);
}
function drawRain(t, k, col = '170,190,220', slant = 0.35) {
  const n = Math.round(160 * k);
  ctx.save(); ctx.strokeStyle = `rgba(${col},${0.45 * Math.min(1, k + 0.2)})`; ctx.lineWidth = 1; ctx.beginPath();
  for (let j = 0; j < n; j++) {
    const x = (hash2(j, 1, 7) * cw + t * 90 * slant) % (cw + 40) - 20, y = (hash2(j, 2, 7) * ch + t * 620 * (0.8 + hash2(j, 3, 7) * 0.4)) % (ch + 40) - 20;
    ctx.moveTo(x, y); ctx.lineTo(x + 14 * slant, y + 14);
  }
  ctx.stroke(); ctx.restore();
}
function drawSnow(t, k, rose) {
  const n = Math.round(140 * k);
  ctx.save(); ctx.fillStyle = rose ? 'rgba(250,236,236,0.8)' : 'rgba(255,255,255,0.85)';
  for (let j = 0; j < n; j++) {
    const x = (hash2(j, 4, 9) * cw + Math.sin(t * 0.8 + j) * 14 + t * 20) % cw, y = (hash2(j, 5, 9) * ch + t * 60 * (0.6 + hash2(j, 6, 9) * 0.6)) % ch;
    ctx.beginPath(); ctx.arc(x, y, 1 + hash2(j, 7, 9) * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawHurricane(sx, sy, r, t, a, north) {
  ctx.save(); ctx.translate(sx, sy); ctx.rotate((north ? -1 : 1) * t * 0.5);   // anticlockwise in the north, clockwise in the south
  const g = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 0.55);
  g.addColorStop(0, `rgba(30,40,60,${0.25 * a})`); g.addColorStop(0.12, `rgba(240,244,250,${0.6 * a})`); g.addColorStop(0.7, `rgba(220,228,240,${0.35 * a})`); g.addColorStop(1, 'rgba(220,228,240,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.55 * a})`; ctx.lineWidth = Math.max(1.5, r * 0.03);
  for (let arm = 0; arm < 4; arm++) {
    ctx.beginPath();
    for (let k = 0; k <= 30; k++) { const th = arm * Math.PI / 2 + k * 0.12 * (north ? 1 : -1), rr = r * (0.06 + k * 0.016); const x = Math.cos(th) * rr, y = Math.sin(th) * rr; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(20,30,50,${0.5 * a})`; ctx.beginPath(); ctx.arc(0, 0, Math.max(2, r * 0.04), 0, Math.PI * 2); ctx.fill();   // the eye
  ctx.restore();
}
// a tornado (or a dust devil): a tapering funnel twisting down from the cloud, its stripes turning, debris whirling round
// its foot (v97: was a stack of rings)
function drawTwister(sx, sy, r, t, a, col) {
  ctx.save(); ctx.translate(sx, sy);
  const H = r * 2.6, sway = Math.sin(t * 0.9) * r * 0.35, top = r * 0.95, foot = r * 0.14;
  const g = ctx.createLinearGradient(-top, 0, top, 0);
  g.addColorStop(0, `rgba(${col},${0.15 * a})`); g.addColorStop(0.5, `rgba(${col},${0.7 * a})`); g.addColorStop(1, `rgba(${col},${0.15 * a})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-foot, 0);
  ctx.bezierCurveTo(-foot * 2, -H * 0.4, sway - top * 0.6, -H * 0.75, sway - top, -H);
  ctx.lineTo(sway + top, -H); ctx.bezierCurveTo(sway + top * 0.6, -H * 0.75, foot * 2, -H * 0.4, foot, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.22 * a})`; ctx.lineWidth = Math.max(1, r * 0.05);
  for (let k = 0; k < 6; k++) {                    // its stripes, turning
    const f = ((k / 6 + t * 0.9) % 1), y = -H * f, w = foot + (top - foot) * Math.pow(f, 1.4), x0 = sway * Math.pow(f, 1.2);
    ctx.beginPath(); ctx.ellipse(x0, y, w, w * 0.22, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.fillStyle = `rgba(70,70,78,${0.5 * a})`; ctx.beginPath(); ctx.ellipse(sway, -H, top * 1.5, top * 0.45, 0, 0, Math.PI * 2); ctx.fill();   // the cloud it hangs from
  for (let k = 0; k < 14; k++) {                   // debris round its foot
    const ang = t * 4 + k * 0.9, rr = foot * 2 + (k % 4) * r * 0.12;
    ctx.fillStyle = `rgba(110,88,60,${0.55 * a})`; ctx.fillRect(Math.cos(ang) * rr, Math.sin(ang) * rr * 0.4 - (k % 3) * r * 0.08, Math.max(1.5, r * 0.06), Math.max(1.5, r * 0.06));
  }
  ctx.restore();
}
function drawBolt(q) {
  const [x, y] = toScreen(q.x, q.y);
  if (x < -50 || x > cw + 50 || y < -50 || y > ch + 50) return;
  ctx.save(); ctx.strokeStyle = 'rgba(255,250,200,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 30, y - 160);
  let px = x + 30, py = y - 160;
  for (let k = 1; k <= 7; k++) { px = x + 30 * (1 - k / 7) + (hash2(k, q.t | 0, 3) - 0.5) * 24; py = y - 160 + k * 160 / 7; ctx.lineTo(px, py); }
  ctx.stroke(); ctx.fillStyle = 'rgba(255,255,220,0.18)'; ctx.fillRect(0, 0, cw, ch); ctx.restore();
}
// ---------- v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters") ----------
// (AI's choices throughout: shapes from the real thing, all drawn with the canvas, nothing heavy per tile when zoomed out)
const onScr = (x, y, m) => x > -m && x < cw + m && y > -m && y < ch + m;
// the volcanoes in the land (v102; on a map made before, only those a quake raised): a thread of steam from each summit
// while it sleeps; while it stirs and erupts, its crater (a cone), its lake (a caldera) or its channels (a shield) glow, tile
// by tile on its own tiles, so it never covers anything but itself. (v101's small crater mark, and v97's big cone before
// it, are gone: the owner didn't like either.)
function drawVolcCones(z) {
  if (WORLD || !VPART || z < 1.2) return;
  const now = performance.now() / 1000, all = volcAll();
  for (const [k, V] of all.entries()) {
    const [cx, cy] = toScreen(V.cx + 0.5, V.cy + 0.5);
    if (!onScr(cx, cy, V.R * z * 2.5 + 40)) continue;
    const d = CL.dis.find(q => q.k === 'volcano' && q.w === 0 && q.st !== 'done' && Math.hypot(q.x - V.x, q.y - V.y) < 1.5);
    const hot = d && d.st === 'on' ? 1 : d && d.st === 'warn' ? 0.35 : 0;
    if (!hot) {
      if (z < 3) continue;
      const u = Math.min(z, 10);
      for (let n = 0; n < 3; n++) { const ph = (now * 0.12 + n / 3 + k * 0.17) % 1; ctx.fillStyle = `rgba(235,235,235,${0.2 * (1 - ph)})`; ctx.beginPath(); ctx.arc(cx + windDir(V.cy) * ph * u * 1.6, cy - ph * u * 3.2, u * (0.3 + ph * 0.6), 0, 6.283); ctx.fill(); }
      continue;
    }
    const reach = Math.ceil(V.R * 1.8) + 1, fl = 0.8 + 0.2 * Math.sin(now * 5);
    ctx.save();
    for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
      const x = V.cx + dx, y = V.cy + dy;
      if (!inb(x, y)) continue;
      const i = idx(x, y);
      if (VPART[i] !== k + 1) continue;
      const role = VROLE[i];
      let col = null;
      if (role === VR_CRATER) col = V.kind === 'caldera' ? mix([255, 214, 90], [210, 56, 12], clamp(volcGeom(V, x, y).r / 3.2 + (hash2(x, y, 4) - 0.5) * 0.3, 0, 1)) : [255, 200, 80];
      else if (role === VR_TONGUE && V.kind === 'shield' && hot > 0.9) { const r = volcGeom(V, x, y).r; if (r < V.R * 1.2) col = mix([255, 232, 120], [232, 72, 12], clamp(r / (V.R * 1.2), 0, 1)); }
      if (!col) continue;
      const [sx, sy] = toScreen(x, y);
      ctx.globalAlpha = (role === VR_CRATER ? 0.95 : 0.9) * (hot < 1 ? 0.55 : fl);
      ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; ctx.fillRect(sx, sy, z + 0.6, z + 0.6);
    }
    ctx.restore();
  }
}
// an eruption: the ash column rising and bending downwind, lava bombs thrown out of the crater, lightning in the ash
function drawEruption(d, sx, sy, z, now) {
  const ash = d.vk === 'shield' ? 0.35 : d.vk === 'cinder' ? 0.65 : 1;   // (v102) a shield pours lava with little ash; a cone or a caldera blows a tall column
  const u = clamp(z, 2.2, 7) * (d.vk === 'shield' ? 0.8 : 1), wd = windDir(d.y), on = d.st === 'on';   // (capped, so zoomed right in it doesn't fill the screen: v101)
  for (let k = 0; k < (on ? 16 : 8); k++) {        // the column (or, before it blows, a grey plume)
    const ph = (now * (on ? 0.16 : 0.1) + k / (on ? 16 : 8)) % 1, rr = (1.2 + ph * (on ? 7.5 : 4) * ash) * u;
    const x = sx + wd * Math.pow(ph, 1.6) * (on ? 24 : 12) * u * ash, y = sy - ph * (on ? 28 : 14) * u * ash;
    const g = ctx.createRadialGradient(x, y + rr * 0.3, rr * 0.1, x, y, rr);
    if (on) { g.addColorStop(0, `rgba(${ph < 0.25 ? '150,80,50' : '72,64,62'},${0.62 * (1 - ph)})`); g.addColorStop(1, 'rgba(50,46,46,0)'); }
    else { g.addColorStop(0, `rgba(150,148,146,${0.4 * (1 - ph)})`); g.addColorStop(1, 'rgba(150,148,146,0)'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
  }
  if (!on) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 12; k++) {                   // lava bombs on their arcs
    const p = (now * 0.75 + k * 0.37) % 1, a = hash2(k, d.id || 1, 9) * Math.PI * 2, dist = p * u * 4.5 * (0.5 + hash2(k, 3, 9)), h = Math.sin(p * Math.PI) * u * 3.5;
    const x = sx + Math.cos(a) * dist, y = sy + Math.sin(a) * dist * 0.6 - h, r = Math.max(1.5, u * 0.22);
    ctx.fillStyle = `rgba(255,${Math.round(200 - 120 * p)},60,${1 - p * 0.6})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const jet = ctx.createLinearGradient(sx, sy, sx, sy - u * 3.2);   // the fountain over the vent
  jet.addColorStop(0, 'rgba(255,240,160,0.9)'); jet.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = jet; ctx.beginPath(); ctx.moveTo(sx - u * 0.45, sy); ctx.quadraticCurveTo(sx, sy - u * (3 + Math.sin(now * 9) * 0.5), sx + u * 0.45, sy); ctx.fill();
  ctx.restore();
  const flash = (now % 1.7) < 0.12;                // volcanic lightning in the ash
  if (flash) {
    const bx = sx + wd * 8 * u, by = sy - 18 * u;
    ctx.strokeStyle = 'rgba(235,235,255,0.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(bx, by);
    for (let k = 1; k <= 5; k++) ctx.lineTo(bx + (hash2(k, Math.floor(now), 11) - 0.5) * u * 3, by + k * u * 1.6);
    ctx.stroke();
  }
}
// fresh lava: white-yellow where it pours, orange, then a dark crust with glowing cracks, cooling to black rock
function drawLava(d, z, t, now) {
  for (const [i, t0] of d.lava || []) {
    const age = t - t0;
    if (age > 120) continue;
    const [x, y] = toScreen(i % W, (i / W) | 0);
    if (!onScr(x, y, z * 2)) continue;
    const e = age / 120, fl = 0.85 + 0.15 * Math.sin(now * 6 + i);
    const c = e < 0.1 ? [255, 214, 70] : e < 0.4 ? [255, Math.round(140 - (e - 0.1) * 300), 16] : [Math.round(130 - (e - 0.4) * 140), 30, 20];
    ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(e < 0.4 ? 0.97 * fl : 0.88) * (1 - Math.max(0, e - 0.85) / 0.15)})`;
    ctx.fillRect(x, y, Math.max(1, z) + 0.5, Math.max(1, z) + 0.5);
    if (e < 0.35 && z >= 2 && (i & 1) === 0) {      // molten rock glows round itself
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(x + z / 2, y + z / 2, 0, x + z / 2, y + z / 2, z * 1.6);
      gg.addColorStop(0, `rgba(255,120,30,${0.35 * (1 - e / 0.35)})`); gg.addColorStop(1, 'rgba(255,60,10,0)');
      ctx.fillStyle = gg; ctx.fillRect(x - z, y - z, z * 3, z * 3); ctx.restore();
    }
    if (z >= 4 && e >= 0.3 && e < 0.9) {           // the crust cracks, glowing underneath
      ctx.strokeStyle = `rgba(255,${Math.round(120 + 80 * fl)},40,${0.8 * (1 - e)})`; ctx.lineWidth = Math.max(1, z * 0.08);
      const h1 = hash2(i, 1, 13), h2 = hash2(i, 2, 13);
      ctx.beginPath(); ctx.moveTo(x + z * h1, y); ctx.lineTo(x + z * (0.3 + h2 * 0.4), y + z * 0.5); ctx.lineTo(x + z * h2, y + z); ctx.moveTo(x, y + z * h2); ctx.lineTo(x + z * 0.5, y + z * (0.3 + h1 * 0.4)); ctx.stroke();
    }
  }
}
// a wildfire: flames on the burning ground, embers, and the smoke rolling away downwind
function drawFire(d, z, now) {
  let cx = 0, cy = 0, n = 0;
  for (const [i] of d.burn) {
    const tx = i % W, ty = (i / W) | 0; cx += tx; cy += ty; n++;
    const [x, y] = toScreen(tx, ty);
    if (!onScr(x, y, z * 3)) continue;
    const fl = 0.6 + 0.4 * Math.sin(now * 13 + i);
    ctx.fillStyle = `rgba(255,${Math.round(90 + 70 * fl)},20,0.75)`; ctx.fillRect(x, y, Math.max(1.5, z) + 0.5, Math.max(1.5, z) + 0.5);
    if (z >= 3) {                                  // a flame on it: a flickering tongue, yellow inside red
      const h = z * (0.9 + 0.7 * (0.5 + 0.5 * Math.sin(now * 9 + i * 1.7))), bx = x + z / 2, by = y + z * 0.8;
      const g = ctx.createLinearGradient(bx, by, bx, by - h);
      g.addColorStop(0, 'rgba(255,90,20,0.9)'); g.addColorStop(0.5, 'rgba(255,190,50,0.85)'); g.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - z * 0.42, by);
      ctx.quadraticCurveTo(bx - z * 0.35, by - h * 0.55, bx + Math.sin(now * 7 + i) * z * 0.2, by - h);
      ctx.quadraticCurveTo(bx + z * 0.35, by - h * 0.55, bx + z * 0.42, by); ctx.fill();
      if ((i & 7) === 0) { const p = (now * 0.8 + (i % 13) / 13) % 1; ctx.fillStyle = `rgba(255,200,90,${1 - p})`; ctx.fillRect(bx + Math.sin(i + now) * z, by - h - p * z * 3, Math.max(1, z * 0.1), Math.max(1, z * 0.1)); }
    }
  }
  if (!n) return;
  const [sx, sy] = toScreen(cx / n + 0.5, cy / n + 0.5), u = clamp(z, 1.5, 6), wd = windDir(cy / n);
  for (let k = 0; k < 10; k++) {                   // the smoke
    const ph = (now * 0.12 + k / 10) % 1, rr = (2 + ph * 9) * u * Math.min(2.5, 0.6 + Math.sqrt(n) * 0.08);
    const px = sx + wd * ph * 30 * u, py = sy - ph * 18 * u, g = ctx.createRadialGradient(px, py, rr * 0.1, px, py, rr);
    g.addColorStop(0, `rgba(70,64,60,${0.42 * (1 - ph)})`); g.addColorStop(1, 'rgba(70,64,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); ctx.fill();
  }
  if (z < 2) { ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔥', sx, sy); }
}
// a flood: water over the land, rippling, with white foam along its edge; a tsunami's wave front races in first
function drawFlood(d, z, t, now) {
  const fade = clamp((d.end - t) / 20, 0, 1), [sx, sy] = toScreen(d.x, d.y);
  if (d.k === 'tsunami' && t - d.at < 8) {         // the wave front coming in from the sea
    const e = (t - d.at) / 8, r = d.r * z * (0.2 + e);
    ctx.strokeStyle = `rgba(230,244,255,${0.8 * (1 - e)})`; ctx.lineWidth = Math.max(3, z * 0.8); ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(60,120,200,${0.6 * (1 - e)})`; ctx.lineWidth = Math.max(6, z * 2); ctx.beginPath(); ctx.arc(sx, sy, r + Math.max(4, z), 0, Math.PI * 2); ctx.stroke();
  }
  if (z < 1.5) { ctx.fillStyle = `rgba(60,120,200,${0.35 * fade})`; ctx.beginPath(); ctx.arc(sx, sy, d.r * z, 0, Math.PI * 2); ctx.fill(); return; }
  const set = d._set && d._set.n === d.tiles.length ? d._set : (d._set = Object.assign(new Set(d.tiles), { n: d.tiles.length }));
  for (const i of d.tiles) {
    const tx = i % W, ty = (i / W) | 0, [x, y] = toScreen(tx, ty);
    if (!onScr(x, y, z)) continue;
    const sh = 0.64 + 0.1 * Math.sin(now * 2 + tx * 0.7 + ty * 0.5);   // muddy flood water, shimmering
    ctx.fillStyle = `rgba(74,118,170,${sh * fade})`; ctx.fillRect(x, y, z + 0.5, z + 0.5);
    if (z >= 4) {
      if (hash2(tx, ty, 21) < 0.25) {               // a ripple here and there, drifting
        const o = ((now * 0.4 + hash2(tx, ty, 22)) % 1) * z;
        ctx.strokeStyle = `rgba(220,238,255,${0.35 * fade})`; ctx.lineWidth = Math.max(1, z * 0.08);
        ctx.beginPath(); ctx.moveTo(x + z * 0.1, y + o); ctx.quadraticCurveTo(x + z / 2, y + o - z * 0.18, x + z * 0.9, y + o); ctx.stroke();
      }
      ctx.strokeStyle = `rgba(250,252,255,${0.7 * fade})`; ctx.lineWidth = Math.max(1.2, z * 0.14);
      for (const [dx, dy] of DIRS4) if (inb(tx + dx, ty + dy) && !set.has(idx(tx + dx, ty + dy)) && isLand(idx(tx + dx, ty + dy))) {   // foam where the water meets dry land
        ctx.beginPath(); if (dx) { const ex = dx > 0 ? x + z : x; ctx.moveTo(ex, y); ctx.lineTo(ex, y + z); } else { const ey = dy > 0 ? y + z : y; ctx.moveTo(x, ey); ctx.lineTo(x + z, ey); } ctx.stroke();
      }
    }
  }
}
// an earthquake: the ground splits along the rupture in a jagged running line, dust bursts up from the cracks, and the
// screen shakes for a moment when it's near
function drawQuake(d, sx, sy, z, t) {
  const e = (t - d.at) / 6;
  if (e < 1) for (let k = 0; k < 3; k++) { const r = ((e + k / 3) % 1) * d.r * z; ctx.strokeStyle = `rgba(255,220,160,${0.5 * (1 - e)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke(); }
  if (!d.rup || t - d.at > 14) return;
  const grow = clamp((t - d.at) / 1.6, 0, 1), fade = clamp(1 - (t - d.at - 8) / 6, 0, 1);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  d.rup.lines.forEach((ln, li) => {
    const pts = ln.map(([x, y]) => toScreen(x, y)), n = pts.length, upto = (li ? clamp(grow * 1.6 - 0.6, 0, 1) : grow) * (n - 1);
    if (upto <= 0) return;
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k <= Math.floor(upto); k++) ctx.lineTo(pts[k][0], pts[k][1]); const f = upto % 1, k = Math.floor(upto); if (f && k + 1 < n) ctx.lineTo(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f); };
    path(); ctx.strokeStyle = `rgba(255,214,150,${0.5 * fade})`; ctx.lineWidth = Math.max(4, z * (li ? 0.6 : 0.9)); ctx.stroke();   // the broken edges, freshly exposed
    path(); ctx.strokeStyle = `rgba(28,20,16,${0.95 * fade})`; ctx.lineWidth = Math.max(2, z * (li ? 0.3 : 0.5)); ctx.stroke();      // the open crack
    for (let k = 0; k < Math.floor(upto); k++) {   // dust thrown up along it
      const p = clamp((t - d.at - k * 0.15) / 3, 0, 1);
      if (p <= 0 || p >= 1) continue;
      ctx.fillStyle = `rgba(190,170,140,${0.4 * (1 - p)})`; ctx.beginPath(); ctx.arc(pts[k][0], pts[k][1] - p * Math.max(8, z * 2), Math.max(4, z * (0.6 + p * 1.8)), 0, Math.PI * 2); ctx.fill();
    }
  });
  ctx.restore();
}
// the whole map trembles for a couple of seconds after a quake near where you're looking (CSS on the canvas: no redraw)
let shakeOn = false;
function quakeShake() {
  const t = game.time, cv = document.getElementById('game');
  if (!cv) return;
  const [vx, vy] = toWorld(cw / 2, ch / 2);
  const q = CL.dis.find(d => d.k === 'quake' && d.w === WORLD && d.st !== 'warn' && t - d.at >= 0 && t - d.at < 2.5 && Math.hypot(d.x - vx, d.y - vy) < d.r * 3);
  if (q) { const a = Math.max(1, (q.mag - 4) * 2.2) * (1 - (t - q.at) / 2.5); cv.style.transform = `translate(${((Math.random() * 2 - 1) * a).toFixed(1)}px,${((Math.random() * 2 - 1) * a).toFixed(1)}px)`; shakeOn = true; }
  else if (shakeOn) { cv.style.transform = ''; shakeOn = false; }
}
// a meteor coming in: a fireball with a long burning trail and smoke behind; after it lands, the crater glows a while
function drawMeteorIn(d, sx, sy, t) {
  const e = 1 - (d.at - t) / 4, fx = sx + (1 - e) * 260, fy = sy - (1 - e) * 340;
  for (let k = 1; k <= 6; k++) { const q = k / 6; ctx.fillStyle = `rgba(110,100,95,${0.22 * (1 - q)})`; ctx.beginPath(); ctx.arc(fx + q * 120, fy - q * 160, 4 + q * 10, 0, Math.PI * 2); ctx.fill(); }
  const g = ctx.createLinearGradient(fx + 110, fy - 145, fx, fy); g.addColorStop(0, 'rgba(255,140,60,0)'); g.addColorStop(0.7, 'rgba(255,190,90,0.7)'); g.addColorStop(1, 'rgba(255,250,220,1)');
  ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(fx + 110, fy - 145); ctx.lineTo(fx, fy); ctx.stroke();
  const h = ctx.createRadialGradient(fx, fy, 0, fx, fy, 14 + e * 10); h.addColorStop(0, 'rgba(255,255,240,1)'); h.addColorStop(0.35, 'rgba(255,200,110,0.9)'); h.addColorStop(1, 'rgba(255,100,30,0)');
  ctx.fillStyle = h; ctx.beginPath(); ctx.arc(fx, fy, 14 + e * 10, 0, Math.PI * 2); ctx.fill();
}
function drawMeteorAfter(d, z, t) {
  for (const [x, y, R, t0] of d.hits || []) {
    const age = t - t0;
    if (age < 0 || age > 30) continue;
    const [sx, sy] = toScreen(x, y), r = Math.max(4, R * z * 1.1), a = 1 - age / 30;
    const g = ctx.createRadialGradient(sx, sy, r * 0.3, sx, sy, r);
    g.addColorStop(0, `rgba(255,120,30,${0.55 * a})`); g.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    if (age < 1.2) { ctx.strokeStyle = `rgba(255,240,210,${1 - age / 1.2})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx, sy, r * (1 + age * 4), 0, Math.PI * 2); ctx.stroke(); }   // the shock wave
  }
}
// a drought: the ground cracked into plates inside the dry patch (a texture made once)
let DRY_PAT = null;
function drawDrought(d, sx, sy, z) {
  const R = d.r * z;
  const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R);
  g.addColorStop(0, 'rgba(196,136,64,0.22)'); g.addColorStop(1, 'rgba(196,136,64,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.fill();
  if (z >= 2.5) {
    if (!DRY_PAT) {
      const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d');
      q.strokeStyle = 'rgba(90,60,30,0.55)'; q.lineWidth = 1.2;
      for (let k = 0; k < 26; k++) { const x = hash2(k, 1, 77) * 96, y = hash2(k, 2, 77) * 96; q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 3; j++) q.lineTo(x + (hash2(k, j + 3, 77) - 0.5) * 40, y + (hash2(k, j + 6, 77) - 0.5) * 40); q.stroke(); }
      DRY_PAT = ctx.createPattern(c, 'repeat');
    }
    ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = DRY_PAT; ctx.beginPath(); ctx.arc(sx, sy, R * 0.85, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (z < 3) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(200,140,60,0.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); pill(sx, sy - R, '🏜 Drought', { size: 11 }); }
}
// the disasters on the world in hand
function drawDisasters(z) {
  const t = game.time, now = performance.now() / 1000;
  drawVolcCones(z); quakeShake();                  // (v97)
  for (const d of CL.dis) {
    if (d.w !== WORLD || d.st === 'done' && !(d.k === 'meteor' || d.k === 'quake') ) continue;
    const [sx, sy] = toScreen(d.x, d.y);
    if (d.k === 'volcano') {
      drawLava(d, z, t, now);
      if (d.st === 'warn' || d.st === 'on') drawEruption(d, sx, sy, z, now);
    } else if (d.k === 'fire' && d.st === 'on') drawFire(d, z, now);
    else if ((d.k === 'flood' || d.k === 'tsunami') && d.st === 'on' && d.tiles) drawFlood(d, z, t, now);
    else if (d.k === 'drought' && d.st === 'on') drawDrought(d, sx, sy, z);
    else if (d.k === 'quake' && d.st !== 'warn') drawQuake(d, sx, sy, z, t);
    else if (d.k === 'meteor') { if (d.st === 'warn' && d.at - t < 4) drawMeteorIn(d, sx, sy, t); else drawMeteorAfter(d, z, t); }
    if (d.st === 'warn' && d.k !== 'solar' && d.k !== 'gdust' && z < 4) pill(sx, sy - 16, `${DIS_ICON[d.k]} ${Math.max(0, Math.ceil(d.at - t))} s`, { size: 12, fg: '#ffd27a', border: '#ffb040' });
  }
  for (const f of CL.fx) {                          // ash in the air for its first minute
    if (f.w !== WORLD || f.k !== 'ash' || game.time > f.until - CLIM.season + 60) continue;
    const [sx, sy] = toScreen(f.x, f.y), g = ctx.createRadialGradient(sx, sy, 0, sx, sy, f.r * z);
    g.addColorStop(0, 'rgba(80,76,74,0.35)'); g.addColorStop(1, 'rgba(80,76,74,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, f.r * z, 0, Math.PI * 2); ctx.fill();
  }
  if (CL.solar && game.time < CL.solar.until && (!WORLD)) drawAurora(z, now);
  if (WORLD === 2 && CL.gdustOn) { ctx.fillStyle = 'rgba(170,100,60,0.3)'; ctx.fillRect(0, 0, cw, ch); }
}
// the lights over the poles in a solar storm
function drawAurora(z, now) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const s of [-1, 1]) {
    const y = DISK.cy + s * DISK.R * 0.8;
    ctx.lineWidth = Math.max(6, z * 6);
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = `rgba(${k === 1 ? '120,80,255' : '60,255,140'},0.16)`;
      ctx.beginPath();
      for (let j = 0; j <= 40; j++) { const x = DISK.cx - DISK.R * 0.55 + j / 40 * DISK.R * 1.1, yy = y + Math.sin(j * 0.5 + now * (0.6 + k * 0.2) + k) * 8 + k * 6 * s; const [px, py] = toScreen(x, yy); if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- the top bar's badges (season, Whatchamacallit, Kraal) ----------
// they live in #tb-badges: at the end of the top bar on a wide screen, in the domain's row on a phone or tablet (owner,
// 2026-12-03: the bar jumped up and down when a badge grew and pushed the boxes onto another row)
const PHONE_BAR = typeof matchMedia === 'function' ? matchMedia('(max-width: 1280px)') : null;
function placeBadges(el) {
  const hold = $('tb-badges'), tb = $('topbar');
  if (!hold || !tb) { if (el && tb) tb.appendChild(el); return; }
  if (el && el.parentNode !== hold) hold.appendChild(el);
  const row = PHONE_BAR && PHONE_BAR.matches ? tb.querySelector('.res.country') : tb;
  if (row && hold.parentNode !== row) row.appendChild(hold);
}
if (PHONE_BAR) { if (PHONE_BAR.addEventListener) PHONE_BAR.addEventListener('change', () => placeBadges()); else if (PHONE_BAR.addListener) PHONE_BAR.addListener(() => placeBadges()); }

// ---------- the season badge in the top bar, and the forecast it opens ----------
function updateSeason() {
  let el = $('season');
  if (!el) {
    el = document.createElement('button'); el.id = 'season'; el.type = 'button';
    el.addEventListener('click', e => { e.stopPropagation(); showForecast(); });
    placeBadges(el);
  }
  const y = Number.isFinite(cam.y) ? clamp(cam.y, 0, H - 1) : DISK.cy, s = seasonAt(y);
  const wx = WXS[WORLD] && WXS[WORLD].list.filter(q => q.p && q.p.str > 0.2 && Math.hypot(q.p.x - cam.x, q.p.y - cam.y) < q.p.r * 0.5)[0];
  const dis = CL.dis.find(d => d.st !== 'done' && (d.w === WORLD || d.k === 'solar'));
  el.textContent = s == null ? `🌑 No seasons${dis ? ' · ' + DIS_ICON[dis.k] : ''}` :
    `${wx ? WX[wx.type].icon : SEASON_ICON[s]} ${SEASONS[s]} · ${isNorth(y) ? 'N' : 'S'} · ${fmtTime(seasonLeft(y))}${dis ? ' · ' + DIS_ICON[dis.k] : ''}`;
  el.classList.toggle('alert', !!dis);
}
// the forecast: the season here and in the other half, the weather near you, disasters under way; with Meteorology,
// what the next season brings
function showForecast() {
  const y = clamp(cam.y, 0, H - 1), lat = latOf(y), P = climOf(), s = seasonAt(y), met = game.research.done.has('meteorology'), sat = game.research.done.has('weathersat');
  const wn = WORLDS[WORLD].name, i = idx(clamp(Math.floor(cam.x), 0, W - 1), Math.floor(y));
  let h = `<div class="md-title">${s == null ? '🌑' : SEASON_ICON[s]} Climate and weather · ${wn[0].toUpperCase() + wn.slice(1)}</div><div class="md-body wx-body">`;
  if (P.air === 'none') h += '<p>No air, so no weather and no seasons. Meteors fall here far more often than on Earth (nothing burns them up), quakes shake the ground, and solar storms hit hardest.</p>';
  else {
    const band = bandOf(lat), veg = vegAt(i);
    h += `<p><b>Here:</b> ${Math.round(lat)}° ${isNorth(y) ? 'north' : 'south'}, ${P.air === 'thin' ? 'a thin, dry, cold sky' : BANDS[band].toLowerCase() + ' band'}${veg && isLand(i) && biome[i] === GRASS ? ' · ' + VEG_NAME[veg].toLowerCase() : ''}.</p>`;
    const other = DISK.cy * 2 - y, so = seasonAt(other);
    h += `<p><b>${SEASONS[s]}</b> in the ${isNorth(y) ? 'north' : 'south'} for another ${fmtTime(seasonLeft(y))}; ${SEASONS[so].toLowerCase()} in the ${isNorth(y) ? 'south' : 'north'}. A season lasts ${fmtTime(CLIM.season * P.year)}${P.year > 1 ? " (Aries' year is nearly twice Earth's)" : ''}.</p>`;
    const k = seasonWheat(y);
    h += `<p>Wheat here this season: <b>${k >= 1 ? '+' : ''}${Math.round((k - 1) * 100)}%</b>${s === 3 && band >= 3 ? ' · snow slows haulers off the road; attacks cost more' : ''}${portFrozenHere(y) ? ' · ports this far north freeze in winter (steamships break the ice)' : ''}.</p>`;
  }
  const near = (WXS[WORLD] ? WXS[WORLD].list : []).filter(q => q.p && q.p.str > 0.1).map(q => ({ q, d: Math.hypot(q.p.x - cam.x, q.p.y - cam.y) })).filter(o => o.d < 260).sort((a, b) => a.d - b.d).slice(0, 6);
  if (near.length) h += '<p><b>Weather nearby:</b></p><ul>' + near.map(({ q, d }) => `<li>${WX[q.type].icon} ${WX[q.type].name} · ${d < q.p.r * 0.5 ? 'over you' : Math.round(d) + ' tiles ' + dirWord(q.p.x - cam.x, q.p.y - cam.y)}${met ? ` · heading ${dirWord(q.vx, q.vy + (q.type === 'hurricane' ? (q.north ? -0.6 : 0.6) : 0))}${sat ? `, about ${Math.round(Math.max(0, q.t0 + q.life - climT()))} s left` : ''}` : ''}</li>`).join('') + '</ul>';
  else if (P.air !== 'none') h += '<p>Clear skies near you.</p>';
  const dis = CL.dis.filter(d => d.st !== 'done' && (d.w === WORLD || d.k === 'solar'));
  if (dis.length) h += '<p><b>Under way:</b></p><ul>' + dis.map(d => `<li>${DIS_ICON[d.k]} ${d.k === 'quake' ? quakeName(d.w) : DIS_NAME[d.k]}${d.st === 'warn' ? ` · in ${Math.ceil(d.at - game.time)} s` : ''}</li>`).join('') + '</ul>';
  if (P.year && met) {
    const ns = (s + 1) % 4, lat2 = lat, likely = [];
    if (ns === 1) likely.push(lat2 < 50 ? 'heatwaves' : 'thunderstorms', 'wildfires in dry forest');
    if (ns === 2) likely.push(lat2 < 26 ? 'hurricanes over warm seas' : 'rain and storms', 'fog on the coasts');
    if (ns === 3) likely.push(lat2 > 45 ? 'snow and blizzards' : 'rain', lat2 > 55 ? 'frozen ports' : 'short harvests');
    if (ns === 0) likely.push('floods as the snow melts', lat2 > 33 && lat2 < 50 ? 'tornadoes on the grassland' : 'rain');
    if (P.air === 'thin') likely.length = 0, likely.push(ns === 1 && !isNorth(y) ? 'great dust storms' : 'dust devils', ns === 3 ? 'carbon-dioxide frost' : 'clear cold days');
    h += `<p>🛰 <b>Forecast:</b> ${SEASONS[ns].toLowerCase()} next here: ${likely.join(', ')}.</p>`;
  } else if (P.year) h += '<p class="muted">Research <b>Meteorology</b> (after Radio) for forecasts and hurricane paths.</p>';
  h += '</div>';
  showModal(h, [{ label: CLIMV ? 'Hide the climate map' : 'Show the climate map', act: () => toggleClimateMap() }, { label: 'Close', act: () => {} }]);
}
const portFrozenHere = y => !WORLD && latOf(y) >= 55;
const dirWord = (dx, dy) => { const a = Math.atan2(dy, dx) * 180 / Math.PI, k = Math.round(((a + 360) % 360) / 45) % 8; return ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'][k]; };
function toggleClimateMap() { CLIMV = !CLIMV; toast(CLIMV ? '🌡 Climate map on: the bands from the equator to the poles' : 'Climate map off'); updateCmdMenu && cmdOpen && updateCmdMenu(); }

// ---------- saving ----------
function climSaveObj() {
  return { v: 1, t0: CL.t0, dis: CL.dis.filter(d => d.st !== 'done').map(d => ({ ...d, flow: null, burn: d.burn ? d.burn.slice(0, 300) : undefined, burnt: undefined, lava: undefined, tiles: undefined })),
    next: CL.next, evNext: CL.evNext, landEd: CL.landEd, craters: CL.craters, deps: CL.deps, fx: CL.fx, seq: CL.seq, comet: CL.comet || 0, born: CL.born && CL.born.length ? CL.born : undefined };
}
function climLoadObj(o) {
  CL = { t0: 0, dis: [], next: 0, evNext: 0, landEd: [], craters: [], deps: [], fx: [], seq: 0, warned: {}, born: [] };
  for (const k in WXS) delete WXS[k];
  SCAR = null; scarN = 0; TREEOFF = null;
  if (!o) { CL.t0 = game.time; return; }       // a game saved before the climate came: its clock starts now, in spring
  Object.assign(CL, { t0: o.t0 || 0, dis: o.dis || [], next: o.next || 0, evNext: o.evNext || 0, landEd: o.landEd || [], craters: o.craters || [], deps: o.deps || [], fx: o.fx || [], seq: o.seq || 0, comet: o.comet || 0 });
  CL.born = Array.isArray(o.born) ? o.born : [];   // volcanoes a quake raised (v102)
  for (const d of CL.dis) {                        // what was in the middle of happening carries on, or ends
    if (d.k === 'volcano' && d.st === 'on') d.st = 'done';
    if (d.k === 'fire') { d.burnt = []; if (!d.burn || !d.burn.length) d.st = 'done'; }
    if ((d.k === 'flood' || d.k === 'tsunami') && d.st === 'on') d.st = 'done';
    if (d.k === 'solar' && d.st === 'on') CL.solar = { until: d.end };
  }
  climEdits(0);
}

// sowing goes quicker in spring and slows to a crawl in winter (temperate and colder bands)
function sowSeason(b) {
  const y = (b.i / W) | 0, s = seasonAt(y);
  return s == null || bandOf(latOf(y)) < 3 ? 1 : [1.5, 1, 1, 0.5][s];
}
// a hauler that can't move: its self-driving or electric works are down in a solar storm, or its territory's haulers are on strike
function carHalt(v) {
  if (CL.strike && !WORLD && struck(v.country)) return true;
  if (!CL.solar || !solarDown()) return false;
  const id = (CFG.fleet.car.tiers[v.tier] || {}).id;
  return id === 'etruck' || id === 'autohauler';
}
// co-op: the host's climate, as the friend's game shows it (the weather itself is worked out on each side)
function climRemote(o) {
  if (!o) return;
  const nEd = CL.landEd.length, nCr = CL.craters.length, nDp = CL.deps.length;
  Object.assign(CL, { t0: o.t0 || 0, dis: o.dis || [], fx: o.fx || [], comet: o.comet || 0 });
  CL.solar = null; for (const d of CL.dis) if (d.k === 'solar' && d.st === 'on') CL.solar = { until: d.end };
  if ((o.landEd || []).length !== nEd || (o.craters || []).length !== nCr || (o.deps || []).length !== nDp) {
    const old = { landEd: CL.landEd, craters: CL.craters, deps: CL.deps };
    CL.landEd = (o.landEd || []).slice(nEd); CL.craters = (o.craters || []).slice(nCr); CL.deps = (o.deps || []).slice(nDp);
    for (const P of WORLDS) if (worldGenerated(P.id)) climEdits(P.id);
    CL.landEd = old.landEd.concat(CL.landEd); CL.craters = old.craters.concat(CL.craters); CL.deps = old.deps.concat(CL.deps);
  }
}
