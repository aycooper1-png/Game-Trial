'use strict';
// Game Trial · js/26-galaxy.js · The galaxy (GAL).
// Part 26 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the galaxy (2026-12-01): ~1,000 stars round your solar system, made from the map's seed ----------
// Zoom out past the far world and the galaxy appears, with the Sun a third of the way out in a spiral arm. Every
// other star's planets and moons are worked out only when you look at them (the same seed always gives the same
// ones) and move round their stars by Kepler's laws on the game's clock. Tap a star or a world for a card of facts.
// None of it can be reached yet; nothing here touches the game's own state. Same rules as galaxy.html (the preview),
// less what isn't in the game (technologies, aliens). Scale: 1 AU = SUN.dist tiles (your world is 1 AU from the
// Sun); planets, stars and moon orbits use the game's own proportions (your world's radius DISK_R0 per Earth radius).
// =====================================================================================================
const GAL = (() => {
  const LY = 63241.1, RE = 4.2635e-5, RG = 50000, TAU = Math.PI * 2;
  const AU = () => SUN.dist;                       // tiles per AU
  const RT = () => DISK_R0;                        // tiles per Earth radius
  const SEEDG = SEED;
  // random numbers of their own (never the game's dice)
  const m32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function RNG(...k) {
    const f = m32(hashStr(SEEDG + ':' + k.join(':')));
    for (let i = 0; i < 3; i++) f();
    const o = () => f();
    o.range = (a, b) => a + f() * (b - a);
    o.int = (a, b) => a + Math.floor(f() * (b - a + 1));
    o.chance = q => f() < q;
    o.pick = a => a[Math.floor(f() * a.length)];
    o.gauss = () => { let u = 0; while (!u) u = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * f()); };
    o.logr = (a, b) => Math.exp(Math.log(a) + f() * (Math.log(b) - Math.log(a)));
    return o;
  }
  const lerp2 = (a, b, t) => a + (b - a) * t;
  const SYL = ['ka', 've', 'lor', 'zan', 'tor', 'mi', 'rah', 'eth', 'os', 'qua', 'dri', 'sel', 'nor', 'vy', 'tha', 'ix', 'um', 'pe', 'gor', 'lia', 'ser', 'an', 'kel', 'oth', 'yr', 'bel'];
  const used = new Set(['Sun']);
  function name(r) {
    for (let tries = 0; tries < 20; tries++) {
      let w = ''; const n = 2 + (r() < 0.35 ? 1 : 0);
      for (let k = 0; k < n; k++) w += SYL[(r() * SYL.length) | 0];
      w += ['', '', 'on', 'ar', 'is', 'us', 'a', 'ia'][(r() * 8) | 0];
      w = w[0].toUpperCase() + w.slice(1);
      if (!used.has(w)) { used.add(w); return w; }
    }
    return 'GT-' + (1000 + ((r() * 9000) | 0));
  }

  // ---------- star kinds ----------
  const CLS = {
    O:  { n: 'Blue giant (O)',              m: [18, 50],    L: [3e4, 5e5],     r: [8, 15],      col: '#9db4ff', px: 3.4 },
    B:  { n: 'Blue-white star (B)',         m: [3, 15],     L: [100, 2e4],     r: [2.5, 7],     col: '#aec2ff', px: 2.8 },
    A:  { n: 'White star (A)',              m: [1.6, 2.4],  L: [8, 40],        r: [1.6, 2.2],   col: '#d8e2ff', px: 2.2 },
    F:  { n: 'Yellow-white star (F)',       m: [1.05, 1.5], L: [1.6, 5],       r: [1.1, 1.5],   col: '#f8f6ff', px: 1.9 },
    G:  { n: 'Yellow star (G), like the Sun', m: [0.85, 1.1], L: [0.6, 1.4],   r: [0.9, 1.1],   col: '#fff1d2', px: 1.8 },
    K:  { n: 'Orange dwarf (K)',            m: [0.55, 0.85], L: [0.08, 0.5],   r: [0.6, 0.9],   col: '#ffcd92', px: 1.6 },
    M:  { n: 'Red dwarf (M)',               m: [0.08, 0.5], L: [0.0008, 0.05], r: [0.1, 0.5],   col: '#ff9466', px: 1.25 },
    WD: { n: 'White dwarf',                 m: [0.5, 1.1],  L: [0.0005, 0.01], r: [0.008, 0.014], col: '#eef4ff', px: 1.15 },
    RG: { n: 'Red giant',                   m: [0.9, 3],    L: [100, 1500],    r: [20, 120],    col: '#ff8a50', px: 2.8 },
    NS: { n: 'Neutron star (a pulsar)',     m: [1.3, 2],    L: [0.00001, 0.0001], r: [0.000016, 0.000016], col: '#bfe6ff', px: 1.4 },
    BH: { n: 'Black hole',                  m: [5, 25],     L: [0, 0],         r: [0.00004, 0.00012], col: '#ffb070', px: 2 },
    RP: { n: 'Rogue planet (no star)',      m: [0, 0],      L: [0, 0],         r: [0, 0],       col: '#7d8fa6', px: 1.1 },
    SMBH: { n: 'Supermassive black hole',   m: [4e6, 4e6],  L: [0, 0],         r: [17, 17],     col: '#ffb070', px: 4 },
  };
  const WEIGHTS = {
    arm:   { O: 0.6, B: 2.6, A: 5, F: 9, G: 13, K: 19, M: 41, WD: 3.5, RG: 2.2, NS: 0.9, BH: 0.4, RP: 1.2 },
    bulge: { O: 0, B: 0.2, A: 1, F: 4, G: 9, K: 24, M: 46, WD: 6, RG: 8, NS: 0.6, BH: 0.5, RP: 0.7 },
    disk:  { O: 0.1, B: 0.8, A: 3.5, F: 8, G: 14, K: 21, M: 45, WD: 4.5, RG: 2, NS: 0.6, BH: 0.4, RP: 1.4 },
  };
  const pickW = (r, w) => { let t = 0; for (const k in w) t += w[k]; let u = r() * t; for (const k in w) { u -= w[k]; if (u <= 0) return k; } return 'M'; };
  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const ARMS = 4, PITCH = 14 * Math.PI / 180, R0 = 2200;
  const armAngle = (r, k) => k * TAU / ARMS + Math.log(r / R0) / Math.tan(PITCH);

  // ---------- the stars ----------
  let stars = null;
  function makeStar(id, x, y, cls, r) {
    const C = CLS[cls], st = { id, x, y, cls, name: '', sys: null };
    const t = r();
    st.mass = lerp2(C.m[0], C.m[1], t);
    st.L = C.L[0] ? Math.exp(lerp2(Math.log(C.L[0]), Math.log(C.L[1]), t)) : 0;
    st.rad = lerp2(C.r[0], C.r[1], t);
    st.col = C.col;
    st.carbonRich = r() < 0.07;
    if ('FGKM'.includes(cls) && r() < 0.3) {
      const c2 = r() < 0.7 ? 'M' : r() < 0.5 ? 'K' : cls, close = r() < 0.4, C2 = CLS[c2], t2 = r() * 0.8;
      st.bin = { cls: c2, close, sep: close ? lerp2(0.04, 0.3, r()) : lerp2(40, 600, r()), mass: lerp2(C2.m[0], C2.m[1], t2),
        L: Math.exp(lerp2(Math.log(C2.L[0]), Math.log(C2.L[1]), t2)), rad: lerp2(C2.r[0], C2.r[1], t2), col: C2.col, ph: r() * TAU };
      if (st.bin.mass > st.mass) { st.bin.mass = st.mass * 0.8; st.bin.L = Math.min(st.bin.L, st.L * 0.7); }
    }
    return st;
  }
  function build() {
    if (stars) return;
    stars = [];
    const r = RNG('stars');
    const sr = RG / 3, sa = armAngle(sr, 0);
    const sun = makeStar(0, Math.cos(sa) * sr, Math.sin(sa) * sr, 'G', () => 0.5);
    Object.assign(sun, { name: 'Sun', mass: 1, L: 1, rad: 1, bin: null, sol: true, col: '#fff1d2', carbonRich: false });
    stars.push(sun);
    const hole = makeStar(1, 0, 0, 'SMBH', r); hole.name = 'The Heart'; hole.bin = null; stars.push(hole);
    let id = 2;
    while (stars.length < 1000) {
      const u = r(); let x, y, region;
      if (u < 0.16) {
        region = 'bulge';
        const rr = Math.abs(r.gauss()) * 3200 + 300, a = r() * TAU;
        x = Math.cos(a) * rr * 1.45; y = Math.sin(a) * rr * 0.8;
        const ba = 0.5; [x, y] = [x * Math.cos(ba) - y * Math.sin(ba), x * Math.sin(ba) + y * Math.cos(ba)];
      } else if (u < 0.8) {
        region = 'arm';
        const rr = clamp(3000 - Math.log(1 - r() * (1 - Math.exp(-(RG - 3000) / 15000))) * 15000, 3000, RG);
        const a = armAngle(rr, r.int(0, ARMS - 1)) + r.gauss() * 0.2, j = rr + r.gauss() * 700;
        x = Math.cos(a) * j; y = Math.sin(a) * j;
      } else {
        region = 'disk';
        const rr = Math.sqrt(r()) * RG * 0.98 + 1500, a = r() * TAU;
        x = Math.cos(a) * rr; y = Math.sin(a) * rr;
      }
      if (Math.hypot(x - sun.x, y - sun.y) < 450) continue;
      const st = makeStar(id, x, y, pickW(r, WEIGHTS[region]), r);
      st.region = region; st.name = name(r);
      stars.push(st); id++;
    }
    for (const s of stars) s.dist = Math.hypot(s.x - sun.x, s.y - sun.y);
    // what a telescope sees (2026-12-01): ranks by distance and by brightness as seen from here
    const others = stars.filter(s => !s.sol);
    others.slice().sort((a, b) => a.dist - b.dist).forEach((s, k) => { s.dRank = k; });
    nOthers = others.length;
    const app = s => s.cls === 'SMBH' ? 1e9 : (s.L || 0.0005) / Math.max(1, s.dist * s.dist);
    const seen = new Set(others.filter(s => s.dRank < SCOPE_SEE.near || s.cls === 'SMBH'));
    for (const s of others.slice().sort((a, b) => app(b) - app(a))) { if (seen.size >= SCOPE_SEE.bright) break; seen.add(s); }
    for (const s of seen) s.vis2 = true;
    nearR = others.find(s => s.dRank === SCOPE_SEE.near - 1).dist;
    edenStar();
  }
  // 2.0 (owner): one world you can breathe on within 5,000 light years, always. If the dice gave none, the nearest quiet star gets one
  let edenId = -1;
  function edenStar() {
    const L = stars.filter(s => !s.sol && s.dist < 5000).sort((a, b) => a.dist - b.dist);
    for (const s of L) if (genSys(s).bodies.some(b => b.o2 || b.moons.some(m => m.o2))) return;
    const s = L.filter(q => 'GKF'.includes(q.cls))[0] || L.filter(q => 'MA'.includes(q.cls))[0]; if (!s) return;
    edenId = s.id; s.sys = null; genSys(s);
  }
  // (about ten hot Jupiters in a galaxy, owner: most galaxies had none or one)
  const HOTJUP = 0.03;
  function sysExtras(st, S) {
    if (!S.bodies.length || !'AFGK'.includes(st.cls)) return;
    const L = st.L + (st.bin && st.bin.close ? st.bin.L : 0), M = st.mass + (st.bin && st.bin.close ? st.bin.mass : 0);
    if (st.id === edenId) {
      const a = Math.sqrt(Math.max(L, 1e-4)) * 1.02, b = S.bodies.filter(q => q.kind === 'rocky').sort((p, q) => Math.abs(p.a - a) - Math.abs(q.a - a))[0] || S.bodies[S.bodies.length - 1];
      Object.assign(b, { kind: 'rocky', a, e: 0.02, mass: 1.05, R: 1.02, iron: false, carbon: false, hycean: false, stripped: false, rings: false, eden: true, moons: b.kind === 'rocky' ? b.moons : [] }); b.P = period(a, M);
      S.bodies.sort((p, q) => p.a - q.a);
    } else if (hash2(st.id, SEED % 9973, 77) < HOTJUP && !(st.bin && st.bin.close)) {
      const b = S.bodies[0]; if (b.a > 0.6) return; Object.assign(b, { kind: 'gas', a: Math.max(0.03, Math.sqrt(Math.max(L, 1e-4)) * 0.05), e: 0.01, mass: 300, R: 14, iron: false, carbon: false, hycean: false, stripped: false, rings: false, moons: [] }); b.P = period(b.a, M);
    }
  }
  let nOthers = 1, nearR = 1;
  // the level that counts here: everything during a cutscene (the opening shows the whole galaxy)
  const lvl = () => CUT.on ? 5 : scopeLevel();
  // can you see this star? and its planets: 0 not at all, 1 what can be measured from here, 2 everything
  function seeStar(st, L = lvl()) {
    if (st.sol || L >= 3 || farKnown(st.id)) return true;
    if (L === 2) return !!st.vis2;
    return L === 1 && st.dRank < SCOPE_SEE.near;
  }
  function seePlanets(st, L = lvl()) {
    if (st.sol || L >= 5 || farKnown(st.id)) return 2;   // (2.0: a sail has been there: js/66)
    const f = st.dRank / nOthers;
    if (L === 4) return f < SCOPE_SEE.half ? 2 : 1;
    if (L === 3) return f < SCOPE_SEE.half ? (f < SCOPE_SEE.closeFull ? 2 : 1) : 0;
    if (L === 2) return st.dRank < SCOPE_SEE.fewSys ? 1 : 0;
    return 0;
  }
  // the furthest out the telescope lets you pan (tiles): just past the 500th nearest star
  const nearReach = () => { build(); return nearR * 1.12 * LY * AU(); };

  // ---------- worlds ----------
  const TYPES = {
    terran:   { n: 'Earth-like world',      c: '#4f8fd0', blurb: 'Seas, continents and native life. The air is breathable.', real: 'Earth; Kepler-452b is a candidate "Earth cousin".' },
    seas:     { n: 'Lifeless sea world',    c: '#4f7fb8', blurb: 'Seas and bare continents, but nothing lives here and the air can\'t be breathed.', real: 'Early Earth, before life made oxygen.' },
    ocean:    { n: 'Ocean world',           c: '#2d6cc0', blurb: 'Water covers almost everything; a few islands at most.', real: 'TOI-1452b and Kepler-138d are candidates.' },
    desert:   { n: 'Desert world',          c: '#d2a564', blurb: 'Sand, rock and dry salt flats under warm skies.', real: 'Many worlds near their stars\' warm edge.' },
    colddes:  { n: 'Cold desert',           c: '#c06d45', blurb: 'Thin air, rusty dust, old canyons and frozen poles.', real: 'Mars (Aries in the game).' },
    tundra:   { n: 'Tundra world',          c: '#a9bcc2', blurb: 'Frozen plains, glaciers and short cold summers.', real: 'Earth\'s ice ages; Kepler-186f may be like this.' },
    ice:      { n: 'Ice world',             c: '#d7e6f2', blurb: 'Frozen solid: nitrogen, water and methane ice.', real: 'Pluto, Eris.' },
    iceocean: { n: 'Ice shell over an ocean', c: '#bcd8ee', blurb: 'A cracked crust of ice over a hidden ocean of liquid water.', real: 'Europa and Enceladus.' },
    barren:   { n: 'Barren rock',           c: '#9a9590', blurb: 'No air, no water: dust, craters and rock.', real: 'Mercury, the Moon.' },
    lava:     { n: 'Lava world',            c: '#e0571f', blurb: 'So hot the surface is molten: seas of glowing lava.', real: '55 Cancri e, CoRoT-7b.' },
    scorch:   { n: 'Scorched world',        c: '#9c5a3c', blurb: 'Baked rock under a fierce star. Metals soften in the day.', real: 'Mercury\'s day side; GJ 1132b.' },
    venus:    { n: 'Greenhouse world',      c: '#e3c77a', blurb: 'Crushing hot air and acid clouds trap the heat.', real: 'Venus.' },
    iron:     { n: 'Iron world',            c: '#8a8d93', blurb: 'Mostly metal: a huge iron core with a thin crust.', real: 'Mercury is two-thirds iron; KOI-1843.03 is denser still.' },
    carbon:   { n: 'Carbon world',          c: '#3f3a37', blurb: 'Graphite plains, tar seas and diamond under the crust, round a carbon-rich star.', real: 'Predicted round carbon-rich stars.' },
    hycean:   { n: 'Hycean world',          c: '#3fa5a8', blurb: 'A deep, warm ocean under a thick hydrogen sky.', real: 'K2-18b (signs seen by the James Webb telescope, 2023).' },
    eyeball:  { n: 'Eyeball world',         c: '#6db0c8', blurb: 'One face always to its red star: open sea at the sunny centre, a ring of land, ice everywhere else.', real: 'Proxima Centauri b and TRAPPIST-1e may be like this.' },
    stripped: { n: 'Stripped core',         c: '#9b8d7f', blurb: 'What is left of a giant planet burnt down to its metal heart by its star.', real: 'TOI-849b.' },
    volcanic: { n: 'Volcanic moon',         c: '#e4c84a', blurb: 'Squeezed by its giant\'s tides into constant eruptions.', real: 'Io.' },
    titan:    { n: 'Hazy methane world',    c: '#d79a4a', blurb: 'Thick orange haze, methane rain and lakes, ice as hard as rock.', real: 'Titan.' },
    rogue:    { n: 'Rogue planet',          c: '#4b5a6e', blurb: 'Drifting through the dark with no star. Frozen on top, perhaps warm deep down.', real: 'Billions are thought to drift free; OTS 44 is one.' },
    gas:      { n: 'Gas giant',             c: '#c9a678', blurb: 'A giant of hydrogen and helium with no surface to stand on.', real: 'Jupiter, Saturn.' },
    hotjup:   { n: 'Hot Jupiter',           c: '#c9763e', blurb: 'A gas giant so close to its star that its clouds glow and its air streams away.', real: '51 Pegasi b, the first planet found round a Sun-like star.' },
    icegiant: { n: 'Ice giant',             c: '#7cc4d6', blurb: 'A giant of water, ammonia and methane ices under hydrogen air.', real: 'Uranus, Neptune.' },
  };
  function radiusOf(b) {
    if (b.kind === 'gas' || b.kind === 'ice') return b.R;
    let R = Math.pow(b.mass, 0.27);
    if (b.iron) R *= 0.8; else if (b.carbon) R *= 1.05; else if (b.hycean) R = 1.6 * Math.pow(b.mass, 0.3); else if (b.stripped) R *= 0.85;
    return R;
  }
  const tempWord = T => T > 600 ? 'scorching' : T > 330 ? 'hot' : T > 295 ? 'warm' : T > 262 ? 'temperate' : T > 210 ? 'cold' : 'frozen';
  const presWord = p => p <= 0.0005 ? 'no air' : p < 0.1 ? 'very thin air' : p < 0.5 ? 'thin air' : p < 2 ? 'Earth-like air' : p < 20 ? 'thick air' : 'crushing air';
  function derive(b) {
    const r = b.r, st = b.star, host = b.parent || b;
    const Ltot = st.L + (st.bin && st.bin.close ? st.bin.L : 0), a = host.a, isRogue = st.cls === 'RP';
    b.Teq = isRogue ? 0 : 255 * Math.pow(Math.max(Ltot, 1e-9), 0.25) / Math.sqrt(a);
    if (b.kind === 'gas' || b.kind === 'ice') {
      b.T = Math.max(b.Teq, b.kind === 'gas' ? 110 : 60);
      b.type = b.kind === 'ice' ? 'icegiant' : b.Teq > 900 ? 'hotjup' : 'gas';
      b.g = b.mass / (b.R * b.R);
      b.p = Infinity; b.air = b.kind === 'ice' ? 'hydrogen, helium and methane' : 'hydrogen and helium';
      b.water = b.kind === 'ice' ? 'deep water and ammonia ices inside' : b.Teq < 300 ? 'water clouds deep down' : 'none';
      b.hazards = ['no surface', 'crushing depths', 'radiation belts'];
      if (b.type === 'hotjup') b.hazards.push('extreme heat');
      b.life = false; finish(b); return;
    }
    b.R = radiusOf(b); b.g = b.mass / (b.R * b.R);
    if (b.rogueWorld) b.p = r.chance(0.35) ? r.logr(5, 80) : 0;
    else if (b.mass < 0.12 || (b.Teq > 800 && b.mass < 2.5) || b.stripped) b.p = (b.Teq < 120 && b.mass > 0.015 && r.chance(0.3)) ? r.range(1, 2) : 0;
    else b.p = clamp(Math.pow(10, Math.log10(b.mass) * 0.9 + r.gauss() * 1.0), 0.003, 180);
    if (b.hycean) b.p = Math.max(b.p, r.range(10, 60));
    let comp, gh;
    if (b.p <= 0.0005) { comp = 'none'; gh = 0; }
    else if (b.rogueWorld || b.hycean) { comp = 'hydrogen'; gh = 60 * Math.sqrt(b.p); }
    else if (b.carbon) { comp = 'carbon monoxide and methane haze'; gh = 20 * Math.sqrt(b.p); }
    else if (b.tidal && b.p > 0) { comp = 'sulfur dioxide'; gh = 10 * Math.sqrt(b.p); }
    else if (b.Teq < 130) { comp = 'nitrogen and methane'; gh = 12 * Math.sqrt(b.p); }
    else if (b.p >= 20 || (b.Teq > 300 && b.p > 3)) { comp = 'carbon dioxide with sulfuric acid clouds'; gh = 33 * Math.pow(b.p, 0.6); }
    else { comp = r.pick(['carbon dioxide', 'nitrogen', 'nitrogen and carbon dioxide']); gh = (comp === 'nitrogen' ? 22 : 33) * Math.pow(b.p, 0.55); }
    b.T = b.rogueWorld ? (b.p > 0 ? 40 + gh * 3 : r.range(30, 50)) : Math.max(b.Teq + gh, isRogue ? 30 : 0);
    if (b.tidal) b.T += 20;
    b.locked = !b.parent && !b.rogueWorld && ((st.mass < 0.6 && a < 0.25) || a < 0.06);
    const boil = 373 + 45 * Math.log10(Math.max(b.p, 1));
    b.wf = 0;
    if (b.p > 0.006 && b.T > 273 && b.T < boil && !b.carbon) b.wf = r.chance(0.15) ? r.range(0.93, 1) : r.chance(0.3) ? r.range(0, 0.04) : r.range(0.05, 0.85);
    if (b.hycean) b.wf = 1;
    b.subOcean = !b.wf && b.T < 273 && !b.carbon && ((b.mass > 0.4 && r.chance(0.25)) || (b.parent && b.mass > 0.004 && r.chance(b.tidalWarm ? 0.6 : 0.3)) || (b.rogueWorld && b.p > 0));
    const steady = !['O', 'B', 'WD', 'NS', 'RG', 'BH', 'RP'].includes(st.cls);
    b.life = b.wf > 0.05 && b.T > 262 && b.T < 330 && b.p > 0.3 && b.p < 6 && steady && !b.hycean && r.chance(0.35);
    b.o2 = b.life && r.chance(0.7);
    if (b.o2) comp = 'nitrogen and oxygen (breathable)';
    b.air = comp;
    if (b.hycean) b.water = 'a planet-wide ocean hundreds of km deep';
    else if (b.wf >= 0.93) b.water = 'ocean everywhere (' + Math.round(b.wf * 100) + '%)';
    else if (b.wf > 0.05) b.water = 'seas cover ' + Math.round(b.wf * 100) + '%';
    else if (b.wf > 0) b.water = 'a few lakes';
    else if (b.subOcean) b.water = 'an ocean under the ice';
    else if (b.T < 273 && !b.carbon && (b.T < 200 || b.p > 0.005)) b.water = b.T < 160 ? 'ice everywhere' : 'ice caps';
    else if (b.T < 273 && !b.carbon) b.water = 'ice in shadowed craters';
    else if (b.T > boil && b.p > 1) b.water = 'only steam';
    else b.water = 'none';
    b.type = classify(b);
    const H = [];
    if (b.type === 'lava' || b.type === 'volcanic' || b.tidal) H.push('volcanoes');
    if (b.T > 330) H.push('extreme heat'); else if (b.T < 220) H.push('extreme cold');
    if (b.p >= 20) H.push('crushing air');
    if (/sulfur|carbon monoxide/.test(b.air) || (b.air === 'carbon dioxide' && b.p > 0.5) || (b.air.indexOf('carbon dioxide') >= 0 && b.p > 2)) H.push('toxic air');
    if (b.g > 1.5) H.push('heavy gravity');
    if (st.cls === 'NS') H.push('pulsar radiation');
    if (st.cls === 'M' && !b.parent && a < 0.3) H.push('stellar flares');
    if (b.parent && b.parent.kind !== 'rocky' && b.ma < 12 * b.parent.R * RE) H.push('radiation belts');
    if (b.p < 0.01 && !H.includes('pulsar radiation')) H.push('cosmic radiation');
    if (b.locked && b.p < 2) H.push('day–night extremes');
    if (b.p > 2 && b.T > 280 && b.T < 600) H.push('storms');
    if (b.life) H.push('native life (germs too)');
    if (b.rogueWorld) H.push('eternal night');
    b.hazards = H;
    finish(b);
  }
  function classify(b) {
    if (b.rogueWorld) return 'rogue';
    if (b.stripped) return 'stripped';
    if (b.iron) return 'iron';
    if (b.carbon) return 'carbon';
    if (b.hycean) return 'hycean';
    if (b.T > 1000) return 'lava';
    if (b.tidal && b.mass > 0.003) return 'volcanic';
    if (b.p >= 15 && b.T > 450) return 'venus';
    if (b.T > 450) return 'scorch';
    if (b.locked && b.star.cls === 'M' && b.Teq > 180 && b.Teq < 330 && b.p > 0.1) return 'eyeball';
    if (b.air === 'nitrogen and methane' && b.p > 0.5) return 'titan';
    if (b.wf >= 0.93) return 'ocean';
    if (b.wf > 0.05) return b.life ? 'terran' : 'seas';
    if (b.life) return 'terran';
    if (b.p < 0.006) return b.subOcean ? 'iceocean' : b.T < 160 ? 'ice' : 'barren';
    if (b.subOcean) return 'iceocean';
    if (b.T < 160) return 'ice';
    if (b.T < 262) return (b.p > 0.2 && b.T > 215) ? 'tundra' : b.p < 0.2 ? 'colddes' : 'ice';
    return 'desert';
  }
  // the likely resources (only the game's own resources)
  function finish(b) {
    const res = [], t = b.type;
    if (b.kind !== 'rocky') res.push('nothing you can mine (clouds of hydrogen)');
    else {
      res.push('stone');
      if (['iron', 'stripped'].includes(t)) res.push('iron (rich)', 'cobalt (rich)', 'gold', 'uranium'); else res.push('iron');
      if (['volcanic', 'lava', 'scorch'].includes(t)) res.push('cobalt', 'uranium');
      if (['desert', 'colddes', 'carbon', 'lava', 'scorch'].includes(t)) res.push('silicon');
      if (b.mass > 1.5 && !res.includes('gold')) res.push('gold');
      if (b.life) res.push('wood', 'oil', 'farmland');
      if (t === 'carbon') res.push('oil (tar seas)');
      if (t === 'titan') res.push('oil (methane lakes)');
    }
    b.res = [...new Set(res)];
  }

  // ---------- making a system ----------
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const bodyName = (st, i) => st.name + ' ' + 'bcdefghijklmnop'[i];
  const newBody = (st, r, o) => Object.assign({ star: st, r, kind: 'rocky', e: 0, w: r() * TAU, M0: r() * TAU, moons: [], spin: r() * TAU }, o);
  const period = (a, M) => Math.sqrt(a * a * a / Math.max(M, 1e-9));
  function makeMoons(st, p, r) {
    if (p.kind === 'rocky') {
      if (p.rogueWorld || !r.chance(0.35) || p.a < 0.05) return;
      const n = r.chance(0.7) ? 1 : 2;
      let ma = p.R * RE * r.range(14, 30);
      for (let k = 0; k < n; k++) {
        const m = newBody(st, RNG('moon', st.id, p.i, k), { parent: p, mass: r.logr(0.0008, 0.015), ma, e: r.range(0, 0.05), i: k });
        m.name = p.name + ' ' + ROMAN[k]; m.P = period(ma, (p.mass + m.mass) * 3.003e-6);
        p.moons.push(m); ma *= r.range(1.6, 2.4);
      }
    } else {
      const n = p.kind === 'gas' ? r.int(1, 6) : r.int(1, 4);
      let ma = p.R * RE * r.range(4, 6.5);
      for (let k = 0; k < n; k++) {
        const big = r.chance(0.07);
        const m = newBody(st, RNG('moon', st.id, p.i, k), { parent: p, mass: big ? r.range(0.1, 0.5) : r.logr(0.0004, 0.03), ma, e: r.range(0, 0.03), i: k });
        m.name = p.name + ' ' + ROMAN[k];
        m.tidal = k === 0 && ma < 8 * p.R * RE && r.chance(0.55); m.tidalWarm = k <= 1;
        m.P = period(ma, (p.mass + m.mass) * 3.003e-6);
        p.moons.push(m); ma *= r.range(1.4, 1.9);
      }
    }
  }
  function genSys(st) {
    if (st.sys) return st.sys;
    const r = RNG('sys', st.id), S = { bodies: [], belts: [] };
    st.sys = S;
    if (st.sol || st.cls === 'BH' || st.cls === 'SMBH') { st.ext = 0.02; return S; }
    if (st.cls === 'RP') {
      const b = newBody(st, RNG('w', st.id, 0), { a: 0, i: 0, rogueWorld: true, mass: r.logr(0.3, 8), name: st.name });
      b.R = radiusOf(b); S.bodies.push(b);
      if (r.chance(0.4)) { const m = newBody(st, RNG('moon', st.id, 0, 0), { parent: b, mass: r.logr(0.001, 0.02), ma: b.R * RE * 20, e: 0.02, i: 0, name: st.name + ' I' }); m.P = period(m.ma, b.mass * 3.003e-6); b.moons = [m]; }
      for (const x of S.bodies) { derive(x); for (const m of x.moons) derive(m); }
      st.ext = 0.02; return S;
    }
    const C = st.cls, Ltot = st.L + (st.bin && st.bin.close ? st.bin.L : 0), Mtot = st.mass + (st.bin && st.bin.close ? st.bin.mass : 0);
    const N = C === 'O' || C === 'B' ? r.int(0, 3) : C === 'A' ? r.int(1, 6) : C === 'M' ? r.int(1, 7) : C === 'WD' ? r.int(0, 2) : C === 'RG' ? r.int(1, 5) : C === 'NS' ? r.int(0, 3) : r.int(2, 9);
    let a = C === 'M' ? r.range(0.012, 0.05) : C === 'K' ? r.range(0.03, 0.2) : C === 'G' || C === 'F' ? r.range(0.05, 0.4) : C === 'A' ? r.range(0.1, 0.6)
      : C === 'O' || C === 'B' ? r.range(2, 8) : C === 'RG' ? r.range(1.6, 4) : C === 'WD' ? r.range(0.01, 2) : r.range(0.2, 1);
    a = Math.max(a, st.rad * 0.00465 * 4);
    if (st.bin && st.bin.close) a = Math.max(a, st.bin.sep * 3.5);
    const amax = st.bin && !st.bin.close ? st.bin.sep / 3 : 200, frost = 2.7 * Math.sqrt(Math.max(Ltot, 0.0005));
    let prev = 0;
    for (let i = 0; i < N && a < amax; i++) {
      const br = RNG('w', st.id, i), last = i === N - 1, u = r();
      const e = u < 0.75 ? r.range(0, 0.07) : u < 0.94 || !last ? r.range(0.07, 0.2) : r.range(0.22, 0.55);
      const b = newBody(st, br, { a, e, i, name: bodyName(st, i) });
      const Teq = 255 * Math.pow(Math.max(Ltot, 1e-9), 0.25) / Math.sqrt(a), giantP = C === 'M' ? 0.3 : C === 'WD' || C === 'NS' ? 0.1 : 0.6;
      if ((a > frost * 0.9 && r.chance(giantP)) || (a < 0.08 && C !== 'M' && r.chance(0.05))) {
        if (a > frost * 3 ? r.chance(0.6) : r.chance(0.22)) { b.kind = 'ice'; b.mass = r.range(10, 25); b.R = r.range(3.5, 4.4); }
        else { b.kind = 'gas'; b.mass = r.logr(30, 1500); b.R = Teq > 900 ? r.range(12, 20) : r.range(9, 12); }
        b.rings = r.chance(b.kind === 'gas' ? 0.35 : 0.25) && Teq < 400; b.hue = r.range(0, 360);
      } else {
        b.mass = Math.pow(10, r.range(-1.4, 1.0));
        if (Teq > 1100 && (r.chance(0.3) || C === 'WD' || C === 'RG')) { b.stripped = true; b.mass = r.range(2, 9); }
        else if (r.chance(Teq > 500 ? 0.1 : 0.035)) { b.iron = true; b.mass = r.range(0.1, 2); }
        else if (st.carbonRich && a < frost && r.chance(0.6)) b.carbon = true;
        else if (Teq > 220 && Teq < 380 && C !== 'O' && C !== 'B' && r.chance(0.12)) { b.hycean = true; b.mass = r.range(2.5, 9); }
        b.hue = r.range(0, 360);
      }
      b.P = period(a, Mtot); b.R = b.R || radiusOf(b);
      makeMoons(st, b, r);
      S.bodies.push(b);
      if (prev && a / prev > 2.7 && r.chance(0.5)) S.belts.push({ a0: prev * 1.25, a1: a * 0.78 });
      prev = a; a *= r.range(1.4, 2.1);
    }
    if (prev && r.chance(0.35)) S.belts.push({ a0: prev * r.range(1.5, 2), a1: prev * r.range(2.3, 3.2) });
    sysExtras(st, S);
    for (const b of S.bodies) { derive(b); if (b.eden) Object.assign(b, { p: 1.1, T: 289, wf: 0.6, life: true, o2: true, locked: false, air: 'nitrogen and oxygen (breathable)', water: 'seas cover 60%', type: 'terran', hazards: ['native life (germs too)'] }), finish(b); for (const m of b.moons) derive(m); }
    let ext = 0.02;
    for (const b of S.bodies) ext = Math.max(ext, b.a * (1 + b.e));
    for (const L of S.belts) ext = Math.max(ext, L.a1);
    if (st.bin) ext = Math.max(ext, st.bin.close ? st.bin.sep : st.bin.sep * 1.05);
    st.ext = ext;
    return S;
  }

  // ---------- where things are (game tiles; the Sun is where the game draws it) ----------
  function solXY() { const [x, y] = sunPos(); const d = skyShift(); return d ? [x + d[0], y + d[1]] : [x, y]; }
  function starXY(st) { const [sx, sy] = solXY(), k = LY * AU(), s0 = stars[0]; return [sx + (st.x - s0.x) * k, sy + (st.y - s0.y) * k]; }
  const years = () => game.time / SUN.year;
  function kep(a, e, w, M0, P, t) {
    if (!a) return [0, 0];
    const M = M0 + TAU * t / P;
    let E = M;
    for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), c = Math.cos(w), s = Math.sin(w);
    return [x * c - y * s, x * s + y * c];
  }
  const moonT = ma => ma / RE * RT() * 0.5;        // a moon's orbit in tiles (the game halves moon distances, as its own Moon's)
  function bodyXY(b) {
    if (b.parent) { const [px, py] = bodyXY(b.parent), [dx, dy] = kep(moonT(b.ma), b.e, b.w, b.M0, b.P, years()); return [px + dx, py + dy]; }
    const [sx, sy] = starXY(b.star), [dx, dy] = kep(b.a * AU(), b.e, b.w, b.M0, b.P, years()); return [sx + dx, sy + dy];
  }
  function binXY(st) {
    const [x, y] = starXY(st), B = st.bin;
    if (!B) return [[x, y], null];
    const P = period(B.sep, st.mass + B.mass), ang = B.ph + TAU * years() / P, f1 = B.mass / (st.mass + B.mass), f2 = 1 - f1, c = Math.cos(ang), s = Math.sin(ang), d = B.sep * AU();
    return [[x - c * d * f1, y - s * d * f1], [x + c * d * f2, y + s * d * f2]];
  }
  const posOf = o => o.star ? bodyXY(o) : starXY(o);

  // ---------- drawing ----------
  const puffs = {};
  function puff(col) {
    if (puffs[col]) return puffs[col];
    const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
    const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(0.4, `rgba(${col},0.45)`); gr.addColorStop(1, `rgba(${col},0)`);
    q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return (puffs[col] = c);
  }
  let glow = null;
  function buildGlow() {
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d');
    const k = N / (2.3 * RG), r = RNG('glow');
    q.fillStyle = '#000'; q.fillRect(0, 0, N, N);
    q.globalCompositeOperation = 'lighter';
    const dot = (x, y, rad, col, al) => { q.globalAlpha = al; q.drawImage(puff(col), N / 2 + x * k - rad, N / 2 + y * k - rad, rad * 2, rad * 2); };
    dot(0, 0, N * 0.16, '255,214,160', 0.55); dot(0, 0, N * 0.07, '255,236,200', 0.6);
    for (let i = 0; i < 18000; i++) {
      let x, y, col, al = 0.05, rad = 5;
      if (r() < 0.7) {
        const rr = clamp(2500 - Math.log(1 - r() * 0.97) * 15000, 2000, RG * 1.05), a = armAngle(rr, r.int(0, ARMS - 1)) + r.gauss() * 0.16, j = rr + r.gauss() * 500;
        x = Math.cos(a) * j; y = Math.sin(a) * j;
        col = r.chance(0.3) ? '150,180,255' : r.chance(0.5) ? '255,226,190' : '210,220,255'; al = 0.08; rad = r.range(3, 9);
        if (r.chance(0.015)) { col = '255,120,170'; al = 0.25; rad = r.range(3, 6); }
      } else { const rr = Math.sqrt(r()) * RG, a = r() * TAU; x = Math.cos(a) * rr; y = Math.sin(a) * rr; col = '230,225,255'; al = 0.035; rad = r.range(4, 10); }
      dot(x, y, rad, col, al);
    }
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    for (let k2 = 0; k2 < ARMS; k2++) for (let rr = 3000; rr < RG; rr += 180) {
      const a = armAngle(rr, k2) - 0.12; q.fillStyle = 'rgba(4,3,8,0.10)'; q.beginPath(); q.arc(N / 2 + Math.cos(a) * rr * k, N / 2 + Math.sin(a) * rr * k, 4 + rr / RG * 6, 0, TAU); q.fill();
    }
    glow = c;
  }
  let hits = [], sel = null;
  function label(t, x, y, col, small) {
    if (x < -60 || x > cw + 60 || y < -20 || y > ch + 20) return;
    ctx.font = (small ? '11px' : '12px') + " 'Segoe UI', Inter, Arial, sans-serif"; ctx.textAlign = 'center';
    const w = ctx.measureText(t).width;
    ctx.fillStyle = 'rgba(3,5,11,0.65)'; ctx.fillRect(x - w / 2 - 4, y - 10, w + 8, 14);
    ctx.fillStyle = col; ctx.fillText(t, x, y); ctx.textAlign = 'start';
  }
  function drawHole(x, y, rad) {
    for (let k = 3; k >= 1; k--) { ctx.strokeStyle = `rgba(255,${150 + k * 20},${80 + k * 30},${0.25 * k})`; ctx.lineWidth = rad * 0.35 * k; ctx.beginPath(); ctx.ellipse(x, y, rad * 2.2, rad * 0.75, -0.3, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,180,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, rad * 1.05, 0, TAU); ctx.stroke();
  }
  function drawStarBody(x, y, rad, col, cls) {
    if (cls === 'BH' || cls === 'SMBH') { drawHole(x, y, Math.max(rad, 5)); return; }
    const R = Math.min(Math.max(rad, cls === 'NS' || cls === 'WD' ? 2 : 3.5), 4e5), gR = R * 3 + 14;
    if (x + gR < 0 || x - gR > cw || y + gR < 0 || y - gR > ch) return;
    const gr = ctx.createRadialGradient(x, y, R * 0.6, x, y, gR); gr.addColorStop(0, col + 'cc'); gr.addColorStop(1, col + '00');
    ctx.fillStyle = gr; ctx.fillRect(x - gR, y - gR, gR * 2, gR * 2);
    const gr2 = ctx.createRadialGradient(x - R * 0.25, y - R * 0.25, 0, x, y, R); gr2.addColorStop(0, '#ffffff'); gr2.addColorStop(0.55, col); gr2.addColorStop(1, col);
    ctx.fillStyle = gr2; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    if (cls === 'NS') { const ang = years() * 400; ctx.strokeStyle = 'rgba(190,230,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * 60, y - Math.sin(ang) * 60); ctx.lineTo(x + Math.cos(ang) * 60, y + Math.sin(ang) * 60); ctx.stroke(); }
  }
  // a world's picture, made once
  const h3 = (x, y, z, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(s, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  function vn(x, y, z, s) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf), c = (a, b, d) => h3(xi + a, yi + b, zi + d, s);
    return lerp2(lerp2(lerp2(c(0, 0, 0), c(1, 0, 0), u), lerp2(c(0, 1, 0), c(1, 1, 0), u), v), lerp2(lerp2(c(0, 0, 1), c(1, 0, 1), u), lerp2(c(0, 1, 1), c(1, 1, 1), u), v), w);
  }
  const fb = (x, y, z, s, o) => { let t = 0, a = 0.5, f = 1, n = 0; for (let k = 0; k < o; k++) { t += a * vn(x * f, y * f, z * f, s + k); n += a; a *= 0.5; f *= 2.03; } return t / n; };
  const mx = (A, B, t) => [lerp2(A[0], B[0], t), lerp2(A[1], B[1], t), lerp2(A[2], B[2], t)];
  const hl = (h, s, l) => { h = ((h % 360) + 360) % 360 / 360; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p); }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)]; };
  const texCache = new Map();
  function tex(b) {
    if (texCache.has(b)) return texCache.get(b);
    const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d');
    const img = q.createImageData(N, N), d = img.data, s = hashStr(b.name + ':' + SEEDG) % 100000, t = b.type, hue = b.hue || 0;
    const cloudy = b.kind === 'rocky' && b.p > 0.3 && !['venus', 'titan', 'hycean', 'carbon'].includes(t);
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
      const nx = (px + 0.5) / N * 2 - 1, ny = (py + 0.5) / N * 2 - 1, rr = nx * nx + ny * ny, o = (py * N + px) * 4;
      if (rr > 1) { d[o + 3] = 0; continue; }
      const nz = Math.sqrt(1 - rr), lat = Math.asin(ny), X = nx * 2.2, Y = ny * 2.2, Z = nz * 2.2, n = fb(X, Y, Z, s, 5);
      let col;
      if (t === 'gas' || t === 'hotjup' || t === 'icegiant') {
        const tw = fb(X * 0.8, Y * 0.5, Z * 0.8, s + 9, 3), band = Math.sin((ny + (tw - 0.5) * (t === 'icegiant' ? 0.1 : 0.35)) * (t === 'icegiant' ? 7 : 16) + s);
        const base = t === 'icegiant' ? hl(hue, 0.45, 0.62) : t === 'hotjup' ? hl(18, 0.6, 0.38) : hl(hue, 0.4, 0.62), alt = t === 'icegiant' ? hl(hue + 10, 0.4, 0.7) : t === 'hotjup' ? hl(30, 0.5, 0.22) : hl(hue + 18, 0.45, 0.4);
        col = mx(base, alt, band * 0.5 + 0.5);
        if (t === 'gas') { const sx = nx - 0.3, sy = ny - 0.32; col = mx(col, hl(hue - 20, 0.55, 0.45), Math.exp(-(sx * sx / 0.02 + sy * sy / 0.006)) * 0.9); }
        if (t === 'hotjup') col = mx(col, [255, 120, 40], Math.max(0, n - 0.55) * 1.2);
      } else if (['terran', 'seas', 'ocean', 'tundra', 'eyeball', 'hycean'].includes(t)) {
        const wf = t === 'hycean' ? 1 : t === 'tundra' ? 0.35 : b.wf || 0.3, sea = 0.38 + wf * 0.28 + (t === 'ocean' ? 0.1 : 0);
        const ice = Math.abs(lat) > (t === 'tundra' ? 0.65 : 1.2) - n * 0.25;
        if (t === 'eyeball') { const e = Math.acos(clamp(nx * 0.62 + nz * 0.78, -1, 1)) + (n - 0.5) * 0.6; col = e < 0.55 ? mx([30, 80, 140], [60, 130, 180], n) : e < 0.95 ? mx([120, 120, 70], [70, 110, 60], n) : mx([228, 238, 245], [190, 205, 220], n); }
        else if (t === 'hycean') col = mx([20, 90, 105], [50, 140, 150], n);
        else if (n < sea) col = mx([18, 50, 110], [40, 100, 170], n / sea);
        else { const h2 = (n - sea) / (1 - sea); col = b.life ? mx(mx([60, 120, 60], [140, 130, 80], h2), [120, 110, 100], Math.max(0, h2 - 0.6) * 2) : t === 'tundra' ? mx([150, 150, 140], [210, 215, 220], h2) : mx([150, 130, 105], [110, 95, 80], h2); }
        if (ice && t !== 'eyeball' && t !== 'hycean') col = mx(col, [235, 242, 250], 0.85);
      } else if (t === 'desert') col = mx(hl(36 + (hue % 20), 0.45, 0.62), hl(24, 0.4, 0.4), n);
      else if (t === 'colddes') { col = mx([200, 115, 70], [130, 70, 46], n); if (Math.abs(lat) > 1.25 - n * 0.2) col = [236, 228, 224]; }
      else if (t === 'ice' || t === 'iceocean') { const ridge = 1 - Math.abs(fb(X * 1.6, Y * 1.6, Z * 1.6, s + 3, 4) * 2 - 1); col = mx([228, 236, 244], [200, 215, 232], n); if (t === 'iceocean' && ridge > 0.86) col = mx(col, [150, 95, 70], (ridge - 0.86) * 6); }
      else if (t === 'barren') { col = mx([90, 88, 86], [175, 172, 166], n); const cr = fb(X * 3, Y * 3, Z * 3, s + 5, 2); if (cr > 0.62) col = mx(col, [70, 68, 66], (cr - 0.62) * 3); }
      else if (t === 'lava' || t === 'stripped') { const ridge = 1 - Math.abs(fb(X * 1.3, Y * 1.3, Z * 1.3, s + 2, 4) * 2 - 1); col = t === 'lava' ? mx([30, 22, 20], [70, 50, 40], n) : mx([90, 85, 80], [150, 140, 128], n); if (ridge > 0.8) col = mx(col, [255, 140, 40], (ridge - 0.8) * (t === 'lava' ? 5 : 2.5)); }
      else if (t === 'scorch') col = mx([90, 50, 35], [160, 100, 70], n);
      else if (t === 'venus') col = mx([225, 200, 120], [185, 150, 80], fb(X + ny * 2, Y * 0.6, Z, s + 4, 4));
      else if (t === 'iron') col = mx([95, 98, 104], [165, 168, 175], n);
      else if (t === 'carbon') { col = mx([30, 28, 27], [70, 62, 55], n); if (n > 0.66) col = mx(col, [180, 190, 200], (n - 0.66) * 1.6); }
      else if (t === 'volcanic') { col = mx([230, 205, 80], [200, 140, 50], n); const sp = fb(X * 3, Y * 3, Z * 3, s + 6, 2); if (sp > 0.66) col = mx(col, [60, 30, 20], (sp - 0.66) * 3); }
      else if (t === 'titan') col = mx([210, 150, 70], [180, 120, 50], n);
      else if (t === 'rogue') { const ridge = 1 - Math.abs(fb(X * 1.5, Y * 1.5, Z * 1.5, s + 2, 4) * 2 - 1); col = mx([30, 38, 52], [70, 84, 104], n); if (ridge > 0.9 && b.subOcean) col = mx(col, [90, 170, 200], (ridge - 0.9) * 4); }
      else col = mx([120, 120, 120], [180, 180, 180], n);
      if (cloudy) { const cl = fb(X * 1.3 + 7, Y * 2.1, Z * 1.3, s + 11, 4); if (cl > 0.56) col = mx(col, [250, 250, 252], Math.min(1, (cl - 0.56) * 3.2) * clamp(b.p, 0.3, 1)); }
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    q.putImageData(img, 0, 0);
    texCache.set(b, c);
    if (texCache.size > 60) texCache.delete(texCache.keys().next().value);
    return c;
  }
  const AIRCOL = { terran: '120,170,255', seas: '150,180,230', ocean: '120,170,255', tundra: '170,200,240', eyeball: '150,190,240', hycean: '160,230,230',
    venus: '255,230,160', titan: '255,170,80', desert: '230,200,160', colddes: '230,160,130', gas: '220,200,170', hotjup: '255,150,90', icegiant: '160,230,240', carbon: '150,120,100' };
  function drawWorld(b, x, y, R, lx, ly) {
    const T = TYPES[b.type] || TYPES.barren;
    if (R < 1.6) { ctx.fillStyle = T.c; ctx.fillRect(x - 1, y - 1, 2, 2); return; }
    if (x + R * 2 < 0 || x - R * 2 > cw || y + R * 2 < 0 || y - R * 2 > ch) return;
    if (b.rings && R > 3) { ctx.strokeStyle = 'rgba(210,195,170,0.45)'; ctx.lineWidth = R * 0.35; ctx.beginPath(); ctx.ellipse(x, y, R * 1.9, R * 0.55, -0.35, Math.PI, TAU); ctx.stroke(); }
    if (R < 13) {
      const gr = ctx.createRadialGradient(x + lx * R * 0.5, y + ly * R * 0.5, R * 0.1, x, y, R * 1.05);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.18, T.c); gr.addColorStop(1, '#05070c');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    } else {
      const air = b.kind !== 'rocky' ? 0.5 : b.p > 0.05 ? clamp(Math.log10(b.p * 10 + 1) / 2, 0.15, 0.7) : 0, ac = AIRCOL[b.type];
      if (air && ac) { const g0 = ctx.createRadialGradient(x, y, R * 0.98, x, y, R * 1.12); g0.addColorStop(0, `rgba(${ac},${air})`); g0.addColorStop(1, `rgba(${ac},0)`); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, y, R * 1.12, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.clip(); ctx.translate(x, y);
      ctx.rotate(b.type === 'eyeball' ? Math.atan2(ly, lx) : b.kind === 'rocky' ? b.spin : (b.spin % 1) * 0.3 - 0.15);
      ctx.drawImage(tex(b), -R, -R, R * 2, R * 2);
      ctx.restore();
      const gr = ctx.createRadialGradient(x + lx * R * 0.55, y + ly * R * 0.55, R * 0.15, x - lx * R * 0.2, y - ly * R * 0.2, R * 1.25);
      gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.45, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,6,0.78)'); gr.addColorStop(1, 'rgba(0,0,6,0.96)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
    }
    if (b.rings && R > 3) { ctx.strokeStyle = 'rgba(225,210,185,0.6)'; ctx.lineWidth = R * 0.35; ctx.beginPath(); ctx.ellipse(x, y, R * 1.9, R * 0.55, -0.35, 0, Math.PI); ctx.stroke(); }
  }
  function drawSystem(st, X, Y, z) {
    const S = genSys(st), au = AU() * z;
    if (!seePlanets(st)) {                          // too far to make out its planets: only the star
      const [p1, p2] = binXY(st), [x1, y1] = p2 ? toScreen(p1[0], p1[1]) : [X, Y];
      if (p2 && (st.bin.close || st.bin.sep * au > 4)) { const [x2, y2] = toScreen(p2[0], p2[1]); drawStarBody(x2, y2, st.bin.rad * SUN.r * z, st.bin.col, st.bin.cls); }
      drawStarBody(x1, y1, st.rad * SUN.r * z, st.col, st.cls);
      hits.push({ x: X, y: Y, r: Math.max(st.rad * SUN.r * z, 10), o: st, pri: 1 });
      if (!sel || sel !== st) label(st.name, X, Y + Math.max(st.rad * SUN.r * z, 4) + 16, '#ffe9b8');
      return;
    }
    for (const L of S.belts) {
      const r0 = L.a0 * au, r1 = L.a1 * au; if (r1 < 6) continue;
      const r = RNG('belt', st.id, L.a0.toFixed(3)), sp = TAU * years() / period((L.a0 + L.a1) / 2, st.mass);
      ctx.fillStyle = 'rgba(190,175,150,0.55)';
      for (let k = 0; k < 420; k++) { const rr = lerp2(r0, r1, r()), a = r() * TAU + sp; ctx.fillRect(X + Math.cos(a) * rr, Y + Math.sin(a) * rr, 1.1, 1.1); }
    }
    for (const b of S.bodies) {
      if (!b.a) continue;
      const ra = b.a * au; if (ra < 5 || ra > 2e4) continue;
      const al = clamp((ra - 5) / 40, 0, 1) * (sel === b ? 0.8 : 0.35);
      ctx.strokeStyle = sel === b ? `rgba(242,193,78,${al})` : `rgba(140,170,220,${al})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(X - b.a * b.e * Math.cos(b.w) * au, Y - b.a * b.e * Math.sin(b.w) * au, ra, b.a * Math.sqrt(1 - b.e * b.e) * au, b.w, 0, TAU); ctx.stroke();
    }
    const [p1, p2] = binXY(st);
    if (p2 && (st.bin.close || st.bin.sep * au > 4)) { const [x2, y2] = toScreen(p2[0], p2[1]); drawStarBody(x2, y2, st.bin.rad * SUN.r * z, st.bin.col, st.bin.cls); }
    const [x1, y1] = p2 ? toScreen(p1[0], p1[1]) : [X, Y];
    drawStarBody(x1, y1, st.rad * SUN.r * z, st.col, st.cls);
    hits.push({ x: X, y: Y, r: Math.max(st.rad * SUN.r * z, 10), o: st, pri: 1 });
    for (const b of S.bodies) {
      const ra = b.a * au;
      if (b.a && ra < 5) continue;
      const [bx, by] = bodyXY(b), [x, y] = toScreen(bx, by);
      if (x < -3000 || x > cw + 3000 || y < -3000 || y > ch + 3000) continue;
      const realR = b.R * RT() * z, rad = Math.max(realR, (b.kind === 'rocky' ? 2.6 : 4) * clamp(ra / 40, 0.4, 1));
      const [sx, sy] = starXY(st), lx = sx - bx, ly = sy - by, ll = Math.hypot(lx, ly) || 1;
      drawWorld(b, x, y, rad, lx / ll, ly / ll);
      hits.push({ x, y, r: Math.max(rad, 8), o: b, pri: 2 });
      if (sel === b) { ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rad + 6, 0, TAU); ctx.stroke(); }
      if ((ra > 34 || !b.a) && rad < 60) label(b.name, x, y + rad + 11, '#c9d4e6', true);
      for (const m of b.moons) {
        const mr = moonT(m.ma) * z; if (mr < 6) continue;
        if (mr < 2e4) { ctx.strokeStyle = `rgba(140,170,220,${clamp((mr - 6) / 40, 0, 1) * (sel === m ? 0.8 : 0.3)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, mr, 0, TAU); ctx.stroke(); }
        const [mxw, myw] = bodyXY(m), [X2, Y2] = toScreen(mxw, myw), r2 = Math.max(m.R * RT() * z, 2.2);
        drawWorld(m, X2, Y2, r2, lx / ll, ly / ll);
        hits.push({ x: X2, y: Y2, r: Math.max(r2, 7), o: m, pri: 3 });
        if (sel === m) { ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X2, Y2, r2 + 5, 0, TAU); ctx.stroke(); }
        if (mr > 40) label(m.name, X2, Y2 + r2 + 10, '#aab7cc', true);
      }
    }
    if (!sel || (sel !== st && sel.star !== st)) label(st.name, X, Y + Math.max(st.rad * SUN.r * z, 4) + 16, '#ffe9b8');
  }
  // the whole galaxy layer, under the sun and planets (nothing at all while you're zoomed in at home)
  function draw(z) {
    if (CUT.on && CUT.id !== 'intro') return;     // (the opening shows it; the other scenes draw their own)
    const vwLy = cw / z / (LY * AU());
    if (vwLy < 1e-4 && !far()) { hits = []; return; }     // the usual case: close to home, nothing out there on screen
    build();
    hits = [];
    const L = lvl();
    const gA = L >= 2 ? clamp((vwLy - 600) / 6000, 0, 1) : 0;   // the galaxy's glow only once you can see across it
    if (gA > 0) {
      if (!glow) buildGlow();
      const s0 = stars[0], [sx, sy] = solXY(), k = LY * AU(), half = 1.15 * RG * k, [gx, gy] = toScreen(sx - s0.x * k, sy - s0.y * k);
      ctx.globalAlpha = gA; ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(glow, gx - half * z, gy - half * z, 2 * half * z, 2 * half * z);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    const boost = clamp(1 + (20000 - vwLy) / 20000, 1, 2.2), close = vwLy < 3;
    for (const st of stars) {
      if (!seeStar(st, L)) continue;
      const [wx, wy] = starXY(st), [x, y] = toScreen(wx, wy);
      if (st.sol) {                                 // the Sun: the game draws it (and its planets) itself
        if (z * AU() * 8 > 30) continue;
        if (x < -20 || x > cw + 20 || y < -20 || y > ch + 20) continue;
        ctx.strokeStyle = '#7fe0a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.stroke();
        ctx.fillStyle = st.col; ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill();
        hits.push({ x, y, r: 10, o: st, pri: 1 });
        continue;
      }
      const ext = close && seePlanets(st, L) ? (genSys(st), st.ext) * AU() * z : 0;
      if (x < -60 - ext || x > cw + 60 + ext || y < -60 - ext || y > ch + 60 + ext) continue;
      if (close) { drawSystem(st, x, y, z); continue; }
      const px = CLS[st.cls].px * boost;
      if (st.cls === 'SMBH') { drawHole(x, y, 9); hits.push({ x, y, r: 12, o: st, pri: 1 }); continue; }
      if (st.cls === 'BH') { ctx.strokeStyle = '#ffb070'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, px * 1.2, 0, TAU); ctx.stroke(); hits.push({ x, y, r: px + 3, o: st, pri: 1 }); continue; }
      if (st.cls === 'RP') { ctx.fillStyle = '#56657a'; ctx.fillRect(x - 0.7, y - 0.7, 1.4, 1.4); hits.push({ x, y, r: 3, o: st, pri: 1 }); continue; }
      if (px > 2.2) { ctx.globalAlpha = 0.6; ctx.drawImage(puff(hexRgb(st.col).join(',')), x - px * 3, y - px * 3, px * 6, px * 6); ctx.globalAlpha = 1; }
      ctx.fillStyle = st.col;
      if (px < 1.6) ctx.fillRect(x - px / 2, y - px / 2, px, px); else { ctx.beginPath(); ctx.arc(x, y, px / 2, 0, TAU); ctx.fill(); }
      if (sel && (sel === st || sel.star === st)) { ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9 + px, 0, TAU); ctx.stroke(); }
      hits.push({ x, y, r: Math.max(px, 4), o: st, pri: 1 });
    }
    if (!close) starDraw(z, starXY, stars);        // 2.0: your worlds, the nations' stars, starships (js/65)
    // names: the Sun always, the picked star, and the brightest ones once you're in closer
    if (!close) {
      const grid = new Set();
      const tryL = (st, t, col) => { const [wx, wy] = starXY(st), [x, y] = toScreen(wx, wy); const yy = y + 18; if (x < 0 || x > cw || yy < 0 || yy > ch) return; const k = Math.round(x / 70) + ',' + Math.round(yy / 24); if (grid.has(k)) return; grid.add(k); label(t, x, yy, col); };
      if (z * AU() * 8 <= 30) tryL(stars[0], 'The Sun · you are here', '#9fe6b5');
      if (CUT.on) { /* the opening: only where we are */ }
      else if (sel) { const s = sel.star || sel; if (!s.sol) tryL(s, s.name, '#f2c14e'); }
      if (CUT.on) { /* no other names */ }
      else if (vwLy < 30000) {
        let n = 0;
        for (const s of bright()) { if (n > 26) break; if (!seeStar(s, L)) continue; const [wx, wy] = starXY(s), [x, y] = toScreen(wx, wy); if (x < 0 || x > cw || y < 0 || y > ch) continue; tryL(s, s.name, '#b9c6da'); n++; }
      } else if (seeStar(stars[1], L)) tryL(stars[1], 'The Heart (black hole)', '#ffcf9a');
    }
  }
  let brightList = null;
  const bright = () => brightList || (brightList = stars.filter(s => !s.sol && s.cls !== 'RP').sort((a, b) => (CLS[b.cls].px - CLS[a.cls].px) || (a.dist - b.dist)));
  // is the camera far from home (looking at some other star)?
  function far() { if (!stars) return false; const [sx, sy] = solXY(); return Math.abs(cam.x - sx) + Math.abs(cam.y - sy) > AU() * 400; }

  // ---------- the camera: a smooth zoom (van Wijk & Nuij) and following what you picked ----------
  let fly = null, follow = null;
  function flyTo(target, z1, ms) {
    const w0 = cw / cam.zoom, w1 = cw / z1, [tx, ty] = target.xy ? target.xy() : posOf(target), dx = tx - cam.x, dy = ty - cam.y, d = Math.hypot(dx, dy), rho = Math.SQRT2;
    let S, fn;
    if (d < w0 * 1e-6 && d < w1 * 1e-6) { S = Math.abs(Math.log(w1 / w0)) / rho; fn = t => [t, w0 * Math.exp(Math.log(w1 / w0) * t)]; }
    else {
      const b0 = (w1 * w1 - w0 * w0 + 4 * d * d) / (4 * w0 * d), b1 = (w1 * w1 - w0 * w0 - 4 * d * d) / (4 * w1 * d), r0 = -Math.asinh(b0), r1 = -Math.asinh(b1);
      S = (r1 - r0) / rho;
      fn = t => { const s = t * S; return [w0 / (2 * d) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0)), w0 * Math.cosh(r0) / Math.cosh(rho * s + r0)]; };
    }
    stopFollow(); cam.anim = null; game.driving = null; game.flying = null;
    fly = { target, x0: cam.x, y0: cam.y, fn, t: 0, T: ms || clamp(S * 230, 900, 5200), z1 };
    follow = target.xy ? null : target;
  }
  function step(dt) {
    if (cam.follow) { fly = null; follow = null; return; }   // you locked onto a body of your own system
    if (fly) {
      fly.t += dt * 1000;
      const k = clamp(fly.t / fly.T, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, [u, w] = fly.fn(e);
      const [tx, ty] = fly.target.xy ? fly.target.xy() : posOf(fly.target);
      cam.zoom = clamp(cw / w, CFG.zoomMin, CFG.zoomMax);
      if (k >= 1) cam.zoom = clamp(fly.z1, CFG.zoomMin, CFG.zoomMax);
      cam.x = fly.x0 + (tx - fly.x0) * u; cam.y = fly.y0 + (ty + lift() - fly.y0) * u;
      if (k >= 1) fly = null;
      return;
    }
    if (follow) { const [x, y] = posOf(follow); cam.x = x; cam.y = y + lift(); }
  }
  // on a phone the card covers the bottom of the screen: what you picked sits in the upper part instead
  const lift = () => cardEl && cardEl.style.display === 'block' && cw < 760 ? ch * 0.2 / cam.zoom : 0;
  const stop = () => { fly = null; follow = null; };
  const following = () => !!(fly || follow);

  // ---------- cards ----------
  let cardEl = null, rows = {};
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmtN = (v, k = 2) => v >= 100 ? Math.round(v).toLocaleString('en') : v >= 10 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(k) : v.toExponential(1);
  const yearT = P => P < 2 ? (P * 365.25).toFixed(P * 365.25 < 10 ? 1 : 0) + ' days' : P.toFixed(1) + ' years';
  const C2 = T => Math.round(T - 273) + ' °C';
  function card() {
    if (cardEl) return cardEl;
    cardEl = document.createElement('div'); cardEl.id = 'galcard';
    cardEl.innerHTML = '<button class="gx" title="Close">✕</button><div class="gin"></div>';
    document.body.appendChild(cardEl);
    cardEl.querySelector('.gx').onclick = () => close();
    for (const ev of ['pointerdown', 'wheel', 'touchstart']) cardEl.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    return cardEl;
  }
  function open(h) { const c = card(); c.querySelector('.gin').innerHTML = h; c.style.display = 'block'; c.scrollTop = 0;
    c.querySelectorAll('.grow').forEach(el => el.onclick = () => { const o = rows[el.dataset.k]; if (o.star) { showBody(o); flyTo(o, fitBody(o)); } }); }
  function close() { if (cardEl) cardEl.style.display = 'none'; sel = null; }
  // a world seen only from afar: what kind of world can be told from its size and mass alone
  const kindName = b => b.kind === 'gas' ? 'Gas giant' : b.kind === 'ice' ? 'Ice giant' : b.mass > 2 ? 'Super-Earth' : b.R < 0.5 ? 'Small rocky world' : 'Rocky world';
  const infoOf = b => seePlanets(b.star);
  function row(b, pre) {
    const k = 'k' + Object.keys(rows).length; rows[k] = b;
    const T = TYPES[b.type];
    if (infoOf(b) < 2) return `<div class="grow" data-k="${k}"><span class="gdot" style="background:#8a94a6"></span><div>${pre}${esc(b.name)}<small>${kindName(b)} · seen from afar</small></div></div>`;
    return `<div class="grow" data-k="${k}"><span class="gdot" style="background:${T.c}"></span><div>${pre}${esc(b.name)}<small>${esc(T.n)}${b.kind === 'rocky' && b.mass > 2 && !b.hycean && !b.stripped ? ' · super-Earth' : ''}</small></div></div>`;
  }
  function showStar(st) {
    sel = st; rows = {}; genSys(st);
    const C = CLS[st.cls], S = st.sys;
    let h = `<h2>${esc(st.name)}</h2><div class="gsub">${esc(C.n)}</div><table>`;
    if (st.cls === 'SMBH') h += '<tr><td>What</td><td>The supermassive black hole at the centre of the galaxy, about 4 million times the Sun\'s mass.</td></tr>';
    else if (st.cls === 'RP') h += '<tr><td>What</td><td>A planet thrown out of its system long ago, drifting with no star.</td></tr>';
    else if (st.cls === 'BH') h += `<tr><td>Mass</td><td>${fmtN(st.mass)} × the Sun</td></tr>`;
    else h += `<tr><td>Mass</td><td>${fmtN(st.mass)} × the Sun</td></tr><tr><td>Brightness</td><td>${st.cls === 'NS' ? 'very faint (it shines in radio pulses)' : fmtN(st.L, 3) + ' × the Sun'}</td></tr><tr><td>Size</td><td>${fmtN(st.rad, 3)} × the Sun</td></tr>`;
    if (st.bin) h += `<tr><td>Companion</td><td>${st.bin.close ? `A second star (${CLS[st.bin.cls].n.toLowerCase()}) circles it closely: its planets go round both, so they have <b>two suns</b>.` : `A ${CLS[st.bin.cls].n.toLowerCase()} circles far out, ${Math.round(st.bin.sep)} AU away.`}</td></tr>`;
    h += `<tr><td>Distance</td><td>${Math.round(st.dist).toLocaleString('en')} light-years from the Sun</td></tr>`;
    h += `<tr><td>Where</td><td>${st.cls === 'SMBH' ? 'The centre' : st.region === 'bulge' ? 'The crowded bulge at the centre' : st.region === 'arm' ? 'A spiral arm' : 'Between the arms'}</td></tr></table>`;
    const real = { M: 'Most stars are red dwarfs; TRAPPIST-1 has seven planets packed this close.', NS: 'The first planets ever found circle a pulsar: PSR B1257+12 (1992).', WD: 'Planets have been found circling white dwarfs, such as WD 1856+534 b.', RG: 'This is what the Sun will become in about 5 billion years.', O: 'The brightest and shortest-lived stars.', BH: 'Black holes like Cygnus X-1 are left when giant stars collapse.', SMBH: 'Sagittarius A*, photographed in 2022, sits at the centre of our own galaxy.' }[st.cls];
    if (real) h += `<div class="greal">Real: ${real}</div>`;
    h += lookStarHtml(st);                         // 2.0 (js/66)
    if (!seePlanets(st) && st.cls !== 'SMBH') h += '<p class="gnote">Its planets can\'t be made out yet: a better telescope will show them.</p>';
    else if (S.bodies.length) {
      h += `<h3>${S.bodies.length} world${S.bodies.length > 1 ? 's' : ''}${S.belts.length ? ' · ' + S.belts.length + ' asteroid belt' + (S.belts.length > 1 ? 's' : '') : ''}</h3>`;
      for (const b of S.bodies) { h += row(b, ''); for (const m of b.moons) h += row(m, '↳ '); }
    } else if (st.cls !== 'SMBH') h += '<p class="gnote">No planets.</p>';
    open(h); lookStarBind(cardEl, st);
  }
  function showBody(b) {
    if (infoOf(b) < 2) return showFar(b);
    sel = b; rows = {};
    const T = TYPES[b.type], st = b.star, two = st.bin && st.bin.close && !b.parent;
    let h = `<h2>${esc(starName(b))}</h2><div class="gsub">${two ? 'Two-sun ' + T.n.toLowerCase() : T.n}${b.kind === 'rocky' && b.mass > 2 && !b.hycean && !b.stripped ? ' · super-Earth' : ''}${b.parent ? ' · moon of ' + esc(b.parent.name) : b.rogueWorld ? '' : ' · ' + esc(st.name)}</div>`;
    const chips = [];
    if (b.kind === 'rocky') {
      chips.push([tempWord(b.T), b.T > 330 || b.T < 220 ? 'bad' : '']);
      chips.push([presWord(b.p), b.p >= 20 ? 'bad' : b.o2 ? 'good' : '']);
      chips.push(b.wf > 0.05 || b.hycean ? ['water', 'good'] : b.subOcean ? ['hidden ocean', 'good'] : /ice/.test(b.water) ? ['ice', ''] : ['dry', '']);
      chips.push([b.g > 1.5 ? 'heavy gravity' : b.g < 0.4 ? 'light gravity' : 'Earth-like gravity', b.g > 1.5 ? 'bad' : '']);
      if (b.life) chips.push(['life', 'good']);
    } else chips.push(['no surface', 'bad']);
    for (const zz of b.hazards) if (!['extreme heat', 'extreme cold', 'crushing air', 'heavy gravity', 'no surface'].includes(zz)) chips.push([zz, zz.startsWith('native') ? '' : 'bad']);
    h += starCardHtml(b);                          // 2.0: what it is for a settler (js/65)
    h += '<div class="gchips">' + chips.map(([t, c]) => `<span class="${c}">${esc(t)}</span>`).join('') + '</div>';
    h += `<p class="gnote">${esc(T.blurb)}</p><table>`;
    if (b.parent) h += `<tr><td>Orbit</td><td>${Math.round(b.ma / (b.parent.R * RE))} × ${esc(b.parent.name)}'s radius · a month of ${yearT(b.P)}</td></tr>`;
    else if (!b.rogueWorld) h += `<tr><td>Orbit</td><td>${fmtN(b.a, 3)} AU from its star${b.e > 0.1 ? ` · stretched (eccentricity ${b.e.toFixed(2)})` : ''}</td></tr><tr><td>Year</td><td>${yearT(b.P)}</td></tr>`;
    else h += '<tr><td>Orbit</td><td>none: it drifts between the stars</td></tr>';
    h += `<tr><td>Size</td><td>${fmtN(b.R)} × Earth · mass ${fmtN(b.mass)} × Earth</td></tr><tr><td>Gravity</td><td>${fmtN(b.g)} g</td></tr>`;
    if (b.kind === 'rocky') {
      h += `<tr><td>Temperature</td><td>${b.locked && b.p < 2 ? `day side ${C2(b.T * 1.25)}, night side ${C2(Math.max(b.T * 0.5, 40))}` : 'about ' + C2(b.T)}</td></tr>`;
      h += `<tr><td>Air</td><td>${b.p <= 0.0005 ? 'none' : esc(b.air) + ' · ' + (b.p < 0.1 ? b.p.toFixed(3) : fmtN(b.p)) + ' × Earth\'s pressure'}</td></tr>`;
    } else h += `<tr><td>Cloud tops</td><td>about ${C2(b.T)}</td></tr><tr><td>Air</td><td>${esc(b.air)}</td></tr>`;
    h += `<tr><td>Water</td><td>${esc(b.water)}</td></tr><tr><td>Life</td><td>${b.life ? 'yes: plants, animals and germs of its own' : 'none found'}</td></tr>`;
    h += `<tr><td>Hazards</td><td>${b.hazards.length ? esc(b.hazards.join(', ')) : 'none'}</td></tr><tr><td>Resources</td><td>${esc(b.res.join(', '))}</td></tr>`;
    if (b.moons.length) h += `<tr><td>Moons</td><td>${b.moons.length}</td></tr>`;
    h += '</table>';
    if (T.real) h += `<div class="greal">Real: ${esc(T.real)}${two ? ' Two suns: Kepler-16b circles a pair of stars.' : ''}</div>`;
    if (b.moons.length) { h += '<h3>Moons</h3>'; for (const m of b.moons) h += row(m, ''); }
    h += `<p><a href="#" class="gback">← ${esc(b.parent ? b.parent.name : b.rogueWorld ? 'Back out' : st.name + ' system')}</a></p>`;
    open(h); starCardBind(cardEl, b);
    const bk = cardEl.querySelector('.gback');
    if (bk) bk.onclick = e => { e.preventDefault(); if (b.parent) { showBody(b.parent); flyTo(b.parent, fitBody(b.parent)); } else { showStar(st); flyTo(st, fitSystem(st)); } };
  }
  // a world your telescope can only see from afar (2026-12-01): what an astronomer could measure from here
  function showFar(b) {
    sel = b; rows = {};
    const st = b.star;
    let h = `<h2>${esc(starName(b))}</h2><div class="gsub">${kindName(b)}${b.parent ? ' · moon of ' + esc(b.parent.name) : b.rogueWorld ? '' : ' · ' + esc(st.name)}</div>`;
    h += '<p class="gnote">Seen from afar: only what can be measured from here.</p><table>';
    if (b.parent) h += `<tr><td>Orbit</td><td>round ${esc(b.parent.name)} · a month of ${yearT(b.P)}</td></tr>`;
    else if (!b.rogueWorld) h += `<tr><td>Orbit</td><td>${fmtN(b.a, 2)} AU from its star</td></tr><tr><td>Year</td><td>${yearT(b.P)}</td></tr>`;
    h += `<tr><td>Size</td><td>about ${fmtN(b.R, 1)} × Earth</td></tr><tr><td>Mass</td><td>about ${fmtN(b.mass, 1)} × Earth</td></tr>`;
    h += `<tr><td>Temperature</td><td>roughly ${Math.round((b.T - 273) / 10) * 10} °C (from the starlight it gets)</td></tr>`;
    h += '<tr><td>Unknown</td><td>air, water, life, hazards and resources: a better telescope will tell</td></tr></table>';
    if (b.moons.length) { h += '<h3>Moons</h3>'; for (const m of b.moons) h += row(m, ''); }
    h += `<p><a href="#" class="gback">← ${esc(b.parent ? b.parent.name : b.rogueWorld ? 'Back out' : st.name + ' system')}</a></p>`;
    open(h);
    const bk = cardEl.querySelector('.gback');
    if (bk) bk.onclick = e => { e.preventDefault(); if (b.parent) { showBody(b.parent); flyTo(b.parent, fitBody(b.parent)); } else { showStar(st); flyTo(st, fitSystem(st)); } };
  }
  const fitSystem = st => { genSys(st); return Math.min(cw, ch) * 0.42 / (st.ext * AU()); };
  const fitBody = b => Math.min(cw, ch) * (cw < 760 ? 0.5 : 0.55) / ((b.R || 1) * RT() * (b.kind === 'rocky' ? 3.4 : 4.5));

  // a tap: true when it was on something of the galaxy's
  function tap(x, y) {
    if (!hits.length) { if (cardEl && cardEl.style.display === 'block') close(); return false; }
    let best = null, bd = 1e9;
    for (const h of hits) { const d = Math.hypot(h.x - x, h.y - y) - h.pri * 2, lim = Math.max(h.r, 16) + 6; if (d < lim && d < bd) { bd = d; best = h; } }
    if (!best) { const any = cardEl && cardEl.style.display === 'block'; close(); return any && cw / cam.zoom / (LY * AU()) > 1e-4; }
    const o = best.o;
    if (o.sol) { close(); flyTo({ xy: solXY }, systemZoom()); return true; }
    if (o.star) { showBody(o); flyTo(o, fitBody(o)); return true; }
    showStar(o);
    flyTo(o, o.cls === 'SMBH' ? cw / (3000 * LY * AU()) : fitSystem(o));
    return true;
  }

  // ---------- the cutscene's picture: this galaxy, drawn once ----------
  let cutImg = null;
  function cutImage() {
    if (cutImg) return cutImg;
    build(); if (!glow) buildGlow();
    const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d');
    q.drawImage(glow, 0, 0, S, S);
    const k = S / (2.3 * RG);
    for (const st of stars) {
      if (st.cls === 'RP' || st.cls === 'BH') continue;
      const x = S / 2 + st.x * k, y = S / 2 + st.y * k, px = st.cls === 'SMBH' ? 0 : CLS[st.cls].px * 0.7;
      if (px > 1.8) { q.globalAlpha = 0.5; q.drawImage(puff(hexRgb(st.col).join(',')), x - px * 3, y - px * 3, px * 6, px * 6); q.globalAlpha = 1; }
      q.fillStyle = st.col; q.fillRect(x - px / 2, y - px / 2, Math.max(px, 1), Math.max(px, 1));
    }
    return (cutImg = c);
  }
  // where the Sun sits in that picture (fractions of its width from the middle)
  const solFrac = () => { build(); const k = 1 / (2.3 * RG); return [stars[0].x * k, stars[0].y * k]; };

  const halt = () => { if (fly) { fly = null; follow = null; } };   // a touch while flying: stop where we are
  return { solXY, nearReach, draw, tap, step, stop, halt, flyTo, following, close, cutImage, solFrac, nudged: () => { follow = null; }, get stars() { build(); return stars; }, genSys, showBody, showStar, fitBody, fitSystem, starXY, bodyXY };
})();
