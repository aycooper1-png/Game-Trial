'use strict';
// Game Trial · js/16-space.js · Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets, nations in space, drawing space; also machines, workers and building crews at work.
// Part 16 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- space: rockets, hand flight, space stations and reusable rockets ----------
// =====================================================================================================
// A launch pad with no rocket builds one at once for `iron`. Then it is fuelled: the domain's ice drills pump into
// every rocket (and docked reusable rocket) being fuelled, sharing what they make; with no drills, each pad burns oil.
const rocketState = b => !b.rocket ? 'none' : b.rocket.fuel < CFG.rocket.tank - 0.01 ? 'fuelling' : 'ready';
let rocketCount = 0, stationCount = 0, shuttleId = 0;
const padsOf = C => byType('pad').filter(b => b.type === 'pad' && !underway(b) && owner[b.i] && countryAt(b.i) === C);
// a reusable rocket loading or fuelling on a pad has it to itself: nothing else is built, fuelled or launched there meanwhile
const padBusy = b => game.shuttles.some(sh => sh.w === WORLD && sh.pad === b.i && sh.state === 'docked');
// a one-way rocket's price: the same each time, less with a better computer in the pad's territory
// (owner's numbers: M.C.C.S. 5%, Q.C.A. 10%, C.A.I.S. 15%)
const ROCKET_OFF = [0, 0.05, 0.10, 0.15];
const rocketCost = C => Math.round(CFG.rocket.iron * (1 - (ROCKET_OFF[C ? compLvl(C) : -1] || 0)));
// once you own reusable rockets, the megaprojects' loads fly with them (from any pad) and no pad is held
const megaByShuttle = () => game.research.done.has('reusable') && game.shuttles.some(sh => !sh.dead);
// ---------- launch missions (owner, 2026-12-02: no pad modes, one queue of missions) ----------
// Every rocket job is a mission. Each pad has the mission it is loading, fuelling or launching (NOW, outlined green on
// its card) and its next one (NEXT, yellow); every other mission waits in one queue, shared by all your launch pads on
// that world (a megaproject's loads by every world that reaches it about as easily: within 25% of the easiest one).
// As soon as a pad has room in its NEXT slot it takes the first mission of the queue it can. The player drags missions
// up and down, up as far as a pad's NEXT slot, never into NOW; Fly the rocket skips the queue (the NOW mission goes
// back to NEXT). Missions to supply a space station or another of your worlds are made by the game when needed (AUTO,
// by the old rules); a megaproject adds one mission per load ("load 4/10"); space stations and colony ships are
// added from the pad's card. Which rocket: a space station and an ordinary colony ship take a one-way rocket; a
// supply run to another world and a big settler ship take a reusable one; a station's supplies and a megaproject's
// load take either (a reusable one once you have Reusable Rockets and one can come).
// game.mq = [{ id, k: 'station'|'colony'|'supply'|'freight'|'mega', w (the world whose pads take it) | ws (several),
//   at: { w, i, s: 'n' (NOW) | 'x' (NEXT) } while a pad holds it, ... }] (saved); the array's order is the queue's.
const MQ = { every: 5, skip: 90 };
let mqLegacy = [];                                 // (old pads' job lists, while a save loads)
const SUN_AU = [1, 1, 1.52];                       // each world's distance from the sun (the Moon goes with home)
const mqAll = () => game.mq || (game.mq = []);
const mqWorlds = m => m.ws || [m.w || 0];
const mqOn = (m, w) => mqWorlds(m).includes(w);
const mqSlot = (b, s) => mqAll().find(m => m.at && m.at.w === WORLD && m.at.i === b.i && m.at.s === s);
const padNow = b => mqSlot(b, 'n'), padNext = b => mqSlot(b, 'x');
const mqQueue = w => mqAll().filter(m => !m.at && mqOn(m, w));
const mqById = id => mqAll().find(m => m.id === id);
const mqNeed = m => (m.k === 'station' || (m.k === 'colony' && !m.big) ? 'one' : m.k === 'freight' || m.k === 'colony' ? 'reuse' : 'any');
const mqReuseOk = () => game.research.done.has('reusable') && bestComputer() >= 0;
const shDocked = b => game.shuttles.find(sh => !sh.dead && sh.w === WORLD && sh.pad === b.i && sh.state === 'docked');
function mqFront(m) { const Q = mqAll(), n = Q.indexOf(m); if (n >= 0) Q.splice(n, 1); Q.unshift(m); }
let mqPadsAt = -99, mqPadsN = 0;
function allPadsN() {                              // your launch pads on every world (counted every 5 s)
  if (game.time - mqPadsAt < 5 && game.time >= mqPadsAt) return mqPadsN;
  mqPadsAt = game.time;
  return (mqPadsN = WORLDS.reduce((t, P) => t + (worldGenerated(P.id) ? worldBuildings(P.id, 'pad').length : 0), 0));
}
// a reusable rocket docked with nothing to do (its pad's NOW mission doesn't use it)
function shIdle(sh) {
  if (sh.dead || sh.state !== 'docked' || sh.plan.length || sh.mission != null) return false;
  const q = buildingAt(sh.pad);
  return !q || q.type !== 'pad' || padNeed(q) !== 'reuse';
}
// a reusable rocket of C on this world that could come to pad b (idle, just landed, being towed there, being built)
function reuseFree(C, b) {
  if (game.shuttles.some(sh => !sh.dead && sh.w === WORLD && sh.c === C.id && (sh.state === 'landed' || (sh.state === 'tow' && (!b || sh.towTo === b.i)) || (sh.state === 'docked' && shIdle(sh))))) return true;
  return fabsOf(C).some(f => f.fab && f.fab.cur && f.fab.cur.kind === 'reuse');
}
// the factories make another reusable rocket only while a pad here waits for one and none can come: none of C's idle
// on this world, none flying here, and none idle on another world that can be called back (owner, 2026-12-02: enough
// to keep every pad consistently busy, no cap by the number of pads)
const reuseBuildOk = C => mqReuseOk() && fabsOf(C).length > 0 && !fabOff() && !game.shuttles.some(sh => sh.w === WORLD && sh.c === C.id && shIdle(sh));
// the rocket factories on world w switched off (one switch for all of them on that world: owner, 2026-12-02)
const fabOff = (w = WORLD) => !!(game.fabOffW && game.fabOffW[w]);
function setRocketFabs(w, on) { if (!WORLDS[w]) return; (game.fabOffW || (game.fabOffW = {}))[w] = !on; game.bldDirty = true; }
// reusable rockets flying towards world w, and recall missions to it not yet flown
const reuseComing = w => game.shuttles.filter(sh => !sh.dead && sh.state === 'fly' && sh.plan.length && (sh.plan[sh.plan.length - 1].w || 0) === w).length +
  mqAll().filter(m => m.recall && m.to === w).length;
// option (b) (owner): before a new reusable rocket is built for world w, an idle one on another world that can reach it
// is called back (it loads what w needs first); returns true when one was
function mqRecall(w) {
  for (const sh of game.shuttles) {
    if (sh.dead || sh.state !== 'docked' || sh.w === w || !worldGenerated(sh.w) || !reachFrom(sh, sh.w, w)) continue;
    if (mqAll().some(m => m.recall && m.rs === sh.id)) continue;
    if (!onWorld(sh.w, () => shIdle(sh))) continue;
    const m = { id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'freight', w: sh.w, to: w, auto: true, recall: true, rs: sh.id };
    mqAll().unshift(m);                            // (called back first: a pad there waits for it)
    return true;
  }
  return false;
}
// the rocket pad b needs for its NOW mission: 'one' (one-way), 'reuse' (reusable), or null (no mission)
function padNeed(b, m = padNow(b)) {
  if (!m) return null;
  const n = mqNeed(m);
  if (n !== 'any') return n;
  if (!mqReuseOk()) return 'one';
  if (shDocked(b)) return 'reuse';
  if (b.rocket || b.rkIn != null) return 'one';
  if (m.as && game.time - (m.asT || 0) < 60 && game.time >= (m.asT || 0)) return m.as;
  const C = countryAt(b.i);
  m.as = C && (reuseFree(C, b) || reuseBuildOk(C)) ? 'reuse' : 'one'; m.asT = game.time;
  return m.as;
}
// what a mission is called, and its small print
function mqName(m) {
  if (m.k === 'station') return 'Build a space station';
  if (m.k === 'colony') return `${m.big ? 'Big settler ship' : 'Colony ship'} to ${WORLDS[m.to].name}`;
  if (m.k === 'supply') return `Supply Station ${m.st}`;
  if (m.k === 'freight') return m.order != null ? `Materials to ${WORLDS[m.to].name}` : m.recall ? `Rocket back to ${WORLDS[m.to].name}` : `Supply ${WORLDS[m.to].name}`;
  return `${MEGA[m.m].name} construction · load ${m.n || '?'}/${MEGA[m.m].runs}`;
}
const k10 = box => { const e = Object.entries(box).sort((a, c) => c[1] - a[1]); return e.slice(0, 2).map(([r, n]) => `${n} ${r}`).join(', ') + (e.length > 2 ? '…' : ''); };   // the two biggest parts of a load
const MQ_ICON = { station: '🛰', colony: '🚀', supply: '📦', freight: '📦', mega: '' };
const mqIcon = m => (m.k === 'mega' ? (m.m === 'dyson' ? '☀️' : '🌀') : MQ_ICON[m.k]);
function mqDetail(m) {
  if (m.k === 'station') return `${costText(STATION_ORDER.cost)} · one-way rocket`;
  if (m.k === 'colony') return m.big ? `${SETTLE.people} settlers and a full hold · uses up a reusable rocket` : `${COLONY.people} settlers and a starter kit · one-way rocket`;
  if (m.k === 'supply') return 'people and goods up to the station';
  if (m.k === 'freight') return m.order != null ? 'what a building site there ordered · reusable rocket' : m.recall ? 'a launch pad there waits for a reusable rocket; it takes what they need' : m.bal ? 'too many idle rockets here: one goes, with what they\'re short of' : `what it's low on and this world has plenty of · reusable rocket`;
  const others = mqWorlds(m).filter(w => w !== WORLD).map(w => WORLDS[w].short);
  return `one of its ${MEGA[m.m].runs} loads (${k10(megaChunk(m.m))})${others.length ? ` · shared with ${others.join(', ')}` : ''}`;
}
// ---------- the orders (they work for the second player too) ----------
function missionAdd(m) {
  if (!m || !['station', 'colony'].includes(m.k)) return;
  const o = m.k === 'station' ? { k: 'station', w: 0 } : { k: 'colony', w: m.w || 0, to: m.to, tx: m.tx, ty: m.ty, ...(m.big ? { big: true, how: m.how || 'all' } : {}) };
  if (o.k === 'colony' && !WORLDS[o.to]) return;
  o.id = game.mqSeq = (game.mqSeq || 0) + 1;
  mqAll().push(o);
  toast(`${mqName(o)}: added to the end of the queue.`);
}
// move mission id: into pad i's NEXT slot on world w (that one goes back to the top of the queue), or before mission
// `before` in the queue (null: to the end). Never into a NOW slot.
function missionMove(id, w, i, before) {
  const Q = mqAll(), m = mqById(id);
  if (!m || (m.at && m.at.s === 'n')) return;
  if (i != null) {
    if (!mqOn(m, w)) return;
    const old = Q.find(x => x !== m && x.at && x.at.w === w && x.at.i === i && x.at.s === 'x');
    if (old) { old.at = null; mqFront(old); }
    if (m.at) m.at = null;
    const n = Q.indexOf(m); Q.splice(n, 1); Q.unshift(m);
    m.at = { w, i, s: Q.some(x => x !== m && x.at && x.at.w === w && x.at.i === i && x.at.s === 'n') ? 'x' : 'n' };
    return;
  }
  m.at = null;
  Q.splice(Q.indexOf(m), 1);
  const k = before != null ? Q.findIndex(x => x.id === before) : -1;
  if (k >= 0) Q.splice(k, 0, m); else Q.push(m);
}
function missionDrop(id) {
  const m = mqById(id);
  if (!m) return;
  if (m.k === 'mega') { megaPause(m.m, true); for (const x of mqAll().filter(x => x.k === 'mega' && x.m === m.m)) mqGone(x); return toast(`The ${MEGA[m.m].name} is paused: what is built stays. Resume it from Build….`); }
  if (m.k === 'supply' || m.k === 'freight') (game.mqSkip || (game.mqSkip = {}))[mqKey(m)] = game.time + MQ.skip;   // (not made again for a while)
  mqGone(m);
}
const mqKey = m => (m.k === 'supply' ? 's' + m.st : m.order != null ? 'o' + m.order : m.recall ? 'r' + m.rs : `f${m.w}>${m.to}`);
// a mission over (flown, or taken off): its rocket, if it had planned a run, lets go of it
function mqGone(m) {
  const Q = mqAll(), n = Q.indexOf(m);
  if (n >= 0) Q.splice(n, 1);
  const sh = m.sh != null && game.shuttles.find(s => s.id === m.sh);
  if (sh) { sh.mission = null; if (sh.state === 'docked') shuttleUnload(sh, worldCountry(sh.w, sh.c)); }
}
// ---------- each pad's turn (from stepPads, on the pad's world) ----------
function padSlots(b) {
  for (let k = 0; k < 2; k++) {
    let now = padNow(b), nx = padNext(b);
    if (!now && nx) { nx.at.s = 'n'; now = nx; nx = null; }
    if (now && nx) return;
    const q = mqAll().find(m => !m.at && mqOn(m, WORLD));
    if (!q) return;
    q.at = { w: WORLD, i: b.i, s: now ? 'x' : 'n' };
  }
}
function missionStep(b, C) {
  b.mWhy = null;
  const m = padNow(b);
  if (!m) return;
  const need = padNeed(b, m), sh = shDocked(b), why = t => { b.mWhy = t; };
  if (m.sh != null) {                              // a reusable rocket is loading for it: done once it has flown
    const s = game.shuttles.find(x => x.id === m.sh);
    if (!s || s.dead || s.state === 'fly' || s.state === 'mega' || (s.w !== WORLD || s.pad !== b.i)) { if (s) s.mission = null; m.sh = null; mqGone(m); return; }
    if (!s.plan.length) { s.mission = null; m.sh = null; } else return;   // (its load was dropped: plan it again)
  }
  if (need === 'one') {
    if (sh && sh.mission == null && !sh.plan.length) shuttleAside(b.i);   // a reusable rocket waits beside the pad meanwhile
    if (rocketState(b) !== 'ready') return;
    if (padBusy(b)) return why('a reusable rocket is still on the pad');
    if (m.k === 'station') {
      const miss = missingFor(STATION_ORDER.cost, C);
      if (miss) return why(`short of ${miss}`);
      orderStation(b); return mqGone(m);
    }
    if (m.k === 'colony') {
      const no = colonyReady(b);
      if (no) return why(no.charAt(0).toLowerCase() + no.slice(1));
      launchColony(b.i, m.to, m.tx, m.ty); return mqGone(m);
    }
    if (m.k === 'supply') {
      const st = stationByN(m.st);
      if (!st) return mqGone(m);
      if (bestComputer() < 0) return why('a supply rocket needs a computer to steer it');
      launchSupply(b, C, st); return mqGone(m);   // (nothing to send any more: it's over too)
    }
    if (m.k === 'mega') { const r = megaLaunch(m.m, b, null); if (r === 'go' || r === 'gone') return mqGone(m); return why(r); }
    return;
  }
  // a reusable rocket's mission
  if (b.rocket) {                                  // a one-way rocket here can't do it: back to the factory for another pad
    const f = C && fabsOf(C)[0];
    if (f) fabState(f).st++; else if (C) C.res.iron += rocketCost(C);
    b.rocket = null;
  }
  if (!sh) return;
  if (m.k === 'colony') {
    const no = settleWhy(sh, m.to);
    if (no) return why(no.charAt(0).toLowerCase() + no.slice(1));
    if (settleShuttle(b.i, m.to, m.tx, m.ty, m.how || 'all')) mqGone(m);
    return;
  }
  if (m.k === 'mega') { const r = megaLaunch(m.m, b, sh); if (r === 'go' || r === 'gone') return mqGone(m); return why(r); }
  if (m.k === 'supply' && !stationByN(m.st)) return mqGone(m);
  if (bestComputer() < 0) return why('reusable rockets need a computer to fly themselves');
  const P = planShuttle(sh, m);
  if (!P) return mqGone(m);                        // not needed any more
  shStart(sh, P, C);
  sh.mission = m.id; m.sh = sh.id;
}
// a docked reusable rocket starts a run: its plan and load (trucks bring the load; with none, straight from stock)
function shStart(sh, P, C) {
  sh.plan = P.plan; sh.want = P.load; sh.claimed = 0; sh.cargo = {}; sh.people = 0; sh.needFuel = P.fuel; sh.wantPeople = P.people; sh.since = game.time;
  if (!game.cars.some(v => v.country === C.id)) {
    for (const r in sh.want) { const k = Math.min(sh.want[r], Math.max(0, C.res[r])); C.res[r] -= k; sh.cargo[r] = k; }
    sh.want = {};
  }
}
// an idle reusable rocket moves (towed) to a pad of its territory whose mission needs one
let mqMoveAt = -99;
function mqRelocate(C) {
  for (const p of padsOf(C)) {
    if (padNeed(p) !== 'reuse' || shDocked(p) || padTaken(p) || p.rocket) continue;
    const sh = game.shuttles.filter(s => s.w === WORLD && s.c === C.id && s.pad !== p.i && (shIdle(s) || s.state === 'aside') && sameLand(s.pad, p.i))
      .sort((a, c) => tileDist(a.pad, ...tileCenter(p.i)) - tileDist(c.pad, ...tileCenter(p.i)))[0];
    if (!sh) continue;
    sh.at = sh.pad; sh.towTo = p.i; sh.asideSeen = false;
    if (game.cars.some(v => v.country === C.id)) { sh.state = 'tow'; sh.tower = null; }
    else { sh.state = 'docked'; sh.pad = sh.at = p.i; sh.since = game.time; }
  }
}
// ---------- the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds ----------
let mqAt = -99;
function stepMissions() {
  if (game.time - mqAt < MQ.every && game.time >= mqAt) return;
  mqAt = game.time;
  const Q = mqAll();
  for (const m of [...Q]) if (m.at) {               // a pad that's gone (or not yours): its missions go back to the top
    const ok = worldGenerated(m.at.w) && onWorld(m.at.w, () => { const b = buildingAt(m.at.i); return !!b && b.type === 'pad' && !!owner[b.i] && !underway(b); });
    if (!ok) { m.at = null; m.sh = null; mqFront(m); }
  }
  for (const m of [...Q]) if ((m.k === 'supply' && !stationByN(m.st)) || (m.k === 'freight' && m.order != null && !game.shipIns.some(o => o.id === m.order)) || !mqWorlds(m).every(w => WORLDS[w])) mqGone(m);
  mqSyncMega(); mqGenSupply(); mqGenFreight();
}
const mqSkipped = key => game.mqSkip && game.mqSkip[key] > game.time;
// which worlds share a megaproject's loads: those with your pads within 25% of the easiest (owner)
function megaWorlds(k, M) {
  const cost = w => (k === 'dyson' ? SUN_AU[w] : worldGap(M.w || 0, w) + 1);
  const ws = WORLDS.map(P => P.id).filter(w => worldGenerated(w) && worldBuildings(w, 'pad').length);
  if (!ws.length) return [k === 'dyson' ? 0 : M.w || 0];
  const best = Math.min(...ws.map(cost));
  return ws.filter(w => cost(w) <= best * 1.25 + 1e-9);
}
function mqSyncMega() {
  for (const k of ['dyson', 'warp']) {
    const M = megaOf(k), K = MEGA[k], mine = mqAll().filter(m => m.k === 'mega' && m.m === k);
    if (k === 'dyson') normalizeDyson();
    if (!M || M.stage !== 'building' || M.paused) { for (const m of mine) mqGone(m); continue; }
    const base = M.runs + (M.run && M.run.leg === 'out' ? 1 : 0), left = Math.max(0, K.runs - base), ws = megaWorlds(k, M);
    for (let n = mine.length; n < left; n++) { const m = { id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'mega', m: k, ws }; mqAll().push(m); mine.push(m); }
    while (mine.length > left) { const m = [...mine].reverse().find(x => !x.at) || mine[mine.length - 1]; mine.splice(mine.indexOf(m), 1); mqGone(m); }
    const rank = m => (m.at ? (m.at.s === 'n' ? 0 : 1) : 2);
    mine.sort((a, c) => rank(a) - rank(c) || mqAll().indexOf(a) - mqAll().indexOf(c)).forEach((m, j) => { m.n = base + j + 1; m.ws = ws; });
  }
}
// a station that needs people or goods gets a supply mission (with a computer to steer the rockets)
function mqGenSupply() {
  if (bestComputer() < 0 || !myStations().length) return;
  const C = onWorld(0, () => game.countries.filter(c => c.alive && padsOf(c).length).sort((a, c) => c.people - a.people)[0]);
  if (!C) return;
  for (const st of myStations()) {
    if (mqAll().some(m => m.k === 'supply' && m.st === st.n) || mqSkipped('s' + st.n)) continue;
    if (game.supplyRuns.some(r => r.st === st.n) || game.shuttles.some(sh => sh.state === 'fly' && sh.plan.some(p => p.st === st.n))) continue;
    const w = onWorld(0, () => stationWants(st, C));
    if (w.people + w.wood + w.stone + w.iron >= 1) mqAll().push({ id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'supply', w: 0, st: st.n, auto: true });
  }
}
// Sharing between worlds (owner, 2026-12-02): like supplies between settlements, a world gets an AUTO supply mission when
// it is low on something another world near it has plenty of. Not often, but more often as your techs and stocks grow,
// and from a world crowded with idle reusable rockets more often still, until they even out (it then also sends
// rockets with whatever the other world is scarcest of). Materials a building site ordered (game.shipIns) go at once.
// (AI's numbers: MQF.)
const MQF = { base: 300, low: 0.3, rich: 0.6, maxOut: 4 };
const techShare = () => game.research.done.size / Math.max(1, Object.keys(CFG.techs).length);
// idle reusable rockets on world w beyond one kept there
const rocketSurplus = w => Math.max(0, game.shuttles.filter(sh => !sh.dead && sh.w === w && sh.state === 'docked' && !sh.plan.length && sh.mission == null).length - 1);
// the best low-and-plenty match from world a to world b: how full the source's good is (0..1), or 0 for none
function shareNeed(a, b, mk) {
  let best = 0;
  const dest = worldTerritories(b).map(x => worldCountry(b, x.c)).filter(D => D && D.alive && D.store);
  if (!dest.length || !(worldBuildings(b, 'pad').length + worldBuildings(b, 'lpad').length)) return 0;
  onWorld(a, () => {
    for (const C of game.countries) {
      if (!C.alive || !padsOf(C).length || !C.store || !reachFrom({ w: a, mk }, a, b)) continue;
      for (const r of CARGO_RES) {
        const cap = C.store[r] || 0, f = cap ? (C.res[r] || 0) / cap : 0;
        if (f < MQF.rich) continue;
        if (dest.some(D => D.store[r] && (D.res[r] || 0) < MQF.low * D.store[r])) best = Math.max(best, f);
      }
    }
  });
  return best;
}
function mqGenFreight() {
  if (!mqReuseOk()) return;
  for (const o of game.shipIns) if (o.sh == null && !mqAll().some(m => m.order === o.id) && !mqSkipped('o' + o.id)) mqAll().push({ id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'freight', w: o.from || 0, to: o.to || 0, order: o.id, auto: true });
  const mk = Math.max(0, ...game.shuttles.map(sh => sh.mk || 0)), last = game.mqLast || (game.mqLast = {});
  const perPad = w => game.shuttles.filter(sh => !sh.dead && sh.w === w).length / Math.max(1, worldBuildings(w, 'pad').length);
  for (const A of WORLDS) for (const B of WORLDS) {
    if (A.id === B.id || !worldGenerated(A.id) || !worldGenerated(B.id) || !worldBuildings(A.id, 'pad').length) continue;
    const key = `f${A.id}>${B.id}`, extra = rocketSurplus(A.id);
    if (mqSkipped(key)) continue;
    const out = mqAll().filter(m => m.k === 'freight' && m.order == null && !m.recall && m.w === A.id && m.to === B.id).length;
    if (out >= Math.min(MQF.maxOut, 1 + extra)) continue;
    if (last[key] == null) { last[key] = game.time; continue; }   // (the clock starts when first looked at)
    const gap = Math.max(30, worldGap(A.id, B.id)), f = shareNeed(A.id, B.id, mk), plenty = 1 + 2 * clamp((f - MQF.rich) / (1 - MQF.rich), 0, 1);
    const wait = MQF.base * Math.sqrt(gap / 30) / (0.5 + 1.5 * techShare()) / plenty / (1 + extra);   // closer, later in the game, richer, more rockets: sooner
    if (game.time - last[key] < wait) continue;
    const bal = !f && extra >= 2 && perPad(B.id) < perPad(A.id) && reachFrom({ w: A.id, mk }, A.id, B.id);   // crowded with idle rockets: some go anyway
    if (!f && !bal) continue;
    last[key] = game.time;
    mqAll().push({ id: game.mqSeq = (game.mqSeq || 0) + 1, k: 'freight', w: A.id, to: B.id, auto: true, ...(bal ? { bal: true } : {}) });
  }
}
// what a NOW mission is doing, for its card (and the fuel bar: 0 to 1, or -1)
function mqStatus(b, m) {
  const R = CFG.rocket, need = padNeed(b, m), sh = shDocked(b), C = countryAt(b.i);
  if (b.mWhy) return { t: `Waiting: ${b.mWhy}`, f: sh ? sh.fuel / CFG.shuttle.tank : b.rocket ? b.rocket.fuel / R.tank : -1, warn: true };
  if (need === 'one') {
    if (b.rocket) { const f = b.rocket.fuel / R.tank; return { t: f >= 0.999 ? 'Launching' : `One-way rocket fuelling ${Math.floor(f * 100)}%`, f }; }
    return { t: b.rkIn != null ? 'A hauler is bringing a rocket from the factory' : C && fabsOf(C).length && fabOff() ? 'Waiting: the rocket factories here are switched off' : C && fabsOf(C).length ? 'Waiting for a rocket from the rocket factory' : `No rocket factory in ${C ? C.short : 'this territory'}: build one to make rockets`, f: -1, warn: !(C && fabsOf(C).length) };
  }
  if (sh) {
    const f = sh.fuel / CFG.shuttle.tank;
    if (m.sh === sh.id) { const got = boxSum(sh.cargo || {}), all = got + shuttleLoadLeft(sh); return { t: `Reusable rocket loading ${Math.round(got)} of ${Math.round(all)} · fuel ${Math.floor(f * 100)}%`, f }; }
    return { t: `Reusable rocket fuelling ${Math.floor(f * 100)}%`, f };
  }
  if (padTaken(b)) return { t: 'A reusable rocket is being towed here', f: -1 };
  if (!game.research.done.has('reusable')) return { t: 'Needs a reusable rocket: research Reusable Rockets', f: -1, warn: true };
  if (reuseComing(WORLD)) return { t: 'A reusable rocket is on its way here', f: -1 };
  return { t: C && fabsOf(C).length && fabOff() ? 'Waiting for a reusable rocket: the rocket factories here are switched off' : C && fabsOf(C).length ? 'Waiting for a reusable rocket' : `Waiting for a reusable rocket (no rocket factory in ${C ? C.short : 'this territory'})`, f: -1, warn: !(C && fabsOf(C).length) };
}
// ---------- rocket factories (round 30, part 3) ----------
// Rockets are built at a rocket factory, never at a launch pad (owner). The factory makes the kind picked on its card
// (one at a time: the other kinds are greyed) when you press Make one, and by itself the rockets the pads' NOW missions
// are waiting for (reusable ones only until there are enough: see reuseBuildOk). Finished
// one-way rockets wait at the factory until a hauler carries one out to an empty pad; a finished reusable rocket is
// towed to a pad, like one that has just landed. (AI's numbers: build times, queue size, price.)
const FAB = { T: { oneway: 20, reuse: 45 }, maxQ: 20 };
const FAB_NAME = { oneway: 'One-way rocket', reuse: 'Reusable rocket' };
const fabsOf = C => byType('rocketfab').filter(b => b.type === 'rocketfab' && !underway(b) && owner[b.i] && countryAt(b.i) === C);
function fabState(b) { if (!b.fab) b.fab = { kind: 'oneway', q: [], cur: null, t: 0, st: 0 }; return b.fab; }
// the kinds this factory can make here and now
const fabKinds = () => ['oneway', ...(game.research.done.has('reusable') ? ['reuse'] : [])];
// a pad with room for a one-way rocket (none on it or on its way, no reusable rocket on it)
const padFree = p => p.type === 'pad' && !underway(p) && owner[p.i] && !p.rocket && !padBusy(p) && p.rkIn == null;
// ... and one whose NOW mission is waiting for a one-way rocket
const padWants = p => padFree(p) && padNeed(p) === 'one';
// what one rocket of that kind costs this territory
const fabCost = (kind, C) => (kind === 'reuse' ? CFG.shuttle.cost : { iron: rocketCost(C) });
// why the factory can't make that kind now ('' when it can)
function fabWhy(kind, C) {
  if (kind === 'reuse' && !game.research.done.has('reusable')) return 'needs Reusable Rockets';
  if (kind === 'reuse' && bestComputer() < 0) return 'needs a central computer to fly itself';
  return '';
}
function setFabKind(i, kind) { const b = buildingAt(i); if (!b || b.type !== 'rocketfab' || !FAB_NAME[kind]) return; fabState(b).kind = kind; }
function fabMakeOne(i) { const b = buildingAt(i); if (!b || b.type !== 'rocketfab' || !owner[b.i]) return; const F = fabState(b); if (F.q.length < FAB.maxQ) F.q.push(F.kind); }
function fabCancel(i) { const b = buildingAt(i); if (b && b.fab && b.fab.q.length) b.fab.q.pop(); }
function stepFabs(dt) {
  for (const C of game.countries) {
    if (!C.alive) continue;
    const fabs = fabsOf(C);
    if (!fabs.length) continue;
    if (fabOff()) { for (const b of fabs) fabState(b).wait = 'switched off'; continue; }   // (a rocket half built waits)
    // rockets the pads' NOW missions are waiting for, less those already made, building or on their way (owner,
    // 2026-12-02: no more reusable rockets once there are enough to keep on top of the missions or to keep every pad in use)
    let owed = 0, owedR = 0;
    for (const p of padsOf(C)) { const nd = padNeed(p); if (nd === 'one' && !p.rocket && p.rkIn == null) owed++; if (nd === 'reuse' && !shDocked(p) && !padTaken(p)) owedR++; }
    for (const b of fabs) owed -= fabState(b).st + (b.fab.cur && b.fab.cur.auto && b.fab.cur.kind === 'oneway' ? 1 : 0);
    owedR -= game.shuttles.filter(sh => !sh.dead && sh.w === WORLD && sh.c === C.id && (sh.state === 'landed' || (sh.state === 'tow' && !padNow(buildingAt(sh.towTo) || {})) || shIdle(sh))).length;
    for (const b of fabs) owedR -= (b.fab && b.fab.cur && b.fab.cur.kind === 'reuse' ? 1 : 0);
    if (owedR > 0) owedR -= reuseComing(WORLD);
    while (owedR > 0 && mqRecall(WORLD)) owedR--;  // an idle rocket elsewhere is called back before a new one is built
    if (!reuseBuildOk(C)) owedR = 0;
    for (const b of fabs) {
      const F = fabState(b);
      if (!F.cur) {
        let kind = null, auto = false;
        if (owed > 0) { kind = 'oneway'; auto = true; owed--; }
        else if (owedR > 0 && !fabWhy('reuse', C) && !missingFor(fabCost('reuse', C), C)) { kind = 'reuse'; auto = true; owedR--; }
        else if (F.q.length) kind = F.q[0];
        if (!kind) { F.wait = null; continue; }
        const why = fabWhy(kind, C);
        if (why) { F.wait = why; if (!auto) F.q.shift(); continue; }   // (an order it can't make here is dropped)
        const cost = fabCost(kind, C), miss = missingFor(cost, C);
        if (miss || (kind === 'oneway' && C.res.iron - cost.iron < CFG.rocket.ironReserve)) { F.wait = `waiting for ${miss || 'iron'}`; continue; }
        for (const r in cost) C.res[r] -= cost[r];
        if (!auto) F.q.shift();
        F.cur = { kind, auto }; F.t = 0; F.wait = null;
        floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, `Building a ${FAB_NAME[kind].toLowerCase()}: -${costText(cost)}`, '#f2c14e');
      }
      F.t += dt * clamp(C.sat ?? 1, 0.1, 1);       // short of power: slower
      if (F.t < FAB.T[F.cur.kind]) continue;
      const kind = F.cur.kind; F.cur = null; F.t = 0;
      if (kind === 'oneway') { F.st++; floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, 'Rocket ready: a hauler takes it to a pad', '#f2c14e'); continue; }
      // a reusable rocket: towed to a launch pad like one that has just landed
      game.shuttles.push({ id: ++shuttleId, w: WORLD, c: C.id, pad: b.i, at: b.i, state: 'landed', fuel: 0, cargo: {}, people: 0, plan: [], runs: 0, since: game.time - 3 });
      floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, 'Reusable rocket ready: off to a launch pad', '#f2c14e');
    }
  }
}
// ---------- freight between worlds (owner, 2026-11-30; as missions since 2026-12-02) ----------
// Rockets aren't tied to a pad: one that lands is towed to any free pad there (one whose mission needs it first).
const SH_SITS = ['docked', 'aside'];
// a pad already holding (or about to hold) a reusable rocket
const padTaken = (p, but) => game.shuttles.some(o => o !== but && o.w === WORLD && ((o.pad === p.i && SH_SITS.includes(o.state)) || (o.state === 'tow' && o.towTo === p.i)));
// can this rocket fly from world a to world b (its range, from where it is; or the Alcubierre drive at a)
const reachFrom = (sh, a, b) => a !== b && (worldGap(a, b) <= shRange(sh) || !!warpFree(a));
// a hauler of C free to carry a finished rocket from a factory to a pad: the job, or null
function fabHaulJob(v, C, here) {
  for (const f of fabsOf(C)) {
    if (!f.fab || f.fab.st < 1 || !here(f.i)) continue;
    const pads = padsOf(C).filter(p => padFree(p) && padNeed(p) !== 'reuse' && sameLand(p.i, f.i));
    const p = pads.filter(padWants)[0] || pads.sort((a, c) => tileDist(a.i, ...tileCenter(f.i)) - tileDist(c.i, ...tileCenter(f.i)))[0];
    if (!p) continue;
    f.fab.st--; f.fab.out = (f.fab.out || 0) + 1; p.rkIn = v.id;
    return { type: 'rocketHaul', fab: f.i, pad: p.i };
  }
  return null;
}
// a rocket the hauler won't deliver after all goes back to its factory (or onto the pad it was meant for)
function rocketBack(J) {
  const f = buildingAt(J.fab), p = buildingAt(J.pad);
  if (p && p.rkIn != null) p.rkIn = null;
  if (f && f.fab) { f.fab.out = Math.max(0, (f.fab.out || 0) - 1); f.fab.st++; }
}
function stepPads(dt) {
  const R = CFG.rocket;
  for (const C of game.countries) {
    if (!C.alive) continue;
    const pads = padsOf(C);
    C.space = { drills: 0, pads: pads.length };
    if (!pads.length) continue;
    for (const b of game.buildings) if (b.type === 'drill' && !underway(b) && owner[b.i] && countryAt(b.i) === C) C.space.drills++;
    // everything waiting for fuel here: rockets on pads, and reusable rockets sitting on their pads
    const tanks = [];
    for (const b of pads) { b.paused = false; padSlots(b); }   // (no pausing any more: pads take their missions)
    if (game.time - mqMoveAt > 2 || game.time < mqMoveAt) { mqMoveAt = game.time; mqRelocate(C); }
    for (const b of pads) {
      b.useFuel = 0;
      const busy = padBusy(b);
      // (rockets are no longer built here: a rocket factory makes them and haulers bring them: see stepFabs)
      if (b.rocket && b.rocket.fuel < R.tank && !busy) tanks.push({ o: b.rocket, cap: R.tank, pad: b });
      for (const sh of game.shuttles) if (sh.w === WORLD && sh.pad === b.i && sh.state === 'docked' && sh.fuel < CFG.shuttle.tank) tanks.push({ o: sh, cap: CFG.shuttle.tank, pad: b });
    }
    if (!tanks.length) { for (const b of pads) missionStep(b, C); continue; }
    let from = C.space.drills * R.drillFuel * (C.sat ?? 1) * dt;   // the drills' output, shared
    let oilUse = 0;
    for (const T of tanks) {
      const share = from / tanks.length;
      let got = Math.min(share, T.cap - T.o.fuel);
      if (!C.space.drills) {                       // no drills: burn oil, slowly and dearly
        const can = Math.max(0, C.res.oil - R.oilKeep), oil = Math.min(R.padOil * dt, can, (T.cap - T.o.fuel) / R.oilFuel);
        oilUse += oil; got = oil * R.oilFuel;
      }
      T.o.fuel = Math.min(T.cap, T.o.fuel + got); T.pad.useFuel += dt > 0 ? got / dt : 0;
      if (T.o === T.pad.rocket && T.o.fuel >= T.cap - 1e-6 && !T.o.told) { T.o.told = true; floatText(T.pad.i % W + 0.5, ((T.pad.i / W) | 0) - 1.5, 'Rocket ready', '#f2c14e'); }
    }
    C.res.oil -= oilUse; C.rates.oil -= dt > 0 ? oilUse / dt : 0;
    for (const b of pads) missionStep(b, C);        // the pad's NOW mission goes when its rocket is ready
  }
}
// ---------- hand flight: real thrust, mass, gravity and air ----------
function launchRocket(b) {
  if (padBusy(b)) return toast('A reusable rocket is using this pad: nothing else can launch until it flies');
  if (!b.rocket) return;
  const now = padNow(b);                           // flying by hand skips the queue: the NOW mission waits as NEXT (owner)
  if (now) { const nx = padNext(b); if (nx) { nx.at = null; mqFront(nx); } now.at.s = 'x'; }
  const x = b.i % W + 0.5, y = ((b.i / W) | 0) + 0.5;
  const f = { x, y, vx: 0, vy: 0, a: Math.atan2(y - DISK.cy, x - DISK.cx), fuel: b.rocket.fuel, throttle: 1, engine: false,
    landed: true, left: false, orbit: false, t: 0, trail: [[x, y]], n: ++rocketCount, pad: b.i, home: countryAt(b.i) ? countryAt(b.i).id : null, w: WORLD };
  b.rocket = null;
  if (bestComputer() >= 0) f.nav = { t0: game.time, pick: null, open: true, fuel0: f.fuel };   // the computer's navigation menu and countdown
  game.flights.push(f);
  takeRocket(f);
  showBuildingCard(null);
  toast(say('Rocket on the pad. Space: engine on / off · W / S: throttle · A / D: turn · Esc: let go',
    'Rocket on the pad. Engine starts it, ▲ ▼ set the throttle, ◀ ▶ turn.'));
}
function toggleEngine(f) {
  if (!f) return;
  if (navCounting(f)) return toast(`Countdown: ${navLeft(f)}… the engine can start at zero`);
  f.engine = !f.engine;
  if (f.engine && f.throttle < 0.05) f.throttle = 1;
  if (f.engine && f.fuel <= 0) toast('No fuel left: the engine has nothing to burn');
}
function takeRocket(f) {
  if (f && (f.w || 0) !== WORLD) viewWorld(f.w || 0);   // (a rocket flown from another world: go and look at it there)
  stopFollow(); cam.anim = null;
  game.driving = null; game.flying = f;
  setTool(null); setAiming(false); toggleBuildMenu(false);
  if (cam.zoom > 6) cam.zoom = 6;
}
function gravityAt(x, y) {
  const F = CFG.rocket.flight, R = DISK.R, dx = x - DISK.cx, dy = y - DISK.cy, r = Math.max(1e-6, Math.hypot(dx, dy));
  const g = r >= R ? F.mu / (r * r) : F.mu / (R * R) * (r / R) ** 3;   // over the land: weak, so a rocket can coast out to the rim
  return [-dx / r * g, -dy / r * g, r];
}
// the air: thin high over the land, thickest at the rim where a rocket climbs out, thinning to nothing past it
const airAt = r => { const F = CFG.rocket.flight; return r <= DISK.R ? 0.05 + 0.95 * (r / DISK.R) ** 12 : r >= DISK.R + F.atm ? 0 : Math.exp(-(r - DISK.R) / F.scaleH); };
const rocketMass = f => CFG.rocket.flight.dry + CFG.rocket.flight.wet * f.fuel / CFG.rocket.tank;
function orbitOf(x, y, vx, vy) {
  const mu = CFG.rocket.flight.mu, dx = x - DISK.cx, dy = y - DISK.cy, r = Math.hypot(dx, dy), v2 = vx * vx + vy * vy;
  const eps = v2 / 2 - mu / r, h = dx * vy - dy * vx, rv = dx * vx + dy * vy;
  const ex = ((v2 - mu / r) * dx - rv * vx) / mu, ey = ((v2 - mu / r) * dy - rv * vy) / mu, e = Math.hypot(ex, ey);
  const pe = h * h / mu / (1 + e);
  if (eps >= 0) return { escape: true, pe, e, ex, ey };
  const a = -mu / (2 * eps);
  return { escape: false, pe, ap: a * (1 + e), e, ex, ey, period: 2 * Math.PI * Math.sqrt(a * a * a / mu) };
}
function stepFlight(f, dt) {
  const F = CFG.rocket.flight, on = game.flying === f && !buildOpen && !modalOpen;
  const key = (...ks) => on && ks.some(k => keys.has(k));
  if (key('shift')) f.throttle = 1;
  if (key('e', 'w', 'arrowup')) f.throttle = Math.min(1, f.throttle + F.throttleRate * dt);
  if (key('q', 's', 'arrowdown')) f.throttle = Math.max(0, f.throttle - F.throttleRate * dt);
  f.a += ((key('d', 'arrowright') ? 1 : 0) - (key('a', 'arrowleft') ? 1 : 0)) * F.turn * dt;
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, tank = CFG.rocket.tank;
  for (let k = 0; k < n && !f.done; k++) {
    const m = rocketMass(f);
    if (f.engine && navCounting(f)) f.engine = false;   // (no engine before the countdown reaches zero)
    let thrust = f.fuel > 0 && f.engine ? F.thrust * f.throttle : 0;
    const burn = thrust / F.ve / F.wet * tank * h;
    if (burn > f.fuel) { thrust *= f.fuel / burn; f.fuel = 0; } else f.fuel -= burn;
    f.burning = thrust > 0;
    const [gx, gy, r] = gravityAt(f.x, f.y);
    if (f.landed) { if (thrust / m <= Math.hypot(gx, gy)) continue; f.landed = false; }
    let ax = gx + Math.cos(f.a) * thrust / m, ay = gy + Math.sin(f.a) * thrust / m;
    const v = Math.hypot(f.vx, f.vy), air = airAt(r);
    if (air > 0 && v > 0) { const d = F.drag * air * v / m; ax -= f.vx * d; ay -= f.vy * d; }
    f.vx += ax * h; f.vy += ay * h;                // semi-implicit Euler: orbits stay closed
    f.x += f.vx * h; f.y += f.vy * h; f.t += h;
    const r2 = Math.hypot(f.x - DISK.cx, f.y - DISK.cy), vr = ((f.x - DISK.cx) * f.vx + (f.y - DISK.cy) * f.vy) / r2;
    if (r2 > DISK.R) f.left = true;
    if (r2 < DISK.R && f.t > 1.5 && vr < -2) return crashRocket(f);
    if (r2 > DISK.R * F.lost) { endFlight(f); toast('The rocket drifted off into deep space.'); return; }
  }
  if (f.landed) return;
  navArrived(f);
  const last = f.trail[f.trail.length - 1];
  if (Math.hypot(f.x - last[0], f.y - last[1]) > 3) { f.trail.push([f.x, f.y]); if (f.trail.length > 1500) f.trail.shift(); }
  const o = orbitOf(f.x, f.y, f.vx, f.vy), r = Math.hypot(f.x - DISK.cx, f.y - DISK.cy), safe = DISK.R + F.atm;
  const inOrbit = !o.escape && r > safe && o.pe > safe;
  if (inOrbit && !f.orbit) {
    f.orbit = true;
    if (!f.everOrbit) { f.everOrbit = true; floatText(f.x, f.y - 6, 'IN ORBIT!', '#f2c14e'); toast(`Rocket ${f.n} is in orbit: ${Math.round(o.pe - DISK.R)} to ${Math.round(o.ap - DISK.R)} tiles above the rim, once round every ${Math.round(o.period)} s. ${say('Enter', 'Tap the button')} to make it a space station.`); }
  } else if (!inOrbit) f.orbit = false;
}
function crashRocket(f) {
  const i = idx(clamp(Math.floor(f.x), 0, W - 1), clamp(Math.floor(f.y), 0, H - 1));
  floatText(f.x, f.y, 'Rocket lost', '#ff7a6b');
  toast(`Rocket ${f.n} came back down ${biome[i] === OCEAN ? 'into the ocean' : 'on the land'} and was lost.`);
  game.blasts.push({ x: f.x, y: f.y, t: 0, R: 2.5, life: 1.1, big: false, seed: (f.x * 31 + f.y * 17) | 0 });
  endFlight(f);
}
function endFlight(f) { f.done = true; if (game.flying === f) game.flying = null; }
function flightStatus(f) {
  const F = CFG.rocket.flight, r = Math.hypot(f.x - DISK.cx, f.y - DISK.cy), o = orbitOf(f.x, f.y, f.vx, f.vy);
  if (f.landed) return 'On the pad';
  if (f.orbit) return 'In orbit';
  if (o.escape) return 'Escaping the world';
  if (r <= DISK.R) return 'Climbing over the land';
  if (r < DISK.R + F.atm) return 'In the upper air';
  return o.pe < DISK.R ? 'Falling back' : 'Coasting';
}
// the path ahead (gravity and air, engine off) until it lands, leaves, or comes round once
function predictPath(f) {
  const pts = [], h = 0.2, m = rocketMass(f), F = CFG.rocket.flight;
  let x = f.x, y = f.y, vx = f.vx, vy = f.vy, ang = 0, prev = Math.atan2(y - DISK.cy, x - DISK.cx);
  for (let k = 0; k < 2500; k++) {
    const [gx, gy, r] = gravityAt(x, y), air = airAt(r), v = Math.hypot(vx, vy);
    let ax = gx, ay = gy;
    if (air > 0 && v > 0) { const d = F.drag * air * v / m; ax -= vx * d; ay -= vy * d; }
    vx += ax * h; vy += ay * h; x += vx * h; y += vy * h;
    if (k % 3 === 0) pts.push([x, y]);
    const a = Math.atan2(y - DISK.cy, x - DISK.cx);
    let da = a - prev; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    ang += da; prev = a;
    const r2 = Math.hypot(x - DISK.cx, y - DISK.cy);
    if (r2 < DISK.R && ((x - DISK.cx) * vx + (y - DISK.cy) * vy) < 0 && k > 5) return { pts, end: 'crash' };
    if (Math.abs(ang) > 2 * Math.PI) return { pts, end: 'loop' };
    if (r2 > DISK.R * 12) return { pts, end: 'away' };
  }
  return { pts, end: 'more' };
}
// ---------- space stations ----------
const stationCap = st => CFG.station.cap * st.level;
const stationByN = n => game.orbitals.find(st => st.n === n);
const myStations = () => game.orbitals.filter(st => st.nation == null);
// a station in a circular orbit at height `alt` above the rim (AI nations put theirs up this way)
function circularStation(alt, ang, extra) {
  const r = DISK.R + alt, v = Math.sqrt(CFG.rocket.flight.mu / r);
  return { n: ++stationCount, x: DISK.cx + Math.cos(ang) * r, y: DISK.cy + Math.sin(ang) * r, vx: -Math.sin(ang) * v, vy: Math.cos(ang) * v,
    people: 0, level: 1, res: { wood: 0, stone: 0, iron: 0 }, runs: 0, a: 0, ...extra };
}
// ---------- ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station ----------
const STATION_ORDER = { cost: { iron: 40, stone: 40 }, alt: 40, T: 9 };
function orderStation(b) {
  const C = countryAt(b.i), cost = STATION_ORDER.cost;
  if (!C || rocketState(b) !== 'ready' || padBusy(b) || missingFor(cost, C)) return;
  for (const r in cost) C.res[r] -= cost[r];
  b.rocket = null;
  const [x0, y0] = tileCenter(b.i), ang = Math.atan2(y0 - DISK.cy, x0 - DISK.cx);
  game.stationOrders.push({ pad: b.i, home: C.id, x0, y0, ang, t: 0, T: STATION_ORDER.T });
  floatText(x0, y0 - 1.5, 'Lift-off: station rocket', '#f2c14e');
  toast('The station rocket is on its way to orbit.');
}
function orderPos(o, lead = 0) {
  const u = clamp((o.t + lead) / o.T, 0, 1), e = u * u * (3 - 2 * u), r0 = Math.hypot(o.x0 - DISK.cx, o.y0 - DISK.cy), r1 = DISK.R + STATION_ORDER.alt;
  const r = lerp(r0, r1, Math.min(1, e * 1.4)), a = o.ang + e * e * 0.35;   // up first, then leaning into orbit
  return [DISK.cx + Math.cos(a) * r, DISK.cy + Math.sin(a) * r];
}
function stepStationOrders(dt) {
  for (const o of game.stationOrders) {
    o.t += dt;
    if (o.t < o.T) continue;
    o.done = true;
    const home = liveCountry(o.home), st = circularStation(STATION_ORDER.alt, o.ang + 0.35, { home: home ? home.id : null, pad: o.pad });
    game.orbitals.push(st);
    const pad = buildingAt(o.pad);
    floatText(st.x, st.y - 6, `Station ${st.n}!`, '#f2c14e');
    notify(`🛰 Space Station ${st.n} is in orbit`, `Its people are all scientists. Your launch pads supply it by themselves: a supply mission joins their queue whenever it needs people or goods.`);
  }
  if (game.stationOrders.some(o => o.done)) game.stationOrders = game.stationOrders.filter(o => !o.done);
}
function drawStationOrders(z) {
  for (const o of game.stationOrders) { const [x, y] = orderPos(o), [x2, y2] = orderPos(o, 0.05); drawMovingRocket(x, y, x2, y2, z * 1.4, 'rocket'); }
}
// the hint, once you can: a glowing marker over your launch pads (or a word on where to build one)
function drawStationHint(z) {
  if (WORLD || !game.research.done.has('spaceflight') || myStations().length || game.stationOrders.length || game.flights.length) return;
  const pulse = 0.5 + 0.5 * Math.sin(game.time * 4);
  for (const b of game.buildings) {
    if (b.type !== 'pad' || !owner[b.i] || underway(b)) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) continue;
    const r = Math.max(12, z * 1.5) + pulse * 6;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.strokeStyle = `rgba(242,193,78,${0.45 + 0.5 * pulse})`; ctx.lineWidth = 3; ctx.stroke();
    pill(sx, sy - r - 14, say('★ Click: build a space station', '★ Tap: build a space station'), { size: 11, fg: '#f2c14e', border: '#f2c14e' });
  }
}
function makeStation(f) {
  if (!f || !f.orbit) return toast('Get the rocket into a stable orbit first (its low point above the air)');
  if (f.w) return toast(`Space stations orbit ${WORLDS[0].name} only: launch from there to build one`);   // (owner's option a: stations still go up from home)
  let home = liveCountry(f.home ?? -1), pad = f.pad != null ? buildingAt(f.pad) : null;
  if (!home) home = activeCountry();
  if (!pad || pad.type !== 'pad' || countryAt(pad.i) !== home) pad = padsOf(home)[0] || null;
  const st = { n: ++stationCount, x: f.x, y: f.y, vx: f.vx, vy: f.vy, home: home ? home.id : null, pad: pad ? pad.i : null,
    people: 0, level: 1, res: { wood: 0, stone: 0, iron: 0 }, runs: 0, a: 0 };
  game.orbitals.push(st);
  endFlight(f);
  floatText(st.x, st.y - 6, `Station ${st.n}!`, '#f2c14e');
  toast(`Rocket ${f.n} is now Space Station ${st.n}. Your launch pads supply it by themselves. Its people count toward your research.`);
  showStationCard(st);
}
function stepOrbit(st, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n;
  for (let k = 0; k < n; k++) {
    const [gx, gy] = gravityAt(st.x, st.y);
    st.vx += gx * h; st.vy += gy * h; st.x += st.vx * h; st.y += st.vy * h;
  }
  st.a += dt * 0.25;
}
function incomingStation(st) {
  const inc = { people: 0, wood: 0, stone: 0, iron: 0 };
  for (const r of game.supplyRuns) if (r.st === st.n) for (const k in inc) inc[k] += r.cargo[k] || 0;
  for (const sh of game.shuttles) for (const p of sh.state === 'fly' ? sh.plan : []) if (p.st === st.n && p.drop) for (const k in inc) inc[k] += p.drop[k] || 0;
  return inc;
}
// what a station could use from home right now: people while it has room, goods while it's short of its next expansion
function stationWants(st, C, room = Infinity) {
  const S = CFG.station, inc = incomingStation(st), cargo = { people: 0, wood: 0, stone: 0, iron: 0 };
  cargo.people = Math.floor(Math.max(0, Math.min(S.people, room, C.people - 40, stationCap(st) - st.people - inc.people)));
  for (const r of ['wood', 'stone', 'iron']) {
    const want = (CFG.station.expand[r] || 15) * 1.5 - st.res[r] - inc[r];
    cargo[r] = Math.floor(Math.max(0, Math.min(S.each, C.res[r] - S.keep, want)));
  }
  return cargo;
}
// a disposable supply rocket: the pad's fuelled rocket flies up by itself, loaded with what home can spare
function launchSupply(b, C, st) {
  const cargo = stationWants(st, C);
  if (!(cargo.people + cargo.wood + cargo.stone + cargo.iron)) return false;   // nothing to send yet: it waits
  C.people -= cargo.people;
  for (const r of ['wood', 'stone', 'iron']) C.res[r] -= cargo[r];
  const [fx, fy] = tileCenter(b.i);
  game.supplyRuns.push({ st: st.n, t: 0, T: CFG.station.trip, fx, fy, cargo });
  b.rocket = null;
  floatText(fx, fy - 1.5, `Supply rocket to Station ${st.n}`, '#f2c14e');
  return true;
}
function stepSupplyRuns(dt) {
  for (const r of game.supplyRuns) {
    r.t += dt;
    if (r.t < r.T) continue;
    r.done = true;
    const st = stationByN(r.st);
    if (st) unloadStation(st, r.cargo, r.cargo.people);
  }
  if (game.supplyRuns.some(r => r.done)) game.supplyRuns = game.supplyRuns.filter(r => !r.done);
}
function unloadStation(st, cargo, people) {
  st.people += people || 0;
  for (const k of ['wood', 'stone', 'iron']) st.res[k] += cargo[k] || 0;
  st.runs++;
  const got = [people ? `${people} people` : '', ...['wood', 'stone', 'iron'].filter(k => cargo[k]).map(k => `${Math.round(cargo[k])} ${k}`)].filter(Boolean).join(', ');
  floatText(st.x, st.y - 4, `+${got || 'supplies'}`, '#7bd389');
}
function expandStation(st) {
  if (!st) return;
  const E = CFG.station.expand, miss = Object.keys(E).find(r => st.res[r] < E[r]);
  if (miss) return toast(`Station ${st.n} needs ${E[miss]} ${miss} in its own stock to grow: supply rockets bring it`);
  for (const r in E) st.res[r] -= E[r];
  st.level++;
  floatText(st.x, st.y - 5, `Station ${st.n}: room for ${stationCap(st)}`, '#f2c14e');
}
function supplyPos(r, lead = 0) {
  const st = stationByN(r.st), u = clamp((r.t + lead) / r.T, 0, 1), e = u * u * (3 - 2 * u);
  const [tx, ty] = st ? [st.x, st.y] : [r.fx, r.fy];
  let x = lerp(r.fx, tx, e), y = lerp(r.fy, ty, e);
  const dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * 60;
  return [x + dx / d * bow, y + dy / d * bow];
}
// ---------- reusable rockets: big interplanetary freighters (and station supply on the way) ----------
// A reusable rocket sits on a launch pad while trucks bring its load and the pad fuels it. Full and loaded, it flies:
// past a space station that needs supplies (from home), then to another world's landing pad (or home's). There trucks
// take the cargo away, and a truck tows the rocket to that world's launch pad to load and fuel for the trip back.
// Fields: w (the world it's on), c (the domain it belongs to there), pad (its launch pad), at (tile while landed/towed).
const shuttlesOf = C => game.shuttles.filter(sh => sh.w === WORLD && sh.c === C.id);
function buyShuttle(b) {
  const C = countryAt(b.i), cost = CFG.shuttle.cost;
  if (!C) return;
  if (needsComputer('A reusable rocket')) return;
  const miss = missingFor(cost, C);
  if (miss) return toast(`A reusable rocket needs ${costText(cost)}: short of ${miss}`);
  for (const r in cost) C.res[r] -= cost[r];
  game.shuttles.push({ id: ++shuttleId, w: WORLD, c: C.id, pad: b.i, at: b.i, state: 'docked', fuel: 0, cargo: {}, people: 0, plan: [], runs: 0, since: game.time });
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, 'Reusable rocket: fuelling', '#f2c14e');
}
// where a stop is, in home's coordinates (for drawing flights from home)
function stopPos(stop) {
  if (stop.st != null) { const st = stationByN(stop.st); return st ? [st.x, st.y] : null; }
  if (stop.w) { const b = LOCK[WORLDS[stop.w].body]; return b ? b.pos().slice(0, 2) : null; }   // another world: seen from home, it flies off to it
  return tileCenter(stop.i);
}
// a domain's buildings of a type on some world (and the world's arrays, without swapping it in)
function worldBuildings(w, type) {
  const d = w === WORLD ? { g: game, owner, countryOf } : worldData[w];
  if (!d) return [];
  return d.g.buildings.filter(b => b.type === type && !underway(b) && d.owner[b.i]).map(b => ({ b, c: d.countryOf[b.i] }));
}
const worldCountry = (w, id) => (w === WORLD ? game.countries : worldData[w] ? worldData[w].g.countries : [])[id];
// what a domain is short of (vs its storage), most-short first
function shortages(C) {
  return CARGO_RES.filter(r => C.store && C.store[r]).map(r => [r, Math.max(0, C.store[r] * 0.5 - C.res[r])]).filter(([, n]) => n > 5).sort((p, q) => q[1] - p[1]);
}
// your territories on world w (as { c }), by their settlements
const worldTerritories = w => worldBuildings(w, 'settlement').map(x => ({ c: x.c }));
// round 29: a freighter goes full. After what was asked for, the hold is topped up with what the destination territory
// D is scarcest of (by its stock against its storage), as far as home C can spare (it keeps 80 of each) and D has room.
function fillScarce(load, room, C, D) {
  if (!D || room < 1) return room;
  const ratio = r => (D.res[r] || 0) / Math.max(1, (D.store && D.store[r]) || 100);
  for (const r of CARGO_RES.filter(r => D.store && D.store[r]).sort((p, q) => ratio(p) - ratio(q))) {
    if (room < 1) break;
    const spare = Math.max(0, (C.res[r] || 0) - 80) * 0.8 - (load[r] || 0), space = (D.store[r] || 0) - (D.res[r] || 0) - (load[r] || 0);
    const k = Math.floor(Math.min(room, spare, space));
    if (k >= 1) { load[r] = (load[r] || 0) + k; room -= k; }
  }
  return room;
}
// the world and territory most short of what this rocket's territory C can spare (any world but its own, home included):
// { w, i (where it lands), D, lpad, fwd (a territory with no pad of its own, served through another's) }, or null
function bestDelivery(sh, C, only = null) {
  let col = null, cs = 0;
  for (const P of WORLDS) {
    if (only != null && P.id !== only) continue;
    if (P.id === sh.w || !worldGenerated(P.id) || !reachFrom(sh, sh.w, P.id)) continue;   // out of range: upgrade it, or dock with the Alcubierre drive
    const pads = [...worldBuildings(P.id, 'lpad'), ...worldBuildings(P.id, 'pad')];
    if (!pads.length) continue;
    const seen = new Set();
    for (const { c } of [...pads, ...worldTerritories(P.id)]) {   // round 29: a territory with no pad of its own is served through another pad on that world
      if (seen.has(c)) continue;
      seen.add(c);
      const D = worldCountry(P.id, c);
      if (!D || !D.alive) continue;
      const sc = shortages(D).reduce((t, [r, n]) => t + Math.min(n, Math.max(0, C.res[r] - 80)), 0);
      if (sc <= cs + 20) continue;
      const own = pads.find(x => x.c === c), at = own || pads[0];
      cs = sc; col = { w: P.id, i: at.b.i, D, lpad: at.b.type === 'lpad', fwd: own ? null : c };
    }
  }
  return col;
}
// a docked rocket's run for mission m (a station's supplies, or a supply run to another world), and its load; null
// when there's nothing to carry any more
function planShuttle(sh, m) {
  const C = worldCountry(sh.w, sh.c), L = CFG.shuttle.legs, cap = shCargo(sh);
  if (!C || !C.alive || !m) return null;
  const load = {};
  let room = cap;
  if (m.k === 'supply') {                          // up to a station from home, then back down to land
    const st = stationByN(m.st);
    if (!st || sh.w) return null;
    const w2 = stationWants(st, C, CFG.shuttle.people);
    if (w2.people + w2.wood + w2.stone + w2.iron < 1) return null;
    for (const r of ['wood', 'stone', 'iron']) if (w2[r] > 0) load[r] = w2[r];
    const lp = worldBuildings(0, 'lpad').map(x => x.b).sort((p, q) => tileDist(p.i, ...tileCenter(sh.pad)) - tileDist(q.i, ...tileCenter(sh.pad)))[0];
    return { plan: [{ st: st.n, leg: 'up', drop: { people: w2.people, wood: w2.wood, stone: w2.stone, iron: w2.iron } }, { w: 0, i: lp ? lp.i : sh.pad, leg: 'down', home: true }], load, people: w2.people, fuel: L.up + L.down };
  }
  if (m.order != null) {                           // materials a building site on another world ordered
    const ord = game.shipIns.find(o => o.id === m.order && o.sh == null);
    if (!ord || !reachFrom(sh, sh.w, ord.to || 0)) return null;
    for (const r in ord.res) { const k = Math.floor(Math.min(ord.res[r], room, Math.max(0, C.res[r]))); if (k >= 1) { load[r] = k; room -= k; } }
    if (boxSum(load) < 1) return null;
    ord.sh = sh.id;
    fillScarce(load, room, C, worldCountry(ord.to, ord.c));   // the rest of the hold: what that territory is short of
    return { plan: [{ w: ord.to, i: ord.lpad, leg: 'trip', order: ord.id, ...(sh.w ? { from: sh.w } : {}), ...(ord.to === 0 ? { home: true } : {}), ...(worldGap(sh.w, ord.to || 0) > shRange(sh) ? { warp: true } : {}) }], load, people: 0, fuel: L.trip };
  }
  let col = bestDelivery(sh, C, m.to);             // the territory there most short of what this one can spare
  if (!col && (m.recall || m.bal)) {               // called back, or evening out the rockets: it goes anyway, with what's scarcest there
    if (!reachFrom(sh, sh.w, m.to)) return null;
    const pads = [...worldBuildings(m.to, 'lpad'), ...worldBuildings(m.to, 'pad')];
    if (!pads.length) return null;
    col = { w: m.to, i: pads[0].b.i, D: worldCountry(m.to, pads[0].c), fwd: null };
  }
  if (!col || !col.D) return null;
  for (const [r, n] of shortages(col.D)) { const k = Math.floor(Math.min(n, room, Math.max(0, C.res[r] - 80) * 0.8)); if (k >= 5) { load[r] = (load[r] || 0) + k; room -= k; } if (room < 5) break; }
  room = fillScarce(load, room, C, col.D);         // round 29: it goes full
  if (boxSum(load) < 1 && !m.recall && !m.bal) return null;
  return { plan: [{ w: col.w, i: col.i, leg: 'trip', ...(sh.w ? { from: sh.w } : {}), ...(col.w === 0 ? { home: true } : {}), ...(col.fwd != null ? { fwd: col.fwd } : {}), ...(worldGap(sh.w, col.w) > shRange(sh) ? { warp: true } : {}) }], load, people: 0, fuel: L.trip };
}
// loading: trucks bring each part of the load from the domain's stock (no cars: it's simply loaded)
function shuttleLoadLeft(sh) { return boxSum(sh.want || {}) - (sh.claimed || 0); }
// ---------- round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it ----------
// The order: tow the reusable rocket on pad tile `pi` off to one side; a one-way rocket is ordered if none is coming.
function shuttleAside(pi) {
  const b = buildingAt(pi), C = b && countryAt(pi);
  const sh = b && game.shuttles.find(x => x.w === WORLD && x.pad === pi && x.state === 'docked');
  if (!sh) return false;
  shuttleUnload(sh, C);
  sh.state = 'aside'; sh.asideSeen = !!b.rocket; sh.since = game.time;
  floatText(pi % W + 0.5, ((pi / W) | 0) - 1.5, 'Reusable rocket towed aside', '#9fd0ff');
  return true;
}
// what a reusable rocket cost you in all (bought, then every refit): half of it comes along when it settles
function shuttlePaid(sh) {
  const out = { ...CFG.shuttle.cost };
  for (let k = 1; k <= (sh.mk || 0); k++) for (const r in SHUTTLE_MK[k].cost) out[r] = (out[r] || 0) + SHUTTLE_MK[k].cost[r];
  return out;
}
const SETTLE = { people: 40, keep: 20 };           // (AI's numbers) settlers aboard, and what's always left at home of each good
// the goods for a settling rocket: 'wheat', 'build' (wood, stone, iron), 'all' (a bit of everything you have), or a box
function settleLoad(C, hold, how) {
  const have = r => Math.max(0, Math.floor((C.res[r] || 0) - SETTLE.keep));
  if (how && typeof how === 'object') { const o = {}; let room = hold; for (const r in how) { const k = Math.min(Math.floor(how[r] || 0), have(r), room); if (k > 0) { o[r] = k; room -= k; } } return o; }
  const kinds = how === 'wheat' ? ['wheat'] : how === 'build' ? ['wood', 'stone', 'iron'] : CARGO_RES.filter(r => have(r) > 0);
  const o = {}; let room = hold;
  for (let pass = 0; pass < 4 && room >= 1; pass++) {   // shared out evenly, the rest going to what there's more of
    const open = kinds.filter(r => have(r) - (o[r] || 0) >= 1);
    if (!open.length) break;
    const each = Math.max(1, Math.floor(room / open.length));
    for (const r of open) { const k = Math.min(each, have(r) - (o[r] || 0), room); if (k > 0) { o[r] = (o[r] || 0) + k; room -= k; } }
  }
  return o;
}
// why this rocket can't settle on world w (or null)
function settleWhy(sh, w) {
  const C = worldCountry(sh.w, sh.c);
  if (!game.research.done.has('domes')) return 'Research Bubble Habitats first';
  if (bestComputer() < 0) return 'A computer must steer it';
  if (!canReachWorld(sh, w) && !warpFree(sh.w)) return 'Out of its range: refit it, or build the Alcubierre drive';
  if (!C || C.people < SETTLE.people + 20) return `Needs ${SETTLE.people} settlers to spare`;
  return null;
}
// the order: the reusable rocket on pad tile pi flies for good to (tx, ty) on world w with goods `how`, and settles there
function settleShuttle(pi, w, tx, ty, how) {
  const sh = game.shuttles.find(x => x.w === WORLD && x.pad === pi && (x.state === 'docked' || x.state === 'aside'));
  const C = countryAt(pi), why = sh ? settleWhy(sh, w) : 'The rocket is gone';
  if (why) { toast(why); return false; }
  shuttleUnload(sh, C);
  const goods = settleLoad(C, shCargo(sh), how);
  for (const r in goods) C.res[r] -= goods[r];
  const kit = { ...goods };
  for (const [r, n] of Object.entries(shuttlePaid(sh))) kit[r] = (kit[r] || 0) + Math.floor(n / 2);   // half of what the rocket cost
  C.people -= SETTLE.people;
  sh.dead = true;
  game.shuttles = game.shuttles.filter(x => x !== sh);
  const [fx, fy] = tileCenter(pi), warp = !canReachWorld(sh, w) && warpFree(WORLD);
  game.colonyShips.push({ w, tx, ty, n: SETTLE.people, kit, t: 0, T: warp ? WARP.trip : WORLDS[w].trip / shMk(sh).speed, fx, fy, from: WORLD, warp, big: true });
  if (warp) game.warp.busy = 'colony';
  floatText(fx, fy - 1.5, `Reusable rocket to ${WORLDS[w].short}: it won't come back`, '#f2c14e');
  notify('🚀 A reusable rocket has gone for good', `It is flying ${SETTLE.people} settlers and ${costText(kit)} to ${WORLDS[w].name}, and will not come back.`);
  return true;
}
// Colony ship… → Big settler ship: pick the goods, then the spot, then "Are you sure?" (round 29; owner, 2026-12-02)
function askSettleGoods(b, w) {
  const C = countryAt(b.i), hold = shCargo({ mk: Math.max(0, ...game.shuttles.map(sh => sh.mk || 0)) }), pv = how => costText(settleLoad(C, hold, how)) || 'nothing to spare';
  const go = how => { showBuildingCard(null); startColony(b, w, { big: true, how }); };
  showModal(`<div class="md-title">Big settler ship to ${WORLDS[w].name}</div><div class="md-body">A reusable rocket takes ${SETTLE.people} settlers and up to ${hold} goods from the territory of the pad that flies it, plus half of what the rocket cost. <b>It will not come back.</b> What should it carry?</div>`,
    [{ label: `Fill with wheat (${pv('wheat')})`, cls: 'go', act: () => go('wheat') },
     { label: `Fill with building materials (${pv('build')})`, act: () => go('build') },
     { label: 'Fill with everything', act: () => go('all') },
     { label: 'Custom…', act: () => askSettleCustom(b, w, hold) },
     { label: 'Cancel', act: () => {} }]);
}
const halfBox = o => Object.fromEntries(Object.entries(o).map(([r, n]) => [r, Math.floor(n / 2)]));
function askSettleCustom(b, w, hold) {
  const C = countryAt(b.i), rs = CARGO_RES.filter(r => (C.res[r] || 0) - SETTLE.keep >= 1);
  showModal(`<div class="md-title">Custom load (up to ${hold})</div><div class="md-body settle-custom">${rs.map(r => `<label>${r} <input type="number" min="0" step="10" data-r="${r}" value="0"> <span class="d">of ${fmtNum(Math.floor(C.res[r] - SETTLE.keep))}</span></label>`).join('')}</div>`,
    [{ label: 'Choose the spot', cls: 'go', act: () => { const how = {}; document.querySelectorAll('.settle-custom input').forEach(el => { const n = Math.max(0, +el.value || 0); if (n) how[el.dataset.r] = n; }); showBuildingCard(null); startColony(b, w, { big: true, how }); } },
     { label: 'Back', act: () => askSettleGoods(b, w) }]);
}
function stepShuttlesGround(dt) {
  for (const o of game.shipIns) {
    if (o.sh != null && !game.shuttles.some(sh => sh.id === o.sh)) o.sh = null;   // its rocket was lost: another one goes
    if (o.to === WORLD && o.sh == null) { const b = buildingAt(o.site); if (!b || !b.site) o.done = true; }   // built (or cancelled): no more needed
  }
  if (game.shipIns.some(x => x.done)) game.shipIns = game.shipIns.filter(x => !x.done);
  for (const sh of game.shuttles) {
    if (sh.w !== WORLD) continue;
    const C = game.countries[sh.c];
    if (!C || !C.alive) {                          // its domain is gone: it goes to whoever has that pad now, or is lost
      const nc = sh.state === 'docked' && owner[sh.pad] ? countryOf[sh.pad] : -1;
      if (nc >= 0) sh.c = nc; else sh.dead = true;
      continue;
    }
    if (sh.state === 'landed') {                   // unloaded into the yard on landing; now it needs towing to a launch pad
      if (buildingAt(sh.at) && buildingAt(sh.at).type === 'pad') { sh.state = 'docked'; sh.pad = sh.at; sh.since = game.time; continue; }
      if (game.time - sh.since < 3) continue;
      const all = padsOf(C), free = all.filter(p => !p.rocket && !padTaken(p, sh));   // one rocket a pad (owner)
      const pref = p => { const n = padNeed(p); return n === 'reuse' ? 0 : n ? 2000 : 1000; };   // a pad whose mission needs it first, then a pad with none
      const pad = free.sort((p, q) => pref(p) + tileDist(p.i, ...tileCenter(sh.at)) - pref(q) - tileDist(q.i, ...tileCenter(sh.at)))[0];
      if (!pad) { sh.note = all.length ? 'Waiting for a free launch pad' : 'No launch pad here to tow it to'; continue; }
      sh.note = null; sh.towTo = pad.i;
      if (!game.cars.some(v => v.country === C.id)) { if (game.time - sh.since > 10) { sh.state = 'docked'; sh.pad = pad.i; sh.at = pad.i; sh.since = game.time; } continue; }
      sh.state = 'tow'; sh.tower = null;
      continue;
    }
    if (sh.state === 'tow') {
      if (sh.tower != null && !game.cars.some(v => v.id === sh.tower)) sh.tower = null;   // its truck was lost
      continue;                                    // a truck comes for it (see carNextJob)
    }
    if (sh.state === 'aside') {                    // towed off so a one-way rocket can use the pad: back on once the pad's mission no longer needs one
      const p0 = buildingAt(sh.pad);
      if (!p0 || p0.type !== 'pad') { sh.state = 'docked'; continue; }   // its pad is gone: the usual "find a pad" below
      if (p0.rocket) sh.asideSeen = true;
      else if (padNeed(p0) !== 'one' && !padBusy(p0)) {
        sh.state = 'docked'; sh.asideSeen = false; sh.since = game.time; sh.planAt = game.time;
        floatText(p0.i % W + 0.5, ((p0.i / W) | 0) - 1.5, 'Reusable rocket back on the pad', '#9fd0ff');
      }
      continue;
    }
    if (sh.state !== 'docked') continue;
    const pad = buildingAt(sh.pad);
    if (!pad || pad.type !== 'pad' || countryAt(pad.i) !== C) { const p2 = padsOf(C)[0]; if (p2) sh.pad = sh.at = p2.i; continue; }
    if (!sh.plan.length) continue;                 // (its runs come from the pads' missions: missionStep plans them)
    const loaded = shuttleLoadLeft(sh) < 1 && !(sh.claimed > 0.5), waited = game.time - sh.since > 180;   // round 29: it goes when full (its load is planned as full as the territory can make it); 3 min only if the haulers can't bring it
    const heavy = 1 + 0.5 * clamp((boxSum(sh.cargo || {}) + (sh.wantPeople || 0) * 2) / shCargo(sh), 0, 1);   // a full hold burns half as much fuel again
    if (bestComputer() < 0) { if (!sh.toldComp) { sh.toldComp = true; needsComputer('A reusable rocket'); } continue; }   // nothing to steer it
    sh.toldComp = false;
    const warpNext = sh.plan[0] && sh.plan[0].warp;
    if (warpNext && !warpFree(sh.w, sh.id)) {      // the drive has moved on (or is busy): wait for it, or fly the normal way if we can
      if (canReachWorld(sh, sh.plan[0].w || sh.plan[0].from || 1)) delete sh.plan[0].warp; else { sh.note = 'Waiting for the Alcubierre drive'; continue; }
    }
    if (sh.fuel >= Math.min(CFG.shuttle.tank, sh.needFuel * heavy) - 0.5 && (loaded || waited)) {
      if (sh.plan[0] && sh.plan[0].warp) { game.warp.busy = sh.id; sh.jumped = false; }
      sh.needFuel = Math.min(sh.fuel, sh.needFuel * heavy);
      sh.people = Math.floor(Math.max(0, Math.min(sh.wantPeople || 0, C.people - 30))); C.people -= sh.people;
      sh.want = {}; sh.claimed = 0;
      sh.fuel -= sh.needFuel; sh.state = 'fly';
      startLeg(sh, sh.w === 0 ? tileCenter(sh.pad) : (LOCK[WORLDS[sh.w].body] ? LOCK[WORLDS[sh.w].body].pos().slice(0, 2) : [DISK.cx, DISK.cy]));
      sh.launchW = sh.w; sh.launchAt = sh.pad; sh.launchT = game.time;
      floatText(pad.i % W + 0.5, ((pad.i / W) | 0) - 1.5, 'Lift-off!', '#f2c14e');
    }
  }
  if (game.shuttles.some(sh => sh.dead)) game.shuttles = game.shuttles.filter(sh => !sh.dead);
}
// in the air: the legs of the run (it's in space, so this runs once a frame from home)
function stepShuttlesAir(dt) {
  for (const sh of game.shuttles) {
    if (sh.state !== 'fly') continue;
    sh.t += dt;
    if (sh.t < sh.T) continue;
    const stop = sh.plan.shift();
    if (stop.st != null) {                         // a station on the way: its share of the cargo goes aboard
      const st = stationByN(stop.st), d = stop.drop || {};
      const part = {};
      for (const r of ['wood', 'stone', 'iron']) { const k = Math.min(d[r] || 0, sh.cargo[r] || 0); if (k > 0) { part[r] = k; sh.cargo[r] -= k; } }
      if (st) unloadStation(st, part, sh.people);
      sh.people = 0;
      startLeg(sh, st ? [st.x, st.y] : tileCenter(sh.pad));
      continue;
    }
    // down on a world: cargo into the landing pad's yard, for the trucks there
    const w = stop.w || 0;
    // its landing pad is gone: another of yours on that world; else back to the world it came from; else open ground
    const lpadsOn = ww => (ww === WORLD || worldGenerated(ww)) ? onWorld(ww, () => byType('lpad').filter(q => q.type === 'lpad' && owner[q.i] && !underway(q)).map(q => q.i)) : [];
    // (a run planned back to its own launch pad, when there is no landing pad, may land there too)
    const padOk = (ww, i) => (ww === WORLD || worldGenerated(ww)) && onWorld(ww, () => { const q = buildingAt(i); return !!q && q.type === 'pad' && !!owner[i] && !underway(q); });
    if (stop.st == null && !lpadsOn(w).includes(stop.i) && !(stop.i === sh.pad && padOk(w, stop.i))) {
      const alt = lpadsOn(w);
      if (alt.length) stop.i = alt[0];
      else {
        const from = sh.launchW ?? 0, back = from !== w && !stop.turned ? lpadsOn(from) : [];
        if (back.length) {
          sh.plan = [{ w: from, i: back[0], leg: 'trip', turned: true }];
          startLeg(sh, tileCenter(sh.pad));
          notify('🚀 A rocket turned back', `Its landing pad on ${WORLDS[w].name} is gone, and there is no other: it is flying back to ${WORLDS[from].name}.`);
          continue;
        }
        const p = landChance(sh);
        if (Math.random() >= p) {
          sh.dead = true; sh.cargo = {}; sh.people = 0;
          notify('🚀 A rocket was lost', `It had no landing pad left to come down on, tried open ground on ${WORLDS[w].name}, and crashed (it had a ${Math.round(p * 100)}% chance).`);
          continue;
        }
        notify('🚀 A rocket landed on open ground', `With no landing pad left it came down on open ground on ${WORLDS[w].name}, and made it (a ${Math.round(p * 100)}% chance). It waits there.`);
      }
    }
    if (stop.order) {                              // a shipping order: what came off it; anything left goes on the next run
      const o = game.shipIns.find(x => x.id === stop.order);
      if (o) { for (const r in o.res) o.res[r] = Math.max(0, o.res[r] - (sh.cargo[r] || 0)); o.sh = null; if (boxSum(o.res) < 1) o.done = true; }
      if (game.shipIns.some(x => x.done)) game.shipIns = game.shipIns.filter(x => !x.done);
    }
    sh.w = w; sh.at = stop.i; sh.state = 'landed'; sh.since = game.time; sh.runs++; sh.mission = null;
    onWorld(w, () => {
      const D = owner[stop.i] ? game.countries[countryOf[stop.i]] : null;
      if (D) {
        sh.c = D.id;
        const goods = {};
        for (const r in sh.cargo) if (sh.cargo[r] >= 0.5) goods[r] = sh.cargo[r];
        const F = stop.fwd != null ? game.countries[stop.fwd] && liveCountry(stop.fwd) : null;
        if (F && F !== D && F.alive && boxSum(goods)) {   // round 29: they were for another territory on this world: passed on to it
          const S = byType('settlement').find(q => q.type === 'settlement' && countryAt(q.i) === F);
          if (S) { sendBy(D, F, S.i, goods, false); floatText(stop.i % W + 0.5, ((stop.i / W) | 0) - 1.5, `Landed: on to ${F.short}`, '#7bd389'); for (const r in goods) delete goods[r]; }
        }
        if (boxSum(goods)) { toYard(D, stop.i, goods, { type: 'stock' }); floatText(stop.i % W + 0.5, ((stop.i / W) | 0) - 1.5, `Landed: ${Object.entries(goods).map(([r, n]) => `${Math.round(n)} ${r}`).join(', ')}`, '#7bd389'); }
        D.people += sh.people || 0;
      } else sh.dead = true;                       // nowhere to land: it's lost
    });
    sh.cargo = {}; sh.people = 0; sh.plan = [];
  }
  if (game.shuttles.some(sh => sh.dead)) game.shuttles = game.shuttles.filter(sh => !sh.dead);
}
function startLeg(sh, from) {
  const next = sh.plan[0];
  if (!next) { sh.state = 'docked'; return; }
  sh.from = from; sh.t = 0; sh.leg = next.leg;
  const tw = next.w || 0, gap = next.leg === 'trip' ? (worldGap(sh.w, tw) || WORLDS[next.w || next.from || sh.w || 1].trip) : 0;   // (from the world it is leaving: the Moon to Aries isn't the trip from home)
  sh.T = next.warp ? WARP.trip : (next.leg === 'trip' ? gap * CFG.shuttle.time.trip : CFG.shuttle.time[next.leg]) / shMk(sh).speed;   // later marks fly faster; the drive, near instantly
}
// where a reusable rocket is, seen from home: up curves bow out from the world, landings drop in from above
function shuttlePos(sh, lead = 0) {
  const to = stopPos(sh.plan[0]) || tileCenter(sh.pad), u = clamp((sh.t + lead) / sh.T, 0, 1);
  if (sh.plan[0] && sh.plan[0].warp && game.warp) return warpPath(sh.from, to, u, game.warp);
  const e = sh.leg === 'up' ? u * u : sh.leg === 'down' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
  let x = lerp(sh.from[0], to[0], e), y = lerp(sh.from[1], to[1], e);
  const dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1;
  const bow = Math.sin(Math.PI * u) * (sh.leg === 'trip' ? 120 : 60);
  return [x + dx / d * bow, y + dy / d * bow];
}
// on another world's map: the rocket coming down onto its landing pad, or climbing away from its launch pad
function drawShuttlesHere(z) {
  for (const sh of game.shuttles) {
    let tile = -1, k = 0, retro = false;
    if (sh.state === 'fly' && WORLD && sh.plan[0] && (sh.plan[0].w || 0) === WORLD && sh.t / sh.T > 0.8) { tile = sh.plan[0].i; k = (1 - sh.t / sh.T) / 0.2; retro = true; }
    else if (sh.state === 'fly' && WORLD && sh.launchW === WORLD && game.time - sh.launchT < 4) { tile = sh.launchAt; k = (game.time - sh.launchT) / 4; }
    if (tile < 0) continue;
    const [x, y] = tileCenter(tile), h = k * k * 60;
    drawMovingRocket(x, y - h, x, y - h - (retro ? -1 : 1), z, 'shuttle', retro);
  }
}
// ---------- the more advanced AI nations go to space too ----------
let aiSpaceTimer = 0;
function aiSpace(dt) {
  aiSpaceTimer += dt;
  if (aiSpaceTimer < 20) return;
  aiSpaceTimer = 0;
  for (const n of game.nations) {
    if (!n.alive || !n.tiles || !n.R.has('spaceflight') || n.people < 300) continue;
    const theirs = game.orbitals.filter(st => st.nation === n.id);
    if (theirs.length >= (n.R.has('reusable') ? 3 : 1)) {
      for (const st of theirs) if (st.people < stationCap(st)) st.people = Math.min(stationCap(st), st.people + 2);
      continue;
    }
    if (Math.random() > 0.35) continue;
    const ang = Math.atan2(n.ly - DISK.cy, n.lx - DISK.cx) + (Math.random() - 0.5);
    const st = circularStation(CFG.rocket.flight.atm + 30 + Math.random() * 120, ang, { nation: n.id, people: 5 });
    game.orbitals.push(st);
    if (touchesYou(n) || game.research.done.has('spaceflight')) toast(`${n.full} has put a space station into orbit.`);
  }
  // nations that can build domes found outposts on the worlds people have reached, and grow them
  for (const n of game.nations) {
    if (!n.alive || !n.tiles || !n.R.has('domes') || n.people < 300) continue;
    for (const P of WORLDS.slice(1)) {
      if (!worldData[P.id]) continue;
      onWorld(P.id, () => {
        const mine = (n.outposts || (n.outposts = {}))[P.id];
        if (!mine) {
          if (Math.random() > 0.25) return;
          let spot = -1;
          for (let k = 0; k < 400 && spot < 0; k++) {
            const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * DISK.R * 0.8, t = idx(Math.floor(DISK.cx + Math.cos(a) * r), Math.floor(DISK.cy + Math.sin(a) * r));
            if (!isLand(t) || biome[t] === POLAR || owner[t] || aiOf[t] || depositOf[t] >= 0) continue;
            let clear = true;                       // well clear of anyone already there
            for (let dy = -25; dy <= 25 && clear; dy += 5) for (let dx = -25; dx <= 25 && clear; dx += 5) { const j = t + dx + dy * W; if (j >= 0 && j < N && (owner[j] || aiOf[j])) clear = false; }
            if (clear) spot = t;
          }
          if (spot < 0) return;
          n.outposts[P.id] = { i: spot, tiles: 0 };
          growOutpost(n, P.id, 40);
          placeBuilding(spot, 'settlement');
          toast(`${n.full} has landed an outpost on ${P.name}.`);
        } else growOutpost(n, P.id, 12);
      });
    }
  }
  for (const st of game.orbitals) if (st.nation != null && !(game.nations[st.nation] && game.nations[st.nation].alive)) st.dead = true;
  if (game.orbitals.some(st => st.dead)) game.orbitals = game.orbitals.filter(st => !st.dead);
}
// an outpost spreads over the free land next to it (it stops at about 1,200 tiles)
function growOutpost(n, w, k) {
  const O = n.outposts[w], id = n.id + 1;
  if (O.tiles > 1200) return;
  const ox = O.i % W, oy = (O.i / W) | 0;
  let got = 0;
  for (let r = 0; r < 60 && got < k; r++) for (let dx = -r; dx <= r && got < k; dx++) for (const dy of (r ? [-r, r] : [0])) {
    for (const [x, y] of dx === -r || dx === r ? [[ox + dx, oy + dy], [ox + dy, oy + dx]] : [[ox + dx, oy + dy], [ox + dy, oy + dx]]) {
      if (got >= k || !inb(x, y)) continue;
      const t = idx(x, y);
      if (aiOf[t] || owner[t] || !isLand(t) || biome[t] === POLAR) continue;
      if (r && !DIRS4.some(([a, b]) => inb(x + a, y + b) && aiOf[idx(x + a, y + b)] === id)) continue;
      if (Math.random() < 0.3 && r > 2) continue;  // a ragged edge
      aiOf[t] = id; frontier.delete(t); paintTerr(t); O.tiles++; got++;
    }
  }
}
// everything in space, once a frame
function stepSpace(dt) {
  for (const f of game.flights) if (!f.done) { if ((f.w || 0) === WORLD) stepFlight(f, dt); else if (worldGenerated(f.w)) onWorld(f.w, () => stepFlight(f, dt)); else endFlight(f); }   // (each over the world it left from)
  if (game.flights.some(f => f.done)) game.flights = game.flights.filter(f => !f.done);
  for (const st of game.orbitals) stepOrbit(st, dt);
  stepSupplyRuns(dt);
  stepStationOrders(dt);
  stepShuttlesAir(dt);
  aiSpace(dt);
}
const stationPeople = () => myStations().reduce((a, st) => a + st.people, 0);

// ---------- drawing space ----------
function drawAtmosphere(z) {
  const F = CFG.rocket.flight, [sx, sy] = toScreen(DISK.cx, DISK.cy), R = DISK.R * z, A = (DISK.R + F.atm) * z;
  if (A - R < 3 || !(game.flights.length || game.orbitals.length || game.research.done.has('spaceflight'))) return;
  const g = ctx.createRadialGradient(sx, sy, R, sx, sy, A);
  g.addColorStop(0, 'rgba(150,200,255,0.30)'); g.addColorStop(0.3, 'rgba(130,180,255,0.12)'); g.addColorStop(1, 'rgba(110,160,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(sx, sy, A, 0, Math.PI * 2); ctx.arc(sx, sy, R, 0, Math.PI * 2, true); ctx.fill('evenodd');
}
// off home, a settlement lives in a bubble habitat: the big bubble over the town and small ones round it
function drawDome(b, z) {
  const [sx, sy] = toScreen(...tileCenter(b.i)), r = z * (3.2 + Math.min(3, (b.base || 0) / 40));
  bubbleCluster(b, sx, sy, r, z);
}
function drawColonyShips(z) {
  for (const s of game.colonyShips) {
    const u = s.t / s.T;
    if (s.warp && u >= WARP.dockAt - 0.02 && u < WARP.castAt) continue;   // in the drive's cradle
    const [x, y] = colonyShipPos(s), [x2, y2] = colonyShipPos(s, 0.05); drawMovingRocket(x, y, x2, y2, z * 1.3, 'rocket');
  }
}
function drawExhaust(size, k) {
  const L = size * k * (0.85 + 0.3 * Math.random());
  const g = ctx.createLinearGradient(0, size * 0.4, 0, size * 0.4 + L);
  g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(0.4, 'rgba(255,150,50,0.8)'); g.addColorStop(1, 'rgba(255,90,30,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-size * 0.12, size * 0.4); ctx.lineTo(size * 0.12, size * 0.4); ctx.lineTo(0, size * 0.4 + L); ctx.closePath(); ctx.fill();
}
function drawFlights(z) {
  for (const f of game.flights) {
    if (f.done || (f.w || 0) !== WORLD) continue;
    const mine = game.flying === f;
    if (mine && f.nav && f.nav.pick) {             // the way to where you're heading: a faint dotted line (only a guide)
      ctx.save(); ctx.setLineDash([5, 9]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,230,90,0.45)';
      const [rx, ry] = toScreen(f.x, f.y);
      if (f.nav.pick === 'orbit') { const [cx, cy] = toScreen(DISK.cx, DISK.cy), R = (DISK.R + CFG.rocket.flight.atm + 30) * z; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); }
      else if (navPos(f.nav.pick)) { const [tx, ty] = toScreen(...navPos(f.nav.pick)); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(tx, ty); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(tx, ty, Math.max(8, navR(f.nav.pick) * z * 1.3), 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    }
    if (f.trail.length > 1) {
      ctx.beginPath();
      f.trail.forEach((q, k) => { const [sx, sy] = toScreen(q[0], q[1]); k ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); });
      const [ex, ey] = toScreen(f.x, f.y); ctx.lineTo(ex, ey);
      ctx.strokeStyle = mine ? 'rgba(242,193,78,0.55)' : 'rgba(242,193,78,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    if (!f.landed && (mine || f.orbit)) {
      const P = predictPath(f);
      ctx.fillStyle = P.end === 'crash' ? 'rgba(255,122,107,0.85)' : mine ? 'rgba(200,230,255,0.85)' : 'rgba(200,230,255,0.35)';
      const dot = mine ? 2 : 1.4;
      for (let k = 0; k < P.pts.length; k += 2) { const [sx, sy] = toScreen(P.pts[k][0], P.pts[k][1]); ctx.fillRect(sx - dot / 2, sy - dot / 2, dot, dot); }
      if (P.end === 'crash' && P.pts.length) {
        const [cx, cy] = toScreen(...P.pts[P.pts.length - 1]);
        ctx.strokeStyle = '#ff7a6b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - 5, cy - 5); ctx.lineTo(cx + 5, cy + 5); ctx.moveTo(cx + 5, cy - 5); ctx.lineTo(cx - 5, cy + 5); ctx.stroke();
      }
      const o = orbitOf(f.x, f.y, f.vx, f.vy);
      if (mine && o.e > 0.02 && Math.hypot(f.x - DISK.cx, f.y - DISK.cy) > DISK.R) {   // the high and low points
        const ux = o.ex / o.e, uy = o.ey / o.e, marks = [['Pe', o.pe, 1]];
        if (!o.escape) marks.push(['Ap', o.ap, -1]);
        for (const [lbl, d, sgn] of marks) {
          const [mx, my] = toScreen(DISK.cx + ux * d * sgn, DISK.cy + uy * d * sgn);
          if (mx < -40 || my < -40 || mx > cw + 40 || my > ch + 40) continue;
          ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(mx, my, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.font = "600 11px 'Segoe UI', Arial, sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(4,6,12,0.85)';
          const txt = `${lbl} ${Math.round(d - DISK.R)}`;
          ctx.strokeText(txt, mx + 6, my); ctx.fillStyle = '#fff'; ctx.fillText(txt, mx + 6, my);
        }
      }
    }
    const [sx, sy] = toScreen(f.x, f.y), size = clamp(z * 2.4, 18, 64);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(f.a + Math.PI / 2 + (cam.rot || 0));
    if (f.burning) drawExhaust(size, 0.35 + 0.7 * f.throttle);
    if (RAS.rocket) ctx.drawImage(RAS.rocket[size * dpr > 44 ? 0 : 1], -size / 2, -size / 2, size, size);
    ctx.restore();
    if (mine) { ctx.strokeStyle = 'rgba(242,193,78,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, size * 0.75, 0, Math.PI * 2); ctx.stroke(); }
  }
}
function drawMovingRocket(x, y, x2, y2, z, sprite, retro = false) {
  const [sx, sy] = toScreen(x, y), size = clamp(z * 1.8, 12, 40);
  if (sx < -60 || sy < -60 || sx > cw + 60 || sy > ch + 60) return;
  let rot = Math.atan2(y2 - y, x2 - x) + Math.PI / 2 + (cam.rot || 0);
  if (retro) rot += Math.PI;                       // coming in to land: tail first, burning to slow down
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
  drawExhaust(size, retro ? 0.45 : 0.7);
  if (RAS[sprite]) ctx.drawImage(RAS[sprite][size * dpr > 44 ? 0 : 1], -size / 2, -size / 2, size, size);
  ctx.restore();
}
function drawStations(z) {
  for (const r of game.supplyRuns) { const [x, y] = supplyPos(r), [x2, y2] = supplyPos(r, 0.05); drawMovingRocket(x, y, x2, y2, z, 'rocket'); }
  for (const sh of game.shuttles) {
    if (sh.state !== 'fly') continue;
    const [x, y] = shuttlePos(sh), [x2, y2] = shuttlePos(sh, 0.05), u = sh.t / sh.T;
    if (sh.plan[0] && sh.plan[0].warp && u >= WARP.dockAt - 0.02 && u < WARP.castAt) continue;   // in the drive's cradle: the drive draws it
    drawMovingRocket(x, y, x2, y2, z, 'shuttle', sh.leg === 'down' && u > 0.7);
  }
  for (const st of game.orbitals) drawStation(st, z);
}
const stationSize = (st, z) => Math.max(z * 6, 16) * (1 + 0.1 * (st.level - 1));
// solar wings on a truss, and a spinning habitat ring of lit windows round a hub; an AI nation's wears its colours
function drawStation(st, z) {
  const [sx, sy] = toScreen(st.x, st.y), s = stationSize(st, z) / 2;
  if (sx < -s * 3 || sy < -s * 3 || sx > cw + s * 3 || sy > ch + s * 3) return;
  const fill = clamp(st.people / stationCap(st), 0, 1), lw = Math.max(1, s * 0.03), n = st.nation != null ? game.nations[st.nation] : null;
  // in the owner's colours (owner: each station the colour of the nation owning it): a nation's, or your territory's
  const mine = !n && (liveCountry(st.home) || activeCountry()), hx = mine && /^#[0-9a-f]{6}$/i.test(mine.hex || '') ? mine.hex : null;
  const myCol = hx ? [1, 3, 5].map(k => parseInt(hx.slice(k, k + 2), 16)) : null;
  const wing = n ? `rgb(${n.col.map(v => Math.round(v * 0.55)).join(',')})` : myCol ? `rgb(${myCol.map(v => Math.round(v * 0.55)).join(',')})` : '#1f4f8c';
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35 + (cam.rot || 0));
  const out = s * 1.25 + (st.level - 1) * s * 0.34;
  ctx.fillStyle = '#7d8896'; ctx.fillRect(-out - s * 1.0, -s * 0.05, (out + s * 1.0) * 2, s * 0.1);
  for (const side of [-1, 1]) for (const k of [0, 1]) {
    const x0 = side * (out + k * s * 0.5) - (side < 0 ? s * 0.46 : 0), w = s * 0.46, h = s * 0.62;
    ctx.fillStyle = wing; ctx.fillRect(x0, -h, w, h * 2);
    ctx.strokeStyle = 'rgba(150,195,255,0.6)'; ctx.lineWidth = Math.max(0.6, lw * 0.5);
    ctx.beginPath();
    for (let q = 1; q < 3; q++) { ctx.moveTo(x0 + q * w / 3, -h); ctx.lineTo(x0 + q * w / 3, h); }
    for (let q = -2; q <= 2; q++) { ctx.moveTo(x0, q * h / 3); ctx.lineTo(x0 + w, q * h / 3); }
    ctx.stroke();
    ctx.strokeStyle = '#0e2442'; ctx.lineWidth = lw; ctx.strokeRect(x0, -h, w, h * 2);
  }
  for (let q = 1; q < st.level; q++) for (const side of [-1, 1]) {
    const cx = side * (s * 1.08 + q * s * 0.34);
    ctx.fillStyle = '#d5dbe3'; ctx.strokeStyle = '#4a5562'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.roundRect(cx - s * 0.14, -s * 0.12, s * 0.28, s * 0.24, s * 0.07); ctx.fill(); ctx.stroke();
    for (const wx of [-0.07, 0, 0.07]) { ctx.fillStyle = fill > (q - 1) / st.level ? '#ffd27a' : '#2a3442'; ctx.fillRect(cx + wx * s - s * 0.02, -s * 0.03, s * 0.04, s * 0.06); }
  }
  ctx.save(); ctx.rotate(st.a);
  for (let q = 0; q < 4; q++) {
    const a = q * Math.PI / 2;
    ctx.strokeStyle = '#8e99a6'; ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.22, Math.sin(a) * s * 0.22); ctx.lineTo(Math.cos(a) * s * 0.86, Math.sin(a) * s * 0.86); ctx.stroke();
  }
  ctx.lineWidth = s * 0.3; ctx.strokeStyle = '#3d4753'; ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = s * 0.24; ctx.strokeStyle = '#dfe4ea'; ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = s * 0.05; ctx.strokeStyle = n ? `rgb(${n.col.join(',')})` : myCol ? `rgb(${myCol.join(',')})` : '#b9c2cc'; ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2, lit = ((k * 0.618034) % 1) < fill;
    ctx.save(); ctx.rotate(a); ctx.translate(s, 0);
    ctx.fillStyle = lit ? '#ffd27a' : '#253041';
    ctx.fillRect(-s * 0.05, -s * 0.045, s * 0.1, s * 0.09);
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#eef1f5'; ctx.strokeStyle = '#4a5562'; ctx.lineWidth = lw * 1.2;
  ctx.beginPath(); ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2;
    ctx.fillStyle = fill > 0 && k < Math.ceil(fill * 6) ? '#ffd27a' : '#2a3442';
    ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.16, Math.sin(a) * s * 0.16, s * 0.04, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  if (s > 14) pill(sx, sy + s * 1.35 + 10, `${n ? n.short + ' station' : 'Station ' + st.n} · ${Math.floor(st.people)} / ${stationCap(st)}`, { size: 11, dot: n ? `rgb(${n.col.join(',')})` : '#f2c14e' });
}
// the rocket on its pad (close up): faint while being fuelled, with a fuel bar; reusable rockets parked beside it
function drawPadRockets(z, x0, y0, x1, y1) {
  for (const b of game.buildings) {
    if (b.type !== 'pad' && b.type !== 'lpad' && b.type !== 'rocketfab' || underway(b)) continue;
    const x = b.i % W, y = (b.i / W) | 0;
    if (x < x0 - 2 || x > x1 + 4 || y < y0 - 3 || y > y1 + 2) continue;
    if (b.type === 'rocketfab') {                    // finished rockets waiting in the yard, and a reusable one to be towed
      const n = b.fab ? b.fab.st : 0;
      for (let k = 0; k < Math.min(3, n); k++) drawSprite('rocket', x + 1.4 + k * 0.45, y + 0.3, z * 1.1, 1);
      game.shuttles.forEach((sh, k) => { if (sh.w === WORLD && sh.at === b.i && (sh.state === 'landed' || sh.state === 'tow' && sh.tower == null)) drawSprite('shuttle', x - 0.6 - k * 0.5, y + 0.3, z * 1.3, 1); });
      if (z >= CFG.cityZoom && owner[b.i]) {
        const F = b.fab, txt = n ? `${n} rocket${n > 1 ? 's' : ''} ready` : F && F.cur ? `Building ${Math.min(99, Math.floor(F.t / FAB.T[F.cur.kind] * 100))}%` : '';
        if (txt) pill(...toScreen(x + 0.5, y + 1.6), txt, { size: 9.5, fg: '#f2c14e' });
      }
      continue;
    }
    const docked = game.shuttles.filter(sh => sh.w === WORLD && sh.pad === b.i && sh.state === 'docked');
    docked.forEach((sh, k) => drawSprite('shuttle', x + 0.5 + (k - (docked.length - 1) / 2) * 0.5, y + 0.2, z * 1.5, 1));
    game.shuttles.forEach(sh => { if (sh.w === WORLD && sh.pad === b.i && sh.state === 'aside') { drawSprite('shuttle', x + 1.7, y + 0.6, z * 1.2, 1); if (z >= CFG.cityZoom) pill(...toScreen(x + 1.7, y + 1.8), 'Waiting beside the pad', { size: 9, fg: '#9fd0ff' }); } });
    const landed = game.shuttles.filter(sh => sh.w === WORLD && sh.at === b.i && (sh.state === 'landed' || (sh.state === 'tow' && sh.tower == null)));
    landed.forEach((sh, k) => drawSprite('shuttle', x + 0.5 + k * 0.5, y + 0.2, z * 1.5, 1));
    if (b.type === 'lpad') { for (const sh of landed) if (sh.note && z >= CFG.cityZoom) pill(...toScreen(x + 0.5, y + 1.5), sh.note, { size: 10, fg: '#f0a64a' }); continue; }
    const sh0 = docked[0];
    const mNow = b.type === 'pad' && owner[b.i] ? padNow(b) : null;
    if (mNow && !(sh0 && sh0.plan.length) && z >= CFG.cityZoom) pill(...toScreen(x + 0.5, y - 1.2), `▶ ${mqName(mNow)}`, { size: 10, fg: '#7bd389' });   // its NOW mission
    if (sh0 && sh0.plan.length && z >= CFG.cityZoom) {   // what it's loading, and where it's going
      const dest = sh0.plan[sh0.plan.length - 1], where = dest.w ? WORLDS[dest.w].short : sh0.plan[0].st != null ? `Station ${sh0.plan[0].st}` : 'home';
      const left = shuttleLoadLeft(sh0);
      pill(...toScreen(x + 0.5, y - 1.2), `→ ${where}${left >= 1 ? ` · loading ${Math.round(boxSum(sh0.cargo))}/${Math.round(boxSum(sh0.cargo) + left)}` : ''}`, { size: 10, fg: '#f2c14e' });
    }
    if (sh0 && boxSum(sh0.cargo) >= 1 && z >= 2) cargoBadge(...toScreen(x + 0.5, y - 2), sh0.cargo, 9);
    if (b.rocket) drawSprite('rocket', x + 0.55, y + 0.2, z * 1.5, 1);
    if (game.dyson && game.dyson.pad === b.i && (game.dyson.stage === 'building' || game.dyson.stage === 'ready')) {   // the great rocket on its pad (faint while being built)
      drawSprite('rocket', x + 0.5, y - 0.4, z * 2.6, game.dyson.stage === 'ready' ? 1 : 0.35 + 0.5 * game.dyson.t / game.dyson.T);
    }
    const st = rocketState(b), R = CFG.rocket;
    const tank = b.rocket ? b.rocket.fuel / R.tank : docked.length ? docked[0].fuel / CFG.shuttle.tank : -1;
    if (tank < 0 || tank >= 0.999) {
      if (!b.rocket && !docked.length && z >= CFG.cityZoom && owner[b.i]) {
        const [sx, sy] = toScreen(x + 0.5, y + 1.45), txt = b.rkIn != null || padTaken(b) ? 'Rocket on its way' : mNow ? 'Waiting for a rocket' : 'No rocket';
        ctx.font = `700 ${Math.round(clamp(z * 0.42, 9, 13))}px 'Segoe UI', Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(4,6,12,0.85)'; ctx.strokeText(txt, sx, sy);
        ctx.fillStyle = '#e8a77f'; ctx.fillText(txt, sx, sy);
      } else if (st === 'ready' && z >= CFG.cityZoom && !mNow && !padBusy(b)) {
        const [sx, sy] = toScreen(x + 0.5, y + 1.45);
        ctx.font = `700 ${Math.round(clamp(z * 0.42, 9, 13))}px 'Segoe UI', Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(4,6,12,0.85)'; ctx.strokeText(say('Ready: click to fly', 'Ready: tap to fly'), sx, sy);
        ctx.fillStyle = '#f2c14e'; ctx.fillText(say('Ready: click to fly', 'Ready: tap to fly'), sx, sy);
      }
      continue;
    }
    const [sx, sy] = toScreen(x + 0.5, y + 1.45), w = z * 1.4, h = Math.max(2.5, z * 0.14);
    ctx.fillStyle = 'rgba(20,26,37,0.85)'; ctx.fillRect(sx - w / 2 - 1, sy - 1, w + 2, h + 2);
    ctx.fillStyle = '#5fc4f0'; ctx.fillRect(sx - w / 2, sy, w * tank, h);
    if (z >= CFG.cityZoom) {
      ctx.font = `700 ${Math.round(clamp(z * 0.42, 9, 13))}px 'Segoe UI', Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const txt = `Fuel ${Math.floor(tank * 100)}%`;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(4,6,12,0.85)'; ctx.strokeText(txt, sx, sy + h + 3);
      ctx.fillStyle = '#8fd8ff'; ctx.fillText(txt, sx, sy + h + 3);
    }
  }
}
// the flight readout, shown while you fly
// ---------- the navigation menu for hand flight (round 30, part 5; owner's rules) ----------
// With a computer unlocked, pressing Fly the rocket opens a navigation menu with a countdown from 10 in big bright
// yellow above it. The menu lists every world and body in the sky; those this rocket can reach are lit (what a rocket
// can reach scales with the kind of rocket: a one-way rocket reaches orbit and the Moon). Picking one draws a faint
// dotted line from the rocket to it: it only shows the way (owner). At zero the engine may start: the player starts it
// (owner: it doesn't start by itself). Flying a rocket yourself is not autopilot: the pad's own jobs (station, colony
// ship) still fly themselves. (AI's numbers: NAV.)
const NAV = { count: 10, reach: 40, list: 5 };       // seconds; reach in the same trip-time units as reusable rockets' range
const navLeft = f => Math.max(0, Math.ceil(NAV.count - (game.time - f.nav.t0)));
const navCounting = f => !!(f && f.nav && game.time - f.nav.t0 < NAV.count);
// how far a body is, in trip-time units: the Moon 30, Aries 80, the rest scaled by distance from the Moon's
// where a body is, and how big, in the sky of the world in hand ('home' = your home world, seen from another one)
function navPos(id) {
  const d = WORLD ? skyShift() : null;
  if (id === 'home') return d ? [DISK.cx + d[0], DISK.cy + d[1]] : null;
  if (!LOCK[id]) return null;
  const [x, y] = LOCK[id].pos();
  return d ? [x + d[0], y + d[1]] : WORLD ? null : [x, y];
}
const navR = id => (id === 'home' ? DISK.R : LOCK[id] ? LOCK[id].r() : 1);
const navName = id => (id === 'home' ? WORLDS[0].name : LOCK[id] ? LOCK[id].name.charAt(0).toUpperCase() + LOCK[id].name.slice(1) : id);
// how far a body is, in trip-time units: worlds you can settle by their trips (from the world in hand), others by
// distance in the sky against the Moon's from home (the Moon is 30)
function navTrip(id) {
  if (id === 'home') return worldGap(WORLD, 0);
  const W0 = WORLDS.find(P => P.body === id);
  if (W0 && W0.trip) return worldGap(WORLD, W0.id);
  const p = navPos(id), [mx, my] = moonPos();
  if (!p) return Infinity;
  return Math.round(30 * Math.hypot(p[0] - DISK.cx, p[1] - DISK.cy) / Math.max(1, Math.hypot(mx - DISK.cx, my - DISK.cy)));
}
// (worked out over the world the rocket left from)
function navList(f) {
  const w = f.w || 0;
  if (w !== WORLD && worldGenerated(w)) return onWorld(w, () => navList(f));
  const reach = NAV.reach * (game.research.done.has('orbital') ? 2 : 1) * clamp((f.nav.fuel0 ?? f.fuel) / CFG.rocket.tank, 0, 1);   // what this rocket could reach when it left the pad
  const out = [{ id: 'orbit', name: WORLD ? `Orbit round ${WORLDS[WORLD].name}` : 'Orbit (a space station)', trip: 0, ok: f.fuel > 0 }];
  const own = WORLD ? WORLDS[WORLD].body : null;
  if (WORLD) { const t = navTrip('home'); out.push({ id: 'home', name: navName('home'), trip: t, ok: t <= reach }); }
  for (const e of LOCKABLE) { if (e.id === 'sun' || e.id === own) continue; const t = navTrip(e.id); if (!isFinite(t)) continue; out.push({ id: e.id, name: navName(e.id), trip: t, ok: t <= reach }); }
  out.sort((a, b) => (b.ok - a.ok) || a.trip - b.trip);
  return out.slice(0, NAV.list);
}
function navPick(id) { const f = game.flying; if (f && f.nav) { f.nav.pick = id; f.nav.told = false; if (!navCounting(f)) { f.nav.open = false; f.nav.reopened = false; } } }
function navArrived(f) {
  const N = f.nav;
  if (!N || !N.pick || N.pick === 'orbit' || N.told) return;
  const p = navPos(N.pick);
  if (!p || Math.hypot(f.x - p[0], f.y - p[1]) > navR(N.pick) * 1.6) return;
  N.told = true; toast(`Rocket ${f.n} has reached ${N.pick === 'home' ? WORLDS[0].name : LOCK[N.pick].name}.`);
}
// the menu itself, beside the flight readout: the countdown on top, then the places
function navHud() {
  let el = document.getElementById('nav-menu');
  const f = game.flying;
  if (f && f.nav && f.nav.open && !navCounting(f) && f.engine && !f.nav.reopened) f.nav.open = false;   // engine started after zero: the menu steps aside
  if (!f || !f.nav || (!f.nav.open && !navCounting(f))) { if (el) el.style.display = 'none'; return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'nav-menu'; document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { const t = e.target.closest('[data-nav]'); if (!t) return; e.preventDefault(); const v = t.dataset.nav; if (v === 'close') { if (game.flying && game.flying.nav) { game.flying.nav.open = false; game.flying.nav.reopened = false; } } else if (!t.disabled) navPick(v); });
  }
  el.style.display = 'block';
  const c = navLeft(f), key = c + '|' + f.nav.pick + '|' + Math.round(f.fuel);
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  el.innerHTML = `<div class="nav-count">${c > 0 ? c : 'GO'}</div><div class="nav-t">Navigation · pick where you're heading</div>` +
    navList(f).map(o => `<button data-nav="${o.id}" class="${f.nav.pick === o.id ? 'on' : ''}" ${o.ok ? '' : 'disabled'}>${o.name}<small>${o.id === 'orbit' ? 'the path to orbit' : o.ok ? `about ${o.trip} s away` : 'out of this rocket\'s reach'}</small></button>`).join('') +
    `<div class="nav-foot">${c > 0 ? 'The engine can start at zero.' : 'Start the engine when you\'re ready.'} The dotted line only shows the way: you fly.</div>` +
    (c > 0 ? '' : '<button data-nav="close" class="nav-close">Close</button>');
}
function flightHud() {
  let el = document.getElementById('flight-hud');
  if (!el) {
    el = document.createElement('div');
    el.id = 'flight-hud';
    document.body.appendChild(el);
    el.addEventListener('pointerdown', e => { const a = e.target.dataset && e.target.dataset.act; if (a === 'station') { e.preventDefault(); makeStation(game.flying); } if (a === 'engine') { e.preventDefault(); toggleEngine(game.flying); } if (a === 'letgo') { e.preventDefault(); game.flying = null; } if (a === 'nav' && game.flying && game.flying.nav) { e.preventDefault(); game.flying.nav.open = true; game.flying.nav.reopened = true; } });
  }
  const f = game.flying;
  if (!f) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const F = CFG.rocket.flight, r = Math.hypot(f.x - DISK.cx, f.y - DISK.cy), o = orbitOf(f.x, f.y, f.vx, f.vy);
  const bar = (v, col) => `<div class="fh-bar"><div style="width:${(clamp(v, 0, 1) * 100).toFixed(0)}%;background:${col}"></div></div>`;
  const alt = d => `${Math.round(d - DISK.R)}`, st = flightStatus(f), stCol = f.orbit ? '#7be08a' : st === 'Falling back' ? '#ff7a6b' : '#f2c14e', air = airAt(r);
  el.innerHTML = `<div class="fh-t">ROCKET ${f.n} · <span style="color:${stCol}">${st.toUpperCase()}</span></div>
    <div>ENGINE <b style="color:${f.engine ? (f.fuel > 0 ? '#ff9a3c' : '#ff7a6b') : '#97a3b6'}">${f.engine ? (f.fuel > 0 ? 'ON' : 'ON · NO FUEL') : 'OFF'}</b></div>
    <div class="fh-d">THROTTLE ${Math.round(f.throttle * 100)}%</div>${bar(f.throttle, f.engine ? '#ff9a3c' : 'rgba(255,154,60,0.35)')}
    <div class="fh-d">FUEL ${Math.round(f.fuel)} / ${CFG.rocket.tank}</div>${bar(f.fuel / CFG.rocket.tank, '#5fc4f0')}
    <div>Speed <b>${Math.hypot(f.vx, f.vy).toFixed(1)}</b> tiles/s</div>
    <div>Height <b>${r < DISK.R ? 'over the land' : alt(r) + ' tiles'}</b>${air > 0.001 ? ` · air ${Math.round(air * 100)}%` : ' · no air'}</div>
    ${r < DISK.R ? '<div>Past the rim: <b>' + Math.round(DISK.R - r) + ' tiles to go</b></div>' : `<div>High point <b>${o.escape ? 'none: escaping' : alt(o.ap)}</b></div>
    <div>Low point <b style="color:${o.pe > DISK.R + F.atm ? '#7be08a' : '#ff9a8a'}">${o.pe < DISK.R ? 'under the rim' : alt(o.pe)}</b></div>`}
    ${f.nav ? `<button data-act="nav" class="fh-btn">${f.nav.pick ? '→ ' + (navList(f).find(o => o.id === f.nav.pick) || { name: f.nav.pick }).name : 'Navigation…'}</button>` : ''}
    ${f.orbit && !f.w ? `<button data-act="station" class="fh-btn go">${say('Enter: make it a space station', 'Make it a space station')}</button>` : ''}
    ${TOUCH ? `<div class="fh-help">Orbit: low point above ${F.atm}</div>` : `<div class="fh-help">Orbit = low point above ${F.atm} (out of the air). Head out to the rim (a short burn, then coast across the land saves fuel), climb, then turn sideways and burn.<br>Space engine · W / S throttle · A / D turn · Shift full · Esc let go</div>`}`;
}

// ---------- machines at work: rigs (and ice drills) hammer away, as in the original ----------
const DRILL_ANIM = {
  rig:   { top: 6, bot: 18, base: 24, lamp: [14, 2, 4, 3], on: '#ffe066', off: '#9a7414', stack: [4, 15, 9], period: 0.85 },
  drill: { top: 5, bot: 15, base: 19, lamp: [14, 1, 4, 3], on: '#8fe0ff', off: '#2a6f96', stack: [25, 9, 10], period: 1.0 },
};
const CHIP = { forest: ['#a0683e', '#d9a066'], stone: ['#9aa1a8', '#d6dade'], iron: ['#b4613d', '#ef9a6a'], gold: ['#c9a030', '#ffe080'], oil: ['#2b2f36', '#59616b'], uranium: ['#2e6b1f', '#7ee05a'], silicon: ['#9aa3b2', '#eef2f8'], cobalt: ['#23407e', '#6f95ef'], ice: ['#d8eef8', '#ffffff'] };
function drillEffort(b) {
  const c = owner[b.i] ? countryAt(b.i) : null;
  if (b.type === 'drill') return c ? (b.pumping ? c.sat ?? 1 : 0) : 1;
  return !b.work || !boxSum(b.work) ? 0 : c ? c.sat ?? 1 : 1;
}
function drillStroke(b) {
  const A = DRILL_ANIM[b.type], e = drillEffort(b);
  if (e <= 0) return { e, lift: 0, after: -1 };
  const q = (game.time / (A.period / Math.max(0.35, e)) + hash2(b.i % 9973, 5, 81)) % 1;
  const lift = q < 0.72 ? Math.sin(q / 0.72 * Math.PI / 2) : q < 0.8 ? 1 - (q - 0.72) / 0.08 : 0;   // haul up slow, drop fast
  return { e, lift, after: q >= 0.8 ? (q - 0.8) / 0.2 : -1 };
}
const drillJolt = b => { const st = drillStroke(b); return st.after >= 0 && st.after < 0.12 ? 0.035 : 0; };
function drawDrill(b, z) {
  const A = DRILL_ANIM[b.type], x = b.i % W, y = (b.i / W) | 0, size = z * 1.25, p = size / 32, v = hash2(x, y, 82);
  const { e, lift, after } = drillStroke(b), [sx, sy] = toScreen(x + 0.5, y + 0.5);
  const kind = b.type === 'drill' ? 'ice' : b.work ? Object.keys(CHIP).reduce((m, k) => (b.work[k] || 0) > (b.work[m] || 0) ? k : m, 'stone') : 'stone';
  const [chipD, chipL] = CHIP[kind] || CHIP.stone;
  ctx.save();
  ctx.translate(sx - size / 2, sy - size / 2 + drillJolt(b) * z); ctx.scale(p, p);
  const R = (x2, y2, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x2, y2, w, h); };
  const [kx, ky, kh] = A.stack;
  R(kx - 0.5, ky - 0.5, 3, kh + 1, '#1c2028'); R(kx, ky, 2, kh, '#4a515c'); R(kx, ky, 1, kh, '#6b7480'); R(kx - 0.5, ky - 1, 3, 1.2, '#2b3038');
  const hy = A.bot - (A.bot - A.top) * lift;     // the hammer block riding up the derrick and dropping
  R(15.5, A.top - 1, 1, A.base - A.top + 1, '#3d434a');
  R(13, hy - 0.5, 6, 4, '#1c2028'); R(13.5, hy, 5, 3, '#8d96a0'); R(13.5, hy, 5, 1, '#c9ced6'); R(17.5, hy, 1, 3, '#5f6b7d');
  const [lx, ly, lw, lh] = A.lamp, c = owner[b.i] ? countryAt(b.i) : null;
  const noPower = c && (c.sat ?? 1) < 0.05, blink = Math.floor(game.time * 2.2 + v * 4) % 2 === 0;
  if ((e > 0 && blink) || (noPower && blink)) { ctx.fillStyle = noPower ? 'rgba(255,90,74,0.28)' : A.on + '44'; ctx.beginPath(); ctx.arc(lx + lw / 2, ly + lh / 2, 4.5, 0, Math.PI * 2); ctx.fill(); }
  R(lx, ly, lw, lh, noPower ? (blink ? '#ff5a4a' : '#7a1f18') : e > 0 && blink ? A.on : A.off);
  if (after >= 0) {
    const cx = 16, cy = A.base, k = after;
    if (k < 0.3) { ctx.globalAlpha = 1 - k / 0.3; for (let j = 0; j < 6; j++) { const a = -Math.PI * (0.1 + 0.8 * hash2(j, Math.floor(game.time * 3), 83)), r = 2 + k * 14; R(cx + Math.cos(a) * r - 0.5, cy - 1 + Math.sin(a) * r * 0.7 - 0.5, 1, 1, j % 2 ? '#ffd166' : '#fff4c2'); } }
    ctx.globalAlpha = 1;
    for (let j = 0; j < 8; j++) { const side = j % 2 ? 1 : -1, r = 3 + k * (10 + (j >> 1) * 2.5), sz = 2 + k * 4; ctx.fillStyle = `rgba(150,128,100,${0.6 * (1 - k)})`; ctx.fillRect(cx + side * r - sz / 2, cy + 1 - k * 3 - (j >> 1) * 0.8 - sz / 2, sz, sz); }
    for (let j = 0; j < 3; j++) { const tx = j % 2 ? 29.5 : 2, ty = A.base + 6; const sx2 = cx + (tx - cx) * k, sy2 = cy - 1 + (ty - cy + 1) * k - Math.sin(k * Math.PI) * (6 + j * 2); R(sx2 - 0.75 + j * 0.6, sy2 - 0.75, 1.5, 1.5, j === 1 ? chipL : chipD); }
  }
  ctx.restore();
  if (e <= 0) return;                              // exhaust: sooty puffs, and a cough on every blow
  const ox = sx - size / 2 + (kx + 1) * p, oy = sy - size / 2 + (ky - 1) * p, u = Math.max(1.5, p * 1.6), n = 4 + Math.round(e * 4);
  for (let k = 0; k < n; k++) {
    const f = (game.time * 0.5 + v * 3 + k / n) % 1, sz = u * (1 + f * 3.4), r = Math.round(30 + f * 85), g = Math.round(28 + f * 78), bl = Math.round(26 + f * 70);
    const a = (0.65 + 0.3 * e) * Math.pow(1 - f, 0.6) * Math.min(1, f * 8);
    ctx.fillStyle = `rgba(${r},${g},${bl},${a})`; ctx.fillRect(ox + Math.sin(f * 6 + v * 9 + k) * u + f * f * size * 0.5 - sz / 2, oy - f * size * 0.9 - sz / 2, sz, sz);
  }
  if (after >= 0 && after < 0.7) { const k = after / 0.7, sz = u * (2.2 + k * 4); ctx.fillStyle = `rgba(24,22,20,${0.75 * (1 - k)})`; ctx.fillRect(ox - sz / 2 + k * u * 2, oy - k * size * 0.3 - sz / 2, sz, sz); }
}
// ---------- people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back ----------
const WORKER = { cabin: 'lumberjack', camp: 'miner', farm: 'farmer', farm2: 'farmer', farm3: 'farmer', derrick: 'miner' };
function drawWorkers(x0, y0, x1, y1, z) {
  if (z < 7) return;
  for (const b of game.buildings) {
    const spr = WORKER[b.type];
    if (!spr || !b.sample || !b.sample.length || underway(b) || !RAS[spr]) continue;
    const bx = b.i % W, by = (b.i / W) | 0;
    if (bx < x0 - 5 || bx > x1 + 5 || by < y0 - 5 || by > y1 + 5) continue;
    const C = owner[b.i] ? countryAt(b.i) : null, crew = C && C.staff < 0.5 ? 1 : 2;   // short-handed: fewer out working
    for (let k = 0; k < crew; k++) {
      const cyc = 9 + k * 2, ph = (game.time + hash2(b.i % 9973, k, 71) * cyc) % cyc;
      const t = b.sample[(Math.floor((game.time + k * 5) / cyc) + k * 3) % b.sample.length];
      const [tx, ty] = tileCenter(t), [hx, hy] = tileCenter(b.i);
      // out (3 s), work (cyc - 6 s), back (3 s)
      const f = ph < 3 ? ph / 3 : ph < cyc - 3 ? 1 : (cyc - ph) / 3, working = ph >= 3 && ph < cyc - 3;
      const wx = lerp(hx, tx, f) + (k ? 0.25 : -0.2), wy = lerp(hy + 0.3, ty, f);
      const [sx, sy] = toScreen(wx, wy), size = z * 0.55, bob = working ? Math.abs(Math.sin(game.time * 6 + k)) * z * 0.08 : Math.abs(Math.sin(game.time * 10 + k)) * z * 0.04;
      ctx.save(); ctx.translate(sx, sy - bob);
      if ((tx < hx) !== (ph >= cyc - 3)) ctx.scale(-1, 1);
      ctx.drawImage(RAS[spr][1], -size / 2, -size, size, size);
      ctx.restore();
    }
  }
}
// ---------- construction crews: scaffolding and builders at every site, a cloud of dust when it's done ----------
// where builder k of a site stands on screen (also used to tap one)
function crewPos(b, k, z) {
  const [sx, sy] = toScreen(...tileCenter(b.i)), u = z, busy = b.site && b.site.crew != null;
  const ang = k * 2.1 + (busy ? 0 : game.time * 0.6), r = u * 0.62;
  const bx = sx + Math.cos(ang) * r, by = sy + Math.sin(ang) * r * 0.45 + u * 0.3;
  const bob = busy ? Math.abs(Math.sin(game.time * 9 + k * 1.7)) * u * 0.1 : 0, size = u * 0.5;
  return { bx, by, bob, size, ang };
}
function drawCrew(b, z) {
  const [sx, sy] = toScreen(...tileCenter(b.i)), u = z, busy = b.site && b.site.crew != null;
  // scaffolding: a timber frame that rises as the work goes on
  const prog = busy ? clamp(1 - (b.site.crew - game.time) / b.site.crewDur, 0, 1) : 0.15;
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = Math.max(1, u * 0.06);
  const h = u * (0.3 + 0.7 * prog);
  ctx.beginPath();                                 // (one stroke for the whole frame: the colour is solid, so it looks the same)
  for (const ox of [-0.45, 0.45]) { ctx.moveTo(sx + ox * u, sy + 0.45 * u); ctx.lineTo(sx + ox * u, sy + 0.45 * u - h); }
  for (let k = 0; k <= 2; k++) { const yy = sy + 0.45 * u - h * k / 2; ctx.moveTo(sx - 0.5 * u, yy); ctx.lineTo(sx + 0.5 * u, yy); }
  ctx.stroke();
  if (!RAS.builder) return;
  for (let k = 0; k < (busy ? 3 : 1); k++) {      // waiting for materials: one builder pacing; building: three hammering
    const { bx, by, bob, size, ang } = crewPos(b, k, z);
    if (busy && sndTalking(b, k)) { ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = `${Math.max(10, size * 0.45)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('💬', bx, by - bob - size * 1.05); }   // talking (tapped)
    ctx.save(); ctx.translate(bx, by - bob); if (Math.cos(ang) > 0) ctx.scale(-1, 1);
    ctx.drawImage(RAS.builder[1], -size / 2, -size, size, size);
    ctx.restore();
  }
}
function drawPuffs(z) {
  for (const p of game.puffs) {
    const [sx, sy] = toScreen(p.x, p.y), k = p.t;
    for (let j = 0; j < 9; j++) {
      const a = j / 9 * Math.PI * 2 + p.seed, r = z * (0.4 + k * 1.6), s2 = z * (0.25 + k * 0.5);
      ctx.fillStyle = `rgba(190,170,140,${0.55 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.5 - k * z * 0.4, s2, 0, Math.PI * 2); ctx.fill();
    }
    if (k < 0.5) { ctx.fillStyle = `rgba(255,240,180,${0.8 * (1 - k * 2)})`; for (let j = 0; j < 5; j++) { const a = j * 1.3 + p.seed; ctx.fillRect(sx + Math.cos(a) * z * k * 2, sy - z * 0.6 - k * z * 1.2 + Math.sin(a) * z * 0.3, 2, 2); } }
  }
}
// a construction site: the building, faint, with a turning gear over it
// the turning gear over a construction site, drawn once at GEAR_STEPS angles (turning a picture on every frame, for
// every site, is slow on some phones)
const GEAR_STEPS = 48, gearFrames = [[], []];
function gearFrame(ang, small = false) {         // small: a 36-pixel copy, for gears drawn small (shrinking the big one each time is slow)
  if (!SPR.gear.complete || !SPR.gear.naturalWidth) return null;
  const k = ((Math.round(ang / (Math.PI * 2) * GEAR_STEPS) % GEAR_STEPS) + GEAR_STEPS) % GEAR_STEPS, set = gearFrames[small ? 1 : 0];
  if (!set[k]) {
    const px = small ? 36 : 72, c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'); g.translate(px / 2, px / 2); g.rotate(k / GEAR_STEPS * Math.PI * 2); g.drawImage(SPR.gear, -px / 2, -px / 2, px, px);
    set[k] = c;
  }
  return set[k];
}
function drawSites(z) {
  const gs = clamp(z * 1.2, 14, 34), gf = gearFrame(game.time * 1.6, gs * dpr <= 40);
  for (const b of siteBlds()) {
    if (!b.site) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    if (z >= 6) drawCrew(b, z);
    const s = clamp(z * 1.2, 14, 34);
    if (gf) ctx.drawImage(gf, sx - s / 2, sy - (z >= CFG.cityZoom ? z * 0.9 : 0) - s / 2, s, s);
    if (z >= 3) {
      const left = Object.entries(b.site.need).filter(([, v]) => v >= 0.5).map(([r, v]) => `${Math.ceil(v)} ${r}`).join(' · ');
      if (left) pill(sx, sy + Math.max(16, z * 0.9), b.site.waiting ? `waiting for ${b.site.waiting}` : `${left} on the way`, { size: 9.5, fg: '#f2c14e' });
    }
  }
}

// ---------- the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other
// planets are where they really are (seen from here). Click one of your worlds to go there. ----------
let skyHide = null;                                // the body you're standing on: drawn as the map, not in the sky
function skyShift() {
  const me = WORLD && LOCK[WORLDS[WORLD].body];
  if (!me) return null;
  const [bx, by] = me.pos();
  return [DISK.cx - bx, DISK.cy - by];
}
// where each world sits, in this world's sky
function skyWorldPos(w) {
  const d = skyShift();
  if (!d) return null;
  const [x, y] = w === 0 ? [DISK.cx, DISK.cy] : LOCK[WORLDS[w].body].pos();
  return [x + d[0], y + d[1]];
}
function drawHomeInSky(z) {
  const [sx, sy] = toScreen(DISK.cx, DISK.cy), r = Math.max(3, DISK.R * z);
  if (sx < -r || sy < -r || sx > cw + r || sy > ch + r) return;
  const g = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.1, sx, sy, r);
  g.addColorStop(0, '#7fc28a'); g.addColorStop(0.55, '#3f7fb8'); g.addColorStop(1, '#1d3d66');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,210,255,0.5)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.stroke();
}
function drawForeignSky(z) {
  const d = skyShift();
  if (!d) return;
  const ox = cam.x, oy = cam.y;
  cam.x -= d[0]; cam.y -= d[1];
  skyHide = WORLDS[WORLD].body;
  try { drawSun(z); drawVulcan(z); drawOuterBodies(z); if (skyHide !== 'moon') drawMoon(z); drawHomeInSky(z); }
  finally { cam.x = ox; cam.y = oy; skyHide = null; }
  // your other worlds: a label to click
  if (DISK.R * z > cw * 0.25) return;              // still close in: no labels over the map
  for (const P of WORLDS) {
    if (P.id === WORLD) continue;
    const p = skyWorldPos(P.id);
    if (!p) continue;
    const [sx, sy] = toScreen(...p), r = P.id === 0 ? DISK.R * z : (LOCK[P.body] ? LOCK[P.body].r() * z : 4);
    if (sx < -80 || sy < -80 || sx > cw + 80 || sy > ch + 80) continue;
    pill(sx, sy + Math.max(10, r) + 14, `${P.short}${worldGenerated(P.id) ? '' : ' (unvisited)'} · ${say('click', 'tap')} to go`, { size: 11, fg: '#9fd0ff' });
  }
}
// a click on another world in the sky: go there
function foreignSkyClick(wx, wy) {
  if (!WORLD) return false;
  for (const P of WORLDS) {
    if (P.id === WORLD) continue;
    const p = skyWorldPos(P.id);
    if (!p) continue;
    const r = P.id === 0 ? DISK.R : LOCK[P.body] ? LOCK[P.body].r() : 10;
    if (Math.hypot(wx - p[0], wy - p[1]) < Math.max(r * 1.15, 30 / cam.zoom)) {
      viewWorld(P.id);
      if (!camOf[P.id]) { cam.x = DISK.cx; cam.y = DISK.cy; cam.zoom = fitZoom(); }
      toast(`Now on ${P.id ? WORLDS[P.id].name : 'your home world'}`);
      return true;
    }
  }
  return false;
}
// Still pictures of things that only change when the camera moves (the route lines): while the camera keeps still, the
// lines are drawn once into a canvas of their own and that picture is put on screen each frame (on a big realm, hundreds
// of dashed routes are a lot to draw 60 times a second). While the camera moves they are drawn straight, as before.
const linkLayer = { c: null, g: null, key: '', last: '' };
function cachedLayer(L, key, draw) {
  if (L.c && L.key === key) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.c, 0, 0); ctx.restore(); return; }
  if (L.last !== key) { L.last = key; draw(); return; }       // still moving: drawn straight
  if (!L.c) { L.c = document.createElement('canvas'); L.g = L.c.getContext('2d'); patchBeginPath(L.g); }
  if (L.c.width !== canvas.width || L.c.height !== canvas.height) { L.c.width = canvas.width; L.c.height = canvas.height; }
  const main = ctx;
  ctx = L.g; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, L.c.width, L.c.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  try { draw(); } finally { ctx = main; }
  L.key = key;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.c, 0, 0); ctx.restore();
}
// a hub's map icon (dark disc and its picture), drawn once per kind and screen sharpness
const mapIcons = new Map(), iconSeen = new Set();
function mapIcon(type) {
  const k = type + ':' + dpr;
  let c = mapIcons.get(k);
  if (c) return c;
  if (!SPR[type] || !SPR[type].complete || !SPR[type].naturalWidth) return null;
  const px = Math.ceil(16 * dpr);
  c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'); g.scale(px / 16, px / 16);
  g.beginPath(); g.arc(8, 8, 8, 0, Math.PI * 2); g.fillStyle = 'rgba(20,26,37,0.85)'; g.fill();
  g.drawImage(SPR[type], 0, 0, 16, 16);
  mapIcons.set(k, c);
  return c;
}
function render() {
  setView(true);
  try { render0(); } finally { setView(false); }
}
function render0() {
  const z = cam.zoom;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // the stars and the glow round the rim: not when the whole screen is well inside the map (the map covers them)
  const inDisk = (sx, sy) => { const [wx, wy] = toWorld(sx, sy); return Math.hypot(wx - DISK.cx, wy - DISK.cy) < DISK.R * 0.96; };
  if (!(inDisk(0, 0) && inDisk(cw, 0) && inDisk(0, ch) && inDisk(cw, ch))) drawSpace(z);
  else { ctx.fillStyle = '#04050b'; ctx.fillRect(0, 0, cw, ch); }   // (a plain backdrop, in case anything shows through)
  skyFar = z * SUN.dist * 16 < 60;                  // the whole solar system is a speck: no names over it
  GAL.draw(z);                                     // the galaxy (nothing while you're zoomed in at home)
  canvas.style.cursor = '';
  if (!WORLD) {                                    // the sun, moons and planets are drawn around home
    drawSun(z);
    drawVulcan(z);
    drawOuterBodies(z);
    drawMoon(z);
    drawAtmosphere(z);
  } else drawForeignSky(z);                        // from another world: the same sky, seen from there
  if (!WORLD) drawLockHover(z);

  // terrain + territory (1 px per tile, scaled up crisp)
  // crisp pixels up close; smooth scaling when zoomed far out (less shimmer)
  ctx.imageSmoothingEnabled = z < 1.5;
  drawWorldImage(terrainCanvas);
  drawClimateLayer(z);                             // snow, autumn colours, the climate map
  flushLayer(fillLayer); flushLayer(borderLayer);
  drawWorldImage(fillLayer.c);
  if (z < PIXEL_BORDER_BELOW) drawWorldImage(borderLayer.c);
  drawKraalLayer();                                // the Kraal Swarm's land
  ctx.imageSmoothingEnabled = true;

  // visible tile range (check all four screen corners, since the camera can be rotated)
  const corners = [toWorld(0, 0), toWorld(cw, 0), toWorld(0, ch), toWorld(cw, ch)];
  const wx0 = Math.min(...corners.map(c => c[0])), wx1 = Math.max(...corners.map(c => c[0]));
  const wy0 = Math.min(...corners.map(c => c[1])), wy1 = Math.max(...corners.map(c => c[1]));
  const x0 = clamp(Math.floor(wx0) - 1, 0, W - 1), x1 = clamp(Math.ceil(wx1) + 1, 0, W - 1);
  const y0 = clamp(Math.floor(wy0) - 1, 0, H - 1), y1 = clamp(Math.ceil(wy1) + 1, 0, H - 1);

  // close up: border as crisp lines along tile edges that face unowned land/water
  if (z >= PIXEL_BORDER_BELOW) {
    const paths = {};
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = idx(x, y);
      if (!owner[i]) {
        const a = aiOf[i];
        if (!a) continue;
        const q = paths['n' + a] || (paths['n' + a] = new Path2D());
        const [sx, sy] = toScreen(x, y);
        if (x === 0 || aiOf[i - 1] !== a) { q.moveTo(sx, sy); q.lineTo(sx, sy + z); }
        if (x === W - 1 || aiOf[i + 1] !== a) { q.moveTo(sx + z, sy); q.lineTo(sx + z, sy + z); }
        if (y === 0 || aiOf[i - W] !== a) { q.moveTo(sx, sy); q.lineTo(sx + z, sy); }
        if (y === H - 1 || aiOf[i + W] !== a) { q.moveTo(sx, sy + z); q.lineTo(sx + z, sy + z); }
        continue;
      }
      const pk = 'c' + domHex(liveCountry(countryOf[i])), p = paths[pk] || (paths[pk] = new Path2D());
      const [sx, sy] = toScreen(x, y);
      if (x === 0 || !owner[i - 1]) { p.moveTo(sx, sy); p.lineTo(sx, sy + z); }
      if (x === W - 1 || !owner[i + 1]) { p.moveTo(sx + z, sy); p.lineTo(sx + z, sy + z); }
      if (y === 0 || !owner[i - W]) { p.moveTo(sx, sy); p.lineTo(sx + z, sy); }
      if (y === H - 1 || !owner[i + W]) { p.moveTo(sx, sy + z); p.lineTo(sx + z, sy + z); }
    }
    ctx.lineCap = 'square';
    ctx.lineWidth = Math.min(4, 1.5 + z * 0.12);
    for (const key in paths) if (key[0] === 'c') { const c = hexRGB(key.slice(1)); ctx.strokeStyle = `rgb(${c.map(v => Math.round(v * 0.75)).join(',')})`; ctx.stroke(paths[key]); }
    for (const key in paths) if (key[0] === 'n') { ctx.strokeStyle = game.nations[+key.slice(1) - 1].hex; ctx.stroke(paths[key]); }
    ctx.lineCap = 'butt';
  }

  for (const br of game.bridges) drawBridge(br.s, br.b, z, null, !!br.up);
  drawBridgeSel(z);
  drawRoads(z);
  // roads, rail lines and air routes (sea routes aren't drawn: the ships sailing them are enough)
  let sig = 0;
  for (const L of game.links) sig += L.path.length * (L.kind === 'air' ? 3 : L.kind === 'rail' ? 2 : 1);
  cachedLayer(linkLayer, [cam.x, cam.y, z, cam.rot, cw, ch, dpr, WORLD, game.links.length, sig, game.research.done.has('masonry')].join(','), () => {
    for (const L of game.links) if (L.kind === 'road') strokeRoute(L.path, 'road', z);
    for (const L of game.links) if (L.kind === 'rail') strokeRoute(L.path, 'rail', z);
    for (const L of game.links) if (L.kind === 'air') strokeRoute(L.path, 'air', z);
  });

  if (z >= CFG.detailZoom) {
    // detail view: every deposit tile and building as a sprite
    drawDepositsDetail(x0, y0, x1, y1, z);
    for (const b of game.buildings) {
      const x = b.i % W, y = (b.i / W) | 0;
      if (b.type === 'settlement' && x >= x0 - 9 && x <= x1 + 9 && y >= y0 - 9 && y <= y1 + 9) { drawSettlementDetail(b, z); if (WORLD && !terraOf().done) drawDome(b, z); }
    }
    for (const b of game.buildings) {
      const x = b.i % W, y = (b.i / W) | 0;
      if (b.type === 'settlement' || x < x0 || x > x1 || y < y0 || y > y1) continue;
      drawSprite(spriteOf(b), x + 0.5, y + 0.5 + (DRILL_ANIM[b.type] ? drillJolt(b) : 0), z * (b.type === 'solar' ? 1.15 : 1.25), underway(b) ? 0.45 : 1);
      if (z >= 6 && DRILL_ANIM[b.type] && !underway(b)) drawDrill(b, z);
    }
    drawWorkers(x0, y0, x1, y1, z);
    drawPadRockets(z, x0, y0, x1, y1);
  } else if (z >= CFG.cityZoom) {
    // middle view: buildings as solid squares
    for (const b of game.buildings) {
      if (b.type === 'settlement') continue;
      const x = b.i % W, y = (b.i / W) | 0;
      if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) continue;
      const [sx, sy] = toScreen(x, y);
      ctx.fillStyle = BLD_COLOR[b.type];
      if (underway(b)) ctx.globalAlpha = 0.45;
      ctx.fillRect(sx + z * 0.12, sy + z * 0.12, z * 0.76, z * 0.76);
      ctx.globalAlpha = 1;
    }
    drawSettlementPixels(z);
  } else {
    // map view: settlements as clusters of pixels, station/port icons. Deposits show as their own coloured ground.
    iconSeen.clear();
    for (const b of game.buildings) {
      if (!linkKind(b.type) && b.type !== 'base' && b.type !== 'fort') continue;
      if (z < 0.6 && !owner[b.i]) continue;
      const [sx, sy] = toScreen(...tileCenter(b.i));
      if (sx < -10 || sy < -10 || sx > cw + 10 || sy > ch + 10) continue;
      const ic = mapIcon(b.type);
      if (!ic) continue;
      const pk = b.type + ':' + Math.round(sx * 2) + ':' + Math.round(sy * 2);   // the same icon on the same spot again (far out, many share a pixel)
      if (iconSeen.has(pk)) continue;
      iconSeen.add(pk);
      ctx.drawImage(ic, sx - 8, sy - 8, 16, 16);
    }
    drawSettlementPixels(z);
  }

  drawVehicles(z);
  if (!WORLD) drawShipments(z);
  drawSites(z);
  drawPuffs(z);
  drawEnvoys(z);
  drawKraal(z); drawHover(z); drawVelshari(z); drawVsRing(z);
  drawDisasters(z); drawWeather(z); drawClimateLabels(z);   // the climate (2026-12-02)   // the alien encounters
  if (WORLD) drawFlights(z);                       // (rockets flown by hand from another world)
  if (!WORLD) { drawStations(z); drawFlights(z); drawColonyShips(z); drawDyson(z); drawStationOrders(z); drawStationHint(z); } else { drawShuttlesHere(z); drawReceiverSkyBeams(z); }
  drawBombers(z); drawIPBMs(z);
  drawBuildPreview(z);
  drawReachHover(z);
  drawSettlementHover(z);
  drawMissiles(z);
  drawDomes(z);
  drawTroops(z);
  drawIdleMarks(z);
  drawWallFx(z);
  drawPick(z);
  drawDiskLabel(z);

  drawCountryLabels(z);


  // pushes: gold number at the advancing edge
  for (const p of game.pushes) {
    if (p.lx == null) { const [a, b] = nearestFrontier(p.tx, p.ty); p.lx = a; p.ly = b; }
    if (p.mx == null) { p.mx = p.lx; p.my = p.ly; }
    p.mx += (p.lx - p.mx) * 0.15; p.my += (p.ly - p.my) * 0.15;
    const [sx, sy] = toScreen(p.mx, p.my);
    const label = `${Math.ceil(p.budget)}`;
    const w = pill(sx, sy, label, { fg: '#f2c14e', border: '#f2c14e', size: 13, bold: 800, dot: '#141a25' });
    if (SPR.person.complete) ctx.drawImage(SPR.person, sx - w / 2 + 3, sy - 9, 18, 18);
  }

  // a nation's soldiers pushing into your land: the number left, at the advancing edge
  for (const r of game.raids) {
    if (r.lx == null) continue;
    if (r.mx == null) { r.mx = r.lx; r.my = r.ly; }
    r.mx += (r.lx - r.mx) * 0.15; r.my += (r.ly - r.my) * 0.15;
    const [sx, sy] = toScreen(r.mx, r.my), n = game.nations[r.n];
    const w = pill(sx, sy, `  ${Math.ceil(r.budget)}`, { fg: '#fff', bg: 'rgba(60,16,16,0.92)', border: n.hex, size: 13, bold: 800, dot: n.hex });
    const hm = RAS[unitStats(n.R).helm];
    if (hm) ctx.drawImage(hm[1], sx - w / 2 + 2, sy - 11, 21, 21);
  }

  // expeditions
  for (const e of game.expeditions) {
    if (!e.auto) { drawVehicle(e, z); continue; }
    const [sx, sy] = toScreen(e.x, e.y), [tx, ty] = toScreen(e.tx, e.ty);
    ctx.setLineDash([2, 9]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#f2c14e';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.setLineDash([]); ctx.lineCap = 'butt';
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tx, ty, 9, 0, Math.PI * 2); ctx.stroke();
    const overWater = biome[idx(Math.floor(e.x), Math.floor(e.y))] === OCEAN;
    ctx.beginPath(); ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#141a25'; ctx.fill(); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2.5; ctx.stroke();
    const spr = overWater ? SPR.boat : SPR.truck;
    if (spr.complete) ctx.drawImage(spr, sx - 13, sy - 13, 26, 26);
    const eta = Math.hypot(e.tx - e.x, e.ty - e.y) / CFG.expeditionSpeed;
    pill(sx, sy + 30, `${e.n} people · ${eta.toFixed(0)}s`, { dot: '#f2c14e', size: 11 });
  }

  // floating texts
  for (const f of game.floats) {
    const [sx, sy] = toScreen(f.x, f.y);
    ctx.globalAlpha = clamp(1.7 - f.t / 1.4, 0, 1);
    pill(sx, sy - 18 - f.t * 22, f.text, { fg: f.color, size: 12 });
    ctx.globalAlpha = 1;
  }
}

// Forests and deposits up close. Each tile gets a patch of ground (forest floor, gravel, rust-stained earth)
// and one to three pieces picked by the tile's own hash: mixed trees with stands of conifers, boulders and
// rubble, ore chunks with bright flecks. Thick in the middle of a deposit, thinner and smaller at its edge.
const GROUND = { forest: 'rgba(32,62,30,0.36)', stone: 'rgba(118,122,126,0.38)', iron: 'rgba(120,66,44,0.42)',
  gold: 'rgba(160,120,30,0.35)', oil: 'rgba(10,10,12,0.45)', wheat: 'rgba(150,110,30,0.18)', uranium: 'rgba(60,140,40,0.35)', silicon: 'rgba(220,226,236,0.4)', cobalt: 'rgba(50,90,190,0.4)' };
const ROCKS = { stone: ['rockA', 'rockB', 'rockC'], iron: ['oreA', 'oreB', 'oreC'] };
function drawDepositsDetail(x0, y0, x1, y1, z) {
  const ground = { forest: new Path2D(), stone: new Path2D(), iron: new Path2D(), gold: new Path2D(), oil: new Path2D(), wheat: new Path2D(), uranium: new Path2D(), silicon: new Path2D(), cobalt: new Path2D() };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dep = depositOf[idx(x, y)];
    if (!depVisible(dep)) continue;
    const [sx, sy] = toScreen(x + 0.5 + (hash2(x, y, 31) - 0.5) * 0.3, y + 0.5 + (hash2(x, y, 32) - 0.5) * 0.3);
    const r = z * (0.62 + hash2(x, y, 33) * 0.2), g = ground[deposits[dep].type];
    g.moveTo(sx + r, sy); g.arc(sx, sy, r, 0, Math.PI * 2);
  }
  for (const t in ground) { ctx.fillStyle = GROUND[t]; ctx.fill(ground[t]); }
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {     // row by row, so nearer rows overlap the ones behind
    const i = idx(x, y), dep = depositOf[i];
    if (!depVisible(dep) || building[i]) continue;
    const t = deposits[dep].type;
    if (t === 'wheat' || t === 'gold' || t === 'oil' || t === 'uranium' || t === 'silicon' || t === 'cobalt') {
      const h1 = hash2(x, y, 21);
      if (t === 'wheat') { drawSprite('wheatTile', x + 0.3, y + 0.5, z * 0.9); drawSprite('wheatTile', x + 0.75, y + 0.55, z * 0.85); }
      else drawSprite(DEP_SPRITE[t], x + 0.5 + (h1 - 0.5) * 0.4, y + 0.5, z * (t === 'oil' ? 0.9 : 0.8 + h1 * 0.4));
      continue;
    }
    let same = 0;
    for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy) && depositOf[idx(x + dx, y + dy)] === dep) same++;
    const inner = same === 4, n = inner ? (t === 'forest' ? 2 : 2 + (hash2(x, y, 41) < 0.35 ? 1 : 0)) : 1;
    const pine = t === 'forest' && vnoise(x / 7, y / 7, 99) > 0.56;   // conifers come in stands
    for (let k = 0; k < n; k++) {
      const h1 = hash2(x + k * 17, y, 21), h2 = hash2(x, y + k * 17, 22), h3 = hash2(x + k * 5, y + k * 3, 23);
      const wx = x + 0.5 + (h1 - 0.5) * 0.85, wy = y + 0.5 + (h2 - 0.5) * 0.6 + (k - (n - 1) / 2) * 0.3;
      if (t === 'forest') {
        const name = pine ? (h3 < 0.78 ? 'treeC' : 'treeB') : h3 < 0.42 ? 'treeA' : h3 < 0.76 ? 'treeB' : h3 < 0.92 ? 'treeD' : 'treeC';
        drawSprite(name, wx, wy, z * (1.75 + h1 * 0.9) * (inner ? 1 : 0.78));
      } else {
        const big = inner && k === 0, name = ROCKS[t][big ? (h3 < 0.6 ? 0 : 1) : h3 < 0.3 ? 0 : h3 < 0.65 ? 1 : 2];
        drawSprite(name, wx, wy, z * (big ? 2.1 + h1 * 0.6 : 1.35 + h1 * 0.7));
      }
    }
  }
}

// The houses around a settlement are drawn, not built: more of them (and bigger ones) as it grows.
// Always the same spots for the same settlement, skipping water, deposits and real buildings.
function sprawlOf(b) {
  const lvl = settlementLevel(b), n = Math.min(26, Math.floor(settlementCap(b) / 8));
  if (b._n === n && b._lvl === lvl) return b.sprawl;
  const side = sideOf(b.i), cx = b.i % W, cy = (b.i / W) | 0, out = [], used = new Set([b.i]);
  for (let k = 0; k < 90 && out.length < n; k++) {
    const a = hash2(b.i % 9973, k, 71) * Math.PI * 2, rad = 1.7 + hash2(b.i % 9973, k, 72) * (1.2 + Math.sqrt(k) * 0.55);
    const x = Math.round(cx + Math.cos(a) * rad), y = Math.round(cy + Math.sin(a) * rad);
    if (!inb(x, y)) continue;
    const t = idx(x, y);
    if (used.has(t) || !isLand(t) || sideOf(t) !== side || building[t] || hasDep(t)) continue;
    used.add(t);
    out.push({ x, y, type: lvl >= 3 && rad < 3.2 ? 'house3' : lvl >= 2 && rad < 3.8 ? 'house2' : 'house' });
  }
  out.sort((p, q) => p.y - q.y);
  b._n = n; b._lvl = lvl; b.sprawl = out;
  return out;
}
const OWN_HEX = '#2f7de1';
function drawSettlementDetail(b, z) {
  const x = b.i % W, y = (b.i / W) | 0, lvl = settlementLevel(b);
  for (const h of sprawlOf(b)) drawSprite(h.type, h.x + 0.5, h.y + 0.5, z * (h.type === 'house' ? 1.2 : 1.0));
  drawSprite('settle' + (lvl + 1), x + 0.5, y + 0.3, z * (2.5 + lvl * 0.35));
}
// Zoomed out, a settlement is drawn as what it is: a cluster of little coloured blocks, one per house, in the same
// spots as its houses up close. Red roofs for houses, blue for apartments, pale grey for city blocks, and a bright
// block at the centre. A hamlet is a few specks; a city is a patch you can't miss. No icons to cover the map.
const PIXEL = { house: '#d9694a', house2: '#6f97c4', house3: '#d3dbe4' };
function drawSettlementPixels(z) {
  if (z < 0.15) return;                            // from orbit the whole disk is only a few pixels
  const px = Math.max(z * 0.82, 1.7), edge = px >= 4 ? 1 : 0.5;
  // zoomed far out, a settlement's houses pile up on a few pixels: only the top one on each half-pixel spot is drawn
  // (it covers the ones under it), so a big realm isn't thousands of tiny squares a frame
  const far = z < 0.7, top = far ? new Map() : null;
  const dot = (wx, wy, size, color) => {
    const [sx, sy] = toScreen(wx + 0.5, wy + 0.5);
    if (far) { top.set(((Math.round(sx * 2) + 4096) * 16384 + Math.round(sy * 2) + 4096) * 2 + (size > px ? 1 : 0), [sx, sy, size, color]); return; }
    ctx.fillStyle = 'rgba(20,26,37,0.85)'; ctx.fillRect(sx - size / 2 - edge, sy - size / 2 - edge, size + edge * 2, size + edge * 2);
    ctx.fillStyle = color; ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
  };
  for (const b of game.buildings) {
    if (b.type !== 'settlement') continue;
    const [cx, cy] = toScreen(...tileCenter(b.i));
    if (cx < -60 || cy < -60 || cx > cw + 60 || cy > ch + 60) continue;
    for (const h of sprawlOf(b)) dot(h.x, h.y, px, PIXEL[h.type]);
    dot(b.i % W, (b.i / W) | 0, px * 1.5, isRuin(b) ? '#6b6258' : '#f2d98a');
    if (far) { for (const [sx, sy, size, color] of top.values()) { ctx.fillStyle = 'rgba(20,26,37,0.85)'; ctx.fillRect(sx - size / 2 - edge, sy - size / 2 - edge, size + edge * 2, size + edge * 2); ctx.fillStyle = color; ctx.fillRect(sx - size / 2, sy - size / 2, size, size); } top.clear(); }
  }
}
function reachRing(i, color, z, dash = [7, 6], R = CFG.settlement.reach) {
  const [sx, sy] = toScreen(...tileCenter(i));
  ctx.beginPath(); ctx.arc(sx, sy, (R + 0.5) * z, 0, Math.PI * 2);
  ctx.setLineDash(dash); ctx.lineWidth = 1.8; ctx.strokeStyle = color; ctx.stroke(); ctx.setLineDash([]);
}
// placing a settlement: the land it would add in green, land another settlement already serves in grey
function drawReachPreview(i, z) {
  for (const b of game.buildings) if (b.type === 'settlement' && owner[b.i]) reachRing(b.i, 'rgba(255,255,255,0.28)', z, [3, 7]);
  const side = sideOf(i);
  if (side > 0 && z >= 1.5) {
    marksHere();
    eachInReach(i, t => {
      if (sideOf(t) !== side || !isLand(t)) return;
      const [sx, sy] = toScreen(t % W, (t / W) | 0);
      ctx.fillStyle = isServed(t) ? 'rgba(150,158,170,0.30)' : 'rgba(123,211,137,0.30)';
      ctx.fillRect(sx, sy, z + 0.5, z + 0.5);
    });
  }
  reachRing(i, '#7bd389', z);
}
// placing a collector: deposit tiles it would work in green, tiles another collector already works in grey
function drawHarvestPreview(i, type, z) {
  const cid = sideOf(i), kinds = HARVESTS[type], upgrade = type === 'rig';
  marksHere();
  if (owner[i] && z >= 1.5) eachInReach(i, t => {
    if (!harvestable(t, cid, kinds)) return;
    const [sx, sy] = toScreen(t % W, (t / W) | 0);
    ctx.fillStyle = isHarvested(t) && !upgrade ? 'rgba(150,158,170,0.45)' : 'rgba(123,211,137,0.45)';
    ctx.fillRect(sx, sy, z + 0.5, z + 0.5);
  }, CFG.collectorReach);
  reachRing(i, '#7bd389', z, [5, 5], CFG.collectorReach);
}
// pointing at (or near) a settlement shows what it is and how many people live there; nothing is written on it otherwise
function drawSettlementHover(z) {
  if (!mouse.in || mouse.down >= 0) return;
  let best = null, bd = Math.max(20, z * 1.8);
  for (const b of game.buildings) {
    if (b.type !== 'settlement') continue;
    const [sx, sy] = toScreen(...tileCenter(b.i)), d = Math.hypot(sx - mouse.x, sy - mouse.y);
    if (d < bd) { bd = d; best = { b, sx, sy }; }
  }
  if (!best) return;
  const b = best.b, foe = nationAt(b.i), who = foe || countryAt(b.i), cap = settlementCap(b), lvl = settlementLevel(b);
  const living = who && who.cap > 0 ? who.people * cap / who.cap : 0;
  const r = z >= CFG.detailZoom ? z * (1.5 + lvl * 0.18) : 11 + lvl * 3;
  pill(best.sx, best.sy + r + 14, isRuin(b) ? `Ruins · mending (would hold ${Math.round(b.full)})` : `${CFG.settlement.levels[lvl].name} · ${fmtNum(living)} people · holds ${Math.round(cap)}`, { dot: foe ? foe.hex : domHex(countryAt(b.i)), size: 11 });
}
// pointing at a settlement (with nothing else selected) shows the land it reaches
function drawReachHover(z) {
  if (game.tool || game.aiming || !mouse.in) return;
  const t = hoverTile();
  if (t && building[t.i] === BLD_CODE.settlement) reachRing(t.i, '#f2c14e', z);
  else if (t && building[t.i] && HARVESTS[buildingAt(t.i).type]) reachRing(t.i, '#f2c14e', z, [5, 5], CFG.collectorReach);
  else if (t && building[t.i] === BLD_CODE.mortar) reachRing(t.i, aiOf[t.i] ? 'rgba(255,122,107,0.9)' : '#f2c14e', z, [4, 5], shellRange(t));
  else if (t && building[t.i] === BLD_CODE.turret) reachRing(t.i, aiOf[t.i] ? 'rgba(255,122,107,0.9)' : '#f2c14e', z, [4, 5], turretRange(t));
  else if (t && building[t.i] === BLD_CODE.airdef) reachRing(t.i, aiOf[t.i] ? 'rgba(120,200,255,0.9)' : '#f2c14e', z, [6, 5], CFG.airDefense.range);
}

// a vehicle you drive: the trail it has left, where it would settle, the vehicle itself, and its supplies
function drawVehicle(e, z) {
  const mine = game.driving === e, [sx, sy] = toScreen(e.x, e.y);
  if (e.trail.length > 1) {
    ctx.beginPath();
    e.trail.forEach((p, k) => { const [x, y] = toScreen(p[0], p[1]); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.lineTo(sx, sy);
    ctx.setLineDash([2, 8]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(242,193,78,0.75)'; ctx.stroke();
    ctx.setLineDash([]); ctx.lineCap = 'butt';
  }
  if (mine) {                                      // the land a settlement here would start with
    const site = settleSite(e);
    if (site) {
      const [cx, cy] = toScreen(...tileCenter(site.i)), ok = site.how === 'found';
      ctx.beginPath(); ctx.arc(cx, cy, (CFG.outpostRadius + 0.5) * z, 0, Math.PI * 2);
      ctx.fillStyle = ok ? 'rgba(123,211,137,0.14)' : 'rgba(47,125,225,0.14)'; ctx.fill();
      ctx.setLineDash([6, 5]); ctx.lineWidth = 1.8; ctx.strokeStyle = ok ? '#7bd389' : OWN_HEX; ctx.stroke(); ctx.setLineDash([]);
    }
  }
  const tier = e.kind === 'boat' ? boatTier(game.research.done) : roadTier(game.research.done);
  const size = clamp(z * 3.4, 46, 84), spr = RAS[tier] ? RAS[tier][0] : null, left = Math.cos(e.a) < 0;
  ctx.save();
  ctx.translate(sx, sy);
  if (mine) { ctx.beginPath(); ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2; ctx.stroke(); }
  // a small arrow for the heading, then the vehicle (a truck turns with it; a boat just faces left or right)
  ctx.save(); ctx.rotate(e.a);
  ctx.beginPath(); ctx.moveTo(size * 0.82, 0); ctx.lineTo(size * 0.62, -size * 0.13); ctx.lineTo(size * 0.62, size * 0.13); ctx.closePath();
  ctx.fillStyle = '#f2c14e'; ctx.fill();
  ctx.restore();
  if (left) ctx.scale(-1, 1);                      // side-on pixel art: it faces the way it's heading
  ctx.beginPath(); ctx.arc(0, 0, size * 0.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(20,26,37,0.55)'; ctx.fill();
  if (spr) ctx.drawImage(spr, -size / 2, -size / 2, size, size);
  ctx.restore();
  // supplies bar and what's on board
  const S = clamp(e.supplies / CFG.drive.supplies, 0, 1), bw = 64, by = sy + size * 0.62 + 6;
  ctx.fillStyle = 'rgba(20,26,37,0.9)'; ctx.fillRect(sx - bw / 2 - 2, by - 2, bw + 4, 9);
  ctx.fillStyle = S > 0.25 ? '#f2c14e' : '#ff7a6b'; ctx.fillRect(sx - bw / 2, by, bw * S, 5);
  const load = Object.entries(e.kit).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`).join(' · ');
  pill(sx, by + 20, e.supplies > 0 ? `${Math.floor(e.n)} people${load ? ' · ' + load : ''} · supplies ${Math.ceil(e.supplies)}s`
    : `${Math.floor(e.n)} people · out of supplies!`, { dot: e.supplies > 0 ? '#f2c14e' : '#ff7a6b', fg: e.supplies > 0 ? '#eef2f8' : '#ff7a6b', size: 11 });
  if (mine) pill(sx, by + 42, say('Arrows / WASD drive · Space settle here · Esc let go', 'Steer with the pad · Settle here · Park'), { size: 11, fg: '#aab4c4' });
  else pill(sx, by + 42, 'Parked · X to drive', { size: 11, fg: '#aab4c4' });
}

// country names written across their territory when you're zoomed out (hidden up close, where you see the details)
function drawCountryLabels(z) {
  if (z < 0.15) return;
  const under = (people, sx, sy, size, color, units) => {   // the population, in smaller type under the name, and troops in green below it
    const s2 = Math.max(10, size * 0.6), txt = `${fmtNum(people)} people`;
    ctx.font = `700 ${s2}px 'Segoe UI', Inter, Arial, sans-serif`; ctx.letterSpacing = '0px';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(txt, sx, sy + size * 0.55 + s2 * 0.7);
    ctx.fillStyle = color; ctx.fillText(txt, sx, sy + size * 0.55 + s2 * 0.7);
    if (units >= 1) {
      const s3 = Math.max(9, s2 * 0.85), t3 = `${fmtNum(units)} units`, y3 = sy + size * 0.55 + s2 * 0.7 + s3 * 1.2;
      ctx.font = `800 ${s3}px 'Segoe UI', Inter, Arial, sans-serif`;
      ctx.strokeText(t3, sx, y3); ctx.fillStyle = '#7bd389'; ctx.fillText(t3, sx, y3);
    }
  };
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const c of game.countries) {
    if (!c.alive || !c.tiles) continue;
    const span = Math.sqrt(c.tiles) * z;           // rough on-screen size of the country
    if (span < 18) continue;
    const [sx, sy0] = toScreen(c.lx, c.ly);
    if (sx < -cw || sx > 2 * cw || sy0 < -200 || sy0 > ch + 200) continue;   // far off screen
    const size = clamp(span * 0.16, 11, 26);
    const sy = sy0 + (z < CFG.detailZoom ? 14 + size * 0.6 : z * 3.2);   // sit below the settlement at the centre
    const text = (span > 140 ? c.full : c.short).toUpperCase();
    ctx.font = `800 ${size}px 'Segoe UI', Inter, Arial, sans-serif`;
    ctx.letterSpacing = `${Math.round(size * 0.12)}px`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(text, sx, sy);
    ctx.fillStyle = c.id === game.active ? '#ffffff' : 'rgba(214,228,255,0.88)'; ctx.fillText(text, sx, sy);
    under(c.people, sx, sy, size, '#f2c14e', unitsIn(c));
  }
  for (const n of game.nations) {
    if (!n.alive) continue;
    const O = WORLD && n.outposts && n.outposts[WORLD];   // off home: only their outposts here
    if (WORLD && !O) continue;
    const span = Math.sqrt(O ? O.tiles : n.tiles) * z;
    if (span < 18) continue;
    const [sx, sy0] = O ? toScreen(O.i % W + 0.5, ((O.i / W) | 0) + 0.5) : toScreen(n.lx, n.ly);
    if (sx < -cw || sx > 2 * cw || sy0 < -200 || sy0 > ch + 200) continue;   // far off screen
    const size = clamp(span * 0.14, 10, 22);
    const sy = sy0 + (z < CFG.cityZoom ? 14 + size * 0.6 : 0);
    const text = (span > 160 ? n.full : n.short).toUpperCase();
    ctx.font = `800 ${size}px 'Segoe UI', Inter, Arial, sans-serif`;
    ctx.letterSpacing = `${Math.round(size * 0.12)}px`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,14,24,0.75)'; ctx.strokeText(text, sx, sy);
    const [r, g, b] = n.col;
    ctx.fillStyle = `rgb(${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)})`; ctx.fillText(text, sx, sy);
    under(n.people, sx, sy, size, 'rgba(255,255,255,0.85)', n.units);
  }
  ctx.restore();
}

function nearestFrontier(tx, ty) {
  let best = null, bd = Infinity;
  for (const i of frontier) {
    const d = (i % W - tx) ** 2 + (((i / W) | 0) - ty) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best == null ? [tx, ty] : [best % W + 0.5, ((best / W) | 0) + 0.5];
}

