'use strict';
// Game Trial · js/02-helpers-sprites.js · Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.
// Part 2 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// small helpers
// ======================================================================
const $ = id => document.getElementById(id);
// a phone or tablet: fingers and on-screen buttons instead of a mouse and keys
const TOUCH = window.matchMedia('(pointer: coarse)').matches;
const say = (desk, touch) => TOUCH ? touch : desk;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, oct) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) { sum += amp * vnoise(x * f, y * f, s + i * 131); norm += amp; amp *= 0.5; f *= 2; }
  return sum / norm;
}
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
function fmtNum(n) { return n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1000 ? Math.floor(n).toLocaleString() : String(Math.floor(n)); }   // millions shortened (creative mode)
function addCost(a, b) {
  const o = { ...a };
  if (b) for (const [k, v] of Object.entries(b)) o[k] = (o[k] || 0) + v;
  return o;
}

class MinHeap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(v, key) {
    const a = this.k, b = this.v;
    let i = a.length; a.push(key); b.push(v);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p] <= a[i]) break;
      [a[p], a[i]] = [a[i], a[p]]; [b[p], b[i]] = [b[i], b[p]]; i = p;
    }
  }
  pop() {
    const a = this.k, b = this.v, top = b[0];
    const lk = a.pop(), lv = b.pop();
    if (a.length) {
      a[0] = lk; b[0] = lv;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l] < a[m]) m = l;
        if (r < a.length && a[r] < a[m]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; [b[m], b[i]] = [b[i], b[m]]; i = m;
      }
    }
    return top;
  }
}

// ======================================================================
// sprites (same item models as the concept art)
// ======================================================================
// little front-on buildings, reused to draw settlements at each level
const cot = (x, y, w, roof = '#c9553a', wall = '#e8d3a8') => {
  const h = w * 0.7;
  return `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${wall}" stroke="#6b4a2b" stroke-width="0.9"/>
    <path d="M${x - w / 2 - 1.5} ${y - h} L${x} ${y - h - w * 0.6} L${x + w / 2 + 1.5} ${y - h} Z" fill="${roof}" stroke="#6b2b1b" stroke-width="0.9" stroke-linejoin="round"/>`;
};
const blk = (x, w, h, fill) => {
  let win = '';
  for (let y = 9 - h + 3; y < 8; y += 3.5) win += `M${x - w / 2 + 1.5} ${y} H${x + w / 2 - 1.5} `;
  return `<rect x="${x - w / 2}" y="${10 - h}" width="${w}" height="${h}" fill="${fill}" stroke="#2b323d" stroke-width="0.9"/><path d="${win}" stroke="#f2d98a" stroke-width="1.1"/>`;
};
const SHADOW = '<ellipse cx="0" cy="10" rx="13" ry="3" fill="#000" opacity="0.2"/>';
const SETTLE_ART = [
  SHADOW + cot(0, 9, 13),
  SHADOW + cot(-7, 5, 8) + cot(7, 5, 8) + cot(0, 10, 10),
  SHADOW + cot(-9, 6, 8) + cot(9, 6, 8) + `<rect x="-4" y="-9" width="8" height="19" fill="#d9c7a0" stroke="#6b4a2b" stroke-width="0.9"/>
    <path d="M-5.5 -9 L0 -15 L5.5 -9 Z" fill="#4d6f96" stroke="#2c4260" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M-1.5 -5 H1.5 M-1.5 -1 H1.5" stroke="#6b4a2b" stroke-width="1.2"/>` + cot(-6, 11, 7) + cot(6, 11, 7),
  SHADOW + blk(-9, 6, 12, '#7c8fa4') + blk(9, 6, 15, '#8fa3b8') + blk(-3, 7, 20, '#5f6b7d') + blk(4, 6, 24, '#6f7d92') + cot(-11, 11, 5) + cot(11, 11, 5),
];
// Trees, boulders and ore, seen from above. Several variants of each, built from a few helpers,
// so a forest or a deposit can be drawn as many different pieces instead of one stamp per tile.
const ring = (n, R, r, fill, ox = 0, oy = 0, rot = 0) => Array.from({ length: n }, (_, k) => {
  const a = rot + k / n * Math.PI * 2;
  return `<circle cx="${(ox + Math.cos(a) * R).toFixed(1)}" cy="${(oy + Math.sin(a) * R).toFixed(1)}" r="${r}" fill="${fill}"/>`;
}).join('');
const star = (n, R, r, fill, rot = 0) => `<polygon fill="${fill}" points="${Array.from({ length: n * 2 }, (_, k) => {
  const a = rot + k / (n * 2) * Math.PI * 2, q = k % 2 ? r : R;
  return (Math.cos(a) * q).toFixed(1) + ',' + (Math.sin(a) * q).toFixed(1);
}).join(' ')}"/>`;
const TSHADOW = '<ellipse cx="2.5" cy="3.5" rx="10" ry="8" fill="#000" opacity="0.22"/>';
// a leafy canopy: a lobed dark base, then smaller, lighter clumps climbing towards the light (top left)
const broadleaf = (dark, mid, light, hi) => TSHADOW + ring(7, 6.2, 4.4, dark) + `<circle r="7" fill="${dark}"/>` +
  ring(6, 3.8, 3.6, mid, -0.8, -0.8, 0.4) + ring(4, 2.2, 2.6, light, -1.8, -1.8, 0.9) + ring(3, 1.2, 1.3, hi, -3, -3, 0.2);
// a faceted lump of rock: a base, a lit top, and three sides in different shades
const chunk = p => `<ellipse cx="1.5" cy="5.5" rx="10" ry="4.5" fill="#000" opacity="0.22"/>
  <path d="M-9 3 L-7 -4 L-2 -8 L5 -7 L9 -1 L8 5 L2 8 L-5 7 Z" fill="${p[0]}"/>
  <path d="M-7 -4 L-2 -8 L5 -7 L3 -2 L-3 -1 Z" fill="${p[1]}"/>
  <path d="M-9 3 L-7 -4 L-3 -1 L-4 4 Z" fill="${p[2]}"/>
  <path d="M3 -2 L5 -7 L9 -1 L8 5 L4 3 Z" fill="${p[3]}"/>
  <path d="M-3 -1 L3 -2 L4 3 L-4 4 Z" fill="${p[4]}"/>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const fleck = (x, y, s) => `<path d="M${x} ${y - s} L${x + s * 0.6} ${y} L${x} ${y + s} L${x - s * 0.6} ${y} Z" fill="#e3edf4"/>`;
const GREY = ['#7b8289', '#c2c8cd', '#9aa1a8', '#5f666d', '#878e95'], PALE = ['#8a8f8c', '#d2d5cf', '#a9ada8', '#6b706d', '#969a96'];
const RUST = ['#7a4a38', '#bd7b56', '#96604a', '#4f2f25', '#85523f'], DEEP = ['#6a3d33', '#a8654a', '#84503f', '#43261f', '#74463a'];
const SHAPES = {
  farm: `<path d="M-11 -6 H6 V-9 H14.2 V12.5 A2 2 0 0 1 12.2 14.5 H-9 A2 2 0 0 1 -11 12.5 Z" fill="#000" opacity="0.2"/><rect x="-13" y="-1.5" width="26" height="14" rx="1.8" fill="#8a5a2a" stroke="#5a3a14" stroke-width="1"/><path d="M-12.2 2 L-12.2 0.4 Q-11.44 -0.70 -10.67 0.4 Q-9.91 -0.70 -9.15 0.4 Q-8.39 -0.70 -7.62 0.4 Q-6.86 -0.70 -6.10 0.4 Q-5.34 -0.70 -4.57 0.4 Q-3.81 -0.70 -3.05 0.4 Q-2.29 -0.70 -1.52 0.4 Q-0.76 -0.70 0.00 0.4 Q0.76 -0.70 1.53 0.4 Q2.29 -0.70 3.05 0.4 Q3.81 -0.70 4.58 0.4 Q5.34 -0.70 6.10 0.4 Q6.86 -0.70 7.63 0.4 Q8.39 -0.70 9.15 0.4 Q9.91 -0.70 10.68 0.4 Q11.44 -0.70 12.20 0.4 L12.2 2 Z" fill="#e2b94c"/><path d="M-12.2 0.75 H12.2" stroke="#f6dc7a" stroke-width="0.6" opacity="0.9"/><path d="M-12.2 5.3 L-12.2 3.4 Q-11.44 2.30 -10.67 3.4 Q-9.91 2.30 -9.15 3.4 Q-8.39 2.30 -7.62 3.4 Q-6.86 2.30 -6.10 3.4 Q-5.34 2.30 -4.57 3.4 Q-3.81 2.30 -3.05 3.4 Q-2.29 2.30 -1.52 3.4 Q-0.76 2.30 0.00 3.4 Q0.76 2.30 1.53 3.4 Q2.29 2.30 3.05 3.4 Q3.81 2.30 4.58 3.4 Q5.34 2.30 6.10 3.4 Q6.86 2.30 7.63 3.4 Q8.39 2.30 9.15 3.4 Q9.91 2.30 10.68 3.4 Q11.44 2.30 12.20 3.4 L12.2 5.3 Z" fill="#e2b94c"/><path d="M-12.2 3.75 H12.2" stroke="#f6dc7a" stroke-width="0.6" opacity="0.9"/><path d="M-12.2 8.8 L-12.2 6.7 Q-11.44 5.60 -10.67 6.7 Q-9.91 5.60 -9.15 6.7 Q-8.39 5.60 -7.62 6.7 Q-6.86 5.60 -6.10 6.7 Q-5.34 5.60 -4.57 6.7 Q-3.81 5.60 -3.05 6.7 Q-2.29 5.60 -1.52 6.7 Q-0.76 5.60 0.00 6.7 Q0.76 5.60 1.53 6.7 Q2.29 5.60 3.05 6.7 Q3.81 5.60 4.58 6.7 Q5.34 5.60 6.10 6.7 Q6.86 5.60 7.63 6.7 Q8.39 5.60 9.15 6.7 Q9.91 5.60 10.68 6.7 Q11.44 5.60 12.20 6.7 L12.2 8.8 Z" fill="#e2b94c"/><path d="M-12.2 7.05 H12.2" stroke="#f6dc7a" stroke-width="0.6" opacity="0.9"/><path d="M-12.2 12.5 L-12.2 10.2 Q-11.44 9.10 -10.67 10.2 Q-9.91 9.10 -9.15 10.2 Q-8.39 9.10 -7.62 10.2 Q-6.86 9.10 -6.10 10.2 Q-5.34 9.10 -4.57 10.2 Q-3.81 9.10 -3.05 10.2 Q-2.29 9.10 -1.52 10.2 Q-0.76 9.10 0.00 10.2 Q0.76 9.10 1.53 10.2 Q2.29 9.10 3.05 10.2 Q3.81 9.10 4.58 10.2 Q5.34 9.10 6.10 10.2 Q6.86 9.10 7.63 10.2 Q8.39 9.10 9.15 10.2 Q9.91 9.10 10.68 10.2 Q11.44 9.10 12.20 10.2 L12.2 12.5 Z" fill="#e2b94c"/><path d="M-12.2 10.55 H12.2" stroke="#f6dc7a" stroke-width="0.6" opacity="0.9"/><rect x="-13" y="-1.5" width="26" height="14" rx="1.8" fill="none" stroke="#5a3a14" stroke-width="1"/><path d="M-2.5 -7.2 H4.6 V-1.2 H-2.5 Z" fill="#9a3626" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M0.2 -5.6 H2.8 V-3.4 H0.2 Z" fill="#f2d98a" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M-7.4 -13 H-0.4 L5.6 -6.8 H-1.8 Z" fill="#5c4034" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-5.8 -11.7 H0.2 M-4.3 -10.1 H1.8 M-2.8 -8.5 H3.3" stroke="#3e2a22" stroke-width="0.6"/>
<path d="M-7.2 -12.6 H-0.6" stroke="#8a6252" stroke-width="0.6"/>
<path d="M-12.6 -1.2 V-7.6 L-7.4 -12.6 L-2.2 -7.6 V-1.2 Z" fill="#c9472f" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-11.6 -7.4 L-7.4 -11.4 L-3.2 -7.4" stroke="#f4ead8" stroke-width="0.8" fill="none" stroke-linejoin="round"/>
<path d="M-12 -7 V-1.6" stroke="#e06a50" stroke-width="0.7"/>
<rect x="-8.6" y="-10" width="2.4" height="2" fill="#3e1a10" stroke="#f4ead8" stroke-width="0.6"/>
<rect x="-10" y="-6" width="5.2" height="4.8" fill="#7a2616" stroke="#f4ead8" stroke-width="0.8"/>
<path d="M-10 -6 L-4.8 -1.2 M-4.8 -6 L-10 -1.2" stroke="#f4ead8" stroke-width="0.6"/><g transform="translate(7.4 -3.6) scale(1)">
<path d="M0 -2.4 H4.4 A1.7 2.4 0 0 1 4.4 2.4 H0 Z" fill="#d8ad3e" stroke="#2a1a0e" stroke-width="0.80" stroke-linejoin="round"/>
<path d="M0.4 -1.5 H4.6" stroke="#f0d070" stroke-width="0.7"/><path d="M0.4 1.4 H4.8" stroke="#b28628" stroke-width="0.6"/>
<ellipse cx="0" cy="0" rx="1.8" ry="2.4" fill="#f0d27a" stroke="#2a1a0e" stroke-width="0.80"/>
<path d="M0 0 A0.5 0.6 0 0 1 0.6 -0.2 A1 1.2 0 0 1 -0.4 1.2 A1.3 1.6 0 0 1 -0.9 -1.5" stroke="#b28628" stroke-width="0.5" fill="none"/></g>`,  // redrawn v103 (graphics review)
  farm2: `<path d="M-11 -6 H6 V-9 H14.2 V12.5 A2 2 0 0 1 12.2 14.5 H-9 A2 2 0 0 1 -11 12.5 Z" fill="#000" opacity="0.2"/><rect x="-13" y="-1.5" width="26" height="14" rx="1.8" fill="#6e4c26" stroke="#5a3a14" stroke-width="1"/><path d="M-12.2 2 L-12.2 0.4 Q-11.44 -0.70 -10.67 0.4 Q-9.91 -0.70 -9.15 0.4 Q-8.39 -0.70 -7.62 0.4 Q-6.86 -0.70 -6.10 0.4 Q-5.34 -0.70 -4.57 0.4 Q-3.81 -0.70 -3.05 0.4 Q-2.29 -0.70 -1.52 0.4 Q-0.76 -0.70 0.00 0.4 Q0.76 -0.70 1.53 0.4 Q2.29 -0.70 3.05 0.4 Q3.81 -0.70 4.58 0.4 Q5.34 -0.70 6.10 0.4 Q6.86 -0.70 7.63 0.4 Q8.39 -0.70 9.15 0.4 Q9.91 -0.70 10.68 0.4 Q11.44 -0.70 12.20 0.4 L12.2 2 Z" fill="#7fb23c"/><path d="M-12.2 0.75 H12.2" stroke="#b6dc5e" stroke-width="0.6" opacity="0.9"/><path d="M-12.2 5.3 L-12.2 3.4 Q-11.44 2.30 -10.67 3.4 Q-9.91 2.30 -9.15 3.4 Q-8.39 2.30 -7.62 3.4 Q-6.86 2.30 -6.10 3.4 Q-5.34 2.30 -4.57 3.4 Q-3.81 2.30 -3.05 3.4 Q-2.29 2.30 -1.52 3.4 Q-0.76 2.30 0.00 3.4 Q0.76 2.30 1.53 3.4 Q2.29 2.30 3.05 3.4 Q3.81 2.30 4.58 3.4 Q5.34 2.30 6.10 3.4 Q6.86 2.30 7.63 3.4 Q8.39 2.30 9.15 3.4 Q9.91 2.30 10.68 3.4 Q11.44 2.30 12.20 3.4 L12.2 5.3 Z" fill="#7fb23c"/><path d="M-12.2 3.75 H12.2" stroke="#b6dc5e" stroke-width="0.6" opacity="0.9"/><path d="M-12.4 2.15 H9.5" stroke="#2c6fae" stroke-width="1.1"/><path d="M-12.4 2.15 H9.5" stroke="#6cc0f2" stroke-width="0.5"/><path d="M-12.2 8.8 L-12.2 6.7 Q-11.44 5.60 -10.67 6.7 Q-9.91 5.60 -9.15 6.7 Q-8.39 5.60 -7.62 6.7 Q-6.86 5.60 -6.10 6.7 Q-5.34 5.60 -4.57 6.7 Q-3.81 5.60 -3.05 6.7 Q-2.29 5.60 -1.52 6.7 Q-0.76 5.60 0.00 6.7 Q0.76 5.60 1.53 6.7 Q2.29 5.60 3.05 6.7 Q3.81 5.60 4.58 6.7 Q5.34 5.60 6.10 6.7 Q6.86 5.60 7.63 6.7 Q8.39 5.60 9.15 6.7 Q9.91 5.60 10.68 6.7 Q11.44 5.60 12.20 6.7 L12.2 8.8 Z" fill="#7fb23c"/><path d="M-12.2 7.05 H12.2" stroke="#b6dc5e" stroke-width="0.6" opacity="0.9"/><path d="M-12.4 5.45 H9.5" stroke="#2c6fae" stroke-width="1.1"/><path d="M-12.4 5.45 H9.5" stroke="#6cc0f2" stroke-width="0.5"/><path d="M-12.2 12.5 L-12.2 10.2 Q-11.44 9.10 -10.67 10.2 Q-9.91 9.10 -9.15 10.2 Q-8.39 9.10 -7.62 10.2 Q-6.86 9.10 -6.10 10.2 Q-5.34 9.10 -4.57 10.2 Q-3.81 9.10 -3.05 10.2 Q-2.29 9.10 -1.52 10.2 Q-0.76 9.10 0.00 10.2 Q0.76 9.10 1.53 10.2 Q2.29 9.10 3.05 10.2 Q3.81 9.10 4.58 10.2 Q5.34 9.10 6.10 10.2 Q6.86 9.10 7.63 10.2 Q8.39 9.10 9.15 10.2 Q9.91 9.10 10.68 10.2 Q11.44 9.10 12.20 10.2 L12.2 12.5 Z" fill="#7fb23c"/><path d="M-12.2 10.55 H12.2" stroke="#b6dc5e" stroke-width="0.6" opacity="0.9"/><path d="M-12.4 8.95 H9.5" stroke="#2c6fae" stroke-width="1.1"/><path d="M-12.4 8.95 H9.5" stroke="#6cc0f2" stroke-width="0.5"/><path d="M10.6 -1.4 V12.4" stroke="#1f4f86" stroke-width="2.9"/><path d="M10.6 -1.4 V12.4" stroke="#55aee8" stroke-width="1.7"/><path d="M10.4 1 V3 M10.4 6.5 V8" stroke="#d4f0ff" stroke-width="0.5"/><rect x="-13" y="-1.5" width="26" height="14" rx="1.8" fill="none" stroke="#5a3a14" stroke-width="1"/><path d="M-2.5 -7.2 H4.6 V-1.2 H-2.5 Z" fill="#9a3626" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M0.2 -5.6 H2.8 V-3.4 H0.2 Z" fill="#f2d98a" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M-7.4 -13 H-0.4 L5.6 -6.8 H-1.8 Z" fill="#5c4034" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-5.8 -11.7 H0.2 M-4.3 -10.1 H1.8 M-2.8 -8.5 H3.3" stroke="#3e2a22" stroke-width="0.6"/>
<path d="M-7.2 -12.6 H-0.6" stroke="#8a6252" stroke-width="0.6"/>
<path d="M-12.6 -1.2 V-7.6 L-7.4 -12.6 L-2.2 -7.6 V-1.2 Z" fill="#c9472f" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-11.6 -7.4 L-7.4 -11.4 L-3.2 -7.4" stroke="#f4ead8" stroke-width="0.8" fill="none" stroke-linejoin="round"/>
<path d="M-12 -7 V-1.6" stroke="#e06a50" stroke-width="0.7"/>
<rect x="-8.6" y="-10" width="2.4" height="2" fill="#3e1a10" stroke="#f4ead8" stroke-width="0.6"/>
<rect x="-10" y="-6" width="5.2" height="4.8" fill="#7a2616" stroke="#f4ead8" stroke-width="0.8"/>
<path d="M-10 -6 L-4.8 -1.2 M-4.8 -6 L-10 -1.2" stroke="#f4ead8" stroke-width="0.6"/><path d="M7.6 -1.4 L9.9 -9.4 M12.6 -1.4 L10.5 -9.4" stroke="#2a1a0e" stroke-width="1.5" stroke-linecap="round"/>
<path d="M7.6 -1.4 L9.9 -9.4 M12.6 -1.4 L10.5 -9.4" stroke="#8a8f96" stroke-width="0.7" stroke-linecap="round"/>
<path d="M8.6 -5 H11.7 M9.3 -7.4 H11.1 M8.6 -5 L11.1 -7.4" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M10.4 -10.8 H13.4" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M12.6 -12.6 L14.4 -12 L14.4 -9.4 L12.6 -9.4 Z" fill="#c9472f" stroke="#2a1a0e" stroke-width="0.7" stroke-linejoin="round"/>
<circle cx="10.2" cy="-10.8" r="3.5" fill="#e9ecee" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M10.2 -14.3 V-7.3 M6.7 -10.8 H13.7 M7.73 -13.27 L12.67 -8.33 M12.67 -13.27 L7.73 -8.33" stroke="#8a929a" stroke-width="0.6"/>
<circle cx="10.2" cy="-10.8" r="3.5" fill="none" stroke="#2a1a0e" stroke-width="0.9"/>
<circle cx="10.2" cy="-10.8" r="1" fill="#c9472f" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M6.6 -1.2 V-4.4 H11.4 V-1.2 Z" fill="#8a5a32" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<ellipse cx="9" cy="-4.4" rx="2.4" ry="0.8" fill="#3c8fd0" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M6.8 -2.6 H11.2" stroke="#4a3018" stroke-width="0.6"/><path d="M7.4 -3.8 V-1.6" stroke="#b07a48" stroke-width="0.6"/>`,  // redrawn v103 (graphics review)
  farm3: `<rect x="-11" y="-9" width="25.5" height="22.5" fill="#000" opacity="0.22"/>
<rect x="-13" y="-1.5" width="26" height="14" rx="0.8" fill="#ecc853" stroke="#6e4f16" stroke-width="1"/>
<path d="M-12.5 1.2 H12.5 M-12.5 4.4 H12.5 M-12.5 10.2 H12.5" stroke="#c09a32" stroke-width="1.3"/>
<path d="M-12.5 7.3 H12.5" stroke="#a37a3a" stroke-width="2.4"/>
<path d="M4 -1.5 V-7 H12.5 V-1.5 Z" fill="#9aa3ad" stroke="#262b33" stroke-width="0.9"/>
<path d="M3.3 -7 L5.5 -10 H11 L13.2 -7 Z" fill="#b8432f" stroke="#262b33" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M6 -1.5 V-5 H10.5 V-1.5" fill="#3a3f46" stroke="#262b33" stroke-width="0.6"/>
<path d="M6.3 -4.2 H10.2 M6.3 -3 H10.2" stroke="#6b737d" stroke-width="0.5"/>
<path d="M-13 -1.5 V-9.5 A4.25 3 0 0 1 -4.5 -9.5 V-1.5 Z" fill="#b9c1ca" stroke="#262b33" stroke-width="0.9"/>
<path d="M-4.5 -1.5 V-9.5 A4.25 3 0 0 1 4 -9.5 V-1.5 Z" fill="#b9c1ca" stroke="#262b33" stroke-width="0.9"/>
<path d="M-11.6 -9.5 V-2 M-3.1 -9.5 V-2" stroke="#eef2f6" stroke-width="1.3"/>
<path d="M-6.1 -9.5 V-2 M2.4 -9.5 V-2" stroke="#7d8692" stroke-width="1.3"/>
<path d="M-13 -9.5 H-4.5 M-13 -6.5 H-4.5 M-13 -4 H-4.5 M-4.5 -9.5 H4 M-4.5 -6.5 H4 M-4.5 -4 H4" stroke="#6b737d" stroke-width="0.5"/>
<path d="M-11.3 -11 A3 1.6 0 0 1 -7 -12.3" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.8"/>
<path d="M-2.8 -11 A3 1.6 0 0 1 1.5 -12.3" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.8"/>
<path d="M-8.75 -12.5 V-13.8 M-0.25 -12.5 V-13.8" stroke="#262b33" stroke-width="1"/>
<g transform="translate(-4 3.2)">
<path d="M-6 3.5 V0 H1 L2 -5 H7 V3.5 Z" fill="#2f9a43" stroke="#123a1a" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M2.8 -4.2 H6.2 V-0.5 H2.2 Z" fill="#bfe6ff" stroke="#123a1a" stroke-width="0.5"/>
<path d="M-5 0.8 H0.6" stroke="#7ed37a" stroke-width="0.8"/>
<path d="M-3.5 0 V-3.5" stroke="#262b33" stroke-width="0.9"/>
<circle cx="-3.5" cy="-4.4" r="0.9" fill="#9aa1a8" opacity="0.8"/>
<circle cx="4.2" cy="4" r="3.4" fill="#22262c" stroke="#0f1114" stroke-width="0.7"/><circle cx="4.2" cy="4" r="1.4" fill="#f2c14e"/>
<circle cx="-4" cy="5" r="2.2" fill="#22262c" stroke="#0f1114" stroke-width="0.7"/><circle cx="-4" cy="5" r="0.9" fill="#f2c14e"/>
</g>`,
  wheatTile: `<path d="M-9.5 11 L-9.5 3.2" stroke="#7a5212" stroke-width="1.25" stroke-linecap="round"/><path d="M-9.5 11 L-9.5 3.2" stroke="#b88a2a" stroke-width="0.55" stroke-linecap="round"/><path d="M-4.8 12 L-4.8 -0.6" stroke="#7a5212" stroke-width="1.25" stroke-linecap="round"/><path d="M-4.8 12 L-4.8 -0.6" stroke="#b88a2a" stroke-width="0.55" stroke-linecap="round"/><path d="M0.2 11.5 L0.2 1.6" stroke="#7a5212" stroke-width="1.25" stroke-linecap="round"/><path d="M0.2 11.5 L0.2 1.6" stroke="#b88a2a" stroke-width="0.55" stroke-linecap="round"/><path d="M5 12 L5 -1.2" stroke="#7a5212" stroke-width="1.25" stroke-linecap="round"/><path d="M5 12 L5 -1.2" stroke="#b88a2a" stroke-width="0.55" stroke-linecap="round"/><path d="M9.6 11 L9.6 3.6" stroke="#7a5212" stroke-width="1.25" stroke-linecap="round"/><path d="M9.6 11 L9.6 3.6" stroke="#b88a2a" stroke-width="0.55" stroke-linecap="round"/><g transform="translate(-9.5 3.2) rotate(-14)"><path d="M-1.56 -2.04 L-2.79 -4.38" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.56 -2.04 L2.79 -4.38" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.56 -3.84 L-2.79 -6.18" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.56 -3.84 L2.79 -6.18" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.56 -5.64 L-2.79 -7.98" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.56 -5.64 L2.79 -7.98" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.56 -7.44 L-2.79 -9.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.56 -7.44 L2.79 -9.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M0 -9.72 V-11.16" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><g transform="translate(-0.75 -0.96) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.75 -0.96) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.75 -2.76) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.75 -2.76) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.75 -4.56) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.75 -4.56) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.75 -6.36) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.75 -6.36) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0 -7.92)"><ellipse rx="0.85" ry="1.71" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.75 -0.96) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#f4cd60"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(0.75 -0.96) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#dca23a"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.75 -2.76) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#f4cd60"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(0.75 -2.76) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#dca23a"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.75 -4.56) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#f4cd60"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(0.75 -4.56) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#dca23a"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.75 -6.36) rotate(-26)"><ellipse rx="0.90" ry="1.80" fill="#f4cd60"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(0.75 -6.36) rotate(26)"><ellipse rx="0.90" ry="1.80" fill="#dca23a"/><path d="M-0.31 -0.90 Q-0.49 0 -0.18 0.99" stroke="#fde6a0" stroke-width="0.33" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -7.92)"><ellipse rx="0.85" ry="1.71" fill="#f4cd60"/></g></g><g transform="translate(-4.8 -0.6) rotate(-6)"><path d="M-1.72 -2.24 L-3.07 -4.82" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -2.24 L3.07 -4.82" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -4.22 L-3.07 -6.80" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -4.22 L3.07 -6.80" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -6.20 L-3.07 -8.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -6.20 L3.07 -8.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -8.18 L-3.07 -10.76" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -8.18 L3.07 -10.76" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M0 -10.69 V-12.28" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><g transform="translate(-0.83 -1.06) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -1.06) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -3.04) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -3.04) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -5.02) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -5.02) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -7.00) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -7.00) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0 -8.71)"><ellipse rx="0.94" ry="1.88" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -1.06) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -1.06) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -3.04) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -3.04) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -5.02) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -5.02) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -7.00) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -7.00) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -8.71)"><ellipse rx="0.94" ry="1.88" fill="#f4cd60"/></g></g><g transform="translate(0.2 1.6) rotate(3)"><path d="M-1.61 -2.11 L-2.88 -4.53" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.61 -2.11 L2.88 -4.53" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.61 -3.97 L-2.88 -6.39" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.61 -3.97 L2.88 -6.39" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.61 -5.83 L-2.88 -8.25" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.61 -5.83 L2.88 -8.25" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.61 -7.69 L-2.88 -10.11" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.61 -7.69 L2.88 -10.11" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M0 -10.04 V-11.53" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><g transform="translate(-0.78 -0.99) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.78 -0.99) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.78 -2.85) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.78 -2.85) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.78 -4.71) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.78 -4.71) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.78 -6.57) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.78 -6.57) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0 -8.18)"><ellipse rx="0.88" ry="1.77" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.78 -0.99) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#f4cd60"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(0.78 -0.99) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#dca23a"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.78 -2.85) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#f4cd60"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(0.78 -2.85) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#dca23a"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.78 -4.71) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#f4cd60"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(0.78 -4.71) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#dca23a"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.78 -6.57) rotate(-26)"><ellipse rx="0.93" ry="1.86" fill="#f4cd60"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(0.78 -6.57) rotate(26)"><ellipse rx="0.93" ry="1.86" fill="#dca23a"/><path d="M-0.33 -0.93 Q-0.51 0 -0.19 1.02" stroke="#fde6a0" stroke-width="0.34" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -8.18)"><ellipse rx="0.88" ry="1.77" fill="#f4cd60"/></g></g><g transform="translate(5 -1.2) rotate(9)"><path d="M-1.72 -2.24 L-3.07 -4.82" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -2.24 L3.07 -4.82" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -4.22 L-3.07 -6.80" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -4.22 L3.07 -6.80" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -6.20 L-3.07 -8.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -6.20 L3.07 -8.78" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.72 -8.18 L-3.07 -10.76" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.72 -8.18 L3.07 -10.76" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M0 -10.69 V-12.28" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><g transform="translate(-0.83 -1.06) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -1.06) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -3.04) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -3.04) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -5.02) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -5.02) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -7.00) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.83 -7.00) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0 -8.71)"><ellipse rx="0.94" ry="1.88" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.83 -1.06) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -1.06) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -3.04) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -3.04) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -5.02) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -5.02) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.83 -7.00) rotate(-26)"><ellipse rx="0.99" ry="1.98" fill="#f4cd60"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0.83 -7.00) rotate(26)"><ellipse rx="0.99" ry="1.98" fill="#dca23a"/><path d="M-0.35 -0.99 Q-0.54 0 -0.20 1.09" stroke="#fde6a0" stroke-width="0.36" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -8.71)"><ellipse rx="0.94" ry="1.88" fill="#f4cd60"/></g></g><g transform="translate(9.6 3.6) rotate(16)"><path d="M-1.51 -1.97 L-2.70 -4.23" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.51 -1.97 L2.70 -4.23" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.51 -3.71 L-2.70 -5.97" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.51 -3.71 L2.70 -5.97" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.51 -5.45 L-2.70 -7.71" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.51 -5.45 L2.70 -7.71" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M-1.51 -7.19 L-2.70 -9.45" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M1.51 -7.19 L2.70 -9.45" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><path d="M0 -9.40 V-10.79" stroke="#a0721e" stroke-width="0.40" stroke-linecap="round"/><g transform="translate(-0.72 -0.93) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.72 -0.93) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.72 -2.67) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.72 -2.67) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.72 -4.41) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.72 -4.41) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.72 -6.15) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0.72 -6.15) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(0 -7.66)"><ellipse rx="0.83" ry="1.65" fill="#7a5212" stroke="#7a5212" stroke-width="1"/></g><g transform="translate(-0.72 -0.93) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#f4cd60"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(0.72 -0.93) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#dca23a"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.72 -2.67) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#f4cd60"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(0.72 -2.67) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#dca23a"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.72 -4.41) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#f4cd60"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(0.72 -4.41) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#dca23a"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(-0.72 -6.15) rotate(-26)"><ellipse rx="0.87" ry="1.74" fill="#f4cd60"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(0.72 -6.15) rotate(26)"><ellipse rx="0.87" ry="1.74" fill="#dca23a"/><path d="M-0.30 -0.87 Q-0.48 0 -0.17 0.96" stroke="#fde6a0" stroke-width="0.32" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -7.66)"><ellipse rx="0.83" ry="1.65" fill="#f4cd60"/></g></g>`,  // redrawn v103 (graphics review)
  wheat: `<g transform="translate(0.6 0.8) scale(0.93)"><ellipse cx="0" cy="13.2" rx="5" ry="1.4" fill="#000" opacity="0.18"/><path d="M-3.4 14 Q-2.6 8 0.6 2" stroke="#6e4810" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M-3.4 14 Q-2.6 8 0.6 2" stroke="#c2902e" stroke-width="1.2" fill="none" stroke-linecap="round"/>
<path d="M-2.6 9.4 Q-8.6 7.6 -10.4 1.8 Q-5 3.4 -2.4 7.6 Z" fill="#a8c24a" stroke="#6e4810" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-3.4 7.6 Q-6.6 5.4 -8.8 3.2" stroke="#d6e486" stroke-width="0.5" fill="none"/><g transform="translate(0.4 2.6) rotate(14)"><path d="M-3.58 -3.28 L-5.40 -6.92" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M3.58 -3.28 L5.40 -6.92" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M-3.58 -6.58 L-5.40 -10.22" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M3.58 -6.58 L5.40 -10.22" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M-3.58 -9.88 L-5.40 -13.52" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M3.58 -9.88 L5.40 -13.52" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M-3.58 -13.18 L-5.40 -16.82" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M3.58 -13.18 L5.40 -16.82" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><path d="M0 -17.20 V-19.60" stroke="#9a6a1c" stroke-width="0.50" stroke-linecap="round"/><g transform="translate(-2.00 -1.60) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(2.00 -1.60) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(-2.00 -4.90) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(2.00 -4.90) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(-2.00 -8.20) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(2.00 -8.20) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(-2.00 -11.50) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(2.00 -11.50) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(0 -14.40)"><ellipse rx="1.66" ry="2.66" fill="#6e4810" stroke="#6e4810" stroke-width="1.4"/></g><g transform="translate(-2.00 -1.60) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#f6cf5e"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(2.00 -1.60) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#e2a93a"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(-2.00 -4.90) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#f6cf5e"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(2.00 -4.90) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#e2a93a"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(-2.00 -8.20) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#f6cf5e"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(2.00 -8.20) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#e2a93a"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(-2.00 -11.50) rotate(-40)"><ellipse rx="1.75" ry="2.80" fill="#f6cf5e"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(2.00 -11.50) rotate(40)"><ellipse rx="1.75" ry="2.80" fill="#e2a93a"/><path d="M-0.61 -1.40 Q-0.96 0 -0.35 1.54" stroke="#fde9a6" stroke-width="0.55" fill="none" stroke-linecap="round"/></g><g transform="translate(0 -14.40)"><ellipse rx="1.66" ry="2.66" fill="#f6cf5e"/></g></g></g>`,  // redrawn v103 (graphics review)
  goldI: `<path d="M-11.6 10 L0.40000000000000036 10 L-1.0 5 L-10.2 5 Z" fill="#e9a62c" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M-2.9999999999999996 10 L0.40000000000000036 10 L-1.0 5 L-3.9999999999999996 5 Z" fill="#c9821c"/><path d="M-11.6 10 L0.40000000000000036 10 L-1.0 5 L-10.2 5 Z" fill="none" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M-10.2 5 L-1.0 5 L-2.1999999999999997 2.5 L-9.0 2.5 Z" fill="#ffe27a" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M-8.2 3.7 L-5.199999999999999 3.7" stroke="#fffbe0" stroke-width="1.1" stroke-linecap="round"/><path d="M-0.40000000000000036 10 L11.6 10 L10.2 5 L1.0 5 Z" fill="#e9a62c" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M8.2 10 L11.6 10 L10.2 5 L7.199999999999999 5 Z" fill="#c9821c"/><path d="M-0.40000000000000036 10 L11.6 10 L10.2 5 L1.0 5 Z" fill="none" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M1.0 5 L10.2 5 L9.0 2.5 L2.1999999999999997 2.5 Z" fill="#ffe27a" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M2.9999999999999996 3.7 L6.0 3.7" stroke="#fffbe0" stroke-width="1.1" stroke-linecap="round"/><path d="M-6 2.5 L6 2.5 L4.6 -2.5 L-4.6 -2.5 Z" fill="#e9a62c" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M2.6 2.5 L6 2.5 L4.6 -2.5 L1.6 -2.5 Z" fill="#c9821c"/><path d="M-6 2.5 L6 2.5 L4.6 -2.5 L-4.6 -2.5 Z" fill="none" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M-4.6 -2.5 L4.6 -2.5 L3.4 -5.0 L-3.4 -5.0 Z" fill="#ffe27a" stroke="#6b420a" stroke-width="1" stroke-linejoin="round"/><path d="M-2.6 -3.8 L0.4 -3.8" stroke="#fffbe0" stroke-width="1.1" stroke-linecap="round"/><path d="M-9 7.5 L-8 5.5" stroke="#fff3b0" stroke-width="1" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  oilI: `<path d="M0 -12.5 C5 -4.5 9.5 0.5 9.5 4.5 A9.5 9.5 0 0 1 -9.5 4.5 C-9.5 0.5 -5 -4.5 0 -12.5 Z" fill="#1e2129" stroke="#08090c" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M0 -12.5 C5 -4.5 9.5 0.5 9.5 4.5 A9.5 9.5 0 0 1 -9.5 4.5 C-9.5 0.5 -5 -4.5 0 -12.5 Z" fill="#23262f" stroke="#8c93b4" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M5.5 1.5 A6.6 6.6 0 0 1 2 10.2" stroke="#4b4f63" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M-5.6 2 A5.8 5.8 0 0 0 -3.6 8.6" stroke="#59c6e8" stroke-width="1.9" fill="none" stroke-linecap="round"/>
<path d="M-3.6 8.6 A5.8 5.8 0 0 0 0.2 10" stroke="#b07ce8" stroke-width="1.9" fill="none" stroke-linecap="round"/>
<path d="M-4.5 -2.2 L-2.6 -5.2" stroke="#e6e0ff" stroke-width="1.7" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  research: `<path d="M-4 -12 H4 M-2.5 -12 V-3 L-9 9 A2 2 0 0 0 -7 12 H7 A2 2 0 0 0 9 9 L2.5 -3 V-12" fill="#cfe8ff" stroke="#3d6f9e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M-6.5 5 H6.5 L8 9 A1 1 0 0 1 7 10.5 H-7 A1 1 0 0 1 -8 9 Z" fill="#7bd389"/>`,
  derrick: `<ellipse cx="0.5" cy="11.2" rx="14" ry="2.6" fill="#000" opacity="0.22"/>
<path d="M8 8.5 L10.75 -13 L13.5 8.5" fill="none" stroke="#2a1a0e" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M8 8.5 L10.75 -13 L13.5 8.5" fill="none" stroke="#b9c0c6" stroke-width="1" stroke-linejoin="round"/>
<path d="M8.8 1.5 L12.7 1.5 L9.5 -4.5 L12 -4.5 L10.2 -9.2 H11.3" fill="none" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M9.4 -13.3 H12.1" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-14 8 H14 V11.2 H-14 Z" fill="#a39886" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-13.4 8.9 H13.4" stroke="#c9bfae" stroke-width="0.7"/>
<path d="M-13 8.7 Q-10 6.6 -6.3 8.1 Q-5 9.8 -8.4 10.5 Q-12.4 10.9 -13 8.7 Z" fill="#14110f" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-11.4 8.5 Q-10 7.9 -8.8 8.3" stroke="#7a838c" stroke-width="0.7" fill="none" stroke-linecap="round"/>
<path d="M-10 -0.5 V4" stroke="#2a1a0e" stroke-width="1"/>
<rect x="-11.3" y="3.6" width="2.8" height="5" fill="#59616b" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-12.2 4.1 H-7.6" stroke="#2a1a0e" stroke-width="1.3" stroke-linecap="round"/>
<rect x="1.6" y="4.6" width="7.6" height="3.6" rx="0.6" fill="#59616b" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-6 8.2 L-1.5 -4.6 L3 8.2" fill="none" stroke="#2a1a0e" stroke-width="3" stroke-linejoin="round"/>
<path d="M-6 8.2 L-1.5 -4.6 L3 8.2" fill="none" stroke="#7b8289" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M-4.1 3.2 H1.1" stroke="#2a1a0e" stroke-width="2.3"/><path d="M-3.9 3.2 H0.9" stroke="#7b8289" stroke-width="1"/>
<path d="M7.6 -6 L5.4 4.6" stroke="#2a1a0e" stroke-width="1.9" stroke-linecap="round"/>
<path d="M7.6 -6 L5.4 4.6" stroke="#8d969e" stroke-width="0.8" stroke-linecap="round"/>
<path d="M5.4 6.4 L1.4 4.6 A4.4 4.4 0 0 1 9.6 2.2 Z" fill="#3d434a" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M2.5 3.4 A3.3 3.3 0 0 1 7.6 1.6" stroke="#6b737b" stroke-width="0.7" fill="none"/>
<circle cx="5.4" cy="5.4" r="1" fill="#f2c14e" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-9 -3.3 L8.7 -7.2 L9.2 -5.1 L-8.5 -1.2 Z" fill="#d6503a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.2 -2.8 L8.4 -6.5" stroke="#f08a6a" stroke-width="0.6"/>
<path d="M-9 -3.3 Q-13.4 -4.3 -13 -1.1 Q-12.4 1.8 -10 2.1 L-8.5 -1.2 Z" fill="#d6503a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11.9 -2.6 Q-12 -0.6 -10.8 0.7" stroke="#a8362a" stroke-width="0.8" fill="none"/>
<circle cx="-1.5" cy="-4.5" r="1.25" fill="#f2c14e" stroke="#2a1a0e" stroke-width="0.6"/>`,  // redrawn v103 (graphics review)
  post: `<ellipse cx="0.5" cy="10.6" rx="14" ry="2.6" fill="#000" opacity="0.22"/>
<path d="M-11 10 V-8 H-8.5 V-10.5 H3 V-8 H5.5 V10 Z" fill="#c08a52" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 -4.5 H5.5 M-11 -1 H5.5 M-11 2.5 H5.5 M-11 6 H5.5" stroke="#8a5a32" stroke-width="0.8"/>
<path d="M-11 -7.4 H5.5 M-11 -3.9 H5.5 M-11 -0.4 H5.5 M-11 3.1 H5.5 M-11 6.6 H5.5" stroke="#dcab72" stroke-width="0.5"/>
<path d="M-8.5 -10.5 H3" stroke="#dcab72" stroke-width="0.8"/>
<rect x="-8" y="-8.2" width="10" height="3.4" fill="#e8d6aa" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-6.4 -6.5 H-3.5 M-2.2 -6.5 H0.6" stroke="#8a5a32" stroke-width="0.9" stroke-linecap="round"/>
<rect x="-3.6" y="2.6" width="4.4" height="7.4" fill="#4a2c18" stroke="#2a1a0e" stroke-width="0.8"/>
<rect x="-9.6" y="3" width="3.8" height="3.2" fill="#f2c14e" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-7.7 3 V6.2" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M-12.6 1.4 L-10.6 -2.6 H6.6 L8.2 1.4 Z" fill="#8c4a30" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9 -2.6 L-10.4 1.4 M-5.4 -2.6 L-6.2 1.4 M-1.8 -2.6 L-2 1.4 M1.8 -2.6 L2.2 1.4 M5 -2.6 L6 1.4" stroke="#6a3420" stroke-width="0.6"/>
<path d="M-10.6 -2.6 H6.6" stroke="#b86a48" stroke-width="0.7"/>
<path d="M-11.6 1.4 V10 M7.2 1.4 V10" stroke="#2a1a0e" stroke-width="1.6"/>
<path d="M-11.6 1.6 V10 M7.2 1.6 V10" stroke="#a0683e" stroke-width="0.7"/>
<path d="M11.2 10 V-10.5" stroke="#2a1a0e" stroke-width="1.9" stroke-linecap="round"/>
<path d="M11.2 10 V-10.5" stroke="#a0683e" stroke-width="0.8"/>
<path d="M8 -10.2 H13.2 L14.6 -8.7 L13.2 -7.2 H8 Z" fill="#e8d6aa" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M14.2 -6.3 H9.2 L7.8 -4.8 L9.2 -3.3 H14.2 Z" fill="#d6b27a" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<rect x="6.8" y="5" width="5.4" height="5" fill="#b88446" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M6.8 5 L12.2 10 M12.2 5 L6.8 10" stroke="#7a4c22" stroke-width="0.7"/>
<rect x="9.8" y="1.6" width="4" height="3.4" fill="#c99456" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M9.8 3.3 H13.8" stroke="#7a4c22" stroke-width="0.6"/>
<circle cx="-10.4" cy="7.4" r="3.2" fill="none" stroke="#2a1a0e" stroke-width="1.8"/>
<circle cx="-10.4" cy="7.4" r="3.2" fill="none" stroke="#a0683e" stroke-width="0.8"/>
<path d="M-10.4 4.2 V10.6 M-13.6 7.4 H-7.2 M-12.66 5.14 L-8.14 9.66 M-8.14 5.14 L-12.66 9.66" stroke="#2a1a0e" stroke-width="0.6"/>
<circle cx="-10.4" cy="7.4" r="0.9" fill="#5a3a1e" stroke="#2a1a0e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  airport: `<ellipse cx="0" cy="11.6" rx="14.4" ry="2.4" fill="#000" opacity="0.22"/>
<path d="M-14 3 H14 V12 H-14 Z" fill="#7d8a6a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14 5.2 H14 V10.8 H-14 Z" fill="#3d434a" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-9.5 8 H-6.5 M-4 8 H-1 M1.5 8 H4.5 M7 8 H10" stroke="#f4f1e6" stroke-width="0.9"/>
<path d="M-13 6.4 V9.6 M-12 6.4 V9.6 M12 6.4 V9.6 M13 6.4 V9.6" stroke="#f4f1e6" stroke-width="0.6"/>
<rect x="-13" y="-4.6" width="15" height="7.6" fill="#e8e2d2" stroke="#2a1a0e" stroke-width="1"/>
<rect x="-13.6" y="-6" width="16.2" height="1.8" fill="#9aa2aa" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-13 -5.5 H2" stroke="#c9ced6" stroke-width="0.5"/>
<rect x="-11.6" y="-3" width="12.2" height="3" fill="#7cc3e8" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-8.6 -3 V0 M-5.6 -3 V0 M-2.6 -3 V0" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M-11.2 -2.6 L-10 -0.4 M-8.2 -2.6 L-7 -0.4" stroke="#d8f0fb" stroke-width="0.5"/>
<rect x="-6.6" y="0.6" width="2.2" height="2.4" fill="#4a525b"/>
<rect x="5.6" y="-8" width="3.6" height="11" fill="#e8e2d2" stroke="#2a1a0e" stroke-width="1"/>
<path d="M8.2 -8 V3" stroke="#bfb8a6" stroke-width="0.9"/>
<path d="M4.2 -8.6 H10.6 L9.6 -12.4 H5.2 Z" fill="#69c9a0" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M5.6 -11.6 L6 -9.2 M7.4 -12 V-9" stroke="#c8f2dc" stroke-width="0.5"/>
<path d="M4.6 -12.4 H10.2 L9.4 -14 H5.4 Z" fill="#9aa2aa" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M12.4 3 V-4" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M12.6 -4 L14.6 -3.5 L14.6 -2.3 L12.6 -1.9 Z" fill="#f08a3a" stroke="#2a1a0e" stroke-width="0.5" stroke-linejoin="round"/>
<g transform="translate(-1 8)"><path d="M6.4 0 C6.4 -0.8 5.6 -1.1 4.6 -1.1 H1 L-1.6 -5.6 H-3.2 L-2 -1.1 H-5 L-6.4 -2.8 H-7.4 L-6.6 0 L-7.4 2.8 H-6.4 L-5 1.1 H-2 L-3.2 5.6 H-1.6 L1 1.1 H4.6 C5.6 1.1 6.4 0.8 6.4 0 Z" fill="#f6f8fa" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M4.6 -0.4 H5.6" stroke="#2a6f96" stroke-width="0.7"/><path d="M-6.6 0 H-5" stroke="#d64045" stroke-width="0.8"/></g>`,  // redrawn v103 (graphics review)
  plane: `<g transform="translate(1.2 1.1)" fill="#000" opacity="0.22"><path d="M-8.2 -1 L-11 -6.2 H-12.8 L-12.2 -1 Z M-8.2 1 L-11 6.2 H-12.8 L-12.2 1 Z M3.8 -2 L2.2 -13.6 H-1.8 L-1.6 -2 Z M3.8 2 L2.2 13.6 H-1.8 L-1.6 2 Z M12.6 0 C12.6 -1.9 11 -2.5 8.4 -2.5 L-9 -1.3 L-12.4 -0.6 V0.6 L-9 1.3 L8.4 2.5 C11 2.5 12.6 1.9 12.6 0 Z"/></g>
<path d="M-8.2 -1 L-11 -6.2 H-12.8 L-12.2 -1 Z M-8.2 1 L-11 6.2 H-12.8 L-12.2 1 Z" fill="#e9edf0" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M3.8 -2 L2.2 -13.6 H-1.8 L-1.6 -2 Z M3.8 2 L2.2 13.6 H-1.8 L-1.6 2 Z" fill="#eef1f3" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M12.6 0 C12.6 -1.9 11 -2.5 8.4 -2.5 L-9 -1.3 L-12.4 -0.6 V0.6 L-9 1.3 L8.4 2.5 C11 2.5 12.6 1.9 12.6 0 Z" fill="#f4f1e8" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11.4 -5.6 H-12.6 L-12.4 -4.2 H-11 Z M-11.4 5.6 H-12.6 L-12.4 4.2 H-11 Z" fill="#c23b2b"/>
<path d="M2.1 -13 H-1.75 V-11.4 H2 Z M2.1 13 H-1.75 V11.4 H2 Z" fill="#3b6fc4"/>
<path d="M2.4 -3.2 L1.2 -12.4 M2.4 3.2 L1.2 12.4" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-11.6 0 H7" stroke="#3b6fc4" stroke-width="1.2"/>
<path d="M-12.6 0 H-8" stroke="#c23b2b" stroke-width="1.6" stroke-linecap="round"/>
<path d="M8.2 -1.7 Q10.6 -1.6 10.8 0 Q10.6 1.6 8.2 1.7 Z" fill="#2a5a86" stroke="#2a1a0e" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M8.8 -1 Q9.8 -0.9 10 -0.2" stroke="#bfe0ff" stroke-width="0.6" fill="none" stroke-linecap="round"/>
<path d="M-6 -1.8 H5" stroke="#ffffff" stroke-width="0.7" stroke-linecap="round"/>
<ellipse cx="13.2" cy="0" rx="0.8" ry="4.6" fill="#d6dce2" opacity="0.55"/>
<path d="M13.2 -4.4 V4.4" stroke="#2a1a0e" stroke-width="1.1" stroke-linecap="round"/>
<circle cx="12.8" cy="0" r="1.1" fill="#c23b2b" stroke="#2a1a0e" stroke-width="0.7"/>`,  // redrawn v103 (graphics review)
  base: `<rect x="-11" y="-5" width="25" height="18" rx="1" fill="#000" opacity="0.22"/>
    <path d="M-13 -1 L-10 -7 H10 L13 -1 Z" fill="#55603a" stroke="#1f2414" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-8 -7 L-10 -1 M-4 -7 L-5 -1 M0 -7 V-1 M4 -7 L5 -1 M8 -7 L10 -1" stroke="#454f2e" stroke-width="0.8"/>
    <rect x="-12" y="-1" width="24" height="10" fill="#7d8a52" stroke="#1f2414" stroke-width="1"/>
    <path d="M-12 1 H12" stroke="#9aa86a" stroke-width="0.9"/>
    <rect x="-2.6" y="2.5" width="5.2" height="6.5" fill="#2f3520"/>
    <rect x="-9.5" y="2.5" width="4" height="2.8" fill="#2b3038"/><rect x="5.5" y="2.5" width="4" height="2.8" fill="#2b3038"/>
    <path d="M0 -6.4 L0.95 -3.9 H3.5 L1.45 -2.4 L2.25 0.1 L0 -1.4 L-2.25 0.1 L-1.45 -2.4 L-3.5 -3.9 H-0.95 Z" fill="#f4f1e6" stroke="#1f2414" stroke-width="0.5" stroke-linejoin="round"/>
    <path d="M-13 9 H13 V12.5 H-13 Z" fill="#c2a878" stroke="#5a4a2a" stroke-width="0.9"/>
    <path d="M-9.5 9 V12.5 M-4 9 V12.5 M4 9 V12.5 M9.5 9 V12.5 M-6.8 10.75 H-1.2 M1.2 10.75 H6.8" stroke="#5a4a2a" stroke-width="0.6"/>
    <path d="M10 -1 V-14" stroke="#2b3038" stroke-width="1.1"/>
    <path d="M10.4 -14 L15 -12.4 L10.4 -10.8 Z" fill="#7bd389" stroke="#1d4a26" stroke-width="0.6" stroke-linejoin="round"/>`,
  fort: `<ellipse cx="0.5" cy="12" rx="14.4" ry="2.3" fill="#000" opacity="0.24"/>
<path d="M-7 12.4 V-3 H-6 V-5.2 H-3.6 V-3 H-1.2 V-5.2 H1.2 V-3 H3.6 V-5.2 H6 V-3 H7 V12.4 Z" fill="#b9b3a5" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7 -1.6 H7" stroke="#d8d3c6" stroke-width="0.8"/>
<path d="M-7 1.8 H7 M-7 5.2 H7 M-4.8 -1.4 V1.8 M0 -1.4 V1.8 M4.8 -1.4 V1.8 M-2.4 1.8 V5.2 M2.4 1.8 V5.2" stroke="#8f897c" stroke-width="0.6"/>
<path d="M-4 12.4 V7.4 A4 4 0 0 1 4 7.4 V12.4 Z" fill="#2a2420" stroke="#2a1a0e" stroke-width="1"/>
<path d="M-2.2 12.4 V4.6 M0 12.4 V3.4 M2.2 12.4 V4.6 M-3.6 6.4 H3.6 M-4 8.8 H4 M-4 11.2 H4" stroke="#8d969e" stroke-width="0.6"/>
<path d="M-4.8 12.4 V7.4 A4.8 4.8 0 0 1 4.8 7.4 V12.4" fill="none" stroke="#7d776b" stroke-width="0.9"/>
<g>
<path d="M-13.8 12.6 L-12.6 7 V-4.8 H-13.3 V-6.6 H-13.3 V-9.2 H-11.4 V-7.4 H-10.3 V-9.2 H-8.6 V-7.4 H-7.5 V-9.2 H-5.6 V-6.6 V-4.8 H-6.3 V7 L-5.2 12.6 Z" fill="#c8c2b4" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.6 -4.6 V7 L-7.5 12.2 H-5.4 L-6.3 7 V-4.6 Z" fill="#9b9588"/>
<path d="M-13.3 -6.6 H-5.6" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-13.3 -4.8 H-5.6" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-12.6 -4 H-6.3" stroke="#7d776b" stroke-width="0.9"/>
<path d="M-12.6 7 H-6.3" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-13.2 9.8 H-5.7" stroke="#8f897c" stroke-width="0.6"/>
<path d="M-12.6 0.6 H-6.3 M-12.6 4 H-6.3 M-10.6 -3.8 V0.6 M-8.6 0.6 V4 M-10.6 4 V7" stroke="#8f897c" stroke-width="0.55"/>
<path d="M-12.5 -8.4 V-6.8 M-9.6 -8.4 V-7.6" stroke="#ece8de" stroke-width="0.6"/>
<rect x="-10" y="-2.8" width="1.1" height="3.2" rx="0.5" fill="#1d1a18"/>
<rect x="-10" y="2" width="1.1" height="3" rx="0.5" fill="#1d1a18"/>
</g>
<g transform="translate(19 0)">
<path d="M-13.8 12.6 L-12.6 7 V-4.8 H-13.3 V-6.6 H-13.3 V-9.2 H-11.4 V-7.4 H-10.3 V-9.2 H-8.6 V-7.4 H-7.5 V-9.2 H-5.6 V-6.6 V-4.8 H-6.3 V7 L-5.2 12.6 Z" fill="#c8c2b4" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.6 -4.6 V7 L-7.5 12.2 H-5.4 L-6.3 7 V-4.6 Z" fill="#9b9588"/>
<path d="M-13.3 -6.6 H-5.6" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-13.3 -4.8 H-5.6" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-12.6 -4 H-6.3" stroke="#7d776b" stroke-width="0.9"/>
<path d="M-12.6 7 H-6.3" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-13.2 9.8 H-5.7" stroke="#8f897c" stroke-width="0.6"/>
<path d="M-12.6 0.6 H-6.3 M-12.6 4 H-6.3 M-10.6 -3.8 V0.6 M-8.6 0.6 V4 M-10.6 4 V7" stroke="#8f897c" stroke-width="0.55"/>
<path d="M-12.5 -8.4 V-6.8 M-9.6 -8.4 V-7.6" stroke="#ece8de" stroke-width="0.6"/>
<rect x="-10" y="-2.8" width="1.1" height="3.2" rx="0.5" fill="#1d1a18"/>
<rect x="-10" y="2" width="1.1" height="3" rx="0.5" fill="#1d1a18"/>
</g>
<path d="M10.5 -9 V-15" stroke="#2a1a0e" stroke-width="1.4" stroke-linecap="round"/>
<path d="M10.9 -14.8 H14.8 L13.4 -13 L14.8 -11.2 H10.9 Z" fill="#7bd389" stroke="#2a1a0e" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M11.4 -14 H13.4" stroke="#b6eec0" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  soldier: `<ellipse cx="0.5" cy="12.8" rx="7.5" ry="1.8" fill="#000" opacity="0.25"/>
<path d="M-1.2 4 L-4.6 10.8 L-2.2 11.8 L1 6 Z" fill="#3e4f24" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-1.6 4 L1.4 4 L4.4 10.6 L1.9 11.6 Z" fill="#4c602c" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5.6 10.6 L-2.2 11.4 L-2.6 13 L-6.4 12.4 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M1.6 11.4 L4.4 10.4 L5.8 11.8 L5.6 12.9 L2 12.9 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-4.4 -1.6 L-6.2 3.6" stroke="#1e1610" stroke-width="3" stroke-linecap="round"/><path d="M-4.4 -1.6 L-6.2 3.4" stroke="#55692f" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="-6.3" cy="4.4" r="1.25" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<path d="M-4.4 5 V-0.2 Q-4.4 -3.4 -1.4 -3.4 H1.6 Q4.6 -3.4 4.6 -0.2 V5 Z" fill="#749340" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.4 -3 Q4.2 -2.6 4.2 0 V4.6 H2.4 Z" fill="#55692f"/>
<path d="M-3.4 3.6 V-0.4 Q-3.4 -2.2 -2 -2.5" stroke="#8fae55" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M-4.4 2.4 H4.6" stroke="#1e1610" stroke-width="1.9"/><path d="M-4.2 2.4 H4.4" stroke="#c9a464" stroke-width="1"/>
<path d="M-3.6 -3 L3.6 2" stroke="#1e1610" stroke-width="1.7"/><path d="M-3.6 -3 L3.6 2" stroke="#c9a464" stroke-width="0.8"/>
<path d="M0.2 2.3 h1.6 v1.2 h-1.6 z" fill="#e0c070" stroke="#1e1610" stroke-width="0.5"/>
<path d="M9.4 -13.8 L9.1 -9.6" stroke="#1e1610" stroke-width="1.6" stroke-linecap="round"/><path d="M9.4 -13.8 L9.1 -9.6" stroke="#e8edf2" stroke-width="0.7" stroke-linecap="round"/>
<path d="M8.4 -9.8 L9.6 -9.8 L9 0 L10.2 5.4 L7.4 6.2 L6.8 0.8 Z" fill="#8a5a34" stroke="#1e1610" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M8.7 -9 L8.3 -1.5" stroke="#4a4f57" stroke-width="0.8" stroke-linecap="round"/>
<path d="M7.6 1.4 L8.2 5.2" stroke="#b07a4a" stroke-width="0.6" stroke-linecap="round"/>
<path d="M3.8 -1.8 L6.4 1.8 L7.8 -0.6" stroke="#1e1610" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.8 -1.8 L6.4 1.8 L7.6 -0.5" stroke="#749340" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<circle cx="8.1" cy="-0.9" r="1.25" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<path d="M-1 -4 V-2.6 H1.4 V-4" fill="#d9a77c" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0.3" cy="-7" r="3.5" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="2" cy="-6.9" r="0.55" fill="#1e1610"/>
<path d="M-3.9 -7.6 C-3.9 -12.6 4.5 -12.6 4.5 -7.6 Z" fill="#7a6a34" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5.4 -7.4 Q0.3 -8.8 6 -7.4" stroke="#1e1610" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M-5.2 -7.45 Q0.3 -8.75 5.8 -7.45" stroke="#6a5c2c" stroke-width="0.9" stroke-linecap="round" fill="none"/>
<path d="M-2.4 -9.4 Q-1.6 -11.1 0.6 -11.3" stroke="#bfae6a" stroke-width="1" fill="none" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  gear: `<path d="M-2.96 -7.86 L-2.44 -10.93 L2.44 -10.93 L2.96 -7.86 L3.47 -7.65 L6.00 -9.46 L9.46 -6.00 L7.65 -3.47 L7.86 -2.96 L10.93 -2.44 L10.93 2.44 L7.86 2.96 L7.65 3.47 L9.46 6.00 L6.00 9.46 L3.47 7.65 L2.96 7.86 L2.44 10.93 L-2.44 10.93 L-2.96 7.86 L-3.47 7.65 L-6.00 9.46 L-9.46 6.00 L-7.65 3.47 L-7.86 2.96 L-10.93 2.44 L-10.93 -2.44 L-7.86 -2.96 L-7.65 -3.47 L-9.46 -6.00 L-6.00 -9.46 L-3.47 -7.65 Z M3.2 0 A3.2 3.2 0 1 0 -3.2 0 A3.2 3.2 0 1 0 3.2 0 Z" fill="#a9b4c1" fill-rule="evenodd" stroke="#232b35" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-6.3 -2.5 A6.8 6.8 0 0 1 2.5 -6.3" stroke="#e4eaf1" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M6.3 2.5 A6.8 6.8 0 0 1 -2.5 6.3" stroke="#77828f" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<circle r="5.2" fill="none" stroke="#232b35" stroke-width="0.9"/>
<circle r="3.2" fill="#3a4350" stroke="#232b35" stroke-width="1"/>`,  // redrawn v103 (graphics review)
  treeA: `<ellipse cx="2.4" cy="3.0" rx="10.6" ry="9.4" fill="#000" opacity="0.24"/><circle cx="6.78" cy="1.73" r="5.60" fill="#1c3818"/><circle cx="2.47" cy="5.49" r="4.96" fill="#1c3818"/><circle cx="-3.52" cy="6.85" r="6.06" fill="#1c3818"/><circle cx="-6.31" cy="1.27" r="5.23" fill="#1c3818"/><circle cx="-5.68" cy="-4.77" r="5.88" fill="#1c3818"/><circle cx="0.15" cy="-5.88" r="4.86" fill="#1c3818"/><circle cx="5.69" cy="-4.31" r="5.69" fill="#1c3818"/><circle cx="0.00" cy="0.00" r="7.50" fill="#1c3818"/><circle cx="6.78" cy="1.73" r="4.60" fill="#2b5326"/><circle cx="2.47" cy="5.49" r="3.96" fill="#2b5326"/><circle cx="-3.52" cy="6.85" r="5.06" fill="#2b5326"/><circle cx="-6.31" cy="1.27" r="4.23" fill="#2b5326"/><circle cx="-5.68" cy="-4.77" r="4.88" fill="#2b5326"/><circle cx="0.15" cy="-5.88" r="3.86" fill="#2b5326"/><circle cx="5.69" cy="-4.31" r="4.69" fill="#2b5326"/><circle cx="0.00" cy="0.00" r="6.50" fill="#2b5326"/><circle cx="6.01" cy="0.63" r="3.96" fill="#3f7a35"/><circle cx="1.70" cy="4.39" r="3.40" fill="#3f7a35"/><circle cx="-4.29" cy="5.75" r="4.35" fill="#3f7a35"/><circle cx="-7.08" cy="0.17" r="3.64" fill="#3f7a35"/><circle cx="-6.45" cy="-5.87" r="4.19" fill="#3f7a35"/><circle cx="-0.62" cy="-6.98" r="3.32" fill="#3f7a35"/><circle cx="4.92" cy="-5.41" r="4.04" fill="#3f7a35"/><circle cx="-0.77" cy="-1.10" r="5.59" fill="#3f7a35"/><circle cx="-2.60" cy="-2.40" r="4.00" fill="#2b5326"/><circle cx="2.60" cy="1.60" r="3.60" fill="#2b5326"/><circle cx="-1.60" cy="3.40" r="3.00" fill="#2b5326"/><circle cx="3.00" cy="-3.60" r="2.80" fill="#2b5326"/><circle cx="-3.23" cy="-3.30" r="3.44" fill="#3f7a35"/><circle cx="1.97" cy="0.70" r="3.10" fill="#3f7a35"/><circle cx="-2.23" cy="2.50" r="2.58" fill="#3f7a35"/><circle cx="2.37" cy="-4.50" r="2.41" fill="#3f7a35"/><circle cx="-3.40" cy="-2.80" r="3.40" fill="#3f7a35"/><circle cx="-0.60" cy="-4.20" r="2.80" fill="#3f7a35"/><circle cx="-4.80" cy="0.60" r="2.50" fill="#3f7a35"/><circle cx="-1.40" cy="-0.80" r="2.60" fill="#3f7a35"/><circle cx="-3.89" cy="-3.50" r="2.79" fill="#5c9e44"/><circle cx="-1.09" cy="-4.90" r="2.30" fill="#5c9e44"/><circle cx="-5.29" cy="-0.10" r="2.05" fill="#5c9e44"/><circle cx="-1.89" cy="-1.50" r="2.13" fill="#5c9e44"/><circle cx="-4.60" cy="-4.00" r="0.80" fill="#93cb68"/><circle cx="-1.40" cy="-5.60" r="0.60" fill="#93cb68"/>`,  // redrawn v103 (graphics review)
  treeB: `<ellipse cx="2.0" cy="3.2" rx="10.6" ry="9.0" fill="#000" opacity="0.22"/><circle cx="-1.16" cy="-1.91" r="4.00" fill="#10301f"/><circle cx="-3.83" cy="-0.25" r="3.70" fill="#10301f"/><circle cx="-6.99" cy="-1.09" r="4.18" fill="#10301f"/><circle cx="-7.06" cy="-4.41" r="3.82" fill="#10301f"/><circle cx="-4.61" cy="-6.54" r="4.06" fill="#10301f"/><circle cx="-1.83" cy="-4.99" r="3.70" fill="#10301f"/><circle cx="-4.20" cy="-3.20" r="4.72" fill="#10301f"/><circle cx="-1.16" cy="-1.91" r="3.00" fill="#23503b"/><circle cx="-3.83" cy="-0.25" r="2.70" fill="#23503b"/><circle cx="-6.99" cy="-1.09" r="3.18" fill="#23503b"/><circle cx="-7.06" cy="-4.41" r="2.82" fill="#23503b"/><circle cx="-4.61" cy="-6.54" r="3.06" fill="#23503b"/><circle cx="-1.83" cy="-4.99" r="2.70" fill="#23503b"/><circle cx="-4.20" cy="-3.20" r="3.72" fill="#23503b"/><circle cx="-1.93" cy="-3.01" r="2.58" fill="#326b4d"/><circle cx="-4.60" cy="-1.35" r="2.32" fill="#326b4d"/><circle cx="-7.76" cy="-2.19" r="2.73" fill="#326b4d"/><circle cx="-7.83" cy="-5.51" r="2.43" fill="#326b4d"/><circle cx="-5.38" cy="-7.64" r="2.63" fill="#326b4d"/><circle cx="-2.60" cy="-6.09" r="2.32" fill="#326b4d"/><circle cx="-4.97" cy="-4.30" r="3.20" fill="#326b4d"/><circle cx="-5.10" cy="-4.10" r="2.70" fill="#23503b"/><circle cx="-5.73" cy="-5.00" r="2.32" fill="#326b4d"/><circle cx="-6.24" cy="-5.00" r="2.28" fill="#326b4d"/><circle cx="-4.08" cy="-5.96" r="1.68" fill="#326b4d"/><circle cx="-6.73" cy="-5.70" r="1.87" fill="#4c8e65"/><circle cx="-4.57" cy="-6.66" r="1.38" fill="#4c8e65"/><circle cx="-7.20" cy="-5.90" r="0.60" fill="#88c29c"/><circle cx="8.13" cy="-1.53" r="3.50" fill="#10301f"/><circle cx="5.91" cy="-0.14" r="3.25" fill="#10301f"/><circle cx="3.27" cy="-0.84" r="3.65" fill="#10301f"/><circle cx="3.22" cy="-3.61" r="3.35" fill="#10301f"/><circle cx="5.25" cy="-5.38" r="3.55" fill="#10301f"/><circle cx="7.57" cy="-4.09" r="3.25" fill="#10301f"/><circle cx="5.60" cy="-2.60" r="4.10" fill="#10301f"/><circle cx="8.13" cy="-1.53" r="2.50" fill="#23503b"/><circle cx="5.91" cy="-0.14" r="2.25" fill="#23503b"/><circle cx="3.27" cy="-0.84" r="2.65" fill="#23503b"/><circle cx="3.22" cy="-3.61" r="2.35" fill="#23503b"/><circle cx="5.25" cy="-5.38" r="2.55" fill="#23503b"/><circle cx="7.57" cy="-4.09" r="2.25" fill="#23503b"/><circle cx="5.60" cy="-2.60" r="3.10" fill="#23503b"/><circle cx="7.36" cy="-2.63" r="2.15" fill="#326b4d"/><circle cx="5.14" cy="-1.24" r="1.94" fill="#326b4d"/><circle cx="2.50" cy="-1.94" r="2.28" fill="#326b4d"/><circle cx="2.45" cy="-4.71" r="2.02" fill="#326b4d"/><circle cx="4.48" cy="-6.48" r="2.19" fill="#326b4d"/><circle cx="6.80" cy="-5.19" r="1.94" fill="#326b4d"/><circle cx="4.83" cy="-3.70" r="2.67" fill="#326b4d"/><circle cx="4.85" cy="-3.35" r="2.25" fill="#23503b"/><circle cx="4.22" cy="-4.25" r="1.94" fill="#326b4d"/><circle cx="3.90" cy="-4.10" r="1.90" fill="#326b4d"/><circle cx="5.70" cy="-4.90" r="1.40" fill="#326b4d"/><circle cx="3.41" cy="-4.80" r="1.56" fill="#4c8e65"/><circle cx="5.21" cy="-5.60" r="1.15" fill="#4c8e65"/><circle cx="3.10" cy="-4.85" r="0.50" fill="#88c29c"/><circle cx="4.24" cy="5.97" r="4.20" fill="#10301f"/><circle cx="1.39" cy="7.74" r="3.88" fill="#10301f"/><circle cx="-1.98" cy="6.85" r="4.39" fill="#10301f"/><circle cx="-2.05" cy="3.31" r="4.01" fill="#10301f"/><circle cx="0.56" cy="1.04" r="4.26" fill="#10301f"/><circle cx="3.53" cy="2.69" r="3.88" fill="#10301f"/><circle cx="1.00" cy="4.60" r="4.97" fill="#10301f"/><circle cx="4.24" cy="5.97" r="3.20" fill="#23503b"/><circle cx="1.39" cy="7.74" r="2.88" fill="#23503b"/><circle cx="-1.98" cy="6.85" r="3.39" fill="#23503b"/><circle cx="-2.05" cy="3.31" r="3.01" fill="#23503b"/><circle cx="0.56" cy="1.04" r="3.26" fill="#23503b"/><circle cx="3.53" cy="2.69" r="2.88" fill="#23503b"/><circle cx="1.00" cy="4.60" r="3.97" fill="#23503b"/><circle cx="3.47" cy="4.87" r="2.75" fill="#326b4d"/><circle cx="0.62" cy="6.64" r="2.48" fill="#326b4d"/><circle cx="-2.75" cy="5.75" r="2.92" fill="#326b4d"/><circle cx="-2.82" cy="2.21" r="2.59" fill="#326b4d"/><circle cx="-0.21" cy="-0.06" r="2.81" fill="#326b4d"/><circle cx="2.76" cy="1.59" r="2.48" fill="#326b4d"/><circle cx="0.23" cy="3.50" r="3.41" fill="#326b4d"/><circle cx="0.04" cy="3.64" r="2.88" fill="#23503b"/><circle cx="-0.59" cy="2.74" r="2.48" fill="#326b4d"/><circle cx="-1.18" cy="2.68" r="2.43" fill="#326b4d"/><circle cx="1.13" cy="1.66" r="1.79" fill="#326b4d"/><circle cx="-1.67" cy="1.98" r="1.99" fill="#4c8e65"/><circle cx="0.64" cy="0.96" r="1.47" fill="#4c8e65"/><circle cx="-2.20" cy="1.72" r="0.64" fill="#88c29c"/>`,  // redrawn v103 (graphics review)
  treeD: broadleaf('#566f2a', '#718f33', '#90ad43', '#b6cc68'),
  treeC: `<ellipse cx="2.6" cy="3.0" rx="9.2" ry="7.8" fill="#000" opacity="0.24"/><polygon points="11.40,0.20 9.03,1.96 10.03,4.27 7.68,5.20 8.36,8.36 5.20,7.68 4.36,10.24 1.96,9.03 0.20,11.40 -1.56,9.03 -3.79,9.82 -4.80,7.68 -7.72,8.12 -7.28,5.20 -9.63,4.27 -8.63,1.96 -11.34,0.20 -8.63,-1.56 -9.84,-3.96 -7.28,-4.80 -7.72,-7.72 -4.80,-7.28 -3.79,-9.42 -1.56,-8.63 0.20,-11.00 1.96,-8.63 4.27,-9.63 5.20,-7.28 8.36,-7.96 7.68,-4.80 10.24,-3.96 9.03,-1.56" fill="#1a4330" stroke="#0c2418" stroke-width="1.0" stroke-linejoin="round"/><polygon points="10.00,-0.30 7.94,1.34 8.74,3.44 6.68,4.37 7.20,7.20 4.37,6.68 3.52,8.93 1.34,7.94 -0.30,10.00 -1.94,7.94 -3.97,8.55 -4.97,6.68 -7.58,6.98 -7.28,4.37 -9.34,3.44 -8.54,1.34 -10.91,-0.30 -8.54,-1.94 -9.53,-4.12 -7.28,-4.97 -7.58,-7.58 -4.97,-7.28 -3.97,-9.15 -1.94,-8.54 -0.30,-10.60 1.34,-8.54 3.44,-9.34 4.37,-7.28 7.20,-7.80 6.68,-4.97 8.93,-4.12 7.94,-1.94" fill="#25573f"/><polygon points="8.05,2.03 5.92,3.12 6.19,5.49 3.80,5.46 2.94,7.69 0.84,6.56 -0.96,8.13 -2.29,6.15 -4.61,6.71 -4.88,4.34 -7.19,3.75 -6.32,1.53 -8.10,-0.07 -6.29,-1.63 -7.13,-3.87 -4.80,-4.42 -4.50,-6.79 -2.19,-6.19 -0.82,-8.15 0.95,-6.55 3.07,-7.64 3.89,-5.40 6.28,-5.39 5.97,-3.02 8.08,-1.90 6.70,0.06" fill="#173b2b"/><polygon points="6.56,0.88 4.58,1.88 4.85,4.09 2.62,4.05 1.84,6.13 -0.12,5.06 -1.78,6.54 -3.01,4.69 -5.17,5.22 -5.40,3.01 -7.56,2.48 -6.73,0.41 -8.40,-1.06 -6.71,-2.51 -7.50,-4.59 -5.33,-5.08 -5.06,-7.29 -2.92,-6.72 -1.65,-8.55 -0.01,-7.05 1.95,-8.08 2.71,-5.99 4.93,-5.99 4.62,-3.79 6.59,-2.76 5.30,-0.95" fill="#2f6b4b"/><polygon points="4.67,-0.47 3.15,0.65 3.36,2.53 1.47,2.54 0.53,4.18 -1.01,3.08 -2.73,3.85 -3.33,2.06 -5.18,1.67 -4.61,-0.13 -5.87,-1.53 -4.35,-2.65 -4.56,-4.53 -2.67,-4.54 -1.73,-6.18 -0.19,-5.08 1.53,-5.85 2.13,-4.06 3.98,-3.67 3.41,-1.87" fill="#173b2b"/><polygon points="3.38,-1.42 1.99,-0.41 2.18,1.29 0.47,1.30 -0.38,2.79 -1.77,1.78 -3.33,2.49 -3.86,0.86 -5.55,0.52 -5.02,-1.11 -6.18,-2.38 -4.79,-3.39 -4.98,-5.09 -3.27,-5.10 -2.42,-6.59 -1.03,-5.58 0.53,-6.29 1.06,-4.66 2.75,-4.32 2.22,-2.69" fill="#3f845b"/><polygon points="1.09,-1.16 0.02,-0.67 -0.39,0.43 -1.44,-0.11 -2.55,0.26 -2.79,-0.89 -3.77,-1.53 -3.02,-2.43 -3.13,-3.60 -1.96,-3.58 -1.11,-4.39 -0.40,-3.46 0.77,-3.31 0.48,-2.17" fill="#204a35"/><polygon points="0.11,-1.88 -0.80,-1.48 -1.13,-0.54 -2.01,-1.00 -2.95,-0.68 -3.14,-1.66 -3.98,-2.19 -3.33,-2.94 -3.44,-3.93 -2.45,-3.90 -1.74,-4.59 -1.15,-3.80 -0.16,-3.68 -0.42,-2.72" fill="#6db083"/>`,  // redrawn v103 (graphics review)
  rockA: chunk(GREY),
  rockB: at(-4, 1, 0.62, chunk(PALE)) + at(5, -3, 0.5, chunk(GREY)) + at(4, 6, 0.4, chunk(GREY)),
  rockC: at(-5, -3, 0.36, chunk(GREY)) + at(4, -5, 0.3, chunk(PALE)) + at(0, 3, 0.46, chunk(PALE)) + at(8, 4, 0.28, chunk(GREY)) + at(-8, 5, 0.25, chunk(GREY)),
  oreA: chunk(RUST) + fleck(-2, -4.5, 1.7) + fleck(4.5, -1, 1.3) + fleck(-5.5, 2, 1.1),
  oreB: at(-4, 1, 0.62, chunk(DEEP)) + at(5, -3, 0.5, chunk(RUST)) + at(4, 6, 0.4, chunk(RUST)) + fleck(-5, -1, 1.3) + fleck(5, -4.5, 1.1) + fleck(4, 5.5, 0.9),
  oreC: at(-5, -3, 0.36, chunk(RUST)) + at(4, -5, 0.3, chunk(DEEP)) + at(0, 3, 0.46, chunk(RUST)) + at(8, 4, 0.28, chunk(DEEP)) + at(-8, 5, 0.25, chunk(RUST)) + fleck(0, 1.5, 1.1) + fleck(-5, -4, 0.8),
  settle1: `<ellipse cx="0" cy="10" rx="13" ry="3" fill="#000" opacity="0.2"/>
<path d="M-7.5 10 V2 H7.5 V10 Z" fill="#c49a64" stroke="#5a3d22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7.5 10 Q0 11.6 7.5 10" fill="none" stroke="#5a3d22" stroke-width="1"/>
<path d="M-7 5 Q0 6.4 7 5 M-7 7.8 Q0 9.2 7 7.8" stroke="#9a7444" stroke-width="0.7" fill="none"/>
<path d="M-2 10.6 V6 A2 2 0 0 1 2 6 V10.6 Z" fill="#3a2614"/>
<path d="M-10.5 3 L0 -10 L10.5 3 Q0 5.5 -10.5 3 Z" fill="#d9b45a" stroke="#6b4a1a" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7 1 L-1 -8 M-3 3 L0 -9 M2 3.4 L1 -8.5 M6 2.8 L1.5 -7.5" stroke="#b08a34" stroke-width="0.7"/>
<path d="M-8.5 0.6 L0 -8.5" stroke="#f2d98a" stroke-width="0.9"/>
<path d="M-1.4 -9.4 L0 -12 L1.4 -9.4" fill="none" stroke="#6b4a1a" stroke-width="1" stroke-linejoin="round"/>
<path d="M-10.5 3 Q0 5.5 10.5 3" fill="none" stroke="#6b4a1a" stroke-width="1"/>
<path d="M9 11.5 L12 9.5 M9 9.5 L12 11.5" stroke="#5a3d22" stroke-width="1"/>
<path d="M9.4 10.8 C9 9.2 10 8.4 10.5 7.4 C11 8.4 12 9 11.6 10.8 Z" fill="#ffb238" stroke="#d9531e" stroke-width="0.5"/>
<circle cx="11.6" cy="5.6" r="1.1" fill="#d9dde2" opacity="0.6"/><circle cx="12.6" cy="3.6" r="0.8" fill="#d9dde2" opacity="0.45"/>`,
  settle2: SETTLE_ART[1], settle3: SETTLE_ART[2], settle4: SETTLE_ART[3], settlement: SETTLE_ART[1],
  person: `<circle cx="0" cy="-4.5" r="3" fill="#f2c14e" stroke="#5a4310" stroke-width="0.8"/>
    <path d="M-4.5 5 C-4.5 0 -2.5 -0.8 0 -0.8 C2.5 -0.8 4.5 0 4.5 5 Z" fill="#f2c14e" stroke="#5a4310" stroke-width="0.8"/>`,
  house: `<ellipse cx="1.5" cy="8.5" rx="10.5" ry="2.6" fill="#000" opacity="0.22"/>
<rect x="-9" y="-1" width="18" height="9.5" fill="#efdcb4" stroke="#6b4a2b" stroke-width="1"/>
<path d="M-11 -0.5 L-7 -8 H7 L11 -0.5 Z" fill="#d0563c" stroke="#6b2b1b" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9.5 -3 H9.5 M-8.3 -5.5 H8.3" stroke="#a8402a" stroke-width="0.7"/>
<path d="M-7 -8 H7" stroke="#f08a6a" stroke-width="0.8"/>
<rect x="3.5" y="-10.5" width="2.6" height="4.5" fill="#9a5a44" stroke="#4a2a1e" stroke-width="0.8"/>
<rect x="-2" y="2.5" width="4" height="6" fill="#7a4a2a" stroke="#4a2a1e" stroke-width="0.7"/>
<rect x="-7" y="2" width="3.6" height="3.2" fill="#f2d98a" stroke="#6b4a2b" stroke-width="0.7"/>
<rect x="3.4" y="2" width="3.6" height="3.2" fill="#f2d98a" stroke="#6b4a2b" stroke-width="0.7"/>
<path d="M-5.2 2 V5.2 M5.2 2 V5.2" stroke="#6b4a2b" stroke-width="0.5"/>`,
  house2: `<ellipse cx="1.5" cy="10.2" rx="12.5" ry="2.6" fill="#000" opacity="0.22"/>
<rect x="-11" y="-5" width="22" height="15" fill="#c98a6a" stroke="#4a2a1e" stroke-width="1"/>
<path d="M0 -5 V10" stroke="#4a2a1e" stroke-width="0.9"/>
<path d="M-12.5 -4.5 L-10 -11 H10 L12.5 -4.5 Z" fill="#4d6f96" stroke="#1f3450" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11.4 -7 H11.4 M-10.6 -9 H10.6" stroke="#3a5778" stroke-width="0.6"/>
<path d="M-10 -11 H10" stroke="#8fb2d8" stroke-width="0.8"/>
<rect x="-7" y="-10" width="3.4" height="3.6" fill="#7099c4" stroke="#1f3450" stroke-width="0.7"/>
<rect x="3.6" y="-10" width="3.4" height="3.6" fill="#7099c4" stroke="#1f3450" stroke-width="0.7"/>
<rect x="-6.4" y="-9.2" width="2.2" height="2" fill="#f2d98a"/><rect x="4.2" y="-9.2" width="2.2" height="2" fill="#f2d98a"/>
<rect x="-1.6" y="-13" width="3.2" height="3.4" fill="#8a5a44" stroke="#4a2a1e" stroke-width="0.7"/>
<g fill="#f2d98a" stroke="#4a2a1e" stroke-width="0.6">
<rect x="-9.4" y="-3.2" width="2.8" height="3.4"/><rect x="-4.6" y="-3.2" width="2.8" height="3.4"/>
<rect x="1.8" y="-3.2" width="2.8" height="3.4"/><rect x="6.6" y="-3.2" width="2.8" height="3.4"/>
<rect x="-9.4" y="2" width="2.8" height="3"/><rect x="6.6" y="2" width="2.8" height="3"/>
</g>
<path d="M-11 1 H11" stroke="#a86a4c" stroke-width="0.6"/>
<rect x="-4.6" y="4.5" width="3" height="5.5" fill="#2c4260" stroke="#1f3450" stroke-width="0.6"/>
<rect x="1.6" y="4.5" width="3" height="5.5" fill="#2c4260" stroke="#1f3450" stroke-width="0.6"/>
<path d="M-5.2 4.2 H-1 M1 4.2 H5.2" stroke="#efdcb4" stroke-width="0.8"/>`,
  house3: `<ellipse cx="2" cy="11" rx="13" ry="2.8" fill="#000" opacity="0.25"/>
<rect x="-12.5" y="-3" width="9" height="14" fill="#9aa6b4" stroke="#262c35" stroke-width="1"/>
<path d="M-12.5 -3 L-11 -5 H-2 L-3.5 -3 Z" fill="#c3ccd6" stroke="#262c35" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-11 -0.5 H-5 M-11 2.5 H-5 M-11 5.5 H-5" stroke="#f2d98a" stroke-width="1.2" stroke-dasharray="1.6 1"/>
<rect x="3.5" y="-6" width="9" height="17" fill="#a9b4c1" stroke="#262c35" stroke-width="1"/>
<path d="M3.5 -6 L5 -8 H14 L12.5 -6 Z" fill="#cdd5de" stroke="#262c35" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M12.5 11 V-6 L14 -8 V9 Z" fill="#7d8896" stroke="#262c35" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M5 -3.5 H11 M5 -0.5 H11 M5 2.5 H11 M5 5.5 H11" stroke="#f2d98a" stroke-width="1.2" stroke-dasharray="1.6 1"/>
<rect x="-5" y="-11" width="10" height="22" fill="#d3dbe4" stroke="#262c35" stroke-width="1"/>
<path d="M-5 -11 L-3.5 -13 H6.5 L5 -11 Z" fill="#eef2f6" stroke="#262c35" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M5 11 V-11 L6.5 -13 V9 Z" fill="#9aa6b4" stroke="#262c35" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-3.5 -8.8 H3.5 M-3.5 -6.2 H3.5 M-3.5 -3.5 H3.5 M-3.5 -0.5 H3.5 M-3.5 2.5 H3.5 M-3.5 5.5 H3.5" stroke="#f2d98a" stroke-width="1.3" stroke-dasharray="1.6 1"/>
<path d="M-4 -8.8 H-3 M-4 -3.5 H-3" stroke="#7fb3e0" stroke-width="1.3"/>
<rect x="-2" y="8" width="4" height="3" fill="#2b323d"/>
<path d="M1.5 -13 V-14.4" stroke="#262c35" stroke-width="0.8"/><circle cx="1.5" cy="-14.4" r="0.6" fill="#ff5a4a"/>`,
  burner: `<ellipse cx="0" cy="11" rx="14.2" ry="2.5" fill="#000" opacity="0.22"/>
<rect x="3.2" y="-11.4" width="3.6" height="9" fill="#a24a32" stroke="#2a1a0e" stroke-width="1"/>
<path d="M3.2 -8.4 H6.8 M3.2 -5.4 H6.8" stroke="#6e2e1e" stroke-width="0.6"/>
<path d="M4.1 -11.4 V-3" stroke="#c4664a" stroke-width="0.6"/>
<rect x="2.5" y="-12.6" width="5" height="1.7" fill="#4a2a22" stroke="#2a1a0e" stroke-width="0.8"/>
<circle cx="6.6" cy="-13.4" r="1.4" fill="#8d969e" stroke="#4a5058" stroke-width="0.5"/>
<circle cx="8.8" cy="-14" r="1" fill="#a8b0b7" stroke="#4a5058" stroke-width="0.4"/>
<path d="M7 -3.4 V-1 M3 10.5 L7 8 V-3.5 L3 -1 Z" fill="#7a3624" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M3 2 L7 -0.5 M3 5 L7 2.5 M3 8 L7 5.5" stroke="#5a2618" stroke-width="0.6"/>
<rect x="-12" y="-1" width="15" height="11.5" fill="#b65a3e" stroke="#2a1a0e" stroke-width="1"/>
<path d="M-12 1.8 H3 M-12 4.6 H3 M-12 7.4 H3" stroke="#7e3626" stroke-width="0.8"/>
<path d="M-9 -0.6 V1.8 M-4 -0.6 V1.8 M1 -0.6 V1.8 M-11 1.8 V4.6 M-6.5 1.8 V4.6 M-1.5 1.8 V4.6 M-4 4.6 V7.4 M1 4.6 V7.4 M-1.5 7.4 V10.2" stroke="#7e3626" stroke-width="0.6"/>
<path d="M-11.6 -0.2 H2.6" stroke="#d9805e" stroke-width="0.6"/>
<path d="M-12.8 -0.6 L-10 -5.4 H4.8 L3.6 -0.6 Z" fill="#5a4038" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M3.6 -0.6 L7.6 -3.2 L4.8 -5.4 Z" fill="#3e2a24" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-10 -5.4 H4.8" stroke="#8a6a5c" stroke-width="0.8"/>
<path d="M-11.6 -2.6 H4" stroke="#463028" stroke-width="0.6"/>
<path d="M-6.4 -5 V-9" stroke="#2a1a0e" stroke-width="1.8" stroke-linecap="round"/>
<path d="M-6.4 -5 V-9" stroke="#9aa2aa" stroke-width="0.8"/>
<circle cx="-6.8" cy="-10.6" r="1.8" fill="#f4f6f8" stroke="#9aa6b0" stroke-width="0.5"/>
<circle cx="-9.2" cy="-12" r="2.2" fill="#f4f6f8" stroke="#9aa6b0" stroke-width="0.5"/>
<circle cx="-12.1" cy="-12.6" r="2.4" fill="#ffffff" stroke="#9aa6b0" stroke-width="0.5"/>
<ellipse cx="-7" cy="11" rx="5.2" ry="1.4" fill="#ff9a2a" opacity="0.45"/>
<path d="M-10.4 10.5 V5.8 A3.4 3.4 0 0 1 -3.6 5.8 V10.5 Z" fill="#2a1410" stroke="#2a1a0e" stroke-width="1"/>
<path d="M-11.3 10.5 V5.8 A4.3 4.3 0 0 1 -2.7 5.8 V10.5" fill="none" stroke="#5a5048" stroke-width="0.9"/>
<path d="M-9.8 10.5 C-10 8.2 -8.4 6.8 -7.6 4.6 C-6.9 6.4 -5.9 6.8 -5.6 5.6 C-4 7.4 -4 9.2 -4.2 10.5 Z" fill="#ff9a2a"/>
<path d="M-8.6 10.5 C-8.6 9 -7.6 8.2 -7 7.2 C-6.4 8.2 -5.4 8.8 -5.4 10.5 Z" fill="#ffe27a"/>
<rect x="-2.2" y="2.4" width="4" height="3.2" fill="#ffcf6a" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-0.2 2.4 V5.6" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M6.4 12.2 L8 8.4 L10 7.2 L12.4 7.8 L14.2 10.6 L14.4 12.2 Z" fill="#2b2b2e" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M8.4 9 L9.8 8 L10.6 9.4 Z M11.2 8.4 L12.6 8.6 L12.2 9.8 Z M7.6 10.8 L9 10.2 L9.2 11.4 Z M11 10.6 L12.6 10.4 L12.8 11.6 Z" fill="#6a6f78"/>
<path d="M12.6 8.2 L13.8 3" stroke="#2a1a0e" stroke-width="1.4" stroke-linecap="round"/>
<path d="M12.6 8.2 L13.8 3" stroke="#a0683e" stroke-width="0.6"/>
<path d="M11.4 9.6 L12.2 7.4 L14.2 7.9 L13.4 10 Z" fill="#9aa2aa" stroke="#2a1a0e" stroke-width="0.6" stroke-linejoin="round"/>`,  // redrawn v103 (graphics review)
  rig: `<ellipse cx="0" cy="11.4" rx="14.4" ry="2.4" fill="#000" opacity="0.22"/>
<path d="M2 8 V-1.5 H13 V8 Z" fill="#7d8a96" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M4 -1 V8 M6 -1 V8 M8 -1 V8 M10 -1 V8 M12 -1 V8" stroke="#5c6873" stroke-width="0.6"/>
<path d="M1.2 -1.5 L3.2 -5 H13.4 L13.8 -1.5 Z" fill="#a24a32" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M3.2 -5 H13.4" stroke="#d07a5a" stroke-width="0.7"/>
<rect x="9" y="2" width="3" height="6" fill="#3a3f46" stroke="#2a1a0e" stroke-width="0.7"/>
<circle cx="5" cy="1.6" r="1.7" fill="#3d434a" stroke="#2a1a0e" stroke-width="0.7"/>
<circle cx="5" cy="1.6" r="0.6" fill="#c9ced3"/>
<path d="M-14 8 H14 V11.4 H-14 Z" fill="#8f8980" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-13.4 8.8 H13.4" stroke="#b8b2a8" stroke-width="0.7"/>
<path d="M-13.2 10.3 H2" stroke="#f2b82e" stroke-width="1.2" stroke-dasharray="1.4 1.4"/>
<rect x="-10" y="6.4" width="6" height="2.2" fill="#14171b" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-7 -8.4 L5 1.6" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-6 -8 L1.2 3.6" stroke="#2a1a0e" stroke-width="2.8" stroke-linecap="round"/>
<path d="M-6 -8 L1.2 3.6" stroke="#f2b82e" stroke-width="1.3" stroke-linecap="round"/>
<path d="M-11.5 8 L-8.2 -8.5 H-5.8 L-2.5 8" fill="none" stroke="#2a1a0e" stroke-width="3" stroke-linejoin="round"/>
<path d="M-11.5 8 L-8.2 -8.5 H-5.8 L-2.5 8" fill="none" stroke="#f2b82e" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M-10.6 3.4 H-3.4 M-9.6 -2.2 H-4.4 M-10.6 3.4 L-4.4 -2.2" fill="none" stroke="#2a1a0e" stroke-width="2" stroke-linejoin="round"/>
<path d="M-10.6 3.4 H-3.4 M-9.6 -2.2 H-4.4 M-10.6 3.4 L-4.4 -2.2" fill="none" stroke="#e0a020" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-11.1 7.4 L-7.9 -8.2" stroke="#ffd866" stroke-width="0.5"/>
<path d="M-8.4 -10 V5" stroke="#2a1a0e" stroke-width="0.7"/>
<rect x="-9.6" y="4.2" width="2.4" height="2.8" fill="#9aa2aa" stroke="#2a1a0e" stroke-width="0.6"/>
<circle cx="-7" cy="-10.4" r="3.4" fill="#59616b" stroke="#2a1a0e" stroke-width="1"/>
<circle cx="-7" cy="-10.4" r="2.2" fill="none" stroke="#a9b0b7" stroke-width="0.8"/>
<path d="M-7 -12.6 V-8.2 M-9.2 -10.4 H-4.8" stroke="#a9b0b7" stroke-width="0.6"/>
<circle cx="-7" cy="-10.4" r="0.9" fill="#2a1a0e"/>
<path d="M-4.3 -12.2 L4.2 0.4" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M2.6 11.2 L4 7.6 L6.6 5.4 L9.2 5 L11.8 6.4 L13.6 9.2 L13.8 11.2 Z" fill="#6e5e52" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M4.6 8 L6.4 6.4 L7.4 8 Z M8.6 6 L10.6 6.2 L10 7.8 Z M6.2 9.6 L7.8 8.8 L8.4 10.4 Z M10.6 8.6 L12.2 8.4 L12.4 10.2 Z" fill="#9a8a7c"/>
<circle cx="8.6" cy="8.6" r="0.7" fill="#d9822e"/><circle cx="5.2" cy="10" r="0.6" fill="#d9822e"/><circle cx="11.6" cy="7.4" r="0.6" fill="#d9822e"/>`,  // redrawn v103 (graphics review)
  solar: `<rect x="-10.5" y="-6" width="24" height="18" fill="#000" opacity="0.2"/>
<path d="M-8 9.5 V12 M8 9.5 V12 M-6 -2 V4 M6 -2 V4" stroke="#3d434a" stroke-width="1.4"/>
<path d="M-12.5 10 L-9 -10.5 H9 L12.5 10 Z" fill="#c9d3df" stroke="#22262c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11.4 9 L-8.2 -9.5 H8.2 L11.4 9 Z" fill="#1c3d7a"/>
<path d="M-3 -9.5 L-3.9 9 M3 -9.5 L3.9 9 M-9.2 -3.5 H9.2 M-10.3 2.6 H10.3" stroke="#7aa0dc" stroke-width="0.8"/>
<path d="M-8.2 -9.5 L-3 -9.5 L-10.3 2.6 L-10.9 6 Z" fill="#a9c8f4" opacity="0.35"/>
<path d="M-6.4 -9.5 L-4.4 -9.5 L-10.5 0.5 L-10.8 -1.2 Z" fill="#e6f0ff" opacity="0.55"/>
<path d="M4 9 L6 6.6 L7.6 9 Z" fill="#7aa0dc" opacity="0.4"/>
<rect x="9" y="8.5" width="4" height="3.5" rx="0.5" fill="#dfe4e8" stroke="#22262c" stroke-width="0.6"/>
<circle cx="11" cy="10.2" r="0.6" fill="#7ee05a"/>`,
  cabin: `<rect x="-9.5" y="-5" width="23" height="18" fill="#000" opacity="0.22"/>
<path d="M-11 -2 H6 V10 H-11 Z" fill="#a0683e" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 1 H6 M-11 4 H6 M-11 7 H6" stroke="#6e4426" stroke-width="0.9"/>
<path d="M-11 -0.6 H6 M-11 2.4 H6 M-11 5.4 H6 M-11 8.4 H6" stroke="#c48a58" stroke-width="0.6"/>
<path d="M-13 -1 L-7.5 -11 H4 L8.5 -1 Z" fill="#6e4426" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 -4 H6.5 M-9.4 -7 H5.2" stroke="#4e2e18" stroke-width="0.8"/>
<path d="M-7.5 -11 H4" stroke="#c48a58" stroke-width="0.8"/>
<rect x="1" y="-14" width="2.6" height="5" fill="#7b8289" stroke="#2b3038" stroke-width="0.7"/>
<circle cx="3" cy="-15" r="1.4" fill="#d9dde2" opacity="0.7"/>
<rect x="-5.5" y="3" width="4.2" height="7" fill="#3e2414"/>
<rect x="0.5" y="1" width="3.5" height="3" fill="#f2c14e" stroke="#3e2414" stroke-width="0.6"/>
<circle cx="-11" cy="1" r="0.8" fill="#d9a36a" stroke="#3e2414" stroke-width="0.4"/><circle cx="-11" cy="4" r="0.8" fill="#d9a36a" stroke="#3e2414" stroke-width="0.4"/><circle cx="-11" cy="7" r="0.8" fill="#d9a36a" stroke="#3e2414" stroke-width="0.4"/>
<g stroke="#3e2414" stroke-width="0.6">
<circle cx="8.2" cy="9.8" r="1.7" fill="#d9a36a"/><circle cx="11.6" cy="9.8" r="1.7" fill="#d9a36a"/>
<circle cx="9.9" cy="6.8" r="1.7" fill="#d9a36a"/><circle cx="13" cy="6.9" r="1.4" fill="#d9a36a"/>
<circle cx="8.2" cy="3.9" r="1.4" fill="#d9a36a"/>
</g>
<g fill="none" stroke="#8a5a2e" stroke-width="0.4"><circle cx="8.2" cy="9.8" r="0.7"/><circle cx="11.6" cy="9.8" r="0.7"/><circle cx="9.9" cy="6.8" r="0.7"/></g>
<path d="M9 -4 L12.5 -10" stroke="#5a3a1e" stroke-width="1.1" stroke-linecap="round"/>
<path d="M11.3 -11.5 L13.8 -10 L12.9 -8.2 L11 -9 Z" fill="#cfd5db" stroke="#3d434a" stroke-width="0.5" stroke-linejoin="round"/>
<ellipse cx="9" cy="-2.8" rx="2.4" ry="1.3" fill="#c48a58" stroke="#3e2414" stroke-width="0.6"/>`,
  camp: `<ellipse cx="0" cy="11.2" rx="14.4" ry="2.5" fill="#000" opacity="0.22"/>
<path d="M-4 10.5 L-2.4 2 L1 -4.5 L5.5 -10.5 L10 -8.5 L12.8 -3 L14 4 L14 10.5 Z" fill="#7b8289" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-2.4 2 L1 -4.5 L5.5 -10.5 L10 -8.5 L7.4 -4 L4 -2.5 L1.4 1.5 Z" fill="#a9b0b6"/>
<path d="M10 -8.5 L12.8 -3 L14 4 L14 10.5 L11.8 10.5 L11.4 2 L7.4 -4 Z" fill="#5d646b"/>
<path d="M5.5 -10.5 L7.4 -4 M1 -4.5 L4 -2.5" stroke="#5d646b" stroke-width="0.6" fill="none"/>
<path d="M2.8 -6.8 L4.1 -7.5 L4.2 -6.2 Z M9.8 -2.2 L11 -2.8 L11 -1.4 Z" fill="#d9822e" stroke="#2a1a0e" stroke-width="0.35"/>
<path d="M2 10.5 V3.6 Q6 1.2 10 3.6 V10.5 Z" fill="#14110f"/>
<path d="M2.1 10.5 V2.4 M9.9 10.5 V2.4" stroke="#2a1a0e" stroke-width="2.2"/>
<path d="M2.1 10.5 V2.6 M9.9 10.5 V2.6" stroke="#a0683e" stroke-width="1"/>
<path d="M0.7 2.2 H11.3" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M0.8 2.1 H11.2" stroke="#c48a58" stroke-width="1.1" stroke-linecap="round"/>
<path d="M11.9 10.2 L12.9 2.8" stroke="#2a1a0e" stroke-width="1.7" stroke-linecap="round"/>
<path d="M11.9 10.2 L12.9 2.8" stroke="#a0683e" stroke-width="0.7" stroke-linecap="round"/>
<path d="M10.6 4 Q12.6 1.6 14.5 3.8" stroke="#2a1a0e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M10.8 3.8 Q12.6 2 14.2 3.6" stroke="#c9ced3" stroke-width="0.8" fill="none" stroke-linecap="round"/>
<path d="M-14 9.4 L-10 -1.8 L-6 9.4 Z" fill="#e3cc94" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-10 -1.8 L-6 9.4 L-8.4 9.4 Z" fill="#c2a46a"/>
<path d="M-12.4 5 L-11.2 1.8 M-7.6 5 L-8.8 1.8" stroke="#c98a5a" stroke-width="0.9"/>
<path d="M-11.4 9.4 L-10 5 L-8.6 9.4 Z" fill="#4a3a28" stroke="#2a1a0e" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M-10 -1.8 V-3.8" stroke="#2a1a0e" stroke-width="1" stroke-linecap="round"/>
<path d="M-10 -2.2 L-14.4 8" stroke="#2a1a0e" stroke-width="0.4"/>
<path d="M-6 9.6 V11.4 M-3 9.6 V11.4 M0 9.6 V11.4 M3 9.6 V11.4 M6 9.6 V11.4 M9 9.6 V11.4" stroke="#6b4a2a" stroke-width="0.9"/>
<path d="M-7 10 H10 M-7 11 H10" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-5.6 5.4 H2.2 L1.2 9 H-4.6 Z" fill="#59616b" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-5.2 6.4 H1.8" stroke="#8d969e" stroke-width="0.5"/>
<path d="M-5.2 5.4 L-4.2 3.6 L-2.8 4.4 L-1.6 3.2 L-0.2 4.2 L1 3.6 L1.8 5.4 Z" fill="#c9824e" stroke="#2a1a0e" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-4 4.4 L-3.2 4.2 M-1.4 4 L-0.8 4.2" stroke="#f0b07a" stroke-width="0.5"/>
<circle cx="-3.6" cy="9.4" r="1" fill="#2b3038" stroke="#2a1a0e" stroke-width="0.5"/><circle cx="0" cy="9.4" r="1" fill="#2b3038" stroke="#2a1a0e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  silo: `<ellipse cx="0" cy="11.2" rx="14.4" ry="2.6" fill="#000" opacity="0.22"/>
<path d="M-13.6 3.4 V5.8 L-9.4 10.8 H9.4 L13.6 5.8 V3.4 L9.4 8.4 H-9.4 Z" fill="#7d7f76" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9.4 8.4 V10.8 M9.4 8.4 V10.8" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-13.6 3.4 L-9.4 -1.6 H9.4 L13.6 3.4 L9.4 8.4 H-9.4 Z" fill="#b3b4a8" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12.6 3.4 L-9 -0.8 H9" stroke="#d6d7cc" stroke-width="0.7" fill="none"/>
<ellipse cx="-3" cy="3.6" rx="6.6" ry="3.4" fill="#5f6159" stroke="#2a1a0e" stroke-width="0.9"/>
<ellipse cx="-3" cy="3.9" rx="5" ry="2.4" fill="#0f1114"/>
<path d="M-3 0.2 A6.6 3.4 0 0 1 3.6 3.6" stroke="#f2c14e" stroke-width="0.9" fill="none"/>
<path d="M-3 0.2 A6.6 3.4 0 0 1 3.6 3.6" stroke="#1d1d1d" stroke-width="0.9" fill="none" stroke-dasharray="1 1"/>
<path d="M4.6 6.8 L6 0.6 H11.4 L10.2 6.8 Z" fill="#6b7350" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M4.6 6.8 H10.2 V8 H4.6 Z" fill="#454a32" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M5.5 6.4 L6.8 1" stroke="#f2c14e" stroke-width="1.5"/>
<path d="M5.5 6.4 L6.8 1" stroke="#1d1d1d" stroke-width="1.5" stroke-dasharray="1 1"/>
<path d="M7.8 1.4 H10.8" stroke="#8a9468" stroke-width="0.6"/>
<path d="M7.6 3.8 H9.6" stroke="#2a1a0e" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-4.8 2.6 L-7 5 H-4.8 Z M-1.2 2.6 L1 5 H-1.2 Z" fill="#4e5636" stroke="#2a1a0e" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M-4.9 4.4 V-6.4 C-4.9 -9.6 -4 -12.4 -3 -14.2 C-2 -12.4 -1.1 -9.6 -1.1 -6.4 V4.4 Z" fill="#9aa572" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.9 -6.4 C-4.9 -9.6 -4 -12.4 -3 -14.2 C-2 -12.4 -1.1 -9.6 -1.1 -6.4 Z" fill="#4e5636" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-4 -7.6 C-4 -9.6 -3.6 -11 -3.1 -12.2" stroke="#7d8a5a" stroke-width="0.6" fill="none" stroke-linecap="round"/>
<path d="M-4 -5 V3.4" stroke="#c4cd9a" stroke-width="0.7" stroke-linecap="round"/>
<path d="M-2 -5.8 V4.2 H-1.1 V-6.4 Z" fill="#78834e"/>
<path d="M-4.9 -3 H-1.1" stroke="#c63d2f" stroke-width="1"/>`,  // redrawn v103 (graphics review)
  turret: `<ellipse cx="1.5" cy="3.5" rx="12.5" ry="10.5" fill="#000" opacity="0.22"/>
    <ellipse cx="0" cy="2" rx="11" ry="9.6" fill="#8a7450" stroke="#3a2e1a" stroke-width="1"/>
    <rect x="5.08" y="1.08" width="6.6" height="3.8" rx="1.90" transform="rotate(107.8 8.38 2.98)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="1.90" y="4.99" width="6.6" height="3.8" rx="1.90" transform="rotate(143.8 5.20 6.89)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-3.26" y="6.50" width="6.6" height="3.8" rx="1.90" transform="rotate(179.8 0.04 8.40)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-8.44" y="5.03" width="6.6" height="3.8" rx="1.90" transform="rotate(215.8 -5.14 6.93)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-11.66" y="1.14" width="6.6" height="3.8" rx="1.90" transform="rotate(251.8 -8.36 3.04)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-11.68" y="-3.68" width="6.6" height="3.8" rx="1.90" transform="rotate(287.8 -8.38 -1.78)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-8.50" y="-7.59" width="6.6" height="3.8" rx="1.90" transform="rotate(323.8 -5.20 -5.69)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="-3.34" y="-9.10" width="6.6" height="3.8" rx="1.90" transform="rotate(359.8 -0.04 -7.20)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="1.84" y="-7.63" width="6.6" height="3.8" rx="1.90" transform="rotate(395.8 5.14 -5.73)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/><rect x="5.06" y="-3.74" width="6.6" height="3.8" rx="1.90" transform="rotate(431.8 8.36 -1.84)" fill="#d8bf88" stroke="#4a3a1e" stroke-width="0.8"/>
    <ellipse cx="0" cy="0.6" rx="5.4" ry="4.6" fill="#3d3426"/>
    <g transform="rotate(-32)"><rect x="1" y="-1.4" width="13.5" height="2.8" rx="0.8" fill="#2b3038" stroke="#0f1114" stroke-width="0.7"/>
    <path d="M3.5 -1.3 V1.3 M5.5 -1.3 V1.3 M7.5 -1.3 V1.3" stroke="#6b737b" stroke-width="0.6"/>
    <rect x="13.2" y="-1.8" width="2" height="3.6" rx="0.5" fill="#14171b"/>
    <rect x="-2.6" y="-2.5" width="5.8" height="5" rx="1" fill="#3d434a" stroke="#0f1114" stroke-width="0.7"/>
    <rect x="-0.5" y="2.5" width="3" height="2.6" fill="#556b2f" stroke="#1f2414" stroke-width="0.6"/></g>
    <circle cx="-2.6" cy="2.8" r="2.6" fill="#55603a" stroke="#1f2414" stroke-width="0.8"/><path d="M-4.2 2.2 A1.8 1.8 0 0 1 -1.8 1" stroke="#8a9a5a" stroke-width="0.7" fill="none"/>`,
  airdef: `<ellipse cx="0.5" cy="9.6" rx="14" ry="4" fill="#000" opacity="0.22"/>
<path d="M-10.4 -1.2 V2" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-10.4 -1.2 V2" stroke="#9aa2aa" stroke-width="0.6"/>
<path d="M-12.6 2.2 L-10.4 -1 L-8.2 2.2 Z" fill="#59616b" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<g transform="translate(-10.4 -4.2) rotate(-30)">
<path d="M-4.4 0 A4.4 2 0 0 0 4.4 0 Z" fill="#8d969e" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<ellipse cx="0" cy="0" rx="4.4" ry="1.5" fill="#dfe3e6" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-2.8 -0.3 Q0 -1 2.6 -0.6" stroke="#ffffff" stroke-width="0.5" fill="none"/>
<path d="M0 0 V-3.2" stroke="#2a1a0e" stroke-width="0.7"/>
<circle cx="0" cy="-3.4" r="0.7" fill="#d64045" stroke="#2a1a0e" stroke-width="0.4"/>
</g>
<path d="M-10.4 -2.2 V2" stroke="#2a1a0e" stroke-width="1.4"/>
<path d="M-11.8 5.4 V7.6 A11.8 5.2 0 0 0 11.8 7.6 V5.4 Z" fill="#7d7f76" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<ellipse cx="0" cy="5.4" rx="11.8" ry="5.2" fill="#b3b4a8" stroke="#2a1a0e" stroke-width="1"/>
<path d="M-10.6 4.2 A11 4.4 0 0 1 2 0.4" stroke="#d6d7cc" stroke-width="0.7" fill="none"/>
<ellipse cx="0" cy="5.6" rx="8.6" ry="3.5" fill="#4a4d46" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-5.2 5 V6.6 A5.2 2.4 0 0 0 5.2 6.6 V5 Z" fill="#46522a" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<ellipse cx="0" cy="5" rx="5.2" ry="2.4" fill="#6b7a45" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-3.8 4.2 A4.4 1.8 0 0 1 1.6 2.8" stroke="#93a263" stroke-width="0.6" fill="none"/>
<path d="M-0.6 1.6 L10.4 -11.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-0.6 1.6 L10.4 -11.8" stroke="#59616b" stroke-width="1.2" stroke-linecap="round"/>
<path d="M2.4 3 L13.4 -10.4" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M2.4 3 L13.4 -10.4" stroke="#59616b" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-0.2 0.4 L9.8 -11.6 M2.8 1.8 L12.8 -10.2" stroke="#9aa2aa" stroke-width="0.4"/>
<path d="M9.2 -10.2 L11.4 -12.9 M12.2 -8.8 L14.4 -11.5" stroke="#2a1a0e" stroke-width="3" stroke-linecap="butt"/>
<path d="M9.5 -10.5 L11.1 -12.5 M12.5 -9.1 L14.1 -11.1" stroke="#8d969e" stroke-width="1.4"/>
<g transform="translate(1 3.4) rotate(-50)"><rect x="-3.4" y="-3.2" width="6.8" height="6.4" rx="1.2" fill="#6b7a45" stroke="#2a1a0e" stroke-width="1"/>
<path d="M-2.6 -2.4 H2.6" stroke="#93a263" stroke-width="0.7" stroke-linecap="round"/>
<circle cx="0" cy="0.6" r="1.1" fill="#3e4628" stroke="#2a1a0e" stroke-width="0.5"/></g>`,  // redrawn v103 (graphics review)
  mortar: `<g transform="scale(0.84)"><ellipse cx="1" cy="7" rx="13" ry="6" fill="#000" opacity="0.24"/>
    <ellipse cx="0" cy="5.5" rx="13" ry="6.5" fill="#b8a27a" stroke="#4a3a20" stroke-width="1"/>
    <path d="M-6 8 L10 0 L12.5 2.5 L-2.5 10.5 Z" fill="#9a6a3c" stroke="#2e1a08" stroke-width="1" stroke-linejoin="round"/>
    <g transform="rotate(-36 0 2)"><rect x="-7" y="-1" width="22" height="7" rx="3" fill="#3d434a" stroke="#0a0c0e" stroke-width="1.1"/>
    <rect x="13.4" y="-1.8" width="3" height="8.6" rx="1" fill="#4a5058" stroke="#0a0c0e" stroke-width="1"/>
    <circle cx="-7" cy="2.5" r="2.6" fill="#3d434a" stroke="#0a0c0e" stroke-width="1"/>
    <path d="M-4 0.8 H12" stroke="#b9c2ca" stroke-width="1.4" stroke-linecap="round"/></g>
    <circle cx="0" cy="5" r="6.4" fill="#d09a5c" stroke="#2e1a08" stroke-width="1.2"/>
    <circle cx="0" cy="5" r="4.4" fill="none" stroke="#5a3a1a" stroke-width="1"/>
    <path d="M0 -1 V11 M-6 5 H6 M-4.2 0.8 L4.2 9.2 M4.2 0.8 L-4.2 9.2" stroke="#5a3a1a" stroke-width="1.1"/>
    <circle cx="0" cy="5" r="1.7" fill="#2b3038"/>
    <circle cx="-9" cy="8" r="2" fill="#2b2f36" stroke="#0a0c0e" stroke-width="0.7"/><circle cx="-9.6" cy="7.4" r="0.6" fill="#a9b2ba"/></g>`,
  truck: `<ellipse cx="0" cy="8" rx="12" ry="2.5" fill="#000" opacity="0.2"/>
    <rect x="-12" y="-6" width="15" height="11" rx="1" fill="#c9a66b" stroke="#5a4310" stroke-width="1"/>
    <path d="M-12 -2 H3" stroke="#a6844c" stroke-width="0.9"/>
    <path d="M3 -3 H8 L12 1 V5 H3 Z" fill="#2f7de1" stroke="#1c4f99" stroke-width="1" stroke-linejoin="round"/>
    <path d="M5 -1.5 H7.5 L9.8 1 H5 Z" fill="#cfe3ff"/>
    <circle cx="-7" cy="6" r="2.6" fill="#2b3038"/><circle cx="7" cy="6" r="2.6" fill="#2b3038"/>
    <circle cx="-7" cy="6" r="1" fill="#8d969e"/><circle cx="7" cy="6" r="1" fill="#8d969e"/>`,
  bolt: `<path d="M2 -11 L-7 2 H-1 L-3 11 L7 -3 H1 Z" fill="#f2c14e" stroke="#5a4310" stroke-width="0.9" stroke-linejoin="round"/>`,
  station: `<rect x="-11" y="-8" width="25" height="21" rx="1" fill="#000" opacity="0.22"/>
    <rect x="-13" y="4" width="26" height="8" fill="#8a7a66" stroke="#3d342b" stroke-width="1"/>
    <path d="M-11 4.5 V11.5 M-7.5 4.5 V11.5 M-4 4.5 V11.5 M-0.5 4.5 V11.5 M3 4.5 V11.5 M6.5 4.5 V11.5 M10 4.5 V11.5" stroke="#5a3e2b" stroke-width="1.3"/>
    <path d="M-13 6 H13 M-13 10 H13" stroke="#2b3038" stroke-width="1.2"/><path d="M-13 5.6 H13 M-13 9.6 H13" stroke="#c9ced6" stroke-width="0.5"/>
    <rect x="-12" y="1.5" width="24" height="2.6" fill="#c9c2b2" stroke="#3d342b" stroke-width="0.8"/>
    <rect x="-10" y="-5" width="20" height="7" fill="#e8d9b8" stroke="#4a3626" stroke-width="1"/>
    <path d="M-8 2 V-1.5 A1.3 1.3 0 0 1 -5.4 -1.5 V2 Z M-2.6 2 V-1.5 A1.3 1.3 0 0 1 2.6 -1.5 V2 Z M5.4 2 V-1.5 A1.3 1.3 0 0 1 8 -1.5 V2 Z" fill="#3a4250"/>
    <path d="M-12 -4.5 L-9 -10 H9 L12 -4.5 Z" fill="#c4553a" stroke="#5a1f14" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-10 -6 H10" stroke="#e07a5a" stroke-width="0.9"/>
    <path d="M-4 -10 L0 -13.5 L4 -10 Z" fill="#c4553a" stroke="#5a1f14" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="0" cy="-7.4" r="2.3" fill="#f4f1e6" stroke="#4a3626" stroke-width="0.8"/><path d="M0 -8.8 V-7.4 H1.1" stroke="#2b3038" stroke-width="0.6" fill="none"/>`,
  port: `<rect x="-12" y="-12" width="25" height="25" rx="2" fill="#000" opacity="0.22"/>
    <rect x="-13" y="-13" width="26" height="26" rx="2" fill="#3f86c0" stroke="#163452" stroke-width="1.1"/>
    <path d="M-11 6 q2 -1.2 4 0 M5 9 q2 -1.2 4 0" stroke="#a6dcff" stroke-width="1" fill="none"/>
    <path d="M-13 -11 A2 2 0 0 1 -11 -13 H11 A2 2 0 0 1 13 -11 V-4 H-13 Z" fill="#d8ccaa" stroke="#4f4a44" stroke-width="1"/>
    <path d="M-13 -4 H13" stroke="#6e675c" stroke-width="1.8"/>
    <rect x="-4" y="-5" width="8" height="16" fill="#b5875a" stroke="#3a2412" stroke-width="1.1"/>
    <path d="M-4 0 H4 M-4 5 H4" stroke="#6b4a2b" stroke-width="1"/>
    <path d="M9 -4.5 V-12.5 L-6 -10" fill="none" stroke="#3a2a06" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M9 -4.5 V-12.5 L-6 -10" fill="none" stroke="#f2b01e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M-5 -9.5 V-6" stroke="#1a1e24" stroke-width="0.9"/>`,
  tree: `<ellipse cx="1.5" cy="12.2" rx="9" ry="2.2" fill="#000" opacity="0.22"/><path d="M-2.2 3 L-2.4 10.2 Q-3.6 11.8 -4.6 12.2 H4.4 Q3.2 11.6 2.4 10.2 L2.2 3 Z" fill="#7a4a26" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/><path d="M-1.1 4.5 V10.4" stroke="#a46a3a" stroke-width="0.9"/><path d="M1 6 V9" stroke="#55331a" stroke-width="0.6"/><circle cx="0" cy="-9" r="4.6" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="-5.2" cy="-6.2" r="4.4" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="5.2" cy="-6.4" r="4.4" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="-6.4" cy="-0.8" r="4.2" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="6.4" cy="-1" r="4.2" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="-2.6" cy="2.2" r="4" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="2.8" cy="2.1" r="4" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="0" cy="-3.5" r="5.8" fill="#2a1a0e" stroke="#2a1a0e" stroke-width="2"/><circle cx="0" cy="-9" r="4.6" fill="#2f6a2c"/><circle cx="-5.2" cy="-6.2" r="4.4" fill="#2f6a2c"/><circle cx="5.2" cy="-6.4" r="4.4" fill="#2f6a2c"/><circle cx="-6.4" cy="-0.8" r="4.2" fill="#2f6a2c"/><circle cx="6.4" cy="-1" r="4.2" fill="#2f6a2c"/><circle cx="-2.6" cy="2.2" r="4" fill="#2f6a2c"/><circle cx="2.8" cy="2.1" r="4" fill="#2f6a2c"/><circle cx="0" cy="-3.5" r="5.8" fill="#2f6a2c"/><circle cx="-0.9" cy="-9.9" r="3.5879999999999996" fill="#46913a"/><circle cx="-6.1000000000000005" cy="-7.1000000000000005" r="3.4320000000000004" fill="#46913a"/><circle cx="4.3" cy="-7.300000000000001" r="3.4320000000000004" fill="#46913a"/><circle cx="-7.300000000000001" cy="-1.7000000000000002" r="3.2760000000000002" fill="#46913a"/><circle cx="5.5" cy="-1.9" r="3.2760000000000002" fill="#46913a"/><circle cx="-3.5" cy="1.3000000000000003" r="3.12" fill="#46913a"/><circle cx="1.9" cy="1.2000000000000002" r="3.12" fill="#46913a"/><circle cx="-0.9" cy="-4.4" r="4.524" fill="#46913a"/><circle cx="-1.8" cy="-9.6" r="2.6" fill="#67b24a"/><circle cx="-5.8" cy="-6.8" r="2.4" fill="#67b24a"/><circle cx="-2.6" cy="-5.6" r="2.4" fill="#67b24a"/><g transform="translate(6.6 10.2) rotate(-8)"><path d="M-4.8 -1.7 H2.2 V1.7 H-4.8 Z" fill="#a0683e" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/><path d="M-4 -0.8 H1.6" stroke="#c48a58" stroke-width="0.6"/>
<ellipse cx="2.2" cy="0" rx="1.4" ry="1.7" fill="#e2b47a" stroke="#2a1a0e" stroke-width="0.8"/><ellipse cx="2.2" cy="0" rx="0.6" ry="0.75" fill="none" stroke="#a0683e" stroke-width="0.45"/></g>`,  // redrawn v103 (graphics review)
  rock: `<ellipse cx="1" cy="5.2" rx="10" ry="3.8" fill="#000" opacity="0.24"/><g transform="translate(-0.8 -0.6) scale(0.86)"><path d="M-9.5 4.5 L-9.8 -0.5 L-7 -5.2 L-1.5 -7.8 L4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L0 6.8 L-6 6.4 Z" fill="#8e959b"/><path d="M-9.8 -0.5 L-7 -5.2 L-6.5 -2.2 L-2.5 -1.6 L-3.8 4 L-9.5 4.5 Z" fill="#adb3b8"/><path d="M-7 -5.2 L-1.5 -7.8 L4.5 -7 L3.2 -2.6 L-2.5 -1.6 L-6.5 -2.2 Z" fill="#d5d9dc"/><path d="M4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L4.2 3.6 L3.2 -2.6 Z" fill="#676e75"/><path d="M0.8 6.7 L0 4.3 L0.9 2.4" stroke="#4f555b" stroke-width="0.64" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9.5 4.5 L-9.8 -0.5 L-7 -5.2 L-1.5 -7.8 L4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L0 6.8 L-6 6.4 Z" fill="none" stroke="#2e2622" stroke-width="0.99" stroke-linejoin="round"/></g><g transform="translate(7.4 4.4) scale(0.38)"><path d="M-9.5 4.5 L-9.8 -0.5 L-7 -5.2 L-1.5 -7.8 L4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L0 6.8 L-6 6.4 Z" fill="#8e959b"/><path d="M-9.8 -0.5 L-7 -5.2 L-6.5 -2.2 L-2.5 -1.6 L-3.8 4 L-9.5 4.5 Z" fill="#adb3b8"/><path d="M-7 -5.2 L-1.5 -7.8 L4.5 -7 L3.2 -2.6 L-2.5 -1.6 L-6.5 -2.2 Z" fill="#d5d9dc"/><path d="M4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L4.2 3.6 L3.2 -2.6 Z" fill="#676e75"/><path d="M-9.5 4.5 L-9.8 -0.5 L-7 -5.2 L-1.5 -7.8 L4.5 -7 L8.8 -3 L9.8 2 L7.5 5.6 L0 6.8 L-6 6.4 Z" fill="none" stroke="#2e2622" stroke-width="2.24" stroke-linejoin="round"/></g>`,  // redrawn v103 (graphics review)
  ore: `<path d="M-11 3 L-9 -5 L-3 -10 L4 -9.5 L10 -5 L11.5 2 L8 8.5 L-1 10 L-8 8 Z" fill="#7d4a36" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-9 -5 L-3 -10 L4 -9.5 L10 -5 L3 -3 L-4 -2.5 Z" fill="#b0683f"/>
<path d="M-11 3 L-4 -2.5 L3 -3 L10 -5 L11.5 2 L8 8.5 L-1 10 L-8 8 Z" fill="#6a3c2c" opacity="0.55"/>
<path d="M-6.5 -1 L-2 -4 L2.5 -1.5 L1 3 L-4.5 3.5 Z" fill="#b9c6d4" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6.5 -1 L-2 -4 L2.5 -1.5 L-2.5 -0.5 Z" fill="#eef3f8"/>
<path d="M3.5 2.5 L7.5 0.5 L9 4.5 L5 6.5 Z" fill="#9fb0c2" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M3.5 2.5 L7.5 0.5 L8 2.5 Z" fill="#e2e9f0"/>
<path d="M-8 4.5 L-6 6.5" stroke="#d98a4e" stroke-width="1.3" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  boat: `<ellipse cx="0.5" cy="8.8" rx="12.5" ry="2" fill="#000" opacity="0.2"/><path d="M-12.6 7.8 Q0 9.2 11.6 7.4" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M10.4 6.8 Q13.4 6.6 14.2 8.6" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M0.4 1.6 V-13.4" stroke="#24160c" stroke-width="1.6" stroke-linecap="round"/>
<path d="M0.4 -13.4 L4.6 -12.4 L0.4 -11.4 Z" fill="#c23b2b" stroke="#24160c" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M1.2 -12 Q8.6 -5.6 10.4 0.4 H1.2 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.6 -8.8 Q6.4 -5 7.8 -0.8" stroke="#d8cfb4" stroke-width="0.9" fill="none"/>
<path d="M-0.6 -11.6 Q-6 -6 -6.8 0.4 H-0.6 Z" fill="#ece4cc" stroke="#24160c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-2 -7.6 Q-4.4 -4.2 -5 -0.6" stroke="#cfc4a4" stroke-width="0.9" fill="none"/>
<rect x="-10.6" y="-2.6" width="3.8" height="3.4" fill="#b4613d" stroke="#24160c" stroke-width="0.8"/>
<path d="M-10.6 -0.9 H-6.8" stroke="#7d3a22" stroke-width="0.6"/>
<path d="M-6.4 0.9 C-6.8 -1.6 -6 -3 -4.6 -3 C-3.2 -3 -2.6 -1.6 -3 0.9 Z" fill="#dcc48a" stroke="#24160c" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-12.6 0.8 H12.4 Q10.4 6.6 4.6 6.6 H-7.6 Q-11.6 6.4 -12.6 0.8 Z" fill="#8a5a34" stroke="#24160c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-12 2.2 H11.6" stroke="#c08a52" stroke-width="0.9"/>
<path d="M-9.6 4.6 H8.2" stroke="#2f8a6a" stroke-width="1.1"/>
<path d="M12.4 0.8 L13.4 -0.4" stroke="#24160c" stroke-width="1.2" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
};
// (1.64) the mega farm: the mechanized farm with a GPS mast and its dish, and a broad green stripe across the fields
SHAPES.farm4 = SHAPES.farm3 + `<path d="M-12.5 7.3 H12.5" stroke="#5aa043" stroke-width="1.1"/>
<path d="M13.6 -1.5 V-13.2" stroke="#262b33" stroke-width="1"/>
<path d="M11.2 -11.6 A2.8 2.8 0 0 0 15 -14.6 Z" fill="#e9ecee" stroke="#262b33" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M13.6 -5.5 L11.8 -1.5 M13.6 -5.5 L15 -1.5" stroke="#262b33" stroke-width="0.6"/>
<circle cx="13.6" cy="-13.4" r="0.8" fill="#e8423a"/>`;
// SPR holds each sprite as an SVG image; RAS holds it drawn once into two small bitmaps (large and small).
// The map draws from RAS: stamping a bitmap is many times faster than drawing an SVG image, which the
// browser re-renders from its shapes on every draw, and a forest is thousands of draws a frame.
// pixel art: rows of characters, one per pixel, coloured by the palette ('.' is see-through), centred in the 30x30 box
const K = '#141018';
Object.assign(SHAPES, {
  // troops: the helmet changes with your army's tech
  helmLeather: `<ellipse cx="1" cy="12" rx="10" ry="2" fill="#000" opacity="0.2"/>
<path d="M-10.5 9.5 L-10 2 L-6 2 L-6 9.5 Q-8.2 11.5 -10.5 9.5 Z M10.5 9.5 L10 2 L6 2 L6 9.5 Q8.2 11.5 10.5 9.5 Z" fill="#8a5a30" stroke="#2e1a0c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-10.8 3.5 C-11 -6 -6 -11.5 0 -11.5 C6 -11.5 11 -6 10.8 3.5 Z" fill="#a86f3c" stroke="#2e1a0c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-7.5 -4 C-7 -8 -4 -10 -1 -10.2 C-4 -8 -5.5 -6 -6 -2.5 Z" fill="#d49a5e"/>
<path d="M0 -11.3 C2.5 -8 3 -3 2.8 2" stroke="#6b4222" stroke-width="0.9" fill="none" stroke-dasharray="1.2 1"/>
<path d="M-11 1.5 H11 V5.2 H-11 Z" fill="#6b4222" stroke="#2e1a0c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.3 9.8 V13 M8.3 9.8 V13" stroke="#d9c49a" stroke-width="1" stroke-linecap="round"/>`,
  helmBronze: `<ellipse cx="1" cy="12.5" rx="9" ry="1.8" fill="#000" opacity="0.2"/>
<path d="M-11 -7.5 C-10 -14.5 10 -14.5 11 -7.5 C6 -9.5 -6 -9.5 -11 -7.5 Z" fill="#c23b2b" stroke="#4a1410" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8 -9.6 L-7 -12 M-4 -10.3 L-3.5 -13 M0 -10.5 V-13.4 M4 -10.3 L3.5 -13 M8 -9.6 L7 -12" stroke="#7d1f16" stroke-width="0.8"/>
<path d="M-8.5 -11.5 C-5 -13.6 0 -13.8 3 -13.4" stroke="#f07a5a" stroke-width="1" fill="none"/>
<path d="M-9 -1 C-9 -8 -5 -10.5 0 -10.5 C5 -10.5 9 -8 9 -1 L9 8.5 Q9 11.5 6 11.5 L2.8 11.5 L1.8 3.5 L-1.8 3.5 L-2.8 11.5 L-6 11.5 Q-9 11.5 -9 8.5 Z" fill="#d0903e" stroke="#3a2208" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-6.8 -1.2 Q-3.8 -3.2 -1.2 -1.4 L-1.4 1.6 Q-4 0.6 -6.5 1.4 Z M6.8 -1.2 Q3.8 -3.2 1.2 -1.4 L1.4 1.6 Q4 0.6 6.5 1.4 Z" fill="#2a1606"/>
<path d="M-1.8 3.5 L-2.8 11.5 H2.8 L1.8 3.5 Z" fill="#2a1606"/>
<path d="M-6.5 -5 C-6 -7.5 -4 -9 -1.5 -9.4" stroke="#f6d48a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-7.6 3 V9" stroke="#f0c070" stroke-width="1.1" stroke-linecap="round"/>
<path d="M7.2 2 V9.5" stroke="#9a6420" stroke-width="1.2" stroke-linecap="round"/>`,
  helmIron: `<ellipse cx="1" cy="12.6" rx="10" ry="1.9" fill="#000" opacity="0.2"/>
<path d="M-9.4 1 L-10.2 9.6 Q-10.2 11.8 -7.6 11.8 H7.6 Q10.2 11.8 10.2 9.6 L9.4 1 Z" fill="#5d666f" stroke="#1c2026" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-8.6 4.6 Q-7.4 5.6 -6.2 4.6 Q-5 5.6 -3.8 4.6 M3.8 4.6 Q5 5.6 6.2 4.6 Q7.4 5.6 8.6 4.6 M-8.8 7.6 Q-7.6 8.6 -6.4 7.6 Q-5.2 8.6 -4 7.6 M4 7.6 Q5.2 8.6 6.4 7.6 Q7.6 8.6 8.8 7.6 M-9 10.4 Q-7.8 11.2 -6.6 10.4 M6.6 10.4 Q7.8 11.2 9 10.4" stroke="#8c96a0" stroke-width="0.8" fill="none" stroke-linecap="round"/>
<path d="M-4.6 2 H4.6 L3.8 11.8 H-3.8 Z" fill="#2a1606"/>
<path d="M0 -14.6 C3 -11 8.6 -6 9.6 1.4 H-9.6 C-8.6 -6 -3 -11 0 -14.6 Z" fill="#8e98a2" stroke="#1c2026" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M0 -14.2 C1.8 -10 5.6 -5.4 9.4 1 H4 C3.4 -4.6 1.8 -9.6 0 -14.2 Z" fill="#6c7680"/>
<path d="M-1.6 -10.8 C-3.6 -8 -6 -5 -7 -1.4" stroke="#e2e8ed" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M0 -14.2 V0" stroke="#1c2026" stroke-width="1.9"/><path d="M0 -13.6 V0" stroke="#b07a3c" stroke-width="0.9"/>
<path d="M-10 0 H10 V3.4 H-10 Z" fill="#b07a3c" stroke="#1c2026" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9 1.1 H-1.4" stroke="#e0b070" stroke-width="0.7" stroke-linecap="round"/>
<path d="M-1.3 3.2 H1.3 L1.1 9.6 Q0 10.6 -1.1 9.6 Z" fill="#8e98a2" stroke="#1c2026" stroke-width="0.9" stroke-linejoin="round"/>
<g fill="#f0d080" stroke="#5a4010" stroke-width="0.35"><circle cx="-7" cy="1.7" r="0.7"/><circle cx="-3.5" cy="1.7" r="0.7"/><circle cx="3.5" cy="1.7" r="0.7"/><circle cx="7" cy="1.7" r="0.7"/></g>`,  // redrawn v103 (graphics review)
  helmSteel: `<ellipse cx="1" cy="12.4" rx="10" ry="1.9" fill="#000" opacity="0.2"/>
<path d="M-7.2 6 Q-7 11.2 0 11.6 Q7 11.2 7.2 6" stroke="#1c2230" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<path d="M-7.2 6 Q-7 11.2 0 11.6 Q7 11.2 7.2 6" stroke="#6b5530" stroke-width="0.5" fill="none" stroke-linecap="round"/>
<path d="M0 -15 L-1.5 -9.4 H1.5 Z" fill="#f2c14e" stroke="#5a4010" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-3.4 -8.4 Q0 -10.6 3.4 -8.4 L3 -7 H-3 Z" fill="#e0b040" stroke="#5a4010" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-8.6 6 C-9.2 -3 -5.2 -7.6 0 -7.6 C5.2 -7.6 9.2 -3 8.6 6 Z" fill="#8c98a4" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M4.6 -6.2 C7.6 -4 8.6 0 8.2 5.6 H5 Z" fill="#6d7884"/>
<path d="M-6.4 2.6 C-6.8 -2 -4.6 -5.6 -1.2 -6.3" stroke="#e8eef3" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<g transform="translate(0 1)"><path d="M0 -5.6 C1.6 -4.6 3.2 -4.8 4.2 -5.4 C4 -3.6 3.2 -2.6 2.4 -2.4 C2.8 -1 2.4 0.8 0 2.4 C-2.4 0.8 -2.8 -1 -2.4 -2.4 C-3.2 -2.6 -4 -3.6 -4.2 -5.4 C-3.2 -4.8 -1.6 -4.6 0 -5.6 Z" fill="#f2c14e" stroke="#5a4010" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-1.4 -3.8 L-0.6 -1.2" stroke="#fff1b8" stroke-width="0.7" stroke-linecap="round"/>
</g><path d="M-9.6 5.4 Q0 3.4 9.6 5.4 Q10.4 7.6 8 8.4 Q0 6.6 -8 8.4 Q-10.4 7.6 -9.6 5.4 Z" fill="#2d343e" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7.6 5.6 Q-3 4.6 1 4.7" stroke="#6b7684" stroke-width="0.8" fill="none" stroke-linecap="round"/>
<circle cx="-8.2" cy="5.8" r="1" fill="#e0b040" stroke="#5a4010" stroke-width="0.5"/><circle cx="8.2" cy="5.8" r="1" fill="#e0b040" stroke="#5a4010" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  helmModern: `<ellipse cx="1" cy="11.6" rx="11" ry="1.9" fill="#000" opacity="0.2"/>
<path d="M-6.6 6.6 Q-6.4 11.4 0 11.4 Q6.4 11.4 6.6 6.6" stroke="#1a2010" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-6.6 6.6 Q-6.4 11.4 0 11.4 Q6.4 11.4 6.6 6.6" stroke="#8a7448" stroke-width="0.5" fill="none" stroke-linecap="round"/>
<path d="M-10.6 5 C-10.6 -4.6 -6 -9 0 -9 C6 -9 10.6 -4.6 10.6 5 Q12.2 5.4 12 7.6 H-12 Q-12.2 5.4 -10.6 5 Z" fill="#7a8a3e" stroke="#1a2010" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M4.6 -7.8 C8.4 -5.6 10 -1.6 10 5.2 H5.4 C5.6 -0.6 5.4 -4.8 4.6 -7.8 Z" fill="#5f6d2c"/>
<g stroke="#46521f" stroke-width="0.7" fill="none" stroke-linecap="round">
<path d="M-9.8 -2 Q-4 -8 2 -8.8 M-6 4.6 Q0 -4 8.4 -5.4 M2.6 4.6 Q6 0 10.4 -0.6"/>
<path d="M9.8 -2 Q4 -8 -2 -8.8 M6 4.6 Q0 -4 -8.4 -5.4 M-2.6 4.6 Q-6 0 -10.4 -0.6"/></g>
<path d="M-7.8 -2.4 C-7 -5.6 -4.6 -7.6 -1.4 -8" stroke="#c6d48a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<path d="M-10.6 1.2 Q0 -1.6 10.6 1.2 V3.4 Q0 0.6 -10.6 3.4 Z" fill="#3a4020" stroke="#1a2010" stroke-width="0.8" stroke-linejoin="round"/>
<g fill="#8fb648" stroke="#1a2010" stroke-width="0.6" stroke-linejoin="round">
<path d="M-6.4 1 Q-9.8 -2.6 -9.4 -6.4 Q-6.6 -3.6 -6.4 1 Z"/>
<path d="M-6 0.8 Q-6.2 -4.4 -3.6 -6.8 Q-3.2 -2.6 -6 0.8 Z"/>
<path d="M4.6 0.2 Q5 -4.4 8 -6.2 Q8.2 -2.2 4.6 0.2 Z"/>
<path d="M5.2 0.4 Q8.4 -1.4 11.2 -0.6 Q8.8 1.6 5.2 0.4 Z"/>
<path d="M-0.6 -0.2 Q-1.6 -3.8 0.4 -6 Q1.6 -3.2 -0.6 -0.2 Z"/></g>
<path d="M-8.6 -4.6 L-7.2 -1.4 M-4.2 -5.4 L-5.4 -1.6 M7.4 -4.8 L5.4 -1 M0.2 -4.8 L-0.4 -1.4" stroke="#c9e47e" stroke-width="0.5" stroke-linecap="round"/>
<path d="M-11.8 5.6 H11.8 V7.6 H-11.8 Z" fill="#6a7834" stroke="#1a2010" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-11 6.2 H-2" stroke="#a9b968" stroke-width="0.7" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  helmAirborne: `<ellipse cx="1" cy="11.5" rx="11.5" ry="2" fill="#000" opacity="0.2"/>
<path d="M-7.5 6 L-7 11.2 Q0 13.6 7 11.2 L7.5 6" stroke="#2a1a12" stroke-width="1.3" fill="none" stroke-linejoin="round"/>
<path d="M-11.5 7 C-11.5 -5 -6.5 -11.5 0 -11.5 C6.5 -11.5 11.5 -5 11.5 7 Z" fill="#9a3434" stroke="#2a0e0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-8.6 -5 C-7.6 -8.4 -4.6 -10.2 -1.2 -10.4" stroke="#d06060" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M-11.3 -2.6 Q0 -6 11.3 -2.6 V0.4 Q0 -3 -11.3 0.4 Z" fill="#3a2a1e"/>
<rect x="-8.6" y="-6.4" width="7.4" height="5.6" rx="2.8" fill="#f2c14e" stroke="#1a1410" stroke-width="1.1"/>
<rect x="1.2" y="-6.4" width="7.4" height="5.6" rx="2.8" fill="#f2c14e" stroke="#1a1410" stroke-width="1.1"/>
<path d="M-7.2 -4.7 Q-5.6 -5.7 -3.8 -5.1 M2.6 -4.7 Q4.2 -5.7 6 -5.1" stroke="#fff6cc" stroke-width="1" fill="none" stroke-linecap="round"/>
<path d="M-9.5 4 C-6 5.4 6 5.4 9.5 4" stroke="#6e2020" stroke-width="1" fill="none"/>
<path d="M-12 7 H12" stroke="#2a0e0e" stroke-width="1.1"/>`,
  helmMech: `<ellipse cx="1" cy="11.5" rx="11" ry="2" fill="#000" opacity="0.2"/>
<path d="M9 -2 L12.5 -13.5" stroke="#1c232b" stroke-width="1.1" stroke-linecap="round"/><circle cx="12.5" cy="-13.5" r="1.2" fill="#ff5a4a"/>
<path d="M-11 6 C-11 -5 -6.5 -10.5 0 -10.5 C6.5 -10.5 11 -5 11 3 L11 9 L7 9 L6.5 5 L-6.5 5 L-7 9 L-11 9 Z" fill="#56646f" stroke="#141a20" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11 1 H-6.5 V4.5 H-11 M11 1 H6.5 V4.5 H11" fill="#38444e" stroke="#141a20" stroke-width="0.8"/>
<path d="M-7.5 -3 C-6.5 -7 -4 -9 -1 -9.4" stroke="#8fa0ad" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<rect x="-3" y="-9.8" width="6" height="3.2" rx="0.8" fill="#2b333b" stroke="#141a20" stroke-width="0.8"/>
<path d="M-7.5 -1 H7.5 L8 4.5 Q0 6.5 -8 4.5 Z" fill="#141a20" stroke="#0a0e12" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6.5 1.2 H6.5 L6.7 3.4 Q0 4.8 -6.7 3.4 Z" fill="#3fe0c0"/>
<path d="M-5.6 1.8 H-1" stroke="#d8fff4" stroke-width="0.8" stroke-linecap="round"/>
<rect x="-6.5" y="-1.2" width="13" height="7.4" rx="2" fill="#3fe0c0" opacity="0.18"/>`,
  helmDrone: `<ellipse cx="1.5" cy="2" rx="11" ry="9" fill="#000" opacity="0.18"/>
<path d="M-8.5 -8.5 L8.5 8.5 M8.5 -8.5 L-8.5 8.5" stroke="#141a20" stroke-width="3.6" stroke-linecap="round"/>
<path d="M-8.5 -8.5 L8.5 8.5 M8.5 -8.5 L-8.5 8.5" stroke="#5a6672" stroke-width="2" stroke-linecap="round"/>
<g fill="#b8e0ff" fill-opacity="0.6" stroke="#1c2630" stroke-width="0.9"><circle cx="-8.5" cy="-8.5" r="5"/><circle cx="8.5" cy="-8.5" r="5"/><circle cx="-8.5" cy="8.5" r="5"/><circle cx="8.5" cy="8.5" r="5"/></g>
<path d="M-12 -9.5 L-5 -7.5 M5 -9.5 L12 -7.5 M-12 7.5 L-5 9.5 M5 7.5 L12 9.5" stroke="#f4f8fc" stroke-width="1" stroke-linecap="round"/>
<g fill="#2b333b" stroke="#141a20" stroke-width="0.8"><circle cx="-8.5" cy="-8.5" r="1.4"/><circle cx="8.5" cy="-8.5" r="1.4"/><circle cx="-8.5" cy="8.5" r="1.4"/><circle cx="8.5" cy="8.5" r="1.4"/></g>
<circle r="6.5" fill="#3fe0c0" opacity="0.25"/>
<path d="M-5.5 0 C-5.5 -4 -3 -5.5 0 -5.5 C3 -5.5 5.5 -4 5.5 0 C5.5 4 3 5.5 0 5.5 C-3 5.5 -5.5 4 -5.5 0 Z" fill="#3a4450" stroke="#0e1216" stroke-width="1.1"/>
<circle r="2.8" fill="#0e1216"/><circle r="2" fill="#3fe0c0"/><circle cx="-0.6" cy="-0.7" r="0.7" fill="#e8fffa"/>
<path d="M-3.8 -3 C-2.8 -4.2 -1.5 -4.6 0 -4.6" stroke="#7d8a97" stroke-width="0.9" fill="none" stroke-linecap="round"/>`,
  // haulers on the roads: on foot, then a handcart (the Wheel), a horse (Equestrianism), a carriage, a caravan, a truck
  porter: `<ellipse cx="0" cy="10.2" rx="7.5" ry="2.2" fill="#000" opacity="0.22"/>
<g transform="translate(2 1.2) scale(1.15) rotate(8)">
<path d="M-1.4 2.5 L-3.2 8.5 M1.2 2.5 L2.8 8.5" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-1.4 2.5 L-3.2 8.2 M1.2 2.5 L2.8 8.2" stroke="#4a3220" stroke-width="1.3" stroke-linecap="round"/>
<path d="M-2.6 3 L-2.2 -2.5 Q0 -4 2.2 -2.5 L2.6 3 Z" fill="#7a5a3a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M1.6 -1.6 L-1.6 1.2" stroke="#2a1a0e" stroke-width="1.9" stroke-linecap="round"/><path d="M1.6 -1.6 L-1.6 1.2" stroke="#e0b48c" stroke-width="0.8" stroke-linecap="round"/>
<circle cx="0.4" cy="-5.4" r="2.3" fill="#e0b48c" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-3.6 -6.2 Q0.4 -10.4 4.4 -6.2 Z" fill="#d9b36b" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
</g>
<path d="M-8.5 -2 C-9.5 -9 -5 -11.5 -1.8 -10 C1 -8.6 1.2 -3 0 1.5 C-2.5 3.5 -7.5 3.2 -8.5 -2 Z" fill="#c9a66b" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-7 -6 C-6 -9 -3.5 -9.8 -2.2 -9.4" stroke="#ecd39c" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M-8.4 -3.5 Q-4 -1.5 0.6 -4.5 M-5 -10.6 Q-3.6 -4 -4.4 2.6" stroke="#6b4222" stroke-width="1" fill="none"/>`,
  handcart: `<ellipse cx="-0.5" cy="10" rx="12.5" ry="2" fill="#000" opacity="0.22"/>
<path d="M-11.6 1.4 L-12.4 8.4" stroke="#2a1a0e" stroke-width="2.2" stroke-linecap="round"/><path d="M-11.6 1.4 L-12.4 8.2" stroke="#8a5a34" stroke-width="0.9" stroke-linecap="round"/>
<path d="M7.4 2.4 L4.6 8.8 M9.2 2.4 L11.6 8.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M7.4 2.4 L4.6 8.6 M9.2 2.4 L11.6 8.6" stroke="#5a4028" stroke-width="1.2" stroke-linecap="round"/>
<path d="M3.4 9.1 H5.4 M11 9.1 H13" stroke="#2a1a0e" stroke-width="1.7" stroke-linecap="round"/>
<g transform="rotate(18 8.4 2.6)">
<path d="M5.9 3.2 L6.5 -2.6 Q8.6 -4.5 10.7 -2.6 L11 3.2 Z" fill="#a8452f" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M7.2 -2.8 Q8.4 -3.6 9.6 -3" stroke="#d26a4c" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M6 1.3 H10.9" stroke="#5a3d22" stroke-width="1.1"/>
<circle cx="8.6" cy="-5.4" r="2.3" fill="#e0b48c" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M4.8 -5.6 Q8.6 -10.4 12.4 -5.6 Z" fill="#d9b36b" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M7 -7 Q8.4 -8.3 9.8 -7.3" stroke="#f0d79a" stroke-width="0.8" fill="none" stroke-linecap="round"/>
</g>
<rect x="-10.8" y="-7.4" width="5.6" height="5.4" fill="#d9a441" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-10.8 -4.7 H-5.2 M-8 -7.4 V-2" stroke="#9a6a22" stroke-width="0.8"/>
<path d="M-10.2 -6.8 H-8.6" stroke="#f2cf7a" stroke-width="0.8"/>
<path d="M-5.2 -2 C-5.8 -6 -4.8 -9.4 -2.2 -9.6 C0.4 -9.4 1.4 -6 0.8 -2 Z" fill="#dcc48a" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-3.6 -9.4 L-2.2 -10.8 L-0.8 -9.4" fill="#dcc48a" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-3.8 -7.8 Q-2.2 -8.6 -1.2 -7.8" stroke="#a8884a" stroke-width="0.8" fill="none"/>
<path d="M-4 -6.6 C-4.2 -7.8 -3.8 -8.6 -3 -8.8" stroke="#f4e6b8" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M-13 -2.2 H2 V1.6 H-13 Z" fill="#8a5a34" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12.4 -1.3 H1.4" stroke="#c08a52" stroke-width="0.8"/>
<path d="M1 -0.6 L9 0.6" stroke="#2a1a0e" stroke-width="1.8" stroke-linecap="round"/><path d="M1 -0.6 L9 0.6" stroke="#a8743f" stroke-width="0.7" stroke-linecap="round"/>
<path d="M9.6 -2 L8.8 0.6" stroke="#2a1a0e" stroke-width="2.2" stroke-linecap="round"/><path d="M9.6 -2 L8.8 0.6" stroke="#e0b48c" stroke-width="0.9" stroke-linecap="round"/>
<circle cx="8.8" cy="0.6" r="0.9" fill="#e0b48c" stroke="#2a1a0e" stroke-width="0.7"/>
<circle cx="-4.8" cy="5.2" r="4.3" fill="#6b4222" stroke="#2a1a0e" stroke-width="1"/>
<circle cx="-4.8" cy="5.2" r="3.2" fill="none" stroke="#c9a56e" stroke-width="1"/>
<path d="M-7.7 5.2 H-1.9 M-4.8 2.3 V8.1" stroke="#c9a56e" stroke-width="0.9"/>
<circle cx="-4.8" cy="5.2" r="1.1" fill="#d9c49a" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-8 3 Q-7.2 1.6 -5.8 1.2" stroke="#9a6a3a" stroke-width="0.8" fill="none" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  horse: `<ellipse cx="0" cy="10.2" rx="12.5" ry="2.1" fill="#000" opacity="0.22"/>
<path d="M-4.6 2 L-3.8 5.6 L-4.2 8.8 M5 1.8 L4.2 5.2 L3.6 8.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-4.6 2 L-3.8 5.6 L-4.1 8.2 M5 1.8 L4.2 5.2 L3.7 8.2" stroke="#6b3d1e" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-9.2 -2.8 C-12 -2.6 -12.9 0.4 -12.4 3.4 C-12.1 5.4 -12.6 6.8 -13.3 7.6 C-10.8 7.4 -9.9 5.2 -10.1 2.6 C-10.2 0.8 -9.8 -0.6 -8.8 -1.2 Z" fill="#4a2a14" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7 2 L-8 5.4 L-7.2 8.8 M6.4 1.4 L7.4 5 L8 8.8" stroke="#2a1a0e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-7 2 L-8 5.4 L-7.3 8.1 M6.4 1.4 L7.4 5 L7.9 8.1" stroke="#9a5c32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-9.4 -1.6 C-9.4 -4 -7.4 -4.4 -4.8 -4.2 L2.4 -4.2 C4.4 -5.4 6 -8.4 7.6 -9.8 L10.4 -6.8 C9.8 -4.4 9 -1.6 8 0.4 C7.2 2.2 5.8 3.1 3.8 3.1 L-5.6 3.1 C-8.2 3.1 -9.5 1.6 -9.4 -1.6 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<ellipse cx="10.7" cy="-7.2" rx="3.8" ry="1.95" transform="rotate(44 10.7 -7.2)" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1"/>
<path d="M7.4 -9.4 L8.6 -9.9 L9.9 -7.2 L9.3 -5.2 L8.6 -5.4 Z" fill="#9a5c32"/>
<ellipse cx="12.9" cy="-4.9" rx="1.25" ry="1.05" fill="#6b3d1e"/>
<path d="M7.7 -10.1 L8.2 -12.3 L9.6 -10.2 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M2.2 -4.7 C4.2 -6.2 5.8 -8.8 7.5 -10.4 C8.1 -9.6 8.8 -9.3 9.6 -9.3" stroke="#3a2010" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-8.2 -1.8 C-8 -3.2 -6.6 -3.5 -5.2 -3.4" stroke="#c98a5a" stroke-width="1" fill="none" stroke-linecap="round"/>
<path d="M11.4 -6.6 L12.6 -3.9" stroke="#3a2010" stroke-width="0.8" stroke-linecap="round"/>
<circle cx="10" cy="-7.9" r="0.7" fill="#2a1a0e"/>
<path d="M1.8 -0.6 L7.6 -0.9" stroke="#6b4222" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-5.6 -4.5 C-5.8 -8.5 -3.8 -9.7 -1.4 -9.4 C1.2 -9.7 2.8 -8.3 2.4 -4.5 Z" fill="#ecd9a8" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.8 -6.7 C-2.4 -5.9 0.2 -5.9 2.4 -6.7" stroke="#c9ae74" stroke-width="0.9" fill="none"/>
<path d="M-1.6 -9.4 V-4.5" stroke="#6b4222" stroke-width="1"/>
<path d="M-4.4 -8.3 C-3.8 -8.9 -3 -9.1 -2.2 -9.1" stroke="#fff6dc" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M-5.2 -4.7 H1.8 V0.6 C1.8 2 1 2.6 -0.4 2.6 H-3 C-4.4 2.6 -5.2 2 -5.2 0.6 Z" fill="#b4613d" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5 -2.7 H1.6" stroke="#7d3a22" stroke-width="0.8"/>
<rect x="-2.3" y="-3.4" width="1.4" height="1.6" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  carriage: `<ellipse cx="0" cy="10.2" rx="14" ry="2.1" fill="#000" opacity="0.22"/><g transform="translate(3.6 3.1) scale(0.72)"><path d="M-4.6 2 L-3.8 5.6 L-4.2 8.8 M5 1.8 L4.2 5.2 L3.6 8.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-4.6 2 L-3.8 5.6 L-4.1 8.2 M5 1.8 L4.2 5.2 L3.7 8.2" stroke="#6b3d1e" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-9.2 -2.8 C-12 -2.6 -12.9 0.4 -12.4 3.4 C-12.1 5.4 -12.6 6.8 -13.3 7.6 C-10.8 7.4 -9.9 5.2 -10.1 2.6 C-10.2 0.8 -9.8 -0.6 -8.8 -1.2 Z" fill="#4a2a14" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/><path d="M-7 2 L-8 5.4 L-7.2 8.8 M6.4 1.4 L7.4 5 L8 8.8" stroke="#2a1a0e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7 2 L-8 5.4 L-7.3 8.1 M6.4 1.4 L7.4 5 L7.9 8.1" stroke="#9a5c32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-9.4 -1.6 C-9.4 -4 -7.4 -4.4 -4.8 -4.2 L2.4 -4.2 C4.4 -5.4 6 -8.4 7.6 -9.8 L10.4 -6.8 C9.8 -4.4 9 -1.6 8 0.4 C7.2 2.2 5.8 3.1 3.8 3.1 L-5.6 3.1 C-8.2 3.1 -9.5 1.6 -9.4 -1.6 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="10.7" cy="-7.2" rx="3.8" ry="1.95" transform="rotate(44 10.7 -7.2)" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1"/><path d="M7.4 -9.4 L8.6 -9.9 L9.9 -7.2 L9.3 -5.2 L8.6 -5.4 Z" fill="#9a5c32"/><ellipse cx="12.9" cy="-4.9" rx="1.25" ry="1.05" fill="#6b3d1e"/><path d="M7.7 -10.1 L8.2 -12.3 L9.6 -10.2 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M2.2 -4.7 C4.2 -6.2 5.8 -8.8 7.5 -10.4 C8.1 -9.6 8.8 -9.3 9.6 -9.3" stroke="#3a2010" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.2 -1.8 C-8 -3.2 -6.6 -3.5 -5.2 -3.4" stroke="#c98a5a" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M11.4 -6.6 L12.6 -3.9" stroke="#3a2010" stroke-width="0.8" stroke-linecap="round"/><circle cx="10" cy="-7.9" r="0.7" fill="#2a1a0e"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#2a1a0e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#3d2a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M4.2 -5.8 L3.2 -4.2" stroke="#e0bc4e" stroke-width="0.9" stroke-linecap="round"/><path d="M-7.6 -0.2 H5.6" stroke="#3d2a1c" stroke-width="1.1"/></g><path d="M-13.8 -1 V-5.6 C-13.8 -6.8 -13 -7.2 -12 -7.2 H-9.4 C-8.4 -7.2 -7.8 -6.6 -7.8 -5.6 V-1 Z" fill="#8a5a34" stroke="#2a1a0e" stroke-width="0.9"/><path d="M-13.8 -5.4 H-7.8 M-13.8 -2.8 H-7.8" stroke="#2a1a0e" stroke-width="0.7"/><path d="M-12.9 -6.2 V-1.8" stroke="#b07a48" stroke-width="0.9"/><path d="M-8.2 -1 C-8.6 -4.4 -7.4 -5.2 -5.6 -5 C-4.4 -4.8 -4 -3.4 -4.2 -1 Z" fill="#ecd9a8" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M-7.2 -4.2 C-6.6 -4.6 -6 -4.6 -5.4 -4.4" stroke="#fff6dc" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M-4.6 -1.2 L-4.4 -5.6 Q-3.2 -6.6 -2 -5.6 L-1.8 -1.2 Z" fill="#3b6fc4" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M-2.4 -4.4 L0.2 -3" stroke="#e0b48c" stroke-width="1" stroke-linecap="round"/><circle cx="-3.2" cy="-7.4" r="1.6" fill="#e0b48c" stroke="#2a1a0e" stroke-width="0.8"/><path d="M-5.2 -8.2 H-1.2 M-4.4 -8.2 V-10 H-2 V-8.2" fill="#2b3038" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M-4.2 -8.4 V-9.8 H-2.2 V-8.4 Z" fill="#2b3038"/><path d="M0.2 -3 C3 -1.4 6 -0.6 9.6 -1.6" stroke="#2a1a0e" stroke-width="0.5" fill="none"/><path d="M-14.6 -1.2 H-1.6 L-2.4 3 H-14 Z" fill="#2f6f4f" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><path d="M-14 -0.1 H-2" stroke="#5aa07a" stroke-width="0.9"/><path d="M-13.8 1.6 H-2.4" stroke="#e0bc4e" stroke-width="0.9"/><path d="M-2.2 1.6 L8.4 0.6" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/><path d="M-2.2 1.6 L8.4 0.6" stroke="#c08a52" stroke-width="0.7" stroke-linecap="round"/><circle cx="-11" cy="6.2" r="3.4" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-11" cy="6.2" r="2.4" fill="#6b4222"/><path d="M-13.4 6.2 H-8.6 M-11 3.8000000000000003 V8.6" stroke="#e0bc4e" stroke-width="0.9"/><circle cx="-11" cy="6.2" r="2.4" fill="none" stroke="#e0bc4e" stroke-width="0.8"/><circle cx="-11" cy="6.2" r="0.9" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/><circle cx="-4.6" cy="6.8" r="2.8" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-4.6" cy="6.8" r="1.7999999999999998" fill="#6b4222"/><path d="M-6.3999999999999995 6.8 H-2.8 M-4.6 5.0 V8.6" stroke="#e0bc4e" stroke-width="0.9"/><circle cx="-4.6" cy="6.8" r="1.7999999999999998" fill="none" stroke="#e0bc4e" stroke-width="0.8"/><circle cx="-4.6" cy="6.8" r="0.9" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  // Trade Caravans: a big covered wagon, heaped with goods, behind a pair of horses
  caravan: `<ellipse cx="0" cy="10.4" rx="14.2" ry="2.1" fill="#000" opacity="0.22"/><g transform="translate(5.64 3.02) scale(0.6)"><path d="M-4.6 2 L-3.8 5.6 L-4.2 8.8 M5 1.8 L4.2 5.2 L3.6 8.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-4.6 2 L-3.8 5.6 L-4.1 8.2 M5 1.8 L4.2 5.2 L3.7 8.2" stroke="#4a2a14" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7 2 L-8 5.4 L-7.2 8.8 M6.4 1.4 L7.4 5 L8 8.8" stroke="#2a1a0e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7 2 L-8 5.4 L-7.3 8.1 M6.4 1.4 L7.4 5 L7.9 8.1" stroke="#6e3e20" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-9.4 -1.6 C-9.4 -4 -7.4 -4.4 -4.8 -4.2 L2.4 -4.2 C4.4 -5.4 6 -8.4 7.6 -9.8 L10.4 -6.8 C9.8 -4.4 9 -1.6 8 0.4 C7.2 2.2 5.8 3.1 3.8 3.1 L-5.6 3.1 C-8.2 3.1 -9.5 1.6 -9.4 -1.6 Z" fill="#6e3e20" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="10.7" cy="-7.2" rx="3.8" ry="1.95" transform="rotate(44 10.7 -7.2)" fill="#6e3e20" stroke="#2a1a0e" stroke-width="1.1"/><path d="M7.4 -9.4 L8.6 -9.9 L9.9 -7.2 L9.3 -5.2 L8.6 -5.4 Z" fill="#6e3e20"/><ellipse cx="12.9" cy="-4.9" rx="1.25" ry="1.05" fill="#4a2a14"/><path d="M7.7 -10.1 L8.2 -12.3 L9.6 -10.2 Z" fill="#6e3e20" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M2.2 -4.7 C4.2 -6.2 5.8 -8.8 7.5 -10.4 C8.1 -9.6 8.8 -9.3 9.6 -9.3" stroke="#2a1a0e" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.2 -1.8 C-8 -3.2 -6.6 -3.5 -5.2 -3.4" stroke="#8a5a34" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M11.4 -6.6 L12.6 -3.9" stroke="#3a2010" stroke-width="0.8" stroke-linecap="round"/><circle cx="10" cy="-7.9" r="0.7" fill="#2a1a0e"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#2a1a0e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#3d2a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M4.2 -5.8 L3.2 -4.2" stroke="#e0bc4e" stroke-width="0.9" stroke-linecap="round"/><path d="M-7.6 -0.2 H5.6" stroke="#3d2a1c" stroke-width="1.1"/></g><g transform="translate(2.44 4.32) scale(0.6)"><path d="M-4.6 2 L-3.8 5.6 L-4.2 8.8 M5 1.8 L4.2 5.2 L3.6 8.8" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-4.6 2 L-3.8 5.6 L-4.1 8.2 M5 1.8 L4.2 5.2 L3.7 8.2" stroke="#6b3d1e" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7 2 L-8 5.4 L-7.2 8.8 M6.4 1.4 L7.4 5 L8 8.8" stroke="#2a1a0e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-7 2 L-8 5.4 L-7.3 8.1 M6.4 1.4 L7.4 5 L7.9 8.1" stroke="#9a5c32" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-9.4 -1.6 C-9.4 -4 -7.4 -4.4 -4.8 -4.2 L2.4 -4.2 C4.4 -5.4 6 -8.4 7.6 -9.8 L10.4 -6.8 C9.8 -4.4 9 -1.6 8 0.4 C7.2 2.2 5.8 3.1 3.8 3.1 L-5.6 3.1 C-8.2 3.1 -9.5 1.6 -9.4 -1.6 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="10.7" cy="-7.2" rx="3.8" ry="1.95" transform="rotate(44 10.7 -7.2)" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1.1"/><path d="M7.4 -9.4 L8.6 -9.9 L9.9 -7.2 L9.3 -5.2 L8.6 -5.4 Z" fill="#9a5c32"/><ellipse cx="12.9" cy="-4.9" rx="1.25" ry="1.05" fill="#6b3d1e"/><path d="M7.7 -10.1 L8.2 -12.3 L9.6 -10.2 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/><path d="M2.2 -4.7 C4.2 -6.2 5.8 -8.8 7.5 -10.4 C8.1 -9.6 8.8 -9.3 9.6 -9.3" stroke="#3a2010" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8.2 -1.8 C-8 -3.2 -6.6 -3.5 -5.2 -3.4" stroke="#c98a5a" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M11.4 -6.6 L12.6 -3.9" stroke="#3a2010" stroke-width="0.8" stroke-linecap="round"/><circle cx="10" cy="-7.9" r="0.7" fill="#2a1a0e"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#2a1a0e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M3.6 -5.2 C5.6 -3.4 6.6 -1.2 6.9 1.2" stroke="#3d2a1c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M4.2 -5.8 L3.2 -4.2" stroke="#e0bc4e" stroke-width="0.9" stroke-linecap="round"/><path d="M-7.6 -0.2 H5.6" stroke="#3d2a1c" stroke-width="1.1"/></g><path d="M-3.2 2.6 L4.6 1.6" stroke="#2a1a0e" stroke-width="1.5" stroke-linecap="round"/><path d="M-3.2 2.6 L4.6 1.6" stroke="#c08a52" stroke-width="0.6" stroke-linecap="round"/><path d="M-12.8 -1.6 C-14.4 -4.6 -14.6 -8 -13.2 -10.4 C-10.2 -8.9 -7 -8.8 -3.9 -10.4 C-2.5 -8 -2.6 -4.6 -4 -1.6 Z" fill="#f2e8cc" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><path d="M-10.7 -9.4 C-11.2 -6.6 -11.2 -4 -10.8 -1.6 M-8.4 -9.1 V-1.6 M-6.1 -9.4 C-5.6 -6.6 -5.6 -4 -6 -1.6" stroke="#c9b48a" stroke-width="0.9" fill="none"/><path d="M-12.8 -4 C-13.2 -6.4 -13 -8.2 -12.3 -9.1" stroke="#fffaf0" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M-14.4 -2.4 Q-8.4 -0.6 -2.4 -2.4 L-3.8 3 H-13 Z" fill="#3b6fc4" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/><path d="M-13.4 -0.6 Q-8.4 0.9 -3.3 -0.6" stroke="#7aa3e0" stroke-width="0.9" fill="none"/><path d="M-13.2 1.6 H-3.6" stroke="#24467e" stroke-width="0.8"/><circle cx="-10.8" cy="6.4" r="3.4" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-10.8" cy="6.4" r="2.4" fill="#5a2a1e"/><path d="M-13.200000000000001 6.4 H-8.4 M-10.8 4.0 V8.8" stroke="#d65a3a" stroke-width="0.9"/><circle cx="-10.8" cy="6.4" r="2.4" fill="none" stroke="#c23b2b" stroke-width="0.9"/><circle cx="-10.8" cy="6.4" r="0.95" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/><circle cx="-4.8" cy="6.9" r="2.8" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-4.8" cy="6.9" r="1.7999999999999998" fill="#5a2a1e"/><path d="M-6.6 6.9 H-3.0 M-4.8 5.1000000000000005 V8.7" stroke="#d65a3a" stroke-width="0.9"/><circle cx="-4.8" cy="6.9" r="1.7999999999999998" fill="none" stroke="#c23b2b" stroke-width="0.9"/><circle cx="-4.8" cy="6.9" r="0.95" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  truck: `<ellipse cx="0" cy="10.4" rx="14" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-1.8 -8 V-12.5" stroke="#3a3f47" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-0.6" cy="-13.6" r="1.4" fill="#8d969e" opacity="0.6"/>
<rect x="-13" y="-7" width="5.5" height="5" fill="#d9a441" stroke="#1c2230" stroke-width="0.9"/>
<rect x="-7.5" y="-8.5" width="6" height="6.5" fill="#c9a66b" stroke="#1c2230" stroke-width="0.9"/>
<path d="M-7.5 -5.2 H-1.5 M-4.5 -8.5 V-2" stroke="#8a6a3a" stroke-width="0.7"/>
<path d="M-14 -2 H5 V3.6 H-14 Z" fill="#59616b" stroke="#1c2230" stroke-width="1" stroke-linejoin="round"/>
<path d="M-1 3.6 V-9.5 Q-1 -10.5 0 -10.5 H5 Q6.2 -10.5 6.6 -9 L7.5 -4.5 H12.5 Q14 -4.5 14 -3 V3.6 Z" fill="#c63d2f" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M1 -9 H5 L6 -5 H1 Z" fill="#bfe0ff" stroke="#1c2230" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M7.5 -4.5 V3" stroke="#7d2219" stroke-width="0.8"/>
<path d="M8.6 -3 H13 M8.6 -1.4 H13" stroke="#7d2219" stroke-width="0.7"/>
<path d="M0.5 -3 C0.5 -4 1.5 -4 3 -4" stroke="#ef7a64" stroke-width="0.9" fill="none"/>
<rect x="12.6" y="-3.6" width="1.6" height="1.6" fill="#ffe680" stroke="#1c2230" stroke-width="0.5"/>
<circle cx="-9.5" cy="6.2" r="3.4" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-9.5" cy="6.2" r="1.53" fill="#9aa1a8"/><circle cx="-4.2" cy="6.2" r="3.4" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-4.2" cy="6.2" r="1.53" fill="#9aa1a8"/><circle cx="9" cy="6.2" r="3.4" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="9" cy="6.2" r="1.53" fill="#9aa1a8"/>`,
  // boats: a rowboat, then sail (Sailing), a galleon (Shipbuilding), a steamship (Steam Power)
  rowboat: `<ellipse cx="0.5" cy="8.2" rx="13.2" ry="2" fill="#000" opacity="0.2"/><path d="M-14 7.2 Q-2 8.6 8 6.9" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M11 5.6 Q13.6 5.4 14.4 7.4" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-4.6 1 L-4.2 -4.4 Q-2.9 -5.6 -1.5 -4.6 L-0.6 1 Z" fill="#c23b2b" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-3.2 -4.8 L-2.6 -1.2" stroke="#e05a48" stroke-width="0.8" stroke-linecap="round"/>
<circle cx="-3.4" cy="-6.9" r="1.95" fill="#e0b48c" stroke="#24160c" stroke-width="0.9"/>
<path d="M-5.6 -7.3 Q-4.4 -10.2 -1.6 -8.6 L-1.4 -7.5 Q-3.4 -7.8 -5.6 -7.3 Z" fill="#3d2a1c"/>
<circle cx="-4.7" cy="-6.8" r="0.35" fill="#24160c"/>
<path d="M-12.2 -0.6 Q0 1.4 12.8 -2.6 Q10.4 4.9 3.6 5.4 H-8 Q-11.6 5 -12.2 -0.6 Z" fill="#a0683e" stroke="#24160c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11.6 0.8 Q0 2.6 11.8 -1.2" stroke="#d49a5e" stroke-width="0.9" fill="none"/><path d="M-9.6 3.5 Q0 4 8 3.2" stroke="#6b4222" stroke-width="0.7" fill="none"/>
<path d="M-3.4 -3.4 L-6.6 -1.6" stroke="#24160c" stroke-width="2" stroke-linecap="round"/><path d="M-3.4 -3.4 L-6.6 -1.6" stroke="#e0b48c" stroke-width="1" stroke-linecap="round"/>
<path d="M-7.6 -1.8 L1.8 0.8 L9 6.6" stroke="#24160c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-7.6 -1.8 L1.8 0.8 L9 6.6" stroke="#d9b36b" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M8 5.6 L10.6 7.9" stroke="#24160c" stroke-width="3" stroke-linecap="round"/><path d="M8.2 5.9 L10.3 7.7" stroke="#d9b36b" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="1.8" cy="0.8" r="0.8" fill="#59616b" stroke="#24160c" stroke-width="0.5"/>
<path d="M7.4 9.2 Q9.6 7.6 12 9.2" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="12.8" cy="7.4" r="0.6" fill="#ffffff"/><circle cx="7.2" cy="7.4" r="0.5" fill="#ffffff"/>`,  // redrawn v103 (graphics review)
  sailboat: `<ellipse cx="1.25" cy="8.6" rx="12.25" ry="2" fill="#000" opacity="0.2"/><path d="M-12.5 7.6 Q0.25 9 12.0 7.2" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M10.5 6.6 Q13.5 6.4 14.3 8.4" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-1 4 V-13.5" stroke="#24160c" stroke-width="1.5"/>
<path d="M-1.6 -12.8 Q-9 -4 -10 1.2 H-1.6 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-3.2 -9 Q-7 -4 -8.2 -0.6" stroke="#d8cfb4" stroke-width="0.9" fill="none"/>
<path d="M-0.4 -12.4 Q7.5 -4 9.5 0.8 H-0.4 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="1" stroke-linejoin="round"/>
<path d="M1 -9.5 Q5.5 -4.5 7 -0.6" stroke="#d8cfb4" stroke-width="0.9" fill="none"/>
<path d="M-1 -13.5 L3 -12.4 L-1 -11.4 Z" fill="#c23b2b"/>
<path d="M-12 1.2 H12.5 Q10 6.4 5 6.4 H-8 Q-11.2 6.2 -12 1.2 Z" fill="#a0683e" stroke="#24160c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11.5 2.6 H11.6" stroke="#d49a5e" stroke-width="0.9"/><path d="M-9 4.8 H8" stroke="#3b6fc4" stroke-width="1"/>`,
  galleon: `<ellipse cx="1.0" cy="9.0" rx="14.5" ry="2" fill="#000" opacity="0.2"/><path d="M-15.0 8.0 Q0.0 9.4 14.0 7.6000000000000005" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M12.5 7.0 Q15.5 6.800000000000001 16.3 8.8" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-7 1 V-12 M1 1 V-14.5 M8 1 V-10.5 M8 -4 L14.5 1" stroke="#24160c" stroke-width="1.3"/>
<path d="M-10.3 -10.5 Q-7 -11.5 -3.7 -10.5 Q-2.7 -8.2 -3.7 -5.9 Q-7 -7.1000000000000005 -10.3 -5.9 Q-9.3 -8.2 -10.3 -10.5 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/><path d="M-10.8 -5.4 Q-7 -6.4 -3.2 -5.4 Q-2.2 -3.1000000000000005 -3.2 -0.8000000000000007 Q-7 -2.000000000000001 -10.8 -0.8000000000000007 Q-9.8 -3.1000000000000005 -10.8 -5.4 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-2.7 -13 Q1 -14 4.7 -13 Q5.7 -10.5 4.7 -8 Q1 -9.2 -2.7 -8 Q-1.7000000000000002 -10.5 -2.7 -13 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/><path d="M-3.3 -7.4 Q1 -8.4 5.3 -7.4 Q6.3 -4.7 5.3 -2.0 Q1 -3.2 -3.3 -2.0 Q-2.3 -4.7 -3.3 -7.4 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M5.2 -9 Q8 -10 10.8 -9 Q11.8 -7.0 10.8 -5 Q8 -6.2 5.2 -5 Q6.2 -7.0 5.2 -9 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/><path d="M4.8 -4.4 Q8 -5.4 11.2 -4.4 Q12.2 -2.4000000000000004 11.2 -0.40000000000000036 Q8 -1.6000000000000003 4.8 -0.40000000000000036 Q5.8 -2.4000000000000004 4.8 -4.4 Z" fill="#f6f1e2" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M1 -14.5 L5.5 -13.4 L1 -12.4 Z M-7 -12 L-3.5 -11.2 L-7 -10.4 Z" fill="#c23b2b"/>
<path d="M-14 -3.5 H-7 V0 H12 L14.5 0.5 Q12 6.6 6 6.6 H-10 Q-13.6 6 -14 -3.5 Z" fill="#8a5a34" stroke="#24160c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-13.6 -1.5 H-7.4 M-13.2 1.8 H13.4" stroke="#c08a52" stroke-width="0.9"/>
<path d="M-13 4.4 H9" stroke="#e0bc4e" stroke-width="0.9"/>
<g fill="#2a1a0e"><rect x="-6" y="2.6" width="1.6" height="1.4"/><rect x="-2" y="2.6" width="1.6" height="1.4"/><rect x="2" y="2.6" width="1.6" height="1.4"/><rect x="6" y="2.6" width="1.6" height="1.4"/></g>
<rect x="-12.6" y="-2.6" width="1.6" height="1.4" fill="#ffd866"/><rect x="-10" y="-2.6" width="1.6" height="1.4" fill="#ffd866"/>`,
  steamship: `<ellipse cx="1.0" cy="9.0" rx="14.5" ry="2" fill="#000" opacity="0.2"/><path d="M-15.0 8.0 Q0.0 9.4 14.0 7.6000000000000005" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M12.5 7.0 Q15.5 6.800000000000001 16.3 8.8" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<circle cx="-7" cy="-13" r="2.2" fill="#9aa1a8" opacity="0.75"/><circle cx="-10.5" cy="-13.6" r="1.6" fill="#9aa1a8" opacity="0.55"/>
<circle cx="1" cy="-13.2" r="2" fill="#9aa1a8" opacity="0.75"/><circle cx="-2.2" cy="-14" r="1.4" fill="#9aa1a8" opacity="0.55"/>
<path d="M-6.2 -3 L-5.6 -11.5 H-2.2 L-1.6 -3 Z M1.6 -3 L2.2 -11 H5.6 L6.2 -3 Z" fill="#c63d2f" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5.7 -11.4 H-2.1 V-9.6 H-5.8 Z M2.2 -10.9 H5.6 V-9.1 H2.1 Z" fill="#1d2228"/>
<path d="M-11 0 V-4 H10 V0 Z M-8.5 -4 V-6.5 H5 V-4 Z" fill="#eef1f3" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9.5 -2.4 H8.6" stroke="#5b8fbf" stroke-width="1.1" stroke-dasharray="1.4 1"/>
<path d="M-14 -0.5 H14.5 Q12.5 6.6 7 6.6 H-11 Q-14 6 -14 -0.5 Z" fill="#2b3038" stroke="#141a22" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-13.6 4.6 Q0 5.4 12.6 4" stroke="#c63d2f" stroke-width="1.3" fill="none"/>
<path d="M-13.4 0.8 H14" stroke="#59616b" stroke-width="0.9"/>
<path d="M-3 -0.5 A3.6 3.6 0 0 1 4.2 -0.5 Z" fill="#8a5a34" stroke="#141a22" stroke-width="0.9"/>`,
  // later boats, made by themselves once you know how: a diesel freighter (Petroleum), a container ship (Computing)
  freighter: `<ellipse cx="1.0" cy="9.2" rx="15.0" ry="2" fill="#000" opacity="0.2"/><path d="M-15.5 8.2 Q0.0 9.6 14.5 7.8" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M13 7.2 Q16 7.0 16.8 9.0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-11.4 -7.6 L-11 -12.6 H-7.4 L-7 -7.6 Z" fill="#e8c23a" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11.1 -12.6 H-7.3 V-11.2 H-11.2 Z" fill="#1d2228"/>
<circle cx="-8.2" cy="-14" r="1.1" fill="#9aa1a8" opacity="0.6"/>
<path d="M-13.4 -1.4 V-8 H-3.6 V-1.4 Z" fill="#eef1f3" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14 -8.6 H-3 V-7.6 H-14 Z" fill="#c9d3dd" stroke="#141a22" stroke-width="0.7"/>
<path d="M-12.6 -6 H-4.4" stroke="#2a6f96" stroke-width="1.3" stroke-dasharray="1.6 0.6"/>
<path d="M-12.6 -3.6 H-4.4" stroke="#9fb0bf" stroke-width="0.9"/>
<path d="M0.6 -1.6 V-11 M9.2 -1.8 V-10" stroke="#141a22" stroke-width="2.4" stroke-linecap="round"/>
<path d="M0.6 -1.6 V-11 M9.2 -1.8 V-10" stroke="#e0bc4e" stroke-width="1.1" stroke-linecap="round"/>
<path d="M0.6 -3.6 L5.6 -9.4 M9.2 -3.6 L13 -8.2" stroke="#141a22" stroke-width="1.9" stroke-linecap="round"/>
<path d="M0.6 -3.6 L5.6 -9.4 M9.2 -3.6 L13 -8.2" stroke="#e0bc4e" stroke-width="0.8" stroke-linecap="round"/>
<path d="M0.6 -10.6 L5.6 -9.4 M9.2 -9.6 L13 -8.2" stroke="#141a22" stroke-width="0.5"/>
<path d="M5.6 -9.4 V-7.4" stroke="#141a22" stroke-width="0.5"/>
<rect x="4.2" y="-7.4" width="2.8" height="2.4" fill="#c9a66b" stroke="#141a22" stroke-width="0.7"/>
<path d="M4.2 -6.2 H7" stroke="#8a6a3a" stroke-width="0.5"/>
<path d="M-2.4 -1.4 V-3.4 H7.2 V-1.4 Z M8 -1.6 V-3.4 H12.8 V-1.6 Z" fill="#4f9a54" stroke="#141a22" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M0.8 -3.4 V-1.4 M4 -3.4 V-1.4 M10.4 -3.4 V-1.6" stroke="#2f6b35" stroke-width="0.7"/>
<path d="M-1.6 -3.4 V-5.6 H1.6 V-3.4 Z" fill="#c9a66b" stroke="#141a22" stroke-width="0.7"/>
<path d="M9.4 -3.4 C9.4 -5.4 11.8 -5.4 11.8 -3.4 Z" fill="#ecd9a8" stroke="#141a22" stroke-width="0.7"/>
<path d="M-14.6 -1.2 H11 L15 -3.4 Q13.6 6.8 7 6.8 H-11 Q-14.6 6.4 -14.6 -1.2 Z" fill="#33505f" stroke="#141a22" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-14.1 0.4 H10.8 L14.2 -1.6" stroke="#5f8494" stroke-width="1" fill="none"/>
<path d="M-14 4.8 Q0 5.6 13 4.2 L12.4 5.6 Q6 6.8 -11 6.8 Q-13.6 6.4 -14 4.8 Z" fill="#c23b2b"/>
<circle cx="11.6" cy="1.8" r="0.6" fill="#eef1f3"/>`,  // redrawn v103 (graphics review)
  container: `<ellipse cx="1.0" cy="9.4" rx="15.5" ry="2" fill="#000" opacity="0.2"/><path d="M-16.0 8.4 Q0.0 9.8 15.0 8.0" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M13.5 7.3999999999999995 Q16.5 7.2 17.3 9.2" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-13.8 -0.5 V-11 H-9.6 V-0.5 Z" fill="#eef1f3" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14.4 -11 H-9 V-12.6 H-14.4 Z" fill="#c9d3dd" stroke="#141a22" stroke-width="0.8"/>
<path d="M-12.6 -12.6 V-14.6" stroke="#141a22" stroke-width="0.8"/><circle cx="-12.6" cy="-14.6" r="0.8" fill="#5ff0e0"/>
<path d="M-13.2 -9.6 H-10.2 M-13.2 -6.8 H-10.2 M-13.2 -4 H-10.2" stroke="#2a6f96" stroke-width="1.2"/>
<path d="M-13.2 -9.6 H-10.2" stroke="#5ff0e0" stroke-width="1.2"/>
<rect x="-8.2" y="-3.4" width="3.6" height="3.2" fill="#e07b39" stroke="#141a22" stroke-width="0.6"/><rect x="-8.2" y="-6.6" width="3.6" height="3.2" fill="#c23b2b" stroke="#141a22" stroke-width="0.6"/><rect x="-8.2" y="-9.8" width="3.6" height="3.2" fill="#3b6fc4" stroke="#141a22" stroke-width="0.6"/><rect x="-4.6" y="-3.4" width="3.6" height="3.2" fill="#3b6fc4" stroke="#141a22" stroke-width="0.6"/><rect x="-4.6" y="-6.6" width="3.6" height="3.2" fill="#e07b39" stroke="#141a22" stroke-width="0.6"/><rect x="-4.6" y="-9.8" width="3.6" height="3.2" fill="#e8c23a" stroke="#141a22" stroke-width="0.6"/><rect x="-1" y="-3.4" width="3.6" height="3.2" fill="#4f9a54" stroke="#141a22" stroke-width="0.6"/><rect x="-1" y="-6.6" width="3.6" height="3.2" fill="#e07b39" stroke="#141a22" stroke-width="0.6"/><rect x="-1" y="-9.8" width="3.6" height="3.2" fill="#c23b2b" stroke="#141a22" stroke-width="0.6"/><rect x="2.6" y="-3.4" width="3.6" height="3.2" fill="#3b6fc4" stroke="#141a22" stroke-width="0.6"/><rect x="2.6" y="-6.6" width="3.6" height="3.2" fill="#3b6fc4" stroke="#141a22" stroke-width="0.6"/><rect x="2.6" y="-9.8" width="3.6" height="3.2" fill="#e07b39" stroke="#141a22" stroke-width="0.6"/><rect x="6.2" y="-3.4" width="3.6" height="3.2" fill="#e8c23a" stroke="#141a22" stroke-width="0.6"/><rect x="6.2" y="-6.6" width="3.6" height="3.2" fill="#4f9a54" stroke="#141a22" stroke-width="0.6"/><path d="M-8.2 -12.8 V-0.2 M-4.6 -12.8 V-0.2" stroke="#000" stroke-width="0" />
<path d="M-15 -0.6 H12 L15 -2.8 Q14 7 7 7 H-11.5 Q-15 6.6 -15 -0.6 Z" fill="#24303c" stroke="#141a22" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-14.6 1 H14" stroke="#4a5a6a" stroke-width="1"/>
<path d="M-14.4 5 Q0 5.8 13.4 4.4 L12.6 5.8 Q6 7 -11.5 7 Q-14 6.6 -14.4 5 Z" fill="#c23b2b"/>
<path d="M9.8 1.6 Q11 3 9.8 3.8" stroke="#eef1f3" stroke-width="0.8" fill="none"/>`,
  etruck: `<ellipse cx="0" cy="10.4" rx="14.2" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-14 -11 H2.5 V4 H-14 Z" fill="#f2f5f7" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-13 -9.6 C-11 -10 -6 -10 -2 -10" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
<path d="M-14 0.6 H2.5" stroke="#3aa65a" stroke-width="2.2"/>
<path d="M-6 -9 L-9.2 -4 H-6.3 L-7.8 0 L-3 -5.6 H-6 L-4 -9 Z" fill="#3aa65a" stroke="#1f5a34" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M3 4 V-9.5 Q3 -11 4.5 -11 H9 Q11 -11 12.6 -7 L14 -2 V4 Z" fill="#3aa65a" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M8.6 -9.6 Q10.4 -9.6 11.6 -6.4 L12.4 -3.6 H8.6 Z" fill="#d8f5ff" stroke="#1c2230" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M4.4 -9 V-1" stroke="#7fd696" stroke-width="1" stroke-linecap="round"/>
<path d="M3 1.6 H14" stroke="#1f6b3a" stroke-width="0.8"/>
<rect x="12.4" y="-1.2" width="1.8" height="1.6" fill="#e8fff0" stroke="#1c2230" stroke-width="0.4"/>
<circle cx="-10" cy="6.4" r="3.2" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-10" cy="6.4" r="1.4400000000000002" fill="#7be08a"/><circle cx="-3.6" cy="6.4" r="3.2" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-3.6" cy="6.4" r="1.4400000000000002" fill="#7be08a"/><circle cx="9" cy="6.4" r="3.2" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="9" cy="6.4" r="1.4400000000000002" fill="#7be08a"/>`,
  autohauler: `<ellipse cx="0" cy="10.4" rx="14.5" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-14.4 4.6 V-3.6 Q-14.4 -7.4 -10.6 -7.4 H6 Q10.4 -7.4 13 -3.4 Q14.6 -0.8 14.6 2 V4.6 Z" fill="#e6edf3" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-12.6 -5.8 Q-11.8 -6.2 -10.4 -6.2 H5.6" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<path d="M-14.4 1.4 H14.5 V4.6 H-14.4 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="1" stroke-linejoin="round"/>
<path d="M-13.6 -1.4 H7.8" stroke="#1c2230" stroke-width="2"/>
<path d="M-13.6 -1.4 H7.8" stroke="#5ff0e0" stroke-width="0.9"/>
<path d="M7.6 -7.4 H6 Q10.4 -7.4 13 -3.4 Q14.6 -0.8 14.6 1.4 H8.6 Q7.4 -3 7.6 -7.4 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="1" stroke-linejoin="round"/>
<path d="M9.8 -1.4 H13.8" stroke="#5ff0e0" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M-3.2 -7.4 V-8.6 H0.2 V-7.4" fill="#59616b" stroke="#1c2230" stroke-width="0.7"/>
<path d="M-3.6 -8.4 Q-1.5 -12 0.6 -8.4 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-2.6 -9.4 H-0.4" stroke="#5ff0e0" stroke-width="0.8" stroke-linecap="round"/>
<path d="M-5 -6.6 V0.6 M2.4 -6.6 V0.6" stroke="#b7c4d0" stroke-width="0.7"/><path d="M8.9 -5.6 Q11.4 -5 12.4 -3" stroke="#5f7488" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<circle cx="-10.6" cy="6.6" r="2.8" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-10.6" cy="6.6" r="1.2" fill="#5ff0e0"/>
<circle cx="-4.6" cy="6.6" r="2.8" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-4.6" cy="6.6" r="1.2" fill="#5ff0e0"/>
<circle cx="4.6" cy="6.6" r="2.8" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="4.6" cy="6.6" r="1.2" fill="#5ff0e0"/>
<circle cx="10.6" cy="6.6" r="2.8" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="10.6" cy="6.6" r="1.2" fill="#5ff0e0"/>`,  // redrawn v103 (graphics review)
  cargojet: `<path d="M4.2 -3.2 L-1.6 -14.2 H-4.6 L-3.4 -3.2 Z M4.2 3.2 L-1.6 14.2 H-4.6 L-3.4 3.2 Z" fill="#d3d9e0" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M3 -4.2 L-2 -13.4 M3 4.2 L-2 13.4" stroke="#eef2f6" stroke-width="0.8"/>
<g fill="#59616b" stroke="#1e242c" stroke-width="0.7"><rect x="-0.8" y="-7.6" width="5" height="2.4" rx="1.1"/><rect x="-0.8" y="5.2" width="5" height="2.4" rx="1.1"/><rect x="-2.8" y="-11.8" width="4.6" height="2.3" rx="1.1"/><rect x="-2.8" y="9.5" width="4.6" height="2.3" rx="1.1"/></g>
<path d="M14.2 0 C14 -3.4 11.4 -3.9 7.4 -3.9 L-5 -3.8 Q-9.6 -3 -13 -1.2 L-13 1.2 Q-9.6 3 -5 3.8 L7.4 3.9 C11.4 3.9 14 3.4 14.2 0 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-8 -1.8 L9.6 -1.8 M-8 1.8 L9.6 1.8" stroke="#e07b39" stroke-width="1.4"/>
<path d="M-3 -3.1 H8" stroke="#ffffff" stroke-width="0.9"/>
<path d="M-10.2 -0.8 L-12.8 -7.4 H-14.6 L-14 -0.8 Z M-10.2 0.8 L-12.8 7.4 H-14.6 L-14 0.8 Z" fill="#c9d0d8" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-12.8 -7.4 H-14.6 M-12.8 7.4 H-14.6" stroke="#e07b39" stroke-width="1.2"/>
<path d="M-7.4 0 H-14.2" stroke="#1e242c" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-7.6 0 H-14" stroke="#e07b39" stroke-width="1.3" stroke-linecap="round"/>
<path d="M11 -2.6 Q13.2 0 11 2.6" stroke="#1d3a55" stroke-width="1.5" fill="none"/>
<circle cx="-3.1" cy="-13.7" r="0.65" fill="#e04848"/><circle cx="-3.1" cy="13.7" r="0.65" fill="#3fbf5f"/>`,  // redrawn v103 (graphics review)
  siliconI: `<path d="M-11 8 L-8 4 L-2 3 L5 3.5 L10.5 5 L11.5 9 L-10 10.5 Z" fill="#5d6472" stroke="#272c38" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 8 L-8 4 L-2 3 L5 3.5 L10.5 5 L2 6 Z" fill="#7c8494"/>
<g stroke="#363c5c" stroke-width="1" stroke-linejoin="round">
<path d="M-9.5 6 L-11 -3 L-8.5 -6.5 L-5.5 -3.5 L-4 5 Z" fill="#c9cdee"/>
<path d="M-9.5 6 L-11 -3 L-8.5 -6.5 L-8 5.8 Z" fill="#eef0ff" stroke="none"/>
<path d="M7.5 6 L5.5 -2 L8 -5.5 L11.5 -2.5 L11 6 Z" fill="#b6bbe2"/>
<path d="M7.5 6 L5.5 -2 L8 -5.5 L8.8 6 Z" fill="#e4e7fb" stroke="none"/>
<path d="M-4.5 6.5 L-3.5 -9 L0.5 -13 L4 -9 L4.5 6.5 Z" fill="#c4c8ec"/>
<path d="M-4.5 6.5 L-3.5 -9 L0.5 -13 L0.2 6.5 Z" fill="#f3f4ff" stroke="none"/>
<path d="M-4.5 6.5 L-3.5 -9 L0.5 -13 L4 -9 L4.5 6.5 M-8.5 -6.5 L-8 5.8" fill="none"/>
<path d="M-9.5 6 L-11 -3 L-8.5 -6.5 L-5.5 -3.5 L-4 5" fill="none"/>
<path d="M7.5 6 L5.5 -2 L8 -5.5 L11.5 -2.5 L11 6" fill="none"/>
</g>
<path d="M0.5 -12.5 L0.2 5.5 M8 -5 L8.6 5.5" stroke="#8d93c8" stroke-width="0.6"/>
<path d="M-2.1 -8 L-2.2 -2" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  cobaltI: `<path d="M-10 4 L-7 -6 L1 -10 L9 -5 L10 5 L3 10 L-6 9 Z" fill="#3b62c4" stroke="#1a2d66" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-7 -6 L-1 -2 L1 -10 M-1 -2 L3 10 M-1 -2 L10 5 M-1 -2 L-10 4" stroke="#24448f" stroke-width="0.9" fill="none"/>
    <path d="M-1 -2 L1 -10 L9 -5 Z" fill="#6f95ef"/><path d="M2 -8 L5 -6.5" stroke="#d6e2ff" stroke-width="1.3"/>`,
  chipI: `<rect x="-9" y="-9" width="18" height="18" rx="2" fill="#1f6b43" stroke="#0e3a22" stroke-width="1.2"/>
    <rect x="-5" y="-5" width="10" height="10" fill="#2b2f36" stroke="#c9d3dd" stroke-width="0.8"/>
    <path d="M-12 -5 H-9 M-12 0 H-9 M-12 5 H-9 M9 -5 H12 M9 0 H12 M9 5 H12 M-5 -12 V-9 M0 -12 V-9 M5 -12 V-9 M-5 9 V12 M0 9 V12 M5 9 V12" stroke="#e0c070" stroke-width="1.4"/>`,
  // v97: rocket fuel (a frosted cryogenic tank of hydrogen and oxygen) and water (a drop)
  fuelI: `<rect x="-3" y="-14" width="6" height="3" rx="0.8" fill="#9aa4ae" stroke="#3a1c08" stroke-width="0.9"/>
<path d="M-5 -13 H5" stroke="#3a1c08" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-7.5 -4.5 A7.5 6.5 0 0 1 7.5 -4.5 V10 A1.5 1.5 0 0 1 6 11.5 H-6 A1.5 1.5 0 0 1 -7.5 10 Z" fill="#e8742a" stroke="#3a1c08" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M3.5 -9.6 A7.5 6.5 0 0 1 7.5 -4.5 V10 A1.5 1.5 0 0 1 6 11.5 H3.5 Z" fill="#c25a1c"/>
<rect x="-7.5" y="-2" width="15" height="8" fill="#f3f1ea" stroke="#3a1c08" stroke-width="0.9"/>
<path d="M3.5 -2 H7.5 V6 H3.5 Z" fill="#cfd4d8"/>
<path d="M0.3 -1.2 C3.6 1.2 3.4 4.2 0.4 5.2 C-2.8 5 -3.2 2.2 -1.4 0.4 C-1.2 1.6 -0.6 2 0 2 C-0.2 0.8 -0.2 0 0.3 -1.2 Z" fill="#e23a1e" stroke="#5a1406" stroke-width="0.7" stroke-linejoin="round"/><path d="M0.6 2 C1.8 3 1.6 4.2 0.4 4.5 C-0.6 4.3 -0.6 3.2 0.6 2 Z" fill="#ffd34a"/><path d="M-7.5 -4.5 A7.5 6.5 0 0 1 7.5 -4.5 V10 A1.5 1.5 0 0 1 6 11.5 H-6 A1.5 1.5 0 0 1 -7.5 10 Z" fill="none" stroke="#3a1c08" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-5 -6 V-3.5 M-5 7.5 V9.5" stroke="#ffc08a" stroke-width="1.3" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  waterI: `<path d="M0 -12 C4 -5 9 0 9 4.5 A9 9 0 0 1 -9 4.5 C-9 0 -4 -5 0 -12 Z" fill="#3a9be0" stroke="#164a78" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M-4.5 3 A5 5 0 0 0 -1 8.5" stroke="#bfe6ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-3.5" cy="-1" r="1.1" fill="#dff3ff"/>`,
  batteryI: `<rect x="-3.2" y="-13.5" width="6.4" height="3.6" rx="1" fill="#9aa4ae" stroke="#1d242c" stroke-width="1"/>
<rect x="-7.5" y="-10.5" width="15" height="23" rx="2.6" fill="#cfd6dd" stroke="#1d242c" stroke-width="1.1"/>
<rect x="-5.4" y="-4" width="10.8" height="14.3" rx="1" fill="#44b84a" stroke="#1d5a20" stroke-width="0.8"/>
<rect x="1.8" y="-4" width="3.6" height="14.3" fill="#2f9136"/>
<path d="M-5.5 -8 V-6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
<path d="M1.8 -2.5 L-3.2 4.2 H0 L-1.4 9 L3.8 2.2 H0.6 Z" fill="#fffbe6" stroke="#173b18" stroke-width="0.8" stroke-linejoin="round"/>`,  // redrawn v103 (graphics review)
  refinery: `<defs><radialGradient id="refinery-glow"><stop offset="0" stop-color="#fff0b0"/><stop offset="0.5" stop-color="#ff9a2a" stop-opacity="0.8"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient></defs>
<rect x="-11" y="-6" width="25" height="19.5" fill="#000" opacity="0.22"/>
<path d="M5 11 V-8 A3.5 1.4 0 0 1 12 -8 V11 Z" fill="#b9c2cc" stroke="#22262c" stroke-width="1"/>
<ellipse cx="8.5" cy="-8" rx="3.5" ry="1.4" fill="#dfe5eb" stroke="#22262c" stroke-width="0.8"/>
<path d="M6.2 -7 V10 M5 -3 H12 M5 2 H12 M5 7 H12" stroke="#eef2f6" stroke-width="0.7"/>
<path d="M10.8 -7 V10" stroke="#848e99" stroke-width="0.9"/>
<path d="M8.5 -9.4 V-12.5 H5.5" stroke="#22262c" stroke-width="1.2" fill="none"/>
<circle cx="4.6" cy="-12.6" r="1.4" fill="#eef1f3" opacity="0.75"/>
<path d="M-13 0 L-12 -5 L-9 -2 L-8 -7 L-5 -4 L-4 -9 L-1 -6 L0 -1 L5 0 Z" fill="#8fa0b2" stroke="#22262c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12 -5 L-9 -2 M-8 -7 L-5 -4 M-4 -9 L-1 -6" stroke="#cfe0f2" stroke-width="0.9"/>
<rect x="-13" y="0" width="18" height="11" fill="#c7ced6" stroke="#22262c" stroke-width="1"/>
<path d="M-13 2.6 H5" stroke="#8d97a2" stroke-width="0.7"/>
<circle cx="-7" cy="7.2" r="4.4" fill="url(#refinery-glow)"/>
<path d="M-10 11 V7 A3 3 0 0 1 -4 7 V11 Z" fill="#3a2418" stroke="#22262c" stroke-width="0.9"/>
<path d="M-9 11 V8.2 A2 2 0 0 1 -5 8.2 V11 Z" fill="#ffb238"/>
<path d="M-8 11 V9 A1 1 0 0 1 -6 9 V11 Z" fill="#fff0a0"/>
<path d="M0 3.6 L2.4 5 V8 L0 9.4 L-2.4 8 V5 Z" fill="#4a5a8a" stroke="#1d2440" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M0 3.6 L2.4 5 L0 6.4 L-2.4 5 Z" fill="#9fb4ff"/>
<path d="M0 6.4 V9.4" stroke="#1d2440" stroke-width="0.5"/>
<path d="M5 5 H3.2" stroke="#22262c" stroke-width="0.8"/>`,
  chipfab: `<rect x="-11" y="-7" width="25" height="21" rx="1" fill="#000" opacity="0.22"/>
    <rect x="9" y="-13" width="3" height="8" fill="#9aa1a8" stroke="#2b3038" stroke-width="0.8"/><circle cx="10.5" cy="-13.6" r="1.4" fill="#cfe8ff" opacity="0.9"/>
    <path d="M-12 -5 L-9 -9 L-6 -5 L-3 -9 L0 -5 L3 -9 L6 -5 L9 -9 L12 -5 Z" fill="#c8d0d8" stroke="#2b3038" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M-9 -9 L-6 -5 M-3 -9 L0 -5 M3 -9 L6 -5 M9 -9 L12 -5" stroke="#7fb4d8" stroke-width="1.1"/>
    <rect x="-12" y="-5" width="24" height="17" rx="1" fill="#eef1f4" stroke="#2b3038" stroke-width="1"/>
    <path d="M-12 -2.5 H12" stroke="#3a7fc0" stroke-width="1.6"/>
    <path d="M-6 0 V11 M-3 0 V11 M0 0 V11 M3 0 V11 M6 0 V11 M-8 2 H8 M-8 5.5 H8 M-8 9 H8" stroke="#d6a83a" stroke-width="0.9"/>
    <rect x="-5.5" y="0.5" width="11" height="10" rx="0.8" fill="#1f6b43" stroke="#0e3a22" stroke-width="0.9"/>
    <rect x="-3" y="3" width="6" height="5" rx="0.5" fill="#262b33"/><path d="M-2 4 H0" stroke="#7bd389" stroke-width="0.7"/>`,
  datacenter: `<rect x="-11.5" y="-4" width="26" height="17.5" rx="1" fill="#000" opacity="0.24"/>
<path d="M-14 -1 L-12 -5.5 H12.4 L14 -1 Z" fill="#aeb7c0" stroke="#14181e" stroke-width="1" stroke-linejoin="round"/>
<g stroke="#14181e" stroke-width="0.9">
<rect x="-11.5" y="-9.6" width="6.4" height="5.2" rx="0.6" fill="#dfe4e9"/>
<rect x="-3.8" y="-9.6" width="6.4" height="5.2" rx="0.6" fill="#dfe4e9"/>
</g>
<g stroke="#14181e" stroke-width="0.7" fill="#5a6472">
<circle cx="-8.3" cy="-7" r="1.9"/><circle cx="-0.6" cy="-7" r="1.9"/>
</g>
<path d="M-10.2 -7 H-6.4 M-8.3 -8.9 V-5.1 M-9.6 -8.3 L-7 -5.7 M-9.6 -5.7 L-7 -8.3 M-2.5 -7 H1.3 M-0.6 -8.9 V-5.1 M-1.9 -8.3 L0.7 -5.7 M-1.9 -5.7 L0.7 -8.3" stroke="#c3cbd3" stroke-width="0.45"/>
<path d="M7.6 -5 L8.4 -8" stroke="#14181e" stroke-width="0.9"/>
<path d="M4.8 -11.2 A4 4 0 0 0 11.6 -7 Z" fill="#eef1f4" stroke="#14181e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M8.2 -9.1 L10.6 -12" stroke="#14181e" stroke-width="0.7"/><circle cx="10.8" cy="-12.2" r="0.8" fill="#e05a4a" stroke="#14181e" stroke-width="0.4"/>
<rect x="-14" y="-1" width="28" height="12" fill="#d0d6dc" stroke="#14181e" stroke-width="1.1"/>
<path d="M-13.4 0 H13.4" stroke="#f0f3f6" stroke-width="0.7"/>
<rect x="-12.4" y="1.4" width="17.4" height="8.2" fill="#1c232d" stroke="#14181e" stroke-width="0.8"/>
<path d="M-8 1.4 V9.6 M-3.6 1.4 V9.6 M0.8 1.4 V9.6" stroke="#3a4555" stroke-width="0.8"/>
<g stroke-width="0.85" stroke-linecap="round">
<path d="M-11.4 3 H-9.2 M-6.9 3 H-4.8 M-2.5 3 H-0.4 M1.9 3 H4" stroke="#7be08a"/>
<path d="M-11.4 4.8 H-10 M-6.9 4.8 H-5.6 M-2.5 4.8 H-1.4 M1.9 4.8 H3.4" stroke="#5fe0f6"/>
<path d="M-11.4 6.6 H-9.2 M-6.9 6.6 H-4.8 M-2.5 6.6 H-0.4 M1.9 6.6 H4" stroke="#7be08a"/>
<path d="M-11.4 8.4 H-10.2 M-6.9 8.4 H-5.4 M-2.5 8.4 H-1.6 M1.9 8.4 H3" stroke="#5fe0f6"/>
</g>
<path d="M-9.6 4.8 H-9.2 M-5 4.8 H-4.8 M-0.8 6.6 H-0.4 M3.8 8.4 H4" stroke="#ffb238" stroke-width="0.85" stroke-linecap="round"/>
<rect x="7.4" y="3.8" width="4.6" height="7.2" fill="#3a4250" stroke="#14181e" stroke-width="0.8"/>
<path d="M9.7 3.8 V11" stroke="#7a8592" stroke-width="0.5"/>
<rect x="7.6" y="1.4" width="4.2" height="1.4" fill="#3f86c8" stroke="#14181e" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  computer: `<rect x="-11.5" y="-8" width="26" height="21.5" rx="1" fill="#000" opacity="0.22"/>
<path d="M-14 9 L-13 7.6 H13 L14 9 V12 H-14 Z" fill="#8f979f" stroke="#1a1e24" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14 9 H14" stroke="#1a1e24" stroke-width="0.8"/><path d="M-12.8 8.3 H12.8" stroke="#c3c9cf" stroke-width="0.6"/>
<path d="M-12.6 -8.4 L-11.8 -10.2 H-5.8 L-5 -8.4 Z" fill="#f4efe0" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="-12.6" y="-8.4" width="7.6" height="16.4" fill="#e6dfcc" stroke="#1a1e24" stroke-width="1"/>
<rect x="-11.8" y="-7.6" width="6" height="11.4" rx="0.6" fill="#3a4250" stroke="#1a1e24" stroke-width="0.6"/>
<g stroke="#1a1e24" stroke-width="0.6"><circle cx="-8.8" cy="-4.6" r="2.4" fill="#cbbf9f"/><circle cx="-8.8" cy="0.8" r="2.4" fill="#cbbf9f"/></g>
<path d="M-8.8 -6.6 V-2.6 M-10.5 -3.6 L-7.1 -5.6 M-10.5 -5.6 L-7.1 -3.6 M-8.8 -1.2 V2.8 M-10.5 1.8 L-7.1 -0.2 M-10.5 -0.2 L-7.1 1.8" stroke="#7d7155" stroke-width="0.6"/>
<circle cx="-8.8" cy="-4.6" r="0.7" fill="#1a1e24"/><circle cx="-8.8" cy="0.8" r="0.7" fill="#1a1e24"/>
<rect x="-11.4" y="5.4" width="5.2" height="1.2" fill="#2b3038"/>
<path d="M-5 -2.6 L-4.2 -4.4 H4.2 L5 -2.6 Z" fill="#f4efe0" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="-5" y="-2.6" width="10" height="10.6" fill="#d8cfb6" stroke="#1a1e24" stroke-width="1"/>
<rect x="-3.8" y="-1.6" width="7.6" height="5.4" rx="1" fill="#1d2633" stroke="#1a1e24" stroke-width="0.8"/>
<path d="M-2.6 0 H1.8 M-2.6 1.4 H0.6 M-2.6 2.6 H2.4" stroke="#7bd389" stroke-width="0.8"/>
<path d="M-5.8 4.8 H5.8 L5 7 H-5 Z" fill="#b5ab90" stroke="#1a1e24" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-3.6 5.9 H-2.4 M-1.2 5.9 H0 M1.2 5.9 H2.4 M3.2 5.9 H3.8" stroke="#3a4250" stroke-width="0.8"/>
<path d="M5 -8.4 L5.8 -10.2 H11.8 L12.6 -8.4 Z" fill="#f4efe0" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="5" y="-8.4" width="7.6" height="16.4" fill="#e6dfcc" stroke="#1a1e24" stroke-width="1"/>
<rect x="5.8" y="-7.4" width="6" height="7.6" rx="0.5" fill="#3a4250" stroke="#1a1e24" stroke-width="0.6"/>
<g stroke-width="1.1" stroke-linecap="round">
<path d="M7 -6 H7.1 M10.6 -6 H10.7 M8.8 -4.2 H8.9 M7 -2.4 H7.1 M10.6 -0.8 H10.7" stroke="#ffd24a"/>
<path d="M8.8 -6 H8.9 M7 -4.2 H7.1 M10.6 -2.4 H10.7 M8.8 -0.8 H8.9" stroke="#d64045"/>
<path d="M10.6 -4.2 H10.7 M8.8 -2.4 H8.9 M7 -0.8 H7.1" stroke="#7bd389"/>
</g>
<path d="M6 2 H11.6 M6 4 H11.6" stroke="#8a7e62" stroke-width="0.7"/>
<rect x="6.2" y="5.4" width="5.2" height="1.2" fill="#2b3038"/>
<path d="M9 -10.4 V-12.2" stroke="#1a1e24" stroke-width="0.9"/>
<path d="M6.4 -14.2 A3 3 0 0 0 11.6 -11.6 Z" fill="#cfd5db" stroke="#1a1e24" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M9 -12.9 L10.6 -14.4" stroke="#1a1e24" stroke-width="0.6"/>`,  // redrawn v103 (graphics review)
  computerAI: `<defs><radialGradient id="computerAI-glow"><stop offset="0" stop-color="#9ff6ff" stop-opacity="0.9"/><stop offset="0.5" stop-color="#2fd6e8" stop-opacity="0.38"/><stop offset="1" stop-color="#00b8d4" stop-opacity="0"/></radialGradient>
    <radialGradient id="computerAI-eye"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#bff8ff"/><stop offset="0.75" stop-color="#22c8e0"/><stop offset="1" stop-color="#0a5a70"/></radialGradient></defs>
    <circle cx="0" cy="-2" r="15" fill="url(#computerAI-glow)"/>
    <rect x="-11" y="1" width="25" height="13" rx="1" fill="#000" opacity="0.28"/>
    <path d="M-13 12 L-10 3 H10 L13 12 Z" fill="#1b2230" stroke="#05080c" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-11.5 9 H-7 L-5.5 7 M11.5 9 H7 L5.5 7 M-10.5 6 H-8" stroke="#3ff0ff" stroke-width="0.8" fill="none"/>
    <path d="M-12 3 L-9 -1 V3 Z M12 3 L9 -1 V3 Z" fill="#2a3446" stroke="#05080c" stroke-width="0.8"/>
    <path d="M-10.5 -0.5 V-9 L-9 -11 L-7.5 -9 V2 M10.5 -0.5 V-9 L9 -11 L7.5 -9 V2" fill="#2a3446" stroke="#05080c" stroke-width="0.9" stroke-linejoin="round"/>
    <circle cx="-9" cy="-11.6" r="1.1" fill="#bff8ff"/><circle cx="9" cy="-11.6" r="1.1" fill="#bff8ff"/>
    <path d="M0 -14.5 L7 -9 V6 L0 9 L-7 6 V-9 Z" fill="#263044" stroke="#05080c" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M0 -14.5 L7 -9 L0 -5 L-7 -9 Z" fill="#3c4a63" stroke="#05080c" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M0 -5 V9" stroke="#05080c" stroke-width="0.6"/>
    <circle cx="0" cy="1" r="4.8" fill="#0a1520" stroke="#05080c" stroke-width="0.9"/>
    <circle cx="0" cy="1" r="3.8" fill="url(#computerAI-eye)"/><circle cx="0" cy="1" r="1.3" fill="#ffffff"/>
    <path d="M-5.6 -3 H-3 M5.6 -3 H3 M-5.6 6.5 L-3.6 4.6 M5.6 6.5 L3.6 4.6" stroke="#3ff0ff" stroke-width="0.8"/>
    <ellipse cx="0" cy="-9" rx="11" ry="2.4" fill="none" stroke="#7ff4ff" stroke-width="0.9" opacity="0.85"/>`,
  uranI: `<circle cx="0" cy="-2" r="11.5" fill="#7cff5a" opacity="0.14"/>
<path d="M-11 6 L-8.5 0.5 L-3 -1 L4 -1.5 L10 1 L11.5 6.5 L7 10.5 L-7 10.5 Z" fill="#3b3f3a" stroke="#141812" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 6 L-8.5 0.5 L-3 -1 L4 -1.5 L10 1 L2 3 Z" fill="#5a6058"/>
<g stroke="#164d0f" stroke-width="1" stroke-linejoin="round">
<path d="M-8 5 L-9.5 -3 L-6 -7 L-2.5 -3.5 L-2.5 5 Z" fill="#5fd63e"/>
<path d="M-8 5 L-9.5 -3 L-6 -7 L-5.8 5 Z" fill="#b8ff8a" stroke="none"/>
<path d="M2 5 L3 -4 L7 -7 L10 -3.5 L8.5 5 Z" fill="#4fc232"/>
<path d="M2 5 L3 -4 L7 -7 L6 5 Z" fill="#a4f57a" stroke="none"/>
<path d="M-4 6 L-3 -9 L0.5 -12.5 L3.5 -9 L3 6 Z" fill="#62dc40"/>
<path d="M-4 6 L-3 -9 L0.5 -12.5 L0.3 6 Z" fill="#c8ff9a" stroke="none"/>
<path d="M-8 5 L-9.5 -3 L-6 -7 L-2.5 -3.5 L-2.5 5 M2 5 L3 -4 L7 -7 L10 -3.5 L8.5 5 M-4 6 L-3 -9 L0.5 -12.5 L3.5 -9 L3 6" fill="none"/>
</g>
<path d="M-1.6 -8.5 V-3.5" stroke="#f4ffe8" stroke-width="1.1" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  reactor: `<defs><linearGradient id="reactor-ct" x1="0" x2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="0.45" stop-color="#dfe4e8"/><stop offset="1" stop-color="#9ea7b0"/></linearGradient>
<radialGradient id="reactor-glow"><stop offset="0" stop-color="#b8ff9a" stop-opacity="0.9"/><stop offset="1" stop-color="#5fe06a" stop-opacity="0"/></radialGradient></defs>
<rect x="-11" y="-6" width="25" height="19.5" fill="#000" opacity="0.22"/>
<circle cx="-6" cy="-12" r="2.6" fill="#f4f6f8" opacity="0.85"/><circle cx="-3" cy="-13.2" r="2.2" fill="#f4f6f8" opacity="0.75"/><circle cx="-8.8" cy="-12.8" r="1.8" fill="#f4f6f8" opacity="0.7"/>
<path d="M-12.5 11 C-10 5 -10 -1 -11.5 -8 H-0.5 C-2 -1 -2 5 0.5 11 Z" fill="url(#reactor-ct)" stroke="#3d454e" stroke-width="1"/>
<ellipse cx="-6" cy="-8" rx="5.5" ry="1.6" fill="#7d8690" stroke="#3d454e" stroke-width="0.9"/>
<path d="M-12 8 H0" stroke="#3d454e" stroke-width="0.6" opacity="0.6"/>
<ellipse cx="-6" cy="11" rx="6.5" ry="1.2" fill="#9ea7b0" stroke="#3d454e" stroke-width="0.8"/>
<rect x="1" y="3" width="12" height="9" fill="#8fa0b2" stroke="#22262c" stroke-width="1"/>
<path d="M1 6 H13" stroke="#6f7f90" stroke-width="0.6"/>
<path d="M2 3 V-1 A5 5 0 0 1 12 -1 V3 Z" fill="#d9dee3" stroke="#22262c" stroke-width="1"/>
<path d="M3.6 -1.5 A3.5 3.5 0 0 1 6 -4.6" stroke="#fff" stroke-width="0.9" fill="none"/>
<circle cx="7" cy="8.2" r="4" fill="url(#reactor-glow)"/>
<circle cx="7" cy="8.2" r="2.3" fill="#2b3038" stroke="#22262c" stroke-width="0.5"/>
<circle cx="7" cy="8.2" r="0.6" fill="#7ee05a"/>
<path d="M7 8.2 L5.8 6.3 A2.2 2.2 0 0 1 8.2 6.3 Z M7 8.2 L9.2 8.2 A2.2 2.2 0 0 1 8 10.1 Z M7 8.2 L6 10.1 A2.2 2.2 0 0 1 4.8 8.2 Z" fill="#7ee05a"/>
<path d="M2.2 4.4 H4.2 M9.8 4.4 H11.8" stroke="#7ee05a" stroke-width="0.9"/>`,
  oilplant: `<rect x="-11" y="-7" width="25" height="20.5" fill="#000" opacity="0.22"/>
<rect x="-4" y="-12.5" width="3.4" height="15" fill="#e9ecef" stroke="#22262c" stroke-width="0.9"/>
<path d="M-4 -10 H-0.6 V-8 H-4 Z M-4 -5 H-0.6 V-3 H-4 Z" fill="#d6413a"/>
<rect x="1.2" y="-11" width="3.4" height="13" fill="#e9ecef" stroke="#22262c" stroke-width="0.9"/>
<path d="M1.2 -8.5 H4.6 V-6.5 H1.2 Z M1.2 -3.5 H4.6 V-1.5 H1.2 Z" fill="#d6413a"/>
<circle cx="-2.3" cy="-13.8" r="1.6" fill="#4a4f56" opacity="0.75"/><circle cx="-0.6" cy="-14.4" r="1.2" fill="#4a4f56" opacity="0.6"/>
<circle cx="2.9" cy="-12.4" r="1.4" fill="#4a4f56" opacity="0.7"/>
<path d="M-13 1 L-10.5 -2.5 H4.5 L7 1 Z" fill="#7d8792" stroke="#22262c" stroke-width="1" stroke-linejoin="round"/>
<rect x="-13" y="1" width="20" height="10.5" fill="#5a636d" stroke="#22262c" stroke-width="1"/>
<path d="M-11 4 H5 M-11 6.5 H5" stroke="#f2c14e" stroke-width="1.1" stroke-dasharray="2 1.2"/>
<rect x="-6" y="7.8" width="4.4" height="3.7" fill="#2b3038"/>
<path d="M2.6 8 L1 10.2 H2.6 L1.6 11.8 L4.2 9.2 H2.8 L3.8 8 Z" fill="#f2c14e" stroke="#5a4310" stroke-width="0.3"/>
<path d="M7 11.5 V-0.3 H12.6 V11.5 Z" fill="#cfd5db" stroke="#22262c" stroke-width="1"/>
<ellipse cx="9.8" cy="-0.3" rx="2.8" ry="1.3" fill="#2b2f36" stroke="#22262c" stroke-width="0.9"/>
<path d="M8 1 V10.5" stroke="#f4f6f8" stroke-width="0.9"/><path d="M11.6 1 V10.5" stroke="#9aa1a8" stroke-width="0.9"/>
<path d="M9.8 3.5 C11.1 5.2 11.4 6 11.4 6.8 A1.6 1.6 0 0 1 8.2 6.8 C8.2 6 8.5 5.2 9.8 3.5 Z" fill="#1d2024"/>`,
  nuke: `<circle r="12" fill="#f2c14e" stroke="#141018" stroke-width="1.4"/><circle r="2.6" fill="#141018"/>` +
    [0, 120, 240].map(a => `<path d="M0 0 L-5 -9 A10.4 10.4 0 0 1 5 -9 Z" transform="rotate(${a}) translate(0 -1.5)" fill="#141018"/>`).join(''),
});
Object.assign(SHAPES, {
  drill: `<defs><radialGradient id="drill-glow"><stop offset="0" stop-color="#d6fbff" stop-opacity="1"/><stop offset="1" stop-color="#4fd6ff" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="0.5" cy="8.2" rx="13" ry="4.8" fill="#d6eaf5" stroke="#7fa8c0" stroke-width="0.8"/>
<path d="M-12 8.6 L-10 7.2 L-8.6 8.4 Z M9.5 11.2 L11.2 9.8 L12.3 11 Z" fill="#a8dcf2" stroke="#5f8fa8" stroke-width="0.4"/>
<ellipse cx="2" cy="9" rx="11" ry="2.6" fill="#000" opacity="0.18"/>
<path d="M-12.5 9.5 V3.5 L-10.5 1.5 H-4.5 V9.5 Z" fill="#eef3f7" stroke="#2b3a46" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12.5 3.5 H-4.5" stroke="#b9c7d2" stroke-width="0.7"/>
<rect x="-11.2" y="5" width="5.2" height="2.4" rx="0.8" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.6"/>
<path d="M5 10 V-1.5 A3.5 1.4 0 0 1 12 -1.5 V10 Z" fill="#e6eef4" stroke="#2b3a46" stroke-width="1"/>
<ellipse cx="8.5" cy="-1.5" rx="3.5" ry="1.4" fill="#f8fbfd" stroke="#2b3a46" stroke-width="0.8"/>
<rect x="7" y="1" width="3" height="7.6" rx="1" fill="#1a3a4a"/>
<rect x="7" y="3.6" width="3" height="5" rx="1" fill="#5fd6ff"/>
<path d="M7.6 4.3 V7.8" stroke="#e6fcff" stroke-width="0.6"/>
<path d="M-4.5 7 H-2.5 M3 7 H5" stroke="#2b3a46" stroke-width="1"/>
<circle cx="0.2" cy="9.4" r="4.2" fill="url(#drill-glow)"/>
<ellipse cx="0.2" cy="9.6" rx="2.2" ry="1" fill="#1d5a7a"/>
<path d="M-4 9 L0.2 -12.5 L4.4 9" fill="none" stroke="#3a1e14" stroke-width="3" stroke-linejoin="round"/>
<path d="M-4 9 L0.2 -12.5 L4.4 9" fill="none" stroke="#e8743a" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M-2.7 2.5 H3.1 M-1.6 -3.5 H2 M-2.7 2.5 L2 -3.5 M3.1 2.5 L-1.6 -3.5" stroke="#3a1e14" stroke-width="1.1"/>
<path d="M0.2 -12 V9.5" stroke="#2b3038" stroke-width="1.4"/>
<path d="M0.2 4 V9.5" stroke="#cfe8f5" stroke-width="0.6"/>
<circle cx="0.2" cy="-12.6" r="1.7" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.7"/>`,
  pad: `<rect x="-11" y="-9" width="26" height="24" rx="2" fill="#000" opacity="0.24"/>
    <rect x="-13" y="-11" width="26" height="24" rx="2" fill="#c2c8cd" stroke="#1a1e24" stroke-width="1.1"/>
    <path d="M-13 10 V11 A2 2 0 0 0 -11 13 H11 A2 2 0 0 0 13 11 V10 Z" fill="#7d858c"/>
    <circle cx="1" cy="0" r="8.6" fill="#f2c14e" stroke="#1a1e24" stroke-width="1"/>
    <circle cx="1" cy="0" r="8.6" fill="none" stroke="#1a1e24" stroke-width="2.4" stroke-dasharray="4.5 4.5"/>
    <circle cx="1" cy="0" r="6" fill="#2b3038" stroke="#1a1e24" stroke-width="1"/>
    <circle cx="1" cy="0" r="2.2" fill="#5fc4f0"/>
    <rect x="-13" y="-14" width="5" height="25" rx="0.6" fill="#d24a3a" stroke="#3a120c" stroke-width="1"/>
    <path d="M-12 -8 H-9 M-12 -2 H-9 M-12 4 H-9" stroke="#7a2418" stroke-width="1.2"/>
    <path d="M-8 -9 H-4.5" stroke="#3a120c" stroke-width="1.8"/>`,
  // a university: a stone hall with columns, a domed library and a little bell tower
  university: `<rect x="-11" y="-6" width="26" height="20" rx="1" fill="#000" opacity="0.22"/>
    <rect x="-13" y="-1" width="26" height="13" fill="#e8dcc0" stroke="#3a2c18" stroke-width="1"/>
    <path d="M-14 -1 L0 -8 L14 -1 Z" fill="#b8553f" stroke="#3a2c18" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-10 1 V11 M-5.5 1 V11 M5.5 1 V11 M10 1 V11" stroke="#bfae88" stroke-width="2"/>
    <rect x="-2.5" y="4" width="5" height="8" rx="2.5" fill="#5a3f22" stroke="#3a2c18" stroke-width="0.8"/>
    <path d="M-13 11.5 H13" stroke="#8a7a58" stroke-width="1.4"/>
    <rect x="7" y="-12" width="4" height="7" fill="#e8dcc0" stroke="#3a2c18" stroke-width="0.8"/><path d="M6.5 -12 L9 -15 L11.5 -12 Z" fill="#b8553f" stroke="#3a2c18" stroke-width="0.7"/>
    <circle cx="9" cy="-9" r="0.9" fill="#d6a83a"/>
    <path d="M-9 -4 A4 4 0 0 1 -1 -4 Z" fill="#7fb4d8" stroke="#3a2c18" stroke-width="0.8"/>`,
  // the telescope ladder: a brass refractor on a stone platform; a white dish; three dishes; a domed giant mirror; a domed observatory with dishes
  telescope: `<rect x="-11" y="-6" width="24" height="20" rx="1" fill="#000" opacity="0.22"/>
    <circle cx="0" cy="2" r="11" fill="#cdbb98" stroke="#3a2c18" stroke-width="1"/><circle cx="0" cy="2" r="8" fill="none" stroke="#a8946c" stroke-width="1"/>
    <path d="M-2 4 L-7 11 M2 4 L7 11 M0 4 L0 12" stroke="#3a2c18" stroke-width="1.4"/>
    <rect x="-3" y="-12" width="6" height="18" rx="2.6" fill="#c8902a" stroke="#3a2412" stroke-width="1" transform="rotate(35 0 2)"/>
    <circle cx="-7.3" cy="-8.5" r="2.6" fill="#7fc8ff" stroke="#3a2412" stroke-width="0.8"/>`,
  radioscope: `<ellipse cx="2" cy="11.3" rx="13" ry="2.6" fill="#000" opacity="0.22"/><rect x="6.5" y="5" width="7" height="6" fill="#e8e4d8" stroke="#1a1e24" stroke-width="1"/><path d="M6 5.2 L7.5 3 H12.8 L14 5.2 Z" fill="#8f98a2" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/><rect x="10" y="6.6" width="2.4" height="1.9" fill="#7fc8ff" stroke="#1a1e24" stroke-width="0.5"/><rect x="7.6" y="7" width="1.7" height="4" fill="#5a6470"/><path d="M-4.5 11 L-1.2 0 H3.2 L6.5 11 Z" fill="#c3cad2" stroke="#1a1e24" stroke-width="1" stroke-linejoin="round"/><path d="M-3.4 7.3 L5.4 7.3 M-2.3 3.7 L4.3 3.7 M-4 10.6 L4.3 3.7 M6 10.6 L-2.3 3.7 M-2.3 3.7 L3.2 0.4 M4.3 3.7 L-1.2 0.4" stroke="#7d8792" stroke-width="0.7"/><path d="M-4.5 11 H6.5" stroke="#1a1e24" stroke-width="1.2"/><path d="M-0.5 1 L0.3 -2.4 M3.5 1 L2.4 -2.4" stroke="#1a1e24" stroke-width="2.6" stroke-linecap="round"/><path d="M-0.5 1 L0.3 -2.4 M3.5 1 L2.4 -2.4" stroke="#9aa3ad" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="-0.1" cy="-1.76" rx="11.64" ry="5.29" transform="rotate(-32 -0.1 -1.76)" fill="#8f98a3" stroke="#1a1e24" stroke-width="1.1"/><ellipse cx="-1.5" cy="-4" rx="12" ry="5.04" transform="rotate(-32 -1.5 -4)" fill="#f4f6f8" stroke="#1a1e24" stroke-width="1.1"/><ellipse cx="-2.09" cy="-4.94" rx="9.6" ry="3.12" transform="rotate(-32 -2.09 -4.94)" fill="#cfd7df"/><ellipse cx="-1.5" cy="-4" rx="5.4" ry="2.27" transform="rotate(-32 -1.5 -4)" fill="none" stroke="#b3bdc8" stroke-width="0.66"/><path d="M7.86 -9.85 L-5.95 -11.12 M-10.86 1.85 L-5.95 -11.12 M0.96 -0.07 L-5.95 -11.12" stroke="#4a525c" stroke-width="0.77" stroke-linecap="round"/><circle cx="-5.95" cy="-11.12" r="1.56" fill="#5a6470" stroke="#1a1e24" stroke-width="0.66"/>`,  // redrawn v103 (graphics review)
  radioarray: `<ellipse cx="1" cy="10.6" rx="13.5" ry="3.4" fill="#000" opacity="0.2"/><path d="M-6.6000000000000005 -1 L0.3 3.4 L7.6 -1 M0.3 3.4 L0.39999999999999997 9.8" stroke="#8a7a66" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M-6.6000000000000005 -1 L0.3 3.4 L7.6 -1 M0.3 3.4 L0.39999999999999997 9.8" stroke="#d8cfbc" stroke-width="0.8" stroke-dasharray="1.4 1" fill="none"/><path d="M-9.200000000000001 0.19999999999999996 L-7.500000000000001 -5.2 H-5.300000000000001 L-3.6000000000000005 0.19999999999999996 Z" fill="#c3cad2" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/><path d="M-8.4 -2 H-4.4" stroke="#7d8792" stroke-width="0.6"/><ellipse cx="-6.45" cy="-6.41" rx="6.21" ry="2.82" transform="rotate(-32 -6.45 -6.41)" fill="#8f98a3" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="-7.2" cy="-7.6" rx="6.4" ry="2.69" transform="rotate(-32 -7.2 -7.6)" fill="#f4f6f8" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="-7.51" cy="-8.1" rx="5.12" ry="1.67" transform="rotate(-32 -7.51 -8.1)" fill="#cfd7df"/><path d="M-2.21 -10.72 L-9.74 -11.67 M-12.19 -4.48 L-9.74 -11.67 M-5.89 -5.5 L-9.74 -11.67" stroke="#4a525c" stroke-width="0.66" stroke-linecap="round"/><circle cx="-9.74" cy="-11.67" r="0.83" fill="#5a6470" stroke="#1a1e24" stroke-width="0.57"/><path d="M5 0.19999999999999996 L6.699999999999999 -5.2 H8.9 L10.6 0.19999999999999996 Z" fill="#c3cad2" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/><path d="M5.8 -2 H9.8" stroke="#7d8792" stroke-width="0.6"/><ellipse cx="7.75" cy="-6.41" rx="6.21" ry="2.82" transform="rotate(-32 7.75 -6.41)" fill="#8f98a3" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="7" cy="-7.6" rx="6.4" ry="2.69" transform="rotate(-32 7 -7.6)" fill="#f4f6f8" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="6.69" cy="-8.1" rx="5.12" ry="1.67" transform="rotate(-32 6.69 -8.1)" fill="#cfd7df"/><path d="M11.99 -10.72 L4.46 -11.67 M2.01 -4.48 L4.46 -11.67 M8.31 -5.5 L4.46 -11.67" stroke="#4a525c" stroke-width="0.66" stroke-linecap="round"/><circle cx="4.46" cy="-11.67" r="0.83" fill="#5a6470" stroke="#1a1e24" stroke-width="0.57"/><path d="M-2.2 11 L-0.5 5.6000000000000005 H1.7 L3.4 11 Z" fill="#c3cad2" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/><path d="M-1.4000000000000001 8.8 H2.6" stroke="#7d8792" stroke-width="0.6"/><ellipse cx="0.55" cy="4.39" rx="6.21" ry="2.82" transform="rotate(-32 0.55 4.39)" fill="#8f98a3" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="-0.2" cy="3.2" rx="6.4" ry="2.69" transform="rotate(-32 -0.2 3.2)" fill="#f4f6f8" stroke="#1a1e24" stroke-width="0.95"/><ellipse cx="-0.51" cy="2.7" rx="5.12" ry="1.67" transform="rotate(-32 -0.51 2.7)" fill="#cfd7df"/><path d="M4.79 0.08 L-2.74 -0.87 M-5.19 6.32 L-2.74 -0.87 M1.11 5.3 L-2.74 -0.87" stroke="#4a525c" stroke-width="0.66" stroke-linecap="round"/><circle cx="-2.74" cy="-0.87" r="0.83" fill="#5a6470" stroke="#1a1e24" stroke-width="0.57"/>`,  // redrawn v103 (graphics review)
  greatscope: `<ellipse cx="1" cy="11.6" rx="14" ry="2.6" fill="#000" opacity="0.22"/><path d="M-14.2 12 L-12.5 7.2 L-9 5.4 H9.5 L12.8 7.6 L14.2 12 Z" fill="#8c8174" stroke="#2a221a" stroke-width="1" stroke-linejoin="round"/><path d="M-12.4 7.6 L-9 5.9 H9.3" fill="none" stroke="#b5aa9b" stroke-width="0.9"/><path d="M-6 9.2 L-3 8.4 M4 9.8 L7.5 8.8 M-11 10.6 L-9 10" stroke="#6a6055" stroke-width="0.8" stroke-linecap="round"/><rect x="7.5" y="1" width="6" height="5.2" fill="#cfd5dc" stroke="#1a1e24" stroke-width="0.9"/><path d="M7.3 1.2 A3.2 3.2 0 0 1 13.7 1.2 Z" fill="#eef2f6" stroke="#1a1e24" stroke-width="0.9" stroke-linejoin="round"/><path d="M10 1.2 V-1.8 H11 V1.2 Z" fill="#1a2030"/><rect x="-12" y="0" width="20" height="6.5" fill="#d8dde2" stroke="#1a1e24" stroke-width="1"/><path d="M-7 0.5 V6 M3 0.5 V6" stroke="#b3bcc6" stroke-width="0.8"/><path d="M-11.5 0.9 H7.5" stroke="#f4f6f8" stroke-width="0.8"/><rect x="-3.3" y="2.4" width="2.6" height="4.1" fill="#5a6470" stroke="#1a1e24" stroke-width="0.6"/><path d="M-13.2 0 A11.2 11.2 0 0 1 9.2 0 Z" fill="#f6f8fa" stroke="#1a1e24" stroke-width="1.1" stroke-linejoin="round"/><path d="M2.5 -8.9 A11.2 11.2 0 0 1 9.2 0 H3 Q4.6 -5 2.5 -8.9 Z" fill="#d3dae2"/><path d="M-12.6 -2.2 H8.6 M-11 -5.4 H6.999999999999999" stroke="#bcc5cf" stroke-width="0.7"/><path d="M-10.6 -3.2 A9.799999999999999 9.799999999999999 0 0 1 -5.6 -8.2" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/><path d="M-4.2 0 V-10.95 Q-2 -11.6 0.20000000000000018 -10.95 V0 Z" fill="#1a2030" stroke="#1a1e24" stroke-width="0.8"/><g transform="rotate(-22 -2 -5)"><rect x="-3.9" y="-14.2" width="3.8" height="11" rx="0.6" fill="#c3cad2" stroke="#1a1e24" stroke-width="0.9"/><path d="M-3.9 -11.4 H-0.10000000000000009" stroke="#1a1e24" stroke-width="0.6"/><ellipse cx="-2" cy="-14.2" rx="1.9" ry="0.8" fill="#7fc8ff" stroke="#1a1e24" stroke-width="0.7"/></g>`,  // redrawn v103 (graphics review)
  // 2.0: the geothermal plant (a turbine hall between two steaming wells), the grow-light farm (three glass floors of green
  // under violet lamps) and the seismograph (a round station with a lit window, and its drum and needle)
  geoplant: `<ellipse cx="1" cy="10.8" rx="14.5" ry="3.2" fill="#000" opacity="0.24"/><path d="M-14 10.5 L-12.5 5 H12.5 L14 10.5 Z" fill="#8a929b" stroke="#1a1e24" stroke-width="1" stroke-linejoin="round"/><path d="M-12.2 6.2 H12.2" stroke="#c3cad2" stroke-width="0.8"/><path d="M-9 7 V-2 M9 7 V-1" stroke="#1a1e24" stroke-width="5.6"/><path d="M-9 7 V-2 M9 7 V-1" stroke="#dfe5ea" stroke-width="3.8"/><path d="M-10.2 6.5 V-2 M7.8 6.5 V-1" stroke="#ffffff" stroke-width="0.9"/><rect x="-11.6" y="-9" width="5.2" height="8" rx="0.8" fill="#c8d0d8" stroke="#1a1e24" stroke-width="1"/><rect x="6.4" y="-8" width="5.2" height="8" rx="0.8" fill="#c8d0d8" stroke="#1a1e24" stroke-width="1"/><path d="M-11.6 -6 H-6.4 M6.4 -5 H11.6" stroke="#ff6a2a" stroke-width="1.7"/><ellipse cx="-9" cy="-9" rx="2.6" ry="1" fill="#4a3a34" stroke="#1a1e24" stroke-width="0.7"/><ellipse cx="9" cy="-8" rx="2.6" ry="1" fill="#4a3a34" stroke="#1a1e24" stroke-width="0.7"/><path d="M-6.5 4 H-4 M4 4 H6.5" stroke="#1a1e24" stroke-width="3.6"/><path d="M-6.5 4 H-4 M4 4 H6.5" stroke="#ff9a4a" stroke-width="2.1"/><path d="M-5 8.5 V-0.5 Q0 -7.5 5 -0.5 V8.5 Z" fill="#e9edf0" stroke="#1a1e24" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3.8 -0.3 Q0 -5.6 3.4 -1" fill="none" stroke="#fff" stroke-width="1"/><path d="M-5 1 H5" stroke="#aab3bc" stroke-width="0.7"/><rect x="-3.4" y="2.2" width="2.6" height="2" fill="#ffd27a" stroke="#1a1e24" stroke-width="0.5"/><rect x="0.8" y="2.2" width="2.6" height="2" fill="#ffd27a" stroke="#1a1e24" stroke-width="0.5"/><rect x="-1.5" y="5.2" width="3" height="3.3" fill="#3a4250" stroke="#1a1e24" stroke-width="0.6"/>`,
  growfarm: `<ellipse cx="1" cy="11.2" rx="14" ry="3" fill="#000" opacity="0.26"/><path d="M-12.5 11 V-6 L0 -13 L12.5 -6 V11 Z" fill="#2a1440" stroke="#160a22" stroke-width="1.3" stroke-linejoin="round"/>${[-5.2, 0.1, 5.4].map((y, r) => `<rect x="-11.3" y="${y}" width="22.6" height="4.7" fill="#8a2fd0"/><rect x="-11.3" y="${y}" width="22.6" height="1.5" fill="#ff9cf6"/><rect x="-11.3" y="${y + 1.5}" width="22.6" height="0.8" fill="#d765ff"/>${[...Array(9)].map((_, k) => `<path d="M${-10.2 + k * 2.55} ${y + 4.7} q-1.2 -1.4 -0.7 -2.7 q0.8 0.4 0.8 1.1 q0.2 -1.2 1.1 -1.5 q0.5 1.6 -0.5 3.1 Z" fill="${(k + r) % 3 ? '#4fd06a' : '#9be85a'}"/>`).join('')}<rect x="-11.6" y="${y + 4.5}" width="23.2" height="0.9" fill="#d9e2ea" stroke="#160a22" stroke-width="0.3"/>`).join('')}<path d="M-11.3 -5.7 L0 -12 L11.3 -5.7 Z" fill="#7a35b8" stroke="#e9d5ff" stroke-width="0.7"/><path d="M0 -12 V-5.7 M-5.7 -8.8 V-5.7 M5.7 -8.8 V-5.7" stroke="#e9d5ff" stroke-width="0.6"/><path d="M-12 -6 V11 M12 -6 V11 M-4 -5.7 V10.8 M4 -5.7 V10.8" stroke="#eef3f8" stroke-width="0.9"/><path d="M-10 9 L-5.5 -5 M-1.5 9 L2.4 -5" stroke="#ffffff" stroke-width="1.1" opacity="0.28"/><rect x="-1.6" y="7" width="3.2" height="4" fill="#dfe7ee" stroke="#160a22" stroke-width="0.6"/>`,
  seismo: `<ellipse cx="0.5" cy="10.8" rx="14" ry="3.2" fill="#000" opacity="0.24"/><path d="M-3.5 10 V-2.5 A8.2 3 0 0 1 12.9 -2.5 V10 A8.2 2.6 0 0 1 -3.5 10 Z" fill="#b9ae9d" stroke="#1f1a15" stroke-width="1.1"/><path d="M-1.8 -1.4 V10.8" stroke="#ded5c6" stroke-width="1.6"/><path d="M10.8 -1.2 V10.8" stroke="#8b8172" stroke-width="2"/><path d="M-3.9 -2.5 A8.6 8 0 0 1 13.3 -2.5 A8.6 3 0 0 1 -3.9 -2.5 Z" fill="#4b6a6c" stroke="#1f1a15" stroke-width="1.1"/><path d="M-1.6 -5 Q2 -9.6 6 -9.4" fill="none" stroke="#86a8a8" stroke-width="1.1"/><path d="M4.7 -10.2 V-14.5" stroke="#1f1a15" stroke-width="1"/><circle cx="4.7" cy="-14.8" r="1.1" fill="#ff5a3a" stroke="#1f1a15" stroke-width="0.4"/><path d="M1.6 6 V2 A3 2.4 0 0 1 7.6 2 V6 Z" fill="#ffd98a" stroke="#1f1a15" stroke-width="0.8"/><path d="M4.6 -0.3 V6" stroke="#1f1a15" stroke-width="0.6"/><rect x="-14.2" y="8.6" width="11.4" height="2" fill="#6b4a2a" stroke="#1f1a15" stroke-width="0.7"/><rect x="-13" y="1.2" width="8.8" height="7" rx="0.6" fill="#fbf5e4" stroke="#1f1a15" stroke-width="0.9"/><path d="M-13 1.8 V7.6 M-4.2 1.8 V7.6" stroke="#c79a44" stroke-width="1.8"/><path d="M-12 4.9 H-10.6 L-10 3 L-9.2 7 L-8.4 2.2 L-7.6 6.4 L-7 4.5 L-5.2 4.9" fill="none" stroke="#d8362a" stroke-width="0.9" stroke-linejoin="round"/><path d="M-14 -1.8 L-7.4 3.8" stroke="#1f1a15" stroke-width="1.1" stroke-linecap="round"/><path d="M-14.3 8.6 V-2" stroke="#c79a44" stroke-width="1.3"/>`,
  // 2.0: the laser array (a lens in a field of blue lamps) and the Array station (two dishes on a rail)
  laserarray: `<ellipse cx="0.5" cy="8.5" rx="15" ry="5" fill="#000" opacity="0.24"/><ellipse cx="0" cy="6" rx="14.5" ry="6.6" fill="#3b4452" stroke="#141a22" stroke-width="1.1"/><ellipse cx="0" cy="5.2" rx="12.6" ry="5.3" fill="#56616f"/>${[...Array(12)].map((_, k) => { const a = k / 12 * 6.283; return `<circle cx="${(Math.cos(a) * 11).toFixed(1)}" cy="${(5.4 + Math.sin(a) * 4.5).toFixed(1)}" r="1.5" fill="#0e2a55"/><circle cx="${(Math.cos(a) * 11).toFixed(1)}" cy="${(5.1 + Math.sin(a) * 4.5).toFixed(1)}" r="1" fill="#7fc4ff"/>`; }).join('')}<path d="M-5.5 5 L-4 -5 H4 L5.5 5 Z" fill="#cfd7df" stroke="#141a22" stroke-width="1"/><path d="M-4.9 1.4 H4.9 M-4.4 -1.8 H4.4" stroke="#7c8894" stroke-width="0.8"/><ellipse cx="0" cy="-6" rx="6.4" ry="3" fill="#8f9aa6" stroke="#141a22" stroke-width="1"/><ellipse cx="0" cy="-6.4" rx="4.8" ry="2.1" fill="#b58bff"/><ellipse cx="-1.2" cy="-6.9" rx="2.2" ry="0.8" fill="#f0e4ff"/>`,
  arraystation: `<ellipse cx="0.5" cy="10.4" rx="15" ry="3.4" fill="#000" opacity="0.24"/><path d="M-14.5 9.6 H14.5 M-14.5 7.6 H14.5" stroke="#59636f" stroke-width="1.1"/><path d="M-13 7 v3.4 M-8 7 v3.4 M-3 7 v3.4 M2 7 v3.4 M7 7 v3.4 M12 7 v3.4" stroke="#39424d" stroke-width="1.2"/>${[-7.6, 7.2].map(x => `<path d="M${x - 2.4} 8.4 L${x} 0 L${x + 2.4} 8.4 Z" fill="#aab4be" stroke="#1a2028" stroke-width="0.9"/><path d="M${x - 6.6} -8.6 A7.6 7.6 0 0 0 ${x + 5.6} 0.6 Z" fill="#eef2f6" stroke="#1a2028" stroke-width="1"/><path d="M${x - 5} -7.2 A6.4 6.4 0 0 0 ${x + 4.4} -0.2" fill="none" stroke="#b9c6d4" stroke-width="1"/><path d="M${x - 0.6} -3.8 L${x + 3.6} -9" stroke="#1a2028" stroke-width="0.9"/><circle cx="${x + 3.8}" cy="-9.3" r="1.2" fill="#c9a0ff" stroke="#1a2028" stroke-width="0.5"/>`).join('')}`,
  // v97: the ice melter (a rig over a steaming pool on the ice) and the water recycler (three silver tanks with pipes)
  melter: `<ellipse cx="0.5" cy="8" rx="13" ry="5" fill="#d6eaf5" stroke="#7fa8c0" stroke-width="0.8"/>
<ellipse cx="1.5" cy="9" rx="11" ry="2.6" fill="#000" opacity="0.18"/>
<ellipse cx="0" cy="6.5" rx="8" ry="3.4" fill="#2f86c8" stroke="#164a78" stroke-width="0.9"/>
<ellipse cx="-2" cy="5.8" rx="3.5" ry="1" fill="#9fd8ff" opacity="0.8"/>
<path d="M-9 7 V-3 H9 V7" fill="none" stroke="#2b3038" stroke-width="1.6" stroke-linejoin="round"/>
<rect x="-6" y="-8" width="12" height="6" rx="1.2" fill="#e6eef4" stroke="#2b3a46" stroke-width="1"/>
<rect x="-4.5" y="-6.6" width="4" height="3" rx="0.5" fill="#ff8a3a" stroke="#7a2a0e" stroke-width="0.5"/>
<rect x="1" y="-6.6" width="3.5" height="3" rx="0.5" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.5"/>
<path d="M0 -2 V5" stroke="#ff8a3a" stroke-width="1.6"/><path d="M0 -2 V5" stroke="#ffd2a0" stroke-width="0.6"/>
<path d="M-3 -10 C-5 -12 -1 -13 -3 -15 M3 -10 C1 -12 5 -13 3 -15" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.8" stroke-linecap="round"/>`,
  recycler: `<ellipse cx="1" cy="10.4" rx="14" ry="3" fill="#000" opacity="0.2"/><path d="M-9 -6 Q-9 -13 0 -13 Q9 -13 9 -6" fill="none" stroke="#1f2a36" stroke-width="2.8"/><path d="M-9 -6 Q-9 -13 0 -13 Q9 -13 9 -6" fill="none" stroke="#9aa3ad" stroke-width="1.3"/><path d="M-1 -14.6 L1.6 -13 L-1 -11.4 Z" fill="#4fbf62" stroke="#1f2a36" stroke-width="0.5" stroke-linejoin="round"/><path d="M-13.5 8.5 V-5.5 A3.75 1.65 0 0 1 -6 -5.5 V8.5 A3.75 1.65 0 0 1 -13.5 8.5 Z" fill="#dfe6ee" stroke="#1f2a36" stroke-width="1"/><ellipse cx="-9.75" cy="-5.5" rx="3.75" ry="1.65" fill="#f6f9fb" stroke="#1f2a36" stroke-width="0.8"/><path d="M-12.3 -3.5 V7.5" stroke="#ffffff" stroke-width="1"/><path d="M-7.2 -4 V8" stroke="#b8c4d0" stroke-width="1.3"/><rect x="-11.05" y="-3" width="2.6" height="9" rx="1.2" fill="#8fa07a" stroke="#1f2a36" stroke-width="0.6"/><path d="M6 8.5 V-5.5 A3.75 1.65 0 0 1 13.5 -5.5 V8.5 A3.75 1.65 0 0 1 6 8.5 Z" fill="#dfe6ee" stroke="#1f2a36" stroke-width="1"/><ellipse cx="9.75" cy="-5.5" rx="3.75" ry="1.65" fill="#f6f9fb" stroke="#1f2a36" stroke-width="0.8"/><path d="M7.2 -3.5 V7.5" stroke="#ffffff" stroke-width="1"/><path d="M12.3 -4 V8" stroke="#b8c4d0" stroke-width="1.3"/><rect x="8.45" y="-3" width="2.6" height="9" rx="1.2" fill="#3a9be0" stroke="#1f2a36" stroke-width="0.6"/><path d="M-6.5 6 H-4 M4 6 H6.5" stroke="#1f2a36" stroke-width="2.6"/><path d="M-6.5 6 H-4 M4 6 H6.5" stroke="#9aa3ad" stroke-width="1.2"/><rect x="-4.5" y="-2.5" width="9" height="12" rx="1.2" fill="#eef3f7" stroke="#1f2a36" stroke-width="1"/><path d="M-3.2 7 V9 M-1.6 7 V9 M0 7 V9 M1.6 7 V9 M3.2 7 V9" stroke="#8a9aa8" stroke-width="0.7"/><path d="M-2.9 3.6 A3 3 0 0 1 1.6 -0.4" fill="none" stroke="#4fbf62" stroke-width="1.1"/><path d="M2.9 1.4 A3 3 0 0 1 -1.6 5.4" fill="none" stroke="#4fbf62" stroke-width="1.1"/><path d="M1 -1.4 L2.8 -0.2 L0.8 0.7 Z M-1 6.4 L-2.8 5.2 L-0.8 4.3 Z" fill="#4fbf62"/><path d="M-1.3 3.2 C-1.3 4.6 1.3 4.6 1.3 3.2 C1.3 2.2 0 0.6 0 0.6 C0 0.6 -1.3 2.2 -1.3 3.2 Z" fill="#3a9be0" stroke="#164a78" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  granary: `<rect x="-9.5" y="-3" width="23" height="16" rx="1" fill="#000" opacity="0.22"/><path d="M-9.5 10.8 L-9 7.2 H-8 L-7.5 10.8 Z" fill="#a9a296" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="-8.5" cy="7" rx="2.3" ry="1" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.8"/><path d="M-2.5 10.8 L-2 7.2 H-1 L-0.5 10.8 Z" fill="#a9a296" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="-1.5" cy="7" rx="2.3" ry="1" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.8"/><path d="M4.5 10.8 L5 7.2 H6 L6.5 10.8 Z" fill="#a9a296" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="5.5" cy="7" rx="2.3" ry="1" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.8"/><rect x="-11" y="-3" width="18.5" height="9" fill="#b07a44" stroke="#3e2414" stroke-width="1"/><path d="M-11 -0.2 H7.5 M-11 2.6 H7.5" stroke="#7a4e26" stroke-width="0.8"/><path d="M-11 -1.4 H7.5 M-11 1.4 H7.5 M-11 4.2 H7.5" stroke="#cf9a62" stroke-width="0.5"/><rect x="-4.8" y="-1.2" width="5" height="7.2" fill="#5a3618" stroke="#3e2414" stroke-width="0.8"/><path d="M-4.4 -0.6 L-0.2 5.4" stroke="#3e2414" stroke-width="0.6"/><path d="M-4.6 6 Q-3.8 3.6 -2.3 3.2 Q-0.8 3.6 0 6 Z" fill="#f2cf6a" stroke="#8a6a1a" stroke-width="0.5"/><path d="M-13.2 -2 L-7.5 -11.5 H3.8 L9.7 -2 Z" fill="#e0b45a" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-11 -4.5 H7.9 M-9.2 -7.5 H6" stroke="#b98a32" stroke-width="0.8"/><path d="M-7.5 -11.5 H3.8" stroke="#f6dc8e" stroke-width="0.9"/><path d="M-10.5 -2.1 V-1 M-7 -2.1 V-1.2 M-3.5 -2.1 V-1 M3.5 -2.1 V-1.2 M7 -2.1 V-1" stroke="#b98a32" stroke-width="0.7"/><g stroke="#3e2414" stroke-width="0.5"><path d="M-2.3 -3.5 L-4 -9.2 M-2.3 -3.5 L-2.3 -9.8 M-2.3 -3.5 L-0.6 -9.2" stroke="#8a6a1a" stroke-width="0.7"/><ellipse cx="-4.1" cy="-9.4" rx="0.8" ry="1.6" fill="#f2cf6a" transform="rotate(-18 -4.1 -9.4)"/><ellipse cx="-2.3" cy="-10.2" rx="0.8" ry="1.7" fill="#f2cf6a"/><ellipse cx="-0.5" cy="-9.4" rx="0.8" ry="1.6" fill="#f2cf6a" transform="rotate(18 -0.5 -9.4)"/><path d="M-3.6 -5.6 H-1" stroke="#c4553a" stroke-width="0.9"/></g><path d="M8.595 7.735 L8.02 6.585 L9.4 7.16 L10.780000000000001 6.585 L10.205 7.735 Z" fill="#d8c08a" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><rect x="7.1000000000000005" y="7.62" width="4.6" height="3.6799999999999997" rx="1.6099999999999999" fill="#e6d3a8" stroke="#3e2414" stroke-width="0.8"/><path d="M8.48 7.85 H10.32" stroke="#c4553a" stroke-width="0.7"/><path d="M10.665000000000001 8.77 V10.379999999999999" stroke="#c9b27e" stroke-width="0.7"/><path d="M12.305 8.665 L11.88 7.8149999999999995 L12.9 8.24 L13.92 7.8149999999999995 L13.495000000000001 8.665 Z" fill="#d8c08a" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><rect x="11.200000000000001" y="8.58" width="3.4" height="2.72" rx="1.19" fill="#e6d3a8" stroke="#3e2414" stroke-width="0.8"/><path d="M12.22 8.75 H13.58" stroke="#c4553a" stroke-width="0.7"/><path d="M13.835 9.43 V10.62" stroke="#c9b27e" stroke-width="0.7"/><path d="M10.569999999999999 4.41 L10.12 3.5100000000000002 L11.2 3.96 L12.28 3.5100000000000002 L11.83 4.41 Z" fill="#d8c08a" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><rect x="9.399999999999999" y="4.32" width="3.6" height="2.8800000000000003" rx="1.26" fill="#e6d3a8" stroke="#3e2414" stroke-width="0.8"/><path d="M10.479999999999999 4.5 H11.92" stroke="#c4553a" stroke-width="0.7"/><path d="M12.19 5.220000000000001 V6.48" stroke="#c9b27e" stroke-width="0.7"/>`,  // redrawn v103 (graphics review)
  observatory: `<ellipse cx="1" cy="11.4" rx="14" ry="2.6" fill="#000" opacity="0.24"/><path d="M-13 11 L-11 5.5 H11 L13 11 Z" fill="#3a4a5c" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/><path d="M-11.6 7.4 H11.6" stroke="#5fe4ff" stroke-width="0.9"/><path d="M-10.6 6.2 H10.6" stroke="#6a7f96" stroke-width="0.6"/><path d="M-6 6 L-3.5 -1 H-1.5 L-3 6 Z M6 6 L3.5 -1 H1.5 L3 6 Z" fill="#8a9bb0" stroke="#141a22" stroke-width="0.9" stroke-linejoin="round"/><g transform="translate(0 -3.6) rotate(-12) scale(1 0.78)"><path d="M0.00 -2.95 L2.55 -1.47 L2.55 1.47 L0.00 2.95 L-2.55 1.47 L-2.55 -1.48 Z" fill="#141a22"/><path d="M-7.62 -2.95 L-5.07 -1.47 L-5.07 1.47 L-7.62 2.95 L-10.18 1.47 L-10.18 -1.48 Z" fill="#141a22"/><path d="M-5.72 0.35 L-3.16 1.83 L-3.16 4.78 L-5.72 6.25 L-8.27 4.78 L-8.27 1.82 Z" fill="#141a22"/><path d="M-3.81 3.65 L-1.26 5.13 L-1.26 8.08 L-3.81 9.55 L-6.37 8.08 L-6.37 5.13 Z" fill="#141a22"/><path d="M-5.72 -6.25 L-3.16 -4.78 L-3.16 -1.83 L-5.72 -0.35 L-8.27 -1.83 L-8.27 -4.78 Z" fill="#141a22"/><path d="M-3.81 -2.95 L-1.26 -1.47 L-1.26 1.47 L-3.81 2.95 L-6.37 1.47 L-6.37 -1.48 Z" fill="#141a22"/><path d="M-1.91 0.35 L0.65 1.83 L0.65 4.78 L-1.91 6.25 L-4.46 4.78 L-4.46 1.82 Z" fill="#141a22"/><path d="M0.00 3.65 L2.55 5.13 L2.55 8.08 L0.00 9.55 L-2.55 8.08 L-2.55 5.13 Z" fill="#141a22"/><path d="M-3.81 -9.55 L-1.26 -8.08 L-1.26 -5.13 L-3.81 -3.65 L-6.37 -5.13 L-6.37 -8.08 Z" fill="#141a22"/><path d="M-1.91 -6.25 L0.65 -4.78 L0.65 -1.83 L-1.91 -0.35 L-4.46 -1.83 L-4.46 -4.78 Z" fill="#141a22"/><path d="M1.91 0.35 L4.46 1.83 L4.46 4.78 L1.91 6.25 L-0.65 4.78 L-0.65 1.82 Z" fill="#141a22"/><path d="M3.81 3.65 L6.37 5.13 L6.37 8.08 L3.81 9.55 L1.26 8.08 L1.26 5.13 Z" fill="#141a22"/><path d="M0.00 -9.55 L2.55 -8.08 L2.55 -5.13 L0.00 -3.65 L-2.55 -5.13 L-2.55 -8.08 Z" fill="#141a22"/><path d="M1.91 -6.25 L4.46 -4.78 L4.46 -1.83 L1.91 -0.35 L-0.65 -1.83 L-0.65 -4.78 Z" fill="#141a22"/><path d="M3.81 -2.95 L6.37 -1.47 L6.37 1.47 L3.81 2.95 L1.26 1.47 L1.26 -1.48 Z" fill="#141a22"/><path d="M5.72 0.35 L8.27 1.83 L8.27 4.78 L5.72 6.25 L3.16 4.78 L3.16 1.82 Z" fill="#141a22"/><path d="M3.81 -9.55 L6.37 -8.08 L6.37 -5.13 L3.81 -3.65 L1.26 -5.13 L1.26 -8.08 Z" fill="#141a22"/><path d="M5.72 -6.25 L8.27 -4.78 L8.27 -1.83 L5.72 -0.35 L3.16 -1.83 L3.16 -4.78 Z" fill="#141a22"/><path d="M7.62 -2.95 L10.18 -1.47 L10.18 1.47 L7.62 2.95 L5.07 1.47 L5.07 -1.48 Z" fill="#141a22"/><path d="M-7.62 -2.05 L-5.85 -1.02 L-5.85 1.02 L-7.62 2.05 L-9.40 1.02 L-9.40 -1.03 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M-5.72 1.25 L-3.94 2.28 L-3.94 4.33 L-5.72 5.35 L-7.49 4.33 L-7.49 2.27 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M-3.81 4.55 L-2.04 5.58 L-2.04 7.63 L-3.81 8.65 L-5.59 7.63 L-5.59 5.58 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M-5.72 -5.35 L-3.94 -4.33 L-3.94 -2.28 L-5.72 -1.25 L-7.49 -2.28 L-7.49 -4.33 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M-3.81 -2.05 L-2.04 -1.02 L-2.04 1.02 L-3.81 2.05 L-5.59 1.02 L-5.59 -1.03 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M-1.91 1.25 L-0.13 2.28 L-0.13 4.33 L-1.91 5.35 L-3.68 4.33 L-3.68 2.27 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M0.00 4.55 L1.78 5.58 L1.78 7.63 L0.00 8.65 L-1.78 7.63 L-1.78 5.58 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M-3.81 -8.65 L-2.04 -7.63 L-2.04 -5.58 L-3.81 -4.55 L-5.59 -5.58 L-5.59 -7.63 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M-1.91 -5.35 L-0.13 -4.33 L-0.13 -2.28 L-1.91 -1.25 L-3.68 -2.28 L-3.68 -4.33 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M1.91 1.25 L3.68 2.28 L3.68 4.33 L1.91 5.35 L0.13 4.33 L0.13 2.27 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M3.81 4.55 L5.59 5.58 L5.59 7.63 L3.81 8.65 L2.04 7.63 L2.04 5.58 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M0.00 -8.65 L1.78 -7.63 L1.78 -5.58 L0.00 -4.55 L-1.78 -5.58 L-1.78 -7.63 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M1.91 -5.35 L3.68 -4.33 L3.68 -2.28 L1.91 -1.25 L0.13 -2.28 L0.13 -4.33 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M3.81 -2.05 L5.59 -1.02 L5.59 1.02 L3.81 2.05 L2.04 1.02 L2.04 -1.03 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M5.72 1.25 L7.49 2.28 L7.49 4.33 L5.72 5.35 L3.94 4.33 L3.94 2.27 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M3.81 -8.65 L5.59 -7.63 L5.59 -5.58 L3.81 -4.55 L2.04 -5.58 L2.04 -7.63 Z" fill="#ffd86b" stroke="#8a5e12" stroke-width="0.5"/><path d="M5.72 -5.35 L7.49 -4.33 L7.49 -2.28 L5.72 -1.25 L3.94 -2.28 L3.94 -4.33 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M7.62 -2.05 L9.40 -1.02 L9.40 1.02 L7.62 2.05 L5.85 1.02 L5.85 -1.03 Z" fill="#e8b23a" stroke="#8a5e12" stroke-width="0.5"/><path d="M0.00 -2.05 L1.78 -1.02 L1.78 1.02 L0.00 2.05 L-1.78 1.02 L-1.78 -1.03 Z" fill="#22303f"/></g><path d="M-9.6 -7.6 L-3.6 -13 M9.2 -7.4 L-3.6 -13 M1.4 2.4 L-3.6 -13" stroke="#c3cad2" stroke-width="0.8" stroke-linecap="round"/><circle cx="-3.6" cy="-13" r="1.5" fill="#dfe6ee" stroke="#141a22" stroke-width="0.8"/><circle cx="-3.6" cy="-13" r="0.55" fill="#5fe4ff"/><circle cx="-9" cy="9.3" r="0.7" fill="#5fe4ff"/><circle cx="9" cy="9.3" r="0.7" fill="#c8a0ff"/>`,  // redrawn v103 (graphics review)
  // a long assembly hall with a rocket standing in its open bay and a gantry crane over it
  rocketfab: `<rect x="-11" y="-7" width="26" height="21" rx="1" fill="#000" opacity="0.24"/>
    <rect x="-13" y="-4" width="26" height="16" rx="1" fill="#d7dce1" stroke="#1a1e24" stroke-width="1"/>
    <path d="M-13 -4 L-9 -9 H13 V-4 Z" fill="#9aa3ab" stroke="#1a1e24" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-9 -9 L-5 -4 M-3 -9 L1 -4 M3 -9 L7 -4" stroke="#6f7880" stroke-width="0.8"/>
    <rect x="2" y="-2" width="9" height="14" fill="#2b3038" stroke="#1a1e24" stroke-width="0.9"/>
    <path d="M6.5 -12 C8.3 -10 8.8 -7 8.8 -3 V9 H4.2 V-3 C4.2 -7 4.7 -10 6.5 -12 Z" fill="#eef2f5" stroke="#2b3038" stroke-width="0.8"/>
    <path d="M6.5 -12 C7.7 -10.8 8.2 -9.6 8.5 -8.5 H4.5 C4.8 -9.6 5.3 -10.8 6.5 -12 Z" fill="#d64045"/>
    <path d="M4.2 6 L2.6 10 H4.2 Z M8.8 6 L10.4 10 H8.8 Z" fill="#d64045"/>
    <path d="M1 -14 V12 M12 -14 V12 M1 -13.5 H12" stroke="#f2c14e" stroke-width="1.3"/>
    <path d="M6.5 -13.5 V-11.5" stroke="#2b3038" stroke-width="0.7"/>
    <rect x="-11" y="0" width="4" height="4" fill="#7fb4d8" stroke="#1a1e24" stroke-width="0.6"/><rect x="-5" y="0" width="4" height="4" fill="#7fb4d8" stroke="#1a1e24" stroke-width="0.6"/>
    <path d="M-11 7 H-1" stroke="#3a7fc0" stroke-width="1.6"/>`,
  rocket: `<ellipse cx="1.5" cy="12.5" rx="6.5" ry="2" fill="#000" opacity="0.25"/>
    <path d="M-5 3 L-9.5 11 L-5 9.5 Z M5 3 L9.5 11 L5 9.5 Z" fill="#d64045" stroke="#5a1f18" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M0 -14 C4 -10 5 -4 5 4 L5 10 L-5 10 L-5 4 C-5 -4 -4 -10 0 -14 Z" fill="#eef2f5" stroke="#2b3038" stroke-width="1"/>
    <path d="M0 -14 C2.6 -11.5 3.6 -9 4.2 -7 L-4.2 -7 C-3.6 -9 -2.6 -11.5 0 -14 Z" fill="#d64045"/>
    <path d="M2.6 -6 V9" stroke="#c4ccd3" stroke-width="1.4"/>
    <circle cx="0" cy="-2" r="2" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.8"/>
    <path d="M-3 10 L-2.2 13 L2.2 13 L3 10 Z" fill="#59616b" stroke="#2b3038" stroke-width="0.6"/>`,
  terraformer: `<rect x="-11" y="-5" width="25" height="18" rx="2" fill="#000" opacity="0.22"/><circle cx="-11.4" cy="-11.6" r="2.4" fill="#e4f6dc" stroke="#3f6f3a" stroke-width="0.8"/><circle cx="-8.6" cy="-12.6" r="2" fill="#e4f6dc" stroke="#3f6f3a" stroke-width="0.8"/><circle cx="9.4" cy="-12" r="2.3" fill="#e4f6dc" stroke="#3f6f3a" stroke-width="0.8"/><circle cx="12" cy="-13" r="1.6" fill="#e4f6dc" stroke="#3f6f3a" stroke-width="0.8"/><path d="M-12.2 -12.2 A1.5 1.5 0 0 1 -10.6 -13.3 M8.6 -12.6 A1.4 1.4 0 0 1 10 -13.6" fill="none" stroke="#ffffff" stroke-width="0.7"/><path d="M-11.8 -1 L-11.2 -9.8 H-8.4 L-7.8 -1 Z M7.8 -1 L8.4 -9.4 H11.2 L11.8 -1 Z" fill="#9aa3ad" stroke="#2b3038" stroke-width="1" stroke-linejoin="round"/><path d="M-11.6 -6.4 H-8 M8.1 -6.2 H11.5" stroke="#7be08a" stroke-width="1"/><path d="M-10.6 -9.2 V-2 M9 -8.8 V-2" stroke="#c3cad2" stroke-width="0.7"/><rect x="-13.5" y="-2.5" width="27" height="11" rx="1.2" fill="#b9c0c8" stroke="#2b3038" stroke-width="1"/><path d="M-12.9 -1 H12.9" stroke="#dfe4e8" stroke-width="0.9"/><circle cx="-10.3" cy="3.3" r="2.3" fill="#59616b" stroke="#2b3038" stroke-width="0.8"/><path d="M-10.3 3.3 L-10.3 1.2999999999999998 M-10.3 3.3 L-8.4 4 M-10.3 3.3 L-11.600000000000001 4.9" stroke="#c3cad2" stroke-width="0.9" stroke-linecap="round"/><circle cx="-10.3" cy="3.3" r="0.6" fill="#2b3038"/><circle cx="10.3" cy="3.3" r="2.3" fill="#59616b" stroke="#2b3038" stroke-width="0.8"/><path d="M10.3 3.3 L10.3 1.2999999999999998 M10.3 3.3 L12.200000000000001 4 M10.3 3.3 L9 4.9" stroke="#c3cad2" stroke-width="0.9" stroke-linecap="round"/><circle cx="10.3" cy="3.3" r="0.6" fill="#2b3038"/><rect x="-12.5" y="8.5" width="25" height="3.6" rx="1.2" fill="#8f979e" stroke="#2b3038" stroke-width="1"/><circle cx="-10.4" cy="10.3" r="0.8" fill="#5fc4f0"/><circle cx="10.4" cy="10.3" r="0.8" fill="#7be08a"/><path d="M-7.6 9 V0.5 A7.6 7.6 0 0 1 7.6 0.5 V9 Z" fill="#b8eeb0" fill-opacity="0.95" stroke="#1f4a22" stroke-width="1.1"/><path d="M-3 9 V4.5 M3.4 9 V3.6" stroke="#6a4a26" stroke-width="1"/><circle cx="-3" cy="3" r="3" fill="#2f8f3f" stroke="#1f4a22" stroke-width="0.6"/><circle cx="3.4" cy="1.4" r="3.6" fill="#3fa34f" stroke="#1f4a22" stroke-width="0.6"/><circle cx="-5.6" cy="7" r="1.7" fill="#2f8f3f" stroke="#1f4a22" stroke-width="0.5"/><circle cx="6" cy="6.8" r="1.6" fill="#2f8f3f" stroke="#1f4a22" stroke-width="0.5"/><circle cx="0.4" cy="7.6" r="1.2" fill="#5bbf5a"/><path d="M2.2 0.2 A2 2 0 0 1 4.4 -1.2" fill="none" stroke="#7be08a" stroke-width="0.8" stroke-linecap="round"/><path d="M-5.6 2.6 A5.6 5.6 0 0 1 -2 -4.8" fill="none" stroke="#f2fff0" stroke-width="1.3" stroke-linecap="round"/><path d="M0 -7.1 V-10" stroke="#2b3038" stroke-width="1"/><circle cx="0" cy="-10.6" r="1.2" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.5"/>`,  // redrawn v103 (graphics review)
  bomber: `<g transform="scale(0.84)"><path d="M11 0 C8 -1.6 4 -4 -4.5 -14 L-7.5 -10.5 L-5 -7 L-9 -3.5 L-6.5 0 L-9 3.5 L-5 7 L-7.5 10.5 L-4.5 14 C4 4 8 1.6 11 0 Z" fill="none" stroke="#e4e9ef" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M11 0 C8 -1.6 4 -4 -4.5 -14 L-7.5 -10.5 L-5 -7 L-9 -3.5 L-6.5 0 L-9 3.5 L-5 7 L-7.5 10.5 L-4.5 14 C4 4 8 1.6 11 0 Z" fill="#5e6875" stroke="#0e1218" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M9 -0.6 C6 -2 2 -5 -4.2 -12.4" stroke="#b4bec8" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M8 0 C6 -1.6 1 -2.6 -5.5 -2.4 L-7.6 0 L-5.5 2.4 C1 2.6 6 1.6 8 0 Z" fill="#363c45" stroke="#0e1218" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M8.5 -0.9 Q10 0 8.5 0.9 L6.8 0.7 V-0.7 Z" fill="#9fd0ff" stroke="#0e1218" stroke-width="0.5"/>
<path d="M2.5 -3 L0 -5.6 M2.5 3 L0 5.6" stroke="#1d2228" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-2" cy="0" r="1.6" fill="#f2c14e" stroke="#0e1218" stroke-width="0.6"/>
<path d="M-2 0 L-2 -1.3 M-2 0 L-0.9 0.65 M-2 0 L-3.1 0.65" stroke="#0e1218" stroke-width="0.6"/></g>`,
  receiver: `<defs>
<radialGradient id="receiver-dish" cx="0.45" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#dde4ec"/><stop offset="1" stop-color="#8794a3"/></radialGradient>
<linearGradient id="receiver-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680" stop-opacity="0.5"/><stop offset="1" stop-color="#ffd24a" stop-opacity="0.95"/></linearGradient>
<radialGradient id="receiver-glow"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.35" stop-color="#ffd24a" stop-opacity="0.85"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="2" cy="9.5" rx="12" ry="3.8" fill="#000" opacity="0.22"/>
<path d="M-11 9 L-8 6 H8 L11 9 L8 12.5 H-8 Z" fill="#9aa1a8" stroke="#22262c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-10 9 H10" stroke="#c4cad0" stroke-width="0.7"/>
<path d="M-6.5 10.7 H-4 M4 10.7 H6.5" stroke="#f2c14e" stroke-width="0.9"/>
<path d="M-3.2 9 L-1.6 2 H1.6 L3.2 9 Z" fill="#59616b" stroke="#22262c" stroke-width="0.9" stroke-linejoin="round"/>
<g transform="rotate(12 0 0)">
<ellipse cx="0" cy="1.4" rx="12.6" ry="6.6" fill="#5f6a76" stroke="#22262c" stroke-width="1"/>
<ellipse cx="0" cy="-0.6" rx="12.6" ry="6.6" fill="url(#receiver-dish)" stroke="#22262c" stroke-width="1.1"/>
<ellipse cx="0" cy="-0.6" rx="8.8" ry="4.6" fill="none" stroke="#a3afbc" stroke-width="0.6"/>
<ellipse cx="0" cy="-0.6" rx="4.8" ry="2.5" fill="none" stroke="#a3afbc" stroke-width="0.6"/>
<path d="M-12.6 -0.6 H12.6 M0 -7.2 V6" stroke="#b6c0ca" stroke-width="0.4"/>
<circle cx="0" cy="-0.6" r="1.2" fill="#59616b" stroke="#22262c" stroke-width="0.5"/>
<path d="M-10.5 -0.6 L0 -10.5 M10.5 -0.6 L0 -10.5 M0 4.8 L0 -10.5" stroke="#2b3038" stroke-width="0.9"/>
</g>
<path d="M2 -15.5 H12 L3.2 -10.4 L1.4 -11 Z" fill="url(#receiver-beam)"/>
<path d="M7 -15.5 L2.3 -10.6" stroke="#ffc83a" stroke-width="1.8" opacity="0.8"/><path d="M7 -15.5 L2.3 -10.6" stroke="#fffbe0" stroke-width="0.8"/>
<circle cx="2.2" cy="-10.3" r="5" fill="url(#receiver-glow)"/>
<circle cx="2.2" cy="-10.3" r="1.7" fill="#ffe680" stroke="#7a5a10" stroke-width="0.6"/>
<path d="M11 -11 l0.55 1.3 l1.3 0.55 l-1.3 0.55 l-0.55 1.3 l-0.55 -1.3 l-1.3 -0.55 l1.3 -0.55 Z" fill="#fff6c8"/>
<path d="M-8 -13 l0.4 0.9 l0.9 0.4 l-0.9 0.4 l-0.4 0.9 l-0.4 -0.9 l-0.9 -0.4 l0.9 -0.4 Z" fill="#fff6c8"/>
<path d="M13 -14 l0.3 0.7 l0.7 0.3 l-0.7 0.3 l-0.3 0.7 l-0.3 -0.7 l-0.7 -0.3 l0.7 -0.3 Z" fill="#fff6c8"/>`,
  cargoplane: `<path d="M-12 -0.8 L-14 -6 H-11.5 L-9 -0.8 Z M-12 0.8 L-14 6 H-11.5 L-9 0.8 Z" fill="#c9ced6" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6.5 -2 L-7.5 -13.5 H-3.6 L-1 -2 Z M-6.5 2 L-7.5 13.5 H-3.6 L-1 2 Z" fill="#d3d8de" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-6.8 -12.6 H-4 M-6.8 12.6 H-4" stroke="#c23b2b" stroke-width="1.4"/>
<path d="M-7 -9.6 H-1.6 Q-0.6 -8.1 -1.6 -6.6 H-7 Z M-7 6.6 H-1.6 Q-0.6 8.1 -1.6 9.6 H-7 Z" fill="#59616b" stroke="#1e242c" stroke-width="0.8" stroke-linejoin="round"/>
<circle cx="-0.8" cy="-8.1" r="0.9" fill="#c23b2b"/><circle cx="-0.8" cy="8.1" r="0.9" fill="#c23b2b"/>
<path d="M12 0 C12 -2.2 10 -2.8 7 -2.8 L-12 -1.6 L-14 0 L-12 1.6 L7 2.8 C10 2.8 12 2.2 12 0 Z" fill="#eef1f3" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-11 0 H8" stroke="#c23b2b" stroke-width="1.3"/>
<path d="M8.6 -1.8 Q10.8 0 8.6 1.8" stroke="#2a6f96" stroke-width="1.3" fill="none"/>
<path d="M-3 -1.9 H6" stroke="#fff" stroke-width="0.8"/>`,
  jet: `<path d="M-10.4 -1 L-13.6 -5.6 H-11.8 L-7.6 -1 Z M-10.4 1 L-13.6 5.6 H-11.8 L-7.6 1 Z" fill="#c9d1da" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M3 -1.6 L-6.6 -13.2 H-8.6 L-4.4 -1.6 Z M3 1.6 L-6.6 13.2 H-8.6 L-4.4 1.6 Z" fill="#d3dae2" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-6.6 -13.2 H-8.8 L-9.6 -14.2 M-6.6 13.2 H-8.8 L-9.6 14.2" stroke="#1e242c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M-6.6 -13.2 H-8.8 L-9.6 -14.2 M-6.6 13.2 H-8.8 L-9.6 14.2" stroke="#2a6f96" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
<path d="M1.6 -2.6 L-5.4 -11" stroke="#eef2f6" stroke-width="0.8"/>
<rect x="-3.6" y="-7.4" width="4.4" height="2" rx="1" fill="#59616b" stroke="#1e242c" stroke-width="0.7"/><rect x="-3.6" y="5.4" width="4.4" height="2" rx="1" fill="#59616b" stroke="#1e242c" stroke-width="0.7"/><path d="M0.3 -7 V-5.8 M0.3 5.8 V7" stroke="#b9c2cc" stroke-width="0.6"/>
<path d="M14.4 0 C13.6 -1.7 11 -2 7.6 -2 L-12.2 -1.2 L-14 0 L-12.2 1.2 L7.6 2 C11 2 13.6 1.7 14.4 0 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14.4 -1 L-7.6 -0.5 Q-7 0 -7.6 0.5 L-14.4 1 Z" fill="#2a6f96" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/><path d="M-13.6 -0.3 H-8.6" stroke="#5aa0d0" stroke-width="0.6"/>
<path d="M-8 -0.9 H9" stroke="#2a6f96" stroke-width="0.6" stroke-dasharray="0.7 0.7"/>
<path d="M-11 1 L7.6 1.6 C10.4 1.6 12.6 1.3 13.6 0.7" stroke="#2a6f96" stroke-width="0.9" fill="none"/>
<path d="M11 -1.3 Q12.8 0 11 1.3" stroke="#1d3a55" stroke-width="1.2" fill="none"/>
<circle cx="-7.6" cy="-13.2" r="0.6" fill="#e04848"/><circle cx="-7.6" cy="13.2" r="0.6" fill="#3fbf5f"/>`,  // redrawn v103 (graphics review)
  bridge: `<path d="M-15 3.5 H15 V12.5 H-15 Z" fill="#3a7fc0"/><path d="M-15 3.5 H15" stroke="#2c5f94" stroke-width="0.8"/><path d="M-14 12 q1.5 -0.8 3 0 M-5 12.2 q1.5 -0.8 3 0 M2.5 12 q1.5 -0.8 3 0 M10.5 12.2 q1.5 -0.8 3 0" stroke="#8fd0ff" stroke-width="0.8" fill="none"/><path d="M-12.5 10 V7 A5.5 5.5 0 0 1 -1.5 7 V10 Z M1.5 10 V7 A5.5 5.5 0 0 1 12.5 7 V10 Z" fill="#24405c"/><path d="M-12.5 8.6 H-1.5 M1.5 8.6 H12.5" stroke="#3a7fc0" stroke-width="3.8"/><path d="M-12.5 6.8 H-1.5 M1.5 6.8 H12.5" stroke="#2c5f94" stroke-width="0.6"/><path d="M-10 8.4 q1.5 -0.8 3 0 M4 8.4 q1.5 -0.8 3 0" stroke="#8fd0ff" stroke-width="0.7" fill="none"/><path d="M-15 -4 H15 V10.5 H12.5 V7 A5.5 5.5 0 0 0 1.5 7 V10.5 H-1.5 V7 A5.5 5.5 0 0 0 -12.5 7 V10.5 H-15 Z" fill="#d2c3a4" stroke="#3e2e1e" stroke-width="1" stroke-linejoin="round"/><path d="M-15 -1 H15" stroke="#b3a281" stroke-width="0.7"/><path d="M-11 -1 V1.4 M-4 -1 V0.8 M4 -1 V0.8 M11 -1 V1.4 M-7.5 -4 V-1 M0 -4 V-1 M7.5 -4 V-1" stroke="#b3a281" stroke-width="0.6"/><path d="M-13.6 7 A6.6 6.6 0 0 1 -0.40000000000000036 7" fill="none" stroke="#3e2e1e" stroke-width="2.6"/><path d="M-13.6 7 A6.6 6.6 0 0 1 -0.40000000000000036 7" fill="none" stroke="#e3d6b8" stroke-width="1.6" stroke-dasharray="1.5 0.45"/><path d="M-7.9 -0.3 H-6.1 L-6.4 1.9 H-7.6 Z" fill="#efe6d0" stroke="#3e2e1e" stroke-width="0.6"/><path d="M0.40000000000000036 7 A6.6 6.6 0 0 1 13.6 7" fill="none" stroke="#3e2e1e" stroke-width="2.6"/><path d="M0.40000000000000036 7 A6.6 6.6 0 0 1 13.6 7" fill="none" stroke="#e3d6b8" stroke-width="1.6" stroke-dasharray="1.5 0.45"/><path d="M6.1 -0.3 H7.9 L7.6 1.9 H6.4 Z" fill="#efe6d0" stroke="#3e2e1e" stroke-width="0.6"/><path d="M-0.8 8 V10.3" stroke="#e8dcc2" stroke-width="0.7"/><path d="M14.2 -3.4 V10" stroke="#a8977a" stroke-width="1.2"/><path d="M-15 -4.6 H15" stroke="#8f8170" stroke-width="1.4"/><path d="M-15 -9 H15 V-4.4 H-15 Z" fill="#c2b49a" stroke="#3e2e1e" stroke-width="1"/><path d="M-12 -8.4 V-4.8 M-6 -8.4 V-4.8 M0 -8.4 V-4.8 M6 -8.4 V-4.8 M12 -8.4 V-4.8 M-15 -6.6 H15" stroke="#9c8d72" stroke-width="0.6"/><path d="M-15 -10.4 H15 V-8.8 H-15 Z" fill="#ece3d0" stroke="#3e2e1e" stroke-width="0.9"/>`,  // redrawn v103 (graphics review)
  lpad: `<path d="M-6 -11 H8 L15 -4 V10 L8 15 H-6 L-11 10 V-4 Z" fill="#000" opacity="0.22"/>
    <path d="M-5.5 -13 H5.5 L13 -5.5 V7.5 L5.5 13 H-5.5 L-13 7.5 V-5.5 Z" fill="#5f666d" stroke="#2b3038" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-5.5 -13 H5.5 L13 -5.5 V5.5 L5.5 11 H-5.5 L-13 5.5 V-5.5 Z" fill="#8f979e" stroke="#2b3038" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="0" cy="-1" r="9.5" fill="none" stroke="#f2c14e" stroke-width="1.6"/>
    <circle cx="0" cy="-1" r="7.6" fill="#5a6168" opacity="0.55"/>
    <circle cx="0" cy="-1" r="7.6" fill="none" stroke="#f4f6f8" stroke-width="1.4"/>
    <path d="M-3.8 -5.6 V3.6 M3.8 -5.6 V3.6 M-3.8 -1 H3.8" stroke="#f4f6f8" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="-10.4" cy="-4.6" r="1.3" fill="#ff5a4a" stroke="#5a1410" stroke-width="0.5"/><circle cx="10.4" cy="-4.6" r="1.3" fill="#ff5a4a" stroke="#5a1410" stroke-width="0.5"/>
    <circle cx="-10.4" cy="4.6" r="1.3" fill="#7be08a" stroke="#1d4a26" stroke-width="0.5"/><circle cx="10.4" cy="4.6" r="1.3" fill="#7be08a" stroke="#1d4a26" stroke-width="0.5"/>
    <path d="M-5 12 V10.6 M0 12 V10.6 M5 12 V10.6" stroke="#2b3038" stroke-width="0.7"/>`,
  shuttle: `<path d="M1.4 -12.4 C4 -10.4 5 -7 5 -2 L7.4 3 L13.8 10 L13.6 13.2 H-10.8 L-11 10 L-4.6 3 L-2.2 -2 C-2.2 -7 -1.2 -10.4 1.4 -12.4 Z" fill="#000" opacity="0.18"/>
<path d="M-3.4 -3.4 L-5.6 2.2 L-12.6 9.6 L-12.6 12 H12.6 L12.6 9.6 L5.6 2.2 L3.4 -3.4 Z" fill="#eef1f4" stroke="#1e242c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-3.4 -3.4 L-5.6 2.2 L-12.6 9.6 L-12.6 11 L-11.4 10.4 L-4.8 3.4 L-3.2 -0.6 Z M3.4 -3.4 L5.6 2.2 L12.6 9.6 L12.6 11 L11.4 10.4 L4.8 3.4 L3.2 -0.6 Z" fill="#2b3038"/>
<path d="M-12.6 11.2 H12.6" stroke="#aab3bc" stroke-width="1.2"/>
<path d="M-6.4 5 L-10.6 9.4" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round"/>
<path d="M0 -14 C2.4 -12.2 3.6 -9 3.6 -4.5 V12 H-3.6 V-4.5 C-3.6 -9 -2.4 -12.2 0 -14 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-2.3 -3.6 H2.3 V9.2 H-2.3 Z" fill="#dde2e7"/>
<path d="M0 -3.6 V9.2" stroke="#8d97a1" stroke-width="0.6"/>
<path d="M-2 -9.4 Q0 -10.8 2 -9.4 L1.7 -7.6 Q0 -8.4 -1.7 -7.6 Z" fill="#1d2630" stroke="#1e242c" stroke-width="0.5" stroke-linejoin="round"/>
<path d="M-2.6 -6 C-2.6 -9 -1.9 -11 -0.7 -12.2" stroke="#ffffff" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<ellipse cx="-3.1" cy="9.9" rx="1.5" ry="2.6" fill="#e3e8ec" stroke="#1e242c" stroke-width="0.7"/><ellipse cx="3.1" cy="9.9" rx="1.5" ry="2.6" fill="#e3e8ec" stroke="#1e242c" stroke-width="0.7"/>
<path d="M-3.6 9 Q-3.4 8 -2.8 7.7" stroke="#fff" stroke-width="0.6" fill="none" stroke-linecap="round"/>
<path d="M-1 12 L0 3 L1 12 Z" fill="#b9c1c9" stroke="#1e242c" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-0.2 5.5 V11" stroke="#ffffff" stroke-width="0.55" stroke-linecap="round"/>
<g stroke="#1e242c" stroke-width="0.8" stroke-linejoin="round" fill="#5a626c">
<path d="M-3.8 12 L-4.6 14.4 H-1.6 L-2.1 12 Z"/>
<path d="M3.8 12 L4.6 14.4 H1.6 L2.1 12 Z"/>
<path d="M-0.9 12.2 L-1.5 14.6 H1.5 L0.9 12.2 Z"/></g>
<path d="M-4.3 14 H-1.9 M1.9 14 H4.3 M-1.2 14.2 H1.2" stroke="#c4ccd4" stroke-width="0.7" stroke-linecap="round"/>`,  // redrawn v103 (graphics review)
  // little people at work: a builder (hard hat, hammer), a lumberjack (axe), a miner (pick), a farmer (scythe)
  builder: `<ellipse cx="1" cy="12.6" rx="7" ry="1.8" fill="#000" opacity="0.22"/>

<path d="M-4 4 V11.5 H-0.6 V6 H0.6 V11.5 H4 V4 Z" fill="#3a4a63" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.6 11 H-0.3 V12.6 H-4.6 Z M0.3 11 H4.6 V12.6 H0.3 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-5 5 V-0.5 Q-5 -3.4 -2 -3.4 H2 Q5 -3.4 5 -0.5 V5 Z" fill="#e07a2e" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5 1.4 H5" stroke="#f4f6f8" stroke-width="1.2"/><path d="M-1.6 -3.4 V5 M1.6 -3.4 V5" stroke="#f2c14e" stroke-width="0.9"/>
<path d="M-4.6 -1.6 L-6.4 4.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M-4.6 -1.6 L-6.4 4.4" stroke="#e07a2e" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-6.4" cy="5" r="1.2" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0" cy="-7.2" r="3.6" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="1.4" cy="-7.2" r="0.55" fill="#1e1610"/>
<path d="M-4.4 -8 C-4.4 -12 4.4 -12 4.4 -8 Z" fill="#f2c14e" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/><path d="M-5.4 -8 H5.6" stroke="#1e1610" stroke-width="1.8" stroke-linecap="round"/><path d="M-5.2 -8 H5.4" stroke="#f2c14e" stroke-width="0.8" stroke-linecap="round"/><path d="M-2.4 -10.4 Q-1 -11.4 0.6 -11.2" stroke="#fff2b0" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M4.4 -1.6 L7 1.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M4.4 -1.6 L7 1.4" stroke="#e07a2e" stroke-width="1.4" stroke-linecap="round"/>
<path d="M7.2 1.6 L10 -6" stroke="#1e1610" stroke-width="2" stroke-linecap="round"/><path d="M7.2 1.6 L10 -6" stroke="#a0683e" stroke-width="0.9" stroke-linecap="round"/><path d="M7.6 -7.6 L12.6 -5.8 L12 -4.2 L7 -6 Z" fill="#9aa1a8" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/><circle cx="7.2" cy="1.6" r="1.3" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>`,
  lumberjack: `<ellipse cx="1" cy="12.6" rx="7" ry="1.8" fill="#000" opacity="0.22"/>

<path d="M-4 4 V11.5 H-0.6 V6 H0.6 V11.5 H4 V4 Z" fill="#3a4a63" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.6 11 H-0.3 V12.6 H-4.6 Z M0.3 11 H4.6 V12.6 H0.3 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-5 5 V-0.5 Q-5 -3.4 -2 -3.4 H2 Q5 -3.4 5 -0.5 V5 Z" fill="#c0392b" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5 -0.6 H5 M-5 2.4 H5 M-2 -3.4 V5 M2 -3.4 V5" stroke="#2b1a18" stroke-width="1"/>
<path d="M-4.6 -1.6 L-6.4 4.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M-4.6 -1.6 L-6.4 4.4" stroke="#c0392b" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-6.4" cy="5" r="1.2" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0" cy="-7.2" r="3.6" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="1.4" cy="-7.2" r="0.55" fill="#1e1610"/>
<path d="M-3.8 -8.2 C-3.8 -12.4 3.8 -12.4 3.8 -8.2 Z" fill="#b8432f" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/><path d="M-4 -8.4 H4" stroke="#7d2219" stroke-width="1.2"/><circle cx="0" cy="-11.8" r="1.1" fill="#f4f6f8" stroke="#1e1610" stroke-width="0.6"/><path d="M-3.2 -5.6 Q0 -2.6 3.2 -5.6 Q3 -3.2 0 -3.2 Q-3 -3.2 -3.2 -5.6 Z" fill="#7a4a26"/>
<path d="M4.4 -1.6 L7 1.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M4.4 -1.6 L7 1.4" stroke="#c0392b" stroke-width="1.4" stroke-linecap="round"/>
<path d="M7.2 1.6 L11 -9" stroke="#1e1610" stroke-width="2" stroke-linecap="round"/><path d="M7.2 1.6 L11 -9" stroke="#c08a52" stroke-width="0.9" stroke-linecap="round"/><path d="M9.6 -8.2 Q13.6 -9 14 -5 L10.6 -5.6 Z" fill="#c9d0d8" stroke="#1e1610" stroke-width="0.9" stroke-linejoin="round"/><path d="M13.3 -7 L14 -5" stroke="#fff" stroke-width="0.7"/><circle cx="7.2" cy="1.6" r="1.3" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>`,
  miner: `<ellipse cx="1" cy="12.6" rx="7" ry="1.8" fill="#000" opacity="0.22"/>

<path d="M-4 4 V11.5 H-0.6 V6 H0.6 V11.5 H4 V4 Z" fill="#2f4a6b" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.6 11 H-0.3 V12.6 H-4.6 Z M0.3 11 H4.6 V12.6 H0.3 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-5 5 V-0.5 Q-5 -3.4 -2 -3.4 H2 Q5 -3.4 5 -0.5 V5 Z" fill="#5b8fbf" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-3 -3.4 V5 M3 -3.4 V5" stroke="#2f4a6b" stroke-width="1.2"/><rect x="-1.8" y="0" width="3.6" height="3" fill="#2f4a6b"/>
<path d="M-4.6 -1.6 L-6.4 4.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M-4.6 -1.6 L-6.4 4.4" stroke="#5b8fbf" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-6.4" cy="5" r="1.2" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0" cy="-7.2" r="3.6" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="1.4" cy="-7.2" r="0.55" fill="#1e1610"/>
<path d="M-4.4 -8 C-4.4 -12.2 4.4 -12.2 4.4 -8 Z" fill="#6b737c" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/><path d="M-5 -8 H5.4" stroke="#1e1610" stroke-width="1.6" stroke-linecap="round"/><path d="M4.8 -11.8 L13 -13.8 L13 -6.8 Z" fill="#ffe680" opacity="0.4"/><circle cx="3.4" cy="-10" r="1.6" fill="#ffe066" stroke="#1e1610" stroke-width="0.7"/><circle cx="-0.4" cy="-6.6" r="0.6" fill="#3a3a3a" opacity="0.5"/>
<path d="M4.4 -1.6 L7 1.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M4.4 -1.6 L7 1.4" stroke="#5b8fbf" stroke-width="1.4" stroke-linecap="round"/>
<path d="M7.2 1.6 L10.6 -7.5" stroke="#1e1610" stroke-width="2" stroke-linecap="round"/><path d="M7.2 1.6 L10.6 -7.5" stroke="#a0683e" stroke-width="0.9" stroke-linecap="round"/><path d="M5.6 -7.4 Q10.6 -11 14.6 -6 Q10.6 -8.6 5.6 -7.4 Z" fill="#9aa1a8" stroke="#1e1610" stroke-width="0.9" stroke-linejoin="round"/><circle cx="7.2" cy="1.6" r="1.3" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>`,
  farmer: `<ellipse cx="1" cy="12.6" rx="7" ry="1.8" fill="#000" opacity="0.22"/>

<path d="M-4 4 V11.5 H-0.6 V6 H0.6 V11.5 H4 V4 Z" fill="#6b4222" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.6 11 H-0.3 V12.6 H-4.6 Z M0.3 11 H4.6 V12.6 H0.3 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-5 5 V-0.5 Q-5 -3.4 -2 -3.4 H2 Q5 -3.4 5 -0.5 V5 Z" fill="#4f8f3f" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-3 -3.4 L-2 5 M3 -3.4 L2 5" stroke="#6b4222" stroke-width="1.1"/>
<path d="M-4.6 -1.6 L-6.4 4.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M-4.6 -1.6 L-6.4 4.4" stroke="#4f8f3f" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-6.4" cy="5" r="1.2" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0" cy="-7.2" r="3.6" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="1.4" cy="-7.2" r="0.55" fill="#1e1610"/>
<path d="M-3.4 -8.6 C-3.2 -12 3.2 -12 3.4 -8.6 Z" fill="#e8c652" stroke="#1e1610" stroke-width="0.9" stroke-linejoin="round"/><path d="M-7 -8.4 Q0 -10.4 7 -8.4 Q0 -6.6 -7 -8.4 Z" fill="#f0d36a" stroke="#1e1610" stroke-width="0.9" stroke-linejoin="round"/><path d="M-3.2 -9.2 H3.2" stroke="#c23b2b" stroke-width="1"/>
<path d="M4.4 -1.6 L7 1.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M4.4 -1.6 L7 1.4" stroke="#4f8f3f" stroke-width="1.4" stroke-linecap="round"/>
<path d="M7.2 1.6 L10.4 -6.6 M7.2 1.6 L6.2 4.2" stroke="#1e1610" stroke-width="2" stroke-linecap="round"/><path d="M7.2 1.6 L10.4 -6.6 M7.2 1.6 L6.2 4.2" stroke="#c08a52" stroke-width="0.9" stroke-linecap="round"/><path d="M8.6 -6.4 L10 -12 M10.4 -6.6 L12 -11.6 M12.2 -6 L14 -10.6 M8.6 -6.4 L12.6 -5.4" stroke="#59616b" stroke-width="1.1" stroke-linecap="round" fill="none"/><circle cx="7.2" cy="1.6" r="1.3" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>`,
});
// new sprites from the art pass (the computer levels between the first and the AI)
Object.assign(SHAPES, {
  computer2: `<rect x="-11" y="-9" width="25" height="23" rx="1" fill="#000" opacity="0.24"/>
    <path d="M-13 1 L-10.5 -3 H13 V1 Z" fill="#4f6273" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
    <rect x="-13" y="1" width="26" height="11" rx="1" fill="#2c3a48" stroke="#141a22" stroke-width="1.1"/>
    <path d="M-11.5 2.5 V10.5 M-9 2.5 V10.5 M-6.5 2.5 V10.5 M6.5 2.5 V10.5 M9 2.5 V10.5 M11.5 2.5 V10.5" stroke="#18212b" stroke-width="1.6"/>
    <path d="M-12 4 H-10.6 M-9.5 6 H-8 M-12 8 H-10.6 M-7 4.5 H-5.6 M-7 9 H-5.6 M6 4 H7.4 M8.5 7 H10 M11 4.5 H12.4 M6 9 H7.4 M11 9 H12.4" stroke="#7bd389" stroke-width="1.1"/>
    <path d="M-9.5 3 H-8 M-12 10 H-10.6 M-7 6.8 H-5.6 M8.5 3 H10 M6 6.5 H7.4 M11 6.8 H12.4" stroke="#5fd8f0" stroke-width="1.1"/>
    <path d="M-8 -3 L-6 -7 H8 V-3 Z" fill="#7d93a6" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
    <rect x="-8" y="-3" width="16" height="15" rx="0.8" fill="#4a5f72" stroke="#141a22" stroke-width="1.1"/>
    <rect x="-6.5" y="-1.5" width="13" height="6.5" rx="0.6" fill="#0f1a24" stroke="#141a22" stroke-width="0.7"/>
    <path d="M-5 0.3 H2 M-5 2.2 H4.5 M-5 4 H0" stroke="#5fd8f0" stroke-width="0.9"/>
    <path d="M-6 7 H-4.6 M-3.4 7 H-2 M-0.8 7 H0.6 M1.8 7 H3.2 M4.4 7 H5.8 M-6 9.5 H-4.6 M-3.4 9.5 H-2 M-0.8 9.5 H0.6 M1.8 9.5 H3.2 M4.4 9.5 H5.8" stroke="#f2c14e" stroke-width="1.1"/>
    <path d="M-4.5 -7 V-12 M4.5 -7 V-13.5" stroke="#141a22" stroke-width="0.9"/>
    <circle cx="-4.5" cy="-12.4" r="1.1" fill="#d64045"/><circle cx="4.5" cy="-13.8" r="1.1" fill="#5fd8f0"/>
    <path d="M-1.5 -7.2 A3 3 0 0 1 1.5 -10 L2.6 -8.8 Z" fill="#e6e9ec" stroke="#141a22" stroke-width="0.6"/>`,
  computer3: `<defs><radialGradient id="computer3-glow"><stop offset="0" stop-color="#b59cff" stop-opacity="0.85"/><stop offset="0.55" stop-color="#7a5cff" stop-opacity="0.45"/><stop offset="1" stop-color="#5a3cff" stop-opacity="0"/></radialGradient>
    <linearGradient id="computer3-cyl" x1="0" x2="1"><stop offset="0" stop-color="#8f90c8"/><stop offset="0.35" stop-color="#eef2ff"/><stop offset="0.7" stop-color="#bcb8ee"/><stop offset="1" stop-color="#6e6aa8"/></linearGradient></defs>
    <circle cx="0" cy="-3" r="14" fill="url(#computer3-glow)"/>
    <rect x="-11" y="2" width="25" height="12" rx="1" fill="#000" opacity="0.24"/>
    <path d="M-13 4 L-11 1 H11 L13 4 Z" fill="#59647e" stroke="#12141f" stroke-width="1" stroke-linejoin="round"/>
    <rect x="-13" y="4" width="26" height="8" rx="1" fill="#2e3348" stroke="#12141f" stroke-width="1.1"/>
    <path d="M-12 6 H-9.5 M-12 8.5 H-9.5 M-12 11 H-9.5 M9.5 6 H12 M9.5 8.5 H12 M9.5 11 H12" stroke="#a98bff" stroke-width="1.1"/>
    <path d="M-8.6 7 H-7 M7 7 H8.6 M-8.6 9.6 H-7 M7 9.6 H8.6" stroke="#5fd8f0" stroke-width="1"/>
    <path d="M-6.5 -8.5 V7 A6.5 2.4 0 0 0 6.5 7 V-8.5 Z" fill="url(#computer3-cyl)" stroke="#1d2036" stroke-width="1.1"/>
    <ellipse cx="0" cy="-8.5" rx="6.5" ry="2.4" fill="#e4e9fb" stroke="#1d2036" stroke-width="1.1"/>
    <ellipse cx="0" cy="-8.5" rx="3" ry="1.1" fill="#b8a4ff" stroke="#4a3a9a" stroke-width="0.5"/>
    <path d="M-6.5 -4 A6.5 2.4 0 0 0 6.5 -4 M-6.5 2 A6.5 2.4 0 0 0 6.5 2" stroke="#7a56ff" stroke-width="2.1" fill="none"/>
    <path d="M-6.5 -4 A6.5 2.4 0 0 0 6.5 -4 M-6.5 2 A6.5 2.4 0 0 0 6.5 2" stroke="#e6dcff" stroke-width="0.5" fill="none"/>
    <path d="M-2.2 -2 H2.2 V0.4 H-2.2 Z" fill="#6a4cff" stroke="#2a1d6a" stroke-width="0.6"/><path d="M-1.4 -0.8 H1.4" stroke="#f3eeff" stroke-width="0.9"/><path d="M-2.2 4.4 H2.2 V6.2 H-2.2 Z" fill="#6a4cff" stroke="#2a1d6a" stroke-width="0.5"/>
    <path d="M-4.6 -7.4 V5.6" stroke="#fff" stroke-width="0.8" opacity="0.75"/>
    <circle cx="-8.5" cy="1" r="1.1" fill="#eef4ff" opacity="0.8"/><circle cx="8.6" cy="0" r="0.9" fill="#eef4ff" opacity="0.8"/><circle cx="-9.6" cy="-1.4" r="0.7" fill="#eef4ff" opacity="0.7"/>`,
});
// ---------- airless worlds: haulers in space gear ----------
// People and animals wear little glass helmets (carts get metal wheels); trucks become space buggies. Same stats.
// The look is swapped when a hauler stops in a settlement (like an upgrade), so it changes back after terraforming.
{
  const helmet = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfeeff" fill-opacity="0.38" stroke="#f2fbff" stroke-width="0.85"/>` +
    `<path d="M${(x - r * 0.62).toFixed(2)} ${(y - r * 0.2).toFixed(2)} A${(r * 0.7).toFixed(2)} ${(r * 0.7).toFixed(2)} 0 0 1 ${(x - r * 0.05).toFixed(2)} ${(y - r * 0.7).toFixed(2)}" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  const tank = (x, y) => `<rect x="${x}" y="${y}" width="2.2" height="4.4" rx="1" fill="#e4e9ee" stroke="#2a1a0e" stroke-width="0.55"/><path d="M${x + 0.5} ${y + 1.2} H${x + 1.7}" stroke="#e0452f" stroke-width="0.6"/>`;
  const metal = s => s.replace(/#6b4222/g, '#8a949e').replace(/#3d2a1c/g, '#5b646e');
  SHAPES.sp_porter = SHAPES.porter + tank(4.4, -3.6) + helmet(3.3, -4.9, 3.7);
  SHAPES.sp_horse = SHAPES.horse + helmet(10.5, -6.7, 4.3);   // v103: placed on the redrawn horse's head
  // a space buggy: a low open chassis on big wire-mesh wheels, a cargo pod behind, a driver under a glass dome
  const wheel = (cx, glow) => `<circle cx="${cx}" cy="6.3" r="3.5" fill="#262b32" stroke="#141a20" stroke-width="0.9"/><circle cx="${cx}" cy="6.3" r="2.6" fill="none" stroke="#aeb7c0" stroke-width="0.7" stroke-dasharray="0.9 0.7"/><circle cx="${cx}" cy="6.3" r="1.1" fill="${glow}"/>`;
  const buggy = ({ pod, podLine, accent, glow, roof, driver }) => `<ellipse cx="0" cy="10.4" rx="14.4" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-11.5 -9.6 V-13 M-11.5 -13 Q-13.8 -13.6 -14 -11.2 Q-12 -12.4 -9.4 -11.6" stroke="#c6ced6" stroke-width="0.8" fill="none" stroke-linecap="round"/>
<rect x="-13.6" y="-9.6" width="15" height="9.6" rx="2.6" fill="${pod}" stroke="#1c2230" stroke-width="1.05"/>
<path d="M-13.2 -5.2 H1" stroke="${podLine}" stroke-width="1.6"/><path d="M-12 -8.4 H-3" stroke="#fff" stroke-width="0.8" stroke-linecap="round" opacity="0.8"/>
${roof || ''}
<path d="M-14.4 0.2 H14.2 L13.4 2.6 H-14 Z" fill="#59626c" stroke="#1c2230" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-14 1.4 H13.6" stroke="${accent}" stroke-width="0.8"/>
${driver}
<path d="M-13.4 3.6 Q-9.5 -0.8 -5.6 3.6 M-5.2 3.6 Q-1.4 -0.8 2.4 3.6 M4.6 3.6 Q8.5 -0.8 12.4 3.6" stroke="#2b333b" stroke-width="1.1" fill="none"/>
${wheel(-9.5, glow)}${wheel(-1.4, glow)}${wheel(8.5, glow)}`;
  const seat = (suit) => `<path d="M4.2 0.2 V-3.4 H7 V0.2" fill="#3a4450" stroke="#1c2230" stroke-width="0.8"/>
<circle cx="8.4" cy="-4.6" r="1.9" fill="${suit}" stroke="#1c2230" stroke-width="0.7"/><path d="M6.6 -2.8 Q8.4 -1.4 10.4 -2.6 L10.2 0.2 H6.6 Z" fill="${suit}" stroke="#1c2230" stroke-width="0.7"/>
<path d="M3.4 0.2 V-5.4 Q8.4 -11.2 13.4 -4.6 V0.2" fill="#cfeeff" fill-opacity="0.28" stroke="#eaf6ff" stroke-width="0.8"/><path d="M5 -6.2 Q7 -8.6 9.6 -8.4" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
  // v103 (graphics review, owner's picks): handcart, carriage, caravan and the two trucks have their own drawings
  SHAPES.sp_handcart = `<ellipse cx="-0.5" cy="10" rx="12.5" ry="2" fill="#000" opacity="0.22"/>
<path d="M-11.6 1.4 L-12.2 8.4" stroke="#2a1a0e" stroke-width="2.2" stroke-linecap="round"/><path d="M-11.6 1.4 L-12.2 8.2" stroke="#9aa4ae" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-13.4 8.6 H-11" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M7.4 2.4 L4.8 8.4 M9.2 2.4 L11.4 8.4" stroke="#2a1a0e" stroke-width="3.2" stroke-linecap="round"/>
<path d="M7.4 2.4 L4.8 8.4 M9.2 2.4 L11.4 8.4" stroke="#e4e8ec" stroke-width="1.8" stroke-linecap="round"/>
<path d="M3.2 9 H5.8 M10.8 9 H13.4" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M3.4 8.8 H5.6 M11 8.8 H13.2" stroke="#59626c" stroke-width="1" stroke-linecap="round"/>
<g transform="rotate(16 8.4 2.6)">
<rect x="3.4" y="-3.4" width="3" height="5" rx="0.8" fill="#9aa4ae" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M5.7 3.2 L6.3 -2.6 Q8.6 -4.5 10.9 -2.6 L11.1 3.2 Z" fill="#e9edf0" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M9.6 -3 Q10.6 -1.6 10.8 3" stroke="#b9c2cb" stroke-width="1" fill="none"/>
<path d="M5.85 1.3 H11" stroke="#e07b39" stroke-width="1.3"/>
<circle cx="8.8" cy="-5.6" r="3.1" fill="#f2f4f6" stroke="#2a1a0e" stroke-width="1"/>
<path d="M8.6 -7.3 H10.4 Q11.8 -7.3 11.8 -5.6 Q11.8 -3.9 10.4 -3.9 H8.6 Q7.6 -5.6 8.6 -7.3 Z" fill="#26476b" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M9.5 -6.6 Q10.8 -6.7 11.2 -5.6" stroke="#f0c050" stroke-width="0.7" fill="none" stroke-linecap="round"/>
<path d="M6.6 -7.2 Q7.6 -8.3 9 -8.3" stroke="#fff" stroke-width="0.8" fill="none" stroke-linecap="round"/>
</g>
<path d="M-7.6 -9.6 V-13" stroke="#2a1a0e" stroke-width="1.3" stroke-linecap="round"/><path d="M-7.6 -9.6 V-12.8" stroke="#c6ced6" stroke-width="0.5" stroke-linecap="round"/>
<circle cx="-7.6" cy="-13.2" r="0.9" fill="#e0452f" stroke="#2a1a0e" stroke-width="0.6"/>
<rect x="-11.4" y="-9.8" width="7.6" height="7.8" rx="1.2" fill="#e9edf1" stroke="#2a1a0e" stroke-width="0.95"/>
<path d="M-11.4 -6.6 H-3.8" stroke="#e07b39" stroke-width="1.6"/>
<path d="M-10.2 -8.6 H-6.4" stroke="#fff" stroke-width="0.8" stroke-linecap="round"/>
<path d="M-11.4 -4.2 H-3.8" stroke="#aab4be" stroke-width="0.7"/>
<rect x="-3.4" y="-8.4" width="4.4" height="6.4" rx="2.2" fill="#8d979f" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-2.4 -6.6 V-3.6" stroke="#c6ced6" stroke-width="0.8" stroke-linecap="round"/>
<rect x="-2.2" y="-9.6" width="2" height="1.4" fill="#59626c" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-13 -2.2 H2 V1.6 H-13 Z" fill="#9aa4ae" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12.4 -1.3 H1.4" stroke="#d6dde3" stroke-width="0.8"/>
<path d="M-13 0.6 H2" stroke="#e07b39" stroke-width="0.8"/>
<path d="M1 -0.6 L9 0.6" stroke="#2a1a0e" stroke-width="1.8" stroke-linecap="round"/><path d="M1 -0.6 L9 0.6" stroke="#c6ced6" stroke-width="0.7" stroke-linecap="round"/>
<path d="M9.8 -2 L8.8 0.6" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/><path d="M9.8 -2 L8.8 0.6" stroke="#e4e8ec" stroke-width="1.3" stroke-linecap="round"/>
<circle cx="8.8" cy="0.6" r="1" fill="#59626c" stroke="#2a1a0e" stroke-width="0.7"/>
<circle cx="-4.8" cy="5.2" r="4.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-4.8" cy="5.2" r="3.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-4.8" cy="5.2" r="1.98" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-4.8" cy="5.2" r="0.77" fill="#d6dce2"/>`;
  SHAPES.sp_carriage = `<ellipse cx="0" cy="10.2" rx="13.8" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-2 1.6 H2.4" stroke="#2a1a0e" stroke-width="1.8" stroke-linecap="round"/><path d="M-2 1.6 H2.4" stroke="#9aa4ae" stroke-width="0.7" stroke-linecap="round"/>
<g transform="translate(5 2.6) scale(0.66)">
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#2a1a0e" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#4a545e" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#2a1a0e" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#9aa4ae" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="-5.6" cy="5.2" r="1" fill="#e8a93a" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="3.4" cy="5.2" r="1" fill="#e8a93a" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-8.6 9.3 H-6.2 M0.4 9.3 H2.8" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M5.2 -1.6 L8.6 -6" stroke="#2a1a0e" stroke-width="3" stroke-linecap="round"/><path d="M5.2 -1.6 L8.6 -6" stroke="#59626c" stroke-width="1.5" stroke-linecap="round"/>
<path d="M-8.6 -1 Q-8.6 -3.4 -6.2 -3.4 H5 Q7.6 -3.4 7.6 -0.8 Q7.6 2.6 4.6 2.6 H-6 Q-8.6 2.6 -8.6 -1 Z" fill="#e8a93a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.4 0.8 H7.4" stroke="#b07a22" stroke-width="1"/>
<path d="M-1.6 -3.2 V2.5" stroke="#b07a22" stroke-width="0.7"/>
<path d="M6.8 -9.4 H11.2 Q13.2 -9.4 13.2 -7.4 V-6.4 Q13.2 -4.6 11.2 -4.6 H7.6 Q6.4 -4.6 6.4 -5.8 V-8.6 Q6.4 -9.4 6.8 -9.4 Z" fill="#e8a93a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M9 -8.2 H12.6 V-6.4 H9 Z" fill="#26313c" stroke="#2a1a0e" stroke-width="0.5"/>
<circle cx="11.4" cy="-7.3" r="0.65" fill="#5ff0e0"/>
<path d="M7.2 -8.6 H8.6" stroke="#ffd27a" stroke-width="0.8" stroke-linecap="round"/>
</g>
<rect x="-10.4" y="-12" width="4.6" height="2.6" rx="1.3" fill="#8d979f" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-3.8 -9.6 V-13" stroke="#2a1a0e" stroke-width="1.2" stroke-linecap="round"/><circle cx="-3.8" cy="-13.2" r="0.85" fill="#e0452f" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-13.6 2.6 V-5.2 Q-13.6 -9.8 -8.6 -9.8 H-5 Q-1.4 -9.8 -1.4 -5.6 V2.6 Z" fill="#2f6f4f" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-12.3 -4.6 Q-12.3 -8.4 -8.6 -8.5 H-6" stroke="#5aa07a" stroke-width="1" fill="none" stroke-linecap="round"/>
<path d="M-13.6 -0.4 H-1.4" stroke="#e0bc4e" stroke-width="1.2"/>
<circle cx="-7.4" cy="-4.8" r="2.9" fill="#e9edf1" stroke="#2a1a0e" stroke-width="0.9"/>
<circle cx="-7.4" cy="-4.8" r="1.9" fill="#8fd0f0" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-8.5 -5.4 Q-8.1 -6.3 -7.2 -6.4" stroke="#fff" stroke-width="0.7" fill="none" stroke-linecap="round"/>
<path d="M-13.6 1.4 H-1.4" stroke="#1d4a33" stroke-width="0.8"/>
<circle cx="-10.2" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-10.2" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-10.2" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-10.2" cy="6.4" r="0.59" fill="#d6dce2"/>
<circle cx="-3.8" cy="6.8" r="2.9" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-3.8" cy="6.8" r="2.05" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-3.8" cy="6.8" r="1.33" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-3.8" cy="6.8" r="0.52" fill="#d6dce2"/>`;
  SHAPES.sp_caravan = `<ellipse cx="0" cy="10.4" rx="14" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-0.5 1.8 H4.6" stroke="#2a1a0e" stroke-width="1.8" stroke-linecap="round"/><path d="M-0.5 1.8 H4.6" stroke="#9aa4ae" stroke-width="0.7" stroke-linecap="round"/>
<g transform="translate(7.2 1.6) scale(0.52)">
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#2a1a0e" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#4a545e" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#2a1a0e" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#6b7580" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="-5.6" cy="5.2" r="1" fill="#c98a2a" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="3.4" cy="5.2" r="1" fill="#c98a2a" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-8.6 9.3 H-6.2 M0.4 9.3 H2.8" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M5.2 -1.6 L8.6 -6" stroke="#2a1a0e" stroke-width="3" stroke-linecap="round"/><path d="M5.2 -1.6 L8.6 -6" stroke="#59626c" stroke-width="1.5" stroke-linecap="round"/>
<path d="M-8.6 -1 Q-8.6 -3.4 -6.2 -3.4 H5 Q7.6 -3.4 7.6 -0.8 Q7.6 2.6 4.6 2.6 H-6 Q-8.6 2.6 -8.6 -1 Z" fill="#c98a2a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.4 0.8 H7.4" stroke="#b07a22" stroke-width="1"/>
<path d="M-1.6 -3.2 V2.5" stroke="#b07a22" stroke-width="0.7"/>
<path d="M6.8 -9.4 H11.2 Q13.2 -9.4 13.2 -7.4 V-6.4 Q13.2 -4.6 11.2 -4.6 H7.6 Q6.4 -4.6 6.4 -5.8 V-8.6 Q6.4 -9.4 6.8 -9.4 Z" fill="#c98a2a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M9 -8.2 H12.6 V-6.4 H9 Z" fill="#26313c" stroke="#2a1a0e" stroke-width="0.5"/>
<circle cx="11.4" cy="-7.3" r="0.65" fill="#5ff0e0"/>
<path d="M7.2 -8.6 H8.6" stroke="#ffd27a" stroke-width="0.8" stroke-linecap="round"/>
</g>
<g transform="translate(4.6 3.1) scale(0.55)">
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#2a1a0e" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-4.6 1.6 L-3.2 5.2 L-5 9 M4.4 1.6 L5.8 5.2 L4 9" stroke="#4a545e" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#2a1a0e" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M-7 1.6 L-5.6 5.2 L-7.4 9 M2 1.6 L3.4 5.2 L1.6 9" stroke="#9aa4ae" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="-5.6" cy="5.2" r="1" fill="#e8a93a" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="3.4" cy="5.2" r="1" fill="#e8a93a" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-8.6 9.3 H-6.2 M0.4 9.3 H2.8" stroke="#2a1a0e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M5.2 -1.6 L8.6 -6" stroke="#2a1a0e" stroke-width="3" stroke-linecap="round"/><path d="M5.2 -1.6 L8.6 -6" stroke="#59626c" stroke-width="1.5" stroke-linecap="round"/>
<path d="M-8.6 -1 Q-8.6 -3.4 -6.2 -3.4 H5 Q7.6 -3.4 7.6 -0.8 Q7.6 2.6 4.6 2.6 H-6 Q-8.6 2.6 -8.6 -1 Z" fill="#e8a93a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-8.4 0.8 H7.4" stroke="#b07a22" stroke-width="1"/>
<path d="M-1.6 -3.2 V2.5" stroke="#b07a22" stroke-width="0.7"/>
<path d="M6.8 -9.4 H11.2 Q13.2 -9.4 13.2 -7.4 V-6.4 Q13.2 -4.6 11.2 -4.6 H7.6 Q6.4 -4.6 6.4 -5.8 V-8.6 Q6.4 -9.4 6.8 -9.4 Z" fill="#e8a93a" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M9 -8.2 H12.6 V-6.4 H9 Z" fill="#26313c" stroke="#2a1a0e" stroke-width="0.5"/>
<circle cx="11.4" cy="-7.3" r="0.65" fill="#5ff0e0"/>
<path d="M7.2 -8.6 H8.6" stroke="#ffd27a" stroke-width="0.8" stroke-linecap="round"/>
</g>
<g transform="translate(-1.5 0) scale(0.9 1)"><path d="M-6.5 -12.4 V-13.6" stroke="#2a1a0e" stroke-width="1.2" stroke-linecap="round"/><circle cx="-6.5" cy="-13.6" r="0.8" fill="#e0452f" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-14 -1.5 C-14.5 -10 -12 -12.6 -6.5 -12.6 C-1 -12.6 1.5 -10 1 -1.5 Z" fill="#eef2f5" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-10 -12.1 C-11 -8 -11 -4 -10.6 -1.5 M-6.5 -12.6 V-1.5 M-3 -12.1 C-2 -8 -2 -4 -2.4 -1.5" stroke="#aab4be" stroke-width="1" fill="none"/>
<path d="M-14 -4.2 C-9 -3.4 -4 -3.4 1.1 -4.2" stroke="#e07b39" stroke-width="1.4" fill="none"/>
<path d="M-12.6 -6.4 C-12.7 -9.6 -11.4 -11.3 -9 -11.7" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<circle cx="-4.6" cy="-8.4" r="1.5" fill="#8fd0f0" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M-15 -2 H2 L1 3.6 H-14 Z" fill="#59626c" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-14.4 -1.1 H1.4" stroke="#8d979f" stroke-width="0.7"/>
<rect x="-12.8" y="-0.5" width="3.2" height="2.7" rx="0.4" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.6"/>
<rect x="-8.4" y="-0.5" width="3.2" height="2.7" rx="0.4" fill="#c23b2b" stroke="#2a1a0e" stroke-width="0.6"/>
<rect x="-4" y="-0.5" width="3.2" height="2.7" rx="0.4" fill="#3b6fc4" stroke="#2a1a0e" stroke-width="0.6"/>
<circle cx="-11.0" cy="6.5" r="3.6" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-11.0" cy="6.5" r="2.75" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-11.0" cy="6.5" r="1.66" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-11.0" cy="6.5" r="0.65" fill="#d6dce2"/>
<circle cx="-2.4" cy="6.8" r="3.2" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-2.4" cy="6.8" r="2.35" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-2.4" cy="6.8" r="1.47" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-2.4" cy="6.8" r="0.58" fill="#d6dce2"/>
</g>`;
  SHAPES.sp_truck = `<ellipse cx="0" cy="10.4" rx="14.4" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M5.6 -8.4 V-11.6" stroke="#2a1a0e" stroke-width="1.3" stroke-linecap="round"/><path d="M5.6 -8.6 V-11.4" stroke="#c6ced6" stroke-width="0.5"/>
<path d="M3 -12.8 Q4.6 -10 8.8 -11.6 Q7.4 -13.6 3 -12.8 Z" fill="#e9edf1" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M5.9 -12 L7.6 -13.6" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-12.6 3.4 Q-9.5 0.4 -6.4 3.4 M-5.8 3.4 Q-2.6 0.4 0.6 3.4 M5.6 3.4 Q8.8 0.4 12 3.4" stroke="#2a1a0e" stroke-width="1.8" fill="none"/>
<path d="M-12.6 3.4 Q-9.5 0.4 -6.4 3.4 M-5.8 3.4 Q-2.6 0.4 0.6 3.4 M5.6 3.4 Q8.8 0.4 12 3.4" stroke="#8d979f" stroke-width="0.7" fill="none"/>
<path d="M-14.4 0 H14.4 L13.6 2.6 H-14 Z" fill="#59626c" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14 1.3 H13.8" stroke="#e07b39" stroke-width="0.9"/>
<rect x="-14" y="-9.4" width="15.2" height="9.4" rx="4.2" fill="#e07b39" stroke="#2a1a0e" stroke-width="1.05"/>
<path d="M-11.4 -7.8 H-3" stroke="#f6a670" stroke-width="1.1" stroke-linecap="round"/>
<path d="M-13.6 -2.6 Q-6.4 -1.2 0.8 -2.6" stroke="#b5581f" stroke-width="0.9" fill="none"/>
<path d="M-9.6 -9.4 V0 M-3.6 -9.4 V0" stroke="#e9edf1" stroke-width="1.6"/>
<path d="M2.2 0 V-7.6 Q2.2 -8.8 3.4 -8.8 H9.6 Q10.6 -8.8 11.2 -7.8 L13.8 -3.4 V0 Z" fill="#e9edf1" stroke="#2a1a0e" stroke-width="1.05" stroke-linejoin="round"/>
<path d="M7.4 -7.6 H10 L12.4 -3.6 H7.4 Z" fill="#26476b" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M8.4 -6.6 H9.6 L10.6 -4.8" stroke="#f0c050" stroke-width="0.7" fill="none" stroke-linecap="round"/>
<rect x="3.4" y="-6.4" width="3" height="5" fill="#d9a441" stroke="#2a1a0e" stroke-width="0.7"/>
<path d="M3.4 -4.7 H6.4 M3.4 -3.1 H6.4" stroke="#a87a22" stroke-width="0.5"/>
<path d="M2.2 -1.6 H13.8" stroke="#e07b39" stroke-width="1.2"/>
<path d="M3.4 -7.7 H6.4" stroke="#fff" stroke-width="0.8" stroke-linecap="round"/>
<circle cx="-9.5" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-9.5" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-9.5" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-9.5" cy="6.4" r="0.59" fill="#d6dce2"/>
<circle cx="-2.6" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-2.6" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-2.6" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-2.6" cy="6.4" r="0.59" fill="#d6dce2"/>
<circle cx="8.8" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="8.8" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="8.8" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="8.8" cy="6.4" r="0.59" fill="#d6dce2"/>`;
  SHAPES.sp_etruck = `<ellipse cx="0" cy="10.4" rx="14.4" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-5.4 -9.6 V-11.6" stroke="#2a1a0e" stroke-width="1.4"/>
<path d="M-14.6 -10.6 L-11 -14.6 H5.4 L1.8 -10.6 Z" fill="#3b7fd0" stroke="#2a1a0e" stroke-width="0.95" stroke-linejoin="round"/>
<path d="M-12.8 -12.6 H3.6 M-9 -10.8 L-5.6 -14.4 M-3.6 -10.8 L-0.2 -14.4 M-6.3 -10.8 L-2.9 -14.4 M-11.7 -10.8 L-8.3 -14.4 M-0.9 -10.8 L2.5 -14.4" stroke="#9cc8f5" stroke-width="0.5"/>
<path d="M-12.4 -11.4 L-10.4 -13.8" stroke="#d8ecff" stroke-width="0.8" stroke-linecap="round"/>
<path d="M-12.6 3.4 Q-9.5 0.4 -6.4 3.4 M-5.8 3.4 Q-2.6 0.4 0.6 3.4 M5.6 3.4 Q8.8 0.4 12 3.4" stroke="#2a1a0e" stroke-width="1.8" fill="none"/>
<path d="M-12.6 3.4 Q-9.5 0.4 -6.4 3.4 M-5.8 3.4 Q-2.6 0.4 0.6 3.4 M5.6 3.4 Q8.8 0.4 12 3.4" stroke="#8d979f" stroke-width="0.7" fill="none"/>
<path d="M-14.4 0 H14.4 L13.6 2.6 H-14 Z" fill="#59626c" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-14 1.3 H13.8" stroke="#3aa65a" stroke-width="0.9"/>
<path d="M-14 0 V-8.4 Q-14 -9.6 -12.8 -9.6 H2.4 V0 Z" fill="#f2f5f7" stroke="#2a1a0e" stroke-width="1.05" stroke-linejoin="round"/>
<path d="M-12.6 -8.2 H-2" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
<path d="M-14 -2.2 H2.4" stroke="#3aa65a" stroke-width="1.8"/>
<path d="M-5.2 -8.4 L-8 -4.6 H-5.6 L-6.8 -1.6 L-2.8 -5.8 H-5.2 L-3.4 -8.4 Z" fill="#3aa65a" stroke="#1f5a34" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M2.8 0 V-8.4 Q2.8 -9.6 4 -9.6 H8.6 Q11 -9.6 12.6 -6.2 L14 -2.6 V0 Z" fill="#3aa65a" stroke="#2a1a0e" stroke-width="1.05" stroke-linejoin="round"/>
<path d="M8.2 -8.4 Q10.2 -8.4 11.4 -5.8 L12.2 -3.8 H8.2 Z" fill="#26476b" stroke="#2a1a0e" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M9 -7.4 Q10.2 -7.2 10.8 -5.4" stroke="#f0c050" stroke-width="0.7" fill="none" stroke-linecap="round"/>
<path d="M4.2 -8.2 V-1.4" stroke="#7fd696" stroke-width="1" stroke-linecap="round"/>
<path d="M2.8 -1.4 H14" stroke="#1f6b3a" stroke-width="0.8"/>
<circle cx="-9.5" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-9.5" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-9.5" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-9.5" cy="6.4" r="0.59" fill="#7be08a"/>
<circle cx="-2.6" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="-2.6" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="-2.6" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="-2.6" cy="6.4" r="0.59" fill="#7be08a"/>
<circle cx="8.8" cy="6.4" r="3.3" fill="#a3adb6" stroke="#2a1a0e" stroke-width="1"/><circle cx="8.8" cy="6.4" r="2.45" fill="none" stroke="#5b646e" stroke-width="0.8" stroke-dasharray="0.6 0.7"/><circle cx="8.8" cy="6.4" r="1.52" fill="#3a4450" stroke="#2a1a0e" stroke-width="0.6"/><circle cx="8.8" cy="6.4" r="0.59" fill="#7be08a"/>`;
  // the self-driving buggy: nobody aboard, a sensor dome and a cyan light strip
  SHAPES.sp_autohauler = buggy({ pod: '#dfe7ef', podLine: '#5ff0e0', accent: '#5ff0e0', glow: '#5ff0e0',
    driver: `<path d="M2.4 0.2 V-4.6 Q3 -7.6 8 -7.4 Q12.6 -7.2 13.8 -2.6 V0.2 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="0.9"/><path d="M9.2 -2.4 H13.6" stroke="#5ff0e0" stroke-width="1.5" stroke-linecap="round"/><circle cx="7.4" cy="-8.4" r="1.4" fill="#5ff0e0" stroke="#1c2230" stroke-width="0.6"/>` });
}
// ---------- v104: storage buildings (one drawing each; the larger levels wear a badge of 2 or 3 gold bars) ----------
SHAPES.lumberyard = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-1.6 -3 L0.8 -5 H12.4 V9.8 H-1.6 Z" fill="#7a4e26" stroke="#3e2414" stroke-width="0.9" stroke-linejoin="round"/><path d="M-1 -1.6 H11.8" fill="none" stroke="#93602f" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 0.2 H11.8" fill="none" stroke="#a8743e" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 2.0 H11.8" fill="none" stroke="#93602f" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 3.8 H11.8" fill="none" stroke="#a8743e" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 5.6 H11.8" fill="none" stroke="#93602f" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 7.4 H11.8" fill="none" stroke="#a8743e" stroke-width="1.5" stroke-linecap="round"/><path d="M-1 9.0 H11.8" fill="none" stroke="#93602f" stroke-width="1.5" stroke-linecap="round"/><path d="M2 -0.9 V9.4" fill="none" stroke="#5e3b1a" stroke-width="0.35" stroke-linecap="round"/><path d="M5.6 -0.9 V9.4" fill="none" stroke="#5e3b1a" stroke-width="0.35" stroke-linecap="round"/><path d="M9.2 -0.9 V9.4" fill="none" stroke="#5e3b1a" stroke-width="0.35" stroke-linecap="round"/><path d="M-2.8 -2.6 L4 -11.2 L13.8 -11.2 L12.8 -3.4 Z" fill="#6e4a2a" stroke="#3e2414" stroke-width="0.9" stroke-linejoin="round"/><path d="M-2.8 -2.6 L4 -11.2 H7 L0.6 -2.6 Z" fill="#8f6440" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-0.44999999999999996 -5.38 L12.9 -5.75" fill="none" stroke="#55361d" stroke-width="0.45" stroke-linecap="round"/><path d="M0.9000000000000001 -6.859999999999999 L12.9 -6.8999999999999995" fill="none" stroke="#55361d" stroke-width="0.45" stroke-linecap="round"/><path d="M2.250000000000001 -8.34 L12.9 -8.049999999999999" fill="none" stroke="#55361d" stroke-width="0.45" stroke-linecap="round"/><path d="M3.6000000000000005 -9.82 L12.9 -9.2" fill="none" stroke="#55361d" stroke-width="0.45" stroke-linecap="round"/><path d="M4 -11.2 H13.8" fill="none" stroke="#c79a62" stroke-width="0.8" stroke-linecap="round"/><path d="M-1.4 -2.8 V9.8 M12 -3.6 V9.8" fill="none" stroke="#3e2414" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-11.2" cy="8.2" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-11.2" cy="8.2" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-11.2" cy="8.2" r="0.315" fill="#8a5a2b"/><circle cx="-7.6" cy="8.2" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-7.6" cy="8.2" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-7.6" cy="8.2" r="0.315" fill="#8a5a2b"/><circle cx="-4.0" cy="8.2" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-4.0" cy="8.2" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-4.0" cy="8.2" r="0.315" fill="#8a5a2b"/><circle cx="-9.4" cy="5.1" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-9.4" cy="5.1" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-9.4" cy="5.1" r="0.315" fill="#8a5a2b"/><circle cx="-5.8" cy="5.1" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-5.8" cy="5.1" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-5.8" cy="5.1" r="0.315" fill="#8a5a2b"/><circle cx="-7.6" cy="2.0" r="1.75" fill="#d9a066" stroke="#3e2414" stroke-width="0.7"/><circle cx="-7.6" cy="2.0" r="0.9625000000000001" fill="none" stroke="#b07a44" stroke-width="0.45"/><circle cx="-7.6" cy="2.0" r="0.315" fill="#8a5a2b"/><path d="M-12.8 9.9 H-2.4" fill="none" stroke="#5e3b1a" stroke-width="0.9" stroke-linecap="round"/><path d="M2.6 10.6 L3 8.4 H6.6 L7 10.6 Z" fill="#a8743e" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="4.8" cy="8.4" rx="1.9" ry="0.7" fill="#e0b07a" stroke="#3e2414" stroke-width="0.7"/><path d="M4.6 8.2 L2.8 4.6" fill="none" stroke="#8a5a2b" stroke-width="0.9" stroke-linecap="round"/><path d="M2 3.6 L4.2 4.2 L3.2 5.8 L1.6 5 Z" fill="#c9ced2" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/>`;
SHAPES.stoneyard = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-12.5 6.4 L-11.219999999999999 5.5200000000000005 H-6.22 L-7.5 6.4 Z" fill="#e8e1d2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-7.5 6.4 L-6.22 5.5200000000000005 V9.12 L-7.5 10.0 Z" fill="#a39c8c" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-12.5 6.4 H-7.5 V10.0 H-12.5 Z" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-7.5 6.4 L-6.22 5.5200000000000005 H-1.2199999999999998 L-2.5 6.4 Z" fill="#ded6c6" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-2.5 6.4 L-1.2199999999999998 5.5200000000000005 V9.12 L-2.5 10.0 Z" fill="#99917f" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-7.5 6.4 H-2.5 V10.0 H-7.5 Z" fill="#beb6a5" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-2.5 6.4 L-1.2199999999999998 5.5200000000000005 H3.7800000000000002 L2.5 6.4 Z" fill="#e8e1d2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M2.5 6.4 L3.7800000000000002 5.5200000000000005 V9.12 L2.5 10.0 Z" fill="#a39c8c" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-2.5 6.4 H2.5 V10.0 H-2.5 Z" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-10 2.8 L-8.719999999999999 1.9199999999999997 H-3.7199999999999998 L-5 2.8 Z" fill="#efe8d9" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-5 2.8 L-3.7199999999999998 1.9199999999999997 V5.5200000000000005 L-5 6.4 Z" fill="#aba494" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-10 2.8 H-5 V6.4 H-10 Z" fill="#d2cbbb" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-5 2.8 L-3.7199999999999998 1.9199999999999997 H1.2800000000000002 L0 2.8 Z" fill="#e8e1d2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M0 2.8 L1.2800000000000002 1.9199999999999997 V5.5200000000000005 L0 6.4 Z" fill="#a39c8c" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-5 2.8 H0 V6.4 H-5 Z" fill="#c9c2b2" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-7.5 -0.8 L-6.22 -1.6800000000000002 H-1.2199999999999998 L-2.5 -0.8 Z" fill="#e4ddce" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-2.5 -0.8 L-1.2199999999999998 -1.6800000000000002 V1.9199999999999997 L-2.5 2.8 Z" fill="#a0998a" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M-7.5 -0.8 H-2.5 V2.8 H-7.5 Z" fill="#c4bdad" stroke="#3e2414" stroke-width="0.75" stroke-linejoin="round"/><path d="M7.2 10 L9.6 -11.4" fill="none" stroke="#3e2414" stroke-width="2.3" stroke-linecap="round"/><path d="M7.2 10 L9.6 -11.4" fill="none" stroke="#b07a44" stroke-width="1.1" stroke-linecap="round"/><path d="M12.8 10 L9.6 -11.4" fill="none" stroke="#3e2414" stroke-width="2.0" stroke-linecap="round"/><path d="M12.8 10 L9.6 -11.4" fill="none" stroke="#a06a38" stroke-width="0.9" stroke-linecap="round"/><path d="M9.6 -11.4 L1.6 -7.6" fill="none" stroke="#3e2414" stroke-width="1.9" stroke-linecap="round"/><path d="M9.6 -11.4 L1.6 -7.6" fill="none" stroke="#b07a44" stroke-width="0.9" stroke-linecap="round"/><path d="M2.2 -7.9 V-3.4" fill="none" stroke="#3e2414" stroke-width="0.5" stroke-linecap="round"/><path d="M9.6 -11.4 L10.2 -3" fill="none" stroke="#3e2414" stroke-width="0.4" stroke-linecap="round"/><path d="M0.4 -3.4 L1.2800000000000002 -4.005 H4.88 L4.0 -3.4 Z" fill="#efe8d9" stroke="#3e2414" stroke-width="0.65" stroke-linejoin="round"/><path d="M4.0 -3.4 L4.88 -4.005 V-1.4049999999999998 L4.0 -0.7999999999999998 Z" fill="#aba494" stroke="#3e2414" stroke-width="0.65" stroke-linejoin="round"/><path d="M0.4 -3.4 H4.0 V-0.7999999999999998 H0.4 Z" fill="#d2cbbb" stroke="#3e2414" stroke-width="0.65" stroke-linejoin="round"/><circle cx="10.2" cy="-2.6" r="1.2" fill="#8f6440" stroke="#3e2414" stroke-width="0.6"/><path d="M3.6 10 l1 -1.1 l1.2 0.5 l0.2 0.6 Z" fill="#a39c8c" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/>`;
SHAPES.warehouse = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-13 -3 H8 V10 H-13 Z" fill="#b45a3c" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-13 -0.6 H8" fill="none" stroke="#8d4129" stroke-width="0.45" stroke-linecap="round"/><path d="M-13 1.8 H8" fill="none" stroke="#8d4129" stroke-width="0.45" stroke-linecap="round"/><path d="M-13 4.2 H8" fill="none" stroke="#8d4129" stroke-width="0.45" stroke-linecap="round"/><path d="M-13 6.6 H8" fill="none" stroke="#8d4129" stroke-width="0.45" stroke-linecap="round"/><path d="M-13 9 H8" fill="none" stroke="#8d4129" stroke-width="0.45" stroke-linecap="round"/><path d="M-11 -0.6 V1.7999999999999998" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-7 -0.6 V1.7999999999999998" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-3 -0.6 V1.7999999999999998" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M1 -0.6 V1.7999999999999998" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M5 -0.6 V1.7999999999999998" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-9.8 1.8 V4.2" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-5.8 1.8 V4.2" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-1.8 1.8 V4.2" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M2.2 1.8 V4.2" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M6.2 1.8 V4.2" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-11 4.2 V6.6" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-7 4.2 V6.6" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-3 4.2 V6.6" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M1 4.2 V6.6" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M5 4.2 V6.6" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-9.8 6.6 V9.0" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-5.8 6.6 V9.0" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M-1.8 6.6 V9.0" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M2.2 6.6 V9.0" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M6.2 6.6 V9.0" fill="none" stroke="#8d4129" stroke-width="0.35" stroke-linecap="round"/><path d="M8 -3 L12.8 -6.3 V6.7 L8 10 Z" fill="#8d4129" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M8 0 L12.8 -3.3" fill="none" stroke="#6e3220" stroke-width="0.4" stroke-linecap="round"/><path d="M8 3 L12.8 -0.2999999999999998" fill="none" stroke="#6e3220" stroke-width="0.4" stroke-linecap="round"/><path d="M8 6 L12.8 2.7" fill="none" stroke="#6e3220" stroke-width="0.4" stroke-linecap="round"/><path d="M-14.2 -2.6 L-9.6 -9.6 L13.9 -9.6 L13.6 -5.9 L8.8 -2.6 Z" fill="#7d8b96" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-13.2 -3.1 L-8.8 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-11.299999999999999 -3.1 L-6.9 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-9.399999999999999 -3.1 L-5.000000000000001 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-7.5 -3.1 L-3.1000000000000014 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-5.6 -3.1 L-1.200000000000001 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-3.6999999999999993 -3.1 L0.6999999999999993 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-1.8000000000000007 -3.1 L2.599999999999998 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M0.09999999999999964 -3.1 L4.499999999999998 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M2.0 -3.1 L6.399999999999999 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M3.8999999999999986 -3.1 L8.299999999999997 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M5.800000000000001 -3.1 L10.2 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M7.699999999999999 -3.1 L12.099999999999998 -9.3" fill="none" stroke="#5f6c76" stroke-width="0.45" stroke-linecap="round"/><path d="M-9.6 -9.6 H13.9" fill="none" stroke="#b9c6cf" stroke-width="0.8" stroke-linecap="round"/><path d="M-6.5 10 V1.6 H1.5 V10 Z" fill="#3a2a20" stroke="#3e2414" stroke-width="0.9" stroke-linejoin="round"/><path d="M-5.6 5.4 L-4.64 4.74 H-1.6399999999999997 L-2.5999999999999996 5.4 Z" fill="#e0bc80" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-2.5999999999999996 5.4 L-1.6399999999999997 4.74 V7.539999999999999 L-2.5999999999999996 8.2 Z" fill="#9a7440" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-5.6 5.4 H-2.5999999999999996 V8.2 H-5.6 Z" fill="#c49a5a" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-2.3 6.6 L-1.4999999999999998 6.05 H1.3 L0.5 6.6 Z" fill="#90a8dc" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M0.5 6.6 L1.3 6.05 V8.45 L0.5 9.0 Z" fill="#4e66a0" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-2.3 6.6 H0.5 V9.0 H-2.3 Z" fill="#6a86c4" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-6.5 1.6 H-3 V10 H-6.5 Z" fill="#6a5040" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-7 1.2 H2" fill="none" stroke="#3e2414" stroke-width="0.9" stroke-linecap="round"/><path d="M-12.4 0 H-8.6 V3 H-12.4 Z" fill="#f2d58a" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M3 0 H6.8 V3 H3 Z" fill="#f2d58a" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-10.5 0 V3 M4.9 0 V3" fill="none" stroke="#c9a25a" stroke-width="0.4" stroke-linecap="round"/><path d="M2.6 11.4 L3.4000000000000004 10.0 H6.6 L7.4 11.4 Z" fill="#a9b2bc" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M3.5 10.200000000000001 H6.5" fill="none" stroke="#d4dbe2" stroke-width="0.5" stroke-linecap="round"/><path d="M7.2 11.4 L8.0 10.0 H11.2 L12.0 11.4 Z" fill="#9aa3ad" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M8.1 10.200000000000001 H11.1" fill="none" stroke="#d4dbe2" stroke-width="0.5" stroke-linecap="round"/><path d="M4.9 10.0 L5.7 8.6 H8.9 L9.7 10.0 Z" fill="#b3bcc6" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M5.800000000000001 8.8 H8.8" fill="none" stroke="#d4dbe2" stroke-width="0.5" stroke-linecap="round"/>`;
SHAPES.chipstore = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-12.5 -3 L-8.34 -5.86 H11.66 L7.5 -3 Z" fill="#f9fbfc" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M7.5 -3 L11.66 -5.86 V7.14 L7.5 10 Z" fill="#c3ccd3" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-12.5 -3 H7.5 V10 H-12.5 Z" fill="#eef2f4" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-12.5 2.2 H7.5 V4.6 H-12.5 Z" fill="#3d7fb8" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-12.5 3 H7.5" fill="none" stroke="#7fb6e0" stroke-width="0.5" stroke-linecap="round"/><path d="M-8.5 2.2 V4.6" fill="none" stroke="#2a5a86" stroke-width="0.4" stroke-linecap="round"/><path d="M-4.5 2.2 V4.6" fill="none" stroke="#2a5a86" stroke-width="0.4" stroke-linecap="round"/><path d="M-0.5 2.2 V4.6" fill="none" stroke="#2a5a86" stroke-width="0.4" stroke-linecap="round"/><path d="M3.5 2.2 V4.6" fill="none" stroke="#2a5a86" stroke-width="0.4" stroke-linecap="round"/><path d="M-8.6 -5.2 L-7.4799999999999995 -5.970000000000001 H-3.079999999999999 L-4.199999999999999 -5.2 Z" fill="#d9e0e5" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-4.199999999999999 -5.2 L-3.079999999999999 -5.970000000000001 V-4.17 L-4.199999999999999 -3.4000000000000004 Z" fill="#98a3ab" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-8.6 -5.2 H-4.199999999999999 V-3.4000000000000004 H-8.6 Z" fill="#b8c2c9" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><circle cx="-6.2" cy="-6.3" r="0.6" fill="#6d7a84" stroke="#3e2414" stroke-width="0.4"/><path d="M-1.6 -5.2 L-0.4800000000000002 -5.970000000000001 H3.92 L2.8000000000000003 -5.2 Z" fill="#d9e0e5" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M2.8000000000000003 -5.2 L3.92 -5.970000000000001 V-4.17 L2.8000000000000003 -3.4000000000000004 Z" fill="#98a3ab" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-1.6 -5.2 H2.8000000000000003 V-3.4000000000000004 H-1.6 Z" fill="#b8c2c9" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><circle cx="0.8" cy="-6.3" r="0.6" fill="#6d7a84" stroke="#3e2414" stroke-width="0.4"/><path d="M-8 5.8 H-2 V9.8 H-8 Z" fill="#2f6b4f" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M-6.6 6.8 H-3.4 V8.8 H-6.6 Z" fill="#1d4434" stroke="#d6b45a" stroke-width="0.5" stroke-linejoin="round"/><path d="M-7 5.8 V5 M-7 9.8 V10.4" fill="none" stroke="#d6b45a" stroke-width="0.5" stroke-linecap="round"/><path d="M-5.6 5.8 V5 M-5.6 9.8 V10.4" fill="none" stroke="#d6b45a" stroke-width="0.5" stroke-linecap="round"/><path d="M-4.2 5.8 V5 M-4.2 9.8 V10.4" fill="none" stroke="#d6b45a" stroke-width="0.5" stroke-linecap="round"/><path d="M-2.8 5.8 V5 M-2.8 9.8 V10.4" fill="none" stroke="#d6b45a" stroke-width="0.5" stroke-linecap="round"/><path d="M1 5.6 H5 V10 H1 Z" fill="#9fb3c2" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M3 5.6 V10" fill="none" stroke="#6d8597" stroke-width="0.4" stroke-linecap="round"/><path d="M7.5 -3 V10" fill="none" stroke="#3e2414" stroke-width="0" stroke-linecap="round"/>`;
SHAPES.batterystore = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-13 -2.5 L-10.12 -4.48 H0.8800000000000003 L-2 -2.5 Z" fill="#e4e9ec" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-2 -2.5 L0.8800000000000003 -4.48 V8.02 L-2 10.0 Z" fill="#9aa4ac" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-13 -2.5 H-2 V10.0 H-13 Z" fill="#c7ced4" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-11.6 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-10.2 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-8.8 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-7.4 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-6 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-4.6 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-3.2 -2.4 V9.9" fill="none" stroke="#a7b0b8" stroke-width="0.5" stroke-linecap="round"/><path d="M-10.4 2.2 H-5.4 V10 H-10.4 Z" fill="#4a5560" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M-6 -7.4 L-8.2 -4 H-6.8 L-7.6 -1.2 L-5 -5 H-6.4 Z" fill="#f2c14e" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><path d="M0 2 H4.4 V10 H0 Z" fill="#3f8f52" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M4.4 2 l1.2 -0.9 V9.1 l-1.2 0.9 Z" fill="#2e6d3d" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M0 2 l1.2 -0.9 H5.6000000000000005 l-1.2 0.9 Z" fill="#62b574" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M1.3 1.1 l0.3 -1 H3.1 l0.3 1" fill="#9aa6ae" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><path d="M0.7 8.6 H3.7 V3.4 H0.7 Z" fill="#1e4a2a" stroke="#1e4a2a" stroke-width="0.4" stroke-linejoin="round"/><rect x="1" y="7.35" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="1" y="6.1" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="1" y="4.85" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="1" y="3.5999999999999996" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><path d="M2.6 3.6 L1.5 5.4 H2.3 L1.9 6.9 L3.1 4.9 H2.3 Z" fill="#fff3a0" stroke="#5a4a10" stroke-width="0.3" stroke-linejoin="round"/><path d="M6.4 2 H10.8 V10 H6.4 Z" fill="#3f8f52" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M10.8 2 l1.2 -0.9 V9.1 l-1.2 0.9 Z" fill="#2e6d3d" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M6.4 2 l1.2 -0.9 H12.0 l-1.2 0.9 Z" fill="#62b574" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M7.7 1.1 l0.3 -1 H9.5 l0.3 1" fill="#9aa6ae" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><path d="M7.1000000000000005 8.6 H10.100000000000001 V3.4 H7.1000000000000005 Z" fill="#1e4a2a" stroke="#1e4a2a" stroke-width="0.4" stroke-linejoin="round"/><rect x="7.4" y="7.35" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="7.4" y="6.1" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="7.4" y="4.85" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><rect x="7.4" y="3.5999999999999996" width="2.4000000000000004" height="0.85" fill="#8ef08a"/><path d="M9.0 3.6 L7.9 5.4 H8.7 L8.3 6.9 L9.5 4.9 H8.7 Z" fill="#fff3a0" stroke="#5a4a10" stroke-width="0.3" stroke-linejoin="round"/><path d="M3.2 -5.6 H7.2 V1.0 H3.2 Z" fill="#3f8f52" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M7.2 -5.6 l1.2 -0.9 V0.09999999999999998 l-1.2 0.9 Z" fill="#2e6d3d" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M3.2 -5.6 l1.2 -0.9 H8.4 l-1.2 0.9 Z" fill="#62b574" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M4.5 -6.5 l0.3 -1 H6.300000000000001 l0.3 1" fill="#9aa6ae" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><path d="M3.9000000000000004 -0.3999999999999999 H6.5 V-4.199999999999999 H3.9000000000000004 Z" fill="#1e4a2a" stroke="#1e4a2a" stroke-width="0.4" stroke-linejoin="round"/><rect x="4.2" y="-1.65" width="2" height="0.85" fill="#8ef08a"/><rect x="4.2" y="-2.9" width="2" height="0.85" fill="#8ef08a"/><rect x="4.2" y="-4.15" width="2" height="0.85" fill="#8ef08a"/><rect x="4.2" y="-5.4" width="2" height="0.85" fill="#8ef08a"/><path d="M5.800000000000001 -3.9999999999999996 L4.7 -2.1999999999999997 H5.5 L5.1 -0.6999999999999993 L6.300000000000001 -2.6999999999999997 H5.5 Z" fill="#fff3a0" stroke="#5a4a10" stroke-width="0.3" stroke-linejoin="round"/>`;
SHAPES.oiltanks = `<ellipse cx="0.5" cy="11.3" rx="14" ry="2.4" fill="#000" opacity="0.22"/><path d="M-14 10.2 H14 V11.4 H-14 Z" fill="#9a9488" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-12.8 -3.4000000000000004 V9.6 A6.6 2.112 0 0 0 0.39999999999999947 9.6 V-3.4000000000000004 Z" fill="#d4d9dd" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-3.8900000000000006 -1.4992000000000003 V11.6064 A6.6 2.112 0 0 0 0.39999999999999947 9.6 V-3.4000000000000004 Z" fill="#aeb5bb" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-12.8 -3.4000000000000004 V9.6 A6.6 2.112 0 0 0 0.39999999999999947 9.6 V-3.4000000000000004" fill="none" stroke="#3e2414" stroke-width="1"/><ellipse cx="-6.2" cy="-3.4000000000000004" rx="6.6" ry="2.112" fill="#e8ecef" stroke="#3e2414" stroke-width="0.9"/><path d="M-12.8 4.14 A6.6 2.112 0 0 0 0.39999999999999947 4.14" fill="none" stroke="#24201c" stroke-width="1.4" stroke-linecap="round"/><path d="M-10.82 -2.4000000000000004 V9.1" fill="none" stroke="#f4f6f7" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/><path d="M2.3999999999999995 0.20000000000000107 V9.8 A5.2 1.6640000000000001 0 0 0 12.8 9.8 V0.20000000000000107 Z" fill="#cfd5d9" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M9.42 1.6976000000000013 V11.3808 A5.2 1.6640000000000001 0 0 0 12.8 9.8 V0.20000000000000107 Z" fill="#a8b0b6" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M2.3999999999999995 0.20000000000000107 V9.8 A5.2 1.6640000000000001 0 0 0 12.8 9.8 V0.20000000000000107" fill="none" stroke="#3e2414" stroke-width="1"/><ellipse cx="7.6" cy="0.20000000000000107" rx="5.2" ry="1.6640000000000001" fill="#e4e8eb" stroke="#3e2414" stroke-width="0.9"/><path d="M2.3999999999999995 5.768000000000001 A5.2 1.6640000000000001 0 0 0 12.8 5.768000000000001" fill="none" stroke="#24201c" stroke-width="1.4" stroke-linecap="round"/><path d="M3.96 1.200000000000001 V9.3" fill="none" stroke="#f4f6f7" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/><path d="M-0.2 8.6 Q-6.2 6.6 -12.2 7.2" fill="none" stroke="#5a4a3a" stroke-width="1.1" stroke-linecap="round"/><path d="M-2 8.2 v-0.9" fill="none" stroke="#5a4a3a" stroke-width="0.5" stroke-linecap="round"/><path d="M-4 7.6 v-0.9" fill="none" stroke="#5a4a3a" stroke-width="0.5" stroke-linecap="round"/><path d="M-6 7.3 v-0.9" fill="none" stroke="#5a4a3a" stroke-width="0.5" stroke-linecap="round"/><path d="M-8 7.2 v-0.9" fill="none" stroke="#5a4a3a" stroke-width="0.5" stroke-linecap="round"/><path d="M-10 7.2 v-0.9" fill="none" stroke="#5a4a3a" stroke-width="0.5" stroke-linecap="round"/><path d="M0.4 6 H2.4 V7.8" fill="none" stroke="#3e2414" stroke-width="0.9" stroke-linecap="round"/><circle cx="2.4" cy="8.4" r="0.7" fill="#c4553a" stroke="#3e2414" stroke-width="0.5"/><path d="M-7.6 -4.6 Q-6.2 -6.4 -4.8 -4.6 Q-6.2 -3 -7.6 -4.6 Z" fill="#24201c"/>`;
SHAPES.fueltanks = `<ellipse cx="0.5" cy="11.2" rx="14" ry="2.4" fill="#000" opacity="0.22"/><path d="M-9.94 3.2500000000000004 L-11.024999999999999 10.4" fill="none" stroke="#3e2414" stroke-width="1.5" stroke-linecap="round"/><path d="M-9.94 3.2500000000000004 L-11.024999999999999 10.4" fill="none" stroke="#8a959e" stroke-width="0.7" stroke-linecap="round"/><path d="M-1.2599999999999998 3.2500000000000004 L-0.17499999999999982 10.4" fill="none" stroke="#3e2414" stroke-width="1.5" stroke-linecap="round"/><path d="M-1.2599999999999998 3.2500000000000004 L-0.17499999999999982 10.4" fill="none" stroke="#8a959e" stroke-width="0.7" stroke-linecap="round"/><path d="M-13.3 6.750000000000001 H2.1000000000000014" fill="none" stroke="#6d7a84" stroke-width="0.6" stroke-linecap="round"/><circle cx="-5.6" cy="-0.6" r="7" fill="#f1f5f8" stroke="#3e2414" stroke-width="1"/><path d="M-4.55 -7.6 A7 7 0 0 1 -4.55 6.4 A5.25 7 0 0 0 -4.55 -7.6 Z" fill="#c9d6e0"/><circle cx="-5.6" cy="-0.6" r="7" fill="none" stroke="#3e2414" stroke-width="1"/><path d="M-12.6 -0.6 A7 2.24 0 0 0 1.4000000000000004 -0.6" fill="none" stroke="#3d7fb8" stroke-width="1.1" stroke-linecap="round"/><path d="M-9.45 -4.45 A5.6000000000000005 5.6000000000000005 0 0 1 -5.25 -6.2" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/><path d="M5.548 6.13 L4.835000000000001 10.4" fill="none" stroke="#3e2414" stroke-width="1.5" stroke-linecap="round"/><path d="M5.548 6.13 L4.835000000000001 10.4" fill="none" stroke="#8a959e" stroke-width="0.7" stroke-linecap="round"/><path d="M11.252 6.13 L11.965 10.4" fill="none" stroke="#3e2414" stroke-width="1.5" stroke-linecap="round"/><path d="M11.252 6.13 L11.965 10.4" fill="none" stroke="#8a959e" stroke-width="0.7" stroke-linecap="round"/><path d="M3.3400000000000007 8.43 H13.46" fill="none" stroke="#6d7a84" stroke-width="0.6" stroke-linecap="round"/><circle cx="8.4" cy="3.6" r="4.6" fill="#f1f5f8" stroke="#3e2414" stroke-width="1"/><path d="M9.09 -0.9999999999999996 A4.6 4.6 0 0 1 9.09 8.2 A3.4499999999999997 4.6 0 0 0 9.09 -0.9999999999999996 Z" fill="#c9d6e0"/><circle cx="8.4" cy="3.6" r="4.6" fill="none" stroke="#3e2414" stroke-width="1"/><path d="M3.8000000000000007 3.6 A4.6 1.472 0 0 0 13.0 3.6" fill="none" stroke="#3d7fb8" stroke-width="1.1" stroke-linecap="round"/><path d="M5.870000000000001 1.0700000000000003 A3.6799999999999997 3.6799999999999997 0 0 1 8.63 -0.07999999999999963" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/><path d="M1.4 0.6 H5 V2.4" fill="none" stroke="#3e2414" stroke-width="1.2" stroke-linecap="round"/><path d="M1.4 0.6 H5 V2.4" fill="none" stroke="#b8c2c9" stroke-width="0.6" stroke-linecap="round"/><path d="M-9 -8.8 q-1.4 -1.6 0.2 -3 q1.2 -1 0 -2.2" fill="none" stroke="#dbeaf6" stroke-width="1.1" stroke-linecap="round"/><path d="M-2.6 -8.6 q1.2 -1.4 -0.2 -2.8" fill="none" stroke="#dbeaf6" stroke-width="0.9" stroke-linecap="round"/><path d="M-8 1.6 H-3.2 V3.8 H-8 Z" fill="#e0533b" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><path d="M-7.2 2.7 H-4" fill="none" stroke="#fff" stroke-width="0.5" stroke-linecap="round"/>`;
SHAPES.watertower = `<ellipse cx="0" cy="11.2" rx="9.5" ry="2.2" fill="#000" opacity="0.22"/><path d="M-5.4 -1.2 L-7.6 10.6" fill="none" stroke="#3e2414" stroke-width="1.4" stroke-linecap="round"/><path d="M-5.4 -1.2 L-7.6 10.6" fill="none" stroke="#8c6a4a" stroke-width="0.6" stroke-linecap="round"/><path d="M5.4 -1.2 L7.6 10.6" fill="none" stroke="#3e2414" stroke-width="1.4" stroke-linecap="round"/><path d="M5.4 -1.2 L7.6 10.6" fill="none" stroke="#6e5236" stroke-width="0.6" stroke-linecap="round"/><path d="M-1.8 -1.2 L-2.4 10.6" fill="none" stroke="#3e2414" stroke-width="1.4" stroke-linecap="round"/><path d="M-1.8 -1.2 L-2.4 10.6" fill="none" stroke="#8c6a4a" stroke-width="0.6" stroke-linecap="round"/><path d="M1.8 -1.2 L2.4 10.6" fill="none" stroke="#3e2414" stroke-width="1.4" stroke-linecap="round"/><path d="M1.8 -1.2 L2.4 10.6" fill="none" stroke="#6e5236" stroke-width="0.6" stroke-linecap="round"/><path d="M-6.3 3.4 H6.3 M-7 7.4 H7" fill="none" stroke="#6e5236" stroke-width="0.6" stroke-linecap="round"/><path d="M-6.2 3.4 L6.9 7.4 M6.2 3.4 L-6.9 7.4" fill="none" stroke="#7a5c3e" stroke-width="0.45" stroke-linecap="round"/><path d="M3.2 -1 V10.4 M4.2 -1 V10.4" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M3.2 0 H4.2" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M3.2 2 H4.2" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M3.2 4 H4.2" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M3.2 6 H4.2" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M3.2 8 H4.2" fill="none" stroke="#3e2414" stroke-width="0.35" stroke-linecap="round"/><path d="M-7.2 -8.4 V-1.6 A7.2 1.9 0 0 0 7.2 -1.6 V-8.4 Z" fill="#4d8fc4" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M2.6 -8 V-0.6 A7.2 1.9 0 0 0 7.2 -1.6 V-8.4 Z" fill="#3a73a6" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-7.2 -8.4 V-1.6 A7.2 1.9 0 0 0 7.2 -1.6 V-8.4" fill="none" stroke="#3e2414" stroke-width="1"/><path d="M-7.2 -5 A7.2 1.9 0 0 0 7.2 -5" fill="none" stroke="#2f5f8c" stroke-width="0.55" stroke-linecap="round"/><path d="M-3.6 -8 V-1.2" fill="none" stroke="#2f5f8c" stroke-width="0.45" stroke-linecap="round"/><path d="M0 -8 V-1.2" fill="none" stroke="#2f5f8c" stroke-width="0.45" stroke-linecap="round"/><path d="M3.6 -8 V-1.2" fill="none" stroke="#2f5f8c" stroke-width="0.45" stroke-linecap="round"/><path d="M-5.6 -7.6 V-2.4" fill="none" stroke="#9fd0f2" stroke-width="0.9" stroke-linecap="round"/><path d="M-8 -8.4 L0 -14.2 L8 -8.4 A8 2 0 0 1 -8 -8.4 Z" fill="#8a5a3a" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M0 -14.2 L8 -8.4 A8 2 0 0 1 2.4 -6.6 Z" fill="#6e4428" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-8 -8.4 L0 -14.2 L8 -8.4 A8 2 0 0 1 -8 -8.4" fill="none" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-5.8 -9.4 L-0.6 -13.4" fill="none" stroke="#b8845a" stroke-width="0.7" stroke-linecap="round"/><circle cx="0" cy="-14.4" r="0.6" fill="#c9a25a" stroke="#3e2414" stroke-width="0.5"/><path d="M-2 -4.4 Q0 -7.6 2 -4.4 Q2 -2.6 0 -2.6 Q-2 -2.6 -2 -4.4 Z" fill="#e3f3fd" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/>`;
SHAPES.vault = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-13.6 10.4 H13.6 V11.6 H-13.6 Z" fill="#b8ab90" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-12.6 9.2 H12.6 V10.4 H-12.6 Z" fill="#cdbfa2" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><path d="M-12 -2.6 H12 V9.2 H-12 Z" fill="#e4d8bc" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-13.4 -2.4 H13.4 V-0.8 H-13.4 Z" fill="#cdbfa2" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><path d="M-13.6 -2.6 L0 -10.6 L13.6 -2.6 Z" fill="#d6c9aa" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M-9.6 -3.8 L0 -9.2 L9.6 -3.8 Z" fill="#c4b494" stroke="#3e2414" stroke-width="0.5" stroke-linejoin="round"/><circle cx="0" cy="-5.6" r="1.7" fill="#f2c14e" stroke="#3e2414" stroke-width="0.7"/><path d="M-0.6 -6 H0.6 M-0.6 -5.2 H0.6" fill="none" stroke="#a8801e" stroke-width="0.4" stroke-linecap="round"/><path d="M-10.6 -0.8 H-8.6 V9.2 H-10.6 Z" fill="#f2ead8" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-9.9 0 V8.6" fill="none" stroke="#d8cdb3" stroke-width="0.4" stroke-linecap="round"/><path d="M-10.9 -0.8 H-8.3 V0 H-10.9 Z" fill="#d6c9aa" stroke="#3e2414" stroke-width="0.4" stroke-linejoin="round"/><path d="M-6.6 -0.8 H-4.6 V9.2 H-6.6 Z" fill="#f2ead8" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M-5.8999999999999995 0 V8.6" fill="none" stroke="#d8cdb3" stroke-width="0.4" stroke-linecap="round"/><path d="M-6.8999999999999995 -0.8 H-4.3 V0 H-6.8999999999999995 Z" fill="#d6c9aa" stroke="#3e2414" stroke-width="0.4" stroke-linejoin="round"/><path d="M4.6 -0.8 H6.6 V9.2 H4.6 Z" fill="#f2ead8" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M5.3 0 V8.6" fill="none" stroke="#d8cdb3" stroke-width="0.4" stroke-linecap="round"/><path d="M4.3 -0.8 H6.8999999999999995 V0 H4.3 Z" fill="#d6c9aa" stroke="#3e2414" stroke-width="0.4" stroke-linejoin="round"/><path d="M8.6 -0.8 H10.6 V9.2 H8.6 Z" fill="#f2ead8" stroke="#3e2414" stroke-width="0.6" stroke-linejoin="round"/><path d="M9.299999999999999 0 V8.6" fill="none" stroke="#d8cdb3" stroke-width="0.4" stroke-linecap="round"/><path d="M8.299999999999999 -0.8 H10.899999999999999 V0 H8.299999999999999 Z" fill="#d6c9aa" stroke="#3e2414" stroke-width="0.4" stroke-linejoin="round"/><path d="M-3 9.2 V2.6 Q0 0.4 3 2.6 V9.2 Z" fill="#6d5a48" stroke="#3e2414" stroke-width="0.8" stroke-linejoin="round"/><circle cx="0" cy="5.6" r="2.1" fill="#b9bfc4" stroke="#3e2414" stroke-width="0.7"/><circle cx="0" cy="5.6" r="1.3" fill="#d9dee2" stroke="#3e2414" stroke-width="0.5"/><path d="M0 4.3 V6.9 M-1.3 5.6 H1.3" fill="none" stroke="#7b848c" stroke-width="0.45" stroke-linecap="round"/><path d="M-13.6 12.6 L-13.0 11.4 H-10.399999999999999 L-9.8 12.6 Z" fill="#f2c14e" stroke="#8a6a10" stroke-width="0.55" stroke-linejoin="round"/><path d="M-12.799999999999999 11.6 H-10.6" fill="none" stroke="#ffe28a" stroke-width="0.45" stroke-linecap="round"/><path d="M-9.8 12.6 L-9.200000000000001 11.4 H-6.6000000000000005 L-6.000000000000001 12.6 Z" fill="#f2c14e" stroke="#8a6a10" stroke-width="0.55" stroke-linejoin="round"/><path d="M-9.0 11.6 H-6.800000000000001" fill="none" stroke="#ffe28a" stroke-width="0.45" stroke-linecap="round"/><path d="M-11.7 11.4 L-11.1 10.200000000000001 H-8.5 L-7.8999999999999995 11.4 Z" fill="#f2c14e" stroke="#8a6a10" stroke-width="0.55" stroke-linejoin="round"/><path d="M-10.899999999999999 10.4 H-8.7" fill="none" stroke="#ffe28a" stroke-width="0.45" stroke-linecap="round"/>`;
SHAPES.uraniumstore = `<ellipse cx="0.5" cy="11.2" rx="13.5" ry="2.6" fill="#000" opacity="0.22"/><path d="M-13.6 10 Q-13.6 -1 -6 -6.4 H6 Q13.6 -1 13.6 10 Z" fill="#a3a9ad" stroke="#3e2414" stroke-width="1" stroke-linejoin="round"/><path d="M6 -6.4 Q13.6 -1 13.6 10 H9.4 Q9.4 0 4 -6.4 Z" fill="#868d92" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-13.6 10 Q-13.6 -1 -6 -6.4 H6 Q13.6 -1 13.6 10" fill="none" stroke="#3e2414" stroke-width="1"/><path d="M-11 3 Q-10 -2.6 -5 -5.2" fill="none" stroke="#c8cdd0" stroke-width="0.9" stroke-linecap="round"/><path d="M-4.4 10 V1.2 H4.4 V10 Z" fill="#5d6468" stroke="#3e2414" stroke-width="0.9" stroke-linejoin="round"/><path d="M-4.4 1.2 H4.4 V2.1 H-4.4 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-4.4 3.0 H4.4 V3.9000000000000004 H-4.4 Z" fill="#2a2a2a" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-4.4 4.8 H4.4 V5.7 H-4.4 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-4.4 6.6000000000000005 H4.4 V7.5 H-4.4 Z" fill="#2a2a2a" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-4.4 8.4 H4.4 V9.3 H-4.4 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0" stroke-linejoin="round"/><path d="M-4.4 10 V1.2 H4.4 V10 Z" fill="none" stroke="#3e2414" stroke-width="0.9" stroke-linejoin="round"/><circle cx="0" cy="-2.4" r="3.1" fill="#f2d04a" stroke="#3e2414" stroke-width="0.8"/><path d="M0.53 -1.49 L1.30 -0.15 A2.6 2.6 0 0 1 -1.30 -0.15 L-0.53 -1.49 A1.0556 1.0556 0 0 0 0.53 -1.49 Z" fill="#1c1a18"/><path d="M-1.06 -2.40 L-2.60 -2.40 A2.6 2.6 0 0 1 -1.30 -4.65 L-0.53 -3.31 A1.0556 1.0556 0 0 0 -1.06 -2.40 Z" fill="#1c1a18"/><path d="M0.53 -3.31 L1.30 -4.65 A2.6 2.6 0 0 1 2.60 -2.40 L1.06 -2.40 A1.0556 1.0556 0 0 0 0.53 -3.31 Z" fill="#1c1a18"/><circle cx="0" cy="-2.4" r="0.7280000000000001" fill="#1c1a18"/><path d="M-12.6 5.4 V10.0 A1.7 0.6 0 0 0 -9.2 10.0 V5.4 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><ellipse cx="-10.9" cy="5.4" rx="1.7" ry="0.6" fill="#f4d860" stroke="#3e2414" stroke-width="0.6"/><path d="M-12.6 7.0 A1.7 0.6 0 0 0 -9.2 7.0 M-12.6 8.600000000000001 A1.7 0.6 0 0 0 -9.2 8.600000000000001" fill="none" stroke="#a88a1a" stroke-width="0.45" stroke-linecap="round"/><path d="M-10.68 8.18 L-10.38 8.71 A1.05 1.05 0 0 1 -11.43 8.71 L-11.12 8.18 A0.435 0.435 0 0 0 -10.68 8.18 Z" fill="#1c1a18"/><path d="M-11.34 7.80 L-11.95 7.80 A1.05 1.05 0 0 1 -11.43 6.89 L-11.12 7.42 A0.435 0.435 0 0 0 -11.34 7.80 Z" fill="#1c1a18"/><path d="M-10.68 7.42 L-10.38 6.89 A1.05 1.05 0 0 1 -9.85 7.80 L-10.46 7.80 A0.435 0.435 0 0 0 -10.68 7.42 Z" fill="#1c1a18"/><circle cx="-10.9" cy="7.800000000000001" r="0.3" fill="#1c1a18"/><path d="M-9 5.8 V10.399999999999999 A1.7 0.6 0 0 0 -5.6 10.399999999999999 V5.8 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><ellipse cx="-7.3" cy="5.8" rx="1.7" ry="0.6" fill="#f4d860" stroke="#3e2414" stroke-width="0.6"/><path d="M-9 7.4 A1.7 0.6 0 0 0 -5.6 7.4 M-9 9.0 A1.7 0.6 0 0 0 -5.6 9.0" fill="none" stroke="#a88a1a" stroke-width="0.45" stroke-linecap="round"/><path d="M-7.08 8.58 L-6.77 9.11 A1.05 1.05 0 0 1 -7.82 9.11 L-7.52 8.58 A0.435 0.435 0 0 0 -7.08 8.58 Z" fill="#1c1a18"/><path d="M-7.73 8.20 L-8.35 8.20 A1.05 1.05 0 0 1 -7.83 7.29 L-7.52 7.82 A0.435 0.435 0 0 0 -7.73 8.20 Z" fill="#1c1a18"/><path d="M-7.08 7.82 L-6.77 7.29 A1.05 1.05 0 0 1 -6.25 8.20 L-6.87 8.20 A0.435 0.435 0 0 0 -7.08 7.82 Z" fill="#1c1a18"/><circle cx="-7.3" cy="8.2" r="0.3" fill="#1c1a18"/><path d="M8.8 5.6 V10.2 A1.7 0.6 0 0 0 12.200000000000001 10.2 V5.6 Z" fill="#e8c43a" stroke="#3e2414" stroke-width="0.7" stroke-linejoin="round"/><ellipse cx="10.5" cy="5.6" rx="1.7" ry="0.6" fill="#f4d860" stroke="#3e2414" stroke-width="0.6"/><path d="M8.8 7.199999999999999 A1.7 0.6 0 0 0 12.200000000000001 7.199999999999999 M8.8 8.8 A1.7 0.6 0 0 0 12.200000000000001 8.8" fill="none" stroke="#a88a1a" stroke-width="0.45" stroke-linecap="round"/><path d="M10.72 8.38 L11.03 8.91 A1.05 1.05 0 0 1 9.97 8.91 L10.28 8.38 A0.435 0.435 0 0 0 10.72 8.38 Z" fill="#1c1a18"/><path d="M10.06 8.00 L9.45 8.00 A1.05 1.05 0 0 1 9.97 7.09 L10.28 7.62 A0.435 0.435 0 0 0 10.06 8.00 Z" fill="#1c1a18"/><path d="M10.72 7.62 L11.03 7.09 A1.05 1.05 0 0 1 11.55 8.00 L10.94 8.00 A0.435 0.435 0 0 0 10.72 7.62 Z" fill="#1c1a18"/><circle cx="10.5" cy="8.0" r="0.3" fill="#1c1a18"/>`;
// the badge of a storage building's level: gold bars on a dark plaque, top left
const lvlBadge = n => `<g><rect x="-14.6" y="-14.6" width="${2.6 + n * 2.4}" height="5.4" rx="1.4" fill="#2a1a0e" opacity="0.88"/>${Array.from({ length: n }, (_, k) => `<path d="M${-13.4 + k * 2.4} -10.4 L${-12.6 + k * 2.4} -13.4 H${-11.6 + k * 2.4} L${-12.4 + k * 2.4} -10.4 Z" fill="#f2c14e"/>`).join('')}</g>`;
for (const k of ['lumberyard', 'stoneyard', 'warehouse', 'chipstore', 'batterystore', 'oiltanks', 'fueltanks', 'watertower', 'vault', 'uraniumstore']) { SHAPES[k + '2'] = SHAPES[k] + lvlBadge(2); SHAPES[k + '3'] = SHAPES[k] + lvlBadge(3); }
// (1.65) statues the people raise to you: seven looks, one for each kind of great deed (owner: "multiple versions")
const STB = (w = 6) => `<rect x="${-w - 1.5}" y="11.4" width="${2 * w + 3}" height="2.6" rx="0.6" fill="#9d968a" stroke="#262b33" stroke-width="0.9"/>
<rect x="${-w}" y="4.2" width="${2 * w}" height="7.4" fill="#c4bcab" stroke="#262b33" stroke-width="0.9"/>
<rect x="${-w - 0.8}" y="2.8" width="${2 * w + 1.6}" height="2" rx="0.5" fill="#d8d1c1" stroke="#262b33" stroke-width="0.8"/>
<rect x="-2.6" y="6.6" width="5.2" height="2.6" rx="0.3" fill="#8a7448" stroke="#262b33" stroke-width="0.5"/>`;
const stFig = (c, dark) => `<path d="M-2.9 -6.4 Q0 -7.6 2.9 -6.4 L2.3 -0.6 L3.3 2.9 L-3.3 2.9 L-2.3 -0.6 Z" fill="${c}" stroke="#262b33" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-2.3 -0.6 L2.3 -0.6" stroke="${dark}" stroke-width="0.7"/>
<circle cx="0" cy="-8.8" r="2.1" fill="${c}" stroke="#262b33" stroke-width="0.8"/>`;
const STATUE_SHAPES = {
  // the Statue of Plenty (a great golden age): a gilded monarch with a crown, a sheaf of wheat held high
  statue1: STB() + stFig('#e3b23c', '#b98a22') + `<path d="M-1.9 -10.6 L-1.9 -12.4 L-0.95 -11.3 L0 -12.8 L0.95 -11.3 L1.9 -12.4 L1.9 -10.6 Z" fill="#f4d264" stroke="#262b33" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M2.6 -5.8 L5.2 -9.8" stroke="#262b33" stroke-width="1.9" stroke-linecap="round"/><path d="M2.6 -5.8 L5.2 -9.8" stroke="#e3b23c" stroke-width="1" stroke-linecap="round"/>
<path d="M5.4 -9.4 L6.6 -14.4 M5.4 -9.4 L4.6 -14.6 M5.4 -9.4 L7.9 -13.2 M5.4 -9.4 L3.4 -13.4" stroke="#262b33" stroke-width="0.6"/>
<ellipse cx="6.6" cy="-14.4" rx="0.7" ry="1.4" fill="#f4d264" stroke="#262b33" stroke-width="0.5"/><ellipse cx="4.6" cy="-14.6" rx="0.7" ry="1.4" fill="#f4d264" stroke="#262b33" stroke-width="0.5"/>
<ellipse cx="7.9" cy="-13.1" rx="0.7" ry="1.3" transform="rotate(30 7.9 -13.1)" fill="#f4d264" stroke="#262b33" stroke-width="0.5"/><ellipse cx="3.4" cy="-13.4" rx="0.7" ry="1.3" transform="rotate(-30 3.4 -13.4)" fill="#f4d264" stroke="#262b33" stroke-width="0.5"/>`,
  // the Victory Rider (a great conquest): a bronze rider on a rearing horse, sword raised
  statue2: STB(8) + `<path d="M-5.2 -1.6 Q-8 -0.4 -7.6 2.6" fill="none" stroke="#262b33" stroke-width="1.3" stroke-linecap="round"/>
<path d="M-4 0.6 L-4.6 2.9 M-2.6 0.9 L-2.4 2.9 M3.2 0.9 L3.4 2.9" stroke="#262b33" stroke-width="1.5" stroke-linecap="round"/><path d="M-4 0.6 L-4.6 2.9 M-2.6 0.9 L-2.4 2.9 M3.2 0.9 L3.4 2.9" stroke="#6f9585" stroke-width="0.7" stroke-linecap="round"/>
<path d="M4 0.4 L5.9 -0.4 L6.3 1.4" fill="none" stroke="#262b33" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 0.4 L5.9 -0.4 L6.3 1.4" fill="none" stroke="#6f9585" stroke-width="0.7" stroke-linecap="round" stroke-linejoin="round"/>
<ellipse cx="-0.4" cy="-1" rx="5.4" ry="2.5" fill="#6f9585" stroke="#262b33" stroke-width="0.8"/>
<path d="M2.6 -2.4 L5.2 -7.4 L8.7 -6.3 L8.3 -5 L6.3 -5.3 L4.6 -0.8 Z" fill="#6f9585" stroke="#262b33" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M3.4 -3.4 L5.4 -7.6" stroke="#46695b" stroke-width="0.9"/><path d="M5.6 -7.4 L6 -8.6 L6.6 -7.2" fill="#6f9585" stroke="#262b33" stroke-width="0.5"/>
<path d="M-2 -2.8 L-1.4 -7.8 L1 -7.8 L1.2 -2.6 Z" fill="#6f9585" stroke="#262b33" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-0.6 -2.4 L-1.2 0.2" stroke="#262b33" stroke-width="1.3" stroke-linecap="round"/>
<circle cx="-0.2" cy="-9.6" r="1.8" fill="#6f9585" stroke="#262b33" stroke-width="0.8"/>
<path d="M0.8 -7.2 L3 -9.8 L3 -14.4" fill="none" stroke="#262b33" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 -10.2 L3 -14.4" stroke="#d9dee3" stroke-width="0.8" stroke-linecap="round"/><path d="M2 -10.2 L4 -10.2" stroke="#262b33" stroke-width="0.8"/>`,
  // the Arch of Triumph (a great defence against a far stronger foe): a stone arch, a gilded chariot on top, banners
  statue3: `<rect x="-11.5" y="11.4" width="23" height="2.6" rx="0.6" fill="#9d968a" stroke="#262b33" stroke-width="0.9"/>
<path d="M-10 11.4 L-10 -4 L10 -4 L10 11.4 L4 11.4 L4 4 Q4 -0.4 0 -0.4 Q-4 -0.4 -4 4 L-4 11.4 Z" fill="#d6cfbf" stroke="#262b33" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="-11" y="-6.4" width="22" height="2.6" rx="0.4" fill="#e6dfd0" stroke="#262b33" stroke-width="0.8"/>
<path d="M-8.2 -2.4 L-8.2 9 M8.2 -2.4 L8.2 9" stroke="#b1a995" stroke-width="0.8"/>
<path d="M-3.4 -8.4 Q-3.6 -12 0 -12.4 M3.4 -8.4 Q3.6 -12 0 -12.4" fill="none" stroke="#262b33" stroke-width="1.6"/><path d="M-3.4 -8.4 Q-3.6 -12 0 -12.4 M3.4 -8.4 Q3.6 -12 0 -12.4" fill="none" stroke="#6aa84f" stroke-width="0.8"/>
<path d="M-3.4 -9.4 l-1.2 -0.3 M-3.1 -10.8 l-1.1 -0.6 M-2.2 -11.8 l-0.8 -0.9 M3.4 -9.4 l1.2 -0.3 M3.1 -10.8 l1.1 -0.6 M2.2 -11.8 l0.8 -0.9" stroke="#6aa84f" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-1.6 -6.4 L-1.6 -8.2 L1.6 -8.2 L1.6 -6.4 Z" fill="#e3b23c" stroke="#262b33" stroke-width="0.6"/><circle cx="0" cy="-9.6" r="1.3" fill="#e3b23c" stroke="#262b33" stroke-width="0.6"/>
<path d="M-8.2 -6.4 L-8.2 -12.6 M8.2 -6.4 L8.2 -12.6" stroke="#262b33" stroke-width="0.7"/>
<path d="M-8.2 -12.6 L-5 -11.6 L-8.2 -10.6 Z M8.2 -12.6 L11.4 -11.6 L8.2 -10.6 Z" fill="#d8403a" stroke="#262b33" stroke-width="0.5" stroke-linejoin="round"/>`,
  // the Star-Gazer (worlds that feed themselves): a silver figure holding up a ringed world
  statue4: STB() + stFig('#c7cfd9', '#9aa4b1') + `<path d="M-2.4 -5.8 L-3.6 -10.4 M2.4 -5.8 L3.6 -10.4" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -5.8 L-3.6 -10.4 M2.4 -5.8 L3.6 -10.4" stroke="#c7cfd9" stroke-width="0.9" stroke-linecap="round"/>
<circle cx="0" cy="-12.6" r="2.6" fill="#5d8fcf" stroke="#262b33" stroke-width="0.8"/><path d="M-1.6 -13.6 Q-0.4 -12.2 1.2 -13.4" fill="none" stroke="#7fbf73" stroke-width="0.9"/>
<ellipse cx="0" cy="-12.4" rx="5" ry="1.2" transform="rotate(-14 0 -12.4)" fill="none" stroke="#262b33" stroke-width="1.3"/><ellipse cx="0" cy="-12.4" rx="5" ry="1.2" transform="rotate(-14 0 -12.4)" fill="none" stroke="#e8ecf1" stroke-width="0.6"/>
<circle cx="-7.4" cy="-7" r="0.5" fill="#f4d264"/><circle cx="7.6" cy="-4.4" r="0.45" fill="#f4d264"/><circle cx="6.4" cy="-13.8" r="0.4" fill="#f4d264"/>`,
  // the Gardener of Worlds (a planet made to breathe): a bronze figure planting a sapling, in a fountain's basin
  statue5: `<ellipse cx="0" cy="11.6" rx="11.5" ry="2.6" fill="#9d968a" stroke="#262b33" stroke-width="0.9"/><ellipse cx="0" cy="10.6" rx="10" ry="2" fill="#6fb3d6" stroke="#262b33" stroke-width="0.8"/>
<rect x="-3.6" y="3.4" width="7.2" height="7.4" fill="#c4bcab" stroke="#262b33" stroke-width="0.9"/><rect x="-4.4" y="2.2" width="8.8" height="1.8" rx="0.5" fill="#d8d1c1" stroke="#262b33" stroke-width="0.8"/>
<path d="M-6 8.6 Q-7.6 6.4 -6.4 4.6 M6 8.6 Q7.6 6.4 6.4 4.6" fill="none" stroke="#9fd3ec" stroke-width="0.9" stroke-linecap="round"/>` + stFig('#8a7b4e', '#6c5f3a').replace(/-6\.4/g, '-7.4') + `<path d="M2.6 -6 L4.8 -3.4" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M2.6 -6 L4.8 -3.4" stroke="#8a7b4e" stroke-width="0.9" stroke-linecap="round"/>
<path d="M5.4 -2.6 L5.4 -11.4" stroke="#6b4a2b" stroke-width="0.9"/><circle cx="5.4" cy="-12.4" r="2.4" fill="#5aa043" stroke="#262b33" stroke-width="0.7"/><circle cx="3.8" cy="-10.4" r="1.6" fill="#6cbb52" stroke="#262b33" stroke-width="0.6"/><circle cx="7.1" cy="-10.2" r="1.6" fill="#6cbb52" stroke="#262b33" stroke-width="0.6"/>`,
  // the Rebuilder (a territory that rose again after a great disaster): a bronze figure with a raised hammer on cracked stone
  statue6: STB() + `<path d="M-4.6 4.4 L-3 6.6 L-4.2 8.6 L-2.6 11.4 M3.6 4.4 L2.4 7.2 L3.8 9.4" fill="none" stroke="#5e584d" stroke-width="0.7" stroke-linejoin="round"/>` + stFig('#a06a3c', '#7d5130') + `<path d="M-2.4 -5.6 L-5.2 -9.6" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -5.6 L-5.2 -9.6" stroke="#a06a3c" stroke-width="0.9" stroke-linecap="round"/>
<path d="M-5.6 -9.2 L-6.8 -13.6" stroke="#6b4a2b" stroke-width="1" stroke-linecap="round"/><rect x="-9.4" y="-15" width="5.6" height="2.6" rx="0.5" transform="rotate(-16 -6.6 -13.7)" fill="#7a828c" stroke="#262b33" stroke-width="0.7"/>
<path d="M2.4 -5.6 L3.6 -1.4" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M2.4 -5.6 L3.6 -1.4" stroke="#a06a3c" stroke-width="0.9" stroke-linecap="round"/>
<rect x="2.6" y="-1.4" width="3.4" height="2.2" fill="#c4bcab" stroke="#262b33" stroke-width="0.6"/>`,
  // Liberty (a realm that broke free of its overlord): a patina figure with a torch held high, a broken chain at its feet
  statue7: STB() + stFig('#7fb7a5', '#5d9583') + `<path d="M2.4 -5.8 L4 -12" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M2.4 -5.8 L4 -12" stroke="#7fb7a5" stroke-width="0.9" stroke-linecap="round"/>
<path d="M3.2 -12.2 L4.9 -12.2 L4.5 -13.4 L3.6 -13.4 Z" fill="#e3b23c" stroke="#262b33" stroke-width="0.5"/>
<path d="M4.05 -13.4 Q2.4 -15 3.6 -16.8 Q4.2 -15.4 5 -16 Q6 -14.6 4.05 -13.4 Z" fill="#f08a2c" stroke="#262b33" stroke-width="0.5" stroke-linejoin="round"/><path d="M4.1 -13.8 Q3.6 -14.8 4.2 -15.4 Q4.8 -14.6 4.1 -13.8 Z" fill="#ffd25a"/>
<path d="M-2.4 -5.8 L-3.2 -1.4" stroke="#262b33" stroke-width="1.8" stroke-linecap="round"/><path d="M-2.4 -5.8 L-3.2 -1.4" stroke="#7fb7a5" stroke-width="0.9" stroke-linecap="round"/>
<ellipse cx="-5.6" cy="2.2" rx="1.3" ry="0.8" fill="none" stroke="#5e6670" stroke-width="0.7"/><ellipse cx="-3.8" cy="2.4" rx="1.3" ry="0.8" fill="none" stroke="#5e6670" stroke-width="0.7"/><ellipse cx="4.4" cy="2.3" rx="1.3" ry="0.8" fill="none" stroke="#5e6670" stroke-width="0.7"/>`,
};
Object.assign(SHAPES, STATUE_SHAPES);
Object.assign(SHAPES, {
  "food": "<g transform=\"translate(-3 -2) scale(0.89)\"><g transform=\"translate(0.6 0.8) scale(0.93)\"><ellipse cx=\"0\" cy=\"13.2\" rx=\"5\" ry=\"1.4\" fill=\"#000\" opacity=\"0.18\"/><path d=\"M-3.4 14 Q-2.6 8 0.6 2\" stroke=\"#6e4810\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M-3.4 14 Q-2.6 8 0.6 2\" stroke=\"#c2902e\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M-2.6 9.4 Q-8.6 7.6 -10.4 1.8 Q-5 3.4 -2.4 7.6 Z\" fill=\"#a8c24a\" stroke=\"#6e4810\" stroke-width=\"0.7\" stroke-linejoin=\"round\"/>\n<path d=\"M-3.4 7.6 Q-6.6 5.4 -8.8 3.2\" stroke=\"#d6e486\" stroke-width=\"0.5\" fill=\"none\"/><g transform=\"translate(0.4 2.6) rotate(14)\"><path d=\"M-3.58 -3.28 L-5.40 -6.92\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M3.58 -3.28 L5.40 -6.92\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M-3.58 -6.58 L-5.40 -10.22\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M3.58 -6.58 L5.40 -10.22\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M-3.58 -9.88 L-5.40 -13.52\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M3.58 -9.88 L5.40 -13.52\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M-3.58 -13.18 L-5.40 -16.82\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M3.58 -13.18 L5.40 -16.82\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><path d=\"M0 -17.20 V-19.60\" stroke=\"#9a6a1c\" stroke-width=\"0.50\" stroke-linecap=\"round\"/><g transform=\"translate(-2.00 -1.60) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(2.00 -1.60) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(-2.00 -4.90) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(2.00 -4.90) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(-2.00 -8.20) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(2.00 -8.20) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(-2.00 -11.50) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(2.00 -11.50) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(0 -14.40)\"><ellipse rx=\"1.66\" ry=\"2.66\" fill=\"#6e4810\" stroke=\"#6e4810\" stroke-width=\"1.4\"/></g><g transform=\"translate(-2.00 -1.60) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#f6cf5e\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(2.00 -1.60) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#e2a93a\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(-2.00 -4.90) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#f6cf5e\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(2.00 -4.90) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#e2a93a\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(-2.00 -8.20) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#f6cf5e\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(2.00 -8.20) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#e2a93a\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(-2.00 -11.50) rotate(-40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#f6cf5e\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(2.00 -11.50) rotate(40)\"><ellipse rx=\"1.75\" ry=\"2.80\" fill=\"#e2a93a\"/><path d=\"M-0.61 -1.40 Q-0.96 0 -0.35 1.54\" stroke=\"#fde9a6\" stroke-width=\"0.55\" fill=\"none\" stroke-linecap=\"round\"/></g><g transform=\"translate(0 -14.40)\"><ellipse rx=\"1.66\" ry=\"2.66\" fill=\"#f6cf5e\"/></g></g></g></g><g transform=\"translate(0 7) rotate(-14) scale(1.55)\"><path d=\"M-6 0Q-2 -6 5 -1L9 -4 8 0 9 4 5 1Q-2 6 -6 0\" fill=\"#60bed4\" stroke=\"#1b3544\" stroke-width=\"1.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-4 1Q0 2 4 0Q0 4 -4 1\" fill=\"#e1fbf8\" stroke=\"none\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-2.5\" cy=\"-0.4\" r=\"0.8\" fill=\"#1b3544\" stroke=\"none\" stroke-width=\"0.8\"/></g>",
  "fishhut": "<path d=\"M-13 0H13V10Q13 13 10 13H-10Q-13 13 -13 10Z\" fill=\"#428bc0\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 6q2 -1 4 0M6 10q2 -1 4 0M7 6h3\" fill=\"none\" stroke=\"#a9e6f6\" stroke-width=\"0.9\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 -2H10V4H-11Z M-4 4H3V13H-4Z\" fill=\"#ba8550\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 1H9M-4 7H3M-4 10H3\" fill=\"none\" stroke=\"#764720\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-4\" cy=\"12\" r=\"1.2\" fill=\"#e9bd7c\" stroke=\"#352a21\" stroke-width=\"0.8\"/><circle cx=\"3\" cy=\"12\" r=\"1.2\" fill=\"#e9bd7c\" stroke=\"#352a21\" stroke-width=\"0.8\"/><path d=\"M-11 -5H0V2H-11Z\" fill=\"#d8a85e\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 -4L-6 -12 2 -4Z\" fill=\"#edbd54\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-9 -5L-6 -10M-4 -5L-5 -8\" fill=\"none\" stroke=\"#a16c31\" stroke-width=\"0.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-8 2V-2H-5V2\" fill=\"#58402b\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-3 -2H-1V0H-3Z\" fill=\"#82def2\" stroke=\"#352a21\" stroke-width=\"0.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M1 5Q4 -10 11 -7\" fill=\"none\" stroke=\"#352a21\" stroke-width=\"1.3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M11 -7L9 8\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"0.55\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"9\" cy=\"8\" r=\"1.4\" fill=\"#f46136\" stroke=\"#352a21\" stroke-width=\"0.8\"/><path d=\"M8 8H10\" fill=\"none\" stroke=\"white\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
  "fishdock": "<path d=\"M-13 0H13V10Q13 13 10 13H-10Q-13 13 -13 10Z\" fill=\"#428bc0\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 6q2 -1 4 0M6 10q2 -1 4 0M7 6h3\" fill=\"none\" stroke=\"#a9e6f6\" stroke-width=\"0.9\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 -2H10V4H-11Z M-4 4H3V13H-4Z\" fill=\"#ba8550\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 1H9M-4 7H3M-4 10H3\" fill=\"none\" stroke=\"#764720\" stroke-width=\"0.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-4\" cy=\"12\" r=\"1.2\" fill=\"#e9bd7c\" stroke=\"#352a21\" stroke-width=\"0.8\"/><circle cx=\"3\" cy=\"12\" r=\"1.2\" fill=\"#e9bd7c\" stroke=\"#352a21\" stroke-width=\"0.8\"/><path d=\"M-12 -5H2V2H-12Z\" fill=\"#f7e1b0\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -5L-9 -11H-1L4 -5Z\" fill=\"#bd4c36\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 -1H-7V2H-10ZM-5 -3H0V0H-5Z\" fill=\"#69bcce\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M5 3V-11H13M5 -6L10 -11\" fill=\"none\" stroke=\"#352a21\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M12 -11V-5M8 -5L12 1 13 -5Z\" fill=\"#9bc8c3\" stroke=\"#1b3544\" stroke-width=\"0.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M7 -5H14\" fill=\"none\" stroke=\"#352a21\" stroke-width=\"1.1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-9\" cy=\"4\" r=\"2.4\" fill=\"#ef6635\" stroke=\"#352a21\" stroke-width=\"0.8\"/><circle cx=\"-9\" cy=\"4\" r=\"1.1\" fill=\"#fff8e6\" stroke=\"#352a21\" stroke-width=\"0.8\"/>",
  "fishery": "<path d=\"M-13 0H13V10Q13 13 10 13H-10Q-13 13 -13 10Z\" fill=\"#428bc0\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 6q2 -1 4 0M6 10q2 -1 4 0M7 6h3\" fill=\"none\" stroke=\"#a9e6f6\" stroke-width=\"0.9\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 0H13V5H-13Z\" fill=\"#acb7b6\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 5V9M11 5V9\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-9 2H8\" fill=\"none\" stroke=\"#f4e8bb\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12 1V-7L-7 -11 -2 -7V-10L4 -6V1Z\" fill=\"#e6cf9e\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 -7L-7 -11 -2 -7V-10L4 -6\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 -5H1V-2H-10Z\" fill=\"#82def2\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M6 1V-11L13 -8M6 -6L10 -9\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M6 0V-11L13 -8M6 -6L10 -9\" fill=\"none\" stroke=\"#f3b53e\" stroke-width=\"1.65\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M13 -8V-3q-2 2 -2 0\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"0.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><g transform=\"translate(-2 7) scale(0.88)\"><path d=\"M-6 0Q-2 -6 5 -1L9 -4 8 0 9 4 5 1Q-2 6 -6 0\" fill=\"#60bed4\" stroke=\"#1b3544\" stroke-width=\"1.2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-4 1Q0 2 4 0Q0 4 -4 1\" fill=\"#e1fbf8\" stroke=\"none\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-2.5\" cy=\"-0.4\" r=\"0.8\" fill=\"#1b3544\" stroke=\"none\" stroke-width=\"0.8\"/></g>",
  "fishplant": "<path d=\"M-13 0H13V10Q13 13 10 13H-10Q-13 13 -13 10Z\" fill=\"#428bc0\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 6q2 -1 4 0M6 10q2 -1 4 0M7 6h3\" fill=\"none\" stroke=\"#a9e6f6\" stroke-width=\"0.9\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 0H13V5H-13Z\" fill=\"#acb7b6\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 5V9M11 5V9\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"2\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-9 2H8\" fill=\"none\" stroke=\"#f4e8bb\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12 1V-9H-5V-13H1V-4H11V1Z\" fill=\"#d7e4e9\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 -9H-4M-6 -13H2M1 -4H11\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"1.7\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 -6H-3V-3H-10Z\" fill=\"#82def2\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-9 1H-2V-1H-9Z\" fill=\"#4d718c\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M6 1V-11L13 -8M6 -6L10 -9\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"3\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M6 0V-11L13 -8M6 -6L10 -9\" fill=\"none\" stroke=\"#f3b53e\" stroke-width=\"1.65\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M13 -8V-3q-2 2 -2 0\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"0.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 5H10V11H-10Z\" fill=\"#394d58\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-8 6V10M-5 6V10M-2 6V10M1 6V10M4 6V10M7 6V10\" fill=\"none\" stroke=\"#b4c5ca\" stroke-width=\"1.4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-2\" cy=\"-10\" r=\"1\" fill=\"#f3553b\" stroke=\"#352a21\" stroke-width=\"0.8\"/>",
  "catch1": "<path d=\"M-4 1V-10L5 0Z\" fill=\"#ffedbb\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-5 0L-10 8\" fill=\"none\" stroke=\"#352a21\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 3L13 1 8 8H-9Z\" fill=\"#ba7442\" stroke=\"#1b3544\" stroke-width=\"1.35\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 5L9 4\" fill=\"none\" stroke=\"#fdf0cc\" stroke-width=\"1.15\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 10Q-6 9 0 10T13 9\" fill=\"none\" stroke=\"#d6f6ff\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
  "catch2": "<path d=\"M-10 3V-4H0V2\" fill=\"#fff0d3\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 -4H1M-5 -4V-10\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-8 -2H-3V0H-8Z\" fill=\"#82def2\" stroke=\"#1b3544\" stroke-width=\"0.65\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-5 -10L1 -8 -5 -6Z\" fill=\"#f46b3b\" stroke=\"#352a21\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-13 3L13 1 8 8H-9Z\" fill=\"#267990\" stroke=\"#1b3544\" stroke-width=\"1.35\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 5L9 4\" fill=\"none\" stroke=\"#fdf0cc\" stroke-width=\"1.15\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 10Q-6 9 0 10T13 9\" fill=\"none\" stroke=\"#d6f6ff\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>",
  "catch3": "<path d=\"M-10 3V-4H0V2\" fill=\"#fff0d3\" stroke=\"#1b3544\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-11 -4H1M-5 -4V-10\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-8 -2H-3V0H-8Z\" fill=\"#82def2\" stroke=\"#1b3544\" stroke-width=\"0.65\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M3 1V-9L12 -5V0M3 -4L8 -7\" fill=\"none\" stroke=\"#1b3544\" stroke-width=\"1.8\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-5\" cy=\"-10\" r=\"2\" fill=\"#eee\" stroke=\"#352a21\" stroke-width=\"0.8\"/><path d=\"M-13 3L13 1 8 8H-9Z\" fill=\"#cb493b\" stroke=\"#1b3544\" stroke-width=\"1.35\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-10 5L9 4\" fill=\"none\" stroke=\"#fdf0cc\" stroke-width=\"1.15\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 10Q-6 9 0 10T13 9\" fill=\"none\" stroke=\"#d6f6ff\" stroke-width=\"1\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>"
});
const SVG = {}, SPR = {}, RAS = {};
for (const [name, inner] of Object.entries(SHAPES)) {
  SVG[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30" width="64" height="64">${inner}</svg>`;
  const img = new Image();
  img.onload = () => {
    RAS[name] = [128, 40].map(px => {
      const c = document.createElement('canvas');
      c.width = c.height = px;
      c.getContext('2d').drawImage(img, 0, 0, px, px);
      return c;
    });
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[name]);
  SPR[name] = img;
}
const DEP_SPRITE = { forest: 'tree', stone: 'rock', iron: 'ore', gold: 'goldI', oil: 'oilI', wheat: 'wheat', uranium: 'uranI', silicon: 'siliconI', cobalt: 'cobaltI' };
const DEP_RES = { forest: 'wood', stone: 'stone', iron: 'iron', gold: 'gold', oil: 'oil', wheat: 'wheat', uranium: 'uranium', silicon: 'silicon', cobalt: 'cobalt' };
const DEP_KINDS = ['forest', 'stone', 'iron', 'gold', 'oil', 'wheat', 'uranium', 'silicon', 'cobalt'];
const DEP_COLOR = { forest: '#3f7a35', stone: '#a7adb3', iron: '#a8654a', gold: '#e8c040', oil: '#23262b', wheat: '#e0bc4e', uranium: '#7ee05a', silicon: '#d8dde6', cobalt: '#3b62c4' };
const BLD_CODE = { laserarray: 88, arraystation: 89, settlement: 1, station: 3, port: 4, burner: 6, rig: 7, solar: 8, cabin: 9, camp: 10, silo: 11, mortar: 12, airdef: 13, turret: 14,
  fishhut: 81, fishdock: 82, fishery: 83, fishplant: 84, farm: 15, farm2: 16, farm3: 17, farm4: 73, statue1: 74, statue2: 75, statue3: 76, statue4: 77, statue5: 78, statue6: 79, statue7: 80, derrick: 18, oilplant: 19, airport: 20, base: 21, fort: 22, reactor: 23, pad: 24, drill: 25, lpad: 26, terraformer: 27, receiver: 28, refinery: 29, chipfab: 30, datacenter: 31, computer: 32, rocketfab: 33, university: 34, telescope: 35, radioscope: 36, radioarray: 37, greatscope: 38, observatory: 39, granary: 40, melter: 41, recycler: 42, geoplant: 85, growfarm: 86, seismo: 87,
  lumberyard: 43, lumberyard2: 44, lumberyard3: 45, stoneyard: 46, stoneyard2: 47, stoneyard3: 48, warehouse: 49, warehouse2: 50, warehouse3: 51, chipstore: 52, chipstore2: 53, chipstore3: 54, batterystore: 55, batterystore2: 56, batterystore3: 57, oiltanks: 58, oiltanks2: 59, oiltanks3: 60, fueltanks: 61, fueltanks2: 62, fueltanks3: 63, watertower: 64, watertower2: 65, watertower3: 66, vault: 67, vault2: 68, vault3: 69, uraniumstore: 70, uraniumstore2: 71, uraniumstore3: 72 };   // (v104: storage buildings)
const BLD_COLOR = { laserarray:'#8f6ad8', arraystation:'#c9d3de', fishhut:'#d99b49', fishdock:'#b55031', fishery:'#6ecad4', fishplant:'#d9eef5', settlement: '#de6d4c', station: '#8f979f', port: '#a67c52',
  burner: '#8a5a44', rig: '#e0a93a', solar: '#1d3e78', cabin: '#a0683e', camp: '#c9a66b', silo: '#6c7480', mortar: '#8f7a52', airdef: '#4f7f8c', turret: '#6f7a4a',
  farm: '#d9b24a', farm2: '#e0bc4e', farm3: '#e8c652', farm4: '#f0cf55', statue1: '#e3b23c', statue2: '#6f9585', statue3: '#d6cfbf', statue4: '#c7cfd9', statue5: '#6fb3d6', statue6: '#a06a3c', statue7: '#7fb7a5', derrick: '#2b2f36', oilplant: '#4a4f57', airport: '#59616b', base: '#6f7a4a', fort: '#9aa1a8', reactor: '#cfd6dc', pad: '#b3b9be', drill: '#dfe8ef', lpad: '#8f979f', terraformer: '#5aa05a', receiver: '#e8d27a', refinery: '#b9c0ca', chipfab: '#2f8f5a', datacenter: '#3a4250', computer: '#9fd0ff', rocketfab: '#c9ced4', university: '#c9a96a', telescope: '#8a6a3a', radioscope: '#d8dde2', radioarray: '#c8ced4', greatscope: '#e8ecf0', observatory: '#f0f0ea', granary: '#c49a5a', geoplant: '#ff8a3a', growfarm: '#c45cff', seismo: '#d8a45a', melter: '#5fc4f0', recycler: '#cfd8e2',
  lumberyard: '#a8743e', lumberyard2: '#a8743e', lumberyard3: '#a8743e', stoneyard: '#b3ada0', stoneyard2: '#b3ada0', stoneyard3: '#b3ada0', warehouse: '#a8553a', warehouse2: '#a8553a', warehouse3: '#a8553a', chipstore: '#e3e8ec', chipstore2: '#e3e8ec', chipstore3: '#e3e8ec', batterystore: '#4a9a5a', batterystore2: '#4a9a5a', batterystore3: '#4a9a5a', oiltanks: '#c9ced2', oiltanks2: '#c9ced2', oiltanks3: '#c9ced2', fueltanks: '#eef3f7', fueltanks2: '#eef3f7', fueltanks3: '#eef3f7', watertower: '#4d8fc4', watertower2: '#4d8fc4', watertower3: '#4d8fc4', vault: '#d8ccb0', vault2: '#d8ccb0', vault3: '#d8ccb0', uraniumstore: '#9aa0a3', uraniumstore2: '#9aa0a3', uraniumstore3: '#9aa0a3' };
// which building stands on tile i (an index kept beside the list; rebuilt when anything is removed)
let bldVer = 0;
const bldMaps = new WeakMap();                     // each world's building list → its index (so swapping worlds keeps them)
function buildingAt(i) {
  if (!building[i]) return null;
  let M = bldMaps.get(game.buildings);
  if (!M || M.ver !== bldVer) { M = { ver: bldVer, map: new Map() }; bldMaps.set(game.buildings, M); }
  const bldMap = M.map;
  let b = bldMap.get(i);
  if (!b || b.i !== i) { b = game.buildings.find(q => q.i === i) || null; if (b) bldMap.set(i, b); }
  return b;
}
// the buildings that have a construction site, in list order: worked out once per step (and again whenever a building
// is added, removed or upgraded), instead of once for every hauler looking for work
let siteKey = '', siteArr = null, siteList = [];
function siteBlds() {
  const B = game.buildings, key = B.length + ':' + bldVer + ':' + typeVer + ':' + game.time + ':' + WORLD;
  if (siteArr !== B || siteKey !== key) { siteList = B.filter(b => b.site); siteArr = B; siteKey = key; }
  return siteList;
}
// the buildings of each type, in list order (an index beside the list, rebuilt whenever the list changes: a building
// added, removed, upgraded in place, or another world's list swapped in). Callers still make all their own checks:
// this only spares them from looking at every building in a big realm.
let typeVer = 0, byTypeArr = null, byTypeLen = -1, byTypeBV = -1, byTypeTV = -1, byTypeMap = new Map();
const byTypeIdx = new WeakMap(), NO_BLDS = Object.freeze([]);   // each world's building list → its index (kept across world swaps)
function byType(t) {
  const B = game.buildings;
  if (byTypeArr !== B || byTypeLen !== B.length || byTypeBV !== bldVer || byTypeTV !== typeVer) {   // (plain numbers: this is asked very often)
    let X = byTypeIdx.get(B);
    if (!X || X.len !== B.length || X.bv !== bldVer || X.tv !== typeVer) {
      X = { len: B.length, bv: bldVer, tv: typeVer, map: new Map() };
      for (const b of B) { let L = X.map.get(b.type); if (!L) X.map.set(b.type, L = []); L.push(b); }
      byTypeIdx.set(B, X);
    }
    byTypeMap = X.map; byTypeArr = B; byTypeLen = B.length; byTypeBV = bldVer; byTypeTV = typeVer;
  }
  return byTypeMap.get(t) || NO_BLDS;
}
// several types at once, still in list order
function byTypes(...ts) {
  byType(ts[0]);                                   // (brings the index up to date)
  const k = '#' + ts.join('|');
  let L = byTypeMap.get(k);
  if (!L) { L = game.buildings.filter(b => ts.includes(b.type)); byTypeMap.set(k, L); }
  return L;
}
// the steps from `have` (or clear land) up to `type`, or null if `have` isn't below `type` on its ladder
function ladderSteps(type, have) {
  if (!have) return [type];                        // (1.59, owner) built straight away: just its own price
  const steps = [];
  for (let t = type; t;) {
    if (t === have) return steps;
    steps.unshift(t);
    const f = CFG.buildings[t].from;
    if (Array.isArray(f)) return f.includes(have) ? steps : null;   // a branching ladder (the mining rig): only from one of its bases
    t = f;
  }
  return have ? null : steps;
}
const RES_ICON = { wood: 'tree', stone: 'rock', iron: 'ore', oil: 'oilI', wheat: 'food', gold: 'goldI', uranium: 'uranI', silicon: 'siliconI', cobalt: 'cobaltI', chips: 'chipI', batteries: 'batteryI', rfuel: 'fuelI', water: 'waterI' };
const RESOURCES = ['wood', 'stone', 'iron', 'oil', 'wheat', 'uranium', 'gold', 'silicon', 'cobalt', 'chips', 'batteries', 'rfuel', 'water'];   // (v97: rocket fuel and water)   // what a domain stores
