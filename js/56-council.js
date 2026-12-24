'use strict';
// Game Trial · js/56-council.js · Ways to win (conquest, science, diplomacy), the race with the rivals, the World Council, joint studies, and who won a multiplayer round (1.82).
// Loaded after 55-kings.js, before game.js.

// game.more.wins = { conquest, science, diplomacy: when }, .race = the rivals' warnings given, .council, .study
const moreG = () => game.more || (game.more = {});
const realNations = () => game.nations.filter(kingly);
const soloLike = () => !MP.role || !mpRival();     // single player and co-op (one realm); Rivals has its own ending (the round, below)

// =====================================================================================================
// Ways to win (owner, 2026-12-22). Conquest is the absolute one: no rival left on the home world, a big glamorous window.
// Science (every technology, then one great work: the Dyson swarm or the Alcubierre drive) and diplomacy (every real
// nation left is your ally, protectorate or vassal, for 3 minutes) are smaller: a plain window, as conquest had before.
// (1.83, owner) "a diplomacy or science victory is not a complete victory. It's a victory condition that you can set and choose
// to make that the end goal, but defeating all the enemies is the real goal": game.more.aim = 'science' | 'diplomacy' | unset
// (conquest). Reaching one that is not your goal is a milestone (a notice); reaching your goal opens a window, where you may
// end the story there or go on to conquest.
// Each comes once, the game goes on, and one does not shut out the others. The rivals can win by science or diplomacy too,
// never on Peaceful: with warnings, and ways to stop them. (AI's choices: the 3 and 5 minutes, the rivals' 25-minute great
// work, how it is held up.)
// =====================================================================================================
const WIN = { every: 1, accord: 180, rival: 300, rivalFrom: 7200, work: 1500, back: 0.04 };
const workDone = () => { try { return dysonStage() === 'done' || (game.warp && ['ready', 'done'].includes(game.warp.stage)); } catch (e) { return false; } };
const bondOf = n => (allied('P', n.id) ? 'ally' : (game.protect || []).some(p => p.r === 'P' && p.s === n.id) ? 'protected' : null);
function winState() {
  const main = Object.keys(TECH).filter(id => !SIDE_TECH.has(id)), all = main.length, have = main.filter(id => game.research.done.has(id)).length, R = realNations(), with_ = R.filter(bondOf);
  let frac = 0; try { frac = workDone() ? 1 : Math.max(megaFrac('dyson') || 0, megaFrac('warp') || 0); } catch (e) { /* none begun */ }
  const left = game.nations.filter(n => n.alive && n.tiles > 0);
  return { all, have, work: Math.min(1, frac || 0), sci: (have / all) * 0.75 + Math.min(1, frac || 0) * 0.25, real: R.length, bonds: with_.length, dip: R.length ? with_.length / R.length : 0, left: left.length, con: 1 - left.length / Math.max(1, game.nations.length) };
}
let winNext = 0;
function stepWins(dt) {
  if (WORLD !== 0 || game.time < winNext || game.over || (LAB && !LAB.wins)) return;
  const d = Math.min(5, WIN.every + Math.max(0, game.time - winNext)); winNext = game.time + WIN.every;
  if (game.time < 60 || !game.nations.length) return;
  const M = moreG(), W3 = M.wins || (M.wins = {});
  if (game.style && game.style.won != null && W3.conquest == null && !game.nations.some(n => n.alive && n.tiles > 0)) W3.conquest = game.style.won;   // (won before 1.82)
  if (!game.debug) {
    const S = winState();
    if (W3.science == null && S.have === S.all && workDone()) winBy('science');
    const good = W3.diplomacy == null && S.real > 0 && S.bonds === S.real && soloLike();
    if (!good) M.accord = null;
    else if (M.accord == null) { M.accord = game.time; notify('🕊 The whole world stands with you', `Every nation left is your ally or under your protection. Hold it together for ${WIN.accord / 60} minutes and you reach a victory of diplomacy.`, null, null, () => councilOpen('race'), true); }
    else if (game.time - M.accord >= WIN.accord) winBy('diplomacy');
  }
  if (!mpGuest() && soloLike()) stepRace(d);
  stepCouncil();
  stepStudy();
}
const winAim = () => (game.more && game.more.aim) || 'conquest';
function setAim(kind) {
  const M = moreG(); if (kind === winAim()) return; M.aim = kind === 'conquest' ? undefined : kind;
  toast(kind === 'conquest' ? 'Your goal: conquest, the complete victory.' : `Your goal: a victory of ${kind}. Conquest stays open to you.`);
  if (kind !== 'conquest' && M.wins && M.wins[kind] != null) { councilShut(); winWindow(kind); }   // (already reached: it counts now)
  councilDraw(true);
}
function winBy(kind) {
  const M = moreG(); M.wins = M.wins || {}; if (M.wins[kind] != null) return; M.wins[kind] = game.time;
  if (kind === 'conquest') return winGrand();
  if (winAim() === kind) return winWindow(kind);
  notify(`${kind === 'science' ? '🔬 A milestone of science' : '🕊 A milestone of diplomacy'}`, `${winText(kind)} It is not the complete victory: that is conquest. You can make this your goal in Ways to win.`, null, null, () => councilOpen('race'), true);
  typeof sfx === 'function' && sfx('win');
  evLog(kind === 'science' ? '🔬' : '🕊', `You reached the ${kind} victory`);
}
function winText(kind) {
  const S = winState();
  return kind === 'science' ? `Every technology there is, all ${S.all}, and a great work to crown them: ${dysonStage() === 'done' ? 'a swarm of mirrors round your own sun' : 'an engine that folds space'}.`
    : `${S.real === 1 ? 'The last real nation left stands' : `All ${S.real} real nations left stand`} with ${cutMain().name}, as allies or under its protection.`;
}
// you reached the goal you set yourself
function winWindow(kind) {
  const left = game.nations.some(n => n.alive && n.tiles > 0);
  showModal(`<div class="md-title">${kind === 'science' ? '🔬' : '🕊'} You reached your goal: ${kind}</div><div class="md-body win-small"><div class="ws-i">${kind === 'science' ? '🔬' : '🕊'}</div><b>${winText(kind)}</b><br><br><span class="d">${left ? 'This is the goal you chose, so your story can end here. The complete victory, with no rival left, is still open.' : ''}</span></div>`,
    [{ label: left ? 'Go on to conquest' : 'Carry on', cls: 'go', act: () => { if (left) setAim('conquest'); } }, { label: 'End my story here', act: () => { evLog(kind === 'science' ? '🔬' : '🕊', `You won by ${kind}`); chronOpen(); } }]);
  typeof sfx === 'function' && sfx('win'); typeof musCue === 'function' && musCue('triumph');
}
// the great one: a window over the whole screen, your world turning in your colours, rays, confetti, and what it took
function winGrand() {
  const M = moreG(), S = game.style || {}, a = aggression(), k = a < 3 ? 0 : a < 8 ? 1 : a < 20 ? 2 : 3, live = game.countries.filter(c => c.alive), nm = cutMain().name, col = domHex(live[0] || {}) || '#2f7de1';
  const old = $('win-grand'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'win-grand'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'World conquest');
  const st = [['Time', fmtTime(game.time)], ['Rivals beaten', game.nations.filter(n => !n.alive).length], ['People', fmtNum(game.population || 0)], ['Your land', (game.ownedCount / Math.max(1, game.landTiles) * 100).toFixed(1) + '%'], ['Technologies', `${game.research.done.size} / ${Object.keys(TECH).length}`], ['Wars you began', S.wars || 0]];
  el.innerHTML = `<canvas></canvas><div class="wg-in"><div class="wg-over">World conquest</div><h1>${nm}</h1><div class="wg-sub">rules the whole world</div><p>${WIN_LINES[k](winProgress())}</p><div class="wg-st">${st.map(([q, v]) => `<div><b>${v}</b><span>${q}</span></div>`).join('')}</div><div class="wg-b"><button class="go">Carry on</button><button data-c>Your chronicle</button></div></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), bits = Array.from({ length: 150 }, (_, i) => ({ x: Math.random(), y: -Math.random(), v: 0.09 + Math.random() * 0.13, s: 4 + Math.random() * 7, a: Math.random() * 6, r: 2 + Math.random() * 4, c: ['#f2c14e', '#ffffff', col, '#ff8a6b', '#7bd389', '#ffe9ae'][i % 6] }));
  let last = performance.now(); const t0 = last, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = now => {
    if (!el.isConnected) return;
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000), e = Math.min(1, t / 1.6), k2 = 1 - Math.pow(1 - e, 3), cx = w / 2, R = Math.min(w * 0.36, h * 0.172) * (0.6 + 0.4 * k2), cy = h * 0.285; last = now;
    const bg = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.9); bg.addColorStop(0, '#4a3410'); bg.addColorStop(0.35, '#1c1a2c'); bg.addColorStop(1, '#05060c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy); g.rotate(calm ? 0 : t * 0.06);
    for (let q = 0; q < 16; q++) { g.rotate(Math.PI / 8); const L = Math.max(w, h) * 0.95 * k2, gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(255,214,120,0.34)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, -L * 0.075); g.lineTo(L, L * 0.075); g.closePath(); g.fill(); }
    g.restore();
    const gl = g.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.6); gl.addColorStop(0, 'rgba(255,220,140,0.75)'); gl.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.6, 0, 7); g.fill();
    try { g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = '#2d5f8e'; g.fillRect(cx - R, cy - R, R * 2, R * 2); const q = worldMini(); if (q) g.drawImage(q, cx - R, cy - R, R * 2, R * 2); const sh = g.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05); sh.addColorStop(0, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,10,0.62)'); g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.restore(); } catch (err) { g.restore(); }
    // the crown, coming down onto the world
    const cw2 = R * 0.95, yy = cy - R * (1.02 + (1 - k2) * 1.2), top = cw2 * 0.42; g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(255,210,110,0.9)'; g.shadowBlur = 18; const cg = g.createLinearGradient(0, yy - top, 0, yy + 8); cg.addColorStop(0, '#fff0b8'); cg.addColorStop(0.5, '#f2c14e'); cg.addColorStop(1, '#a8761a'); g.fillStyle = cg; g.beginPath(); g.moveTo(cx - cw2 / 2, yy);
    for (let q = 0; q < 5; q++) { const x = cx - cw2 / 2 + cw2 * q / 4; g.lineTo(x, yy - (q === 2 ? top * 1.25 : top)); if (q < 4) g.lineTo(x + cw2 / 8, yy - top * 0.42); } g.lineTo(cx + cw2 / 2, yy); g.quadraticCurveTo(cx, yy + cw2 * 0.13, cx - cw2 / 2, yy); g.closePath(); g.fill(); g.shadowBlur = 0;
    for (let q = 0; q < 5; q++) { const x = cx - cw2 / 2 + cw2 * q / 4; g.fillStyle = ['#d0213a', '#2f7de1', '#ffffff', '#2f7de1', '#d0213a'][q]; g.beginPath(); g.arc(x, yy - (q === 2 ? top * 1.25 : top) - 3, cw2 * 0.035 + 1.5, 0, 7); g.fill(); } g.restore();
    if (!calm) for (const p of bits) { p.y += p.v * dt; p.a += p.r * dt; if (p.y > 1.05) p.y = -0.05; g.save(); g.translate(p.x * w + Math.sin(t + p.a) * 14, p.y * h); g.rotate(p.a); g.fillStyle = p.c; const f = Math.abs(Math.cos(p.a)); g.fillRect(-p.s / 2, -p.s * 0.3 * f, p.s, p.s * 0.6 * f + 1); g.restore(); }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw); requestAnimationFrame(() => el.classList.add('show'));
  const shut = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 500); };
  el.querySelector('.go').onclick = shut; el.querySelector('[data-c]').onclick = () => { shut(); chronOpen(); };
  typeof sfx === 'function' && sfx('win'); typeof musCue === 'function' && musCue('triumph');
  evLog('🏆', 'You conquered the whole world');
}
// a small round map of the home world, with whose land is whose (made when needed)
function worldMini(px = 220) {
  return onWorld(0, () => {
    const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), im = g.createImageData(px, px), D = im.data, R = DISK.R, my = domHex(game.countries.find(q => q.alive) || {}) || '#2f7de1', rgb = [1, 3, 5].map(q => parseInt(my.slice(q, q + 2), 16) || 0);
    for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
      const wx = Math.floor(DISK.cx + (x / px * 2 - 1) * R), wy = Math.floor(DISK.cy + (y / px * 2 - 1) * R); if (!inb(wx, wy)) continue;
      const i = idx(wx, wy), b = biome[i], q = (y * px + x) * 4, base = b === OCEAN ? [45, 95, 142] : b === MOUNTAIN ? [128, 122, 114] : b === DESERT ? [214, 192, 132] : isLand(i) ? [104, 146, 78] : [226, 234, 242];
      const own = owner[i] ? rgb : aiOf[i] && game.nations[aiOf[i] - 1] ? game.nations[aiOf[i] - 1].col : null, m = own ? 0.62 : 0;
      for (let z = 0; z < 3; z++) D[q + z] = base[z] * (1 - m) + (own ? own[z] : 0) * m; D[q + 3] = 255;
    }
    g.putImageData(im, 0, 0); return (worldMini.last = c);
  });
}
{ const f = worldMini; let at = -1; worldMini = px => (f.last && performance.now() - at < 20000 ? f.last : (at = performance.now(), f.last = f(px))); }
// ---------- the rivals' race ----------
function stepRace(dt) {
  if (!MODE().war || game.debug) return;           // never on Peaceful (owner)
  const M = moreG(), Rc = M.race || (M.race = {}), all = mainTechs(), R = realNations();
  for (const n of R) {
    // science: with every technology known, its great work goes on while it is at peace with everyone; each town lost sets it back
    if (mainSize(n.R) < all) continue;
    if (n.proj >= 1) continue;
    const towns = n.kTowns || 0, atW = n.hostile || warsOf(n.id).length > 0;
    if (n.projT != null && towns < n.projT) n.proj = Math.max(0, (n.proj || 0) - WIN.back * (n.projT - towns));
    n.projT = towns;
    if (!atW) n.proj = Math.min(1, (n.proj || 0.0001) + dt / WIN.work);
    const lvl = n.proj >= 1 ? 4 : n.proj >= 0.9 ? 3 : n.proj >= 0.5 ? 2 : n.proj > 0 ? 1 : 0, key = 's' + n.id;
    if (lvl > (Rc[key] || 0)) {
      Rc[key] = lvl;
      if (lvl < 4) notify(['', '🔬 A rival reaches for the stars', '🔬 Half way there', '⚠ Almost finished'][lvl], `${n.full} knows every technology and is ${lvl === 1 ? 'starting on its great work' : `${Math.round(n.proj * 100)}% through its great work`}. If it is finished, they reach a victory of science. War halts it, and every town they lose sets it back.`, null, null, () => openDiplomacy(n), true, lvl === 3 ? 'warn' : null);
      else rivalWins(n, 'science');
    }
  }
  // diplomacy: every other real nation is its ally or under it, and you are left outside
  const lead = R.length >= 3 && game.time >= WIN.rivalFrom ? R.find(n => R.every(m => m === n || allied(n.id, m.id) || (game.protect || []).some(p => p.r === n.id && p.s === m.id)) && !allied('P', n.id) && !(game.protect || []).some(p => p.r === 'P' && p.s === n.id)) : null;
  const top = lead && (allianceOf(lead.id) ? R.find(n => n.id === allianceOf(lead.id).leader) || lead : lead);
  if (!top) { if (Rc.dip) { Rc.dip = null; notify('🕊 The bloc has broken up', 'The nations no longer stand together without you.'); } return; }
  if (Rc.dipWon) return;
  if (!Rc.dip) { Rc.dip = { n: top.id, at: game.time }; notify('⚠ The world unites without you', `Every other nation stands with ${top.full}. In ${WIN.rival / 60} minutes they reach a victory of diplomacy, unless you win one of them over, join them, or break them apart.`, [{ label: 'Go on', act: () => openDiplomacy(top) }], null, null, true, 'warn'); }
  else if (game.time - Rc.dip.at >= WIN.rival) { Rc.dipWon = 1; rivalWins(top, 'diplomacy'); }
}
function rivalWins(n, kind) {
  showModal(`<div class="md-title">${kind === 'science' ? '🔬' : '🕊'} ${n.short} reached a ${kind} victory</div><div class="md-body win-small">${n.king ? `<img src="${kingPic(n.king, n.hex, kingMood(n), 96)}" width="96" height="96" alt="${kingName(n)}">` : ''}<b>${kind === 'science' ? `${n.full} has finished its great work. The world looks up at its sky, not yours.` : `Every other nation stands with ${n.full}. The world has found its leader, and it is not you.`}</b><br><br><span class="d">It is not a complete victory: that takes conquest. Your realm stands, and everything is still open to you.</span></div>`, [{ label: 'Play on', cls: 'go', act: () => {} }]);
  evLog('🥈', `${n.full} won by ${kind}`, n.lx, n.ly);
}

// =====================================================================================================
// The World Council (owner, 2026-12-22: votes on wars, embargoes and nuclear bans). It is founded once a nation or you know
// the Printing Press and three real nations live. Every real nation has a seat, and so do you: one vote each, two thirds of
// the votes cast carry a motion. A motion can be put by you (once in 5 minutes) or by a king. How a king votes follows
// from whom he likes, who he is, and what you have done for him; how you vote he remembers.
// council = { open, next, mine, laws: [{ k, x, until }], vote: { k, a, b, x, by, ends, me } | null, hist: [...] }
// (AI's choices: every number, the wording, which motions there are.)
// =====================================================================================================
const CNC = { first: 90, every: 600, mine: 300, vote: 45, law: 900, science: 600, again: 2400, need: 2 / 3 };
const councilOf = () => (game.more && game.more.council) || null;
const councilLaw = (k, x) => { const C = councilOf(); return C ? C.laws.find(l => l.k === k && (x === undefined || l.x === x) && l.until > game.time) || null : null; };
const seatName = id => (id === 'P' ? cutMain().name : game.nations[id] ? game.nations[id].short : '?');
const MOTION = {
  endwar:  { ic: '🕊', say: v => `End the war between ${seatName(v.a)} and ${seatName(v.b)}` },
  embargo: { ic: '🚫', say: v => `An embargo on ${seatName(v.x)}: nobody trades with them for 15 minutes` },
  nukeban: { ic: '☢', say: () => 'Ban nuclear weapons: whoever uses one is shunned by all' },
  science: { ic: '🔬', say: () => 'A year of science: every member researches 15% faster for 10 minutes' },
  lift:    { ic: '🤝', say: v => (v.x == null ? 'Lift the ban on nuclear weapons' : `Lift the embargo on ${seatName(v.x)}`) },
};
function stepCouncil() {
  if (mpGuest() || !soloLike() || game.debug) return;
  const M = moreG(), R = realNations();
  let C = M.council;
  if (!C) {
    if (R.length < 3 || !R.some(n => n.knowsP) || !(game.research.done.has('printing') || R.some(n => n.R.has('printing')))) return;
    C = M.council = { open: game.time, next: game.time + CNC.first, mine: 0, laws: [], vote: null, hist: [] };
    notify('🏛 The World Council is founded', `The kings of ${R.length} nations send their envoys to one table, and keep a chair for you. They will vote on wars, embargoes and weapons. You can put motions of your own.`, [{ label: 'See the council', act: () => councilOpen() }, { label: 'Later', act: () => {} }]);
    evLog('🏛', 'The World Council was founded'); return;
  }
  for (const l of C.laws) if (l.until <= game.time && !l.over) { l.over = 1; if (l.k !== 'science') notify('🏛 A law has run out', `${MOTION[l.k].say(l)}: no longer in force.`); }
  C.laws = C.laws.filter(l => l.until > game.time);
  if (C.vote) { const v = C.vote; if (councilMoot(v)) { C.vote = null; C.next = game.time + 60; councilDraw(); } else if (game.time >= v.ends) councilCount(v); return; }
  if (R.length < 2 || game.time < C.next) return;
  const v = councilIdea(R);
  if (v) councilCall(v); else C.next = game.time + 120;
}
// a motion that no longer makes sense (the war ended, the nation fell)
const councilMoot = v => (v.k === 'endwar' && !atWar(v.a, v.b)) || [v.a, v.b, v.x, v.by].some(id => id != null && id !== 'P' && !(game.nations[id] && game.nations[id].alive));
// what a king brings before the council
function councilIdea(R) {
  const L = [], by = R[Math.floor(Math.random() * R.length)], ids = ['P', ...R.map(n => n.id)];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (atWar(ids[i], ids[j])) L.push([by.pers.aggression < 0.06 ? 3 : 1, { k: 'endwar', a: ids[i], b: ids[j] }]);
  for (const id of ids) if (id !== by.id && !councilLaw('embargo', id) && getOp(by.id, id) < -35) L.push([1.5, { k: 'embargo', x: id }]);
  const rest = k => ((councilOf().was || {})[k] ?? -1e9) + CNC.again > game.time;   // the kings do not bring the same thing again and again
  if (!councilLaw('nukeban') && !rest('nukeban') && (((game.style || {}).nukes || 0) > 0 || game.research.done.has('nukes') || R.some(n => n.R.has('nukes')))) L.push([((game.style || {}).nukes || 0) > 0 ? 5 : 1.5, { k: 'nukeban' }]);
  if (!councilLaw('science') && !rest('science')) L.push([by.pers.id === 'scholar' ? 3 : 0.8, { k: 'science' }]);
  for (const l of councilOf().laws) if (l.k === 'embargo' && l.x === by.id) L.push([3, { k: 'lift', x: l.x }]);
  if (!L.length) return null;
  let r = Math.random() * L.reduce((s, e) => s + e[0], 0);
  for (const [w, v] of L) if ((r -= w) <= 0) return { ...v, by: by.id };
  return { ...L[0][1], by: by.id };
}
function councilCall(v) {
  const C = councilOf(); if (!C || C.vote) return;
  C.vote = { ...v, ends: game.time + CNC.vote, me: v.by === 'P' ? 1 : null }; C.next = game.time + CNC.every;
  if (v.by !== 'P') notify(`🏛 ${kingName(game.nations[v.by])} calls a vote`, `${MOTION[v.k].say(v)}. You have ${CNC.vote} seconds to vote.`,
    [{ label: 'Yes', act: () => councilVote(1) }, { label: 'No', act: () => councilVote(-1) }, { label: 'See the council', act: () => councilOpen() }]);
  councilDraw();
}
function councilVote(me) { const C = councilOf(); if (C && C.vote && C.vote.by !== 'P') { C.vote.me = me; toast(me > 0 ? 'You voted yes.' : me < 0 ? 'You voted no.' : 'You abstained.'); } councilDraw(); }
// (1.83, owner: about half the votes for peace should pass; the 0.13 was 0.45, when every one did)
// how a king leans: above 0.15 yes, below −0.15 no, between them he abstains
function councilLean(n, v) {
  const op = id => (id === n.id ? 100 : getOp(n.id, id)), P = n.pers, by = v.by == null ? 0 : v.by === n.id ? 3 : op(v.by) / 110;
  if (v.k === 'endwar') {
    if (n.id === v.a || n.id === v.b) { const o = n.id === v.a ? v.b : v.a; return (o === 'P' ? warLosing(n) * 1.4 - 0.5 : (n.lost || 0) / Math.max(20, n.units) - 0.3) - P.aggression * 3 + by - 0.32; }
    const da = op(v.a), db = op(v.b); return 0.13 - P.aggression * 3 + (Math.min(da, db) + Math.max(da, db) * 0.3) / 160 - (allied(n.id, v.a) || allied(n.id, v.b) ? -0.3 : 0) + by * 0.5;
  }
  if (v.k === 'embargo') return n.id === v.x ? -5 : -op(v.x) / 38 - (allied(n.id, v.x) ? 2.5 : 0) + by * 0.6 - 0.25;
  if (v.k === 'nukeban') return 0.55 - P.aggression * 4 + Math.min(1, ((game.style || {}).nukes || 0) * 0.3) + by * 0.4;
  if (v.k === 'science') return 0.35 + (P.id === 'scholar' ? 1 : 0) - P.aggression * 1.5 + by * 0.6;
  return v.x == null ? P.aggression * 6 - 0.6 + by * 0.4 : n.id === v.x ? 5 : op(v.x) / 40 + 0.1 + by * 0.5;
}
const councilSays = (n, v) => { const L = councilLean(n, v); return L > 0.15 ? 1 : L < -0.15 ? -1 : 0; };
function councilTally(v) {
  const rows = realNations().map(n => [n.id, councilSays(n, v)]); rows.unshift(['P', v.me || 0]);
  const yes = rows.filter(r => r[1] > 0).length, no = rows.filter(r => r[1] < 0).length;
  return { rows, yes, no, pass: yes >= 2 && yes / Math.max(1, yes + no) >= CNC.need };
}
function councilCount(v) {
  const C = councilOf(), T = councilTally(v), text = MOTION[v.k].say(v);
  C.vote = null; C.last = { ...v, rows: T.rows, pass: T.pass, at: game.time };
  if (v.x == null && v.a == null) (C.was || (C.was = {}))[v.k] = game.time + (T.pass && v.k === 'nukeban' ? CNC.law * 2 : 0);
  C.hist.unshift({ t: game.time, s: text, ic: MOTION[v.k].ic, pass: T.pass, yes: T.yes, no: T.no }); C.hist.length = Math.min(C.hist.length, 12);
  // your vote is remembered by those it touched
  if (v.me) for (const id of [v.a, v.b, v.x]) if (id != null && id !== 'P' && game.nations[id]) { const good = v.k === 'endwar' ? v.me > 0 && (game.nations[id].lost || 0) > 0 : v.k === 'lift' ? v.me > 0 : v.me < 0, badv = v.k === 'embargo' ? v.me > 0 : v.k === 'lift' ? v.me < 0 : false; if (good) kingMem(id, 'P', 'vote'); else if (badv) kingMem(id, 'P', 'against'); }
  notify(`🏛 ${T.pass ? 'Passed' : 'Voted down'}: ${T.yes} yes, ${T.no} no`, text + '.', null, null, () => councilOpen(), true);
  evLog('🏛', `The council ${T.pass ? 'passed' : 'voted down'}: ${text}`);
  if (T.pass) councilPass(v, T);
  councilDraw();
}
function councilPass(v, T) {
  const C = councilOf(), yes = T.rows.filter(r => r[1] > 0 && r[0] !== 'P').map(r => r[0]);
  if (v.k === 'lift') { C.laws = C.laws.filter(l => !(v.x == null ? l.k === 'nukeban' : l.k === 'embargo' && l.x === v.x)); return; }
  if (v.k !== 'endwar') { C.laws.push({ k: v.k, ...(v.x != null ? { x: v.x } : {}), until: game.time + (v.k === 'science' ? CNC.science : v.k === 'nukeban' ? CNC.law * 2 : CNC.law) }); return; }
  const you = v.a === 'P' || v.b === 'P', o = v.a === 'P' ? v.b : v.a, other = game.nations[you ? o : v.b], first = you ? null : game.nations[v.a];
  const defies = n => n && Math.random() < clamp(n.pers.aggression * 3 - councilLean(n, v) * 0.2, 0, 0.6), shun = id => { for (const y of yes) if (y !== id) addOp(y, id, -15); };
  const D = [first, other].filter(defies);
  if (D.length) { for (const n of D) shun(n.id); notify(`🏛 ${D[0].short} defies the council`, `${D[0].full} will not lay down its arms. The nations that voted for peace think less of it.`, null, null, null, true); return; }
  if (!you) { setWar(v.a, v.b, false); const A = game.nations[v.a], B = game.nations[v.b]; (A.peaceAt || (A.peaceAt = {}))[B.id] = game.time; (B.peaceAt || (B.peaceAt = {}))[A.id] = game.time; A.lost = B.lost = 0; return; }
  const obey = () => { if (!other.hostile) return; setWar('P', o, false); other.peaceP = game.time; for (const y of yes) if (y !== o) { addOp('P', y, 4); kingMem(y, 'P', 'word'); } };
  notify('🏛 The council asks you to make peace', `${T.yes} nations voted to end your war with ${other.full}, and ${other.short} is ready to stop.`, [{ label: 'Make peace', act: obey }, { label: 'Defy the council', act: () => { shun('P'); toast('You defied the council: those who voted for peace think less of you.'); } }]);
}
// the council's embargo: nobody trades with x (who voted no keeps to it too; x may still trade with its own allies)
const councilShuns = (a, b) => { const C = councilOf(); if (!C || !C.laws.length) return false; const on = x => C.laws.some(l => l.k === 'embargo' && l.x === x && l.until > game.time); return (on(a) || on(b)) && !allied(a, b); };
// you used a nuclear weapon while they are banned
function councilNuked() {
  const C = councilOf(); if (!C || !councilLaw('nukeban') || C.nukeAt > game.time - 5) return;
  C.nukeAt = game.time;
  for (const n of realNations()) addOp('P', n.id, -18);
  if (!councilLaw('embargo', 'P')) C.laws.push({ k: 'embargo', x: 'P', until: game.time + CNC.law });
  notify('☢ You broke the council\'s ban', 'Every king thinks less of you, and nobody but your allies will trade with you for 15 minutes.', null, null, () => councilOpen(), true, 'warn');
  evLog('☢', 'You broke the World Council\'s ban on nuclear weapons');
}
// ---------- a joint study with a friendly nation, and the council's year of science ----------
const STUDY = { gold: 60, last: 300, boost: 0.25, op: 25, rest: 120 };
const studyOn = () => { const S = game.more && game.more.study; return S && S.until > game.time ? S : null; };
const studyBoost = () => (studyOn() ? STUDY.boost : 0) + (councilLaw('science') ? 0.15 : 0);
function studyWhy(n) {
  const S = game.more && game.more.study, C = nearestDomain(n.lx, n.ly);
  if (S && S.until > game.time) return S.n === n.id ? 'under way' : `one is under way with ${shortOf(S.n)}`;
  if (S && S.until + STUDY.rest > game.time) return 'your scholars are writing up the last one';
  if (n.human) return 'only with the world\'s own nations'; if (n.hostile) return 'at war'; if (getOp('P', n.id) < STUDY.op) return `they must like you more (${STUDY.op})`;
  if (!game.research.cur) return 'nothing is being researched'; if (goldOf(C) < STUDY.gold) return `${C.short} needs ${STUDY.gold} gold`;
  return '';
}
function studyStart(n) {
  const w = studyWhy(n); if (w) return { accept: false, why: `Not now: ${w}.` };
  nearestDomain(n.lx, n.ly).res.gold -= STUDY.gold; moreG().study = { n: n.id, until: game.time + STUDY.last };
  return { accept: true, why: `Your scholars and theirs are at one table: research goes 25% faster for 5 minutes, for you and for ${n.short}.` };
}
function stepStudy() {
  const S = game.more && game.more.study; if (!S || S.done || mpGuest()) return; const n = game.nations[S.n];
  if (!n || !n.alive || n.hostile) { S.done = 1; S.until = Math.min(S.until, game.time); toast('The joint study has ended.'); return; }
  n.rpts += n.people * CFG.research.perPerson * CFG.research.aiMult * STUDY.boost;
  if (S.until <= game.time) { S.done = 1; addOp('P', n.id, 6); kingMem(n.id, 'P', 'study'); notify('🔬 The joint study is finished', `Your scholars and ${n.short}'s part as friends. ${n.king ? kingName(n) + ' will remember it.' : ''}`); }
}
// ---------- the window: the council, and the race to win ----------
let councilTab = 'council';
function councilOpen(tab) { if (tab) councilTab = tab; closeDiplomacy(); toggleCmdMenu(false, true); toggleBuildMenu(false); let el = $('council'); if (!el) { el = document.createElement('div'); el.id = 'council'; el.className = 'panel sheet'; document.body.appendChild(el); el.addEventListener('click', councilTap); } el.classList.add('show'); councilDraw(true); clearInterval(councilOpen.t); councilOpen.t = setInterval(() => { if (!$('council') || !$('council').classList.contains('show')) return clearInterval(councilOpen.t); councilDraw(); }, 1000); }
function councilShut() { const el = $('council'); if (el) el.classList.remove('show'); clearInterval(councilOpen.t); }
const seatPic = (id, mood = 0, size = 40) => { const n = id === 'P' ? null : game.nations[id]; return n && n.king ? `<img src="${kingPic(n.king, n.hex, mood, size)}" width="${size}" height="${size}" alt="">` : `<i class="seat-p" style="width:${size}px;height:${size}px">${flagSVG(activeCountry() || game.countries[0])}</i>`; };
const bar = (f, c = '#f2c14e') => `<div class="ob-bar"><i style="width:${Math.round(clamp(f, 0, 1) * 100)}%;background:${c}"></i></div>`;
function councilDraw(force) {
  const el = $('council'); if (!el || !el.classList.contains('show')) return;
  const C = councilOf(), S = winState(), tab = councilTab, wins = (game.more && game.more.wins) || {};
  let h = `<div class="bm-head"><div><div class="bm-title">${tab === 'race' ? '🏆 The race' : '🏛 World Council'}</div></div><button class="x" data-shut aria-label="Close">✕</button></div>
    <div class="dp-tabs" role="tablist"><button data-t="council" class="${tab === 'council' ? 'on' : ''}" role="tab">Council</button><button data-t="race" class="${tab === 'race' ? 'on' : ''}" role="tab">Ways to win</button></div>`;
  if (tab === 'race') {
    const R = realNations(), sci = R.map(n => [n, (mainSize(n.R) / S.all) * 0.75 + (n.proj || 0) * 0.25]).sort((a, b) => b[1] - a[1])[0], dipN = R.map(n => [n, R.length > 1 ? R.filter(m => m !== n && allied(n.id, m.id)).length / (R.length - 1) : 0]).sort((a, b) => b[1] - a[1])[0];
    const land = R.concat(game.nations.filter(n => n.alive && n.dumb)).sort((a, b) => b.tiles - a.tiles)[0], accord = game.more && game.more.accord != null ? Math.max(0, Math.ceil(WIN.accord - (game.time - game.more.accord))) : null;
    const aim = winAim(), row = (ic, t, what, f, rival, done, big) => `<div class="race${big ? ' big' : ''}"><div class="rc-h"><b>${ic} ${t}</b>${done != null ? `<span class="g">✓ ${big ? 'won' : 'reached'}</span>` : `<span class="d">${Math.floor(f * 100)}%</span>`}</div>${bar(done != null ? 1 : f, big ? '#ff8a6b' : '#7bd389')}<div class="d">${what}</div>${rival || ''}${aim === t.toLowerCase() ? '<div class="rc-a on">🎯 Your goal</div>' : `<button class="rc-a" data-aim="${t.toLowerCase()}">Make this my goal</button>`}</div>`;
    const riv = (e, w) => (e && e[1] > 0 ? `<div class="rc-r">${seatPic(e[0].id, 0, 28)}<div>${e[0].short} leads the rivals: ${w}${bar(e[1], e[0].hex)}</div></div>` : '');
    h += row('👑', 'Conquest', `The complete victory: no rival left on the home world. ${S.left ? `${S.left} still stand.` : 'None are left.'}`, S.con, land ? `<div class="rc-r">${seatPic(land.id, 0, 28)}<div>The biggest left: ${land.short}, ${fmtNum(land.tiles)} tiles</div></div>` : '', wins.conquest, true)
      + row('🔬', 'Science', `Every technology but the side branches (${S.have} of ${S.all}), then a great work: the Dyson swarm or the Alcubierre drive${S.work ? ` (${Math.round(S.work * 100)}%)` : ''}.`, S.sci, riv(sci, sci && sci[0].proj ? `great work ${Math.round(sci[0].proj * 100)}%` : `${sci ? sci[0].R.size : 0} technologies`), wins.science)
      + (soloLike() ? row('🕊', 'Diplomacy', `Every real nation left is your ally, protectorate or vassal, for 3 minutes (${S.bonds} of ${S.real} now).${accord != null ? ` <b class="g">${accord} seconds to go.</b>` : ''}`, S.dip, riv(dipN, `${dipN ? Math.round(dipN[1] * 100) : 0}% of the others are its allies`), wins.diplomacy) : '')
      + `<div class="d rc-n">${soloLike() ? (MODE().war ? 'Science and diplomacy are goals you can choose to end on. Conquest is the complete victory. Rivals can reach the first two as well: you are warned, and always play on.' : 'On Peaceful the rivals never win.') : 'When this world stops with more than one player standing, the round is judged on science, diplomacy and might. A close call goes to a vote of the nations.'}</div>`;
  } else if (!C) h += `<div class="d cn-p">${soloLike() ? 'The council is founded once somebody knows the Printing Press, at least three nations with kings live and one of them has found you. Its members will vote on wars, embargoes and nuclear weapons.' : 'In Rivals the council meets only once: when the world stops and two players are too close to call.'}</div>`;
  else {
    const v = C.vote, T = v && councilTally(v), L = v ? null : C.last && game.time - C.last.at < 120 ? C.last : null, shown = v || L;
    if (shown) h += `<div class="cn-v"><div class="lbl">${v ? `VOTE · ${Math.max(0, Math.ceil(v.ends - game.time))} S LEFT · PUT BY ${seatName(v.by).toUpperCase()}` : `LAST VOTE · ${L.pass ? 'PASSED' : 'VOTED DOWN'}`}</div><div class="cn-m">${MOTION[shown.k].ic} ${MOTION[shown.k].say(shown)}</div>
      <div class="cn-s">${(v ? T.rows : L.rows).filter(([id]) => id === 'P' || game.nations[id].alive).map(([id, y]) => `<span class="${y > 0 ? 'yes' : y < 0 ? 'no' : ''}">${seatPic(id, y, 40)}<small>${id === 'P' ? 'You' : seatName(id)}</small><b>${y > 0 ? '✓' : y < 0 ? '✕' : '–'}</b></span>`).join('')}</div>
      ${v ? `<div class="d">${T.yes} for, ${T.no} against as they lean now. Two thirds carry it.</div>${v.by === 'P' ? '' : `<div class="dp-row"><button data-v="1" class="${v.me > 0 ? 'go' : ''}">Yes</button><button data-v="-1" class="${v.me < 0 ? 'danger' : ''}">No</button><button data-v="0">Abstain</button></div>`}` : ''}</div>`;
    if (C.laws.length) h += `<div class="lbl">IN FORCE</div>${C.laws.map(l => `<div class="cn-l">${MOTION[l.k].ic} ${MOTION[l.k].say(l)} <span class="d">${fmtLeft(l)}</span></div>`).join('')}`;
    if (!v) {
      const wait = Math.ceil((C.mine || 0) - game.time), R = realNations(), W = []; const ids = ['P', ...R.map(n => n.id)];
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (atWar(ids[i], ids[j])) W.push({ k: 'endwar', a: ids[i], b: ids[j] });
      const P = [...W.slice(0, 4), ...(councilLaw('science') ? [] : [{ k: 'science' }]), councilLaw('nukeban') ? { k: 'lift' } : { k: 'nukeban' }, ...(councilLaw('embargo', 'P') ? [{ k: 'lift', x: 'P' }] : []), ...R.filter(n => !councilLaw('embargo', n.id)).sort((a, b) => getOp('P', a.id) - getOp('P', b.id)).slice(0, 3).map(n => ({ k: 'embargo', x: n.id }))];
      h += `<div class="lbl">PUT A MOTION${wait > 0 ? ` · AGAIN IN ${wait} S` : ''}</div><div class="cn-ps">${P.map((m, k) => { const t = councilTally({ ...m, by: 'P', me: 1 }); return `<button data-m="${k}" ${wait > 0 ? 'disabled' : ''}><span>${MOTION[m.k].ic} ${MOTION[m.k].say(m)}</span><span class="odds ${t.pass ? 'likely' : t.yes / Math.max(1, t.yes + t.no) > 0.5 ? 'maybe' : 'unlikely'}">${t.yes}–${t.no}</span></button>`; }).join('')}</div>`; councilDraw.P = P;
    }
    if (C.hist.length) h += `<div class="lbl">BEFORE</div>${C.hist.slice(0, 5).map(q => `<div class="cn-l d">${q.ic} ${q.s}: <span class="${q.pass ? 'g' : 'r'}">${q.pass ? 'passed' : 'voted down'} ${q.yes}–${q.no}</span></div>`).join('')}`;
  }
  if (!force && councilDraw.h === h) return; councilDraw.h = h; const y = el.scrollTop; el.innerHTML = h; el.scrollTop = y;
}
function councilTap(e) {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.shut !== undefined) return councilShut();
  if (b.dataset.t) { councilTab = b.dataset.t; return councilDraw(true); }
  if (b.dataset.aim) return setAim(b.dataset.aim);
  if (b.dataset.v !== undefined) return councilVote(+b.dataset.v);
  if (b.dataset.m !== undefined) councilPut(councilDraw.P[+b.dataset.m]);
}
function councilPut(m) { const C = councilOf(); if (!C || C.vote || !m || (C.mine || 0) > game.time) return; if (councilMoot({ ...m, by: 'P' })) return councilDraw(true); C.mine = game.time + CNC.mine; councilCall({ ...m, by: 'P' }); }

// =====================================================================================================
// Who won a multiplayer round (owner, 2026-12-22). In a Rivals world with two or more players, the leading game works out the
// standing every ten seconds and sends it to everyone: science, diplomacy and military might, a third each, compared with
// the best player. Within 10% it goes to a vote: each real nation for the player it likes best. Whenever the world stops
// (or you leave), the last standing is what counts, and the title screen tells you who won, once. With only one player, or one who
// already beat the rest, there is nothing to judge. Everyone may go on playing whenever the world is open again.
// Each player's own game measures its own three numbers (roundMine), so nobody has to guess another's allies.
// (AI's choices: how each is measured, equal weights, "roughly equal" = within 10%.)
// =====================================================================================================
const ROUND = { every: 10, close: 0.1, at: 0, got: new Map(), now: null };
function roundMine() {
  const S = winState(), R = realNations(), ops = {};
  for (const n of R) ops[n.id] = Math.round(getOp('P', n.id));
  const v = Object.values(ops), units = typeof myUnits === 'function' ? myUnits() : 0;
  return { sci: Math.round((S.have + S.work * 10) * 10) / 10, dip: Math.round((S.bonds * 10 + v.reduce((a, b) => a + Math.max(0, b) / 20, 0)) * 10) / 10, mil: Math.round(units * unitStats().power + game.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0) / 20), ops, alive: game.countries.some(c => c.alive && c.tiles > 0) };
}
const roundOk = m => !!m && [m.sci, m.dip, m.mil].every(q => Number.isFinite(q) && q >= 0 && q < 1e9) && m.ops && typeof m.ops === 'object';
// P: [{ id, name, m }] → the standing. Pure, so it can be tested on its own.
function roundJudge(P) {
  const L = P.filter(p => roundOk(p.m) && p.m.alive !== false);
  if (P.length < 2 || !L.length) return null;
  if (L.length < 2) return { how: 'conquest', win: L[0].id, name: L[0].name, rows: [] };
  const top = k => Math.max(1e-9, ...L.map(p => p.m[k])), t = { sci: top('sci'), dip: top('dip'), mil: top('mil') };
  const rows = L.map(p => ({ id: p.id, name: p.name, sci: p.m.sci / t.sci, dip: t.dip > 1e-6 ? p.m.dip / t.dip : 0, mil: p.m.mil / t.mil })).map(r => ({ ...r, all: (r.sci + r.dip + r.mil) / 3 })).sort((a, b) => b.all - a.all || a.id - b.id);
  if (rows[0].all - rows[1].all > ROUND.close * rows[0].all) return { how: 'score', win: rows[0].id, name: rows[0].name, rows };
  const near = rows.filter(r => rows[0].all - r.all <= ROUND.close * rows[0].all), votes = {}, ids = new Set(L.flatMap(p => Object.keys(p.m.ops)));
  for (const n of ids) { let b = null, v = -1e9; for (const r of near) { const o = +(L.find(p => p.id === r.id).m.ops[n] ?? 0); if (o > v) { v = o; b = r.id; } else if (o === v) b = null; } if (b != null) votes[b] = (votes[b] || 0) + 1; }
  const w = near.slice().sort((a, b) => (votes[b.id] || 0) - (votes[a.id] || 0) || b.all - a.all || a.id - b.id)[0];
  return { how: 'vote', win: w.id, name: w.name, rows, votes };
}
// called from the room's own second-by-second step
function roundTick() {
  if (!ROOM || !ROOM.ready || performance.now() - ROUND.at < ROUND.every * 1000) return;
  ROUND.at = performance.now();
  if (mpGuest()) { if (ROOM.up && ROOM.up.accepted) roomWrite(ROOM.up, { t: 'score', m: onWorld(0, roundMine) }); return; }
  ROUND.got.set(ROOM.id, onWorld(0, roundMine));
  const S = roundJudge(ROOM.people.map(p => ({ id: p.id, name: p.name, m: ROUND.got.get(p.id) || { sci: 0, dip: 0, mil: 0, ops: {}, alive: (game.nations[p.id] || {}).tiles > 0 } })));
  roundKeep(S); if (S) for (const c of ROOM.links.values()) roomWrite(c, { t: 'standing', s: S });
}
function roundKeep(S) {
  if (!S || typeof S.name !== 'string' || !Array.isArray(S.rows) || S.rows.length > MAX_HUMANS) return;
  ROUND.now = S;
  const others = ROOM.people.filter(p => p.id !== ROOM.id && !p.off && !p.ai).length;
  lobbyPut('round', JSON.stringify({ code: MP.room, title: ROOM.title, me: ROOM.id, at: Date.now(), others, s: { how: S.how, win: S.win, name: lobbyText(S.name, 18), rows: S.rows.map(r => ({ id: r.id, name: lobbyText(r.name, 18), sci: +r.sci, dip: +r.dip, mil: +r.mil, all: +r.all })), votes: S.votes || null } }));
}
// on the title screen: who won the round you played, once
function roundTitle(m) {
  let r = null; try { r = JSON.parse(lobbyGet('round') || 'null'); } catch (e) { /* unreadable */ }
  if (!r || !r.s || !r.s.name || !m) return;
  const s = r.s, mine = s.win === r.me, el = document.createElement('div'), row = s.rows.find(q => q.id === s.win), v = s.votes || {};
  el.className = 'round-end'; el.setAttribute('role', 'status');
  el.innerHTML = `<button class="x" aria-label="Close">✕</button><div class="lbl">${lobbyText(r.title) || 'Your multiplayer world'}${r.others ? ' · when you left' : ''}</div><div class="re-w">${mine ? '🏆 You won the round!' : `🏆 ${s.name} won the round`}</div>
    <div class="d">${s.how === 'conquest' ? 'Every other player had fallen.' : s.how === 'vote' ? `Too close to call, so the nations voted: ${Object.entries(v).sort((a, b) => b[1] - a[1]).map(([id, k]) => `${(s.rows.find(q => q.id === +id) || {}).name || '?'} ${k}`).join(', ') || 'a tie, decided on the scores'}.` : 'Judged on science, diplomacy and military might.'}</div>
    ${s.rows.length ? `<table><tr><th></th><th>Science</th><th>Diplomacy</th><th>Might</th></tr>${s.rows.map(q => `<tr class="${q.id === s.win ? 'w' : ''}"><td></td>${['sci', 'dip', 'mil'].map(k => `<td>${bar(q[k], q.id === s.win ? '#f2c14e' : '#6fb6ff')}</td>`).join('')}</tr>`).join('')}</table>` : ''}<div class="d">You can go on playing whenever the world is open.</div>`;
  el.querySelectorAll('tr td:first-child').forEach((td, k) => { td.textContent = s.rows[k].name + (s.rows[k].id === r.me ? ' (you)' : ''); });
  el.querySelector('.x').onclick = () => el.remove();
  m.querySelector('.tt-box').before(el); lobbyPut('round', '');
}
