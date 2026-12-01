// Technology pictures, part 7: the aliens' own technologies (their trees), part two: Thalassi, Skaari, Arbiters,
// Remnant, Choir, Archive. Each has "<id>_at" (at work) and "<id>_game" (as the player would see it in the game).
'use strict';
// a Thalassi: a soft blue-violet body with a mantle, arms below, rows of golden lights
function tThal(x, y, s, sd = 1) {
  return `<g>${rep(7, k => { const a = -0.5 + k * 0.17; return `<path d="M${f1(x + (k - 3) * 2 * s)} ${f1(y + 6 * s)} Q${f1(x + (k - 3) * 6 * s)} ${f1(y + 20 * s)} ${f1(x + Math.sin(a * 5) * 14 * s + (k - 3) * 4 * s)} ${f1(y + 30 * s)}" stroke="#5a4ab8" stroke-width="${f1(2.2 * s)}" fill="none" stroke-linecap="round"/>`; })}
    <path d="M${f1(x - 10 * s)} ${f1(y + 6 * s)} Q${f1(x - 12 * s)} ${f1(y - 16 * s)} ${x} ${f1(y - 20 * s)} Q${f1(x + 12 * s)} ${f1(y - 16 * s)} ${f1(x + 10 * s)} ${f1(y + 6 * s)} Q${x} ${f1(y + 10 * s)} ${f1(x - 10 * s)} ${f1(y + 6 * s)}Z" fill="${lgu([[0, '#a8a0ff'], [0.5, '#5a4ac8'], [1, '#1a1460']], x - 10 * s, 0, x + 10 * s, 0)}" filter="${M.wet(sd)}"/>
    ${rep(8, k => `${glow(x - 6 * s + (k % 4) * 4 * s, y - 10 * s + Math.floor(k / 4) * 8 * s, 3 * s, '#ffc84a', 0.7)}<circle cx="${f1(x - 6 * s + (k % 4) * 4 * s)}" cy="${f1(y - 10 * s + Math.floor(k / 4) * 8 * s)}" r="${f1(0.8 * s)}" fill="#ffe8a0"/>`)}
    <circle cx="${f1(x - 4 * s)}" cy="${f1(y + 2 * s)}" r="${f1(1.4 * s)}" fill="#1a1030"/><circle cx="${f1(x + 4 * s)}" cy="${f1(y + 2 * s)}" r="${f1(1.4 * s)}" fill="#1a1030"/></g>`;
}
// a Skaari warrior, side view: a raptor's stance, gold-bronze hackles, a red crest, blued steel armour
function tSkaari(x, y, h, f = 1, sd = 1) {
  const s = h / 40, X = v => f1(x + v * s * f), Y = v => f1(y - v * s);
  return `${shd(x, y, 9 * s, 1.4 * s, 0.5)}
    <path d="M${X(-2)} ${Y(14)} L${X(-4)} ${Y(6)} L${X(-1)} ${Y(0)} M${X(2)} ${Y(14)} L${X(4)} ${Y(6)} L${X(6)} ${Y(0)}" stroke="#3a3020" stroke-width="${f1(1.6 * s)}" fill="none" stroke-linecap="round"/>
    <path d="M${X(-4)} ${Y(14)} Q${X(-14)} ${Y(14)} ${X(-18)} ${Y(8)} Q${X(-10)} ${Y(12)} ${X(-3)} ${Y(18)}Z" fill="#8a6a2a"/>
    <path d="M${X(-5)} ${Y(13)} Q${X(-6)} ${Y(26)} ${X(2)} ${Y(29)} Q${X(8)} ${Y(26)} ${X(6)} ${Y(13)}Z" fill="${lgu([[0, '#6a8ac8'], [0.5, '#2a3a6a'], [1, '#141a30']], x - 5 * s, 0, x + 6 * s, 0)}" filter="${M.metal(sd)}"/>
    ${plumage([x + (f > 0 ? -2 : -6) * s, y - 32 * s, 8 * s, 6 * s], 18, sd, ['#e8c070', '#c8902a', '#8a6a2a'], 3 * s)}
    <ellipse cx="${X(4)}" cy="${Y(32)}" rx="${f1(3.4 * s)}" ry="${f1(2.6 * s)}" fill="#c8902a" filter="${M.feather(sd)}"/><path d="M${X(7)} ${Y(32.5)} L${X(11)} ${Y(31)} L${X(7)} ${Y(30.4)}Z" fill="#e8d8a0"/>
    <circle cx="${X(5.4)}" cy="${Y(33)}" r="${f1(0.5 * s)}" fill="#ffd060"/>
    ${rep(4, k => `<path d="M${X(3 - k)} ${Y(34.5)} Q${X(1 - k * 2)} ${Y(40 - k)} ${X(-3 - k * 2)} ${Y(37 - k)}" stroke="#e8302a" stroke-width="${f1(0.8 * s)}" fill="none" stroke-linecap="round"/>`)}
    <path d="M${X(5)} ${Y(24)} L${X(9)} ${Y(20)} L${X(22)} ${Y(23)}" stroke="#5a7ab8" stroke-width="${f1(1.2 * s)}" fill="none"/>`;
}
// an Arbiter: tall, grey, robed, a staff topped with blue light
function tArb(x, y, h, f = 1) {
  const s = h / 50, X = v => f1(x + v * s * f), Y = v => f1(y - v * s);
  return `${shd(x, y, 10 * s, 1.6 * s, 0.5)}
    <path d="M${X(-8)} ${Y(0)} Q${X(-6)} ${Y(30)} ${X(-3)} ${Y(40)} L${X(3)} ${Y(40)} Q${X(6)} ${Y(30)} ${X(8)} ${Y(0)}Z" fill="${lgu([[0, '#9aa0aa'], [0.6, '#4a505a'], [1, '#1a1e24']], x - 8 * s, 0, x + 8 * s, 0)}" filter="${M.cloth(3)}"/>
    <ellipse cx="${x}" cy="${Y(44)}" rx="${f1(3.2 * s)}" ry="${f1(4.4 * s)}" fill="${lgu([[0, '#c8ccd4'], [1, '#5a606a']], x - 3 * s, 0, x + 3 * s, 0)}"/>
    <ellipse cx="${X(1.2)}" cy="${Y(44.5)}" rx="${f1(0.8 * s)}" ry="${f1(0.4 * s)}" fill="#bfe6ff"/>
    <line x1="${X(10)}" y1="${Y(0)}" x2="${X(10)}" y2="${Y(52)}" stroke="#8f98a2" stroke-width="${f1(0.9 * s)}"/>${glow(+X(10), +Y(53), 6 * s, '#7fc8ff', 0.9)}<circle cx="${X(10)}" cy="${Y(53)}" r="${f1(1.3 * s)}" fill="#e8f6ff"/>
    <path d="M${X(3)} ${Y(32)} L${X(10)} ${Y(30)}" stroke="#4a505a" stroke-width="${f1(1.6 * s)}" stroke-linecap="round"/>`;
}
// a long dark Arbiter dreadnought seen from above, its green gun glowing at the nose
function tDread(x, y, s, ang = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})">
    <path d="M-60 -10 L40 -14 L66 0 L40 14 L-60 10 L-70 0Z" fill="${lgu([[0, '#5a606a'], [0.5, '#2a2e36'], [1, '#0e1014']], 0, -14, 0, 14)}" filter="${M.metal(4)}"/>
    <path d="M-50 -10 L30 -12 M-50 10 L30 12 M-40 0 L40 0" stroke="#1a1c22" stroke-width="0.8"/>
    ${rep(10, k => `<rect x="${-46 + k * 8}" y="-6" width="2" height="1.2" fill="#7fc8ff"/>`)}
    <path d="M-70 -6 L-84 0 L-70 6Z" fill="#9fe0ff" filter="${glowF(2, 2)}"/>${glow(62, 0, 10, '#5aff9a', 0.9)}<circle cx="62" cy="0" r="2.4" fill="#d8ffe0"/>
  </g>`;
}
// a star seen close, with a lit surface
const tStarFace = (x, y, r, pal = ['#fff8e0', '#ffd27a', '#ff8a3a']) => `${glow(x, y, r * 1.6, pal[1], 0.6)}<circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, pal[0]], [0.6, pal[1]], [1, pal[2]]], x - r * 0.2, y - r * 0.2, r * 1.1)}" filter="${glowF(r * 0.05, 1.3)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" filter="${cloud(pal[0], { f: 0.05, seed: Math.round(r), k: 2, mid: 0.5 })}" opacity="0.35"/>`;
Object.assign(TPIC, {
  // ------------------------------------------------ Thalassi ------------------------------------------------
  th_sound_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#04142a'], [1, '#010408']], 0, 0, 0, 200)}"/>
      ${terrain('M0 200 L0 120 Q40 100 70 140 Q110 180 150 150 Q190 110 230 140 Q270 170 300 130 L300 200Z', ['#020608', '#0a1820', '#14303e'], { seed: 6, ra: 0.5 })}
      ${ringsOut(80, 70, 10, 7, 18, '#7fd8ff', 0.5, 0.8)}
      <path d="M0 120 Q40 100 70 140 Q110 180 150 150 Q190 110 230 140 Q270 170 300 130" stroke="#9fe8ff" stroke-width="1" fill="none" stroke-dasharray="1 2" filter="${glowF(1, 2)}"/>
      ${tThal(80, 60, 1.4, 3)}${motes(30, 4, '#9fc8e8', [0, 0, 300, 200], 0.6)}${cap('Sound paints the dark: the canyon floor drawn by its echo')}`, { bloom: 0.55, vig: 0.45 });
  },
  th_sound_game() {
    return P(() => `${tG('deep', 107, { tp: ['#ffffff', '#8a9aa8', '#4a5a68'] })}<rect width="300" height="200" fill="#020a18" opacity="0.55"/>
      ${ringsOut(150, 100, 14, 6, 16, '#7fd8ff', 0.5, 0.8)}
      ${[[100, 70], [210, 80], [190, 150], [80, 140]].map(([x, y]) => `<path d="M${x - 8} ${y} q8 -6 16 0 q-8 6 -16 0z" fill="#9fe8ff" opacity="0.7"/>`).join('')}
      ${dome(150, 100, 9, ['#a8a0ff', '#5a4ac8', '#1a1460'], { f: M.wet(2) })}
      ${pill(150, 182, 'Sound-map: the sea floor round the city revealed')}${badge('IN THE GAME · UNDER THE ICE')}`, { bloom: 0.45, vig: 0.3, grain: 0.03 });
  },
  th_bio_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a2450'], [1, '#020a1a']], 0, 0, 0, 200)}"/>${rays(150, -20, 6, 220, '#6aa0e8', 0.12, 0.8)}
      ${terrain('M0 176 Q150 170 300 176 L300 200 L0 200Z', ['#0a1018', '#1a2430', '#2a3644'], { seed: 7, ra: 0.5 })}
      ${[[90, 176], [130, 178], [200, 176]].map(([x, y], k) => web(x, y, -1.57, 50 - k * 6, 4, 11 + k, ['#ff8a9a', '#ffb07a', '#c88aff'][k], 1.6)).join('')}
      <path d="M220 120 Q236 96 252 120 L248 150 L224 150Z" fill="${lgu([[0, '#ffd0c0'], [1, '#c8503a']], 220, 96, 252, 150)}" filter="${M.wet(4)}"/><path d="M236 150 L236 176" stroke="#c8503a" stroke-width="3"/>
      ${tThal(150, 100, 1.5, 5)}${cap('Tools grown, not forged: coral grown to the shape they need')}`, { bloom: 0.5, vig: 0.45 });
  },
  th_bio_game() {
    return P(() => `${tG('deep', 109, { tp: ['#ffffff', '#8a9aa8', '#4a5a68'] })}<rect width="300" height="200" fill="#020a18" opacity="0.4"/>
      ${rep(9, k => { const x = 110 + (k % 3) * 40, y = 70 + Math.floor(k / 3) * 30; return `${ao(x, y, 10)}${web(x, y, k, 12, 3, k + 2, ['#ff8a9a', '#ffb07a', '#c88aff'][k % 3], 1)}`; })}
      ${call(150, 70, 150, 34, 'coral workshop (Thalassi)')}${pill(150, 182, 'Grown, not built: no stone or iron')}${badge('IN THE GAME · UNDER THE ICE')}`, { bloom: 0.4, vig: 0.3, grain: 0.03 });
  },
  th_math_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#06183a'], [1, '#02060e']], 0, 0, 0, 200)}"/>
      ${rep(6, k => `<polygon points="${rep(6 + k, j => { const a = j / (6 + k) * 6.283; return `${f1(150 + Math.cos(a) * (14 + k * 12))},${f1(96 + Math.sin(a) * (14 + k * 12))} `; })}" fill="none" stroke="${k % 2 ? '#ffd060' : '#9fe8ff'}" stroke-width="0.8" opacity="0.8" filter="${glowF(1, 2)}"/>`)}
      ${rep(24, k => { const a = k / 24 * 6.283; return `<line x1="150" y1="96" x2="${f1(150 + Math.cos(a) * 90)}" y2="${f1(96 + Math.sin(a) * 90)}" stroke="#7fd8ff" stroke-width="0.3" opacity="0.5"/>`; })}
      ${tThal(150, 96, 0.9, 6)}${cap('Echo mathematics: patterns of standing sound')}`, { bloom: 0.6, vig: 0.45 });
  },
  th_math_game() {
    return P(() => `${tG('deep', 111, { tp: ['#ffffff', '#8a9aa8', '#4a5a68'] })}<rect width="300" height="200" fill="#020a18" opacity="0.45"/>
      ${ao(150, 100, 18)}${dome(150, 100, 16, ['#e8e0ff', '#6a5ac8', '#1a1460'], { f: M.wet(3) })}${ringsOut(150, 100, 20, 3, 10, '#ffd060', 0.5, 0.8)}
      ${pill(150, 150, 'Thalassi mathematicians · their research +40%')}${call(150, 84, 150, 40, 'echo spire')}${badge('IN THE GAME · UNDER THE ICE')}`, { bloom: 0.45, vig: 0.3, grain: 0.03 });
  },
  th_ships_at() {
    return P(() => `${tSky(['#02040c', '#0a1430', '#1a3a6a'], 200)}${stars(70, 11, { h: 140 })}
      ${terrain('M0 170 Q150 160 300 170 L300 200 L0 200Z', ['#a8c6d8', '#c8def0', '#e8f4ff'], { seed: 4, ra: 0.5 })}
      ${tBeam(150, 168, 150, 120, '#9fe0ff', 2)}
      <ellipse cx="150" cy="80" rx="40" ry="34" fill="${rgu([[0, '#7fd8ff', 0.4], [0.8, '#2a6ab8', 0.5], [1, '#e8f6ff', 0.7]], 140, 70, 44)}" stroke="#bfe6ff" stroke-width="1"/>
      ${tThal(150, 76, 0.9, 7)}${rep(6, k => `<circle cx="${130 + k * 8}" cy="${100 + (k % 2) * 4}" r="1" fill="#ffd060"/>`)}
      <rect x="140" y="112" width="20" height="10" rx="2" fill="#8f98a2" filter="${M.metal(4)}"/>${cap('An ocean-ship: a piece of their sea, flying')}`, { bloom: 0.6, vig: 0.4 });
  },
  th_ships_game() {
    return P(() => `${space(113, { nebA: 0.15 })}${planet(90, 150, 80, { pal: PL.ice, atmo: '#bfe6ff', seed: 5, f: 30 })}
      <ellipse cx="210" cy="60" rx="9" ry="8" fill="#7fd8ff" opacity="0.6" stroke="#e8f6ff" stroke-width="0.8"/><path d="M200 66 L184 82" stroke="#9fe0ff" stroke-width="1.4" filter="${glowF(1.5, 2)}"/>
      ${tMapLabel(212, 46, 'Thalassi ocean-ship · leaving the ice moon', '#bfe6ff')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  // ------------------------------------------------ Skaari ------------------------------------------------
  sk_steel_at() {
    return P(() => `${tSky(['#2a3040', '#5a6270', '#a8b2c0'], 130)}${tHills(110, 40, ['#5a6270', '#8a929e', '#dfe6ec', '#ffffff'], 7, { n: 6, haze: '#a8b2c0', ha: 0.3 })}
      ${terrain('M0 160 Q150 152 300 158 L300 200 L0 200Z', ['#9aa6b2', '#c8d2dc', '#e8eef4', '#ffffff'], { seed: 3, ra: 0.6 })}
      <path d="M122 170 L124 124 L176 124 L178 170Z" fill="#3a3030" filter="${M.rock(2)}"/><path d="M136 170 L136 146 Q150 134 164 146 L164 170Z" fill="#ff8a2a" filter="${glowF(2, 1.6)}"/>${glow(150, 156, 34, '#ff8a2a', 0.7)}<rect x="160" y="100" width="10" height="26" fill="#2a2424"/>${tSteam(165, 100, 40, 3, '#c8c8c8', 0.5)}
      <path d="M180 140 L262 118" stroke="#5a7ab8" stroke-width="3.2" stroke-linecap="round"/><path d="M180 140 L262 118" stroke="#bfe6ff" stroke-width="0.6"/><rect x="172" y="137" width="10" height="7" rx="1" fill="#8a6a2a"/>
      ${tSkaari(90, 182, 66, 1, 4)}${motes(30, 7, '#ffffff', [0, 0, 300, 160], 0.8)}${cap('Blued steel from the mountain forges')}`, { bloom: 0.5, vig: 0.4 });
  },
  sk_steel_game() {
    return P(() => `${tG('snow', 115)}
      ${box(120, 84, 40, 30, 10, '#3a3030', '#1a1414', { f: vol(3) })}${glow(140, 99, 12, '#ff8a2a', 0.8)}${spireShd(160, 86, 2, 20)}<rect x="156" y="70" width="4" height="16" fill="#2a2424"/>
      ${tTroops(220, 130, '120', '#5a7ab8')}
      ${call(140, 84, 140, 40, 'Skaari forge')}${call(220, 122, 200, 80, 'blued-steel armour · tougher troops')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  sk_corvette_at() {
    return P(() => `${space(117, { neb: '#6a2a1a' })}
      <g transform="translate(150 100) rotate(-8)">
        <path d="M-60 -6 L30 -10 L70 0 L30 10 L-60 6Z" fill="${lgu([[0, '#6a8ac8'], [0.5, '#2a3a6a'], [1, '#0e1430']], 0, -10, 0, 10)}" filter="${M.metal(5)}"/>
        <path d="M-40 -6 L-56 -22 L-30 -8Z M-40 6 L-56 22 L-30 8Z" fill="#c8902a" filter="${M.metal(6)}"/>
        <line x1="10" y1="0" x2="100" y2="0" stroke="#7fd8ff" stroke-width="0.6" stroke-dasharray="4 3"/>
        ${rep(3, k => `<path d="M-60 ${-4 + k * 4} L${-100 - k * 6} ${-4 + k * 4}" stroke="#ff9a5a" stroke-width="3" filter="${glowF(2, 2)}"/>`)}
        <path d="M20 -2 L60 -1 L60 1 L20 2Z" fill="#e8302a"/>
      </g>`, { bloom: 0.55 });
  },
  sk_corvette_game() {
    return P(() => `${space(119, { nebA: 0.15 })}${tLimb(170, PL.earth, '#7fbfff', 12, { clouds: 0.5 })}
      <path d="M30 100 Q150 70 270 100" stroke="#f2c14e" stroke-width="0.8" stroke-dasharray="3 3" fill="none"/>
      <rect x="140" y="78" width="10" height="4" fill="#c8a24a"/>${glow(145, 80, 8, '#ff6a2a', 0.8)}
      ${[[110, 60], [170, 54], [190, 70]].map(([x, y]) => `<path d="M${x} ${y} l10 3 l-10 3z" fill="#5a7ab8"/><path d="M${x} ${y + 3} L${x - 10} ${y + 3}" stroke="#ff9a5a" stroke-width="1.4"/>`).join('')}
      ${tMapLabel(150, 40, 'Skaari raiders on your trade route!', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  sk_pods_at() {
    return P(() => `${space(121)}
      <path d="M140 200 L140 60 Q200 40 300 60 L300 200Z" fill="${lgu([[0, '#c8ccd2'], [1, '#5a626c']], 140, 0, 300, 0)}" filter="${M.metal(4)}"/>
      ${rep(5, k => `<rect x="${170 + k * 24}" y="80" width="12" height="6" fill="#ffd88a"/>`)}
      <g transform="translate(150 120) rotate(-20)"><path d="M-40 -8 L0 -6 L10 0 L0 6 L-40 8Z" fill="#2a3a6a" filter="${M.metal(5)}"/><path d="M-40 -4 L-70 0 L-40 4Z" fill="#ff9a5a" filter="${glowF(2, 2)}"/></g>
      ${glow(158, 116, 20, '#ffb050', 0.8)}${rep(12, k => { seedAt(k); return `<rect x="${f1(150 + rr(0, 30))}" y="${f1(100 + rr(0, 30))}" width="2" height="2" fill="#c8ccd2"/>`; })}
      ${cap('A boarding pod punches into a station')}`, { bloom: 0.55 });
  },
  sk_pods_game() {
    return P(() => `${space(123, { nebA: 0.15 })}${tLimb(176, PL.earth, '#7fbfff', 13, { clouds: 0.5 })}
      ${tStation(150, 84, 26)}<path d="M60 40 L132 78" stroke="#ff9a5a" stroke-width="1" stroke-dasharray="2 2"/><path d="M60 40 l6 1 l-2 5z" fill="#2a3a6a"/>${glow(132, 80, 8, '#ff6a2a', 0.9)}
      ${tMapLabel(150, 126, 'Your station is being boarded · defend it!', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  // ------------------------------------------------ Arbiters ------------------------------------------------
  ar_cage_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a0e14'], [1, '#1a2028']], 0, 0, 0, 200)}"/>
      ${rep(6, k => `<ellipse cx="150" cy="92" rx="56" ry="${f1(56 * Math.abs(Math.cos(k * 0.52)))}" fill="none" stroke="#7fc8ff" stroke-width="1" opacity="0.8" transform="rotate(${k * 30} 150 92)" filter="${glowF(1.2, 1.6)}"/>`)}
      ${glow(150, 92, 30, '#ffd8a0', 0.7)}<circle cx="150" cy="92" r="8" fill="#000"/><circle cx="150" cy="92" r="10" fill="none" stroke="#fff0d0" stroke-width="2" filter="${glowF(2, 2)}"/>
      <rect x="100" y="160" width="100" height="10" fill="#3a3e46" filter="${M.metal(3)}"/>${tArb(60, 186, 90, 1)}${tArb(246, 186, 84, -1)}
      ${cap('A force cage holding what nothing else could')}`, { bloom: 0.6, vig: 0.45 });
  },
  ar_cage_game() {
    return P(() => `${tG('metal', 125)}
      ${ao(150, 100, 30)}<circle cx="150" cy="100" r="28" fill="#2a2e36" filter="${M.metal(4)}"/>${ringsOut(150, 100, 12, 3, 5, '#7fc8ff', 0.8, 1)}<circle cx="150" cy="100" r="5" fill="#000"/>
      ${call(150, 72, 150, 34, 'Arbiter force cage')}${pill(150, 160, 'Untouchable: no weapon of yours can harm it')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  ar_beam_at() {
    return P(() => `${tSky(['#0a0a14', '#2a2a3a', '#5a4a4a'], 140)}
      ${terrain('M0 150 Q150 142 300 148 L300 200 L0 200Z', ['#1a1410', '#2a2018', '#3a2e22'], { seed: 5, ra: 0.5 })}
      ${tDread(150, 26, 0.9, 6)}${tBeam(206, 30, 160, 166, '#5aff9a', 3)}
      ${crackGlow('M100 168 Q140 160 170 166 Q210 172 250 164', '#ff6a1a', '#ffe0a0', 2.2)}${glow(160, 166, 26, '#5aff9a', 0.6)}
      ${cap('The green beam, and the scar it leaves glowing like lava')}`, { bloom: 0.6, vig: 0.45 });
  },
  ar_beam_game() {
    return P(() => `${tG('grass', 127)}
      ${crackGlow('M20 60 Q90 90 150 100 Q220 112 290 150', '#ff6a1a', '#ffe0a0', 2.4)}${glow(150, 100, 20, '#5aff9a', 0.5)}
      ${tTown(90, 140, 15, { col: '#4a6ab8' })}
      ${pill(150, 182, 'Arbiter beam scar · nothing can be built here for 10 min')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  ar_dread_at() {
    return P(() => `${space(129, { neb: '#1a3a2a' })}${tLimb(160, PL.earth, '#7fbfff', 14, { clouds: 0.5, night: '#ffcf7a' })}
      ${tDread(150, 80, 1.8, -6)}`, { bloom: 0.55 });
  },
  ar_dread_game() {
    return P(() => `${space(131, { nebA: 0.15 })}${tLimb(176, PL.earth, '#7fbfff', 15, { clouds: 0.5 })}
      ${tDread(150, 70, 0.7, 10)}
      <circle cx="150" cy="70" r="50" fill="none" stroke="#5aff9a" stroke-width="0.6" stroke-dasharray="2 3"/>
      ${tMapLabel(150, 132, 'Arbiter dreadnought in orbit · judgement pending', '#7aff9a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  ar_stellar_at() {
    return P(() => `${space(133, { neb: '#2a4a6a' })}${tStarFace(150, 100, 46, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(3, k => `<ellipse cx="150" cy="100" rx="${80 + k * 16}" ry="${18 + k * 4}" fill="none" stroke="#9aa3ad" stroke-width="${3 - k * 0.6}" transform="rotate(${-10 + k * 12} 150 100)" filter="${M.metal(k)}"/>`)}
      <path d="M150 54 Q156 20 150 0" stroke="#bfe6ff" stroke-width="6" fill="none" opacity="0.6" filter="${glowF(3, 2)}"/>${cap('Star lifting: drawing matter from a star by its magnetic field')}`, { bloom: 0.6 });
  },
  ar_stellar_game() {
    return P(() => tStarMap(135, `
      <circle cx="150" cy="100" r="5" fill="#bfe0ff"/>${ringsOut(150, 100, 9, 3, 5, '#7aff9a', 0.7, 0.8)}
      ${tMapLabel(150, 128, 'Arbiter star works · do not approach', '#7aff9a')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  // ------------------------------------------------ Remnant ------------------------------------------------
  re_copy_at() {
    return P(() => `${space(137)}
      <path d="M40 200 Q60 120 150 130 Q240 140 270 200Z" fill="${lgu([[0, '#4a4440'], [1, '#14100e']], 0, 120, 0, 200)}" filter="${M.rock(6)}"/>
      ${probe(110, 126, 1.3, 4)}${probe(200, 132, 0.7, 5, { shadow: false })}
      <path d="M190 134 L210 134 L206 124 L194 124Z" fill="#2a2a32" opacity="0.6"/>${rep(8, k => `<line x1="${170 + k * 4}" y1="110" x2="200" y2="128" stroke="#ff3a3a" stroke-width="0.3" opacity="0.7"/>`)}
      ${cap('A probe building its copy from asteroid rock')}`, { bloom: 0.5, vig: 0.4 });
  },
  re_copy_game() {
    return P(() => `${space(139, { nebA: 0.15 })}
      ${rep(22, k => { seedAt(k + 9); const x = rr(20, 280), y = rr(80, 140) + Math.sin(x / 40) * 10; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr(2, 6))}" fill="#4a4440"/>`; })}
      ${rep(9, k => { seedAt(k + 50); const x = rr(40, 260), y = rr(90, 130); return `${glow(x, y, 5, '#ff2a2a', 0.8)}<circle cx="${f1(x)}" cy="${f1(y)}" r="1.4" fill="#ff6a6a"/>`; })}
      ${tMapLabel(150, 168, 'Remnant probes · 9 → 18 in 10 min', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  re_code_at() {
    return P(() => `<rect width="300" height="200" fill="#04060c"/>
      ${rep(8, k => `<rect x="${20 + k * 34}" y="40" width="26" height="120" fill="#141a24" stroke="#2a3444"/>${rep(10, j => `<rect x="${24 + k * 34}" y="${46 + j * 11}" width="18" height="3" fill="${(k + j) % 4 === 0 ? '#ff3a3a' : '#3a8ad8'}" opacity="0.9"/>`)}`)}
      ${rep(10, k => { seedAt(k + 13); return `<text x="${f1(rr(10, 280))}" y="${f1(rr(30, 190))}" fill="#ff4a4a" font-size="7" font-family="monospace" opacity="0.8">${['0x7F3A', 'OVERRIDE', '∴∵∴', 'SELF+1', 'OBEY'][k % 5]}</text>`; })}
      ${glow(150, 100, 80, '#ff2a2a', 0.3)}${cap('Remnant code talking its way into your computers')}`, { bloom: 0.55, vig: 0.45 });
  },
  re_code_game() {
    return P(() => `${tG('grass', 141)}
      ${box(120, 80, 40, 34, 10, '#1a1e2a', '#0a0c12', { f: vol(3) })}${rep(12, k => `<rect x="${124 + (k % 4) * 9}" y="${84 + Math.floor(k / 4) * 10}" width="5" height="5" fill="${k % 3 ? '#ff3a3a' : '#7fd8ff'}"/>`)}${glow(140, 97, 26, '#ff2a2a', 0.5)}
      ${pill(140, 140, 'C.A.I.S. infiltrated · 30% of its power lost')}${call(140, 80, 140, 40, 'your data center')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  re_hive_at() {
    return P(() => `${space(143)}
      ${rep(30, k => { seedAt(k + 30); const x = rr(0, 300), y = 110 + Math.sin(x / 50) * 20 + rr(-14, 14); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr(2, 8))}" fill="#3a3430" filter="${M.rock(k)}"/>`; })}
      <path d="M110 120 Q150 70 190 120 Q150 140 110 120Z" fill="#14141a" filter="${M.metal(3)}"/>${rep(12, k => `${glow(118 + k * 6, 112 - Math.sin(k / 3) * 12, 4, '#ff2a2a', 0.9)}`)}
      ${probe(70, 70, 0.5, 8, { shadow: false })}${probe(230, 60, 0.5, 9, { shadow: false })}${cap('A Remnant hive eating an asteroid belt')}`, { bloom: 0.55 });
  },
  re_hive_game() {
    return P(() => tStarMap(145, `
      ${[[60, 60], [120, 150], [200, 90], [250, 160]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="4" fill="none" stroke="#ff3a3a" stroke-width="1" opacity="0.9"/><circle cx="${x}" cy="${y}" r="1.6" fill="#ffd27a"/>`).join('')}
      <path d="M60 60 L200 90 L120 150 L250 160" stroke="#ff3a3a" stroke-width="0.5" stroke-dasharray="1 3" fill="none"/>
      ${tMapLabel(150, 40, 'Remnant hives spreading · 4 systems', '#ff8a7a')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  // ------------------------------------------------ Choir ------------------------------------------------
  ch_song_at() {
    return P(() => `${space(147, { neb: '#2a4a9a' })}${tStarFace(-20, 100, 120, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(5, k => helix(40 + k * 6, 40 + k * 26, 90 + k * 4, 50 + k * 26, 8, 4, ['#ffe8c0', '#bfe6ff', '#ffd0ff'][k % 3], 1))}
      ${rep(6, k => `<path d="M${120 + k * 26} 40 Q${130 + k * 26} 100 ${120 + k * 26} 160" stroke="#9fe8ff" stroke-width="0.8" fill="none" opacity="${0.8 - k * 0.12}"/>`)}
      ${cap('The Choir sings in radio across its star system')}`, { bloom: 0.6 });
  },
  ch_song_game() {
    return P(() => tStarMap(149, `
      <circle cx="120" cy="100" r="5" fill="#bfe0ff"/>${ringsOut(120, 100, 10, 6, 14, '#9fe8ff', 0.5, 0.7)}
      ${tMapLabel(120, 128, 'The Choir is singing · tap to listen (translation needs Radio)', '#bfe6ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  ch_field_at() {
    return P(() => `${space(151)}${tStarFace(150, 230, 150, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(7, k => `<path d="M${60 + k * 26} 100 C${50 + k * 26} 20 ${110 + k * 26} 20 ${100 + k * 26} 96" stroke="${k % 2 ? '#ffe8c0' : '#bfe6ff'}" stroke-width="${2 + (k % 3)}" fill="none" filter="${glowF(2, 2)}" opacity="0.85"/>`)}
      ${cap('Magnetic loops braided by the Choir')}`, { bloom: 0.6 });
  },
  ch_field_game() {
    return P(() => `${space(153, { nebA: 0.2 })}${tStarFace(150, 100, 30, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(6, k => `<path d="M${f1(150 + Math.cos(k) * 28)} ${f1(100 + Math.sin(k) * 28)} Q${f1(150 + Math.cos(k + 0.3) * 60)} ${f1(100 + Math.sin(k + 0.3) * 60)} ${f1(150 + Math.cos(k + 0.6) * 28)} ${f1(100 + Math.sin(k + 0.6) * 28)}" stroke="#ffe8c0" stroke-width="1" fill="none" filter="${glowF(1, 2)}"/>`)}
      ${tMapLabel(150, 170, "The Choir's star · its fields shield the system", '#bfe6ff')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  ch_flare_at() {
    return P(() => `${space(155)}${tStarFace(-30, 100, 110, ['#ffffff', '#ffe8c0', '#ff8a3a'])}
      <path d="M70 90 Q160 60 250 96" stroke="#ffe8c0" stroke-width="22" fill="none" opacity="0.35" filter="${blU(6)}"/><path d="M70 90 Q160 60 250 96" stroke="#fff" stroke-width="4" fill="none" filter="${glowF(3, 2)}"/>
      ${planet(262, 100, 18, { pal: PL.earth, atmo: '#7fbfff', seed: 3, f: 30 })}${glow(250, 96, 20, '#fff4c0', 0.9)}${cap('A flare thrown on purpose at a world')}`, { bloom: 0.65 });
  },
  ch_flare_game() {
    return P(() => `${tG('grass', 157)}<rect width="300" height="200" fill="#fff4c0" opacity="0.35"/>${tTown(150, 100, 17)}
      ${rep(6, k => `<line x1="${40 + k * 44}" y1="0" x2="${10 + k * 44}" y2="200" stroke="#fff8e0" stroke-width="1" opacity="0.5"/>`)}
      ${pill(150, 150, 'Solar flare! Electronics down for 2 min · stay under cover')}${badge(IN)}`, { bloom: 0.5, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Archive ------------------------------------------------
  ax_shells_at() {
    return P(() => `${space(159)}
      ${rep(4, k => `<circle cx="150" cy="100" r="${30 + k * 18}" fill="none" stroke="${['#4a4a5a', '#3a3a48', '#2a2a36', '#1a1a24'][k]}" stroke-width="12" filter="${M.metal(k)}"/>${rep(16, j => { const a = j / 16 * 6.283 + k; return `<rect x="${f1(150 + Math.cos(a) * (30 + k * 18) - 1.5)}" y="${f1(100 + Math.sin(a) * (30 + k * 18) - 1.5)}" width="3" height="3" fill="#7fd8ff" opacity="0.8"/>`; })}`)}
      ${glow(150, 100, 26, '#ffd27a', 0.6)}${cap('Shells of thinking machines round a dimmed star')}`, { bloom: 0.55 });
  },
  ax_shells_game() {
    return P(() => tStarMap(161, `
      <circle cx="160" cy="96" r="5" fill="#3a3a48" stroke="#7fd8ff" stroke-width="0.8"/>${glow(160, 96, 10, '#7fd8ff', 0.4)}
      ${tMapLabel(160, 120, 'The Archive · a dimmed star (infrared only)', '#9fe8ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  ax_sims_at() {
    return P(() => `<rect width="300" height="200" fill="#02040c"/>
      ${rep(12, k => `<line x1="${k * 25}" y1="0" x2="${k * 25}" y2="200" stroke="#1a3a5a" stroke-width="0.5"/><line x1="0" y1="${k * 18}" x2="300" y2="${k * 18}" stroke="#1a3a5a" stroke-width="0.5"/>`)}
      ${[[80, 80, 24], [170, 110, 34], [240, 60, 16]].map(([x, y, r], k) => `${planet(x, y, r, { pal: [PL.earth, PL.ocean, PL.green][k], atmo: '#7fbfff', seed: k + 2, f: 30 })}<rect x="${x - r - 4}" y="${y - r - 4}" width="${2 * r + 8}" height="${2 * r + 8}" fill="none" stroke="#7fd8ff" stroke-width="0.6"/>`).join('')}
      ${cap('Simulated worlds where an extinct people still lives')}`, { bloom: 0.55, vig: 0.4 });
  },
  ax_sims_game() {
    return P(() => `${space(163, { nebA: 0.2 })}<circle cx="150" cy="100" r="60" fill="#2a2a36" filter="${M.metal(5)}"/>
      ${rep(10, k => { const a = k * 0.628; return `<rect x="${f1(150 + Math.cos(a) * 44 - 5)}" y="${f1(100 + Math.sin(a) * 44 - 4)}" width="10" height="8" fill="${['#5a9a4a', '#2b6aa0', '#c8a87a'][k % 3]}" stroke="#7fd8ff" stroke-width="0.5"/>`; })}
      ${tMapLabel(150, 180, 'Archive shell · 4 billion minds living in it', '#9fe8ff')}${badge(SPACEV)}`, { bloom: 0.45 });
  },
  ax_predict_at() {
    return P(() => `<rect width="300" height="200" fill="#02040c"/>
      ${rep(5, k => { let d = `M20 100`; let y = 100; for (let x = 50; x <= 290; x += 30) { seedAt(k * 31 + x); y += rr(-20, 20); d += ` L${x} ${f1(y)}`; } return `<path d="${d}" stroke="${k === 2 ? '#ffd060' : '#7fd8ff'}" stroke-width="${k === 2 ? 2 : 0.8}" fill="none" opacity="${k === 2 ? 1 : 0.5}" filter="${glowF(1, 2)}"/>`; })}
      ${glow(20, 100, 20, '#ffffff', 0.8)}${cap('Prediction: the likeliest future, picked out of many')}`, { bloom: 0.6 });
  },
  ax_predict_game() {
    return P(() => tStarMap(165, `
      <circle cx="70" cy="140" r="4" fill="#ffd27a"/>${tMapLabel(70, 156, 'You', '#f2c14e')}
      <path d="M220 50 Q160 80 76 136" stroke="#ff8a7a" stroke-width="1" stroke-dasharray="2 3" fill="none"/><path d="M226 46 l-8 1 l3 6z" fill="#ff8a7a"/>
      ${tMapLabel(170, 70, 'Archive warning: Skaari raid in 6 min', '#ff8a7a')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  ax_gift_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#02040c'], [1, '#0a1428']], 0, 0, 0, 200)}"/>
      ${rep(3, k => `<ellipse cx="110" cy="96" rx="${30 + k * 12}" ry="${10 + k * 4}" fill="none" stroke="#9fe8ff" stroke-width="0.8" opacity="0.7" transform="rotate(${k * 40} 110 96)" filter="${glowF(1, 2)}"/>`)}
      <path d="M100 60 Q110 46 120 60 Q124 90 116 130 L104 130 Q96 90 100 60Z" fill="#dff6ff" opacity="0.8" filter="${glowF(3, 1.6)}"/>
      ${glow(160, 100, 16, '#ffd060', 0.9)}<rect x="154" y="94" width="12" height="12" fill="#fff4c0" transform="rotate(20 160 100)"/>
      ${tFig(220, 182, 64, { suit: '#c8d2dc', face: 1, helmet: true })}${cap('The Archive hands over a whole technology at once')}`, { bloom: 0.65, vig: 0.4 });
  },
  ax_gift_game() {
    return P(() => `${tG('grass', 167)}${tTown(150, 110, 19)}${tBeam(150, 0, 150, 104, '#9fe8ff', 2)}${glow(150, 104, 20, '#dff6ff', 0.7)}
      ${pill(150, 160, 'The Archive gave you Fusion Power')}${badge(IN)}`, { bloom: 0.5, vig: 0.25, grain: 0.03 });
  },
});
