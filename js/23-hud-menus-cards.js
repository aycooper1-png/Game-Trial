'use strict';
// Game Trial · js/23-hud-menus-cards.js · The HUD: icons, Build and Command modes, the build menu, building cards.
// Part 23 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// HUD
// ======================================================================
function iconFill() {
  document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = SVG[el.dataset.icon]; });
}
const CATEGORIES = ['Housing', 'Food', 'Resources', 'Storage', 'Transport', 'Military', 'Energy', 'Computing', 'Space'];   // (v104: Storage)
const costHtml = (cost, C) => Object.entries(cost).map(([r, n]) =>
  `<span class="${C && C.res[r] < n ? 'no' : ''}">${SVG[RES_ICON[r]]}${n}</span>`).join('');
// settings that are orders too (in co-op the second player's choice has to reach the host's game)
function setAutoDefend(on) { game.autoDefend = !!on; }
function setRecruit(on) { game.recruit = !!on; }
function setWarhead(k) { game.warhead = k === 'nuke' || k === 'hbomb' ? k : 'conventional'; }
// a docked reusable rocket drops its run: its load back into the territory's stock, the plan forgotten
function shuttleUnload(sh, C) {
  if (C) for (const r in sh.cargo || {}) if (sh.cargo[r] > 0) C.res[r] = (C.res[r] || 0) + sh.cargo[r];
  sh.cargo = {}; sh.plan = []; sh.want = {}; sh.claimed = 0; sh.wclaim = 0; sh.people = 0; sh.wantPeople = 0;
  if (sh.order) sh.order = null;
  for (const o of game.shipIns) if (o.sh === sh.id) o.sh = null;   // a shipping order it took goes back to the list
}
// one setting of a territory's C.A.I.S.: a job on or off, a permission, a finer choice (AIOPT), its war strategy, or a share (resources, troops, energy)
function aiSet(b, key, value, sub) {
  const A = b && b.type === 'computer' ? aiState(b) : null;
  if (!A) return;
  if (key === 'cmds') { if (!AICMD[sub]) return; A.cmds[sub] = !!value; aiNote(b, `${value ? 'took on' : 'dropped'}: ${AICMD[sub].name}`); }
  else if (key === 'strat') { if (STRATS[value]) { A.strat = value; A.now = null; } }
  else if (key === 'perm') { if (!AIPERM[sub]) return; A.perm[sub] = !!value; aiNote(b, `${value ? 'you allowed' : 'you no longer allow'}: ${AIPERM[sub].name}`); }
  else if (key === 'opt') { const d = AIOPT[sub]; if (d === undefined) return; if (Array.isArray(d)) { if (d.includes(value)) A.opt[sub] = value; } else A.opt[sub] = !!value; }
  else if (key === 'energy' && aiHolds(b) && value < 0.999) toast('The AI will not give the power back.');   // (owner, 2026-12-23)
  else if (['pct', 'troops', 'energy'].includes(key)) A[key] = clamp(+value || 0, 0, 1);
}
function initUI() {
  $('bcard').addEventListener('pointerdown', () => { CARD_HELD = Date.now(); });
  for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, () => { CARD_HELD = 0; });
  document.querySelector('#topbar .res.country').addEventListener('click', e => {
    if (e.target.closest('.flag')) return showInsignia(activeCountry());   // the flag: change the domain's sign and colour
    flyToCountry(activeCountry());
  });
  $('res-gold').addEventListener('click', () => { if (!labUiOK('trade')) return labNo('Trade'); showMarket(); });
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
  setPct(game.sendPct);                             // (1.55: one share for people and troops)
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
  // the Command menu, the ☰ menu and the buttons in the map's corner share one set of actions (1.55)
  const onAct = e => {
    const b = e.target.closest('button');
    if (!b) return;
    // on a phone the panel covers the map: once you've picked what a tap does, it gets out of the way
    const covers = () => { if (!cmdOpen) return false; const r = $('cmdmenu').getBoundingClientRect(); return r.width * r.height > innerWidth * innerHeight * 0.35; };
    if (b.dataset.cmd) { setCmd(b.dataset.cmd); if (covers()) toggleCmdMenu(false); }
    const act = b.dataset.act;
    if (act !== 'gmenu' && act && e.currentTarget.id === 'gmenu' && !['mute', 'mode'].includes(act)) toggleGameMenu(false);   // (the ☰ menu closes once you've picked)
    if (act === 'gmenu') { toggleGameMenu(); return; }
    else if (act === 'gmclose') { toggleGameMenu(false); return; }
    else if (act === 'strike') { strikeChoice(); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'fire') { setAiming(!game.aiming); if (game.aiming && covers()) toggleCmdMenu(false); }
    else if (act === 'next') { nextCountry(1); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'map') { toggleMapView(); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'home') { goHome(); if (covers()) toggleCmdMenu(false, true); }
    else if (act === 'drive') nextVehicle();
    else if (act === 'new') askNewGame();
    else if (act === 'mode') modePicker('Game mode', `Now: <b>${modeName()}</b>. Change how the other nations play, from now on.`, setGameMode);
    else if (act === 'debug') toggleDebug();
    else if (act === 'mute') toggleMute();
    else if (act === 'tutorial') { tutStart(); return; }
    else if (act === 'updates') { showUpdateLog(); return; }   // v105: the update log
    else if (act === 'events') { showEventLog(); return; }
    else if (act === 'council') { councilOpen('council'); return; }   // (1.82)
    else if (act === 'brain') { brainOpen(); return; }   // 2.0 (js/70)
    else if (act === 'visitors') { visitsOpen(); return; }   // 2.0 (js/68)
    else if (act === 'race') { councilOpen('race'); return; }
    else if (act === 'chron') { chronOpen(); return; }
    else if (act === 'controls') { showControls(); return; }   // (2026-12-17) the controls box
    else if (act === 'simple-yes' || act === 'simple-no') { setSimple(act === 'simple-yes'); return; }   // (2026-12-17) the simplified view     // (2026-12-16) the event log
    else if (act === 'climate') { showForecast(); return; }
    else if (act === 'sendsave') { sendMyGame(); return; }
    else if (act === 'bomber') { toggleCmdMenu(false, true); setBombing(!bombing); }
    updateCmdMenu(); updateGameMenu();
  };
  for (const id of ['cmdmenu', 'gmenu', 'mapnav']) $(id).addEventListener('click', onAct);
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
  if (c && c !== 'none' && !labCmdOK(c)) return labNo(c[0].toUpperCase() + c.slice(1));   // the test lab (v96)
  game.cmd = c;
  setTool(null); setAiming(false);
  if (c === 'attack') toast(say('Attack: click the land of a nation your border touches', 'Attack: tap the land of a nation your border touches'));
  if (c === 'expedition') toast(say('Expedition: click a spot outside your border (or right-click any time)', 'Expedition: tap a spot outside your border'));
  updateCmdMenu();
}
// pick a building: it appears in the middle of the screen (or under the mouse) to be moved, then confirmed
function setTool(t) {
  if (t && !labBuildOK(t)) return labNo(CFG.buildings[t].name);   // the test lab (v96)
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
    if (planning) { if (!TOUCH) g.set = false; updateConfirm(); return; }
    typeof sfx === 'function' && sfx('place'); game.puffs.push({ x: g.i % W + 0.5, y: ((g.i / W) | 0) + 0.5, t: 0, seed: 0, ring: 'rgba(160,230,170,1)', r: 1.6 });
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
  const what = Object.keys(short).map(saleWord).join(', ');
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
  const was = buildOpen;
  buildOpen = force === undefined ? !buildOpen : force;
  $('buildmenu').classList.toggle('show', buildOpen);
  if (buildOpen) { if (!was) tierPick.clear(); renderBuildMenu(); toggleCmdMenu(false, true); setAiming(false); closeDiplomacy(); showBuildingCard(null); }
  setMode(game.mode);
}
function toggleCmdMenu(force, keepMode) {
  cmdOpen = force === undefined ? !cmdOpen : force;
  $('cmdmenu').classList.toggle('show', cmdOpen);
  if (cmdOpen) { if (buildOpen) toggleBuildMenu(false); if (!keepMode && (TOUCH || innerWidth <= 700)) showBuildingCard(null);   // on a phone the menu and a building's card share the same spot
    if (!keepMode && dipOf !== -1) closeDiplomacy(); if (!keepMode) { setTool(null); setMode('command'); } updateCmdMenu(); }
}
function researchHtml() {
  // 1.55 (owner): one line; what it does, points a minute and the line ahead only show once you tap it (the tech tree)
  const RS = game.research, t = RS.cur && TECH[RS.cur], known = RS.done.size, all = CFG.techs.length, q = RS.q || [];
  const ic = `<span class="rs-ic">${SVG.research}</span>`, go = '<span class="rs-go">›</span>';
  if (!t) {
    if (known >= all) return `<div class="rs-line">${ic}<div class="rs-txt"><b>Every technology discovered</b></div></div>`;
    const wait = q.length && RS.blocked;
    return `<div class="rs-line">${ic}<div class="rs-txt"><b>${wait ? 'Waiting for a working university' : researchAuto() ? 'Nothing left to research yet' : 'Choose your next research'}</b></div>${go}</div>`;
  }
  const cost = techCost(RS.done, RS.cur), f = researchFrac(), rate = RS.rate + RS.gold, eta = rate > 0 ? (cost - RS.pts) / rate : Infinity;
  const when = RS.blocked ? 'paused: university closed' : eta < 1e6 ? '~' + fmtTime(eta) : 'paused: no people';
  return `<div class="rs-line">${ic}<div class="rs-txt"><div><b>${t.name}</b> <span class="rs-pct">${Math.floor(f * 100)}%</span> <span class="rs-eta">· ${when}${researchAuto() ? ' · <span class="rs-auto">auto</span>' : ''}</span></div>
    <div class="rbar"><span style="width:${(f * 100).toFixed(1)}%"></span></div></div>${go}</div>`;
}
// v99 (owner, 2026-12-07: "make the building menu more streamlined with options up top for just looking at one type of
// building ... small buttons below the technology area. There will be an all button followed by a bunch of buttons with
// little icons for each different type of building"): All, then one small icon per kind; opens on All every time (owner);
// locked buildings still show in each kind (owner); a kind with nothing unlocked yet is dimmed, still tappable (AI's choice).
// (2026-12-16, owner: "you stay in the section of the build menu that you selected before you left it last time")
let bmKind = (() => { try { return localStorage.getItem('gt-bmkind') || null; } catch (e) { return null; } })();
const bmRemember = () => { try { if (bmKind) localStorage.setItem('gt-bmkind', bmKind); else localStorage.removeItem('gt-bmkind'); } catch (e) { /* private mode */ } };
const BM_ICON = {                                  // little icons, drawn for the game (24 × 24)
  Housing: '<path d="M4 11.5 L12 4.5 L20 11.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M6.5 10.5 V19.5 H17.5 V10.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="10.3" y="14" width="3.4" height="5.5" fill="currentColor"/>',
  Food: '<path d="M12 21 V8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><g fill="currentColor"><ellipse cx="9.6" cy="9" rx="1.7" ry="3" transform="rotate(-28 9.6 9)"/><ellipse cx="14.4" cy="9" rx="1.7" ry="3" transform="rotate(28 14.4 9)"/><ellipse cx="9.6" cy="13.6" rx="1.7" ry="3" transform="rotate(-28 9.6 13.6)"/><ellipse cx="14.4" cy="13.6" rx="1.7" ry="3" transform="rotate(28 14.4 13.6)"/><ellipse cx="12" cy="4.6" rx="1.5" ry="2.6"/></g>',
  Resources: '<g transform="rotate(-40 12 12)"><path d="M3.5 9.5 Q12 3 20.5 9.5 Q12 6.2 3.5 9.5 Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6.5 L12 21.5" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></g>',
  Storage: '<path d="M3.5 8 L12 3.8 L20.5 8 V19.5 H3.5 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="7.5" y="11" width="9" height="8.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 13.8 H16.5 M7.5 16.6 H16.5" stroke="currentColor" stroke-width="1.4"/>',   // (v104: a storehouse)
  Transport: '<circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 4.5 V19.5 M4.5 12 H19.5 M6.7 6.7 L17.3 17.3 M17.3 6.7 L6.7 17.3" stroke="currentColor" stroke-width="1.3"/>',
  Military: '<path d="M12 3.5 L19 6 V11.5 C19 16 15.8 19 12 20.5 C8.2 19 5 16 5 11.5 V6 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 9 L15 15 M15 9 L9 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  Energy: '<path d="M13.5 2.5 L5.5 13.5 H11 L9.8 21.5 L18.5 10 H13 Z" fill="currentColor" stroke="currentColor" stroke-width="0.8" stroke-linejoin="round"/>',
  Computing: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="9.6" y="9.6" width="4.8" height="4.8" fill="currentColor"/><path d="M9.5 3.5 V6.5 M14.5 3.5 V6.5 M9.5 17.5 V20.5 M14.5 17.5 V20.5 M3.5 9.5 H6.5 M3.5 14.5 H6.5 M17.5 9.5 H20.5 M17.5 14.5 H20.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  Space: '<path d="M12 2.5 C15.5 5.5 16.5 10 15.5 15 H8.5 C7.5 10 8.5 5.5 12 2.5 Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="9" r="1.7" fill="currentColor"/><path d="M8.5 12.5 L5.5 16.5 L8.8 16 M15.5 12.5 L18.5 16.5 L15.2 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10.5 17.5 L12 21.5 L13.5 17.5" fill="currentColor"/>',
  Crafting: '<path d="M14.5 4.5 A4 4 0 0 0 10 9.5 L4 15.5 L6.5 18 L12.5 12 A4 4 0 0 0 17.5 7.5 L15 10 L13 9 L12.5 7 Z" fill="currentColor"/><path d="M14 14 L19.5 19.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
};
// the row of kinds under the research box
// Choose once when opening the menu. A manual choice survives HUD refreshes and repeat placement.
const tierPick = new Map(), tierGroups = new Map();
function bmTypes() {
  const C = activeCountry(), ot = objTypes(), B = CFG.buildings;
  const open = Object.keys(B).filter(t => isUnlocked(t) && (!ot || ot.includes(t)) && (B[t].cat !== 'Storage' || revealed('store')));
  const spare = (C?.mw?.max || 0) - (C?.mw?.need || 0);
  const affordable = t => game.debug || (!missingFor(B[t].cost,C) && (!B[t].use || spare >= B[t].use));
  const groups = new Map();
  for (const t of open) {
    let root = t;
    while (typeof B[root].from === 'string') root = B[root].from;
    if (open.includes('rig') && B.rig.from.includes(t)) root = 'rig';
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(t);
  }
  tierGroups.clear();
  const shown = [];
  for (const [root, types] of groups) {
    const choices = types.length > 1 ? types.filter(affordable) : types;
    let selected = tierPick.get(root);
    if (!types.includes(selected)) {
      selected = choices.at(-1) || types[0];
      if (root === 'rig' && selected !== 'rig') {
        // Distinct resources still need separate entry points when the powered rig is out of reach.
        for (const t of types) if (t !== 'rig') { shown.push(t); tierGroups.set(t,{root,types}); }
        continue;
      }
    }
    shown.push(selected);
    if (types.length > 1) tierGroups.set(selected,{root,types});
  }
  return shown;
}
function addTierSwitch(el,type) {
  const group = tierGroups.get(type);
  if (!group) return;
  const {root,types} = group, n = types.indexOf(type);
  const row = document.createElement('div');
  row.className = 'tier-row';
  row.innerHTML = '<button aria-label="Previous building">◀</button><span>' + (root === 'rig' ? 'Type ' : 'Level ') + (n+1) + ' / ' + types.length + '</span><button aria-label="Next building">▶</button>';
  row.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.tagName !== 'BUTTON') return;
    const next = types[(n + (e.target === row.firstChild ? -1 : 1) + types.length) % types.length];
    tierPick.set(root,next);
    const y = el.getBoundingClientRect().top;
    renderBuildMenu();
    const card = $('bm-grid').querySelector('[data-tier="'+next+'"]');
    if (card) {
      const panel = $('bm-grid').scrollHeight > $('bm-grid').clientHeight ? $('bm-grid') : $('buildmenu');
      panel.scrollTop += card.getBoundingClientRect().top - y;
      card.scrollIntoView({block:'nearest'});
    }
  });
  el.dataset.tier = type;
  el.querySelector('.bm-body').appendChild(row);
}
function bmFilterRow() {
  const row = $('bm-filter');
  if (!row) return;
  const sx = row.scrollLeft;
  const kinds = [...CATEGORIES.filter(c => Object.values(CFG.buildings).some(b => b.cat === c)), 'Crafting'];
  const shown = bmTypes();
  const anyOpen = c => c === 'Crafting' ? Object.values(CRAFTS).some(K => game.research.done.has(K.tech)) : shown.some(t => CFG.buildings[t].cat === c);
  if (bmKind && !anyOpen(bmKind)) bmKind = null;   // (1.59: a kind with nothing to build has no button)
  row.innerHTML = `<button class="bmf all${bmKind ? '' : ' on'}" data-k="" role="tab" aria-selected="${!bmKind}">All</button>` +
    kinds.filter(anyOpen).map(c => `<button class="bmf${bmKind === c ? ' on' : ''}" data-k="${c}" role="tab" aria-selected="${bmKind === c}" title="${c}" aria-label="${c}"><svg viewBox="0 0 24 24" width="18" height="18">${BM_ICON[c] || ''}</svg><span>${c}</span></button>`).join('');
  row.scrollLeft = sx; const onB = row.querySelector('.bmf.on'); if (onB && (onB.offsetLeft < row.scrollLeft || onB.offsetLeft + onB.offsetWidth > row.scrollLeft + row.clientWidth)) row.scrollLeft = onB.offsetLeft - 8;   // the chosen one stays in view
  for (const b of row.querySelectorAll('.bmf')) b.addEventListener('click', e => { e.stopPropagation(); bmKind = b.dataset.k || null; bmRemember(); renderBuildMenu(); $('bm-grid').scrollTop = 0; const sh = $('buildmenu'); if (sh.scrollTop > row.offsetTop) sh.scrollTop = row.offsetTop - 8; });
}
function renderBuildMenu() {
  const C = activeCountry();
  if (SIMPLE) bmKind = null;                       // (2026-12-17) the simplified view: one list
  $('bm-sub').textContent = C ? (domainCount() > 1 ? `Building in ${C.short}: it pays, or you can import the rest from your other territories` : `Building in ${C.short}: it pays for what you build`) : '';
  $('research-box').innerHTML = researchHtml();
  $('research-box').classList.toggle('lab-x', !labUiOK('research'));
  const grid = $('bm-grid');
  grid.innerHTML = '';
  bmFilterRow();
  const shown = new Set(bmTypes());
  for (const cat of CATEGORIES) {
    if (bmKind && bmKind !== cat) continue;       // (one kind only: v99)
    const list = Object.entries(CFG.buildings).filter(([t, b]) => b.cat === cat && shown.has(t))   // (1.59: only what you can build, the best version of each)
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
      el.className = 'bm-card' + (open ? '' : ' locked') + (game.tool === type ? ' sel' : '') + (hint ? ' hint' : '') + (labBuildOK(type) ? '' : ' lab-x');   // (✕ in the test lab, v96)
      const status = open ? (type === 'settlement' ? `${b.people} settlers` : b.gen ? `+${b.gen} MW` : b.workers ? `${b.workers} workers` : b.link ? LINK_NAME[b.link] : b.base || b.fort ? `holds ${Math.round((b.fort ? CFG.military.fortCap : CFG.military.baseCap) * techFactor(game.research.done))}` : 'Ready')
        : `🔒 needs ${TECH[b.tech].name}${game.research.cur === b.tech ? ' (researching)' : ''}`;
      el.innerHTML = `${b.short && b.desc ? '<button class="bm-i" title="More about it" aria-label="More about it">i</button>' : ''}<div class="tile">${SVG[type]}</div>
        <div class="bm-body"><div class="bm-name">${hint ? '★ ' : ''}${b.name}${hint ? ' <span class="bm-next">next step: a space station</span>' : ''}</div>
        <div class="bm-desc">${b.short || b.desc || ''}</div>${b.short && b.desc ? `<div class="bm-more">${b.desc}</div>` : ''}
        <div class="bm-foot"><div class="cost">${costHtml(b.cost, C)}</div><div class="bm-status">${status}</div></div></div>`;
      addTierSwitch(el,type);
      const iB = el.querySelector('.bm-i');            // ⓘ: the full description opens right there (1.55)
      if (iB) iB.addEventListener('click', e => { e.stopPropagation(); el.classList.toggle('info'); });
      if (open) el.addEventListener('click', () => { toggleBuildMenu(false); setTool(type); });
      sub.appendChild(el);
    }
  }
  // crafting: made from your stock on the spot, nothing to place
  if (bmKind && bmKind !== 'Crafting') return;
  const head = document.createElement('div');
  head.className = 'bm-cat'; head.textContent = 'Crafting';
  grid.appendChild(head);
  const sub = document.createElement('div');
  sub.className = 'bm-catgrid';
  grid.appendChild(sub);
  if (!Object.values(CRAFTS).some(K => game.research.done.has(K.tech))) { head.remove(); sub.remove(); return; }
  for (const [id, K] of Object.entries(CRAFTS)) {
    const open = game.research.done.has(K.tech), el = document.createElement('div');
    if (!open) continue;                           // (1.59: nothing locked in the Build menu)
    el.className = 'bm-card' + (open ? '' : ' locked') + (LAB ? ' lab-x' : '');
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
  // 1.55: no Expand / Attack / Explore buttons (a tap does the obvious thing); Fire and Bomber are one Strike button
  const canFire = silosOf().length || (game.research.done.has('ipbm') && ipbmSilos().length), canBomb = game.research.done.has('bombers') && bomberAirports().length;
  $('btn-strike').hidden = !canFire && !canBomb; $('btn-strike').classList.toggle('on', !!game.aiming || bombing);
  $('warhead-row').hidden = true;                  // (the warhead is chosen with Strike)
  document.querySelectorAll('[data-warhead]').forEach(b => b.classList.toggle('on', game.warhead === b.dataset.warhead));
  const wc = game.warhead === 'hbomb' ? CFG.hbomb.cost : game.warhead === 'nuke' ? CFG.nuke.cost : null;
  $('warhead-cost').textContent = wc ? Object.entries(wc).map(([r, n]) => `${n} ${r}`).join(' · ') : '';
  const hbb = document.querySelector('[data-warhead="hbomb"]'); if (hbb) hbb.hidden = !game.research.done.has('hbomb');   // (1.68)
  const ws = WORLDS.filter(P => P.id === WORLD || worldsWithYou().includes(P) || game.colonyShips.some(s => s.w === P.id));
  $('world-row').hidden = ws.length < 2;
  const wb = $('world-buttons'), wkey = ws.map(P => P.id).join(',') + ':' + WORLD;
  if (wb.dataset.key !== wkey) {
    wb.dataset.key = wkey; wb.innerHTML = '';
    for (const P of ws) { const el = document.createElement('button'); el.className = 'pbtn wide' + (P.id === WORLD ? ' on' : ''); el.textContent = P.short; el.addEventListener('click', () => viewWorld(P.id)); wb.appendChild(el); }
  }
  updateGameMenu();
  const anyOut = game.expeditions.some(e => !e.auto && !e.done) || game.flights.some(f => !f.done);
  document.querySelector('#cmdmenu [data-act="drive"]').hidden = !(anyOut && !game.driving && !game.flying);
  // (Next domain is in the map's corner since 1.55: updateGameMenu)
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
  $('army-info').innerHTML = isUnlocked('base') ? `<b class="g">${fmtNum(totalUnits())} ${us.type.name}</b> · reach ${strikeReach()} tiles · ${bases} base${bases === 1 ? '' : 's'}, ${forts} fortress${forts === 1 ? '' : 'es'}${marching >= 1 ? ` · ${fmtNum(marching)} marching` : ''}${fighting >= 1 ? ` · ${fmtNum(fighting)} fighting` : ''}<br><span class="d">attack ${us.atk.toFixed(1)} · toughness ${us.hp.toFixed(1)} · speed ${us.speed.toFixed(1)}${us.range ? ` · range ${us.range} tile${us.range === 1 ? '' : 's'}` : ''}</span><br><span class="d">Bases train troops ${game.recruit ? '✓' : '✕'} · forts defend themselves ${game.autoDefend ? '✓' : '✕'} (switches on their cards)</span>`
    : `<span class="d">No army yet: research ${TECH.warrior.name} for military bases.</span>`;
  { const hz = fogOn() && !fogOf().all;            // 1.55: a tap does the obvious thing
    $('cm-sub').textContent = game.aiming ? say('Aiming: click a target in range', 'Aiming: tap a target in range') : game.cmd === 'expedition' ? say('Click where the expedition should go', 'Tap where the expedition should go')
      : `${say('Click', 'Tap')} the map: free land to claim it${hz ? `, haze to explore it (${Math.floor(fogShare() * 100)}% explored)` : ''}, a nation to talk or fight`; }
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

// ---------- 1.55 (owner, 2026-12-10): the ☰ menu (the game itself), Next domain and Home beside it, Strike ----------
let gmOpen = false;
function toggleGameMenu(force) {
  gmOpen = force === undefined ? !gmOpen : force;
  $('gmenu').classList.toggle('show', gmOpen);
  if (gmOpen) { if (buildOpen) toggleBuildMenu(false); if (cmdOpen) toggleCmdMenu(false, true); updateGameMenu(); }
}
// the ☰ menu's labels; its place under the top bar (Next domain left the corner in 1.55.1: tap a domain's land to switch to it)
function updateGameMenu() {
  const dbg = document.querySelector('#gmenu [data-act="debug"]');
  dbg.textContent = game.debug ? '⚠ Creative mode: ON' : '⚠ Do not touch'; dbg.classList.toggle('on', !!game.debug);
  const mb = document.querySelector('#gmenu button[data-act="mute"]');
  mb.textContent = SND.muted ? '🔇 Music off' : '🎵 Music on'; mb.title = SND.muted ? 'Music is off: tap to turn it on' : 'Music is on: tap to turn it off'; mb.classList.toggle('on', !SND.muted);
  $('mode-btn').textContent = '⚙ Mode: ' + modeName();
  const ev = $('ev-btn'); if (ev) ev.textContent = game.evNew ? `📰 Event log (${game.evNew} new)` : '📰 Event log';
}
function placeMapNav() {
  const tb = $('topbar'), y = tb ? Math.round(tb.getBoundingClientRect().bottom) + 8 : 8;
  if (placeMapNav.y !== y) { placeMapNav.y = y; document.documentElement.style.setProperty('--finder-y', y+'px'); $('mapnav').style.top = y + 'px'; $('gmenu').style.top = (y + 46) + 'px'; }
}
// Strike: missiles (conventional or nuclear) or a bomber; with one choice it starts at once
function strikeChoice() {
  if (game.aiming) return setAiming(false);
  if (bombing) return setBombing(false);
  const silo = silosOf().length || (game.research.done.has('ipbm') && ipbmSilos().length), nukes = game.research.done.has('nukes') && silosOf().length;
  const bomb = game.research.done.has('bombers') && bomberAirports().length;
  const opts = [];
  if (silo) opts.push({ label: '🚀 Missile', act: () => { setWarhead('conventional'); setAiming(true); } });
  if (nukes) opts.push({ label: `☢ Nuclear missile · ${Object.entries(CFG.nuke.cost).map(([r, n]) => `${n} ${r}`).join(', ')}`, cls: 'danger', act: () => { setWarhead('nuke'); setAiming(true); } });
  const hb = game.research.done.has('hbomb'), hbc = Object.entries(CFG.hbomb.cost).map(([r, n]) => `${n} ${r}`).join(', ');   // (1.68) the hydrogen bomb
  if (hb && silo) opts.push({ label: `☢☢ Hydrogen bomb · ${hbc}`, cls: 'danger', act: () => { setWarhead('hbomb'); setAiming(true); } });
  if (bomb) opts.push({ label: '✈ Nuclear bomber', cls: 'danger', act: () => { setWarhead('nuke'); setBombing(true); } });
  if (bomb && hb) opts.push({ label: '✈ Hydrogen bomber', cls: 'danger', act: () => { setWarhead('hbomb'); setBombing(true); } });
  if (!opts.length) return toast('Nothing to strike with yet: build a missile silo.');
  if (opts.length === 1) return opts[0].act();
  showModal(`<div class="md-title">🎯 Strike</div><div class="md-body">Choose what to strike with, then ${say('click', 'tap')} the target.</div>`, [...opts, { label: 'Cancel', act: () => {} }]);
}
