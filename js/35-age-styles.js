'use strict';
// Game Trial · js/35-age-styles.js · Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match.
// Part 35 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v90 (owner, 2026-12-06: "draft a distinct style for them at each level and at each size"; neighbouring ages may share
// a style "but please give [them] changes nonetheless (ie mild color improvement)"). The ten ages share six styles; the
// later age of a pair gets a richer palette. Every picture is made here from a few shapes, on the same 30×30 grid as the
// game's other sprites, and turned into a picture the first time it is needed (so nothing is made for ages nobody reached).

// age (0 Ancient … 9 Stellar) -> [style, colour variant]
const AGE_STYLE = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [5, 2]];
const AGE_STYLE_NAME = ['ancient huts', 'classical stone', 'medieval timber', 'brick and clock towers', 'concrete and glass', 'space-age domes'];
// palettes: [walls, roofs, trim/outline, accent, window light]; one per variant
const AGE_PAL = [
  [['#c9a36b', '#b8913f', '#5a3d22', '#8a6a3a', '#f2d98a']],
  [['#efe6d2', '#c4623e', '#5d4630', '#d9d0bb', '#f2d98a']],
  [['#e6d6b2', '#4f5560', '#3a2a1c', '#7a4a2a', '#f2c860']],
  [['#b9654a', '#5c6670', '#3b241a', '#e2c98a', '#f6d77c'], ['#9d4f3c', '#4a5058', '#2a1a14', '#c9a86a', '#ffd36a']],
  [['#c2c8cf', '#7f8c99', '#2b323d', '#6fa8dc', '#cfe8ff'], ['#bcc6cc', '#5f8f8f', '#24303a', '#58c4c0', '#bff4f0']],
  [['#eef3f8', '#bfd2e6', '#3a4a5e', '#5fb8ff', '#9fe6ff'], ['#eef1fb', '#c4c8ee', '#3c3e66', '#8f8bff', '#c8c4ff'], ['#f4f6ff', '#d6c8f2', '#3e2f66', '#c07cff', '#f0d0ff']],
];
const ageOf = b => owner[b.i] ? realmEra() : aiOf[b.i] ? nationEra(game.nations[aiOf[b.i] - 1]) : 0;
// (1.56: remembered beside the nation's research, kept apart from the game so saves don't change, until it changes)
const ERA_MEMO = new WeakMap();
function nationEra(n) { if (!n || !n.R) return 0; const m = ERA_MEMO.get(n.R); if (m && m.n === n.R.size) return m.e; let e = 0; for (const id of n.R) { const t = TECH[id]; if (t && t.era > e) e = t.era; } ERA_MEMO.set(n.R, { n: n.R.size, e }); return e; }

const ASH = '<ellipse cx="0" cy="10.5" rx="13" ry="2.8" fill="#000" opacity="0.22"/>';
// one building, by style: x = centre, y = ground line, w = width, h = wall height
function ageHouse(st, P, x, y, w, h, roofK = 1) {
  const [wall, roof, ink, acc, lit] = P, l = x - w / 2, r = x + w / 2, top = y - h;
  const win = (n, yy) => { let s = ''; for (let k = 0; k < n; k++) { const wx = l + (k + 0.5) * w / n - 0.9; s += `<rect x="${wx.toFixed(1)}" y="${yy.toFixed(1)}" width="1.8" height="1.8" fill="${lit}"/>`; } return s; };
  if (st === 0) {                                  // a round hut with a thatched cone
    return `<rect x="${l}" y="${top}" width="${w}" height="${h}" rx="${w * 0.3}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
      <path d="M${l - 1.5} ${top + 1} Q${x} ${top - w * 0.9 * roofK} ${r + 1.5} ${top + 1} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8"/>
      <path d="M${x - 1} ${y} V${y - h * 0.55} H${x + 1} V${y} Z" fill="${ink}"/>`;
  }
  if (st === 1) {                                  // whitewashed stone, a low tiled roof
    return `<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
      <path d="M${l - 1.2} ${top} L${x} ${top - w * 0.32 * roofK} L${r + 1.2} ${top} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8" stroke-linejoin="round"/>
      ${win(Math.max(1, Math.round(w / 5)), top + h * 0.3)}`;
  }
  if (st === 2) {                                  // timber-framed, a steep slate roof
    return `<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
      <path d="M${l} ${top} L${r} ${y} M${r} ${top} L${l} ${y} M${l} ${top + h / 2} H${r}" stroke="${acc}" stroke-width="0.7"/>
      <path d="M${l - 1} ${top} L${x} ${top - w * 0.75 * roofK} L${r + 1} ${top} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8" stroke-linejoin="round"/>
      ${win(Math.max(1, Math.round(w / 6)), top + h * 0.6)}`;
  }
  if (st === 3) {                                  // brick, a grey roof and a chimney
    let s = `<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
      <path d="M${l - 0.8} ${top} L${l + w * 0.2} ${top - w * 0.4 * roofK} H${r - w * 0.2} L${r + 0.8} ${top} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8" stroke-linejoin="round"/>
      <rect x="${r - w * 0.3}" y="${top - w * 0.55 * roofK}" width="1.8" height="${w * 0.3}" fill="${wall}" stroke="${ink}" stroke-width="0.6"/>`;
    for (let yy = top + 1.6; yy < y - 1.5; yy += 3) s += win(Math.max(1, Math.round(w / 4)), yy);
    return s;
  }
  if (st === 4) {                                  // concrete and glass, flat-topped
    let s = `<rect x="${l}" y="${top}" width="${w}" height="${h}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
      <rect x="${l - 0.6}" y="${top - 1.2}" width="${w + 1.2}" height="1.2" fill="${roof}" stroke="${ink}" stroke-width="0.5"/>`;
    for (let yy = top + 1.2; yy < y - 1; yy += 2.4) s += `<rect x="${l + 1}" y="${yy.toFixed(1)}" width="${w - 2}" height="1.3" fill="${acc}" opacity="0.85"/>`;
    return s;
  }
  // st 5: a white dome on a ring, a glowing band
  return `<rect x="${l}" y="${y - h * 0.45}" width="${w}" height="${h * 0.45}" fill="${roof}" stroke="${ink}" stroke-width="0.7"/>
    <path d="M${l} ${y - h * 0.45} A${w / 2} ${h * 0.8 * roofK} 0 0 1 ${r} ${y - h * 0.45} Z" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
    <path d="M${l + w * 0.18} ${y - h * 0.45 - h * 0.35} A${w * 0.4} ${h * 0.5} 0 0 1 ${x} ${y - h * 0.45 - h * 0.72}" stroke="#fff" stroke-width="0.8" fill="none" opacity="0.8"/>
    <rect x="${l + 0.6}" y="${y - h * 0.3}" width="${w - 1.2}" height="1.2" fill="${acc}"/>`;
}
// the centrepiece of each style: hall, temple, church, clock tower, tower block, spire
function ageLandmark(st, P, x, y, s) {
  const [wall, roof, ink, acc, lit] = P;
  if (st === 0) return `<rect x="${x - 4 * s}" y="${y - 6 * s}" width="${8 * s}" height="${6 * s}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
    <path d="M${x - 6 * s} ${y - 5.5 * s} L${x} ${y - 13 * s} L${x + 6 * s} ${y - 5.5 * s} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8"/>
    <path d="M${x} ${y - 13 * s} V${y - 15 * s}" stroke="${ink}" stroke-width="0.8"/><path d="M${x} ${y - 15 * s} l2.5 1 l-2.5 1" fill="${acc}"/>`;
  if (st === 1) {
    let c = ''; for (let k = 0; k < 4; k++) c += `<rect x="${(x - 4.6 * s + k * 2.9 * s).toFixed(1)}" y="${y - 7 * s}" width="${1.2 * s}" height="${7 * s}" fill="${wall}" stroke="${ink}" stroke-width="0.5"/>`;
    return `<rect x="${x - 6 * s}" y="${y - 0.9 * s}" width="${12 * s}" height="${0.9 * s}" fill="${acc}" stroke="${ink}" stroke-width="0.5"/>${c}
      <rect x="${x - 6 * s}" y="${y - 8 * s}" width="${12 * s}" height="${1 * s}" fill="${wall}" stroke="${ink}" stroke-width="0.5"/>
      <path d="M${x - 6.5 * s} ${y - 8 * s} L${x} ${y - 11.5 * s} L${x + 6.5 * s} ${y - 8 * s} Z" fill="${roof}" stroke="${ink}" stroke-width="0.7" stroke-linejoin="round"/>`;
  }
  if (st === 2) return `<rect x="${x - 2.6 * s}" y="${y - 12 * s}" width="${5.2 * s}" height="${12 * s}" fill="#c9c2b4" stroke="${ink}" stroke-width="0.8"/>
    <path d="M${x - 3.4 * s} ${y - 12 * s} L${x} ${y - 18 * s} L${x + 3.4 * s} ${y - 12 * s} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8"/>
    <rect x="${x - 0.9 * s}" y="${y - 9 * s}" width="${1.8 * s}" height="${2.6 * s}" rx="${0.9 * s}" fill="${lit}"/>
    <path d="M${x} ${y - 18 * s} V${y - 20 * s} M${x - 1} ${y - 19.2 * s} H${x + 1}" stroke="${ink}" stroke-width="0.7"/>`;
  if (st === 3) return `<rect x="${x - 2.8 * s}" y="${y - 14 * s}" width="${5.6 * s}" height="${14 * s}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
    <circle cx="${x}" cy="${y - 10.5 * s}" r="${1.8 * s}" fill="#f6efe0" stroke="${ink}" stroke-width="0.6"/><path d="M${x} ${y - 10.5 * s} v-${1.3 * s} M${x} ${y - 10.5 * s} h${1 * s}" stroke="${ink}" stroke-width="0.5"/>
    <path d="M${x - 3.4 * s} ${y - 14 * s} L${x} ${y - 17.5 * s} L${x + 3.4 * s} ${y - 14 * s} Z" fill="${roof}" stroke="${ink}" stroke-width="0.8"/>`;
  if (st === 4) {
    let s2 = `<rect x="${x - 2.8 * s}" y="${y - 20 * s}" width="${5.6 * s}" height="${20 * s}" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>`;
    for (let yy = y - 19 * s; yy < y - 1; yy += 2.2 * s) s2 += `<rect x="${x - 2 * s}" y="${yy.toFixed(1)}" width="${4 * s}" height="${1.1 * s}" fill="${acc}" opacity="0.9"/>`;
    return s2 + `<path d="M${x} ${y - 20 * s} V${y - 23 * s}" stroke="${ink}" stroke-width="0.6"/><circle cx="${x}" cy="${y - 23 * s}" r="0.7" fill="#ff5a4a"/>`;
  }
  return `<path d="M${x - 3 * s} ${y} L${x - 0.8 * s} ${y - 20 * s} L${x} ${y - 24 * s} L${x + 0.8 * s} ${y - 20 * s} L${x + 3 * s} ${y} Z" fill="${wall}" stroke="${ink}" stroke-width="0.8"/>
    <path d="M${x} ${y - 22 * s} V${y - 4 * s}" stroke="${acc}" stroke-width="${0.9 * s}"/><circle cx="${x}" cy="${y - 24 * s}" r="${1 * s}" fill="${lit}"/>`;
}
// the pictures of one style/variant: houses h1 (small) h2 h3 (large), centrepieces c0 (hamlet) … c3 (city)
function ageShapes(st, v) {
  const P = AGE_PAL[st][Math.min(v, AGE_PAL[st].length - 1)], H = (x, y, w, h, k) => ageHouse(st, P, x, y, w, h, k);
  const tall = st >= 4 ? 1.6 : 1;                  // modern blocks rise higher
  return {
    h1: ASH + H(0, 9, 13, 8),
    h2: ASH + H(-5, 10, 10, 9 * tall) + H(5, 10, 9, 7 * tall),
    h3: ASH + H(-6, 11, 9, 12 * tall) + H(5, 11, 10, 15 * tall, 0.8),
    c0: ASH + H(-2, 10, 12, 8) + H(7, 10, 7, 5),
    c1: ASH + H(-8, 9, 8, 6) + H(8, 9, 8, 6) + ageLandmark(st, P, 0, 11, 0.7),
    c2: ASH + H(-10, 9, 7, 6 * tall) + H(10, 9, 7, 6 * tall) + H(-5, 12, 7, 6) + H(5, 12, 7, 6) + ageLandmark(st, P, 0, 10, 0.85),
    c3: ASH + H(-11, 11, 6, 10 * tall) + H(11, 11, 6, 12 * tall) + H(-6, 12, 6, 8 * tall) + H(6, 12, 6, 9 * tall) + ageLandmark(st, P, 0, 11, 1)
      + (st <= 2 ? `<path d="M-14 12.5 H14" stroke="${P[2]}" stroke-width="1.2" stroke-dasharray="2 1.2"/>` : ''),   // a town wall, early on
  };
}
// the picture for a style/variant/kind: made on first use (its image loads in a moment; until then the old one shows)
const AGE_RAS_ASKED = new Set();
function ageSprite(st, v, kind) {
  const name = `age${st}_${v}_${kind}`;
  if (RAS[name] || AGE_RAS_ASKED.has(name)) return RAS[name] ? name : null;
  AGE_RAS_ASKED.add(name);
  const inner = ageShapes(st, v)[kind];
  SVG[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30" width="64" height="64">${inner}</svg>`;
  const img = new Image();
  img.onload = () => { RAS[name] = [128, 40].map(px => { const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(img, 0, 0, px, px); return c; }); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[name]);
  return null;
}
// which picture a settlement's house or centrepiece uses now (falls back to the original picture while loading)
function ageSpriteFor(b, kind, fallback) {
  const [st, v] = AGE_STYLE[Math.min(9, ageOf(b))];
  return ageSprite(st, v, kind) || fallback;
}
// (1.67, owner) a colony founded by a hand-flown rocket has that rocket as its tower, in the colours of its town's style
function rkTowerSprite(b) {
  const [st, v] = AGE_STYLE[Math.min(9, ageOf(b))], P = AGE_PAL[st][Math.min(v, AGE_PAL[st].length - 1)], name = `rk${st}_${v}`;
  if (RAS[name] || AGE_RAS_ASKED.has(name)) return RAS[name] ? name : 'rocket';
  AGE_RAS_ASKED.add(name);
  const inner = SHAPES.rocket.split('#d64045').join(P[1]).split('#eef2f5').join(P[3]).split('#c4ccd3').join(P[0]);
  SVG[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30" width="64" height="64">${inner}</svg>`;
  const img = new Image();
  img.onload = () => { RAS[name] = [128, 40].map(px => { const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(img, 0, 0, px, px); return c; }); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[name]);
  return 'rocket';
}
// the colours of a settlement's dots when zoomed out: its style's roofs and walls
function agePixel(b, type) {
  const [st, v] = AGE_STYLE[Math.min(9, ageOf(b))], P = AGE_PAL[st][Math.min(v, AGE_PAL[st].length - 1)];
  return type === 'house' ? P[1] : type === 'house2' ? P[0] : P[3];
}
// a new age: a short notice (once per age)
function newAgeNote(era) {
  chronAge(era);                                   // (1.82) a new chapter
  const [st] = AGE_STYLE[Math.min(9, era)];
  notify(`🏛 A new age: the ${TT_ERAS[era]} age`, `Your towns take on a new look (${AGE_STYLE_NAME[st]}${era && AGE_STYLE[era - 1][0] === st ? ', in richer colours' : ''}), and every settlement holds ${Math.round(AGE_GROW * 100)}% more people on the same land.`);
}
