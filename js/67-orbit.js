'use strict';
// Game Trial · js/67-orbit.js · 2.0: war between worlds: cruisers and landers, the battle for an orbit, holding it, landing from it.
// Part 67 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (design "go" on techs.html, "Orbital Warships", 2026-12-24): first the orbit, then the ground. The crossing takes 3 to 6 minutes
// and a space telescope sees it leave; the battle for the orbit takes about a minute, with one choice at the start; whoever holds the
// orbit lets no enemy rocket land or leave, and strikes one building every 2 minutes; then the landers come down. The nations do the same
// from Normal up, never on Peaceful. (Every other number is the AI's.)
// game.orbit = { F: fleets { id, s: side, cr, la, w: orbit it lies in, to, t0, T, how, men }, B: battles { w, a, b, t, how }, wreck: { w: until }, seq }
// =====================================================================================================
const ORB = {
  cr: { iron: 300, chips: 40 }, la: { iron: 150, chips: 10 }, men: 200, max: 12, cross: [180, 360], battle: 60, hit: 0.009,
  how: { off: { give: 0.75, take: 0.55, name: 'Stand off', what: 'safer and slower' }, close: { give: 1.25, take: 1.25, name: 'Close in', what: 'quick and costly' }, break: { give: 0.7, take: 1.6, name: 'Break through', what: 'gets the landers down, whatever it costs' } },
  strike: 120, silo: 0.0035, aa: 0.002, mend: 0.01, wreck: 600, lose: 0.05, weary: 420, garrison: 0.22,
  aiEvery: 240, aiMax: 4, aiGap: 1500, aiStay: 300, aiStrike: 60,
};
const orb = () => game.orbit || (game.orbit = { F: [], B: [], wreck: {}, seq: 0 });
const orbAt = (w, s = null) => (game.orbit ? game.orbit.F.filter(F => !F.done && F.w === w && F.to == null && (s == null || F.s === s)) : []);
const orbCount = (n, word) => `${navN(n)} ${word}${navN(n) === 1 ? '' : 's'}`;
const orbName = s => (s ? game.nations[s - 1].full : 'You');
// who holds the orbit of world w: the side with cruisers there, if nobody fights for it; null: nobody
function orbHolder(w) { if (!game.orbit) return null; if (game.orbit.B.some(B => B.w === w)) return null; const F = orbAt(w).filter(q => q.cr > 0.01).sort((a, b) => b.cr - a.cr)[0]; return F ? F.s : null; }
const orbShut = (w, s = 0) => { const h = orbHolder(w); return h != null && h !== s && navFoe(h, s); };   // closed to side s
const orbWreck = w => !!(game.orbit && game.orbit.wreck[w] > game.time);
function orbBuild(n, k) {                            // an order (MP_ORDERS)
  const st = game.orbitals.find(q => q.n === n && q.dock && q.nation == null); if (!st || !visOn('orbitalwar') || !ORB[k]) return false;
  const O = orb(), w = stW(st); let F = orbAt(w, 0)[0]; if (F && F.cr + F.la >= ORB.max) { toast(`${ORB.max} ships are as many as this station can look after.`); return false; }
  if (orbShut(w)) { toast('An enemy fleet lies in this orbit.'); return false; }
  const C = onWorld(w, () => liveCountry(st.home)), miss = C && missingFor(ORB[k], C); if (!C || miss) { toast(C ? helpStock(w, C, ORB[k], k === 'cr' ? 'The cruiser' : 'The lander') : 'Its territory is gone.'); return false; }
  for (const r in ORB[k]) C.res[r] -= ORB[k][r]; if (!F) { F = { id: ++O.seq, s: 0, w, cr: 0, la: 0 }; O.F.push(F); } F[k]++; return true;
}
const orbTime = (a, b) => (WORLDS[a].star || WORLDS[b].star ? Math.max(ORB.cross[0], starLeg(a, b)) : clamp(120 + worldGap(a, b) * 1.6, ...ORB.cross)) / (visOn('pulsar') ? 1.25 : 1);
// an order: this fleet crosses to world w; landers take soldiers aboard from the garrisons of the world they leave
function orbSend(id, w, how = 'close') {
  const F = orb().F.find(q => q.id === id && !q.s && !q.done && q.to == null); if (!F || F.w === w || !ORB.how[how]) return false;
  if (orb().B.some(B => B.w === F.w)) { toast('It is fighting.'); return false; }
  F.men = F.men || 0;
  onWorld(F.w, () => { let want = Math.max(0, navN(F.la) * ORB.men - F.men); for (const b of garrisons().sort((p, q) => (q.units || 0) - (p.units || 0))) { const k = Math.min(want, Math.floor((b.units || 0) * 0.9)); if (k > 0) { b.units -= k; F.men += k; want -= k; } } });
  F.to = w; F.t0 = game.time; F.T = orbTime(F.w, w); F.how = how; toast(`Your fleet leaves for ${WORLDS[w].name}: ${Math.round(F.T / 60 * 10) / 10} minutes${navN(F.la) ? `, with ${fmtNum(F.men)} soldiers aboard` : ''}.`); evLog('🚀', `Your war fleet left for ${WORLDS[w].name}`); return true;
}
function orbBack(w) { const B = orb().B.find(q => q.w === w && (q.a === 0 || q.b === 0)); if (!B) return false; B.back = 0; toast('Your ships pull back.'); return true; }   // an order
function orbStrike(w, x, y) {                        // an order: one building from above, every 2 minutes
  const F = orbAt(w, 0).find(q => q.cr > 0.5); if (!F || orbHolder(w) !== 0) { toast('You don\'t hold this orbit.'); return false; }
  const left = ORB.strike - (game.time - (F.stT ?? -1e9)); if (left > 0) { toast(`The cruisers take aim: ${Math.ceil(left)} seconds more.`); return false; }
  return onWorld(w, () => { const i = idx(Math.floor(x), Math.floor(y)), n = nationAt(i); if (!n || !n.hostile || n.human) { toast('Aim at the land of a nation you are at war with.'); return false; } F.stT = game.time; orbFire(x, y, -1); return true; });
}
function orbFire(x, y, ai) { orbFire.L = (orbFire.L || []).filter(q => game.time - q.t < 3); orbFire.L.push({ w: WORLD, x, y, t: game.time, ai }); for (let k = 0; k < 4; k++) explode(x + (k ? Math.cos(k * 2.1) * 0.8 : 0), y + (k ? Math.sin(k * 2.1) * 0.8 : 0), { w: 'shell', nuke: false, ai, at: game.time }); }
// an order: the landers go down here; their soldiers take a foothold and fight on as in any war
function orbLand(w, t) {
  const F = orbAt(w, 0).find(q => q.la > 0.5 && q.men >= 1); if (!F) { toast('No soldiers in this orbit.'); return false; }
  if (orbShut(w)) { toast('An enemy holds this orbit.'); return false; }
  return onWorld(w, () => {
    if (!isLand(t) || biome[t] === POLAR && !WORLDS[w].star) { toast('Pick open land.'); return false; } let n = nationAt(t); if (owner[t]) { const L = garrisons()[0]; if (!L) { toast('There is no base or fortress here to take them in.'); return false; } L.units = (L.units || 0) + F.men; orbDown(F, w, t); toast(`${fmtNum(Math.floor(F.men0))} soldiers have landed.`); return true; }
    let foe = n; if (!foe) { let bd = 30; for (const m of game.nations) { if (!m.alive || !m.hostile) continue; for (let dy = -28; dy <= 28; dy += 2) for (let dx = -28; dx <= 28; dx += 2) { const x = t % W + dx, y = ((t / W) | 0) + dy; if (inb(x, y) && aiOf[idx(x, y)] === m.id + 1 && Math.hypot(dx, dy) < bd) { bd = Math.hypot(dx, dy); foe = m; } } } }
    if (!foe) { toast('There is no enemy near that place.'); return false; } if (!foe.hostile || foe.human) { toast(`You are not at war with ${foe.short}.`); return false; }
    // a free tile to stand on, next to their land
    let best = -1, bd = 1e9; const x0 = t % W, y0 = (t / W) | 0; for (let dy = -34; dy <= 34; dy++) for (let dx = -34; dx <= 34; dx++) { const x = x0 + dx, y = y0 + dy, d = dx * dx + dy * dy; if (d >= bd || !inb(x, y)) continue; const i = idx(x, y); if (!isLand(i) || aiOf[i] || owner[i] || biome[i] === POLAR || starLock(i)) continue; if (DIRS8.some(([a, b]) => inb(x + a * 3, y + b * 3) && aiOf[idx(x + a * 3, y + b * 3)] === foe.id + 1)) { bd = d; best = i; } }
    if (best < 0) { toast('No free ground near enough to land on.'); return false; }
    let C = game.countries.find(c => c.alive && c.tiles && Math.hypot(c.lx - x0, c.ly - y0) < 40); if (!C) { const k = game.countries.length; arrive({ tx: best % W + 0.5, ty: ((best / W) | 0) + 0.5, n: 20, kit: { iron: 60, stone: 60, wood: 40, wheat: 80 } }, true); C = game.countries[k] && liveCountry(game.countries[k].id) || countryAt(best); }
    if (!C) { toast('The landing failed.'); return false; }
    const lx = best % W + 0.5, ly = ((best / W) | 0) + 0.5; let O = 0; for (let i = 0; i < N; i++) if (aiOf[i] === foe.id + 1) O++;
    game.attacks.push({ id: attackId++, nation: foe.id, tx: t % W + 0.5, ty: ((t / W) | 0) + 0.5, units: F.men, coming: 0, start: F.men, work: 0, lx, ly, country: C.id, far: false, beach: best, orb: 1, pool: w ? Math.min(foe.units, Math.max(20, O * ORB.garrison)) : null });
    orbDown(F, w, best); foe.hitAt = game.time; toast(`${fmtNum(Math.floor(F.men0))} soldiers come down in fire near ${foe.short}'s land.`); evLog('🪖', `Your soldiers landed on ${WORLDS[w].name}`, lx, ly, w); return true;
  });
}
function orbDown(F, w, t) { F.men0 = F.men; F.men = 0; orbDown.L = (orbDown.L || []).filter(q => game.time - q.t < 8); orbDown.L.push({ w, x: t % W + 0.5, y: ((t / W) | 0) + 0.5, t: game.time, n: Math.min(5, navN(F.la)) }); }

// ---------- every step (with the home world) ----------
let orbT = 0;
function orbStep(dt) {
  if (!game.orbit && !(MODE().war && game.nations.some(n => n.R && n.R.has('orbitalwar')))) return;
  orbT += dt; if (orbT < 0.5) return; const T = orbT; orbT = 0; orbStep2(T);
}
function orbStep2(T) {
  const O = orb(), t = game.time;
  for (const F of O.F) {
    if (F.done) continue; if (F.s && (!game.nations[F.s - 1] || !game.nations[F.s - 1].alive)) { F.done = 1; continue; }
    if (F.to != null) { if (t - F.t0 < F.T) continue; F.w = F.to; F.to = null; orbArrive(F); continue; }
    // mending beside a docking station; the ground wears down whoever lies above it uninvited
    if (!O.B.some(B => B.w === F.w)) { if (F.s ? !F.w : !!dockOf(F.w)) for (const k of ['cr', 'la']) if (F[k] < navN(F[k])) { F[k] = Math.min(navN(F[k]), F[k] + ORB.mend * T); break; } orbGround(F, T); }
    if (F.cr < 0.02) F.cr = 0; if (F.la < 0.02) F.la = 0; if (!F.cr && !F.la) { F.done = 1; if (!F.s) notify('🚀 A war fleet is lost', `Nothing is left of your ships over ${WORLDS[F.w].name}.`); }
  }
  for (const B of O.B) orbFight(B, T);
  if (O.B.some(B => B.done)) O.B = O.B.filter(B => !B.done); if (O.F.some(F => F.done)) O.F = O.F.filter(F => !F.done);
  // two fleets of one side in one orbit are one
  for (const F of O.F) for (const G2 of O.F) if (F !== G2 && !F.done && !G2.done && F.s === G2.s && F.w === G2.w && F.to == null && G2.to == null && F.id < G2.id) { F.cr += G2.cr; F.la += G2.la; F.men = (F.men || 0) + (G2.men || 0); if (G2.job && !F.job) F.job = G2.job; G2.done = 1; }
  if (O.F.some(F => F.done)) O.F = O.F.filter(F => !F.done);
  // a nation whose worlds you hold from above tires of the war; nothing grows on them (js/21 growOutpost)
  for (const n of game.nations) if (n.alive && n.hostile && WORLDS.some(P => (P.id === 0 || n.outposts && n.outposts[P.id]) && orbHolder(P.id) === 0)) n.lost = (n.lost || 0) + Math.max(1, n.units * 0.6) * T / ORB.weary;
  orbNations(T);
}
function orbArrive(F) {
  const O = orb(), foes = orbAt(F.w).filter(q => q !== F && navFoe(q.s, F.s) && (q.cr > 0 || q.la > 0)); const wn = WORLDS[F.w].name;
  if (!foes.length) { if (!F.s) notify(`🚀 Your fleet holds the orbit of ${wn}`, `No enemy rocket lands there or leaves. ${navN(F.la) && F.men >= 1 ? 'Go there and choose where the landers come down.' : 'Every 2 minutes your cruisers can strike one building from above.'}`, [{ label: 'Go there', cls: 'go', act: () => viewWorld(F.w) }]); else if (F.job) notify(`🚨 ${game.nations[F.s - 1].short} holds the orbit of ${wn}`, `No rocket of yours lands there or leaves until their ships are gone. Missile silos and air defenses on the ground wear them down.`, [{ label: 'Go there', act: () => viewWorld(F.w) }]); return; }
  O.B.push({ w: F.w, a: F.s, b: foes[0].s, t: 0, how: F.how || 'close', bh: 'close' }); const mine = F.s === 0 || foes[0].s === 0;
  if (mine) { notify(`⚔ Battle over ${wn}`, `${F.s ? game.nations[F.s - 1].short + '\'s' : 'Your'} fleet has arrived, and the orbit is not empty.`, [{ label: 'Watch', cls: 'go', act: () => orbWatch(F.w) }]); }
}
function orbFight(B, T) {
  B.t += T; const O = orb(), A = orbAt(B.w, B.a), D = orbAt(B.w, B.b), sum = L => L.reduce((a, F) => a + F.cr, 0), a = sum(A), d = sum(D), ha = ORB.how[B.how], hd = ORB.how[B.bh || 'close'];
  const pow = s => 1 + 0.15 * (navTech(s).has('qca') ? 1 : 0) + 0.15 * (navTech(s).has('shielding') ? 1 : 0), base = s => (s === 0 && dockOf(B.w) ? 0.6 : 0);   // the docking station's guns help
  const hurt = (L, x) => { for (const F of L) { const k = F.cr > 0 ? 'cr' : 'la'; F[k] = Math.max(0, F[k] - x / L.length); if (F.men && k === 'la') F.men = Math.min(F.men, Math.ceil(F.la) * ORB.men); } };
  hurt(D, ORB.hit * T * (a + base(B.a)) * ha.give * hd.take * pow(B.a) / pow(B.b)); hurt(A, ORB.hit * T * (d + base(B.b)) * hd.give * ha.take * pow(B.b) / pow(B.a));
  if (B.how === 'break' && B.t > 20 && !B.through) { B.through = 1; const F = A.find(q => q.la > 0.5 && q.men >= 1); if (F && !B.a) { const s = onWorld(B.w, () => { let t = -1; for (let i = 0; i < N && t < 0; i++) if (aiOf[i] === B.b + 0 && B.b) t = i; return t; }); if (s >= 0) orbLand(B.w, s); } }
  const gone = L => !L.length || L.every(F => F.cr < 0.02 && F.la < 0.02); let win = null;
  if (B.back != null) { const L = B.back === B.a ? A : D; for (const F of L) { F.to = F.s ? 0 : (game.orbitals.find(st => st.dock && st.nation == null) ? stW(game.orbitals.find(st => st.dock && st.nation == null)) : 0); F.t0 = game.time; F.T = F.w === F.to ? 30 : orbTime(F.w, F.to); F.job = null; F.how = 'off'; } win = B.back === B.a ? B.b : B.a; }
  else if (gone(A) || sum(A) < 0.02) win = B.b; else if (gone(D) || sum(D) < 0.02) win = B.a; else if (B.t > ORB.battle * 2.5) { B.back = a < d ? B.a : B.b; return; }
  if (win == null) { if (B.b || B.a) for (const s of [B.a, B.b]) if (s && B.back == null) { const L = s === B.a ? A : D, me = sum(L), he = s === B.a ? d : a; if (me < he * 0.35 && me < (B['s' + s] = B['s' + s] || me) * 0.5) B.back = s; } return; }
  B.done = 1; O.wreck[B.w] = game.time + ORB.wreck; for (const F of [...A, ...D]) if (F.s !== win && F.to == null && F.cr < 0.02) F.done = 1;
  const wn = WORLDS[B.w].name; if (B.a === 0 || B.b === 0) { notify(win === 0 ? `🏅 The orbit of ${wn} is yours` : `💥 The orbit of ${wn} is lost`, win === 0 ? `The enemy is beaten. For ${ORB.wreck / 60} minutes the wreckage makes every rocket over ${wn} a little risky.` : 'What is left of your ships is on its way home. Build more at your docking station before you try again.', [{ label: 'Go there', act: () => viewWorld(B.w) }]); evLog(win === 0 ? '🏅' : '💥', win === 0 ? `Your fleet won the battle over ${wn}` : `Your fleet was beaten over ${wn}`); }
}
function orbGround(F, T) {                           // silos and air defenses on the ground reach low orbit
  if (!worldData[F.w] && F.w !== WORLD) return; let p = 0; onWorld(F.w, () => { for (const b of game.buildings) { if ((b.type !== 'silo' && b.type !== 'airdef') || underway(b) || isRuin(b)) continue; const s = aiOf[b.i] || (owner[b.i] ? 0 : -1); if (s >= 0 && s !== F.s && navFoe(s, F.s)) p += b.type === 'silo' ? ORB.silo : ORB.aa; } });
  if (p) { p = Math.min(p, 0.03); F[F.cr > 0.01 ? 'cr' : 'la'] -= p * T; F.gunT = game.time; }
}
// ---------- the nations ----------
let orbNT = 0;
function orbNations(T) {
  orbNT += T; if (orbNT < 5) return; const D = orbNT; orbNT = 0; const O = orb(), M = MODE(); if (!M.war) return;
  for (const n of game.nations) {
    if (!n.alive || n.dumb || n.human || !n.tiles || !n.R.has('orbitalwar')) continue; const s = n.id + 1, L = O.F.filter(F => F.s === s && !F.done), have = L.reduce((a, F) => a + navN(F.cr), 0);
    n.orbT = (n.orbT || 0) + D; if (have < ORB.aiMax * Math.min(1.5, M.army) && n.orbT > ORB.aiEvery && (n.iron || 0) > 600) { n.orbT = 0; n.iron -= 300; const F = L.find(q => q.w === 0 && q.to == null); if (F) F.cr++; else O.F.push({ id: ++O.seq, s, w: 0, cr: 1, la: 0 }); }
    for (const F of L) {
      if (F.job) { if (F.to != null || O.B.some(B => B.w === F.w)) continue; F.job.t += D; if (F.job.t > (F.job.st = F.job.st || 0) + ORB.aiStrike * 2 && navFoe(s, 0)) { F.job.st = F.job.t; orbAiStrike(F, s); } if (F.job.t > ORB.aiStay || !n.hostile || F.cr < 0.8) { F.job = null; F.to = 0; F.t0 = game.time; F.T = orbTime(F.w, 0); F.how = 'off'; if (n.hostile) toast(`${n.short}'s war fleet leaves the orbit of ${WORLDS[F.w].name}.`); } continue; }
      if (F.w || F.to != null || !n.hostile || M.aggr < 1 || F.cr < 2 || treaty('truce', n.id) || game.time - (n.orbAt ?? -1e9) < ORB.aiGap / M.aggr || Math.random() > 0.2) continue;
      const W2 = WORLDS.filter(P => P.id && !P.star && worldData[P.id] && onWorld(P.id, () => game.countries.some(c => c.alive && c.tiles))); if (!W2.length) continue;
      const P = W2[(Math.random() * W2.length) | 0]; n.orbAt = game.time; F.to = P.id; F.t0 = game.time; F.T = orbTime(0, P.id); F.how = 'close'; F.job = { t: 0 };
      if (visScope()) notify(`🚨 A war fleet has left for ${P.name}`, `Your Space Telescope saw it: ${orbCount(F.cr, 'cruiser')} of ${n.full}, there in ${Math.round(F.T / 60 * 10) / 10} minutes. Send your own fleet, or build missile silos and air defenses on ${P.name}.`, [{ label: 'Go there', act: () => viewWorld(P.id) }]); else notify(`🚨 Lights over ${P.name}`, `People on ${P.name} report many small lights that don't belong to us. Something is coming.`, [{ label: 'Go there', act: () => viewWorld(P.id) }]);
    }
  }
}
function orbAiStrike(F, s) { onWorld(F.w, () => { const L = game.buildings.filter(b => owner[b.i] && !underway(b) && b.type !== 'settlement'); if (!L.length) return; const b = L[(Math.random() * L.length) | 0]; orbFire(b.i % W + 0.5, ((b.i / W) | 0) + 0.5, s - 1); }); if (viewW !== F.w) toast(`${game.nations[s - 1].short}'s cruisers struck a building on ${WORLDS[F.w].name}.`); }

// ---------- what you see and tap ----------
const orbShips = F => [F.cr ? orbCount(F.cr, 'cruiser') : '', F.la ? orbCount(F.la, 'lander') : ''].filter(Boolean).join(' and ') || 'no ships';
function orbRows(st, w, rows, again) {               // the war fleet in the dock's window (js/64 dockWindow)
  const F = orbAt(w, 0)[0], n = st.n, hurt = F && (F.cr < navN(F.cr) - 0.01 || F.la < navN(F.la) - 0.01);
  rows.push({ ic: '⚔', name: 'War fleet', dt: F ? `${orbShips(F)} here${hurt ? ', being mended' : ''}.` : 'No warships here yet.', btns: F ? [{ label: 'Send…', cls: 'go', act: () => orbAsk(F) }] : [] });
  for (const q of orb().F.filter(q => !q.s && q.to != null)) rows.push({ ic: '🚀', name: `On its way to ${WORLDS[q.to].name}`, dt: `${orbShips(q)}, there in ${Math.max(1, Math.ceil((q.T - game.time + q.t0) / 60))} min.` });
  rows.push({ ic: '🚀', name: 'Cruiser', dt: `Fights for the orbit of a world.<br><b>Costs ${costText(ORB.cr)}</b>`, btns: [{ label: 'Build', cls: 'go', act: again(() => orbBuild(n, 'cr')) }] }, { ic: '🪖', name: 'Lander', dt: `Carries ${ORB.men} soldiers down to a world.<br><b>Costs ${costText(ORB.la)}</b>`, btns: [{ label: 'Build', cls: 'go', act: again(() => orbBuild(n, 'la')) }] });
}
function orbAsk(F) {
  const L = WORLDS.filter(P => P.id !== F.w && (P.id === 0 || worldData[P.id] || asleep[P.id])), who = w => { const h = orbHolder(w); return h == null ? 'nobody holds its orbit' : h ? `${game.nations[h - 1].short} holds its orbit` : 'you hold its orbit'; };
  if (!L.length) return showModal('<div class="md-title">Send the war fleet</div><div class="md-body">There is nowhere to send it yet: settle another world first. Until then it guards this orbit.</div>', [{ label: 'Close', act: () => {} }]);
  sheetModal('Send the war fleet', `${orbCount(F.cr, 'cruiser')}${navN(F.la) ? `, ${orbCount(F.la, 'lander')} for ${navN(F.la) * ORB.men} soldiers` : ''}. The other side sees you coming if it has a space telescope.`, L.map(P => ({ ic: P.id === 0 ? '🌍' : P.id === 1 ? '🌕' : P.id === 2 ? '🔴' : '🌌', name: P.id ? P.name[0].toUpperCase() + P.name.slice(1) : 'Your home world', dt: `${Math.round(orbTime(F.w, P.id) / 6) / 10} minutes · ${who(P.id)}`, btns: [{ label: 'Choose', cls: 'go', act: () => orbHow(F, P.id) }] })));
}
function orbHow(F, w) { const h = orbHolder(w); if (h == null || h === 0) return orbSend(F.id, w, 'close'); showModal(`<div class="md-title">How do you attack?</div><div class="md-body">${game.nations[h - 1].full} lies in the orbit of ${WORLDS[w].name} with ${orbCount(orbAt(w, h).reduce((a, q) => a + q.cr, 0), 'cruiser')}. You can pull back at any time.</div>`, Object.keys(ORB.how).map(k => ({ label: `${ORB.how[k].name}: ${ORB.how[k].what}`, cls: k === 'close' ? 'go' : '', act: () => orbSend(F.id, w, k) }))); }
let orbAim = null;                                   // 'strike' or 'land': what the next tap on the ground means
function orbHint() {                                 // a bar at the bottom of the screen while you hold the orbit of the world you look at
  if (orbHint.w !== WORLD) { orbHint.w = WORLD; orbAim = null; }
  let el = $('orbit-hint'); const F = game.orbit && !CUT.on ? orbAt(WORLD, 0).find(q => q.cr > 0.5 || q.men >= 1) : null, B = game.orbit && game.orbit.B.find(q => q.w === WORLD && (q.a === 0 || q.b === 0));
  const hot = F && (B || game.nations.some(n => n.alive && n.hostile && (WORLD === 0 || n.outposts && n.outposts[WORLD])) || F.men >= 1); if (orbAim === 'land' && !(F && F.men >= 1)) orbAim = null; if (!hot && !B) { if (el) el.remove(); orbAim = null; return; }
  const left = F ? Math.max(0, Math.ceil(ORB.strike - (game.time - (F.stT ?? -1e9)))) : 0, key = [WORLD, !!B, orbAim, left > 0 ? left : 0, F && Math.floor(F.men || 0)].join(); if (el && el.dataset.k === key) return;
  if (!el) { el = document.createElement('div'); el.id = 'orbit-hint'; document.body.appendChild(el); el.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; if (a === 'watch') orbWatch(WORLD); else { orbAim = orbAim === a ? null : a; if (orbAim) aimOnly('orbit'); el.dataset.k = ''; orbHint(); } }); } el.dataset.k = key;
  el.innerHTML = B ? '<span>⚔ Battle in orbit</span><button data-a="watch">Watch</button>' : `<span>${orbAim === 'strike' ? `${say('Click', 'Tap')} an enemy building` : orbAim === 'land' ? `${say('Click', 'Tap')} where the landers come down` : 'You hold this orbit'}</span>${orbAim ? '<button data-a="' + orbAim + '">Cancel</button>' : `${F.cr > 0.5 ? `<button data-a="strike">${left ? `Strike in ${left} s` : 'Strike'}</button>` : ''}${F.men >= 1 && navN(F.la) ? `<button data-a="land">Land ${fmtNum(F.men)}</button>` : ''}`}`;
}
function orbTap(x, y) { if (!orbAim) return false; const t = tileAtScreen(x, y); if (t < 0) { orbAim = null; orbHint(); return true; } const [wx, wy] = toWorld(x, y), ok2 = orbAim === 'strike' ? orbStrike(WORLD, wx, wy) : orbLand(WORLD, t); if (ok2) orbAim = null; orbHint(); return true; }
// the battle, on a view of its own over the curve of the planet
let orbWin = null;
function orbWatch(w) {
  const old = $('orbit-battle'); if (old) old.remove(); const el = document.createElement('div'); el.id = 'orbit-battle'; el.innerHTML = '<canvas></canvas><div class="ob-top"></div><div class="ob-btns"><button data-a="back">Pull back</button><button data-a="x">Close</button></div>'; document.body.appendChild(el); orbWin = { w, el, seed: (game.time * 7) | 0, shots: [] };
  el.addEventListener('click', e => { const a = e.target.dataset && e.target.dataset.a; if (a === 'back') orbBack(w); else if (a === 'x') { el.remove(); orbWin = null; } }); requestAnimationFrame(orbPaint);
}
function orbPaint() {
  const Q = orbWin; if (!Q || !Q.el.isConnected) return; const c = Q.el.firstChild, r = c.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(r.width * D)) { c.width = Math.round(r.width * D); c.height = Math.round(r.height * D); } const g = c.getContext('2d'), X = r.width, Y = r.height, t = performance.now() / 1000; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#04060d'; g.fillRect(0, 0, X, Y);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.2 + 0.6 * hash2(k, 3, Q.seed)})`; g.fillRect(hash2(k, 1, Q.seed) * X, hash2(k, 2, Q.seed) * Y * 0.8, 1.3, 1.3); }
  const P = WORLDS[Q.w], col = Q.w === 0 ? ['#2f6fb0', '#0c2c52'] : Q.w === 1 ? ['#b9b9b5', '#4c4c4e'] : Q.w === 2 ? ['#c06d45', '#5a2c1c'] : [`rgb(${P.map.d[0].join(',')})`, `rgb(${P.map.d[1].map(v => v * 0.5 | 0).join(',')})`], R = X * 1.15, cy = Y * 0.72 + R, G1 = g.createRadialGradient(X * 0.22, cy - R * 0.92, R * 0.05, X * 0.45, cy - R * 0.5, R * 0.95); G1.addColorStop(0, col[0]); G1.addColorStop(1, col[1]);
  g.save(); g.shadowColor = Q.w === 1 ? 'rgba(200,200,210,0.4)' : 'rgba(110,180,255,0.9)'; g.shadowBlur = 34; g.fillStyle = G1; g.beginPath(); g.arc(X / 2, cy, R, 0, 6.283); g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(X / 2, cy, R, 0, 6.283); g.clip(); for (let k = 0; k < 60; k++) { const x = ((hash2(k, 5, Q.seed) * 1.6 * X + t * 3) % (X * 1.6)) - X * 0.3, y = Y * 0.74 + hash2(k, 6, Q.seed) * Y * 0.3 + (x - X / 2) ** 2 / (2 * R), s = (6 + hash2(k, 7, Q.seed) * 34) * X / 390; g.fillStyle = Q.w === 0 ? (k % 3 ? 'rgba(90,140,70,0.35)' : 'rgba(255,255,255,0.3)') : k % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.09)'; g.beginPath(); g.ellipse(x, y, s, s * 0.32, 0, 0, 6.283); g.fill(); } g.restore();
  const B = orb().B.find(q => q.w === Q.w), side = (s, L) => { const F = orbAt(Q.w, s); return { s, cr: navN(F.reduce((a, q) => a + q.cr, 0)), la: navN(F.reduce((a, q) => a + q.la, 0)), L }; }, sides = B ? [side(B.a === 0 || B.b !== 0 ? B.a : B.b, 1), side(B.a === 0 || B.b !== 0 ? B.b : B.a, 0)] : [side(0, 1)]; const pts = [[], []];
  sides.forEach((S, j) => { const n = Math.min(12, S.cr + S.la); for (let k = 0; k < n; k++) { const row = Math.floor(k / 4), u = (k % 4) - 1.5, x = S.L ? X * (0.27 - row * 0.11) + Math.sin(t * 0.7 + k) * 5 : X * (0.73 + row * 0.11) + Math.sin(t * 0.6 + k * 2) * 5, y = Y * 0.42 + u * Y * 0.115 + Math.cos(t * 0.9 + k * 1.3) * 5; pts[j].push([x, y]); orbShip(g, x, y, S.L ? 0 : Math.PI, k < S.cr, S.s ? '#ff7a5a' : '#8fd0ff', X / 390 * 1.25); } });
  if (B) { if (Math.random() < 0.35 && pts[0].length && pts[1].length) { const j = Math.random() < 0.5 ? 0 : 1, a = pts[j][(Math.random() * pts[j].length) | 0], b = pts[1 - j][(Math.random() * pts[1 - j].length) | 0]; Q.shots.push({ a, b, t, j }); } Q.shots = Q.shots.filter(s => t - s.t < 0.55); g.globalCompositeOperation = 'lighter';
    for (const s of Q.shots) { const u = (t - s.t) / 0.55; g.strokeStyle = s.j === 0 === (sides[0].s === 0) ? `rgba(130,215,255,${1 - u})` : `rgba(255,140,90,${1 - u})`; g.lineWidth = 2.4 * (1 - u) + 0.6; g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.b); g.stroke(); const q = g.createRadialGradient(s.b[0], s.b[1], 0, s.b[0], s.b[1], 20 * (0.4 + u)); q.addColorStop(0, `rgba(255,235,190,${1 - u})`); q.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = q; g.fillRect(s.b[0] - 30, s.b[1] - 30, 60, 60); } g.globalCompositeOperation = 'source-over'; }
  const nm = S => `<b style="color:${S.s ? '#ff9a80' : '#9fd8ff'}">${S.s ? game.nations[S.s - 1].short : 'You'}</b> ${orbCount(S.cr, 'cruiser')}${S.la ? `, ${orbCount(S.la, 'lander')}` : ''}`; const top = Q.el.children[1], h = B ? `<div>${nm(sides[0])}</div><div class="mid">over ${P.name}</div><div>${nm(sides[1])}</div>` : `<div class="mid">${sides[0].cr + sides[0].la ? `The orbit of ${P.name} is yours.` : `The battle over ${P.name} is over.`}</div>`; if (top.innerHTML !== h) top.innerHTML = h; Q.el.querySelector('[data-a=back]').hidden = !B || B.a !== 0 && B.b !== 0; requestAnimationFrame(orbPaint);
}
function orbShip(g, x, y, a, war, glow, s) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const e = g.createLinearGradient(-16, 0, -38, 0); e.addColorStop(0, glow); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.beginPath(); g.moveTo(-15, -3); g.lineTo(-36 - Math.random() * 4, 0); g.lineTo(-15, 3); g.fill(); g.strokeStyle = '#10161e'; g.lineWidth = 1;
  if (war) { const b = g.createLinearGradient(0, -8, 0, 8); b.addColorStop(0, '#dfe7ee'); b.addColorStop(0.5, '#8d9aa8'); b.addColorStop(1, '#3c4754'); g.fillStyle = b; g.beginPath(); g.moveTo(24, 0); g.lineTo(9, -5); g.lineTo(-7, -6); g.lineTo(-15, -10); g.lineTo(-17, -4); g.lineTo(-17, 4); g.lineTo(-15, 10); g.lineTo(-7, 6); g.lineTo(9, 5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#2b3541'; g.fillRect(-4, -8.5, 9, 3); g.fillRect(-4, 5.5, 9, 3); g.fillStyle = glow; g.fillRect(4, -1, 7, 2); }
  else { g.fillStyle = '#b8a57e'; g.beginPath(); g.roundRect(-13, -8, 25, 16, 6); g.fill(); g.stroke(); g.fillStyle = '#4a3f2c'; g.fillRect(-7, -8, 3, 16); g.fillRect(2, -8, 3, 16); g.fillStyle = glow; g.beginPath(); g.arc(9, 0, 2, 0, 6.283); g.fill(); } g.restore();
}
function drawOrbitWar(z) {                           // from the ground: the beam of a strike, landers coming down; on the solar map: rings and fleets
  if (!game.orbit) return; const t = game.time;
  for (const q of orbFire.L || []) { if (q.w !== WORLD) continue; const u = t - q.t; if (u < 0 || u > 1.6) continue; const [x, y] = toScreen(q.x, q.y), a = 1 - u / 1.6; ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [k, c] of [[1.6, 'rgba(255,120,60,0.2)'], [0.6, 'rgba(255,190,120,0.55)'], [0.2, '#fff']]) { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - z * k * 0.5 + 60, -40); ctx.lineTo(x + z * k * 0.5 + 60, -40); ctx.lineTo(x + z * k * 0.4, y); ctx.lineTo(x - z * k * 0.4, y); ctx.fill(); } ctx.restore(); }
  for (const q of orbDown.L || []) { if (q.w !== WORLD) continue; const u = (t - q.t) / 5; if (u < 0 || u > 1.3) continue; for (let k = 0; k < q.n; k++) { const v = clamp(u * 1.2 - k * 0.08, 0, 1), [sx, sy] = toScreen(q.x + (k - q.n / 2) * 1.6, q.y + (k % 2) * 1.2), e = 1 - (1 - v) ** 2, x = sx + (1 - e) * 130, y = sy - (1 - e) * 420, r = Math.max(5, z * 0.5); if (v < 1) { const g = ctx.createLinearGradient(x, y, x + 60 * (1 - v), y - 150 * (1 - v)); g.addColorStop(0, 'rgba(255,190,90,0.9)'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.strokeStyle = g; ctx.lineWidth = r; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60 * (1 - v), y - 150 * (1 - v)); ctx.stroke(); } ctx.fillStyle = '#b8a57e'; ctx.strokeStyle = '#2a241a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(x - r, y - r * 0.6, r * 2, r * 1.2, r * 0.4); ctx.fill(); ctx.stroke(); } }
  if (!visZoomOK(z) || skyFar) return; const d = visShift(), at = w => { const p = w === WORLD && !WORLD ? [DISK.cx, DISK.cy] : visWorldAt(w); return toScreen(p[0] + d[0], p[1] + d[1]); };
  for (const P of WORLDS) { if (P.star) continue; const F = orbAt(P.id); if (!F.length) continue; const [x, y] = at(P.id), R = (P.id === 0 ? DISK_R0 : LOCK[P.body] ? LOCK[P.body].r() : 20) * z * 1.28 + 5, h = orbHolder(P.id), c = h == null ? '#fff' : h ? '#ff7a5a' : '#7fe0a0'; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.stroke(); pill(x, y - R - 12, `${navN(F.reduce((a, q) => a + q.cr, 0))} ⚔${game.orbit.B.some(B => B.w === P.id) ? ' battle!' : ''}`, { size: 10.5, fg: c }); }
  for (const F of game.orbit.F) { if (F.to == null || WORLDS[F.w].star || WORLDS[F.to].star || F.s && !visScope()) continue; const a = at(F.w), b = at(F.to), u = clamp((t - F.t0) / F.T, 0, 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); ctx.setLineDash([3, 5]); ctx.strokeStyle = F.s ? 'rgba(255,122,90,0.8)' : 'rgba(159,216,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]); orbShip(ctx, x, y, Math.atan2(b[1] - a[1], b[0] - a[0]), true, F.s ? '#ff7a5a' : '#8fd0ff', 0.6); }
}
const orbSave = () => (game.orbit && (game.orbit.F.length || game.orbit.B.length) ? game.orbit : undefined);
function orbLoad(d) { game.orbit = d ? { F: [], B: [], wreck: {}, seq: 0, ...d } : null; orbAim = null; }
