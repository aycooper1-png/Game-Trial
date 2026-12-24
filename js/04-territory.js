'use strict';
// Game Trial · js/04-territory.js · Territory layers; your territories (split, merge, insignia, people, land, power, handing land over).
// Part 4 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  if (!L.dirty || !L.img) return;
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
  // (1.61.1) Save finds the territory again by its number on its world: in co-op an update from the host may have loaded
  // the game afresh while the window was open, and the old copy of the territory would be renamed for nobody (owner: the
  // second player's new name "did not rename for both")
  const id = C.id, w = WORLD;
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
      [{ label: 'Save', cls: 'go', act: () => onWorld(w, () => setInsignia(game.countries[id] || C, hex, sign, name)) }, { label: 'Cancel', act: () => {} }]);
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

// (1.58, owner 2026-12-11) a nation's outline says where it stands with you: green your allies, blue those you have a
// duty to protect (your protectorates and vassals, those whose independence you guarantee, defence-pact partners), red
// anyone at war with you or your allies. Others keep their own colour (the dumb nations a dark grey line).
const NMARK_RGB = [null, [60, 200, 90], [70, 140, 245], [230, 50, 50]];
function nationMark(n) {
  if (!n || !n.alive) return 0;
  const al = allianceOf('P');
  if (n.hostile || (al && al.members.some(m => m !== 'P' && m !== n.id && atWar(n.id, m)))) return 3;
  if (allied('P', n.id)) return 1;
  const pr = protOf(n.id);
  if ((pr && pr.r === 'P') || treaty('guarantee', n.id) || treaty('defense', n.id)) return 2;
  return 0;
}
// once a second, from the drawing: a nation whose outline changed is repainted on the world on screen
const NMARK = { at: 0, painted: [] };
function nationMarks() {
  const now = performance.now();
  if (now - NMARK.at < 1000 || !game.nations.length) return;
  NMARK.at = now;
  let changed = null;
  for (const n of game.nations) { const m = nationMark(n); n._mk = m; }
  const was = NMARK.painted[WORLD] || [];
  for (const n of game.nations) if ((was[n.id] || 0) !== n._mk) (changed || (changed = new Set())).add(n.id + 1);
  NMARK.painted[WORLD] = game.nations.map(n => n._mk);
  if (!changed || !fillLayer.img) return;
  const lv = landVer;
  for (let t = 0; t < N; t++) if (!owner[t] && changed.has(aiOf[t])) paintTerr(t);
  landVer = lv;                                    // (only the picture changed, not who holds the land)
}
function paintTerr(i) {
  landVer++;                                       // (every change of who holds a tile is repainted: see landVer)
  if (!fillLayer.img) return;                      // (1.57) this world's pictures are put away: they are painted whole when it is seen again
  const o = i * 4, f = fillLayer.img.data, b = borderLayer.img.data;
  const x = i % W, y = (i / W) | 0;
  markDirty(fillLayer, x, y); markDirty(borderLayer, x, y);
  if (!owner[i]) {
    const a = aiOf[i];
    if (!a) { f[o + 3] = 0; b[o + 3] = 0; return; }
    const nn = game.nations[a - 1], col = nn.col;
    let edge = false;
    for (const [dx, dy] of DIRS4) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny) || aiOf[idx(nx, ny)] !== a) { edge = true; break; }
    }
    f[o] = col[0]; f[o + 1] = col[1]; f[o + 2] = col[2]; f[o + 3] = 78;
    if (edge) {
      const mk = NMARK_RGB[nn._mk || 0], k = nn.dumb ? CFG.dumb.edge : 0.75;   // (1.58) ally / protected / enemy outline; a dark line round each dumb nation
      if (mk) { b[o] = mk[0]; b[o + 1] = mk[1]; b[o + 2] = mk[2]; } else { b[o] = col[0] * k; b[o + 1] = col[1] * k; b[o + 2] = col[2] * k; }
      b[o + 3] = 235;
    } else b[o + 3] = 0;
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
  if (WORLD > 2 && starLock(i)) return false;      // 2.0: this land needs a technology first (js/65)
  const x = i % W, y = (i / W) | 0;
  if (aiOf[i]) {
    if (!conquer) return false;
    const n = game.nations[aiOf[i] - 1];
    n.lastBy = 'P';
    if (building[i] === BLD_CODE.settlement && liveCountry(cid)) lootNation(buildingAt(i), n, liveCountry(cid));   // their stores in it are yours
    if (!WORLD) { n.tiles--; n.sx -= x; n.sy -= y; } else if (n.outposts && n.outposts[WORLD]) n.outposts[WORLD].tiles = Math.max(0, n.outposts[WORLD].tiles - 1);   // (2.0: an outpost's land is not counted with its home's)
    if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; }
    aiOf[i] = 0;                                   // their buildings on this tile are now yours
    if (!quietClaim) provoke(n);                   // taken by force: war (land handed over in a deal or a surrender is not)
    game.bldDirty = true;
  }
  if (conquer || !pocketAll) pocketNote(i);   // claiming neutral land can close a ring too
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

const tileCost = i => CFG.tileCost[BIOME_KEY[biome[i]]] * (SCAR ? craterClaim(i) : 1);   // (2026-12-17) a nuclear crater is far harder to claim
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
    toast(`${old} is now ${c.full}!`); typeof sfx === 'function' && sfx('title');
    floatText(c.lx, c.ly - 3, `Now ${c.full}`, '#f2c14e');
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
// extra people it costs to take one tile of a nation's land: the more crowded they are, the harder they fight
const defenseAt = i => {
  const n = nationAt(i);
  return n ? Math.round(n.units || 0) : 0;
};

const depBox = () => ({ forest: 0, stone: 0, iron: 0, gold: 0, oil: 0, wheat: 0, uranium: 0, silicon: 0, cobalt: 0 });
const resBox = () => ({ wood: 0, stone: 0, iron: 0, oil: 0, wheat: 0, uranium: 0, gold: 0, silicon: 0, cobalt: 0, chips: 0, batteries: 0, rfuel: 0, water: 0 });
const newPower = () => ({ compMW: 0, burners: 0, solar: 0, receivers: 0, geo: 0, oilplants: 0, reactors: 0, need: 0, capPow: 0, workers: 0, fields: 0,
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
    toast(`${c.full} has fallen!`); if (game.countries.some(d => d.alive)) typeof tip === 'function' && tip('fallen'); typeof musCue === 'function' && musCue('loss'); typeof evLog === 'function' && evLog('🏳', `${c.full} has fallen`, c.lx, c.ly);
  }
  if (game.started && !game.over && WORLD === 0 && !game.countries.some(c => c.alive) && !worldsWithYou().length) {
    game.over = true; game.driving = null; game.aiming = false;
    $('toast').classList.add('show'); clearTimeout(toastTimer);
    $('toast').textContent = `Your last country has fallen. ${say('Press N', 'Tap ☰ then New map')} to start a new map.`;
    const to = game.fellTo;                        // you surrendered it all (v93): the banner says to whom
    if (!MP.role || mpRival()) setTimeout(() => showModal(`<div class="md-title">🏳 Your realm has fallen</div><div class="md-body">${to ? `You surrendered everything to ${to}. ` : ''}Your last territory is gone: <b>you have lost</b>. You can start a new map, or stay and watch what the others do with the world.</div>`, [{ label: 'New map', cls: 'go', act: askNewGame }, { label: 'Keep watching', act: () => {} }]), 0);
  }
  recomputeBuildings();
}

// everything that depends on buildings (housing, power, workers, collectors, titles, nation housing).
// Only loops the buildings and deposits, so it's cheap enough to run whenever something changes.
