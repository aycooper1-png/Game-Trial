'use strict';
// Game Trial · js/19-computing-cais.js · Central computers; reusable rocket marks; batteries; chip factories; the in-game AI (C.A.I.S.) and its panel.
// Part 19 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- computing: the central computer of each domain, its upgrades and data centers ----------
// A domain's computer (only one each) cuts the power everything else uses, adds wheat, trains troops faster and speeds
// research, all scaled by how well powered the domain is. Data centers add 1% each (until it becomes an AI, when they
// are its brain). Rockets need a computer somewhere in your empire to fly themselves (not the first station's rocket).
// =====================================================================================================
const COMP = [
  { name: 'Central computer', short: 'Computer', mw: 30, power: 0.25, wheat: 0.10, train: 0.30, research: 0.25, range: 1 },
  { name: 'Mass Central Computational System (M.C.C.S.)', short: 'M.C.C.S.', tech: 'mccs', mw: 45, power: 0.30, wheat: 0.15, train: 0.35, research: 0.70, range: 6,
    cost: { iron: 100, silicon: 60, chips: 80, gold: 60 } },
  { name: 'Quantum Computational Array (Q.C.A.)', short: 'Q.C.A.', tech: 'qca', mw: 70, power: 0.30, wheat: 0.15, train: 0.35, research: 1.20, range: 6,
    cost: { iron: 150, silicon: 120, chips: 200, cobalt: 60, gold: 150 } },
  { name: 'Central Artificial Intelligence System (C.A.I.S.)', short: 'C.A.I.S.', tech: 'cais', mw: 100, power: 0.30, wheat: 0.15, train: 0.35, research: 1.20, range: 6,
    cost: { iron: 200, silicon: 200, chips: 400, cobalt: 100, gold: 250 } },
];
const compOf = C => C && !solarDown() && byType('computer').find(b => b.type === 'computer' && !underway(b) && owner[b.i] && countryAt(b.i) === C);
const dcCount = C => byType('datacenter').filter(b => b.type === 'datacenter' && !underway(b) && owner[b.i] && countryAt(b.i) === C).length;
// what a domain's computer does for it right now (all zero without one)
function compFx(C) {
  const b = compOf(C);
  if (!b) return { lvl: -1, power: 0, wheat: 0, train: 0, research: 0, range: 1 };
  const L = COMP[b.lvl || 0], on = C.sat ?? 1, dc = (b.lvl || 0) <= 2 ? 1 + 0.01 * dcCount(C) : 1;
  return { lvl: b.lvl || 0, b, power: L.power * on * dc, wheat: L.wheat * on * dc, train: L.train * on * dc, research: L.research * on * dc, range: L.range };
}
// any computer you own, on any world: it can steer rockets
function bestComputer() {
  let lvl = -1;
  for (const P of WORLDS) for (const { b } of worldBuildings(P.id, 'computer')) lvl = Math.max(lvl, b.lvl || 0);
  return lvl;
}
// a rocket that has to fly itself: tell the player what's missing
function needsComputer(what) {
  if (bestComputer() >= 0) return false;
  notify('🖥 A central computer is needed', `${what} has to fly itself, and rockets need a central computer to steer them. ${game.research.done.has('computing') ? 'Build one (Build menu, Computing).' : 'Research Computing, then build one (Build menu, Computing).'} (You can still fly a rocket yourself.)`);
  return true;
}
function upgradeComputer(b) {
  const C = countryAt(b.i), nx = (b.lvl || 0) + 1, L = COMP[nx];
  if (!C || !L) return;
  if (!game.research.done.has(L.tech)) return toast(`Needs ${TECH[L.tech].name}`);
  const miss = missingFor(L.cost, C);
  if (miss) return toast(`The ${L.short} needs ${costText(L.cost)}: short of ${miss}`);
  for (const r in L.cost) C.res[r] -= L.cost[r];
  b.lvl = nx;
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, L.short + '!', '#9fd0ff');
  notify(`🖥 ${L.name}`, nx === 3 ? 'Your central computer is now an AI. Open it to give it work, assign it power, and see what it can do.' : `Its bonuses are stronger${nx === 1 ? ', research +40% more, and rockets it steers fly six times as far' : ', and research is 50% faster again'}.`);
}
// research: each domain's people count for more where a computer helps them
function researchPeople() {
  let t = 0;
  for (const c of game.countries) if (c.alive) t += c.people * (1 + (c.fx || compFx(c)).research + aiResearchBonus(c));
  return t;
}
// ---------- reusable rockets: four marks, each faster, bigger and with longer range ----------
const SHUTTLE_MK = [
  { name: 'Mk I', speed: 1, cargo: 400, range: 50 },
  { name: 'Mk II', speed: 1.3, cargo: 650, range: 100, tech: 'reusable', cost: { iron: 120, cobalt: 20, chips: 15 } },
  { name: 'Mk III', speed: 1.7, cargo: 1000, range: 170, tech: 'mccs', cost: { iron: 200, cobalt: 40, chips: 35, silicon: 30 } },
  { name: 'Mk IV', speed: 2.3, cargo: 1500, range: 280, tech: 'qca', cost: { iron: 300, cobalt: 70, chips: 70, silicon: 60 } },
];
const shMk = sh => SHUTTLE_MK[sh.mk || 0];
const shCargo = sh => shMk(sh).cargo;
// how far a rocket can go: its mark, times what the best computer steering it allows
const shRange = sh => shMk(sh).range * COMP[Math.max(0, bestComputer())].range;
const canReachWorld = (sh, w) => WORLDS[w] && WORLDS[w].trip <= shRange(sh);
function upgradeShuttle(sh, C) {
  const nx = (sh.mk || 0) + 1, M = SHUTTLE_MK[nx];
  if (!M || !C) return;
  if (!game.research.done.has(M.tech)) return toast(`${M.name} needs ${TECH[M.tech].name}`);
  const miss = missingFor(M.cost, C);
  if (miss) return toast(`${M.name} needs ${costText(M.cost)}: short of ${miss}`);
  for (const r in M.cost) C.res[r] -= M.cost[r];
  sh.mk = nx;
  toast(`Reusable rocket refitted to ${M.name}: ${M.cargo} cargo, ${M.speed}x speed, range ${M.range}.`);
}
// ---------- batteries: crafted (not placed). Spare power charges them, shortfalls drain them ----------
const BATTERY = { store: 600, rate: 6 };          // each: 600 MW·s (10 MW for a minute), charges or discharges up to 6 MW
const CRAFTS = {
  battery: { name: 'Battery', res: 'batteries', tech: 'batteries', cost: { cobalt: 3, iron: 2, silicon: 1 }, icon: 'batteryI',
    desc: 'Stores 10 MW for a minute in your domain\'s grid: spare power charges it, shortfalls (and electric trains) draw on it. No need to place it.' },
};
function craft(id, n = 1) {
  const K = CRAFTS[id], C = activeCountry();
  if (!K || !C) return;
  if (!game.research.done.has(K.tech)) return toast(`Needs ${TECH[K.tech].name}`);
  let made = 0;
  for (let k = 0; k < n; k++) { if (missingFor(K.cost, C)) break; for (const r in K.cost) C.res[r] -= K.cost[r]; C.res[K.res] += 1; made++; }
  if (!made) return toast(`${K.name}: needs ${costText(K.cost)} (short of ${missingFor(K.cost, C)})`);
  toast(`Crafted ${made} ${made > 1 ? 'batteries' : 'battery'}: ${fmtNum(C.res[K.res])} in ${C.short}.`);
}
// ---------- chip factories: silicon and a little gold into chips ----------
// Each territory has one switch for all its chip factories, and (with a computer) two small rules under it:
// stop once there are N chips (central computer), and keep N silicon in reserve (M.C.C.S. and later). A factory
// switched off or paused by a rule makes nothing and draws no power (b.halt says why).
const CHIP_DEF = { stop: 200, keep: 100 };
function chipSet(C) { return C.chip || (C.chip = { off: false, stop: { on: false, n: CHIP_DEF.stop }, keep: { on: false, n: CHIP_DEF.keep } }); }
const compLvl = C => { const cb = compOf(C); return cb ? (cb.lvl || 0) : -1; };   // -1: no computer; 0 central, 1 M.C.C.S., 2 Q.C.A., 3 C.A.I.S.
// change a territory's chip settings (a player order: the switch, a rule on or off, or a rule's number)
function setChipFabs(cid, key, value) {
  const C = liveCountry(cid);
  if (!C) return;
  const S = chipSet(C);
  if (key === 'off') S.off = !!value;
  else if (key === 'stop' || key === 'keep') {
    if (typeof value === 'boolean') S[key].on = value;
    else { const v = Math.round(+value); if (v >= 0 && v <= 1e7) { S[key].n = v; S[key].on = true; } }
  }
  game.bldDirty = true;
}
function chipHalt(C, was) {                       // (a little slack before starting again, so it doesn't flicker)
  const S = chipSet(C), L = compLvl(C);
  if (S.off) return 'off';
  if (L >= 0 && S.stop.on && C.res.chips + chipsWaiting(C) >= S.stop.n - (was === 'stop' ? 1 : 0.01)) return 'stop';
  if (L >= 1 && S.keep.on && C.res.silicon <= S.keep.n + (was === 'keep' ? 2 : 0.01)) return 'keep';
  return null;
}
// chips made but not yet carried in: they wait in the chip factories' yards for a hauler (owner, 2026-11-30: chips,
// like cobalt and silicon, are carried from where they're made, by the same rules as every other resource)
function chipsWaiting(C) {
  let n = 0;
  for (const q of byType('chipfab')) if (q.type === 'chipfab' && q.buf && countryAt(q.i) === C) n += q.buf.chips || 0;
  return n;
}
function stepChipFabs(dt) {
  for (const b of game.buildings) {
    if (b.type !== 'chipfab' || underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C) continue;
    const halt = chipHalt(C, b.halt);
    if (halt !== (b.halt || null)) { b.halt = halt; game.bldDirty = true; }   // power is counted again
    if (halt) { b.idle = false; continue; }
    const S = chipSet(C), L = compLvl(C);
    if (!b.buf) b.buf = {};
    const room = FLEET.car.store - boxSum(b.buf), held = C.res.chips + chipsWaiting(C);   // a full yard stops the work, as at a mine
    let k = Math.max(0, Math.min(0.085 * (C.sat ?? 1) * dt, C.res.silicon / 2, C.res.gold / 0.5, (C.store ? C.store.chips : 1e9) - held, room));
    if (L >= 0 && S.stop.on) k = Math.min(k, Math.max(0, S.stop.n - held));
    if (L >= 1 && S.keep.on) k = Math.min(k, Math.max(0, (C.res.silicon - S.keep.n) / 2));
    b.full = room <= 0.01;
    if (k <= 0) { b.idle = !b.full; continue; }
    b.idle = false; C.res.silicon -= k * 2; C.res.gold -= k * 0.5; b.buf.chips = (b.buf.chips || 0) + k; C.prod.chips = (C.prod.chips || 0) + k / dt;
  }
}
// the chip factory's card: the switch for the territory, and the rules its computer allows
function chipCard(b, C, lines, btns) {
  const S = chipSet(C), L = compLvl(C), halt = b.halt, n = byType('chipfab').filter(q => q.type === 'chipfab' && !underway(q) && countryAt(q.i) === C).length;
  lines.push(halt === 'off' ? `<span class="a">Switched off</span> (all ${n > 1 ? n + ' chip factories' : 'chip factories'} in ${C.short}): silicon piles up.`
    : halt === 'stop' ? `<span class="g">Paused: ${fmtNum(S.stop.n)} chips reached.</span> It starts again when you use some.`
    : halt === 'keep' ? `<span class="g">Paused: keeping ${fmtNum(S.keep.n)} silicon in reserve.</span>`
    : b.full ? '<span class="a">Stopped: its yard is full until a hauler comes.</span>'
    : b.idle ? `<span class="a">Idle: needs silicon (2 a chip) and gold (0.5 a chip)${(C.sat ?? 1) < 1 ? ', and power' : ''}.</span>` : '<span class="g">Making chips.</span>');
  const wait = (b.buf && b.buf.chips) || 0;
  lines.push(wait >= 0.5 ? `${fmtNum(wait)} chips waiting for a hauler to carry them to a settlement.` : 'Haulers carry the chips it makes to the nearest settlement.');
  const cid = C.id;
  btns.push({ label: S.off ? `Chip factories: OFF · switch on` : `Chip factories: ON · switch off`, cls: S.off ? 'go' : '', act: () => { setChipFabs(cid, 'off', !S.off); refreshCard(true); } });
  const ask = (key, title, what) => showModal(`<div class="md-title">${title}</div><div class="md-body">${what}<br><input id="chip-n" class="ins-name" type="number" min="0" step="10" inputmode="numeric" value="${S[key].n}"></div>`,
    [{ label: 'Set', cls: 'go', act: () => { const v = +(document.getElementById('chip-n') || {}).value; if (v >= 0) setChipFabs(cid, key, v); refreshCard(true); } }, { label: 'Cancel', act: () => {} }]);
  if (L >= 0) {
    btns.push({ label: `${S.stop.on ? '☑' : '☐'} Stop at chips`, cls: 'mini', act: () => { setChipFabs(cid, 'stop', !S.stop.on); refreshCard(true); } });
    btns.push({ label: `${fmtNum(S.stop.n)} ✎`, cls: 'mini', act: () => ask('stop', 'Stop at how many chips?', `The factories pause once ${C.short} has this many chips, and start again when you use some.`) });
  }
  if (L >= 1) {
    btns.push({ label: `${S.keep.on ? '☑' : '☐'} Keep silicon`, cls: 'mini', act: () => { setChipFabs(cid, 'keep', !S.keep.on); refreshCard(true); } });
    btns.push({ label: `${fmtNum(S.keep.n)} ✎`, cls: 'mini', act: () => ask('keep', 'Keep how much silicon?', `The factories never use the last of this much silicon in ${C.short}.`) });
  }
  if (L < 0) lines.push('<span class="d">A central computer here adds a "stop at" chip target; its next upgrade adds a silicon reserve.</span>');
  else if (L < 1) lines.push('<span class="d">Upgrade the computer (M.C.C.S.) to also keep a silicon reserve.</span>');
}
// =====================================================================================================
// ---------- C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you ----------
// Its "compute" comes from its data centers and the share of the domain's spare power you give it. More compute
// unlocks more commands, and lets it act on big moves by itself (with less, it asks you first).
// It only ever spends from what you allot it: a share of the stock there now, and the same share of what's made later.
// =====================================================================================================
const AICMD = {
  build:    { name: 'Building strategy', need: 3, desc: 'Builds what the domain lacks: farms when food runs short, power when the grid is short, collectors on deposits nobody works.' },
  grid:     { name: 'Grid manager', need: 5, desc: 'Crafts batteries to steady the grid, and keeps them charged.' },
  trade:    { name: 'Trade manager', need: 6, desc: 'Sells what overflows and buys what runs short, at the market or with friendly nations.' },
  logistics:{ name: 'Logistics', need: 7, desc: 'Buys haulers when goods pile up waiting for one.' },
  roads:    { name: 'Road restructuring', need: 8, desc: 'Weighs every road against every building that needs hauling, and relays a road when a new shape serves them better overall: swinging past buildings where it costs little, straight where it would not. It may stretch a road 20% beyond its first length, up to 50% with more compute (data centers and power). It looks again as you build.' },
  warning:  { name: 'Early warning', need: 9, desc: 'Spots incoming attacks early and moves troops to the fortress that will be hit.' },
  gambit:   { name: "Hadrian's Gambit", need: 10, desc: 'Rings the domain with fortresses and walls along its edges, and upgrades them over time.' },
  research: { name: 'Research director', need: 12, desc: 'Steers the scientists: research in this domain up to 30% faster (more with more compute).' },
  war:      { name: 'War command', need: 10, desc: 'Takes command of the troops you allot it when you are at war, with the strategy you pick.' },
  diplo:    { name: 'Diplomacy', need: 20, desc: 'Keeps treaties renewed, seeks peace when a war goes badly, and demands surrender from a beaten enemy.' },
};
const STRATS = {
  defensive: { name: 'Defensive', need: 10, desc: 'Holds your borders: reinforces the threatened front and wears down every attack.' },
  guerrilla: { name: 'Guerrilla', need: 16, desc: 'Ambushes attackers and pulls back before they can hit hard: best against bigger armies.' },
  pillage:   { name: 'Pillage', need: 22, desc: "Rushes into enemy land, takes a town and its stores, and pulls back to your border when their troops come." },
  conquest:  { name: 'Conquest', need: 28, desc: 'Takes the fight to them: strikes their weakest towns again and again.' },
};
const ACT_ALONE = 25;                              // compute at which it acts on big moves without asking
const aiOfDomain = C => { const b = compOf(C); return b && (b.lvl || 0) >= 3 ? b : null; };
function aiState(b) { return b.ai || (b.ai = { energy: 0.25, pct: 0.25, troops: 0.25, strat: 'defensive', cmds: {}, ledger: null, log: [] }); }
// compute: data centers are its brain, power its blood
function aiCompute(C) {
  const b = aiOfDomain(C);
  if (!b) return 0;
  return Math.round((dcCount(C) * 2 + Math.sqrt(Math.max(0, C.aiMW || 0)) * 1.6) * 10) / 10;
}
const aiCan = (C, need) => aiCompute(C) >= need;
// its allowance: a share of the stock when you set it, plus the same share of everything made since
function aiLedger(b, C) {
  const A = aiState(b);
  if (!A.ledger || A.ledgerPct !== A.pct) { A.ledger = {}; for (const r of RESOURCES) A.ledger[r] = Math.max(0, C.res[r]) * A.pct; A.ledgerPct = A.pct; }
  return A.ledger;
}
function aiSpend(b, C, cost) {
  const L = aiLedger(b, C);
  for (const r in cost) if ((L[r] || 0) < cost[r] || C.res[r] < cost[r]) return false;
  for (const r in cost) L[r] -= cost[r];
  return true;
}
function aiNote(b, txt) { const A = aiState(b); A.log.unshift(`${fmtClock(game.time)} ${txt}`); A.log.length = Math.min(A.log.length, 8); }
const fmtClock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// a big move: with enough compute it just does it and tells you; otherwise it asks
function aiAsk(b, C, title, body, act) {
  if (aiCan(C, ACT_ALONE)) { act(); aiNote(b, title); notify(`🤖 ${title}`, body + ' (Your AI decided this itself.)'); return; }
  const A = aiState(b);
  if (A.asked && game.time - A.asked < 60) return;
  A.asked = game.time;
  notify(`🤖 Your AI asks: ${title}?`, body, [{ label: 'Yes', cls: 'go', act: () => { act(); aiNote(b, title); } }, { label: 'No', act: () => {} }]);
}
// a free spot for a building near a tile, in the same domain
function aiSpotNear(C, t, type, R = 10) {
  const x0 = t % W, y0 = (t / W) | 0;
  for (let r = 1; r <= R; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = x0 + dx, y = y0 + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (countryAt(i) === C && !canBuild(i, type)) return i;
  }
  return -1;
}
function aiBuild(b, C, i, type) {
  if (i < 0 || !isUnlocked(type)) return false;
  const cost = totalCost(type, planFor(i, type), i);
  const short = missingFor(cost, C);
  if (!short && !aiSpend(b, C, cost)) return false;
  if (short && !(WORLD || game.shipIns.length < 3)) return false;   // short at home: it waits (other worlds' AIs may order)
  const quiet = toast; toast = () => {};          // it builds quietly; its log says what it did
  let ok = false;
  buildAuto = 'ai';
  try { ok = tryBuild(i, type); } finally { toast = quiet; buildAuto = null; }
  if (!ok) return false;
  if (short) aiNote(b, `ordered materials from another world for a ${CFG.buildings[type].name.toLowerCase()}`);
  aiNote(b, `built a ${CFG.buildings[type].name.toLowerCase()}`);
  return true;
}
let aiTimer2 = 0;
function stepAIs(dt) {
  for (const b of game.buildings) {                // the allowance grows with what's made
    if (b.type !== 'computer' || (b.lvl || 0) < 3 || !b.ai || !b.ai.ledger) continue;
    const C = countryAt(b.i);
    if (C) for (const r of RESOURCES) if ((C.prod[r] || 0) > 0) b.ai.ledger[r] += C.prod[r] * b.ai.pct * dt;
  }
  for (const r of game.raids) aiAmbush(r, dt);
  if ((aiTimer2 += dt) < 3) return;
  aiTimer2 = 0;
  for (const C of game.countries) {
    const b = C.alive && aiOfDomain(C);
    if (!b) continue;
    const A = aiState(b), on = k => A.cmds[k] && aiCan(C, AICMD[k].need);
    try {
      if (on('build')) aiDoBuild(b, C);
      if (on('grid')) aiDoGrid(b, C);
      if (on('trade')) aiDoTrade(b, C);
      if (on('logistics')) aiDoLogistics(b, C);
      if (on('roads')) aiDoRoads(b, C);
      if (on('warning')) aiDoWarning(b, C);
      if (on('gambit')) aiDoGambit(b, C);
      if (on('war')) aiDoWar(b, C);
      if (on('diplo')) aiDoDiplo(b, C);
    } catch (e) { console.warn('AI step', e); }
  }
}
// research director: a bonus on top of the computer's own
const aiResearchBonus = C => { const b = aiOfDomain(C); return b && b.ai && b.ai.cmds.research && aiCan(C, AICMD.research.need) ? Math.min(0.6, 0.12 + aiCompute(C) * 0.006) : 0; };
// ---------- the commands ----------
function aiDoBuild(b, C) {
  const S = settlementsOf(C), A = aiState(b);
  if (!S.length || game.time - (A.buildAt || 0) < 15) return;   // one project at a time, and give each a chance to work
  A.buildAt = game.time;
  const near = S[(Math.random() * S.length) | 0].i;
  // a farm only when the territory makes less wheat than it eats (what the fields yield, delivered or not), for a while
  const WH = CFG.wheat, net = (C.prod.wheat || 0) - (C.people * WH.perPerson + (C.feedWheat || 0));
  if (net < 0) { if (A.wheatShort == null) A.wheatShort = game.time; } else A.wheatShort = null;
  if (A.wheatShort != null && game.time - A.wheatShort >= AI_COLLECT.farmShort) { const i = aiSpotNear(C, near, 'farm', 12); if (aiBuild(b, C, i, 'farm')) { A.wheatShort = game.time; return; } }
  if ((C.sat ?? 1) < 0.95) {
    for (const t of ['solar', 'oilplant', 'burner']) if (isUnlocked(t) && (t !== 'solar' || C.res.silicon > 20) && (t !== 'oilplant' || C.res.oil > 60)) { if (aiBuild(b, C, aiSpotNear(C, near, t, 12), t)) return; }
  }
  // a winter reserve (2026-12-02): in autumn, where winters bite, a granary when the wheat stores are nearly full
  { const y = (near / W) | 0, sn = seasonAt(y); if (sn === 2 && bandOf(latOf(y)) >= 3 && (C.res.wheat || 0) > 0.85 * ((C.store && C.store.wheat) || 1e9) && ((C.pw && C.pw.granaries) || 0) < 4 && aiBuild(b, C, aiSpotNear(C, near, 'granary', 8), 'granary')) return; }
  // collectors: one for each cluster nobody works yet, placed to reach as much of it as it can; a big cluster gets
  // another only where a good part of it is still out of every collector's reach
  marksHere();
  for (let di = 0; di < deposits.length; di++) {
    const d = deposits[di];
    if (!d.tiles.length || !depVisible(di) || d.type === 'wheat' || countryAt(d.tiles[0]) !== C) continue;
    const type = d.type === 'forest' ? 'cabin' : d.type === 'oil' ? 'derrick' : d.type === 'silicon' ? 'refinery' : 'camp';
    if (!isUnlocked(type)) continue;
    const i = aiCollectorSpot(C, d, type);
    if (i >= 0 && aiBuild(b, C, i, type)) return;
  }
  aiPruneCollectors(b, C);
}
// where a new collector on cluster d should go (-1: none needed): the open spot that reaches the most of the cluster
// that no collector (built or being built) reaches yet; only if that's a good part of it
const AI_COLLECT = { minNew: 6, minShare: 0.3, farmShort: 45, pruneEvery: 60 };   // (AI's numbers)
function aiCollectorSpot(C, d, type) {
  const R = CFG.collectorReach, side = sideOf(d.tiles[0]);
  const mine = d.tiles.filter(t => countryAt(t) === C && sideOf(t) === side);
  if (!mine.length) return -1;
  const U = mine.filter(t => !claimedTile(t, -1, d.type, R));
  if (!U.length) return -1;
  if (U.length < mine.length && U.length < Math.max(AI_COLLECT.minNew, mine.length * AI_COLLECT.minShare)) return -1;   // mostly worked already
  let sx = 0, sy = 0; for (const t of U) { sx += t % W; sy += (t / W) | 0; }
  const cx = Math.round(sx / U.length), cy = Math.round(sy / U.length), span = R + 6, cand = [];
  for (let dy = -span; dy <= span; dy++) for (let dx = -span; dx <= span; dx++) {
    const x = cx + dx, y = cy + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (countryAt(i) !== C || building[i]) continue;
    let n = 0; for (const t of U) { const ex = t % W - x, ey = ((t / W) | 0) - y; if (ex * ex + ey * ey <= R * R) n++; }
    if (n) cand.push([n, -(dx * dx + dy * dy), i]);
  }
  cand.sort((p, q) => q[0] - p[0] || q[1] - p[1]);
  for (const [, , i] of cand.slice(0, 24)) if (!canBuild(i, type)) return i;
  return -1;
}
// now and then, a collector with nothing left to work, or whose every tile another collector already works, comes down
function aiPruneCollectors(b, C) {
  const A = aiState(b);
  if (game.time - (A.pruneAt || 0) < AI_COLLECT.pruneEvery) return;
  A.pruneAt = game.time;
  const R = CFG.collectorReach;
  for (const q of game.buildings) {
    if (!['cabin', 'camp', 'derrick', 'refinery'].includes(q.type) || q.site || q.raze || countryAt(q.i) !== C || underway(q)) continue;
    const kinds = COLLECT_KINDS(q.type), side = sideOf(q.i);
    let any = 0, own = 0;
    eachInReach(q.i, t => { if (!harvestable(t, side, kinds)) return; any++; if (!claimedTile(t, q.i, deposits[depositOf[t]].type, R)) own++; }, R);
    if (any && own) continue;                      // it works something nobody else does
    if (razeOrder(q.i)) { aiNote(b, any ? `took down a ${CFG.buildings[q.type].name.toLowerCase()} whose ground another already works` : `took down a ${CFG.buildings[q.type].name.toLowerCase()} with nothing left to work`); return; }
  }
}
function aiDoGrid(b, C) {
  if (!game.research.done.has('batteries')) return;
  const want = Math.ceil(Math.max(2, (C.mw.need || 0) / 10));
  if ((C.res.batteries || 0) >= want) return;
  const K = CRAFTS.battery;
  if (aiSpend(b, C, K.cost)) { for (const r in K.cost) C.res[r] -= K.cost[r]; C.res.batteries += 1; aiNote(b, 'crafted a battery'); }
}
function aiDoTrade(b, C) {
  const A = aiState(b);
  if (game.time - (A.tradeAt || 0) < 30) return;
  A.tradeAt = game.time;
  const over = RESOURCES.filter(r => C.store && C.store[r] && C.res[r] > C.store[r] * 0.85 && r !== 'gold').sort((p, q) => C.res[q] / C.store[q] - C.res[p] / C.store[p])[0];
  const short = shortages(C).map(([r]) => r).find(r => r !== 'gold' && resKnown(r));
  // a friendly nation first, then the market
  if (over && short) {
    const give = Math.floor(C.res[over] * 0.25), ask = Math.floor(give * PRICE[over] / PRICE[short] * 0.9);
    for (const n of game.nations.filter(n => n.alive && !n.hostile && getOp('P', n.id) > 0 && nearestDomain(n.lx, n.ly) === C)) {   // (a trade is paid from the territory nearest the nation: only when that is this one)
      const offer = { give: { res: { [over]: give }, towns: [] }, ask: { res: { [short]: ask }, towns: [] } };
      if (ask >= 5 && aiConsider(n, offer).accept && aiSpend(b, C, { [over]: give })) { doTrade(n, offer); aiNote(b, `traded ${give} ${over} for ${ask} ${short} with ${n.short}`); return; }
    }
  }
  // then for gold: the nation that pays most for the surplus, or sells the shortage cheapest (round 30: there is no
  // market of its own any more; the prices are the nations')
  const lot = 50, ns = game.nations.filter(n => n.alive && n.tiles && !n.hostile && !n.human && nearestDomain(n.lx, n.ly) === C);
  if (over && C.res[over] >= lot) {
    let best = null;
    for (const n of ns) { const r = quoteFrom(n, {}, { [over]: lot }, C); if (r.quote && r.quote.gold < 0 && (!best || r.quote.gold < best.gold)) best = r.quote; }
    if (best && aiSpend(b, C, { [over]: lot })) { doTrade(game.nations[best.n], quoteDeal(best), C); aiNote(b, `sold ${lot} ${over} to ${game.nations[best.n].short} for ${fmtG(-best.gold)} gold`); return; }
  }
  if (short) {
    let best = null;
    for (const n of ns) { const r = quoteFrom(n, { [short]: lot }, {}, C); const k = r.quote && r.quote.get[short]; if (k && r.quote.gold > 0 && (!best || r.quote.gold / k < best.gold / best.get[short])) best = r.quote; }
    if (best && goldOf(C) >= best.gold && aiSpend(b, C, { gold: best.gold })) { doTrade(game.nations[best.n], quoteDeal(best), C); aiNote(b, `bought ${best.get[short]} ${short} from ${game.nations[best.n].short} for ${fmtG(best.gold)} gold`); }
  }
}
function aiDoLogistics(b, C) {
  const full = game.buildings.filter(q => q.full && countryAt(q.i) === C).length, cars = game.cars.filter(v => v.country === C.id).length;
  if (full < 2 || cars > 40) return;
  const cost = FLEET.car.tiers[Math.max(0, fleetTarget('car'))].cost;
  if (aiSpend(b, C, cost)) { const S = nearestSettlement(C, C.lx, C.ly); if (S) { for (const r in cost) C.res[r] -= cost[r]; addCar(C, S); aiNote(b, 'bought a hauler'); } }
}
// road restructuring: the AI looks at each of the domain's roads as a whole, against every building that needs hauling,
// and relays a road when a new shape serves them better overall (less off-road hauling for the extra road everyone
// drives). How far it may stretch a road grows with its compute (data centers and power): from 20% longer than the
// road was first laid, up to 50%. It looks again whenever buildings come or go. Spur roads (optional, paid in stone)
// join anything no road can be bent to reach.
const aiRoadStretch = C => 0.2 + 0.3 * clamp((aiCompute(C) - AICMD.roads.need) / 30, 0, 1);
function aiRoadBlds(C) {
  const out = [];
  for (const q of game.buildings) {
    if (countryAt(q.i) !== C || underway(q) || q.type === 'settlement') continue;
    if (!(HARVESTS[q.type] || linkKind(q.type) || q.type === 'pad' || q.type === 'base' || q.type === 'fort')) continue;
    out.push({ i: q.i, load: HARVESTS[q.type] ? 1 + Math.min(2, (q.prodRate || boxSum(q.buf || {}) / 40)) : 0.8 });
  }
  return out;
}
// how well a road shape serves the buildings: off-road hauling (5x slower than on the road) plus the road's own length
function roadScore(pts, len, blds) {
  let off = 0;
  for (const q of blds) {
    const qx = q.i % W + 0.5, qy = ((q.i / W) | 0) + 0.5;
    let d = Infinity;
    for (let k = 0; k < pts.length; k += 2) d = Math.min(d, Math.hypot(pts[k][0] - qx, pts[k][1] - qy));
    if (d < 14) off += Math.max(0, d - 1) * q.load * 10;   // a building within a tile of the road is served from it
  }
  return off + len * 2;
}
function aiDoRoads(b, C) {
  const A = aiState(b);
  aiPruneRoads(b, C);
  if (game.time - (A.roadAt || 0) < 20) return;
  A.roadAt = game.time;
  const blds = aiRoadBlds(C), sig = blds.map(q => q.i).join(','), stretch = aiRoadStretch(C);
  if (A.roadSig !== sig || A.roadStretch !== stretch) { A.roadSig = sig; A.roadStretch = stretch; A.roadDone = {}; }   // new buildings, or more compute: look again
  for (const r of roads) {
    if (r.side <= 0 || r.cut != null || roadWorks(r) || countryAt(r.a) !== C || countryAt(r.b) !== C || A.roadDone[r.key]) continue;
    A.roadDone[r.key] = true;
    if (r.len0 == null) r.len0 = r.bent ? Math.hypot(r.a % W - r.b % W, ((r.a / W) | 0) - ((r.b / W) | 0)) * 1.08 : r.len;   // as first laid
    const near = blds.filter(q => { const x = q.i % W + 0.5, y = ((q.i / W) | 0) + 0.5; return r.pts.some((p, k) => k % 3 === 0 && Math.hypot(p[0] - x, p[1] - y) < 14); });
    const plain = makeLine(r.a, r.b, r.side, false, 12000);
    const L = roadServe(r.a, r.b, r.side, r.len0 * (1 + stretch), near) || plain;
    if (!L) continue;
    const now = roadScore(r.pts, r.len, near), then = roadScore(L.pts, L.len, near);
    if (then > now - Math.max(8, now * 0.03)) continue;   // not clearly better: leave it be
    if (!roadThroughWalls(L)) continue;            // it would cut through a wall
    roads = roads.filter(x => x !== r);
    const dur = Math.round(8 + L.len * 0.6);
    roads.push({ ...L, key: r.key, side: r.side, kind: 'road', a: r.a, b: r.b, bent: true, len0: r.len0, lanes: r.lanes, works: game.time + dur });
    markNet();
    // haulers on their way over that road find another route, a few each step (all of a big fleet at once froze the game for seconds)
    for (const v of game.cars) if (v.pts && v.country === C.id && v.act && v.via && v.via.indexOf(r, v.k) >= 0) v.reroute = true;
    aiNote(b, `is relaying a road to serve ${near.length} building${near.length === 1 ? '' : 's'} better (${Math.round((L.len / r.len0 - 1) * 100)}% longer than first laid; closed for ${dur} s)`);
    return;                                        // one road at a time
  }
  // spur roads, if you allow them: a building still far from any road gets a short road of its own, paid in stone
  if (!A.spurs) return;
  for (const q of blds) {
    const B = buildingAt(q.i);
    if (!B || isConnected(B)) continue;
    let d = Infinity;
    for (const r of roads) if (r.side > 0 && !roadWorks(r)) for (let k = 0; k < r.pts.length; k += 2) d = Math.min(d, Math.hypot(r.pts[k][0] - (q.i % W + 0.5), r.pts[k][1] - (((q.i / W) | 0) + 0.5)));
    if (d < 3) continue;                           // near enough a road already
    const P = connectPlan(B);
    if (P.why || !aiSpend(b, C, P.cost)) continue;
    for (const [r2, n] of Object.entries(P.cost)) C.res[r2] -= n;
    roadThroughWalls(P.line);
    game.connects.push({ a: B.i, b: P.to, ...P.line });
    markNet();
    aiNote(b, `built a spur road to a ${CFG.buildings[B.type].name.toLowerCase()} (${P.cost.stone} stone)`);
    return;
  }
}
function aiDoWarning(b, C) {
  for (const r of game.raids) {
    if (r.warned || r.dom !== C.id && r.lx != null) continue;
    const n = game.nations[r.n];
    r.warned = true;
    // move allotted troops to the fortress nearest where they're heading
    const tgt = byType('fort').filter(q => q.type === 'fort' && countryAt(q.i) === C && !underway(q)).sort((p, q) => tileDist(p.i, r.tx, r.ty) - tileDist(q.i, r.tx, r.ty))[0];
    const bases = byType('base').filter(q => q.type === 'base' && countryAt(q.i) === C && (q.units || 0) > 2);
    let moved = 0;
    if (tgt) for (const q of bases) { const k = Math.floor(q.units * aiState(b).troops); if (k > 0) { q.units -= k; tgt.units = (tgt.units || 0) + k; moved += k; } }
    notify(`🤖 Early warning: ${n ? n.short : 'an enemy'} is coming`, `${Math.round(r.budget)} troops heading for ${C.short}.${moved ? ` Your AI moved ${moved} troops to the fortress in their way.` : ''}`);
    aiNote(b, `warned of an attack${moved ? `, moved ${moved} troops` : ''}`);
  }
}
// Hadrian's Gambit: fortresses along the domain's edge, walled together, upgraded over time
// Hadrian's Gambit (round 26, owner's rules): one line of forts and wall along the border, mainly facing nations; no
// zigzags. A new line goes up only once the border has moved far enough past the walls already there: 25 tiles where
// an enemy is close opposite, otherwise 30 to 60, the thinner the land the sooner (a short wall is a cheap wall).
// Edges facing open land or the sea get a line only if a nation lies out that way, and only after the rest.
const GAMBIT = { spacing: 18, inset: 3, link: 28, threat: 40, gapThreat: 25, gapMin: 30, gapMax: 60, far: 120 };   // tiles (AI's numbers, gaps the owner's)
function gambitEdges(C) {
  const [x0, y0, x1, y1] = C.box || [0, 0, -1, -1], out = [];
  if (x1 < x0) return out;
  const foe = t => { const a = aiOf[t]; if (!a) return false; const n = game.nations[a - 1]; return !!n && n.alive && !allied('P', n.id); };
  const area = (x1 - x0 + 1) * (y1 - y0 + 1), tries = Math.min(4000, area);
  for (let k = 0; k < tries; k++) {
    const x = x0 + ((Math.random() * (x1 - x0 + 1)) | 0), y = y0 + ((Math.random() * (y1 - y0 + 1)) | 0), i = idx(x, y);
    if (countryAt(i) !== C) continue;
    let dir = null;
    for (const [dx, dy] of DIRS4) { const u = inb(x + dx * 3, y + dy * 3) ? idx(x + dx * 3, y + dy * 3) : -1; if (u >= 0 && countryAt(u) !== C && (isLand(u) || !isLand(u))) { dir = [dx, dy]; break; } }
    if (!dir) continue;
    // what lies out there: a nation close by (threat), or open land / sea with a nation somewhere that way
    let near = false, far = false;
    for (let a = 0; a < 8 && !near; a++) { const ca = Math.cos(a * Math.PI / 4), sa = Math.sin(a * Math.PI / 4); for (let d = 4; d <= GAMBIT.threat; d += 4) { const px = Math.round(x + ca * d), py = Math.round(y + sa * d); if (inb(px, py) && foe(idx(px, py))) { near = true; break; } } }
    if (!near) { const base = Math.atan2(dir[1], dir[0]); for (let a = -2; a <= 2 && !far; a++) { const ang = base + a * 0.25; for (let d = 6; d <= GAMBIT.far; d += 6) { const px = Math.round(x + Math.cos(ang) * d), py = Math.round(y + Math.sin(ang) * d); if (inb(px, py) && foe(idx(px, py))) { far = true; break; } } } }
    if (!near && !far) continue;                   // nothing to wall against out there
    // how thin the land is here: your land straight back from the edge (the shorter, the cheaper a wall across it)
    let width = 0; for (let d = 1; d <= 100; d++) { const px = x - dir[0] * d, py = y - dir[1] * d; if (!inb(px, py) || countryAt(idx(px, py)) !== C) break; width = d; }
    out.push({ i, x, y, dir, near, width });
  }
  return out;
}
function aiDoGambit(b, C) {
  const A = aiState(b);
  if (game.time - (A.gambitAt || 0) < 8) return;
  A.gambitAt = game.time;
  if (!isUnlocked('fort')) return;
  const forts = byType('fort').filter(q => q.type === 'fort' && countryAt(q.i) === C);
  // a wall (or fortress) of yours behind this edge, within `gap` tiles straight back: then it's too soon for a new line
  const behind = (e, gap) => {
    for (let d = 1; d <= gap; d++) for (let s2 = -1; s2 <= 1; s2++) {
      const px = e.x - e.dir[0] * d + e.dir[1] * s2, py = e.y - e.dir[1] * d + e.dir[0] * s2;
      if (!inb(px, py)) continue;
      const t = idx(px, py);
      if ((NET[t] & 2) || (building[t] === BLD_CODE.fort && (buildingAt(t) || {}).gl != null)) return true;
    }
    return false;
  };
  // 1) a fortress on the border line where it has none: nation-facing edges first, the far ones only after
  const edges = gambitEdges(C).sort((p, q) => (q.near - p.near) || (p.width - q.width));
  for (const pass of [true, false]) {
    for (const e of edges) {
      if (e.near !== pass) continue;
      if (forts.some(f => f.gl != null && Math.hypot(f.i % W - e.x, ((f.i / W) | 0) - e.y) < GAMBIT.spacing)) continue;   // the line already has a fort near here
      const gap = e.near ? GAMBIT.gapThreat : clamp(GAMBIT.gapMin + (GAMBIT.gapMax - GAMBIT.gapMin) * (e.width - 20) / 80, GAMBIT.gapMin, GAMBIT.gapMax);
      if (behind(e, gap)) continue;                  // too close in front of the walls already there
      const spot = aiSpotNear(C, idx(clamp(e.x - e.dir[0] * GAMBIT.inset, 0, W - 1), clamp(e.y - e.dir[1] * GAMBIT.inset, 0, H - 1)), 'fort', 3);
      if (spot < 0) continue;
      if (aiBuild(b, C, spot, 'fort')) { const f = buildingAt(spot); if (f) f.gl = (A.gline = A.gline || 1); return; }
    }
    if (pass && edges.some(e => e.near)) break;    // the nation-facing border comes first
  }
  // 2) the wall: each fort of the line joined to its neighbours along the border, at most two each (a line, not a web)
  const line = forts.filter(f => f.gl != null && !underway(f) && owner[f.i]);
  const deg = f => game.walls.filter(w => w.a === f.i || w.b === f.i).length;
  const pairs = [];
  for (const f of line) for (const g of line) {
    if (f.i >= g.i || deg(f) >= 2 || deg(g) >= 2 || game.walls.some(w => (w.a === f.i && w.b === g.i) || (w.a === g.i && w.b === f.i))) continue;
    const d = Math.hypot(f.i % W - g.i % W, ((f.i / W) | 0) - ((g.i / W) | 0));
    if (d <= GAMBIT.link) pairs.push([d, f, g]);
  }
  pairs.sort((p, q) => p[0] - q[0]);
  // the wall must run along the border (its middle stays near the edge), and never close a triangle of forts
  const nearEdge = (x, y) => { for (let r = 1; r <= GAMBIT.inset + 4; r++) for (let a = 0; a < 12; a++) { const px = Math.round(x + Math.cos(a * Math.PI / 6) * r), py = Math.round(y + Math.sin(a * Math.PI / 6) * r); if (inb(px, py) && countryAt(idx(px, py)) !== C) return true; } return false; };
  const linked = (p, q) => game.walls.some(w => (w.a === p && w.b === q) || (w.a === q && w.b === p));
  for (const [, f, g] of pairs) {
    if (deg(f) >= 2 || deg(g) >= 2) continue;
    const [fx, fy] = tileCenter(f.i), [gx, gy] = tileCenter(g.i);
    if (![0.3, 0.5, 0.7].every(u => nearEdge(fx + (gx - fx) * u, fy + (gy - fy) * u))) continue;
    if (line.some(h => h !== f && h !== g && linked(h.i, f.i) && linked(h.i, g.i))) continue;
    const P = wallPlan(f, g);
    if (P.why || !aiSpend(b, C, P.cost)) continue;
    C.res.stone -= P.cost.stone;
    game.walls.push({ a: f.i, b: g.i, ...P.line, dmg: 0, up: {} });
    markNet();
    aiNote(b, `walled two fortresses along the border (${Math.round(P.line.len)} tiles)`);
    return;
  }
  // 3) upgrades, a bit at a time
  for (const w of game.walls) {
    if (countryAt(w.a) !== C) continue;
    for (const u of ['turret', 'aa', 'iron']) {
      if (w.up && w.up[u] || !game.research.done.has(WALLUP[u].tech)) continue;
      const cost = upgradeCost(wallGroupOf(w), u);
      if (cost && !missingFor(cost, C) && aiSpend(b, C, cost)) { for (const r in cost) C.res[r] -= cost[r]; for (const v of wallGroupOf(w)) (v.up || (v.up = {}))[u] = true; markNet(); aiNote(b, `added ${WALLUP[u].name.toLowerCase()} to a wall`); return; }
    }
  }
}
// war command: the allotted troops, used the way you chose
function aiDoWar(b, C) {
  const A = aiState(b), foes = game.nations.filter(n => n.alive && n.hostile && n.tiles);
  if (!foes.length && !A.pillage) return;
  const st = STRATS[A.strat] && aiCan(C, STRATS[A.strat].need) ? A.strat : 'defensive';
  const mine = garrisons().filter(g => countryAt(g.i) === C), troops = mine.reduce((t, g) => t + (g.units || 0), 0) * A.troops;
  const strike = foes.length && (st === 'conquest' || st === 'pillage') && !A.pillage && game.time - (A.strikeAt || 0) >= (st === 'conquest' ? 25 : 45) && troops >= 8 && !game.attacks.some(a => a.ai);
  // the weakest town of the nearest enemy: close to your border
  const n0 = strike ? foes.sort((p, q) => Math.hypot(p.lx - C.lx, p.ly - C.ly) - Math.hypot(q.lx - C.lx, q.ly - C.ly))[0] : null;
  const town = n0 ? byType('settlement').filter(q => q.type === 'settlement' && aiOf[q.i] === n0.id + 1).sort((p, q) => tileDist(p.i, C.lx, C.ly) - tileDist(q.i, C.lx, C.ly))[0] : null;
  if (town) {
    const n = n0, keep = game.troopPct;
    game.troopPct = Math.round(A.troops * 100);
    let ok = false;
    const quiet = toast; toast = () => {};
    try { ok = launchAttack(n, town.i % W, (town.i / W) | 0); } finally { toast = quiet; game.troopPct = keep; }
    A.strikeAt = game.time;
    if (ok !== false) {
      const at = game.attacks[game.attacks.length - 1];
      if (at) at.ai = true;
      if (st === 'pillage') {                      // remember their land around the town, to hand it back after
        const tiles = [], x0 = town.i % W, y0 = (town.i / W) | 0;
        for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const x = x0 + dx, y = y0 + dy; if (inb(x, y) && aiOf[idx(x, y)] === n.id + 1) tiles.push(idx(x, y)); }
        A.pillage = { n: n.id, town: town.i, until: game.time + 70, tiles };
      }
      aiNote(b, `${st === 'pillage' ? 'raided' : 'attacked'} ${n.short}`);
    }
  }
  // pillage: when their troops come (or time's up), give the land back and come home with the loot
  if (A.pillage) {
    const P = A.pillage, n = game.nations[P.n], near = game.raids.some(r => r.n === P.n && r.lx != null && tileDist(P.town, r.lx, r.ly) < 30);
    if (game.time > P.until || near || !n || !n.alive) {
      let back = 0;
      const tb = buildingAt(P.town); if (tb) tb.inv = {};   // the loot is already home: nothing left in the town to lose
      if (n && n.alive) for (const i of P.tiles) if (owner[i]) { aiTake(n, i); back++; }
      A.pillage = null;
      if (back) { game.landDirty = true; aiNote(b, `pulled back from ${n.short}'s land with the loot`); }
    }
  }
}
// defensive and guerrilla: attackers in an AI domain lose men faster (ambushed, or met by the reinforced front)
function aiAmbush(r, dt) {
  if (r.lx == null || r.dom == null) return;
  const C = liveCountry(r.dom), b = C && aiOfDomain(C);
  if (!b || !b.ai || !b.ai.cmds.war || !aiCan(C, AICMD.war.need)) return;
  const A = b.ai, st = STRATS[A.strat] && aiCan(C, STRATS[A.strat].need) ? A.strat : 'defensive';
  const mine = garrisons().filter(g => countryAt(g.i) === C), troops = mine.reduce((t, g) => t + (g.units || 0), 0) * A.troops;
  if (troops < 1) return;
  const k = Math.min(r.budget, troops * (st === 'guerrilla' ? 0.03 : 0.015) * dt * (1 + aiCompute(C) / 40));
  r.budget -= k; r.killed = (r.killed || 0) + k;
  if (st !== 'guerrilla') { const g = mine.find(g2 => (g2.units || 0) > 1); if (g) g.units = Math.max(0, g.units - k * 0.25); }   // a guerrilla ambush costs almost nothing
}
function aiDoDiplo(b, C) {
  const A = aiState(b);
  if (game.time - (A.dipAt || 0) < 30) return;
  A.dipAt = game.time;
  for (const n of game.nations.filter(n => n.alive && n.tiles)) {
    if (n.hostile) {
      const L = warLosing(n);
      if (L >= 1) { aiAsk(b, C, `Demand ${n.short}'s total surrender`, `${n.full} is beaten. Total surrender would hand you all its land, towns, troops and stores.`, () => { const r = aiSurrender(n, { total: true }); if (r.accept) doSurrender(n, { total: true }); else toast(`${n.short}: ${r.why}`); }); continue; }
      if (C.lost && fearOf(n) < 0.6) { aiAsk(b, C, `Ask ${n.short} for peace`, `The war with ${n.full} is going badly for you.`, () => { const r = aiPeace(n); toast(`${n.short}: ${r.why}`); }); continue; }
      continue;
    }
    if (!treaty('nonagg', n.id) && touchesYou(n) && aiTreaty(n, 'nonagg').accept) { signTreaty(n, 'nonagg'); aiNote(b, `signed a non-aggression treaty with ${n.short}`); return; }
    if (!treaty('research', n.id) && aiTreaty(n, 'research').accept) { signTreaty(n, 'research'); aiNote(b, `signed a research pact with ${n.short}`); return; }
  }
}
// ---------- its panel: open the computer ----------
function computerLines(b, C, lines, btns) {
  const L = COMP[b.lvl || 0], fx = compFx(C);
  lines.push(`<b>${L.name}</b> · ${Math.round(L.mw)} MW${(b.lvl || 0) <= 2 ? ` · ${dcCount(C)} data center${dcCount(C) === 1 ? '' : 's'} (+${dcCount(C)}%)` : ''}`);
  lines.push(`In ${C.short}: power use −${Math.round(fx.power * 100)}%, wheat +${Math.round(fx.wheat * 100)}%, troop training +${Math.round(fx.train * 100)}%, research +${Math.round(fx.research * 100)}%${fx.range > 1 ? `, rocket range x${fx.range}` : ''}${(C.sat ?? 1) < 0.99 ? ` <span class="a">(underpowered: ${Math.round((C.sat ?? 1) * 100)}%)</span>` : ''}.`);
  const nx = COMP[(b.lvl || 0) + 1];
  if (nx) btns.push({ label: `Upgrade to ${nx.short} · ${costText(nx.cost)}`, cls: game.research.done.has(nx.tech) && !missingFor(nx.cost, C) ? 'go' : '', act: () => { upgradeComputer(b); refreshCard(true); }, off: !game.research.done.has(nx.tech) || !!missingFor(nx.cost, C) });
  if (nx && !game.research.done.has(nx.tech)) lines.push(`<span class="d">Next: ${nx.short}, with ${TECH[nx.tech].name}.</span>`);
  if ((b.lvl || 0) >= 3) btns.push({ label: '🤖 Open the AI', cls: 'go', act: () => showAIPanel(b) });
}
let aiTab = 'commands';
function showAIPanel(b) {
  const C = countryAt(b.i);
  if (!C) return;
  const A = aiState(b), cp = aiCompute(C);
  const tabs = ['commands', 'war', 'energy', 'log'].map(t => `<button class="ai-tab${aiTab === t ? ' on' : ''}" data-tab="${t}">${{ commands: 'Commands', war: 'Military', energy: 'Energy', log: 'Log' }[t]}</button>`).join('');
  let body = '';
  if (aiTab === 'commands') {
    body = `<div class="ai-row">Resources it may use: <input type="range" min="0" max="100" step="5" data-k="pct" value="${Math.round(A.pct * 100)}"> <b>${Math.round(A.pct * 100)}%</b> <span class="d">of what's in ${C.short} now, and of what's made from now on</span></div>` +
      Object.entries(AICMD).filter(([k]) => k !== 'war').map(([k, K]) => { const ok = cp >= K.need; return `<label class="ai-cmd${ok ? '' : ' locked'}"><input type="checkbox" data-cmd="${k}" ${A.cmds[k] ? 'checked' : ''} ${ok ? '' : 'disabled'}> <b>${K.name}</b>${ok ? '' : ` <span class="d">(needs compute ${K.need})</span>`}<span>${K.desc}${k === 'roads' && ok ? ` Right now: up to ${Math.round(aiRoadStretch(C) * 100)}% longer.` : ''}</span></label>${k === 'roads' && ok ? `<label class="ai-cmd sub"><input type="checkbox" data-spurs ${A.spurs ? 'checked' : ''}> <b>Also build spur roads</b><span>Short roads of their own to buildings no road can be bent to reach. Paid in stone from its allowance.</span></label>` : ''}`; }).join('');
  } else if (aiTab === 'war') {
    const ok = cp >= AICMD.war.need;
    body = `<label class="ai-cmd${ok ? '' : ' locked'}"><input type="checkbox" data-cmd="war" ${A.cmds.war ? 'checked' : ''} ${ok ? '' : 'disabled'}> <b>Give the AI command of troops in ${C.short}</b>${ok ? '' : ` <span class="d">(needs compute ${AICMD.war.need})</span>`}<span>${AICMD.war.desc}</span></label>
      <div class="ai-row">Troops it may use: <input type="range" min="0" max="100" step="5" data-k="troops" value="${Math.round(A.troops * 100)}"> <b>${Math.round(A.troops * 100)}%</b></div>` +
      Object.entries(STRATS).map(([k, S]) => { const ok2 = cp >= S.need; return `<label class="ai-cmd${ok2 ? '' : ' locked'}"><input type="radio" name="strat" data-strat="${k}" ${A.strat === k ? 'checked' : ''} ${ok2 ? '' : 'disabled'}> <b>${S.name}</b>${ok2 ? '' : ` <span class="d">(needs compute ${S.need})</span>`}<span>${S.desc}</span></label>`; }).join('');
  } else if (aiTab === 'energy') {
    const spare = Math.max(0, (C.mw.max || 0) - (C.mw.need || 0) + (C.aiMW || 0));
    body = `<div class="ai-row">Share of ${C.short}'s spare power for the AI: <input type="range" min="0" max="100" step="5" data-k="energy" value="${Math.round(A.energy * 100)}"> <b>${Math.round(A.energy * 100)}%</b></div>
      <div>It draws <b>${fmtNum(C.aiMW || 0)} MW</b> of about ${fmtNum(spare)} MW spare (power for vehicles and other domains is never touched).</div>
      <div>Data centers: <b>${dcCount(C)}</b>. <b>Compute: ${cp}</b> (data centers x2, plus the square root of its power x1.6).</div>
      <div class="d">More compute unlocks more commands and strategies. From ${ACT_ALONE} it makes big moves (demanding surrender, asking for peace) by itself; below that it asks you first.</div>`;
  } else body = A.log.length ? A.log.map(l => `<div>${l}</div>`).join('') : '<div class="d">Nothing yet.</div>';
  showModal(`<div class="md-title">🤖 C.A.I.S. · ${C.short}</div><div class="md-body"><div class="ai-tabs">${tabs}</div><div class="ai-compute">Compute <b>${cp}</b></div>${body}</div>`, [{ label: 'Done', act: () => {} }]);
  const again = () => showAIPanel(b);
  for (const el of document.querySelectorAll('#md-text [data-tab]')) el.addEventListener('click', () => { aiTab = el.dataset.tab; again(); });
  for (const el of document.querySelectorAll('#md-text [data-cmd]')) el.addEventListener('change', () => aiSet(b, 'cmds', el.checked, el.dataset.cmd));
  for (const el of document.querySelectorAll('#md-text [data-strat]')) el.addEventListener('change', () => aiSet(b, 'strat', el.dataset.strat));
  for (const el of document.querySelectorAll('#md-text [data-spurs]')) el.addEventListener('change', () => aiSet(b, 'spurs', el.checked));
  for (const el of document.querySelectorAll('#md-text [data-k]')) el.addEventListener('change', () => { aiSet(b, el.dataset.k, (+el.value) / 100); again(); });
}
