'use strict';
// Game Trial · js/64-visitors.js · 2.0: comets and asteroids that really fly by, the Space Telescope, docking stations, comet tugs, pulsar navigation.
// Part 64 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (design "go" on techs.html, 2026-12-24; the rules of how often: "Comets and asteroids" there). Once a minute the sky asks
// whether something new comes; the answer follows from the map's own number, so everybody in one game sees the same sky. The rocks
// that cross miss. Meteor strikes come exactly as often as before (js/29 decides), only now the rock is a real one, 5 minutes on
// its way across the solar map before it hits. (Every number is the AI's.)
// VIS: { L: things in the sky, last: the last minute asked, scope: the Space Telescope went up, tugs: built, out: tugs under way,
//        park: asteroids being mined, seq }
// =====================================================================================================
const VISIT = {
  rock: 1 / 8, max: 3, cross: 300, comet: 1 / 30, cometFrom: 20, cometT: 480, great: 0.1, greatPeace: 300, big: 30,   // minutes and seconds
  scope: { iron: 60, silicon: 20, chips: 20 }, dock: { iron: 300, chips: 40 }, dockMW: 10, dockFuel: 0.25,
  tug: { iron: 80, chips: 20 }, trip: { uranium: 20 }, fly: 90, maxTugs: 4,
  lake: 4.2, water: 5000, green: 0.05, near: 9, mine: 600, yield: [2000, 3500, 6000], anger: 25,
  pulsar: 1.25, push: 20,
};
const vis = () => game.vis || (game.vis = { L: [], last: -1, scope: null, tugs: 0, out: [], park: [], seq: 0 });
const visOn = k => game.research.done.has(k);
const visScope = () => !!(game.vis && game.vis.scope != null);          // the Space Telescope is up
const dockOf = w => game.orbitals.find(st => st.nation == null && !st.dead && st.dock && stW(st) === w);
const anyDock = () => game.orbitals.find(st => st.nation == null && !st.dead && st.dock);
const dockFuel = w => (dockOf(w) ? VISIT.dockFuel : 1) * starFuel(w);
const pulsarK = () => (visOn('pulsar') ? VISIT.pulsar : 1);
const dockMW = c => (game.orbitals.some(st => st.dock && st.nation == null && stW(st) === WORLD && st.home === c.id) ? VISIT.dockMW : 0);

// ---------- what comes, and where it is ----------
const visRnd = (m, k) => hash2(SEED % 99991, m * 7 + 3, 300 + k);
function visStep(dt) {
  const V = vis(), t = game.time, m = Math.floor(t / 60);
  if (V.last < 0) V.last = m;                                          // a game from before: from now on
  while (V.last < m) { V.last++; if (!LAB) visAsk(V.last); }
  for (const v of V.L) {
    if (v.done) continue;
    if (v.w != null && !v.dis && !v.tug && t >= v.t0 + v.T - v.lead) visAim(v);
    if (v.w != null && !v.warned && visScope()) visTell(v);
    if (t >= v.t0 + v.T && !v.tug) { v.done = true; if (v.k === 'comet') evLog('☄', v.great ? 'The great comet has gone back into the dark' : 'The comet has gone back into the dark'); }
  }
  visTugs(dt); visMine(dt);
  if (V.L.some(v => v.done)) V.L = V.L.filter(v => !v.done);
}
function visAsk(m) {
  const V = vis();
  if (V.L.filter(v => v.k === 'rock' && v.w == null).length < VISIT.max && visRnd(m, 1) < VISIT.rock) {
    let s = visRnd(m, 2); s = s < 0.7 ? 0 : s < 0.95 ? 1 : 2; if (s === 2 && m < VISIT.big) s = 1;
    visAdd({ k: 'rock', s, T: VISIT.cross, a: visRnd(m, 3) * 6.283, b: 1.9 + visRnd(m, 4) * 2.4, r: ['iron', 'iron', 'cobalt', 'gold'][Math.floor(visRnd(m, 5) * 4)], spin: visRnd(m, 6) });
  }
  if (m >= VISIT.cometFrom && !V.L.some(v => v.k === 'comet') && visRnd(m, 7) < VISIT.comet) visComet(visRnd(m, 8) < VISIT.great, visRnd(m, 9) * 6.283);
}
function visAdd(v) { const V = vis(); v.id = ++V.seq; v.t0 = game.time; V.L.push(v); return v; }
function visComet(great, a = Math.random() * 6.283) {
  const v = visAdd({ k: 'comet', T: VISIT.cometT, a, great: great || undefined, s: great ? 2 : 1 });
  CL.comet = Math.max(CL.comet || 0, game.time + v.T);                 // research +10% while it is there, as before
  if (great) { vis().peace = game.time + VISIT.greatPeace; notify('☄ The great comet', 'It is so bright that you can see it by day. Kings everywhere take it for a sign: for five minutes no nation starts a war, and research is 10% faster while it is here.', [visShow(v)]); }
  else notify('☄ A comet is coming', `A comet swings round the Sun: it will be in our sky for ${VISIT.cometT / 60} minutes. Research is 10% faster while it is here.`, [visShow(v)]);
  evLog('☄', great ? 'The great comet crossed the sky, bright enough to see by day' : 'A comet with a long white tail crossed the sky');
  return v;
}
const visPeace = () => !!(game.vis && game.vis.peace > game.time);
// a rock on its way to a world (js/29 asks, exactly as often as meteors fell before): the strike itself is js/29's
function visRock(w) {
  const p = onWorld(w, () => climSpot(w, i => isLand(i) && biome[i] !== POLAR, 30)); if (!p) return null;
  const R = 2.5 + Math.random() * 3.5, L = scopeWarn(), seen = Math.random() < 0.15 + 0.17 * L;
  return visAdd({ k: 'rock', s: R > 4.6 ? 2 : R > 3.2 ? 1 : 0, T: VISIT.cross, a: Math.random() * 6.283, w, x: p.x, y: p.y, R, lead: seen ? 20 + Math.random() * 40 + 20 * L : 4, seen, shower: w === 1 && Math.random() < 0.4 ? 3 + ((Math.random() * 3) | 0) : 0, r: 'iron', spin: Math.random() });
}
function visAim(v) { v.dis = true; disStart('meteor', v.w, { x: v.x, y: v.y, R: v.R, lead: Math.max(0.5, v.t0 + v.T - game.time), seen: v.seen && !v.warned, shower: v.shower, vis: v.id }); }
function visTell(v) {
  v.warned = true; const left = v.t0 + v.T - game.time; if (left < 25) return;
  const wn = WORLDS[v.w].name, btns = [visShow(v)];
  btns.push({ label: 'Push it aside', cls: 'go', act: () => visPush(v.id) });
  notify(`☄ An asteroid is on course for ${wn}`, `The Space Telescope has found a ${['small', 'large', 'very large'][v.s]} rock. It strikes near ${onWorld(v.w, () => placeName(v.w, v.x, v.y))} in ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}. One reusable rocket standing on a pad can push it aside.`, btns);
}
function visPush(id) {                                                 // an order (MP_ORDERS)
  const v = vis().L.find(q => q.id === id && !q.done && q.w != null); if (!v) { toast('It has already passed.'); return false; }
  if (v.t0 + v.T - game.time < VISIT.push) { toast('Too late: it is almost here.'); return false; }
  const sh = game.shuttles.filter(q => !q.dead && q.state === 'docked' && q.fuel >= CFG.shuttle.tank * 0.25 && boxSum(q.cargo || {}) < 1).sort((a, b) => (a.mission != null) - (b.mission != null))[0], T = !sh && vis().tugs > vis().out.length;
  if (!sh && !T) { toast('It takes a reusable rocket with fuel on a launch pad, or a free comet tug.'); return false; }
  if (sh) sh.fuel = Math.max(0, sh.fuel - CFG.shuttle.tank * 0.25);
  const D = CL.dis.find(d => d.vis === v.id); if (D) D.st = 'done';
  v.from = visAt(v); v.w = null; v.pushed = game.time; v.b = 2.6; v.dis = false; v.T += 60;   // (from where it is now, not from a passing rock's path)
  toast(sh ? 'A rocket is on its way: the rock will miss.' : 'Your tug nudges it: the rock will miss.'); evLog('☄', 'An asteroid was pushed aside before it could strike'); return true;
}
// where it is now, in the sky round your home world
const visWorldAt = w => (w === 0 ? [DISK.cx, DISK.cy] : LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].pos() : [DISK.cx, DISK.cy]);
function visAt(v, lead = 0) {
  const u = clamp((game.time + lead - v.t0) / v.T, 0, 1.001), S = sunPos(), D = SUN.dist * 1.75;
  if (v.tow) { const [x, y] = visDockAt(v.tow); const f = clamp((game.time + lead - v.towT) / VISIT.fly, 0, 1), e = f * f * (3 - 2 * f); return [lerp(v.fx, x, e), lerp(v.fy, y, e)]; }
  if (v.from) { const f = clamp((game.time + lead - v.pushed) / 120, 0, 1.5), d = Math.atan2(v.from[1] - DISK.cy, v.from[0] - DISK.cx) + 1.5; return [v.from[0] + Math.cos(d) * D * f, v.from[1] + Math.sin(d) * D * f]; }
  if (v.k === 'comet') { const th = lerp(-2.45, 2.45, u), q = SUN.dist * 0.36, r = 2 * q / (1 + Math.cos(th)), a = v.a + th; return [S[0] + Math.cos(a) * r, S[1] + Math.sin(a) * r]; }
  const P0 = [DISK.cx + Math.cos(v.a) * D, DISK.cy + Math.sin(v.a) * D];
  if (v.w != null) { const T = visWorldAt(v.w); return [lerp(P0[0], T[0], u), lerp(P0[1], T[1], u)]; }
  const P1 = [DISK.cx + Math.cos(v.a + v.b) * D, DISK.cy + Math.sin(v.a + v.b) * D], k = Math.sin(u * Math.PI) * D * 0.12;
  return [lerp(P0[0], P1[0], u) + Math.cos(v.a + v.b / 2) * k, lerp(P0[1], P1[1], u) + Math.sin(v.a + v.b / 2) * k];
}
const visDockAt = n => { const st = game.orbitals.find(q => q.n === n); if (!st) return [DISK.cx, DISK.cy - DISK.R * 1.3]; const [wx, wy] = visWorldAt(stW(st)); return [wx + st.x - DISK.cx, wy + st.y - DISK.cy]; };

// ---------- the Space Telescope ----------
function visLaunch(pad) {                                              // an order: a one-way rocket takes it up
  const b = buildingAt(pad), C = b && countryAt(pad);
  if (!b || b.type !== 'pad' || !owner[pad] || !C || !visOn('spacescope')) return false;
  if (visScope()) { toast('Your Space Telescope is already up there.'); return false; }
  if (rocketState(b) !== 'ready') { toast('It needs a fuelled one-way rocket on this pad.'); return false; }
  const miss = missingFor(VISIT.scope, C); if (miss) { toast(helpStock(WORLD, C, VISIT.scope, 'The Space Telescope')); return false; }
  for (const r in VISIT.scope) C.res[r] -= VISIT.scope[r];
  b.rocket = null; vis().scope = Math.round(game.time);
  floatText(pad % W + 0.5, ((pad / W) | 0) - 1.5, 'Lift-off!', '#f2c14e'); evLog('🔭', 'The Space Telescope opened its eye above the air', pad % W, (pad / W) | 0);
  notify('🔭 The Space Telescope is up', 'Zoom out to the solar system: everything that moves now shows with a line to where it is going. Rocks on course for one of your worlds are found five minutes ahead.');
  return true;
}
// ---------- docking stations and tugs ----------
function dockBuild(n) {                                                // an order
  const st = game.orbitals.find(q => q.n === n && q.nation == null && !q.dead); if (!st || st.dock || !visOn('docking')) return false;
  const C = onWorld(stW(st), () => liveCountry(st.home) || activeCountry()), miss = C && missingFor(VISIT.dock, C);
  if (!C || miss) { toast(C ? helpStock(stW(st), C, VISIT.dock, 'The docking station') : 'It needs a territory of yours below it.'); return false; }
  for (const r in VISIT.dock) C.res[r] -= VISIT.dock[r];
  st.home = C.id; st.dock = Math.round(game.time); game.bldDirty = true;
  toast(`Station ${n} is now a docking station: rockets that leave ${WORLDS[stW(st)].name} use a quarter of the fuel.`); evLog('🛰', `Station ${n} became a harbour in orbit`);
  return true;
}
function tugBuild(n) {                                                 // an order
  const st = game.orbitals.find(q => q.n === n && q.dock); if (!st || !visOn('comet')) return false;
  if (vis().tugs >= VISIT.maxTugs) { toast(`${VISIT.maxTugs} tugs are enough for this sky.`); return false; }
  const C = onWorld(stW(st), () => liveCountry(st.home)), miss = C && missingFor(VISIT.tug, C); if (!C || miss) { toast(C ? helpStock(stW(st), C, VISIT.tug, 'The tug') : 'Its territory is gone.'); return false; }
  for (const r in VISIT.tug) C.res[r] -= VISIT.tug[r];
  vis().tugs++; toast('A comet tug is ready. When a comet or an asteroid crosses the solar system, tap it and choose Catch it.'); return true;
}
// a button that buys something: a picture, the name, and the price with its pictures (as on the port's and the garage's card)
const buyBtn = (name, ic, cost, C, act, more = {}) => ({ label: `${name} · ${costText(cost)}`, html: `<span class="buy-plus">${ic}</span><span class="buy-t"><b>${name}</b><span class="buy-c">costs ${costHtml(cost, C)}</span></span>`, cls: 'buy', act, ...more });
const stationC = st => onWorld(stW(st), () => liveCountry(st.home) || activeCountry());
// 2.0.4 (owner: the dock and the war fleet get a window of their own, "it should open up when multiple of those technologies open up"):
// with one of the three known, its lines and button are on the station's card; from the second on there is one button, "Dock and fleet"
const dockMany = () => ['docking', 'comet', 'orbitalwar'].filter(visOn).length > 1;
const dockTugs = () => { const V = vis(); return `${V.tugs}${V.out.length ? `, ${V.out.length} under way` : ''}${V.park.length ? ` · ${V.park.length} asteroid${V.park.length > 1 ? 's' : ''} being mined beside it` : ''}`; };
function dockCard(st, lines, btns) {
  if (st.nation != null) return;
  if (!st.dock) { if (visOn('docking')) btns.push(buyBtn('Make it a docking station', '🛰', VISIT.dock, stationC(st), () => { dockBuild(st.n); showStationCard(st); if (st.dock && dockMany()) dockWindow(st.n); })); return; }
  lines.push(`<b>A docking station.</b> Rockets that leave ${WORLDS[stW(st)].name} use a quarter of the fuel. It draws ${VISIT.dockMW} MW from below.`);
  if (!dockMany()) return;
  const F = visOn('orbitalwar') && orbAt(stW(st), 0)[0], A = [visOn('comet') && vis().tugs ? orbCount(vis().tugs, 'comet tug') : '', F ? orbShips(F) : ''].filter(Boolean); if (A.length) lines.push(A.join(' · '));
  btns.push({ label: 'Dock and fleet…', cls: 'go', act: () => dockWindow(st.n) });
}
function dockWindow(n) {
  const st = game.orbitals.find(q => q.n === n && q.dock && q.nation == null && !q.dead); if (!st) return; const rows = [], again = f => () => { f(); dockWindow(n); }, w = stW(st);
  if (visOn('comet')) rows.push({ ic: '☄', name: 'Comet tugs', dt: `You have ${dockTugs()}. They catch comets and asteroids: tap one on the solar map.<br><b>Costs ${costText(VISIT.tug)}</b>`, btns: [{ label: 'Build', cls: 'go', off: vis().tugs >= VISIT.maxTugs, act: again(() => tugBuild(n)) }] });
  if (visOn('orbitalwar')) orbRows(st, w, rows, again);
  sheetModal('Dock and fleet', `Station ${n}, over ${WORLDS[w].name}.`, rows);
}
// send a tug after something: dest for a comet is { w, x, y }
function tugSend(id, dest) {                                           // an order
  const V = vis(), v = V.L.find(q => q.id === id && !q.done), st = anyDock();
  if (!v || v.tug || v.tow) return false;
  if (!st) { toast('A comet tug flies from a docking station.'); return false; }
  if (V.tugs <= V.out.length) { toast(V.tugs ? 'All your tugs are under way.' : 'Build a comet tug first: tap your docking station.'); return false; }
  if (v.t0 + v.T - game.time < VISIT.fly + 10) { toast('Too late: it will be gone before the tug gets there.'); return false; }
  const C = onWorld(stW(st), () => liveCountry(st.home)), miss = C && missingFor(VISIT.trip, C); if (!C || miss) { toast(C ? helpStock(stW(st), C, VISIT.trip, 'The tug\'s flight') : 'Its territory is gone.'); return false; }
  if (v.k === 'comet' && !dest) return false;
  for (const r in VISIT.trip) C.res[r] -= VISIT.trip[r];
  v.tug = V.out.length + 1; V.out.push({ v: id, st: st.n, t0: game.time, dest: dest || null, ph: 0 });
  toast(`Your tug is on its way to the ${v.k === 'comet' ? 'comet' : 'asteroid'}.`); return true;
}
function visTugs() {
  const V = vis(), t = game.time;
  for (const U of V.out) {
    const v = V.L.find(q => q.id === U.v); if (!v) { U.done = true; continue; }
    if (U.ph === 0 && t - U.t0 >= VISIT.fly) {                          // caught
      U.ph = 1; U.t1 = t; if (v.dis) { const D = CL.dis.find(d => d.vis === v.id); if (D) D.st = 'done'; v.w = null; }
      const p = visAt(v); v.fx = p[0]; v.fy = p[1]; v.towT = t; v.tow = U.st; v.T = t - v.t0 + VISIT.fly + 5; v.w = null;
    } else if (U.ph === 1 && t - U.t1 >= VISIT.fly) {
      U.done = true; v.done = true;
      if (v.k === 'comet') cometFall(U.dest.w, U.dest.x, U.dest.y, v.great);
      else { V.park.push({ r: v.r, left: VISIT.yield[v.s], all: VISIT.yield[v.s], st: U.st, spin: v.spin, s: v.s }); notify('⛏ An asteroid is home', `It lies beside your docking station: ${fmtNum(VISIT.yield[v.s])} ${v.r}, mined over the next ${VISIT.mine / 60} minutes.`); evLog('⛏', `A tug brought home an asteroid full of ${v.r}`); }
    }
  }
  if (V.out.some(U => U.done)) V.out = V.out.filter(U => !U.done);
}
function visMine(dt) {
  const V = vis();
  for (const P of V.park) {
    const st = game.orbitals.find(q => q.n === P.st); if (!st) { P.left = 0; continue; }
    const k = Math.min(P.left, P.all / VISIT.mine * dt); P.left -= k; P.acc = (P.acc || 0) + k;
    if (P.acc >= 40 || P.left <= 0) { const n = P.acc; P.acc = 0; onWorld(stW(st), () => { const C = liveCountry(st.home) || activeCountry(); if (C) storeIn(C, { [P.r]: n }); }); }
  }
  if (V.park.some(P => P.left <= 0)) V.park = V.park.filter(P => P.left > 0);
}
// the comet comes down: a round lake, water, a greener world
function cometFall(w, x, y, great) {
  onWorld(w, () => {
    const R = VISIT.lake * (great ? 1.5 : 1), foe = nationAt(idx(Math.floor(x), Math.floor(y)));
    let wrecked = 0; for (const { b, d } of climNear(x, y, R + 0.6, true)) if (d <= R + 0.6) { climWreck(b); wrecked++; }
    for (let dy = -Math.ceil(R); dy <= R; dy++) for (let dx = -Math.ceil(R); dx <= R; dx++) {
      const u = Math.floor(x) + dx, v = Math.floor(y) + dy; if (!inb(u, v) || Math.hypot(dx, dy) > R + (hash2(u, v, 5) - 0.5) * 0.9) continue;
      const i = idx(u, v); if (!isLand(i) || building[i]) continue;
      if (owner[i]) { const C = countryAt(i); owner[i] = 0; game.ownedCount--; if (C) game.netDirty = true; } if (aiOf[i]) { const n = game.nations[aiOf[i] - 1]; n.tiles--; n.sx -= u; n.sy -= v; aiOf[i] = 0; }
      biome[i] = OCEAN; climLand(w, i, OCEAN); repaintTile(i); paintTerr(i);
    }
    COAST = null; game.landDirty = game.bldDirty = true; if (wrecked) recomputeBuildings();
    const L = game.countries.filter(c => c.alive && c.tiles).sort((a, b) => Math.hypot(a.lx - x, a.ly - y) - Math.hypot(b.lx - x, b.ly - y))[0];
    if (w && L) L.res.water = (L.res.water || 0) + VISIT.water * (great ? 2 : 1);
    const P = terraOf(); let green = 0;
    if (w && !P.done && P.start) { const S = []; for (let i = 0; i < N; i++) if (biome[i] === DESERT) { const d = Math.hypot(i % W - x, ((i / W) | 0) - y); if (d < 150) S.push([d, i]); } S.sort((a, b) => a[0] - b[0]); for (const [, i] of S.slice(0, Math.round(P.start * VISIT.green))) { biome[i] = GRASS; repaintTile(i); greened(i); green++; } }   // (green land is saved by greenRuns, js/16)
    game.blasts.push({ x, y, t: 0, R: R * 1.6, life: 2.6, big: true, nuke: false, seed: (x * 31 + y * 17) | 0 });
    CL.cometAt = { w, x, y, t: game.time };
    if (foe && !foe.human) { provoke(foe); for (const n of game.nations) if (n.alive) addOp('P', n.id, -VISIT.anger); notify('☄ You dropped a comet on a nation', `${foe.full} is at war with you, and every other nation has seen what you did.`); }
    else notify('☄ The comet has fallen', `A round lake lies near ${placeName(w, x, y)}${w ? `: ${fmtNum(VISIT.water * (great ? 2 : 1))} water for ${L ? L.short : 'you'}${green ? ', and the land round it turns green' : ''}` : ''}.${wrecked ? ` ${wrecked} buildings were lost.` : ''}`, [{ label: 'Show me', act: () => { if (WORLD !== w) viewWorld(w); cam.anim = null; cam.x = x; cam.y = y; cam.zoom = 9; } }]);
    evLog('☄', 'A comet was brought down, and where it fell there is a lake', x, y, w);
  });
}

// ---------- tapping them ----------
const visShow = v => ({ label: 'Show me', act: () => visFocus(v) });
function visFocus(v) { if (v.done || !vis().L.includes(v)) return toast('It has already gone.'); if (WORLD) viewWorld(0); if (scopeLevel() < 1) return toast('You see a light in the sky. With a telescope you could follow it.'); cam.follow = null; cam.anim = null; const p = visAt(v), S = sunPos(), X = [p[0], DISK.cx, S[0]], Y = [p[1], DISK.cy, S[1]], mid = L => (Math.min(...L) + Math.max(...L)) / 2; cam.x = mid(X); cam.y = mid(Y);
  cam.zoom = Math.min((cw - 110) / Math.max(1, Math.max(...X) - Math.min(...X)), (ch - 420) / Math.max(1, Math.max(...Y) - Math.min(...Y)), cw / (SUN.dist * 1.6)); }   // (it, your world and the Sun, all three on the screen)
const visZoomOK = z => DISK.R * z < Math.min(cw, ch) * 0.36;           // only when the world is small on the screen
const visShift = () => (WORLD ? skyShift() || [0, 0] : [0, 0]);
function visTap(x, y) {
  if (visPick) { const t = tileAtScreen(x, y); if (t < 0 || !isLand(t)) { toast('Pick a place on land.'); return true; } visDrop(t); return true; }
  if (!game.vis || !game.vis.L.length || !visZoomOK(cam.zoom) || scopeLevel() < 1) return false;
  const d = visShift(), v = vis().L.filter(q => !q.done).map(q => { const p = visAt(q), s = toScreen(p[0] + d[0], p[1] + d[1]); return [q, Math.hypot(s[0] - x, s[1] - y)]; }).filter(q => q[1] < 30).sort((a, b) => a[1] - b[1])[0];
  if (!v) return false;
  visCard(v[0]); return true;
}
function visCard(v) {
  const left = Math.max(0, v.t0 + v.T - game.time), clock = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, btns = [];
  const what = v.k === 'comet' ? (v.great ? 'The great comet' : 'A comet') : `${['A small', 'A large', 'A very large'][v.s]} asteroid`;
  let text = v.tow ? 'Your tug has it and is bringing it in.' : v.tug ? 'Your tug is on its way to it.' : v.k === 'comet' ? `Ice and dust from the edge of the solar system. It leaves in ${clock}.` : v.w != null && (v.warned || v.dis) ? `It will strike ${WORLDS[v.w].name} in ${clock}.` : `${visScope() ? `Mostly ${v.r}, about ${fmtNum(VISIT.yield[v.s])}. ` : ''}It passes by and is gone in ${clock}.`;
  if (!v.tug && !v.tow && visOn('comet')) {
    const V = vis(), can = anyDock() && V.tugs > V.out.length && left > VISIT.fly + 10;
    text += can ? ` Catching it costs ${costText(VISIT.trip)}.` : !anyDock() || !V.tugs ? ' To catch it you need a tug at a docking station.' : left <= VISIT.fly + 10 ? ' It is too late to catch it.' : ' All your tugs are under way.';
    if (can) btns.push({ label: 'Catch it', cls: 'go', act: () => { if (v.k !== 'comet') return tugSend(v.id); visWhere(v); } });
  }
  if (v.w != null && v.warned) btns.push({ label: 'Push it aside', act: () => visPush(v.id) });
  btns.push({ label: 'Close', act: () => {} });
  showModal(`<div class="md-title">☄ ${what}</div><div class="md-body">${text}</div>`, btns);
}
let visPick = null;                                                    // the comet whose landing place is being picked
function visWhere(v) {
  const L = WORLDS.filter(P => worldGenerated(P.id));
  showModal('<div class="md-title">Where should the comet come down?</div><div class="md-body">It leaves a round lake. On a dry world it brings 5,000 water and turns the land round it green.</div>',
    [...L.map(P => ({ label: P.name[0].toUpperCase() + P.name.slice(1), cls: P.id ? 'go' : '', act: () => { if (WORLD !== P.id) viewWorld(P.id); cam.follow = null; cam.anim = null; if (visZoomOK(cam.zoom)) { cam.x = DISK.cx; cam.y = DISK.cy; cam.zoom = fitZoom(); } aimOnly('comet'); visPick = { id: v.id, w: P.id }; visHint(); } })), { label: 'Cancel', act: () => {} }]);
}
function visHint() {
  let el = $('comet-hint'); if (el) el.remove(); if (!visPick) return;
  el = document.createElement('div'); el.id = 'comet-hint'; el.innerHTML = `<span>${say('Click', 'Tap')} the land where the comet should fall</span><button>Cancel</button>`;
  el.querySelector('button').onclick = () => { visPick = null; visHint(); }; document.body.appendChild(el);
}
function visDrop(t) {
  const P = visPick, x = t % W + 0.5, y = ((t / W) | 0) + 0.5, n = nationAt(t), near = game.buildings.filter(b => owner[b.i] && tileDist(b.i, x, y) < VISIT.near).length;
  if (WORLD !== P.w) { visPick = null; visHint(); return; }
  const go = () => { if (!vis().L.some(q => q.id === P.id && !q.done)) { visPick = null; visHint(); return toast('It has already gone.'); } if (tugSend(P.id, { w: P.w, x, y }) !== false) { visPick = null; visHint(); } };
  visMark = { w: P.w, x, y };
  if (n && n.human) return toast('Not there.');
  if (near) return showModal(`<div class="md-title">That is your own town</div><div class="md-body">${near} of your buildings stand within reach of the blow. Whatever stands in the lake is gone.</div>`, [{ label: 'Choose another place', cls: 'go', act: () => {} }, { label: 'Drop it there', cls: 'danger', act: go }]);
  if (n) return showModal(`<div class="md-title">Drop a comet on ${n.full}?</div><div class="md-body">It is a weapon there. ${n.short} goes to war with you, and every nation will think much less of you.</div>`, [{ label: 'Choose another place', cls: 'go', act: () => {} }, { label: 'Drop it there', cls: 'danger', act: go }]);
  showModal(`<div class="md-title">Bring the comet down here?</div><div class="md-body">The tug needs about ${Math.round(VISIT.fly * 2 / 60)} minutes.</div>`, [{ label: 'Yes', cls: 'go', act: go }, { label: 'Choose another place', act: () => {} }]);
}
let visMark = null;

// ---------- drawing ----------
function drawVisitors(z) {                                             // on the solar map (home, and the sky from another world)
  const V = game.vis; if (!V || !visZoomOK(z) || skyFar && !visScope()) return;
  const d = visShift(), at = p => toScreen(p[0] + d[0], p[1] + d[1]), t = game.time, scope = visScope(), S = at(sunPos());   // (rockets have their own way ahead: js/72)
  if (scopeLevel() < 1) return;
  for (const v of V.L) {
    const [x, y] = at(visAt(v)), left = v.t0 + v.T - t, bad = v.w != null && (v.warned || v.dis), clock = `${Math.floor(left / 60)}:${String(Math.max(0, Math.floor(left % 60))).padStart(2, '0')}`;
    if ((scope || v.k === 'comet') && !v.tow) {                        // its path
      ctx.beginPath(); for (let k = 0; k <= 40; k++) { const q = at(visAt(v, left * k / 40)); k ? ctx.lineTo(...q) : ctx.moveTo(...q); }
      ctx.setLineDash([4, 6]); ctx.lineWidth = 1.3; ctx.strokeStyle = bad ? 'rgba(255,110,90,0.8)' : v.k === 'comet' ? 'rgba(170,220,255,0.35)' : 'rgba(210,200,180,0.4)'; ctx.stroke(); ctx.setLineDash([]);
    }
    if (v.k === 'comet') cometDraw(x, y, S, v, z); else rockDraw(x, y, 3.2 + v.s * 1.8, v.spin, t, bad);
    if (v.tow) tugDraw(x, y, Math.atan2(at(visDockAt(v.tow))[1] - y, at(visDockAt(v.tow))[0] - x), true);
    else if (scope || v.k === 'comet') pill(x, y - (v.k === 'comet' ? 24 : 18), v.k === 'comet' ? `${v.great ? 'the great comet' : 'comet'} · leaves in ${clock}` : bad ? `hits ${WORLDS[v.w].short} · ${clock}` : 'misses', { size: 10.5, fg: bad ? '#ffb4a6' : '#d8ecff', border: bad ? '#ff5c4a' : null });
  }
  for (const U of V.out) if (U.ph === 0) { const v = V.L.find(q => q.id === U.v); if (!v) continue; const a = visDockAt(U.st), b = visAt(v), f = clamp((t - U.t0) / VISIT.fly, 0, 1), e = f * f * (3 - 2 * f), p = at([lerp(a[0], b[0], e), lerp(a[1], b[1], e)]), q = at(b); tugDraw(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); pill(p[0], p[1] + 16, 'your tug', { size: 10, fg: '#9fd8ff' }); }
  if (V.scope != null) { const a = t * 0.05, p = at([DISK.cx + Math.cos(a) * DISK.R * 1.55, DISK.cy + Math.sin(a) * DISK.R * 1.55]); scopeDraw(p[0], p[1], clamp(DISK.R * z * 0.12, 5, 26)); }
}
function rockDraw(x, y, r, s, t, bad) {
  const a = t * 0.4 * (s - 0.5) * 4;
  if (bad) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, 'rgba(255,90,60,0.5)'); g.addColorStop(1, 'rgba(255,90,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let k = 0; k < 9; k++) { const q = r * (0.78 + 0.34 * hash2(k, Math.floor(s * 99), 4)), b = k / 9 * 6.283; k ? ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q) : ctx.moveTo(Math.cos(b) * q, Math.sin(b) * q); } ctx.closePath();
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#c9b9a2'); g.addColorStop(0.55, '#7d6f5f'); g.addColorStop(1, '#332c26'); ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = 'rgba(30,24,20,0.5)'; ctx.beginPath(); ctx.arc(r * 0.25, -r * 0.15, r * 0.24, 0, 6.283); ctx.arc(-r * 0.35, r * 0.3, r * 0.15, 0, 6.283); ctx.fill(); ctx.restore();
}
function cometDraw(x, y, S, v, z) {                                    // its tails point away from the Sun and grow as it comes near
  const a = Math.atan2(y - S[1], x - S[0]), far = Math.hypot(x - S[0], y - S[1]) / (SUN.dist * z), L = clamp(90 / Math.max(0.35, far), 24, 190) * (v.great ? 1.5 : 1), t = game.time;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
  for (const [w, bend, col, len] of [[15, 0.22, '190,215,255', 1], [6, 0, '120,190,255', 1.25], [2.4, 0, '235,248,255', 0.9]]) {
    const g = ctx.createLinearGradient(0, 0, L * len, 0); g.addColorStop(0, `rgba(${col},0.5)`); g.addColorStop(0.4, `rgba(${col},0.18)`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.quadraticCurveTo(L * len * 0.5, -w * 0.5 + bend * L * 0.12, L * len, -w + bend * L); ctx.lineTo(L * len, w + bend * L); ctx.quadraticCurveTo(L * len * 0.5, w * 0.5 + bend * L * 0.12, 0, 2); ctx.closePath(); ctx.fill();
  }
  const R = (v.great ? 13 : 9) * (1 + 0.05 * Math.sin(t * 3)), g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(200,232,255,0.75)'); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); ctx.restore();
}
function tugDraw(x, y, a, tow) {
  ctx.save(); ctx.translate(x + (tow ? Math.cos(a) * 11 : 0), y + (tow ? Math.sin(a) * 11 : 0)); ctx.rotate(a);
  const g = ctx.createLinearGradient(-5, 0, -20, 0); g.addColorStop(0, 'rgba(150,220,255,0.95)'); g.addColorStop(1, 'rgba(60,140,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-5, -2.6); ctx.lineTo(-17 - 3 * Math.sin(game.time * 30), 0); ctx.lineTo(-5, 2.6); ctx.fill();
  ctx.fillStyle = '#e6ebf0'; ctx.strokeStyle = '#2a323b'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.roundRect(-5, -3, 10, 6, 2); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffb648'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(5, -3); ctx.lineTo(9, -5); ctx.moveTo(5, 3); ctx.lineTo(9, 5); ctx.stroke(); ctx.restore();
}
function scopeDraw(x, y, r) {                                          // golden mirrors on a silver kite
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4); ctx.fillStyle = '#c9b8e0'; ctx.strokeStyle = '#4a4060'; ctx.lineWidth = Math.max(0.5, r * 0.05); ctx.beginPath(); ctx.moveTo(-r * 1.15, r * 0.35); ctx.lineTo(0, -r * 0.1); ctx.lineTo(r * 1.15, r * 0.35); ctx.lineTo(0, r * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffcf5a'; ctx.strokeStyle = '#a06a10'; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87]]) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; ctx.lineTo((i * 0.44 + Math.cos(a) * 0.25) * r, (j * 0.44 - 0.25 + Math.sin(a) * 0.25) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore();
}
// a docking station: the spine, four berths, tanks and the turning ring (drawn under the station, js/21)
function dockDraw(st, sx, sy, s) {
  const t = game.time; ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35 + (cam.rot || 0) + Math.PI / 2);
  ctx.fillStyle = '#8b96a2'; ctx.strokeStyle = '#38424d'; ctx.lineWidth = Math.max(0.7, s * 0.03);
  ctx.fillRect(-s * 3.1, -s * 0.1, s * 6.2, s * 0.2); ctx.strokeRect(-s * 3.1, -s * 0.1, s * 6.2, s * 0.2);
  for (let k = -5; k <= 5; k++) { if (Math.abs(k) < 2) continue; ctx.fillStyle = k % 2 ? '#c98b4a' : '#6f9ac2'; ctx.fillRect(k * s * 0.52 - s * 0.14, -s * 0.3, s * 0.28, s * 0.18); ctx.fillStyle = k % 2 ? '#a9b4bf' : '#c9a34a'; ctx.fillRect(k * s * 0.52 - s * 0.14, s * 0.12, s * 0.28, s * 0.18); }   // crates along the spine
  for (const a of [-1, 1]) {
    ctx.fillStyle = '#dfe5ea'; ctx.beginPath(); ctx.arc(a * s * 1.5, 0, s * 0.34, 0, 6.283); ctx.fill(); ctx.stroke();                                           // tanks
    for (const b of [-1, 1]) { const x = a * s * 2.75, y = b * s * 0.62; ctx.strokeStyle = '#8b96a2'; ctx.lineWidth = Math.max(1, s * 0.09); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = '#38424d'; ctx.lineWidth = Math.max(0.7, s * 0.03);
      const f = (t * 0.03 + (a + 1) * 0.31 + (b + 1) * 0.17) % 1; if (f < 0.7) { const o = f < 0.08 ? (0.08 - f) * 12 : f > 0.62 ? (f - 0.62) * 12 : 0; ctx.fillStyle = '#eef2f5'; ctx.beginPath(); ctx.ellipse(x, y + b * s * (0.32 + o), s * 0.17, s * 0.36, 0, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d65a3a'; ctx.fillRect(x - s * 0.17, y + b * s * (0.32 + o) - s * 0.05, s * 0.34, s * 0.1); } }
    if (Math.sin(t * 4 + a) > 0.3) { ctx.fillStyle = a > 0 ? '#ff5a4a' : '#5affa0'; ctx.beginPath(); ctx.arc(a * s * 3.12, 0, Math.max(1, s * 0.07), 0, 6.283); ctx.fill(); }
  }
  ctx.restore();
  const V = game.vis; if (V) V.park.filter(P => P.st === st.n).forEach((P, k) => { const a = 2.3 + k * 1.1, x = sx + Math.cos(a) * s * 2.6, y = sy + Math.sin(a) * s * 2.6, r = s * (0.5 + P.s * 0.22) * (0.45 + 0.55 * P.left / P.all); rockDraw(x, y, r, P.spin, t); ctx.strokeStyle = 'rgba(255,190,90,0.7)'; ctx.lineWidth = Math.max(0.7, s * 0.04); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.stroke(); if (Math.sin(t * 9 + k) > 0) { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x - Math.cos(a) * r, y - Math.sin(a) * r, Math.max(1, s * 0.08), 0, 6.283); ctx.fill(); } });
}
// on the ground: where a comet is to fall, and its long white fire as it comes
function drawCometFall(z) {
  if (visPick && visPick.w === WORLD) { const i = tileAtScreen(mouse.x, mouse.y); if (visMark && visMark.w === WORLD || i >= 0) { const m = visMark || { x: i % W + 0.5, y: ((i / W) | 0) + 0.5 }, [sx, sy] = toScreen(m.x, m.y); ctx.beginPath(); ctx.arc(sx, sy, VISIT.lake * z, 0, 6.283); ctx.fillStyle = 'rgba(90,180,255,0.25)'; ctx.fill(); ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]); } }
  if (!game.vis) return;
  for (const U of game.vis.out) {
    if (!U.dest || U.dest.w !== WORLD) continue;
    const [sx, sy] = toScreen(U.dest.x, U.dest.y), left = VISIT.fly - (U.ph ? game.time - U.t1 : -9e9);
    if (U.ph === 1 && left < 5 && left > 0) {                           // in it comes
      const f = left / 5, dx = f * Math.min(520, cw * 0.62), dy = -f * Math.min(620, ch * 0.6), a = Math.atan2(-dy, -dx), L = 260 + 200 * f; ctx.save(); ctx.translate(sx + dx, sy + dy); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 0, -L, 0); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(150,210,255,0.5)'); g.addColorStop(1, 'rgba(90,150,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(-L * 0.3, -20, -L, -34); ctx.lineTo(-L, 34); ctx.quadraticCurveTo(-L * 0.3, 20, 8, 0); ctx.fill();
      const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 34); q.addColorStop(0, '#fff'); q.addColorStop(0.4, 'rgba(190,230,255,0.8)'); q.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.283); ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(sx, sy, VISIT.lake * z, 0, 6.283); ctx.strokeStyle = 'rgba(159,216,255,0.8)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]); if (z >= 2) pill(sx, sy - VISIT.lake * z - 12, 'the comet falls here', { size: 11, fg: '#d8ecff' });
  }
}
// goods come down in pods under an orange parachute where a docking station hangs above
function drawPods(z) {
  if (z < 4 || !dockOf(WORLD)) return;
  for (const sh of game.shuttles) { if (sh.w !== WORLD || sh.state !== 'landed' && sh.state !== 'tow' || sh.since == null) continue; const f = (game.time - sh.since) / 7; if (f < 0 || f > 1 || sh.at == null) continue;
    for (let k = 0; k < 3; k++) { const u = clamp(f * 1.3 - k * 0.14, 0, 1); if (u <= 0 || u >= 1) continue; const [sx, sy] = toScreen(sh.at % W + 0.5 + (k - 1) * 1.2, ((sh.at / W) | 0) + 0.5), y = sy - (1 - u) * z * 9, x = sx + Math.sin(u * 6 + k) * z * 0.4, r = z * 0.6; ctx.fillStyle = '#f08a2c'; ctx.beginPath(); ctx.arc(x, y - r * 1.5, r, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,240,220,0.6)'; ctx.beginPath(); ctx.moveTo(x - r * 0.3, y - r * 1.5); ctx.quadraticCurveTo(x, y - r * 3, x + r * 0.3, y - r * 1.5); ctx.fill(); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - r, y - r * 1.5); ctx.lineTo(x, y - r * 0.3); ctx.lineTo(x + r, y - r * 1.5); ctx.stroke(); ctx.fillStyle = '#c8ced4'; ctx.strokeStyle = '#3a434c'; ctx.beginPath(); ctx.roundRect(x - r * 0.35, y - r * 0.4, r * 0.7, r * 0.7, r * 0.15); ctx.fill(); ctx.stroke(); } }
}
const visSave = () => (game.vis ? { ...game.vis, L: game.vis.L.filter(v => !v.done) } : undefined);
function visLoad(d) { game.vis = d ? { L: [], out: [], park: [], tugs: 0, scope: null, seq: 0, last: -1, ...d } : null; visPick = null; visHint(); }
