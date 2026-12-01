// Technology pictures, part 6: the aliens' own technologies (their trees), part one: Vel'Shari, Lumen, Stoneborn,
// Mycelari. Each has "<id>_at" (the technology at work) and "<id>_game" (how the player would see it in the game).
'use strict';
// a Vel'Shari standing, side view: four thin legs, a long curved neck, a hooked beak, red-gold crest, eyed tail plumes
function tVel(x, y, h, f = 1, sd = 1) {
  const s = h / 40, X = v => f1(x + v * s * f), Y = v => f1(y - v * s);
  const skin = lgu([[0, '#b8a8ff'], [0.5, '#6a5ac8'], [1, '#2a2470']], x - 6 * s, 0, x + 6 * s, 0);
  let o = shd(x, y, 9 * s, 1.4 * s, 0.5);
  o += rep(4, k => { const lx = [-3, -1, 1.5, 3.5][k]; return `<path d="M${X(lx * 0.6)} ${Y(16)} L${X(lx)} ${Y(8)} L${X(lx * 0.9 - 0.5)} ${Y(0)}" stroke="${k % 2 ? '#3a2e7a' : '#5a4aa8'}" stroke-width="${f1(1.1 * s)}" fill="none" stroke-linecap="round"/>`; });
  o += `<path d="M${X(-3)} ${Y(18)} Q${X(-12)} ${Y(14)} ${X(-16)} ${Y(4)} Q${X(-9)} ${Y(10)} ${X(-2)} ${Y(15)}Z" fill="${lgu([[0, '#2a8a7a'], [1, '#1a3a6a']], x, y - 18 * s, x, y)}"/>`;
  o += rep(3, k => `<circle cx="${X(-8 - k * 3)}" cy="${Y(12 - k * 3)}" r="${f1(1.1 * s)}" fill="#ffd060"/><circle cx="${X(-8 - k * 3)}" cy="${Y(12 - k * 3)}" r="${f1(0.5 * s)}" fill="#1a3a8a"/>`);
  o += `<ellipse cx="${x}" cy="${Y(21)}" rx="${f1(5 * s)}" ry="${f1(7.5 * s)}" fill="${skin}" filter="${M.soft(sd)}"/>`;
  o += `<path d="M${X(1)} ${Y(26)} Q${X(1)} ${Y(33)} ${X(4)} ${Y(36)}" stroke="#6a5ac8" stroke-width="${f1(2.4 * s)}" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M${X(2)} ${Y(23)} L${X(6)} ${Y(18)} L${X(7.5)} ${Y(16)}" stroke="#7a6ad8" stroke-width="${f1(1 * s)}" fill="none" stroke-linecap="round"/>`;
  o += `<ellipse cx="${X(5)}" cy="${Y(37)}" rx="${f1(2.6 * s)}" ry="${f1(2 * s)}" fill="${skin}"/><path d="M${X(7)} ${Y(38)} L${X(10.5)} ${Y(36)} L${X(7.2)} ${Y(35.6)}Z" fill="#e8c070"/>`;
  o += `<circle cx="${X(5.8)}" cy="${Y(37.6)}" r="${f1(0.45 * s)}" fill="#ffe08a"/>`;
  o += rep(5, k => `<path d="M${X(4)} ${Y(38.5)} Q${X(1 - k)} ${Y(43 + k * 0.6)} ${X(-3 - k * 1.2)} ${Y(41 - k * 0.8)}" stroke="${['#ff5a3a', '#ffb040', '#ff7a3a', '#ffd060', '#e8402a'][k]}" stroke-width="${f1(0.7 * s)}" fill="none" stroke-linecap="round"/>`);
  return o;
}
// a Stoneborn crouching, side view: a broad rock body, blue crystals along the back, short thick limbs
function tStone(x, y, h, f = 1, sd = 2) {
  const s = h / 30, X = v => f1(x + v * s * f), Y = v => f1(y - v * s);
  return `${shd(x, y, 14 * s, 1.6 * s, 0.6)}
    <path d="M${X(-10)} ${Y(0)} L${X(-9)} ${Y(8)} L${X(-6)} ${Y(8)} L${X(-6)} ${Y(0)}Z M${X(5)} ${Y(0)} L${X(5)} ${Y(9)} L${X(9)} ${Y(9)} L${X(9.5)} ${Y(0)}Z" fill="#4a4038" filter="${M.rock(sd)}"/>
    <path d="M${X(-13)} ${Y(8)} Q${X(-14)} ${Y(22)} ${X(-2)} ${Y(26)} Q${X(10)} ${Y(27)} ${X(13)} ${Y(16)} Q${X(14)} ${Y(7)} ${X(6)} ${Y(6)} Q${X(-4)} ${Y(5)} ${X(-13)} ${Y(8)}Z" fill="${lgu([[0, '#9a8a78'], [0.5, '#6a5c4e'], [1, '#3a322a']], x - 10 * s, y - 26 * s, x + 10 * s, y)}" filter="${M.rock(sd + 1)}"/>
    <path d="M${X(10)} ${Y(18)} Q${X(16)} ${Y(19)} ${X(16)} ${Y(13)} Q${X(14)} ${Y(10)} ${X(11)} ${Y(12)}Z" fill="#7a6a5a" filter="${M.rock(sd + 2)}"/><circle cx="${X(14)}" cy="${Y(15)}" r="${f1(0.7 * s)}" fill="#bfe6ff"/>
    ${rep(5, k => { const bx = -9 + k * 4, by = 21 + Math.sin(k) * 3; return `<path d="M${X(bx - 1.2)} ${Y(by)} L${X(bx)} ${Y(by + 4 + (k % 2) * 2)} L${X(bx + 1.2)} ${Y(by)}Z" fill="${lgu([[0, '#dff6ff'], [1, '#2a7ab8']], x, y - (by + 5) * s, x, y - by * s)}"/>`; })}
    ${glow(x, y - 25 * s, 10 * s, '#5ac8f0', 0.35)}`;
}
// a Mycelari cap seen from the side, violet veined with light (shroom with their colours)
// a banded gas giant (clipped stripes, lit from the top right)
function tGiant(x, y, r, cols = ['#f0d0a0', '#c8804a', '#f4e0b8', '#a86038', '#ecc890', '#d89060', '#f8e8c8']) {
  const id = uid('c'); def(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`);
  return `${glow(x, y, r * 1.25, '#ffc88a', 0.35)}<g clip-path="url(#${id})">${rep(14, k => `<rect x="${x - r}" y="${f1(y - r + k * r / 7)}" width="${2 * r}" height="${f1(r / 7 + 0.6)}" fill="${cols[k % cols.length]}"/>`)}
    <rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="#fff" filter="${cloud('#fff4e0', { f: [0.004, 0.05], seed: r, k: 2, mid: 0.5 })}" opacity="0.35"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${rgu([[0, '#000', 0], [0.7, '#000', 0.15], [1, '#000', 0.75]], x + r * 0.35, y - r * 0.35, r * 1.4)}"/></g>`;
}
const tCap = (x, y, w, h) => shroom(x, y - h, w, h, {});   // (x, ground y)
Object.assign(TPIC, {
  // ------------------------------------------------ Vel'Shari ------------------------------------------------
  vs_rings_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0a1430'], [0.5, '#2a3a7a'], [1, '#c8a8e8']], 0, 0, 0, 200)}"/>
      <path d="M-40 200 Q150 -60 340 200" fill="none" stroke="#c8b0e8" stroke-width="30" opacity="0.35"/>
      <path d="M-40 200 Q150 -60 340 200 L340 230 L-40 230Z" fill="none"/>
      <path d="M-30 200 Q150 -40 330 200" stroke="${lgu([[0, '#e8d8f8'], [1, '#5a4a8a']], 0, 30, 0, 200)}" stroke-width="22" fill="none" filter="${M.metal(3)}"/>
      ${rep(9, k => { const t = 0.08 + k * 0.105, x = f1(-30 + 360 * t), y = f1(200 - 240 * 2 * t * (1 - t) * 1.0); return `<path d="M${x} ${y} l-2 -14 l2 -6 l2 6z" fill="#e8c070" filter="${M.metal(k)}" transform="rotate(${f1((t - 0.5) * 120)} ${x} ${y})"/>`; })}
      ${terrain('M0 200 L0 168 Q150 156 300 168 L300 200Z', ['#3a2e5a', '#5a4a8a', '#8a7ab8', '#c8b8e8'], { seed: 5, ra: 0.4 })}
      ${[[60, 168, 46, 0], [100, 166, 70, 1], [140, 165, 54, 0], [210, 166, 80, 1], [250, 168, 50, 0]].map(([x, y, h, c]) => `${shd(x, y, 8, 2)}<path d="M${x - 6} ${y} L${x - 2} ${y - h} L${x} ${y - h - 10} L${x + 2} ${y - h} L${x + 6} ${y}Z" fill="${lgu([[0, c ? '#ffe9a8' : '#bfe0ff'], [1, c ? '#a8782a' : '#3a5ab8']], x - 6, 0, x + 6, 0)}" filter="${M.metal(x)}"/>${glow(x, y - h - 8, 6, c ? '#ffd060' : '#7fc8ff', 0.6)}`).join('')}
      ${tVel(176, 184, 46, -1, 3)}${tVel(196, 186, 40, 1, 4)}`, { bloom: 0.5, vig: 0.35 });
  },
  vs_rings_game() {
    return P(() => `${space(41, { nebA: 0.2 })}${tLimb(170, PL.earth, '#7fbfff', 9, { clouds: 0.5, night: '#ffcf7a' })}
      <g transform="translate(160 76) rotate(-14)"><ellipse rx="54" ry="14" fill="none" stroke="#3a2e5a" stroke-width="9"/><ellipse rx="54" ry="14" fill="none" stroke="${lgu([[0, '#e8d8f8'], [1, '#6a5aa8']], -54, 0, 54, 0)}" stroke-width="7"/>
      ${rep(16, k => { const a = k / 16 * 6.283; return `<rect x="${f1(Math.cos(a) * 54 - 1)}" y="${f1(Math.sin(a) * 14 - 3)}" width="2" height="4" fill="${k % 2 ? '#ffd060' : '#7fc8ff'}"/>`; })}
      <line x1="-54" y1="0" x2="54" y2="0" stroke="#9a8ac8" stroke-width="0.6"/><line x1="0" y1="-14" x2="0" y2="14" stroke="#9a8ac8" stroke-width="0.6"/><circle r="4" fill="#e8c070" filter="${M.metal(2)}"/></g>
      ${pill(160, 112, "Vel'Shari ring · spinning for gravity")}${badge(SPACEV)}`, { bloom: 0.45 });
  },
  vs_crystal_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#1a1030'], [1, '#3a2a5a']], 0, 0, 0, 200)}"/>${rays(150, -10, 6, 210, '#c8b0ff', 0.12, 0.6)}
      ${terrain('M0 170 Q150 164 300 170 L300 200 L0 200Z', ['#140c20', '#2a1a3a', '#3a2a4a'], { seed: 2, ra: 0.4 })}
      <path d="M118 172 L124 140 L176 140 L182 172Z" fill="${lgu([[0, '#3a3440'], [1, '#08060c']], 118, 0, 182, 0)}" filter="${M.rock(3)}"/><rect x="122" y="136" width="56" height="6" rx="2" fill="#1a161e"/>
      ${glow(150, 96, 50, '#5aa8ff', 0.7)}<path d="M150 62 L166 92 L150 124 L134 92Z" fill="${lgu([[0, '#ffffff'], [0.4, '#9fd8ff'], [1, '#2a5ab8']], 134, 62, 166, 124)}" filter="${glowF(2, 1.4)}"/>
      <path d="M150 62 L150 124 M134 92 L166 92" stroke="#fff" stroke-width="0.5" opacity="0.7"/>
      ${rep(14, k => `<text x="${f1(110 + (k % 7) * 13)}" y="${f1(56 + Math.floor(k / 7) * 76)}" fill="#bfe6ff" font-size="6" opacity="0.6" font-family="serif">${'⟡◈⟢⬡⟡◇⬢'[k % 7]}</text>`)}
      <path d="M232 172 L236 154 L262 154 L266 172Z" fill="#2a2630" filter="${M.rock(5)}"/>
      <path d="M249 116 L258 132 L249 150 L240 132Z" fill="${lgu([[0, '#9a9aa0'], [1, '#4a4a50']], 240, 116, 258, 150)}"/><path d="M247 120 L252 132 L246 140 L250 148" stroke="#1a1a1e" stroke-width="1" fill="none"/>
      ${tVel(66, 186, 64, 1, 6)}${cap('A contract crystal (left) and one whose deal was broken (right)')}`, { bloom: 0.55, vig: 0.4 });
  },
  vs_crystal_game() {
    return P(() => `${tG('desert', 81, { w: 200 })}${water(200, 0, 100, 200, 6)}
      ${ao(120, 100, 14)}${box(108, 90, 24, 20, 3, '#2a2630', '#0e0c12', { f: vol(2) })}${glow(120, 96, 16, '#5aa8ff', 0.8)}<path d="M120 84 L126 95 L120 106 L114 95Z" fill="#bfe6ff"/>
      ${ao(60, 150, 10)}${box(50, 142, 20, 16, 3, '#2a2630', '#0e0c12', { f: vol(3) })}<path d="M60 138 L64 146 L60 154 L56 146Z" fill="#8a8a90"/><path d="M59 140 L61 146 L58 150" stroke="#1a1a1e" stroke-width="0.7" fill="none"/>
      ${ao(176, 60, 12)}${dome(176, 60, 12, ['#ffe9a8', '#c8a24a', '#5a4a20'], { f: M.metal(2) })}${glow(176, 60, 6, '#5aa8ff', 0.7)}
      ${call(120, 84, 120, 40, 'Contract vault · deal kept')}${call(60, 138, 110, 178, 'broken deal · no ring trades with you')}${call(176, 50, 240, 30, 'bazaar dome')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  vs_fusion_at() {
    return P(() => `${space(43, { neb: '#5a3a8a' })}${tSun(270, 30, 6, '#fff6d8', '#ffd27a', 0.5)}
      <g transform="translate(40 120) rotate(-12)">
        <path d="M0 -3 L170 -3 L170 3 L0 3Z" fill="#8f98a2" filter="${M.metal(2)}"/>
        ${rep(10, k => `<rect x="${12 + k * 15}" y="-12" width="12" height="24" rx="1.5" fill="${['#c8a24a', '#6a5aa8', '#a8782a', '#3a5ab8'][k % 4]}" filter="${M.metal(k + 3)}"/>`)}
        <path d="M170 -10 L196 -6 Q206 0 196 6 L170 10Z" fill="#e8c070" filter="${M.metal(4)}"/><rect x="186" y="-2" width="6" height="2" fill="#7fc8ff"/>
        <path d="M0 -8 L-14 -10 L-14 10 L0 8Z" fill="#5a626c" filter="${M.metal(6)}"/>
        <path d="M-14 -6 L-90 0 L-14 6Z" fill="#bfe0ff" filter="${glowF(3, 2)}"/><path d="M-14 -3 L-60 0 L-14 3Z" fill="#fff"/>
      </g>`, { bloom: 0.55 });
  },
  vs_fusion_game() {
    return P(() => tStarMap(45, `
      <circle cx="60" cy="150" r="3.5" fill="#ffd27a"/>${tMapLabel(60, 166, 'Ring market', '#e8d8ff')}
      <circle cx="244" cy="54" r="3.5" fill="#ffe08a"/>${tMapLabel(244, 42, 'Your colony', '#f2c14e')}
      <path d="M64 146 Q150 120 240 58" stroke="#e8c070" stroke-width="1.2" stroke-dasharray="1.5 3" fill="none"/>
      <rect x="140" y="110" width="12" height="5" rx="1" fill="#c8a24a"/><path d="M140 112.5 L132 112.5" stroke="#bfe0ff" stroke-width="1.6"/>
      ${tMapLabel(146, 102, "Vel'Shari freighter · 25 min · 3,000 cargo", '#e8d8ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  vs_caravan_at() {
    return P(() => `${space(47, { neb: '#4a2a7a' })}${tSun(40, 160, 10, '#fff6d8', '#ffb27a', 0.6)}
      <g transform="translate(170 90) rotate(-20)">
        <ellipse rx="96" ry="34" fill="none" stroke="#2a2040" stroke-width="16"/><ellipse rx="96" ry="34" fill="none" stroke="${lgu([[0, '#f0e0ff'], [0.5, '#9a8ac8'], [1, '#3a2e5a']], -96, 0, 96, 0)}" stroke-width="12" filter="${M.metal(3)}"/>
        ${rep(36, k => { const a = k / 36 * 6.283; return `<rect x="${f1(Math.cos(a) * 96 - 1)}" y="${f1(Math.sin(a) * 34 - 6)}" width="2" height="${Math.sin(a) < 0 ? 4 : 7}" fill="${k % 3 ? '#ffd060' : '#7fc8ff'}" opacity="0.9"/>`; })}
        ${rep(6, k => { const a = k * 1.047; return `<line x1="0" y1="0" x2="${f1(Math.cos(a) * 96)}" y2="${f1(Math.sin(a) * 34)}" stroke="#7a6aa8" stroke-width="1"/>`; })}
        <ellipse rx="12" ry="8" fill="#e8c070" filter="${M.metal(5)}"/>${glow(0, 0, 14, '#ffd060', 0.6)}
        ${rep(4, k => `<rect x="${-30 + k * 16}" y="${-2 + (k % 2) * 3}" width="8" height="3" fill="#c8a24a"/>`)}
      </g>
      <path d="M40 60 Q60 50 80 56" stroke="#e8d8ff" stroke-width="0.4" fill="none" opacity="0.6"/>`, { bloom: 0.55 });
  },
  vs_caravan_game() {
    return P(() => tStarMap(49, `
      <path d="M40 160 Q100 110 150 100 Q210 90 260 40" stroke="#c8a8ff" stroke-width="0.8" stroke-dasharray="1 3" fill="none" opacity="0.8"/>
      ${[[40, 160], [150, 100], [260, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ffd27a"/>`).join('')}
      <ellipse cx="116" cy="114" rx="8" ry="3.4" fill="none" stroke="#e8c070" stroke-width="1.6"/><circle cx="116" cy="114" r="1.4" fill="#7fc8ff"/>
      ${tMapLabel(116, 130, "Vel'Shari caravan-ring · next stop in 40 min", '#e8d8ff')}${tMapLabel(150, 92, 'market for 1 hour', '#f2c14e')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  vs_broker_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#2a1a40'], [1, '#6a4a7a']], 0, 0, 0, 200)}"/>
      <path d="M20 200 L20 60 Q150 -10 280 60 L280 200Z" fill="#e8c070" opacity="0.12"/>${rays(150, 0, 5, 200, '#ffe0a0', 0.12, 0.5)}
      ${terrain('M0 176 Q150 170 300 176 L300 200 L0 200Z', ['#2a1a2a', '#4a3040', '#6a4a5a'], { seed: 3, ra: 0.4 })}
      ${tVel(150, 178, 70, 1, 8)}
      ${glow(150, 110, 18, '#5aa8ff', 0.8)}<path d="M150 98 L157 110 L150 122 L143 110Z" fill="#bfe6ff" filter="${glowF(1.5, 1.4)}"/>
      ${tStone(62, 180, 34, 1, 5)}
      ${tFig(242, 182, 62, { suit: '#c8d2dc', face: 1, helmet: false, skin: '#c89a78' })}
      ${cap('A Vel\'Shari broker holds the treaty crystal between two peoples')}`, { bloom: 0.5, vig: 0.4 });
  },
  vs_broker_game() {
    return P(() => `${tG('grass', 85)}${tRoad('M0 120 Q150 100 300 110', 3)}
      ${tTown(70, 96, 7)}${tTown(232, 104, 9, { col: '#4a6ab8' })}
      ${ao(150, 70, 12)}${dome(150, 70, 12, ['#ffe9a8', '#c8a24a', '#5a4a20'], { f: M.metal(3) })}${glow(150, 70, 6, '#5aa8ff', 0.7)}
      <path d="M84 96 Q120 70 140 70" stroke="#e8d8ff" stroke-width="0.9" stroke-dasharray="2 2" fill="none"/><path d="M218 104 Q180 70 160 70" stroke="#e8d8ff" stroke-width="0.9" stroke-dasharray="2 2" fill="none"/>
      ${pill(150, 150, "Peace brokered by the Vel'Shari · fee 200 gold")}${call(150, 58, 150, 30, 'bazaar dome')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Lumen ------------------------------------------------
  lu_photonic_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#2a1404'], [1, '#6a3a10']], 0, 0, 0, 200)}"/>
      ${glow(150, 100, 110, '#ffb040', 0.5)}
      <path d="M70 110 Q150 0 230 110 Q150 140 70 110Z" fill="${rgu([[0, '#fff4c0', 0.5], [1, '#f0b040', 0.1]], 150, 80, 90)}" stroke="#ffe8a0" stroke-width="0.8"/>
      ${rep(26, k => { seedAt(k + 5); const x1 = rr(90, 210), y1 = rr(60, 110), x2 = rr(90, 210), y2 = rr(60, 110); return `<path d="M${f1(x1)} ${f1(y1)} Q150 ${f1(rr(50, 120))} ${f1(x2)} ${f1(y2)}" stroke="${rnd() < 0.5 ? '#fff4c0' : '#9fe8ff'}" stroke-width="${f1(rr(0.3, 0.9))}" fill="none" filter="${glowF(1, 2)}" opacity="0.85"/>`; })}
      ${rep(9, k => { seedAt(k + 40); const x = rr(100, 200), y = rr(64, 106); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#fff" filter="${glowF(1.5, 2)}"/>`; })}
      ${rep(30, k => `<path d="M${80 + k * 5} 116 q${(k % 3) - 1} 30 ${(k % 5) - 2} 70" stroke="#ffd88a" stroke-width="0.4" fill="none" opacity="0.6"/>`)}
      ${cap('Inside a Lumen: thought as threads of light')}`, { bloom: 0.65, vig: 0.45 });
  },
  lu_photonic_game() {
    return P(() => `${tG('cloud', 87)}<rect width="300" height="200" fill="#fff" filter="${cloud('#fff4e0', { f: [0.006, 0.05], seed: 3, k: 2, mid: 0.5 })}" opacity="0.4"/>
      ${[[90, 80], [150, 120], [210, 70], [230, 140]].map(([x, y], k) => `${ao(x, y + 8, 12, 8, 0.25)}${dome(x, y, 10, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(k) })}${tHoney(x, y, 10, 10, '#fff0a0', 0.4)}`).join('')}
      ${[[90, 80, 150, 120], [150, 120, 210, 70], [150, 120, 230, 140], [210, 70, 230, 140]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#fff4c0" stroke-width="1" filter="${glowF(1, 2)}"/>`).join('')}
      ${call(150, 110, 120, 170, 'light-mind link (no wires, no metal)')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  lu_storm_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#1a0e04'], [0.5, '#4a2a10'], [1, '#8a5a2a']], 0, 0, 0, 200)}"/>
      ${clouds('#c88a4a', '#3a1a08', { f: [0.01, 0.05], seed: 6, k: 2.4, mid: 0.5 }, [0, 0, 300, 90])}
      <path d="M120 40 L112 80 L126 82 L104 140" stroke="#e8f4ff" stroke-width="2.2" fill="none" filter="${glowF(3, 2)}"/><path d="M120 40 L112 80 L126 82 L104 140" stroke="#fff" stroke-width="0.8" fill="none"/>
      <path d="M112 80 L94 104" stroke="#e8f4ff" stroke-width="1" fill="none" filter="${glowF(2, 2)}"/>
      ${glow(104, 146, 20, '#bfe6ff', 0.8)}
      ${zooid(104, 160, 16, '#ffb040', 1, 3)}${zooid(180, 150, 12, '#ffb040', 0.9, 4)}${zooid(240, 166, 10, '#ffb040', 0.8, 5)}
      ${rep(6, k => `<path d="M104 150 Q${80 + k * 8} 120 ${100 + k * 3} 104" stroke="#9fe8ff" stroke-width="0.4" fill="none" opacity="0.8"/>`)}
      ${clouds('#f0c890', '#6a3a14', { f: [0.012, 0.06], seed: 9, k: 2, mid: 0.55 }, [0, 170, 300, 30])}`, { bloom: 0.6, vig: 0.4 });
  },
  lu_storm_game() {
    return P(() => `${tG('cloud', 89)}<rect width="300" height="200" fill="#3a2010" opacity="0.35"/><rect width="300" height="200" fill="#fff" filter="${cloud('#6a3a14', { f: [0.008, 0.05], seed: 5, k: 2.2, mid: 0.5 })}" opacity="0.5"/>
      <path d="M150 40 L140 80 L156 82 L136 120" stroke="#e8f4ff" stroke-width="1.6" fill="none" filter="${glowF(2, 2)}"/>
      ${ao(136, 132, 14)}${dome(136, 128, 12, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(3) })}${ringsOut(136, 128, 14, 3, 6, '#9fe8ff', 0.6)}
      ${pill(136, 160, 'Storm harvest · +30 MW while the storm lasts')}${call(150, 60, 220, 50, 'lightning')}${badge(IN)}`, { bloom: 0.5, vig: 0.3, grain: 0.03 });
  },
  lu_lattice_at() {
    return P(() => `${tSky(['#5a2a10', '#c87a3a', '#f0c888'], 200)}
      ${clouds('#fff4e0', '#c88a4a', { f: [0.008, 0.05], seed: 2, k: 2, mid: 0.5 }, [0, 130, 300, 70])}
      <path d="M30 70 Q150 30 270 70 Q150 110 30 70Z" fill="none" stroke="#ffe08a" stroke-width="1"/>
      ${tHoney(150, 70, 120, 34, '#ffe08a', 0.9)}${glow(150, 70, 120, '#ffd060', 0.25)}
      ${rep(9, k => zooid(54 + k * 24, 96 + Math.sin(k) * 6, 8 + (k % 3) * 2, '#ffb040', 0.9, k + 2))}
      ${rep(9, k => `<line x1="${54 + k * 24}" y1="${f1(88 + Math.sin(k) * 6)}" x2="${54 + k * 24}" y2="${f1(70 + Math.abs(k - 4) * 3)}" stroke="#ffe08a" stroke-width="0.6"/>`)}`, { bloom: 0.55, vig: 0.4 });
  },
  lu_lattice_game() {
    return P(() => `${tG('cloud', 91)}<rect width="300" height="200" fill="#fff" filter="${cloud('#fff4e0', { f: [0.006, 0.05], seed: 8, k: 2, mid: 0.5 })}" opacity="0.4"/>
      ${ao(150, 104, 70, 50, 0.2)}<ellipse cx="150" cy="100" rx="70" ry="50" fill="#ffe08a" opacity="0.15"/>${tHoney(150, 100, 70, 50, '#c8902a', 0.8)}
      ${rep(7, k => { const a = k * 0.9, x = 150 + Math.cos(a) * 40, y = 100 + Math.sin(a) * 28; return dome(x, y, 7, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(k) }); })}${dome(150, 100, 10, ['#fff4c0', '#f0b040', '#8a4a10'], { f: M.soft(9) })}
      ${call(150, 52, 150, 24, 'Lumen colony on its honeycomb lattice')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  lu_sail_at() {
    return P(() => `${tSky(['#02040c', '#1a1430', '#8a4a2a'], 200)}${stars(60, 5, { h: 110 })}
      ${clouds('#f0c890', '#6a3a14', { f: [0.008, 0.05], seed: 4, k: 2, mid: 0.5 }, [0, 150, 300, 50])}
      ${rep(5, k => `${glow(80 + k * 30, 166, 8, '#ffb040', 0.7)}<circle cx="${80 + k * 30}" cy="166" r="2.2" fill="#fff4c0"/>`)}
      ${rep(5, k => tBeam(80 + k * 30, 164, 196, 50, '#ff8a6a', 0.6))}
      <path d="M170 30 Q196 18 222 30 Q214 56 196 64 Q178 56 170 30Z" fill="${lgu([[0, '#ffffff', 0.9], [1, '#c8d8ff', 0.5]], 170, 20, 222, 60)}" stroke="#fff" stroke-width="0.6"/>
      ${zooid(196, 76, 6, '#ffb040', 1, 7)}<path d="M196 64 L196 70" stroke="#fff" stroke-width="0.5"/>`, { bloom: 0.6, vig: 0.4 });
  },
  lu_sail_game() {
    return P(() => `${space(93, { nebA: 0.15 })}${tGiant(80, 150, 90)}
      ${tBeam(110, 70, 220, 40, '#ff8a6a', 0.8)}<path d="M216 34 L232 32 L228 48Z" fill="#e8f0ff"/>
      ${tMapLabel(226, 60, 'Lumen light-sail · leaving the giant', '#ffe0a0')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  // ------------------------------------------------ Stoneborn ------------------------------------------------
  st_diamond_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#14100c'], [1, '#2a221a']], 0, 0, 0, 200)}"/>
      <rect x="90" y="20" width="120" height="40" fill="#4a4038" filter="${M.rock(4)}"/><rect x="90" y="140" width="120" height="40" fill="#4a4038" filter="${M.rock(5)}"/>
      <rect x="120" y="60" width="60" height="16" fill="#8f98a2" filter="${M.metal(3)}"/><rect x="120" y="124" width="60" height="16" fill="#8f98a2" filter="${M.metal(4)}"/>
      ${glow(150, 100, 40, '#bfe6ff', 0.8)}<path d="M150 82 L166 100 L150 118 L134 100Z" fill="${lgu([[0, '#ffffff'], [0.5, '#dff6ff'], [1, '#7fc8f0']], 134, 82, 166, 118)}" filter="${glowF(2, 1.4)}"/>
      <path d="M134 100 H166 M150 82 L144 100 L150 118 L156 100Z" stroke="#fff" stroke-width="0.5" fill="none"/>
      ${tStone(50, 190, 48, 1, 6)}${tStone(250, 190, 44, -1, 7)}${cap('A diamond grown under crushing pressure')}`, { bloom: 0.55, vig: 0.45 });
  },
  st_diamond_game() {
    return P(() => `${tG('rock', 95)}
      ${box(110, 80, 50, 40, 12, '#6a5c4e', '#2a221a', { f: vol(4) })}${rep(4, k => `<rect x="${118 + k * 10}" y="86" width="6" height="6" fill="#4a4038"/>`)}${glow(135, 100, 10, '#bfe6ff', 0.8)}
      ${crystals(200, 140, 6, 6, 3)}${crystals(70, 150, 5, 5, 8)}
      ${call(135, 80, 135, 40, 'Diamond press (Stoneborn)')}${call(200, 140, 250, 176, 'diamond tools: mines dig faster')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  st_tectonic_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#1a2a4a'], [0.4, '#4a6a8a'], [1, '#8a9aa8']], 0, 0, 0, 80)}"/>
      <path d="M0 70 L140 64 L150 80 L160 66 L300 72 L300 200 L0 200Z" fill="#5a4a3a" filter="${M.rock(3)}"/>
      ${rep(5, k => `<path d="M0 ${90 + k * 22} L138 ${86 + k * 22} M162 ${90 + k * 22} L300 ${94 + k * 22}" stroke="${['#7a6248', '#6a5440', '#5a4636', '#8a3a1a', '#aa4a1a'][k]}" stroke-width="12" opacity="0.6"/>`)}
      <path d="M150 80 L146 200" stroke="#ff7a2a" stroke-width="5" filter="${glowF(3, 2)}"/><path d="M150 80 L146 200" stroke="#ffd88a" stroke-width="1.2"/>
      ${rep(4, k => `<rect x="${126 + k * 14}" y="${96 + k * 20}" width="6" height="24" fill="#2a6ab8" filter="${glowF(1.5, 1.4)}"/>`)}
      ${tStone(70, 70, 34, 1, 8)}${tStone(220, 72, 30, -1, 9)}${cap('Stoneborn pins hold a fault still, deep in the crust')}`, { bloom: 0.5, vig: 0.4 });
  },
  st_tectonic_game() {
    return P(() => `${tG('rock', 97)}
      ${crackGlow('M40 20 L80 70 L120 90 L170 120 L230 170 L270 190', '#ff7a2a', '#ffd88a', 1.4)}
      ${rep(6, k => { const x = 60 + k * 36, y = 44 + k * 26; return `${ao(x, y, 4)}<rect x="${x - 2}" y="${y - 8}" width="4" height="8" fill="#2a6ab8"/>${glow(x, y - 8, 5, '#5ac8f0', 0.8)}`; })}
      ${tTown(230, 80, 5)}${pill(150, 182, 'Fault held quiet · no earthquakes near your towns')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  st_quake_at() {
    return P(() => `${tSky(['#3a3030', '#7a6050', '#c8a888'], 120)}
      ${terrain('M0 120 L300 116 L300 200 L0 200Z', ['#3a2a20', '#5a4232', '#7a5a42'], { seed: 4, ra: 0.5 })}
      ${[[40, 118, 30, 26, -8], [80, 116, 24, 40, 6], [210, 116, 28, 34, -10], [250, 118, 22, 24, 12]].map(([x, y, w, h, r], k) => `<g transform="rotate(${r} ${x + w / 2} ${y})">${tBlock(x, y, w, h, ['#c8b8a0', '#7a6a58'], '#3a2a1a', k)}</g>`).join('')}
      <path d="M150 116 L140 140 L160 150 L144 176 L158 200" stroke="#000" stroke-width="7" fill="none"/><path d="M150 116 L140 140 L160 150 L144 176 L158 200" stroke="#ff6a1a" stroke-width="2" fill="none" filter="${glowF(2, 2)}"/>
      <rect y="70" width="300" height="60" fill="#fff" filter="${cloud('#a8907a', { f: 0.03, seed: 7, k: 2, mid: 0.55 })}" opacity="0.7"/>
      ${ringsOut(150, 130, 20, 4, 24, '#ffe0c0', 0.4, 1, 0.25)}`, { bloom: 0.45, vig: 0.45 });
  },
  st_quake_game() {
    return P(() => `${tG('grass', 99)}${tTown(160, 100, 11, { col: '#4a6ab8' })}
      ${crackGlow('M60 40 L110 80 L160 100 L200 130 L240 170', '#ff6a1a', '#ffd88a', 1.6)}${crackGlow('M160 100 L190 70 L230 60', '#ff6a1a', '#ffd88a', 1)}
      ${ringsOut(160, 100, 12, 4, 14, '#ffe0c0', 0.5, 0.8)}
      ${pill(160, 150, 'Stoneborn quake · enemy town loses buildings')}${badge(IN)}`, { bloom: 0.45, vig: 0.25, grain: 0.03 });
  },
  // ------------------------------------------------ Mycelari ------------------------------------------------
  my_decay_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#0e140c'], [1, '#22301c']], 0, 0, 0, 200)}"/>
      ${terrain('M0 150 Q150 144 300 150 L300 200 L0 200Z', ['#1a1a10', '#2a2a18', '#3a3a22'], { seed: 6, ra: 0.5 })}
      <path d="M90 150 L100 110 L180 104 L200 150Z" fill="${lgu([[0, '#a8603a'], [1, '#4a2a1a']], 90, 0, 200, 0)}" filter="${M.metal(5)}"/><circle cx="120" cy="150" r="14" fill="#3a2a20" stroke="#6a4a30" stroke-width="3"/><circle cx="172" cy="150" r="14" fill="#3a2a20" stroke="#6a4a30" stroke-width="3"/>
      <rect x="90" y="100" width="110" height="52" fill="#fff" filter="${cloud('#6a3a1a', { f: 0.08, seed: 3, k: 2.5, mid: 0.45 })}" opacity="0.6"/>
      ${web(150, 160, -1.57, 50, 5, 4, '#e8dcff', 0.7)}${web(100, 160, -1.2, 40, 4, 7, '#e8dcff', 0.6)}${web(200, 160, -1.9, 40, 4, 9, '#e8dcff', 0.6)}
      ${glow(150, 130, 40, '#b88aff', 0.3)}${tCap(40, 164, 18, 22)}${tCap(260, 166, 14, 16)}${cap('Mycelium eating an old machine down to its elements')}`, { bloom: 0.5, vig: 0.45 });
  },
  my_decay_game() {
    return P(() => `${tG('alien', 101)}
      ${ao(150, 100, 22)}${rep(14, k => { seedAt(k + 3); return `<rect x="${f1(rr(130, 166))}" y="${f1(rr(84, 112))}" width="5" height="4" fill="${rnd() < 0.5 ? '#8a6a4a' : '#5a5a62'}"/>`; })}
      ${web(150, 100, 0, 40, 4, 5, '#e8dcff', 0.6)}${web(150, 100, 3.14, 40, 4, 6, '#e8dcff', 0.6)}${web(150, 100, 1.6, 30, 3, 8, '#e8dcff', 0.5)}
      ${pill(150, 150, 'Waste heap broken down · +20 iron')}${call(150, 84, 150, 40, 'Mycelari decay')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  my_medicine_at() {
    return P(() => `<rect width="300" height="200" fill="${lgu([[0, '#14201a'], [1, '#2a3a2a']], 0, 0, 0, 200)}"/>
      ${terrain('M0 164 Q150 158 300 164 L300 200 L0 200Z', ['#1a2416', '#2a3620', '#3a462a'], { seed: 8, ra: 0.5 })}
      ${tCap(150, 170, 40, 60)}
      ${rep(7, k => `${glow(80 + k * 24, 120 - (k % 3) * 10, 8, '#c8ffb0', 0.6)}<ellipse cx="${80 + k * 24}" cy="${120 - (k % 3) * 10}" rx="3" ry="4.4" fill="#e8ffd8" opacity="0.9"/>`)}
      ${tFig(250, 184, 50, { suit: '#c8d2dc', face: 1, helmet: true })}
      <path d="M232 154 Q200 130 176 120" stroke="#c8ffb0" stroke-width="0.6" stroke-dasharray="2 2" fill="none"/>${cap('Mycelari cures, grown to order')}`, { bloom: 0.55, vig: 0.45 });
  },
  my_medicine_game() {
    return P(() => `${tG('grass', 103)}${tTown(150, 100, 13)}${ringsOut(150, 100, 22, 3, 10, '#c8ffb0', 0.6, 1)}
      ${pill(150, 150, 'Plague cured · people grow 15% faster')}${call(150, 78, 150, 40, 'Mycelari medicine')}${badge(IN)}`, { bloom: 0.4, vig: 0.25, grain: 0.03 });
  },
  my_spores_at() {
    return P(() => `${tSky(['#02040c', '#1a1a3a', '#4a3a5a'], 200)}${stars(60, 9, { h: 120 })}
      ${terrain('M0 170 Q150 160 300 170 L300 200 L0 200Z', ['#1a1420', '#2a2034', '#3a2a44'], { seed: 2, ra: 0.5 })}
      ${tCap(120, 172, 50, 90)}${tCap(200, 174, 30, 54)}
      ${rep(8, k => { const x = 120 + k * 12, y = 70 - k * 8; return `${glow(x, y, 6, '#b88aff', 0.7)}<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.4" fill="#e8dcff" transform="rotate(30 ${x} ${y})"/>`; })}
      <path d="M120 80 Q170 40 230 0" stroke="#c8a8ff" stroke-width="0.5" stroke-dasharray="2 3" fill="none"/>${cap('Seed pods thrown into space')}`, { bloom: 0.55, vig: 0.45 });
  },
  my_spores_game() {
    return P(() => `${space(105, { nebA: 0.15 })}${planet(150, 110, 70, { pal: PL.rock, atmo: '#c8c8c8', seed: 7, f: 30 })}
      ${[[130, 90, 14], [170, 120, 10], [140, 140, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5a9a4a" opacity="0.7" filter="${bl(2)}"/>`).join('')}
      ${rep(4, k => `<ellipse cx="${60 + k * 14}" cy="${40 + k * 10}" rx="2" ry="3" fill="#e8dcff" transform="rotate(40 ${60 + k * 14} ${40 + k * 10})"/>`)}
      ${tMapLabel(150, 194, 'A dead world greening, centuries early', '#c8ffb0')}${badge(SPACEV)}`, { bloom: 0.45 });
  },
});
