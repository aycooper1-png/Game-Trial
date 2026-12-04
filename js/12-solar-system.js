'use strict';
// Game Trial · js/12-solar-system.js · The solar system: the Sun, Aries, Zeus, Poseidon, moons; the seed world; what you can lock onto.
// Part 12 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// the wider solar system: Aries, Zeus, Poseidon and their moons.
// Every body here shares one recipe: an orbit around a parent, a spin, a seeded texture,
// sunlight from the real sun, an optional glow layer (lava), optional rings, hover + lock-on.
// ======================================================================
const BODY = {};
const kepler = orbit => SUN.year * Math.pow(orbit, 1.5);
function makeBody(def) {
  const b = { label: '#e8ecf4', ring: '200,215,255', dot: '#c9ccd4', halo: '220,225,235', ...def };
  b.texR = b.r / b.tex;
  b.size = Math.ceil(b.texR * 2) + 6;
  b.phase = hash2(SEED, b.seedOff, 7) * Math.PI * 2;
  if (b.rings) {                                         // fine ringlets: varying density, with clear gaps
    const rr = mulberry32(SEED + b.seedOff * 31), R = b.rings, n = 46, step = (R.outer - R.inner) / n;
    b.ringlets = [];
    for (let k = 0; k < n; k++) {
      const a1 = R.inner + k * step, a2 = a1 + step * 0.92, mid = (a1 + a2) / 2;
      if (R.gaps.some(([g1, g2]) => mid > g1 && mid < g2)) continue;
      const edge = Math.min(mid - R.inner, R.outer - mid) / (R.outer - R.inner);   // fade at the inner and outer edges
      b.ringlets.push([a1, a2, (0.12 + rr() * 0.38) * Math.min(1, edge * 6), 170 + rr() * 50]);
    }
  }
  BODY[b.id] = b;
  return b;
}
// position = parent position + orbit; spin = own rotation (tidally locked moons turn with their orbit)
function genericPos(b) {
  const [px, py] = b.parent === 'sun' ? sunPos() : genericPos(BODY[b.parent]);
  const a = b.phase + (game.time / b.period) * Math.PI * 2;
  const spin = b.spin === 'locked' ? a : (game.time / b.spin) * Math.PI * 2;
  return [px + Math.cos(a) * b.orbit, py + Math.sin(a) * b.orbit, spin];
}
function genericBiomeAt(b, wx, wy) {
  const [bx, by, spin] = genericPos(b);
  const dx = wx - bx, dy = wy - by, c = Math.cos(-spin), sn = Math.sin(-spin);
  const lx = Math.floor((dx * c - dy * sn) / b.tex + b.size / 2), ly = Math.floor((dx * sn + dy * c) / b.tex + b.size / 2);
  if (lx < 0 || ly < 0 || lx >= b.size || ly >= b.size) return null;
  const v = b.biome[ly * b.size + lx];
  return v === 255 ? null : b.biomes[v];
}

// shared texture painter: calls fn(x, y, u, v, out, i) per pixel; out = [r, g, b, biome, glow]
function paintBody(b, fn, limbK = 0.25) {
  const S = b.size, c0 = S / 2, R = b.texR;
  b.canvas = document.createElement('canvas'); b.canvas.width = b.canvas.height = S;
  const g = b.canvas.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  b.biome = new Uint8Array(S * S).fill(255);
  let gimg = null;
  const out = [0, 0, 0, 0, 0];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, o = i * 4, t = Math.hypot(x + 0.5 - c0, y + 0.5 - c0) / R;
    if (t > 1) { d[o + 3] = 0; continue; }
    out[3] = 0; out[4] = 0;
    fn(x, y, (x + 0.5 - c0) / R, (y + 0.5 - c0) / R, out, i);
    const limb = 1 - limbK * Math.pow(t, 4);
    d[o] = clamp(out[0] * limb, 0, 255); d[o + 1] = clamp(out[1] * limb, 0, 255); d[o + 2] = clamp(out[2] * limb, 0, 255); d[o + 3] = 255;
    b.biome[i] = out[3];
    if (out[4] > 0.05) {
      if (!gimg) gimg = new ImageData(S, S);
      gimg.data[o] = 255; gimg.data[o + 1] = 110 + 70 * out[4]; gimg.data[o + 2] = 30; gimg.data[o + 3] = clamp(out[4] * 210, 0, 255);
    }
  }
  g.putImageData(img, 0, 0);
  if (gimg) {
    b.glow = document.createElement('canvas'); b.glow.width = b.glow.height = S;
    b.glow.getContext('2d').putImageData(gimg, 0, 0);
  }
}

// ---------- Aries: the red planet ----------
function paintAries(b) {
  const S = b.size, c0 = S / 2, R = b.texR, rnd = mulberry32(SEED + 6161), s = SEED + 1600;
  // one giant shield volcano and a few smaller ones
  const vol = [{ x: c0 + (rnd() - 0.5) * R * 0.9, y: c0 + (rnd() - 0.5) * R * 0.5, r: R * 0.17 }];
  for (let k = 0; k < 3; k++) vol.push({ x: c0 + (rnd() - 0.5) * R * 1.1, y: c0 + (rnd() - 0.5) * R * 0.9, r: R * (0.05 + rnd() * 0.04) });
  // a huge canyon rift
  const ca = (rnd() - 0.5) * 0.6, dir = [Math.cos(ca), Math.sin(ca)], perp = [-dir[1], dir[0]];
  const p0 = [c0 + (rnd() - 0.5) * R * 0.3, c0 + (rnd() - 0.2) * R * 0.35], half = R * 0.6, cw0 = R * 0.045;
  const hgt = new Float32Array(S * S), zone = new Uint8Array(S * S);   // zone: 1 canyon, 2 volcano, 3 caldera
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    if (Math.hypot(x + 0.5 - c0, y + 0.5 - c0) > R) continue;
    let h = fbm(x / 26, y / 26, s, 5) * 0.55;
    for (const v of vol) {
      const dd = Math.hypot(x - v.x, y - v.y) / v.r;
      if (dd < 1.6) {
        h += 0.7 * Math.pow(1 - dd / 1.6, 1.4) * (v.r / (R * 0.17));
        if (dd < 1.05) zone[i] = 2;
        if (dd < 0.14) { zone[i] = 3; h -= 0.12; }
      }
    }
    const qx = x - p0[0], qy = y - p0[1], along = qx * dir[0] + qy * dir[1];
    const across = qx * perp[0] + qy * perp[1] + (fbm(along / 14, 3.3, s + 4, 2) - 0.5) * R * 0.08;
    if (Math.abs(along) < half) {
      const w = cw0 * (1 - Math.pow(along / half, 2) * 0.7);
      if (Math.abs(across) < w) { h -= 0.28 * (1 - Math.abs(across) / w); zone[i] = 1; }
    }
    hgt[i] = h;
  }
  for (let k = 0; k < 70; k++) {                       // craters
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.95;
    const cx = c0 + Math.cos(a) * dist, cy = c0 + Math.sin(a) * dist, cr = 1.5 + Math.pow(rnd(), 4) * 14, dep = 0.03 + 0.008 * cr;
    for (let y = Math.max(0, (cy - cr * 1.4) | 0); y <= Math.min(S - 1, (cy + cr * 1.4) | 0); y++)
      for (let x = Math.max(0, (cx - cr * 1.4) | 0); x <= Math.min(S - 1, (cx + cr * 1.4) | 0); x++) {
        const i = y * S + x;
        if (zone[i] >= 2) continue;
        const dd = Math.hypot(x - cx, y - cy) / cr;
        if (dd < 1) hgt[i] -= dep * (1 - dd * dd);
        else if (dd < 1.35) hgt[i] += dep * 0.4 * (1 - Math.abs(dd - 1.1) / 0.25);
      }
  }
  paintBody(b, (x, y, u, v, out, i) => {
    const h = hgt[i], z = zone[i];
    const ha = (x > 1 && y > 1) ? hgt[i - 2 * S - 2] : h, hb = (x < S - 2 && y < S - 2) ? hgt[i + 2 * S + 2] : h;
    const shade = clamp(1 + (ha - hb) * 2.8, 0.6, 1.4);
    const fine = fbm(x / 4, y / 4, s + 9, 2), dark = fbm(x / 48, y / 48, s + 2, 4);
    const cap = Math.abs(v) > 0.83 + (fbm(x / 10, y / 10, s + 3, 2) - 0.5) * 0.14;
    let col, bio;
    if (cap) { col = mix([244, 240, 236], [222, 200, 186], fine * 0.6); bio = 2; }
    else if (z === 3) { col = [96, 54, 42]; bio = 4; }
    else if (z === 2) { col = mix([186, 104, 70], [160, 88, 60], fine); bio = 4; }
    else if (z === 1) { col = mix([126, 64, 46], [96, 50, 38], fine); bio = 3; }
    else if (dark > 0.6) { col = mix([108, 62, 46], [86, 50, 40], fine); bio = 1; }
    else if (h > 0.33) { col = mix([214, 140, 94], [196, 122, 80], fine); bio = 5; }
    else { col = mix([202, 110, 66], [176, 90, 56], fine); bio = 0; }
    if (!cap) col = [col[0] * shade, col[1] * shade, col[2] * shade];
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio;
  });
}

// ---------- gas giants: banded clouds, a great storm, white ovals ----------
const ZEUS_STYLE = {
  palette: [[238, 226, 200], [210, 176, 132], [182, 116, 74], [228, 208, 170], [166, 98, 64], [240, 232, 214], [196, 150, 106], [150, 90, 62]],
  bands: 15, turb: 1.0, storm: { u: 0.25, v: 0.32, rx: 0.22, ry: 0.11, col: [196, 84, 56] }, ovals: [240, 236, 226],
};
const POSEIDON_STYLE = {
  palette: [[44, 86, 176], [72, 132, 212], [58, 150, 172], [146, 196, 226], [32, 60, 140], [90, 160, 220]],
  bands: 11, turb: 0.7, storm: { u: -0.3, v: -0.25, rx: 0.17, ry: 0.1, col: [22, 34, 92] }, ovals: [226, 240, 250],
};
function paintGasGiant(b, st) {
  const s = SEED + 1700 + b.seedOff * 13, rnd = mulberry32(s);
  const order = Array.from({ length: st.bands }, () => st.palette[(rnd() * st.palette.length) | 0]);
  const ovals = Array.from({ length: 6 }, () => ({ u: rnd() * 1.6 - 0.8, v: rnd() * 1.6 - 0.8, r: 0.025 + rnd() * 0.03 }));
  const nb = st.bands, wrap = k => ((k % nb) + nb) % nb;
  paintBody(b, (x, y, u, v, out) => {
    const warp = (fbm(x / 40, y / 10, s, 4) - 0.5) * st.turb + (fbm(x / 90, y / 25, s + 1, 3) - 0.5) * st.turb * 0.7;
    const bt = (v * 0.5 + 0.5) * nb + warp * 0.9;
    const i0 = Math.floor(bt), f = bt - i0, sm = f * f * (3 - 2 * f);
    let col = mix(order[wrap(i0)], order[wrap(i0 + 1)], sm);
    const streak = 0.92 + fbm(x / 7, y / 1.8, s + 3, 3) * 0.16;
    col = [col[0] * streak, col[1] * streak, col[2] * streak];
    let bio = 0;
    const sd = Math.hypot((u - st.storm.u) / st.storm.rx, (v - st.storm.v) / st.storm.ry);
    if (sd < 1.15) {
      const swirl = fbm(x / 6 + sd * 3, y / 6, s + 5, 3);
      if (sd < 1) { col = mix(col, st.storm.col, (1 - sd * sd) * 0.85 * (0.8 + swirl * 0.4)); bio = 1; }
      else col = mix(col, st.ovals, Math.max(0, 1 - Math.abs(sd - 1.07) / 0.08) * 0.35);
    }
    for (const ov of ovals) {
      const od = Math.hypot((u - ov.u) / ov.r, (v - ov.v) / (ov.r * 0.6));
      if (od < 1) col = mix(col, st.ovals, (1 - od) * 0.7);
    }
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio;
  }, 0.45);
}

// ---------- moons of Zeus ----------
function paintHephaestus(b) {            // sulfur-yellow volcanic moon (like Io)
  const S = b.size, c0 = S / 2, R = b.texR, s = SEED + 1800, rnd = mulberry32(s);
  const vents = Array.from({ length: 14 }, () => {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.9;
    return { x: c0 + Math.cos(a) * dist, y: c0 + Math.sin(a) * dist, r: 2 + rnd() * 6, hot: rnd() < 0.4 };
  });
  paintBody(b, (x, y, u, v, out) => {
    const m = fbm(x / 18, y / 18, s, 4), f = fbm(x / 5, y / 5, s + 1, 2);
    let col = m > 0.55 ? mix([226, 206, 96], [242, 236, 206], (m - 0.55) * 3) : mix([206, 136, 60], [226, 206, 96], m / 0.55);
    col = mix(col, [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85], f * 0.4);
    let bio = 0, glow = 0;
    for (const vt of vents) {
      const dd = Math.hypot(x - vt.x, y - vt.y) / vt.r;
      if (dd < 1) { col = mix([34, 26, 22], [70, 40, 30], dd); bio = 1; if (vt.hot && dd < 0.45) { col = [255, 150, 50]; glow = 1; } }
      else if (dd < 2.4) col = mix(col, [176, 64, 40], 0.45 * (1 - (dd - 1) / 1.4));   // red ring of fresh sulfur
    }
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio; out[4] = glow;
  }, 0.3);
}
function paintAthena(b) {                // bright ice crisscrossed with brown cracks (like Europa)
  const s = SEED + 1810;
  paintBody(b, (x, y, u, v, out) => {
    let col = mix([238, 232, 220], [214, 200, 180], fbm(x / 30, y / 30, s, 4));
    if (fbm(x / 22, y / 22, s + 1, 3) > 0.64) col = mix(col, [176, 140, 110], 0.55);   // jumbled "chaos" terrain
    const c1 = Math.abs(fbm(x / 25, y / 25, s + 2, 3) - 0.5) < 0.012, c2 = Math.abs(fbm(x / 12, y / 12, s + 3, 3) - 0.5) < 0.01;
    let bio = 0;
    if (c1 || c2) { col = mix(col, [146, 92, 62], c1 ? 0.85 : 0.6); bio = 1; }
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio;
  });
}
function paintHermes(b) {                // dark ancient crust peppered with bright craters (like Callisto)
  const S = b.size, c0 = S / 2, R = b.texR, s = SEED + 1820, rnd = mulberry32(s);
  const bright = new Float32Array(S * S);
  for (let k = 0; k < 320; k++) {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R, cr = 1 + Math.pow(rnd(), 3) * 7;
    const cx = c0 + Math.cos(a) * dist, cy = c0 + Math.sin(a) * dist;
    for (let y = Math.max(0, (cy - cr * 2) | 0); y <= Math.min(S - 1, (cy + cr * 2) | 0); y++)
      for (let x = Math.max(0, (cx - cr * 2) | 0); x <= Math.min(S - 1, (cx + cr * 2) | 0); x++) {
        const dd = Math.hypot(x - cx, y - cy) / cr;
        if (dd < 2) bright[y * S + x] = Math.max(bright[y * S + x], dd < 1 ? 0.9 : (2 - dd) * 0.45);
      }
  }
  const bx = c0 + (rnd() - 0.5) * R, by = c0 + (rnd() - 0.5) * R, br = R * 0.25;   // a giant ringed impact basin
  paintBody(b, (x, y, u, v, out, i) => {
    let col = mix([74, 68, 62], [98, 90, 82], fbm(x / 20, y / 20, s, 4));
    const bd = Math.hypot(x - bx, y - by) / br;
    if (bd < 2.2) col = mix(col, [140, 132, 122], (0.5 + 0.5 * Math.cos(bd * Math.PI * 5)) * 0.35 * (1 - bd / 2.2));
    col = mix(col, [212, 206, 196], bright[i]);
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bright[i] > 0.3 ? 1 : 0;
  });
}

// ---------- moons of Poseidon ----------
function paintTriton(b) {                // pinkish nitrogen ice, cantaloupe terrain, dark geyser streaks
  const s = SEED + 1830;
  paintBody(b, (x, y, u, v, out) => {
    let col = mix([222, 196, 186], [196, 166, 156], fbm(x / 24, y / 24, s, 4));
    let bio = 0;
    if (Math.abs(fbm(x / 7, y / 7, s + 1, 3) - 0.5) < 0.04) col = mix(col, [166, 138, 132], 0.6);   // cantaloupe ridges
    if (v > 0.35 + (fbm(x / 14, y / 14, s + 2, 2) - 0.5) * 0.3) {                              // bright polar cap
      col = mix(col, [240, 230, 224], 0.7); bio = 2;
      if (fbm(x / 3, y / 16, s + 3, 3) > 0.66) { col = mix(col, [96, 76, 74], 0.75); bio = 1; }    // geyser streaks
    }
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio;
  });
}
function paintAmphitrite(b) {            // blue-white ice plates over a frozen ocean
  const s = SEED + 1840;
  paintBody(b, (x, y, u, v, out) => {
    let col = mix([210, 228, 242], [180, 206, 228], fbm(x / 26, y / 26, s, 4));
    if (fbm(x / 40, y / 40, s + 1, 3) > 0.6) col = mix(col, [160, 194, 226], 0.5);                 // refrozen smooth areas
    let bio = 0;
    if (Math.abs(fbm(x / 14, y / 14, s + 2, 3) - 0.5) < 0.018) { col = [70, 112, 150]; bio = 1; }   // cracks between plates
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio;
  });
}

// ---------- the bodies themselves ----------
{
  const P = CFG.planets;
  makeBody({ id: 'aries', name: 'Aries', parent: 'sun', r: DISK.R * P.aries.size, tex: 2,
    orbit: SUN.dist * P.aries.orbit, period: kepler(P.aries.orbit), spin: P.aries.spin, seedOff: 21,
    halo: '232,120,80', dot: '#d0704a', label: '#ffb595', ring: '230,130,90', key: 'r', frame: 'rotating',
    biomes: ['Rust plains', 'Dark basalt', 'Polar ice', 'Canyon', 'Volcano', 'Cratered highlands'],
    blurb: 'the red planet', paint: paintAries });
  makeBody({ id: 'zeus', name: 'Zeus', parent: 'sun', r: DISK.R * P.zeus.size, tex: 12,
    orbit: SUN.dist * P.zeus.orbit, period: kepler(P.zeus.orbit), spin: P.zeus.spin, seedOff: 31,
    halo: '235,200,150', dot: '#d9b98c', label: '#f3d9b0', ring: '235,200,150', key: 'z', frame: 'translate',
    biomes: ['Cloud bands', 'Great Red Storm'], blurb: 'gas giant', paint: b => paintGasGiant(b, ZEUS_STYLE) });
  makeBody({ id: 'poseidon', name: 'Poseidon', parent: 'sun', r: DISK.R * P.poseidon.size, tex: 9,
    orbit: SUN.dist * P.poseidon.orbit, period: kepler(P.poseidon.orbit), spin: P.poseidon.spin, seedOff: 32,
    halo: '110,160,240', dot: '#4f86d6', label: '#a9c8ff', ring: '120,170,240', key: 'p', frame: 'translate',
    rings: { inner: 1.3, outer: 2.05, gaps: [[1.55, 1.6], [1.83, 1.87]] },
    biomes: ['Cloud bands', 'Dark Storm'], blurb: 'ringed gas giant', paint: b => paintGasGiant(b, POSEIDON_STYLE) });
  const Rz = BODY.zeus.r, Rp = BODY.poseidon.r;
  makeBody({ id: 'hephaestus', name: 'Hephaestus', parent: 'zeus', r: 140, tex: 1, orbit: Rz * 2.4, period: 70, spin: 'locked', seedOff: 41,
    halo: '240,210,110', dot: '#e0c25a', label: '#f5dd8a', ring: '240,210,120', frame: 'rotating',
    biomes: ['Sulfur plains', 'Volcanic vent'], blurb: 'volcanic moon of Zeus', paint: paintHephaestus });
  makeBody({ id: 'athena', name: 'Athena', parent: 'zeus', r: 120, tex: 1, orbit: Rz * 3.4, period: 120, spin: 'locked', seedOff: 42,
    halo: '230,225,215', dot: '#e4dccd', label: '#efe8dc', ring: '230,225,215', frame: 'rotating',
    biomes: ['Ice sheet', 'Cracked ridges'], blurb: 'icy moon of Zeus', paint: paintAthena });
  makeBody({ id: 'hermes', name: 'Hermes', parent: 'zeus', r: 190, tex: 1, orbit: Rz * 5, period: 200, spin: 'locked', seedOff: 43,
    halo: '200,195,190', dot: '#8d8680', label: '#d6d0c8', ring: '200,195,190', frame: 'rotating',
    biomes: ['Dark crust', 'Bright craters'], blurb: 'ancient cratered moon of Zeus', paint: paintHermes });
  makeBody({ id: 'amphitrite', name: 'Amphitrite', parent: 'poseidon', r: 90, tex: 1, orbit: Rp * 2.6, period: 80, spin: 'locked', seedOff: 51,
    halo: '200,225,245', dot: '#c8e0f0', label: '#d8ecfa', ring: '200,225,245', frame: 'rotating',
    biomes: ['Ice plates', 'Frozen cracks'], blurb: 'frozen-ocean moon of Poseidon', paint: paintAmphitrite });
  makeBody({ id: 'triton', name: 'Triton', parent: 'poseidon', r: 120, tex: 1, orbit: Rp * 3.8, period: -150, spin: 'locked', seedOff: 52,
    halo: '230,200,195', dot: '#dcbcb4', label: '#f0d6d0', ring: '230,200,195', frame: 'rotating',
    biomes: ['Nitrogen ice', 'Geyser streaks', 'Polar cap'], blurb: 'moon of Poseidon that orbits backwards', paint: paintTriton });
  // locking onto a gas giant zooms out to show its whole family of moons
  for (const gid of ['zeus', 'poseidon']) {
    const kids = Object.values(BODY).filter(m => m.parent === gid);
    const reach = Math.max(...kids.map(m => m.orbit + m.r)) * 1.1;
    BODY[gid].followZoom = () => Math.min(cw, ch - 200) / (2 * reach);
  }
}

// ======================================================================
// the seed world: a whole planet (and its moons) generated from the map seed.
// planetRecipe(seed) turns a number into a list of traits; the painters turn traits into a surface.
// Same seed -> same recipe -> same planet, every time.
// ======================================================================
function hsl(h, sat, l) {                                // hue 0-360, sat/l 0-1 -> [r, g, b]
  h = (((h % 360) + 360) % 360) / 360;
  const f = n => { const k = (n + h * 12) % 12, a = sat * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}
const rgbStr = c => `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
function hueName(h) {
  h = ((h % 360) + 360) % 360;
  return h < 20 ? 'crimson' : h < 45 ? 'amber' : h < 70 ? 'golden' : h < 100 ? 'olive' : h < 150 ? 'jade'
    : h < 190 ? 'teal' : h < 235 ? 'azure' : h < 275 ? 'indigo' : h < 320 ? 'violet' : 'rose';
}
const SYLLABLES = ['ka', 've', 'lor', 'zan', 'tor', 'mi', 'rah', 'eth', 'os', 'qua', 'dri', 'sel', 'nor', 'vy', 'tha', 'ix', 'um', 'pe', 'gor', 'lia', 'ser', 'an', 'kel', 'oth', 'yr', 'bel'];
function makeName(r) {
  let w = '';
  const n = 2 + (r() < 0.35 ? 1 : 0);
  for (let k = 0; k < n; k++) w += SYLLABLES[(r() * SYLLABLES.length) | 0];
  w += ['', '', 'on', 'ar', 'is', 'us', 'a', 'ia'][(r() * 8) | 0];
  return w[0].toUpperCase() + w.slice(1);
}
const LIQUIDS = {
  water:   { name: 'Ocean',       plural: 'oceans',      deep: [24, 60, 128], shallow: [52, 118, 176], glow: 0 },
  lava:    { name: 'Lava sea',    plural: 'lava seas',   deep: [170, 40, 12], shallow: [250, 130, 34], glow: 0.8 },
  methane: { name: 'Methane sea', plural: 'methane seas', deep: [52, 36, 26], shallow: [104, 74, 46],  glow: 0 },
  acid:    { name: 'Acid lake',   plural: 'acid lakes',  deep: [92, 122, 22], shallow: [170, 196, 52], glow: 0 },
};
const MINOR_TYPES = {
  icy:      'icy moon',
  volcanic: 'volcanic moon',
  hazy:     'hazy moon wrapped in thick smog',
  cratered: 'ancient cratered moon',
  frost:    'frosty moon with dark streaks',
};

// THE RULES: every trait below is rolled from the seed, in a fixed order.
function planetRecipe(seed) {
  // scramble the seed thoroughly first, so neighbouring seeds (1, 2, 3...) give unrelated planets
  const r = mulberry32(Math.floor(hash2(seed, 1234, 5678) * 4294967296) ^ Math.floor(hash2(seed, 91, 3) * 4294967296));
  for (let k = 0; k < 4; k++) r();
  const pick = a => a[(r() * a.length) | 0], range = (a, b) => a + r() * (b - a), chance = q => r() < q;
  const P = { seed, name: makeName(r), kind: chance(0.5) ? 'gas' : 'rocky' };
  if (P.kind === 'gas') {
    P.size = range(3, 7);                                       // x your world's radius
    P.hue = range(0, 360); P.sat = range(0.3, 0.7);
    P.bands = 8 + ((r() * 11) | 0); P.turb = range(0.5, 1.3);
    P.palette = Array.from({ length: 6 }, () => hsl(P.hue + range(-28, 28), P.sat * range(0.6, 1.1), range(0.3, 0.85)));
    P.storm = chance(0.7) ? { u: range(-0.5, 0.5), v: range(-0.5, 0.5), rx: range(0.1, 0.25), ry: range(0.06, 0.12),
      col: hsl(P.hue + range(-40, 40), P.sat, chance(0.5) ? 0.25 : 0.72) } : null;
    P.rings = chance(0.45) ? { inner: 1.3, outer: range(1.7, 2.3), gaps: [[range(1.48, 1.6), 0]] } : null;
    if (P.rings) P.rings.gaps[0][1] = P.rings.gaps[0][0] + 0.05;
    P.moons = 1 + ((r() * 4) | 0);
    P.summary = `gas giant: ${hueName(P.hue)} bands${P.storm ? ', a great storm' : ''}${P.rings ? ', rings' : ''}`;
  } else {
    P.size = range(0.35, 1.4);
    P.atmo = pick(['none', 'thin', 'thin', 'thick']);
    P.atmoHue = range(0, 360);
    P.liquid = pick(['none', 'water', 'water', 'lava', 'methane', 'acid']);
    P.liquidLevel = range(0.2, 0.65);                           // share of the surface under liquid
    P.groundHue = range(0, 360); P.groundSat = range(0.12, 0.5);
    P.rough = range(0.2, 1);                                    // how jagged the mountains are
    P.ice = P.liquid !== 'lava' && chance(0.5) ? range(0.08, 0.3) : 0;
    P.craters = P.atmo === 'none' ? 160 : P.atmo === 'thin' ? 50 : 8;   // air burns up meteors
    P.clouds = P.atmo === 'thick' ? range(0.35, 0.7) : 0;
    P.moons = (r() * 3) | 0;
    const bits = [P.atmo === 'none' ? 'no air' : `${P.atmo} ${hueName(P.atmoHue)} atmosphere`];
    if (P.liquid !== 'none') bits.push(LIQUIDS[P.liquid].plural);
    if (P.ice) bits.push('ice caps');
    if (P.rough > 0.7) bits.push('jagged mountains');
    P.summary = `rocky world: ${bits.join(', ')}`;
  }
  P.moonDefs = Array.from({ length: P.moons }, () => ({
    name: makeName(r), type: pick(Object.keys(MINOR_TYPES)), r: range(60, 160), hue: range(0, 360), retro: chance(0.15),
  }));
  return P;
}

// ---------- painters for generated bodies ----------
function gasStyle(P) {
  return { palette: P.palette, bands: P.bands, turb: P.turb,
    storm: P.storm || { u: 9, v: 9, rx: 0.01, ry: 0.01, col: [0, 0, 0] }, ovals: hsl(P.hue, P.sat * 0.3, 0.9) };
}

function paintRocky(b, P) {
  const S = b.size, c0 = S / 2, R = b.texR, s = P.seed + 3000, rnd = mulberry32(s);
  const sc = R * 0.35, hgt = new Float32Array(S * S), vals = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (Math.hypot(x + 0.5 - c0, y + 0.5 - c0) > R) continue;
    const wx = x + (fbm(x / sc, y / sc, s + 1, 3) - 0.5) * R * 0.25, wy = y + (fbm(x / sc, y / sc, s + 3, 3) - 0.5) * R * 0.25;
    let e = fbm(wx / sc, wy / sc, s, 5);
    const ridge = 1 - Math.abs(2 * fbm(x / (sc * 0.45), y / (sc * 0.45), s + 2, 4) - 1);
    e += ridge * ridge * 0.35 * P.rough;
    hgt[y * S + x] = e; vals.push(e);
  }
  vals.sort((a, b2) => a - b2);
  const sea = P.liquid !== 'none' ? vals[Math.floor(vals.length * P.liquidLevel)] : -1;
  const bottom = Math.max(sea, vals[0]), top = vals[vals.length - 1];
  for (let k = 0; k < P.craters; k++) {                 // craters, on dry land only
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.95;
    const cx = c0 + Math.cos(a) * dist, cy = c0 + Math.sin(a) * dist, cr = 1 + Math.pow(rnd(), 4) * R * 0.08, dep = 0.03 + 0.006 * cr;
    for (let y = Math.max(0, (cy - cr * 1.4) | 0); y <= Math.min(S - 1, (cy + cr * 1.4) | 0); y++)
      for (let x = Math.max(0, (cx - cr * 1.4) | 0); x <= Math.min(S - 1, (cx + cr * 1.4) | 0); x++) {
        const i = y * S + x;
        if (hgt[i] <= sea) continue;
        const dd = Math.hypot(x - cx, y - cy) / cr;
        if (dd < 1) hgt[i] -= dep * (1 - dd * dd);
        else if (dd < 1.35) hgt[i] += dep * 0.4 * (1 - Math.abs(dd - 1.1) / 0.25);
      }
  }
  const low = hsl(P.groundHue, P.groundSat, 0.38), high = hsl(P.groundHue + 20, P.groundSat * 0.7, 0.56), peak = hsl(P.groundHue, P.groundSat * 0.3, 0.82);
  const atmoCol = hsl(P.atmoHue, 0.45, 0.65), cloudCol = mix([242, 244, 248], atmoCol, 0.2);
  const L = LIQUIDS[P.liquid];
  paintBody(b, (x, y, u, v, out, i) => {
    const e = hgt[i], fine = fbm(x / 3, y / 3, s + 9, 2);
    let col, bio, glow = 0;
    if (e < sea) {
      const dep = clamp((sea - e) * 8, 0, 1);
      col = mix(L.shallow, L.deep, dep); bio = 0; glow = L.glow * (0.5 + dep * 0.5);
    } else {
      const t = clamp((e - bottom) / (top - bottom + 1e-6), 0, 1);
      col = t < 0.6 ? mix(low, high, t / 0.6) : mix(high, peak, (t - 0.6) / 0.4);
      bio = t < 0.35 ? 1 : t < 0.7 ? 2 : 3;
      const ha = (x > 1 && y > 1) ? hgt[i - 2 * S - 2] : e, hb = (x < S - 2 && y < S - 2) ? hgt[i + 2 * S + 2] : e;
      const shade = clamp(1 + (ha - hb) * 4, 0.6, 1.4);
      col = mix(col, [col[0] * 0.85, col[1] * 0.85, col[2] * 0.85], fine * 0.4);
      col = [col[0] * shade, col[1] * shade, col[2] * shade];
    }
    if (P.ice && Math.abs(v) > 1 - P.ice + (fbm(x / 10, y / 10, s + 5, 2) - 0.5) * 0.12) { col = mix(col, [240, 244, 248], 0.85); bio = 4; glow = 0; }
    if (P.clouds) {                                      // wispy cloud streaks (stretched sideways, like weather bands)
      const c = fbm(x / (R * 0.12) + fbm(x / sc, y / sc, s + 7, 2) * 3, y / (R * 0.05), s + 6, 4);
      const th = 1 - P.clouds * 0.8;
      if (c > th) col = mix(col, cloudCol, clamp((c - th) * 4, 0, 0.85));
    }
    if (P.atmo === 'thick') col = mix(col, atmoCol, 0.18);
    out[0] = col[0]; out[1] = col[1]; out[2] = col[2]; out[3] = bio; out[4] = glow;
  }, P.atmo === 'thick' ? 0.15 : 0.3);
  b.biomes = [L ? L.name : 'Basin', 'Lowlands', 'Highlands', P.rough > 0.6 ? 'Mountains' : 'Uplands', 'Ice cap'];
}

function paintMinor(b, M) {
  const S = b.size, c0 = S / 2, R = b.texR, s = M.seed, rnd = mulberry32(s);
  const put = (out, c, bio = 0, glow = 0) => { out[0] = c[0]; out[1] = c[1]; out[2] = c[2]; out[3] = bio; out[4] = glow; };
  if (M.type === 'icy') {                                // cracked ice (Europa-like)
    const a = hsl(M.hue, 0.15, 0.88), a2 = hsl(M.hue, 0.2, 0.74), crack = hsl(M.hue + 180, 0.35, 0.4);
    b.biomes = ['Ice sheet', 'Cracks'];
    paintBody(b, (x, y, u, v, out) => {
      const col = mix(a, a2, fbm(x / 26, y / 26, s, 4));
      const cr = Math.abs(fbm(x / 20, y / 20, s + 1, 3) - 0.5) < 0.013 || Math.abs(fbm(x / 10, y / 10, s + 2, 3) - 0.5) < 0.01;
      put(out, cr ? mix(col, crack, 0.75) : col, cr ? 1 : 0);
    });
  } else if (M.type === 'volcanic') {                    // sulfur and glowing vents (Io-like)
    const b1 = hsl(45 + (M.hue % 30) - 15, 0.6, 0.62), b2 = hsl(22 + (M.hue % 20), 0.6, 0.5), frost = hsl(50, 0.4, 0.88);
    const vents = Array.from({ length: 10 }, () => { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R * 0.9; return { x: c0 + Math.cos(a) * d, y: c0 + Math.sin(a) * d, r: 2 + rnd() * 5, hot: rnd() < 0.45 }; });
    b.biomes = ['Sulfur plains', 'Volcanic vent'];
    paintBody(b, (x, y, u, v, out) => {
      const m = fbm(x / 18, y / 18, s, 4);
      let col = m > 0.55 ? mix(b1, frost, (m - 0.55) * 3) : mix(b2, b1, m / 0.55), bio = 0, glow = 0;
      for (const vt of vents) {
        const dd = Math.hypot(x - vt.x, y - vt.y) / vt.r;
        if (dd < 1) { col = mix([34, 26, 22], [70, 40, 30], dd); bio = 1; if (vt.hot && dd < 0.45) { col = [255, 150, 50]; glow = 1; } }
        else if (dd < 2.3) col = mix(col, [176, 64, 40], 0.4 * (1 - (dd - 1) / 1.3));
      }
      put(out, col, bio, glow);
    }, 0.3);
  } else if (M.type === 'hazy') {                        // a smooth ball of thick smog (Titan-like)
    const a = hsl(M.hue, 0.55, 0.5), a2 = hsl(M.hue + 15, 0.5, 0.62);
    b.biomes = ['Thick haze'];
    b.halo = rgbStr(hsl(M.hue, 0.6, 0.6)); b.haloA = 0.55; b.haloR = 1.35;
    paintBody(b, (x, y, u, v, out) => put(out, mix(a, a2, fbm(x / 40, y / 12, s, 3))), 0.05);
  } else if (M.type === 'cratered') {                    // dark, ancient, bright craters (Callisto-like)
    const dark = hsl(M.hue, 0.12, 0.28), dark2 = hsl(M.hue, 0.1, 0.36), light = hsl(M.hue, 0.1, 0.8);
    const bright = new Float32Array(S * S);
    for (let k = 0; k < 220; k++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * R, cr = 1 + Math.pow(rnd(), 3) * 6, cx = c0 + Math.cos(a) * d, cy = c0 + Math.sin(a) * d;
      for (let y = Math.max(0, (cy - cr * 2) | 0); y <= Math.min(S - 1, (cy + cr * 2) | 0); y++)
        for (let x = Math.max(0, (cx - cr * 2) | 0); x <= Math.min(S - 1, (cx + cr * 2) | 0); x++) {
          const dd = Math.hypot(x - cx, y - cy) / cr;
          if (dd < 2) bright[y * S + x] = Math.max(bright[y * S + x], dd < 1 ? 0.85 : (2 - dd) * 0.42);
        }
    }
    b.biomes = ['Dark crust', 'Bright craters'];
    paintBody(b, (x, y, u, v, out, i) => put(out, mix(mix(dark, dark2, fbm(x / 20, y / 20, s, 4)), light, bright[i]), bright[i] > 0.3 ? 1 : 0));
  } else {                                               // frost: streaks and a polar cap (Triton-like)
    const a = hsl(M.hue, 0.3, 0.8), a2 = hsl(M.hue, 0.3, 0.66), streak = hsl(M.hue, 0.2, 0.3);
    b.biomes = ['Frost plains', 'Dark streaks', 'Polar cap'];
    paintBody(b, (x, y, u, v, out) => {
      let col = mix(a, a2, fbm(x / 24, y / 24, s, 4)), bio = 0;
      if (Math.abs(fbm(x / 7, y / 7, s + 1, 3) - 0.5) < 0.04) col = mix(col, a2, 0.7);
      if (v > 0.3 + (fbm(x / 14, y / 14, s + 2, 2) - 0.5) * 0.3) {
        col = mix(col, [240, 236, 232], 0.65); bio = 2;
        if (fbm(x / 3, y / 16, s + 3, 3) > 0.66) { col = mix(col, streak, 0.75); bio = 1; }
      }
      put(out, col, bio);
    });
  }
}

// ---------- build the seed world and its moons ----------
const SEED_PLANET = planetRecipe(SEED);
const GEN_MOON_IDS = [];
{
  const P = SEED_PLANET, orbit = CFG.planets.seedWorld.orbit, R = DISK.R * P.size;
  const look = P.kind === 'gas'
    ? { halo: rgbStr(P.palette[0]), dot: `rgb(${rgbStr(P.palette[1])})`, label: `rgb(${rgbStr(hsl(P.hue, 0.5, 0.82))})` }
    : { halo: rgbStr(P.atmo === 'none' ? [200, 200, 210] : hsl(P.atmoHue, 0.5, 0.7)),
        haloA: P.atmo === 'none' ? 0.12 : P.atmo === 'thin' ? 0.3 : 0.55, haloR: P.atmo === 'thick' ? 1.3 : 1.15,
        dot: `rgb(${rgbStr(hsl(P.groundHue, P.groundSat, 0.5))})`, label: `rgb(${rgbStr(hsl(P.groundHue, 0.5, 0.82))})` };
  const world = makeBody({ id: 'seedworld', name: P.name, parent: 'sun', r: R, tex: Math.max(1, Math.ceil(R / 230)),
    orbit: SUN.dist * orbit, period: kepler(orbit), spin: P.kind === 'gas' ? 45 : 100, seedOff: 61,
    key: 'g', frame: P.kind === 'gas' ? 'translate' : 'rotating', rings: P.rings || undefined, ...look,
    ring: look.halo, recipe: P, blurb: `${P.summary} · generated from seed ${SEED}`,
    biomes: P.kind === 'gas' ? ['Cloud bands', 'Great storm'] : [],
    paint: b => (P.kind === 'gas' ? paintGasGiant(b, gasStyle(P)) : paintRocky(b, P)) });
  const first = P.kind === 'gas' ? Math.max(2.3, (P.rings ? P.rings.outer : 0) + 0.5) : 3;
  P.moonDefs.forEach((M, k) => {
    const id = 'seedmoon' + k;
    makeBody({ id, name: M.name, parent: 'seedworld', r: M.r, tex: 1,
      orbit: R * (first + k * (P.kind === 'gas' ? 1.1 : 1.8)) + M.r * 2, period: (60 + k * 55) * (M.retro ? -1 : 1), spin: 'locked',
      seedOff: 70 + k, frame: 'rotating', halo: rgbStr(hsl(M.hue, 0.25, 0.8)), dot: `rgb(${rgbStr(hsl(M.hue, 0.25, 0.7))})`,
      label: `rgb(${rgbStr(hsl(M.hue, 0.35, 0.86))})`, ring: rgbStr(hsl(M.hue, 0.25, 0.8)),
      blurb: `${MINOR_TYPES[M.type]} of ${P.name}${M.retro ? ', orbits backwards' : ''}`, biomes: [],
      paint: b => paintMinor(b, { ...M, seed: P.seed + 4000 + k * 97 }) });
    GEN_MOON_IDS.push(id);
  });
  if (GEN_MOON_IDS.length) {
    const reach = Math.max(...GEN_MOON_IDS.map(id => BODY[id].orbit + BODY[id].r)) * 1.1;
    world.followZoom = () => Math.min(cw, ch - 200) / (2 * reach);
  }
}
const DRAW_ORDER = ['aries', 'zeus', 'hephaestus', 'athena', 'hermes', 'poseidon', 'amphitrite', 'triton', 'seedworld', ...GEN_MOON_IDS];

function drawBodyGeneric(b, z) {
  const [x, y, spin] = genericPos(b);
  const [sx, sy] = toScreen(x, y), rr = b.r * z;
  const isMoon = b.parent !== 'sun';
  const orbitPx = b.orbit * z;
  if (isMoon && orbitPx < 12) return;                   // too close to its planet to tell apart from here
  // orbit ring around the parent
  if (orbitPx > 14 && orbitPx < 60000 && (isMoon || z < 0.01)) {
    const [px, py] = isMoon ? genericPos(BODY[b.parent]) : sunPos();
    const [cx, cy] = toScreen(px, py);
    ctx.setLineDash([3, 10]); ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${b.ring},0.2)`;
    ctx.beginPath(); ctx.arc(cx, cy, orbitPx, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  const extent = Math.max(rr * (b.rings ? b.rings.outer + 0.05 : 1.2), 20);
  if (sx + extent < 0 || sy + extent < 0 || sx - extent > cw || sy - extent > ch) return;
  const showLabel = !isMoon || orbitPx > 40;
  // rings (seen from above, so they're full circles around the planet), with the planet's shadow across them
  if (b.rings && rr >= 2) {
    for (const [a1, a2, al, tint] of b.ringlets) {
      ctx.beginPath(); ctx.arc(sx, sy, rr * a2, 0, Math.PI * 2); ctx.arc(sx, sy, rr * a1, 0, Math.PI * 2, true);
      ctx.fillStyle = `rgba(${tint | 0},${(tint + 18) | 0},${(tint + 34) | 0},${al})`; ctx.fill();
    }
    const [ssx0, ssy0] = toScreen(...sunPos().slice(0, 2));
    const away = Math.atan2(sy - ssy0, sx - ssx0);
    ctx.save();
    ctx.beginPath(); ctx.arc(sx, sy, rr * b.rings.outer, 0, Math.PI * 2); ctx.arc(sx, sy, rr * 0.98, 0, Math.PI * 2, true); ctx.clip();
    ctx.translate(sx, sy); ctx.rotate(away);
    ctx.fillStyle = 'rgba(2,4,14,0.72)'; ctx.fillRect(0, -rr, rr * (b.rings.outer + 0.1), rr * 2);
    ctx.restore();
  }
  // atmosphere / glow halo
  const haloR = Math.max(rr * (b.haloR || 1.15), 16);
  const gl = ctx.createRadialGradient(sx, sy, Math.max(rr * 0.95, 1), sx, sy, haloR);
  gl.addColorStop(0, `rgba(${b.halo},${b.haloA ?? 0.32})`); gl.addColorStop(1, `rgba(${b.halo},0)`);
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, haloR, 0, Math.PI * 2); ctx.fill();
  if (rr < 4) {
    ctx.fillStyle = b.dot; ctx.beginPath(); ctx.arc(sx, sy, Math.max(rr, 3.2), 0, Math.PI * 2); ctx.fill();
    if (showLabel) pill(sx, sy + 20, b.name, { fg: b.label, size: 12 });
    return;
  }
  const scale = b.tex * z, half = b.size / 2 * scale;
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(spin + cam.rot);
  ctx.imageSmoothingEnabled = scale < 1.5;
  ctx.drawImage(b.canvas, -half, -half, half * 2, half * 2);
  ctx.restore();
  // sunlight from the real sun: day side and night side
  const [ssx, ssy] = toScreen(...sunPos().slice(0, 2));
  let ldx = ssx - sx, ldy = ssy - sy;
  const ll = Math.hypot(ldx, ldy) || 1; ldx /= ll; ldy /= ll;
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.clip();
  const lg = ctx.createLinearGradient(sx + ldx * rr, sy + ldy * rr, sx - ldx * rr * 1.4, sy - ldy * rr * 1.4);
  lg.addColorStop(0, 'rgba(0,0,12,0)'); lg.addColorStop(0.45, 'rgba(0,0,12,0.14)'); lg.addColorStop(0.75, 'rgba(0,0,12,0.55)'); lg.addColorStop(1, 'rgba(0,0,12,0.85)');
  ctx.fillStyle = lg; ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2);
  ctx.restore();
  if (b.glow) {                                          // hot spots keep glowing on the night side
    ctx.save();
    ctx.translate(sx, sy); ctx.rotate(spin + cam.rot);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85;
    ctx.imageSmoothingEnabled = scale < 1.5;
    ctx.drawImage(b.glow, -half, -half, half * 2, half * 2);
    ctx.restore();
  }
  ctx.imageSmoothingEnabled = true;
  if (showLabel && rr < 160) pill(sx, sy + rr * (b.rings ? b.rings.outer : 1) + 22, b.name, { fg: b.label, size: 12 });
}
function drawOuterBodies(z) { for (const id of DRAW_ORDER) if (id !== skyHide) drawBodyGeneric(BODY[id], z); }

// ======================================================================
// everything you can lock onto, in hit-test order (small moons first, the sun last)
// ======================================================================
const LOCKABLE = [
  { id: 'moon', name: 'the Moon', short: 'Moon', key: 'l', frame: 'rotating', r: () => MOON.r, pos: moonPos,
    visible: z => MOON.orbitR * z >= 12,
    info: (wx, wy) => { const mb = moonBiomeAt(wx, wy); return `The Moon${mb ? ' · ' + mb : ''} · orbits your world every ${Math.round(MOON.period / 60)} min`; } },
  ...['hephaestus', 'athena', 'hermes', 'amphitrite', 'triton', ...GEN_MOON_IDS, 'aries', 'zeus', 'poseidon', 'seedworld'].map(id => {
    const b = BODY[id];
    return { id, name: b.name, short: b.name, key: b.key, frame: b.frame, r: () => b.r, pos: () => genericPos(b), zoom: b.followZoom,
      visible: z => b.parent === 'sun' || b.orbit * z >= 12,
      info: (wx, wy) => { const bio = genericBiomeAt(b, wx, wy); return `${b.name}${bio ? ' · ' + bio : ''} · ${b.blurb}`; } };
  }),
  { id: 'vulcan', name: 'Vulcan', short: 'Vulcan', key: 'v', frame: 'rotating', r: () => VULCAN.r, pos: vulcanPos,
    info: (wx, wy) => { const vb = vulcanBiomeAt(wx, wy); return `Vulcan${vb ? ' · ' + vb : ''} · lava world, circles the Sun every ${(VULCAN.year / 60).toFixed(1)} min`; } },
  { id: 'sun', name: 'the Sun', short: 'Sun', key: 'u', frame: 'translate', r: () => SUN.r, pos: sunPos,
    zoom: () => Math.min(cw, ch - 200) / (2 * (SUN.dist + DISK.R * 6)) * 0.95,
    info: () => `The Sun · your world circles it every ${Math.round(SUN.year / 60)} min` },
];
const LOCK = Object.fromEntries(LOCKABLE.map(e => [e.id, e]));

function bodyUnder(wx, wy) {
  for (const e of LOCKABLE) {
    if (e.visible && !e.visible(cam.zoom)) continue;
    const [x, y] = e.pos();
    if (Math.hypot(wx - x, wy - y) < Math.max(e.r(), 24 / cam.zoom)) return e;
  }
  return null;
}

// hovering any body (or your world from far out): gold ring + hint, so you know a click will lock on
function drawLockHover(z) {
  if (!mouse.in || mouse.dragged || game.tool) return;
  const [wx, wy] = toWorld(mouse.x, mouse.y);
  const e = bodyUnder(wx, wy);
  let tx, ty, br;
  if (e) { if (cam.follow === e.id) return; [tx, ty] = e.pos(); br = e.r(); }
  else if (worldLockable() && overWorld(wx, wy)) { tx = DISK.cx; ty = DISK.cy; br = DISK.R; }
  else return;
  const [sx, sy] = toScreen(tx, ty);
  const r = Math.max(br * z, 10) + 7;
  ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.strokeStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  pill(sx, sy - r - 16, 'Click to lock on', { fg: '#f2c14e', border: '#f2c14e', size: 12 });
  canvas.style.cursor = 'pointer';
}

// a building's look: its type, or for the central computer the level it's been upgraded to
const COMP_SPR = ['computer', 'computer2', 'computer3', 'computerAI'];
const spriteOf = b => (b.type === 'computer' ? COMP_SPR[clamp(b.lvl || 0, 0, 3)] : b.type);
function drawSprite(name, wx, wy, sizePx, alpha = 1) {
  const ras = RAS[name];
  if (!ras) return;
  const img = sizePx * dpr <= 44 ? ras[1] : ras[0];
  const [sx, sy] = toScreen(wx, wy);
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx - sizePx / 2, sy - sizePx / 2, sizePx, sizePx);
  if (alpha !== 1) ctx.globalAlpha = 1;
}

function tracePath(path) {
  ctx.beginPath();
  const z = cam.zoom, thin = z < 1, n = path.length;   // zoomed far out, many tiles share a pixel: points closer than that are skipped
  let lx = 0, ly = 0, k0 = 0, k1 = n - 1;
  if (!thin && n > 40 && VIEW.x0 > -1e8) {         // up close: only the stretch near the screen (see setDashOff)
    const m = 3 + 40 / z;
    k0 = -1;
    for (let k = 0; k < n; k++) { const x = path[k] % W + 0.5, y = ((path[k] / W) | 0) + 0.5; if (x >= VIEW.x0 - m && x <= VIEW.x1 + m && y >= VIEW.y0 - m && y <= VIEW.y1 + m) { if (k0 < 0) k0 = k; k1 = k; } }
    if (k0 < 0) return;
    k0 = Math.max(0, k0 - 1); k1 = Math.min(n - 1, k1 + 1);
    if (k0) setDashOff(tileCum(path)[k0] * z);
  }
  for (let k = k0; k <= k1; k++) {
    const t = path[k], [sx, sy] = toScreen(t % W + 0.5, ((t / W) | 0) + 0.5);
    if (k === k0) { ctx.moveTo(sx, sy); lx = sx; ly = sy; }
    else if (!thin || k === n - 1 || Math.abs(sx - lx) + Math.abs(sy - ly) >= 1) { ctx.lineTo(sx, sy); lx = sx; ly = sy; }
  }
}

function strokeRoute(path, kind, z, ghost = false) {
  if (!inView(tilesBox(path), 2 + 20 / z)) return;   // wholly off screen
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (ghost) {
    tracePath(path);
    ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.strokeStyle = '#7bd389'; ctx.stroke(); ctx.setLineDash([]);
  } else if (kind === 'rail') {
    if (z >= PIXEL_BORDER_BELOW) {
      tracePath(path);   // sleepers
      ctx.lineCap = 'butt';
      ctx.setLineDash([Math.max(1.5, z * 0.13), Math.max(3, z * 0.3)]);
      ctx.lineWidth = Math.max(4, z * 0.6); ctx.strokeStyle = '#6b4f3a'; ctx.stroke();
      ctx.setLineDash([]);
      tracePath(path);   // rail
      ctx.lineWidth = Math.max(1.5, z * 0.16); ctx.strokeStyle = '#59616a'; ctx.stroke();
    } else {
      tracePath(path);
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#3d2e24'; ctx.stroke();
    }
  } else if (kind === 'road') {
    const paved = game.research.done.has('masonry');
    tracePath(path);
    ctx.lineWidth = Math.max(2.5, z * (paved ? 0.5 : 0.4)); ctx.strokeStyle = paved ? 'rgba(120,118,112,0.85)' : 'rgba(140,104,64,0.8)'; ctx.stroke();
    if (z >= PIXEL_BORDER_BELOW && paved) { tracePath(path); ctx.setLineDash([z * 0.3, z * 0.4]); ctx.lineWidth = Math.max(1, z * 0.06); ctx.strokeStyle = 'rgba(240,236,220,0.7)'; ctx.stroke(); ctx.setLineDash([]); }
  } else if (kind === 'air') {
    const [ax, ay] = tileCenter(path[0]), [bx, by] = tileCenter(path[path.length - 1]), m = 2 + 20 / z;
    const cut = VIEW.x0 > -1e8 ? clipSeg(ax, ay, bx, by, VIEW.x0 - m, VIEW.y0 - m, VIEW.x1 + m, VIEW.y1 + m) : [0, 1];
    if (!cut) { ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; return; }
    const [p0, p1] = [toScreen(ax + (bx - ax) * cut[0], ay + (by - ay) * cut[0]), toScreen(ax + (bx - ax) * cut[1], ay + (by - ay) * cut[1])];
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
    setDashOff(cut[0] * Math.hypot(bx - ax, by - ay) * z);
    ctx.setLineDash([2, 10]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(207,232,255,0.45)'; ctx.stroke(); ctx.setLineDash([]);
  } else {
    tracePath(path);
    ctx.setLineDash([5, 7]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
}

function vehiclePos(L, V) {
  if (L.kind === 'air') {                          // a plane flies dead straight, at whatever angle (not along the tiles)
    const [x0, y0] = tileCenter(L.path[0]), [x1, y1] = tileCenter(L.path[L.path.length - 1]), u = clamp(V.t / Math.max(1, L.path.length - 1), 0, 1);
    return [lerp(x0, x1, u), lerp(y0, y1, u), Math.atan2(y1 - y0, x1 - x0)];
  }
  const k = Math.min(Math.floor(V.t), L.path.length - 2), f = V.t - k;
  const [x0, y0] = tileCenter(L.path[Math.max(0, k)]), [x1, y1] = tileCenter(L.path[Math.min(L.path.length - 1, k + 1)]);
  return [lerp(x0, x1, f), lerp(y0, y1, f), Math.atan2(y1 - y0, x1 - x0)];
}
// cargo: a row of resource icons with amounts (people as a figure)
function cargoBadge(sx, sy, cargo, size = 10) {
  const items = [];
  const add = (r, n) => { if (n >= 1) items.push([r, n]); };
  for (const r of RESOURCES) add(r, (cargo[r] || 0) + (cargo.req || []).reduce((t, q) => t + (q.res[r] || 0), 0));
  add('people', cargo.people || 0);
  if (!items.length) return;
  ctx.font = `800 ${size}px 'Segoe UI', Inter, Arial, sans-serif`;
  const parts = items.slice(0, 3).map(([r, n]) => [r, fmtNum(n), ctx.measureText(fmtNum(n)).width]);
  const w = parts.reduce((t, p) => t + size * 1.25 + p[2] + 5, 4);
  const x0 = sx - w / 2, h = size * 1.6;
  ctx.fillStyle = 'rgba(14,18,28,0.88)'; ctx.beginPath(); ctx.roundRect(x0, sy - h / 2, w, h, h / 2); ctx.fill();
  if ((cargo.req || []).length) { ctx.strokeStyle = '#7bd389'; ctx.lineWidth = 1.2; ctx.stroke(); }
  let x = x0 + 4;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  for (const [r, txt, tw] of parts) {
    const ic = RAS[r === 'people' ? 'person' : RES_ICON[r]];
    if (ic) ctx.drawImage(ic[1], x, sy - size * 0.62, size * 1.25, size * 1.25);
    x += size * 1.25 + 1;
    ctx.fillStyle = '#eef2f8'; ctx.fillText(txt, x, sy + 0.5);
    x += tw + 4;
  }
  ctx.textAlign = 'center';
}
const SHIP_SPRITE = V => V.kind === 'rail' ? null : FLEET[V.kind].tiers[workTier(V)].id;
function drawVehicles(z) {
  for (const V of game.idleFleet || []) {          // boats, trains and planes with no route left (and planes that came down)
    if (V.kind === 'rail') continue;
    const [sx, sy] = toScreen(V.x, V.y), s = Math.max(18, z * 1.6), spr = FLEET[V.kind].tiers[V.tier].id;
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    ctx.save(); ctx.translate(sx, sy); if (V.crashed && !V.towed) ctx.rotate(0.45);
    if (RAS[spr]) ctx.drawImage(RAS[spr][s * dpr > 44 ? 0 : 1], -s / 2, -s / 2, s, s);
    ctx.restore();
    if (V.towed && RAS.porter) ctx.drawImage(RAS.porter[1], sx - s * 0.9, sy - s * 0.25, s * 0.5, s * 0.5);
    if (z >= 1.5) pill(sx, sy + s * 0.7, V.towed ? 'being brought to the airport' : V.crashed ? 'crash-landed' : 'no route: waiting', { size: 9.5, fg: V.crashed ? '#ff7a6b' : '#f0a64a' });
  }
  // a plane or boat lying almost exactly on top of another one already drawn isn't drawn again: hundreds on one route
  // (a friend's game had 501 planes on one air route) made one long smear that took most of the time of a frame
  const onTop = new Set(), pg = Math.max(5, Math.max(28, z * 2.2) * 0.2), bg = Math.max(4, Math.max(18, z * 1.6) * 0.2);
  for (const L of game.links) for (const V of L.ships || []) {
    if (V.transit > 0) continue;                   // (on its way over from another route: not here yet)
    const [wx, wy, ang] = vehiclePos(L, V);
    const [sx, sy] = toScreen(wx, wy);
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    const back = V.dir < 0 ? Math.PI : 0;
    if (V.kind !== 'rail') { const g = V.kind === 'plane' ? pg : bg, key = V.kind + Math.round(sx / g) + ',' + Math.round(sy / g) + (V.dir < 0 ? '<' : '>'); if (onTop.has(key)) continue; onTop.add(key); }
    if (V.kind === 'plane') { drawPlane(V, sx, sy, ang + back, z, L); if (V.cargo && z >= 2) cargoBadge(sx, sy - Math.max(18, z * 1.8) * 0.85, V.cargo); continue; }
    if (V.kind === 'boat') {                       // the boat you bought, at the tier it's working at
      const spr = SHIP_SPRITE(V), s = Math.max(18, z * 1.6);
      ctx.save(); ctx.translate(sx, sy);
      if (Math.cos(ang + back) < 0) ctx.scale(-1, 1);
      if (RAS[spr]) ctx.drawImage(RAS[spr][s * dpr > 44 ? 0 : 1], -s / 2, -s / 2, s, s);
      ctx.restore();
      if (V.grounded && z >= 1.5) pill(sx, sy + s * 0.7, 'grounded: no oil', { size: 9.5, fg: '#ff7a6b' });
      if (V.cargo && z >= 2) cargoBadge(sx, sy - s * 0.75, V.cargo);
      continue;
    }
    drawTrain(L, V, z);
    if (V.cargo && z >= 2) cargoBadge(sx, sy - Math.max(14, z * 1.2), V.cargo);
  }
  drawYards(z);
  // routes with nothing on them yet: a note at each end's hub, so you know to buy some
  if (z >= 2) for (const L of game.links) if (!(L.ships || []).length) {
    const [sx, sy] = toScreen(...tileCenter(L.a));
    pill(sx, sy - Math.max(16, z * 1.3), L.kind === 'sea' ? 'no boats' : 'no planes', { size: 9.5, fg: '#f0a64a' });
  }
}
// a train: the locomotive (steam, diesel or electric, whichever it's running as) and its wagons trailing behind
const TRAIN_LOOK = {
  steamtrain: { body: '#2b3038', top: '#59616b', stripe: '#b8432f' },
  diesel:     { body: '#e08a2e', top: '#f2c14e', stripe: '#2b3038' },
  electric:   { body: '#e8edf2', top: '#c9ced6', stripe: '#2a6f96' },
};
function drawTrain(L, V, z) {
  const id = (FLEET.rail.tiers[Math.max(0, V.tier)] || FLEET.rail.tiers[0]).id, look = TRAIN_LOOK[id] || TRAIN_LOOK.steamtrain;
  const len = clamp(z * 0.95, 10, 38), wid = clamp(z * 0.42, 5, 15), end = L.path.length - 1;
  const at = t => { const q = { t: clamp(t, 0, end) }; return vehiclePos(L, q); };
  const cars = 4, gap = len * 1.12 / Math.max(1, z);   // wagons trail behind, along the line
  const loads = V.cargo ? CARGO_RES.filter(r => (V.cargo[r] || 0) >= 1) : [];
  for (let k = cars; k >= 0; k--) {
    const [wx, wy, a0] = at(V.t - V.dir * k * gap), [sx, sy] = toScreen(wx, wy), ang = a0 + (V.dir < 0 ? Math.PI : 0);
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-len / 2 + 1, -wid / 2 + 2, len, wid);        // shadow
    if (id === 'electric') {                       // a bullet train: a long pointed nose, sleek white cars with a blue stripe
      const hx = len / 2, hw = wid / 2, nose = k === 0;
      ctx.fillStyle = '#eef2f6'; ctx.strokeStyle = '#7d8a97'; ctx.lineWidth = Math.max(0.8, z * 0.04);
      ctx.beginPath(); ctx.moveTo(-hx + len * 0.03, -hw);
      if (nose) { ctx.lineTo(hx * 0.15, -hw); ctx.bezierCurveTo(hx * 0.75, -hw, hx * 1.08, -hw * 0.35, hx * 1.1, 0); ctx.bezierCurveTo(hx * 1.08, hw * 0.35, hx * 0.75, hw, hx * 0.15, hw); }
      else { ctx.lineTo(hx - len * 0.03, -hw); ctx.lineTo(hx - len * 0.03, hw); }
      ctx.lineTo(-hx + len * 0.03, hw); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a6f96'; ctx.fillRect(-hx + len * 0.03, -wid * 0.1, len * (nose ? 0.62 : 0.94), wid * 0.2);   // the stripe
      if (nose) { ctx.fillStyle = '#1d2a38'; ctx.beginPath(); ctx.ellipse(hx * 0.62, 0, len * 0.11, wid * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }   // the cab window
      else { const r = loads[(k - 1) % Math.max(1, loads.length)]; if (r) { ctx.fillStyle = RES_COLOR[r] || '#c9ced6'; ctx.fillRect(-len * 0.3, -wid * 0.38, len * 0.6, wid * 0.2); } }
      if (nose || k === 2) { ctx.strokeStyle = '#2b3038'; ctx.lineWidth = Math.max(1, wid * 0.08); ctx.beginPath(); ctx.moveTo(-len * 0.25, -hw * 0.6); ctx.lineTo(-len * 0.05, hw * 0.2); ctx.lineTo(len * 0.1, -hw * 0.6); ctx.stroke(); }   // pantograph
    } else if (k === 0) {                          // the locomotive
      ctx.fillStyle = look.body; ctx.fillRect(-len / 2, -wid / 2, len, wid);
      ctx.fillStyle = look.top; ctx.fillRect(-len / 2 + len * 0.08, -wid / 2 + wid * 0.18, len * 0.55, wid * 0.64);
      ctx.fillStyle = look.stripe; ctx.fillRect(-len / 2, -wid * 0.08, len, wid * 0.16);
      ctx.fillStyle = '#ffe9a0'; ctx.fillRect(len / 2 - len * 0.08, -wid * 0.22, len * 0.08, wid * 0.44);   // headlamp
      if (id === 'steamtrain') { ctx.fillStyle = '#1c2028'; ctx.beginPath(); ctx.arc(len * 0.25, 0, wid * 0.22, 0, Math.PI * 2); ctx.fill(); }
    } else {                                       // a wagon, with its load showing
      ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-len / 2 + len * 0.05, -wid / 2, len * 0.9, wid);
      ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = Math.max(0.8, z * 0.05); ctx.strokeRect(-len / 2 + len * 0.05, -wid / 2, len * 0.9, wid);
      const r = loads[(k - 1) % Math.max(1, loads.length)];
      if (r) { ctx.fillStyle = RES_COLOR[r] || '#c9ced6'; ctx.fillRect(-len * 0.32, -wid * 0.3, len * 0.64, wid * 0.6); }
    }
    ctx.restore();
  }
  if (V.stalled) { const [x, y] = at(V.t), [sx, sy] = toScreen(x, y); if (z >= 1.5) pill(sx, sy + Math.max(12, z), 'no fuel or power', { size: 9.5, fg: '#ff7a6b' }); return; }
  if (id === 'steamtrain' && z >= 2) {             // smoke from the stack, drifting back
    const [x, y] = at(V.t), [sx, sy] = toScreen(x, y);
    for (let k = 0; k < 5; k++) {
      const f = (game.time * 0.9 + k / 5) % 1, sz = wid * (0.4 + f * 1.2);
      ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(sx + Math.sin(f * 7 + k) * wid * 0.4, sy - f * len * 1.2 - wid * 0.4, sz, 0, Math.PI * 2); ctx.fill();
    }
  }
}
const RES_COLOR = { wood: '#8a5a34', stone: '#9aa1a8', iron: '#b4613d', oil: '#2b2f36', wheat: '#e0bc4e', uranium: '#7ee05a', gold: '#f2c14e', silicon: '#d8dde6', cobalt: '#3b62c4', chips: '#2f8f5a', batteries: '#e0e36a' };
// yards: goods waiting at a station, port or airport, shown as crates and a badge of what's there
function drawYards(z) {
  if (z < 2) return;
  const at = new Map(), add = (hub, box) => { if (!hub || hub < 0 || boxSum(box) < 1) return; const m = at.get(hub) || {}; for (const r in box) m[r] = (m[r] || 0) + box[r]; at.set(hub, m); };
  for (const L of game.links) { const o = L.out || {}; add(L.a, o.a || {}); add(L.b, o.b || {}); for (const e of ['a', 'b']) for (const q of L.req[e] || []) if (q.intra) add(e === 'a' ? L.a : L.b, q.res); }
  for (const H of game.hubJobs) if (!H.done) add(H.at, H.res);
  for (const [hub, box] of at) {
    const [sx, sy] = toScreen(hub % W + 0.85, ((hub / W) | 0) + 0.85);
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    const n = Math.min(4, 1 + Math.floor(boxSum(box) / 60)), c = Math.max(3, z * 0.28);
    for (let k = 0; k < n; k++) {
      const r = Object.keys(box).sort((p, q) => box[q] - box[p])[k % Object.keys(box).length];
      const x = sx + (k % 2) * c * 1.1, y = sy - Math.floor(k / 2) * c * 1.05;
      ctx.fillStyle = '#7a5530'; ctx.fillRect(x - c / 2, y - c / 2, c, c);
      ctx.fillStyle = RES_COLOR[r] || '#c9ced6'; ctx.fillRect(x - c / 2 + 1, y - c / 2 + 1, c - 2, c * 0.35);
      ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = 1; ctx.strokeRect(x - c / 2, y - c / 2, c, c);
    }
    if (z >= 4) cargoBadge(sx, sy - c * 2.4, box, 9);
  }
}
// a plane: its own graphic (a prop freighter, or a jet), its shadow on the ground below, higher in mid-flight
// a sprite's shadow (all black, same shape) and a tinted copy, each made once and kept: a canvas filter applied while
// drawing costs a whole extra pass per sprite every frame (with a few planes in the air it was most of the frame)
const shadowCache = new WeakMap(), tintCache = new WeakMap();
function spriteShadow(img) {
  let c = shadowCache.get(img);
  if (!c) {
    c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    shadowCache.set(img, c);
  }
  return c;
}
function spriteTint(img, filter) {
  let m = tintCache.get(img); if (!m) tintCache.set(img, (m = new Map()));
  let c = m.get(filter);
  if (!c) { c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.filter = filter; g.drawImage(img, 0, 0); m.set(filter, c); }
  return c;
}
function drawPlane(V, sx, sy, ang, z, L) {
  const pid = (FLEET.plane.tiers[workTier(V)] || {}).id, id = V.grounded ? 'cargoplane' : pid === 'jet' || pid === 'cargojet' ? pid : 'cargoplane';
  const s = Math.max(28, z * 2.2), u = clamp((V.t || 0) / Math.max(1, L.path.length - 1), 0, 1), alt = Math.sin(Math.PI * u);   // climbs out, cruises, comes down
  const lift = (V.grounded ? 0 : alt) * Math.max(6, z * 0.9);
  if (!RAS[id]) return;
  const img = RAS[id][s * dpr > 44 ? 0 : 1];
  ctx.save(); ctx.translate(sx + lift * 0.6, sy + lift * 0.9); ctx.rotate(ang);   // the shadow
  ctx.globalAlpha = 0.22 * (0.4 + 0.6 * (1 - alt * 0.5));
  ctx.drawImage(spriteShadow(img), -s / 2 * 0.9, -s / 2 * 0.9, s * 0.9, s * 0.9);
  ctx.restore();
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
  ctx.drawImage(img, -s / 2, -s / 2, s, s);
  if (!V.grounded && id === 'cargoplane') {        // the props spinning
    ctx.fillStyle = 'rgba(40,46,56,0.35)';
    for (const py of [-0.27, 0.27]) { ctx.beginPath(); ctx.ellipse(-s * 0.13, py * s, s * 0.03, s * 0.11 * (0.7 + 0.3 * Math.sin(game.time * 40)), 0, 0, Math.PI * 2); ctx.fill(); }
  } else if (!V.grounded) {                        // jet exhaust
    ctx.fillStyle = 'rgba(255,190,110,0.55)';
    for (const py of [-0.24, 0.24]) { ctx.beginPath(); ctx.ellipse(-s * 0.3, py * s, s * 0.05 * (0.8 + 0.2 * Math.sin(game.time * 30)), s * 0.025, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
// a stone bridge: deck, edges and piers (a dashed line while you're planning it)
function drawBridge(s0, b, z, ghost = null, up = false) {
  if (b < 0) return;
  const [ax, ay] = toScreen(...tileCenter(s0)), [bx, by] = toScreen(...tileCenter(b));
  const seg = (ox = 0, oy = 0) => { ctx.beginPath(); ctx.moveTo(ax + ox, ay + oy); ctx.lineTo(bx + ox, by + oy); };
  ctx.lineCap = 'butt';
  if (ghost) { seg(); ctx.setLineDash([6, 6]); ctx.lineWidth = Math.max(3, z * 0.8); ctx.strokeStyle = ghost; ctx.stroke(); ctx.setLineDash([]); return; }
  if (z < 2) { seg(); ctx.lineWidth = Math.max(1.5, z * 0.9); ctx.strokeStyle = '#8b8376'; ctx.stroke(); return; }
  const w = z * 0.8, len = Math.hypot(bx - ax, by - ay) / z;
  seg(z * 0.18, z * 0.3); ctx.lineWidth = w; ctx.strokeStyle = 'rgba(10,30,50,0.3)'; ctx.stroke();   // shadow
  ctx.fillStyle = '#4f4a44';
  for (let k = 1, n = Math.max(1, Math.round(len / 3)); k < n; k++) {   // piers every ~3 tiles
    const t = k / n, px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
    ctx.beginPath(); ctx.arc(px, py, w * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  seg(); ctx.lineWidth = w + Math.max(2, z * 0.14); ctx.strokeStyle = '#4f4a44'; ctx.stroke();
  seg(); ctx.lineWidth = w; ctx.strokeStyle = '#b3aa9b'; ctx.stroke();
  seg(); ctx.setLineDash([Math.max(1, z * 0.06), Math.max(2, z * 0.42)]); ctx.lineWidth = w * 0.9; ctx.strokeStyle = '#958c7e'; ctx.stroke(); ctx.setLineDash([]);
  if (up) {                                        // upgraded: a second deck alongside, on steel girders
    const L = Math.hypot(bx - ax, by - ay) || 1, ox = -(by - ay) / L * w * 1.05, oy = (bx - ax) / L * w * 1.05;
    seg(ox, oy); ctx.lineWidth = w + Math.max(2, z * 0.14); ctx.strokeStyle = '#3d4652'; ctx.stroke();
    seg(ox, oy); ctx.lineWidth = w; ctx.strokeStyle = '#9aa3ae'; ctx.stroke();
    seg(ox / 2, oy / 2); ctx.setLineDash([Math.max(2, z * 0.2), Math.max(2, z * 0.5)]); ctx.lineWidth = Math.max(1, z * 0.07); ctx.strokeStyle = '#c33f2f'; ctx.stroke(); ctx.setLineDash([]);
  }
}
// a small badge: an icon and a number (troops in green)
function badge(sx, sy, n, { color = '#7bd389', bg = 'rgba(14,30,18,0.92)', icon = 'soldier', size = 11 } = {}) {
  const w = pill(sx, sy, '  ' + fmtNum(n), { fg: color, bg, border: color, size, bold: 800, dot: bg });
  if (RAS[icon]) ctx.drawImage(RAS[icon][1], sx - w / 2 + 1, sy - size * 0.85, size * 1.7, size * 1.7);
}
// troops: garrisons show how many they hold, marching columns move along their route
function drawTroops(z) {
  const helm = unitStats().helm;
  if (z >= 0.4) for (const b of game.buildings) {
    if ((b.type !== 'base' && b.type !== 'fort' && !(b.type === 'settlement' && (b.units || 0) >= 1)) || !owner[b.i] || underway(b)) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    badge(sx, sy + Math.max(14, z * 1.1), Math.floor(b.units || 0), { size: 10, icon: helm });
  }
  for (const a of game.armies) {
    const [sx, sy] = toScreen(a.x, a.y);
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    if (a.k + 1 < a.pts.length) {                  // the road ahead, faintly
      ctx.beginPath(); ctx.moveTo(sx, sy);
      for (let k = a.k + 1; k < a.pts.length; k++) { const [px, py] = toScreen(...a.pts[k]); ctx.lineTo(px, py); }
      ctx.setLineDash([3, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = a.purpose === 'attack' ? 'rgba(255,170,120,0.55)' : 'rgba(123,211,137,0.45)'; ctx.stroke(); ctx.setLineDash([]);
    }
    badge(sx, sy, a.n, { size: 11, icon: helm });
  }
  for (const at of game.attacks) {
    if (at.units < 0.5 && at.coming >= 0.5) continue;
    if (at.mx == null) { at.mx = at.lx; at.my = at.ly; }
    at.mx += (at.lx - at.mx) * 0.15; at.my += (at.ly - at.my) * 0.15;
    const [sx, sy] = toScreen(at.mx, at.my);
    badge(sx, sy, at.units, { size: 13, bg: 'rgba(40,24,10,0.92)', icon: helm });
  }
  // your cars, at the tier each is working at, with what they carry up close
  if (z < 1.2) return;
  for (const v of game.cars) {
    const [sx, sy] = toScreen(v.x, v.y);
    if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) continue;
    const size = clamp(z * 1.15, 12, 34), spr = (v.space && RAS['sp_' + tierOf(v).id]) || RAS[tierOf(v).id];   // in space gear on an airless world
    if (v.pts && v.ride && v.ride[v.k]) {           // riding the train: on a flatcar, a locomotive ahead
      const C = liveCountry(v.country), id = (FLEET.rail.tiers[Math.max(0, trainTier(C, -1, fleetTarget('rail')))] || FLEET.rail.tiers[0]).id, look = TRAIN_LOOK[id] || TRAIN_LOOK.steamtrain;
      const len = size * 1.05, wid = size * 0.42;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(v.ang || 0);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-len / 2 + 1, -wid / 2 + 2, len * 2.1, wid);
      ctx.fillStyle = '#4a4f57'; ctx.fillRect(-len / 2, -wid / 2, len, wid);                  // the flatcar
      ctx.fillStyle = look.body; ctx.fillRect(len * 0.55, -wid / 2, len, wid);                // the locomotive
      ctx.fillStyle = look.top; ctx.fillRect(len * 0.62, -wid * 0.32, len * 0.55, wid * 0.64);
      ctx.fillStyle = look.stripe; ctx.fillRect(len * 0.55, -wid * 0.08, len, wid * 0.16);
      ctx.restore();
    }
    ctx.save(); ctx.translate(sx, sy);
    if (Math.cos(v.ang || 0) < 0) ctx.scale(-1, 1);
    if (v.wait > 0) ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(game.time * 8));   // being refitted
    if (spr) ctx.drawImage(spr[size * dpr > 44 ? 0 : 1], -size / 2, -size * 0.6, size, size);
    ctx.restore();
    const tow = game.shuttles.find(sh => sh.towing === v.id && sh.w === WORLD);
    if (tow && RAS.shuttle) {                        // a reusable rocket on a trailer, lying down behind its truck
      const a = (v.ang || 0), rs = size * 1.6;
      ctx.save(); ctx.translate(sx - Math.cos(a) * size * 1.1, sy - Math.sin(a) * size * 1.1); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#3d434a'; ctx.fillRect(-rs * 0.18, -rs * 0.45, rs * 0.36, rs * 0.9);
      ctx.drawImage(RAS.shuttle[rs * dpr > 44 ? 0 : 1], -rs / 2, -rs / 2, rs, rs);
      ctx.restore();
    }
    if (z >= 5 && carLoad(v) >= 1) cargoBadge(sx, sy - size * 0.85, v.cargo, 9);
  }
}
