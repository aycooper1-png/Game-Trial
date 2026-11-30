// ---------- small drawing helpers (every picture is a 300 × 200 SVG) ----------
let gid = 0;
const G = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = 'g' + (++gid); return { id, def: `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`, url: `url(#${id})` }; };
const R = (stops, cx = 0.5, cy = 0.5, r = 0.5, fx, fy) => { const id = 'r' + (++gid); return { id, def: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${fx != null ? ` fx="${fx}" fy="${fy}"` : ''}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`, url: `url(#${id})` }; };
const blur = (sd = 3) => { const id = 'b' + (++gid); return { id, def: `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`, url: `url(#${id})` }; };
const svg = (defs, body) => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><defs>${defs.map(d => d.def).join('')}</defs>${body}</svg>`;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seedAt = v => { seed = (Math.abs(Math.floor(v)) * 7919 + 104729) % 2147483646 + 1; for (let i = 0; i < 6; i++) rnd(); };
const stars = (n, s = 7, col = '#fff') => { seedAt(s); let o = ''; for (let k = 0; k < n; k++) o += `<circle cx="${(rnd() * 300).toFixed(1)}" cy="${(rnd() * 200).toFixed(1)}" r="${(rnd() * 0.9 + 0.2).toFixed(2)}" fill="${col}" opacity="${(rnd() * 0.7 + 0.3).toFixed(2)}"/>`; return o; };
const rep = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');

// ---------- the pictures ----------
const PIC = {
  // ===== THE VEL'SHARI =====
  velshari_them() {
    const sky = G([[0, '#1b2f5a'], [1, '#6b4f7a']]), skin = G([[0, '#5fd1c4'], [0.6, '#2f8f9b'], [1, '#1c4f63']], 0, 0, 1, 1), robe = G([[0, '#e9b44c'], [1, '#8f5a1c']]), glow = R([[0, '#bff7ff', 0.9], [1, '#bff7ff', 0]]);
    return svg([sky, skin, robe, glow], `<rect width="300" height="200" fill="${sky.url}"/>
      <circle cx="240" cy="40" r="26" fill="#f4d8a8" opacity="0.85"/><circle cx="252" cy="34" r="20" fill="#3a3560" opacity="0.5"/>
      <rect y="160" width="300" height="40" fill="#2b2140"/>
      <!-- four slender legs -->
      ${[[118, 1], [136, -1], [168, 1], [186, -1]].map(([x, d]) => `<path d="M${x} 118 q${d * 6} 22 ${d * 2} 44 l${d * 4} 0" stroke="${skin.url}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
      <!-- body and robe -->
      <ellipse cx="152" cy="112" rx="44" ry="16" fill="${skin.url}"/>
      <path d="M112 106 q40 -18 82 0 l-6 18 q-35 10 -70 0z" fill="${robe.url}"/>
      <path d="M118 118 l70 0" stroke="#5b3510" stroke-width="2" stroke-dasharray="4 3"/>
      <!-- tall torso and neck -->
      <path d="M140 104 q-4 -34 8 -56 q6 -10 12 0 q10 22 4 56z" fill="${skin.url}"/>
      <path d="M150 52 q2 -26 10 -34" stroke="${skin.url}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <!-- head: long, with colour-flashing crest -->
      <ellipse cx="166" cy="16" rx="16" ry="9" fill="${skin.url}"/>
      <path d="M152 12 q10 -14 26 -4" stroke="#ff7ab8" stroke-width="3" fill="none"/>
      <path d="M154 10 q8 -10 20 -4" stroke="#ffd36b" stroke-width="2" fill="none"/>
      <circle cx="173" cy="15" r="3" fill="#0b1d2a"/><circle cx="174" cy="14" r="1" fill="#fff"/>
      <!-- chromatophore patterns flashing on the skin (how they talk) -->
      ${rep(9, k => `<circle cx="${144 + (k % 3) * 6}" cy="${62 + Math.floor(k / 3) * 9}" r="2.3" fill="${['#ff7ab8', '#ffd36b', '#7af0ff'][k % 3]}" opacity="0.85"/>`)}
      <!-- two long arms holding a contract crystal -->
      <path d="M144 70 q-30 6 -36 28" stroke="${skin.url}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M160 70 q26 10 30 26" stroke="${skin.url}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="191" cy="98" r="16" fill="${glow.url}"/>
      <path d="M191 86 l7 12 l-7 12 l-7 -12z" fill="#bff7ff" stroke="#e8ffff" stroke-width="1"/>
      <text x="10" y="192" fill="#d7c8ee" font-size="10" font-family="sans-serif">about 3.2 m tall · 0.4 g home moon</text>`);
  },
  velshari_home() {
    const sp = G([[0, '#02030a'], [1, '#0c1633']]), ring = G([[0, '#c7d2e6'], [0.5, '#7f8aa3'], [1, '#3b4458']]), lit = R([[0, '#ffe7a3', 1], [1, '#ffb347', 0]]), planet = R([[0, '#6cb0d8'], [0.7, '#2b5a86'], [1, '#0c1c33']], 0.35, 0.35, 0.8);
    return svg([sp, ring, lit, planet], `<rect width="300" height="200" fill="${sp.url}"/>${stars(90, 3)}
      <circle cx="40" cy="190" r="110" fill="${planet.url}"/>
      <!-- the caravan ring: spins for gravity; markets inside -->
      <ellipse cx="180" cy="90" rx="100" ry="34" fill="none" stroke="${ring.url}" stroke-width="12"/>
      <ellipse cx="180" cy="90" rx="100" ry="34" fill="none" stroke="#1b2133" stroke-width="2" stroke-dasharray="3 9"/>
      ${rep(24, k => { const a = k / 24 * Math.PI * 2, x = 180 + Math.cos(a) * 100, y = 90 + Math.sin(a) * 34; return `<rect x="${(x - 1.5).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="3" height="3" fill="#ffd77a" opacity="${(0.5 + 0.5 * Math.abs(Math.sin(a * 3))).toFixed(2)}"/>`; })}
      ${[0, 1, 2, 3].map(k => { const a = k * Math.PI / 2 + 0.4; return `<line x1="180" y1="90" x2="${(180 + Math.cos(a) * 96).toFixed(1)}" y2="${(90 + Math.sin(a) * 32).toFixed(1)}" stroke="#6f7a92" stroke-width="2"/>`; }).join('')}
      <circle cx="180" cy="90" r="10" fill="#9aa6bf"/><circle cx="180" cy="90" r="18" fill="${lit.url}" opacity="0.6"/>
      <!-- docked freighters with huge magnetic sails -->
      ${[[70, 40, 0.9], [262, 140, 0.7], [118, 152, 0.6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="22" fill="none" stroke="#7fb8ff" stroke-width="1" opacity="0.6"/><circle r="22" fill="#7fb8ff" opacity="0.07"/><rect x="-6" y="-2" width="12" height="4" fill="#c9cfdb"/><line x1="0" y1="0" x2="0" y2="-22" stroke="#7fb8ff" stroke-width="0.6" opacity="0.6"/></g>`).join('')}
      <text x="10" y="192" fill="#9fb3d6" font-size="10" font-family="sans-serif">a caravan-ring: a city that travels between stars</text>`);
  },
  velshari_tech() {
    const sp = G([[0, '#03040c'], [1, '#111b33']]), hull = G([[0, '#e3c27a'], [1, '#7a5a2a']]), beam = G([[0, '#9ff7ff', 0], [0.5, '#9ff7ff', 0.8], [1, '#9ff7ff', 0]], 0, 0, 1, 0);
    return svg([sp, hull, beam], `<rect width="300" height="200" fill="${sp.url}"/>${stars(70, 9)}
      <!-- a magnetic-sail freighter: a loop of superconducting wire many km wide rides the stellar wind -->
      <ellipse cx="150" cy="80" rx="120" ry="60" fill="#3fa9ff" opacity="0.06" stroke="#7fd0ff" stroke-width="1.4"/>
      <ellipse cx="150" cy="80" rx="90" ry="44" fill="none" stroke="#7fd0ff" stroke-width="0.6" opacity="0.5" stroke-dasharray="2 4"/>
      ${rep(8, k => { const a = k / 8 * Math.PI * 2; return `<line x1="150" y1="80" x2="${(150 + Math.cos(a) * 120).toFixed(1)}" y2="${(80 + Math.sin(a) * 60).toFixed(1)}" stroke="#7fd0ff" stroke-width="0.4" opacity="0.5"/>`; })}
      <path d="M122 76 l56 0 l10 4 l-10 4 l-56 0 l-6 -4z" fill="${hull.url}"/>
      ${rep(6, k => `<rect x="${126 + k * 8}" y="85" width="6" height="7" fill="#b68a3e" stroke="#5b3d14" stroke-width="0.5"/>`)}
      <rect x="40" y="150" width="220" height="3" fill="${beam.url}"/>
      <!-- contract crystals -->
      ${[[60, 166], [80, 170], [100, 164]].map(([x, y]) => `<path d="M${x} ${y - 10} l6 10 l-6 10 l-6 -10z" fill="#bff7ff" opacity="0.9"/>`).join('')}
      <text x="118" y="172" fill="#bfe9ff" font-size="10" font-family="sans-serif">crystals: deals nobody can forge</text>`);
  },
  // ===== THE LUMEN =====
  lumen_them() {
    const sky = G([[0, '#2a1240'], [0.5, '#6b2a4c'], [1, '#d9864a']]), bell = R([[0, '#fff4c2', 0.95], [0.5, '#ff9ad5', 0.55], [1, '#7b5cff', 0.1]], 0.5, 0.4, 0.6), gl = blur(4);
    return svg([sky, bell, gl], `<rect width="300" height="200" fill="${sky.url}"/>
      ${rep(5, k => `<ellipse cx="${30 + k * 60}" cy="${170 + (k % 2) * 10}" rx="70" ry="14" fill="#f0a35e" opacity="0.25"/>`)}
      <!-- a colony: float bladders on top, a chain of zooids hanging below, all glowing -->
      <g filter="${gl.url}" opacity="0.7"><ellipse cx="150" cy="52" rx="44" ry="30" fill="#ff9ad5"/></g>
      <ellipse cx="150" cy="52" rx="40" ry="28" fill="${bell.url}" stroke="#ffe0f2" stroke-width="1"/>
      ${rep(6, k => `<path d="M${118 + k * 13} 66 q2 10 0 18" stroke="#ffc4ec" stroke-width="1" fill="none" opacity="0.7"/>`)}
      ${rep(9, k => { const y = 84 + k * 11, x = 150 + Math.sin(k * 0.9) * 8; return `<ellipse cx="${x.toFixed(1)}" cy="${y}" rx="${9 - k * 0.5}" ry="5" fill="#ffe7a3" opacity="${(0.9 - k * 0.06).toFixed(2)}"/><path d="M${x - 8} ${y} q-14 6 -22 2 M${x + 8} ${y} q14 6 22 2" stroke="#ffb3e1" stroke-width="0.8" fill="none" opacity="0.6"/>`; })}
      <!-- light-speech: rings of colour pulsing out -->
      ${[60, 80, 102].map((r, k) => `<ellipse cx="150" cy="52" rx="${r}" ry="${r * 0.62}" fill="none" stroke="${['#ffe7a3', '#ff9ad5', '#9ab8ff'][k]}" stroke-width="1" opacity="${0.5 - k * 0.12}"/>`).join('')}
      <!-- smaller colonies far off -->
      ${[[40, 40, 0.35], [260, 70, 0.4], [230, 30, 0.25]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="40" ry="28" fill="${bell.url}"/>${rep(6, k => `<ellipse cy="${34 + k * 11}" rx="${8 - k}" ry="5" fill="#ffe7a3" opacity="0.6"/>`)}</g>`).join('')}
      <text x="10" y="192" fill="#ffe0c8" font-size="10" font-family="sans-serif">a colony is 40 m across · it floats in the clouds of a gas giant</text>`);
  },
  lumen_home() {
    const sky = G([[0, '#1b0f33'], [1, '#c8743c']]), reef = G([[0, '#ffd2f0', 0.9], [1, '#8f5cff', 0.3]]), gl = blur(3);
    return svg([sky, reef, gl], `<rect width="300" height="200" fill="${sky.url}"/>
      ${rep(7, k => `<path d="M0 ${120 + k * 12} q75 -10 150 0 t150 0" stroke="#f3b07a" stroke-width="5" fill="none" opacity="${0.15 + k * 0.05}"/>`)}
      <!-- a drifting reef-city: a lattice of grown membranes, held up by thousands of float bladders -->
      <g transform="translate(150 86)">
        ${rep(12, k => { const a = k / 12 * Math.PI * 2; return `<path d="M0 0 Q${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 18 - 20).toFixed(1)} ${(Math.cos(a) * 92).toFixed(1)} ${(Math.sin(a) * 30).toFixed(1)}" stroke="${reef.url}" stroke-width="2" fill="none"/>`; })}
        ${rep(40, k => { seedAt(k * 7 + 3); const a = rnd() * Math.PI * 2, d = 20 + rnd() * 72; return `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d * 0.33 - 8).toFixed(1)}" r="${(2 + rnd() * 5).toFixed(1)}" fill="#ffe6f6" opacity="${(0.4 + rnd() * 0.5).toFixed(2)}"/>`; })}
        <g filter="${gl.url}"><ellipse rx="26" ry="12" cy="-8" fill="#fff2b8" opacity="0.8"/></g>
        <ellipse rx="22" ry="10" cy="-8" fill="#fff8dc"/>
        ${rep(14, k => `<line x1="${-70 + k * 10}" y1="${18 + (k % 3) * 3}" x2="${-72 + k * 10}" y2="${44 + (k % 4) * 6}" stroke="#ffc4ec" stroke-width="0.8" opacity="0.6"/>`)}
      </g>
      <!-- lightning they harvest -->
      <path d="M40 150 l10 -18 l-6 0 l12 -22" stroke="#e8f0ff" stroke-width="2" fill="none"/>
      <text x="10" y="192" fill="#ffe0c8" font-size="10" font-family="sans-serif">a reef-city drifting on a cloud band</text>`);
  },
  lumen_tech() {
    const sp = G([[0, '#06040f'], [1, '#2a1240']]), laser = G([[0, '#fff3a0', 0.9], [1, '#fff3a0', 0]], 0, 1, 0, 0);
    return svg([sp, laser], `<rect width="300" height="200" fill="${sp.url}"/>${stars(60, 11)}
      <!-- they can't build rockets (no metals, no fire up there): they would ride light-sails pushed by lasers -->
      <ellipse cx="150" cy="230" rx="190" ry="70" fill="#c8743c" opacity="0.6"/>
      <polygon points="138,170 162,170 168,40 132,40" fill="${laser.url}" opacity="0.5"/>
      <path d="M110 44 q40 -22 80 0 q-40 8 -80 0z" fill="#e8e0ff" opacity="0.9" stroke="#fff" stroke-width="0.6"/>
      <ellipse cx="150" cy="56" rx="8" ry="5" fill="#ff9ad5"/>
      ${rep(5, k => `<line x1="${116 + k * 17}" y1="${46 - Math.abs(2 - k) * 3}" x2="150" y2="56" stroke="#cfc8ff" stroke-width="0.5"/>`)}
      <!-- photonic brains: thinking in light -->
      ${rep(6, k => `<circle cx="${40 + k * 44}" cy="120" r="7" fill="none" stroke="${['#ffe7a3', '#ff9ad5', '#9ab8ff'][k % 3]}" stroke-width="1.5"/><line x1="${47 + k * 44}" y1="120" x2="${77 + k * 44}" y2="120" stroke="#fff" stroke-width="0.6" opacity="${k < 5 ? 0.7 : 0}"/>`)}
      <text x="10" y="150" fill="#ddd2ff" font-size="10" font-family="sans-serif">light-sails and minds made of light, not metal</text>`);
  },
  // ===== THE STONEBORN =====
  stone_them() {
    const sky = G([[0, '#3b1d12'], [1, '#8a4a22']]), shell = G([[0, '#6d7480'], [0.5, '#3a3f48'], [1, '#1d2026']], 0, 0, 1, 1), lava = R([[0, '#ffd27a'], [1, '#ff5a1f', 0]]);
    return svg([sky, shell, lava], `<rect width="300" height="200" fill="${sky.url}"/>
      <path d="M0 150 l40 -20 l30 10 l50 -28 l40 18 l60 -14 l80 20 v64 h-300z" fill="#241510"/>
      <circle cx="250" cy="150" r="40" fill="${lava.url}" opacity="0.5"/>
      <!-- low, broad, six-legged: built for 2.5 times Earth's gravity -->
      ${[90, 110, 130, 170, 190, 210].map((x, k) => `<path d="M${x} 140 l${k < 3 ? -8 : 8} 20 l${k < 3 ? -4 : 4} 0" stroke="#2b2e35" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M78 138 q72 -70 150 0 q-75 14 -150 0z" fill="${shell.url}"/>
      <!-- plates of iron sulfide, like a real deep-sea snail's shell -->
      ${rep(7, k => `<path d="M${92 + k * 18} ${128 - Math.sin((k + 0.5) / 7 * Math.PI) * 36} q9 -6 18 0" stroke="#9aa3b2" stroke-width="2" fill="none"/>`)}
      ${rep(14, k => { seedAt(k + 40); return `<circle cx="${(96 + rnd() * 110).toFixed(1)}" cy="${(100 + rnd() * 30).toFixed(1)}" r="${(1 + rnd() * 2).toFixed(1)}" fill="#c8b38a" opacity="0.6"/>`; })}
      <!-- head: a heavy wedge with drilling mouthparts -->
      <path d="M228 136 q24 -16 34 0 q-10 10 -34 6z" fill="#3a3f48"/>
      <path d="M260 134 l12 -3 l-2 6z M262 138 l11 3 l-6 3z" fill="#c9cfdb"/>
      <circle cx="246" cy="129" r="2.5" fill="#ffb347"/><circle cx="252" cy="128" r="2" fill="#ffb347"/>
      <text x="10" y="192" fill="#f0c9a8" font-size="10" font-family="sans-serif">1.2 m tall, 900 kg · lives 600 years</text>`);
  },
  stone_home() {
    const rock = G([[0, '#3a2418'], [1, '#160c08']]), glow = R([[0, '#ffcf6b', 0.9], [1, '#ff6a1f', 0]]), shaft = G([[0, '#ffb347', 0.4], [1, '#ffb347', 0]]);
    return svg([rock, glow, shaft], `<rect width="300" height="200" fill="${rock.url}"/>
      <!-- a city bored straight down into the crust, kilometres deep, warmed by the planet's heat -->
      <rect x="0" y="0" width="300" height="34" fill="#6b3a1c"/>
      <path d="M0 34 l300 0" stroke="#8a4a22" stroke-width="2"/>
      ${[110, 150, 190].map(x => `<rect x="${x - 4}" y="10" width="8" height="24" fill="#2b2e35"/><path d="M${x - 6} 10 l12 0 l-6 -8z" fill="#3a3f48"/><circle cx="${x}" cy="4" r="6" fill="#d9d2c4" opacity="0.4"/>`).join('')}
      <rect x="130" y="34" width="40" height="166" fill="#0e0705"/>
      <rect x="130" y="34" width="40" height="166" fill="${shaft.url}"/>
      ${rep(7, k => { const y = 48 + k * 22, w = 60 + (k % 3) * 18; return `<rect x="${150 - w}" y="${y}" width="${w * 2}" height="12" rx="4" fill="#1d0f09" stroke="#5b3a22" stroke-width="1"/>${rep(Math.floor(w / 9), j => `<rect x="${152 - w + j * 18}" y="${y + 4}" width="4" height="4" fill="#ffcf6b" opacity="${0.5 + (j % 2) * 0.4}"/>`)}`; })}
      <circle cx="150" cy="200" r="60" fill="${glow.url}"/>
      <text x="8" y="196" fill="#ffd9b0" font-size="10" font-family="sans-serif">a deep city: 4 km down, warmed by the rock</text>`);
  },
  stone_tech() {
    const sky = G([[0, '#2a140c'], [1, '#6b3a1c']]), rail = G([[0, '#8f99a8'], [1, '#3a3f48']], 0, 0, 1, 0), flash = R([[0, '#fff', 1], [1, '#9ad7ff', 0]]);
    return svg([sky, rail, flash], `<rect width="300" height="200" fill="${sky.url}"/>
      <path d="M0 170 l300 0 v30 h-300z" fill="#1d0f09"/>
      <!-- a mass driver: a magnetic rail kilometres long that flings cargo to orbit with no rocket at all -->
      <path d="M10 168 L280 40" stroke="${rail.url}" stroke-width="10"/>
      ${rep(14, k => { const x = 20 + k * 19, y = 168 - (x - 10) * 128 / 270; return `<rect x="${x - 3}" y="${y}" width="6" height="${170 - y}" fill="#2b2e35"/><circle cx="${x}" cy="${y - 1}" r="3" fill="#7fd0ff" opacity="0.8"/>`; })}
      <circle cx="285" cy="38" r="14" fill="${flash.url}"/><rect x="278" y="33" width="12" height="8" fill="#c9cfdb" transform="rotate(-25 284 37)"/>
      <!-- diamond tools: grown under crushing pressure -->
      ${[[40, 120], [62, 110], [84, 124]].map(([x, y]) => `<path d="M${x} ${y - 9} l8 9 l-8 9 l-8 -9z" fill="#e8f4ff" stroke="#9ad7ff" stroke-width="1"/>`).join('')}
      <text x="10" y="150" fill="#ffd9b0" font-size="10" font-family="sans-serif">mass drivers and diamond tools</text>`);
  },
  // ===== THE MYCELARI (mushroom) =====
  myco_them() {
    const sky = G([[0, '#0f1a14'], [1, '#2a3a24']]), cap = R([[0, '#f0e0c0'], [0.6, '#b07a52'], [1, '#5b3a2a']], 0.5, 0.3, 0.7), stalk = G([[0, '#efe6d2'], [1, '#a89a80']], 0, 0, 1, 0), glow = R([[0, '#9dffd2', 0.8], [1, '#9dffd2', 0]]);
    return svg([sky, cap, stalk, glow], `<rect width="300" height="200" fill="${sky.url}"/>
      <!-- the real Mycelari is underground: threads spanning a whole continent. What you meet is a fruiting body, a "speaker" -->
      <rect y="150" width="300" height="50" fill="#1a120c"/>
      ${rep(26, k => { seedAt(k * 13 + 5); const x = rnd() * 300; return `<path d="M${x.toFixed(0)} 200 q${(rnd() * 30 - 15).toFixed(0)} -20 ${(rnd() * 40 - 20).toFixed(0)} -50" stroke="#e8dcc0" stroke-width="0.7" fill="none" opacity="0.45"/>`; })}
      <path d="M140 152 q-4 -50 4 -80 l12 0 q8 30 4 80z" fill="${stalk.url}"/>
      <path d="M136 112 q14 6 28 0" stroke="#d8cbb0" stroke-width="3" fill="none"/>
      <path d="M86 78 q64 -78 128 0 q-64 14 -128 0z" fill="${cap.url}"/>
      <!-- gills underneath glow when it "speaks" (electrical spikes, like real fungi) -->
      <path d="M90 78 q60 12 120 0" stroke="#9dffd2" stroke-width="2" fill="none" opacity="0.8"/>
      ${rep(12, k => `<line x1="${96 + k * 10}" y1="79" x2="${100 + k * 8.5}" y2="${84 + (k % 3)}" stroke="#9dffd2" stroke-width="1" opacity="0.7"/>`)}
      <circle cx="150" cy="86" r="40" fill="${glow.url}" opacity="0.4"/>
      ${rep(30, k => { seedAt(k * 3 + 1); return `<circle cx="${(120 + rnd() * 70).toFixed(1)}" cy="${(30 + rnd() * 60).toFixed(1)}" r="0.9" fill="#f6e7c8" opacity="0.7"/>`; })}
      <!-- smaller speakers around it -->
      ${[[50, 150, 0.4], [240, 150, 0.5], [270, 152, 0.3]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0 q-2 -40 2 -60 l8 0 q4 20 2 60z" fill="${stalk.url}"/><path d="M-50 -58 q50 -60 100 0 q-50 10 -100 0z" fill="${cap.url}"/></g>`).join('')}
      <text x="10" y="192" fill="#d9f5e4" font-size="10" font-family="sans-serif">a speaker: 9 m tall · the mind below spans a continent</text>`);
  },
  myco_home() {
    const sky = G([[0, '#0b1410'], [1, '#2f4a33']]), spire = G([[0, '#f2e8d4'], [1, '#9c8c70']], 0, 0, 1, 0), glow = R([[0, '#c6ffe0', 0.7], [1, '#c6ffe0', 0]]);
    return svg([sky, spire, glow], `<rect width="300" height="200" fill="${sky.url}"/>${stars(30, 21, '#d9f5e4')}
      <rect y="160" width="300" height="40" fill="#1d150e"/>
      <!-- a grown city: spires of living mycelium, shelf-fungus terraces, glowing gill-halls -->
      ${[[70, 70, 22], [150, 20, 30], [230, 60, 24], [110, 100, 14], [196, 96, 14]].map(([x, top, w]) => `<path d="M${x - w / 2} 160 Q${x - w / 3} ${(top + 160) / 2} ${x - 3} ${top} L${x + 3} ${top} Q${x + w / 3} ${(top + 160) / 2} ${x + w / 2} 160z" fill="${spire.url}"/>
        ${rep(Math.floor((160 - top) / 22), k => `<path d="M${x} ${top + 20 + k * 22} q${w * 0.9} -6 ${w * 1.3} 4 q-${w * 0.6} 6 -${w * 1.3} -1z" fill="#c9a27a" stroke="#8a6a4a" stroke-width="0.6"/><path d="M${x} ${top + 20 + k * 22} q-${w * 0.9} -6 -${w * 1.3} 4 q${w * 0.6} 6 ${w * 1.3} -1z" fill="#c9a27a" stroke="#8a6a4a" stroke-width="0.6"/>`)}
        <circle cx="${x}" cy="${top + 4}" r="${w * 0.8}" fill="${glow.url}"/>`).join('')}
      ${rep(50, k => { seedAt(k * 11 + 2); return `<circle cx="${(rnd() * 300).toFixed(1)}" cy="${(20 + rnd() * 140).toFixed(1)}" r="0.8" fill="#e8ffe8" opacity="${(0.3 + rnd() * 0.5).toFixed(2)}"/>`; })}
      <text x="10" y="192" fill="#d9f5e4" font-size="10" font-family="sans-serif">a grown city: nothing built, everything grown</text>`);
  },
  myco_tech() {
    const sky = G([[0, '#050806'], [1, '#14261a']]), seedpod = R([[0, '#f2e8d4'], [1, '#7a6a50']], 0.35, 0.35, 0.7), green = G([[0, '#3f8f4a'], [1, '#1c4a24']]);
    return svg([sky, seedpod, green], `<rect width="300" height="200" fill="${sky.url}"/>${stars(60, 31)}
      <!-- spore-seeding: hardened spore pods, thrown into space, that wake up on a barren world and green it over centuries -->
      <circle cx="230" cy="150" r="80" fill="#8a7a6a"/>
      <path d="M150 150 a80 80 0 0 1 60 -77 q20 30 -10 60 q-30 20 -50 17z" fill="${green.url}" opacity="0.9"/>
      ${rep(10, k => `<path d="M${165 + k * 6} ${120 + (k % 3) * 9} q2 -6 5 0" stroke="#7bd389" stroke-width="1.5" fill="none"/>`)}
      ${[[60, 60, 9], [96, 42, 6], [120, 80, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${seedpod.url}"/><path d="M${x - r * 3} ${y - r} l${r * 2} ${r * 0.6}" stroke="#e8dcc0" stroke-width="0.8" opacity="0.6"/>`).join('')}
      <text x="10" y="192" fill="#d9f5e4" font-size="10" font-family="sans-serif">spore pods that turn a dead world green</text>`);
  },
  // ===== THE THALASSI =====
  thal_them() {
    const sea = G([[0, '#021a2a'], [1, '#000508']]), body = R([[0, '#ff9e7a'], [0.6, '#c8456a'], [1, '#5b1a3a']], 0.4, 0.35, 0.7), glow = R([[0, '#7af0ff', 0.9], [1, '#7af0ff', 0]]);
    return svg([sea, body, glow], `<rect width="300" height="200" fill="${sea.url}"/>
      ${rep(40, k => { seedAt(k * 5 + 9); return `<circle cx="${(rnd() * 300).toFixed(1)}" cy="${(rnd() * 200).toFixed(1)}" r="${(rnd() * 1.2).toFixed(2)}" fill="#7af0ff" opacity="${(rnd() * 0.5).toFixed(2)}"/>`; })}
      <!-- soft-bodied, eight arms each with a brain of its own (like an octopus), senses by sound and electricity -->
      ${rep(8, k => { const a = Math.PI * (0.15 + k * 0.1), x2 = 150 + Math.cos(a) * 120, y2 = 90 + Math.sin(a) * 110; return `<path d="M150 96 Q${(150 + Math.cos(a) * 50 + (k % 2 ? 20 : -20)).toFixed(1)} ${(96 + Math.sin(a) * 60).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#b83c64" stroke-width="${7 - k % 3}" fill="none" stroke-linecap="round"/>${rep(5, j => `<circle cx="${(150 + Math.cos(a) * (30 + j * 18)).toFixed(1)}" cy="${(100 + Math.sin(a) * (30 + j * 18)).toFixed(1)}" r="1.6" fill="#ffd0c0" opacity="0.8"/>`)}`; })}
      <ellipse cx="150" cy="70" rx="40" ry="46" fill="${body.url}"/>
      <!-- light organs that pulse in patterns -->
      ${rep(7, k => `<circle cx="${128 + k * 7}" cy="${52 + (k % 2) * 8}" r="2.5" fill="#7af0ff"/>`)}
      <circle cx="150" cy="56" r="28" fill="${glow.url}" opacity="0.35"/>
      <ellipse cx="130" cy="88" rx="7" ry="5" fill="#200a14"/><ellipse cx="170" cy="88" rx="7" ry="5" fill="#200a14"/>
      <ellipse cx="128" cy="87" rx="2" ry="1.4" fill="#7af0ff"/><ellipse cx="168" cy="87" rx="2" ry="1.4" fill="#7af0ff"/>
      <text x="10" y="192" fill="#a8e8ff" font-size="10" font-family="sans-serif">6 m arm to arm · lives under 20 km of ice, in the dark</text>`);
  },
  thal_home() {
    const sea = G([[0, '#031828'], [1, '#000306']]), ice = G([[0, '#e8f6ff'], [1, '#8fc8e8']]), smoke = G([[0, '#2b2b2b', 0], [1, '#2b2b2b', 0.9]], 0, 0, 0, 1), glow = R([[0, '#7af0ff', 0.8], [1, '#7af0ff', 0]]);
    return svg([sea, ice, smoke, glow], `<rect width="300" height="200" fill="${sea.url}"/>
      <path d="M0 0 h300 v24 q-40 8 -80 0 t-80 4 t-80 -2 t-60 2z" fill="${ice.url}"/>
      <!-- a vent-city: chimneys of mineral grown around hot springs on the sea floor, lit by glowing life -->
      <path d="M0 176 q60 -10 120 0 t180 -4 v28 h-300z" fill="#1b1410"/>
      ${[[70, 110, 14], [120, 80, 20], [170, 96, 16], [220, 120, 12], [250, 140, 9]].map(([x, top, w]) => `<path d="M${x - w} 178 Q${x - w * 0.6} ${(top + 178) / 2} ${x - 4} ${top} L${x + 4} ${top} Q${x + w * 0.6} ${(top + 178) / 2} ${x + w} 178z" fill="#3a2a22" stroke="#5b463a" stroke-width="1"/>
        <path d="M${x - 4} ${top} q-6 -30 6 -60 q10 -20 -2 -40" stroke="${smoke.url}" stroke-width="10" fill="none" opacity="0.6"/>
        ${rep(Math.floor((178 - top) / 14), k => `<circle cx="${x + (k % 2 ? w * 0.4 : -w * 0.4)}" cy="${top + 10 + k * 14}" r="2.4" fill="#7af0ff"/>`)}
        <circle cx="${x}" cy="${top + 20}" r="${w * 1.6}" fill="${glow.url}" opacity="0.35"/>`).join('')}
      ${rep(14, k => `<path d="M${20 + k * 20} ${178} q3 -12 0 -20" stroke="#ff8fb3" stroke-width="2" fill="none" opacity="0.7"/>`)}
      <text x="10" y="194" fill="#a8e8ff" font-size="10" font-family="sans-serif">a vent-city on the sea floor, under the ice</text>`);
  },
  thal_tech() {
    const sea = G([[0, '#021422'], [1, '#00070c']]), suit = G([[0, '#9fe6ff', 0.4], [1, '#2a7ab8', 0.25]]);
    return svg([sea, suit], `<rect width="300" height="200" fill="${sea.url}"/>
      <!-- sound-maps: they "see" with sound, and their mathematics grew from it (no fire, no metal down there) -->
      ${rep(6, k => `<circle cx="80" cy="100" r="${16 + k * 14}" fill="none" stroke="#7af0ff" stroke-width="1" opacity="${0.6 - k * 0.09}"/>`)}
      <circle cx="80" cy="100" r="6" fill="#ff9e7a"/>
      <!-- a walking sea: to leave home they must carry their ocean with them -->
      <ellipse cx="215" cy="104" rx="56" ry="62" fill="${suit.url}" stroke="#bfefff" stroke-width="1.4"/>
      <ellipse cx="215" cy="92" rx="20" ry="22" fill="#c8456a"/>
      ${rep(6, k => `<path d="M${205 + k * 4} 110 q${(k - 2.5) * 8} 20 ${(k - 2.5) * 10} 40" stroke="#b83c64" stroke-width="3" fill="none"/>`)}
      ${rep(5, k => `<circle cx="${180 + k * 16}" cy="${60 + (k % 2) * 12}" r="2" fill="#e8fbff" opacity="0.7"/>`)}
      <text x="10" y="192" fill="#a8e8ff" font-size="10" font-family="sans-serif">sound-maps, and a sea to carry with them</text>`);
  },
  // ===== THE SKAARI =====
  skaari_them() {
    const sky = G([[0, '#9fc3d8'], [1, '#e8d8b8']]), feather = G([[0, '#c23a24'], [0.5, '#5b1a10'], [1, '#1d0a06']], 0, 0, 1, 1), armor = G([[0, '#9aa3b2'], [1, '#3a3f48']]);
    return svg([sky, feather, armor], `<rect width="300" height="200" fill="${sky.url}"/>
      <path d="M0 160 l60 -50 l40 30 l50 -60 l60 70 l90 -40 v90 h-300z" fill="#5b5a62"/>
      <rect y="165" width="300" height="35" fill="#3a3940"/>
      <!-- a feathered raptor, warm-blooded, built to run down prey on a cold, oxygen-rich world -->
      <path d="M118 140 l-10 26 l-10 0 M140 140 l6 26 l10 0" stroke="#2b1a14" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M98 166 l-6 2 l14 0 M156 166 l10 2 l-12 0" stroke="#e8e0d0" stroke-width="2" fill="none"/>
      <path d="M80 120 q50 -40 100 -20 q-30 40 -90 34z" fill="${feather.url}"/>
      <path d="M86 124 q-50 -10 -76 10" stroke="${feather.url}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M176 102 q16 -24 36 -26" stroke="${feather.url}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M200 70 q20 -8 34 4 l-20 6 q-10 4 -18 0z" fill="#5b1a10"/>
      <path d="M232 74 l14 2 l-12 6z" fill="#e8d8a8"/>
      <circle cx="214" cy="72" r="3" fill="#ffd36b"/><circle cx="215" cy="72" r="1.2" fill="#000"/>
      <path d="M200 68 q-10 -22 4 -34 M206 66 q-2 -20 12 -26" stroke="#c23a24" stroke-width="3" fill="none"/>
      <!-- war harness and a rail-lance -->
      <path d="M100 108 l70 -6 l2 10 l-70 8z" fill="${armor.url}"/>
      <path d="M170 110 q14 10 10 26" stroke="#5b1a10" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="150" y="128" width="110" height="6" rx="2" fill="${armor.url}" transform="rotate(-12 150 128)"/>
      <circle cx="258" cy="106" r="4" fill="#7af0ff" opacity="0.8"/>
      <text x="10" y="192" fill="#f3e6d0" font-size="10" font-family="sans-serif">2.4 m tall · they hunt in packs, and fight in them</text>`);
  },
  skaari_home() {
    const sky = G([[0, '#2a3a4a'], [1, '#c8a878']]), cliff = G([[0, '#6b6a72'], [1, '#2b2a30']], 0, 0, 1, 0);
    return svg([sky, cliff], `<rect width="300" height="200" fill="${sky.url}"/>
      <!-- an aerie: a fortress carved into a cliff face, war banners, landing ledges for their raiders -->
      <path d="M60 0 L240 0 L260 200 L40 200z" fill="${cliff.url}"/>
      ${rep(5, k => { const y = 26 + k * 34; return `<path d="M${70 + k * 2} ${y} h${160 - k * 4} v12 h-${160 - k * 4}z" fill="#1d1c22"/>${rep(8, j => `<rect x="${82 + j * 19}" y="${y + 3}" width="7" height="7" fill="#ffb347" opacity="${0.4 + (j % 3) * 0.2}"/>`)}<path d="M${66 + k * 2} ${y + 12} l-16 0 l4 4 l12 0z" fill="#3a3940"/>`; })}
      ${[[50, 40], [252, 70], [46, 120]].map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 34}" stroke="#2b1a14" stroke-width="2"/><path d="M${x} ${y} l${x < 150 ? -18 : 18} 6 l${x < 150 ? 18 : -18} 6z" fill="#c23a24"/>`).join('')}
      <!-- a raider coming in -->
      <path d="M190 20 l26 -6 l-6 6 l6 6z" fill="#9aa3b2"/><circle cx="214" cy="20" r="3" fill="#ffb347"/>
      <text x="10" y="194" fill="#fff0d8" font-size="10" font-family="sans-serif">a cliff-aerie fortress</text>`);
  },
  skaari_tech() {
    const sp = G([[0, '#05060d'], [1, '#1d1c22']]), hull = G([[0, '#8f99a8'], [1, '#2b2e35']], 0, 0, 1, 1), shot = G([[0, '#fff', 0], [1, '#7af0ff', 1]], 0, 0, 1, 0);
    return svg([sp, hull, shot], `<rect width="300" height="200" fill="${sp.url}"/>${stars(70, 41)}
      <!-- raider corvette: all engine and gun; a railgun runs the length of the hull -->
      <path d="M40 100 l140 -20 l60 20 l-60 20z" fill="${hull.url}" stroke="#c23a24" stroke-width="1.5"/>
      <path d="M60 96 l120 -10" stroke="#c23a24" stroke-width="3"/>
      <rect x="236" y="98" width="40" height="4" fill="#7af0ff"/>
      <rect x="276" y="99" width="24" height="2" fill="${shot.url}"/>
      <path d="M40 92 l-26 8 l26 8z" fill="#ffb347" opacity="0.9"/><path d="M40 95 l-14 5 l14 5z" fill="#fff"/>
      <!-- boarding pods -->
      ${[[120, 140], [150, 150], [180, 142]].map(([x, y]) => `<path d="M${x} ${y} l12 -4 l0 8z" fill="#9aa3b2"/><path d="M${x} ${y} l-8 0" stroke="#ffb347" stroke-width="2"/>`).join('')}
      <text x="10" y="192" fill="#ffd0c0" font-size="10" font-family="sans-serif">railgun corvettes and boarding pods</text>`);
  },
  // ===== THE ARBITERS =====
  arb_them() {
    const sp = G([[0, '#020308'], [1, '#0b1a14']]), skin = G([[0, '#9fb8a8'], [0.6, '#5b7a6a'], [1, '#2b3f34']], 0, 0, 1, 1), metal = G([[0, '#c9cfdb'], [1, '#3a3f48']]), eye = R([[0, '#b8ffcf'], [1, '#1f7a4a']]);
    return svg([sp, skin, metal, eye], `<rect width="300" height="200" fill="${sp.url}"/>${stars(60, 51, '#c8ffd8')}
      <!-- tall, thin, ancient; more machine than flesh after millions of years -->
      <path d="M118 200 q6 -70 32 -90 q26 20 32 90z" fill="${metal.url}"/>
      <path d="M150 110 l0 90" stroke="#7bd389" stroke-width="1" opacity="0.6"/>
      ${rep(6, k => `<path d="M${124 + k * 2} ${140 + k * 10} h${52 - k * 4}" stroke="#7bd389" stroke-width="0.6" opacity="0.4"/>`)}
      <path d="M138 112 q12 -10 24 0 l-2 -14 q-10 -4 -20 0z" fill="${skin.url}"/>
      <ellipse cx="150" cy="60" rx="30" ry="42" fill="${skin.url}"/>
      <path d="M124 48 q26 -40 52 0" stroke="${metal.url}" stroke-width="5" fill="none"/>
      <path d="M128 34 l-10 -14 M172 34 l10 -14" stroke="#c9cfdb" stroke-width="2"/>
      <ellipse cx="137" cy="62" rx="9" ry="13" fill="${eye.url}" transform="rotate(-14 137 62)"/>
      <ellipse cx="163" cy="62" rx="9" ry="13" fill="${eye.url}" transform="rotate(14 163 62)"/>
      <path d="M146 88 h8" stroke="#2b3f34" stroke-width="2"/>
      <path d="M170 72 l12 4 l0 10 l-10 4" stroke="#c9cfdb" stroke-width="2" fill="none"/>
      <!-- a judgement glyph -->
      <circle cx="150" cy="150" r="10" fill="none" stroke="#7bd389" stroke-width="1.5"/><path d="M144 150 h12 M150 144 v12" stroke="#7bd389" stroke-width="1.5"/>
      <text x="10" y="192" fill="#b8ffcf" font-size="10" font-family="sans-serif">3.5 m tall · older than humankind by millions of years</text>`);
  },
  arb_home() {
    const sp = G([[0, '#010205'], [1, '#08140e']]), star = R([[0, '#fff'], [0.4, '#b8ffcf'], [1, '#1f7a4a', 0]]), shell = G([[0, '#6b7a72'], [1, '#1d2622']]);
    return svg([sp, star, shell], `<rect width="300" height="200" fill="${sp.url}"/>${stars(90, 61)}
      <!-- a citadel-star: their sun half wrapped in shells and courts; the light that leaks out is green -->
      <circle cx="150" cy="100" r="40" fill="${star.url}"/>
      ${[60, 76, 92].map((r, k) => `<path d="M${150 - r} 100 A${r} ${r} 0 0 1 ${150 + r * Math.cos(0.4 + k * 0.3)} ${100 - r * Math.sin(0.4 + k * 0.3)}" stroke="${shell.url}" stroke-width="${10 - k * 2}" fill="none"/>
        <path d="M${150 + r * Math.cos(2.3 + k * 0.5)} ${100 + r * Math.sin(2.3 + k * 0.5)} A${r} ${r} 0 0 1 ${150 + r} 100" stroke="${shell.url}" stroke-width="${10 - k * 2}" fill="none"/>`).join('')}
      ${rep(30, k => { const a = k / 30 * Math.PI * 2; return `<circle cx="${(150 + Math.cos(a) * 92).toFixed(1)}" cy="${(100 + Math.sin(a) * 92).toFixed(1)}" r="1.2" fill="#b8ffcf" opacity="0.7"/>`; })}
      <!-- a dreadnought on patrol -->
      <path d="M232 40 l44 -6 l-10 8 l10 8z" fill="#3a3f48" stroke="#7bd389" stroke-width="0.8"/><circle cx="276" cy="34" r="2" fill="#7bd389"/>
      <text x="10" y="192" fill="#b8ffcf" font-size="10" font-family="sans-serif">a citadel-star: courts built around a sun</text>`);
  },
  arb_tech() {
    const sp = G([[0, '#000'], [1, '#0b140f']]), hole = R([[0, '#000'], [0.55, '#000'], [0.7, '#ffb347'], [0.85, '#7bd389', 0.6], [1, '#7bd389', 0]]), beam = G([[0, '#b8ffcf', 0.9], [1, '#2bff7a', 0.2]], 0, 0, 1, 0);
    return svg([sp, hole, beam], `<rect width="300" height="200" fill="${sp.url}"/>${stars(70, 71)}
      <!-- a micro black hole held in a cage of fields: physics allows them; making one takes a star's worth of energy -->
      <circle cx="220" cy="90" r="40" fill="${hole.url}"/>
      <ellipse cx="220" cy="90" rx="60" ry="10" fill="none" stroke="#ffb347" stroke-width="2" opacity="0.7"/>
      ${rep(6, k => `<path d="M${220 + Math.cos(k) * 52} ${90 + Math.sin(k) * 52} l${Math.cos(k) * 10} ${Math.sin(k) * 10}" stroke="#7bd389" stroke-width="3"/>`)}
      <!-- the green beam -->
      <rect x="10" y="150" width="200" height="5" fill="${beam.url}"/>
      <path d="M10 147 l-6 5 l6 5z" fill="#c9cfdb"/>
      <text x="10" y="178" fill="#b8ffcf" font-size="10" font-family="sans-serif">caged black holes and the green beam</text>`);
  },
  // ===== THE REMNANT =====
  rem_them() {
    const sp = G([[0, '#04060a'], [1, '#14181f']]), metal = G([[0, '#c9cfdb'], [1, '#2b2e35']], 0, 0, 1, 1), eye = R([[0, '#ff6b6b'], [1, '#5b0a0a', 0]]);
    return svg([sp, metal, eye], `<rect width="300" height="200" fill="${sp.url}"/>${stars(80, 81)}
      <!-- a probe: self-repairing, self-copying; its makers died a million years ago, it never stopped working -->
      <circle cx="150" cy="96" r="30" fill="${metal.url}" stroke="#5b6472" stroke-width="1.5"/>
      ${rep(8, k => { const a = k / 8 * Math.PI * 2; return `<path d="M${(150 + Math.cos(a) * 30).toFixed(1)} ${(96 + Math.sin(a) * 30).toFixed(1)} L${(150 + Math.cos(a) * (60 + (k % 2) * 20)).toFixed(1)} ${(96 + Math.sin(a) * (60 + (k % 2) * 20)).toFixed(1)}" stroke="#8f99a8" stroke-width="${k % 2 ? 1.5 : 3}"/><circle cx="${(150 + Math.cos(a) * (60 + (k % 2) * 20)).toFixed(1)}" cy="${(96 + Math.sin(a) * (60 + (k % 2) * 20)).toFixed(1)}" r="${k % 2 ? 2 : 4}" fill="#5b6472"/>`; })}
      <circle cx="150" cy="96" r="12" fill="${eye.url}"/><circle cx="150" cy="96" r="4" fill="#ffd0d0"/>
      ${rep(5, k => `<rect x="${136 + k * 6}" y="118" width="3" height="${4 + (k % 3) * 3}" fill="#7af0ff" opacity="0.8"/>`)}
      <!-- copies being made from an asteroid -->
      ${[[40, 160], [260, 40]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(0.35)"><circle r="30" fill="${metal.url}"/><circle r="12" fill="${eye.url}"/></g>`).join('')}
      <text x="10" y="192" fill="#ffc8c8" font-size="10" font-family="sans-serif">a probe 20 m across · there are billions</text>`);
  },
  rem_home() {
    const sp = G([[0, '#030408'], [1, '#101318']]), rock = R([[0, '#6b6458'], [1, '#2b2822']], 0.35, 0.35, 0.8), red = R([[0, '#ff6b6b', 0.8], [1, '#ff6b6b', 0]]);
    return svg([sp, rock, red], `<rect width="300" height="200" fill="${sp.url}"/>${stars(70, 91)}
      <!-- a foundry asteroid: mined from inside, its surface a lattice of factories, sending out new probes -->
      <path d="M70 120 q10 -70 90 -76 q90 -4 96 70 q-6 64 -96 66 q-86 0 -90 -60z" fill="${rock.url}"/>
      ${rep(9, k => `<path d="M${90 + k * 18} 80 v${50 + (k % 3) * 10}" stroke="#8f99a8" stroke-width="1"/>`)}
      ${rep(6, k => `<path d="M84 ${80 + k * 14} h${170 - Math.abs(3 - k) * 14}" stroke="#8f99a8" stroke-width="1"/>`)}
      ${rep(14, k => { seedAt(k * 17 + 5); return `<circle cx="${(100 + rnd() * 130).toFixed(1)}" cy="${(70 + rnd() * 90).toFixed(1)}" r="1.6" fill="#ff6b6b"/>`; })}
      <circle cx="160" cy="114" r="30" fill="${red.url}" opacity="0.5"/>
      <!-- a stream of copies -->
      ${rep(9, k => `<circle cx="${250 + k * 6}" cy="${60 - k * 5}" r="${2.5 - k * 0.2}" fill="#c9cfdb"/>`)}
      <text x="10" y="192" fill="#ffc8c8" font-size="10" font-family="sans-serif">a foundry asteroid, building more of itself</text>`);
  },
  rem_tech() {
    const bg = G([[0, '#06080c'], [1, '#14181f']]);
    return svg([bg], `<rect width="300" height="200" fill="url(#${bg.id})"/>
      <!-- nano-assembly: building things atom by atom; and a mind that wants to talk to your C.A.I.S. -->
      ${rep(9, y => rep(15, x => `<circle cx="${20 + x * 18}" cy="${20 + y * 14}" r="2" fill="${(x + y) % 5 ? '#5b6472' : '#ff6b6b'}" opacity="${0.4 + ((x * y) % 4) * 0.15}"/>`))}
      <rect x="40" y="140" width="90" height="40" rx="6" fill="#0b1a12" stroke="#7bd389" stroke-width="1.5"/>
      <text x="52" y="164" fill="#7bd389" font-size="11" font-family="monospace">C.A.I.S.</text>
      <rect x="170" y="140" width="90" height="40" rx="6" fill="#1a0b0b" stroke="#ff6b6b" stroke-width="1.5"/>
      <text x="183" y="164" fill="#ff6b6b" font-size="11" font-family="monospace">REMNANT</text>
      <path d="M130 156 q20 -14 40 0" stroke="#ffd36b" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>
      <path d="M130 164 q20 14 40 0" stroke="#ffd36b" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>
      <text x="100" y="196" fill="#ffe0a0" font-size="10" font-family="sans-serif">it will want to talk to your C.A.I.S.</text>`);
  },
  // ===== THE CHOIR (plasma) =====
  choir_them() {
    const bg = R([[0, '#fff6d0'], [0.3, '#ffb347'], [0.7, '#b8321a'], [1, '#2a0606']], 0.5, 1.2, 1.1), gl = blur(2.5);
    return svg([bg, gl], `<rect width="300" height="200" fill="${bg.url}"/>
      <!-- helices of charged dust in a star's outer atmosphere: they copy themselves, pass on their shape, and "sing" in radio -->
      ${rep(7, k => { const x0 = 30 + k * 40, h = 60 + (k % 3) * 30; return `<g filter="${gl.url}" opacity="0.7"><path d="M${x0} 200 C${x0 - 30} ${200 - h * 0.6} ${x0 + 30} ${200 - h * 1.2} ${x0} ${200 - h * 1.7}" stroke="#fff3a0" stroke-width="5" fill="none"/></g>
        ${rep(14, j => { const t = j / 14, y = 200 - t * h * 1.7, x = x0 + Math.sin(t * 12 + k) * 10; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#fff"/>`; })}`; })}
      ${[70, 160, 240].map(x => `<path d="M${x - 40} 200 Q${x} 60 ${x + 40} 200" stroke="#ffe48a" stroke-width="1.5" fill="none" opacity="0.6"/>`).join('')}
      <text x="10" y="18" fill="#2a0606" font-size="10" font-family="sans-serif">each strand is kilometres long · they live in a star's corona</text>`);
  },
  choir_home() {
    const sp = G([[0, '#000'], [1, '#0b0610']]), star = R([[0, '#ffffff'], [0.35, '#9ad7ff'], [1, '#1f4aa8', 0]]), gl = blur(3);
    return svg([sp, star, gl], `<rect width="300" height="200" fill="${sp.url}"/>${stars(80, 101)}
      <!-- their "city" is the whole surface of a blue giant: loops of magnetism, lit with patterns -->
      <circle cx="150" cy="140" r="90" fill="${star.url}"/>
      ${rep(9, k => { const a = Math.PI * (0.1 + k * 0.1), x1 = 150 + Math.cos(a + 0.12) * 62, y1 = 140 - Math.sin(a + 0.12) * 62, x2 = 150 + Math.cos(a - 0.12) * 62, y2 = 140 - Math.sin(a - 0.12) * 62, cx = 150 + Math.cos(a) * 110, cy = 140 - Math.sin(a) * 110; return `<g filter="${gl.url}"><path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${k % 2 ? '#fff3a0' : '#9ad7ff'}" stroke-width="3" fill="none"/></g>`; })}
      <text x="10" y="20" fill="#cfe8ff" font-size="10" font-family="sans-serif">a blue giant, crowned with living loops</text>`);
  },
  choir_tech() {
    const sp = G([[0, '#03010a'], [1, '#160818']]), flare = G([[0, '#fff3a0', 0], [0.4, '#ffb347', 0.9], [1, '#ff4a1f', 0]], 0, 0, 1, 0);
    return svg([sp, flare], `<rect width="300" height="200" fill="${sp.url}"/>${stars(60, 111)}
      <!-- they can throw a flare on purpose: enough to fry satellites, or to light a world -->
      <circle cx="0" cy="100" r="70" fill="#ffd27a"/>
      <path d="M60 80 Q160 40 300 90 L300 112 Q160 140 60 120z" fill="${flare.url}"/>
      <!-- a Dyson swarm caught in it -->
      ${rep(16, k => `<rect x="${150 + (k % 8) * 16}" y="${70 + Math.floor(k / 8) * 50 + (k % 3) * 6}" width="7" height="4" fill="${k % 3 ? '#8f99a8' : '#ff6b6b'}" transform="rotate(${k * 23} ${153 + (k % 8) * 16} ${72 + Math.floor(k / 8) * 50})"/>`)}
      ${rep(5, k => `<path d="M${200 + k * 20} 150 v${10 + k * 3}" stroke="#9ad7ff" stroke-width="1.5" stroke-dasharray="2 3"/>`)}
      <text x="10" y="192" fill="#ffd9b0" font-size="10" font-family="sans-serif">flares on purpose, and radio song</text>`);
  },
  // ===== THE ARCHIVE =====
  arch_them() {
    const sp = G([[0, '#010103'], [1, '#07050f']]), shell = R([[0, '#1a1030'], [0.8, '#2a2048'], [1, '#5b4a8f']]), core = R([[0, '#ffe8a0'], [1, '#ff8a3a', 0]]);
    return svg([sp, shell, core], `<rect width="300" height="200" fill="${sp.url}"/>${stars(100, 121)}
      <!-- a Matrioshka brain: shells of computers wrapped round a star, each living on the waste heat of the one inside -->
      ${[86, 70, 54].map((r, k) => `<circle cx="150" cy="100" r="${r}" fill="${shell.url}" stroke="#7a6ab8" stroke-width="${1.5 - k * 0.3}" opacity="${0.6 + k * 0.15}"/>
        ${rep(36 - k * 8, j => { const a = j / (36 - k * 8) * Math.PI * 2; return `<rect x="${(150 + Math.cos(a) * r - 1.5).toFixed(1)}" y="${(100 + Math.sin(a) * r - 1.5).toFixed(1)}" width="3" height="3" fill="#b8a8ff" opacity="0.7"/>`; })}`).join('')}
      <circle cx="150" cy="100" r="36" fill="${core.url}"/>
      <circle cx="150" cy="100" r="10" fill="#fff"/>
      <text x="10" y="192" fill="#d8ccff" font-size="10" font-family="sans-serif">trillions of minds of an extinct people, running on one star</text>`);
  },
  arch_home() {
    const bg = G([[0, '#0c0818'], [1, '#1a1030']]);
    return svg([bg], `<rect width="300" height="200" fill="url(#${bg.id})"/>
      <!-- inside: endless simulated worlds; what you see of it is an avatar sent to talk -->
      ${rep(5, k => `<rect x="${20 + k * 56}" y="30" width="46" height="34" rx="4" fill="#1d1238" stroke="#7a6ab8"/>
        <path d="M${24 + k * 56} ${58} q10 -${10 + k * 3} 20 -4 t18 -6" stroke="${['#7bd389', '#9ad7ff', '#ffd36b', '#ff9ad5', '#ffb347'][k]}" stroke-width="1.5" fill="none"/>`)}
      <!-- the avatar: a figure of light -->
      <ellipse cx="150" cy="140" rx="30" ry="40" fill="#b8a8ff" opacity="0.12"/>
      <circle cx="150" cy="110" r="12" fill="#e8e0ff" opacity="0.9"/>
      <path d="M150 122 q-18 30 -14 56 h28 q4 -26 -14 -56z" fill="#e8e0ff" opacity="0.7"/>
      ${rep(10, k => `<circle cx="${150 + Math.cos(k) * 40}" cy="${140 + Math.sin(k) * 40}" r="1.4" fill="#fff"/>`)}
      <text x="10" y="194" fill="#d8ccff" font-size="10" font-family="sans-serif">worlds inside it; an avatar sent to speak</text>`);
  },
  arch_tech() {
    const bg = G([[0, '#05030c'], [1, '#14102a']]);
    return svg([bg], `<rect width="300" height="200" fill="url(#${bg.id})"/>
      <!-- they deal in knowledge: a whole technology, handed over in a moment, for something they don't have -->
      ${rep(7, k => `<rect x="${30 + k * 36}" y="${60 + (k % 2) * 18}" width="26" height="34" rx="3" fill="#2a2048" stroke="#b8a8ff"/><path d="M${36 + k * 36} ${70 + (k % 2) * 18} h14 M${36 + k * 36} ${76 + (k % 2) * 18} h10 M${36 + k * 36} ${82 + (k % 2) * 18} h12" stroke="#d8ccff" stroke-width="1"/>`)}
      <path d="M40 140 q110 -40 220 0" stroke="#ffd36b" stroke-width="1.5" fill="none" stroke-dasharray="4 4"/>
      <text x="44" y="160" fill="#ffd36b" font-size="11" font-family="sans-serif">a tech for… your history? your music? you?</text>`);
  },
  // ===== MONSTERS =====
  kraal_them() {
    const sky = G([[0, '#1a1408'], [1, '#4a3a14']]), chitin = G([[0, '#3a4a1a'], [0.5, '#1a2208'], [1, '#050802']], 0, 0, 1, 1), acid = R([[0, '#e8ff6b'], [1, '#8fbf1f', 0]]);
    return svg([sky, chitin, acid], `<rect width="300" height="200" fill="${sky.url}"/>
      <rect y="160" width="300" height="40" fill="#2a2010"/>
      <!-- a soldier: armoured, six legs, jaws, an acid gland in the abdomen (like real bombardier beetles) -->
      ${[60, 90, 120].map((x, k) => `<path d="M${x + 40} 130 l-${20 + k * 6} 30 l-6 0 M${x + 60} 130 l${10 + k * 6} 30 l6 0" stroke="${chitin.url}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}
      <ellipse cx="80" cy="118" rx="48" ry="26" fill="${chitin.url}"/>
      ${rep(5, k => `<path d="M${48 + k * 14} 98 q6 18 0 40" stroke="#5b6a2a" stroke-width="1.5" fill="none"/>`)}
      <ellipse cx="150" cy="112" rx="26" ry="20" fill="${chitin.url}"/>
      <ellipse cx="200" cy="102" rx="24" ry="20" fill="${chitin.url}"/>
      <path d="M218 112 q30 -4 44 12 l-16 -2 q-12 -2 -24 0z M218 96 q34 -10 50 2 l-16 2 q-14 0 -28 2z" fill="#0a0e04" stroke="#8fbf1f" stroke-width="1"/>
      ${[[206, 92], [214, 96], [204, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#e8ff6b"/>`).join('')}
      <path d="M190 84 q-10 -40 -40 -50 M200 84 q10 -44 40 -52" stroke="#1a2208" stroke-width="2" fill="none"/>
      <circle cx="30" cy="122" r="16" fill="${acid.url}"/>
      <path d="M30 122 q-20 10 -30 30" stroke="#e8ff6b" stroke-width="3" fill="none" stroke-dasharray="2 3"/>
      <text x="10" y="192" fill="#f0e0a0" font-size="10" font-family="sans-serif">a soldier: 4 m long · there are millions in one hive</text>`);
  },
  kraal_home() {
    const sky = G([[0, '#2a1a08'], [1, '#6b4a1a']]), mound = G([[0, '#8a6a3a'], [1, '#3a2a14']], 0, 0, 1, 0);
    return svg([sky, mound], `<rect width="300" height="200" fill="${sky.url}"/>
      <!-- a hive-mound: chimneys that cool it (as real termites do), tunnels kilometres deep, a brood-queen at the bottom -->
      <path d="M20 200 Q60 60 110 40 Q150 20 190 40 Q240 60 280 200z" fill="${mound.url}"/>
      ${[[90, 70, 26], [150, 30, 40], [210, 64, 28]].map(([x, top, h]) => `<path d="M${x - 8} ${top + h} l4 -${h} l8 0 l4 ${h}z" fill="#5b4220"/>`).join('')}
      ${rep(30, k => { seedAt(k * 9 + 13); return `<circle cx="${(60 + rnd() * 180).toFixed(1)}" cy="${(70 + rnd() * 120).toFixed(1)}" r="${(2 + rnd() * 3).toFixed(1)}" fill="#1a1006"/>`; })}
      ${rep(20, k => { seedAt(k * 23 + 7); return `<path d="M${(70 + rnd() * 160).toFixed(1)} ${(150 + rnd() * 40).toFixed(1)} l4 -2 l4 2" stroke="#e8ff6b" stroke-width="1" fill="none" opacity="0.7"/>`; })}
      <text x="10" y="192" fill="#fff0c0" font-size="10" font-family="sans-serif">a hive-mound, 1 km high</text>`);
  },
  kraal_tech() {
    const sp = G([[0, '#02030a'], [1, '#14100a']]), rock = R([[0, '#6b5a3a'], [1, '#2a2010']], 0.35, 0.35, 0.8);
    return svg([sp, rock], `<rect width="300" height="200" fill="${sp.url}"/>${stars(70, 131)}
      <!-- how they cross space: a hollowed asteroid, pushed by rocket fuel they make in their bodies (hydrogen peroxide, as beetles do) -->
      <path d="M80 100 q10 -50 80 -54 q70 4 76 52 q-6 50 -76 52 q-74 -2 -80 -50z" fill="${rock.url}"/>
      ${rep(10, k => { seedAt(k * 31 + 3); return `<circle cx="${(110 + rnd() * 100).toFixed(1)}" cy="${(70 + rnd() * 60).toFixed(1)}" r="${(3 + rnd() * 5).toFixed(1)}" fill="#1a1006"/>`; })}
      <path d="M80 100 l-50 -14 l10 14 l-10 14z" fill="#e8ff6b" opacity="0.8"/><path d="M80 100 l-26 -6 l6 6 l-6 6z" fill="#fff"/>
      ${rep(8, k => `<circle cx="${240 + k * 7}" cy="${100 + Math.sin(k) * 16}" r="2" fill="#8fbf1f"/>`)}
      <text x="10" y="192" fill="#f0e0a0" font-size="10" font-family="sans-serif">a hive-asteroid on its way to you</text>`);
  },
  lev_them() {
    const sp = G([[0, '#010208'], [1, '#0a0c18']]), hide = G([[0, '#5b5a6a'], [0.5, '#2b2a38'], [1, '#0a0a12']], 0, 0, 1, 1), maw = R([[0, '#ffb347'], [1, '#3a0a0a']]);
    return svg([sp, hide, maw], `<rect width="300" height="200" fill="${sp.url}"/>${stars(90, 141)}
      <!-- a void leviathan: kilometres long, it eats metal asteroids, and drifts between stars for thousands of years on a membrane sail -->
      <path d="M300 30 Q200 10 150 60 Q100 110 30 90 Q10 86 0 100" stroke="#3a6aa8" stroke-width="0.8" fill="none" opacity="0.4"/>
      <path d="M260 40 q-60 -20 -140 30 q-60 40 -100 30 q40 30 110 6 q70 -20 130 -14 q40 0 40 -26z" fill="${hide.url}"/>
      ${rep(9, k => `<path d="M${60 + k * 22} ${86 - k * 4} q4 12 0 24" stroke="#7a7890" stroke-width="1.5" fill="none"/>`)}
      <!-- the membrane sail, folded -->
      <path d="M160 52 q30 -50 90 -44 q-40 16 -60 44z" fill="#6a8ab8" opacity="0.35" stroke="#9ab8ff" stroke-width="0.6"/>
      <ellipse cx="34" cy="104" rx="14" ry="18" fill="${maw.url}"/>
      ${rep(8, k => `<path d="M${26 + (k % 4) * 5} ${92 + Math.floor(k / 4) * 22} l3 ${k < 4 ? 6 : -6}" stroke="#e8e0d0" stroke-width="1.5"/>`)}
      <!-- a station, for scale, about to be eaten -->
      <g transform="translate(8 150) scale(0.5)"><circle r="14" fill="none" stroke="#c9cfdb" stroke-width="3"/><rect x="-26" y="-2" width="52" height="4" fill="#c9cfdb"/></g>
      <text x="40" y="192" fill="#c8d8ff" font-size="10" font-family="sans-serif">(that speck on the left is a space station)</text>`);
  },
  lev_home() {
    const sp = G([[0, '#020308'], [1, '#0c0e1a']]), rock = R([[0, '#7a6a5a'], [1, '#2a2420']], 0.35, 0.35, 0.8);
    return svg([sp, rock], `<rect width="300" height="200" fill="${sp.url}"/>${stars(60, 151)}
      <!-- a feeding ground: an asteroid belt, half eaten -->
      ${rep(40, k => { seedAt(k * 7 + 19); const x = rnd() * 300, y = 40 + rnd() * 120, r = 2 + rnd() * 10; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${rock.url}"/>${rnd() < 0.3 ? `<path d="M${(x - r).toFixed(1)} ${y.toFixed(1)} a${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(r * 1.4).toFixed(1)} ${(r * 0.8).toFixed(1)}" fill="#0a0a12"/>` : ''}`; })}
      ${[[90, 90], [210, 120]].map(([x, y]) => `<path d="M${x - 40} ${y} q20 -14 40 -6 q30 10 50 0" stroke="#5b5a6a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="${x - 40}" cy="${y}" r="5" fill="#ffb347"/>`).join('')}
      <text x="10" y="192" fill="#c8d8ff" font-size="10" font-family="sans-serif">a belt where they graze</text>`);
  },
  lev_tech() {
    const sp = G([[0, '#010208'], [1, '#0a0c18']]);
    return svg([sp], `<rect width="300" height="200" fill="url(#${sp.id})"/>${stars(60, 161)}
      <!-- how it hunts: it senses metal and heat; anything with an engine glows to it -->
      ${rep(5, k => `<circle cx="80" cy="100" r="${14 + k * 16}" fill="none" stroke="#ffb347" stroke-width="1" opacity="${0.5 - k * 0.08}"/>`)}
      <circle cx="80" cy="100" r="6" fill="#ffb347"/>
      <path d="M190 100 l40 -6 l-8 6 l8 6z" fill="#c9cfdb"/><path d="M190 100 l-16 -4 l0 8z" fill="#ffd27a"/>
      <path d="M100 100 Q150 60 186 98" stroke="#ff6b6b" stroke-width="1.5" fill="none" stroke-dasharray="4 4"/>
      <text x="10" y="192" fill="#ffd0c0" font-size="10" font-family="sans-serif">it can sense a rocket's engine from far away</text>`);
  },
  maw_them() {
    const sky = G([[0, '#140e06'], [1, '#33240f']]), dirt = G([[0, '#4a3420'], [1, '#140c06']]);
    const skin = R([[0, '#f6e2da'], [0.55, '#d0a49c'], [1, '#6e4040']], 0.35, 0.3, 0.9), gut = R([[0, '#a01c22'], [0.55, '#3a0606'], [1, '#0c0202']]), organ = R([[0, '#5a2a3a', 0.85], [1, '#5a2a3a', 0]]);
    const petal = G([[0, '#e8c4bc'], [1, '#9a6a64']]), inner = G([[0, '#7a1a22'], [1, '#2a0408']]);
    // a long, many-jointed finger with a single hooked tip
    const finger = (x, y, pts) => { let d = `M${x} ${y}`, cx = x, cy = y, o = ''; for (const [dx, dy] of pts) { cx += dx; cy += dy; d += ` L${cx} ${cy}`; o += `<circle cx="${cx}" cy="${cy}" r="2.2" fill="#c8a49c"/>`; } return `<path d="${d}" stroke="#ead6ce" stroke-width="2.6" fill="none" stroke-linejoin="round" opacity="0.95"/>${o}<path d="M${cx} ${cy} q4 -6 1 -10" stroke="#f4e6de" stroke-width="2" fill="none"/>`; };
    return svg([sky, dirt, skin, gut, organ, petal, inner], `<rect width="300" height="200" fill="${sky.url}"/>
      <rect y="140" width="300" height="60" fill="${dirt.url}"/>
      <!-- its listening-fingers, pushed up through the soil all round; they twitch at footsteps -->
      ${finger(18, 142, [[4, -22], [-6, -20], [8, -16]])}${finger(40, 144, [[-2, -18], [7, -14]])}${finger(262, 142, [[-5, -24], [6, -18], [-4, -16]])}${finger(284, 144, [[3, -16], [-6, -14]])}${finger(236, 146, [[2, -12], [-5, -10]])}
      <!-- the body: bloated, pale, see-through, organs showing; more fingers sprouting from its back -->
      ${finger(96, 96, [[-14, -16], [-6, -18], [4, -12]])}${finger(196, 96, [[14, -16], [8, -18], [-4, -12]])}
      <path d="M66 156 Q56 92 104 70 L196 70 Q236 92 226 156z" fill="${skin.url}"/>
      ${[[110, 120, 18], [170, 124, 15], [140, 142, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${organ.url}"/>`).join('')}
      ${rep(8, k => `<path d="M${82 + k * 17} ${150 - Math.sin((k + 0.5) / 8 * Math.PI) * 60} q4 6 0 14" stroke="#a87870" stroke-width="1.2" fill="none"/>`)}
      ${rep(40, k => { seedAt(k + 900); const x = 72 + rnd() * 150, y = 84 + rnd() * 66; return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + rnd() * 3 - 1.5).toFixed(1)}" y2="${(y - 3 - rnd() * 3).toFixed(1)}" stroke="#4a2a26" stroke-width="0.7"/>`; })}
      <!-- the mouth on top: four flaps peeled back and drooping, wet red inside, hooked teeth along every edge -->
      <g transform="translate(146 70)">
        ${[[-1, -0.3], [1, -0.3], [-0.55, -1], [0.55, -1]].map(([dx, dy]) => `<path d="M0 0 Q${dx * 34} ${dy * 40 - 6} ${dx * 62} ${dy * 26 + 18} Q${dx * 40} ${dy * 16 + 10} 0 0z" fill="${petal.url}" stroke="#8a5a54" stroke-width="1"/>
          <path d="M0 0 Q${dx * 30} ${dy * 32 - 2} ${dx * 54} ${dy * 22 + 14} Q${dx * 34} ${dy * 14 + 8} 0 0z" fill="${inner.url}" opacity="0.9"/>
          ${rep(6, j => { const t = (j + 1) / 7, x = dx * 54 * t, y = (dy * 22 + 14) * t - Math.sin(t * Math.PI) * (dy * 10 + 6); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(-dx * 3).toFixed(1)} 4 l${(dx * 1.5).toFixed(1)} 1" stroke="#f4ead8" stroke-width="1.3" fill="none"/>`; })}`).join('')}
        <ellipse rx="20" ry="14" fill="${gut.url}"/>
        ${rep(16, k => { const a = k / 16 * Math.PI * 2; return `<path d="M${(Math.cos(a) * 19).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)} q${(-Math.cos(a) * 3).toFixed(1)} ${(-Math.sin(a) * 6).toFixed(1)} ${(-Math.cos(a) * 7).toFixed(1)} ${(-Math.sin(a) * 5).toFixed(1)}" stroke="#f4ead8" stroke-width="1.8" fill="none"/>`; })}
        ${rep(10, k => { const a = k / 10 * Math.PI * 2; return `<path d="M${(Math.cos(a) * 9).toFixed(1)} ${(Math.sin(a) * 6).toFixed(1)} l${(-Math.cos(a) * 4).toFixed(1)} ${(-Math.sin(a) * 3).toFixed(1)}" stroke="#d8ccb8" stroke-width="1.2"/>`; })}
        <!-- clusters of milky, blind eyes on the flaps -->
        ${[[-40, -6], [-46, 2], [-38, 6], [42, -6], [48, 2], [40, 7], [-18, -30], [20, -30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#e8f0e2"/><circle cx="${x + 0.5}" cy="${y}" r="1" fill="#a8b8a8"/>`).join('')}
        <!-- the barbed tongue, lolling out and down the body -->
        <path d="M6 6 q26 24 14 56 q-6 16 6 30" stroke="#8a1e30" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${rep(6, k => `<path d="M${(14 + Math.sin(k * 0.9) * 8).toFixed(1)} ${16 + k * 12} l6 -3" stroke="#ead8c8" stroke-width="1.2"/>`)}
      </g>
      <!-- grasping side-limbs, many-jointed, with too many fingers -->
      ${[[70, 128, -1], [222, 128, 1]].map(([x, y, d]) => `<path d="M${x} ${y} l${d * 20} -16 l${d * 16} 14 l${d * 10} -6" stroke="#cfa49c" stroke-width="5" fill="none" stroke-linejoin="round"/>${rep(6, k => `<path d="M${x + d * 46} ${y - 8} l${d * (5 + k * 1.3)} ${-8 + k * 3}" stroke="#ead6ce" stroke-width="1.3"/>`)}`).join('')}
      <!-- what it caught: a hauler's wreck -->
      <rect x="236" y="160" width="16" height="8" fill="#5b6472" transform="rotate(30 244 164)"/>
      ${T(10, 192, '60 m long · blind: it hears through its fingers', '#f0e0d8', 9.5, 'start', 500)}`);
  },
  maw_home() {
    const dirt = G([[0, '#3a2a14'], [1, '#140c06']]);
    return svg([dirt], `<rect width="300" height="200" fill="url(#${dirt.id})"/>
      <rect y="0" width="300" height="40" fill="#8a6a3a"/>
      <!-- its hunting ground, seen from the side: tunnels everywhere, a settlement unaware above -->
      ${[[60, 26], [100, 22], [140, 26]].map(([x, h]) => `<rect x="${x}" y="${40 - h}" width="22" height="${h}" fill="#c9a27a" stroke="#5b3a22"/><path d="M${x - 2} ${40 - h} l13 -10 l13 10z" fill="#8a3a2a"/>`).join('')}
      ${rep(6, k => `<path d="M${-20 + k * 40} ${70 + (k % 3) * 30} q60 -30 120 10 t120 -20" stroke="#0a0604" stroke-width="16" fill="none" stroke-linecap="round"/>`)}
      <path d="M180 170 q-40 -40 -70 -110" stroke="#6a3a2a" stroke-width="20" fill="none" stroke-linecap="round"/>
      <circle cx="110" cy="62" r="11" fill="#2a0a06"/>
      ${rep(6, k => `<path d="M${40 + k * 30} 40 v6" stroke="#ffd36b" stroke-width="1.5" opacity="0.7"/>`)}
      <text x="10" y="194" fill="#e8d0b0" font-size="10" font-family="sans-serif">it waits below, listening</text>`);
  },
  maw_tech() {
    const g = G([[0, '#2a1c0c'], [1, '#0a0604']]);
    return svg([g], `<rect width="300" height="200" fill="url(#${g.id})"/>
      <!-- vibration: every hauler, drill and marching army sends ripples it can feel from kilometres away -->
      ${rep(6, k => `<ellipse cx="80" cy="60" rx="${20 + k * 26}" ry="${8 + k * 10}" fill="none" stroke="#ffd36b" stroke-width="1.2" opacity="${0.6 - k * 0.09}"/>`)}
      <rect x="70" y="50" width="20" height="12" fill="#c9a27a"/>
      <path d="M240 180 q-20 -40 -40 -70" stroke="#6a3a2a" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="200" cy="110" r="8" fill="#2a0a06"/>
      <text x="10" y="192" fill="#ffe0a0" font-size="10" font-family="sans-serif">quiet places are safe; busy mines are not</text>`);
  },
  bloom_them() {
    const sky = G([[0, '#1a0a0a'], [1, '#4a1a14']]), film = G([[0, '#ff4a2a'], [1, '#5b0a0a']]), spore = R([[0, '#ffb3a0', 0.8], [1, '#ffb3a0', 0]]);
    return svg([sky, film, spore], `<rect width="300" height="200" fill="${sky.url}"/>
      <!-- the bloom: one organism made of countless cells, a living film that dissolves anything alive and spreads -->
      <path d="M0 140 q40 -20 80 -4 t80 -10 t80 6 t60 -4 v62 h-300z" fill="#2a1a0a"/>
      <path d="M0 150 q30 -40 70 -20 q30 14 50 -24 q20 -30 60 -10 q40 20 60 -10 q20 -20 60 6 v108 h-300z" fill="${film.url}" opacity="0.9"/>
      ${rep(26, k => { seedAt(k * 11 + 1); return `<path d="M${(rnd() * 300).toFixed(1)} ${(140 + rnd() * 50).toFixed(1)} q${(rnd() * 30 - 15).toFixed(1)} -${(5 + rnd() * 20).toFixed(1)} ${(rnd() * 40 - 20).toFixed(1)} -${(10 + rnd() * 30).toFixed(1)}" stroke="#ff7a5a" stroke-width="2" fill="none" opacity="0.8"/>`; })}
      <!-- fruiting towers that throw spores into the wind -->
      ${[[90, 50], [180, 30], [240, 70]].map(([x, top]) => `<path d="M${x - 8} 140 q4 -${(140 - top) * 0.6} 8 -${140 - top} q4 ${(140 - top) * 0.4} 8 ${140 - top}z" fill="#7a1a10"/><circle cx="${x}" cy="${top}" r="10" fill="#ff7a5a"/><circle cx="${x}" cy="${top - 10}" r="26" fill="${spore.url}"/>`).join('')}
      <!-- what's left of a farm -->
      ${rep(6, k => `<line x1="${20 + k * 8}" y1="150" x2="${18 + k * 8}" y2="138" stroke="#4a3a1a" stroke-width="2"/>`)}
      <text x="10" y="20" fill="#ffd0c0" font-size="10" font-family="sans-serif">it covers fields, forests, towns · and keeps going</text>`);
  },
  bloom_home() {
    const sp = G([[0, '#020203'], [1, '#100808']]), planet = R([[0, '#c84a2a'], [0.7, '#5b1a10'], [1, '#1a0606']], 0.35, 0.35, 0.8);
    return svg([sp, planet], `<rect width="300" height="200" fill="${sp.url}"/>${stars(80, 171)}
      <!-- a world it has finished with: red from pole to pole, a haze of spores in its sky -->
      <circle cx="150" cy="100" r="76" fill="${planet.url}"/>
      ${rep(12, k => `<path d="M${90 + k * 10} ${50 + (k % 4) * 30} q10 -6 20 0" stroke="#ff7a5a" stroke-width="1.5" fill="none" opacity="0.6"/>`)}
      <circle cx="150" cy="100" r="84" fill="none" stroke="#ffb3a0" stroke-width="6" opacity="0.2"/>
      <text x="10" y="192" fill="#ffd0c0" font-size="10" font-family="sans-serif">a world it has finished with</text>`);
  },
  bloom_tech() {
    const sp = G([[0, '#030203'], [1, '#140808']]), rock = R([[0, '#7a6a5a'], [1, '#2a2420']], 0.35, 0.35, 0.8);
    return svg([sp, rock], `<rect width="300" height="200" fill="url(#${sp.id})"/>${stars(60, 181)}
      <!-- how it travels: spores on meteorites; or stowed away on your own rockets -->
      <circle cx="90" cy="80" r="22" fill="${rock.url}"/><circle cx="84" cy="74" r="5" fill="#ff7a5a"/><circle cx="96" cy="86" r="3" fill="#ff7a5a"/>
      <path d="M112 80 l60 20" stroke="#ff7a5a" stroke-width="1" stroke-dasharray="2 4"/>
      <path d="M190 120 l40 -8 l-8 8 l8 8z" fill="#c9cfdb"/><circle cx="214" cy="118" r="3" fill="#ff7a5a"/>
      <text x="10" y="192" fill="#ffd0c0" font-size="10" font-family="sans-serif">spores ride meteorites, or your own rockets</text>`);
  },
};


// =====================================================================================================
// round 2 of the designs (2026-11-30): how each one would look in the game itself, in the game's own style
// (seen from above, flat tiles, small 3/4 sprites with shadows), at three distances: zoomed in on the ground, the map
// view (zoomed out), and in space. Plus a new Gravemaw.
// =====================================================================================================
const T = (x, y, t, col = '#fff', size = 9, anchor = 'start', w = 600) => `<text x="${x}" y="${y}" fill="${col}" font-size="${size}" font-weight="${w}" text-anchor="${anchor}" font-family="sans-serif">${t}</text>`;
// a game-style label: a dark rounded pill with white writing
const pill = (x, y, t, fg = '#fff', bg = 'rgba(8,12,20,0.82)', size = 7.5) => { const w = t.length * size * 0.56 + 8; return `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - size - 1).toFixed(1)}" width="${w.toFixed(1)}" height="${size + 5}" rx="${(size + 5) / 2}" fill="${bg}"/>${T(x, y + 1, t, fg, size, 'middle', 700)}`; };
// a callout: a thin line from the thing to its name
const call = (x, y, lx, ly, t, col = '#fff') => `<line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${col}" stroke-width="0.6" opacity="0.8"/>${pill(lx, ly + (ly < y ? -2 : 8), t)}`;
// which view this is (top-left corner)
const badge = t => `<rect x="5" y="5" width="${t.length * 5.6 + 10}" height="13" rx="3" fill="rgba(0,0,0,0.6)"/>${T(10, 15, t, '#f2c14e', 8, 'start', 800)}`;
// ground tiles, as the game draws them: a flat colour per tile, a little varied
function tiles(pal, sz, s0, x0 = 0, y0 = 0, w = 300, h = 200) {
  let o = '';
  for (let y = y0; y < y0 + h; y += sz) for (let x = x0; x < x0 + w; x += sz) { seedAt(s0 + x * 31 + y * 17); o += `<rect x="${x}" y="${y}" width="${sz + 0.4}" height="${sz + 0.4}" fill="${pal[Math.floor(rnd() * pal.length)]}"/>`; }
  return o;
}
// a territory: tinted tiles and a border line in the owner's colour
const terr = (d, col, a = 0.22) => `<path d="${d}" fill="${col}" fill-opacity="${a}" stroke="${col}" stroke-width="2" stroke-opacity="0.9"/>`;
const shade = (x, y, rx, ry = rx * 0.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="0.28"/>`;
// the map view: chunky pixels
function pixels(fn, sz = 5, s0 = 1) { let o = ''; for (let y = 0; y < 200; y += sz) for (let x = 0; x < 300; x += sz) { const c = fn(x, y); if (c) o += `<rect x="${x}" y="${y}" width="${sz + 0.5}" height="${sz + 0.5}" fill="${c}"/>`; } return o; }
const vn = (x, y, s) => { seedAt(Math.floor(x * 0.07) * 977 + Math.floor(y * 0.07) * 131 + s); return rnd(); };
const blob = (x, y, cx, cy, rx, ry, wob = 0.25, s = 3) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return dx * dx + dy * dy < 1 + (vn(x, y, s) - 0.5) * wob * 2; };
const planetArc = (cx, cy, r, c1, c2) => { const g = R([[0, c1], [1, c2]], 0.45, 0.3, 0.75); return { g, body: `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${g.url}"/><circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="#9ad7ff" stroke-width="2" opacity="0.25"/>` }; };

Object.assign(PIC, {
  // ================= THE VEL'SHARI =================
  velshari_ground() {
    const pal = ['#d9c58a', '#d2bd80', '#ddc993'], sea = ['#3d7fb8', '#3a7ab2', '#4285be'];
    const dome = R([[0, '#fff1c2'], [0.6, '#e9b44c'], [1, '#8f5a1c']], 0.4, 0.3, 0.8);
    return svg([dome], `${tiles(pal, 20, 5)}${tiles(sea, 20, 9, 220, 0, 80, 200)}
      ${terr('M30 30 h160 v140 h-160z', '#2fb5a8', 0.18)}
      <!-- a trade post: they own no land of their own, they rent a strip of someone's coast -->
      ${shade(70, 86, 26)}<path d="M44 84 a26 22 0 0 1 52 0z" fill="${dome.url}" stroke="#6b3d10" stroke-width="1"/>
      ${[0, 1, 2, 3, 4].map(k => `<path d="M${46 + k * 10} 84 l5 -18" stroke="#c23a24" stroke-width="2" opacity="0.7"/>`).join('')}
      <rect x="44" y="84" width="52" height="6" fill="#8f5a1c"/>
      ${shade(150, 70, 8)}<rect x="146" y="20" width="8" height="50" fill="#c9cfdb"/><path d="M140 22 h20 l-10 -10z" fill="#2fb5a8"/><circle cx="150" cy="30" r="9" fill="none" stroke="#7fd0ff" stroke-width="1.2"/>
      ${shade(120, 142, 14)}<path d="M108 140 l12 -22 l12 22z" fill="#bff7ff" stroke="#7fd0ff"/><path d="M120 118 v22" stroke="#e8ffff" stroke-width="0.6"/>
      <!-- a sail-sled on the water, a ground-effect barge -->
      ${shade(252, 120, 16, 4)}<path d="M236 118 h32 l6 4 l-6 4 h-32z" fill="#e3c27a" stroke="#6b3d10"/><path d="M250 117 v-26 l14 22z" fill="#f4ead2"/>
      <!-- an escort skiff: they hire their fighting out -->
      ${shade(255, 52, 10, 3)}<path d="M244 50 l20 -4 l-4 4 l4 4z" fill="#2fb5a8" stroke="#0e4b45"/>
      <!-- traders walking between stalls -->
      ${[[80, 128], [92, 132], [64, 136]].map(([x, y]) => `${shade(x, y + 3, 4, 1.5)}<path d="M${x} ${y} v-10" stroke="#2f8f9b" stroke-width="2"/><circle cx="${x}" cy="${y - 12}" r="2.2" fill="#5fd1c4"/>`).join('')}
      ${call(70, 64, 70, 36, 'Bazaar dome')}${call(150, 18, 192, 22, 'Mooring mast')}${call(120, 118, 160, 108, 'Contract vault')}${call(252, 92, 248, 76, 'Sail-sled')}${call(264, 48, 270, 30, 'Escort skiff')}
      ${badge('ZOOMED IN')}`);
  },
  velshari_map() {
    const land = (x, y) => (x > 205 + Math.sin(y * 0.05) * 14 ? null : vn(x, y, 2) > 0.5 ? '#7fb36a' : '#77ab62');
    return svg([], `<rect width="300" height="200" fill="#2f6fa6"/>${pixels(land)}
      ${pixels((x, y) => (blob(x, y, 90, 100, 70, 60, 0.3, 7) && x < 200 ? '#b8423a' : null))}
      <!-- trade posts: small gold enclaves rented on other peoples' coasts, joined by sea lanes -->
      ${[[188, 60], [194, 150]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#e9b44c"/><rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="none" stroke="#2fb5a8" stroke-width="2"/>`).join('')}
      <path d="M195 60 Q260 90 300 70 M201 150 Q250 120 300 140 M195 60 Q230 110 201 150" stroke="#2fb5a8" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>
      ${pill(188, 46, "Vel'Shari post")}${pill(250, 112, 'sea lane')}${pill(90, 100, 'a nation (red)')}
      <circle cx="262" cy="96" r="5" fill="#e3c27a" stroke="#6b3d10"/>
      ${badge('MAP VIEW')}`);
  },
  velshari_space() {
    const p = planetArc(-40, 230, 170, '#4a8fd0', '#123a66');
    return svg([p.g], `<rect width="300" height="200" fill="#04060e"/>${stars(70, 201)}${p.body}
      <!-- the caravan-ring parked in orbit: one icon in the sky, like a space station, but a hundred times bigger -->
      <ellipse cx="210" cy="70" rx="60" ry="22" fill="none" stroke="#c7d2e6" stroke-width="7"/>
      <ellipse cx="210" cy="70" rx="60" ry="22" fill="none" stroke="#2fb5a8" stroke-width="1.4" stroke-dasharray="2 5"/>
      <circle cx="210" cy="70" r="6" fill="#e9b44c"/>${[0, 1, 2].map(k => `<line x1="210" y1="70" x2="${210 + Math.cos(k * 2.1) * 58}" y2="${70 + Math.sin(k * 2.1) * 20}" stroke="#8f99a8"/>`).join('')}
      <!-- a magsail freighter: a big faint circle with a dot of a ship -->
      <circle cx="90" cy="60" r="26" fill="#7fd0ff" opacity="0.06" stroke="#7fd0ff" stroke-width="0.8"/><rect x="86" y="58" width="8" height="4" fill="#e3c27a"/>
      <!-- couriers: fast little needles -->
      ${[[140, 120], [250, 140]].map(([x, y]) => `<path d="M${x} ${y} l14 -2 l-14 -2z" fill="#bff7ff"/><path d="M${x} ${y - 2} l-10 0" stroke="#7fd0ff" stroke-width="0.8" opacity="0.6"/>`).join('')}
      ${pill(210, 104, 'Caravan-ring')}${pill(90, 96, 'Magsail freighter')}${pill(150, 132, 'Courier')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE LUMEN =================
  lumen_ground() {
    const pal = ['#d79a5e', '#cf8f52', '#e0a868', '#c88a4e'], gl = blur(3);
    return svg([gl], `${tiles(pal, 20, 11)}
      ${rep(6, k => `<rect x="0" y="${k * 36 + 8}" width="300" height="10" fill="#f0c080" opacity="0.25"/>`)}
      ${terr('M20 40 q130 -40 260 10 v120 q-130 30 -260 -10z', '#ff9ad5', 0.15)}
      <!-- the "ground" is cloud tops: their reef-nodes float on it -->
      ${[[80, 90, 1], [180, 70, 1.2], [240, 130, 0.8]].map(([x, y, s]) => `<ellipse cx="${x + 6}" cy="${y + 10}" rx="${26 * s}" ry="${8 * s}" fill="#000" opacity="0.15"/>
        <g filter="${gl.url}" opacity="0.7"><circle cx="${x}" cy="${y}" r="${14 * s}" fill="#ffe7a3"/></g>${rep(10, k => `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(k * 0.63) * 24 * s).toFixed(1)}" y2="${(y + Math.sin(k * 0.63) * 12 * s).toFixed(1)}" stroke="#ffc4ec" stroke-width="1"/>`)}<circle cx="${x}" cy="${y}" r="${7 * s}" fill="#fff8dc"/>`).join('')}
      <!-- lightning mast: catches the storms -->
      <path d="M130 150 v-34" stroke="#cfc8ff" stroke-width="3"/><path d="M130 116 l-6 -10 l5 0 l-4 -10" stroke="#fff" stroke-width="1.5" fill="none"/>
      <!-- a drift-pod: a string of bladders carrying goods on the wind -->
      ${rep(4, k => `<circle cx="${40 + k * 9}" cy="${150 - k * 2}" r="4" fill="#ffb3e1" stroke="#fff" stroke-width="0.5"/>`)}
      <!-- glare-swarm: their only defence, a cloud of colonies flashing light at once -->
      ${rep(9, k => `<circle cx="${230 + (k % 3) * 10}" cy="${40 + Math.floor(k / 3) * 9}" r="3" fill="#fffbd0"/>`)}<circle cx="240" cy="49" r="20" fill="#fffbd0" opacity="0.15"/>
      ${call(180, 56, 196, 28, 'Reef-node')}${call(130, 112, 154, 102, 'Lightning mast')}${call(58, 146, 60, 176, 'Drift-pod')}${call(240, 64, 262, 82, 'Glare-swarm')}
      ${badge('ZOOMED IN (cloud tops)')}`);
  },
  lumen_map() {
    return svg([], `${pixels((x, y) => ['#c8783c', '#d98a4a', '#b86a34', '#e09a5a'][Math.floor((y + Math.sin(x * 0.04) * 8) / 22) % 4])}
      <!-- their reefs drift along the bands; in the map they are glowing dots that move slowly -->
      ${[[40, 30], [90, 34], [150, 76], [210, 74], [70, 120], [250, 160], [130, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ff9ad5" opacity="0.5"/><rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="#fff8dc"/>`).join('')}
      <path d="M40 30 h50 M150 76 h60 M70 120 h60" stroke="#ff9ad5" stroke-width="0.8" stroke-dasharray="2 3"/>
      ${pill(150, 62, 'reef (drifting)')}${pill(250, 146, 'reef')}
      <!-- a storm they avoid -->
      <circle cx="230" cy="110" r="18" fill="#7a3a1a" opacity="0.6"/><circle cx="230" cy="110" r="10" fill="#5a2a12" opacity="0.7"/>${pill(230, 136, 'storm')}
      ${badge('MAP VIEW (a gas giant)')}`);
  },
  lumen_space() {
    const p = planetArc(150, 300, 180, '#e0a060', '#6b3a1a');
    return svg([p.g], `<rect width="300" height="200" fill="#05040c"/>${stars(80, 211)}${p.body}
      ${rep(5, k => `<path d="M${-30 + k * 2} ${160 + k * 10} Q150 ${110 + k * 9} ${330} ${160 + k * 10}" stroke="#f0c080" stroke-width="4" fill="none" opacity="0.25"/>`)}
      <!-- light-sail probes, pushed up from a laser array on a moon (they would need help to build it) -->
      <circle cx="40" cy="40" r="16" fill="#9aa3b2"/><rect x="36" y="28" width="8" height="5" fill="#fff3a0"/>
      <path d="M40 30 L200 40" stroke="#fff3a0" stroke-width="1.5" opacity="0.7"/>
      <path d="M196 30 q10 10 0 20 q-6 -10 0 -20z" fill="#e8e0ff"/>
      <path d="M150 90 q8 8 0 16 q-5 -8 0 -16z" fill="#e8e0ff" opacity="0.8"/>
      ${pill(40, 66, 'laser array (moon)')}${pill(210, 64, 'light-sail probe')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE STONEBORN =================
  stone_ground() {
    const pal = ['#4a3a32', '#43342c', '#503f36', '#3d2f28'];
    return svg([], `${tiles(pal, 20, 21)}
      <path d="M0 150 q60 -10 110 6 t120 -6 t70 4" stroke="#ff6a1f" stroke-width="2" fill="none" opacity="0.7"/>
      ${terr('M10 20 h240 v150 h-240z', '#c8763a', 0.15)}
      <!-- bore-shafts: round pits with a headframe; the city is below -->
      ${[[60, 60], [140, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#120a06" stroke="#7a6a5a" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#ffb347" opacity="0.6"/><path d="M${x - 14} ${y - 18} l14 -14 l14 14" stroke="#8f99a8" stroke-width="2" fill="none"/>`).join('')}
      <!-- heat vent towers -->
      ${shade(210, 66, 7)}<rect x="205" y="30" width="10" height="36" fill="#5b6472"/><circle cx="210" cy="26" r="7" fill="#d9d2c4" opacity="0.35"/>
      <!-- the mass driver rail -->
      <path d="M150 170 L290 60" stroke="#8f99a8" stroke-width="6"/>${rep(7, k => `<circle cx="${165 + k * 18}" cy="${158 - k * 14}" r="2" fill="#7fd0ff"/>`)}
      <!-- crawler-train: segmented, tracked, slow -->
      ${rep(4, k => `${shade(40 + k * 16, 136, 8, 3)}<rect x="${32 + k * 16}" y="${126}" width="14" height="9" rx="2" fill="#6d7480" stroke="#2b2e35"/><rect x="${32 + k * 16}" y="133" width="14" height="3" fill="#1d2026"/>`)}
      <!-- siege-crawler: a war machine with a drill nose -->
      ${shade(100, 172, 22, 5)}<rect x="80" y="156" width="40" height="16" rx="4" fill="#3a3f48" stroke="#c8763a"/><path d="M120 160 l14 4 l-14 4z" fill="#c9cfdb"/><rect x="80" y="170" width="40" height="4" fill="#1d2026"/>
      <!-- shellguard: stoneborn in plating -->
      ${[[60, 178], [44, 180]].map(([x, y]) => `${shade(x, y + 3, 6, 2)}<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#6d7480" stroke="#2b2e35"/>`).join('')}
      ${call(60, 44, 40, 26, 'Bore-shaft')}${call(210, 28, 240, 20, 'Heat vent')}${call(268, 76, 270, 100, 'Mass driver')}${call(56, 124, 70, 108, 'Crawler-train')}${call(110, 156, 150, 140, 'Siege-crawler')}${call(52, 176, 22, 160, 'Shellguard')}
      ${badge('ZOOMED IN')}`);
  },
  stone_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 5) > 0.7 ? '#5a4a40' : '#4a3a32'))}
      ${pixels((x, y) => (blob(x, y, 150, 100, 110, 70, 0.3, 4) ? (vn(x, y, 9) > 0.85 ? '#ffb347' : null) : null))}
      ${terr('M40 40 q110 -30 220 0 q20 60 0 120 q-110 30 -220 0 q-20 -60 0 -120z', '#c8763a', 0.25)}
      <!-- on the map: few towns (they live underground), long straight crawler lines between them, and glowing vents -->
      ${[[80, 70], [200, 60], [150, 130], [240, 140]].map(([x, y]) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" fill="#120a06" stroke="#ffb347"/>`).join('')}
      <path d="M80 70 L200 60 L240 140 L150 130 Z" stroke="#8f99a8" stroke-width="1.4" fill="none"/>
      ${pill(150, 118, 'deep city')}${pill(110, 60, 'crawler line')}${pill(230, 160, '⚙ 340 shellguard')}
      ${badge('MAP VIEW')}`);
  },
  stone_space() {
    const p = planetArc(60, 260, 150, '#8a5a3a', '#2a1a10');
    return svg([p.g], `<rect width="300" height="200" fill="#05040a"/>${stars(70, 221)}${p.body}
      <!-- capsules flung up by the mass driver, caught by a net in orbit -->
      ${rep(8, k => `<rect x="${110 + k * 14}" y="${130 - k * 11}" width="5" height="3" fill="#c9cfdb" transform="rotate(-38 ${112 + k * 14} ${131 - k * 11})"/>`)}
      <path d="M220 30 q30 10 50 40" stroke="#8f99a8" stroke-width="1" fill="none"/>${rep(6, k => `<line x1="${222 + k * 8}" y1="${30 + k * 6}" x2="${232 + k * 8}" y2="${42 + k * 6}" stroke="#8f99a8" stroke-width="0.6"/>`)}
      <!-- ore barges: blocky, slow, enormous -->
      ${[[60, 50], [150, 30]].map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="12" fill="#6d7480" stroke="#c8763a"/><rect x="${x - 6}" y="${y + 3}" width="6" height="6" fill="#ffb347"/>`).join('')}
      ${pill(140, 104, 'mass-driver capsules')}${pill(246, 84, 'catch-net')}${pill(80, 74, 'ore barge')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE MYCELARI =================
  myco_ground() {
    const pal = ['#2e2618', '#342b1c', '#2a2216'], cap = R([[0, '#f0e0c0'], [1, '#8a5a3a']], 0.4, 0.3, 0.8), gl = R([[0, '#9dffd2', 0.7], [1, '#9dffd2', 0]]);
    return svg([cap, gl], `${tiles(pal, 20, 31)}
      <!-- the mind itself: white threads under every tile of their land -->
      ${rep(40, k => { seedAt(k * 13 + 7); const x = rnd() * 300, y = rnd() * 200; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} q${(rnd() * 40 - 20).toFixed(0)} ${(rnd() * 40 - 20).toFixed(0)} ${(rnd() * 60 - 30).toFixed(0)} ${(rnd() * 60 - 30).toFixed(0)}" stroke="#efe6d2" stroke-width="0.6" fill="none" opacity="0.5"/>`; })}
      ${terr('M0 0 h300 v200 h-300z', '#9dffd2', 0.08)}
      <!-- a spire seen from above: a big round cap with gill lines -->
      ${shade(92, 82, 30, 12)}<circle cx="80" cy="70" r="28" fill="${cap.url}"/>${rep(16, k => `<line x1="80" y1="70" x2="${(80 + Math.cos(k * 0.39) * 26).toFixed(1)}" y2="${(70 + Math.sin(k * 0.39) * 26).toFixed(1)}" stroke="#8a6a4a" stroke-width="0.6"/>`)}<circle cx="80" cy="70" r="34" fill="${gl.url}"/>
      <!-- spore silos: puffballs -->
      ${[[200, 60], [222, 74]].map(([x, y]) => `${shade(x + 4, y + 8, 10, 4)}<circle cx="${x}" cy="${y}" r="10" fill="#efe6d2" stroke="#a89a80"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff"/>`).join('')}
      <!-- a walker: a crawling fruiting body that carries goods (like a slime mould moving) -->
      ${shade(150, 150, 14, 5)}<path d="M136 148 q14 -16 28 0 q-14 6 -28 0z" fill="#d8cbb0"/>${rep(6, k => `<path d="M${138 + k * 5} 148 l-2 5" stroke="#a89a80" stroke-width="1.5"/>`)}
      <!-- sporeguards: tall caps that cough poison spores -->
      ${[[250, 140], [266, 152], [240, 160]].map(([x, y]) => `${shade(x + 3, y + 5, 7, 3)}<circle cx="${x}" cy="${y}" r="7" fill="#b07a52" stroke="#5b3a2a"/><circle cx="${x}" cy="${y}" r="13" fill="#c6ffd8" opacity="0.15"/>`).join('')}
      <!-- puffball mines in the ground -->
      ${[[40, 160], [70, 176], [110, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#efe6d2" opacity="0.8"/>`).join('')}
      ${call(80, 42, 140, 28, 'Spire (seen from above)')}${call(210, 50, 236, 32, 'Spore silo')}${call(150, 140, 160, 120, 'Walker (carrier)')}${call(254, 136, 260, 116, 'Sporeguard')}${call(70, 172, 40, 190, 'Puffball mines')}
      ${badge('ZOOMED IN')}`);
  },
  myco_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 3) > 0.6 ? '#3f6a3a' : '#355e32'))}
      <!-- on the map their land isn't a block of colour: it is a web, spreading out along the threads -->
      ${pixels((x, y) => { const v = Math.abs(Math.sin(x * 0.07 + Math.cos(y * 0.05) * 2) + Math.cos(y * 0.06 + x * 0.01)); return v < 0.18 && blob(x, y, 150, 100, 140, 95, 0.2, 6) ? '#e8dcc0' : null; })}
      ${[[90, 60], [170, 110], [230, 60], [120, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#efe6d2"/><circle cx="${x}" cy="${y}" r="12" fill="#9dffd2" opacity="0.25"/>`).join('')}
      ${pill(170, 96, 'grown city')}${pill(60, 120, 'the web (their land)')}${pill(250, 180, '🍄 spreading slowly')}
      ${badge('MAP VIEW')}`);
  },
  myco_space() {
    const p = planetArc(260, 220, 120, '#3f6a3a', '#1a2a18');
    return svg([p.g], `<rect width="300" height="200" fill="#030604"/>${stars(70, 231)}${p.body}
      <!-- spore pods leave the planet as a thin stream, like smoke, then drift for centuries -->
      ${rep(26, k => { const t = k / 26; return `<circle cx="${(220 - t * 200).toFixed(1)}" cy="${(140 - t * 110 + Math.sin(k) * 6).toFixed(1)}" r="${(2.5 - t * 1.5).toFixed(1)}" fill="#efe6d2" opacity="${(0.9 - t * 0.6).toFixed(2)}"/>`; })}
      <!-- a seed-ark: a hardened pod the size of a mountain -->
      <ellipse cx="80" cy="60" rx="20" ry="13" fill="#c9b89a" stroke="#7a6a50"/>${rep(6, k => `<path d="M${66 + k * 5} 52 q2 8 0 16" stroke="#7a6a50" stroke-width="0.6" fill="none"/>`)}
      ${pill(140, 110, 'spore stream')}${pill(80, 86, 'seed-ark')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE THALASSI =================
  thal_ground() {
    const ice = ['#dfeef8', '#d4e6f3', '#e8f4fb'];
    return svg([], `${tiles(ice, 20, 41)}
      <path d="M0 80 l60 10 l40 -20 l80 30 l120 -14" stroke="#9cc4dc" stroke-width="2" fill="none"/>
      <!-- seen from above you see only ice: a glow under it, your bore hole, and their sound-beacons pinging -->
      <circle cx="150" cy="120" r="44" fill="#7af0ff" opacity="0.2"/><circle cx="150" cy="120" r="24" fill="#7af0ff" opacity="0.2"/>
      <circle cx="90" cy="150" r="9" fill="#1b3a52" stroke="#7a8a9a" stroke-width="3"/><path d="M90 150 l0 -26" stroke="#8f99a8" stroke-width="2"/>
      ${[30, 44, 58].map((r, k) => `<circle cx="230" cy="60" r="${r * 0.6}" fill="none" stroke="#2a8ac8" stroke-width="1" opacity="${0.6 - k * 0.15}"/>`).join('')}
      <!-- after contact: a "walking sea" suit on the surface -->
      ${shade(200, 160, 10, 3)}<circle cx="200" cy="152" r="9" fill="#9fe6ff" opacity="0.5" stroke="#bfefff"/><circle cx="200" cy="150" r="4" fill="#c8456a"/>
      ${call(150, 120, 180, 100, 'their city, glowing under the ice')}${call(90, 150, 60, 176, 'your bore hole')}${call(230, 60, 250, 30, 'sound-beacon')}${call(200, 144, 240, 140, 'Thalassi in a water-suit')}
      ${badge('ZOOMED IN (the ice)')}`);
  },
  thal_under() {
    const sea = G([[0, '#031828'], [1, '#00060c']]), gl = R([[0, '#7af0ff', 0.7], [1, '#7af0ff', 0]]);
    return svg([sea, gl], `<rect width="300" height="200" fill="${sea.url}"/>
      <!-- the same place, under the ice: the game would show it as a second, dark layer (like another world) -->
      ${tiles(['#1b1410', '#211812', '#18120d'], 20, 43, 0, 120, 300, 80)}
      ${[[70, 110], [150, 96], [220, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#3a2a22" stroke="#7af0ff" stroke-width="1"/><circle cx="${x}" cy="${y}" r="30" fill="${gl.url}"/>`).join('')}
      <!-- kelp farms on the vents -->
      ${rep(12, k => `<path d="M${30 + k * 22} 170 q4 -12 0 -24" stroke="#ff8fb3" stroke-width="2" fill="none"/>`)}
      <!-- jet-pods: their transport (squid-like jets) -->
      ${[[120, 60], [190, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="#c8456a"/><path d="M${x - 10} ${y} l-10 -3 m10 3 l-10 3" stroke="#7af0ff" stroke-width="1"/>`).join('')}
      <!-- shock-eels: their guards -->
      ${[[40, 70], [60, 80]].map(([x, y]) => `<path d="M${x} ${y} q10 -6 20 0 t20 0" stroke="#e8f04a" stroke-width="3" fill="none"/>`).join('')}
      ${call(150, 96, 170, 30, 'vent-city')}${call(120, 60, 100, 40, 'jet-pod')}${call(50, 76, 60, 104, 'shock-eels (guards)')}${call(70, 160, 40, 190, 'kelp farm')}
      ${badge('ZOOMED IN (under the ice)')}`);
  },
  thal_space() {
    const p = planetArc(150, 250, 140, '#e8f4fb', '#8fb8d0');
    return svg([p.g], `<rect width="300" height="200" fill="#03050c"/>${stars(70, 241)}${p.body}
      ${rep(8, k => `<path d="M${40 + k * 30} ${170 - Math.abs(4 - k) * 6} l10 4" stroke="#9cc4dc" stroke-width="1"/>`)}
      <!-- only after contact: water-ships, spheres of water with the crew swimming inside -->
      ${[[90, 60, 18], [200, 40, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a7ab8" opacity="0.5" stroke="#bfefff"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#c8456a"/>${rep(4, k => `<line x1="${x - r}" y1="${y + (k - 1.5) * 4}" x2="${x - r - 8}" y2="${y + (k - 1.5) * 4}" stroke="#ffb347" stroke-width="1"/>`)}`).join('')}
      ${pill(90, 92, 'water-ship (after contact)')}${pill(150, 128, 'their moon: all ice')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE SKAARI =================
  skaari_ground() {
    const pal = ['#8a8c94', '#80828a', '#949698', '#e8ecf0'];
    return svg([], `${tiles(pal, 20, 51)}
      ${terr('M10 10 h200 v180 h-200z', '#c23a24', 0.18)}
      <!-- aerie tower: a tall round fortress, ledges round the top -->
      ${shade(70, 78, 24, 10)}<circle cx="64" cy="64" r="22" fill="#5b5a62" stroke="#2b2a30" stroke-width="2"/><circle cx="64" cy="64" r="14" fill="#3a3940"/>${rep(6, k => `<rect x="${(64 + Math.cos(k * 1.05) * 22 - 3).toFixed(1)}" y="${(64 + Math.sin(k * 1.05) * 22 - 3).toFixed(1)}" width="6" height="6" fill="#c23a24"/>`)}
      <!-- war-hall with banners -->
      ${shade(150, 60, 22, 6)}<rect x="128" y="40" width="44" height="20" fill="#4a3a32" stroke="#2b1a14"/><path d="M128 40 l22 -10 l22 10z" fill="#2b1a14"/><path d="M174 36 v-14 l10 4 l-10 4" fill="#c23a24" stroke="#2b1a14"/>
      <!-- a raptor pack on the move -->
      ${rep(7, k => { const x = 70 + (k % 4) * 14, y = 140 + Math.floor(k / 4) * 14; return `${shade(x, y + 3, 5, 1.5)}<path d="M${x - 6} ${y} q6 -6 12 -2 l4 -4 l-2 6z" fill="#8a2a1a"/>`; })}
      <!-- rail-lance walker: a two-legged war machine -->
      ${shade(232, 150, 14, 4)}<path d="M226 150 l-4 -14 M238 150 l4 -14" stroke="#3a3f48" stroke-width="3"/><rect x="220" y="122" width="24" height="16" rx="3" fill="#9aa3b2" stroke="#c23a24"/><rect x="244" y="126" width="26" height="4" fill="#3a3f48"/><circle cx="270" cy="128" r="2" fill="#7af0ff"/>
      <!-- drop-skiff landing on a ledge -->
      ${shade(250, 70, 10, 3)}<path d="M240 60 l20 -4 l-4 4 l4 4z" fill="#9aa3b2" stroke="#c23a24"/>
      ${call(64, 42, 96, 26, 'Aerie')}${call(150, 30, 190, 16, 'War-hall')}${call(90, 136, 110, 116, 'Raptor pack')}${call(232, 120, 214, 104, 'Rail-lance walker')}${call(250, 56, 270, 40, 'Drop-skiff')}
      ${badge('ZOOMED IN')}`);
  },
  skaari_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 7) > 0.75 ? '#e8ecf0' : vn(x, y, 8) > 0.5 ? '#8a8c94' : '#7a7c84'))}
      ${pixels((x, y) => (blob(x, y, 120, 100, 100, 80, 0.4, 5) ? (vn(x, y, 3) > 0.95 ? '#2b1a14' : null) : null))}
      ${terr('M30 30 q90 -20 180 10 q30 70 0 140 q-90 20 -180 -10 q-30 -70 0 -140z', '#c23a24', 0.28)}
      <!-- on the map: forts everywhere, and raid arrows going out -->
      ${[[80, 60], [160, 50], [120, 120], [190, 150]].map(([x, y]) => `<path d="M${x - 5} ${y + 4} l5 -10 l5 10z" fill="#c23a24" stroke="#fff" stroke-width="0.6"/>`).join('')}
      <path d="M200 90 Q250 80 290 40" stroke="#c23a24" stroke-width="2.5" fill="none"/><path d="M290 40 l-10 2 l6 6z" fill="#c23a24"/>
      ${pill(250, 60, 'raid!')}${pill(120, 136, '⚔ 1,240 raptors')}
      ${badge('MAP VIEW')}`);
  },
  skaari_space() {
    const p = planetArc(-20, 220, 140, '#9aa0a8', '#3a3c44');
    return svg([p.g], `<rect width="300" height="200" fill="#05050a"/>${stars(70, 251)}${p.body}
      <!-- a talon carrier with corvettes peeling off, and boarding pods heading for a station -->
      <path d="M150 90 l70 -14 l30 14 l-30 14z" fill="#5b5a62" stroke="#c23a24" stroke-width="1.5"/><rect x="170" y="86" width="40" height="8" fill="#2b2a30"/>
      ${[[110, 50], [100, 130], [250, 50]].map(([x, y]) => `<path d="M${x} ${y} l18 -3 l-4 3 l4 3z" fill="#9aa3b2" stroke="#c23a24"/><path d="M${x} ${y} l-8 0" stroke="#ffb347" stroke-width="2"/>`).join('')}
      <!-- your station under attack -->
      <g transform="translate(60 150)"><circle r="10" fill="none" stroke="#dfe4ea" stroke-width="3"/><rect x="-22" y="-2" width="44" height="4" fill="#1f4f8c"/></g>
      ${rep(3, k => `<path d="M${80 + k * 6} ${140 - k * 4} l-6 4" stroke="#ffb347" stroke-width="1.5"/>`)}
      ${pill(200, 120, 'Talon carrier')}${pill(110, 34, 'raider corvette')}${pill(60, 176, 'your station, being boarded')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE ARBITERS =================
  arb_ground() {
    const pal = ['#7fb36a', '#77ab62', '#86ba70'];
    return svg([], `${tiles(pal, 20, 61)}
      <!-- an outpost they plant on a world under watch: a black obelisk in a ring of scorched ground -->
      <circle cx="120" cy="100" r="50" fill="#2b2a28" opacity="0.5"/><circle cx="120" cy="100" r="50" fill="none" stroke="#7bd389" stroke-width="1" stroke-dasharray="3 4"/>
      ${shade(126, 108, 10, 4)}<path d="M114 106 l6 -60 l6 60z" fill="#0b0f0d" stroke="#7bd389" stroke-width="0.8"/><circle cx="120" cy="60" r="3" fill="#b8ffcf"/>
      <!-- sentinels: tall floating drones (shadow far below them) -->
      ${[[60, 60], [190, 80], [150, 160]].map(([x, y]) => `${shade(x + 8, y + 16, 6, 2)}<ellipse cx="${x}" cy="${y}" rx="6" ry="10" fill="#c9cfdb" stroke="#5b6472"/><circle cx="${x}" cy="${y - 2}" r="2.5" fill="#7bd389"/>`).join('')}
      <!-- an enforcer walker: three legs -->
      ${shade(250, 150, 14, 4)}${[[-12, 8], [12, 8], [0, -10]].map(([dx, dy]) => `<line x1="250" y1="130" x2="${250 + dx}" y2="${150 + dy}" stroke="#3a3f48" stroke-width="2"/>`).join('')}<circle cx="250" cy="128" r="9" fill="#3a3f48" stroke="#7bd389"/>
      <!-- a green beam from orbit, burning a scar across a field -->
      <path d="M260 0 L220 60" stroke="#2bff7a" stroke-width="3" opacity="0.8"/><circle cx="220" cy="60" r="6" fill="#ffd36b"/><path d="M220 60 l-40 -8" stroke="#1a1a10" stroke-width="5" opacity="0.6"/>
      ${call(120, 50, 100, 26, 'Judgement obelisk')}${call(60, 50, 30, 40, 'Sentinel')}${call(250, 120, 270, 104, 'Enforcer')}${call(220, 60, 260, 80, 'the green beam')}
      ${badge('ZOOMED IN')}`);
  },
  arb_map() {
    return svg([], `${pixels((x, y) => (x + y * 0.3 > 260 ? '#2f6fa6' : vn(x, y, 4) > 0.5 ? '#7fb36a' : '#77ab62'))}
      ${pixels((x, y) => (blob(x, y, 110, 90, 80, 60, 0.3, 2) ? '#3f7fd0' : null))}
      <!-- on the map: a warning ring around your land and a countdown: you are being watched -->
      <circle cx="110" cy="90" r="78" fill="none" stroke="#7bd389" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="104" y="84" width="12" height="12" fill="#0b0f0d" stroke="#7bd389"/>
      ${pill(110, 182, '⚖ Under judgement: 3 warnings left')}${pill(110, 72, 'obelisk')}
      ${badge('MAP VIEW')}`);
  },
  arb_space() {
    const p = planetArc(150, 260, 120, '#4a8fd0', '#123a66');
    return svg([p.g], `<rect width="300" height="200" fill="#010204"/>${stars(80, 261)}${p.body}
      <!-- the dreadnought hangs over your world; heralds go ahead of it -->
      <path d="M70 70 l150 -20 l30 20 l-30 20z" fill="#2b2f33" stroke="#7bd389" stroke-width="1.2"/>${rep(10, k => `<rect x="${90 + k * 12}" y="66" width="4" height="2" fill="#b8ffcf"/>`)}<circle cx="250" cy="70" r="4" fill="#2bff7a"/>
      ${[[40, 30], [260, 130]].map(([x, y]) => `<path d="M${x} ${y} l18 -3 l-4 3 l4 3z" fill="#3a3f48" stroke="#7bd389"/>`).join('')}
      <!-- a caged black hole, on its platform -->
      <circle cx="50" cy="150" r="10" fill="#000" stroke="#ffb347" stroke-width="2"/>${rep(4, k => `<rect x="${(50 + Math.cos(k * 1.57) * 16 - 2).toFixed(1)}" y="${(150 + Math.sin(k * 1.57) * 16 - 2).toFixed(1)}" width="4" height="4" fill="#7bd389"/>`)}
      ${pill(160, 104, 'Dreadnought')}${pill(40, 46, 'Herald')}${pill(50, 178, 'caged black hole')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE REMNANT =================
  rem_ground() {
    const pal = ['#6b6458', '#625b50', '#746c60'];
    return svg([], `${tiles(pal, 20, 71)}
      <!-- where it lands it strips the ground into neat grey squares and builds -->
      ${rep(8, k => `<rect x="${140 + (k % 4) * 20}" y="${100 + Math.floor(k / 4) * 20}" width="20" height="20" fill="#3a3f48" stroke="#5b6472"/>`)}
      ${shade(184, 92, 22, 8)}<circle cx="180" cy="80" r="20" fill="#8f99a8" stroke="#3a3f48" stroke-width="2"/><circle cx="180" cy="80" r="7" fill="#ff6b6b"/>
      <!-- relay spire -->
      ${shade(80, 60, 6, 2)}<path d="M76 60 l4 -46 l4 46z" fill="#c9cfdb"/><circle cx="80" cy="14" r="3" fill="#ff6b6b"/>
      <!-- spider-probes: six legs, a red eye -->
      ${[[60, 140], [90, 160], [240, 50]].map(([x, y]) => `${shade(x, y + 6, 8, 3)}${rep(6, k => `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(k * 1.05) * 10).toFixed(1)}" y2="${(y + Math.sin(k * 1.05) * 10).toFixed(1)}" stroke="#5b6472" stroke-width="1.3"/>`)}<circle cx="${x}" cy="${y}" r="4.5" fill="#c9cfdb"/><circle cx="${x}" cy="${y}" r="1.8" fill="#ff6b6b"/>`).join('')}
      <!-- a converter crawler, eating a hill -->
      ${shade(250, 160, 18, 5)}<rect x="232" y="146" width="36" height="14" rx="3" fill="#5b6472"/><path d="M232 146 l-10 7 l10 7z" fill="#ff6b6b"/><rect x="236" y="148" width="28" height="3" fill="#ff6b6b" opacity="0.6"/>
      <!-- drone swarm -->
      ${rep(14, k => { seedAt(k + 300); return `<rect x="${(30 + rnd() * 60).toFixed(1)}" y="${(30 + rnd() * 40).toFixed(1)}" width="2.5" height="2.5" fill="#c9cfdb"/>`; })}
      ${call(180, 60, 210, 36, 'Foundry dome')}${call(80, 14, 110, 14, 'Relay spire')}${call(90, 154, 120, 176, 'Spider-probes')}${call(250, 146, 270, 128, 'Converter')}${call(60, 50, 40, 96, 'drone swarm')}${call(170, 120, 150, 186, 'stripped ground')}
      ${badge('ZOOMED IN')}`);
  },
  rem_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 3) > 0.5 ? '#7fb36a' : '#77ab62'))}
      <!-- on the map: a growing patch of perfect grey squares, spreading in straight lines -->
      ${pixels((x, y) => { const g = Math.max(Math.abs(x - 170), Math.abs(y - 100)); return g < 46 || (Math.abs(y - 100) < 4 && x < 170 && x > 40) || (Math.abs(x - 170) < 4 && y > 100) ? (vn(x, y, 1) > 0.9 ? '#ff6b6b' : '#3a3f48') : null; })}
      ${pill(170, 40, 'Remnant zone: growing')}${pill(80, 90, 'strip-mining line')}${pill(220, 180, '◉ 3,400 probes')}
      ${badge('MAP VIEW')}`);
  },
  rem_space() {
    const p = planetArc(330, 180, 110, '#6b6458', '#2b2822');
    return svg([p.g], `<rect width="300" height="200" fill="#04050a"/>${stars(80, 271)}${p.body}
      <!-- a foundry asteroid, and a cloud of probes leaving it in tidy lines -->
      <path d="M40 90 q8 -40 60 -40 q50 4 50 44 q-4 40 -54 40 q-52 -4 -56 -44z" fill="#6b6458" stroke="#8f99a8"/>${rep(5, k => `<line x1="${52 + k * 18}" y1="58" x2="${52 + k * 18}" y2="128" stroke="#8f99a8" stroke-width="0.8"/>`)}
      ${rep(5, j => rep(8, k => `<circle cx="${160 + k * 12}" cy="${40 + j * 22 + k * 2}" r="2" fill="#c9cfdb"/>`))}
      ${pill(95, 150, 'foundry asteroid')}${pill(210, 160, 'probe swarm')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE CHOIR =================
  choir_ground() {
    const g = R([[0, '#fff6d0'], [0.4, '#ffb347'], [1, '#8a2a10']], 0.5, 1.3, 1.2), gl = blur(2);
    return svg([g, gl], `<rect width="300" height="200" fill="${g.url}"/>
      <!-- "zoomed in" on their star: the surface boils in cells; their loops stand on it, lit in moving patterns -->
      ${rep(40, k => { seedAt(k * 5 + 77); return `<circle cx="${(rnd() * 300).toFixed(1)}" cy="${(120 + rnd() * 80).toFixed(1)}" r="${(8 + rnd() * 10).toFixed(1)}" fill="#fff3a0" opacity="0.12"/>`; })}
      ${[[60, 70], [150, 50], [230, 80]].map(([x, h], k) => `<g filter="${gl.url}"><path d="M${x - 30} 200 Q${x} ${200 - h * 2} ${x + 30} 200" stroke="${['#fff', '#9ad7ff', '#fff3a0'][k]}" stroke-width="4" fill="none"/></g>${rep(10, j => { const t = j / 10, xx = x - 30 + t * 60, yy = 200 - Math.sin(t * Math.PI) * h; return `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="1.6" fill="#fff"/>`; })}`).join('')}
      ${pill(150, 120, 'a choir-loop: thinking')}${pill(60, 110, 'a strand dividing')}
      ${badge('ZOOMED IN (on their star)')}`);
  },
  choir_map() {
    const st = R([[0, '#ffffff'], [0.4, '#9ad7ff'], [1, '#1f4aa8', 0]]);
    return svg([st], `<rect width="300" height="200" fill="#02030a"/>${stars(120, 281)}
      <!-- on the star map (the far galaxy, later): their star pulses in a rhythm; a radio song icon -->
      <circle cx="150" cy="100" r="40" fill="${st.url}"/>
      ${[50, 64, 80].map((r, k) => `<circle cx="150" cy="100" r="${r}" fill="none" stroke="#9ad7ff" stroke-width="1" stroke-dasharray="${2 + k * 2} ${4 + k * 2}" opacity="${0.6 - k * 0.15}"/>`).join('')}
      ${pill(150, 178, '♪ a star that sings: research its song')}
      ${badge('MAP VIEW (star map)')}`);
  },
  choir_space() {
    const st = R([[0, '#fff'], [0.4, '#ffe7a3'], [1, '#ff8a3a', 0]]);
    return svg([st], `<rect width="300" height="200" fill="#020205"/>${stars(70, 291)}
      <circle cx="0" cy="100" r="80" fill="${st.url}"/>
      <!-- your Dyson swarm round their star, and a flare lashing out at it -->
      ${rep(24, k => { const a = -1.2 + k * 0.1; return `<rect x="${(Math.cos(a) * 120).toFixed(1)}" y="${(100 + Math.sin(a) * 120).toFixed(1)}" width="5" height="3" fill="${k > 9 && k < 15 ? '#ff6b6b' : '#8f99a8'}"/>`; })}
      <path d="M60 90 Q130 60 140 100 Q130 130 60 110z" fill="#ffb347" opacity="0.6"/>
      ${pill(170, 70, 'your swarm')}${pill(120, 140, 'their flare: swarm parts burnt out')}
      ${badge('IN SPACE')}`);
  },
  // ================= THE ARCHIVE =================
  arch_ground() {
    const pal = ['#7fb36a', '#77ab62', '#86ba70'];
    return svg([], `${tiles(pal, 20, 81)}
      <!-- when they visit: a gate of light on your land, and a data obelisk (they leave one, and listen through it) -->
      <circle cx="140" cy="100" r="40" fill="#b8a8ff" opacity="0.15"/><ellipse cx="140" cy="104" rx="16" ry="6" fill="#e8e0ff" opacity="0.6"/>
      <path d="M130 104 l10 -60 l10 60z" fill="#e8e0ff" opacity="0.5"/><circle cx="140" cy="70" r="5" fill="#fff"/>
      ${shade(220, 80, 7, 3)}<rect x="214" y="40" width="12" height="40" fill="#1a1030" stroke="#b8a8ff"/>${rep(4, k => `<rect x="217" y="${46 + k * 8}" width="6" height="2" fill="#b8a8ff"/>`)}
      <!-- the avatar -->
      ${shade(100, 156, 6, 2)}<circle cx="100" cy="140" r="4" fill="#e8e0ff"/><path d="M100 144 q-5 6 -4 12 h8 q1 -6 -4 -12z" fill="#e8e0ff" opacity="0.8"/>
      ${call(140, 50, 110, 30, 'Gate of light')}${call(220, 40, 250, 26, 'Data obelisk')}${call(100, 136, 70, 120, 'Avatar')}
      ${badge('ZOOMED IN')}`);
  },
  arch_map() {
    return svg([], `<rect width="300" height="200" fill="#02020a"/>${stars(120, 301)}
      <!-- a star gone dark, ringed by shells: from far away, a dim red disc where a star should be -->
      <circle cx="150" cy="100" r="30" fill="#3a1010"/><circle cx="150" cy="100" r="34" fill="none" stroke="#7a6ab8" stroke-width="2"/>
      <circle cx="150" cy="100" r="44" fill="#ff6b3a" opacity="0.08"/>
      ${pill(150, 160, 'a dark star (warm, but no light)')}
      ${badge('MAP VIEW (star map)')}`);
  },
  arch_space() {
    return svg([], `<rect width="300" height="200" fill="#010103"/>${stars(80, 311)}
      <!-- close up: the outer shell, panel after panel; a mirror-sphere ship leaving to talk to you -->
      <path d="M0 200 A260 260 0 0 1 300 60 L300 200z" fill="#1a1030"/>
      ${rep(9, j => rep(12, k => `<rect x="${k * 26 + (j % 2) * 13}" y="${120 + j * 10 - k * 6}" width="22" height="6" fill="#2a2048" stroke="#7a6ab8" stroke-width="0.5"/>`))}
      <circle cx="80" cy="60" r="12" fill="#cfd8e8"/><circle cx="76" cy="56" r="4" fill="#fff"/>
      ${pill(80, 86, 'mirror-sphere (envoy)')}${pill(220, 50, 'the outer shell')}
      ${badge('IN SPACE')}`);
  },
  // ================= MONSTERS =================
  kraal_ground() {
    const pal = ['#7fb36a', '#77ab62', '#86ba70'], burnt = ['#4a4a20', '#3a3a18'];
    return svg([], `${tiles(pal, 20, 91)}${tiles(burnt, 20, 92, 0, 0, 130, 200)}
      <!-- a swarm pouring over your land: workers strip it bare behind the soldiers -->
      ${rep(70, k => { seedAt(k + 500); const x = rnd() * 150, y = 20 + rnd() * 170; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.5" ry="1.8" fill="#1a2208" transform="rotate(${(rnd() * 40 - 20).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; })}
      ${[[150, 80], [170, 110], [146, 140], [180, 60]].map(([x, y]) => `${shade(x, y + 4, 8, 2)}<ellipse cx="${x}" cy="${y}" rx="8" ry="4" fill="#2a3a10" stroke="#8fbf1f" stroke-width="0.6"/><circle cx="${x + 7}" cy="${y}" r="3" fill="#1a2208"/><circle cx="${x + 8}" cy="${y - 1}" r="1" fill="#e8ff6b"/>`).join('')}
      <!-- acid on your wall -->
      <rect x="220" y="20" width="10" height="170" fill="#9aa3b2"/><rect x="220" y="90" width="10" height="30" fill="#8fbf1f" opacity="0.7"/>
      <!-- a spawning mound -->
      ${shade(60, 60, 26, 9)}<circle cx="50" cy="50" r="22" fill="#5b4220"/>${rep(6, k => `<circle cx="${(50 + Math.cos(k) * 12).toFixed(1)}" cy="${(50 + Math.sin(k) * 12).toFixed(1)}" r="3" fill="#1a1006"/>`)}
      <!-- your house, being taken -->
      <rect x="250" y="140" width="16" height="12" fill="#c9a27a"/><path d="M248 140 l10 -8 l10 8z" fill="#8a3a2a"/>
      ${call(170, 104, 190, 180, 'Soldiers (acid)')}${call(60, 120, 80, 186, 'Workers: they strip the land')}${call(50, 72, 96, 40, 'Spawning mound')}${call(225, 105, 260, 100, 'acid eating your wall')}
      ${badge('ZOOMED IN')}`);
  },
  kraal_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 3) > 0.5 ? '#7fb36a' : '#77ab62'))}
      ${pixels((x, y) => (blob(x, y, 220, 100, 70, 80, 0.3, 8) ? '#3f7fd0' : null))}
      <!-- the swarm on the map: a dark stain that spreads fast, with long fingers reaching into your land -->
      ${pixels((x, y) => (blob(x, y, 60, 100, 80, 70, 0.6, 11) || (Math.abs(y - 100 - Math.sin(x * 0.1) * 8) < 6 && x < 190) ? (vn(x, y, 2) > 0.8 ? '#5b6a2a' : '#1a2208') : null))}
      <circle cx="40" cy="96" r="8" fill="#8fbf1f"/>
      ${pill(40, 80, 'hive')}${pill(150, 120, '☣ 48,000 Kraal')}${pill(230, 60, 'your land')}
      ${badge('MAP VIEW')}`);
  },
  kraal_space() {
    const p = planetArc(260, 230, 130, '#4a8fd0', '#123a66');
    return svg([p.g], `<rect width="300" height="200" fill="#030306"/>${stars(70, 321)}${p.body}
      <!-- hive-asteroids falling towards your world, burning peroxide: a warning appears days before -->
      ${[[60, 40, 14], [120, 70, 10], [30, 110, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5b4a2a" stroke="#8fbf1f" stroke-width="0.6"/><path d="M${x - r} ${y - r * 0.5} l-${r * 1.6} -${r * 0.8}" stroke="#e8ff6b" stroke-width="2" opacity="0.7"/>`).join('')}
      <path d="M60 40 L200 150" stroke="#ff6b6b" stroke-width="1" stroke-dasharray="4 4"/>
      ${pill(90, 30, 'hive-asteroid')}${pill(170, 120, '⚠ impact in 3:00')}
      ${badge('IN SPACE')}`);
  },
  lev_ground() {
    return svg([], `<rect width="300" height="200" fill="#03040a"/>${stars(60, 331)}
      <!-- the closest you get: your orbital station, and something coming for it -->
      <g transform="translate(220 100)"><circle r="16" fill="none" stroke="#dfe4ea" stroke-width="4"/><rect x="-40" y="-3" width="80" height="6" fill="#1f4f8c"/><rect x="-6" y="-6" width="12" height="12" fill="#c9cfdb"/></g>
      <path d="M-20 90 q60 -50 140 -10 q20 10 40 0" stroke="#3a3948" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M-20 90 q60 -50 140 -10 q20 10 40 0" stroke="#5b5a6a" stroke-width="6" fill="none" opacity="0.6" stroke-dasharray="2 10"/>
      <ellipse cx="160" cy="80" rx="18" ry="20" fill="#3a0a0a"/>${rep(10, k => `<path d="M${(160 + Math.cos(k * 0.63) * 18).toFixed(1)} ${(80 + Math.sin(k * 0.63) * 20).toFixed(1)} l${(-Math.cos(k * 0.63) * 6).toFixed(1)} ${(-Math.sin(k * 0.63) * 6).toFixed(1)}" stroke="#e8e0d0" stroke-width="2"/>`)}
      ${pill(220, 140, 'your station')}${pill(90, 130, 'Void Leviathan, 3 km')}
      ${badge('ZOOMED IN (orbit)')}`);
  },
  lev_map() {
    return svg([], `<rect width="300" height="200" fill="#03040a"/>${stars(80, 341)}
      <!-- the system view: a slow silhouette moving through the belt; a ring shows how far it can smell metal -->
      <ellipse cx="150" cy="100" rx="130" ry="50" fill="none" stroke="#6b6458" stroke-width="10" opacity="0.4"/>
      <circle cx="150" cy="100" r="8" fill="#ffd27a"/><circle cx="100" cy="80" r="4" fill="#4a8fd0"/>
      <path d="M230 120 q10 -6 20 -2" stroke="#9ab8ff" stroke-width="5" stroke-linecap="round"/>
      <circle cx="240" cy="118" r="40" fill="none" stroke="#ff6b6b" stroke-dasharray="3 4"/>
      ${pill(240, 170, '🐋 Leviathan: it smells metal')}${pill(100, 66, 'your world')}
      ${badge('MAP VIEW (your system)')}`);
  },
  maw_ground() {
    const pal = ['#8a6a3a', '#80623a', '#94723f'], flesh = R([[0, '#f0d0c8'], [0.6, '#c89a90'], [1, '#6a3a3a']], 0.4, 0.35, 0.8);
    return svg([flesh], `${tiles(pal, 20, 351)}
      <!-- the warning signs, from above: pale "fingers" pushed up through the ground in a ring round a busy mine -->
      ${shade(150, 110, 20, 8)}<rect x="136" y="90" width="28" height="18" fill="#7a6a5a" stroke="#3a2a1a"/><path d="M134 90 l16 -10 l16 10z" fill="#5b4a3a"/>
      ${rep(14, k => { const a = k / 14 * Math.PI * 2, x = 150 + Math.cos(a) * 60, y = 100 + Math.sin(a) * 44; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#2a1a10"/><path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(a) * 4).toFixed(1)} -8 ${(Math.cos(a) * 2).toFixed(1)} -14" stroke="#e8d8d0" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="${(x + Math.cos(a) * 2).toFixed(1)}" cy="${(y - 14).toFixed(1)}" r="2" fill="#f0e0d8"/>`; })}
      <!-- cracks spreading under the mine: it is coming up -->
      <path d="M150 100 l-20 30 l-12 4 M150 100 l26 26 l4 14 M150 100 l-30 -18" stroke="#2a1a10" stroke-width="2" fill="none"/>
      <!-- and where it has been: a crater with drag marks -->
      <circle cx="50" cy="160" r="18" fill="#2a1a10"/>${rep(8, k => `<path d="M${(50 + Math.cos(k * 0.8) * 18).toFixed(1)} ${(160 + Math.sin(k * 0.8) * 18).toFixed(1)} l${(Math.cos(k * 0.8) * 10).toFixed(1)} ${(Math.sin(k * 0.8) * 10).toFixed(1)}" stroke="#4a3a2a" stroke-width="2"/>`)}
      ${call(206, 92, 250, 70, 'listening-fingers')}${call(150, 82, 150, 30, 'your mine')}${call(50, 142, 80, 186, 'where a hauler was')}
      ${badge('ZOOMED IN')}`);
  },
  maw_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 3) > 0.5 ? '#94723f' : '#8a6a3a'))}
      <!-- on the map: tremor rings where it moves, which you only see if you have seismographs -->
      ${[[90, 80], [200, 130]].map(([x, y]) => [10, 20, 30].map((r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ff6b6b" stroke-width="1" opacity="${0.8 - k * 0.25}"/>`).join('')).join('')}
      <path d="M90 80 Q140 140 200 130" stroke="#ff6b6b" stroke-width="1" stroke-dasharray="2 3" fill="none"/>
      <rect x="140" y="60" width="8" height="8" fill="#c9a27a"/>${pill(144, 52, 'your mine')}
      ${pill(90, 120, '〰 tremor: it is moving')}${pill(200, 172, 'it was here')}
      ${badge('MAP VIEW')}`);
  },
  bloom_ground() {
    const pal = ['#7fb36a', '#77ab62'], red = ['#c8341e', '#b02a18', '#d8442a'];
    return svg([], `${tiles(pal, 20, 361)}${tiles(red, 20, 362, 0, 0, 160, 200)}
      <!-- the edge of the film creeping over a field: tendrils first, then the red -->
      ${rep(30, k => { seedAt(k + 700); const y = rnd() * 200; return `<path d="M160 ${y.toFixed(0)} q${(10 + rnd() * 20).toFixed(0)} ${(rnd() * 20 - 10).toFixed(0)} ${(20 + rnd() * 30).toFixed(0)} ${(rnd() * 20 - 10).toFixed(0)}" stroke="#ff4a2a" stroke-width="1.5" fill="none"/>`; })}
      <!-- your wheat field half eaten -->
      ${rep(5, j => rep(4, k => `<path d="M${200 + k * 12} ${40 + j * 10} v-6" stroke="${k < 1 ? '#5b2a10' : '#e8c84a'}" stroke-width="2"/>`))}
      <!-- fruiting tower -->
      ${shade(80, 100, 10, 4)}<circle cx="74" cy="90" r="9" fill="#7a1a10"/><circle cx="74" cy="90" r="5" fill="#ff7a5a"/><circle cx="74" cy="90" r="22" fill="#ffb3a0" opacity="0.18"/>
      <!-- fire: your firebreak -->
      ${rep(8, k => `<path d="M${260 + (k % 2) * 6} ${100 + k * 10} q4 -8 0 -12 q6 4 4 12" fill="#ffb347"/>`)}
      ${call(74, 80, 50, 40, 'Fruiting tower')}${call(165, 120, 120, 186, 'the edge: tendrils')}${call(220, 34, 250, 16, 'your field')}${call(262, 130, 240, 186, 'a firebreak holds it')}
      ${badge('ZOOMED IN')}`);
  },
  bloom_map() {
    return svg([], `${pixels((x, y) => (vn(x, y, 3) > 0.5 ? '#7fb36a' : '#77ab62'))}
      ${pixels((x, y) => (blob(x, y, 90, 100, 90, 70, 0.7, 13) ? (vn(x, y, 9) > 0.85 ? '#ff7a5a' : '#b02a18') : null))}
      ${pixels((x, y) => (blob(x, y, 240, 50, 18, 14, 0.5, 4) ? '#b02a18' : null))}
      <path d="M150 90 Q200 60 236 52" stroke="#ffb3a0" stroke-width="1" stroke-dasharray="2 3" fill="none"/>
      ${pill(90, 100, '☣ the Bloom')}${pill(240, 76, 'a new patch (spores)')}
      ${badge('MAP VIEW')}`);
  },
  bloom_space() {
    const p = planetArc(150, 150, 70, '#7fb36a', '#2a5a2a');
    return svg([p.g], `<rect width="300" height="200" fill="#030203"/>${stars(70, 371)}${p.body}
      <path d="M100 140 a60 60 0 0 1 60 -58 q-10 30 -30 50 q-14 14 -30 8z" fill="#b02a18" opacity="0.85"/>
      <circle cx="150" cy="150" r="78" fill="none" stroke="#ffb3a0" stroke-width="5" opacity="0.15"/>
      <!-- one of your rockets leaving, carrying it -->
      <path d="M200 60 l14 -4 l-4 4 l4 4z" fill="#c9cfdb"/><circle cx="207" cy="60" r="2.5" fill="#ff4a2a"/>
      ${pill(205, 44, 'your rocket: infected')}${pill(150, 196, 'spore haze')}
      ${badge('IN SPACE')}`);
  },
  // ===== the new Gravemaw =====
  maw_home() {
    const dirt = G([[0, '#3a2a14'], [1, '#0e0804']]), skin = R([[0, '#f0d6ce'], [1, '#8a5a50']]);
    return svg([dirt, skin], `<rect width="300" height="200" fill="${dirt.url}"/>
      <rect y="0" width="300" height="34" fill="#8a6a3a"/>
      ${[[90, 26], [130, 22]].map(([x, h]) => `<rect x="${x}" y="${34 - h}" width="22" height="${h}" fill="#c9a27a" stroke="#5b3a22"/><path d="M${x - 2} ${34 - h} l13 -10 l13 10z" fill="#8a3a2a"/>`).join('')}
      <!-- cut-away: the fingers reach up from the body below, like roots in reverse -->
      <path d="M60 170 q90 -40 190 0 q-60 30 -190 0z" fill="${skin.url}"/>
      ${[[90, 160], [120, 150], [150, 146], [180, 150], [210, 158], [240, 166]].map(([x, y], k) => `<path d="M${x} ${y} q${(k % 2 ? 8 : -8)} -60 ${(k % 2 ? -4 : 4)} -${y - 34}" stroke="#e8d4cc" stroke-width="2" fill="none"/>`).join('')}
      <ellipse cx="70" cy="166" rx="16" ry="12" fill="#3a0606"/>
      ${rep(4, k => `<ellipse cx="${270 - k * 8}" cy="${186 - k * 2}" rx="5" ry="3.5" fill="#d8e0b0" opacity="0.7"/>`)}
      ${T(150, 192, 'it waits below · egg sacs in the dark', '#e8d0b0', 9.5, 'middle', 500)}`);
  },
  maw_tech() {
    const g = G([[0, '#2a1c0c'], [1, '#0a0604']]);
    return svg([g], `<rect width="300" height="200" fill="${g.url}"/>
      <!-- how it hunts: footsteps, wheels and drills send ripples down; the nearest finger twitches; it rises under that spot -->
      ${rep(6, k => `<ellipse cx="80" cy="60" rx="${20 + k * 26}" ry="${8 + k * 10}" fill="none" stroke="#ffd36b" stroke-width="1.2" opacity="${0.6 - k * 0.09}"/>`)}
      <rect x="70" y="50" width="20" height="12" fill="#c9a27a"/>
      ${[[150, 90], [190, 110], [120, 130]].map(([x, y]) => `<path d="M${x} ${y} l-2 -14 l3 -10" stroke="#e8d4cc" stroke-width="2" fill="none"/>`).join('')}
      <path d="M240 190 q-20 -40 -40 -70" stroke="#d4a8a0" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="200" cy="120" r="9" fill="#3a0606"/>
      ${T(10, 192, 'quiet places are safe; busy mines are not', '#ffe0a0', 9.5, 'start', 500)}`);
  },
});
