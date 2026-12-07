'use strict';
// Game Trial · js/02-helpers-sprites.js · Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.
// Part 2 of 41 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  farm: `<rect x="-11" y="-8" width="25" height="21" fill="#000" opacity="0.2"/>
<rect x="-12.5" y="-0.5" width="25" height="12" rx="0.8" fill="#d9b24a" stroke="#6e4f16" stroke-width="1"/>
<path d="M-12 2.3 H12 M-12 5.5 H12 M-12 8.7 H12" stroke="#b08528" stroke-width="1.3"/>
<path d="M-12 1 H12 M-12 4.2 H12 M-12 7.4 H12" stroke="#f0d070" stroke-width="0.7" opacity="0.8"/>
<path d="M-1 -7 H6.5 V-0.5 H-1 Z" fill="#94362a" stroke="#4a1a12" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6 -11.5 H2 L7.5 -7 H-1 Z" fill="#5c3a2c" stroke="#2e1a12" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-4.5 -10.6 H1.5" stroke="#8a5a44" stroke-width="0.8"/>
<path d="M-11 -0.5 V-7 L-6 -11.5 L-1 -7 V-0.5 Z" fill="#c4503a" stroke="#4a1a12" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="-8.3" y="-5.5" width="4.6" height="5" fill="#6b2418" stroke="#f4ead8" stroke-width="0.8"/>
<path d="M-8.3 -5.5 L-3.7 -0.5 M-3.7 -5.5 L-8.3 -0.5" stroke="#f4ead8" stroke-width="0.6"/>
<circle cx="-6" cy="-8.2" r="0.9" fill="#f4ead8"/>
<path d="M2 -5 H4.5 V-3 H2 Z" fill="#f2d98a" stroke="#4a1a12" stroke-width="0.5"/>
<ellipse cx="10" cy="-2.2" rx="2.8" ry="2.4" fill="#e8c652" stroke="#7a5a1a" stroke-width="0.8"/>
<path d="M8.4 -3 Q10 -4.2 11.6 -3" stroke="#a8802a" stroke-width="0.6" fill="none"/>`,
  farm2: `<rect x="-11" y="-8" width="25" height="21" fill="#000" opacity="0.2"/>
<rect x="-12.5" y="-0.5" width="25" height="12.5" rx="0.8" fill="#e0bc4e" stroke="#6e4f16" stroke-width="1"/>
<path d="M-12 1.8 H-1.5 M-12 4.1 H-1.5 M-12 8.2 H-1.5 M-12 10.4 H-1.5 M1.5 1.8 H12 M1.5 4.1 H12 M1.5 8.2 H12 M1.5 10.4 H12" stroke="#9fb83a" stroke-width="1.2"/>
<path d="M-12.5 6.2 H12.5 M0 -0.5 V12" stroke="#2c5f9e" stroke-width="2.8"/>
<path d="M-12.5 6.2 H12.5 M0 -0.5 V12" stroke="#5fb0ec" stroke-width="1.6"/>
<path d="M-10 6 H-8 M-4 6 H-2.5 M4 6 H5.5 M9 6 H10.5" stroke="#d4f0ff" stroke-width="0.6"/>
<path d="M-1 -7 H6.5 V-0.5 H-1 Z" fill="#94362a" stroke="#4a1a12" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6 -11.5 H2 L7.5 -7 H-1 Z" fill="#5c3a2c" stroke="#2e1a12" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-4.5 -10.6 H1.5" stroke="#8a5a44" stroke-width="0.8"/>
<path d="M-11 -0.5 V-7 L-6 -11.5 L-1 -7 V-0.5 Z" fill="#c4503a" stroke="#4a1a12" stroke-width="0.9" stroke-linejoin="round"/>
<rect x="-8.3" y="-5.5" width="4.6" height="5" fill="#6b2418" stroke="#f4ead8" stroke-width="0.8"/>
<path d="M-8.3 -5.5 L-3.7 -0.5 M-3.7 -5.5 L-8.3 -0.5" stroke="#f4ead8" stroke-width="0.6"/>
<path d="M2 -5 H4.5 V-3 H2 Z" fill="#f2d98a" stroke="#4a1a12" stroke-width="0.5"/>
<path d="M8.2 -0.5 L10 -9.5 L11.8 -0.5 M8.8 -3.5 H11.2 M9.4 -6.5 H10.6" stroke="#4a3a2a" stroke-width="0.9" fill="none" stroke-linejoin="round"/>
<g transform="translate(10 -10.5)">
<path d="M0 0 L-1 -4.2 L1 -4.2 Z M0 0 L4.2 -1 L4.2 1 Z M0 0 L1 4.2 L-1 4.2 Z M0 0 L-4.2 1 L-4.2 -1 Z" fill="#eef1f3" stroke="#3d434a" stroke-width="0.6" stroke-linejoin="round"/>
<circle r="1" fill="#c4503a" stroke="#3d434a" stroke-width="0.5"/></g>`,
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
  wheatTile: `<path d="M0 10 V-6" stroke="#b8902e" stroke-width="1.4"/>
    <ellipse cx="-2" cy="-6" rx="1.6" ry="3" fill="#e8c652"/><ellipse cx="2" cy="-3" rx="1.6" ry="3" fill="#e8c652"/>
    <ellipse cx="-2" cy="0" rx="1.6" ry="3" fill="#d9b24a"/><ellipse cx="2" cy="3" rx="1.6" ry="3" fill="#d9b24a"/>
    <path d="M-6 10 V-1 M6 10 V0" stroke="#b8902e" stroke-width="1"/><ellipse cx="-6" cy="-2" rx="1.3" ry="2.6" fill="#e8c652"/><ellipse cx="6" cy="-1" rx="1.3" ry="2.6" fill="#e8c652"/>`,
  wheat: `<path d="M0 12 V-8" stroke="#b8902e" stroke-width="1.8"/>
    <ellipse cx="-3" cy="-8" rx="2.4" ry="4.2" fill="#f2c14e" stroke="#8a6a1a" stroke-width="0.6"/><ellipse cx="3" cy="-4" rx="2.4" ry="4.2" fill="#f2c14e" stroke="#8a6a1a" stroke-width="0.6"/>
    <ellipse cx="-3" cy="0" rx="2.4" ry="4.2" fill="#e0b03e" stroke="#8a6a1a" stroke-width="0.6"/><ellipse cx="3" cy="4" rx="2.4" ry="4.2" fill="#e0b03e" stroke="#8a6a1a" stroke-width="0.6"/>`,
  goldI: `<path d="M-11 6 L-7 -2 H7 L11 6 Z" fill="#f2c14e" stroke="#8a6a1a" stroke-width="1"/>
    <path d="M-6 -2 L-3 -9 H3 L6 -2 Z" fill="#ffd970" stroke="#8a6a1a" stroke-width="1"/><path d="M-5 2 H2" stroke="#fff3b0" stroke-width="1.2"/>`,
  oilI: `<path d="M0 -12 C5 -4 9 1 9 5 A9 9 0 0 1 -9 5 C-9 1 -5 -4 0 -12 Z" fill="#2b2f36" stroke="#0f1114" stroke-width="1"/>
    <path d="M-4 3 A4 4 0 0 0 0 8" stroke="#8d969e" stroke-width="1.4" fill="none"/>`,
  research: `<path d="M-4 -12 H4 M-2.5 -12 V-3 L-9 9 A2 2 0 0 0 -7 12 H7 A2 2 0 0 0 9 9 L2.5 -3 V-12" fill="#cfe8ff" stroke="#3d6f9e" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M-6.5 5 H6.5 L8 9 A1 1 0 0 1 7 10.5 H-7 A1 1 0 0 1 -8 9 Z" fill="#7bd389"/>`,
  derrick: `<rect x="-10" y="-8" width="24" height="21" fill="#000" opacity="0.2"/>
<path d="M-13 9 H13 V12 H-13 Z" fill="#6b6255" stroke="#2b2620" stroke-width="0.9"/>
<path d="M-12.5 9.7 H12.5" stroke="#8f8577" stroke-width="0.6"/>
<path d="M-11.5 9 L-7 -13 L-3 9" fill="none" stroke="#2b2620" stroke-width="3" stroke-linejoin="round"/>
<path d="M-11.5 9 L-7 -13 L-3 9" fill="none" stroke="#b8864e" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M-10.6 4.5 L-4 4.5 L-10 0 L-4.6 0 L-9.1 -4.5 L-5.5 -4.5 L-8 -8.5 L-6 -8.5" fill="none" stroke="#5a3a1e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-8.3 -13 H-5.7" stroke="#2b2620" stroke-width="1.4" stroke-linecap="round"/>
<path d="M-7 -12.4 V8" stroke="#2b2620" stroke-width="0.6"/>
<path d="M2 9 L5.5 -3 L9 9" fill="#7b8289" stroke="#1d2024" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M3.4 4 H7.6" stroke="#1d2024" stroke-width="0.8"/>
<path d="M-1.5 -2.5 L11 -6.2" stroke="#1d2024" stroke-width="2.8" stroke-linecap="round"/>
<path d="M-1.5 -2.5 L11 -6.2" stroke="#d6503a" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-3.5 -4.2 Q-1.2 -4.8 -0.8 -2.4 Q-1 0.5 -3 1.4 Z" fill="#d6503a" stroke="#1d2024" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-2.6 1.2 V8.5" stroke="#1d2024" stroke-width="0.8"/>
<circle cx="5.5" cy="-3.6" r="1.1" fill="#f2c14e" stroke="#1d2024" stroke-width="0.6"/>
<circle cx="10.5" cy="3.5" r="2.8" fill="#59616b" stroke="#1d2024" stroke-width="0.8"/>
<path d="M11 -5.8 L10.5 3.5" stroke="#1d2024" stroke-width="1"/>
<circle cx="10.5" cy="3.5" r="0.9" fill="#1d2024"/>
<path d="M-4 11 Q-2.6 10 -1 11 Q-2.6 12 -4 11 Z" fill="#0f1114"/>
<rect x="-1.5" y="5.8" width="2.8" height="3.4" rx="0.5" fill="#2b2f36" stroke="#0f1114" stroke-width="0.5"/>
<path d="M-1.5 7.3 H1.3" stroke="#f2c14e" stroke-width="0.5"/>`,
  post: `<rect x="-9" y="-6" width="22" height="19" fill="#000" opacity="0.22"/>
    <rect x="-11" y="-3" width="16" height="13" fill="#c9a66b" stroke="#5a4310" stroke-width="1"/>
    <path d="M-13 -3 L-3 -11 L7 -3 Z" fill="#8a5a44" stroke="#4a2a1e" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="9" cy="8" r="3.6" fill="none" stroke="#4a2a1e" stroke-width="1.6"/><path d="M9 4.4 V11.6 M5.4 8 H12.6" stroke="#4a2a1e" stroke-width="1"/>`,
  airport: `<rect x="-11" y="-10" width="26" height="25" rx="2" fill="#000" opacity="0.22"/>
    <rect x="-13" y="-12" width="26" height="24" rx="2" fill="#4a525b" stroke="#1a1e24" stroke-width="1.1"/>
    <path d="M-13 9 V10 A2 2 0 0 0 -11 12 H11 A2 2 0 0 0 13 10 V9 Z" fill="#2f353c"/>
    <path d="M-12 6 L6 -12 M-6 12 L12 -6" stroke="#8a939c" stroke-width="1"/>
    <path d="M-9 9 L9 -9" stroke="#eef1f3" stroke-width="1.2" stroke-dasharray="2.4 2"/>
    <g transform="translate(0 0) rotate(45)"><path d="M0 -11.5 C1.4 -11.5 2 -10 2 -8 V-3.5 L11 1.5 V4 L2 1.5 V7 L5 9.5 V11 L0 10 L-5 11 V9.5 L-2 7 V1.5 L-11 4 V1.5 L-2 -3.5 V-8 C-2 -10 -1.4 -11.5 0 -11.5 Z" fill="#f6f8fa" stroke="#14171b" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-1 -8.5 H1" stroke="#2a6f96" stroke-width="1.2"/><path d="M0 7 V10" stroke="#d64045" stroke-width="1.2"/></g>`,
  plane: `<path d="M12 0 L4 -2 L-2 -11 L-5 -11 L-1 -2 L-8 -2 L-11 -6 L-13 -6 L-11 0 L-13 6 L-11 6 L-8 2 L-1 2 L-5 11 L-2 11 L4 2 Z" fill="#eef1f3" stroke="#2b3038" stroke-width="1"/>`,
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
  fort: `<rect x="-11" y="-6" width="25" height="20" rx="1" fill="#000" opacity="0.24"/>
    <path d="M-7 12 V-3 H-6 V-5 H-4 V-3 H-2 V-5 H0 V-3 H2 V-5 H4 V-3 H6 V-5 H7 V12 Z" fill="#a7adb3" stroke="#2f3439" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-7 3 H7 M-7 7.5 H7 M-3 -1.5 V3 M3 -1.5 V3 M0 3 V7.5 M-4.5 7.5 V12 M4.5 7.5 V12" stroke="#878e95" stroke-width="0.6"/>
    <path d="M-3.2 12 V7 A3.2 3.2 0 0 1 3.2 7 V12 Z" fill="#6b4a2b" stroke="#2f2014" stroke-width="0.9"/><path d="M-3.2 9.5 H3.2 M0 4 V12" stroke="#3a2614" stroke-width="0.6"/>
    <path d="M-13 12.5 V-6 H-12 V-8.5 H-10 V-6 H-9 V-8.5 H-7 V-6 H-6 V12.5 Z" fill="#bcc2c8" stroke="#2f3439" stroke-width="1" stroke-linejoin="round"/>
    <path d="M13 12.5 V-6 H12 V-8.5 H10 V-6 H9 V-8.5 H7 V-6 H6 V12.5 Z" fill="#bcc2c8" stroke="#2f3439" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-12.5 -4.5 H-6.5 M6.5 -4.5 H12.5" stroke="#878e95" stroke-width="1.4"/>
    <path d="M-11 2 V-1 A0.8 0.8 0 0 1 -8 -1 V2 Z M8 2 V-1 A0.8 0.8 0 0 1 11 -1 V2 Z" fill="#2b3038"/>
    <path d="M-13 6.5 H-6 M6 6.5 H13" stroke="#959ca3" stroke-width="0.6"/>
    <path d="M9.5 -8.5 V-15" stroke="#2b3038" stroke-width="1"/><path d="M9.9 -15 L15 -13.4 L9.9 -11.6 Z" fill="#7bd389" stroke="#1d4a26" stroke-width="0.6" stroke-linejoin="round"/>`,
  soldier: `<ellipse cx="1" cy="12.6" rx="7" ry="1.8" fill="#000" opacity="0.22"/>

<path d="M-4 4 V11.5 H-0.6 V6 H0.6 V11.5 H4 V4 Z" fill="#3f7a4a" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-4.6 11 H-0.3 V12.6 H-4.6 Z M0.3 11 H4.6 V12.6 H0.3 Z" fill="#2b2018" stroke="#1e1610" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-5 5 V-0.5 Q-5 -3.4 -2 -3.4 H2 Q5 -3.4 5 -0.5 V5 Z" fill="#7bd389" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/>
<path d="M-5 2.2 H5" stroke="#6b4222" stroke-width="1.4"/><path d="M-4.4 -3 L3.4 2.2" stroke="#3f7a4a" stroke-width="1"/>
<path d="M-4.6 -1.6 L-6.4 4.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M-4.6 -1.6 L-6.4 4.4" stroke="#7bd389" stroke-width="1.4" stroke-linecap="round"/>
<circle cx="-6.4" cy="5" r="1.2" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>
<circle cx="0" cy="-7.2" r="3.6" fill="#e8b88e" stroke="#1e1610" stroke-width="1"/>
<circle cx="1.4" cy="-7.2" r="0.55" fill="#1e1610"/>
<path d="M-4.6 -7.6 C-4.6 -12.4 4.6 -12.4 4.6 -7.6 Z" fill="#3f7a35" stroke="#1e1610" stroke-width="1" stroke-linejoin="round"/><path d="M-5.6 -7.8 H5.8" stroke="#1e1610" stroke-width="1.8" stroke-linecap="round"/><path d="M-5.4 -7.8 H5.6" stroke="#3f7a35" stroke-width="0.8" stroke-linecap="round"/><path d="M-2.4 -10.6 Q-1 -11.4 0.6 -11.4" stroke="#8fd07a" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<path d="M4.4 -1.6 L7 1.6" stroke="#1e1610" stroke-width="2.8" stroke-linecap="round"/><path d="M4.4 -1.6 L7 1.4" stroke="#7bd389" stroke-width="1.4" stroke-linecap="round"/>
<path d="M7.2 4 V-8" stroke="#1e1610" stroke-width="2.4" stroke-linecap="round"/><path d="M7.2 4 V-8" stroke="#8a5a34" stroke-width="1.1" stroke-linecap="round"/><path d="M7.2 -8 V-13.6" stroke="#e8edf2" stroke-width="1" stroke-linecap="round"/><circle cx="7.2" cy="1.6" r="1.3" fill="#e8b88e" stroke="#1e1610" stroke-width="0.7"/>`,
  gear: `<circle r="9" fill="#141a25" opacity="0.85"/>` + Array.from({ length: 8 }, (_, k) => `<rect x="-1.8" y="-9.5" width="3.6" height="4" rx="0.8" fill="#f2c14e" transform="rotate(${k * 45})"/>`).join('') +
    `<circle r="6.2" fill="#f2c14e"/><circle r="2.6" fill="#141a25"/>`,
  treeA: broadleaf('#2f5a2b', '#3f7a35', '#56963f', '#7bb85a'),
  treeB: broadleaf('#264d2f', '#33663a', '#447c44', '#5c9652'),
  treeD: broadleaf('#566f2a', '#718f33', '#90ad43', '#b6cc68'),
  treeC: TSHADOW + star(9, 11, 6, '#1c4030') + star(9, 8.2, 4.4, '#28573c', 0.35) + star(8, 5.4, 2.8, '#35704a', 0.7) + star(6, 2.8, 1.4, '#4d8f5f', 0.2),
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
  burner: `<rect x="-10" y="-5" width="24" height="18" fill="#000" opacity="0.22"/>
<rect x="3.5" y="-9.5" width="5" height="12" fill="#8a4a36" stroke="#3a1e14" stroke-width="1"/>
<path d="M3.5 -6.5 H8.5 M3.5 -3 H8.5" stroke="#6b3526" stroke-width="0.6"/>
<rect x="2.8" y="-10.6" width="6.4" height="1.6" fill="#5a2e22" stroke="#3a1e14" stroke-width="0.7"/>
<circle cx="4.6" cy="-12" r="1.7" fill="#d9dee2" stroke="#8d969e" stroke-width="0.5"/>
<circle cx="7.4" cy="-12.2" r="2.3" fill="#eef1f3" stroke="#8d969e" stroke-width="0.5"/>
<circle cx="10.8" cy="-12.4" r="2.4" fill="#f8f9fa" stroke="#8d969e" stroke-width="0.5"/>
<path d="M-12.5 -1 L-9.5 -6 H3 L6 -1 Z" fill="#4a3a33" stroke="#241814" stroke-width="1" stroke-linejoin="round"/>
<path d="M-10.5 -3.6 H4.5" stroke="#6b5448" stroke-width="0.7"/>
<rect x="-12.5" y="-1" width="18.5" height="11.5" fill="#b0583e" stroke="#3a1e14" stroke-width="1"/>
<path d="M-12 2 H6 M-12 5 H6 M-12 8 H6 M-9 -1 V2 M-3 -1 V2 M3 -1 V2 M0 2 V5 M3 5 V8 M0 8 V10.5" stroke="#86402c" stroke-width="0.6"/>
<path d="M6 10.5 V-1 L9.5 -3.5 V8 Z" fill="#8a4430" stroke="#3a1e14" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-10.5 10.5 V4.5 A4 4 0 0 1 -2.5 4.5 V10.5 Z" fill="#2a1410" stroke="#3a1e14" stroke-width="1"/>
<path d="M-9.6 10.5 C-10.2 7.4 -8.2 5.6 -7.2 3.4 C-6.6 5.6 -5.4 5.8 -5.2 4.6 C-3.4 6.6 -3.2 8.8 -3.4 10.5 Z" fill="#ff9a2a"/>
<path d="M-8.4 10.5 C-8.6 8.6 -7.4 7.6 -6.8 6.6 C-6.2 7.8 -5 8.2 -4.6 10.5 Z" fill="#ffe27a"/>
<rect x="0" y="1.6" width="4" height="3" fill="#ffcf6a" stroke="#3a1e14" stroke-width="0.6"/>
<path d="M2 1.6 V4.6" stroke="#3a1e14" stroke-width="0.5"/>
<path d="M7.5 12.5 L9.5 9 L11 9.6 L13 8.4 L13.5 12.5 Z" fill="#2b2b2e" stroke="#111" stroke-width="0.6" stroke-linejoin="round"/>
<circle cx="10" cy="10.5" r="0.5" fill="#5a5f66"/><circle cx="12" cy="10.2" r="0.5" fill="#5a5f66"/>`,
  rig: `<defs><radialGradient id="rig-glow"><stop offset="0" stop-color="#9ffaff" stop-opacity="0.9"/><stop offset="1" stop-color="#2fd8ff" stop-opacity="0"/></radialGradient></defs>
<rect x="-10.5" y="-6" width="24.5" height="19" fill="#000" opacity="0.22"/>
<rect x="-12.5" y="6" width="25" height="6" rx="1" fill="#a9b0b7" stroke="#1d2126" stroke-width="1.1"/>
<path d="M-12 7 H12" stroke="#d4d9de" stroke-width="0.8"/>
<path d="M-11.5 6 L-4.5 -9.5 L2.5 6" fill="none" stroke="#1d2126" stroke-width="3.6" stroke-linejoin="round"/>
<path d="M-11.5 6 L-4.5 -9.5 L2.5 6" fill="none" stroke="#f2b82e" stroke-width="2.1" stroke-linejoin="round"/>
<path d="M-8.6 0 H-0.4" stroke="#1d2126" stroke-width="2.6"/><path d="M-8.6 0 H-0.4" stroke="#f2b82e" stroke-width="1.2"/>
<path d="M-4.5 -9 V6" stroke="#1d2126" stroke-width="1"/>
<circle cx="-4.5" cy="-10" r="3.6" fill="#59616b" stroke="#1d2126" stroke-width="1.1"/>
<circle cx="-4.5" cy="-10" r="2.2" fill="none" stroke="#6ff0ff" stroke-width="1"/>
<circle cx="-4.5" cy="-10" r="0.9" fill="#e8ecef"/>
<circle cx="7.5" cy="0" r="8" fill="url(#rig-glow)"/>
<path d="M3 6 V-3 H12.5 V6 Z" fill="#46535e" stroke="#1d2126" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M3 -3 L4.5 -5.5 H13 L12.5 -3 Z" fill="#7d8e9c" stroke="#1d2126" stroke-width="1" stroke-linejoin="round"/>
<rect x="4.6" y="-1.4" width="6.3" height="5.6" rx="0.8" fill="#13252e" stroke="#1d2126" stroke-width="0.6"/>
<path d="M8.6 -1 L6.2 1.8 H8 L6.8 4" fill="none" stroke="#7ff4ff" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>
<path d="M-1.8 -10.4 Q4 -10 7.8 -5.5" stroke="#1d2126" stroke-width="1.6" fill="none"/>
<path d="M-1.8 -10.4 Q4 -10 7.8 -5.5" stroke="#6ff0ff" stroke-width="0.6" fill="none"/>
<path d="M-12.5 10 H12.5" stroke="#f2c14e" stroke-width="1.6"/>`,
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
  camp: `<rect x="-10" y="-6" width="23.5" height="19" fill="#000" opacity="0.22"/>
<path d="M-2 11 L0 -2 L5 -9 L11 -5 L13 4 L13 11 Z" fill="#7b8289" stroke="#3a3f45" stroke-width="1" stroke-linejoin="round"/>
<path d="M0 -2 L5 -9 L11 -5 L7 -2 Z" fill="#a9b0b6"/>
<path d="M11 -5 L13 4 L9 2 L7 -2 Z" fill="#5f666d"/>
<circle cx="9" cy="-4.5" r="0.9" fill="#c9824e"/><circle cx="3.5" cy="-3" r="0.7" fill="#c9824e"/>
<path d="M2 11 V3.5 Q6 0 10 3.5 V11 Z" fill="#1a1d21"/>
<path d="M2 11 V3 H10 V11" fill="none" stroke="#7a4a2a" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M1 3 H11" stroke="#a0683e" stroke-width="1.6" stroke-linecap="round"/>
<path d="M3 9.5 H9 M3 11 H9" stroke="#6b5240" stroke-width="0.6"/>
<path d="M-13 9 L-7 -3 L-1 9 Z" fill="#d9bf86" stroke="#5a4310" stroke-width="1" stroke-linejoin="round"/>
<path d="M-7 -3 L-1 9 L-4 9 Z" fill="#b89a5e"/>
<path d="M-8.5 9 L-7 4 L-5.5 9 Z" fill="#4a3a28"/>
<path d="M-7 -3 V-5" stroke="#5a4310" stroke-width="0.9"/>
<path d="M-4.5 10.5 H2" stroke="#4a3a28" stroke-width="0.6"/>
<path d="M-3.5 7.5 H1.5 L1 10 H-3 Z" fill="#7b8289" stroke="#2b3038" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-3 7 L-2 6 L-1 7 L0.5 6.2 L1 7" fill="#c9824e" stroke="#4f2f25" stroke-width="0.5"/>
<circle cx="-2" cy="10.6" r="0.8" fill="#2b3038"/><circle cx="0.5" cy="10.6" r="0.8" fill="#2b3038"/>
<path d="M8 -6.5 L4 -2" stroke="#3e2414" stroke-width="2" stroke-linecap="round"/><path d="M8 -6.5 L4 -2" stroke="#a0683e" stroke-width="1" stroke-linecap="round"/>
<path d="M6 -8.8 Q8.6 -8.4 10.4 -5.6" stroke="#2b3038" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M6 -8.8 Q8.6 -8.4 10.4 -5.6" stroke="#c9ced3" stroke-width="1" fill="none" stroke-linecap="round"/>`,
  silo: `<rect x="-11" y="-8" width="26" height="23" rx="2" fill="#000" opacity="0.22"/>
    <rect x="-13" y="-9" width="26" height="22" rx="2" fill="#8a9198" stroke="#2b3038" stroke-width="1"/>
    <path d="M-13 9.5 H13" stroke="#5f666d" stroke-width="1"/><path d="M-13 9.5 H13 V11 A2 2 0 0 1 11 13 H-11 A2 2 0 0 1 -13 11 Z" fill="#6b737b"/>
    <ellipse cx="0" cy="2" rx="9" ry="6" fill="#f2c14e" stroke="#2b3038" stroke-width="0.9"/>
    <ellipse cx="0" cy="2" rx="9" ry="6" fill="none" stroke="#22262c" stroke-width="2" stroke-dasharray="2.4 2.4"/>
    <ellipse cx="0" cy="2" rx="6.6" ry="4.3" fill="#14171b" stroke="#2b3038" stroke-width="0.8"/>
    <path d="M-13 -2 H-8.5 V6 H-13 Z M13 -2 H8.5 V6 H13 Z" fill="#59616b" stroke="#2b3038" stroke-width="0.8"/>
    <path d="M-3.4 2.6 V-6 C-3.4 -10 -1.6 -13 0 -14.5 C1.6 -13 3.4 -10 3.4 -6 V2.6 A3.4 1.3 0 0 1 -3.4 2.6 Z" fill="#eef1f3" stroke="#1a1e24" stroke-width="1"/>
    <path d="M-2.6 -9.5 C-1.9 -11.6 -1 -13 0 -14.5 C1 -13 1.9 -11.6 2.6 -9.5 Z" fill="#d64045"/>
    <path d="M-3.4 -3 H3.4" stroke="#d64045" stroke-width="1.2"/>
    <path d="M1.8 -8 V2" stroke="#b9c0c6" stroke-width="1"/>`,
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
  airdef: `<rect x="-10" y="-5" width="24" height="19" rx="2" fill="#000" opacity="0.24"/>
    <path d="M-8 -5 H8 L12.5 -0.5 V8 L8 12.5 H-8 L-12.5 8 V-0.5 Z" fill="#aab2b8" stroke="#1a1e24" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-12.5 7 V8 L-8 12.5 H8 L12.5 8 V7 Z" fill="#6b7378"/>
    <path d="M-2 2 L9 -11 M2 4 L13 -9" stroke="#14171b" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M-2 2 L9 -11 M2 4 L13 -9" stroke="#f4f6f8" stroke-width="2" stroke-linecap="round"/>
    <path d="M8 -9.8 L9.4 -11.5 M12 -7.8 L13.4 -9.5" stroke="#d64045" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="-1" cy="4" r="6" fill="#5f6f7a" stroke="#14171b" stroke-width="1.1"/>
    <path d="M-5 2 A4.5 4.5 0 0 1 1 -1" stroke="#9fb0bb" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <circle cx="-1" cy="4" r="1.8" fill="#2b3038"/>`,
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
  tree: `<ellipse cx="1.5" cy="3" rx="7" ry="4" fill="#000" opacity="0.18"/><circle r="7" fill="#3d6b32"/>
    <circle cx="-2" cy="-2" r="4.2" fill="#558a3f"/><circle cx="-3" cy="-3" r="1.6" fill="#72a855"/>`,
  rock: `<ellipse cx="1" cy="4" rx="8" ry="3.5" fill="#000" opacity="0.2"/>
    <path d="M-8 3 L-6 -4 L-1 -7 L5 -5 L8 1 L5 5 L-4 6 Z" fill="#8e959c" stroke="#5f666d" stroke-width="1"/>
    <path d="M-6 -4 L-1 -7 L5 -5 L1 -1 L-4 0 Z" fill="#bcc2c8"/>`,
  ore: `<ellipse cx="1" cy="4" rx="8" ry="3.5" fill="#000" opacity="0.2"/>
    <path d="M-8 2 L-5 -5 L1 -7 L6 -4 L8 2 L4 6 L-4 5 Z" fill="#7a5040" stroke="#45291f" stroke-width="1"/>
    <path d="M-5 -5 L1 -7 L6 -4 L2 0 L-4 -1 Z" fill="#a96d52"/>
    <circle cx="-3" cy="2" r="1.1" fill="#d6e1ea"/><circle cx="3" cy="-2.5" r="0.9" fill="#d6e1ea"/>`,
  boat: `<path d="M-12 0 H12 L8 7 H-8 Z" fill="#a67c52" stroke="#5a3d22" stroke-width="1"/>
    <path d="M0 -12 V0" stroke="#5a3d22" stroke-width="1.5"/><path d="M1 -11 L10 -3 H1 Z" fill="#f4f1e6" stroke="#8d969e" stroke-width="0.6"/>`,
};
// SPR holds each sprite as an SVG image; RAS holds it drawn once into two small bitmaps (large and small).
// The map draws from RAS: stamping a bitmap is many times faster than drawing an SVG image, which the
// browser re-renders from its shapes on every draw, and a forest is thousands of draws a frame.
// pixel art: rows of characters, one per pixel, coloured by the palette ('.' is see-through), centred in the 30x30 box
function pix(rows, pal, scale) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), k = scale || Math.min(28 / w, 28 / h);
  let out = `<g shape-rendering="crispEdges">`;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = pal[row[x]];
      if (c) out += `<rect x="${(-w * k / 2 + x * k).toFixed(2)}" y="${(-h * k / 2 + y * k).toFixed(2)}" width="${(k + 0.05).toFixed(2)}" height="${(k + 0.05).toFixed(2)}" fill="${c}"/>`;
    }
  });
  return out + '</g>';
}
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
  helmIron: `<ellipse cx="1" cy="10.5" rx="11" ry="2" fill="#000" opacity="0.2"/>
<path d="M-8 -3 C-10 -6 -12 -6 -13 -9 C-10 -9 -8 -8 -6.5 -5.5" fill="#c23b2b" stroke="#4a1410" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-6 0 C-6.5 -10 -4 -13 0 -13 C4 -13 6.5 -10 6 0 Z" fill="#8f99a3" stroke="#1c2026" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-7.5 4.5 C-8.2 -3 -5 -5.5 0 -5.5 C5 -5.5 8.2 -3 7.5 4.5 Z" fill="#9aa4ae" stroke="#1c2026" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-3.5 -3 C-3.8 -8 -2.5 -11 -0.5 -11.6" stroke="#e4eaef" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M-5.5 0.5 C-5.5 -2.5 -3.5 -4 -1.5 -4.3" stroke="#d2d8dd" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<path d="M-13.5 -3.5 Q-9 5 0 5 Q9 5 13.5 -3.5 Q10.5 8.5 0 8.5 Q-10.5 8.5 -13.5 -3.5 Z" fill="#a7b0b8" stroke="#1c2026" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11 0 Q-6 6.2 0 6.2" stroke="#e4eaef" stroke-width="0.9" fill="none"/>
<circle cx="-4.5" cy="3" r="0.85" fill="#e0c070"/><circle cx="0" cy="3.6" r="0.85" fill="#e0c070"/><circle cx="4.5" cy="3" r="0.85" fill="#e0c070"/>`,
  helmSteel: `<ellipse cx="1" cy="11.5" rx="11" ry="2" fill="#000" opacity="0.2"/>
<path d="M0 -14.8 L-1.8 -8.5 H1.8 Z" fill="#f2c14e" stroke="#5a4010" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-3.2 -8 Q0 -10.2 3.2 -8 L2.8 -6.6 H-2.8 Z" fill="#e0b040" stroke="#5a4010" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M-9 4 C-9.5 -4 -5.5 -7.6 0 -7.6 C5.5 -7.6 9.5 -4 9 4 Z" fill="#b4c0cc" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-13 7.5 Q-11.5 3.5 -9 3.6 H9 Q12 3.6 13.5 6.5 Q11 9 8 8.6 L-8 8.6 Q-11 9 -13 7.5 Z" fill="#8a96a3" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-6.5 1.5 C-6.8 -3 -4.5 -5.8 -1 -6.3" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>
<path d="M0 -5.3 L3.4 -3 L2.6 1.8 H-2.6 L-3.4 -3 Z" fill="#f2c14e" stroke="#5a4010" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-9 3.6 H9" stroke="#e0b040" stroke-width="1"/>
<path d="M-7 8.6 Q0 13.5 7 8.6" stroke="#e0b040" stroke-width="1.2" fill="none"/>`,
  helmModern: `<g transform="scale(0.84)"><ellipse cx="1" cy="11.5" rx="11.5" ry="2" fill="#000" opacity="0.2"/>
<path d="M-11.5 6 C-11 -6 -6.5 -11 0 -11 C6.5 -11 11 -6 11.5 6 Q12.8 6.6 12.5 8 H-12.5 Q-12.8 6.6 -11.5 6 Z" fill="none" stroke="#f1ecd2" stroke-width="3.4" stroke-linejoin="round"/>
<path d="M-4.5 -10.5 L-7 -14 L-2.8 -11.2 Z M3.5 -10.8 L5.5 -14.5 L5.8 -10.2 Z M10 -4 L13.5 -6 L11 -2.2 Z M-10.5 -2.5 L-14 -4 L-11.2 -0.5 Z" fill="none" stroke="#f1ecd2" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M-6 7.5 Q-6 12.5 0 12.5 Q6 12.5 6 7.5" stroke="#3a3020" stroke-width="1.3" fill="none"/>
<path d="M-11.5 6 C-11 -6 -6.5 -11 0 -11 C6.5 -11 11 -6 11.5 6 Q12.8 6.6 12.5 8 H-12.5 Q-12.8 6.6 -11.5 6 Z" fill="#7f9044" stroke="#1a2010" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M5 -9.5 C9 -6.5 10.6 -2 10.8 6 H5 Z" fill="#62702f" opacity="0.8"/>
<path d="M-9 0 L1 -10.5 M-10.5 6 L6 -9.5 M-4 7 L10 -4 M9 -6 L-3 -10.6 M10.8 1 L-6.5 -8.6 M10.5 7 L-10 -4" stroke="#4a5626" stroke-width="0.8"/>
<path d="M-7.5 -3 C-6.5 -7 -4 -9 -1 -9.6" stroke="#c8d68a" stroke-width="1.7" fill="none" stroke-linecap="round"/>
<path d="M-4.5 -10.5 L-7 -14 L-2.8 -11.2 Z M3.5 -10.8 L5.5 -14.5 L5.8 -10.2 Z M10 -4 L13.5 -6 L11 -2.2 Z M-10.5 -2.5 L-14 -4 L-11.2 -0.5 Z" fill="#9cc04a" stroke="#1a2010" stroke-width="0.7" stroke-linejoin="round"/>
<path d="M-12.5 8 H12.5" stroke="#1a2010" stroke-width="1"/>
<path d="M-11.4 6.6 H11.4" stroke="#b0c070" stroke-width="1"/></g>`,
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
  handcart: `<ellipse cx="0" cy="10.2" rx="12.5" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-12.5 -0.5 H2 L9 2.5" stroke="#2a1a0e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<rect x="-10" y="-6.5" width="5" height="5" fill="#d9a441" stroke="#2a1a0e" stroke-width="0.9"/>
<rect x="-5" y="-8.5" width="6" height="7" fill="#b4613d" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-5 -5 H1 M-2 -8.5 V-1.5" stroke="#7d3a22" stroke-width="0.7"/>
<path d="M-8.5 -9.5 C-9.5 -12 -6.5 -12.5 -6 -10.5 Z" fill="#7bb85a" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-12.5 -2 H2 V1.5 H-12.5 Z" fill="#8a5a34" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12 -1.2 H1.5" stroke="#c08a52" stroke-width="0.7"/>
<circle cx="-5" cy="5.2" r="4.4" fill="#6b4222" stroke="#2a1a0e" stroke-width="1"/><circle cx="-5" cy="5.2" r="3.4000000000000004" fill="none" stroke="#d9c49a" stroke-width="0.9"/><path d="M-8.4 5.2 H-1.5999999999999996 M-5 1.7999999999999998 V8.600000000000001 M-7.38 2.8200000000000003 L-2.62 7.58 M-2.62 2.8200000000000003 L-7.38 7.58" stroke="#d9c49a" stroke-width="0.6"/><circle cx="-5" cy="5.2" r="1.1" fill="#d9c49a" stroke="#2a1a0e" stroke-width="0.5"/>
<g transform="translate(8.6 1) scale(1.05) rotate(14)">
<path d="M-1.4 2.5 L-3.2 8.5 M1.2 2.5 L2.8 8.5" stroke="#2a1a0e" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-1.4 2.5 L-3.2 8.2 M1.2 2.5 L2.8 8.2" stroke="#4a3220" stroke-width="1.3" stroke-linecap="round"/>
<path d="M-2.6 3 L-2.2 -2.5 Q0 -4 2.2 -2.5 L2.6 3 Z" fill="#5b7fa8" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M1 -1.8 L-2.6 0.6" stroke="#2a1a0e" stroke-width="1.9" stroke-linecap="round"/><path d="M1 -1.8 L-2.6 0.6" stroke="#e0b48c" stroke-width="0.8" stroke-linecap="round"/>
<circle cx="0.4" cy="-5.4" r="2.3" fill="#e0b48c" stroke="#2a1a0e" stroke-width="0.9"/>
<path d="M-3.6 -6.2 Q0.4 -10.4 4.4 -6.2 Z" fill="#d9b36b" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
</g>`,
  horse: `<ellipse cx="0" cy="10.4" rx="11.5" ry="2.2" fill="#000" opacity="0.22"/><g transform="translate(-0.8 1.8) scale(1.2)"><path d="M-4.4 2 L-4.8 8 M3.6 2 L4 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 8 M2.2 2 L1.8 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 7.6 M2.2 2 L1.8 7.6" stroke="#5a321a" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-4.4 2 L-4.8 7.6 M3.6 2 L4 7.6" stroke="#9a5c32" stroke-width="1.2" stroke-linecap="round"/><path d="M-6 -1 C-7.5 -0.5 -8.4 2 -8 5" stroke="#2a1a0e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M-6 -1 C-6 -3.6 -2.5 -3.6 1 -3.4 L3 -3.6 C4.5 -5 6 -7 7.4 -8.2 L8.2 -8.9 L8.8 -7.8 L11 -5.6 C11.4 -4.6 10.6 -4 9.8 -4.4 L8 -5 C7 -3.6 6.2 -1.5 5.4 0.5 C4.6 2.5 2 3 0 3 L-3.6 3 C-5.6 3 -6.3 1 -6 -1 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.8 -3.8 C4.4 -5.2 6 -7 7.8 -8.6" stroke="#5a321a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-3.5 -2.2 C-1.5 -2.8 1 -2.6 2.6 -2.6" stroke="#c98a5a" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<circle cx="8.8" cy="-6.6" r="0.6" fill="#2a1a0e"/><path d="M-4.6 -2.8 C-5 -7 -2 -8 0 -7.6 C2.4 -8 4.2 -6.5 3.4 -2.8 Z" fill="#c9a66b" stroke="#2a1a0e" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-5.6 -3 H-1 V1.6 H-5.6 Z" fill="#b4613d" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-1.2 -7.6 V-2.8 M-4.2 -5 Q0 -4 3.4 -5" stroke="#6b4222" stroke-width="0.8" fill="none"/>
<path d="M-3.4 -6.6 C-2.6 -7.4 -1.6 -7.6 -0.6 -7.5" stroke="#ecd39c" stroke-width="1" fill="none" stroke-linecap="round"/></g>`,
  carriage: `<ellipse cx="0" cy="10.4" rx="13.5" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-2 3.5 H2" stroke="#2a1a0e" stroke-width="1.3"/>
<g transform="translate(4.4 2.6) scale(0.88)"><path d="M-4.4 2 L-4.8 8 M3.6 2 L4 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 8 M2.2 2 L1.8 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 7.6 M2.2 2 L1.8 7.6" stroke="#5a321a" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-4.4 2 L-4.8 7.6 M3.6 2 L4 7.6" stroke="#9a5c32" stroke-width="1.2" stroke-linecap="round"/><path d="M-6 -1 C-7.5 -0.5 -8.4 2 -8 5" stroke="#2a1a0e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M-6 -1 C-6 -3.6 -2.5 -3.6 1 -3.4 L3 -3.6 C4.5 -5 6 -7 7.4 -8.2 L8.2 -8.9 L8.8 -7.8 L11 -5.6 C11.4 -4.6 10.6 -4 9.8 -4.4 L8 -5 C7 -3.6 6.2 -1.5 5.4 0.5 C4.6 2.5 2 3 0 3 L-3.6 3 C-5.6 3 -6.3 1 -6 -1 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.8 -3.8 C4.4 -5.2 6 -7 7.8 -8.6" stroke="#5a321a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-3.5 -2.2 C-1.5 -2.8 1 -2.6 2.6 -2.6" stroke="#c98a5a" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<circle cx="8.8" cy="-6.6" r="0.6" fill="#2a1a0e"/></g>
<path d="M-13 -9 H-2 V-8 H-13 Z" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-12.5 2.5 V-6 Q-12.5 -8 -10.5 -8 H-4.5 Q-2.5 -8 -2.5 -6 V2.5 Z" fill="#2f6f4f" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<rect x="-10.6" y="-6.4" width="6.2" height="4" rx="0.6" fill="#f4e6b0" stroke="#2a1a0e" stroke-width="0.8"/>
<path d="M-7.5 -6.4 V-2.4" stroke="#2a1a0e" stroke-width="0.6"/>
<path d="M-12.5 0 H-2.5" stroke="#e0bc4e" stroke-width="1"/>
<path d="M-12 -7 C-11 -7.6 -9 -7.7 -7.5 -7.6" stroke="#5aa07a" stroke-width="0.9" fill="none"/>
<path d="M-2.5 -1 H1.5 L1 2.5 H-2.5" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="0.8"/>
<circle cx="-10" cy="6.4" r="3.4" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-10" cy="6.4" r="2.4" fill="none" stroke="#e0bc4e" stroke-width="0.9"/><path d="M-12.4 6.4 H-7.6 M-10 4.0 V8.8 M-11.68 4.720000000000001 L-8.32 8.08 M-8.32 4.720000000000001 L-11.68 8.08" stroke="#e0bc4e" stroke-width="0.6"/><circle cx="-10" cy="6.4" r="0.85" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/><circle cx="-3" cy="7" r="2.8" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-3" cy="7" r="1.7999999999999998" fill="none" stroke="#e0bc4e" stroke-width="0.9"/><path d="M-4.8 7 H-1.2000000000000002 M-3 5.2 V8.8 M-4.26 5.74 L-1.7400000000000002 8.26 M-1.7400000000000002 5.74 L-4.26 8.26" stroke="#e0bc4e" stroke-width="0.6"/><circle cx="-3" cy="7" r="0.7" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/>`,
  // Trade Caravans: a big covered wagon, heaped with goods, behind a pair of horses
  caravan: `<ellipse cx="0" cy="10.6" rx="14" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M0 2.5 H3" stroke="#2a1a0e" stroke-width="1.3"/>
<g transform="translate(7.4 1.4) scale(0.82)"><path d="M-4.4 2 L-4.8 8 M3.6 2 L4 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 8 M2.2 2 L1.8 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 7.6 M2.2 2 L1.8 7.6" stroke="#5a321a" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-4.4 2 L-4.8 7.6 M3.6 2 L4 7.6" stroke="#7a4426" stroke-width="1.2" stroke-linecap="round"/><path d="M-6 -1 C-7.5 -0.5 -8.4 2 -8 5" stroke="#2a1a0e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M-6 -1 C-6 -3.6 -2.5 -3.6 1 -3.4 L3 -3.6 C4.5 -5 6 -7 7.4 -8.2 L8.2 -8.9 L8.8 -7.8 L11 -5.6 C11.4 -4.6 10.6 -4 9.8 -4.4 L8 -5 C7 -3.6 6.2 -1.5 5.4 0.5 C4.6 2.5 2 3 0 3 L-3.6 3 C-5.6 3 -6.3 1 -6 -1 Z" fill="#7a4426" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.8 -3.8 C4.4 -5.2 6 -7 7.8 -8.6" stroke="#5a321a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-3.5 -2.2 C-1.5 -2.8 1 -2.6 2.6 -2.6" stroke="#c98a5a" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<circle cx="8.8" cy="-6.6" r="0.6" fill="#2a1a0e"/></g>
<g transform="translate(4.6 2.9) scale(0.86)"><path d="M-4.4 2 L-4.8 8 M3.6 2 L4 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 8 M2.2 2 L1.8 8" stroke="#2a1a0e" stroke-width="2.4" stroke-linecap="round"/>
<path d="M-3 2 L-2.6 7.6 M2.2 2 L1.8 7.6" stroke="#5a321a" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-4.4 2 L-4.8 7.6 M3.6 2 L4 7.6" stroke="#9a5c32" stroke-width="1.2" stroke-linecap="round"/><path d="M-6 -1 C-7.5 -0.5 -8.4 2 -8 5" stroke="#2a1a0e" stroke-width="2" fill="none" stroke-linecap="round"/>
<path d="M-6 -1 C-6 -3.6 -2.5 -3.6 1 -3.4 L3 -3.6 C4.5 -5 6 -7 7.4 -8.2 L8.2 -8.9 L8.8 -7.8 L11 -5.6 C11.4 -4.6 10.6 -4 9.8 -4.4 L8 -5 C7 -3.6 6.2 -1.5 5.4 0.5 C4.6 2.5 2 3 0 3 L-3.6 3 C-5.6 3 -6.3 1 -6 -1 Z" fill="#9a5c32" stroke="#2a1a0e" stroke-width="1" stroke-linejoin="round"/>
<path d="M2.8 -3.8 C4.4 -5.2 6 -7 7.8 -8.6" stroke="#5a321a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
<path d="M-3.5 -2.2 C-1.5 -2.8 1 -2.6 2.6 -2.6" stroke="#c98a5a" stroke-width="0.9" fill="none" stroke-linecap="round"/>
<circle cx="8.8" cy="-6.6" r="0.6" fill="#2a1a0e"/></g>
<path d="M-14 -1.5 C-14.5 -10 -12 -12.6 -6.5 -12.6 C-1 -12.6 1.5 -10 1 -1.5 Z" fill="#f2e8cc" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-10 -12.2 C-11 -8 -11 -4 -10.5 -1.5 M-6.5 -12.6 V-1.5 M-3 -12.2 C-2 -8 -2 -4 -2.5 -1.5" stroke="#b8a37a" stroke-width="0.9" fill="none"/>
<path d="M-12.5 -6 C-12.6 -9.5 -11.4 -11.4 -9 -11.8" stroke="#fffaf0" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M-15 -2 H2 L1 3.5 H-14 Z" fill="#7a4a26" stroke="#2a1a0e" stroke-width="1.1" stroke-linejoin="round"/>
<rect x="-12.6" y="-0.7" width="3" height="2.6" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.6"/>
<rect x="-8.4" y="-0.7" width="3" height="2.6" fill="#c23b2b" stroke="#2a1a0e" stroke-width="0.6"/>
<rect x="-4.2" y="-0.7" width="3" height="2.6" fill="#3b6fc4" stroke="#2a1a0e" stroke-width="0.6"/>
<circle cx="-11" cy="6.4" r="3.8" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-11" cy="6.4" r="2.8" fill="none" stroke="#e0bc4e" stroke-width="0.9"/><path d="M-13.8 6.4 H-8.2 M-11 3.6000000000000005 V9.2 M-12.959999999999999 4.44 L-9.040000000000001 8.36 M-9.040000000000001 4.44 L-12.959999999999999 8.36" stroke="#e0bc4e" stroke-width="0.6"/><circle cx="-11" cy="6.4" r="0.95" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/><circle cx="-2.2" cy="6.8" r="3.3" fill="#3d2a1c" stroke="#2a1a0e" stroke-width="1"/><circle cx="-2.2" cy="6.8" r="2.3" fill="none" stroke="#e0bc4e" stroke-width="0.9"/><path d="M-4.5 6.8 H0.09999999999999964 M-2.2 4.5 V9.1 M-3.81 5.1899999999999995 L-0.5900000000000003 8.41 M-0.5900000000000003 5.1899999999999995 L-3.81 8.41" stroke="#e0bc4e" stroke-width="0.6"/><circle cx="-2.2" cy="6.8" r="0.825" fill="#e0bc4e" stroke="#2a1a0e" stroke-width="0.5"/>
<path d="M-6.5 -12.6 V-15 M-6.5 -15 L-3 -14 L-6.5 -13 Z" stroke="#2a1a0e" stroke-width="0.7" fill="#c23b2b" stroke-linejoin="round"/>`,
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
  rowboat: `<ellipse cx="0.75" cy="8.1" rx="9.75" ry="2" fill="#000" opacity="0.2"/><path d="M-10.5 7.1 Q-0.25 8.5 9.0 6.7" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M7.5 6.1 Q10.5 5.9 11.3 7.9" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-4.5 1 L-11 7.5 M3 1 L9.5 7" stroke="#24160c" stroke-width="1.6" stroke-linecap="round"/>
<path d="M-4.5 1 L-11 7.5 M3 1 L9.5 7" stroke="#d9b36b" stroke-width="0.7" stroke-linecap="round"/>
<path d="M-1.6 2 L-2 -4 Q0 -5.4 2 -4 L1.8 2 Z" fill="#c23b2b" stroke="#24160c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-1 -2.6 L-4.5 1 M1.2 -2.6 L3 1" stroke="#e0b48c" stroke-width="1" stroke-linecap="round"/>
<circle cx="0" cy="-6.6" r="2.1" fill="#e0b48c" stroke="#24160c" stroke-width="0.9"/>
<path d="M-2.3 -7.4 Q0 -10 2.4 -7.4 Z" fill="#3d2a1c"/>
<path d="M-9.5 0.5 H9.5 Q8.5 5.8 3 6 H-5 Q-8.5 5.8 -9.5 0.5 Z" fill="#a0683e" stroke="#24160c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-9 1.8 H9" stroke="#d49a5e" stroke-width="0.9"/><path d="M-6.5 4.2 H6.5" stroke="#6b4222" stroke-width="0.7"/>`,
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
  freighter: `<ellipse cx="1.0" cy="9.2" rx="15.0" ry="2" fill="#000" opacity="0.2"/><path d="M-15.5 8.2 Q0.0 9.6 14.5 7.8" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.75" stroke-linecap="round"/><path d="M13 7.199999999999999 Q16 7.0 16.8 9.0" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.85" stroke-linecap="round"/>
<path d="M-1 -1 V-10 L5 -1 M5.5 -1 V-9 L10.5 -1" stroke="#59616b" stroke-width="1" fill="none"/>
<path d="M-1 -10 L5 -1 M5.5 -9 L10.5 -1" stroke="#e0bc4e" stroke-width="0.8"/>
<rect x="0" y="-3.6" width="4" height="2.6" fill="#c9a66b" stroke="#141a22" stroke-width="0.7"/><rect x="6.5" y="-3.6" width="4" height="2.6" fill="#4f9a54" stroke="#141a22" stroke-width="0.7"/>
<path d="M-11.5 -7.4 L-11 -13 H-7.6 L-7.2 -7.4 Z" fill="#2b3038" stroke="#141a22" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M-11.2 -11 H-7.4" stroke="#c23b2b" stroke-width="1.6"/>
<path d="M-13 -1 V-8 H-3 V-1 Z" fill="#eef1f3" stroke="#141a22" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12 -5.8 H-4" stroke="#2a6f96" stroke-width="1.3"/>
<path d="M-14.5 -1.2 H11 L14.8 -2.4 Q13.5 6.8 7 6.8 H-11 Q-14.5 6.4 -14.5 -1.2 Z" fill="#33505f" stroke="#141a22" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-14 0.4 H13.8" stroke="#5f8494" stroke-width="1"/>
<path d="M-14 4.8 Q0 5.6 13 4.2 L12.4 5.6 Q6 6.8 -11 6.8 Q-13.6 6.4 -14 4.8 Z" fill="#c23b2b"/>`,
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
  autohauler: `<ellipse cx="0" cy="10.6" rx="14.5" ry="2.2" fill="#000" opacity="0.22"/>
<path d="M-14.5 4 V-8.5 Q-14.5 -11.5 -11.5 -11.5 H2 Q3 -11.5 3 -10.5 V4 Z" fill="#dfe7ef" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11.6 -10.2 H1.8" stroke="#fff" stroke-width="1" stroke-linecap="round"/>
<path d="M-14.5 -1.6 H3" stroke="#2b3a4a" stroke-width="3"/>
<path d="M-14 -1.6 H2.6" stroke="#5ff0e0" stroke-width="1.1"/>
<path d="M-14.5 -1.6 H3" stroke="#5ff0e0" stroke-width="3.4" opacity="0.25"/>
<path d="M3.6 4 V-5.5 C3.6 -10 6 -11 9 -11 C12.5 -11 14.6 -6 14.8 -1 L14.8 4 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M6 -9.2 C9 -10 12 -8.6 13.4 -4.4" stroke="#5f7488" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M9.8 -2.6 H14.6" stroke="#5ff0e0" stroke-width="1.6" stroke-linecap="round"/>
<path d="M9.8 -2.6 H14.6" stroke="#5ff0e0" stroke-width="3.6" opacity="0.3" stroke-linecap="round"/>
<path d="M7 -11.2 Q8.4 -14 9.8 -11.2 Z" fill="#5ff0e0" stroke="#1c2230" stroke-width="0.7"/>
<circle cx="-11" cy="6.6" r="3" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-11" cy="6.6" r="1.35" fill="#5ff0e0"/><circle cx="-5" cy="6.6" r="3" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="-5" cy="6.6" r="1.35" fill="#5ff0e0"/><circle cx="10.4" cy="6.6" r="3" fill="#23272e" stroke="#1c2230" stroke-width="0.9"/><circle cx="10.4" cy="6.6" r="1.35" fill="#5ff0e0"/>`,
  cargojet: `<path d="M-11 -1.4 L-14.4 -7.4 H-12.2 L-8 -1.4 Z M-11 1.4 L-14.4 7.4 H-12.2 L-8 1.4 Z" fill="#c9d0d8" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M2.5 -2.8 L-8.5 -14.6 H-11.4 L-6.5 -2.8 Z M2.5 2.8 L-8.5 14.6 H-11.4 L-6.5 2.8 Z" fill="#d3d9e0" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<circle cx="-10" cy="-14.1" r="1" fill="#5ff0e0"/><circle cx="-10" cy="14.1" r="1" fill="#5ff0e0"/>
<g fill="#4a515c" stroke="#1e242c" stroke-width="0.7"><rect x="-6.6" y="-8.4" width="5" height="2.4" rx="1.1"/><rect x="-6.6" y="6" width="5" height="2.4" rx="1.1"/><rect x="-9.6" y="-12.3" width="4.4" height="2.2" rx="1"/><rect x="-9.6" y="10.1" width="4.4" height="2.2" rx="1"/></g>
<path d="M14.2 0 C13.6 -2.8 10.5 -3.6 6 -3.6 L-12.5 -2 L-14.6 0 L-12.5 2 L6 3.6 C10.5 3.6 13.6 2.8 14.2 0 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M-11 -1.1 H9.5 M-11 1.1 H9.5" stroke="#e07b39" stroke-width="1.2"/>
<path d="M-14.4 0 L-10.5 -1.2 V1.2 Z" fill="#e07b39"/>
<path d="M10.6 -2.2 Q13 0 10.6 2.2" stroke="#1d3a55" stroke-width="1.5" fill="none"/>
<path d="M-2 -2.9 H6" stroke="#fff" stroke-width="0.9"/>`,
  siliconI: `<path d="M-9 9 L-6 -3 L-3 -6 L0 -3 L-1 9 Z" fill="#dfe6f0" stroke="#5d6676" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-2 9 L-1 -8 L2 -12 L5 -8 L5 9 Z" fill="#f4f8fc" stroke="#5d6676" stroke-width="1" stroke-linejoin="round"/>
    <path d="M5 9 L6 -1 L9 -4 L11 0 L10 9 Z" fill="#cfd8e6" stroke="#5d6676" stroke-width="1" stroke-linejoin="round"/>
    <path d="M2 -12 L2 9 M-3 -6 L-3 9" stroke="#b6c2d4" stroke-width="0.8"/><path d="M0 -6 L1 -9" stroke="#fff" stroke-width="1.2"/>
    <path d="M-11 9 H12" stroke="#5d6676" stroke-width="1.2"/>`,
  cobaltI: `<path d="M-10 4 L-7 -6 L1 -10 L9 -5 L10 5 L3 10 L-6 9 Z" fill="#3b62c4" stroke="#1a2d66" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-7 -6 L-1 -2 L1 -10 M-1 -2 L3 10 M-1 -2 L10 5 M-1 -2 L-10 4" stroke="#24448f" stroke-width="0.9" fill="none"/>
    <path d="M-1 -2 L1 -10 L9 -5 Z" fill="#6f95ef"/><path d="M2 -8 L5 -6.5" stroke="#d6e2ff" stroke-width="1.3"/>`,
  chipI: `<rect x="-9" y="-9" width="18" height="18" rx="2" fill="#1f6b43" stroke="#0e3a22" stroke-width="1.2"/>
    <rect x="-5" y="-5" width="10" height="10" fill="#2b2f36" stroke="#c9d3dd" stroke-width="0.8"/>
    <path d="M-12 -5 H-9 M-12 0 H-9 M-12 5 H-9 M9 -5 H12 M9 0 H12 M9 5 H12 M-5 -12 V-9 M0 -12 V-9 M5 -12 V-9 M-5 9 V12 M0 9 V12 M5 9 V12" stroke="#e0c070" stroke-width="1.4"/>`,
  // v97: rocket fuel (a frosted cryogenic tank of hydrogen and oxygen) and water (a drop)
  fuelI: `<rect x="-7" y="-11" width="14" height="22" rx="6" fill="#e9f2f8" stroke="#2b3a46" stroke-width="1.2"/>
    <path d="M-7 -3 H7 M-7 4 H7" stroke="#7fa8c0" stroke-width="1"/><rect x="-3" y="-14" width="6" height="3.5" rx="1" fill="#9aa1a8" stroke="#2b3a46" stroke-width="0.8"/>
    <text x="0" y="1.5" font-size="6.5" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#1d5a7a">H₂</text>
    <path d="M-4.5 -9 L-4.5 9" stroke="#fff" stroke-width="1.3" opacity="0.8"/><path d="M2 8 L5 8" stroke="#5fc4f0" stroke-width="1.6"/>`,
  waterI: `<path d="M0 -12 C4 -5 9 0 9 4.5 A9 9 0 0 1 -9 4.5 C-9 0 -4 -5 0 -12 Z" fill="#3a9be0" stroke="#164a78" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M-4.5 3 A5 5 0 0 0 -1 8.5" stroke="#bfe6ff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="-3.5" cy="-1" r="1.1" fill="#dff3ff"/>`,
  batteryI: `<rect x="-7" y="-10" width="14" height="22" rx="2" fill="#2b2f36" stroke="#0f1216" stroke-width="1.2"/>
    <rect x="-3" y="-13" width="6" height="3" fill="#9aa1a8"/><rect x="-5" y="-2" width="10" height="12" fill="#e0e36a"/>
    <path d="M1 -8 L-2 -2 H1 L-1 4" stroke="#e0e36a" stroke-width="1.4" fill="none"/>`,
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
  datacenter: `<rect x="-11" y="-7" width="25" height="21" rx="1" fill="#000" opacity="0.24"/>
    <path d="M-12 -5 L-9 -10 H12 V-5 Z" fill="#9aa4ae" stroke="#14181e" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="-3" cy="-7.5" r="1.9" fill="#3a4250" stroke="#14181e" stroke-width="0.7"/><circle cx="5" cy="-7.5" r="1.9" fill="#3a4250" stroke="#14181e" stroke-width="0.7"/>
    <rect x="-12" y="-5" width="24" height="17" rx="1" fill="#d3d9df" stroke="#14181e" stroke-width="1.1"/>
    <rect x="-10" y="-3" width="5.6" height="13" fill="#232a35" stroke="#14181e" stroke-width="0.6"/>
    <rect x="-2.8" y="-3" width="5.6" height="13" fill="#232a35" stroke="#14181e" stroke-width="0.6"/>
    <rect x="4.4" y="-3" width="5.6" height="13" fill="#232a35" stroke="#14181e" stroke-width="0.6"/>
    <path d="M-8.6 0 H-5.8 M-1.4 4.5 H1.4 M5.8 0 H8.6" stroke="#7be08a" stroke-width="2"/>
    <path d="M-8.6 4.5 H-5.8 M-1.4 0 H1.4 M5.8 4.5 H8.6" stroke="#5fe0f6" stroke-width="2"/>`,
  computer: `<rect x="-10" y="-6" width="23" height="19" rx="1" fill="#000" opacity="0.22"/>
    <path d="M-12.5 -2 L-9 -9 H9 L12.5 -2 Z" fill="#7a8794" stroke="#1a1e24" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-10 -4 H10" stroke="#a3b0bc" stroke-width="0.9"/>
    <path d="M0 -9 V-12.5" stroke="#1a1e24" stroke-width="0.9"/><circle cx="0" cy="-12.8" r="1.5" fill="#9fd0ff" stroke="#1a1e24" stroke-width="0.6"/>
    <rect x="-12" y="-2" width="24" height="13" rx="1" fill="#e6dfcc" stroke="#1a1e24" stroke-width="1.1"/>
    <rect x="-10.6" y="-0.6" width="4.6" height="10.2" rx="0.5" fill="#cbbf9f" stroke="#4a4030" stroke-width="0.7"/>
    <rect x="6" y="-0.6" width="4.6" height="10.2" rx="0.5" fill="#cbbf9f" stroke="#4a4030" stroke-width="0.7"/>
    <circle cx="-8.3" cy="2.2" r="1.7" fill="#2b3038"/><circle cx="-8.3" cy="2.2" r="0.55" fill="#e6dfcc"/>
    <circle cx="8.3" cy="2.2" r="1.7" fill="#2b3038"/><circle cx="8.3" cy="2.2" r="0.55" fill="#e6dfcc"/>
    <path d="M-9.6 6 H-7 M-9.6 7.8 H-7 M7 6 H9.6 M7 7.8 H9.6" stroke="#8a7e62" stroke-width="0.8"/>
    <rect x="-4.6" y="-0.6" width="9.2" height="7.4" rx="1" fill="#1d2633" stroke="#1a1e24" stroke-width="0.9"/>
    <path d="M-3 1.4 H2.5 M-3 3.4 H1 M-3 5.2 H3" stroke="#7bd389" stroke-width="1"/>
    <path d="M-4 9 H-2.6 M-0.7 9 H0.7 M2.6 9 H4" stroke="#d64045" stroke-width="1.1"/>`,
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
  uranI: pix(['...GGG...', '..GLLLG..', '.GLHHLLG.', 'GLLHLLLLG', 'GLLLLLLLG', '.GLLLLLG.', '..GGGGG..'], { G: '#2e6b1f', L: '#7ee05a', H: '#d6ffb0' }),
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
  radioscope: `<rect x="-11" y="-6" width="24" height="20" rx="1" fill="#000" opacity="0.24"/>
    <rect x="-3" y="3" width="6" height="9" fill="#8f98a2" stroke="#1a1e24" stroke-width="1"/>
    <ellipse cx="0" cy="-1" rx="12" ry="11" fill="#eef2f6" stroke="#1a1e24" stroke-width="1"/><ellipse cx="0" cy="-1" rx="8" ry="7.4" fill="#d4dae0"/>
    <path d="M-9 -8 L0 -1 M9 -8 L0 -1 M0 9 L0 -1" stroke="#6a7480" stroke-width="0.8"/><circle cx="0" cy="-1" r="1.8" fill="#4a5058"/>`,
  radioarray: `<rect x="-12" y="-8" width="26" height="22" rx="1" fill="#000" opacity="0.22"/>
    ${[[-7, -5], [7, -5], [0, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.4" fill="#eef2f6" stroke="#1a1e24" stroke-width="1"/><circle cx="${x}" cy="${y}" r="4" fill="#d4dae0"/><circle cx="${x}" cy="${y}" r="1.2" fill="#4a5058"/>`).join('')}
    <path d="M-7 -5 L7 -5 L0 6 Z" fill="none" stroke="#8a929c" stroke-width="0.8" stroke-dasharray="1.5 1.5"/>`,
  greatscope: `<rect x="-11" y="-6" width="24" height="20" rx="1" fill="#000" opacity="0.24"/>
    <rect x="-12" y="-2" width="24" height="14" fill="#d8dde2" stroke="#1a1e24" stroke-width="1"/>
    <circle cx="0" cy="-2" r="11" fill="#f4f6f8" stroke="#1a1e24" stroke-width="1"/>
    <path d="M-3 -13 L3 -13 L3 9 L-3 9 Z" fill="#1a2030" stroke="#1a1e24" stroke-width="0.8"/><path d="M-3 -13 L3 -13 L3 -8 L-3 -8 Z" fill="#7fc8ff"/>
    <path d="M-11 -2 A11 11 0 0 1 -6 -11.5" stroke="#b8c0c8" stroke-width="1.6" fill="none"/>`,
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
  recycler: `<ellipse cx="1" cy="8.5" rx="13" ry="4" fill="#000" opacity="0.2"/>
<path d="M-8 4 H8 M-8 -1 H8" stroke="#5d6676" stroke-width="1.4"/>
<path d="M-12 9 V-4 A3.6 1.6 0 0 1 -4.8 -4 V9 Z" fill="#cfd8e2" stroke="#2b3a46" stroke-width="1"/><ellipse cx="-8.4" cy="-4" rx="3.6" ry="1.6" fill="#eef3f7" stroke="#2b3a46" stroke-width="0.8"/>
<path d="M-3.6 10 V-7 A3.6 1.6 0 0 1 3.6 -7 V10 Z" fill="#dfe6ee" stroke="#2b3a46" stroke-width="1"/><ellipse cx="0" cy="-7" rx="3.6" ry="1.6" fill="#f6f9fb" stroke="#2b3a46" stroke-width="0.8"/>
<path d="M4.8 9 V-4 A3.6 1.6 0 0 1 12 -4 V9 Z" fill="#cfd8e2" stroke="#2b3a46" stroke-width="1"/><ellipse cx="8.4" cy="-4" rx="3.6" ry="1.6" fill="#eef3f7" stroke="#2b3a46" stroke-width="0.8"/>
<path d="M-1.6 1 C-1 3 1 3 1.6 1 C1 -1 0 -2.5 0 -2.5 C0 -2.5 -1 -1 -1.6 1 Z" fill="#3a9be0"/>
<path d="M-10.5 -2 V6 M-2 -5 V7 M6.5 -2 V6" stroke="#ffffff" stroke-width="0.9" opacity="0.7"/>`,
  granary: `<ellipse cx="1.5" cy="5" rx="12" ry="9" fill="#000" opacity="0.22"/>
    <rect x="-9" y="-4" width="18" height="14" rx="2" fill="#d9b277" stroke="#4a3216" stroke-width="1"/>
    <path d="M-9 0 H9 M-9 4 H9" stroke="#a8824c" stroke-width="0.8"/>
    <path d="M-11 -3 L0 -12 L11 -3 Z" fill="#c4803a" stroke="#4a3216" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-6 -6 L0 -10.5 L6 -6" fill="none" stroke="#e2a860" stroke-width="0.8"/>
    <rect x="-2.5" y="3" width="5" height="7" fill="#6a4a26" stroke="#4a3216" stroke-width="0.7"/>
    <circle cx="5.5" cy="-1" r="1.2" fill="#f2cf6a"/><circle cx="-5.5" cy="-1" r="1.2" fill="#f2cf6a"/>`,
  observatory: `<rect x="-12" y="-8" width="26" height="22" rx="1" fill="#000" opacity="0.24"/>
    <rect x="-13" y="0" width="16" height="12" fill="#e8e4d8" stroke="#1a1e24" stroke-width="1"/>
    <circle cx="-5" cy="0" r="8" fill="#f4f6f8" stroke="#1a1e24" stroke-width="1"/><path d="M-7 -8 L-3 -8 L-3 6 L-7 6 Z" fill="#1a2030"/><path d="M-7 -8 L-3 -8 L-3 -4 L-7 -4 Z" fill="#c8a0ff"/>
    <circle cx="8" cy="-6" r="5.2" fill="#eef2f6" stroke="#1a1e24" stroke-width="1"/><circle cx="8" cy="-6" r="1.2" fill="#4a5058"/>
    <circle cx="9" cy="7" r="4.4" fill="#eef2f6" stroke="#1a1e24" stroke-width="1"/><circle cx="9" cy="7" r="1" fill="#4a5058"/>`,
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
  terraformer: `<rect x="-10" y="-6" width="24" height="20" rx="2" fill="#000" opacity="0.22"/>
    <circle cx="-8.5" cy="-9" r="3.6" fill="#d8f2d0" stroke="#5f8f5a" stroke-width="0.7"/><circle cx="-10.5" cy="-12" r="2.5" fill="#eaf8e4" stroke="#5f8f5a" stroke-width="0.6"/>
    <circle cx="9" cy="-10" r="3" fill="#d8f2d0" stroke="#5f8f5a" stroke-width="0.7"/><circle cx="11" cy="-12.6" r="1.9" fill="#eaf8e4" stroke="#5f8f5a" stroke-width="0.6"/>
    <rect x="-12.5" y="5" width="25" height="7.5" rx="2" fill="#b9c0c8" stroke="#2b3038" stroke-width="1"/>
    <path d="M-12 7.5 H12" stroke="#dfe4e8" stroke-width="0.9"/>
    <rect x="-11" y="-5" width="4" height="10" fill="#8f979e" stroke="#2b3038" stroke-width="0.9"/><rect x="7" y="-5" width="4" height="10" fill="#8f979e" stroke="#2b3038" stroke-width="0.9"/>
    <path d="M-11.5 -6 H-6.5 M6.5 -6 H11.5" stroke="#2b3038" stroke-width="1.6"/>
    <path d="M-7 5 V-3 A7 7 0 0 1 7 -3 V5 Z" fill="#9fe39a" fill-opacity="0.9" stroke="#1f4a22" stroke-width="1"/>
    <path d="M-5 5 V0 L-3 -3 L-1 0 V5 Z M1 5 V-2 L3.2 -6 L5.4 -2 V5 Z" fill="#2f8f3f"/>
    <path d="M-4 -3.5 A5 5 0 0 1 2 -8" stroke="#eaffe4" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M0 -10 V-13" stroke="#2b3038" stroke-width="1"/><circle cx="0" cy="-13.4" r="1.2" fill="#5fc4f0" stroke="#1d5a7a" stroke-width="0.5"/>
    <circle cx="-8" cy="9" r="1.3" fill="#5fc4f0"/><circle cx="8" cy="9" r="1.3" fill="#7be08a"/><path d="M-4 9 H4" stroke="#59616b" stroke-width="1.2"/>`,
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
  jet: `<path d="M-11 -1 L-14 -6.2 H-12.2 L-8.5 -1 Z M-11 1 L-14 6.2 H-12.2 L-8.5 1 Z" fill="#b9c2cc" stroke="#1e242c" stroke-width="0.9" stroke-linejoin="round"/>
<path d="M1.5 -2 L-8 -13.8 H-10.2 L-6.5 -2 Z M1.5 2 L-8 13.8 H-10.2 L-6.5 2 Z" fill="#c9d1da" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-9.4 -13.4 L-8.2 -12 M-9.4 13.4 L-8.2 12" stroke="#2a6f96" stroke-width="1.2"/>
<rect x="-6.8" y="-8.3" width="5" height="2.2" rx="1" fill="#4a515c" stroke="#1e242c" stroke-width="0.7"/><rect x="-6.8" y="6.1" width="5" height="2.2" rx="1" fill="#4a515c" stroke="#1e242c" stroke-width="0.7"/>
<path d="M14 0 C13.2 -1.8 10.5 -2.4 7 -2.4 L-12.5 -1.4 L-14.2 0 L-12.5 1.4 L7 2.4 C10.5 2.4 13.2 1.8 14 0 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-12 -0.1 H10" stroke="#2a6f96" stroke-width="1.4"/>
<path d="M-14 0 L-10.5 -0.9 V0.9 Z" fill="#2a6f96"/>
<path d="M10.6 -1.4 Q12.6 0 10.6 1.4" stroke="#1d3a55" stroke-width="1.3" fill="none"/>`,
  bridge: `<path d="M-15 3 H15 V12 H-15 Z" fill="#3a7fc0"/>
    <path d="M-14 10 q2 -1 4 0 t4 0 M2 10 q2 -1 4 0 t4 0" stroke="#8fd0ff" stroke-width="0.8" fill="none"/>
    <path d="M-15 -4 H15 V9 H11 V6 A6 6 0 0 0 -1 6 V9 H1 V6 A6 6 0 0 0 -11 6 V9 H-15 Z" transform="translate(0 0)" fill="none"/>
    <path d="M-15 -4 H15 V10 H12.5 V7 A5.5 5.5 0 0 0 1.5 7 V10 H-1.5 V7 A5.5 5.5 0 0 0 -12.5 7 V10 H-15 Z" fill="#c2b49a" stroke="#4f4234" stroke-width="1" stroke-linejoin="round"/>
    <path d="M-12.5 7 A5.5 5.5 0 0 1 -1.5 7 M1.5 7 A5.5 5.5 0 0 1 12.5 7" stroke="#8a7a62" stroke-width="1.4" fill="none"/>
    <path d="M-15 0 H15" stroke="#a08f74" stroke-width="0.7"/><path d="M-10 0 V3 M-4 0 V3 M4 0 V3 M10 0 V3 M-13.5 4 V7 M-7 3 V1 M7 3 V1 M13.5 4 V7" stroke="#a08f74" stroke-width="0.6"/>
    <path d="M-15 -7 H15 V-4 H-15 Z" fill="#8f8170" stroke="#4f4234" stroke-width="1"/>
    <path d="M-15 -8.2 H15" stroke="#e0d6c2" stroke-width="1.4"/><path d="M-12 -7 V-4 M-6 -7 V-4 M0 -7 V-4 M6 -7 V-4 M12 -7 V-4" stroke="#6e6252" stroke-width="0.6"/>`,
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
  shuttle: `<path d="M-3.4 2 L-12.5 10.5 L-12 12 H12 L12.5 10.5 L3.4 2 Z" fill="#eef1f3" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M-3.4 2 L-12.5 10.5 L-12 12 L-10.8 11 L-3.4 4.2 Z M3.4 2 L12.5 10.5 L12 12 L10.8 11 L3.4 4.2 Z" fill="#2b3038"/>
<path d="M0 -14 C3 -11 3.6 -6 3.6 0 V12 H-3.6 V0 C-3.6 -6 -3 -11 0 -14 Z" fill="#f6f8fa" stroke="#1e242c" stroke-width="1" stroke-linejoin="round"/>
<path d="M0 -14 C1.8 -12.2 2.6 -10.5 3 -9 H-3 C-2.6 -10.5 -1.8 -12.2 0 -14 Z" fill="#2b3038"/>
<path d="M-2 -8 Q0 -9 2 -8 L1.6 -6.6 H-1.6 Z" fill="#1d3a55" stroke="#1e242c" stroke-width="0.5"/>
<path d="M-2.2 -3 V9 M2.2 -3 V9" stroke="#c9d0d8" stroke-width="0.8"/>
<path d="M-1 11 L-1.4 4 L0 1.5 L1.4 4 L1 11 Z" fill="#2b3038"/>
<path d="M-4 12 L-4.6 14 H-1.6 L-2 12 Z M4 12 L4.6 14 H1.6 L2 12 Z M-1 12 L-1.4 14.4 H1.4 L1 12 Z" fill="#59616b" stroke="#1e242c" stroke-width="0.6" stroke-linejoin="round"/>
<path d="M-6 6 H-3.6 M3.6 6 H6" stroke="#2a6f96" stroke-width="0" />
<rect x="-2.6" y="-1" width="1.4" height="1.4" fill="#c23b2b"/><rect x="-1.2" y="-1" width="1.4" height="1.4" fill="#eef1f3"/><rect x="0.2" y="-1" width="1.4" height="1.4" fill="#2a6f96"/>`,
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
  SHAPES.sp_handcart = metal(SHAPES.handcart) + tank(11.4, -3.2) + helmet(10.4, -4.4, 3.4);
  SHAPES.sp_horse = SHAPES.horse + helmet(10.5, -5.9, 3.3);
  SHAPES.sp_carriage = metal(SHAPES.carriage) + helmet(12.7, -3.1, 2.8);
  SHAPES.sp_caravan = metal(SHAPES.caravan) + helmet(12.7, -2.7, 2.6);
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
  SHAPES.sp_truck = buggy({ pod: '#e9edf1', podLine: '#e07b39', accent: '#e07b39', glow: '#c8ced4', driver: seat('#f2f4f6') });
  SHAPES.sp_etruck = buggy({ pod: '#f2f5f7', podLine: '#3aa65a', accent: '#3aa65a', glow: '#7be08a', driver: seat('#f2f4f6'),
    roof: `<rect x="-13.2" y="-12.4" width="14.2" height="2.6" fill="#1d3e78" stroke="#0e1d3a" stroke-width="0.6"/><path d="M-9.6 -12.4 V-9.8 M-6 -12.4 V-9.8 M-2.4 -12.4 V-9.8 M-13.2 -11.1 H1" stroke="#5a86c8" stroke-width="0.4"/>` });
  // the self-driving buggy: nobody aboard, a sensor dome and a cyan light strip
  SHAPES.sp_autohauler = buggy({ pod: '#dfe7ef', podLine: '#5ff0e0', accent: '#5ff0e0', glow: '#5ff0e0',
    driver: `<path d="M2.4 0.2 V-4.6 Q3 -7.6 8 -7.4 Q12.6 -7.2 13.8 -2.6 V0.2 Z" fill="#2b3a4a" stroke="#1c2230" stroke-width="0.9"/><path d="M9.2 -2.4 H13.6" stroke="#5ff0e0" stroke-width="1.5" stroke-linecap="round"/><circle cx="7.4" cy="-8.4" r="1.4" fill="#5ff0e0" stroke="#1c2230" stroke-width="0.6"/>` });
}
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
const BLD_CODE = { settlement: 1, station: 3, port: 4, burner: 6, rig: 7, solar: 8, cabin: 9, camp: 10, silo: 11, mortar: 12, airdef: 13, turret: 14,
  farm: 15, farm2: 16, farm3: 17, derrick: 18, oilplant: 19, airport: 20, base: 21, fort: 22, reactor: 23, pad: 24, drill: 25, lpad: 26, terraformer: 27, receiver: 28, refinery: 29, chipfab: 30, datacenter: 31, computer: 32, rocketfab: 33, university: 34, telescope: 35, radioscope: 36, radioarray: 37, greatscope: 38, observatory: 39, granary: 40, melter: 41, recycler: 42 };
const BLD_COLOR = { settlement: '#de6d4c', station: '#8f979f', port: '#a67c52',
  burner: '#8a5a44', rig: '#e0a93a', solar: '#1d3e78', cabin: '#a0683e', camp: '#c9a66b', silo: '#6c7480', mortar: '#8f7a52', airdef: '#4f7f8c', turret: '#6f7a4a',
  farm: '#d9b24a', farm2: '#e0bc4e', farm3: '#e8c652', derrick: '#2b2f36', oilplant: '#4a4f57', airport: '#59616b', base: '#6f7a4a', fort: '#9aa1a8', reactor: '#cfd6dc', pad: '#b3b9be', drill: '#dfe8ef', lpad: '#8f979f', terraformer: '#5aa05a', receiver: '#e8d27a', refinery: '#b9c0ca', chipfab: '#2f8f5a', datacenter: '#3a4250', computer: '#9fd0ff', rocketfab: '#c9ced4', university: '#c9a96a', telescope: '#8a6a3a', radioscope: '#d8dde2', radioarray: '#c8ced4', greatscope: '#e8ecf0', observatory: '#f0f0ea', granary: '#c49a5a', melter: '#5fc4f0', recycler: '#cfd8e2' };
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
  const steps = [];
  for (let t = type; t;) {
    if (t === have) return steps;
    steps.unshift(t);
    const f = CFG.buildings[t].from;
    if (Array.isArray(f)) return f.includes(have) ? steps : null;   // a branching ladder: only as an upgrade
    t = f;
  }
  return have ? null : steps;
}
const RES_ICON = { wood: 'tree', stone: 'rock', iron: 'ore', oil: 'oilI', wheat: 'wheat', gold: 'goldI', uranium: 'uranI', silicon: 'siliconI', cobalt: 'cobaltI', chips: 'chipI', batteries: 'batteryI', rfuel: 'fuelI', water: 'waterI' };
const RESOURCES = ['wood', 'stone', 'iron', 'oil', 'wheat', 'uranium', 'gold', 'silicon', 'cobalt', 'chips', 'batteries', 'rfuel', 'water'];   // (v97: rocket fuel and water)   // what a domain stores
