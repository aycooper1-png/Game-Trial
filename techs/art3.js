// Technology pictures, part 3: living on other worlds (aerostats to deep-core mining).
'use strict';
Object.assign(TPIC, {
  aerostat_ground() {
    return P(() => `${tSky(['#c8a860', '#e8d090', '#f8ecc0'], 120)}${glow(230, 30, 90, '#ffffff', 0.4)}
      <rect x="0" y="110" width="300" height="90" fill="${lgu([[0, '#f0dca0'], [1, '#c8a868']], 0, 110, 0, 200)}"/><rect x="0" y="110" width="300" height="90" fill="#fff" filter="${cloud('#fff8e0', { f: [0.01, 0.05], seed: 3, k: 2.2, mid: 0.45 })}"/><rect x="0" y="130" width="300" height="70" fill="#fff" filter="${cloud('#a8884a', { f: [0.012, 0.06], seed: 8, k: 2, mid: 0.6 })}" opacity="0.5"/>
      
      <ellipse cx="150" cy="58" rx="62" ry="34" fill="${rgu([[0, '#ffffff'], [0.6, '#e8e4dc'], [1, '#a8a098']], 130, 40, 70)}" filter="${M.cloth(3)}"/>
      ${rep(7, k => `<path d="M${88 + k * 20.6} ${f1(58 + Math.sin(k / 6 * Math.PI) * -2)} Q${88 + k * 20.6} 92 ${110 + k * 13} 104" stroke="#8a847a" stroke-width="0.4" fill="none" opacity="0.6"/>`)}
      <path d="M104 104 Q150 112 196 104 L190 114 Q150 120 110 114Z" fill="#c8ccd2" filter="${M.metal(4)}"/>
      ${rep(4, k => `<path d="M${116 + k * 20} 104 a8 8 0 0 1 16 0" fill="#bfe6ff" opacity="0.6" stroke="#fff" stroke-width="0.4"/>`)}${rep(5, k => `<circle cx="${114 + k * 18}" cy="102" r="2" fill="#4a8a3a"/>`)}
      <line x1="150" y1="118" x2="150" y2="200" stroke="#5a5a5a" stroke-width="0.8"/>
      <ellipse cx="50" cy="96" rx="16" ry="7" fill="#e8e4dc" filter="${M.cloth(5)}"/><rect x="46" y="102" width="8" height="3" fill="#8f98a2"/>
      <ellipse cx="262" cy="82" rx="12" ry="5" fill="#e8e4dc" filter="${M.cloth(6)}"/><rect x="259" y="86" width="6" height="2" fill="#8f98a2"/>`, { bloom: 0.5, vig: 0.35 });
  },
  aerostat_game() {
    return P(() => `<rect width="300" height="200" fill="#e8d8a8"/>${clouds('#fff8e0', '#b8985a', { f: [0.012, 0.02], seed: 9, k: 2.4, mid: 0.4, s: 8 })}
      <circle cx="${150 + 30 * SHX}" cy="${96 + 30 * SHY}" r="36" fill="#6a5a30" opacity="0.35" filter="${bl(5)}"/>
      ${dome(150, 96, 34, ['#ffffff', '#e8e4dc', '#9a948a'], { f: M.cloth(2) })}
      <circle cx="150" cy="96" r="20" fill="none" stroke="#bfe6ff" stroke-width="4" opacity="0.8"/>${rep(6, k => `<circle cx="${f1(150 + Math.cos(k) * 12)}" cy="${f1(96 + Math.sin(k) * 12)}" r="3" fill="#4a8a3a"/>`)}
      ${[[60, 150], [244, 52]].map(([x, y]) => `<ellipse cx="${x + 8}" cy="${y + 10}" rx="10" ry="4" fill="#6a5a30" opacity="0.35" filter="${bl(2)}"/><ellipse cx="${x}" cy="${y}" rx="10" ry="4.5" fill="#e8e4dc" filter="${vol(3)}"/>`).join('')}
      <circle cx="210" cy="150" r="6" fill="none" stroke="#5a5a5a" stroke-width="1.4"/><circle cx="210" cy="150" r="2" fill="#5a5a5a"/>
      ${call(150, 70, 100, 30, 'floating city')}${call(210, 150, 250, 186, 'cable mine')}${call(60, 150, 40, 186, 'airship hauler')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  scrubbers_ground() {
    return P(() => `${tSky(['#6a7a3a', '#a8b060', '#c8c890'], 130)}${tSun(70, 40, 6, '#fff8d0', '#e8e070', 0.4)}
      ${tHills(124, 14, ['#4a2a18', '#6a3a22', '#8a4a2a'], 4)}
      ${terrain('M0 142 Q150 132 300 140 L300 200 L0 200Z', ['#5a2e18', '#7a4222', '#9a5a2e', '#b8743c'], { seed: 5, f: [0.03, 0.1], ra: 0.7 })}
      <rect width="300" height="200" fill="#fff" filter="${cloud('#c8e070', { f: [0.01, 0.03], seed: 6, k: 2, mid: 0.4 })}" opacity="0.45"/>
      ${[[200, 60], [224, 66], [248, 58]].map(([x, h], k) => `${tTank(x, 164, 10, h, ['#e8ecf0', '#9aa3ad', '#3a424c'])}<circle cx="${x}" cy="${164 - h - 3}" r="5" fill="#6a7280"/><path d="M${x - 4} ${164 - h - 3}h8M${x} ${164 - h - 7}v8" stroke="#c8ccd2" stroke-width="1.2"/><ellipse cx="${x}" cy="${164 - h - 14}" rx="14" ry="9" fill="#e8f4ff" opacity="0.35" filter="${bl(4)}"/>`).join('')}
      ${tBubble(120, 166, 30, { tint: '#ffffff', lit: '#ffd88a' })}
      ${tFig(60, 180, 30, { suit: '#e8c84a', pack: '#6a7280' })}`, { bloom: 0.45, vig: 0.4 });
  },
  scrubbers_game() {
    return P(() => `${tG('red', 22)}<rect width="300" height="200" fill="#fff" filter="${cloud('#b8d860', { f: 0.02, seed: 4, k: 2, mid: 0.4 })}" opacity="0.4"/>
      <circle cx="190" cy="96" r="44" fill="#ffffff" opacity="0.18"/>
      ${tTown(120, 110, 8)}
      ${[[186, 84], [204, 100], [184, 112]].map(([x, y], k) => `${cast(`M${x - 6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0 -12 0`, 16, 0.45)}${dome(x, y, 6, ['#ffffff', '#c8ccd2', '#5a626c'], { f: M.metal(k + 1) })}<path d="M${x - 4} ${y}h8M${x} ${y - 4}v8" stroke="#5a626c" stroke-width="1"/>`).join('')}
      ${call(204, 94, 250, 50, 'scrubbers · 2 MW')}${call(226, 120, 250, 170, 'clean air')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  xeno_ground() {
    const frond = (x, y, h, c, sd) => { seedAt(sd); return rep(5, k => { const a = -1.57 + rr(-0.6, 0.6); return `<path d="${limb([[x, y], [x + Math.cos(a) * h * 0.5, y + Math.sin(a) * h * 0.5], [x + Math.cos(a) * h + rr(-8, 8), y + Math.sin(a) * h]], 3, 0.4)}" fill="${c}" filter="${M.soft(sd + k)}"/>`; }); };
    return P(() => `${tSky(['#1a4a3a', '#4a8a6a', '#a8d8b8'], 130)}<circle cx="70" cy="40" r="9" fill="#e8f0e0" opacity="0.8"/><circle cx="96" cy="30" r="5" fill="#e8f0e0" opacity="0.7"/>
      ${tHills(128, 16, ['#0e2a20', '#1a4030', '#2a5a40'], 6, { haze: '#a8d8b8', ha: 0.35 })}
      ${terrain('M0 150 Q150 140 300 148 L300 200 L0 200Z', ['#0e1e10', '#1a3a20', '#2a5a30', '#3a6a3a'], { seed: 7, f: [0.04, 0.1], ra: 0.6 })}
      ${frond(30, 170, 70, '#7a3aa8', 2)}${frond(260, 176, 80, '#2a9a9a', 4)}${frond(220, 160, 50, '#9a4ac8', 6)}${frond(60, 156, 44, '#2aa89a', 8)}
      ${rep(6, k => `${glow(80 + k * 30, 170 + (k % 2) * 8, 10, '#7fd8ff', 0.7)}<circle cx="${80 + k * 30}" cy="${170 + (k % 2) * 8}" r="3" fill="#bfefff"/>`)}
      ${tBubble(170, 160, 24, { tint: '#ffffff', lit: '#ffffff' })}
      ${tFig(124, 182, 26, { suit: '#f0f0e8', face: 1 })}`, { bloom: 0.55, vig: 0.4 });
  },
  xeno_game() {
    return P(() => `${tG('alien', 33)}
      ${rep(14, k => { seedAt(k + 90); const x = rr(0, 300), y = rr(0, 200); return `${dome(x, y, rr(2, 4), ['#e8c8ff', '#8a3ac8', '#2a0a4a'], { shine: false })}`; })}
      ${tTown(90, 110, 3)}${ao(140, 90, 10)}${dome(140, 90, 10, ['#ffffff', '#e8ecf0', '#8f98a2'], { f: vol(2) })}
      <rect x="170" y="80" width="80" height="60" fill="#1a6a6a" opacity="0.6"/>${rep(6, k => `<path d="M174 ${86 + k * 9} h72" stroke="#5ae8d8" stroke-width="3" stroke-dasharray="2 2"/>`)}
      ${call(140, 84, 120, 40, 'Xenobiology lab')}${call(210, 110, 240, 170, 'native crops')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  flare_ground() {
    return P(() => `${tSky(['#1a0402', '#3a0a06', '#6a1a0a'], 130)}${stars(40, 4, { h: 80 })}
      <circle cx="200" cy="96" r="40" fill="${rgu([[0, '#ffb07a'], [0.6, '#d8401a'], [1, '#6a0a04']], 190, 86, 44)}" filter="${glowF(4, 1.4)}"/>
      ${glow(178, 66, 60, '#ffffff', 0.9)}<path d="M184 66 C176 20 128 18 130 62" stroke="#fff8e8" stroke-width="7" fill="none" stroke-linecap="round" filter="${glowF(3, 2)}"/><path d="M184 66 C176 20 128 18 130 62" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      ${tHills(130, 12, ['#1a0806', '#2a100a', '#3a180e'], 2)}
      ${terrain('M0 148 Q150 140 300 146 L300 200 L0 200Z', ['#1a0806', '#2a100a', '#4a1a10', '#6a2a1a'], { seed: 3, f: [0.03, 0.1], ra: 0.7 })}
      <path d="M60 170 L100 138 L190 138 L230 170Z" fill="#5a524a" filter="${M.rock(3)}"/><rect x="132" y="146" width="26" height="24" fill="#1a1a1a"/><rect x="132" y="146" width="26" height="12" fill="#6a7280" filter="${M.metal(3)}"/>
      ${glow(176, 142, 12, '#ffb020', 1)}<circle cx="176" cy="142" r="2.5" fill="#ffd060"/>
      <rect width="300" height="200" fill="#ff5a2a" opacity="0.08"/>`, { bloom: 0.7, vig: 0.45 });
  },
  flare_game() {
    return P(() => `${tG('red', 5)}<rect width="300" height="200" fill="#5a0a04" opacity="0.35"/>
      ${tTown(130, 120, 9)}${box(170, 100, 26, 16, 4, '#6a625a', '#3a342e', { f: M.rock(2) })}${glow(183, 108, 10, '#ffb020', 0.8)}
      <rect width="300" height="200" fill="#ff3a1a" opacity="0.18"/>
      <rect x="70" y="24" width="160" height="22" rx="6" fill="rgba(20,8,6,0.9)" stroke="#ff8a4a" stroke-width="1"/>${T(150, 39, '☀ Flare! Work stops 20 s', '#ffd0a0', 9, 'middle', 700)}
      ${call(183, 100, 230, 70, 'flare shelter')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  pressure_ground() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a2a4a'], [0.5, '#041428'], [1, '#01060e']], 0, 0, 0, 200)}"/>
      ${rays(150, -20, 7, 200, '#4a8ac8', 0.15, 0.8)}
      ${terrain('M0 160 Q150 150 300 158 L300 200 L0 200Z', ['#0a0e10', '#1a2228', '#2a343a', '#3a464c'], { seed: 6, f: [0.04, 0.1], ra: 0.5 })}
      <path d="M110 150 H170 M196 150 H230" stroke="#5a626c" stroke-width="3"/>
      ${[[90, 162, 24], [190, 160, 30], [246, 166, 18]].map(([x, y, r], k) => `<path d="M${x - r} ${y} A${r} ${r * 0.9} 0 0 1 ${x + r} ${y}Z" fill="${rgu([[0, '#a8b0b8'], [0.6, '#5a626c'], [1, '#1a2026']], x - r * 0.3, y - r * 0.6, r * 1.3)}" filter="${M.metal(k + 3)}"/>${rep(4, j => `<circle cx="${f1(x - r * 0.5 + j * r * 0.33)}" cy="${f1(y - r * 0.38)}" r="${f1(r * 0.08)}" fill="#ffd88a" filter="${glowF(1, 1.8)}"/>`)}`).join('')}
      <ellipse cx="140" cy="110" rx="14" ry="7" fill="#e8c84a" filter="${M.metal(5)}"/><rect x="134" y="102" width="8" height="5" rx="2" fill="#bfe6ff"/>${tBeam(152, 110, 200, 126, '#fff8d0', 1)}
      ${motes(50, 4, '#9fc8e8', [0, 0, 300, 200], 0.8)}`, { bloom: 0.55, vig: 0.5 });
  },
  pressure_game() {
    return P(() => `${tG('deep', 7, { tp: ['#ffffff', '#8a9aa8', '#4a5a68'] })}<rect width="300" height="200" fill="#021020" opacity="0.4"/>
      <path d="M120 100 H190 M120 100 L100 150" stroke="#5a626c" stroke-width="3"/>
      ${[[120, 100, 16], [190, 100, 12], [100, 150, 10]].map(([x, y, r], k) => `${ao(x, y, r)}${dome(x, y, r, ['#c8d0d8', '#5a626c', '#1a2026'], { f: M.metal(k + 1) })}${rep(4, j => `<circle cx="${f1(x + Math.cos(j * 1.57) * r * 0.6)}" cy="${f1(y + Math.sin(j * 1.57) * r * 0.6)}" r="1.4" fill="#ffd88a" filter="${glowF(1, 1.8)}"/>`)}`).join('')}
      <ellipse cx="230" cy="150" rx="8" ry="4" fill="#e8c84a" filter="${vol(4)}"/>${glow(238, 150, 12, '#fff8d0', 0.5)}
      ${call(120, 88, 80, 40, 'pressure dome')}${call(230, 146, 250, 186, 'sub hauler')}${badge(IN)}`, { bloom: 0.4, vig: 0.3, grain: 0.03 });
  },
  oxygen_ground() {
    return P(() => `${tSky(['#3a2010', '#8a5a30', '#c89060'], 130)}
      ${tHills(126, 14, ['#1a1a1c', '#2a2a2e', '#3a3a3e'], 8)}
      ${terrain('M0 146 Q150 138 300 144 L300 200 L0 200Z', ['#1a1a1c', '#2a2a2e', '#3a3a3e', '#55555a'], { seed: 4, f: [0.03, 0.1], ra: 0.6 })}
      ${crystals(46, 176, 7, 7, 3, ['#ffffff', '#c8e8ff', '#5a7a9a'])}${crystals(268, 170, 6, 6, 5, ['#ffffff', '#c8e8ff', '#5a7a9a'])}
      ${tTank(200, 160, 14, 60)}<ellipse cx="200" cy="96" rx="10" ry="16" fill="#d8c8b0" opacity="0.4" filter="${bl(4)}"/>
      ${tTank(222, 164, 8, 16)}${tTank(234, 164, 8, 16)}${tTank(246, 164, 8, 16)}
      <path d="M150 158 H190" stroke="#8f98a2" stroke-width="2"/>
      ${tBubble(120, 166, 28, { tint: '#ffffff', lit: '#ffd88a' })}`, { bloom: 0.5, vig: 0.4 });
  },
  oxygen_game() {
    return P(() => `${tG('carbon', 9)}
      ${rep(16, k => { seedAt(k + 4); return crystals(rr(0, 300), rr(0, 200), 4, 3, k, ['#ffffff', '#c8e8ff', '#5a7a9a']); })}
      ${tBubblesTop(110, 110, 14)}
      <path d="M126 108 H170" stroke="#8f98a2" stroke-width="2"/>
      ${spireShd(180, 100, 4, 30)}${dome(180, 100, 7, ['#ffffff', '#c8ccd2', '#5a626c'], { f: M.metal(2) })}${[[196, 94], [196, 108]].map(([x, y]) => dome(x, y, 4, ['#ffffff', '#e8ecf0', '#8f98a2'])).join('')}
      ${call(186, 94, 230, 50, 'Oxygen plant · 3 MW')}${call(60, 60, 50, 30, 'diamond')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  fusion_ground() {
    return P(() => `<rect width="300" height="200" fill="#020308"/>${stars(260, 15, { h: 140 })}
      ${terrain('M0 140 Q150 134 300 138 L300 200 L0 200Z', ['#05060a', '#0e1018', '#1a1e2a', '#2a2e3a'], { seed: 5, f: [0.03, 0.1], ra: 0.5 })}
      ${glow(140, 140, 90, '#c84aff', 0.5)}
      <path d="M80 160 Q80 110 140 106 Q200 110 200 160Z" fill="${rgu([[0, '#5a5a66'], [1, '#14141c']], 120, 110, 80)}" filter="${M.metal(4)}"/>
      ${rep(9, k => `<rect x="${92 + k * 12}" y="130" width="7" height="6" rx="1" fill="#ff8af0" filter="${glowF(1.5, 2)}"/>`)}
      <ellipse cx="140" cy="133" rx="52" ry="4" fill="#d870ff" opacity="0.4" filter="${bl(3)}"/>
      ${tTruss(200, 160, 236, 110, 2, '#6a7280')}<path d="M236 110 Q262 130 290 150" stroke="#6a7280" stroke-width="0.5" fill="none"/>
      ${tBlock(262, 170, 22, 12, ['#4a4e5a', '#1a1c24'], '#ffd88a', 9)}
      ${motes(30, 7, '#e8d8ff', [60, 150, 180, 40], 0.7)}`, { bloom: 0.75, vig: 0.4 });
  },
  fusion_game() {
    return P(() => `${tG('dark', 3)}${glow(150, 100, 70, '#c84aff', 0.4)}
      ${cast('M118 100a32 32 0 1 0 64 0a32 32 0 1 0 -64 0', 10, 0.5)}<circle cx="150" cy="100" r="32" fill="#3a3a46" filter="${M.metal(5)}"/>
      <circle cx="150" cy="100" r="18" fill="none" stroke="#ff8af0" stroke-width="5" filter="${glowF(3, 2)}"/><circle cx="150" cy="100" r="18" fill="none" stroke="#fff" stroke-width="1"/>
      <path d="M182 100 Q220 110 240 140" stroke="#8f98a2" stroke-width="0.8" fill="none"/>${tTown(246, 148, 3)}
      ${call(150, 70, 100, 30, 'Fusion plant · 150 MW')}${call(166, 100, 220, 60, 'plasma ring')}${badge(IN)}`, { bloom: 0.55, vig: 0.3, grain: 0.03 });
  },
  growlight_ground() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#020308'], [1, '#0a0e1a']], 0, 0, 0, 140)}"/>${stars(200, 21, { h: 130 })}
      ${terrain('M0 132 Q150 126 300 130 L300 200 L0 200Z', ['#1a2230', '#3a4a5a', '#6a7a8a', '#9aaab8'], { seed: 3, f: [0.03, 0.1], ra: 0.6 })}
      ${[[40, 150, 110], [170, 162, 120]].map(([x, y, w]) => `${glow(x + w / 2, y, w * 0.8, '#ff4ad8', 0.5)}<path d="M${x} ${y} L${x} ${y - 18} Q${x + w / 2} ${y - 32} ${x + w} ${y - 18} L${x + w} ${y}Z" fill="#ffb0f0" opacity="0.4" stroke="#ffd8f8" stroke-width="0.8"/>
        ${rep(3, j => `<path d="M${x + 4} ${y - 4 - j * 5}h${w - 8}" stroke="#3ac83a" stroke-width="2.4" stroke-dasharray="2 1"/>`)}<path d="M${x} ${y - 18} Q${x + w / 2} ${y - 32} ${x + w} ${y - 18}" stroke="#fff" stroke-width="0.6" fill="none" opacity="0.7"/>`).join('')}`, { bloom: 0.7, vig: 0.4 });
  },
  growlight_game() {
    return P(() => `${tG('snow', 17)}<rect width="300" height="200" fill="#020614" opacity="0.6"/>
      ${glow(150, 100, 80, '#ff4ad8', 0.5)}
      ${cast('M100 80h100v40h-100z', 6, 0.5)}<rect x="100" y="80" width="100" height="40" rx="3" fill="#ffb0f0" stroke="#ffd8f8" stroke-width="1"/>
      ${rep(5, k => `<path d="M104 ${86 + k * 7}h92" stroke="#2a9a2a" stroke-width="3" stroke-dasharray="3 1"/>`)}
      ${call(150, 80, 110, 40, 'Grow-light farm · 4 MW')}${badge(IN)}`, { bloom: 0.45, vig: 0.3, grain: 0.03 });
  },
  deepcore_ground() {
    return P(() => `<rect width="300" height="200" fill="#000"/>${stars(120, 6, { h: 90 })}${tSun(250, 30, 10, '#ffffff', '#cfe0ff', 0.9)}
      ${terrain('M0 100 Q150 92 300 98 L300 200 L0 200Z', ['#2a2018', '#5a4a3a', '#8a7a6a', '#c8b8a0', '#f0e8d8'], { seed: 6, f: [0.03, 0.1], ra: 0.9 })}
      ${rep(5, k => `<ellipse cx="150" cy="${150 + k * 3}" rx="${120 - k * 22}" ry="${40 - k * 7}" fill="${['#4a3a2a', '#3a2a1e', '#2a1a12', '#3a1a0a', '#6a2a0a'][k]}" stroke="#8a7a6a" stroke-width="0.6"/>`)}
      ${glow(150, 164, 30, '#ff7a1a', 0.9)}
      ${rep(6, k => `<rect x="${60 + k * 30}" y="${132 + (k % 3) * 6}" width="8" height="4" fill="#e8c84a"/>`)}
      <path d="M150 166 Q200 140 270 110" stroke="#8f98a2" stroke-width="1.5" fill="none"/>${rep(4, k => `<rect x="${178 + k * 22}" y="${f1(146 - k * 9)}" width="6" height="4" fill="#5a4a3a"/>`)}`, { bloom: 0.6, vig: 0.4 });
  },
  deepcore_game() {
    return P(() => `${tG('metal', 13)}
      ${rep(5, k => `<circle cx="150" cy="100" r="${54 - k * 10}" fill="${['#6a5a4a', '#5a4a3a', '#4a3a2a', '#3a2a1a', '#5a2a0a'][k]}" stroke="#a89a8a" stroke-width="0.6"/>`)}
      ${glow(150, 100, 20, '#ff7a1a', 0.9)}
      ${tRoad('M204 100 Q250 110 300 130', 4)}${tHauler(240, 106, '#d8c8a8', 10)}${tHauler(280, 122, '#d8c8a8', 20)}
      ${call(150, 60, 110, 26, 'Core mine · iron + cobalt')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
});
