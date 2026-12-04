// Pictures of the game's own technologies (owner, 2026-12-03, v88): the bigger picture on each technology's card in the
// game's tech tree, and on the design page. Each is a 300 × 200 scene in the design pictures' style (the helpers of
// ../aliens-art.js and art0.js), with the game's own drawings of what the technology brings standing in it, larger.
// The game's drawings come from techs/gamesprites.js (GSVG, written by tools/render-techs.mjs from the game itself).
// Each picture is a recipe in GPIC: a backdrop (by era or a scene of its own), then what stands in it.
// tools/render-techs.mjs renders them to techs/pics/g_<id>.jpg (AI's design; hand-drawn pictures can replace any of them).
'use strict';

// a game drawing placed in the scene: x, y = where it stands (bottom middle), s = size in px
const gs = (k, x, y, s, o = {}) => {
  const src = (typeof GSVG !== 'undefined' && GSVG[k]) || '';
  if (!src) return '';
  const inner = src.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `${o.noShadow ? '' : shd(x + s * 0.06, y - s * 0.05, s * 0.36, s * 0.07, 0.5)}<svg x="${f1(x - s / 2)}" y="${f1(y - s * 0.9)}" width="${s}" height="${s}" viewBox="-15 -15 30 30"${o.flip ? ` transform="translate(${f1(2 * x)} 0) scale(-1 1)"` : ''}>${inner}</svg>`;
};
// backdrops by era: sky, light, hills, ground (AI's palette)
const GERA = [
  { sky: ['#7fb2e0', '#bcd9ef', '#f3e2c0'], sun: [250, 40, '#fff6d8', '#ffd27a'], hills: ['#3f6a30', '#5a7f3e', '#7a8a4a'], ground: ['#6f8a44', '#4f6a30'] },   // ancient
  { sky: ['#6aa4d8', '#b4d4ec', '#f0dcb4'], sun: [60, 36, '#fff6d8', '#ffd27a'], hills: ['#3a6230', '#58783c', '#80864a'], ground: ['#7a8a4a', '#566a34'] },   // classical
  { sky: ['#7a98c0', '#c0cbd8', '#e8d4b0'], sun: [240, 52, '#fff2d0', '#ffc070'], hills: ['#3c5a34', '#5a7044', '#7c7c52'], ground: ['#76784a', '#525634'] },   // medieval
  { sky: ['#5e8cc4', '#a8c8e4', '#f6d8a0'], sun: [70, 48, '#fff4d4', '#ffcc6a'], hills: ['#3a5c30', '#5c7440', '#86844e'], ground: ['#7c8048', '#565a32'] },   // renaissance
  { sky: ['#6a7480', '#a8a49a', '#d8b48a'], sun: [230, 60, '#ffe8c0', '#ff9a4a'], hills: ['#3c463a', '#5a5e4c', '#7a7458'], ground: ['#6a6a4c', '#46483a'] },   // industrial
  { sky: ['#3f7fd0', '#8ec0ec', '#dceaf4'], sun: [255, 34, '#ffffff', '#ffe8a0'], hills: ['#2f5a34', '#4a7442', '#6a8a52'], ground: ['#5e7a46', '#3e5432'] },   // modern
  { sky: ['#2a3a6a', '#7a6a8a', '#e8a070'], sun: [60, 120, '#fff0d0', '#ff8a4a'], hills: ['#26302c', '#3a443a', '#56584a'], ground: ['#4a4c3e', '#2c2e28'] },   // atomic (dusk)
  { space: true },                                   // space age
  { space: true, red: true },                        // interplanetary
  { space: true, deep: true },                       // stellar
];
function gBack(era, o = {}) {
  const E = GERA[Math.min(era, GERA.length - 1)];
  if (E.space || o.space) {
    seedAt(era * 7 + 3);
    return `${space(era + 2, { nebA: E.deep ? 0.45 : 0.2 })}${E.deep ? tSun(60, 60, 6, '#fff6d8', '#ffd27a', 0.8) : ''}
      ${o.noLimb ? '' : tLimb(158, E.red ? PL.red : PL.earth, E.red ? '#ffb08a' : '#7fbfff', era)}`;
  }
  const g = o.ground || E.ground;
  return `${tSky(o.sky || E.sky, 150)}${o.night ? stars(90, 5, { h: 120 }) : tSun(...E.sun, 0.55)}
    ${o.clouds === false ? '' : clouds('#ffffff', '#b8c4d4', { seed: era + 2, f: [0.008, 0.03], mid: 0.62 }, [0, 0, 300, 90], 'opacity="0.55"')}
    ${tHills(120, 22, E.hills, era + 11, { haze: true })}${tHaze(80, 135, o.haze || '#e8eef6', 0.35)}
    <rect x="0" y="130" width="300" height="70" fill="${lgu([[0, g[0]], [1, g[1]]], 0, 130, 0, 200)}"/>`;
}
// water across the lower part (for boats)
const gWater = (y = 132) => `<rect x="0" y="${y}" width="300" height="${200 - y}" fill="${lgu([[0, '#4a8aa8'], [0.4, '#2f6c96'], [1, '#163d6a']], 0, y, 0, 200)}"/>
  ${rep(14, k => `<path d="M${(k * 37) % 300} ${y + 8 + (k * 13) % 50}h${12 + (k % 3) * 6}" stroke="#bfd8e0" stroke-width="0.8" opacity="0.45"/>`)}`;
// a road or rails across the ground
const gRoad = (rail) => rail ? `<path d="M0 172 L300 160" stroke="#5a4a3a" stroke-width="7"/>${rep(30, k => `<path d="M${k * 10 + 2} ${172 - k * 0.4 - 4}v8" stroke="#3a2e24" stroke-width="2"/>`)}<path d="M0 169 L300 157M0 175 L300 163" stroke="#b8bcc4" stroke-width="1"/>`
  : `<path d="M0 176 Q150 158 300 168" stroke="#4a4844" stroke-width="10" fill="none"/><path d="M0 176 Q150 158 300 168" stroke="#e8e0c8" stroke-width="0.8" stroke-dasharray="6 6" fill="none"/>`;
const gSmoke = (x, y, col = '#d8d2c8') => rep(5, k => `<circle cx="${f1(x + k * 5)}" cy="${f1(y - k * 9)}" r="${f1(4 + k * 2.5)}" fill="${col}" opacity="${(0.5 - k * 0.08).toFixed(2)}" filter="${bl(2 + k)}"/>`);
const gBolt = (x, y, s = 1) => `<path d="M${x} ${y} l${-6 * s} ${14 * s} h${6 * s} l${-4 * s} ${14 * s} l${12 * s} ${-18 * s} h${-6 * s} l${4 * s} ${-10 * s}Z" fill="#fff6a0" stroke="#ffd24a" stroke-width="0.6"/>${glow(x - 2 * s, y + 12 * s, 26 * s, '#fff2a0', 0.5)}`;
const gWaves = (x, y) => rep(4, k => `<path d="M${x + 8 + k * 7} ${y - 10 - k * 6} a${10 + k * 7} ${10 + k * 7} 0 0 1 0 ${20 + k * 14}" stroke="#bfe6ff" stroke-width="1.2" fill="none" opacity="${(0.8 - k * 0.15).toFixed(2)}"/>`);
const gCrack = (x, y) => `<path d="M${x - 40} ${y} l12 -3 l6 5 l10 -6 l9 4 l12 -4 l10 3" stroke="#2a2018" stroke-width="1.6" fill="none"/>`;
const gPeople = (list) => list.map(([x, y, h, o]) => tFig(x, y, h * 1.7, o || {})).join('');   // people are drawn bigger than written (1.7×) so they can be made out

// the recipes: era backdrop options (b) and what stands in the scene (draw)
const GPIC = {
  warrior: { draw: () => `${gs('base', 175, 168, 92)}${gs('helmLeather', 92, 176, 44)}${gPeople([[118, 178, 22, { suit: '#8a6a4a' }], [132, 180, 21, { suit: '#7a5a3e', face: 1 }]])}` },
  wheel: { draw: () => `${gRoad()}${gs('handcart', 170, 172, 90)}${gs('porter', 82, 180, 54)}` },
  masonry: { draw: () => `${gs('fort', 190, 166, 104)}${gs('bridge', 80, 176, 70)}${gs('rockA', 120, 182, 36)}` },
  sailing: { b: { ground: ['#4a8aa8', '#163d6a'] }, draw: () => `${gWater()}${gs('sailboat', 160, 176, 96, { noShadow: true })}${gs('port', 60, 150, 60)}` },
  metallurgy: { draw: () => `${glow(110, 160, 40, '#ff9a4a', 0.6)}${gs('helmBronze', 170, 168, 88)}${gs('soldier', 92, 176, 56)}` },
  horses: { draw: () => `${gs('horse', 165, 174, 96)}${gs('helmIron', 76, 178, 46)}` },
  irrigation: { draw: () => `<path d="M0 160 Q100 150 300 158" stroke="#4a8aa8" stroke-width="4" fill="none" opacity="0.8"/>${gs('farm2', 175, 176, 100)}${gs('university', 70, 160, 64)}` },
  carriages: { draw: () => `${gRoad()}${gs('carriage', 165, 172, 100)}${gs('horse', 72, 176, 48)}` },
  mechanics: { draw: () => `${gs('gear', 180, 170, 104, { noShadow: true })}${gs('settle2', 80, 172, 60)}${gPeople([[118, 180, 20, { suit: '#5a5048', helmet: false }]])}` },
  printing: { draw: () => `${gs('university', 180, 166, 96)}${gs('research', 78, 176, 52)}${gPeople([[112, 180, 20, { suit: '#3a3a5a', helmet: false }], [126, 181, 19, { suit: '#5a3a3a', face: 1, helmet: false }]])}` },
  optics: { b: { night: true, sky: ['#05081a', '#152048', '#3a3a6a'], clouds: false }, draw: () => `${gs('telescope', 170, 170, 100)}${gPeople([[96, 180, 21, { suit: '#4a4a6a', helmet: false }]])}` },
  shipbuilding: { draw: () => `${gWater()}${gs('galleon', 168, 178, 110, { noShadow: true })}${gs('port', 52, 150, 56)}` },
  gunpowder: { draw: () => `${gSmoke(206, 120, '#cfc8bc')}${gs('mortar', 180, 172, 92)}${gs('helmIron', 84, 178, 46)}${glow(214, 132, 18, '#ffb050', 0.7)}` },
  firearms: { draw: () => `${gs('turret', 178, 172, 92)}${gs('helmSteel', 82, 178, 48)}` },
  caravans: { b: { ground: ['#c8a46a', '#9a7a48'], haze: '#f0dcb4' }, draw: () => `${gs('caravan', 168, 174, 104)}${gs('horse', 70, 178, 48)}` },
  steam: { draw: () => `${gSmoke(196, 100)}${gs('burner', 180, 170, 100)}${gs('steamship', 70, 176, 58)}` },
  railways: { draw: () => `${gRoad(true)}${gs('station', 180, 158, 96)}${gSmoke(80, 130)}${gs('truck', 72, 172, 42)}` },
  petroleum: { draw: () => `${gs('derrick', 190, 166, 100)}${gs('oilplant', 92, 166, 68)}${gs('freighter', 36, 180, 40)}` },
  electricity: { draw: () => `<path d="M0 120 Q75 130 150 118 T300 122" stroke="#2a2a2a" stroke-width="1" fill="none"/>${gs('rig', 175, 170, 96)}${gBolt(84, 118, 1.6)}` },
  refrigeration: { b: { haze: '#d8ecff' }, draw: () => `${glow(170, 140, 60, '#bfe6ff', 0.35)}${gs('granary', 175, 170, 100)}${gs('wheat', 82, 178, 50)}` },
  radio: { draw: () => `${gs('radioscope', 150, 170, 104)}${gWaves(186, 100)}` },
  meteorology: { b: { sky: ['#3a4a5e', '#7a8a9c', '#c8ccd0'] }, draw: () => `${clouds('#e8ecf0', '#5a6676', { seed: 9, f: [0.01, 0.04], mid: 0.45 }, [0, 0, 300, 110])}${gBolt(150, 70, 2)}${gs('radioscope', 220, 172, 60)}<path d="M40 170 v-40" stroke="#c8ccd0" stroke-width="1.5"/>${gs('settle3', 90, 176, 50)}` },
  seismology: { draw: () => `${gCrack(150, 172)}${gs('settle3', 190, 168, 84)}${gs('rockA', 90, 178, 52)}<path d="M40 150 l8 -6 l6 10 l6 -16 l6 20 l6 -12 l8 4" stroke="#c84a3a" stroke-width="1.4" fill="none"/>` },
  mechfarm: { draw: () => `${gs('farm3', 180, 176, 108)}${gs('truck', 72, 178, 52)}` },
  automobile: { draw: () => `${gRoad()}${gs('truck', 170, 172, 96)}${gs('helmModern', 72, 178, 44)}` },
  flight: { draw: () => `${gs('plane', 170, 96, 104, { noShadow: true })}${gs('airport', 80, 172, 70)}${shd(180, 176, 26, 4, 0.3)}` },
  armor: { draw: () => `${gSmoke(220, 140, '#a8a49a')}${gs('helmModern', 170, 172, 92)}${gs('soldier', 80, 178, 52)}` },
  rocketry: { draw: () => `${gs('silo', 170, 172, 96)}${gs('rocket', 240, 90, 54, { noShadow: true })}${gSmoke(240, 136, '#e8e4dc')}${gs('jet', 70, 70, 52, { noShadow: true })}` },
  electronics: { draw: () => `${gs('chipfab', 180, 170, 96)}${gs('solar', 86, 176, 56)}${gs('chipI', 250, 182, 32)}` },
  quakeproof: { draw: () => `${gCrack(120, 178)}${gs('house3', 180, 170, 96)}${gs('settle4', 70, 172, 60)}` },
  batteries: { draw: () => `${gRoad()}${gs('etruck', 170, 172, 96)}${gs('batteryI', 72, 176, 44)}` },
  computing: { b: { sky: ['#1a2a4a', '#3a5a8a', '#8ab0d8'] }, draw: () => `${gs('computer', 175, 170, 100)}${gs('datacenter', 78, 172, 62)}${gs('cargojet', 240, 70, 50, { noShadow: true })}` },
  mccs: { b: { sky: ['#14203a', '#2a4a7a', '#6a90c0'] }, draw: () => `${glow(170, 130, 60, '#6fb3ff', 0.35)}${gs('computer2', 175, 170, 104)}${gs('datacenter', 76, 172, 58)}` },
  qca: { b: { sky: ['#0e1428', '#2a2a5a', '#6a5aa0'] }, draw: () => `${glow(170, 130, 70, '#b08aff', 0.4)}${gs('computer3', 175, 170, 104)}${gs('observatory', 72, 172, 60)}` },
  cais: { b: { sky: ['#0a0e1c', '#1a2a4a', '#3a6a8a'] }, draw: () => `${glow(170, 128, 80, '#7fe0ff', 0.45)}${gs('computerAI', 175, 170, 108)}${gs('autohauler', 72, 178, 52)}` },
  fission: { draw: () => `${gSmoke(196, 96, '#f0f0f0')}${gs('reactor', 180, 170, 104)}${gs('uranI', 80, 178, 40)}` },
  nukes: { b: { sky: ['#3a1a1a', '#8a4a2a', '#e8a060'] }, draw: () => `${glow(230, 120, 70, '#ffb050', 0.6)}${gs('nuke', 160, 172, 96)}${gs('silo', 70, 174, 56)}` },
  spaceflight: { b: { sky: ['#1a2a5a', '#5a7ab0', '#e8c8a0'] }, draw: () => `${gSmoke(176, 168, '#f0ece4')}${gs('pad', 176, 176, 104)}${gs('rocket', 176, 120, 70, { noShadow: true })}${glow(176, 150, 30, '#ffc070', 0.7)}${gs('drill', 70, 178, 46)}` },
  weathersat: { b: {}, draw: () => `${gs('rocket', 120, 90, 50, { noShadow: true })}<rect x="180" y="60" width="36" height="10" fill="#2a4a8a" stroke="#c8d8f0" stroke-width="0.6"/><rect x="226" y="60" width="36" height="10" fill="#2a4a8a" stroke="#c8d8f0" stroke-width="0.6"/><rect x="214" y="56" width="14" height="18" rx="2" fill="#d8dce2"/>${clouds('#ffffff', '#9ab0c8', { seed: 5 }, [40, 150, 220, 40], 'opacity="0.7"')}` },
  shielding: { b: {}, draw: () => `<path d="M30 150 Q150 60 270 150" stroke="#7fe0a0" stroke-width="5" fill="none" opacity="0.5" filter="${bl(4)}"/><path d="M50 150 Q150 80 250 150" stroke="#9ab8ff" stroke-width="3" fill="none" opacity="0.5" filter="${bl(3)}"/>${gs('computerAI', 150, 156, 70)}` },
  orbital: { b: {}, draw: () => `<ellipse cx="150" cy="150" rx="140" ry="40" fill="none" stroke="#f2c14e" stroke-width="0.8" stroke-dasharray="3 4" opacity="0.7"/>${gs('shuttle', 160, 104, 80, { noShadow: true })}` },
  reusable: { b: { sky: ['#1a2a5a', '#5a7ab0', '#e8c8a0'] }, draw: () => `${gs('lpad', 170, 178, 100)}${gs('shuttle', 170, 110, 70, { noShadow: true })}${glow(170, 140, 24, '#ffc070', 0.6)}${gs('pad', 60, 178, 50)}` },
  domes: { b: { space: true }, draw: () => `<rect x="0" y="140" width="300" height="60" fill="${lgu([[0, '#9a9a96'], [1, '#5a5a58']], 0, 140, 0, 200)}"/>${tBubble(170, 160, 34, { lit: '#ffd88a' })}${tBubble(110, 162, 18, { lit: '#ffd88a' })}${tBubble(222, 163, 14)}` },
  terraform: { b: { space: true }, draw: () => `<rect x="0" y="140" width="300" height="60" fill="${lgu([[0, '#b8743c'], [1, '#7a4222']], 0, 140, 0, 200)}"/><ellipse cx="160" cy="172" rx="110" ry="22" fill="#5a7f3e" opacity="0.85" filter="${bl(6)}"/>${gs('terraformer', 165, 176, 100)}` },
  bombers: { b: { sky: ['#2a3a5a', '#6a7a9a', '#c8b8a0'] }, draw: () => `${gs('bomber', 170, 96, 110, { noShadow: true })}${gs('airport', 70, 174, 60)}${shd(180, 178, 30, 4, 0.3)}` },
  ipbm: { b: {}, draw: () => `${gs('nuke', 120, 100, 70, { noShadow: true })}<path d="M80 130 Q150 40 250 60" stroke="#ffb050" stroke-width="1.2" stroke-dasharray="4 3" fill="none"/>${planet(255, 60, 18, { pal: PL.red, atmo: '#ffb08a', seed: 3 })}` },
  casimir: { b: {}, draw: () => `<ellipse cx="160" cy="100" rx="70" ry="22" fill="none" stroke="#9a8aff" stroke-width="5" opacity="0.6" filter="${bl(3)}"/><ellipse cx="160" cy="100" rx="70" ry="22" fill="none" stroke="#dcd4ff" stroke-width="1"/>${gs('shuttle', 160, 116, 64, { noShadow: true })}` },
  dyson: { b: { space: true, noLimb: true }, draw: () => `${tSun(150, 90, 14, '#fff6d8', '#ffd27a', 0.9)}<circle cx="150" cy="90" r="44" fill="none" stroke="#f2c14e" stroke-width="2" stroke-dasharray="3 2" opacity="0.8"/><circle cx="150" cy="90" r="60" fill="none" stroke="#c8a040" stroke-width="1" stroke-dasharray="2 3" opacity="0.6"/>${gs('receiver', 230, 190, 60)}` },
};
for (const id of Object.keys(GPIC)) {
  TPIC['g_' + id] = () => P(() => {
    const R = GPIC[id], era = (typeof GERA_OF !== 'undefined' && GERA_OF[id] != null) ? GERA_OF[id] : 0;
    return gBack(era, R.b || {}) + R.draw();
  }, { bloom: 0.35, vig: 0.35, grain: 0.02 });
}
// what each picture shows, in words (for AIs that can't see pictures, and the pictures' alt text): keep it true to the drawing
const GPIC_DESC = {
  warrior: 'A wooden military base on green ancient hills under a morning sky, a leather war-cap beside it and two warriors in brown standing together.',
  wheel: 'A handcart loaded with goods on a dirt road through green hills, a porter with a load on his back walking beside it.',
  masonry: 'A stone fortress on a grassy plain, a stone bridge to its left and a pile of quarried rock in front.',
  sailing: 'A sailboat with a white sail on blue water, a small wooden port on the shore behind it.',
  metallurgy: 'A bronze helmet standing large in the warm glow of a forge, a soldier beside it.',
  horses: 'A pack horse carrying bags on green hills, an iron helmet of the cavalry beside it.',
  irrigation: 'An irrigated farm with neat green and gold fields and a blue canal running past, a columned university building on the left.',
  carriages: 'A horse-drawn carriage on a dirt road, a horse standing to its left.',
  mechanics: 'A big iron gear wheel standing in a village, a small town of houses behind it and a craftsman in dark clothes beside it.',
  printing: 'A university building with a flask of research in front of it, two scholars in dark robes talking.',
  optics: 'A brass telescope on a hill under a starry night sky, an astronomer in blue standing beside it.',
  shipbuilding: 'A large galleon with three masts on blue water, a harbour on the shore behind.',
  gunpowder: 'A cannon firing: a puff of grey smoke and an orange flash at its mouth, an iron helmet in front.',
  firearms: 'A machine-gun nest behind sandbags on open ground, a steel helmet beside it.',
  caravans: 'A big covered wagon of a trade caravan on sandy desert ground, a horse beside it, under a warm hazy sky.',
  steam: 'A steam power plant with a tall chimney sending up grey smoke, a steamship on the left.',
  railways: 'A railway station beside a railway line with wooden sleepers and steel rails, smoke rising from a locomotive and a truck by the track.',
  petroleum: 'An oil derrick standing on the plain, an oil power plant beside it and a cargo freighter at the left edge.',
  electricity: 'A mining rig under power lines, a bright yellow lightning bolt in the sky to the left.',
  refrigeration: 'A granary in cold blue light under a pale sky, a sheaf of wheat in front of it.',
  radio: 'A large radio telescope dish on a hill, radio waves curving out from it into the sky.',
  meteorology: 'A grey stormy sky full of heavy clouds with a lightning bolt, a small radio dish and a weather mast on the ground and a town below.',
  seismology: 'A town of tall buildings with a crack running through the ground in front, a large rock on the left and a red seismograph line zig-zagging in the air.',
  mechfarm: 'A mechanized farm with machinery among wide fields, a truck parked in front.',
  automobile: 'A cargo truck driving along a paved road with a dashed centre line, a modern soldier\'s helmet beside it.',
  flight: 'A propeller plane flying across a clear blue sky, its shadow on the ground, an airport below on the left.',
  armor: 'A modern tank helmet standing large in front of drifting battle smoke, an infantry soldier beside it.',
  rocketry: 'A missile silo on the ground, a rocket rising into the sky on a trail of white smoke, and a jet plane flying high on the left.',
  electronics: 'A chip factory, a field of solar panels on the left and a computer chip in the right corner.',
  quakeproof: 'A sturdy modern house standing on cracked ground, a block of buildings to its left.',
  batteries: 'An electric truck on a paved road, a large battery beside it.',
  computing: 'A central computer building under a deep blue evening sky, a data center on the left and a cargo jet flying overhead.',
  mccs: 'An upgraded central computer glowing with blue light under a night-blue sky, a data center beside it.',
  qca: 'A quantum computer building glowing violet under a purple night sky, an observatory dome to its left.',
  cais: 'An artificial-intelligence computer building wrapped in a cyan glow, a self-driving hauler in front of it.',
  fission: 'A nuclear reactor with a white cloud of steam rising, a block of uranium in front.',
  nukes: 'A nuclear warhead standing under a red, burning sky with an orange glow, a missile silo beside it.',
  spaceflight: 'A rocket standing on its launch pad under a dawn sky, its exhaust glowing orange, an ice drill on the left.',
  weathersat: 'A weather satellite with blue solar panels in orbit above the curve of the Earth, a rocket climbing on the left.',
  shielding: 'An AI computer glowing cyan in space, green and blue bands of aurora arching over it like a shield, a red planet\'s surface below.',
  orbital: 'A reusable rocket coasting along a dotted orbit line high above the curve of the Earth.',
  reusable: 'A reusable rocket coming down onto a landing pad, its engine glowing, a launch pad on the left.',
  domes: 'Three clear glass bubble habitats on grey moon dust, lit warmly from inside, stars behind.',
  terraform: 'A terraformer standing on red desert ground, a spreading patch of green growing around it, space and a red planet\'s rim behind.',
  bombers: 'A large strategic bomber flying across a pale dusk sky, an airport below on the left.',
  ipbm: 'A nuclear warhead high above a red planet\'s surface, its dotted orange flight path curving away to another small red planet.',
  casimir: 'A reusable rocket inside a glowing violet warp ring in space above the curve of the Earth.',
  dyson: 'The Sun in deep space ringed by two dotted circles of the Dyson swarm, a Dyson receiver at the bottom right.',
};
