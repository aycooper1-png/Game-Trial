'use strict';
// Game Trial · js/70-brain.js · 2.0: the Matrioshka Brain (four shells round your Sun, and "that was only a thought"), and nuclear weapons in the hands of other nations.
// Part 70 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// ---------- the Matrioshka Brain ----------
// Owner's design (techs.html): four shells, each 2,000 silicon, 1,500 chips and 1,000 iron; you choose which comes first; each takes
// over one part of the realm for good; the star gives no more power (a quarter less with every shell). With all four, once every 20
// minutes the last 3 minutes never happened (in games played alone; it goes back to a copy of the game kept in memory).
// game.more.brain = { S: { hand, shield, garden, loom: loads delivered (5 = done) }, now, next, used }
// =====================================================================================================
const BRAIN = { cost: { silicon: 2000, chips: 1500, iron: 1000 }, loads: 5, every: 40, back: 180, again: 1200, keep: 20 };
const SHELLS = {
  hand: ['The Hand', 'Every mine, farm and factory on every world works a quarter faster.', '✋'], shield: ['The Shield', 'Every wall, fort and warship is a fifth stronger, and your garrisons are never surprised.', '🛡'],
  garden: ['The Garden', 'Terraforming goes twice as fast, and harsh worlds lose their penalties.', '🌿'], loom: ['The Loom', 'Buildings, rockets and megaprojects go up twice as fast.', '🧵'],
};
const brainOf = () => (game.more && game.more.brain) || null;
const shellOn = k => { const B = brainOf(); return !!(B && (B.S[k] || 0) >= BRAIN.loads); };
const shellsDone = () => { const B = brainOf(); return B ? Object.keys(SHELLS).filter(k => (B.S[k] || 0) >= BRAIN.loads).length : 0; };
const brainAwake = () => shellsDone() === 4;
const brainSun = () => { const B = brainOf(); return B ? 1 - Object.values(B.S).reduce((a, n) => a + Math.min(n, BRAIN.loads), 0) / (4 * BRAIN.loads) : 1; };   // how much of the Sun's light is left for you
const brainMay = () => game.research.done.has('matrioshka') && dysonStage() === 'done';
function brainShell(k) {                             // an order (MP_ORDERS): this shell next
  if (!SHELLS[k] || !brainMay()) { toast(game.research.done.has('matrioshka') ? 'The shells are built from a finished Dyson swarm.' : `Needs ${TECH.matrioshka.name}.`); return false; }
  const B = brainOf() || (moreG().brain = { S: {}, now: null, next: 0, used: -1e9 }); if ((B.S[k] || 0) >= BRAIN.loads) return false; B.now = B.now === k ? null : k; B.next = game.time + 5; return true;
}
function brainStep() {                               // with the home world: a load goes up whenever a territory can spare it
  const B = brainOf(); if (!B || !B.now || game.time < B.next) return; const box = {}; for (const r in BRAIN.cost) box[r] = BRAIN.cost[r] / BRAIN.loads; let ok = false; B.why = null;
  forWorlds(() => { if (ok || !byType('pad').some(b => b.type === 'pad' && owner[b.i] && !underway(b))) return; for (const C of game.countries) if (C.alive && !missingFor(box, C)) { for (const r in box) C.res[r] -= box[r]; ok = true; return; } });
  if (!ok) { B.next = game.time + 10; B.why = 'No territory with a launch pad has 400 silicon, 300 chips and 200 iron to spare.'; return; }
  B.next = game.time + BRAIN.every / (shellOn('loom') ? 2 : 1); const k = B.now; B.S[k] = (B.S[k] || 0) + 1; visitLaunch(); if (B.S[k] < BRAIN.loads) return; B.now = null; const n = shellsDone(); game.bldDirty = true;
  notify(`${SHELLS[k][2]} ${SHELLS[k][0]} has closed`, n < 4 ? `${SHELLS[k][1]} The Sun is a little redder this evening.` : `${SHELLS[k][1]} Four shells. Far away, something enormous has opened its eyes, and it is on your side.${MP.role ? '' : ' Once every 20 minutes you may tell it that the last three minutes were only a thought.'}`, [{ label: 'The Brain', cls: 'go', act: brainOpen }], null, null, true); evLog('🧠', `${SHELLS[k][0]} closed round the Sun`);
  if (n === 4) chronAdd('The Sun went out, shell by shell, and somebody was thinking where it had been. It thought of us.', { key: 'brain' });
}
const brainMine = () => (game.more && game.more.brain && shellOn('hand') ? 1.25 : 1);
const brainGuard = () => (game.more && game.more.brain && shellOn('shield') ? 1.2 : 1);
const brainGarden = () => (game.more && game.more.brain && shellOn('garden') ? 2 : 1);
const brainLoom = () => (game.more && game.more.brain && shellOn('loom') ? 2 : 1);
// ---- "That was only a thought": copies of the game are kept in memory while the Brain is awake ----
const brainPast = []; let brainAt = 0;
function brainKeep() {
  if (!brainAwake() || MP.role || LAB || game.over || CUT.on || performance.now() - brainAt < BRAIN.keep * 1000) return; brainAt = performance.now(); const was = WORLD;
  try { useWorld(0); const d = worldSave(); d.worlds = WORLDS.map(P => (P.star ? starSaveOf(P.id) : P.id && worldData[P.id] ? onWorld(P.id, worldSave) : null)); useWorld(was); brainPast.push([game.time, JSON.stringify(d)]); while (brainPast.length > 2 && brainPast[1][0] <= game.time - BRAIN.back) brainPast.shift(); } catch (e) { useWorld(was); console.warn('the Brain forgot', e); }
}
const brainWait = () => { const B = brainOf(); return B ? Math.max(0, Math.ceil(B.used + BRAIN.again - game.time)) : 0; };
const brainReach = () => (brainPast.length ? Math.round(game.time - brainPast[0][0]) : 0);
function brainThought() {                            // back to the oldest copy (3 minutes ago), by opening the game from it
  if (!brainAwake() || MP.role || brainWait() || brainReach() < 30) return false; const d = JSON.parse(brainPast[0][1]); d.more = d.more || {}; d.more.brain = { ...d.more.brain, used: d.time }; d.savedAt = Date.now();
  try { const j = JSON.stringify(d); try { localStorage.setItem(SAVE_KEY, j.length < SAVE_PACK_AT ? j : packSave(j)); } catch (e) { localStorage.setItem(SAVE_KEY, packSave(j)); } sessionStorage.setItem('adinf_thought', String(brainReach())); } catch (e) { toast('It could not hold the thought: this browser\'s storage is full.'); return false; }
  noSave = true; const el = document.createElement('div'); el.className = 'thought'; el.textContent = 'That was only a thought.'; document.body.appendChild(el); setTimeout(() => { if (location.search) location.search = ''; else location.reload(); }, 1600); return true;
}
function brainWoke() { let s = 0; try { s = +sessionStorage.getItem('adinf_thought') || 0; sessionStorage.removeItem('adinf_thought'); } catch (e) { /* no storage */ } if (s) notify('🧠 That was only a thought', `The last ${s >= 90 ? Math.round(s / 60) + ' minutes' : s + ' seconds'} never happened. The Brain can do it again in 20 minutes.`); }
function brainOpen() {
  const B = brainOf(), rows = Object.keys(SHELLS).map(k => { const n = (B && B.S[k]) || 0, done = n >= BRAIN.loads, now = B && B.now === k; return { ic: SHELLS[k][2], name: `${SHELLS[k][0]}${done ? ' · lit' : now ? ' · being built' : ''}`, dt: SHELLS[k][1] + (now && B.why ? `<br><b>${B.why}</b>` : ''), ...(n && !done ? { prog: n / BRAIN.loads } : {}), btns: done ? [] : [{ label: now ? 'Pause' : n ? 'Go on' : 'Build', cls: now ? '' : 'go', off: !brainMay(), act: () => { brainShell(k); brainOpen(); } }] }; });
  const w = brainWait(), r = brainReach(); if (!MP.role) rows.push({ ic: '💭', name: 'That was only a thought', dt: !brainAwake() ? 'Wakes with the fourth shell: the last 3 minutes never happened.' : w ? `Again in ${Math.ceil(w / 60)} min.` : r < 30 ? 'It is still gathering its thoughts.' : `The last ${r >= 90 ? Math.round(r / 60) + ' minutes' : r + ' seconds'} never happened.`, btns: brainAwake() ? [{ label: 'Say it', cls: 'go', off: !!w || r < 30, act: () => brainThought() }] : [] });
  sheetModal('The Matrioshka Brain', brainMay() || B ? `Each shell: 2,000 silicon, 1,500 chips and 1,000 iron, in five loads. Every shell takes a quarter of the Sun's light: solar panels and the Dyson swarm give ${Math.round(brainSun() * 100)}% now.` : `Needs ${game.research.done.has('matrioshka') ? '' : 'the Matrioshka Brain technology and '}a finished Dyson swarm.`, rows);
}
function drawBrain(z) {                              // black lattice shells over the Sun, with blue threads that gather in one bright point
  const B = brainOf(); if (!B) return; const n = Object.values(B.S).reduce((a, k) => a + Math.min(k, BRAIN.loads), 0) / BRAIN.loads; if (!n) return; const [x, y] = toScreen(...sunPos()), R = SUN.r * z; if (R < 3 || x < -R * 3 || y < -R * 3 || x > cw + R * 3 || y > ch + R * 3) return; const t = game.time;
  ctx.save(); ctx.globalAlpha = Math.min(0.9, n * 0.24); const g = ctx.createRadialGradient(x, y, R * 0.2, x, y, R * 1.25); g.addColorStop(0, '#5a0c04'); g.addColorStop(0.8, '#1a0402'); g.addColorStop(1, 'rgba(10,2,2,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R * 1.25, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
  for (let k = 0; k < Math.ceil(n); k++) { const f = Math.min(1, n - k), r = R * (1.06 + k * 0.13); ctx.lineWidth = Math.max(0.8, R * 0.025); for (let q = 0; q < 7; q++) { const a = q * 0.4488 + t * 0.02 * (k % 2 ? 1 : -1), w = Math.abs(Math.cos(a)); ctx.strokeStyle = `rgba(${24 + 26 * w | 0},${26 + 24 * w | 0},${36 + 30 * w | 0},0.95)`; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.5, r * w), r, k * 0.5, 0, 6.283 * f); ctx.stroke(); } ctx.strokeStyle = 'rgba(40,42,56,0.95)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283 * f); ctx.stroke(); if (f >= 1) for (let q = 0; q < 4; q++) { const a = t * (0.5 + 0.1 * k) + q * 1.571; ctx.strokeStyle = 'rgba(110,190,255,0.8)'; ctx.lineWidth = Math.max(0.7, R * 0.012); ctx.beginPath(); ctx.arc(x, y, r, a, a + 0.5); ctx.stroke(); } }
  if (n >= 4) { ctx.globalCompositeOperation = 'lighter'; VA.glow(x, y, R * (0.45 + 0.05 * Math.sin(t * 1.5)), 'rgba(150,215,255,A)', 0.9); } ctx.restore();
}
// =====================================================================================================
// ---------- nuclear weapons in other hands ----------
// Owner (2026-12-24): every real nation, never the grey ones, can in time unlock them, the same way as you. They research them by the
// same rules. On Peaceful nobody starts a war, so nobody has a reason to use one. (When they do, and that you are warned a minute ahead, is the AI's.)
// n.nk = { next, aim: { x, y, silo, at } }
// =====================================================================================================
const NNUKE = { warn: 60, again: 900, iron: 60, uranium: 25, make: 0.12, first: 300 };
function nukeWill(n) {                               // how ready a king is to use one against you (0 = not at all)
  if (n.dumb || n.human || !n.alive || !n.hostile || !MODE().war || !n.R.has('nukes') || treaty('truce', n.id)) return 0; const S = game.style || {}, hit = n.nk && n.nk.hit, land0 = n.nk && n.nk.land || n.tiles, down = 1 - n.tiles / Math.max(1, land0);
  let w = 0; if (hit) w += 1.2; if (down > 0.25) w += 0.35 + down; if (yourStrength() > 2.5 * Math.max(1, n.units * unitStats(n.R).power)) w += 0.25; w += n.pers.aggression * 0.35 * MODE().aggr; if ((S.nukes || 0) > 0) w += 0.2; if (councilOf() && councilLaw('nukeban') && !hit) w -= 0.45; return Math.max(0, w);
}
function nukeSilo(n) { return byType('silo').find(b => b.type === 'silo' && aiOf[b.i] === n.id + 1 && !underway(b) && !isRuin(b)); }
function nukeAim(n, silo) {                          // your best base or works in reach: never your last town
  const cap = vCap(), L = game.buildings.filter(b => owner[b.i] && !isRuin(b) && tileDist(b.i, silo.i % W, (silo.i / W) | 0) < CFG.weapons.missile.range); let best = null, bs = 0;
  for (const b of L) { let s = 0; const x = b.i % W, y = (b.i / W) | 0; if (cap && Math.hypot(x - cap.lx, y - cap.ly) < 14) continue; for (const q of L) if (Math.abs(q.i % W - x) < 9 && Math.abs(((q.i / W) | 0) - y) < 9) s += q.type === 'silo' ? 8 : q.type === 'base' || q.type === 'fort' ? 5 + (q.units || 0) / 40 : q.type === 'settlement' ? 3 : 1; if (s > bs) { bs = s; best = b; } } return best;
}
let nnT = 0;
function nationNukes(dt) {                           // with the home world
  nnT += dt; if (nnT < 2) return; const T = nnT; nnT = 0;
  for (const n of game.nations) {
    if (!n.alive || n.dumb || n.human) continue; const N0 = n.nk || (n.nk = { next: 0 }); if (!n.hostile) { N0.land = n.tiles; N0.war = null; if (!N0.aim) continue; } N0.war = N0.war ?? game.time; N0.land = Math.max(N0.land || 0, n.tiles); if (!n.R.has('nukes')) continue;
    n.stock.uranium = Math.min(60, (n.stock.uranium || 0) + NNUKE.make * T * (n.R.has('fission') ? 1 : 0));   // their own mines and centrifuges
    const A = N0.aim; if (A) {
      const b = buildingAt(A.silo), stop = !n.hostile || treaty('truce', n.id) ? `${n.full} has put the missile away.` : !b || b.type !== 'silo' || aiOf[A.silo] !== n.id + 1 || isRuin(b) ? 'The silo is gone, and the missile with it.' : null;
      if (stop) { N0.aim = null; N0.next = game.time + NNUKE.again; notify('☢ It will not fly', stop); continue; } if (game.time < A.at) continue; N0.aim = null; N0.next = game.time + NNUKE.again; N0.hit = 0; n.iron = Math.max(0, (n.iron || 0) - NNUKE.iron); n.stock.uranium = Math.max(0, n.stock.uranium - NNUKE.uranium);
      launchShot(b, A.x, A.y, 'missile', n, true); b.rd = 60; b.ready = game.time + 60; realmShot(A.x, A.y); notify('☢ Launched', `${n.full} has fired a nuclear missile at you.`, [{ label: 'Show me', act: () => { if (WORLD) viewWorld(0); cam.x = A.x; cam.y = A.y; } }], null, null, true, 'warn'); evLog('☢', `${n.full} fired a nuclear missile at you`, A.x, A.y, 0);
      for (const m of game.nations) if (m.alive && m !== n && !m.dumb) { addOp(m.id, n.id, councilOf() && councilLaw('nukeban') ? -45 : -20); addOp('P', m.id, 5); } if (councilOf() && councilLaw('nukeban') && !councilLaw('embargo', n.id)) councilOf().laws.push({ k: 'embargo', x: n.id, until: game.time + CNC.law }); continue;
    }
    if (game.time < N0.next || game.time - N0.war < NNUKE.first && !N0.hit || (n.iron || 0) < NNUKE.iron || n.stock.uranium < NNUKE.uranium) continue; const w = nukeWill(n); if (w < 0.6 || Math.random() > (w - 0.4) * T / 90) continue; const s = nukeSilo(n), t = s && nukeAim(n, s); if (!t) { N0.next = game.time + 60; continue; }
    N0.aim = { silo: s.i, x: t.i % W + 0.5, y: ((t.i / W) | 0) + 0.5, at: game.time + NNUKE.warn }; const sx = s.i % W, sy = (s.i / W) | 0;
    notify(`☢ ${n.short} is fuelling a nuclear missile`, `Your scouts see it: it will fly in a minute, at ${CFG.buildings[t.type].name.toLowerCase()} in ${(countryAt(t.i) || {}).short || 'your land'}. Break the silo, make peace, or trust your air defence.`, [{ label: 'The silo', act: () => { if (WORLD) viewWorld(0); cam.x = sx; cam.y = sy; } }, { label: `Talk to ${n.short}`, act: () => openDiplomacy(n) }], null, null, true, 'warn');
  }
}
function nukeStruck(m, x, y) { if (m.ai >= 0 || !m.nuke || WORLD) return; for (const n of game.nations) if (n.alive && !n.dumb && Math.hypot(n.lx - x, n.ly - y) < Math.sqrt(n.tiles) + 30 && aiOf[idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, W - 1))] === n.id + 1) { (n.nk = n.nk || { next: 0 }).hit = 1; n.nk.next = Math.min(n.nk.next || 0, game.time + 20); } }   // whoever is struck answers
function drawNukeAims(z) { if (WORLD) return; for (const n of game.nations) { const A = n.nk && n.nk.aim; if (!A) continue; const u = 1 - clamp((A.at - game.time) / NNUKE.warn, 0, 1), [x, y] = toScreen(A.x, A.y), [sx, sy] = toScreen(A.silo % W + 0.5, ((A.silo / W) | 0) + 0.5), r = Math.max(16, CFG.nuke.radius * z), p = 0.6 + 0.4 * Math.sin(performance.now() / 160); ctx.strokeStyle = `rgba(255,70,50,${p})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 5, -1.571, -1.571 + 6.283 * u); ctx.stroke(); pill(x, y, `☢ ${Math.max(0, Math.ceil(A.at - game.time))} s`, { fg: '#ffb4a6', border: '#ff4632', size: 13 }); pill(sx, sy - 14, '☢ silo', { fg: '#ffb4a6', border: '#ff4632', size: 11 }); } }
