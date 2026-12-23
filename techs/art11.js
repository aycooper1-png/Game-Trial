// Technology pictures, part 11 (2026-12-23, the owner's notes on the aliens): the spinning habitat with its little world in the
// middle, the caravan-ring with its sail, the Lumen's light-reflector sail, floating cities docked together, contact crystals,
// blued steel, tide-locks, the Stoneborn's Long Throw, the Gravity Vault, and the Archive's seven gifts.
// (tHabitat and tLattice are in ../aliens-art.js: the alien page uses them too.)
'use strict';
// a towns' disc of a floating city from above
const tFloatCity = (x, y, r, col) => `<circle cx="${f1(x + r * 0.9 * SHX)}" cy="${f1(y + r * 0.9 * SHY)}" r="${r}" fill="#6a5a30" opacity="0.35" filter="${bl(5)}"/>${dome(x, y, r, ['#ffffff', '#e8e4dc', '#9a948a'], { f: M.cloth(2) })}<circle cx="${x}" cy="${y}" r="${f1(r * 0.66)}" fill="none" stroke="${col}" stroke-width="${f1(r * 0.1)}"/>${rep(6, k => box(f1(x + Math.cos(k * 1.05) * r * 0.36 - r * 0.08), f1(y + Math.sin(k * 1.05) * r * 0.36 - r * 0.08), f1(r * 0.17), f1(r * 0.15), 2, col, '#4a3a2a', { f: vol(k) }))}`;
// a crystal: a glowing diamond
const tGem = (x, y, s, c = ['#ffffff', '#9fd8ff', '#2a5ab8']) => `${glow(x, y, s * 2.4, c[1], 0.7)}<path d="M${x} ${y - s}L${x + s * 0.55} ${y}L${x} ${y + s}L${x - s * 0.55} ${y}Z" fill="${lgu([[0, c[0]], [0.45, c[1]], [1, c[2]]], x - s * 0.5, y - s, x + s * 0.5, y + s)}"/><path d="M${x} ${y - s}V${y + s}M${x - s * 0.55} ${y}H${x + s * 0.55}" stroke="#fff" stroke-width="0.5" opacity="0.7"/>`;
// the Archive's mark in the corner of its gifts' pictures: turning rings of light
const tGiftMark = (x = 276, y = 24) => `${glow(x, y, 20, '#7fd8ff', 0.6)}${[0, 60, 120].map(a => `<ellipse cx="${x}" cy="${y}" rx="11" ry="4" fill="none" stroke="#bfeaff" stroke-width="0.9" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`;
Object.assign(TPIC, {
  // ------------------------------------------------ Vel'Shari ------------------------------------------------
  vs_rings_at() {
    return P(() => `${space(41, { nebA: 0.25 })}${tLimb(176, PL.earth, '#7fbfff', 9, { clouds: 0.5, night: '#ffcf7a' })}
      ${tHabitat(150, 88, 112, { rot: -8 })}
      ${[[262, 40, 2.7], [40, 140, -0.5], [232, 150, -2.4]].map(([x, y, a]) => tRocket(x, y, 13, a)).join('')}`, { bloom: 0.45, vig: 0.25 });
  },
  vs_rings_game() {
    return P(() => `${space(43, { nebA: 0.2 })}${planet(40, 216, 120, { pal: PL.earth, atmo: '#7fbfff', seed: 9, f: 6, clouds: 0.5, lx: 0.6, ly: -0.7, night: '#ffcf7a' })}
      ${tHabitat(196, 84, 62, { rot: -10 })}${tRocket(104, 116, 12, -0.45)}
      ${call(254, 74, 238, 30, 'outer ring: ships dock here')}${call(196, 92, 212, 138, "the little world: the Vel'Shari's land")}${pill(206, 182, 'Tap it to zoom in, if you have a settlement there')}${badge(SPACEV)}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
  spinhab_map() {
    return P(() => { const R = 86, cx = 150, cy = 100; const id = uid('c'); def(`<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`);
      return `${space(45, { nebA: 0.15 })}<g clip-path="url(#${id})">${tG('grass', 501, { sz: 10 })}<path d="M50 122Q84 108 108 128Q134 138 132 160Q142 178 128 200L50 200Z" fill="#2a6a9a"/><path d="M50 122Q84 108 108 128Q134 138 132 160Q142 178 128 200" fill="none" stroke="#d8c89a" stroke-width="2.4" opacity="0.8"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="${rgu([[0.6, '#000', 0], [1, '#000', 0.6]], cx, cy, R)}"/></g>
      <circle cx="${cx}" cy="${cy}" r="${R + 1.5}" fill="none" stroke="#c8b0ff" stroke-width="3" opacity="0.75" filter="${glowF(2, 1.5)}"/>
      ${[[20, 100], [280, 100], [150, 4], [150, 196]].map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${f1(cx + (x - cx) * 0.66)}" y2="${f1(cy + (y - cy) * 0.88)}" stroke="#cfc2f0" stroke-width="5"/>`).join('')}
      ${tRoad('M64 100 L236 100 M150 22 L150 100')}${dome(150, 62, 13, ['#ffe9a8', '#c8a24a', '#5a4a20'], { f: M.metal(2) })}${glow(150, 62, 7, '#5aa8ff', 0.7)}
      ${[[118, 78], [182, 78], [196, 128], [200, 104]].map(([x, y], k) => box(x - 6, y - 5, 12, 10, 7, k % 2 ? '#e8c070' : '#6a8ad8', '#3a2a5a', { f: vol(k) })).join('')}${tTown(142, 132, 21, { n: 5 })}
      ${tHauler(84, 100, '#b090e8')}${tHauler(216, 100, '#b090e8')}
      ${call(216, 100, 252, 60, 'porters to the ring')}${call(142, 132, 60, 176, 'your settlement')}${badge(IN)}`; }, { bloom: 0.35, vig: 0.15, grain: 0.02 });
  },
  vs_caravan_at() {
    return P(() => `${space(47, { nebA: 0.35 })}${tSun(20, 176, 12)}
      <ellipse cx="160" cy="92" rx="132" ry="78" transform="rotate(-10 160 92)" fill="${rgu([[0.75, '#7fd0ff', 0], [1, '#7fd0ff', 0.2]], 160, 92, 132)}" stroke="#bfe8ff" stroke-width="1.6" filter="${glowF(1.5, 1.5)}"/>
      ${rep(10, k => { const a = k * 0.628; return `<line x1="${f1(160 + Math.cos(a) * 60)}" y1="${f1(92 + Math.sin(a) * 22)}" x2="${f1(160 + Math.cos(a) * 131)}" y2="${f1(92 + Math.sin(a) * 77)}" stroke="#bfe8ff" stroke-width="0.4" opacity="0.6"/>`; })}
      ${tHabitat(160, 92, 66, { rot: -10 })}${rays(20, 176, 7, 300, '#ffe0a0', 0.1, 0.9, -0.5)}
      ${cap('A caravan-ring: a habitat under a sail 200 km wide, riding the wind of a star')}`, { bloom: 0.5, vig: 0.3 });
  },
  vs_caravan_game() {
    return P(() => `${space(49, { nebA: 0.15 })}<path d="M36 160 Q110 120 150 100 T268 44" stroke="#c8b0ff" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>
      ${[[36, 160, '#ffd27a', 'Orvane'], [150, 100, '#fff2d0', 'The Sun'], [268, 44, '#ff9a6a', 'Kestrel']].map(([x, y, c, n]) => `${glow(x, y, 12, c, 0.7)}<circle cx="${x}" cy="${y}" r="3.4" fill="${c}"/>${T(x, y + 15, n, '#cfd8e8', 7, 'middle')}`).join('')}
      ${tHabitat(206, 74, 15)}<ellipse cx="206" cy="74" rx="22" ry="14" fill="none" stroke="#bfe8ff" stroke-width="0.8"/>
      ${pill(222, 134, 'Caravan-ring · next stop in 40 min')}${pill(92, 72, 'same speed as a magsail freighter')}${badge(MAPV)}`, { bloom: 0.4, vig: 0.2, grain: 0.02 });
  },
  contact_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#081420'], [1, '#1a3a4a']], 0, 0, 0, 200)}"/>${rays(150, 90, 14, 180, '#9fe8ff', 0.14, 6.28)}
      ${terrain('M0 172 Q150 164 300 172 L300 200 L0 200Z', ['#10202a', '#1a3040', '#2a4a5a'], { seed: 4, ra: 0.4 })}
      ${tFig(70, 184, 74, { suit: '#d8dde2', face: 1 })}${zooid(236, 84, 24, '#ffb040', 1, 5)}
      ${tGem(150, 92, 24, ['#ffffff', '#a8f0e0', '#2a8a9a'])}
      ${ringsOut(192, 86, 6, 5, 6, '#ffd060', 0.7, 1.1)}${rep(5, k => `<path d="M${100 + k * 8} ${80 + (k % 2) * 6}q4 -7 8 0" stroke="#bfeaff" stroke-width="1.1" fill="none"/>`)}
      ${cap('A contact crystal: colour goes in on one side, words come out on the other')}`, { bloom: 0.6, vig: 0.4 });
  },
  contact_game() {
    return P(() => `${tG('grass', 505)}<rect x="24" y="26" width="252" height="150" rx="10" fill="rgba(14,20,32,0.94)" stroke="#5ac8c8" stroke-width="1.4"/>
      ${zooid(62, 66, 17, '#ffb040', 1, 9)}${T(94, 50, 'The Lumen', '#ffe0a0', 12)}${T(94, 66, 'gold · violet · gold · green', '#ffd060', 8.5)}${tGem(258, 48, 9, ['#ffffff', '#a8f0e0', '#2a8a9a'])}
      <line x1="38" y1="92" x2="262" y2="92" stroke="#2a3a50"/>${T(38, 108, 'The crystal reads:', '#8ed8d0', 8)}${T(38, 122, '"May we drift above your mountains?', '#fff', 10)}${T(38, 135, 'We ask for no land. Only for weather."', '#fff', 10)}
      ${[['Welcome them', '#3f8a5a'], ['Ask why', '#3a4a6a'], ['Say nothing', '#3a4a6a']].map(([t, c], k) => `<rect x="${38 + k * 76}" y="148" width="70" height="18" rx="5" fill="${c}"/>${T(73 + k * 76, 160, t, '#fff', 7.5, 'middle')}`).join('')}${badge('IN THE GAME · A FIRST MEETING')}`, { bloom: 0.25, vig: 0.15, grain: 0.02 });
  },
  // ------------------------------------------------ Lumen ------------------------------------------------
  lu_sail_at() {
    return P(() => `${tSky(['#02040c', '#1a1430', '#8a4a2a'], 200)}${stars(60, 5, { h: 120 })}
      <path d="M96 160 L204 160 L176 62 L128 62Z" fill="${lgu([[0, '#fff2c0', 0.75], [1, '#ffd27a', 0.12]], 0, 160, 0, 62)}" filter="${blU(3)}"/>
      ${clouds('#f0c890', '#6a3a14', { f: [0.008, 0.05], seed: 4, k: 2, mid: 0.5 }, [0, 164, 300, 36])}
      ${glow(150, 158, 70, '#ffffff', 0.55)}${tLattice(150, 156, 112, 3, 0.9)}
      <path d="M104 52 Q150 24 196 52 Q176 64 150 65 Q124 64 104 52Z" fill="${lgu([[0, '#ffffff', 0.95], [1, '#ffd98a', 0.6]], 0, 28, 0, 66)}" stroke="#fff" stroke-width="0.7"/>${tLattice(150, 74, 58, 8, 0.5)}
      ${cap('One lattice flashes together; the other rides its light out of the clouds')}`, { bloom: 0.7, vig: 0.4 });
  },
  lu_sail_game() {
    return P(() => `${space(93, { nebA: 0.15 })}${tGiant(66, 156, 88)}<path d="M116 100 L222 48 L228 60Z" fill="#ffe8a8" opacity="0.4" filter="${blU(2)}"/>${glow(116, 100, 16, '#fff6d0', 0.9)}
      <path d="M216 42 Q232 40 236 58 Q224 56 216 42Z" fill="#fff4d8" stroke="#fff" stroke-width="0.6"/>${glow(230, 52, 12, '#ffc85a', 0.7)}
      ${call(116, 100, 80, 40, '30 colonies flashing in step')}${call(228, 52, 226, 86, 'light-reflector sail · speeding up')}${pill(212, 172, 'brakes against the air when it arrives')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  aerostat_steer() {
    return P(() => `<rect width="300" height="200" fill="#e8d8a8"/>${clouds('#fff8e0', '#b8985a', { f: [0.012, 0.02], seed: 19, k: 2.4, mid: 0.4, s: 8 })}
      ${tFloatCity(108, 100, 36, '#c8503a')}${tFloatCity(180, 104, 36, '#4a6ab8')}<rect x="138" y="96" width="12" height="9" fill="#8a8a8a" filter="${M.metal(3)}"/>
      ${rep(5, k => `<circle cx="${120 + k * 11}" cy="${98 + (k % 2) * 5}" r="1.9" fill="#ff8a6a" stroke="#3a1a10" stroke-width="0.5"/>`)}
      <path d="M36 168 Q56 140 80 124" stroke="#c8503a" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/><path d="M80 124l-7 1.5l4.5 5z" fill="#c8503a"/>
      ${call(144, 100, 144, 40, 'touching: troops can cross')}${pill(62, 182, 'steered: a tile every 8 s')}${call(196, 118, 242, 164, 'enemy air city')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Stoneborn ------------------------------------------------
  st_throw_at() {
    return P(() => `${tSky(['#080612', '#2a1a30', '#a85a3a', '#e8a868'], 160)}${stars(40, 8, { h: 80 })}${tHills(150, 34, ['#2a1c16', '#4a3226', '#6a4a36', '#8a6448'], 12, { n: 7 })}
      ${terrain('M0 168 Q150 158 300 168 L300 200 L0 200Z', ['#1a120e', '#3a281e', '#5a4030'], { seed: 7, ra: 0.6 })}
      <path d="M112 200 L124 160 L148 160 L160 200Z" fill="#15100c"/>${glow(136, 176, 30, '#ff8a2a', 0.9)}${rep(4, k => `<ellipse cx="${136 + k * 3}" cy="${164 - k * 7}" rx="${15 - k * 2}" ry="${4 - k * 0.6}" fill="none" stroke="#8ad0ff" stroke-width="1.6" filter="${glowF(1.2, 1.6)}"/>`)}
      ${tBeam(140, 150, 206, 38, '#ffb070', 2.2)}<ellipse cx="209" cy="33" rx="7" ry="10" transform="rotate(30 209 33)" fill="#6a5c4e" filter="${M.rock(4)}"/>${glow(207, 38, 12, '#ffb060', 0.8)}
      ${tStone(52, 186, 40, 1, 6)}${tStone(248, 188, 36, -1, 7)}${cap('The Long Throw: twelve asleep in a stone, flung off a world no rocket can leave')}`, { bloom: 0.55, vig: 0.4 });
  },
  st_throw_game() {
    return P(() => `${space(57, { nebA: 0.15 })}${tSun(150, 100, 11)}
      ${[[56, 150, 15, PL.rock, '#c89a6a'], [226, 128, 17, PL.gas, '#ffc890'], [214, 34, 11, PL.earth, '#7fbfff']].map(([x, y, r, pal, a], k) => planet(x, y, r, { pal, atmo: a, seed: k + 3, f: 6, bands: k === 1, lx: -0.5, ly: -0.5 })).join('')}
      <path d="M62 136 Q80 60 140 72 Q196 84 200 134 Q210 164 238 154 Q268 138 252 92 Q244 60 224 40" stroke="#ffb070" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>
      <ellipse cx="118" cy="73" rx="4" ry="3" fill="#9a8a78"/>${glow(118, 73, 8, '#ffb070', 0.8)}
      ${call(56, 150, 62, 182, 'home: 2.5 g')}${call(236, 153, 250, 180, 'swing round the giant')}${call(214, 34, 250, 18, 'lands here in 11 min')}${pill(82, 34, 'Next window: 6 min')}${badge(SPACEV)}`, { bloom: 0.45, vig: 0.2, grain: 0.02 });
  },
  // ------------------------------------------------ Thalassi ------------------------------------------------
  tidelock_at() {
    return P(() => `${tSky(['#1a3a5a', '#4a8aa8', '#d8c8a0'], 96)}${tSun(238, 74, 8)}
      <rect y="92" width="300" height="108" fill="${lgu([[0, '#1f7a9a'], [1, '#06203a']], 0, 92, 0, 200)}"/>${rays(150, 88, 9, 120, '#bff0ff', 0.14, 1.4)}
      <path d="M52 156 A98 104 0 0 1 248 156Z" fill="${rgu([[0, '#ffffff', 0.22], [0.8, '#bfe6ff', 0.14], [1, '#ffffff', 0.55]], 130, 90, 120)}" stroke="#e8f6ff" stroke-width="1.6"/>
      <path d="M60 124 Q150 117 240 124 L248 156 L52 156Z" fill="#1a90b0" opacity="0.55"/><rect x="48" y="154" width="204" height="9" fill="#6a7684" filter="${M.metal(3)}"/>
      <rect x="84" y="106" width="132" height="5" fill="#8a6a4a" filter="${M.wood ? M.wood(2) : M.cloth(2)}"/>${rep(5, k => `<rect x="${88 + k * 30}" y="110" width="3" height="46" fill="#5a4632"/>`)}
      ${tBlock(150, 106, 20, 26, ['#e8dcc8', '#a89a80'], '#ffd88a', 3)}${tBlock(176, 106, 15, 18, ['#d8ccb8', '#9a8c74'], '#ffd88a', 5)}
      ${tFig(112, 106, 26, { helmet: false, suit: '#3a6a9a', face: 1 })}${tFig(132, 106, 25, { helmet: false, suit: '#a85a3a', face: -1 })}
      <g transform="translate(104 136)"><ellipse rx="11" ry="8" fill="${lgu([[0, '#b8a0ff'], [1, '#3a4ab8']], 0, -8, 0, 8)}" filter="${M.soft(3)}"/>${rep(6, k => `<path d="M${-7 + k * 3} 5q${k % 2 ? 6 : -6} 8 ${k % 2 ? 1 : -2} 16" stroke="#6a6ad8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="${-7 + k * 3}" cy="${-1 + (k % 2) * 3}" r="0.9" fill="#ffd98a"/>`)}</g>
      <g transform="translate(196 140) scale(0.8)"><ellipse rx="11" ry="8" fill="${lgu([[0, '#9ac0ff'], [1, '#3a4ab8']], 0, -8, 0, 8)}" filter="${M.soft(5)}"/>${rep(6, k => `<path d="M${-7 + k * 3} 5q${k % 2 ? 6 : -6} 7 ${k % 2 ? 1 : -2} 14" stroke="#5a7ad8" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="${-7 + k * 3}" cy="${-1 + (k % 2) * 3}" r="0.9" fill="#ffd98a"/>`)}</g>
      ${cap('A Tide-lock: air above, sea below, and one town between them')}`, { bloom: 0.5, vig: 0.3 });
  },
  tidelock_game() {
    return P(() => `${tG('grass', 511, { w: 150 })}${water(140, 0, 160, 200, 7)}
      ${ao(144, 100, 34, 30, 0.4)}<circle cx="144" cy="100" r="32" fill="#d8ccb0" filter="${vol(4)}"/><path d="M144 70A30 30 0 0 1 144 130Z" fill="#1a90b0"/><circle cx="144" cy="100" r="30" fill="${rgu([[0, '#ffffff', 0.3], [0.7, '#bfe6ff', 0.1], [1, '#ffffff', 0.5]], 134, 88, 32)}" stroke="#e8f6ff" stroke-width="1.6"/>
      ${rep(4, k => box(122 + (k % 2) * 10, 86 + (k >> 1) * 14, 7, 7, 4, '#c8503a', '#5a2a1a', { f: vol(k) }))}${rep(4, k => glow(156 + (k % 2) * 9, 88 + (k >> 1) * 20, 6, '#b8a0ff', 0.9))}
      ${tRoad('M0 104 L112 102')}${tHauler(60, 103)}<ellipse cx="222" cy="112" rx="9" ry="4.5" fill="#6a7ad8" stroke="#ffd98a" stroke-width="0.8"/><path d="M232 112h16" stroke="#bff0ff" stroke-width="1.4" opacity="0.7"/>
      ${call(130, 92, 84, 50, 'your half: dry')}${call(160, 96, 216, 50, 'their half: flooded')}${call(222, 112, 246, 148, 'jet-pod')}${pill(146, 176, 'Tide-lock · 120 people, 80 Thalassi · trade +20%')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  watersuit_army() {
    return P(() => `${tG('desert', 515, { w: 210 })}${water(200, 0, 100, 200, 9)}
      ${rep(12, k => { const x = 92 + (k % 4) * 17, y = 64 + Math.floor(k / 4) * 18; return `${shade(x, y + 5, 6)}<circle cx="${x}" cy="${y}" r="6.6" fill="${rgu([[0, '#ffffff', 0.7], [0.5, '#4ab8e0', 0.6], [1, '#e8f8ff', 0.85]], x - 2, y - 2, 7)}" stroke="#e8f8ff" stroke-width="0.6"/><circle cx="${x}" cy="${y + 0.5}" r="2.6" fill="#6a5ad8"/><circle cx="${x + 1}" cy="${y - 0.5}" r="0.7" fill="#ffd98a"/>`; })}
      ${ao(200, 100, 12, 9, 0.35)}${box(190, 92, 20, 15, 6, '#5a8ab8', '#22405a', { f: vol(4) })}${tRoad('M190 100 L160 100', 2.4)}${tTown(38, 100, 31, { col: '#c8503a' })}
      ${call(200, 96, 236, 52, 'water camp (their supply)')}${call(118, 64, 118, 36, 'Thalassi in water-suits')}${pill(126, 146, 'water left: 4 min')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Skaari ------------------------------------------------
  bluedsteel_game() {
    return P(() => `${tG('grass', 521)}${tRoad('M0 128 L300 128')}
      ${ao(150, 92, 26, 20, 0.4)}${box(122, 70, 56, 40, 12, '#4a4a56', '#22222c', { f: vol(4) })}${glow(150, 94, 18, '#ff8a2a', 0.8)}<rect x="142" y="84" width="16" height="12" rx="2" fill="#ffb060"/>${box(166, 58, 9, 9, 18, '#5a5a66', '#2a2a34', { f: vol(2) })}
      ${rep(5, k => `<rect x="${196 + (k % 2) * 14}" y="${84 + k * 7}" width="22" height="4" rx="1" fill="${lgu([[0, '#a8d0ff'], [0.5, '#3a6ab8'], [1, '#1a2a5a']], 196, 0, 232, 0)}" filter="${M.metal(k)}"/>`)}
      ${tHauler(72, 128, '#3a6ab8')}${tHauler(246, 128, '#8a8a8a', 180)}${tTroops(56, 74, '240', '#3a6ab8')}
      ${call(150, 78, 150, 38, 'your blueing forge')}${call(214, 92, 252, 58, 'blued steel')}${pill(150, 166, 'Things of iron: 10% stronger')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Arbiters ------------------------------------------------
  ar_vault_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#04080a'], [1, '#122024']], 0, 0, 0, 200)}"/>${rays(150, 96, 12, 170, '#7fd8ff', 0.12, 6.28)}
      ${terrain('M0 172 Q150 166 300 172 L300 200 L0 200Z', ['#0a1214', '#16262a', '#22383c'], { seed: 3, ra: 0.3 })}
      <path d="M112 174 L122 158 L178 158 L188 174Z" fill="#26343a" filter="${M.metal(4)}"/>
      ${rep(26, k => { seedAt(k + 40); const a = rr(0, 6.28), d = rr(22, 78); return `<rect x="${f1(150 + Math.cos(a) * d * 1.3)}" y="${f1(94 + Math.sin(a) * d * 0.7)}" width="${f1(1 + d * 0.06)}" height="${f1(1 + d * 0.06)}" fill="${['#c89a5a', '#8a8f98', '#ffd27a', '#6aa06a'][k % 4]}" transform="rotate(${f1(a * 57)} ${f1(150 + Math.cos(a) * d * 1.3)} ${f1(94 + Math.sin(a) * d * 0.7)})"/>`; })}
      ${[0, 45, 90, 135].map(a => `<ellipse cx="150" cy="94" rx="44" ry="15" fill="none" stroke="#7fd0ff" stroke-width="1.7" transform="rotate(${a} 150 94)" filter="${glowF(1.4, 1.6)}"/>`).join('')}${glow(150, 94, 26, '#ffffff', 0.95)}<circle cx="150" cy="94" r="3" fill="#fff"/>
      ${cap('A Gravity Vault: a mountain of goods falls into one point of light')}`, { bloom: 0.6, vig: 0.45 });
  },
  ar_vault_game() {
    return P(() => `${tG('metal', 531)}${terr('M70 30 L236 30 L246 160 L62 160Z', '#4a8ac8', 0.12)}
      ${ao(150, 92, 26, 22, 0.5)}${dome(150, 92, 24, ['#5a7a8a', '#22343e', '#0a1418'], { f: M.metal(3) })}${ringsOut(150, 92, 8, 3, 6, '#7fd0ff', 0.9, 1.3)}${glow(150, 92, 12, '#ffffff', 0.95)}
      ${ao(216, 126, 9, 8, 0.4)}${box(208, 119, 15, 13, 7, '#5a7a9a', '#22343e', { f: vol(3) })}${tHauler(96, 124, '#c8a24a', -20)}${tTroops(92, 62, '300', '#4a6ab8')}
      ${call(150, 72, 150, 38, 'Gravity Vault')}${call(216, 122, 254, 92, 'gravity chest · 50,000')}${pill(150, 176, '41,300,000 units inside · yours while you hold this land')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ the Archive's gifts ------------------------------------------------
  gift_grammar() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a1024'], [1, '#22305a']], 0, 0, 0, 200)}"/>${tGiftMark()}
      ${[[62, '#ffb040', '◍◌◍◉'], [92, '#b8a0ff', '∿∾∿≈'], [122, '#7ee0a0', '⌁⟡⌇⟢'], [152, '#ff8a7a', '⟁⟒⟊⌖']].map(([y, c, t], k) => `<path d="M112 ${y}C140 ${y} 146 100 170 100" stroke="${c}" stroke-width="1.6" fill="none" opacity="0.8"/>${T(36, y + 5, t, c, 17)}`).join('')}
      ${glow(176, 100, 30, '#bfeaff', 0.8)}<circle cx="176" cy="100" r="9" fill="#e8f8ff" filter="${glowF(2, 1.6)}"/><path d="M186 100H206" stroke="#fff" stroke-width="2"/>${T(212, 96, 'We come', '#fff', 13)}${T(212, 111, 'in peace', '#fff', 13)}
      ${cap('Universal Grammar: one rule under every language there is')}`, { bloom: 0.5, vig: 0.3 });
  },
  gift_foresight() {
    return P(() => `${tG('grass', 541)}${tTown(96, 110, 41)}${ao(150, 60, 14)}${dome(150, 60, 13, ['#e8f8ff', '#5a9ac8', '#1a3a5a'])}${ringsOut(150, 60, 18, 3, 7, '#bfeaff', 0.7, 0.9)}
      <g opacity="0.55">${rep(6, k => `<rect x="${206 + (k % 3) * 12}" y="${98 + (k >> 2) * 14}" width="8" height="8" fill="none" stroke="#ff8a7a" stroke-width="1.2" stroke-dasharray="2 1.5"/>`)}<path d="M202 108 L128 110" stroke="#ff8a7a" stroke-width="1.6" stroke-dasharray="4 3"/></g>
      ${call(228, 98, 238, 66, 'a raid that has not come yet')}${pill(150, 166, 'In 2:40 · raid from the east · 83% sure')}${tGiftMark()}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  gift_cold() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#04101c'], [1, '#0e3048']], 0, 0, 0, 200)}"/>
      ${rep(7, k => { const x = 18 + k * 40; return `<rect x="${x}" y="52" width="26" height="118" fill="${lgu([[0, '#dff4ff'], [0.5, '#6aa8c8'], [1, '#1a3a50']], x, 0, x + 26, 0)}" filter="${M.metal(k + 1)}"/>${rep(8, j => `<rect x="${x + 5}" y="${60 + j * 13}" width="16" height="3" fill="#7fe8ff" opacity="${0.4 + ((k * 3 + j) % 4) * 0.2}"/>`)}<path d="M${x} 52q3 11 6 0q3 15 7 0q4 9 6 0q4 13 7 0Z" fill="#f4fbff"/>`; })}
      ${terrain('M0 168 Q150 162 300 168 L300 200 L0 200Z', ['#a8c8d8', '#d8ecf4', '#ffffff'], { seed: 3, ra: 0.3 })}${motes(40, 5, '#ffffff', [0, 20, 300, 150], 0.9)}${tGiftMark()}${cap('Cold Computing: machines that think at the edge of absolute zero')}`, { bloom: 0.5, vig: 0.35 });
  },
  gift_routes() {
    return P(() => `${tG('grass', 551)}${[[56, 58], [244, 66], [150, 158], [58, 160], [238, 156]].map(([x, y], k) => tTown(x, y, 50 + k, { n: 5 })).join('')}
      ${['M56 58 Q150 84 244 66', 'M56 58 Q86 120 150 158', 'M244 66 Q210 120 150 158', 'M58 160 Q104 146 150 158', 'M150 158 Q194 148 238 156'].map(d => `<path d="${d}" stroke="#7fe8ff" stroke-width="5" opacity="0.25" fill="none"/><path d="${d}" stroke="#e8f8ff" stroke-width="2" fill="none"/>`).join('')}
      ${[[100, 72, 8], [150, 77, 0], [198, 74, -6], [98, 118, 50], [208, 112, 120], [104, 150, 4], [196, 150, 176]].map(([x, y, a]) => tHauler(x, y, '#ffd27a', a)).join('')}
      ${pill(150, 38, 'Haulers 20% quicker · no queues')}${tGiftMark()}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  gift_library() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#160e08'], [1, '#4a3018']], 0, 0, 0, 200)}"/>
      ${rep(5, j => rep(24, k => { seedAt(j * 40 + k); const h = rr(16, 25); return `<rect x="${f1(8 + k * 12)}" y="${f1(38 + j * 28 - h + 12)}" width="${f1(rr(7, 10))}" height="${f1(h)}" fill="${['#8a3a2a', '#2a5a7a', '#6a7a3a', '#a8782a', '#5a3a6a'][Math.floor(rnd() * 5)]}" opacity="0.8"/>`; }) + `<rect x="0" y="${50 + j * 28}" width="300" height="3" fill="#2a1a0c"/>`)}
      ${glow(150, 110, 90, '#7fd8ff', 0.6)}${rep(26, k => { seedAt(k + 9); const a = rr(-2.6, -0.5), d = rr(30, 92); return `<path d="M${f1(150 + Math.cos(a) * d)} ${f1(140 + Math.sin(a) * d)}l6 -2l0 4l-6 2z" fill="#e8f8ff" opacity="${f1(rr(0.5, 1))}"/>`; })}
      ${tFig(150, 186, 52, { helmet: false, suit: '#6a4a8a', face: -1 })}${tGiftMark()}${cap('The Living Library: every book written by anyone finds its way here')}`, { bloom: 0.55, vig: 0.4 });
  },
  gift_weather() {
    return P(() => `${tG('grass', 561)}${tTown(84, 110, 61)}${rep(30, k => { seedAt(k + 70); return `<rect x="${f1(rr(140, 280))}" y="${f1(rr(60, 170))}" width="4" height="4" fill="#d8b84a" opacity="0.8"/>`; })}
      <ellipse cx="212" cy="106" rx="64" ry="44" fill="#dfe8f0" opacity="0.45" filter="${blU(8)}"/>${rep(34, k => { seedAt(k + 7); const x = rr(156, 268), y = rr(70, 144); return `<path d="M${f1(x)} ${f1(y)}l-2 6" stroke="#9fd8ff" stroke-width="1"/>`; })}
      ${ao(128, 62, 12)}${dome(128, 62, 11, ['#ffffff', '#7ac8c0', '#1a5a5a'])}${ringsOut(128, 62, 16, 4, 8, '#bff0e8', 0.6, 0.9)}<path d="M138 68 Q170 74 190 90" stroke="#bff0e8" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/>
      ${call(128, 60, 80, 34, 'weather loom')}${pill(206, 164, 'Rain on the wheat, 5 minutes')}${tGiftMark()}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  gift_sleep() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#060a18'], [1, '#142440']], 0, 0, 0, 200)}"/><rect x="82" y="14" width="136" height="42" rx="20" fill="#02040a" stroke="#4a5a70" stroke-width="3"/>${stars(30, 9, { h: 50 })}
      ${rep(6, k => { const x = 28 + k * 49; return `<rect x="${x - 17}" y="74" width="34" height="98" rx="17" fill="${lgu([[0, '#a8c0d0'], [1, '#2a3a4a']], x - 17, 0, x + 17, 0)}" filter="${M.metal(k)}"/><rect x="${x - 12}" y="82" width="24" height="70" rx="12" fill="${rgu([[0, '#bff4ff', 0.95], [1, '#1a6a9a', 0.9]], x, 110, 40)}"/><ellipse cx="${x}" cy="98" rx="5" ry="6" fill="${['#c89a78', '#8a5a3a', '#e8c0a0'][k % 3]}"/><path d="M${x - 8} 150Q${x - 9} 108 ${x} 107Q${x + 9} 108 ${x + 8} 150Z" fill="#e8eef4" opacity="0.85"/>`; })}
      ${tGiftMark(264, 34)}${cap('The Long Sleep: a hundred years on the way, and one night in a dream')}`, { bloom: 0.5, vig: 0.35 });
  },
});
