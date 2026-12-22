'use strict';
// Game Trial · js/54-goals.js · Celebrations (the banner with confetti), and the goal to build the university (1.81).
// Loaded after 53-setup.js, before game.js.

// =====================================================================================================
// A celebration: a banner under the top bar with confetti falling behind it, gone by itself after a few seconds. It never
// blocks the map (no buttons, no touch). cheer({ icon, title, text, secs, confetti })
// =====================================================================================================
const CHEER = { q: [], on: null };
function cheer(o) {
  if (CHEER.q.length < 4) CHEER.q.push(o);
  if (!CHEER.on) cheerNext();
}
function cheerNext() {
  const o = CHEER.on = CHEER.q.shift() || null;
  if (!o) return;
  if (CUT.on || TITLE.on) { CHEER.q.unshift(o); CHEER.on = null; setTimeout(() => { if (!CHEER.on) cheerNext(); }, 1500); return; }   // after the scene
  const el = document.createElement('div');
  el.className = 'cheer'; el.setAttribute('role', 'status');
  el.innerHTML = `<div class="ch-i">${o.icon || '🎉'}</div><div><b>${o.title}</b><span>${o.text || ''}</span></div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  if (o.confetti !== false) confetti((o.secs || 5) * 0.8);
  typeof sfx === 'function' && sfx(o.sound || 'win');
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => { el.remove(); CHEER.on = null; cheerNext(); }, 700); }, (o.secs || 5) * 1000);
}
// paper falling over the screen on a canvas of its own (light: 70 pieces, only while it lasts; none when the device asks for less motion)
function confetti(secs, n = 70) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas'), w = cv.width = innerWidth, h = cv.height = innerHeight, g = cv.getContext('2d');
  cv.className = 'confetti'; document.body.appendChild(cv);
  const cols = ['#f2c14e', '#7bd389', '#6fb6ff', '#ff8a6b', '#d79bff', '#ffffff'];
  const P = Array.from({ length: n }, (_, k) => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.5, v: 90 + Math.random() * 120, s: 5 + Math.random() * 6, a: Math.random() * 6, r: 2 + Math.random() * 5, d: Math.random() * 6, c: cols[k % cols.length] }));
  const t0 = performance.now(); let last = t0;
  (function draw(now) {
    const t = (now - t0) / 1000, dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (t > secs + 1.5 || !cv.isConnected) { cv.remove(); return; }
    g.clearRect(0, 0, w, h); g.globalAlpha = Math.max(0, Math.min(1, secs + 1.5 - t));
    for (const p of P) {
      p.y += p.v * dt; p.a += p.r * dt; p.x += Math.sin(p.d + t * 2) * 30 * dt;
      if (p.y > h + 20 && t < secs) p.y = -20;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * 0.3 * Math.abs(Math.cos(p.a)), p.s, p.s * 0.6 * Math.abs(Math.cos(p.a)) + 1); g.restore();
    }
    requestAnimationFrame(draw);
  })(t0);
}

// =====================================================================================================
// The university goal (1.81, owner: "yes" to making it a proper goal with a celebration). Research stops at Mechanics
// without the one university, and only a small red ! said so. Once Irrigation lets you build it and you have none, the
// goals' box comes back with it: what it costs, how much of that you have, and a tap that opens the Build menu at it.
// ✕ puts the box away until research really has stopped. (AI's choices: the wording, the bar, when it comes back.)
// =====================================================================================================
let uniGoalAt = 0;
const uniStopped = () => [...UNI_GATE].some(id => !game.research.done.has(id) && TECH[id].req.every(q => game.research.done.has(q))) && !Object.keys(TECH).some(id => !UNI_GATE.has(id) && !game.research.done.has(id));
function uniGoal() {
  if (performance.now() < uniGoalAt) return;
  uniGoalAt = performance.now() + 1000;
  const M = game.more || (game.more = {}), G = M.uni || (M.uni = {});
  let el = $('unibox');
  const has = WORLDS.some(P => (P.id === WORLD || worldGenerated(P.id)) && onWorld(P.id, () => !!myUni())), want = !has && !G.done && !LAB_ID && !game.debug && !game.over && !objActive() && WORLD === 0 && worldOptions.guide !== 'off' &&
    game.research.done.has('irrigation') && !CUT.on && !TITLE.on && !(G.off && !uniStopped()) && !(navigator.webdriver && !params.has('objtest'));
  if (has && G.shown && !G.done) {                 // built: the celebration
    G.done = 1;
    cheer({ icon: '🎓', title: 'Your university opens its doors!', text: 'Mechanics, steam, flight, the stars: all of it can be learned now.', secs: 7 });
  }
  if (!want) { if (el) el.remove(); return; }
  G.shown = 1;
  if (uniStopped()) G.off = 0;
  if (!el) { el = document.createElement('div'); el.id = 'unibox'; el.className = 'panel goalbox'; document.body.appendChild(el); el.onclick = uniTap; }
  const nav = $('mapnav'); if (nav) { const r = nav.getBoundingClientRect(); if (r.bottom > 0) el.style.top = Math.round(r.bottom + 8) + 'px'; }
  const C = activeCountry(), cost = CFG.buildings.university.cost, building = game.buildings.some(b => (b.type === 'university' || b.site && b.site.type === 'university') && underway(b) && owner[b.i]);
  const f = C ? Object.entries(cost).reduce((a, [r, n]) => a + Math.min(1, (C.res[r] || 0) / n), 0) / Object.keys(cost).length : 0;
  const html = `<button class="x" data-x aria-label="Put away">✕</button><div class="ob-h">Goal</div><div class="ob-t">🎓 Build the university</div><div class="ob-bar"><i style="width:${Math.round((building ? 1 : f) * 100)}%"></i></div>`
    + `<div class="ob-how">${building ? 'Under construction: your porters are bringing the materials.' : `${uniStopped() ? '<b>Research has stopped.</b> ' : ''}Mechanics and everything after it need it. ${Object.entries(cost).map(([r, n]) => `${Math.min(n, Math.floor((C && C.res[r]) || 0))}/${n} ${r}`).join(' · ')}`}</div>`;
  if (el._h !== html) { el._h = html; el.innerHTML = html; }
}
function uniTap(e) {
  if (e.target.closest('[data-x]')) { game.more.uni.off = 1; $('unibox').remove(); return; }
  bmKind = 'Housing';
  toggleBuildMenu(true);
}

// =====================================================================================================
// Three goals for each age (1.82, owner: "yes 100 gold and a cheer"). Optional: nothing waits on them and nothing is lost by
// leaving them. 🎯 beside ⏸ opens the list; those of earlier ages can still be done. game.more.goals = { done: { id: when }, seen }.
// In co-op the host's game keeps them; in Rivals each player has their own. (AI's choices: the goals themselves.)
// =====================================================================================================
const mineB = (...t) => forCount(() => byTypes(...t).filter(b => owner[b.i] && !underway(b)).length);
function forCount(fn) { let n = 0; forWorlds(() => { n += fn(); }); return n; }
const goalLinks = k => forCount(() => game.links.filter(L => L.kind === k).length);
const AGE_GOALS = [
  [['g0a', 'Feed 200 people', () => [game.population || 0, 200]], ['g0b', 'Have 3 settlements', () => [mineB('settlement'), 3]], ['g0c', 'Own 600 tiles of land', () => [game.ownedCount || 0, 600]]],
  [['g1a', 'Reach 400 people', () => [game.population || 0, 400]], ['g1b', 'Raise a military base', () => [mineB('base'), 1]], ['g1c', 'Own 8 haulers', () => [forCount(() => game.cars.length), 8]]],
  [['g2a', 'Build a fortress', () => [mineB('fort'), 1]], ['g2b', 'Build a port', () => [mineB('port'), 1]], ['g2c', 'Be friends with a nation (opinion 25)', () => [realNations().filter(n => getOp('P', n.id) >= 25).length, 1]]],
  [['g3a', 'Open the university', () => [mineB('university'), 1]], ['g3b', 'Reach 1,000 people', () => [game.population || 0, 1000]], ['g3c', 'Make an ally', () => [realNations().filter(n => allied('P', n.id)).length, 1]]],
  [['g4a', 'Run a railway line', () => [goalLinks('rail'), 1]], ['g4b', 'Make 20 MW of power', () => [game.countries.reduce((a, c) => a + (c.alive && c.mw ? c.mw.gen || 0 : 0), 0), 20]], ['g4c', 'Have 2,000 people', () => [game.population || 0, 2000]]],
  [['g5a', 'Open an air route', () => [goalLinks('air'), 1]], ['g5b', 'Own 5,000 tiles of land', () => [game.ownedCount || 0, 5000]], ['g5c', 'Win a vote in the World Council', () => [((councilOf() || {}).hist || []).some(h => h.pass) ? 1 : 0, 1]]],
  [['g6a', 'Start a nuclear reactor', () => [mineB('reactor'), 1]], ['g6b', 'Build a central computer', () => [mineB('computer'), 1]], ['g6c', 'Reach 10,000 people', () => [game.population || 0, 10000]]],
  [['g7a', 'Build a launch pad', () => [mineB('pad'), 1]], ['g7b', 'Put a space station in orbit', () => [game.orbitals.filter(s => !s.dead && s.nation == null).length, 1]], ['g7c', 'Build a telescope', () => [mineB(...SCOPES), 1]]],
  [['g8a', 'Settle another world', () => [WORLDS.filter(P => P.id && worldGenerated(P.id) && onWorld(P.id, () => game.countries.some(c => c.alive && c.tiles))).length, 1]], ['g8b', 'Have 3 reusable rockets', () => [game.shuttles.filter(s => !s.dead).length, 3]], ['g8c', 'Finish a joint study with a friend', () => [game.more && game.more.study && game.more.study.done ? 1 : 0, 1]]],
  [['g9a', 'Finish a great work: the Dyson swarm or the Alcubierre drive', () => [workDone() ? 1 : 0, 1]], ['g9b', 'Reach 50,000 people', () => [game.population || 0, 50000]], ['g9c', 'Know every technology', () => [game.research.done.size, Object.keys(TECH).length]]],
];
const GOAL_GOLD = 100;
let goalAt = 0;
const goalsOn = () => !LAB_ID && !game.debug && !game.over && !objActive() && worldOptions.guide !== 'off' && !(navigator.webdriver && !params.has('objtest')) && !SIMPLE;
const goalsAll = () => { const D = (moreG().goals || {}).done || {}, e = Math.min(9, realmEra()), L = []; for (let a = e; a >= 0; a--) for (const g of AGE_GOALS[a]) L.push({ a, id: g[0], text: g[1], get: g[2], done: D[g[0]] != null }); return L; };
function stepGoals() {
  if (performance.now() < goalAt) return;
  goalAt = performance.now() + 1000;
  let b = $('goal-btn'); const on = goalsOn();
  if (!on) { if (b) b.hidden = true; return; }
  const G = moreG().goals || (moreG().goals = { done: {}, seen: -1, start: realmEra() }), e = Math.min(9, realmEra());
  if (!mpGuest() || mpRival()) onWorld(0, () => {
    const L = goalsAll().filter(g => !g.done).filter(g => { try { const [v, n] = g.get(); return v >= n; } catch (err) { return false; } });
    if (!G.init) { G.init = 1; for (const g of L) G.done[g.id] = 0; return; }   // an older game: what you already have counts as done, without the gold
    for (const g of L) {
      G.done[g.id] = Math.round(game.time) || 1;
      const C = activeCountry() || game.countries.find(c => c.alive); if (C) C.res.gold = (C.res.gold || 0) + GOAL_GOLD;
      const n = AGE_GOALS[g.a].filter(q => G.done[q[0]] != null).length;
      cheer({ icon: '🎯', title: g.text, text: `${GOAL_GOLD} gold for ${C ? C.short : 'you'}!${n === 3 ? ` All three goals of the ${TT_ERAS[g.a]} age are done.` : ''}`, secs: 5, confetti: true });
    }
  });
  if (!b) { b = document.createElement('button'); b.id = 'goal-btn'; b.title = 'Goals of your age'; b.setAttribute('aria-label', 'Goals'); $('mapnav').appendChild(b); b.onclick = ev => { ev.stopPropagation(); goalsToggle(); }; }
  b.hidden = false; const d = AGE_GOALS[e].filter(q => G.done[q[0]] != null).length, h = `🎯<small>${d}/3</small>`; if (b._h !== h) { b._h = h; b.innerHTML = h; }
  if (G.seen < e) { const first = G.seen < 0; G.seen = e; if (game.time > 20) notify(`🎯 Three goals for the ${TT_ERAS[e]} age`, `${AGE_GOALS[e].map(q => q[1]).join(' · ')}. Optional: ${GOAL_GOLD} gold each.${first ? ' The 🎯 at the top keeps the list.' : ''}`, null, null, () => goalsToggle(true), false, 'news'); }
  if ($('goals') && $('goals').classList.contains('show')) goalsDraw();
}
function goalsToggle(force) { let el = $('goals'); const on = force === undefined ? !(el && el.classList.contains('show')) : force; if (!el) { el = document.createElement('div'); el.id = 'goals'; el.className = 'panel'; document.body.appendChild(el); el.onclick = e => { if (e.target.closest('.x')) goalsToggle(false); }; } el.classList.toggle('show', on); if (on) goalsDraw(); }
function goalsDraw() {
  const el = $('goals'), nav = $('mapnav'); if (nav) { const r = nav.getBoundingClientRect(); if (r.bottom > 0) el.style.top = Math.round(r.bottom + 8) + 'px'; }
  const e = Math.min(9, realmEra()), L = goalsAll(), now = L.filter(g => g.a === e), old = L.filter(g => g.a < e && !g.done).slice(0, 6);
  const row = g => { let v = 0, n = 1; try { [v, n] = onWorld(0, g.get); } catch (err) { /* not known yet */ } return `<div class="gl${g.done ? ' done' : ''}"><span>${g.done ? '✓' : '○'}</span><div>${g.text}${!g.done && n > 1 ? `<div class="ob-bar"><i style="width:${Math.round(clamp(v / n, 0, 1) * 100)}%"></i></div>` : ''}</div>${!g.done && n > 1 ? `<small>${fmtBar(Math.min(v, n))}/${fmtBar(n)}</small>` : ''}</div>`; };
  const h = `<button class="x" aria-label="Close">✕</button><div class="ob-h">The ${TT_ERAS[e]} age</div>${now.map(row).join('')}${old.length ? `<div class="ob-h o">Still open from before</div>${old.map(row).join('')}` : ''}<div class="ob-how">Optional. ${GOAL_GOLD} gold each.</div>`;
  if (el._h !== h) { el._h = h; el.innerHTML = h; }
}
