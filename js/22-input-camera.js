'use strict';
// Game Trial · js/22-input-camera.js · Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.
// Part 22 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// input
// ======================================================================
// any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
const mouse = { x: 0, y: 0, down: -1, sx: 0, sy: 0, dragged: false, camX: 0, camY: 0, in: false, ghost: false };

function hoverTile() {
  const [wx, wy] = toWorld(mouse.x, mouse.y);
  const x = Math.floor(wx), y = Math.floor(wy);
  return inb(x, y) ? { x, y, i: idx(x, y) } : null;
}
const tileAtScreen = (x, y) => { const [wx, wy] = toWorld(x, y), tx = Math.floor(wx), ty = Math.floor(wy); return inb(tx, ty) ? idx(tx, ty) : -1; };
// is a screen point on (or right by) the building being placed? Then a drag moves it instead of the map.
function onGhost(x, y) {
  const g = game.ghost;
  if (!g || g.i < 0) return false;
  const [gx, gy] = toScreen(...tileCenter(g.i));
  return Math.hypot(gx - x, gy - y) < Math.max(26, cam.zoom * 1.6);
}
function moveGhost(x, y) {
  const t = tileAtScreen(x, y);
  if (t >= 0 && game.ghost) { game.ghost.i = t; game.ghost.set = true; }
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('mousedown', e => {
  if (performance.now() - lastTouch < 800) return;   // the browser's copy of a tap: the touch code has it
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true;
  mouse.down = e.button; mouse.sx = e.clientX; mouse.sy = e.clientY; cam.anim = null; GAL.halt();
  mouse.dragged = false; mouse.camX = cam.x; mouse.camY = cam.y;
  mouse.offX = cam.offX; mouse.offY = cam.offY;
  mouse.ghost = e.button === 0 && game.ghost && game.ghost.set && onGhost(e.clientX, e.clientY);
  if (e.button === 1) e.preventDefault();   // no browser autoscroll on middle-drag
});
window.addEventListener('mousemove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (game.ghost && !game.ghost.set && mouse.down < 0) moveGhostSoft(e.clientX, e.clientY);
  if (mouse.down < 0) return;
  const dx = e.clientX - mouse.sx, dy = e.clientY - mouse.sy;
  if (!mouse.dragged && Math.hypot(dx, dy) > 5) { mouse.dragged = true; if (!mouse.ghost) canvas.classList.add('dragging'); }
  if (!mouse.dragged) return;
  if (mouse.ghost) { moveGhost(e.clientX, e.clientY); return; }
  if (cam.follow) { cam.offX = mouse.offX - dx / cam.zoom; cam.offY = mouse.offY - dy / cam.zoom; }
  else { GAL.nudged(); cam.x = mouse.camX - dx / cam.zoom; cam.y = mouse.camY - dy / cam.zoom; clampCam(); }
});
// on a desktop, a building you just picked follows the mouse until you click to put it down
function moveGhostSoft(x, y) { const t = tileAtScreen(x, y); if (t >= 0) game.ghost.i = t; }
window.addEventListener('mouseup', e => {
  const wasDrag = mouse.dragged, btn = mouse.down;
  mouse.down = -1; mouse.dragged = false; mouse.ghost = false; canvas.classList.remove('dragging');
  if (btn < 0) return;
  mouse.x = e.clientX; mouse.y = e.clientY;
  if (e.target !== canvas) return;
  if (wasDrag && !((game.wallFrom >= 0 || PK.from >= 0) && Math.hypot(e.clientX - mouse.sx, e.clientY - mouse.sy) < 18)) return;
  clickAt(btn, e.clientX, e.clientY);
});
// a click (or a tap: btn 0; a long press: btn 2) at a screen point
function clickAt(btn, x, y) {
  mouse.x = x; mouse.y = y;
  tapChoiceClose();                                // (1.55: the Attack / Talk choice goes with any other tap)
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && visitTap(x, y)) return;   // 2.0: a visitor on the map, burning the Bloom (js/68)
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && orbTap(x, y)) return;   // 2.0: aiming from orbit (js/67)
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && GAL.tap(x, y)) return;   // a star or a world of the galaxy
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && vsTap(x, y)) return;      // the Vel'Shari envoy
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && !game.aiming && raidTap(x, y)) return;   // a raider camp (v89)
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && !game.aiming && !bombing && !game.colonyPick && navTap(x, y)) return;   // 2.0: a fleet (js/62)
  if (btn !== 0 && navSel != null) { navChoose(null); return; }
  if (btn === 0 && PK.from < 0 && game.wallFrom < 0 && !game.ghost && !game.aiming && !bombing && !game.colonyPick && visTap(x, y)) return;   // 2.0: a comet, an asteroid (js/64)
  if (PK.from >= 0) {                              // picking where a road goes (round 28): before anything else, and generously
    if (btn !== 0 && performance.now() - lastTouch > 1500) { cancelPick(true); return; }
    return pickAt(x, y);
  }
  if (game.wallFrom >= 0) {                        // picking the second fortress for a wall: before anything else, and generously
    const a = buildingAt(game.wallFrom);
    if (!a || a.type !== 'fort') { game.wallFrom = -1; wallHint(); return; }
    // only a deliberate right-click cancels (a finger held a moment too long is still a tap)
    if (btn !== 0 && performance.now() - lastTouch > 1500) { cancelWall(); return; }
    const b = fortPick(x, y);
    if (b === a) { cancelWall(); return; }
    if (b) return pickWallEnd(b);
    return toast(say('Click on or near one of the glowing fortresses', 'Tap on or near one of the glowing fortresses'));
  }
  if (game.colonyPick) { const t = tileAtScreen(x, y); if (btn === 0) pickColonySite(t); else if (game.colonyFrom && game.colonyFrom.rk) { const R = game.colonyFrom.rk; game.colonyPick = false; game.colonyFrom = null; rkDown(R); } else { game.colonyPick = false; viewWorld(game.colonyFrom ? game.colonyFrom.home : 0); game.colonyFrom = null; } return; }
  if (btn === 0 && game.aiming) { const t = hoverTile(); if (t) fireMissile(t.x, t.y); return; }
  if (bombing) { const t = tileAtScreen(x, y); if (btn === 0 && t >= 0) sendBomber(t % W, (t / W) | 0); else setBombing(false); return; }
  if (btn === 2 && game.aiming) { setAiming(false); return; }
  if (btn === 0 && !game.ghost && sndTapBuilder(x, y)) return;   // a builder, tapped: he talks
  if (game.ghost && game.ghost.type === 'bridge') {   // a bridge: first your coast, then the land across
    const t = tileAtScreen(x, y), g = game.ghost;
    if (btn !== 0 || t < 0) { setTool(null); return; }
    if (g.a < 0 || owner[t] && !g.set) { if (!owner[t]) return toast('Start the bridge on your own land, at the coast'); g.a = t; g.i = -1; g.set = false; }
    else { g.i = t; g.set = true; }
    updateConfirm();
    return;
  }
  if (game.ghost) {                                // build mode: a click puts the building there; Confirm builds it
    if (btn === 0) { moveGhost(x, y); updateConfirm(); }
    else setTool(null);
    return;
  }
  if (btn === 0 && trainWarnTap(x, y)) return;      // (1.64.2) a train out of fuel: its red ! says why
  if (btn === 0) {                                 // a rocket in flight: take the controls; a station: its card
    for (const f of game.flights) {
      if (f.done || (f.w || 0) !== WORLD) continue;
      const [fx, fy] = toScreen(f.x, f.y);
      if (Math.hypot(fx - x, fy - y) < Math.max(16, cam.zoom * 1.4)) { takeRocket(f); return; }
    }
    const crashed = (game.idleFleet || []).findIndex(V => V.crashed && !V.towed && Math.hypot(toScreen(V.x, V.y)[0] - x, toScreen(V.x, V.y)[1] - y) < Math.max(16, cam.zoom * 1.4));
    if (crashed >= 0) {                            // a plane that came down: scrap it for half its price
      const V = game.idleFleet[crashed], back = halfOf(FLEET[V.kind].tiers[V.tier].cost);
      showModal(`<div class="md-title">A crash-landed plane</div><div class="md-body">It survived coming down with nowhere to land. Build an airport and a porter will bring it there, or take it apart now for ${boxSum(back) ? costText(back) : 'nothing'} (half of a new one).</div>`,
        [{ label: 'Deconstruct it', cls: 'danger', act: () => scrapPlane(crashed) }, { label: 'Leave it', act: () => {} }]);
      return;
    }
    for (const st of game.orbitals) {
      if (stW(st) !== WORLD) continue;               // (1.67) each world's own stations
      const [sx2, sy2] = toScreen(st.x, st.y);
      if (Math.hypot(sx2 - x, sy2 - y) < Math.max(14, stationSize(st, cam.zoom) * 0.7)) { showStationCard(st); return; }
    }
  }
  // a plain click on any body (or your world from far out) locks onto it
  if (btn === 0 && WORLD) { const [wx, wy] = toWorld(x, y); if (!overWorld(wx, wy) && foreignSkyClick(wx, wy)) return; }
  if (btn === 0 && !WORLD) {
    const [wx, wy] = toWorld(x, y);
    const body = bodyUnder(wx, wy);
    if (body && cam.follow !== body.id) { followBody(body.id); return; }
    if (!body && worldLockable() && overWorld(wx, wy)) { lockWorld(); return; }
  }
  const t = hoverTile();
  if (!t) return;
  if (game.over) return toast(`Your last domain has fallen. Start a new map from the ☰ menu.`);
  if (btn === 2) { launchExpedition(t.x, t.y); return; }
  commandClick(t);
}
// (1.62.1, a player: "often when i try to click on settlements, it clicks on roads instead") one of your buildings drawn
// where you tapped though its own tile is next door: a settlement's picture (about 2.5 to 3.5 tiles across) and the houses
// round it, or any building's picture spilling over its tile's edge. It comes before the roads that run into it.
function bldUnderTap(wx, wy) {
  const tx = Math.floor(wx), ty = Math.floor(wy);
  let best = null, bd = Infinity;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const x = tx + dx, y = ty + dy;
    if (!inb(x, y)) continue;
    const i = idx(x, y), b = building[i] && owner[i] ? buildingAt(i) : null;
    if (!b) continue;
    let d, r;
    if (b.type === 'settlement') { d = Math.hypot(wx - (x + 0.5), wy - (y + 0.3)); r = (2.5 + settlementLevel(b) * 0.35) * 0.45; }
    else { d = Math.hypot(wx - (x + 0.5), wy - (y + 0.5)); r = 0.75; }
    if (d < r && d < bd) { bd = d; best = b; }
  }
  if (best) return best;
  // a house of a settlement (they stand round it, up to about six tiles out)
  for (const b of byType('settlement')) {
    if (!owner[b.i] || Math.abs(b.i % W - tx) > 7 || Math.abs(((b.i / W) | 0) - ty) > 7) continue;
    if ((sprawlOf(b) || []).some(h => h.x === tx && h.y === ty)) return b;
  }
  return null;
}
// Command mode: what a click on the map does
function commandClick(t) {
  const foe0 = nationAt(t.i), foe = foe0 && isKnown(foe0) ? foe0 : null;   // a nation you haven't discovered is just haze (v94)
  // the test lab (v96) allows some commands per lab; since 1.55 the tap itself says which (haze: explore; at war: attack)
  const hazeTap = fogOn() && !fogOf().all && !owner[t.i] && !explored(t.i) && game.cmd !== 'expedition' && game.cmd !== 'attack';
  const intent = hazeTap ? 'explore' : foe && foe.hostile && game.cmd === 'expand' ? 'attack' : game.cmd;
  if (LAB && !buildingAt(t.i) && !owner[t.i] && !labCmdOK(intent) && !(foe0 && labUiOK('diplo')) && !(intent === 'attack' && labCmdOK('attack'))) return labNo('Commanding');
  if (game.cmd === 'explore') { if (owner[t.i]) return toast('Pick a spot in the haze for the explorers to head for.'); startExplore(t.x, t.y); return; }
  // 1.55 (owner): a tap on the haze sends explorers there (no Explore button), unless an expedition or an attack is being aimed
  if (hazeTap) { startExplore(t.x, t.y); return; }
  if (foe0 && !foe) return toast(fogOf().all ? 'Unknown land.' : `Nobody knows what lies there: ${say('click', 'tap')} the haze to explore it.`);
  if (krTap(t)) return;                            // the Kraal Swarm's land
  if (game.cmd === 'expedition') {
    if (owner[t.i]) return toast('Pick a spot outside your border for the expedition to head for.');
    launchExpedition(t.x, t.y); setCmd('expand'); return;
  }
  if (game.cmd === 'attack') {
    if (!foe) return toast("Pick a nation's land to attack (tap Expand to claim free land).");
    guardedAttack(foe, t.x, t.y); return;
  }
  if (foe?.hostile && game.battle?.n === foe.id) return enemyTap(foe, t);
  if (owner[t.i] && building[t.i] && cam.zoom >= 3) return showBuildingCard(buildingAt(t.i));
  if (cam.zoom >= 3) { const [wx, wy] = toWorld(mouse.x, mouse.y), b = bldUnderTap(wx, wy); if (b) return showBuildingCard(b); }   // (1.62.1)
  if (cam.zoom >= 2 && game.walls.length) { const [wx, wy] = toWorld(mouse.x, mouse.y), w = wallNear(wx, wy); if (w && (owner[w.a] || owner[w.b])) return showWallCard(w); }
  if (cam.zoom >= 3 && !building[t.i]) { const [wx, wy] = toWorld(mouse.x, mouse.y), br = bridgeNear(wx, wy); if (br) return showBridgeCard(br); const rd = roadNear(wx, wy); if (rd && (owner[t.i] || countryAt(rd.L.a))) return showRoadCard(rd); }
  showBuildingCard(null);
  if (owner[t.i]) {                                // clicking inside one of your domains selects it
    const c = countryAt(t.i);
    if (c && cam.zoom < CFG.cityZoom) flyToCountry(c);
    else if (c && c.id !== game.active) { game.active = c.id; toast(`Viewing ${c.full}`); }
    return;
  }
  if (foe && foe.hostile) return enemyTap(foe, t); // 1.55 (owner, 1a): at war, a small choice: Attack or Talk
  if (foe) return openDiplomacy(foe, t.x, t.y);   // a nation: diplomacy (attack, war, peace, alliances, trade)
  startPush(t.x, t.y);
}
// Only a successful player order locks a target. Automated attacks never change tap behaviour.
function playerAttack(n, tx, ty) {
  if (!launchAttack(n, tx, ty)) return false;
  if (game.cmd === 'attack') game.cmd = 'expand';
  game.battle = { n: n.id };
  battleHud();
  return true;
}
function clearBattleLock() {
  game.battle = null;
  $('battle-lock').hidden = true;
}
function battleHud() {
  const b = $('battle-lock');
  if (!game.battle) { if (!b.hidden) b.hidden = true; return; }
  const n = game.nations[game.battle.n];
  if (!n?.alive || !n.hostile || !n.tiles) return clearBattleLock();
  b.hidden = WORLD !== 0;
  if (b.dataset.target !== n.short) {
    b.onclick = clearBattleLock;
    b.dataset.target = n.short;
    b.textContent = ''; b.appendChild(document.createElement('span')).textContent = '⚔ Attacking ' + n.short;
    b.title = 'Stop quick attacks against ' + n.full + ' (troops already sent keep fighting)';
    b.setAttribute('aria-label', b.title);
  }
}
function enemyTap(n, t) {
  if (game.battle?.n === n.id && n.hostile && n.alive) return guardedAttack(n, t.x, t.y);
  tapChoiceClose();
  const el = document.createElement('div'); el.id = 'tapchoice';
  const avail = garrisons().reduce((a, b) => a + Math.floor(b.units || 0), 0), send = Math.floor(avail * game.troopPct / 100);
  el.innerHTML = `<div class="tc-t">${n.full} · at war</div><div class="tc-b"><button class="danger" data-a="attack">⚔ Attack<small>${send >= 1 ? fmtNum(send) + ' troops' : 'no troops ready'}</small></button>${n.dumb ? '' : '<button data-a="talk">💬 Talk<small>diplomacy</small></button>'}</div>`;
  document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = clamp(mouse.x - w / 2, 6, innerWidth - w - 6) + 'px';
  el.style.top = (mouse.y - h - 14 < 60 ? mouse.y + 16 : mouse.y - h - 14) + 'px';
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    tapChoiceClose();
    if (b.dataset.a === 'attack') guardedAttack(n, t.x, t.y);
    else openDiplomacy(n, t.x, t.y);
  });
  tapChoiceClose.t = setTimeout(tapChoiceClose, 6000);
}
function tapChoiceClose() { clearTimeout(tapChoiceClose.t); const el = $('tapchoice'); if (el) el.remove(); }
// you clicked a neighbour's land: attack it, or just push your border up to theirs?
function askAttack(n, tx, ty) {
  const avail = garrisons().reduce((a, b) => a + Math.floor(b.units || 0), 0), send = Math.floor(avail * game.troopPct / 100), us = unitStats();
  const them = unitStats(n.R), plan = strikePlan(n, tx, ty), far = plan && plan.gap > 1.5;
  showModal(`<div class="md-title">Attack ${n.full}?</div>
    <div class="md-body">${send >= 1 ? `<b class="g">${send} ${us.type.name}</b> (${game.troopPct}% of your troops) will march from your fortresses${garrisons().some(b => b.type === 'fort') ? '' : ' and bases'}.`
      : `<span class="r">You have no troops ready.</span> ${isUnlocked('base') ? 'Military bases train them.' : `Research ${TECH.warrior.name} for military bases.`}`}
    They have about <b>${fmtNum(n.units)} ${them.type.name}</b> · ${n.pers.name}${n.hostile ? ' · at war with you' : ''}.
    ${far ? `<br>Your borders don't touch: the troops will cross ${Math.round(plan.gap)} tiles of open country (you can strike up to ${strikeReach()}) and take a foothold.` : ''}</div>`,
    [{ label: 'Attack', cls: 'danger', act: () => guardedAttack(n, tx, ty), off: send < 1 },
     { label: far ? 'No, expand toward them' : 'No, stop at the border', act: () => { startPush(tx, ty); toast(`Your border will stop at ${n.short}'s.`); } }]);
}
canvas.addEventListener('mouseenter', () => { mouse.in = true; });
canvas.addEventListener('mouseleave', () => { mouse.in = false; });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  cam.anim = null; GAL.halt();
  const [bx, by] = toWorld(e.clientX, e.clientY);
  scopeHint(cam.zoom * Math.exp(-e.deltaY * 0.0022));
  cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * 0.0022), zoomFloor(), CFG.zoomMax); clampCam();
  const [ax, ay] = toWorld(e.clientX, e.clientY);
  nudgeCam(bx - ax, by - ay);
}, { passive: false });

// double-click a body to lock onto it; double-click empty space to let go
canvas.addEventListener('dblclick', e => {
  if (performance.now() - lastTouch < 800 || game.ghost) return;
  const [wx, wy] = toWorld(e.clientX, e.clientY);
  const body = bodyUnder(wx, wy);
  if (body && cam.follow === body.id && enterBody(body.id)) return;   // already following a world you've settled: go down to it
  if (body) followBody(body.id);
  else if (worldLockable() && overWorld(wx, wy)) lockWorld();
  else if (cam.follow) { stopFollow(); toast('Let go'); }
});

const keys = new Set();
window.addEventListener('keydown', e => {
  if (CUT.on) return;                              // no keys during a cutscene
  if (modalOpen) { if (e.key === 'Escape') closeModal(); return; }
  if (!e.key) return;                              // some browsers send key events with no key (autofill)
  // typing a number into a trade or treaty box is not a shortcut, and neither is Ctrl+R or Cmd+F
  const tg = e.target, typing = tg && (tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || (tg.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button'].includes(tg.type)));
  if (typing) { if (e.key === 'Escape') tg.blur(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  keys.add(e.key.toLowerCase());
  const k = e.key.toLowerCase();
  if (k === 'escape' && TT.open) { closeTechTree(); return; }   // the tech tree first (v88)
  if (k === 'escape') cancelAll();
  if (k === 'enter' && game.ghost) { e.preventDefault(); confirmGhost(); }
  if (k === ' ' && game.flying) { e.preventDefault(); if (!e.repeat) toggleEngine(game.flying); }
  else if (k === ' ' && game.driving) { e.preventDefault(); if (!e.repeat) settleExpedition(game.driving); }
  if (k === 'enter' && game.flying && game.flying.orbit && !e.repeat) makeStation(game.flying);
  if (k === 'x' && !e.repeat) nextVehicle();
  if (k.startsWith('arrow') && (game.driving || game.flying)) e.preventDefault();
  if (k === 'f' && !e.repeat) setAiming(!game.aiming);
  if ((k === 'e' && !game.flying || k === 'b') && !e.repeat) toggleBuildMenu();
  if (k === 'q' && !game.flying && !e.repeat) toggleCmdMenu();
  if (k === '1' && !e.repeat) setCmd('expand');
  if (k === '2' && !e.repeat) setCmd('attack');
  if (k === '3' && !e.repeat) setCmd('expedition');
  if (k === '[' || k === ']') {
    const opts = [10, 25, 50, 100];
    const j = clamp(opts.indexOf(game.sendPct) + (k === ']' ? 1 : -1), 0, opts.length - 1);
    setPct(opts[j]);
  }
  if (k === 'm') toggleMapView();
  // lock-on keys: L Moon, V Vulcan, R Aries, Z Zeus, P Poseidon, U Sun (press again to let go)
  if (!e.repeat) for (const en of LOCKABLE) {
    if (en.key !== k) continue;
    if (cam.follow === en.id) { stopFollow(); toast(`Let go of ${en.name}`); } else followBody(en.id);
  }
  if (k === 'h') goHome();
  if (k === 'tab') { e.preventDefault(); nextCountry(e.shiftKey ? -1 : 1); }
  if ('wasd'.includes(k) || k.startsWith('arrow')) cam.anim = null;
  if (k === 'n' && !e.repeat) askNewGame();
});
window.addEventListener('keyup', e => { if (e.key) keys.delete(e.key.toLowerCase()); if (e.key === 'Meta' || e.key === 'Control' || e.key === 'Alt') keys.clear(); });

// Esc: let go of whatever you're doing
function cancelAll() {
  if (visPick) { visPick = null; visHint(); return; }
  if (navSel != null) { navChoose(null); return; }
  if (PK.from >= 0) { cancelPick(true); return; }
  if (game.wallFrom >= 0) { cancelWall(); return; }
  if (bombing) { setBombing(false); toast('Bomber cancelled'); return; }
  if (game.colonyPick && game.colonyFrom && game.colonyFrom.rk) { const R = game.colonyFrom.rk; game.colonyPick = false; game.colonyFrom = null; rkDown(R); return toast(`Rocket ${R.rn} comes down near the middle of the map.`); }   // (1.67) it can't stay up: it lands
  if (game.colonyPick) { game.colonyPick = false; viewWorld(game.colonyFrom ? game.colonyFrom.home : 0); game.colonyFrom = null; toast('Colony ship cancelled'); return; }
  if (game.flying && !game.tool && !buildOpen) { game.flying = null; toast(say('Let go of the rocket: it flies on. Press X or click it to take it back.', 'Let go of the rocket: it flies on. Tap it to take it back.')); return; }
  if (game.driving && !game.tool && !buildOpen && !game.aiming) { game.driving = null; toast(say('Parked. Press X to take the wheel again.', 'Parked. Tap Drive to take the wheel again.')); }
  setTool(null); stopFollow(); setAiming(false); toggleBuildMenu(false); showBuildingCard(null); closeDiplomacy(); game.wallFrom = -1; wallHint();
  if (game.cmd !== 'expand') setCmd('expand');
}
// Home: back over your land, at a zoom where you can see it (from far out in space too)
function goHome() {
  GAL.close();                                     // (the galaxy's card, if one was open)
  game.driving = null; game.flying = null; stopFollow(); cam.anim = null; savedView = null; mapStage = 0;   // (a rocket you were flying flies on)
  const C = activeCountry(), own = WORLD === 0 && owner[idx(spawn.x, spawn.y)];
  if (own || !C || !Number.isFinite(C.lx)) { cam.x = spawn.x + 0.5; cam.y = spawn.y + 0.5; } else { cam.x = C.lx; cam.y = C.ly; }
  if (!Number.isFinite(cam.zoom) || cam.zoom < 3) cam.zoom = CFG.startZoom;
}
function nextCountry(dir) {
  const alive = game.countries.filter(c => c.alive && c.tiles);
  if (!alive.length) return;
  const j = alive.indexOf(activeCountry());
  flyToCountry(alive[(j + (dir < 0 ? alive.length - 1 : 1)) % alive.length]);
}
function askNewGame(fromTitle) {
  const here = fromTitle && (!RESUME || noSave);   // (2026-12-16) the title of a world never played: this one is new already
  modePicker(here ? 'A new world' : 'Start a new map?', here ? 'Pick how the other nations play (you can change it later from the ☰ menu):' : 'This deletes your saved game. Pick how the other nations play (you can change it later from the ☰ menu):',
    (m,pair='') => { const opts=readScenario();
      if (!opts && here && m === (game.gmode || 'normal') && pair===game.aiPair) titleNewHere(); else newGame(m,pair,opts); });
  scenarioForm();
  const b = document.createElement('button');      // or play with a friend
  b.className = 'mode-btn mp'; b.innerHTML = '<b>🎮 Multiplayer</b><span>Open a public world, host privately, join by code or share a realm in Co-op.</span>';
  b.onclick = () => { closeModal(); mpSetup(); };
  document.querySelector('#md-text .mode-list').appendChild(b);
}

// ---------- touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click ----------
let lastTouch = -1e9;
const fingers = new Map();                         // finger id -> its last position
const tch = { drag: false, long: false, sx: 0, sy: 0, timer: 0, ghost: false };
function fingerMid() { const [a, b] = [...fingers.values()]; return [(a.x + b.x) / 2, (a.y + b.y) / 2, Math.hypot(a.x - b.x, a.y - b.y)]; }
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  e.preventDefault(); lastTouch = performance.now(); GAL.halt();
  if (e.isPrimary) fingers.clear();              // a first finger down: any finger still remembered was never lifted for us (a missed event), so forget it
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* the finger is already gone */ }
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  cam.anim = null;
  clearTimeout(tch.timer);
  if (fingers.size === 1) {
    tch.drag = false; tch.long = false; tch.sx = e.clientX; tch.sy = e.clientY;
    tch.ghost = !!(game.ghost && onGhost(e.clientX, e.clientY));
    tch.timer = setTimeout(() => {               // held still: a right-click (an expedition from there)
      if (fingers.size !== 1 || tch.drag || tch.ghost || game.ghost || game.aiming || game.wallFrom >= 0 || PK.from >= 0) return;
      tch.long = true;
      if (navigator.vibrate) navigator.vibrate(12);
      clickAt(2, tch.sx, tch.sy);
    }, 650);
  } else { tch.drag = true; tch.ghost = false; }   // a second finger: a pinch, never a tap
});
canvas.addEventListener('pointermove', e => {
  const f = e.pointerType !== 'mouse' && fingers.get(e.pointerId);
  if (!f) return;
  lastTouch = performance.now();
  if (fingers.size >= 2) {
    const [mx0, my0, d0] = fingerMid();
    f.x = e.clientX; f.y = e.clientY;
    const [mx1, my1, d1] = fingerMid();
    const [bx, by] = toWorld(mx1, my1);
    if (d0 > 0) { scopeHint(cam.zoom * d1 / d0); cam.zoom = clamp(cam.zoom * d1 / d0, zoomFloor(), CFG.zoomMax); }
    const [ax, ay] = toWorld(mx1, my1);
    nudgeCam(bx - ax, by - ay);
    nudgeScreen(-(mx1 - mx0) / cam.zoom, -(my1 - my0) / cam.zoom);
    return;
  }
  if (!tch.drag && Math.hypot(e.clientX - tch.sx, e.clientY - tch.sy) > (game.wallFrom >= 0 || PK.from >= 0 ? 24 : 10)) { tch.drag = true; clearTimeout(tch.timer); }
  if (tch.drag && tch.ghost) moveGhost(e.clientX, e.clientY);
  else if (tch.drag && !tch.long) nudgeScreen(-(e.clientX - f.x) / cam.zoom, -(e.clientY - f.y) / cam.zoom);
  f.x = e.clientX; f.y = e.clientY;
});
function liftFinger(e, cancelled) {
  if (e.pointerType === 'mouse' || !fingers.delete(e.pointerId)) return;
  lastTouch = performance.now();
  clearTimeout(tch.timer);
  if (tch.ghost && tch.drag) updateConfirm();
  if (fingers.size || cancelled || tch.drag || tch.long) return;
  touchTap(e.clientX, e.clientY);
}
canvas.addEventListener('pointerup', e => liftFinger(e, false));
canvas.addEventListener('pointercancel', e => liftFinger(e, true));
// leaving the page (another app, a call, the home bar) can swallow the "finger lifted" and "key released" events:
// forget what was held, or the next touch would count as a pinch and a key would pan for ever
function dropHeld() { fingers.clear(); clearTimeout(tch.timer); keys.clear(); }
window.addEventListener('blur', dropHeld);
document.addEventListener('visibilitychange', () => { if (document.hidden) dropHeld(); });
// iPhones zoom the whole page on a pinch or a double tap outside the map, whatever the page asks for: stop that,
// or the panels end up magnified and half off the screen with no way back
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
let lastTap = { t: 0, x: 0, y: 0 };
function touchTap(x, y) {
  const now = performance.now(), dbl = now - lastTap.t < 380 && Math.hypot(x - lastTap.x, y - lastTap.y) < 30;
  lastTap = { t: now, x, y };
  if (dbl && !game.ghost) {                        // double-tap a followed world you've settled: go down to it
    const [wx, wy] = toWorld(x, y), body = bodyUnder(wx, wy);
    if (body && cam.follow === body.id && enterBody(body.id)) return;
  }
  clickAt(0, x, y);
  mouse.in = !!game.aiming;
}
// the Moon or Aries, followed from home: down to its map (only once you have a colony there)
function enterBody(id) {
  const P = WORLDS.find(q => q.body === id);
  if (!P || WORLD) return false;
  if (!worldsWithYou().includes(P)) { toast(`No colony on ${P.name} yet: send a colony ship from a launch pad (Bubble Habitats).`); return true; }
  viewWorld(P.id);
  return true;
}

function clampCam() {
  // how far you can pan depends on your telescope (2026-12-01): the solar system, then the nearest stars, then the galaxy
  if (CUT.on) return;
  if (worldOnly()) {                               // (1.60) no telescope: the centre of the view stays over your world
    const dx = cam.x - DISK.cx, dy = cam.y - DISK.cy, d = Math.hypot(dx, dy), r = DISK.R * 0.95;
    if (d > r) { cam.x = DISK.cx + dx / d * r; cam.y = DISK.cy + dy / d * r; }
    return;
  }
  const L = scopeLevel();
  if (L >= 2) {
    const reach = SUN.dist * 63241 * 140000;        // (the galaxy: the Sun is a third of the way out of a 100,000 light-year disc)
    cam.x = clamp(cam.x, DISK.cx - reach, DISK.cx + reach);
    cam.y = clamp(cam.y, DISK.cy - reach, DISK.cy + reach);
    return;
  }
  const [sx, sy] = GAL.solXY(), r = L ? GAL.nearReach() : solarReach();
  const dx = cam.x - sx, dy = cam.y - sy, d = Math.hypot(dx, dy);
  if (d > r) { cam.x = sx + dx / d * r; cam.y = sy + dy / d * r; }
}
// ---------- the telescope (2026-12-01): what you can see beyond the solar system ----------
// levels: 0 none · 1 telescope (~500 nearest stars, no planets) · 2 radio telescope (~700 brighter or nearer stars,
// the whole galaxy, planets of a few nearest systems) · 3 radio array (every star; planets of the nearer half; full
// detail for the nearest) · 4 great telescope (every planet; full detail for the nearer half) · 5 observatory (all)
const SCOPES = ['telescope', 'radioscope', 'radioarray', 'greatscope', 'observatory'];
const SCOPE_SEE = { near: 500, bright: 700, fewSys: 6, half: 0.5, closeFull: 0.125 };   // (AI's numbers)
let scopeAt = -99, scopeLv = 0;
function scopeLevel() {
  if (game.debug || (game.aliens && game.aliens.vs.charts)) return 5;   // (or the Vel'Shari's star charts)
  if (game.time - scopeAt < 0.5 && game.time >= scopeAt) return scopeLv;
  const first = scopeAt === -99; scopeAt = game.time;
  let L = 0;
  onWorld(0, () => { for (const b of byTypes(...SCOPES)) if (owner[b.i] && !b.site && (!b.raze || b.raze.keep)) L = Math.max(L, CFG.buildings[b.type].scope || 0); });
  if (L > scopeLv && !first) toast(L === 1 ? '🔭 Your telescope sees beyond your world: zoom out to the solar system and the nearest stars' : L === 2 ? '🔭 You can now see across the whole galaxy' : L === 5 ? '🔭 Your observatory sees every star and every world' : '🔭 Your telescope sees further');
  return (scopeLv = L);
}
// every frame: the camera stays within what your telescope can see (a saved view, Map, a flight)
function keepInScope() {
  const f = zoomFloor();
  if (cam.zoom < f) cam.zoom = f;
  clampCam();
}
// the solar system's edge (beyond the far planet), and the furthest you may zoom out
const solarReach = () => (BODY.seedworld ? BODY.seedworld.orbit : SUN.dist * 8) * 1.6;
// 1.60 (owner): before a telescope the view stays on the world you're on (flights, colony picking and following a body
// in the sky aside); the telescope then opens the solar system and the nearest stars, as before
const scopeFree = () => CUT.on || !!cam.follow || !!game.flying || !!game.driving || !!game.colonyPick;
const worldOnly = () => !scopeFree() && !scopeLevel();
let scopeHintT = -99;
function scopeHint(z) {                            // trying to zoom out past your world without a telescope: say why, now and then
  if (z < zoomFloor() * 0.98 && worldOnly() && game.time - scopeHintT > 60) { scopeHintT = game.time; toast('🔭 Build a telescope to see beyond your world'); }
}
function zoomFloor() {
  if (CUT.on) return CFG.zoomMin;
  const L = scopeLevel();
  if (L >= 2) return CFG.zoomMin;
  if (worldOnly()) return Math.max(CFG.zoomMin, Math.min(cw, ch) / (2.3 * DISK.R));
  const r = L ? GAL.nearReach() : solarReach();
  return Math.max(CFG.zoomMin, Math.min(cw, ch) / (2.2 * r));
}
// M cycles: your view -> whole disk -> moon's orbit -> whole solar system -> back to your view
let mapStage = 0;
const orbitZoom = () => clamp(Math.min(cw, ch - 200) / (2 * (MOON.orbitR + MOON.r)) * 0.96, CFG.zoomMin, CFG.zoomMax);
const systemZoom = () => clamp(Math.min(cw, ch - 200) / (2 * (BODY.seedworld.orbit + BODY.seedworld.r * 2.5)) * 0.96, CFG.zoomMin, CFG.zoomMax);
function toggleMapView() {
  GAL.close();                                     // (the galaxy's card, if one was open)
  game.driving = null; game.flying = null;
  stopFollow();
  if (mapStage === 0) {
    savedView = viewingWorld() ? { x: cam.x, y: cam.y, zoom: cam.zoom } : null; mapStage = 1;   // a view of empty space isn't kept
    cam.zoom = fitZoom(); cam.x = DISK.cx; cam.y = DISK.cy + 36 / cam.zoom;
  } else if (mapStage === 1 && worldOnly()) {     // (1.60) no telescope: nothing further to see, back to your view
    if (savedView) Object.assign(cam, savedView); else goHome();
    savedView = null; mapStage = 0;
  } else if (mapStage === 1) {
    mapStage = 2;
    cam.zoom = orbitZoom(); cam.x = DISK.cx; cam.y = DISK.cy + 36 / cam.zoom;
  } else if (mapStage === 2) {
    followBody('sun', { zoom: systemZoom(), quiet: true, keepView: true });   // the whole system, centred on the sun
    mapStage = 3;
  } else {
    if (savedView) Object.assign(cam, savedView); else goHome();
    savedView = null; mapStage = 0;
  }
}
function panKeys(dt) {
  if (game.flying) {                               // flying a rocket: the camera rides along
    const f = game.flying, k = Math.min(1, dt * 7);
    cam.x += (f.x - cam.x) * k; cam.y += (f.y - cam.y) * k;
    return;
  }
  if (game.driving) {                              // at the wheel: the keys drive, and the camera rides along
    const e = game.driving, k = Math.min(1, dt * 7);
    cam.x += (e.x - cam.x) * k; cam.y += (e.y - cam.y) * k;
    return;
  }
  const s = 600 / cam.zoom * dt;
  let dx = 0, dy = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx -= s;
  if (keys.has('arrowright') || keys.has('d')) dx += s;
  if (keys.has('arrowup') || keys.has('w')) dy -= s;
  if (keys.has('arrowdown') || keys.has('s')) dy += s;
  if (dx || dy) nudgeScreen(dx, dy);
}

// ---------- camera follow (lock onto a body) ----------
// Locking onto a body puts the camera in that body's reference frame. For moons and rocky
// planets the camera moves AND turns with it, so the body holds perfectly still on screen (a
// tidally locked moon's planet then hangs in one spot in its sky). For the sun and the gas
// giants the camera just rides along, so you can watch things orbit around them.
function followBody(id, { zoom, quiet, keepView } = {}) {
  const e = LOCK[id];
  game.driving = null; game.flying = null;
  cam.follow = id;
  setCamRot(0);
  cam.a0 = e.frame === 'rotating' ? e.pos()[2] : 0;     // the body's spin angle at the moment you lock on
  cam.zoom = clamp(zoom || (e.zoom ? e.zoom() : Math.min(cw, ch - 200) / (e.r() * 2.4)), CFG.zoomMin, CFG.zoomMax);
  cam.offX = 0; cam.offY = 30 / cam.zoom;              // nudge it up a little, clear of the bottom panels
  if (!keepView) { savedView = null; mapStage = 0; }
  applyFollow();
  const P = WORLDS.find(q => q.body === id), settled = P && worldsWithYou().includes(P);
  if (!quiet) toast((TOUCH ? `Locked onto ${e.name}. Tap Cancel to let go.` : `Locked onto ${e.name}. Press ${e.key ? e.key.toUpperCase() + ' or ' : ''}Esc to let go.`) + (settled ? ` ${say('Double-click', 'Double-tap')} it to go down to your colony.` : ''));
}
const followMoon = () => followBody('moon');
const followVulcan = () => followBody('vulcan');
const followSun = () => followBody('sun');

// lock onto your world: back to the normal frame (the game is centred on your world), showing the whole disk
function lockWorld() {
  game.driving = null; game.flying = null;
  stopFollow();
  setCamRot(0);
  cam.zoom = fitZoom(); cam.x = DISK.cx; cam.y = DISK.cy + 36 / cam.zoom;
  savedView = null; mapStage = 1;
  toast('Locked onto your world.');
}
// select a country and fly the camera to fit it
function flyToCountry(c) {
  if (!c) return;
  game.active = c.id;
  game.driving = null; game.flying = null;
  stopFollow();
  const [x0, y0, x1, y1] = c.box;
  const z = clamp(Math.min(cw / (x1 - x0 + 16), (ch - 230) / (y1 - y0 + 16)), 1.2, 24);
  cam.anim = { x0: cam.x, y0: cam.y, z0: cam.zoom, x1: (x0 + x1) / 2 + 0.5, y1: (y0 + y1) / 2 + 0.5, z1: z, t: 0 };
  toast(`${c.full} · ${fmtNum(c.people)} people · ${c.tiles} tiles`);
}
function stepCamAnim(dt) {
  const a = cam.anim;
  if (!a) return;
  a.t = Math.min(1, a.t + dt / 0.7);
  const e = a.t < 0.5 ? 2 * a.t * a.t : 1 - (-2 * a.t + 2) ** 2 / 2;   // ease in-out
  cam.x = a.x0 + (a.x1 - a.x0) * e; cam.y = a.y0 + (a.y1 - a.y0) * e;
  cam.zoom = a.z0 * Math.pow(a.z1 / a.z0, e);
  if (a.t >= 1) cam.anim = null;
}
function stopFollow() {
  GAL.stop();                                      // (Home, Map, Return to map: the galaxy view lets go too)
  if (!cam.follow) return;
  cam.follow = null;
  setCamRot(0);
}
// move the view by a WORLD-space delta (e.g. zoom-toward-cursor).
// While locked on, offsets live in the moon's frame, so turn the delta into that frame first.
function nudgeCam(dx, dy) {
  if (GAL.following()) return;                     // zooming while the galaxy view follows a star or world: zoom on it
  if (cam.follow) {
    cam.offX += dx * cam.cos - dy * cam.sin;
    cam.offY += dx * cam.sin + dy * cam.cos;
  } else { cam.x += dx; cam.y += dy; clampCam(); }
}
// move the view by a SCREEN-direction delta (keys), in tiles
function nudgeScreen(dx, dy) {
  if (Math.abs(dx) + Math.abs(dy) > 1.5 / cam.zoom) GAL.nudged();   // dragging lets go of what the galaxy view follows
  if (cam.follow) { cam.offX += dx; cam.offY += dy; }
  else { cam.x += dx; cam.y += dy; clampCam(); }
}
function applyFollow() {
  const e = cam.follow && LOCK[cam.follow];
  if (!e) return;
  const [mx, my, a] = e.pos();
  if (e.frame !== 'rotating') { setCamRot(0); cam.x = mx + cam.offX; cam.y = my + cam.offY; return; }
  const spin = a - cam.a0;
  setCamRot(-spin);
  // the offset is fixed to the moon's surface, so it turns with the moon
  const c = Math.cos(spin), s = Math.sin(spin);
  cam.x = mx + cam.offX * c - cam.offY * s;
  cam.y = my + cam.offX * s + cam.offY * c;
}

// ---------- lost in space: a button to get back to your map ----------
// When the world you're on has been off the screen (or so small it's just a dot) for 30 seconds, a small "Return
// to map" button appears under the top bar, at the right. It takes you back to where you last were on that map.
const LOSTVIEW = { after: 30, minPx: 60 };
const LV = { off: 0, last: null };
function viewingWorld() {
  if (cam.follow) return false;                     // locked onto a planet or moon in the sky
  if (![cam.x, cam.y, cam.zoom].every(Number.isFinite)) return false;
  const [sx, sy] = toScreen(DISK.cx, DISK.cy), r = DISK.R * cam.zoom;
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || r < LOSTVIEW.minPx) return false;
  const nx = clamp(sx, 0, cw), ny = clamp(sy, 0, ch);           // the nearest point of the screen to the world's centre
  return Math.hypot(nx - sx, ny - sy) < r * 0.98;
}
function stepLostView(dt) {
  const el = $('lost-view');
  if (!el) return;
  if (viewingWorld()) { LV.off = 0; LV.last = { x: cam.x, y: cam.y, zoom: cam.zoom, w: WORLD }; }
  else LV.off += dt;
  const show = LV.off > LOSTVIEW.after && !game.colonyPick && !game.driving;
  if (show !== el.classList.contains('show')) { el.classList.toggle('show', show); document.body.classList.toggle('lostview', show); }
}
function returnToMap() {
  GAL.close();                                     // (the galaxy's card, if one was open)
  const L = LV.last, w = L ? L.w : WORLD;
  if (w !== WORLD) viewWorld(w);
  stopFollow(); cam.anim = null; game.driving = null; game.flying = null;
  if (L && [L.x, L.y, L.zoom].every(Number.isFinite)) { cam.x = L.x; cam.y = L.y; cam.zoom = Math.max(L.zoom, 3); }
  else { const C = activeCountry(); cam.x = C ? C.lx : spawn.x + 0.5; cam.y = C ? C.ly : spawn.y + 0.5; cam.zoom = CFG.startZoom; }
  LV.off = 0;
  $('lost-view').classList.remove('show'); document.body.classList.remove('lostview');
}
// a saved camera that is broken, or looking at empty space: back over your land when the game loads
function saneCamera() {
  if (![cam.x, cam.y, cam.zoom].every(Number.isFinite) || cam.zoom <= 0) { cam.x = spawn.x + 0.5; cam.y = spawn.y + 0.5; cam.zoom = CFG.startZoom; }
  if (!viewingWorld()) { const C = activeCountry(), ok = C && Number.isFinite(C.lx) && Number.isFinite(C.ly); cam.x = ok ? C.lx : spawn.x + 0.5; cam.y = ok ? C.ly : spawn.y + 0.5; if (cam.zoom < 3) cam.zoom = CFG.startZoom; }
}
