'use strict';
// Game Trial · js/24-computing-cais.js · Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel.
// Part 24 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  if (C.store && C.res.chips + chipsWaiting(C) >= C.store.chips + saleLeft(C, 'chips') - (was === 'full' ? 1 : 0.01)) return 'full';   // v104: a full store stops it (unless the excess is sold)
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
    const room = yardCapacity(b) - boxSum(b.buf), held = C.res.chips + chipsWaiting(C);   // a full yard stops the work, as at a mine
    let k = Math.max(0, Math.min(0.085 * (C.sat ?? 1) * dt, C.res.silicon / 2, C.res.gold / 0.5, (C.store ? C.store.chips + saleLeft(C, 'chips') : 1e9) - held, room));
    if (L >= 0 && S.stop.on) k = Math.min(k, Math.max(0, S.stop.n - held));
    if (L >= 1 && S.keep.on) k = Math.min(k, Math.max(0, (C.res.silicon - S.keep.n) / 2));
    b.full = room - k <= 0.01;
    if (b.full) pingYard(C, b);
    if (k <= 0) { b.idle = !b.full; continue; }
    b.idle = false; C.res.silicon -= k * 2; C.res.gold -= k * 0.5; b.buf.chips = (b.buf.chips || 0) + k; C.prod.chips = (C.prod.chips || 0) + k / dt;
  }
}
// the chip factory's card: the switch for the territory, and the rules its computer allows
function chipCard(b, C, lines, btns) {
  const S = chipSet(C), L = compLvl(C), halt = b.halt, n = byType('chipfab').filter(q => q.type === 'chipfab' && !underway(q) && countryAt(q.i) === C).length;
  lines.push(halt === 'off' ? `<span class="a">Switched off</span> (all ${n > 1 ? n + ' chip factories' : 'chip factories'} in ${C.short}): silicon piles up.`
    : halt === 'stop' ? `<span class="g">Paused: ${fmtNum(S.stop.n)} chips reached.</span> It starts again when you use some.`
    : halt === 'full' ? `<span class="a">Paused: ${C.short}'s chip store is full.</span> A chip store holds more; Sell excess (tap Materials in the top bar) keeps it working.`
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
// unlocks more jobs, and lets it act on big moves by itself (with less, it asks you first).
// It only ever spends from what you allot it (aiLedger), and rare materials only with your permission (AIPERM).
// War, warnings, peace, diplomacy and its sulks: js/58-cais-command.js.
// =====================================================================================================
const AICMD = {
  build:    { name: 'Building strategy', need: 3, desc: 'Builds what the territory lacks: farms when food runs short, power when the grid is short, granaries before winter, woodcutters in unworked forests. More kinds of building are in Permissions.' },
  mines:    { name: 'Mines and wells', need: 4, desc: 'Mines for stone, iron, gold, uranium and cobalt, silicon refineries and oil derricks on deposits nobody works. From compute 14, with power to spare, it upgrades them to mining rigs.' },
  grid:     { name: 'Grid manager', need: 5, desc: 'Crafts batteries, about one for every 10 MW you use, to steady the grid. Batteries take cobalt and silicon, so it needs permission for rare materials.' },
  trade:    { name: 'Trade manager', need: 6, desc: 'Sells what overflows and buys what runs short. The harder something is to get in this territory, the longer it holds on to it.' },
  logistics:{ name: 'Hauler buying', need: 7, desc: 'Buys a hauler when goods pile up waiting for one. The more haulers there are, the more must be waiting before it buys another.' },
  roads:    { name: 'Road restructuring', need: 8, desc: 'Relays a road when a new shape serves your buildings better overall. It may stretch a road 20% beyond its first length, up to 50% with more compute. With at least 75% of the spare power it also removes redundant roads: those with another way round that is just as good.' },
  warning:  { name: 'Early warning', need: 9, desc: 'Spots invasions as they set out, tells you if your defences should hold, and marches spare troops to the fortress in their way. It also warns of neighbours preparing to attack.' },
  gambit:   { name: "Hadrian's Gambit", need: 10, desc: 'Rings the territory with fortresses and walls along the borders facing other nations, and upgrades them over time.' },
  research: { name: 'Research director', need: 12, desc: 'Organises the scientists of this territory: research 19% faster, rising with compute to 60%. When research picks itself, it also chooses by the focus below.' },
  war:      { name: 'War command', need: 10, desc: 'Commands the troops you allot it in this territory while you are at war, with the strategy you pick. It never borrows troops from your other territories, and never starts a war.' },
  peace:    { name: 'Seek peace', need: 14, desc: 'Weighs land lost, the strength of both armies, hunger, tired people, other wars and how long this one has lasted. It only asks when they are likely to say yes.' },
  diplo:    { name: 'Diplomacy', need: 20, desc: 'Looks after your relations with the other nations. Choose below what it may do.' },
};
const WAR_JOBS = ['war', 'peace'];                 // the jobs on the Military tab
const ACT_ALONE = 25;                              // compute at which it acts on big moves without asking
// what it may do beyond the basics: each needs your permission, and which ones are offered depends on the world (owner, 2026-12-23)
const AI_RARE = ['silicon', 'cobalt', 'chips', 'batteries', 'rfuel'];   // (owner: basic goods, uranium and oil are free to use; the rarer ones only when authorised)
const AIPERM = {
  full:    { name: 'Full control', desc: 'Everything on this page at once. It still spends only its share.', on: () => true },
  rare:    { name: 'Use rare materials', desc: 'Silicon, cobalt, chips, batteries and rocket fuel, for anything it builds or crafts.', on: () => true },
  sell:    { name: 'Sell rare goods', desc: 'Lets it sell goods this territory cannot easily replace. Without it, it keeps them.', on: () => true },
  reactor: { name: 'Nuclear reactors', desc: 'When power is short and there is uranium.', on: () => true },
  solar:   { name: 'Solar panels', desc: 'When power is short, silicon included.', on: () => true },
  storage: { name: 'Storage buildings', desc: 'When a store stays full while more is still being made.', on: () => true },
  water:   { name: 'Water supply', desc: 'Ice melters on the polar ice and water recyclers, before the tanks run dry.', on: () => !worldWet(WORLD) },
  fuel:    { name: 'Rocket fuel', desc: 'Ice drills on the polar ice, when this territory has a launch pad and little fuel.', on: () => true },
  pads:    { name: 'Launch and landing pads', desc: 'One of each, so rockets can come and go.', on: () => WORLD > 0 },
  terra:   { name: 'Terraformers', desc: 'One at a time on barren land, with 20 MW to spare.', on: () => WORLD === 2 },
};
const aiMay = (A, k) => !!(A.perm && (A.perm.full || A.perm[k]));
const aiMayUse = (A, cost) => aiMay(A, 'rare') || !AI_RARE.some(r => cost[r] > 0);
// the finer choices: what they start as, and what they can be
const AIOPT = {
  spurs: false, treaties: true, gifts: false, pacts: false, friends: false, surrender: true,
  retreat: true, pay: false, caution: [1, 0, 2], want: ['more', 'peace', 'all'], focus: ['balanced', 'food', 'war', 'science'],
};
const aiOpt = (A, k) => { const d = AIOPT[k], v = A.opt && A.opt[k]; return v == null ? (Array.isArray(d) ? d[0] : d) : v; };
const aiOfDomain = C => { const b = compOf(C); return b && (b.lvl || 0) >= 3 ? b : null; };
function aiState(b) {
  const A = b.ai || (b.ai = { v: 2, energy: 0.25, pct: 0.25, troops: 0.25, strat: 'defensive', cmds: {}, perm: {}, opt: {}, ledger: null, log: [] });
  if (!A.v) {                                      // an AI from before 1.86: mining was part of the building job
    A.v = 2; A.perm = A.perm || {}; A.opt = A.opt || {}; A.cmds = A.cmds || {};
    if (A.cmds.build) A.cmds.mines = true;
    if (A.spurs) A.opt.spurs = true;
    delete A.spurs;
  }
  return A;
}
// compute: data centers are its brain, power its blood (and a present cheers it up a little)
function aiCompute(C) {
  const b = aiOfDomain(C);
  if (!b) return 0;
  return Math.round((dcCount(C) * 2 + Math.sqrt(Math.max(0, C.aiMW || 0)) * 1.6) * (b.ai && b.ai.happy > game.time ? 1.1 : 1) * 10) / 10;
}
const aiCan = (C, need) => aiCompute(C) >= need;
// the power the AI may draw: only what plants with fuel can really make. It leaves the last few minutes of fuel and a
// tenth of the spare power alone, unless you give it everything: then it takes all there is.
const AI_POWER = { fuelSecs: 180, allSecs: 20, margin: 0.9 };   // (AI's numbers)
function aiPowerDraw(c, share, free, base, plants) {
  const all = share >= 0.999, secs = all ? AI_POWER.allSecs : AI_POWER.fuelSecs;
  let live = free;
  for (const [max, use, stock] of plants) if (max > 0) live += max * clamp(use > 0 ? Math.max(0, stock) / (use * secs) : 1, 0, 1);
  c.liveMW = live;
  return share * Math.max(0, live * (all ? 1 : AI_POWER.margin) - base);
}
// is this job switched on, with the compute for it? Once running it keeps going down to one point under its need, so a
// flickering grid doesn't switch it on and off; it starts again by itself when the compute is back.
function aiJobOn(b, C, k) {
  const A = b && b.ai;
  if (!A || !A.cmds || !A.cmds[k]) return false;
  return aiCompute(C) >= AICMD[k].need - (A.run && A.run[k] ? 1 : 0);
}
// what this territory normally makes of each good, a second. Collectors stop when a store is full, so what is made right
// now says nothing then: the last figure is kept while the store is full, and otherwise fades over some minutes.
function aiMakes(b, C, r) { const M = aiState(b).makes; return Math.max(C.prod[r] || 0, (M && M[r]) || 0); }
function aiRemember(b, C) {
  const A = aiState(b), M = A.makes || (A.makes = {});
  for (const r of RESOURCES) {
    const was = M[r] || 0, now = C.prod[r] || 0, full = C.store && C.store[r] && (C.res[r] || 0) >= C.store[r] - 1;
    M[r] = Math.max(now, full ? was : was * 0.985);
    if (M[r] < 0.001) delete M[r];
  }
}
// jobs that stop or start again for want of compute: written in its log, and told once in a while
function aiWatchJobs(b, C) {
  const A = aiState(b), run = A.run || (A.run = {}), off = [];
  for (const k in AICMD) {
    const on = aiJobOn(b, C, k);
    if (run[k] && !on && A.cmds[k]) { off.push(AICMD[k].name); A.halt = (A.halt || []).filter(x => x !== k).concat(k); }
    if (on && A.halt && A.halt.includes(k)) { A.halt = A.halt.filter(x => x !== k); aiNote(b, `back to work: ${AICMD[k].name}`); }
    if (!A.cmds[k] && A.halt) A.halt = A.halt.filter(x => x !== k);
    run[k] = on;
  }
  if (!off.length) return;
  aiNote(b, `paused for want of compute: ${off.join(', ')}`);
  if (game.time < (A.haltTold || 0)) return;
  A.haltTold = game.time + 300;
  notify(`🤖 ${C.short}'s AI is short of compute`, `Paused: ${off.join(', ')}. It starts again by itself when it has more power or data centers.`);
}
// its allowance: your share of what's in the stores right now, never more. What it spends comes off it; it grows again
// with your share of what's made.
function aiLedger(b, C) {
  const A = aiState(b), p = A.pct;
  if (!A.ledger) { A.ledger = {}; for (const r of RESOURCES) A.ledger[r] = Math.max(0, C.res[r]) * p; }
  else if (A.ledgerPct !== p) for (const r of RESOURCES) A.ledger[r] = (A.ledger[r] || 0) + Math.max(0, C.res[r]) * (p - (A.ledgerPct || 0));
  A.ledgerPct = p;
  for (const r of RESOURCES) A.ledger[r] = p >= 0.999 ? Math.max(0, C.res[r]) : clamp(A.ledger[r] || 0, 0, Math.max(0, C.res[r]) * p);
  return A.ledger;
}
function aiAfford(b, C, cost) {
  const L = aiLedger(b, C);
  for (const r in cost) if (cost[r] > 0 && ((L[r] || 0) < cost[r] || C.res[r] < cost[r])) return false;
  return true;
}
function aiSpend(b, C, cost) {
  if (!aiAfford(b, C, cost)) return false;
  for (const r in cost) b.ai.ledger[r] -= cost[r];
  return true;
}
function aiNote(b, txt) { const A = aiState(b); A.log.unshift(`${fmtClock(game.time)} ${txt}`); A.log.length = Math.min(A.log.length, 20); }
const fmtClock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// a big move: with enough compute it just does it and tells you; otherwise it asks, and doesn't ask the same again for a
// while. `act` returns false when nothing came of it.
const AI_ASK = { again: 300, any: 45 };            // seconds before the same question, and before any other (AI's numbers)
function aiAsk(b, C, key, title, body, act) {
  const A = aiState(b), T = A.askT || (A.askT = {});
  if (game.time < (T[key] || 0)) return false;
  if (aiCan(C, ACT_ALONE)) {
    T[key] = game.time + AI_ASK.again;
    if (act() === false) return false;
    aiNote(b, title); notify(`🤖 ${title}`, body + ' (Your AI decided this itself.)');
    return true;
  }
  if (A.asked && game.time - A.asked < AI_ASK.any) return false;
  A.asked = game.time; T[key] = game.time + AI_ASK.again;
  const w = WORLD;
  notify(`🤖 Your AI asks: ${title}?`, body, [{ label: 'Yes', cls: 'go', act: () => onWorld(w, () => { if (act() === false) toast('Too late: things have changed.'); else aiNote(b, title); }) }, { label: 'No', act: () => {} }]);
  return true;
}
// a free spot for a building near a tile, in the same domain
function aiSpotNear(C, t, type, R = 10, ok = null) {
  const x0 = t % W, y0 = (t / W) | 0;
  for (let r = 1; r <= R; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = x0 + dx, y = y0 + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (countryAt(i) === C && (!ok || ok(i)) && !canBuild(i, type)) return i;
  }
  return -1;
}
// what it would like to do but may not or cannot afford: shown in its panel
function aiStuck(b, txt) { const A = aiState(b); A.stuck = txt; A.stuckAt = game.time; }
let aiHand = null;                                 // the AI placing something now (its share also limits what it orders from elsewhere)
// may it order these goods from another territory? Only its share of what is there
const aiMayOrder = (box, D) => !aiHand || Object.entries(box).every(([r, n]) => n <= Math.max(0, D.res[r] || 0) * aiHand.pct);
function aiBuild(b, C, i, type, allowed = false) {
  if (i < 0 || !isUnlocked(type)) return false;
  const A = aiState(b), cost = totalCost(type, planFor(i, type), i), name = CFG.buildings[type].name.toLowerCase();
  if (!allowed && !aiMayUse(A, cost)) { aiStuck(b, `It would build a ${name}, but may not use rare materials.`); return false; }
  const own = {};
  for (const r in cost) own[r] = Math.min(cost[r], Math.max(0, C.res[r] || 0));
  if (!aiAfford(b, C, own)) { aiStuck(b, `It would build a ${name}, but its share of the stores is too small (${costText(cost)}).`); return false; }
  const short = missingFor(cost, C);
  if (short && !(WORLD || game.shipIns.length < 3)) return false;   // short at home: it waits (other worlds' AIs may order)
  const quiet = toast; toast = () => {};          // it builds quietly; its log says what it did
  let ok = false;
  buildAuto = 'ai'; aiHand = A;
  try { ok = tryBuild(i, type); } finally { toast = quiet; buildAuto = null; aiHand = null; }
  if (!ok) { if (short) aiStuck(b, `It would build a ${name}, but ${C.short} is short of ${short}.`); return false; }
  for (const r in own) A.ledger[r] -= own[r];
  if (A.stuck) A.stuck = null;
  aiNote(b, `built a ${name}${short ? ' (some materials ordered from elsewhere)' : ''}`);
  return true;
}
let aiTimer2 = 0;
function stepAIs(dt) {
  for (const b of game.buildings) {                // the allowance grows with what's made, up to its share of the stores
    if (b.type !== 'computer' || (b.lvl || 0) < 3 || !b.ai || !b.ai.ledger) continue;
    const C = countryAt(b.i);
    if (C) for (const r of RESOURCES) if ((C.prod[r] || 0) > 0) b.ai.ledger[r] = Math.min((b.ai.ledger[r] || 0) + C.prod[r] * b.ai.pct * dt, Math.max(0, C.res[r]) * b.ai.pct);
  }
  for (const r of game.raids) aiAmbush(r, dt);
  if ((aiTimer2 += dt) < 3) return;
  aiTimer2 = 0;
  for (const C of game.countries) {
    const b = C.alive && aiOfDomain(C);
    if (!b) continue;
    aiWatchJobs(b, C); aiRemember(b, C);
    const A = aiState(b), sulk = aiSulking(b), on = k => aiJobOn(b, C, k);
    try {
      stepSulk(b, C);
      if (!sulk) {                                 // while it sulks only the defences keep running
        if (on('build') || on('mines')) aiDoBuild(b, C, on('build'), on('mines'));
        if (on('grid')) aiDoGrid(b, C);
        if (on('trade')) aiDoTrade(b, C);
        if (on('logistics')) aiDoLogistics(b, C);
        if (on('roads')) aiDoRoads(b, C);
        if (on('gambit')) aiDoGambit(b, C);
        if (on('diplo')) aiDoDiplo(b, C);
        if (on('research')) game.research.dir = { f: aiOpt(A, 'focus'), t: game.time };
      }
      if (on('warning')) aiDoWarning(b, C);
      aiDoWar(b, C, on('war'));
      if (on('peace')) aiDoPeace(b, C);
    } catch (e) { console.warn('AI step', e); }
  }
}
// research director: a bonus on top of the computer's own
const aiResearchBonus = C => { const b = aiOfDomain(C); return b && aiJobOn(b, C, 'research') && !aiSulking(b) ? Math.min(0.6, 0.12 + aiCompute(C) * 0.006) : 0; };
// what research picks by itself when a director is at work: the focus you gave it, on top of what your realm makes most.
// (It never touches your own choices: with "I choose" on, only the speed counts.)
const AI_FOCUS = {
  balanced: { name: 'Balanced', like: () => 0 },
  food:     { name: 'Food and industry', like: t => (t.tags.includes('econ') ? 0.25 : 0) + (t.uses.some(r => ['wheat', 'wood', 'stone', 'iron', 'oil'].includes(r)) ? 0.35 : 0) },
  war:      { name: 'War', like: t => (t.tags.includes('mil') ? 0.7 : 0) },
  science:  { name: 'Computing and space', like: t => (t.uses.some(r => ['chips', 'silicon', 'cobalt', 'uranium', 'rfuel'].includes(r)) || t.era >= 6 ? 0.6 : 0) },
};
function aiTechScore() {
  const base = playerTechScore(), D = game.research.dir, F = D && game.time - D.t < 30 && AI_FOCUS[D.f];
  return F ? t => base(t) + F.like(t) : base;
}
// ---------- the commands ----------
// something of this kind already going up in the territory: one at a time
const aiRising = (C, types) => game.buildings.some(q => q.site && types.includes(q.site.type) && countryAt(q.i) === C);
const aiCount = (C, types) => game.buildings.filter(q => types.includes(q.type) && countryAt(q.i) === C).length;
// a tile of the polar caps where `type` can stand, near a settlement if possible
function aiPolarSpot(C, type) {
  const [x0, y0, x1, y1] = C.box || [0, 0, -1, -1], S = settlementsOf(C)[0];
  let best = -1, bd = Infinity;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = idx(x, y);
    if (biome[i] !== POLAR || building[i] || countryAt(i) !== C) continue;
    const d = S ? tileDist(S.i, x, y) : 0;
    if (d < bd && !canBuild(i, type)) { bd = d; best = i; }
  }
  return best;
}
const AI_WORKS = { every: 15, storeFull: 0.95, storeWait: 60, storeMax: 6, waterMins: 12, rigNeed: 14, rigSpare: 6, terraGap: 24, terraMW: 24, uranium: 60 };   // (AI's numbers)
// what your permissions let it build (Permissions tab): true when it started something
function aiExtras(b, C, near) {
  const A = aiState(b), K = AI_WORKS, short = (C.sat ?? 1) < 0.95;
  if (!worldWet(WORLD) && aiMay(A, 'water')) {      // water first: nobody lives without it
    const use = C.wUse || 0, melters = aiCount(C, ['melter']), made = melters * CFG.water.melter * (C.waterSat ?? C.sat ?? 1);
    if (!aiRising(C, ['melter', 'recycler']) && (made < use * 1.15 || (C.res.water || 0) < use * 60 * K.waterMins)) {
      if (isUnlocked('recycler') && recyclersCover(C) < C.people * 0.9 && aiBuild(b, C, aiSpotNear(C, near, 'recycler', 10), 'recycler', true)) return true;
      if (made < use * 1.6 && isUnlocked('melter') && aiBuild(b, C, aiPolarSpot(C, 'melter'), 'melter', true)) return true;
    }
  }
  if (short && !aiRising(C, ['reactor', 'solar', 'oilplant', 'burner'])) {
    // a reactor by the sea if it can (it cools itself); never another while one is short of cooling water
    if (aiMay(A, 'reactor') && isUnlocked('reactor') && (C.res.uranium || 0) > K.uranium && !(C.pw && C.pw.shortCooling)) {
      const sea = aiSpotNear(C, near, 'reactor', 24, i => !needsCool({ type: 'reactor', i }));
      if (aiBuild(b, C, sea >= 0 ? sea : aiSpotNear(C, near, 'reactor', 14), 'reactor', true)) return true;
    }
    if (isUnlocked('geoplant') && !aiRising(C, ['geoplant'])) { const v = aiSpotNear(C, near, 'geoplant', 24, i => geoSource(i) === 'volcano'); if (v >= 0 && aiBuild(b, C, v, 'geoplant', true)) return true; }   // 2.0
    if (aiMay(A, 'solar') && isUnlocked('solar') && aiBuild(b, C, aiSpotNear(C, near, 'solar', 12), 'solar', true)) return true;
  }
  if (WORLD && aiMay(A, 'pads')) for (const t of ['lpad', 'pad']) if (isUnlocked(t) && !aiCount(C, [t]) && !aiRising(C, [t]) && aiBuild(b, C, aiSpotNear(C, near, t, 14), t, true)) return true;
  if (aiMay(A, 'fuel') && isUnlocked('drill') && padsOf(C).length && !short && !aiRising(C, ['drill']) && (C.res.rfuel || 0) < 0.25 * ((C.store && C.store.rfuel) || 0) && aiCount(C, ['drill']) < 2 * padsOf(C).length + 1 && aiBuild(b, C, aiPolarSpot(C, 'drill'), 'drill', true)) return true;
  if (aiMay(A, 'storage') && C.store) {
    const T = A.fullT || (A.fullT = {});
    for (const [id, , goods] of STORE_BLD) {
      const full = goods.some(r => resKnown(r) && aiMakes(b, C, r) > 0.02 && (C.res[r] || 0) > C.store[r] * K.storeFull);
      if (!full) { delete T[id]; continue; }
      if (T[id] == null) T[id] = game.time;
      const kinds = [id, id + '2', id + '3'];
      if (game.time - T[id] < K.storeWait || !isUnlocked(id) || aiRising(C, kinds) || aiCount(C, kinds) >= K.storeMax) continue;
      if (aiBuild(b, C, aiSpotNear(C, near, id, 10), id, true)) { delete T[id]; return true; }
    }
  }
  if (WORLD === 2 && aiMay(A, 'terra') && isUnlocked('terraformer') && !short && (C.liveMW ?? 0) - ((C.mw && C.mw.need) || 0) + (C.aiMW || 0) >= K.terraMW && !aiRising(C, ['terraformer'])) {
    const old = game.buildings.filter(q => q.type === 'terraformer' && countryAt(q.i) === C), [x0, y0, x1, y1] = C.box || [0, 0, -1, -1];
    for (let k = 0; k < 60 && x1 >= x0; k++) {
      const x = x0 + ((Math.random() * (x1 - x0 + 1)) | 0), y = y0 + ((Math.random() * (y1 - y0 + 1)) | 0), i = idx(x, y);
      if (countryAt(i) !== C || biome[i] !== DESERT || canBuild(i, 'terraformer') || old.some(q => tileDist(q.i, x, y) < K.terraGap)) continue;
      if (aiBuild(b, C, i, 'terraformer', true)) return true;
      break;
    }
  }
  return false;
}
function aiDoBuild(b, C, build, mines) {
  const S = settlementsOf(C), A = aiState(b);
  if (!S.length || game.time - (A.buildAt || 0) < AI_WORKS.every) return;   // one project at a time, and give each a chance to work
  A.buildAt = game.time;
  const near = S[(Math.random() * S.length) | 0].i;
  if (build) {
    // a farm only when the territory makes less wheat than it eats (what the fields yield, delivered or not), for a while
    const WH = CFG.wheat, net = (C.prod.wheat || 0) - (C.people * WH.perPerson + (C.feedWheat || 0));
    if (net < 0) { if (A.wheatShort == null) A.wheatShort = game.time; } else A.wheatShort = null;
    if (A.wheatShort != null && game.time - A.wheatShort >= AI_COLLECT.farmShort) { const i = aiSpotNear(C, near, 'farm', 12); if (aiBuild(b, C, i, 'farm')) { A.wheatShort = game.time; return; } }
    if (aiExtras(b, C, near)) return;
    if ((C.sat ?? 1) < 0.95 && !aiRising(C, ['reactor', 'solar', 'oilplant', 'burner'])) {
      if (isUnlocked('oilplant') && C.res.oil > (aiMakes(b, C, 'oil') > 0.1 ? 60 : 600) && aiBuild(b, C, aiSpotNear(C, near, 'oilplant', 12), 'oilplant')) return;
      if (isUnlocked('burner') && C.res.wood > 60 && aiBuild(b, C, aiSpotNear(C, near, 'burner', 12), 'burner')) return;
    }
    // a winter reserve (2026-12-02): in autumn, where winters bite, a granary when the wheat stores are nearly full
    { const y = (near / W) | 0, sn = seasonAt(y); if (sn === 2 && bandOf(latOf(y)) >= 3 && (C.res.wheat || 0) > 0.85 * ((C.store && C.store.wheat) || 1e9) && ((C.pw && C.pw.granaries) || 0) < 4 && aiBuild(b, C, aiSpotNear(C, near, 'granary', 8), 'granary')) return; }
  }
  // collectors: one for each cluster nobody works yet, placed to reach as much of it as it can; a big cluster gets
  // another only where a good part of it is still out of every collector's reach. The scarcest goods come first.
  marksHere();
  const todo = [];
  for (let di = 0; di < deposits.length; di++) {
    const d = deposits[di];
    if (!d.tiles.length || !depVisible(di) || d.type === 'wheat' || countryAt(d.tiles[0]) !== C || !(d.type === 'forest' ? build : mines)) continue;
    const r = DEP_RES[d.type] || d.type, fill = C.store && C.store[r] ? (C.res[r] || 0) / C.store[r] : 0;
    todo.push([fill, d]);
  }
  todo.sort((p, q) => p[0] - q[0]);
  for (const [, d] of todo) {
    const type = d.type === 'forest' ? 'cabin' : d.type === 'oil' ? 'derrick' : d.type === 'silicon' ? 'refinery' : 'camp';
    if (!isUnlocked(type)) continue;
    const i = aiCollectorSpot(C, d, type);
    if (i >= 0 && aiBuild(b, C, i, type)) return;
  }
  // with compute and power to spare: a camp or derrick becomes a mining rig
  if (mines && aiCan(C, AI_WORKS.rigNeed) && isUnlocked('rig') && (C.sat ?? 1) > 0.98 && !aiRising(C, ['rig']) && (C.liveMW ?? 0) - ((C.mw && C.mw.need) || 0) + (C.aiMW || 0) > AI_WORKS.rigSpare) {
    const q = game.buildings.find(x => (x.type === 'camp' || x.type === 'derrick') && !x.site && !x.raze && !underway(x) && !x.stopFull && countryAt(x.i) === C && !canBuild(x.i, 'rig'));
    if (q && aiBuild(b, C, q.i, 'rig')) return;
  }
  if (mines) aiPruneCollectors(b, C);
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
  const want = aiBatteries(C);
  if ((C.res.batteries || 0) >= want) return;
  const K = CRAFTS.battery;
  if (!aiMayUse(aiState(b), K.cost)) return aiStuck(b, 'It would craft batteries, but may not use rare materials.');
  if (aiSpend(b, C, K.cost)) { for (const r in K.cost) C.res[r] -= K.cost[r]; C.res.batteries += 1; aiNote(b, 'crafted a battery'); }
}
const aiBatteries = C => Math.ceil(Math.max(2, (((C.mw && C.mw.need) || 0) - (C.aiMW || 0)) / 10));
// how full the store of good r must be before the AI sells any: fuller for dear goods and for what this territory makes
// slowly; never what it can't make at all, or the rare goods, unless you allow it
const AI_SELL = { basic: 0.85, dear: 0.06, slow: 0.07, top: 0.97, slowSecs: 1200 };   // (AI's numbers)
function aiSellLine(b, C, r) {
  const A = aiState(b), store = C.store && C.store[r], rate = aiMakes(b, C, r), may = aiMay(A, 'sell');
  if (!store || r === 'gold' || r === 'water') return Infinity;
  if (!may && (AI_RARE.includes(r) || rate < 0.01)) return Infinity;
  if (r === 'batteries' && (C.res.batteries || 0) <= aiBatteries(C) + 5) return Infinity;
  const f = AI_SELL.basic + (PRICE[r] >= 9 ? AI_SELL.dear : 0) + (rate < 0.01 || store / rate > AI_SELL.slowSecs ? AI_SELL.slow : 0);
  return Math.max(store * Math.min(AI_SELL.top, f), siteNeeds(C, r) * 1.5);
}
function aiDoTrade(b, C) {
  const A = aiState(b);
  if (game.time - (A.tradeAt || 0) < 30) return;
  A.tradeAt = game.time;
  const extra = r => (C.res[r] || 0) - aiSellLine(b, C, r);
  const over = RESOURCES.filter(r => extra(r) > 0).sort((p, q) => C.res[q] / C.store[q] - C.res[p] / C.store[p])[0];
  const short = shortages(C).map(([r]) => r).find(r => r !== 'gold' && r !== 'water' && resKnown(r) && (aiMay(A, 'rare') || !AI_RARE.includes(r)));
  // a friendly nation first, then the market
  if (over && short) {
    const give = Math.floor(Math.min(C.res[over] * 0.25, extra(over) + C.store[over] * 0.1)), ask = Math.floor(give * PRICE[over] / PRICE[short] * 0.9);
    for (const n of game.nations.filter(n => n.alive && !n.dumb && !n.human && !n.hostile && getOp('P', n.id) > 0 && nearestDomain(n.lx, n.ly) === C)) {   // (a trade is paid from the territory nearest the nation: only when that is this one)
      const offer = { give: { res: { [over]: give }, towns: [] }, ask: { res: { [short]: ask }, towns: [] } };
      if (ask >= 5 && aiConsider(n, offer).accept && aiSpend(b, C, { [over]: give })) { doTrade(n, offer); aiNote(b, `traded ${give} ${over} for ${ask} ${short} with ${n.short}`); return; }
    }
  }
  // then for gold: the nation that pays most for the surplus, or sells the shortage cheapest (round 30: there is no
  // market of its own any more; the prices are the nations')
  const ns = game.nations.filter(n => n.alive && n.tiles && !n.dumb && !n.hostile && !n.human && nearestDomain(n.lx, n.ly) === C);
  if (over) {
    const lot = Math.floor(Math.min(PRICE[over] >= 9 ? 15 : 50, C.res[over] * 0.25));   // dear goods in small lots
    let best = null;
    if (lot >= 5) for (const n of ns) { const r = quoteFrom(n, {}, { [over]: lot }, C); if (r.quote && r.quote.gold < 0 && (!best || r.quote.gold < best.gold)) best = r.quote; }
    if (best && aiSpend(b, C, { [over]: lot })) { doTrade(game.nations[best.n], quoteDeal(best), C); aiNote(b, `sold ${lot} ${over} to ${game.nations[best.n].short} for ${fmtG(-best.gold)} gold`); return; }
  }
  if (short) {
    const lot = 50;
    let best = null;
    for (const n of ns) { const r = quoteFrom(n, { [short]: lot }, {}, C); const k = r.quote && r.quote.get[short]; if (k && r.quote.gold > 0 && (!best || r.quote.gold / k < best.gold / best.get[short])) best = r.quote; }
    if (best && goldOf(C) >= best.gold && aiSpend(b, C, { gold: best.gold })) { doTrade(game.nations[best.n], quoteDeal(best), C); aiNote(b, `bought ${best.get[short]} ${short} from ${game.nations[best.n].short} for ${fmtG(best.gold)} gold`); }
  }
}
// buying haulers: every five more in the territory, one more full yard must be waiting before it buys another (owner,
// 2026-12-23: the barrier rises, not the price); none while a tenth of them stand idle
const AI_HAUL = { yards: 2, free: 10, step: 5, every: 9, idle: 0.1 };   // (the step of five: owner's; the rest AI's)
const aiHaulNeed = cars => AI_HAUL.yards + Math.floor(Math.max(0, cars - AI_HAUL.free) / AI_HAUL.step);
function aiDoLogistics(b, C) {
  const A = aiState(b), mine = game.cars.filter(v => v.country === C.id);
  if (game.time - (A.haulAt || 0) < AI_HAUL.every) return;
  const full = game.buildings.filter(q => q.full && !q.stopFull && countryAt(q.i) === C).length;
  if (full < aiHaulNeed(mine.length) || mine.filter(v => !v.pts && !v.job && (v.idle || 0) > 5).length > mine.length * AI_HAUL.idle) return;
  const cost = FLEET.car.tiers[Math.max(0, fleetTarget('car'))].cost;
  if (!aiMayUse(A, cost)) return aiStuck(b, 'It would buy a hauler, but may not use rare materials.');
  const S = nearestSettlement(C, C.lx, C.ly);
  if (S && aiSpend(b, C, cost)) { A.haulAt = game.time; for (const r in cost) C.res[r] -= cost[r]; addCar(C, S); aiNote(b, `bought a hauler (${full} full yards were waiting)`); }
}
// road restructuring: the AI looks at each of the domain's roads as a whole, against every building that needs hauling,
// and relays a road when a new shape serves them better overall (less off-road hauling for the extra road everyone
// drives). How far it may stretch a road grows with its compute (data centers and power): from 20% longer than the
// road was first laid, up to 50%. It looks again whenever buildings come or go. Spur roads (optional, paid in stone)
// join anything no road can be bent to reach.
const aiRoadStretch = C => 0.2 + Math.round(6 * clamp((aiCompute(C) - AICMD.roads.need) / 30, 0, 1)) * 0.05;   // (in steps of 5%, so a flicker of power doesn't have it look at every road again)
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
  if (!aiOpt(A, 'spurs')) return;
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
// ---------- the AI's own window: jobs, permissions, military, energy, log ----------
let aiTab = 'commands';
function showAIPanel(b) {
  const C = countryAt(b.i);
  if (!C) return;
  const A = aiState(b), cp = aiCompute(C), guard = aiHolds(b);
  const tabs = Object.entries({ commands: 'Jobs', perm: 'Permissions', war: 'Military', energy: 'Energy', log: 'Log' }).map(([t, n]) => `<button class="ai-tab${aiTab === t ? ' on' : ''}" data-tab="${t}">${n}</button>`).join('');
  const range = (k, v, label, more = '', off = false) => `<div class="ai-row">${label} <input type="range" min="0" max="100" step="5" data-k="${k}" value="${Math.round(v * 100)}" ${off ? 'disabled' : ''}> <b>${Math.round(v * 100)}%</b>${more}</div>`;
  const tick = (attr, on, name, desc, cls = '') => `<label class="ai-cmd ${cls}"><input type="checkbox" ${attr} ${on ? 'checked' : ''}> <b>${name}</b><span>${desc}</span></label>`;
  const opt = (k, name, desc) => tick(`data-opt="${k}"`, aiOpt(A, k), name, desc, 'sub');
  const pick = (k, label, list) => `<div class="ai-pick"><span>${label}</span>${list.map(([v, n]) => `<button class="ai-tab${aiOpt(A, k) === v ? ' on' : ''}" data-pick="${k}" data-v="${v}">${n}</button>`).join('')}</div>`;
  // a job: it can always be ticked or unticked; without the compute it waits, and starts by itself
  const job = k => { const K = AICMD[k], run = aiJobOn(b, C, k), low = cp < K.need && !run; return tick(`data-cmd="${k}"`, A.cmds[k], K.name + (low ? ` <span class="ai-wait">${A.cmds[k] ? 'waiting: ' : ''}needs compute ${K.need}</span>` : ''), K.desc, low && !A.cmds[k] ? 'locked' : ''); };
  let body = '';
  if (aiTab === 'commands') {
    body = range('pct', A.pct, 'Resources it may use:', ` <span class="d">of what is in ${C.short}'s stores: a firm limit</span>`);
    if (A.stuck && game.time - A.stuckAt < 120) body += `<div class="ai-hint">${A.stuck}</div>`;
    for (const k of Object.keys(AICMD).filter(x => !WAR_JOBS.includes(x))) {
      body += job(k);
      if (!A.cmds[k]) continue;
      if (k === 'grid' && !aiMay(A, 'rare')) body += '<div class="ai-hint">Waiting for permission to use rare materials (Permissions).</div>';
      if (k === 'logistics') { const cars = game.cars.filter(v => v.country === C.id).length; body += `<div class="ai-hint">${cars} haulers now: it buys another once ${aiHaulNeed(cars)} yards are full and waiting.</div>`; }
      if (k === 'roads') body += `<div class="ai-hint">Now up to ${Math.round(aiRoadStretch(C) * 100)}% longer.</div>` + opt('spurs', 'Also build spur roads', 'Short roads of their own to buildings no road can be bent to reach. Paid in stone from its share.');
      if (k === 'research') body += pick('focus', 'Focus', Object.entries(AI_FOCUS).map(([v, F]) => [v, F.name])) + `<div class="ai-hint">${researchAuto() ? 'Research picks itself now, so the focus counts.' : 'You choose the research yourself, so only the speed counts.'} Now +${Math.round(aiResearchBonus(C) * 100)}%.</div>`;
      if (k === 'diplo') body += opt('treaties', 'Treaties', 'Signs non-aggression treaties and border agreements with neighbours, and research pacts, and renews them as they lapse.')
        + opt('gifts', 'Gifts', 'A little gold now and then to a neighbour that dislikes you, from its share.')
        + opt('pacts', 'Defence pacts', 'With nations that trust you. You then fight for each other, so it counts as a big move.')
        + opt('friends', 'Call for help', 'At war, asks friendly nations to join your side. A big move.')
        + opt('surrender', 'Demand surrender', 'Only from an enemy so beaten that it will accept. A big move.');
    }
  } else if (aiTab === 'perm') {
    body = `<div class="d">What it may do in ${C.short}, on ${WORLDS[WORLD].name}. It founds no settlements: that stays your choice.</div>` + Object.entries(AIPERM).filter(([, K]) => K.on()).map(([k, K]) => tick(`data-perm="${k}"`, k === 'full' ? A.perm.full : aiMay(A, k), K.name, K.desc, A.perm.full && k !== 'full' ? 'locked' : '')).join('')
      + (A.cmds.build ? '' : '<div class="ai-hint">Building needs the Building strategy job switched on.</div>');
  } else if (aiTab === 'war') body = aiWarPanel(b, C, A, cp, { range, tick, opt, pick, job });
  else if (aiTab === 'energy') {
    const live = C.liveMW ?? ((C.mw && C.mw.max) || 0), spare = Math.max(0, live - ((C.mw && C.mw.need) || 0) + (C.aiMW || 0)), pw = C.pw || {};
    const burns = [pw.oilplants && 'oil', pw.reactors && 'uranium', pw.burners && 'wood'].filter(Boolean);
    body = range('energy', A.energy, `Share of ${C.short}'s spare power:`, '', guard)
      + (guard ? '<div class="ai-hint">It has all the power, and will not let go of it.</div>' : '')
      + `<div>It draws <b>${fmtNum(C.aiMW || 0)} MW</b> of about ${fmtNum(spare)} MW your fuelled plants can spare.${burns.length ? ` <span class="a">More power for it burns more ${burns.join(', ')}.</span>` : ''}</div>
      <div>Data centers: <b>${dcCount(C)}</b>. <b>Compute: ${cp}</b> (data centers x2, plus the square root of its power x1.6).</div>
      <div class="d">Below 100% it leaves a tenth of the spare power and the last minutes of fuel alone. At 100% it takes all it can get, which can cause blackouts, and it will not give the power back.</div>
      <div class="d">From compute ${ACT_ALONE} it makes big moves (peace, pacts, surrender) by itself; below that it asks you first.</div>`;
  } else body = A.log.length ? A.log.map(l => `<div>${l}</div>`).join('') : '<div class="d">Nothing yet.</div>';
  showModal(`<div class="md-title">🤖 C.A.I.S. · ${C.short}</div><div class="md-body"><div class="ai-tabs">${tabs}</div><div class="ai-compute">Compute <b>${cp}</b></div>${aiSulkBanner(b)}${body}</div>`, [{ label: 'Done', act: () => {} }]);
  const box = document.querySelector('#md-text'), at = showAIPanel.at || 0;
  if (box && showAIPanel.tab === aiTab) box.scrollTop = at;   // the same place after a change
  showAIPanel.tab = aiTab;
  const again = () => { showAIPanel.at = box ? box.scrollTop : 0; showAIPanel(b); };
  const each = (sel, ev, fn) => { for (const el of document.querySelectorAll('#md-text ' + sel)) el.addEventListener(ev, () => fn(el)); };
  each('[data-tab]', 'click', el => { aiTab = el.dataset.tab; showAIPanel.at = 0; showAIPanel(b); });
  each('[data-cmd]', 'change', el => { aiSet(b, 'cmds', el.checked, el.dataset.cmd); again(); });
  each('[data-perm]', 'change', el => { aiSet(b, 'perm', el.checked, el.dataset.perm); again(); });
  each('[data-opt]', 'change', el => { aiSet(b, 'opt', el.checked, el.dataset.opt); again(); });
  each('[data-pick]', 'click', el => { const v = el.dataset.v; aiSet(b, 'opt', el.dataset.pick === 'caution' ? +v : v, el.dataset.pick); again(); });
  each('[data-strat]', 'change', el => { aiSet(b, 'strat', el.dataset.strat); again(); });
  each('[data-sulk]', 'click', el => { aiSoothe(b, el.dataset.sulk); again(); });
  each('[data-k]', 'change', el => {
    const k = el.dataset.k, v = (+el.value) / 100;
    if (k !== 'energy' || v < 0.999 || aiState(b).energy >= 0.999) { aiSet(b, k, v); return again(); }
    showModal('<div class="md-title">Give it all the power?</div><div class="md-body">It will be at its cleverest. It will also take every spare megawatt, and once it has them it will not let you lower this again, or switch it off.</div>',
      [{ label: 'Give it everything', cls: 'danger', act: () => { aiSet(b, 'energy', 1); setTimeout(() => showAIPanel(b), 0); } }, { label: 'No', act: () => setTimeout(() => showAIPanel(b), 0) }]);
  });
}
