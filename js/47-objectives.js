'use strict';
// Game Trial · 47-objectives.js · The first goals: the controls open one by one as the player reaches them (2026-12-17)
// (owner: "in the beginning of the game, the main initial functions will be unlocked with an objective ie, expand, build
// farm, etc."; "the numbers bigger, like 3 farms and 7 lumber camps"; "b": the goals must be met before the next controls
// open). Loaded after 46-music.js, before game.js.

// =====================================================================================================
// A new world starts with five goals in a small box at the top left. Each one done opens more of the game, with a small
// gift and a cheer (1d: "a reward the first time you achieve each initial objective"); while they last, nobody starves
// (approved with the proposal). Before the first: only expanding (tap the land). Goal 1 opens the Build menu
// (settlements and farms); goal 2 woodcutters and mining camps; goal 3 the rest of the buildings and research; goal 4
// (opening the tech tree) the Command menu and diplomacy; goal 5 everything. Not in an older game, the test lab,
// multiplayer, creative mode or the tests' browsers (unless ?objtest); the tutorial (from ☰) ends them, all open.
// The counts follow the owner's examples (3 farms, 7 camps); the rest, the gifts and the wording are the AI's.
// =====================================================================================================
const OBJ_STEPS = [
  { k: 'expand', n: 3, text: 'Expand your land', how: 'Tap the land just past your border', opens: 'The Build menu is open: settlements, farms and fishing huts.' },
  { k: 'farm', n: 3, text: 'Build farms or fishing huts', how: 'Build a farm on plains or a fishing hut beside water', opens: 'Woodcutters and mining camps are open.' },
  { k: 'collect', n: 7, text: 'Build woodcutters or mining camps', how: 'A woodcutter by a forest, a mining camp by rock. At 3: 100 gold and research', opens: 'Every building is open.' },
  { k: 'tree', n: 1, text: 'Look at the technologies', how: 'Build → tap the research box at the top', opens: 'The Command menu and diplomacy are open.' },
  { k: 'expand2', n: 5, text: 'Expand five more times', how: 'Tap the land past your border', opens: 'Everything is open. The world is yours to win!' },
];
const OBJ_GIFT = { wood: 30, stone: 30, gold: 20 };
// the box follows ⌂ and ☰ when the top bar changes (once a second is plenty)
setInterval(() => { if (typeof game !== 'undefined' && objActive() && $('objbox')) { const nav = $('mapnav'), el = $('objbox'); if (nav) { const r = nav.getBoundingClientRect(); if (r.bottom > 0) el.style.top = Math.round(r.bottom + 8) + 'px'; } } }, 1000);
const objActive = () => !!(game.obj && game.obj.k < OBJ_STEPS.length);
const objStep = () => (game.obj ? game.obj.k : OBJ_STEPS.length);
// a new world: the goals begin (from start in game.js)
function objBegin() {
  if (LAB_ID || MP.role || game.debug || (navigator.webdriver && !params.has('objtest'))) return;
  game.obj = { k: 0, c: 0 };
  objApply();
}
// something counted toward the goal in hand
function objCount(k, by = 1) {
  if (!objActive()) return;
  const S = OBJ_STEPS[game.obj.k];
  if (S.k !== k && !(S.k === 'expand2' && k === 'expand')) return;
  game.obj.c += by;
  objHalf();
  if (game.obj.c >= S.n) objDone();
  else objApply();
}
function objDone() {
  const S = OBJ_STEPS[game.obj.k];
  game.obj.k++; game.obj.c = 0;
  const C = activeCountry();
  if (C) for (const r in OBJ_GIFT) C.res[r] = (C.res[r] || 0) + OBJ_GIFT[r];
  notify(`✓ Goal done: ${S.text.toLowerCase()}`, `${S.opens} A little gift: ${costText(OBJ_GIFT)}.`, null, null, null, false, 'news');
  typeof sfx === 'function' && sfx('title');
  if (game.obj.k >= OBJ_STEPS.length) { const el = $('objbox'); if (el) { el.classList.add('done'); setTimeout(() => el.remove(), 2500); } }
  objApply();
  if (buildOpen && typeof renderBuildMenu === 'function') renderBuildMenu();
}
// the tutorial (or anything else) opens everything at once
function objEnd() { if (game.obj) game.obj.k = OBJ_STEPS.length; objApply(); const el = $('objbox'); if (el) el.remove(); }
// what is open: the buttons shown, the box
function objApply() {
  const k = objStep();
  document.body.classList.toggle('obj-nobuild', k < 1);
  document.body.classList.toggle('obj-nores', k < 3 && !(game.obj && game.obj.half));   // (1.81: from the third camp)
  document.body.classList.toggle('obj-nocmd', k < 4);
  if (!objActive()) return;
  let el = $('objbox');
  if (!el) { el = document.createElement('div'); el.id = 'objbox'; el.className = 'panel'; document.body.appendChild(el); }
  const S = OBJ_STEPS[k], nav = $('mapnav');
  if (nav) { const r = nav.getBoundingClientRect(); if (r.bottom > 0) el.style.top = Math.round(r.bottom + 8) + 'px'; }   // just under ⌂ and ☰, wherever the top bar puts them
  el.innerHTML = `<div class="ob-h">Goal ${k + 1} of ${OBJ_STEPS.length}</div><div class="ob-t">☐ ${S.text}${S.n > 1 ? ` <b>${game.obj.c} / ${S.n}</b>` : ''}</div>`
    + `<div class="ob-bar"><i style="width:${Math.round(game.obj.c / S.n * 100)}%"></i></div><div class="ob-how">${S.how}</div>`;
}
// the buildings open at each goal (null: all)
function objTypes() {
  const k = objStep();
  if (k >= 3) return null;
  return k >= 2 ? ['settlement', 'farm', 'fishhut', 'cabin', 'camp'] : ['settlement', 'farm', 'fishhut'];
}
// (1.81, owner: 8) halfway through the camps: 100 gold, and research opens
const OBJ_HALF = 3, OBJ_HALF_GOLD = 100;
function objHalf() {
  if (!objActive() || OBJ_STEPS[game.obj.k].k !== 'collect' || game.obj.half || game.obj.c < OBJ_HALF) return;
  game.obj.half = 1;
  const C = activeCountry(); if (C) C.res.gold = (C.res.gold || 0) + OBJ_HALF_GOLD;
  notify('✓ Three camps up: research is open', `Your people can study while they work: see the bar on the Build button. ${OBJ_HALF_GOLD} gold to go with it. Four more camps open every building.`, null, null, null, false, 'news');
  typeof sfx === 'function' && sfx('title');
}
