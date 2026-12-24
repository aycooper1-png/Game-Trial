'use strict';
// Game Trial · game.js · Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.
// Part 44 of 44 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Is a newer version of the game online than the one running? Then save and reload once, so a phone that kept an old
// copy (browser cache, a home-screen icon) gets the fixes. The running version is the ?v= of this script's own tag;
// the live one is read from a fresh copy of the page. One try per version per session, so it can never loop.
// a shared game on screen: a banner says so, with the way back to your own game
function sharedHint() {
  const el = document.createElement('div'); el.id = 'shared-hint';
  el.innerHTML = SHARED ? `<span>📤 A copy of someone's game (${fmtTime(game.time)} played) · nothing here is saved</span><button>Back to my game</button>`
    : `<span>📤 The shared game could not be opened here</span><button>Back to my game</button>`;
  el.querySelector('button').onclick = () => { window.name = ''; location.href = location.pathname; };
  document.body.appendChild(el);
}
// "Send my game": save now, then the page that packs it into a link or a file
function sendMyGame() {
  if (params.has('shared')) return toast('This is someone else\'s game: there is nothing of yours to send from here.');
  saveGame();
  location.href = location.pathname.replace(/[^/]*$/, '') + 'save.html';
}
function checkFresh() {
  if (CUT.on) { setTimeout(checkFresh, 3000); return; }   // never reload in the middle of a scene
  try {
    if (!/^https?:$/.test(location.protocol) || !window.fetch) return;
    const tag = document.querySelector('script[src*="game.js"]'), mine = ((tag && tag.getAttribute('src')) || '').match(/v=(\d+)/);
    if (!mine) return;
    fetch(location.pathname.replace(/[^/]*$/, '') + 'index.html', { cache: 'reload' }).then(r => (r.ok ? r.text() : '')).then(t => {
      const live = (t.match(/game\.js\?v=(\d+)/) || [])[1];
      if (!live || +live <= +mine[1]) return;
      let tried = null; try { tried = sessionStorage.getItem('gt-fresh'); } catch (e) { /* private mode */ }
      if (tried === live) return;
      try { sessionStorage.setItem('gt-fresh', live); sessionStorage.setItem('gt-fresh-now', '1'); } catch (e) { return; }   // can't remember the try: don't risk a loop ('gt-fresh-now': this reload is not the player opening the game)
      saveGame(); noSave = true;
      location.reload();
    }).catch(() => {});
  } catch (e) { /* no check: carry on */ }
}
function init() {
  resize();
  window.addEventListener('resize', () => { resize(); hudBarAt = -1e9; });
  // let the "Generating world" screen paint before the heavy work starts
  setTimeout(start, 40);
}

function start() {
  const t0 = performance.now();
  generateWorld();
  if (ROOM) roomSlots();
  paintTerrain();
  paintMoon();
  paintSun();
  paintVulcan();
  for (const b of Object.values(BODY)) b.paint(b);
  makeStars();
  iconFill();
  bindResCards();                                 // v104: tap a resource in the top bar for its card (Sell excess)
  cam.x = spawn.x + 0.5; cam.y = spawn.y + 0.5;
  if (RESUME) {
    try { loadGame(RESUME); }
    catch (e) {                                     // a save from an incompatible version: drop it and start this map fresh
      console.warn('Could not load the save; starting fresh', e);
      noSave = true;
      if (params.has('shared')) { window.name = ''; location.reload(); return; }   // someone's shared game that won't load: drop it (never touch your own save), or it would reload for ever
      try { localStorage.setItem(SAVE_KEY + '-broken', localStorage.getItem(SAVE_KEY)); } catch (e2) { /* no room: it goes */ }   // kept aside, so a game is never erased without a trace
      try { localStorage.removeItem(SAVE_KEY); } catch (e2) { /* storage blocked */ }
      location.reload();
      return;
    }
  }
  if (!RESUME || noSave) {                         // a new game: the first settlement starts with a few porters
    const C = activeCountry(), S = C && nearestSettlement(C, C.lx, C.ly);
    if (S) for (let k = 0; k < FLEET.car.start; k++) addCar(C, S, 0);
  }
  if (params.has('shared')) noSave = true;         // someone else's game, opened to look at: never saved
  if (LAB) noSave = true;                          // the test lab never saves (v96)
  if (!RESUME && worldOptions.start!=='wheel') scenarioTech(worldOptions.start);
  initUI();
  if (MP.role) {
    document.body.classList.add("network-game");
    game.debug = false; game.debugSnap = null;
    if (ROOM) roomStart(); else mpStart();
  } else mpWrap();
  // every 20 s (v89: was 10; each save writes the whole realm, a noticeable pause on a phone in a big game); (1.57) a realm
  // so big that a save takes over a quarter of a second (dozens of planets) saves every minute instead (AI's numbers;
  // it still saves whenever the page is hidden or closed)
  setInterval(() => { if (SAVE_T.ms > 250 && performance.now() - SAVE_T.at < 59000) return; saveGame(); }, 20000);
  window.addEventListener('beforeunload', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  window.__game.genMs = Math.round(performance.now() - t0);
  const ld = $('loading');
  if (ld) ld.remove();
  try { saneCamera(); } catch (e) { console.error(e); }   // a saved camera looking at empty space: back over your land
  setTimeout(checkFresh, 3000);                    // a phone still running an older copy of the game picks up the new one
  if (worldOptions.guide!=='off' && !game.reveal && (!RESUME || noSave) && !LAB_ID && !MP.role) game.reveal = {};   // (2026-12-17) a new world: some things open step by step
  if (worldOptions.guide!=='off' && (!RESUME || noSave) && !game.obj) objBegin(); else objApply();   // (2026-12-17) the first goals of a new world
  if (worldOptions.guide!=='off') helpStart();                                     // (2026-12-17) the controls box: the first minutes only
  applySimple();                                   // (2026-12-17) the simplified view, if this device chose it
  titleNoteHost();                                 // (2026-12-16) the title offers to go on hosting the last game you hosted
  let freshNow = false; try { freshNow = sessionStorage.getItem('gt-fresh-now') === '1'; } catch (e) { /* private mode */ }
  musBoot();
  // Direct art previews use the draw-only scene, never the creative-mode consequences.
  const preview = params.get('cutscene');
  const showPreview = titleWanted() && !freshNow && !params.has('on') &&
    ['velshari','kraal','aliens','galaxy'].includes(preview);
  const filmPreview = typeof arrivalFilm === 'function' && !!CUT_SCENES[preview] && !MP.role && !LAB && !params.has('shared');
  if (filmPreview) cutPreview(titleStart);
  else if (showPreview) cutStart(preview, { done: titleStart });
  else if (titleWanted() && !freshNow) titleStart();   // the title screen (2026-12-16), and from it the opening for a new world
  else if (introWanted()) openingStart(false);      // the opening: every new world (2026-12-16; it was once per device)
  if (!TITLE.on && !CUT.on && !SND.muted) musWake();
  if (!showPreview && !filmPreview) cutPreview();                                    // ?cutscene=velshari | kraal: a preview of a scene
  if (params.has('shared')) sharedHint();
  if (LAB) labStart();                             // the test lab: its ready-made world, its bar, its short text (v96)
  else if (MP.role) { /* the waiting room or the join screen says hello */ }
  else if (params.has('shared')) { /* the banner says it all */ }
  else if (TITLE.on || CUT.on) { /* the title or the opening is on the screen */ }
  else if (RESUME && !noSave) toast(`Welcome back: game loaded (seed ${SEED}, ${fmtTime(game.time)} played). It autosaves every 20 s.`);
  else if (worldOptions.guide!=='off') setTimeout(() => tip('tutorial'), 3000);    // a new world: (2026-12-16, owner: "the tutorial we already have should just be in the menu") a word on where it is
  if (!params.has('shared') && !LAB) setTimeout(askResearch, 2500);
  if (!params.has('shared') && !LAB) setTimeout(updateNotice, 4000);   // v105: once after an update, what is new   // nothing being researched: ask the player to choose (v88)
  // a world already in creative mode, opened again: the cutscenes (not the game's own reload after an update, not a copy
  // someone sent, not the friend's side of a multiplayer game: the host's scene comes to them)
  const wasCreative = !!game.debug;               // opened in creative mode (switching it on later is another matter)
  let freshReload = false; try { freshReload = sessionStorage.getItem('gt-fresh-now') === '1'; sessionStorage.removeItem('gt-fresh-now'); } catch (e) { /* private mode */ }
  setTimeout(brainWoke, 1500);                     // 2.0: the last minutes were only a thought (js/70)
  if (RESUME && !noSave && !params.has('shared') && MP.role !== 'guest' && !freshReload && (!navigator.webdriver || params.has('cuttest'))) setTimeout(() => { try { if (wasCreative && !cutLater(cutOnOpen)) cutOnOpen(); } catch (e) { console.error(e); } }, 1200);

  const step = 1 / CFG.tickHz;
  let last = performance.now(), acc = 0, hudT = 0;
  let slowT = 0, slowN = 0, slowSaid = false;
  const FRAME_BUDGET = 30;                         // ms of game steps per frame, at most (one step always runs)
  // v89: drawing that fits the phone. Each frame's work (steps + drawing) is timed; when the device is struggling and
  // nobody is touching the screen, the map is drawn every 2nd or 3rd frame (the game's steps still run every frame),
  // which leaves the phone time to breathe: touches get through at once and it stays cool. Touching, dragging, zooming
  // or a moving camera always gets every frame. (AI's numbers: the 26 / 45 ms thresholds, the 1.5 s after a touch)
  let busyMs = 0, stepMs = 0, drawMs = 0, frameN = 0, inputAt = 0;
  const poke = () => { inputAt = performance.now(); };
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'keydown']) window.addEventListener(ev, poke, { passive: true, capture: true });
  window.__game.drawEvery = () => drawEvery;
  let drawEvery = 1;
  // one bad frame must never stop the game: the next frame is always booked first, and errors are caught (and reported once)
  let errShown = false, errN = 0, errLoud = false;
  const guard = (fn, ...a) => {
    try { fn(...a); } catch (e) {
      console.error(e);
      if (!errShown) { errShown = true; toast('Something went wrong (' + e.message + '). The game carries on.'); }
      // the same thing failing again and again (every frame): a note that stays, so the player can send it on
      if (++errN >= 60 && !errLoud) {
        errLoud = true;
        const msg = String(e && e.message || e).replace(/[<>&]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[ch]);
        const where = String(e && e.stack || '').split('\n').slice(0, 3).join(' · ').replace(/https?:\/\/[^ )]*\//g, '').replace(/[<>&]/g, '').slice(0, 220);
        notify('⚠ Something keeps going wrong', `The game hit a problem ${errN} times: <b>${msg}</b><br><small>${where}</small><br>Please send a screenshot of this to whoever gave you the game. Reloading the page may help.`);
      }
    }
  };
  function frame(now) {
    if (ROOM) ROOM.lastFrame = performance.now();
    requestAnimationFrame(frame);
    MP.ui = false;                                 // orders only ever start inside a click or key handler, never in the game's own step
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt * labSpeed();                        // (the test lab's ×4, v96)
    if (TUT.on && !MP.role && game.time > 0.5) acc = 0;
    if (CUT.on || planning) acc = 0;                           // a cutscene pauses the game   // the tutorial pauses a single-player game (multiplayer keeps going); a new world gets its first moment so the numbers are filled in
    // the game's steps get at most FRAME_BUDGET ms of each frame: in a very big realm the game then runs slower than
    // real time instead of freezing the screen (a phone could otherwise spend seconds per frame catching up)
    const t0 = performance.now();
    while (acc >= step) {
      guard(tickAll, step); acc -= step;
      // (a phone already slow to draw keeps a little more of each frame free: v89)
      if (acc >= step && performance.now() - t0 > (drawMs > 40 ? 20 : FRAME_BUDGET)) { acc = Math.min(acc, step); slowFrames++; break; }
    }
    if (!CUT.on) { guard(panKeys, dt); guard(stepCamAnim, dt); guard(applyFollow); guard(GAL.step, dt); guard(keepInScope); }
    guard(cutBefore, dt);                          // a cutscene moves the camera, draws its own pictures over the game
    frameN++;
    const lively = CUT.on || cam.anim || cam.follow || game.driving || game.flying || TT.open || performance.now() - inputAt < 1500;
    drawEvery = busyMs > 45 ? 3 : busyMs > 26 ? 2 : quietDisplay ? 2 : 1;
    stepMs += ((performance.now() - t0) - stepMs) * 0.05;
    if (!CUT.cover && (lively || frameN % drawEvery === 0)) { const r0 = performance.now(); guard(render); drawMs += ((performance.now() - r0) - drawMs) * 0.1; }
    busyMs = stepMs + drawMs;                      // what a frame costs when it draws
    guard(cutAfter);
    guard(stepSound);
    guard(stepMusic);
    guard(tutFrame);
    guard(stepLostView, dt);
    hudT += dt;
    if (hudT > 0.1) { guard(updateHud, true); hudT = 0; }
    // a realm so big that most frames have to cut the game's steps short: say once that it's slowed down, not frozen
    slowT += dt; slowN++;
    if (slowT >= 10) { if (!slowSaid && slowFrames > slowN * 0.6) { slowSaid = true; toast('Your realm is very big, so the game runs slower than real time to keep the screen responsive.'); } slowT = 0; slowFrames = 0; slowN = 0; }
  }
  requestAnimationFrame(frame);
}

// handy for debugging/testing in the browser console
window.__game = { TOUCH, mouse, game, cam, CFG, SEED, tick: tickAll, tickOne: tick, WORLDS, worldData, viewWorld, genWorld, onWorld, startColony, pickColonySite, getWorld: () => WORLD, arrays: () => ({ biome, owner, aiOf, countryOf, building, depositOf }), updateHud, liveCountry, countryAt, activeCountry, isUnlocked, toggleBuildMenu, toggleCmdMenu,
  startPush, toWorld, toScreen, tryBuild, launchExpedition, recomputeNetwork, idx, biome, landmass, isCoastal, OCEAN, depositOf, deposits, canBuild, nationAt,
  fireMissile, setAiming, explode, saveGame, SAVE_KEY, recomputeBuildings, buildingAt, freePeople, params, isHarvested, aiTake, stepRaid, aiThink, aiFire, provoke,
  render, followBody, stopFollow, sunPos, wallGarrisons, buildDysonRocket, launchDyson, sendBomber, fireIPBM, setBombing, dysonPower, buildBridge, bridgePlan, POLAR, claim, isLand, launchRocket, makeStation, buyShuttle, toggleEngine, orbitOf, DISK, keys, showBuildingCard, refreshCard, openDiplomacy, aiConsider, doTrade, aiPeace, aiAlly, allianceOf, getOp, addOp, atWar, setWar, settlementLand, guardedAttack, autoDefend, buyVehicle, orderUpgrade, fleetSummary, tierOpen, addCar, seaCrossing, settleExpedition, takeWheel, completeTech, setPct, setTroopPct, roadsList: () => roads, buildRoads, netGraph, findRoute, connectPlan, connectToRoad, wallPlan, pickWallEnd, strikePlan, strikeReach, techIn, goldBoost, haulProf, NET, defenseMult, nextVehicle, driveStep: (e, dt) => driveStep(e, dt), removeBuilding, TECH, unitStats, garrisons, totalUnits, launchAttack, frontWith, setTool, confirmGhost, setCmd, clickAt, commandClick,
  routesTo, dispatchSupplies, linkStats, techCost, pickTech, research: () => game.research, hasDep, oilKnown, W, frontier, tileCenter,
  stopSaving: () => { noSave = true; }, knowAll: () => { forWorlds(() => { fogOf().all = true; fogOf().told = true; }); for (const n of game.nations) { knownList()[n.id] = 1; n.knowsP = true; } }, scanAiBorders, dbgAI: () => ({ borders: [...aiBorders.keys()], gaps: [...aiGap.entries()].map(([k, v]) => k + ':' + Math.round(v.d)), dipTimer, borderTimer, offerTimer }), aiOffers, aiRelations, driftOpinions, SVG, RAS, SPR, debugOff, terraOf, planetTerra, poweredTerraformers, terraNeed, stepPlanetTerraform, compFx, compOf, bestComputer, upgradeComputer, researchPeople, SHUTTLE_MK, upgradeShuttle, shRange, canReachWorld, craft, CRAFTS, aiCompute, aiState, showAIPanel, stepAIs, aiDoRoads, aiDoGambit, aiDoWar, aiDoBuild, aiDoTrade, roadsList2: () => roads, invPull, invOf, lootSettlement, lootNation, sourceSettlement, stepInventories, skyWorldPos, foreignSkyClick, setGameMode, MODE, modePicker, aiUnitCap, aiTreaty, signTreaty, treaty, aiSurrender, doSurrender, warLosing, nationWorth, termsValue, askAll, openDiplomacyAll, aiNeeds, surrenderDialog, fearOf, showMarket, showTrade, tradePropose, tradeAskAll, takeQuote, quoteFrom, mktPrice, mktPrices, stepStanding, addStanding, cancelStanding, rushSite, rushCost, hireTroops, mercCost, treasury, orderStation, padBusy, myStations, wallState, fortState, damageWall, damageFort, wallMax, fortMax, showWallCard, wallNear, fortNear, buyWallUpgrade, upgradeCost, wallGroupOf, wallsAfterWar, stepRepairs, ironWallCross, viaLink, landWay, keepOnLand, shipGoods, crossesWater, tradePath, shoreOf, landGroup, overland, wet, tradeEnd, tilePath, intraArrive, stationNearSettlement, carProf };
Object.assign(window.__game, { CUT, cutStart, cutEnd, cutState, cutOnOpen, cutRaiseKings, cutGangUp, askCreative, debugOn, homeRivals, TUT, tutStart, tutAct, TUT_STEPS, SND, toggleMute, stepSound, sndTapBuilder, crewPos, sndZoom, startMega, megaOf, megaFrac, drawWarpDrive, warpFree, setFallBack, gunRange, rangeEdge, carGo, landOf, sameLand, markNet, roadWorks, setInsignia, checkVictory, aggression, viewingWorld, returnToMap, saneCamera, LV, razeOrder, razeRefund, paidFor, askRaze, askAbort, aiRefuse, playStyle, landChance, hubGone, requestPorter, askPorter, porterPick, porterHop, carRefit, importAndBuy, buyImportPlan, shortLine, domainCount, sendConsignment, rocketPorts, showInsignia, domHex, worldSave, loadGame, fleetTarget, FLEET, wallLine, owner, aiOf, countryOf, building, MP, LINK, MP_NET, mpMakeCode, mpReadCode, mpCodeSeed, mpWatch, mpDrop, mpSetup, mpJoin, mpSnapshot, toGuestView, mpApply, RIV, rivWorldMsg, rivRealmMsg, buildWall, sowFields, stepSowing });
init();
