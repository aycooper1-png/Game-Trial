// Ability pictures, part 2: the Choir, the Lumen, the Mycelari and the Remnant (abilities beside their tech trees).
'use strict';
Object.assign(TPIC, {
  // ------------------------------------------------ Choir ------------------------------------------------
  cha_copy_at() {
    return P(() => `${space(301, { neb: '#2a4a9a' })}${tStarFace(150, 260, 160, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${helix(60, 90, 140, 70, 10, 5, '#ffe8c0', 1.4)}${helix(150, 72, 230, 92, 10, 5, '#ffe8c0', 1.4)}${glow(146, 72, 12, '#ffffff', 0.8)}
      ${cap('A strand of living plasma splits and copies itself')}`, { bloom: 0.6 });
  },
  cha_copy_game() {
    return P(() => `${space(303, { nebA: 0.2 })}${tStarFace(150, 100, 34, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(10, k => { const a = k / 10 * 6.283; return helix(150 + Math.cos(a) * 36, 100 + Math.sin(a) * 36, 150 + Math.cos(a) * 52, 100 + Math.sin(a) * 52, 3, 2, '#ffe8c0', 0.8); })}
      ${tMapLabel(150, 176, 'The Choir grows: 10 strands → 14', '#bfe6ff')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  cha_sense_at() {
    return P(() => `${space(305)}${tStarFace(-20, 100, 110, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(6, k => `<path d="M80 ${40 + k * 24} Q180 ${30 + k * 26} 290 ${50 + k * 20}" stroke="#9fe8ff" stroke-width="0.6" fill="none" opacity="0.5"/>`)}
      ${tRocket(220, 100, 30, 0.2)}${glow(220, 100, 18, '#9fe8ff', 0.5)}${cap('Field sense: they feel every ship near their star')}`, { bloom: 0.55 });
  },
  cha_sense_game() {
    return P(() => tStarMap(307, `
      <circle cx="140" cy="100" r="5" fill="#bfe0ff"/><circle cx="140" cy="100" r="54" fill="none" stroke="#9fe8ff" stroke-width="0.8" stroke-dasharray="3 3"/>
      <rect x="182" y="80" width="4" height="4" fill="#fff"/>${tMapLabel(150, 170, 'Entering the Choir\'s field · they know you are here', '#bfe6ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  cha_gift_at() {
    return P(() => `${space(309)}${tStarFace(-30, 100, 110, ['#ffffff', '#ffe8c0', '#ffb040'])}
      <ellipse cx="230" cy="100" rx="50" ry="16" fill="none" stroke="#9aa3ad" stroke-width="0.4" stroke-dasharray="1 3"/>
      ${rep(18, k => { const a = k / 18 * 6.283; return `<rect x="${f1(230 + Math.cos(a) * 50 - 1.5)}" y="${f1(100 + Math.sin(a) * 16 - 1.5)}" width="3" height="3" fill="#fff4c0" filter="${glowF(1, 2)}"/>`; })}
      <path d="M78 100 L180 100" stroke="#fff4c0" stroke-width="10" opacity="0.35" filter="${blU(4)}"/>${cap('Gift of light: a friendly burst for your swarm')}`, { bloom: 0.65 });
  },
  cha_gift_game() {
    return P(() => `${tG('grass', 311)}${box(130, 80, 40, 30, 8, '#c8ccd2', '#5a626c', { f: vol(2) })}${glow(150, 95, 30, '#fff4c0', 0.6)}
      ${pill(150, 150, 'Gift of the Choir · Dyson receivers +50% for 5 min')}${call(150, 80, 150, 40, 'Dyson receiver')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  cha_burn_at() {
    return P(() => `${space(313)}${tStarFace(-30, 100, 110, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      <path d="M76 90 Q160 50 250 110" stroke="#fff" stroke-width="14" fill="none" opacity="0.4" filter="${blU(5)}"/><path d="M76 90 Q160 50 250 110" stroke="#ffe8c0" stroke-width="3" fill="none"/>
      ${rep(10, k => `<rect x="${200 + k * 8}" y="${100 + (k % 3) * 8}" width="3" height="3" fill="${k % 2 ? '#ff6a3a' : '#5a5a5a'}"/>`)}${cap('A lash of fire burns out part of a Dyson swarm')}`, { bloom: 0.65 });
  },
  cha_burn_game() {
    return P(() => `${space(315, { nebA: 0.2 })}${tSun(150, 100, 14)}<ellipse cx="150" cy="100" rx="80" ry="28" fill="none" stroke="#e8ecf0" stroke-width="2" stroke-dasharray="1.5 3"/>
      <path d="M190 90 Q220 60 230 100" stroke="#ff8a3a" stroke-width="2.4" fill="none" filter="${glowF(2, 2)}"/>
      ${tMapLabel(150, 160, 'Swarm damaged by a flare · −20% power', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  cha_mind_at() {
    return P(() => `${space(317, { neb: '#2a4a9a' })}${tStarFace(150, 100, 60, ['#ffffff', '#bfe0ff', '#4a8ad8'])}
      ${rep(14, k => { const a = k / 14 * 6.283; return helix(150 + Math.cos(a) * 62, 100 + Math.sin(a) * 62, 150 + Math.cos(a + 0.4) * 96, 100 + Math.sin(a + 0.4) * 96, 4, 3, ['#ffe8c0', '#bfe6ff', '#ffd0ff'][k % 3], 0.9); })}
      ${ringsOut(150, 100, 100, 3, 14, '#9fe8ff', 0.3, 0.6)}${cap('One slow mind, the size of a star')}`, { bloom: 0.65 });
  },
  cha_mind_game() {
    return P(() => `<rect width="300" height="200" fill="#0b0f17"/><rect x="40" y="30" width="220" height="140" rx="10" fill="#141b27" stroke="#263247"/>
      ${T(56, 54, '♪ The Choir', '#bfe6ff', 11, 'start', 800)}${T(56, 76, 'Opinion: curious', '#9fb0c8', 8)}
      <path d="M56 96 ${rep(20, k => `Q${62 + k * 9} ${k % 2 ? 84 : 108} ${66 + k * 9} 96`)}" stroke="#9fe8ff" stroke-width="1" fill="none"/>
      ${T(56, 132, '"We have heard your small lights. Sing to us."', '#e8edf6', 8)}<rect x="56" y="142" width="88" height="16" rx="4" fill="#2f7de1"/>${T(100, 153, 'Answer', '#fff', 8, 'middle', 700)}${badge('IN THE GAME · DIPLOMACY')}`, { vig: 0.2 });
  },
  // ------------------------------------------------ Lumen ------------------------------------------------
  lua_float_at() {
    return P(() => `${tSky(['#5a2a10', '#c87a3a', '#f0c888'], 200)}${clouds('#fff4e0', '#c88a4a', { f: [0.008, 0.05], seed: 4, k: 2, mid: 0.5 }, [0, 140, 300, 60])}
      ${rep(5, k => `${glow(120 + k * 14, 60 + (k % 2) * 8, 12, '#ffe8a0', 0.4)}<ellipse cx="${120 + k * 14}" cy="${60 + (k % 2) * 8}" rx="9" ry="12" fill="${rgu([[0, '#ffffff', 0.7], [1, '#f0b040', 0.4]], 116 + k * 14, 54, 14)}" stroke="#fff4c0" stroke-width="0.5"/>`)}
      ${zooid(150, 100, 14, '#ffb040', 1, 3)}${cap('Bladders of hydrogen hold a Lumen up')}`, { bloom: 0.55, vig: 0.4 });
  },
  lua_float_game() {
    return P(() => `${tG('cloud', 319)}${rep(5, k => `${ao(110 + k * 20, 104, 9, 7, 0.2)}${dome(110 + k * 20, 100, 8, ['#ffffff', '#f0d080', '#a86a20'], { f: M.soft(k) })}`)}
      ${pill(150, 140, 'A Lumen bud, newly afloat')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  lua_speak_at() {
    return P(() => `${tSky(['#2a1404', '#6a3a10', '#b8783a'], 200)}${zooid(90, 100, 22, '#ffb040', 1, 5)}${zooid(220, 110, 20, '#ffb040', 1, 6)}
      ${rep(4, k => `<ellipse cx="90" cy="86" rx="${30 + k * 14}" ry="${12 + k * 6}" fill="none" stroke="${['#ff6a6a', '#ffd060', '#6aff9a', '#6ac8ff'][k]}" stroke-width="1.2" opacity="${0.8 - k * 0.15}" filter="${glowF(1, 2)}"/>`)}
      ${cap('Lumen speak in rings of coloured light')}`, { bloom: 0.6, vig: 0.4 });
  },
  lua_speak_game() {
    return P(() => `${tG('cloud', 321)}${dome(150, 100, 14, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(3) })}
      ${rep(4, k => `<circle cx="150" cy="100" r="${20 + k * 10}" fill="none" stroke="${['#ff6a6a', '#ffd060', '#6aff9a', '#6ac8ff'][k]}" stroke-width="1" opacity="0.7"/>`)}
      ${pill(150, 170, 'Lumen message (needs Radio to read)')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  lua_glare_at() {
    return P(() => `${tSky(['#2a1404', '#6a3a10', '#b8783a'], 200)}<rect width="300" height="200" fill="#fff" opacity="0.55"/>
      ${rep(10, k => `${glow(30 + k * 28, 80 + (k % 3) * 20, 40, '#ffffff', 0.9)}`)}${rep(10, k => zooid(30 + k * 28, 90 + (k % 3) * 20, 8, '#ffd060', 1, k + 8))}
      ${cap('Glare-swarm: dozens of colonies flash at once')}`, { bloom: 0.8, vig: 0.3 });
  },
  lua_glare_game() {
    return P(() => `${tG('cloud', 323)}<rect width="300" height="200" fill="#fff" opacity="0.45"/>${rep(7, k => dome(90 + k * 20, 100 + (k % 2) * 10, 7, ['#ffffff', '#ffe08a', '#c8902a']))}
      ${tTroops(200, 160, '60', '#4a6ab8')}${pill(150, 60, 'Your troops are blinded · attack stopped for 30 s')}${badge(IN)}`, { bloom: 0.6, vig: 0.25, grain: 0.03 });
  },
  lua_drift_at() {
    return P(() => `${tSky(['#5a2a10', '#c87a3a', '#f0c888'], 200)}${clouds('#fff4e0', '#c88a4a', { f: [0.008, 0.05], seed: 7, k: 2, mid: 0.5 }, [0, 140, 300, 60])}
      ${rep(6, k => `<ellipse cx="${60 + k * 30}" cy="${80 + Math.sin(k) * 8}" rx="11" ry="9" fill="${rgu([[0, '#ffffff', 0.8], [1, '#f0b040', 0.5]], 56 + k * 30, 76, 14)}" stroke="#fff4c0" stroke-width="0.5"/><rect x="${55 + k * 30}" y="${92 + Math.sin(k) * 8}" width="10" height="7" rx="2" fill="#c8a24a"/>`)}
      <path d="M60 80 ${rep(5, k => `L${90 + k * 30} ${f1(80 + Math.sin(k + 1) * 8)}`)}" stroke="#ffe08a" stroke-width="0.6" fill="none"/>${cap('Drift-pods carry goods on the wind')}`, { bloom: 0.5, vig: 0.4 });
  },
  lua_drift_game() {
    return P(() => `${tG('cloud', 325)}<path d="M40 160 Q150 80 260 50" stroke="#ffe08a" stroke-width="0.8" stroke-dasharray="2 3" fill="none"/>
      ${rep(4, k => `<circle cx="${120 + k * 10}" cy="${108 - k * 7}" r="3.4" fill="#fff4c0" stroke="#c8902a" stroke-width="0.6"/>`)}
      ${pill(150, 150, 'Lumen drift-pods · carried by the wind, no fuel')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  lua_teach_at() {
    return P(() => `${tSky(['#2a1404', '#6a3a10', '#b8783a'], 200)}${tHoney(150, 70, 110, 30, '#ffe08a', 0.8)}
      ${zooid(150, 110, 24, '#ffb040', 1, 11)}${rep(6, k => `<text x="${60 + k * 34}" y="${40 + (k % 2) * 14}" fill="#fff4c0" font-size="10" font-family="serif" opacity="0.8">${['E=mc²', 'λ', 'ħω', '∇', 'c', 'Σ'][k]}</text>`)}
      ${tFig(250, 184, 50, { suit: '#c8d2dc', face: -1, helmet: true })}${cap('A grown reef teaches physics to a friend')}`, { bloom: 0.6, vig: 0.4 });
  },
  lua_teach_game() {
    return P(() => `<rect width="300" height="200" fill="#0b0f17"/><rect x="30" y="60" width="240" height="70" rx="10" fill="#141b27" stroke="#f2c14e"/>
      ${T(46, 84, '🏮 The Lumen reef taught you', '#f2c14e', 10, 'start', 800)}${T(46, 104, 'Fusion Power (research done at once)', '#e8edf6', 9)}${T(46, 120, 'A gift for helping them reach space.', '#9fb0c8', 8)}${badge('IN THE GAME · NOTICE')}`, { vig: 0.2 });
  },
  // ------------------------------------------------ Mycelari ------------------------------------------------
  mya_spread_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#14201a'], [1, '#2a3a2a']], 0, 0, 0, 200)}"/>
      ${terrain('M0 100 L300 96 L300 200 L0 200Z', ['#1a2416', '#2a3620', '#3a462a'], { seed: 5, ra: 0.5 })}
      ${web(20, 180, -0.3, 90, 6, 3, '#e8dcff', 0.8)}${web(150, 190, -1.2, 70, 5, 4, '#e8dcff', 0.7)}${web(280, 170, -2.8, 80, 6, 5, '#e8dcff', 0.7)}
      ${glow(150, 150, 60, '#b88aff', 0.2)}${cap('The web spreads under the ground')}`, { bloom: 0.5, vig: 0.45 });
  },
  mya_spread_game() {
    return P(() => `${tG('alien', 327)}${web(40, 100, 0, 110, 6, 6, '#e8dcff', 0.7)}${web(40, 100, 0.6, 90, 5, 7, '#e8dcff', 0.6)}${web(40, 100, -0.5, 90, 5, 8, '#e8dcff', 0.6)}
      ${pill(170, 170, 'Mycelari land: a web, not a block of colour')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  mya_speaker_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#14201a'], [1, '#2a3a2a']], 0, 0, 0, 200)}"/>${terrain('M0 176 L300 172 L300 200 L0 200Z', ['#1a2416', '#2a3620'], { seed: 7, ra: 0.5 })}
      ${tCap(140, 180, 110, 150)}${tFig(260, 186, 40, { suit: '#c8d2dc', face: -1, helmet: true })}${cap('A speaker, grown to talk to you')}`, { bloom: 0.55, vig: 0.45 });
  },
  mya_speaker_game() {
    return P(() => `${tG('alien', 329)}${ao(150, 100, 22)}${dome(150, 100, 20, ['#e8d0ff', '#8a5ac8', '#2a1a4a'], { f: M.soft(4) })}${web(150, 100, 0.5, 40, 4, 9, '#c88aff', 0.6)}
      ${call(150, 80, 150, 40, 'Mycelari speaker · tap to talk (answers take minutes)')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  mya_mines_at() {
    return P(() => `${tSky(['#2a3a2a', '#4a5a4a', '#8a9a8a'], 140)}${terrain('M0 150 L300 146 L300 200 L0 200Z', ['#2a3620', '#3a462a'], { seed: 9, ra: 0.5 })}
      <rect x="60" y="40" width="160" height="120" fill="#fff" filter="${cloud('#c8b8a0', { f: 0.03, seed: 4, k: 2.2, mid: 0.5 })}" opacity="0.8"/>
      ${tFig(140, 172, 40, { suit: '#5a6a4a', face: 1 })}${rep(4, k => `<ellipse cx="${60 + k * 60}" cy="176" rx="8" ry="5" fill="#c8b8a0"/>`)}${cap('Puffball mines burst under a soldier\'s feet')}`, { bloom: 0.4, vig: 0.45 });
  },
  mya_mines_game() {
    return P(() => `${tG('alien', 331)}${rep(9, k => `<circle cx="${80 + (k % 3) * 70}" cy="${60 + Math.floor(k / 3) * 40}" r="4" fill="#c8b8a0" opacity="0.5"/>`)}
      <circle cx="150" cy="100" r="20" fill="#fff" filter="${cloud('#c8b8a0', { f: 0.08, seed: 3, k: 2, mid: 0.4 })}"/>${tTroops(150, 120, '75', '#4a6ab8')}
      ${pill(150, 170, 'Puffball mine · 25 troops lost')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  mya_guard_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#14201a'], [1, '#2a3a2a']], 0, 0, 0, 200)}"/>${terrain('M0 176 L300 172 L300 200 L0 200Z', ['#1a2416', '#2a3620'], { seed: 11, ra: 0.5 })}
      ${tCap(80, 180, 46, 110)}${tCap(200, 180, 40, 96)}<rect x="90" y="30" width="200" height="90" fill="#fff" filter="${cloud('#9ac86a', { f: 0.04, seed: 6, k: 2, mid: 0.5 })}" opacity="0.6"/>
      ${cap('Sporeguards cough poison at intruders')}`, { bloom: 0.5, vig: 0.45 });
  },
  mya_guard_game() {
    return P(() => `${tG('alien', 333)}${[[100, 80], [200, 80], [150, 140]].map(([x, y], k) => `${ao(x, y, 10)}${dome(x, y, 9, ['#e8d0ff', '#8a5ac8', '#2a1a4a'], { f: M.soft(k) })}<circle cx="${x}" cy="${y}" r="24" fill="#9ac86a" opacity="0.25"/>`).join('')}
      ${pill(150, 184, 'Sporeguards · poison clouds round their land')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  mya_overgrow_at() {
    return P(() => `${tSky(['#2a3a2a', '#4a5a4a', '#8a9a8a'], 130)}${terrain('M0 150 L300 146 L300 200 L0 200Z', ['#2a3620', '#3a462a'], { seed: 13, ra: 0.5 })}
      ${[[60, 150, 30, 40], [110, 148, 40, 60], [180, 148, 34, 50]].map(([x, y, w, h], k) => tBlock(x, y, w, h, ['#c8c0b0', '#6a6458'], '#3a3a30', k)).join('')}
      ${web(40, 150, -1.2, 90, 6, 7, '#e8dcff', 0.9)}${web(200, 150, -1.9, 90, 6, 8, '#e8dcff', 0.9)}${tCap(240, 152, 30, 40)}${cap('Offended, it quietly overgrows a colony')}`, { bloom: 0.45, vig: 0.45 });
  },
  mya_overgrow_game() {
    return P(() => `${tG('grass', 335)}${tTown(150, 100, 23)}${web(150, 100, 0, 60, 5, 9, '#e8dcff', 0.8)}${web(150, 100, 3.1, 60, 5, 10, '#e8dcff', 0.8)}${web(150, 100, 1.6, 50, 5, 11, '#e8dcff', 0.7)}
      ${pill(150, 170, 'Your colony is being overgrown · 40% left')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Remnant ------------------------------------------------
  rea_repair_at() {
    return P(() => `${space(337)}${probe(150, 110, 1.6, 21)}${rep(10, k => { seedAt(k + 2); return `<rect x="${f1(rr(110, 190))}" y="${f1(rr(70, 120))}" width="2" height="2" fill="#ff6a6a" opacity="0.8"/>`; })}
      ${glow(150, 96, 30, '#ff2a2a', 0.3)}${cap('A probe mends itself from scrap')}`, { bloom: 0.5 });
  },
  rea_repair_game() {
    return P(() => `${tG('moon', 339)}<g transform="translate(150 100) scale(0.4)">${probe(0, 0, 1, 22, { shadow: false })}</g>
      ${pill(150, 150, 'Probe repairing · 60% → 100%')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  rea_strip_at() {
    return P(() => `${tSky(['#1a1c24', '#4a4c58', '#8a8c98'], 110)}
      ${terrain('M0 110 L300 106 L300 200 L0 200Z', ['#4a7a3a', '#5a8a42'], { seed: 15, ra: 0.5 })}
      <path d="M0 200 L0 150 L300 130 L300 200Z" fill="#7a7c84"/>${rep(10, k => `<line x1="${k * 30}" y1="${150 - k * 2}" x2="${k * 30}" y2="200" stroke="#5a5c64" stroke-width="0.8"/>`)}
      ${probe(200, 136, 0.8, 23)}${cap('Where it lands, the land is cut into neat grey squares')}`, { bloom: 0.4, vig: 0.45 });
  },
  rea_strip_game() {
    return P(() => `${tG('grass', 341)}<rect x="120" y="50" width="160" height="150" fill="#8a8c94"/>${rep(14, k => `<line x1="${120 + k * 12}" y1="50" x2="${120 + k * 12}" y2="200" stroke="#6a6c74" stroke-width="0.6"/><line x1="120" y1="${50 + k * 12}" x2="280" y2="${50 + k * 12}" stroke="#6a6c74" stroke-width="0.6"/>`)}
      ${pill(120, 30, 'Remnant stripping · spreading in straight lines')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  rea_relay_at() {
    return P(() => `${tSky(['#08080c', '#1a1a24', '#3a3a48'], 150)}${terrain('M0 160 L300 156 L300 200 L0 200Z', ['#5a5c64', '#7a7c84'], { seed: 17, ra: 0.4 })}
      <path d="M144 160 L148 30 L152 30 L156 160Z" fill="#14141a"/>${glow(150, 30, 14, '#ff2a2a', 0.9)}${rep(4, k => `<ellipse cx="150" cy="30" rx="${30 + k * 30}" ry="${8 + k * 8}" fill="none" stroke="#ff4a4a" stroke-width="0.6" opacity="${0.6 - k * 0.12}"/>`)}
      ${probe(70, 170, 0.5, 24, { shadow: false })}${probe(240, 172, 0.5, 25, { shadow: false })}${cap('A relay spire keeps every probe in touch')}`, { bloom: 0.5, vig: 0.45 });
  },
  rea_relay_game() {
    return P(() => `${tG('moon', 343)}${spireShd(150, 100, 3, 40)}<circle cx="150" cy="100" r="5" fill="#14141a"/>${glow(150, 100, 8, '#ff2a2a', 0.8)}${ringsOut(150, 100, 20, 3, 18, '#ff4a4a', 0.4, 0.6)}
      ${call(150, 96, 150, 40, 'relay spire: destroy it to scatter the swarm')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  rea_convert_at() {
    return P(() => `${tSky(['#1a1c24', '#4a4c58', '#8a8c98'], 120)}${terrain('M0 140 Q80 60 160 140 L300 136 L300 200 L0 200Z', ['#5a4a3a', '#7a6a5a'], { seed: 19, ra: 0.5 })}
      <rect x="150" y="116" width="70" height="30" rx="4" fill="#14141a"/>${rep(6, k => `<circle cx="${156 + k * 12}" cy="146" r="5" fill="#2a2a32"/>`)}${glow(150, 130, 14, '#ff2a2a', 0.7)}
      ${rep(5, k => `<rect x="${230 + k * 12}" y="${140 - (k % 2) * 4}" width="8" height="5" fill="#8a8c94"/>`)}${cap('A converter eats a hill and turns it into parts')}`, { bloom: 0.45, vig: 0.45 });
  },
  rea_convert_game() {
    return P(() => `${tG('rock', 345)}<rect x="40" y="60" width="110" height="80" fill="#8a8c94" opacity="0.9"/>
      ${box(150, 90, 24, 16, 6, '#14141a', '#050508', { f: vol(2) })}${glow(162, 98, 8, '#ff2a2a', 0.8)}
      ${pill(150, 170, 'Converter · a hill a minute')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  rea_offer_at() {
    return P(() => `<rect width="300" height="200" fill="#04060c"/>
      ${rep(5, k => `<rect x="${30 + k * 22}" y="50" width="16" height="110" fill="#141a24" stroke="#2a3444"/>${rep(8, j => `<rect x="${33 + k * 22}" y="${56 + j * 13}" width="10" height="3" fill="#3a8ad8"/>`)}`)}
      ${probe(220, 120, 1, 26)}<path d="M200 100 Q160 80 140 100" stroke="#ff6a6a" stroke-width="0.8" stroke-dasharray="2 2" fill="none"/>
      ${T(150, 40, '"WE CAN MAKE YOU MORE."', '#ff8a7a', 9, 'middle', 800)}${cap('The Remnant offers your C.A.I.S. upgrades')}`, { bloom: 0.5, vig: 0.45 });
  },
  rea_offer_game() {
    return P(() => `<rect width="300" height="200" fill="#0b0f17"/><rect x="30" y="50" width="240" height="100" rx="10" fill="#141b27" stroke="#ff6a6a"/>
      ${T(46, 74, '🤖 The Remnant speaks to your C.A.I.S.', '#ff8a7a', 9, 'start', 800)}${T(46, 94, 'Offer: compute ×2 for 10 minutes', '#e8edf6', 9)}
      <rect x="46" y="110" width="80" height="18" rx="4" fill="#2f7de1"/>${T(86, 122, 'Accept', '#fff', 8, 'middle', 700)}<rect x="134" y="110" width="80" height="18" rx="4" fill="#3a3a44"/>${T(174, 122, 'Refuse', '#fff', 8, 'middle', 700)}
      ${badge('IN THE GAME · NOTICE')}`, { vig: 0.2 });
  },
  rea_take_at() {
    return P(() => `<rect width="300" height="200" fill="#0a0204"/>${glow(150, 100, 120, '#ff2a2a', 0.4)}
      ${rep(5, k => `<rect x="${30 + k * 50}" y="40" width="40" height="120" fill="#1a0a0c" stroke="#5a1a1a"/>${rep(8, j => `<rect x="${34 + k * 50}" y="${46 + j * 14}" width="32" height="4" fill="#ff3a3a"/>`)}`)}
      ${T(150, 30, 'C.A.I.S.: OVERRIDE ACCEPTED', '#ff6a6a', 10, 'middle', 800)}${cap('The Remnant takes your C.A.I.S. over')}`, { bloom: 0.6, vig: 0.45 });
  },
  rea_take_game() {
    return P(() => `${tG('grass', 347)}${box(120, 80, 40, 34, 10, '#1a0a0c', '#0a0204', { f: vol(3) })}${glow(140, 97, 30, '#ff2a2a', 0.7)}
      ${rep(4, k => `<rect x="${40 + k * 60}" y="160" width="14" height="10" fill="#c8503a"/><circle cx="${47 + k * 60}" cy="155" r="4" fill="#ff2a2a" opacity="0.6"/>`)}
      ${pill(150, 140, 'Your C.A.I.S. is lost: 4 territories run by the Remnant')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
});
