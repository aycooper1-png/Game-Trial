// Ability pictures, part 1: the monsters (Kraal swarm, Void Leviathans, Gravemaw, Bloom). Each ability has
// "<id>_at" (the ability in action) and "<id>_game" (as the player would see it in the game).
'use strict';
const kSwarm = (n, sd, box, s0 = 0.14, s1 = 0.26) => { seedAt(sd); return rep(n, () => { const x = rr(box[0], box[2]), y = rr(box[1], box[3]), s = rr(s0, s1); return kraal(x, y, s, sd, { shadow: false, far: true }); }); };
const kDots = (n, sd, box, col = '#2a1a08') => { seedAt(sd); return rep(n, () => `<ellipse cx="${f1(rr(box[0], box[2]))}" cy="${f1(rr(box[1], box[3]))}" rx="1.6" ry="1.1" fill="${col}"/>`); };
const kStain = (d) => `<path d="${d}" fill="#3a2a14" opacity="0.45" filter="${bl(3)}"/><path d="${d}" fill="#5a4426" opacity="0.35"/>`;
Object.assign(TPIC, {
  // ------------------------------------------------ Kraal ------------------------------------------------
  kr_strip_at() {
    return P(() => `${tSky(['#6a4a2a', '#b88a4a', '#e8c890'], 120)}
      ${terrain('M0 120 L300 116 L300 200 L0 200Z', ['#5a7a3a', '#6a8a42', '#7a9a4a'], { seed: 2, ra: 0.5 })}
      <path d="M0 200 L0 140 Q80 130 150 150 Q210 170 300 150 L300 200Z" fill="#3a2a18" filter="${M.rock(3)}"/>
      ${kSwarm(40, 5, [10, 140, 290, 196], 0.12, 0.22)}${rep(6, k => `<path d="M${40 + k * 44} 120 l-4 -22 l4 -6 l4 6z" fill="#3a6a2a"/>`)}
      ${cap('Workers strip the land bare behind the army')}`, { bloom: 0.35, vig: 0.45 });
  },
  kr_strip_game() {
    return P(() => `${tG('grass', 201)}${kStain('M0 200 L0 90 Q60 70 110 100 Q150 120 190 96 Q240 70 300 100 L300 200Z')}${kDots(160, 4, [0, 100, 300, 200])}
      ${pill(150, 70, 'Stripped bare: farms and forests gone')}${badge(IN)}`, { bloom: 0.3, vig: 0.25, grain: 0.03 });
  },
  kr_acid_at() {
    return P(() => `${tSky(['#3a2a1a', '#6a4a2a', '#a8784a'], 130)}${terrain('M0 160 L300 154 L300 200 L0 200Z', ['#4a3a2a', '#5a4a34', '#6a5a40'], { seed: 4, ra: 0.5 })}
      <rect x="196" y="90" width="40" height="70" fill="#9a8a78" filter="${M.rock(5)}"/><rect x="196" y="110" width="40" height="24" fill="#6aff3a" opacity="0.35" filter="${bl(3)}"/>
      <path d="M200 112 Q210 120 206 134 L218 132 Q214 118 222 110Z" fill="#2a2018"/>
      ${kraal(120, 150, 1.4, 9)}<path d="M62 120 Q130 90 198 120" stroke="#9aff4a" stroke-width="5" fill="none" opacity="0.6" filter="${glowF(3, 2)}"/><path d="M62 120 Q130 90 198 120" stroke="#e8ffb0" stroke-width="1.4" fill="none"/>
      ${rep(8, k => `<circle cx="${200 + (k % 4) * 8}" cy="${136 + Math.floor(k / 4) * 10}" r="1.6" fill="#9aff4a"/>`)}${cap('Acid eats through the wall')}`, { bloom: 0.5, vig: 0.45 });
  },
  kr_acid_game() {
    return P(() => `${tG('grass', 203)}
      <path d="M150 0 L150 200" stroke="#9aa3ad" stroke-width="8"/><path d="M150 0 L150 200" stroke="#c8ccd2" stroke-width="5"/>
      <rect x="144" y="86" width="12" height="28" fill="#4a5a2a"/>${glow(150, 100, 20, '#9aff4a', 0.5)}
      ${kStain('M0 40 Q80 60 146 100 Q80 140 0 160Z')}${kDots(80, 6, [10, 60, 140, 140])}
      ${call(150, 100, 220, 60, 'acid · wall breached')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  kr_tunnel_at() {
    return P(() => `${tSky(['#3a3a4a', '#6a6a7a', '#a8a8b0'], 90)}
      <path d="M0 90 L300 90 L300 200 L0 200Z" fill="#5a4632" filter="${M.rock(6)}"/>
      <rect x="140" y="40" width="22" height="52" fill="#9aa3ad" filter="${M.rock(2)}"/>
      <path d="M20 200 Q60 120 120 130 Q170 150 200 110 Q220 90 230 90" stroke="#1a1006" stroke-width="18" fill="none"/>
      ${kSwarm(10, 11, [60, 120, 200, 150], 0.1, 0.16)}
      <path d="M220 92 Q232 72 246 90" fill="#1a1006"/>${kraal(244, 88, 0.6, 12)}${cap('They dig under the wall and come up behind it')}`, { bloom: 0.35, vig: 0.45 });
  },
  kr_tunnel_game() {
    return P(() => `${tG('grass', 205)}
      <path d="M150 0 L150 200" stroke="#9aa3ad" stroke-width="8"/><path d="M150 0 L150 200" stroke="#c8ccd2" stroke-width="5"/>
      <path d="M40 100 Q100 120 200 110" stroke="#000" stroke-width="3" stroke-dasharray="4 4" opacity="0.5" fill="none"/>
      ${ao(206, 110, 10)}<circle cx="206" cy="110" r="8" fill="#1a1006"/>${kDots(40, 8, [196, 96, 260, 130])}
      ${call(206, 102, 240, 60, 'they came up behind the wall!')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  kr_mound_at() {
    return P(() => `${tSky(['#4a2a1a', '#8a5a2a', '#c8904a'], 120)}${terrain('M0 160 L300 156 L300 200 L0 200Z', ['#2a1a08', '#3a2810', '#4a3418'], { seed: 6, ra: 0.5 })}
      <path d="M90 162 Q120 40 150 30 Q180 40 210 162Z" fill="${lgu([[0, '#6a4a24'], [1, '#2a1a08']], 90, 0, 210, 0)}" filter="${M.rock(4)}"/>
      ${rep(5, k => `<rect x="${126 + k * 10}" y="${40 + k * 4}" width="4" height="12" fill="#1a1006"/>`)}${rep(3, k => tSteam(130 + k * 20, 36, 40, k, '#c8a888', 0.4))}
      ${kSwarm(24, 13, [60, 150, 260, 196], 0.12, 0.24)}${cap('A spawning mound pours out more of them')}`, { bloom: 0.35, vig: 0.45 });
  },
  kr_mound_game() {
    return P(() => `${tG('grass', 207)}${kStain('M40 200 L60 60 Q150 20 240 60 L260 200Z')}
      ${ao(150, 100, 22)}${dome(150, 100, 20, ['#8a6a3a', '#4a3010', '#1a1006'], { f: M.rock(3) })}${kDots(120, 9, [60, 60, 240, 190])}
      ${call(150, 80, 150, 30, 'spawning mound · +40 a minute')}<rect x="232" y="164" width="40" height="13" rx="3" fill="rgba(8,12,20,0.85)"/>${T(252, 174, '☣ 2,400', '#ffb040', 8, 'middle', 800)}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  kr_mind_at() {
    return P(() => `${tSky(['#2a1a10', '#5a3a1a', '#a8703a'], 110)}${terrain('M0 110 L300 106 L300 200 L0 200Z', ['#4a3a24', '#5a4a2e', '#6a5a3a'], { seed: 8, ra: 0.5 })}
      ${[[70, 140], [150, 170], [230, 140]].map(([x, y], k) => `<path d="M${x} ${y} Q150 ${120 + k * 4} 150 112" stroke="#ffb040" stroke-width="0.6" stroke-dasharray="2 3" fill="none" opacity="0.7"/>${kSwarm(14, 20 + k, [x - 30, y - 14, x + 30, y + 14], 0.1, 0.18)}`).join('')}
      <path d="M90 112 L210 112" stroke="#c8ccd2" stroke-width="4"/>${cap('One mind: feint left, flank right, rush the thin spot')}`, { bloom: 0.35, vig: 0.45 });
  },
  kr_mind_game() {
    return P(() => `${tG('grass', 209)}
      <path d="M0 60 L300 60" stroke="#c8ccd2" stroke-width="5"/>${tTroops(60, 40, '400')}${tTroops(240, 40, '80')}
      ${kStain('M180 200 Q200 120 240 70 Q260 120 300 200Z')}${kStain('M20 200 Q40 150 60 120 Q80 150 100 200Z')}${kDots(60, 11, [190, 90, 290, 190])}
      <path d="M240 140 L240 72" stroke="#ff4a3a" stroke-width="2"/><path d="M234 80 L240 70 L246 80" stroke="#ff4a3a" stroke-width="2" fill="none"/>
      ${call(60, 130, 80, 180, 'feint')}${call(240, 100, 150, 120, 'main rush at your weakest fort')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  kr_rock_at() {
    return P(() => `${space(211, { neb: '#5a2a1a' })}${tLimb(176, PL.green, '#9fd88a', 3, { clouds: 0.4 })}
      <g transform="translate(120 70) rotate(30)"><ellipse rx="34" ry="24" fill="#4a3a2a" filter="${M.rock(7)}"/>${rep(5, k => `<circle cx="${-20 + k * 10}" cy="${-6 + (k % 2) * 8}" r="3" fill="#1a1006"/>`)}<path d="M-34 -8 L-80 0 L-34 8Z" fill="#ffb050" filter="${glowF(3, 2)}"/></g>
      ${cap('A hive-asteroid, pushed by fuel made in their own bodies')}`, { bloom: 0.55 });
  },
  kr_rock_game() {
    return P(() => `${space(213, { nebA: 0.15 })}${tLimb(176, PL.earth, '#7fbfff', 4, { clouds: 0.5 })}
      <ellipse cx="200" cy="50" rx="8" ry="6" fill="#4a3a2a"/><path d="M206 46 L230 34" stroke="#ffb050" stroke-width="2" filter="${glowF(1.5, 2)}"/><path d="M196 54 L160 120" stroke="#ff4a3a" stroke-width="0.8" stroke-dasharray="2 3"/>
      ${tMapLabel(170, 30, '☣ Hive-asteroid · impact in 3:40', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  // ------------------------------------------------ Void Leviathans ------------------------------------------------
  lv_smell_at() {
    return P(() => `${space(215, { neb: '#3a2a8a' })}${leviathan(20, 110, 0.7, 4)}
      ${ringsOut(190, 108, 30, 4, 22, '#c8a8ff', 0.4, 0.8)}${tStation(270, 60, 12)}${cap('It smells metal and engine heat from far away')}`, { bloom: 0.55 });
  },
  lv_smell_game() {
    return P(() => tStarMap(217, `
      <circle cx="150" cy="100" r="60" fill="#c8a8ff" opacity="0.08" stroke="#c8a8ff" stroke-width="0.8" stroke-dasharray="3 3"/>
      <path d="M140 100 q10 -4 20 0 q-10 4 -20 0z" fill="#3a2a8a" stroke="#c8a8ff" stroke-width="0.4"/>
      <rect x="196" y="74" width="5" height="5" fill="#e8ecf0"/>${tMapLabel(150, 176, 'Leviathan · it can smell your station', '#e8d8ff')}${badge('IN THE GAME · SYSTEM MAP')}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  lv_graze_at() {
    return P(() => `${space(219)}${rep(26, k => { seedAt(k + 4); return `<circle cx="${f1(rr(140, 300))}" cy="${f1(rr(60, 160))}" r="${f1(rr(2, 9))}" fill="#5a4a3a" filter="${M.rock(k)}"/>`; })}
      ${leviathan(-40, 100, 0.75, 6)}<path d="M140 96 q8 -6 14 2 q-6 8 -14 2" fill="#2a2a30"/>${cap('Grazing a metal-rich asteroid belt')}`, { bloom: 0.5 });
  },
  lv_graze_game() {
    return P(() => tStarMap(221, `
      <ellipse cx="150" cy="100" rx="90" ry="34" fill="none" stroke="#8a7a6a" stroke-width="5" stroke-dasharray="2 2" opacity="0.6"/>
      <path d="M200 74 q10 -4 20 0 q-10 4 -20 0z" fill="#3a2a8a" stroke="#c8a8ff" stroke-width="0.4"/>
      ${tMapLabel(150, 150, 'Belt half eaten · its metal running out', '#e8d8ff')}${badge('IN THE GAME · SYSTEM MAP')}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  lv_maw_at() {
    return P(() => `${space(223)}${tStation(230, 90, 30)}${leviathan(-20, 100, 0.85, 8)}${rep(10, k => { seedAt(k); return `<rect x="${f1(rr(196, 240))}" y="${f1(rr(70, 120))}" width="2" height="3" fill="#c8ccd2"/>`; })}
      ${cap('Its maw cuts through rock and steel')}`, { bloom: 0.5 });
  },
  lv_maw_game() {
    return P(() => `${space(225, { nebA: 0.15 })}${tLimb(176, PL.earth, '#7fbfff', 5, { clouds: 0.5 })}
      <g transform="translate(110 60) scale(0.3)">${leviathan(0, 0, 1, 9)}</g>${tStation(200, 62, 10)}
      ${tMapLabel(150, 110, 'A leviathan is eating your station!', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  lv_sail_at() {
    return P(() => `${space(227, { neb: '#2a3a8a' })}${tSun(280, 40, 8)}${leviathan(30, 120, 0.8, 10)}
      ${rep(8, k => `<line x1="${60 + k * 20}" y1="${80 - k * 2}" x2="${100 + k * 20}" y2="${40 - k * 2}" stroke="#ffe8c0" stroke-width="0.4" opacity="0.4"/>`)}${cap('Ridged fins spread as sails to catch starlight')}`, { bloom: 0.55 });
  },
  lv_sail_game() {
    return P(() => tStarMap(229, `
      <path d="M60 150 Q150 90 250 50" stroke="#c8a8ff" stroke-width="0.8" stroke-dasharray="1 4" fill="none"/>
      <path d="M140 108 q10 -4 20 0 q-10 4 -20 0z" fill="#3a2a8a" stroke="#c8a8ff" stroke-width="0.4"/>
      ${tMapLabel(150, 128, 'Leviathan drifting between stars · arrives in 2 hours', '#e8d8ff')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  lv_hunt_at() {
    return P(() => `${space(231)}${tRocket(236, 66, 34, -0.6)}
      ${leviathan(-60, 140, 0.9, 11)}${ringsOut(230, 70, 10, 3, 10, '#ff8a6a', 0.3, 0.6)}${cap('An ancient one hunts rockets by their engine heat')}`, { bloom: 0.55 });
  },
  lv_hunt_game() {
    return P(() => `${space(233, { nebA: 0.15 })}<path d="M40 160 Q150 60 260 40" stroke="#f2c14e" stroke-width="0.8" stroke-dasharray="2 3" fill="none"/>
      <circle cx="170" cy="86" r="2" fill="#fff"/><g transform="translate(110 110) scale(0.25)">${leviathan(0, 0, 1, 12)}</g>
      ${tMapLabel(150, 140, 'Rocket 4 is being hunted · turn the engine off!', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  lv_pod_at() {
    return P(() => `${space(235, { neb: '#3a2a8a' })}<g opacity="0.7">${leviathan(160, 50, 0.4, 13)}${leviathan(10, 170, 0.35, 14)}</g>${leviathan(40, 110, 0.65, 15)}
      ${cap('A pod of leviathans gathers at a rich system')}`, { bloom: 0.55 });
  },
  lv_pod_game() {
    return P(() => tStarMap(237, `
      <circle cx="150" cy="100" r="4" fill="#ffd27a"/>${[[120, 80], [176, 90], [140, 130], [190, 120]].map(([x, y]) => `<path d="M${x} ${y} q8 -3 16 0 q-8 3 -16 0z" fill="#3a2a8a" stroke="#c8a8ff" stroke-width="0.4"/>`).join('')}
      ${tMapLabel(150, 160, 'A pod of 4 leviathans · stay away', '#ff8a7a')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
  // ------------------------------------------------ Gravemaw ------------------------------------------------
  gm_fingers_at() {
    return P(() => `${tSky(['#04060c', '#10162a', '#2a3048'], 150)}${stars(40, 21, { h: 80 })}
      ${terrain('M0 150 L300 146 L300 200 L0 200Z', ['#1a1a14', '#2a2a20', '#3a3a2c'], { seed: 9, ra: 0.5 })}
      ${rep(9, k => mawFinger(20 + k * 32, 160 + (k % 2) * 8, 50 + (k % 3) * 18, (k - 4) * 0.06, k + 3, 2.4))}
      ${tHauler(150, 172, '#d8c8a8')}${cap('Listening-fingers, a day before it strikes')}`, { bloom: 0.35, vig: 0.5 });
  },
  gm_fingers_game() {
    return P(() => `${tG('rock', 239)}${tRoad('M0 120 Q150 100 300 110', 3)}
      ${box(130, 80, 30, 24, 8, '#8a7a6a', '#3a322a', { f: vol(2) })}
      ${rep(12, k => { const a = k / 12 * 6.283, x = 145 + Math.cos(a) * 56, y = 92 + Math.sin(a) * 44; return `${ao(x, y, 3)}<path d="M${f1(x)} ${f1(y)} l2 -6 l-1 -4" stroke="#e8e0d0" stroke-width="1.4" fill="none"/>`; })}
      ${call(145, 80, 145, 30, 'busy mine')}${pill(145, 170, 'Fingers in a ring · it strikes tomorrow')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  gm_tunnel_at() {
    return P(() => `${tSky(['#04060c', '#10162a', '#2a3048'], 40)}
      <rect y="40" width="300" height="160" fill="${lgu([[0, '#4a3a2a'], [1, '#140e08']], 0, 40, 0, 200)}"/><rect y="40" width="300" height="160" fill="#fff" filter="${tex(['#140e08', '#2a1e14', '#4a3a2a'], { f: 0.05, seed: 7, k: 1.6 })}" opacity="0.5"/>
      ${terrain('M0 40 L300 38 L300 52 L0 54Z', ['#2a2a20', '#3a3a2c'], { seed: 3, ra: 0.5 })}${tTown(230, 46, 3)}
      ${rep(5, k => `<path d="M${k * 64 - 20} 200 Q${k * 64 + 10} ${110 + (k % 2) * 30} ${k * 64 + 40} ${150 - (k % 3) * 10} Q${k * 64 + 70} ${180} ${k * 64 + 100} ${100 + (k % 2) * 16}" stroke="#050302" stroke-width="10" fill="none"/>`)}
      ${rep(7, k => `<path d="M${30 + k * 40} 54 l2 30" stroke="#e8e0d0" stroke-width="1.2" opacity="0.6"/>`)}
      <ellipse cx="150" cy="188" rx="80" ry="18" fill="#e8dcc8" opacity="0.3" filter="${bl(4)}"/>${cap('Kilometres of tunnels under a whole region, under your towns')}`, { bloom: 0.3, vig: 0.5 });
  },
  gm_tunnel_game() {
    return P(() => `${tG('rock', 241)}<rect width="300" height="200" fill="#000" opacity="0.15"/>
      ${rep(5, k => `<path d="M${k * 70 - 10} 0 Q${k * 70 + 40} 100 ${k * 70 - 20} 200" stroke="#000" stroke-width="2" stroke-dasharray="3 4" opacity="0.45" fill="none"/>`)}
      ${pill(150, 100, 'Seismograph: tunnels under this region')}${badge(IN)}`, { bloom: 0.3, vig: 0.3, grain: 0.03 });
  },
  gm_strike_at() {
    return P(() => `${tSky(['#04060c', '#10162a', '#2a3048'], 150)}${terrain('M0 150 L300 146 L300 200 L0 200Z', ['#1a1a14', '#2a2a20', '#3a3a2c'], { seed: 11, ra: 0.5 })}
      ${mawArm([150, 200], [140, 150], [170, 100], [160, 70], 22, 16, 23, { n: 14, head: 30 })}${tHauler(150, 60, '#d8c8a8', -30)}
      ${rep(10, k => { seedAt(k + 40); return `<circle cx="${f1(rr(110, 200))}" cy="${f1(rr(140, 160))}" r="${f1(rr(1, 3))}" fill="#3a3a2c"/>`; })}${cap('An eating tentacle bursts up under a hauler')}`, { bloom: 0.35, vig: 0.5 });
  },
  gm_strike_game() {
    return P(() => `${tG('rock', 243)}${tRoad('M0 120 Q150 100 300 110', 3)}
      ${ao(160, 106, 12)}<circle cx="160" cy="106" r="10" fill="#0a0806"/><circle cx="160" cy="106" r="5" fill="#e8dcc8"/>
      ${pill(160, 150, 'Hauler lost · taken from below')}${call(160, 96, 200, 50, 'Gravemaw strike')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  gm_arms_at() {
    return P(() => `${tSky(['#04060c', '#10162a', '#2a3048'], 150)}${terrain('M0 150 L300 146 L300 200 L0 200Z', ['#1a1a14', '#2a2a20', '#3a3a2c'], { seed: 13, ra: 0.5 })}
      ${mawArm([60, 200], [50, 140], [90, 110], [80, 90], 14, 10, 31, { n: 12, head: 20 })}${mawArm([150, 200], [150, 120], [170, 90], [150, 60], 18, 12, 32, { n: 12, head: 24 })}${mawArm([240, 200], [250, 140], [210, 110], [220, 90], 14, 10, 33, { n: 12, head: 20 })}
      ${cap('An older Gravemaw: more maws, striking in different places')}`, { bloom: 0.35, vig: 0.5 });
  },
  gm_arms_game() {
    return P(() => `${tG('rock', 245)}${[[80, 70], [200, 60], [150, 150]].map(([x, y]) => `${ao(x, y, 10)}<circle cx="${x}" cy="${y}" r="8" fill="#0a0806"/><circle cx="${x}" cy="${y}" r="4" fill="#e8dcc8"/>`).join('')}
      ${pill(150, 110, '3 strikes at once · Gravemaw, hunter stage')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  gm_swallow_at() {
    return P(() => `${tSky(['#04060c', '#10162a', '#2a3048'], 130)}
      ${terrain('M0 130 L300 126 L300 200 L0 200Z', ['#1a1a14', '#2a2a20', '#3a3a2c'], { seed: 15, ra: 0.5 })}
      <ellipse cx="150" cy="150" rx="90" ry="26" fill="#000"/>${rep(16, k => { const a = k / 16 * 3.14; return `<path d="M${f1(150 + Math.cos(a) * 88)} ${f1(150 - Math.sin(a) * 24)} l${f1(Math.cos(a) * -6)} 8" stroke="#e8dcc8" stroke-width="2"/>`; })}
      <g transform="rotate(20 150 130)">${tBlock(126, 140, 46, 24, ['#8a7a6a', '#3a322a'], '#ffd88a', 3)}</g>${cap('An elder takes a whole mine at once')}`, { bloom: 0.35, vig: 0.5 });
  },
  gm_swallow_game() {
    return P(() => `${tG('rock', 247)}${tRoad('M0 120 Q150 100 300 110', 3)}
      <ellipse cx="150" cy="96" rx="40" ry="30" fill="#0a0806"/>${ringsOut(150, 96, 42, 2, 8, '#e8dcc8', 0.3, 0.8, 0.75)}
      ${pill(150, 150, 'Your iron mine is gone')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  gm_eggs_at() {
    return P(() => `<rect width="300" height="200" fill="#060504"/>
      ${rep(9, k => { const x = 40 + k * 28, y = 90 + (k % 3) * 22; return `<path d="M${x} 0 L${x} ${y - 16}" stroke="#4a443a" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="10" ry="16" fill="${rgu([[0, '#f0e8d8', 0.9], [1, '#8a7a6a', 0.6]], x - 3, y - 5, 16)}"/><ellipse cx="${x}" cy="${y + 2}" rx="4" ry="6" fill="#5a4a3a" opacity="0.6"/>`; })}
      ${cap('Egg sacs in the dark: more of them next year')}`, { bloom: 0.4, vig: 0.55 });
  },
  gm_eggs_game() {
    return P(() => `${tG('rock', 249)}<rect width="300" height="200" fill="#000" opacity="0.2"/>
      ${rep(5, k => `<circle cx="${110 + k * 20}" cy="${100 + (k % 2) * 10}" r="4" fill="#e8dcc8" opacity="0.5"/>`)}
      ${pill(150, 140, 'Seismograph: a nest below · 3 more next year')}${badge(IN)}`, { bloom: 0.35, vig: 0.3, grain: 0.03 });
  },
  // ------------------------------------------------ Bloom ------------------------------------------------
  bl_stow_at() {
    return P(() => `${tSky(['#0a0e1a', '#2a3048', '#6a6a7a'], 160)}${terrain('M0 170 L300 166 L300 200 L0 200Z', ['#3a3a3e', '#4a4a4e'], { seed: 2, ra: 0.5 })}
      ${tRocket(150, 118, 90, -1.5708, { flame: false })}${rep(14, k => { seedAt(k + 9); return `<circle cx="${f1(rr(130, 170))}" cy="${f1(rr(110, 170))}" r="${f1(rr(0.8, 1.8))}" fill="#ff6a7a" opacity="0.8"/>`; })}
      ${cap('Spores stowed away on a rocket\'s hull')}`, { bloom: 0.45, vig: 0.45 });
  },
  bl_stow_game() {
    return P(() => `${space(251, { nebA: 0.15 })}${tLimb(176, PL.earth, '#7fbfff', 6, { clouds: 0.5 })}
      <path d="M60 30 L180 140" stroke="#f2c14e" stroke-width="0.8" stroke-dasharray="2 3"/>${tRocket(120, 86, 16, 0.85)}<circle cx="120" cy="86" r="10" fill="#ff4a5a" opacity="0.25"/>
      ${tMapLabel(150, 30, 'Warning: rocket 7 carries Bloom spores', '#ff8a7a')}${badge(SPACEV)}`, { bloom: 0.5 });
  },
  bl_creep_at() {
    return P(() => `${tSky(['#4a5a6a', '#8a9aa8', '#c8d0d8'], 120)}${terrain('M0 120 L300 116 L300 200 L0 200Z', ['#4a7a3a', '#5a8a42', '#6a9a4a'], { seed: 4, ra: 0.5 })}
      ${bloomFilm('M0 200 L0 150 Q60 140 100 160 Q140 140 180 168 Q230 150 300 170 L300 200Z', 3)}
      ${rep(12, k => `<path d="M${k * 26} ${156 + (k % 3) * 4} q6 -10 12 -6" stroke="#ff4a5a" stroke-width="1" fill="none"/>`)}${cap('The red film creeps forward, a field a day')}`, { bloom: 0.4, vig: 0.4 });
  },
  bl_creep_game() {
    return P(() => `${tG('grass', 253)}${bloomFilm('M0 200 L0 120 Q60 100 120 130 Q180 110 220 150 Q260 130 300 140 L300 200Z', 6)}
      ${tTown(200, 70, 21)}${pill(150, 60, 'The Bloom is 8 tiles from your town')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  bl_dissolve_at() {
    return P(() => `${tSky(['#3a2a2a', '#6a4a4a', '#a88080'], 130)}${terrain('M0 140 L300 136 L300 200 L0 200Z', ['#4a3a2a', '#5a4a34'], { seed: 6, ra: 0.5 })}
      ${rep(8, k => `<path d="M${20 + k * 36} 140 L${22 + k * 36} ${100 - (k % 3) * 10}" stroke="#5a3a2a" stroke-width="${3 - (k % 2)}"/><circle cx="${22 + k * 36}" cy="${96 - (k % 3) * 10}" r="${8 - k % 3}" fill="${k < 4 ? '#3a6a2a' : '#6a2a2a'}" opacity="${k < 4 ? 1 : 0.5}"/>`)}
      ${bloomFilm('M140 200 L150 140 Q200 120 300 140 L300 200Z', 8)}${cap('Under the film, everything alive dissolves')}`, { bloom: 0.4, vig: 0.45 });
  },
  bl_dissolve_game() {
    return P(() => `${tG('grass', 255)}${bloomFilm('M100 200 L120 60 Q200 30 300 60 L300 200Z', 9)}
      ${rep(6, k => `<rect x="${40 + (k % 3) * 18}" y="${70 + Math.floor(k / 3) * 30}" width="14" height="20" fill="#c8a84a" opacity="0.8"/>`)}
      ${call(70, 90, 70, 40, 'farms')}${pill(210, 120, 'Farms dissolved: −40 wheat')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  bl_heat_at() {
    return P(() => `${tSky(['#ff9a4a', '#ffc87a', '#fff0c0'], 140)}${tSun(250, 30, 14, '#fff8e0', '#ffb040', 0.8)}
      ${terrain('M0 140 L300 136 L300 200 L0 200Z', ['#c8a060', '#d8b070'], { seed: 8, ra: 0.5 })}
      ${bloomFilm('M0 200 L0 136 Q100 130 200 150 Q250 140 300 150 L300 200Z', 10)}${rep(10, k => `<path d="M${k * 30 + 10} 136 q8 -14 16 -8" stroke="#ff2a4a" stroke-width="1.6" fill="none"/>`)}
      ${cap('In heat it spreads three times as fast')}`, { bloom: 0.5, vig: 0.4 });
  },
  bl_heat_game() {
    return P(() => `${tG('desert', 257)}${bloomFilm('M0 200 L0 60 Q100 40 200 80 Q260 60 300 90 L300 200Z', 11)}
      ${pill(150, 40, 'Summer · the Bloom spreads 3× faster')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  bl_tower_at() {
    return P(() => `${tSky(['#3a1a2a', '#8a3a4a', '#d8808a'], 150)}${bloomFilm('M0 200 L0 150 Q150 140 300 150 L300 200Z', 12)}
      ${sporeTower(100, 170, 100, 3)}${sporeTower(220, 166, 64, 7)}${bulbStalks(160, 180, 5, 60, 41)}
      <rect x="160" y="20" width="140" height="70" fill="#fff" filter="${cloud('#ff8a9a', { f: [0.04, 0.05], seed: 6, k: 2.4, mid: 0.55 })}" opacity="0.5"/>${cap('Fruiting towers throw spores into the wind')}`, { bloom: 0.5, vig: 0.4 });
  },
  bl_tower_game() {
    return P(() => `${tG('grass', 259)}${bloomFilm('M0 200 L0 100 Q60 80 120 110 L120 200Z', 13)}
      ${dome(60, 140, 8, ['#ff9aa8', '#c82a3a', '#4a0610'], { f: M.wet(2) })}<path d="M70 136 L250 70" stroke="#ff6a7a" stroke-width="0.6" stroke-dasharray="2 4"/>
      ${[[200, 90], [250, 60]].map(([x, y], k) => bloomFilm(`M${x - 12} ${y} Q${x} ${y - 10} ${x + 12} ${y} Q${x} ${y + 10} ${x - 12} ${y}Z`, 14 + k)).join('')}
      ${call(250, 60, 230, 30, 'new patch, far downwind')}${call(60, 132, 40, 60, 'fruiting tower')}${badge(IN)}`, { bloom: 0.35, vig: 0.25, grain: 0.03 });
  },
  bl_meteor_at() {
    return P(() => `${space(261)}${planet(70, 140, 70, { pal: PL.red, atmo: '#ff8a9a', seed: 5, f: 30 })}
      ${rep(5, k => `<circle cx="${150 + k * 26}" cy="${110 - k * 18}" r="${3 - k * 0.3}" fill="#6a4a3a"/><circle cx="${150 + k * 26}" cy="${110 - k * 18}" r="6" fill="#ff4a5a" opacity="0.2"/>`)}
      ${cap('A finished world throws spores into space on meteorites')}`, { bloom: 0.5 });
  },
  bl_meteor_game() {
    return P(() => tStarMap(263, `
      <circle cx="80" cy="140" r="4" fill="#ff4a5a"/>${ringsOut(80, 140, 8, 3, 8, '#ff4a5a', 0.4, 0.6)}
      <path d="M84 136 Q160 100 230 60" stroke="#ff6a7a" stroke-width="0.6" stroke-dasharray="1 3" fill="none"/>
      ${tMapLabel(150, 170, 'Bloom world · spores drifting towards your colony', '#ff8a7a')}${badge(MAPV)}`), { bloom: 0.3, vig: 0.3, grain: 0.02 });
  },
});
