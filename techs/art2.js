// Technology pictures, part 2: living on other worlds (bubbles to exoskeletons).
'use strict';
// a little buggy from the side
const tBuggy = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${shd(2, 0, 14, 2, 0.5)}<rect x="-12" y="-9" width="22" height="6" rx="2" fill="#e8ecf0" filter="${M.metal(2)}"/><path d="M-4 -9 L-1 -14 L7 -14 L9 -9Z" fill="#bfe6ff" opacity="0.7"/><circle cx="-7" cy="-2" r="3" fill="#2a2c30"/><circle cx="5" cy="-2" r="3" fill="#2a2c30"/><circle cx="-7" cy="-2" r="1.2" fill="#8f98a2"/><circle cx="5" cy="-2" r="1.2" fill="#8f98a2"/></g>`;
// steam or smoke rising from (x, y)
const tSteam = (x, y, h, sd, col = '#ffffff', a = 0.7) => `<path d="M${x - 5} ${y} Q${x - 12} ${y - h * 0.5} ${x - 2} ${y - h} Q${x + 14} ${y - h * 0.5} ${x + 5} ${y}Z" fill="#fff" filter="${cloud(col, { f: 0.08, seed: sd, k: 2, mid: 0.4, oct: 3 })}" opacity="${a}"/>`;
Object.assign(TPIC, {
  bubbles_ground() {
    return P(() => `${tSky(['#000000', '#05060a', '#0a0b10'], 150)}${stars(150, 13, { h: 120 })}
      ${planet(230, 46, 26, { pal: PL.earth, clouds: 0.5, seed: 3, lx: -0.7, ly: -0.2 })}
      ${terrain('M0 128 Q80 118 150 126 T300 122 L300 200 L0 200Z', ['#3a3a38', '#5a5a56', '#7a7a74', '#9a9a92'], { seed: 4, f: [0.03, 0.08], ra: 0.7 })}
      ${rep(5, k => { seedAt(k + 40); const x = rr(10, 290), y = rr(150, 195), r = rr(3, 9); return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.3)}" fill="#2a2a28" opacity="0.5"/><ellipse cx="${f1(x)}" cy="${f1(y - r * 0.08)}" rx="${f1(r)}" ry="${f1(r * 0.3)}" fill="none" stroke="#b0b0a8" stroke-width="0.6" opacity="0.6"/>`; })}
      <path d="M110 160 L140 160 M160 162 L186 160" stroke="#8a929c" stroke-width="5" stroke-linecap="round"/>
      ${tBubble(90, 162, 22, { lit: '#ffd88a', inside: `<rect x="76" y="150" width="28" height="10" fill="#ffd88a" opacity="0.35"/><circle cx="84" cy="152" r="4" fill="#4a8a3a" opacity="0.7"/>` })}
      ${tBubble(150, 162, 32, { lit: '#ffd88a', inside: `${tBlock(132, 162, 14, 16, ['#e8e2d6', '#a8a090'], '#ffd88a', 3)}${tBlock(150, 162, 12, 22, ['#e8e2d6', '#a8a090'], '#ffd88a', 5)}<circle cx="172" cy="156" r="6" fill="#4a8a3a" opacity="0.7"/>` })}
      ${tBubble(204, 162, 18, { lit: '#ffd88a' })}
      ${tBuggy(250, 172, 1.2)}`, { bloom: 0.55 });
  },
  bubbles_game() {
    return P(() => {
      seedAt(9); const craters = rep(10, () => { const x = rr(0, 300), y = rr(0, 200), r = rr(4, 12); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#6a6a66" opacity="0.5"/><circle cx="${f1(x - 1)}" cy="${f1(y - 1)}" r="${f1(r)}" fill="none" stroke="#b0b0a8" stroke-width="0.8" opacity="0.6"/>`; });
      return `${tG('moon', 21)}${craters}${tRoad('M150 100 Q220 120 280 170', 4)}
        ${box(262, 160, 18, 14, 6, '#8a8a84', '#4a4a46', { f: vol(2) })}
        ${tBubblesTop(140, 96, 18)}
        ${call(140, 86, 90, 30, 'settlement (bubble habitat)')}${call(168, 108, 210, 70, 'tunnel')}${call(270, 166, 220, 186, 'mine')}${badge(IN)}`;
    }, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  water_ground() {
    return P(() => `${tSky(['#d8c8a8', '#f0e0c0', '#fff0d8'], 130)}${tSun(240, 34, 9, '#ffffff', '#fff0c0', 0.8)}
      ${tHills(128, 20, ['#a8642e', '#c88a4a', '#d9a466', '#e8c08a'], 3, { haze: '#f0e0c0', ha: 0.4 })}
      ${terrain('M0 150 Q70 136 130 148 T300 142 L300 200 L0 200Z', ['#b8743c', '#d9a466', '#e8c08a', '#f4d4a0'], { seed: 6, f: [0.02, 0.09], ra: 0.6 })}
      ${tTank(170, 162, 12, 34)}${tTank(186, 162, 12, 30)}${tTank(202, 162, 12, 34)}
      <path d="M164 140 H208" stroke="#8f98a2" stroke-width="2"/><path d="M150 152 H170" stroke="#8f98a2" stroke-width="2"/>
      ${tBlock(212, 164, 26, 10, ['#e8e8e4', '#a8a8a0'], '#9fe0ff', 7)}
      ${tBubble(120, 166, 26, { tint: '#ffffff', lit: '#ffe8b0', inside: `<circle cx="128" cy="154" r="6" fill="#3a8a3a" opacity="0.8"/>` })}
      <rect x="0" y="120" width="300" height="20" fill="#fff" filter="${cloud('#fff8e8', { f: [0.02, 0.3], seed: 4, k: 3, mid: 0.55 })}" opacity="0.3"/>`, { bloom: 0.6, vig: 0.35 });
  },
  water_game() {
    return P(() => `${tG('desert', 8)}${tRoad('M0 60 Q80 80 130 110', 4)}
      ${tTown(130, 116, 5, { col: '#d8c8a8' })}
      <path d="M150 112 H196 M173 112 V96" stroke="#8f98a2" stroke-width="2"/>
      ${[[160, 112], [186, 112], [173, 94]].map(([x, y], k) => `${cast(`M${x - 7} ${y}a7 7 0 1 0 14 0a7 7 0 1 0 -14 0`, 10, 0.45)}${dome(x, y, 7, ['#ffffff', '#c8ccd2', '#6a7280'], { f: M.metal(k + 2) })}`).join('')}
      ${pill(130, 146, 'people 220 / 220')}${call(178, 100, 230, 60, 'Water reclaimer')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  seastead_ground() {
    return P(() => {
      const hex = (cx, cy, r, sq = 0.32) => `M${rep(6, k => `${f1(cx + Math.cos(k * 1.047) * r)} ${f1(cy + Math.sin(k * 1.047) * r * sq)}${k < 5 ? 'L' : ''}`)}Z`;
      const plat = (cx, cy, r, sd) => `<path d="${hex(cx, cy + 2, r)}" fill="#2a3a48"/><path d="${hex(cx, cy, r)}" fill="#c8ccd2" filter="${M.metal(sd)}"/><ellipse cx="${cx}" cy="${cy}" rx="${f1(r * 0.6)}" ry="${f1(r * 0.18)}" fill="#4a8a3a" opacity="0.8"/>`;
      return `${tSky(['#3a7ac8', '#7ab4e8', '#cfe6f8'], 110)}${clouds('#ffffff', '#9ab4d0', { f: [0.012, 0.03], seed: 6, k: 3, mid: 0.6 }, [0, 20, 300, 80])}
        ${water(0, 108, 300, 92, 4, ['#0f3a68', '#1e5a90', '#3a80b8'])}
        <rect x="0" y="108" width="300" height="10" fill="#cfe6f8" opacity="0.25"/>
        ${plat(150, 150, 46, 3)}${plat(76, 136, 28, 4)}${plat(226, 138, 30, 5)}
        <path d="M100 140 L118 146 M184 146 L200 140" stroke="#c8ccd2" stroke-width="2"/>
        ${tBlock(132, 150, 14, 22, ['#ffffff', '#b8c0c8'], '#ffd88a', 2)}${tBlock(150, 152, 18, 14, ['#ffffff', '#b8c0c8'], '#ffd88a', 4)}${tBlock(214, 138, 14, 12, ['#ffffff', '#b8c0c8'], '#ffd88a', 6)}
        ${[[70, 134], [86, 132]].map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 26}" stroke="#e8ecf0" stroke-width="1"/><path d="M${x} ${y - 26} l-9 -2 M${x} ${y - 26} l7 -6 M${x} ${y - 26} l2 9" stroke="#e8ecf0" stroke-width="1.2"/>`).join('')}
        <path d="M250 150 L282 150 L276 158 L254 158Z" fill="#c84a3a"/><rect x="258" y="142" width="12" height="8" fill="#e8ecf0"/>
        <path d="M100 166 Q150 172 200 166" stroke="#fff" stroke-width="1" opacity="0.6" fill="none"/>`;
    }, { bloom: 0.45, vig: 0.3 });
  },
  seastead_game() {
    return P(() => {
      const hexT = (cx, cy, r, fill, sd) => `${cast(`M${rep(6, k => `${f1(cx + Math.cos(k * 1.047) * r)} ${f1(cy + Math.sin(k * 1.047) * r)}${k < 5 ? 'L' : ''}`)}Z`, 3, 0.4)}<path d="M${rep(6, k => `${f1(cx + Math.cos(k * 1.047) * r)} ${f1(cy + Math.sin(k * 1.047) * r)}${k < 5 ? 'L' : ''}`)}Z" fill="${fill}" filter="${M.metal(sd)}" stroke="#e8ecf0" stroke-width="0.8"/>`;
      return `${water(0, 0, 300, 200, 6)}
        <path d="M130 100 L200 70 M130 100 L90 150" stroke="#9aa3ad" stroke-width="3"/>
        ${hexT(130, 100, 26, '#9aa3ad', 2)}${tTown(130, 100, 4)}
        ${hexT(206, 68, 20, '#5a8a4a', 3)}${rep(4, k => `<path d="M${194 + k * 6} 58 v20" stroke="#2a4a2a" stroke-width="0.6"/>`)}
        ${hexT(88, 152, 18, '#9aa3ad', 4)}${box(80, 146, 14, 10, 5, '#d8dde2', '#6a7280', { f: vol(2) })}
        ${call(130, 92, 90, 40, 'sea settlement')}${call(206, 62, 250, 30, 'fish farm')}${call(160, 86, 230, 130, 'causeway')}${badge(IN)}`;
    }, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  geothermal_ground() {
    return P(() => `${tSky(['#3a5a88', '#7a9ac0', '#c8d8e8'], 120)}${tSun(60, 112, 7, '#ffffff', '#ffe8c8', 0.7)}
      ${tHills(118, 26, ['#5a6a80', '#8a9ab0', '#c0ccd8', '#eef4f8'], 5, { haze: '#c8d8e8', ha: 0.3 })}
      ${terrain('M0 140 Q100 130 200 138 T300 134 L300 200 L0 200Z', ['#7a8aa0', '#a8b8c8', '#d0dce8', '#f4f8fa'], { seed: 9, f: [0.02, 0.1], ra: 0.8 })}
      <ellipse cx="160" cy="166" rx="70" ry="12" fill="#2a2c30" opacity="0.7" filter="${bl(3)}"/>
      ${tSteam(132, 140, 70, 3, '#ffffff', 0.95)}${tSteam(152, 140, 86, 5, '#ffffff', 0.95)}${tSteam(172, 140, 60, 7, '#ffffff', 0.95)}
      ${tTank(132, 160, 8, 22, undefined, true)}${tTank(152, 162, 9, 26)}${tTank(172, 160, 8, 20)}
      ${tBlock(110, 168, 40, 12, ['#b8c0c8', '#6a7280'], '#ffd88a', 3)}
      <rect x="196" y="156" width="78" height="14" rx="6" fill="${lgu([[0, '#9fe08a', 0.8], [1, '#3a8a3a', 0.8]], 0, 156, 0, 170)}" stroke="#e8f6ff" stroke-width="0.8"/>
      ${glow(235, 162, 40, '#9fe08a', 0.4)}${rep(8, k => `<path d="M${202 + k * 9} 168 v-8" stroke="#2a6a2a" stroke-width="1.6"/>`)}
      <path d="M150 170 H200" stroke="#6a7280" stroke-width="2"/>`, { bloom: 0.5, vig: 0.3 });
  },
  geothermal_game() {
    return P(() => `${tG('snow', 4)}
      <circle cx="140" cy="100" r="44" fill="#3a3430" opacity="0.6" filter="${bl(8)}"/>
      ${tRoad('M140 100 Q200 120 230 150', 3)}
      ${box(118, 84, 40, 28, 8, '#9aa3ad', '#4a525c', { f: vol(4) })}
      ${[[126, 92], [138, 104], [150, 92]].map(([x, y]) => `${dome(x, y, 4, ['#e8ecf0', '#8f98a2', '#3a424c'])}<circle cx="${x}" cy="${y}" r="9" fill="#fff" opacity="0.4" filter="${bl(3)}"/>`).join('')}
      ${tTown(235, 152, 2, { col: '#c8503a' })}
      ${cast('M190 40h70v16h-70z', 4, 0.4)}<rect x="190" y="40" width="70" height="16" rx="5" fill="#5ac05a" stroke="#e8f6ff" stroke-width="0.8" filter="${vol(5)}"/>${glow(225, 48, 40, '#9fe08a', 0.45)}
      <path d="M158 96 Q180 70 190 50" stroke="#6a7280" stroke-width="1.6" fill="none"/>
      ${call(138, 84, 80, 30, 'Geothermal plant · 15 MW')}${call(250, 48, 260, 100, 'greenhouse')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  subice_ground() {
    return P(() => `${tSky(['#000000', '#05070c'], 60)}${stars(80, 4, { h: 60 })}
      ${planet(240, 64, 40, { pal: PL.gas, bands: true, lx: -0.6, ly: -0.3, atmo: '#ffc890' })}
      <rect x="0" y="60" width="300" height="140" fill="${lgu([[0, '#cfe6f4'], [0.3, '#7ab4d8'], [1, '#0a2a4a']], 0, 60, 0, 200)}" filter="${tex(['#0a2a4a', '#2a6a9a', '#7ab4d8', '#cfe6f4'], { f: [0.01, 0.06], seed: 8, k: 1.2, mul: true })}"/>
      <path d="M0 60 L300 60" stroke="#ffffff" stroke-width="1.2"/>
      ${tTruss(150, 60, 150, 128, 3, '#c8ccd2')}<rect x="140" y="50" width="20" height="10" fill="#c8ccd2" filter="${M.metal(4)}"/><rect x="146" y="46" width="8" height="4" fill="#ffd88a"/>
      <ellipse cx="150" cy="150" rx="96" ry="34" fill="#ffb050" opacity="0.35" filter="${bl(14)}"/>
      <path d="M62 150 Q150 108 238 150 Q150 182 62 150Z" fill="${rgu([[0, '#ffe0a8'], [0.7, '#e88a3a'], [1, '#5a2a10']], 150, 140, 90)}"/>
      ${tBlock(96, 158, 20, 18, ['#fff0d8', '#c89a6a'], '#fff8d0', 2)}${tBlock(120, 160, 26, 26, ['#fff0d8', '#c89a6a'], '#fff8d0', 4)}${tBlock(152, 160, 18, 20, ['#fff0d8', '#c89a6a'], '#fff8d0', 6)}${tBlock(176, 158, 24, 14, ['#fff0d8', '#c89a6a'], '#fff8d0', 8)}
      ${rep(5, k => `<circle cx="${204 + k * 6}" cy="${152 - k % 2 * 3}" r="4" fill="#4a8a3a"/>`)}
      <path d="M80 160 H220" stroke="#fff0d8" stroke-width="0.8" opacity="0.7"/>`, { bloom: 0.6 });
  },
  subice_game() {
    return P(() => `${tG('ice', 14)}
      ${rep(8, k => { seedAt(k + 70); const x = rr(0, 300), y = rr(0, 200); return `<path d="M${f1(x)} ${f1(y)} l${f1(rr(-30, 30))} ${f1(rr(-20, 20))} l${f1(rr(-20, 20))} ${f1(rr(-20, 20))}" stroke="#7a9ab0" stroke-width="0.7" fill="none" opacity="0.7"/>`; })}
      <ellipse cx="140" cy="100" rx="46" ry="34" fill="#ff9a30" opacity="0.55" filter="${bl(10)}"/>
      <g opacity="0.35">${rep(9, k => `<rect x="${110 + (k % 3) * 20}" y="${76 + Math.floor(k / 3) * 18}" width="14" height="10" fill="#ffd88a"/>`)}</g>
      ${box(136, 96, 10, 10, 6, '#c8ccd2', '#6a7280', { f: vol(2) })}${dome(141, 101, 2, ['#ffe9a8', '#c8a24a', '#5a4a20'])}
      ${tRoad('M146 104 Q220 130 290 120', 3)}
      ${call(120, 80, 70, 30, 'settlement (under the ice)')}${call(146, 98, 210, 70, 'lift')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  meltdrill_ground() {
    return P(() => `${tSky(['#000000', '#04060a'], 30)}${stars(40, 9, { h: 30 })}
      <rect x="0" y="30" width="300" height="110" fill="#fff" filter="${tex(['#0a2a4a', '#2a6a9a', '#5a9ac8', '#9ac8e8', '#dff0fa'], { f: [0.005, 0.08], seed: 3, k: 1.3 })}"/>
      ${rep(6, k => `<path d="M0 ${44 + k * 16} Q150 ${40 + k * 16 + (k % 2 ? 6 : -4)} 300 ${46 + k * 16}" stroke="#dff0fa" stroke-width="0.6" opacity="0.4" fill="none"/>`)}
      <rect x="0" y="140" width="300" height="60" fill="${lgu([[0, '#06203a'], [1, '#010810']], 0, 140, 0, 200)}"/>
      ${rep(5, k => `${glow(40 + k * 60, 180 + (k % 2) * 8, 14, '#ffc84a', 0.5)}<circle cx="${40 + k * 60}" cy="${180 + (k % 2) * 8}" r="1" fill="#ffe8a0"/>`)}
      <rect x="138" y="22" width="24" height="8" fill="#c8ccd2" filter="${M.metal(3)}"/>${tTruss(150, 30, 150, 4, 3, '#c8ccd2')}
      <rect x="148.5" y="30" width="3" height="110" fill="#0a2a4a" opacity="0.6"/><line x1="150" y1="30" x2="150" y2="140" stroke="#c8ccd2" stroke-width="0.6"/>
      ${glow(150, 144, 26, '#ff6a2a', 0.9)}<rect x="146" y="134" width="8" height="16" rx="3" fill="#ffb050" filter="${glowF(2, 2)}"/>
      ${rep(10, k => { seedAt(k + 5); return `<circle cx="${f1(150 + rr(-10, 10))}" cy="${f1(150 + rr(0, 20))}" r="${f1(rr(0.6, 2))}" fill="none" stroke="#bfe6ff" stroke-width="0.4" opacity="0.7"/>`; })}`, { bloom: 0.7 });
  },
  meltdrill_game() {
    return P(() => `${tG('ice', 21)}
      <ellipse cx="90" cy="150" rx="24" ry="18" fill="#ff9a30" opacity="0.55" filter="${bl(6)}"/>${dome(90, 150, 3, ['#ffe9a8', '#c8a24a', '#5a4a20'])}${tRoad('M90 150 Q130 120 160 96', 3)}
      <circle cx="170" cy="90" r="22" fill="#2a6a9a" opacity="0.8"/>
      ${box(160, 80, 20, 20, 8, '#c8ccd2', '#6a7280', { f: vol(4) })}${glow(170, 90, 16, '#ff6a2a', 0.9)}<circle cx="170" cy="90" r="3.5" fill="#ffd060"/>
      ${pill(170, 132, 'Melt drill · 62%')}<rect x="146" y="136" width="48" height="3" fill="#2a2c30"/><rect x="146" y="136" width="30" height="3" fill="#f2c14e"/>
      ${call(186, 82, 236, 40, 'red-hot probe going down')}${call(90, 150, 50, 186, 'sub-ice settlement')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  ceramics_ground() {
    return P(() => {
      const hexes = rep(40, k => { const r = Math.floor(k / 10), c = k % 10, a = Math.PI * (0.1 + c * 0.08), rad = 38 - r * 8; const x = 150 + Math.cos(a) * rad * 1.15 - 0, y = 150 - Math.sin(a) * rad; return r < 4 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="none" stroke="#8f98a2" stroke-width="0.4" opacity="0.6"/>` : ''; });
      return `${tSky(['#1a0402', '#4a0e06', '#8a2a10'], 120)}${tSun(70, 74, 26, '#ffd890', '#ff7a2a', 0.7)}
        ${tHills(118, 16, ['#0a0606', '#1a100c', '#2a1a14'], 7)}
        ${terrain('M0 132 Q150 120 300 130 L300 200 L0 200Z', ['#0a0606', '#1a100c', '#2a1a14', '#3a2a22'], { seed: 11, f: [0.03, 0.08], ra: 0.7 })}
        ${crackGlow('M0 170 Q60 160 110 176 T220 168 T300 180', '#ff6a1a')}${crackGlow('M40 200 Q80 186 70 150', '#ff6a1a', '#fff6c0', 2)}${crackGlow('M230 200 Q250 170 300 160', '#ff6a1a', '#fff6c0', 2)}
        <ellipse cx="160" cy="152" rx="60" ry="8" fill="#ff7a2a" opacity="0.5" filter="${bl(5)}"/>
        <path d="M108 152 A52 46 0 0 1 212 152Z" fill="${rgu([[0, '#ffffff'], [0.6, '#e8e4dc'], [1, '#a8a098']], 140, 110, 70)}" filter="${M.soft(4)}"/>
        ${rep(28, k => { const a = Math.PI * (0.06 + (k % 7) * 0.13), rr2 = 46 - Math.floor(k / 7) * 10; return `<path d="M${f1(160 + Math.cos(a) * rr2 * 1.13)} ${f1(152 - Math.sin(a) * rr2)} l3 -2 l3 2 l0 3 l-3 2 l-3 -2z" fill="none" stroke="#9a948a" stroke-width="0.4"/>`; })}
        <ellipse cx="160" cy="132" rx="8" ry="5" fill="#7fd8ff" filter="${glowF(1.5, 1.5)}"/>
        <path d="M108 152 A52 46 0 0 1 212 152" fill="none" stroke="#ff6a2a" stroke-width="2" opacity="0.4" filter="${bl(2)}"/>`;
    }, { bloom: 0.7 });
  },
  ceramics_game() {
    return P(() => `${tG('lava', 31)}
      ${crackGlow('M0 60 Q80 40 150 70 T300 50', '#ff6a1a')}${crackGlow('M60 200 Q90 150 60 120', '#ff6a1a', '#fff6c0', 2)}${crackGlow('M220 200 Q240 160 300 150', '#ff6a1a', '#fff6c0', 2)}
      ${tRoad('M120 200 Q140 150 160 120', 3)}
      ${[[150, 108, 8], [176, 118, 6], [134, 128, 6]].map(([x, y, r], k) => `${glow(x, y, r * 2.2, '#ff5a1a', 0.5)}${cast(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, 5, 0.5)}${dome(x, y, r, ['#ffffff', '#e8e4dc', '#8a847a'], { f: M.soft(k + 3) })}`).join('')}
      ${box(186, 96, 14, 10, 6, '#f0ece4', '#a8a098', { f: M.soft(6) })}${glow(193, 101, 16, '#ff5a1a', 0.35)}
      ${call(150, 100, 100, 30, 'settlement (ceramic shell)')}${call(150, 66, 230, 26, 'lava')}${badge(IN)}`, { bloom: 0.5, vig: 0.25, grain: 0.03 });
  },
  heatpipe_ground() {
    return P(() => {
      const fins = rep(7, k => { const a = -Math.PI * (0.08 + k * 0.14), x0 = 150 + Math.cos(a) * 16, y0 = 150 + Math.sin(a) * 10, x1 = 150 + Math.cos(a) * 70, y1 = 150 + Math.sin(a) * 50; return `<path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)} L${f1(x1 + 3)} ${f1(y1 + 6)} L${f1(x0 + 2)} ${f1(y0 + 4)}Z" fill="#2a2c32" stroke="#ff5a2a" stroke-width="0.8"/><line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x1 + 3)}" y2="${f1(y1 + 6)}" stroke="#ff8a4a" stroke-width="1.6" filter="${glowF(1.5, 1.6)}"/>`; });
      return `${tSky(['#fff8e8', '#ffe0a8', '#e8a060'], 130)}${glow(150, 0, 200, '#ffffff', 0.6)}
        ${terrain('M0 130 Q150 122 300 128 L300 200 L0 200Z', ['#5a2a14', '#8a4422', '#b0602e', '#c8784a'], { seed: 4, f: [0.04, 0.1], ra: 0.7 })}
        ${rep(12, k => { seedAt(k + 30); const x = rr(0, 300), y = rr(140, 200); return `<path d="M${f1(x)} ${f1(y)} l${f1(rr(5, 20))} ${f1(rr(-3, 3))}" stroke="#3a1a0a" stroke-width="0.6"/>`; })}
        ${fins}<ellipse cx="150" cy="152" rx="22" ry="7" fill="#e8ecf0" filter="${M.metal(3)}"/><path d="M128 152 Q150 120 172 152Z" fill="${rgu([[0, '#ffffff'], [1, '#a8a098']], 140, 130, 30)}" filter="${M.soft(2)}"/>
        <rect x="0" y="100" width="300" height="40" fill="#fff" filter="${cloud('#fff4e0', { f: [0.02, 0.4], seed: 3, k: 3, mid: 0.55 })}" opacity="0.3"/>`;
    }, { bloom: 0.6, vig: 0.35 });
  },
  heatpipe_game() {
    return P(() => `${tG('red', 12)}${tRoad('M0 150 Q80 120 140 104', 3)}
      ${rep(6, k => { const a = k * 1.047 + 0.3, x1 = 160 + Math.cos(a) * 46, y1 = 96 + Math.sin(a) * 46; return `${cast(`M${f1(160 + Math.cos(a) * 12)} ${f1(96 + Math.sin(a) * 12)}L${f1(x1)} ${f1(y1)}`, 3, 0.4)}<line x1="${f1(160 + Math.cos(a) * 12)}" y1="${f1(96 + Math.sin(a) * 12)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="#2a2c32" stroke-width="5"/>${glow(x1, y1, 7, '#ff5a2a', 0.8)}`; })}
      ${box(148, 84, 24, 24, 10, '#f0ece4', '#a8a098', { f: M.soft(3) })}
      ${call(197, 72, 240, 30, 'radiators')}${call(160, 96, 110, 40, '+1 MW')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  magshield_ground() {
    return P(() => `${tSky(['#120a04', '#2a180a', '#4a3010'], 130)}${stars(60, 5, { h: 80 })}
      ${planet(210, 40, 90, { pal: PL.gas, bands: true, lx: -0.8, ly: 0.2, atmo: '#ffc890' })}
      ${tSteam(52, 116, 60, 4, '#f0e070', 0.6)}
      ${terrain('M0 122 Q150 112 300 120 L300 200 L0 200Z', ['#5a4a10', '#8a7a1a', '#c8b02a', '#e8d84a', '#f0e8a0'], { seed: 7, f: [0.03, 0.08], ra: 0.6 })}
      <path d="M78 166 A72 60 0 0 1 222 166Z" fill="${rgu([[0, '#9fd8ff', 0.05], [0.85, '#7fc8ff', 0.18], [1, '#bfe6ff', 0.5]], 150, 140, 80)}"/>
      <path d="M78 166 A72 60 0 0 1 222 166" fill="none" stroke="#9fe8ff" stroke-width="1" opacity="0.8" filter="${glowF(1.5, 1.5)}"/>
      ${rep(9, k => { const x0 = 20 + k * 30; return `<path d="M${x0} 0 L${x0 + 30} 60 Q${f1(150 + (x0 - 150) * 1.4)} 110 ${f1(x0 < 150 ? 40 : 260)} 170" stroke="#ffe0f0" stroke-width="0.6" fill="none" opacity="0.5"/>`; })}
      ${tBubble(150, 166, 24, { tint: '#ffffff', lit: '#ffd88a' })}${tTank(196, 166, 8, 18)}`, { bloom: 0.6 });
  },
  magshield_game() {
    return P(() => `${tG('desert', 41, { tp: ['#ffffff', '#f0e8a0', '#c8b02a'] })}<rect width="300" height="200" fill="#e8d84a" opacity="0.25"/>
      <circle cx="150" cy="100" r="70" fill="#7fc8ff" opacity="0.14"/><circle cx="150" cy="100" r="70" fill="none" stroke="#9fe8ff" stroke-width="1.2" opacity="0.8"/>
      ${tTown(120, 110, 6)}${ao(180, 90, 12)}<circle cx="180" cy="90" r="11" fill="none" stroke="#8f98a2" stroke-width="5" filter="${M.metal(3)}"/>${glow(180, 90, 14, '#7fd8ff', 0.6)}
      ${call(180, 80, 230, 30, 'Field coil · 5 MW')}${call(212, 120, 250, 170, 'shielded')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  exo_ground() {
    return P(() => `${tSky(['#5a5a62', '#8a8a8e', '#a8a49c'], 130)}
      ${tHills(132, 8, ['#4a4038', '#6a5a4c', '#857868'], 3, { n: 5 })}
      ${terrain('M0 146 Q150 140 300 144 L300 200 L0 200Z', ['#3d342e', '#54483e', '#6b5e52', '#857868'], { seed: 6, f: [0.04, 0.1], ra: 0.7 })}
      ${tBlock(200, 150, 70, 18, ['#9aa3ad', '#4a525c'], '#ffd88a', 6)}
      ${tFig(100, 188, 62, { suit: '#e8e2d6', frame: '#3a3c44', pack: '#6a7280' })}
      <rect x="64" y="142" width="30" height="20" fill="#a87a4a" filter="${M.cloth(2)}"/>
      ${tFig(170, 180, 48, { suit: '#e8a24a', frame: '#3a3c44', face: 1 })}`, { bloom: 0.4, vig: 0.45 });
  },
  exo_game() {
    return P(() => `${tG('rock', 8)}${tRoad('M0 130 Q120 110 220 90 T300 70', 5)}
      ${tTown(230, 80, 4, { col: '#8a6a4a' })}
      ${[[60, 124, -8], [120, 113, -10], [175, 100, -12]].map(([x, y, a]) => `${tHauler(x, y, '#d8c8a8', a)}<rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="2" fill="none" stroke="#2a2c32" stroke-width="1.2" transform="rotate(${a} ${x} ${y})"/>`).join('')}
      ${call(120, 109, 90, 60, 'hauler (exoskeleton)')}${call(175, 96, 170, 160, 'full speed')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
});
