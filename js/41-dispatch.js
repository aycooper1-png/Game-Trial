'use strict';
// Game Trial · js/41-dispatch.js · Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up.
// Part 41 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Until v103 every free hauler looked through all of its territory's jobs by itself and took the one nearest to it
// (`carNextJob`). Now each territory has a dispatcher, as a real haulage firm does: four times a second it goes through the
// open jobs, most important first, and gives each one to the nearest free hauler that can reach it (owner, 2026-12-09:
// "tasks are assigned ... based off of their proximity to the task"). The jobs themselves, their order of importance,
// how they are claimed and carried out are the same as before (`carArrive` is unchanged).
// Where haulers keep standing idle at a settlement (one or more on average over the last minute), one at a time moves on
// to the settlement of its territory, on its land, where work has been coming up lately and none are resting (owner:
// "those porters will disburse further outwards, moving towards other areas or settlements with a higher need for
// porters"); never to another territory (owner's rule since 2026-11-26: no automatic transfer of haulers between them).
// Arrivals and the dispatcher each have the haulers' thinking time (`CAR_THINK_MS`) per step, so a huge fleet can't stall
// a step (js/14-fleet-porters.js, stepCars).
// Until Radio (owner, 2026-12-10, 1.54.3) haulers still work the old way (v103's): each free one looks through the jobs
// itself and takes the nearest (`carNextJob`), and idle ones stay at their settlement: with no radio, nobody can hand
// out jobs or send a hauler elsewhere. Once Radio is discovered the dispatcher and the spreading take over, for every
// territory at once (research is shared by all of a player's worlds; in Rivals each browser has its own).
// PORTER_MODE: 'auto' (the game: by Radio), or 'old' / 'new' to force one way (the comparison test, tests/r104porters.mjs).
let PORTER_MODE = 'auto';
// whether a territory's haulers still work the old way (no Radio yet)
const porterOld = () => PORTER_MODE === 'old' || (PORTER_MODE === 'auto' && !game.research.done.has('radio'));
const DISPATCH = { every: 0.25, ready: 0.2, rare: 2, idleMem: 60, spreadIdle: 1, spreadEvery: 10, spreadHeat: 1, perCollector: 0.5, heatHalf: 120, cell: 16 };   // (AI's numbers) seconds between rounds; seconds a hauler stands after a job before it is free; seconds between looks at the rarer jobs (rockets, pads, repairs, oil for a base); seconds over which resting haulers are averaged; average resting at a settlement that sends one on; seconds between two moves in a territory; the least work lately (jobs, fading) that draws one; what each collector working round a settlement adds to it; how fast old work is forgotten (half-life, s); grid cell (tiles)
// Calls belong to the actual territory, not its numeric ID (reused on other
// worlds). A Set keeps each producer in line just once, even across long waits.
const yardCalls = new WeakMap();
function pingYard(C, b) {
  if (porterOld() || (b.claim || 0) >= FLEET.car.store - 0.01) return;
  let calls = yardCalls.get(C);
  if (calls?.has(b) || yardStopped(b, C)) return;
  if (!calls) yardCalls.set(C, calls = new Set());
  calls.add(b);
}

// Between regular rounds a full producer can call directly. Give each yard
// one trip first. If it needs more, the next tick puts it at the back.
function answerYards(C, F, calls, deadline, limit = F.length) {
  // Only empty, available porters can answer.
  const live = [];
  for (const v of F) {
    if (v.idle <= 0 || v.gone || v.pts || v.job || v.call || v.wait > 0 || carLoad(v) > 0) continue;
    v.dsp = false;
    live.push(v);
  }
  if (!live.length) return;
  const G = freeGrid(live);
  let left = Math.min(live.length, limit);
  let tried = 0;
  for (const b of calls) {
    if (tried++ && performance.now() >= deadline) break;
    calls.delete(b);
    // A destroyed, captured or already serviced building loses its call.
    if (!b.buf || buildingAt(b.i) !== b || countryAt(b.i) !== C || underway(b)) continue;
    const load = boxSum(b.buf), open = load - (b.claim || 0);
    if (load < FLEET.car.store - 0.01 || open < 0.5 || yardStopped(b, C)) continue;
    const [x, y] = tileCenter(b.i);
    let v = nearestFree(G, x, y, b.i);
    if (!v) continue;
    const S = nearestSettlement(C, x, y);
    if (!S || !sameLand(S.i, b.i)) continue;
    // Keep manual calls and upgrades ahead of automatic pickups.
    while (v) {
      freeTaken(G, v);
      left--;
      v.idle = 0;
      if (!carPrelude(v, C)) {
        const take = Math.min(carProf(v).cargo, open);
        b.claim = (b.claim || 0) + take;
        v.job = { type: 'pickup', at: b.i, claim: take };
        v.parkAt = null;
        if (carGo(v, x, y, 'pickup')) heatAdd(C, S.i);
        break;
      }
      if (!left || performance.now() >= deadline) break;
      v = nearestFree(G, x, y, b.i);
    }
    if (!left || performance.now() >= deadline) break;
  }
  if (!calls.size) yardCalls.delete(C);
}
const offerCursor = new WeakMap();
const dispAt = new Map();                          // world:territory → when its next round is due (not saved: a round comes within half a second anyway)

// the work a territory has had lately, by settlement: a little more each time a job starts near it, fading with time
function heatAdd(C, si) {
  if (si == null) return;
  const H0 = C.heat || (C.heat = {}), h = H0[si], t = game.time;
  const now = h ? h.h * Math.pow(0.5, (t - h.t) / DISPATCH.heatHalf) : 0;
  H0[si] = { h: now + 1, t };
}
const heatOf = (C, si) => { const h = C.heat && C.heat[si]; return h ? h.h * Math.pow(0.5, (game.time - h.t) / DISPATCH.heatHalf) : 0; };

const cellKey = (gx, gy) => (gx + 4096) * 8192 + (gy + 4096);   // (R01-P3) a grid cell's key as a number
// free haulers in a grid (when there are many), so the nearest one to a spot is found without looking at them all;
// with a count of the free ones on each stretch of land, so a spot nobody can reach costs nothing
function freeGrid(F) {
  const cs = DISPATCH.cell, G = { cells: new Map(), all: F, land: new Map(), big: F.length > 48 };
  for (const v of F) {
    const g = carLand(v); G.land.set(g, (G.land.get(g) || 0) + 1);
    if (!G.big) continue;
    const k = cellKey((v.x / cs) | 0, (v.y / cs) | 0); let a = G.cells.get(k); if (!a) G.cells.set(k, a = []); a.push(v);
  }
  return G;
}
const freeTaken = (G, v) => { v.dsp = true; const g = carLand(v); G.land.set(g, (G.land.get(g) || 1) - 1); };
// the nearest free hauler not yet given a job that can reach tile t by land (or null)
function nearestFree(G, x, y, t) {
  if (!(G.land.get(landOf(t)) > 0)) return null;   // nobody free on that land
  let best = null, bd = Infinity;
  if (!G.big) {
    for (const v of G.all) { if (v.dsp) continue; const d = (v.x - x) ** 2 + (v.y - y) ** 2; if (d < bd && carReach(v, t)) { bd = d; best = v; } }
    return best;
  }
  const cs = DISPATCH.cell, cx = (x / cs) | 0, cy = (y / cs) | 0, maxR = Math.ceil(Math.max(W, H) / cs) + 1;
  // (R01-P3, Grok's review) only the cells on each ring's edge are looked at, in the same order as before (row by row,
  // left to right), with number keys: the same hauler is chosen, without walking the empty squares inside the ring
  const gm = Math.ceil(Math.max(W, H) / cs) + 1;
  const scan = (gx, gy) => {
    if (gx < 0 || gy < 0 || gx > gm || gy > gm) return;   // off the map: no hauler can be there
    const a = G.cells.get(cellKey(gx, gy));
    if (!a) return;
    for (const v of a) {
      if (v.dsp) continue;
      const d = (v.x - x) ** 2 + (v.y - y) ** 2;
      if (d < bd && carReach(v, t)) { bd = d; best = v; }
    }
  };
  for (let r = 0; r <= maxR; r++) {
    if (best && r > 1 && ((r - 1) * cs) ** 2 > bd) break;           // nothing in a farther ring can be nearer
    if (!r) { scan(cx, cy); continue; }
    for (let dx = -r; dx <= r; dx++) scan(cx + dx, cy - r);                                    // top row
    for (let dy = -r + 1; dy <= r - 1; dy++) { scan(cx - r, cy + dy); scan(cx + r, cy + dy); }  // the sides, row by row
    for (let dx = -r; dx <= r; dx++) scan(cx + dx, cy + r);                                    // bottom row
  }
  return best;
}
// what only that hauler can do, before any job: back onto land (an old save), the upgrade you ordered, answer a call
function carPrelude(v, C, unlocked) {
  if (carLand(v) < 0) { const S0 = nearestSettlement(C, v.x, v.y); if (S0) [v.x, v.y] = tileCenter(S0.i); }
  if (carRefit(v, C, unlocked)) return true;
  if (v.call) { porterGo(v, C); return true; }
  return false;
}
// the dispatcher's round for one territory: every open job, most important first, to its nearest free hauler
function dispatch(C, F, budget = 8) {
  // a time limit, as before v104: once it is used up, the haulers not yet given a job wait for the next round (a
  // huge fleet all free at once, as when a game is opened, is sent off over several steps instead of freezing one)
  const t0 = performance.now(), over = () => performance.now() - t0 > budget;
  // Research cannot change during this round, even with thousands of porters.
  const live = [], unlocked = tierOpen('car');
  for (const v of F) {
    if (over()) break;
    if (v.idle <= DISPATCH.ready) continue;
    v.dsp = false;
    if (carPrelude(v, C, unlocked)) v.idle = 0;
    else live.push(v);
  }
  if (!live.length) return;
  const G = freeGrid(live), helpers = helpersFor(C);
  let left = live.length;
  const give = (v, si) => { v.idle = 0; freeTaken(G, v); v.parkAt = null; left--; heatAdd(C, si); if (over()) left = 0; };
  const capOf = v => carProf(v).cargo;
  const landSettlement = t => { const S = nearestSettlement(C, ...tileCenter(t)); return S && sameLand(S.i, t) ? S : null; };
  // 1) building sites: loaded at the settlement that holds the most of the main material (as before)
  for (const b of siteBlds()) {
    if (!left) break;
    if (!b.site || !b.site.ready || b.site.crew != null || countryAt(b.i) !== C || boxSum(b.site.need) >= 0.01) continue;
    if ((b.site.cars || 0) >= helpers || boxSum(siteHaul(b.site)) - (b.site.claim || 0) < 0.5) continue;
    const main = Object.entries(b.site.cost || {}).sort((p, q) => q[1] - p[1])[0];
    let S = main ? sourceSettlement(C, main[0], ...tileCenter(b.i), nearestSettlement(C, ...tileCenter(b.i))) : nearestSettlement(C, ...tileCenter(b.i));
    if (!S) { finishSite(b); continue; }
    if (!sameLand(S.i, b.i)) S = landSettlement(b.i) || S;
    const linked = !sameLand(S.i, b.i) && viaLink(C, ...tileCenter(S.i), ...tileCenter(b.i), haulProf(C));
    if (!sameLand(S.i, b.i) && !linked) { b.site.wet = true; continue; }
    b.site.wet = false;
    while (left && (b.site.cars || 0) < helpers && boxSum(siteHaul(b.site)) - (b.site.claim || 0) >= 0.5) {
      const v = nearestFree(G, ...tileCenter(S.i), S.i);
      if (!v) break;
      const take = Math.min(capOf(v), boxSum(siteHaul(b.site)) - (b.site.claim || 0));
      b.site.cars = (b.site.cars || 0) + 1; b.site.claim = (b.site.claim || 0) + take;
      v.job = { type: 'site', site: b.i, from: S.i, take };
      give(v, S.i);
      carGo(v, ...tileCenter(S.i), 'loadSite');
    }
  }
  // 1b) goods waiting in a hub's yard, on to where they're going
  for (const Hj of game.hubJobs) {
    if (!left) break;
    if (Hj.done || Hj.c !== C.id) continue;
    if (!buildingAt(Hj.at)) { yardDone(C, Hj.res, Hj.then); Hj.done = true; continue; }
    if (Hj.then.type === 'board') { const L = linkByEnds(Hj.then.a, Hj.then.b); if (L && quayLoad(L, Hj.then.end) >= QUAY_MAX) continue; }
    while (left && (Hj.cars || 0) < helpers && boxSum(Hj.res) - (Hj.claim || 0) >= 0.5) {
      const v = nearestFree(G, ...tileCenter(Hj.at), Hj.at);
      if (!v) break;
      const take = Math.min(capOf(v), boxSum(Hj.res) - (Hj.claim || 0));
      Hj.cars = (Hj.cars || 0) + 1; Hj.claim = (Hj.claim || 0) + take;
      v.job = { type: 'yard', h: Hj, take };
      give(v, null);
      carGo(v, ...tileCenter(Hj.at), 'loadYard');
    }
  }
  // 1c-2) the rarer jobs (rockets, water and fuel for pads, wall repairs, oil for a base): as before, each tried by the
  // free haulers in turn; a stretch of land where one hauler found none is not searched again this round
  const none = new Set(), rareKey = WORLD + ':' + C.id + ':rare';
  if (game.time >= (dispAt.get(rareKey) ?? -1)) { dispAt.set(rareKey, game.time + DISPATCH.rare);
  for (const v of live) {
    if (!left) break;
    if (v.dsp) continue;
    const g = carLand(v);
    if (none.has(g)) continue;
    if (carRareJob(v, C, landSettlement)) { give(v, null); continue; }
    none.add(g);
  }
  }
  if (!left || over()) return;
  // 3) pickups at collectors and exports out to a station, port or airport: the fullest and most pressing first,
  // each to the nearest free hauler (a full yard has stopped its collector: it comes first)
  const cap0 = capOf(live[0]), J = [];
  for (const b of game.buildings) {
    if (!b.buf || countryAt(b.i) !== C || yardStopped(b, C)) continue;   // (v104: nowhere to put it: nobody is sent)
    const l = boxSum(b.buf) - (b.claim || 0);
    if (l >= Math.min(4, cap0 * 0.25)) J.push({ b });
  }
  for (const L of game.links) for (const e of ['a', 'b']) {
    const hub = e === 'a' ? L.a : L.b;
    if (countryAt(hub) !== C || !L.owe) continue;
    const l = boxSum(L.owe[e]) - ((L.oweClaim || {})[e] || 0);
    if (l >= Math.min(8, cap0 * 0.4)) J.push({ L, e, hub });
  }
  // each pile is matched with its nearest free hauler and scored as before (what it can take for the trip, over the
  // distance to it); the best pair anywhere goes first; a pile whose hauler went elsewhere looks for its next nearest
  const thr = j => (j.b ? Math.min(4, cap0 * 0.25) : Math.min(8, cap0 * 0.4));
  const lft = j => (j.b ? boxSum(j.b.buf) - (j.b.claim || 0) : boxSum(j.L.owe[j.e]) - ((j.L.oweClaim || {})[j.e] || 0));
  const QH = [];                                   // a heap of [score, job, hauler], best first
  const qpush = e => { let k = QH.length; QH.push(e); while (k > 0) { const p = (k - 1) >> 1; if (QH[p][0] >= e[0]) break; QH[k] = QH[p]; k = p; } QH[k] = e; };
  const qpop = () => { const top = QH[0], e = QH.pop(); if (QH.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= QH.length) break; if (c + 1 < QH.length && QH[c + 1][0] > QH[c][0]) c++; if (QH[c][0] <= e[0]) break; QH[k] = QH[c]; k = c; } QH[k] = e; } return top; };
  const offer = j => {
    const l = lft(j);
    if (l < thr(j)) return;
    if (j.S === null || (!j.b && quayLoad(j.L, j.e) >= QUAY_MAX)) return;
    const at = j.b ? j.b.i : j.hub, [x, y] = tileCenter(at), v = nearestFree(G, x, y, at);
    if (!v) return;
    qpush([Math.min(l, capOf(v)) / (Math.hypot(v.x - x, v.y - y) + 12) * (j.b ? (j.b.full ? 2 : 1) : 1.3), j, v]);
  };
  // On large maps, leave time to start trips instead of pricing every
  // possible trip first. Resume with the unexamined stops next round.
  const start = (offerCursor.get(C) || 0) % (J.length || 1);
  const until = (performance.now() + t0 + budget) / 2;
  for (let k = 0; k < J.length; k++) {
    if (k && performance.now() >= until) {
      offerCursor.set(C, (start + k) % J.length);
      break;
    }
    offer(J[(start + k) % J.length]);
  }
  while (left && QH.length) {
    const [, j, v] = qpop();
    if (v.dsp) { offer(j); continue; }             // its hauler has gone elsewhere: the next nearest
    if (j.S === undefined) { j.S = landSettlement(j.b ? j.b.i : j.hub); if (!j.S) continue; }   // (only for a pair that gets this far)
    const take = Math.min(capOf(v), lft(j));
    if (take < thr(j)) continue;
    if (j.b) {
      j.b.claim = (j.b.claim || 0) + take;
      v.job = { type: 'pickup', at: j.b.i, claim: take };
      give(v, j.S.i);
      carGo(v, ...tileCenter(j.b.i), 'pickup');
    } else {
      (j.L.oweClaim || (j.L.oweClaim = { a: 0, b: 0 }))[j.e] += take;
      v.job = { type: 'export', L: j.L, e: j.e, claim: take };
      give(v, j.S.i);
      carGo(v, ...tileCenter(j.S.i), 'loadExport');
    }
    offer(j);                                      // more left there: another hauler may come too
  }
  // 4) nothing for them: wait at the nearest settlement; where some keep waiting, one moves on to where the work is
  if (!left || over()) return;
  const idleAt = new Map(), waiting = [];
  for (const v of live) {
    if (v.dsp) continue;
    if (v.parkAt == null || v.parkX !== v.x || v.parkY !== v.y) {   // (worked out again only when it has moved)
      const S = nearestSettlement(C, v.x, v.y);
      v.parkAt = S ? S.i : -1; v.parkX = v.x; v.parkY = v.y;
    }
    if (v.parkAt < 0) { v.job = null; continue; }
    if (Math.hypot(v.parkAt % W + 0.5 - v.x, ((v.parkAt / W) | 0) + 0.5 - v.y) > 1.5) {
      if (over()) continue;                       // (it goes next round)
      if (carReach(v, v.parkAt)) { v.idle = 0; v.job = { type: 'park' }; carGo(v, ...tileCenter(v.parkAt), 'park'); } else v.job = null;
      continue;
    }
    v.job = null;
    idleAt.set(v.parkAt, (idleAt.get(v.parkAt) || 0) + 1);
    waiting.push(v);
  }
  // each settlement's resting haulers, averaged over the last minute or so (owner: "if there are frequently 1+ porters
  // resting at any time by a settlement, those porters will disburse further outwards")
  const avg = C.idleAvg || (C.idleAvg = {}), a = Math.min(1, DISPATCH.every / DISPATCH.idleMem);
  for (const k in avg) { avg[k] += ((idleAt.get(+k) || 0) - avg[k]) * a; if (avg[k] < 0.01 && !idleAt.has(+k)) delete avg[k]; }
  for (const [k, n] of idleAt) if (!(k in avg)) avg[k] = n * a;
  if (game.time < (C.spreadAt || 0)) return;
  let from = null, fa = DISPATCH.spreadIdle - 1e-9;
  for (const [k] of idleAt) if (avg[k] > fa) { fa = avg[k]; from = k; }
  if (from == null) return;
  const mover = waiting.find(v => v.parkAt === from);
  // where it goes: the settlement of its territory, on its land, with no haulers resting and the most work: work
  // lately (each job there had to send for a hauler from elsewhere), and the collectors working round it now (owner,
  // 2026-12-09: "they should also move to areas that have no porters but need stuff done there")
  const work = {};
  for (const b of game.buildings) {
    if (!b.buf || b.stopFull || underway(b) || countryAt(b.i) !== C) continue;
    const S = nearestSettlement(C, ...tileCenter(b.i));
    if (S) work[S.i] = (work[S.i] || 0) + DISPATCH.perCollector;
  }
  let best = null, bs = DISPATCH.spreadHeat;
  for (const S of settlementsOf(C)) {
    if (S.i === from || (avg[S.i] || 0) >= 0.5 || !carReach(mover, S.i)) continue;
    const s = heatOf(C, S.i) + (work[S.i] || 0);
    if (s > bs) { bs = s; best = S; }
  }
  C.spreadAt = game.time + DISPATCH.spreadEvery;
  if (!best) return;                               // nowhere busier: they stay
  mover.parkAt = best.i; avg[from] -= 1; avg[best.i] = (avg[best.i] || 0) + 1;
  DISPATCH.moved = (DISPATCH.moved || 0) + 1;      // (counted for the tests)
  mover.idle = 0; mover.job = { type: 'park' };
  carGo(mover, ...tileCenter(best.i), 'park');
}
// the rarer jobs, in the same order as before (v103's carNextJob, steps 1c to 2); true when the hauler took one
function carRareJob(v, C, landSettlement) {
  const here = t => carReach(v, t);
  for (const sh of game.shuttles) {
    if (sh.w !== WORLD || sh.state !== 'tow' || sh.c !== C.id || sh.tower != null || !here(sh.at) || !sameLand(sh.at, sh.towTo)) continue;
    sh.tower = v.id; v.job = { type: 'tow', sh };
    carGo(v, ...tileCenter(sh.at), 'hitch'); return true;
  }
  const rk = fabHaulJob(v, C, here);
  if (rk) { v.job = rk; carGo(v, ...tileCenter(rk.fab), 'loadRk'); return true; }
  if (rocketWaterJob(v, C, here)) return true;
  if (padFuelJob(v, C, here, landSettlement)) return true;
  for (const sh of game.shuttles) {
    const lft = shuttleLoadLeft(sh) - (worldWet(WORLD) ? Math.max(0, ((sh.want || {}).water || 0) - (sh.wclaim || 0)) : 0);
    if (sh.w !== WORLD || sh.state !== 'docked' || sh.c !== C.id || lft < 0.5) continue;
    const S = landSettlement(sh.pad);
    if (!S || !here(S.i)) continue;
    const take = Math.min(carProf(v).cargo, lft);
    sh.claimed = (sh.claimed || 0) + take;
    v.job = { type: 'rocketLoad', sh, take };
    carGo(v, ...tileCenter(S.i), 'loadRocket'); return true;
  }
  if (repairHaulJob(v, C)) return true;
  for (const b of garrisons()) {
    if (!b.wantOil || b.supplying || countryAt(b.i) !== C || C.res.oil < 1) continue;
    const S = landSettlement(b.i);
    if (!S || !here(S.i)) continue;
    b.supplying = true; v.job = { type: 'supply', to: b.i, from: S.i };
    carGo(v, ...tileCenter(S.i), 'loadSupply'); return true;
  }
  return false;
}
// Resume at the next territory if a large one used up this step's routing
// time. Ordinary rounds keep their own schedule, even under continuous calls.
const nextDispatcher = new Map();
function dispatchAll(free, budget) {
  const deadline = performance.now() + budget;
  const ids = [...free.keys()];
  const start = Math.max(0, ids.indexOf(nextDispatcher.get(WORLD)));
  for (let k = 0; k < ids.length; k++) {
    const cid = ids[(start + k) % ids.length], C = liveCountry(cid);
    if (!C) continue;
    const key = WORLD + ':' + cid, due = dispAt.get(key) ?? -1;
    const calls = yardCalls.get(C), F = free.get(cid);
    if (game.time < due && !calls) continue;
    const remaining = deadline - performance.now();
    if (remaining <= 0 && k) { nextDispatcher.set(WORLD, cid); return; }
    if (game.time >= due && F.some(v => v.idle > DISPATCH.ready)) {
      dispAt.set(key, game.time + DISPATCH.every);
      // Busy offscreen worlds sometimes advance by a whole round in one step.
      // Reserve at least half of a mixed fleet and its time for normal work.
      if (calls && F.length > 1) {
        answerYards(C, F, calls, deadline - remaining / 2, Math.floor(F.length / 2));
      }
      dispatch(C, F, Math.max(0.1, deadline - performance.now()));
    } else if (calls) answerYards(C, F, calls, deadline);
  }
  nextDispatcher.delete(WORLD);
}
