'use strict';
// Game Trial · js/18-solar-system.js · The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world.
// Part 18 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
// v89 (owner: "obviously stop drawing things from a far out zoom, but everything is relative. Porters shrink away before
// large cargo vessels and planes"): below these zooms a vehicle is too small to matter and isn't drawn, smallest first.
// Porters go below 1.2 (as before, in drawTroops), trains below 0.6, boats below 0.4, planes below 0.3. (AI's numbers)
const SEEN_FROM = { car: 1.2, rail: 0.6, boat: 0.4, plane: 0.3 };
function drawVehicles(z) {
  for (const V of game.idleFleet || []) {          // boats, trains and planes with no route left (and planes that came down)
    if (V.kind === 'rail' || z < (SEEN_FROM[V.kind] || 0)) continue;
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
  for (const L of game.links) {
   if (z < (SEEN_FROM[L.kind === 'sea' ? 'boat' : L.kind === 'air' ? 'plane' : 'rail'] || 0)) continue;   // too far out to see this route's vehicles
   for (const V of L.ships || []) {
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
    if (V.refit > 0 || V.porter != null) pill(sx, sy - Math.max(14, z * 1.2) - 16, V.refit > 0 ? 'Line closed · ' + Math.ceil(V.refit) + 's' : 'Parts on the way', { size: 10, fg: '#ffd17b' });
    else if (V.stalled) trainWarn(sx, sy - Math.max(14, z * 1.2) - (V.cargo && z >= 2 ? 14 : 0));   // (1.64.2) out of fuel: a red ! to tap

   }
  }
  drawYards(z);
  // routes with nothing on them yet: a note at each end's hub, so you know to buy some
  if (z >= 2) for (const L of game.links) if (!(L.ships || []).length) {
    const [sx, sy] = toScreen(...tileCenter(L.a));
    pill(sx, sy - Math.max(16, z * 1.3), L.kind === 'sea' ? 'no boats' : 'no planes', { size: 9.5, fg: '#f0a64a' });
  }
}
// (1.64.2, owner: "just put a small red exclamation mark over it that explains when clicked on") a train that can't run
// for want of fuel carries a small red ! (tapped: trainWarnTap says why and what it needs)
function trainWarn(sx, sy) {
  ctx.fillStyle = '#e8423a'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', sx, sy + 0.5);
}
// a tap on a stalled train's !: what it burns, and what to do (true when it was one)
function trainWarnTap(x, y) {
  if (cam.zoom < (SEEN_FROM.rail || 0)) return false;
  for (const L of game.links) for (const V of L.ships || []) {
    if (V.kind !== 'rail' || !V.stalled || V.transit > 0) continue;
    const [wx, wy] = vehiclePos(L, V), [sx, sy] = toScreen(wx, wy), z = cam.zoom;
    const my = sy - Math.max(14, z * 1.2) - (V.refit || V.porter != null ? 16 : V.cargo && z >= 2 ? 14 : 0);
    if (Math.hypot(sx - x, my - y) > 16 && Math.hypot(sx - x, sy - y) > Math.max(12, z * 0.8)) continue;
    if (V.refit > 0 || V.porter != null) {
      notify('🚂 Trackside upgrade', V.refit > 0 ? 'The line reopens in ' + Math.ceil(V.refit) + ' seconds.' : 'A porter is bringing upgrade materials.');
      return true;
    }
    const C = countryAt(V.dir > 0 ? L.a : L.b), R = game.research.done, T = FLEET.rail.tiers, ways = [];
    if (!T[0].tech || R.has(T[0].tech)) ways.push('wood (steam trains)');
    if (R.has(T[1].tech) && (V.paid || 0) >= 1) ways.push('oil (diesel trains)');
    if (R.has(T[2].tech) && (V.paid || 0) >= 2) ways.push(`${T[2].mw} MW of spare power (electric trains)`);
    const goal = V.fieldGoal || fleetTarget('rail');
    const help = goal > (V.paid ?? 0) ? ' Upgrade pending. Materials still needed from the departure territory include ' + costText(railParts(V, goal)) + '. Between stations a free porter needs a land route to the train.' : '';
    notify('🚂 This train has no fuel', `It is standing still until ${C ? C.short : 'its territory'} has ${ways.join(', or ')}. Bring some in or free up some power, and it sets off again by itself.` + help, [{ label: 'OK', act: () => {} }]);
    return true;
  }
  return false;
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
  if (V.stalled) { const [x, y] = at(V.t), [sx, sy] = toScreen(x, y); if (z >= 1.5 && !V.refit && V.porter == null) pill(sx, sy + Math.max(12, z), 'no fuel or power', { size: 9.5, fg: '#ff7a6b' }); return; }
  if (id === 'steamtrain' && z >= 2) {             // smoke from the stack, drifting back
    const [x, y] = at(V.t), [sx, sy] = toScreen(x, y);
    for (let k = 0; k < 5; k++) {
      const f = (game.time * 0.9 + k / 5) % 1, sz = wid * (0.4 + f * 1.2);
      ctx.fillStyle = `rgba(200,200,200,${0.45 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(sx + Math.sin(f * 7 + k) * wid * 0.4, sy - f * len * 1.2 - wid * 0.4, sz, 0, Math.PI * 2); ctx.fill();
    }
  }
}
const RES_COLOR = { wood: '#8a5a34', stone: '#9aa1a8', iron: '#b4613d', oil: '#2b2f36', wheat: '#e0bc4e', uranium: '#7ee05a', gold: '#f2c14e', silicon: '#d8dde6', cobalt: '#3b62c4', chips: '#2f8f5a', batteries: '#e0e36a', rfuel: '#dfe8ef', water: '#3a9be0' };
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
// (1.81, owner) badges that would lie on top of one another become one, with their total (your garrisons and marching
// troops; attacks and raids keep their own). They part again as you zoom in.
let nameBoxes = [];                                // where the names stood in the last picture: a badge under one moves below it
function badgeGroups(L) {
  const out = [];
  for (const b of L) { const h = nameBoxes.find(q => Math.abs(q.x - b.x) < q.w * 0.35 + 24 && b.y > q.y0 - 4 && b.y < q.y1 + 10); if (h) b.y = h.y1 + 12; }
  L.sort((p, q) => q.n - p.n);
  for (const b of L) {
    const w = 34 + String(fmtNum(b.n)).length * 7, g = out.find(o => Math.abs(o.x - b.x) < (o.w + w) / 2 - 4 && Math.abs(o.y - b.y) < 20);
    if (g) { g.n += b.n; g.k++; g.w = 34 + String(fmtNum(g.n)).length * 7; } else out.push({ x: b.x, y: b.y, n: b.n, w, k: 1, size: b.size });
  }
  return out;
}
// troops: garrisons show how many they hold, marching columns move along their route
function drawTroops(z) {
  const helm = unitStats().helm, all = [];
  if (z >= 0.4) for (const b of game.buildings) {
    if ((b.type !== 'base' && b.type !== 'fort' && !(b.type === 'settlement' && (b.units || 0) >= 1)) || !owner[b.i] || underway(b)) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    all.push({ x: sx, y: sy + Math.max(14, z * 1.1), n: Math.floor(b.units || 0), size: 10 });
  }
  for (const a of game.armies) {
    const [sx, sy] = toScreen(a.x, a.y);
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    if (a.k + 1 < a.pts.length) {                  // the road ahead, faintly
      ctx.beginPath(); ctx.moveTo(sx, sy);
      for (let k = a.k + 1; k < a.pts.length; k++) { const [px, py] = toScreen(...a.pts[k]); ctx.lineTo(px, py); }
      ctx.setLineDash([3, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = a.purpose === 'attack' || a.raid ? 'rgba(255,170,120,0.55)' : 'rgba(123,211,137,0.45)'; ctx.stroke(); ctx.setLineDash([]);
    }
    all.push({ x: sx, y: sy, n: Math.floor(a.n), size: 11 });
  }
  supplyDraw(z);                                   // 2.0: supply lines
  for (const g of badgeGroups(all)) badge(g.x, g.y, g.n, { size: g.k > 1 ? 11 : g.size, icon: helm });
  for (const at of game.attacks) {
    if (at.units < 0.5 && at.coming >= 0.5) continue;
    if (at.mx == null) { at.mx = at.lx; at.my = at.ly; }
    at.mx += (at.lx - at.mx) * 0.15; at.my += (at.ly - at.my) * 0.15;
    const [sx, sy] = toScreen(at.mx, at.my);
    at.peak = Math.max(at.peak || 0, at.units + (at.coming || 0));
    if (sx < -80 || sy < -60 || sx > cw+80 || sy > ch+60) continue;
    badge(sx, sy, at.units, { size: 13, bg: 'rgba(40,24,10,0.92)', icon: helm });
    troopBar(sx, sy + 14, at.units / at.peak, '#f2c14e', z);   // (2026-12-17) what is left of it
  }
  // your cars, at the tier each is working at, with what they carry up close
  if (z < SEEN_FROM.car) return;
  // (R01-P4, Grok's review) each hauler is placed with one setTransform from the frame's own, instead of a save and
  // restore of the whole canvas state per hauler (thousands of them on screen); the shuttles being towed are looked up
  // once a frame, not once per hauler. The picture is the same.
  const T0 = ctx.getTransform(), towing = new Map();
  for (const sh of game.shuttles) if (sh.towing != null && sh.w === WORLD && !towing.has(sh.towing)) towing.set(sh.towing, sh);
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
    if (spr) {
      const f = Math.cos(v.ang || 0) < 0 ? -1 : 1, al = ctx.globalAlpha;
      ctx.setTransform(T0.a * f, T0.b * f, T0.c, T0.d, T0.a * sx + T0.c * sy + T0.e, T0.b * sx + T0.d * sy + T0.f);
      if (v.wait > 0) ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(game.time * 8));   // being refitted
      ctx.drawImage(spr[size * dpr > 44 ? 0 : 1], -size / 2, -size * 0.6, size, size);
      ctx.globalAlpha = al; ctx.setTransform(T0.a, T0.b, T0.c, T0.d, T0.e, T0.f);   // (six numbers: older Safari)
    }
    const tow = towing.get(v.id);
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
// ---------- the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other
// planets are where they really are (seen from here). Click one of your worlds to go there. ----------
let skyHide = null;                                // the body you're standing on: drawn as the map, not in the sky
function skyShift() {
  const me = WORLD && LOCK[WORLDS[WORLD].body];
  if (!me) return null;
  const [bx, by] = me.pos();
  return [DISK.cx - bx, DISK.cy - by];
}
// where each world sits, in this world's sky
function skyWorldPos(w) {
  const d = skyShift();
  if (!d) return null;
  const [x, y] = w === 0 ? [DISK.cx, DISK.cy] : LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].pos() : [NaN, NaN]; if (!Number.isFinite(x)) return null;   // (2.0: a star's world is nowhere in this sky)
  return [x + d[0], y + d[1]];
}
function drawHomeInSky(z) {
  const [sx, sy] = toScreen(DISK.cx, DISK.cy), r = Math.max(3, DISK.R * z);
  if (sx < -r || sy < -r || sx > cw + r || sy > ch + r) return;
  const g = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.1, sx, sy, r);
  g.addColorStop(0, '#7fc28a'); g.addColorStop(0.55, '#3f7fb8'); g.addColorStop(1, '#1d3d66');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,210,255,0.5)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.stroke();
}
function drawForeignSky(z) {
  const d = skyShift();
  if (!d) return;
  const ox = cam.x, oy = cam.y;
  cam.x -= d[0]; cam.y -= d[1];
  skyHide = WORLDS[WORLD].body;
  try { drawSun(z); drawVulcan(z); drawOuterBodies(z); if (skyHide !== 'moon') drawMoon(z); drawHomeInSky(z); }
  finally { cam.x = ox; cam.y = oy; skyHide = null; }
  // your other worlds: a label to click
  if (DISK.R * z > cw * 0.25) return;              // still close in: no labels over the map
  for (const P of WORLDS) {
    if (P.id === WORLD) continue;
    const p = skyWorldPos(P.id);
    if (!p) continue;
    const [sx, sy] = toScreen(...p), r = P.id === 0 ? DISK.R * z : (LOCK[P.body] ? LOCK[P.body].r() * z : 4);
    if (sx < -80 || sy < -80 || sx > cw + 80 || sy > ch + 80) continue;
    pill(sx, sy + Math.max(10, r) + 14, `${P.short}${worldGenerated(P.id) ? '' : ' (unvisited)'} · ${say('click', 'tap')} to go`, { size: 11, fg: '#9fd0ff' });
  }
}
// a click on another world in the sky: go there
function foreignSkyClick(wx, wy) {
  if (!WORLD) return false;
  for (const P of WORLDS) {
    if (P.id === WORLD) continue;
    const p = skyWorldPos(P.id);
    if (!p) continue;
    const r = P.id === 0 ? DISK.R : LOCK[P.body] ? LOCK[P.body].r() : 10;
    if (Math.hypot(wx - p[0], wy - p[1]) < Math.max(r * 1.15, 30 / cam.zoom)) {
      viewWorld(P.id);
      if (!camOf[P.id]) { cam.x = DISK.cx; cam.y = DISK.cy; cam.zoom = fitZoom(); }
      toast(`Now on ${P.id ? WORLDS[P.id].name : 'your home world'}`);
      return true;
    }
  }
  return false;
}
// Still pictures of things that only change when the camera moves (the route lines): while the camera keeps still, the
// lines are drawn once into a canvas of their own and that picture is put on screen each frame (on a big realm, hundreds
// of dashed routes are a lot to draw 60 times a second). While the camera moves they are drawn straight, as before.
const linkLayer = { c: null, g: null, key: '', last: '' };
function cachedLayer(L, key, draw) {
  if (L.c && L.key === key) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.c, 0, 0); ctx.restore(); return; }
  if (L.last !== key) { L.last = key; draw(); return; }       // still moving: drawn straight
  if (!L.c) { L.c = document.createElement('canvas'); L.g = L.c.getContext('2d'); patchBeginPath(L.g); }
  if (L.c.width !== canvas.width || L.c.height !== canvas.height) { L.c.width = canvas.width; L.c.height = canvas.height; }
  const main = ctx;
  ctx = L.g; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, L.c.width, L.c.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  try { draw(); } finally { ctx = main; }
  L.key = key;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.c, 0, 0); ctx.restore();
}
// a hub's map icon (dark disc and its picture), drawn once per kind and screen sharpness
const mapIcons = new Map(), iconSeen = new Set();
function mapIcon(type) {
  const k = type + ':' + dpr;
  let c = mapIcons.get(k);
  if (c) return c;
  if (!SPR[type] || !SPR[type].complete || !SPR[type].naturalWidth) return null;
  const px = Math.ceil(16 * dpr);
  c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'); g.scale(px / 16, px / 16);
  g.beginPath(); g.arc(8, 8, 8, 0, Math.PI * 2); g.fillStyle = 'rgba(20,26,37,0.85)'; g.fill();
  g.drawImage(SPR[type], 0, 0, 16, 16);
  mapIcons.set(k, c);
  return c;
}
function render() {
  setView(true);
  try { render0(); } finally { setView(false); }
}
function render0() {
  picsUse();                                       // (1.57) the planet on screen has its pictures
  nationMarks();                                   // (1.58) allies green, protected blue, enemies red
  if (cam.follow) { const P = WORLDS.find(q => q.body && q.body === cam.follow); if (P) picsAhead(P.id); }   // (1.57) heading there: paint it ahead
  const z = cam.zoom;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the stars and the glow round the rim: not when the whole screen is well inside the map (the map covers them)
  const inDisk = (sx, sy) => { const [wx, wy] = toWorld(sx, sy); return Math.hypot(wx - DISK.cx, wy - DISK.cy) < DISK.R * 0.96; };
  if (!(inDisk(0, 0) && inDisk(cw, 0) && inDisk(0, ch) && inDisk(cw, ch))) drawSpace(z);
  else { ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, cw, ch); }   // (a plain backdrop, in case anything shows through)
  skyFar = z * SUN.dist * 16 < 60;                  // the whole solar system is a speck: no names over it
  GAL.draw(z);                                     // the galaxy (nothing while you're zoomed in at home)
  canvas.style.cursor = '';
  if (!WORLD) {                                    // the sun, moons and planets are drawn around home
    drawSun(z);
    drawVulcan(z);
    drawOuterBodies(z);
    drawMoon(z);
    drawAtmosphere(z);
  } else drawForeignSky(z);                        // from another world: the same sky, seen from there
  if (!WORLD) drawLockHover(z);

  // terrain + territory (1 px per tile, scaled up crisp)
  // crisp pixels up close; smooth scaling when zoomed far out (less shimmer)
  ctx.imageSmoothingEnabled = z < 1.5;
  drawWorldImage(terrainCanvas);
  drawClimateLayer(z);                             // snow, autumn colours, the climate map
  flushLayer(fillLayer); flushLayer(borderLayer);
  drawWorldImage(fillLayer.c);
  if (z < PIXEL_BORDER_BELOW) drawWorldImage(borderLayer.c);
  drawKraalLayer();                                // the Kraal Swarm's land
  ctx.imageSmoothingEnabled = true;

  // visible tile range (check all four screen corners, since the camera can be rotated)
  const corners = [toWorld(0, 0), toWorld(cw, 0), toWorld(0, ch), toWorld(cw, ch)];
  const wx0 = Math.min(...corners.map(c => c[0])), wx1 = Math.max(...corners.map(c => c[0]));
  const wy0 = Math.min(...corners.map(c => c[1])), wy1 = Math.max(...corners.map(c => c[1]));
  const x0 = clamp(Math.floor(wx0) - 1, 0, W - 1), x1 = clamp(Math.ceil(wx1) + 1, 0, W - 1);
  const y0 = clamp(Math.floor(wy0) - 1, 0, H - 1), y1 = clamp(Math.ceil(wy1) + 1, 0, H - 1);

  // close up: border as crisp lines along tile edges that face unowned land/water
  if (z >= PIXEL_BORDER_BELOW) {
    const paths = {};
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = idx(x, y);
      if (!owner[i]) {
        const a = aiOf[i];
        if (!a) continue;
        const q = paths['n' + a] || (paths['n' + a] = new Path2D());
        const [sx, sy] = toScreen(x, y);
        if (x === 0 || aiOf[i - 1] !== a) { q.moveTo(sx, sy); q.lineTo(sx, sy + z); }
        if (x === W - 1 || aiOf[i + 1] !== a) { q.moveTo(sx + z, sy); q.lineTo(sx + z, sy + z); }
        if (y === 0 || aiOf[i - W] !== a) { q.moveTo(sx, sy); q.lineTo(sx + z, sy); }
        if (y === H - 1 || aiOf[i + W] !== a) { q.moveTo(sx, sy + z); q.lineTo(sx + z, sy + z); }
        continue;
      }
      const pk = 'c' + domHex(liveCountry(countryOf[i])), p = paths[pk] || (paths[pk] = new Path2D());
      const [sx, sy] = toScreen(x, y);
      if (x === 0 || !owner[i - 1]) { p.moveTo(sx, sy); p.lineTo(sx, sy + z); }
      if (x === W - 1 || !owner[i + 1]) { p.moveTo(sx + z, sy); p.lineTo(sx + z, sy + z); }
      if (y === 0 || !owner[i - W]) { p.moveTo(sx, sy); p.lineTo(sx + z, sy); }
      if (y === H - 1 || !owner[i + W]) { p.moveTo(sx, sy + z); p.lineTo(sx + z, sy + z); }
    }
    ctx.lineCap = 'square';
    ctx.lineWidth = Math.min(4, 1.5 + z * 0.12);
    for (const key in paths) if (key[0] === 'c') { const c = hexRGB(key.slice(1)); ctx.strokeStyle = `rgb(${c.map(v => Math.round(v * 0.75)).join(',')})`; ctx.stroke(paths[key]); }
    for (const key in paths) if (key[0] === 'n') { ctx.strokeStyle = game.nations[+key.slice(1) - 1].hex; ctx.stroke(paths[key]); }
    ctx.lineCap = 'butt';
  }

  for (const br of game.bridges) drawBridge(br.s, br.b, z, null, !!br.up);
  drawBridgeSel(z);
  drawRoads(z);
  if (WORLD && z >= 3) drawCoolantPipes(z);
  // roads, rail lines and air routes (sea routes aren't drawn: the ships sailing them are enough)
  let sig = 0;
  for (const L of game.links) sig += L.path.length * (L.kind === 'air' ? 3 : L.kind === 'rail' ? 2 : 1);
  cachedLayer(linkLayer, [cam.x, cam.y, z, cam.rot, cw, ch, dpr, WORLD, game.links.length, sig, game.research.done.has('masonry')].join(','), () => {
    for (const L of game.links) if (L.kind === 'road') strokeRoute(L.path, 'road', z);
    for (const L of game.links) if (L.kind === 'rail') strokeRoute(L.path, 'rail', z);
    for (const L of game.links) if (L.kind === 'air') strokeRoute(L.path, 'air', z);
  });

  if (z >= CFG.detailZoom) {
    // detail view: every deposit tile and building as a sprite
    drawDepositsDetail(x0, y0, x1, y1, z);
    for (const b of game.buildings) {
      const x = b.i % W, y = (b.i / W) | 0;
      if (b.type === 'settlement' && x >= x0 - 9 && x <= x1 + 9 && y >= y0 - 9 && y <= y1 + 9) { drawSettlementDetail(b, z); if (z >= TOWN_LIFE.zoom) townLife(b, z); if (WORLD && !terraOf().done) drawDome(b, z); }
    }
    for (const b of game.buildings) {
      const x = b.i % W, y = (b.i / W) | 0;
      if (b.type === 'settlement' || x < x0 || x > x1 || y < y0 || y > y1) continue;
      drawSprite(spriteOf(b), x + 0.5, y + 0.5 + (DRILL_ANIM[b.type] ? drillJolt(b) : 0), z * (b.type === 'solar' ? 1.15 : 1.25), underway(b) ? 0.45 : 1);
      if (z >= 16 && b.fishLane && !b.stopFull && !underway(b) && CFG.buildings[b.type].boat) {
        const l = .85 + (b.fishLane - .85) * (.5 - .5 * Math.cos(game.time * .78 + b.i));
        drawSprite('catch' + CFG.buildings[b.type].boat, x+.5+b.fishDX*l, y+.5+b.fishDY*l, z*.9);
      }
      if (z >= 6 && GROUND_ART[b.type] && !underway(b)) drawGround(b, z);
      if (z >= 6 && DRILL_ANIM[b.type] && !underway(b)) drawDrill(b, z);
    }
    drawWorkers(x0, y0, x1, y1, z);
    drawPadRockets(z, x0, y0, x1, y1);
  } else if (z >= CFG.cityZoom) {
    // middle view: buildings as solid squares
    for (const b of game.buildings) {
      if (b.type === 'settlement') continue;
      const x = b.i % W, y = (b.i / W) | 0;
      if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) continue;
      const [sx, sy] = toScreen(x, y);
      ctx.fillStyle = BLD_COLOR[b.type];
      if (underway(b)) ctx.globalAlpha = 0.45;
      ctx.fillRect(sx + z * 0.12, sy + z * 0.12, z * 0.76, z * 0.76);
      ctx.globalAlpha = 1;
    }
    drawSettlementPixels(z);
  } else {
    // map view: settlements as clusters of pixels, station/port icons. Deposits show as their own coloured ground.
    iconSeen.clear();
    for (const b of game.buildings) {
      if (!linkKind(b.type) && b.type !== 'base' && b.type !== 'fort') continue;
      if (z < 0.6 && !owner[b.i]) continue;
      const [sx, sy] = toScreen(...tileCenter(b.i));
      if (sx < -10 || sy < -10 || sx > cw + 10 || sy > ch + 10) continue;
      const ic = mapIcon(b.type);
      if (!ic) continue;
      const pk = b.type + ':' + Math.round(sx * 2) + ':' + Math.round(sy * 2);   // the same icon on the same spot again (far out, many share a pixel)
      if (iconSeen.has(pk)) continue;
      iconSeen.add(pk);
      ctx.drawImage(ic, sx - 8, sy - 8, 16, 16);
    }
    drawSettlementPixels(z);
  }

  drawVehicles(z);
  if (!WORLD) drawShipments(z);
  drawNavy(z);                                     // 2.0: warships (js/62)
  drawSites(z);
  drawPuffs(z);
  drawEnvoys(z);
  drawRaiders(z);
  drawKraal(z); drawHover(z); drawVelshari(z); drawVsRing(z);
  drawDisasters(z); drawWeather(z); drawClimateLabels(z);   // the climate (2026-12-02)   // the alien encounters
  if (WORLD) drawFlights(z);                       // (rockets flown by hand from another world)
  if (!WORLD) { drawStations(z); drawFlights(z); drawDyson(z); drawStationHint(z); } else { drawReceiverSkyBeams(z); drawOrbitHere(z); drawStationHint(z); }
  drawNukeAims(z); drawVisits(z);                                   // 2.0: the visitors (js/69)
  drawStarWorld(z);                                // 2.0: the look of another star's world (js/65)
  drawBeam(z);                                     // 2.0: the laser array (js/66)
  drawOrbitWar(z); orbHint();                      // 2.0: war between worlds (js/67)
  drawPods(z); drawCometFall(z); drawVisitors(z);  // 2.0: comets, asteroids, pods (js/64)
  drawSky(z);                                      // 2.0: fighters (js/63)
  drawBombers(z); drawIPBMs(z);
  drawBuildPreview(z);
  drawReachHover(z);
  drawSettlementHover(z);
  drawMissiles(z);
  drawDomes(z);
  drawTroops(z);
  drawIdleMarks(z);
  markFound(z);
  drawWallFx(z);
  drawFog();                                       // the haze over what you haven't explored (v94)
  drawExplorers(z);
  drawPick(z);
  drawDiskLabel(z);

  drawCountryLabels(z);
  drawRockets(z);                                  // 2.0.2: every rocket in the air (js/72)
  drawVisitSky(z);                                 // 2.0: the dark of the Leviathan, the song in the Sun (js/69)

  // pushes: gold number at the advancing edge
  for (const p of game.pushes) {
    if (p.lx == null) { const [a, b] = nearestFrontier(p.tx, p.ty); p.lx = a; p.ly = b; }
    if (p.mx == null) { p.mx = p.lx; p.my = p.ly; }
    p.mx += (p.lx - p.mx) * 0.15; p.my += (p.ly - p.my) * 0.15;
    const [sx, sy] = toScreen(p.mx, p.my);
    const label = `${Math.ceil(p.budget)}`;
    const w = pill(sx, sy, label, { fg: '#f2c14e', border: '#f2c14e', size: 13, bold: 800, dot: '#141a25' });
    if (SPR.person.complete) ctx.drawImage(SPR.person, sx - w / 2 + 3, sy - 9, 18, 18);
    troopBar(sx, sy + 14, p.budget / Math.max(1, p.start || p.budget), '#f2c14e', z);   // (2026-12-17) what is left of it
  }

  // a nation's soldiers pushing into your land: the number left, at the advancing edge
  for (const r of game.raids) {
    if (r.lx == null) continue;
    if (r.mx == null) { r.mx = r.lx; r.my = r.ly; }
    r.mx += (r.lx - r.mx) * 0.15; r.my += (r.ly - r.my) * 0.15;
    const [sx, sy] = toScreen(r.mx, r.my), n = game.nations[r.n];
    const w = pill(sx, sy, `  ${Math.ceil(r.budget)}`, { fg: '#fff', bg: 'rgba(60,16,16,0.92)', border: n.hex, size: 13, bold: 800, dot: n.hex });
    const hm = RAS[unitStats(n.R).helm];
    if (hm) ctx.drawImage(hm[1], sx - w / 2 + 2, sy - 11, 21, 21);
    troopBar(sx, sy + 14, r.budget / Math.max(1, r.start || r.budget), n.hex, z);   // (2026-12-17) in the raider's own colour
    townRing(r, z);
  }

  // expeditions
  for (const e of game.expeditions) {
    if (!e.auto) { drawVehicle(e, z); continue; }
    const [sx, sy] = toScreen(e.x, e.y), [tx, ty] = toScreen(e.tx, e.ty);
    ctx.setLineDash([2, 9]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#f2c14e';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.setLineDash([]); ctx.lineCap = 'butt';
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tx, ty, 9, 0, Math.PI * 2); ctx.stroke();
    const overWater = biome[idx(Math.floor(e.x), Math.floor(e.y))] === OCEAN;
    ctx.beginPath(); ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#141a25'; ctx.fill(); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2.5; ctx.stroke();
    const spr = overWater ? SPR.boat : SPR.truck;
    if (spr.complete) ctx.drawImage(spr, sx - 13, sy - 13, 26, 26);
    const eta = Math.hypot(e.tx - e.x, e.ty - e.y) / CFG.expeditionSpeed;
    pill(sx, sy + 30, `${e.n} people · ${eta.toFixed(0)}s`, { dot: '#f2c14e', size: 11 });
  }

  // floating texts
  for (const f of game.floats) {
    const [sx, sy] = toScreen(f.x, f.y);
    ctx.globalAlpha = clamp(1.7 - f.t / 1.4, 0, 1);
    pill(sx, sy - 18 - f.t * 22, f.text, { fg: f.color, size: 12 });
    ctx.globalAlpha = 1;
  }
}

// Forests and deposits up close. Each tile gets a patch of ground (forest floor, gravel, rust-stained earth)
// and one to three pieces picked by the tile's own hash: mixed trees with stands of conifers, boulders and
// rubble, ore chunks with bright flecks. Thick in the middle of a deposit, thinner and smaller at its edge.
const GROUND = { forest: 'rgba(32,62,30,0.36)', stone: 'rgba(118,122,126,0.38)', iron: 'rgba(120,66,44,0.42)',
  gold: 'rgba(160,120,30,0.35)', oil: 'rgba(10,10,12,0.45)', wheat: 'rgba(150,110,30,0.18)', uranium: 'rgba(60,140,40,0.35)', silicon: 'rgba(220,226,236,0.4)', cobalt: 'rgba(50,90,190,0.4)' };
const ROCKS = { stone: ['rockA', 'rockB', 'rockC'], iron: ['oreA', 'oreB', 'oreC'] };
function drawDepositsDetail(x0, y0, x1, y1, z) {
  const ground = { forest: new Path2D(), stone: new Path2D(), iron: new Path2D(), gold: new Path2D(), oil: new Path2D(), wheat: new Path2D(), uranium: new Path2D(), silicon: new Path2D(), cobalt: new Path2D() };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dep = depositOf[idx(x, y)];
    if (!depVisible(dep)) continue;
    const [sx, sy] = toScreen(x + 0.5 + (hash2(x, y, 31) - 0.5) * 0.3, y + 0.5 + (hash2(x, y, 32) - 0.5) * 0.3);
    const r = z * (0.62 + hash2(x, y, 33) * 0.2), g = ground[deposits[dep].type];
    g.moveTo(sx + r, sy); g.arc(sx, sy, r, 0, Math.PI * 2);
  }
  for (const t in ground) { ctx.fillStyle = GROUND[t]; ctx.fill(ground[t]); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {     // row by row, so nearer rows overlap the ones behind
    const i = idx(x, y), dep = depositOf[i];
    if (!depVisible(dep) || building[i]) continue;
    const t = deposits[dep].type;
    if (t === 'wheat' || t === 'gold' || t === 'oil' || t === 'uranium' || t === 'silicon' || t === 'cobalt') {
      const h1 = hash2(x, y, 21);
      if (t === 'wheat') { drawSprite('wheatTile', x + 0.3, y + 0.5, z * 0.9); drawSprite('wheatTile', x + 0.75, y + 0.55, z * 0.85); }
      else drawSprite(DEP_SPRITE[t], x + 0.5 + (h1 - 0.5) * 0.4, y + 0.5, z * (t === 'oil' ? 0.9 : 0.8 + h1 * 0.4));
      continue;
    }
    let same = 0;
    for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && depositOf[idx(x + dx, y + dy)] === dep) same++;
    const inner = same === 4, n = inner ? (t === 'forest' ? 2 : 2 + (hash2(x, y, 41) < 0.35 ? 1 : 0)) : 1;
    const pine = t === 'forest' && vnoise(x / 7, y / 7, 99) > 0.56;   // conifers come in stands
    for (let k = 0; k < n; k++) {
      const h1 = hash2(x + k * 17, y, 21), h2 = hash2(x, y + k * 17, 22), h3 = hash2(x + k * 5, y + k * 3, 23);
      const wx = x + 0.5 + (h1 - 0.5) * 0.85, wy = y + 0.5 + (h2 - 0.5) * 0.6 + (k - (n - 1) / 2) * 0.3;
      if (t === 'forest') {
        const name = pine ? (h3 < 0.78 ? 'treeC' : 'treeB') : h3 < 0.42 ? 'treeA' : h3 < 0.76 ? 'treeB' : h3 < 0.92 ? 'treeD' : 'treeC';
        drawSprite(name, wx, wy, z * (1.75 + h1 * 0.9) * (inner ? 1 : 0.78));
      } else {
        const big = inner && k === 0, name = ROCKS[t][big ? (h3 < 0.6 ? 0 : 1) : h3 < 0.3 ? 0 : h3 < 0.65 ? 1 : 2];
        drawSprite(name, wx, wy, z * (big ? 2.1 + h1 * 0.6 : 1.35 + h1 * 0.7));
      }
    }
  }
}

// The houses around a settlement are drawn, not built: more of them (and bigger ones) as it grows.
// Always the same spots for the same settlement, skipping water, deposits and real buildings.
function sprawlOf(b) {
  const lvl = settlementLevel(b), n = Math.min(26, Math.floor(settlementCap(b) / 8));
  if (b._n === n && b._lvl === lvl) return b.sprawl;
  const side = sideOf(b.i), cx = b.i % W, cy = (b.i / W) | 0, out = [], used = new Set([b.i]);
  for (let k = 0; k < 90 && out.length < n; k++) {
    const a = hash2(b.i % 9973, k, 71) * Math.PI * 2, rad = 1.7 + hash2(b.i % 9973, k, 72) * (1.2 + Math.sqrt(k) * 0.55);
    const x = Math.round(cx + Math.cos(a) * rad), y = Math.round(cy + Math.sin(a) * rad);
    if (!inb(x, y)) continue;
    const t = idx(x, y);
    if (used.has(t) || !isLand(t) || sideOf(t) !== side || building[t] || hasDep(t)) continue;
    used.add(t);
    out.push({ x, y, type: lvl >= 3 && rad < 3.2 ? 'house3' : lvl >= 2 && rad < 3.8 ? 'house2' : 'house' });
  }
  out.sort((p, q) => p.y - q.y);
  b._n = n; b._lvl = lvl; b.sprawl = out;
  return out;
}
const OWN_HEX = '#2f7de1';
function drawSettlementDetail(b, z) {
  const x = b.i % W, y = (b.i / W) | 0, lvl = settlementLevel(b);
  const HK = { house: 'h1', house2: 'h2', house3: 'h3' };   // in the style of the age its owner has reached (v90)
  for (const h of sprawlOf(b)) drawSprite(ageSpriteFor(b, HK[h.type], h.type), h.x + 0.5, h.y + 0.5, z * (h.type === 'house' ? 1.2 : 1.0));
  if (b.rk) drawSprite(rkTowerSprite(b), x + 0.5, y + 0.1, z * (2.6 + lvl * 0.35));   // (1.67) the rocket that founded it, as its tower
  else drawSprite(ageSpriteFor(b, 'c' + lvl, 'settle' + (lvl + 1)), x + 0.5, y + 0.3, z * (2.5 + lvl * 0.35));
}
// (2026-12-17, owner: a livelier settlement "on all versions of settlements… it will only show up when you are zoomed in
// very closely") smoke from the chimneys, a flag in its owner's colour, people walking between the houses. Every
// settlement of every age, yours and the nations'; only from TOWN_LIFE.zoom in, so it costs nothing further out. The
// zoom, the counts and the look are the AI's.
const TOWN_LIFE = { zoom: 20, people: [3, 5, 7, 9], smoke: [2, 3, 4, 5] };
function townLife(b, z) {
  if (isRuin(b)) return;
  const [cx, cy] = toScreen(...tileCenter(b.i));
  if (cx < -z * 8 || cy < -z * 8 || cx > cw + z * 8 || cy > ch + z * 8) return;
  const T = game.time, lvl = settlementLevel(b), hs = sprawlOf(b), seed = b.i % 997;
  const n = aiOf[b.i] ? game.nations[aiOf[b.i] - 1] : null, col = n ? n.hex : OWN_HEX;
  // smoke: soft grey puffs rising and drifting from a few chimneys
  for (let k = 0; k < Math.min(TOWN_LIFE.smoke[lvl] || 2, hs.length); k++) {
    const h = hs[(k * 7 + seed) % hs.length], [hx, hy] = toScreen(h.x + 0.5, h.y + 0.5);
    for (let j = 0; j < 3; j++) {
      const f = ((T * 0.35 + j / 3 + k * 0.17 + seed * 0.01) % 1), r = z * (0.12 + f * 0.28);
      ctx.fillStyle = `rgba(215,215,220,${0.45 * (1 - f)})`;
      ctx.beginPath(); ctx.arc(hx + z * (0.15 + f * 0.5 + Math.sin(T + j) * 0.05), hy - z * (0.45 + f * 1.3), r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // the flag: a pole beside the town's heart, the cloth waving
  const fx = cx + z * (1.1 + lvl * 0.15), fy = cy - z * 0.2, ph = z * (1.6 + lvl * 0.2), fw = z * 0.75, fh = z * 0.45;
  ctx.strokeStyle = '#3b3128'; ctx.lineWidth = Math.max(1, z * 0.06); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - ph); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx, fy - ph);
  for (let s = 0; s <= 6; s++) ctx.lineTo(fx + fw * s / 6, fy - ph + Math.sin(T * 4 + s * 0.9) * fh * 0.12 * s / 6);
  for (let s = 6; s >= 0; s--) ctx.lineTo(fx + fw * s / 6, fy - ph + fh + Math.sin(T * 4 + s * 0.9) * fh * 0.12 * s / 6);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  // people: little figures walking to and fro between the heart and the houses
  const era = Math.max(0,AGE_STYLE[ageOf(b)][0]-1);
  const np = Math.min(TOWN_LIFE.people[lvl] || 3, hs.length + 2);
  for (let k = 0; k < np; k++) {
    const h = hs.length ? hs[(k * 5 + seed) % hs.length] : { x: b.i % W + 1, y: ((b.i / W) | 0) + 1 };
    const [hx, hy] = toScreen(h.x + 0.5, h.y + 0.9), sp = 0.08 + (k % 3) * 0.03, f = (Math.sin(T * sp * 6 + k * 2.1 + seed) + 1) / 2;
    const px = cx + (hx - cx) * f, py = cy + z * 0.6 + (hy - cy - z * 0.6) * f;
    if (px < -20 || px > cw+20 || py < -20 || py > ch+20) continue;
    const facing = (hx-cx)*Math.cos(T*sp*6+k*2.1+seed)<0 ? 4 : 0;
    const frame = townWalker(era,(k+seed)%6, facing + (Math.floor(T*8+k)%4));
    ctx.drawImage(frame,Math.round(px-z*.4),Math.round(py-z*.525),z*.8,z*.6);
  }
}
// Zoomed out, a settlement is drawn as what it is: a cluster of little coloured blocks, one per house, in the same
// spots as its houses up close. Red roofs for houses, blue for apartments, pale grey for city blocks, and a bright
// block at the centre. A hamlet is a few specks; a city is a patch you can't miss. No icons to cover the map.
const PIXEL = { house: '#d9694a', house2: '#6f97c4', house3: '#d3dbe4' };
// (1.56) the dots only change when the camera moves or a settlement grows, shrinks, ages or falls: while neither happens
// they are one still picture (cachedLayer), not thousands of little squares a frame
const settleLayer = { c: null, g: null, key: '', last: '' };
function drawSettlementPixels(z) {
  if (z < 0.15) return;                            // from orbit the whole disk is only a few pixels
  let h = 0, n = 0;
  for (const b of game.buildings) if (b.type === 'settlement') { sprawlOf(b); h = (Math.imul(h, 31) + b.i * 7 + b._n * 13 + b._lvl * 17 + ageOf(b) * 19 + (isRuin(b) ? 5 : 0)) | 0; n++; }
  cachedLayer(settleLayer, [cam.x, cam.y, z, cam.rot, cw, ch, dpr, WORLD, n, h].join(), () => drawSettlementPixels0(z));
}
function drawSettlementPixels0(z) {
  const px = Math.max(z * 0.82, 1.7), edge = px >= 4 ? 1 : 0.5;
  // zoomed far out, a settlement's houses pile up on a few pixels: only the top one on each half-pixel spot is drawn
  // (it covers the ones under it), so a big realm isn't thousands of tiny squares a frame
  const far = z < 0.7, top = far ? new Map() : null;
  const dot = (wx, wy, size, color) => {
    const [sx, sy] = toScreen(wx + 0.5, wy + 0.5);
    if (far) { top.set(((Math.round(sx * 2) + 4096) * 16384 + Math.round(sy * 2) + 4096) * 2 + (size > px ? 1 : 0), [sx, sy, size, color]); return; }
    ctx.fillStyle = 'rgba(20,26,37,0.85)'; ctx.fillRect(sx - size / 2 - edge, sy - size / 2 - edge, size + edge * 2, size + edge * 2);
    ctx.fillStyle = color; ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
  };
  for (const b of game.buildings) {
    if (b.type !== 'settlement') continue;
    const [cx, cy] = toScreen(...tileCenter(b.i));
    if (cx < -60 || cy < -60 || cx > cw + 60 || cy > ch + 60) continue;
    for (const h of sprawlOf(b)) dot(h.x, h.y, px, agePixel(b, h.type) || PIXEL[h.type]);   // the age's colours (v90)
    dot(b.i % W, (b.i / W) | 0, px * 1.5, isRuin(b) ? '#6b6258' : '#f2d98a');
  }
  // (1.56) the gathered dots are drawn once, after every settlement is in (it ran inside the loop: once per settlement)
  if (far) { for (const [sx, sy, size, color] of top.values()) { ctx.fillStyle = 'rgba(20,26,37,0.85)'; ctx.fillRect(sx - size / 2 - edge, sy - size / 2 - edge, size + edge * 2, size + edge * 2); ctx.fillStyle = color; ctx.fillRect(sx - size / 2, sy - size / 2, size, size); } top.clear(); }
}
function reachRing(i, color, z, dash = [7, 6], R = CFG.settlement.reach) {
  const [sx, sy] = toScreen(...tileCenter(i));
  ctx.beginPath(); ctx.arc(sx, sy, (R + 0.5) * z, 0, Math.PI * 2);
  ctx.setLineDash(dash); ctx.lineWidth = 1.8; ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([]);
}
// (1.64) the mega farm's reach: a square S tiles out each way, drawn like reachRing
function reachSquare(i, color, z, dash, S) {
  const [sx, sy] = toScreen(...tileCenter(i)), h = (S + 0.5) * z;
  ctx.setLineDash(dash); ctx.lineWidth = 1.8; ctx.strokeStyle = color; ctx.strokeRect(sx - h, sy - h, h * 2, h * 2); ctx.setLineDash([]);
}
// placing a settlement: the land it would add in green, land another settlement already serves in grey
function drawReachPreview(i, z) {
  for (const b of game.buildings) if (b.type === 'settlement' && owner[b.i]) reachRing(b.i, 'rgba(255,255,255,0.28)', z, [3, 7]);
  const side = sideOf(i);
  if (side > 0 && z >= 1.5) {
    marksHere();
    eachInReach(i, t => {
      if (sideOf(t) !== side || !isLand(t)) return;
      const [sx, sy] = toScreen(t % W, (t / W) | 0);
      ctx.fillStyle = isServed(t) ? 'rgba(150,158,170,0.30)' : 'rgba(123,211,137,0.30)';
      ctx.fillRect(sx, sy, z + 0.5, z + 0.5);
    });
  }
  reachRing(i, '#7bd389', z);
}
// placing a collector: deposit tiles it would work in green, tiles another collector already works in grey
function drawHarvestPreview(i, type, z) {
  const cid = sideOf(i), kinds = HARVESTS[type], upgrade = type === 'rig';
  marksHere();
  if (owner[i] && z >= 1.5) eachInOffs(i, harvOffs(type), t => {
    if (CFG.buildings[type].fish ? biome[t] !== OCEAN : !harvestable(t, cid, kinds)) return;
    const [sx, sy] = toScreen(t % W, (t / W) | 0);
    ctx.fillStyle = isHarvested(t) && !upgrade ? 'rgba(150,158,170,0.45)' : 'rgba(123,211,137,0.45)';
    ctx.fillRect(sx, sy, z + 0.5, z + 0.5);
  });
  if (sqOf(type)) reachSquare(i, '#7bd389', z, [5, 5], sqOf(type)); else reachRing(i, '#7bd389', z, [5, 5], CFG.buildings[type].fish ? 3 : CFG.collectorReach);
}
// pointing at (or near) a settlement shows what it is and how many people live there; nothing is written on it otherwise
function drawSettlementHover(z) {
  if (!mouse.in || mouse.down >= 0) return;
  let best = null, bd = Math.max(20, z * 1.8);
  for (const b of game.buildings) {
    if (b.type !== 'settlement') continue;
    const [sx, sy] = toScreen(...tileCenter(b.i)), d = Math.hypot(sx - mouse.x, sy - mouse.y);
    if (d < bd) { bd = d; best = { b, sx, sy }; }
  }
  if (!best) return;
  const b = best.b, foe = nationAt(b.i), who = foe || countryAt(b.i), cap = settlementCap(b), lvl = settlementLevel(b);
  const living = who && who.cap > 0 ? who.people * cap / who.cap : 0;
  const r = z >= CFG.detailZoom ? z * (1.5 + lvl * 0.18) : 11 + lvl * 3;
  pill(best.sx, best.sy + r + 14, isRuin(b) ? `Ruins · mending (would hold ${Math.round(b.full)})` : `${CFG.settlement.levels[lvl].name} · ${fmtNum(living)} people · holds ${Math.round(cap)}`, { dot: foe ? foe.hex : domHex(countryAt(b.i)), size: 11 });
}
// pointing at a settlement (with nothing else selected) shows the land it reaches
function drawReachHover(z) {
  if (game.tool || game.aiming || !mouse.in) return;
  const t = hoverTile();
  if (t && building[t.i] === BLD_CODE.settlement) reachRing(t.i, '#f2c14e', z);
  else if (t && building[t.i] && HARVESTS[buildingAt(t.i).type]) reachRing(t.i, '#f2c14e', z, [5, 5], CFG.collectorReach);
  else if (t && building[t.i] === BLD_CODE.mortar) reachRing(t.i, aiOf[t.i] ? 'rgba(255,122,107,0.9)' : '#f2c14e', z, [4, 5], shellRange(t));
  else if (t && building[t.i] === BLD_CODE.turret) reachRing(t.i, aiOf[t.i] ? 'rgba(255,122,107,0.9)' : '#f2c14e', z, [4, 5], turretRange(t));
  else if (t && building[t.i] === BLD_CODE.airdef) reachRing(t.i, aiOf[t.i] ? 'rgba(120,200,255,0.9)' : '#f2c14e', z, [6, 5], CFG.airDefense.range);
}

// a vehicle you drive: the trail it has left, where it would settle, the vehicle itself, and its supplies
function drawVehicle(e, z) {
  const mine = game.driving === e, [sx, sy] = toScreen(e.x, e.y);
  if (e.trail.length > 1) {
    ctx.beginPath();
    e.trail.forEach((p, k) => { const [x, y] = toScreen(p[0], p[1]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.lineTo(sx, sy);
    ctx.setLineDash([2, 8]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(242,193,78,0.75)'; ctx.stroke();
    ctx.setLineDash([]); ctx.lineCap = 'butt';
  }
  if (mine) {                                      // the land a settlement here would start with
    const site = settleSite(e);
    if (site) {
      const [cx, cy] = toScreen(...tileCenter(site.i)), ok = site.how === 'found';
      ctx.beginPath(); ctx.arc(cx, cy, (CFG.outpostRadius + 0.5) * z, 0, Math.PI * 2);
      ctx.fillStyle = ok ? 'rgba(123,211,137,0.14)' : 'rgba(47,125,225,0.14)'; ctx.fill();
      ctx.setLineDash([6, 5]); ctx.lineWidth = 1.8; ctx.strokeStyle = ok ? '#7bd389' : OWN_HEX; ctx.stroke(); ctx.setLineDash([]);
    }
  }
  const tier = e.kind === 'boat' ? boatTier(game.research.done) : roadTier(game.research.done);
  const size = clamp(z * 3.4, 46, 84), spr = RAS[tier] ? RAS[tier][0] : null, left = Math.cos(e.a) < 0;
  ctx.save();
  ctx.translate(sx, sy);
  if (mine) { ctx.beginPath(); ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2; ctx.stroke(); }
  // a small arrow for the heading, then the vehicle (a truck turns with it; a boat just faces left or right)
  ctx.save(); ctx.rotate(e.a);
  ctx.beginPath(); ctx.moveTo(size * 0.82, 0); ctx.lineTo(size * 0.62, -size * 0.13); ctx.lineTo(size * 0.62, size * 0.13); ctx.closePath();
  ctx.fillStyle = '#f2c14e'; ctx.fill();
  ctx.restore();
  if (left) ctx.scale(-1, 1);                      // side-on pixel art: it faces the way it's heading
  ctx.beginPath(); ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,26,37,0.55)'; ctx.fill();
  if (spr) ctx.drawImage(spr, -size / 2, -size / 2, size, size);
  ctx.restore();
  // supplies bar and what's on board
  const S = clamp(e.supplies / CFG.drive.supplies, 0, 1), bw = 64, by = sy + size * 0.62 + 6;
  ctx.fillStyle = 'rgba(20,26,37,0.9)'; ctx.fillRect(sx - bw / 2 - 2, by - 2, bw + 4, 9);
  ctx.fillStyle = S > 0.25 ? '#f2c14e' : '#ff7a6b'; ctx.fillRect(sx - bw / 2, by, bw * S, 5);
  const load = Object.entries(e.kit).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`).join(' · ');
  pill(sx, by + 20, e.supplies > 0 ? `${Math.floor(e.n)} people${load ? ' · ' + load : ''} · supplies ${Math.ceil(e.supplies)}s`
    : `${Math.floor(e.n)} people · out of supplies!`, { dot: e.supplies > 0 ? '#f2c14e' : '#ff7a6b', fg: e.supplies > 0 ? '#eef2f8' : '#ff7a6b', size: 11 });
  if (mine) pill(sx, by + 42, say('Arrows / WASD drive · Space settle here · Esc let go', 'Steer with the pad · Settle here · Park'), { size: 11, fg: '#aab4c4' });
  else pill(sx, by + 42, 'Parked · X to drive', { size: 11, fg: '#aab4c4' });
}

// country names written across their territory when you're zoomed out (hidden up close, where you see the details)
// (2026-12-17, owner approved the mockup) troop numbers on the fronts: a thin bar under each number that empties as the
// troops are used up (yours gold, a raid in its nation's own colour, never plain red, so it shows on a red outline);
// hidden when zoomed far out
function troopBar(sx, sy, f, col, z) {
  if (z < 0.8 || !(f >= 0) || SIMPLE) return;
  const w = 44;
  ctx.fillStyle = 'rgba(10,14,24,0.85)'; ctx.fillRect(sx - w / 2 - 1.5, sy - 1.5, w + 3, 7);
  ctx.fillStyle = col; ctx.fillRect(sx - w / 2, sy, w * Math.min(1, f), 4);
}
// a town under attack: a ring of its territory's people (how full it is: green, then yellow, then red) and "138 / 170"
function townRing(r, z) {
  if (z < 0.8 || r.tx == null) return;
  const t = idx(Math.floor(r.tx), Math.floor(r.ty)), C = countryAt(t);
  if (!C) return;
  const S = nearestSettlement(C, r.tx, r.ty);
  if (!S) return;
  const [tx, ty] = toScreen(S.i % W + 0.5, ((S.i / W) | 0) + 0.5), f = Math.max(0, Math.min(1, C.people / Math.max(1, C.cap))), R = Math.max(14, z * 2.2);
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.beginPath(); ctx.arc(tx, ty, R, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = f > 0.5 ? '#7bd389' : f > 0.25 ? '#f2c14e' : '#ff6b5b';
  ctx.beginPath(); ctx.arc(tx, ty, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke();
  pill(tx, ty - R - 10, `${Math.round(C.people)} / ${Math.round(C.cap)}`, { size: 10.5, fg: '#fff' });
}
function drawCountryLabels(z) {
  if (z < 0.15 || CUT.on && (CUT.id === 'title' || CUT.id === 'intro')) return;   // (2026-12-16) the title and the opening show the world bare
  const under = (people, sx, sy, size, color, units) => {   // the population, in smaller type under the name, and troops in green below it
    const s2 = Math.max(10, size * 0.6), txt = `${fmtNum(people)} people`;
    ctx.font = `700 ${s2}px 'Segoe UI', Inter, Arial, sans-serif`; ctx.letterSpacing = '0px';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(txt, sx, sy + size * 0.55 + s2 * 0.7);
    ctx.fillStyle = color; ctx.fillText(txt, sx, sy + size * 0.55 + s2 * 0.7);
    if (units >= 1) {
      const s3 = Math.max(9, s2 * 0.85), t3 = `${fmtNum(units)} units`, y3 = sy + size * 0.55 + s2 * 0.7 + s3 * 1.2;
      ctx.font = `800 ${s3}px 'Segoe UI', Inter, Arial, sans-serif`;
      ctx.strokeText(t3, sx, y3); ctx.fillStyle = '#7bd389'; ctx.fillText(t3, sx, y3);
    }
  };
  // (1.81, owner) every name stays whole: one wider than the screen is set smaller, one running off the edge slides in, and
  // one that would lie on another moves below it (or waits until you zoom in, when there is no room at all)
  const boxes = nameBoxes = [];
  const place = (text, sx, sy, size, lines) => {
    ctx.font = `800 ${size}px 'Segoe UI', Inter, Arial, sans-serif`; ctx.letterSpacing = `${Math.round(size * 0.12)}px`;
    let w = ctx.measureText(text).width;
    if (w > cw - 16) { size = Math.max(9, size * (cw - 16) / w); w = cw - 16; }
    if (sx + w / 2 < 0 || sx - w / 2 > cw) return null;               // wholly off the screen: nothing to slide in
    sx = clamp(sx, w / 2 + 8, cw - w / 2 - 8);
    const h = size * (lines > 1 ? 2.3 : 1.8);
    for (let k = 0; k < 4; k++) {
      const hit = boxes.find(b => Math.abs(b.x - sx) < (b.w + w) / 2 && sy - size * 0.6 < b.y1 && sy - size * 0.6 + h > b.y0);
      if (!hit) { boxes.push({ x: sx, w, y0: sy - size * 0.6, y1: sy - size * 0.6 + h }); ctx.font = `800 ${size}px 'Segoe UI', Inter, Arial, sans-serif`; ctx.letterSpacing = `${Math.round(size * 0.12)}px`; return [sx, sy, size]; }
      sy = hit.y1 + size * 0.7;
    }
    return null;
  };
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const c of [...game.countries].sort((p, q) => (q.id === game.active) - (p.id === game.active) || q.tiles - p.tiles)) {
    if (!c.alive || !c.tiles) continue;
    const span = Math.sqrt(c.tiles) * z;           // rough on-screen size of the country
    if (span < 18) continue;
    const [sx0, sy0] = toScreen(c.lx, c.ly);
    if (sx0 < -cw || sx0 > 2 * cw || sy0 < -200 || sy0 > ch + 200) continue;   // far off screen
    let size = clamp(span * 0.16, 11, 26), sx = sx0;
    let sy = sy0 + (z < CFG.detailZoom ? 14 + size * 0.6 : z * 3.2);   // sit below the settlement at the centre
    const text = (span > 140 ? c.full : c.short).toUpperCase();
    const units = unitsIn(c), at = place(text, sx, sy, size, units >= 1 ? 2 : 1);
    if (!at) continue;
    [sx, sy, size] = at;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(text, sx, sy);
    ctx.fillStyle = c.id === game.active ? '#ffffff' : 'rgba(214,228,255,0.88)'; ctx.fillText(text, sx, sy);
    under(c.people, sx, sy, size, '#f2c14e', units);
  }
  for (const n of [...game.nations].sort((p, q) => q.tiles - p.tiles)) {
    if (!n.alive) continue;
    const O = WORLD && n.outposts && n.outposts[WORLD];   // off home: only their outposts here
    if (WORLD && !O) continue;
    if (!isKnown(n)) continue;                     // not yet discovered: no name over their land (v94)
    const span = Math.sqrt(O ? O.tiles : n.tiles) * z;
    if (span < 18) continue;
    const [sx0, sy0] = O ? toScreen(O.i % W + 0.5, ((O.i / W) | 0) + 0.5) : toScreen(n.lx, n.ly);
    if (sx0 < -cw || sx0 > 2 * cw || sy0 < -200 || sy0 > ch + 200) continue;   // far off screen
    let size = clamp(span * 0.14, 10, 22), sx = sx0;
    let sy = sy0 + (z < CFG.cityZoom ? 14 + size * 0.6 : 0);
    const text = (span > 160 ? n.full : n.short).toUpperCase();
    const at = place(text, sx, sy, size, n.units >= 1 ? 2 : 1);
    if (!at) continue;
    [sx, sy, size] = at;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(text, sx, sy);
    const [r, g, b] = n.col;
    ctx.fillStyle = `rgb(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)})`; ctx.fillText(text, sx, sy);
    under(n.people, sx, sy, size, 'rgba(255,255,255,0.85)', n.units);
  }
  ctx.restore();
}

function nearestFrontier(tx, ty) {
  let best = null, bd = Infinity;
  for (const i of frontier) {
    const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best == null ? [tx, ty] : [best % W + 0.5, ((best / W) | 0) + 0.5];
}
