'use strict';
// Game Trial · js/04-territory-nations.js · Territory layers; your territories (split, merge, insignia); computer nations claiming land; game modes; diplomacy opinions; what goods are worth; trade shipments; troops between territories.
// Part 4 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// territory layers
// ======================================================================
// Two 1-px-per-tile layers: a flat tint for every owned tile, and the border
// pixels. Far out, both are drawn (chunky pixel border, like openfront). Close
// up, only the tint is drawn and the border is stroked as thin lines instead.
// Your countries are blue (new colonies too); AI nations use their own colours.
function makeLayer() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  // x0..y1: bounding box of pixels changed since the last upload (only that part is re-uploaded)
  return { c, g, img: g.createImageData(W, H), dirty: true, x0: 0, y0: 0, x1: W - 1, y1: H - 1 };
}
function markDirty(L, x, y) {
  if (!L.dirty) { L.dirty = true; L.x0 = L.x1 = x; L.y0 = L.y1 = y; return; }
  if (x < L.x0) L.x0 = x; if (x > L.x1) L.x1 = x;
  if (y < L.y0) L.y0 = y; if (y > L.y1) L.y1 = y;
}
function flushLayer(L) {
  if (!L.dirty) return;
  L.g.putImageData(L.img, 0, 0, L.x0, L.y0, L.x1 - L.x0 + 1, L.y1 - L.y0 + 1);
  L.dirty = false;
}
let fillLayer = makeLayer(), borderLayer = makeLayer();
const PIXEL_BORDER_BELOW = 6;   // zoom where the border switches from pixels to lines
const COL = {
  fill: [47, 125, 225, 72], border: [28, 98, 214, 230],
};
// ---------- each domain's insignia: a colour (its land on the map) and a sign (its flag) ----------
const DOMAIN_COLORS = ['#2f7de1', '#17a2b8', '#2fa36b', '#7cb342', '#e0a028', '#e8743b', '#d94a4a', '#c2408f', '#8a5cd6', '#5865c8', '#7a8696', '#e2e6ec'];
const DOMAIN_SIGNS = {
  bands:    (c, g) => `<rect width="20" height="13" fill="${c}"/><rect y="13" width="20" height="13" fill="${g}"/>`,
  tricolor: (c) => `<rect width="20" height="26" fill="#f4f1e8"/><rect width="7" height="26" fill="${c}"/><rect x="13" width="7" height="26" fill="${c}"/>`,
  cross:    (c) => `<rect width="20" height="26" fill="${c}"/><rect x="7.5" width="5" height="26" fill="#f4f1e8"/><rect y="8" width="20" height="5" fill="#f4f1e8"/>`,
  saltire:  (c) => `<rect width="20" height="26" fill="${c}"/><path d="M0 0 L20 26 M20 0 L0 26" stroke="#f4f1e8" stroke-width="4"/>`,
  chevron:  (c, g) => `<rect width="20" height="26" fill="${c}"/><path d="M0 0 L12 13 L0 26 Z" fill="${g}"/>`,
  star:     (c) => `<rect width="20" height="26" fill="${c}"/><path d="M10 6 L12.1 11.2 L17.6 11.4 L13.3 14.8 L14.8 20.2 L10 17.1 L5.2 20.2 L6.7 14.8 L2.4 11.4 L7.9 11.2 Z" fill="#f4f1e8"/>`,
  sun:      (c, g) => `<rect width="20" height="26" fill="${c}"/><g stroke="${g}" stroke-width="1.6">${[0, 45, 90, 135].map(a => `<path d="M10 13 m${(7.5 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(7.5 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(10 - 7.5 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(13 - 7.5 * Math.sin(a * Math.PI / 180)).toFixed(1)}"/>`).join('')}</g><circle cx="10" cy="13" r="4" fill="${g}"/>`,
  crown:    (c, g) => `<rect width="20" height="26" fill="${c}"/><path d="M3.5 17 L3.5 9 L7 12.5 L10 7.5 L13 12.5 L16.5 9 L16.5 17 Z" fill="${g}"/><rect x="3.5" y="17.5" width="13" height="2.2" fill="${g}"/>`,
  tower:    (c) => `<rect width="20" height="26" fill="${c}"/><path d="M5 21 V8 H7 V10 H9 V8 H11 V10 H13 V8 H15 V21 Z" fill="#f4f1e8"/><rect x="8.6" y="15" width="2.8" height="6" rx="1.4" fill="${c}"/>`,
  wheat:    (c, g) => `<rect width="20" height="26" fill="${c}"/><path d="M10 22 V8" stroke="${g}" stroke-width="1.4"/>${[9, 12, 15].map(y => `<ellipse cx="8" cy="${y}" rx="2.2" ry="1.2" transform="rotate(-35 8 ${y})" fill="${g}"/><ellipse cx="12" cy="${y}" rx="2.2" ry="1.2" transform="rotate(35 12 ${y})" fill="${g}"/>`).join('')}<ellipse cx="10" cy="6.5" rx="1.2" ry="2" fill="${g}"/>`,
  anchor:   (c) => `<rect width="20" height="26" fill="${c}"/><g fill="none" stroke="#f4f1e8" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="6.5" r="1.8"/><path d="M10 8.3 V20.5 M6.5 11.5 H13.5 M4.5 15.5 Q5 20.5 10 20.5 Q15 20.5 15.5 15.5"/></g>`,
  quarters: (c, g) => `<rect width="20" height="26" fill="${c}"/><rect width="10" height="13" fill="${g}"/><rect x="10" y="13" width="10" height="13" fill="${g}"/>`,
};
const domHex = C => (C && C.hex) || '#2f7de1';
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const signGold = hex => (hex === '#e0a028' || hex === '#e2e6ec' ? '#1d2a38' : '#f2c14e');   // the second colour: gold, or dark on a light flag
function flagSVG(C, w = 14, h = 18) {
  const sign = DOMAIN_SIGNS[(C && C.sign) || 'bands'] || DOMAIN_SIGNS.bands, hex = domHex(C);
  return `<svg viewBox="0 0 20 26" width="${w}" height="${h}" preserveAspectRatio="none"><clipPath id="fc${w}"><rect width="20" height="26" rx="2"/></clipPath><g clip-path="url(#fc${w})">${sign(hex, signGold(hex))}</g></svg>`;
}
const domCol = new Map();
function domainRGB(cid) {
  const C = liveCountry(cid), hex = domHex(C);
  if (!domCol.has(hex)) { const c = hexRGB(hex); domCol.set(hex, { fill: [...c, 72], border: [c[0] * 0.75, c[1] * 0.75, c[2] * 0.75, 230] }); }
  return domCol.get(hex);
}
// the insignia editor: tap the flag at the top left
function showInsignia(C = activeCountry()) {
  if (!C) return;
  let hex = domHex(C), sign = C.sign || 'bands', name = C.short;
  const draw = () => {
    const T = { ...C, hex, sign };
    showModal(`<div class="md-title">${C.full}: flag and colour</div><div class="md-body">
      <div class="ins-preview">${flagSVG(T, 60, 78)}<span>Its flag, and the colour of its land on the map.</span></div>
      <div class="lbl" style="margin-top:8px">NAME</div>
      <input id="ins-name" class="ins-name" type="text" maxlength="${NAME_MAX}" autocomplete="off" value="${escAttr(name)}">
      <div class="lbl" style="margin-top:8px">SIGN</div>
      <div class="ins-grid">${Object.keys(DOMAIN_SIGNS).map(k => `<button class="ins-sign${k === sign ? ' sel' : ''}" data-sign="${k}">${flagSVG({ hex, sign: k }, 30, 39)}</button>`).join('')}</div>
      <div class="lbl" style="margin-top:8px">COLOUR</div>
      <div class="ins-grid">${DOMAIN_COLORS.map(c => `<button class="ins-col${c === hex ? ' sel' : ''}" data-col="${c}" style="background:${c}"></button>`).join('')}</div></div>`,
      [{ label: 'Save', cls: 'go', act: () => setInsignia(C, hex, sign, name) }, { label: 'Cancel', act: () => {} }]);
    const box = document.getElementById('ins-name');
    if (box) box.oninput = () => { name = box.value; };
    for (const el of document.querySelectorAll('#md-text [data-sign]')) el.onclick = () => { sign = el.dataset.sign; draw(); };
    for (const el of document.querySelectorAll('#md-text [data-col]')) el.onclick = () => { hex = el.dataset.col; draw(); };
  };
  draw();
}
// a territory's name as the player typed it: letters, numbers, spaces and simple punctuation, at most NAME_MAX long
const NAME_MAX = 20;
const cleanName = t => String(t || '').replace(/[^\p{L}\p{N} .'\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
const escAttr = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function setInsignia(C, hex, sign, name) {
  if (!C || !DOMAIN_SIGNS[sign] || !DOMAIN_COLORS.includes(hex)) return false;
  const recolor = C.hex !== hex, nm = cleanName(name);
  C.hex = hex; C.sign = sign;
  if (nm && nm !== C.short) { C.short = nm; try { C.full = titleFor(C); } catch (e) { C.full = `the Colony of ${nm}`; } }   // the name (it also names you in the cutscenes)
  if (recolor) for (let i = 0; i < N; i++) if (owner[i] && liveCountry(countryOf[i]) === C) paintTerr(i);
  flagKey = '';
  return true;
}
let flagKey = '';

function paintTerr(i) {
  landVer++;                                       // (every change of who holds a tile is repainted: see landVer)
  const o = i * 4, f = fillLayer.img.data, b = borderLayer.img.data;
  const x = i % W, y = (i / W) | 0;
  markDirty(fillLayer, x, y); markDirty(borderLayer, x, y);
  if (!owner[i]) {
    const a = aiOf[i];
    if (!a) { f[o + 3] = 0; b[o + 3] = 0; return; }
    const col = game.nations[a - 1].col;
    let edge = false;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny) || aiOf[idx(nx, ny)] !== a) { edge = true; break; }
    }
    f[o] = col[0]; f[o + 1] = col[1]; f[o + 2] = col[2]; f[o + 3] = 78;
    if (edge) { b[o] = col[0] * 0.75; b[o + 1] = col[1] * 0.75; b[o + 2] = col[2] * 0.75; b[o + 3] = 235; } else b[o + 3] = 0;
    return;
  }
  let border = false;
  for (const [dx, dy] of DIRS4) {
    const nx = x + dx, ny = y + dy;
    if (!inb(nx, ny) || !owner[idx(nx, ny)]) { border = true; break; }
  }
  const DC = domainRGB(countryOf[i]), fc = DC.fill, bc = DC.border;
  f[o] = fc[0]; f[o + 1] = fc[1]; f[o + 2] = fc[2]; f[o + 3] = fc[3];
  if (border) { b[o] = bc[0]; b[o + 1] = bc[1]; b[o + 2] = bc[2]; b[o + 3] = bc[3]; } else b[o + 3] = 0;
}

let quietClaim = 0;                                // > 0 while land is handed over peacefully (claim then starts no war)
function claim(i, cid, conquer = false) {
  if (owner[i] || !isLand(i) || (KRW && KRW[i])) return false;   // (the swarm's land: win it back from the swarm first)
  const x = i % W, y = (i / W) | 0;
  if (aiOf[i]) {
    if (!conquer) return false;
    const n = game.nations[aiOf[i] - 1];
    n.lastBy = 'P';
    if (building[i] === BLD_CODE.settlement && liveCountry(cid)) lootNation(buildingAt(i), n, liveCountry(cid));   // their stores in it are yours
    n.tiles--; n.sx -= x; n.sy -= y;
    if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; }
    aiOf[i] = 0;                                   // their buildings on this tile are now yours
    if (!quietClaim) provoke(n);                   // taken by force: war (land handed over in a deal or a surrender is not)
    game.bldDirty = true;
  }
  owner[i] = 1;
  countryOf[i] = cid;
  game.landDirty = true;                           // the settlement in reach of this tile now holds more
  game.ownedCount++;
  frontier.delete(i);
  paintTerr(i);
  addTileStats(game.countries[cid], i);
  if (depositOf[i] >= 0 || building[i]) game.bldDirty = true;   // a deposit's collector may now cover more tiles
  const me = liveCountry(cid);
  for (const [dx, dy] of DIRS4) {
    const nx = x + dx, ny = y + dy;
    if (!inb(nx, ny)) continue;
    const n = idx(nx, ny);
    if (owner[n]) { paintTerr(n); if (liveCountry(countryOf[n]) !== me) game.netDirty = true; }   // touching another country: merge
    else { if (aiOf[n]) { paintTerr(n); const foe = game.nations[aiOf[n] - 1]; if (foe.warFront) foe.warFront.add(i); } if (isLand(n)) frontier.add(n); }
  }
  return true;
}

const tileCost = i => CFG.tileCost[BIOME_KEY[biome[i]]];
// per-country tile stats, kept up to date one tile at a time
function resetTileStats(c) {
  c.tiles = 0; c.sx = 0; c.sy = 0; c.box = [Infinity, Infinity, -Infinity, -Infinity];
  c.geo = { coast: 0, mtn: 0, desert: 0, port: 0 };
}
function addTileStats(c, i) {
  const x = i % W, y = (i / W) | 0, b = c.box;
  c.tiles++; c.sx += x; c.sy += y; c.lx = c.sx / c.tiles + 0.5; c.ly = c.sy / c.tiles + 0.5;
  if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
  if (biome[i] === MOUNTAIN) c.geo.mtn++; else if (biome[i] === DESERT) c.geo.desert++;
  if (isCoastal(i)) c.geo.coast++;
}

// ======================================================================
// ======================================================================
// countries: every separate piece of your territory is a country with its own
// name, people and resources. Links move people and cargo between them; when two
// of your countries' borders touch, they merge into one.
// ======================================================================
let comp = new Int32Array(N).fill(-1);        // territory piece id per owned tile
let countryOf = new Int16Array(N).fill(-1);   // which of your countries owns each tile
function countryName(id) {
  const r = mulberry32(Math.floor(hash2(SEED, id + 1, 4242) * 4294967296));
  const short = makeName(r);
  return { short, full: `the Colony of ${short}` };
}
// A country's title grows with its housing (people capacity) and fits its land:
// the Colony of X -> X Harbor / X Hold / X Oasis / X Town -> the Republic of X -> the Federation of X -> the United States of X
const TITLE_TIERS = [
  { cap: 0 },
  { cap: 50, coast: ['{} Harbor', 'Port {}'], mtn: ['{} Hold', '{} Peaks'], desert: ['{} Oasis', '{} Sands'], land: ['{} Town', '{} Crossing', '{} Vale'] },
  { cap: 200, forms: ['the Free State of {}', 'the Republic of {}', 'the Kingdom of {}', 'the Duchy of {}'], coast: ['the Maritime Republic of {}'] },
  { cap: 1000, forms: ['the Federation of {}', 'the {} Commonwealth', 'the Dominion of {}', 'the Union of {}'] },
  { cap: 5000, forms: ['the United States of {}', 'the {} Empire', 'the Grand Union of {}'] },
];
function titleFor(c) {
  const T = TITLE_TIERS[c.tier], n = Math.max(1, c.tiles), g = c.geo;
  if (c.tier === 0) return `the Colony of ${c.short}`;
  const env = g.port || g.coast / n > 0.06 ? 'coast' : g.mtn / n > 0.4 ? 'mtn' : g.desert / n > 0.4 ? 'desert' : 'land';
  const opts = T.forms ? (env === 'coast' && T.coast ? [...T.forms, ...T.coast] : T.forms) : T[env];
  return opts[Math.floor(hash2(SEED, c.id * 7 + c.tier, 5151) * opts.length)].replace('{}', c.short);
}
function retitle(c, quiet) {
  const full = c.capBase + c.pw.capPow;                // housing with full power
  let tier = c.tier;
  while (tier + 1 < TITLE_TIERS.length && full >= TITLE_TIERS[tier + 1].cap) tier++;
  const grew = tier > c.tier;
  c.tier = tier;                                       // a title never shrinks back
  const old = c.full;
  c.full = titleFor(c);
  if (grew && !quiet && old !== c.full) {
    toast(`${old} is now ${c.full}!`);
    floatText(c.lx, c.ly - 3, `Now ${c.full}`, '#f2c14e');
  }
}
// ---------- AI nations (v1: static civilizations in their own colours) ----------
const NATION_COLORS = [[214, 64, 69], [156, 89, 209], [232, 140, 40], [38, 166, 154], [219, 90, 160], [150, 115, 70], [120, 170, 60], [200, 190, 60]];
const NATION_FORMS = ['the Empire of {}', 'the {} Horde', 'the Kingdom of {}', 'the {} Sultanate',
  'the Realm of {}', 'the {} Khanate', 'the Theocracy of {}', 'the {} Imperium'];
function nationName(k) {
  const r = mulberry32(Math.floor(hash2(SEED, k + 1, 9191) * 4294967296));
  const short = makeName(r);
  return { short, full: NATION_FORMS[(r() * NATION_FORMS.length) | 0].replace('{}', short) };
}
// every nation gets a personality (a play style, with its numbers nudged a little) and its own research
let persDeck = [];
function newMind(k, r) {
  const P = CFG.personalities;
  if (!persDeck.length) {                          // deal the personalities out like cards, so a map has a real mix
    persDeck = P.map((p, j) => j);
    for (let j = persDeck.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [persDeck[j], persDeck[q]] = [persDeck[q], persDeck[j]]; }
  }
  const base = P[persDeck.pop()], pers = { ...base };
  for (const key of ['aggression', 'military', 'raidEvery', 'raidShare', 'expand', 'research', 'defense']) pers[key] = base[key] * (0.8 + r() * 0.4);
  return { pers, R: new Set(['warrior']), rpts: r() * 30, rcur: null, units: 10 + Math.round(r() * 10), stock: { wood: 80, stone: 80, oil: 0, wheat: 100, uranium: 0, gold: 20 } };
}
function spawnNations() {
  const r = mulberry32(Math.floor(hash2(SEED, 77, 31) * 4294967296));
  const A = CFG.ai, centers = [{ x: spawn.x, y: spawn.y }];
  let tries = 0;
  while (game.nations.length < A.count && tries++ < 5000) {
    const x = (r() * W) | 0, y = (r() * H) | 0, c = idx(x, y);
    if ((biome[c] !== GRASS && biome[c] !== DESERT) || owner[c] || aiOf[c]) continue;
    if (centers.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < A.minDist ** 2)) continue;
    const rad = A.radius[0] + r() * (A.radius[1] - A.radius[0]), R = Math.ceil(rad), lm = landmass[c];
    const tiles = [];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy > rad * rad || !inb(x + dx, y + dy)) continue;
      const i = idx(x + dx, y + dy);
      if (isLand(i) && !owner[i] && !aiOf[i] && landmass[i] === lm) tiles.push(i);
    }
    if (tiles.length < 60) continue;
    const k = game.nations.length, col = NATION_COLORS[k % NATION_COLORS.length];
    game.nations.push({ id: k, ...nationName(k), col, hex: `rgb(${col.join(',')})`, people: 0, cap: 0, tiles: 0,
      lx: x + 0.5, ly: y + 0.5, alive: true, growth: 0, ...newMind(k, r) });
    for (const i of tiles) aiOf[i] = k + 1;
    // their settlements: one at the centre, more (spread as far apart as they'll go) in bigger nations
    const spots = tiles.filter(i => depositOf[i] < 0 && (biome[i] === GRASS || biome[i] === DESERT));
    const d2c = (i, px, py) => (i % W - px) ** 2 + (((i / W) | 0) - py) ** 2;
    const towns = [spots.reduce((a, b) => (d2c(a, x, y) <= d2c(b, x, y) ? a : b))];
    const want = clamp(Math.round(tiles.length / A.tilesPerSettlement), 1, 3);
    while (towns.length < want) {
      const far = i => Math.min(...towns.map(t => d2c(i, t % W, (t / W) | 0)));
      towns.push(spots.reduce((a, b) => (far(a) >= far(b) ? a : b)));
    }
    for (const i of towns) if (!building[i]) placeBuilding(i, 'settlement');
    const seen = new Set();
    for (const i of tiles) {
      const d = depositOf[i];
      if (d < 0 || seen.has(d) || building[i] || deposits[d].type === 'oil' || deposits[d].type === 'uranium') continue;
      seen.add(d);
      placeBuilding(i, deposits[d].type === 'forest' ? 'cabin' : 'camp');
    }
    centers.push({ x, y });
  }
  scanNationTiles();
  buildFronts();
  recomputeBuildings();
  for (const n of game.nations) n.people = Math.round(n.cap * (A.fill[0] + r() * (A.fill[1] - A.fill[0])));
  for (let i = 0; i < N; i++) if (aiOf[i]) paintTerr(i);
}
function scanNationTiles() {
  for (const n of game.nations) { n.tiles = 0; n.sx = 0; n.sy = 0; }
  for (let i = 0; i < N; i++) {
    if (!aiOf[i]) continue;
    const n = game.nations[aiOf[i] - 1];
    n.tiles++; n.sx += i % W; n.sy += (i / W) | 0;
  }
}
function recomputeNations() {
  if (WORLD) return;                               // the nations live at home
  for (const n of game.nations) n.cap = 0;
  for (const b of game.buildings) if (b.type === 'settlement' && aiOf[b.i]) game.nations[aiOf[b.i] - 1].cap += b.base || 0;
  for (const n of game.nations) n.ironCap = CFG.storage.iron.base + CFG.storage.iron.perCap * n.cap;
  for (const n of game.nations) {
    if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; }
    n.people = Math.min(n.people, n.cap);          // lost land or settlements: the people who lived there are gone
    if (n.alive && !n.tiles) { n.alive = false; n.people = 0; alWiped(n); if (n.lastBy === 'K') toast(`The Kraal ate ${n.full}.`); else if (n.lastBy === 'P') toast(`You conquered ${n.full}!`); else toast(`${n.full} has fallen.`); }
  }
}
const nationAt = i => (aiOf[i] ? game.nations[aiOf[i] - 1] : null);

// ---------- AI nations, v2: they claim land, found settlements, arm themselves and guard their borders ----------
let KRW = null;                                    // the Kraal Swarm's land on the world in hand (null: none)
const freeLand = i => isLand(i) && !owner[i] && !aiOf[i] && !(KRW && KRW[i]);
// each nation's front: the free land touching its border (entries are re-checked when used, so stale ones are harmless)
function buildFronts() {
  for (const n of game.nations) { n.front = new Set(); n.warFront = new Set(); }   // warFront: your tiles touching its border
  for (let i = 0; i < N; i++) {
    if (!aiOf[i]) continue;
    const x = i % W, y = (i / W) | 0, f = game.nations[aiOf[i] - 1].front;
    for (const [dx, dy] of DIRS4) {
      if (!inb(x + dx, y + dy)) continue;
      const nb = idx(x + dx, y + dy);
      if (freeLand(nb)) f.add(nb); else if (owner[nb]) game.nations[aiOf[i] - 1].warFront.add(nb);
    }
  }
}
function aiClaim(n, i) {
  const x = i % W, y = (i / W) | 0;
  aiOf[i] = n.id + 1; n.tiles++; n.sx += x; n.sy += y;
  n.front.delete(i);
  paintTerr(i);
  for (const [dx, dy] of DIRS4) {
    if (!inb(x + dx, y + dy)) continue;
    const nb = idx(x + dx, y + dy);
    if (aiOf[nb]) paintTerr(nb); else if (freeLand(nb)) n.front.add(nb); else if (owner[nb]) n.warFront.add(nb);
  }
  game.landDirty = true;
}
// what one of your tiles costs a nation, beyond the land itself: the more crowded your country, the harder it fights
// a nation takes one of your tiles: the land, and anything built on it, is now theirs
function aiTake(n, i) {
  const x = i % W, y = (i / W) | 0, c = countryAt(i);
  if (c) { game.lost.set(i, game.time); if (game.style) game.style.lost = (game.style.lost || 0) + 1; }   // yours until a moment ago: your troops may take it back
  if (c && building[i] === BLD_CODE.fort) game.lostForts.set(i, game.time);   // a fortress lost: worth fighting to get back
  if (NET[i] & 2) { const w = wallAtTile(i); if (w) damageWall(w, wallMax(w)); }   // over the wall: that stretch is breached
  if (c && building[i] === BLD_CODE.settlement) lootSettlement(buildingAt(i), c, n);   // and what was stored there
  loseSettlement(i);                               // a captured settlement's people are theirs now
  const lost = buildingAt(i);
  if (lost && underway(lost)) removeBuilding(i);   // a half-built site is simply lost
  else if (lost) { if (lost.site) lost.site = null; if (lost.units) { lost.units = 0; lost.incoming = 0; } }   // an upgrade in progress stops   // a captured garrison's troops are gone
  // Recounting every country means scanning the whole map, so only ask for it when this tile could have
  // been holding two parts of your land together (or was the country's last). Otherwise just subtract it.
  const own = (dx, dy) => inb(x + dx, y + dy) && owner[idx(x + dx, y + dy)] ? 1 : 0;
  const N4 = own(0, -1), E4 = own(1, 0), S4 = own(0, 1), W4 = own(-1, 0);
  let parts = N4 + E4 + S4 + W4;
  if (N4 && E4 && own(1, -1)) parts--;
  if (E4 && S4 && own(1, 1)) parts--;
  if (S4 && W4 && own(-1, 1)) parts--;
  if (W4 && N4 && own(-1, -1)) parts--;
  if (c) {
    c.tiles--; c.sx -= x; c.sy -= y;
    if (c.tiles) { c.lx = c.sx / c.tiles + 0.5; c.ly = c.sy / c.tiles + 0.5; }
    if (biome[i] === MOUNTAIN) c.geo.mtn--; else if (biome[i] === DESERT) c.geo.desert--;
    if (isCoastal(i)) c.geo.coast--;
  }
  if (!c || !c.tiles || parts > 1) game.netDirty = true;
  owner[i] = 0; countryOf[i] = -1; game.ownedCount--;
  aiOf[i] = n.id + 1; n.tiles++; n.sx += x; n.sy += y;
  n.warFront.delete(i);
  paintTerr(i);
  for (const [dx, dy] of DIRS4) {
    if (!inb(x + dx, y + dy)) continue;
    const nb = idx(x + dx, y + dy);
    if (owner[nb]) { paintTerr(nb); n.warFront.add(nb); frontier.add(i); }   // still next to your land: you can push back in
    else if (aiOf[nb]) paintTerr(nb);
    else if (freeLand(nb)) n.front.add(nb);
  }
  game.landDirty = game.bldDirty = true;           // your settlements here hold less now, or are theirs
}
// a clear tile of this nation's within `rad` of a point (or -1)
function aiSpot(n, px, py, rad, rnd = Math.random) {
  for (let k = 0; k < 40; k++) {
    const x = Math.round(px + (rnd() - 0.5) * 2 * rad), y = Math.round(py + (rnd() - 0.5) * 2 * rad);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (aiOf[i] === n.id + 1 && !building[i] && depositOf[i] < 0) return i;
  }
  return -1;
}
// attacking a nation (taking its land, shelling it) puts it at war with you: from then on its silos fire too
// ---------- game modes: how the other nations play ----------
// expand/research/think: how fast they grow; aggr: how readily they go to war (with you and each other); army: troops
// and defences they keep; talk: how much diplomacy they start; hate: how they feel about you; gang: how readily they
// band together against you; aiWars: wars between nations
const MODES = {
  peaceful: { name: 'Peaceful', desc: 'No wars at all, for anyone. The nations still race you for land, trade and tech.', expand: 1, research: 1, think: 1, aggr: 0, army: 0.6, talk: 1, hate: 0, gang: 0, aiWars: 0, war: false },
  easy:     { name: 'Easy', desc: 'Slow, mostly peaceful nations. They leave diplomacy to you, and seldom side against you in your wars.', expand: 0.55, research: 0.6, think: 0.5, aggr: 0.2, army: 0.7, talk: 0, hate: 0, gang: 0.3, aiWars: 0.5, war: true },
  normal:   { name: 'Normal', desc: 'Sensible nations that plan, trade and make some diplomacy of their own.', expand: 1, research: 1, think: 1, aggr: 1, army: 1, talk: 1, hate: 0, gang: 1, aiWars: 1, war: true },
  hard:     { name: 'Hard', desc: 'Sharp nations: they pick their moments, strike where you are weakest, deal shrewdly, and invest heavily in armies and fortresses.', expand: 1.2, research: 1.25, think: 1.4, aggr: 1.2, army: 1.5, talk: 1.5, hate: 0, gang: 1.3, aiWars: 1, war: true, smart: true },
  murder:   { name: 'Murder mode', desc: 'As sharp as Hard, but every nation dislikes you, they seldom fight each other, and they readily ally against you.', expand: 1.2, research: 1.25, think: 1.4, aggr: 1.6, army: 1.5, talk: 1, hate: 45, gang: 2.5, aiWars: 0.2, war: true, smart: true },
};
const MODE = () => MODES[game.gmode] || MODES.normal;
const modeName = () => MODE().name;
// a nation you've dealt with: on Easy, the nations only talk to those who talk to them
const engage = n => { if (n) n.engaged = true; };
function murderStart() { if (game.gmode === 'murder' && !game.murderSet) { game.murderSet = true; for (const n of game.nations) addOp('P', n.id, -30); } }
function setGameMode(m) {
  if (!MODES[m] || m === game.gmode) return;
  game.gmode = m;
  murderStart();
  if (!MODE().war) {                               // peace breaks out everywhere
    for (const n of game.nations) if (n.hostile) setWar('P', n.id, false);
    for (const A of game.nations) for (const B of game.nations) if (A.id < B.id && atWar(A.id, B.id)) setWar(A.id, B.id, false);
    game.raids = []; game.attacks = [];
  }
  toast(`Mode: ${MODES[m].name}. ${MODES[m].desc}`);
  updateCmdMenu && updateCmdMenu();
}
function modePicker(title, body, then) {
  showModal(`<div class="md-title">${title}</div><div class="md-body">${body}<div class="mode-list">${Object.entries(MODES).map(([k, M]) =>
    `<button class="mode-btn${k === (game.gmode || 'normal') ? ' sel' : ''}" data-mode="${k}"><b>${M.name}</b><span>${M.desc}</span></button>`).join('')}</div></div>`,
    [{ label: 'Cancel', act: () => {} }]);
  for (const el of document.querySelectorAll('#md-text [data-mode]')) el.addEventListener('click', () => { closeModal(); then(el.dataset.mode); });
}
function provoke(n) {
  if (!n || n.hostile || !n.alive) return;
  vsOnProvoke(n);                                  // a peace brokered by the Vel'Shari, broken
  if (!MODE().war) return;
  breakTreaty(n);                                  // a treaty you break: everyone hears of it
  n.hostile = true; warBegins(n);
  addOp('P', n.id, -35);
  if (game.started) toast(`${n.full} is now at war with you: its missile silos will fire on your buildings.`);
  callAllies(n.id, 'P');                           // its allies may come to its aid
}
// ======================================================================
// diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
// may be at war, and may share an alliance. Nations trade, ally, make peace and turn on each other by personality.
// ======================================================================
const opKey = (a, b) => (String(a) < String(b) ? `${a}|${b}` : `${b}|${a}`);
const getOp = (a, b) => game.dip.op[opKey(a, b)] ?? 0;
function addOp(a, b, d) { const k = opKey(a, b); game.dip.op[k] = clamp((game.dip.op[k] ?? 0) + d, -100, 100); }
const nameOf = id => (id === 'P' ? 'you' : game.nations[id].full);
const shortOf = id => (id === 'P' ? 'you' : game.nations[id].short);
// at war: you and a nation (its hostile flag), or two nations
function atWar(a, b) {
  if (a === 'P') return !!game.nations[b].hostile;
  if (b === 'P') return !!game.nations[a].hostile;
  return game.dip.wars.has(opKey(a, b));
}
// a missile or shell already in the air when peace was made lands, but doesn't start the war again
// after peace is made, a nation keeps it for a while before it may declare war on you again (2026-12-03: wars kept
// restarting within seconds of peace; AI's number: 5 minutes)
const PEACE_HOLD = 300;
const peaceHolds = n => !!n && n.peaceP != null && game.time >= n.peaceP && game.time - n.peaceP < PEACE_HOLD;
const firedBeforePeace = (m, who) => !!(m && who && who.peaceP != null && m.at != null && m.at <= who.peaceP);
// peace (or surrender): every attack on that nation is called off, on every world; troops at the front and troops
// still marching there turn round for their nearest fort
function callOff(n) {
  forWorlds(() => {
    const ids = new Set();
    for (const at of game.attacks) if (at.nation === n.id && !at.done && !at.defend) { at.done = true; at.calledOff = true; ids.add(at.id); }
    for (const at of game.attacks) if (at.nation === n.id && !at.done && at.defend) { at.done = true; at.calledOff = true; ids.add(at.id); }
    for (const a of game.armies) {
      if (a.purpose !== 'attack' || !ids.has(a.attack)) continue;
      const g = garrisons().sort((p, q) => tileDist(p.i, a.x, a.y) - tileDist(q.i, a.x, a.y))[0];
      const from = idx(clamp(Math.floor(a.x), 0, W - 1), clamp(Math.floor(a.y), 0, H - 1));
      const r = g && armyRoute(owner[from] ? from : nearestFrontierOwned(from), ...tileCenter(g.i), countryAt(g.i));
      if (r) Object.assign(a, { pts: r.pts, spd: r.spd, ride: r.ride, k: 0, f: 0, x: r.pts[0][0], y: r.pts[0][1], purpose: 'home', home: g.i, dest: g.i, attack: undefined });
      else { a.purpose = 'home'; a.attack = undefined; }   // no way back worked out: they join the nearest fort when they stop
    }
  });
}
function setWar(a, b, on) {
  if (on && !MODE().war) return;                   // peaceful: nobody goes to war
  if (a === 'P' || b === 'P') { const n = game.nations[a === 'P' ? b : a], was = n.hostile; n.hostile = on; if (on && !was) warBegins(n); if (!on) { game.raids = game.raids.filter(r => r.n !== n.id); if (was) { n.peaceP = game.time; callOff(n); forWorlds(() => wallsAfterWar(n)); } } return; }
  if (on) game.dip.wars.add(opKey(a, b)); else game.dip.wars.delete(opKey(a, b));
}
const allianceOf = id => game.alliances.find(al => al.members.includes(id)) || null;
const allied = (a, b) => { const al = allianceOf(a); return !!al && al.members.includes(b); };
const ALLIANCE_NAMES = ['Northern Pact', 'River Accord', 'Iron League', 'Sun Concord', 'Free Compact', 'Harbor Union', 'Mountain Covenant', 'Grand Entente'];
function makeAlliance(leader, other) {
  const al = { id: game.alliances.length ? Math.max(...game.alliances.map(a => a.id)) + 1 : 0, leader, members: [leader, other] };
  al.name = `the ${ALLIANCE_NAMES[al.id % ALLIANCE_NAMES.length]}`;
  game.alliances.push(al);
  for (const m of al.members) for (const o of al.members) if (m !== o && atWar(m, o)) setWar(m, o, false);
  return al;
}
function joinAlliance(al, id) {
  if (al.members.includes(id)) return;
  for (const m of al.members) { if (atWar(m, id)) setWar(m, id, false); addOp(m, id, 15); }
  al.members.push(id);
}
// leave (or, for its founder, disband) an alliance; members think less of whoever walks out
// add to what the game remembers about how you play (game.style: wars you declared, betrayals, missiles, nukes...)
function styleAdd(k, n) { const S = game.style || (game.style = { out: {}, hungry: 0, lost: 0 }); S[k] = (S[k] || 0) + n; }
function leaveAlliance(id, betray = false) {
  if (id === 'P' && betray) styleAdd('betray', 1);
  const al = allianceOf(id);
  if (!al) return;
  for (const m of al.members) if (m !== id) addOp(m, id, betray ? -60 : -20);
  if (betray) for (const n of game.nations) if (!al.members.includes(n.id)) addOp(n.id, id, -15);   // word gets around
  if (al.leader === id || al.members.length <= 2) game.alliances = game.alliances.filter(a => a !== al);
  else al.members = al.members.filter(m => m !== id);
}
// someone attacked `victim`: its allies may declare war on the attacker
function callAllies(victim, attacker) {
  const al = allianceOf(victim);
  if (!al) return;
  for (const m of al.members) {
    if (m === victim || m === attacker || atWar(m, attacker) || allied(m, attacker)) continue;
    if (attacker === 'P' && m !== 'P' && treaty('nonagg', m)) continue;   // bound by a treaty with you
    if (m === 'P') { notify(`🛡 ${nameOf(victim)} is under attack`, `${nameOf(attacker)[0].toUpperCase() + nameOf(attacker).slice(1)} attacked your ally. Declare war on them from the diplomacy menu if you want to help.`); continue; }
    const n = game.nations[m];
    if (Math.random() < (0.4 + getOp(m, victim) / 200 + (n.pers.aggression > 0.06 ? 0.2 : 0)) * (attacker === 'P' || victim === 'P' ? (attacker === 'P' ? MODE().gang : 1) : 1)) {
      setWar(m, attacker, true); addOp(m, attacker, -30);
      if (attacker === 'P') toast(`${n.full} joins its ally ${shortOf(victim)} and declares war on you!`);
      else if (victim === 'P') toast(`Your ally ${n.full} comes to your aid and declares war on ${shortOf(attacker)}.`);
    }
  }
}
// ---------- trade: what things are worth to a nation ----------
const PRICE = { wood: 1, stone: 1, iron: 2.5, oil: 4, wheat: 0.6, uranium: 12, gold: 6, silicon: 9, cobalt: 11, chips: 28, batteries: 24 };
// the land a settlement serves: tiles of its owner within its reach, nearer to it than to any other settlement of theirs
function settlementLand(b) {
  const side = sideOf(b.i), R = CFG.settlement.reach, bx = b.i % W, by = (b.i / W) | 0, others = game.buildings.filter(q => q !== b && q.type === 'settlement' && sideOf(q.i) === side);
  const out = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const x = bx + dx, y = by + dy;
    if (!inb(x, y) || dx * dx + dy * dy > R * R) continue;
    const t = idx(x, y);
    if (sideOf(t) !== side) continue;
    const d = dx * dx + dy * dy;
    if (others.some(q => (q.i % W - x) ** 2 + (((q.i / W) | 0) - y) ** 2 < d)) continue;
    out.push(t);
  }
  return out;
}
function settlementValue(b) { const land = settlementLand(b).length; return 60 + land * 2.5 + (owner[b.i] ? (countryAt(b.i) || {}).people || 0 : 0) * 0.1; }
function offerValue(side) {
  let v = 0;
  for (const r in side.res || {}) v += (side.res[r] || 0) * (PRICE[r] || 1);
  for (const t of side.towns || []) { const b = buildingAt(t); if (b) v += settlementValue(b); }
  return v;
}
// ---------- trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there ----------
// an end of a trade: one of your domains, or a nation; where its goods leave from or arrive at (a settlement near the other)
function tradeEnd(e, toward) {
  let best = -1, bd = Infinity;
  for (const b of game.buildings) {
    if (b.type !== 'settlement' || underway(b)) continue;
    if (e.side === 'P' ? countryAt(b.i) !== e.C : aiOf[b.i] !== e.side + 1) continue;
    const d = Math.hypot(b.i % W - toward[0], ((b.i / W) | 0) - toward[1]);
    if (d < bd) { bd = d; best = b.i; }
  }
  if (best >= 0) return best;
  const [x, y] = e.side === 'P' ? [e.C.lx, e.C.ly] : [game.nations[e.side].lx, game.nations[e.side].ly];
  return idx(Math.floor(x), Math.floor(y));
}
// the goods go the way the sender's own tech allows: porters, carts, horses, carriages or trucks over land (never across
// water), a boat of their era from coast to coast, a plane only once they can fly (and only for long hauls or the sea)
const techOf = side => (side === 'P' ? game.research.done : game.nations[side].R);
const tierSpeed = id => { for (const k of ['car', 'boat', 'plane']) { const t = FLEET[k].tiers.find(x => x.id === id); if (t) return t.speed; } return 4; };
function legOf(kind, spr, line, speed) { return { kind, spr, pts: line.pts, cum: line.cum, len: line.len, speed }; }
function straightLeg(ax, ay, bx, by) { const L = Math.hypot(bx - ax, by - ay); return { pts: [[ax, ay], [bx, by]], cum: [0, L], len: L }; }
function polyLeg(pts) { const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
const overland = (a, b, max = 40000) => tilePath(a, b, i => (wet(i) ? Infinity : NET[i] ? 0.5 : 1 / terrSpeed(i)), max);
// the land tile next to a coast (ocean) tile, on a given landmass
function shoreOf(ocean, g) {
  const x = ocean % W, y = (ocean / W) | 0;
  for (const [dx, dy] of DIRS8) { const nx = x + dx, ny = y + dy; if (inb(nx, ny) && isLand(idx(nx, ny)) && landGroup(idx(nx, ny)) === g) return idx(nx, ny); }
  return -1;
}
// the way goods go between two places, over land and sea together: walking (or driving) on land, sailing on the sea,
// with a stop to load the boat at each coast. Returns the tiles, or null. A boat is only boarded at a coast.
let TP_G = null, TP_FROM = null, TP_ST = null, tpStamp = 0, tradeCache = new Map();
function tradePath(a, b, seaCost = 0.6, board = 25, maxExp = 700000, blk = false) {
  if (!TP_G) { TP_G = new Float64Array(N); TP_FROM = new Int32Array(N); TP_ST = new Int32Array(N); }
  const st = ++tpStamp, bx = b % W, by = (b / W) | 0, hk = 1;   // a greedy lean toward the goal: quick, and near enough the best
  const heapI = [], heapF = [];
  const push = (i, f) => { let k = heapI.length; heapI.push(i); heapF.push(f); while (k > 0) { const p = (k - 1) >> 1; if (heapF[p] <= f) break; heapI[k] = heapI[p]; heapF[k] = heapF[p]; k = p; } heapI[k] = i; heapF[k] = f; };
  const pop = () => { const top = heapI[0], li = heapI.pop(), lf = heapF.pop(); if (heapI.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heapI.length) break; if (c + 1 < heapI.length && heapF[c + 1] < heapF[c]) c++; if (heapF[c] >= lf) break; heapI[k] = heapI[c]; heapF[k] = heapF[c]; k = c; } heapI[k] = li; heapF[k] = lf; } return top; };
  const sea = i => biome[i] === OCEAN && !bridgeAt[i], ok = i => (sea(i) || isLand(i) || bridgeAt[i]) && !(blk && WBLK[i] && i !== a && i !== b);   // goods porters don't go through your walls
  TP_ST[a] = st; TP_G[a] = 0; TP_FROM[a] = -1; push(a, 0);
  let exp = 0, found = false;
  while (heapI.length && exp++ < maxExp) {
    const i = pop();
    if (i === b) { found = true; break; }
    const x = i % W, y = (i / W) | 0, g = TP_G[i], si = sea(i);
    for (const [dx, dy, d] of D8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (!ok(n)) continue;
      const sn = sea(n);
      if (dx && dy && (sn !== sea(idx(x + dx, y)) || sn !== sea(idx(x, y + dy)))) continue;   // no slipping between land and sea at a corner
      const ng = g + d * (sn ? seaCost : 1 / terrSpeed(n)) + (sn !== si ? board : 0);
      if (TP_ST[n] === st && TP_G[n] <= ng) continue;
      TP_ST[n] = st; TP_G[n] = ng; TP_FROM[n] = i;
      push(n, ng + Math.hypot(nx - bx, ny - by) * hk);
    }
  }
  tradePath.exp = exp;
  if (!found) return null;
  const out = [];
  for (let p = b; p !== -1; p = TP_FROM[p]) out.push(p);
  return out.reverse();
}
// opt (all optional): a, b = start and end tiles; troops = how many soldiers ride along (they walk where carts would
// go); on = what happens when it arrives (troops into a garrison, or onto a rocket)
// a port of domain C on the landmass of tile t, nearest tile u (-1: none)
function portOn(C, t, u) {
  let best = -1, bd = Infinity;
  for (const b of game.buildings) {
    if (b.type !== 'port' || underway(b) || countryAt(b.i) !== C || !sameLand(b.i, t)) continue;
    const d = Math.hypot(b.i % W - u % W, ((b.i / W) | 0) - ((u / W) | 0));
    if (d < bd) { bd = d; best = b.i; }
  }
  return best;
}
const QUAY_WAIT = 3;                               // seconds goods sit on the quay between the porter and the boat
function shipGoods(from, to, res, opt = {}) {
  const cen = e => e.side === 'P' ? [e.C.lx, e.C.ly] : [game.nations[e.side].lx, game.nations[e.side].ly];
  let a = opt.a ?? tradeEnd(from, cen(to)), b = opt.b ?? tradeEnd(to, cen(from));
  // goods traded over the water go through your ports: your haulers carry them out to your port (and the boat leaves
  // from there), and what comes to you lands at your port, where your haulers take it on into stock
  if (!opt.troops && !opt.fromPort) {
    const R0 = techOf(from.side), flies = R0.has('flight');
    const ck0 = WORLD + ':' + a + '>' + b + ':' + game.bridges.length + ':w' + wallVer;
    if (!tradeCache.has(ck0)) { if (tradeCache.size > 60) tradeCache.clear(); tradeCache.set(ck0, tradePath(a, b, undefined, undefined, opt.maxExp, true)); }
    const P0 = tradeCache.get(ck0), wetWay = P0 && P0.some(t => biome[t] === OCEAN && !bridgeAt[t]);
    if (wetWay && !flies) {
      if (from.side === 'P' && opt.a == null) {
        const port = portOn(from.C, a, b);
        if (port >= 0 && hasCarOn(from.C, a)) {
          game.hubJobs.push({ c: from.C.id, at: a, res: { ...res }, then: { type: 'tradeOut', port, to: to.side === 'P' ? { side: 'P', c: to.C.id } : { side: to.side } }, car: null, since: game.time });
          return;
        }
      }
      if (to.side === 'P' && opt.b == null) {
        const port = portOn(to.C, b, a);
        if (port >= 0) { b = port; opt = { ...opt, on: { kind: 'yard', c: to.C.id, hub: port } }; }
      }
    }
  }
  const R = techOf(from.side), cart = opt.troops ? 'soldier' : roadTier(R), boat = boatTier(R), air = R.has('flight') ? (R.has('computing') ? 'cargojet' : R.has('rocketry') ? 'jet' : 'plane') : null;
  const [ax, ay] = tileCenter(a), [bx, by] = tileCenter(b);
  const smooth = P => {                           // straight stretches between corners, never over water
    const all = P.map(t => [t % W + 0.5, ((t / W) | 0) + 0.5]), key = [all[0]];
    for (let i = 0; i < all.length - 1;) { let j = Math.min(all.length - 1, i + 30); while (j > i + 1 && (gw ? crossesBlock : crossesWater)(all[i][0], all[i][1], all[j][0], all[j][1])) j--; key.push(all[j]); i = j; }
    return polyLeg(key);
  };
  const legs = [];
  const gw = !opt.troops && WBLK_ANY();             // goods (not troops) go round your walls
  const ck = WORLD + ':' + a + '>' + b + ':' + game.bridges.length + (gw ? ':w' + wallVer : '');   // the same two towns trade often: remember the way
  if (!tradeCache.has(ck)) { if (tradeCache.size > 60) tradeCache.clear(); tradeCache.set(ck, tradePath(a, b, undefined, undefined, opt.maxExp, gw)); }
  let P = tradeCache.get(ck);
  if (opt.landOnly) P = overland(a, b, 60000) || P;
  const runs = [];                                 // the path cut into stretches of land and of sea
  if (P) for (const t of P) { const sea = biome[t] === OCEAN && !bridgeAt[t]; if (!runs.length || runs[runs.length - 1].sea !== sea) runs.push({ sea, tiles: [] }); runs[runs.length - 1].tiles.push(t); }
  if (air && !opt.landOnly && (!P || P.length > 120 || runs.some(r => r.sea))) legs.push(legOf('air', air, straightLeg(ax, ay, bx, by), tierSpeed(air)));
  else if (P) for (let k = 0; k < runs.length; k++) {
    const r = runs[k];
    if (r.sea) {                                   // set down on the quay; the boat takes it across; set down on the far quay
      const T = [runs[k - 1] ? runs[k - 1].tiles.at(-1) : r.tiles[0], ...r.tiles, runs[k + 1] ? runs[k + 1].tiles[0] : r.tiles.at(-1)];
      const line = smoothLine(T, i => biome[i] === OCEAN || i === T[0] || i === T[T.length - 1]);
      const quay = p => ({ kind: 'quay', spr: null, pts: [p, p], cum: [0, 1], len: 1, speed: 1 / QUAY_WAIT });
      legs.push(quay(line.pts[0]));
      legs.push(legOf('sea', boat, line, tierSpeed(boat)));
      legs.push(quay(line.pts[line.pts.length - 1]));
    } else if (r.tiles.length > 1) legs.push(legOf('land', cart, smooth(r.tiles), tierSpeed(cart) * 0.9));
  }
  if (!legs.length) legs.push(legOf('sea', boat, straightLeg(ax, ay, bx, by), tierSpeed(boat)));   // no way at all: straight over, by boat
  if (opt.troops) for (const L of legs) if (L.kind === 'land') L.speed = Math.max(L.speed, unitStats().speed * 0.6);   // soldiers march (or ride their own trucks)
  game.shipments.push({ legs, li: 0, d: 0, res: { ...res }, w: WORLD, ...(opt.troops ? { troops: opt.troops } : {}), ...(opt.on ? { on: opt.on } : {}), to: to.side === 'P' ? { side: 'P', c: to.C.id } : { side: to.side } });
}
// ---------- moving troops between your territories ----------
// From a fort or base: how many, and to which territory (on any world). They go by road, rail, boat or plane as the
// way allows, through your other territories if need be; to another world, to a launch pad first, then by rocket to
// the destination's landing pad (both territories need a launch pad and a landing pad), then on to its garrison.
const garrisonsOf = (w, cid) => [...worldBuildings(w, 'fort'), ...worldBuildings(w, 'base')].filter(x => x.c === cid);
function transferTroops(from, n, toW, toC) {
  const b = buildingAt(from), A = countryAt(from);
  n = Math.floor(Math.min(n, b ? b.units || 0 : 0));
  if (!b || !A || n < 1) { toast('No troops to send.'); return false; }
  const D = worldCountry(toW, toC), G = garrisonsOf(toW, toC);
  if (!D || !D.alive || !G.length) { toast('That territory has no fortress or base to take them.'); return false; }
  const g = G.sort((p, q) => (q.b.units || 0) - (p.b.units || 0))[0].b;
  if (toW === WORLD) {
    if (D === A && g.i === from) { toast('They are already there.'); return false; }
    const on = { kind: 'troops', n, w: toW, c: toC, g: g.i };
    if (!sameLand(from, g.i) && !routesTo(D).get(A.id)) { toast(`${D.short} is across the water: link the two with ports (a sea route) first.`); return false; }
    b.units -= n;
    if (sameLand(from, g.i)) shipGoods({ side: 'P', C: A }, { side: 'P', C: D }, {}, { a: from, b: g.i, troops: n, on, landOnly: true });
    else troopLeg({ troops: n, on, dest: D.id, res: {} }, A, from);
    toast(`${n} troops set off from ${A.short} for ${D.short}${sameLand(from, g.i) ? '' : ', by way of the port'}.`);
    return true;
  }
  // another world: by rocket, between launch pads and landing pads
  const here = game.countries.filter(C => C.alive).map(C => ({ C, p: rocketPorts(WORLD, C.id) })).filter(x => x.p).sort((p, q) => (p.C === A ? -1 : 0) - (q.C === A ? -1 : 0))[0];
  const there = rocketPorts(toW, toC);
  if (!here || !there) { toast(`Troops cross between worlds only by rocket: ${!here ? `a territory on ${WORLDS[WORLD].name}` : ''}${!here && !there ? ' and ' : ''}${!there ? D.short : ''} need${!here && !there ? '' : 's'} a launch pad and a landing pad.`); return false; }
  b.units -= n;
  shipGoods({ side: 'P', C: A }, { side: 'P', C: here.C }, {}, { a: from, b: here.p.pad, troops: n, on: { kind: 'troops', n, w: toW, c: toC, g: g.i, rocket: { from: WORLD, pad: here.p.pad, lpad: there.lpad } } });
  toast(`${n} troops set off for the launch pad: then by rocket to ${D.short} on ${WORLDS[toW].name}.`);
  return true;
}
function arriveTroops(on, at) {
  if (on.rocket && on.rocket.from === WORLD) {    // at the launch pad: up they go
    const trip = Math.max(12, worldGap(WORLD, on.w) * 0.6);
    game.troopFlights.push({ n: on.n, from: WORLD, to: on.w, c: on.c, g: on.g, lpad: on.rocket.lpad, pad: on.rocket.pad, t: 0, T: trip });
    floatText(at[0], at[1] - 1, `${on.n} troops lift off for ${WORLDS[on.w].short}`, '#f2c14e');
    return;
  }
  let g = buildingAt(on.g);
  if (!g || !(['fort', 'base'].includes(g.type) || (g.type === 'settlement' && on.g === g.i)) || !owner[g.i] || underway(g)) {   // their garrison is gone: the nearest one of theirs
    const C = liveCountry(on.c) || nearestDomain(at[0], at[1]);
    g = garrisons().filter(q => countryAt(q.i) === C)[0] || garrisons()[0];
  }
  if (!g) return;
  g.units = (g.units || 0) + on.n;
  floatText(g.i % W + 0.5, ((g.i / W) | 0) - 1, `+${on.n} troops arrived`, '#7bd389');
}
function stepTroopFlights(dt) {
  for (const f of game.troopFlights) {
    f.t += dt;
    if (f.t < f.T) continue;
    f.done = true;
    if (f.porter) {                                // a hauler you called from another world
      if (worldGenerated(f.to)) onWorld(f.to, () => porterLands(f.porter, liveCountry(f.c) || game.countries.find(D => D.alive), f.lpad));
      notify(`🚀 Your hauler has landed on ${WORLDS[f.to].name}`, 'It makes its way from the landing pad to the settlement that asked for it.');
      continue;
    }
    const land = () => { const C = liveCountry(f.c); if (!C) return; const g = buildingAt(f.g); shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: f.lpad, b: g ? g.i : f.lpad, troops: f.n, on: { kind: 'troops', n: f.n, w: f.to, c: f.c, g: f.g } }); };
    if (worldGenerated(f.to)) onWorld(f.to, land);
    notify(`🚀 ${f.n} troops landed on ${WORLDS[f.to].name}`, 'They march from the landing pad to their garrison.');
  }
  if (game.troopFlights.some(f => f.done)) game.troopFlights = game.troopFlights.filter(f => !f.done);
}
function drawTroopFlights(z) {
  for (const f of game.troopFlights) {
    const pos = lead => { const u = clamp((f.t + lead) / f.T, 0, 1), e = u * u * (3 - 2 * u), a = f.from ? worldAnchor(f.from) : tileCenter(f.pad), b = f.to ? worldAnchor(f.to) : tileCenter(f.lpad);
      const x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * 60; return [x + dx / d * bow, y + dy / d * bow]; };
    const [x, y] = pos(0), [x2, y2] = pos(0.05);
    drawMovingRocket(x, y, x2, y2, z * 1.3, 'rocket');
    const [sx, sy] = toScreen(x, y); if (z >= 0.5 && !f.porter) badge(sx, sy - 18, f.n, { icon: unitStats().helm });
  }
}
// the transfer dialog: how many, then where (grouped by world), then confirm
function showTransfer(b) {
  const A = countryAt(b.i), have = Math.floor(b.units || 0);
  if (have < 1) return toast('No troops here to send.');
  let n = Math.max(1, Math.round(have / 2));
  const groups = WORLDS.map(P => P.id).filter(w => worldGenerated(w)).map(w => ({ w, doms: (w === WORLD ? game.countries : worldData[w] ? worldData[w].g.countries : []).filter(D => D.alive && garrisonsOf(w, D.id).length && !(w === WORLD && D === A && garrisonsOf(w, D.id).length < 2)) })).filter(g => g.doms.length);
  showModal(`<div class="md-title">Transfer troops from ${A.short}</div><div class="md-body">
    <div class="lbl">HOW MANY</div><div class="tt-n"><input id="tt-range" type="range" min="1" max="${have}" value="${n}"><b id="tt-val">${n}</b> of ${have}</div>
    <div class="lbl" style="margin-top:8px">TO WHICH TERRITORY</div>
    ${groups.length ? groups.map(g => `<div class="tt-world">${WORLDS[g.w].name}</div><div class="tt-list">${g.doms.map(D => `<button class="mode-btn small" data-w="${g.w}" data-c="${D.id}"><b>${D.short}</b><span>${garrisonsOf(g.w, D.id).reduce((a, x) => a + Math.floor(x.b.units || 0), 0)} troops there</span></button>`).join('')}</div>`).join('') : '<span class="d">None of your other territories has a fortress or base to take them.</span>'}
  </div>`, [{ label: 'Cancel', act: () => {} }]);
  const R = $('tt-range');
  R.oninput = () => { n = +R.value; $('tt-val').textContent = n; };
  for (const el of document.querySelectorAll('#md-text [data-w]')) el.onclick = () => {
    const w = +el.dataset.w, c = +el.dataset.c, D = worldCountry(w, c), far = w !== WORLD;
    setTimeout(() => showModal(`<div class="md-title">Send ${n} troops to ${D.short}?</div><div class="md-body">From ${A.short} to ${D.short}${far ? ` on ${WORLDS[w].name}` : ''}. They travel by road, rail, boat or plane as the way allows${far ? ', then by rocket from a launch pad to its landing pad' : ''}, and join its garrison when they arrive.</div>`,
      [{ label: 'Confirm', cls: 'go', act: () => transferTroops(b.i, n, w, c) }, { label: 'Cancel', act: () => {} }]), 0);
  };
}
function nearestCoast(t) {
  const x0 = t % W, y0 = (t / W) | 0;
  for (let r = 0; r < 40; r++) for (let dx = -r; dx <= r; dx++) for (const dy of r ? [-r, r] : [0]) for (const [x, y] of [[x0 + dx, y0 + dy], [x0 + dy, y0 + dx]]) {
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (biome[i] === OCEAN) return i;
  }
  return -1;
}
function stepShipments(dt) {
  for (const S of game.shipments) {
    if (!S.legs) { S.done = true; continue; }
    const L = S.legs[S.li];
    if (L.kind === 'land' && game.bridges.length && (S.w || 0) === WORLD) {   // a bridge ahead: troops first, the rest take turns
      const [x0, y0] = shipmentPos(S), d0 = S.d; S.d = Math.min(L.len, S.d + 1); const [x1, y1] = shipmentPos(S); S.d = d0;
      if (!bridgeGate(shipKind(S), x0, y0, x1, y1)) continue;
    }
    S.d += L.speed * dt;
    if (S.d < L.len) continue;
    if (S.li < S.legs.length - 1) { S.li++; S.d = 0; continue; }
    S.done = true;
    const arrive = () => {
      if (S.on && S.on.kind === 'yard') { const C = liveCountry(S.on.c); if (C) toYard(C, buildingAt(S.on.hub) ? S.on.hub : -1, S.res, { type: 'stock' }); return; }
      if (S.on && S.on.kind === 'quayTroops') return troopsAtQuay(S.on);
      if (S.on && S.on.kind === 'troopsLanded') { const C = liveCountry(S.on.c); if (C) troopLeg(S.on.q, C, S.on.hub); else arriveTroops(S.on.q.on, L.pts[L.pts.length - 1]); return; }
      if (S.on) return arriveTroops(S.on, L.pts[L.pts.length - 1]);
      if (S.to.side === 'P') { const C = liveCountry(S.to.c) || nearestDomain(...L.pts[L.pts.length - 1]); if (C) storeIn(C, S.res); }
      else { const n = game.nations[S.to.side]; if (n) for (const r in S.res) { if (r === 'iron') n.iron = (n.iron || 0) + S.res[r]; else n.stock[r] = (n.stock[r] || 0) + S.res[r]; } }
    };
    if (S.w && S.w !== WORLD && worldGenerated(S.w)) onWorld(S.w, arrive); else arrive();
  }
  if (game.shipments.some(S => S.done)) game.shipments = game.shipments.filter(S => !S.done);
}
function shipmentPos(S) {
  const L = S.legs[S.li];
  let k = 1;
  while (k < L.cum.length - 1 && L.cum[k] < S.d) k++;
  const f = clamp((S.d - L.cum[k - 1]) / Math.max(1e-6, L.cum[k] - L.cum[k - 1]), 0, 1);
  const [x0, y0] = L.pts[k - 1], [x1, y1] = L.pts[k];
  return [lerp(x0, x1, f), lerp(y0, y1, f), Math.atan2(y1 - y0, x1 - x0)];
}
function drawShipments(z) {
  for (const S of game.shipments) {
    if (!S.legs || (S.w || 0) !== WORLD) continue;   // goods on another world's roads
    const L = S.legs[S.li], [x, y, ang] = shipmentPos(S), [sx, sy] = toScreen(x, y);
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    if (L.kind === 'quay') {                       // a pile of crates on the quay
      const s2 = clamp(z * 0.9, 8, 22);
      for (const [ox, oy] of [[-0.35, 0.1], [0.3, 0.12], [-0.02, -0.28]]) { ctx.fillStyle = '#a7743f'; ctx.fillRect(sx + ox * s2 - s2 * 0.22, sy + oy * s2 - s2 * 0.22, s2 * 0.44, s2 * 0.44); ctx.strokeStyle = '#5c3d1e'; ctx.lineWidth = 1; ctx.strokeRect(sx + ox * s2 - s2 * 0.22, sy + oy * s2 - s2 * 0.22, s2 * 0.44, s2 * 0.44); }
      if (z >= 2) { if (S.troops) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm }); else cargoBadge(sx, sy - Math.max(16, z * 1.4), S.res); }
      continue;
    }
    if (L.kind === 'amph') {                       // troops that turned their vehicles into boats: green, low in the water, slow
      const s2 = clamp(z * 1.3, 14, 36), spr = RAS[L.spr] || RAS.soldier;
      ctx.save(); ctx.translate(sx, sy); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-s2 * 0.35, s2 * 0.18, s2 * 0.45, s2 * 0.1, 0, 0, Math.PI * 2); ctx.fill();   // the wake
      if (spr) ctx.drawImage(spriteTint(spr[s2 * dpr > 44 ? 0 : 1], 'sepia(1) hue-rotate(55deg) saturate(3.2) brightness(0.85)'), -s2 / 2, -s2 * 0.6, s2, s2);
      ctx.restore();
      if (z >= 2) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm });
      continue;
    }
    if (L.kind === 'air') drawPlane({ t: S.d, grounded: false, kind: 'plane', tier: Math.max(0, FLEET.plane.tiers.findIndex(t => t.id === L.spr)) }, sx, sy, ang, z, { path: { length: L.len + 1 } });
    else {
      const s2 = L.kind === 'sea' ? Math.max(18, z * 1.6) : clamp(z * 1.15, 12, 34), spr = RAS[L.spr];
      ctx.save(); ctx.translate(sx, sy); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      if (spr) ctx.drawImage(spr[s2 * dpr > 44 ? 0 : 1], -s2 / 2, L.kind === 'sea' ? -s2 / 2 : -s2 * 0.6, s2, s2);
      ctx.restore();
    }
    if (z >= 2) { if (S.troops) badge(sx, sy - Math.max(16, z * 1.4), S.troops, { icon: unitStats().helm }); else cargoBadge(sx, sy - Math.max(16, z * 1.4), S.res); }
  }
}
// a settlement (and the land it serves) changes hands
function handOver(t, to, C = null) {
  const b = buildingAt(t);
  if (!b) return;
  const land = settlementLand(b);
  if (to === 'P') { const dom = C || nearestDomain(t % W, (t / W) | 0); quietClaim++; try { for (const i of land) claim(i, dom.id, true); } finally { quietClaim--; } }
  else for (const i of land) if (owner[i]) aiTake(to, i);
}
function nearestDomain(x, y) {
  let best = null, bd = Infinity;
  for (const c of game.countries) if (c.alive && c.tiles) { const d = Math.hypot(c.lx - x, c.ly - y); if (d < bd) { bd = d; best = c; } }
  return best || activeCountry();
}
// a nation asked for peace: it agrees if the war has cost it, it likes you well enough, or it's simply not a warlord
function aiPeaceScore(n) {
  const op = getOp('P', n.id), weary = (n.lost || 0) / Math.max(10, n.units + (n.lost || 0)), stronger = n.units * unitStats(n.R).power > yourStrength() * 1.5;
  return op / 100 + weary * 1.5 - (stronger ? 0.4 : 0) - (n.pers.id === 'warlord' ? 0.5 : 0) + (game.time - (n.warSince || 0) > 240 ? 0.3 : 0);
}
function aiPeace(n) {
  if (!n.hostile) return { accept: true, why: "You're not at war." };
  const op = getOp('P', n.id), stronger = n.units * unitStats(n.R).power > yourStrength() * 1.5;
  let score = aiPeaceScore(n);
  if (score > 0.15) { setWar('P', n.id, false); addOp('P', n.id, 10); n.lost = 0; return { accept: true, why: 'Peace it is.' }; }
  return { accept: false, why: stronger ? 'They think they are winning.' : 'They are not ready to forgive you yet.' };
}
// you asked a nation for an alliance (a new one led by you, or into yours, or into theirs)
function aiAlly(n, mode) {
  const op = getOp('P', n.id);
  if (n.hostile) return { accept: false, why: 'Make peace first.' };
  const mine = allianceOf('P'), theirs = allianceOf(n.id);
  const need = n.pers.id === 'warlord' ? 55 : n.pers.id === 'turtle' ? 25 : 35;
  const enemiesInCommon = game.nations.some(m => m !== n && m.hostile && atWar(n.id, m.id)) ? 20 : 0;
  if (op + enemiesInCommon < need) return { accept: false, why: `They don't trust you enough yet (opinion ${Math.round(op)}, they want ${need}). Trades and gifts help.` };
  if (mode === 'join') {
    if (!theirs) return { accept: false, why: 'They are not in an alliance.' };
    if (mine) return { accept: false, why: `Leave ${mine.name} first.` };
    joinAlliance(theirs, 'P'); return { accept: true, why: `You joined ${theirs.name}.` };
  }
  if (theirs && theirs !== mine) return { accept: false, why: `They are already in ${theirs.name}. Ask to join it instead.` };
  if (mine) { joinAlliance(mine, n.id); return { accept: true, why: `${n.short} joined ${mine.name}.` }; }
  const al = makeAlliance('P', n.id);
  return { accept: true, why: `You founded ${al.name} together.` };
}

// a nation's own research: it leans toward the kind of tech its personality likes
const aiCompBoost = n => 1 + (n.comp || 0) * 0.25;   // a nation's central computer (Hard and Murder): see the computer section
function aiResearch(n, dt) {
  stepNationUni(n, dt);
  if (n.rcur && UNI_GATE.has(n.rcur) && !n.uni) n.rcur = null;
  if (!n.rcur) n.rcur = pickTech(n.R, t => (t.tags.includes(n.pers.prefer) ? 0.6 : 0.2) + Math.random() * 0.15, !!n.uni);
  if (!n.rcur) return;
  // paced by the same things as yours: its people (scientists), its treasury of gold, its research pacts, its computers
  n.rpts += (n.people * CFG.research.perPerson * CFG.research.aiMult * n.pers.research * (treaty('research', n.id) ? 1.1 : 1) * aiCompBoost(n) * (n.uni ? 1 + (CFG.research.uni - 1) * n.uni : 1) * (n.R.has('printing') ? CFG.research.printing : 1) + goldBoost(((n.stock && n.stock.gold) || 0) / CFG.gold.perRate).research) * MODE().research * dt;
  const cost = techCost(n.R, n.rcur);
  if (n.rpts >= cost) {
    n.rpts -= cost; n.R.add(n.rcur);
    if (['gunpowder', 'firearms', 'armor', 'rocketry'].includes(n.rcur) && touchesYou(n)) toast(`${n.full} has discovered ${TECH[n.rcur].name}.`);
    n.rcur = null;
  }
}
// most troops a nation keeps under arms, and how fast it trains them
const aiUnitCap = n => (20 + n.cap * n.pers.military * 0.25) * techFactor(n.R) * MODE().army;
function aiTrain(n, dt) {
  const u = unitStats(n.R), cap = aiUnitCap(n);
  if (n.units >= cap || n.people < n.cap * 0.45) return;
  const k = Math.min(cap - n.units, 0.18 * techFactor(n.R) * dt * (0.5 + n.pers.military * 2) * Math.sqrt(MODE().army) * (n.comp ? 1.3 : 1));
  n.units += k; n.people -= k * u.type.people;
}
// your troops near a nation: all your garrisoned units, for an opportunist sizing you up
const yourStrength = () => totalUnits() * unitStats().power;
function aiThink(n) {
  if (!n.alive || !n.tiles) return;
  marksHere();                                     // another world's recount may have overwritten the shared served/worked marks
  const A = CFG.ai, P = n.pers, mine = game.buildings.filter(b => aiOf[b.i] === n.id + 1);
  const count = t => mine.reduce((a, b) => a + (b.type === t ? 1 : 0), 0);
  // 1) arm: weapons it has the tech for, more as it grows; a turtle builds defenses first
  const towns = mine.filter(b => b.type === 'settlement');
  const base = towns.length ? towns[(Math.random() * towns.length) | 0].i : idx(Math.floor(n.lx), Math.floor(n.ly));
  const has = t => n.R.has(CFG.buildings[t].tech);
  const wants = [];
  const arm = MODE().army;                         // hard nations invest more in armies and fortresses
  if (has('base') && count('base') < 1 + Math.floor(n.tiles / 2500 * arm)) wants.push('base');
  if (has('fort') && count('fort') < Math.min(3 * arm, Math.floor(n.tiles / 900 * P.defense * arm))) wants.push('fort');
  if (has('mortar') && count('mortar') < Math.min(A.maxMortars, 1 + Math.floor(n.tiles / A.tilesPerMortar))) wants.push('mortar');
  if (has('turret') && count('turret') < Math.min(A.maxTurrets * arm, Math.floor(n.tiles / A.tilesPerTurret * P.defense * arm))) wants.push('turret');
  if (has('airdef') && count('airdef') < Math.min(A.maxAirDefs, Math.floor(n.tiles / A.tilesPerAirDef * P.defense))) wants.push('airdef');
  if (has('silo') && count('silo') < Math.min(A.maxSilos, 1 + Math.floor(n.tiles / A.tilesPerSilo))) wants.push('silo');
  if (P.id === 'turtle') wants.sort((a, b) => (CFG.buildings[b].gun || CFG.buildings[b].defense || b === 'fort' ? 1 : 0) - (CFG.buildings[a].gun || CFG.buildings[a].defense || a === 'fort' ? 1 : 0));
  const want = wants[0];
  const price = want ? CFG.buildings[want].cost.iron || 0 : 0;      // nations only keep iron, so that's the part they pay
  if (want && (n.iron || 0) >= price) { const sp = aiSpot(n, base % W, (base / W) | 0, 6); if (sp >= 0) { placeBuilding(sp, want); n.iron -= price; game.bldDirty = true; } }
  // mine: a camp on iron in its land that no camp of theirs reaches yet, one per cluster, placed to reach the most of
  // it (a big cluster gets another only where a good part is still out of reach)
  const R = CFG.collectorReach, camps = byType('camp').filter(c => c.type === 'camp' && aiOf[c.i] === n.id + 1);
  const reached = t => camps.some(c => { const dx = c.i % W - t % W, dy = ((c.i / W) | 0) - ((t / W) | 0); return dx * dx + dy * dy <= R * R; });
  for (const d of deposits) {
    if (d.type !== 'iron' || !d.tiles.length || aiOf[d.tiles[0]] !== n.id + 1) continue;
    const theirs = d.tiles.filter(q => aiOf[q] === n.id + 1), U = theirs.filter(q => !reached(q));
    if (!U.length || (U.length < theirs.length && U.length < Math.max(AI_COLLECT.minNew, theirs.length * AI_COLLECT.minShare))) continue;
    let t = -1, bn = 0;
    for (const c of U) { if (building[c]) continue; let k = 0; for (const u of U) { const dx = u % W - c % W, dy = ((u / W) | 0) - ((c / W) | 0); if (dx * dx + dy * dy <= R * R) k++; } if (k > bn) { bn = k; t = c; } }
    if (t >= 0) { placeBuilding(t, 'camp'); game.bldDirty = true; break; }
  }
  // 2) settle: a new settlement where a good patch of its land has none in reach
  const front = [...n.front];
  for (let k = 0; k < 6 && front.length; k++) {
    const f = front[(Math.random() * front.length) | 0], x = f % W, y = (f / W) | 0;
    let c = -1;
    for (const [dx, dy] of DIRS4) { const nb = idx(x + dx * 3, y + dy * 3); if (inb(x + dx * 3, y + dy * 3) && aiOf[nb] === n.id + 1) c = nb; }
    if (c < 0 || isServed(c) || building[c] || depositOf[c] >= 0) continue;
    if (settlementGain(c).gain >= A.settleGain) { placeBuilding(c, 'settlement'); game.bldDirty = true; break; }
  }
  // 3) expand: spend people on the free land nearest its centre, like a slow, steady push
  if (n.people >= n.cap * (P.id === 'expander' ? 0.6 : A.expandAt) && n.tiles < A.maxTiles && front.length) {
    let budget = n.people * P.expand * MODE().expand, spent = 0;
    const border = !!treaty('border', n.id);
    const cands = [];
    for (let k = 0; k < 50; k++) {
      const f = front[(Math.random() * front.length) | 0];
      if (!freeLand(f)) { n.front.delete(f); continue; }
      if (border && nearYourLand(f)) continue;    // a border agreement: not toward your land
      cands.push({ f, d: Math.hypot(f % W - n.lx, ((f / W) | 0) - n.ly) + Math.random() * 5 });
    }
    n.stuck = cands.length ? 0 : (n.stuck || 0) + 1;
    cands.sort((a, b) => a.d - b.d);
    for (const c of cands) {
      const cost = tileCost(c.f);
      if (!freeLand(c.f) || cost > budget - spent) continue;
      spent += cost; aiClaim(n, c.f);
    }
    n.people -= spent;
  } else if (!front.length) n.stuck = (n.stuck || 0) + 1;
  // 4) war. Every personality has its own reasons: boxed in, plain aggression, a weak neighbour, a tech lead.
  const touching = touchesYou(n);
  const M = MODE();
  if (!n.hostile && touching && !treaty('nonagg', n.id) && M.war && M.aggr > 0 && !peaceHolds(n)) {
    let why = null;
    // a sharp nation picks its moment: you're already fighting someone else
    const busy = M.smart && game.nations.some(m => m !== n && m.alive && m.hostile) ? 1.8 : 1;
    if ((n.stuck || 0) >= A.boxedThinks / Math.min(1, M.aggr + 0.3)) why = 'has run out of room and declared war on you!';
    else if (Math.random() < P.aggression * 0.5 * M.aggr * busy * (getOp('P', n.id) > 40 ? 0.1 : getOp('P', n.id) > 10 ? 0.4 : getOp('P', n.id) < -40 ? 1.6 : 1)) why = P.id === 'raider' ? 'is raiding your border!' : busy > 1 ? 'sees you busy elsewhere and has declared war on you!' : 'has turned on you: its troops are massing at your border.';
    else if ((P.strikesWeak || M.smart) && M.aggr >= 1 && n.units * unitStats(n.R).power > yourStrength() * (M.smart ? 1.3 : 1.6) + 10 && Math.random() < 0.15) why = 'smells weakness and has declared war on you!';
    else if (P.id === 'scholar' && n.R.size >= game.research.done.size + 3 && Math.random() < 0.1) why = 'is sure its science gives it the edge, and has declared war!';
    if (why && winterWar(n)) why = null;           // winter has set in at their border: they wait for spring
    if (why) { setWar('P', n.id, true); n.warSince = game.time; addOp('P', n.id, -25); toast(`${n.full} (${P.name}) ${why}`); callAllies('P', n.id); }
  }
  // at war: send a wave of troops into your land, aimed at your nearest settlement
  const ready = n.units >= Math.max(8, aiUnitCap(n) * 0.35);
  if (n.hostile && ready && !treaty('truce', n.id) && game.time - (n.lastRaid ?? -99) >= P.raidEvery / Math.max(0.3, Math.min(1.3, M.aggr)) &&
      !game.raids.some(r => r.n === n.id) && touching) {
    let tgt = n.warFront.values().next().value, bd = Infinity;
    for (const b of game.buildings) {
      if (!owner[b.i]) continue;
      // a sharp nation goes for your weakest spot: lightly defended, worth taking, not too far
      const d = tileDist(b.i, n.lx, n.ly) - (b.type === 'settlement' ? 15 : 0) + (M.smart ? DEFM[b.i] * 0.6 - (b.type === 'settlement' ? 10 : 0) : 0);
      if (d < bd) { bd = d; tgt = b.i; }
    }
    const budget = Math.floor(n.units * P.raidShare);
    if (budget >= 3) {
      n.units -= budget; n.lastRaid = game.time;
      game.raids.push({ n: n.id, budget, start: budget, work: 0, tx: tgt % W + 0.5, ty: ((tgt / W) | 0) + 0.5, lx: null, ly: null });
      toast(`${n.full} sends ${budget} ${unitStats(n.R).type.name} into your land! Your fortresses defend.`);
    }
  }
  // peace: a nation that has been beaten back and hasn't attacked in a long while may calm down
  if (n.hostile && !game.raids.some(r => r.n === n.id) && n.units < aiUnitCap(n) * 0.15 && game.time - (n.lastRaid ?? 0) > 180 && Math.random() < 0.02 && P.id !== 'warlord') {
    setWar('P', n.id, false); toast(`${n.full} has stopped fighting you, for now.`);
  }
}
// does this nation's border touch your land right now? (drops stale entries as it looks)
function touchesYou(n) {
  for (const f of n.warFront) {
    const x = f % W, y = (f / W) | 0;
    if (owner[f]) for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && aiOf[idx(x + dx, y + dy)] === n.id + 1) return true;
    n.warFront.delete(f);
  }
  return false;
}
// your troops defending a domain: they come out of its fortresses first, then its bases
function defenders(C) {
  return garrisons().filter(b => countryAt(b.i) === C && (b.units || 0) > 0).sort((p, q) => (p.type === 'fort' ? 0 : 1) - (q.type === 'fort' ? 0 : 1));
}
function takeDefenders(list, k) {
  for (const b of list) { const t = Math.min(b.units, k); b.units -= t; k -= t; if (k <= 0) break; }
}
// one wave of a nation's troops. It fights the troops in your domain's fortresses and bases, and takes the
// tiles of yours nearest its target as it wins. Your people defend their homes a little too.
function stepRaid(r, dt) {
  const n = game.nations[r.n], A = CFG.ai, M = CFG.military;
  if (!n.alive) { r.done = true; return; }
  const cands = [];
  for (const f of n.warFront) {
    const x = f % W, y = (f / W) | 0;
    let touching = false;
    if (owner[f]) for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && aiOf[idx(x + dx, y + dy)] === n.id + 1) touching = true;
    if (!touching) { n.warFront.delete(f); continue; }
    cands.push({ f, C: countryAt(f), d: Math.hypot(x - r.tx, y - r.ty) + Math.random() * 3 });
  }
  cands.sort((a, b) => a.d - b.d);
  if (!cands.length) { r.done = true; return; }   // nothing of yours left to touch: the survivors go home (tick() gives them back, once)
  if (r.lx == null) { r.lx = cands[0].f % W + 0.5; r.ly = ((cands[0].f / W) | 0) + 0.5; }
  const C = cands[0].C, us = unitStats(), them = nationStats(n);
  if (C) r.dom = C.id;
  siegeWalls(r, dt);                               // a wall in the way gets battered
  // a fort right by the fighting shoots from its walls (the rest of your troops march out: see autoDefend)
  const def = garrisons().filter(b => (b.units || 0) > 0 && tileDist(b.i, r.lx, r.ly) <= CFG.walls.fortReach + 3), have = def.reduce((a, b) => a + b.units, 0);
  // troops that marched out to meet this wave hold up its advance while they fight it
  const field = game.attacks.filter(q => q.defend && q.nation === n.id && q.units >= 0.5 && Math.hypot(q.lx - r.lx, q.ly - r.ly) < 30).reduce((t, q) => t + q.units, 0);
  const eng = Math.min(r.budget, have, 25 + r.budget * 0.5);
  if (have >= 0.5) {                               // your garrison comes out to meet them
    const k = M.kill * dt * eng;
    const ourKill = Math.min(r.budget, k * us.atk * 1.15 * Math.max(1, defenseMult(cands[0].f) * 0.8) / them.hp);   // defenders fight harder from forts and walls
    const theirKill = Math.min(have, k * them.atk / us.hp);
    r.budget -= ourKill; takeDefenders(def, theirKill);
    r.killed = (r.killed || 0) + ourKill; r.lost = (r.lost || 0) + theirKill;
  }
  const odds = r.budget / (r.budget + (have >= 0.5 ? eng * 1.15 : 0) + field * 1.5 + 1e-6);
  r.work += (1.5 + 1.2 * Math.sqrt(Math.max(0, r.budget))) * odds * A.raidSpeed * 2 * dt;
  for (const c of cands) {
    if (r.work < 1 || r.budget < 0.5) break;
    const w = tileCost(c.f) / CFG.tileCost.grass * defenseMult(c.f);   // forts and walls make your land harder to take
    if (w > r.work) break;
    r.work -= w;
    const militia = c.C ? 0.15 * c.C.people / Math.max(1, c.C.tiles) : 0;    // your people fight for their homes
    r.budget -= militia / them.hp;
    if (c.C) c.C.people = Math.max(0, c.C.people - militia * A.killShare);
    aiTake(n, c.f);
    r.lx = c.f % W + 0.5; r.ly = ((c.f / W) | 0) + 0.5;
  }
  if (r.budget < 0.5) {
    r.done = true; r.budget = 0;
    toast(`${n.full}'s attack was beaten back: ${Math.round(r.killed || 0)} of theirs fell, you lost ${Math.round(r.lost || 0)}.`);
  }
}
// their weapons: mortars shoot at anything of yours in range; silos join in once the nation is at war with you
function aiFire() {
  const A = CFG.ai;
  let yours = null;
  for (const b of game.buildings) {
    const k = aiOf[b.i], def = CFG.buildings[b.type];
    if (!k || !def.weapon || (b.ready || 0) > game.time) continue;
    const n = game.nations[k - 1], Wp = CFG.weapons[def.weapon];
    if (!n.alive || !n.hostile || treaty('truce', n.id)) continue;
    if ((n.iron || 0) < (Wp.cost.iron || 0)) continue;              // can't afford the shot: same price as yours
    const bx = b.i % W + 0.5, by = ((b.i / W) | 0) + 0.5;
    let tgt = null, bd = def.weapon === 'shell' ? shellRange(b) : Wp.range;   // better guns reach further
    for (const e of game.expeditions) { const d = Math.hypot(e.x - bx, e.y - by); if (!e.done && d < bd) { bd = d; tgt = [e.x, e.y]; } }
    if (!tgt) {
      yours = yours || game.buildings.filter(q => owner[q.i]);
      for (const q of yours) { const d = tileDist(q.i, bx, by); if (d < bd && !isRuin(q)) { bd = d; tgt = tileCenter(q.i); } }
    }
    if (!tgt) continue;
    launchShot(b, tgt[0], tgt[1], def.weapon, n);
    n.iron -= Wp.cost.iron || 0;
    b.rd = Wp.reload * A.reloadMult[def.weapon]; b.ready = game.time + b.rd;
    if (!n.warned) { n.warned = true; toast(`${n.full} is firing on you! Keep out of range of its mortars, or knock them out.`); }
  }
}
// extra people it costs to take one tile of a nation's land: the more crowded they are, the harder they fight
const defenseAt = i => {
  const n = nationAt(i);
  return n ? Math.round(n.units || 0) : 0;
};

const depBox = () => ({ forest: 0, stone: 0, iron: 0, gold: 0, oil: 0, wheat: 0, uranium: 0, silicon: 0, cobalt: 0 });
const resBox = () => ({ wood: 0, stone: 0, iron: 0, oil: 0, wheat: 0, uranium: 0, gold: 0, silicon: 0, cobalt: 0, chips: 0, batteries: 0 });
const newPower = () => ({ compMW: 0, burners: 0, solar: 0, receivers: 0, oilplants: 0, reactors: 0, need: 0, capPow: 0, workers: 0, fields: 0,
  rigDep: depBox(), colDep: depBox() });
// people not working a collector: only they can be sent on pushes and expeditions
const freePeople = c => Math.max(0, c.people - c.pw.workers);
function newCountry({ people = 0, res = {} } = {}) {
  const id = game.countries.length;
  const c = { id, ...countryName(id + WORLD * 41), people, cap: 0, growth: 0, tier: 0, geo: { coast: 0, mtn: 0, desert: 0, port: 0 }, sx: 0, sy: 0,
    box: [Infinity, Infinity, -Infinity, -Infinity],
    res: { ...resBox(), ...res }, rates: resBox(), prod: resBox(),
    ownedDep: depBox(), tiles: 0, lx: 0, ly: 0, alive: true, mergedInto: -1,
    capBase: 0, capPow: 0, sat: 1, pw: newPower(), mw: { gen: 0, max: 0, need: 0, burn: 0 } };
  game.countries.push(c);
  return c;
}
function liveCountry(id) {                       // follows merges to the country that exists now
  let c = game.countries[id], hops = 0;
  while (c && !c.alive && c.mergedInto >= 0 && hops++ <= game.countries.length) c = game.countries[c.mergedInto];   // (never round in circles: a broken chain of merges would freeze the game)
  return c && c.alive ? c : null;
}
const countryAt = i => (owner[i] ? liveCountry(countryOf[i]) : null);
const activeCountry = () => liveCountry(game.active) || liveCountry(0) || game.countries.find(c => c.alive);

function mergeCountry(from, into) {
  into.people += from.people;
  for (const b of game.buildings) if (b.site && b.site.country === from.id) b.site.country = into.id;
  // its haulers, the goods waiting for them and its rockets belong to the merged territory now
  for (const v of game.cars) { if (v.country === from.id) v.country = into.id; if (v.call && (v.call.w || 0) === WORLD && v.call.c === from.id) v.call.c = into.id; }
  for (const H of game.hubJobs) if (H.c === from.id) H.c = into.id;
  for (const sh of game.shuttles || []) if ((sh.w || 0) === WORLD && sh.c === from.id) sh.c = into.id;
  for (const r in from.res) into.res[r] += from.res[r];
  from.alive = false; from.mergedInto = into.id; from.people = 0;
  if (game.active === from.id) game.active = into.id;
  toast(`${from.short} has merged into ${into.full}`);
}

function recomputeNetwork() {
  // 1) find the separate pieces of territory
  comp.fill(-1);
  let nc = 0;
  const stack = [];
  for (let s0 = 0; s0 < N; s0++) {
    if (!owner[s0] || comp[s0] >= 0) continue;
    comp[s0] = nc; stack.push(s0);
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy;
        if (!inb(nx, ny)) continue;
        const n = idx(nx, ny);
        if (owner[n] && comp[n] < 0) { comp[n] = nc; stack.push(n); }
      }
      if (bridgeEnd[i]) for (const n of bridgeEndsOf(i)) if (owner[n] && comp[n] < 0) { comp[n] = nc; stack.push(n); }   // over a bridge
    }
    nc++;
  }
  // 2) each piece is one country: whichever owns most of it. Countries that now share a piece merge.
  const tally = Array.from({ length: nc }, () => new Map());
  for (let i = 0; i < N; i++) {
    if (!owner[i]) continue;
    const c = liveCountry(countryOf[i]), k = c ? c.id : -1, m = tally[comp[i]];
    m.set(k, (m.get(k) || 0) + 1);
  }
  const pieceCountry = new Int32Array(nc);
  for (let pc = 0; pc < nc; pc++) {
    let best = -1, bestN = -1;
    for (const [k, n] of tally[pc]) if (k >= 0 && (n > bestN || (k === 0 && n === bestN))) { best = k; bestN = n; }
    if (best < 0) best = newCountry().id; else best = (liveCountry(best) || game.countries[best]).id;   // it may have merged a moment ago (a territory in two pieces)
    for (const [k] of tally[pc]) if (k >= 0 && k !== best && game.countries[k].alive) mergeCountry(game.countries[k], game.countries[best]);
    pieceCountry[pc] = best;
  }
  for (let pc = 0; pc < nc; pc++) { const live = liveCountry(pieceCountry[pc]); if (live) pieceCountry[pc] = live.id; }   // every piece is labelled with a territory that exists
  // 3) relabel tiles and recount every country
  for (const c of game.countries) resetTileStats(c);
  for (let i = 0; i < N; i++) {
    if (!owner[i]) continue;
    const c = game.countries[pieceCountry[comp[i]]];
    countryOf[i] = c.id;
    addTileStats(c, i);
  }
  landVer++;
  game.netDirty = false;
  if (game.started) for (const c of game.countries) {
    if (!c.alive || c.tiles) continue;               // every tile of it was taken
    c.alive = false; c.people = 0;
    toast(`${c.full} has fallen!`);
  }
  if (game.started && !game.over && WORLD === 0 && !game.countries.some(c => c.alive) && !worldsWithYou().length) {
    game.over = true; game.driving = null; game.aiming = false;
    $('toast').classList.add('show'); clearTimeout(toastTimer);
    $('toast').textContent = `Your last country has fallen. ${say('Press N', 'Tap New map in the Command menu')} to start a new map.`;
    if (!MP.role) setTimeout(() => showModal('<div class="md-title">Your last territory has fallen</div><div class="md-body">Your realm is gone. You can start a new map, or stay and watch what the other nations do with the world.</div>', [{ label: 'New map', cls: 'go', act: askNewGame }, { label: 'Keep watching', act: () => {} }]), 0);
  }
  recomputeBuildings();
}

// everything that depends on buildings (housing, power, workers, collectors, titles, nation housing).
// Only loops the buildings and deposits, so it's cheap enough to run whenever something changes.
