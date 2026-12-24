'use strict';
// Game Trial · js/11-research.js · Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line).
// Part 11 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
// The next tech is picked among the earliest ones open to you, leaning toward what your land produces.
// ======================================================================
const TECH = Object.fromEntries(CFG.techs.map((t, k) => [t.id, { ...t, k }]));
const isUnlocked = type => { const d = CFG.buildings[type], t = d.tech; return !d.hidden && (!t || game.research.done.has(t)); };   // (1.65: statues are never built by hand)
// a game saved before round 30's new techs: the ones that now sit inside chains it had already passed are filled in
// (owner: techs already researched stay), so nothing it had is lost: Steam or Gunpowder bring Mechanics, Steam brings
// Railways (trains came with it), Reusable Rockets bring Orbital Mechanics
// (v97) a game from before water: whoever already had colony ships (Bubble Habitats) gets Ice Harvesting and Closed-loop
// Water Recycling with them, so colonies settled before water mattered aren't left to die of thirst (AI's choice)
function techMigrate(R, preWater = false) {
  if (preWater && R.has('domes')) { R.add('iceharvest'); R.add('waterloop'); }
  if (R.has('steam') || R.has('gunpowder')) R.add('mechanics');
  if (R.has('steam')) R.add('railways');
  if (R.has('reusable')) R.add('orbital');
  return R;
}
// 2.0 (owner): the new side branches (war at sea and in the sky, alien technologies, giant works, harsh worlds) don't make other
// technologies dearer and aren't needed for the science victory
const SIDE_TECH = new Set(['logistics', 'navalwar', 'submarines', 'carriers', 'orbitalwar', 'matrioshka', 'chitin', 'subglacial', 'heatshell', 'scrubbers', 'oxygen', 'exo', 'magshield', 'flareshelter', 'seastead', 'pressurehab', 'xenobio', 'floatship', 'adapted']);
const mainTechs = () => CFG.techs.reduce((n, t) => n + !SIDE_TECH.has(t.id), 0);
function mainSize(R) { let n = R.size; for (const id of SIDE_TECH) if (R.has(id)) n--; return n; }
const techCost = (R, id) => CFG.research.base * CFG.research.slow * Math.pow(CFG.research.growth, mainSize(R)) * ((id && TECH[id] && TECH[id].costMult) || 1);   // a few techs cost several times more; all 2.5x slower (owner)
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
      notify('🎓 Your university has closed', `Your territories${WORLD ? ' here' : ''} can't pay ${why}. Research from Mechanics on stops until they can, then it reopens by itself.`, null, null, null, true, 'warn');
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
// How a computer nation picks its next tech (the player chooses in the tech tree since v88). The open techs are
// those whose requirements it knows. Only the earliest era (and the one after it) are in reach, so progress follows
// history. Among those, the best-scoring wins (the nation's own preference, with a little chance).
// how much a player leans on each resource: its output (and a little of its stock), as shares of the total
// (brought back in 1.54.3 for automatic research: owner, 2026-12-10)
function resourceProfile() {
  const p = resBox();
  for (const c of game.countries) if (c.alive) for (const r in p) p[r] += (c.prod[r] || 0) + Math.max(0, c.res[r] || 0) * 0.002;
  const tot = boxSum(p) || 1;
  for (const r in p) p[r] /= tot;
  return p;
}
// automatic research picks the open tech that uses what your realm makes most (as before v88)
function playerTechScore() {
  const P = resourceProfile();
  return t => Math.max(...t.uses.map(r => P[r] || 0));
}
// research picks itself unless the player has taken control (owner, 2026-12-10: "revert to automatic like in earlier
// versions for the time being with a small toggle option in the tech menu for taking manual control")
const researchAuto = () => !game.research.manual;
function setResearchManual(on) {
  game.research.manual = !!on;
  if (TT.open) ttDraw();
  if (buildOpen) renderBuildMenu();
}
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
function researchTick(dt, gold) {
  const RS = game.research;
  const uni = uniWorks();
  if (!RS.q) RS.q = [];
  // the player chooses (v88): nothing is picked for you. Start the next one lined up, if it can be learned now
  if (!RS.cur && RS.q.length) {
    const nx = RS.q[0];
    if (RS.done.has(nx)) RS.q.shift();
    else if (TECH[nx].req.every(q => RS.done.has(q)) && (uni || !UNI_GATE.has(nx))) { RS.cur = RS.q.shift(); researchStarted(); }
  }
  const gated = id => id && UNI_GATE.has(id) && !uni;
  // automatic (1.54.3): with nothing lined up, the game picks, as before v88; with no working university it turns to
  // what can be learned without one (the progress made so far is kept for it)
  if (researchAuto() && !RS.q.length) {
    if (gated(RS.cur) && pickTech(RS.done, () => 0, false)) RS.cur = null;
    if (!RS.cur) { const p = pickTech(RS.done, aiTechScore(), uni); if (p) { RS.cur = p; researchStarted(); } }
  }
  RS.pace = researchPace(uni) + goldBoost(gold).research;   // what research would run at now (the tree's time estimates)
  if (!RS.cur || gated(RS.cur)) {                   // nothing chosen, or waiting for a working university (progress kept)
    RS.rate = 0; RS.gold = 0;
    RS.idle = !RS.cur && !RS.q.length && CFG.techs.some(t => !RS.done.has(t.id));
    RS.blocked = gated(RS.cur) || (!RS.cur && gated(RS.q[0]));
    if (RS.blocked && !(game.time < (RS.uniCheck || 0))) { RS.uniCheck = game.time + 2; RS.hasUni = anyUni(); }
    return;
  }
  RS.blocked = false; RS.idle = false;
  RS.rate = researchPace(uni);
  RS.gold = goldBoost(gold).research;
  RS.pts += (RS.rate + RS.gold) * dt;
  const cost = techCost(RS.done, RS.cur);
  if (RS.pts >= cost) { RS.pts -= cost; completeTech(RS.cur); }
}
// research points a second from your people now (people in space are all scientists; research pacts, the university,
// printing and a comet in the sky help); gold comes on top (goldBoost)
function researchPace(uni) {
  return (researchPeople() + stationPeople() * CFG.station.research) * CFG.research.perPerson * pactBoost() * (uni ? uniBonus() : 1) * (game.research.done.has('printing') ? CFG.research.printing : 1) * climResearchK() * giftResearch();
}
function completeTech(id, quiet = false) {
  const RS = game.research, t = TECH[id], era0 = realmEra();
  RS.done.add(id); RS.cur = null;
  if (realmEra() > era0) { game.bldDirty = true; if (!quiet && game.started) { newAgeNote(realmEra()); typeof sfx === 'function' && sfx('age'); } }
  else if (!quiet && game.started) typeof sfx === 'function' && sfx('tech');   // a new age: settlements hold more, look new (v90)
  if (RS.q) RS.q = RS.q.filter(x => x !== id);
  graphVer++;
  if (id === 'petroleum') { revealOil('oil'); game.bldDirty = true; }
  if (id === 'fission') { revealOil('uranium'); game.bldDirty = true; }
  if (id === 'electronics') { revealOil('silicon'); revealOil('cobalt'); game.bldDirty = true; }
  if (quiet) return;
  // the next one lined up starts at once; with none, the player is asked to choose (a lasting notice: tap it for the tree)
  const nx = RS.q && RS.q[0], left = CFG.techs.some(x => !RS.done.has(x.id));
  if (nx && TECH[nx].req.every(q => RS.done.has(q)) && (uniWorks() || !UNI_GATE.has(nx))) { RS.cur = RS.q.shift(); researchStarted(); }
  else if (!nx && researchAuto()) { const p = pickTech(RS.done, aiTechScore(), uniWorks()); if (p) { RS.cur = p; researchStarted(); } }   // (automatic: the game picks)
  notify(`🔬 ${t.name} discovered`, techSummary(id) + (RS.cur ? `<br>Now researching <b>${TECH[RS.cur].name}</b>.` : left ? `<br><b>Choose your next research:</b> tap here for the tech tree.` : ''),
    null, null, RS.cur || !left ? null : () => openTechTree(), !RS.cur && left);
  // 1.54.3 (owner): Radio switches the haulers to the dispatcher (js/41-dispatch.js, porterOld)
  if (id === 'radio' && PORTER_MODE === 'auto') setTimeout(() => notify('📻 Porters get their jobs by radio', 'From now on each job goes to the nearest free porter, and porters with nothing to do head to where the work is. Less waiting around!'), 700);
  if (id === 'spaceflight' && !myStations().length) setTimeout(() => notify('★ Next step: a space station', byType('pad').some(b => b.type === 'pad' && owner[b.i]) ? 'Open your launch pad (it is glowing) and press “Build a space station”. Its rocket flies itself into orbit.' : 'Build a launch pad (Build menu, Space). Once its rocket is fuelled, press “Build a space station” on the pad. It flies itself into orbit.'), 600);
  if (buildOpen) renderBuildMenu();
  if (TT.open) ttDraw();
}
// ---------- choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next ----------
// Rules (AI's choices on the owner's "a queue, with limits"): one technology in progress, which can't be swapped once it
// has started (owner: no switching); up to RQ_MAX more lined up behind it; a technology can be lined up once everything
// it needs is known or lined up before it; one that needs the university (UNI_GATE) only once a university stands
// somewhere (it waits in line while the university is closed). Nothing is chosen for the player: with nothing chosen,
// research stands still. Computer nations still choose for themselves (pickTech).
const RQ_MAX = 3;
function researchStarted() {
  RS_PING.t = game.time;
  const RS = game.research, h = RS.head && RS.cur ? RS.head[RS.cur] : 0;   // a head start earned by doing (v89)
  if (h) { RS.pts += h * techCost(RS.done, RS.cur); delete RS.head[RS.cur]; }
}
// ---------- learning by doing (v89; owner: "ok" to research boosts from doing) ----------
// Doing something that belongs with a technology teaches your scholars: each time, BOOST of its cost (straight into the
// research if it's the one being learned, else a head start for when it begins), at most BOOST_MAX per technology.
// Only for you (and your friend in multiplayer), never the computer nations. (AI's choices: the table and the numbers)
const BOOST = 0.1, BOOST_MAX = 0.2;
const LEARN_BY = {
  settlement: ['wheel', 'horses'], expand: ['warrior'], camp: ['masonry', 'metallurgy', 'steam'], farm: ['irrigation', 'mechfarm'],
  expedition: ['sailing'], trade: ['carriages', 'caravans'], port: ['shipbuilding', 'optics'], university: ['mechanics', 'printing'],
  treaty: ['printing'], war: ['gunpowder', 'firearms'], fort: ['firearms'], burner: ['railways', 'petroleum', 'electricity'],
  granary: ['refrigeration'], station: ['radio'], derrick: ['automobile'],
};
const LEARN_WORD = { settlement: 'founding a new settlement', expand: 'pushing your border out', camp: 'your miners', farm: 'your farmers',
  expedition: 'sailing an expedition', trade: 'trading with a nation', port: 'your new port', university: 'your university', treaty: 'a research pact',
  war: 'the war', fort: 'your new fortress', burner: 'your steam plant', granary: 'your granary', station: 'your railway', derrick: 'your oil derrick' };
function researchDid(kind) {
  const RS = game.research, list = LEARN_BY[kind];
  if (!list || game.debug) return;
  if (!RS.got) RS.got = {};
  if (!RS.head) RS.head = {};
  const gained = [];
  for (const id of list) {
    if (!TECH[id] || RS.done.has(id) || (RS.got[id] || 0) >= BOOST_MAX - 1e-9) continue;
    RS.got[id] = (RS.got[id] || 0) + BOOST;
    if (RS.cur === id) RS.pts += BOOST * techCost(RS.done, id); else RS.head[id] = (RS.head[id] || 0) + BOOST;
    gained.push(TECH[id].name + (RS.cur === id ? '' : ' (a head start)'));
  }
  if (gained.length) notify('💡 Learning by doing', `Your scholars learned from ${LEARN_WORD[kind] || kind}: ${gained.join(', ')} +${Math.round(BOOST * 100)}%.`);
}
const RS_PING = { t: -99 };
// why a technology can't be chosen now ('' = it can), for the tree's cards
function researchWhy(id) {
  const RS = game.research, t = TECH[id], q = RS.q || [];
  if (!t) return 'Unknown';
  if (RS.done.has(id)) return 'Discovered';
  if (RS.cur === id) return 'Researching now';
  if (q.includes(id)) return `Lined up (${q.indexOf(id) + 1} of ${q.length})`;
  const known = x => RS.done.has(x) || RS.cur === x || q.includes(x);
  const miss = t.req.filter(x => !known(x));
  if (miss.length) return 'Needs ' + miss.map(x => TECH[x].name).join(' and ');
  if (UNI_GATE.has(id) && !anyUni()) return 'Needs a university (Build menu)';
  if (RS.cur && q.length >= RQ_MAX) return `The line is full (${RQ_MAX} waiting)`;
  return '';
}
// the order: start it now (nothing in progress) or line it up (also the second player's order in co-op)
function chooseResearch(id) {
  const RS = game.research;
  if (!RS.q) RS.q = [];
  if (researchWhy(id)) return false;
  if (!RS.cur && TECH[id].req.every(q => RS.done.has(q))) { RS.cur = id; researchStarted(); }
  else RS.q.push(id);
  if (buildOpen) renderBuildMenu();
  if (TT.open) ttDraw();
  return true;
}
// take a technology out of the line (and whatever was lined up after it that needs it); the one in progress stays
function unqueueResearch(id) {
  const RS = game.research;
  if (!RS.q || !RS.q.includes(id)) return false;
  const out = new Set([id]);
  for (const x of RS.q) if (TECH[x].req.some(r => out.has(r))) out.add(x);
  RS.q = RS.q.filter(x => !out.has(x));
  if (buildOpen) renderBuildMenu();
  if (TT.open) ttDraw();
  return true;
}
// research progress as a share of the current tech
const researchFrac = () => { const RS = game.research; return RS.cur ? clamp(RS.pts / techCost(RS.done, RS.cur), 0, 1) : 1; };
