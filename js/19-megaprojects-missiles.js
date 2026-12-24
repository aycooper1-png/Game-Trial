'use strict';
// Game Trial · js/19-megaprojects-missiles.js · The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles.
// Part 19 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the late game: the Dyson swarm, nuclear bombers, interplanetary missiles ----------
// =====================================================================================================
// The Dyson swarm: a launch pad at home builds one enormous rocket (slowly, and at a huge price). Launched, it flies
// itself to the sun and spends a while building the swarm. From then on every Dyson receiver, on any world, pours
// out power. game.dyson: { stage: 'none'|'building'|'ready'|'flying'|'swarming'|'done', pad, t, T, x, y }
const DYSON = { cost: { iron: 4000, stone: 2500, uranium: 400, oil: 1200, silicon: 400, chips: 150, cobalt: 120 }, build: 90, fly: 40, swarm: 120 };
// ---------- megaprojects: the Dyson swarm and the Alcubierre drive ----------
// Both are assembled in space a rocketload at a time. A launch pad sends its loads up as its domain can pay for them
// (each run costs a tenth or so of the whole); the structure grows from a bare frame to the finished thing.
// The swarm is built round the sun. The drive is built in orbit round the world its launch pad is on, and stays in
// orbit round whichever world it last carried a rocket to.
// game.dyson / game.warp: { stage: 'building'|'done'|'ready', pad, padW, w, runs, run: { leg, t, T } | null, ang, short }
const MEGA = {
  dyson: { name: 'Dyson swarm', cost: DYSON.cost, runs: 10, out: 16, back: 10 },
  warp:  { name: 'Alcubierre drive', cost: { iron: 3500, stone: 1500, cobalt: 700, chips: 900, silicon: 700, uranium: 450, gold: 600 }, runs: 8, out: 7, back: 6 },
};
const megaOf = k => (k === 'dyson' ? game.dyson : game.warp);
const megaFrac = k => { const M = megaOf(k); return !M ? 0 : M.stage === 'building' ? clamp(M.runs / MEGA[k].runs, 0, 1) : M.stage === 'down' ? clamp(1 - M.t / M.T, 0, 1) : M.stage === 'boom' ? (M.frac0 ?? 1) : 1; };
// ---------- pausing, cancelling and dismantling a megaproject (round 30, part 4; owner's rules) ----------
// Pause: it stays half built (a half-built swarm keeps giving the power of what is built) and its pad is free; resume
// from any launch pad. Cancel while building: it self-destructs (an explosion; nothing comes back). A finished one: with
// reusable rockets you may bring it down for half of what it cost, or self-destruct it; without, it can only
// self-destruct. (AI's numbers: the blast lasts MEGA_BOOM seconds; bringing it down takes one return trip per load.)
const MEGA_BOOM = 5;
function megaPause(k, on) { const M = megaOf(k); if (!M || M.stage !== 'building') return; M.paused = !!on; if (on) M.short = null; mqAt = -99; }
function megaResume(k) { const M = megaOf(k); if (!M || M.stage !== 'building') return; M.paused = false; M.short = null; mqAt = -99; }
function megaBlowUp(k) {
  const M = megaOf(k);
  if (!M || M.stage === 'boom') return;
  megaShuttleBack(M);                               // a rocket on its way up turns back
  M.frac0 = megaFrac(k); M.stage = 'boom'; M.boomAt = game.time; M.run = null; M.paused = false; M.short = null;
  toast(`The ${MEGA[k].name} self-destructs.`);
}
function megaBringDown(k) {
  const M = megaOf(k);
  if (!M || (M.stage !== 'done' && M.stage !== 'ready') || !megaByShuttle()) return;
  if (k === 'warp' && M.busy != null) return toast('The Alcubierre drive is carrying a rocket: wait until it casts off.');
  M.stage = 'down'; M.t = 0; M.T = MEGA[k].runs * MEGA[k].back; M.short = null;
  toast(`Your reusable rockets start bringing the ${MEGA[k].name} down: half of what it cost comes back.`);
}
// the country that gets back what a dismantled megaproject returns: its pad's, else the biggest
function megaHome(M) {
  const C = (!M.padW || worldGenerated(M.padW)) ? onWorld(M.padW || 0, () => { const b = buildingAt(M.pad); return b && owner[b.i] ? countryAt(b.i) : null; }) : null;
  return C || game.countries.filter(c => c.alive).sort((a, b) => b.people - a.people)[0] || null;
}
function askMegaCancel(k) {
  const K = MEGA[k], M = megaOf(k);
  if (!M) return;
  const done = M.stage === 'done' || M.stage === 'ready', can = done && megaByShuttle();
  const boom = { label: 'Self-destruct', cls: 'danger', act: () => { megaBlowUp(k); refreshCard(true); } };
  if (!done) return showModal(`<div class="md-title">Cancel the ${K.name}?</div><div class="md-body">Are you sure? It self-destructs: nothing of the ${M.runs} load${M.runs === 1 ? '' : 's'} sent up comes back.</div>`, [boom, { label: 'Keep it', act: () => {} }]);
  showModal(`<div class="md-title">Dismantle the ${K.name}?</div><div class="md-body">${can ? `Your reusable rockets can bring it down: half of what it cost comes back (${costText(halfBox(K.cost))}), over a few minutes. Or it can self-destruct: nothing comes back.` : 'Without reusable rockets it can only self-destruct: nothing comes back.'}</div>`,
    [...(can ? [{ label: 'Bring it down · half back', cls: 'go', act: () => { megaBringDown(k); refreshCard(true); } }] : []), boom, { label: 'Keep it', act: () => {} }]);
}
const megaChunk = k => Object.fromEntries(Object.entries(MEGA[k].cost).map(([r, n]) => [r, Math.ceil(n / MEGA[k].runs)]));
const worldAnchor = w => (w && LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].pos().slice(0, 2) : [DISK.cx, DISK.cy]);
const worldOrbitR = w => (w && LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].r() * 2.2 + 8 : DISK.R * 1.16);
function dysonStage() { const D = game.dyson; if (!D) return 'none'; normalizeDyson(); return D.stage; }
// saves from before: the rocket built on the pad and flown to the sun becomes this many loads delivered
function normalizeDyson() {
  const D = game.dyson;
  if (!D || D.runs != null) return;
  const done = D.stage === 'done', part = D.stage === 'swarming' ? 5 + Math.floor(clamp(D.t / D.T, 0, 1) * 5) : D.stage === 'building' ? Math.floor(clamp(D.t / D.T, 0, 1) * 6) : 7;
  Object.assign(D, { stage: done ? 'done' : 'building', padW: 0, w: 0, runs: done ? MEGA.dyson.runs : part, run: null, ang: 0 });
}
function megaPos(k) {                              // where it hangs in space, in home's coordinates
  const M = megaOf(k);
  if (k === 'dyson') return sunPos().slice(0, 2);
  const [cx, cy] = worldAnchor(M.w), r = worldOrbitR(M.w), a = (M.ang || 0) + game.time * 0.04;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.85];
}
// the reusable rocket that took a megaproject's load lands back on its pad, empty, to be fuelled again
function megaShuttleBack(M) {
  const sh = M.run && M.run.sh != null && game.shuttles.find(q => q.id === M.run.sh);
  if (sh && sh.state === 'mega') { sh.state = 'docked'; sh.mega = null; sh.since = game.time; sh.plan = []; sh.cargo = {}; sh.people = 0; }
}
function startMega(k, b) {
  const K = MEGA[k], M = megaOf(k);
  if (needsComputer(`The ${K.name}`)) return false;
  if (M && (M.stage === 'boom' || M.stage === 'down')) return toast(`The ${K.name} is coming down: start it again once it's gone.`), false;
  if (M && M.stage !== 'building') return toast(`You already have the ${K.name}.`), false;
  if (M && M.paused) { M.paused = false; M.short = null; toast(`The ${K.name} goes on: its loads join the queue.`); mqAt = -99; return true; }
  if (M) { toast(`The ${K.name} is being built: its loads are in your launch pads' queue.`); return true; }
  const st = { stage: 'building', pad: b.i, padW: WORLD, w: WORLD, runs: 0, run: null, ang: Math.random() * Math.PI * 2 };
  if (k === 'dyson') game.dyson = st; else game.warp = st;
  mqAt = -99;                                      // (its missions join the queue at once)
  toast(`Work begins on the ${K.name}: ${K.runs} loads of ${costText(megaChunk(k))} each, ${k === 'dyson' ? 'flown to the sun' : `assembled in orbit round ${WORLDS[WORLD].name}`}. Each load is a mission in your launch pads' queue.`);
  return true;
}
function stepMega(k, dt) {
  const M = megaOf(k), K = MEGA[k];
  if (k === 'dyson') normalizeDyson();
  if (M && M.stage === 'boom') { if (game.time - M.boomAt >= MEGA_BOOM || game.time < M.boomAt) { if (k === 'dyson') game.dyson = null; else game.warp = null; } return; }
  if (M && M.stage === 'down') {                    // brought down by reusable rockets: half the cost comes back at the end
    M.t += dt;
    if (M.t >= M.T) { const C = megaHome(M); if (C) { const back = halfBox(K.cost); for (const r in back) C.res[r] += back[r];   /* (all of it, even past the storage limit: it was yours) */ notify(`🛰 The ${K.name} is down`, `${costText(halfBox(K.cost))} came back to ${C.short}.`); } if (k === 'dyson') game.dyson = null; else game.warp = null; }
    return;
  }
  if (!M || M.stage !== 'building') return;
  if (M.run) {
    M.run.t += dt * brainLoom();
    if (M.run.t < M.run.T) return;
    if (M.run.leg === 'out') {                     // a load delivered: the structure grows
      M.runs++;
      M.run = { leg: 'back', t: 0, T: K.back, sh: M.run.sh };
      M.flash = game.time;
      if (M.runs >= K.runs) {
        megaShuttleBack(M); M.run = null;
        if (k === 'dyson') { M.stage = 'done'; notify('☀ The Dyson swarm is complete', 'Millions of mirrors circle the sun. Every Dyson receiver you build, on any world, now pours out power.'); }
        else { M.stage = 'ready'; notify('🌀 The Alcubierre drive is ready', `It waits in orbit round ${WORLDS[M.w].name}. A reusable rocket or colony ship bound further than it can fly docks with it and arrives almost at once.`); }
      }
    } else { megaShuttleBack(M); M.run = null; }
    return;
  }
  if (M.paused) { M.short = 'paused'; return; }     // half built: no more loads until it's resumed
  M.short = null;                                  // (its loads go up as missions from your launch pads: megaLaunch)
}
// a mission's load goes up from pad b: on the pad's one-way rocket, or on reusable rocket sh (which comes back).
// 'go' when it flew, 'gone' when the project no longer needs it, else why it waits.
function megaLaunch(k, b, sh, m = null) {
  const M = megaOf(k), K = MEGA[k];
  if (!M || M.stage !== 'building' || M.paused) return 'gone';
  if (M.runs >= K.runs) return 'gone';
  if (M.run && M.run.leg === 'out') return `load ${M.runs + 1} is still on its way up`;
  const C = countryAt(b.i), ch = megaChunk(k), miss = C ? helpMiss(m || {}, C, ch) : 'a territory';
  if (miss) return `short of ${miss}`;
  if (sh && (sh.fuel < CFG.shuttle.tank * 0.9 || boxSum(sh.cargo || {}) > 0.5)) return `the reusable rocket is fuelling (${Math.floor(sh.fuel / CFG.shuttle.tank * 100)}%)`;
  if (m) helpBank(m, C);
  for (const r in ch) C.res[r] -= ch[r];
  if (M.run) megaShuttleBack(M);                   // (the last load's rocket, on its way back, lands at once)
  if (sh) { sh.plan = []; sh.want = {}; sh.claimed = 0; sh.wclaim = 0; sh.state = 'mega'; sh.mega = k; sh.fuel = 0; sh.mission = null; }
  else b.rocket = null;
  M.pad = b.i; M.padW = WORLD; M.short = null;
  M.run = { leg: 'out', t: 0, T: K.out, ...(sh ? { sh: sh.id } : {}) };
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, `${K.name}: load ${M.runs + 1} lifts off`, '#f2c14e');
  return 'go';
}
function stepDyson(dt) { stepMega('dyson', dt); stepMega('warp', dt); stepWarpUsers(); stepTroopFlights(dt); }
const dysonPower = () => brainSun() * (dysonStage() === 'done' ? 1 : dysonStage() === 'building' ? megaFrac('dyson') * 0.5 : dysonStage() === 'down' ? megaFrac('dyson') : 0);   // half power while it's built; less and less while it comes down
function buildDysonRocket(b) { return startMega('dyson', b); }
function launchDyson() { /* the swarm needs no launch any more: it is built in place */ }
// where a supply run is, in home's coordinates
function megaRunPos(k, lead = 0) {
  const M = megaOf(k), R = M.run, u = clamp((R.t + lead) / R.T, 0, 1), e = u * u * (3 - 2 * u);
  const pad = M.padW ? worldAnchor(M.padW) : tileCenter(M.pad), to = megaPos(k);
  const [ax, ay] = R.leg === 'out' ? pad : to, [bx, by] = R.leg === 'out' ? to : pad;
  let x = lerp(ax, bx, e), y = lerp(ay, by, e);
  const dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * (k === 'dyson' ? 140 : 50);
  return [x + dx / d * bow, y + dy / d * bow];
}
// ---------- the Alcubierre drive at work ----------
// A rocket bound further than it can fly (any kind: a colony ship, or a reusable rocket of any mark) rises to the
// drive, docks, and the drive folds space: both appear in orbit round the destination, the rocket casts off and
// lands. The drive stays there until the next rocket needs it.
const WARP = { trip: 11, dockAt: 0.36, jumpAt: 0.5, castAt: 0.62 };
const warpFree = (w, me = null) => { const D = game.warp; return !!D && D.stage === 'ready' && D.w === w && (D.busy == null || D.busy === me); };
const warpUsers = () => [...game.shuttles.filter(sh => sh.state === 'fly' && sh.plan[0] && sh.plan[0].warp).map(sh => ({ o: sh, u: sh.t / sh.T, to: sh.plan[0].w || 0 })),
  ...game.colonyShips.filter(c => c.warp && !c.done).map(c => ({ o: c, u: c.t / c.T, to: c.w }))];
function stepWarpUsers() {
  const D = game.warp;
  if (!D || D.stage !== 'ready') return;
  const U = warpUsers()[0];
  if (!U) { D.busy = null; D.jump = null; return; }
  D.busy = U.o.id ?? 'colony';
  if (U.u >= WARP.jumpAt && !U.o.jumped) {          // the jump: the drive and its rocket are now at the destination
    U.o.jumped = true;
    D.from = D.w; D.w = U.to; D.jump = game.time;
    toast(`The Alcubierre drive folds space: ${WORLDS[D.from].name} to ${WORLDS[U.to].name} in a blink.`);
  }
  if (U.u >= WARP.castAt + 0.06) D.busy = null;
}
// a rocket's way through the drive: up to it, docked through the jump, then down from it at the far end
function warpPath(fromPt, toPt, u, D) {
  const at = megaPos('warp');
  if (u < WARP.dockAt) { const e = u / WARP.dockAt, f = e * e * (3 - 2 * e); return [lerp(fromPt[0], at[0], f), lerp(fromPt[1], at[1], f)]; }
  if (u < WARP.castAt) return at;
  const e = (u - WARP.castAt) / (1 - WARP.castAt), f = e * e;
  return [lerp(at[0], toPt[0], f), lerp(at[1], toPt[1], f)];
}
// ---------- drawing the megaprojects ----------
function drawDyson(z) {
  for (const k of ['dyson', 'warp']) { const M = megaOf(k); if (M && M.run) { const [x, y] = megaRunPos(k), [x2, y2] = megaRunPos(k, 0.05); drawMovingRocket(x, y, x2, y2, z * 1.5, 'rocket', M.run.leg === 'back' && M.run.t / M.run.T > 0.75); } }
  for (const k of ['dyson', 'warp']) {             // a self-destructing one fades out as the blast swallows it
    const M = megaOf(k), e = M && M.stage === 'boom' ? clamp((game.time - M.boomAt) / MEGA_BOOM, 0, 1) : -1;
    ctx.save(); if (e >= 0) ctx.globalAlpha = clamp(1 - e * 3, 0, 1);
    if (e < 0 || e < 0.34) (k === 'dyson' ? drawSwarm : drawWarp)(z);
    ctx.restore();
    if (e >= 0) { const [wx, wy] = megaPos(k), [sx, sy] = toScreen(wx, wy); if (k === 'dyson') drawMegaBoom(sx, sy, Math.max(6, SUN.r * z * 0.35), e, Math.max(10, SUN.r * z * 1.75)); else drawMegaBoom(sx, sy, clamp(z * 9, 34, 160) * 0.6, e); }
  }
  drawTroopFlights(z);
  drawReceiverBeams(z);
}
// a megaproject blowing itself up, e = 0 → 1: a white flash, a fireball cooling to red, a shock ring, wreckage flung
// out, then a grey cloud of dust that thins away to nothing
function drawMegaBoom(sx, sy, R, e, ring = 0) {
  if (sx < -R * 6 - ring * 2 || sy < -R * 6 - ring * 2 || sx > cw + R * 6 + ring * 2 || sy > ch + R * 6 + ring * 2) return;
  ctx.save();
  if (!ring) megaBlast(sx, sy, R, e);
  else for (let q = 0; q < 12; q++) {                // the swarm: blasts going off all round its rings, one after another
    const a = q / 12 * Math.PI * 2 + 0.3, x = sx + Math.cos(a) * ring, y = sy + Math.sin(a) * ring * 0.42, d = (q * 5 % 12) / 12 * 0.25;
    if (e >= d) megaBlast(x, y, R, Math.min(1, (e - d) / (1 - d)));
  }
  ctx.restore();
}
function megaBlast(sx, sy, R, e) {
  if (e < 0.08) { ctx.fillStyle = `rgba(255,255,245,${0.6 * (1 - e / 0.08)})`; ctx.beginPath(); ctx.arc(sx, sy, R * 1.5, 0, Math.PI * 2); ctx.fill(); }
  const fb = clamp(e / 0.45, 0, 1), fr = R * (0.4 + 1.4 * Math.sqrt(fb));      // the fireball: swells, cools, goes out
  if (fb < 1) {
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, fr), a = 1 - fb;
    g.addColorStop(0, `rgba(255,${Math.round(250 - 120 * fb)},${Math.round(220 - 200 * fb)},${a})`);
    g.addColorStop(0.5, `rgba(255,${Math.round(150 - 100 * fb)},40,${a * 0.85})`);
    g.addColorStop(1, 'rgba(120,30,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, fr, 0, Math.PI * 2); ctx.fill();
  }
  const sr = R * (0.6 + 3 * Math.sqrt(clamp(e / 0.6, 0, 1)));                  // the shock ring, slowing as it spreads
  if (e < 0.6) { ctx.strokeStyle = `rgba(255,230,190,${0.55 * (1 - e / 0.6)})`; ctx.lineWidth = Math.max(1.2, R * 0.1 * (1 - e / 0.6)); ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.stroke(); }
  for (let q = 0; q < 18; q++) {                    // wreckage: glowing bits flung out on fixed headings
    const a = q * 2.399, sp = 0.6 + (q * 37 % 10) / 10, d = R * (0.3 + 3 * sp * Math.sqrt(e)), hot = clamp(1 - e * 1.6, 0, 1);
    ctx.fillStyle = `rgba(${Math.round(120 + 135 * hot)},${Math.round(110 + 100 * hot)},${Math.round(100 + 20 * hot)},${clamp(1.15 - e, 0, 1)})`;
    const sz = Math.max(1, R * 0.06 * (1 + (q % 3)));
    ctx.fillRect(sx + Math.cos(a) * d - sz / 2, sy + Math.sin(a) * d - sz / 2, sz, sz);
  }
  if (e > 0.2) {                                    // the dust: billows out, then thins away (when it clears, it's gone)
    const u = (e - 0.2) / 0.8, a = 0.32 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    for (let q = 0; q < 6; q++) {
      const ang = q * 1.05 + 0.4, d = R * (0.3 + 1.1 * u) * (0.5 + (q % 4) * 0.25), r = R * (0.7 + 1.2 * u) * (0.7 + (q % 3) * 0.2);
      const cx = sx + Math.cos(ang) * d, cy = sy + Math.sin(ang) * d, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(130,124,116,${a})`); g.addColorStop(1, 'rgba(90,88,84,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawSwarm(z) {
  const D = game.dyson;
  if (!D) return;
  normalizeDyson();
  const [cx, cy] = sunPos(), [sx, sy] = toScreen(cx, cy), R = Math.max(6, SUN.r * z), frac = megaFrac('dyson'), done = D.stage === 'done';
  if (sx < -R * 3 || sy < -R * 3 || sx > cw + R * 3 || sy > ch + R * 3) return;
  for (let ring = 0; ring < 3; ring++) {
    const rx = R * (1.45 + ring * 0.28), ry = rx * (0.32 + ring * 0.12), rot = -0.5 + ring * 0.55, spin = game.time * (0.12 - ring * 0.03);
    const n = Math.max(24, Math.floor(rx * 0.9)), rf = clamp(frac * 3 - ring * 0.6, 0, 1), shown = Math.floor(n * (done ? 1 : rf));
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot);
    if (!done) {                                   // the frame: a thin grey scaffold all the way round, mirrors fill it in
      ctx.setLineDash([Math.max(2, R * 0.06), Math.max(3, R * 0.09)]);
      ctx.strokeStyle = 'rgba(170,180,195,0.45)'; ctx.lineWidth = Math.max(1, R * 0.025);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      for (let q = 0; q < 12; q++) {               // struts out from the sun to the frame
        const a = q / 12 * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry;
        if (py < 0 && Math.hypot(px, py) < R * 1.05) continue;
        ctx.strokeStyle = 'rgba(150,160,175,0.35)'; ctx.lineWidth = Math.max(0.6, R * 0.012);
        ctx.beginPath(); ctx.moveTo(px * 0.92, py * 0.92); ctx.lineTo(px, py); ctx.stroke();
      }
    }
    ctx.strokeStyle = `rgba(255,200,110,${0.10 + 0.14 * (done ? 1 : rf)})`; ctx.lineWidth = Math.max(1.5, R * 0.08);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, spin, spin + Math.PI * 2 * (done ? 1 : rf)); ctx.stroke();
    const s2 = Math.max(1, R * 0.03);
    for (let k = 0; k < shown; k++) {
      const a = spin + (k / n) * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry, glint = 0.5 + 0.5 * Math.sin(game.time * 2.5 + k * 1.7);
      if (py < 0 && Math.hypot(px, py) < R * 1.05) continue;   // behind the sun
      ctx.fillStyle = `rgba(255,${Math.round(205 + glint * 50)},${Math.round(130 + glint * 110)},${0.6 + 0.4 * glint})`;
      ctx.fillRect(px - s2, py - s2 * 0.6, s2 * 2, s2 * 1.2);
    }
    if (!done && shown > 0 && shown < n) {          // the build front: welding sparks where the newest mirrors go on
      const a = spin + (shown / n) * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry;
      for (let q = 0; q < 5; q++) { const f = (game.time * 3 + q * 0.37) % 1; ctx.fillStyle = `rgba(255,240,200,${1 - f})`; ctx.beginPath(); ctx.arc(px + Math.cos(q * 2.1) * f * R * 0.12, py + Math.sin(q * 2.1) * f * R * 0.12, Math.max(0.8, R * 0.02), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  if (done) {                                      // a finished swarm hums: a slow golden halo
    const g = ctx.createRadialGradient(sx, sy, R, sx, sy, R * 2.6), p = 0.10 + 0.05 * Math.sin(game.time * 1.4);
    g.addColorStop(0, `rgba(255,210,120,${p})`); g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R * 2.6, 0, Math.PI * 2); ctx.fill();
  }
  if (z * SUN.r < 40 && D.stage !== 'boom') pill(sx, sy - R * 2.1, done ? 'Dyson swarm' : D.stage === 'down' ? `Dyson swarm: coming down ${Math.floor(frac * 100)}%` : `Dyson swarm: ${D.paused ? 'paused at' : 'under construction'} ${Math.floor(frac * 100)}%${D.short && !D.paused ? ' · ' + D.short : ''}`, { size: 10, fg: '#f2c14e' });
}
// The Alcubierre drive: a great tilted warp ring round a docking spine, two exotic-matter pods at its ends.
// Under construction: a bare scaffold, ring segments bolted on as loads arrive, sparks and blinking work lights.
// Ready: the ring glows blue-violet and hums. A rocket docking: clamps close round it; the jump: a flash and
// ripples of folded space; casting off: clamps open and the rocket drifts free.
function drawWarp(z) {
  const D = game.warp;
  if (!D) return;
  const [wx, wy] = megaPos("warp"), [sx, sy] = toScreen(wx, wy), s = clamp(z * 9, 34, 160);
  if (sx < -s * 3 || sy < -s * 3 || sx > cw + s * 3 || sy > ch + s * 3) return;
  const U = warpUsers()[0], frac = megaFrac('warp'), ready = D.stage === 'ready';
  let clamp01 = 0, docked = null;
  if (U && ready) {
    const u = U.u;
    clamp01 = u < WARP.dockAt - 0.06 ? 0 : u < WARP.dockAt ? (u - (WARP.dockAt - 0.06)) / 0.06 : u < WARP.castAt ? 1 : u < WARP.castAt + 0.06 ? 1 - (u - WARP.castAt) / 0.06 : 0;
    if (u >= WARP.dockAt - 0.02 && u < WARP.castAt) docked = U.o.kit ? 'rocket' : 'shuttle';
  }
  drawWarpDrive(ctx, sx, sy, s, { frac, ready, clamp: clamp01, docked, t: game.time, jump: D.jump ? game.time - D.jump : 99 });
  if (z < 4 && D.stage !== 'boom') pill(sx, sy + s * 0.75, ready ? `Alcubierre drive · over ${WORLDS[D.w].short}` : D.stage === 'down' ? `Alcubierre drive: coming down ${Math.floor(frac * 100)}%` : `Alcubierre drive: ${D.paused ? 'paused at' : 'under construction'} ${Math.floor(frac * 100)}%${D.short && !D.paused ? ' · ' + D.short : ''}`, { size: 10, fg: ready ? '#b9a6ff' : '#f2c14e' });
}
function drawWarpDrive(g, x, y, s, o) {
  const t = o.t, built = o.ready ? 1 : o.frac, lit = o.ready ? 1 : 0;
  g.save(); g.translate(x, y); g.rotate(-0.28 + (cam.rot || 0));
  const rx = s * 0.62, ry = s * 0.24, spin = t * (o.ready ? 0.9 : 0.15) + (o.jump < 1.2 ? (1.2 - o.jump) * 18 : 0);
  // the aura of a working drive (and the shock of a jump)
  if (lit) {
    const pulse = 0.55 + 0.25 * Math.sin(t * 2.2);
    const a = g.createRadialGradient(0, 0, s * 0.05, 0, 0, s * 0.95);
    a.addColorStop(0, `rgba(150,120,255,${0.32 * pulse})`); a.addColorStop(0.5, `rgba(70,190,255,${0.14 * pulse})`); a.addColorStop(1, 'rgba(70,190,255,0)');
    g.fillStyle = a; g.beginPath(); g.ellipse(0, 0, s * 0.95, s * 0.6, 0, 0, Math.PI * 2); g.fill();
  }
  if (o.jump < 1.6) {                              // folded space: ripples racing out, and a white flash
    for (let q = 0; q < 4; q++) {
      const f = clamp(o.jump * 1.4 - q * 0.18, 0, 1);
      if (f <= 0 || f >= 1) continue;
      g.strokeStyle = `rgba(200,180,255,${(1 - f) * 0.8})`; g.lineWidth = Math.max(1, s * 0.03 * (1 - f));
      g.beginPath(); g.ellipse(0, 0, rx * (1 + f * 2.2), ry * (1 + f * 2.2), 0, 0, Math.PI * 2); g.stroke();
    }
    const fl = clamp(1 - o.jump * 2.2, 0, 1);
    if (fl > 0) { const w = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.2); w.addColorStop(0, `rgba(255,255,255,${fl})`); w.addColorStop(1, 'rgba(200,180,255,0)'); g.fillStyle = w; g.beginPath(); g.arc(0, 0, s * 1.2, 0, Math.PI * 2); g.fill(); }
  }
  // the scaffold (only while it's built): a dashed frame where the ring will be, and work lights
  if (!o.ready) {
    g.setLineDash([Math.max(2, s * 0.04), Math.max(2, s * 0.04)]); g.strokeStyle = 'rgba(160,170,185,0.55)'; g.lineWidth = Math.max(1, s * 0.012);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    for (let q = 0; q < 10; q++) { const a = q / 10 * Math.PI * 2, on = Math.sin(t * 4 + q * 1.3) > 0.3; g.fillStyle = on ? '#ffb347' : 'rgba(120,90,50,0.6)'; g.beginPath(); g.arc(Math.cos(a) * rx, Math.sin(a) * ry, Math.max(1, s * 0.016), 0, Math.PI * 2); g.fill(); }
  }
  // the warp ring: the far half first (behind the spine), in segments bolted on as they arrive
  const SEG = 16, have = Math.round(SEG * built);
  const ringSeg = (front) => {
    for (let q = 0; q < SEG; q++) {
      if (q >= have) continue;
      const a0 = q / SEG * Math.PI * 2 + spin * (o.ready ? 0 : 0), a1 = a0 + Math.PI * 2 / SEG * 0.86, mid = (a0 + a1) / 2;
      if ((Math.sin(mid) > 0) !== front) continue;
      g.strokeStyle = '#2a3140'; g.lineWidth = s * 0.075; g.lineCap = 'butt';
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a0, a1); g.stroke();
      g.strokeStyle = o.ready ? '#7d8aa3' : '#8c95a3'; g.lineWidth = s * 0.05;
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a0, a1); g.stroke();
      if (o.ready) {                               // the energised inner face, flowing round
        const f = 0.5 + 0.5 * Math.sin(t * 3 - q * 0.8 + spin * 2);
        g.strokeStyle = `rgba(${Math.round(120 + 80 * f)},${Math.round(150 + 60 * f)},255,${0.55 + 0.45 * f})`; g.lineWidth = s * 0.022;
        g.beginPath(); g.ellipse(0, 0, rx * 0.97, ry * 0.93, 0, a0, a1); g.stroke();
      }
    }
  };
  ringSeg(false);
  // the spine and docking cradle through the middle
  g.fillStyle = '#3a4352'; g.fillRect(-s * 0.5, -s * 0.03, s, s * 0.06);
  g.fillStyle = '#5b6676'; g.fillRect(-s * 0.5, -s * 0.03, s, s * 0.018);
  for (const side of [-1, 1]) {                    // exotic-matter pods at the ends of the spine
    const px = side * s * 0.53;
    g.fillStyle = '#262c37'; g.beginPath(); g.ellipse(px, 0, s * 0.07, s * 0.05, 0, 0, Math.PI * 2); g.fill();
    if (built >= (side < 0 ? 0.3 : 0.7)) {
      const p = o.ready ? 0.6 + 0.4 * Math.sin(t * 3 + side) : 0.25;
      const pg = g.createRadialGradient(px, 0, 0, px, 0, s * 0.09); pg.addColorStop(0, `rgba(230,220,255,${p})`); pg.addColorStop(1, 'rgba(140,110,255,0)');
      g.fillStyle = pg; g.beginPath(); g.arc(px, 0, s * 0.09, 0, Math.PI * 2); g.fill();
    }
  }
  // the docked rocket, lying in the cradle
  if (o.docked && RAS[o.docked]) { g.save(); g.rotate(Math.PI / 2); const rs = s * 0.34; g.drawImage(RAS[o.docked][rs * dpr > 44 ? 0 : 1], -rs / 2, -rs / 2, rs, rs); g.restore(); }
  // the clamps: open (angled out) to closed (hugging the cradle)
  if (built >= 0.5) for (const side of [-1, 1]) for (const end of [-1, 1]) {
    const ang = (1 - o.clamp) * 0.9 * side;
    g.save(); g.translate(end * s * 0.11, side * s * 0.035); g.rotate(ang);
    g.fillStyle = o.clamp > 0.95 ? '#9fe0ff' : '#aab4c2'; g.fillRect(-s * 0.012, 0, s * 0.024, side * s * 0.075);
    g.restore();
  }
  ringSeg(true);                                   // the near half, over the spine
  if (!o.ready && built < 1 && have < SEG) {        // sparks at the newest segment
    const a = (have + 0.5) / SEG * Math.PI * 2, px = Math.cos(a) * rx, py = Math.sin(a) * ry;
    for (let q = 0; q < 6; q++) { const f = (t * 3.3 + q * 0.29) % 1; g.fillStyle = `rgba(255,236,180,${1 - f})`; g.beginPath(); g.arc(px + Math.cos(q * 2.3) * f * s * 0.08, py + Math.sin(q * 2.3) * f * s * 0.08, Math.max(0.8, s * 0.012), 0, Math.PI * 2); g.fill(); }
  }
  g.restore();
}
// receivers catching the swarm's power: a beam from the sun down to each one, and a glow round its dish
function drawReceiverBeams(z) {
  if (dysonPower() <= 0) return;
  const [ux, uy] = sunPos(), [sx0, sy0] = toScreen(ux, uy), p = dysonPower();
  for (const b of game.buildings) {
    if (b.type !== 'receiver' || !owner[b.i] || underway(b)) continue;
    const [bx, by] = toScreen(...tileCenter(b.i));
    if (bx < -50 || by < -50 || bx > cw + 50 || by > ch + 50) continue;
    const gr = ctx.createLinearGradient(sx0, sy0, bx, by), f = 0.5 + 0.5 * Math.sin(game.time * 5 + b.i);
    gr.addColorStop(0, `rgba(255,220,140,${0.05 * p})`); gr.addColorStop(0.85, `rgba(255,230,160,${(0.25 + 0.2 * f) * p})`); gr.addColorStop(1, `rgba(255,255,230,${0.9 * p})`);
    ctx.strokeStyle = gr; ctx.lineWidth = Math.max(2, z * 0.5); ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,240,${0.6 * p})`; ctx.lineWidth = Math.max(1, z * 0.15); ctx.beginPath(); ctx.moveTo(sx0 + (bx - sx0) * 0.9, sy0 + (by - sy0) * 0.9); ctx.lineTo(bx, by); ctx.stroke();
    drawReceiverGlow(bx, by, z, p);
  }
}
function drawReceiverGlow(bx, by, z, p) {
  const r = Math.max(10, z * 1.6), f = 0.5 + 0.5 * Math.sin(game.time * 4);
  const gl = ctx.createRadialGradient(bx, by, 0, bx, by, r * 1.6);
  gl.addColorStop(0, `rgba(255,250,210,${0.7 * p})`); gl.addColorStop(0.4, `rgba(255,200,110,${0.3 * p})`); gl.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(bx, by, r * 1.6, 0, Math.PI * 2); ctx.fill();
  for (let q = 0; q < 3; q++) {                    // power rippling out from the dish
    const k = (game.time * 0.8 + q / 3) % 1;
    ctx.strokeStyle = `rgba(255,230,150,${(1 - k) * 0.6 * p})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(bx, by, r * (0.6 + k * 1.4), r * (0.3 + k * 0.7), 0, 0, Math.PI * 2); ctx.stroke();
  }
  void f;
}
// on another world: the beam comes straight down out of the sky
function drawReceiverSkyBeams(z) {
  if (!WORLD || dysonPower() <= 0) return;
  const p = dysonPower();
  for (const b of game.buildings) {
    if (b.type !== 'receiver' || !owner[b.i] || underway(b)) continue;
    const [bx, by] = toScreen(...tileCenter(b.i));
    if (bx < -50 || by < -50 || bx > cw + 50 || by > ch + 50) continue;
    const top = Math.max(-40, by - ch), gr = ctx.createLinearGradient(bx, top, bx, by);
    gr.addColorStop(0, 'rgba(255,220,140,0)'); gr.addColorStop(1, `rgba(255,250,210,${0.85 * p})`);
    ctx.fillStyle = gr; const w = Math.max(3, z * 0.45); ctx.fillRect(bx - w / 2, top, w, by - top);
    drawReceiverGlow(bx, by, z, p);
  }
}

// ---------- nuclear bombers: from an airport, anywhere on this world; terribly expensive, and easy to shoot down ----------
const BOMBER = { cost: { iron: 300, oil: 250, uranium: 40, cobalt: 15, chips: 8 }, speed: 20, range: 700, airdef: 0.45, fort: 0.12, fighters: 0.06 };
function bomberAirports() { return byType('airport').filter(b => b.type === 'airport' && owner[b.i] && !underway(b)); }
function sendBomber(tx, ty) {
  const A = bomberAirports().sort((p, q) => tileDist(p.i, tx, ty) - tileDist(q.i, tx, ty))[0];
  if (!A) return toast('Bombers fly from an airport: build one first');
  if (tileDist(A.i, tx, ty) > BOMBER.range) return toast(`Too far: bombers reach ${BOMBER.range} tiles from an airport`);
  // (1.68) with the hydrogen warhead chosen, the bomber carries a hydrogen bomb: the difference in price on top
  const hb = game.warhead === 'hbomb' && game.research.done.has('hbomb');
  const cost = hb ? addCost(BOMBER.cost, Object.fromEntries(Object.entries(CFG.hbomb.cost).map(([r, n]) => [r, Math.max(0, n - (CFG.nuke.cost[r] || 0))]))) : BOMBER.cost;
  const C = countryAt(A.i), miss = missingFor(cost, C);
  if (miss) return toast(`A ${hb ? 'hydrogen' : 'nuclear'} bomber sortie costs ${costText(cost)}: ${C.short} is short of ${miss}`);
  for (const r in cost) C.res[r] -= cost[r];
  const [x0, y0] = tileCenter(A.i);
  game.bombers.push({ at: game.time, x0, y0, x1: tx + 0.5, y1: ty + 0.5, d: 0, len: Math.hypot(tx + 0.5 - x0, ty + 0.5 - y0), back: false, hit: 0, w: WORLD, home: A.i, ...(hb ? { hb: 1 } : {}) });
  toast(`A ${hb ? 'hydrogen' : 'nuclear'} bomber takes off. Air defenses along its way may bring it down.`);
  setBombing(false);
}
// how dangerous the sky over a point is for a bomber: enemy air defenses, forts' flak, and their fighters (if they can fly)
function skyDanger(x, y) {
  let p = 0;
  for (const b of game.buildings) {
    if (!aiOf[b.i] || isRuin(b)) continue;
    const d = tileDist(b.i, x, y);
    if (b.type === 'airdef' && d <= CFG.airDefense.range) p += BOMBER.airdef;
    else if (b.type === 'fort' && d <= 7) p += BOMBER.fort;
  }
  const i = inb(Math.floor(x), Math.floor(y)) ? idx(Math.floor(x), Math.floor(y)) : -1, n = i >= 0 && aiOf[i] ? game.nations[aiOf[i] - 1] : null;
  if (n && n.R.has('flight')) p += BOMBER.fighters;
  if (skyFoe(x, y, 0)) p += SKY.danger;             // 2.0: their fighters hold this sky (js/63)
  return p;
}
function stepBombers(dt) {
  for (const B of game.bombers) {
    if (B.w !== WORLD) continue;
    if (B.down) { B.fall = (B.fall || 0) + dt; if (B.fall > 1.4) B.done = true; continue; }
    B.d += BOMBER.speed * dt;
    const [x, y] = bomberPos(B);
    // each second over defended ground is a roll of the dice
    B.roll = (B.roll || 0) + dt;
    if (B.roll >= 0.5) {
      B.roll = 0;
      const p = skyDanger(x, y) * 0.5;
      if (p > 0) { B.flak = game.time; if (Math.random() < p) { B.down = true; game.blasts.push({ x, y, t: 0, R: 1.2, life: 1.2, big: false, seed: (x * 13 + y * 7) | 0 }); floatText(x, y - 2, 'Bomber shot down', '#ff7a6b'); continue; } }
    }
    if (!B.back && B.d >= B.len) {                 // over the target: the bomb goes
      explode(B.x1, B.y1, { w: 'missile', nuke: B.hb ? 'h' : true, ai: -1, at: B.at });
      B.back = true; B.d = 0;
      [B.x0, B.y0, B.x1, B.y1] = [B.x1, B.y1, B.x0, B.y0];
    } else if (B.back && B.d >= B.len) B.done = true;   // home again
  }
  if (game.bombers.some(B => B.done)) game.bombers = game.bombers.filter(B => !B.done);
}
const bomberPos = B => { const u = clamp(B.d / Math.max(1e-6, B.len), 0, 1); return [lerp(B.x0, B.x1, u), lerp(B.y0, B.y1, u), Math.atan2(B.y1 - B.y0, B.x1 - B.x0)]; };
function drawBombers(z) {
  for (const B of game.bombers) {
    if (B.w !== WORLD) continue;
    const [x, y, ang] = bomberPos(B), [sx, sy] = toScreen(x, y), s = Math.max(30, z * 2.8);
    if (sx < -80 || sy < -80 || sx > cw + 80 || sy > ch + 80) continue;
    if (B.down) {                                  // spinning down in smoke
      ctx.save(); ctx.translate(sx, sy + B.fall * 14); ctx.rotate(ang + B.fall * 6); ctx.globalAlpha = Math.max(0, 1 - B.fall / 1.4);
      if (RAS.bomber) ctx.drawImage(RAS.bomber[1], -s / 2, -s / 2, s * (1 - B.fall * 0.3), s * (1 - B.fall * 0.3));
      ctx.restore();
      continue;
    }
    ctx.save(); ctx.translate(sx + 8, sy + 12); ctx.rotate(ang); ctx.globalAlpha = 0.25;
    if (RAS.bomber) ctx.drawImage(spriteShadow(RAS.bomber[1]), -s / 2 * 0.9, -s / 2 * 0.9, s * 0.9, s * 0.9);
    ctx.restore();
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang);
    if (RAS.bomber) ctx.drawImage(RAS.bomber[s * dpr > 44 ? 0 : 1], -s / 2, -s / 2, s, s);
    ctx.restore();
    if (B.flak && game.time - B.flak < 0.6) for (let k = 0; k < 4; k++) {   // flak bursting round it
      const a = k * 1.7 + game.time * 3, r = s * (0.5 + 0.3 * Math.sin(game.time * 9 + k));
      ctx.fillStyle = 'rgba(60,60,60,0.55)'; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r, s * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,190,90,0.8)'; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r, s * 0.05, 0, Math.PI * 2); ctx.fill();
    }
    if (!B.back && z >= 1.2) pill(sx, sy - s * 0.7, '☢', { size: 11, fg: '#f2c14e' });
  }
}
let bombing = false;
function setBombing(on) {
  bombing = on;
  if (on) { setAiming(false); setTool(null); toast(say('Click where the bomber should drop its bomb (Esc to cancel)', 'Tap where the bomber should drop its bomb')); }
  canvas.classList.toggle('aiming', on || !!game.aiming);
  if (cmdOpen) updateCmdMenu();
}

// ---------- interplanetary missiles: a silo on any world can strike any other world ----------
const IPBM = { trip: 0.35, extra: { uranium: 20, oil: 60, chips: 10 } };   // flight time: x that world's distance
function ipbmSilos() {
  const out = [];
  for (const P of WORLDS) if (P.id !== WORLD && worldGenerated(P.id)) for (const { b } of worldBuildings(P.id, 'silo')) out.push({ w: P.id, b });
  return out;
}
function fireIPBM(tx, ty) {
  if (needsComputer('An interplanetary missile')) return;
  const S = ipbmSilos().find(o => (o.b.ready || 0) <= game.time);
  if (!S) return toast(ipbmSilos().length ? 'Every silo on your other worlds is reloading' : 'No missile silo on your other worlds');
  const hb = game.warhead === 'hbomb' && game.research.done.has('hbomb');   // (1.68)
  const nuke = hb ? 'h' : game.warhead === 'nuke' && game.research.done.has('nukes');
  const cost = addCost(hb ? CFG.hbomb.cost : nuke ? CFG.nuke.cost : CFG.weapons.missile.cost, IPBM.extra);
  const C = onWorld(S.w, () => countryAt(S.b.i)), miss = C && missingFor(cost, C);
  if (!C || miss) return toast(`An interplanetary ${hb ? 'hydrogen ' : nuke ? 'nuclear ' : ''}missile costs ${costText(cost)}${C ? `: ${C.short} is short of ${miss}` : ''}`);
  for (const r in cost) C.res[r] -= cost[r];
  S.b.ready = game.time + CFG.weapons.missile.reload * 4;
  const T = WORLDS[S.w === 0 ? WORLD : S.w].trip * IPBM.trip + 8;
  typeof musCue === 'function' && musCue('spaceBattle');
  game.ipbms.push({ at: game.time, from: S.w, to: WORLD, tx: tx + 0.5, ty: ty + 0.5, t: 0, T, nuke, fx: S.b.i });
  toast(`Interplanetary missile launched from ${WORLDS[S.w].short === 'Home' ? 'home' : WORLDS[S.w].name}: ${Math.round(T)} s to impact.`);
  setAiming(false);
}
function stepIPBMs(dt) {
  for (const m of game.ipbms) {
    m.t += dt;
    if (m.t < m.T) continue;
    m.done = true;
    onWorld(m.to, () => {
      // their air defense gets one chance at it
      for (const b of game.buildings) if (b.type === 'airdef' && aiOf[b.i] && tileDist(b.i, m.tx, m.ty) <= CFG.airDefense.range && Math.random() < 0.5) {
        game.blasts.push({ x: m.tx, y: m.ty - 3, t: 0, R: 0.6, life: 0.9, big: false, seed: 7 }); floatText(m.tx, m.ty - 4, 'Shot down', '#ff7a6b'); return;
      }
      explode(m.tx, m.ty, { w: 'missile', nuke: m.nuke, ai: -1, at: m.at });
    });
  }
  if (game.ipbms.some(m => m.done)) game.ipbms = game.ipbms.filter(m => !m.done);
}
// seen from home: climbing away toward the target world (or in from one); on the target world: the last plunge
function drawIPBMs(z) {
  for (const m of game.ipbms) {
    const u = m.t / m.T;
    if (WORLD === m.to && u > 0.85) {              // coming down on this map
      const k = (u - 0.85) / 0.15, [sx, sy] = toScreen(m.tx, m.ty), h = (1 - k) * Math.max(160, z * 30);
      ctx.strokeStyle = 'rgba(255,200,120,0.85)'; ctx.lineWidth = Math.max(2, z * 0.2);
      ctx.beginPath(); ctx.moveTo(sx - h * 0.3, sy - h); ctx.lineTo(sx - h * 0.3 + 6, sy - h + 14); ctx.stroke();
      ctx.fillStyle = '#fff2c0'; ctx.beginPath(); ctx.arc(sx - h * 0.3 + 6, sy - h + 14, Math.max(2, z * 0.25), 0, Math.PI * 2); ctx.fill();
      continue;
    }
    if (WORLD !== 0) continue;
    const ends = w => w === 0 ? null : LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].pos().slice(0, 2) : null;
    const a = m.from === 0 ? tileCenter(m.fx) : ends(m.from), b = m.to === 0 ? [m.tx, m.ty] : ends(m.to);
    if (!a || !b) continue;
    const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), x2 = lerp(a[0], b[0], u + 0.01), y2 = lerp(a[1], b[1], u + 0.01);
    drawMovingRocket(x, y, x2, y2, z * 0.9, 'rocket');
  }
}
