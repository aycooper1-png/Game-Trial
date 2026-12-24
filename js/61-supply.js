'use strict';
// Game Trial · js/61-supply.js · 2.0: supply lines (Military Logistics): armies far from home need the way behind them open.
// Part 61 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (2026-12-24): "I don't want to have to do extra building when I'm fighting a war ... just focus on commanding troops while
// still having to keep in mind that supplies need to reach my troops." So there is nothing to build and nothing to order: every
// army finds its own line home. Inside your land and up to SUP.free tiles beyond it, it is always supplied. Cut off, it lives on
// what it carries, then slowly weakens, at most a quarter (owner agreed); nobody deserts or starves. The nations' waves follow the
// same rule. Nothing of this exists before you have researched Military Logistics. (Every number is the AI's.)
// =====================================================================================================
const SUP = { free: 15, carry: 180, fade: 120, worst: 0.25, well: 0.1, every: 2, near: 3, block: 2.6, reach: 90, iron: 0.0004, wagon: 5 };
const supplyOn = () => game.research.done.has('logistics');
// how hard a troop body hits: 1, down to three quarters for one that has been cut off for long
const supplyK = q => (q && q.out > SUP.carry && supplyOn() ? 1 - SUP.worst * clamp((q.out - SUP.carry) / SUP.fade, 0, 1) : 1);
// how much it suffers: well supplied troops of a realm that knows logistics lose a tenth less
const supplyHurt = q => (q && supplyOn() && !q.out ? 1 - SUP.well : 1);

let supTimer = 0;
function supplyStep(dt) {
  if (!supplyOn() || (!game.attacks.length && !game.raids.length)) { supTimer = 0; return; }
  supTimer += dt;
  const go = supTimer >= SUP.every, T = supTimer;
  if (go) supTimer = 0;
  for (const at of game.attacks) {
    if (at.done || at.units < 0.5 || at.lx == null) continue;
    if (go) supplyLook(at, 0, T);
    const C = !at.out && liveCountry(at.country);                                  // a little iron for the guns, out of that territory's stores
    if (C && C.res.iron > 50 && game.research.done.has('firearms')) C.res.iron -= at.units * SUP.iron * dt;
  }
  if (go) for (const r of game.raids) if (!r.done && r.lx != null && r.budget >= 1) supplyLook(r, r.n + 1, T);
}
// find the way home for one body of troops (side 0: yours, else nation + 1) and note whether it is cut off
function supplyLook(q, side, T) {
  const foes = supplyFoes(side, q), p = supplyPath(q.lx, q.ly, side, foes);
  const was = q.out || 0;
  if (p) { q.out = 0; q.line = p; q.cut = null; q.told = false; return; }
  q.out = was + T;
  if (!q.cut || go4(q)) {                                                          // where it is cut: the way there would be if nobody stood on it
    const free = supplyPath(q.lx, q.ly, side, []);
    q.line = free; q.cut = null;
    if (free) for (let k = 0; k < free.length && !q.cut; k++) if (foes.some(f => Math.hypot(f[0] - free[k][0], f[1] - free[k][1]) <= SUP.block)) q.cut = free[k];
    if (!q.cut) q.cut = free ? free[free.length >> 1] : [q.lx, q.ly];
  }
  if (side === 0 && !q.told && q.out >= 6) {
    q.told = true;
    const [x, y] = q.cut, w = WORLD;
    notify('✂ Your troops are cut off', `${Math.round(q.units)} of your troops can't be reached any more. They carry enough for ${Math.round(SUP.carry / 60)} minutes; after that they weaken. Clear the way behind them, or take the land between.`,
      [{ label: 'Show me', act: () => { if (WORLD !== w) viewWorld(w); cam.anim = null; cam.x = x; cam.y = y; cam.zoom = Math.max(cam.zoom, 6); } }]);
  }
}
const go4 = q => (q.look4 = ((q.look4 || 0) + 1) % 4) === 0;
// who could stand on this side's line: the other side's troops in the field, and raiders
function supplyFoes(side, q) {
  const L = [];
  if (!side) { for (const r of game.raids) if (!r.done && r.lx != null && r.budget >= 2) L.push([r.lx, r.ly]); }
  else for (const at of game.attacks) if (!at.done && at.units >= 2 && at.nation === side - 1) L.push([at.lx, at.ly]);
  if (!side && game.raidX && game.raidX.riders && !WORLD) for (const p of game.raidX.riders) if (!p.done && p.x != null) L.push([p.x, p.y]);
  L.push(...navOnLine(side));                                                       // warships, over water (js/62)
  return L.filter(f => Math.hypot(f[0] - q.lx, f[1] - q.ly) > SUP.block);          // (whoever they are fighting right now doesn't cut them off)
}
// the places supplies come from: a side's settlements, bases, fortresses and ports
function supplySources(side) {
  const k = [WORLD, bldVer, typeVer, Math.floor(game.time / 4), side].join();
  if (supplySources.k === k) return supplySources.S;
  const S = new Set(), R = SUP.near;
  for (const b of game.buildings) {
    if (!['settlement', 'base', 'fort', 'port'].includes(b.type) || underway(b) || (side ? aiOf[b.i] !== side : !owner[b.i])) continue;
    const x = b.i % W, y = (b.i / W) | 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (inb(x + dx, y + dy)) S.add(idx(x + dx, y + dy));
  }
  supplySources.k = k; supplySources.S = S;
  return S;
}
// the shortest open way from (x, y) to a source: any distance through the side's own land, at most SUP.free tiles of other ground,
// and over water once the side has ports. Returns its points, from the troops back home, or null.
let supSeen = null, supFrom = null, supMark = 0;
function supplyPath(x, y, side, foes) {
  if (!supSeen || supSeen.length !== N) { supSeen = new Int32Array(N); supFrom = new Int32Array(N); supMark = 0; }
  const S = supplySources(side), mine = side ? i => aiOf[i] === side : i => !!owner[i], mark = ++supMark;
  const boats = side ? game.nations[side - 1] && game.nations[side - 1].R && game.nations[side - 1].R.has('sailing') : game.hubs && game.hubs.sea && game.hubs.sea.length > 0;
  const x0 = Math.floor(clamp(x, 0, W - 1)), y0 = Math.floor(clamp(y, 0, H - 1)), s0 = idx(x0, y0);
  const shut = foes.length ? i => { const u = i % W + 0.5, v = ((i / W) | 0) + 0.5; return foes.some(f => (f[0] - u) ** 2 + (f[1] - v) ** 2 <= SUP.block * SUP.block); } : () => false;
  let level = [s0]; supSeen[s0] = mark; supFrom[s0] = -1;
  for (let far = 0; far <= SUP.free && level.length; far++) {
    const next = [];
    for (let h = 0; h < level.length; h++) {
      const i = level[h];
      if (S.has(i) && mine(i)) {
        const pts = []; for (let k = i, n = 0; k >= 0 && n < 4000; k = supFrom[k], n++) pts.push([k % W + 0.5, ((k / W) | 0) + 0.5]);
        return pts.reverse();
      }
      const ix = i % W, iy = (i / W) | 0;
      for (const [dx, dy] of DIRS4) {
        const nx = ix + dx, ny = iy + dy;
        if (!inb(nx, ny) || Math.abs(nx - x0) > SUP.reach || Math.abs(ny - y0) > SUP.reach) continue;
        const j = idx(nx, ny);
        if (supSeen[j] === mark) continue;
        const wet = biome[j] === OCEAN;
        if (biome[j] === ICE || (wet && !boats && !bridgeAt[j]) || (!wet && !isLand(j)) || shut(j)) continue;
        supSeen[j] = mark; supFrom[j] = i;
        (mine(j) || wet ? level : next).push(j);
      }
    }
    level = next;
  }
  return null;
}
// ---------- on the map: a thin green line with little wagons on it; red beyond the cut ----------
function supplyDraw(z) {
  if (!supplyOn() || z < 2) return;
  for (const at of game.attacks) {
    const L = at.line;
    if (at.done || at.units < 0.5 || !L || L.length < 7) continue;
    const P = [];
    for (let k = 0; k < L.length; k += 4) P.push(toScreen(...L[k]));
    P.push(toScreen(...L[L.length - 1]));
    const cutK = at.out && at.cut ? Math.max(0, Math.round(L.indexOf(at.cut) / 4)) : P.length;
    const run = (a, b, col) => {
      if (b - a < 1) return;
      ctx.beginPath(); ctx.moveTo(...P[a]);
      for (let k = a + 1; k < b; k++) ctx.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2);
      ctx.lineTo(...P[b]); ctx.lineJoin = ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(10,16,20,0.45)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    };
    const e = P.length - 1;
    if (!at.out) {
      run(0, e, 'rgba(123,226,137,0.8)');
      const n = Math.max(1, Math.floor(L.length / 14)), sz = clamp(z * 0.5, 5, 13);     // the wagons, on their way to the front
      for (let j = 0; j < n; j++) {
        const f = 1 - (game.time * SUP.wagon / L.length + j / n) % 1, q = f * (L.length - 1), k = Math.min(L.length - 2, Math.floor(q)), u = q - k;
        const [sx, sy] = toScreen(L[k][0] + (L[k + 1][0] - L[k][0]) * u, L[k][1] + (L[k + 1][1] - L[k][1]) * u);
        ctx.fillStyle = '#1a2018'; ctx.fillRect(sx - sz * 0.62, sy - sz * 0.42, sz * 1.24, sz * 0.84);
        ctx.fillStyle = '#e8dcb8'; ctx.fillRect(sx - sz * 0.5, sy - sz * 0.32, sz, sz * 0.5); ctx.fillStyle = '#8a5a32'; ctx.fillRect(sx - sz * 0.5, sy + sz * 0.1, sz, sz * 0.2);
      }
      continue;
    }
    run(Math.min(cutK, e), e, 'rgba(123,226,137,0.55)'); run(0, Math.min(cutK, e), 'rgba(255,92,74,0.9)');
    const [cx, cy] = toScreen(...at.cut), left = SUP.carry - at.out;
    pill(cx, cy - 14, left > 0 ? `✂ cut here · ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')} left` : `✂ cut here · ${Math.round((1 - supplyK(at)) * 100)}% weaker`, { size: 12, fg: '#ffb4a6', border: '#ff5c4a' });
  }
}
