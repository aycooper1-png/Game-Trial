// Technology pictures, part 1: travel between the stars.
'use strict';
// the galaxy map as the game shows it (dark, stars as coloured dots, faint names)
function tStarMap(sd, extra = '') {
  seedAt(sd); const cols = ['#ffd27a', '#ffe9c9', '#ff9a7a', '#cfe0ff', '#ffffff', '#ffb26a'];
  let s = `<rect width="300" height="200" fill="#04060c"/><rect width="300" height="200" fill="#fff" filter="${cloud('#3a4f9a', { f: 0.012, seed: sd, k: 2.2, mid: 0.6 })}" opacity="0.4"/>`;
  for (let k = 0; k < 140; k++) { const x = rr(0, 300), y = rr(0, 200), r = Math.pow(rnd(), 2.5) * 1.8 + 0.4, c = cols[Math.floor(rnd() * cols.length)]; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" opacity="0.9"/>${r > 1.3 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 3)}" fill="${c}" opacity="0.15"/>` : ''}`; }
  const names = ['Thaqua', 'Beltorus', 'Norampea', 'Serileia', 'Vyvypeia', 'Kelseipeus'];
  seedAt(sd + 3); s += rep(5, k => `<text x="${f1(rr(20, 280))}" y="${f1(rr(20, 190))}" fill="#b9c6da" opacity="0.45" font-size="5.5" font-family="sans-serif">${names[k]}</text>`);
  return s + extra;
}
const tMapLabel = (x, y, t, col = '#9fe6b5') => `<rect x="${f1(x - t.length * 2.3 - 4)}" y="${y - 7}" width="${f1(t.length * 4.6 + 8)}" height="10" rx="5" fill="rgba(8,12,20,0.85)"/><text x="${x}" y="${y}" fill="${col}" font-size="7" font-family="sans-serif" text-anchor="middle" font-weight="700">${t}</text>`;
// a long starship seen from the side: hull, a ring round its middle, engines
function tStarship(x, y, s, o = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-40 -3 L30 -4 Q44 -3 48 0 Q44 3 30 4 L-40 3 Z" fill="#e8ecf0" filter="${M.metal(3)}"/>
    <rect x="-46" y="-6" width="8" height="12" rx="2" fill="#8f98a2" filter="${M.metal(4)}"/>
    <ellipse cx="-4" cy="0" rx="4" ry="15" fill="none" stroke="#c8ccd2" stroke-width="2.4"/><ellipse cx="-4" cy="0" rx="4" ry="15" fill="none" stroke="#7fd8ff" stroke-width="0.8" filter="${glowF(1.2, 1.6)}"/>
    ${rep(6, k => `<rect x="${-30 + k * 9}" y="-1.2" width="3" height="1.2" fill="#ffd88a"/>`)}
    ${o.engine === false ? '' : `<path d="M-46 -3 L-62 0 L-46 3Z" fill="#9fe0ff" filter="${glowF(2, 2)}"/>`}
  </g>`;
}
Object.assign(TPIC, {
  alcubierre_space() {
    return P(() => {
      const bub = 'M60 100 Q150 40 240 100 Q150 160 60 100Z';
      const id = uid('c'); def(`<clipPath id="${id}"><path d="${bub}"/></clipPath>`);
      seedAt(8);
      const streaks = rep(70, () => { const x = rr(70, 230), y = rr(62, 138), l = rr(6, 22); return `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + l)}" y2="${f1(y)}" stroke="#cfe6ff" stroke-width="${rr(0.3, 0.9).toFixed(2)}" opacity="${rr(0.4, 0.9).toFixed(2)}"/>`; });
      return `${space(12, { nebA: 0.3 })}
        ${tSun(28, 168, 3.5, '#fff6d8', '#ffd27a', 0.6)}<path d="M32 165 Q80 140 110 118" stroke="#f2c14e" stroke-width="0.8" stroke-dasharray="2 3" fill="none" opacity="0.6"/>
        <path d="${bub}" fill="#081428" opacity="0.6"/>
        <g clip-path="url(#${id})">${streaks}<rect width="300" height="200" fill="#fff" filter="${cloud('#3a7fd8', { f: [0.01, 0.06], seed: 4, k: 2.5, mid: 0.6 })}" opacity="0.5"/></g>
        <path d="${bub}" fill="none" stroke="#8ec5ff" stroke-width="2.5" opacity="0.5" filter="${bl(2)}"/><path d="${bub}" fill="none" stroke="#dff2ff" stroke-width="0.6" opacity="0.8"/>
        ${tStarship(150, 100, 1.05)}`;
    }, { bloom: 0.6 });
  },
  alcubierre_map() {
    return P(() => tStarMap(21, `
      <circle cx="70" cy="140" r="58" fill="none" stroke="#7fe0a0" stroke-width="0.7" stroke-dasharray="3 3" opacity="0.6"/>
      ${tMapLabel(70, 194, 'one jump: 100 light years', '#7fe0a0')}
      <circle cx="70" cy="140" r="5" fill="none" stroke="#7fe0a0" stroke-width="1.4"/><circle cx="70" cy="140" r="1.6" fill="#ffd27a"/>
      ${tMapLabel(70, 158, 'The Sun · you are here')}
      <path d="M74 136 Q140 80 228 58" stroke="#f2c14e" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>
      <circle cx="232" cy="56" r="3.5" fill="#ffe08a"/><circle cx="232" cy="56" r="9" fill="#ffe08a" opacity="0.2"/>${tMapLabel(232, 44, 'Lorumia', '#f2c14e')}
      <g transform="translate(150 92) rotate(-28)"><path d="M-7 -2.5 L6 -2.5 Q9 0 6 2.5 L-7 2.5Z" fill="#e8ecf0"/><path d="M-7 -1.5 L-11 0 L-7 1.5Z" fill="#9fe0ff"/></g>
      ${tMapLabel(150, 80, 'Starship · 3 min', '#ffffff')}
      ${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  lightsail_ground() {
    return P(() => {
      seedAt(31);
      let field = '';
      for (let row = 0; row < 9; row++) { const y = 150 + row * row * 0.9 + row * 3, n = 14 + row * 5, sc = 0.4 + row * 0.12; for (let k = 0; k < n; k++) { const x = 150 + (k - n / 2 + 0.5) * (300 / n) * (0.7 + row * 0.06); field += `<rect x="${f1(x - sc)}" y="${f1(y - sc * 3)}" width="${f1(sc * 2)}" height="${f1(sc * 3)}" fill="#3a4250"/><circle cx="${f1(x)}" cy="${f1(y - sc * 3)}" r="${f1(sc * 1.2)}" fill="#7fc8ff" filter="${glowF(1, 1.5)}" opacity="0.9"/>`; } }
      return `${tSky(['#02030a', '#0a1028', '#1a2244'], 150)}${stars(160, 3, { h: 140 })}
        ${tHills(148, 10, ['#0a0c14', '#141824', '#1c2230'], 7)}
        <rect x="0" y="146" width="300" height="54" fill="${lgu([[0, '#141824'], [1, '#05060a']], 0, 146, 0, 200)}"/>
        ${field}
        ${tBeam(150, 150, 150, 0, '#c8a8ff', 3)}${glow(150, 150, 40, '#b08aff', 0.7)}
        ${tBubble(150, 156, 11, { tint: '#d8c8ff', lit: '#c8a8ff' })}`;
    }, { bloom: 0.7 });
  },
  lightsail_game() {
    return P(() => {
      seedAt(5);
      let em = ''; for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 9; gx++) { const x = 150 + gx * 9, y = 50 + gy * 9; if (Math.hypot(x - 186, y - 77) < 12) continue; em += `${ao(x, y, 2.4, 2.4, 0.3)}${dome(x, y, 2.4, ['#e8f6ff', '#5ab0f0', '#16406a'], { shine: false })}${glow(x, y, 5, '#7fc8ff', 0.35)}`; }
      return `${tG('grass', 11)}${tRoad('M0 140 Q60 130 100 120 T150 90', 4)}
        ${tTown(70, 130, 3)}${em}
        ${ao(186, 77, 11)}${dome(186, 77, 10, ['#ffffff', '#c8d8f0', '#4a5a7a'], { f: M.metal(2) })}${glow(186, 77, 24, '#c8a8ff', 0.7)}
        <line x1="186" y1="77" x2="160" y2="10" stroke="#e8d8ff" stroke-width="2" opacity="0.7" filter="${glowF(2, 2)}"/>
        ${call(186, 77, 236, 40, 'Laser array')}${call(190, 70, 250, 120, 'lens')}${call(160, 104, 200, 150, 'emitters')}${call(70, 130, 50, 178, 'settlement')}
        ${badge(IN)}`;
    }, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  lightsail_space() {
    return P(() => `${space(44, { neb: '#5a3a8a', nebA: 0.25 })}
      ${glow(250, 70, 140, '#ff9a4a', 0.5)}<circle cx="262" cy="64" r="34" fill="${rgu([[0, '#fff2c8'], [0.5, '#ffb050'], [1, '#d8601a']], 255, 58, 36)}" filter="${glowF(4, 1.5)}"/>
      ${planet(120, 150, 14, { pal: PL.rock, lx: 0.9, ly: -0.4, atmo: '#d8a070' })}${planet(60, 60, 7, { pal: PL.desert, lx: 0.95, ly: 0.1, atmo: '#d8a070' })}
      <line x1="0" y1="140" x2="150" y2="104" stroke="#c8a8ff" stroke-width="5" opacity="0.12" filter="${blU(3)}"/>
      <g transform="translate(160 100) rotate(-30)"><rect x="-7" y="-7" width="14" height="14" fill="${lgu([[0, '#ffffff'], [0.5, '#c8ccd8'], [1, '#ffe8c8']], -7, -7, 7, 7)}" opacity="0.95"/><path d="M-7 -7L7 7M7 -7L-7 7" stroke="#8f98a2" stroke-width="0.3"/><circle r="1" fill="#556070"/></g>
      ${glow(158, 98, 14, '#ffe8c8', 0.5)}`, { bloom: 0.6 });
  },
  pulsar_ground() {
    return P(() => `${tSky(['#01020a', '#08102a', '#16224a'], 150)}${stars(170, 9, { h: 150 })}
      <g transform="translate(70 40) rotate(28)"><path d="M0 0 L120 -6 L120 6Z" fill="#9fd8ff" opacity="0.5" filter="${blU(1.5)}"/><path d="M0 0 L-120 -6 L-120 6Z" fill="#9fd8ff" opacity="0.5" filter="${blU(1.5)}"/></g>${glow(70, 40, 10, '#cfeaff', 1)}<circle cx="70" cy="40" r="1.6" fill="#fff"/>
      ${tHills(150, 12, ['#0c1410', '#16221a', '#1e2c22'], 3)}
      <rect x="0" y="150" width="300" height="50" fill="${lgu([[0, '#16221a'], [1, '#060a08']], 0, 150, 0, 200)}"/>
      ${tTruss(170, 172, 186, 120, 3, '#9aa3ad')}${tTruss(206, 172, 190, 120, 3, '#9aa3ad')}
      <path d="M140 92 Q186 160 246 108 Z" fill="${lgu([[0, '#ffffff'], [0.6, '#c8ccd2'], [1, '#6a7280']], 150, 90, 240, 130)}" filter="${M.metal(6)}"/>
      <path d="M140 92 Q186 160 246 108" fill="none" stroke="#fff" stroke-width="1" opacity="0.6"/>
      <line x1="193" y1="116" x2="186" y2="90" stroke="#c8ccd2" stroke-width="1"/><circle cx="186" cy="89" r="2" fill="#dfe4ea"/>
      ${tBlock(110, 182, 26, 12, ['#c8ccd2', '#6a7280'], '#ffd88a', 4)}`, { bloom: 0.6 });
  },
  pulsar_game() {
    return P(() => `${tG('grass', 17)}${tRoad('M0 160 Q80 150 140 120', 4)}
      ${ringsOut(170, 90, 34, 4, 12, '#9fd8ff', 0.5, 1)}
      ${cast('M140 90 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0', 14, 0.45, 2)}${ao(170, 90, 30, 30, 0.3)}
      <circle cx="170" cy="90" r="30" fill="${rgu([[0, '#ffffff'], [0.7, '#dfe4ea'], [1, '#8f98a2']], 160, 80, 36)}" filter="${M.metal(9)}"/>
      ${rep(6, k => `<line x1="170" y1="90" x2="${f1(170 + Math.cos(k * 1.047) * 30)}" y2="${f1(90 + Math.sin(k * 1.047) * 30)}" stroke="#8f98a2" stroke-width="0.6"/>`)}<circle cx="170" cy="90" r="3" fill="#6a7280"/>
      ${box(120, 120, 16, 12, 6, '#c8ccd2', '#6a7280', { f: vol(3) })}
      ${call(170, 70, 220, 30, 'Pulsar observatory')}${call(196, 100, 250, 140, 'dish')}${call(128, 126, 80, 180, 'control hut')}
      ${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  pulsar_space() {
    return P(() => `${space(61, { neb: '#2a4a8a' })}
      <g transform="translate(200 80) rotate(-35)"><path d="M0 0 L160 -10 L160 10Z" fill="#bfe6ff" opacity="0.55" filter="${blU(2)}"/><path d="M0 0 L-160 -10 L-160 10Z" fill="#bfe6ff" opacity="0.55" filter="${blU(2)}"/>
        <ellipse rx="30" ry="6" fill="${rgu([[0, '#9fd0ff', 0.6], [1, '#9fd0ff', 0]], 0, 0, 30)}" transform="rotate(70)"/></g>
      ${glow(200, 80, 22, '#dff2ff', 1)}<circle cx="200" cy="80" r="2.2" fill="#fff"/>
      <circle cx="40" cy="30" r="1.6" fill="#fff"/>${glow(40, 30, 6, '#cfe6ff', 0.8)}<circle cx="280" cy="180" r="1.4" fill="#fff"/>${glow(280, 180, 6, '#cfe6ff', 0.8)}
      <path d="M70 160 L198 82 M70 160 L40 30 M70 160 L278 179" stroke="#f2c14e" stroke-width="0.6" stroke-dasharray="2 3" opacity="0.8"/>
      ${tStarship(70, 160, 0.35)}`, { bloom: 0.7 });
  },
  wormhole_space() {
    return P(() => {
      const id = uid('c'); def(`<clipPath id="${id}"><circle cx="160" cy="88" r="52"/></clipPath>`);
      return `${space(77)}${tLimb(150, PL.earth, '#7fbfff', 6, { clouds: 0.5, night: '#ffcf7a' })}
        <g clip-path="url(#${id})"><rect x="100" y="30" width="120" height="120" fill="${rgu([[0, '#3a1018'], [1, '#08020a']], 160, 88, 60)}"/>${stars(60, 92)}
          ${glow(200, 60, 40, '#ff6a3a', 0.8)}<circle cx="205" cy="58" r="9" fill="#ff8a4a" filter="${glowF(2, 1.6)}"/>
          ${planet(135, 110, 18, { pal: PL.gas, bands: true, lx: 0.8, ly: -0.6, atmo: '#ffc890' })}<ellipse cx="135" cy="110" rx="32" ry="6" fill="none" stroke="#e8c8a0" stroke-width="2.2" opacity="0.7" transform="rotate(-12 135 110)"/></g>
        <circle cx="160" cy="88" r="52" fill="none" stroke="#7fd8ff" stroke-width="5" opacity="0.6" filter="${bl(3)}"/>
        <circle cx="160" cy="88" r="58" fill="none" stroke="#3a424c" stroke-width="10" filter="${M.metal(7)}"/>
        ${rep(16, k => `<circle cx="${f1(160 + Math.cos(k * 0.3927) * 58)}" cy="${f1(88 + Math.sin(k * 0.3927) * 58)}" r="1.3" fill="#9fe8ff" filter="${glowF(1, 1.8)}"/>`)}
        ${tRocket(120, 120, 22, -0.75)}`;
    }, { bloom: 0.6 });
  },
  wormhole_game() {
    return P(() => `${space(88, { nebA: 0.2, n: 120 })}${planet(80, 100, 56, { pal: PL.earth, clouds: 0.45, seed: 9 })}
      <path d="M150 64 L300 40" stroke="#5af0ff" stroke-width="1.6" stroke-dasharray="5 3"/>
      <circle cx="148" cy="64" r="9" fill="none" stroke="#3a424c" stroke-width="3"/><circle cx="148" cy="64" r="7" fill="#08202a" stroke="#7fe8ff" stroke-width="1" filter="${glowF(1.5, 1.6)}"/>
      ${tRocket(225, 52, 12, -0.16)}
      ${pill(148, 92, 'Wormhole gate · 200 MW')}${pill(240, 30, '→ Lorumia (paired)')}${pill(80, 172, 'Your world')}
      ${badge(SPACEV)}`, { bloom: 0.4, vig: 0.3, grain: 0.02 });
  },
});
