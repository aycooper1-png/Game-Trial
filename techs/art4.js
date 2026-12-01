// Technology pictures, part 4: more ideas, and against the monsters.
'use strict';
// a wheel-shaped station from slightly above, with docking arms
function tStation(x, y, r, sd = 2) {
  return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.38)}" fill="none" stroke="#c8ccd2" stroke-width="${f1(r * 0.14)}" filter="${M.metal(sd)}"/>
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.38)}" fill="none" stroke="#ffd88a" stroke-width="0.5" stroke-dasharray="1 2" opacity="0.8"/>
    ${rep(4, k => `<line x1="${x}" y1="${y}" x2="${f1(x + Math.cos(k * 1.57 + 0.4) * r)}" y2="${f1(y + Math.sin(k * 1.57 + 0.4) * r * 0.38)}" stroke="#9aa3ad" stroke-width="${f1(r * 0.05)}"/>`)}
    <rect x="${f1(x - r * 0.12)}" y="${f1(y - r * 0.4)}" width="${f1(r * 0.24)}" height="${f1(r * 0.8)}" rx="${f1(r * 0.05)}" fill="#e8ecf0" filter="${M.metal(sd + 1)}"/>
    <line x1="${f1(x - r * 1.5)}" y1="${y}" x2="${f1(x + r * 1.5)}" y2="${y}" stroke="#c8ccd2" stroke-width="${f1(r * 0.06)}"/>
    ${rep(3, k => `<rect x="${f1(x + r * (0.6 + k * 0.3))}" y="${f1(y - r * 0.22)}" width="${f1(r * 0.12)}" height="${f1(r * 0.44)}" fill="#1a3a6a" stroke="#9aa3ad" stroke-width="0.3"/><rect x="${f1(x - r * (0.72 + k * 0.3))}" y="${f1(y - r * 0.22)}" width="${f1(r * 0.12)}" height="${f1(r * 0.44)}" fill="#1a3a6a" stroke="#9aa3ad" stroke-width="0.3"/>`)}`;
}
// a cargo pod: a cone with a glowing heat shield
const tPod = (x, y, s, hot = true) => `${hot ? `<path d="M${x - 4 * s} ${y + 3 * s} Q${x} ${y + 18 * s} ${x + 4 * s} ${y + 3 * s}" fill="#ff8a3a" opacity="0.6" filter="${bl(2 * s)}"/>` : ''}<path d="M${x - 5 * s} ${y + 3 * s} L${x - 3 * s} ${y - 5 * s} L${x + 3 * s} ${y - 5 * s} L${x + 5 * s} ${y + 3 * s}Z" fill="#e8ecf0" filter="${M.metal(4)}"/><ellipse cx="${x}" cy="${y + 3 * s}" rx="${5 * s}" ry="${1.4 * s}" fill="${hot ? '#ffb050' : '#5a3a2a'}"/>`;
Object.assign(TPIC, {
  terminator_ground() {
    return P(() => {
      const id = uid('c'); def(`<clipPath id="${id}"><rect x="150" y="0" width="150" height="200"/></clipPath>`);
      return `${tSky(['#ffd8a0', '#ff9a4a', '#c8502a'], 140)}${tSun(30, 132, 24, '#fff4d0', '#ff8a3a', 0.8)}
        <g clip-path="url(#${id})"><rect width="300" height="200" fill="${lgu([[0, '#04060c', 0], [0.3, '#04060c', 0.9], [1, '#020308']], 150, 0, 300, 0)}"/>${stars(80, 3)}</g>
        ${terrain('M0 140 Q150 132 300 138 L300 200 L0 200Z', ['#2a1a10', '#5a341e', '#8a5a34', '#b87a4a'], { seed: 6, f: [0.03, 0.1], ra: 0.6 })}
        <rect x="0" y="134" width="300" height="66" fill="${lgu([[0, '#000', 0], [0.45, '#000', 0.05], [0.7, '#000', 0.6], [1, '#000', 0.85]], 0, 0, 300, 0)}"/>
        <path d="M0 176 L300 160 M0 184 L300 168" stroke="#8f98a2" stroke-width="1.6"/>
        ${tBlock(100, 170, 22, 26, ['#e8dcc8', '#8a7a68'], '#ffd88a', 3)}${tBlock(124, 168, 16, 38, ['#e8dcc8', '#8a7a68'], '#ffd88a', 5)}${tBlock(142, 167, 26, 20, ['#e8dcc8', '#8a7a68'], '#ffd88a', 7)}${tBlock(170, 166, 14, 30, ['#c8bca8', '#6a5a48'], '#ffd88a', 9)}${tBlock(186, 165, 24, 18, ['#b8ac98', '#5a4a38'], '#ffd88a', 11)}
        ${tBubble(214, 166, 12, { tint: '#ffe8c8', lit: '#ffd88a' })}
        <path d="M96 174 L230 166" stroke="#3a3c44" stroke-width="3"/>`;
    }, { bloom: 0.6, vig: 0.4 });
  },
  terminator_game() {
    return P(() => {
      const id = uid('c'); def(`<clipPath id="${id}"><rect x="150" y="0" width="150" height="200"/></clipPath>`);
      return `${tG('red', 4, { tp: ['#ffffff', '#ffd0a0', '#c8703a'] })}<rect width="150" height="200" fill="#ff9a3a" opacity="0.25"/>
        <g clip-path="url(#${id})">${tG('dark', 6)}<rect width="300" height="200" fill="#04081a" opacity="0.5"/></g>
        <rect x="120" y="0" width="60" height="200" fill="${lgu([[0, '#ff9a3a', 0], [0.5, '#c86a8a', 0.35], [1, '#04081a', 0]], 120, 0, 180, 0)}"/>
        <path d="M140 0 Q160 100 140 200 M160 0 Q180 100 160 200" stroke="#8f98a2" stroke-width="1.6" fill="none"/>
        ${rep(6, k => box(138 + (k % 2) * 6, 50 + k * 14, 14, 10, 6, '#c8503a', '#5a2a1a', { f: vol(k) }))}${dome(150, 70, 4, ['#ffe9a8', '#c8a24a', '#5a4a20'])}
        <path d="M168 150 L168 172 L162 166 M168 172 L174 166" stroke="#f2c14e" stroke-width="2" fill="none"/>
        ${call(148, 100, 90, 40, 'Rail city')}${call(150, 186, 220, 186, 'dusk line')}${T(30, 190, 'DAY', '#ffe0a0', 9, 'start', 800)}${T(270, 190, 'NIGHT', '#9fb0d8', 9, 'end', 800)}${badge(IN)}`;
    }, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  elevator_ground() {
    return P(() => `${tSky(['#1a4a8a', '#4a8ac8', '#b8d8f0'], 120)}${clouds('#ffffff', '#8aa8c8', { f: [0.012, 0.04], seed: 4, k: 3, mid: 0.6 }, [0, 60, 300, 60])}
      ${water(0, 118, 300, 82, 9)}
      ${terrain('M0 150 Q60 140 110 148 L130 200 L0 200Z', ['#3a5a2a', '#5a7a3a', '#c8b88a'], { seed: 3, ra: 0.5 })}
      <line x1="170" y1="150" x2="170" y2="0" stroke="#e8f4ff" stroke-width="3" opacity="0.25" filter="${blU(2)}"/><line x1="170" y1="150" x2="170" y2="0" stroke="#ffffff" stroke-width="0.9"/>
      <rect x="166" y="70" width="8" height="10" rx="2" fill="#e8ecf0" filter="${M.metal(3)}"/>${glow(170, 75, 10, '#ffffff', 0.7)}
      <ellipse cx="170" cy="156" rx="40" ry="9" fill="#9aa3ad" filter="${M.metal(5)}"/><ellipse cx="170" cy="152" rx="40" ry="9" fill="#c8ccd2" filter="${M.metal(6)}"/>
      ${tBlock(140, 154, 14, 10, ['#e8ecf0', '#8f98a2'], '#ffd88a', 4)}${tTank(200, 154, 7, 10)}`, { bloom: 0.45, vig: 0.3 });
  },
  elevator_game() {
    return P(() => `${tG('grass', 25, { w: 170 })}${water(170, 0, 130, 200, 4)}
      ${tRoad('M0 150 Q80 120 130 100', 4)}
      ${cast('M106 100a26 26 0 1 0 52 0a26 26 0 1 0 -52 0', 4, 0.45)}<circle cx="132" cy="100" r="26" fill="#9aa3ad" filter="${M.metal(4)}"/><circle cx="132" cy="100" r="18" fill="none" stroke="#5a626c" stroke-width="2"/>
      <path d="M132 74 V126 M106 100 H158" stroke="#5a626c" stroke-width="1"/>${glow(132, 100, 14, '#ffffff', 0.9)}<circle cx="132" cy="100" r="2.5" fill="#fff"/>
      <rect x="122" y="84" width="6" height="4" rx="1" fill="#e8ecf0"/>
      ${box(172, 90, 18, 14, 6, '#c8ccd2', '#6a7280', { f: vol(2) })}
      ${call(132, 74, 80, 30, 'Space elevator anchor')}${call(125, 86, 70, 70, 'climber')}${call(181, 90, 240, 50, 'port')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  elevator_space() {
    return P(() => `${space(23, { nebA: 0.2 })}${tLimb(150, PL.earth, '#7fbfff', 7, { clouds: 0.55, night: '#ffcf7a', lx: -0.5 })}
      <line x1="110" y1="152" x2="250" y2="10" stroke="#e8f4ff" stroke-width="2" opacity="0.3" filter="${blU(1.5)}"/><line x1="110" y1="152" x2="250" y2="10" stroke="#ffffff" stroke-width="0.6"/>
      ${tStation(180, 81, 16)}
      <path d="M244 4 L262 8 L258 22 L242 18Z" fill="#3a3c44" filter="${M.rock(4)}"/>
      ${[[138, 124], [214, 47]].map(([x, y]) => `<rect x="${x - 2}" y="${y - 3}" width="4" height="6" fill="#e8ecf0"/>${glow(x, y, 6, '#ffffff', 0.6)}`).join('')}`, { bloom: 0.5 });
  },
  adapted_ground() {
    return P(() => `${tSky(['#5a2a3a', '#b86a6a', '#f0b0a0'], 130)}
      ${tHills(126, 22, ['#5a2a1a', '#8a4a2a', '#b06a3a'], 4, { haze: '#f0b0a0', ha: 0.35 })}
      ${terrain('M0 150 Q150 142 300 148 L300 200 L0 200Z', ['#5a2a1a', '#7a3a22', '#9a5a2e', '#c8784a'], { seed: 8, f: [0.03, 0.1], ra: 0.6 })}
      ${tBubble(250, 148, 12, { tint: '#ffffff', lit: '#ffd88a' })}${tBubble(272, 150, 8, { tint: '#ffffff' })}
      ${[[80, 190, 70], [130, 186, 64], [176, 188, 66]].map(([x, y, h], k) => `<g transform="translate(${x} ${y}) scale(0.82 1) translate(${-x} ${-y})">${tFig(x, y, h, { helmet: false, suit: ['#c8b89a', '#a8c0c8', '#d8c8a8'][k], skin: '#a8785a' })}</g>`).join('')}`, { bloom: 0.45, vig: 0.4 });
  },
  adapted_game() {
    return P(() => `${tG('red', 28)}${tRoad('M0 140 Q100 120 150 110', 4)}
      ${tTown(160, 106, 3, { col: '#8aa86a' })}
      <rect x="114" y="132" width="92" height="13" rx="6.5" fill="rgba(8,12,20,0.85)"/><path d="M122 139 q4 -6 8 0 q-4 4 -8 0" fill="#7fe0a0"/>${T(170, 142, 'Rhosa · adapted', '#fff', 7.5, 'middle', 700)}
      ${rep(3, k => `<circle cx="${50 + k * 30}" cy="${133 - k * 6}" r="2.4" fill="#c89a78"/>`)}
      ${call(80, 127, 60, 170, 'no helmets')}${call(196, 100, 240, 60, 'penalty halved')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  docking_space() {
    return P(() => `${space(29, { nebA: 0.2 })}${tLimb(160, PL.earth, '#7fbfff', 4, { clouds: 0.55, night: '#ffcf7a' })}
      ${tStation(150, 70, 40)}
      ${tRocket(208, 70, 22, 0, { flame: false })}${tRocket(250, 50, 20, 2.6)}
      ${tPod(120, 124, 1.6)}<path d="M120 112 L148 86" stroke="#ffb050" stroke-width="0.6" stroke-dasharray="2 2" opacity="0.8"/>`, { bloom: 0.55 });
  },
  docking_game() {
    return P(() => `${tG('grass', 31)}${tRoad('M0 160 Q80 150 120 120', 4)}
      ${cast('M118 100a28 28 0 1 0 56 0a28 28 0 1 0 -56 0', 2, 0.4)}<circle cx="146" cy="100" r="28" fill="#6a7280" filter="${M.metal(3)}"/><circle cx="146" cy="100" r="22" fill="none" stroke="#f2c14e" stroke-width="2"/>${T(146, 108, 'H', '#f2c14e', 22, 'middle', 800)}
      <circle cx="${146 + 26 * SHX}" cy="${96 + 26 * SHY}" r="20" fill="#000" opacity="0.3" filter="${bl(3)}"/>
      <path d="M126 86 A22 22 0 0 1 170 86 Z" fill="${lgu([[0, '#ff7a2a'], [0.5, '#ffffff'], [1, '#ff7a2a']], 126, 0, 170, 0)}" opacity="0.95"/><path d="M126 86 L146 104 M170 86 L146 104 M148 64 L146 104" stroke="#e8e8e8" stroke-width="0.4"/>
      ${tPod(146, 100, 1.2, false)}
      ${tHauler(196, 120, '#d8c8a8', -20)}
      ${call(146, 72, 100, 30, 'cargo pod')}${call(166, 120, 220, 170, 'landing pad')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  docking_orbit() {
    return P(() => `${space(36, { nebA: 0.2, n: 120 })}${planet(110, 110, 60, { pal: PL.earth, clouds: 0.45, seed: 9 })}
      <path d="M150 70 Q190 30 222 34" stroke="#9fd8ff" stroke-width="0.8" stroke-dasharray="2 2" fill="none"/>
      ${tStation(230, 40, 12)}${tRocket(186, 46, 10, -0.6, { flame: true })}
      <path d="M220 54 Q200 90 168 100" stroke="#ffb050" stroke-width="0.8" stroke-dasharray="2 2" fill="none"/>${tPod(200, 80, 0.8)}
      ${pill(230, 70, 'Docking station · 1,240 goods')}${pill(110, 186, 'Your world')}${badge(SPACEV)}`, { bloom: 0.4, vig: 0.3, grain: 0.02 });
  },
  comet_space() {
    return P(() => `${space(48)}${planet(230, 150, 70, { pal: PL.desert, atmo: '#e8a070', lx: -0.7, ly: -0.6, seed: 3 })}
      <path d="M100 70 L10 40 L10 70Z" fill="#cfe6ff" opacity="0.25" filter="${blU(5)}"/>
      <path d="M86 58 Q104 46 122 56 Q130 72 116 84 Q96 90 84 78 Q78 66 86 58Z" fill="${rgu([[0, '#ffffff'], [0.5, '#a8b0b8'], [1, '#3a3e44']], 96, 60, 30)}" filter="${M.rock(6)}"/>
      ${glow(100, 68, 34, '#cfe6ff', 0.5)}
      <rect x="70" y="76" width="16" height="10" fill="#c8ccd2" filter="${M.metal(3)}" transform="rotate(30 78 81)"/>
      <path d="M68 86 L44 104 L60 84Z" fill="#7fc8ff" filter="${glowF(2, 2)}" transform="rotate(10 68 86)"/>`, { bloom: 0.6 });
  },
  comet_game() {
    return P(() => `${tG('desert', 19)}
      <circle cx="150" cy="100" r="46" fill="#7a5a3a" opacity="0.7"/><circle cx="150" cy="100" r="40" fill="none" stroke="#e8c08a" stroke-width="3"/>
      <g clip-path="url(#${(() => { const id = uid('c'); def(`<clipPath id="${id}"><circle cx="150" cy="100" r="38"/></clipPath>`); return id; })()})">${water(112, 62, 76, 76, 5)}</g>
      ${tTown(250, 160, 7)}${tRoad('M250 160 Q210 140 196 120', 3)}
      ${rep(6, k => `<ellipse cx="${f1(150 + Math.cos(k) * 30)}" cy="${f1(100 + Math.sin(k) * 30)}" rx="10" ry="6" fill="#fff" opacity="0.35" filter="${bl(3)}"/>`)}
      ${call(150, 80, 100, 30, 'crater lake')}${call(178, 100, 240, 60, '+5,000 water')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  sunshade_space() {
    return P(() => `${space(52)}${glow(20, 100, 140, '#ffffff', 0.7)}<circle cx="0" cy="100" r="40" fill="#fffef4" filter="${glowF(5, 1.5)}"/>
      <path d="M130 60 L270 70 L270 150 L130 140Z" fill="#000" opacity="0.25" filter="${blU(8)}"/>
      ${rep(36, k => { seedAt(k + 3); const x = 120 + rr(-10, 10), y = 60 + k * 2.4 + rr(-3, 3); return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(rr(3, 6))}" height="${f1(rr(3, 6))}" fill="${lgu([[0, '#ffffff'], [1, '#8f98a2']], 0, 0, 1, 1)}" transform="rotate(${f1(rr(-20, 20))} ${f1(x)} ${f1(y)})" opacity="0.9"/>`; })}
      ${planet(250, 110, 46, { pal: ['#6a4a10', '#a8782a', '#d8b050', '#f0d890'], atmo: '#ffe0a0', lx: -0.9, ly: 0, clouds: 0.5, seed: 8 })}
      <circle cx="250" cy="110" r="46" fill="#000" opacity="0.25"/>`, { bloom: 0.55 });
  },
  sunshade_game() {
    return P(() => `${space(54, { nebA: 0.2, n: 100 })}${glow(10, 100, 80, '#ffffff', 0.6)}
      ${planet(210, 100, 50, { pal: ['#6a4a10', '#a8782a', '#d8b050', '#f0d890'], atmo: '#ffe0a0', clouds: 0.4, seed: 8 })}
      <path d="M140 40 Q120 100 140 160" stroke="#9aa3ad" stroke-width="5" fill="none" stroke-dasharray="2 1.5"/>
      ${pill(140, 30, 'Sunshade · 78%')}${pill(210, 172, 'temperate (shaded)')}${badge(SPACEV)}`, { bloom: 0.4, vig: 0.3, grain: 0.02 });
  },
  // ----- against the monsters -----
  seismo_ground() {
    return P(() => `${tSky(['#1a1e2e', '#4a4a5a', '#8a7a7a'], 130)}
      ${tHills(130, 14, ['#2a2622', '#3a342e', '#4a423a'], 6)}
      ${terrain('M0 146 Q150 138 300 144 L300 200 L0 200Z', ['#2a2622', '#3a342e', '#54483e', '#6b5e52'], { seed: 4, f: [0.03, 0.1], ra: 0.6 })}
      ${tTruss(230, 140, 230, 100, 3, '#5a5a5a')}${tTruss(250, 140, 240, 104, 3, '#5a5a5a')}<rect x="222" y="96" width="30" height="8" fill="#4a4a4a"/>
      ${[[180, 140, 30, -0.3], [196, 142, 40, 0.1], [212, 141, 26, 0.4], [168, 142, 22, -0.6]].map(([x, y, h, l], k) => mawFinger(x, y, h, l, k + 3, 2.4)).join('')}
      ${tBlock(40, 172, 46, 22, ['#a8a098', '#5a524a'], '#ffd88a', 3)}<line x1="70" y1="150" x2="70" y2="128" stroke="#8f98a2" stroke-width="1"/>
      <rect x="44" y="156" width="20" height="12" fill="#fff8e0"/><path d="M45 162 l2 -3 l2 6 l2 -8 l2 9 l2 -5 l2 3 l2 -2 l2 1" stroke="#c82a2a" stroke-width="0.6" fill="none"/>`, { bloom: 0.45, vig: 0.45 });
  },
  seismo_game() {
    return P(() => `${tG('rock', 37)}
      ${ringsOut(190, 120, 10, 4, 12, '#ff5a4a', 0.8, 1.2)}${pill(190, 104, 'tremor')}
      ${box(130, 88, 22, 18, 6, '#8a7a6a', '#4a3e34', { f: vol(2) })}${pill(141, 84, 'mine · quiet')}
      ${rep(7, k => { const a = k * 0.9, x = 141 + Math.cos(a) * 30, y = 97 + Math.sin(a) * 26; return `${spireShd(x, y, 1.2, 8, 0.4)}${dome(x, y, 2, ['#f0e8e0', '#c8b8b0', '#6a5a5a'], { shine: false })}`; })}
      ${box(60, 140, 14, 12, 8, '#a8a098', '#5a524a', { f: vol(3) })}<line x1="67" y1="146" x2="62" y2="124" stroke="#8f98a2" stroke-width="1"/>
      ${call(67, 140, 40, 186, 'Seismograph')}${call(171, 97, 240, 60, 'its fingers')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  sterile_ground() {
    return P(() => `${tSky(['#4a5a7a', '#8aa0b8', '#c8d0d8'], 120)}
      ${tHills(118, 12, ['#3a4a2a', '#4a5a34', '#5a6a3e'], 7)}
      <path d="M0 120 L150 120 L150 200 L0 200Z" fill="#fff" filter="${tex(['#3a0408', '#6a0a14', '#a8182a', '#d8304a'], { f: [0.04, 0.06], seed: 4, k: 1.8 })}"/>
      ${bulbStalks(40, 150, 6, 30, 3)}${bulbStalks(100, 170, 5, 24, 5)}
      <path d="M150 120 L300 120 L300 200 L150 200Z" fill="#fff" filter="${tex(['#3a5a2a', '#5a7a3a', '#7a9a4a', '#9ab45a'], { f: [0.02, 0.1], seed: 6, k: 1.6 })}"/>
      ${rep(5, k => `<path d="M${190 + k * 20} 140 v40" stroke="#c8b860" stroke-width="5" opacity="0.6"/>`)}${tBlock(250, 150, 30, 14, ['#c8503a', '#6a2a1a'], '#ffd88a', 3)}
      <path d="M140 120 L160 120 L168 200 L132 200Z" fill="#1a100a"/>
      ${rep(9, k => `${glow(148 + (k % 3) * 4, 126 + k * 8.5, 9, '#ff9a2a', 0.7)}<path d="M${148 + (k % 3) * 4} ${126 + k * 8.5} q2 -7 0 -12 q4 4 2 12z" fill="#ffd060" filter="${glowF(2, 2)}"/>`)}
      <path d="M130 160 Q160 120 190 60" stroke="#5a5a5a" stroke-width="16" fill="none" opacity="0.18" filter="${blU(6)}"/>`, { bloom: 0.5, vig: 0.35 });
  },
  sterile_game() {
    return P(() => `<rect width="150" height="200" fill="#fff" filter="${tex(['#3a0408', '#6a0a14', '#a8182a', '#d8304a'], { f: [0.06, 0.08], seed: 6, k: 1.8 })}"/>
      ${tG('grass', 41, { x: 156, w: 144 })}
      ${rep(9, k => `${dome(20 + (k % 3) * 40, 30 + Math.floor(k / 3) * 60, 3.6, ['#ffe8ee', '#ff4a6a', '#6a0a1a'])}${glow(20 + (k % 3) * 40, 30 + Math.floor(k / 3) * 60, 10, '#ff4a6a', 0.5)}`)}
      <rect x="146" y="0" width="14" height="200" fill="#1a100a"/>${rep(10, k => `${glow(153, 10 + k * 20, 8, '#ff9a2a', 0.6)}<path d="M153 ${10 + k * 20} q2 -6 0 -10 q4 4 2 10z" fill="#ffd060"/>`)}
      <rect x="190" y="50" width="80" height="60" fill="#c8b860" opacity="0.5"/>${tTown(230, 150, 5)}
      ${call(153, 100, 210, 30, 'firebreak')}${call(60, 100, 60, 170, 'Bloom')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  heatmask_space() {
    return P(() => `${space(59, { neb: '#3a2a8a' })}
      <g transform="translate(70 100) rotate(-8) scale(0.6)">${leviathan(0, 0, 1, 4)}</g>
      <path d="M240 60 Q262 54 276 70 Q282 92 262 100 Q240 102 232 86 Q228 68 240 60Z" fill="${rgu([[0, '#c8b8a0'], [1, '#3a342e']], 250, 66, 30)}" filter="${M.rock(5)}"/>
      ${rep(7, k => `<circle cx="${242 + (k % 4) * 9}" cy="${66 + Math.floor(k / 4) * 16 + (k % 2) * 5}" r="1.6" fill="#ffe8a0" filter="${glowF(1, 1.8)}"/>`)}${glow(256, 80, 50, '#ffb050', 0.45)}
      <g opacity="0.5">${tStation(40, 40, 16, 5)}</g><rect x="20" y="30" width="40" height="20" fill="#05060c" opacity="0.4"/>`, { bloom: 0.55 });
  },
  heatmask_game() {
    return P(() => `${space(63, { nebA: 0.2, n: 120 })}
      <g opacity="0.55">${tStation(60, 60, 14, 3)}</g>${pill(60, 86, 'heat masked')}
      ${dome(240, 70, 12, ['#ffe8a0', '#a88a4a', '#3a2a14'], { f: M.rock(3) })}${glow(240, 70, 30, '#ffb050', 0.5)}${pill(240, 98, 'decoy')}
      <path d="M60 160 Q150 170 230 84" stroke="#b88aff" stroke-width="1" stroke-dasharray="3 3" fill="none"/>
      <path d="M52 158 q10 -6 22 0 q-10 6 -22 0z" fill="#3a2a8a" stroke="#b88aff" stroke-width="0.6"/>${pill(64, 178, 'Void leviathan')}${badge(SPACEV)}`, { bloom: 0.4, vig: 0.3, grain: 0.02 });
  },
  chitin_ground() {
    return P(() => `${tSky(['#3a4a2a', '#6a7a4a', '#a8b07a'], 130)}${tHaze(80, 140, '#c8d0a0', 0.5)}
      ${tHills(130, 20, ['#1a2a10', '#2a3a1a', '#3a4a24'], 3)}
      ${terrain('M0 150 Q150 140 300 148 L300 200 L0 200Z', ['#1a2a10', '#2a3a1a', '#3a4a24', '#4a5a2e'], { seed: 5, f: [0.03, 0.1], ra: 0.6 })}
      <g opacity="0.9">${kraal(230, 150, 0.9, 6, { shadow: true })}</g>
      ${tFig(120, 190, 66, { suit: '#1a2a20', dark: '#0a140e', helmet: false, skin: '#a87a5a', face: -1 })}
      ${rep(4, k => `<path d="M113 ${144 + k * 5} Q121 ${140 + k * 5} 130 ${144 + k * 5}" stroke="#7a9a6a" stroke-width="1" fill="none" opacity="0.8"/>`)}<path d="M112 142 Q121 136 131 142" stroke="#c8e0a8" stroke-width="0.6" fill="none"/>
      <ellipse cx="126" cy="143" rx="3" ry="1.6" fill="#c8e040" opacity="0.6"/>${tSteam(40, 150, 40, 5, '#e8f0d0', 0.5)}`, { bloom: 0.45, vig: 0.4 });
  },
  chitin_game() {
    return P(() => `${tG('alien', 47)}
      ${tTroops(110, 110, '240', '#2a3a2a')}<path d="M122 118 l3 0 l0 3 l-1.5 1.5 l-1.5 -1.5z" fill="#7fe0a0"/>
      <g transform="translate(220 90)">${ao(0, 0, 18, 12, 0.4)}${rep(7, k => `<ellipse cx="${-12 + (k % 4) * 8}" cy="${-6 + Math.floor(k / 4) * 10}" rx="4" ry="2.6" fill="#5a3a14" filter="${M.chitin(k)}"/>`)}</g>
      <rect x="200" y="62" width="40" height="12" rx="6" fill="rgba(8,12,20,0.85)"/>${T(220, 71, '☣ Kraal', '#c8e040', 7.5, 'middle', 700)}
      ${call(110, 100, 80, 50, 'chitin armour · −20% damage')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
});
