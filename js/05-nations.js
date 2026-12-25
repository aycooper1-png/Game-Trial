'use strict';
// Game Trial · js/05-nations.js · Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you.
// Part 5 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- AI nations (v1: static civilizations in their own colours) ----------
const NATION_COLORS = [[214, 64, 69], [156, 89, 209], [232, 140, 40], [38, 166, 154], [219, 90, 160], [150, 115, 70], [120, 170, 60], [200, 190, 60], [92, 108, 228], [64, 196, 230]];   // (two more for ten nations, v89)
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
    if (DUMB_NEW) { const far = tries < 2500 ? CFG.dumb.realFar : tries < 4000 ? CFG.dumb.realFar * 0.7 : 0; if ((spawn.x - x) ** 2 + (spawn.y - y) ** 2 < far * far) continue; }   // (1.58) further out: the dumb nations fill in nearer you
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
  if (DUMB_NEW) spawnDumb(centers);
  scanNationTiles();
  buildFronts();
  recomputeBuildings();
  for (const n of game.nations) n.people = Math.round(n.cap * (A.fill[0] + r() * (A.fill[1] - A.fill[0])));
  for (let i = 0; i < N; i++) if (aiOf[i]) paintTerr(i);
}
// ---------- (1.58, owner 2026-12-11) the dumb nations ----------
// "They do not think, negotiate or trade: they can only develop their own territory, and wage war. All of their
// territories are grey." Nations like the others (they settle, mine, arm, grow and fight by the same rules), marked
// n.dumb: they never talk, trade, ally or make deals, their research runs at 60%, and their wars start now and then and
// fizzle out by themselves (stepDumbWars). Placed nearer you than the real nations, so you meet them first.
const DUMB_FORMS = ['the {} Hordes', 'the {} Clans', 'the Wilds of {}', 'the {} Tribes', 'the {} Marauders', 'the {} Warbands'];
const isDumb = n => !!(n && n.dumb);
const talks = n => !!n && n.alive && !n.dumb;     // a nation you (and the other nations) can talk and trade with
function dumbMind(r) {
  const D = CFG.dumb;
  const pers = { id: 'dumb', name: 'Mindless', aggression: 0.08, military: 0.3, raidEvery: 20, raidShare: 0.4, expand: 0.12, research: D.research, defense: 1, prefer: 'mil' };
  return { pers, dumb: true, R: new Set(['warrior']), rpts: r() * 30, rcur: null, units: 20 + Math.round(r() * 15), stock: { wood: 80, stone: 80, oil: 0, wheat: 100, uranium: 0, gold: 0 } };
}
function spawnDumb(centers) {
  const D = CFG.dumb, r = mulberry32(Math.floor(hash2(SEED, 91, 4) * 4294967296)), rngWas = rng;
  rng = r;                                         // (its own random numbers: the rest of the map is made the same)
  try {
    const mine = [];
    for (let tries = 0; mine.length < D.count && tries < 6000; tries++) {
      const far = tries < 3000 ? D.nearYou[1] : DISK.R;
      const a = r() * Math.PI * 2, d = D.nearYou[0] + r() * (far - D.nearYou[0]);
      const x = Math.round(spawn.x + Math.cos(a) * d), y = Math.round(spawn.y + Math.sin(a) * d), c = idx(x, y);
      if (!inb(x, y) || (biome[c] !== GRASS && biome[c] !== DESERT) || owner[c] || aiOf[c]) continue;
      if (mine.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < D.apart ** 2) || centers.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < D.fromReal ** 2)) continue;
      const lm = landmass[c];
      const ok = i => isLand(i) && !owner[i] && !aiOf[i] && landmass[i] === lm && (i % W - spawn.x) ** 2 + (((i / W) | 0) - spawn.y) ** 2 >= D.keepClear ** 2;
      // the land nearest its centre, with a ragged edge (a random walk left holes in it, outlined on the map)
      const Rr = Math.ceil(Math.sqrt(D.tiles / Math.PI) * 1.9), cand = [];
      for (let dy = -Rr; dy <= Rr; dy++) for (let dx = -Rr; dx <= Rr; dx++) {
        if (dx * dx + dy * dy > Rr * Rr || !inb(x + dx, y + dy)) continue;
        const i = idx(x + dx, y + dy);
        if (ok(i)) cand.push([Math.hypot(dx, dy) + hash2(x + dx, y + dy, SEED + 17) * 7, i]);
      }
      cand.sort((p, q) => p[0] - q[0]);
      const tiles = cand.slice(0, D.tiles).map(c => c[1]);
      if (!tiles || tiles.length < D.minTiles) continue;
      const k = game.nations.length, nm = nationName(k + 101), short = nm.short;
      const n = { id: k, short, full: DUMB_FORMS[(r() * DUMB_FORMS.length) | 0].replace('{}', short), col: D.col.slice(), hex: `rgb(${D.col.join(',')})`, people: 0, cap: 0, tiles: 0,
        lx: x + 0.5, ly: y + 0.5, alive: true, growth: 0, ...dumbMind(r) };
      game.nations.push(n);
      for (const i of tiles) aiOf[i] = k + 1;
      const spots = tiles.filter(i => depositOf[i] < 0 && (biome[i] === GRASS || biome[i] === DESERT));
      if (!spots.length) continue;
      const d2c = (i, px, py) => (i % W - px) ** 2 + (((i / W) | 0) - py) ** 2;
      const towns = [spots.reduce((p, q) => (d2c(p, x, y) <= d2c(q, x, y) ? p : q))];
      const want = clamp(Math.round(tiles.length / D.tilesPerTown), D.towns[0], D.towns[1]);
      while (towns.length < want) {
        const farOf = i => Math.min(...towns.map(t => d2c(i, t % W, (t / W) | 0)));
        let bi = -1, bd = -1;
        for (let s = 0; s < 400; s++) { const i = spots[(r() * spots.length) | 0], f = farOf(i); if (f > bd) { bd = f; bi = i; } }
        towns.push(bi);
      }
      for (const i of towns) if (!building[i]) placeBuilding(i, 'settlement');
      const seen = new Set();
      for (const i of tiles) {
        const dp = depositOf[i];
        if (dp < 0 || seen.has(dp) || building[i] || deposits[dp].type === 'oil' || deposits[dp].type === 'uranium') continue;
        seen.add(dp);
        placeBuilding(i, deposits[dp].type === 'forest' ? 'cabin' : 'camp');
      }
      mine.push({ x, y });
    }
  } finally { rng = rngWas; }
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
    if (n.alive && !n.tiles) { if (n.lastBy === 'P' || n.hostile) typeof evLog === 'function' && evLog('💀', n.lastBy === 'P' ? `You conquered ${n.full}` : `${n.full} has fallen`, n.lx, n.ly); if (n.hostile && n.lastBy === 'P') realmWarEnd(n, true); n.alive = false; n.people = 0; alWiped(n); if (n.lastBy === 'K') toast(`The Kraal ate ${n.full}.`); else if (n.lastBy === 'P') toast(`You conquered ${n.full}!`); else toast(`${n.full} has fallen.`); }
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
  if (!pocketAll) pocketNote(i);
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
  pocketNote(i);                                   // (1.62)
  const x = i % W, y = (i / W) | 0, c = countryAt(i);
  if (c) { game.lost.set(i, game.time); if (game.style) game.style.lost = (game.style.lost || 0) + 1; }   // yours until a moment ago: your troops may take it back
  if (c && building[i] === BLD_CODE.fort) game.lostForts.set(i, game.time);   // a fortress lost: worth fighting to get back
  if (NET[i] & 2) { const w = wallAtTile(i); if (w) damageWall(w, wallMax(w)); }   // over the wall: that stretch is breached
  if (c && building[i] === BLD_CODE.settlement) { lootSettlement(buildingAt(i), c, n); typeof evLog === 'function' && evLog('🏚', `${n.full} took one of your towns`, x, y); }   // and what was stored there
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
// (1.66, owner 2026-12-15) learn / best: how much the nations use the lessons of real players' games (the saved games in
// tests/fixtures/, studied for strategy only, never tuned to: see LESSONS). learn = what every player did; best = what only
// the most successful games did (the biggest armies, the boldest attacks). Normal a little, Hard and Murder fully (owner);
// Easy and Peaceful as before. tileCap: how far past CFG.ai.maxTiles their free-land growth goes (AI's numbers).
const MODES = {
  peaceful: { name: 'Peaceful', desc: 'No nation ever starts a war. Only you can, and then it is a real one. The nations still race you for land, trade and tech.', expand: 1, research: 1, think: 1, aggr: 0, army: 0.6, talk: 1, hate: 0, gang: 0, aiWars: 0, war: false },
  easy:     { name: 'Easy', desc: 'Slow, mostly peaceful nations. They leave diplomacy to you, and seldom side against you in your wars.', expand: 0.55, research: 0.6, think: 0.5, aggr: 0.2, army: 0.7, talk: 0, hate: 0, gang: 0.3, aiWars: 0.5, war: true },
  normal:   { name: 'Normal', desc: 'Sensible nations that plan, trade and make some diplomacy of their own.', expand: 1, research: 1, think: 1, aggr: 1, army: 1, talk: 1, hate: 0, gang: 1, aiWars: 1, war: true, learn: 0.25, best: 0 },
  hard:     { name: 'Hard', desc: 'Sharp nations that learned from real players: they grab the richest land, fortify where the danger is, spend what they mine, and strike hard where you are weakest.', expand: 1.2, research: 1.25, think: 1.4, aggr: 1.2, army: 1.5, talk: 1.5, hate: 0, gang: 1.3, aiWars: 1, war: true, smart: true, learn: 1, best: 1, tileCap: 2 },
  murder:   { name: 'Murder mode', desc: 'As sharp as Hard, but every nation dislikes you, they seldom fight each other, and they readily ally against you.', expand: 1.2, research: 1.25, think: 1.4, aggr: 1.6, army: 1.5, talk: 1, hate: 45, gang: 2.5, aiWars: 0.2, war: true, smart: true, learn: 1, best: 1, tileCap: 2.5 },
};
// Presets keep their original balance. Custom games combine two independent axes.
const SKILLS=['Novice','Beginner','Normal','Advanced','Expert'];
const TEMPER=['Peaceful','Defensive','Balanced','Aggressive','Relentless'];
const AI_PAIRS={};
const AI_DEFAULTS={peaceful:'20',easy:'11',normal:'22',hard:'33',murder:'44'};
for (let i=0;i<5;i++) for (let j=0;j<5;j++) {
  const skill=[MODES.easy,MODES.easy,MODES.normal,MODES.hard,MODES.hard][i];
  const mood=[MODES.peaceful,MODES.easy,MODES.normal,MODES.hard,MODES.murder][j];
  const {aggr,war,hate,gang,aiWars}=mood;
  AI_PAIRS[''+i+j]={...skill,aggr,war,hate,gang,aiWars:j===4?1.5:aiWars,
    think:[0.32,0.5,1,1.4,1.75][i],name:SKILLS[i]+' · '+TEMPER[j],
    desc:'Strength sets planning and development. Aggression controls war and hostility.'};
}
const validPair = v => typeof v==='string' && /^[0-4]{2}$/.test(v) ? v : '';
const aiQuery = v => validPair(v) ? '&ai='+v : '';
game.aiPair=validPair(params.get('ai'));
const MODE = () => AI_PAIRS[game.aiPair] || MODES[game.gmode] || MODES.normal;
function aiControls(pair) {
  const select=(id,label,list,n)=>'<label>'+label+'<select id="'+id+'">'+list.map((t,i)=>
    '<option value="'+i+'"'+(+n===i?' selected':'')+'>'+t+'</option>').join('')+'</select></label>';
  return '<div class="ai-pair">'+select('ai-skill','AI strength',SKILLS,pair[0])+select('ai-aggr','Aggression',TEMPER,pair[1])+'</div>';
}
function aiRead() { return $('ai-skill').value+$('ai-aggr').value; }
function aiOptions() {
  return '<details id="ai-custom"><summary>Custom AI</summary>'+aiControls(game.aiPair||AI_DEFAULTS[game.gmode]||'22')+'</details>';
}
function aiSelection() { return $('ai-custom')?.open ? aiRead() : ''; }
const modeName = () => MODE().name;
// a nation you've dealt with: on Easy, the nations only talk to those who talk to them
const engage = n => { if (n) n.engaged = true; };
function murderStart() { if (game.gmode === 'murder' && !game.murderSet) { game.murderSet = true; for (const n of game.nations) addOp('P', n.id, -30); } }
function setGameMode(m,pair='') {
  if (!MODES[m] || (m === game.gmode && pair===(game.aiPair||''))) return;
  game.aiPair=validPair(pair);
  game.gmode = m;
  murderStart();
  if (!MODE().war) {                               // peace breaks out everywhere
    for (const n of game.nations) if (n.hostile) setWar('P', n.id, false);
    for (const A of game.nations) for (const B of game.nations) if (A.id < B.id && atWar(A.id, B.id)) setWar(A.id, B.id, false);
    game.raids = []; game.attacks = [];
  }
  toast(`Mode: ${MODE().name}. ${MODE().desc}`);
  updateCmdMenu && updateCmdMenu();
}
function modePicker(title, body, then) {
  showModal(`<div class="md-title">${title}</div><div class="md-body">${body}<div class="ai-config">${aiControls(game.aiPair||AI_DEFAULTS[game.gmode])}<button class="mode-btn mp" id="ai-go"><b>Use custom AI</b></button></div>Quick presets<div class="mode-list">${Object.entries(MODES).map(([k, M]) =>
    `<button class="mode-btn${k === (game.gmode || 'normal') ? ' sel' : ''}" data-mode="${k}"><b>${M.name}</b><span>${M.desc}</span></button>`).join('')}</div></div>`,
    [{ label: 'Cancel', act: () => {} }]);
  $('ai-go').onclick=()=>{ const pair=aiRead(); closeModal(); then('normal',pair); };
  for (const el of document.querySelectorAll('#md-text [data-mode]')) el.addEventListener('click', () => { closeModal(); then(el.dataset.mode); });
}
function provoke(n) {
  if (!n || n.hostile || !n.alive) return;
  vsOnProvoke(n);                                  // a peace brokered by the Vel'Shari, broken
  // (1.65.2, owner) on Peaceful only you may start a war, and then it is a real one: its allies may join (warByYou lets
  // setWar through while this runs)
  warByYou++;
  try { provokeWar(n); } finally { warByYou--; }
}
let warByYou = 0;
function provokeWar(n) {
  breakTreaty(n);                                  // a treaty you break: everyone hears of it
  n.hostile = true; warBegins(n); n.war0.byYou = 1;   // (1.65: you started it)
  researchDid('war');                              // learning by doing (v89)
  addOp('P', n.id, -35);
  if (game.started) toast(`${n.full} is now at war with you: its missile silos will fire on your buildings.`);
  callAllies(n.id, 'P');                           // its allies may come to its aid
}
// a nation asked for peace: it agrees if the war has cost it, it likes you well enough, or it's simply not a warlord
function aiPeaceScore(n) {
  const op = getOp('P', n.id), weary = (n.lost || 0) / Math.max(10, n.units + (n.lost || 0)), stronger = n.units * unitStats(n.R).power > yourStrength() * 1.5;
  return op / 100 + weary * 1.5 + (n.weary ? 0.25 : 0) - (stronger ? 0.4 : 0) - (n.pers.id === 'warlord' ? 0.5 : 0) + (game.time - (n.warSince || 0) > 240 ? 0.3 : 0);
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

// ---------- (1.66, owner 2026-12-15) what the nations learned from real players' games ----------
// The seven saved games (the owner's and two friends') were studied for strategy, never tuned to (owner's rule, 2026-11-29).
// Every player: took the land richest in iron and gold, kept growing far past the nations, ringed the danger with forts a
// few tiles inside the border, spent what they mined, and spread towns 12-16 tiles apart. Only the most successful games
// also kept huge armies and struck with big, well-timed waves. lessonK: learn (all players) / best (the best games) for a
// nation: 0 for the dumb nations (they stay dumb) and on Easy and Peaceful.
const lessonK = (n, k) => (n && !n.dumb ? MODE()[k] || 0 : 0);
// Yossi's run: exploit a break in the line, but never empty the garrison.
// No saved positions, map seeds or free resources. 'best' is Hard and Murder only.
function momentum(n) {
  return lessonK(n,'best') && !n.human ? (n.pers.aggression >= .08 ? 1 : .5) : 0;
}
function followCapture(n,r,i) {
  const k=momentum(n);
  if (!k || r.budget < Math.max(5,r.start*.25)) return;
  const x=i%W, y=Math.floor(i/W);
  let best=Infinity, target=null;
  for (const b of byType('settlement')) {
    if (b.type !== 'settlement' || b.i===i || !owner[b.i] || isRuin(b)) continue;
    const d=tileDist(b.i,x,y);
    if (d > 14 + 16*k) continue;
    const score=d + DEFM[b.i]*.9 + (b.units||0)*.2;
    if (score<best && score<16+20*k) { best=score; target=b.i; }
  }
  if (target !== null) { r.tx=target%W+.5; r.ty=Math.floor(target/W)+.5; }
}
const LESSONS = {
  value: { iron: 14, gold: 14, uranium: 10, oil: 9, stone: 6, silicon: 8, cobalt: 8, forest: 2, wheat: 4 },   // free land worth reaching for (AI's)
  terrain: { mountain: 7, desert: 4 },              // land players avoided where they could (AI's)
  inset: { fort: [3, 6], turret: [2, 4], mortar: [4, 8], base: [8, 14] },   // tiles inside the border facing the threat (AI's)
  hoard: 0.5,                                       // over half its iron store: it spends on more defences and troops (AI's)
  fortTiles: 3000,                                  // one more fort per this many tiles, at full strength (players: 1,500-3,000)
  townGap: [10, 16],                                // a new town this far from an old one (players: 12-16)
};
// the side a nation should guard against: you, if your land touches it and you are a danger (at war, disliked, Murder, or
// the strongest), else a nation it is at war with along a shared border; null when nothing threatens
function aiThreat(n) {
  if (touchesYou(n) && (n.hostile || game.gmode === 'murder' || getOp('P', n.id) < 20 || yourStrength() > n.units * unitStats(n.R).power)) {
    const F = n.warFront, k = (Math.random() * Math.min(F.size, 200)) | 0;
    let j = 0;
    for (const f of F) { if (j++ >= k && owner[f]) return f; }
  }
  for (const m of game.nations) {
    if (m === n || !m.alive || !atWar(n.id, m.id)) continue;
    const L = aiBorders.get(pairKey(n.id, m.id));
    if (!L || !L.length) continue;
    const q = (Math.random() * (L.length >> 1)) | 0, a = L[q * 2], b = L[q * 2 + 1];
    return aiOf[a] === m.id + 1 ? a : b;
  }
  return null;
}
// where a sharp nation puts a weapon: forts, turrets, mortars and bases a few tiles inside the border facing the threat,
// air defence by its biggest town, silos deep inside; -1: the old way (near a town)
function aiDefSpot(n, type, towns) {
  if (Math.random() >= lessonK(n, 'learn')) return -1;
  if (type === 'silo') return aiSpot(n, n.lx, n.ly, 8);
  if (type === 'airdef') { const T = towns.slice().sort((a, b) => (b.base || 0) - (a.base || 0))[0]; return T ? aiSpot(n, T.i % W, (T.i / W) | 0, 4) : -1; }
  const kFront = type === 'base' && n.hostile ? momentum(n) : 0;
  const R = kFront ? [8-4*kFront,14-5*kFront] : LESSONS.inset[type];
  if (!R) return -1;
  const t = aiThreat(n);
  if (t == null) return -1;
  const tx = t % W + 0.5, ty = ((t / W) | 0) + 0.5, d = Math.hypot(n.lx - tx, n.ly - ty) || 1, k = R[0] + Math.random() * (R[1] - R[0]);
  return aiSpot(n, tx + (n.lx - tx) / d * k, ty + (n.ly - ty) / d * k, 2.5);
}
// how much a free tile is worth to a nation that learned from players: rich deposits draw it, mountains and desert put it off
function aiLandScore(i, L) {
  if (!L) return 0;
  const d = depositOf[i], b = biome[i];
  return L * ((d >= 0 ? LESSONS.value[deposits[d].type] || 0 : 0) - (b === MOUNTAIN ? LESSONS.terrain.mountain : b === DESERT ? LESSONS.terrain.desert : 0));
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
    const e0 = nationEra(n); n.rpts -= cost; n.R.add(n.rcur); if (nationEra(n) > e0) game.bldDirty = true;   // a new age for them: their towns hold more (v90)
    if (['gunpowder', 'firearms', 'armor', 'rocketry'].includes(n.rcur) && touchesYou(n)) toast(`${n.full} has discovered ${TECH[n.rcur].name}.`);
    n.rcur = null;
  }
}
// most troops a nation keeps under arms, and how fast it trains them
const aiUnitCap = n => (20 + n.cap * n.pers.military * 0.25) * techFactor(n.R) * MODE().army;
function aiTrain(n, dt) {
  const u = unitStats(n.R), cap = aiUnitCap(n);
  if (n.units >= cap || n.people < n.cap * 0.45) return;
  // (1.66) the best players kept armies in step with their size: a big nation that learned from them trains in proportion
  const B = lessonK(n, 'best'), big = B ? 1 + B * Math.min(4, n.cap / 5000) * ((n.iron || 0) > (n.ironCap || 1) * LESSONS.hoard ? 1.4 : 1) : 1;
  const k = Math.min(cap - n.units, 0.18 * techFactor(n.R) * dt * (0.5 + n.pers.military * 2) * Math.sqrt(MODE().army) * (n.comp ? 1.3 : 1) * (n.navShut ? 0.75 : 1) * big);   // (2.0: less while its ports are closed)
  n.units += k; n.people -= k * u.type.people;
}
// your troops near a nation: all your garrisoned units, for an opportunist sizing you up
const yourStrength = () => totalUnits() * unitStats().power * realmFearK();   // (1.65: after a triumph the nations think twice)
const PRESS_KEEP = 180;   // (1.64.1, AI's number) seconds after your last attack on a nation before it may leave the war by itself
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
  // (1.66) players ringed their land with forts as it grew (about one per 1,500-3,000 tiles) and spent what they mined: a
  // nation that learned adds forts with its size, and more bases while it sits on over half a store of iron
  const Ln = lessonK(n, 'learn'), hoard = Ln && (n.iron || 0) > (n.ironCap || 1) * LESSONS.hoard ? 1 + 0.5 * Ln : 1;
  if (has('base') && count('base') < (1 + Math.floor(n.tiles / 2500 * arm)) * hoard) wants.push('base');
  if (has('fort') && count('fort') < Math.min(3 * arm, Math.floor(n.tiles / 900 * P.defense * arm)) + Math.floor(Ln * n.tiles / LESSONS.fortTiles)) wants.push('fort');
  if (has('mortar') && count('mortar') < Math.min(A.maxMortars, 1 + Math.floor(n.tiles / A.tilesPerMortar))) wants.push('mortar');
  if (has('turret') && count('turret') < Math.min(A.maxTurrets * arm, Math.floor(n.tiles / A.tilesPerTurret * P.defense * arm))) wants.push('turret');
  if (has('airdef') && count('airdef') < Math.min(A.maxAirDefs, Math.floor(n.tiles / A.tilesPerAirDef * P.defense))) wants.push('airdef');
  if (has('silo') && count('silo') < Math.min(A.maxSilos, 1 + Math.floor(n.tiles / A.tilesPerSilo))) wants.push('silo');
  if (P.id === 'turtle') wants.sort((a, b) => (CFG.buildings[b].gun || CFG.buildings[b].defense || b === 'fort' ? 1 : 0) - (CFG.buildings[a].gun || CFG.buildings[a].defense || a === 'fort' ? 1 : 0));
  for (let k = wants.length - 1; k >= 0; k--) if (protForbids(n.id, wants[k])) wants.splice(k, 1);   // a protectorate's terms (v90)
  // nations only keep iron, so that's the part they pay; (1.66) one that learned from players builds more than one at a time
  // when it can afford it, and puts each where it guards against the threat (aiDefSpot)
  for (let w = 0, tries = 1 + Math.round(Ln * 2); w < Math.min(tries, wants.length); w++) {
    const want = wants[w], price = CFG.buildings[want].cost.iron || 0;
    if ((n.iron || 0) < price) break;
    let sp = aiDefSpot(n, want, towns);
    if (sp < 0) sp = aiSpot(n, base % W, (base / W) | 0, 6);
    if (sp >= 0) { placeBuilding(sp, want); n.iron -= price; game.bldDirty = true; }
  }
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
  // (1.66) players spread their towns 12-16 tiles apart over all their land: a nation that learned looks for gaps inside too
  for (let k = 0, tries = Math.round(Ln * 12); k < tries && towns.length; k++) {
    const T = towns[(Math.random() * towns.length) | 0], a = Math.random() * Math.PI * 2, g = LESSONS.townGap[0] + Math.random() * (LESSONS.townGap[1] - LESSONS.townGap[0]);
    const x = Math.round(T.i % W + Math.cos(a) * g), y = Math.round(((T.i / W) | 0) + Math.sin(a) * g);
    if (!inb(x, y)) continue;
    const c = idx(x, y);
    if (aiOf[c] !== n.id + 1 || isServed(c) || building[c] || depositOf[c] >= 0 || (biome[c] !== GRASS && biome[c] !== DESERT)) continue;
    if (settlementGain(c).gain >= A.settleGain) { placeBuilding(c, 'settlement'); game.bldDirty = true; break; }
  }
  // 3) expand: spend people on the free land nearest its centre, like a slow, steady push
  if (n.people >= n.cap * (P.id === 'expander' ? 0.6 : A.expandAt) && n.tiles < A.maxTiles * (lessonK(n, 'best') ? MODE().tileCap || 1 : 1) && front.length) {
    let budget = n.people * P.expand * MODE().expand, spent = 0;
    const border = !!treaty('border', n.id);
    const cands = [];
    for (let k = 0, look = 50 + Math.round(Ln * 40); k < look; k++) {   // (1.66) and it looks wider for rich land
      const f = front[(Math.random() * front.length) | 0];
      if (!freeLand(f)) { n.front.delete(f); continue; }
      if (border && nearYourLand(f)) continue;    // a border agreement: not toward your land
      cands.push({ f, d: Math.hypot(f % W - n.lx, ((f / W) | 0) - n.ly) + Math.random() * 3 - aiLandScore(f, Ln) - (nearSide(f, n.id + 1) - 2) * 2.2 });   // (1.83) fills its notches first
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
  const bound = backedOff(n.id) || vassalHeld(n.id, 'P') || (protOf(n.id) && (protOf(n.id).r === 'P' || protOf(n.id).lim.war)) || (protOf('P') && protOf('P').r === n.id) || fooled(n.id) || (nationsSeek() && !n.knowsP);   // a promise to pull back, or a protectorate either way (v90); it thinks you gone (v93)
  if (n.dumb) {                                    // (1.58) a dumb nation picks a fight now and then, for no reason it could tell you
    if (!n.hostile && touching && !bound && M.war && M.aggr > 0 && !peaceHolds(n) && Math.random() < CFG.dumb.warChance * M.aggr && !winterWar(n)) {
      setWar('P', n.id, true); n.warSince = game.time; n.warLen = 0;
      toast(`${n.full} attacks you! There's no reasoning with them: hold them off until they tire of it.`);
      callAllies('P', n.id);
    }
  } else if (!n.hostile && touching && !bound && !treaty('nonagg', n.id) && M.war && M.aggr > 0 && !peaceHolds(n)) {
    let why = null;
    // a sharp nation picks its moment: you're already fighting someone else
    const busy = M.smart && game.nations.some(m => m !== n && m.alive && m.hostile) ? 1.8 : 1;
    if ((n.stuck || 0) >= A.boxedThinks / Math.min(1, M.aggr + 0.3)) why = 'has run out of room and declared war on you!';
    else if (Math.random() < P.aggression * 0.5 * M.aggr * busy * kingWarK(n.id, 'P') * (getOp('P', n.id) > 40 ? 0.1 : getOp('P', n.id) > 10 ? 0.4 : getOp('P', n.id) < -40 ? 1.6 : 1)) why = P.id === 'raider' ? 'is raiding your border!' : busy > 1 ? 'sees you busy elsewhere and has declared war on you!' : 'has turned on you: its troops are massing at your border.';
    else if ((P.strikesWeak || M.smart) && M.aggr >= 1 && n.units * unitStats(n.R).power > yourStrength() * (M.smart ? 1.3 : 1.6) + 10 && Math.random() < 0.15 * Math.min(1, kingWarK(n.id, 'P'))) why = 'smells weakness and has declared war on you!';
    else if (P.id === 'scholar' && n.R.size >= game.research.done.size + 3 && Math.random() < 0.1) why = 'is sure its science gives it the edge, and has declared war!';
    if (why && winterWar(n)) why = null;           // winter has set in at their border: they wait for spring
    if (why) { setWar('P', n.id, true); n.warSince = game.time; addOp('P', n.id, -25); toast(`${n.full} (${P.name}) ${why}`); callAllies('P', n.id); }
  }
  // at war: send a wave of troops into your land, aimed at your nearest settlement
  // (1.66) the best players struck with big waves at the right moment: a nation that learned from them waits longer after
  // waves of its were beaten back, and sends more when it has saved up
  const Bn = lessonK(n, 'best'), ready = n.units >= Math.max(8, aiUnitCap(n) * Math.min(0.8, 0.35 * (1 + 0.4 * Bn * Math.min(2, n.beaten || 0))));
  if (n.hostile && ready && !treaty('truce', n.id) && game.time - (n.lastRaid ?? -99) >= P.raidEvery / Math.max(0.3, Math.min(1.3, M.war ? M.aggr : 1)) &&   // (1.65.2: a war you started on Peaceful is fought in earnest)
      !game.raids.some(r => r.n === n.id) && touching) {
    let tgt = n.warFront.values().next().value, bd = Infinity;
    const drive = momentum(n);
    for (const b of game.buildings) {
      if (!owner[b.i]) continue;
      // a sharp nation goes for your weakest spot: lightly defended, worth taking, not too far
      const d = tileDist(b.i, n.lx, n.ly) - (b.type === 'settlement' ? 15 : 0) + (M.smart ? DEFM[b.i] * 0.6 - (b.type === 'settlement' ? 10 : 0) : 0);
      const score = d + (drive && b.type === 'settlement' ? drive * (Math.min(30,(b.units||0)*.25) - 6) : 0);
      if (score < bd) { bd = score; tgt = b.i; }
    }
    const wave = Math.floor(n.units * P.raidShare * (Bn && n.units >= aiUnitCap(n) * 0.7 ? 1 + 0.6 * Bn : 1));
    const budget = Bn ? Math.min(wave, Math.floor(n.units*(.7+.1*momentum(n)))) : wave;
    if (budget >= 3) {
      n.units -= budget; n.lastRaid = game.time;
      typeof tip === 'function' && tip('raid'); game.raids.push({ n: n.id, budget, start: budget, work: 0, tx: tgt % W + 0.5, ty: ((tgt / W) | 0) + 0.5, lx: null, ly: null });
      typeof evLog === 'function' && evLog('🔥', `${n.full} raids your land`, tgt % W, (tgt / W) | 0);
      toast(`${n.full} sends ${budget} ${unitStats(n.R).type.name} into your land! Your fortresses defend.`);
    }
  }
  // (1.58) a dumb nation's war fizzles out by itself after a few minutes (it can't make peace any other way)
  // (1.64.1) a war you are pressing doesn't end on its own: not while you have an attack on them, nor for 3 minutes after
  const pressed = game.attacks.some(a => a.nation === n.id && !a.done && !a.defend && !a.kraal) || game.time - (n.hitAt == null ? -1e9 : n.hitAt) < PRESS_KEEP;
  if (n.dumb && n.hostile) {
    if (n.warSince == null || pressed) n.warSince = game.time;
    if (!n.warLen) n.warLen = CFG.dumb.warLen[0] + Math.random() * (CFG.dumb.warLen[1] - CFG.dumb.warLen[0]);
    if (game.time - n.warSince > n.warLen && !game.raids.some(r => r.n === n.id)) { setWar('P', n.id, false); n.warLen = 0; n.warSince = null; toast(`${n.full} has lost interest in fighting you, for now.`); }
  }
  // peace: a nation that has been beaten back and hasn't attacked in a long while may calm down
  if (n.hostile && !pressed && !game.raids.some(r => r.n === n.id) && n.units < aiUnitCap(n) * 0.15 && game.time - (n.lastRaid ?? 0) > 180 && Math.random() < 0.02 && P.id !== 'warlord') {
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
    const nn = nearSide(f, n.id + 1);
    cands.push({ f, C: countryAt(f), d: Math.hypot(x - r.tx, y - r.ty) + Math.random() * 1.5 - (nn >= 5 ? 9 : (nn - 2) * 1.6) });   // (1.83) a smooth front
  }
  cands.sort((a, b) => a.d - b.d);
  if (!cands.length) { r.done = true; return; }   // nothing of yours left to touch: the survivors go home (tick() gives them back, once)
  if (r.lx == null) { r.lx = cands[0].f % W + 0.5; r.ly = ((cands[0].f / W) | 0) + 0.5; }
  const C = cands[0].C, us = unitStats(), them = nationStats(n);
  if (C) r.dom = C.id;
  const guardPower = C ? vaultDefend(C, r, them, dt) : 0;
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
  const odds = r.budget / (r.budget + (have >= 0.5 ? eng * 1.15 : 0) + guardPower + field * 1.5 + 1e-6);
  r.work += (1.5 + 1.2 * Math.sqrt(Math.max(0, r.budget))) * odds * A.raidSpeed * 2 * dt * aiHoldK(r);
  for (const c of cands) {
    if (r.work < 1 || r.budget < 0.5) break;
    const w = tileCost(c.f) / CFG.tileCost.grass * defenseMult(c.f);   // forts and walls make your land harder to take
    if (w > r.work) break;
    r.work -= w;
    const militia = c.C ? 0.15 * c.C.people / Math.max(1, c.C.tiles) : 0;    // your people fight for their homes
    r.budget -= militia / them.hp;
    if (c.C) c.C.people = Math.max(0, c.C.people - militia * A.killShare);
    const town = building[c.f] === BLD_CODE.settlement && momentum(n);
    aiTake(n, c.f);
    if (town) followCapture(n,r,c.f);
    r.took = (r.took || 0) + 1;
    r.lx = c.f % W + 0.5; r.ly = ((c.f / W) | 0) + 0.5;
  }
  if (r.budget < 0.5) {
    r.done = true; r.budget = 0;
    n.beaten = (r.took || 0) < 10 ? (n.beaten || 0) + 1 : 0;   // (1.66) a wave that got nowhere: next time it waits to be stronger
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
      for (const q of yours) { if (Math.abs(q.i % W - bx) >= bd || Math.abs(((q.i / W) | 0) - by) >= bd) continue; const d = tileDist(q.i, bx, by); if (d < bd && !isRuin(q)) { bd = d; tgt = tileCenter(q.i); } }   // (1.56: anything further than the best so far along either axis is skipped before working out its distance)
    }
    if (!tgt) continue;
    launchShot(b, tgt[0], tgt[1], def.weapon, n);
    realmShot(tgt[0], tgt[1]);                     // (1.65) shells on your towns: refugees
    n.iron -= Wp.cost.iron || 0;
    b.rd = Wp.reload * A.reloadMult[def.weapon]; b.ready = game.time + b.rd;
    if (!n.warned) { n.warned = true; toast(`${n.full} is firing on you! Keep out of range of its mortars, or knock them out.`); }
  }
}
// =====================================================================================================
// ---------- the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you ----------
// =====================================================================================================
// Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
// who shares its enemies, who betrayed whom. Opinions drift toward what those facts say; wars, peace and
// alliances follow from opinions, strength and personality. Now and then a nation makes you an offer.
let aiBorders = new Map(), aiGap = new Map(), borderTimer = 99, dipTimer = 0, offerTimer = 0, newsAt = -99;
const pairKey = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);
// which nations touch which (and some of the tiles where), rescanned every 15 s. (1.81) The scan is spread over about two
// seconds (a few rows of the map and a few pairs of nations a step) and the answer swapped in when it is whole; it used to
// stop everything for a moment every 15 s. all: at once (a game just opened, and the tests)
let borderJob = null;
function scanAiBorders(all = true) {
  const J = borderJob || (borderJob = { B: new Map(), G: new Map(), edges: game.nations.map(() => []), seen: game.nations.map(() => 0), y: 0, a: 0, b: 1 });
  const { edges, seen } = J, end = all ? H - 1 : Math.min(H - 1, J.y + Math.ceil(H / 24));
  for (; J.y < end; J.y++) {
    const y = J.y, row = y * W;
    for (let x = 0; x < W - 1; x++) {
      const i = row + x, a = aiOf[i];
      if (!a || !edges[a - 1]) continue;
      if (aiOf[i + 1] !== a || aiOf[i + W] !== a || (x && aiOf[i - 1] !== a) || (y && aiOf[i - W] !== a)) {   // an edge tile: keep a fair sample of them
        const k = ++seen[a - 1], E = edges[a - 1];
        if (E.length < 250) E.push(i); else if (Math.random() < 250 / k) E[(Math.random() * 250) | 0] = i;
      }
      for (const j of [i + 1, i + W]) {
        const b = aiOf[j];
        if (!b || b === a) continue;
        const k = pairKey(a - 1, b - 1);
        let L = J.B.get(k);
        if (!L) J.B.set(k, L = []);
        if (L.length < 800) L.push(i, j);
      }
    }
  }
  if (J.y < H - 1) return false;
  // how far apart every two nations are, and the two edge tiles closest together
  for (let left = all ? Infinity : 12; J.a < edges.length; J.a++, J.b = J.a + 1) for (; J.b < edges.length; J.b++) {
    const { a, b } = J;
    if (!edges[a].length || !edges[b].length) continue;
    if (left-- <= 0) return false;
    let best = null;
    for (const p of edges[a]) { const px = p % W, py = (p / W) | 0; for (const q of edges[b]) { const d = (q % W - px) ** 2 + (((q / W) | 0) - py) ** 2; if (!best || d < best.d) best = { d, a: p, b: q }; } }
    best.d = Math.sqrt(best.d); J.G.set(pairKey(a, b), best);
  }
  aiBorders = J.B; aiGap = J.G; borderJob = null;
  return true;
}
// how far a nation's armies reach to fight another: over land nearby, across the sea with ships, anywhere with planes
const aiReach = n => 40 + (n.R.has('sailing') ? 90 : 0) + (n.R.has('flight') ? 150 : 0);
const gapOf = (a, b) => (aiGap.get(pairKey(a, b)) || { d: Infinity }).d;
const canReach = (X, Y) => borders(X.id, Y.id) || gapOf(X.id, Y.id) <= aiReach(X);
const borders = (a, b) => aiBorders.has(pairKey(a, b));
// big news is shared, but not so often it drowns everything else
function news(title, body, involvesYou) {
  if (!involvesYou && game.time - newsAt < 45) return;
  newsAt = game.time;
  notify(title, body);
}
const cares = n => touchesYou(n) || allied('P', n.id) || n.hostile;
// one nation's tile goes to another
function aiSeize(win, lose, i) {
  if (aiOf[i] !== lose.id + 1) return;
  pocketNote(i);                                   // (1.62)
  const x = i % W, y = (i / W) | 0;
  lose.lastBy = win.id; aiOf[i] = win.id + 1; lose.tiles--; lose.sx -= x; lose.sy -= y; win.tiles++; win.sx += x; win.sy += y;
  paintTerr(i);
  for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) { const nb = idx(x + dx, y + dy); if (aiOf[nb]) paintTerr(nb); else if (freeLand(nb)) win.front.add(nb); }
  game.landDirty = true;
}
// two nations at war fight along their border: both lose troops, the stronger side takes land
function aiBattles() {
  for (const k of game.dip.wars) {
    const [a, b] = k.split('|').map(Number), A = game.nations[a], B = game.nations[b];
    if (!A || !B || !A.alive || !B.alive) { game.dip.wars.delete(k); continue; }
    let L = aiBorders.get(pairKey(a, b));
    if (!L) {                                      // no shared border: whoever can reach lands troops on the other's nearest edge
      const G2 = aiGap.get(pairKey(a, b));
      if (!G2 || (G2.d > aiReach(A) && G2.d > aiReach(B))) continue;   // out of each other's reach: a cold war
      L = [G2.a, G2.b];
    }
    const pa = unitStats(A.R).power * (A.pers.defense > 1.3 ? 1.15 : 1), pb = unitStats(B.R).power * (B.pers.defense > 1.3 ? 1.15 : 1);
    const ca = A.units * 0.3, cb = B.units * 0.3, sa = ca * pa + 1, sb = cb * pb + 1;
    const lossA = Math.min(ca, 0.2 * sb / pa), lossB = Math.min(cb, 0.2 * sa / pb);
    A.units -= lossA; B.units -= lossB; A.lost = (A.lost || 0) + lossA; B.lost = (B.lost || 0) + lossB;
    const edge = (sa - sb) / (sa + sb), take = Math.round(Math.abs(edge) * 40 + Math.random() * 4);
    const [win, lose] = edge >= 0 ? [A, B] : [B, A];
    let got = 0;
    for (let k2 = 0; k2 < L.length && got < take; k2++) {
      const t = L[(Math.random() * L.length) | 0];
      if (aiOf[t] !== lose.id + 1) continue;
      const x = t % W, y = (t / W) | 0;
      if (L.length > 2 && (!DIRS4.some(([dx, dy]) => inb(x + dx, y + dy) && aiOf[idx(x + dx, y + dy)] === win.id + 1) || Math.random() > [0, 0.08, 0.25, 0.7, 1][Math.min(4, nearSide(t, win.id + 1))])) continue;   // (1.83) along a smooth line
      aiSeize(win, lose, t); got++;
      if (got === 1) sndClash(x + 0.5, y + 0.5);   // fighting here (heard if you're zoomed in on it)
      for (const [dx, dy] of DIRS4) {               // and push on a little past it
        if (got >= take || !inb(x + dx, y + dy)) continue;
        const nb = idx(x + dx, y + dy);
        if (aiOf[nb] === lose.id + 1 && Math.random() < (nearSide(nb, win.id + 1) >= 3 ? 0.8 : 0.15)) { aiSeize(win, lose, nb); got++; L.push(nb, t); }
      }
    }
    if (lose.tiles <= 0) {                          // wiped out
      lose.alive = false; lose.people = 0; setWar(a, b, false);
      for (const al of game.alliances) al.members = al.members.filter(m => m !== lose.id);
      game.alliances = game.alliances.filter(al => al.members.length > 1);
      news(`⚔ ${lose.full} has fallen`, `${win.full} has conquered the last of its land.`, cares(win));
      if (cares(win) || cares(lose)) typeof evLog === 'function' && evLog('💀', `${win.full} conquered ${lose.full}`, lose.lx, lose.ly);
    }
  }
}
// the opinion two players (nations, or you) "should" have of each other, given everything between them
// what a nation's opinion of another drifts toward, and why: each fact with its weight (1.55: the parts are shown to you
// in the diplomacy panel, "Why: ..."; opTarget is their sum, as before)
function opParts(a, b) {
  const L = [];
  if (allied(a, b)) L.push(['your alliance', 35]);
  if (atWar(a, b)) L.push(['the war', -55]);
  const isP = a === 'P' || b === 'P', n = game.nations[isP ? (a === 'P' ? b : a) : a];
  if (isP ? touchesYou(n) : borders(a, b) || gapOf(a, b) < 60) L.push(['you border each other', -8]);      // neighbours compete for land
  const foes = id => game.nations.filter(m => m.alive && m.id !== a && m.id !== b && atWar(id, m.id)).map(m => m.id);
  const fa = foes(a), fb = new Set(foes(b));
  if (fa.some(f => fb.has(f))) L.push(['a shared enemy', 18]);                                  // the enemy of my enemy
  if (!isP && game.nations[b] && n.pers.id === game.nations[b].pers.id) L.push(['birds of a feather', 6]);
  const tr = Math.min(25, (n.trades || {})[isP ? 'P' : b] || 0);                                  // old trading partners trust each other
  if (tr) L.push(['your trading', tr]);
  if (!isP) {                                                              // a common threat draws them together
    const B = game.nations[b];
    if (game.nations.some(m => m.alive && m.id !== a && m.id !== b && m.pers.aggression >= 0.08 && gapOf(m.id, a) < 120 && gapOf(m.id, b) < 120 &&
      m.units * unitStats(m.R).power > Math.max(n.units * unitStats(n.R).power, B.units * unitStats(B.R).power))) L.push(['a common threat', 14]);
    if (gapOf(a, b) > 120 && !atWar(a, b)) L.push(['far apart', 6]);                         // far enough apart to have nothing to fight over
  }
  const kb = kingPair(a, b); if (Math.abs(kb) >= 1) L.push([isP ? (kb > 0 ? "their king's friendship" : "their king's grudge") : 'their kings', kb]);   // (1.82)
  if (n.pers.id === 'warlord') L.push(['warlords trust no one', -10]);
  if (n.pers.id === 'scholar' || n.pers.id === 'turtle') L.push([n.pers.id === 'scholar' ? 'scholars are friendly' : 'peaceful folk', 5]);
  if (isP) {
    if (MODE().hate) L.push(['this game mode', -MODE().hate]);                              // Murder mode: they simply don't like you
    if (MODE().smart && yourStrength() > Math.max(...game.nations.filter(m => m.alive).map(m => m.units * unitStats(m.R).power), 1) * 1.3) L.push(["you're the strongest", -10]);   // sharp nations distrust the strongest player
  }
  return L;
}
function opTarget(a, b) {
  let t = 0;
  for (const [, v] of opParts(a, b)) t += v;
  return t;
}
function driftOpinions() {
  const live = game.nations.filter(n => n.alive && n.tiles && !n.dumb);   // (1.58: a dumb nation has no opinions)
  const ids = ['P', ...live.map(n => n.id)];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j], o = getOp(a, b), t = opTarget(a, b);
    if (Math.abs(o - t) > 0.5) addOp(a, b, Math.sign(t - o) * Math.min(1.2, Math.abs(t - o) * 0.04 + 0.3));
  }
}
// nations decide on war, peace, alliances and trade with each other
// (1.81) every pair of nations is still looked at once a round (every 6 s), but a few pairs a step instead of all at once:
// 22 nations are 231 pairs, and doing them together made the game hitch. relJob: the pairs left in this round.
let relJob = null;
function aiRelations() {
  const live = game.nations.filter(n => n.alive && n.tiles && !n.human);   // a friend's realm makes its own choices
  const pairs = [];
  for (const A of live) for (const B of live) if (A.id < B.id) pairs.push(A, B);
  relJob = { pairs, k: 0, step: 2 * Math.max(1, Math.ceil(pairs.length / 2 / 80)) };
  // allies share their science: research goes faster in an alliance (and faster still with a scholar in it)
  for (const al of game.alliances) {
    const ms = al.members.filter(m => m !== 'P').map(m => game.nations[m]).filter(n => n && n.alive);
    const boost = 0.12 + (ms.some(n => n.pers.id === 'scholar') ? 0.08 : 0);
    for (const n of ms) n.rpts += n.people * CFG.research.perPerson * CFG.research.aiMult * boost * 6;
  }
}
// (1.83, owner) after a peace two nations leave each other alone for ten minutes, and a war between real nations lasts at
// least three (it can still end sooner by the council, an alliance or a surrender)
const TRUCE = 600, WAR_MIN = 180;
const truced = (X, Y) => game.time - ((X.peaceAt || {})[Y.id] ?? -9999) < TRUCE;
const warAge = (a, b) => game.time - (((game.more || {}).warAt || {})[pairKey(a, b)] ?? -9999);
function stepRelations(all) {
  const J = relJob;
  if (!J) return;
  const ships = game.shipments.length;
  for (let end = all ? J.pairs.length : Math.min(J.pairs.length, J.k + J.step); J.k < end; J.k += 2) {
    const A = J.pairs[J.k], B = J.pairs[J.k + 1];
    if (A.alive && A.tiles && B.alive && B.tiles) relatePair(A, B);
    if (!all && game.shipments.length > ships) { J.k += 2; break; }   // a cargo sent off is enough for one step
  }
  if (J.k >= J.pairs.length) relJob = null;
}
function relatePair(A, B) {
  {
    const op = getOp(A.id, B.id), war = atWar(A.id, B.id), touch = canReach(A, B) || canReach(B, A);
    const sa = A.units * unitStats(A.R).power, sb = B.units * unitStats(B.R).power;
    if (A.dumb || B.dumb) { dumbPair(A, B, war, touch); return; }   // (1.58) no opinions, alliances or trade with a dumb nation
    if (!war && touch && !allied(A.id, B.id)) {
      // who might start it: the more aggressive, the more it dislikes the other, the stronger it is, the more boxed in
      for (const [X, Y, sx, sy] of [[A, B, sa, sb], [B, A, sb, sa]]) {
        const cool = truced(X, Y);
        if (cool || !canReach(X, Y)) continue;
        if ((protOf(X.id) && (protOf(X.id).lim.war || protOf(X.id).r === Y.id)) || (protOf(Y.id) && protOf(Y.id).r === X.id) || vassalHeld(X.id, Y.id)) continue;   // a protectorate doesn't start wars it may not, nor fight its ruler (v90); a vassal state only its overlord's enemies (1.62)
        const p = MODE().aiWars * X.pers.aggression * 0.45 * (op < -40 ? 2.2 : op < -10 ? 1.2 : op < 20 ? 0.5 : 0.08) * (sx > sy * 1.3 ? 1.6 : sx < sy * 0.7 ? 0.3 : 1) * ((X.stuck || 0) >= 4 ? 2 : 1) * kingWarK(X.id, Y.id) * sameRulerK(X.id, Y.id);
        if (Math.random() < p) {
          setWar(X.id, Y.id, true); addOp(X.id, Y.id, -25);
          vassalJoins(X.id, Y.id);
          callAllies(Y.id, X.id);
          news(`⚔ War: ${X.short} attacks ${Y.short}`, `${X.full} (${X.pers.name}) has declared war on ${Y.full}.${allied('P', Y.id) ? ' <b>They are your ally.</b>' : ''}`, cares(X) || cares(Y));
          break;
        }
      }
    } else if (war) {
      // peace: when the war is costly, opinions soften, or one side is clearly losing and the winner is content
      const weary = ((A.lost || 0) + (B.lost || 0)) / Math.max(20, A.units + B.units);
      const p = 0.012 + weary * 0.05 + (op > -20 ? 0.03 : 0) + (A.pers.id === 'warlord' || B.pers.id === 'warlord' ? -0.01 : 0);
      const kin = sameRulerK(A.id, B.id) < 1;       // (2.0.2) two nations under one ruler: it makes them stop soon
      if (warAge(A.id, B.id) >= (kin ? 30 : WAR_MIN) && Math.random() < (kin ? Math.max(p, 0.3) : p)) {
        setWar(A.id, B.id, false); addOp(A.id, B.id, 12); A.lost = B.lost = 0;
        (A.peaceAt || (A.peaceAt = {}))[B.id] = game.time; (B.peaceAt || (B.peaceAt = {}))[A.id] = game.time;
        news(`🕊 Peace between ${A.short} and ${B.short}`, `${A.full} and ${B.full} have signed a peace.`, cares(A) || cares(B));
      }
    }
    // alliances: friends band together, especially against a shared enemy (you, perhaps)
    const both = getOp('P', A.id) < -35 && getOp('P', B.id) < -35;   // a shared dislike of you draws them together (more so in Murder mode)
    const noAl = id => !!(protOf(id) && protOf(id).lim.ally);   // (v90)
    if (!war && !noAl(A.id) && !noAl(B.id) && op > (both ? 30 / MODE().gang : MODE().smart ? 22 : 30) && Math.random() < 0.12 * Math.min(2, MODE().talk || 0.5)) {
      const alA = allianceOf(A.id), alB = allianceOf(B.id);
      if (!alA && !alB) {
        const al = makeAlliance(A.id, B.id);
        news(`🤝 ${al.name[4].toUpperCase() + al.name.slice(5)} founded`, `${A.full} and ${B.full} have formed ${al.name}${both ? ', and neither of them likes you' : ''}.`, both || cares(A) || cares(B));
      } else if (alA && !alB && !alA.members.includes('P') && getOp(alA.leader, B.id) > 25) { joinAlliance(alA, B.id); news(`🤝 ${B.short} joins ${alA.name}`, `${B.full} has joined ${alA.name}.`, cares(B)); }
      else if (alB && !alA && !alB.members.includes('P') && getOp(alB.leader, A.id) > 25) { joinAlliance(alB, A.id); news(`🤝 ${A.short} joins ${alB.name}`, `${A.full} has joined ${alB.name}.`, cares(A)); }
    }
    // a falling-out: members who have come to hate each other leave
    if (allied(A.id, B.id) && op < -25) {
      const quitter = A.pers.aggression > B.pers.aggression ? A : B;
      leaveAlliance(quitter.id);
      news(`💔 ${quitter.short} walks out`, `${quitter.full} has left its alliance after a falling-out.`, cares(quitter));
    }
    // trade: friends swap what they have plenty of, and like each other more for it
    if (!war && op > 15 && Math.random() < 0.2 && A.stock && B.stock && !tradeBanned(A.id, B.id)) {   // (embargoes and protectorate terms: v90)
      const r = RESOURCES[(Math.random() * RESOURCES.length) | 0], give = A.stock[r] > B.stock[r] ? A : B, get = give === A ? B : A, n = Math.min(30, (give.stock[r] - get.stock[r]) / 3);
      if (n > 5 && r !== 'gold') { const pay = Math.min(Math.max(0, get.stock.gold || 0), n * mktPrice(r)); get.stock.gold -= pay; give.stock.gold = (give.stock.gold || 0) + pay; }   // (round 30: the buyer pays the market price in gold, as far as it can)
      if (n > 5) { give.stock[r] -= n; if (n > 12 && game.shipments.length < 8) shipGoods({ side: give.id }, { side: get.id }, { [r]: n }, { maxExp: 20000 });   /* (1.81: 20,000, was 60,000) (a short search for the way: two nations' cargo is only a picture on the map; a long one could hold the game up for half a second) */ else get.stock[r] += n; addOp(A.id, B.id, 1.5); for (const [X, Y] of [[A, B], [B, A]]) (X.trades || (X.trades = {}))[Y.id] = ((X.trades || {})[Y.id] || 0) + 0.5; }
    }
  }
}
// (1.58) a dumb nation and another nation: it starts a fight now and then (the other may, by its own nature, if real);
// every war with a dumb nation fizzles out after a few minutes
// (1.83, owner: no news of the grey nations' wars, unless an ally of yours is in one)
function dumbPair(A, B, war, touch) {
  const D = CFG.dumb, key = pairKey(A.id, B.id), W2 = game.dumbWars || (game.dumbWars = {});
  if (!war) {
    if (!touch || !MODE().war) return;
    for (const [X, Y] of [[A, B], [B, A]]) {
      if (truced(X, Y) || !canReach(X, Y)) continue;
      if (protOf(X.id) && (protOf(X.id).lim.war || protOf(X.id).r === Y.id)) continue;
      if (vassalHeld(X.id, Y.id)) continue;                // (1.62)
      const p = X.dumb ? D.npcWar * MODE().aiWars : MODE().aiWars * X.pers.aggression * 0.45 * 0.5;
      if (Math.random() < p * sameRulerK(X.id, Y.id)) {
        setWar(X.id, Y.id, true);
        vassalJoins(X.id, Y.id);
        W2[key] = game.time + D.warLen[0] + Math.random() * (D.warLen[1] - D.warLen[0]);
        callAllies(Y.id, X.id);
        if (allied('P', X.id) || allied('P', Y.id)) news(`⚔ War: ${X.short} attacks ${Y.short}`, `${X.full} has fallen upon ${Y.full}.${allied('P', Y.id) ? ' <b>They are your ally.</b>' : ''}`, true);
        return;
      }
    }
    return;
  }
  if (W2[key] == null) W2[key] = game.time + D.warLen[0] + Math.random() * (D.warLen[1] - D.warLen[0]);
  if (sameRulerK(A.id, B.id) < 1) W2[key] = Math.min(W2[key], game.time + 60);
  if (game.time > W2[key]) {
    setWar(A.id, B.id, false); delete W2[key]; A.lost = B.lost = 0;
    (A.peaceAt || (A.peaceAt = {}))[B.id] = game.time; (B.peaceAt || (B.peaceAt = {}))[A.id] = game.time;
    if (allied('P', A.id) || allied('P', B.id)) news(`🕊 ${A.short} and ${B.short} stop fighting`, `The war between ${A.full} and ${B.full} has fizzled out.`, true);
  }
}
const OVERSEAS_MIN = 150;   // (1.64.1, AI's number) the land a nation needs before it founds colonies overseas
// boxed in with nowhere left to grow: a nation with ships sends settlers across the water
function aiOverseas(n) {
  if (!n.R.has('sailing') || n.people < 120 || (n.stuck || 0) < 4 || Math.random() > 0.15) return;
  // (1.64.1) not a nation at war or down to a remnant (a friend's game: dying nations popped up far away)
  if (n.tiles < OVERSEAS_MIN || warsOf(n.id).length) return;
  const home = idx(clamp(Math.floor(n.lx), 0, W - 1), clamp(Math.floor(n.ly), 0, H - 1));
  let best = -1, bd = Infinity;
  for (let k = 0; k < 500; k++) {
    const t = (Math.random() * N) | 0;
    if (!freeLand(t) || biome[t] !== GRASS || depositOf[t] >= 0) continue;
    const x = t % W, y = (t / W) | 0;
    let clear = true;
    for (let dy = -8; dy <= 8 && clear; dy += 2) for (let dx = -8; dx <= 8 && clear; dx += 2) { if (!inb(x + dx, y + dy)) continue; const j = idx(x + dx, y + dy); if (owner[j] || aiOf[j]) clear = false; }
    if (!clear) continue;
    const d = Math.hypot(x - n.lx, y - n.ly);
    if (d < bd && d < 260 && waterBetween(home, t)) { bd = d; best = t; }   // (1.64.1) across the water, as the news says
  }
  if (best < 0) return;
  const bx = best % W, by = (best / W) | 0;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { if (dx * dx + dy * dy > 17 || !inb(bx + dx, by + dy)) continue; const t = idx(bx + dx, by + dy); if (freeLand(t)) aiClaim(n, t); }
  placeBuilding(best, 'settlement'); game.bldDirty = true;
  n.people -= 30; n.stuck = 0;
  if (n.tiles && Math.hypot(bx - spawn.x, by - spawn.y) < 200) news(`⛵ ${n.short} settles overseas`, `${n.full} has founded a colony across the water.`, false);
}

// ---------- offers: a nation comes to you ----------
function offerTo(n, title, body, yes, no, yesLabel = 'Accept', noLabel = 'Decline', expire = null, counter = null) {
  const btns = [{ label: yesLabel, cls: 'go', act: yes }];
  // countering: their offer goes into your panel with them, for you to change and send back (or a draft of your own)
  btns.push({ label: 'Counter…', act: counter || (() => { dipMsg = `<span class="d">↔ Countering ${n.short}'s offer (${title.replace(/<[^>]+>/g, '')}): set your terms and send them.</span>`; openDiplomacy(n); }) });
  btns.push({ label: noLabel, act: no || (() => {}) });
  notify(`${n.short}: ${title}`, body, btns, expire);
}
const resWord = (o) => Object.entries(o).filter(([, v]) => v >= 1).map(([r, v]) => `${Math.round(v)} ${r}`).join(' and ');
function aiOffers() {
  const C0 = activeCountry();
  if (!C0 || document.querySelectorAll('#notes .nbtns').length >= 2) return;   // don't pile offers up
  const near = n => game.countries.some(c => c.alive && c.tiles && Math.hypot(c.lx - n.lx, c.ly - n.ly) < 260);
  // on Easy only the nations you've dealt with come to you; on Hard they take the initiative more
  const live = game.nations.filter(n => n.alive && n.tiles && !n.human && !n.dumb && !fooled(n.id) && (n.knowsP || !nationsSeek()) && (MODE().talk > 0 || n.engaged) && (touchesYou(n) || near(n) || Math.abs(getOp('P', n.id)) > 20 || allied('P', n.id)));
  if (!live.length) return;
  const n = live[(Math.random() * live.length) | 0], op = getOp('P', n.id), C = nearestDomain(n.lx, n.ly) || C0;
  if (game.time - (n.offerAt ?? -999) < 420 / Math.max(0.7, MODE().talk || 1)) return;   // each nation proposes something only every 7 minutes or so
  const mine = allianceOf('P'), theirs = allianceOf(n.id);
  const ideas = [];
  // peace, with something to sweeten it, from a nation that's losing
  if (n.hostile && ((n.lost || 0) > n.units * 0.6 || n.units < aiUnitCap(n) * 0.2)) ideas.push('peace');
  // tribute: a strong, aggressive neighbour that doesn't like you
  const needs = aiNeeds(n);
  if (!n.hostile && touchesYou(n) && needs.length && !treaty('nonagg', n.id) && ['warlord', 'raider', 'opportunist'].includes(n.pers.id) && op < 10 && n.units * unitStats(n.R).power > yourStrength() * 1.3) ideas.push('demand');
  if (!n.hostile && op > -30 && n.stock && !tradeBlock(n) && needs.some(([r]) => C.res[r] > 40)) ideas.push('trade');   // only for what it needs (and not when you may not trade: 1.55)
  if (!n.hostile && touchesYou(n) && op > 0 && !treaty('nonagg', n.id) && fearOf(n) > 1.2 && n.pers.id !== 'warlord') ideas.push('nonagg');
  if (!n.hostile && op > 10 && n.stock && game.standAsk !== 'never' && !tradeBlock(n) && !(game.standing || []).some(o => o.n === n.id) && needs.some(([r]) => r !== 'gold' && C.res[r] > lowOf(C, r) * 3)) ideas.push('standing');
  if (!n.hostile && op > 25 && !treaty('research', n.id) && (n.pers.id === 'scholar' || Math.random() < 0.3)) ideas.push('research');
  if (!n.hostile && op > 50 && !allied('P', n.id) && !(mine && theirs)) ideas.push('ally');
  if (allied('P', n.id)) { const foe = game.nations.find(m => m.alive && atWar(n.id, m.id) && !m.hostile && !allied('P', m.id)); if (foe) ideas.push('help:' + foe.id); }
  // v90: the new demands, from a strong nation that doesn't like you; and a winning enemy may demand you become its protectorate
  if (!n.hostile && op < 10 && !backedOff(n.id) && n.units * unitStats(n.R).power > yourStrength() * 1.3 && ['warlord', 'raider', 'opportunist', 'expander'].includes(n.pers.id) && !(protOf(n.id) && protOf(n.id).r === 'P')) ideas.push('dem2');
  if (n.hostile && !protOf('P') && powerRatio(n.id, 'P') >= 2.2) ideas.push('force');
  if (!ideas.length) return;
  const idea = ideas[(Math.random() * ideas.length) | 0];
  n.offerAt = game.time;
  if (idea === 'trade') {
    // they ask only for what they need (and you have), and pay with what they have most of; friends drive softer bargains
    const want = needs.map(([r]) => r).find(r => C.res[r] > 40);
    const theirs2 = RESOURCES.filter(r => r !== want && r !== 'iron' && !needs.some(([q]) => q === r) && (r !== 'uranium' || n.R.has('fission'))).sort((a, b) => (n.stock[b] || 0) * PRICE[b] - (n.stock[a] || 0) * PRICE[a])[0];
    if (!theirs2 || !want || (n.stock[theirs2] || 0) < 40) return;
    const need = needs.find(([r]) => r === want)[1];
    const giveN = Math.floor(Math.min(n.stock[theirs2] * 0.5, 120)), value = giveN * PRICE[theirs2] * (op > 30 ? 1.15 : op > 0 ? 1 : 0.85);
    const askN = Math.floor(Math.min(C.res[want] * 0.6, value / PRICE[want], need * 1.2));
    if (giveN < 10 || askN < 5) return;
    offerTo(n, 'a trade', `${n.full} offers <b>${giveN} ${theirs2}</b> for <b>${askN} ${want}</b> from ${C.short}.`, () => {
      if (C.res[want] < askN) return toast(`${C.short} no longer has ${askN} ${want}`);
      C.res[want] -= askN; n.stock[theirs2] -= giveN; addOp('P', n.id, 6);
      shipGoods({ side: n.id }, { side: 'P', C }, { [theirs2]: giveN }); shipGoods({ side: 'P', C }, { side: n.id }, { [want]: askN });
      (n.trades || (n.trades = {})).P = (n.trades.P || 0) + 3;
      toast(`Trade agreed with ${n.short}: ${giveN} ${theirs2} is on its way`);
    }, () => addOp('P', n.id, -1), 'Accept', 'Decline', null, () => {
      TR.give = { [want]: askN }; TR.get = { [theirs2]: giveN }; TR.mkt = false;
      showTrade(n.id); TR.msg = `${n.short} offered ${giveN} ${theirs2} for ${askN} ${want}: change it and propose.`; trDraw();
    });
  } else if (idea === 'standing') {
    // a standing order: they'd take a good of yours whenever they run low on it, paying the market price in gold
    const r = needs.map(([q]) => q).find(q => q !== 'gold' && C.res[q] > lowOf(C, q) * 3);
    if (!r) return;
    const amt = Math.max(10, Math.round(Math.min(natWant(n, r), C.res[r] * 0.1) / 10) * 10);
    offerTo(n, 'a standing order', `${n.full} asks for a <b>standing order</b>: whenever they run low on ${r}, ${C.short} sends them <b>${amt} ${r}</b>, and they pay the market price in gold (now about ${fmtG(amt * mktPrice(r))} gold). Either of you can cancel it at any time.`, () => {
      addStanding(n, C, {}, { [r]: amt }, true, 'them'); addOp('P', n.id, 4);
      toast(`Standing order with ${n.short} agreed`);
    }, () => addOp('P', n.id, -1), 'Agree', 'Decline', null, () => { TR.give = { [r]: amt }; TR.get = {}; TR.mkt = true; showTrade(n.id); });
  } else if (idea === 'ally') {
    const join = theirs && !mine;
    offerTo(n, join ? `join ${theirs.name}?` : 'an alliance?', join ? `${n.full} invites you into ${theirs.name}. Allies come to each other's aid, and a betrayal is never forgotten.`
      : mine ? `${n.full} asks to join ${mine.name}.` : `${n.full} proposes an alliance with you.`, () => {
      if (join) joinAlliance(theirs, 'P'); else if (mine) joinAlliance(mine, n.id); else makeAlliance('P', n.id);
      addOp('P', n.id, 10); toast(`You and ${n.short} are now allies.`);
      if (cmdOpen) updateCmdMenu();
    }, () => addOp('P', n.id, -4));
  } else if (idea === 'nonagg' || idea === 'research') {
    offerTo(n, idea === 'nonagg' ? 'a non-aggression treaty?' : 'a research pact?', `${n.full} proposes a ${TREATY[idea].name.toLowerCase()} for ${Math.round(TREATY[idea].T / 60)} minutes. ${TREATY[idea].desc}`, () => {
      signTreaty(n, idea); toast(`${TREATY[idea].name} with ${n.short} signed.`);
    }, () => addOp('P', n.id, -2), 'Sign', 'Decline');
  } else if (idea === 'peace') {
    const gift = {};
    for (const r of ['iron', 'stone', 'wood']) if ((n.stock[r] || 0) > 30) gift[r] = Math.floor(n.stock[r] * 0.3);
    offerTo(n, 'peace?', `${n.full} has had enough of the war and asks for peace${resWord(gift) ? `, offering ${resWord(gift)}` : ''}.`, () => {
      setWar('P', n.id, false); n.lost = 0; addOp('P', n.id, 12);
      for (const r in gift) n.stock[r] -= gift[r];
      if (boxSum(gift)) shipGoods({ side: n.id }, { side: 'P', C }, gift);
      toast(`Peace with ${n.short}.`);
    }, () => addOp('P', n.id, -3), 'Make peace', 'Fight on');
  } else if (idea === 'demand') {
    const need = needs.find(([q]) => C.res[q] > 60);   // they demand what they're short of
    if (!need) return;
    const r = need[0], amt = Math.floor(Math.min(C.res[r] * 0.35, 150, need[1] * 1.3));
    if (amt < 15) return;
    let answered = false;
    const refuse = () => {
      if (answered) return; answered = true;
      addOp('P', n.id, -15);
      if (Math.random() < 0.45 && !n.hostile && !treaty('nonagg', n.id) && !peaceHolds(n)) { setWar('P', n.id, true); n.warSince = game.time; toast(`${n.full} takes your refusal as an insult and declares war!`); callAllies('P', n.id); }
      else toast(`${n.short} grumbles, but backs down for now.`);
    };
    offerTo(n, 'a demand', `${n.full} (${n.pers.name}) demands <b>${amt} ${r}</b> from ${C.short}, "for the sake of peace". Refusing may mean war.`, () => {
      if (answered) return; answered = true;
      const pay = Math.min(amt, C.res[r]); C.res[r] -= pay; addOp('P', n.id, 8);
      if (pay > 0) shipGoods({ side: 'P', C }, { side: n.id }, { [r]: pay });
      toast(`You paid ${n.short} ${Math.round(pay)} ${r}.`);
    }, refuse, 'Pay', 'Refuse', refuse, () => {      // offer less: they take it if it's at least half, or it's a refusal
      if (answered) return;
      setTimeout(refuse, 30000);                   // the question is still theirs: left unanswered (the dialog closed, or ignored), it's a refusal
      const less = Math.floor(amt / 2);
      showModal(`<div class="md-title">Counter ${n.short}'s demand</div><div class="md-body">They demand ${amt} ${r}. Offer: <input id="dm-n" type="number" min="0" max="${amt}" value="${less}"> ${r}<br><span class="d">They may take less if it's enough; if not, it counts as a refusal.</span></div>`,
        [{ label: 'Send', cls: 'go', act: () => {
          if (answered) return;
          const k = Math.max(0, Math.floor(+document.getElementById('dm-n')?.value || 0));
          answered = true;
          if (k >= amt * (0.45 + Math.random() * 0.2) && C.res[r] >= k) { C.res[r] -= k; addOp('P', n.id, 3); if (k > 0) shipGoods({ side: 'P', C }, { side: n.id }, { [r]: k }); notify(`✓ ${n.short} takes ${k} ${r}`, 'They grumble, but accept.'); }
          else { answered = false; refuse(); }
        } }, { label: 'Refuse', act: refuse }]);
    });
  } else if (idea === 'dem2') { aiDemandYou(n, C);
  } else if (idea === 'force') { aiForceProt(n);
  } else if (idea.startsWith('help:')) {
    const foe = game.nations[+idea.slice(5)];
    offerTo(n, 'a call for help', `Your ally ${n.full} is at war with ${foe.full} and asks you to join in.`, () => {
      if (!foe.alive || !n.alive) return toast('That war is already over.');
      setWar('P', foe.id, true); foe.warSince = game.time; addOp('P', foe.id, -35); addOp('P', n.id, 15); callAllies(foe.id, 'P');
      toast(`You declared war on ${foe.short} alongside ${n.short}.`);
    }, () => addOp('P', n.id, -10), 'Declare war', 'Stay out');
  }
}
// once a frame, from the home tick
function stepNationsWorld(dt) {
  if (mpGuest()) return;                           // the host's game makes the nations' decisions
  borderTimer += dt; dipTimer += dt; offerTimer += dt;
  if (borderTimer > 15) { borderTimer = 0; borderJob = null; if (!aiBorders.size && !aiGap.size) scanAiBorders(); else borderJob = null, scanAiBorders(false); }
  else if (borderJob) scanAiBorders(false);
  if (dipTimer > 6) {
    dipTimer = 0;
    driftOpinions();
    stepRelations(true);                           // (a round cut short, as after a very long step, is finished first)
    aiRelations();
    aiBattles();
    for (const n of game.nations) if (n.alive && n.tiles && !n.human) aiOverseas(n);
  }
  stepRelations();
  stepKings();
  if (offerTimer > 100 + Math.random() * 60) { offerTimer = 0; if (game.started && !game.over) aiOffers(); }   // now and then, not all the time
}
