'use strict';
// Game Trial · js/38-explore.js · Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds.
// Part 38 of 44 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v94 (owner, 2026-12-06; the answers are in docs/decisions.md, "Exploring, the haze and discovery"). Near your land the
// map is clear; further out it blurs, then turns to haze. Explorers (people, used up as when expanding, far cheaper) clear
// a band along their way; over water they sail from a port. You meet a nation when your exploring (or your land) reaches
// its territory; a nation that finds you first may send couriers, which you can only answer. On other worlds the
// telescope shows grey, nameless territories (the Moon from a Telescope, Aries from a Radio telescope) and makes the haze
// thinner with each level; resources and owners stay hidden. Explore leaves the Command menu once a world is charted.
// Every number here is the AI's.

const FOG = {
  clear: 15,                                       // tiles round your land that are always clear (and so explored for good)
  blur: 40,                                        // from clear to this, the land blurs; beyond it, haze
  band: 8,                                         // explorers clear this far either side of their way
  end: 12,                                         // and this far round where they stop
  cost: { land: 0.1, desert: 0.12, mountain: 0.3, polar: 0.3, water: 0.4, seen: 0.02 },   // people a tile of the way (expanding grass costs 0.5 a tile)
  speed: 10, seaSpeed: 7,                          // tiles a second on foot, under sail
  auto: 0.98,                                      // at this share explored, the last scraps are charted for you
  sight: 45, grow: 1 / 12, sightMax: 255,          // a nation sees this far round its land, growing a tile every 12 s of game time
  scopeNeed: [0, 1, 2],                            // telescope level that shows (grey) territories on each world: home, the Moon, Aries
  scopeHaze: [1, 0.8, 0.6, 0.45, 0.3, 0],          // how thick another world's haze is at each telescope level (0: none)
};
const HAZE_RGB = [196, 205, 218];

// ---------- the explored map of one world (game.fog, kept per world) ----------
// { ex: Uint8Array (1 = explored), n (how many), all (fully charted), told, d (distance from your land, not saved), dv, cv }
function fogNew() { return { ex: new Uint8Array(N), n: 0, all: false, told: false, d: null, dv: -1, cv: 0 }; }
function fogOf() { return game.fog || (game.fog = fogNew()); }
// 1.60 (owner, 2026-12-12): "get rid of the fog feature on planet … and the whole civilization Discovery feature": no haze,
// no explorers, every nation known. The code stays, switched off here; the nations still find you as before (nationsSeek).
const fogOn = () => false;
const nationsSeek = () => !game.debug;            // a nation deals with you only once it has found you (knowsP)
const fogTotal = () => { if (!fogTotal.c) fogTotal.c = []; if (fogTotal.c[WORLD] == null) { let k = 0; for (let i = 0; i < N; i++) if (biome[i] !== VOID) k++; fogTotal.c[WORLD] = k; } return fogTotal.c[WORLD]; };
const fogShare = () => { const F = fogOf(); return F.all ? 1 : F.n / Math.max(1, fogTotal()); };
const explored = i => { const F = game.fog; return !fogOn() || !F || F.all || F.ex[i] === 1; };
// the nations you know (realm-wide) and whether a nation knows you (n.knowsP)
const knownList = () => game.known || (game.known = {});
function isKnown(n) { return !n || !fogOn() || !!knownList()[n.id]; }
function discover(n, quiet) {
  if (!n || knownList()[n.id]) return;
  knownList()[n.id] = 1;
  if (quiet || game.time < 3 || (LAB && !LAB.fog)) return;   // (a test lab with the map open: met without a notice each, v96)
  notify(`🔭 You have discovered ${n.full}`, `Your explorers have found the territory of ${n.full}${n.human ? ' (the other player)' : ` (${n.pers.name})`}. You can trade, talk and go to war with them now.`,
    [{ label: 'Open their panel', cls: 'go', act: () => openDiplomacy(n) }]);
}
// mark tiles explored (and meet whoever lives there)
function fogMark(i) {
  const F = fogOf();
  if (F.ex[i]) return;
  F.ex[i] = 1; F.n++; F.cv++;
  const a = aiOf[i];
  if (a && !owner[i]) discover(game.nations[a - 1]);
}
function fogReveal(cx, cy, r) {
  const F = fogOf();
  if (F.all) return;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r)), r2 = r * r;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) { const i = y * W + x; if (biome[i] !== VOID) fogMark(i); }
  fogCheckDone();
}
// the whole world charted: everything clear, a notice, and Explore leaves the Command menu here
function fogCheckDone() {
  const F = fogOf();
  if (F.all || F.n < FOG.auto * fogTotal()) return;
  F.all = true; F.cv++;
  const met = [];                                  // everyone still unmet on this world is met now: named in the one notice
  for (let i = 0; i < N; i++) { const n = aiOf[i] && !owner[i] && game.nations[aiOf[i] - 1]; if (n && !knownList()[n.id] && !met.includes(n)) { met.push(n); discover(n, true); } }
  if (!F.told) { F.told = true; fogCongrats(met); }
  if (game.cmd === 'explore') setCmd('expand');
  updateCmdMenu();
}
function fogCongrats(met = []) {
  const t = {
    0: ['🧭 Your home world is charted!', 'Congratulations! Every coast, mountain, desert and sea of your home world is on your maps. Nothing is hidden in the haze any more.'],
    1: ['🧭 The Moon is charted!', 'Congratulations! You have mapped the whole of the Moon, from crater to crater and pole to pole.'],
    2: ['🧭 Aries is charted!', 'Congratulations! Every canyon, dune and ice cap of Aries is on your maps.'],
  }[WORLD] || ['🧭 World charted!', `Congratulations! You have fully explored ${WORLDS[WORLD].name}.`];
  notify(t[0], t[1] + (met.length ? ` You have also met ${met.length === 1 ? met[0].full : `${met.length} more nations: ${met.map(n => n.short).join(', ')}`}.` : ''));
}
// how far every tile is from your land (as far as `cap`; 255 = further), worked out again when your land changes
function fogDist(cap) {
  const d = new Uint8Array(N).fill(255), q = new Int32Array(N * 2), ox = new Int16Array(N), oy = new Int16Array(N);
  let h = 0, t = 0;                                // (each tile remembers the nearest piece of your land: round distances, not diamonds)
  for (let i = 0; i < N; i++) if (owner[i]) { d[i] = 0; ox[i] = i % W; oy[i] = (i / W) | 0; q[t++] = i; }
  const go = (j, x, y, sx, sy) => {
    const nd = Math.round(Math.hypot(x - sx, y - sy));
    if (nd > cap || nd >= d[j]) return;
    d[j] = nd; ox[j] = sx; oy[j] = sy;
    if (t < q.length) q[t++] = j;
  };
  while (h < t) {
    const i = q[h++], x = i % W, y = (i / W) | 0, sx = ox[i], sy = oy[i];
    if (x > 0) go(i - 1, x - 1, y, sx, sy);
    if (x < W - 1) go(i + 1, x + 1, y, sx, sy);
    if (y > 0) go(i - W, x, y - 1, sx, sy);
    if (y < H - 1) go(i + W, x, y + 1, sx, sy);
  }
  return d;
}
// your land changed: what's near it is clear (and explored for good)
function fogNear() {
  const F = fogOf();
  if (F.all || !fogOn() || (F.dv === landVer && F.d)) return;   // (a charted world needs none of this)
  F.dv = landVer;
  F.d = fogDist(FOG.blur + 2);
  F.cv++;
  if (F.all) return;
  for (let i = 0; i < N; i++) if (F.d[i] <= FOG.clear && !F.ex[i] && biome[i] !== VOID) fogMark(i);
  fogCheckDone();
}
// the nations find you: each sees further round its land as time goes by (its own explorers and traders)
function fogNations() {
  if (LAB && !LAB.nations) return;                 // (the test lab: nations stay out of it unless it's about them, v96)
  if (game.nations.every(n => !n.alive || n.knowsP || n.human)) return;
  const d = fogDist(FOG.sightMax - 1), see = Math.min(FOG.sightMax - 1, FOG.sight + Math.max(0, game.time - (game.fogT0 || 0)) * FOG.grow);
  const near = new Map();
  for (let i = 0; i < N; i++) { const a = aiOf[i]; if (a && d[i] < 255) { const k = a - 1, v = near.get(k); if (v == null || d[i] < v) near.set(k, d[i]); } }
  for (const n of game.nations) if (n.alive && !n.knowsP && !n.human && near.has(n.id) && near.get(n.id) <= see) n.knowsP = true;
}
// a nation whose land now lies on ground you have explored is one you've met (its border grew into your sight)
function fogSeeNations() {
  if (LAB && !LAB.nations) return;
  if (!fogOn() || game.nations.every(n => !n.alive || knownList()[n.id])) return;
  forWorlds(() => {
    const F = game.fog;
    if (!F) return;
    for (let i = 0; i < N; i++) { const a = aiOf[i]; if (a && !owner[i] && (F.all || F.ex[i]) && !knownList()[a - 1]) discover(game.nations[a - 1]); }
  });
}
// every frame (from tickAll): explorers walk and sail; now and then the land near you, the nations' sight
let fogT = 0, fogNT = 0;
function fogTick(dt) {
  if (mpGuest() && !mpRival()) return;             // co-op: the host's game keeps the map; the friend's comes with each update
  if (game.fogT0 == null) game.fogT0 = game.time;
  for (const e of game.explorers || []) onWorld(e.w || 0, () => stepExplorer(e, dt));
  if (game.explorers && game.explorers.some(e => e.done)) game.explorers = game.explorers.filter(e => !e.done);
  if ((fogT += dt) >= 1) { fogT = 0; fogNear(); }
  if ((fogNT += dt) >= 5) { fogNT = 0; onWorld(0, fogNations); fogSeeNations(); }
}

// ---------- Explore: send a party at a spot in the haze ----------
const exploreCost = i => { const b = biome[i]; return b === OCEAN ? FOG.cost.water : b === MOUNTAIN ? FOG.cost.mountain : b === POLAR || b === ICE ? FOG.cost.polar : b === DESERT ? FOG.cost.desert : FOG.cost.land; };
// the way from (ax, ay) to (bx, by), one point per tile
function lineTiles(ax, ay, bx, by) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay))), out = [];
  for (let k = 0; k <= n; k++) { const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n); if (inb(x, y)) out.push(idx(x, y)); }
  return out;
}
// where a party would set out from, its way, its price, and whether it sails; or why it can't go
function explorePlan(tx, ty) {
  if (!inb(tx, ty) || biome[idx(tx, ty)] === VOID) return { why: 'That is beyond the edge of the world.' };
  const own = nearestCountryTo(tx, ty);
  if (!own || !own.country) return { why: 'You have no territory here to send explorers from.' };
  let sx = own.tile % W + 0.5, sy = ((own.tile / W) | 0) + 0.5, path = lineTiles(sx, sy, tx + 0.5, ty + 0.5), C = own.country, sea = false;
  if (path.some(i => biome[i] === OCEAN)) {        // across water: they sail from your port nearest the spot
    const port = byType('port').filter(b => b.type === 'port' && owner[b.i] && !underway(b)).sort((a, b) => Math.hypot(a.i % W - tx, ((a.i / W) | 0) - ty) - Math.hypot(b.i % W - tx, ((b.i / W) | 0) - ty))[0];
    if (!port) return { why: 'Exploring across water needs one of your ports (Build → Port): the explorers sail from there.' };
    sx = port.i % W + 0.5; sy = ((port.i / W) | 0) + 0.5; path = lineTiles(sx, sy, tx + 0.5, ty + 0.5); C = countryAt(port.i) || C; sea = true;
  }
  const F = fogOf();
  let cost = 0;
  for (const i of path) cost += F.ex[i] ? FOG.cost.seen : exploreCost(i);
  return { sx, sy, tx: tx + 0.5, ty: ty + 0.5, C, sea, people: Math.max(2, Math.ceil(cost)) };
}
function startExplore(tx, ty) {
  if (fogOf().all) return toast(`${WORLDS[WORLD].name} is already fully explored.`);
  const P = explorePlan(tx, ty);
  if (P.why) return toast(P.why);
  if (explored(idx(tx, ty)) && fogOf().d && fogOf().d[idx(tx, ty)] <= FOG.clear) return toast('That is already in plain sight: pick a spot in the haze.');
  const C = P.C;
  if (freePeople(C) < P.people) return toast(`${C.short} needs ${P.people} free people for that journey (it has ${Math.floor(freePeople(C))}).`);
  C.people -= P.people;
  (game.explorers || (game.explorers = [])).push({ id: (game.exploreSeq = (game.exploreSeq || 0) + 1), w: WORLD, x: P.sx, y: P.sy, fx: P.sx, fy: P.sy, tx: P.tx, ty: P.ty, n: P.people, sea: P.sea, c: C.id });
  toast(`${P.people} explorers set out from ${C.short}${P.sea ? ' by boat' : ''}.`);
  researchDid('explore');
}
function stepExplorer(e, dt) {
  const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
  const onSea = biome[tileAt(e.x, e.y)] === OCEAN, step = (onSea ? FOG.seaSpeed : FOG.speed) * dt;
  if (d <= step) { e.x = e.tx; e.y = e.ty; fogReveal(e.x, e.y, FOG.end); e.done = true; return; }
  e.x += dx / d * step; e.y += dy / d * step;
  e.left = (e.left || 0) + step;
  if (e.left >= 1) { e.left = 0; fogReveal(e.x, e.y, FOG.band); }
}
// the parties on the map: a walker (or a boat at sea) with how many they are
function drawExplorers(z) {
  for (const e of game.explorers || []) {
    if ((e.w || 0) !== WORLD) continue;
    const [sx, sy] = toScreen(e.x, e.y);
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    if (z >= 1.5) drawSprite(biome[tileAt(e.x, e.y)] === OCEAN ? 'sailboat' : 'porter', e.x, e.y, Math.max(z * 1.2, 14));
    pill(sx, sy - Math.max(16, z * 1.3), `🧭 ${e.n}`, { size: 11, fg: '#f2c14e', border: '#f2c14e' });
  }
}
// an expedition (by land or sea) clears what it passes (from stepExpedition)
function fogExpedition(e) { if (fogOn()) fogReveal(e.x, e.y, FOG.band); }

// ---------- the haze, drawn over the map ----------
// a soft picture at half the map's resolution: clear where explored; blurred land, then haze, further out; on other
// worlds thinner with a better telescope, territories grey and nameless when the telescope can make them out
const FOGC = { c: null, g: null, img: null, w: 0, key: '', blur: [] };
function fogBlurred() {                            // the land's colours, averaged over 8×8 tiles (resources and borders lost in it)
  if (FOGC.blur[WORLD]) return FOGC.blur[WORLD];
  const w = W >> 1, h = H >> 1, s = document.createElement('canvas'), t = document.createElement('canvas');
  s.width = W >> 3; s.height = H >> 3; t.width = w; t.height = h;
  const sg = s.getContext('2d'), tg = t.getContext('2d');
  sg.imageSmoothingEnabled = true; sg.drawImage(terrainCanvas, 0, 0, s.width, s.height);
  tg.imageSmoothingEnabled = true; tg.drawImage(s, 0, 0, w, h);
  return (FOGC.blur[WORLD] = tg.getImageData(0, 0, w, h).data);
}
function fogPicture() {
  const F = fogOf(), w = W >> 1, h = H >> 1, lvl = typeof scopeLevel === 'function' ? scopeLevel() : 0;
  const key = WORLD + ':' + F.cv + ':' + lvl + ':' + (F.dv === landVer ? 1 : 0);
  if (FOGC.c && FOGC.w === WORLD && (FOGC.key === key || performance.now() - FOGC.t < 300)) return FOGC.c;   // (redrawn at most ~3 times a second while explorers walk)
  if (!FOGC.c) { FOGC.c = document.createElement('canvas'); FOGC.c.width = w; FOGC.c.height = h; FOGC.g = FOGC.c.getContext('2d'); FOGC.img = FOGC.g.createImageData(w, h); }
  FOGC.key = key; FOGC.w = WORLD; FOGC.t = performance.now();
  const px = FOGC.img.data, bl = fogBlurred(), d = F.d, home = WORLD === 0;
  const thin = home ? 1 : FOG.scopeHaze[clamp(lvl, 0, 5)], greyOK = !home && lvl >= (FOG.scopeNeed[WORLD] || 9);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, i = (y * 2) * W + x * 2;
    if (biome[i] === VOID || F.ex[i] || F.ex[i + 1] || F.ex[i + W] || F.ex[i + W + 1]) { px[o + 3] = 0; continue; }
    const dd = d ? d[i] : 255, foreign = aiOf[i] && !owner[i];
    const k = clamp((dd - FOG.clear) / (FOG.blur - FOG.clear), 0, 1);      // 0 at the clear edge, 1 at the haze
    if (foreign && greyOK) { px[o] = 124; px[o + 1] = 128; px[o + 2] = 136; px[o + 3] = 238; continue; }   // a territory, seen from afar: grey, no name
    const hz = clamp((dd - (FOG.clear + FOG.blur) / 2) / ((FOG.blur - FOG.clear) / 2), 0, 1) * thin;
    let a = (0.45 + 0.55 * k) * thin;
    if (foreign || depositOf[i] >= 0) a = Math.max(a, home || thin > 0 ? 1 : 0.97);   // who lives there, and what lies there, stay hidden
    px[o] = bl[o] + (HAZE_RGB[0] - bl[o]) * hz; px[o + 1] = bl[o + 1] + (HAZE_RGB[1] - bl[o + 1]) * hz; px[o + 2] = bl[o + 2] + (HAZE_RGB[2] - bl[o + 2]) * hz;
    px[o + 3] = Math.round(255 * clamp(a, 0, 1));
  }
  FOGC.g.putImageData(FOGC.img, 0, 0);
  return FOGC.c;
}
function drawFog() {
  if (!fogOn() || fogOf().all) return;
  const c = fogPicture();
  const z = cam.zoom;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.translate(cw / 2, ch / 2); ctx.rotate(cam.rot);
  ctx.drawImage(c, -cam.x * z, -cam.y * z, W * z, H * z);
  ctx.restore();
}

// ---------- saving ----------
function fogSave() {
  const F = game.fog;
  if (!F) return null;
  if (F.all) return { all: 1, told: F.told ? 1 : 0 };
  const runs = []; let prev = F.ex[0], cnt = 0;
  for (let i = 0; i < N; i++) { if (F.ex[i] === prev) cnt++; else { runs.push(cnt); prev = F.ex[i]; cnt = 1; } }
  runs.push(cnt);
  return { r: runs, s: F.ex[0], told: F.told ? 1 : 0 };
}
// a save made before exploring existed: the worlds you were on are fully explored (owner), and every nation known
let FOG_LEGACY = false;
function fogLoad(s) {
  const F = fogNew();
  if (!s) { if (FOG_LEGACY && game.countries.some(c => c.alive)) { F.all = true; F.told = true; } return F; }
  if (s.all) { F.all = true; F.told = !!s.told; return F; }
  let v = s.s || 0, i = 0;
  for (const cnt of s.r || []) { if (v) { F.ex.fill(1, i, i + cnt); F.n += cnt; } i += cnt; v = v ? 0 : 1; }
  F.told = !!s.told;
  return F;
}
