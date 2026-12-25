'use strict';
// Game Trial · js/06-diplomacy.js · Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.
// Part 6 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
// may be at war, and may share an alliance. Nations trade, ally, make peace and turn on each other by personality.
// ======================================================================
const opKey = (a, b) => (String(a) < String(b) ? `${a}|${b}` : `${b}|${a}`);
const getOp = (a, b) => game.dip.op[opKey(a, b)] ?? 0;
function addOp(a, b, d) { const k = opKey(a, b); if (d > 0 && (a === 'P' || b === 'P') && gift('contact')) d *= 2; game.dip.op[k] = clamp((game.dip.op[k] ?? 0) + d, -100, 100); }   // (2.0: the contact crystal, js/68)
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
const PEACE_HOLD = 600;                            // (1.83: 10 minutes, was 5: the same truce as between nations)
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
  if (on && !warByYou && !atWar(a, b) && visPeace()) return;   // 2.0: the great comet: no nation starts a war (js/64)
  if (on && !MODE().war && !warByYou) return;     // peaceful: nobody goes to war but you (1.65.2, owner), and those who join yours
  const atWarBefore = atWar(a, b);
  if (a === 'P' || b === 'P') { const n = game.nations[a === 'P' ? b : a], was = n.hostile; n.hostile = on; if (on) n.knowsP = true;   // (at war with you: it knows of you, v94)
    if (on && !was) { warBegins(n); typeof reveal === 'function' && reveal('war'); if (!warByYou) typeof tip === 'function' && tip('war'); typeof sfx === 'function' && sfx('war'); typeof evLog === 'function' && evLog('⚔', `War with ${n.full}`, ...evAt(n)); }   // (1.62.1: a new war with you: old pockets of its land count again)
    if (!on) { if (game.battle?.n === n.id) clearBattleLock(); game.raids = game.raids.filter(r => r.n !== n.id); if (was) { typeof evLog === 'function' && evLog('🕊', `Peace with ${n.full}`, ...evAt(n)); typeof musCue === 'function' && musCue('warEnd'); realmWarEnd(n); pocketPeace(0, n.id + 1); n.peaceP = game.time; callOff(n); forWorlds(() => wallsAfterWar(n)); } } return; }
  // (1.82) what the kings remember: who marched against whom, and who made peace; and a sworn friend may join you
  if (on !== atWarBefore) {
    if (a !== 'P' && b !== 'P') { const M = moreG(), k = pairKey(+a, +b); M.warAt = M.warAt || {}; if (on) M.warAt[k] = Math.round(game.time); else { delete M.warAt[k]; const A = game.nations[a], B = game.nations[b]; if (A && B) { (A.peaceAt || (A.peaceAt = {}))[B.id] = game.time; (B.peaceAt || (B.peaceAt = {}))[A.id] = game.time; } } }   // (1.83) for the truce and the shortest war
    if (a === 'P' || b === 'P') { const o = a === 'P' ? b : a; if (!on) kingMem(o, 'P', 'peace'); else if (warByYou) kingMem(o, 'P', 'war'); else setTimeout(() => { if (game.nations[o].hostile) kingRally(o); }, 0); }
    else if (on) kingMem(b, a, 'war'); else { kingMem(a, b, 'peace'); kingMem(b, a, 'peace'); }
  }
  if (on && !game.dip.wars.has(opKey(a, b))) pocketAll = true;   // (1.62.1) a new war: look for old pockets between them
  if (!on && game.dip.wars.has(opKey(a, b))) pocketPeace(a + 1, b + 1);   // (1.63) the peace hands over the pockets the war cut off
  if (on) game.dip.wars.add(opKey(a, b)); else game.dip.wars.delete(opKey(a, b));
}
const allianceOf = id => game.alliances.find(al => al.members.includes(id)) || null;
const allied = (a, b) => { const al = allianceOf(a); return !!al && al.members.includes(b); };
const ALLIANCE_NAMES = ['Northern Pact', 'River Accord', 'Iron League', 'Sun Concord', 'Free Compact', 'Harbor Union', 'Mountain Covenant', 'Grand Entente'];
function makeAlliance(leader, other) {
  const al = { id: game.alliances.length ? Math.max(...game.alliances.map(a => a.id)) + 1 : 0, leader, members: [leader, other] };
  al.name = `the ${ALLIANCE_NAMES[al.id % ALLIANCE_NAMES.length]}`;
  game.alliances.push(al);
  if (leader !== 'P') kingMem(leader, other, 'ally'); if (other !== 'P') kingMem(other, leader, 'ally');
  for (const m of al.members) for (const o of al.members) if (m !== o && atWar(m, o)) setWar(m, o, false);
  return al;
}
function joinAlliance(al, id) {
  if (al.members.includes(id)) return;
  for (const m of al.members) { if (atWar(m, id)) setWar(m, id, false); addOp(m, id, 15); }
  for (const m of al.members) { if (m !== 'P') kingMem(m, id, 'ally'); if (id !== 'P') kingMem(id, m, 'ally'); }   // (1.82) the kings remember who stood beside them
  al.members.push(id);
}
// leave (or, for its founder, disband) an alliance; members think less of whoever walks out
// add to what the game remembers about how you play (game.style: wars you declared, betrayals, missiles, nukes...)
function styleAdd(k, n) { const S = game.style || (game.style = { out: {}, hungry: 0, lost: 0 }); S[k] = (S[k] || 0) + n; }
function leaveAlliance(id, betray = false) {
  if (id === 'P' && betray) styleAdd('betray', 1);
  const al = allianceOf(id);
  if (!al) return;
  for (const m of al.members) if (m !== id) { addOp(m, id, betray ? -60 : -20); if (betray && m !== 'P') kingMem(m, id, 'betray'); }
  if (betray) for (const n of game.nations) if (!al.members.includes(n.id)) addOp(n.id, id, -15);   // word gets around
  if (al.leader === id || al.members.length <= 2) game.alliances = game.alliances.filter(a => a !== al);
  else al.members = al.members.filter(m => m !== id);
}
// someone attacked `victim`: its allies may declare war on the attacker
function callAllies(victim, attacker) {
  pactsCall(victim, attacker);                     // defence pacts, guarantees, protectorates (v90)
  const al = allianceOf(victim);
  if (!al) return;
  for (const m of al.members) {
    if (m === victim || m === attacker || atWar(m, attacker) || allied(m, attacker) || sameRulerK(m, attacker) < 1) continue;
    if (attacker === 'P' && m !== 'P' && treaty('nonagg', m)) continue;   // bound by a treaty with you
    if (m === 'P') { notify(`🛡 ${nameOf(victim)} is under attack`, `${nameOf(attacker)[0].toUpperCase() + nameOf(attacker).slice(1)} attacked your ally. Declare war on them from the diplomacy menu if you want to help.`); continue; }
    const n = game.nations[m];
    if (attacker !== 'P' && truced(n, game.nations[attacker])) continue;   // (1.83) it has just made peace with them
    if (Math.random() < (0.4 + getOp(m, victim) / 200 + (n.pers.aggression > 0.06 ? 0.2 : 0)) * (attacker === 'P' || victim === 'P' ? (attacker === 'P' ? MODE().gang : 1) : 1)) {
      setWar(m, attacker, true); addOp(m, attacker, -30);
      if (attacker === 'P') toast(`${n.full} joins its ally ${shortOf(victim)} and declares war on you!`);
      else if (victim === 'P') toast(`Your ally ${n.full} comes to your aid and declares war on ${shortOf(attacker)}.`);
    }
  }
}
// =====================================================================================================
// ---------- diplomacy, part 2: treaties, surrender terms, and asking every nation at once ----------
// game.treaties: [{ kind, n, until, amt?, next? }]. A treaty lasts its term, then lapses (it can be renewed).
// =====================================================================================================
const TREATY = {
  nonagg:   { name: 'Non-aggression treaty', T: 900, desc: 'Neither of you starts a war. Breaking it angers every nation.' },
  border:   { name: 'Border agreement', T: 900, desc: 'They stop expanding toward your land.' },
  research: { name: 'Research pact', T: 600, desc: 'You share findings: both research 10% faster (up to +30% from several pacts).' },
  open:     { name: 'Open borders', T: 900, desc: 'Your troops may pass through their land: you can strike nations beyond it.' },
  tribute:  { name: 'Tribute', T: 600, desc: 'They pay you gold every minute.' },
  truce:    { name: 'Ceasefire', T: 180, desc: 'Three minutes without fighting: a lull to mend walls and regroup. The war resumes after.' },
};
const treaty = (kind, nid) => game.treaties.find(t => t.kind === kind && t.n === nid && t.until > game.time);
const treatiesWith = nid => game.treaties.filter(t => t.n === nid && t.until > game.time);
function addTreaty(kind, n, extra = {}) {
  game.treaties = game.treaties.filter(t => !(t.kind === kind && t.n === n.id));
  game.treaties.push({ kind, n: n.id, until: game.time + TREATY[kind].T, ...extra });
  if (['nonagg', 'border', 'research', 'open', 'defense', 'guarantee'].includes(kind)) kingMem(n.id, 'P', 'word');
}
const fmtLeft = t => { const s = Math.max(0, Math.round(t.until - game.time)); return s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`; };
// a nation goes to war with you: remember how things stood, to judge later how badly it's going for them
function warBegins(n) {
  pocketAll = true;
  n.war0 = { tiles: n.tiles, people: n.people, units: n.units, lost: n.lost || 0, at: game.time,
    you: yourStrength(), them: n.units * unitStats(n.R).power, myLost: (game.style && game.style.lost) || 0, myTiles: game.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0) };   // (1.65: a triumph weighs the war)
  game.treaties = game.treaties.filter(t => !(t.n === n.id && ['nonagg', 'border', 'research', 'open'].includes(t.kind)));
}
// you broke a non-aggression treaty: they hate you for it, and everyone hears
function breakTreaty(n) {
  const t = treaty('nonagg', n.id);
  if (!t) return;
  game.treaties = game.treaties.filter(q => q !== t);
  styleAdd('betray', 1);
  addOp('P', n.id, -40); kingMem(n.id, 'P', 'betray');
  for (const m of game.nations) if (m !== n && m.alive) addOp('P', m.id, -12);
  toast(`You broke your non-aggression treaty with ${n.short}. Every nation thinks less of you.`);
}
// how a nation sizes you up: your troops' strength against theirs
const fearOf = n => yourStrength() / Math.max(1, n.units * unitStats(n.R).power);
// how badly a war is going for a nation: land and people lost, troops lost, and how outmatched it is (0 = fine, 1+ = beaten)
function warLosing(n) {
  const w = n.war0 || { tiles: n.tiles, people: n.people, units: n.units, lost: 0 };
  const land = Math.max(0, (w.tiles - n.tiles) / Math.max(1, w.tiles)), folk = Math.max(0, (w.people - n.people) / Math.max(1, w.people));
  const army = Math.max(0, (n.lost || 0) - (w.lost || 0)) / Math.max(10, n.units + (n.lost || 0)), out = Math.max(0, Math.min(2, fearOf(n) - 1));
  return land * 2.2 + folk * 1.5 + army + out * 0.4;
}
// what a nation is worth to itself: goods, land, people, troops
function nationWorth(n) {
  let v = (n.iron || 0) * PRICE.iron;
  for (const r in n.stock || {}) v += (n.stock[r] || 0) * (PRICE[r] || 1);
  for (const b of game.buildings) if (b.type === 'settlement' && aiOf[b.i] === n.id + 1) v += settlementValue(b);
  return v + n.people * 0.2 + n.units * 4;
}
// gold you add to sweeten a proposal: worth this much opinion to them
const sweet = (n, g) => Math.min(40, (g || 0) * PRICE.gold / Math.max(20, nationWorth(n) / 40));
// a nation's answer to a treaty you propose: { accept, why }
function aiTreaty(n, kind, opt = {}) {
  const op = getOp('P', n.id) + sweet(n, opt.gold), fear = fearOf(n), P = n.pers.id;
  if (!n.alive) return { accept: false, why: 'It is gone.' };
  if (kind === 'truce') {
    if (!n.hostile) return { accept: false, why: "You're not at war." };
    const sc = warLosing(n) + op / 120 + (P === 'warlord' ? -0.3 : 0) + (game.time - (n.warSince || 0) > 200 ? 0.15 : 0);
    return sc > 0.2 ? { accept: true, why: 'A ceasefire, for three minutes.' } : { accept: false, why: 'They think they can win this.' };
  }
  if (n.hostile) return { accept: false, why: 'Make peace first.' };
  if (treaty(kind, n.id)) return { accept: false, why: `You already have one (${fmtLeft(treaty(kind, n.id))} left).` };
  if (kind === 'nonagg') {
    const need = { warlord: 45, raider: 35, opportunist: 25, expander: 20, turtle: 0, scholar: 10 }[P] ?? 20;
    return op + Math.min(30, fear * 10) >= need ? { accept: true, why: 'Agreed: no war between you.' } : { accept: false, why: `They want to keep their options open (opinion ${Math.round(op)}).` };
  }
  if (kind === 'border') {
    const room = n.front ? n.front.size : 0, need = 20 + (P === 'expander' ? 25 : 0) + ((n.stuck || 0) > 2 ? 30 : 0) - (room > 200 ? 10 : 0);
    return op + Math.min(30, fear * 12) >= need ? { accept: true, why: 'They will expand elsewhere.' } : { accept: false, why: room < 60 ? 'They have nowhere else to grow.' : `They want room to grow (opinion ${Math.round(op)}).` };
  }
  if (kind === 'research') {
    const ahead = n.R.size - game.research.done.size, need = (P === 'scholar' ? 5 : 20) + Math.max(0, ahead) * 6;
    return op >= need ? { accept: true, why: 'Your scientists will work together.' } : { accept: false, why: ahead > 2 ? 'They are ahead and want something for their secrets.' : `They don't trust you enough (opinion ${Math.round(op)}, they want ${need}).` };
  }
  if (kind === 'open') {
    const need = allied('P', n.id) ? 0 : P === 'turtle' ? 55 : 35;
    return op >= need ? { accept: true, why: 'Your troops may pass.' } : { accept: false, why: `They don't want your troops on their land (opinion ${Math.round(op)}, they want ${need}).` };
  }
  if (kind === 'tribute') {
    const inc = Math.max(1, n.tiles * 0.0002 * 60), amt = opt.amt || 10;
    const sc = fear - 1.2 - amt / inc * 0.35 - (P === 'warlord' ? 0.5 : 0);
    return sc > 0 ? { accept: true, why: `They will pay ${amt} gold a minute, resentfully.` } : { accept: false, why: fear < 1.3 ? 'They are not afraid of you.' : `They won't pay that much (they make about ${Math.round(inc)} gold a minute).` };
  }
  if (kind === 'joint') {
    const foe = game.nations[opt.foe];
    if (!foe || !foe.alive) return { accept: false, why: 'Pick a nation for them to fight.' };
    if (allied(n.id, foe.id)) return { accept: false, why: `They are allied with ${foe.short}.` };
    if (atWar(n.id, foe.id)) return { accept: false, why: `They are already at war with ${foe.short}.` };
    const sc = op + (allied('P', n.id) ? 25 : 0) - getOp(n.id, foe.id) * 0.5 - (n.units < foe.units * 0.6 ? 25 : 0);
    return sc >= 35 ? { accept: true, why: `They declare war on ${foe.short}.` } : { accept: false, why: `Not for you (opinion ${Math.round(getOp('P', n.id))}); they ${getOp(n.id, foe.id) > 10 ? `like ${foe.short}` : 'are not ready for a war'}.` };
  }
  return aiTreatyMore(n, kind, opt);              // defence pacts, guarantees, embargoes (v90)
}
// a treaty agreed: put it in force (and pay any sweetener)
function signTreaty(n, kind, opt = {}) {
  const C = nearestDomain(n.lx, n.ly);
  if (opt.gold && C) { const g = Math.min(opt.gold, goldOf(C)); C.res.gold -= g; if (g >= 1) shipGoods({ side: 'P', C }, { side: n.id }, { gold: g }); }
  if (signTreatyMore(n, kind, opt)) return;        // (v90)
  if (kind === 'truce') { addTreaty('truce', n); game.raids = game.raids.filter(r => r.n !== n.id); for (const at of game.attacks) if (at.nation === n.id) at.done = true; return; }
  if (kind === 'joint') { setWar(n.id, opt.foe, true); addOp(n.id, opt.foe, -30); callAllies(opt.foe, n.id); addOp('P', n.id, 5); return; }
  if (kind === 'tribute') { addTreaty('tribute', n, { amt: opt.amt || 10, next: game.time + 60 }); addOp('P', n.id, -15); return; }
  addTreaty(kind, n);
  if (kind === 'research') researchDid('treaty');   // learning by doing (v89)
  addOp('P', n.id, kind === 'nonagg' ? 6 : 3);
}
function stepTreaties() {
  for (const t of game.treaties) {
    if (t.kind !== 'tribute' || t.until <= game.time || game.time < t.next) continue;
    const n = game.nations[t.n], C = activeCountry();
    t.next = game.time + 60;
    if (!n || !n.alive || !C) continue;
    const pay = Math.min(t.amt, n.stock.gold || 0);
    if (pay >= 1) { n.stock.gold -= pay; shipGoods({ side: n.id }, { side: 'P', C: nearestDomain(n.lx, n.ly) || C }, { gold: pay }); }
  }
  const before = game.treaties.length;
  for (const t of game.treaties) if (t.until <= game.time && !t.told) { t.told = true; const n = game.nations[t.n]; if (n && n.alive && t.kind !== 'tribute') toast(`Your ${TREATY[t.kind].name.toLowerCase()} with ${n.short} has run out.`); if (t.kind === 'truce' && n && n.hostile) toast(`The ceasefire with ${n.short} is over: the war resumes.`); }
  game.treaties = game.treaties.filter(t => t.until > game.time - 1);
  protStep();                                      // protectorates: taxes, rebellions, calls for aid (v90)
  vassalFollowStep();                              // (1.62) a vassal's wars alongside its overlord end with the overlord's
  svStep();                                        // tribute and tributaries, vassals asking to be protectorates, concealed land (v93)
  return before;
}
// research pacts: how much faster you research
const pactBoost = () => 1 + Math.min(0.3, 0.1 * game.treaties.filter(t => t.kind === 'research' && t.until > game.time).length) + studyBoost();   // (1.82: and a joint study, or the council's year of science)
// a border agreement: is this tile toward your land (within 12 tiles of it)?
function nearYourLand(i, R = 12) {
  const x0 = i % W, y0 = (i / W) | 0;
  for (let dy = -R; dy <= R; dy += 3) for (let dx = -R; dx <= R; dx += 3) { const x = x0 + dx, y = y0 + dy; if (inb(x, y) && owner[idx(x, y)]) return true; }
  return false;
}
// ---------- surrender ----------
// terms: { res: {r: n}, people, soldiers, vehicles, towns: [tiles], total }
function termsValue(n, T) {
  if (T.total) return nationWorth(n);
  let v = 0;
  for (const r in T.res || {}) v += (T.res[r] || 0) * (PRICE[r] || 1);
  for (const t of T.towns || []) { const b = buildingAt(t); if (b) v += settlementValue(b) * 1.3; }
  if (T.land) { const st = svStrip(n.id, 'P', T.land); v += st.tiles.length * 3; for (const b of st.towns) if (!(T.towns || []).includes(b.i)) v += settlementValue(b) * 1.3; }   // a strip of their border (v93)
  return v + (T.people || 0) * 0.3 + (T.soldiers || 0) * 5 + (T.vehicles || 0) * 30 + svSubValue(n.id, T);
}
function aiSurrender(n, T) {
  if (!n.hostile) return { accept: false, why: "You're not at war with them." };
  for (const r in T.res || {}) if ((T.res[r] || 0) > (r === 'iron' ? n.iron || 0 : (n.stock || {})[r] || 0)) return { accept: false, why: `They don't have ${T.res[r]} ${r}.` };
  if ((T.people || 0) > n.people * 0.5) return { accept: false, why: 'They will not hand over more than half their people.' };
  if ((T.soldiers || 0) > n.units) return { accept: false, why: `They only have ${Math.floor(n.units)} troops.` };
  const losing = warLosing(n), sev = T.total ? 1.15 : termsValue(n, T) / Math.max(50, nationWorth(n));
  const pride = { warlord: 0.35, raider: 0.15, turtle: 0.1, opportunist: -0.05, scholar: -0.1, expander: 0 }[n.pers.id] || 0;
  const need = sev * 1.5 + 0.15 + pride;
  if (losing >= need) return { accept: true, why: T.total ? `${n.full} surrenders completely.` : 'They accept your terms.' };
  if (losing < 0.15) return { accept: false, why: "They don't think they're losing. Take land, beat their troops, and ask again." };
  const could = Math.max(0, (losing - 0.15 - pride) / 1.5);
  return { accept: false, why: `Too harsh for how the war is going. They might accept terms about ${Math.max(5, Math.round(could / Math.max(0.01, sev) * 100))}% as heavy.` };
}
function doSurrender(n, T) {
  const C = nearestDomain(n.lx, n.ly);
  setWar('P', n.id, false); n.lost = 0; addOp('P', n.id, -10);
  if (T.total) {                                   // everything: their land, towns, troops and goods are yours
    const goods = { ...n.stock, iron: n.iron || 0 };
    for (const r in goods) if (!(goods[r] >= 1)) delete goods[r];
    const troops = Math.floor(n.units);
    quietClaim++;                                  // handed over, not taken: no new war
    try { for (let i = 0; i < N; i++) if (aiOf[i] === n.id + 1) { const D = nearestDomain(i % W, (i / W) | 0); claim(i, (D || C).id, true); } } finally { quietClaim--; }
    if (boxSum(goods)) storeIn(C, goods);
    const g = garrisons().sort((p, q) => tileDist(p.i, n.lx, n.ly) - tileDist(q.i, n.lx, n.ly))[0];
    if (g) g.units = (g.units || 0) + troops;
    n.units = 0; n.stock = resBox(); n.iron = 0;
    game.bldDirty = true; game.landDirty = true; recomputeNetwork();
    notify(`🏳 ${n.full} has surrendered`, `Its land, towns, ${troops} troops and its stores are yours.`);
    return;
  }
  const goods = {};
  for (const r in T.res || {}) { const k = T.res[r] || 0; if (k < 1) continue; if (r === 'iron') n.iron -= k; else n.stock[r] -= k; goods[r] = k; }
  if (boxSum(goods)) shipGoods({ side: n.id }, { side: 'P', C }, goods);
  if (T.people) { n.people -= T.people; C.people += T.people; }
  if (T.soldiers) { n.units -= T.soldiers; const g = garrisons().sort((p, q) => tileDist(p.i, n.lx, n.ly) - tileDist(q.i, n.lx, n.ly))[0]; if (g) g.units = (g.units || 0) + T.soldiers; }
  if (T.vehicles) { const S = nearestSettlement(C, n.lx, n.ly) || byType('settlement').find(b => b.type === 'settlement' && countryAt(b.i) === C); if (S) for (let k = 0; k < T.vehicles; k++) addCar(C, S); }
  for (const t of T.towns || []) if (aiOf[t] === n.id + 1) handOver(t, 'P', C);
  if (T.land) { const st = svStrip(n.id, 'P', T.land); quietClaim++; try { for (const i of st.tiles) if (aiOf[i] === n.id + 1) { const D = nearestDomain(i % W + 0.5, ((i / W) | 0) + 0.5) || C; claim(i, D.id, true); } } finally { quietClaim--; } }   // a strip of their border (v93)
  game.bldDirty = true; game.landDirty = true;
  if (T.sub) svSubStart(n.id, 'P', T);             // tribute, a tributary, or a vassal state (v93)
  notify(`🏳 ${n.full} accepts your terms`, `The war is over: ${svSummary(T)}.${T.sub === 'vassal' ? ' It is your vassal state now.' : ''}`);
}
// the terms you set, in a dialog (v93: the shared terms window in js/37-surrender.js)
function surrenderDialog(list) { svOpen(list, 'demand'); }
// ---------- asking every nation at once ----------
const knownNations = () => game.nations.filter(n => n.alive && n.tiles && !n.dumb && isKnown(n));   // (1.58: not the dumb nations: there's no talking to them)   // (v94: only the nations you have discovered)
// put to every nation at once: envoys go out to all of them, and their answers come back together as a notification
function askAll(kind, opt = {}) {
  const label = { peace: 'Asking every nation at war with you for peace', truce: 'Proposing a ceasefire to every nation at war with you', trade: 'Offering the same trade to every nation', joint: 'Asking every nation to join your war' }[kind] || `Proposing to every nation: ${(TREATY[kind] || { name: kind }).name.toLowerCase()}`;
  if ((game.envoys || []).some(e => e.all && e.label === label)) { dipResult([[null, { accept: false, why: 'Your envoys are already out about this: wait for the answers.' }]]); return; }
  const draft = JSON.parse(JSON.stringify(dipDraft));
  (game.envoys || (game.envoys = [])).push({ all: true, n: -1, label, at: game.time + 5, decide: () => askAllNow(kind, opt, draft) });
  notify('✉ Envoys sent to every nation', `${label}. Their answers come back in a few seconds.`);
  dipResult([[null, { accept: true, why: 'Envoys sent: the answers will come as a notification.' }]]);
}
function askAllNow(kind, opt, draft) {
  const out = [];
  for (const n of knownNations()) {
    if (kind === 'peace') { if (n.hostile) out.push([n, aiPeace(n)]); continue; }
    if (kind === 'truce' && !n.hostile) continue;
    if (kind === 'joint' && (n.id === opt.foe || n.hostile)) continue;
    if (kind !== 'truce' && kind !== 'trade' && n.hostile) continue;
    if (kind === 'trade') {
      const C = nearestDomain(n.lx, n.ly), offer = JSON.parse(JSON.stringify(draft));
      offer.give.towns = []; offer.ask.towns = [];
      let short = null;
      for (const r in offer.give.res) if (offer.give.res[r] > C.res[r]) short = `${C.short} is out of ${r}`;
      const r = short ? { accept: false, why: short } : !offerValue(offer.ask) ? { accept: true, why: 'Gift accepted.' } : aiConsider(n, offer);
      if (r.accept) doTrade(n, offer);
      out.push([n, r]); continue;
    }
    const r = aiTreaty(n, kind, opt);
    if (r.accept) signTreaty(n, kind, opt);
    out.push([n, r]);
  }
  return out;
}
function dipResult(rows) {
  dipMsg = rows.map(([n, r]) => `<div class="${r.accept ? 'g' : 'r'}">${r.accept ? '✓' : '✕'} ${n ? `<b>${n.short}</b>: ` : ''}${r.why}</div>`).join('');
  if (dipOf === -2) renderDiplomacyAll(); else if (dipOf >= 0) renderDiplomacy();
}
function openDiplomacyAll() {
  if (dipOf !== -2) { dipDraft = { give: { res: {}, towns: [] }, ask: { res: {}, towns: [] } }; dipMsg = ''; }
  dipOf = -2;
  toggleCmdMenu(false, true); toggleBuildMenu(false); showBuildingCard(null);
  renderDiplomacyAll();
  $('diplo').classList.add('show'); document.body.classList.add('dip-open');
}
function renderDiplomacyAll() {
  const list = knownNations(), war = list.filter(n => n.hostile), C = activeCountry();
  const resList = RESOURCES.filter(resKnown);
  const resRow = (side, r) => `<div class="dp-res"><span class="ri">${SVG[RES_ICON[r]]}</span><input type="number" min="0" step="10" data-side="${side}" data-r="${r}" value="${dipDraft[side].res[r] || ''}" placeholder="0"></div>`;
  const rows = list.map(n => { const ts = treatiesWith(n.id).map(t => TREATY[t.kind].name.split(' ')[0]).join(', '); return `<div class="dp-nrow"><span class="dp-flag" style="background:${n.hex}"></span><b>${n.short}</b>
    <span class="d">${opWord(getOp('P', n.id))}</span>${n.hostile ? ' <span class="r">at war</span>' : allied('P', n.id) ? ' <span class="g">ally</span>' : ''}${ts ? ` <span class="g">· ${ts}</span>` : ''}<button data-open="${n.id}">Open</button></div>`; }).join('');
  $('diplo').innerHTML = `
    <div class="dp-head"><span class="dp-flag" style="background:linear-gradient(90deg,#c44,#4a4,#46c)"></span><div style="flex:1"><div class="dp-name">Every nation</div>
      <div class="dp-sub">Ask all ${list.length} nations at once: each one answers for itself.</div></div><button class="x" id="dp-close">✕</button></div>
    <div class="dp-list">${rows}</div>
    <div class="lbl" style="margin-top:8px">PROPOSE TO ALL · GOLD TO SWEETEN EACH: <input type="number" min="0" step="5" id="dp-sweet" class="dp-small" value="${game.dipSweet || ''}" placeholder="0"></div>
    <div class="dp-row wrap">
      <button class="go" data-all="nonagg">Non-aggression</button><button class="go" data-all="border">Don't expand toward me</button>
      <button class="go" data-all="research">Research pact</button><button class="go" data-all="open">Open borders</button>
      <button data-all="tribute">Demand tribute <input type="number" min="1" step="5" id="dp-trib" class="dp-small" value="${game.dipTrib || 10}"> gold/min</button>
    </div>
    ${war.length ? `<div class="lbl">AT WAR WITH ${war.length}</div><div class="dp-row wrap"><button class="go" data-all="peace">🕊 Ask all for peace</button><button data-all="truce">Ceasefire</button><button class="danger" data-all="surrender">⚔ Demand surrender…</button><button data-all="svoffer">🏳 Offer surrender…</button></div>` : ''}
    ${war.length ? `<div class="dp-row wrap"><span class="d" style="font-size:12px">Ask all to join your war on</span>${war.map(m => `<button data-joint="${m.id}">${m.short}</button>`).join('')}</div>` : ''}
    <div class="dp-row"><button class="send" data-all="trade">💰 Trade with everyone…</button></div>
    <div class="dp-result">${dipMsg}</div>`;
  $('dp-close').onclick = closeDiplomacy;
  // (a button from a panel that has since been redrawn may still be tapped: read the boxes as they are now, or the last values)
  const opt = () => ({ gold: Math.max(0, Math.floor(+($('dp-sweet') ? $('dp-sweet').value : game.dipSweet) || 0)), amt: Math.max(1, Math.floor(+($('dp-trib') ? $('dp-trib').value : game.dipTrib) || 10)) });
  $('dp-sweet').oninput = () => { game.dipSweet = +($('dp-sweet') || {}).value || 0; };
  $('dp-trib').oninput = () => { game.dipTrib = +($('dp-trib') || {}).value || 10; };
  $('dp-trib').onclick = e => e.stopPropagation();
  $('diplo').querySelectorAll('input[data-r]').forEach(el => el.oninput = () => { dipDraft[el.dataset.side].res[el.dataset.r] = Math.max(0, Math.floor(+el.value || 0)); });
  $('diplo').querySelectorAll('button[data-open]').forEach(el => el.onclick = () => { const n = game.nations[+el.dataset.open]; dipOf = -1; openDiplomacy(n); });
  $('diplo').querySelectorAll('button[data-joint]').forEach(el => el.onclick = () => askAll('joint', { ...opt(), foe: +el.dataset.joint }));
  $('diplo').querySelectorAll('button[data-all]').forEach(el => el.onclick = e => {
    if (e.target.tagName === 'INPUT') return;
    const k = el.dataset.all;
    if (k === 'surrender') return surrenderDialog(war);
    if (k === 'svoffer') return svOpen(war, 'offer');   // (v93)
    if (k === 'trade') { closeDiplomacy(); return showTrade(-1); }
    askAll(k, opt());
  });
}
// ---------- what a nation needs (it asks only for these, and seldom) ----------
function aiNeeds(n) {
  const S = n.stock || {}, scap = 200 + n.tiles * 0.5, out = [];
  const want = (r, target) => { const have = r === 'iron' ? n.iron || 0 : S[r] || 0; if (have < target) out.push([r, target - have]); };
  want('iron', (n.ironCap || CFG.storage.iron.base) * 0.45);
  if (n.people < n.cap * 0.9) want('wheat', scap * 0.35);
  want('stone', scap * 0.25); want('wood', scap * 0.25);
  if (n.R.has('petroleum')) want('oil', scap * 0.2);
  if (n.R.has('fission')) want('uranium', 20);
  want('gold', scap * 0.15);
  return out.sort((p, q) => q[1] * (PRICE[q[0]] || 1) - p[1] * (PRICE[p[0]] || 1));
}
// ---------- the diplomacy panel: click a nation ----------
let dipOf = -1, dipDraft = null, dipMsg = '';
function opWord(op) { return op >= 60 ? 'Friendly' : op >= 25 ? 'Cordial' : op > -25 ? 'Neutral' : op > -60 ? 'Wary' : 'Hostile'; }
// (1.58) a dumb nation can't be talked to: a short card instead of the diplomacy panel
function dumbCard(n, tx = null, ty = null) {
  const war = n.hostile ? `<span class="r">At war with you</span> (it will lose interest by itself).` : 'Not at war with you, for now.';
  const at = tx != null ? [tx, ty] : [Math.floor(n.lx), Math.floor(n.ly)];
  showModal(`<div class="md-title">${n.full}</div><div class="md-body">A <b>dumb nation</b>: it doesn't talk, trade or make deals. It only builds up its land and fights.
    <div style="margin-top:8px">About <b>${fmtNum(n.tiles)}</b> tiles · <b>${fmtNum(Math.floor(n.units))}</b> ${unitStats(n.R).type.name} · ${war}</div></div>`,
    [{ label: 'Attack', cls: 'danger', act: () => askAttack(n, at[0], at[1]) }, { label: 'Close', act: () => {} }]);
}
function openDiplomacy(n, tx = null, ty = null) {
  if (objStep() < 4) { toast('Diplomacy opens with your goals: see the box at the top left'); return; }   // (2026-12-17) the first goals
  if (n && n.dumb) return dumbCard(n, tx, ty);
  if (!labUiOK('diplo') && !(n && n.hostile && labCmdOK('attack'))) return labNo('Diplomacy');   // the test lab (v96)
  engage(n);
  if (!n || !n.alive) return closeDiplomacy();
  if (dipOf !== n.id) { dipDraft = { give: { res: {}, towns: [] }, ask: { res: {}, towns: [] } }; dipMsg = ''; dipTab = 'talk'; }
  dipOf = n.id;
  game.dipTarget = tx != null ? [tx, ty] : game.dipTarget;
  toggleCmdMenu(false, true); toggleBuildMenu(false); showBuildingCard(null);
  renderDiplomacy();
  $('diplo').classList.add('show'); document.body.classList.add('dip-open');
}
// ---------- 1.55 (owner): the panel's tabs, how likely a yes is, why they feel as they do, ending a treaty ----------
let dipTab = 'talk';
// how likely they are to say yes: the same weighing the nation uses, rounded to a word (null: no guess for that one)
function dipOdds(n, k) {
  if (!n || !n.alive || n.human) return null;
  if (k === 'ally') {                              // (aiAlly's test, without its side effects)
    if (n.hostile) return 'unlikely';
    const op = getOp('P', n.id), need = n.pers.id === 'warlord' ? 55 : n.pers.id === 'turtle' ? 25 : 35;
    const common = game.nations.some(m => m !== n && m.hostile && atWar(n.id, m.id)) ? 20 : 0, d = op + common - need;
    return d >= 0 ? 'likely' : d > -12 ? 'maybe' : 'unlikely';
  }
  if (k === 'peace') { const s = aiPeaceScore(n); return s > 0.15 ? 'likely' : s > -0.1 ? 'maybe' : 'unlikely'; }
  if (k.startsWith('t:') || k === 'truce') {
    const kind = k === 'truce' ? 'truce' : k.slice(2);
    if (!TREATY[kind] && kind !== 'truce') return null;
    try { const r = aiTreaty(n, kind, { gold: Math.max(0, Math.floor(game.dipSweet || 0)), amt: Math.max(1, Math.floor(game.dipTrib || 10)) }); return r.accept ? 'likely' : 'unlikely'; } catch (e) { return null; }
  }
  return null;
}
// why they feel as they do: the facts their opinion drifts toward (opTarget's parts) and, when it is still far from them,
// what has happened lately (gifts, wars, insults...), biggest first
function opReasons(n) {
  const L = opParts('P', n.id).filter(([, v]) => Math.abs(v) >= 1);
  const lately = getOp('P', n.id) - opTarget('P', n.id);
  if (Math.abs(lately) >= 5) L.push([lately > 0 ? 'recent goodwill, fading' : 'recent grudges, fading', lately]);
  return L.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
}
// ending a treaty of yours early (the ✕ on its label): they think less of you; a non-aggression treaty broken counts as
// breaking it (every nation hears). (AI's number: −10 with them for the others.)
const TREATY_ENDABLE = ['nonagg', 'border', 'research', 'open', 'defense', 'guarantee', 'embargo'];
function askEndTreaty(n, kind) {
  const nonagg = kind === 'nonagg';
  showModal(`<div class="md-title">End the ${TREATY[kind].name.toLowerCase()} with ${n.short}?</div><div class="md-body">${nonagg ? '<b class="r">Breaking a non-aggression treaty angers them badly, and every nation hears of it.</b>' : `${n.short} will think a little less of you.`}</div>`,
    [{ label: 'End it', cls: 'danger', act: () => endTreaty(n.id, kind) }, { label: 'Keep it', act: () => {} }]);
}
function endTreaty(nid, kind) {
  const n = game.nations[nid], t = n && treaty(kind, nid);
  if (!t || t.theirs || !TREATY_ENDABLE.includes(kind)) return;
  if (kind === 'nonagg') breakTreaty(n);
  else { game.treaties = game.treaties.filter(q => q !== t); addOp('P', nid, -10); toast(`The ${TREATY[kind].name.toLowerCase()} with ${n.short} is over.`); }
  if (dipOf === nid) renderDiplomacy();
}
// the Make peace window: plain peace, a ceasefire, reparations either way, or surrender, each with its chances
function peaceWindow(n) {
  const c = k => { const o = dipOdds(n, k); return o ? ` · ${o}` : ''; };
  const g = Math.max(0, Math.floor(game.dipPeaceGold || 100)), C = nearestDomain(n.lx, n.ly);
  showModal(`<div class="md-title">🕊 Make peace with ${n.short}</div><div class="md-body">How it's going for them: ${(() => { const L = warLosing(n); return L < 0.15 ? 'they think they are winning' : L < 0.5 ? 'they are feeling it' : L < 1 ? 'badly' : 'they are beaten'; })()}.<br>
    <span class="d">To pay them: </span><input id="pw-gold" type="number" min="10" step="10" value="${g}" class="dp-small"> <span class="d">gold (${C.short} has ${fmtNum(goldOf(C))})</span></div>`,
    [{ label: `Plain peace${c('peace')}`, cls: 'go', act: () => dipAction(n, 'peace') },
     { label: `Ceasefire, 3 minutes${c('truce')}`, act: () => dipAction(n, 'truce') },
     { label: 'They pay you…', act: () => dipAction(n, 'repask') },
     { label: `You pay them${(() => { const v = Math.floor(+(($('pw-gold') || {}).value) || g); return ` · ${dipOddsPay(n, v)}`; })()}`, act: () => { const v = Math.max(10, Math.floor(+(($('pw-gold') || {}).value) || 0)); game.dipPeaceGold = v; dipAction(n, 'peacepay:' + v); } },
     { label: 'Offer your surrender…', act: () => dipAction(n, 'svoffer') },
     { label: 'Cancel', act: () => {} }]);
}
// peace bought with gold (1.55): each 100 gold makes them a little readier, up to a point; paid only if they agree
// (AI's numbers: +0.1 per 100 gold, at most +0.5)
const PEACE_PAY = { per100: 0.1, max: 0.5 };
const peacePayK = g => Math.min(PEACE_PAY.max, (g / 100) * PEACE_PAY.per100);
function dipOddsPay(n, g) { const s = aiPeaceScore(n) + peacePayK(g); return s > 0.15 ? 'likely' : s > -0.1 ? 'maybe' : 'unlikely'; }
// the Treaties window: the four treaties, each with its chances, and gold to sweeten it
function treatiesWindow(n) {
  const kinds = ['nonagg', 'border', 'research', 'open'];
  showModal(`<div class="md-title">📜 Treaties with ${n.short}</div><div class="md-body">${kinds.map(k => `<div style="margin:3px 0"><b>${TREATY[k].name}</b>: <span class="d">${TREATY[k].desc}</span></div>`).join('')}
    <div style="margin-top:8px">Gold to sweeten it: <input id="tw-gold" type="number" min="0" step="5" class="dp-small" value="${game.dipSweet || ''}" placeholder="0"></div></div>`,
    [...kinds.map(k => treaty(k, n.id) ? { label: `${TREATY[k].name}: already agreed`, off: true, act: () => {} } : { label: `${k === 'border' ? "Don't expand toward me" : TREATY[k].name}${(o => o ? ' · ' + o : '')(dipOdds(n, 't:' + k))}`, act: () => { game.dipSweet = Math.max(0, Math.floor(+(($('tw-gold') || {}).value) || 0)); dipAction(n, 't:' + k); } }),
     { label: 'Cancel', act: () => {} }]);
}
function closeDiplomacy() { dipOf = -1; $('diplo').classList.remove('show'); document.body.classList.remove('dip-open'); }
function renderDiplomacy() {
  const n = game.nations[dipOf];
  if (!n) return;
  const op = getOp('P', n.id), al = allianceOf(n.id), mine = allianceOf('P'), us = unitStats(n.R);
  const st = n.hostile ? '<span class="r">⚔ AT WAR WITH YOU</span>' : allied('P', n.id) ? `<span class="g">🤝 Your ally (${al.name})</span>` : '<span class="d">At peace</span>';
  const [tx, ty] = game.dipTarget || [Math.floor(n.lx), Math.floor(n.ly)];
  const plan = strikePlan(n, tx, ty);
  const wars = game.nations.filter(m => m !== n && m.alive && atWar(n.id, m.id)).map(m => m.short);
  const C = nearestDomain(n.lx, n.ly);
  const resRow = (side, r) => {
    const have = side === 'give' ? Math.floor(Math.max(0, C.res[r])) : Math.floor(r === 'iron' ? n.iron || 0 : (n.stock || {})[r] || 0);
    return `<div class="dp-res"><span class="ri">${SVG[RES_ICON[r]]}</span><input type="number" min="0" step="10" data-side="${side}" data-r="${r}" value="${dipDraft[side].res[r] || ''}" placeholder="0"><span class="have">${side === 'give' ? 'you have' : 'they have'} ${fmtNum(have)}</span></div>`;
  };
  const towns = (side) => {
    const list = byType('settlement').filter(b => b.type === 'settlement' && !underway(b) && (side === 'give' ? owner[b.i] : aiOf[b.i] === n.id + 1))
      .sort((p, q) => (side === 'give' ? tileDist(p.i, n.lx, n.ly) - tileDist(q.i, n.lx, n.ly) : tileDist(p.i, C.lx, C.ly) - tileDist(q.i, C.lx, C.ly))).slice(0, 4);
    return list.map(b => `<label class="dp-town"><input type="checkbox" data-side="${side}" data-town="${b.i}" ${dipDraft[side].towns.includes(b.i) ? 'checked' : ''}>
      ${CFG.settlement.levels[settlementLevel(b)].name} · ${settlementLand(b).length} tiles</label>`).join('') || '<div class="d" style="font-size:11px">none near</div>';
  };
  // 1.55 (owner, "love it"): three tabs (Talk · Deals · Pressure), only what fits right now; what's agreed on top (✕ ends
  // it), why they feel as they do, and how likely each proposal is
  const tab = n.hostile ? 'talk' : dipTab, mine2 = allianceOf('P');
  const chip = k => { const o = dipOdds(n, k); return o ? `<span class="odds ${o}">${o}</span>` : ''; };
  const why = opReasons(n).slice(0, 3).map(([w, v]) => `<b>${w}</b> (${v > 0 ? '+' : '−'}${Math.abs(Math.round(v))})`).join(' · ');
  const agreed = treatiesWith(n.id).map(t => `<span class="tchip${t.theirs ? '' : ' mine'}" title="${TREATY[t.kind].desc}">✓ ${TREATY[t.kind].name}${t.kind === 'tribute' ? ` (${t.amt} gold/min)` : t.kind === 'embargo' && t.foe != null ? ` on ${shortOf(t.foe)}` : ''} <span class="d">${fmtLeft(t)}</span>${!t.theirs && TREATY_ENDABLE.includes(t.kind) ? ` <button class="tx" data-end="${t.kind}" title="End it early" aria-label="End it early">✕</button>` : ''}</span>`).join('');
  const allyBtn = allied('P', n.id) ? (mine2 && mine2.leader === 'P' ? '<button data-dp="kick">Remove from alliance</button>' : '')
    : mine2 ? `<button class="go" data-dp="invite">Invite to ${mine2.name}${chip('ally')}</button>` : al ? `<button class="go" data-dp="join">Ask to join ${al.name}${chip('ally')}</button>` : `<button class="go" data-dp="ally">🤝 Propose an alliance${chip('ally')}</button>`;
  const joint = !n.hostile && game.nations.some(m => m !== n && m.alive && m.hostile) ? `<div class="dp-row wrap"><span class="d" style="font-size:12px">Ask them to join your war on</span>${game.nations.filter(m => m !== n && m.alive && m.hostile).map(m => `<button data-joint="${m.id}">${m.short}</button>`).join('')}</div>` : '';
  const foes = game.nations.filter(m => m.alive && m.id !== n.id && m.tiles);
  const panes = n.hostile ? {
    talk: `<div class="dp-row wrap"><button class="go" data-dp="peacewin">🕊 Make peace…<small>plain peace · ceasefire · they pay · you pay · surrender</small></button></div>
      <div class="dp-row wrap"><button class="danger" data-dp="surrender">⚔ Demand surrender…</button>${plan ? `<button class="danger" data-dp="attack">⚔ Attack${allied('P', n.id) ? ' (betrayal)' : ''}</button>` : ''}</div>
      <div class="d" style="font-size:11px">How it's going for them: ${(() => { const L = warLosing(n); return L < 0.15 ? 'they think they are winning' : L < 0.5 ? 'they are feeling it' : L < 1 ? 'badly' : 'they are beaten'; })()}.</div>` } : {
    // (1.59, owner: simpler) Talk: friendship and trade; Deals: every agreement, the four treaties straight on the tab (no
    // window); Pressure: one Demand (tribute inside it), embargo, denounce, protectorate, and war
    talk: `<div class="dp-row wrap">${allyBtn}<button class="send" data-dp="trade">💰 Trade…</button></div>`,
    deals: `<div class="dp-row wrap">${['nonagg', 'border', 'research', 'open'].filter(k => !treaty(k, n.id)).map(k => `<button data-dp="t:${k}" title="${TREATY[k].desc}">${{ nonagg: '🤝', border: '🚧', research: '🔬', open: '🚪' }[k]} ${k === 'border' ? "Don't expand toward me" : TREATY[k].name}${chip('t:' + k)}</button>`).join('')}
      <button data-dp="t:defense" title="${TREATY.defense.desc}">🛡 Defence pact${chip('t:defense')}</button><button data-dp="t:guarantee" title="${TREATY.guarantee.desc}">🎖 Guarantee their independence${chip('t:guarantee')}</button>
      <button data-dp="techask" title="Swap a technology with them, or give one">🔬 Exchange technology…</button><button data-dp="giftask" title="Send them gold: they like you more">🎁 Send a gift…</button>
      <button data-dp="study" title="Your scholars and theirs work on one thing: research goes 25% faster for both for 5 minutes. ${STUDY.gold} gold" ${studyWhy(n) ? 'disabled' : ''}>📚 Joint study<small>${studyWhy(n) || `${STUDY.gold} gold · both research 25% faster, 5 min`}</small></button></div>
      <div class="dp-row"><span class="d" style="font-size:12px">Gold to sweeten a treaty</span><input type="number" min="0" step="5" id="dp-sweet1" class="dp-small" value="${game.dipSweet || ''}" placeholder="0"></div>`,
    pressure: `<div class="dp-row wrap"><button data-dp="demandask" title="Demand something of them, or a tribute: they give way if they fear you">⚖ Demand…</button>
      ${foes.length ? '<button data-dp="pick:embargo" title="They stop trading with a nation you name">🚫 Embargo…</button>' : ''}<button data-dp="denounce" title="Speak against them before every nation: how much it hurts them depends on how well liked you are">📢 Denounce them</button>
      <button data-dp="protask" title="Protectorates: protect them, ask for their protection, release or break free">📜 Protectorate…</button></div>
      <div class="dp-row wrap"><button class="danger" data-dp="war">Declare war</button></div>${joint}` };
  const count = k => (panes[k] || '').split('data-dp=').length - 1;
  $('diplo').innerHTML = `
    <div class="dp-head"><span class="dp-flag" style="background:${n.hex}"></span><div style="flex:1"><div class="dp-name">${n.full}</div>
      <div class="dp-sub">${n.pers.name} · ${fmtNum(n.people)} people · ${fmtNum(n.units)} ${us.type.name} · ${n.R.size} techs${al ? ` · in ${al.name}` : ''}</div></div>
      <button class="x" id="dp-close">✕</button></div>
    <div class="dp-status">${st}${wars.length ? ` <span class="d">· at war with ${wars.join(', ')}</span>` : ''}</div>
    ${kingHtml(n)}
    ${dipMsg ? `<div class="dp-result top">${dipMsg}</div>` : ''}
    ${(game.envoys || []).filter(e => e.n === n.id).map(e => `<div class="dp-result top envoy-prog"><b>${e.label}</b><br><span class="a" data-et="${e.n}:${e.t0}">${e.leg != null ? courierText(e) : '✉ Waiting for their answer'}</span></div>`).join('')}
    <div class="lbl">THEY THINK YOU'RE ${opWord(op).toUpperCase()} (${Math.round(op)})</div>
    <div class="op-bar"><i style="left:${(op + 100) / 2}%"></i></div>
    ${why ? `<div class="dp-why">Why: ${why}</div>` : ''}
    ${agreed ? `<div class="dp-chips agreed">${agreed}</div>` : ''}
    ${(n.replies || []).length ? `<div class="lbl">THEIR RECENT ANSWERS</div><div class="dp-replies">${n.replies.map(x => `<div><span class="${x.ok === 'yes' ? 'g' : x.ok === 'no' ? 'r' : 'a'}">${x.ok === 'yes' ? '✓' : x.ok === 'no' ? '✕' : '↔'}</span> ${x.label}: ${x.why} <span class="d">→ ${x.then}</span></div>`).join('')}</div>` : ''}
    ${dipMoreHtml(n, 'info')}
    ${n.hostile ? '' : `<div class="dp-tabs" role="tablist">${['talk', 'deals', ...(revealed('war') ? ['pressure'] : [])].map(k => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}" role="tab">${{ talk: 'Talk', deals: 'Deals', pressure: 'Pressure' }[k]}${k !== 'talk' ? ` <em>${count(k)}</em>` : ''}</button>`).join('')}</div>`}
    <div class="dp-pane">${(tab !== 'pressure' || revealed('war')) && panes[tab] || panes.talk}</div>`;
  $('diplo').querySelectorAll('button[data-tab]').forEach(el => el.onclick = () => { dipTab = el.dataset.tab; renderDiplomacy(); });
  $('diplo').querySelectorAll('button[data-end]').forEach(el => el.onclick = e => { e.stopPropagation(); askEndTreaty(n, el.dataset.end); });
  $('dp-close').onclick = closeDiplomacy;
  if ($('dp-sweet1')) { $('dp-sweet1').oninput = () => { game.dipSweet = Math.max(0, +$('dp-sweet1').value || 0); }; $('dp-sweet1').onchange = () => renderDiplomacy(); }
  if ($('dp-trib1')) { $('dp-trib1').oninput = () => { game.dipTrib = Math.max(1, +$('dp-trib1').value || 10); }; $('dp-trib1').onclick = e => e.stopPropagation(); }
  $('diplo').querySelectorAll('button[data-joint]').forEach(el => el.onclick = () => dipAction(n, 'joint:' + el.dataset.joint, tx, ty));
  $('diplo').querySelectorAll('input[data-r]').forEach(el => el.oninput = () => { dipDraft[el.dataset.side].res[el.dataset.r] = Math.max(0, Math.floor(+el.value || 0)); });
  $('diplo').querySelectorAll('input[data-town]').forEach(el => el.onchange = () => {
    const L = dipDraft[el.dataset.side].towns, t = +el.dataset.town;
    if (el.checked) L.push(t); else L.splice(L.indexOf(t), 1);
  });
  $('diplo').querySelectorAll('button[data-dp]').forEach(el => el.onclick = e => { if (e.target.tagName !== 'INPUT') dipAction(n, el.dataset.dp, tx, ty); });
}
function dipAction(n, act, tx, ty) {
  const say2 = (r) => { dipMsg = `<span class="${r.accept ? 'g' : 'r'}">${r.accept ? '✓' : '✕'} ${r.why}</span>`; renderDiplomacy(); };
  if (fooled(n.id)) svContact(n);                  // a nation that thinks your realm fell: any dealings give you away (v93)
  if ((act === 'attack' || act === 'war') && protOf(n.id) && protOf(n.id).r === 'P') protEnd(protOf(n.id), `You turned on your own protectorate ${n.full}: it is no longer yours.`);   // (v90)
  if ((act === 'attack' || act === 'war') && protObey('war', null, () => dipAction(n, act, tx, ty))) return;
  if ((act === 'attack' || act === 'war') && keptAway(n.id)) { addOp('P', n.id, -20); game.peaceWith[n.id] = 0; toast(`You broke your promise to keep away from ${n.short}.`); }
  if (['ally', 'invite', 'join'].includes(act) && protObey('ally', null, () => dipAction(n, act, tx, ty))) return;
  if (act === 'trade' && protObey('trade', n.id, () => dipAction(n, act, tx, ty))) return;
  if (act === 'trade' && tradeOffWith(n.id)) { const T = tradeOffWith(n.id); addOp('P', T.by, -15); game.noTradeP[n.id] = null; toast(`You promised ${shortOf(T.by)} not to trade with ${n.short}: they won't forget it.`); }
  if (act === 'study') return say2(studyStart(n));  // (1.82) a joint study
  if (act === 'attack') { closeDiplomacy(); return guardedAttack(n, tx, ty); }
  if (act === 'expand') { closeDiplomacy(); startPush(tx, ty); return toast(`Your border will stop at ${n.short}'s.`); }
  if (act === 'war') {
    return showModal(`<div class="md-title">Declare war on ${n.full}?</div><div class="md-body">${allied('P', n.id) ? '<b class="r">They are your ally: this betrays the alliance, and every member will remember it.</b><br>' : ''}Their allies may join in. Your cannons and their missile silos open fire.</div>`,
      [{ label: 'Declare war', cls: 'danger', act: () => { styleAdd('wars', 1); if (allied('P', n.id)) leaveAlliance('P', true); provoke(n); n.warSince = game.time; renderDiplomacy(); } }, { label: 'Cancel', act: () => {} }]);
  }
  if (rivals() && n.human) {                        // the other human decides for themselves
    if (act === 'peace') { rivOffer('peace', null, n.id); return say2({ accept: true, why: 'Offer sent: they decide.' }); }
    if (act === 'trade') { closeDiplomacy(); return showTrade(n.id); }
    if (act === 'trade-old') {
      const C = nearestDomain(n.lx, n.ly), give = { ...dipDraft.give.res }, ask = { ...dipDraft.ask.res };
      for (const r in give) if (give[r] > (C.res[r] || 0)) return say2({ accept: false, why: `${C.short} only has ${fmtNum(C.res[r])} ${r}.` });
      if (!boxSum(give) && !boxSum(ask)) return say2({ accept: false, why: 'Put something in the offer first.' });
      rivOffer('trade', { give, ask }, n.id); dipDraft = { give: { res: {}, towns: [] }, ask: { res: {}, towns: [] } };
      return say2({ accept: true, why: 'Offer sent: they decide.' });
    }
    if (act === 'protask' || act.startsWith('prot:')) { const envoy0 = () => {}; if (dipMore(n, act, say2, envoy0)) return; }   // protectorates between players (v92)
    if (act === 'surrender') return surrenderDialog([n]);   // surrender, tribute and vassals between players (v93)
    if (act === 'svoffer' || act.startsWith('sv:') || act.startsWith('trib:')) { if (dipMore(n, act, say2, () => {})) return; }
    if (!['war', 'attack', 'expand'].includes(act)) return say2({ accept: false, why: `${n.short} is another player: offer peace or a trade, a protectorate, or go to war.` });
  }
  // a proposal goes by envoy: it's sent now, and their answer comes back as a notification a few seconds later
  const envoy = (label, decide, then) => say2(envoyTo(n, label, decide, then));
  if (dipMore(n, act, say2, envoy)) return;        // the v90 options: pacts, embargo, technology, gifts, denouncing, demands, reparations, protectorates
  if (act === 'peacewin') return peaceWindow(n);
  if (act === 'treaties') return treatiesWindow(n);
  if (act.startsWith('peacepay:')) {               // (1.55) peace, with gold paid to them if they agree
    const g = Math.max(10, Math.floor(+act.slice(9) || 0)), C = nearestDomain(n.lx, n.ly);
    if (goldOf(C) < g) return say2({ accept: false, why: `${C.short} doesn't have ${g} gold.` });
    return envoy(`Asking for peace, offering ${g} gold`, () => {
      if (!n.hostile) return { accept: true, why: "You're not at war." };
      if (goldOf(C) < g) return { accept: false, why: `You no longer have ${g} gold.` };
      if (aiPeaceScore(n) + peacePayK(g) <= 0.15) return { accept: false, why: 'Not for that price.' };
      C.res.gold -= g; shipGoods({ side: 'P', C }, { side: n.id }, { gold: g });   // (carried to them, as a gift is)
      setWar('P', n.id, false); addOp('P', n.id, 10); n.lost = 0;
      return { accept: true, why: `Peace, for ${g} gold.` };
    }, 'The war is over: your attacks are called off and your troops head home.');
  }
  if (act === 'peace') return envoy('Asking for peace', () => { const r = aiPeace(n); return r.accept ? r : withCounter(n, r, 'peace', {}); }, 'The war is over: your attacks are called off and your troops head home.');
  if (act === 'all') return openDiplomacyAll();
  if (act === 'surrender') return surrenderDialog([n]);
  const opt = { gold: Math.max(0, Math.floor(game.dipSweet || 0)), amt: Math.max(1, Math.floor(game.dipTrib || 10)) };
  if (opt.gold > goldOf(nearestDomain(n.lx, n.ly))) return say2({ accept: false, why: `You don't have ${opt.gold} gold to add.` });
  if (act === 'truce' || act.startsWith('t:') || act.startsWith('joint:')) {
    const kind = act === 'truce' ? 'truce' : act.startsWith('joint:') ? 'joint' : act.slice(2);
    if (kind === 'joint') opt.foe = +act.slice(6);
    const label = kind === 'truce' ? 'Proposing a ceasefire' : kind === 'joint' ? `Asking them to join your war on ${game.nations[opt.foe].short}` : `Proposing: ${TREATY[kind].name.toLowerCase()}`;
    return envoy(label, () => {
      if (opt.gold > goldOf(nearestDomain(n.lx, n.ly))) return { accept: false, why: `You no longer have ${opt.gold} gold to add.` };
      const r = aiTreaty(n, kind, opt);
      if (r.accept) signTreaty(n, kind, opt);
      return r.accept ? r : withCounter(n, r, kind, opt);
    }, kind === 'joint' ? `They go to war with ${game.nations[opt.foe].short} beside you.` : kind === 'truce' ? 'No fighting between you while the ceasefire lasts.' : `Signed: ${TREATY[kind].name.toLowerCase()}${TREATY[kind].T ? `, for ${fmtLeft({ until: game.time + TREATY[kind].T })}` : ''}.`);
  }
  if (act === 'ally') return envoy('Proposing an alliance', () => aiAlly(n, 'new'), 'You are allies now: you come to each other\'s aid.');
  if (act === 'invite') return envoy('Inviting them into your alliance', () => aiAlly(n, 'invite'), 'They have joined your alliance.');
  if (act === 'join') return envoy('Asking to join their alliance', () => aiAlly(n, 'join'), 'You are in their alliance now.');
  if (act === 'kick') { const al = allianceOf('P'); al.members = al.members.filter(m => m !== n.id); addOp('P', n.id, -20); if (al.members.length < 2) game.alliances = game.alliances.filter(a => a !== al); return say2({ accept: true, why: `${n.short} is no longer in ${al.name}.` }); }
  if (act === 'trade') { closeDiplomacy(); return showTrade(n.id); }
  if (act === 'trade-old') {
    const offer = JSON.parse(JSON.stringify(dipDraft));
    const C = nearestDomain(n.lx, n.ly);
    for (const r in offer.give.res) if (offer.give.res[r] > C.res[r]) return say2({ accept: false, why: `${C.short} only has ${fmtNum(C.res[r])} ${r}.` });
    if (!offerValue(offer.give) && !offerValue(offer.ask)) return say2({ accept: false, why: 'Put something in the offer first.' });
    const gift = !offerValue(offer.ask);
    dipDraft = { give: { res: {}, towns: [] }, ask: { res: {}, towns: [] } };
    const what = [boxSum(offer.give.res) ? `you give ${costText(offer.give.res)}` : '', boxSum(offer.ask.res) ? `you ask for ${costText(offer.ask.res)}` : '', offer.give.towns.length || offer.ask.towns.length ? 'settlements' : ''].filter(Boolean).join('; ');
    return envoy(gift ? `Sending a gift (${what})` : `Proposing a trade (${what})`, () => {
      for (const r in offer.give.res) if (offer.give.res[r] > C.res[r]) return { accept: false, why: `${C.short} no longer has ${fmtNum(offer.give.res[r])} ${r}.` };
      const r = gift ? { accept: true, why: `They gladly accept your gift (opinion up).` } : aiConsider(n, offer);
      if (r.accept) doTrade(n, offer);
      return r.accept ? r : withCounter(n, r, 'trade', { offer });
    }, gift ? 'Your gift is on its way to them.' : `${boxSum(offer.ask.res) ? `${costText(offer.ask.res)} on its way to ${C.short}` : 'Done'}${boxSum(offer.give.res) ? `; your ${costText(offer.give.res)} goes to them` : ''}.`);
  }
}
// a proposal goes by envoy: it's sent now, and their answer comes back as a notification a few seconds later.
// round 30: a courier you can see on the map carries it there, they decide when it arrives, and their answer comes
// when the courier is back. With a computer (or Radio) the message is sent at once; they still take a few seconds to reply.
// extra: { quiet (no notice now), onBack(r) (handles the answer itself), quoteG (a price asked of everyone) }
function envoyTo(n, label, decide, then, extra = {}) {
  if (!extra.quoteG && (game.envoys || []).some(e => e.n === n.id && e.label === label)) return { accept: false, why: `Your envoy is already on the way to ${n.short} about this: wait for their answer.` };
  const C = nearestDomain(n.lx, n.ly), wire = bestComputer() >= 0 || game.research.done.has('radio'), d = Math.hypot(n.lx - C.lx, n.ly - C.ly);
  const leg = wire ? 0 : clamp(d / COURIER.speed, COURIER.min, COURIER.max);
  (game.envoys || (game.envoys = [])).push({ n: n.id, label, decide, then, w: WORLD, wire, t0: game.time, leg, think: wire ? COURIER.think : 0, fx: C.lx, fy: C.ly, tx: n.lx, ty: n.ly, at: game.time + 2 * leg + (wire ? COURIER.think : 0), ...extra });
  if (!extra.quiet) notify(wire ? `✉ Message sent to ${n.short}` : `✉ Courier sent to ${n.short}`, wire ? `${label}. They'll answer in a few seconds.` : `${label}. You can watch the courier on the map: their answer comes when it's back (about ${Math.round(2 * leg)} s).`);
  return { accept: true, why: wire ? `Message sent: ${label.toLowerCase()}.` : `Courier sent: ${label.toLowerCase()}. It's shown on the map.` };
}
// attacking an ally is a betrayal: ask first
// ---------- counter-offers ----------
// Any proposal can come back three ways: accepted, refused, or a counter-offer: the terms they would take. A counter
// can be accepted (it's done at once), rejected, or countered in turn (it opens their panel with their terms filled in,
// for you to change and send back). The same goes for what nations propose to you, and between two human players.
const goldFor = (n, opGap) => Math.ceil(opGap * Math.max(20, nationWorth(n) / 40) / PRICE.gold);   // gold that sways them by opGap
function withCounter(n, r, kind, opt) {
  const C = nearestDomain(n.lx, n.ly), have = goldOf(C);
  const gold = need => (need >= 1 && need <= Math.max(5, have) ? need : 0);
  if (kind === 'trade') {                          // gold first (owner): the same deal with the gold they'd want on top
    const o = opt.offer;
    if (n.hostile || !r.more || (o.ask.towns || []).length || (o.give.towns || []).length) return r;
    if (r.more + (o.give.res.gold || 0) <= have) {
      const o2 = JSON.parse(JSON.stringify(o)); o2.give.res.gold = (o2.give.res.gold || 0) + r.more;
      if (aiConsider(n, o2).accept) return { accept: false, why: r.why, counter: { kind, offer: o2, text: `They would do it for <b>${r.more} gold</b> more.` } };
    }
    for (const k of [0.85, 0.7, 0.55, 0.4]) {         // not enough gold: less of what you asked for
      const ask = {}; for (const q in o.ask.res) { const v = Math.floor(o.ask.res[q] * k); if (v >= 1) ask[q] = v; }
      if (!boxSum(ask)) break;
      const o2 = { give: { res: { ...o.give.res }, towns: [] }, ask: { res: ask, towns: [] } };
      if (aiConsider(n, o2).accept) return { accept: false, why: r.why, counter: { kind, offer: o2, text: `They would give <b>${costText(ask)}</b> for your ${costText(o.give.res)}.` } };
    }
    return r;
  }
  if (kind === 'peace') {
    for (const g of [10, 25, 50, 100, 200, 400]) {
      if (!gold(g)) break;
      const op0 = getOp('P', n.id); addOp('P', n.id, sweet(n, g) * 1.5); const ok = aiPeaceScore(n) > 0.15; addOp('P', n.id, op0 - getOp('P', n.id));
      if (ok) return { accept: false, why: r.why, counter: { kind, gold: g, text: `They would make peace for <b>${g} gold</b> in reparations.` } };
    }
    return r;
  }
  if (kind === 'tribute') {
    const inc = Math.max(1, n.tiles * 0.0002 * 60), fear = fearOf(n), amt = Math.floor((fear - 1.2 - (n.pers.id === 'warlord' ? 0.5 : 0)) * inc / 0.35);
    return amt >= 1 && amt < (opt.amt || 10) ? { accept: false, why: r.why, counter: { kind, opt: { ...opt, amt }, text: `They would pay <b>${amt} gold a minute</b>.` } } : r;
  }
  if (['nonagg', 'border', 'research', 'open', 'joint', 'truce'].includes(kind)) {   // a sweetener in gold would do it
    for (const g of [10, 25, 50, 100, 200]) {
      const o2 = { ...opt, gold: (opt.gold || 0) + g };
      if (!gold(o2.gold)) break;
      if (aiTreaty(n, kind, o2).accept) return { accept: false, why: r.why, counter: { kind, opt: o2, text: `They would agree for <b>${o2.gold} gold</b>.` } };
    }
  }
  return r;
}
function showCounter(n, label, r) {
  const K = r.counter, C = nearestDomain(n.lx, n.ly);
  const accept = () => {
    if (K.kind === 'trade') {
      for (const q in K.offer.give.res) if (K.offer.give.res[q] > C.res[q]) return toast(`${C.short} no longer has ${K.offer.give.res[q]} ${q}.`);
      if (n.hostile) return toast(`You're at war with ${n.short}`);   // (their own terms stand: prices drifting since doesn't undo them)
      for (const q in K.offer.ask.res) if (K.offer.ask.res[q] > natHave(n, q) + 0.01) return toast(`${n.short} no longer has ${K.offer.ask.res[q]} ${q}.`);
      doTrade(n, K.offer); notify(`✓ Trade agreed with ${n.short}`, costText(K.offer.give.res) + ' for ' + costText(K.offer.ask.res));
    } else if (K.kind === 'surr') {               // your surrender, on the terms they named (v93)
      if (!n.hostile) return toast(`You're no longer at war with ${n.short}.`);
      const F = svFront(n); for (const q in K.T.res || {}) if ((K.T.res[q] || 0) > (F.res[q] || 0)) return toast(`${F.short} no longer has ${K.T.res[q]} ${q}.`);
      const done = svGive(n, K.T); notify(`🏳 Peace with ${n.short}`, `On their terms: ${done.join(', ') || 'nothing but your word'}.`);
    } else if (K.kind === 'peace') {
      if (goldOf(C) < K.gold) return toast(`${C.short} doesn't have ${K.gold} gold.`);
      C.res.gold -= K.gold; shipGoods({ side: 'P', C }, { side: n.id }, { gold: K.gold });
      setWar('P', n.id, false); addOp('P', n.id, 10); n.lost = 0; notify(`🕊 Peace with ${n.short}`, `You paid ${K.gold} gold in reparations.`);
    } else {
      if ((K.opt.gold || 0) > goldOf(C)) return toast(`${C.short} doesn't have ${K.opt.gold} gold.`);
      signTreaty(n, K.kind, K.opt); notify(`✓ ${n.short} agrees`, K.text.replace(/<[^>]+>/g, ''));
    }
    if (dipOf === n.id) renderDiplomacy();
  };
  const counter = () => {                          // their terms into your panel, to change and send back
    if (K.kind === 'trade') { TR.get = { ...K.offer.ask.res }; TR.give = { ...K.offer.give.res }; TR.mkt = false; TR.msg = ''; return showTrade(n.id); }
    if (K.kind === 'surr') return svOpen([n], 'offer', K.T);   // their terms in the surrender window, to change and send back (v93)
    else if (K.opt && K.opt.gold) game.dipSweet = K.opt.gold;
    if (K.kind === 'tribute') game.dipTrib = K.opt.amt;
    dipMsg = `<span class="d">↔ Their counter-offer: ${K.text} Change it and send it back.</span>`;
    openDiplomacy(n);
  };
  notify(`↔ ${n.short} counters`, `${label}: ${r.why} ${K.text}`, [{ label: 'Accept', cls: 'go', act: accept }, { label: 'Counter…', act: counter }, { label: 'Reject', act: () => addOp('P', n.id, -1) }]);
  if (dipOf === n.id) { dipMsg = `<span class="a">↔ ${K.text}</span>`; renderDiplomacy(); }
}
// a nation's recent answers to you, newest first (shown on its panel; the last five are kept)
function replyLog(n, x) { (n.replies || (n.replies = [])).unshift({ t: game.time, ...x }); n.replies.length = Math.min(n.replies.length, 5); }
const COURIER = { speed: 10, min: 2, max: 40, think: 4 };   // (AI's numbers) tiles a second, each way's limits, a reply's thinking time with a computer
// where a courier is: 'out' (on the way there), 'there' (they're deciding), 'back'; and its share of the way
function courierAt(e) {
  const t = game.time - e.t0;
  if (e.leg == null) return { stage: 'out', u: 0 };
  if (t < e.leg) return { stage: 'out', u: t / Math.max(0.01, e.leg) };
  if (t < e.leg + e.think) return { stage: 'there', u: 1 };
  return { stage: 'back', u: clamp(1 - (t - e.leg - e.think) / Math.max(0.01, e.leg), 0, 1) };
}
// in words, for the diplomacy panel
function courierText(e) {
  const c = courierAt(e), left = Math.max(0, Math.ceil(e.at - game.time));
  if (e.wire) return `✉ Message delivered: ${c.stage === 'back' ? 'their answer is on its way' : 'they are thinking it over'} (${left} s)`;
  return c.stage === 'out' ? `✉ Courier on the way there (${Math.ceil(e.leg - (game.time - e.t0))} s), back in about ${left} s` : c.stage === 'there' ? '✉ They are reading it' : `✉ Courier on the way back with their answer (${left} s)`;
}
// the couriers on the map: a little figure (or boat, over water) with a letter above it
function drawEnvoys(z) {
  for (const e of game.envoys || []) {
    if (e.wire || e.all || e.leg == null || (e.w || 0) !== WORLD) continue;
    const c = courierAt(e), x = lerp(e.fx, e.tx, c.u), y = lerp(e.fy, e.ty, c.u), i = tileAt(x, y);
    const [sx, sy] = toScreen(x, y);
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    if (z >= 2) drawSprite(isLand(i) ? 'porter' : 'sailboat', x, y, Math.max(z * 1.1, 12), c.stage === 'back' ? -1 : 1);
    pill(sx, sy - Math.max(14, z * 1.2), c.stage === 'back' ? '✉ answer' : '✉', { size: 11, fg: '#f2c14e' });
  }
}
function stepEnvoys() {
  if (!game.envoys || !game.envoys.length) return;
  if (dipOf >= 0 && game.time - (stepEnvoys.ui || 0) > 0.5) {   // the diplomacy panel's "in progress" lines count down
    stepEnvoys.ui = game.time;
    for (const el of document.querySelectorAll('.envoy-prog [data-et]')) { const e = game.envoys.find(x => `${x.n}:${x.t0}` === el.dataset.et); if (e && e.leg != null) el.textContent = courierText(e); }
  }
  for (const e of game.envoys) {
    if (!e.all && e.leg != null && !e.r && game.time >= e.t0 + e.leg) {   // the courier (or message) reaches them: they decide now
      const n0 = game.nations[e.n];
      if (n0 && n0.alive) { const op0 = getOp('P', n0.id); e.r = e.decide(); e.dOp = Math.round(getOp('P', n0.id) - op0); }
    }
    if (game.time < e.at) continue;
    e.done = true;
    if (e.all) {                                   // every nation's answer, in one notification
      const rows = e.decide(), yes = rows.filter(([, r]) => r.accept).length;
      for (const [m, rr] of rows) if (m) replyLog(m, { ok: rr.accept ? 'yes' : 'no', label: e.label, why: rr.why, then: rr.accept ? 'Done.' : 'Nothing changes.' });
      notify(rows.length ? `✉ ${yes} of ${rows.length} nations agree` : '✉ No nation this applies to', rows.map(([n, r]) => `${r.accept ? '✓' : '✕'} <b>${n.short}</b>: ${r.why}`).join('<br>') || e.label, null, null, null, true);
      if (dipOf === -2) dipResult(rows.length ? rows : [[null, { accept: false, why: 'No nation this applies to.' }]]);
      continue;
    }
    const n = game.nations[e.n];
    if (!n || !n.alive) continue;
    if (!e.r) { const op0 = getOp('P', n.id); e.r = e.decide(); e.dOp = Math.round(getOp('P', n.id) - op0); }   // (an old-style envoy: decided now)
    const r = e.r, dOp = e.dOp;
    if (e.onBack) { e.onBack(r, n); continue; }
    const feel = dOp ? ` Their opinion of you: ${dOp > 0 ? '+' : ''}${dOp}.` : '';
    const then = r.counter ? 'They made a counter-offer: answer it in the notice.' : r.accept ? (e.then || 'Done.') : 'Nothing changes.';
    replyLog(n, { ok: r.counter ? 'counter' : r.accept ? 'yes' : 'no', label: e.label, why: r.why, then: then + feel });
    if (r.counter) showCounter(n, e.label, r);
    else notify(`${r.accept ? '✓' : '✕'} ${n.short} ${r.accept ? 'agrees' : 'refuses'}: ${e.label.toLowerCase()}`, `${r.why}<br><b>→</b> ${then}${feel}`, null, null, () => openDiplomacy(n), true);
    if (dipOf === n.id) { dipMsg = `<span class="${r.accept ? 'g' : 'r'}">${r.accept ? '✓' : '✕'} ${r.why}</span>`; renderDiplomacy(); }
  }
  game.envoys = game.envoys.filter(e => !e.done);
}
function guardedAttack(n, tx, ty) {
  if (!allied('P', n.id)) return playerAttack(n, tx, ty);
  const al = allianceOf('P');
  showModal(`<div class="md-title">Betray ${al.name}?</div><div class="md-body">${n.full} is your ally. Attacking it betrays the alliance: you'll be thrown out, and <b class="r">every member will think far worse of you</b> (other nations will hear of it too).</div>`,
    [{ label: 'Betray and attack', cls: 'danger', act: () => { leaveAlliance('P', true); playerAttack(n, tx, ty); } }, { label: 'Cancel', act: () => {} }]);
}
// your alliance, in the Command menu: its members, and leave (or disband, if you founded it)
function allianceRow() {
  const al = allianceOf('P'), el = $('alliance-row');
  const all = `<button id="dip-all" title="Treaties, peace, trade or surrender terms: put to every nation at once">🌐 All nations…</button>`;
  // rebuilt only when it changes: the menu refreshes ten times a second, and a button replaced under the mouse loses its click
  const key = al ? [al.name, al.leader, ...al.members].join('|') : 'none';
  if (el.dataset.key === key && $('dip-all')) return;
  el.dataset.key = key;
  if (!al) { el.innerHTML = `<span class="d">No alliance: click a nation to propose one.</span>${all}`; $('dip-all').onclick = () => openDiplomacyAll(); return; }
  el.innerHTML = `<span>🤝 <b>${al.name}</b>: ${al.members.filter(m => m !== 'P').map(m => shortOf(m)).join(', ')}</span>
    <button id="al-leave">${al.leader === 'P' ? 'Disband' : 'Leave'}</button>${all}`;
  $('dip-all').onclick = () => openDiplomacyAll();
  $('al-leave').onclick = () => showModal(`<div class="md-title">${al.leader === 'P' ? 'Disband' : 'Leave'} ${al.name}?</div><div class="md-body">Its members will think less of you (not as much as a betrayal).</div>`,
    [{ label: al.leader === 'P' ? 'Disband' : 'Leave', cls: 'danger', act: () => { leaveAlliance('P'); updateCmdMenu(); } }, { label: 'Cancel', act: () => {} }]);
}
