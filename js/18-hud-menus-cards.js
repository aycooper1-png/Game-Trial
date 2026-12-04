'use strict';
// Game Trial · js/18-hud-menus-cards.js · The HUD: top bar and bottom panel; Build and Command modes; the build menu; building cards; Connect to road.
// Part 18 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// HUD
// ======================================================================
function iconFill() {
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = SVG[el.dataset.icon]; });
}
const CATEGORIES = ['Housing', 'Food', 'Resources', 'Transport', 'Military', 'Energy', 'Computing', 'Space'];
const costHtml = (cost, C) => Object.entries(cost).map(([r, n]) =>
  `<span class="${C && C.res[r] < n ? 'no' : ''}">${SVG[RES_ICON[r]]}${n}</span>`).join('');
// settings that are orders too (in co-op the second player's choice has to reach the host's game)
function setAutoDefend(on) { game.autoDefend = !!on; }
function setRecruit(on) { game.recruit = !!on; }
function setWarhead(k) { game.warhead = k === 'nuke' ? 'nuke' : 'conventional'; }
// a docked reusable rocket drops its run: its load back into the territory's stock, the plan forgotten
function shuttleUnload(sh, C) {
  if (C) for (const r in sh.cargo || {}) if (sh.cargo[r] > 0) C.res[r] = (C.res[r] || 0) + sh.cargo[r];
  sh.cargo = {}; sh.plan = []; sh.want = {}; sh.claimed = 0; sh.people = 0; sh.wantPeople = 0;
  if (sh.order) sh.order = null;
  for (const o of game.shipIns) if (o.sh === sh.id) o.sh = null;   // a shipping order it took goes back to the list
}
// one setting of a territory's C.A.I.S.: a command on or off, its war strategy, spur roads, or a share (resources, troops, energy)
function aiSet(b, key, value, sub) {
  const A = b && b.type === 'computer' ? aiState(b) : null;
  if (!A) return;
  if (key === 'cmds') { if (!AICMD[sub]) return; A.cmds[sub] = !!value; aiNote(b, `${value ? 'took on' : 'dropped'}: ${AICMD[sub].name}`); }
  else if (key === 'strat') { if (STRATS[value]) A.strat = value; }
  else if (key === 'spurs') { A.spurs = !!value; aiNote(b, value ? 'may build spur roads' : 'stopped building spur roads'); }
  else if (['pct', 'troops', 'energy'].includes(key)) A[key] = clamp(+value || 0, 0, 1);
}
function initUI() {
  $('bcard').addEventListener('pointerdown', () => { CARD_HELD = Date.now(); });
  for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { CARD_HELD = 0; });
  document.querySelector('#topbar .res.country').addEventListener('click', e => {
    if (e.target.closest('.flag')) return showInsignia(activeCountry());   // the flag: change the domain's sign and colour
    flyToCountry(activeCountry());
  });
  $('res-gold').addEventListener('click', () => showMarket());
  const mk = (wrap, list, on, suffix = '%') => {
    for (const p of list) {
      const el = document.createElement('button');
      el.className = 'pbtn'; el.textContent = p + suffix; el.dataset.p = p;
      el.addEventListener('click', () => on(p));
      $(wrap).appendChild(el);
    }
  };
  mk('pct-buttons', [10, 25, 50, 100], setPct);
  mk('troop-buttons', [25, 50, 75, 100], setTroopPct);
  setPct(game.sendPct); setTroopPct(game.troopPct);
  $('btn-build').addEventListener('click', () => toggleBuildMenu());
  $('btn-cmd').addEventListener('click', () => { setTool(null); if (game.mode === 'command') toggleCmdMenu(); else setMode('command'); });
  $('bm-close').addEventListener('click', () => toggleBuildMenu(false));
  $('cm-close').addEventListener('click', () => toggleCmdMenu(false));
  $('cf-ok').addEventListener('click', confirmGhost);
  $('cf-cancel').addEventListener('click', () => setTool(null));
  $('fallback').addEventListener('click', () => { const on = !game.fallback; if (setFallBack(on)) game.fallback = on; updateCmdMenu(); });
  $('autodef').addEventListener('click', () => { setAutoDefend(!game.autoDefend); toast(game.autoDefend ? 'Your forts will send troops to meet invaders' : 'Your forts will only defend their own walls'); updateCmdMenu(); });
  $('recruit').addEventListener('click', () => { setRecruit(!game.recruit); toast(game.recruit ? 'Your bases are training troops' : 'Your bases have stopped training troops'); updateCmdMenu(); });
  $('people-rate').addEventListener('click', e => { if (game.debug && e.target.closest('.dbg-off')) toggleDebug(); });
  $('lost-view').addEventListener('click', returnToMap);
  $('cmdmenu').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    // on a phone the panel covers the map: once you've picked what a tap does, it gets out of the way
    const covers = () => { const r = $('cmdmenu').getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.35; };
    if (b.dataset.cmd) { setCmd(b.dataset.cmd); if (covers()) toggleCmdMenu(false); }
    const act = b.dataset.act;
    if (act === 'fire') { setAiming(!game.aiming); if (game.aiming && covers()) toggleCmdMenu(false); }
    else if (act === 'next') { nextCountry(1); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'map') { toggleMapView(); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'home') { goHome(); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'drive') nextVehicle();
    else if (act === 'new') askNewGame();
    else if (act === 'mode') modePicker('Game mode', `Now: <b>${modeName()}</b>. Change how the other nations play, from now on.`, setGameMode);
    else if (act === 'debug') toggleDebug();
    else if (act === 'mute') toggleMute();
    else if (act === 'tutorial') { tutStart(); return; }
    else if (act === 'climate') { showForecast(); return; }
    else if (act === 'sendsave') { sendMyGame(); return; }
    else if (act === 'bomber') { toggleCmdMenu(false, true); setBombing(!bombing); }
    updateCmdMenu();
  });
  $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('bc-close').addEventListener('click', () => showBuildingCard(null));
  document.querySelectorAll('[data-warhead]').forEach(b => b.addEventListener('click', () => { setWarhead(b.dataset.warhead); updateCmdMenu(); }));
  for (const b of document.querySelectorAll('#dpad [data-key]')) {
    const k = b.dataset.key, up = () => { keys.delete(k); b.classList.remove('on'); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys.add(k); b.classList.add('on'); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
  }
  $('dp-settle').addEventListener('click', () => { if (game.flying) toggleEngine(game.flying); else if (game.driving) settleExpedition(game.driving); });
  $('dp-park').addEventListener('click', () => cancelAll());
  setMode('command');
  if (!TOUCH) toggleCmdMenu(true);
}
// ---------- modes: Build (place buildings) and Command (expand, attack, expeditions, fire) ----------
function setMode(m) {
  game.mode = m;
  $('btn-build').classList.toggle('on', m === 'build' || buildOpen);
  $('btn-cmd').classList.toggle('on', m === 'command' && !buildOpen);
}
function setCmd(c) {
  game.cmd = c;
  setTool(null); setAiming(false);
  if (c === 'attack') toast(say('Attack: click the land of a nation your border touches', 'Attack: tap the land of a nation your border touches'));
  if (c === 'expedition') toast(say('Expedition: click a spot outside your border (or right-click any time)', 'Expedition: tap a spot outside your border'));
  updateCmdMenu();
}
// pick a building: it appears in the middle of the screen (or under the mouse) to be moved, then confirmed
function setTool(t) {
  if (t && !isUnlocked(t)) return toast(`${CFG.buildings[t].name} needs ${TECH[CFG.buildings[t].tech].name}`);
  game.tool = t;
  if (t) {
    game.aiming = false;
    const c = tileAtScreen(cw / 2, ch / 2);
    let start = c;
    if (TOUCH || !mouse.in) {                     // start on your own land near the middle of the screen
      let best = -1, bd = Infinity;
      const cx = c % W, cy = (c / W) | 0;
      for (let dy = -30; dy <= 30; dy++) for (let dx = -30; dx <= 30; dx++) {
        const x = cx + dx, y = cy + dy, d = dx * dx + dy * dy;
        if (d < bd && inb(x, y) && !canBuild(idx(x, y), t)) { bd = d; best = idx(x, y); }
      }
      if (best >= 0) start = best;
    } else start = tileAtScreen(mouse.x, mouse.y);
    game.ghost = t === 'bridge' ? { type: t, i: -1, a: -1, set: false } : { type: t, i: start, set: TOUCH || !mouse.in };
    if (t === 'bridge') toast(say('Click your coast where the bridge starts, then the land across the water', 'Tap your coast where the bridge starts, then the land across the water'));
    setMode('build');
    toggleCmdMenu(false, true);
  } else {
    game.ghost = null;
    if (game.mode === 'build') setMode('command');
  }
  $('confirmbar').classList.toggle('show', !!t);
  canvas.classList.toggle('building', !!t);
  updateConfirm();
}
function confirmGhost() {
  const g = game.ghost;
  if (!g) return;
  if (g.type === 'bridge') { if (g.a >= 0 && g.i >= 0 && buildBridge(g.a, g.i)) setTool(null); else updateConfirm(); return; }
  if (!g.set && !TOUCH) { toast('Click where it should go first'); return; }
  if (tryBuild(g.i, g.type)) {
    if (!TOUCH) g.set = false;                     // desktop: the next one follows the mouse again
    toast(`${CFG.buildings[g.type].name} placed. ${say('Click to place another, or press Esc', 'Tap elsewhere to place another, or Done')}.`);
  }
  updateConfirm();
}
// how many territories you hold, on every world (the wording of several messages depends on it)
function domainCount() {
  let n = 0;
  forWorlds(() => { n += game.countries.filter(c => c.alive && c.tiles).length; });
  return n;
}
// placing a building its territory can't pay for: what would really happen, said plainly
function shortLine(C, short, i) {
  const what = Object.keys(short).join(', ');
  if (domainCount() < 2) return `<span class="r">Not enough ${what}: ${C.short} needs ${costText(short)} more</span>`;
  const here = importPlan(C, short, i);
  if (here) return `<span class="a">${C.short} is short of ${what}: you'll be asked to import it from ${here.from.map(f => game.countries[f.id].short).join(', ')}</span>`;
  if (importPlan(C, short)) return `<span class="r">${C.short} is short of ${what}: your other territories have it, but there's no way across (link them with ports, stations or airports)</span>`;
  if (shipInPlan(C, i, short, {})) return `<span class="a">${C.short} is short of ${what}: you'll be asked to ship it in by rocket from another world</span>`;
  return `<span class="r">Not enough ${what}: ${C.short} needs ${costText(short)} more, and your other territories can't spare it</span>`;
}
// what the building being placed would do there, and why it can't go there if it can't
function updateConfirm() {
  const g = game.ghost, el = $('cf-info');
  if (!g) { el.innerHTML = ''; return; }
  if (g.type === 'bridge') {
    const p = g.a >= 0 && g.i >= 0 ? bridgePlan(g.a, g.i) : null, C = g.a >= 0 ? countryAt(g.a) : null;
    el.innerHTML = `<div class="cf-name"><span class="cf-ic">${SVG.bridge}</span>Bridge ${p && !p.why ? `<span class="cost">${costHtml(p.cost, C)}</span>` : ''}</div>
      <div class="cf-line">${g.a < 0 ? say('Click your coast where it starts', 'Tap your coast where it starts') : !p ? say('Now click the land across the water', 'Now tap the land across the water')
        : p.why ? `<span class="r">${p.why}</span>` : `<span class="g">${p.len} tile${p.len === 1 ? '' : 's'} of water · paid by ${C.short}</span>`}</div>
      <div class="cf-hint">Each tile of water costs more than the last: 10 tiles = 125 stone, 30 = 675</div>`;
    $('cf-ok').disabled = !p || !!p.why;
    return;
  }
  const type = g.type, def = CFG.buildings[type], i = g.i;
  const why = i >= 0 ? canBuild(i, type) : 'Off the map', C = i >= 0 ? countryAt(i) : null;
  const plan = !why ? planFor(i, type) : null, cost = totalCost(type, plan, i);
  let line = '';
  if (!why && C) {
    const short = shortfall(cost, C);
    line = Object.keys(short).length ? shortLine(C, short, i) : `<span class="g">Paid by ${C.short}</span>`;
    if (def.people) line += ` · ${def.people} settlers`;
    if (plan && plan.note) line += ` · <span class="d">${plan.note}</span>`;
    else if (plan && plan.routes) line += ` · <span class="g">${LINK_NAME[def.link]}: ${plan.tiles} tiles</span>`;
  }
  el.innerHTML = `<div class="cf-name"><span class="cf-ic">${SVG[type]}</span>${def.name} <span class="cost">${costHtml(cost, C)}</span></div>
    <div class="cf-line">${why ? `<span class="r">${why}</span>` : line || '&nbsp;'}</div>
    <div class="cf-hint">${say(g.set ? 'Click elsewhere or drag it to move · Enter or Confirm to build' : 'Move the mouse and click to put it down', 'Tap or drag to move it · Confirm to build')}</div>`;
  $('cf-ok').disabled = !!why || !g.set && !TOUCH;
}

// ---------- the build menu: research in progress, and every building (locked ones show the tech they need) ----------
let buildOpen = false, cmdOpen = false;
function toggleBuildMenu(force) {
  buildOpen = force === undefined ? !buildOpen : force;
  $('buildmenu').classList.toggle('show', buildOpen);
  if (buildOpen) { renderBuildMenu(); toggleCmdMenu(false, true); setAiming(false); closeDiplomacy(); showBuildingCard(null); }
  setMode(game.mode);
}
function toggleCmdMenu(force, keepMode) {
  cmdOpen = force === undefined ? !cmdOpen : force;
  $('cmdmenu').classList.toggle('show', cmdOpen);
  if (cmdOpen) { if (buildOpen) toggleBuildMenu(false); if (!keepMode && (TOUCH || innerWidth <= 700)) showBuildingCard(null);   // on a phone the menu and a building's card share the same spot
    if (!keepMode && dipOf !== -1) closeDiplomacy(); if (!keepMode) { setTool(null); setMode('command'); } updateCmdMenu(); }
}
function researchHtml() {
  const RS = game.research, t = RS.cur && TECH[RS.cur], known = RS.done.size, all = CFG.techs.length;
  if (!t) return `<div class="rs-top">🔬 <b>Every technology discovered</b> (${known} of ${all})</div>`;
  const cost = techCost(RS.done, RS.cur), f = researchFrac(), rate = RS.rate + RS.gold, eta = rate > 0 ? (cost - RS.pts) / rate : Infinity;
  return `<div class="rs-top"><span class="rs-ic">${SVG.research}</span><div class="rs-txt"><div class="lbl">TECHNOLOGY RESEARCH IN PROGRESS · ${known} OF ${all} KNOWN</div>
    <div class="rs-name">${t.name} <span class="rs-pct">${Math.floor(f * 100)}%</span><span class="rs-eta">${eta < 1e6 ? '~' + fmtTime(eta) + ' left' : 'paused: no people'}</span></div></div></div>
    <div class="rbar big"><span style="width:${(f * 100).toFixed(1)}%"></span></div>
    <div class="rs-what">${techSummary(t.id)}</div>
    <div class="rs-why">${fmtNum(RS.rate * 60)} points a minute from your ${fmtNum(game.population)} people${stationPeople() >= 1 ? ` and ${fmtNum(stationPeople())} in space` : ""}${RS.gold > 0 ? ` + ${fmtNum(RS.gold * 60)} from gold` : ''}. Picked because it uses ${t.uses.join(' and ')}.</div>`;
}
function renderBuildMenu() {
  const C = activeCountry();
  $('bm-sub').textContent = C ? (domainCount() > 1 ? `Building in ${C.short}: it pays, or you can import the rest from your other territories` : `Building in ${C.short}: it pays for what you build`) : '';
  $('research-box').innerHTML = researchHtml();
  const grid = $('bm-grid');
  grid.innerHTML = '';
  for (const cat of CATEGORIES) {
    const list = Object.entries(CFG.buildings).filter(([, b]) => b.cat === cat)
      .sort((a, b) => (a[1].tech ? TECH[a[1].tech].k + 1 : 0) - (b[1].tech ? TECH[b[1].tech].k + 1 : 0));
    if (!list.length) continue;
    const head = document.createElement('div');
    head.className = 'bm-cat'; head.textContent = cat;
    grid.appendChild(head);
    const sub = document.createElement('div');
    sub.className = 'bm-catgrid';
    grid.appendChild(sub);
    for (const [type, b] of list) {
      const open = isUnlocked(type);
      const el = document.createElement('div');
      const hint = type === 'pad' && open && !WORLD && !myStations().length && !byType('pad').some(q => q.type === 'pad' && owner[q.i]);   // the next step toward a station
      el.className = 'bm-card' + (open ? '' : ' locked') + (game.tool === type ? ' sel' : '') + (hint ? ' hint' : '');
      const status = open ? (type === 'settlement' ? `${b.people} settlers` : b.gen ? `+${b.gen} MW` : b.workers ? `${b.workers} workers` : b.link ? LINK_NAME[b.link] : b.base || b.fort ? `holds ${Math.round((b.fort ? CFG.military.fortCap : CFG.military.baseCap) * techFactor(game.research.done))}` : 'Ready')
        : `🔒 needs ${TECH[b.tech].name}${game.research.cur === b.tech ? ' (researching)' : ''}`;
      el.innerHTML = `<div class="tile">${SVG[type]}</div>
        <div class="bm-body"><div class="bm-name">${hint ? '★ ' : ''}${b.name}${hint ? ' <span class="bm-next">next step: a space station</span>' : ''}</div>
        <div class="bm-desc">${b.desc || ''}</div>
        <div class="bm-foot"><div class="cost">${costHtml(b.cost, C)}</div><div class="bm-status">${status}</div></div></div>`;
      if (open) el.addEventListener('click', () => { toggleBuildMenu(false); setTool(type); });
      sub.appendChild(el);
    }
  }
  // crafting: made from your stock on the spot, nothing to place
  const head = document.createElement('div');
  head.className = 'bm-cat'; head.textContent = 'Crafting';
  grid.appendChild(head);
  const sub = document.createElement('div');
  sub.className = 'bm-catgrid';
  grid.appendChild(sub);
  for (const [id, K] of Object.entries(CRAFTS)) {
    const open = game.research.done.has(K.tech), el = document.createElement('div');
    el.className = 'bm-card' + (open ? '' : ' locked');
    el.innerHTML = `<div class="bm-ic">${SVG[K.icon]}</div>
      <div class="bm-body"><div class="bm-name">${K.name} <span class="d">· you have ${fmtNum((C && C.res[K.res]) || 0)}</span></div>
      <div class="bm-desc">${K.desc}</div>
      <div class="bm-foot"><div class="cost">${costHtml(K.cost, C)}</div><div class="bm-status">${open ? '<button class="craft" data-n="1">Craft 1</button><button class="craft" data-n="10">Craft 10</button>' : `🔒 needs ${TECH[K.tech].name}`}</div></div></div>`;
    for (const bt of el.querySelectorAll('.craft')) bt.addEventListener('click', e => { e.stopPropagation(); craft(id, +bt.dataset.n); renderBuildMenu(); });
    sub.appendChild(el);
  }
}
function updateCmdMenu() {
  if (!cmdOpen) return;
  if ($('mode-btn')) $('mode-btn').textContent = 'Mode: ' + modeName();
  document.querySelectorAll('#cmdmenu [data-cmd]').forEach(b => b.classList.toggle('on', game.cmd === b.dataset.cmd && !game.aiming));
  const fire = document.querySelector('#cmdmenu [data-act="fire"]');
  fire.classList.toggle('on', !!game.aiming); fire.hidden = !silosOf().length && !(game.research.done.has('ipbm') && ipbmSilos().length);
  const bomb = document.querySelector('#cmdmenu [data-act="bomber"]');
  bomb.hidden = !game.research.done.has('bombers') || !bomberAirports().length; bomb.classList.toggle('on', bombing);
  $('warhead-row').hidden = !game.research.done.has('nukes') || !silosOf().length;
  document.querySelectorAll('[data-warhead]').forEach(b => b.classList.toggle('on', game.warhead === b.dataset.warhead));
  $('warhead-cost').textContent = game.warhead === 'nuke' ? Object.entries(CFG.nuke.cost).map(([r, n]) => `${n} ${r}`).join(' · ') : '';
  const ws = WORLDS.filter(P => P.id === WORLD || worldsWithYou().includes(P) || game.colonyShips.some(s => s.w === P.id));
  $('world-row').hidden = ws.length < 2;
  const wb = $('world-buttons'), wkey = ws.map(P => P.id).join(',') + ':' + WORLD;
  if (wb.dataset.key !== wkey) {
    wb.dataset.key = wkey; wb.innerHTML = '';
    for (const P of ws) { const el = document.createElement('button'); el.className = 'pbtn wide' + (P.id === WORLD ? ' on' : ''); el.textContent = P.short; el.addEventListener('click', () => viewWorld(P.id)); wb.appendChild(el); }
  }
  const dbg = document.querySelector('#cmdmenu [data-act="debug"]');
  dbg.textContent = game.debug ? '⚠ Creative mode: ON' : '⚠ Do not touch'; dbg.classList.toggle('on', !!game.debug);
  const mb = document.querySelector('#cmdmenu button[data-act="mute"]');
  if (mb) { mb.textContent = SND.muted ? '🔇' : '🔊'; mb.title = SND.muted ? 'Sound is off: tap to turn it on' : 'Sound is on: tap to mute'; mb.classList.toggle('on', !SND.muted); }
  const anyOut = game.expeditions.some(e => !e.auto && !e.done) || game.flights.some(f => !f.done);
  document.querySelector('#cmdmenu [data-act="drive"]').hidden = !(anyOut && !game.driving && !game.flying);
  document.querySelector('#cmdmenu [data-act="next"]').hidden = game.countries.filter(c => c.alive && c.tiles).length < 2;
  $('recruit').textContent = game.recruit ? '✓ Bases training troops' : '✕ Bases not training';
  $('recruit').classList.toggle('on', game.recruit);
  $('autodef').textContent = game.autoDefend ? '✓ Forts defend by themselves' : '✕ Forts hold back';
  $('autodef').classList.toggle('on', game.autoDefend);
  const fb = $('fallback');                         // the fighting withdrawal (Artificial Intelligence)
  fb.hidden = !canFallBack();
  fb.textContent = game.fallback ? '✓ Fall back while firing' : '⇠ Fall back while firing';
  fb.classList.toggle('on', !!game.fallback);
  allianceRow();
  const us = unitStats(), g = garrisons(), bases = g.filter(b => b.type === 'base').length, forts = g.length - bases;
  const marching = game.armies.reduce((a, q) => a + q.n, 0), fighting = game.attacks.reduce((a, q) => a + q.units, 0);
  $('army-info').innerHTML = isUnlocked('base') ? `<b class="g">${fmtNum(totalUnits())} ${us.type.name}</b> · reach ${strikeReach()} tiles · ${bases} base${bases === 1 ? '' : 's'}, ${forts} fortress${forts === 1 ? '' : 'es'}${marching >= 1 ? ` · ${fmtNum(marching)} marching` : ''}${fighting >= 1 ? ` · ${fmtNum(fighting)} fighting` : ''}<br><span class="d">attack ${us.atk.toFixed(1)} · toughness ${us.hp.toFixed(1)} · speed ${us.speed.toFixed(1)}${us.range ? ` · range ${us.range} tile${us.range === 1 ? '' : 's'}` : ''}</span>`
    : `<span class="d">No army yet: research ${TECH.warrior.name} for military bases.</span>`;
  $('cm-sub').textContent = game.aiming ? 'Aiming: click a target in range' : { expand: 'Click past your border to claim land', attack: "Click a neighbour's land to attack", expedition: 'Click where the expedition should go' }[game.cmd];
}

// ---------- one of your buildings: tap it (in Command mode) to see it and act on it ----------
// a road running over (or right beside) a building joins it to the network as surely as a road built to it: haulers
// stop on the road there, as long as it takes to load or unload, and drive on
const roadTouch = i => { const x = i % W, y = (i / W) | 0; for (const [dx, dy] of D8) if (inb(x + dx, y + dy) && (NET[idx(x + dx, y + dy)] & 1)) return true; return !!(NET[i] & 1); };
const isConnected = b => b.type === 'settlement' || game.connects.some(c => c.a === b.i) || roadTouch(b.i);
// where a hauler stops for a building on a road: the nearest point of the road (null if no road touches it)
function roadStop(i) {
  if (!roadTouch(i)) return null;
  const [cx, cy] = tileCenter(i), G = netGraph();
  let best = null, bd = 2.6;                       // within about a tile and a half
  for (const e of G.edges) {
    if (e.kind === 'wall' || cx < e.x0 - 2 || cx > e.x1 + 2 || cy < e.y0 - 2 || cy > e.y1 + 2) continue;
    for (let k = e.lo; k <= e.hi; k++) { const p = e.L.pts[k], d = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (d < bd) { bd = d; best = p; } }
  }
  return best;
}
// a road out to building b: to the nearest road (or settlement) of its domain within reach. { line, to, cost } or a reason
function connectPlan(b, own = null) {
  const C = countryAt(b.i), R = CFG.roads.connectReach, bx = b.i % W, by = (b.i / W) | 0;
  // when re-routing: its own road doesn't count as a road to join; nor does the road to a spot you picked (round 28)
  const pk = game.connects.find(c => c.pick && c.a === b.i);
  const mine = own || pk ? new Set([...(own ? own.tiles : []), ...(pk ? pk.tiles : [])]) : null;
  if (!C) return { why: 'Not your land' };
  let to = -1, td = Infinity;
  const scan = R => {
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const d = dx * dx + dy * dy;
      if (d >= td || d > R * R || !inb(bx + dx, by + dy)) continue;
      const t = idx(bx + dx, by + dy);
      if (t === b.i || countryAt(t) !== C) continue;
      if (((NET[t] & 1) && !(mine && mine.has(t))) || building[t] === BLD_CODE.settlement) { td = d; to = t; }
    }
  };
  scan(R);
  if (to < 0 && !own) scan(CFG.roads.connectFar);  // nothing near (a far-off mine or rig): look further; the road just costs more
  if (to < 0) return { why: `No road or settlement of ${C.short} within ${own ? R : CFG.roads.connectFar} tiles` };
  let line = makeLine(b.i, to, sideOf(b.i), true, td > R * R ? 60000 : 20000);
  if (!line && !own) {                             // the nearest road can't be reached over your land: try the nearest settlement on this land
    const S = nearestSettlement(C, bx + 0.5, by + 0.5);
    if (S && S.i !== to && S.i !== b.i && sameLand(S.i, b.i)) { line = makeLine(b.i, S.i, sideOf(b.i), true, 60000); if (line) to = S.i; }
  }
  if (!line) return { why: game.walls.length ? 'No way over your land from here to the road (roads go through a wall only at its fortresses)' : 'No way over your land from here to the road' };
  if (!roadThroughWalls(line, true)) return { why: 'A wall is in the way: roads go through a wall only at its fortresses' };
  const RC = CFG.roads;
  return { line, to, cost: { stone: Math.max(RC.connectMin, Math.ceil(line.len * RC.connectPerTile)) } };
}
function connectToRoad(b) {
  if (typeof b === 'number') b = buildingAt(b);    // (the order by tile, from a second player's game)
  if (!b) return false;
  if (game.connects.some(c => c.a === b.i && !c.pick)) return toast('It already has its road to the nearest road');
  const P = connectPlan(b), C = countryAt(b.i);
  if (P.why) return toast(P.why);
  const miss = missingFor(P.cost, C);
  if (miss) return toast(`${C.short} needs ${P.cost.stone} stone for this road (it has ${fmtNum(C.res.stone)})`);
  C.res.stone -= P.cost.stone;
  roadThroughWalls(P.line);
  game.connects.push({ a: b.i, b: P.to, ...P.line });
  markNet();
  floatText(b.i % W + 0.5, ((b.i / W) | 0) - 1, `Road: ${Math.round(P.line.len)} tiles`, '#7bd389');
  showBuildingCard(b);
}
// ---------- round 28: Connect to road, two ways ----------
// "Nearest road" (as before: 30 tiles, then 90) or "Select location": tap one of your roads, buildings or settlements
// within PICK_REACH tiles (owner's number), see the dashed road and its price, Confirm. A building may have one of each.
// Either is greyed out, with the reason, when it can't be done.
const PICK_REACH = 30;
// a road (of this territory) running right beside b, other than its own roads out
function besideRoad(b) {
  const own = new Set(game.connects.filter(c => c.a === b.i).flatMap(c => c.tiles)), x = b.i % W, y = (b.i / W) | 0;
  for (const [dx, dy] of [[0, 0], ...D8]) { const t = idx(x + dx, y + dy); if (inb(x + dx, y + dy) && (NET[t] & 1) && !own.has(t)) return true; }
  return false;
}
// the two choices for building b, each { label, off, why }
function connectChoices(b) {
  const near = game.connects.some(c => c.a === b.i && !c.pick), pick = game.connects.some(c => c.a === b.i && c.pick);
  const out = [];
  if (near) out.push({ id: 'near', label: 'Nearest road: already built', off: true });
  else if (besideRoad(b)) out.push({ id: 'near', label: 'Nearest road: it is already beside a road', off: true });
  else { const P = connectPlan(b), C = countryAt(b.i); out.push(P.why ? { id: 'near', label: `Nearest road: ${P.why.toLowerCase()}`, off: true } : { id: 'near', label: `Nearest road · ${P.cost.stone} stone`, off: !C || C.res.stone < P.cost.stone, P }); }
  if (pick) out.push({ id: 'pick', label: 'Select location: already built', off: true });
  else if (!pickTargets(b).length) out.push({ id: 'pick', label: `Select location: nothing of yours within ${PICK_REACH} tiles`, off: true });
  else out.push({ id: 'pick', label: 'Select location…', off: false });
  return out;
}
function askConnect(b) {
  const ch = connectChoices(b), C = countryAt(b.i);
  showModal(`<div class="md-title">Connect to road</div><div class="md-body">Lay a road out from this ${CFG.buildings[b.type].name.toLowerCase()}, paid in stone by ${C ? C.short : 'its territory'}${C ? ` (it has ${fmtNum(C.res.stone)})` : ''}:
    <br>· <b>Nearest road</b>: straight to the closest road or settlement.
    <br>· <b>Select location</b>: tap any of your roads, buildings or settlements within ${PICK_REACH} tiles.
    <br>It can have one of each.</div>`,
    [...ch.map(o => ({ label: o.label, cls: o.off ? '' : 'go', off: o.off, act: () => (o.id === 'near' ? connectToRoad(b.i) : startPick(b)) })), { label: 'Cancel', act: () => {} }]);
}
// what a picked road can go to: road tiles of this territory (every other one, to keep it light) and its buildings,
// within reach of b (its own roads out don't count)
function pickTargets(b) {
  const C = countryAt(b.i), bx = b.i % W, by = (b.i / W) | 0, R = PICK_REACH, out = [];
  if (!C) return out;
  const own = new Set(game.connects.filter(c => c.a === b.i).flatMap(c => c.tiles));
  for (const q of game.buildings) {
    if (q === b || (q.site && q.site.type === q.type)) continue;   // (not a building that's still only a site)
    const d = Math.hypot(q.i % W - bx, ((q.i / W) | 0) - by);
    if (d > R || d < 1.5 || countryAt(q.i) !== C) continue;
    out.push({ t: q.i, kind: 'bld' });
  }
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R || dx * dx + dy * dy < 4 || !inb(bx + dx, by + dy)) continue;
    const t = idx(bx + dx, by + dy);
    if ((NET[t] & 1) && !own.has(t) && countryAt(t) === C) out.push({ t, kind: 'road' });
  }
  return out;
}
// the road from b to tile `to`: { line, to, cost } or { why }
function pickPlan(b, to) {
  const C = countryAt(b.i);
  if (!C || to < 0 || countryAt(to) !== C) return { why: 'Pick one of your own roads, buildings or settlements' };
  if (Math.hypot(to % W - b.i % W, ((to / W) | 0) - ((b.i / W) | 0)) > PICK_REACH + 0.5) return { why: `Too far: at most ${PICK_REACH} tiles` };
  const line = makeLine(b.i, to, sideOf(b.i), true, 20000);
  if (!line) return { why: 'No way over your land to there' };
  if (!roadThroughWalls(line, true)) return { why: 'A wall is in the way: roads go through a wall only at its fortresses' };
  const RC = CFG.roads;
  return { line, to, cost: { stone: Math.max(RC.connectMin, Math.ceil(line.len * RC.connectPerTile)) } };
}
const PK = { from: -1, to: -1, P: null, T: null, n: 0 };   // picking a spot: the building, the spot, its plan, the targets
function startPick(b) {
  PK.from = b.i; PK.to = -1; PK.P = null; PK.T = pickTargets(b); PK.n = game.buildings.length;
  showBuildingCard(null); if (cmdOpen && (TOUCH || innerWidth <= 700)) toggleCmdMenu(false);   // (on a phone the menu would cover the map)
  pickHint();
}
function cancelPick(say0) { PK.from = -1; PK.to = -1; PK.P = null; PK.T = null; pickHint(); if (say0) toast('Road cancelled'); }
// a tap while picking: the nearest target to the finger, generously (a tile is small on a phone)
function pickAt(x, y) {
  const b = buildingAt(PK.from);
  if (!b) return cancelPick();
  if (PK.n !== game.buildings.length) { PK.T = pickTargets(b); PK.n = game.buildings.length; }
  const R = Math.max(TOUCH ? 46 : 30, cam.zoom * 1.2);
  let best = null, bd = R;
  for (const q of PK.T) {
    const [sx, sy] = toScreen(...tileCenter(q.t)), d = Math.hypot(sx - x, sy - y) - (q.kind === 'bld' ? 8 : 0);   // a building wins a near tie
    if (d < bd) { bd = d; best = q; }
  }
  if (!best) return toast(say('Click on or near one of your roads or buildings inside the circle', 'Tap on or near one of your roads or buildings inside the circle'));
  PK.to = best.t; PK.P = pickPlan(b, best.t);
  if (PK.P.why) toast(PK.P.why);
  pickHint();
}
function confirmPick() {
  if (PK.from < 0 || PK.to < 0 || !PK.P || PK.P.why) return;
  const a = PK.from, to = PK.to;
  cancelPick();
  connectPick(a, to);
  const b = buildingAt(a); if (b) showBuildingCard(b);
}
// the order (by tiles, so a second player's game can send it): lay the road from building at a to tile to
function connectPick(a, to) {
  const b = buildingAt(a);
  if (!b) return false;
  if (game.connects.some(c => c.pick && c.a === a)) { toast('It already has a road to a spot you picked'); return false; }
  const P = pickPlan(b, to), C = countryAt(a);
  if (P.why) { toast(P.why); return false; }
  if (missingFor(P.cost, C)) { toast(`${C.short} needs ${P.cost.stone} stone for this road (it has ${fmtNum(C.res.stone)})`); return false; }
  C.res.stone -= P.cost.stone;
  roadThroughWalls(P.line);
  game.connects.push({ a, b: to, pick: true, ...P.line });
  markNet(); graphVer++; planCache.key = null;
  floatText(a % W + 0.5, ((a / W) | 0) - 1, `Road: ${Math.round(P.line.len)} tiles`, '#7bd389');
  return true;
}
// the banner while picking: what to do, the price once a spot is picked, Confirm and Cancel
function pickHint() {
  let el = $('pick-hint');
  if (PK.from < 0) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div'); el.id = 'pick-hint';
    el.innerHTML = '<span></span><button class="go">Confirm</button><button>Cancel</button>';
    const [ok, no] = el.querySelectorAll('button');
    ok.onclick = () => confirmPick(); no.onclick = () => cancelPick(true);
    document.body.appendChild(el);
  }
  const C = countryAt(PK.from), P = PK.P, ok = P && !P.why && C && C.res.stone >= P.cost.stone;
  el.querySelector('span').innerHTML = !P ? say('Road: click one of your roads or buildings inside the circle', 'Road: tap one of your roads or buildings inside the circle')
    : P.why ? P.why : `Road: ${Math.round(P.line.len)} tiles · <b>${P.cost.stone} stone</b>${C && C.res.stone < P.cost.stone ? ` (${C.short} has ${fmtNum(C.res.stone)})` : ''}`;
  el.querySelector('button').disabled = !ok;
}
// drawn while picking: the reach circle, the targets faintly, the picked spot and the dashed road to it
function drawPick(z) {
  if (PK.from < 0) return;
  const b = buildingAt(PK.from);
  if (!b) { cancelPick(); return; }
  if (!$('pick-hint')) pickHint();
  const [bx, by] = toScreen(...tileCenter(b.i)), pulse = 0.55 + 0.45 * Math.sin(game.time * 5);
  ctx.save();
  ctx.beginPath(); ctx.arc(bx, by, PICK_REACH * z, 0, Math.PI * 2);
  ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(242,193,78,0.7)'; ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(242,193,78,0.06)'; ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by, Math.max(14, z * 1.2), 0, Math.PI * 2); ctx.strokeStyle = 'rgba(242,193,78,0.95)'; ctx.lineWidth = 3; ctx.stroke();
  if (PK.T) for (const q of PK.T) if (q.kind === 'bld') {      // the buildings it can go to glow a little
    const [sx, sy] = toScreen(...tileCenter(q.t));
    if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) continue;
    ctx.beginPath(); ctx.arc(sx, sy, Math.max(10, z * 0.9), 0, Math.PI * 2); ctx.strokeStyle = `rgba(123,211,137,${0.35 + 0.3 * pulse})`; ctx.lineWidth = 2; ctx.stroke();
  }
  if (PK.to >= 0) {
    const [tx, ty] = toScreen(...tileCenter(PK.to)), bad = !PK.P || PK.P.why;
    ctx.beginPath(); ctx.arc(tx, ty, Math.max(12, z * 1) + pulse * 4, 0, Math.PI * 2); ctx.strokeStyle = bad ? 'rgba(255,107,107,0.95)' : 'rgba(123,211,137,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([Math.max(5, z * 0.6), Math.max(4, z * 0.4)]); ctx.lineWidth = Math.max(2.5, z * 0.35);
    ctx.strokeStyle = bad ? 'rgba(255,107,107,0.85)' : 'rgba(242,193,78,0.95)';
    ctx.beginPath();
    if (!bad) PK.P.line.pts.forEach((p, k) => { const [x, y] = toScreen(p[0], p[1]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    else { ctx.moveTo(bx, by); ctx.lineTo(tx, ty); }
    ctx.stroke(); ctx.setLineDash([]);
    if (!bad) { const m = PK.P.line.pts[(PK.P.line.pts.length / 2) | 0], [mx, my] = toScreen(m[0], m[1]); pill(mx, my - 14, `${PK.P.cost.stone} stone`, { fg: '#f2c14e' }); }
  }
  ctx.restore();
}
// walls: pick a fort, then another one within range in the same domain
const wallPlanMemo = { from: -1, t: 0, n: 0, map: new Map() };
function wallPlanCached(a, b) {
  const M = wallPlanMemo;
  if (M.from !== a.i || game.time - M.t > 2 || M.n !== game.walls.length) Object.assign(M, { from: a.i, t: game.time, n: game.walls.length, map: new Map() });
  if (!M.map.has(b.i)) M.map.set(b.i, wallPlan(a, b));
  return M.map.get(b.i);
}
function wallPlan(a, b) {
  const WC = CFG.walls, A = countryAt(a.i);
  if (a.i === b.i) return { why: 'Pick a different fortress' };
  if (countryAt(b.i) !== A) return { why: 'Both fortresses must be in the same domain' };
  const d = Math.hypot(a.i % W - b.i % W, ((a.i / W) | 0) - ((b.i / W) | 0));
  if (d > WC.range) return { why: `Too far apart: ${Math.round(d)} tiles (a wall can run up to ${WC.range})` };
  if (game.walls.some(w => (w.a === a.i && w.b === b.i) || (w.a === b.i && w.b === a.i))) return { why: 'They already have a wall between them' };
  const line = wallLine(a.i, b.i, sideOf(a.i));
  if (!line) return { why: 'No way between them for a wall: it has to stay on your land, out of the water, and clear of resources and buildings' };
  return { line, cost: { stone: Math.ceil(line.len * WC.stonePerTile) } };
}
function pickWallEnd(b) {
  const a = buildingAt(game.wallFrom);
  if (!a || a.type !== 'fort') { game.wallFrom = -1; wallHint(); return; }
  const P = wallPlan(a, b), C = countryAt(a.i);
  if (P.why) return toast(P.why + say('. Pick another fortress, or Esc to cancel.', '. Pick another fortress, or Cancel.'));   // the first fortress stays picked
  game.wallFrom = -1; wallHint();
  showModal(`<div class="md-title">Build a wall?</div><div class="md-body">${Math.round(P.line.len)} tiles of wall between your fortresses, for <b>${P.cost.stone} stone</b> from ${C.short} (it has ${fmtNum(C.res.stone)}).
    Raiders struggle to cross it, the land beside it is ${CFG.walls.defense}x harder to take, and your troops march along it.</div>`,
    [{ label: 'Build the wall', cls: 'go', act: () => buildWall(a.i, b.i) }, { label: 'Cancel', act: () => {} }]);
}
// a wall between two of your fortresses (paid in stone by the first one's domain)
function buildWall(ai, bi) {
  const a = buildingAt(ai), b = buildingAt(bi);
  if (!a || !b || a.type !== 'fort' || b.type !== 'fort') return false;
  const P = wallPlan(a, b), C = countryAt(a.i);
  if (P.why) { toast(P.why); return false; }
  if (C.res.stone < P.cost.stone) { toast(`${C.short} doesn't have enough stone`); return false; }
  C.res.stone -= P.cost.stone;
  game.walls.push({ a: a.i, b: b.i, ...P.line, dmg: 0, up: {} });
  markNet();
  floatText(a.i % W + 0.5, ((a.i / W) | 0) - 1, 'Wall built', '#7bd389');
  return true;
}
