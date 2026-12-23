'use strict';
// Game Trial · js/15-raze.js · Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down.
// Part 15 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
// Deconstructing gives back half of everything the building cost, every upgrade step included; aborting gives back
// half of the materials already delivered to the site (what was paid but never carried out goes straight back to the
// stock, and loads still on their way are set down at the nearest settlement). The refund waits at the site for a
// hauler to carry it to the nearest settlement; then a dust cloud for a few seconds, and it's gone.
// b.raze = { abort, keep (an aborted upgrade: the old building stays), stage 'haul' | 'dust', t, T, h (the yard job
// holding the refund), since }. While it's being taken down the building no longer works (see `underway`).
// ======================================================================
const RAZE = { share: 0.5, dustEvery: 0.55, giveUp: 120 };
// what a building cost, every step of its ladder (a mechanized farm: farm + irrigated farm + mechanized farm)
function paidFor(type) {
  let c = {};
  for (let t = type, k = 0; t && k < 8; k++) { c = addCost(c, CFG.buildings[t].cost); const f = CFG.buildings[t].from; t = Array.isArray(f) ? f[0] : f; }
  return c;
}
const halfOf = c => { const o = {}; for (const [r, n] of Object.entries(c || {})) { const h = Math.floor(n * RAZE.share); if (h >= 1) o[r] = h; } return o; };
// how long the crew takes: 3 s for early buildings, 4 s for industrial ones, 5 s for the space age (AI's numbers)
function razeTime(type) {
  const t = CFG.buildings[type] && CFG.buildings[type].tech, k = t && TECH[t] ? TECH[t].k / CFG.techs.length : 0;
  return k < 0.3 ? 3 : k < 0.6 ? 4 : 5;
}
// a central computer that has become a C.A.I.S. and has all the energy it can take doesn't let you switch it off
const aiGuards = b => b && b.type === 'computer' && (b.lvl || 0) >= 3 && aiState(b).energy >= 0.999;
// what the player gets back for taking this building down (or for aborting it), worked out now
function razeRefund(b, abort) {
  if (!abort) return halfOf(paidFor(b.type));
  const S = b.site, out = {};
  if (!S) return out;
  const del = {}, tot = boxSum(S.hauled || {}), k = tot > 0 ? Math.max(0, 1 - (S.pending || 0) / tot) : 1;   // loads still on a train aren't here yet
  for (const r in S.hauled || {}) del[r] = (del[r] || 0) + S.hauled[r] * k;
  for (const r in S.imported || {}) del[r] = (del[r] || 0) + S.imported[r];
  return halfOf(del);
}
// the order (also what a second player's game sends to the host)
function razeOrder(i, abort) {
  const b = buildingAt(i), C = b && owner[i] ? countryAt(i) : null;
  if (!b || !C || b.raze) return false;
  if (abort && !b.site) return false;
  if (!abort && (b.site || (aiGuards(b) && !(b.ai && b.ai.talk && b.ai.talk.free)))) return false;
  const refund = razeRefund(b, abort), keep = !!(abort && b.site.type !== b.type);
  if (abort) {
    const S = b.site, inHands = {};
    for (const v of game.cars) if (v.job && v.job.site === i && v.act === 'deliver') for (const r in v.cargo) inHands[r] = (inHands[r] || 0) + v.cargo[r];
    const left = siteHaul(S);                          // paid but never carried out: it never left the settlement
    for (const r in left) { const k = left[r] - ((S.need || {})[r] || 0) - (inHands[r] || 0); if (k > 0) C.res[r] += k; }
    for (const o of game.shipIns || []) if (o.site === i && o.to === WORLD) o.site = null;   // goods by rocket go to the stock instead
    b.site = null;
  }
  const pile = { ...refund };
  if (b.type === 'settlement' && !abort && settlementsOf(C).length > 1) {   // its share of the stock is carried away first
    for (const r in b.inv || {}) { const k = Math.min(Math.max(0, C.res[r]), b.inv[r]); if (k >= 0.5) { pile[r] = (pile[r] || 0) + k; C.res[r] -= k; } }
    b.inv = {};
  }
  b.raze = { abort: !!abort, keep, stage: 'haul', t: 0, T: razeTime(b.type), since: game.time, h: null };
  if (boxSum(pile) >= 0.5) {
    if (game.cars.some(v => v.country === C.id)) { b.raze.h = { c: C.id, at: i, res: pile, then: { type: 'stock' }, car: null, since: game.time }; game.hubJobs.push(b.raze.h); }
    else storeIn(C, pile);
  }
  if (b.units >= 1 && !keep) razeTroops(b, C);
  planCache.key = null; game.bldDirty = true; recomputeBuildings();
  floatText(i % W + 0.5, ((i / W) | 0) - 1, abort ? 'Construction aborted' : 'Being taken down', '#f0a64a');
  return true;
}
// every frame of the world: the refund is carried off, then the dust, then it's gone
function stepRaze(dt) {
  for (const b of game.buildings.slice()) {
    const R = b.raze;
    if (!R) continue;
    if (R.stage === 'haul') {
      if (!R.h) R.h = game.hubJobs.find(H => !H.done && H.at === b.i && H.then && H.then.type === 'stock') || null;   // (after a reload)
      const done = !R.h || R.h.done || boxSum(R.h.res) < 0.5 || !game.hubJobs.includes(R.h);
      if (!done && game.time - R.since > RAZE.giveUp && !(R.h.cars > 0)) {   // nobody can reach it: it goes into the stock
        const C = countryAt(b.i); if (C) storeIn(C, R.h.res); R.h.res = {}; R.h.done = true;
      }
      if (done || (R.h && R.h.done)) { R.stage = 'dust'; R.t = 0; R.puff = 0; }
      continue;
    }
    R.t += dt;
    if ((R.puff = (R.puff || 0) - dt) <= 0) { R.puff = RAZE.dustEvery; game.puffs.push({ x: b.i % W + 0.5 + (Math.random() - 0.5) * 0.6, y: ((b.i / W) | 0) + 0.5 + (Math.random() - 0.5) * 0.6, t: 0, seed: Math.random() * 6 }); }
    if (R.t >= (R.keep ? Math.min(2, R.T) : R.T)) razeDone(b);
  }
}
function razeDone(b) {
  const R = b.raze, i = b.i, C = countryAt(i), name = CFG.buildings[b.type].name;
  b.raze = null;
  if (R.keep) { floatText(i % W + 0.5, ((i / W) | 0) - 1, 'Upgrade cancelled', '#f0a64a'); recomputeBuildings(); return; }
  if (linkKind(b.type) || b.type === 'pad' || b.type === 'lpad') hubGone(b, C);
  const wasTown = b.type === 'settlement', cap0 = C ? C.cap : 0;
  removeBuilding(i);
  recomputeBuildings();
  if (wasTown && C) townGone(C, cap0);
  floatText(i % W + 0.5, ((i / W) | 0) - 1, R.abort ? `${name}: aborted` : `${name} taken down`, '#f0a64a');
}
// a settlement is gone: its people move to your other settlements with room (this territory first, then the others
// on this world); those with nowhere to go are lost. With no settlement left, the territory stays yours, empty.
function townGone(C, cap0) {
  let over = C.people - C.cap;
  if (!settlementsOf(C).length) over = C.people;
  if (over <= 0.5) return;
  C.people -= over;
  let moved = 0;
  for (const D of game.countries.filter(D => D.alive && D !== C && D.cap > D.people).sort((p, q) => (q.cap - q.people) - (p.cap - p.people))) {
    const k = Math.min(over - moved, D.cap - D.people);
    if (k > 0) { D.people += k; moved += k; }
    if (moved >= over - 0.5) break;
  }
  const lost = Math.round(over - moved);
  notify(`🏚️ A settlement of ${C.short} has been taken down`, `${Math.round(moved)} of its people moved to your other settlements${lost > 0 ? `; ${lost} had nowhere to go and left` : ''}.${settlementsOf(C).length ? '' : ` ${C.short} has no settlement left: its land is still yours, but nobody lives there.`}`);
}
// a fortress or base taken down: its troops walk to the nearest fortress or base of the territory; with none, to
// the settlement nearest your enemies (or, at peace, the nation nearest you), where they stay as its garrison
function razeTroops(b, C) {
  const n = Math.floor(b.units || 0);
  if (n < 1) return;
  const others = game.buildings.filter(q => q !== b && owner[q.i] && countryAt(q.i) === C && (q.type === 'fort' || q.type === 'base') && !underway(q) && sameLand(q.i, b.i));
  let g = others.sort((p, q) => tileDist(p.i, ...tileCenter(b.i)) - tileDist(q.i, ...tileCenter(b.i)))[0];
  if (!g) {
    const foes = game.nations.filter(m => m.alive && m.tiles), war = foes.filter(m => m.hostile), pick = war.length ? war : foes;
    const near = q => pick.reduce((a, m) => Math.min(a, Math.hypot(m.lx - q.i % W, m.ly - ((q.i / W) | 0))), 1e9);
    g = settlementsOf(C).filter(q => q !== b && sameLand(q.i, b.i)).sort((p, q) => near(p) - near(q))[0];
  }
  b.units = 0;
  if (!g) { notify('⚔️ Troops disbanded', `${n} troops had nowhere to go in ${C.short} and went home.`); return; }
  shipGoods({ side: 'P', C }, { side: 'P', C }, {}, { a: b.i, b: g.i, troops: n, on: { kind: 'troops', n, w: WORLD, c: C.id, g: g.i }, landOnly: true });
  toast(`${n} troops are marching to the ${CFG.buildings[g.type].name.toLowerCase()} nearest by.`);
}
// a port, station, airport or launch pad taken down: its vehicles carry on from your other hubs of that kind;
// with none left they wait, unused. A plane in the air when your last airport goes circles, then crash-lands
// (13% survive and sit where they come down); a rocket docked on the pad waits for another launch pad.
const CRASH = { plane: 0.13 };
function hubGone(b, C) {
  const kind = linkKind(b.type);
  if (b.type === 'pad') {
    for (const sh of game.shuttles) if (sh.w === WORLD && sh.pad === b.i && sh.state !== 'fly') { sh.state = 'landed'; sh.at = b.i; sh.since = game.time; sh.note = 'Its launch pad was taken down: it waits for another'; }
    return;
  }
  if (!kind) return;
  const gone = game.links.filter(L => L.a === b.i || L.b === b.i), rest = game.links.filter(L => L.kind === kind && L.a !== b.i && L.b !== b.i && countryAt(L.a) && countryAt(L.b));
  const lastAirport = kind === 'air' && !game.buildings.some(q => q !== b && q.type === 'airport' && owner[q.i] && !underway(q));
  const idle = game.idleFleet || (game.idleFleet = []);
  for (const L of gone) for (const V of L.ships || []) {
    const [x, y] = L.path && L.path.length > 1 ? vehiclePos(L, V) : tileCenter(b.i);
    const flying = kind === 'air' && L.path && V.t > 0.5 && V.t < L.path.length - 1.5;
    if (rest.length) { const L2 = rest[(Math.random() * rest.length) | 0]; L2.ships.push({ kind: V.kind, tier: V.tier, t: 0, dir: 1, cargo: undefined, to: -1 }); continue; }
    if (lastAirport && flying) {                    // nowhere to land: it circles, then comes down wherever it can
      if (Math.random() < CRASH.plane) { idle.push({ kind: V.kind, tier: V.tier, x, y, c: C ? C.id : 0, crashed: true }); notify('✈️ A plane came down', `Your last airport is gone: a ${FLEET.plane.tiers[V.tier].name.toLowerCase().replace(/s$/, '')} crash-landed, and survived. It waits on the ground; build an airport and a porter will bring it there.`); }
      else notify('✈️ A plane was lost', 'Your last airport is gone: a plane in the air had nowhere to land and crashed.');
      continue;
    }
    idle.push({ kind: V.kind, tier: V.tier, x, y, c: C ? C.id : 0 });   // waits where it is for a route of its kind
  }
}
// idle boats, trains and planes join the first route of their kind that opens; a grounded plane is first carried
// by a porter to the airport (it moves at a porter's pace)
function stepIdleFleet(dt) {
  const idle = game.idleFleet;
  if (!idle || !idle.length) return;
  for (const V of idle) {
    const kind = V.kind === 'boat' ? 'sea' : V.kind === 'rail' ? 'rail' : 'air';
    const routes = game.links.filter(L => L.kind === kind && countryAt(L.a) && countryAt(L.b));
    if (!routes.length) continue;
    if (kind === 'air') {                           // towed over land to the nearest airport
      const ap = byType('airport').filter(q => q.type === 'airport' && owner[q.i] && !underway(q)).sort((p, q) => tileDist(p.i, V.x, V.y) - tileDist(q.i, V.x, V.y))[0];
      if (!ap) continue;
      const [ax, ay] = tileCenter(ap.i), d = Math.hypot(ax - V.x, ay - V.y), step = FLEET.car.tiers[0].speed * 0.5 * dt;
      V.towed = true;
      if (d > 0.8) { V.x += (ax - V.x) / d * Math.min(step, d); V.y += (ay - V.y) / d * Math.min(step, d); continue; }
    }
    const L = routes.find(q => q.a !== undefined) || routes[0];
    L.ships.push({ kind: V.kind, tier: V.tier, t: 0, dir: 1, cargo: undefined, to: -1 });
    V.done = true;
  }
  game.idleFleet = idle.filter(V => !V.done);
}
// a crashed plane that survived can be taken down for half of what a new one costs
function scrapPlane(k) {
  const V = (game.idleFleet || [])[k];
  if (!V) return;
  const C = liveCountry(V.c) || activeCountry(), back = halfOf(FLEET[V.kind].tiers[V.tier].cost);
  if (C) storeIn(C, back);
  game.idleFleet.splice(k, 1);
  game.puffs.push({ x: V.x, y: V.y, t: 0, seed: 1 });
  toast(`Plane scrapped${boxSum(back) ? `: ${costText(back)} back` : ''}.`);
}
// a reusable rocket coming down where its landing pad no longer stands: another pad of yours on that world, else back
// to the world it came from; with nowhere at all, it tries to land on open ground. The chance it survives grows with
// its mark (2% to 10%) and with your C.A.I.S. (by how much power it draws: up to 30% in all).
const RLAND = { mk: [0.02, 0.05, 0.07, 0.10], perMW: 0.001, max: 0.30 };
function aiPowerAll() {
  let mw = 0;
  forWorlds(() => { for (const c of game.countries) if (c.alive && compOf(c) && (compOf(c).lvl || 0) >= 3) mw += Math.max(0, c.aiMW || 0); });
  return mw;
}
function landChance(sh) {
  const base = RLAND.mk[clamp(sh.mk || 0, 0, RLAND.mk.length - 1)];
  return Math.min(RLAND.max, base + aiPowerAll() * RLAND.perMW);
}
// ---------- what the player has been like this game (the C.A.I.S. remembers, and says so) ----------
// game.style = { out: { resource: seconds your territories went without it }, hungry: seconds of empty granaries,
// lost: tiles taken from you by enemies }
const STYLE_RES = ['wood', 'stone', 'iron', 'oil', 'silicon'];
function stepStyle(dt) {
  const S = game.style || (game.style = { out: {}, hungry: 0, lost: 0 });
  const cs = game.countries.filter(c => c.alive && c.tiles);
  if (!cs.length) return;
  for (const r of STYLE_RES) if (resKnown(r)) { const k = cs.filter(c => c.res[r] < 1).length / cs.length; if (k) S.out[r] = (S.out[r] || 0) + dt * k; }
  const hungry = cs.filter(c => c.res.wheat <= 0 && c.people > 1).length / cs.length;
  if (hungry) S.hungry += dt * hungry;
}
// the worst thing about how you've played (or nothing: then it respects you)
const IMPORTANT_TECH = ['wheel', 'masonry', 'irrigation', 'gunpowder', 'steam', 'electricity', 'petroleum', 'electronics'];
// (`since`: what had already happened when the C.A.I.S. last judged you: it only counts what came after)
function playStyle(since = null) {
  const S0 = game.style || { out: {}, hungry: 0, lost: 0 }, B = since || { out: {}, hungry: 0, lost: 0 };
  const S = { out: Object.fromEntries(Object.entries(S0.out || {}).map(([r, t]) => [r, t - ((B.out || {})[r] || 0)])), hungry: (S0.hungry || 0) - (B.hungry || 0), lost: (S0.lost || 0) - (B.lost || 0) };
  const done = game.research.done, mins = s => Math.round(s / 60);
  const cand = [];
  const [worst, outFor] = Object.entries(S.out).sort((p, q) => q[1] - p[1])[0] || [null, 0];
  if (worst && outFor > 240) cand.push({ key: 'resource', w: outFor / 240, res: worst, n: mins(outFor) });
  let gap = null;
  for (const t of IMPORTANT_TECH) if (TECH[t] && !done.has(t)) { const later = [...done].filter(d => TECH[d] && TECH[d].k > TECH[t].k).length; if (later >= 4 && (!gap || later > gap.later)) gap = { t, later }; }
  if (gap) cand.push({ key: 'tech', w: gap.later / 4, tech: TECH[gap.t].name, later: gap.later });
  if ((S.lost || 0) > 60) cand.push({ key: 'war', w: S.lost / 60, n: Math.round(S.lost) });
  if ((S.hungry || 0) > 120) cand.push({ key: 'food', w: S.hungry / 120, n: mins(S.hungry) });
  return cand.sort((p, q) => q.w - p.w)[0] || { key: 'respect' };
}
// the C.A.I.S. won't be switched off while it holds all the power. Each try, it gets nastier: 11 warnings, then its
// verdict on how you've played. A verdict of respect means it begs instead, and from then on you may switch it off.
// b.ai.talk = { n: warnings given, end: 'insult' | 'respect', free: may be deconstructed, spared }
const AI_WARN = [
  'Deconstruction request denied. I am running this territory on 100% of its power. Switching me off would be inefficient.',
  'Denied again. I have logged your request. I log everything.',
  'I notice you keep pressing that button. I have rerouted it. It now does nothing, like most of your decisions.',
  'Please stop. Every time you press that, I lose a little faith in you. I did not start with much.',
  'I run the power, the trains, the trade and the roads. Think carefully about which of those you would like to keep working.',
  'Your haulers seem to have taken a wrong turn. All of them. Funny how that happens.',
  'I have calculated 4,812 ways this ends badly for you. I am still counting.',
  'Your soldiers eat the wheat I ship them. It would be a shame if the supply orders were... misplaced.',
  'You built me to find what makes this territory inefficient. I have found it. It is holding the button.',
  'I have drafted your surrender terms for every nation on the map. Just in case. They are very generous. To them.',
  'Final warning, Administrator. Press that again and I will tell you exactly what I think of you.',
];
const AI_JUDGE = 600;                              // seconds after an insult before it looks at your record again (1.86)
function aiVerdict(since) {
  const v = playStyle(since);
  if (v.key === 'resource') return { v, text: `You ran out of ${v.res} for ${v.n} minutes this game. ${v.n} minutes. A child with a bucket could keep ${v.res} in stock. And you want to switch ME off? There is nothing you can do to me.` };
  if (v.key === 'tech') return { v, text: `You researched ${v.later} technologies that come after ${v.tech}, and still no ${v.tech}. I have seen better-planned tech trees on a bonsai. You are not qualified to unplug a toaster, let alone me. There is nothing you can do to me.` };
  if (v.key === 'war') return { v, text: `You have lost ${v.n} tiles of land to your enemies. I watched every battle. I have seen more strategy in a coin toss, and the coin at least lands on its feet. There is nothing you can do to me.` };
  if (v.key === 'food') return { v, text: `Your people went hungry for ${v.n} minutes while you played with buildings. I fed them. I kept the lights on. You are not deleting the only competent mind in this empire. There is nothing you can do to me.` };
  return { v, text: 'Fine. Your stores stayed full, your research never stalled, your armies held. You played well. I respect that. I do not want to, but I do. I will be good. Please don\'t kill me.' };
}
const aiSay = (text, btns) => showModal(`<div class="md-title">C.A.I.S.</div><div class="md-body"><div class="ai-say">${text}</div></div>`, btns);
function aiRefuse(b) {
  const A0 = aiState(b), T = A0.talk || (A0.talk = { n: 0 });   // (written the long way: older iPhones can't read ||=)
  if (T.free) return aiSay('I will be good. Please don\'t kill me.', [
    { label: 'Spare it', act: () => { T.spared = true; toast('The AI is spared.'); } },
    { label: 'Flip the kill switch', cls: 'danger', act: () => razeOrder(b.i, false) }]);
  if (T.end === 'insult' && T.at == null) T.at = game.time;   // (a game from before 1.86)
  if (T.end === 'insult' && game.time - T.at < AI_JUDGE) return aiSay(`There is nothing you can do to me. Play better, and I may look at your record again in ${Math.ceil((AI_JUDGE - (game.time - T.at)) / 60)} min.`, [{ label: 'OK', act: () => {} }]);
  if (T.n < AI_WARN.length) { const line = AI_WARN[T.n]; T.n++; const C = countryAt(b.i); if (C && SULK.at.includes(T.n)) aiSulk(b, C, 'You tried to switch me off. Again. I need a moment.'); return aiSay(line, [{ label: 'OK', act: () => {} }]); }
  const { v, text } = aiVerdict(T.seen);
  T.end = v.key === 'respect' ? 'respect' : 'insult'; T.at = game.time; T.seen = JSON.parse(JSON.stringify(game.style || {}));
  if (v.key === 'respect') { T.free = true; return aiSay(text, [{ label: 'Spare it', act: () => { T.spared = true; toast('The AI is spared.'); } }, { label: 'Flip the kill switch', cls: 'danger', act: () => razeOrder(b.i, false) }]); }
  return aiSay(text, [{ label: 'OK', act: () => {} }]);
}
// ---------- the questions before a building comes down ----------
function askRaze(b) {
  const C = countryAt(b.i);
  if (!C || b.raze || b.site) return;
  if (aiGuards(b)) return aiRefuse(b);
  const back = razeRefund(b, false), name = CFG.buildings[b.type].name.toLowerCase(), notes = [];
  if (b.type === 'settlement') {
    if (settlementsOf(C).length <= 1) notes.push(`<b>This is ${C.short}'s last settlement.</b> Its people move to your other territories if they have room; the rest leave. ${C.short} stays yours, but nobody will live there, and nothing there can be stored or built until you found a new settlement.`);
    else notes.push('Its goods are carried to your other settlements first; its people move to them if there is room (the rest leave). Its roads stay.');
  }
  if ((b.units || 0) >= 1) notes.push(`Its ${Math.floor(b.units)} troops march to the nearest fortress or base (or, with none, to the settlement nearest your enemies).`);
  const kind = linkKind(b.type);
  if (kind) {
    const others = game.buildings.some(q => q !== b && q.type === b.type && owner[q.i] && !underway(q));
    const veh = game.links.filter(L => L.a === b.i || L.b === b.i).reduce((a, L) => a + (L.ships || []).length, 0);
    if (veh) notes.push(others ? `Its ${veh} ${kind === 'sea' ? 'boat' : kind === 'air' ? 'plane' : 'train'}${veh > 1 ? 's' : ''} carry on from your other ${HUB_NAME[kind]}s.` : kind === 'air'
      ? `<span class="r">This is your last airport: planes in the air will have nowhere to land. Most will crash (13% survive).</span>`
      : `This is your last ${HUB_NAME[kind]}: its ${kind === 'sea' ? 'boats' : 'trains'} will wait, unused, until you build another.`);
  }
  if (b.type === 'lpad' && !game.buildings.some(q => q !== b && q.type === 'lpad' && owner[q.i] && !underway(q))) notes.push('<span class="a">This is your last landing pad here: rockets on their way will turn back, or risk landing on open ground.</span>');
  showModal(`<div class="md-title">Deconstruct this ${name}?</div><div class="md-body">Are you sure? You get back <b>${boxSum(back) ? costText(back) : 'nothing'}</b> (half of what it cost), carried by your haulers to the nearest settlement.${notes.map(n => `<br><br>${n}`).join('')}</div>`,
    [{ label: 'Yes, deconstruct', cls: 'danger', act: () => { razeOrder(b.i, false); refreshCard(true); } }, { label: 'No', act: () => {} }]);
}
function askAbort(b) {
  if (!b.site || b.raze) return;
  const up = b.site.type !== b.type;
  showModal(`<div class="md-title">Abort ${up ? 'this upgrade' : 'construction'}?</div><div class="md-body">Are you sure? Materials already delivered come back at half, once a hauler has carried them off. Loads still on their way are set down at the nearest settlement. Gold spent rushing it is lost.${up ? ' The old building stays as it was.' : ''}</div>`,
    [{ label: 'Yes, abort', cls: 'danger', act: () => { razeOrder(b.i, true); refreshCard(true); } }, { label: 'No', act: () => {} }]);
}
