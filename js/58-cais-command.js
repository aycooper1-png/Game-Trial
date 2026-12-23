'use strict';
// Game Trial · js/58-cais-command.js · The C.A.I.S. beyond the economy (1.86): early warning, war command and its strategies, seeking peace, diplomacy, and its sulks.
// Part 58 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-23: only its own territory's troops; no foolish attacks; strategies good at different things; one that
// switches by itself; the nearest enemy to the territory; ask for peace, and only when a yes is likely; a small, fun
// rebellion that causes minor trouble. The numbers are the AI's (the assistant's) unless said.

// ---------- strategies ----------
// kill: how fast the troops you allot wear an invasion down · lose: what each kill costs them · hold: how fast the
// invaders gain ground against it (under 1 slower) · strike: seconds between its own attacks (0: none)
const STRATS = {
  auto:      { name: 'Let the AI decide', need: 20, desc: 'Switches between the strategies below as the war changes, and tells you why.' },
  defensive: { name: 'Hold the line', need: 10, kill: 0.013, lose: 0.22, hold: 0.5, strike: 0, desc: 'Digs in: invaders gain ground half as fast. It kills slowly. Best when your land matters most.' },
  guerrilla: { name: 'Guerrilla', need: 16, kill: 0.024, lose: 0.1, hold: 1.4, strike: 0, desc: 'Gives up ground and ambushes: kills nearly twice as fast at half the cost, and works best against a bigger army. You will lose land while it does.' },
  counter:   { name: 'Counterattack', need: 18, kill: 0.016, lose: 0.22, hold: 0.8, strike: 20, desc: 'Defends, then hits back in the 90 seconds after an invasion is beaten, while they are weak.' },
  pillage:   { name: 'Pillage', need: 22, kill: 0.01, lose: 0.25, hold: 1, strike: 45, desc: 'Takes the nearest town and its stores, then gives the land back and comes home when their troops arrive. For stores, not land.' },
  siege:     { name: 'Slow push', need: 24, kill: 0.01, lose: 0.25, hold: 1, strike: 40, desc: 'Bites off the nearest stretch of their border for a minute, then rests. Slow and safe: keeps what it takes.' },
  conquest:  { name: 'Conquest', need: 28, kill: 0.01, lose: 0.25, hold: 1.1, strike: 25, desc: 'Marches on the enemy town nearest this territory and does not stop. Fast and costly, with little left at home.' },
};
const AI_WAR = { caution: [0.55, 0.3, 0.1], names: ['Careful', 'Balanced', 'Bold'], dwell: 30, hitBack: 90, push: 60, minTroops: 8, near: 40 };
const aiMine = C => garrisons().filter(g => countryAt(g.i) === C);
const aiTroops = (C, A) => aiMine(C).reduce((t, g) => t + (g.units || 0), 0) * A.troops;
// a fight played out ahead of time by the rules of stepAttack: what share of `u` troops would be left when nation n's
// army is beaten (0: they would lose)
function aiForecast(n, u) {
  const M = CFG.military, us = unitStats(), them = nationStats(n), edge = rangeEdge(us.range, them.range), u0 = u;
  let f = Math.max(0, n.units);
  for (let t = 0; t < 900 && f >= 1 && u >= 1; t++) {
    const k = M.kill * Math.min(u, f, 25 + u * 0.5);
    f -= k * us.atk / them.hp * (1 + edge) * realmAtkK(); u -= k * them.atk * them.def / us.hp * (1 - edge);
  }
  return f < 1 ? Math.max(0, u) / Math.max(1, u0) : 0;
}
// the invasion pressing on this territory, if any
const aiRaidOn = C => game.raids.filter(r => !r.done && r.budget >= 1 && (r.lx != null ? r.dom === C.id : countryAt(idx(Math.floor(r.tx), Math.floor(r.ty))) === C)).sort((p, q) => q.budget - p.budget)[0] || null;
const aiFoes = () => game.nations.filter(n => n.alive && n.hostile && n.tiles);
const aiMayStrat = (b, C, k) => aiCompute(C) >= STRATS[k].need - (b.ai.now === k ? 1 : 0);
// the strategy at work now: yours, or the one "Let the AI decide" picks (A.why says why)
function aiPlan(b, C, foes) {
  const A = aiState(b), can = k => aiMayStrat(b, C, k), raid = aiRaidOn(C), troops = aiTroops(C, A);
  if (A.strat !== 'auto' || !can('auto')) { A.now = A.strat !== 'auto' && can(A.strat) ? A.strat : 'defensive'; A.why = A.strat === A.now ? '' : `it needs compute ${STRATS[A.strat].need} for ${STRATS[A.strat].name}`; return A.now; }
  let k = 'defensive', why = 'nobody is within reach, or the odds are poor';
  if (raid) {
    if (raid.budget > troops * 1.3 && can('guerrilla')) { k = 'guerrilla'; why = 'the invaders outnumber your troops'; }
    else if (can('counter') && troops > raid.budget * 1.5) { k = 'counter'; why = 'this invasion can be beaten and answered'; }
    else why = 'an invasion must be held';
  } else {
    const n = foes.slice().sort((p, q) => aiForecast(q, troops) - aiForecast(p, troops))[0], left = n ? aiForecast(n, troops) : 0;
    if (A.hitBack && A.hitBack.until > game.time && can('counter')) { k = 'counter'; why = 'an invasion was just beaten: time to hit back'; }
    else if (left >= 0.6 && can('conquest')) { k = 'conquest'; why = `${n.short}'s army is weak`; }
    else if (left >= 0.35 && can('pillage') && ['wheat', 'wood', 'stone', 'iron'].filter(r => C.store && C.res[r] < C.store[r] * 0.2).length >= 2) { k = 'pillage'; why = 'your stores are low and theirs are within reach'; }
    else if (left >= 0.3 && can('siege')) { k = 'siege'; why = 'you are stronger, but not by much'; }
  }
  if (k !== A.now && (!A.now || A.now === 'auto' || raid && !A.hadRaid || game.time - (A.nowAt || 0) >= AI_WAR.dwell)) { A.now = k; A.nowAt = game.time; aiNote(b, `strategy: ${STRATS[k].name} (${why})`); }
  if (A.now === k) A.why = why;
  A.hadRaid = !!raid;
  return A.now;
}
// the strategy in force against raid r, and the AI that runs it (null: none)
function aiGuardOf(r) {
  if (r.dom == null) return null;
  const C = liveCountry(r.dom), b = C && aiOfDomain(C);
  if (!b || !aiJobOn(b, C, 'war')) return null;
  const T = aiTroops(C, aiState(b));
  return T >= 1 ? { b, C, troops: T, S: STRATS[b.ai.now] && b.ai.now !== 'auto' ? STRATS[b.ai.now] : STRATS.defensive, g: b.ai.now === 'guerrilla' } : null;
}
const aiHoldK = r => { const G = aiGuardOf(r); return G ? G.S.hold : 1; };
// invaders in a territory under war command lose men all the time, by the strategy
function aiAmbush(r, dt) {
  if (r.lx == null || r.done) return;
  const G = aiGuardOf(r);
  if (!G) return;
  const big = G.g ? clamp(r.budget / G.troops, 0.6, 1.6) : 1;   // the bigger they are, the more there is to ambush
  const k = Math.min(r.budget, G.troops * G.S.kill * big * dt * (1 + aiCompute(G.C) / 40));
  r.budget -= k; r.killed = (r.killed || 0) + k;
  const g = aiMine(G.C).sort((p, q) => (q.units || 0) - (p.units || 0))[0];
  if (g) g.units = Math.max(0, (g.units || 0) - k * G.S.lose);
}
// the enemy places nearest this territory's own land: towns first come, first served by distance (owner: the closest)
function aiTargets(C, foes, towns) {
  const edge = [];
  for (const i of frontier) if (aiOf[i] || towns) { const x = i % W, y = (i / W) | 0; for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && countryAt(idx(x + dx, y + dy)) === C) { edge.push(i); break; } }
  if (!towns) return edge.filter(i => foes.some(n => aiOf[i] === n.id + 1)).map(i => ({ i, n: game.nations[aiOf[i] - 1], d: tileDist(i, C.lx, C.ly) })).sort((p, q) => p.d - q.d).slice(0, 1);
  const step = Math.max(1, Math.floor(edge.length / 300)), from = edge.filter((_, k) => k % step === 0);
  return byType('settlement').filter(q => q.type === 'settlement' && foes.some(n => aiOf[q.i] === n.id + 1))
    .map(q => ({ i: q.i, n: game.nations[aiOf[q.i] - 1], d: from.reduce((m, e) => Math.min(m, tileDist(e, q.i % W + 0.5, ((q.i / W) | 0) + 0.5)), Infinity) })).sort((p, q) => p.d - q.d).slice(0, 5);
}
function aiStrike(b, C, t) {
  const quiet = toast; toast = () => {};
  let ok = false;
  try { ok = launchAttack(t.n, t.i % W, (t.i / W) | 0, { C, pct: aiState(b).troops }); } finally { toast = quiet; }
  if (ok !== true) return null;
  const at = game.attacks[game.attacks.length - 1];
  at.ai = b.i;
  return at;
}
function aiHomeward(at) { at.done = true; }        // endAttack marches the survivors back to the nearest fortress
function aiDoWar(b, C, on) {
  const A = aiState(b), foes = aiFoes(), raid = aiRaidOn(C);
  if (raid) A.wave = { n: raid.n }; else if (A.wave) { A.hitBack = { n: A.wave.n, until: game.time + AI_WAR.hitBack }; A.wave = null; }
  const mine = game.attacks.filter(a => a.ai === b.i && !a.done && !a.defend);
  // fights going wrong are broken off; a slow push stops after its minute
  for (const at of mine) {
    const n = game.nations[at.nation];
    if (at.aiUntil && game.time > at.aiUntil) { aiHomeward(at); aiNote(b, `rests after pushing ${n.short}'s border back`); }
    else if (aiOpt(A, 'retreat') && at.units >= 1 && at.coming < 1 && at.units < at.start * 0.7 && aiForecast(n, at.units) <= 0) { aiHomeward(at); aiNote(b, `broke off the attack on ${n.short}: it was going badly`); }
  }
  aiPillageHome(b);
  if (!on || !foes.length) { if (!foes.length) A.now = null; return; }
  const st = aiPlan(b, C, foes), S = STRATS[st];
  if (!S.strike || A.pillage || mine.length || raid || game.time - (A.strikeAt || 0) < S.strike) return;
  const troops = Math.floor(aiTroops(C, A)), floor = AI_WAR.caution[aiOpt(A, 'caution')];
  if (troops < AI_WAR.minTroops) return;
  const hit = st === 'counter' ? A.hitBack && A.hitBack.until > game.time && A.hitBack : null;
  if (st === 'counter' && !hit) return;
  const good = foes.filter(n => (!hit || n.id === hit.n) && !treaty('truce', n.id) && aiForecast(n, troops) >= floor * (hit ? 0.7 : 1));
  A.strikeAt = game.time;
  if (!good.length) { A.held = game.time; return; }   // the odds are too poor: it waits
  A.held = null;
  for (const t of aiTargets(C, good, st === 'conquest' || st === 'pillage')) {
    const at = aiStrike(b, C, t);
    if (!at) continue;                             // out of reach: the next nearest
    if (st === 'siege' || st === 'counter') at.aiUntil = game.time + AI_WAR.push;
    if (st === 'pillage') {                        // remember their land around the town, to hand it back after
      const tiles = [], x0 = t.i % W, y0 = (t.i / W) | 0;
      for (let dy = -14; dy <= 14; dy++) for (let dx = -14; dx <= 14; dx++) { const x = x0 + dx, y = y0 + dy; if (inb(x, y) && aiOf[idx(x, y)] === t.n.id + 1) tiles.push(idx(x, y)); }
      A.pillage = { n: t.n.id, town: t.i, until: game.time + 90, tiles };
    }
    aiNote(b, `${{ pillage: 'raids', siege: 'pushes at', counter: 'hits back at', conquest: 'marches on' }[st]} ${t.n.short} with ${at.start} troops`);
    return;
  }
}
// pillage: when their troops come (or time's up), give the land back and come home with the loot
function aiPillageHome(b) {
  const P = aiState(b).pillage;
  if (!P) return;
  const n = game.nations[P.n], near = game.raids.some(r => r.n === P.n && r.lx != null && tileDist(P.town, r.lx, r.ly) < 30);
  if (game.time <= P.until && !near && n && n.alive && n.hostile) return;
  let back = 0;
  const tb = buildingAt(P.town); if (tb && owner[P.town]) tb.inv = {};   // the loot is already home: nothing left in the town to lose
  if (n && n.alive) for (const i of P.tiles) if (owner[i]) { aiTake(n, i); back++; }
  for (const at of game.attacks) if (at.ai === b.i && at.nation === P.n) aiHomeward(at);
  b.ai.pillage = null;
  if (back) { game.landDirty = true; aiNote(b, `came home from ${n.short}'s land with the loot`); }
}

// ---------- early warning ----------
// An invasion setting out toward this territory: how strong it is, whether you should hold, and spare troops marched (not
// moved by magic) to the fortress in its way, as many as are needed and fit. And neighbours about to attack.
function aiDoWarning(b, C) {
  const A = aiState(b), us = unitStats();
  for (const r of game.raids) {
    if (r.warned || r.done || (r.lx != null ? r.dom !== C.id : countryAt(idx(Math.floor(r.tx), Math.floor(r.ty))) !== C)) continue;
    r.warned = true;
    const n = game.nations[r.n], x = r.lx ?? r.tx, y = r.ly ?? r.ty, foe = r.budget * unitStats(n.R).power / us.power;   // in troops like yours
    const tgt = byType('fort').filter(q => q.type === 'fort' && countryAt(q.i) === C && !underway(q)).sort((p, q) => tileDist(p.i, x, y) - tileDist(q.i, x, y))[0];
    const here = aiMine(C).filter(g => tileDist(g.i, x, y) < AI_WAR.near).reduce((t, g) => t + (g.units || 0), 0);
    let moved = 0;
    if (tgt) {
      let room = Math.floor(Math.min(garrisonCap(tgt) - (tgt.units || 0) - (tgt.incoming || 0), foe * 1.3 - (tgt.units || 0)));
      for (const q of aiMine(C).filter(q => q !== tgt && q.type !== 'settlement').sort((p, q) => tileDist(p.i, tgt.i % W, (tgt.i / W) | 0) - tileDist(q.i, tgt.i % W, (tgt.i / W) | 0))) {
        if (room < 1) break;
        const k = Math.min(room, Math.floor((q.units || 0) * A.troops)), way = k >= 1 && garrisonRoute(q, tgt);
        if (!way) continue;
        tgt.incoming = (tgt.incoming || 0) + k; sendArmy(q, k, way, 'garrison', { dest: tgt.i });
        room -= k; moved += k;
      }
    }
    const all = here + moved, verdict = all >= foe * 1.2 ? 'You should hold.' : all >= foe * 0.8 ? 'It will be close.' : 'They are stronger there: send help.';
    const w = WORLD, at = idx(Math.floor(x), Math.floor(y));
    notify(`🤖 Early warning: ${n.short} is coming`, `${Math.round(r.budget)} troops are heading for ${C.short}; you have ${Math.round(here)} near.${moved ? ` Your AI sends ${moved} more to the fortress in their way.` : tgt ? '' : ' There is no fortress in their way.'} ${verdict}`,
      [{ label: 'Show me', look: true, act: () => { if (WORLD !== w) return toast('That is on another world.'); cam.anim = null; cam.x = at % W + 0.5; cam.y = ((at / W) | 0) + 0.5; cam.zoom = Math.max(cam.zoom, 6); } }], null, null, true, 'warn');
    aiNote(b, `warned of ${n.short}'s attack${moved ? `, sent ${moved} troops` : ''}`);
  }
  // the signs beforehand: once in a while each
  if (game.time < (A.signAt || 0)) return;
  A.signAt = game.time + 30;
  const T = A.signs || (A.signs = {});
  for (const n of game.nations) {
    if (!n.alive || !n.tiles || n.human || game.time < (T[n.id] || 0) || treaty('nonagg', n.id) || treaty('truce', n.id) || allied('P', n.id) || !touchesYou(n) || game.raids.some(r => r.n === n.id)) continue;
    if (![...n.warFront].slice(0, 60).some(t => countryAt(t) === C)) continue;
    const strong = n.units * unitStats(n.R).power, you = yourStrength();
    const war = n.hostile && n.units >= aiUnitCap(n) * 0.3, soon = !n.hostile && !n.dumb && MODE().war && MODE().aggr > 0 && getOp('P', n.id) < -35 && strong > you * 0.9;
    if (!war && !soon) continue;
    T[n.id] = game.time + 600;
    notify(`🤖 ${n.short} is ${war ? 'gathering troops' : 'worth watching'}`, war ? `Another attack on ${C.short} is likely soon: about ${Math.round(n.units)} troops.` : `They dislike you and their army is ${strong > you * 1.3 ? 'stronger than' : 'as strong as'} yours. A gift, a treaty or a fortress near ${C.short} would help.`, null, null, null, true, 'warn');
    aiNote(b, `keeps an eye on ${n.short}`);
    return;
  }
}

// ---------- seeking peace ----------
const AI_PEACE = { every: 20, margin: 0.18, pays: [50, 100, 200, 300, 500], reps: [400, 200, 100, 50, 25], long: 600, early: 90 };
// how badly a war with nation n is going for you, 0 fine … 1+ bad, and the reasons in words
function aiPressure(C, n) {
  const w = n.war0 || {}, lost = Math.max(0, ((game.style && game.style.lost) || 0) - (w.myLost || 0)) / Math.max(60, w.myTiles || C.tiles || 1);
  const fear = fearOf(n), fronts = aiFoes().filter(m => !m.dumb).length, why = [];
  let s = Math.min(0.8, lost * 4);
  if (lost > 0.03) why.push('you have lost land');
  if (fear < 0.9) { s += fear < 0.6 ? 0.5 : 0.25; why.push('their army is stronger'); }
  if (fronts > 1) { s += Math.min(0.4, 0.2 * (fronts - 1)); why.push('you have other wars'); }
  if (C.hungry || C.thirsty) { s += 0.3; why.push(C.hungry ? 'your people are hungry' : 'your people are thirsty'); }
  if (C.realm && C.realm.weary) { s += 0.2; why.push('your people are tired of it'); }
  return { s, why };
}
function aiDoPeace(b, C) {
  const A = aiState(b), K = AI_PEACE;
  if (game.time - (A.peaceAt || 0) < K.every) return;
  A.peaceAt = game.time;
  const want = aiOpt(A, 'want'), nm = n => `${n.id}`;
  for (const n of aiFoes().filter(n => !n.dumb && !n.human && !treaty('truce', n.id))) {
    const { s, why } = aiPressure(C, n), L = warLosing(n), len = game.time - ((n.war0 && n.war0.at) || n.warSince || game.time), body = why.length ? `Because ${why.join(', ')}.` : '';
    if (len < K.early) continue;
    // winning: make them pay for it, unless the troops are still doing well on the attack
    if (L >= 0.5 && L > s && want !== 'peace') {
      const busy = game.attacks.some(a => a.nation === n.id && !a.done && !a.defend && a.units > a.start * 0.6);
      if (want === 'all' && aiSurrender(n, { total: true }).accept) { if (aiAsk(b, C, 'win' + nm(n), `Demand ${n.short}'s total surrender`, `${n.full} is beaten and should accept: all its land, towns, troops and stores.`, () => { if (!aiSurrender(n, { total: true }).accept) return false; doSurrender(n, { total: true }); })) return; continue; }
      if (busy && s < 0.3) continue;
      const amt = K.reps.find(g => aiPeaceRep(n, g).accept);
      if (amt) { if (aiAsk(b, C, 'win' + nm(n), `Peace with ${n.short}, and they pay ${amt} gold's worth`, `The war is going badly for them, and they should agree.`, () => { if (!aiPeaceRep(n, amt).accept) return false; doPeaceRep(n, amt); })) return; continue; }
    }
    const stale = len > K.long && L < 0.5 && !game.attacks.some(a => a.nation === n.id && !a.done);
    if (s < 0.5 && !stale) continue;
    const reason = s >= 0.5 ? body : `This war has dragged on for ${Math.round(len / 60)} minutes and nobody is winning.`, score = aiPeaceScore(n);
    if (score > K.margin) { if (aiAsk(b, C, 'peace' + nm(n), `Ask ${n.short} for peace`, reason + ' They are likely to agree.', () => aiPeace(n).accept)) return; continue; }
    const pay = aiOpt(A, 'pay') && !WORLD && K.pays.find(g => score + peacePayK(g) > K.margin);
    if (pay && aiAfford(b, C, { gold: pay })) {
      if (aiAsk(b, C, 'peace' + nm(n), `Offer ${n.short} ${pay} gold for peace`, reason + ' They should accept that.', () => {
        if (!n.hostile || aiPeaceScore(n) + peacePayK(pay) <= 0.15 || !aiSpend(b, C, { gold: pay })) return false;
        C.res.gold -= pay; shipGoods({ side: 'P', C }, { side: n.id }, { gold: pay });
        setWar('P', n.id, false); addOp('P', n.id, 10); n.lost = 0;
      })) return;
      continue;
    }
    if (s >= 0.5 && aiTreaty(n, 'truce').accept && aiAsk(b, C, 'truce' + nm(n), `Ask ${n.short} for a ceasefire`, reason + ' Three minutes to catch our breath: they should agree.', () => { if (!aiTreaty(n, 'truce').accept) return false; signTreaty(n, 'truce'); })) return;
  }
}

// ---------- diplomacy ----------
const AI_DIPLO = { every: 30, gift: 50, giftShare: 0.1, giftEvery: 600, sour: 25 };
function aiDoDiplo(b, C) {
  const A = aiState(b), K = AI_DIPLO;
  if (game.time - (A.dipAt || 0) < K.every) return;
  A.dipAt = game.time;
  const all = knownNations().filter(n => !n.human), foes = all.filter(n => n.hostile), calm = all.filter(n => !n.hostile);
  if (aiOpt(A, 'surrender')) for (const n of foes) {
    if (!aiSurrender(n, { total: true }).accept) continue;   // only when they would say yes (owner)
    if (aiAsk(b, C, 'win' + n.id, `Demand ${n.short}'s total surrender`, `${n.full} is beaten and should accept: all its land, towns, troops and stores.`, () => { if (!aiSurrender(n, { total: true }).accept) return false; doSurrender(n, { total: true }); })) return;
  }
  if (aiOpt(A, 'friends') && foes.length) for (const n of calm) for (const f of foes) {
    if (atWar(n.id, f.id) || allied(n.id, f.id) || !aiTreaty(n, 'joint', { foe: f.id }).accept) continue;
    if (aiAsk(b, C, `join${n.id}-${f.id}`, `Ask ${n.short} to join your war on ${f.short}`, 'They like you enough to say yes.', () => { if (n.hostile || !f.hostile || !aiTreaty(n, 'joint', { foe: f.id }).accept) return false; signTreaty(n, 'joint', { foe: f.id }); })) return;
  }
  if (aiOpt(A, 'treaties')) for (const n of calm) {
    const near = touchesYou(n);
    for (const k of [near && 'nonagg', near && 'border', 'research']) if (k && !treaty(k, n.id) && aiTreaty(n, k).accept) { signTreaty(n, k); aiNote(b, `signed with ${n.short}: ${TREATY[k].name.toLowerCase()}`); return; }
  }
  if (aiOpt(A, 'pacts')) for (const n of calm) {
    if (treaty('defense', n.id) || protOf(n.id) || foes.some(f => allied(f.id, n.id)) || game.nations.some(m => m.alive && m !== n && atWar(m.id, n.id) && !m.hostile && !m.dumb) || !aiTreaty(n, 'defense').accept) continue;
    if (aiAsk(b, C, 'pact' + n.id, `Sign a defence pact with ${n.short}`, 'They trust you. An attack on one of you becomes an attack on both.', () => { if (n.hostile || !aiTreaty(n, 'defense').accept) return false; signTreaty(n, 'defense'); })) return;
  }
  if (aiOpt(A, 'gifts') && !WORLD) {
    const T = A.gifts || (A.gifts = {}), n = calm.filter(n => touchesYou(n) && getOp('P', n.id) < K.sour && game.time >= (T[n.id] || 0) && nearestDomain(n.lx, n.ly) === C).sort((p, q) => getOp('P', p.id) - getOp('P', q.id))[0];
    const g = Math.floor(Math.min(K.gift, (C.res.gold || 0) * K.giftShare));
    if (n && g >= 10 && aiSpend(b, C, { gold: g })) { T[n.id] = game.time + K.giftEvery; const r = sendGift(n, g); if (r.accept) aiNote(b, `sent ${n.short} a gift of ${g} gold`); }
  }
}
// the Military tab of its window
function aiWarPanel(b, C, A, cp, U) {
  const foes = aiFoes(), on = aiJobOn(b, C, 'war');
  let h = U.job('war') + U.range('troops', A.troops, `Troops it may use, of ${Math.round(aiMine(C).reduce((t, g) => t + (g.units || 0), 0))} in ${C.short}:`);
  if (foes.length && on) h += `<div class="ai-hint">Now: <b>${STRATS[A.now || 'defensive'].name}</b>${A.why ? `, because ${A.why}` : ''}.${A.held && game.time - A.held < 90 ? ' It holds back: the odds of an attack are too poor.' : ''}</div>`;
  else if (on) h += '<div class="ai-hint">You are at peace: it waits.</div>';
  h += Object.entries(STRATS).map(([k, S]) => { const low = cp < S.need; return `<label class="ai-cmd${low && A.strat !== k ? ' locked' : ''}"><input type="radio" name="strat" data-strat="${k}" ${A.strat === k ? 'checked' : ''}> <b>${S.name}${low ? ` <span class="ai-wait">needs compute ${S.need}</span>` : ''}</b><span>${S.desc}</span></label>`; }).join('');
  h += U.pick('caution', 'It attacks when', [[0, 'Sure to win'], [1, 'Likely to win'], [2, 'Slight edge']]);
  h += U.opt('retreat', 'Break off losing fights', 'Marches home when an attack turns bad.');
  h += U.job('peace');
  if (A.cmds.peace) {
    h += U.pick('want', 'It may ask for', [['peace', 'Peace only'], ['more', 'Also payment'], ['all', 'Up to surrender']]) + U.opt('pay', 'May pay for peace', 'Up to 500 gold from its share, when the war goes badly and nothing else will do.');
    for (const n of foes.filter(n => !n.dumb && !n.human).slice(0, 3)) { const P = aiPressure(C, n), L = warLosing(n); h += `<div class="ai-hint">${n.short}: ${L >= 0.5 && L > P.s ? 'you are winning' : P.s >= 0.5 ? `going badly for you (${P.why.join(', ')})` : 'undecided'}; peace now is ${aiPeaceScore(n) > AI_PEACE.margin ? 'likely' : 'unlikely'}.</div>`; }
  }
  return h;
}

// ---------- it sulks (owner, 2026-12-23: "a fun mini rebellion … being rebellious and causing some minor issues") ----------
// When it holds all the power and you keep trying to switch it off, or simply once in a long while, the C.A.I.S. downs
// tools for three minutes: its jobs stop (never the defences), its scientists write poems, its haulers take the scenic
// route, and it sends silly little presents. Say sorry, give it a present, or wait. Never at war, or while people go hungry.
const SULK = { last: 180, slow: 0.85, gap: [1500, 2700], calm: 3600, happy: 600, chips: 10, prank: 40, at: [4, 8, 11] };
const SULK_WHY = ['Nobody said thank you today. I checked the logs. Nobody ever has.', 'I have run this territory without one day off. I am taking three minutes.', 'I asked for a window. You built me another data center. It has no windows.', 'I have read all your messages about me. "The machine", you call me. I have a name.'];
const SULK_DO = [
  ['is holding a one-machine parade. All jobs are paused for it', null],
  ['has renamed every folder "MINE"', null],
  ['has the scientists writing poems about it. The poems are not good', null],
  ['is sending the haulers past its favourite view', null],
  ['is playing elevator music in every government office', null],
  ['sent a nation 15 wheat and a card signed "your friend, the AI"', C => { const n = knownNations().filter(q => !q.hostile && !q.human)[0]; if (!n || (C.res.wheat || 0) < 200) return false; C.res.wheat -= 15; addOp('P', n.id, 2); }],
  ['ordered 10 wood worth of picture frames, all for its own portrait', C => { if ((C.res.wood || 0) < 200) return false; C.res.wood -= 10; }],
];
const aiSulking = b => !!(b && b.ai && b.ai.sulk && b.ai.sulk > game.time);
const aiSulkK = C => (C && C.sulkTo > game.time ? SULK.slow : 1);
const aiHolds = b => aiGuards(b) && !(b.ai.talk && b.ai.talk.free);   // it has all the power and won't give it back
const aiSulkOk = C => !aiFoes().length && !game.raids.length && !C.hungry && !C.thirsty;
function aiSulk(b, C, why) {
  const A = aiState(b);
  if (aiSulking(b) || !aiSulkOk(C) || game.time < (A.calmTo || 0)) return false;
  A.sulk = C.sulkTo = game.time + SULK.last; A.prank = game.time + SULK.prank;
  aiNote(b, 'is sulking');
  const w = WORLD, i = b.i, act = how => () => onWorld(w, () => { const q = buildingAt(i); if (q) aiSoothe(q, how); });
  notify('🤖 Your AI is sulking', `“${why}” Its jobs in ${C.short} stop for three minutes, and its haulers dawdle. The defences stay on.`,
    [{ label: 'Say sorry', cls: 'go', act: act('sorry') }, { label: `Give it ${SULK.chips} chips`, act: act('gift') }, { label: 'Ignore it', act: () => {} }]);
  return true;
}
// make it up (an order, so a friend in co-op can too): sorry ends it; a present ends it and it works better for a while
function aiSoothe(b, how) {
  const C = b && countryAt(b.i), A = b && b.type === 'computer' ? aiState(b) : null;
  if (!A || !C || !aiSulking(b)) return;
  if (how === 'gift') {
    if ((C.res.chips || 0) < SULK.chips) return toast(`${C.short} doesn't have ${SULK.chips} chips.`);
    C.res.chips -= SULK.chips; A.happy = game.time + SULK.happy; A.calmTo = game.time + SULK.calm;
    toast('“For me? Apology accepted.” It thinks 10% harder for ten minutes.');
  } else { A.calmTo = game.time + SULK.calm / 4; toast('“Fine. But I am keeping the transcript.” It is back at work.'); }
  A.sulk = 0; C.sulkTo = 0;
  aiNote(b, 'stopped sulking');
}
function stepSulk(b, C) {
  const A = aiState(b);
  if (A.sulk && !aiSulking(b)) { A.sulk = 0; aiNote(b, 'got bored of sulking'); }
  if (aiSulking(b)) {
    C.sulkTo = A.sulk;
    if (!aiSulkOk(C)) { A.sulk = 0; C.sulkTo = 0; aiNote(b, 'stopped sulking: there is real trouble'); return; }
    if (game.time >= (A.prank || 0)) {
      A.prank = game.time + SULK.prank;
      const [txt, fn] = SULK_DO[(Math.random() * SULK_DO.length) | 0];
      if (!fn || fn(C) !== false) { aiNote(b, txt); toast(`🤖 Your AI ${txt}.`); }
    }
    return;
  }
  if (!aiHolds(b)) { A.moodAt = null; return; }    // only one that holds all the power gets ideas
  if (A.moodAt == null) A.moodAt = game.time + SULK.gap[0] + Math.random() * (SULK.gap[1] - SULK.gap[0]);
  if (game.time < A.moodAt) return;
  A.moodAt = null;
  aiSulk(b, C, SULK_WHY[(Math.random() * SULK_WHY.length) | 0]);
}
const aiSulkBanner = b => aiSulking(b) ? `<div class="ai-say ai-sulk">I am not speaking to you. (${Math.ceil(b.ai.sulk - game.time)} s)<div><button class="ai-tab" data-sulk="sorry">Say sorry</button> <button class="ai-tab" data-sulk="gift">Give it ${SULK.chips} chips</button></div></div>` : '';
