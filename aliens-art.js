// Alien design preview: every picture is a 300 × 200 SVG, drawn in script.
// Round 3 (2026-11-30): near-realistic portraits and scenes, richer in-game views. A picture is built with P(() => `...`):
// the helpers below add what they need (gradients, filters) to the picture's own <defs> as they are used.
'use strict';
let gid = 0, D = [], ONCE = {};
const def = s => { D.push(s); };
const uid = p => p + (++gid);
const once = (k, f) => (ONCE[k] || (ONCE[k] = f()));
// a picture: build() returns the body; opt.fin adds the finishing pass (light bloom, vignette, film grain)
function P(build, opt = {}) {
  D = []; ONCE = {};
  let body = build();
  if (opt.fin !== false) body = fin(body, opt);
  return `<svg viewBox="0 0 300 200" width="300" height="200" xmlns="http://www.w3.org/2000/svg"><defs>${D.join('')}</defs>${body}</svg>`;
}
const f1 = v => (Math.round(v * 10) / 10);
const stops = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
// gradients: lg/rg in the shape's own box, lgu/rgu in picture coordinates
const lg = (s, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = uid('g'); def(`<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`); return `url(#${id})`; };
const rg = (s, cx = 0.5, cy = 0.5, r = 0.5, fx, fy) => { const id = uid('r'); def(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}>${stops(s)}</radialGradient>`); return `url(#${id})`; };
const lgu = (s, x1, y1, x2, y2) => { const id = uid('g'); def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`); return `url(#${id})`; };
const rgu = (s, cx, cy, r, fx = cx, fy = cy) => { const id = uid('r'); def(`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops(s)}</radialGradient>`); return `url(#${id})`; };
// a filter; m = margin round the shape's box (fraction)
const filt = (inner, m = 0.3) => { const id = uid('f'); def(`<filter id="${id}" x="${-m * 100}%" y="${-m * 100}%" width="${100 + 200 * m}%" height="${100 + 200 * m}%" color-interpolation-filters="sRGB">${inner}</filter>`); return `url(#${id})`; };
// the same over the whole picture (for thin lines, whose box has no height)
const filtU = (inner) => { const id = uid('f'); def(`<filter id="${id}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="380" height="280" color-interpolation-filters="sRGB">${inner}</filter>`); return `url(#${id})`; };
const bl = (sd = 2) => once('bl' + sd, () => filt(`<feGaussianBlur stdDeviation="${sd}"/>`, 0.8));
const blU = (sd = 2) => once('blU' + sd, () => filtU(`<feGaussianBlur stdDeviation="${sd}"/>`));
// glow: the shape plus a blurred copy of itself
const glowF = (sd = 3, k = 1.4) => once('gl' + sd + k, () => filt(`<feGaussianBlur in="SourceGraphic" stdDeviation="${sd}" result="b"/><feComponentTransfer in="b" result="b2"><feFuncA type="linear" slope="${k}"/></feComponentTransfer><feMerge><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge>`, 1));
const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) / 255); };
const tbl = (pal, ch) => pal.map(c => hex(c)[ch].toFixed(3)).join(' ');
// noise → a palette (a gradient map), clipped to the shape. o: f (frequency, or [fx, fy]), oct, seed, k (contrast), mid,
// type ('fractalNoise' | 'turbulence'), mul (multiply with the shape's own colours instead of replacing them)
function tex(pal, o = {}) {
  const f = Array.isArray(o.f) ? o.f.join(' ') : (o.f || 0.04), k = o.k || 2, mid = o.mid == null ? 0.5 : o.mid;
  const key = 'tx' + pal.join() + JSON.stringify(o);
  return once(key, () => filt(`<feTurbulence type="${o.type || 'fractalNoise'}" baseFrequency="${f}" numOctaves="${o.oct || 4}" seed="${o.seed || 1}" stitchTiles="noStitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/>
    <feComponentTransfer>${['R', 'G', 'B'].map(c => `<feFunc${c} type="linear" slope="${k}" intercept="${0.5 - k * mid}"/>`).join('')}</feComponentTransfer>
    <feComponentTransfer result="t">${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${tbl(pal, i)}"/>`).join('')}</feComponentTransfer>
    ${o.mul ? '<feBlend in="t" in2="SourceGraphic" mode="multiply" result="t"/>' : ''}
    <feComposite in="t" in2="SourceAlpha" operator="in"/>`, 0.02));
}
// cloud / haze: colour c, see-through where the noise is low
function cloud(c, o = {}) {
  const f = Array.isArray(o.f) ? o.f.join(' ') : (o.f || 0.02), k = o.k || 3, mid = o.mid == null ? 0.55 : o.mid, [r, g, b] = hex(c);
  return once('cl' + c + JSON.stringify(o), () => filt(`<feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o.oct || 5}" seed="${o.seed || 3}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  ${k} 0 0 0 ${-k * mid}" result="c"/>
    <feComposite in="c" in2="SourceAlpha" operator="in"/>`, 0.02));
}
// a lit, textured surface (skin, shell, rock, metal): rounded at the edges by the light, fine bumps from the noise,
// a wet or hard shine. o: r (how round), f (bump size), oct, bump (how bumpy), s (relief), az/el (light), spec, exp,
// br (brightness), seed, pal (a texture multiplied in, light → dark colours)
function skin(o = {}) {
  const r = o.r == null ? 4 : o.r, f = Array.isArray(o.f) ? o.f.join(' ') : (o.f || 0.6), bump = o.bump == null ? 0.35 : o.bump, s = o.s || 3, az = o.az == null ? 225 : o.az, el = o.el || 50;
  const spec = o.spec == null ? 0.5 : o.spec, exp = o.exp || 18, br = o.br || 1.28, oct = o.oct || 3, seed = o.seed || 2;
  const pal = o.pal || ['#ffffff', '#d8d2cc'];
  return once('sk' + JSON.stringify(o), () => filt(`<feTurbulence type="${o.type || 'fractalNoise'}" baseFrequency="${f}" numOctaves="${oct}" seed="${seed}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="g"/>
    <feComponentTransfer in="g" result="t">${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${tbl(pal, i)}"/>`).join('')}</feComponentTransfer>
    <feBlend in="t" in2="SourceGraphic" mode="multiply" result="base"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="${r}" result="b"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="na"/>
    <feComposite in="b" in2="na" operator="arithmetic" k2="1" k3="${bump}" k4="${-bump / 2}" result="h"/>
    <feDiffuseLighting in="h" surfaceScale="${s}" diffuseConstant="1" lighting-color="#ffffff" result="d"><feDistantLight azimuth="${az}" elevation="${el}"/></feDiffuseLighting>
    <feSpecularLighting in="h" surfaceScale="${s}" specularConstant="${spec}" specularExponent="${exp}" lighting-color="${o.sc || '#ffffff'}" result="sp"><feDistantLight azimuth="${az}" elevation="${el}"/></feSpecularLighting>
    <feComposite in="base" in2="d" operator="arithmetic" k1="${br}" result="lit"/>
    <feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
    <feComposite in="lit" in2="sp2" operator="arithmetic" k2="1" k3="1" result="o"/>
    <feComposite in="o" in2="SourceAlpha" operator="in"/>`, 0.05));
}
// ready-made materials
const M = {
  wet: (seed = 1) => skin({ r: 6, f: 1.2, bump: 0.006, s: 20, spec: 1.0, exp: 30, seed, pal: ['#ffffff', '#f2ece8'] }),
  flesh: (seed = 1) => skin({ r: 5, f: 1.2, bump: 0.008, s: 20, spec: 0.45, exp: 18, seed, pal: ['#ffffff', '#f2ebe6'] }),
  scale: (seed = 1) => skin({ r: 4, f: 1.4, bump: 0.05, s: 10, spec: 0.5, exp: 20, seed, type: 'turbulence', pal: ['#ffffff', '#ddd5ce'] }),
  shell: (seed = 1) => skin({ r: 3, f: 0.25, bump: 0.9, s: 4, spec: 0.55, exp: 22, seed, type: 'turbulence', pal: ['#ffffff', '#bfb6ad', '#8d847c'] }),
  rock: (seed = 1) => skin({ r: 2, f: 0.12, bump: 1.2, s: 5, spec: 0.15, exp: 8, seed, oct: 5, pal: ['#ffffff', '#cfc4b8', '#8e8378'] }),
  metal: (seed = 1) => skin({ r: 1.5, f: [0.02, 0.6], bump: 0.01, s: 6, spec: 1.0, exp: 32, seed, oct: 2, pal: ['#ffffff', '#e6e8ec'] }),
  chitin: (seed = 1) => skin({ r: 3.5, f: 1.5, bump: 0.005, s: 16, spec: 1.3, exp: 40, seed, pal: ['#ffffff', '#ece6dc'] }),
  soft: (seed = 1) => skin({ r: 7, f: 1.2, bump: 0.004, s: 22, spec: 0.3, exp: 12, seed, pal: ['#ffffff', '#f6f2ee'] }),
  feather: (seed = 1) => skin({ r: 3, f: [0.2, 2], bump: 0.04, s: 10, spec: 0.25, exp: 10, seed, pal: ['#ffffff', '#dccfbe', '#b3a28e'] }),
  cloth: (seed = 1) => skin({ r: 4, f: [1.6, 0.4], bump: 0.012, s: 14, spec: 0.3, exp: 12, seed, pal: ['#ffffff', '#ece0d4'] }),
};
// finishing pass for the near-realistic pictures: soft light bloom on bright parts, vignette, film grain
function fin(body, o = {}) {
  if (o.raw) return body;
  const bloom = o.bloom == null ? 0.55 : o.bloom, vig = o.vig == null ? 0.5 : o.vig, grain = o.grain == null ? 0.07 : o.grain;
  let out = body;
  if (bloom > 0) {
    const fb = filtU(`<feColorMatrix in="SourceGraphic" type="matrix" values="1.6 0 0 0 -0.75  0 1.6 0 0 -0.75  0 0 1.6 0 -0.75  0 0 0 1 0" result="hi"/>
      <feGaussianBlur in="hi" stdDeviation="5" result="b"/><feComponentTransfer in="b" result="b2"><feFuncR type="linear" slope="${bloom}"/><feFuncG type="linear" slope="${bloom}"/><feFuncB type="linear" slope="${bloom}"/></feComponentTransfer>
      <feBlend in="b2" in2="SourceGraphic" mode="screen"/>`);
    out = `<g filter="${fb}">${out}</g>`;
  }
  if (vig > 0) out += `<rect width="300" height="200" fill="${rgu([[0.55, '#000', 0], [1, '#000', vig]], 150, 100, 185)}" pointer-events="none"/>`;
  if (grain > 0) {
    const fg = filtU(`<feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="${o.seed || 9}"/><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.6 0 0 0 -0.55"/><feComposite in2="SourceAlpha" operator="in"/>`);
    out += `<rect width="300" height="200" fill="#000" filter="${fg}" opacity="${grain * 2.4}"/>`;
  }
  return out;
}
// random numbers that repeat for the same seed
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seedAt = v => { seed = (Math.abs(Math.floor(v)) * 7919 + 104729) % 2147483646 + 1; for (let i = 0; i < 6; i++) rnd(); };
const rr = (a, b) => a + rnd() * (b - a);
const rep = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
// stars: some bigger ones with a soft halo and a hint of colour
function stars(n, s = 7, o = {}) {
  seedAt(s); let t = '';
  const cols = ['#ffffff', '#ffffff', '#cfe0ff', '#ffe9c9', '#ffd2c0', '#d8e6ff'];
  for (let k = 0; k < n; k++) {
    const x = rnd() * 300, y = rnd() * (o.h || 200), r = Math.pow(rnd(), 3) * 1.3 + 0.18, c = cols[Math.floor(rnd() * cols.length)], a = rnd() * 0.6 + 0.35;
    t += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r.toFixed(2)}" fill="${c}" opacity="${a.toFixed(2)}"/>`;
    if (r > 1.42) t += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(r * 3.5).toFixed(1)}" fill="${c}" opacity="0.12"/><path d="M${f1(x - r * 5)} ${f1(y)}h${f1(r * 10)}M${f1(x)} ${f1(y - r * 5)}v${f1(r * 10)}" stroke="${c}" stroke-width="0.2" opacity="0.35"/>`;
  }
  return t;
}
// deep space: dark gradient, a faint band of the galaxy, nebula wisps, stars
function space(s = 1, o = {}) {
  const c1 = o.c1 || '#03040a', c2 = o.c2 || '#0b1022', neb = o.neb || '#3a4f9a', neb2 = o.neb2 || '#8a3f7a';
  return `<rect width="300" height="200" fill="${lgu([[0, c1], [1, c2]], 0, 0, 300, 200)}"/>
    <rect width="300" height="200" fill="#fff" filter="${cloud(neb, { f: 0.012, seed: s, k: 2.2, mid: 0.6, oct: 5 })}" opacity="${o.nebA == null ? 0.35 : o.nebA}"/>
    <rect width="300" height="200" fill="#fff" filter="${cloud(neb2, { f: 0.02, seed: s + 7, k: 2.5, mid: 0.65, oct: 4 })}" opacity="${o.nebA == null ? 0.22 : o.nebA * 0.6}"/>
    ${stars(o.n || 160, s + 11)}`;
}
// a planet seen from space. o: pal (surface colours, dark → light), f, seed, atmo (glow colour), lx/ly (where the light
// comes from, -1..1), clouds (opacity), night (city lights colour), bands (gas giant: horizontal stretch)
function planet(cx, cy, r, o = {}) {
  const id = uid('c'); def(`<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`);
  const lx = o.lx == null ? -0.55 : o.lx, ly = o.ly == null ? -0.45 : o.ly, pal = o.pal || ['#173a6b', '#2c63a0', '#4b8f5a', '#8a7a52', '#d9d0c0'];
  const fq = (o.f || 3) / r, fx = o.bands ? fq * 0.15 : fq;
  const sh = rgu([[0, '#000', 0], [0.55, '#000', 0], [0.78, '#000', 0.65], [1, '#000', 0.96]], cx + lx * r * 0.55, cy + ly * r * 0.55, r * 1.55);
  return `<circle cx="${cx}" cy="${cy}" r="${r * 1.06}" fill="${o.atmo || '#7fbfff'}" opacity="0.22" filter="${bl(Math.max(2, r * 0.05))}"/>
    <g clip-path="url(#${id})">
      <rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#fff" filter="${tex(pal, { f: [fx, fq], seed: o.seed || 4, k: o.k || 1.8, oct: 5 })}"/>
      ${o.clouds ? `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#fff" filter="${cloud('#ffffff', { f: [fx * 1.6, fq * 2.2], seed: (o.seed || 4) + 5, k: 3, mid: 0.58 })}" opacity="${o.clouds}"/>` : ''}
      ${o.extra || ''}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${sh}"/>
      ${o.night ? `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#fff" filter="${cloud(o.night, { f: 8 / r, seed: 21, k: 6, mid: 0.68, oct: 3 })}" mask="url(#${nightMask(cx, cy, r, lx, ly)})" opacity="0.9"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${o.atmo || '#7fbfff'}" stroke-width="${f1(r * 0.08)}" opacity="0.35" filter="${bl(Math.max(1, r * 0.03))}"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${o.atmo || '#9fd0ff'}" stroke-width="${Math.max(0.6, r * 0.012)}" opacity="0.5"/>`;
}
function nightMask(cx, cy, r, lx, ly) {
  const id = uid('m');
  def(`<mask id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${rgu([[0, '#000'], [0.6, '#000'], [0.85, '#fff']], cx + lx * r * 0.55, cy + ly * r * 0.55, r * 1.5)}"/></mask>`);
  return id;
}
// a soft shadow on the ground
const shd = (x, y, rx, ry = rx * 0.35, a = 0.45) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#000" opacity="${a}" filter="${bl(Math.max(0.8, ry * 0.5))}"/>`;
// light shafts from a point
const rays = (x, y, n, len, col, a = 0.18, spread = 1, a0 = Math.PI / 2, s = 5) => { seedAt(s); return `<g filter="${blU(3)}" opacity="${a}">${rep(n, k => { const t = a0 + (k / (n - 1) - 0.5) * spread, w = rr(0.02, 0.07); return `<path d="M${x} ${y}L${f1(x + Math.cos(t - w) * len)} ${f1(y + Math.sin(t - w) * len)}L${f1(x + Math.cos(t + w) * len)} ${f1(y + Math.sin(t + w) * len)}z" fill="${col}"/>`; })}</g>`; };
// floating dust or spores catching the light
const motes = (n, s, col = '#fff', box = [0, 0, 300, 200], rmax = 1.2) => { seedAt(s); return rep(n, () => { const r = rr(0.2, rmax); return `<circle cx="${f1(rr(box[0], box[0] + box[2]))}" cy="${f1(rr(box[1], box[1] + box[3]))}" r="${r.toFixed(2)}" fill="${col}" opacity="${rr(0.2, 0.8).toFixed(2)}"/>`; }); };
// a caption across the bottom (the near-realistic pictures), on a dark band so it stays readable
const cap = (t, col = '#e8e2d6', y = 193) => { const fs = Math.min(9.5, 284 / (t.length * 0.5)).toFixed(2); return `<rect x="0" y="${y - 12}" width="300" height="${200 - y + 12}" fill="${lgu([[0, '#000', 0], [0.5, '#000', 0.55], [1, '#000', 0.7]], 0, y - 12, 0, 200)}"/><text x="9" y="${y}" fill="${col}" font-size="${fs}" font-family="sans-serif">${t}</text>`; };
// a textured full-picture layer
const layer = (pal, o, extra = '') => `<rect width="300" height="200" fill="#fff" filter="${tex(pal, o)}" ${extra}/>`;
// a path filled with a texture
const texPath = (d, pal, o, extra = '') => `<path d="${d}" fill="#fff" filter="${tex(pal, o)}" ${extra}/>`;

// ---------- in-game views (the game's own look, but richer): labels, tiles, map pixels ----------
const T = (x, y, t, col = '#fff', size = 9, anchor = 'start', w = 600) => `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" font-family="sans-serif">${t}</text>`;
// a game-style label: a dark rounded pill with white writing
const pill = (x, y, t, fg = '#fff', bg = 'rgba(8,12,20,0.84)', size = 7.5) => { const w = t.length * size * 0.56 + 8; return `<rect x="${f1(x - w / 2)}" y="${f1(y - size - 1)}" width="${f1(w)}" height="${size + 5}" rx="${(size + 5) / 2}" fill="${bg}" stroke="rgba(255,255,255,0.18)" stroke-width="0.5"/>${T(x, y + 1, t, fg, size, 'middle', 700)}`; };
// a callout: a thin line from the thing to its name
const call = (x, y, lx, ly, t, col = '#fff') => `<circle cx="${x}" cy="${y}" r="1.3" fill="${col}"/><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${col}" stroke-width="0.6" opacity="0.85"/>${pill(lx, ly + (ly < y ? -2 : 8), t)}`;
// which view this is (top-left corner)
const badge = t => `<rect x="5" y="5" width="${t.length * 5.6 + 10}" height="13" rx="3" fill="rgba(0,0,0,0.65)"/>${T(10, 15, t, '#f2c14e', 8, 'start', 800)}`;
// the ground of a zoomed-in view: tiles as the game draws them (a colour each, a little varied), with a texture
// and light relief over them, and faint tile edges. pal: tile colours; tp: texture palette (multiplied)
function ground(pal, sz, s0, o = {}) {
  const x0 = o.x || 0, y0 = o.y || 0, w = o.w || 300, h = o.h || 200;
  let t = '';
  for (let y = y0; y < y0 + h; y += sz) for (let x = x0; x < x0 + w; x += sz) { seedAt(s0 + x * 31 + y * 17); t += `<rect x="${x}" y="${y}" width="${sz + 0.4}" height="${sz + 0.4}" fill="${pal[Math.floor(rnd() * pal.length)]}"/>`; }
  const tp = o.tp || ['#ffffff', '#d9d4cc', '#b9b2a8'];
  return `<g>${t}</g><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff" filter="${tex(tp, { f: o.f || 0.09, seed: s0, k: 1.6, oct: 4 })}" style="mix-blend-mode:multiply" opacity="${o.ta == null ? 0.45 : o.ta}"/>
    <rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#888" filter="${relief(s0, o.rf || 0.03, o.rs || 3)}" style="mix-blend-mode:overlay" opacity="${o.ra == null ? 0.35 : o.ra}"/>
    ${o.grid === false ? '' : `<path d="${rep(Math.ceil(w / sz), k => `M${x0 + k * sz} ${y0}v${h}`)}${rep(Math.ceil(h / sz), k => `M${x0} ${y0 + k * sz}h${w}`)}" stroke="#000" stroke-width="0.35" opacity="0.12"/>`}`;
}
// hills lit from the top left (grey, to lay over a picture)
const relief = (s, f = 0.03, sc = 3) => once('rel' + s + f + sc, () => filt(`<feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="${s}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="h"/>
  <feDiffuseLighting in="h" surfaceScale="${sc * 3}" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="225" elevation="40"/></feDiffuseLighting>
  <feComposite in2="SourceAlpha" operator="in"/>`, 0.02));
// a territory: tinted tiles and a border line in the owner's colour
const terr = (d, col, a = 0.22) => `<path d="${d}" fill="${col}" fill-opacity="${a}" stroke="${col}" stroke-width="2.2" stroke-opacity="0.95" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#000" stroke-width="0.6" stroke-opacity="0.4" transform="translate(0.8 0.8)"/>`;
// a sprite's shadow (the game's are soft and fall down-right)
const shade = (x, y, rx, ry = rx * 0.4) => shd(x + rx * 0.12, y + ry * 0.2, rx, ry, 0.4);
// a sprite with the game's soft volume (lit top-left)
const vol = (seed = 1, r = 2.2) => skin({ r, f: 1.2, bump: 0.01, s: 10, spec: 0.35, exp: 16, seed, br: 1.25 });
// the map view: chunky pixels, now with light relief and a texture
function pixels(fn, sz = 5) { let o = ''; for (let y = 0; y < 200; y += sz) for (let x = 0; x < 300; x += sz) { const c = fn(x, y); if (c) o += `<rect x="${x}" y="${y}" width="${sz + 0.5}" height="${sz + 0.5}" fill="${c}"/>`; } return o; }
const mapRelief = (s = 3, a = 0.28) => `<rect width="300" height="200" fill="#888" filter="${relief(s, 0.025, 3)}" style="mix-blend-mode:overlay" opacity="${a}"/>`;
const vn = (x, y, s) => { seedAt(Math.floor(x * 0.07) * 977 + Math.floor(y * 0.07) * 131 + s); return rnd(); };
const blob = (x, y, cx, cy, rx, ry, wob = 0.25, s = 3) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return dx * dx + dy * dy < 1 + (vn(x, y, s) - 0.5) * wob * 2; };
// water with sun glints and darker depths
const water = (x, y, w, h, s, c = ['#1d4f7d', '#2b6aa0', '#3a7fb6']) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" filter="${tex(c, { f: [0.015, 0.05], seed: s, k: 1.5 })}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" filter="${cloud('#d8f0ff', { f: [0.04, 0.25], seed: s + 1, k: 7, mid: 0.66, oct: 2 })}" opacity="0.5"/>`;

const PIC = {};
// a smooth curve through points (Catmull-Rom), open or closed: returns path data
function cr(pts, closed = false, t = 0.5) {
  const n = pts.length; if (n < 2) return '';
  const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${f1(p1[0] + (p2[0] - p0[0]) * t / 3)} ${f1(p1[1] + (p2[1] - p0[1]) * t / 3)} ${f1(p2[0] - (p3[0] - p1[0]) * t / 3)} ${f1(p2[1] - (p3[1] - p1[1]) * t / 3)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
// a tapered limb, tentacle or neck along points: width w0 at the start to w1 at the end (or a list of widths)
function limb(pts, w0, w1 = w0) {
  const n = pts.length, Lp = [], Rp = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = (Array.isArray(w0) ? w0[i] : w0 + (w1 - w0) * i / (n - 1)) / 2;
    Lp.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); Rp.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  const e = pts[n - 1], s = pts[0];
  return cr(Lp).replace(/^M[^C]*/, `M${f1(Lp[0][0])} ${f1(Lp[0][1])}`) + `L${f1(Rp[n - 1][0])} ${f1(Rp[n - 1][1])}` + cr(Rp.slice().reverse()).replace(/^M[^C]*/, '') + 'Z';
}
// planet surface palettes (deep → high)
const PL = {
  earth: ['#08182e', '#0a1e3a', '#0d2747', '#123459', '#1b4d78', '#3c7f94', '#c8b98c', '#5e8a4c', '#456f3a', '#6e7a46', '#8a7a58', '#dfe6ea'],
  ocean: ['#061428', '#0a1e3a', '#0f2c52', '#163d6a', '#1e5080', '#2f6c96', '#4a8aa8', '#bfd8e0'],
  desert: ['#5a2e18', '#7a4222', '#9a5a2e', '#b8743c', '#c88a4a', '#d9a466', '#e8c08a'],
  ice: ['#7a96b0', '#9ab4c8', '#c0d4e2', '#dce8f0', '#eef4f8', '#ffffff'],
  rock: ['#2a2420', '#3d342e', '#54483e', '#6b5e52', '#857868', '#a39684'],
  gas: ['#6b3a1a', '#8a5228', '#b87a44', '#d9a066', '#e8c08a', '#c88a52', '#a0603a', '#f0d6a8'],
  red: ['#3a0808', '#5a1010', '#7a1a14', '#9a2a1c', '#b84028', '#7a1a14', '#c85a3a'],
  green: ['#0e1e10', '#173018', '#22421e', '#2f5626', '#3f6a30', '#5a7f3e', '#7a8a4a'],
};
// lit clouds filling the shape: c = colour where the light hits, d = colour in shadow
function cumulus(c, d, o = {}) {
  const f = Array.isArray(o.f) ? o.f.join(' ') : (o.f || 0.02), k = o.k || 2.6, mid = o.mid == null ? 0.52 : o.mid;
  return once('cu' + c + d + JSON.stringify(o), () => filt(`<feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o.oct || 5}" seed="${o.seed || 4}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${-k * mid}" result="a"/>
    <feGaussianBlur in="a" stdDeviation="${o.soft || 0.8}" result="ab"/>
    <feDiffuseLighting in="ab" surfaceScale="${o.s || 6}" diffuseConstant="1.1" lighting-color="${c}" result="dl"><feDistantLight azimuth="${o.az == null ? 240 : o.az}" elevation="${o.el || 35}"/></feDiffuseLighting>
    <feFlood flood-color="${d}" result="fl"/>
    <feComposite in="dl" in2="fl" operator="arithmetic" k2="${o.lk || 0.9}" k3="1" result="col"/>
    <feComposite in="col" in2="a" operator="in" result="cl"/>
    <feComposite in="cl" in2="SourceAlpha" operator="in"/>`, 0.02));
}
const clouds = (c, d, o = {}, box = [0, 0, 300, 200], extra = '') => `<rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" fill="#fff" filter="${cumulus(c, d, o)}" ${extra}/>`;
// land shaped by a path: a texture with lit hills laid over it
const terrain = (d, pal, o = {}) => `<path d="${d}" fill="#fff" filter="${tex(pal, { f: o.f || [0.03, 0.06], seed: o.seed || 1, k: o.k || 1.6 })}"/><path d="${d}" fill="#888" filter="${relief(o.seed || 1, o.rf || 0.02, o.rs || 4)}" style="mix-blend-mode:overlay" opacity="${o.ra || 0.5}"/>`;
// ===================================== THE VEL'SHARI =====================================
Object.assign(PIC, {
  velshari_them() {
    return P(() => {
      const skinG = lgu([[0, '#c8a8ff'], [0.35, '#7a5ad8'], [0.7, '#3a2a8a'], [1, '#160e3a']], 120, 30, 200, 180);
      const legG = lgu([[0, '#9a7ae8'], [0.5, '#4a3aa8'], [1, '#1a1240']], 0, 110, 0, 182);
      const L = (pts, w, fill, sd) => `<path d="${limb(pts, w)}" fill="${fill}" filter="${M.flesh(sd)}"/>`;
      const foot = (x, y, c) => `<path d="M${x} ${y - 2} l-7 3 M${x} ${y - 2} l0 4 M${x} ${y - 2} l7 2.4 M${x} ${y - 2} l-2 -4" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
      const body = cr([[98, 106], [112, 94], [140, 90], [166, 92], [182, 100], [180, 114], [160, 122], [128, 122], [104, 116]], true);
      const head = cr([[188, 30], [196, 22], [208, 22], [216, 28], [230, 36], [246, 46], [242, 48], [226, 44], [212, 42], [200, 42], [190, 38]], true);
      // the long tail of plumes, each with an eye-spot
      const plumes = [[-0.25, 96, '#e8b04a'], [-0.05, 104, '#d8605a'], [0.15, 98, '#9a7ae8'], [0.35, 88, '#e8b04a'], [0.55, 78, '#5ad8e8']].map(([a, l, c], i) => { const x0 = 102, y0 = 108, ang = Math.PI * 0.86 + a; const pts = [[x0, y0], [x0 + Math.cos(ang) * l * 0.4, y0 + Math.sin(ang) * l * 0.4 + 8], [x0 + Math.cos(ang) * l * 0.75, y0 + Math.sin(ang) * l * 0.75 + 18], [x0 + Math.cos(ang) * l, y0 + Math.sin(ang) * l + 30]]; const e = pts[3]; return `<path d="${limb(pts, [3, 7, 9, 2])}" fill="${lgu([[0, '#3a2a8a'], [0.6, c], [1, '#fff0c8']], x0, y0, e[0], e[1])}" filter="${M.feather(40 + i)}"/>${rep(10, k => { const t = (k + 2) / 13, P0 = pts[Math.min(2, Math.floor(t * 3))], P1 = pts[Math.min(3, Math.floor(t * 3) + 1)]; const fx = P0[0] + (P1[0] - P0[0]) * ((t * 3) % 1), fy = P0[1] + (P1[1] - P0[1]) * ((t * 3) % 1); return `<path d="M${f1(fx)} ${f1(fy)} l${f1(-3 - k * 0.3)} ${f1(5 + k * 0.4)} M${f1(fx)} ${f1(fy)} l${f1(4 + k * 0.3)} ${f1(3 + k * 0.4)}" stroke="${c}" stroke-width="0.6" opacity="0.8"/>`; })}<ellipse cx="${f1(e[0])}" cy="${f1(e[1] - 4)}" rx="3.4" ry="4.4" fill="#1a1240"/><ellipse cx="${f1(e[0])}" cy="${f1(e[1] - 4)}" rx="1.8" ry="2.4" fill="#5ad8e8" filter="${glowF(1, 1.6)}"/>`; }).join('');
      return `<rect width="300" height="200" fill="${lgu([[0, '#1a1a4a'], [0.3, '#5a3a7a'], [0.55, '#d8805a'], [0.7, '#f8c47a'], [1, '#2a1a20']], 0, 0, 0, 200)}"/>
      ${clouds('#ffd8a0', '#4a2a5a', { f: [0.012, 0.035], seed: 9, k: 2.6, mid: 0.55, az: 200, el: 15 }, [0, 0, 300, 120], 'opacity="0.8"')}
      <!-- the ring of their caravan-city arching overhead, far away -->
      <path d="M-20 70 Q150 -40 320 60" stroke="#c8b8e8" stroke-width="5" fill="none" opacity="0.35"/><path d="M-20 70 Q150 -40 320 60" stroke="#ffd98a" stroke-width="1" fill="none" stroke-dasharray="1 3" opacity="0.6"/>
      <circle cx="70" cy="118" r="40" fill="${rgu([[0, '#fff0c0', 0.9], [0.3, '#ffc070', 0.4], [1, '#ff8a4a', 0]], 70, 118, 40)}"/>
      <!-- their city: curved golden spires with blue crystal hearts -->
      <g filter="${bl(0.9)}" opacity="0.85">${[[16, 60, 10], [40, 84, 7], [236, 30, 14], [262, 56, 9], [284, 74, 7], [212, 70, 6], [120, 96, 5]].map(([x, top, w]) => `<path d="M${x - w} 140 L${x - w * 0.5} ${top + 30} Q${x} ${top} ${x + w * 0.2} ${top - 8} Q${x + w * 0.6} ${top + 26} ${x + w} 140Z" fill="${lgu([[0, '#e8c070'], [1, '#5a3a20']], x - w, 0, x + w, 0)}"/><circle cx="${x}" cy="${top + 34}" r="${f1(w * 0.3)}" fill="#7ad8ff"/><path d="M${x - w * 1.4} 120 a${w * 1.4} ${w * 0.4} 0 0 0 ${w * 2.8} 0" stroke="#e8c070" stroke-width="1.2" fill="none"/>`).join('')}</g>
      <rect y="100" width="300" height="50" fill="${lgu([[0, '#f0a070', 0], [0.6, '#c87a6a', 0.4], [1, '#c87a6a', 0]], 0, 100, 0, 150)}"/>
      ${terrain('M0 150 Q60 140 120 148 Q200 138 300 150 V200 H0Z', ['#1a1420', '#2e2430', '#4a3a40', '#6a5048'], { seed: 5, f: [0.05, 0.09] })}
      ${shd(150, 182, 64, 6, 0.6)}
      ${plumes}
      <!-- far legs -->
      ${L([[114, 112], [104, 132], [100, 142], [110, 160], [104, 178]], [11, 6.5, 5, 3.6, 2.8], '#1e1650', 3)}${L([[164, 114], [174, 134], [178, 143], [170, 160], [176, 178]], [11, 6.5, 5, 3.6, 2.8], '#1e1650', 4)}
      ${foot(104, 180, '#141030')}${foot(176, 180, '#141030')}
      <!-- the body: slim, iridescent; gold-cream plates under the belly -->
      <path d="${body}" fill="${skinG}" filter="${M.flesh(5)}"/>
      <path d="M110 116 Q140 126 176 112 L172 118 Q140 128 112 120Z" fill="#f0dca8" filter="${M.chitin(6)}"/>
      ${rep(6, k => `<path d="M${118 + k * 10} 118 l1 6" stroke="#8a6a3a" stroke-width="0.6"/>`)}
      <!-- skin that talks: colour patterns ripple along the flank -->
      <g filter="${glowF(1.2, 1.4)}">${(() => { seedAt(70); return rep(46, k => { const t = rnd(), band = Math.floor(rnd() * 3); return `<circle cx="${f1(112 + t * 64)}" cy="${f1(100 + band * 5 + Math.sin(t * 9) * 2)}" r="${f1(rr(0.5, 1.3))}" fill="${['#5ad8e8', '#ff8ac8', '#ffd36b'][band]}" opacity="${f1(rr(0.5, 0.95))}"/>`; }); })()}</g>
      <!-- near legs: long, thin, backward knees, clawed feet -->
      ${L([[124, 116], [116, 136], [114, 147], [124, 163], [119, 181]], [13, 7.5, 6, 4.2, 3.2], legG, 6)}${L([[172, 116], [184, 137], [187, 147], [179, 164], [185, 182]], [13, 7.5, 6, 4.2, 3.2], legG, 7)}
      ${foot(119, 183, '#2a2060')}${foot(185, 184, '#2a2060')}
      <!-- a trader's harness of gold, a contract crystal on the breast -->
      <path d="M146 92 Q160 104 176 98" stroke="#e8c070" stroke-width="2" fill="none"/><path d="M152 93 Q156 106 160 104" stroke="#e8c070" stroke-width="1.2" fill="none"/>
      <!-- neck: long and curved; gold plates down its front -->
      <path d="${limb([[168, 98], [176, 80], [180, 62], [186, 46], [194, 34]], [18, 13, 11, 9.5, 9])}" fill="${skinG}" filter="${M.flesh(8)}"/>
      ${rep(8, k => `<path d="M${f1(181 + k * 1.6)} ${f1(94 - k * 7.5)} q4 -1 6 -4" stroke="#f0dca8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)}
      <!-- arms: slender, folded; three long clawed fingers -->
      ${L([[176, 98], [188, 110], [194, 118], [202, 112]], [6, 4.5, 3.6, 2.6], skinG, 9)}
      <path d="M202 112 l6 -3 M202 112 l7 1 M202 112 l5 4" stroke="#f0dca8" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="160" cy="112" r="14" fill="${rgu([[0, '#bff7ff', 0.6], [1, '#bff7ff', 0]], 160, 112, 14)}"/><path d="M160 104 l4 7 l-4 9 l-4 -9z" fill="${lgu([[0, '#ffffff'], [1, '#3ab8d8']], 0, 104, 0, 120)}" filter="${glowF(1.5, 1.4)}"/>
      <!-- the crest: long red and gold plumes that rise and flush as they speak -->
      ${[[-2.4, 46, '#d83a3a'], [-2.2, 54, '#e8b04a'], [-2.0, 48, '#d83a3a'], [-1.8, 40, '#ff8a4a'], [-2.6, 34, '#e8b04a']].map(([a, l, c], i) => `<path d="${limb([[194, 26], [194 + Math.cos(a) * l * 0.5, 26 + Math.sin(a) * l * 0.5 + 2], [194 + Math.cos(a) * l, 26 + Math.sin(a) * l + 8]], [3.4, 2.6, 0.8])}" fill="${c}" filter="${M.feather(20 + i)}"/>`).join('')}
      <!-- the head: a hooked beak, a large eye -->
      <path d="${head}" fill="${lgu([[0, '#b8a0f0'], [0.5, '#6a4ac8'], [1, '#2a1a6a']], 188, 20, 230, 48)}" filter="${M.flesh(10)}"/>
      <path d="M214 30 Q232 34 246 46 Q236 44 226 42Z" fill="${lgu([[0, '#f8e8b8'], [1, '#a8783a']], 214, 30, 246, 46)}" filter="${M.chitin(11)}"/>
      <path d="M216 38 Q230 42 242 47" stroke="#4a2a10" stroke-width="0.6" fill="none"/>
      <circle cx="206" cy="29" r="3.6" fill="#0a0820"/><circle cx="206" cy="29" r="2.6" fill="${rgu([[0, '#fff0a0'], [0.5, '#e8901a'], [1, '#5a2a08']], 205.5, 28.5, 2.6)}"/><path d="M206 27 v4" stroke="#050302" stroke-width="1"/><circle cx="205" cy="28" r="0.7" fill="#fff"/>
      <path d="M200 25 q6 -3 12 1" stroke="#2a1a6a" stroke-width="0.8" fill="none"/>
      ${motes(40, 3, '#ffe2a8', [0, 40, 300, 120], 0.8)}
      ${cap('about 3.2 m tall · six limbs · they talk with sound and with the colours on their skin')}`;
    }, { bloom: 0.6 });
  },
  velshari_home() {
    return P(() => {
      const cx = 176, cy = 92, rx = 104, ry = 36;
      const seg = (a0, a1, w, col, extra = '') => { const p = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `<path d="M${f1(x0)} ${f1(y0)} A${rx} ${ry} 0 0 ${a1 > a0 ? 1 : 0} ${f1(x1)} ${f1(y1)}" stroke="${col}" stroke-width="${w}" fill="none" ${extra}/>`; };
      return `${space(41, { neb: '#2a3f8a', neb2: '#8a3a5a', n: 180 })}
      <!-- their star, far off -->
      <circle cx="268" cy="22" r="30" fill="${rgu([[0, '#fff8e0', 1], [0.15, '#ffe3a0', 0.8], [1, '#ff9a3a', 0]], 268, 22, 30)}"/>${rays(268, 22, 9, 120, '#ffe7b0', 0.12, 6.28, 0, 3)}
      ${planet(30, 214, 120, { pal: PL.earth, f: 2.5, seed: 6, atmo: '#8fd0ff', lx: 0.8, ly: -0.9, clouds: 0.55, night: '#ffcf7a' })}
      <!-- the caravan-ring: its far half -->
      ${seg(Math.PI, 2 * Math.PI, 14, lgu([[0, '#4a5268'], [0.5, '#8f99b0'], [1, '#2a3040']], 0, cy - ry - 7, 0, cy - ry + 7), `filter="${M.metal(3)}"`)}
      ${seg(Math.PI, 2 * Math.PI, 3, '#1a2030', 'transform="translate(0 6)" opacity="0.8"')}
      <!-- spokes and the hub -->
      ${[0.5, 1.6, 2.7, 3.8, 4.9, 6.0].map(a => `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a) * rx * 0.97)} ${f1(cy + Math.sin(a) * ry * 0.97)}" stroke="#6f7a92" stroke-width="2.2"/><path d="M${cx} ${cy} L${f1(cx + Math.cos(a) * rx * 0.97)} ${f1(cy + Math.sin(a) * ry * 0.97)}" stroke="#c9d2e6" stroke-width="0.5" opacity="0.6"/>`).join('')}
      <!-- the little round world in the middle, where they live (owner, 2026-12-23) -->
      ${planet(cx, cy, 25, { pal: ['#2a5a8a', '#3a7a9a', '#6a9a5a', '#b8a86a', '#e8dcc0'], atmo: '#c8b0ff', seed: 21, f: 4, lx: 0.6, ly: -0.6, night: '#ffd27a' })}${rep(9, k => { const a = 2.5 + k * 0.42; return `<path d="M${f1(cx + Math.cos(a) * 24)} ${f1(cy + Math.sin(a) * 24)}l${f1(Math.cos(a) * 7)} ${f1(Math.sin(a) * 7)}" stroke="${k % 2 ? '#ffd98a' : '#9fd8ff'}" stroke-width="1.7" stroke-linecap="round"/>`; })}
      <!-- the near half, with its windows: a strip of land inside, lit by the sun-line -->
      ${seg(0, Math.PI, 18, lgu([[0, '#2a3040'], [0.4, '#a7b0c4'], [0.7, '#717a90'], [1, '#22283a']], 0, cy + ry - 9, 0, cy + ry + 9), `filter="${M.metal(5)}"`)}
      ${seg(0.05, Math.PI - 0.05, 4.5, '#ffd98a', `opacity="0.85" filter="${glowF(2, 1.2)}" transform="translate(0 -2)"`)}
      ${seg(0.05, Math.PI - 0.05, 4.5, '#2a3a2a', 'stroke-dasharray="1.2 3.5" transform="translate(0 -2)" opacity="0.8"')}
      ${(() => { seedAt(9); return rep(70, k => { const a = 0.08 + k / 70 * (Math.PI - 0.16), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry + 4; return `<rect x="${f1(x - 0.6)}" y="${f1(y)}" width="1.2" height="1.4" fill="${rnd() > 0.3 ? '#ffe7a3' : '#7fd0ff'}" opacity="${f1(rr(0.4, 1))}"/>`; }); })()}
      ${rep(16, k => { const a = k / 16 * Math.PI, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; return `<path d="M${f1(x)} ${f1(y - 9)} v18" stroke="#11151f" stroke-width="0.8" opacity="0.7"/>`; })}
      <!-- docked and arriving freighters, each riding the star's wind on a wire loop many kilometres wide -->
      ${[[64, 44, 1], [250, 150, 0.75], [128, 166, 0.55]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
        <ellipse rx="34" ry="30" fill="${rgu([[0, '#7fd0ff', 0], [0.85, '#7fd0ff', 0.08], [1, '#9fe0ff', 0.25]], 0, 0, 34)}"/>
        <ellipse rx="34" ry="30" fill="none" stroke="#bfe8ff" stroke-width="0.8" opacity="0.8"/>
        ${rep(6, k => `<line x1="0" y1="0" x2="${f1(Math.cos(k * 1.05) * 34)}" y2="${f1(Math.sin(k * 1.05) * 30)}" stroke="#bfe8ff" stroke-width="0.3" opacity="0.5"/>`)}
        <path d="M-9 -3 h16 l4 3 l-4 3 h-16z" fill="${lgu([[0, '#f0d090'], [1, '#7a5a2a']], 0, -3, 0, 3)}"/>${rep(4, k => `<rect x="${-8 + k * 4}" y="3.4" width="3.2" height="3" fill="#a77a3a"/>`)}<circle cx="-10" cy="0" r="1.6" fill="#9fd8ff" filter="${glowF(1.5, 1.5)}"/></g>`).join('')}
      ${cap("ships dock at the ring; the Vel'Shari live on the little world in its middle", '#c9d6f2')}`;
    }, { bloom: 0.7 });
  },
  velshari_tech() {
    return P(() => `${space(57, { neb: '#1f4a8a', neb2: '#4a2a7a', n: 140 })}
      <!-- the star's wind, streaming past -->
      ${(() => { seedAt(3); return rep(40, () => { const y = rr(0, 200), x = rr(-40, 300), l = rr(20, 70); return `<path d="M${f1(x)} ${f1(y)} h${f1(l)}" stroke="#ffd9a0" stroke-width="${f1(rr(0.2, 0.6))}" opacity="${f1(rr(0.08, 0.25))}"/>`; }); })()}
      <circle cx="-20" cy="100" r="60" fill="${rgu([[0, '#fff4d0', 0.9], [0.3, '#ffcf7a', 0.4], [1, '#ff9a3a', 0]], -20, 100, 60)}"/>
      <!-- the magnetic sail: a loop of superconducting wire, its field pushing the wind aside in a glowing bow -->
      <path d="M150 12 C230 12 276 56 276 100 C276 144 230 188 150 188 C110 188 92 170 86 150" stroke="#9fe8ff" stroke-width="12" fill="none" opacity="0.08" filter="${blU(6)}"/>
      <path d="M110 18 C60 40 50 80 54 110 C60 150 90 180 140 188" stroke="#bfefff" stroke-width="16" fill="none" opacity="0.12" filter="${blU(8)}"/>
      <ellipse cx="160" cy="100" rx="112" ry="86" fill="none" stroke="#cdf4ff" stroke-width="1.3" filter="${glowF(2, 1.6)}"/>
      <ellipse cx="160" cy="100" rx="112" ry="86" fill="${rgu([[0.7, '#6fd8ff', 0], [1, '#6fd8ff', 0.12]], 160, 100, 112)}"/>
      ${rep(12, k => { const a = k / 12 * Math.PI * 2; return `<line x1="160" y1="100" x2="${f1(160 + Math.cos(a) * 112)}" y2="${f1(100 + Math.sin(a) * 86)}" stroke="#bfe8ff" stroke-width="0.35" opacity="0.45"/>`; })}
      <!-- the ship at the middle of the loop -->
      <g transform="translate(160 100)">
        <path d="M-40 -5 L26 -7 L40 0 L26 7 L-40 5 L-46 0Z" fill="${lgu([[0, '#f6dc9a'], [0.5, '#b88a44'], [1, '#4a3418']], 0, -7, 0, 7)}" filter="${M.metal(7)}"/>
        ${rep(8, k => `<rect x="${-36 + k * 8}" y="6" width="7" height="7" rx="1" fill="${lgu([[0, '#c99a52'], [1, '#5a3a14']], 0, 0, 0, 1)}" filter="${M.metal(8 + k)}"/><path d="M${-36 + k * 8} 9.5 h7" stroke="#3a2408" stroke-width="0.5"/>`)}
        ${rep(8, k => `<rect x="${-36 + k * 8}" y="-13" width="7" height="7" rx="1" fill="${lgu([[0, '#e0b46a'], [1, '#7a5222']], 0, 0, 0, 1)}"/>`)}
        <path d="M26 -3 h10" stroke="#9fd8ff" stroke-width="1.6" filter="${glowF(1, 2)}"/>
        ${rep(6, k => `<circle cx="${-30 + k * 10}" cy="-1" r="0.7" fill="#ffe7a3"/>`)}
        <circle cx="-46" cy="0" r="3" fill="#bfefff" filter="${glowF(3, 2)}"/>
        <path d="M-40 0 L-112 -86 M-40 0 L-112 86 M40 0 L112 -40 M40 0 L112 40" stroke="#bfe8ff" stroke-width="0.4" opacity="0.6"/>
      </g>
      <!-- a contract crystal: a deal grown into a crystal lattice, impossible to forge -->
      <g transform="translate(40 160)"><circle r="16" fill="${rgu([[0, '#bff7ff', 0.6], [1, '#bff7ff', 0]], 0, 0, 16)}"/><path d="M0 -14 L7 0 L0 16 L-7 0Z" fill="${lgu([[0, '#ffffff'], [1, '#3ab8d8']], 0, -14, 0, 16)}" filter="${glowF(1.5, 1.2)}"/><path d="M0 -14 V16 M-7 0 H7 M-3 -7 L4 8" stroke="#fff" stroke-width="0.4"/></g>
      ${cap('a sail of wire 60 km wide, pushed by the wind from a star · crystals: deals nobody can forge', '#bfe9ff')}`, { bloom: 0.8 });
  },
  // -------- in the game --------
  velshari_ground() {
    return P(() => {
      const dome = rgu([[0, '#fff4c8'], [0.5, '#e8c070'], [1, '#6a4a1a']], 62, 70, 34);
      return `${ground(['#d9c58a', '#d2bd80', '#ddc993', '#cfb97a'], 20, 5, { w: 220, tp: ['#ffffff', '#ece2cc', '#cbbd9e'] })}
      <rect x="220" width="80" height="200" fill="#3a7fb6"/>${water(220, 0, 80, 200, 9)}
      <path d="M220 0 Q214 50 222 100 T218 200" stroke="#f4ecd6" stroke-width="5" fill="none" opacity="0.65" filter="${blU(1.5)}"/>
      <path d="M224 0 Q218 50 226 100 T222 200" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.6"/>
      ${terr('M30 30 h160 v140 h-160z', '#2fb5a8', 0.16)}
      <!-- the stone quay and a paved square -->
      <rect x="40" y="96" width="140" height="60" fill="#c9b48a" opacity="0.65"/>
      <path d="${rep(14, k => `M${40 + k * 10} 96v60`)}${rep(6, k => `M40 ${96 + k * 10}h140`)}" stroke="#8a7a5a" stroke-width="0.4" opacity="0.6"/>
      <!-- the bazaar dome: striped silk on a ring of pillars -->
      ${shade(66, 92, 32, 12)}
      <path d="M36 88 a30 27 0 0 1 60 0z" fill="${dome}" filter="${vol(3)}"/>
      ${rep(7, k => `<path d="M${41 + k * 8} 88 Q${55 + k * 2} 68 66 61" stroke="#3a6ad8" stroke-width="2" fill="none" opacity="0.8"/>`)}<circle cx="66" cy="76" r="6" fill="#7ad8ff" filter="${glowF(2, 1.8)}"/>
      <circle cx="66" cy="60" r="2.6" fill="#f2c14e" stroke="#7a4a14" stroke-width="0.6"/><path d="M66 58 v-8 l7 2 l-7 2" fill="#2fb5a8" stroke="#1a5a54" stroke-width="0.5"/>
      <rect x="36" y="86" width="60" height="7" fill="${lgu([[0, '#a26a28'], [1, '#5a3410']], 0, 86, 0, 93)}"/>${rep(8, k => `<rect x="${38 + k * 7.4}" y="87" width="3" height="5" fill="#2a1808"/>`)}
      <!-- market stalls with awnings, crates and jars -->
      ${[[112, 108, '#2fb5a8'], [136, 108, '#e9b44c'], [112, 132, '#c23a6a'], [136, 132, '#7a5ad0']].map(([x, y, c], i) => `${shade(x + 10, y + 16, 12, 4)}<rect x="${x}" y="${y}" width="20" height="14" fill="#7a5a32" filter="${vol(10 + i)}"/><path d="M${x - 2} ${y + 2} h24 l-2 -6 h-20z" fill="${c}" filter="${vol(20 + i)}"/><path d="M${x + 2} ${y - 4} v6 M${x + 8} ${y - 4} v6 M${x + 14} ${y - 4} v6" stroke="#fff" stroke-width="1.2" opacity="0.5"/>${rep(3, k => `<circle cx="${x + 4 + k * 6}" cy="${y + 9}" r="2" fill="${['#e9b44c', '#ffefc0', '#c45a2a'][k]}"/>`)}`).join('')}
      ${rep(5, k => `${shade(170, 112 + k * 9, 4, 1.5)}<rect x="165" y="${105 + k * 9}" width="8" height="7" fill="#a77a42" stroke="#5a3a14" stroke-width="0.5" filter="${vol(30 + k)}"/><path d="M165 ${108.5 + k * 9} h8" stroke="#5a3a14" stroke-width="0.4"/>`)}
      <!-- the mooring mast, with a courier tied up -->
      ${shade(152, 66, 10)}<rect x="148" y="18" width="8" height="48" fill="${lgu([[0, '#f4dc98'], [1, '#8a6a2a']], 148, 0, 156, 0)}"/>${rep(6, k => `<path d="M148 ${22 + k * 8} l8 4" stroke="#5a6278" stroke-width="0.6"/>`)}
      <path d="M142 22 h20 l-10 -12z" fill="#e8c070" filter="${vol(40)}"/><circle cx="152" cy="17" r="2.4" fill="#7ad8ff" filter="${glowF(1.5, 2)}"/><circle cx="152" cy="30" r="10" fill="none" stroke="#9fe0ff" stroke-width="1.2" opacity="0.8"/>
      <path d="M160 28 l14 -2 l3 2 l-3 2 l-14 -2z" fill="#e3c27a" stroke="#6b3d10" stroke-width="0.5"/>
      <!-- the contract vault: a crystal on a pedestal, under guard -->
      ${shade(92, 150, 14, 5)}<rect x="80" y="140" width="24" height="9" fill="#9a8a6a" filter="${vol(41)}"/>
      <circle cx="92" cy="128" r="14" fill="${rgu([[0, '#bff7ff', 0.6], [1, '#bff7ff', 0]], 92, 128, 14)}"/>
      <path d="M92 114 l8 14 l-8 14 l-8 -14z" fill="${lgu([[0, '#f4ffff'], [1, '#3ab8d8']], 0, 114, 0, 142)}" stroke="#e8ffff" stroke-width="0.6"/>
      <!-- traders: tall, four thin legs, a long neck; crest colours flashing -->
      ${[[58, 128, '#ff6fb0'], [70, 138, '#ffd36b'], [48, 146, '#7af0ff'], [122, 160, '#ff6fb0']].map(([x, y, c]) => `${shade(x + 2, y + 3, 6, 2)}<path d="M${x - 4} ${y} l1 -6 M${x - 1} ${y} l0 -6 M${x + 2} ${y} l0 -6 M${x + 5} ${y} l-1 -6" stroke="#2a1a6a" stroke-width="1"/><ellipse cx="${x + 0.5}" cy="${y - 7}" rx="6" ry="2.6" fill="#5a3ab8"/><path d="M${x + 4} ${y - 8} q1 -6 0 -10" stroke="#6a4ac8" stroke-width="2.2" fill="none"/><circle cx="${x + 4.5}" cy="${y - 19}" r="2.2" fill="#7a5ad8"/><path d="M${x + 3} ${y - 21} l-3 -3 M${x + 4} ${y - 21} l-1 -4" stroke="#d83a3a" stroke-width="0.9"/><circle cx="${x + 3.5}" cy="${y - 20.5}" r="1.3" fill="${c}"/>`).join('')}
      <!-- a sail-sled: a ground-effect barge skimming the water -->
      ${shd(254, 124, 18, 4, 0.35)}<path d="M268 118 q20 2 32 -2" stroke="#fff" stroke-width="1.5" fill="none" opacity="0.6"/><path d="M234 115 h34 l7 5 l-7 5 h-34 l-3 -5z" fill="${lgu([[0, '#f4d898'], [1, '#8a5a24']], 0, 115, 0, 125)}" filter="${vol(42)}"/>${rep(4, k => `<rect x="${238 + k * 7}" y="117" width="5" height="6" fill="#7a4a1a"/>`)}
      <path d="M250 114 v-28 l17 24z" fill="${lgu([[0, '#ffffff'], [1, '#d9cfb8']], 250, 0, 267, 0)}" filter="${vol(43)}"/><path d="M250 86 v28" stroke="#5a3410" stroke-width="1"/>
      <!-- an escort skiff (they hire their fighting out) -->
      ${shd(258, 54, 12, 3, 0.3)}<path d="M276 50 q12 1 20 -2" stroke="#fff" stroke-width="1" fill="none" opacity="0.5"/><path d="M244 50 l24 -5 l-4 5 l4 5z" fill="#2fb5a8" stroke="#0e4b45" stroke-width="0.6" filter="${vol(44)}"/><circle cx="252" cy="50" r="1.6" fill="#ffe7a3"/>
      ${call(66, 60, 70, 34, 'Bazaar dome')}${call(152, 16, 196, 20, 'Mooring mast')}${call(92, 116, 40, 112, 'Contract vault')}${call(256, 88, 250, 72, 'Sail-sled')}${call(264, 46, 268, 28, 'Escort skiff')}${call(126, 104, 128, 82, 'Market')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.25, vig: 0.2, grain: 0.03 });
  },
  velshari_map() {
    return P(() => {
      const coast = y => 205 + Math.sin(y * 0.05) * 14 + Math.sin(y * 0.17) * 4;
      const land = (x, y) => { const c = coast(y); if (x > c) return x < c + 8 ? '#3f86bd' : null; const v = vn(x, y, 2); return x > c - 6 ? '#d9c98e' : v > 0.75 ? '#5f9a52' : v > 0.4 ? '#7fb36a' : '#77ab62'; };
      return `<rect width="300" height="200" fill="${lgu([[0, '#2a6aa2'], [1, '#1c4f80']], 0, 0, 300, 0)}"/>${pixels((x, y) => (x > coast(y) + 8 ? (vn(x, y, 31) > 0.85 ? '#3576ac' : null) : null))}
      ${pixels(land)}${mapRelief(3, 0.4)}
      ${pixels((x, y) => (blob(x, y, 90, 100, 70, 60, 0.3, 7) && x < coast(y) - 4 ? '#c0483e' : null))}
      ${pixels((x, y) => (blob(x, y, 90, 100, 70, 60, 0.3, 7) && !blob(x, y, 90, 100, 64, 54, 0.3, 7) && x < coast(y) - 4 ? '#7a1e18' : null))}
      ${[[70, 80], [110, 120], [60, 130]].map(([x, y]) => `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="#fff4e0" stroke="#5a1410" stroke-width="0.8"/>`).join('')}
      <!-- trade posts: small gold enclaves rented on other peoples' coasts, joined by sea lanes -->
      <path d="M197 60 Q260 90 300 70 M203 150 Q250 120 300 140 M197 60 Q236 110 203 150" stroke="#9ff0e6" stroke-width="1.4" stroke-dasharray="3 3" fill="none"/>
      ${[[190, 60], [196, 150]].map(([x, y]) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="#e9b44c"/><rect x="${x - 8}" y="${y - 8}" width="16" height="16" fill="none" stroke="#2fb5a8" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="3" fill="#fff4c8"/>`).join('')}
      ${UG(262,98,-10,.30,vsSledArt())}
      ${pill(190, 44, "Vel'Shari post")}${pill(252, 116, 'sail-sled')}${pill(90, 100, 'a nation (red)')}${pill(250, 186, 'sea lane')}
      ${badge('MAP VIEW')}`;
    }, { bloom: 0, vig: 0.15, grain: 0 });
  },
  velshari_space() {
    return P(() => `${space(201, { nebA: 0.25 })}
      ${planet(-30, 236, 176, { pal: PL.earth, f: 3, seed: 9, atmo: '#8fd0ff', lx: 0.7, ly: -0.8, clouds: 0.6, night: '#ffcf7a' })}
      <!-- the caravan-ring parked in orbit: one icon in the sky, like a space station, but far bigger -->
      ${tHabitat(212, 66, 62, { rot: -6 })}
      <!-- a magsail freighter: a big faint loop with a dot of a ship -->
      <g transform="translate(88 56)"><ellipse rx="28" ry="24" fill="${rgu([[0.7, '#7fd0ff', 0], [1, '#7fd0ff', 0.18]], 0, 0, 28)}" stroke="#bfe8ff" stroke-width="0.8"/><rect x="-5" y="-2" width="10" height="4" fill="#e3c27a" filter="${vol(5)}"/><circle cx="-6" cy="0" r="1.5" fill="#bfefff" filter="${glowF(1.5, 2)}"/></g>
      <!-- couriers: fast little needles -->
      ${[[140, 122], [252, 146]].map(([x, y]) => `<path d="M${x - 22} ${y} h20" stroke="#7fd0ff" stroke-width="1.6" opacity="0.5" filter="${blU(1)}"/><path d="M${x} ${y} l14 -2 l-14 -2z" fill="#e9f8ff"/><circle cx="${x}" cy="${y - 2}" r="1.3" fill="#9fe8ff" filter="${glowF(1.5, 2)}"/>`).join('')}
      ${pill(212, 108, 'Spinning habitat: they live in the middle')}${pill(88, 94, 'Magsail freighter')}${pill(150, 136, 'Courier')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ---------- shared with techs/art11.js (2026-12-23) ----------
// a spinning habitat seen at an angle: a wide ring with docks and spokes, and a little round world in the middle (r = ring radius)
function tHabitat(x, y, r, o = {}) {
  const ry = r * 0.34, b = r * 0.3, back = `M${f1(-r)} 0A${f1(r)} ${f1(ry)} 0 0 1 ${f1(r)} 0`, front = `M${f1(-r)} 0A${f1(r)} ${f1(ry)} 0 0 0 ${f1(r)} 0`;
  const w = r * 0.13, rim = lgu([[0, '#f4ecff'], [0.5, '#a894d8'], [1, '#4a3a86']], -r, 0, r, 0);
  const ringPart = (d, k) => `<path d="${d}" stroke="#241a48" stroke-width="${f1(w * 1.25)}" fill="none"/><path d="${d}" stroke="${rim}" stroke-width="${f1(w)}" fill="none" filter="${M.metal(k)}"/><path d="${d}" stroke="#ffd98a" stroke-width="${f1(w * 0.16)}" stroke-dasharray="${f1(r * 0.02)} ${f1(r * 0.05)}" fill="none"/>`;
  const spokes = [0.35, 1.35, 2.4, 3.6, 4.55, 5.6].map(a => [Math.cos(a), Math.sin(a)]);
  const ln = ([c, s]) => `<line x1="${f1(c * b)}" y1="${f1(s * b * 0.8)}" x2="${f1(c * r)}" y2="${f1(s * ry)}" stroke="#cfc2f0" stroke-width="${f1(r * 0.018)}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot == null ? -10 : o.rot})">
    ${ringPart(back, 3)}${spokes.filter(p => p[1] < 0).map(ln).join('')}
    ${planet(0, 0, b, { pal: ['#2a5a8a', '#3a7a9a', '#6a9a5a', '#b8a86a', '#e8dcc0'], atmo: '#c8b0ff', seed: 21, f: 4, lx: -0.6, ly: -0.6, night: '#ffd27a' })}
    ${rep(7, k => { const a = 2.6 + k * 0.33; return `<path d="M${f1(Math.cos(a) * b * 0.97)} ${f1(Math.sin(a) * b * 0.97)}l${f1(Math.cos(a) * b * 0.28)} ${f1(Math.sin(a) * b * 0.28)}" stroke="${k % 2 ? '#ffd98a' : '#9fd8ff'}" stroke-width="${f1(b * 0.07)}" stroke-linecap="round"/>`; })}
    ${spokes.filter(p => p[1] >= 0).map(ln).join('')}${ringPart(front, 4)}
    ${[0.5, 1.2, 1.95, 2.65].map((a, k) => `<rect x="${f1(Math.cos(a) * r - r * 0.05)}" y="${f1(Math.sin(a) * ry)}" width="${f1(r * 0.1)}" height="${f1(r * 0.09)}" fill="#e8c070" filter="${vol(k + 2)}"/>`).join('')}
  </g>`;
}
// one Lumen lattice from the side: an oval of honeycomb with colonies hanging under it
const tLattice = (x, y, w, sd, lit = 0.7) => `${glow(x, y, w * 0.9, '#ffc85a', lit)}<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${f1(w * 0.09)}" fill="${lgu([[0, '#fff2c0'], [1, '#d8902a']], 0, y - w * 0.09, 0, y + w * 0.09)}" stroke="#fff4d0" stroke-width="0.6"/>${rep(Math.round(w / 8), k => `<path d="M${f1(x - w / 2 + 5 + k * 8)} ${f1(y - 2)}l3 -1.6l3 1.6v3l-3 1.6l-3 -1.6z" fill="none" stroke="#a8641a" stroke-width="0.5"/>`)}${rep(Math.round(w / 16), k => zooid(x - w / 2 + 9 + k * 16, y + w * 0.09 + 5, 4.2, '#ffb040', 1, sd + k))}`;
// ===================================== THE LUMEN =====================================
// a hanging zooid: a see-through bell with a glowing heart and a fringe of fine threads
function zooid(x, y, r, col, a = 1, s = 1) {
  seedAt(s);
  return `<g opacity="${a}">
    <path d="M${f1(x - r)} ${f1(y)} q${f1(r)} ${f1(-r * 1.5)} ${f1(2 * r)} 0 q${f1(-r)} ${f1(r * 0.5)} ${f1(-2 * r)} 0z" fill="${rgu([[0, '#ffffff', 0.85], [0.5, col, 0.45], [1, col, 0.08]], x, y - r * 0.5, r * 1.3)}" stroke="#ffe8f6" stroke-width="0.35" stroke-opacity="0.7"/>
    <ellipse cx="${f1(x)}" cy="${f1(y - r * 0.45)}" rx="${f1(r * 0.28)}" ry="${f1(r * 0.22)}" fill="#fffbe0" filter="${glowF(1.2, 1.6)}"/>
    ${rep(7, k => `<path d="M${f1(x - r * 0.9 + k * r * 0.3)} ${f1(y)} q${f1(rr(-2, 2))} ${f1(r * 0.8)} ${f1(rr(-2, 2))} ${f1(r * rr(1.2, 2.4))}" stroke="${col}" stroke-width="0.3" fill="none" opacity="0.55"/>`)}</g>`;
}
Object.assign(PIC, {
  lumen_them() {
    return P(() => {
      const cx = 150, cy = 50;
      return `<rect width="300" height="200" fill="${lgu([[0, '#0a0a2a'], [0.35, '#3a2a6a'], [0.62, '#b8607a'], [0.8, '#f0a060'], [1, '#4a2a3a']], 0, 0, 0, 200)}"/>
      <!-- the far sun, low on the cloud deck -->
      <circle cx="40" cy="132" r="60" fill="${rgu([[0, '#fff2c0', 0.9], [0.2, '#ffc070', 0.5], [1, '#ff7a3a', 0]], 40, 132, 60)}"/>
      <!-- towering cloud banks, lit from the low sun -->
      ${clouds('#ffd0a0', '#5a2440', { f: [0.012, 0.03], seed: 7, k: 3, mid: 0.5, az: 200, el: 20 }, [0, 90, 300, 110], 'opacity="0.95"')}
      ${clouds('#ffb880', '#3a1430', { f: [0.02, 0.05], seed: 11, k: 3.2, mid: 0.48, az: 200, el: 25 }, [0, 135, 300, 65])}
      <rect y="120" width="300" height="80" fill="${lgu([[0, '#c06040', 0], [1, '#2a0e18', 0.55]], 0, 120, 0, 200)}"/>
      <!-- haze between -->
      <rect y="80" width="300" height="60" fill="${lgu([[0, '#ff9a6a', 0], [0.6, '#ff9a6a', 0.25], [1, '#ff9a6a', 0]], 0, 80, 0, 140)}"/>
      <!-- colonies far off, drifting -->
      <g filter="${bl(0.8)}">${[[44, 62, 0.28], [262, 78, 0.34], [226, 36, 0.2], [90, 100, 0.18]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="0.8"><ellipse rx="40" ry="26" fill="${rgu([[0, '#fff4c2', 0.9], [1, '#ff7ab8', 0.15]], 0, -5, 40)}"/>${rep(7, k => `<ellipse cy="${32 + k * 12}" rx="${9 - k}" ry="5" fill="#ffe7a3" opacity="${0.7 - k * 0.07}"/>`)}</g>`).join('')}</g>
      <!-- the float: a bladder of hydrogen, its skin thin enough to see through -->
      <ellipse cx="${cx}" cy="${cy}" rx="58" ry="40" fill="${rgu([[0, '#ff9ad5', 0.35], [1, '#ff9ad5', 0]], cx, cy, 58)}" filter="${bl(4)}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="42" ry="30" fill="${rgu([[0, '#fff6d8', 0.55], [0.55, '#ffb0dc', 0.42], [0.92, '#c07aff', 0.5], [1, '#ffffff', 0.8]], cx - 10, cy - 12, 46)}"/>
      <path d="${rep(9, k => `M${f1(cx - 40 + k * 10)} ${f1(cy - 25 + Math.abs(4 - k) * 2.5)} Q${f1(cx - 36 + k * 9)} ${cy} ${f1(cx - 34 + k * 8.5)} ${f1(cy + 26 - Math.abs(4 - k) * 2)}`)}" stroke="#ffffff" stroke-width="0.5" fill="none" opacity="0.4"/>
      <path d="M${cx - 30} ${cy - 18} q10 -10 26 -10" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round" filter="${bl(0.8)}"/>
      <!-- a lattice of stiffer tissue holds the float's shape: a honeycomb catching the light, and a golden glow inside -->
      ${(() => { const id = uid('c'); def(`<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="42" ry="30"/></clipPath>`); let h = ''; for (let r = -4; r <= 4; r++) for (let q = -6; q <= 6; q++) { const x = cx + q * 8 + (r % 2) * 4, y = cy + r * 7; h += `<path d="M${x} ${y - 4.6} l4 2.3 v4.6 l-4 2.3 l-4 -2.3 v-4.6z" fill="none" stroke="#ffd36b" stroke-width="0.5"/>`; } return `<g clip-path="url(#${id})" opacity="0.65">${h}</g>`; })()}
      <ellipse cx="${cx}" cy="${cy + 12}" rx="22" ry="12" fill="#ffd36b" opacity="0.55" filter="${bl(4)}"/>
      <path d="M${cx} ${cy + 20} ${rep(7, k => `M${cx} ${cy + 18} L${cx - 30 + k * 10} ${cy + 70 + (k % 2) * 16}`)}" stroke="#ffd36b" stroke-width="0.6" opacity="0.75" filter="${glowF(1, 1.6)}"/>
      <!-- the bell rim and a crown of swimming bells around the float's base -->
      <path d="M${cx - 42} ${cy + 6} Q${cx} ${cy + 30} ${cx + 42} ${cy + 6}" stroke="#ffd6ee" stroke-width="1.2" fill="none" opacity="0.8"/>
      ${rep(8, k => zooid(cx - 35 + k * 10, cy + 30 - Math.abs(3.5 - k) * 1.5, 5, ['#ffb3e1', '#ffe7a3', '#9ab8ff'][k % 3], 0.95, k + 3))}
      <!-- the stem: a chain of linked bodies, each with its own job (feeding, seeing, carrying young) -->
      <path d="M${cx} ${cy + 30} C${cx + 6} ${cy + 70} ${cx - 10} ${cy + 100} ${cx + 4} ${cy + 140}" stroke="#ffd6ee" stroke-width="1.4" fill="none" opacity="0.8"/>
      ${rep(12, k => { const t = k / 11, y = cy + 34 + t * 106, x = cx + Math.sin(t * 5) * 6 + t * 2; return zooid(x, y, 8 - t * 4.2, ['#ffe7a3', '#ff9ad5', '#ffe7a3', '#9ab8ff'][k % 4], 1 - t * 0.35, 20 + k); })}
      <!-- fishing threads, beaded with lures -->
      ${rep(9, k => { seedAt(60 + k); const x0 = cx - 24 + k * 6, len = rr(60, 120); return `<path d="M${x0} ${cy + 40} c${f1(rr(-14, 14))} ${f1(len * 0.3)} ${f1(rr(-20, 20))} ${f1(len * 0.6)} ${f1(rr(-12, 12))} ${f1(len)}" stroke="#ffc8ea" stroke-width="0.35" fill="none" opacity="0.5"/>${rep(5, j => `<circle cx="${f1(x0 + rr(-10, 10))}" cy="${f1(cy + 50 + j * len / 5)}" r="${f1(rr(0.5, 1.2))}" fill="#fff6b0" opacity="0.9"/>`)}`; })}
      <!-- light-speech: rings of colour pulsing out from the float -->
      <g filter="${glowF(1.5, 1.4)}">${[62, 80, 100, 122].map((r, k) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${f1(r * 0.66)}" fill="none" stroke="${['#ffe7a3', '#ff9ad5', '#9ab8ff', '#ffe7a3'][k]}" stroke-width="${1.2 - k * 0.2}" opacity="${0.6 - k * 0.12}" stroke-dasharray="${k % 2 ? '6 4' : 'none'}"/>`).join('')}</g>
      ${motes(50, 21, '#fff0d0', [0, 0, 300, 200], 0.7)}
      ${cap('one colony, 40 m across · it floats in the clouds of a gas giant and talks in light', '#ffe0c8')}`;
    }, { bloom: 0.75 });
  },
  lumen_home() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#120a2a'], [0.45, '#4a1e46'], [0.7, '#c8643a'], [1, '#3a1410']], 0, 0, 0, 200)}"/>
      ${clouds('#ffc890', '#4a1838', { f: [0.008, 0.04], seed: 21, k: 3, mid: 0.48, az: 180, el: 25 }, [0, 100, 300, 100])}
      ${clouds('#ffe0b0', '#6a2a40', { f: [0.006, 0.05], seed: 23, k: 3, mid: 0.55, az: 180, el: 25 }, [0, 60, 300, 50], 'opacity="0.55"')}
      <rect y="0" width="300" height="200" fill="${lgu([[0, '#000', 0.3], [0.5, '#000', 0], [1, '#000', 0.5]], 0, 0, 0, 200)}"/>
      <!-- lightning far off: they harvest it -->
      <path d="M36 112 l8 -16 l-5 1 l9 -22 l-3 -1 l6 -14" stroke="#eef4ff" stroke-width="1.4" fill="none" filter="${glowF(3, 2)}"/>
      <circle cx="44" cy="112" r="30" fill="${rgu([[0, '#c8d8ff', 0.4], [1, '#c8d8ff', 0]], 44, 112, 30)}"/>
      <!-- a drifting reef-city: a lattice of grown membranes, held up by thousands of float bladders -->
      <g transform="translate(160 88)">
        <ellipse rx="130" ry="40" fill="${rgu([[0, '#ffd2f0', 0.3], [1, '#ffd2f0', 0]], 0, 0, 130)}"/>
        ${rep(18, k => { const a = k / 18 * Math.PI * 2; return `<path d="M0 -6 Q${f1(Math.cos(a) * 50)} ${f1(Math.sin(a) * 18 - 26)} ${f1(Math.cos(a) * 112)} ${f1(Math.sin(a) * 32)}" stroke="#ffd6ee" stroke-width="${k % 3 ? 0.6 : 1.4}" fill="none" opacity="0.6"/>`; })}
        ${rep(5, k => `<ellipse rx="${30 + k * 20}" ry="${f1((30 + k * 20) * 0.3)}" cy="${-4 + k * 2}" fill="none" stroke="#ffd6ee" stroke-width="0.5" opacity="${0.55 - k * 0.07}"/>`)}
        ${(() => { seedAt(17); return rep(150, () => { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 110, r = rr(1, 4.5) * (1 - d / 160); return `<circle cx="${f1(Math.cos(a) * d)}" cy="${f1(Math.sin(a) * d * 0.3 - 10 - (1 - d / 110) * 14)}" r="${f1(r)}" fill="${rgu([[0, '#ffffff', 0.9], [1, ['#ffb3e1', '#ffe7a3', '#c8b0ff'][Math.floor(rnd() * 3)], 0.35]], 0, 0, 1)}"/>`; }); })()}
        <g filter="${glowF(4, 1.6)}"><ellipse rx="22" ry="10" cy="-14" fill="#fff4c8"/></g>
        <!-- hanging gardens: feeding chains trailing below the city -->
        ${(() => { seedAt(33); return rep(36, () => { const x = rr(-100, 100), l = rr(16, 60) * (1 - Math.abs(x) / 140); return `<path d="M${f1(x)} ${f1(18 - Math.abs(x) * 0.08)} q${f1(rr(-3, 3))} ${f1(l / 2)} ${f1(rr(-4, 4))} ${f1(l)}" stroke="#ffc4ec" stroke-width="0.5" fill="none" opacity="0.55"/>${rep(3, j => `<circle cx="${f1(x + rr(-2, 2))}" cy="${f1(22 + j * l / 3)}" r="0.8" fill="#fff6b0"/>`)}`; }); })()}
      </g>
      ${motes(40, 5, '#ffe7d0', [0, 0, 300, 200], 0.6)}
      ${cap('a reef-city drifting on a cloud band · grown, not built · lit by its own people', '#ffe0c8')}`, { bloom: 0.8 });
  },
  lumen_tech() {
    return P(() => `${space(61, { neb: '#5a2a7a', neb2: '#2a3a8a', n: 120 })}
      <!-- the gas giant below -->
      ${planet(150, 300, 190, { pal: PL.gas, f: 4, seed: 5, bands: true, atmo: '#ffc890', lx: -0.3, ly: -1 })}
      <!-- a lattice of Lumen flashes together and pushes another's sail up from the clouds (owner, 2026-12-23) -->
      <polygon points="146,150 154,150 168,48 132,48" fill="${lgu([[0, '#fff3a0', 0.6], [1, '#fff3a0', 0.05]], 0, 150, 0, 48)}" filter="${bl(1.5)}"/>
      ${glow(150, 148, 40, '#ffffff', 0.8)}${tLattice(150, 148, 84, 3, 0.8)}
      <g transform="translate(150 44)">
        <path d="M-46 0 Q0 -26 46 0 Q0 -8 -46 0z" fill="${lgu([[0, '#ffffff'], [0.5, '#d8d0ff'], [1, '#8a7ad0']], -46, 0, 46, 0)}" opacity="0.95"/>
        <path d="M-46 0 Q0 -26 46 0" stroke="#ffffff" stroke-width="0.6" fill="none"/>
        ${rep(9, k => `<line x1="${-40 + k * 10}" y1="${f1(-Math.sin((k + 0.5) / 9 * Math.PI) * 9)}" x2="0" y2="10" stroke="#e0d8ff" stroke-width="0.3"/>`)}
        ${zooid(0, 16, 6, '#ff9ad5', 1, 3)}
        <path d="M-30 -4 Q0 -18 30 -4" stroke="#fff" stroke-width="1.5" fill="none" opacity="0.6" filter="${bl(1)}"/>
      </g>
      <!-- minds made of light: a photonic brain, thinking in flashes -->
      <g transform="translate(46 70)" filter="${glowF(1.2, 1.5)}">${(() => { seedAt(8); let o = ''; const pts = rep(0, () => ''); const P2 = []; for (let i = 0; i < 18; i++) P2.push([rr(-30, 30), rr(-22, 22)]); P2.forEach(([x, y], i) => { const [x2, y2] = P2[(i * 7 + 3) % 18]; o += `<path d="M${f1(x)} ${f1(y)} L${f1(x2)} ${f1(y2)}" stroke="${['#ffe7a3', '#ff9ad5', '#9ab8ff'][i % 3]}" stroke-width="0.4" opacity="0.6"/>`; }); P2.forEach(([x, y], i) => { o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr(0.8, 2))}" fill="${['#fff6c0', '#ffb3e1', '#c0d0ff'][i % 3]}"/>`; }); return o; })()}</g>
      ${T(18, 106, 'a mind made of light', '#ffe0f6', 8, 'start', 600)}
      ${cap('sails pushed by the light of their own kind · minds made of light', '#ddd2ff')}`, { bloom: 0.8 });
  },
  // -------- in the game --------
  lumen_ground() {
    return P(() => `<rect width="300" height="200" fill="#d79a5e"/>
      ${clouds('#fff0d0', '#b86a3a', { f: [0.02, 0.06], seed: 31, k: 2.2, mid: 0.4, az: 225, el: 40, s: 5 }, [0, 0, 300, 200])}
      <path d="${rep(15, k => `M${k * 20} 0v200`)}${rep(10, k => `M0 ${k * 20}h300`)}" stroke="#6a3a1a" stroke-width="0.35" opacity="0.15"/>
      ${terr('M20 40 q130 -40 260 10 v120 q-130 30 -260 -10z', '#ff9ad5', 0.14)}
      <!-- the "ground" is cloud tops: their reef-nodes float on it -->
      ${[[80, 92, 1], [184, 72, 1.2], [242, 132, 0.85]].map(([x, y, s], i) => `${shd(x + 8 * s, y + 16 * s, 28 * s, 7 * s, 0.25)}
        <ellipse cx="${x}" cy="${y}" rx="${30 * s}" ry="${16 * s}" fill="${rgu([[0, '#ffe7a3', 0.55], [1, '#ff9ad5', 0]], x, y, 30 * s)}"/>
        ${rep(14, k => `<path d="M${x} ${y} Q${f1(x + Math.cos(k * 0.45) * 14 * s)} ${f1(y + Math.sin(k * 0.45) * 4 * s - 6 * s)} ${f1(x + Math.cos(k * 0.45) * 26 * s)} ${f1(y + Math.sin(k * 0.45) * 13 * s)}" stroke="#ffd6ee" stroke-width="0.8" fill="none" opacity="0.8"/>`)}
        ${(() => { seedAt(i + 4); return rep(16, () => { const a = rr(0, 6.28), d = rr(6, 24) * s; return `<circle cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y + Math.sin(a) * d * 0.5)}" r="${f1(rr(1, 2.4) * s)}" fill="#fff3f9" opacity="0.85"/>`; }); })()}
        <ellipse cx="${x}" cy="${y - 2 * s}" rx="${9 * s}" ry="${5 * s}" fill="#fffbe0" filter="${glowF(2.5, 1.6)}"/>`).join('')}
      <!-- lightning mast: catches the storms -->
      ${shade(132, 152, 6)}<path d="M130 150 v-36" stroke="${lgu([[0, '#e8e0ff'], [1, '#8a7ad0']], 128, 0, 132, 0)}" stroke-width="3.4"/><circle cx="130" cy="112" r="4" fill="#d8d0ff" filter="${vol(3)}"/>
      <path d="M130 108 l-6 -10 l5 0 l-5 -12" stroke="#ffffff" stroke-width="1.4" fill="none" filter="${glowF(2, 2)}"/>
      <!-- a drift-pod: a string of bladders carrying goods on the wind -->
      ${rep(5, k => `${shd(42 + k * 9, 158 - k * 2, 4, 1.5, 0.25)}<circle cx="${40 + k * 9}" cy="${150 - k * 2}" r="4.4" fill="${rgu([[0, '#ffffff'], [1, '#ff9ad5']], 38 + k * 9, 148 - k * 2, 5)}" stroke="#fff" stroke-width="0.4"/>`)}<rect x="58" y="153" width="10" height="5" fill="#a86a3a" stroke="#5a3010" stroke-width="0.4"/>
      <!-- glare-swarm: retaliation only, a cloud of colonies flashing light at once -->
      <circle cx="244" cy="48" r="22" fill="${rgu([[0, '#fffbd0', 0.5], [1, '#fffbd0', 0]], 244, 48, 22)}"/>${rep(11, k => `<circle cx="${232 + (k % 4) * 8 + (Math.floor(k / 4) % 2) * 4}" cy="${38 + Math.floor(k / 4) * 9}" r="2.8" fill="#fffbd0" filter="${glowF(1.5, 1.6)}"/>`)}
      ${call(184, 56, 196, 26, 'Reef-node')}${call(130, 112, 156, 100, 'Lightning mast')}${call(58, 146, 60, 178, 'Drift-pod')}${call(244, 66, 264, 84, 'Glare-swarm')}
      ${badge('ZOOMED IN (cloud tops)')}`, { bloom: 0.4, vig: 0.2, grain: 0.03 });
  },
  lumen_map() {
    return P(() => `${pixels((x, y) => { const b = Math.floor((y + Math.sin(x * 0.04) * 8 + Math.sin(x * 0.013 + y * 0.02) * 6) / 22) % 5; const v = vn(x, y, 11); return [['#c8783c', '#c0703a'], ['#d98a4a', '#e0954f'], ['#b86a34', '#ae6230'], ['#e09a5a', '#e8a666'], ['#a85e30', '#b06634']][(b + 5) % 5][v > 0.5 ? 1 : 0]; })}${mapRelief(5, 0.18)}
      <!-- their reefs drift along the bands; on the map they are glowing dots that move slowly -->
      ${[[40, 30], [90, 34], [150, 76], [210, 74], [70, 120], [250, 160], [130, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${rgu([[0, '#ff9ad5', 0.65], [1, '#ff9ad5', 0]], x, y, 9)}"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#fff8dc" stroke="#c0508a" stroke-width="0.6"/>`).join('')}
      <path d="M46 30 h40 M156 76 h50 M76 120 h50" stroke="#ffc8ea" stroke-width="1" stroke-dasharray="2 3"/><path d="M86 28 l4 2 l-4 2 M206 74 l4 2 l-4 2 M126 118 l4 2 l-4 2" fill="#ffc8ea"/>
      ${pill(150, 60, 'reef (drifting)')}${pill(250, 146, 'reef')}
      <!-- a storm they steer round -->
      ${pixels((x, y) => { const d = Math.hypot(x - 230, (y - 110) * 1.3); return d < 22 ? (Math.floor(d / 5 + Math.atan2(y - 110, x - 230) * 1.2) % 2 ? '#7a3a1a' : '#5a2a12') : null; })}${pill(230, 86, 'storm')}
      ${badge('MAP VIEW (a gas giant)')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
  lumen_space() {
    return P(() => `${space(211, { nebA: 0.2 })}
      ${planet(150, 310, 190, { pal: PL.gas, f: 5, seed: 8, bands: true, atmo: '#ffc890', lx: -0.4, ly: -1 })}
      <!-- light-reflector sails: a lattice pushed up by the glare of another (owner, 2026-12-23) -->
      <path d="M96 146 L188 46 L204 56Z" fill="#fff0c0" opacity="0.4" filter="${blU(2.5)}"/>${glow(96, 146, 26, '#ffffff', 0.9)}${tLattice(96, 144, 56, 3, 0.8)}
      <path d="M176 40 Q196 26 216 48 Q200 58 186 56Z" fill="${lgu([[0, '#ffffff'], [1, '#ffd98a']], 176, 30, 216, 58)}"/>${tLattice(204, 66, 34, 6, 0.5)}
      ${pill(84, 112, 'one lattice flashes together')}${pill(214, 92, 'the other rides its light')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE STONEBORN =====================================
Object.assign(PIC, {
  stone_them() {
    return P(() => {
      const plateG = lgu([[0, '#9aa2ae'], [0.35, '#5a606c'], [0.7, '#2e323a'], [1, '#15171c']], 0, 70, 0, 150);
      const legG = lgu([[0, '#6a7078'], [1, '#202328']], 0, 120, 0, 175);
      const lava = '#ff7a2a';
      // shell plates in overlapping rows over the dome of the back, like a pangolin's scales
      const dome = 'M68 148 Q74 96 120 80 Q152 70 186 80 Q228 96 236 148 Q150 158 68 148Z';
      const clip = uid('c'); def(`<clipPath id="${clip}"><path d="${dome}"/></clipPath>`);
      let plates = '';
      for (let row = 0; row < 11; row++) {
        const y = 70 + row * 7.6;
        for (let x = 58 + (row % 2) * 6.5; x < 246; x += 13) {
          const g = lgu([[0, '#8a8070'], [0.25, '#5a5244'], [0.7, '#2a2620'], [1, '#0e0d0b']], 0, y, 0, y + 12);
          plates += `<path d="M${f1(x - 7.4)} ${f1(y)} Q${f1(x - 7.4)} ${f1(y + 9)} ${f1(x)} ${f1(y + 12.5)} Q${f1(x + 7.4)} ${f1(y + 9)} ${f1(x + 7.4)} ${f1(y)} Q${f1(x)} ${f1(y - 3)} ${f1(x - 7.4)} ${f1(y)}Z" fill="${g}" stroke="#0a0908" stroke-width="0.7"/>`;
        }
      }
      return `<rect width="300" height="200" fill="${lgu([[0, '#1a0c08'], [0.5, '#3a1a10'], [1, '#120806']], 0, 0, 0, 200)}"/>
      <!-- a cavern deep in the crust: the far wall glows with heat -->
      ${layer(['#120806', '#2a140c', '#4a2414', '#6a3418'], { f: [0.02, 0.05], seed: 3, k: 1.6 }, 'opacity="0.9"')}
      <path d="M0 0 L300 0 L300 30 Q240 50 200 24 Q150 6 100 36 Q50 60 0 34Z" fill="#070302" opacity="0.85" filter="${bl(3)}"/>
      <circle cx="250" cy="130" r="90" fill="${rgu([[0, '#ff8a3a', 0.55], [0.4, '#c8401a', 0.25], [1, '#c8401a', 0]], 250, 130, 90)}"/>
      <!-- the lava river behind -->
      <path d="M180 130 Q230 120 300 128 L300 140 Q236 134 186 140Z" fill="${lgu([[0, '#fff0a0'], [0.4, '#ffb03a'], [1, '#c8301a']], 0, 120, 0, 140)}" filter="${glowF(3, 1.6)}"/>
      <path d="M180 130 Q230 120 300 128 L300 140 Q236 134 186 140Z" fill="#fff" filter="${tex(['#3a1008', '#8a2a10', '#ffb03a', '#fff0a0'], { f: [0.06, 0.2], seed: 9, k: 2.4, mid: 0.45 })}" opacity="0.55"/>
      <!-- the ground: broken rock and black glass -->
      <path d="M0 140 Q60 128 120 138 T300 140 V200 H0Z" fill="#fff" filter="${tex(['#0a0605', '#1e1410', '#3a2a20', '#5a4232'], { f: [0.05, 0.1], seed: 6, k: 1.8 })}"/>
      <path d="M0 140 Q60 128 120 138 T300 140 V200 H0Z" fill="${lgu([[0, '#ff6a2a', 0.35], [0.3, '#ff6a2a', 0], [1, '#000', 0.4]], 0, 130, 0, 200)}"/>
      ${(() => { seedAt(12); return rep(26, () => { const x = rr(0, 300), y = rr(146, 196), r = rr(2, 7); return `<path d="M${f1(x - r)} ${f1(y)} l${f1(r * 0.6)} ${f1(-r * 0.8)} l${f1(r)} ${f1(-r * 0.2)} l${f1(r * 0.5)} ${f1(r)}z" fill="#1a1210" filter="${M.rock(Math.floor(x))}"/>`; }); })()}
      <!-- steam rising from a vent -->
      <rect x="20" y="40" width="70" height="110" fill="#fff" filter="${cloud('#e8d890', { f: [0.04, 0.015], seed: 5, k: 2.4, mid: 0.55 })}" opacity="0.5"/>
      ${shd(152, 168, 84, 10, 0.75)}
      <!-- six short legs, each a column of armoured rings; built for 2.5 times Earth's gravity -->
      ${[[92, -1], [114, -1], [136, -1], [166, 1], [190, 1], [212, 1]].map(([x, d], i) => `<path d="${limb([[x, 136], [x + d * 5, 152], [x + d * 8, 168]], [16, 14, 12], 0)}" fill="${legG}" filter="${M.chitin(30 + i)}"/>${rep(3, j => `<path d="M${f1(x + d * j * 2.6 - 7)} ${145 + j * 8} q7 3 14 0" stroke="#0a0b0e" stroke-width="0.9" fill="none"/>`)}<path d="M${x + d * 8 - 8} 169 q8 -5 16 0 l-2 3 h-12z" fill="#2a2a2e"/>`).join('')}
      <!-- the shell: plates of iron sulfide grown into the skin, like a real deep-sea snail's -->
      <path d="${dome}" fill="#2a2620"/>
      <g clip-path="url(#${clip})"><g filter="${M.metal(6)}">${plates}</g>
        <path d="${dome}" fill="${rgu([[0, '#000', 0], [0.7, '#000', 0.1], [1, '#000', 0.6]], 130, 84, 120)}"/></g>
      <path d="M72 140 Q80 92 124 80" stroke="#d8d0c0" stroke-width="1.2" fill="none" opacity="0.35" filter="${bl(0.8)}"/>
      <!-- crystals growing out of its back: silica it eats comes out as blue crystal along the spine -->
      ${[[96, 104, 9, -0.5], [112, 90, 12, -0.35], [130, 82, 14, -0.15], [150, 78, 16, 0], [170, 80, 14, 0.15], [190, 88, 12, 0.35], [208, 100, 10, 0.5], [122, 96, 7, -0.2], [180, 94, 7, 0.25]].map(([x, y, h, a], i) => `<g transform="translate(${x} ${y + 4}) rotate(${f1(a * 40)})"><path d="M-3.4 0 L-1 ${-h} L1.6 ${-h * 1.1} L3.4 0Z" fill="${lgu([[0, '#e8fbff'], [0.5, '#5ac8f0'], [1, '#1a4a7a']], -3, -h, 3, 0)}" filter="${glowF(1.2, 1.2)}"/><path d="M-1 ${-h} L0.4 0" stroke="#ffffff" stroke-width="0.4" opacity="0.8"/></g>`).join('')}
      ${[[84, 122], [100, 112], [214, 112], [226, 124]].map(([x, y]) => `<path d="M${x - 4} ${y} L${x} ${y - 9} L${x + 4} ${y}Z" fill="#3a3630" filter="${M.rock(x)}"/>`).join('')}
      <!-- lava light on its flank, rust in the seams -->
      <path d="M150 80 Q218 88 236 148 Q200 152 160 152Z" fill="${lavaGlow()}" style="mix-blend-mode:screen" clip-path="url(#${clip})"/>
      ${(() => { seedAt(14); return rep(22, () => `<circle cx="${f1(rr(86, 220))}" cy="${f1(rr(96, 142))}" r="${f1(rr(0.6, 2))}" fill="#a4501a" opacity="${f1(rr(0.3, 0.7))}"/>`); })()}
      <!-- the skirt of the shell, and soft grey skin under it -->
      <path d="M70 146 Q150 160 234 146 L228 153 Q150 168 76 153Z" fill="#4a4640" filter="${M.flesh(8)}"/>
      <!-- the head: a heavy wedge; jaws of diamond-hard teeth that grind rock -->
      <path d="M222 128 Q244 110 268 122 Q280 130 276 140 Q262 150 234 148 Q222 142 222 128Z" fill="${lgu([[0, '#8a8478'], [0.5, '#4a4640'], [1, '#1a1816']], 0, 112, 0, 150)}" filter="${M.chitin(12)}"/>
      <path d="M232 122 q12 -8 26 -4 M236 128 q12 -6 26 -2" stroke="#0a0b0e" stroke-width="0.8" fill="none"/>
      <path d="M268 132 l12 -4 l-3 6 l9 0 l-8 5 l7 4 l-11 0" fill="${lgu([[0, '#ffffff'], [1, '#9aa8c0']], 0, 128, 0, 145)}" stroke="#4a5060" stroke-width="0.5" filter="${M.metal(13)}"/>
      <!-- heat-pits: eyes that see warmth -->
      ${[[252, 124], [259, 123], [246, 127]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#1a0a04"/><circle cx="${x}" cy="${y}" r="1.2" fill="#ffb347" filter="${glowF(1, 1.8)}"/>`).join('')}
      <!-- a mouthful of rock -->
      ${(() => { seedAt(5); return rep(8, () => `<circle cx="${f1(rr(272, 290))}" cy="${f1(rr(138, 154))}" r="${f1(rr(0.5, 1.5))}" fill="#6a5a4a"/>`); })()}
      ${motes(40, 7, '#ffb060', [0, 20, 300, 160], 0.9)}
      ${cap('1.2 m tall, 900 kg · it eats rock · it lives six hundred years', '#f0c9a8')}`;
    }, { bloom: 0.7 });
  },
  stone_home() {
    return P(() => `<rect width="300" height="200" fill="#1a0e08"/>
      <!-- a city bored straight down into the crust, kilometres deep, warmed by the planet's heat -->
      <rect y="34" width="300" height="166" fill="#fff" filter="${tex(['#140a06', '#2a1810', '#3e2618', '#4e321e', '#2a1810'], { f: [0.01, 0.09], seed: 7, k: 1.4 })}"/>
      ${rep(6, k => `<path d="M0 ${60 + k * 24} Q150 ${54 + k * 24 + (k % 2) * 8} 300 ${62 + k * 24}" stroke="#0a0504" stroke-width="${0.6 + (k % 3) * 0.4}" fill="none" opacity="0.6"/>`)}
      <rect y="0" width="300" height="34" fill="${lgu([[0, '#2a1a2a'], [1, '#6a3a24']], 0, 0, 0, 34)}"/>
      <rect y="26" width="300" height="10" fill="#fff" filter="${tex(['#3a2418', '#5a3a24', '#7a5032'], { f: [0.08, 0.3], seed: 2 })}"/>
      ${[118, 150, 182].map((x, i) => `<path d="M${x - 9} 26 L${x} 8 L${x + 9} 26 M${x - 6} 18 h12" stroke="#6a7078" stroke-width="1.6" fill="none"/><circle cx="${x}" cy="8" r="2.4" fill="#8a9098"/><rect x="${x - 3}" y="2" width="6" height="2" fill="#ff5a2a" opacity="${0.6 + i * 0.1}"/>`).join('')}
      <!-- the main shaft, with cages going up and down -->
      <rect x="138" y="26" width="24" height="174" fill="${lgu([[0, '#080404'], [0.5, '#1a0e08'], [1, '#080404']], 138, 0, 162, 0)}"/>
      ${rep(3, k => `<path d="M${144 + k * 6} 26 v174" stroke="#4a4a4e" stroke-width="0.6"/>`)}
      ${[[141, 70], [153, 128]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="12" fill="#6a7078" stroke="#2a2a2e"/><rect x="${x + 1.5}" y="${y + 3}" width="4" height="4" fill="#ffc060"/>`).join('')}
      <!-- chambers off the shaft: halls lit with warm light, terraces, workshops -->
      ${[[34, 62, 84, 26, '#ffb35a'], [186, 86, 92, 28, '#ffcf7a'], [26, 120, 96, 30, '#ff9a4a'], [176, 140, 100, 22, '#ffb35a']].map(([x, y, w, h, c], i) => `
        <path d="M${x} ${y + h} V${y + h * 0.35} Q${x + w / 2} ${y - h * 0.45} ${x + w} ${y + h * 0.35} V${y + h}Z" fill="${rgu([[0, '#fff0c0', 1], [0.25, c, 0.95], [0.75, '#6a2a10', 1], [1, '#1a0a04', 1]], x + w / 2, y + h * 0.75, w * 0.62)}"/>
        <path d="M${x} ${y + h} V${y + h * 0.35} Q${x + w / 2} ${y - h * 0.45} ${x + w} ${y + h * 0.35} V${y + h}" stroke="#0a0402" stroke-width="2" fill="none" opacity="0.8"/>
        ${rep(Math.floor(w / 16), k => `<rect x="${x + 8 + k * 16}" y="${y + h * 0.3}" width="3" height="${f1(h * 0.7)}" fill="#3a1a0a" opacity="0.85"/>`)}
        <path d="M${x + 4} ${y + h * 0.62} h${w - 8}" stroke="#2a1206" stroke-width="1.4"/>
        ${rep(Math.floor(w / 14), k => `<rect x="${x + 5 + k * 14}" y="${y + h * 0.62 - 5}" width="7" height="5" fill="#2a1408"/><rect x="${x + 6.5 + k * 14}" y="${y + h * 0.62 - 4}" width="4" height="2.4" fill="#ffe6a0"/>`)}
        <path d="M${x + w * (i % 2 ? 0 : 1)} ${y + h - 2} H${i % 2 ? 138 : 162}" stroke="#2a1408" stroke-width="4"/><path d="M${x + w * (i % 2 ? 0 : 1)} ${y + h - 3.5} H${i % 2 ? 138 : 162}" stroke="#ffb35a" stroke-width="0.5" opacity="0.6"/>
        ${rep(3, k => `<ellipse cx="${f1(x + w * 0.28 + k * w * 0.2)}" cy="${y + h - 2.5}" rx="3.4" ry="2" fill="#2a2620"/><path d="M${f1(x + w * 0.28 + k * w * 0.2 - 3)} ${y + h - 3} q3 -2 6 0" stroke="#8a8478" stroke-width="0.5" fill="none"/>`)}`).join('')}
      <!-- the magma far below, giving the city its heat -->
      <rect y="176" width="300" height="24" fill="${lgu([[0, '#ff6a1a', 0], [1, '#ff8a2a', 0.9]], 0, 176, 0, 200)}"/>
      <path d="M0 194 Q60 186 120 194 T300 192 V200 H0Z" fill="#ffcf6a" filter="${glowF(3, 1.8)}"/>
      ${cap('a deep city: 4 km down, warmed by the rock around it', '#ffd9b0')}`, { bloom: 0.7 });
  },
  stone_tech() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a0814'], [0.6, '#3a1e2a'], [1, '#7a3a24']], 0, 0, 0, 200)}"/>${stars(80, 31, { h: 110 })}
      <!-- a mass driver: a magnetic rail kilometres long up a mountainside that flings cargo to orbit with no rocket -->
      ${terrain('M0 200 L0 150 Q60 140 110 120 L190 70 Q230 56 260 70 L300 90 V200Z', ['#140c0a', '#2a1c16', '#40302a', '#5a463a'], { seed: 4, f: [0.02, 0.05], rf: 0.03, rs: 5 })}
      <path d="M0 150 Q60 140 110 120 L190 70 Q230 56 260 70 L300 90" stroke="#ff8a4a" stroke-width="1" fill="none" opacity="0.5"/>
      <path d="M20 182 L262 30" stroke="${lgu([[0, '#4a5058'], [1, '#c8d0dc']], 0, 182, 0, 30)}" stroke-width="7" filter="${M.metal(3)}"/>
      ${rep(22, k => `<path d="M${f1(26 + k * 11)} ${f1(178 - k * 6.9)} l-3 -5 m3 5 l4 3" stroke="#2a2e36" stroke-width="1.4"/><circle cx="${f1(26 + k * 11)}" cy="${f1(178 - k * 6.9)}" r="0.9" fill="#7fd0ff" opacity="${0.3 + k / 30}" filter="${glowF(1, 2)}"/>`)}
      ${rep(8, k => `<path d="M${40 + k * 26} ${f1(170 - k * 16.3)} v${f1(14 + k * 3)}" stroke="#3a3e46" stroke-width="2"/>`)}
      <!-- the capsule leaving the end, glowing hot from the air -->
      <path d="M262 30 L292 11" stroke="#9fe8ff" stroke-width="2" filter="${glowF(3, 2)}" opacity="0.9"/>
      <circle cx="292" cy="11" r="3.4" fill="#ffffff" filter="${glowF(3, 2)}"/>
      <!-- diamond tools: grown under crushing pressure -->
      <g transform="translate(60 52)">
        <path d="M0 -20 L16 0 L0 30 L-16 0Z" fill="${lgu([[0, '#ffffff'], [0.4, '#d8ecff'], [1, '#6a8ab0']], -16, -20, 16, 30)}" filter="${glowF(2, 1.2)}"/>
        <path d="M0 -20 L-6 0 L0 30 M0 -20 L6 0 L0 30 M-16 0 H16 M-6 0 L0 -8 L6 0" stroke="#ffffff" stroke-width="0.5" opacity="0.8" fill="none"/>
        <path d="M-6 -12 l3 -4" stroke="#fff" stroke-width="1.5" opacity="0.8"/>
      </g>
      ${T(34, 100, 'diamond, grown', '#ffd9b0', 8)}
      ${cap('mass drivers fling cargo to orbit · diamond tools grown under pressure', '#ffd9b0')}`, { bloom: 0.8 });
  },
  // -------- in the game --------
  stone_ground() {
    return P(() => `${ground(['#4a3a32', '#43342c', '#503f36', '#3d2f28'], 20, 21, { tp: ['#ffffff', '#cfc4b8', '#8e8378'], f: 0.12 })}
      <path d="M0 150 q60 -10 110 6 t120 -6 t70 4" stroke="#ff6a1f" stroke-width="3" fill="none" filter="${glowF(2, 1.6)}"/><path d="M0 150 q60 -10 110 6 t120 -6 t70 4" stroke="#ffe08a" stroke-width="0.8" fill="none"/>
      ${terr('M10 20 h240 v150 h-240z', '#c8763a', 0.15)}
      <!-- bore-shafts: round pits with a headframe; the city is below -->
      ${[[60, 60], [140, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="18" fill="#7a6a5a" filter="${vol(i + 2)}"/><circle cx="${x}" cy="${y}" r="14" fill="${rgu([[0, '#ff9a3a'], [0.35, '#5a2008'], [1, '#0a0402']], x, y, 14)}"/>
        ${shade(x + 2, y + 2, 16, 6)}<path d="M${x - 15} ${y + 2} L${x} ${y - 22} L${x + 15} ${y + 2} M${x - 9} ${y - 8} h18" stroke="#9aa2ae" stroke-width="2.2" fill="none"/><circle cx="${x}" cy="${y - 22}" r="3" fill="#b8c0cc" filter="${vol(5)}"/>${[-16, 16].map(d => `<path d="M${x + d - 2.4} ${y + 12} l2 -9 l2.8 9z" fill="#5ac8f0" filter="${glowF(1, 1.4)}"/>`).join('')}<path d="M${x} ${y - 19} v20" stroke="#2a2a2e" stroke-width="0.6"/>`).join('')}
      <!-- heat vent towers, steaming -->
      ${shade(210, 66, 8)}<rect x="204" y="30" width="12" height="36" fill="${lgu([[0, '#8a929e'], [1, '#3a3e46']], 204, 0, 216, 0)}" filter="${vol(7)}"/><ellipse cx="210" cy="30" rx="6" ry="2.4" fill="#1a0a04"/>
      <rect x="190" y="0" width="40" height="32" fill="#fff" filter="${cloud('#e8dcd0', { f: [0.08, 0.05], seed: 4, k: 2.4, mid: 0.5 })}" opacity="0.8"/>
      <!-- the mass driver rail -->
      ${shd(224, 120, 60, 3, 0.4)}<path d="M150 170 L290 60" stroke="${lgu([[0, '#5a6270'], [1, '#c8d0dc']], 150, 170, 290, 60)}" stroke-width="7"/><path d="M150 170 L290 60" stroke="#2a2e36" stroke-width="1.2" stroke-dasharray="1 5"/>${rep(7, k => `<circle cx="${165 + k * 18}" cy="${158 - k * 14}" r="1.8" fill="#9fe8ff" filter="${glowF(1, 2)}"/>`)}
      <!-- crawler-train: segmented, tracked, slow -->
      ${rep(4, k => `${shade(40 + k * 16, 137, 9, 3)}<rect x="${32 + k * 16}" y="125" width="14" height="10" rx="2" fill="${lgu([[0, '#9aa2ae'], [1, '#4a505a']], 0, 125, 0, 135)}" filter="${vol(10 + k)}"/><rect x="${32 + k * 16}" y="133" width="14" height="3" fill="#1d2026"/><path d="M${33 + k * 16} 134.5 h12" stroke="#5a5e66" stroke-width="0.6" stroke-dasharray="1 1"/>${k ? `<rect x="${30 + k * 16}" y="129" width="2" height="2" fill="#2a2e36"/>` : `<circle cx="34" cy="128" r="1.2" fill="#ffb347" filter="${glowF(1, 2)}"/>`}`)}
      <rect x="49" y="122" width="12" height="4" fill="#7a5a3a"/><rect x="65" y="122" width="12" height="4" fill="#5a4a3a"/>
      <!-- siege-crawler: a war machine with a drill nose -->
      ${shade(100, 173, 24, 6)}<rect x="80" y="156" width="40" height="16" rx="4" fill="${lgu([[0, '#6a707a'], [1, '#22252b']], 0, 156, 0, 172)}" filter="${vol(20)}"/><path d="M84 160 h32 M84 164 h32" stroke="#c8763a" stroke-width="0.8" opacity="0.8"/>
      <path d="M120 158 l16 6 l-16 6z" fill="${lgu([[0, '#ffffff'], [1, '#8a98b0']], 0, 158, 0, 170)}" filter="${vol(21)}"/><path d="M122 160 l12 4 M122 168 l12 -4" stroke="#4a5060" stroke-width="0.5"/>
      <rect x="80" y="170" width="40" height="4" fill="#1d2026"/>
      <!-- shellguard: stoneborn in plating -->
      ${[[60, 178], [44, 181], [28, 177]].map(([x, y], i) => `${shade(x, y + 3, 7, 2.4)}<ellipse cx="${x}" cy="${y}" rx="7" ry="4.4" fill="${lgu([[0, '#9aa2ae'], [1, '#3a3e46']], 0, y - 4, 0, y + 4)}" filter="${vol(30 + i)}"/><path d="M${x - 5} ${y - 1} q5 -3 10 0" stroke="#22252b" stroke-width="0.6" fill="none"/><circle cx="${x + 6}" cy="${y}" r="0.9" fill="#ffb347"/>`).join('')}
      ${call(60, 38, 30, 34, 'Bore-shaft')}${call(210, 30, 248, 22, 'Heat vent')}${call(268, 78, 272, 104, 'Mass driver')}${call(56, 124, 74, 106, 'Crawler-train')}${call(110, 156, 150, 140, 'Siege-crawler')}${call(44, 176, 22, 160, 'Shellguard')}
      ${badge('ZOOMED IN')}`, { bloom: 0.35, vig: 0.2, grain: 0.03 });
  },
  stone_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 5); return v > 0.8 ? '#5a4a40' : v > 0.4 ? '#4a3a32' : '#42332c'; })}${mapRelief(5, 0.35)}
      ${pixels((x, y) => (blob(x, y, 150, 100, 110, 70, 0.3, 4) ? (vn(x, y, 9) > 0.94 ? '#ff9a3a' : null) : null))}
      ${terr('M40 40 q110 -30 220 0 q20 60 0 120 q-110 30 -220 0 q-20 -60 0 -120z', '#c8763a', 0.25)}
      <!-- on the map: few towns (they live underground), long straight crawler lines between them, and glowing vents -->
      <path d="M80 70 L200 60 L240 140 L150 130 Z" stroke="#1a1a1e" stroke-width="3" fill="none"/><path d="M80 70 L200 60 L240 140 L150 130 Z" stroke="#a8b0bc" stroke-width="1.4" fill="none" stroke-dasharray="4 2"/>
      ${[[80, 70], [200, 60], [150, 130], [240, 140]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#120a06" stroke="#ffb347" stroke-width="1.6"/><rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="#ff7a2a"/>`).join('')}
      ${pill(150, 118, 'deep city')}${pill(130, 56, 'crawler line')}${pill(230, 164, '⚙ 340 shellguard')}
      ${badge('MAP VIEW')}`, { bloom: 0.15, vig: 0.15, grain: 0 });
  },
  stone_space() {
    return P(() => `${space(221, { nebA: 0.2, neb: '#5a2a1a' })}
      ${planet(60, 266, 160, { pal: ['#1a0e08', '#2a1a10', '#3a2416', '#5a3a24', '#7a5032', '#9a6a44', '#7a5032', '#c8501a'], f: 4, seed: 12, atmo: '#ff9a6a', lx: 0.5, ly: -1, night: '#ff6a2a' })}
      <!-- capsules flung up by the mass driver, caught by a net in orbit -->
      ${rep(8, k => `<g transform="translate(${110 + k * 14} ${130 - k * 11}) rotate(-38)"><rect x="-3" y="-1.5" width="6" height="3" rx="1" fill="#d8dee8"/><path d="M-3 0 h-${4 + k}" stroke="#ffb35a" stroke-width="1" opacity="${0.8 - k * 0.08}"/></g>`)}
      <path d="M220 28 Q252 38 272 70" stroke="#a8b0bc" stroke-width="1.2" fill="none"/><path d="M220 28 Q236 60 272 70" stroke="#a8b0bc" stroke-width="0.6" fill="none"/>${rep(7, k => `<line x1="${222 + k * 7}" y1="${30 + k * 5.5}" x2="${226 + k * 6}" y2="${42 + k * 4.5}" stroke="#a8b0bc" stroke-width="0.5"/>`)}
      <!-- ore barges: blocky, slow, enormous -->
      ${[[60, 50], [150, 28]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="34" height="13" fill="${lgu([[0, '#9aa2ae'], [1, '#3a3e46']], 0, y, 0, y + 13)}" filter="${vol(i + 3)}"/>${rep(4, k => `<rect x="${x + 2 + k * 8}" y="${y + 2}" width="6" height="5" fill="#6a4a32"/>`)}<rect x="${x - 6}" y="${y + 3}" width="6" height="7" fill="#5a6270"/><circle cx="${x - 7}" cy="${y + 6.5}" r="2.2" fill="#ffb347" filter="${glowF(2, 2)}"/>`).join('')}
      ${pill(140, 104, 'mass-driver capsules')}${pill(246, 86, 'catch-net')}${pill(80, 76, 'ore barge')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// the warm light of lava falling on a surface (screen-blended)
function lavaGlow() { return lgu([[0, '#ff6a1a', 0], [1, '#ff7a2a', 0.55]], 160, 0, 236, 0); }
// ===================================== THE MYCELARI =====================================
// a mushroom: cap (cx, top y), width w, stem height h; gl = gill glow colour
function shroom(x, y, w, h, o = {}) {
  const capG = lgu([[0, o.c1 || '#e0c0ff'], [0.5, o.c2 || '#7a3ad0'], [1, o.c3 || '#22093e']], 0, y - w * 0.3, 0, y + w * 0.16);
  const stemG = lgu([[0, '#3a2a5a'], [0.35, '#a898c8'], [0.7, '#6a5a98'], [1, '#22183a']], x - w * 0.12, 0, x + w * 0.12, 0);
  const gl = o.gl || '#b88aff';
  return `${o.shadow === false ? '' : shd(x + w * 0.05, y + h, w * 0.45, w * 0.06, 0.5)}
    <path d="M${f1(x - w * 0.08)} ${f1(y + h)} Q${f1(x - w * 0.1)} ${f1(y + h * 0.5)} ${f1(x - w * 0.065)} ${f1(y + w * 0.1)} L${f1(x + w * 0.065)} ${f1(y + w * 0.1)} Q${f1(x + w * 0.1)} ${f1(y + h * 0.5)} ${f1(x + w * 0.1)} ${f1(y + h)}Z" fill="${stemG}" filter="${M.flesh(o.s || 1)}"/>
    ${o.ring === false ? '' : `<path d="M${f1(x - w * 0.12)} ${f1(y + h * 0.28)} q${f1(w * 0.12)} ${f1(w * 0.06)} ${f1(w * 0.24)} 0 l${f1(-w * 0.02)} ${f1(w * 0.04)} q${f1(-w * 0.1)} ${f1(w * 0.05)} ${f1(-w * 0.2)} 0z" fill="#d8ccb0" filter="${M.soft(o.s || 1)}"/>`}
    <path d="M${f1(x - w / 2)} ${f1(y + w * 0.12)} Q${x} ${f1(y + w * 0.24)} ${f1(x + w / 2)} ${f1(y + w * 0.12)} Q${x} ${f1(y + w * 0.02)} ${f1(x - w / 2)} ${f1(y + w * 0.12)}Z" fill="${gl}" filter="${glowF(w * 0.03, 1.6)}" opacity="${o.ga || 0.9}"/>
    <path d="${rep(24, k => { const t = k / 23 - 0.5; return `M${x} ${f1(y + w * 0.1)} L${f1(x + t * w * 0.96)} ${f1(y + w * 0.12 + (0.25 - t * t) * w * 0.12)}`; })}" stroke="#2a1050" stroke-width="${f1(Math.max(0.2, w * 0.005))}" opacity="0.7"/>
    <path d="M${f1(x - w / 2)} ${f1(y + w * 0.12)} C${f1(x - w * 0.5)} ${f1(y - w * 0.22)} ${f1(x - w * 0.2)} ${f1(y - w * 0.32)} ${x} ${f1(y - w * 0.32)} C${f1(x + w * 0.2)} ${f1(y - w * 0.32)} ${f1(x + w * 0.5)} ${f1(y - w * 0.22)} ${f1(x + w / 2)} ${f1(y + w * 0.12)} Q${x} ${f1(y + w * 0.04)} ${f1(x - w / 2)} ${f1(y + w * 0.12)}Z" fill="${capG}" filter="${skin({ r: Math.max(1.5, w * 0.06), f: 0.8, bump: 0.02, s: 12, spec: 0.25, exp: 10, seed: o.s || 3, pal: ['#ffffff', '#efe2d0', '#d6c2a6'] })}"/>
    ${o.spots === false ? '' : (() => { seedAt((o.s || 3) * 13); return rep(Math.floor(w / 4), () => { const a = rr(-1.2, 1.2), d = rr(0.1, 0.45); return `<ellipse cx="${f1(x + Math.sin(a) * w * d)}" cy="${f1(y - w * 0.26 + (1 - Math.cos(a)) * w * 0.12 + d * w * 0.1)}" rx="${f1(w * rr(0.01, 0.025))}" ry="${f1(w * 0.01)}" fill="#f0e0ff" opacity="0.5"/>`; }); })()}
    ${o.veins ? `<g filter="${glowF(1.2, 1.8)}">${rep(13, k => { const t = (k / 12 - 0.5) * 2; return `<path d="M${x} ${f1(y - w * 0.3)} Q${f1(x + t * w * 0.3)} ${f1(y - w * 0.28)} ${f1(x + t * w * 0.49)} ${f1(y + w * 0.1)}" stroke="#d8b8ff" stroke-width="0.7" fill="none" opacity="0.8"/>`; })}${rep(4, k => `<path d="M${f1(x - w * (0.12 + k * 0.1))} ${f1(y - w * (0.29 - k * 0.07))} Q${x} ${f1(y - w * (0.33 - k * 0.07))} ${f1(x + w * (0.12 + k * 0.1))} ${f1(y - w * (0.29 - k * 0.07))}" stroke="#d8b8ff" stroke-width="0.5" fill="none" opacity="0.7"/>`)}</g>` : ''}`;
}
Object.assign(PIC, {
  myco_them() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#06081c'], [0.6, '#141a3a'], [1, '#08060e']], 0, 0, 0, 200)}"/>
      <!-- a dim forest of fungus; light falling through gaps far above -->
      ${rays(200, -20, 7, 260, '#c8c0f0', 0.16, 0.9, Math.PI / 2 + 0.25, 4)}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#7a8ac8', { f: [0.012, 0.03], seed: 8, k: 2, mid: 0.55 })}" opacity="0.25"/>
      <g filter="${bl(1.6)}" opacity="0.7">${shroom(36, 70, 40, 70, { s: 4, gl: '#5ad8a8', ga: 0.5, shadow: false })}${shroom(262, 60, 52, 90, { s: 5, gl: '#5ad8a8', ga: 0.5, shadow: false })}${shroom(100, 96, 26, 50, { s: 6, gl: '#5ad8a8', ga: 0.6, shadow: false })}</g>
      <rect y="80" width="300" height="80" fill="${lgu([[0, '#2a4a3a', 0], [0.5, '#2a4a3a', 0.35], [1, '#2a4a3a', 0]], 0, 80, 0, 160)}"/>
      <!-- the forest floor, laced with the white threads of the mind -->
      ${terrain('M0 150 Q80 138 160 146 T300 144 V200 H0Z', ['#0e0a06', '#1e160e', '#2e2416', '#3a2e1c'], { seed: 7, f: [0.06, 0.1] })}
      <g opacity="0.75">${(() => { seedAt(9); return rep(70, () => { const x = rr(0, 300), y = rr(150, 198); return `<path d="M${f1(x)} ${f1(y)} q${f1(rr(-14, 14))} ${f1(rr(-4, 4))} ${f1(rr(-28, 28))} ${f1(rr(-6, 6))}" stroke="#f0e8d8" stroke-width="${f1(rr(0.2, 0.6))}" fill="none"/>`; }); })()}</g>
      ${(() => { seedAt(19); return rep(30, () => `<circle cx="${f1(rr(0, 300))}" cy="${f1(rr(150, 198))}" r="${f1(rr(0.4, 1.1))}" fill="#c49aff" opacity="${f1(rr(0.4, 0.9))}" filter="${glowF(1, 1.5)}"/>`); })()}
      <!-- the speaker: a fruiting body the mind grows to meet you, 9 m tall; its gills flicker as it speaks -->
      <circle cx="150" cy="96" r="80" fill="${rgu([[0, '#b88aff', 0.25], [1, '#b88aff', 0]], 150, 96, 80)}"/>
      ${shroom(150, 58, 150, 100, { s: 7, c1: '#e8ccff', c2: '#7a3ad8', c3: '#1e0838', gl: '#c49aff', ga: 1, veins: 1 })}
      <!-- pulses of light running down the gills: electrical spikes, as real fungi make -->
      <g filter="${glowF(1.5, 1.8)}">${rep(9, k => { const t = (k - 4) / 4.5; return `<path d="M${f1(150 + t * 18)} 74 L${f1(150 + t * 70)} ${f1(78 + (1 - t * t) * 6)}" stroke="#e8fff4" stroke-width="0.8" stroke-dasharray="${2 + k % 3} ${6 + k % 4}" opacity="0.8"/>`; })}</g>
      <!-- the stem's foot: a volva, roots of mycelium fanning out into the soil -->
      <path d="M134 158 q16 -10 32 0 q-16 6 -32 0z" fill="#cbbc9e" filter="${M.soft(9)}"/>
      ${rep(14, k => { seedAt(k + 60); return `<path d="M150 160 q${f1(rr(-40, 40))} ${f1(rr(4, 14))} ${f1(rr(-100, 100))} ${f1(rr(10, 38))}" stroke="#f4ecdc" stroke-width="${f1(rr(0.4, 1.4))}" fill="none" opacity="0.8"/>`; })}
      <!-- smaller speakers around it -->
      ${shroom(64, 132, 30, 26, { s: 11, gl: '#b88aff' })}${shroom(232, 128, 38, 30, { s: 12, gl: '#b88aff' })}${shroom(258, 150, 16, 14, { s: 13, ring: false })}${shroom(42, 158, 14, 10, { s: 14, ring: false })}
      ${motes(90, 31, '#f0e0ff', [0, 0, 300, 170], 0.7)}
      ${cap('a speaker, 9 m tall · the mind below it spans a whole continent', '#e8dcff')}`, { bloom: 0.75 });
  },
  myco_home() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#080a22'], [0.5, '#22224a'], [1, '#0a0812']], 0, 0, 0, 200)}"/>
      ${stars(30, 3, { h: 60 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#8a8ac8', { f: [0.01, 0.03], seed: 18, k: 2, mid: 0.55 })}" opacity="0.3"/>
      <!-- a grown city: spires of living mycelium, shelf-fungus terraces, glowing gill-halls -->
      ${[[40, 70, 26, 0.6], [252, 56, 30, 0.6], [104, 40, 34, 0.9], [196, 30, 40, 1]].map(([x, top, w, a], i) => `<g opacity="${a}" ${a < 1 ? `filter="${bl(0.6)}"` : ''}>
        <path d="M${x - w} 190 C${x - w * 0.8} 120 ${x - w * 0.25} ${top + 40} ${x} ${top} C${x + w * 0.25} ${top + 40} ${x + w * 0.8} 120 ${x + w} 190Z" fill="${lgu([[0, '#c8b0e8'], [0.5, '#7a5aa8'], [1, '#2a1a4a']], x - w, 0, x + w, 0)}" filter="${skin({ r: 4, f: [0.6, 0.08], bump: 0.06, s: 8, spec: 0.2, exp: 8, seed: 20 + i, pal: ['#ffffff', '#e0d4c0', '#b8a890'] })}"/>
        ${rep(5, k => { const y = top + 30 + k * 28, hw = w * (0.3 + k * 0.14); return `<path d="M${f1(x - hw - 10)} ${y} Q${x} ${y - 10} ${f1(x + hw + 10)} ${y} Q${x} ${y + 5} ${f1(x - hw - 10)} ${y}Z" fill="${lgu([[0, '#a86ae8'], [1, '#3a1070']], 0, y - 8, 0, y + 4)}" filter="${M.soft(30 + k + i)}"/><path d="M${f1(x - hw - 8)} ${y + 1} Q${x} ${y + 5} ${f1(x + hw + 8)} ${y + 1}" stroke="#c49aff" stroke-width="1.2" fill="none" filter="${glowF(1.5, 1.6)}" opacity="0.85"/>`; })}
        ${rep(6, k => `<ellipse cx="${f1(x + (k % 2 ? 1 : -1) * w * 0.22)}" cy="${top + 44 + k * 22}" rx="2.4" ry="3.4" fill="#ffe8a0" filter="${glowF(1.2, 1.5)}"/>`)}</g>`).join('')}
      <!-- living bridges of thread between the spires -->
      <path d="M110 70 Q150 92 192 64 M104 110 Q150 128 200 104 M44 120 Q74 132 98 116" stroke="#efe6d2" stroke-width="1.4" fill="none" opacity="0.8"/>
      <path d="M110 70 Q150 92 192 64 M104 110 Q150 128 200 104" stroke="#c49aff" stroke-width="0.5" fill="none" stroke-dasharray="2 4" filter="${glowF(1, 2)}"/>
      ${terrain('M0 176 Q150 166 300 178 V200 H0Z', ['#0e0a06', '#1e160e', '#2e2416'], { seed: 3 })}
      ${shroom(16, 172, 14, 14, { s: 40 })}${shroom(150, 176, 12, 10, { s: 41 })}${shroom(282, 176, 16, 12, { s: 42 })}
      ${motes(70, 9, '#ecdcff', [0, 0, 300, 180], 0.6)}
      ${cap('a grown city: nothing in it was built, everything grew', '#e8dcff')}`, { bloom: 0.8 });
  },
  myco_tech() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#04060a'], [0.5, '#1a1c22'], [1, '#3a3a3e']], 0, 0, 0, 200)}"/>${stars(110, 77, { h: 110 })}
      <!-- a barren world, centuries after a spore pod landed: green spreading out from the crater -->
      ${terrain('M0 120 Q80 110 150 118 T300 114 V200 H0Z', ['#2a2a2c', '#3e3e40', '#58585a', '#787878'], { seed: 12, f: [0.04, 0.08], rf: 0.04 })}
      <path d="M0 120 Q80 110 150 118 T300 114 V200 H0Z" fill="#fff" filter="${cloud('#3a6a2a', { f: [0.03, 0.06], seed: 7, k: 3, mid: 0.4 })}" mask="url(#${(() => { const id = uid('m'); def(`<mask id="${id}"><rect width="300" height="200" fill="${rgu([[0, '#fff'], [0.5, '#fff'], [1, '#000']], 150, 160, 150)}"/></mask>`); return id; })()})"/>
      <ellipse cx="150" cy="160" rx="34" ry="9" fill="#1a1410" filter="${bl(1)}"/>
      <!-- the pod itself: a hardened case of spores the size of a house, cracked open -->
      <g transform="translate(150 146)">
        ${shd(4, 14, 30, 5, 0.6)}
        <path d="M-24 10 C-30 -10 -14 -30 0 -32 C14 -30 30 -10 24 10 Q0 18 -24 10Z" fill="${lgu([[0, '#d8c8a8'], [0.6, '#8a7458'], [1, '#3a2c1c']], 0, -32, 0, 14)}" filter="${M.chitin(15)}"/>${rep(6, k => `<path d="M${-20 + k * 8} ${-14 + Math.abs(2.5 - k) * 5} q4 10 1 22" stroke="#4a3a24" stroke-width="0.8" fill="none" opacity="0.7"/>`)}
        <path d="M-4 -30 l3 12 l-4 8 l5 10 l-3 12" stroke="#1a1208" stroke-width="1.4" fill="none"/>
        <path d="M-2 -18 q10 -4 20 2" stroke="#c49aff" stroke-width="1" fill="none" filter="${glowF(1.5, 2)}"/>
        ${rep(10, k => { seedAt(k + 90); return `<path d="M0 -6 q${f1(rr(-30, 30))} ${f1(rr(-10, 10))} ${f1(rr(-70, 70))} ${f1(rr(10, 24))}" stroke="#f0e8d0" stroke-width="0.6" fill="none" opacity="0.8"/>`; })}
      </g>
      <!-- new fungi rising on the dead ground -->
      ${shroom(84, 146, 12, 12, { s: 50, ring: false })}${shroom(206, 150, 16, 14, { s: 51, ring: false })}${shroom(232, 160, 9, 8, { s: 52, ring: false })}${shroom(64, 164, 8, 7, { s: 53, ring: false })}
      <!-- the spore stream leaving the home world -->
      ${planet(258, 34, 22, { pal: PL.green, f: 2, seed: 5, atmo: '#9adf9a', lx: -0.8, ly: 0.3 })}
      ${rep(30, k => { const t = k / 30; return `<circle cx="${f1(240 - t * 200)}" cy="${f1(40 - t * 20 + Math.sin(k) * 3)}" r="${f1(1.6 - t * 1.1)}" fill="#efe6d2" opacity="${f1(0.9 - t * 0.6)}"/>`; })}
      ${cap('spore pods drift between stars, and turn a dead world green over centuries', '#e8dcff')}`, { bloom: 0.7 });
  },
  // -------- in the game --------
  myco_ground() {
    return P(() => {
      const cap0 = rgu([[0, '#ecd8ff'], [0.6, '#8a4ad8'], [1, '#2a0e4a']], 74, 62, 32);
      return `${ground(['#2e2618', '#342b1c', '#2a2216', '#30281a'], 20, 31, { tp: ['#ffffff', '#d4c8b4', '#a89a84'] })}
      <!-- the mind itself: white threads under every tile of their land -->
      <g opacity="0.5">${(() => { seedAt(77); let o = ''; const grow = (x, y, a, l, w, d) => { if (d > 5 || l < 4) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; o += `<path d="M${f1(x)} ${f1(y)} Q${f1((x + x2) / 2 + rr(-4, 4))} ${f1((y + y2) / 2 + rr(-4, 4))} ${f1(x2)} ${f1(y2)}" stroke="#efe6d2" stroke-width="${f1(w)}" fill="none"/>`; grow(x2, y2, a + rr(-0.6, 0.6), l * 0.8, w * 0.75, d + 1); if (rnd() > 0.4) grow(x2, y2, a + rr(0.5, 1.2) * (rnd() > 0.5 ? 1 : -1), l * 0.7, w * 0.6, d + 1); }; for (let k = 0; k < 9; k++) { const x = rr(0, 300), y = rr(0, 200); for (let j = 0; j < 4; j++) grow(x, y, j * 1.57 + rr(-0.4, 0.4), 22, 1, 0); } return o; })()}</g>
      ${terr('M0 0 h300 v200 h-300z', '#c8a8ff', 0.06)}
      <!-- a spire seen from above: a big round cap, the gills' glow spilling round its edge -->
      <circle cx="80" cy="70" r="42" fill="${rgu([[0.5, '#c8a8ff', 0.5], [1, '#c8a8ff', 0]], 80, 70, 42)}"/>
      ${shade(86, 78, 32, 30)}<circle cx="80" cy="70" r="30" fill="${cap0}" filter="${vol(3, 3)}"/>
      ${(() => { seedAt(5); return rep(18, () => { const a = rr(0, 6.28), d = rr(4, 26); return `<ellipse cx="${f1(80 + Math.cos(a) * d)}" cy="${f1(70 + Math.sin(a) * d)}" rx="${f1(rr(0.8, 2))}" ry="${f1(rr(0.6, 1.4))}" fill="#f8eedc" opacity="0.8"/>`; }); })()}
      <!-- spore silos: puffballs -->
      ${[[200, 60, 11], [224, 76, 9], [208, 86, 7]].map(([x, y, r], i) => `${shade(x + 2, y + 4, r + 2, r)}<circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, '#f4ecff'], [1, '#a890c8']], x - r * 0.3, y - r * 0.3, r * 1.2)}" filter="${vol(10 + i)}"/>${rep(6, k => `<circle cx="${f1(x - r * 0.4 + (k % 3) * r * 0.35)}" cy="${f1(y - r * 0.2 + Math.floor(k / 3) * r * 0.4)}" r="0.7" fill="#a89a80"/>`)}`).join('')}
      <!-- a walker: a crawling fruiting body that carries goods (like a slime mould moving) -->
      ${shade(152, 152, 18, 6)}<path d="M134 150 q18 -20 36 0 q-18 7 -36 0z" fill="${lgu([[0, '#e0c0ff'], [1, '#5a2a9a']], 0, 136, 0, 152)}" filter="${vol(20)}"/>${rep(8, k => `<path d="M${136 + k * 4.4} 150 l${-1 + (k % 2) * 2} 5" stroke="#4a2a7a" stroke-width="1.6" stroke-linecap="round"/>`)}<rect x="144" y="134" width="12" height="6" rx="1" fill="#7a5a32" filter="${vol(21)}"/>
      <path d="M128 150 q-20 2 -40 -6" stroke="#efe6d2" stroke-width="1" fill="none" opacity="0.6" stroke-dasharray="1 2"/>
      <!-- sporeguards: tall caps that cough poison spores -->
      ${[[250, 140], [268, 154], [240, 162]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="16" fill="${rgu([[0, '#e0c8ff', 0.35], [1, '#e0c8ff', 0]], x, y, 16)}"/>${shade(x + 3, y + 5, 8, 4)}<circle cx="${x}" cy="${y}" r="7.5" fill="${rgu([[0, '#d0a0ff'], [1, '#3a1a6a']], x - 2, y - 2, 9)}" filter="${vol(30 + i)}"/>${rep(4, k => `<circle cx="${f1(x + Math.cos(k * 1.6) * 3.4)}" cy="${f1(y + Math.sin(k * 1.6) * 3.4)}" r="0.9" fill="#f4e0c0"/>`)}`).join('')}
      ${motes(30, 4, '#ecdcff', [226, 120, 70, 60], 1)}
      <!-- puffball mines in the ground -->
      ${[[40, 160], [70, 176], [110, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${rgu([[0, '#ffffff'], [1, '#b8ac90']], x - 1, y - 1, 4.5)}" opacity="0.85"/>`).join('')}
      ${call(80, 40, 140, 26, 'Spire (seen from above)')}${call(210, 49, 236, 30, 'Spore silo')}${call(152, 136, 162, 116, 'Walker (carrier)')}${call(254, 132, 262, 112, 'Sporeguard')}${call(70, 172, 40, 182, 'Puffball mines')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.35, vig: 0.2, grain: 0.03 });
  },
  myco_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 3); return v > 0.75 ? '#4a7a40' : v > 0.4 ? '#3f6a3a' : '#355e32'; })}${mapRelief(3, 0.3)}
      <!-- on the map their land isn't a block of colour: it is a web, spreading out along the threads -->
      ${pixels((x, y) => { const v = Math.abs(Math.sin(x * 0.07 + Math.cos(y * 0.05) * 2) + Math.cos(y * 0.06 + x * 0.01)); return v < 0.2 && blob(x, y, 150, 100, 140, 95, 0.2, 6) ? '#e8dcc0' : v < 0.45 && blob(x, y, 150, 100, 130, 85, 0.2, 6) ? '#5a7a4a' : null; })}
      ${[[90, 60], [170, 110], [230, 60], [120, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${rgu([[0, '#c8a8ff', 0.5], [1, '#c8a8ff', 0]], x, y, 14)}"/><circle cx="${x}" cy="${y}" r="6" fill="#efe6d2" stroke="#5a4a30" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2" fill="#c49aff"/>`).join('')}
      ${pill(170, 94, 'grown city')}${pill(64, 120, 'the web (their land)')}${pill(250, 184, '🍄 spreading slowly')}
      ${badge('MAP VIEW')}`, { bloom: 0.15, vig: 0.15, grain: 0 });
  },
  myco_space() {
    return P(() => `${space(231, { nebA: 0.2, neb: '#2a5a3a' })}
      ${planet(262, 222, 124, { pal: PL.green, f: 4, seed: 7, atmo: '#9adf9a', lx: -0.7, ly: -0.7, clouds: 0.45 })}
      <!-- spore pods leave the planet as a thin stream, like smoke, then drift for centuries -->
      <path d="M220 140 Q130 90 20 30" stroke="#efe6d2" stroke-width="8" fill="none" opacity="0.08" filter="${blU(4)}"/>
      ${rep(34, k => { const t = k / 34; return `<circle cx="${f1(220 - t * 200)}" cy="${f1(140 - t * 110 + Math.sin(k) * 6)}" r="${f1(2.6 - t * 1.6)}" fill="${rgu([[0, '#ffffff'], [1, '#c8b890']], 0.4, 0.4, 0.7)}" opacity="${f1(0.95 - t * 0.6)}"/>`; })}
      <!-- a seed-ark: a hardened pod the size of a mountain -->
      <g transform="translate(80 60)">${shd(2, 2, 24, 16, 0.3)}<ellipse rx="22" ry="14" fill="${lgu([[0, '#e8d8b8'], [1, '#5a4a32']], 0, -14, 0, 14)}" filter="${vol(4, 3)}"/>${rep(7, k => `<path d="M${-15 + k * 5} -11 q2 11 0 22" stroke="#6a5a40" stroke-width="0.7" fill="none"/>`)}<circle cx="-20" cy="2" r="2" fill="#c49aff" filter="${glowF(1.5, 2)}"/></g>
      ${pill(140, 112, 'spore stream')}${pill(80, 88, 'seed-ark')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE THALASSI =====================================
// an arm curling out from (x, y) at angle a; returns points along it
function armPts(x, y, a, len, curl, n = 14, s = 1) {
  seedAt(s); const p = []; let ang = a;
  for (let i = 0; i < n; i++) { p.push([x, y]); const step = len / n; x += Math.cos(ang) * step; y += Math.sin(ang) * step; ang += curl * (i / n) * (i / n) * 0.9 + rr(-0.04, 0.04); }
  return p;
}
// a black-smoker chimney with its plume
function smoker(x, y, w, h, s) {
  return `<path d="M${x - w} ${y} Q${x - w * 0.7} ${y - h * 0.5} ${x - w * 0.35} ${y - h} L${x + w * 0.35} ${y - h} Q${x + w * 0.7} ${y - h * 0.5} ${x + w} ${y}Z" fill="${lgu([[0, '#3a2a24'], [0.5, '#1a1210'], [1, '#0a0606']], x - w, 0, x + w, 0)}" filter="${M.rock(s)}"/>
    <path d="M${x - w * 0.3} ${y - h} Q${x - w * 0.5} ${y - h * 0.6} ${x - w * 0.8} ${y}" stroke="#ff8a3a" stroke-width="0.8" fill="none" opacity="0.6" filter="${glowF(1, 2)}"/>
    <path d="M${x - w * 0.35} ${y - h} C${x - w} ${y - h - 30} ${x + w * 2} ${y - h - 50} ${x + w * 0.5} ${y - h - 90} L${x + w * 3} ${y - h - 90} C${x + w * 3} ${y - h - 40} ${x + w} ${y - h - 20} ${x + w * 0.35} ${y - h}Z" fill="#fff" filter="${cloud('#0e0a0a', { f: [0.06, 0.04], seed: s, k: 2, mid: 0.35 })}" opacity="0.9"/>`;
}
Object.assign(PIC, {
  thal_them() {
    return P(() => {
      const skinG = rgu([[0, '#c8b0ff'], [0.45, '#6a4ad8'], [1, '#1a0e4a']], 140, 70, 70);
      const arms = [[-2.6, 1.6], [-2.1, 1.2], [-1.3, -1.4], [-0.5, -1.6], [0.25, 1.5], [0.9, 1.3], [1.6, -1.2], [2.3, -1.5]];
      return `<rect width="300" height="200" fill="${lgu([[0, '#03101e'], [0.5, '#041a2e'], [1, '#020810']], 0, 0, 0, 200)}"/>
      <!-- far below, the glow of the vents; far above, twenty kilometres of ice -->
      <circle cx="240" cy="200" r="110" fill="${rgu([[0, '#ff7a2a', 0.35], [0.5, '#a83a1a', 0.12], [1, '#a83a1a', 0]], 240, 200, 110)}"/>
      <g filter="${bl(1.5)}" opacity="0.7">${smoker(232, 200, 10, 60, 3)}${smoker(272, 200, 7, 40, 4)}${smoker(196, 200, 5, 30, 5)}</g>
      <rect width="300" height="200" fill="#fff" filter="${cloud('#1e5a7a', { f: [0.01, 0.02], seed: 2, k: 2, mid: 0.55 })}" opacity="0.35"/>
      <g filter="${bl(1.6)}" opacity="0.55">${[[40, 70, 8], [58, 86, 5], [24, 96, 5], [250, 60, 7], [270, 84, 5]].map(([x, top, w]) => `<path d="M${x - w} 200 L${x - w * 0.6} ${top + 20} L${x} ${top} L${x + w * 0.6} ${top + 20} L${x + w} 200Z" fill="#1a3a6a"/>${rep(4, k => `<rect x="${x - 1}" y="${top + 24 + k * 16}" width="2" height="3" fill="#7af0ff"/>`)}`).join('')}</g>
      <!-- marine snow drifting down -->
      ${motes(160, 5, '#a8d8ff', [0, 0, 300, 200], 0.7)}
      <!-- the light it gives off falls on the water round it -->
      <circle cx="140" cy="80" r="100" fill="${rgu([[0, '#ff6aa8', 0.18], [0.5, '#7af0ff', 0.08], [1, '#7af0ff', 0]], 140, 80, 100)}"/>
      <!-- eight arms, each with a small brain of its own; the far ones dim in the water -->
      ${arms.map(([a, c], i) => { const up = Math.sin(a) < -0.6; const pts = armPts(140 + Math.cos(a) * 18, 84 + Math.sin(a) * 12, up ? a * 0.5 + (a < -1.57 ? -1.2 : -1.9) * 0.5 : a, up ? 70 + (i % 2) * 14 : 118 + (i % 3) * 18, c, 16, i + 3); const far = Math.sin(a) < -0.6; const w = pts.map((_, j) => 14 * Math.pow(1 - j / 16, 1.3) + 0.8); return `<g opacity="${far ? 0.75 : 1}"><path d="${limb(pts, w)}" fill="${lgu([[0, '#7a5ae8'], [1, '#1a1050']], 0, 0, 1, 1)}" filter="${M.wet(10 + i)}"/>
        ${pts.slice(2, 14).map(([x, y], j) => { const nx = pts[j + 3][0] - x, ny = pts[j + 3][1] - y, l = Math.hypot(nx, ny) || 1, ww = w[j + 2] * 0.32; return `<circle cx="${f1(x - ny / l * ww)}" cy="${f1(y + nx / l * ww)}" r="${f1(Math.max(0.5, w[j + 2] * 0.13))}" fill="#f0d8a0" stroke="#5a3a1a" stroke-width="0.3"/>`; }).join('')}
        ${pts.slice(3, 13).filter((_, j) => j % 3 === 0).map(([x, y], j) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.6 - j * 0.3)}" fill="${['#7af0ff', '#ff9ad5', '#ffe7a3'][(i + j) % 3]}" filter="${glowF(1.4, 1.8)}"/>`).join('')}</g>`; }).join('')}
      <!-- the web of skin between the arms -->
      <path d="M118 96 Q140 116 164 96 Q150 104 140 104 Q128 104 118 96Z" fill="#2a1a6a" opacity="0.8" filter="${M.wet(30)}"/>
      <!-- the mantle: soft, see-through at the edges; organs dimly inside -->
      <path d="M112 86 C104 54 118 26 142 24 C168 24 178 52 170 86 C160 98 122 98 112 86Z" fill="${skinG}" filter="${M.wet(31)}"/>
      <ellipse cx="142" cy="56" rx="18" ry="20" fill="#1a0e4a" opacity="0.35" filter="${bl(3)}"/>
      <path d="M124 40 q16 -14 36 -2" stroke="#e0d8ff" stroke-width="2.6" fill="none" opacity="0.5" stroke-linecap="round" filter="${bl(0.8)}"/>
      <!-- folds of the mantle, and light organs in drifting clusters: how they talk -->
      <path d="M120 70 q8 4 14 -2 M150 72 q8 3 14 -4 M126 34 q6 6 2 14 M160 36 q-4 6 0 12" stroke="#1a1050" stroke-width="0.8" fill="none" opacity="0.5"/>
      <g filter="${glowF(1.5, 1.8)}">${(() => { seedAt(41); return rep(34, () => { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * 22; return `<circle cx="${f1(141 + Math.cos(a) * d * 0.95)}" cy="${f1(56 + Math.sin(a) * d * 1.1)}" r="${f1(rr(0.5, 1.8))}" fill="${['#7af0ff', '#ffd36b', '#ffb060'][Math.floor(rnd() * 3)]}" opacity="${f1(rr(0.4, 1))}"/>`; }); })()}</g>
      <!-- no eyes to speak of: rows of pits that feel electric fields, and a siphon for jetting -->
      ${rep(7, k => `<circle cx="${f1(122 + k * 6)}" cy="${f1(82 + Math.abs(3 - k) * 0.8)}" r="1" fill="#2a0414"/>`)}
      <path d="M168 74 q10 2 14 8 q-6 2 -12 -2z" fill="#4a3aa8" filter="${M.wet(32)}"/>
      ${(() => { seedAt(4); return rep(10, () => `<circle cx="${f1(rr(176, 200))}" cy="${f1(rr(60, 80))}" r="${f1(rr(0.6, 1.8))}" fill="none" stroke="#bfefff" stroke-width="0.4" opacity="0.6"/>`); })()}
      ${cap('6 m from arm tip to arm tip · it lives under 20 km of ice, in the dark', '#a8e8ff')}`;
    }, { bloom: 0.8 });
  },
  thal_home() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#020a14'], [0.6, '#06182a'], [1, '#100808']], 0, 0, 0, 200)}"/>
      <!-- a vent-city: chimneys of mineral grown round hot springs on the sea floor, lit by glowing life -->
      <circle cx="150" cy="170" r="140" fill="${rgu([[0, '#ff8a3a', 0.3], [0.6, '#ff8a3a', 0.06], [1, '#ff8a3a', 0]], 150, 170, 140)}"/>
      ${terrain('M0 168 Q50 156 100 166 T200 160 T300 168 V200 H0Z', ['#0a0606', '#1a1210', '#2a201c', '#3a2c24'], { seed: 6 })}
      ${smoker(70, 172, 20, 80, 7)}${smoker(150, 166, 28, 106, 8)}${smoker(224, 170, 22, 90, 9)}${smoker(280, 176, 8, 50, 10)}${smoker(18, 176, 7, 44, 11)}
      <!-- their homes: soft domes and lit chambers grown into the chimneys -->
      ${[[150, 100, 10], [150, 130, 14], [70, 130, 9], [224, 122, 11], [224, 148, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}" fill="${rgu([[0, '#7af0ff', 0.9], [0.6, '#2a8ac8', 0.6], [1, '#0a2a4a', 0.4]], x, y, r * 1.6)}" filter="${glowF(2, 1.2)}"/>${rep(3, k => `<circle cx="${x - r + k * r}" cy="${y + r * 0.2}" r="1" fill="#e8fcff"/>`)}`).join('')}
      <!-- tube-worm forests and glowing mats round the vents -->
      ${(() => { seedAt(14); return rep(40, () => { const x = rr(0, 300), y = rr(164, 192), h = rr(5, 16); return `<path d="M${f1(x)} ${f1(y)} q${f1(rr(-3, 3))} ${f1(-h / 2)} ${f1(rr(-2, 2))} ${f1(-h)}" stroke="#e8e0d8" stroke-width="1.4" fill="none"/><path d="M${f1(x - 2)} ${f1(y - h - 1)} q2 -4 4 0" stroke="#ff3a5a" stroke-width="2" fill="none"/>`; }); })()}
      ${motes(60, 7, '#7af0ff', [0, 100, 300, 100], 0.8)}
      <!-- a jet-pod rising between the chimneys -->
      <g transform="translate(110 70) rotate(-20)"><ellipse rx="10" ry="4.5" fill="${lgu([[0, '#c8e8f4'], [1, '#3a6a8a']], 0, -5, 0, 5)}" filter="${M.wet(3)}"/><circle cx="-6" r="1.2" fill="#7af0ff" filter="${glowF(1.5, 2)}"/><path d="M10 0 q8 2 16 -1" stroke="#a8d8ff" stroke-width="1" fill="none" opacity="0.5"/></g>
      ${motes(120, 3, '#a8d8ff', [0, 0, 300, 160], 0.6)}
      ${cap('a vent-city on the sea floor, under the ice: warm water, glowing life', '#a8e8ff')}`, { bloom: 0.8 });
  },
  thal_tech() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#020a14'], [1, '#041a2a']], 0, 0, 0, 200)}"/>
      <!-- sound-maps: they "see" with sound; their mathematics grew from it (no fire, no metal down there) -->
      ${[20, 40, 62, 86, 112].map((r, k) => `<path d="M60 70 m-${r} 0 a${r} ${f1(r * 0.8)} 0 1 0 ${r * 2} 0 a${r} ${f1(r * 0.8)} 0 1 0 -${r * 2} 0" fill="none" stroke="#7af0ff" stroke-width="${1.2 - k * 0.18}" opacity="${0.75 - k * 0.12}" stroke-dasharray="${k ? '3 3' : 'none'}"/>`).join('')}
      <g opacity="0.85">${rep(14, r => `<path d="${(() => { let d = ''; for (let c = 0; c <= 20; c++) { const x = 10 + c * 14, y = 150 + r * 3 + Math.sin(c * 0.6 + r * 0.4) * 6 - Math.exp(-Math.pow((c - 12) / 3, 2)) * 26 * (1 - r / 20); d += (c ? 'L' : 'M') + f1(x) + ' ' + f1(y - (r < 7 ? 0 : 0)); } return d; })()}" stroke="#2ad0ff" stroke-width="0.5" fill="none" opacity="${f1(0.25 + r * 0.04)}"/>`)}</g>
      ${T(16, 132, 'the sea floor, drawn by echo', '#a8e8ff', 7.5)}<g transform="translate(60 70)"><ellipse rx="6" ry="8" fill="#6a4ad8" filter="${M.wet(2)}"/>${rep(6, k => `<path d="M0 6 q${-6 + k * 2.4} 6 ${-8 + k * 3.2} 12" stroke="#4a3aa8" stroke-width="1.4" fill="none"/>`)}<circle cy="-2" r="1" fill="#7af0ff"/></g>
      <!-- a walking sea: to leave home they carry their ocean with them -->
      <g transform="translate(218 96)">
        ${shd(0, 62, 40, 6, 0.6)}
        <circle r="50" fill="${rgu([[0, '#6ad8ff', 0.18], [0.85, '#3aa8e8', 0.35], [1, '#bfefff', 0.8]], -10, -14, 60)}" stroke="#d8f6ff" stroke-width="1"/>
        <path d="M-34 -28 q18 -18 42 -16" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round" filter="${bl(1)}"/>
        ${rep(8, k => { const a = k / 8 * 6.28 + 0.3; return `<path d="${limb(armPts(Math.cos(a) * 6, 6 + Math.sin(a) * 4, a, 32, (k % 2 ? 1 : -1) * 1.4, 10, k), [6, 5, 4.5, 4, 3.4, 2.8, 2.2, 1.6, 1.1, 0.6])}" fill="#5a3ac8" filter="${M.wet(k)}"/>`; })}
        <ellipse cy="-6" rx="13" ry="15" fill="${rgu([[0, '#c8b0ff'], [1, '#1a1050']], -4, -12, 16)}" filter="${M.wet(9)}"/>
        ${rep(5, k => `<circle cx="${-8 + k * 4}" cy="-8" r="1.2" fill="#7af0ff" filter="${glowF(1, 2)}"/>`)}
        <path d="M-30 42 l-10 18 M30 42 l10 18 M0 50 v14" stroke="#9aa8b8" stroke-width="3" stroke-linecap="round"/>
        <rect x="-16" y="44" width="32" height="8" rx="3" fill="#6a7a8a" filter="${M.metal(4)}"/>
      </g>
      ${cap('sound-maps, and a suit of water to carry their sea onto dry land', '#a8e8ff')}`, { bloom: 0.75 });
  },
  // -------- in the game --------
  thal_ground() {
    return P(() => `${ground(['#dfeef8', '#d4e6f3', '#e8f4fb', '#d8eaf5'], 20, 41, { tp: ['#ffffff', '#e4eef6', '#c4d6e6'], f: 0.06 })}
      <path d="M0 80 l60 10 l40 -20 l80 30 l120 -14 M120 0 l10 40 l-20 40 M240 200 l20 -60 l40 -10" stroke="#8ab4d4" stroke-width="1.4" fill="none"/><path d="M0 80 l60 10 l40 -20 l80 30 l120 -14" stroke="#ffffff" stroke-width="0.6" fill="none" transform="translate(0.8 0.8)"/>
      <!-- seen from above you see only ice: a glow under it, your bore hole, and their sound-beacons pinging -->
      <ellipse cx="150" cy="120" rx="60" ry="42" fill="${rgu([[0, '#7af0ff', 0.55], [0.6, '#2aa8e8', 0.2], [1, '#2aa8e8', 0]], 150, 120, 60)}"/>
      ${rep(6, k => `<circle cx="${f1(134 + (k % 3) * 16)}" cy="${f1(110 + Math.floor(k / 3) * 18)}" r="3" fill="#bfffff" opacity="0.6" filter="${bl(1.5)}"/>`)}
      ${shade(92, 154, 14, 6)}<circle cx="90" cy="150" r="12" fill="#a8b4c0" filter="${vol(3)}"/><circle cx="90" cy="150" r="8" fill="${rgu([[0, '#0a2a4a'], [1, '#040c18']], 90, 150, 8)}"/>
      <path d="M90 150 l0 -30 M82 124 h16" stroke="#7a8496" stroke-width="2.2"/><rect x="86" y="116" width="8" height="5" fill="#c8504a" filter="${vol(4)}"/>
      ${[0, 1, 2, 3].map(k => `<circle cx="230" cy="60" r="${8 + k * 9}" fill="none" stroke="#2a8ac8" stroke-width="${1.4 - k * 0.25}" opacity="${0.75 - k * 0.17}"/>`).join('')}<circle cx="230" cy="60" r="4" fill="#2a8ac8" filter="${glowF(2, 1.6)}"/>
      <!-- after contact: a "walking sea" suit on the surface -->
      ${shade(200, 162, 12, 4)}<circle cx="200" cy="152" r="11" fill="${rgu([[0, '#bfefff', 0.4], [1, '#3aa8e8', 0.7]], 196, 148, 12)}" stroke="#e8fcff" stroke-width="0.8"/><circle cx="200" cy="151" r="4.4" fill="#6a4ad8" filter="${vol(5)}"/>${rep(6, k => `<path d="M200 152 l${f1(Math.cos(k) * 7)} ${f1(Math.sin(k) * 7)}" stroke="#6a4ad8" stroke-width="1.4"/>`)}
      ${call(150, 120, 184, 98, 'their city, glowing under the ice')}${call(90, 150, 56, 178, 'your bore hole')}${call(230, 50, 256, 30, 'sound-beacon')}${call(200, 142, 236, 138, 'Thalassi in a water-suit')}
      ${badge('ZOOMED IN (the ice)')}`, { bloom: 0.35, vig: 0.15, grain: 0.03 });
  },
  thal_under() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#06203a'], [1, '#020a16']], 0, 0, 0, 200)}"/>
      ${ground(['#1a2430', '#16202a', '#1e2834'], 20, 51, { tp: ['#ffffff', '#c8d0d8', '#8a96a4'], ta: 0.5 })}
      <rect width="300" height="200" fill="#0a3a6a" opacity="0.35"/>
      <!-- the same place, under the ice: the game would show it as a second, dark layer (like another world) -->
      <circle cx="150" cy="96" r="70" fill="${rgu([[0, '#ff8a3a', 0.4], [1, '#ff8a3a', 0]], 150, 96, 70)}"/>
      ${[[150, 96, 16], [120, 80, 9], [184, 112, 11]].map(([x, y, r], i) => `${shade(x, y + r * 0.5, r + 2, r)}<circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, '#5a4038'], [1, '#1a1210']], x - r * 0.3, y - r * 0.3, r * 1.2)}" filter="${vol(i + 3)}"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#ff9a4a" filter="${glowF(2, 1.8)}"/>`).join('')}
      ${[[136, 70], [168, 74], [130, 116], [176, 92], [160, 124]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="${rgu([[0, '#bfffff'], [1, '#2a8ac8', 0.6]], x, y, 7)}" filter="${glowF(1.5, 1.4)}"/>`).join('')}
      <!-- kelp farms on the vents -->
      ${rep(9, k => `<path d="M${30 + k * 9} 190 q${k % 2 ? 6 : -6} -14 0 -30 q${k % 2 ? -6 : 6} -12 2 -24" stroke="#4aa86a" stroke-width="2.4" fill="none"/><path d="M${30 + k * 9} 190 q${k % 2 ? 6 : -6} -14 0 -30" stroke="#8ae8a0" stroke-width="0.6" fill="none" opacity="0.6"/>`)}
      <!-- jet-pods: their transport (squid-like jets) -->
      ${[[120, 60, -20], [220, 40, 10]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})">${shd(4, 10, 10, 3, 0.25)}<ellipse rx="10" ry="4.5" fill="${lgu([[0, '#d8f0f8'], [1, '#3a6a8a']], 0, -5, 0, 5)}" filter="${vol(10 + i)}"/><circle cx="-6" r="1.3" fill="#7af0ff" filter="${glowF(1.5, 2)}"/><path d="M10 0 q8 2 16 -1" stroke="#a8d8ff" stroke-width="1.2" fill="none" opacity="0.6"/></g>`).join('')}
      <!-- shock-eels: their guards -->
      ${[[40, 76], [56, 90], [34, 98]].map(([x, y], i) => `<path d="M${x} ${y} q8 -6 16 0 t16 0" stroke="#2a4a6a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x} ${y} q8 -6 16 0 t16 0" stroke="#bfffff" stroke-width="0.8" fill="none" stroke-dasharray="1 3" filter="${glowF(1, 2)}"/>`).join('')}
      ${motes(50, 9, '#a8d8ff', [0, 0, 300, 200], 0.6)}
      ${call(150, 96, 170, 28, 'vent-city')}${call(120, 60, 96, 40, 'jet-pod')}${call(50, 82, 60, 106, 'shock-eels (guards)')}${call(70, 160, 40, 182, 'kelp farm')}
      ${badge('ZOOMED IN (under the ice)')}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  thal_space() {
    return P(() => `${space(241, { nebA: 0.2 })}
      ${planet(150, 280, 150, { pal: PL.ice, f: 3, seed: 14, atmo: '#cfe8ff', lx: -0.6, ly: -1, extra: `<path d="M0 200 Q150 150 300 210 M30 230 Q150 170 290 160" stroke="#7a9ab8" stroke-width="1.2" fill="none" opacity="0.6"/>` })}
      <!-- only after contact: water-ships, spheres of water with the crew swimming inside -->
      <g transform="translate(90 62)"><circle r="20" fill="${rgu([[0, '#6ad8ff', 0.25], [0.85, '#2a8ac8', 0.5], [1, '#bfefff', 0.9]], -6, -6, 22)}" stroke="#d8f6ff" stroke-width="0.8"/><path d="M-12 -10 q8 -7 18 -6" stroke="#fff" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/>${rep(3, k => `<circle cx="${-6 + k * 6}" cy="${2 + (k % 2) * 4}" r="2.4" fill="#6a4ad8"/>`)}<rect x="-24" y="-3" width="6" height="6" fill="#7a8a9a" filter="${vol(3)}"/><circle cx="-26" cy="0" r="2" fill="#7af0ff" filter="${glowF(2, 2)}"/></g>
      ${pill(90, 98, 'water-ship (after contact)')}${pill(150, 150, 'their moon: all ice')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE SKAARI =====================================
// feathers laid along a body: short curved strokes in bands
function plumage(box, n, s, cols, len = 6, ang = 0.2) {
  seedAt(s); const [x0, y0, w, h] = box;
  return rep(n, () => { const x = rr(x0, x0 + w), y = rr(y0, y0 + h), l = rr(len * 0.6, len), a = ang + rr(-0.25, 0.25); return `<path d="M${f1(x)} ${f1(y)} q${f1(Math.cos(a) * l * 0.5)} ${f1(Math.sin(a) * l * 0.5 - 1)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}" stroke="${cols[Math.floor(rnd() * cols.length)]}" stroke-width="${f1(rr(0.5, 1.1))}" fill="none" stroke-linecap="round" opacity="${f1(rr(0.5, 0.95))}"/>`; });
}
Object.assign(PIC, {
  skaari_them() {
    return P(() => {
      const fe = lgu([[0, '#e8c070'], [0.5, '#a8702a'], [1, '#3a2408']], 0, 60, 0, 140);
      const body = cr([[118, 98], [130, 86], [158, 84], [186, 90], [210, 92], [250, 92], [292, 90], [292, 98], [250, 104], [206, 112], [184, 126], [154, 132], [128, 124]], true);
      const neck = limb([[128, 96], [118, 80], [112, 64], [104, 52]], [20, 15, 12, 11]);
      const head = cr([[96, 44], [104, 38], [116, 42], [118, 52], [110, 58], [92, 60], [70, 62], [60, 58], [66, 52], [84, 46]], true);
      const leg = (x, y, sd, far) => { const c = far ? '#2a1a12' : '#6a5a48'; return `<path d="${limb([[x, y], [x + 14, y + 22], [x + 4, y + 44], [x + 14, y + 62]], [20, 12, 6, 5])}" fill="${far ? '#3a1a0a' : fe}" filter="${M.feather(sd)}"/>
        <path d="${limb([[x + 4, y + 44], [x + 14, y + 62]], 5.5, 4.5)}" fill="${c}" filter="${M.scale(sd)}"/>
        <path d="M${x + 14} ${y + 62} l-10 2 M${x + 14} ${y + 62} l2 3 l10 0 M${x + 12} ${y + 61} q-6 -8 -2 -14" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M${x + 10} ${y + 54} q-8 -6 -4 -14" stroke="#e8e0d0" stroke-width="1.8" fill="none" stroke-linecap="round"/>`; };
      return `<rect width="300" height="200" fill="${lgu([[0, '#3a4a7a'], [0.45, '#9aa8c8'], [0.7, '#dce4f0'], [1, '#8a94a8']], 0, 0, 0, 200)}"/>
      ${clouds('#ffffff', '#6a7898', { f: [0.012, 0.035], seed: 8, k: 2.6, mid: 0.56, az: 160, el: 20 }, [0, 0, 300, 110], 'opacity="0.85"')}
      <!-- the mountains of their cold world, a fortress on the far cliffs -->
      ${terrain('M0 130 L30 96 L58 112 L92 80 L120 106 L160 86 L200 110 L240 78 L270 100 L300 90 V150 H0Z', ['#4a5470', '#7a88a8', '#c8d4e4', '#f4f8ff'], { seed: 13, f: [0.03, 0.05] })}
      <path d="M0 130 L30 96 L58 112 L92 80 L120 106 L160 86 L200 110 L240 78 L270 100 L300 90 V150 H0Z" fill="${lgu([[0, '#ffffff', 0.4], [1, '#ffffff', 0]], 0, 80, 0, 150)}"/>
      <g opacity="0.75" filter="${bl(0.6)}"><path d="M232 82 v-14 l4 -6 l4 6 v14 M244 80 v-10 l3 -4 l3 4 v10" fill="#3a3040"/><path d="M236 62 v-8 l6 2 l-6 2" fill="#c8302a"/></g>
      <!-- the ledge it stands on -->
      ${terrain('M0 162 Q60 150 140 156 Q220 160 300 150 V200 H0Z', ['#5a6478', '#8a96ac', '#c8d2e0', '#eef2f8'], { seed: 15, f: [0.04, 0.07] })}
      ${shd(150, 184, 70, 7, 0.6)}
      <!-- far leg -->
      ${leg(150, 120, 3, true)}
      <!-- tail: long, stiff, ending in a fan of display feathers -->
      <path d="${body}" fill="${fe}" filter="${M.feather(4)}"/>
      ${plumage([130, 86, 150, 24], 220, 5, ['#3a1608', '#2a0e04', '#e8a050', '#c8702a'], 7, 0)}
      ${rep(9, k => `<path d="M${180 + k * 12} 89 q3 6 0 14" stroke="#1a0804" stroke-width="2" fill="none" opacity="0.7"/>`)}
      <path d="M268 92 L298 78 M270 94 L300 92 M268 97 L298 108" stroke="#1a0804" stroke-width="3" stroke-linecap="round"/><path d="M268 92 L298 78 M270 94 L300 92 M268 97 L298 108" stroke="#e8c080" stroke-width="1" stroke-linecap="round" opacity="0.6"/>
      <!-- cream underside -->
      <path d="M132 120 Q160 134 186 124 Q160 128 132 120Z" fill="#f0dcc0" filter="${M.feather(6)}"/>
      <!-- big spiky feathers raised along the back, gold and bronze, like hackles -->
      ${rep(14, k => { const t = k / 13, x = 128 + t * 120, y = 88 - Math.sin(t * Math.PI) * 4 + t * 4, l = 30 - t * 14 + (k % 3) * 4, a = -2.2 + t * 0.5; return `<path d="${limb([[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 3], [x + Math.cos(a) * l, y + Math.sin(a) * l + 8]], [6, 4, 0.6])}" fill="${lgu([[0, '#5a3a14'], [0.6, k % 2 ? '#e8c070' : '#c88a3a'], [1, '#fff0c0']], x, y, x + Math.cos(a) * l, y + Math.sin(a) * l)}" filter="${M.feather(70 + k)}"/>`; })}
      <path d="M132 96 Q140 84 154 86 L156 100 Q144 104 132 100Z" fill="${lgu([[0, '#a8c4e8'], [0.5, '#3a5a8a'], [1, '#14223a']], 0, 84, 0, 104)}" stroke="#e8c070" stroke-width="0.8" filter="${M.metal(61)}"/>
      <!-- the war harness: leather straps, plates of blued steel, rank rings -->
      <path d="M140 88 L148 128 M166 85 L170 130 M128 104 Q160 112 196 106" stroke="#2a1a10" stroke-width="4.2" fill="none"/>
      <path d="M150 92 h16 v14 h-16z" fill="${lgu([[0, '#a8b8d0'], [1, '#2a3448']], 0, 92, 0, 106)}" filter="${M.metal(7)}"/>
      ${rep(3, k => `<circle cx="${172 + k * 6}" cy="108" r="2" fill="none" stroke="#f2c14e" stroke-width="1.2"/>`)}
      <!-- near leg -->
      ${leg(134, 118, 8, false)}
      <!-- the arm, half wing: long feathers trailing, a hand of three clawed fingers on the lance -->
      <path d="${limb([[132, 102], [114, 116], [100, 112]], [12, 8, 6])}" fill="${fe}" filter="${M.feather(9)}"/>
      ${rep(7, k => `<path d="M${118 - k * 2} ${110 + k} q10 10 ${20 + k * 2} 12" stroke="${k % 2 ? '#2a0e04' : '#c8702a'}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`)}
      <!-- the rail-lance: a railgun held like a spear; its coils glow when charged -->
      <path d="M28 154 L212 50" stroke="${lgu([[0, '#2a3040'], [0.5, '#8a98b0'], [1, '#2a3040']], 0, 0, 1, 1)}" stroke-width="5.4" stroke-linecap="round" filter="${M.metal(10)}"/>
      ${rep(9, k => `<circle cx="${f1(60 + k * 16)}" cy="${f1(136 - k * 9.1)}" r="3" fill="none" stroke="#7fd0ff" stroke-width="1.4" filter="${glowF(1.5, 1.6)}"/>`)}
      <path d="M212 50 l8 -5" stroke="#bff0ff" stroke-width="2" filter="${glowF(2, 2)}"/>
      <path d="M100 112 q-6 -4 -8 -2 M100 112 q-4 4 -8 4" stroke="#1a1410" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <!-- neck and head: a long toothed snout, forward eyes of a hunter, a crest of quills -->
      <path d="${neck}" fill="${fe}" filter="${M.feather(11)}"/>
      ${plumage([102, 54, 26, 44], 80, 12, ['#3a1608', '#e8a050', '#f0dcc0'], 5, 1.3)}
      ${[[118, 46, 148, 16, 7], [116, 42, 138, 8, 6], [112, 40, 124, 6, 5], [120, 50, 156, 30, 6], [122, 54, 160, 46, 5]].map(([x0, y0, x1, y1, w], i) => `<path d="${limb([[x0, y0], [(x0 + x1) / 2 + 2, (y0 + y1) / 2 - 2], [x1, y1]], [w, w * 0.7, 0.6])}" fill="${lgu([[0, '#8a2a10'], [0.5, '#e8603a'], [1, '#ffd08a']], x0, y0, x1, y1)}" filter="${M.feather(80 + i)}"/>`).join('')}
      <path d="${head}" fill="${lgu([[0, '#d88a40'], [0.6, '#8a4018'], [1, '#2a0e04']], 0, 38, 0, 62)}" filter="${M.scale(13)}"/>
      <path d="M62 58 Q80 58 104 56" stroke="#1a0804" stroke-width="1" fill="none"/>
      ${rep(9, k => `<path d="M${66 + k * 4} 57.6 l1.2 2.4 l1.2 -2.4" fill="#f4ecdc"/>`)}
      <circle cx="98" cy="46" r="3.8" fill="#1a0804"/><circle cx="98" cy="46" r="2.8" fill="${rgu([[0, '#fff0a0'], [0.5, '#e8a020'], [1, '#6a3a08']], 97.5, 45.5, 2.8)}"/><ellipse cx="98" cy="46" rx="0.9" ry="2.4" fill="#050302"/><circle cx="97" cy="45" r="0.7" fill="#fff"/>
      <path d="M92 42 q6 -3 12 0" stroke="#1a0804" stroke-width="1.4" fill="none"/>
      <path d="M68 52 l2 1" stroke="#1a0804" stroke-width="0.8"/>
      <!-- breath steaming in the cold -->
      <rect x="20" y="40" width="44" height="30" fill="#fff" filter="${cloud('#ffffff', { f: 0.08, seed: 3, k: 2.5, mid: 0.6 })}" opacity="0.4"/>
      ${cap('2.4 m tall · warm-blooded, feathered · they hunt in packs, and fight in them', '#f3e6d0')}`;
    }, { bloom: 0.55 });
  },
  skaari_home() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#1a1a34'], [0.5, '#6a4a5a'], [1, '#e8905a']], 0, 0, 0, 200)}"/>
      ${clouds('#ffc8a0', '#4a3048', { f: [0.01, 0.03], seed: 18, k: 2.5, mid: 0.55, az: 200, el: 15 }, [0, 0, 300, 140], 'opacity="0.8"')}
      ${terrain('M200 200 L210 120 L230 60 L256 30 L280 40 L300 20 V200Z', ['#1a1418', '#3a2e34', '#5a4a4e', '#8a7470'], { seed: 21, f: [0.04, 0.02] })}
      <!-- an aerie: a fortress carved into a cliff face; war banners, landing ledges for raiders -->
      ${terrain('M0 200 L0 30 L40 10 L90 20 L120 60 L130 120 L140 200Z', ['#1a1418', '#2e2428', '#4a3c3e', '#6e5c58'], { seed: 23, f: [0.03, 0.05] })}
      ${[[30, 44, 70], [20, 92, 90], [36, 140, 80]].map(([x, y, w], i) => `<path d="M${x} ${y} h${w} l6 6 h-${w + 6}z" fill="#5a4a4a" filter="${M.rock(30 + i)}"/><path d="M${x + 4} ${y} v-18 h${w - 8} v18" fill="#0e0a0c"/>${rep(Math.floor(w / 14), k => `<path d="M${x + 8 + k * 14} ${y} v-12 a4 4 0 0 1 8 0 v12z" fill="${rgu([[0, '#ffc060'], [1, '#a84a1a']], x + 12 + k * 14, y - 4, 8)}"/>`)}
        <path d="M${x + w - 4} ${y} v-30 l18 6 l-18 6" fill="#b8241e" stroke="#2a0a08" stroke-width="0.6"/><path d="M${x + w - 4} ${y - 30} v30" stroke="#1a1410" stroke-width="1.4"/>`).join('')}
      <path d="M64 20 v-16 M64 4 l14 5 l-14 5" stroke="#1a1410" stroke-width="1.4" fill="#b8241e"/>
      <!-- a raider coming in to land -->
      <g transform="translate(200 80) rotate(-8)">${shd(10, 40, 16, 3, 0.2)}<path d="M-22 0 L18 -4 L26 0 L18 4Z" fill="${lgu([[0, '#9aa8bc'], [1, '#2a3040']], 0, -4, 0, 4)}" filter="${M.metal(3)}"/><path d="M-8 -3 L-18 -14 L-2 -4 M-8 3 L-18 14 L-2 4" fill="#5a6274" stroke="#2a3040" stroke-width="0.4"/><circle cx="-23" cy="0" r="2.4" fill="#ffb060" filter="${glowF(2.5, 2)}"/><path d="M-22 0 h-14" stroke="#ffb060" stroke-width="1.6" opacity="0.6" filter="${blU(1)}"/></g>
      <g transform="translate(250 120) scale(0.5)" opacity="0.7"><path d="M-22 0 L18 -4 L26 0 L18 4Z" fill="#5a6274"/><circle cx="-23" r="2.4" fill="#ffb060"/></g>
      ${cap('a cliff-aerie: a fortress cut into the mountain, open to the sky', '#fff0d8')}`, { bloom: 0.6 });
  },
  skaari_tech() {
    return P(() => `${space(53, { neb: '#5a2a2a', neb2: '#2a2a6a' })}
      ${planet(240, 250, 120, { pal: ['#2a2a3a', '#4a4a5a', '#6a6a7a', '#8a8a9a', '#c8c8d0', '#f0f0f4'], f: 3, seed: 17, atmo: '#a8c8ff', lx: -0.8, ly: -0.6, clouds: 0.5 })}
      <!-- raider corvette: all engine and gun; a railgun runs the length of the hull -->
      <g transform="translate(140 84) rotate(-12)">
        <path d="M-90 -6 L70 -10 L104 0 L70 10 L-90 6 L-98 0Z" fill="${lgu([[0, '#c8d4e4'], [0.4, '#6a7484'], [1, '#1a1e28']], 0, -10, 0, 10)}" filter="${M.metal(5)}"/>
        <path d="M-60 -6 L-80 -26 L-50 -26 L-30 -7 M-60 6 L-80 26 L-50 26 L-30 7" fill="${lgu([[0, '#8a96a8'], [1, '#2a3040']], 0, -26, 0, 26)}" stroke="#1a1e28" stroke-width="0.6" filter="${M.metal(6)}"/>
        ${rep(14, k => `<path d="M${-80 + k * 11} -6 v12" stroke="#1a1e28" stroke-width="0.6"/>`)}
        <path d="M-80 0 H104" stroke="#7fd0ff" stroke-width="1.4" filter="${glowF(1.5, 1.8)}" opacity="0.9"/>
        <path d="M104 0 h40" stroke="#bff0ff" stroke-width="3" filter="${glowF(3, 2)}" opacity="0.8"/>
        <rect x="-4" y="-14" width="22" height="6" fill="#3a4250" filter="${M.metal(7)}"/>${rep(4, k => `<circle cx="${k * 5}" cy="-11" r="0.9" fill="#ffd36b"/>`)}
        ${[-4, 4].map(d => `<ellipse cx="-100" cy="${d}" rx="4" ry="3.4" fill="#ffb060" filter="${glowF(3, 2)}"/><path d="M-102 ${d} h-40" stroke="#ff9a4a" stroke-width="3" opacity="0.5" filter="${blU(2)}"/>`).join('')}
        <path d="M-40 -9 h20 M-40 9 h20" stroke="#b8241e" stroke-width="1.6"/>
      </g>
      <!-- boarding pods: thrown at a station's hull, they cut their way in -->
      ${[[40, 150, 0.9], [70, 172, 0.7], [20, 180, 0.6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) rotate(-30) scale(${s})"><path d="M-8 -4 L6 -4 L10 0 L6 4 L-8 4Z" fill="${lgu([[0, '#a8b4c4'], [1, '#2a3040']], 0, -4, 0, 4)}" filter="${M.metal(8)}"/><path d="M10 0 l4 -2 v4z" fill="#ffd36b"/><path d="M-8 0 h-16" stroke="#ff9a4a" stroke-width="2" opacity="0.6" filter="${blU(1.5)}"/></g>`).join('')}
      ${cap('railgun corvettes and boarding pods', '#ffd0c0')}`, { bloom: 0.6 });
  },
  // -------- in the game --------
  skaari_ground() {
    return P(() => `${ground(['#8a8f7a', '#838870', '#909580', '#7c8168'], 20, 61, { tp: ['#ffffff', '#d8d4c4', '#aaa694'] })}
      ${terr('M10 10 h200 v180 h-200z', '#d43a2a', 0.13)}
      <!-- aerie tower: a tall round fortress, ledges round the top -->
      ${shd(80, 82, 36, 20, 0.45)}<circle cx="64" cy="66" r="30" fill="${rgu([[0, '#b8b0a4'], [1, '#4a4440']], 56, 58, 34)}" filter="${vol(3, 3)}"/>
      ${rep(12, k => { const a = k / 12 * 6.28; return `<rect x="${f1(64 + Math.cos(a) * 30 - 3)}" y="${f1(66 + Math.sin(a) * 30 - 3)}" width="6" height="6" fill="#6a625a" transform="rotate(${f1(a * 57.3)} ${f1(64 + Math.cos(a) * 30)} ${f1(66 + Math.sin(a) * 30)})"/>`; })}
      <circle cx="64" cy="66" r="18" fill="${rgu([[0, '#6a5a50'], [1, '#2a2420']], 64, 66, 18)}"/><circle cx="64" cy="66" r="7" fill="#b8241e" filter="${vol(4)}"/>
      <path d="M86 44 l14 -10 M42 44 l-14 -10" stroke="#3a3430" stroke-width="3"/>
      <!-- war-hall with banners -->
      ${shade(152, 50, 30, 10)}<rect x="124" y="20" width="56" height="28" fill="${lgu([[0, '#9a9286'], [1, '#4a443e']], 0, 20, 0, 48)}" filter="${vol(5)}"/><path d="M124 20 l28 -10 l28 10z" fill="${lgu([[0, '#6a3a2a'], [1, '#3a1a10']], 0, 10, 0, 20)}" filter="${vol(6)}"/>
      ${[132, 146, 160, 172].map(x => `<rect x="${x}" y="34" width="5" height="12" fill="#b8241e" filter="${vol(7)}"/><path d="M${x} 46 l2.5 3 l2.5 -3" fill="#b8241e"/>`).join('')}
      <!-- a raptor pack on the move -->
      ${[[90, 140], [104, 134], [96, 152], [116, 146], [84, 160]].map(([x, y], i) => `${shade(x, y + 3, 7, 2)}<path d="M${x - 8} ${y} q8 -6 14 -2 l5 -4 l2 1 l-4 5 q-6 4 -17 0z" fill="${lgu([[0, '#e89a4a'], [1, '#6a2a0a']], 0, y - 6, 0, y + 2)}" filter="${vol(10 + i)}"/><path d="M${x + 13} ${y - 6} l4 -5 M${x + 11} ${y - 5} l2 -6" stroke="#ff7a3a" stroke-width="0.8"/><path d="M${x - 2} ${y} l-2 4 M${x + 2} ${y} l2 4" stroke="#3a2010" stroke-width="1"/>`).join('')}
      <!-- rail-lance walker: a two-legged war machine -->
      ${shade(232, 142, 16, 5)}<path d="M224 140 l-6 -16 M240 140 l6 -16" stroke="#3a4250" stroke-width="3.4" stroke-linecap="round"/><rect x="218" y="106" width="28" height="20" rx="4" fill="${lgu([[0, '#a8b4c4'], [1, '#3a4250']], 0, 106, 0, 126)}" filter="${vol(20)}"/><path d="M246 114 l30 -10" stroke="#5a6478" stroke-width="3"/><path d="M276 104 l6 -2" stroke="#7fd0ff" stroke-width="2" filter="${glowF(1.5, 2)}"/><rect x="224" y="110" width="8" height="4" fill="#ffd36b" opacity="0.8"/>
      <!-- drop-skiff landing on a ledge -->
      ${shd(254, 70, 16, 5, 0.3)}<path d="M240 50 l26 -4 l6 4 l-6 4z" fill="${lgu([[0, '#b8c4d4'], [1, '#3a4250']], 0, 46, 0, 54)}" filter="${vol(21)}"/><path d="M248 50 l-6 -10 h8 z M248 50 l-6 10 h8z" fill="#6a7484"/><circle cx="238" cy="50" r="2" fill="#ffb060" filter="${glowF(2, 2)}"/>
      ${call(64, 36, 96, 22, 'Aerie')}${call(152, 10, 200, 16, 'War-hall')}${call(100, 140, 120, 116, 'Raptor pack')}${call(232, 104, 214, 90, 'Rail-lance walker')}${call(256, 46, 270, 32, 'Drop-skiff')}
      ${badge('ZOOMED IN')}`, { bloom: 0.25, vig: 0.2, grain: 0.03 });
  },
  skaari_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 7); return v > 0.8 ? '#9a9e8a' : v > 0.45 ? '#8a8f7a' : '#7c8168'; })}${mapRelief(7, 0.4)}
      ${pixels((x, y) => (blob(x, y, 110, 100, 100, 80, 0.3, 8) ? '#c44a3a' : null))}
      ${pixels((x, y) => (blob(x, y, 110, 100, 100, 80, 0.3, 8) && !blob(x, y, 110, 100, 94, 74, 0.3, 8) ? '#6a1a12' : null))}
      <!-- on the map: forts everywhere, and raid arrows going out -->
      ${[[60, 60], [110, 50], [150, 90], [80, 120], [130, 150], [170, 130], [50, 150], [110, 100]].map(([x, y]) => `<path d="M${x} ${y - 6} l6 10 h-12z" fill="#ffe0d0" stroke="#5a0a08" stroke-width="1.2"/>`).join('')}
      ${[[170, 100, 250, 66], [160, 150, 240, 176]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2} ${b - 30} ${c} ${d}" stroke="#1a0404" stroke-width="5" fill="none"/><path d="M${a} ${b} Q${(a + c) / 2} ${b - 30} ${c} ${d}" stroke="#ff5a4a" stroke-width="2.4" fill="none" stroke-dasharray="5 3"/><circle cx="${c}" cy="${d}" r="4" fill="#ff5a4a" stroke="#1a0404"/>`).join('')}
      <path d="M210 30 h80 v80 h-80z" fill="#3a6ab8" opacity="0.4" stroke="#3a6ab8" stroke-width="2"/>${T(250, 104, 'your land', '#fff', 7, 'middle')}
      ${pill(248, 52, 'raid!')}${pill(110, 136, '⚔ 1,240 raptors')}
      ${badge('MAP VIEW')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
  skaari_space() {
    return P(() => `${space(261, { nebA: 0.22 })}
      <!-- a talon carrier with corvettes peeling off, and boarding pods heading for a station -->
      <g transform="translate(200 96) rotate(-10)">
        <path d="M-60 -10 L40 -14 L70 0 L40 14 L-60 10 L-70 0Z" fill="${lgu([[0, '#c8d4e4'], [1, '#2a3040']], 0, -14, 0, 14)}" filter="${vol(3, 2)}"/>
        <path d="M-30 -12 L-50 -34 L-20 -34 L0 -13 M-30 12 L-50 34 L-20 34 L0 13" fill="#5a6476" stroke="#1a1e28" stroke-width="0.6"/>
        ${rep(6, k => `<rect x="${-50 + k * 14}" y="-4" width="8" height="8" fill="#1a1e28"/><rect x="${-48 + k * 14}" y="-2" width="4" height="4" fill="#ffd36b" opacity="0.7"/>`)}
        <path d="M-60 0 H70" stroke="#b8241e" stroke-width="1"/>${[-5, 5].map(d => `<circle cx="-72" cy="${d}" r="3" fill="#ffb060" filter="${glowF(2.5, 2)}"/>`).join('')}
      </g>
      ${[[110, 46, -30], [140, 30, -20], [90, 70, -40]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-10 -2 L8 -2 L12 0 L8 2 L-10 2Z" fill="#a8b4c4" filter="${vol(5)}"/><circle cx="-11" r="1.5" fill="#ffb060" filter="${glowF(1.5, 2)}"/><path d="M-11 0 h-10" stroke="#ff9a4a" stroke-width="1" opacity="0.5"/></g>`).join('')}
      <!-- your station under attack -->
      <g transform="translate(58 160)"><rect x="-22" y="-3" width="44" height="6" fill="#4a7ab8" filter="${vol(6)}"/><rect x="-4" y="-12" width="8" height="24" fill="#9aa8bc" filter="${vol(7)}"/><path d="M-22 -3 l-10 -8 M22 3 l10 8" stroke="#6a8ac0" stroke-width="2"/><circle cx="10" cy="-6" r="4" fill="#ff8a3a" filter="${glowF(3, 2)}"/></g>
      ${rep(4, k => `<circle cx="${84 + k * 14}" cy="${148 - k * 10}" r="1.8" fill="#ffd36b"/><path d="M${84 + k * 14} ${148 - k * 10} l6 -4" stroke="#ff9a4a" stroke-width="0.8" opacity="0.6"/>`)}
      ${pill(200, 132, 'Talon carrier')}${pill(118, 18, 'raider corvette')}${pill(62, 186, 'your station, being boarded')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE ARBITERS =====================================
Object.assign(PIC, {
  arb_them() {
    return P(() => {
      const sk = lgu([[0, '#8a909c'], [0.4, '#4a505c'], [1, '#16191e']], 120, 20, 190, 190);
      const head = cr([[150, 6], [176, 12], [188, 34], [184, 58], [172, 78], [160, 92], [150, 96], [140, 92], [128, 78], [116, 58], [112, 34], [124, 12]], true);
      return `<rect width="300" height="200" fill="${lgu([[0, '#020806'], [0.6, '#060a16'], [1, '#020403']], 0, 0, 0, 200)}"/>
      <!-- a hall of judgement: pillars into the dark, green light from above -->
      ${[20, 60, 240, 280].map((x, i) => `<rect x="${x - 9}" y="0" width="18" height="200" fill="${lgu([[0, '#0a0e18'], [0.5, '#1e2638'], [1, '#050a08']], x - 9, 0, x + 9, 0)}" opacity="${i % 3 ? 0.55 : 0.85}" ${i % 3 ? `filter="${bl(1.5)}"` : ''}/>${rep(8, k => `<path d="M${x - 9} ${k * 26} h18" stroke="#3aa8ff" stroke-width="0.4" opacity="${0.25 + (k % 2) * 0.2}"/>`)}`).join('')}
      ${rays(150, -30, 5, 240, '#8ad8ff', 0.14, 0.5, Math.PI / 2, 9)}
      <circle cx="150" cy="70" r="120" fill="${rgu([[0, '#3aa8ff', 0.14], [1, '#3aa8ff', 0]], 150, 70, 120)}"/>
      <!-- a judgement glyph turning behind it -->
      <g transform="translate(150 66)" opacity="0.55" filter="${glowF(2, 1.6)}">
        <circle r="78" fill="none" stroke="#6ac8ff" stroke-width="0.8"/><circle r="70" fill="none" stroke="#6ac8ff" stroke-width="0.4" stroke-dasharray="1 3"/>
        ${rep(12, k => { const a = k / 12 * 6.28; return `<path d="M${f1(Math.cos(a) * 70)} ${f1(Math.sin(a) * 70)} L${f1(Math.cos(a) * 78)} ${f1(Math.sin(a) * 78)}" stroke="#6ac8ff" stroke-width="1.2"/>`; })}
        <path d="M0 -60 L52 30 L-52 30Z M0 60 L-52 -30 L52 -30Z" fill="none" stroke="#6ac8ff" stroke-width="0.5" opacity="0.6"/>
      </g>
      <!-- shoulders and a high collar of grown metal -->
      <path d="M60 200 Q70 120 120 104 L150 108 L180 104 Q230 120 240 200Z" fill="${lgu([[0, '#3a4250'], [0.5, '#1a2420'], [1, '#0a0e0c']], 0, 104, 0, 200)}" filter="${M.metal(4)}"/>
      <path d="M96 200 Q100 140 132 118 L150 124 L168 118 Q200 140 204 200" fill="none" stroke="#6ac8ff" stroke-width="0.8" opacity="0.6" filter="${glowF(1, 2)}"/>
      ${rep(5, k => `<path d="M${120 + k * 15} 118 l-4 82" stroke="#0a0e0c" stroke-width="1.2" opacity="0.7"/>`)}
      <!-- the neck: thin, with bundles of cable where flesh used to be -->
      <path d="M138 90 L136 120 Q150 128 164 120 L162 90Z" fill="${sk}" filter="${M.flesh(5)}"/>
      ${rep(4, k => `<path d="M${141 + k * 6} 96 q-1 12 0 24" stroke="#1a2232" stroke-width="1.6"/><path d="M${141 + k * 6} 96 q-1 12 0 24" stroke="#6ac8ff" stroke-width="0.4" opacity="0.7"/>`)}
      <!-- the head: tall, smooth, grey-green; plates of metal fused into the skull -->
      <path d="${head}" fill="${sk}" filter="${M.flesh(6)}"/>
      <path d="M124 14 Q150 2 176 14 L172 24 Q150 16 128 24Z" fill="${lgu([[0, '#c8d4cc'], [1, '#4a5a50']], 0, 6, 0, 24)}" filter="${M.metal(7)}"/>
      <path d="M128 24 Q150 16 172 24" stroke="#6ac8ff" stroke-width="0.7" fill="none" filter="${glowF(1, 2)}"/>
      <path d="M116 44 q-6 10 -2 22 l6 -2 q-4 -10 0 -18z" fill="#4a5a50" filter="${M.metal(8)}"/><circle cx="116" cy="54" r="1.2" fill="#6ac8ff" filter="${glowF(1, 2)}"/>
      <!-- a staff of office: black metal, a cage at the top round a blue light -->
      <path d="M62 200 L70 40" stroke="${lgu([[0, '#3a4250'], [1, '#0a0e14']], 60, 0, 72, 0)}" stroke-width="4" filter="${M.metal(20)}"/>
      <path d="M70 40 q-12 -8 -6 -24 M70 40 q12 -8 6 -24 M70 40 v-28" stroke="#3a4250" stroke-width="1.6" fill="none"/>
      <circle cx="70" cy="26" r="5" fill="#bfe8ff" filter="${glowF(3, 2)}"/>
      <path d="M48 200 Q54 150 96 132" stroke="#6ac8ff" stroke-width="0.8" fill="none" opacity="0.6"/>
      <!-- the eyes: huge, black, a little green light caught in them -->
      ${[[132, 50, -16], [168, 50, 16]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="18" ry="10.5" fill="${rgu([[0, '#0e141e'], [0.8, '#020403'], [1, '#000']], -3, -2, 14)}"/><ellipse rx="18" ry="10.5" fill="none" stroke="#1a2030" stroke-width="1"/><ellipse cx="-6" cy="-4" rx="5" ry="2.2" fill="#c8ecff" opacity="0.8"/><ellipse cx="4" cy="2" rx="6" ry="2" fill="#3aa8ff" opacity="0.18"/></g>`).join('')}
      <path d="M121 40 Q133 34 145 42 M155 42 Q167 34 179 40" stroke="#3a4250" stroke-width="1.2" fill="none" opacity="0.7"/>
      <path d="M148 68 l-1 4 M152 68 l1 4" stroke="#2a3240" stroke-width="0.8"/><path d="M142 82 Q150 85 158 82" stroke="#2a3240" stroke-width="1" fill="none"/>
      <!-- a hand raised: four long fingers, joints of metal -->
      <path d="${limb([[230, 200], [232, 160], [240, 128]], [16, 10, 8])}" fill="#1a2420" filter="${M.metal(9)}"/>
      ${[-9, -3, 3, 9].map((d, k) => `<path d="${limb([[240 + d * 0.4, 128], [240 + d * 0.8, 104 - Math.abs(k - 1.5) * 4], [240 + d * 1.2, 82 - (k === 1 || k === 2 ? 8 : 0)]], [4.4, 3.2, 2.2])}" fill="${sk}" filter="${M.flesh(10 + k)}"/><circle cx="${f1(240 + d * 0.8)}" cy="${104 - Math.abs(k - 1.5) * 4}" r="1.6" fill="#8a9a90" stroke="#3a4250" stroke-width="0.4"/>`).join('')}
      <circle cx="240" cy="70" r="12" fill="${rgu([[0, '#c8ecff', 0.8], [1, '#3aa8ff', 0]], 240, 70, 12)}"/>
      <path d="M240 62 l7 12 h-14z" fill="none" stroke="#e8f6ff" stroke-width="1" filter="${glowF(1.5, 2)}"/>
      ${motes(60, 13, '#a8dcff', [0, 0, 300, 200], 0.6)}
      ${cap('3.5 m tall · older than humankind by millions of years · more machine than flesh', '#c8e4ff')}`;
    }, { bloom: 0.7 });
  },
  arb_home() {
    return P(() => `${space(71, { neb: '#1a4a2a', neb2: '#2a2a4a', n: 200 })}
      <!-- a citadel-star: their sun half wrapped in shells and courts; the light that leaks out is green -->
      <circle cx="150" cy="96" r="90" fill="${rgu([[0, '#bfffd0', 0.6], [0.4, '#3aff9a', 0.25], [1, '#3aff9a', 0]], 150, 96, 90)}"/>
      <circle cx="150" cy="96" r="44" fill="${rgu([[0, '#ffffff'], [0.5, '#e8fff0'], [1, '#7affb8']], 150, 96, 44)}" filter="${glowF(6, 1.6)}"/>
      ${[[52, 0.2, 2.2], [60, 2.5, 4.4], [68, -0.6, 1.4], [76, 3.6, 5.6]].map(([r, a0, a1], i) => { const p = a => `${f1(150 + Math.cos(a) * r)} ${f1(96 + Math.sin(a) * r * 0.8)}`; return `<path d="M${p(a0)} A${r} ${f1(r * 0.8)} 0 0 1 ${p(a1)}" stroke="${lgu([[0, '#4a5a50'], [0.5, '#c8d4cc'], [1, '#2a342c']], 0, 0, 1, 1)}" stroke-width="${7 - i}" fill="none" filter="${M.metal(i + 2)}"/><path d="M${p(a0)} A${r} ${f1(r * 0.8)} 0 0 1 ${p(a1)}" stroke="#5aff9a" stroke-width="0.6" fill="none" stroke-dasharray="1 4" filter="${glowF(1, 2)}"/>`; }).join('')}
      ${rep(5, k => { const a = k * 1.3 + 0.5; return `<rect x="${f1(150 + Math.cos(a) * 86 - 4)}" y="${f1(96 + Math.sin(a) * 68 - 3)}" width="8" height="6" fill="#8a9a90" filter="${M.metal(k + 10)}"/>`; })}
      <!-- a dreadnought on patrol -->
      <g transform="translate(236 168) rotate(-14)"><path d="M-40 -5 L26 -7 L44 0 L26 7 L-40 5 L-46 0Z" fill="${lgu([[0, '#9aa8a0'], [1, '#1a2420']], 0, -7, 0, 7)}" filter="${M.metal(15)}"/><path d="M-40 0 H44" stroke="#5aff9a" stroke-width="0.6" filter="${glowF(1, 2)}"/><circle cx="-47" cy="0" r="2.4" fill="#7affb8" filter="${glowF(2, 2)}"/></g>
      ${cap('a citadel-star: courts and halls built round a sun', '#b8ffcf')}`, { bloom: 0.75 });
  },
  arb_tech() {
    return P(() => `${space(81, { neb: '#1a3a2a' })}
      <!-- a micro black hole held in a cage of fields: physics allows them; making one takes a star's worth of energy -->
      <g transform="translate(96 82)">
        <ellipse rx="64" ry="16" fill="${rgu([[0, '#ffffff', 1], [0.25, '#fff0c0', 0.9], [0.6, '#ff9a3a', 0.6], [1, '#a83a1a', 0]], 0, 0, 64)}" filter="${glowF(3, 1.4)}"/>
        <path d="M-40 0 A40 36 0 0 1 40 0" stroke="#ffd8a0" stroke-width="5" fill="none" opacity="0.7" filter="${bl(1.5)}"/>
        <circle r="14" fill="#000"/><circle r="15" fill="none" stroke="#fff4d0" stroke-width="1.4" opacity="0.9" filter="${glowF(1.5, 2)}"/>
        <path d="M-64 0 A64 16 0 0 0 64 0" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.9"/>
        ${rep(6, k => { const a = k / 6 * 6.28; return `<g transform="translate(${f1(Math.cos(a) * 52)} ${f1(Math.sin(a) * 40)})"><rect x="-4" y="-4" width="8" height="8" fill="${lgu([[0, '#c8d4cc'], [1, '#2a342c']], 0, -4, 0, 4)}" filter="${M.metal(k)}" transform="rotate(${f1(a * 57.3)})"/><circle r="1.6" fill="#5aff9a" filter="${glowF(1.5, 2)}"/></g><path d="M0 0 L${f1(Math.cos(a) * 52)} ${f1(Math.sin(a) * 40)}" stroke="#5aff9a" stroke-width="0.4" opacity="0.4" stroke-dasharray="2 3"/>`; })}
      </g>
      <!-- the green beam, from orbit -->
      ${planet(250, 230, 90, { pal: PL.earth, f: 2.5, seed: 31, atmo: '#8fd0ff', lx: -0.8, ly: -0.7, clouds: 0.5 })}
      <path d="M300 0 L232 160" stroke="#5aff9a" stroke-width="7" opacity="0.35" filter="${blU(4)}"/><path d="M300 0 L232 160" stroke="#dfffe8" stroke-width="1.6" filter="${glowF(2, 2)}"/>
      <circle cx="232" cy="160" r="10" fill="${rgu([[0, '#ffffff'], [0.4, '#7affb8', 0.8], [1, '#3aff9a', 0]], 232, 160, 10)}"/>
      ${cap('caged black holes, and the green beam', '#b8ffcf')}`, { bloom: 0.8 });
  },
  // -------- in the game --------
  arb_ground() {
    return P(() => `${ground(['#6f9a52', '#679249', '#76a258', '#6a944e'], 20, 71)}
      <!-- an outpost they plant on a world under watch: a black obelisk in a ring of scorched ground -->
      <circle cx="120" cy="96" r="44" fill="${rgu([[0, '#1a1410', 0.95], [0.7, '#3a2a1a', 0.7], [1, '#3a2a1a', 0]], 120, 96, 44)}"/>
      <circle cx="120" cy="96" r="30" fill="none" stroke="#3aff9a" stroke-width="1" stroke-dasharray="2 4" opacity="0.8" filter="${glowF(1.5, 2)}"/>
      ${shd(128, 108, 14, 6, 0.6)}<path d="M112 104 L116 52 L120 46 L124 52 L128 104Z" fill="${lgu([[0, '#f4dc98'], [0.5, '#a8803a'], [1, '#3a2a10']], 112, 0, 128, 0)}" filter="${vol(3)}"/><circle cx="120" cy="78" r="3" fill="#6ac8ff" filter="${glowF(2, 2)}"/>
      ${rep(5, k => `<path d="M118 ${60 + k * 9} h4" stroke="#5aff9a" stroke-width="0.8" filter="${glowF(1, 2)}"/>`)}
      <!-- sentinels: tall floating drones (shadow far below them) -->
      ${[[60, 50], [190, 140]].map(([x, y], i) => `${shd(x + 10, y + 26, 7, 2.5, 0.35)}<circle cx="${x}" cy="${y}" r="7" fill="${rgu([[0, '#e8ecf0'], [1, '#5a6270']], x - 2, y - 2, 8)}" filter="${vol(5 + i)}"/><path d="M${x - 7} ${y} h14" stroke="#e8c070" stroke-width="1"/><circle cx="${x}" cy="${y}" r="2" fill="#5aff9a" filter="${glowF(1.5, 2)}"/><path d="M${x} ${y} L${x + 14} ${y + 18}" stroke="#5aff9a" stroke-width="0.6" opacity="0.5" stroke-dasharray="1 2"/>`).join('')}
      <!-- an enforcer walker: three legs -->
      ${shd(252, 140, 18, 5, 0.45)}${[[-12, 16], [12, 16], [0, -14]].map(([dx, dy]) => `<path d="M250 124 L${250 + dx} ${124 + dy + 12}" stroke="#2a342c" stroke-width="3" stroke-linecap="round"/>`).join('')}<ellipse cx="250" cy="122" rx="12" ry="8" fill="${lgu([[0, '#9aa8a0'], [1, '#1a2420']], 0, 114, 0, 130)}" filter="${vol(9)}"/><circle cx="250" cy="122" r="3" fill="#5aff9a" filter="${glowF(2, 2)}"/>
      <!-- a green beam from orbit, burning a scar across a field -->
      <path d="M180 52 Q220 40 268 66" stroke="#2a1a0a" stroke-width="9" fill="none" opacity="0.85" filter="${blU(1.5)}"/><path d="M180 52 Q220 40 268 66" stroke="#ff9a3a" stroke-width="1.6" fill="none" opacity="0.8"/>
      <circle cx="268" cy="66" r="12" fill="${rgu([[0, '#ffffff'], [0.4, '#7affb8', 0.8], [1, '#3aff9a', 0]], 268, 66, 12)}"/><path d="M268 66 L300 0" stroke="#7affb8" stroke-width="3" opacity="0.8" filter="${glowF(2, 2)}"/>
      ${call(120, 46, 96, 24, 'Judgement obelisk')}${call(60, 40, 32, 30, 'Sentinel')}${call(250, 114, 268, 100, 'Enforcer')}${call(222, 46, 214, 24, 'the green beam')}
      ${badge('ZOOMED IN')}`, { bloom: 0.35, vig: 0.2, grain: 0.03 });
  },
  arb_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 1); return v > 0.75 ? '#7fae62' : v > 0.4 ? '#76a258' : '#6a944e'; })}${mapRelief(9, 0.3)}
      ${pixels((x, y) => (blob(x, y, 110, 100, 70, 60, 0.25, 4) ? '#4a7ad0' : null))}
      ${pixels((x, y) => (blob(x, y, 110, 100, 70, 60, 0.25, 4) && !blob(x, y, 110, 100, 64, 54, 0.25, 4) ? '#1a3a7a' : null))}
      <!-- on the map: a warning ring round your land and a count of warnings left: you are being watched -->
      <circle cx="110" cy="100" r="86" fill="none" stroke="#000" stroke-width="5" opacity="0.4"/><circle cx="110" cy="100" r="86" fill="none" stroke="#3aff9a" stroke-width="2.4" stroke-dasharray="8 5" filter="${glowF(2, 1.6)}"/>
      <rect x="106" y="82" width="8" height="10" fill="#0e1410" stroke="#5aff9a" stroke-width="1.2"/>
      ${pill(110, 186, '⚖ Under judgement: 3 warnings left', '#bfffd8')}${pill(110, 74, 'obelisk')}
      ${badge('MAP VIEW')}`, { bloom: 0.2, vig: 0.15, grain: 0 });
  },
  arb_space() {
    return P(() => `${space(281, { nebA: 0.2, neb: '#1a3a2a' })}
      ${planet(80, 260, 140, { pal: PL.earth, f: 3, seed: 33, atmo: '#8fd0ff', lx: 0.5, ly: -1, clouds: 0.55, night: '#ffcf7a' })}
      <!-- the dreadnought hangs over your world; heralds go ahead of it -->
      <g transform="translate(176 76) rotate(-8)">
        <path d="M-80 -9 L50 -14 L92 0 L50 14 L-80 9 L-90 0Z" fill="${lgu([[0, '#b8c8bc'], [0.5, '#4a5a50'], [1, '#0e1410']], 0, -14, 0, 14)}" filter="${vol(3, 2)}"/>
        ${rep(10, k => `<rect x="${-70 + k * 12}" y="-3" width="7" height="6" fill="#0a0e0c"/><rect x="${-68.5 + k * 12}" y="-1.5" width="4" height="3" fill="#5aff9a" opacity="${0.5 + (k % 3) * 0.2}"/>`)}
        <path d="M-90 0 H92" stroke="#5aff9a" stroke-width="0.7" opacity="0.8" filter="${glowF(1, 2)}"/><circle cx="92" cy="0" r="3.4" fill="#bfffd8" filter="${glowF(3, 2)}"/>
        ${[-6, 6].map(d => `<circle cx="-92" cy="${d}" r="3" fill="#7affb8" filter="${glowF(3, 2)}"/>`).join('')}
      </g>
      ${[[40, 40], [64, 24]].map(([x, y]) => `<path d="M${x - 8} ${y} l14 -3 l4 3 l-4 3z" fill="#9aa8a0" filter="${vol(5)}"/><circle cx="${x - 9}" cy="${y}" r="1.5" fill="#7affb8" filter="${glowF(1.5, 2)}"/>`).join('')}
      <!-- a caged black hole, on its platform -->
      <g transform="translate(50 150)"><ellipse rx="22" ry="6" fill="${rgu([[0, '#ffffff'], [0.4, '#ffb060', 0.8], [1, '#ff6a2a', 0]], 0, 0, 22)}"/><circle r="5" fill="#000" stroke="#fff4d0" stroke-width="0.8"/>${rep(4, k => `<rect x="${f1(Math.cos(k * 1.57) * 20 - 2)}" y="${f1(Math.sin(k * 1.57) * 12 - 2)}" width="4" height="4" fill="#8a9a90"/>`)}</g>
      ${pill(170, 108, 'Dreadnought')}${pill(52, 58, 'Herald')}${pill(50, 178, 'caged black hole')}
      ${badge('IN SPACE')}`, { bloom: 0.45, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE REMNANT =====================================
// a Remnant probe seen from the side: body, a red eye, six jointed legs (s = scale)
function probe(x, y, s, sd, o = {}) {
  const hull = lgu([[0, '#6a6c74'], [0.35, '#24262c'], [1, '#08080a']], 0, y - 18 * s, 0, y + 10 * s);
  const legs = [[-1, 0.9], [-1, 0.3], [-1, -0.3], [1, -0.3], [1, 0.3], [1, 0.9]];
  return `${o.shadow === false ? '' : shd(x, y + 30 * s, 40 * s, 5 * s, 0.6)}
    ${legs.map(([d, k], i) => { const far = i % 2 === 0; return `<path d="M${f1(x + d * 10 * s)} ${f1(y)} L${f1(x + d * (26 + k * 8) * s)} ${f1(y - (14 - k * 6) * s)} L${f1(x + d * (36 + k * 10) * s)} ${f1(y + 30 * s)}" stroke="${far ? '#121214' : '#2e3036'}" stroke-width="${f1(3 * s)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${f1(x + d * (26 + k * 8) * s)}" cy="${f1(y - (14 - k * 6) * s)}" r="${f1(2.2 * s)}" fill="#3a3c44"/><circle cx="${f1(x + d * (26 + k * 8) * s)}" cy="${f1(y - (14 - k * 6) * s)}" r="${f1(0.7 * s)}" fill="#ff3a2a"/>`; }).join('')}
    <path d="M${f1(x - 24 * s)} ${f1(y)} Q${f1(x - 22 * s)} ${f1(y - 20 * s)} ${x} ${f1(y - 22 * s)} Q${f1(x + 22 * s)} ${f1(y - 20 * s)} ${f1(x + 24 * s)} ${y} Q${x} ${f1(y + 10 * s)} ${f1(x - 24 * s)} ${y}Z" fill="${hull}" filter="${M.metal(sd)}"/>
    <path d="M${f1(x - 20 * s)} ${f1(y - 6 * s)} H${f1(x + 20 * s)} M${f1(x - 14 * s)} ${f1(y - 15 * s)} H${f1(x + 14 * s)} M${f1(x - 6 * s)} ${f1(y - 21 * s)} V${f1(y + 4 * s)}" stroke="#1a1816" stroke-width="${f1(0.6 * s)}"/>
    ${o.eye === false ? '' : `<circle cx="${f1(x + 14 * s)}" cy="${f1(y - 6 * s)}" r="${f1(4 * s)}" fill="#1a0404"/><circle cx="${f1(x + 14 * s)}" cy="${f1(y - 6 * s)}" r="${f1(2.6 * s)}" fill="#ff2a2a" filter="${glowF(2 * s, 2)}"/>${[[7, -10], [19, -12], [20, -1]].map(([dx, dy]) => `<circle cx="${f1(x + dx * s)}" cy="${f1(y + dy * s)}" r="${f1(1.2 * s)}" fill="#ff3a2a" filter="${glowF(1 * s, 2)}"/>`).join('')}`}
    <path d="M${f1(x - 4 * s)} ${f1(y - 22 * s)} v${f1(-12 * s)} m0 0 l${f1(6 * s)} ${f1(-4 * s)}" stroke="#8a8680" stroke-width="${f1(0.8 * s)}" fill="none"/>`;
}
Object.assign(PIC, {
  rem_them() {
    return P(() => `${space(91, { neb: '#3a1a1a', neb2: '#1a1a3a', n: 140 })}
      <circle cx="40" cy="30" r="40" fill="${rgu([[0, '#ffffff'], [0.12, '#fff0d8', 0.8], [1, '#ffd8a0', 0]], 40, 30, 40)}"/>${rays(40, 30, 10, 180, '#fff0d8', 0.1, 6.28, 0, 9)}
      <!-- an asteroid's surface: hard light, black shadows, no air -->
      ${terrain('M0 140 Q40 132 90 138 Q140 128 200 136 Q250 130 300 140 V200 H0Z', ['#141210', '#2a2622', '#4a443e', '#7a7268', '#a89e90'], { seed: 41, f: [0.04, 0.08], rf: 0.05, rs: 6 })}
      ${(() => { seedAt(5); return rep(9, () => { const x = rr(0, 300), y = rr(150, 194), r = rr(4, 14); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.3)}" fill="#0a0908" opacity="0.8"/><path d="M${f1(x - r)} ${f1(y)} a${f1(r)} ${f1(r * 0.3)} 0 0 0 ${f1(2 * r)} 0" stroke="#8a8278" stroke-width="0.6" fill="none"/>`; }); })()}
      <!-- copies being made: a frame half built, a cloud of tiny builders round it -->
      <g opacity="0.85">${probe(236, 124, 0.62, 3, { eye: false })}</g>
      <path d="M204 92 L268 92 L268 130 L204 130Z M204 92 L236 70 L268 92" stroke="#7a7268" stroke-width="0.8" fill="none"/>
      ${(() => { seedAt(8); return rep(60, () => `<rect x="${f1(rr(200, 274))}" y="${f1(rr(70, 134))}" width="0.8" height="0.8" fill="#ffb0a0" opacity="${f1(rr(0.4, 1))}"/>`); })()}
      <path d="M228 140 Q236 136 246 140" stroke="#ffd0a0" stroke-width="1.4" fill="none" filter="${glowF(1.5, 2)}"/>
      <!-- the probe: self-repairing, self-copying; its makers died a million years ago, it never stopped working -->
      ${probe(110, 120, 1.4, 4)}
      <path d="M86 98 l4 -3 l3 4 M120 92 l-2 -4" stroke="#c84a2a" stroke-width="0.8" fill="none" opacity="0.7"/>
      ${(() => { seedAt(12); return rep(30, () => `<circle cx="${f1(rr(80, 140))}" cy="${f1(rr(92, 124))}" r="0.5" fill="#ffe0d0" opacity="${f1(rr(0.3, 0.9))}"/>`); })()}
      <!-- the beam of its eye sweeping the dust -->
      <path d="M130 112 L300 60 L300 120Z" fill="${lgu([[0, '#ff2a2a', 0.3], [1, '#ff2a2a', 0]], 130, 0, 300, 0)}"/>
      ${cap('a probe 20 m across · there are billions of them, and more every day', '#ffc8c8')}`, { bloom: 0.7 });
  },
  rem_home() {
    return P(() => `${space(101, { neb: '#3a1a1a', n: 180 })}
      <!-- a foundry asteroid: mined from inside, its surface a lattice of factories, sending out new probes -->
      <path d="${cr([[60, 100], [80, 50], [140, 34], [200, 52], [236, 96], [224, 150], [170, 176], [100, 170], [64, 140]], true)}" fill="#fff" filter="${tex(['#141210', '#2a2622', '#4a443e', '#6a6258', '#8a8278'], { f: 0.04, seed: 12, k: 1.7 })}"/>
      <path d="${cr([[60, 100], [80, 50], [140, 34], [200, 52], [236, 96], [224, 150], [170, 176], [100, 170], [64, 140]], true)}" fill="#888" filter="${relief(12, 0.04, 6)}" style="mix-blend-mode:overlay" opacity="0.8"/>
      <path d="${cr([[60, 100], [80, 50], [140, 34], [200, 52], [236, 96], [224, 150], [170, 176], [100, 170], [64, 140]], true)}" fill="${rgu([[0, '#000', 0], [0.55, '#000', 0.1], [1, '#000', 0.85]], 110, 70, 150)}"/>
      ${rep(9, r => `<path d="M${74 + r * 4} ${60 + r * 12} Q150 ${48 + r * 13} ${226 - r * 3} ${70 + r * 11}" stroke="#ff6a4a" stroke-width="0.5" fill="none" opacity="0.45"/>`)}${rep(10, c => `<path d="M${84 + c * 15} 40 Q${80 + c * 15} 110 ${90 + c * 13} 172" stroke="#ff6a4a" stroke-width="0.5" fill="none" opacity="0.35"/>`)}
      ${(() => { seedAt(3); return rep(80, () => `<rect x="${f1(rr(80, 220))}" y="${f1(rr(50, 160))}" width="1.4" height="1.4" fill="#ffb08a" opacity="${f1(rr(0.3, 1))}"/>`); })()}
      <ellipse cx="150" cy="104" rx="16" ry="10" fill="#ff5a2a" filter="${glowF(4, 1.8)}" opacity="0.8"/>
      <!-- a stream of copies, leaving in tidy lines -->
      ${rep(3, l => rep(9, k => `<g transform="translate(${236 + k * 7} ${86 + l * 14 - k * 5}) scale(0.16)">${probe(0, 0, 1, 50 + k, { shadow: false })}</g>`))}
      ${cap('a foundry asteroid, building more of itself', '#ffc8c8')}`, { bloom: 0.65 });
  },
  rem_tech() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a0608'], [1, '#140a0a']], 0, 0, 0, 200)}"/>
      <!-- nano-assembly: building things atom by atom -->
      <g transform="translate(150 70)">
        ${rep(14, r => rep(22, c => { const x = (c - 10.5) * 6, y = (r - 6.5) * 6, inside = Math.abs(x) < 50 - Math.abs(y) * 0.8 && r < 12, built = inside && (r > 5 || c % 3); return built ? `<rect x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8" fill="${lgu([[0, '#9a9490'], [1, '#3a3632']], 0, 0, 0, 1)}"/>` : inside ? `<circle cx="${x}" cy="${y}" r="1" fill="#ff7a5a" filter="${glowF(1, 2)}"/>` : ''; }))}
        ${rep(20, k => { seedAt(k + 3); const x = rr(-80, 80), y = rr(-50, 50); return `<path d="M${f1(x)} ${f1(y)} L${f1(x * 0.4)} ${f1(y * 0.4)}" stroke="#ff7a5a" stroke-width="0.4" opacity="0.5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="0.9" fill="#ffd0c0"/>`; })}
      </g>
      <!-- and a mind that wants to talk to your C.A.I.S. -->
      <rect x="20" y="140" width="110" height="34" rx="4" fill="#06140c" stroke="#7bd389" stroke-width="1"/>
      <rect x="170" y="140" width="110" height="34" rx="4" fill="#180606" stroke="#ff6b6b" stroke-width="1"/>
      ${T(28, 154, 'C.A.I.S.', '#7bd389', 9, 'start', 800)}${T(178, 154, 'REMNANT', '#ff6b6b', 9, 'start', 800)}
      ${T(28, 166, '> who are you?', '#a8f0b8', 7)}${T(178, 166, '> what are you for?', '#ffb0a8', 7)}
      <path d="M130 157 h40" stroke="#ffd36b" stroke-width="1" stroke-dasharray="2 2" filter="${glowF(1, 2)}"/>
      ${cap('it builds atom by atom · it will want to talk to your C.A.I.S.', '#ffe0a0')}`, { bloom: 0.6 });
  },
  rem_ground() {
    return P(() => `${ground(['#6f9a52', '#679249', '#76a258'], 20, 81, { w: 110 })}
      <!-- where it lands it strips the ground into neat grey squares and builds -->
      ${(() => { let o = ''; for (let y = 0; y < 200; y += 10) for (let x = 110; x < 300; x += 10) { seedAt(x * 3 + y * 7); o += `<rect x="${x}" y="${y}" width="9.4" height="9.4" fill="${['#7a7874', '#6e6c68', '#84827e', '#72706c'][Math.floor(rnd() * 4)]}"/>`; } return o; })()}
      <path d="M110 0 V200" stroke="#3a3630" stroke-width="2"/>
      <!-- foundry dome -->
      ${shd(186, 70, 32, 12, 0.5)}<rect x="156" y="36" width="48" height="48" fill="${lgu([[0, '#4a4c54'], [1, '#121216']], 156, 36, 204, 84)}" filter="${vol(3, 3)}"/>${rep(4, k => `<rect x="${160 + k * 11}" y="40" width="6" height="40" fill="#1a1a1e"/><rect x="${161.5 + k * 11}" y="44" width="3" height="8" fill="#ff3a2a" opacity="0.85"/>`)}${rep(6, k => `<path d="M${f1(180 + Math.cos(k * 1.05) * 26)} ${f1(60 + Math.sin(k * 1.05) * 26)} L180 60" stroke="#2a2826" stroke-width="0.6"/>`)}<circle cx="180" cy="60" r="5" fill="#ff3a2a" filter="${glowF(2, 2)}"/>
      <!-- relay spire -->
      ${shd(84, 36, 6, 3, 0.4)}<path d="M78 34 L84 4 L90 34Z" fill="${lgu([[0, '#5a5c64'], [1, '#101014']], 78, 0, 90, 0)}" filter="${vol(4)}"/><path d="M84 10 v22" stroke="#ff3a2a" stroke-width="1" opacity="0.8"/><circle cx="84" cy="6" r="2" fill="#ff3a2a" filter="${glowF(2, 2)}"/>
      <!-- spider-probes: six legs, a red eye -->
      ${[[80, 150], [104, 164], [64, 172], [136, 140]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(0.22)">${probe(0, 0, 1, 60 + i)}</g>`).join('')}
      <!-- a converter crawler, eating a hill -->
      ${shd(254, 156, 22, 6, 0.5)}<rect x="232" y="138" width="44" height="16" rx="4" fill="${lgu([[0, '#a8a49c'], [1, '#3a3632']], 0, 138, 0, 154)}" filter="${vol(7)}"/><path d="M232 146 l-12 -6 v12z" fill="#5a5650"/><circle cx="240" cy="146" r="2" fill="#ff3a2a"/>
      ${terrain('M200 170 Q214 150 230 168Z', ['#4a6a3a', '#5a7a44'], { seed: 3 })}
      <!-- drone swarm -->
      ${(() => { seedAt(14); return rep(40, () => `<rect x="${f1(rr(40, 80))}" y="${f1(rr(40, 80))}" width="2" height="2" fill="#3a3632"/>`); })()}
      ${call(180, 34, 210, 20, 'Foundry dome')}${call(84, 8, 116, 12, 'Relay spire')}${call(90, 152, 120, 186, 'Spider-probes')}${call(254, 138, 270, 120, 'Converter')}${call(60, 60, 40, 100, 'drone swarm')}${call(160, 120, 160, 176, 'stripped ground')}
      ${badge('ZOOMED IN')}`, { bloom: 0.3, vig: 0.2, grain: 0.03 });
  },
  rem_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 1); return v > 0.75 ? '#7fae62' : v > 0.4 ? '#76a258' : '#6a944e'; })}${mapRelief(4, 0.3)}
      <!-- on the map: a growing patch of perfect grey squares, spreading in straight lines -->
      ${pixels((x, y) => ((x > 120 && x < 230 && y > 50 && y < 160) || (y > 96 && y < 106 && x > 30) || (x > 168 && x < 178 && y < 200) ? (((x / 5 + y / 5) % 2) ? '#7a7874' : '#6a6864') : null))}
      ${pixels((x, y) => (x > 230 && x < 240 && y > 50 && y < 160 && vn(x, y, 3) > 0.5 ? '#8a8884' : null))}
      ${pill(176, 38, 'Remnant zone: growing')}${pill(76, 88, 'strip-mining line')}${pill(226, 182, '◉ 3,400 probes', '#ffb0a8')}
      ${badge('MAP VIEW')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
  rem_space() {
    return P(() => `${space(301, { nebA: 0.2, neb: '#3a1a1a' })}
      <!-- a foundry asteroid, and a cloud of probes leaving it in tidy lines -->
      <path d="${cr([[40, 110], [60, 80], [100, 76], [130, 96], [126, 130], [92, 144], [56, 136]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.06, seed: 4 })}"/>
      <path d="${cr([[40, 110], [60, 80], [100, 76], [130, 96], [126, 130], [92, 144], [56, 136]], true)}" fill="${rgu([[0, '#000', 0], [1, '#000', 0.8]], 70, 90, 70)}"/>
      ${rep(30, k => `<rect x="${60 + (k % 6) * 10}" y="${92 + Math.floor(k / 6) * 8}" width="1.4" height="1.4" fill="#ff8a6a"/>`)}
      ${rep(4, l => rep(10, k => `<circle cx="${140 + k * 15}" cy="${100 + l * 14 - k * 6}" r="1.6" fill="#c8c4bc"/><circle cx="${141 + k * 15}" cy="${100 + l * 14 - k * 6}" r="0.6" fill="#ff3a2a"/>`))}
      ${pill(95, 160, 'foundry asteroid')}${pill(222, 160, 'probe swarm')}
      ${badge('IN SPACE')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE CHOIR =====================================
// a glowing helix strand along a curve from (x0,y0) to (x1,y1), bulging by h
function helix(x0, y0, x1, y1, h, turns, col, w = 1.2) {
  let a = '', b = '';
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, bx = x0 + (x1 - x0) * t, by = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * h, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny), off = Math.sin(t * turns * 6.28) * 4;
    a += (i ? 'L' : 'M') + f1(bx + nx / l * off) + ' ' + f1(by + ny / l * off);
    b += (i ? 'L' : 'M') + f1(bx - nx / l * off) + ' ' + f1(by - ny / l * off);
  }
  return `<path d="${a}" stroke="${col}" stroke-width="${w}" fill="none" filter="${glowF(1.5, 1.8)}"/><path d="${b}" stroke="${col}" stroke-width="${w * 0.7}" fill="none" opacity="0.7"/>`;
}
const starSurface = (pal, seed, d) => `<path d="${d}" fill="#fff" filter="${tex(pal, { f: 0.07, seed, k: 1.4, oct: 4 })}"/><path d="${d}" fill="#fff" filter="${cloud('#fff0b0', { f: 0.25, seed: seed + 1, k: 3, mid: 0.6, oct: 2 })}" opacity="0.35"/>`;
Object.assign(PIC, {
  choir_them() {
    return P(() => {
      const cx = 150, cy = 88;
      const arm = (k, n, col, w, turns, rot) => { let d = ''; for (let i = 0; i <= 90; i++) { const t = i / 90, r = 4 + t * 150, a = rot + t * turns * 6.28 + Math.sin(t * 9 + k) * 0.05; d += (i ? 'L' : 'M') + f1(cx + Math.cos(a) * r) + ' ' + f1(cy + Math.sin(a) * r * 0.62); } return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" opacity="${0.85 - k * 0.05}"/>`; };
      return `${space(121, { neb: '#3a2a8a', neb2: '#2a4aa8', n: 120, nebA: 0.4 })}
      <!-- the star below: its surface, and the Choir rising out of its corona as a turning vortex of plasma -->
      ${starSurface(['#3a0a00', '#8a2a04', '#d8600a', '#ffb03a', '#fff0a0'], 4, 'M0 168 Q150 152 300 168 V200 H0Z')}
      <path d="M0 168 Q150 152 300 168" stroke="#fff4c0" stroke-width="3" fill="none" filter="${glowF(3, 2)}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="150" ry="90" fill="${rgu([[0, '#ffe8a0', 0.4], [0.3, '#8a6aff', 0.18], [1, '#3a2a8a', 0]], cx, cy, 150)}"/>
      <!-- a net of fine strands: each strand a helix of charged dust kilometres long -->
      <g opacity="0.55">${rep(9, k => `<ellipse cx="${cx}" cy="${cy}" rx="${20 + k * 15}" ry="${f1((20 + k * 15) * 0.62)}" fill="none" stroke="${['#6aa8ff', '#b88aff', '#ffd36b'][k % 3]}" stroke-width="0.5" stroke-dasharray="${2 + k} ${3 + k}" transform="rotate(${k * 9} ${cx} ${cy})"/>`)}</g>
      <g filter="${glowF(2, 1.8)}">${rep(6, k => arm(k, 6, ['#ffe08a', '#6ac8ff', '#c08aff', '#ffb060', '#8ad8ff', '#e0a0ff'][k], 1.6 - k * 0.12, 0.9, k * 1.05))}</g>
      <g opacity="0.7">${rep(12, k => arm(k, 12, ['#ffffff', '#ffe8b0', '#c8d8ff'][k % 3], 0.4, 1.1, k * 0.52 + 0.3))}</g>
      <!-- the bright knot at its heart, where the song is loudest -->
      <circle cx="${cx}" cy="${cy}" r="20" fill="${rgu([[0, '#ffffff'], [0.3, '#fff0b0', 0.9], [1, '#ffb03a', 0]], cx, cy, 20)}"/>
      ${rays(cx, cy, 12, 60, '#fff4c8', 0.2, 6.28, 0, 4)}
      ${motes(80, 11, '#ffe0a0', [0, 0, 300, 160], 0.8)}
      ${cap('a choir: strands of glowing dust turning above a star · it sings in radio', '#ffe8c8')}`;
    }, { bloom: 0.9 });
  },
  choir_home() {
    return P(() => `${space(111, { neb: '#2a4a8a', n: 120 })}
      <!-- their "city" is the whole surface of a blue giant: loops of magnetism, lit with patterns -->
      <circle cx="150" cy="240" r="160" fill="${rgu([[0.8, '#7ab8ff', 0.5], [1, '#7ab8ff', 0]], 150, 240, 190)}" filter="${bl(6)}"/>
      <circle cx="150" cy="240" r="160" fill="#fff" filter="${tex(['#2a4ab8', '#4a7ae8', '#7aa8ff', '#b8d0ff', '#e8f0ff'], { f: 0.05, seed: 7, k: 1.4, oct: 4 })}"/>
      <circle cx="150" cy="240" r="160" fill="${rgu([[0, '#fff', 0.3], [0.8, '#fff', 0], [1, '#2a4ab8', 0.6]], 150, 240, 160)}"/>
      ${rep(9, k => { const a = -2.6 + k * 0.28, b = a + 0.16; const P1 = [150 + Math.cos(a) * 160, 240 + Math.sin(a) * 160], P2 = [150 + Math.cos(b) * 160, 240 + Math.sin(b) * 160], m = (a + b) / 2, h = 40 + (k % 3) * 22; return `<path d="M${f1(P1[0])} ${f1(P1[1])} Q${f1(150 + Math.cos(m) * (160 + h * 2))} ${f1(240 + Math.sin(m) * (160 + h * 2))} ${f1(P2[0])} ${f1(P2[1])}" stroke="#bfe0ff" stroke-width="2.4" fill="none" opacity="0.8" filter="${glowF(2, 1.8)}"/><path d="M${f1(P1[0])} ${f1(P1[1])} Q${f1(150 + Math.cos(m) * (160 + h * 2))} ${f1(240 + Math.sin(m) * (160 + h * 2))} ${f1(P2[0])} ${f1(P2[1])}" stroke="#ffffff" stroke-width="0.8" fill="none" stroke-dasharray="2 3"/>`; })}
      ${cap('a blue giant, crowned with living loops of light', '#cfe8ff')}`, { bloom: 0.9 });
  },
  choir_tech() {
    return P(() => `${space(121, { neb: '#5a2a1a' })}
      <!-- they can throw a flare on purpose: enough to fry satellites, or to light a world -->
      <circle cx="-40" cy="100" r="110" fill="#fff" filter="${tex(['#7a1a00', '#d84a0a', '#ff9a2a', '#ffe08a'], { f: 0.05, seed: 9, k: 1.4, oct: 4 })}"/>
      <circle cx="-40" cy="100" r="116" fill="none" stroke="#ffb060" stroke-width="10" opacity="0.4" filter="${bl(5)}"/>
      <path d="M66 70 C120 40 200 50 250 90 C200 80 150 90 70 120Z" fill="${lgu([[0, '#fff4c0'], [0.4, '#ffb03a', 0.8], [1, '#ff6a1a', 0]], 70, 0, 250, 0)}" filter="${blU(2)}"/>
      ${helix(66, 80, 240, 90, 30, 7, '#fffbe0', 1.3)}
      <!-- a Dyson swarm caught in it -->
      ${(() => { seedAt(4); return rep(40, () => { const x = rr(170, 300), y = rr(40, 160), hit = Math.abs(y - (60 + (x - 170) * 0.25)) < 26; return `<rect x="${f1(x)}" y="${f1(y)}" width="4" height="2.4" fill="${hit ? '#3a1a0a' : '#8ab0e0'}" transform="rotate(30 ${f1(x)} ${f1(y)})"/>${hit ? `<circle cx="${f1(x + 2)}" cy="${f1(y + 1)}" r="2" fill="#ff8a3a" filter="${glowF(1.5, 2)}" opacity="0.8"/>` : ''}`; }); })()}
      ${cap('flares thrown on purpose, and a song in radio', '#ffd9b0')}`, { bloom: 0.85 });
  },
  choir_ground() {
    return P(() => `${starSurface(['#5a0a00', '#a82a04', '#e8600a', '#ffb03a', '#fff0a0'], 13, 'M0 0H300V200H0Z')}
      ${(() => { let o = ''; seedAt(2); for (let k = 0; k < 40; k++) { const x = rr(0, 300), y = rr(0, 200), r = rr(8, 18); o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#5a1000" stroke-width="1.2" opacity="0.6"/>`; } return o; })()}
      <!-- "zoomed in" on their star: the surface boils in cells; their loops stand on it, lit in moving patterns -->
      ${[[60, 120, 140, 110, 70], [130, 100, 250, 130, 60], [40, 60, 110, 50, 30]].map(([a, b, c, d, h]) => `${shd((a + c) / 2, (b + d) / 2 + 6, (c - a) / 2, 6, 0.4)}${helix(a, b, c, d, h, 6, '#fffbe0', 1.4)}`).join('')}
      ${pill(150, 126, 'a choir-loop: thinking')}${pill(76, 72, 'a strand dividing')}
      ${badge('ZOOMED IN (on their star)')}`, { bloom: 0.5, vig: 0.2, grain: 0.03 });
  },
  choir_map() {
    return P(() => `${space(131, { neb: '#3a2a6a', n: 260 })}
      <!-- on the star map (the far galaxy, later): their star pulses in a rhythm; a radio song icon -->
      ${rep(4, k => `<circle cx="150" cy="96" r="${16 + k * 14}" fill="none" stroke="#ffd080" stroke-width="${1.6 - k * 0.3}" opacity="${0.7 - k * 0.15}"/>`)}
      <circle cx="150" cy="96" r="10" fill="${rgu([[0, '#ffffff'], [0.5, '#ffe08a'], [1, '#ff8a2a', 0]], 150, 96, 12)}" filter="${glowF(4, 1.8)}"/>
      <path d="M100 150 ${rep(30, k => `L${100 + k * 3.4} ${f1(150 - Math.abs(Math.sin(k * 0.7)) * 10 * (1 - Math.abs(k - 15) / 15))}`)}" stroke="#ffd080" stroke-width="1" fill="none"/>
      ${pill(150, 178, '♪ a star that sings: research its song', '#ffe8b0')}
      ${badge('MAP VIEW (star map)')}`, { bloom: 0.5, vig: 0.15, grain: 0.02 });
  },
  choir_space() {
    return P(() => `${space(141, { neb: '#5a2a1a' })}
      <!-- your Dyson swarm round their star, and a flare lashing out at it -->
      <circle cx="150" cy="100" r="30" fill="#fff" filter="${tex(['#a82a04', '#e8600a', '#ffb03a', '#fff0a0'], { f: 0.1, seed: 5, k: 1.4, oct: 4 })}"/><circle cx="150" cy="100" r="40" fill="${rgu([[0.7, '#ffb060', 0.5], [1, '#ffb060', 0]], 150, 100, 40)}"/>
      <ellipse cx="150" cy="100" rx="96" ry="40" fill="none" stroke="#8ab0e0" stroke-width="2.4" stroke-dasharray="3 2"/>
      <path d="M174 92 Q220 60 236 72" stroke="#ffd080" stroke-width="5" fill="none" filter="${glowF(3, 2)}"/>
      ${rep(8, k => `<rect x="${222 + k * 3}" y="${64 + (k % 3) * 4}" width="3" height="2" fill="#3a1a0a"/>`)}
      ${pill(170, 52, 'your swarm')}${pill(120, 154, 'their flare: swarm parts burnt out')}
      ${badge('IN SPACE')}`, { bloom: 0.55, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE ARCHIVE =====================================
Object.assign(PIC, {
  arch_them() {
    return P(() => {
      const cx = 150, cy = 92;
      const ring = (rx, ry, rot, w, sd) => `<g transform="rotate(${rot} ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${lgu([[0, '#e8d8a8'], [0.5, '#6a5a3a'], [1, '#e8d8a8']], cx - rx, 0, cx + rx, 0)}" stroke-width="${w}" filter="${M.metal(sd)}"/>${rep(24, k => { const a = k / 24 * 6.28; return `<rect x="${f1(cx + Math.cos(a) * rx - 1.2)}" y="${f1(cy + Math.sin(a) * ry - 1.2)}" width="2.4" height="2.4" fill="#8ad8ff" opacity="0.8"/>`; })}</g>`;
      return `<rect width="300" height="200" fill="${lgu([[0, '#0a1430'], [0.6, '#1a2a5a'], [1, '#3a2a2a']], 0, 0, 0, 200)}"/>${stars(80, 7, { h: 120 })}
      <circle cx="270" cy="110" r="70" fill="${rgu([[0, '#ffe0a0', 0.6], [1, '#ffb060', 0]], 270, 110, 70)}"/>
      <!-- a city of thin spires below, lit blue -->
      <g opacity="0.8" filter="${bl(0.6)}">${(() => { seedAt(31); return rep(26, () => { const x = rr(0, 300), h = rr(10, 44); return `<path d="M${f1(x - 3)} 196 L${f1(x)} ${f1(196 - h)} L${f1(x + 3)} 196Z" fill="#1a2440"/><rect x="${f1(x - 0.6)}" y="${f1(196 - h * 0.6)}" width="1.2" height="1.6" fill="#8ad8ff"/>`; }); })()}</g>
      <!-- the rings: a cage of turning metal round the figure, the way their shells turn round their star -->
      ${ring(120, 34, -6, 5, 3)}${ring(96, 26, 8, 3.5, 4)}
      <!-- the avatar: a figure of light the Archive sends to speak with you; veins of lightning run through it -->
      <circle cx="${cx}" cy="${cy}" r="70" fill="${rgu([[0, '#bfe8ff', 0.45], [1, '#3a8aff', 0]], cx, cy, 70)}"/>
      <g filter="${glowF(3, 1.8)}">
        <ellipse cx="${cx}" cy="44" rx="11" ry="13" fill="${rgu([[0, '#ffffff'], [1, '#6ab8ff', 0.8]], cx, 42, 13)}"/>
        <path d="M${cx} 58 C${cx - 22} 60 ${cx - 26} 80 ${cx - 22} 110 L${cx - 16} 150 L${cx - 10} 186 L${cx - 2} 186 L${cx} 130 L${cx + 2} 186 L${cx + 10} 186 L${cx + 16} 150 L${cx + 22} 110 C${cx + 26} 80 ${cx + 22} 60 ${cx} 58Z" fill="${lgu([[0, '#e8f6ff', 0.95], [1, '#3a8aff', 0.6]], 0, 58, 0, 186)}"/>
        <path d="${limb([[cx - 20, 66], [cx - 40, 92], [cx - 58, 118]], [9, 6, 4])} ${limb([[cx + 20, 66], [cx + 40, 92], [cx + 58, 118]], [9, 6, 4])}" fill="${lgu([[0, '#e8f6ff', 0.9], [1, '#4a9aff', 0.6]], 0, 66, 0, 120)}"/>
      </g>
      <g stroke="#ffffff" stroke-width="0.6" fill="none" opacity="0.85">${(() => { seedAt(12); let o = ''; for (let k = 0; k < 16; k++) { let x = cx + rr(-14, 14), y = rr(62, 170), d = `M${f1(x)} ${f1(y)}`; for (let j = 0; j < 5; j++) { x += rr(-6, 6); y += rr(4, 10); d += `L${f1(x)} ${f1(y)}`; } o += `<path d="${d}"/>`; } return o; })()}</g>
      ${rep(4, k => `<circle cx="${cx - 58 + (k % 2) * 116}" cy="${118 + Math.floor(k / 2) * 4}" r="${2 + k % 2}" fill="#ffffff" filter="${glowF(2, 2)}"/>`)}
      ${motes(60, 9, '#c8e8ff', [0, 0, 300, 200], 0.7)}
      ${cap('an avatar of light: how the Archive shows itself to you', '#d8ccff')}`;
    }, { bloom: 0.85 });
  },
  arch_home() {
    return P(() => `${space(151, { neb: '#3a2a6a', neb2: '#6a2a4a', n: 200 })}
      <!-- a Matrioshka brain: shells of computers wrapped round a star, each living on the waste heat of the one inside -->
      <circle cx="150" cy="100" r="92" fill="${rgu([[0.7, '#ff4a2a', 0.2], [1, '#ff4a2a', 0]], 150, 100, 110)}" filter="${bl(4)}"/>
      <circle cx="150" cy="100" r="86" fill="#fff" filter="${tex(['#1a0606', '#3a0e0a', '#5a1a10', '#7a2a18'], { f: 0.05, seed: 3 })}"/>
      ${(() => { const id = uid('c'); def(`<clipPath id="${id}"><circle cx="150" cy="100" r="86"/></clipPath>`); return `<g clip-path="url(#${id})">${rep(16, k => `<path d="M${64 + k * 11} 0 Q${150 + (k - 8) * 4} 100 ${64 + k * 11} 200" stroke="#1a0404" stroke-width="0.8" fill="none"/>`)}${rep(14, k => `<path d="M60 ${14 + k * 12.3} Q150 ${(k - 7) * 3 + 14 + k * 12.3} 240 ${14 + k * 12.3}" stroke="#1a0404" stroke-width="0.8" fill="none"/>`)}
        <!-- a window cut in the outer shell: the next shell inside, hotter, brighter -->
        <path d="M96 40 L190 40 L210 104 L130 120Z" fill="#fff" filter="${tex(['#5a1a0a', '#a83a14', '#e86a2a', '#ffb060'], { f: 0.08, seed: 6 })}"/>
        <path d="M126 58 L176 56 L186 88 L140 96Z" fill="#fff" filter="${tex(['#a85a1a', '#ff9a3a', '#ffd88a', '#fff4d0'], { f: 0.1, seed: 7 })}"/>
        <path d="M146 68 L166 68 L170 82 L152 84Z" fill="#ffffff" filter="${glowF(3, 1.8)}"/>
        <circle cx="150" cy="100" r="86" fill="${rgu([[0, '#000', 0], [0.6, '#000', 0.2], [1, '#000', 0.8]], 130, 80, 110)}"/></g>`; })()}
      ${rep(30, k => { seedAt(k + 4); const a = rr(0, 6.28), r = rr(60, 84); return `<rect x="${f1(150 + Math.cos(a) * r)}" y="${f1(100 + Math.sin(a) * r)}" width="1.2" height="1.2" fill="#ffb08a" opacity="${f1(rr(0.3, 0.9))}"/>`; })}
      ${cap('their home: a Matrioshka brain, shells of computers round a star', '#d8ccff')}`, { bloom: 0.75 });
  },
  arch_tech() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#08061a'], [1, '#160c28']], 0, 0, 0, 200)}"/>${stars(60, 3)}
      <!-- they deal in knowledge: a whole technology, handed over in a moment, for something they don't have -->
      <g transform="translate(150 80)">
        <circle r="54" fill="${rgu([[0, '#ffd36b', 0.4], [1, '#ffd36b', 0]], 0, 0, 54)}"/>
        <path d="M0 -30 L26 -15 L26 15 L0 30 L-26 15 L-26 -15Z" fill="${lgu([[0, '#fff4c8'], [1, '#c8902a']], -26, -30, 26, 30)}" opacity="0.9" filter="${glowF(3, 1.6)}"/>
        <path d="M0 -30 V0 L26 15 M0 0 L-26 15" stroke="#fff" stroke-width="0.6" fill="none"/>
        ${rep(14, k => { seedAt(k + 70); return `<text x="${f1(rr(-60, 60))}" y="${f1(rr(-60, 60))}" fill="#ffe8a0" font-size="${f1(rr(4, 7))}" font-family="monospace" opacity="${f1(rr(0.3, 0.8))}">${['∑', 'π', '∫', 'λ', 'Ω', '∞', 'φ'][k % 7]}</text>`; })}
      </g>
      ${[[60, 150, 'your history?'], [150, 160, 'your music?'], [240, 150, 'you?']].map(([x, y, t]) => pill(x, y, t, '#ffe8a0')).join('')}
      ${cap('a whole technology, for… your history? your music? you?', '#ffd36b')}`, { bloom: 0.8 });
  },
  arch_ground() {
    return P(() => `${ground(['#6f9a52', '#679249', '#76a258'], 20, 91)}
      <!-- when they visit: a gate of light on your land, and a data obelisk (they leave one, and listen through it) -->
      <ellipse cx="140" cy="90" rx="34" ry="12" fill="${rgu([[0, '#ffffff', 0.9], [1, '#b8a8ff', 0]], 140, 90, 34)}"/>
      <path d="M118 90 L120 40 Q140 24 160 40 L162 90" stroke="#ffffff" stroke-width="3" fill="none" filter="${glowF(3, 2)}"/><path d="M122 88 L124 44 Q140 30 156 44 L158 88Z" fill="${lgu([[0, '#e8e0ff', 0.7], [1, '#b8a8ff', 0.2]], 0, 30, 0, 90)}"/>
      ${shd(224, 66, 8, 3, 0.4)}<path d="M218 64 L222 22 L226 22 L230 64Z" fill="${lgu([[0, '#4a3a8a'], [1, '#0a0620']], 218, 0, 230, 0)}" filter="${vol(3)}"/>${rep(5, k => `<path d="M222 ${28 + k * 7} h4" stroke="#d8c8ff" stroke-width="0.8" filter="${glowF(1, 2)}"/>`)}
      <!-- the avatar -->
      ${shd(102, 150, 6, 2, 0.3)}<circle cx="100" cy="136" r="14" fill="${rgu([[0, '#ffffff', 0.6], [1, '#c8b8ff', 0]], 100, 136, 14)}"/><circle cx="100" cy="129" r="2.6" fill="#fff" filter="${glowF(1.5, 2)}"/><path d="M100 132 c-4 1 -4 8 -3 14 h6 c1 -6 1 -13 -3 -14z" fill="#ffffff" filter="${glowF(1.5, 2)}"/>
      ${call(140, 30, 110, 22, 'Gate of light')}${call(224, 22, 254, 20, 'Data obelisk')}${call(100, 124, 70, 112, 'Avatar')}
      ${badge('ZOOMED IN')}`, { bloom: 0.4, vig: 0.2, grain: 0.03 });
  },
  arch_map() {
    return P(() => `${space(161, { neb: '#2a2a5a', n: 260 })}
      <!-- a star gone dark, ringed by shells: from far away, a dim red disc where a star should be -->
      <circle cx="150" cy="96" r="22" fill="${rgu([[0, '#7a2a18'], [0.7, '#3a0e0a'], [1, '#1a0404']], 150, 96, 22)}"/><circle cx="150" cy="96" r="30" fill="none" stroke="#ff4a2a" stroke-width="3" opacity="0.25" filter="${bl(3)}"/>
      ${pill(150, 150, 'a dark star (warm, but no light)', '#ffc8b0')}
      ${badge('MAP VIEW (star map)')}`, { bloom: 0.3, vig: 0.15, grain: 0.02 });
  },
  arch_space() {
    return P(() => `${space(171, { neb: '#3a1a2a' })}
      <!-- close up: the outer shell, panel after panel; a mirror-sphere ship leaving to talk to you -->
      <path d="M140 0 Q300 30 300 200 L300 0Z" fill="#fff" filter="${tex(['#1a0606', '#3a0e0a', '#5a1a10', '#7a2a18'], { f: 0.06, seed: 9 })}"/>
      ${rep(10, k => `<path d="M${150 + k * 16} 0 Q${300 - k * 2} ${60 + k * 8} 300 ${30 + k * 18}" stroke="#0a0202" stroke-width="0.8" fill="none"/>`)}
      <g transform="translate(80 70)"><circle r="16" fill="${rgu([[0, '#ffffff'], [0.4, '#c8c8e0'], [1, '#3a3a5a']], -5, -5, 18)}"/><ellipse cx="-4" cy="-6" rx="7" ry="4" fill="#ffffff" opacity="0.7"/><path d="M8 8 a12 12 0 0 1 -14 4" stroke="#ff7a4a" stroke-width="1.2" fill="none" opacity="0.7"/></g>
      ${pill(80, 98, 'mirror-sphere (envoy)')}${pill(232, 52, 'the outer shell')}
      ${badge('IN SPACE')}`, { bloom: 0.45, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== THE KRAAL SWARM =====================================
// a Kraal soldier, side view, facing left; s = scale
function kraal(x, y, s, sd, o = {}) {
  const sh = lgu([[0, '#c8a860'], [0.3, '#7a5a24'], [0.7, '#3a2810'], [1, '#140c04']], 0, y - 30 * s, 0, y + 10 * s);
  const legs = [-34, -14, 8].map((dx, i) => `<path d="M${f1(x + dx * s)} ${f1(y)} L${f1(x + (dx - 10) * s)} ${f1(y - 14 * s)} L${f1(x + (dx - 18 + i * 6) * s)} ${f1(y + 22 * s)}" stroke="${o.far ? '#1a1206' : '#3a2810'}" stroke-width="${f1(4 * s)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${f1(x + (dx - 10) * s)} ${f1(y - 14 * s)} l${f1(-3 * s)} ${f1(-5 * s)} M${f1(x + (dx - 14 + i * 3) * s)} ${f1(y + 4 * s)} l${f1(-4 * s)} ${f1(-2 * s)}" stroke="#3a2810" stroke-width="${f1(1.4 * s)}" stroke-linecap="round"/>`).join('');
  return `${o.shadow === false ? '' : shd(x - 10 * s, y + 24 * s, 50 * s, 5 * s, 0.55)}${legs}
    <path d="M${f1(x - 6 * s)} ${f1(y - 4 * s)} C${f1(x + 10 * s)} ${f1(y - 34 * s)} ${f1(x + 56 * s)} ${f1(y - 30 * s)} ${f1(x + 62 * s)} ${f1(y - 6 * s)} C${f1(x + 60 * s)} ${f1(y + 10 * s)} ${f1(x + 20 * s)} ${f1(y + 10 * s)} ${f1(x - 6 * s)} ${f1(y - 4 * s)}Z" fill="${sh}" filter="${M.chitin(sd)}"/>
    ${rep(5, k => `<path d="M${f1(x + (8 + k * 11) * s)} ${f1(y - 24 * s + Math.abs(k - 2) * 3 * s)} q${f1(-3 * s)} ${f1(14 * s)} 0 ${f1(26 * s)}" stroke="#140c04" stroke-width="${f1(0.8 * s)}" fill="none"/>`)}
    <path d="M${f1(x - 30 * s)} ${f1(y - 8 * s)} C${f1(x - 26 * s)} ${f1(y - 26 * s)} ${f1(x - 6 * s)} ${f1(y - 22 * s)} ${f1(x)} ${f1(y - 8 * s)} C${f1(x - 6 * s)} ${f1(y + 4 * s)} ${f1(x - 26 * s)} ${f1(y + 4 * s)} ${f1(x - 30 * s)} ${f1(y - 8 * s)}Z" fill="${sh}" filter="${M.chitin(sd + 1)}"/>
    <path d="M${f1(x - 50 * s)} ${f1(y - 12 * s)} Q${f1(x - 52 * s)} ${f1(y - 26 * s)} ${f1(x - 32 * s)} ${f1(y - 22 * s)} L${f1(x - 26 * s)} ${f1(y - 6 * s)} Q${f1(x - 40 * s)} ${f1(y + 2 * s)} ${f1(x - 50 * s)} ${f1(y - 12 * s)}Z" fill="${sh}" filter="${M.chitin(sd + 2)}"/>
    <path d="M${f1(x - 50 * s)} ${f1(y - 10 * s)} q${f1(-14 * s)} ${f1(-4 * s)} ${f1(-18 * s)} ${f1(6 * s)} l${f1(6 * s)} ${f1(-2 * s)} M${f1(x - 48 * s)} ${f1(y - 4 * s)} q${f1(-14 * s)} ${f1(6 * s)} ${f1(-16 * s)} ${f1(14 * s)} l${f1(4 * s)} ${f1(-4 * s)}" stroke="#e8d0a0" stroke-width="${f1(2.8 * s)}" fill="none" stroke-linecap="round"/>${rep(4, k => `<path d="M${f1(x - (54 + k * 3) * s)} ${f1(y - (13 - k * 0.6) * s)} l${f1(0.8 * s)} ${f1(2 * s)}" stroke="#6a4a20" stroke-width="${f1(0.8 * s)}"/>`)}
    ${[[-42, -16], [-38, -18], [-40, -12]].map(([dx, dy]) => `<circle cx="${f1(x + dx * s)}" cy="${f1(y + dy * s)}" r="${f1(1.4 * s)}" fill="#0a0602"/><circle cx="${f1(x + (dx - 0.4) * s)}" cy="${f1(y + (dy - 0.4) * s)}" r="${f1(0.5 * s)}" fill="#e8d0a0"/>`).join('')}
    <path d="M${f1(x - 38 * s)} ${f1(y - 22 * s)} q${f1(-6 * s)} ${f1(-20 * s)} ${f1(-20 * s)} ${f1(-24 * s)} M${f1(x - 34 * s)} ${f1(y - 22 * s)} q${f1(2 * s)} ${f1(-18 * s)} ${f1(-8 * s)} ${f1(-28 * s)}" stroke="#3a2810" stroke-width="${f1(1 * s)}" fill="none"/>
    ${rep(8, k => { const u = 0.12 + k / 7 * 0.76, bx = x + (-6 + 68 * u) * s, by = y - 2 * s - 22 * s * Math.sin(Math.PI * u); return `<path d="M${f1(bx - 3 * s)} ${f1(by + 3 * s)} L${f1(bx + 2 * s)} ${f1(by - (6 + (k % 3) * 3) * s)} L${f1(bx + 4 * s)} ${f1(by + 3 * s)}Z" fill="#2a1a08"/>`; })}
    <circle cx="${f1(x + 56 * s)}" cy="${f1(y - 2 * s)}" r="${f1(4 * s)}" fill="#c8ff4a" opacity="0.8" filter="${glowF(2 * s, 2)}"/>`;
}
Object.assign(PIC, {
  kraal_them() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#3a2a14'], [0.6, '#a07a3a'], [1, '#2a1a0a']], 0, 0, 0, 200)}"/>
      <rect width="300" height="200" fill="#fff" filter="${cloud('#d8b878', { f: [0.01, 0.03], seed: 5, k: 2, mid: 0.5 })}" opacity="0.55"/>
      <circle cx="240" cy="40" r="50" fill="${rgu([[0, '#fff0c0', 0.8], [1, '#ffd080', 0]], 240, 40, 50)}"/>
      <!-- the swarm behind, in the dust -->
      <g filter="${bl(1.2)}" opacity="0.7">${(() => { seedAt(7); return rep(30, () => { const x = rr(0, 300), y = rr(96, 140), s = rr(0.15, 0.3); return kraal(x, y, s, 30, { shadow: false, far: true }); }); })()}</g>
      <rect y="80" width="300" height="80" fill="${lgu([[0, '#c8a060', 0], [0.5, '#c8a060', 0.45], [1, '#c8a060', 0]], 0, 80, 0, 160)}"/>
      ${terrain('M0 150 Q100 140 200 150 T300 146 V200 H0Z', ['#2a1a0a', '#4a3214', '#6a4a22', '#8a6a3a'], { seed: 9 })}
      <!-- a soldier: armoured, six legs, jaws, an acid gland in the abdomen (like a real bombardier beetle) -->
      ${kraal(150, 134, 1.7, 4)}
      <!-- acid spraying from the abdomen -->
      <path d="M244 130 Q270 120 300 128" stroke="#c8ff4a" stroke-width="5" fill="none" opacity="0.4" filter="${blU(3)}"/><path d="M244 130 Q270 120 300 128" stroke="#eaffa0" stroke-width="1.2" fill="none" filter="${glowF(2, 2)}"/>
      ${motes(30, 4, '#eaffa0', [246, 112, 54, 30], 1.2)}
      <!-- what's left of a fence it went through -->
      <path d="M20 160 v-20 M34 162 v-14 M48 160 l6 -16" stroke="#5a4a3a" stroke-width="2.4"/>
      ${motes(80, 6, '#f0d8a0', [0, 0, 300, 200], 0.7)}
      ${cap('a soldier: 4 m long · there are millions in one hive', '#f0e0a0')}`, { bloom: 0.6 });
  },
  kraal_home() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#4a2a1a'], [0.6, '#c8804a'], [1, '#3a2010']], 0, 0, 0, 200)}"/>
      ${clouds('#ffd0a0', '#5a3020', { f: [0.012, 0.03], seed: 13, k: 2.4, mid: 0.56, az: 200, el: 20 }, [0, 0, 300, 100], 'opacity="0.7"')}
      <!-- a hive-mound: chimneys that cool it (as real termites do), tunnels kilometres deep, a brood-queen at the bottom -->
      ${terrain('M10 200 L50 110 L70 120 L96 40 L112 60 L130 8 L150 30 L170 4 L186 48 L206 36 L226 110 L260 120 L290 200Z', ['#2a180a', '#4a2e16', '#6a4422', '#8a5e34'], { seed: 15, f: [0.06, 0.03] })}
      ${[[96, 40], [130, 8], [170, 4], [206, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="4" ry="1.6" fill="#0a0402"/><rect x="${x - 8}" y="${y - 30}" width="16" height="30" fill="#fff" filter="${cloud('#e8c890', { f: [0.1, 0.05], seed: x, k: 2.4, mid: 0.5 })}" opacity="0.6"/>`).join('')}
      ${(() => { seedAt(19); return rep(26, () => { const x = rr(60, 240), y = rr(80, 190); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rr(2, 4))}" ry="${f1(rr(1.2, 2.4))}" fill="#0a0402"/>`; }); })()}
      <!-- streams of workers going in and out -->
      ${(() => { seedAt(21); return rep(200, () => { const t = rnd(), side = rnd() > 0.5, x = side ? 20 + t * 60 : 290 - t * 60, y = 196 - t * 50 + rr(-3, 3); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1" ry="0.5" fill="#1a0e04"/>`; }); })()}
      ${cap('a hive-mound, 1 km high · a brood-queen at the bottom', '#fff0c0')}`, { bloom: 0.5 });
  },
  kraal_tech() {
    return P(() => `${space(181, { neb: '#5a3a1a' })}
      ${planet(250, 250, 120, { pal: PL.earth, f: 3, seed: 21, atmo: '#8fd0ff', lx: -0.8, ly: -0.6, clouds: 0.5 })}
      <!-- how they cross space: a hollowed asteroid, pushed by rocket fuel they make in their bodies (hydrogen peroxide, as beetles do) -->
      <g transform="translate(110 76) rotate(30)">
        <path d="M-60 0 L-140 -14 L-140 14Z" fill="${lgu([[0, '#e8ffd0', 0.8], [1, '#c8ff4a', 0]], -60, 0, -140, 0)}" filter="${blU(3)}"/>
        <path d="${cr([[-40, -10], [-20, -34], [20, -32], [46, -8], [40, 22], [6, 34], [-30, 26]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.08, seed: 3 })}"/>
        <path d="${cr([[-40, -10], [-20, -34], [20, -32], [46, -8], [40, 22], [6, 34], [-30, 26]], true)}" fill="${rgu([[0, '#000', 0], [1, '#000', 0.85]], 30, 20, 70)}"/>
        ${rep(14, k => { seedAt(k); return `<ellipse cx="${f1(rr(-30, 36))}" cy="${f1(rr(-24, 24))}" rx="2.4" ry="1.6" fill="#0a0402"/>`; })}
        <ellipse cx="-42" cy="0" rx="5" ry="10" fill="#eaffa0" filter="${glowF(3, 2)}"/>
      </g>
      ${cap('a hive-asteroid on its way to you', '#f0e0a0')}`, { bloom: 0.7 });
  },
  kraal_ground() {
    return P(() => `${ground(['#6f9a52', '#679249', '#76a258'], 20, 101, { w: 150 })}${ground(['#5a4a32', '#4e3e2a', '#665538'], 20, 103, { x: 150, w: 150 })}
      <!-- a swarm pouring over your land: workers strip it bare behind the soldiers -->
      ${(() => { seedAt(5); return rep(260, () => { const x = rr(0, 150), y = rr(20, 200); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.4" ry="0.8" fill="#1a1006" transform="rotate(${f1(rr(-40, 40))} ${f1(x)} ${f1(y)})"/>`; }); })()}
      ${[[170, 96], [184, 110], [160, 120], [196, 90], [176, 132]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(-0.18 0.18)">${kraal(0, 0, 1, 40 + i)}</g>`).join('')}
      <!-- acid on your wall -->
      <path d="M226 20 V180" stroke="#8a8478" stroke-width="8"/><path d="M226 20 V180" stroke="#5a5450" stroke-width="8" stroke-dasharray="6 1"/>
      <circle cx="226" cy="104" r="12" fill="${rgu([[0, '#eaffa0', 0.9], [1, '#c8ff4a', 0]], 226, 104, 12)}"/><path d="M222 98 l8 2 l-4 6 l6 4" stroke="#3a3a10" stroke-width="1.4" fill="none"/>
      <!-- a spawning mound -->
      ${shd(56, 80, 22, 8, 0.5)}<path d="M34 78 Q50 40 74 78Z" fill="${lgu([[0, '#8a6a3a'], [1, '#3a2810']], 0, 46, 0, 78)}" filter="${vol(7)}"/><ellipse cx="54" cy="66" rx="3" ry="2" fill="#0a0402"/>
      <!-- your house, being taken -->
      ${shd(272, 150, 12, 4, 0.4)}<rect x="262" y="136" width="20" height="14" fill="#c8b098" filter="${vol(8)}"/><path d="M260 136 l12 -8 l12 8z" fill="#8a3a2a"/>${rep(8, k => `<ellipse cx="${262 + k * 3}" cy="${144 + (k % 3) * 3}" rx="1.2" ry="0.7" fill="#1a1006"/>`)}
      ${call(176, 104, 190, 180, 'Soldiers (acid)')}${call(60, 120, 80, 182, 'Workers: they strip the land')}${call(54, 48, 96, 36, 'Spawning mound')}${call(226, 104, 262, 100, 'acid eating your wall')}
      ${badge('ZOOMED IN')}`, { bloom: 0.3, vig: 0.2, grain: 0.03 });
  },
  kraal_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 1); return v > 0.75 ? '#7fae62' : v > 0.4 ? '#76a258' : '#6a944e'; })}${mapRelief(2, 0.3)}
      ${pixels((x, y) => (x > 190 && y > 20 && y < 120 ? '#4a7ad0' : null))}
      <!-- the swarm on the map: a dark stain that spreads fast, with long fingers reaching into your land -->
      ${pixels((x, y) => { const d = Math.hypot(x - 50, y - 100), a = Math.atan2(y - 100, x - 50); return d < 70 + Math.sin(a * 5) * 30 + (Math.cos(a) > 0.6 ? 70 : 0) * (vn(x, y, 4) > 0.3 ? 1 : 0.6) ? (vn(x, y, 6) > 0.5 ? '#2a1a0a' : '#3a2810') : null; })}
      ${pill(40, 80, 'hive')}${pill(150, 126, '☣ 48,000 Kraal', '#eaffa0')}${pill(240, 56, 'your land')}
      ${badge('MAP VIEW')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
  kraal_space() {
    return P(() => `${space(311, { nebA: 0.2 })}
      ${planet(240, 240, 130, { pal: PL.earth, f: 3, seed: 23, atmo: '#8fd0ff', lx: -0.5, ly: -1, clouds: 0.5, night: '#ffcf7a' })}
      <!-- hive-asteroids falling towards your world, burning peroxide: a warning appears days before -->
      ${[[90, 50, 1], [60, 100, 0.6], [140, 26, 0.5]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) rotate(36) scale(${s})"><path d="M-20 0 L-60 -6 L-60 6Z" fill="#eaffa0" opacity="0.6" filter="${blU(2)}"/><path d="${cr([[-16, -6], [-6, -14], [12, -12], [18, 0], [12, 12], [-8, 12]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.1, seed: i + 3 })}"/><ellipse cx="-17" rx="3" ry="5" fill="#eaffa0" filter="${glowF(2, 2)}"/></g>`).join('')}
      <path d="M100 60 Q180 110 230 150" stroke="#ff5a4a" stroke-width="1" stroke-dasharray="3 4" fill="none"/>
      ${pill(96, 26, 'hive-asteroid')}${pill(174, 120, '⚠ impact in 3:00', '#ffd0c0')}
      ${badge('IN SPACE')}`, { bloom: 0.45, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== VOID LEVIATHANS =====================================
// a leviathan, side view facing right: a whale-shark kilometres long whose dark skin is full of glowing specks like a
// galaxy (bioluminescence); ridged fins that double as sails; jaws of glassy teeth
// (2026-12-23, owner: "subtle edits ... to make it look more sinister": a narrow slit eye under a heavy brow, jaws that open
// further back with long uneven teeth and a dark throat, gill slits, torn fins and tail, a darker skin; same shape and size)
function leviathan(x, y, s, sd) {
  const out = cr([[0, 0], [30, -12], [80, -22], [140, -25], [188, -20], [220, -11], [243, 0], [194, 5], [234, 19], [206, 24], [150, 25], [90, 20], [40, 10]], true);
  const id = uid('c'); def(`<clipPath id="${id}"><path d="${out}"/></clipPath>`);
  // a fin: swept back, its trailing edge torn in two places
  const fin = (fx, fy, h, back, sdk) => { const q = (t, d) => { const u = 1 - t, X = u * u * (fx - back) + 2 * u * t * (fx - back * 0.2) + t * t * (fx + 18), Y = u * u * (fy - h) + 2 * u * t * (fy - h * 0.4) + t * t * (fy + 2); return `L${f1(X + d)} ${f1(Y)}`; }; return `<path d="M${fx - 4} ${fy + 2} Q${fx - back * 0.3 - 2} ${fy - h * 0.6} ${fx - back} ${fy - h} ${q(0.2, 0)} ${q(0.36, 0)} ${q(0.4, -2.6)} ${q(0.5, 0)} ${q(0.62, 0)} ${q(0.67, -3.4)} ${q(0.76, 0)} L${fx + 18} ${fy + 2}Z" fill="${lgu([[0, '#33247c'], [1, '#07071a']], 0, fy - h, 0, fy)}" filter="${M.chitin(sdk)}"/><path d="M${fx + 1} ${fy} Q${fx - back * 0.3} ${fy - h * 0.55} ${fx - back + 1.5} ${fy - h + 2}" stroke="#9a70e0" stroke-width="0.7" fill="none" opacity="0.6"/>`; };
  seedAt(sd * 13);
  const stars = rep(70, () => `<circle cx="${f1(rr(0, 240))}" cy="${f1(rr(-25, 25))}" r="${f1(rr(0.3, 1.2))}" fill="${['#ffffff', '#c8d8ff', '#ffb080', '#d8a0ff'][Math.floor(rnd() * 4)]}" opacity="${f1(rr(0.3, 0.9))}"/>`);
  const up = [5, 8.5, 4.5, 7, 4, 6, 3.4, 4.6, 2.6, 3], lo = [7.5, 4, 6.5, 3.6, 5, 3, 3.6, 2.4];    // the teeth: long and short, none alike
  return `<g transform="translate(${x} ${y}) scale(${s} ${f1(s * 1.55)})">
    <!-- tail fluke, torn -->
    <path d="M6 0 Q-14 -10 -34 -32 Q-30 -18 -29 -14 L-23 -13 L-27 -7 L-21 -3 L-26 3 L-22 7 L-28 12 Q-29 18 -33 28 Q-14 10 6 2Z" fill="${lgu([[0, '#3e2f88'], [1, '#07071a']], -34, 0, 6, 0)}" filter="${M.chitin(sd)}"/>
    ${fin(80, -20, 26, 26, sd + 1)}${fin(120, -24, 35, 31, sd + 2)}${fin(158, -22, 27, 24, sd + 3)}${fin(40, -10, 14, 16, sd + 4)}
    <path d="${out}" fill="#080618" filter="${M.chitin(sd + 5)}"/>
    <g clip-path="url(#${id})">
      <rect x="-10" y="-30" width="260" height="60" fill="#fff" filter="${cloud('#5a2ec0', { f: 0.05, seed: sd, k: 2.4, mid: 0.52 })}" opacity="0.66"/>
      <rect x="-10" y="-30" width="260" height="60" fill="#fff" filter="${cloud('#1f55b8', { f: 0.08, seed: sd + 3, k: 2.6, mid: 0.62 })}" opacity="0.5"/>
      ${stars}
      <path d="M0 4 Q110 22 196 15" stroke="#7a9ee8" stroke-width="1.1" fill="none" opacity="0.5" filter="${glowF(1.5, 1.6)}"/>
      <path d="M20 -6 Q120 -20 200 -13" stroke="#a070e0" stroke-width="0.8" fill="none" opacity="0.4"/>
      <!-- the head sinks into shadow; old scars -->
      <rect x="176" y="-30" width="74" height="60" fill="${lgu([[0, '#030209', 0], [0.6, '#030209', 0.75], [1, '#030209', 0.5]], 176, 0, 246, 0)}"/>
      <rect x="-10" y="6" width="260" height="26" fill="${lgu([[0, '#000', 0], [1, '#000', 0.8]], 0, 6, 0, 26)}"/>
      <path d="M128 -17l14 9M133 -18l13 8.4M138 -18.6l11 7" stroke="#8a7ab8" stroke-width="0.5" fill="none" opacity="0.28"/>
    </g>
    <!-- gill slits, dim light behind them -->
    ${rep(5, k => `<path d="M${164 + k * 5.5} ${f1(-8 + k * 0.7)} q-5 ${f1(7.5 - k * 0.5)} -1 ${f1(15 - k)}" stroke="#020106" stroke-width="2" fill="none"/><path d="M${f1(165.2 + k * 5.5)} ${f1(-6 + k * 0.7)} q-4.4 ${f1(6 - k * 0.5)} -1 ${f1(11 - k)}" stroke="#a03a8a" stroke-width="0.6" fill="none" opacity="0.65"/>`)}
    <!-- pectoral fin, torn -->
    <path d="M150 20 Q138 40 112 57 L124 50 L125 53 L136 44 L138 47 L150 37 Q162 30 168 22Z" fill="${lgu([[0, '#33247c'], [1, '#07071a']], 0, 20, 0, 54)}" filter="${M.chitin(sd + 6)}"/>
    <!-- the mouth: a dark throat with a far glow, long uneven glassy teeth -->
    <path d="M243 0 Q216 0 194 5 Q214 11 234 19Z" fill="${rgu([[0, '#c23a86'], [0.45, '#4a0c3a'], [1, '#0c0312']], 200, 6, 34)}"/>
    ${up.map((h, k) => { const tx = 240 - k * 4.3, ty = 0.1 + k * 0.42; return `<path d="M${f1(tx + 1.3)} ${f1(ty)} Q${f1(tx + 0.4)} ${f1(ty + h * 0.6)} ${f1(tx - 1.4)} ${f1(ty + h)} Q${f1(tx - 1.6)} ${f1(ty + h * 0.4)} ${f1(tx - 1.5)} ${f1(ty)}Z" fill="${lgu([[0, '#8a7aa8'], [1, '#eef4ff']], 0, ty, 0, ty + h * 0.6)}"/>`; }).join('')}
    ${lo.map((h, k) => { const tx = 231.5 - k * 4.4, ty = 18.2 - k * 1.65; return `<path d="M${f1(tx + 1.3)} ${f1(ty + 0.4)} Q${f1(tx + 0.4)} ${f1(ty - h * 0.6)} ${f1(tx - 1.2)} ${f1(ty - h)} Q${f1(tx - 1.6)} ${f1(ty - h * 0.4)} ${f1(tx - 1.5)} ${f1(ty)}Z" fill="${lgu([[0, '#eef4ff'], [1, '#8a7aa8']], 0, ty - h * 0.6, 0, ty)}"/>`; }).join('')}
    <!-- the eye: a narrow slit under a heavy brow -->
    <path d="M202 -8.4 Q209 -8.6 215.5 -4.6 Q208 -3.8 202 -8.4Z" fill="#c8703a" filter="${glowF(1, 1.2)}"/>
    <path d="M202 -8.4 Q209 -8.6 215.5 -4.6 Q208 -3.8 202 -8.4Z" fill="${rgu([[0, '#ffd8a0'], [0.5, '#d8702a'], [1, '#5a1a12']], 209, -6.6, 7)}"/>
    <path d="M209.4 -7.9 Q208.4 -6.2 209.2 -4.6 Q210.4 -6 209.4 -7.9Z" fill="#050208"/>
    <path d="M194 -13 Q208 -13.4 221 -4.6 Q209 -9 199 -9.2Z" fill="#05040f" stroke="#3a3068" stroke-width="0.4"/>
  </g>`;
}
Object.assign(PIC, {
  lev_them() {
    return P(() => `${space(191, { neb: '#2a3a7a', neb2: '#5a2a5a', n: 220 })}
      <!-- a void leviathan: kilometres long, it eats metal asteroids, and drifts between stars for thousands of years on a membrane sail -->
      ${(() => { seedAt(5); return rep(14, () => { const x = rr(170, 300), y = rr(100, 190), r = rr(2, 8); return `<path d="${cr([[x - r, y], [x - r * 0.4, y - r], [x + r, y - r * 0.6], [x + r * 0.8, y + r * 0.7], [x - r * 0.3, y + r]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.3, seed: Math.floor(x) })}"/>`; }); })()}
      ${leviathan(34, 96, 0.95, 4)}
      <!-- an asteroid in its jaws -->
      <path d="${cr([[258, 90], [268, 82], [282, 86], [280, 102], [266, 106]], true)}" fill="#fff" filter="${tex(['#3a3430', '#6a5e52', '#a89a88'], { f: 0.2, seed: 3 })}"/>
      <!-- a station, for scale, about to be eaten -->
      <g transform="translate(16 150)"><rect x="-6" y="-1" width="12" height="2" fill="#9ab0d0"/><rect x="-1" y="-4" width="2" height="8" fill="#c8d4e4"/><circle r="0.8" fill="#ffd36b"/></g>
      ${T(28, 160, '← a space station, for scale', '#c8d8ff', 7)}
      ${cap('3 km long · its skin glows like a galaxy · it grazes on asteroids', '#c8d8ff')}`, { bloom: 0.7 });
  },
  lev_home() {
    return P(() => `${space(201, { neb: '#3a2a5a' })}
      <!-- a feeding ground: an asteroid belt, half eaten -->
      ${(() => { seedAt(9); return rep(60, () => { const t = rnd(), x = t * 300, y = 120 - Math.sin(t * 3) * 20 + rr(-26, 26), r = rr(1, 7); const bitten = rnd() > 0.7; return `<path d="${cr([[x - r, y], [x - r * 0.4, y - r], [x + r, y - r * 0.6], [x + r * 0.8, y + r * 0.7], [x - r * 0.3, y + r]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.3, seed: Math.floor(x) })}"/>${bitten ? `<circle cx="${f1(x + r * 0.5)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.6)}" fill="#05060c"/>` : ''}`; }); })()}
      <g opacity="0.85">${leviathan(170, 60, 0.5, 6)}${leviathan(30, 160, 0.35, 7)}</g>
      ${cap('a belt where they graze, half eaten', '#c8d8ff')}`, { bloom: 0.6 });
  },
  lev_tech() {
    return P(() => `<rect width="300" height="200" fill="#04020a"/>
      <!-- how it hunts: it senses metal and heat; anything with an engine glows to it (what it "sees", in heat) -->
      <rect width="300" height="200" fill="#fff" filter="${cloud('#2a0a4a', { f: 0.02, seed: 2, k: 2, mid: 0.5 })}" opacity="0.7"/>
      ${(() => { seedAt(3); return rep(40, () => `<circle cx="${f1(rr(0, 300))}" cy="${f1(rr(0, 200))}" r="${f1(rr(1, 3))}" fill="#3a1a6a"/>`); })()}
      <g transform="translate(200 90) rotate(-20)"><path d="M-20 0 h30 l8 4 l-8 4 h-30z" fill="#ff8a3a"/><path d="M-20 4 h-60" stroke="#ffffff" stroke-width="5" filter="${glowF(6, 2)}"/><circle cx="-22" cy="4" r="10" fill="${rgu([[0, '#ffffff'], [0.4, '#ffd03a'], [1, '#ff3a1a', 0]], -22, 4, 14)}"/></g>
      ${[30, 60, 90, 120].map((r, k) => `<circle cx="180" cy="96" r="${r}" fill="none" stroke="#ff6a3a" stroke-width="1" opacity="${0.6 - k * 0.13}"/>`).join('')}
      <path d="M30 150 Q80 110 150 104" stroke="#7af0ff" stroke-width="1" stroke-dasharray="3 3" fill="none"/>
      <g opacity="0.6">${leviathan(20, 160, 0.45, 9)}</g>
      ${cap('it can sense a rocket\'s engine from far away: heat is a meal', '#ffd0c0')}`, { bloom: 0.7 });
  },
  lev_ground() {
    return P(() => `${space(321, { nebA: 0.2 })}
      ${planet(150, 320, 170, { pal: PL.earth, f: 3, seed: 27, atmo: '#8fd0ff', lx: -0.3, ly: -1, clouds: 0.5 })}
      <!-- the closest you get: your orbital station, and something coming for it -->
      <g transform="translate(222 110)">${shd(4, 4, 24, 10, 0.25)}<rect x="-26" y="-3" width="52" height="6" fill="${lgu([[0, '#9ab8e0'], [1, '#3a5a8a']], 0, -3, 0, 3)}" filter="${vol(3)}"/><rect x="-5" y="-14" width="10" height="28" fill="#c8d4e4" filter="${vol(4)}"/>${rep(6, k => `<rect x="${-24 + k * 8}" y="-2" width="5" height="4" fill="#2a4a8a"/>`)}<circle r="2" fill="#ffd36b"/></g>
      ${leviathan(30, 100, 0.62, 11)}
      ${pill(222, 136, 'your station')}${pill(90, 136, 'Void Leviathan, 3 km')}
      ${badge('ZOOMED IN (orbit)')}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
  lev_map() {
    return P(() => `${space(331, { nebA: 0.15 })}
      <!-- the system view: a slow silhouette moving through the belt; a ring shows how far it can smell metal -->
      <circle cx="150" cy="100" r="8" fill="${rgu([[0, '#ffffff'], [1, '#ffd03a', 0]], 150, 100, 10)}" filter="${glowF(3, 2)}"/>
      ${[40, 76, 110].map(r => `<circle cx="150" cy="100" r="${r}" fill="none" stroke="#3a4a6a" stroke-width="0.6"/>`).join('')}
      <circle cx="${f1(150 + Math.cos(-2.3) * 40)}" cy="${f1(100 + Math.sin(-2.3) * 40)}" r="4" fill="#4a8ad0"/>
      <circle cx="150" cy="100" r="130" fill="none" stroke="#7a6a5a" stroke-width="6" stroke-dasharray="1 3" opacity="0.6"/>
      <circle cx="244" cy="150" r="40" fill="none" stroke="#ff6a3a" stroke-width="1" stroke-dasharray="3 3"/>
      <g transform="translate(232 150) scale(0.12)">${leviathan(0, 0, 1, 12)}</g>
      ${pill(240, 180, '🐋 Leviathan: it smells metal', '#c8d8ff')}${pill(100, 62, 'your world')}
      ${badge('MAP VIEW (your system)')}`, { bloom: 0.3, vig: 0.15, grain: 0.02 });
  },
});
// ===================================== THE GRAVEMAW =====================================
// a long, many-jointed listening-finger pushed up through the soil, ending in a hooked tip
function mawFinger(x, y, h, lean, s, w = 3.2) {
  seedAt(s); const pts = []; let px = x, py = y, a = -Math.PI / 2 + lean;
  for (let i = 0; i < 6; i++) { pts.push([px, py]); a += rr(-0.35, 0.35) + (i > 3 ? lean * 0.8 : 0); px += Math.cos(a) * h / 6; py += Math.sin(a) * h / 6; }
  pts.push([px, py]);
  const ws = pts.map((_, i) => w * (1 - i / 9) + 0.4);
  return `<path d="${limb(pts, ws)}" fill="${lgu([[0, '#e8dcd0'], [0.6, '#b8a498'], [1, '#6a5048']], x - 4, 0, x + 4, 0)}" filter="${M.flesh(s)}"/>
    ${pts.slice(1, 6).map(([jx, jy], i) => `<ellipse cx="${f1(jx)}" cy="${f1(jy)}" rx="${f1(ws[i + 1] * 0.62)}" ry="${f1(ws[i + 1] * 0.42)}" fill="#a89088" stroke="#5a3a34" stroke-width="0.3"/>`).join('')}
    <path d="M${f1(px)} ${f1(py)} q${f1(4 * Math.sign(lean || 1))} -3 ${f1(3 * Math.sign(lean || 1))} 4" stroke="#2a1a14" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
}
// an eating tentacle: a thick arm of armoured segments, a fringe of small grasping legs down both sides, and at its end
// the maw: an armoured head with jaws opened wide, rows of hooked teeth and two great curved mandibles.
// It grows along a curve from the base p0 (in the ground) to the head p3; w0/w1 = width at the base/near the head.
function mawArm(p0, p1, p2, p3, w0, w1, sd, o = {}) {
  const B = (t, i) => (1 - t) ** 3 * p0[i] + 3 * (1 - t) ** 2 * t * p1[i] + 3 * (1 - t) * t * t * p2[i] + t ** 3 * p3[i];
  const n = o.n || 16, seg = [];
  for (let k = 0; k <= n; k++) { const t = k / n * 0.93; seg.push([B(t, 0), B(t, 1)]); }
  const plate = lgu([[0, '#d4c6b0'], [0.45, '#8a7866'], [1, '#2a201a']], 0, 0, 0, 1);
  let legs = '', plates = '';
  for (let k = 0; k < n; k++) {
    const [x, y] = seg[k], [x2, y2] = seg[k + 1], a = Math.atan2(y2 - y, x2 - x), len = Math.hypot(x2 - x, y2 - y), w = w0 + (w1 - w0) * k / n;
    const nx = -Math.sin(a), ny = Math.cos(a);
    for (const sgn of [-1, 1]) {
      const bx = x + nx * w * 0.45 * sgn, by = y + ny * w * 0.45 * sgn, kx = bx + nx * w * 0.5 * sgn + Math.cos(a) * w * 0.2, ky = by + ny * w * 0.5 * sgn + Math.sin(a) * w * 0.2;
      legs += `<path d="M${f1(bx)} ${f1(by)} L${f1(kx)} ${f1(ky)} L${f1(kx + Math.cos(a) * w * 0.45)} ${f1(ky + Math.sin(a) * w * 0.45)}" stroke="${sgn < 0 ? '#6a5a4c' : '#b8a894'}" stroke-width="${f1(Math.max(0.6, w * 0.09))}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    plates += `<g transform="translate(${f1((x + x2) / 2)} ${f1((y + y2) / 2)}) rotate(${f1(a * 57.3)})"><ellipse rx="${f1(len * 0.78)}" ry="${f1(w / 2)}" fill="${plate}" stroke="#2a201a" stroke-width="${f1(Math.max(0.4, w * 0.04))}"/><path d="M${f1(-len * 0.6)} ${f1(-w * 0.32)} Q0 ${f1(-w * 0.46)} ${f1(len * 0.6)} ${f1(-w * 0.32)}" stroke="#f4ecdc" stroke-width="${f1(Math.max(0.3, w * 0.05))}" fill="none" opacity="0.6"/></g>`;
  }
  // the head at the end, facing along the arm
  const [hx, hy] = [B(1, 0), B(1, 1)], [px, py] = seg[n], ha = Math.atan2(hy - py, hx - px) * 57.3, h = o.head || w1 * 1.9;
  const teeth = (x0, y0, x1, y1, dir, m) => rep(m, k => { const t = (k + 0.5) / m, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return `<path d="M${f1(x - h * 0.035)} ${f1(y)} Q${f1(x + h * 0.02)} ${f1(y + dir * h * 0.12)} ${f1(x + h * 0.05)} ${f1(y + dir * h * 0.16)} L${f1(x + h * 0.035)} ${f1(y)}Z" fill="#f4ecdc"/>`; });
  const head = `<g transform="translate(${f1(hx)} ${f1(hy)}) rotate(${f1(ha)})">
    <path d="M${f1(-h * 0.1)} ${f1(-h * 0.16)} L${f1(h * 0.82)} ${f1(-h * 0.24)} L${f1(h * 0.8)} ${f1(h * 0.34)} L${f1(-h * 0.1)} ${f1(h * 0.2)}Z" fill="${rgu([[0, '#1a0204'], [0.6, '#6a0a14'], [1, '#c02a3a']], 0, 0, h)}"/>
    ${teeth(h * 0.1, -h * 0.09, h * 0.62, -h * 0.13, 1, 4)}${teeth(h * 0.1, h * 0.12, h * 0.6, h * 0.2, -1, 4)}
    <path d="M${f1(-h * 0.5)} ${f1(-h * 0.36)} Q${f1(-h * 0.1)} ${f1(-h * 0.62)} ${f1(h * 0.38)} ${f1(-h * 0.4)} L${f1(h * 0.92)} ${f1(-h * 0.26)} Q${f1(h * 0.5)} ${f1(-h * 0.12)} ${f1(h * 0.1)} ${f1(-h * 0.14)} Q${f1(-h * 0.3)} ${f1(-h * 0.04)} ${f1(-h * 0.5)} ${f1(-h * 0.1)}Z" fill="${plate}" stroke="#2a201a" stroke-width="${f1(h * 0.02)}"/>
    ${teeth(h * 0.2, -h * 0.17, h * 0.88, -h * 0.27, 1, 7)}
    <path d="M${f1(-h * 0.45)} ${f1(h * 0.16)} Q${f1(h * 0.1)} ${f1(h * 0.3)} ${f1(h * 0.5)} ${f1(h * 0.5)} L${f1(h * 0.86)} ${f1(h * 0.42)} Q${f1(h * 0.5)} ${f1(h * 0.24)} ${f1(h * 0.1)} ${f1(h * 0.16)}Z" fill="${plate}" stroke="#2a201a" stroke-width="${f1(h * 0.02)}"/>
    ${teeth(h * 0.2, h * 0.2, h * 0.82, h * 0.4, -1, 6)}
    <path d="${limb([[-h * 0.25, -h * 0.4], [h * 0.4, -h * 0.75], [h * 1.05, -h * 0.55], [h * 1.22, -h * 0.18]], [h * 0.16, h * 0.13, h * 0.08, h * 0.02])}" fill="${lgu([[0, '#d8c8b0'], [1, '#6a5040']], 0, -h * 0.8, 0, 0)}" stroke="#2a201a" stroke-width="${f1(h * 0.015)}"/>
    <path d="${limb([[-h * 0.25, h * 0.36], [h * 0.4, h * 0.78], [h * 1.02, h * 0.68], [h * 1.18, h * 0.32]], [h * 0.16, h * 0.13, h * 0.08, h * 0.02])}" fill="${lgu([[0, '#c8b8a0'], [1, '#5a4030']], 0, 0, 0, h * 0.8)}" stroke="#2a201a" stroke-width="${f1(h * 0.015)}"/>
    ${[[-0.2, -0.44], [-0.08, -0.5], [-0.3, -0.3], [0.04, -0.46]].map(([ex, ey]) => `<circle cx="${f1(ex * h)}" cy="${f1(ey * h)}" r="${f1(h * 0.045)}" fill="${rgu([[0, '#ffffff'], [1, '#a8a89c']], 0.4, 0.4, 0.6)}"/>`).join('')}
    ${rep(3, k => `<path d="M${f1(h * (0.1 + k * 0.18))} ${f1(h * 0.34 + k * h * 0.05)} l${f1(h * 0.06)} ${f1(h * 0.2)} l${f1(h * 0.1)} ${f1(h * 0.02)}" stroke="#a89480" stroke-width="${f1(h * 0.035)}" fill="none" stroke-linecap="round"/>`)}
  </g>`;
  return `<g filter="${M.chitin(sd)}">${legs}${plates}</g>${head}`;
}
Object.assign(PIC, {
  maw_them() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#08070a'], [0.55, '#16121a'], [1, '#060504']], 0, 0, 0, 200)}"/>
      <!-- night and drizzle at a mine; one broken lamp -->
      <circle cx="40" cy="26" r="120" fill="${rgu([[0, '#ffd8a0', 0.25], [1, '#ffd8a0', 0]], 40, 26, 120)}"/>
      <path d="M40 0 V20" stroke="#2a2420" stroke-width="2"/><circle cx="40" cy="24" r="4" fill="#fff0c0" filter="${glowF(3, 2)}"/>
      <g opacity="0.7" filter="${bl(0.8)}"><path d="M226 150 L246 70 L266 150 M232 124 h28 M238 98 h16" stroke="#3a3430" stroke-width="3" fill="none"/><circle cx="246" cy="70" r="5" fill="#3a3430"/></g>
      <!-- a second eating tentacle further off, rising out of the dark -->
      <g opacity="0.55" filter="${bl(1)}">${mawArm([212, 190], [206, 140], [176, 112], [178, 90], 12, 9, 7, { n: 12 })}</g>
      <!-- listening-fingers all round: pale, jointed, pushed up through the soil; they felt the hauler's wheels -->
      ${[[14, 186, 56, -0.25, 1], [30, 196, 40, 0.3, 2], [286, 190, 50, 0.3, 3], [272, 196, 34, -0.4, 4], [130, 196, 30, -0.1, 5], [196, 194, 44, 0.2, 6], [60, 190, 46, -0.35, 8]].map(([x, y, h, l, sd]) => mawFinger(x, y, h, l, sd, 3)).join('')}
      <!-- the ground torn open where it burst out -->
      <ellipse cx="96" cy="184" rx="44" ry="12" fill="#050302"/>
      <!-- the eating tentacle: it burst up under the road and is coming down on the hauler -->
      ${mawArm([96, 196], [70, 110], [130, 22], [200, 92], 34, 24, 12, { n: 18, head: 58 })}
      <!-- what it is reaching for -->
      <g transform="translate(250 172) rotate(-8)">${shd(0, 8, 20, 3, 0.5)}<rect x="-18" y="-9" width="34" height="14" rx="2" fill="${lgu([[0, '#a8885a'], [1, '#4a3418']], 0, -9, 0, 5)}" filter="${vol(3)}"/><circle cx="-11" cy="5" r="5" fill="#1a1410"/><circle cx="9" cy="5" r="5" fill="#1a1410"/><rect x="-14" y="-15" width="12" height="7" fill="#7a6a52"/></g>
      ${terrain('M0 200 L0 186 Q30 176 52 190 Q74 174 120 188 Q150 180 176 192 Q232 182 260 194 Q280 184 300 186 V200Z', ['#0e0a08', '#1e1612', '#2e221a', '#3e3024'], { seed: 31, f: [0.08, 0.12] })}
      ${(() => { seedAt(11); return rep(26, () => { const x = rr(60, 150), y = rr(120, 190), r = rr(1.4, 3.6); return `<path d="M${f1(x - r)} ${f1(y)} l${f1(r * 0.8)} ${f1(-r)} l${f1(r)} ${f1(r * 0.3)} l${f1(-r * 0.4)} ${f1(r)}z" fill="#2a201a"/>`; }); })()}
      ${(() => { seedAt(8); return rep(110, () => { const x = rr(0, 300), y = rr(0, 200); return `<path d="M${f1(x)} ${f1(y)} l-1.5 6" stroke="#c8c0b8" stroke-width="0.4" opacity="0.35"/>`; }); })()}
      ${cap('you never see its body · you see the fingers, then a maw on a tentacle', '#e8d0b0')}`, { bloom: 0.45, vig: 0.65 });
  },
  maw_home() {
    return P(() => `<rect width="300" height="200" fill="#0a0806"/>
      <!-- cut-away: the fingers reach up from the body below, like roots in reverse; a settlement unaware above -->
      <rect width="300" height="40" fill="${lgu([[0, '#1a2a4a'], [1, '#4a5a6a']], 0, 0, 0, 40)}"/>
      ${terrain('M0 40 H300 V200 H0Z', ['#120c08', '#22180e', '#322416', '#40301e'], { seed: 33, f: [0.03, 0.08] })}
      ${rep(5, k => `<path d="M0 ${60 + k * 28} Q150 ${54 + k * 28 + (k % 2) * 8} 300 ${62 + k * 28}" stroke="#0a0604" stroke-width="0.8" fill="none" opacity="0.6"/>`)}
      ${[[40, 30], [70, 26], [200, 32], [240, 28]].map(([x, y]) => `<rect x="${x - 8}" y="${y}" width="16" height="10" fill="#c8b098"/><path d="M${x - 10} ${y} l10 -8 l10 8z" fill="#8a3a2a"/><rect x="${x - 2}" y="${y + 3}" width="4" height="4" fill="#ffd080"/>`).join('')}
      <!-- tunnels everywhere -->
      ${(() => { seedAt(5); return rep(8, () => { const x = rr(0, 300), y = rr(60, 190); return `<path d="M${f1(x)} ${f1(y)} q${f1(rr(-40, 40))} ${f1(rr(-20, 20))} ${f1(rr(-80, 80))} ${f1(rr(-20, 20))}" stroke="#050302" stroke-width="${f1(rr(4, 9))}" fill="none" stroke-linecap="round"/>`; }); })()}
      <!-- the body below, and its fingers rising to just under the houses -->
      <ellipse cx="150" cy="168" rx="70" ry="24" fill="${rgu([[0, '#e8dcd0', 0.9], [1, '#8a6a60', 0.9]], 150, 160, 70)}" filter="${M.wet(4)}"/>
      <g opacity="0.5" filter="${bl(2)}"><ellipse cx="130" cy="170" rx="16" ry="8" fill="#4a1a1a"/><ellipse cx="176" cy="166" rx="12" ry="9" fill="#3a1418"/></g>
      ${[[96, 150, 104, -0.5], [120, 146, 100, -0.25], [150, 144, 100, 0], [180, 146, 100, 0.25], [206, 150, 104, 0.45], [70, 160, 90, -0.7], [236, 160, 90, 0.7]].map(([x, y, h, l], i) => mawFinger(x, y, h, l, i + 10, 2.4)).join('')}
      <!-- its eating tentacles, coiled up under the ground, ready -->
      ${mawArm([118, 166], [80, 140], [70, 100], [100, 84], 13, 9, 21, { n: 12, head: 20 })}${mawArm([188, 164], [236, 150], [232, 104], [204, 92], 13, 9, 22, { n: 12, head: 20 })}
      <!-- egg sacs on its flank -->
      ${[[90, 176], [100, 184], [212, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${rgu([[0, '#fff8e0', 0.9], [1, '#c8b080', 0.7]], x - 1, y - 1, 5)}"/><circle cx="${x}" cy="${y}" r="1.6" fill="#5a3a20" opacity="0.6"/>`).join('')}
      ${cap('below: its body, its listening-fingers, and its eating tentacles, coiled', '#e8d0b0')}`, { bloom: 0.4, vig: 0.6 });
  },
  maw_tech() {
    return P(() => `<rect width="300" height="200" fill="#0a0806"/>
      ${terrain('M0 60 H300 V200 H0Z', ['#120c08', '#22180e', '#322416'], { seed: 35, f: [0.03, 0.08] })}
      <rect width="300" height="60" fill="${lgu([[0, '#2a2a3a'], [1, '#4a4a4a']], 0, 0, 0, 60)}"/>
      <!-- how it hunts: footsteps, wheels and drills send ripples down; the nearest finger twitches; it rises under that spot -->
      <g transform="translate(90 52)"><rect x="-14" y="-10" width="28" height="12" fill="#8a6a3a" filter="${vol(3)}"/><circle cx="-8" cy="2" r="4" fill="#1a1410"/><circle cx="8" cy="2" r="4" fill="#1a1410"/></g>
      <g transform="translate(220 50)"><path d="M-8 6 l8 -30 l8 30z" fill="#6a7078" filter="${vol(4)}"/><path d="M0 6 v20" stroke="#9aa2ae" stroke-width="3"/></g>
      ${[[90, 60], [220, 66]].map(([x, y]) => rep(5, k => `<path d="M${x - 20 - k * 16} ${y + 6 + k * 14} Q${x} ${y + 16 + k * 18} ${x + 20 + k * 16} ${y + 6 + k * 14}" stroke="#ffd080" stroke-width="${1.2 - k * 0.18}" fill="none" opacity="${0.8 - k * 0.14}"/>`)).join('')}
      ${mawFinger(150, 150, 70, -0.1, 3, 2.6)}${mawFinger(220, 160, 80, 0.05, 4, 2.6)}
      ${mawArm([150, 200], [170, 160], [200, 150], [212, 118], 12, 9, 24, { n: 12, head: 19 })}
      <circle cx="220" cy="84" r="10" fill="${rgu([[0, '#ff3a2a', 0.6], [1, '#ff3a2a', 0]], 220, 84, 10)}"/>
      ${T(232, 92, 'twitch', '#ff9a8a', 8)}
      ${cap('quiet places are safe; busy mines are not', '#ffe0a0')}`, { bloom: 0.5, vig: 0.5 });
  },
  maw_ground() {
    return P(() => `${ground(['#7a6a52', '#6e5e48', '#86765c'], 20, 111)}
      <!-- the warning signs, from above: pale "fingers" pushed up through the ground in a ring round a busy mine -->
      ${shd(152, 104, 20, 8, 0.45)}<rect x="134" y="80" width="32" height="22" fill="${lgu([[0, '#9aa2ae'], [1, '#3a3e46']], 0, 80, 0, 102)}" filter="${vol(3)}"/><path d="M140 80 l10 -14 l10 14" stroke="#5a6270" stroke-width="2" fill="none"/><circle cx="150" cy="92" r="4" fill="#1a1410"/>
      ${rep(14, k => { const a = k / 14 * 6.28, x = 150 + Math.cos(a) * 58, y = 92 + Math.sin(a) * 44; return `${shd(x + 3, y + 2, 3, 1.5, 0.4)}<path d="M${f1(x)} ${f1(y)} q${f1(Math.cos(a) * 3)} -6 ${f1(Math.cos(a) * 2)} -10" stroke="#e8dcd0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M${f1(x + Math.cos(a) * 2)} ${f1(y - 10)} q2 -1 2 2" stroke="#3a2a24" stroke-width="0.8" fill="none"/>`; })}
      <!-- cracks spreading under the mine: it is coming up -->
      <path d="M150 104 l-8 18 l6 10 l-10 16 M150 104 l12 14 l-4 12 M150 104 l-20 6 l-10 -6" stroke="#2a1a10" stroke-width="1.4" fill="none"/>
      <!-- an eating tentacle that came up through a field: a maw on a many-legged arm -->
      ${mawArm([40, 176], [60, 150], [90, 170], [116, 150], 11, 8, 23, { n: 12, head: 17 })}
      <!-- and where it has been: a crater with drag marks -->
      <ellipse cx="50" cy="150" rx="22" ry="16" fill="${rgu([[0, '#0a0604'], [0.7, '#2a1e14'], [1, '#5a4a36']], 50, 150, 22)}"/>
      <path d="M68 150 Q100 152 130 160 M66 156 Q96 160 126 168" stroke="#4a3a28" stroke-width="2" fill="none"/>
      ${call(206, 92, 250, 70, 'listening-fingers')}${call(150, 80, 150, 34, 'your mine')}${call(50, 142, 80, 182, 'where a hauler was')}${call(116, 150, 150, 186, 'eating tentacle')}
      ${badge('ZOOMED IN')}`, { bloom: 0.25, vig: 0.25, grain: 0.03 });
  },
  maw_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 2); return v > 0.75 ? '#86765c' : v > 0.4 ? '#7a6a52' : '#6e5e48'; })}${mapRelief(6, 0.3)}
      <!-- on the map: tremor rings where it moves, which you only see if you have seismographs -->
      <rect x="140" y="58" width="10" height="10" fill="#3a3e46" stroke="#c8d0dc"/>
      ${[10, 22, 34].map((r, k) => `<circle cx="96" cy="110" r="${r}" fill="none" stroke="#ff6a4a" stroke-width="${1.6 - k * 0.4}" opacity="${0.9 - k * 0.25}" stroke-dasharray="${k ? '3 3' : 'none'}"/>`).join('')}
      <path d="M200 160 Q150 140 108 118" stroke="#3a2a1a" stroke-width="2" stroke-dasharray="2 3" fill="none"/><circle cx="200" cy="160" r="5" fill="#2a1a10"/>
      ${pill(144, 50, 'your mine')}${pill(96, 154, '〰 tremor: it is moving', '#ffc8b8')}${pill(206, 182, 'it was here')}
      ${badge('MAP VIEW')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
});
// ===================================== THE BLOOM =====================================
const bloomFilm = (d, s) => `<path d="${d}" fill="#fff" filter="${tex(['#3a0408', '#6a0a14', '#a8182a', '#d8304a', '#ff6a7a'], { f: [0.06, 0.08], seed: s, k: 1.8 })}"/><path d="${d}" fill="#fff" filter="${cloud('#ffb0b8', { f: 0.4, seed: s + 2, k: 4, mid: 0.65, oct: 2 })}" opacity="0.4"/>`;
// a clump of fruiting stalks, each topped with a glowing bulb full of spores
function bulbStalks(x, y, n, h, sd) {
  seedAt(sd); let o = '';
  for (let k = 0; k < n; k++) {
    const dx = rr(-1, 1) * h * 0.4, hh = h * rr(0.6, 1), tx = x + dx + rr(-6, 6), ty = y - hh, r = h * rr(0.08, 0.12);
    o += `<path d="${limb([[x + rr(-4, 4), y], [x + dx * 0.4, y - hh * 0.5], [tx, ty + r]], [h * 0.09, h * 0.06, h * 0.04])}" fill="${lgu([[0, '#e8404a'], [1, '#5a0814']], x - 5, 0, x + 5, 0)}" filter="${M.wet(sd + k)}"/>
      <circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(r * 2.6)}" fill="${rgu([[0, '#ff6a8a', 0.5], [1, '#ff6a8a', 0]], tx, ty, r * 2.6)}"/>
      <circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(r)}" fill="${rgu([[0, '#ffe0ea'], [0.4, '#ff4a6a'], [1, '#8a0a24']], tx - r * 0.3, ty - r * 0.3, r * 1.1)}" filter="${glowF(r * 0.4, 1.4)}"/>`;
  }
  return o;
}
function sporeTower(x, y, h, s) {
  return `${shd(x + 4, y, 10, 3, 0.5)}<path d="${limb([[x, y], [x + 2, y - h * 0.5], [x - 2, y - h]], [12, 7, 9])}" fill="${lgu([[0, '#c82a3a'], [1, '#4a0610']], x - 6, 0, x + 6, 0)}" filter="${M.wet(s)}"/>
    <ellipse cx="${x - 2}" cy="${y - h}" rx="8" ry="6" fill="${rgu([[0, '#ff9aa8'], [1, '#8a1020']], x - 4, y - h - 2, 8)}" filter="${M.wet(s + 1)}"/>
    <rect x="${x - 30}" y="${y - h - 50}" width="60" height="50" fill="#fff" filter="${cloud('#ff8a9a', { f: [0.08, 0.05], seed: s, k: 2.4, mid: 0.55 })}" opacity="0.55"/>`;
}
Object.assign(PIC, {
  bloom_them() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#4a2a2a'], [0.5, '#a86a5a'], [1, '#3a1a14']], 0, 0, 0, 200)}"/>
      <rect width="300" height="120" fill="#fff" filter="${cloud('#ffb0a0', { f: [0.01, 0.03], seed: 4, k: 2, mid: 0.5 })}" opacity="0.5"/>
      <!-- the bloom: one organism made of countless cells, a living film that dissolves anything alive and spreads -->
      ${terrain('M0 110 Q150 100 300 112 V200 H0Z', ['#3a4a1a', '#5a6a2a', '#8a8a3a', '#c8b05a'], { seed: 41, f: [0.04, 0.12] })}
      ${rep(30, k => `<path d="M${k * 10} 112 v-6" stroke="#c8b05a" stroke-width="1"/>`)}
      ${bloomFilm('M0 200 L0 130 Q40 120 70 134 Q110 114 150 132 Q200 120 240 138 Q270 128 300 140 V200Z', 5)}
      ${(() => { seedAt(9); return rep(40, () => { const x = rr(0, 300), y = rr(124, 140); return `<path d="M${f1(x)} ${f1(y)} q${f1(rr(-6, 6))} ${f1(-rr(4, 12))} ${f1(rr(-10, 10))} ${f1(-rr(8, 18))}" stroke="#c82a3a" stroke-width="${f1(rr(0.6, 1.6))}" fill="none"/>`; }); })()}
      <!-- fruiting towers that throw spores into the wind -->
      ${sporeTower(70, 170, 80, 3)}${sporeTower(260, 160, 44, 7)}${bulbStalks(180, 186, 6, 90, 40)}${bulbStalks(118, 176, 4, 50, 50)}${bulbStalks(30, 190, 3, 40, 60)}
      <!-- what's left of a farm -->
      <g transform="translate(130 110)"><rect x="0" y="-16" width="28" height="18" fill="#8a7a6a" filter="${vol(3)}"/><path d="M-2 -16 l16 -10 l16 10z" fill="#5a2a1a"/><rect x="8" y="-10" width="6" height="12" fill="#1a1010"/></g>
      ${bloomFilm('M126 112 Q140 100 160 112 L160 104 Q148 96 130 104Z', 9)}
      ${motes(120, 11, '#ff9aa8', [0, 0, 300, 160], 0.9)}
      ${cap('it covers fields, forests, towns · and keeps going', '#ffd0c0')}`, { bloom: 0.55 });
  },
  bloom_home() {
    return P(() => `${space(211, { neb: '#5a1a2a' })}
      <!-- a world it has finished with: red from pole to pole, a haze of spores in its sky -->
      ${planet(150, 110, 80, { pal: PL.red, f: 3, seed: 13, atmo: '#ff6a7a', lx: -0.6, ly: -0.5, clouds: 0.35 })}
      <circle cx="150" cy="110" r="90" fill="none" stroke="#ff8a9a" stroke-width="8" opacity="0.2" filter="${bl(4)}"/>
      ${cap('a world it has finished with', '#ffd0c0')}`, { bloom: 0.6 });
  },
  bloom_tech() {
    return P(() => `${space(221, { neb: '#3a1a2a' })}
      <!-- how it travels: spores on meteorites; or stowed away on your own rockets -->
      <g transform="translate(90 80) rotate(30)"><path d="M-20 0 L-80 -6 L-80 6Z" fill="#ffb060" opacity="0.6" filter="${blU(2)}"/><path d="${cr([[-16, -6], [-4, -16], [14, -12], [20, 2], [10, 14], [-10, 12]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.1, seed: 3 })}"/>${bloomFilm(cr([[-6, -8], [6, -10], [14, 0], [4, 10], [-8, 6]], true), 13)}</g>
      <g transform="translate(220 120) rotate(-40)"><path d="M-6 -24 Q0 -34 6 -24 V18 H-6Z" fill="${lgu([[0, '#ffffff'], [1, '#8a98b0']], -6, 0, 6, 0)}" filter="${vol(3)}"/><path d="M-6 18 l-6 8 h24 l-6 -8" fill="#c8302a"/><path d="M0 26 v24" stroke="#ffb060" stroke-width="5" filter="${glowF(3, 2)}"/>${bloomFilm('M-6 -4 Q0 -10 6 -2 V8 Q0 12 -6 6Z', 17)}</g>
      ${pill(220, 168, 'your rocket: infected', '#ffd0c0')}
      ${cap('spores ride meteorites, or your own rockets', '#ffd0c0')}`, { bloom: 0.6 });
  },
  bloom_ground() {
    return P(() => `${ground(['#6f9a52', '#679249', '#76a258'], 20, 121)}
      <!-- your wheat field half eaten -->
      <rect x="200" y="10" width="90" height="56" fill="#c8b05a" filter="${vol(3)}"/>${rep(18, k => `<path d="M${204 + k * 5} 12 v52" stroke="#a8903a" stroke-width="0.8"/>`)}
      <!-- the edge of the film creeping over a field: tendrils first, then the red -->
      ${bloomFilm('M0 0 H160 Q190 40 170 80 Q200 120 180 160 Q190 190 160 200 H0Z', 21)}
      ${bloomFilm('M200 10 H236 Q226 30 232 50 Q216 60 200 66Z', 23)}
      ${(() => { seedAt(4); return rep(50, () => { const y = rr(0, 200), x0 = 170 + Math.sin(y * 0.05) * 14; return `<path d="M${f1(x0)} ${f1(y)} q${f1(rr(4, 10))} ${f1(rr(-4, 4))} ${f1(rr(8, 22))} ${f1(rr(-6, 6))}" stroke="#a8182a" stroke-width="${f1(rr(0.5, 1.4))}" fill="none"/>`; }); })()}
      <!-- fruiting tower -->
      ${shd(80, 84, 12, 5, 0.5)}<circle cx="74" cy="76" r="9" fill="${rgu([[0, '#ff9aa8'], [1, '#6a0a14']], 72, 74, 10)}" filter="${vol(5)}"/><circle cx="74" cy="76" r="20" fill="${rgu([[0, '#ff8a9a', 0.35], [1, '#ff8a9a', 0]], 74, 76, 20)}"/>
      ${[[110, 40], [124, 54], [100, 62], [130, 30], [36, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${rgu([[0, '#ff6a8a', 0.4], [1, '#ff6a8a', 0]], x, y, 8)}"/><circle cx="${x}" cy="${y}" r="3.4" fill="${rgu([[0, '#ffe0ea'], [0.4, '#ff4a6a'], [1, '#8a0a24']], x - 1, y - 1, 3.6)}" filter="${glowF(1.4, 1.4)}"/>`).join('')}
      <!-- fire: your firebreak -->
      <path d="M250 100 V200" stroke="#2a1a10" stroke-width="12"/>${rep(8, k => `<path d="M${246 + (k % 3) * 4} ${110 + k * 11} q2 -6 0 -10 q4 4 2 10z" fill="#ffb03a" filter="${glowF(2, 2)}"/>`)}
      ${call(74, 68, 50, 36, 'Fruiting tower')}${call(178, 120, 120, 182, 'the edge: tendrils')}${call(250, 36, 254, 82, 'your field')}${call(256, 140, 240, 182, 'a firebreak holds it')}
      ${badge('ZOOMED IN')}`, { bloom: 0.3, vig: 0.2, grain: 0.03 });
  },
  bloom_map() {
    return P(() => `${pixels((x, y) => { const v = vn(x, y, 1); return v > 0.75 ? '#7fae62' : v > 0.4 ? '#76a258' : '#6a944e'; })}${mapRelief(8, 0.3)}
      ${pixels((x, y) => (blob(x, y, 90, 100, 80, 70, 0.4, 5) ? (vn(x, y, 3) > 0.5 ? '#a8182a' : '#c82a3a') : blob(x, y, 240, 76, 18, 14, 0.4, 7) ? '#c82a3a' : null))}
      ${pill(90, 100, '☣ the Bloom', '#ffd0c0')}${pill(240, 104, 'a new patch (spores)')}
      ${badge('MAP VIEW')}`, { bloom: 0, vig: 0.15, grain: 0 });
  },
  bloom_space() {
    return P(() => `${space(341, { nebA: 0.2 })}
      ${planet(150, 280, 160, { pal: ['#3a0408', '#6a0a14', '#4a6a3a', '#a8182a', '#5a7a44', '#d8304a'], f: 3, seed: 29, atmo: '#ff8a9a', lx: -0.4, ly: -1, clouds: 0.4 })}
      <!-- one of your rockets leaving, carrying it -->
      <g transform="translate(200 70) rotate(30)"><path d="M-4 -16 Q0 -22 4 -16 V12 H-4Z" fill="#e8eef4" filter="${vol(3)}"/><path d="M0 12 v20" stroke="#ffb060" stroke-width="4" filter="${glowF(2.5, 2)}"/><circle cy="-2" r="3" fill="#c82a3a"/></g>
      <rect y="110" width="300" height="20" fill="#ff8a9a" opacity="0.15" filter="${bl(4)}"/>
      ${pill(205, 44, 'your rocket: infected', '#ffd0c0')}${pill(150, 108, 'spore haze')}
      ${badge('IN SPACE')}`, { bloom: 0.45, vig: 0.2, grain: 0.02 });
  },
});
// ===================================== IN-GAME VIEWS, ROUND 5 =====================================
// Round 5 (2026-11-30): every "zoomed in" view redrawn after the owner's Gemini references: still seen from straight
// above (owner), but solid: long cast shadows down-right that show height, contact shadows, lit tops with a bright
// rim, glowing parts that light the ground round them, richer ground. These replace the earlier *_ground pictures.

// the sun is up and to the left: a thing h tall throws its shadow this far down-right
const SHX = 0.62, SHY = 0.78;
// the shadow of a shape lifted h above the ground
const cast = (d, h, a = 0.5, b = 1.1) => `<path d="${d}" fill="#000" opacity="${a}" transform="translate(${f1(h * SHX)} ${f1(h * SHY)})" filter="${bl(b)}"/>`;
// the long shadow of a tall, thin thing standing at (x, y): a spire, a mast, a pole
const spireShd = (x, y, w, h, a = 0.5) => { const l = Math.hypot(SHX, SHY), px = -SHY / l * w, py = SHX / l * w; return `<path d="M${f1(x + px)} ${f1(y + py)} L${f1(x + h * SHX)} ${f1(y + h * SHY)} L${f1(x - px)} ${f1(y - py)}z" fill="#000" opacity="${a}" filter="${bl(1)}"/>`; };
// a dark ring where a thing meets the ground
const ao = (x, y, rx, ry = rx, a = 0.55) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx * 1.12)}" ry="${f1(ry * 1.12)}" fill="#000" opacity="${a}" filter="${bl(Math.max(1, rx * 0.18))}"/>`;
// light given off: brightens what is round it
const glow = (x, y, r, col, a = 0.8) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rgu([[0, col, a], [0.35, col, a * 0.45], [1, col, 0]], x, y, r)}" style="mix-blend-mode:screen"/>`;
// a round top seen from above (a dome, a cap, a ball): lit top-left, dark rim, a shine
const dome = (x, y, r, c, o = {}) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rgu([[0, c[0]], [0.45, c[1]], [1, c[2]]], x - r * 0.38, y - r * 0.42, r * 1.45)}" ${o.f ? `filter="${o.f}"` : ''}/>
  <circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r - 0.3)}" fill="none" stroke="${o.rim || '#000'}" stroke-width="${o.rw || 0.8}" opacity="${o.ra || 0.45}"/>
  ${o.shine === false ? '' : `<ellipse cx="${f1(x - r * 0.38)}" cy="${f1(y - r * 0.42)}" rx="${f1(r * 0.28)}" ry="${f1(r * 0.17)}" fill="#fff" opacity="${o.sh || 0.55}" transform="rotate(-35 ${f1(x - r * 0.38)} ${f1(y - r * 0.42)})" filter="${bl(Math.max(0.6, r * 0.08))}"/>`}`;
// a box seen from above, a little of its south face showing (so it reads as solid)
const box = (x, y, w, d, h, top, side, o = {}) => `${cast(`M${x} ${y}h${w}v${d}h${-w}z`, h, o.sa || 0.5)}
  <rect x="${x}" y="${f1(y + d - 0.2)}" width="${w}" height="${f1(Math.min(3, h * 0.18) + 0.2)}" fill="${side}"/>
  <rect x="${x}" y="${y}" width="${w}" height="${d}" fill="${top}" ${o.f ? `filter="${o.f}"` : ''}/>
  <path d="M${x} ${f1(y + d)}V${y}H${x + w}" stroke="#fff" stroke-width="0.6" fill="none" opacity="${o.hl || 0.35}"/>`;
// a glowing crack in the ground (lava, light, acid)
const crackGlow = (d, col, core = '#fff6c0', w = 3) => `<path d="${d}" stroke="${col}" stroke-width="${w * 4}" fill="none" opacity="0.35" filter="${bl(w * 1.4)}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="${glowF(1.5, 1.6)}"/><path d="${d}" stroke="${core}" stroke-width="${w * 0.35}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
// a cluster of crystals seen from above: shards pointing out, a light and a dark face each
function crystals(x, y, n, s, sd, c = ['#dff6ff', '#5ac8f0', '#155a8a']) {
  seedAt(sd); let o = glow(x, y, s * 2.2, c[1], 0.45);
  for (let k = 0; k < n; k++) {
    const a = rr(0, 6.28), l = s * rr(0.7, 1.4), w = s * rr(0.22, 0.34), bx = x + Math.cos(a) * s * 0.2, by = y + Math.sin(a) * s * 0.2;
    const tx = bx + Math.cos(a) * l, ty = by + Math.sin(a) * l, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    o += `<path d="M${f1(bx + nx)} ${f1(by + ny)}L${f1(tx + SHX * l * 0.5)} ${f1(ty + SHY * l * 0.5)}L${f1(bx - nx)} ${f1(by - ny)}z" fill="#000" opacity="0.3" filter="${bl(0.8)}"/>
      <path d="M${f1(bx + nx)} ${f1(by + ny)}L${f1(tx)} ${f1(ty)}L${f1(bx)} ${f1(by)}z" fill="${c[0]}"/><path d="M${f1(bx - nx)} ${f1(by - ny)}L${f1(tx)} ${f1(ty)}L${f1(bx)} ${f1(by)}z" fill="${c[2]}"/>
      <path d="M${f1(bx)} ${f1(by)}L${f1(tx)} ${f1(ty)}" stroke="${c[1]}" stroke-width="0.5"/>`;
  }
  return o;
}
// rings of light spreading out
const ringsOut = (x, y, r0, n, step, col, a = 0.8, w = 0.9, ry = 1) => rep(n, k => `<ellipse cx="${x}" cy="${y}" rx="${f1(r0 + k * step)}" ry="${f1((r0 + k * step) * ry)}" fill="none" stroke="${col}" stroke-width="${f1(w * (1 - k / (n + 1)))}" opacity="${f1(a * (1 - k / (n + 0.5)))}"/>`);
// a branching web of threads (mycelium, roots, cracks)
function web(x, y, a, len, depth, sd, col, w) {
  seedAt(sd); let o = '';
  const grow = (x, y, a, len, d, w) => {
    if (d <= 0 || len < 3) return;
    const pts = [[x, y]]; let px = x, py = y, aa = a;
    for (let i = 0; i < 4; i++) { aa += rr(-0.4, 0.4); px += Math.cos(aa) * len / 4; py += Math.sin(aa) * len / 4; pts.push([px, py]); }
    o += `<path d="${cr(pts)}" stroke="${col}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round"/>`;
    const nb = rnd() < 0.7 ? 2 : 3;
    for (let b = 0; b < nb; b++) grow(px, py, aa + rr(-0.9, 0.9), len * rr(0.55, 0.8), d - 1, w * 0.7);
  };
  grow(x, y, a, len, depth, w);
  return o;
}
// grass seen from above: tiles, texture, clumps and a few darker bushes
const grass = (sd, o = {}) => `${ground(o.pal || ['#4f8a3a', '#5a9642', '#4a8236', '#63a048'], 20, sd, { tp: ['#ffffff', '#d4dcc4', '#9fb08a'], ta: 0.55, ra: 0.45, ...o })}
  <rect width="300" height="200" fill="#fff" filter="${cloud('#2c5a20', { f: 0.05, seed: sd + 3, k: 4, mid: 0.6, oct: 3 })}" opacity="0.45"/>
  <rect width="300" height="200" fill="#fff" filter="${cloud('#b8dc7a', { f: [0.3, 0.12], seed: sd + 4, k: 5, mid: 0.7, oct: 2 })}" opacity="0.3"/>`;
// a rock seen from above
const rock = (x, y, r, sd, c = ['#c8c0b4', '#8a8278', '#4a443e']) => { seedAt(sd); const pts = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * 6.28, rr2 = r * rr(0.75, 1.15); return [x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.85]; }); const d = cr(pts, true); return `${cast(d, r * 0.8, 0.45)}<path d="${d}" fill="${rgu([[0, c[0]], [0.5, c[1]], [1, c[2]]], x - r * 0.4, y - r * 0.4, r * 1.6)}" filter="${M.rock(sd)}"/>`; };
// a little figure seen from above, for crowds (a dot with a shadow)
const dot = (x, y, r, c, a = 0.5) => `<ellipse cx="${f1(x + r * 0.7)}" cy="${f1(y + r * 0.9)}" rx="${f1(r)}" ry="${f1(r * 0.7)}" fill="#000" opacity="${a}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"/>`;

Object.assign(PIC, {
  // ---------------------------------------------------------------- the Vel'Shari
  velshari_ground() {
    return P(() => {
      const coast = y => 196 + Math.sin(y * 0.045) * 10 + Math.sin(y * 0.13) * 3;
      const coastD = `M${f1(coast(0))} 0` + rep(20, k => `L${f1(coast(k * 10 + 10))} ${k * 10 + 10}`) + 'L300 200L300 0Z';
      const sandD = `M${f1(coast(0) - 22)} 0` + rep(20, k => `L${f1(coast(k * 10 + 10) - 22 + Math.sin(k) * 4)} ${k * 10 + 10}`) + 'L300 200L300 0Z';
      // the bazaar dome: gores of gold silk and royal-blue tiles meeting at a crystal heart
      const gx = 70, gy = 82, gr = 33;
      const gores = rep(16, k => { const a0 = k / 16 * 6.283, a1 = (k + 1) / 16 * 6.283; return `<path d="M${gx} ${gy}L${f1(gx + Math.cos(a0) * gr)} ${f1(gy + Math.sin(a0) * gr)}A${gr} ${gr} 0 0 1 ${f1(gx + Math.cos(a1) * gr)} ${f1(gy + Math.sin(a1) * gr)}z" fill="${k % 2 ? '#2a4cb8' : '#e8b84c'}"/>`; });
      return `${grass(5)}
      <path d="${sandD}" fill="#fff" filter="${tex(['#f1e2b4', '#e2cc92', '#c9ad72'], { f: 0.12, seed: 4, k: 1.4 })}"/>
      <path d="${coastD}" fill="#2b6aa0"/>${`<g clip-path="url(#vsSea)">${water(150, 0, 150, 200, 9, ['#0e3a6a', '#1d5f9a', '#3b88c4'])}</g>`}
      ${(def(`<clipPath id="vsSea"><path d="${coastD}"/></clipPath>`), '')}
      <path d="M${f1(coast(0))} 0${rep(20, k => `L${f1(coast(k * 10 + 10))} ${k * 10 + 10}`)}" stroke="#eaf6ff" stroke-width="3" fill="none" opacity="0.7" filter="${bl(1.2)}"/>
      ${rock(176, 168, 7, 3)}${rock(186, 178, 5, 4)}${rock(20, 182, 8, 5)}${rock(180, 20, 6, 6)}
      <!-- paving round the bazaar -->
      <circle cx="${gx}" cy="${gy}" r="46" fill="#fff" filter="${tex(['#e8dcc0', '#c8b48e', '#8a7656'], { f: 0.5, seed: 8, k: 1.2 })}" opacity="0.9"/>
      <circle cx="${gx}" cy="${gy}" r="46" fill="none" stroke="#7a6440" stroke-width="1.2"/>${rep(24, k => { const a = k / 24 * 6.283; return `<path d="M${f1(gx + Math.cos(a) * 34)} ${f1(gy + Math.sin(a) * 34)}L${f1(gx + Math.cos(a) * 46)} ${f1(gy + Math.sin(a) * 46)}" stroke="#8a7656" stroke-width="0.4"/>`; })}
      <!-- the dome itself: its shadow says how tall it is -->
      ${cast(`M${gx - gr} ${gy}a${gr} ${gr} 0 1 0 ${gr * 2} 0a${gr} ${gr} 0 1 0 ${-gr * 2} 0`, 20, 0.5, 2.5)}
      ${rep(8, k => { const a = k / 8 * 6.283 + 0.2; return `${dome(gx + Math.cos(a) * (gr + 3), gy + Math.sin(a) * (gr + 3), 4.2, ['#fff2c0', '#d8a848', '#6a4414'])}`; })}
      <g>${gores}</g>
      <circle cx="${gx}" cy="${gy}" r="${gr}" fill="${rgu([[0, '#fff', 0.5], [0.4, '#fff', 0.05], [0.8, '#000', 0.15], [1, '#000', 0.55]], gx - 12, gy - 14, gr * 1.5)}"/>
      ${rep(16, k => { const a = k / 16 * 6.283; return `<path d="M${f1(gx + Math.cos(a) * 9)} ${f1(gy + Math.sin(a) * 9)}L${f1(gx + Math.cos(a) * gr)} ${f1(gy + Math.sin(a) * gr)}" stroke="#ffe8a0" stroke-width="0.6" opacity="0.8"/>`; })}
      <circle cx="${gx}" cy="${gy}" r="${gr}" fill="none" stroke="#5a3a10" stroke-width="1.6"/><circle cx="${gx}" cy="${gy}" r="${gr - 2}" fill="none" stroke="#ffe08a" stroke-width="0.7" opacity="0.8"/>
      <circle cx="${gx}" cy="${gy}" r="10" fill="#d8a848" stroke="#6a4414" stroke-width="0.8"/>
      ${glow(gx, gy, 30, '#38e8ff', 0.75)}<path d="M${gx} ${gy - 8}l6 8l-6 8l-6 -8z" fill="${lgu([[0, '#f4ffff'], [0.5, '#7aeaff'], [1, '#1a8ab8']], 0, gy - 8, 0, gy + 8)}" stroke="#eaffff" stroke-width="0.5"/><path d="M${gx} ${gy - 8}v16M${gx - 6} ${gy}h12" stroke="#fff" stroke-width="0.4" opacity="0.7"/>
      <!-- the contract vault: a crystal floating over an obsidian plinth -->
      ${box(110, 128, 18, 18, 6, lgu([[0, '#3a3448'], [1, '#14101c']], 0, 128, 0, 146), '#08060c', { hl: 0.5 })}
      ${glow(119, 134, 24, '#38e8ff', 0.8)}${cast('M119 124l7 9l-7 9l-7 -9z', 14, 0.35, 1.2)}
      <path d="M119 124l7 9l-7 9l-7 -9z" fill="${lgu([[0, '#ffffff'], [0.5, '#7af0ff'], [1, '#0a7aa8']], 112, 124, 126, 142)}" stroke="#e8ffff" stroke-width="0.6"/><path d="M119 124v18M112 133h14" stroke="#fff" stroke-width="0.4" opacity="0.8"/>
      <!-- a deal someone broke: its crystal has gone dead grey and cracked -->
      ${box(146, 150, 12, 12, 4, '#2a2630', '#0a080c')}<path d="M152 146l5 6l-5 6l-5 -6z" fill="${lgu([[0, '#9a9a9a'], [1, '#3a3a3a']], 147, 146, 157, 158)}" stroke="#555" stroke-width="0.5"/><path d="M150 148l3 4l-2 3M154 150l-2 3" stroke="#1a1a1a" stroke-width="0.5" fill="none"/>
      <!-- market stalls with striped awnings, and crates -->
      ${[[112, 30, '#e8b84c', '#2a4cb8'], [136, 30, '#c23a6a', '#f4e8d0'], [112, 56, '#2fb5a8', '#f4e8d0'], [136, 56, '#7a5ad0', '#e8b84c']].map(([x, y, c1, c2]) => `${cast(`M${x} ${y}h20v16h-20z`, 8, 0.45)}<rect x="${x}" y="${y}" width="20" height="16" fill="${c1}" filter="${M.cloth(x)}"/>${rep(4, k => `<rect x="${x + 2.5 + k * 5}" y="${y}" width="2.5" height="16" fill="${c2}" opacity="0.85"/>`)}<path d="M${x} ${y + 8}h20" stroke="#000" stroke-width="0.5" opacity="0.35"/><rect x="${x}" y="${y}" width="20" height="16" fill="${lgu([[0, '#fff', 0.3], [1, '#000', 0.25]], x, y, x + 20, y + 16)}"/>`).join('')}
      ${[[162, 34], [170, 40], [162, 46], [166, 66], [174, 60]].map(([x, y], i) => box(x, y, 7, 7, 4, lgu([[0, '#c89a5a'], [1, '#7a5428']], x, y, x + 7, y + 7), '#4a2e10', { f: M.cloth(i + 3) })).join('')}
      <!-- the mooring mast: a tall gold spire; its long shadow lies across the beach -->
      ${spireShd(196, 98, 3, 70, 0.45)}${ao(196, 98, 7, 6, 0.5)}${dome(196, 98, 7, ['#fff2c0', '#d8a848', '#5a3a10'])}${dome(196, 98, 3.6, ['#fffbe8', '#f0d070', '#8a5a14'])}
      ${glow(196, 98, 10, '#38e8ff', 0.7)}<circle cx="196" cy="98" r="1.6" fill="#eaffff"/>
      <!-- a courier needle moored to it -->
      ${cast('M204 92l20 -4l3 2l-3 2z', 10, 0.3)}<path d="M204 92l20 -4l3 2l-3 2z" fill="${lgu([[0, '#ffffff'], [1, '#9aa8c0']], 0, 88, 0, 94)}"/><path d="M196 98L206 92" stroke="#e8c870" stroke-width="0.6"/>
      <!-- traders: six thin legs, purple-blue, red crest; colour spots ripple on their backs -->
      ${[[40, 148, 0.4], [58, 158, -0.3], [84, 150, 0.9], [100, 168, 0.2], [26, 128, -0.8]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${f1(a * 57)})">${shd(3, 4, 7, 4, 0.45)}${rep(6, k => { const s = k < 3 ? -1 : 1, j = k % 3; return `<path d="M${-3 + j * 3} ${s * 2}l${-1 + j} ${s * 6}" stroke="#1e1450" stroke-width="0.9" stroke-linecap="round"/>`; })}<ellipse rx="6" ry="3.2" fill="${rgu([[0, '#a888ff'], [0.6, '#5a3ab8'], [1, '#22125a']], -2, -1, 7)}"/><circle cx="-1" cy="-0.5" r="0.8" fill="#ffd36b"/><circle cx="2" cy="0.6" r="0.7" fill="#7af0ff"/><circle cx="-3" cy="1" r="0.6" fill="#ff6fb0"/><path d="M5 0q3 -1 5 0" stroke="#5a3ab8" stroke-width="2" fill="none"/><circle cx="10" cy="0" r="1.9" fill="#7a5ad8"/><path d="M10 0l-4 -2.5M10 0l-4.5 0M10 0l-4 2.5" stroke="#e8343a" stroke-width="0.9"/><path d="M11.5 0l2 0.3" stroke="#e8d8b0" stroke-width="0.8"/></g>`).join('')}
      <!-- a sail-sled skimming the water, and its teal escort -->
      ${shd(262, 132, 16, 5, 0.35)}<path d="M228 128q-10 6 -26 4" stroke="#fff" stroke-width="1.4" fill="none" opacity="0.6"/>
      ${UG(261,127,-10,.82,vsSledArt())}
      ${shd(262, 58, 12, 3, 0.3)}<path d="M276 54q10 1 18 -2" stroke="#fff" stroke-width="1" fill="none" opacity="0.6"/><path d="M246 54l26 -6l-4 6l4 6z" fill="${lgu([[0, '#7af0e0'], [1, '#0e6a62']], 0, 48, 0, 60)}" stroke="#08443e" stroke-width="0.6" filter="${M.metal(6)}"/><circle cx="254" cy="54" r="1.4" fill="#eaffff"/>
      ${call(gx, gy, 66, 34, 'Bazaar dome')}${call(196, 96, 214, 72, 'Mooring mast')}${call(119, 128, 92, 116, 'Contract vault')}${call(152, 152, 190, 186, 'a broken deal')}${call(266, 118, 256, 92, 'Sail-sled')}${call(260, 52, 262, 30, 'Escort skiff')}${call(136, 46, 150, 20, 'Market')}${call(58, 158, 36, 186, 'Traders')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Lumen
  lumen_ground() {
    return P(() => {
      const reef = (x, y, r, sd) => {
        seedAt(sd);
        const hexes = rep(Math.round(r * r / 9), () => { const a = rr(0, 6.28), d = Math.sqrt(rnd()) * r * 0.86, hx = x + Math.cos(a) * d, hy = y + Math.sin(a) * d, s = rr(2.2, 3); return `<path d="M${rep(6, k => `${k ? 'L' : ''}${f1(hx + Math.cos(k * 1.047) * s)} ${f1(hy + Math.sin(k * 1.047) * s)}`)}z" fill="none" stroke="#ffd166" stroke-width="0.45" opacity="${rr(0.4, 0.9).toFixed(2)}"/>`; });
        return `${ringsOut(x, y + 3, r + 6, 4, 6, '#ffd166', 0.75, 1, 0.55)}
          ${rep(18, k => { const a = k / 18 * 6.28 + rr(-0.1, 0.1), l = r + rr(10, 24); return `<path d="M${f1(x + Math.cos(a) * r * 0.9)} ${f1(y + Math.sin(a) * r * 0.9)}Q${f1(x + Math.cos(a + 0.2) * l * 0.8)} ${f1(y + Math.sin(a + 0.2) * l * 0.8)} ${f1(x + Math.cos(a) * l)} ${f1(y + Math.sin(a) * l)}" stroke="#ffe8f8" stroke-width="0.7" fill="none" opacity="0.7"/><circle cx="${f1(x + Math.cos(a) * l)}" cy="${f1(y + Math.sin(a) * l)}" r="0.9" fill="#ff9ad8" filter="${glowF(1, 2)}"/>`; })}
          ${shd(x + 9, y + 12, r * 0.95, r * 0.55, 0.3)}
          <circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, '#fff8e0', 0.95], [0.35, '#ffd27a', 0.8], [0.75, '#e0a0d8', 0.55], [1, '#c070c8', 0.35]], x - r * 0.25, y - r * 0.3, r * 1.2)}"/>
          ${hexes}${glow(x, y, r * 1.1, '#ffe090', 0.9)}<circle cx="${x}" cy="${y}" r="${f1(r * 0.25)}" fill="#fffbe8" filter="${glowF(2, 2)}"/>
          <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffe9a8" stroke-width="1" opacity="0.9"/>
          <ellipse cx="${f1(x - r * 0.4)}" cy="${f1(y - r * 0.45)}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.15)}" fill="#fff" opacity="0.6" transform="rotate(-35 ${f1(x - r * 0.4)} ${f1(y - r * 0.45)})" filter="${bl(1)}"/>`;
      };
      return `<rect width="300" height="200" fill="#c87a32"/>
      ${clouds(['#5a2a10', '#a85a24', '#e09a4a', '#ffd9a0'], 1, { f: [0.012, 0.04], seed: 3 })}
      <rect width="300" height="200" fill="#fff" filter="${cumulus(['#7a3a14', '#d08440', '#ffe2b0', '#fff6e0'], 1.2, { f: [0.025, 0.06], seed: 5 })}" opacity="0.75"/>
      <rect width="300" height="200" fill="${lgu([[0, '#fff0d0', 0.25], [1, '#3a1a08', 0.3]], 0, 0, 300, 200)}"/>
      ${reef(78, 86, 22, 3)}${reef(196, 62, 18, 4)}${reef(214, 142, 20, 5)}
      <!-- the lightning mast: a violet spire; a bolt jumps to its tip -->
      ${spireShd(140, 118, 2.2, 50, 0.4)}${ao(140, 118, 4, 3)}${dome(140, 118, 4, ['#f0d8ff', '#9a6ad8', '#3a1a6a'])}<circle cx="140" cy="118" r="1.6" fill="#ffffff"/>
      ${glow(140, 116, 26, '#c8b8ff', 0.8)}<path d="M140 116l-6 -14l7 -4l-8 -16l9 -8l-5 -14" stroke="#fff" stroke-width="1.3" fill="none" filter="${glowF(2, 2.2)}"/><path d="M134 102l-8 -2M133 82l-7 -4" stroke="#e8e0ff" stroke-width="0.6" fill="none"/>
      <!-- a drift-pod: a string of pink bladders towing a crate -->
      ${rep(5, k => `${shd(64 + k * 9 + 4, 150 + Math.sin(k) * 2 + 5, 4.5, 2.4, 0.3)}`)}<path d="M62 152${rep(5, k => `L${64 + k * 9} ${f1(150 + Math.sin(k) * 2)}`)}" stroke="#ffe0f0" stroke-width="0.6" fill="none"/>
      ${rep(5, k => dome(64 + k * 9, 150 + Math.sin(k) * 2, 4.5, ['#fff0fa', '#ff9ad8', '#a03a8a']) + glow(64 + k * 9, 150 + Math.sin(k) * 2, 7, '#ff9ad8', 0.5))}
      <path d="M100 151L118 162" stroke="#ffe0f0" stroke-width="0.6"/>${box(116, 160, 7, 6, 3, '#8a5a32', '#4a2a10', { f: M.cloth(2) })}
      <!-- a glare-swarm: colonies flaring together to blind a pilot -->
      ${glow(262, 40, 34, '#fff8d8', 1)}${rep(16, k => { seedAt(k + 40); return dot(250 + rr(0, 24), 30 + rr(0, 20), 2, '#fffbe8', 0.2); })}<path d="M232 40h60M262 14v52" stroke="#fff" stroke-width="0.8" opacity="0.6" filter="${bl(0.8)}"/>
      ${call(78, 72, 54, 40, 'Reef-node')}${call(140, 84, 120, 58, 'Lightning mast')}${call(82, 150, 70, 182, 'Drift-pod')}${call(250, 46, 214, 26, 'Glare-swarm')}${call(214, 162, 240, 186, 'rings: light-speech')}
      ${badge('ZOOMED IN (cloud tops)')}`;
    }, { bloom: 0.55, vig: 0.25, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Stoneborn
  stone_ground() {
    return P(() => {
      const shaft = (x, y, sd) => `${ao(x, y, 19, 19, 0.6)}
        ${seedAt(sd), rep(14, k => { const a = k / 14 * 6.283 + rr(-0.1, 0.1); return rock(x + Math.cos(a) * 17, y + Math.sin(a) * 17, rr(3.5, 5), sd + k, ['#7a7670', '#4a4642', '#1e1c1a']); })}
        <circle cx="${x}" cy="${y}" r="14" fill="${rgu([[0, '#fff8d0'], [0.25, '#ffb030'], [0.6, '#e85a10'], [0.85, '#6a1a04'], [1, '#1a0602']], x, y, 14)}"/>
        ${glow(x, y, 30, '#ff7a1a', 0.75)}
        <!-- the headframe: a steel A-frame over the shaft, seen from above, with its shadow -->
        <path d="M${x - 15} ${y - 15}L${x + 15} ${y + 15}M${x + 15} ${y - 15}L${x - 15} ${y + 15}" stroke="#000" stroke-width="3" opacity="0.4" transform="translate(11 14)" filter="${bl(1)}"/>
        <path d="M${x - 15} ${y - 15}L${x + 15} ${y + 15}M${x + 15} ${y - 15}L${x - 15} ${y + 15}" stroke="${lgu([[0, '#c8ccd4'], [1, '#4a4e58']], x - 15, y - 15, x + 15, y + 15)}" stroke-width="2.4" stroke-linecap="round"/>
        ${dome(x, y, 3.4, ['#f0f2f6', '#8a909a', '#2a2e36'])}
        ${crystals(x - 22, y - 8, 6, 6, sd + 50)}${crystals(x + 20, y + 10, 5, 5, sd + 60)}`;
      const shell = (x, y, a, sd) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(1.35)">${shd(4, 5, 11, 6, 0.55)}
        <ellipse rx="10" ry="6.5" fill="${rgu([[0, '#d0c8bc'], [0.6, '#7a746c'], [1, '#2e2a26']], -3, -2, 12)}" filter="${M.rock(sd)}"/>
        ${rep(4, k => `<path d="M${-7 + k * 4} -6q2 6 0 12" stroke="#1a1816" stroke-width="0.7" fill="none"/>`)}
        ${rep(4, k => `<path d="M${-6 + k * 4} -1l2 -2.5l1.6 2.5z" fill="#7ae0ff"/>`)}${glow(0, -1, 9, '#29b6f6', 0.45)}
        <path d="M10 -3q5 3 0 6z" fill="#3a3632"/><circle cx="12" cy="-1" r="0.6" fill="#ffb030"/><circle cx="12" cy="1" r="0.6" fill="#ffb030"/></g>`;
      return `<rect width="300" height="200" fill="#2e2c2a"/>
      ${ground(['#3a3836', '#33312f', '#403d3a', '#2c2a28'], 16, 21, { tp: ['#ffffff', '#c0bcb6', '#6a6660'], ta: 0.7, ra: 0.55, f: 0.12 })}
      <path d="${rep(26, k => { seedAt(k + 9); return `M${f1(rr(0, 300))} ${f1(rr(0, 200))}l${f1(rr(-14, 14))} ${f1(rr(-10, 10))}l${f1(rr(-8, 8))} ${f1(rr(-8, 8))}`; })}" stroke="#121110" stroke-width="0.7" fill="none" opacity="0.8"/>
      <!-- the lava crack -->
      <path d="M140 200 L162 176 L170 182 L196 150 L214 152 L240 120 L262 118 L300 86 L300 104 L266 132 L246 132 L222 166 L202 164 L178 194 L170 190 L160 200Z" fill="#1a0a04"/>
      ${crackGlow('M150 200 L166 182 L176 186 L200 158 L218 160 L244 126 L264 124 L300 94', '#ff5a10', '#fff4b0', 3.2)}
      ${shaft(60, 62, 3)}${shaft(118, 50, 4)}
      <!-- the heat vent: a tall dark stack pouring steam -->
      ${spireShd(186, 40, 6, 46, 0.5)}${ao(186, 40, 8)}${dome(186, 40, 7.5, ['#8a8682', '#3a3836', '#121110'], { shine: false })}<circle cx="186" cy="40" r="4.6" fill="#0a0808"/>${glow(186, 40, 7, '#ff7a1a', 0.6)}
      <path d="M186 40 Q200 26 222 22 Q240 18 262 26" stroke="#e8e4de" stroke-width="12" fill="none" opacity="0.4" filter="${bl(4)}"/><path d="M186 40 Q196 30 212 26" stroke="#fff" stroke-width="6" fill="none" opacity="0.4" filter="${bl(2.5)}"/>
      <!-- the mass driver: a long rail of magnets, its coils lit in turn, flinging a white-hot capsule -->
      ${cast('M118 170 L290 40 L296 46 L124 176Z', 7, 0.55, 1.4)}
      <path d="M118 170 L290 40 L296 46 L124 176Z" fill="${lgu([[0, '#9aa0aa'], [1, '#3a3e46']], 0, 0, 8, 8)}" filter="${M.metal(4)}"/>
      <path d="M121 173 L293 43" stroke="#14161a" stroke-width="1.4"/>
      ${rep(16, k => { const t = k / 15, x = 121 + 172 * t, y = 173 - 130 * t, on = k > 9 && k < 13; return `<rect x="${f1(x - 3.5)}" y="${f1(y - 2)}" width="7" height="4" transform="rotate(-37 ${f1(x)} ${f1(y)})" fill="${on ? '#bff4ff' : '#29b6f6'}" opacity="${on ? 1 : 0.75}"/>${on ? glow(x, y, 12, '#29b6f6', 0.8) : glow(x, y, 4, '#29b6f6', 0.5)}`; })}
      ${glow(262, 66, 16, '#fff6c0', 1)}<ellipse cx="262" cy="66" rx="5" ry="2.6" fill="#fffbe8" transform="rotate(-37 262 66)"/><path d="M262 66L228 92" stroke="#fff4c0" stroke-width="2" opacity="0.6" filter="${bl(1.2)}"/>
      <!-- shellguards in a slow line, and a crawler-train of ore cars -->
      ${shell(30, 120, 20, 4)}${shell(58, 132, 20, 5)}${shell(86, 144, 20, 6)}${shell(26, 148, 14, 7)}
      ${rep(4, k => box(16 + k * 21, 176 - k * 0, 18, 12, 6, lgu([[0, '#8a8680'], [1, '#3e3a36']], 0, 176, 0, 188), '#1a1816', { f: M.metal(k + 2) }) + `<rect x="${19 + k * 21}" y="178" width="12" height="8" fill="#5a3418"/>${rep(3, j => `<circle cx="${22 + k * 21 + j * 4}" cy="182" r="1.6" fill="#ff9a3a" opacity="0.8"/>`)}`)}
      <!-- the siege-crawler: tracks, an armoured hull and a diamond drill -->
      <g transform="translate(212 176) rotate(-37)">${shd(4, 6, 22, 10, 0.55)}<rect x="-18" y="-10" width="34" height="5" fill="#1a1a1a"/><rect x="-18" y="5" width="34" height="5" fill="#1a1a1a"/>${rep(8, k => `<path d="M${-17 + k * 4.2} -10v5M${-17 + k * 4.2} 5v5" stroke="#4a4a4a" stroke-width="0.8"/>`)}
        <rect x="-15" y="-7" width="28" height="14" rx="2" fill="${lgu([[0, '#a8a49c'], [1, '#4a4640']], 0, -7, 0, 7)}" filter="${M.metal(9)}"/><rect x="-8" y="-4" width="10" height="8" fill="#29b6f6" opacity="0.7"/>
        <path d="M13 -6L28 0L13 6z" fill="${lgu([[0, '#ffffff'], [1, '#a8c8d8']], 13, -6, 13, 6)}"/>${rep(3, k => `<path d="M${15 + k * 4} ${-5 + k * 1.5}L${17 + k * 4} ${5 - k * 1.5}" stroke="#7a8a96" stroke-width="0.5"/>`)}</g>
      ${call(60, 50, 40, 34, 'Bore-shaft')}${call(186, 34, 168, 14, 'Heat vent')}${call(200, 106, 238, 186, 'Mass driver')}${call(56, 136, 76, 112, 'Shellguards')}${call(48, 176, 70, 164, 'Crawler-train')}${call(214, 172, 268, 152, 'Siege-crawler')}${call(250, 124, 270, 110, 'lava')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.5, vig: 0.3, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Mycelari
  myco_ground() {
    return P(() => {
      const puff = (x, y, r, sd) => `${cast(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, r * 1.3, 0.45, 1.2)}${dome(x, y, r, ['#ffffff', '#d8c8ec', '#6a5a8a'], { f: M.soft(sd) })}${rep(3, k => `<circle cx="${f1(x + Math.cos(k * 2.1 + sd) * r * 0.45)}" cy="${f1(y + Math.sin(k * 2.1 + sd) * r * 0.45)}" r="${f1(r * 0.12)}" fill="#7a6a9a" opacity="0.7"/>`)}`;
      return `<rect width="300" height="200" fill="#1c1a24"/>
      ${ground(['#24222c', '#2a2630', '#201e28', '#2e2a34'], 20, 31, { tp: ['#ffffff', '#b8b0c8', '#5a5468'], ta: 0.65, ra: 0.5 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#3a2a5a', { f: 0.03, seed: 7, k: 3, mid: 0.55 })}" opacity="0.5"/>
      ${motes(60, 3, '#b07ad8', [0, 0, 300, 200], 1.4)}
      <!-- the web: the mind itself, white threads everywhere, brighter where thoughts run -->
      <g opacity="0.85">${web(180, 92, 3.3, 70, 6, 11, '#efe6d6', 1.6)}${web(180, 92, 0.3, 70, 6, 12, '#efe6d6', 1.6)}${web(180, 92, 1.8, 60, 5, 13, '#efe6d6', 1.4)}${web(180, 92, 4.6, 60, 5, 14, '#efe6d6', 1.4)}${web(30, 170, -0.6, 50, 5, 15, '#e8dcc8', 1.1)}</g>
      <g filter="${glowF(1.5, 1.6)}" opacity="0.7">${web(180, 92, 3.3, 70, 3, 11, '#e0aaff', 0.8)}${web(180, 92, 0.3, 70, 3, 12, '#e0aaff', 0.8)}</g>
      <!-- your old outpost, being grown over -->
      ${box(10, 34, 26, 20, 8, lgu([[0, '#6a6670'], [1, '#2a2830']], 0, 22, 0, 42), '#141218')}<rect x="14" y="38" width="5" height="3" fill="#ff4a3a"/><rect x="24" y="38" width="5" height="3" fill="#ff4a3a" opacity="0.5"/>${glow(18, 40, 10, '#ff4a3a', 0.5)}
      <g opacity="0.8">${web(36, 54, 3.9, 20, 3, 21, '#efe6d6', 0.9)}</g>
      <!-- the spire: a great violet cap, its rim glowing lilac -->
      ${cast('M150 92a38 38 0 1 0 76 0a38 38 0 1 0 -76 0', 26, 0.6, 3)}
      ${glow(188, 92, 58, '#c77dff', 0.55)}
      <circle cx="188" cy="92" r="38" fill="${rgu([[0, '#b48aff'], [0.45, '#7b2cbf'], [0.85, '#3a0e6a'], [1, '#1e0638']], 176, 78, 52)}" filter="${M.soft(4)}"/>
      ${rep(22, k => { seedAt(k + 70); const a = rr(0, 6.28), d = rr(6, 32); return `<path d="M${f1(188 + Math.cos(a) * d)} ${f1(92 + Math.sin(a) * d)}l${f1(rr(-6, 6))} ${f1(rr(-6, 6))}l${f1(rr(-5, 5))} ${f1(rr(-5, 5))}" stroke="#e0aaff" stroke-width="0.6" fill="none" opacity="0.7" filter="${glowF(1, 2)}"/>`; })}
      <circle cx="188" cy="92" r="37" fill="none" stroke="#f0d0ff" stroke-width="2.4" filter="${glowF(2.5, 2.2)}"/>
      <ellipse cx="172" cy="74" rx="12" ry="6" fill="#fff" opacity="0.28" transform="rotate(-35 172 74)" filter="${bl(2)}"/>
      <!-- spore silos: pale puffballs breathing -->
      ${puff(252, 40, 9, 2)}${puff(270, 54, 8, 3)}${puff(244, 60, 7, 4)}${puff(262, 26, 6, 5)}${puff(282, 34, 6, 6)}
      <!-- a carrier walker: a purple slime-mould on many short legs, a crate on its back -->
      <g transform="translate(110 132)">${shd(4, 5, 16, 8, 0.55)}${rep(10, k => `<path d="M${-12 + k * 2.7} 6q-1 5 1 7M${-12 + k * 2.7} -6q-1 -5 1 -7" stroke="#4a1a8a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`)}
        <ellipse rx="15" ry="8" fill="${rgu([[0, '#c89aff'], [0.6, '#7b2cbf'], [1, '#2a0a50']], -4, -3, 18)}" filter="${M.wet(3)}"/>${box(-6, -5, 12, 9, 4, lgu([[0, '#c89a5a'], [1, '#6a4420']], 0, -5, 0, 4), '#3a2410', { f: M.cloth(3) })}</g>
      <!-- sporeguards in their violet haze -->
      <rect x="216" y="128" width="80" height="60" fill="#fff" filter="${cloud('#b06ae8', { f: 0.06, seed: 9, k: 3, mid: 0.5 })}" opacity="0.6"/>
      ${[[236, 150], [256, 162], [274, 146], [248, 176]].map(([x, y], i) => `${cast(`M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`, 6, 0.45)}${dome(x, y, 6, ['#f0d0ff', '#9a4ad8', '#3a0e6a'], { f: M.soft(i + 5) })}${glow(x, y, 10, '#e0aaff', 0.5)}`).join('')}
      <!-- puffball mines, half-buried -->
      ${[[52, 92], [76, 168], [134, 178], [36, 128]].map(([x, y], i) => `${ao(x, y, 4)}${dome(x, y, 3.6, ['#ffffff', '#e8e2ee', '#8a8298'], { f: M.soft(i + 9) })}`).join('')}
      ${call(188, 60, 170, 22, 'Spire (city)')}${call(254, 40, 246, 16, 'Spore silos')}${call(110, 126, 92, 106, 'Carrier walker')}${call(256, 156, 250, 116, 'Sporeguard')}${call(52, 92, 56, 66, 'Puffball mine')}${call(96, 160, 70, 186, 'The web (the mind)')}${call(22, 44, 78, 42, 'your outpost, overgrown')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.5, vig: 0.35, grain: 0.04 });
  },
});
Object.assign(PIC, {
  // ---------------------------------------------------------------- the Thalassi: the ice, and under it
  thal_ground() {
    return P(() => {
      const crk = 'M0 78 L40 84 L62 92 L100 70 L140 86 L180 100 L230 88 L300 84 M118 0 L126 30 L112 58 L100 70 M240 200 L252 160 L264 136 L300 128 M180 100 L192 130 L186 170 L196 200';
      return `${ground(['#dceaf4', '#d0e2ef', '#e6f2fa', '#d6e8f3'], 20, 41, { tp: ['#ffffff', '#e0ecf6', '#b4c8da'], f: 0.05, ta: 0.6, ra: 0.5 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#ffffff', { f: [0.03, 0.12], seed: 6, k: 4, mid: 0.6 })}" opacity="0.7"/>
      <!-- the city's light, coming up through the ice -->
      <ellipse cx="150" cy="124" rx="72" ry="50" fill="${rgu([[0, '#7af0ff', 0.7], [0.5, '#2aa8e8', 0.3], [1, '#2aa8e8', 0]], 150, 124, 72)}" style="mix-blend-mode:multiply"/>
      ${glow(150, 124, 60, '#00f5d4', 0.45)}
      ${rep(9, k => { seedAt(k + 3); return `<ellipse cx="${f1(118 + rr(0, 64))}" cy="${f1(104 + rr(0, 40))}" rx="${f1(rr(3, 6))}" ry="${f1(rr(2, 4))}" fill="#c8ffff" opacity="0.55" filter="${bl(2)}"/>`; })}
      <!-- pressure ridges and cracks, lit cyan from below -->
      <path d="${crk}" stroke="#5a8ab0" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="${crk}" stroke="#fff" stroke-width="0.8" fill="none" transform="translate(-0.8 -0.8)"/>
      <path d="M140 86 L180 100 L192 130" stroke="#00f5d4" stroke-width="1.6" fill="none" filter="${glowF(2, 2)}" opacity="0.8"/>
      ${rep(7, k => { seedAt(k + 30); const x = rr(10, 290), y = rr(20, 190); return `${cast(`M${f1(x)} ${f1(y)}l8 -3l6 4l-9 3z`, 3, 0.25)}<path d="M${f1(x)} ${f1(y)}l8 -3l6 4l-9 3z" fill="#f4faff" stroke="#a8c4da" stroke-width="0.4"/>`; })}
      <!-- the sound-beacon: rings pulsing up through the ice -->
      ${ringsOut(234, 52, 6, 5, 8, '#00b8d8', 0.85, 1.4)}${glow(234, 52, 10, '#00f5d4', 0.9)}<circle cx="234" cy="52" r="3" fill="#eaffff"/>
      <!-- your bore hole: a derrick over a hole drilled through 20 km of ice -->
      ${spireShd(76, 150, 4, 40, 0.4)}${ao(76, 150, 14)}<circle cx="76" cy="150" r="13" fill="${lgu([[0, '#b8c2cc'], [1, '#5a6470']], 63, 137, 89, 163)}" filter="${M.metal(3)}"/>
      <circle cx="76" cy="150" r="8.5" fill="${rgu([[0, '#00f5d4', 0.6], [0.4, '#0a3a5a'], [1, '#020a14']], 76, 150, 9)}"/>
      <path d="M64 138L88 162M88 138L64 162" stroke="#8a929c" stroke-width="1.8" stroke-linecap="round"/>${dome(76, 150, 2.6, ['#fff', '#c8504a', '#5a1a14'])}
      ${box(94, 140, 14, 10, 5, lgu([[0, '#e86a4a'], [1, '#8a2a1a']], 0, 140, 0, 150), '#4a1008', { f: M.metal(4) })}
      <!-- a Thalassi crossing the surface in its suit of water on three legs -->
      ${rep(3, k => { const a = k * 2.094 + 0.5; return `${spireShd(208 + Math.cos(a) * 14, 158 + Math.sin(a) * 14, 1, 12, 0.3)}<path d="M208 158L${f1(208 + Math.cos(a) * 14)} ${f1(158 + Math.sin(a) * 14)}" stroke="#8a96a4" stroke-width="1.4"/>`; })}
      ${cast('M196 158a12 12 0 1 0 24 0a12 12 0 1 0 -24 0', 12, 0.3, 2)}
      <circle cx="208" cy="158" r="12" fill="${rgu([[0, '#e8fcff', 0.5], [0.7, '#5ac8f0', 0.55], [1, '#1a6aa8', 0.85]], 204, 153, 14)}"/>
      ${rep(8, k => { const a = k / 8 * 6.28; return `<path d="M208 158q${f1(Math.cos(a + 0.6) * 5)} ${f1(Math.sin(a + 0.6) * 5)} ${f1(Math.cos(a) * 8)} ${f1(Math.sin(a) * 8)}" stroke="#5a3ab8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`; })}
      <circle cx="208" cy="158" r="4" fill="${rgu([[0, '#9a8aff'], [1, '#2a1a7a']], 207, 157, 4)}"/><circle cx="206" cy="157" r="0.8" fill="#ffd36b"/><circle cx="210" cy="159" r="0.7" fill="#00f5d4"/>
      <ellipse cx="203" cy="152" rx="4" ry="2" fill="#fff" opacity="0.7" transform="rotate(-35 203 152)"/>
      ${call(150, 124, 160, 182, 'their city, glowing under the ice')}${call(76, 140, 54, 116, 'your bore hole')}${call(234, 44, 256, 24, 'sound-beacon')}${call(208, 146, 236, 120, 'Thalassi in a water-suit')}
      ${badge('ZOOMED IN (the ice)')}`;
    }, { bloom: 0.4, vig: 0.2, grain: 0.03 });
  },
  thal_under() {
    return P(() => {
      const chimney = (x, y, r, sd) => `${spireShd(x, y, r * 0.8, r * 3.5, 0.5)}${ao(x, y, r + 2)}
        ${seedAt(sd), rep(6, k => { const a = k / 6 * 6.28 + rr(0, 0.5); return `<circle cx="${f1(x + Math.cos(a) * r * 0.9)}" cy="${f1(y + Math.sin(a) * r * 0.9)}" r="${f1(r * 0.45)}" fill="#1a1412"/>`; })}
        <circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, '#5a4a42'], [0.6, '#2a2220'], [1, '#0a0808']], x - r * 0.3, y - r * 0.3, r * 1.3)}" filter="${M.rock(sd)}"/>
        <circle cx="${x}" cy="${y}" r="${f1(r * 0.42)}" fill="${rgu([[0, '#fff4c0'], [0.4, '#ff9f1c'], [1, '#6a1a04']], x, y, r * 0.45)}"/>${glow(x, y, r * 3, '#ff9f1c', 0.7)}
        <path d="M${x} ${y} Q${x + r * 2} ${y - r * 2} ${x + r * 4} ${y - r * 2.4}" stroke="#2a2420" stroke-width="${f1(r * 1.6)}" fill="none" opacity="0.5" filter="${bl(r * 0.6)}"/>`;
      return `<rect width="300" height="200" fill="#04101e"/>
      ${ground(['#14202c', '#101a24', '#182430', '#0e1822'], 20, 51, { tp: ['#ffffff', '#b8c4d0', '#5a6878'], ta: 0.6, ra: 0.55 })}
      <rect width="300" height="200" fill="#0b192c" opacity="0.45"/>
      <rect width="300" height="200" fill="#fff" filter="${cloud('#0a4a7a', { f: 0.02, seed: 5, k: 3, mid: 0.5 })}" opacity="0.4"/>
      ${glow(160, 96, 90, '#ff9f1c', 0.35)}
      <!-- kelp rows: their farms, swaying -->
      ${rep(3, row => rep(10, k => { const x = 24 + k * 9, y = 150 + row * 14; return `<path d="M${x} ${y} q4 -3 ${k % 2 ? 6 : -2} -8 q2 -4 6 -5" stroke="#3a9a5a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${x} ${y} q4 -3 ${k % 2 ? 6 : -2} -8" stroke="#9af0a8" stroke-width="0.6" fill="none" opacity="0.6"/>`; }))}
      ${chimney(160, 96, 13, 3)}${chimney(128, 76, 8, 4)}${chimney(196, 118, 9, 5)}${chimney(186, 70, 6, 6)}
      <!-- their homes: domes grown on the chimneys, glowing cyan -->
      ${[[140, 104, 6], [176, 92, 7], [150, 124, 5], [118, 96, 5], [204, 96, 5], [170, 132, 6]].map(([x, y, r], i) => `${cast(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, r, 0.5)}${dome(x, y, r, ['#eaffff', '#00f5d4', '#0a5a6a'], { ra: 0.3 })}${glow(x, y, r * 2.4, '#00f5d4', 0.6)}`).join('')}
      <!-- jet-pods with their wakes -->
      ${[[110, 46, -18], [236, 40, 12]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M10 0q14 2 30 -1" stroke="#7ad8ff" stroke-width="2.4" fill="none" opacity="0.5" filter="${bl(1.2)}"/>${shd(5, 10, 10, 3.5, 0.35)}<ellipse rx="11" ry="5" fill="${lgu([[0, '#e8f6fb'], [1, '#3a6a8a']], 0, -5, 0, 5)}" filter="${M.metal(10 + i)}"/><circle cx="-6" r="1.6" fill="#7af0ff" filter="${glowF(1.5, 2)}"/></g>`).join('')}
      <!-- shock-eels: their guards, sparking -->
      ${[[36, 70], [52, 86], [30, 100]].map(([x, y], i) => `${shd(x + 18, y + 6, 16, 2.5, 0.35)}<path d="M${x} ${y} q8 -6 16 0 t16 0" stroke="#1a3a5a" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x} ${y} q8 -6 16 0 t16 0" stroke="#bfffff" stroke-width="0.9" fill="none" stroke-dasharray="1.5 2.5" filter="${glowF(1, 2.2)}"/><path d="M${x + 32} ${y}l4 -3l-2 4l4 -1" stroke="#eaffff" stroke-width="0.6" fill="none" filter="${glowF(1, 2)}"/>`).join('')}
      ${motes(60, 9, '#a8d8ff', [0, 0, 300, 200], 0.7)}
      ${call(160, 96, 228, 168, 'vent-city')}${call(110, 46, 90, 26, 'jet-pod')}${call(52, 84, 64, 116, 'shock-eels (guards)')}${call(60, 160, 40, 186, 'kelp farm')}${call(176, 92, 230, 70, 'homes')}
      ${badge('ZOOMED IN (under the ice)')}`;
    }, { bloom: 0.55, vig: 0.3, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Skaari
  skaari_ground() {
    return P(() => {
      const raptor = (x, y, a, sd) => `<g transform="translate(${x} ${y}) rotate(${a})">${shd(3, 4, 9, 3.5, 0.5)}
        <path d="M-12 0q4 -1 8 -2" stroke="#7a4a1a" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse rx="6" ry="3.2" fill="${rgu([[0, '#f0c070'], [0.6, '#c88a36'], [1, '#5a3410']], -1, -1, 7)}" filter="${M.feather(sd)}"/>
        ${rep(4, k => `<path d="M${-4 + k * 2.4} -2.5l-1.5 -2.4M${-4 + k * 2.4} 2.5l-1.5 2.4" stroke="#e8b04a" stroke-width="0.8"/>`)}
        <path d="M5 0q3 0 6 -0.5" stroke="#c88a36" stroke-width="2" stroke-linecap="round"/><path d="M10 -0.5l-2 -2.5M10 -0.5l-2.6 0.2" stroke="#d92b2b" stroke-width="0.9"/>
        <path d="M-3 -3.4L13 -4.6" stroke="#4cc9f0" stroke-width="0.9"/><circle cx="13" cy="-4.6" r="0.9" fill="#bff4ff" filter="${glowF(1, 2)}"/></g>`;
      return `${ground(['#7a7a74', '#86857e', '#6e6e68', '#8e8c84'], 20, 61, { tp: ['#ffffff', '#cfcac2', '#7a766e'], ta: 0.6, ra: 0.6, rs: 5 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#f4f8fc', { f: 0.035, seed: 8, k: 5, mid: 0.62 })}" opacity="0.85"/>
      ${terr('M18 22 H188 V186 H18Z', '#d92b2b', 0.1)}
      ${rock(222, 160, 10, 7, ['#d8d4cc', '#8a8680', '#3a3632'])}${rock(250, 176, 7, 8, ['#d8d4cc', '#8a8680', '#3a3632'])}${rock(272, 120, 9, 9, ['#d8d4cc', '#8a8680', '#3a3632'])}
      <!-- the aerie: a round stone tower ringed with landing ledges; a red beacon burns on top -->
      ${cast('M24 80a40 40 0 1 0 80 0a40 40 0 1 0 -80 0', 30, 0.55, 3)}
      ${rep(8, k => { const a = k / 8 * 6.283 + 0.3, x = 64 + Math.cos(a) * 40, y = 80 + Math.sin(a) * 40; return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a * 57.3)})">${box(-2, -6, 16, 12, 4, lgu([[0, '#a8a49c'], [1, '#5a5650']], 0, -6, 0, 6), '#2a2826', { f: M.rock(k + 3) })}</g>`; })}
      <circle cx="64" cy="80" r="40" fill="${rgu([[0, '#c8c4bc'], [0.6, '#8a8680'], [1, '#4a4642']], 50, 64, 56)}" filter="${M.rock(4)}"/>
      ${rep(3, k => `<circle cx="64" cy="80" r="${32 - k * 9}" fill="none" stroke="#2a2826" stroke-width="1.2" opacity="0.7"/>`)}
      ${rep(12, k => { const a = k / 12 * 6.283; return `<path d="M${f1(64 + Math.cos(a) * 14)} ${f1(80 + Math.sin(a) * 14)}L${f1(64 + Math.cos(a) * 40)} ${f1(80 + Math.sin(a) * 40)}" stroke="#2a2826" stroke-width="0.6" opacity="0.6"/>`; })}
      ${glow(64, 80, 30, '#ff3a2a', 0.8)}${dome(64, 80, 7, ['#ffd0c0', '#d92b2b', '#4a0806'])}
      <!-- the war-hall: a long iron roof, red banners along its ridge -->
      ${box(110, 34, 64, 30, 14, lgu([[0, '#6a7a8e'], [0.5, '#4a5d73'], [1, '#2a3644']], 0, 34, 0, 64), '#141a22', { f: M.metal(5) })}
      ${rep(10, k => `<path d="M${114 + k * 6} 34v30" stroke="#1e2834" stroke-width="0.6"/>`)}<path d="M110 49h64" stroke="#9aaabe" stroke-width="1"/>
      ${rep(5, k => `${spireShd(116 + k * 13, 49, 0.6, 14, 0.4)}<path d="M${116 + k * 13} 49l7 -2l-1 3l1 3z" fill="#d92b2b"/>`)}
      <!-- a raptor pack running in formation -->
      ${[[78, 150], [92, 142], [92, 160], [106, 134], [106, 152], [106, 170], [122, 146], [122, 162]].map(([x, y], i) => raptor(x, y, -18, i + 2)).join('')}
      <!-- a rail-lance walker -->
      <g transform="translate(150 120)">${shd(8, 10, 16, 8, 0.5)}<path d="M-6 6l-8 10M6 6l8 10" stroke="#2a3644" stroke-width="2.4" stroke-linecap="round"/>${box(-10, -8, 20, 14, 10, lgu([[0, '#8a9aae'], [1, '#2a3644']], 0, -8, 0, 6), '#141a22', { f: M.metal(7) })}<rect x="-6" y="-5" width="8" height="4" fill="#4cc9f0" opacity="0.8"/><path d="M8 -2L34 -14" stroke="#3a4656" stroke-width="2.6"/><path d="M12 -4L32 -13" stroke="#4cc9f0" stroke-width="1" filter="${glowF(1.5, 2)}"/></g>
      <!-- a drop-skiff landing, blowing up dust -->
      <circle cx="250" cy="66" r="24" fill="#fff" filter="${cloud('#d8d0c0', { f: 0.12, seed: 4, k: 4, mid: 0.4 })}" opacity="0.9"/>
      ${cast('M232 66l26 -10l14 10l-14 10z', 12, 0.4)}<path d="M232 66l26 -10l14 10l-14 10z" fill="${lgu([[0, '#a8b4c4'], [1, '#3a4656']], 0, 56, 0, 76)}" filter="${M.metal(8)}"/><path d="M244 66h24" stroke="#d92b2b" stroke-width="1.6"/>${glow(236, 66, 10, '#ff9a3a', 0.8)}
      ${call(64, 80, 40, 36, 'Aerie')}${call(142, 40, 158, 22, 'War-hall')}${call(106, 152, 70, 188, 'Raptor pack')}${call(160, 114, 200, 98, 'Rail-lance walker')}${call(256, 66, 262, 32, 'Drop-skiff')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.35, vig: 0.25, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Arbiters
  arb_ground() {
    return P(() => {
      const scar = 'M184 66 Q214 74 236 94 Q252 108 262 130';
      return `${grass(71)}
      <!-- the judgement obelisk in its ring of scorched earth -->
      <circle cx="104" cy="104" r="46" fill="${rgu([[0, '#1a1410'], [0.6, '#2a2018', 0.9], [1, '#3a2a18', 0]], 104, 104, 46)}"/>
      <circle cx="104" cy="104" r="46" fill="#fff" filter="${tex(['#3a3028', '#1a1410', '#000000'], { f: 0.2, seed: 5, k: 2 })}" opacity="0.4"/>
      <circle cx="104" cy="104" r="40" fill="none" stroke="#3ad0c8" stroke-width="1.4" stroke-dasharray="3 4" filter="${glowF(1.5, 1.8)}"/>
      <circle cx="104" cy="104" r="33" fill="none" stroke="#3a86ff" stroke-width="0.7" stroke-dasharray="1 5" opacity="0.8"/>
      ${spireShd(104, 104, 6, 80, 0.6)}
      <path d="M104 88l8 16l-8 16l-8 -16z" fill="${lgu([[0, '#fff2b8'], [0.5, '#d4af37'], [1, '#5a4010']], 96, 88, 112, 120)}" filter="${M.metal(3)}"/>
      <path d="M104 88v32M96 104h16" stroke="#3a2a08" stroke-width="0.5"/><path d="M104 88l4 8" stroke="#fff" stroke-width="0.8" opacity="0.7"/>
      ${glow(104, 104, 14, '#3a86ff', 0.8)}<circle cx="104" cy="104" r="2.2" fill="#dff0ff"/>
      <!-- the green beam: what it touches is cut, and the cut glows for a long time -->
      <path d="${scar}" stroke="#1a0a04" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${crackGlow(scar, '#ff7a1a', '#fff0a0', 2.6)}
      ${glow(262, 130, 40, '#00ff88', 0.9)}<path d="M262 130L300 -10" stroke="#00ff88" stroke-width="10" opacity="0.35" filter="${bl(4)}"/><path d="M262 130L300 -10" stroke="#c8ffe0" stroke-width="3" filter="${glowF(2, 2)}"/>
      ${rep(14, k => { seedAt(k + 90); const a = rr(0, 6.28), l = rr(6, 18); return `<path d="M262 130l${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}" stroke="#ffd070" stroke-width="0.7" opacity="0.8"/>`; })}
      <!-- sentinels: black orbs banded with green light, floating (their shadows are far below) -->
      ${[[40, 40], [176, 152], [196, 34]].map(([x, y], i) => `${shd(x + 9, y + 12, 6, 3, 0.35)}${dome(x, y, 6.5, ['#c8ccd4', '#3a3e46', '#0a0b0e'])}<path d="M${x - 6.4} ${y}h12.8" stroke="#00ff88" stroke-width="1.2" filter="${glowF(1.2, 2)}"/><circle cx="${x + 1}" cy="${y}" r="1.4" fill="#eafff4"/>`).join('')}
      <!-- an enforcer: a tall tripod walker -->
      ${rep(3, k => { const a = k * 2.094 + 0.8; return `${spireShd(236 + Math.cos(a) * 18, 168 + Math.sin(a) * 18, 1.4, 22, 0.3)}<path d="M236 168L${f1(236 + Math.cos(a) * 18)} ${f1(168 + Math.sin(a) * 18)}" stroke="#25282e" stroke-width="2.4" stroke-linecap="round"/><path d="M236 168L${f1(236 + Math.cos(a) * 18)} ${f1(168 + Math.sin(a) * 18)}" stroke="#d4af37" stroke-width="0.5"/>`; })}
      ${cast('M227 168a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 24, 0.45, 1.6)}${dome(236, 168, 9, ['#8a8e96', '#25282e', '#08090b'])}<circle cx="236" cy="168" r="3" fill="#00ff88" filter="${glowF(1.5, 2)}"/>
      ${call(104, 92, 86, 40, 'Judgement obelisk')}${call(176, 146, 160, 186, 'Sentinel')}${call(262, 126, 268, 96, 'the green beam')}${call(214, 76, 230, 50, 'the scar it leaves')}${call(236, 160, 260, 148, 'Enforcer')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
});
Object.assign(PIC, {
  // ---------------------------------------------------------------- the Remnant
  rem_ground() {
    return P(() => {
      const edge = y => 104 + Math.sin(y * 0.07) * 6;
      const spider = (x, y, a, sd, laser) => `<g transform="translate(${x} ${y}) rotate(${a})">${shd(4, 5, 9, 6, 0.5)}
        ${rep(6, k => { const s = k < 3 ? -1 : 1, j = k % 3 - 1; return `<path d="M${j * 3} ${s * 3}l${j * 4} ${s * 5}l${j * 3} ${s * 4}" stroke="#16161a" stroke-width="1.3" fill="none" stroke-linejoin="round"/><circle cx="${j * 7}" cy="${s * 8}" r="0.8" fill="#ff3a2a"/>`; })}
        ${dome(0, 0, 5, ['#6a6c74', '#22232a', '#050506'], { sh: 0.4 })}<circle cx="4" cy="0" r="1.6" fill="#ff3a2a" filter="${glowF(1.2, 2.2)}"/><circle cx="3" cy="-2" r="0.6" fill="#ff6a5a"/><circle cx="3" cy="2" r="0.6" fill="#ff6a5a"/>
        ${laser ? `<path d="M5 0L${laser} 0" stroke="#ff3a2a" stroke-width="3" opacity="0.4" filter="${bl(1.5)}"/><path d="M5 0L${laser} 0" stroke="#ffd0c8" stroke-width="0.8"/>` : ''}</g>`;
      return `${grass(81)}
      <!-- where it has landed the ground is stripped and laid in neat grey plates -->
      ${(def(`<clipPath id="remZone"><path d="M${f1(edge(0))} 0${rep(20, k => `L${f1(edge(k * 10 + 10))} ${k * 10 + 10}`)}L300 200L300 0Z"/></clipPath>`), '')}
      <g clip-path="url(#remZone)"><rect width="300" height="200" fill="#5a5a58"/>
        ${(() => { let o = ''; for (let y = 0; y < 200; y += 10) for (let x = 90; x < 300; x += 10) { seedAt(x * 3 + y * 7); const v = rnd(); o += `<rect x="${x + 0.3}" y="${y + 0.3}" width="9.4" height="9.4" fill="${v > 0.5 ? '#8a8a86' : v > 0.2 ? '#7a7a76' : '#6a6a66'}"/><path d="M${x + 0.3} ${y + 9.7}V${y + 0.3}H${x + 9.7}" stroke="#a8a8a4" stroke-width="0.4" fill="none"/>`; } return o; })()}
        <rect width="300" height="200" fill="#fff" filter="${tex(['#ffffff', '#d0d0cc', '#9a9a96'], { f: 0.3, seed: 4, k: 1.3 })}" style="mix-blend-mode:multiply" opacity="0.5"/>
        <path d="M120 0V200M180 0V200M240 0V200M90 60H300M90 140H300" stroke="#3a3a38" stroke-width="1.6"/></g>
      <path d="M${f1(edge(0))} 0${rep(20, k => `L${f1(edge(k * 10 + 10))} ${k * 10 + 10}`)}" stroke="#3a2a18" stroke-width="2.4" fill="none" filter="${bl(1)}"/>
      <!-- a strip-mining arm reaching out across the grass -->
      <rect x="30" y="74" width="${f1(edge(78) - 30)}" height="10" fill="#7a7a76"/><path d="M30 74h80M30 84h80" stroke="#3a3a38" stroke-width="0.8"/>
      <!-- the foundry: a black block, red light strips down its sides -->
      ${box(150, 34, 50, 40, 24, lgu([[0, '#3a3c44'], [0.6, '#1a1b20'], [1, '#08080a']], 150, 34, 200, 74), '#000', { f: M.metal(3), hl: 0.25 })}
      ${rep(4, k => `<rect x="${156 + k * 11}" y="38" width="1.6" height="32" fill="#ff2a1a" filter="${glowF(1.2, 2)}"/>`)}${glow(175, 54, 34, '#ff2a1a', 0.22)}
      ${box(160, 42, 14, 10, 4, '#2a2b30', '#000')}${box(180, 56, 12, 10, 4, '#2a2b30', '#000')}
      <!-- the relay spire: a black needle, a red beacon at its tip -->
      ${spireShd(262, 34, 5, 70, 0.55)}<path d="M262 24l7 10l-7 10l-7 -10z" fill="${lgu([[0, '#5a5c64'], [1, '#050506']], 255, 24, 269, 44)}" filter="${M.metal(5)}"/><path d="M262 24v20" stroke="#ff2a1a" stroke-width="0.8"/>
      ${glow(262, 34, 26, '#ff2a1a', 0.9)}<circle cx="262" cy="34" r="2.2" fill="#ffd8d0"/>${ringsOut(262, 34, 10, 2, 6, '#ff6a5a', 0.4, 0.6)}
      <!-- spider-probes: one sweeps the grass with its red scanner -->
      ${spider(40, 140, -20, 2, 52)}${spider(70, 120, 10, 3)}${spider(58, 170, -50, 4)}${spider(222, 118, 160, 5)}${spider(150, 172, 90, 6)}
      <!-- a converter eating a hill and leaving plates behind -->
      ${terrain('M186 168 Q200 140 222 152 Q236 164 226 182 Q204 190 186 168Z', ['#6a9a4a', '#4a7a34', '#2a4a1a'], { seed: 3 })}
      ${box(222, 156, 40, 22, 10, lgu([[0, '#c8c8c4'], [0.5, '#8a8a86'], [1, '#3a3a38']], 0, 156, 0, 178), '#1a1a18', { f: M.metal(7) })}<rect x="226" y="160" width="12" height="14" fill="#2a2a28"/><circle cx="232" cy="167" r="2" fill="#ff2a1a" filter="${glowF(1, 2)}"/>
      <path d="M222 160l-8 3v9l8 3z" fill="#5a5a58"/>${rep(3, k => `<path d="M${215 + k * 2} 164v7" stroke="#2a2a28" stroke-width="0.6"/>`)}
      <!-- a drone swarm -->
      ${rep(46, k => { seedAt(k + 200); return dot(24 + rr(0, 56), 18 + rr(0, 30), 0.9, '#1a1a1e', 0.35); })}
      ${call(56, 32, 64, 54, 'Drone swarm')}${call(175, 36, 150, 20, 'Foundry')}${call(262, 30, 236, 16, 'Relay spire')}${call(40, 140, 34, 108, 'Spider-probe')}${call(240, 160, 264, 142, 'Converter')}${call(150, 100, 140, 186, 'stripped ground')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.45, vig: 0.3, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Choir
  choir_ground() {
    return P(() => {
      const loop = (x0, y0, x1, y1, h, sd) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - h; return `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" stroke="#000" stroke-width="5" fill="none" opacity="0.35" transform="translate(${f1(h * 0.3)} ${f1(h * 0.4)})" filter="${bl(3)}"/>
        <path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" stroke="#ffd070" stroke-width="10" fill="none" opacity="0.3" filter="${bl(4)}"/>${helix(x0, y0, x1, y1, h * 0.5, 6, '#fff6e0', 1.4)}${glow(x0, y0, 14, '#fff0a0', 0.9)}${glow(x1, y1, 14, '#fff0a0', 0.9)}`; };
      return `<rect width="300" height="200" fill="#e86a10"/>
      ${starSurface(['#5a1004', '#c83a08', '#ff8a1a', '#ffd060', '#fff4c0'], 5, 'M0 0H300V200H0Z')}
      ${(() => { let o = ''; seedAt(77); for (let k = 0; k < 70; k++) { const x = rr(0, 300), y = rr(0, 200), r = rr(5, 12); o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${rgu([[0, '#fff0a0', 0.35], [0.8, '#ff8a1a', 0], [1, '#5a1004', 0.45]], x, y, r)}"/>`; } return o; })()}
      <!-- a dark spot, and the field lines it throws up -->
      <ellipse cx="90" cy="150" rx="16" ry="12" fill="${rgu([[0, '#1a0402'], [0.5, '#5a1404'], [1, '#c83a08', 0]], 90, 150, 18)}"/>
      ${loop(40, 140, 140, 136, 90, 1)}${loop(150, 178, 250, 168, 70, 2)}${loop(214, 112, 286, 118, 44, 3)}
      <!-- a strand dividing in two -->
      ${helix(180, 60, 220, 30, 10, 3, '#fff', 1)}${helix(180, 60, 230, 54, 6, 3, '#fff', 1)}${glow(180, 60, 12, '#fff', 0.8)}
      ${motes(50, 4, '#fff6c0', [0, 0, 300, 200], 0.9)}
      ${call(200, 46, 232, 22, 'a strand dividing')}${call(90, 94, 70, 60, 'a choir-loop: thinking')}${call(90, 150, 60, 186, 'a cool spot')}
      ${badge('ZOOMED IN (on their star)')}`;
    }, { bloom: 0.6, vig: 0.3, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Archive
  arch_ground() {
    return P(() => `${grass(91)}
      <!-- the gate of light: an arch of light over a bright floor; the grass round it is bleached -->
      <ellipse cx="128" cy="92" rx="54" ry="40" fill="#fff" opacity="0.25" filter="${bl(8)}"/>
      ${glow(128, 92, 70, '#e8e0ff', 0.75)}
      <ellipse cx="128" cy="96" rx="32" ry="20" fill="${rgu([[0, '#ffffff'], [0.6, '#e8e0ff', 0.9], [1, '#b8a8ff', 0.2]], 128, 96, 32)}"/>
      ${ringsOut(128, 96, 34, 3, 7, '#d8ccff', 0.6, 0.9, 0.62)}
      <path d="M98 96 A30 30 0 0 1 158 96" stroke="#fff" stroke-width="5" fill="none" filter="${glowF(3, 2.4)}"/>
      <path d="M98 96 A30 30 0 0 1 158 96" stroke="#000" stroke-width="5" fill="none" opacity="0.12" transform="translate(18 23)" filter="${bl(4)}"/>
      <!-- the data obelisk: dark violet, lavender bands of light, a long shadow -->
      ${spireShd(232, 64, 6, 80, 0.55)}${ao(232, 64, 8)}
      <path d="M232 52l8 12l-8 12l-8 -12z" fill="${lgu([[0, '#6a4ab8'], [0.5, '#2a1a5a'], [1, '#08041a']], 224, 52, 240, 76)}" filter="${M.metal(3)}"/>
      ${[0, 1, 2].map(k => `<path d="M${226 + k * 2} ${58 + k * 6}h${12 - k * 4}" stroke="#e0d0ff" stroke-width="1" filter="${glowF(1.2, 2.2)}"/>`).join('')}${glow(232, 64, 22, '#b8a8ff', 0.6)}
      ${rep(10, k => { seedAt(k + 40); return `<circle cx="${f1(220 + rr(0, 24))}" cy="${f1(50 + rr(0, 28))}" r="0.7" fill="#e8e0ff" filter="${glowF(1, 2)}"/>`; })}
      <!-- the avatar: a figure of light, veined with lightning; it throws no shadow -->
      ${glow(84, 150, 26, '#c8d8ff', 0.8)}
      <circle cx="84" cy="146" r="4" fill="#ffffff" filter="${glowF(2, 2.4)}"/><path d="M84 150q-6 3 -5 12h10q1 -9 -5 -12z" fill="#ffffff" filter="${glowF(2, 2.4)}"/>
      <path d="M78 156l-8 4M90 156l8 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" filter="${glowF(1.5, 2)}"/><path d="M84 150l-1 4l2 3l-2 4" stroke="#6aa8ff" stroke-width="0.6" fill="none"/>
      ${rock(30, 40, 7, 4)}${rock(270, 160, 8, 5)}${rock(250, 180, 5, 6)}
      ${call(128, 66, 110, 24, 'Gate of light')}${call(232, 52, 258, 30, 'Data obelisk')}${call(84, 142, 50, 120, 'Avatar')}
      ${badge('ZOOMED IN')}`, { bloom: 0.5, vig: 0.25, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Kraal Swarm
  kraal_ground() {
    return P(() => {
      const front = y => 120 + Math.sin(y * 0.06) * 18 + Math.sin(y * 0.17) * 6;
      const frontD = `M0 0L${f1(front(0))} 0${rep(20, k => `L${f1(front(k * 10 + 10))} ${k * 10 + 10}`)}L0 200Z`;
      const soldier = (x, y, a, sd) => `<g transform="translate(${x} ${y}) rotate(${a})">${shd(4, 5, 13, 6, 0.5)}
        ${rep(6, k => { const s = k < 3 ? -1 : 1, j = k % 3 - 1; return `<path d="M${j * 4} ${s * 2.5}l${j * 3 - 1} ${s * 6}l${j * 2} ${s * 4}" stroke="#2b1d14" stroke-width="1.1" fill="none"/>`; })}
        <ellipse cx="-8" rx="7" ry="4.2" fill="${rgu([[0, '#d8a060'], [0.6, '#8a5a24'], [1, '#2b1d14']], -10, -2, 8)}" filter="${M.chitin(sd)}"/>${rep(4, k => `<path d="M${-13 + k * 3} -3.6q1 3.6 0 7.2" stroke="#2b1d14" stroke-width="0.5" fill="none"/>`)}
        <ellipse cx="1" rx="3" ry="2.2" fill="#6a4418" filter="${M.chitin(sd + 1)}"/>
        <ellipse cx="6" rx="3.4" ry="3" fill="${rgu([[0, '#e8b070'], [1, '#3a2410']], 5, -1, 4)}" filter="${M.chitin(sd + 2)}"/>
        <path d="M9 -2q4 -1 5 2M9 2q4 1 5 -2" stroke="#efe0c0" stroke-width="0.9" fill="none"/><path d="M8 -2l6 -6M8 2l6 6" stroke="#2b1d14" stroke-width="0.5"/></g>`;
      return `${grass(101)}
      <!-- behind the front the land is stripped to cracked dirt -->
      <path d="${frontD}" fill="#fff" filter="${tex(['#8a6a44', '#5a4228', '#2e2014'], { f: 0.12, seed: 6, k: 1.5 })}"/>
      ${(def(`<clipPath id="krStrip"><path d="${frontD}"/></clipPath>`), '')}<g clip-path="url(#krStrip)"><path d="${rep(30, k => { seedAt(k + 7); return `M${f1(rr(0, 140))} ${f1(rr(0, 200))}l${f1(rr(-10, 10))} ${f1(rr(-8, 8))}l${f1(rr(-6, 6))} ${f1(rr(-6, 6))}`; })}" stroke="#1a1008" stroke-width="0.7" fill="none"/></g>
      <!-- the workers: thousands of small black bodies along the front -->
      ${(() => { seedAt(5); return rep(420, () => { const y = rr(0, 200), x = front(y) + rr(-26, 12) * Math.abs(rr(0.2, 1)); const a = rr(-40, 40); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.3" ry="0.7" fill="#120a04" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"/>`; }); })()}
      <!-- the spawning mound: a steaming cone of mud, soldiers pouring out -->
      ${cast('M24 76a26 22 0 1 0 52 0a26 22 0 1 0 -52 0', 16, 0.5, 2)}
      <ellipse cx="50" cy="76" rx="26" ry="22" fill="${rgu([[0, '#a8804a'], [0.5, '#6a4a28'], [1, '#2a1a0c']], 42, 66, 32)}" filter="${M.rock(4)}"/>
      <ellipse cx="52" cy="76" rx="7" ry="5.5" fill="#080402"/>${glow(52, 76, 10, '#70e000', 0.3)}
      <path d="M52 72Q64 56 84 52 Q100 48 116 54" stroke="#e8e2d8" stroke-width="8" fill="none" opacity="0.35" filter="${bl(3)}"/>
      ${soldier(78, 90, 20, 3)}${soldier(98, 70, -10, 4)}${soldier(110, 110, 10, 5)}${soldier(140, 140, 0, 6)}${soldier(132, 64, -20, 7)}
      <!-- acid on your wall: the stone foams and sinks -->
      ${box(204, 10, 10, 180, 8, lgu([[0, '#c8c0b4'], [1, '#7a746c']], 204, 0, 214, 0), '#3a3632', { f: M.rock(8) })}
      ${rep(18, k => `<path d="M204 ${10 + k * 10}h10" stroke="#5a544e" stroke-width="0.5"/>`)}
      <ellipse cx="208" cy="132" rx="12" ry="16" fill="#1a2a04"/>${glow(208, 132, 22, '#70e000', 0.9)}
      <path d="M196 120q8 4 6 12q-4 8 4 16M214 118q-4 10 2 16" stroke="#c8ff6a" stroke-width="1.2" fill="none" filter="${glowF(1.5, 2)}"/>${rep(8, k => { seedAt(k + 60); return `<circle cx="${f1(200 + rr(0, 18))}" cy="${f1(120 + rr(0, 26))}" r="${f1(rr(0.8, 2))}" fill="#eaffa0" opacity="0.8"/>`; })}
      ${soldier(186, 128, 0, 9)}${soldier(180, 150, 10, 10)}
      <!-- your house, the swarm already on it -->
      ${box(250, 60, 28, 22, 12, lgu([[0, '#d8c4a8'], [1, '#8a7258']], 0, 60, 0, 82), '#4a3a28', { f: M.cloth(4) })}<path d="M250 71h28" stroke="#8a3a2a" stroke-width="12" opacity="0.85"/><path d="M250 71h28" stroke="#c8604a" stroke-width="1"/>
      ${rep(14, k => { seedAt(k + 120); return `<ellipse cx="${f1(250 + rr(0, 28))}" cy="${f1(60 + rr(0, 22))}" rx="1.3" ry="0.7" fill="#120a04"/>`; })}
      ${pill(214, 186, '☣ 48,000 Kraal', '#c8ff6a', 'rgba(20,14,6,0.9)')}
      ${call(50, 70, 64, 34, 'Spawning mound')}${call(110, 110, 132, 92, 'Soldiers')}${call(118, 160, 70, 186, 'Workers: they strip the land')}${call(208, 132, 248, 120, 'acid eating your wall')}${call(264, 64, 264, 44, 'your house')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.4, vig: 0.25, grain: 0.04 });
  },
});
Object.assign(PIC, {
  // ---------------------------------------------------------------- Void Leviathans (in orbit: they never touch ground)
  lev_ground() {
    return P(() => `${space(321, { nebA: 0.25 })}
      ${planet(150, 330, 172, { pal: PL.earth, f: 3, seed: 27, atmo: '#8fd0ff', lx: -0.3, ly: -1, clouds: 0.55, night: '#ffcf7a' })}
      <!-- the asteroid belt it came through -->
      ${(() => { seedAt(12); return rep(16, () => { const x = rr(244, 300), y = rr(30, 120), r = rr(2, 7); return `<path d="${cr([[x - r, y], [x - r * 0.4, y - r], [x + r, y - r * 0.6], [x + r * 0.8, y + r * 0.7], [x - r * 0.3, y + r]], true)}" fill="#fff" filter="${tex(PL.rock, { f: 0.3, seed: Math.floor(x + y) })}"/>${rnd() > 0.6 ? `<circle cx="${f1(x + r * 0.5)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.55)}" fill="#04050a"/>` : ''}`; }); })()}
      <!-- your station: it smells the metal; rings show the leviathan sensing it -->
      ${ringsOut(206, 92, 10, 4, 8, '#8ab8ff', 0.6, 0.9)}
      <g transform="translate(206 92)">${shd(6, 8, 24, 8, 0.2)}
        ${[-1, 1].map(s => `<rect x="${s > 0 ? 6 : -30}" y="-5" width="24" height="10" fill="${lgu([[0, '#6a9ae0'], [1, '#1a3a7a']], 0, -5, 0, 5)}" filter="${M.metal(3)}"/>${rep(4, k => `<path d="M${(s > 0 ? 6 : -30) + k * 6} -5v10" stroke="#0a1a3a" stroke-width="0.5"/>`)}`).join('')}
        <rect x="-6" y="-14" width="12" height="28" rx="2" fill="${lgu([[0, '#f0f4fa'], [1, '#7a8aa0']], -6, 0, 6, 0)}" filter="${M.metal(4)}"/>${dome(0, 0, 4, ['#fff', '#c8d4e4', '#4a5a70'])}<circle cx="0" cy="-10" r="1" fill="#ff4a3a"/><circle cx="0" cy="10" r="1" fill="#4aff8a"/></g>
      <!-- the leviathan: a galaxy for a skin, spines along its back, its mouth opening -->
      ${glow(170, 96, 30, '#ff8ad8', 0.5)}
      ${leviathan(-6, 96, 0.72, 11)}
      ${pill(206, 124, 'your station')}${pill(96, 140, 'Void Leviathan, 3 km')}${pill(258, 140, 'asteroid belt')}
      ${badge('ZOOMED IN (orbit)')}`, { bloom: 0.5, vig: 0.25, grain: 0.02 });
  },
  // ---------------------------------------------------------------- the Gravemaw
  maw_ground() {
    return P(() => `${ground(['#6e5c44', '#64523c', '#7a684e', '#5a4a36'], 20, 111, { tp: ['#ffffff', '#d0c4b0', '#7a6a54'], ta: 0.6, ra: 0.55 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#2a2018', { f: 0.04, seed: 3, k: 3, mid: 0.55 })}" opacity="0.5"/>
      <!-- your mine: busy, loud, and so a meal -->
      ${box(132, 74, 36, 26, 14, lgu([[0, '#a8b0bc'], [1, '#4a505a']], 0, 74, 0, 100), '#22262c', { f: M.metal(3) })}
      <circle cx="150" cy="87" r="7" fill="${rgu([[0, '#000'], [1, '#2a2018']], 150, 87, 7)}"/><path d="M140 76L160 98M160 76L140 98" stroke="#7a828e" stroke-width="1.6"/>
      ${glow(160, 80, 8, '#ffd070', 0.7)}<circle cx="160" cy="80" r="1.2" fill="#fff4c0"/>
      <!-- the ground cracking up under it: something is coming -->
      ${crackGlow('M150 100 L142 118 L148 128 L138 146 M150 100 L162 116 L158 130 M150 100 L128 108 L118 102', '#3a1808', '#6a3a20', 1.6)}
      <path d="M150 100 L142 118 L148 128 L138 146 M150 100 L162 116 L158 130 M150 100 L128 108 L118 102" stroke="#0a0604" stroke-width="1.6" fill="none"/>
      <!-- the listening-fingers: pale, jointed, pushed up in a ring round the mine; their shadows are long -->
      ${rep(14, k => { const a = k / 14 * 6.283, x = 150 + Math.cos(a) * 60, y = 90 + Math.sin(a) * 46; return `${spireShd(x, y, 2.4, 30, 0.5)}${ao(x, y, 4.5)}<path d="M${f1(x - Math.cos(a) * 3)} ${f1(y - Math.sin(a) * 3)}L${f1(x + Math.cos(a) * 4)} ${f1(y + Math.sin(a) * 4)}" stroke="#d8ccc0" stroke-width="5" stroke-linecap="round"/>${dome(x, y, 3.6, ['#fff', '#e8dcd0', '#7a6458'], { sh: 0.4 })}<path d="M${f1(x + Math.cos(a) * 3)} ${f1(y + Math.sin(a) * 3)}q${f1(Math.cos(a + 1.2) * 3)} ${f1(Math.sin(a + 1.2) * 3)} ${f1(Math.cos(a) * 5)} ${f1(Math.sin(a) * 5)}" stroke="#2a1a14" stroke-width="1.2" fill="none" stroke-linecap="round"/>`; })}
      <!-- where a hauler was: a crater with drag marks -->
      <ellipse cx="52" cy="152" rx="24" ry="18" fill="${rgu([[0, '#040202'], [0.6, '#1e1610'], [1, '#5a4a36', 0]], 52, 152, 26)}"/>
      ${rep(10, k => { seedAt(k + 5); const a = rr(0, 6.28); return rock(52 + Math.cos(a) * 26, 152 + Math.sin(a) * 20, rr(2, 3.5), k + 30, ['#9a8a72', '#5a4a38', '#2a2018']); })}
      <path d="M74 150 Q100 148 126 158 M72 158 Q98 160 122 170" stroke="#3a2a1a" stroke-width="2.2" fill="none"/>
      <!-- an eating tentacle lying out of the ground: a maw on a many-legged arm -->
      ${cast('M30 182 Q70 150 120 156', 10, 0.5, 4)}
      ${mawArm([30, 182], [56, 150], [92, 168], [122, 150], 12, 9, 23, { n: 12, head: 18 })}
      ${call(206, 90, 252, 66, 'listening-fingers')}${call(150, 78, 150, 34, 'your mine')}${call(52, 148, 58, 116, 'where a hauler was')}${call(116, 152, 150, 186, 'eating tentacle')}${call(158, 128, 206, 140, 'the ground cracking')}
      ${badge('ZOOMED IN')}`, { bloom: 0.3, vig: 0.35, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Bloom
  bloom_ground() {
    return P(() => {
      const edgeD = 'M0 0 H150 Q176 30 164 64 Q190 96 172 130 Q192 168 160 200 H0Z';
      return `${grass(121)}
      <!-- your wheat field, half eaten -->
      ${box(196, 12, 92, 58, 2, lgu([[0, '#e8d070'], [1, '#b8962a']], 0, 12, 0, 70), '#6a5418', { f: M.cloth(3) })}${rep(18, k => `<path d="M${200 + k * 5} 14v54" stroke="#9a7a24" stroke-width="0.7"/>`)}
      ${bloomFilm('M196 12 H234 Q224 34 232 52 Q214 62 196 70Z', 23)}
      <!-- the film: raw red, wet, veined; it creeps on with tendrils -->
      ${bloomFilm(edgeD, 21)}
      <path d="${edgeD}" fill="none" stroke="#ff4a6a" stroke-width="2" opacity="0.5" filter="${bl(2)}"/>
      ${(() => { seedAt(4); return rep(60, () => { const y = rr(0, 200), x0 = 166 + Math.sin(y * 0.05) * 12; return `<path d="M${f1(x0)} ${f1(y)} q${f1(rr(4, 10))} ${f1(rr(-4, 4))} ${f1(rr(10, 26))} ${f1(rr(-6, 6))}" stroke="#a8182a" stroke-width="${f1(rr(0.5, 1.5))}" fill="none"/>`; }); })()}
      <!-- glowing bulbs on their stalks (each throws a little shadow; they are full of spores) -->
      ${[[110, 40], [124, 56], [96, 64], [132, 28], [40, 130], [58, 150], [130, 120], [24, 40], [80, 180]].map(([x, y], i) => `${spireShd(x, y, 1, 14, 0.4)}${glow(x, y, 12, '#ff4a6a', 0.7)}${dome(x, y, 3.6, ['#ffe8ee', '#ff4a6a', '#6a0a1a'])}`).join('')}
      <!-- a fruiting tower: a thick round stalk, puffing spores downwind -->
      ${spireShd(72, 88, 8, 46, 0.55)}${ao(72, 88, 12)}${dome(72, 88, 11, ['#ffb0c0', '#c8203a', '#3a0410'], { f: M.wet(5) })}<circle cx="72" cy="88" r="4" fill="#3a0410"/>
      <path d="M72 88 Q96 70 128 72 Q150 74 176 64" stroke="#ff9ab0" stroke-width="14" fill="none" opacity="0.28" filter="${bl(6)}"/>
      <!-- your firebreak: a burnt strip, and fire holding the edge -->
      <path d="M230 96 V200" stroke="#1a100a" stroke-width="16"/><path d="M230 96 V200" stroke="#fff" stroke-width="16" filter="${tex(['#3a2a1a', '#1a100a', '#000'], { f: 0.3, seed: 6 })}" opacity="0.6"/>
      ${rep(9, k => `${glow(226 + (k % 3) * 4, 104 + k * 11, 10, '#ff9a2a', 0.6)}<path d="M${226 + (k % 3) * 4} ${104 + k * 11} q2 -6 0 -10 q4 4 2 10z" fill="#ffd060" filter="${glowF(2, 2)}"/>`)}
      ${call(72, 78, 50, 34, 'Fruiting tower')}${call(124, 56, 140, 92, 'spore bulbs')}${call(176, 118, 120, 186, 'the edge: tendrils')}${call(254, 40, 262, 86, 'your field')}${call(232, 150, 262, 186, 'a firebreak holds it')}
      ${badge('ZOOMED IN')}`;
    }, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
});

// ================================================================ round 6 (2026-12-14): units
// The owner: each alien species gets "a standard in-game design for one of the aliens, at least one or more soldier
// units with their own designs and looks in game, as well as designs for a Porter unit when necessary for that species".
// One picture each (<id>_units), seen from above at the zoomed-in scale of the other in-game views, light from the top
// left. Built on what the races already had (their units lists); new units are named in RACES.
const UG = (x, y, a, s, body) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`;
const ulab = (x, y, t, sub) => `${T(x, y, t, '#fff', 7.4, 'middle', 800)}${sub ? T(x, y + 8, sub, '#f2c14e', 5.6, 'middle', 700) : ''}`;
const plate = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="rgba(0,0,0,0.42)"/>`;
// three or four units in a row, each with its name and role underneath
const urow = (items) => items.map(([x, body, name, role]) => { const w = Math.max(64, name.length * 4.6 + 10, (role || '').length * 3.2 + 10); return `${body}${plate(x - w / 2, 160, w, 20)}${ulab(x, 169, name, role)}`; }).join('');
const legsN = (n, r, len, col, w = 1.1, spread = 1.2, a0 = -2.15) => rep(n, k => { const a = a0 + (n > 1 ? k / (n - 1) : 0.5) * spread, c = Math.cos(a), s = Math.sin(a); return `<path d="M${f1(c * r)} ${f1(s * r)}l${f1(c * len)} ${f1(s * len)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${f1(c * r)} ${f1(-s * r)}l${f1(c * len)} ${f1(-s * len)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; });   // legs on both flanks (up and down)

Object.assign(PIC, {
  // ---------------------------------------------------------------- the Vel'Shari
  velshari_units() {
    return P(() => {
      // a Vel'Shari from above: the eyed tail fanned behind, four thin legs, two arms, the curved neck, the crest
      const trader = (armour) => `${shd(3, 4, 16, 6, 0.45)}
        ${rep(7, k => { const a = 2.51 + k * 0.21; return `<path d="M-6 0L${f1(-6 + Math.cos(a) * (20-Math.abs(k-3)*2))} ${f1(Math.sin(a) * 16)}" stroke="${k%2?"#362065":"#19548a"}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${f1(-6 + Math.cos(a) * (19-Math.abs(k-3)*2))}" cy="${f1(Math.sin(a) * 15)}" r="1.6" fill="#f2c14e"/><circle cx="${f1(-6 + Math.cos(a) * (19-Math.abs(k-3)*2))}" cy="${f1(Math.sin(a) * 15)}" r="0.7" fill="#2a6adf"/>`; })}
        ${[[-3, -1], [-1, 1], [2, -1], [4, 1]].map(([x, s]) => `<path d="M${x} 0q1 ${s * 6} ${s * 1} ${s * 10}" stroke="#4a2a7a" stroke-width="1" fill="none"/>`).join('')}
        <ellipse rx="8" ry="4.6" fill="${rgu([[0, '#b78ae6'], [0.5, '#6a3aa6'], [1, '#2a1048']], -2, -2, 10)}" filter="${M.flesh(6)}"/>
        <path d="M-4 -2q4 -1.6 8 0M-4 1q4 1.4 8 0" stroke="#7fd0ff" stroke-width="0.5" fill="none" opacity="0.7"/>
        ${armour ? `<path d="M-7 -4L2 -6 7 0 2 6 -7 4 -4 0Z" fill="${lgu([[0, '#fff2b8'], [0.5, '#d4af37'], [1, '#6a4a10']], 0, -4, 0, 4)}" filter="${M.metal(7)}" opacity="0.95"/><path d="M-6 0h13" stroke="#6a4a10" stroke-width="0.5"/>` : ''}
        <path d="M5 -3q5 -6 8 -3M5 3q5 6 8 3" stroke="#6a3aa6" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M5 0C10 -9 13 1 18 -1" stroke="#6a3aa6" stroke-width="3" fill="none" stroke-linecap="round"/>
        <ellipse cx="18" cy="-1" rx="2.8" ry="2.2" fill="#8a5ac8"/><path d="M20 -2Q26 -3 25 1L23 0L20 1Z" fill="#f2c14e"/>
        ${rep(5, k => `<path d="M17 ${-2 + k}q-4 -4 -${6+k} ${-7+k*1.65}" stroke="${k % 2 ? '#f2c14e' : '#e0402a'}" stroke-width="0.9" stroke-linecap="round"/>`)}
        ${armour ? `<path d="M10 4L26 -9" stroke="#3a2a10" stroke-width="1.1"/><path d="M25 -10l3 -2.4l-0.6 3.4z" fill="#7fe0ff" filter="${glowF(1, 2)}"/>` : ''}`;
      const skiff = () => `${cast('M-14 0l8 -7h16l6 7l-6 7h-16z', 6, 0.45)}<path d="M-14 0l8 -7h16l6 7l-6 7h-16z" fill="${lgu([[0, '#fff2b8'], [0.5, '#d4af37'], [1, '#5a3a08']], 0, -7, 0, 7)}" filter="${M.metal(9)}"/>
        <path d="M-10 0h24" stroke="#6a4a10" stroke-width="0.6"/>${dome(2, 0, 3.4, ['#dff6ff', '#3a9adf', '#0a2a5a'])}${glow(2, 0, 9, '#4cc9f0', 0.6)}
        <path d="M14 -3h10M14 3h10" stroke="#3a2a10" stroke-width="1.3"/><circle cx="24" cy="-3" r="0.9" fill="#7fe0ff"/><circle cx="24" cy="3" r="0.9" fill="#7fe0ff"/>
        <path d="M-14 0q-6 -2 -10 0q4 2 10 0" fill="#7fe0ff" opacity="0.5" filter="${bl(1)}"/>`;
      return `${ground(['#d8c89a', '#cdbb88', '#e2d4a8', '#c4b07c'], 20, 140, { tp: ['#ffffff', '#efe2c0', '#a89870'], ta: 0.5 })}
      ${water(0, 0, 300, 26, 12)}<path d="M0 26 Q80 32 150 25 T300 28 V22 H0Z" fill="#e8dcb8" opacity="0.8"/>
      ${urow([[44, UG(44, 100, -20, 1.25, trader(false)), 'Vel\'Shari', 'standard'], [116, UG(116, 100, -20, 1.33, trader(true)), 'Plume-guard', 'soldier'],
        [186, UG(186, 98, -10, 1.3, skiff()), 'Escort skiff', 'soldier (hired)'], [258, UG(258, 100, -10, 1.15, vsSledArt()), 'Sail-sled', 'porter']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Lumen
  lumen_units() {
    return P(() => {
      const colony = (k = 1, flash = false) => `${rep(5, j => `<circle cx="${f1(-6 - j * 4.4)}" cy="${f1(Math.sin(j * 1.2) * 3.4)}" r="${f1(2.2 - j * 0.25)}" fill="${rgu([[0, '#fff0f8'], [0.6, '#d68ac8'], [1, '#5a2a6a']], -6 - j * 4.4, 0, 3)}"/>`)}
        ${rep(6, j => { const a = j / 6 * 6.28; return `<circle cx="${f1(Math.cos(a) * 5.6)}" cy="${f1(Math.sin(a) * 5.6)}" r="4.1" fill="${rgu([[0, '#fff8e0', 0.95], [0.7, '#c8e8ff', 0.5], [1, '#88b8e8', 0.2]], Math.cos(a) * 5.6 - 1, Math.sin(a) * 5.6 - 1, 4)}" stroke="#a8c8f0" stroke-width="0.4"/>`; })}
        ${glow(0, 0, flash ? 22 : 12, flash ? '#ffffff' : '#7ae0ff', flash ? 1 : 0.8)}${dome(0, 0, 4.2, ['#ffffff', '#7ae0ff', '#2a5a9a'])}
        ${rep(3, j => `<circle r="${7 + j * 4}" fill="none" stroke="${flash ? '#fff' : ['#7ae0ff', '#c68aff', '#ffd06a'][j]}" stroke-width="${flash ? 1.2 : 0.6}" opacity="${0.7 - j * 0.18}"/>`)}`;
      const pod = () => `${rep(4, j => `${shd(-12 + j * 8 + 6, 12, 4, 2, 0.25)}<circle cx="${-12 + j * 8}" cy="${j % 2 ? -3 : 1}" r="4.4" fill="${rgu([[0, '#fffaf0', 0.95], [0.7, '#e8d8b8', 0.6], [1, '#a89878', 0.4]], -13 + j * 8, -2, 5)}" stroke="#b8a888" stroke-width="0.4"/>`)}
        <path d="M-12 4L-4 12L4 12L12 4" stroke="#8a7a5a" stroke-width="0.5" fill="none"/>${box(-6, 9, 12, 7, 2, lgu([[0, '#c8b8e8'], [1, '#6a5a9a']], 0, 9, 0, 16), '#3a2a5a')}
        <path d="M-6 12.5h12M0 9v7" stroke="#3a2a5a" stroke-width="0.4"/>`;
      return `<rect width="300" height="200" fill="${lgu([[0, '#e8b070'], [0.4, '#f0d0a0'], [0.7, '#d89a60'], [1, '#b87040']], 0, 0, 0, 200)}"/>
      <rect width="300" height="200" fill="#fff" filter="${cloud('#fff0d8', { f: 0.02, seed: 31, k: 4, mid: 0.55 })}" opacity="0.7"/>
      ${urow([[60, UG(60, 96, 0, 1.86, colony()), 'Lumen colony', 'standard'],
        [150, `${UG(140, 86, 0, 0.9, colony(1, true))}${UG(164, 96, 0, 0.75, colony(1, true))}${UG(146, 112, 0, 0.8, colony(1, true))}`, 'Glare-swarm', 'defence (retaliation only)'],
        [240, UG(240, 96, -16, 1.34, pod()), 'Drift-pod', 'porter']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.4, vig: 0.2, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Stoneborn
  stone_units() {
    return P(() => {
      const born = (guard) => `${shd(4, 6, 16, 8, 0.5)}${legsN(3, 7, 9, '#3a3632', 3.1)}
        <ellipse rx="${guard ? 14 : 12}" ry="${guard ? 10 : 8.4}" fill="${rgu([[0, '#9a8e84'], [0.5, '#5a4e46'], [1, '#2a2420']], -4, -4, 16)}" filter="${M.rock(4)}"/>
        <ellipse rx="${guard ? 14 : 12}" ry="${guard ? 10 : 8.4}" fill="#fff" filter="${tex(['#c86a3a', '#7a4a2a', '#3a2a20'], { f: 0.35, seed: 7, k: 2 })}" opacity="0.35"/>
        ${guard ? rep(10, k => { const a = k / 10 * 6.28; return `<circle cx="${f1(Math.cos(a) * 11)}" cy="${f1(Math.sin(a) * 7.6)}" r="1.6" fill="${rgu([[0, '#d8d4cc'], [1, '#4a4642']], Math.cos(a) * 11 - 0.6, Math.sin(a) * 7.6 - 0.6, 2)}"/>`; }) + `<path d="M-12 0h24" stroke="#2a2420" stroke-width="1.4"/><path d="M-10 -5h20M-10 5h20" stroke="#2a2420" stroke-width="0.7"/>` : ''}
        ${rep(5, k => `<path d="M${-8 + k * 4} -1l1.8 ${-5-Math.min(k,4-k)*2}l1.8 ${5+Math.min(k,4-k)*2}l-1.8 3z" fill="${lgu([[0, '#dff6ff'], [0.5, '#4cc9f0'], [1, '#1a5a8a']], 0, -5, 0, 2)}"/>`)}${glow(0, -2, 10, '#4cc9f0', 0.35)}
        <ellipse cx="${guard ? 14 : 12}" cy="0" rx="3.6" ry="4.2" fill="${rgu([[0, '#8a8078'], [1, '#2a2420']], 11, -1, 5)}"/><circle cx="${guard ? 15.6 : 13.6}" cy="-1.6" r="0.7" fill="#ff9a3a"/><circle cx="${guard ? 15.6 : 13.6}" cy="1.6" r="0.7" fill="#ff9a3a"/>`;
      const tracks = (w, h) => `<rect x="${-w / 2}" y="${-h / 2 - 3}" width="${w}" height="3.4" rx="1.4" fill="#2a2622"/><rect x="${-w / 2}" y="${h / 2 - 0.4}" width="${w}" height="3.4" rx="1.4" fill="#2a2622"/>${rep(Math.floor(w / 2.4), k => `<path d="M${-w / 2 + k * 2.4} ${-h / 2 - 3}v3.4M${-w / 2 + k * 2.4} ${h / 2 - 0.4}v3.4" stroke="#5a544c" stroke-width="0.5"/>`)}`;
      const siege = () => `${cast('M-14 -9h26l10 9l-10 9h-26z', 8, 0.5)}${tracks(28, 16)}${box(-14, -8, 24, 16, 6, lgu([[0, '#8a6a4a'], [1, '#3a2a1a']], 0, -8, 0, 8), '#1a120a', { f: M.metal(6) })}
        <path d="M10 -7L26 0L10 7z" fill="${lgu([[0, '#e8e4dc'], [0.5, '#8a8680'], [1, '#2a2622']], 10, -7, 10, 7)}" filter="${M.metal(4)}"/>${rep(4, k => `<path d="M${12 + k * 3.4} ${-5.6 + k * 1.3}l2 ${11.2 - k * 2.6}" stroke="#3a3632" stroke-width="0.6"/>`)}
        ${rep(4, k => `<path d="M${-10 + k * 5} -6v12" stroke="#2a1a10" stroke-width="0.6"/>`)}${glow(-6, 0, 6, '#ff7a2a', 0.5)}`;
      const train = () => rep(3, k => `<g transform="translate(${-21 + k * 20} 0)">${cast('M-8.5 -7h17v14h-17z', 5, 0.45)}${tracks(17, 12)}${box(-8.5, -6, 17, 12, 4, lgu([[0, '#6a6a72'], [1, '#2a2a30']], 0, -6, 0, 6), '#141418', { f: M.metal(6 + k) })}
        ${k ? `<path d="M-13 0h5" stroke="#1a1a1e" stroke-width="1.6"/>` + rep(5, j => `<circle cx="${-5 + (j % 3) * 4.6}" cy="${-2.4 + (j > 2 ? 4.6 : 0)}" r="2" fill="${rgu([[0, '#e8a06a'], [1, '#6a3a1a']], -6 + (j % 3) * 4.6, -3, 3)}"/>`) : `<path d="M-8.5 -6l-4 6l4 6" fill="#ff9a3a" opacity="0.8"/>${glow(0, 0, 5, '#ff9a3a', 0.6)}`}</g>`);
      return `${ground(['#6e6458', '#7a6e60', '#645a4e', '#84786a'], 20, 77, { tp: ['#ffffff', '#cfc4b4', '#6a5e50'], ta: 0.55 })}
      ${rock(14, 30, 9, 5, ['#9a8e80', '#5a5046', '#2a2420'])}${rock(286, 44, 8, 9, ['#9a8e80', '#5a5046', '#2a2420'])}
      ${urow([[42, UG(42, 98, -15, 1.25, born(false)), 'Stoneborn', 'standard'], [110, UG(110, 98, -15, 1.39, born(true)), 'Shellguard', 'soldier'],
        [178, UG(178, 98, -10, 1.2, siege()), 'Siege-crawler', 'soldier (bores under walls)'], [256, UG(256, 98, 0, 0.95, train()), 'Crawler-train', 'porter']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.25, vig: 0.3, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Mycelari
  myco_units() {
    return P(() => {
      const cap = (r, c, vein) => `${spireShd(0, 0, r * 0.5, r * 1.6, 0.45)}${ao(0, 0, r)}${dome(0, 0, r, c, { f: M.soft(r) })}
        ${rep(9, k => { const a = k / 9 * 6.28; return `<path d="M0 0Q${f1(Math.cos(a+.45)*r*.62)} ${f1(Math.sin(a+.45)*r*.62)} ${f1(Math.cos(a) * r * 0.92)} ${f1(Math.sin(a) * r * 0.92)}" stroke="${vein}" stroke-width="${f1(r * 0.05)}" opacity="0.8" filter="${glowF(1, 1.6)}"/>`; })}
        <circle r="${f1(r * 0.98)}" fill="none" stroke="${vein}" stroke-width="${f1(r * 0.08)}" opacity="0.6" filter="${glowF(1.5, 1.8)}"/><circle r="${f1(r * 0.22)}" fill="${c[0]}" opacity="0.7"/>`;
      const walker = () => `${shd(3, 5, 17, 8, 0.35)}<path d="M-16 2Q-18 -8 -6 -10Q6 -14 14 -6Q20 2 12 8Q0 14 -10 10Q-18 8 -16 2z" fill="${rgu([[0, '#fff0a0'], [0.6, '#e8c040'], [1, '#8a6a10']], -4, -6, 18)}" filter="${M.wet(5)}"/>
        ${rep(7, k => { const a = k / 7 * 6.28; return `<path d="M${f1(Math.cos(a) * 12)} ${f1(Math.sin(a) * 8)}q${f1(Math.cos(a) * 4)} ${f1(Math.sin(a) * 2)} ${f1(Math.cos(a) * 7)} ${f1(Math.sin(a) * 5)}" stroke="#d8b030" stroke-width="1.6" fill="none" stroke-linecap="round"/>`; })}
        ${[[-6, -4], [2, -5], [-2, 3], [7, 1]].map(([x, y]) => box(x, y, 5, 4, 2, lgu([[0, '#c8a070'], [1, '#7a5430']], 0, y, 0, y + 4), '#4a3018')).join('')}`;
      return `${ground(['#2e2a3a', '#3a3446', '#262230', '#423a50'], 20, 93, { tp: ['#ffffff', '#a89ac0', '#3a3446'], ta: 0.5 })}
      ${(() => { seedAt(5); return rep(40, () => `<path d="M${f1(rr(0, 300))} ${f1(rr(0, 160))}q${f1(rr(-20, 20))} ${f1(rr(-10, 10))} ${f1(rr(-40, 40))} ${f1(rr(-20, 20))}" stroke="#d8d0e8" stroke-width="0.5" fill="none" opacity="0.35"/>`); })()}
      ${urow([[50, UG(50, 92, 0, 1, cap(26, ['#e8c8ff', '#8a4ad8', '#2a0a5a'], '#7ae0ff')), 'Speaker', 'standard'],
        [128, `${UG(120, 96, 0, 1, cap(14, ['#c8e8a0', '#5a8a3a', '#1a3a10'], '#d8ff7a'))}${UG(140, 86, 0, 1, cap(9, ['#c8e8a0', '#5a8a3a', '#1a3a10'], '#d8ff7a'))}<circle cx="140" cy="112" r="16" fill="#c8ff7a" opacity="0.25" filter="${bl(5)}"/>`, 'Sporeguard', 'soldier (poison spores)'],
        [196, rep(4, k => `${dome(178 + k * 12, 100 + (k % 2) * 8, 3.4, ['#f0ead0', '#b8a880', '#5a4a30'])}<circle cx="${178 + k * 12}" cy="${100 + (k % 2) * 8}" r="5" fill="none" stroke="#3a3446" stroke-width="1.6" opacity="0.6"/>`), 'Puffball mines', 'soldier (buried)'],
        [262, UG(262, 98, -10, 1.15, walker()), 'Walker', 'porter']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.45, vig: 0.35, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Thalassi
  thal_units() {
    return P(() => {
      const thal = (armour) => `${rep(8, k => { const a = k / 8 * 6.28 + 0.2, b = a + (k%2 ? .73 : .31); return `<path d="M${f1(Math.cos(a) * 5)} ${f1(Math.sin(a) * 5)}Q${f1(Math.cos(a) * 14)} ${f1(Math.sin(a) * 14)} ${f1(Math.cos(b) * 20)} ${f1(Math.sin(b) * 20)}" stroke="${lgu([[0, '#6a5ad8'], [1, '#2a6ab8']], 0, 0, 20, 0)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${rep(3, j => `<circle cx="${f1(Math.cos(a + j * 0.12) * (9 + j * 4))}" cy="${f1(Math.sin(a + j * 0.12) * (9 + j * 4))}" r="0.7" fill="#ffd060" filter="${glowF(0.8, 2)}"/>`)}`; })}
        <ellipse rx="7" ry="8.4" fill="${rgu([[0, '#b8a8ff'], [0.5, '#5a4ab8'], [1, '#1a1a5a']], -2, -3, 10)}" filter="${M.wet(4)}"/>
        ${armour ? `<ellipse rx="7.6" ry="9" fill="none" stroke="${lgu([[0, '#f0e8c0'], [1, '#8a7a4a']], 0, -9, 0, 9)}" stroke-width="2.2"/><path d="M0 -9L-4 0 0 9 4 0Z" stroke="#c8b880" stroke-width="1"/>` : ''}
        ${rep(6, k => `<circle cx="${f1(Math.cos(k) * 4)}" cy="${f1(Math.sin(k * 1.7) * 5)}" r="0.8" fill="#ffd060" filter="${glowF(1, 2)}"/>`)}`;
      const eel = () => `<path d="M-26 0C-18 -10 -8 10 0 0S18 -10 26 0" stroke="${lgu([[0, '#1a3a5a'], [1, '#3a8aa8']], -26, 0, 26, 0)}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M-26 0C-18 -10 -8 10 0 0S18 -10 26 0" stroke="#7ae0ff" stroke-width="0.8" fill="none" opacity="0.8"/>
        <ellipse cx="27" cy="0" rx="3.6" ry="2.6" fill="#2a6a88"/><circle cx="28.4" cy="-1" r="0.6" fill="#fff"/>
        ${rep(5, k => `<path d="M${-20 + k * 10} ${k % 2 ? -6 : 6}l2 ${k % 2 ? -4 : 4}l-3 1l2 ${k % 2 ? -4 : 4}" stroke="#bff4ff" stroke-width="0.7" fill="none" filter="${glowF(1, 2.2)}"/>`)}${glow(0, 0, 22, '#4cc9f0', 0.45)}`;
      const jet = () => `<path d="M-20 0Q-14 -8 4 -6Q16 -4 20 0Q16 4 4 6Q-14 8 -20 0z" fill="${lgu([[0, '#c8d8e8'], [0.5, '#5a7a98'], [1, '#1a2a3a']], 0, -8, 0, 8)}" filter="${M.wet(6)}"/>
        ${rep(6, k => `<path d="M-18 ${-3 + k * 1.2}q-6 ${-2 + k} -12 ${-3 + k * 1.4}" stroke="#6a8aa8" stroke-width="1" fill="none"/>`)}${glow(-24, 0, 8, '#7ae0ff', 0.6)}
        ${box(-6, -3.4, 12, 6.8, 1, lgu([[0, '#e8c070'], [1, '#8a6a2a']], 0, -3, 0, 4), '#4a3a10')}<circle cx="12" cy="0" r="2" fill="#ffd060" filter="${glowF(1, 2)}"/>`;
      return `<rect width="300" height="200" fill="${rgu([[0, '#1a3a6a'], [0.6, '#0e1e3e'], [1, '#04081a']], 150, 60, 220)}"/>
      ${(() => { seedAt(9); return rep(40, () => `<circle cx="${f1(rr(0, 300))}" cy="${f1(rr(0, 155))}" r="${f1(rr(0.3, 1.2))}" fill="#7ae0ff" opacity="${f1(rr(0.2, 0.7))}"/>`); })()}
      ${urow([[46, UG(46, 92, 0, 1.25, thal(false)), 'Thalassi', 'standard'], [116, UG(116, 92, 20, 1.34, thal(true)), 'Reef-warden', 'soldier (shell armour)'],
        [190, UG(190, 94, -10, 1.15, eel()), 'Shock-eel', 'soldier (tamed)'], [262, UG(262, 94, -10, 1.15, jet()), 'Jet-pod', 'porter']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.45, vig: 0.35, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Skaari
  skaari_units() {
    return P(() => {
      const raptor = (lance, sd) => `${shd(3, 4, 14, 5, 0.5)}<path d="M-20 3Q-13 -3 -6 -2" stroke="#7a4a1a" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M-2 -4l-3 -6M2 -4l-2 -6M-2 4l-3 6M2 4l-2 6" stroke="#5a3410" stroke-width="1.4" stroke-linecap="round"/>
        <ellipse rx="8" ry="4.2" fill="${rgu([[0, '#f0c070'], [0.6, '#c88a36'], [1, '#5a3410']], -1, -1, 9)}" filter="${M.feather(sd)}"/>
        ${rep(5, k => `<path d="M${-6 + k * 2.6} -3.4l-5 -4M${-6 + k * 2.6} 3.4l-5 4" stroke="#e8b04a" stroke-width="0.9"/>`)}
        ${lance ? `<path d="M-5 -3.6h10l2 3.6l-2 3.6h-10z" fill="${lgu([[0, '#9ab8d8'], [1, '#2a4a6a']], 0, -4, 0, 4)}" filter="${M.metal(sd)}" opacity="0.95"/>` : ''}
        <path d="M7 0q4 0 8 -0.6" stroke="#c88a36" stroke-width="2.6" stroke-linecap="round"/><path d="M14 -0.6l-3 -3M14 -0.6l-3.6 0.4" stroke="#d92b2b" stroke-width="1.1"/>
        ${lance ? `<path d="M-4 -4.6L20 -6.4" stroke="#4cc9f0" stroke-width="1.1"/><circle cx="20" cy="-6.4" r="1.1" fill="#bff4ff" filter="${glowF(1, 2)}"/>` : `<path d="M4 3l4 3" stroke="#9aaabe" stroke-width="1"/>`}`;
      const walker = () => `${shd(6, 8, 16, 7, 0.5)}<path d="M-6 6l-9 11M6 6l9 11" stroke="#2a3644" stroke-width="2.8" stroke-linecap="round"/><path d="M-15 17l-3 1M15 17l3 1" stroke="#2a3644" stroke-width="2"/>
        ${box(-11, -9, 22, 15, 10, lgu([[0, '#8a9aae'], [1, '#2a3644']], 0, -9, 0, 6), '#141a22', { f: M.metal(6) })}<path d="M-11 -2h22" stroke="#d92b2b" stroke-width="1.2"/>
        <path d="M4 -4H26" stroke="#2a3644" stroke-width="3.2"/><path d="M4 -4H26" stroke="#4cc9f0" stroke-width="0.8"/>${glow(26, -4, 6, '#4cc9f0', 0.8)}${dome(-3, -3, 3.2, ['#ffd0c0', '#d92b2b', '#4a0806'])}`;
      const skiff = () => `<circle r="18" fill="#fff" filter="${cloud('#d8d0c0', { f: 0.12, seed: 4, k: 4, mid: 0.4 })}" opacity="0.7"/>${cast('M-18 0l26 -10l14 10l-14 10z', 12, 0.45)}
        <path d="M-18 0l26 -10l14 10l-14 10z" fill="${lgu([[0, '#a8b4c4'], [1, '#3a4656']], 0, -10, 0, 10)}" filter="${M.metal(8)}"/><path d="M-6 0h24" stroke="#d92b2b" stroke-width="1.6"/>
        ${box(-8, -5, 8, 10, 1, lgu([[0, '#e8c070'], [1, '#8a6a2a']], 0, -5, 0, 5), '#4a3a10')}${glow(-18, 0, 8, '#ff9a3a', 0.7)}`;
      return `${ground(['#7a7a74', '#86857e', '#6e6e68', '#8e8c84'], 20, 162, { tp: ['#ffffff', '#cfcac2', '#7a766e'], ta: 0.55 })}
      ${urow([[42, UG(42, 98, -15, 1.48, raptor(false, 3)), 'Skaari', 'standard'], [112, `${UG(102, 90, -15, 1.1, raptor(true, 4))}${UG(122, 106, -15, 1.1, raptor(true, 5))}`, 'Raptor lancers', 'soldier (pack)'],
        [186, UG(186, 96, -10, 1.15, walker()), 'Rail-lance walker', 'soldier'], [258, UG(258, 98, -15, 1.05, skiff()), 'Drop-skiff', 'porter (raids, loot)']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.3, vig: 0.25, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Arbiters
  arb_units() {
    return P(() => {
      const arbiter = () => `${spireShd(0, 0, 5, 30, 0.45)}${ao(0, 0, 10, 8, 0.4)}
        <path d="M-17 -10Q-6 -6 6 -6L6 6Q-6 6 -17 10L-14 0Z" fill="${rgu([[0, '#9a9ea8'], [0.6, '#4a4e58'], [1, '#14161c']], -4, -3, 14)}" filter="${M.cloth(4)}"/>
        <path d="M-16 -9L-13 0 -16 9M-8 -8.4v16.8M-4 -8.8v17.6" stroke="#3a86ff" stroke-width="0.7" fill="none" opacity="0.9" filter="${glowF(1, 1.8)}"/>
        <path d="M2 -6q5 -3 9 -1M2 6q5 3 9 1" stroke="#6a6e78" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="6" cy="0" rx="5" ry="5.8" fill="${rgu([[0, '#e8ecf4'], [0.6, '#9a9ea8'], [1, '#4a4e58']], 4, -2, 7)}"/>
        <path d="M7 -4.4q4 0.6 2.6 3.4q-2.6 0 -2.6 -3.4zM7 4.4q4 -0.6 2.6 -3.4q-2.6 0 -2.6 3.4z" fill="#000"/><circle cx="8.4" cy="-2.8" r="0.4" fill="#7ab8ff"/><circle cx="8.4" cy="2.8" r="0.4" fill="#7ab8ff"/>
        <path d="M10 6L26 13" stroke="#3a3e48" stroke-width="1.3" stroke-linecap="round"/><circle cx="26" cy="13" r="2" fill="#3ad0c8" filter="${glowF(1.5, 2.2)}"/>`;
      const sentinel = () => `${shd(8, 12, 7, 3, 0.35)}${dome(0, 0, 7.5, ['#c8ccd4', '#3a3e46', '#0a0b0e'])}<path d="M-7.4 0h14.8" stroke="#00ff88" stroke-width="1.4" filter="${glowF(1.5, 2)}"/><circle cx="3" cy="-2" r="1.4" fill="#00ff88" filter="${glowF(1, 2)}"/>`;
      const enforcer = () => `${rep(3, k => { const a = k * 2.094 + 0.8; return `${spireShd(Math.cos(a) * 18, Math.sin(a) * 18, 1.4, 22, 0.3)}<path d="M0 0L${f1(Math.cos(a) * 18)} ${f1(Math.sin(a) * 18)}" stroke="#25282e" stroke-width="2.4" stroke-linecap="round"/><circle cx="${f1(Math.cos(a) * 18)}" cy="${f1(Math.sin(a) * 18)}" r="1.6" fill="#3a3e46"/>`; })}
        ${cast('M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', 24, 0.45, 1.6)}${dome(0, 0, 9, ['#8a8e96', '#25282e', '#08090b'])}<circle cx="0" cy="0" r="3" fill="#00ff88" filter="${glowF(1.5, 2)}"/>`;
      return `${grass(171)}
      <circle cx="230" cy="40" r="46" fill="${rgu([[0, '#1a1410'], [0.6, '#2a2018', 0.9], [1, '#3a2a18', 0]], 230, 40, 46)}"/>
      ${urow([[56, UG(56, 96, -10, 1.35, arbiter()), 'Arbiter', 'standard'], [150, UG(150, 92, 0, 1.05, sentinel()), 'Sentinel', 'watcher (records)'], [240, UG(240, 96, 0, 1, enforcer()), 'Enforcer', 'soldier']])}
      ${T(150, 194, 'No porters: they bring nothing and take nothing.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.3, vig: 0.3, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Remnant
  rem_units() {
    return P(() => {
      const probe = (war) => `${shd(3, 5, 14, 6, 0.5)}${rep(2,j => '<path transform="scale(1 '+(j?-1:1)+')" d="M-4 -2L-12 -6 -15 -4M-2 -4L-5 -14 -9 -16M2 -4L6 -13 10 -15M4 -2L13 -6 16 -3" fill="none" stroke="#141418" stroke-width="1.6"/>' )}
        <ellipse rx="${war ? 9 : 7.4}" ry="${war ? 7 : 6}" fill="${rgu([[0, '#4a4a54'], [0.5, '#1a1a20'], [1, '#050508']], -2, -2, 9)}" filter="${M.metal(5)}"/>
        ${war ? `<path d="M-6 -4h12M-6 4h12" stroke="#3a3a44" stroke-width="0.8"/><path d="M8 0H26" stroke="#2a0a0a" stroke-width="2.4"/><path d="M8 0H34" stroke="#ff2a1a" stroke-width="0.9" filter="${glowF(1.5, 2.4)}"/>` : ''}
        ${rep(5, k => `<circle cx="${f1(5 + (k % 2) * 1.6)}" cy="${f1(-2.4 + k * 1.2)}" r="0.9" fill="#ff2a1a" filter="${glowF(1, 2.2)}"/>`)}`;
      const conv = () => `${cast('M-18 -9h30v18h-30z', 6, 0.5)}${box(-18, -9, 30, 18, 6, lgu([[0, '#3a3a44'], [1, '#0a0a10']], 0, -9, 0, 9), '#050508', { f: M.metal(7) })}
        ${rep(5, k => `<path d="M14 ${-8 + k * 4}l6 2l-6 2" fill="#5a5a66" stroke="#141418" stroke-width="0.5"/>`)}
        ${rep(6, k => box(-15 + (k % 3) * 8, -6 + Math.floor(k / 3) * 7, 6, 5, 1.5, lgu([[0, '#9a9aa6'], [1, '#4a4a54']], 0, 0, 0, 5), '#2a2a30'))}
        <circle cx="-20" cy="0" r="1.2" fill="#ff2a1a" filter="${glowF(1, 2)}"/>`;
      return `<rect width="300" height="200" fill="#7a7a7e"/>${rep(16, i => rep(11, j => `<rect x="${i * 19 + 1}" y="${j * 19 + 1}" width="17" height="17" fill="${(i + j) % 3 ? '#8a8a8e' : '#727276'}"/>`))}
      ${urow([[56, UG(56, 96, -15, 1.04, probe(false)), 'Spider-probe', 'standard (worker)'], [150, UG(150, 96, -15, 1.28, probe(true)), 'Cutter-probe', 'soldier'], [242, UG(242, 96, -5, 1.1, conv()), 'Converter', 'porter (eats hills into parts)']])}
      ${badge('UNITS')}`;
    }, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Choir
  choir_units() {
    return P(() => {
      const spiral = (s, c) => `${glow(0, 0, 22 * s, c, 0.6)}<path d="${Array.from({ length: 60 }, (_, k) => { const a = k * 0.32 + Math.sin(k*.32)*.28, r = 1 + k * 0.32 * s; return `${k ? 'L' : 'M'}${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}`; }).join('')}" stroke="#fff4d0" stroke-width="1.4" fill="none" filter="${glowF(1.5, 2)}"/>
        ${rep(14, k => { const a = k * 1.4, r = 2 + k * 1.3 * s; return `<circle cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}" r="0.9" fill="#fff"/>`; })}`;
      const lash = () => `<path d="M-28 13C-13 -8 -28 -30 1 -26S10 4 28 11" stroke="#ffb040" stroke-width="7" fill="none" opacity="0.5" filter="${bl(3)}"/><path d="M-28 13C-13 -8 -28 -30 1 -26S10 4 28 11" stroke="#fff0b0" stroke-width="2" fill="none" filter="${glowF(2, 2.4)}"/>
        ${rep(8, k => `<path d="M${-20 + k * 5.4} ${f1(-10 - Math.sin(k / 7 * 3.14) * 12)}l${f1((k - 4) * 0.8)} -6" stroke="#fff0b0" stroke-width="0.7"/>`)}${glow(22, 10, 14, '#fff0b0', 0.9)}${glow(-24, 10, 10, '#ffb040', 0.7)}`;
      return `<rect width="300" height="200" fill="${rgu([[0, '#ffe07a'], [0.5, '#ff9a2a'], [1, '#c83a0a']], 150, 80, 260)}"/>
      <rect width="300" height="200" fill="#fff" filter="${cloud('#ffd060', { f: 0.05, seed: 44, k: 6, mid: 0.5 })}" opacity="0.5" style="mix-blend-mode:multiply"/>
      ${urow([[70, UG(70, 92, 0, 1.68, spiral(1, '#ffe8a0')), 'Choir-spiral', 'standard (one voice)'], [210, UG(210, 100, 0, 1.4, lash()), 'Flare-lash', 'soldier (hurls plasma)']])}
      ${T(150, 194, 'No porters: nothing leaves the star.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.5, vig: 0.3, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Archive
  arch_units() {
    return P(() => {
      const avatar = () => `${rep(3, k => `<ellipse rx="${10 + k * 5}" ry="${(10 + k * 5) * 0.4}" transform="rotate(${k * 60 - 30})" fill="none" stroke="#7ab8ff" stroke-width="0.9" opacity="${0.92 - k * 0.16}" filter="${glowF(1, 2)}"/>`)}
        ${glow(0, 0, 18, '#4a8aff', 0.8)}<ellipse rx="4" ry="6" fill="${rgu([[0, '#ffffff'], [0.5, '#8ac8ff'], [1, '#2a5aff']], -1, -2, 7)}"/><circle cy="-8" r="2.6" fill="#dff0ff"/>
        <path d="M-1 -3l2 3l-2 2l2 4" stroke="#fff" stroke-width="0.6" fill="none" filter="${glowF(1, 2)}"/>`;
      const warden = () => `${glow(0, 0, 20, '#7ae0ff', 0.5)}<path d="M0 -19L6 -5 14 0 6 5 0 19 -6 5 -14 0 -6 -5Z" fill="#7ae0ff" opacity="0.18" stroke="#bff4ff" stroke-width="1" filter="${glowF(1, 2)}"/>
        <path d="M0 -16L0 16M-14 0L14 0M-7 -8L7 8M7 -8L-7 8" stroke="#bff4ff" stroke-width="0.6" opacity="0.8"/><circle r="3" fill="#ffffff" filter="${glowF(1.5, 2.4)}"/>
        ${rep(4, k => { const a = k * 1.57 + 0.78; return `<path d="M${f1(Math.cos(a) * 14)} ${f1(Math.sin(a) * 14)}l${f1(Math.cos(a) * 6)} ${f1(Math.sin(a) * 6)}" stroke="#bff4ff" stroke-width="1.2" filter="${glowF(1, 2)}"/>`; })}`;
      return `${ground(['#2a2e3a', '#323646', '#24283a', '#3a3e50'], 20, 188, { tp: ['#ffffff', '#8a90a8', '#2a2e3a'], ta: 0.5 })}
      ${urow([[90, UG(90, 92, 0, 1.4, avatar()), 'Avatar', 'standard (speaks for them)'], [210, UG(210, 94, 0, 1.4, warden()), 'Lattice warden', 'soldier (hard light)']])}
      ${T(150, 194, 'No porters: they want only knowledge.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.5, vig: 0.35, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Kraal
  kraal_units() {
    return P(() => {
      const bug = (s, soldier, brute) => `${shd(2, 3, 10 * s, 4 * s, 0.5)}${legsN(3, 3 * s, 6 * s, '#140e08', 1.2 * s)}
        <ellipse cx="${-4 * s}" rx="${6 * s}" ry="${4.4 * s}" fill="${rgu([[0, soldier ? '#7a8a3a' : '#5a4a3a'], [0.6, soldier ? '#3a4a1a' : '#2a2018'], [1, '#0a0804']], -6 * s, -2 * s, 7 * s)}" filter="${M.chitin(4)}"/>
        <ellipse cx="${3 * s}" rx="${4 * s}" ry="${3.4 * s}" fill="${rgu([[0, '#5a4a3a'], [1, '#0a0804']], 2 * s, -1 * s, 5 * s)}" filter="${M.chitin(5)}"/>
        ${soldier && !brute ? `<circle cx="${-5 * s}" r="${2.4 * s}" fill="#b8ff3a" opacity="0.8" filter="${glowF(1, 1.8)}"/><path d="M${7 * s} 0q${8 * s} ${-2 * s} ${14 * s} ${2 * s}" stroke="#b8ff3a" stroke-width="${1.4 * s}" fill="none" opacity="0.8" filter="${glowF(1, 2)}"/>` : ''}
        ${brute ? `<path d="M${6 * s} ${-2 * s}Q13 -8 15 -1M6 2Q13 8 15 1" fill="none" stroke="#d8d0b0" stroke-width="${1.4 * s}" stroke-linecap="round"/><path d="M${-9 * s} ${-3 * s}l${2 * s} ${-2 * s}l${2 * s} ${2 * s}M${-5 * s} ${-3.6 * s}l${2 * s} ${-2 * s}l${2 * s} ${2 * s}" stroke="#2a2018" stroke-width="${0.8 * s}" fill="#4a3a2a"/>` : `<path d="M${6 * s} -1l${3 * s} ${-2 * s}M${6 * s} 1l${3 * s} ${2 * s}" stroke="#2a2018" stroke-width="${0.6 * s}"/>`}`;
      return `${ground(['#5a4a3a', '#4a3e30', '#6a5844', '#3e3428'], 20, 201, { tp: ['#ffffff', '#a89070', '#3a2e22'], ta: 0.5 })}
      ${urow([[60, `${rep(6, k => UG(44 + (k % 3) * 14, 88 + Math.floor(k / 3) * 14 + (k % 2) * 3, -20 + k * 9, 0.65, bug(1, false, false)))}`, 'Worker', 'standard (strips the land)'],
        [150, UG(150, 96, -15, 1.51, bug(1, true, false)), 'Acid soldier', 'soldier (eats through walls)'],
        [240, UG(240, 96, -10, 2.4, bug(1, true, true)), 'Brood-brute', 'soldier (breaks forts)']])}
      ${T(150, 194, 'No porters: the workers carry everything.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.3, vig: 0.35, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Void Leviathans
  lev_units() {
    return P(() => {
      const lev = (s, sd) => `<path d="M-9 -5Q-11 -15 -27 -28Q-6 -25 10 -9M-9 5Q-11 15 -27 28L-16 23L-15 25L-6 19L-4 21Q5 15 10 9" fill="#0e1424" stroke="#43608c" stroke-width="0.5"/><path d="M-25 0L-43 -16L-38 -5L-34 -4L-37 0L-34 4L-38 6L-43 16Z" fill="#0e1424"/>
        <path d="M-32 0Q-10 -6 10 -11Q24 -12.5 31 -5L20 1.5L29 8Q22 13 10 11Q-10 6 -32 0Z" fill="${lgu([[0, '#2c3a58'], [0.5, '#131a2c'], [1, '#030509']], 0, -10, 0, 10)}" filter="${M.wet(sd)}"/>
        ${(() => { seedAt(sd); return rep(30, () => `<circle cx="${f1(rr(-13, 17))}" cy="${f1(rr(-6, 6))}" r="${f1(rr(0.3, 0.8))}" fill="#bfe4ff" opacity="${f1(rr(0.3, 0.85))}"/>`); })()}
        ${rep(4, k => `<path d="M${5 + k * 2.6} -3.5q-2.2 3.5 0 7" stroke="#020308" stroke-width="0.9" fill="none"/>`)}
        <path d="M31 -5L18 1.5L29 8Q25 2 31 -5Z" fill="${rgu([[0, '#a0306e'], [1, '#12030e']], 19, 1.5, 11)}"/>
        ${[2.6, 3.8, 2.2, 2.8, 1.6].map((h, k) => `<path d="M${f1(30.4 - k * 2.3)} ${f1(-4.8 + k * 1.15)}l-1.2 ${h}l-0.8 ${f1(-h + 0.9)}z" fill="#e4ecfa"/>`).join('')}${[3.2, 2, 2.6, 1.6].map((h, k) => `<path d="M${f1(28.4 - k * 2.3)} ${f1(7.7 - k * 1.35)}l-1.4 ${-h}l-0.7 ${f1(h - 1.2)}z" fill="#e4ecfa"/>`).join('')}
        <path d="M16.5 -7.4Q20 -7.6 23.4 -5.2Q19.6 -4.8 16.5 -7.4Z" fill="#d8803a" filter="${glowF(0.5, 1.1)}"/><path d="M20 -7l-0.2 1.7" stroke="#050208" stroke-width="0.6"/><path d="M14 -9.4Q20 -9.8 25.6 -5.2Q20 -7.6 15.6 -7.6Z" fill="#04060c"/>`;
      const remora = () => `<path d="M-10 0Q-6 -4 4 -3.4Q10 -2 12 0Q10 2 4 3.4Q-6 4 -10 0z" fill="${lgu([[0, '#6a5a7a'], [1, '#1a1222']], 0, -4, 0, 4)}" filter="${M.wet(3)}"/>
        <circle cx="11" cy="0" r="2.2" fill="#2a0a1a" stroke="#ff6a9a" stroke-width="0.6"/>${rep(4, k => `<path d="M${11 + Math.cos(k * 1.57) * 2} ${Math.sin(k * 1.57) * 2}l${Math.cos(k * 1.57)} ${Math.sin(k * 1.57)}" stroke="#ffd0e0" stroke-width="0.6"/>`)}`;
      return `${space(1, { seed: 61 })}
      ${urow([[90, UG(90, 92, -8, 1.8, lev(1, 5)), 'Void Leviathan', 'standard'],
        [222, `${rep(5, k => UG(196 + (k % 3) * 18, 84 + Math.floor(k / 3) * 18 + (k % 2) * 5, 160 + k * 8, 0.71, remora()))}${box(236, 108, 22, 12, 2, lgu([[0, '#c8ccd4'], [1, '#4a4e56']], 0, 108, 0, 120), '#2a2e36')}`, 'Remora swarm', 'soldier (eats your station\'s metal)']])}
      ${T(150, 194, 'No porters: they carry nothing but hunger.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS · IN SPACE')}`;
    }, { bloom: 0.4, vig: 0.3, grain: 0.03 });
  },
  // ---------------------------------------------------------------- the Gravemaw
  maw_units() {
    return P(() => {
      const finger = (h) => `${spireShd(0, 0, 1.6, h, 0.45)}<circle r="3.4" fill="#2a1e16"/>${rep(3, k => `<circle cx="${f1(-k * 0.6)}" cy="${f1(-k * 2.1)}" r="${f1(2.2 - k * 0.45)}" fill="${rgu([[0, '#fff4e8'], [1, '#b8a898']], -k * 0.6 - 0.6, -k * 2.1 - 0.6, 2.4)}" stroke="#8a7a6a" stroke-width="0.4"/>`)}`;
      return `${ground(['#6a5a44', '#5e503c', '#76644c', '#54462f'], 20, 213, { tp: ['#ffffff', '#c8b898', '#4a3e2c'], ta: 0.5 })}
      ${urow([[62, `${rep(7, k => { const a = k / 7 * 6.28; return UG(f1(62 + Math.cos(a) * 20), f1(94 + Math.sin(a) * 20), k * 51-90, 1.35, finger(10 + k % 3 * 4)); })}`, 'Listening-finger', 'standard (the warning)'],
        [200, `${cast('M147 138 C141 49 217 135 229 81', 10, 0.5, 4)}${mawArm([145, 132], [131, 40], [218, 139], [229, 81], 23, 14, 41, { n: 11, head: 29 })}`, 'Eating tentacle', 'soldier (drags things down)']])}
      ${T(150, 194, 'No porters: what it takes goes down, not away.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.3, vig: 0.4, grain: 0.04 });
  },
  // ---------------------------------------------------------------- the Bloom
  bloom_units() {
    return P(() => {
      const runner = () => `${shd(3, 4, 10, 4, 0.45)}${rep(9, k => { const a = k / 9 * 6.28; return `<path d="M0 0q${f1(Math.cos(a) * 8)} ${f1(Math.sin(a) * 4)} ${f1(Math.cos(a) * 14)} ${f1(Math.sin(a) * 9)}" stroke="#c8203a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`; })}
        ${glow(0, 0, 14, '#ff4a6a', 0.7)}${dome(0, 0, 9, ['#ffb0c0', '#c8203a', '#3a0410'], { f: M.wet(5) })}<circle cx="-2" cy="-2" r="1.6" fill="#ffe0e8" opacity="0.8"/>`;
      return `${grass(221)}
      ${urow([[72, bloomFilm('M24 88Q16 76 37 77T46 67Q39 51 61 60T92 57Q114 54 101 71T117 77Q134 80 113 91T119 111Q117 119 99 115T81 131Q70 139 62 120T40 119Q21 131 32 113T23 105Q9 102 24 88Z', 27)+'<path d="M16 64L32 82 40 84M31 82L11 85M97 77L118 66 123 54M118 66L137 65M109 101L131 115 141 113M130 115L133 126M62 119L51 135 35 139M51 135L50 146M30 110Q55 103 68 91T113 82M68 91Q76 78 87 62M68 91Q84 100 95 119M68 91Q52 89 45 75M80 85L102 94M51 102L55 116" fill="none" stroke="#ff8a76" stroke-width="1.4" opacity=".78"/>', 'Bloom patch', 'standard (the film)'],
        [212, `${UG(196, 90, -10, 1.2, runner())}${UG(226, 106, 15, 1, runner())}<path d="M150 98 Q170 96 186 92" stroke="#c8203a" stroke-width="3" fill="none" opacity="0.5"/>`, 'Spore-runner', 'soldier (rolls ahead, bursts)']])}
      ${T(150, 194, 'No porters: the wind carries its spores.', '#fff', 5.6, 'middle', 700)}
      ${badge('UNITS')}`;
    }, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
});

const vsSledArt = () => {
 const shell=lgu([[0,'#cdacff'],[.28,'#8038bc'],[.57,'#392379'],[1,'#131432']],0,-11,0,10);
 const gold=lgu([[0,'#fff6bc'],[.4,'#f5bf53'],[1,'#804518']],0,-14,0,13);
 const fin=lgu([[0,'#7eedff',.8],[.5,'#4090ff',.72],[1,'#ad47fc',.75]],-7,-16,2,-4);
 const hull='M-23 0L-16 -8Q-10 -11 6 -7L25 0L6 7Q-10 11 -16 8Z';
 const wing='<path d="M-17 -6 Q-20 -16 -27 -20 Q-5 -20 15 -5 L-5 -3Z" fill="'+fin+'" stroke="#23234d" stroke-width="1"/><path d="M-26 -20Q-7 -18 7 -5M-17 -17L-7 -6 M-10 -15 L0 -5" stroke="#bcfaff" stroke-width=".65" fill="none"/><path d="M-25 -20Q-5 -19 16 -5L23 0 9 -4Q-7 -15 -25 -20" fill="'+gold+'" stroke="#412053" stroke-width=".55"/><path d="M-20 -8Q-6 -12 18 -3L6 -3L-17 -5Z" fill="'+shell+'" stroke="#eab956" stroke-width=".8"/><path d="M-20 -8L-15 -8" stroke="#82ffff" stroke-width="2"/>';
 return cast(hull,5,.44)+wing+'<g transform="scale(1 -1)">'+wing+'</g><path d="'+hull+'" fill="'+shell+'" stroke="#201432" stroke-width="1.3"/><path d="M-19 0L-14 -5Q-3 -9 20 0Q-3 9 -14 5Z" fill="#241542" stroke="'+gold+'" stroke-width="1.2"/>'+
 [-13,-7,-1].map(x=>'<g transform="translate('+x+' 0)"><rect x="-2.3" y="-4" width="4.6" height="8" rx="1.2" fill="'+gold+'" stroke="#321d39" stroke-width=".7"/><path d="M-1.8 0h3.6" stroke="#754731" stroke-width=".8"/></g>').join('')+
 '<path d="M2 0L9 -4 19 0 9 4Z" fill="#3685cd" stroke="#ffde83"/><path d="M4 0L9 -3 15 0Z" fill="#9fffff"/><path d="M-21 -3L-23 0 -21 3" fill="none" stroke="#89ffff" stroke-width="2.2"/>';
};

