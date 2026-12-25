'use strict';
// Game Trial · js/62-navy.js · 2.0: warships and submarines: guard your sea routes, close an enemy's port, cover a landing.
// Part 62 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (design "go" on techs.html, 2026-12-24): one kind of warship that modernises with your age; fleets with one badge, moved
// like troops: tap the fleet, tap where it should go. What it does follows from where you send it. Submarines are unseen until
// they fire or are heard, and two warships close a strait to them. The nations may blockade you from Normal up, always with a
// warning, never on Peaceful. (Every number is the AI's.)
// A fleet: { id, s: side (0 you, nation + 1), w: world, x, y, war, sub, car (ships; a part of one is damage), path, k, home: port tile }
// Submarines keep to fleets of their own: a fleet with warships in it is always seen.
// =====================================================================================================
const NAVY = {
  cost: { war: { iron: 60, wood: 20 }, warOil: { iron: 60, oil: 20 }, sub: { iron: 60, oil: 10, batteries: 2 }, car: { iron: 300, oil: 60, chips: 10 } },
  time: { war: 20, sub: 25, car: 60 }, tech: { war: 'navalwar', sub: 'submarines', car: 'carriers' }, speed: { sub: 8, car: 9 },
  shut: 7,          // tiles round a port a fleet closes
  sight: 5, subSight: 4, hear: 6, escort: 6,       // how far warships and submarines fire; how far a submarine is heard; how close an escort must be
  hit: 0.025,       // the part of a ship one equal ship destroys each second
  subVs: { war: 0.5, sub: 1, car: 3 }, warVs: { war: 1, sub: 2.2, car: 1 },   // who beats whom
  coast: 6, gun: 0.03, mend: 0.02,                 // cannon on the coast: their reach and strength; mending in port, ships a second
  prey: { war: 8, sub: 30 }, shown: 10,            // seconds between two boats sunk; how long a submarine that fired is seen
  land: 1.15, landR: 10,                           // troops fighting within landR tiles of your warships hit this much harder
  aiEvery: 40, aiMax: 8, aiGap: 420, aiStay: 240, weary: 300,   // the nations: a ship every so often, at most, between two blockades, how long one lasts; blockaded this long, a nation is tired of war
};
const NAV_TIER = [{ id: 'gunboat', name: 'Gunboat', speed: 6.5, pow: 1 }, { id: 'ironclad', name: 'Ironclad', tech: 'petroleum', speed: 8.5, pow: 1.6 }, { id: 'destroyer', name: 'Destroyer', tech: 'electronics', speed: 12, pow: 2.6 }, { id: 'cruiser', name: 'Missile cruiser', tech: 'spaceflight', speed: 15, pow: 4 }];
const NAV_NAME = { war: ['warship', 'warships'], sub: ['submarine', 'submarines'], car: ['carrier', 'carriers'] };
const navTech = s => (s ? (game.nations[s - 1] && game.nations[s - 1].R) || new Set() : game.research.done);
const navTier = s => { const R = navTech(s); let t = 0; NAV_TIER.forEach((T, k) => { if (T.tech && R.has(T.tech)) t = k; }); return t; };
const navPow = s => NAV_TIER[navTier(s)].pow;
const navHas = (s, k) => navTech(s).has(NAVY.tech[k]);
const navCost = k => (k === 'war' && navTier(0) >= 2 ? NAVY.cost.warOil : NAVY.cost[k]);
const navFleets = () => game.fleets || (game.fleets = []);
const navHere = () => navFleets().filter(F => F.w === WORLD && !F.done);
const navN = v => Math.ceil((v || 0) - 0.001);     // a damaged ship still counts as one
const navShips = F => navN(F.war) + navN(F.sub) + navN(F.car);
const navSilent = F => F.war < 0.01 && !(F.car > 0.01);
const navId = s => (s ? s - 1 : 'P');
const navWord = F => ['war', 'sub', 'car'].filter(k => F[k] > 0.01).map(k => { const n = navN(F[k]); return `${n} ${k === 'war' ? NAV_TIER[navTier(F.s)].name.toLowerCase() + (n > 1 ? 's' : '') : NAV_NAME[k][n > 1 ? 1 : 0]}`; }).join(', ');
function navFoe(a, b) {                            // two sides at war (another player's realm in Rivals keeps out of it)
  if (a === b) return false;
  const n = game.nations[(a || b) - 1], m = a && b ? game.nations[b - 1] : null;
  if (!n || !n.alive || n.human || (m && (!m.alive || m.human)) || (a && b && !m)) return false;
  return atWar(navId(a), navId(b)) && !treaty('truce', a && b ? a - 1 : (a || b) - 1);
}
// strength in a fight: warships and carriers count whole, submarines half
const navForce = F => ((F.war || 0) + (F.sub || 0) * 0.5 + (F.car || 0) * 3) * navPow(F.s) * (F.s ? 1 : brainGuard());
// can side s see this fleet? Submarines only when they have just fired, or when a warship of s is close enough to hear them
function navSeen(F, s = 0) {
  if (F.s === s || !navSilent(F) || (F.shown || 0) > game.time) return true;
  return navHeard(F, s);
}
const navHeard = (F, s) => navHere().some(E => E.s === s && E.war > 0.01 && Math.hypot(E.x - F.x, E.y - F.y) <= NAVY.hear) || (typeof skyHears === 'function' && skyHears(F, s));

// ---------- the way over water ----------
let navSeenT = null, navFrom = null, navQueue = null, navMark = 0;
const navSea = i => biome[i] === OCEAN && !bridgeAt[i];
function navNearSea(x, y, R = 14) {                // the water tile nearest a spot
  x = Math.floor(x); y = Math.floor(y);
  let best = -1, bd = Infinity;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = dx * dx + dy * dy; if (d < bd && inb(x + dx, y + dy) && navSea(idx(x + dx, y + dy))) { bd = d; best = idx(x + dx, y + dy); } }
  return best;
}
// from water tile a to water tile b, the shortest way: points, or null. shut: circles nobody of this fleet may cross
function navPath(a, b, shut = []) {
  if (a < 0 || b < 0) return null;
  if (!navSeenT || navSeenT.length !== N) { navSeenT = new Int32Array(N); navFrom = new Int32Array(N); navQueue = new Int32Array(N); navMark = 0; }
  const mark = ++navMark, q = navQueue, no = i => { const u = i % W + 0.5, v = ((i / W) | 0) + 0.5; return shut.some(c => (c[0] - u) ** 2 + (c[1] - v) ** 2 <= c[2] * c[2]); };
  if (shut.length) for (const c of shut) for (let y = Math.max(0, Math.floor(c[1] - c[2])); y <= Math.min(H - 1, c[1] + c[2]); y++) for (let x = Math.max(0, Math.floor(c[0] - c[2])); x <= Math.min(W - 1, c[0] + c[2]); x++) if (no(idx(x, y))) navSeenT[idx(x, y)] = mark;
  if (navSeenT[b] === mark) return null;
  let n = 0; q[n++] = a; navSeenT[a] = mark; navFrom[a] = -1;
  for (let h = 0; h < n; h++) {
    const i = q[h];
    if (i === b) {
      const T = []; for (let k = i; k >= 0; k = navFrom[k]) T.push([k % W + 0.5, ((k / W) | 0) + 0.5]);
      T.reverse();
      const out = [T[0]];                          // straight stretches wherever the water is open
      for (let k = 0; k < T.length - 1;) { let d = Math.min(24, T.length - 1 - k); while (d > 1 && !navOpen(T[k], T[k + d], shut.length ? no : null)) d = d > 6 ? d >> 1 : d - 1; out.push(T[k + d]); k += d; }
      return out;
    }
    const x = i % W, L = x > 0, R = x < W - 1, U = i >= W, D = i < N - W;
    const l = L && navSea(i - 1), r = R && navSea(i + 1), u = U && navSea(i - W), d = D && navSea(i + W);
    const add = j => { if (navSeenT[j] !== mark) { navSeenT[j] = mark; navFrom[j] = i; q[n++] = j; } };
    if (l) add(i - 1); if (r) add(i + 1); if (u) add(i - W); if (d) add(i + W);
    if (u && l && navSea(i - W - 1)) add(i - W - 1); if (u && r && navSea(i - W + 1)) add(i - W + 1); if (d && l && navSea(i + W - 1)) add(i + W - 1); if (d && r && navSea(i + W + 1)) add(i + W + 1);
  }
  return null;
}
function navOpen(p, q, no) {
  const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 3);
  for (let k = 0; k <= n; k++) { const x = lerp(p[0], q[0], k / n), y = lerp(p[1], q[1], k / n); for (const [ox, oy] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) { const i = idx(Math.floor(x + ox), Math.floor(y + oy)); if (!navSea(i) || (no && no(i))) return false; } }
  return true;
}
// where submarines of side s can't pass: round every enemy fleet of two warships or more
const navStraits = s => navHere().filter(E => navFoe(E.s, s) && navN(E.war) >= 2).map(E => [E.x, E.y, NAVY.hear]);
const navTile = F => { const i = idx(clamp(Math.floor(F.x), 0, W - 1), clamp(Math.floor(F.y), 0, H - 1)); return navSea(i) ? i : navNearSea(F.x, F.y); };
// send a fleet to a water tile; false if there is no way there
function navSail(F, t) {
  const a = navTile(F), shut = navSilent(F) ? navStraits(F.s).filter(c => Math.hypot(c[0] - F.x, c[1] - F.y) > c[2]) : [];
  const P = navPath(a, t, shut);
  if (!P) return shut.length && navPath(a, t) ? 'shut' : false;
  F.path = P; F.k = 0; F.path[0] = [F.x, F.y];
  return true;
}

// ---------- ports ----------
// every working port of a side on this world
const navPorts = s => { const k = [WORLD, bldVer, typeVer, landVer].join(); if (navPorts.k !== k) { navPorts.k = k; navPorts.M = new Map(); } if (!navPorts.M.has(s)) navPorts.M.set(s, game.buildings.filter(b => b.type === 'port' && !underway(b) && (s ? aiOf[b.i] === s : !!owner[b.i]))); return navPorts.M.get(s); };
const navDock = b => { const k = b.i; if (!navDock.M || navDock.w !== WORLD + ':' + game.bridges.length) { navDock.M = new Map(); navDock.w = WORLD + ':' + game.bridges.length; } if (!navDock.M.has(k)) navDock.M.set(k, navNearSea(b.i % W, (b.i / W) | 0, 3)); return navDock.M.get(k); };
// is this spot closed to side s by an enemy fleet? (a fleet of your own there that is at least as strong keeps it open)
function navShut(x, y, s) {
  if (!navFleets().length) return null;
  let foe = null, mine = 0, theirs = 0;
  for (const F of navFleets()) {
    if (F.w !== WORLD || F.done || F.war < 0.01 || Math.hypot(F.x - x, F.y - y) > NAVY.shut) continue;
    if (F.s === s) mine += navForce(F); else if (navFoe(F.s, s)) { theirs += navForce(F); foe = foe || F; }
  }
  return foe && theirs > mine ? foe : null;
}
const navShutTile = (i, s) => navShut(i % W + 0.5, ((i / W) | 0) + 0.5, s);
// goods waiting on a quay stay there while either end of their sea way is closed
const navHolds = (L, s) => !!L && L.kind === 'sea' && L.pts && (!!navShut(...L.pts[0], s) || !!navShut(...L.pts[L.pts.length - 1], s));
// a boat of yours lying in a blockaded port, or bound for one, doesn't leave
const navLinkHeld = L => L.kind === 'sea' && navFleets().length > 0 && !!(navShutTile(L.a, 0) || navShutTile(L.b, 0));

// ---------- building them ----------
function navBuild(i, k) {                          // an order (MP_ORDERS): one more ship at this port
  const b = buildingAt(i), C = b && countryAt(i);
  if (!b || b.type !== 'port' || !owner[i] || underway(b) || !C || !NAVY.cost[k] || !navHas(0, k)) return false;
  if (navDock(b) < 0) { toast('This port has no open water beside it.'); return false; }
  if ((b.yard || []).length >= 6) { toast('Six ships are already waiting to be built here.'); return false; }
  const cost = navCost(k), miss = missingFor(cost, C);
  if (miss) { toast(`${C.short} is short of ${miss}`); return false; }
  for (const r in cost) C.res[r] -= cost[r];
  (b.yard || (b.yard = [])).push({ k, t: 0 });
  return true;
}
function navLaunch(b, k, s) {                      // a finished ship joins the fleet lying at its port, or is the first of a new one
  const d = navDock(b); if (d < 0) return null;
  const x = d % W + 0.5, y = ((d / W) | 0) + 0.5;
  let F = navHere().find(E => E.s === s && !E.path && (k === 'sub') === navSilent(E) && Math.hypot(E.x - x, E.y - y) < 3);
  if (!F) { F = { id: game.fleetSeq = (game.fleetSeq || 0) + 1, s, w: WORLD, x, y, war: 0, sub: 0, car: 0, home: b.i, a: 0 }; navFleets().push(F); }
  F[k] = (F[k] || 0) + 1;
  return F;
}
function navYards(dt) {
  for (const b of game.buildings) {
    if (!b.yard || !b.yard.length || !owner[b.i]) continue;
    const Y = b.yard[0]; Y.t += dt;
    if (Y.t < NAVY.time[Y.k]) continue;
    b.yard.shift();
    const F = navLaunch(b, Y.k, 0); if (!F) continue;
    floatText(b.i % W + 0.5, (b.i / W) | 0, `${Y.k === 'war' ? NAV_TIER[navTier(0)].name : NAV_NAME[Y.k][0][0].toUpperCase() + NAV_NAME[Y.k][0].slice(1)} ready`, '#9fd8ff');
    if (!game.navTold) { game.navTold = 1; notify('⚓ Your first ship', `It lies at its port. ${say('Click', 'Tap')} it, then ${say('click', 'tap')} where it should go. At an enemy port it closes the port; on your own routes it guards them.`); }
  }
}

// ---------- sending them ----------
function navGo(id, t) {                            // an order (MP_ORDERS)
  const F = navFleets().find(q => q.id === id && !q.done && !q.s);
  if (!F || F.w !== WORLD) return false;
  let to = navSea(t) ? t : navNearSea(t % W, (t / W) | 0);
  if (to < 0) { toast('Ships need water: pick a place at sea or on a coast.'); return false; }
  F.guard = null; F.auto = false;
  const r = navSail(F, to);
  if (r === 'shut') { toast('Two or more enemy warships close that strait to submarines. Drive them off first, or go round.'); return false; }
  if (!r) { toast('There is no way there over water.'); return false; }
  const x = to % W + 0.5, y = ((to / W) | 0) + 0.5, foePort = game.nations.find(n => n.alive && navPorts(n.id + 1).some(b => Math.hypot(b.i % W - x, ((b.i / W) | 0) - y) <= NAVY.shut));
  const own = navPorts(0).find(b => Math.hypot(b.i % W - x, ((b.i / W) | 0) - y) <= NAVY.shut);
  toast(navSilent(F) ? `Your submarines dive and head there. ${foePort && navFoe(0, foePort.id + 1) ? 'They will lie in wait off the port.' : 'They hunt enemy ships that pass.'}`
    : own ? 'Your fleet sails to guard that port.' : foePort ? (navFoe(0, foePort.id + 1) ? `Your fleet sails to close ${foePort.short}'s port: nothing will go in or out.` : `Your fleet sails to ${foePort.short}'s port. You are not at war: it will only wait there.`) : 'Your fleet sails there and keeps that water clear.');
  return true;
}
function navAuto(id, on) { const F = navFleets().find(q => q.id === id && !q.done && !q.s); if (!F) return false; F.auto = !!on; F.autoT = 0; return true; }
// troops leaving by sea: the nearest free fleet goes along by itself and comes back
function navEscort(at, sea) {
  const [px, py] = tileCenter(sea.port);
  const F = navHere().filter(q => !q.s && q.war > 0.5 && !q.guard && Math.hypot(q.x - px, q.y - py) < 60).sort((p, q) => Math.hypot(p.x - px, p.y - py) - Math.hypot(q.x - px, q.y - py))[0];
  if (!F) return null;
  const t = navNearSea(...tileCenter(sea.land), 6), back = [F.x, F.y];
  if (t < 0 || navSail(F, t) !== true) return null;
  F.guard = { at: at.id, back };
  return F;
}

// ---------- every step ----------
const navT = {};
let navSlow = 0;
function navyStep(dt) {
  navYards(dt);
  if (!WORLD) navNations(dt);
  for (const F of navFleets()) if (F.s && !(game.nations[F.s - 1] || {}).alive) F.done = true;   // a fallen nation's ships go with it
  const L = navHere();
  if (!L.length) { if (navFleets().some(F => F.done)) game.fleets = navFleets().filter(F => !F.done); return; }
  for (const F of L) navMove(F, dt);
  const T = navT[WORLD] = (navT[WORLD] || 0) + dt;   // each world keeps its own time
  if (T < 0.5) return;
  navT[WORLD] = 0;
  navFight(L, T); navCoast(L, T); navPrey(L, T);
  for (const F of L) navRest(F, T, L);
  if (navFleets().some(F => F.done)) game.fleets = navFleets().filter(F => !F.done);
}
function navMove(F, dt) {
  if (!F.path) return;
  let v = F.war > 0.01 ? NAV_TIER[navTier(F.s)].speed : F.sub > 0.01 ? NAVY.speed.sub + navTier(F.s) : NAVY.speed.car;
  if (F.car > 0.01) v = Math.min(v, NAVY.speed.car + navTier(F.s));
  let go = v * dt * (F.busy ? 0.35 : 1);           // slower with guns firing at it
  while (go > 0 && F.path) {
    const q = F.path[F.k + 1];
    if (!q) { F.path = null; break; }
    const d = Math.hypot(q[0] - F.x, q[1] - F.y);
    if (d > 1e-6) { const a = Math.atan2(q[1] - F.y, q[0] - F.x), da = Math.atan2(Math.sin(a - F.a), Math.cos(a - F.a)); F.a += clamp(da, -3 * dt, 3 * dt); }
    if (d <= go) { F.x = q[0]; F.y = q[1]; F.k++; go -= d; if (F.k >= F.path.length - 1) F.path = null; }
    else { F.x += (q[0] - F.x) / d * go; F.y += (q[1] - F.y) / d * go; go = 0; }
  }
}
function navHurt(F, k, d) { F[k] = Math.max(0, F[k] - d); if (F[k] < 0.02) F[k] = 0; F.hurtAt = game.time; }
function navFight(L, T) {
  for (const F of L) F.busy = false;
  const D = [];
  for (const A of L) {
    if (A.done) continue;
    const foes = L.filter(B => !B.done && navFoe(A.s, B.s) && Math.hypot(A.x - B.x, A.y - B.y) <= (navSilent(A) ? NAVY.subSight : NAVY.sight + navTier(A.s)));
    for (const B of foes) {
      const seen = navSeen(B, A.s), hid = navSilent(A) && !navSeen(A, B.s), k = 1 / foes.length;
      const pa = navPow(A.s) / navPow(B.s), hit = (k2, n) => { D.push([B, k2, NAVY.hit * T * k * pa * n]); A.busy = B.busy = true; A.foe = [B.x, B.y]; A.shotAt = game.time; };
      if (A.war > 0.01 && seen) { if (B.sub > 0.01 && navSilent(B)) hit('sub', A.war * NAVY.warVs.sub); else if (B.war > 0.01) hit('war', A.war); else if (B.car > 0.01) hit('car', A.war); }
      if (A.sub > 0.01) {                          // submarines go for the carrier first, and always give themselves away
        const kk = B.car > 0.01 ? 'car' : B.war > 0.01 ? 'war' : 'sub';
        if (kk === 'sub' && !seen) continue;
        hit(kk, A.sub * NAVY.subVs[kk] * (hid ? 2 : 1)); if (hid) A.shown = game.time + NAVY.shown;
      }
    }
  }
  for (const A of L) if (!A.done && A.car > 0.01) skyShips(A, L, T, (B, k, d) => D.push([B, k, d]));   // a carrier's planes (js/63)
  for (const [B, k, d] of D) navHurt(B, k, d);
}
const NAV_GUNS = { mortar: 1.4, turret: 1, fort: 1, silo: 0 };
function navCoast(L, T) {                          // cannon on the coast fire at enemy ships close in
  const guns = navCoast.k === WORLD + ':' + bldVer + ':' + typeVer ? navCoast.G : (navCoast.k = WORLD + ':' + bldVer + ':' + typeVer, navCoast.G = game.buildings.filter(b => NAV_GUNS[b.type]));
  for (const F of L) {
    if (F.done) continue;
    let p = 0;
    for (const b of guns) {
      const s = aiOf[b.i] || (owner[b.i] ? 0 : -1);
      if (s < 0 || s === F.s || underway(b) || isRuin(b) || !navFoe(s, F.s) || Math.hypot(b.i % W + 0.5 - F.x, ((b.i / W) | 0) + 0.5 - F.y) > NAVY.coast || (navSilent(F) && !navSeen(F, s))) continue;
      p += NAV_GUNS[b.type] * NAVY.gun; F.gunAt = [b.i % W + 0.5, ((b.i / W) | 0) + 0.5];
    }
    if (p) { navHurt(F, F.war > 0.01 ? 'war' : F.car > 0.01 ? 'car' : 'sub', p * T / Math.sqrt(navPow(F.s))); F.busy = true; F.gunT = game.time; }
  }
}
// enemy boats passing by: cargo, and troops crossing the water. An escort within reach fights instead
function navPrey(L, T) {
  for (const F of L) {
    if (F.done || game.time < (F.next || 0)) continue;
    const R = navSilent(F) ? NAVY.subSight : NAVY.sight, near = (x, y) => Math.hypot(F.x - x, F.y - y) <= R;
    const guarded = (x, y, s) => L.some(E => E.s === s && E.war > 0.01 && !E.done && Math.hypot(E.x - x, E.y - y) <= NAVY.escort);
    const fired = () => { F.next = game.time + (navSilent(F) ? NAVY.prey.sub : NAVY.prey.war); if (navSilent(F)) F.shown = game.time + NAVY.shown; F.shotAt = game.time; };
    if (F.s && navFoe(F.s, 0)) {
      const n = game.nations[F.s - 1];
      const A = game.armies.find(a => !a.done && navWet(a.x, a.y) && near(a.x, a.y));
      if (A && !guarded(A.x, A.y, 0)) { const k = Math.min(A.n, 10 + A.n * 0.15); A.n -= k; F.foe = [A.x, A.y]; if (A.attack != null) { const at = game.attacks.find(q => q.id === A.attack); if (at) at.coming = Math.max(0, at.coming - k); } if (A.n < 1) { A.done = true; A.n = 0; } fired(); floatText(A.x, A.y - 1, `${Math.round(k)} troops lost at sea`, '#ff8a7a'); navWarn('troops', n, A.x, A.y); continue; }
      let hit = null;
      for (const K of game.links) if (K.kind === 'sea' && !hit) for (const V of K.ships) { if (V.dwell > 0 || V.held > 0) continue; const [x, y] = tileCenter(K.path[clamp(Math.round(V.t), 0, K.path.length - 1)]); if (navWet(x, y) && near(x, y) && !(guarded(x, y, 0) && (!navSilent(F) || Math.random() < 0.7))) { hit = [K, V, x, y]; break; } }
      if (hit) { const [K, V, x, y] = hit; K.ships.splice(K.ships.indexOf(V), 1); F.foe = [x, y]; fired(); game.blasts.push({ x, y, t: 0, R: 1, life: 1.1, big: false, seed: (x * 13 + y * 7) | 0 }); navWarn('boat', n, x, y); continue; }
    }
    if (F.w !== 0) continue;
    const S = game.shipments.find(q => q.legs && (q.w || 0) === WORLD && !q.troops && q.legs[q.li].kind === 'sea' && navFoe(F.s, q.fs === 'P' ? 0 : q.fs + 1) && near(...shipmentPos(q)));
    if (S) { const [x, y] = shipmentPos(S), s2 = S.fs === 'P' ? 0 : S.fs + 1; if (guarded(x, y, s2) && Math.random() < 0.7) continue; S.done = true; F.foe = [x, y]; fired(); game.blasts.push({ x, y, t: 0, R: 1, life: 1.1, big: false, seed: (x * 13 + y * 7) | 0 }); if (!s2) navWarn('cargo', game.nations[F.s - 1], x, y); else if (!F.s) floatText(x, y - 1, 'Cargo sunk', '#9fd8ff'); }
  }
}
const navWet = (x, y) => { const i = inb(Math.floor(x), Math.floor(y)) ? idx(Math.floor(x), Math.floor(y)) : -1; return i >= 0 && navSea(i); };
function navShow(x, y, w = WORLD) { return { label: 'Show me', act: () => { if (WORLD !== w) viewWorld(w); cam.anim = null; cam.x = x; cam.y = y; cam.zoom = Math.max(cam.zoom, 7); } }; }
function navWarn(kind, n, x, y) {                  // one notice every two minutes of each kind; the rest only float up on the map
  const W2 = navWarn.at || (navWarn.at = {});
  if (kind !== 'troops') floatText(x, y - 1, 'Boat sunk', '#ff8a7a');
  if (game.time - (W2[kind] ?? -999) < 120 && game.time >= (W2[kind] ?? 0)) return; W2[kind] = game.time;
  notify(kind === 'troops' ? '🌊 Troops lost at sea' : '🌊 A boat was sunk', kind === 'troops' ? `${n ? n.full : 'The enemy'} is firing on your troops on the water. Warships beside them would protect them.` : `${n ? n.full : 'The enemy'} sank a boat of yours. Warships beside the route keep it safe.`, [navShow(x, y)]);
}
function navRest(F, T, L) {
  if (navShips(F) < 1 || F.war + F.sub + (F.car || 0) < 0.03) {
    F.done = true; game.blasts.push({ x: F.x, y: F.y, t: 0, R: 1.4, life: 1.4, big: false, seed: F.id });
    if (!F.s) notify('🌊 A fleet is lost', 'All its ships went down.', [navShow(F.x, F.y)]); else if (navSeen(F)) floatText(F.x, F.y - 1, `${game.nations[F.s - 1].short}'s fleet sunk`, '#9fd8ff');
    if (navSel === F.id) navChoose(null);
    return;
  }
  if (F.path || F.busy) return;
  // mending beside a port of its own
  if (game.time - (F.hurtAt || -99) > 6) for (const k of ['war', 'sub', 'car']) if (F[k] > 0 && F[k] < navN(F[k]) - 0.001 && navPorts(F.s).some(b => Math.hypot(b.i % W - F.x, ((b.i / W) | 0) - F.y) <= 4)) { F[k] = Math.min(navN(F[k]), F[k] + NAVY.mend * T); break; }
  // two resting fleets of one side side by side become one
  const E = L.find(q => q !== F && !q.done && !q.path && !q.busy && q.s === F.s && q.id < F.id && navSilent(q) === navSilent(F) && Math.hypot(q.x - F.x, q.y - F.y) < 1.6);
  if (E && !F.guard && !E.guard && !F.ai === !E.ai) { for (const k of ['war', 'sub', 'car']) E[k] = (E[k] || 0) + (F[k] || 0); if (F.pl) E.pl = (E.pl || 0) + F.pl; F.done = true; if (navSel === F.id) navChoose(E.id); return; }
  if (F.guard && F.guard.at != null) {             // the escort: stay until the landing is over, then home
    if (game.attacks.some(q => q.id === F.guard.at && !q.done)) return;
    const [x, y] = F.guard.back; F.guard = null; navSail(F, navNearSea(x, y)); return;
  }
  if (F.auto && !F.s) {                            // looked after by the C.A.I.S.: help the port or route that needs it
    F.autoT = (F.autoT || 0) + T; if (F.autoT < 4) return; F.autoT = 0;
    const foe = L.filter(q => !q.done && navFoe(q.s, 0) && navSeen(q) && navForce(q) < navForce(F) * 0.9 && navPorts(0).some(b => Math.hypot(b.i % W - q.x, ((b.i / W) | 0) - q.y) < 30)).sort((p, q) => Math.hypot(p.x - F.x, p.y - F.y) - Math.hypot(q.x - F.x, q.y - F.y))[0];
    const hp = (F.war + F.sub + F.car) / navShips(F), P = navPorts(0).slice().sort((p, q) => tileDist(p.i, F.x, F.y) - tileDist(q.i, F.x, F.y))[0];
    if (foe && hp > 0.7) navSail(F, navTile(foe)); else if (P && tileDist(P.i, F.x, F.y) > 4) navSail(F, navDock(P));
  }
}
// your warships just off the coast where troops of yours fight: they hit harder there
const navCover = at => (navFleets().length && navHere().some(F => !F.s && F.war > 0.5 && Math.hypot(F.x - at.lx, F.y - at.ly) <= NAVY.landR) ? NAVY.land : 1);
// enemy ships stand on a supply line like troops do
const navOnLine = side => navHere().filter(F => F.war > 0.01 && navFoe(F.s, side)).map(F => [F.x, F.y]);

// ---------- the nations' fleets ----------
function navNations(dt) {
  navSlow += dt; if (navSlow < 5) return;
  const T = navSlow; navSlow = 0;
  for (const n of game.nations) {
    if (!n.alive || n.dumb || n.human || !n.tiles) continue;
    const s = n.id + 1;
    // a blockaded nation tires of the war and can't train as fast (see aiTrain); its treasury drains
    const P = navPorts(s), shut = P.length > 0 && P.every(b => navShutTile(b.i, s));
    n.navShut = shut;
    if (shut && n.hostile) { n.lost = (n.lost || 0) + Math.max(1, n.units * 0.6) * T / NAVY.weary; if (n.stock) n.stock.gold = Math.max(0, (n.stock.gold || 0) * (1 - 0.0008 * T)); }
    if (!n.R.has('sailing')) continue;
    if (!P.length) { if (n.tiles > 60 && Math.random() < 0.1) navAiPort(n); continue; }
    if (!n.R.has('navalwar')) continue;
    const mine = navHere().filter(F => F.s === s), have = mine.reduce((a, F) => a + navShips(F), 0), M = MODE();
    const want = Math.min(NAVY.aiMax, Math.round((1.6 + n.tiles / 900) * M.army * (n.hostile ? 1.4 : 1)));
    n.navT = (n.navT || 0) + T;
    if (have < want && n.navT > NAVY.aiEvery / Math.max(0.5, M.think) && (n.iron || 0) > 160) {
      n.navT = 0; n.iron -= 60;
      const home = P.find(b => !navShutTile(b.i, s)) || P[0], subs = mine.reduce((a, F) => a + navN(F.sub), 0);
      const car = n.R.has('carriers') && M.aggr >= 1.2 && have >= 4 && (n.iron || 0) > 700 && !mine.some(F => F.car > 0.01); if (car) n.iron -= 240;
      const F = navLaunch(home, car ? 'car' : n.R.has('submarines') && M.aggr > 0 && subs < have / 4 ? 'sub' : 'war', s); if (F) F.ai = 1;
    }
    for (const F of mine) navAiFleet(n, F, P, T);
  }
}
function navAiPort(n) {                            // its first port: on its own coast, near its biggest town that has one
  const T = game.buildings.filter(b => b.type === 'settlement' && aiOf[b.i] === n.id + 1).sort((a, b) => (b.base || 0) - (a.base || 0)).slice(0, 5);
  for (const t of T) {
    const x0 = t.i % W, y0 = (t.i / W) | 0; let best = -1, bd = Infinity;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) { if (!inb(x0 + dx, y0 + dy)) continue; const i = idx(x0 + dx, y0 + dy), d = dx * dx + dy * dy; if (d < bd && d > 3 && aiOf[i] === n.id + 1 && !building[i] && depositOf[i] < 0 && isLand(i) && isCoastal(i) && navBig(navNearSea(x0 + dx, y0 + dy, 2))) { bd = d; best = i; } }
    if (best >= 0) { placeBuilding(best, 'port'); game.bldDirty = true; return true; }
  }
  return false;
}
// a real sea, not a pond (its water is joined to at least 600 tiles of it)
function navBig(i) {
  if (i < 0) return false;
  const k = WORLD + ':' + (typeof seed !== 'undefined' ? seed : '');
  if (navBig.k !== k) { navBig.k = k; navBig.M = new Int8Array(N); }
  if (navBig.M[i]) return navBig.M[i] > 0;
  const S = new Set([i]), q = [i]; for (let h = 0; h < q.length && q.length < 600; h++) { const x = q[h] % W, y = (q[h] / W) | 0; for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) { const j = idx(x + dx, y + dy); if (!S.has(j) && biome[j] === OCEAN) { S.add(j); q.push(j); } } }
  const v = q.length >= 600 ? 1 : -1; for (const j of q) navBig.M[j] = v; return v > 0;
}
function navAiFleet(n, F, P, T) {
  const s = n.id + 1, hp = (F.war + F.sub + F.car) / Math.max(1, navShips(F)), M = MODE();
  const home = P.slice().sort((a, b) => tileDist(a.i, F.x, F.y) - tileDist(b.i, F.x, F.y))[0];
  const goHome = () => { F.job = null; if (tileDist(home.i, F.x, F.y) > 4) navSail(F, navDock(home)); };
  if (F.job) {                                     // lying off your port: until it has had enough, is beaten, or there is peace
    F.job.t += F.path ? 0 : T;
    if (F.car > 0.01 && !F.path && skyReady(F) <= 0 && (F.pl || 0) >= SKY.need) { const B = game.buildings.filter(b => owner[b.i] && b.type !== 'settlement' && tileDist(b.i, F.x, F.y) < SKY.r).sort((p, q) => tileDist(p.i, F.x, F.y) - tileDist(q.i, F.x, F.y))[0]; if (B) { skyLaunch(F, B.i % W + 0.5, ((B.i / W) | 0) + 0.5); toast(`${n.short}'s carrier sends its planes.`); } }
    if (!n.hostile || hp < 0.55 || navForce(F) < F.job.f * 0.4 || F.job.t > NAVY.aiStay || (!navSilent(F) && !navPorts(0).some(b => b.i === F.job.port))) { const was = F.job; goHome(); if (n.hostile && was.t > 20 && !navSilent(F)) toast(`${n.full}'s fleet turns for home.`); }
    return;
  }
  if (F.path) return;
  // an enemy fleet at one of its ports: drive it off if it can
  const foe = navHere().find(E => navFoe(E.s, s) && navSeen(E, s) && P.some(b => Math.hypot(b.i % W - E.x, ((b.i / W) | 0) - E.y) < 14));
  if (foe && navForce(F) > navForce(foe) * 0.75 && hp > 0.6) { navSail(F, navTile(foe)); return; }
  if (hp < 0.95 || tileDist(home.i, F.x, F.y) > 6) { goHome(); return; }
  // off to close one of your ports, with a warning as it puts to sea
  if (!n.hostile || !M.war || M.aggr < 1 || treaty('truce', n.id) || game.time - (n.navAt ?? -999) < NAVY.aiGap / M.aggr || Math.random() > 0.25) return;
  const mine = navPorts(0); if (!mine.length || (!navSilent(F) && F.war < 2)) return;
  const guard = b => navHere().filter(E => !E.s && Math.hypot(b.i % W - E.x, ((b.i / W) | 0) - E.y) < 12).reduce((a, E) => a + navForce(E), 0);
  const b = mine.filter(q => navDock(q) >= 0 && guard(q) < navForce(F) * 0.8).sort((p, q) => tileDist(p.i, F.x, F.y) - tileDist(q.i, F.x, F.y))[0];
  if (!b) return;
  const [bx, by] = tileCenter(b.i), d = navDock(b), off = navOff(d) ?? d;
  if (navSail(F, off) !== true) return;
  n.navAt = game.time; F.job = { port: b.i, t: 0, f: navForce(F) };
  if (navSilent(F)) return;                        // submarines send no warning: that is the point of them
  let len = 0; for (let k = 1; k < F.path.length; k++) len += Math.hypot(F.path[k][0] - F.path[k - 1][0], F.path[k][1] - F.path[k - 1][1]);
  const C = countryAt(b.i), sec = Math.round(len / NAV_TIER[navTier(s)].speed);
  notify(`⚓ ${n.short}'s fleet has put to sea`, `${navWord(F)} are on the way to close ${C ? C.short + "'s" : 'your'} port, there in about ${sec >= 90 ? Math.round(sec / 60) + ' minutes' : sec + ' seconds'}. Warships, or cannon and fortresses on that coast, can stop them.`, [navShow(bx, by)]);
}
function navOff(d) {                               // open water 4 to 6 tiles off a dock: out of reach of most cannon
  const x = d % W, y = (d / W) | 0; let best = null, bs = -1;
  for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, u = Math.round(x + Math.cos(a) * 5), v = Math.round(y + Math.sin(a) * 5); if (!inb(u, v) || !navSea(idx(u, v))) continue; let s = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inb(u + dx, v + dy) && navSea(idx(u + dx, v + dy))) s++; if (s > bs) { bs = s; best = idx(u, v); } }
  return best;
}

// ---------- tapping a fleet, then the sea ----------
let navSel = null;
// one thing at a time: picking a fleet's goal, a comet's landing place, a target from orbit or ground to burn ends whichever of the
// others was on; looking at another world ends them all (js/20 viewWorld). Otherwise a bar could stay and swallow every tap.
function aimOnly(keep) {
  if (keep !== 'navy' && navSel != null) navChoose(null);
  if (keep !== 'comet' && visPick) { visPick = null; visHint(); }
  if (keep !== 'visit' && visitAim) { visitAim = null; visitHint(); }
  if (keep !== 'orbit' && orbAim) { orbAim = null; orbHint(); }
}
function navChoose(id) {
  if (id != null) aimOnly('navy');
  navSel = id; navStrike = null; let el = $('navy-hint'); if (el) el.remove();
  const F = id != null && navFleets().find(q => q.id === id && !q.done);
  if (!F) { navSel = null; return; }
  el = document.createElement('div'); el.id = 'navy-hint';
  const cais = game.countries.some(c => c.alive && c.tiles && typeof compOf === 'function' && compOf(c) && (compOf(c).lvl || 0) >= 3);
  el.innerHTML = `<span><b>${navWord(F)}</b><br>${say('Click', 'Tap')} the sea, a port or a coast to send ${navShips(F) > 1 ? 'them' : 'it'} there</span>${cais && F.war > 0 ? `<button data-a="auto">${F.auto ? 'C.A.I.S.: on' : 'Leave to C.A.I.S.'}</button>` : ''}${F.car > 0.01 ? `<button data-a="strike">✈ Strike</button>` : ''}<button data-a="x">Done</button>`;
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'strike') { if (skyReady(F) > 0) return toast(`The planes are being made ready: ${Math.ceil(skyReady(F))} seconds more.`); navStrike = F.id; el.querySelector('span').innerHTML = `<b>Strike</b><br>${say('Click', 'Tap')} a target inside the circle`; b.remove(); return; } if (b.dataset.a === 'auto') { navAuto(F.id, !F.auto); toast(F.auto ? 'The C.A.I.S. looks after your ports with this fleet.' : 'You command this fleet again.'); } navChoose(null); });
  document.body.appendChild(el);
}
function navTap(x, y) {                            // true: the tap was for a fleet
  const L = navHere();
  if (navSel == null && !L.length) return false;
  const r = Math.max(20, cam.zoom * 1.3);
  const F = cam.zoom >= 1.5 && L.filter(q => navSeen(q)).map(q => [q, Math.hypot(toScreen(q.x, q.y)[0] - x, toScreen(q.x, q.y)[1] - y)]).filter(q => q[1] < r).sort((a, b) => a[1] - b[1]).map(q => q[0])[0];
  if (navStrike != null) { const [wx, wy] = toWorld(x, y); if (skyStrike(navStrike, wx, wy) !== false) navChoose(null); return true; }   // (js/63)
  if (navSel != null) {
    if (F && !F.s && F.id !== navSel) { navChoose(F.id); return true; }
    if (F && F.id === navSel) { navChoose(null); return true; }
    const t = tileAtScreen(x, y); if (t < 0) { navChoose(null); return true; }
    if (navGo(navSel, t) !== false) navChoose(null);
    return true;
  }
  if (!F) return false;
  if (!F.s) navChoose(F.id);
  else { const n = game.nations[F.s - 1]; toast(`${n.full}'s fleet: ${navWord(F)}.${navFoe(F.s, 0) ? (F.job && !navSilent(F) ? ' It closes your port.' : ' You are at war.') : ''}`); }
  return true;
}
// the port's card: what a warship costs, what is being built, whether the port is closed
function navCard(b, C, lines, btns) {
  if (b.type !== 'port' || underway(b) || !C || !navHas(0, 'war')) return;
  const foe = navShutTile(b.i, 0); if (foe) lines.push(`<span class="r">Closed: ${game.nations[foe.s - 1].full}'s fleet lies off this port. Boats and goods wait until it is gone.</span>`);
  if (b.yard && b.yard.length) lines.push(`<b>Being built:</b> ${b.yard.map((Y, k) => (Y.k === 'war' ? NAV_TIER[navTier(0)].name.toLowerCase() : NAV_NAME[Y.k][0]) + (k ? '' : ` (${Math.max(1, Math.ceil(NAVY.time[Y.k] - Y.t))} s)`)).join(', ')}`);
  for (const k of ['war', 'sub', 'car']) {
    if (!navHas(0, k)) continue;
    const name = k === 'war' ? NAV_TIER[navTier(0)].name.toLowerCase() : NAV_NAME[k][0], cost = navCost(k);
    btns.push({ label: `Build 1 ${name} · ${costText(cost)}`, html: `<span class="buy-plus">⚓</span><span class="buy-t"><b>Build 1 ${name}</b><span class="buy-c">costs ${costHtml(cost, C)}</span></span>`, cls: 'buy', act: () => { navBuild(b.i, k); showBuildingCard(b); } });
  }
}

// ---------- on the map ----------
const NAV_PIC = {};
function navPic(id, side) {                        // a ship seen from above, bow to the right, drawn once
  const key = id + (side ? 'x' : '');
  if (NAV_PIC[key]) return NAV_PIC[key];
  const c = document.createElement('canvas'); c.width = 192; c.height = 96; const g = c.getContext('2d'); g.translate(96, 48); g.scale(3, 3); g.lineJoin = g.lineCap = 'round';
  const hull = (l, w, col, edge, bow = 9, stern = 0.75) => { g.beginPath(); g.moveTo(l, 0); g.quadraticCurveTo(l - bow * 0.55, -w, l - bow, -w); g.lineTo(-l + 2, -w); g.quadraticCurveTo(-l, -w * stern, -l, 0); g.quadraticCurveTo(-l, w * stern, -l + 2, w); g.lineTo(l - bow, w); g.quadraticCurveTo(l - bow * 0.55, w, l, 0); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = edge; g.lineWidth = 0.8; g.stroke(); };
  const box = (x, y, w, h, col, r = 0.6) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fillStyle = 'rgba(0,0,0,0.28)'; g.save(); g.translate(0.5, 0.8); g.fill(); g.restore(); g.fillStyle = col; g.fill(); };
  const gun = (x, dir, s = 1, col = '#5a636d') => { g.strokeStyle = '#23282e'; g.lineWidth = 0.9 * s; g.beginPath(); g.moveTo(x, -0.7 * s); g.lineTo(x + dir * 5 * s, -0.7 * s); g.moveTo(x, 0.7 * s); g.lineTo(x + dir * 5 * s, 0.7 * s); g.stroke(); box(x, 0, 4 * s, 3.6 * s, col, 1.4 * s); };
  const disc = (x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = col; g.fill(); };
  if (id === 'gunboat') { hull(20, 5.2, '#7a5230', '#2a1a0e', 11); hull(17, 3.7, '#b98a56', '#5a3a1e', 9); g.strokeStyle = 'rgba(70,40,16,0.5)'; g.lineWidth = 0.35; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(-16, k); g.lineTo(11, k); g.stroke(); } gun(9, 1, 0.85, '#4a4038'); box(-3, 0, 8, 4.4, '#e6dcc4'); disc(-8.5, 0, 1.8, '#1c1c1e'); disc(-8.5, 0, 1.1, '#3c3c40'); box(-13, 0, 3, 3.4, '#8a6238'); }
  else if (id === 'ironclad') { hull(24, 6, '#3a4048', '#111418', 11); hull(21, 4.6, '#8a7a5e', '#3a3226', 9); gun(12, 1, 1.05); gun(-15, -1, 1.05); box(2, 0, 10, 5.4, '#6a727c'); box(5, 0, 3.4, 3.4, '#c8ced4'); disc(0, 0, 1.9, '#15171a'); disc(-4.5, 0, 1.9, '#15171a'); disc(0, 0, 1.1, '#4a2c22'); disc(-4.5, 0, 1.1, '#4a2c22'); for (const y of [-4.6, 4.6]) for (const x of [-9, 8]) box(x, y, 3, 1.5, '#4a525c'); }
  else if (id === 'destroyer') { hull(27, 5, '#6e7a86', '#1c2228', 15, 0.8); hull(24, 3.7, '#95a1ac', '#5a656f', 13); gun(15, 1, 0.95, '#7e8a95'); gun(10, 1, 0.8, '#7e8a95'); gun(-18, -1, 0.9, '#7e8a95'); box(3.5, 0, 6, 5.2, '#b7c1ca'); box(4.8, 0, 2, 4, '#3a4a58'); box(-3.5, 0, 4.5, 3.4, '#808c97'); disc(-3.5, 0, 1.3, '#1c1f23'); box(-10.5, 0, 4.5, 3, '#808c97'); disc(-10.5, 0, 1.1, '#1c1f23'); }
  else if (id === 'cruiser') { hull(30, 5.8, '#8b97a3', '#232a31', 17, 0.85); hull(27, 4.5, '#aab5bf', '#6b7681', 15); gun(18, 1, 0.8, '#9aa6b1'); for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) box(10.5 + b * 1.7, -0.9 + a * 1.8, 1.3, 1.4, '#46525e', 0.2); box(2, 0, 8, 6.6, '#c4cdd6', 1.2); box(4.6, 0, 1.6, 5, '#26343f', 0.4); disc(0.5, 0, 1.5, '#e8eef3'); box(-7, 0, 7, 5.4, '#b3bdc7', 1); disc(-6.5, 0, 1.3, '#22272c'); box(-20, 0, 11, 7.4, '#5b6771', 0.8); g.strokeStyle = '#e8eef3'; g.lineWidth = 0.5; g.beginPath(); g.arc(-20, 0, 2.7, 0, 6.283); g.moveTo(-21, -1.3); g.lineTo(-21, 1.3); g.moveTo(-19, -1.3); g.lineTo(-19, 1.3); g.moveTo(-21, 0); g.lineTo(-19, 0); g.stroke(); }
  else if (id === 'submarine') { g.beginPath(); g.moveTo(24, 0); g.bezierCurveTo(24, -3.6, 18, -4, 12, -4); g.lineTo(-12, -3.6); g.quadraticCurveTo(-20, -2.4, -24, 0); g.quadraticCurveTo(-20, 2.4, -12, 3.6); g.lineTo(12, 4); g.bezierCurveTo(18, 4, 24, 3.6, 24, 0); const q = g.createLinearGradient(0, -4, 0, 4); q.addColorStop(0, '#1f2a33'); q.addColorStop(0.45, '#4f6170'); q.addColorStop(1, '#141c23'); g.fillStyle = q; g.fill(); box(7, 0, 7, 2.2, '#2c3a45', 1.1); g.strokeStyle = '#26323c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(9.5, -4.4); g.lineTo(9.5, 4.4); g.moveTo(-20.5, -5); g.lineTo(-20.5, 5); g.stroke(); }
  else { hull(31, 8.4, '#525c66', '#14181c', 8, 0.95); g.beginPath(); g.moveTo(30, -4.6); g.lineTo(23, -9.4); g.lineTo(-24, -9.4); g.lineTo(-30, -7); g.lineTo(-30, 7.4); g.lineTo(26, 7.4); g.lineTo(30, 4); g.closePath(); g.fillStyle = '#707a84'; g.fill(); g.strokeStyle = '#2a3036'; g.lineWidth = 0.7; g.stroke(); g.strokeStyle = '#e8d98a'; g.lineWidth = 0.6; g.setLineDash([2.4, 1.8]); g.beginPath(); g.moveTo(-28, 4); g.lineTo(27, -3.4); g.stroke(); g.setLineDash([]); g.strokeStyle = '#eef2f5'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-28, 1.4); g.lineTo(8, -3.4); g.moveTo(-28, 6.6); g.lineTo(28, -0.8); g.stroke(); box(-2, 6, 9, 3, '#c0c9d1'); disc(-3, 6, 1, '#e8eef3'); for (const [x, y] of [[-20, -6.6], [-14, -6.6], [-8, -6.6], [10, 5], [16, 5]]) { g.fillStyle = '#d6dde3'; g.beginPath(); g.moveTo(x + 2.4, y); g.lineTo(x - 0.4, y - 1.9); g.lineTo(x - 0.2, y - 0.4); g.lineTo(x - 2, y - 0.7); g.lineTo(x - 2, y + 0.7); g.lineTo(x - 0.2, y + 0.4); g.lineTo(x - 0.4, y + 1.9); g.closePath(); g.fill(); } }
  return NAV_PIC[key] = c;
}
function drawNavy(z) {
  const L = navHere(); if (!L.length) return;
  const t = game.time;
  for (const F of L) {
    if (!navSeen(F)) continue;
    const [sx, sy] = toScreen(F.x, F.y);
    if (F.id === navSel && F.path) { ctx.beginPath(); ctx.moveTo(sx, sy); for (let k = F.k + 1; k < F.path.length; k++) ctx.lineTo(...toScreen(...F.path[k])); ctx.strokeStyle = 'rgba(159,216,255,0.8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]); }
    if (sx < -120 || sy < -120 || sx > cw + 120 || sy > ch + 120) continue;
    const foe = F.s && navFoe(F.s, 0), col = !F.s ? '#9fd8ff' : foe ? '#ff7a6b' : '#d8c48a', silent = navSilent(F);
    if (z >= 1.5 && !silent && !F.path && navClosing(F)) { const r = NAVY.shut * z; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.283); ctx.fillStyle = foe ? 'rgba(255,90,74,0.07)' : 'rgba(120,200,255,0.07)'; ctx.fill(); ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 8; ctx.strokeStyle = foe ? 'rgba(255,90,74,0.7)' : 'rgba(159,216,255,0.7)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; }
    if (F.id === navSel) { ctx.beginPath(); ctx.arc(sx, sy, Math.max(20, z * 1.7), 0, 6.283); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke(); }
    if (z >= 1.5) {
      const T = NAV_TIER[navTier(F.s)].id, all = [...Array(navN(F.car)).fill('carrier'), ...Array(navN(F.war)).fill(T), ...Array(navN(F.sub)).fill('submarine')].slice(0, z >= 5 ? 5 : 1);
      const spots = [[0, 0], [-1, -1.15], [-1, 1.15], [-2.4, -0.1], [0.4, -2]];
      const ca = Math.cos(F.a), sa = Math.sin(F.a), len = u => clamp(z * u, 22, 96);
      for (let k = all.length - 1; k >= 0; k--) {
        const u = all[k] === 'carrier' ? 3.3 : 2.3, w = len(u), g = Math.max(z, 9) * 0.95, bob = Math.sin(t * 1.4 + k * 2 + F.id) * 0.03 * w, x = sx + (spots[k][0] * ca - spots[k][1] * sa) * g, y = sy + (spots[k][0] * sa + spots[k][1] * ca) * g + bob;
        ctx.save(); ctx.translate(x, y); ctx.rotate(F.a);
        if (F.path && !silent) { ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = Math.max(1, w * 0.035); ctx.beginPath(); ctx.moveTo(w * 0.28, -w * 0.05); ctx.quadraticCurveTo(-w * 0.2, -w * 0.12, -w * 0.85, -w * 0.3); ctx.moveTo(w * 0.28, w * 0.05); ctx.quadraticCurveTo(-w * 0.2, w * 0.12, -w * 0.85, w * 0.3); ctx.stroke(); }
        if (silent) ctx.globalAlpha = F.shown > t ? 0.9 : 0.55; else { ctx.fillStyle = 'rgba(0,16,30,0.28)'; ctx.beginPath(); ctx.ellipse(w * 0.02, w * 0.06, w * 0.47, w * 0.13, 0, 0, 6.283); ctx.fill(); }
        ctx.drawImage(navPic(all[k]), -w / 2, -w / 4, w, w / 2);
        ctx.restore();
      }
      if (F.busy && F.foe && t - (F.shotAt || -9) < 1.2) { const [fx, fy] = toScreen(...F.foe); for (let k = 0; k < 3; k++) { const f = (t * 1.6 + k / 3 + F.id * 0.37) % 1, d = Math.hypot(fx - sx, fy - sy), x = lerp(sx, fx, f), y = lerp(sy, fy, f) - Math.sin(f * Math.PI) * d * 0.12; ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x, y, clamp(z * 0.09, 1.2, 3), 0, 6.283); ctx.fill(); if (f < 0.12) { ctx.fillStyle = 'rgba(255,190,90,0.7)'; ctx.beginPath(); ctx.arc(sx + (fx - sx) / d * z * 0.7, sy + (fy - sy) / d * z * 0.7, z * 0.28, 0, 6.283); ctx.fill(); } } }
      if (F.gunAt && t - (F.gunT || -9) < 1) { const [gx, gy] = toScreen(...F.gunAt), f = (t * 1.3 + F.id * 0.2) % 1; ctx.fillStyle = '#ffb38a'; ctx.beginPath(); ctx.arc(lerp(gx, sx, f), lerp(gy, sy, f) - Math.sin(f * Math.PI) * 8, clamp(z * 0.09, 1.2, 3), 0, 6.283); ctx.fill(); }
      if (F.busy) { const f = (t * 0.9 + F.id * 0.3) % 1; ctx.strokeStyle = `rgba(230,245,255,${0.7 * (1 - f)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx + Math.sin(F.id + Math.floor(t * 0.9) * 2.3) * z, sy + Math.cos(F.id * 2 + Math.floor(t * 0.9) * 1.7) * z, z * 0.5 * f + 2, z * 0.25 * f + 1, 0, 0, 6.283); ctx.stroke(); }
    }
    const n = navShips(F), hp = (F.war + F.sub + (F.car || 0)) / n, y2 = sy - Math.max(20, z * (all5(F, z) ? 2.9 : z >= 5 && navShips(F) > 1 ? 2.1 : 1.1));
    const w = pill(sx, y2, `${silent ? '◗' : '⚓'} ${n}`, { size: 11, fg: col, border: col, bold: 800, bg: 'rgba(10,20,30,0.92)' });
    if (hp < 0.97) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(sx - w / 2 + 4, y2 + 12, w - 8, 3); ctx.fillStyle = hp > 0.5 ? '#7bd389' : '#ff9a5a'; ctx.fillRect(sx - w / 2 + 4, y2 + 12, (w - 8) * hp, 3); }
  }
  // the sonar that shuts a strait: soft rings round two warships or more, once either side has submarines
  if (z >= 4 && navHas(0, 'sub')) for (const F of L) { if (F.s || navN(F.war) < 2) continue; const [sx, sy] = toScreen(F.x, F.y), f = (t * 0.35 + F.id * 0.3) % 1; ctx.beginPath(); ctx.arc(sx, sy, NAVY.hear * z * f, 0, 6.283); ctx.strokeStyle = `rgba(190,232,255,${0.35 * (1 - f)})`; ctx.lineWidth = 1.5; ctx.stroke(); }
}
const all5 = (F, z) => z >= 5 && navShips(F) > 2;
// is this fleet closing somebody's port right now?
function navClosing(F) {
  if (F.war < 0.01) return false;
  if (F.s) return navFoe(F.s, 0) && navPorts(0).some(b => { const E = navShutTile(b.i, 0); return E && Math.hypot(b.i % W + 0.5 - F.x, ((b.i / W) | 0) + 0.5 - F.y) <= NAVY.shut; });
  return game.nations.some(n => n.alive && navFoe(0, n.id + 1) && navPorts(n.id + 1).some(b => Math.hypot(b.i % W + 0.5 - F.x, ((b.i / W) | 0) + 0.5 - F.y) <= NAVY.shut && navShutTile(b.i, n.id + 1)));
}
// saved with the home world
const navSave = () => (navFleets().length ? { q: game.fleetSeq || 0, f: navFleets().filter(F => !F.done).map(F => ({ id: F.id, s: F.s, w: F.w, x: +F.x.toFixed(2), y: +F.y.toFixed(2), a: +(F.a || 0).toFixed(2), war: +F.war.toFixed(3), sub: +F.sub.toFixed(3), car: +(F.car || 0).toFixed(3), home: F.home, path: F.path ? F.path.slice(F.k + 1).map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]) : undefined, guard: F.guard || undefined, job: F.job || undefined, st: F.stT != null ? Math.round(F.stT) : undefined, auto: F.auto || undefined, ai: F.ai, pl: F.pl })) } : undefined);
function navLoad(d) { game.fleets = d && d.f ? d.f.map(F => ({ ...F, stT: F.st, path: F.path && F.path.length ? [[F.x, F.y], ...F.path] : null, k: 0 })) : []; game.fleetSeq = d ? d.q : 0; navSel = null; }
