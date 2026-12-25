'use strict';
// Game Trial · js/60-ground.js · 2.0: what comes out of the ground: geothermal plants, grow-light farms, seismographs.
// Part 60 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (2026-12-24, docs/tech-notes.md): geothermal "only ... on ice or by/on volcanos. When placed on ice it would have to
// take time to drill down ... cost a considerable amount of energy and the percentage of drilling complete should also show";
// grow-light farms "I like it, please improve the visual design"; the seismograph "should be refined and should be a separate
// tech for humans"; and for all of them "avoid ... additional complications and difficulties". So each is placed once and then
// looks after itself. (Every number below is the AI's.)
// =====================================================================================================
const GEO = { near: 3, volcMW: 25, iceMW: 15, drillMW: 20, drillS: 300 };          // tiles from a volcano; MW; seconds of drilling on full power
const GROWL = { wheat: 1.8, keep: 300 };                                           // wheat a second (a plain farm's summer); seconds the plants last in the dark
const SEISMO = { reach: 40, first: 180, every: 1200, veins: [2, 3], warn: 60, half: 0.5, keepOff: 3, total: [5, 20] };

// ---------- geothermal ----------
// what heats tile i: 'volcano' (within GEO.near tiles of one), 'ice', or null
function geoSource(i) {
  const x = i % W, y = (i / W) | 0, R = GEO.near;
  if (!WORLD) {
    if (VPART) {
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R + 1 && inb(x + dx, y + dy) && VPART[idx(x + dx, y + dy)]) return 'volcano';
    } else if (volcanoes().some(V => Math.hypot(V.x - x, V.y - y) <= R + 4)) return 'volcano';   // an older map: its volcanoes aren't part of the land
  }
  return biome[i] === POLAR ? 'ice' : null;
}
const geoReady = b => b.gp == null || b.gp >= 1;                                   // (gp: how far an ice well has got, 0 to 1)
const geoMW = b => (b.gp == null ? GEO.volcMW : b.gp >= 1 ? GEO.iceMW : 0);
// called for every working building when the territories are counted (js/09): what it gives and draws
function groundCount(b, c, zap) {
  if (b.type !== 'geoplant') return;
  if (b.gp == null && b.gsrc == null) { b.gsrc = geoSource(b.i) || 'ice'; if (b.gsrc === 'ice') b.gp = 0; }
  if (!geoReady(b)) c.pw.need += GEO.drillMW;
  else if (!zap) c.pw.geo = (c.pw.geo || 0) + geoMW(b);
}

// ---------- their step (from tick, after the ice drills; the world in hand) ----------
function groundStep(dt) {
  for (const b of byType('geoplant')) {
    if (underway(b) || !owner[b.i] || geoReady(b)) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const s = C.sat ?? 1;
    b.drilling = s > 0.05;
    b.gp = Math.min(1, (b.gp || 0) + s * dt / GEO.drillS);                         // short of power it goes slower, and waits with none: nothing is lost
    if (b.gp >= 1) {
      b.drilling = false; b.gburst = game.time; game.bldDirty = true;
      floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1.5, `Heat! ${GEO.iceMW} MW, for ever`, '#8fe0ff');
    }
  }
  for (const b of byType('growfarm')) {
    b.lit = false;
    if (underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive) continue;
    const s = C.sat ?? 1;
    b.lit = s > 0.05;
    b.dark = b.lit ? 0 : (b.dark || 0) + dt;                                       // the plants keep for five minutes; after that they have to grow back
    if (b.dark > GROWL.keep) b.grown = 0;
    if (!b.lit) continue;
    b.grown = Math.min(1, (b.grown ?? 1) + dt / 60);
    if (!b.buf) b.buf = {};
    if (boxSum(b.buf) >= yardCapacity(b)) { b.full = true; b.stopFull = yardStopped(b, C); if (b.stopFull) { C.stopMW += CFG.buildings.growfarm.use; b.lit = false; } else pingYard(C, b); continue; }
    const rate = GROWL.wheat * s * b.grown * (C.staff ?? 1) * (1 + ((C.fx && C.fx.wheat) || 0));
    b.buf.wheat = (b.buf.wheat || 0) + rate * dt; C.prod.wheat += rate;
    if (boxSum(b.buf) >= yardCapacity(b)) { b.full = true; pingYard(C, b); }
  }
  for (const b of byType('seismo')) {
    if (underway(b) || !owner[b.i]) continue;
    const C = countryAt(b.i);
    if (!C || !C.alive || (C.sat ?? 1) < 0.3) continue;                            // without power the needle stands still
    if (!seismoLeft(b)) continue;
    b.ear = (b.ear || 0) + dt;
    if (b.ear < (b.finds ? SEISMO.every : SEISMO.first)) continue;
    b.ear = 0; b.finds = (b.finds || 0) + 1;
    seismoFind(b);
  }
}

// ---------- the seismograph ----------
const seismoOn = b => !underway(b) && owner[b.i] && ((countryAt(b.i) || {}).sat ?? 1) >= 0.3;
const seismoHears = (x, y) => byType('seismo').some(b => seismoOn(b) && Math.hypot(b.i % W + 0.5 - x, ((b.i / W) | 0) + 0.5 - y) <= SEISMO.reach);
// 2.0.4 (owner: "randomly 5-20 mines"): so many veins each seismograph finds in all, by its place; then it only listens for earthquakes
const seismoMost = b => SEISMO.total[0] + Math.floor(hash2(b.i % 9973, SEED % 9973, 61) * (SEISMO.total[1] - SEISMO.total[0] + 1));
const seismoLeft = b => Math.max(0, seismoMost(b) - (b.veins ?? (b.finds || 0) * 2));   // (one from before: two a find)
// it marks a few veins of ore on open ground in its circle (yours, or nobody's), and tells you once
function seismoFind(b) {
  const bx = b.i % W, by = (b.i / W) | 0, kinds = (WORLD ? WORLDS[WORLD].deps || [] : ['iron', 'stone', 'gold', 'silicon', 'cobalt', 'uranium'])
    .filter(k => ['iron', 'stone', 'gold', 'silicon', 'cobalt', 'uranium'].includes(k) && resKnown(DEP_RES[k]));
  if (!kinds.length) return;
  const w8 = { iron: 4, stone: 2, gold: 2, silicon: 1.5, cobalt: 1.5, uranium: 1 }, C = countryAt(b.i), found = [];
  const ok = i => isLand(i) && biome[i] !== POLAR && biome[i] !== MOUNTAIN && biome[i] !== ICE && depositOf[i] < 0 && !building[i] && !NET[i] && !WBLK[i] && (!owner[i] || countryAt(i) === C) && !sideTaken(i);
  b.veins = b.veins ?? Math.max(0, (b.finds || 1) - 1) * 2;
  let want = Math.min(seismoLeft(b), SEISMO.veins[0] + (Math.random() < 0.5 ? 1 : 0)), tries = 200;
  while (want > 0 && tries-- > 0) {
    const a = Math.random() * 6.283, r = SEISMO.keepOff + Math.sqrt(Math.random()) * (SEISMO.reach - 6), x = Math.floor(bx + Math.cos(a) * r), y = Math.floor(by + Math.sin(a) * r);
    if (!inb(x, y) || !ok(idx(x, y)) || found.some(f => Math.hypot(f.x - x, f.y - y) < 10)) continue;
    const seen = new Set([idx(x, y)]), run = [idx(x, y)], n = 6 + Math.floor(Math.random() * 6);
    for (let k = 0; k < run.length && run.length < n; k++) for (const [dx, dy] of DIRS4) { const u = (run[k] % W) + dx, v = ((run[k] / W) | 0) + dy; if (!inb(u, v) || run.length >= n || Math.random() < 0.3) continue; const t = idx(u, v); if (!seen.has(t) && ok(t)) { seen.add(t); run.push(t); } }
    if (run.length < 4) continue;
    let q = Math.random() * kinds.reduce((s, k) => s + w8[k], 0), type = kinds[0];
    for (const k of kinds) { q -= w8[k]; if (q <= 0) { type = k; break; } }
    addDeposit(type, run); for (const t of run) repaintTile(t);
    CL.deps.push([WORLD, type, run]);                                              // (kept in the save with the veins quakes lay bare)
    found.push({ x, y, type }); want--;
  }
  if (!found.length) return;
  b.veins += found.length;
  game.bldDirty = true;
  b.marks = found.map(f => [f.x, f.y]); b.markAt = game.time;
  const w = WORLD, names = [...new Set(found.map(f => f.type))].join(' and ');
  notify('🪨 The needle heard something', `Your seismograph found ${found.length} hidden vein${found.length > 1 ? 's' : ''} of ${names} in the rock around it. Mine them like any other.${seismoLeft(b) ? '' : ' That was the last of it: from now on it only listens for earthquakes.'}`,
    [{ label: 'Show me', act: () => { if (WORLD !== w) viewWorld(w); cam.anim = null; cam.x = found[0].x + 0.5; cam.y = found[0].y + 0.5; cam.zoom = Math.max(cam.zoom, 9); } }]);
}
// land another nation holds is not searched
const sideTaken = i => !!nationAt(i);

// ---------- on the map ----------
const GROUND_ART = { geoplant: 1, growfarm: 1, seismo: 1 };
function drawGround(b, z) {
  const x = b.i % W + 0.5, y = ((b.i / W) | 0) + 0.5, [sx, sy] = toScreen(x, y), u = z * 1.25 / 32, t = game.time, h = hash2(b.i % 9973, 7, 60);
  if (sx < -z * 3 || sy < -z * 3 || sx > cw + z * 3 || sy > ch + z * 3) return;
  const puff = (px, py, n, rise, size, a, wind = 0.35) => {
    for (let k = 0; k < n; k++) { const f = (t * 0.22 + h + k / n) % 1, r = u * size * (0.5 + f * 1.8); ctx.fillStyle = `rgba(244,248,252,${a * Math.sin(Math.PI * Math.min(1, f * 1.4 + 0.08)) * (1 - f * 0.5)})`; ctx.beginPath(); ctx.arc(sx + (px + f * rise * wind + Math.sin(t * 1.1 + k * 2 + h * 9) * 1.2 * f) * u, sy + (py - f * rise) * u, r, 0, 6.283); ctx.fill(); }
  };
  if (b.type === 'geoplant') {
    if (!geoReady(b)) {                                                            // the drilling tower, its turning pipe, and the percentage
      const on = b.drilling, spin = on ? t * 5 + h * 6 : h * 6;
      ctx.save(); ctx.translate(sx, sy); ctx.scale(u, u);
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.strokeStyle = '#1a1e24'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-5.5, 5); ctx.lineTo(-1.2, -19); ctx.lineTo(1.2, -19); ctx.lineTo(5.5, 5); ctx.stroke();
      ctx.strokeStyle = '#ffb03a'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.lineWidth = 0.7; ctx.beginPath(); for (let k = 0; k < 5; k++) { const y0 = 5 - k * 4.8, w0 = 5.5 - k * 0.86, w1 = w0 - 0.86; ctx.moveTo(-w0, y0); ctx.lineTo(w1, y0 - 4.8); ctx.moveTo(w0, y0); ctx.lineTo(-w1, y0 - 4.8); } ctx.stroke();
      ctx.fillStyle = '#c9ced6'; ctx.fillRect(-0.8, -18, 1.6, 23); ctx.fillStyle = '#5f6b7d'; for (let k = 0; k < 6; k++) ctx.fillRect(-0.8 + (Math.sin(spin + k) * 0.5 + 0.5) * 0.9, -17 + k * 3.7, 0.7, 2);
      ctx.restore();
      if (on) puff(0, 5, 3 + Math.round((b.gp || 0) * 5), 9 + (b.gp || 0) * 12, 2.2, 0.25 + 0.4 * (b.gp || 0));
      if (z >= 9) pill(sx, sy + z * 0.92, `Drilling ${Math.floor((b.gp || 0) * 100)}%${on ? '' : ' · waits for power'}`, { size: 11, fg: on ? '#bfeaff' : '#ffcf8a', border: on ? '#4aa6d8' : '#c98a3a' });
      return;
    }
    const born = b.gburst != null ? Math.max(0, 1 - (t - b.gburst) / 6) : 0;       // the first white plume
    puff(-6.5, -9, 6 + Math.round(born * 8), 20 + born * 26, 3 + born * 3, 0.55);
    puff(6.5, -8, 5, 17, 2.6, 0.45);
  } else if (b.type === 'growfarm') {
    if (!b.lit) return;
    const p = 0.8 + 0.2 * Math.sin(t * 1.7 + h * 6), g = ctx.createRadialGradient(sx, sy, 0, sx, sy, u * 25);
    g.addColorStop(0, `rgba(214,92,255,${0.34 * p})`); g.addColorStop(0.45, `rgba(190,70,255,${0.15 * p})`); g.addColorStop(1, 'rgba(180,60,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(sx - u * 25, sy - u * 25, u * 50, u * 50); ctx.restore();
  } else if (seismoOn(b)) {
    const f = (t * 0.28 + h) % 1;                                                  // it listens: a soft ring goes out
    ctx.strokeStyle = `rgba(255,214,140,${0.55 * (1 - f)})`; ctx.lineWidth = Math.max(1, u * 1.1); ctx.beginPath(); ctx.ellipse(sx, sy + 6 * u, u * (6 + f * 22), u * (3 + f * 11), 0, 0, 6.283); ctx.stroke();
    if (b.marks && t - b.markAt < 25) for (const [mx, my] of b.marks) { const [qx, qy] = toScreen(mx + 0.5, my + 0.5), k = 0.5 + 0.5 * Math.sin(t * 5 + mx); ctx.strokeStyle = `rgba(255,224,130,${0.9 * (1 - (t - b.markAt) / 25)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(qx, qy, z * (1.2 + k * 0.5), 0, 6.283); ctx.stroke(); }
  }
}
// where it may stand, while you are placing one: the good ground lights up (js/31)
function groundPreview(i, type, z) {
  if (type === 'seismo') return reachRing(i, '#ffd68c', z, [5, 5], SEISMO.reach);
  if (type !== 'geoplant' || z < 2.5) return;
  const x0 = Math.max(0, Math.floor(cam.x - cw / z / 2) - 1), x1 = Math.min(W - 1, Math.ceil(cam.x + cw / z / 2) + 1), y0 = Math.max(0, Math.floor(cam.y - ch / z / 2) - 1), y1 = Math.min(H - 1, Math.ceil(cam.y + ch / z / 2) + 1);
  if ((x1 - x0) * (y1 - y0) > 40000) return;
  const k = [x0, y0, x1, y1, landVer, WORLD].join();
  if (groundPreview.k !== k) {
    groundPreview.k = k; const L = groundPreview.L = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = idx(x, y); if (owner[j] && isLand(j) && !building[j]) { const s = geoSource(j); if (s) L.push([x, y, s]); } }
  }
  for (const [x, y, s] of groundPreview.L) { const [sx, sy] = toScreen(x, y); ctx.fillStyle = s === 'ice' ? 'rgba(120,210,255,0.28)' : 'rgba(255,140,60,0.30)'; ctx.fillRect(sx, sy, z, z); }
}

// ---------- its card, and why it can't stand somewhere ----------
function groundWhy(i, type) { return type === 'geoplant' && !geoSource(i) ? 'Only on ice, or within 3 tiles of a volcano (the good ground is lit up)' : null; }
function groundCard(b, C, lines) {
  if (underway(b)) return;
  if (b.type === 'geoplant') {
    if (geoReady(b)) lines.push(`<span class="g"><b>${geoMW(b)} MW, for ever.</b></span> No fuel, no upkeep.${b.gp == null ? ' An eruption could take it.' : ''}`);
    else { const left = Math.ceil((1 - (b.gp || 0)) * GEO.drillS / Math.max(0.05, C ? C.sat ?? 1 : 1)); lines.push(`<b>Drilling to the heat: ${Math.floor((b.gp || 0) * 100)}%.</b> ${b.drilling ? `About ${left >= 60 ? Math.ceil(left / 60) + ' min' : left + ' s'} to go.` : '<span class="a">Waiting for power; it keeps its place.</span>'} The drill draws ${GEO.drillMW} MW until then, and afterwards it gives ${GEO.iceMW} MW for ever.`); }
  } else if (b.type === 'growfarm') lines.push(b.lit ? `Grows ${(GROWL.wheat * (C ? C.sat ?? 1 : 1) * (b.grown ?? 1)).toFixed(1)} wheat a second, summer and winter, drought or storm.` : b.stopFull ? 'Your stores are full: the lamps are off.' : '<span class="a">Dark: it needs 4 MW. The plants keep for five minutes.</span>');
  else if (b.type === 'seismo') lines.push(seismoOn(b) ? seismoLeft(b) ? `Listening ${SEISMO.reach} tiles around. Next search of the rock in about ${Math.max(1, Math.ceil(((b.finds ? SEISMO.every : SEISMO.first) - (b.ear || 0)) / 60))} min.${b.veins ? ` It has found ${b.veins} vein${b.veins > 1 ? 's' : ''} so far.` : ''}` : `It has found all the hidden ore here${b.veins ? `: ${b.veins} veins` : ''}. Now it only listens for earthquakes.` : '<span class="a">The needle stands still: it needs 3 MW.</span>', 'It feels an earthquake a full minute ahead, and buildings in its circle take half the damage.');
}
