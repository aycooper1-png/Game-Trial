'use strict';
// Game Trial · js/07-research-buildings-imports.js · Research and the university; fuel; gun ranges; buildings and sites; route finding; bridges (building one); imports between territories and worlds; which way goods go.
// Part 7 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
// The next tech is picked among the earliest ones open to you, leaning toward what your land produces.
// ======================================================================
const TECH = Object.fromEntries(CFG.techs.map((t, k) => [t.id, { ...t, k }]));
const isUnlocked = type => { const t = CFG.buildings[type].tech; return !t || game.research.done.has(t); };
// a game saved before round 30's new techs: the ones that now sit inside chains it had already passed are filled in
// (owner: techs already researched stay), so nothing it had is lost: Steam or Gunpowder bring Mechanics, Steam brings
// Railways (trains came with it), Reusable Rockets bring Orbital Mechanics
function techMigrate(R) {
  if (R.has('steam') || R.has('gunpowder')) R.add('mechanics');
  if (R.has('steam')) R.add('railways');
  if (R.has('reusable')) R.add('orbital');
  return R;
}
const techCost = (R, id) => CFG.research.base * CFG.research.slow * Math.pow(CFG.research.growth, R.size) * ((id && TECH[id] && TECH[id].costMult) || 1);   // a few techs cost several times more; all 2.5x slower (owner)
// Mechanics and everything built on it need a working university (owner: the hurdle out of the middle ages)
const UNI_GATE = new Set(['mechanics']);
for (let grew = true; grew;) { grew = false; for (const t of CFG.techs) if (!UNI_GATE.has(t.id) && t.req.some(q => UNI_GATE.has(q))) { UNI_GATE.add(t.id); grew = true; } }
// your university: is it standing and paid for right now?
const myUni = () => byType('university').find(q => q.type === 'university' && owner[q.i] && !underway(q));
// (the university may stand on any world: its own world's step pays for it and notes when it last did)
let uniPaidAt = -99;
const uniWorks = () => game.time - uniPaidAt < 0.5;
const anyUni = () => WORLDS.some(P => (P.id === WORLD || worldGenerated(P.id)) && onWorld(P.id, () => byType('university').some(q => q.type === 'university' && owner[q.i])));
// a university's upkeep (owner, round 30): in proportion to the realm's size, income and progress, for you and every
// nation alike, so a smaller or poorer realm pays less. Worked out from the game alone: a share of the realm's own gold
// income and wheat SURPLUS (owner, 2026-12-03: "a mix": what's left after people, haulers and troops have eaten, and a
// little cheaper), bigger the further along the tech tree it is (7.5% at the start, 22.5% with every tech), times its size
// against the average realm on the map (an average realm x1, half the average about x0.67, twice about x1.33, never past x2)
const UNI_COST = { base: 0.075, prog: 0.15 };       // (AI's numbers; were 0.1 and 0.2 on all income before 2026-12-03)
const TECH_N = CFG.techs.length;
function uniShare(land, techs) {
  let sum = land, k = 1;
  for (const n of game.nations) if (n.alive && n.tiles) { sum += n.tiles; k++; }
  const avg = sum / k;
  return (UNI_COST.base + UNI_COST.prog * clamp(techs / TECH_N, 0, 1)) * (avg > 0 ? 2 * land / (land + avg) : 1);
}
// your bill a second, worked out every 2 s from all your territories on every world: { gold, wheat, share }
let uniBillAt = -99, uniBillV = { gold: 0, wheat: 0, share: 0 };
function uniBill() {
  if (game.time - uniBillAt < 2 && game.time >= uniBillAt) return uniBillV;
  uniBillAt = game.time;
  let land = 0, gold = 0, wheat = 0;
  forWorlds(() => { for (const c of game.countries) if (c.alive) { land += c.tiles || 0; gold += Math.max(0, (c.prod || {}).gold || 0); wheat += Math.max(0, ((c.prod || {}).wheat || 0) - c.people * CFG.wheat.perPerson - (c.feedWheat || 0)); } });
  const share = uniShare(land, game.research.done.size);
  return (uniBillV = { gold: gold * share, wheat: wheat * share, share });
}
const perSec = v => (v >= 10 ? Math.round(v) : v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100);
// paying it (owner, 2026-12-03): every territory of yours on its world chips in, each by its share of the stock. Gold must
// be paid in full; wheat may run short: the research bonus shrinks with the share of the wheat paid (all of it: +15%, half:
// +7.5%), and it closes only when the gold runs out or under half the wheat comes in. Closed, it reopens once they hold
// UNI_REOPEN seconds of the gold and of half the wheat (so it doesn't flick open and shut). The owner can also close it by
// hand (game.uniOff): no upkeep, no research from Mechanics on. The "closed" notice: at most once a minute (owner).
const UNI_REOPEN = 20, UNI_TELL = 60;
let uniToldAt = -1e9, uniWheatK = 1;                // uniWheatK: the share of the wheat bill paid lately (0.5 to 1)
const uniBonus = () => 1 + (CFG.research.uni - 1) * uniWheatK;
function setUniOn(on) { game.uniOff = !on; const u = myUni(); if (u && !on) u.unpaid = false; }
function stepUniversity(dt) {
  const u = myUni(), C = u && countryAt(u.i);
  if (!u || !C || game.uniOff) return;
  const B = uniBill(), pay = game.countries.filter(c => c.alive);
  let hg = 0, hw = 0;
  for (const c of pay) { hg += Math.max(0, c.res.gold); hw += Math.max(0, c.res.wheat); }
  const need = u.unpaid ? UNI_REOPEN : dt;
  const wheatK = B.wheat > 0 ? clamp(hw / (B.wheat * need), 0, 1) : 1;
  if (hg >= B.gold * need && wheatK >= 0.5) {
    const wPay = Math.min(B.wheat * dt, hw);
    for (const c of pay) {
      const fg = hg > 0 ? Math.max(0, c.res.gold) / hg : 0, fw = hw > 0 ? Math.max(0, c.res.wheat) / hw : 0;
      c.res.gold -= B.gold * dt * fg; c.res.wheat -= wPay * fw;
      c.rates.gold -= B.gold * fg; c.rates.wheat -= (dt > 0 ? wPay / dt : 0) * fw;
    }
    const k = B.wheat > 0 ? clamp(wPay / (B.wheat * dt), 0, 1) : 1;
    uniWheatK += (k - uniWheatK) * Math.min(1, dt / 5);   // (smoothed over a few seconds)
    uniPaidAt = game.time;
    if (u.unpaid) { u.unpaid = false; uniWheatK = Math.max(uniWheatK, 0.5); if (game.time - uniToldAt < UNI_TELL) toast('Your university has reopened.'); }
  } else if (!u.unpaid) {
    u.unpaid = true;
    if (game.time - uniToldAt >= UNI_TELL || game.time < uniToldAt) {
      uniToldAt = game.time;
      const why = hg < B.gold * need ? `${perSec(B.gold)} gold a second` : `even half of its ${perSec(B.wheat)} wheat a second`;
      notify('🎓 Your university has closed', `Your territories${WORLD ? ' here' : ''} can't pay ${why}. Research from Mechanics on stops until they can, then it reopens by itself.`);
    }
  }
}
// a nation's university: the same rules as yours (owner: "the playing field should always be equal"): it has one once it
// knows Irrigation, and pays the same share of its own income (its treasury and its harvest); gold in full, wheat at least
// half (its bonus shrinks with it); when it can't, it closes
function stepNationUni(n, dt) {
  n.uni = false;
  if (!n.R.has('irrigation') || !n.stock) return;
  const sh = uniShare(n.tiles || 0, n.R.size), g = (n.tiles || 0) * 0.0002 * sh * dt, w = (n.tiles || 0) * 0.0012 * sh * dt;
  const hw = n.stock.wheat || 0;
  if ((n.stock.gold || 0) < g || hw < w / 2) return;
  const wp = Math.min(w, hw);
  n.stock.gold -= g; n.stock.wheat -= wp; n.uni = w > 0 ? wp / w : 1;
}
// what a tech does, in a few words: the buildings it opens, its effects, the unit it brings
function techSummary(id) {
  const parts = [];
  const blds = Object.values(CFG.buildings).filter(b => b.tech === id).map(b => b.name);
  if (blds.length) parts.push('Unlocks ' + blds.join(', '));
  const fx = CFG.techFx[id];
  if (fx && fx.note) parts.push(fx.note);
  const u = CFG.units.find(q => q.tech === id);
  if (u) parts.push(`Your bases now train ${u.name}`);
  return parts.join(' · ');
}
// how much a player leans on each resource: its output (and a little of its stock), as shares of the total
function resourceProfile() {
  const p = resBox();
  for (const c of game.countries) if (c.alive) for (const r in p) p[r] += (c.prod[r] || 0) + Math.max(0, c.res[r] || 0) * 0.002;
  const tot = boxSum(p) || 1;
  for (const r in p) p[r] /= tot;
  return p;
}
// The open techs are those whose requirements you know. Only the earliest era (and the one after it) are in
// reach, so progress follows history. Among those, the one using what you have most wins; a tech whose
// resources you don't have only goes first when nothing else makes sense.
function pickTech(R, score, uni = true) {
  const open = CFG.techs.filter(t => !R.has(t.id) && t.req.every(q => R.has(q)) && (uni || !UNI_GATE.has(t.id)));
  if (!open.length) return null;
  const minEra = Math.min(...open.map(t => t.era));
  let best = null, bs = -Infinity;
  for (const t of open) {
    if (t.era > minEra + 1) continue;
    const sc = score(t) - 0.3 * (t.era - minEra) - TECH[t.id].k * 0.001;
    if (sc > bs) { bs = sc; best = t; }
  }
  return best ? best.id : null;
}
function playerTechScore() {
  const P = resourceProfile();
  return t => Math.max(...t.uses.map(r => P[r] || 0));
}
// ---------- fuel: a domain with no oil can't use the techs that burn it ----------
// trucks fall back to carriages, steamships to sail (before Petroleum they burn wood), planes stay grounded
const FUEL_TECHS = ['automobile', 'armor'];
const techCache = new Map();
function techIn(C) {
  const R = game.research.done;
  if (!C) return R;
  const noShip = R.has('steam') && (R.has('petroleum') ? C.noOil : C.noWood);
  if (!C.noOil && !noShip) return R;
  const key = [...R].join(',') + (C.noOil ? '|o' : '') + (noShip ? '|s' : '');
  if (!techCache.has(key)) {
    const S = new Set(R);
    if (C.noOil) for (const t of FUEL_TECHS) S.delete(t);
    if (noShip) S.delete('steam');
    techCache.set(key, S);
  }
  return techCache.get(key);
}
// your army as a whole: motorized troops and tanks need oil somewhere in the empire
let empireOil = 1;
function unitTech() {
  const R = game.research.done;
  if (empireOil >= 0.5 || !FUEL_TECHS.some(t => R.has(t))) return R;
  const key = [...R].join(',') + '|units';
  if (!techCache.has(key)) { const S = new Set(R); for (const t of FUEL_TECHS) S.delete(t); techCache.set(key, S); }
  return techCache.get(key);
}
// the gold in your treasury boosts research, troop training and your troops' strength (with diminishing returns)
const treasury = () => game.countries.reduce((t, c) => t + (c.alive ? Math.max(0, c.res.gold || 0) : 0), 0);
function goldBoost(g = game.debug ? 0.5 : (game.goldStock ?? treasury()) / CFG.gold.perRate) {
  const G = CFG.gold, r = Math.sqrt(Math.max(0, g));
  return { train: Math.min(G.trainMax, G.train * r), power: Math.min(G.powerMax, G.power * r), research: g * CFG.research.goldPts };
}
// troops: the newest kind your techs allow, and how strong, tough and fast they are (yours get the gold bonus)
// ---------- guns: range ----------
// Each gun tech lets troops shoot from further off (and guns on buildings reach further and hit harder). In a fight,
// the side that outranges the other hits it while it closes in, and takes less in return.
const GUN_RANGE = { gunpowder: 1, firearms: 2, armor: 1, electronics: 1.5, computing: 1.5, cais: 2 };   // tiles added by each
const gunRange = (R = game.research.done) => { let r = 0; for (const t in GUN_RANGE) if (R.has(t)) r += GUN_RANGE[t]; return r; };
const gunTechs = (R = game.research.done) => Object.keys(GUN_RANGE).filter(t => R.has(t)).length;
const gunMult = (R = game.research.done) => 1 + 0.15 * gunTechs(R);   // guns on buildings: reach and firepower
const techOfTile = i => (aiOf[i] ? game.nations[aiOf[i] - 1].R || new Set() : game.research.done);
const turretRange = b => CFG.turret.range * gunMult(techOfTile(b.i));
const shellRange = b => CFG.weapons.shell.range * gunMult(techOfTile(b.i));
// the edge one side's range gives it over the other: + for us, - for them (at most +-45%)
const rangeEdge = (ours, theirs) => clamp((ours - theirs) * 0.07, -0.45, 0.45);
function unitStats(R = unitTech()) {
  let hp = 1, atk = 1, speed = CFG.military.speed, type = CFG.units[0];
  for (const id of R) {
    const fx = CFG.techFx[id] && CFG.techFx[id].unit;
    if (fx) { hp *= fx.hp || 1; atk *= fx.atk || 1; speed *= fx.speed || 1; }
  }
  for (const u of CFG.units) if (!u.tech || R.has(u.tech)) type = u;
  const mine = R === game.research.done || R === unitTech();
  if (mine) { const g = goldBoost().power; hp *= 1 + g; atk *= 1 + g; }
  return { hp, atk, speed, type, power: hp * atk, helm: type.helm, range: gunRange(R) };
}
// bases and fortresses hold more, and bases train faster, the more you know
function techFactor(R) {
  let m = 1 + 0.05 * R.size;
  for (const id of R) m += (CFG.techFx[id] && CFG.techFx[id].capMult) || 0;
  return m;
}
const garrisonCap = b => Math.round((b.type === 'fort' ? CFG.military.fortCap : CFG.military.baseCap) * techFactor(game.research.done)) * (b.type === 'settlement' ? 3 : 1);   // troops staying in a settlement (no fortress or base left) fit
function researchTick(dt, gold) {
  const RS = game.research;
  const uni = uniWorks();
  if (RS.cur && UNI_GATE.has(RS.cur) && !uni) RS.cur = null;   // (no working university: back to what can be learned without one)
  if (!RS.cur) { RS.cur = pickTech(RS.done, playerTechScore(), uni); if (!RS.cur) { RS.rate = 0; RS.blocked = !uni && CFG.techs.some(t => !RS.done.has(t.id) && t.req.every(q => RS.done.has(q))); if (RS.blocked && !(game.time < (RS.uniCheck || 0))) { RS.uniCheck = game.time + 2; RS.hasUni = anyUni(); } return; } }
  RS.blocked = false;
  RS.rate = (researchPeople() + stationPeople() * CFG.station.research) * CFG.research.perPerson * pactBoost() * (uni ? uniBonus() : 1) * (RS.done.has('printing') ? CFG.research.printing : 1);   // people in space are all scientists; research pacts, the university and printing help
  RS.rate *= climResearchK();                     // a comet in the sky
  RS.gold = goldBoost(gold).research;
  RS.pts += (RS.rate + RS.gold) * dt;
  const cost = techCost(RS.done, RS.cur);
  if (RS.pts >= cost) { RS.pts -= cost; completeTech(RS.cur); }
}
function completeTech(id, quiet = false) {
  const RS = game.research, t = TECH[id];
  RS.done.add(id); RS.cur = null;
  graphVer++;
  if (id === 'petroleum') { revealOil('oil'); game.bldDirty = true; }
  if (id === 'fission') { revealOil('uranium'); game.bldDirty = true; }
  if (id === 'electronics') { revealOil('silicon'); revealOil('cobalt'); game.bldDirty = true; }
  if (quiet) return;
  notify(`🔬 ${t.name} discovered`, techSummary(id));
  if (id === 'spaceflight' && !myStations().length) setTimeout(() => notify('★ Next step: a space station', byType('pad').some(b => b.type === 'pad' && owner[b.i]) ? 'Open your launch pad (it is glowing) and press “Build a space station”. Its rocket flies itself into orbit.' : 'Build a launch pad (Build menu, Space). Once its rocket is fuelled, press “Build a space station” on the pad. It flies itself into orbit.'), 600);
  RS.cur = pickTech(RS.done, playerTechScore(), uniWorks());
  if (buildOpen) renderBuildMenu();
}
// research progress as a share of the current tech
const researchFrac = () => { const RS = game.research; return RS.cur ? clamp(RS.pts / techCost(RS.done, RS.cur), 0, 1) : 1; };

// ---------- route finding ----------
const gScore = new Float32Array(N), cameFrom = new Int32Array(N);
const seen = new Int32Array(N), closed = new Int32Array(N);
let stampN = 0;

// cheapest land route from a new station to the nearest existing one (A*, 8 directions)
function railPath(start, targets, maxLen = CFG.railMaxLength) {
  const st = ++stampN;
  const tset = new Set(targets);
  const tx = targets.map(t => t % W), ty = targets.map(t => (t / W) | 0);
  const h = i => {
    const x = i % W, y = (i / W) | 0;
    let m = Infinity;
    for (let k = 0; k < tx.length; k++) {
      const dx = Math.abs(x - tx[k]), dy = Math.abs(y - ty[k]);
      const d = Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
      if (d < m) m = d;
    }
    return m;
  };
  const heap = new MinHeap();
  seen[start] = st; gScore[start] = 0; cameFrom[start] = -1;
  heap.push(start, h(start));
  while (heap.size) {
    const cur = heap.pop();
    if (closed[cur] === st) continue;
    closed[cur] = st;
    if (cur !== start && tset.has(cur)) {
      const path = [];
      for (let p = cur; p !== -1; p = cameFrom[p]) path.push(p);
      return { path: path.reverse(), to: cur, weighted: gScore[cur] };
    }
    const g = gScore[cur];
    const x = cur % W, y = (cur / W) | 0;
    for (const [dx, dy, diag] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (!railable(n) || closed[n] === st) continue;
      if (diag && (!railable(idx(x + dx, y)) || !railable(idx(x, y + dy))) && !(bridgeAt[n] && bridgeAt[cur])) continue;
      // rail follows bridges over the water, and goes round towns and buildings rather than through them
      let town = building[n] && !tset.has(n) ? 2.5 : 0;
      if (!town) for (const [ax, ay] of DIRS4) { const q = nx + ax, r = ny + ay; if (inb(q, r) && building[idx(q, r)] === BLD_CODE.settlement) { town = 2; break; } }
      const ng = g + ((CFG.trackWeight[BIOME_KEY[biome[n]]] || 1.5) + town) * (diag ? 1.414 : 1);
      if (ng > maxLen) continue;
      if (seen[n] !== st || ng < gScore[n]) { seen[n] = st; gScore[n] = ng; cameFrom[n] = cur; heap.push(n, ng + h(n)); }
    }
  }
  return null;
}

// shortest sea route from a new port to the nearest existing port (BFS over ocean)
function seaPath(port, targets) {
  const st = ++stampN;
  const oceanNeighbors = t => {
    const out = [], x = t % W, y = (t / W) | 0;
    for (const [dx, dy] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (inb(nx, ny) && biome[idx(nx, ny)] === OCEAN) out.push(idx(nx, ny));
    }
    return out;
  };
  const goal = new Map();
  for (const t of targets) for (const n of oceanNeighbors(t)) goal.set(n, t);
  const q = [];
  for (const n of oceanNeighbors(port)) { seen[n] = st; cameFrom[n] = -1; gScore[n] = 1; q.push(n); }
  for (let hd = 0; hd < q.length; hd++) {
    const cur = q[hd];
    if (goal.has(cur)) {
      const path = [];
      for (let p = cur; p !== -1; p = cameFrom[p]) path.push(p);
      return { path: [port, ...path.reverse(), goal.get(cur)], to: goal.get(cur) };
    }
    if (gScore[cur] > CFG.seaMaxLength) continue;
    const x = cur % W, y = (cur / W) | 0;
    for (const [dx, dy, diag] of DIRS8) {
      const nx = x + dx, ny = y + dy;
      if (!inb(nx, ny)) continue;
      const n = idx(nx, ny);
      if (biome[n] !== OCEAN || seen[n] === st) continue;
      if (diag && biome[idx(x + dx, y)] !== OCEAN && biome[idx(x, y + dy)] !== OCEAN) continue;
      seen[n] = st; cameFrom[n] = cur; gScore[n] = gScore[cur] + 1; q.push(n);
    }
  }
  return null;
}

// a straight run of tiles from a to b (planes fly straight: this is just their track)
function straightPath(a, b) {
  const ax = a % W, ay = (a / W) | 0, bx = b % W, by = (b / W) | 0, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
  const out = [];
  for (let k = 0; k <= n; k++) out.push(idx(Math.round(ax + (bx - ax) * k / n), Math.round(ay + (by - ay) * k / n)));
  return out;
}
const linkKind = type => CFG.buildings[type] && CFG.buildings[type].link;
const LINK_NAME = { road: 'road', sea: 'sea route', rail: 'rail line', air: 'air route' };
const HUB_NAME = { road: 'caravan post', sea: 'port', rail: 'station', air: 'airport' };
// what placing a hub (port, station, airport) at tile i would link to (cached while hovering)
let planCache = { key: null, val: null };
function linkPlan(i, type) {
  const kind = linkKind(type), hubs = game.hubs[kind];
  const key = `${type}:${i}:${hubs.length}`;
  if (planCache.key === key) return planCache.val;
  let val;
  const minIn = CFG.intraLink[kind] || Infinity, Ci = countryAt(i);
  const others = hubs.filter(t => t !== i && owner[t] && (kind === 'sea' || kind === 'air' || landGroup(t) === landGroup(i)) &&
    (countryAt(t) !== Ci || Math.hypot(t % W - i % W, ((t / W) | 0) - ((i / W) | 0)) >= minIn));   // inside one domain: only far apart
  if (!hubs.length) val = { note: `Your first ${HUB_NAME[kind]}: it links up when you build a second one in another domain, or far away in this one` };
  else if (!others.length) val = { note: kind === 'road' || kind === 'rail' ? `No other ${HUB_NAME[kind]} on this landmass. Use ports to cross water.` : `No other ${HUB_NAME[kind]} to link to yet` };
  else if (kind === 'air') {
    val = { routes: others.map(t => ({ path: straightPath(i, t), to: t })), tiles: 0, extra: null };
    val.tiles = Math.round(Math.min(...val.routes.map(r => r.path.length)));
  } else if (kind === 'sea') {
    const r = seaPath(i, others);
    val = r ? { routes: [{ path: r.path, to: r.to }], tiles: r.path.length, extra: null } : { note: 'No sea route to your other ports' };
  } else {
    const max = kind === 'road' ? CFG.railMaxLength * 1.4 : CFG.railMaxLength * 1.6;
    const r = railPath(i, others, max);
    if (!r) val = { note: `No ${HUB_NAME[kind]} within reach over land. It will be built unlinked.` };
    else {
      const per = kind === 'rail' ? { wood: 0.15, stone: 0.15, iron: 0.05 } : { stone: 0.06 };
      const tc = {};
      for (const [k, v] of Object.entries(per)) tc[k] = Math.ceil(v * r.weighted);
      val = { routes: [{ path: r.path, to: r.to }], tiles: r.path.length, extra: tc };
    }
  }
  planCache = { key, val };
  return val;
}

// ======================================================================
// buildings
// ======================================================================
function isCoastal(i) {
  const x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of DIRS4) {
    const nx = x + dx, ny = y + dy;
    if (inb(nx, ny) && biome[idx(nx, ny)] === OCEAN) return true;
  }
  return false;
}
// ---------- bridges: a stone span over the water ----------
let bridgeAt = new Uint8Array(N);                // bridges over each water tile
let bridgeEnd = new Uint8Array(N);               // land tiles a bridge lands on
const bridgeCost = len => ({ stone: Math.round(CFG.bridge.stone * len + CFG.bridge.grow * len * (len - 1) / 2) });
// the bridge from your tile a aimed at tile c: along the line from a through c, over the first water to the land beyond.
// { s, b, tiles, len, cost, why }: s the last land before the water, b the land it reaches.
function bridgePlan(a, c) {
  const B = CFG.bridge, ax = a % W, ay = (a / W) | 0, dx = c % W - ax, dy = ((c / W) | 0) - ay;
  if (!dx && !dy) return { why: 'Now pick the land across the water' };
  const sx = Math.sign(dx), sy = Math.sign(dy), nx = Math.abs(dx), ny = Math.abs(dy);
  let x = ax, y = ay, ix = 0, iy = 0, s0 = a, b = -1;
  const tiles = [];
  for (let step = 0; step < 2 * W; step++) {
    if ((0.5 + ix) / nx < (0.5 + iy) / ny) { x += sx; ix++; } else { y += sy; iy++; }
    if (!inb(x, y)) break;
    const i = idx(x, y), bi = biome[i];
    if (bi === ICE || bi === VOID) return { s: s0, tiles, why: 'That runs into the ice wall' };
    if (bi === OCEAN) { tiles.push(i); if (tiles.length > 2 * B.maxLen + 2) break; continue; }
    if (!tiles.length) { s0 = i; continue; }       // still crossing land toward the coast
    b = i; break;
  }
  if (!tiles.length) return { s: s0, tiles, why: 'Aim across the water' };
  if (!owner[s0]) return { s: s0, tiles, why: 'Start the bridge on your own land' };
  if (b < 0) return { s: s0, tiles, why: `More than ${B.maxLen} tiles of water that way` };
  const len = Math.max(1, Math.round(Math.hypot(b % W - s0 % W, ((b / W) | 0) - ((s0 / W) | 0))) - 1);
  const plan = { s: s0, b, tiles, len, cost: bridgeCost(len) };
  if (len > B.maxLen) plan.why = `Too long: ${len} tiles of water (at most ${B.maxLen})`;
  else if (aiOf[b]) plan.why = `That shore belongs to ${nationAt(b).full}`;
  else if (tiles.every(t => bridgeAt[t])) plan.why = 'There is already a bridge here';
  return plan;
}
const railable = i => isLand(i) || bridgeAt[i] > 0;
// landmasses joined by bridges count as one, so a station finds the stations across a bridge
// (remembered per landmass until the world's bridges change: it was worked out afresh for every settlement in many lookups)
let lgArr = null, lgKey = '', bridgeVer = 0;
const lgMemo = new Map();
function landGroup(i) {
  const key = game.bridges.length + ':' + bridgeVer;
  if (lgArr !== game.bridges || lgKey !== key) { lgMemo.clear(); lgArr = game.bridges; lgKey = key; }
  const k0 = landmass[i], had = lgMemo.get(k0);
  if (had !== undefined) return had;
  let k = k0;
  const seenK = new Set();
  for (let changed = true; changed;) {
    changed = false;
    for (const br of game.bridges) {
      const a = landmass[br.s], b = landmass[br.b];
      if ((a === k || seenK.has(a)) && !seenK.has(b) && b !== k) { seenK.add(b); changed = true; }
      if ((b === k || seenK.has(b)) && !seenK.has(a) && a !== k) { seenK.add(a); changed = true; }
    }
  }
  const g = Math.min(k, ...seenK);
  lgMemo.set(k0, g);
  return g;
}
const bridgeEndsOf = i => game.bridges.flatMap(br => (br.s === i ? [br.b] : br.b === i ? [br.s] : []));
function addBridge(br) {
  game.bridges.push(br); bridgeVer++;
  bridgeEnd[br.s]++; bridgeEnd[br.b]++;
  for (const t of br.tiles) bridgeAt[t]++;
}
function buildBridge(a, c) {
  const p = bridgePlan(a, c);
  if (p.why) { toast(p.why); return false; }
  const C = countryAt(p.s), miss = missingFor(p.cost, C);
  if (miss) { toast(`${C.short} doesn't have enough ${miss}: this bridge costs ${fmtNum(p.cost.stone)} stone`); return false; }
  for (const [r, n] of Object.entries(p.cost)) C.res[r] -= n;
  addBridge({ s: p.s, b: p.b, tiles: p.tiles, len: p.len, t0: game.time });
  const free = !owner[p.b], other = countryAt(p.b);
  if (free) claim(p.b, C.id);                      // a bridge to free land claims the tile it lands on
  game.netDirty = true; roadsDirty = true; planCache.key = null;
  floatText(...tileCenter(p.b), `Bridge: ${p.len} tiles${free ? ` · new land for ${C.short}` : other && other !== C ? ` · joins ${other.short}` : ''}`, '#7bd389');
  return true;
}
function canBuild(i, type) {
  if (!isLand(i)) return biome[i] === OCEAN ? "Can't build on water" : biome[i] === ICE ? "Can't build on the ice wall" : "That's outer space";
  if (!owner[i]) return 'Must be inside your territory';
  const def = CFG.buildings[type], have = building[i] ? buildingAt(i) : null;
  if (!def) return 'Unknown building';
  if (have && have.site) return 'Already under construction here';
  if (Array.isArray(def.from)) {                   // upgrade only (mining rig)
    if (!have || !def.from.includes(have.type)) return `Place it on a ${def.from.map(t => CFG.buildings[t].name.toLowerCase()).join(' or ')} to upgrade it`;
  } else if (have) {
    if (have.type === type) return `Already a ${def.name.toLowerCase()}`;
    if (!ladderSteps(type, have.type)) return 'Something is already built here';
  } else if (hasDep(i) && !isField(i) && (!def.on || def.farm)) return "Can't build on a resource deposit (collectors can go beside it)";
  if (type === 'port' && !isCoastal(i)) return 'Ports must be on the coast';
  if (type === 'drill' && biome[i] !== POLAR) return 'Ice drills go on the polar ice caps';
  if (type === 'university' && anyUni()) return 'Only one university in your whole realm';
  if (CFG.buildings[type].scope && WORLD) return 'Telescopes are built on your home world';
  if (type === 'telescope' && onWorld(0, () => byTypes(...SCOPES).some(q => owner[q.i]))) return 'Only one telescope: tap it to upgrade it';
  if (type === 'computer' && byType('computer').some(q => q.type === 'computer' && countryAt(q.i) === countryAt(i))) return 'A domain has only one central computer (upgrade it instead)';
  return harvestWhy(i, type, have);
}
function planFor(i, type) {
  return linkKind(type) && !canBuild(i, type) ? linkPlan(i, type) : null;
}
// cost to put `type` on tile i: the ladder steps from whatever is there now, plus any track
function totalCost(type, plan, i = -1) {
  const have = i >= 0 && building[i] ? buildingAt(i).type : null;
  let cost = {};
  for (const t of ladderSteps(type, have) || [type]) cost = addCost(cost, CFG.buildings[t].cost);
  return addCost(cost, plan && plan.extra);
}
function missingFor(cost, C = activeCountry()) {
  for (const [r, n] of Object.entries(cost)) if (!C || C.res[r] < n) return r;
  return null;
}
// what this domain is short of, to pay `cost` right now
function shortfall(cost, C) {
  const out = {};
  for (const [r, n] of Object.entries(cost)) if (C.res[r] < n) out[r] = n - Math.max(0, C.res[r]);
  return out;
}
// what the domains linked to C (not C itself) hold, together
function linkedStock(C) {
  const tot = resBox();
  for (const [id, hop] of routesTo(C)) if (hop) for (const r of RESOURCES) tot[r] += Math.max(0, game.countries[id].res[r]);
  return tot;
}
const empireCap = () => game.countries.reduce((a, c) => a + (c.alive ? c.cap : 0), 0);
function placeBuilding(i, type) {
  if (isField(i)) {                                // building over a field: that tile stops growing wheat
    const d = deposits[depositOf[i]]; depositOf[i] = -1; d.tiles = d.tiles.filter(t => t !== i); repaintTile(i);
  }
  const old = buildingAt(i);
  if (old) { old.type = type; building[i] = BLD_CODE[type]; typeVer++; return old; }   // upgrade in place
  building[i] = BLD_CODE[type];
  const b = { i, type };
  game.buildings.push(b); bldVer++;
  return b;
}
// once a building stands: farms sow their fields, hubs link up
function afterBuilt(i, type, plan) {
  const def = CFG.buildings[type], b = buildingAt(i);
  if (def.farm && b && b.field == null) sowFields(i);
  if (def.base || def.fort) b.units = b.units || 0;
  const kind = def.link;
  if (kind) {
    if (!game.hubs[kind].includes(i)) game.hubs[kind].push(i);
    const p = plan || linkPlan(i, type);
    for (const r of (p && p.routes) || []) {
      if (!owner[r.to] || !buildingAt(r.to)) continue;
      game.links.push({ kind, a: i, b: r.to, path: r.path, req: { a: [], b: [] }, out: { a: emptyBox(), b: emptyBox() }, owe: { a: emptyBox(), b: emptyBox() },   // (ready at once: the map and the hub's card read them before the next step)
        ships: kind === 'rail' ? [{ kind: 'rail', tier: trainTier(countryAt(i), -1, fleetTarget('rail')), paid: Math.max(0, fleetTarget('rail')), t: 0, dir: 1, cargo: undefined, to: -1 }] : [] });   // a rail line comes with its train
      if (kind !== 'rail') toast(`${LINK_NAME[kind][0].toUpperCase() + LINK_NAME[kind].slice(1)} open. Buy ${kind === 'sea' ? 'boats' : 'planes'} for it: tap any ${kind === 'sea' ? 'port' : 'airport'}.`);
    }
    if (p && p.routes && p.routes.length) floatText(i % W + 0.5, (i / W) | 0, `${LINK_NAME[kind][0].toUpperCase() + LINK_NAME[kind].slice(1)}: ${p.tiles} tiles`, '#7bd389');
    planCache.key = null;
    graphVer++;
  }
}
// Build on tile i. The domain it stands in pays. If that domain is short, the building goes up as a
// construction site (a gear turns over it) and the rest is shipped in from your linked domains.
// ---------- shipping materials between worlds ----------
// Territories on different worlds can't be linked by ports, rail or airports: only by reusable rockets, and only
// between territories that each have a launch pad (to send) and a landing pad (to receive). Building something a
// territory lacks the materials for, you're asked whether to ship them in from the nearest world that has them.
// game.shipIns: [{ id, to: world, c: domain there, lpad: tile, site: tile, from: world, src: domain there, res, sh }]
let shipInId = 0, buildAuto = null;
const worldGap = (a, b) => (a === b ? 0 : !a || !b ? WORLDS[a || b].trip : Math.abs(WORLDS[a].trip - WORLDS[b].trip) + 20);
function rocketPorts(w, cid) {                      // a territory's launch pad and landing pad (both, or null)
  const pad = worldBuildings(w, 'pad').find(x => x.c === cid), lp = worldBuildings(w, 'lpad').find(x => x.c === cid);
  return pad && lp ? { pad: pad.b.i, lpad: lp.b.i } : null;
}
const hasAI = (w, cid) => worldBuildings(w, 'computer').some(x => x.c === cid && (x.b.lvl || 0) >= 3);
// ---------- importing from your other territories on this world ----------
// Nearest first, each giving what it can spare (it keeps a little and what its own building sites need).
// How it can get there: over land (the two share a landmass, or a bridge), or by a sea route, rail line or air route
// between them (through your other territories if need be). Across water with none of those, it can't.
function importWay(D, C, site) {
  const S = nearestSettlement(D, ...tileCenter(site));
  if (S && sameLand(S.i, site)) return 'land';
  return routesTo(C).get(D.id) ? 'link' : null;
}
// ---------- round 28: which way goods go between your territories ----------
// Walking all the way, or carried to a station (port, airport), across by train (boat, plane), and taken on by the far
// territory's haulers. Each way gets a score in seconds: when the goods arrive, plus how long haulers are kept busy
// (the owner: a hauler can fetch more while the train carries the load; counted the same, owner's answer), plus the
// extra fuel it burns (wheat for walking people and animals, oil for trucks, the train's or plane's extra burn for the
// load) turned into seconds: cheap while the territory has plenty, dear when it's nearly out (owner: "fuel matters
// more when it's scarce, otherwise time matters more"). Planes must beat the next best way by a clear margin.
// AI's numbers: plenty = 500 in stock, a unit of fuel is worth 2 s then, up to 40 s with none left; planes 1.5x.
const WAY = { plenty: 500, secLo: 2, secHi: 40, air: 1.5, keep: 30 };
function fuelSec(C, r) {
  if (game.debug) return WAY.secLo;
  const f = clamp(1 - Math.max(0, (C && C.res[r]) || 0) / WAY.plenty, 0, 1);
  return WAY.secLo + (WAY.secHi - WAY.secLo) * f * f;
}
// can this vehicle keep going both ways? A train burns wood, oil or power from the territory it leaves: with none at
// either end it gets stuck there (the owner's Moon had two such trains)
function linkRuns(L, V) {
  if (V.kind !== 'rail') return true;
  return trainTier(countryAt(L.a), V.tier, V.paid ?? 0) >= 0 && trainTier(countryAt(L.b), V.tier, V.paid ?? 0) >= 0;
}
const wayMemo = new Map();
// seconds a hauler of territory C takes from tile a to tile b (remembered a while: the road network changes slowly)
function haulSecs(C, a, b) {
  if (a === b) return 0;
  const k = WORLD + '|' + a + '|' + b + '|' + fleetTarget('car'), m = wayMemo.get(k);
  if (m && game.time - m.t < WAY.keep) return m.s;
  if (wayMemo.size > 3000) wayMemo.clear();
  const r = findRoute(...tileCenter(a), ...tileCenter(b), haulProf(C));
  const s = r && isFinite(r.len) ? r.len : Infinity;
  wayMemo.set(k, { s, t: game.time });
  return s;
}
// what a hauler leg costs: amt goods from a to b by C's haulers (by `by`'s when C has none: a rider or the sender's)
function legScore(C, a, b, amt) {
  if (a === b || a < 0 || b < 0) return 0;
  const T = FLEET.car.tiers[Math.max(0, fleetTarget('car'))], t = haulSecs(C, a, b);
  if (!isFinite(t)) return Infinity;
  const trips = Math.max(1, Math.ceil(amt / T.cargo)), busy = 2 * trips * t, arrive = (2 * trips - 1) * t;
  const fuel = ((T.walk || T.feed || 0) - (T.feed || 0)) * busy * fuelSec(C, 'wheat') + (T.fuel || 0) * busy * fuelSec(C, 'oil');
  return arrive + busy + fuel;
}
// a link's ride: waiting for the next departure (half a round trip, shared by its vehicles), the ride, and the extra
// fuel the load costs; Infinity if nothing runs on it
function rideScore(L, amt, from) {
  const run = L.ships.filter(V => !V.grounded && !V.stalled && linkRuns(L, V));
  if (!run.length) return Infinity;
  const T = tierOf(run[0]), len = Math.max(1, L.path.length - 1), ride = len / Math.max(1, T.speed);
  const wait = (2 * ride + 2 * SCHED.stop) / 2 / run.length, share = clamp(amt / Math.max(1, T.cargo), 0, 1);
  let fuel = 0;
  if (L.kind === 'rail') fuel = ((T.oil || 0) * fuelSec(from, 'oil') + (T.wood || 0) * fuelSec(from, 'wood')) * share * ride;
  else if (T.fuel) fuel = T.fuel * (L.kind === 'air' ? 0.6 : 0.2) * share * ride * fuelSec(from, 'oil');
  return wait + ride + fuel;
}
// the best way for amt goods from territory D to tile `site` of territory C: { kind: 'land' }, { kind: 'link', via:
// [{ a, b, end }, ...] } (the links to ride, in order), or null when there is none. Walking needs a shared landmass.
function bestWay(D, C, site, amt) {
  const S = nearestSettlement(D, ...tileCenter(site)), start = S ? S.i : -1;
  const walker = game.cars.some(v => v.country === D.id) ? D : C;
  let best = null, bs = Infinity;
  if (S && sameLand(S.i, site)) { bs = legScore(walker, S.i, site, amt); best = { kind: 'land', score: bs }; }
  // the links: cheapest path over territories, the haulers' legs between hubs counted on the way
  const g = linkGraph(), dist = new Map(), q = [{ C: D, at: start, s: 0, via: [], air: false }];
  dist.set(D.id + ':' + start, 0);
  for (let n = 0; q.length && n < 400; n++) {
    q.sort((p, r) => p.s - r.s);
    const cur = q.shift();
    if (cur.C === C && cur.via.length) {
      const sc = (cur.s + legScore(game.cars.some(v => v.country === C.id) ? C : D, cur.at, site, amt)) * (cur.air ? WAY.air : 1);
      if (sc < bs) { bs = sc; best = { kind: 'link', via: cur.via, score: sc }; }
      continue;
    }
    for (const e of g.get(cur.C.id) || []) {
      if (cur.via.some(h => liveCountry(countryAt(h.end === 'a' ? h.b : h.a)) === e.to)) continue;   // no going back
      const hub = e.end === 'a' ? e.L.a : e.L.b, far = e.end === 'a' ? e.L.b : e.L.a;
      if (cur.at >= 0 && !sameLand(cur.at, hub)) continue;   // (a hub across water from here is another link's job)
      const leg = cur.at < 0 ? 0 : legScore(game.cars.some(v => v.country === cur.C.id) ? cur.C : C, cur.at, hub, amt);
      const s = cur.s + leg + rideScore(e.L, amt, cur.C);
      if (!isFinite(s)) continue;
      const k = e.to.id + ':' + far;
      if (dist.has(k) && dist.get(k) <= s) continue;
      dist.set(k, s);
      q.push({ C: e.to, at: far, s, via: [...cur.via, { a: e.L.a, b: e.L.b, end: e.end }], air: cur.air || e.L.kind === 'air' });
    }
  }
  if (!best && routesTo(C).get(D.id)) return { kind: 'link', via: null, score: Infinity };   // nothing runs right now: the old way (it waits on the quay)
  return best;
}
function importPlan(C, short, site = -1) {
  const doms = game.countries.filter(D => D.alive && D !== C && D.tiles && (site < 0 || importWay(D, C, site))).sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly));
  const left = { ...short }, from = [];
  for (const D of doms) {
    const give = {};
    for (const r in left) { const k = Math.floor(Math.min(left[r], Math.max(0, (D.res[r] || 0) - 20))); if (k >= 1) { give[r] = k; left[r] -= k; } }
    if (boxSum(give)) from.push({ id: D.id, res: give });
    if (Object.values(left).every(n => n < 1)) return { to: C.id, from, short };
  }
  return null;                                     // this world can't cover it
}
function askImport(i, type, P) {
  const def = CFG.buildings[type], C = game.countries[P.to], what = costText(P.short);
  const srcs = P.from.map(f => `${game.countries[f.id].short} (${costText(f.res)})`).join(', ');
  const go = () => importAndBuild(i, type, P);
  if (buildAuto === 'ai') return go();             // the domain's AI decides for itself
  if (buildAuto === 'remote') return false;
  showModal(`<div class="md-title">Import from your other territories?</div><div class="md-body">${C.short} doesn't have the materials for a ${def.name.toLowerCase()}: it's short of <b>${what}</b>.
    <br><br>Your nearest territories have it: ${srcs}. Their haulers carry it over land, or out to their port, station or airport for the boat, train or plane across; ${C.short}'s haulers take it from there. The ${def.name.toLowerCase()} is built when it arrives.</div>`,
    [{ label: `Import ${what}`, cls: 'go', act: go }, { label: 'No', act: () => {} }]);
  return false;
}
function importAndBuild(i, type, P) {
  const C = game.countries[P.to];
  if (!C || !C.alive) return false;
  for (const f of P.from) { const D = game.countries[f.id]; for (const r in f.res) if (!D.alive || (D.res[r] || 0) < f.res[r]) { toast(`${D.short} no longer has ${f.res[r]} ${r} to spare`); return false; } }
  const was = buildAuto; buildAuto = 'imported';
  let ok = false;
  try { ok = tryBuild(i, type); } finally { buildAuto = was; }
  if (!ok) return false;
  sendImports(P, C, i);
  toast(`Importing ${costText(P.short)} into ${C.short} from ${P.from.map(f => game.countries[f.id].short).join(', ')}.`);
  return true;
}
// the goods of an import plan leave their territories for tile i of C (a building site, or a building that's waiting for them)
function sendImports(P, C, i) {
  for (const f of P.from) {                        // take it now and send it on its way
    const D = game.countries[f.id];
    for (const r in f.res) D.res[r] -= f.res[r];
    sendBy(D, C, i, f.res, true);
  }
}
// goods res leave D for tile i of C by the best way (round 28): walked over, or handed to a train, boat or plane
function sendBy(D, C, i, res, imp) {
  const way = bestWay(D, C, i, boxSum(res));
  if (way && way.kind === 'land') {                // overland: a hauler of the sender's (or else the builder's) walks it over
    const S = nearestSettlement(D, ...tileCenter(i)), by = hasCarOn(D, S.i) ? D : hasCarOn(C, S.i) ? C : null;
    if (by) game.hubJobs.push({ c: by.id, at: S.i, res: { ...res }, then: { type: 'site', site: i, imp: true }, car: null, since: game.time });
    else impArrive(C, i, res);
    return;
  }
  const q = { dest: C.id, site: i, res: { ...res } };
  if (imp) q.imp = true;
  if (way && way.via) q.via = way.via.map(h => ({ ...h }));
  sendConsignment(D, q);
}
// ---------- importing for something you hire or buy (troops at a base or fort, a hauler at a settlement) ----------
// The territory is short of what it costs, and your other territories on this world can send it: you're asked, the
// goods travel like any import, and the hiring or buying is done by itself when the last of them arrives.
// game.pendingBuys: [{ kind: 'troops' | 'car', at: tile, need: what is still on its way }]
function buyImportPlan(b, cost) {
  const C = b && countryAt(b.i);
  if (!C) return null;
  const short = shortfall(cost, C);
  return Object.keys(short).length ? importPlan(C, short, b.i) : null;
}
function askBuyImport(b, kind, cost, what) {
  const P = buyImportPlan(b, cost), C = countryAt(b.i);
  if (!P) return false;
  if (buildAuto === 'remote') return true;         // a second player's order: their own game asks them, and sends the answer
  if ((game.pendingBuys || []).some(x => x.at === b.i && x.kind === kind && x.w === WORLD)) { toast(`The goods for that are already on their way to ${C.short}.`); return true; }
  const srcs = P.from.map(f => `${game.countries[f.id].short} (${costText(f.res)})`).join(', '), short = costText(P.short);
  showModal(`<div class="md-title">Import from your other territories?</div><div class="md-body">${C.short} doesn't have enough for ${what}: it's short of <b>${short}</b>.
    <br><br>Your nearest territories have it: ${srcs}. Their haulers carry it over land, or out to their port, station or airport for the boat, train or plane across. ${kind === 'troops' ? 'The troops are hired' : 'It is bought'} as soon as it arrives.</div>`,
    [{ label: `Import ${short}`, cls: 'go', act: () => importAndBuy(b, kind, P, cost) }, { label: 'No', act: () => {} }]);
  return true;
}
function importAndBuy(b, kind, P, cost) {
  const C = game.countries[P.to];
  if (!C || !C.alive || !b || !buildingAt(b.i)) return false;
  for (const f of P.from) { const D = game.countries[f.id]; for (const r in f.res) if (!D.alive || (D.res[r] || 0) < f.res[r]) { toast(`${D.short} no longer has ${f.res[r]} ${r} to spare`); return false; } }
  (game.pendingBuys || (game.pendingBuys = [])).push({ kind, at: b.i, w: WORLD, need: { ...P.short }, short: { ...P.short }, cost: cost || null });
  toast(`Importing ${costText(P.short)} into ${C.short} from ${P.from.map(f => game.countries[f.id].short).join(', ')}.`);
  sendImports(P, C, b.i);
  return true;
}
// imported goods reach tile `at`: if something there is waiting to be bought with them, they are kept for it (not
// lost to a full store), and when the last of them is in, it is bought. true: the goods were taken for that.
function buyArrived(at, res, C) {
  const x = (game.pendingBuys || []).find(q => q.at === at && q.w === WORLD);
  if (!x) return false;
  x.got = x.got || {};
  for (const r in res) { x.got[r] = (x.got[r] || 0) + res[r]; if (x.need[r] != null) x.need[r] -= res[r]; }
  if (Object.values(x.need).some(n => n > 0.5)) return true;
  game.pendingBuys = game.pendingBuys.filter(q => q !== x);
  for (const r in x.got) C.res[r] = (C.res[r] || 0) + Math.max(x.got[r], (x.short || {})[r] || 0);   // straight to the purchase (loads are shared out in fractions: made whole again here)
  const b = buildingAt(at);
  if (!b || !owner[at]) return true;
  const was = buildAuto; buildAuto = 'imported';   // (no second question if it's still a little short)
  try { if (x.kind === 'troops') hireTroops(b, x.cost && x.cost.gold); else buyVehicle('car', at); } finally { buildAuto = was; }   // troops at the price agreed when the gold was sent for
  return true;
}
// what's short (beyond what this world's linked domains can send), and the nearest world that can send all of it
function shipInPlan(C, i, short, linked) {
  if (!game.research.done.has('reusable')) return null;
  const need = {};
  for (const r in short) { const n = short[r] - Math.max(0, linked[r] || 0); if (n > 0.5) need[r] = Math.ceil(n); }
  if (!boxSum(need)) return null;
  const here = rocketPorts(WORLD, C.id);
  const worlds = WORLDS.map(P => P.id).filter(w => w !== WORLD && (w === WORLD ? true : worldData[w] || w === 0)).sort((a, b) => worldGap(a, WORLD) - worldGap(b, WORLD));
  let near = null;
  for (const w of worlds) {
    const doms = (w === WORLD ? game.countries : worldData[w] ? worldData[w].g.countries : []).filter(D => D.alive);
    for (const D of doms) {
      if (!Object.keys(need).every(r => (D.res[r] || 0) - 20 >= need[r])) continue;
      const ports = rocketPorts(w, D.id);
      const plan = { w, D, need, ports, here, to: WORLD, c: C.id, site: i };
      if (ports && here) return plan;
      if (!near) near = plan;                     // has the goods, but the rocket ports aren't there yet: say what's missing
    }
  }
  return near;
}
function askShipIn(i, type, P) {
  const def = CFG.buildings[type], C = game.countries[P.c], wn = WORLDS[P.w].name, what = costText(P.need);
  const go = () => {
    if (!buildAuto) buildAuto = 'shipIn';
    try { return tryBuildShipped(i, type, P); } finally { if (buildAuto === 'shipIn') buildAuto = null; }
  };
  if (!P.ports || !P.here) {
    const miss = [!P.here ? `${C.short} (here)` : '', !P.ports ? `${P.D.short} on ${wn}` : ''].filter(Boolean).join(' and ');
    toast(`${C.short} is short of ${what}. ${P.D.short} on ${wn} has it, but worlds are linked only by reusable rockets: ${miss} need${!P.here && !P.ports ? '' : 's'} a launch pad and a landing pad.`);
    return false;
  }
  if (buildAuto === 'ai') return hasAI(P.w, P.D.id) && hasAI(WORLD, C.id) ? go() : false;   // two AIs settle it between them
  if (buildAuto === 'remote') return false;        // a co-op friend's build: they answer the question on their own screen
  const rockets = game.shuttles.filter(sh => sh.w === P.w && canReachWorld(sh, P.to === 0 ? P.w : P.to)).length;
  showModal(`<div class="md-title">Ship in from ${wn}?</div><div class="md-body">${C.short} doesn't have the materials for a ${def.name.toLowerCase()}: it's short of <b>${what}</b>.
    <br><br>${P.D.short} on ${wn} has them. A reusable rocket can bring them to ${C.short}'s landing pad${rockets ? '' : ` <span class="a">(${P.D.short} has no reusable rocket that reaches here yet: buy one at its launch pad)</span>`}. The ${def.name.toLowerCase()} is built when they land.</div>`,
    [{ label: `Ship in ${what}`, cls: 'go', act: go }, { label: 'No', act: () => {} }]);
  return false;
}
// start the site; what this world can't supply is ordered from the other world, whose rocket loads it from stock
function tryBuildShipped(i, type, P) {
  const C = game.countries[P.c], def = CFG.buildings[type], D = worldCountry(P.w, P.D.id);
  if (!C || !C.alive || !D || !D.alive) return false;
  const why = canBuild(i, type);
  if (why) { toast(why); return false; }
  for (const r in P.need) if ((D.res[r] || 0) < P.need[r]) { toast(`${D.short} no longer has ${P.need[r]} ${r}`); return false; }
  const plan = planFor(i, type), cost = totalCost(type, plan, i), settlers = def.people || 0;
  if (freePeople(C) < settlers) { toast(`${C.short} needs ${settlers} free people to found a settlement`); return false; }
  C.people -= settlers;
  const short = shortfall(cost, C);
  for (const [r, n] of Object.entries(cost)) C.res[r] -= Math.min(n, Math.max(0, C.res[r]));
  const site = { type, need: short, country: C.id, plan, cost, shipIn: P.w };
  let b = buildingAt(i);
  if (b) b.site = site;
  else { building[i] = BLD_CODE[type]; b = { i, type, site }; game.buildings.push(b); bldVer++; }
  game.shipIns.push({ id: ++shipInId, to: WORLD, c: C.id, lpad: P.here.lpad, site: i, from: P.w, src: D.id, res: { ...P.need }, sh: null });
  toast(`Ordered from ${WORLDS[P.w].name}: ${costText(P.need)}. A reusable rocket brings it to ${C.short}'s landing pad; the rest comes from here.`);
  return true;
}
function tryBuild(i, type) {
  const def = CFG.buildings[type];
  if (!isUnlocked(type)) { toast(`${def.name} needs ${TECH[def.tech].name}`); return false; }
  const why = canBuild(i, type);
  if (why) { toast(why); return false; }
  const C = countryAt(i), plan = planFor(i, type), cost = totalCost(type, plan, i);
  const settlers = def.people || 0;                // a settlement is founded by people, like an expedition
  if (freePeople(C) < settlers) { toast(`${C.short} needs ${settlers} free people to found a settlement`); return false; }
  const short = shortfall(cost, C);
  if (Object.keys(short).length && buildAuto !== 'imported') {
    // short here: first your other territories on this world (asked, then carried over by truck, boat or plane),
    // and only if none of them has it, another world's (asked, then flown in by reusable rocket)
    const here = importPlan(C, short, i);
    if (here) return askImport(i, type, here);
    const cut = importPlan(C, short);              // the goods are there, but no way to bring them over
    if (cut) { toast(`${C.short} is short of ${costText(short)}. ${cut.from.map(f => game.countries[f.id].short).join(', ')} ${cut.from.length > 1 ? 'have' : 'has'} it, but across the water: link them with ports (or stations, or airports) and their haulers can send it.`); return false; }
    const fromWorld = shipInPlan(C, i, short, {});
    if (fromWorld) return askShipIn(i, type, fromWorld);
    const lack = Object.keys(short)[0], all = game.countries.filter(D => D.alive).reduce((a, D) => a + Math.max(0, D.res[lack] || 0), 0);
    toast(game.countries.filter(D => D.alive && D.tiles).length > 1 ? `Not enough ${lack}: ${C.short} needs ${fmtNum(cost[lack])}, and all your territories on ${WORLDS[WORLD].name} have ${fmtNum(all)} between them.` : `Not enough ${lack}: ${C.short} needs ${fmtNum(cost[lack])} and has ${fmtNum(Math.max(0, C.res[lack] || 0))}.`);
    return false;
  }
  C.people -= settlers;
  for (const [r, n] of Object.entries(cost)) C.res[r] -= Math.min(n, Math.max(0, C.res[r]));
  // every building is a construction site until its materials arrive: carted out from the nearest settlement,
  // and shipped in from your linked domains first if this one is short
  const site = { type, need: short, country: C.id, plan, cost, ...(buildAuto === 'imported' ? { imp: true } : {}) };
  const old = buildingAt(i);
  let b = old;
  if (old) old.site = site;
  else { building[i] = BLD_CODE[type]; b = { i, type, site }; game.buildings.push(b); bldVer++; }
  if (Object.keys(short).length) toast(`${def.name} under construction in ${C.short}: waiting for ${Object.entries(short).map(([r, n]) => `${Math.ceil(n)} ${r}`).join(', ')} from your other territories`);
  else startDelivery(b);
  return true;
}

