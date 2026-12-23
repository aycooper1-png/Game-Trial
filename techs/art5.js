// Technology pictures, part 5: technologies learned from the aliens.
'use strict';
// a honeycomb pattern clipped to a shape (the Lumen's golden lattice)
function tHoney(cx, cy, rx, ry, col = '#ffe08a', w = 0.5) {
  const id = uid('c'); def(`<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`);
  let d = ''; const s = Math.max(4, rx / 7);
  for (let y = cy - ry; y < cy + ry + s; y += s * 0.87) for (let x = cx - rx - s; x < cx + rx + s; x += s * 1.5) { const ox = (Math.round((y - cy) / (s * 0.87)) % 2) * s * 0.75; d += `M${f1(x + ox + s / 2)} ${f1(y)}` + rep(6, k => `L${f1(x + ox + Math.cos(k * 1.047) * s / 2)} ${f1(y + Math.sin(k * 1.047) * s / 2)}`); }
  return `<path d="${d}" clip-path="url(#${id})" stroke="${col}" stroke-width="${w}" fill="none"/>`;
}
Object.assign(TPIC, {
  floatships_ground() {
    return P(() => `${tSky(['#5a2a10', '#c87a3a', '#f0c888'], 110)}
      ${rep(5, k => `<rect x="0" y="${100 + k * 20}" width="300" height="22" fill="${['#f8e0b0', '#f0c890', '#e0a870', '#c88050', '#a86038'][k]}"/>`)}<rect x="0" y="100" width="300" height="100" fill="#fff" filter="${cloud('#fff4e0', { f: [0.006, 0.06], seed: 3, k: 2.2, mid: 0.45 })}" opacity="0.7"/><rect x="0" y="100" width="300" height="100" fill="#fff" filter="${cloud('#6a3014', { f: [0.008, 0.07], seed: 9, k: 2, mid: 0.6 })}" opacity="0.4"/>
      ${glow(150, 70, 90, '#ffb040', 0.5)}
      <ellipse cx="150" cy="62" rx="58" ry="40" fill="${rgu([[0, '#fff4c0'], [0.5, '#f0b040'], [1, '#8a4a10']], 130, 46, 64)}" filter="${M.soft(3)}"/>${tHoney(150, 62, 58, 40, '#fff0a0', 0.6)}
      ${glow(150, 70, 30, '#ffe8a0', 0.6)}
      <path d="M112 96 Q150 106 188 96 L182 108 Q150 116 118 108Z" fill="#c8ccd2" filter="${M.metal(3)}"/>${rep(6, k => `<rect x="${122 + k * 10}" y="102" width="5" height="3" fill="#ffd88a"/>`)}
      <path d="M150 110 Q156 150 140 200" stroke="#5a5a5a" stroke-width="2" fill="none"/>`, { bloom: 0.6, vig: 0.4 });
  },
  floatships_game() {
    return P(() => `<rect width="300" height="200" fill="#e8b878"/>${rep(8, k => `<rect x="0" y="${k * 25}" width="300" height="26" fill="${['#f0d0a0', '#d8986a', '#f4e0b8', '#c8804a', '#ecc890', '#d89060', '#f8e8c8', '#c87a48'][k]}" opacity="0.8"/>`)}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#fff4e0', { f: [0.005, 0.05], seed: 6, k: 2, mid: 0.5 })}" opacity="0.5"/>
      <circle cx="${150 + 28 * SHX}" cy="${96 + 28 * SHY}" r="34" fill="#5a3010" opacity="0.35" filter="${bl(5)}"/>
      ${dome(150, 96, 32, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(4) })}${tHoney(150, 96, 32, 32, '#fff0a0', 0.6)}
      ${dome(220, 140, 8, ['#e8ecf0', '#9aa3ad', '#3a424c'], { f: M.metal(2) })}<path d="M220 148 Q226 170 214 190" stroke="#3a3a3a" stroke-width="2" fill="none"/>
      ${call(150, 66, 100, 30, 'floatship (Lumen tech)')}${call(220, 132, 250, 100, 'cloud scoop')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  magsail_space() {
    return P(() => `${space(71, { neb: '#5a3a8a' })}${glow(0, 100, 160, '#fff0c0', 0.7)}<circle cx="-10" cy="100" r="40" fill="#fff8e0" filter="${glowF(5, 1.4)}"/>
      ${rep(24, k => { seedAt(k + 30); const y = rr(10, 190), x0 = rr(10, 60), l = rr(30, 80); const bend = (y - 100) / 90; return `<path d="M${f1(x0)} ${f1(y)} Q${f1(x0 + l)} ${f1(y + bend * 10)} ${f1(x0 + l + 60)} ${f1(y + bend * (Math.abs(y - 100) < 60 ? 46 : 10))}" stroke="#ffe8c0" stroke-width="0.5" fill="none" opacity="0.45"/>`; })}
      <ellipse cx="180" cy="100" rx="62" ry="58" fill="${rgu([[0, '#b88aff', 0], [0.75, '#b88aff', 0.12], [1, '#d8b8ff', 0.4]], 180, 100, 62)}"/>
      <ellipse cx="180" cy="100" rx="44" ry="44" fill="none" stroke="#e8d8ff" stroke-width="1" opacity="0.9" filter="${glowF(1.5, 1.6)}"/>
      ${rep(4, k => `<line x1="180" y1="100" x2="${f1(180 + Math.cos(k * 1.57 + 0.4) * 44)}" y2="${f1(100 + Math.sin(k * 1.57 + 0.4) * 44)}" stroke="#9a8ac8" stroke-width="0.3"/>`)}
      <rect x="172" y="95" width="16" height="10" rx="2" fill="#c8a24a" filter="${M.metal(5)}"/><rect x="176" y="92" width="8" height="3" fill="#3a5ab8"/>`, { bloom: 0.55 });
  },
  magsail_map() {
    return P(() => tStarMap(33, `
      <circle cx="70" cy="140" r="5" fill="none" stroke="#7fe0a0" stroke-width="1.4"/><circle cx="70" cy="140" r="1.6" fill="#ffd27a"/>${tMapLabel(70, 158, 'The Sun')}
      <circle cx="232" cy="60" r="3.5" fill="#ffe08a"/>${tMapLabel(232, 48, 'Lorumia (yours)', '#f2c14e')}
      <path d="M74 136 Q150 120 228 62" stroke="#c8a8ff" stroke-width="1.2" stroke-dasharray="1.5 3" fill="none"/>
      <circle cx="152" cy="110" r="6" fill="none" stroke="#c8a8ff" stroke-width="0.8"/><rect x="149.5" y="108" width="5" height="4" fill="#c8a24a"/>
      ${tMapLabel(152, 98, 'Magsail · 9 min · no fuel', '#e8d8ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  massdriver_ground() {
    return P(() => `${tSky(['#0a1430', '#24407a', '#6a8ac0'], 140)}${stars(50, 2, { h: 70 })}
      ${terrain('M0 200 L0 150 Q120 140 200 70 Q240 40 270 60 Q290 80 300 90 L300 200Z', ['#2a2420', '#3d342e', '#54483e', '#6b5e52', '#857868'], { seed: 6, f: [0.03, 0.06], ra: 0.8 })}
      ${crystals(120, 150, 6, 6, 4)}${crystals(80, 170, 5, 5, 6)}
      ${rep(22, k => { const t = k / 21, x = 40 + t * 214, y = 166 - t * 112; return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2" ry="5" fill="none" stroke="#9aa3ad" stroke-width="1" transform="rotate(-28 ${f1(x)} ${f1(y)})"/>`; })}
      <line x1="40" y1="166" x2="254" y2="54" stroke="#5a626c" stroke-width="1.4"/>
      ${tBeam(254, 54, 300, 26, '#9fe8ff', 2)}<circle cx="270" cy="44" r="3" fill="#fff" filter="${glowF(2, 2)}"/>
      ${tBlock(20, 176, 30, 14, ['#9aa3ad', '#3a424c'], '#9fe8ff', 4)}`, { bloom: 0.6, vig: 0.4 });
  },
  massdriver_game() {
    return P(() => `${tG('rock', 51)}
      ${rep(24, k => { const x = 40 + k * 10, y = 160 - k * 5.2; return `${ao(x, y, 3, 3, 0.3)}<circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#c8ccd2" stroke-width="1.4"/>`; })}
      ${box(18, 156, 20, 16, 6, '#9aa3ad', '#4a525c', { f: vol(3) })}${rep(3, k => `<rect x="${20 + k * 6}" y="176" width="5" height="5" fill="#a87a4a"/>`)}
      ${crystals(200, 150, 5, 5, 2)}${tBeam(280, 36, 300, 26, '#9fe8ff', 2)}
      ${call(150, 102, 120, 50, 'Mass driver (Stoneborn tech)')}${call(28, 160, 70, 190, 'loading station')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  watersuit_ground() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#1a4a8a'], [0.5, '#0a2450'], [1, '#020a1a']], 0, 0, 0, 200)}"/>${rays(150, -20, 8, 220, '#6aa0e8', 0.18, 0.9)}
      ${terrain('M0 168 Q150 160 300 166 L300 200 L0 200Z', ['#0a1018', '#1a2430', '#2a3644', '#3a4a5a'], { seed: 7, f: [0.03, 0.1], ra: 0.5 })}
      ${rep(8, k => `${glow(220 + (k % 4) * 18, 150 + Math.floor(k / 4) * 14, 14, '#ffc84a', 0.6)}<circle cx="${220 + (k % 4) * 18}" cy="${150 + Math.floor(k / 4) * 14}" r="1.6" fill="#ffe8a0"/>`)}
      <path d="M108 168 L104 186 M128 168 L134 186 M114 168 L112 188 M124 168 L126 188" stroke="#8f98a2" stroke-width="2"/>
      <circle cx="118" cy="138" r="32" fill="${rgu([[0, '#bfe6ff', 0.15], [0.85, '#7ab4e8', 0.25], [1, '#e8f6ff', 0.6]], 108, 124, 34)}"/>
      ${tFig(118, 160, 40, { suit: '#e8a24a', helmet: false, skin: '#c89a78', face: -1 })}
      <circle cx="118" cy="138" r="32" fill="none" stroke="#c8ccd2" stroke-width="1.2"/><path d="M96 116 A30 30 0 0 1 120 106" stroke="#fff" stroke-width="2" fill="none" opacity="0.6"/>
      ${rep(5, k => `<path d="M${40 + k * 40} ${60 + (k % 3) * 20} q4 -3 8 0 q-4 3 -8 0z M${40 + k * 40} ${60 + (k % 3) * 20} l-3 -2 v4z" fill="#ffd060" opacity="0.8"/>`)}
      ${motes(40, 3, '#9fc8e8', [0, 0, 300, 200], 0.7)}`, { bloom: 0.55, vig: 0.45 });
  },
  watersuit_game() {
    return P(() => `${tG('deep', 13, { tp: ['#ffffff', '#8a9aa8', '#4a5a68'] })}<rect width="300" height="200" fill="#021020" opacity="0.4"/>
      ${ao(120, 110, 12, 10, 0.4)}${rep(9, k => `<circle cx="${110 + (k % 3) * 10}" cy="${100 + Math.floor(k / 3) * 10}" r="4.6" fill="#7fc8ff" opacity="0.35" stroke="#bfe6ff" stroke-width="0.6"/>${dome(110 + (k % 3) * 10, 100 + Math.floor(k / 3) * 10, 2, ['#ffd8c0', '#c8503a', '#3a1a10'], { shine: false })}`)}${pill(120, 132, '180')}
      ${ao(230, 80, 16)}${dome(230, 80, 16, ['#c8d0d8', '#5a626c', '#1a2026'], { f: M.metal(2) })}
      <path d="M134 100 Q180 90 210 84" stroke="#bfe6ff" stroke-width="1" stroke-dasharray="3 3" fill="none"/>
      ${call(110, 96, 80, 50, 'troops (water-suits)')}${badge(IN)}`, { bloom: 0.4, vig: 0.3, grain: 0.03 });
  },
  grown_ground() {
    return P(() => `${tSky(['#1a3a2a', '#4a7a5a', '#a8c8a0'], 140)}${tHaze(60, 160, '#c8e0c0', 0.5)}
      ${rep(6, k => `<rect x="${k * 54 - 10}" y="20" width="${10 + (k % 3) * 4}" height="160" fill="#2a3a2a" opacity="${0.3 + (k % 2) * 0.2}"/>`)}
      ${terrain('M0 160 Q150 152 300 158 L300 200 L0 200Z', ['#1a2a14', '#2a3a1e', '#3a4a28', '#4a5a34'], { seed: 4, f: [0.04, 0.1], ra: 0.5 })}
      <path d="M124 166 L124 120 Q150 112 176 120 L176 166Z" fill="${lgu([[0, '#e8dcc0'], [1, '#a8987a']], 124, 0, 176, 0)}" filter="${M.soft(2)}"/>
      <path d="M90 124 Q150 50 210 124 Q150 136 90 124Z" fill="${lgu([[0, '#f0e0c8'], [0.6, '#c8a8b8'], [1, '#6a4a6a']], 0, 60, 0, 130)}" filter="${M.soft(3)}"/>
      ${rep(7, k => `<path d="M${100 + k * 16} 122 Q${110 + k * 13} ${100 - (k % 3) * 6} 150 78" stroke="#c88aff" stroke-width="0.8" fill="none" filter="${glowF(1, 1.6)}"/>`)}${glow(150, 100, 30, '#b88aff', 0.4)}
      <circle cx="138" cy="140" r="5" fill="#ffd88a" filter="${glowF(1.5, 1.6)}"/><circle cx="162" cy="140" r="5" fill="#ffd88a" filter="${glowF(1.5, 1.6)}"/><path d="M144 166 L144 150 Q150 144 156 150 L156 166Z" fill="#4a3a2a"/>
      ${shroom(100, 168, 14, 12, {})}${shroom(206, 168, 10, 9, {})}${shroom(220, 170, 7, 6, {})}`, { bloom: 0.5, vig: 0.4 });
  },
  grown_game() {
    return P(() => `${tG('grass', 59)}
      ${rep(7, k => { const a = k * 0.9, x = 130 + Math.cos(a) * 22, y = 100 + Math.sin(a) * 18; return `${ao(x, y, 6)}${dome(x, y, 6, ['#fff4e0', '#e0c8b8', '#7a5a7a'], { f: M.soft(k) })}<path d="M${f1(x - 4)} ${f1(y)} q4 -3 8 0" stroke="#b88aff" stroke-width="0.6" fill="none"/>`; })}
      ${dome(130, 100, 5, ['#ffe9a8', '#c8a24a', '#5a4a20'])}
      ${ao(206, 96, 12)}${dome(206, 96, 12, ['#fff4e0', '#c8a8b8', '#6a4a6a'], { f: M.soft(9) })}${web(206, 96, 0.5, 14, 3, 7, '#c88aff', 0.6)}
      ${call(150, 90, 110, 40, 'grown (Mycelari tech)')}${call(206, 84, 250, 140, 'heals itself')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  raillance_ground() {
    return P(() => `${tSky(['#4a5260', '#8a929e', '#c8ced6'], 130)}
      ${tHills(120, 40, ['#5a6270', '#8a929e', '#dfe6ec', '#ffffff'], 3, { n: 6, haze: '#c8ced6', ha: 0.3 })}
      ${terrain('M0 160 Q150 150 300 156 L300 200 L0 200Z', ['#9aa6b2', '#c8d2dc', '#e8eef4', '#ffffff'], { seed: 9, f: [0.03, 0.1], ra: 0.6 })}
      ${tFig(100, 186, 60, { suit: '#2a3448', dark: '#141a26', face: -1, helmet: false, skin: '#8a6a5a', tool: (X, Y, s) => `<path d="M${X(2)} ${Y(12)} L${X(16)} ${Y(13.5)} M${X(2)} ${Y(10.5)} L${X(16)} ${Y(12)}" stroke="#5a7ab8" stroke-width="${f1(0.8 * s)}"/>${rep(5, k => `<path d="M${X(5 + k * 2.4)} ${Y(12.8)} l${f1(0.6 * s)} ${f1(-0.4 * s)}" stroke="#bfe6ff" stroke-width="0.6" filter="${glowF(1, 2)}"/>`)}` })}
      ${tBeam(156, 155, 290, 118, '#ffffff', 1.5)}${glow(156, 155, 12, '#9fe8ff', 0.9)}`, { bloom: 0.55, vig: 0.4 });
  },
  raillance_game() {
    return P(() => `${tG('snow', 63)}
      ${tTroops(90, 120, '160', '#c8503a')}<rect x="98" y="128" width="9" height="9" rx="2" fill="rgba(8,12,20,0.85)"/><path d="M103 129 l-2 4 h2 l-1 3 l3 -4 h-2 l1 -3z" fill="#7fd8ff"/>
      ${tTroops(220, 80, '210', '#4a6ab8')}
      ${rep(3, k => tBeam(98, 114 + k * 4, 214, 78 + k * 4, '#ffffff', 0.6))}
      ${call(90, 110, 60, 50, 'rail-lances · +25%')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  assembly_ground() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a0a0e'], [1, '#1a1a22']], 0, 0, 0, 200)}"/>
      ${rep(6, k => `<rect x="${k * 54}" y="0" width="4" height="200" fill="#22222a"/>`)}
      <rect x="70" y="40" width="160" height="130" fill="${lgu([[0, '#9fd8ff', 0.08], [1, '#9fd8ff', 0.2]], 0, 40, 0, 170)}" stroke="#5a626c" stroke-width="2"/>
      <rect x="70" y="40" width="160" height="130" fill="#fff" filter="${cloud('#8a8a92', { f: 0.06, seed: 4, k: 2, mid: 0.45 })}" opacity="0.7"/>
      <path d="M120 140 L120 100 L140 86 L170 86 L190 100 L190 140Z" fill="#c8ccd2" filter="${M.metal(4)}"/><circle cx="155" cy="112" r="12" fill="#3a424c"/><circle cx="155" cy="112" r="6" fill="#9aa3ad"/>
      <rect x="120" y="76" width="70" height="20" fill="#fff" filter="${cloud('#6a6a72', { f: 0.2, seed: 8, k: 3, mid: 0.4 })}"/>
      ${rep(5, k => `<line x1="72" y1="${70 + k * 18}" x2="228" y2="${78 + k * 18}" stroke="#ff3a3a" stroke-width="0.5" opacity="0.7" filter="${glowF(1, 2)}"/>`)}
      ${rep(4, k => `${glow(80 + k * 46, 30, 6, '#ff2a2a', 0.8)}<circle cx="${80 + k * 46}" cy="30" r="1.4" fill="#ff6a6a"/>`)}`, { bloom: 0.5, vig: 0.5 });
  },
  assembly_game() {
    return P(() => `${tG('grass', 67)}
      <circle cx="140" cy="100" r="24" fill="#fff" filter="${cloud('#8a8a92', { f: 0.12, seed: 6, k: 2.5, mid: 0.35 })}"/>
      ${box(128, 88, 24, 22, 8, '#c8ccd2', '#6a7280', { f: vol(4) })}
      ${box(196, 92, 20, 18, 6, '#2a2a32', '#0a0a0e', { f: vol(5) })}${glow(206, 101, 8, '#ff2a2a', 0.9)}
      ${pill(140, 138, '×1.5 speed')}${call(140, 80, 100, 36, 'dust instead of scaffolding')}${call(206, 92, 250, 60, 'assembler (Remnant tech)')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  flarechannel_space() {
    return P(() => `${space(81, { neb: '#2a4a9a' })}
      <circle cx="-30" cy="100" r="110" fill="${rgu([[0, '#ffffff'], [0.6, '#bfe0ff'], [1, '#4a8ad8']], -40, 90, 120)}" filter="${glowF(6, 1.3)}"/>
      <circle cx="-30" cy="100" r="110" fill="#fff" filter="${cloud('#ffffff', { f: 0.04, seed: 3, k: 2, mid: 0.5 })}" opacity="0.35"/>
      ${rep(6, k => `<path d="M${10 + k * 6} ${30 + k * 4} Q${60 + k * 4} ${10 + k * 10} ${30 + k * 3} ${80 + k * 6}" stroke="#e8f4ff" stroke-width="0.5" fill="none" opacity="0.6"/>`)}
      <path d="M78 80 C130 10 220 30 230 90" stroke="#ffe8c0" stroke-width="7" fill="none" stroke-linecap="round" filter="${glowF(3, 2)}" opacity="0.9"/><path d="M78 80 C130 10 220 30 230 90" stroke="#fff" stroke-width="2" fill="none"/>
      <ellipse cx="230" cy="110" rx="50" ry="16" fill="none" stroke="#9aa3ad" stroke-width="0.4" stroke-dasharray="1 3"/>
      ${rep(22, k => { const a = k / 22 * 6.283, x = 230 + Math.cos(a) * 50, y = 110 + Math.sin(a) * 16; return `<rect x="${f1(x - 1.6)}" y="${f1(y - 1.6)}" width="3.2" height="3.2" fill="#e8ecf0" opacity="0.9"/>`; })}
      ${glow(230, 94, 26, '#fff4c0', 0.9)}`, { bloom: 0.6 });
  },
  flarechannel_game() {
    return P(() => `${space(84, { nebA: 0.2, n: 100 })}
      <circle cx="120" cy="100" r="30" fill="${rgu([[0, '#ffffff'], [0.6, '#bfe0ff'], [1, '#4a8ad8']], 112, 92, 34)}" filter="${glowF(5, 1.3)}"/>
      <ellipse cx="120" cy="100" rx="80" ry="28" fill="none" stroke="#e8ecf0" stroke-width="2" stroke-dasharray="1.5 3"/>
      <path d="M140 84 C170 50 196 60 198 90" stroke="#ffe8c0" stroke-width="3" fill="none" filter="${glowF(2, 2)}"/>
      ${pill(120, 150, 'Dyson swarm · +50% (Choir)')}${badge(SPACEV)}`, { bloom: 0.45, vig: 0.3, grain: 0.02 });
  },
  mindupload_ground() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#02040c'], [1, '#0a1428']], 0, 0, 0, 200)}"/>
      ${rep(10, k => { const x = 10 + k * 31, h = 150 - Math.abs(k - 4.5) * 8; return `<rect x="${x}" y="${190 - h}" width="10" height="${h}" fill="${lgu([[0, '#9fe8ff'], [1, '#1a4a8a']], 0, 190 - h, 0, 190)}" opacity="0.7" filter="${glowF(2, 1.4)}"/>`; })}
      <rect y="186" width="300" height="14" fill="#0a1020"/>
      <g opacity="0.9">${rep(60, k => { seedAt(k + 11); const a = rr(0, 6.28), r = rr(0, 1); const x = 150 + Math.cos(a) * r * 34, y = 96 + Math.sin(a) * r * 44; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr(0.5, 1.6))}" fill="#dff6ff" filter="${glowF(1, 2)}"/>`; })}</g>
      <path d="M126 86 Q150 40 174 86 Q178 116 160 136 Q150 142 140 136 Q122 116 126 86Z" fill="none" stroke="#9fe8ff" stroke-width="0.6" opacity="0.6"/>
      <circle cx="140" cy="92" r="3" fill="#dff6ff"/><circle cx="160" cy="92" r="3" fill="#dff6ff"/><path d="M142 118 Q150 122 158 118" stroke="#dff6ff" stroke-width="1" fill="none"/>
      ${rep(8, k => `<path d="M${20 + k * 36} 60 Q150 ${70 + k * 4} 150 96" stroke="#7fd8ff" stroke-width="0.3" fill="none" opacity="0.5"/>`)}`, { bloom: 0.7, vig: 0.4 });
  },
  mindupload_game() {
    return P(() => `${tG('grass', 71)}
      ${box(110, 76, 50, 46, 10, '#1a1e2a', '#0a0c12', { f: vol(3) })}
      ${rep(20, k => `<rect x="${114 + (k % 5) * 9}" y="${80 + Math.floor(k / 5) * 10}" width="5" height="5" fill="#7fd8ff" filter="${glowF(1, 1.8)}"/>`)}
      ${box(178, 86, 30, 26, 8, '#5a626c', '#2a2c32', { f: vol(4) })}
      ${pill(135, 140, 'Mind vault · 40 minds · research +200 people')}${call(193, 86, 240, 50, 'data center')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  blackhole_space() {
    return P(() => `${space(91)}
      <circle cx="150" cy="100" r="50" fill="#fff" filter="${cloud('#9ab0ff', { f: 0.06, seed: 9, k: 2, mid: 0.6 })}" opacity="0.35"/>
      <ellipse cx="150" cy="100" rx="34" ry="9" fill="none" stroke="#ffd8a0" stroke-width="5" filter="${glowF(3, 2)}" transform="rotate(-15 150 100)"/>
      <circle cx="150" cy="100" r="14" fill="none" stroke="#fff0d0" stroke-width="2" filter="${glowF(2, 2)}"/><circle cx="150" cy="100" r="10" fill="#000"/>
      <path d="M118 104 A34 9 0 0 0 182 96" stroke="#fff4e0" stroke-width="2.5" fill="none" transform="rotate(-15 150 100)"/>
      ${rep(5, k => `<ellipse cx="150" cy="100" rx="58" ry="${f1(58 * Math.abs(Math.cos(k * 0.63)))}" fill="none" stroke="#5aff9a" stroke-width="0.9" opacity="0.8" transform="rotate(${k * 36} 150 100)" filter="${glowF(1, 1.6)}"/>`)}
      ${rep(6, k => `${tBeam(f1(150 + Math.cos(k * 1.047) * 58), f1(100 + Math.sin(k * 1.047) * 58), f1(150 + Math.cos(k * 1.047) * 120), f1(100 + Math.sin(k * 1.047) * 120), '#7aff9a', 0.8)}`)}`, { bloom: 0.6 });
  },
  blackhole_game() {
    return P(() => `${tG('metal', 73)}
      ${rep(8, k => `<line x1="150" y1="100" x2="${f1(150 + Math.cos(k * 0.785) * 150)}" y2="${f1(100 + Math.sin(k * 0.785) * 150)}" stroke="#2a2c32" stroke-width="1.6"/>`)}
      ${cast('M118 100a32 32 0 1 0 64 0a32 32 0 1 0 -64 0', 8, 0.5)}<circle cx="150" cy="100" r="32" fill="#3a3a44" filter="${M.metal(5)}"/>
      <circle cx="150" cy="100" r="22" fill="none" stroke="#5aff9a" stroke-width="1.2" filter="${glowF(1.5, 1.6)}"/><circle cx="150" cy="100" r="14" fill="none" stroke="#fff0d0" stroke-width="4" filter="${glowF(3, 2)}"/><circle cx="150" cy="100" r="8" fill="#000"/>
      ${pill(150, 150, 'Caged black hole · 5,000 MW')}${badge(IN)}`, { bloom: 0.5, vig: 0.25, grain: 0.03 });
  },
});
