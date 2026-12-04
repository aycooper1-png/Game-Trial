'use strict';
// Game Trial · js/05-roads-paths-settlements.js · Roads and walls (part 1); tile path search (A*); keeping goods on land; settlements and the land they hold; collectors.
// Part 5 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// roads and walls
// Roads join the settlements of each domain (and of each nation) by themselves. A road is found with A*
// over the land: it bends around hills and water, keeps to its owner's land and follows roads already
// there. Then it's straightened wherever it can see ahead and rounded at the bends, so it winds the way
// a real one does. Your other buildings join the network when you connect them; walls join two forts.
// Everything that travels (haulers, troops) picks the quickest mix of road and open country.
// ======================================================================
let NET = new Uint8Array(N);                     // bit 1: a road of yours on this tile, bit 2: one of your walls
// Walls stop haulers (round 26): WBLK marks the wall tiles a hauler can't cross (not its fortresses, which are its
// gates, and not the gaps cut where a road already ran when the wall went up), with the corner tiles that make a
// diagonal wall solid. WSIDE marks the land right beside a wall, where haulers go faster ("slightly inferior roads").
let WBLK = new Uint8Array(N), WSIDE = new Uint8Array(N), wallVer = 0;
const WBLK_ANY = () => game.walls.length > 0;
const WALL_SIDE = 0.7;                               // beside a wall: 70% of road speed (owner's number)
let DEFM = new Uint8Array(N);                    // your walls and forts: how much harder this tile is to take (x10)
let roads = [], roadsDirty = true, roadsAt = -9, graphNet = null;
const roadWorks = r => r.works != null && r.works > game.time;   // a stretch your AI is rebuilding: closed until it's done
function stepRoadWorks() {
  let open = false;
  for (const r of roads) if (r.works != null && r.works <= game.time) { delete r.works; open = true; }
  if (open) markNet();
}
// ---------- A* over tiles (8 directions), with a cost for stepping onto each tile ----------
// (AS_G is 64-bit: with 32-bit numbers, a second way to a tile exactly as good as the first looked like an improvement
// after rounding, so the search went over the same ground again and again and, on a big map, gave up on places it could reach)
const AS_G = new Float64Array(N), AS_STAMP = new Int32Array(N), AS_FROM = new Int32Array(N);
let asRun = 0, asExp = 0;                        // asExp: tiles the last search went over
const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
// (the queue lives in typed arrays kept between searches, and each tile's cost is asked for once per search: the
// same search, step for step, with far less work)
let HEAP_I = new Int32Array(4096), HEAP_F = new Float64Array(4096);
const AS_CS = new Int32Array(N), AS_CV = new Float64Array(N);
const D8X = [1, -1, 0, 0, 1, 1, -1, -1], D8Y = [0, 0, 1, -1, 1, -1, 1, -1], D8D = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414];
function tilePath(a, b, cost, maxExp = 30000) {
  const run = ++asRun;
  const bx = b % W, by = (b / W) | 0;
  let hn = 0, hI = HEAP_I, hF = HEAP_F;
  const costOf = n => { if (AS_CS[n] === run) return AS_CV[n]; const c = cost(n); AS_CS[n] = run; AS_CV[n] = c; return c; };
  const push = (i, f) => {
    if (hn === hI.length) { const I2 = new Int32Array(hn * 2), F2 = new Float64Array(hn * 2); I2.set(hI); F2.set(hF); HEAP_I = hI = I2; HEAP_F = hF = F2; }
    let k = hn++;
    while (k > 0) { const p = (k - 1) >> 1; if (hF[p] <= f) break; hI[k] = hI[p]; hF[k] = hF[p]; k = p; }
    hI[k] = i; hF[k] = f;
  };
  const pop = () => {
    const top = hI[0], li = hI[hn - 1], lf = hF[hn - 1];
    hn--;
    if (hn) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1;
        if (c >= hn) break;
        if (c + 1 < hn && hF[c + 1] < hF[c]) c++;
        if (hF[c] >= lf) break;
        hI[k] = hI[c]; hF[k] = hF[c]; k = c;
      }
      hI[k] = li; hF[k] = lf;
    }
    return top;
  };
  AS_STAMP[a] = run; AS_G[a] = 0; AS_FROM[a] = -1;
  push(a, Math.hypot(a % W - bx, ((a / W) | 0) - by));
  let exp = 0;
  while (hn && exp < maxExp) {
    const f0 = hF[0], i = pop();
    if (i === b) break;
    const x = i % W, y = (i / W) | 0, g = AS_G[i];
    // a stale copy (the tile was queued again since, with a better way to it): going over it again would redo work
    // already done and change nothing, so it is skipped and doesn't count. (Without this, a long way round on a big map
    // used up the whole allowance on repeats, and places that can be reached were taken as unreachable.)
    if (f0 > g + Math.hypot(x - bx, y - by) + 1e-9 * (1 + f0)) continue;
    exp++;
    for (let q = 0; q < 8; q++) {
      const dx = D8X[q], dy = D8Y[q], nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const n = ny * W + nx, c = n === b ? 1 : costOf(n);
      if (c === Infinity) continue;
      if (dx && dy && (costOf(y * W + nx) === Infinity || costOf(ny * W + x) === Infinity)) continue;   // no squeezing past corners
      const ng = g + D8D[q] * c;
      if (AS_STAMP[n] === run && AS_G[n] <= ng) continue;
      AS_STAMP[n] = run; AS_G[n] = ng; AS_FROM[n] = i;
      push(n, ng + Math.hypot(nx - bx, ny - by));
    }
  }
  asExp = exp;
  if (AS_STAMP[b] !== asRun) return null;
  const out = [];
  for (let i = b; i >= 0; i = AS_FROM[i]) out.push(i);
  return out.reverse();
}
// the cost of a road (or wall) crossing a tile of `side`'s land
const netCost = (side, follow) => i => {
  if (bridgeAt[i] && biome[i] === OCEAN) return 1.2;   // roads run over your bridges
  if (!isLand(i) || sideOf(i) !== side) return Infinity;
  if (side > 0 && WBLK[i]) return Infinity;          // no road through a wall (only its gaps, and its fortresses)
  let c = biome[i] === MOUNTAIN ? 6 : biome[i] === DESERT ? 1.3 : 1;
  if (follow && (NET[i] & 1)) c *= 0.3;            // join the roads already there (to towns or to your mines) rather than run beside them
  else if (building[i]) c *= 4;
  return c;
};
// a wall runs dead straight between its fortresses. It bends only where it must: to stay on your land, to keep out of
// the water, and to go round resources (forests, fields, ore, oil) and other buildings. Each bend is a sharp corner.
function wallLine(a, b, side) {
  const ok = i => i === a || i === b || (isLand(i) && !(bridgeAt[i] && biome[i] === OCEAN) && sideOf(i) === side && depositOf[i] < 0 && !building[i]);
  const C = t => [t % W + 0.5, ((t / W) | 0) + 0.5];
  const clear = (p, q) => {                        // every tile the straight line touches is fine (no slipping between two corners)
    const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 4);
    let px = Math.floor(p[0]), py = Math.floor(p[1]);
    for (let k = 1; k <= n; k++) {
      const x = Math.floor(p[0] + (q[0] - p[0]) * k / n), y = Math.floor(p[1] + (q[1] - p[1]) * k / n);
      if (x === px && y === py) continue;
      if (!ok(idx(x, y))) return false;
      if (x !== px && y !== py && (!ok(idx(x, py)) || !ok(idx(px, y)))) return false;
      px = x; py = y;
    }
    return true;
  };
  let key;
  if (clear(C(a), C(b))) key = [C(a), C(b)];
  else {
    const path = tilePath(a, b, i => (ok(i) ? 1 : Infinity), 30000);
    if (!path) return null;
    const P = path.map(C);
    key = [P[0]];
    for (let i = 0; i < P.length - 1;) {            // from each corner, straight to the farthest point it can see
      let j = P.length - 1;
      while (j > i + 1 && !clear(P[i], P[j])) j--;
      key.push(P[j]); i = j;
    }
  }
  const out = [key[0]], cum = [0];
  for (let k = 1; k < key.length; k++) {           // a point every half tile
    const [x0, y0] = key[k - 1], [x1, y1] = key[k], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d * 2));
    for (let s = 1; s <= n; s++) { out.push([x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n]); cum.push(cum[cum.length - 1] + d / n); }
  }
  const tl = [];
  for (const p of out) { const t = idx(Math.floor(p[0]), Math.floor(p[1])); if (tl[tl.length - 1] !== t) tl.push(t); }
  return { pts: out, cum, len: cum[cum.length - 1], tiles: tl, bends: key.length - 2 };
}
// tiles -> a smooth line: straighten wherever the way ahead is clear, round the bends, then space the points evenly
function smoothLine(tiles, ok, cuts = 2) {
  const P = tiles.map(t => [t % W + 0.5, ((t / W) | 0) + 0.5]);
  const clear = (p, q) => {
    const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 2);
    for (let k = 1; k < n; k++) { const x = p[0] + (q[0] - p[0]) * k / n, y = p[1] + (q[1] - p[1]) * k / n; if (!ok(idx(Math.floor(x), Math.floor(y)))) return false; }
    return true;
  };
  const key = [P[0]];
  for (let i = 0; i < P.length - 1;) {
    let j = Math.min(P.length - 1, i + 24);
    while (j > i + 1 && !clear(P[i], P[j])) j--;
    key.push(P[j]); i = j;
  }
  let pts = key;
  for (let it = 0; it < cuts; it++) {              // Chaikin: cut every corner, twice
    if (pts.length < 3) break;
    const q = [pts[0]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      q.push([x0 * 0.75 + x1 * 0.25, y0 * 0.75 + y1 * 0.25], [x0 * 0.25 + x1 * 0.75, y0 * 0.25 + y1 * 0.75]);
    }
    q.push(pts[pts.length - 1]); pts = q;
  }
  const out = [pts[0]], cum = [0];
  for (let k = 1; k < pts.length; k++) {           // a point every half tile
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d * 2));
    for (let s = 1; s <= n; s++) { const p = [x0 + (x1 - x0) * s / n, y0 + (y1 - y0) * s / n]; cum.push(cum[cum.length - 1] + d / n); out.push(p); }
  }
  const tl = [];
  for (const p of out) { const t = idx(Math.floor(p[0]), Math.floor(p[1])); if (tl[tl.length - 1] !== t) tl.push(t); }
  return { pts: out, cum, len: cum[cum.length - 1], tiles: tl };
}
// a line saved compactly: every other point, to a tenth of a tile (the first and last kept exactly)
function packLine(L) {
  const out = [];
  for (let k = 0; k < L.pts.length; k++) if (k % 2 === 0 || k === L.pts.length - 1) out.push(Math.round(L.pts[k][0] * 10), Math.round(L.pts[k][1] * 10));
  return out;
}
function unpackLine(p) {
  const raw = [];
  for (let k = 0; k < p.length; k += 2) raw.push([p[k] / 10, p[k + 1] / 10]);
  const pts = [raw[0]], cum = [0];
  for (let k = 1; k < raw.length; k++) {           // back to a point every half tile
    const [x0, y0] = raw[k - 1], [x1, y1] = raw[k], d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d * 2));
    for (let s2 = 1; s2 <= n; s2++) { pts.push([x0 + (x1 - x0) * s2 / n, y0 + (y1 - y0) * s2 / n]); cum.push(cum[cum.length - 1] + d / n); }
  }
  const tiles = [];
  for (const q of pts) { const t = idx(Math.floor(q[0]), Math.floor(q[1])); if (tiles[tiles.length - 1] !== t) tiles.push(t); }
  return { pts, cum, len: cum[cum.length - 1], tiles };
}
function makeLine(a, b, side, follow, maxExp) {
  const path = tilePath(a, b, netCost(side, follow), maxExp);
  if (!path) return null;
  const cost = netCost(side, false), ok = i => cost(i) <= 1.5 || i === a || i === b;
  const L = smoothLine(path, ok);
  if (side > 0 && game.walls.length && !roadThroughWalls(L, true)) return smoothLine(path, ok, 0);   // rounded corners would clip a wall: keep the sharp ones
  return L;
}
// The AI's road planner (C.A.I.S. road restructuring): the shape of the road from settlement a to settlement b that best
// serves the buildings along it. It swings over to run right past a building where that costs little, and runs
// straight where reaching one would mean a long detour. A real road bends gently, never doubling back: each swing turns
// at most 50 degrees from the way it was going, and the whole road is at most `maxLen` long. `cand`: the buildings it
// may serve, each { i, load } (load: how much hauling it brings). null when no swing is worth it.
function roadServe(a, b, side, maxLen, blds) {
  const base = () => null;
  if (side <= 0) return base();
  const C = t => [t % W + 0.5, ((t / W) | 0) + 0.5];
  const [ax, ay] = C(a), [bx, by] = C(b), dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy, len = Math.sqrt(L2);
  if (len < 6) return base();
  const ok = i => isLand(i) && sideOf(i) === side && !building[i] && depositOf[i] < 0;
  const cand = [];
  for (const { i: qi, load } of blds) {
    const q = { i: qi };
    const [qx, qy] = C(q.i), t = ((qx - ax) * dx + (qy - ay) * dy) / L2;
    if (t < 0.08 || t > 0.92) continue;
    const off = Math.abs((qx - ax) * dy - (qy - ay) * dx) / len;
    if (off < 1.6 || off > 12) continue;           // already beside the line, or too far to be worth a swing
    // the tile beside it nearest the straight line: the road passes there
    let w = -1, wd = Infinity;
    for (const [ex, ey] of D8) {
      const x = (q.i % W) + ex, y = ((q.i / W) | 0) + ey;
      if (!inb(x, y) || !ok(idx(x, y))) continue;
      const d = Math.abs((x + 0.5 - ax) * dy - (y + 0.5 - ay) * dx) / len;
      if (d < wd) { wd = d; w = idx(x, y); }
    }
    if (w >= 0) cand.push({ w, t, off, load });
  }
  if (!cand.length) return base();
  const turnOk = pts => {                          // gentle bends only, and not too much longer than straight
    let tot = 0;
    for (let k = 1; k < pts.length; k++) tot += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (tot > maxLen * 0.97) return false;
    for (let k = 1; k < pts.length - 1; k++) {
      const a1 = Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]), a2 = Math.atan2(pts[k + 1][1] - pts[k][1], pts[k + 1][0] - pts[k][0]);
      let d = Math.abs(a2 - a1); if (d > Math.PI) d = 2 * Math.PI - d;
      if (d > 0.87) return false;
    }
    return true;
  };
  const way = [{ t: 0, p: [ax, ay], w: a }, { t: 1, p: [bx, by], w: b }];
  // the most worthwhile first: close to the line, and busy
  cand.sort((p, q) => p.off / p.load - q.off / q.load);
  for (const c of cand) {
    const k = way.findIndex(x => x.t > c.t), P = way[k - 1].p, N = way[k].p, Q = C(c.w);
    const extra = Math.hypot(Q[0] - P[0], Q[1] - P[1]) + Math.hypot(N[0] - Q[0], N[1] - Q[1]) - Math.hypot(N[0] - P[0], N[1] - P[1]);
    if (extra > c.off * 3 * c.load) continue;       // a hauler's trips off-road (5x slower) would cost less than the swing
    const trial = [...way.slice(0, k), { t: c.t, p: Q, w: c.w }, ...way.slice(k)];
    if (!turnOk(trial.map(x => x.p))) continue;
    way.splice(k, 0, { t: c.t, p: Q, w: c.w });
  }
  if (way.length === 2) return base();
  // each stretch between swings laid like any road, then the corners rounded off a little
  const cost = netCost(side, false), okS = i => cost(i) <= 1.5;
  let pts = [];
  for (let k = 0; k < way.length - 1; k++) {
    const path = tilePath(way[k].w, way[k + 1].w, netCost(side, true), 12000);
    if (!path) return base();
    const seg = smoothLine(path, i => okS(i) || i === way[k].w || i === way[k + 1].w).pts;
    pts.push(...(k ? seg.slice(1) : seg));
  }
  for (let it = 0; it < 3; it++) pts = pts.map((p, k) => (k === 0 || k === pts.length - 1 ? p : [(pts[k - 1][0] + 2 * p[0] + pts[k + 1][0]) / 4, (pts[k - 1][1] + 2 * p[1] + pts[k + 1][1]) / 4]));
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const tiles = [];
  for (const p of pts) { const t = idx(Math.floor(p[0]), Math.floor(p[1])); if (tiles[tiles.length - 1] !== t) tiles.push(t); }
  if (tiles.some(t => !isLand(t) && !bridgeAt[t]) || cum[cum.length - 1] > maxLen) return base();
  return { pts, cum, len: cum[cum.length - 1], tiles };
}
// Roads: each settlement to its nearest neighbours of the same side (a domain of yours, or a nation), within reach.
// A road is worked out once, when it's first needed, and then stays put. Only an enemy takes it away: the stretches
// on land they conquer are torn up. If both ends are still yours, a work crew relays the gap after a while.
const roadEnemy = (side, t) => { const s2 = sideOf(t); return s2 !== 0 && (side > 0 ? s2 < 0 : s2 !== side); };
// cut a road into the pieces that aren't on enemy land (each piece keeps the road's key and side)
function cutRoad(r) {
  const pieces = [];
  let cur = null;
  for (let k = 0; k < r.pts.length; k++) {
    const [x, y] = r.pts[k], t = idx(Math.floor(x), Math.floor(y)), bad = roadEnemy(r.side, t);
    if (bad) { if (cur && cur.length >= 3) pieces.push(cur); cur = null; continue; }
    (cur || (cur = [])).push(r.pts[k]);
  }
  if (cur && cur.length >= 3) pieces.push(cur);
  return pieces.map(pts => {
    const cum = [0];
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const tiles = [];
    for (const p of pts) { const t = idx(Math.floor(p[0]), Math.floor(p[1])); if (tiles[tiles.length - 1] !== t) tiles.push(t); }
    return { pts, cum, len: cum[cum.length - 1], tiles, key: r.key, side: r.side, kind: 'road', a: r.a, b: r.b, cut: game.time, lanes: r.lanes };
  });
}
function buildRoads() {
  // 1. conquest: tear up whatever now sits on enemy land
  let changed = false;
  const kept = [];
  for (const r of roads) {
    if (!r.tiles.some(t => roadEnemy(r.side, t))) { kept.push(r); continue; }
    kept.push(...cutRoad(r)); changed = true;
  }
  roads = kept;
  // 2. new settlements: join each to its nearest neighbours once
  const have = new Map();
  for (const r of roads) { if (!have.has(r.key)) have.set(r.key, []); have.get(r.key).push(r); }
  const S = byType('settlement').filter(b => b.type === 'settlement' && sideOf(b.i) && !underway(b));
  const bySide = new Map();
  for (const b of S) { const sd = sideOf(b.i); if (!bySide.has(sd)) bySide.set(sd, []); bySide.get(sd).push(b); }
  const RC = CFG.roads;
  let budget = 40;                                 // new roads worked out per pass, so a big change can't stall a frame
  for (const [side, list] of bySide) {
    // a minimum spanning tree (every settlement joined) plus a second link where it's short
    const pos = list.map(b => [b.i % W, (b.i / W) | 0]);
    const pairs = [];
    for (let k = 0; k < list.length; k++) for (let j = k + 1; j < list.length; j++) {
      const d = Math.hypot(pos[k][0] - pos[j][0], pos[k][1] - pos[j][1]);
      if (d <= RC.max) pairs.push([d, k, j]);
    }
    pairs.sort((p, q) => p[0] - q[0]);
    const root = list.map((_, k) => k), find = k => (root[k] === k ? k : (root[k] = find(root[k])));
    const deg = list.map(() => 0), chosen = [];
    // pairs that already have a road count first, so an old road is never second-guessed
    for (const [d, k, j] of pairs) {
      const key = Math.min(list[k].i, list[j].i) + ':' + Math.max(list[k].i, list[j].i);
      if (have.has(key)) { root[find(k)] = find(j); deg[k]++; deg[j]++; }
    }
    const gone = new Set(game.noRoad || []), pk = (k, j) => Math.min(list[k].i, list[j].i) + ':' + Math.max(list[k].i, list[j].i);
    for (const [d, k, j] of pairs) {
      if (gone.has(pk(k, j))) continue;            // a road the player deleted stays deleted until they rebuild it
      if (find(k) !== find(j)) { root[find(k)] = find(j); chosen.push([k, j]); deg[k]++; deg[j]++; }
      else if (deg[k] < RC.links && deg[j] < RC.links && d < RC.max * 0.6) { chosen.push([k, j]); deg[k]++; deg[j]++; }
    }
    for (const [k, j] of chosen) {
      const a = list[k].i, b = list[j].i, key = Math.min(a, b) + ':' + Math.max(a, b);
      if (have.has(key)) continue;
      if (budget-- <= 0) { roadsDirty = true; continue; }
      const L = makeLine(a, b, side, side > 0, 12000);
      if (L && (side <= 0 || roadThroughWalls(L))) { roads.push({ ...L, key, side, kind: 'road', a, b }); have.set(key, [roads[roads.length - 1]]); changed = true; }
    }
    // 3. repairs: a road cut by an enemy whose two ends are both back in our hands is relaid after a while
    for (const [key, rs] of have) {
      const r0 = rs[0];
      if (r0.side !== side || !rs.every(r => r.cut != null) || game.time - Math.max(...rs.map(r => r.cut)) < RC.repair) continue;
      if (sideOf(r0.a) !== side || sideOf(r0.b) !== side || budget-- <= 0) continue;
      const L = makeLine(r0.a, r0.b, side, side > 0, 12000);
      if (!L || L.tiles.some(t => roadEnemy(side, t)) || (side > 0 && !roadThroughWalls(L))) continue;
      const ln = Math.max(...rs.map(r => r.lanes || 1));   // relaid as wide as it was (it used to come back one lane)
      roads = roads.filter(r => r.key !== key);
      roads.push({ ...L, key, side, kind: 'road', a: r0.a, b: r0.b, ...(ln > 1 ? { lanes: ln } : {}) });
      changed = true;
    }
  }
  // a settlement that's gone (or changed hands) leaves its roads standing: they're still roads
  if (budget > 0) roadsDirty = false;
  roadsAt = game.time;
  if (changed || !graphNet) markNet();
}
let lastSettlements = -1;
// your road and wall tiles, how hard your tiles are to take, and the network graph troops and haulers route over
function markNet() {
  NET.fill(0);
  for (const r of roads) if (r.side > 0 && !roadWorks(r)) for (const t of r.tiles) NET[t] |= 1;   // a road being rebuilt carries no one
  game.connects = game.connects.filter(c => building[c.a] && owner[c.a]);
  for (const c of game.connects) for (const t of c.tiles) if (owner[t]) NET[t] |= 1;
  // a wall stands while both its fortresses do (even in enemy hands: it may yet be won back); a breached one carries no one
  game.walls = game.walls.filter(w => building[w.a] === BLD_CODE.fort && building[w.b] === BLD_CODE.fort);
  for (const w of game.walls) if (wallState(w) !== 'breached') for (const t of w.tiles) if (owner[t]) NET[t] |= 2;
  wallBlocks();
  graphNet = null;
  markDefense();
}
// the tiles a wall is made of, with a corner tile wherever it steps diagonally (so nothing slips between two corners)
function wallSolid(w) {
  const out = [];
  for (let k = 0; k < w.tiles.length; k++) {
    const t = w.tiles[k]; out.push(t);
    const u = w.tiles[k + 1];
    if (u == null) continue;
    const x1 = t % W, y1 = (t / W) | 0, x2 = u % W, y2 = (u / W) | 0;
    if (Math.abs(x2 - x1) === 1 && Math.abs(y2 - y1) === 1) { const c = idx(x2, y1); out.push(isLand(c) ? c : idx(x1, y2)); }
  }
  return out;
}
const roadTiles = () => { const S = new Set(); for (const r of roads) if (r.side > 0) for (const t of r.tiles) S.add(t); for (const c of game.connects) for (const t of c.tiles) S.add(t); return S; };
let wallSig = '';
function wallBlocks() {
  WBLK.fill(0); WSIDE.fill(0);
  wallBlocks0();
  // wallVer (which the remembered hauler ways go by) only moves when the roads, walls or wall-side tiles really changed:
  // the network is redone often (a wall mended, a road's works ending) with the walls just as they were
  let h = 2166136261, n = 0;
  for (let i = 0; i < N; i++) if (WBLK[i] || WSIDE[i] || NET[i]) { h = Math.imul(h ^ (i * 16 + NET[i] * 4 + WBLK[i] * 2 + WSIDE[i]), 16777619); n++; }   // (roads too: they speed up the way round)
  const sig = (h >>> 0) + ':' + n + ':' + WORLD;
  if (sig !== wallSig) { wallSig = sig; wallVer++; }
}
function wallBlocks0() {
  if (!game.walls.length) return;
  let RT = null;
  for (const w of game.walls) {
    if (!w.gaps) { RT = RT || roadTiles(); w.gaps = wallSolid(w).filter(t => RT.has(t)); }   // a road already there: a gap is left for it
    if (wallState(w) === 'breached') continue;    // a breach lets everyone through
    const gaps = new Set(w.gaps);
    for (const t of wallSolid(w)) if (owner[t] && !gaps.has(t) && building[t] !== BLD_CODE.fort && (isLand(t) || bridgeAt[t])) WBLK[t] = 1;
  }
  for (const w of game.walls) {
    if (wallState(w) === 'breached') continue;
    for (const t of w.tiles) {
      const x = t % W, y = (t / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!inb(x + dx, y + dy)) continue; const u = idx(x + dx, y + dy); if (!WBLK[u] && isLand(u)) WSIDE[u] = 1; }
    }
  }
}
// a road may not run through a wall: only through a gap, or through (or right beside) one of its fortresses, the gate.
// Fortress-side crossings become gaps. false: the road would cut through the wall.
function roadThroughWalls(L, dry) {
  if (!L || !game.walls.length) return true;
  const hit = L.tiles.filter(t => WBLK[t]);
  if (!hit.length) return true;
  const atGate = t => game.walls.some(w => [w.a, w.b].some(f => building[f] === BLD_CODE.fort && Math.max(Math.abs(f % W - t % W), Math.abs(((f / W) | 0) - ((t / W) | 0))) <= 2));
  if (!hit.every(atGate)) return false;
  if (!dry) { for (const t of hit) for (const w of game.walls) if (wallSolid(w).includes(t)) { w.gaps = [...(w.gaps || []), t]; break; } wallBlocks(); }
  return true;
}
// how fast a hauler goes over a tile off the road: like everyone, plus the quick going beside a wall
const hSpeed = i => (WSIDE[i] ? Math.max(terrSpeed(i), WALL_SIDE / FLEET.car.offRoad) : terrSpeed(i));
// does the straight line from a to b cross water or (for haulers) a wall? (the tiles at both ends don't count)
function crossesBlock(ax, ay, bx, by) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 3)), a = tileAt(ax, ay), b = tileAt(bx, by);
  for (let k = 1; k < n; k++) { const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n); if (!inb(x, y)) continue; const i = idx(x, y); if (i === a || i === b) continue; if (wet(i) || WBLK[i]) return true; }
  return false;
}
function markDefense() {
  DEFM.fill(0);
  const WC = CFG.walls;
  const tech = wallDefTech();                      // your techs: troops on walls and in forts are harder to beat
  for (const b of game.buildings) {
    if (b.type !== 'fort' || !owner[b.i] || underway(b)) continue;
    const st = fortState(b);
    if (st === 'breached') continue;               // a breached fortress shelters no one
    const v = Math.min(250, WC.fortDefense * 10 * tech * (fortHas(b, 'iron') ? 1.5 : 1) * (st === 'cracked' ? 0.6 : 1));
    eachInReach(b.i, t => { if (owner[t]) DEFM[t] = Math.max(DEFM[t], v); }, WC.fortReach);
  }
  for (const w of game.walls) {
    const st = wallState(w);
    if (st === 'breached') continue;
    const v = Math.min(250, WC.defense * 10 * tech * (w.up && w.up.iron ? 2 : 1) * (st === 'cracked' ? 0.6 : 1)), side = Math.min(v, 18 * tech);
    for (const t of w.tiles) eachInReach(t, u => { if (owner[u]) DEFM[u] = Math.max(DEFM[u], u === t ? v : side); }, WC.near);
  }
}
const defenseMult = i => (DEFM[i] ? DEFM[i] / 10 : 1);
// the network as a graph: nodes where lines end or meet, edges along the lines between them
function netGraph() {
  if (graphNet) return graphNet;
  const lines = [...roads.filter(r => r.side > 0 && !roadWorks(r)), ...game.connects.map(c => ({ ...c, kind: 'road' })), ...game.walls.map(w => ({ ...w, kind: 'wall' }))];
  const ends = new Set();
  for (const L of lines) { ends.add(L.tiles[0]); ends.add(L.tiles[L.tiles.length - 1]); }
  const edges = [];
  const nodes = new Map(), node = (t, p) => { if (!nodes.has(t)) nodes.set(t, { t, x: p[0], y: p[1], adj: [] }); return nodes.get(t); };
  for (const L of lines) {
    let k0 = 0;
    for (let k = 1; k < L.pts.length; k++) {
      const t = idx(Math.floor(L.pts[k][0]), Math.floor(L.pts[k][1]));
      if (k < L.pts.length - 1 && !ends.has(t)) continue;
      const A = node(idx(Math.floor(L.pts[k0][0]), Math.floor(L.pts[k0][1])), L.pts[k0]), B = node(t, L.pts[k]);
      if (A !== B) {
        const len = L.cum[k] - L.cum[k0];
        A.adj.push({ to: B, len, L, k0, k1: k, kind: L.kind }); B.adj.push({ to: A, len, L, k0: k, k1: k0, kind: L.kind });
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let m = k0; m <= k; m++) { const p = L.pts[m]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        edges.push({ A, B, L, lo: k0, hi: k, kind: L.kind, x0, y0, x1, y1 });
      }
      k0 = k;
    }
  }
  graphNet = { nodes: [...nodes.values()], lines, edges };
  return graphNet;
}
// The quickest way from (ax, ay) to (bx, by) for something that moves at prof.off off-road, prof.road on roads
// and prof.wall along walls (0: not allowed): straight across country, or across to a road, along the network,
// and across again at the far end. { pts, spd, len (seconds) }
// ---------- goods carried overland stay on land: a stretch that would cross water goes round it ----------
const wet = i => !isLand(i) && !bridgeAt[i];
function crossesWater(ax, ay, bx, by) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
  for (let k = 1; k < n; k++) { const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n); if (inb(x, y) && wet(idx(x, y))) return true; }
  return false;
}
let landWayCache = new Map(), longWayCache = new Map();
// the way over land (and bridges) from one point to another, as corner points; null if there is none
function landWay(ax, ay, bx, by, hb = false) {
  const a = idx(clamp(Math.floor(ax), 0, W - 1), clamp(Math.floor(ay), 0, H - 1)), b = idx(clamp(Math.floor(bx), 0, W - 1), clamp(Math.floor(by), 0, H - 1));
  const key = WORLD + ':' + (a * N + b) + ':' + game.bridges.length + (hb ? 'h' + wallVer : '');
  if (landWayCache.has(key)) return landWayCache.get(key);
  if (landWayCache.size > 6000) { let k = 0; for (const old of landWayCache.keys()) { landWayCache.delete(old); if (++k >= 2000) break; } }   // full: forget the oldest third (forgetting all at once made big fleets search again and again)
  let out = null;
  if (!wet(a) && !wet(b) && landGroup(a) === landGroup(b)) {
    const cost = hb ? (i => (wet(i) || (WBLK[i] && i !== a && i !== b) ? Infinity : 1 / hSpeed(i))) : (i => (wet(i) ? Infinity : 1 / terrSpeed(i)));
    const cross = hb ? crossesBlock : crossesWater;
    // a long way round a bay or a big lake is worked out once for each 8×8 patch of starting tiles and shared by
    // everything starting there (a big fleet would otherwise search the whole coast once per hauler, for seconds)
    const blk = (((ay / 8) | 0) * 1000 + ((ax / 8) | 0)) + ':' + b + ':' + WORLD + ':' + game.bridges.length + (hb ? 'h' + wallVer : '');
    let P = null, far = longWayCache.get(blk);
    if (far && far.rep !== a && !cross(ax, ay, far.rep % W + 0.5, ((far.rep / W) | 0) + 0.5) && landGroup(far.rep) === landGroup(a)) P = far.P ? [a, ...far.P] : null;
    else {
      // one search with the long allowance: it goes step for step as the short one did, so where the short one would
      // have found the way it finds the very same way (the short try that failed first used to be wasted work)
      P = tilePath(a, b, cost, 400000);
      if (!P || asExp >= 40000) {                    // round a big lake (or no way): shared with the patch
        if (longWayCache.size > 1500) { let k = 0; for (const old of longWayCache.keys()) { longWayCache.delete(old); if (++k >= 500) break; } }
        longWayCache.set(blk, { rep: a, P });
      }
    }
    if (P) {
      const pts = P.map(t => [t % W + 0.5, ((t / W) | 0) + 0.5]), key2 = [[ax, ay]];
      let i = 0;
      const all = [[ax, ay], ...pts, [bx, by]];
      while (i < all.length - 1) {
        let j = Math.min(all.length - 1, i + 30);
        while (j > i + 1 && cross(all[i][0], all[i][1], all[j][0], all[j][1])) j--;
        key2.push(all[j]); i = j;
      }
      out = key2;
    }
  }
  landWayCache.set(key, out);
  return out;
}
// a land vehicle's route: every off-road stretch that would cross water is bent round it over land
function keepOnLand(r, prof) {
  const pts = [r.pts[0]], spd = [], via = [];
  let extra = 0, wetLeg = false;
  for (let k = 0; k < r.pts.length - 1; k++) {
    const [x0, y0] = r.pts[k], [x1, y1] = r.pts[k + 1], sp = r.spd[k];
    const cross = prof.hauler && WBLK_ANY() ? crossesBlock : crossesWater;   // haulers can't go through walls either
    const way = sp <= prof.off * 1.01 && cross(x0, y0, x1, y1) ? landWay(x0, y0, x1, y1, cross === crossesBlock) : null;
    if (way) {
      for (let m = 1; m < way.length; m++) { pts.push(way[m]); spd.push(sp); via.push(null); }
      let L = 0; for (let m = 1; m < way.length; m++) L += Math.hypot(way[m][0] - way[m - 1][0], way[m][1] - way[m - 1][1]);
      extra += (L - Math.hypot(x1 - x0, y1 - y0)) / sp;
    } else {
      if (sp <= prof.off * 1.01 && cross(x0, y0, x1, y1)) wetLeg = true;   // no way round: porters and carts don't swim (nor climb walls)
      pts.push(r.pts[k + 1]); spd.push(sp); via.push(r.via ? r.via[k] : null);
    }
  }
  return { pts, spd, via, len: r.len + Math.max(0, extra), wet: wetLeg };
}
// which stretch of land a tile is on (a bridge counts as the land it joins; -1 for water): land vehicles stay on theirs
let lgCache = { n: -1, w: -1, m: new Map() };
function landOf(t) {
  if (t < 0) return -1;
  if (lgCache.n !== game.bridges.length || lgCache.w !== WORLD) lgCache = { n: game.bridges.length, w: WORLD, m: new Map() };
  if (!isLand(t)) { if (!bridgeAt[t]) return -1; const br = game.bridges.find(b => b.tiles.includes(t)); if (!br) return -1; t = br.s; }
  const k = landmass[t];
  if (!lgCache.m.has(k)) lgCache.m.set(k, landGroup(t));
  return lgCache.m.get(k);
}
const tileAt = (x, y) => idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1));
const sameLand = (a, b) => { const g = landOf(a); return g >= 0 && g === landOf(b); };
const carLand = v => landOf(tileAt(v.x, v.y));
const carReach = (v, t) => { const g = carLand(v); return g >= 0 && g === landOf(t); };
function findRoute(ax, ay, bx, by, prof) {
  const r = findRoute0(ax, ay, bx, by, prof);
  return prof.land ? keepOnLand(r, prof) : r;
}
function findRoute0(ax, ay, bx, by, prof) {
  // `avoid`: how much a vehicle dislikes leaving the road when it picks its way (porters 1: they cut across freely;
  // self-driving haulers stay on the road to the point nearest where they're going). It sways the choice, not the speed.
  const av = prof.avoid || 1, offW = (x0, y0, x1, y1) => offTime(x0, y0, x1, y1, prof.off, !!prof.hauler) * av;
  const direct = offW(ax, ay, bx, by);
  const G = netGraph();
  const plain = { pts: [[ax, ay], [bx, by]], spd: [prof.off], len: direct };
  if (!G.nodes.length || Math.hypot(bx - ax, by - ay) < 1.5) return plain;
  const spOf = e => (e.kind === 'wall' ? prof.wall : prof.road);
  // the nearest point of each line close by: a road passing near is joined right there, not only at its ends
  const project = (x, y) => {
    const out = [];
    for (const e of G.edges) {
      if (!spOf(e) || x < e.x0 - 25 || x > e.x1 + 25 || y < e.y0 - 25 || y > e.y1 + 25) continue;
      let bk = -1, bd = Infinity;
      for (let k = e.lo; k <= e.hi; k++) { const p = e.L.pts[k], d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; bk = k; } }
      if (bk >= 0 && bd < 625) out.push({ e, k: bk, d: Math.sqrt(bd) });
    }
    return out.sort((p, q) => p.d - q.d).slice(0, 6);
  };
  const along = (e, k0, k1) => Math.abs(e.L.cum[k1] - e.L.cum[k0]) / spOf(e);
  // the 5 junctions nearest a point (nearest first; equal distances in the network's own order, as a stable sort gives)
  const near = (x, y) => {
    const top = [];
    for (const n of G.nodes) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (top.length === 5 && d >= top[4][0]) continue;
      let k = top.length; while (k > 0 && top[k - 1][0] > d) k--;
      top.splice(k, 0, [d, n]); if (top.length > 5) top.pop();
    }
    return top;
  };
  // segments: ['off', x0, y0, x1, y1] straight across country; ['line', e, k0, k1] along a road or wall
  // Dijkstra with a heap: the junction taken next is the nearest not yet done, and among equals the one that was
  // reached first (exactly the one the old one-by-one scan of the list picked)
  const dist = new Map(), prev = new Map(), done = new Set(), ord = new Map(), HD = [], HO = [], HN = [];
  const hpush = (d, o, n) => { let k = HD.length; HD.push(d); HO.push(o); HN.push(n); while (k > 0) { const p = (k - 1) >> 1; if (HD[p] < d || (HD[p] === d && HO[p] < o)) break; HD[k] = HD[p]; HO[k] = HO[p]; HN[k] = HN[p]; k = p; } HD[k] = d; HO[k] = o; HN[k] = n; };
  const hpop = () => {
    const n = HN[0], d = HD.pop(), o = HO.pop(), m = HN.pop();
    if (HD.length) {
      let k = 0;
      for (;;) { let c = 2 * k + 1; if (c >= HD.length) break; if (c + 1 < HD.length && (HD[c + 1] < HD[c] || (HD[c + 1] === HD[c] && HO[c + 1] < HO[c]))) c++; if (HD[c] > d || (HD[c] === d && HO[c] > o)) break; HD[k] = HD[c]; HO[k] = HO[c]; HN[k] = HN[c]; k = c; }
      HD[k] = d; HO[k] = o; HN[k] = m;
    }
    return n;
  };
  const relax = (n, d, p) => { if (d < (dist.get(n) ?? Infinity)) { if (!ord.has(n)) ord.set(n, ord.size); dist.set(n, d); prev.set(n, p); hpush(d, ord.get(n), n); } };
  for (const [, n] of near(ax, ay)) relax(n, offW(ax, ay, n.x, n.y), { segs: [['off', ax, ay, n.x, n.y]] });
  const PA = project(ax, ay), PB = project(bx, by);
  for (const P of PA) {
    const [px, py] = P.e.L.pts[P.k], o = offW(ax, ay, px, py);
    relax(P.e.A, o + along(P.e, P.k, P.e.lo), { segs: [['off', ax, ay, px, py], ['line', P.e, P.k, P.e.lo]] });
    relax(P.e.B, o + along(P.e, P.k, P.e.hi), { segs: [['off', ax, ay, px, py], ['line', P.e, P.k, P.e.hi]] });
  }
  for (let guard = 0; guard < 5000; guard++) {
    let u = null, ud = Infinity;
    while (HD.length) { const d = HD[0], n = hpop(); if (!done.has(n) && d === dist.get(n)) { u = n; ud = d; break; } }   // stale copies are skipped
    if (!u) break;
    done.add(u);
    for (const e of u.adj) {
      const sp = e.kind === 'wall' ? prof.wall : prof.road;
      if (!sp) continue;
      relax(e.to, ud + e.len / sp, { from: u, e });
    }
  }
  // the way off at the far end: from a junction, or from the point of a line nearest the goal
  let best = null, bt = direct;
  for (const [, n] of near(bx, by)) { const t = (dist.get(n) ?? Infinity) + offW(n.x, n.y, bx, by); if (t < bt) { bt = t; best = { n, tail: [['off', n.x, n.y, bx, by]] }; } }
  for (const Q of PB) {
    const [qx, qy] = Q.e.L.pts[Q.k], o = offW(qx, qy, bx, by);
    for (const [n, k] of [[Q.e.A, Q.e.lo], [Q.e.B, Q.e.hi]]) {
      const t = (dist.get(n) ?? Infinity) + along(Q.e, k, Q.k) + o;
      if (t < bt) { bt = t; best = { n, tail: [['line', Q.e, k, Q.k], ['off', qx, qy, bx, by]] }; }
    }
    for (const P of PA) if (P.e === Q.e) {        // on and off the same stretch of road
      const [px, py] = P.e.L.pts[P.k], t = offW(ax, ay, px, py) + along(P.e, P.k, Q.k) + o;
      if (t < bt) { bt = t; best = { head: [['off', ax, ay, px, py], ['line', P.e, P.k, Q.k], ['off', qx, qy, bx, by]] }; }
    }
  }
  if (!best) return plain;
  let segs;
  if (best.head) segs = best.head;
  else {
    const mid = [];
    let n = best.n;
    for (; prev.get(n) && prev.get(n).from; n = prev.get(n).from) { const p = prev.get(n); mid.push(['line', p.e, p.e.k0, p.e.k1]); }
    mid.reverse();
    segs = [...prev.get(n).segs, ...mid, ...best.tail];
  }
  const pts = [[ax, ay]], spd = [], via = [];
  for (const g of segs) {
    if (g[0] === 'off') { if (Math.hypot(g[3] - pts[pts.length - 1][0], g[4] - pts[pts.length - 1][1]) > 0.05) { pts.push([g[3], g[4]]); spd.push(prof.off); via.push(null); } continue; }
    const [, e, k0, k1] = g, L = e.L || e, sp = spOf(e), st = k1 > k0 ? 2 : -2;
    if (k0 === k1) continue;
    for (let k = k0 + st; st > 0 ? k < k1 : k > k1; k += st) { pts.push(L.pts[k]); spd.push(sp); via.push(L); }
    pts.push(L.pts[k1]); spd.push(sp); via.push(L);
  }
  if (pts.length < 2) return plain;
  return { pts, spd, via, len: bt };
}
// what each kind of vehicle is right now, by tech (and, for the ones that burn oil, fuel)
const roadTier = R => R.has('cais') ? 'autohauler' : R.has('batteries') && R.has('automobile') ? 'etruck' : R.has('automobile') ? 'truck' : R.has('caravans') ? 'caravan' : R.has('carriages') ? 'carriage' : R.has('horses') ? 'horse' : R.has('wheel') ? 'handcart' : 'porter';
const boatTier = R => R.has('computing') ? 'container' : R.has('petroleum') ? 'freighter' : R.has('steam') ? 'steamship' : R.has('shipbuilding') ? 'galleon' : R.has('sailing') ? 'sailboat' : 'rowboat';
// a hauler in domain C: how fast it goes on and off the road, and what it carries
function haulProf(C) {
  const t = FLEET.car.tiers[Math.max(0, fleetTarget('car'))], st = { speed: t.speed, cargo: t.cargo };
  return { off: st.speed * CFG.roads.offRoad, road: st.speed, wall: 0, cargo: st.cargo, land: true, hauler: true };
}
// troops: on foot (or horse, or truck) off-road; faster on roads, and along walls
function troopProf() {
  const u = unitStats(), R = unitTech(), WC = CFG.walls;
  let wf = WC.speed;
  for (const [t, v] of Object.entries(WC.speedTech)) if (R.has(t)) wf = Math.max(wf, v);
  const road = Math.min(80, u.speed * CFG.roads.troopRoad);
  return { off: u.speed, road, wall: road * wf };
}
// ---------- drawing ----------
function roadLook(R) {                             // dirt track, stone road (Masonry), asphalt (Automobiles)
  if (R.has('automobile')) return { edge: 'rgba(20,22,26,0.7)', fill: 'rgba(70,74,80,0.95)', w: 0.34, dash: 'rgba(242,193,78,0.85)' };
  if (R.has('masonry')) return { edge: 'rgba(60,60,58,0.6)', fill: 'rgba(176,172,160,0.95)', w: 0.3, dash: null, cobble: true };
  return { edge: 'rgba(70,50,30,0.5)', fill: 'rgba(176,140,96,0.85)', w: 0.24, dash: null };
}
function traceLine(L) {
  const z = cam.zoom, step = Math.max(1, Math.round(4 / Math.max(1, z))), P = L.pts, n = P.length;
  ctx.beginPath();
  let k0 = 0, k1 = n;                              // the points drawn: every step-th, then the last
  if (n > 40 && VIEW.x0 > -1e8) {                  // a long line: only the stretch near the screen (see setDashOff)
    const m = 3 + 40 / z, x0 = VIEW.x0 - m, x1 = VIEW.x1 + m, y0 = VIEW.y0 - m, y1 = VIEW.y1 + m, near = p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
    let first = -1, last = -1, len = 0, off = 0;
    for (let k = 0; k < n; k += step) {
      if (near(P[k])) { if (first < 0) { first = k; off = len; } last = k; }
      const q = P[Math.min(n - 1, k + step)]; len += Math.hypot(q[0] - P[k][0], q[1] - P[k][1]);
    }
    if (first < 0) return;
    if (first >= step) { first -= step; const q = P[first + step]; off -= Math.hypot(q[0] - P[first][0], q[1] - P[first][1]); }
    k0 = first; k1 = Math.min(n, last + 2 * step);
    setDashOff(off * z);
  }
  for (let k = k0; k < k1 && k < n; k += step) { const [sx, sy] = toScreen(P[k][0], P[k][1]); k === k0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy); }
  if (k1 >= n) { const [ex, ey] = toScreen(...P[n - 1]); ctx.lineTo(ex, ey); }
}
// a road under construction: bare earth, striped barriers at both ends and a works sign every few tiles along it
function drawRoadWorks(r, z) {
  const w = Math.max(1.6, z * 0.3);
  traceLine(r); ctx.strokeStyle = 'rgba(120,86,52,0.9)'; ctx.lineWidth = w; ctx.stroke();
  traceLine(r); ctx.setLineDash([Math.max(3, z * 0.5), Math.max(3, z * 0.5)]); ctx.strokeStyle = 'rgba(242,140,40,0.95)'; ctx.lineWidth = Math.max(1, w * 0.35); ctx.stroke(); ctx.setLineDash([]);
  const step = Math.max(3, Math.round(40 / Math.max(1, z))), sz = clamp(z * 1.1, 9, 26);
  for (let k = 0; k < r.pts.length; k += step * 2) {
    const [sx, sy] = toScreen(...r.pts[k]);
    if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) continue;
    // a little road-works sign: an orange triangle with a digger's spade, on a barrier
    ctx.save(); ctx.translate(sx, sy - sz * 0.35);
    ctx.fillStyle = '#2b2f36'; ctx.fillRect(-sz * 0.05, 0, sz * 0.1, sz * 0.45);
    ctx.beginPath(); ctx.moveTo(0, -sz * 0.5); ctx.lineTo(sz * 0.48, sz * 0.3); ctx.lineTo(-sz * 0.48, sz * 0.3); ctx.closePath();
    ctx.fillStyle = '#f28c28'; ctx.fill(); ctx.lineWidth = Math.max(1, sz * 0.07); ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#1c1f24'; ctx.beginPath(); ctx.arc(-sz * 0.06, -sz * 0.08, sz * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-sz * 0.14, 0, sz * 0.2, sz * 0.18); ctx.fillRect(sz * 0.04, sz * 0.02, sz * 0.18, sz * 0.05);
    ctx.restore();
  }
  for (const end of [0, r.pts.length - 1]) {       // striped barriers where it's closed
    const [sx, sy] = toScreen(...r.pts[end]), bw = clamp(z * 1.2, 10, 30), bh = bw * 0.28;
    ctx.save(); ctx.translate(sx, sy);
    ctx.fillStyle = '#fff'; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.fillStyle = '#e0452f'; for (let k = 0; k < 4; k++) ctx.fillRect(-bw / 2 + k * bw / 4, -bh / 2, bw / 8, bh);
    ctx.strokeStyle = '#2b2f36'; ctx.lineWidth = 1; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.restore();
  }
  if (z >= 3) { const m = r.pts[(r.pts.length / 2) | 0], [sx, sy] = toScreen(...m); pill(sx, sy + Math.max(14, z * 0.9), `Road works · open in ${Math.ceil(r.works - game.time)} s`, { size: 10, fg: '#f2a14e' }); }
}
function drawRoads(z) {
  if (z < 1) return;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const groups = new Map();
  const look = side => side > 0 ? roadLook(game.research.done) : roadLook(game.nations[-side - 1].R);
  for (const r of roads) { if (roadWorks(r) || !lineSeen(r, z)) continue; const k = r.side > 0 ? 'me' : 'n' + r.side; if (!groups.has(k)) groups.set(k, { L: look(r.side), lines: [] }); groups.get(k).lines.push(r); }
  if (game.connects.length) { if (!groups.has('me')) groups.set('me', { L: look(1), lines: [] }); for (const r of game.connects) if (lineSeen(r, z)) groups.get('me').lines.push(r); }
  for (const { L, lines } of groups.values()) {
    const w0 = Math.max(1.4, z * L.w), w = w0;
    for (const pass of [0, 1]) {
      for (const r of lines) { const w = w0 * [1, 1, 1.75, 2.45][r.lanes || 1]; traceLine(r); ctx.strokeStyle = pass ? L.fill : L.edge; ctx.lineWidth = pass ? w : w + Math.max(1.4, z * 0.1); ctx.stroke(); }
    }
    if (z >= 2.5) for (const r of lines) if ((r.lanes || 1) > 1) { traceLine(r); ctx.setLineDash([z * 0.3, z * 0.3]); ctx.lineWidth = Math.max(1, z * 0.05); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.stroke(); ctx.setLineDash([]); if (r.lanes >= 3) { traceLine(r); ctx.lineWidth = Math.max(1.4, z * 0.08); ctx.strokeStyle = 'rgba(242,193,78,0.9)'; ctx.setLineDash([z * 0.9, z * 0.25]); ctx.stroke(); ctx.setLineDash([]); } }   // the centre line (a highway: a gold one)
    if (L.dash && z >= 4) for (const r of lines) { traceLine(r); ctx.setLineDash([z * 0.35, z * 0.45]); ctx.lineWidth = Math.max(1, z * 0.04); ctx.strokeStyle = L.dash; ctx.stroke(); ctx.setLineDash([]); }
    if (L.cobble && z >= 6) for (const r of lines) { traceLine(r); ctx.setLineDash([z * 0.08, z * 0.14]); ctx.lineWidth = w * 0.55; ctx.strokeStyle = 'rgba(120,116,106,0.5)'; ctx.stroke(); ctx.setLineDash([]); }
  }
  for (const r of roads) if (roadWorks(r) && lineSeen(r, z)) drawRoadWorks(r, z);
  drawRoadSel(z);
  // walls: thick stone, with battlements up close (concrete once you have Electricity)
  if (game.walls.length) {
    const concrete = game.research.done.has('electricity');
    for (const wl of game.walls) if (lineSeen(wl, z)) drawWallLine(wl, z);
  }
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
  // the nations' roads have a little traffic of their own, to look lived in (yours carry real haulers)
  if (z < 2.5) return;
  for (const r of roads) {
    if (r.side > 0 || r.len < 4 || !lineSeen(r, z)) continue;
    const u = (game.time * 3 / r.len + hash2(r.a % 9973, r.b % 9973, 81)) % 2, d = (u >= 1 ? 2 - u : u) * r.len;
    let k = 0;
    while (k < r.cum.length - 1 && r.cum[k] < d) k++;
    const [sx, sy] = toScreen(...r.pts[k]);
    if (sx < -20 || sy < -20 || sx > cw + 20 || sy > ch + 20) continue;
    const spr = roadTier(game.nations[-r.side - 1].R), size = Math.max(10, z * 1.0);
    ctx.save(); ctx.translate(sx, sy); if (u >= 1) ctx.scale(-1, 1);
    if (RAS[spr]) ctx.drawImage(RAS[spr][size * dpr > 44 ? 0 : 1], -size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

// ---------- settlements: the land holds the capacity, a settlement unlocks what's in its reach ----------
const servStamp = new Int32Array(N), servD = new Uint16Array(N), servBy = new Int32Array(N);
let servN = 0;
// landVer goes up whenever any tile changes hands or its ground changes (paintTerr / repaintTile, which every such change
// calls, and the relabelling when territories merge). With it and the settlement list unchanged, a recount of the land
// would come out exactly as last time, so recomputeLand reuses it (shells and building work recount often).
let landVer = 0, landKey = null;
const sideOf = i => (owner[i] ? countryOf[i] + 1 : -aiOf[i]);        // whose land a tile is: +country, -nation, 0 nobody
// how fast you can go over a tile, off the network: mountains and ice are slow going (roads and walls are full speed)
const terrSpeed = i => NET[i] || bridgeAt[i] ? 1 : biome[i] === MOUNTAIN ? CFG.terrainSpeed.mountain : biome[i] === POLAR ? CFG.terrainSpeed.polar : 1;
// seconds to go straight across country from a to b at `off` tiles/s, slowed by the ground on the way
function offTime(ax, ay, bx, by, off, hauler = false) {
  const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.min(120, Math.ceil(len))), spf = hauler ? hSpeed : terrSpeed;
  let t = 0;
  for (let k = 0; k < n; k++) {
    const f = (k + 0.5) / n, x = Math.floor(ax + (bx - ax) * f), y = Math.floor(ay + (by - ay) * f);
    t += len / n / (off * (inb(x, y) ? spf(idx(x, y)) : 1));
  }
  return t;
}
const landCapAt = i => (CFG.landCap[BIOME_KEY[biome[i]]] || 0) * (biome[i] === GRASS ? 1 : worldCap());   // off home: only domes and green land hold many
const isServed = i => servStamp[i] === servN;
// the offsets of the tiles within R, in the order the loops below always went over them (worked out once for each R)
const reachOffs = new Map();
function reachOf(R) {
  let o = reachOffs.get(R);
  if (o) return o;
  const L = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d2 = dx * dx + dy * dy; if (d2 <= R * R) L.push(dx, dy, d2); }
  o = Float64Array.from(L);
  reachOffs.set(R, o);
  return o;
}
function eachInReach(i, fn, R = CFG.settlement.reach) {             // every tile within R (a settlement's reach, by default) of tile i
  const cx = i % W, cy = (i / W) | 0, o = reachOf(R);
  for (let k = 0; k < o.length; k += 3) {
    const x = cx + o[k], y = cy + o[k + 1];
    if (x >= 0 && y >= 0 && x < W && y < H) fn(y * W + x, o[k + 2]);
  }
}
// Each owned land tile goes to the nearest settlement of the same country (or nation) within reach;
// a settlement's `base` is the capacity of the land it ends up with.
function recomputeLand() {
  const S = byType('settlement').filter(b => b.type === 'settlement'), o = reachOf(CFG.settlement.reach), no = o.length;
  const K = landKey, same = K && K.owner === owner && K.ver === landVer && K.blds === game.buildings && K.n === S.length && K.bv === bldVer && K.tv === typeVer;
  if (same) S.forEach(b => { b.base = b._lb; b.tiles = b._lt; b._n = -1; });
  else {
  servN++;
  S.forEach((b, k) => {
    const side = sideOf(b.i);
    b.base = 0; b.tiles = 0; b._n = -1;
    if (!side) return;
    const cx = b.i % W, cy = (b.i / W) | 0;        // (eachInReach, written out: this runs for every settlement on every recount)
    for (let q = 0; q < no; q += 3) {
      const x = cx + o[q], y = cy + o[q + 1];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = y * W + x, d2 = o[q + 2];
      if (sideOf(t) !== side || !isLand(t)) continue;
      if (servStamp[t] !== servN || d2 < servD[t]) { servStamp[t] = servN; servD[t] = d2; servBy[t] = k; }
    }
  });
  S.forEach((b, k) => {
    if (sideOf(b.i)) {
      const cx = b.i % W, cy = (b.i / W) | 0;
      for (let q = 0; q < no; q += 3) {
        const x = cx + o[q], y = cy + o[q + 1];
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const t = y * W + x;
        if (servStamp[t] === servN && servBy[t] === k) { b.base += landCapAt(t); b.tiles++; }
      }
    }
    b._lb = b.base; b._lt = b.tiles;
  });
  landKey = { owner, ver: landVer, blds: game.buildings, n: S.length, bv: bldVer, tv: typeVer };
  }
  S.forEach(b => {
    if (WORLD && owner[b.i] && !terraOf().done) b.base += WORLDS[WORLD].dome;   // off home, every settlement is a dome: room inside it
    b.full = b.base;                                 // what it would hold undamaged
    if (b.dmg) b.base *= Math.max(0, 1 - b.dmg / hpOf(b));
  });
  game.landDirty = false;
  roadsDirty = true;
}
// what a settlement holds right now: the part above `powerAbove` only counts as far as its country has power
function settlementCap(b) {
  const T = CFG.settlement.powerAbove, base = b.base || 0;
  if (base <= T || !owner[b.i]) return base;
  const c = countryAt(b.i);
  return T + (base - T) * (c ? c.sat : 1);
}
function levelOfCap(cap) {
  const L = CFG.settlement.levels;
  let k = 0;
  while (k + 1 < L.length && cap >= L[k + 1].cap) k++;
  return k;
}
const settlementLevel = b => levelOfCap(settlementCap(b));
// hits a building can take; a settlement's toughness goes by the size it would be undamaged
const hpOf = b => (b.type === 'fort' ? fortMax(b) : b.type === 'settlement' ? CFG.hp.settlement[levelOfCap(b.full ?? b.base ?? 0)] : CFG.hp.other);
// a settlement shelled down to nothing is a ruin: it stays on the map, houses nobody, and isn't worth another shell until it mends
const isRuin = b => b.type === 'settlement' && hpOf(b) - (b.dmg || 0) < 1;
// what a new settlement on tile i would add: the land in reach that nothing serves yet (and how much is already taken)
function settlementGain(i) {
  marksHere();
  const side = sideOf(i);
  let gain = 0, fresh = 0, shared = 0;
  if (side) eachInReach(i, t => {
    if (sideOf(t) !== side || !isLand(t)) return;
    if (isServed(t)) shared++; else { fresh++; gain += landCapAt(t); }
  });
  return { gain, fresh, shared };
}

// ---------- collectors: each works the deposit tiles within its reach ----------
const HARVESTS = { cabin: ['forest'], camp: ['stone', 'iron', 'gold', 'uranium', 'cobalt'], derrick: ['oil'], rig: ['forest', 'stone', 'iron', 'gold', 'oil', 'uranium', 'cobalt'], refinery: ['silicon'],
  farm: ['wheat'], farm2: ['wheat'], farm3: ['wheat'] };
const harvStamp = new Int32Array(N), harvD = new Uint16Array(N), harvBy = new Int32Array(N);
let harvN = 0;
// the served/worked marks above are one set, shared by every world: which world they were last worked out for
let stampWorld = 0;
function marksHere() { if (stampWorld !== WORLD) recomputeBuildings(); }   // call before reading them for the world in hand
const isHarvested = i => harvStamp[i] === harvN;
// can a collector of this type work tile t? `side` is whose land it stands on (see sideOf): yours or a nation's
const harvestable = (t, side, kinds) => hasDep(t) && sideOf(t) === side && kinds.includes(deposits[depositOf[t]].type) && (!scarN || WORLD || SCAR[t] !== 2 || deposits[depositOf[t]].type !== 'forest');   // (a burnt forest gives no wood until it grows back)
// Every deposit tile goes to the nearest collector that can work it. For your countries the counts land in the
// country's totals (people-run and rig-run separately) and on the collector itself (b.work, for the hover text).
// Nations mine the same way; all that matters for them is how many iron tiles they work.
function recomputeHarvest() {
  harvN++;
  const R = CFG.collectorReach, list = game.buildings.filter(b => HARVESTS[b.type] && sideOf(b.i) && !underway(b));
  if (!WORLD) for (const n of game.nations) n.ironTiles = 0;   // the nations' mines are counted at home (another world's recount must not zero them)
  list.forEach((b, k) => {
    const side = sideOf(b.i), kinds = HARVESTS[b.type];
    b.work = depBox(); b.sample = [];             // a few of the tiles it works, for its workers to walk out to
    eachInReach(b.i, (t, d2) => {
      if (!harvestable(t, side, kinds)) return;
      if (harvStamp[t] !== harvN || d2 < harvD[t]) { harvStamp[t] = harvN; harvD[t] = d2; harvBy[t] = k; }
    }, R);
  });
  list.forEach((b, k) => {
    const mine = owner[b.i], pw = mine ? game.countries[countryOf[b.i]].pw : null, into = mine ? (b.type === 'rig' ? pw.rigDep : pw.colDep) : null;
    eachInReach(b.i, t => {
      if (harvStamp[t] !== harvN || harvBy[t] !== k || depositOf[t] < 0) return;
      const kind = deposits[depositOf[t]].type;
      b.work[kind]++;
      if (b.sample.length < 6 && (b.work[kind] * 7) % 5 < 2) b.sample.push(t);
      if (mine) { into[kind] += kind === 'wheat' && biome[t] === DESERT ? DESERT_WHEAT.harvest : 1; if (kind === 'wheat') pw.fields += CFG.buildings[b.type].farm || 1; }
      else if (kind === 'iron' && !WORLD) game.nations[aiOf[b.i] - 1].ironTiles++;
    }, R);
  });
}
// what a new collector of this type on tile i would work: tiles nobody works yet, by kind, and tiles already taken
function harvestGain(i, type) {
  marksHere();
  const side = sideOf(i), kinds = HARVESTS[type], fresh = depBox();
  let shared = 0;
  if (side) eachInReach(i, t => {
    if (!harvestable(t, side, kinds)) return;
    if (isHarvested(t)) shared++; else fresh[deposits[depositOf[t]].type]++;
  }, CFG.collectorReach);
  return { fresh, shared };
}

// every deposit tile of the world in hand, in one flat list (made again whenever a deposit gains or loses tiles):
// counting your deposit tiles went through every deposit's own list each time, which on a big map is a lot of lists
const depFlats = new WeakMap();
function depositTiles() {
  let F = depFlats.get(deposits), ok = !!F && F.tl.length === deposits.length;
  for (let k = 0; ok && k < deposits.length; k++) { const d = deposits[k]; if (F.tl[k] !== d.tiles || F.lens[k] !== d.tiles.length || F.kinds[k] !== d.type) ok = false; }
  if (ok) return F;
  let n = 0;
  for (const d of deposits) n += d.tiles.length;
  F = { tl: deposits.map(d => d.tiles), lens: deposits.map(d => d.tiles.length), kinds: deposits.map(d => d.type), flat: new Int32Array(n), type: new Array(n) };
  let j = 0;
  for (const d of deposits) for (const t of d.tiles) { F.flat[j] = t; F.type[j++] = d.type; }
  depFlats.set(deposits, F);
  return F;
}
function recomputeBuildings() {
  recomputeLand();
  for (const c of game.countries) { c.capBase = 0; c.ownedDep = depBox(); c.pw = newPower(); c.geo.port = 0; }
  for (const b of game.buildings) {
    if (!owner[b.i] || underway(b)) continue;      // an AI nation's building, or one still being built
    const def = CFG.buildings[b.type], c = game.countries[countryOf[b.i]];
    if (b.type === 'settlement') {
      const T = CFG.settlement.powerAbove;
      c.capBase += Math.min(b.base, T); c.pw.capPow += Math.max(0, b.base - T);
      if (b.base > T) c.pw.need += CFG.settlement.cityUse;
      const lvl = settlementLevel(b);              // tell the player when one grows up (not on the first look, and never twice)
      if (b.peak !== undefined && lvl > b.peak && game.started) {
        floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, `Now a ${CFG.settlement.levels[lvl].name}`, '#f2c14e');
      }
      b.peak = Math.max(b.peak ?? lvl, lvl);
    }
    if (def.use && !(b.type === 'chipfab' && b.halt) && !(b.type === 'rocketfab' && fabOff())) c.pw.need += def.use;   // a chip or rocket factory switched off or paused draws nothing
    if (b.type === 'computer') c.pw.compMW += COMP[b.lvl || 0].mw;   // the computer itself is exempt from its own saving
    const zap = b.zapped > game.time;             // struck by lightning: out for half a minute
    if (b.type === 'granary' && !underway(b)) c.pw.granaries = (c.pw.granaries || 0) + 1;
    if (b.type === 'burner' && !zap) c.pw.burners++;
    if (b.type === 'solar' && !zap) c.pw.solar++;
    if (b.type === 'receiver' && !zap) c.pw.receivers++;
    if (b.type === 'oilplant' && !zap) c.pw.oilplants++;
    if (b.type === 'reactor' && !zap) c.pw.reactors++;
    if (def.workers) c.pw.workers += def.workers;
    if (b.type === 'port') c.geo.port++;
  }
  recomputeHarvest();
  for (const c of game.countries) c.cap = c.capBase + c.pw.capPow * c.sat;
  for (const c of game.countries) if (c.alive && c.tiles) retitle(c, !game.started);
  const DT = depositTiles();
  for (let j = 0; j < DT.flat.length; j++) { const t = DT.flat[j]; if (owner[t] && depositOf[t] >= 0) game.countries[countryOf[t]].ownedDep[DT.type[j]]++; }
  recomputeNations();
  game.bldDirty = false; stampWorld = WORLD;
  roadsDirty = true;                               // settlements or land changed: the roads are checked again (at most once a second)
  markDefense();
}

