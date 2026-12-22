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
