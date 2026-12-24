'use strict';
// Game Trial · js/63-sky.js · 2.0: fighters that hold the sky round every airport, and carriers that take that sky to sea.
// Part 63 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (design "go" on techs.html, 2026-12-24): with Carriers each of your airports keeps 4 fighters by itself. They hold a circle of
// sky 20 tiles wide: bombers are shot down in it and your troops fight 10% better under it. Where two enemy skies meet the planes
// fight it out in seconds and the winner's circle stays. A carrier is an airport that sails, with one order more: Strike.
// The nations have theirs over their biggest town. (Every other number is the AI's.)
// =====================================================================================================
const SKY = { r: 20, planes: 4, build: 20, cost: { iron: 20, oil: 10 }, fight: 0.09, flak: 0.5, troops: 1.1, danger: 0.55, hear: 4, far: 14, carHit: 1, strike: 120, need: 2, speed: 16, ship: 1.5, stop: 0.35 };
const skyOn = s => navTech(s).has('carriers') && navTech(s).has('flight');
// the places a side's fighters fly from on this world: { s, x, y, max, o: who keeps the number of planes }
function skyBases(s) {
  if (!skyOn(s)) return [];
  const k = [WORLD, bldVer, typeVer, landVer].join(); if (skyBases.k !== k) { skyBases.k = k; skyBases.M = new Map(); }
  let L = skyBases.M.get(s);
  if (!L) {
    if (s) { const T = game.buildings.filter(b => b.type === 'settlement' && aiOf[b.i] === s && !underway(b)).sort((a, b) => (b.base || 0) - (a.base || 0))[0]; L = T ? [{ s, x: T.i % W + 0.5, y: ((T.i / W) | 0) + 0.5, max: SKY.planes, o: T }] : []; }
    else L = game.buildings.filter(b => b.type === 'airport' && owner[b.i] && !underway(b)).map(b => ({ s, x: b.i % W + 0.5, y: ((b.i / W) | 0) + 0.5, max: SKY.planes, o: b }));
    skyBases.M.set(s, L);
  }
  const C = navFleets().filter(F => F.w === WORLD && F.s === s && !F.done && F.car > 0.01);
  return C.length ? L.concat(C.map(F => ({ s, x: F.x, y: F.y, max: SKY.planes * navN(F.car), o: F, ship: true }))) : L;
}
const skyHolds = B => (B.o.pl || 0) >= 1;
let skyAll = [];                                    // every base that holds its sky now, refreshed each step
const skySides = () => [0, ...game.nations.filter(n => n.alive && !n.human && n.R && n.R.has('carriers')).map(n => n.id + 1)];
// is (x, y) under the fighters of side s? of an enemy of side s?
const skyOver = (x, y, s) => skyAll.some(B => B.s === s && B.w === WORLD && skyHolds(B) && Math.hypot(B.x - x, B.y - y) <= SKY.r);
const skyFoe = (x, y, s) => skyAll.some(B => B.w === WORLD && navFoe(B.s, s) && skyHolds(B) && Math.hypot(B.x - x, B.y - y) <= SKY.r);
const skyTroops = (x, y, s) => (skyAll.length && skyOver(x, y, s) && !skyFoe(x, y, s) ? SKY.troops : 1);
const skyHears = (F, s) => skyAll.some(B => B.s === s && B.w === WORLD && skyHolds(B) && Math.hypot(B.x - F.x, B.y - F.y) <= SKY.hear);

const skyT = {};
function skyStep(dt) {
  skyStrikes(dt);
  const T = skyT[WORLD] = (skyT[WORLD] || 0) + dt;
  if (T < 0.5) return;
  skyT[WORLD] = 0;
  const L = []; for (const s of skySides()) for (const B of skyBases(s)) { B.w = WORLD; L.push(B); }
  skyAll = skyAll.filter(B => B.w !== WORLD).concat(L);
  if (!L.length) return;
  for (const B of L) B.d = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {   // two enemy skies that touch: the planes meet between them
    const A = L[i], B = L[j]; if (A.s === B.s || !skyHolds(A) || !skyHolds(B) || !navFoe(A.s, B.s) || Math.hypot(A.x - B.x, A.y - B.y) > SKY.r * 2) continue;
    const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    A.d += SKY.fight * T * B.o.pl * (1 + SKY.flak * skyFlak(mx, my, B.s)); B.d += SKY.fight * T * A.o.pl * (1 + SKY.flak * skyFlak(mx, my, A.s));
    A.o.dog = B.o.dog = { x: mx, y: my, t: game.time };
  }
  for (const B of L) {
    const o = B.o;
    if (B.d) { const was = o.pl; o.pl = Math.max(0, o.pl - B.d); if (o.pl < 1 && was >= 1) { o.pl = 0; o.plT = -SKY.build * 2; if (!B.s) { floatText(B.x, B.y - 1, 'Sky lost', '#ff8a7a'); if (game.time - (skyStep.said ?? -999) > 240) { skyStep.said = game.time; notify('✈ The sky is lost here', `${B.ship ? 'Your carrier' : 'Your airport'} has no fighters left. New ones are built by themselves once the enemy's planes are gone from above it. Air defenses help your planes win.`, [navShow(B.x, B.y)]); } } else if (skyFoe(B.x, B.y, B.s)) floatText(B.x, B.y - 1, 'You hold the sky', '#9fd8ff'); } continue; }
    if ((o.pl || 0) >= B.max || skyFoe(B.x, B.y, B.s)) continue;
    o.plT = (o.plT || 0) + T; if (o.plT < SKY.build) continue;
    if (!B.s) { const C = B.ship ? nearestDomain(B.x, B.y) : countryAt(o.i); if (!C || missingFor(SKY.cost, C)) { o.plT = SKY.build; continue; } for (const r in SKY.cost) C.res[r] -= SKY.cost[r]; }
    else { const n = game.nations[B.s - 1]; if ((n.iron || 0) < 60) { o.plT = SKY.build; continue; } n.iron -= SKY.cost.iron; }
    o.plT = 0; o.pl = Math.min(B.max, Math.floor(o.pl || 0) + 1);
  }
}
// air defenses of side s round a spot
const skyFlak = (x, y, s) => game.buildings.reduce((a, b) => a + (b.type === 'airdef' && !underway(b) && !isRuin(b) && (s ? aiOf[b.i] === s : !!owner[b.i]) && Math.hypot(b.i % W + 0.5 - x, ((b.i / W) | 0) + 0.5 - y) <= CFG.airDefense.range ? 1 : 0), 0);

// ---------- a carrier's planes against ships, and Strike ----------
// (called by navFight for every fleet with a carrier) warships within reach of its planes, beyond their own guns
function skyShips(A, L, T, hit) {
  if (!(A.car > 0.01) || (A.pl || 0) < 1) return;
  const f = L.filter(B => !B.done && B.war > 0.01 && navFoe(A.s, B.s) && Math.hypot(A.x - B.x, A.y - B.y) <= SKY.far && !skyFoe(B.x, B.y, A.s)).sort((p, q) => Math.hypot(A.x - p.x, A.y - p.y) - Math.hypot(A.x - q.x, A.y - q.y))[0];
  if (!f) return;
  hit(f, 'war', NAVY.hit * T * 3 * SKY.carHit * (A.pl / SKY.planes) * navPow(A.s) / navPow(f.s)); A.airAt = game.time; A.air = [f.x, f.y]; f.busy = true;
}
const skyReady = F => Math.max(0, SKY.strike - (game.time - (F.stT ?? -1e9)));
function skyStrike(id, x, y) {                     // an order (MP_ORDERS): the planes of this carrier hit a spot once and come home
  const F = navFleets().find(q => q.id === id && !q.done && !q.s);
  if (!F || F.w !== WORLD || !(F.car > 0.01)) return false;
  const left = skyReady(F);
  if (left > 0) { toast(`The planes are being made ready: ${Math.ceil(left)} seconds more.`); return false; }
  if ((F.pl || 0) < SKY.need) { toast('The carrier has too few planes. It builds new ones by itself, with iron and oil from your nearest territory.'); return false; }
  if (Math.hypot(x - F.x, y - F.y) > SKY.r) { toast(`Too far: its planes reach ${SKY.r} tiles, the circle round it.`); return false; }
  const i = idx(Math.floor(x), Math.floor(y)); if (owner[i]) { toast('That is your own land.'); return false; }
  const n = nationAt(i); if (n && n.human) return false;
  if (n && !n.hostile) { toast(`You are not at war with ${n.short}.`); return false; }
  skyLaunch(F, x, y); toast('The planes are in the air.');
  return true;
}
function skyLaunch(F, x, y) { F.stT = game.time; (game.strikes || (game.strikes = [])).push({ f: F.id, s: F.s, w: WORLD, x0: F.x, y0: F.y, x1: x, y1: y, d: 0, len: Math.max(1, Math.hypot(x - F.x, y - F.y)), n: Math.min(4, Math.floor(F.pl)) }); }
function skyStrikes(dt) {
  if (!game.strikes || !game.strikes.length) return;
  for (const S of game.strikes) {
    if (S.w !== WORLD || S.done) continue;
    S.d += SKY.speed * dt;
    if (!S.back && S.d >= S.len) {
      S.back = true; S.d = 0;
      const F = navFleets().find(q => q.id === S.f), guns = game.buildings.filter(b => b.type === 'airdef' && !underway(b) && !isRuin(b) && navFoe(S.s, aiOf[b.i] || 0) && (aiOf[b.i] || owner[b.i]) && Math.hypot(b.i % W + 0.5 - S.x1, ((b.i / W) | 0) + 0.5 - S.y1) <= CFG.airDefense.range).length;
      let lost = 0; for (let k = 0; k < guns && lost < S.n; k++) if (Math.random() < SKY.stop) lost++;
      if (lost) { S.n -= lost; if (F) F.pl = Math.max(0, (F.pl || 0) - lost); floatText(S.x1, S.y1 - 1, `${lost} plane${lost > 1 ? 's' : ''} shot down`, S.s ? '#9fd8ff' : '#ff8a7a'); }
      if (S.n > 0) {
        const E = navHere().find(q => navFoe(q.s, S.s) && navSeen(q, S.s) && Math.hypot(q.x - S.x1, q.y - S.y1) < 3);
        if (E) { navHurt(E, E.car > 0.01 ? 'car' : E.war > 0.01 ? 'war' : 'sub', SKY.ship * S.n / 4 * navPow(S.s) / navPow(E.s)); game.blasts.push({ x: E.x, y: E.y, t: 0, R: 1.6, life: 1.2, big: false, seed: (S.x1 * 13 + S.y1 * 7) | 0 }); }
        else for (let k = 0; k < S.n; k++) explode(S.x1 + (k ? Math.cos(k * 2.1) * 0.9 : 0), S.y1 + (k ? Math.sin(k * 2.1) * 0.9 : 0), { w: 'shell', nuke: false, ai: S.s ? S.s - 1 : -1, at: game.time });   // a bomb from each plane
      }
      if (F) { S.len = Math.max(1, Math.hypot(F.x - S.x1, F.y - S.y1)); S.x0 = S.x1; S.y0 = S.y1; }
      if (S.n <= 0) S.done = true;
    } else if (S.back) { const F = navFleets().find(q => q.id === S.f); if (F) { S.x1 = F.x; S.y1 = F.y; S.len = Math.max(0.5, Math.hypot(F.x - S.x0, F.y - S.y0)); } if (S.d >= S.len) S.done = true; }
  }
  if (game.strikes.some(S => S.done)) game.strikes = game.strikes.filter(S => !S.done);
}

// ---------- the airport's card ----------
function skyCard(b, lines) {
  if (b.type !== 'airport' || underway(b) || !skyOn(0)) return;
  const n = Math.floor(b.pl || 0), foe = skyFoe(b.i % W + 0.5, ((b.i / W) | 0) + 0.5, 0);
  lines.push(foe ? '<span class="r">An enemy holds the sky here. New fighters wait until it is gone.</span>' : `<b>${n} of ${SKY.planes} fighters</b>${n < SKY.planes ? ` · the next one costs ${costText(SKY.cost)} and is built by itself` : ` hold the sky ${SKY.r} tiles round: enemy bombers are shot down and your troops fight ${Math.round((SKY.troops - 1) * 100)}% better under it`}`);
}

// ---------- on the map ----------
let skyPic = null;
function skyPlane() {
  if (skyPic) return skyPic;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.scale(2.6, 2.6); g.lineJoin = 'round';
  const P = (col, L) => { g.beginPath(); L.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); };
  P('#1c242c', [[11.4, 0], [4, 2.2], [-2.6, 9.6], [-5.4, 9.6], [-3.4, 2.6], [-8, 5.4], [-10, 5.4], [-8.6, 0], [-10, -5.4], [-8, -5.4], [-3.4, -2.6], [-5.4, -9.6], [-2.6, -9.6], [4, -2.2]]);
  P('#aebac5', [[10, 0], [3.6, 1.5], [-3, 8.6], [-4.4, 8.6], [-2.6, 1.9], [-8.2, 4.4], [-7.6, 0], [-8.2, -4.4], [-2.6, -1.9], [-4.4, -8.6], [-3, -8.6], [3.6, -1.5]]);
  P('#7d8a96', [[10, 0], [3, 0.7], [-7.6, 0.8], [-7.6, -0.8], [3, -0.7]]); P('#2f6f9f', [[6.6, 0], [4, 0.9], [2, 0], [4, -0.9]]);
  return skyPic = c;
}
function skyFly(x, y, a, z, s = 1) { const w = clamp(z * 0.95, 12, 34) * s; ctx.save(); ctx.translate(x + w * 0.35, y + w * 0.55); ctx.rotate(a); ctx.globalAlpha = 0.22; ctx.drawImage(spriteShadow(skyPlane()), -w / 2, -w / 2, w, w); ctx.restore(); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(skyPlane(), -w / 2, -w / 2, w, w); ctx.restore(); }
function drawSky(z) {
  const t = game.time;
  for (const B of skyAll) {
    if (B.w !== WORLD || !skyHolds(B) || (B.s && !navFoe(B.s, 0))) continue;
    const [sx, sy] = toScreen(B.x, B.y), r = SKY.r * z;
    if (sx < -r || sy < -r || sx > cw + r || sy > ch + r) continue;
    if (z >= 1.5) { ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.283); ctx.fillStyle = B.s ? 'rgba(255,110,90,0.05)' : 'rgba(150,215,255,0.06)'; ctx.fill(); ctx.strokeStyle = B.s ? 'rgba(255,120,100,0.45)' : 'rgba(190,230,255,0.45)'; ctx.lineWidth = 1.3; ctx.stroke(); }
    if (z < 3) continue;
    const n = Math.min(4, Math.floor(B.o.pl)), R = B.ship ? 2.6 : 3.4, fight = B.o.dog && t - B.o.dog.t < 1.5;
    for (let k = 0; k < (fight ? n : Math.min(2, n)); k++) {   // two on patrol; all of them up in a fight
      if (fight) { const [mx, my] = toScreen(B.o.dog.x, B.o.dog.y), a = t * 2.2 + k * 1.7 + (B.s ? 3.1 : 0), q = z * (1.4 + 0.7 * Math.sin(t * 1.3 + k * 2)); skyFly(mx + Math.cos(a) * q, my + Math.sin(a * 1.3) * q, a + 1.7, z); }
      else { const a = t * 0.55 + k * Math.PI + (B.x % 6); skyFly(sx + Math.cos(a) * R * z, sy + Math.sin(a) * R * z * 0.8, Math.atan2(Math.cos(a) * 0.8, -Math.sin(a)), z); }
    }
    if (fight && k2(t)) { const [mx, my] = toScreen(B.o.dog.x, B.o.dog.y); ctx.fillStyle = 'rgba(255,200,110,0.85)'; ctx.beginPath(); ctx.arc(mx + Math.sin(t * 17) * z * 1.6, my + Math.cos(t * 13) * z * 1.3, clamp(z * 0.16, 1.5, 5), 0, 6.283); ctx.fill(); }
  }
  for (const F of navHere()) if (F.airAt && t - F.airAt < 1.2 && F.air && z >= 3 && navSeen(F)) { const [ax, ay] = toScreen(F.x, F.y), [bx, by] = toScreen(...F.air); for (let k = 0; k < 2; k++) { const f = (t * 0.35 + k / 2) % 1, u = f < 0.5 ? f * 2 : 2 - f * 2; skyFly(lerp(ax, bx, u), lerp(ay, by, u) + (f < 0.5 ? -1 : 1) * z * 0.5, Math.atan2(by - ay, bx - ax) + (f < 0.5 ? 0 : Math.PI), z); } }
  for (const S of game.strikes || []) {
    if (S.w !== WORLD) continue;
    const u = clamp(S.d / S.len, 0, 1), [x, y] = toScreen(lerp(S.x0, S.x1, u), lerp(S.y0, S.y1, u)), a = Math.atan2(S.y1 - S.y0, S.x1 - S.x0), g = Math.max(10, z);
    for (let k = 0; k < S.n; k++) { const p = -Math.ceil(k / 2) * 0.9, q = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.8; skyFly(x + (p * Math.cos(a) - q * Math.sin(a)) * g, y + (p * Math.sin(a) + q * Math.cos(a)) * g, a, z, 1.1); }
  }
  if (navStrike != null) { const F = navFleets().find(q => q.id === navStrike); if (F) { const [sx, sy] = toScreen(F.x, F.y); ctx.beginPath(); ctx.arc(sx, sy, SKY.r * z, 0, 6.283); ctx.setLineDash([8, 6]); ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); } }
}
const k2 = t => Math.sin(t * 23) > 0.2;
let navStrike = null;                              // the carrier whose target is being picked
