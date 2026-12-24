'use strict';
// Game Trial · js/33-tech-tree.js · The in-game tech tree: choosing research (owner, 2026-12-03, v88).
// Part 33 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name ----------
// Opened from the research box at the top of the Build menu (and from the "choose your next research" notice). A tap on
// a circle opens its card: a bigger picture (techs/pics/g_<id>.jpg, drawn for the design page), what it does, what it
// needs, how long it takes, and Research this / Line it up / Take it out of the line. The rules of choosing are in
// js/07 ("choosing research"): one in progress (never swapped), up to RQ_MAX lined up.
// Columns: a technology stands one column right of the last thing it needs, so every line runs left to right; the
// header names the era of each run of columns. Rows: grouped by branch (TECH_BRANCH), each placed near what it needs.

// the branch of each game technology (the design page, techs.html, reads this from the game: give a new technology one)
const TECH_BRANCH = {
  irrigation: 'econ', masonry: 'econ', mechanics: 'econ', steam: 'econ', petroleum: 'econ', refrigeration: 'econ',
  mechfarm: 'econ', geothermal: 'econ', growlight: 'econ', batteries: 'econ', fission: 'econ',
  subglacial: 'live', heatshell: 'live', scrubbers: 'live', oxygen: 'live', exo: 'live', magshield: 'live', flareshelter: 'live', seastead: 'live', pressurehab: 'live', xenobio: 'live', adapted: 'live',
  lightsail: 'space', interferometer: 'space', deepobs: 'space', spacescope: 'space', pulsar: 'space', docking: 'space', comet: 'space',
  wheel: 'trans', sailing: 'trans', horses: 'trans', carriages: 'trans', shipbuilding: 'trans', caravans: 'trans',
  railways: 'trans', automobile: 'trans', flight: 'trans',
  warrior: 'mil', metallurgy: 'mil', gunpowder: 'mil', firearms: 'mil', logistics: 'mil', navalwar: 'mil', submarines: 'mil', carriers: 'mil', orbitalwar: 'mil', armor: 'mil', rocketry: 'mil', nukes: 'mil',
  bombers: 'mil', ipbm: 'mil', hbomb: 'mil',
  printing: 'sci', optics: 'sci', electricity: 'sci', radio: 'sci', electronics: 'sci', computing: 'sci', mccs: 'sci', qca: 'sci',
  cais: 'sci', meteorology: 'sci', seismology: 'sci', seismo: 'sci', matrioshka: 'sci',
  spaceflight: 'space', orbital: 'space', reusable: 'space', casimir: 'space', dyson: 'space', weathersat: 'space',
  domes: 'live', terraform: 'live', quakeproof: 'live', shielding: 'live', iceharvest: 'live', waterloop: 'live',
};
const TT_BRANCHES = { econ: 'Economy and industry', trans: 'Transport', mil: 'Military', sci: 'Science and computing', space: 'Space and the stars', live: 'Living on other worlds', soc: 'Society' };
const TT_ERAS = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Industrial', 'Modern', 'Atomic', 'Space Age', 'Interplanetary', 'Stellar'];
// the circle's picture: the game's own drawing of what the technology brings (a building, vehicle or soldier's helmet);
// these have nothing of their own to show, so they get the closest drawing (AI's choices)
const TECH_ICON = {
  metallurgy: 'helmBronze', mechanics: 'gear', printing: 'research', refrigeration: 'granary', meteorology: 'bolt',
  seismology: 'rockA', quakeproof: 'house3', armor: 'helmModern', mccs: 'computer2', qca: 'computer3', cais: 'computerAI',
  nukes: 'nuke', weathersat: 'rocket', shielding: 'computerAI', orbital: 'shuttle', domes: 'settle4', bombers: 'bomber',
  subglacial: 'settle4', heatshell: 'settle4', scrubbers: 'computer', oxygen: 'solar', exo: 'helmModern', magshield: 'computer3', flareshelter: 'house3', seastead: 'port', pressurehab: 'settle4', xenobio: 'farm', adapted: 'settle4',
  lightsail: 'laserarray', interferometer: 'arraystation', deepobs: 'observatory', spacescope: 'observatory', pulsar: 'radioscope', docking: 'rocket', comet: 'shuttle', logistics: 'caravan', navalwar: 'steamship', submarines: 'boat', carriers: 'airport', orbitalwar: 'shuttle', matrioshka: 'computerAI', ipbm: 'nuke', casimir: 'shuttle', railways: 'station',
};
function techIcon(id) {
  if (TECH_ICON[id] && SVG[TECH_ICON[id]]) return TECH_ICON[id];
  const b = Object.keys(CFG.buildings).find(k => CFG.buildings[k].tech === id && SVG[k]);
  if (b) return b;
  for (const F of Object.values(CFG.fleet)) for (const t of F.tiers || []) if (t.tech === id && SVG[t.id]) return t.id;
  const u = CFG.units.find(u => u.tech === id && SVG[u.helm]);
  return u ? u.helm : 'research';
}
const TT = { open: false, sel: null, lay: null, el: null };
const TT_COLW = 124, TT_ROWH = 108, TT_TOP = 34, TT_R = 30;   // px: column, row, header, circle radius (AI's numbers)
// where each circle goes (worked out once: the technologies never change during a game)
function ttLayout() {
  if (TT.lay) return TT.lay;
  const col = {}, order = Object.keys(TT_BRANCHES);
  const depth = id => col[id] != null ? col[id] : (col[id] = TECH[id].req.length ? Math.max(...TECH[id].req.map(depth)) + 1 : 0);
  CFG.techs.forEach(t => depth(t.id));
  const ncol = Math.max(...Object.values(col)) + 1, slot = {};
  let rows = 0;
  for (let c = 0; c < ncol; c++) {
    const here = CFG.techs.filter(t => col[t.id] === c);
    // wanted row: near what it needs (its average row), else by branch; then the nearest free row
    const want = t => t.req.length ? t.req.reduce((a, r) => a + slot[r], 0) / t.req.length : order.indexOf(TECH_BRANCH[t.id] || 'sci') * 1.2;
    here.sort((a, b) => order.indexOf(TECH_BRANCH[a.id] || 'sci') - order.indexOf(TECH_BRANCH[b.id] || 'sci') || want(a) - want(b));
    const taken = new Set();
    for (const t of here) {
      let w = Math.max(0, Math.round(want(t))), best = null;
      for (let d = 0; best == null; d++) { if (!taken.has(w + d)) best = w + d; else if (w - d >= 0 && !taken.has(w - d)) best = w - d; }
      taken.add(best); slot[t.id] = best; rows = Math.max(rows, best + 1);
    }
  }
  const pos = {};
  for (const t of CFG.techs) pos[t.id] = { x: col[t.id] * TT_COLW + TT_COLW / 2, y: TT_TOP + slot[t.id] * TT_ROWH + TT_R + 8, col: col[t.id] };
  // the era header: each column named after the earliest era among its technologies, runs of the same era joined
  const eraOf = c => Math.min(...CFG.techs.filter(t => col[t.id] === c).map(t => t.era));
  const heads = [];
  for (let c = 0; c < ncol; c++) { const e = eraOf(c); if (heads.length && heads[heads.length - 1].e === e) heads[heads.length - 1].n++; else heads.push({ e, c, n: 1 }); }
  return (TT.lay = { pos, w: ncol * TT_COLW, h: TT_TOP + rows * TT_ROWH + 8, heads });
}
// the state of a technology for its circle: done, cur (in progress), queued, open (can be chosen), locked
function ttState(id) {
  const RS = game.research;
  if (RS.done.has(id)) return 'done';
  if (RS.cur === id) return 'cur';
  if ((RS.q || []).includes(id)) return 'queued';
  return researchWhy(id) ? 'locked' : 'open';
}
function openTechTree(sel) {
  objCount('tree');                                // (2026-12-17) the first goals
  if (!labUiOK('research')) return labNo('Research');   // the test lab (v96)
  if (!TT.el) {
    TT.el = document.createElement('div');
    TT.el.id = 'techtree';
    TT.el.innerHTML = `<div class="tt-head"><div class="tt-title">Tech tree</div><div class="tt-now" id="tt-now"></div><div class="tt-auto" id="tt-auto" role="group" aria-label="Who picks research"><button data-m="auto" title="The game picks your next research for you">🤖 Auto</button><button data-m="manual" title="You pick and line up your research yourself">✋ I choose</button></div><button class="x" id="tt-close" aria-label="Close">✕</button></div>
      <div class="tt-legend"><span class="lg done">discovered</span><span class="lg cur">researching</span><span class="lg queued">lined up</span><span class="lg open">can research</span><span class="lg locked">not yet</span><span class="tt-hint">${say('Click', 'Tap')} a circle</span></div>
      <div class="tt-scroll" id="tt-scroll"><div class="tt-inner" id="tt-inner"></div></div>
      <div class="tt-card" id="tt-card"></div>`;
    document.body.appendChild(TT.el);
    $('tt-close').onclick = closeTechTree;
    $('tt-auto').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setResearchManual(b.dataset.m === 'manual'); ttDraw(); });
    $('tt-inner').addEventListener('click', e => { const n = e.target.closest('[data-tech]'); if (n) { TT.sel = n.dataset.tech; ttDraw(); } else if (TT.sel) { TT.sel = null; ttDraw(); } });
    $('tt-card').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.act === 'go') chooseResearch(b.dataset.id);
      else if (b.dataset.act === 'out') unqueueResearch(b.dataset.id);
      else if (b.dataset.act === 'shut') TT.sel = null;
      ttDraw();
    });
    $('tt-now').addEventListener('click', e => { const b = e.target.closest('[data-out]'); if (b) { unqueueResearch(b.dataset.out); ttDraw(); } });
    // pinching inside the tree shouldn't zoom the map or the page
    TT.el.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
    for (const ev of ['touchstart', 'touchmove', 'pointerdown']) TT.el.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  }
  if (buildOpen) toggleBuildMenu(false);
  TT.open = true; TT.sel = sel || TT.sel || null;
  TT.el.classList.add('show'); document.body.classList.add('tt-on');
  ttDraw(true);
}
function closeTechTree() { TT.open = false; TT.sel = null; if (TT.el) TT.el.classList.remove('show'); document.body.classList.remove('tt-on'); }
// a progress ring for the circle in progress
const ttRing = f => { const C = 2 * Math.PI * (TT_R + 3); return `<svg class="tt-ring" viewBox="0 0 ${2 * TT_R + 10} ${2 * TT_R + 10}"><circle cx="${TT_R + 5}" cy="${TT_R + 5}" r="${TT_R + 3}" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}"/></svg>`; };
function ttNow() {
  const RS = game.research, t = RS.cur && TECH[RS.cur], q = RS.q || [];
  const chips = q.map((id, k) => `<span class="tt-chip">${k + 1}. ${TECH[id].name} <b data-out="${id}" title="Take it out of the line">✕</b></span>`).join('');
  const rate = RS.rate + RS.gold, eta = t && rate > 0 ? (techCost(RS.done, RS.cur) - RS.pts) / rate : Infinity;
  return (t ? `<span class="tt-cur">🔬 <b>${t.name}</b> ${Math.floor(researchFrac() * 100)}%${RS.blocked ? ' · paused: the university is closed' : eta < 1e6 ? ` · ~${fmtTime(eta)} left` : ''}</span>`
    : `<span class="tt-cur pick">${RS.done.size >= CFG.techs.length ? 'Every technology discovered' : RS.blocked ? 'Waiting for a working university' : 'Choose your next research'}</span>`)
    + (chips ? `<span class="tt-line">Next: ${chips}</span>` : t && RS.done.size < CFG.techs.length - 1 ? `<span class="tt-line d">You can line up ${RQ_MAX} more</span>` : '');
}
// v89 (owner: "ok" to a suggested pick): for your first few choices (until SUGGEST_UNTIL technologies are known) one open
// technology gets a ★: the earliest ones you can research, preferring what uses what your realm makes most, and Irrigation
// when food runs short. Only while nothing is being researched or lined up. (AI's choices)
const SUGGEST_UNTIL = 6;
function ttSuggest() {
  const RS = game.research;
  if (RS.done.size >= SUGGEST_UNTIL || RS.cur || (RS.q || []).length) return null;
  const made = resBox(); let wheat = 0;
  for (const c of game.countries) if (c.alive) { for (const r in made) made[r] += Math.max(0, (c.rates || {})[r] || 0); wheat += (c.rates || {}).wheat || 0; }
  const id = pickTech(RS.done, t => t.uses.reduce((a, r) => a + (made[r] || 0), 0) + (t.id === 'irrigation' && wheat < 0 ? 5 : 0), anyUni());
  return id && !researchWhy(id) ? id : null;
}
function ttDraw(scroll) {
  { const am = $('tt-auto'); if (am) for (const b of am.children) b.classList.toggle('on', (b.dataset.m === 'manual') === !!game.research.manual); }   // the Auto / I choose switch (1.54.3)
  if (!TT.open || !TT.el) return;
  const L = ttLayout(), RS = game.research;
  $('tt-now').innerHTML = ttNow();
  const sel = TT.sel, near = new Set(), sug = ttSuggest();
  if (sel) { near.add(sel); TECH[sel].req.forEach(r => near.add(r)); CFG.techs.forEach(t => { if (t.req.includes(sel)) near.add(t.id); }); }
  let lines = '';
  for (const t of CFG.techs) for (const r of t.req) {
    const a = L.pos[r], b = L.pos[t.id], x1 = a.x + TT_R + 2, x2 = b.x - TT_R - 2, mx = (x1 + x2) / 2;
    const on = sel && (t.id === sel || r === sel), done = RS.done.has(r) && RS.done.has(t.id);
    lines += `<path d="M${x1} ${a.y}C${mx} ${a.y} ${mx} ${b.y} ${x2} ${b.y}" class="${on ? 'on' : done ? 'dn' : ''}"/>`;
  }
  const heads = L.heads.map(h => `<div class="tt-era" style="left:${h.c * TT_COLW}px;width:${h.n * TT_COLW}px">${TT_ERAS[h.e] || ''}</div>`).join('');
  const nodes = CFG.techs.map(t => {
    const p = L.pos[t.id], st = ttState(t.id), q = (RS.q || []).indexOf(t.id);
    const badge = st === 'done' ? '✓' : st === 'queued' ? q + 1 : t.id === sug ? '★' : st === 'locked' && UNI_GATE.has(t.id) && !anyUni() && t.req.every(r => RS.done.has(r)) ? '🔒' : '';
    return `<button class="tt-node ${st}${sel === t.id ? ' sel' : ''}${sel && !near.has(t.id) ? ' far' : ''}" data-tech="${t.id}" style="left:${p.x - TT_COLW / 2}px;top:${p.y - TT_R - 4}px">
      <span class="tt-c">${SVG[techIcon(t.id)]}${st === 'cur' ? ttRing(researchFrac()) : ''}${badge ? `<i>${badge}</i>` : ''}</span><span class="tt-n">${t.name}</span></button>`;
  }).join('');
  $('tt-inner').style.width = L.w + 'px'; $('tt-inner').style.height = L.h + 'px';
  $('tt-inner').innerHTML = `${heads}<svg class="tt-lines" width="${L.w}" height="${L.h}">${lines}</svg>${nodes}`;
  ttCard();
  if (scroll) {                                     // open on the column of what's being learned (or the first open one)
    const id = RS.cur || (RS.q || [])[0] || (CFG.techs.find(t => ttState(t.id) === 'open') || {}).id;
    const sc = $('tt-scroll');
    if (id && sc) sc.scrollLeft = Math.max(0, L.pos[id].x - sc.clientWidth * 0.4);
  }
}
function ttCard() {
  const el = $('tt-card'), id = TT.sel;
  el.classList.toggle('show', !!id);
  if (!id) { el.innerHTML = ''; return; }
  const t = TECH[id], RS = game.research, why = researchWhy(id), st = ttState(id);
  const rate = RS.rate + RS.gold || RS.pace || 0, cost = techCost(RS.done, id), left = st === 'cur' ? cost - RS.pts : cost;
  const time = rate > 0 ? `about ${fmtTime(left / rate)} at today's pace` : 'a while: nobody is free to research';
  const needs = t.req.length ? t.req.map(r => `<span class="${RS.done.has(r) ? 'g' : ''}">${TECH[r].name}${RS.done.has(r) ? ' ✓' : ''}</span>`).join(', ') : 'nothing';
  const leads = CFG.techs.filter(x => x.req.includes(id)).map(x => x.name).join(', ');
  const uni = UNI_GATE.has(id) ? '<div class="tt-l">Needs a working university while it is researched.</div>' : '';
  const btn = st === 'queued' ? `<button data-act="out" data-id="${id}">Take it out of the line</button>`
    : st === 'open' ? `<button class="go" data-act="go" data-id="${id}">${RS.cur ? 'Line it up' : 'Research this'}</button>`
    : '';
  el.innerHTML = `<button class="x" data-act="shut" aria-label="Close">✕</button>
    <div class="tt-pic"><img src="techs/pics/g_${id}.jpg?v=88" alt="${t.name}" onerror="this.parentNode.style.display='none'"></div>
    <div class="tt-cb"><div class="tt-cn">${t.name}</div>
    <div class="tt-l d">${TT_ERAS[t.era] || ''} · ${TT_BRANCHES[TECH_BRANCH[id]] || ''}</div>
    ${id === ttSuggest() ? '<div class="tt-l g">★ Suggested: one of the earliest you can research, and it suits what your realm makes.</div>' : ''}
    <div class="tt-st ${st}">${st === 'open' ? (RS.cur ? 'You can line it up' : 'You can research it now') : st === 'cur' ? `Researching now: ${Math.floor(researchFrac() * 100)}%` : why}</div>
    <div class="tt-l">${techSummary(id)}</div>
    <div class="tt-l"><b>Needs:</b> ${needs}${leads ? ` · <b>Leads to:</b> ${leads}` : ''}</div>${uni}
    ${st !== 'done' ? `<div class="tt-l d">${st === 'cur' ? 'Done in' : 'Takes'} ${time}.${st === 'cur' ? ' Once started, a technology is finished before another begins.' : ''}</div>` : ''}
    ${btn ? `<div class="tt-btns">${btn}</div>` : ''}</div>`;
}
// keep the open tree's progress up to date (from updateHud, a few times a second)
function ttTick() {
  if (!TT.open) return;
  const now = $('tt-now'); if (now && !now.matches(':hover')) now.innerHTML = ttNow();
  const RS = game.research;
  if (RS.cur) { const n = TT.el.querySelector(`.tt-node.cur .tt-ring circle`); if (n) { const C = 2 * Math.PI * (TT_R + 3); n.setAttribute('stroke-dasharray', `${(C * researchFrac()).toFixed(1)} ${C.toFixed(1)}`); } }
}
// opening the game with nothing being researched (a new world, or a save whose last technology just finished): ask the
// player to choose (a lasting notice; tap it for the tree). Not on a co-op friend's screen (the host's game asks).
function askResearch() {
  const RS = game.research;
  if (researchAuto() || RS.cur || (RS.q || []).length || RS.done.size >= CFG.techs.length || (MP.role === 'guest' && !mpRival())) return;   // (automatic: the game picks)
  const first = !RS.done.size;
  notify(first ? '🔬 Choose your first research' : '🔬 Choose your next research', `Your scientists are waiting. Open <b>Build</b> and ${say('click', 'tap')} the research box, or tap here, to open the tech tree.`, null, null, () => openTechTree(), true);
}
// the research box at the top of the Build menu opens the tree
$('research-box').addEventListener('click', () => openTechTree());

