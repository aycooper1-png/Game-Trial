// Technology design pictures (2026-12-01). Every picture is a 300 × 200 SVG drawn in script, with the helpers of
// ../aliens-art.js (loaded first: P, skin, M, tex, cloud, planet, space, ground, dome, box, glow, cast, call, badge…).
// This file adds helpers of its own (all named t…); the pictures themselves are in art1.js … art5.js, in TPIC.
// tools/render-techs.mjs turns them into techs/pics/*.jpg, which the plain page techs.html shows.
'use strict';
const TPIC = {};

// ---------- near-realistic scenes ----------
// a sky: colours from the top down to the horizon at y
const tSky = (cols, y = 200) => `<rect width="300" height="${y}" fill="${lgu(cols.map((c, i) => [i / (cols.length - 1), c]), 0, 0, 0, y)}"/>`;
// a sun or star low in the sky, with its glow
const tSun = (x, y, r, col = '#fff6d8', halo = '#ffd27a', a = 0.7) => `${glow(x, y, r * 9, halo, a * 0.5)}${glow(x, y, r * 3.2, halo, a)}<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" filter="${glowF(r * 0.6, 1.6)}"/>`;
// a ridge of hills from x = 0 to 300 around height y (amp = how high they rise), filled down to the bottom
function tRidge(y, amp, sd, n = 9) {
  seedAt(sd); const pts = [];
  for (let k = 0; k <= n; k++) pts.push([k * 300 / n, y - rr(0, amp) + (k % 2 ? amp * 0.15 : 0)]);
  return cr(pts) + 'L300 200L0 200Z';
}
// hills: textured land behind (far, hazier) or in front
const tHills = (y, amp, pal, sd, o = {}) => `${terrain(tRidge(y, amp, sd, o.n || 9), pal, { seed: sd, f: o.f || [0.02, 0.05], ra: o.ra || 0.45, rs: o.rs || 4 })}${o.haze ? `<path d="${tRidge(y, amp, sd, o.n || 9)}" fill="${o.haze}" opacity="${o.ha || 0.35}"/>` : ''}`;
// haze across the picture (thicker lower down)
const tHaze = (y0, y1, col, a = 0.5) => `<rect x="0" y="${y0}" width="300" height="${y1 - y0}" fill="${lgu([[0, col, 0], [1, col, a]], 0, y0, 0, y1)}"/>`;
// a glass bubble habitat seen from the side: a half sphere with the sky reflected and a bright rim
function tBubble(x, y, r, o = {}) {
  const tint = o.tint || '#bfe6ff';
  return `${shd(x + r * 0.15, y + 1, r * 1.05, r * 0.16, 0.55)}
    <path d="M${f1(x - r)} ${y}A${r} ${r} 0 0 1 ${f1(x + r)} ${y}Z" fill="${rgu([[0, '#ffffff', 0.35], [0.5, tint, 0.16], [0.9, tint, 0.3], [1, '#ffffff', 0.55]], x - r * 0.3, y - r * 0.55, r * 1.25)}"/>
    ${o.inside || ''}
    ${o.lit ? `<ellipse cx="${x}" cy="${f1(y - r * 0.18)}" rx="${f1(r * 0.7)}" ry="${f1(r * 0.25)}" fill="${o.lit}" opacity="0.4" filter="${bl(r * 0.15)}"/>` : ''}
    <path d="M${f1(x - r)} ${y}A${r} ${r} 0 0 1 ${f1(x + r)} ${y}" fill="none" stroke="#e8f6ff" stroke-width="${f1(Math.max(0.6, r * 0.05))}" opacity="0.8"/>
    <path d="M${f1(x - r * 0.78)} ${f1(y - r * 0.42)}A${f1(r * 0.9)} ${f1(r * 0.9)} 0 0 1 ${f1(x - r * 0.1)} ${f1(y - r * 0.88)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.08)}" opacity="0.55" stroke-linecap="round" filter="${bl(r * 0.03 + 0.3)}"/>
    <rect x="${f1(x - r * 1.02)}" y="${f1(y - r * 0.08)}" width="${f1(r * 2.04)}" height="${f1(r * 0.1)}" fill="#6a7684"/>`;
}
// a metal tank or silo (a cylinder from the side): w wide, h tall, standing on y
const tTank = (x, y, w, h, col = ['#e8ecf0', '#8f98a2', '#3a424c'], cap = true) => `${shd(x + w * 0.1, y, w * 0.6, w * 0.12, 0.5)}
  <rect x="${f1(x - w / 2)}" y="${f1(y - h)}" width="${w}" height="${h}" fill="${lgu([[0, col[2]], [0.25, col[0]], [0.55, col[1]], [1, col[2]]], x - w / 2, 0, x + w / 2, 0)}"/>
  ${cap ? `<ellipse cx="${x}" cy="${f1(y - h)}" rx="${f1(w / 2)}" ry="${f1(w * 0.18)}" fill="${lgu([[0, col[0]], [1, col[1]]], x - w / 2, 0, x + w / 2, 0)}"/>` : ''}
  <path d="M${f1(x - w / 2)} ${f1(y - h * 0.35)}h${w}M${f1(x - w / 2)} ${f1(y - h * 0.7)}h${w}" stroke="#000" stroke-width="0.4" opacity="0.25"/>`;
// a block building from the side, lit from the left
const tBlock = (x, y, w, h, col = ['#d8dde2', '#9aa3ad'], win = '#ffd88a', sd = 1) => { seedAt(sd); return `${shd(x + w * 0.6, y, w * 0.6, 2, 0.45)}<rect x="${x}" y="${f1(y - h)}" width="${w}" height="${h}" fill="${lgu([[0, col[0]], [1, col[1]]], x, 0, x + w, 0)}"/>
  ${rep(Math.floor(h / 6), j => rep(Math.floor(w / 5), i => rnd() < 0.55 ? `<rect x="${f1(x + 1.5 + i * 5)}" y="${f1(y - h + 2 + j * 6)}" width="2" height="2.6" fill="${win}" opacity="${rr(0.5, 1).toFixed(2)}"/>` : ''))}`; };
// a person from the side (h tall, feet at y), in proportion, lit from the left: suit colour, helmet, pack, an optional
// powered frame (exoskeleton) or a tool (a function of the person's own X, Y, s)
function tFig(x, y, h, o = {}) {
  const s = h / 20, suit = o.suit || '#d8d2c4', dk = o.dark || shadeHex(suit, -0.35), f = o.face == null ? -1 : o.face;
  const X = v => f1(x - v * s * f), Y = v => f1(y - v * s), P2 = (u, v) => [x - u * s * f, y - v * s];
  const lit = lgu([[0, shadeHex(suit, 0.18)], [0.55, suit], [1, dk]], x - 2 * s, 0, x + 3 * s, 0);
  const L = (pts, w0, w1, fill, extra = '') => `<path d="${limb(pts.map(([u, v]) => P2(u, v)), w0 * s, w1 * s)}" fill="${fill}" ${extra}/>`;
  let out = shd(x + 1.5 * s, y, 3.4 * s, 0.7 * s, 0.55);
  out += L([[0.2, 9.4], [-0.5, 5], [-0.8, 0.6]], 1.6, 1.1, dk);                              // back leg
  out += `<ellipse cx="${X(-0.4)}" cy="${Y(0.35)}" rx="${f1(1.1 * s)}" ry="${f1(0.45 * s)}" fill="${shadeHex(dk, -0.3)}"/>`;
  if (o.pack) out += `<rect x="${f1(Math.min(+X(-1), +X(-2.9)))}" y="${Y(15.3)}" width="${f1(1.9 * s)}" height="${f1(5.2 * s)}" rx="${f1(0.5 * s)}" fill="${o.pack}" filter="${M.metal(3)}"/>`;
  out += L([[-0.4, 15], [-0.9, 12.2], [-0.5, 9.8]], 1.1, 0.8, dk);                            // back arm
  out += `<path d="M${X(-1.1)} ${Y(9.4)}C${X(-1.4)} ${Y(12)} ${X(-1.5)} ${Y(14.6)} ${X(-0.9)} ${Y(15.6)}Q${X(0.4)} ${Y(16.3)} ${X(1.8)} ${Y(15.6)}C${X(2.3)} ${Y(14)} ${X(2)} ${Y(11.5)} ${X(1.6)} ${Y(9.4)}Z" fill="${lit}" filter="${M.cloth(4)}"/>`; // torso
  out += `<path d="M${X(-1.1)} ${Y(10)}Q${X(0.3)} ${Y(10.6)} ${X(1.6)} ${Y(10)}" stroke="${dk}" stroke-width="${f1(0.5 * s)}" fill="none"/>`;                 // belt
  out += L([[1, 9.4], [1.5, 5], [1.2, 0.6]], 1.7, 1.15, lit, `filter="${M.cloth(3)}"`);        // front leg
  out += `<ellipse cx="${X(1.6)}" cy="${Y(0.35)}" rx="${f1(1.15 * s)}" ry="${f1(0.48 * s)}" fill="${shadeHex(dk, -0.25)}"/>`;
  out += L([[1.2, 15.1], [2.1, 12.4], [3.3, 10.8]], 1.15, 0.85, lit);                         // front arm
  out += `<circle cx="${X(3.4)}" cy="${Y(10.7)}" r="${f1(0.5 * s)}" fill="${o.helmet === false ? (o.skin || '#c89a78') : dk}"/>`;
  if (o.frame) out += `<path d="M${X(-1.2)} ${Y(1)}L${X(-1.4)} ${Y(9)}L${X(-1.3)} ${Y(15.5)}M${X(-1.4)} ${Y(9)}L${X(1.9)} ${Y(9)}M${X(-1.3)} ${Y(15.5)}L${X(2.2)} ${Y(12.4)}L${X(3.3)} ${Y(10.8)}M${X(1.9)} ${Y(9)}L${X(1.7)} ${Y(5)}L${X(1.4)} ${Y(0.8)}" stroke="${o.frame}" stroke-width="${f1(0.55 * s)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${[[-1.4, 9], [1.7, 5], [2.2, 12.4]].map(([u, v]) => `<circle cx="${X(u)}" cy="${Y(v)}" r="${f1(0.6 * s)}" fill="${o.frame}" stroke="#8f98a2" stroke-width="${f1(0.15 * s)}"/>`).join('')}`;
  out += `<rect x="${f1(Math.min(+X(0.1), +X(1)))}" y="${Y(16.9)}" width="${f1(0.9 * s)}" height="${f1(1 * s)}" fill="${o.skin || '#c89a78'}"/>`; // neck
  out += `<ellipse cx="${X(0.55)}" cy="${Y(17.9)}" rx="${f1(1.2 * s)}" ry="${f1(1.45 * s)}" fill="${lgu([[0, shadeHex(o.skin || '#c89a78', 0.15)], [1, shadeHex(o.skin || '#c89a78', -0.25)]], x - 1.5 * s, 0, x + 1.5 * s, 0)}"/>`;
  out += `<path d="M${X(-0.65)} ${Y(18.2)}Q${X(0.4)} ${Y(20)} ${X(1.7)} ${Y(18.6)}Q${X(0.6)} ${Y(19.2)} ${X(-0.65)} ${Y(18.2)}Z" fill="${o.hair || '#3a2a1e'}"/>`;          // hair
  out += `<circle cx="${X(1.35)}" cy="${Y(18)}" r="${f1(0.14 * s)}" fill="#2a1a12"/>`;
  if (o.helmet !== false) out += `<circle cx="${X(0.55)}" cy="${Y(17.95)}" r="${f1(2.1 * s)}" fill="${rgu([[0, '#ffffff', 0.45], [0.6, '#bfe6ff', 0.14], [1, '#e8f6ff', 0.5]], +X(1.2), +Y(19), 2.3 * s)}" stroke="#e8f6ff" stroke-width="${f1(0.18 * s)}"/><path d="M${X(-0.8)} ${Y(19)}A${f1(1.7 * s)} ${f1(1.7 * s)} 0 0 1 ${X(0.6)} ${Y(19.8)}" stroke="#fff" stroke-width="${f1(0.25 * s)}" fill="none" opacity="0.7"/><rect x="${f1(Math.min(+X(-1.3), +X(2.4)))}" y="${Y(16.1)}" width="${f1(3.7 * s)}" height="${f1(0.45 * s)}" rx="${f1(0.2 * s)}" fill="#8f98a2"/>`;
  if (o.tool) out += o.tool(X, Y, s);
  return out;
}
// a colour made lighter (k > 0) or darker (k < 0)
function shadeHex(c, k) {
  const n = parseInt(c.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return '#' + ch.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}
// a rocket or ship in flight, nose pointing ang (radians), s = length
function tRocket(x, y, s, ang = -Math.PI / 2, o = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), P2 = (u, v) => `${f1(x + c * u * s - n * v * s)} ${f1(y + n * u * s + c * v * s)}`;
  return `${o.flame === false ? '' : `<path d="M${P2(-0.5, -0.09)}L${P2(-1.25, 0)}L${P2(-0.5, 0.09)}Z" fill="#ffb24a" filter="${glowF(1.5, 1.8)}"/><path d="M${P2(-0.5, -0.05)}L${P2(-0.85, 0)}L${P2(-0.5, 0.05)}Z" fill="#fff2c0"/>`}
    <path d="M${P2(0.5, 0)}Q${P2(0.35, -0.11)} ${P2(0.15, -0.11)}L${P2(-0.5, -0.11)}L${P2(-0.5, 0.11)}L${P2(0.15, 0.11)}Q${P2(0.35, 0.11)} ${P2(0.5, 0)}Z" fill="${o.col || '#e8ecf0'}" filter="${M.metal(5)}"/>
    <path d="M${P2(-0.3, -0.11)}L${P2(-0.55, -0.24)}L${P2(-0.5, -0.11)}ZM${P2(-0.3, 0.11)}L${P2(-0.55, 0.24)}L${P2(-0.5, 0.11)}Z" fill="${o.fin || '#8f98a2'}"/>`;
}
// a lit metal truss (a cable, a tower leg, a rail) from a to b
const tTruss = (x1, y1, x2, y2, w = 2, col = '#c8ccd2') => { const l = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.floor(l / (w * 2.2))); let z = ''; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n; z += `M${f1(x1 + (x2 - x1) * t0)} ${f1(y1 + (y2 - y1) * t0)}L${f1(x1 + (x2 - x1) * t1 + (y2 - y1) / l * w * (k % 2 ? 1 : -1) * 0.5)} ${f1(y1 + (y2 - y1) * t1 - (x2 - x1) / l * w * (k % 2 ? 1 : -1) * 0.5)}`; } return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${f1(w * 0.35)}"/><path d="${z}" stroke="${col}" stroke-width="${f1(w * 0.18)}" fill="none" opacity="0.8"/>`; };
// a beam of light from a to b, glowing
const tBeam = (x1, y1, x2, y2, col, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w * 5}" opacity="0.18" filter="${blU(w * 1.5)}"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" opacity="0.85"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="${f1(w * 0.3)}"/>`;
// the curve of a planet's edge seen from orbit: a big disc whose top shows at y (rising to the middle)
const tLimb = (y, pal, atmo = '#7fbfff', sd = 4, o = {}) => planet(150, y + 700, 700, { pal, atmo, seed: sd, f: 30, clouds: o.clouds, lx: o.lx == null ? -0.2 : o.lx, ly: -0.9, night: o.night });

// ---------- in the game: the zoomed-in map from straight above, as on ../aliens.html ----------
const TG = {                       // tile colours of each kind of land (the game's own, a little richer)
  grass: ['#5e8a4c', '#56824a', '#638f50', '#5a8648'],
  desert: ['#d9b27a', '#d2a970', '#ddb884', '#cfa66c'],
  snow: ['#e6eef4', '#dde8ef', '#eef4f8', '#d6e2ea'],
  ice: ['#bcd6e6', '#b0cede', '#c8def0', '#a8c6d8'],
  rock: ['#7a6e62', '#726658', '#84786a', '#6c6052'],
  moon: ['#8f8f8a', '#888883', '#979792', '#81817c'],
  lava: ['#3a2a24', '#33241f', '#40302a', '#2c201c'],
  sea: ['#2b6aa0', '#2a679c', '#2e6ea4', '#286498'],
  deep: ['#163d6a', '#153a66', '#18416f', '#143862'],
  red: ['#a8583a', '#9e5234', '#b25e40', '#984c30'],
  dark: ['#2a2c34', '#26282f', '#2e3038', '#22242a'],
  alien: ['#4a5a3a', '#435234', '#52623f', '#3e4c30'],
  carbon: ['#3a3a3e', '#333337', '#424246', '#2e2e32'],
  metal: ['#8a7a6a', '#7f705f', '#958574', '#766858'],
  cloud: ['#e8d8a8', '#e2d0a0', '#eedeb0', '#dcca98'],
};
const tG = (kind, sd, o = {}) => ground(TG[kind], o.sz || 12, sd, o);
// a settlement as the game draws it: a cluster of roofs round a square, in the owner's colour
function tTown(x, y, sd, o = {}) {
  seedAt(sd); const col = o.col || '#c8503a', n = o.n || 7; let out = ao(x, y, 16, 12, 0.35);
  for (let k = 0; k < n; k++) { const a = k / n * 6.28 + rr(-0.3, 0.3), d = rr(6, 13), bx = x + Math.cos(a) * d - 3, by = y + Math.sin(a) * d - 3; out += box(f1(bx), f1(by), 6, 5, 4, col, '#5a2a1a', { f: vol(k + sd) }); }
  return out + dome(x, y, 4, ['#ffe9a8', '#c8a24a', '#5a4a20']);
}
// bubble habitats from above (the game's look off the home world)
const tBubblesTop = (x, y, r) => `${ao(x, y, r * 1.6, r * 1.3, 0.35)}${[[0, 0, 1], [1.3, 0.5, 0.55], [-1.2, 0.7, 0.5], [0.3, -1.25, 0.45]].map(([dx, dy, k]) => `<line x1="${x}" y1="${y}" x2="${f1(x + dx * r)}" y2="${f1(y + dy * r)}" stroke="#9aa6b2" stroke-width="${f1(r * 0.18)}"/>`).join('')}${[[0, 0, 1], [1.3, 0.5, 0.55], [-1.2, 0.7, 0.5], [0.3, -1.25, 0.45]].map(([dx, dy, k]) => dome(x + dx * r, y + dy * r, r * k, ['#ffffff', '#bfe6ff', '#4a7a9a'], { sh: 0.8 })).join('')}`;
// a road on the map
const tRoad = (d, w = 3) => `<path d="${d}" stroke="#000" stroke-width="${w + 1.2}" fill="none" opacity="0.3" stroke-linecap="round"/><path d="${d}" stroke="#b8a88a" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#d8c8a8" stroke-width="${f1(w * 0.3)}" fill="none" stroke-dasharray="3 3" opacity="0.6"/>`;
// a hauler on the map (a small rounded body with a load)
const tHauler = (x, y, col = '#d8c8a8', ang = 0) => `<g transform="rotate(${ang} ${x} ${y})">${shade(x, y + 1, 4)}<rect x="${x - 4}" y="${y - 2.2}" width="8" height="4.4" rx="1.5" fill="${col}" filter="${vol(7)}"/><rect x="${x + 1.5}" y="${y - 1.8}" width="2.2" height="3.6" rx="0.8" fill="#556070"/></g>`;
// troops on the map: a small square of soldiers in the owner's colour with a count
const tTroops = (x, y, n, col = '#c8503a') => `${ao(x, y, 8, 6, 0.4)}${rep(9, k => dome(x - 5 + (k % 3) * 5, y - 5 + Math.floor(k / 3) * 5, 1.8, ['#ffd8c0', col, '#3a1a10'], { shine: false }))}${pill(x, y + 15, n)}`;
const IN = 'IN THE GAME · ZOOMED IN', SPACEV = 'IN THE GAME · IN SPACE', MAPV = 'IN THE GAME · GALAXY MAP';
