'use strict';
// Game Trial · js/36-protectorates-diplomacy.js · More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates.
// Part 36 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v90 (owner, 2026-12-06; the answers are in docs/decisions.md, "Freezes, notices, the first hours, diplomacy and
// protectorates"). Every number here is the AI's unless the decisions say otherwise (tax 10-90% is the owner's).

// ---------- new treaties (they join TREATY, so they show as chips, lapse and renew like the others) ----------
TREATY.defense = { name: 'Defence pact', T: 900, desc: 'If a third nation attacks either of you, the other declares war on it.' };
TREATY.guarantee = { name: 'Guarantee of independence', T: 1200, desc: 'You promise to defend them: whoever attacks them is at war with you.' };
TREATY.embargo = { name: 'Embargo', T: 900, desc: 'They stop all trade with the nation you named.' };
const PROT_OP = 40, PROT_POWER = 2;             // a protectorate by agreement: they like each other this much, and one is this many times stronger

// strength of a side ('P' or a nation id): troops and people together (each counts for half, as ratios)
function sidePower(id) {
  if (id === 'P') return { army: Math.max(1, yourStrength()), folk: Math.max(1, game.countries.reduce((a, c) => a + (c.alive ? c.people : 0), 0)) };
  const n = game.nations[id];
  return { army: Math.max(1, n.units * unitStats(n.R).power), folk: Math.max(1, n.people) };
}
const powerRatio = (a, b) => { const A = sidePower(a), B = sidePower(b); return Math.sqrt((A.army / B.army) * (A.folk / B.folk)); };
// how well liked a side is by everyone else (average opinion of the other nations, -100..100)
function popularity(id) {
  const others = game.nations.filter(m => m.alive && m.tiles && m.id !== id && !m.dumb);   // (1.58: the dumb nations have no opinions)
  return others.length ? others.reduce((a, m) => a + getOp(id, m.id), 0) / others.length : 0;
}

// answers to the new treaties (called by aiTreaty for kinds it doesn't know)
function aiTreatyMore(n, kind, opt) {
  const op = getOp('P', n.id) + sweet(n, opt.gold), fear = fearOf(n);
  if (kind === 'defense') {
    const need = 45 - (allied('P', n.id) ? 20 : 0) - Math.min(15, fear * 5);
    return op >= need ? { accept: true, why: 'Agreed: an attack on one of you is an attack on both.' } : { accept: false, why: `They don't trust you that far yet (opinion ${Math.round(op)}, they want ${Math.round(need)}).` };
  }
  if (kind === 'guarantee') {
    if (powerRatio(n.id, 'P') > 0.9) return { accept: false, why: 'They are strong enough to look after themselves.' };
    return op >= -10 ? { accept: true, why: 'They gladly accept your protection.' } : { accept: false, why: 'They suspect you want something for it.' };
  }
  if (kind === 'embargo') {
    const foe = game.nations[opt.foe];
    if (!foe || !foe.alive) return { accept: false, why: 'Name a nation for them to stop trading with.' };
    if (allied(n.id, foe.id)) return { accept: false, why: `${foe.short} is their ally.` };
    const sc = op - Math.max(0, getOp(n.id, foe.id)) * 0.6 - (((n.trades || {})[foe.id] || 0) * 2);
    return sc >= 30 ? { accept: true, why: `They stop trading with ${foe.short}.` } : { accept: false, why: `They do good business with ${foe.short} (opinion of you ${Math.round(op)}).` };
  }
  return { accept: false, why: '?' };
}
// putting them in force (from signTreaty)
function signTreatyMore(n, kind, opt) {
  if (kind === 'embargo') { addTreaty('embargo', n, { foe: opt.foe }); addOp(n.id, opt.foe, -10); addOp('P', n.id, 2); return true; }
  if (kind === 'defense' || kind === 'guarantee') { addTreaty(kind, n); addOp('P', n.id, kind === 'guarantee' ? 12 : 8); return true; }
  return false;
}
// two nations that may not trade: an embargo you arranged, or a protectorate's terms
function tradeBanned(a, b) {
  const em = (x, y) => game.treaties.some(t => t.kind === 'embargo' && t.n === x && t.foe === y && t.until > game.time);
  if ((a === 'P' || b === 'P') && game.visits && game.visits.noTrade > game.time) return true;   // 2.0: the Arbiters' judgement (js/68)
  if (em(a, b) || em(b, a) || councilShuns(a, b)) return true;   // (1.82: or the World Council's embargo)
  const pa = protOf(a), pb = protOf(b);
  return !!((pa && (pa.lim.trade || []).includes(b)) || (pb && (pb.lim.trade || []).includes(a)));
}

// ---------- pacts at war time: called by callAllies(victim, attacker) wherever a war starts ----------
let pactBusy = false;
function pactsCall(victim, attacker) {
  if (pactBusy || victim === attacker) return;
  pactBusy = true;
  try {
    // a nation you have a defence pact with or guarantee, attacked by another nation: you're at war with the attacker
    if (victim !== 'P' && attacker !== 'P') {
      const t = treaty('defense', victim) || treaty('guarantee', victim);
      if (t && MODE().war && !game.nations[attacker].hostile && !protOf(attacker)) {
        const A = game.nations[attacker];
        setWar('P', attacker, true); A.warSince = game.time; addOp('P', attacker, -25); addOp('P', victim, 10);
        notify(`🛡 You honour your ${TREATY[t.kind].name.toLowerCase()}`, `${A.full} attacked ${game.nations[victim].full}: you are now at war with ${A.short}.`);
      }
    }
    // you, attacked: the nations in a defence pact with you join in
    if (victim === 'P' && attacker !== 'P') for (const t of game.treaties.filter(q => q.kind === 'defense' && q.until > game.time)) {
      const m = game.nations[t.n];
      if (!m || !m.alive || m.id === attacker || atWar(m.id, attacker) || allied(m.id, attacker)) continue;
      if (Math.random() < 0.85) { setWar(m.id, attacker, true); addOp(m.id, attacker, -30); notify(`🛡 ${m.short} keeps its pact`, `${m.full} declares war on ${shortOf(attacker)} at your side.`); }
    }
    // a protectorate attacked: its ruler is called on
    const pr = protOf(victim);
    if (pr && attacker !== pr.r) {
      if (pr.r === 'P') aidAsk(pr, attacker, true);
      else if (!atWar(pr.r, attacker) && Math.random() < 0.6) {        // a nation ruler defends its protectorate (you, or a nation)
        setWar(pr.r, attacker, true); addOp(pr.r, attacker, -25);
        if (victim === 'P') notify(`🛡 ${game.nations[pr.r].short} comes to your defence`, `Your protector declares war on ${shortOf(attacker)}.`);
      }
    }
  } finally { pactBusy = false; }
}

// ---------- denouncing, gifts, technology exchange, reparations ----------
// denouncing a nation: it hates you for it; the others think less of it, by how much they like you (owner: "more powerful
// when done by a nation liked by others and less so when that nation is unliked"); a disliked denouncer even helps it
function denounce(X) {
  const pop = popularity('P'), k = clamp(pop / 4, -6, 20);
  addOp('P', X.id, -30); kingMem(X.id, 'P', 'shame');
  for (const m of game.nations) if (m.alive && m.id !== X.id) addOp(m.id, X.id, -k);
  for (const m of game.nations) if (m.alive && m.id !== X.id && allied(m.id, X.id)) addOp('P', m.id, -8);   // its friends resent it
  return { accept: true, why: k >= 10 ? `Your words carry weight: the nations think much less of ${X.short}.` : k > 0 ? `Some nations listen: ${X.short} loses a little standing.` : `Few take your word for it: if anything, ${X.short} gains sympathy.` };
}
function sendGift(n, g) {
  const C = nearestDomain(n.lx, n.ly);
  g = Math.min(g, goldOf(C));
  if (g < 1) return { accept: false, why: `${C.short} has no gold to give.` };
  C.res.gold -= g; shipGoods({ side: 'P', C }, { side: n.id }, { gold: g });
  const d = Math.min(35, sweet(n, g));
  addOp('P', n.id, d); kingMem(n.id, 'P', 'gift', clamp(d / 12, 0.3, 2.5));
  return { accept: true, why: `They thank you for ${g} gold (opinion +${Math.round(d)}).` };
}
// what each side could give: technologies the other doesn't have and could use now (it knows what they need)
const techsFor = (fromR, toR) => CFG.techs.filter(t => fromR.has(t.id) && !toR.has(t.id) && t.req.every(q => toR.has(q))).map(t => t.id);
function aiTechSwap(n, mine, theirs) {
  const RS = game.research, op = getOp('P', n.id);
  if (n.hostile) return { accept: false, why: 'Not with you at war.' };
  if (mine && !techsFor(RS.done, n.R).includes(mine)) return { accept: false, why: 'They have that already, or cannot use it yet.' };
  if (theirs && !techsFor(n.R, RS.done).includes(theirs)) return { accept: false, why: 'You cannot use that yet.' };
  const v = id => (id ? techCost(n.R, id) : 0), give = v(mine), get = theirs ? techCost(RS.done, theirs) : 0;
  if (!theirs) return { accept: true, why: 'They gladly accept your knowledge.' };
  return give >= get * (1 - clamp(op, -50, 80) / 200) && op > -20 ? { accept: true, why: 'A fair exchange of knowledge.' } : { accept: false, why: op <= -20 ? 'They will not share their secrets with you.' : 'They want something worth more for it.' };
}
function doTechSwap(n, mine, theirs) {
  if (mine) n.R.add(mine);
  if (theirs) { completeTech(theirs, true); notify(`🔬 ${TECH[theirs].name}, from ${n.short}`, techSummary(theirs)); if (TT.open) ttDraw(); if (buildOpen) renderBuildMenu(); }
  addOp('P', n.id, mine && !theirs ? 12 : 4);
}
// peace with reparations: they pay (gold first, then goods), if the war is going badly enough for them
function aiPeaceRep(n, amt) {
  if (!n.hostile) return { accept: false, why: "You're not at war." };
  const can = (n.stock.gold || 0) + (n.iron || 0) * PRICE.iron / PRICE.gold + ['stone', 'wood', 'wheat'].reduce((a, r) => a + (n.stock[r] || 0) * (PRICE[r] || 1) / PRICE.gold, 0);
  if (amt > can) return { accept: false, why: `They haven't that much to pay (about ${Math.floor(can)} gold's worth).` };
  const sc = aiPeaceScore(n) - amt * PRICE.gold / Math.max(100, nationWorth(n)) * 1.2;
  return sc > 0.15 ? { accept: true, why: `Peace, and they pay ${amt} gold's worth in reparations.` } : { accept: false, why: 'Too much for how the war is going for them.' };
}
function doPeaceRep(n, amt) {
  setWar('P', n.id, false); n.lost = 0; addOp('P', n.id, 2);
  const C = nearestDomain(n.lx, n.ly), goods = {};
  let left = amt;
  const take = (r, have, price) => { const k = Math.min(have, left * PRICE.gold / price); if (k >= 1) { goods[r] = Math.floor(k); left -= Math.floor(k) * price / PRICE.gold; } return Math.floor(k); };
  n.stock.gold -= take('gold', Math.max(0, n.stock.gold || 0), PRICE.gold);
  n.iron = (n.iron || 0) - take('iron', Math.max(0, n.iron || 0), PRICE.iron);
  for (const r of ['stone', 'wood', 'wheat']) if (left > 0.5) n.stock[r] -= take(r, Math.max(0, n.stock[r] || 0), PRICE[r] || 1);
  if (boxSum(goods)) shipGoods({ side: n.id }, { side: 'P', C }, goods);
}

// ---------- demands (both ways) ----------
const DEMANDS = {
  withdraw: { name: 'Pull your troops back from our border', short: 'pull back from the border', weight: 0.3 },
  town:     { name: 'Hand over a border town', short: 'hand over a border town', weight: 1.2 },
  breakal:  { name: 'Break your alliance with…', short: 'break an alliance', weight: 0.6, foe: true },
  notrade:  { name: 'Stop trading with…', short: 'stop trading with someone', weight: 0.4, foe: true },
  joinwar:  { name: 'Join our war against…', short: 'join a war', weight: 0.8, foe: true },
  tech:     { name: 'Share a technology', short: 'share a technology', weight: 0.5 },
  open:     { name: 'Open your borders to us', short: 'open borders', weight: 0.3 },
};
// a nation's border town nearest you (or yours nearest them)
function borderTown(sideOf, n) {
  const C = activeCountry() || nearestDomain(n.lx, n.ly);
  const list = byType('settlement').filter(b => b.type === 'settlement' && !underway(b) && (sideOf === 'P' ? owner[b.i] : aiOf[b.i] === n.id + 1));
  const ref = sideOf === 'P' ? [n.lx, n.ly] : [C.lx, C.ly];
  return list.sort((p, q) => tileDist(p.i, ...ref) - tileDist(q.i, ...ref))[0] || null;
}
// what a demand of yours would ask, in words, and whether it can be asked at all ('' = yes)
function demandWhy(n, kind, foe) {
  if (n.hostile) return 'At war: demand their surrender instead.';
  const F = foe != null ? game.nations[foe] : null;
  if (DEMANDS[kind].foe && (!F || !F.alive || F.id === n.id)) return 'Name another nation.';
  if (kind === 'breakal' && !allied(n.id, foe)) return `They are not allied with ${F.short}.`;
  if (kind === 'joinwar' && (!atWar('P', foe) && !F.hostile)) return `You are not at war with ${F.short}.`;
  if (kind === 'town' && (!borderTown(n.id, n) || settlementsOfN(n) < 2)) return 'They have no town they could spare.';
  if (kind === 'tech' && !techsFor(n.R, game.research.done).length) return 'They know nothing you could use now.';
  return '';
}
const settlementsOfN = n => byType('settlement').filter(b => b.type === 'settlement' && aiOf[b.i] === n.id + 1).length;
// their answer to your demand: fear of you against pride and opinion (refusing costs them nothing but your goodwill)
function aiDemand(n, kind, foe) {
  const why = demandWhy(n, kind, foe);
  if (why) return { accept: false, why };
  const fear = fearOf(n), op = getOp('P', n.id), pride = { warlord: 0.5, raider: 0.3, turtle: 0.2, opportunist: 0, scholar: -0.1, expander: 0.1 }[n.pers.id] || 0;
  const sc = (fear - 1) * 0.6 + op / 120 - DEMANDS[kind].weight - pride + (protOf(n.id) && protOf(n.id).r === 'P' ? 0.6 : 0);
  return sc > 0 ? { accept: true, why: 'They give way.' } : { accept: false, why: fear < 1.2 ? 'They are not afraid of you.' : 'They refuse: too much to ask.' };
}
function doDemand(n, kind, foe) {
  const C = nearestDomain(n.lx, n.ly);
  if (kind === 'withdraw') { (game.backoffN || (game.backoffN = {}))[n.id] = game.time + 600; game.raids = game.raids.filter(r => r.n !== n.id); for (const at of game.attacks) if (at.nation === n.id) at.done = true; }
  if (kind === 'town') { const b = borderTown(n.id, n); if (b) handOver(b.i, 'P', C); }
  if (kind === 'breakal') { const al = allianceOf(n.id); if (al && al.members.includes(foe)) leaveAlliance(n.id); addOp(n.id, foe, -15); }
  if (kind === 'notrade') addTreaty('embargo', n, { foe });
  if (kind === 'joinwar') { setWar(n.id, foe, true); addOp(n.id, foe, -20); callAllies(foe, n.id); }
  if (kind === 'tech') { const id = techsFor(n.R, game.research.done).sort((a, b) => techCost(game.research.done, b) - techCost(game.research.done, a))[0]; if (id) doTechSwap(n, null, id); }
  if (kind === 'open') addTreaty('open', n);
  addOp('P', n.id, -12 * DEMANDS[kind].weight - 4);
  game.bldDirty = true; game.landDirty = true;
}
// a nation's demand of you (from aiOffers): accept, or refuse (it may mean war)
function aiDemandYou(n, C) {
  const op = getOp('P', n.id);
  const ok = [];
  if (touchesYou(n)) ok.push('withdraw');
  if (game.countries.some(c => c.alive && settlementsOf(c).length > 2) && borderTown('P', n)) ok.push('town');
  const myAl = allianceOf('P'), foeAl = myAl && myAl.members.find(m => m !== 'P' && getOp(n.id, m) < -20);
  if (foeAl != null) ok.push('breakal:' + foeAl);
  const tradePal = game.nations.find(m => m.alive && m.id !== n.id && getOp(n.id, m.id) < -25 && ((m.trades || {}).P || 0) > 2);
  if (tradePal) ok.push('notrade:' + tradePal.id);
  const theirWar = game.nations.find(m => m.alive && m.id !== n.id && atWar(n.id, m.id) && !m.hostile && !allied('P', m.id));
  if (theirWar && op > -10) ok.push('joinwar:' + theirWar.id);
  if (techsFor(game.research.done, n.R).length) ok.push('tech');
  if (!treaty('open', n.id)) ok.push('open');
  if (!ok.length) return false;
  const pick = ok[(Math.random() * ok.length) | 0], [kind, f] = pick.split(':'), foe = f != null ? +f : null, F = foe != null ? game.nations[foe] : null;
  const town = kind === 'town' ? borderTown('P', n) : null, tech = kind === 'tech' ? techsFor(game.research.done, n.R)[0] : null;
  const what = { withdraw: 'pull your troops back from their border (no attacks on them for 10 minutes)', town: 'hand over your town nearest them', breakal: `leave your alliance (they hate ${F && F.short})`,
    notrade: `stop trading with ${F && F.short} for 15 minutes`, joinwar: `join their war against ${F && F.short}`, tech: `share ${tech && TECH[tech].name}`, open: 'open your borders to their troops' }[kind];
  let answered = false;
  const refuse = () => {
    if (answered) return; answered = true;
    addOp('P', n.id, -15);
    if (Math.random() < 0.35 && MODE().war && !n.hostile && !treaty('nonagg', n.id) && !peaceHolds(n)) { setWar('P', n.id, true); n.warSince = game.time; callAllies('P', n.id); toast(`${n.full} takes your refusal as an insult and declares war!`); }
    else toast(`${n.short} grumbles, but lets it go for now.`);
  };
  offerTo(n, 'a demand', `${n.full} (${n.pers.name}) demands that you <b>${what}</b>. Refusing may mean war.`, () => {
    if (answered) return; answered = true;
    addOp('P', n.id, 8);
    if (kind === 'withdraw') { game.peaceWith = game.peaceWith || {}; game.peaceWith[n.id] = game.time + 600; for (const at of game.attacks) if (at.nation === n.id) at.done = true; }
    if (kind === 'town' && town) handOver(town.i, n.id);
    if (kind === 'breakal') leaveAlliance('P');
    if (kind === 'notrade') (game.noTradeP || (game.noTradeP = {}))[foe] = { until: game.time + 900, by: n.id };
    if (kind === 'joinwar' && F && F.alive) { setWar('P', foe, true); F.warSince = game.time; addOp('P', foe, -30); callAllies(foe, 'P'); }
    if (kind === 'tech' && tech) n.R.add(tech);
    if (kind === 'open') addTreaty('open', n, { theirs: true });
    game.bldDirty = true; game.landDirty = true;
    toast(`You gave way to ${n.short}.`);
  }, refuse, 'Give way', 'Refuse', refuse);
  return true;
}
// a promise to keep your troops away (a demand you accepted): no attacks on them until it runs out
const keptAway = nid => !!(game.peaceWith && game.peaceWith[nid] > game.time);
const tradeOffWith = nid => (game.noTradeP && game.noTradeP[nid] && game.noTradeP[nid].until > game.time ? game.noTradeP[nid] : null);
const backedOff = nid => !!(game.backoffN && game.backoffN[nid] > game.time);   // a nation that agreed to pull back from your border

// ---------- protectorates ----------
// game.protect: [{ r: ruler ('P' or a nation id), s: the protectorate, tax (0.1-0.9), lim: { cannon, missile, space,
// ally, war, army (0 = none), trade: [ids] }, kind: 'friendly' | 'subject', since, next (its next tax), asks: { warKey: n },
// warned }]
const LIMITS = {
  cannon:  { name: 'No cannons', blds: ['mortar'] },
  missile: { name: 'No missile launchers', blds: ['silo'] },
  space:   { name: 'No space program', blds: ['pad', 'lpad', 'rocketfab'] },
  ally:    { name: 'No alliances of its own' },
  war:     { name: 'No declaring wars' },
};
const protList = () => game.protect || (game.protect = []);
const protWord = p => (p && p.kind === 'subject' ? 'vassal state' : 'protectorate');   // v93: a subject protectorate is called a vassal state (owner)
const protOf = id => protList().find(p => p.s === id) || null;
// (2.0.2, owner: "players that are under me should be much less likely to go to war with each other") two protectorates or vassal
// states of one ruler, you or a nation: one twentieth as likely to start a war, they don't join wars against each other, and a war
// they are in soon ends (js/05 relatePair and dumbPair, js/06 callAllies)
const sameRulerK = (a, b) => { const p = protOf(a), q = p && protOf(b); return q && p.r === q.r ? 0.05 : 1; };
const protsBy = id => protList().filter(p => p.r === id);
const limText = lim => [...Object.keys(LIMITS).filter(k => lim[k]).map(k => LIMITS[k].name), ...(lim.army ? [`an army of at most ${lim.army}`] : []), ...((lim.trade || []).length ? [`no trade with ${lim.trade.map(id => shortOf(id)).join(', ')}`] : [])].join(', ') || 'no limits';
const limCount = lim => Object.keys(LIMITS).filter(k => lim[k]).length + (lim.army ? 1 : 0) + ((lim.trade || []).length ? 1 : 0);
// does a protectorate's terms forbid this building to side id?
function protForbids(id, type) {
  const p = protOf(id);
  return !!p && Object.keys(LIMITS).some(k => p.lim[k] && (LIMITS[k].blds || []).includes(type));
}
function protStart(r, s, tax, lim, kind) {
  game.protect = protList().filter(p => p.s !== s && !(p.r === s && p.s === r));
  const p = { r, s, tax: clamp(tax, 0.1, 0.9), lim: { trade: [], ...lim }, kind, since: game.time, next: game.time + 60, asks: {} };
  game.protect.push(p);
  if (s !== 'P') {                                 // a nation under rule takes down what its terms forbid
    const n = game.nations[s];
    for (const b of game.buildings.filter(q => aiOf[q.i] === s + 1 && protForbids(s, q.type))) removeBuilding(b.i);
    if (p.lim.ally) leaveAlliance(s);
    if (r === 'P') { setWar('P', s, false); n.lost = 0; }
    if (p.lim.army && n.units > p.lim.army) n.units = p.lim.army;
  } else if (p.lim.ally) leaveAlliance('P');
  if (s === 'P' || r === 'P') { setWar('P', s === 'P' ? r : s, false); }
  if (kind === 'subject' && s !== 'P') vassalWars(p);
  game.bldDirty = true;
  return p;
}
// (1.62, owner: "its wars follow yours": a vassal state makes peace with everyone its overlord is at peace with, and keeps
// fighting those its overlord is at war with (p.follow); when the overlord makes peace with one of them, so does the
// vassal. A war someone declares on the vassal later it fights on its own, asking its overlord for help as before.)
const warsOf = id => [...game.nations.filter(m => m.alive && m.id !== id && atWar(id, m.id)).map(m => m.id), ...(id !== 'P' && atWar(id, 'P') ? ['P'] : [])];
function vassalWars(p) {
  const n = game.nations[p.s], ended = [];
  p.follow = [];
  for (const Y of warsOf(p.s)) {
    if (Y === p.r) continue;
    if (atWar(p.r, Y)) p.follow.push(Y);
    else { setWar(p.s, Y, false); if (Y !== 'P') vassalCool(n, Y); ended.push(Y === 'P' ? 'you' : shortOf(Y)); }
  }
  if (ended.length && (p.r === 'P' || cares(n))) news(`🕊 ${n.short} lays down its arms`, `As ${p.r === 'P' ? 'your' : shortOf(p.r) + "'s"} vassal state, ${n.full} makes peace with ${ended.join(', ')}.`, true);
}
// every few seconds: a vassal's wars alongside its overlord end when the overlord's do
// a peace both keep for a while (2.5 minutes, as after any war between nations)
function vassalCool(n, Y) { (n.peaceAt || (n.peaceAt = {}))[Y] = game.time; const m = game.nations[Y]; if (m) (m.peaceAt || (m.peaceAt = {}))[n.id] = game.time; }
function vassalFollowStep() {
  for (const p of protList()) {
    if (p.kind !== 'subject' || p.s === 'P' || !p.follow || !p.follow.length) continue;
    const n = game.nations[p.s];
    if (!n || !n.alive) continue;
    for (const Y of p.follow.slice()) {
      if (atWar(p.r, Y) && atWar(p.s, Y)) continue;
      p.follow = p.follow.filter(q => q !== Y);
      if (atWar(p.s, Y)) { setWar(p.s, Y, false); if (Y !== 'P') vassalCool(n, Y); if (p.r === 'P') news(`🕊 ${n.short} makes peace with ${Y === 'P' ? 'you' : shortOf(Y)}`, `Your vassal state follows you: its war with ${Y === 'P' ? 'you' : shortOf(Y)} is over too.`, true); }
    }
  }
}
// a vassal state that goes to war on its overlord's enemy fights it alongside its overlord: that war ends with the overlord's
function vassalJoins(x, y) { const p = protOf(x); if (p && p.kind === 'subject' && atWar(p.r, y) && !(p.follow || (p.follow = [])).includes(y)) p.follow.push(y); }
// a vassal state may declare war only on its overlord's enemies (its terms may forbid even that)
const vassalHeld = (x, y) => { const p = protOf(x); return !!p && p.kind === 'subject' && (p.r === y || !atWar(p.r, y)); };
function protEnd(p, why) {
  game.protect = protList().filter(q => q !== p);
  if (why) notify(`📜 A ${protWord(p)} ends`, why);
}
// the tax: once a minute the protectorate pays its share of its income to its ruler
function protIncome(n) { return n.tiles * 0.012 + n.people * 0.004; }     // gold-worth a minute (like the tribute's yardstick)
function protStep() {
  for (const p of protList().slice()) {
    if (game.time < p.next) continue;
    p.next = game.time + 60;
    const live = id => id === 'P' ? game.countries.some(c => c.alive) : game.nations[id] && game.nations[id].alive && game.nations[id].tiles;
    if (!live(p.r) || !live(p.s)) { protEnd(p, `${p.s === 'P' ? 'You are' : shortOf(p.s) + ' is'} no longer anyone's ${protWord(p)}: ${!live(p.r) ? 'its ruler is gone' : 'it is gone'}.`); continue; }
    if (p.r === 'P' && rivHuman(p.s)) continue;     // the other player's own game pays its tax (Rivals)
    if (p.s !== 'P') {                             // a nation pays: gold first, then goods
      const n = game.nations[p.s], due = protIncome(n) * p.tax, goods = {};
      let left = due;
      const g = Math.min(Math.max(0, n.stock.gold || 0), left); if (g >= 1) { n.stock.gold -= g; goods.gold = Math.floor(g); left -= g; }
      for (const r of ['iron', 'stone', 'wood', 'wheat']) { if (left < 0.5) break; const have = r === 'iron' ? n.iron || 0 : n.stock[r] || 0, k = Math.floor(Math.min(have, left * PRICE.gold / (PRICE[r] || 1))); if (k >= 1) { if (r === 'iron') n.iron -= k; else n.stock[r] -= k; goods[r] = k; left -= k * (PRICE[r] || 1) / PRICE.gold; } }
      if (p.r === 'P' && boxSum(goods)) shipGoods({ side: n.id }, { side: 'P', C: nearestDomain(n.lx, n.ly) }, goods);
      else if (p.r !== 'P') { const R = game.nations[p.r]; for (const r in goods) { if (r === 'iron') R.iron = (R.iron || 0) + goods[r]; else R.stock[r] = (R.stock[r] || 0) + goods[r]; } }
      if (p.lim.army && n.units > p.lim.army) n.units = p.lim.army;   // over the cap: they disband
      protRebel(p);
    } else {                                       // you pay: your tax share of what your territories made this minute
      const R = game.nations[p.r], paid = {};
      for (const c of game.countries) if (c.alive) for (const r of RESOURCES) {
        const k = Math.floor(Math.min(Math.max(0, c.res[r]), Math.max(0, (c.prod || {})[r] || 0) * 60 * p.tax));
        if (k >= 1) { c.res[r] -= k; paid[r] = (paid[r] || 0) + k; }
      }
      if (rivHuman(p.r)) { if (boxSum(paid)) mpSend({ to: p.r, t: 'tax', res: paid }); }   // to the other player (Rivals)
      else for (const r in paid) { if (r === 'iron') R.iron = (R.iron || 0) + paid[r]; else R.stock[r] = (R.stock[r] || 0) + paid[r]; }
      if (boxSum(paid)) notify(`📜 Tax to ${R.short}`, `As their ${protWord(p)} you paid ${costText(paid)} (${Math.round(p.tax * 100)}% of this minute's income).`);
      if (p.lim.army && totalUnits() > p.lim.army) {
        if (!p.warned) { p.warned = game.time; notify(`📜 ${R.short}: your army is too big`, `Your terms allow ${p.lim.army} troops; you have ${Math.floor(totalUnits())}. Within a minute ${R.short} will take it as defiance.`); }
        else if (game.time - p.warned > 60) protDefied(p, 'keeping a bigger army than your terms allow');
      } else p.warned = 0;
    }
    if (p.r === 'P') aidCheck(p);
  }
}
// a protectorate of yours may rebel: the harsher the terms and the closer it is to your strength, the likelier
function protRebel(p) {
  if (p.r !== 'P' || !MODE().war) return;
  const n = game.nations[p.s], ratio = clamp(powerRatio(p.s, 'P'), 0.05, 3);
  const harsh = Math.pow(p.tax / 0.5, 1.5) * (1 + 0.35 * limCount(p.lim));
  const chance = 0.03 * harsh * Math.pow(ratio / 0.5, 1.2) * (p.kind === 'friendly' ? 0.3 : 1) * clamp(1 - getOp('P', n.id) / 150, 0.3, 1.7);
  p.risk = chance;                                 // (shown on its panel)
  if (Math.random() < chance) {
    protEnd(p, `${n.full} has thrown off your rule!`);
    setWar('P', n.id, true); n.warSince = game.time; addOp('P', n.id, -30); callAllies(n.id, 'P');
    notify(`⚔ ${n.short} rebels`, `${n.full} rose against your rule (tax ${Math.round(p.tax * 100)}%, ${limText(p.lim)}) and is at war with you.`);
  }
}
// you broke your protector's terms (or broke free): the protectorate ends, they are angry, and may fight
function protDefied(p, what) {
  const R = game.nations[p.r];
  realmFreed(p);                                   // (1.65) ten minutes free: Liberty
  if (rivHuman(p.r)) { protEnd(p, `You defied ${R.full} by ${what}: you are no longer its ${protWord(p)}.`); rivProtEnd(p.r, `Your ${protWord(p)} broke free of your rule (${what}).`); return; }
  protEnd(p, `You defied ${R.full} by ${what}: you are no longer its ${protWord(p)}.`);
  addOp('P', R.id, p.kind === 'friendly' ? -20 : -35);
  if (MODE().war && Math.random() < (p.kind === 'friendly' ? 0.2 : 0.5) && !R.hostile) { setWar('P', R.id, true); R.warSince = game.time; callAllies('P', R.id); notify(`⚔ ${R.short} declares war`, `${R.full} will not stand for your defiance.`); }
}
// as a protectorate, about to do something your terms forbid: say so first (single player), or just do it (multiplayer)
function protObey(kind, detail, go) {
  const p = protOf('P');
  if (!p) return false;
  const bad = kind === 'build' ? protForbids('P', detail) : kind === 'trade' ? (p.lim.trade || []).includes(detail) : !!p.lim[kind];
  if (!bad) return false;
  const what = kind === 'build' ? `building a ${CFG.buildings[detail].name.toLowerCase()}` : kind === 'trade' ? `trading with ${shortOf(detail)}` : kind === 'war' ? 'declaring war' : 'making an alliance';
  if (MP.role) { protDefied(p, what); return false; }
  showModal(`<div class="md-title">Defy ${game.nations[p.r].short}?</div><div class="md-body">Your terms as ${game.nations[p.r].full}'s ${protWord(p)} forbid ${what}. Doing it ends your ${protWord(p)} status, angers them${p.kind === 'friendly' ? '' : ', and may well mean war'}.</div>`,
    [{ label: 'Do it anyway', cls: 'danger', act: () => { protDefied(p, what); go(); } }, { label: 'Cancel', act: () => {} }]);
  return true;
}

// ---------- calls for aid (owner's rules): the first two times a protectorate asks during a war you may wait (it
// sours them a little), send aid, or refuse (that ends the protectorate); after that, wait is no longer offered for
// that war. Aid: declare war on its attackers, send troops, or send the goods it needs ----------
const aidKey = (p, foes) => p.s + ':' + foes.slice().sort().join(',');
function aidCheck(p) {
  const n = game.nations[p.s];
  const foes = game.nations.filter(m => m.alive && m.id !== p.s && atWar(p.s, m.id) && !(p.follow || []).includes(m.id)).map(m => m.id);   // (1.62: not the wars it fights alongside you)
  if (!foes.length || game.time < (p.calm || 0)) return;
  aidAsk(p, foes[0], false, foes);
}
function aidAsk(p, attacker, first, foes0) {
  const n = game.nations[p.s], foes = foes0 || [attacker], key = aidKey(p, foes);
  if (document.querySelector('#notes .note.offer[data-aid="' + p.s + '"]')) return;   // already asking
  const k = (p.asks[key] || 0) + 1; p.asks[key] = k;
  p.calm = game.time + 120;                        // not again for two minutes
  const btns = [{ label: 'Send aid…', cls: 'go', act: () => aidMenu(p, foes) }];
  if (k <= 2) btns.push({ label: 'Wait', act: () => addOp('P', n.id, -5) });
  btns.push({ label: 'Refuse', act: () => { protEnd(p, `You refused to help ${n.full}: it no longer counts on you, and is no longer your ${protWord(p)}.`); addOp('P', n.id, -25); } });
  notify(`🛡 ${n.short} asks for your help`, `Your ${protWord(p)} ${n.full} is at war with ${foes.map(id => shortOf(id)).join(', ')} and asks its ruler for aid${k > 2 ? ' (it will not take “wait” again)' : ''}.`, btns, () => { if (k <= 2) addOp('P', n.id, -5); });
  const el = document.querySelector('#notes .note.offer'); if (el) el.dataset.aid = p.s;
}
function aidMenu(p, foes) {
  const n = game.nations[p.s], g = garrisons().filter(b => (b.units || 0) >= 2).sort((a, b) => tileDist(a.i, n.lx, n.ly) - tileDist(b.i, n.lx, n.ly))[0];
  const C = nearestDomain(n.lx, n.ly), need = aiNeeds(n).map(([r]) => r).filter(r => r !== 'gold' && (C.res[r] || 0) >= 10).slice(0, 3);
  const res = [...new Set([...need, 'iron', 'wheat'])].filter(r => resKnown(r)).slice(0, 4);
  showModal(`<div class="md-title">Aid for ${n.short}</div><div class="md-body">Choose how to help. They are at war with ${foes.map(id => shortOf(id)).join(', ')}.
    <div class="lbl" style="margin-top:8px">SEND TROOPS</div>${g ? `<input id="aid-t" type="number" min="1" max="${Math.floor(g.units) - 1}" value="${Math.min(20, Math.floor(g.units / 2))}"> of ${Math.floor(g.units)} at your nearest garrison` : '<span class="d">No garrison with troops to spare.</span>'}
    <div class="lbl" style="margin-top:8px">SEND GOODS (what they need for the war)</div>${res.map(r => `<label class="tm-f"><span>${r}</span><input type="number" min="0" step="10" data-aidr="${r}" placeholder="0"></label>`).join('')}
    <div class="d" style="margin-top:6px">${C.short} has ${res.map(r => `${fmtNum(C.res[r] || 0)} ${r}`).join(', ')}.</div></div>`,
    [...foes.filter(id => !game.nations[id].hostile).map(id => ({ label: `Declare war on ${shortOf(id)}`, cls: 'danger', act: () => dipAction(n, `aid:war:${id}`) })),
      { label: 'Send troops and goods', cls: 'go', act: () => {
        const t = g ? Math.max(0, Math.floor(+(($('aid-t') || {}).value) || 0)) : 0, gs = {};
        document.querySelectorAll('[data-aidr]').forEach(el => { const k = Math.floor(+el.value || 0); if (k > 0) gs[el.dataset.aidr] = k; });
        dipAction(n, `aid:send:${t}:${Object.entries(gs).map(([r, k]) => r + '=' + k).join(',')}`);
      } }, { label: 'Close', act: () => {} }]);
}
function doAid(n, kind, a, b) {
  const p = protOf(n.id);
  if (kind === 'war') { const F = game.nations[+a]; if (F && F.alive && !F.hostile) { kingMem(n.id, 'P', 'aid'); setWar('P', F.id, true); F.warSince = game.time; addOp('P', F.id, -30); addOp('P', n.id, 15); callAllies(F.id, 'P'); } return { accept: true, why: `You declared war on ${F ? F.short : 'them'} for ${n.short}.` }; }
  const t = Math.max(0, +a || 0), C = nearestDomain(n.lx, n.ly), g = garrisons().filter(q => (q.units || 0) >= 2).sort((x, y) => tileDist(x.i, n.lx, n.ly) - tileDist(y.i, n.lx, n.ly))[0];
  let sent = 0; if (g && t) { sent = Math.min(t, Math.floor(g.units) - 1); g.units -= sent; n.units += sent; }
  const goods = {};
  for (const kv of String(b || '').split(',')) { const [r, k] = kv.split('='); if (r && +k > 0) { const q = Math.min(+k, Math.max(0, C.res[r] || 0)); if (q >= 1) { C.res[r] -= q; goods[r] = Math.floor(q); } } }
  if (boxSum(goods)) shipGoods({ side: 'P', C }, { side: n.id }, goods);
  addOp('P', n.id, 5 + Math.min(15, sent / 3 + boxSum(goods) / 40)); if (sent || boxSum(goods)) kingMem(n.id, 'P', 'aid');
  if (p) p.calm = game.time + 240;
  return { accept: true, why: `${sent ? `${sent} troops` : ''}${sent && boxSum(goods) ? ' and ' : ''}${boxSum(goods) ? costText(goods) : ''}${sent || boxSum(goods) ? ' sent' : 'Nothing sent'} to ${n.short}.` };
}

// ---------- agreeing a protectorate ----------
// can these two make a friendly protectorate? ('' = yes)
function protWhy(ruler, sub) {
  const rn = ruler === 'P' ? null : game.nations[ruler], sn = sub === 'P' ? null : game.nations[sub], other = rn || sn;
  if (other.hostile) return 'Not while you are at war.';
  if (protOf(sub)) return `${sub === 'P' ? 'You are' : sn.short + ' is'} already a protectorate.`;
  if (protOf(ruler)) return `${ruler === 'P' ? 'You are' : rn.short + ' is'} a protectorate itself.`;
  if (!other.human && getOp('P', other.id) < PROT_OP) return `You must be on better terms first (opinion ${Math.round(getOp('P', other.id))}, at least ${PROT_OP}).`;
  if (powerRatio(ruler, sub) < PROT_POWER) return `${ruler === 'P' ? 'You are' : rn.short + ' is'} not strong enough for that (at least ${PROT_POWER}× the other's strength).`;
  return '';
}
function aiProtAccept(n, tax, lim) {      // you offer to protect them, on these terms
  const why = protWhy('P', n.id);
  if (why) return { accept: false, why };
  const sc = getOp('P', n.id) / 100 + Math.min(0.25, (powerRatio('P', n.id) - PROT_POWER) * 0.08) - tax * 1.4 - 0.12 * limCount(lim) + (n.pers.id === 'turtle' || n.pers.id === 'scholar' ? 0.1 : 0) - (n.pers.id === 'warlord' ? 0.3 : 0);
  return sc > 0 ? { accept: true, why: `${n.full} accepts your protection.` } : { accept: false, why: tax > 0.3 || limCount(lim) > 2 ? 'Your terms are too heavy for a friendly arrangement.' : 'They would rather stay on their own.' };
}
// you ask to come under their protection: they name their terms
function protTermsFrom(n) {
  const tax = clamp(0.1 + (powerRatio(n.id, 'P') - PROT_POWER) * 0.03 + (n.pers.id === 'warlord' ? 0.1 : 0), 0.1, 0.3);
  const lim = { trade: [] };
  if (n.pers.id === 'warlord' || n.pers.id === 'turtle') lim.missile = true;
  const enemy = game.nations.find(m => m.alive && m.id !== n.id && getOp(n.id, m.id) < -40);
  if (enemy) lim.trade = [enemy.id];
  return { tax: Math.round(tax * 100) / 100, lim };
}
// a nation that is beating you may demand that you become its protectorate (from aiOffers)
function aiForceProt(n) {
  if (!n.hostile || protOf('P') || protOf(n.id) || powerRatio(n.id, 'P') < 2.2) return false;
  const lost = (game.style && game.style.lost) || 0;
  if (Math.random() > 0.5 && lost < 1) return false;
  const tax = clamp(0.25 + (powerRatio(n.id, 'P') - 2) * 0.05, 0.25, 0.6), lim = { trade: [], war: true };
  if (n.pers.id !== 'scholar') lim.missile = true;
  if (n.pers.id === 'warlord') { lim.cannon = true; lim.army = Math.max(20, Math.floor(totalUnits() * 0.5)); }
  offerTo(n, 'surrender as our vassal?', `${n.full} offers peace if you become its <b>vassal state</b>: you keep your land and government, but pay ${Math.round(tax * 100)}% of your income each minute and accept: ${limText(lim)}. Refuse, and the war goes on.`, () => {
    protStart(n.id, 'P', tax, lim, 'subject'); addOp('P', n.id, 10);
    notify(`📜 You are ${n.short}'s vassal state`, `Peace, on their terms: tax ${Math.round(tax * 100)}%, ${limText(lim)}. You may break free at any time from their panel, at a price.`);
  }, () => addOp('P', n.id, -5), 'Accept their rule', 'Fight on');
  return true;
}

// ---------- the panel: a row of extra buttons, and what each one does (dipAction routes here) ----------
function dipMoreHtml(n, part) {
  const p = protOf(n.id), mine = protOf('P');
  const prot = p && p.r === 'P' ? `<div class="dp-result"><b>📜 Your ${protWord(p)}</b> (${p.kind === 'friendly' ? 'by agreement' : 'after its surrender'}): tax ${Math.round(p.tax * 100)}%, ${limText(p.lim)}.${p.risk != null ? ` Chance it rebels: about ${Math.max(0.1, Math.round(p.risk * 1000) / 10)}% a minute.` : ''}</div>`
    : mine && mine.r === n.id ? `<div class="dp-result"><b>📜 Your ${mine.kind === 'subject' ? 'overlord (you are its vassal state)' : 'protector'}</b>: you pay ${Math.round(mine.tax * 100)}% of your income each minute; terms: ${limText(mine.lim)}.</div>`
    : p ? `<div class="dp-result d">📜 ${n.short} is ${shortOf(p.r)}'s ${protWord(p)}.</div>` : '';
  // tribute either way, and a nation that thinks your realm fell (v93)
  const tPay = tribOf('P', n.id), tGet = tribOf(n.id, 'P');
  const trib = (tPay ? `<div class="dp-result"><b>💰 You pay ${n.short} ${tPay.amt} gold a minute</b>, ${tribWord(tPay)}. <button class="danger dp-inline" data-dp="trib:stop">Stop paying</button></div>` : '')
    + (tGet ? `<div class="dp-result"><b>💰 ${n.short} pays you ${tGet.amt} gold a minute</b>, ${tribWord(tGet)}. <button class="dp-inline" data-dp="trib:free">Let them off</button></div>` : '')
    + (fooled(n.id) ? `<div class="dp-result a">🤫 ${n.short} believes your realm fell when you surrendered. Any dealings with them will give you away.</div>` : '');
  if (part === 'info') return prot + trib;          // (1.55: the panel's tabs hold the buttons)
  if (n.hostile) return prot + trib + `<div class="dp-row wrap"><button data-dp="repask">🕊 Peace with reparations…</button></div>`;
  const foes = game.nations.filter(m => m.alive && m.id !== n.id && m.tiles);
  return prot + trib + `<div class="lbl">MORE DIPLOMACY</div><div class="dp-row wrap">
    <button data-dp="t:defense" title="${TREATY.defense.desc}">🛡 Defence pact</button>
    <button data-dp="t:guarantee" title="${TREATY.guarantee.desc}">🎖 Guarantee their independence</button>
    ${foes.length ? '<button data-dp="pick:embargo" title="They stop trading with a nation you name">🚫 Embargo…</button>' : ''}
    <button data-dp="techask" title="Swap a technology with them, or give one">🔬 Exchange technology…</button>
    <button data-dp="giftask" title="Send them gold: they like you more">🎁 Send a gift…</button>
    <button data-dp="denounce" title="Speak against them before every nation: how much it hurts them depends on how well liked you are">📢 Denounce them</button>
    <button data-dp="demandask" title="Demand something of them: they give way if they fear you">⚖ Demand…</button>
    <button data-dp="protask" title="Protectorates: protect them, ask for their protection, release or break free">📜 Protectorate…</button></div>`;
}
// small dialogs that end in a dipAction with everything in its words (so the second player's choices go through too)
function pickNation(n, title, kinds, then) {
  const list = game.nations.filter(m => m.alive && m.tiles && m.id !== n.id);
  showModal(`<div class="md-title">${title}</div><div class="md-body">Choose a nation.</div>`, [...list.map(m => ({ label: m.short, act: () => then(m.id) })), { label: 'Cancel', act: () => {} }]);
}
function dipMore(n, act, say2, envoy) {
  if (act.startsWith('sv:')) { const tell = r => { say2(r); if (dipOf !== n.id) notify(`${r.accept ? '✓' : '✕'} ${n.short}`, r.why); }; svDip(n, JSON.parse(act.slice(3)), tell, envoy); return true; }   // surrender (v93)
  if (act === 'svoffer') { svOpen([n], 'offer'); return true; }
  if (act === 'trib:stop' || act === 'trib:free') { const t = act === 'trib:stop' ? tribOf('P', n.id) : tribOf(n.id, 'P'); say2(t ? tribStop(n, t) : { accept: false, why: 'No tribute between you.' }); return true; }
  if (act === 'prot:up') {                         // your overlord: become its protectorate rather than its vassal (v93)
    if (rivHuman(n.id)) { mpSend({ to: n.id, t: 'protUp' }); say2({ accept: true, why: 'Asked: they decide.' }); return true; }
    envoy(`Asking to become ${n.short}'s protectorate, no longer its vassal`, () => aiProtUp(n), 'You are its protectorate now.');
    return true;
  }
  const [a, b, c, d] = act.split(':');
  if (a === 'pick' && b === 'embargo') { pickNation(n, `${n.short}: stop trading with…`, null, id => dipAction(n, 't:embargo:' + id)); return true; }
  if (a === 't' && b === 'embargo' && c != null) {
    const opt = { foe: +c, gold: Math.max(0, Math.floor(game.dipSweet || 0)) };
    envoy(`Asking them to stop trading with ${shortOf(+c)}`, () => { const r = aiTreaty(n, 'embargo', opt); if (r.accept) signTreaty(n, 'embargo', opt); return r; }, `${n.short} stops trading with ${shortOf(+c)} for ${Math.round(TREATY.embargo.T / 60)} minutes.`);
    return true;
  }
  if (a === 'denounce') { say2(denounce(n)); return true; }
  if (a === 'giftask') { showModal(`<div class="md-title">A gift for ${n.short}</div><div class="md-body"><input id="gift-g" type="number" min="1" step="10" value="50"> gold</div>`, [{ label: 'Send', cls: 'go', act: () => dipAction(n, 'gift:' + Math.max(1, Math.floor(+($('gift-g') || {}).value || 0))) }, { label: 'Cancel', act: () => {} }]); return true; }
  if (a === 'gift') { say2(sendGift(n, +b || 0)); return true; }
  if (a === 'techask') {
    const give = techsFor(game.research.done, n.R), get = techsFor(n.R, game.research.done);
    const sel = (id, L) => `<select id="${id}" style="width:100%;font-size:14px;margin:4px 0"><option value="">(nothing)</option>${L.map(t => `<option value="${t}">${TECH[t].name}</option>`).join('')}</select>`;
    showModal(`<div class="md-title">Exchange technology with ${n.short}</div><div class="md-body">You give: ${give.length ? sel('tx-give', give) : '<span class="d">nothing they could use</span>'}<br>You get: ${get.length ? sel('tx-get', get) : '<span class="d">nothing you could use</span>'}<br><span class="d">They take a fair swap; giving one away makes them like you.</span></div>`,
      [{ label: 'Propose', cls: 'go', act: () => dipAction(n, `tech:${($('tx-give') || {}).value || ''}:${($('tx-get') || {}).value || ''}`) }, { label: 'Cancel', act: () => {} }]);
    return true;
  }
  if (a === 'tech') {
    if (!b && !c) { say2({ accept: false, why: 'Pick a technology first.' }); return true; }
    envoy(`Proposing an exchange of knowledge`, () => { const r = aiTechSwap(n, b || null, c || null); if (r.accept) doTechSwap(n, b || null, c || null); return r; }, `${b ? `${TECH[b].name} for them` : ''}${b && c ? ', ' : ''}${c ? `${TECH[c].name} for you` : ''}.`);
    return true;
  }
  if (a === 'repask') { showModal(`<div class="md-title">Peace with reparations</div><div class="md-body">They pay you <input id="rep-g" type="number" min="10" step="10" value="100"> gold's worth (gold first, then iron, stone, wood and wheat).</div>`, [{ label: 'Propose', cls: 'go', act: () => dipAction(n, 'rep:' + Math.max(10, Math.floor(+($('rep-g') || {}).value || 0))) }, { label: 'Cancel', act: () => {} }]); return true; }
  if (a === 'rep') { const amt = +b || 0; envoy(`Asking for peace and ${amt} gold's worth in reparations`, () => { const r = aiPeaceRep(n, amt); if (r.accept) doPeaceRep(n, amt); return r; }, 'Peace: the reparations are on their way.'); return true; }
  if (a === 'demandask') {
    showModal(`<div class="md-title">Demand of ${n.short}</div><div class="md-body">They give way if they fear you enough; refusing only costs them your goodwill. Demanding sours them a little either way.</div>`,
      [...Object.entries(DEMANDS).map(([k, D]) => ({ label: D.name, act: () => D.foe ? pickNation(n, D.name.replace('…', ''), null, id => dipAction(n, `dem:${k}:${id}`)) : dipAction(n, 'dem:' + k) })),
       { label: `Tribute: gold every minute…${(o => o ? ' · ' + o : '')(dipOdds(n, 't:tribute'))}`, act: () => setTimeout(() => showModal(`<div class="md-title">Demand tribute from ${n.short}</div><div class="md-body">They pay you <input id="trib-g" type="number" min="1" step="5" class="dp-small" value="${game.dipTrib || 10}"> gold every minute. It sours them either way.</div>`,
         [{ label: 'Demand it', cls: 'danger', act: () => { game.dipTrib = Math.max(1, Math.floor(+(($('trib-g') || {}).value) || 10)); dipAction(n, 't:tribute'); } }, { label: 'Cancel', act: () => {} }]), 0) },   // (1.59: tribute is one of the demands)
       { label: 'Cancel', act: () => {} }]);
    return true;
  }
  if (a === 'dem') { const foe = c != null ? +c : null, why = demandWhy(n, b, foe); if (why) { say2({ accept: false, why }); return true; }
    envoy(`Demanding: ${DEMANDS[b].short}${foe != null ? ` (${shortOf(foe)})` : ''}`, () => { const r = aiDemand(n, b, foe); if (r.accept) doDemand(n, b, foe); else addOp('P', n.id, -5); return r; }, 'They comply.'); return true; }
  if (a === 'protask') { protDialog(n); return true; }
  if (a === 'prot' && rivHuman(n.id)) {           // the other player (Rivals): offers and endings go to their game
    if (b === 'offer') say2(rivProtOffer(n, 'ruler', clamp((+c || 10) / 100, 0.1, 0.9), protLimFrom(d)));
    else if (b === 'ask') say2(rivProtOffer(n, 'sub', clamp((+c || 10) / 100, 0.1, 0.9), protLimFrom(d)));
    else if (b === 'release') { const p = protOf(n.id); if (p && p.r === 'P') { protEnd(p, `You released ${n.full}.`); rivProtEnd(n.id, 'Your ruler has released you: you are fully independent again.'); } say2({ accept: true, why: `${n.short} is free.` }); }
    else if (b === 'free') { const p = protOf('P'); if (p && p.r === n.id) protDefied(p, 'breaking free'); say2({ accept: true, why: 'You are your own master again.' }); }
    else if (b === 'help') { mpSend({ to: n.id, t: 'aidAsk' }); say2({ accept: true, why: 'Your call for aid is on its way.' }); }
    return true;
  }
  if (a === 'prot') {
    if (b === 'offer') {                           // prot:offer:tax:limits
      const tax = clamp((+c || 10) / 100, 0.1, 0.9), lim = protLimFrom(d);
      envoy(`Offering ${n.short} your protection`, () => { const r = aiProtAccept(n, tax, lim); if (r.accept) { protStart('P', n.id, tax, lim, 'friendly'); addOp('P', n.id, 8); } return r; }, `${n.short} is your protectorate: tax ${Math.round(tax * 100)}%, ${limText(lim)}.`);
    } else if (b === 'ask') {
      const why = protWhy(n.id, 'P');
      if (why) { say2({ accept: false, why }); return true; }
      envoy(`Asking ${n.short} for its protection`, () => {
        const T = protTermsFrom(n);
        setTimeout(() => offerTo(n, 'our terms', `${n.full} will protect you if you pay ${Math.round(T.tax * 100)}% of your income each minute and accept: ${limText(T.lim)}.`, () => { protStart(n.id, 'P', T.tax, T.lim, 'friendly'); addOp('P', n.id, 6); notify(`📜 Under ${n.short}'s protection`, `They will come to your defence. You pay ${Math.round(T.tax * 100)}% of your income each minute.`); }, () => {}, 'Agree', 'No thanks'), 100);
        return { accept: true, why: 'They have sent their terms.' };
      }, 'Their terms are in your notices.');
    } else if (b === 'release') { const p = protOf(n.id); if (p && p.r === 'P') { protEnd(p, `You released ${n.full}: it is fully independent again.`); addOp('P', n.id, 15); } say2({ accept: true, why: `${n.short} is free.` }); }
    else if (b === 'free') { const p = protOf('P'); if (p && p.r === n.id) protDefied(p, 'breaking free'); say2({ accept: true, why: 'You are your own master again.' }); }
    else if (b === 'help') {                       // you, a protectorate at war: call your protector
      const p = protOf('P'), foe = game.nations.find(m => m.alive && m.hostile && m.id !== n.id);
      if (!p || p.r !== n.id || !foe) { say2({ accept: false, why: 'You are not at war.' }); return true; }
      envoy(`Calling ${n.short} to your aid`, () => {
        if (atWar(n.id, foe.id)) return { accept: false, why: `They are already fighting ${foe.short}.` };
        if (getOp('P', n.id) > -20 && Math.random() < 0.75) { setWar(n.id, foe.id, true); addOp(n.id, foe.id, -25); n.units += 0; return { accept: true, why: `${n.short} declares war on ${foe.short} for you.` }; }
        const C = activeCountry(), gold = Math.min(150, Math.floor((n.stock.gold || 0) * 0.3));
        if (gold >= 10 && C) { n.stock.gold -= gold; shipGoods({ side: n.id }, { side: 'P', C }, { gold }); return { accept: true, why: `They send ${gold} gold instead of troops.` }; }
        return { accept: false, why: 'They cannot help just now.' };
      }, 'Help is on its way.');
    }
    return true;
  }
  if (a === 'aid') { say2(doAid(n, b, c, d)); return true; }
  return false;
}
const protLimFrom = s => { const lim = { trade: [] }; for (const k of String(s || '').split('.')) { if (LIMITS[k]) lim[k] = true; else if (k.startsWith('army')) lim.army = +k.slice(4) || 0; else if (k.startsWith('tr')) lim.trade.push(+k.slice(2)); } return lim; };
const protLimStr = lim => [...Object.keys(LIMITS).filter(k => lim[k]), ...(lim.army ? ['army' + lim.army] : []), ...(lim.trade || []).map(id => 'tr' + id)].join('.');
// the protectorate dialog: what you can do with this nation, and the terms if you offer protection
function protDialog(n) {
  const p = protOf(n.id), mine = protOf('P');
  if (p && p.r === 'P') return showModal(`<div class="md-title">📜 ${n.short}, your ${protWord(p)}</div><div class="md-body">Tax ${Math.round(p.tax * 100)}%, ${limText(p.lim)}.</div>`, [{ label: 'Release them', act: () => dipAction(n, 'prot:release') }, { label: 'Close', act: () => {} }]);
  if (mine && mine.r === n.id) {
    const vas = mine.kind === 'subject', op = getOp('P', n.id), up = vas && (n.human || op >= VAS_UP);
    return showModal(`<div class="md-title">📜 ${n.short}, your ${vas ? 'overlord' : 'protector'}</div><div class="md-body">${vas ? 'You are its vassal state. ' : ''}You pay ${Math.round(mine.tax * 100)}% of your income each minute; terms: ${limText(mine.lim)}. Breaking free ends it at once, and angers them${mine.kind === 'friendly' ? '' : ' (it may mean war)'}.
      ${vas ? `<div class="${up ? 'g' : 'd'}" style="font-size:12px;margin-top:6px">${up ? `You may ask to become its protectorate instead (the same terms, as a friend rather than a subject). ${n.human ? 'They decide.' : 'They may still say no.'}` : `To ask to become its protectorate instead, its opinion of you must reach ${VAS_UP} (now ${Math.round(op)}).`}</div>` : ''}</div>`,
      [...(up ? [{ label: 'Ask to become its protectorate', cls: 'go', act: () => dipAction(n, 'prot:up') }] : []),
        ...(game.nations.some(m => m.alive && m.hostile && m.id !== n.id) ? [{ label: 'Call them to your aid', cls: up ? '' : 'go', act: () => dipAction(n, 'prot:help') }] : []), { label: 'Break free', cls: 'danger', act: () => dipAction(n, 'prot:free') }, { label: 'Close', act: () => {} }]);
  }
  const offerWhy = protWhy('P', n.id), askWhy = protWhy(n.id, 'P');
  const others = game.nations.filter(m => m.alive && m.tiles && m.id !== n.id);
  showModal(`<div class="md-title">📜 Protectorate with ${n.short}</div><div class="md-body">
    <b>Offer them your protection</b> (they must like you, ${PROT_OP}+, and you must be ${PROT_POWER}× their strength): they pay a share of their income each minute, and you must come to their aid.
    ${offerWhy && !(n.human && !askWhy) ? `<div class="r" style="font-size:12px">${offerWhy}</div>` : `${offerWhy ? `<div class="r" style="font-size:12px">${offerWhy}</div><div class="d" style="font-size:12px">The terms below are the ones you offer to accept:</div>` : ''}<div style="margin:6px 0">Tax <input id="pt-tax" type="range" min="10" max="90" step="5" value="15" oninput="document.getElementById('pt-taxv').textContent=this.value+'%'"> <b id="pt-taxv">15%</b><br>
    ${Object.entries(LIMITS).map(([k, L]) => `<label class="dp-town"><input type="checkbox" data-lim="${k}"> ${L.name}</label>`).join('')}
    <label class="dp-town">Army of at most <input id="pt-army" type="number" min="0" step="5" class="dp-small" placeholder="no cap"></label>
    <label class="dp-town">No trade with <select id="pt-trade"><option value="">(anyone allowed)</option>${others.map(m => `<option value="${m.id}">${m.short}</option>`).join('')}</select></label>
    <span class="d" style="font-size:11px">Heavier terms are harder to agree, and a harsh rule makes a protectorate likelier to rebel.</span></div>`}
    <hr style="border-color:#2a3446"><b>Ask for their protection</b> (the same conditions, the other way round): they name their terms.
    ${askWhy ? `<div class="r" style="font-size:12px">${askWhy}</div>` : n.human ? '<div class="d" style="font-size:12px">Another player: they see your terms and decide.</div>' : ''}</div>`,
    [...(offerWhy ? [] : [{ label: 'Offer protection', cls: 'go', act: () => dipAction(n, `prot:offer:${ptTerms()}`) }]),
      ...(askWhy ? [] : [{ label: 'Ask for protection', act: () => dipAction(n, n.human ? `prot:ask:${ptTerms()}` : 'prot:ask') }]), { label: 'Close', act: () => {} }]);
}
// the terms filled in on the protectorate dialog, as words for dipAction: tax:limits
function ptTerms() {
  const tax = +(($('pt-tax') || {}).value || 15), lim = { trade: [] };
  document.querySelectorAll('[data-lim]').forEach(el => { if (el.checked) lim[el.dataset.lim] = true; });
  const army = Math.floor(+(($('pt-army') || {}).value) || 0); if (army > 0) lim.army = army;
  const tr = ($('pt-trade') || {}).value; if (tr !== '' && tr != null) lim.trade.push(+tr);
  return `${tax}:${protLimStr(lim)}`;
}
// (v93: keeping a beaten nation as a vassal state is now one of the ways to submit in the terms window: js/37-surrender.js)

// ---------- between the two human players in Rivals (v92; owner: "yes" to protectorates there too) ----------
// Each player's game keeps its own copy of the arrangement (the other player is the nation MP.nid in it): the ruler's
// copy says { r: 'P', s: MP.nid }, the protectorate's { r: MP.nid, s: 'P' }. Offers and answers, the tax, calls for aid
// and endings travel as messages. Humans decide for themselves: no opinion needed (only the 2× strength rule), no
// rebellion dice (the protectorate breaks free when it chooses), and "wait" costs nothing but time.
const rivHuman = id => id !== 'P' && !!(game.nations[id] && game.nations[id].human) && rivals();
function rivProtOffer(n, role, tax, lim) {         // role 'ruler': you would rule them; 'sub': you ask to be ruled
  const why = role === 'ruler' ? protWhy('P', n.id) : protWhy(n.id, 'P');
  if (why) return { accept: false, why };
  mpSend({ to: n.id, t: 'offer', kind: 'prot', offer: { role, tax, lim } });
  return { accept: true, why: 'Offer sent: they decide.' };
}
function rivOnProtOffer(m) {                       // their offer reaches you
  const n = game.nations[MP.nid], o = m.offer, theyRule = o.role === 'ruler';
  const text = theyRule ? `${n.short} offers you its protection: you would pay ${Math.round(o.tax * 100)}% of your income each minute and accept: ${limText(o.lim)}.`
    : `${n.short} asks to become your protectorate, paying you ${Math.round(o.tax * 100)}% of its income each minute, on these terms: ${limText(o.lim)}.`;
  offerTo(n, 'a protectorate?', text, () => {
    if (theyRule) protStart(n.id, 'P', o.tax, o.lim, 'friendly'); else protStart('P', n.id, o.tax, o.lim, 'friendly');
    mpSend({ to: n.id, t: 'answer', kind: 'prot', yes: true, offer: o });
  }, () => mpSend({ to: n.id, t: 'answer', kind: 'prot', yes: false }), 'Agree', 'Decline');
}
function rivOnProtAnswer(m) {
  const n = game.nations[MP.nid];
  if (!m.yes) return notify(`${n.short} said no`, 'They turned down the protectorate.');
  const o = m.offer;
  if (o.role === 'ruler') protStart('P', n.id, o.tax, o.lim, 'friendly'); else protStart(n.id, 'P', o.tax, o.lim, 'friendly');
  notify(`📜 ${n.short} agreed`, o.role === 'ruler' ? `${n.short} is your protectorate: tax ${Math.round(o.tax * 100)}%, ${limText(o.lim)}.` : `You are under ${n.short}'s protection: tax ${Math.round(o.tax * 100)}%, ${limText(o.lim)}.`);
}
// the other player's game is told when it ends (released, broke free, refused aid)
function rivProtEnd(to, why) { mpSend({ to, t: 'protEnd', why }); }
// messages about protectorates (from mpOnMsg, either side): true when handled
function rivProtMsg(m) {
  const n = game.nations[MP.nid];
  if (!n) return false;
  if (m.t === 'offer' && m.kind === 'prot') { rivOnProtOffer(m); return true; }
  if (m.t === 'answer' && m.kind === 'prot') { rivOnProtAnswer(m); return true; }
  if (m.t === 'protEnd') { const p = protList().find(q => q.r === n.id || q.s === n.id); if (p) protEnd(p, m.why || `The protectorate with ${n.short} has ended.`); return true; }
  if (m.t === 'tax') { const C = activeCountry(); if (C && m.res) { storeIn(C, m.res); notify(`📜 Tax from ${n.short}`, `Your protectorate paid ${costText(m.res)}.`); } return true; }
  if (m.t === 'aidAsk') { const p = protOf(n.id); if (p && p.r === 'P') rivAidAsk(p); return true; }
  if (m.t === 'aid') {
    const C = activeCountry(), g = garrisons().filter(q => owner[q.i])[0];
    if (m.troops && g) g.units = (g.units || 0) + m.troops;
    if (C && m.res && boxSum(m.res)) storeIn(C, m.res);
    notify(`🛡 Aid from ${n.short}`, `${m.troops ? `${m.troops} troops` : ''}${m.troops && boxSum(m.res || {}) ? ' and ' : ''}${boxSum(m.res || {}) ? costText(m.res) : ''}${m.troops || boxSum(m.res || {}) ? ' arrived' : `${n.short} will wait for now`}.`);
    return true;
  }
  if (m.t === 'aidNo') { const p = protOf('P'); if (p) protEnd(p, `${n.short} refused to help you: you are no longer its protectorate.`); return true; }
  return false;
}
// the protectorate player calls its ruler (prot:help); the ruler gets wait / send aid / refuse, as with a nation
function rivAidAsk(p) {
  const n = game.nations[p.s], key = 'human', k = (p.asks[key] || 0) + 1; p.asks[key] = k;
  const btns = [{ label: 'Send aid…', cls: 'go', act: () => rivAidMenu(p) }];
  if (k <= 2) btns.push({ label: 'Wait', act: () => mpSend({ to: n.id, t: 'aid', troops: 0, res: {} }) });
  btns.push({ label: 'Refuse', act: () => { protEnd(p, `You refused to help ${n.short}: it is no longer your protectorate.`); mpSend({ to: n.id, t: 'aidNo' }); } });
  notify(`🛡 ${n.short} asks for your help`, `Your protectorate ${n.full} is at war and asks its ruler for aid${k > 2 ? ' (it will not take “wait” again)' : ''}.`, btns);
}
function rivAidMenu(p) {
  const n = game.nations[p.s], g = garrisons().filter(b => owner[b.i] && (b.units || 0) >= 2)[0], C = activeCountry();
  const res = ['iron', 'wheat', 'wood', 'stone'].filter(r => resKnown(r));
  showModal(`<div class="md-title">Aid for ${n.short}</div><div class="md-body"><div class="lbl">SEND TROOPS</div>${g ? `<input id="ra-t" type="number" min="0" max="${Math.floor(g.units) - 1}" value="${Math.min(20, Math.floor(g.units / 2))}"> of ${Math.floor(g.units)}` : '<span class="d">No troops to spare.</span>'}
    <div class="lbl" style="margin-top:8px">SEND GOODS</div>${res.map(r => `<label class="tm-f"><span>${r}</span><input type="number" min="0" step="10" data-rar="${r}" placeholder="0"></label>`).join('')}</div>`,
    [{ label: 'Send', cls: 'go', act: () => {
      const t = g ? Math.min(Math.floor(g.units) - 1, Math.max(0, Math.floor(+(($('ra-t') || {}).value) || 0))) : 0, gs = {};
      document.querySelectorAll('[data-rar]').forEach(el => { const q = Math.min(Math.floor(+el.value || 0), Math.max(0, C.res[el.dataset.rar] || 0)); if (q > 0) { gs[el.dataset.rar] = q; C.res[el.dataset.rar] -= q; } });
      if (g && t > 0) g.units -= t;
      mpSend({ to: n.id, t: 'aid', troops: t, res: gs });
      toast(`Aid sent to ${n.short}.`);
    } }, { label: 'Close', act: () => {} }]);
}
