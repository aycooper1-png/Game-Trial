'use strict';
// Game Trial · js/72-rockets.js · 2.0.2: every rocket seen leaving its pad, flying between the worlds, and coming down; from home and from any other world.
// Part 72 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (2026-12-25): "when rockets are lifting off, you don't really see them lift off and you don't see them travel between planets
// either. Sometimes I do." Why it was so: at home a rocket slid off sideways towards its goal and was out of a close view in half a second;
// on another world only reusable rockets showed (for a moment), and none were drawn in its sky. Now all kinds go through one list:
//   reusable rockets, colony ships, troop and hauler flights, a megaproject's loads, station rockets, station supply.
// On the pad: fire and smoke, then straight up the screen (RKT.up s); coming down: on its fire (RKT.down s). Between them the flight is
// drawn on the solar map with a tail and its way ahead, in the sky of whichever world you look from. (Numbers: the AI's.)
// =====================================================================================================
const RKT = { up: 4.6, hold: 1.1, down: 3.4, near: 1.2 };   // near: from this zoom on a lift-off is shown on the pad; further out, the flight itself
const rktSpot = new Map();                           // which pad a landing rocket will use on the world you see (looked up once a flight)
// every rocket in the air: from world a (pad p) to world b (pad q); t of T seconds; at(lead) = where it is, in home's sky; s = its size
function rktList() {
  const L = [], spot = i => (i == null || i < 0 ? null : tileCenter(i));
  for (const sh of game.shuttles) {
    if (sh.state !== 'fly' || !sh.plan[0]) continue;
    const to = sh.plan[0], st = to.st != null, b = st ? -1 : to.w || 0, u = sh.t / sh.T; let q = null;
    if (b === WORLD && sh.T - sh.t < RKT.down + 0.5) {
      const k = sh.id + ':' + sh.launchT; if (!rktSpot.has(k)) { if (rktSpot.size > 60) rktSpot.clear(); rktSpot.set(k, orbShut(b) ? null : landSpots(b).length ? openSpot(b, to.i, sh) : to.i); } q = spot(rktSpot.get(k));
    }
    L.push({ a: sh.launchW ?? 0, p: sh.launchT != null ? spot(sh.launchAt) : null, b, q, up: game.time - (sh.launchT ?? -99), t: sh.t, T: sh.T, at: d => shuttlePos(sh, d), goal: stopPos(to), spr: 'shuttle', s: 1, hide: to.warp && u >= WARP.dockAt - 0.02 && u < WARP.castAt });
  }
  for (const c of game.colonyShips) { if (c.done) continue; const u = c.t / c.T; L.push({ a: c.rk ? -1 : c.from || 0, p: c.rk ? null : [c.fx, c.fy], b: c.w, q: c.tx == null ? null : [c.tx, c.ty], up: c.t, t: c.t, T: c.T, at: d => colonyShipPos(c, d), goal: rktWorld(c.w), spr: 'rocket', s: 1.25, hide: c.rk || c.warp && u >= WARP.dockAt - 0.02 && u < WARP.castAt }); }
  for (const f of game.troopFlights) if (!f.done) L.push({ a: f.from || 0, p: spot(f.pad), b: f.to || 0, q: spot(f.lpad), up: f.t, t: f.t, T: f.T, at: d => troopFlightPos(f, d), goal: rktWorld(f.to || 0), spr: 'rocket', s: 1.1, n: f.porter ? 0 : f.n });
  for (const k of ['dyson', 'warp']) { const M = megaOf(k), R = M && M.run; if (R) L.push({ a: R.leg === 'out' ? M.padW || 0 : -1, p: spot(M.pad), b: R.leg === 'back' ? M.padW || 0 : -1, q: spot(M.pad), up: R.t, t: R.t, T: R.T, at: d => megaRunPos(k, d), goal: null, spr: 'rocket', s: 1.25 }); }
  for (const o of game.stationOrders) L.push({ a: o.w || 0, p: spot(o.pad), b: -1, up: o.t, t: o.t, T: o.T, at: d => orderPos(o, d), here: o.w || 0, goal: null, spr: 'rocket', s: 1.2 });
  for (const r of game.supplyRuns) L.push({ a: r.w || 0, p: [r.fx, r.fy], b: -1, up: r.t, t: r.t, T: r.T, at: d => supplyPos(r, d), here: r.w || 0, goal: null, spr: 'rocket', s: 1 });
  return L;
}
const rktWorld = w => (w ? (LOCK[WORLDS[w].body] ? LOCK[WORLDS[w].body].pos().slice(0, 2) : null) : [DISK.cx, DISK.cy]);
function troopFlightPos(f, lead = 0) {
  const u = clamp((f.t + lead) / f.T, 0, 1), e = u * u * (3 - 2 * u), a = f.from ? worldAnchor(f.from) : tileCenter(f.pad), b = f.to ? worldAnchor(f.to) : tileCenter(f.lpad), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e), dx = x - DISK.cx, dy = y - DISK.cy, d = Math.hypot(dx, dy) || 1, bow = Math.sin(Math.PI * u) * 60;
  return [x + dx / d * bow, y + dy / d * bow];
}
function drawRockets(z) {
  const L = rktList(); if (!L.length) return; const shift = WORLD ? skyShift() : [0, 0];
  for (const r of L) {
    let shown = false;
    if (z >= RKT.near) {
      if (r.a === WORLD && r.p && r.up >= 0 && r.up < RKT.up) { rktUp(r, z); shown = true; }
      else if (r.b === WORLD && r.q && r.T - r.t < RKT.down) { rktDown(r, z); shown = true; }
    }
    if (shown || r.hide) continue;
    const d = r.here != null ? (r.here === WORLD ? [0, 0] : null) : shift; if (d) rktFly(r, z, d);
  }
}
// how high it is on the screen, t seconds after the engine lit (in pixels), and the most it reaches before it is out of sight
const rktTop = z => Math.min(ch * 0.95, Math.max(130, z * 75));
const rktH = (t, z) => rktTop(z) * (Math.max(0, t - RKT.hold) / (RKT.up - RKT.hold)) ** 2.1;
const rktSize = (r, z) => clamp(z * 2.3, 26, 64) * r.s;
function rktSmoke(x, y, r, a) { if (a <= 0.02) return; ctx.fillStyle = `rgba(232,229,222,${a})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); }
function rktBody(r, x, y, s, fire) {
  ctx.save(); ctx.translate(x, y); if (fire) drawExhaust(s, fire); if (RAS[r.spr]) ctx.drawImage(RAS[r.spr][s * dpr > 44 ? 0 : 1], -s / 2, -s / 2, s, s); ctx.restore();
}
function rktUp(r, z) {
  const [x, y] = toScreen(...r.p), s = rktSize(r, z), top = rktTop(z), t = r.up, h = rktH(t, z); if (x < -90 || x > cw + 90 || y < -90 || y > ch + top + 90) return;
  const f = clamp(1 - (t - RKT.up + 0.9) / 0.9, 0, 1), k = Math.min(1, t / 0.5);
  ctx.fillStyle = `rgba(0,0,0,${0.24 * (1 - h / top)})`; ctx.beginPath(); ctx.ellipse(x + h * 0.12, y + s * 0.42, s * 0.4, s * 0.14, 0, 0, 6.283); ctx.fill();
  for (let q = 0; q < 14; q++) { const g = clamp((t - 0.1 - (q % 5) * 0.16) / 3.4, 0, 1), a = q * 0.449 * 2, d = s * (0.3 + 1.5 * Math.sqrt(g)) * (0.7 + 0.5 * hash2(q, 7, 1)); if (g > 0) rktSmoke(x + Math.cos(a) * d, y + s * 0.42 + Math.sin(a) * d * 0.42, s * (0.14 + 0.3 * g), 0.8 * (1 - g) * k); }   // it rolls away from the pad
  const n = Math.min(70, Math.floor(Math.min(h, y + s) / (s * 0.2))); for (let q = 0; q < n; q++) { const at = (q + 0.5) * s * 0.2, g = (t - RKT.hold - (RKT.up - RKT.hold) * (at / top) ** (1 / 2.1)) / 2.3; if (g > 0 && g < 1) rktSmoke(x + (hash2(q, 3, 4) - 0.5) * s * 0.3 * (0.4 + g), y - at + s * 0.5, s * (0.12 + 0.26 * g), 0.8 * (1 - g) * f); }   // and stands in a column behind it
  ctx.save(); ctx.globalAlpha = f; const shake = h < 2 ? Math.sin(t * 70) * s * 0.015 : 0; rktBody(r, x + shake, y - h, s * (1 + 0.5 * h / top), 0.25 + 0.75 * k); ctx.restore();
}
function rktDown(r, z) {
  const [x, y] = toScreen(...r.q), s = rktSize(r, z), top = rktTop(z), k = clamp((r.T - r.t) / RKT.down, 0, 1), h = top * k * k; if (x < -90 || x > cw + 90 || y < -90 || y > ch + top + 90) return;
  ctx.fillStyle = `rgba(0,0,0,${0.24 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(x + h * 0.12, y + s * 0.42, s * 0.4, s * 0.14, 0, 0, 6.283); ctx.fill();
  if (k < 0.45) for (let q = 0; q < 12; q++) { const g = 1 - k / 0.45, a = q * 0.524, d = s * (0.3 + 1.2 * g) * (0.7 + 0.5 * hash2(q, 9, 2)); rktSmoke(x + Math.cos(a) * d, y + s * 0.42 + Math.sin(a) * d * 0.42, s * (0.1 + 0.2 * g), 0.7 * Math.min(1, g * 3) * (1 - g * 0.5)); }
  ctx.save(); ctx.globalAlpha = clamp((1 - k) / 0.12, 0, 1); rktBody(r, x, y - h, s * (1 + 0.4 * k * k), 0.65); ctx.restore();
}
// on its way: a tail behind, dots ahead, and the rocket no bigger than its trip on the screen allows
function rktFly(r, z, d) {
  const P = l => { const p = r.at(l); return toScreen(p[0] + d[0], p[1] + d[1]); }, [x, y] = P(0); if (!Number.isFinite(x) || x < -80 || y < -80 || x > cw + 80 || y > ch + 80) return;
  const [ax, ay] = P(-r.t), g = r.goal && toScreen(r.goal[0] + d[0], r.goal[1] + d[1]), way = g ? Math.hypot(g[0] - ax, g[1] - ay) : 1e9; if (way < 7) return;
  const s = Math.max(9, Math.min(clamp(z * 1.8, 22, 40) * (r.s > 1 ? 1.1 : 1), way * 0.3)), n = 12, back = Math.min(r.t, r.T * 0.22);
  if (g && way > 60) { ctx.save(); ctx.setLineDash([2, 6]); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(200,226,255,0.55)'; ctx.beginPath(); for (let k = 0; k <= 16; k++) { const q = P((r.T - r.t) * k / 16); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); ctx.restore(); }
  let px = x, py = y; ctx.save(); ctx.lineCap = 'round'; for (let k = 1; k <= n; k++) { const [qx, qy] = P(-back * k / n), f = 1 - k / n; ctx.strokeStyle = `rgba(255,${Math.round(170 + 60 * f)},${Math.round(90 + 90 * f)},${0.75 * f + 0.04})`; ctx.lineWidth = Math.max(0.8, s * 0.16 * f); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(qx, qy); ctx.stroke(); px = qx; py = qy; } ctx.restore();
  const [nx, ny] = P(0.05), [bx, by] = P(-0.05), last = r.T - r.t < 0.06, vx = last ? x - bx : nx - x, vy = last ? y - by : ny - y; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vy, vx) + Math.PI / 2); drawExhaust(s, 0.6); if (RAS[r.spr]) ctx.drawImage(RAS[r.spr][s * dpr > 44 ? 0 : 1], -s / 2, -s / 2, s, s); ctx.restore();
  if (r.n && z >= 0.5) badge(x, y - 18, r.n, { icon: unitStats().helm });
}
