'use strict';
// Game Trial · js/43-updates.js · The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update.
// Part 43 of 44 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-09: "an update log in the game itself, where it says every update since version 1 and summarizes the
// update with a single sentence", from the Command menu (the 📜 button beside the tutorial's 📖; on a computer hovering
// over either shows more), newest first. And a one-time notice of a new update; a player who missed several is told
// which update numbers came and shown only the latest (the rest are in the log).
// **Every update adds its line at the top of UPDATES** (version, date, one plain sentence for players). Versions 2 and 4
// were never published. Behind-the-scenes versions (notes, design pages) say so.
const UPDATES = [
  [105, '2026-12-09', 'This update log, opened with 📜 in the Command menu, and a one-time notice whenever the game updates.'],
  [104, '2026-12-09', 'Haulers get their jobs from a dispatcher (nearest hauler first) and spread out when idle; full stores stop their collectors; ten storage buildings with two upgrades each; and a Sell excess switch for every resource.'],
  [103, '2026-12-08', '57 drawings redrawn after a review of every graphic by a committee of AIs, judged blind and picked by the owner.'],
  [102, '2026-12-08', 'New worlds have volcanoes built into the land (cones, calderas, cinder cones and lava shields where real ones stand), and a strong quake may raise one anywhere.'],
  [101, '2026-12-07', 'The volcano discs that covered the map replaced by a small crater mark.'],
  [100, '2026-12-07', 'A shorter top bar on phones: the territory and season join the gold and power row.'],
  [99, '2026-12-07', 'The Build menu can show one kind of building at a time (All, then an icon for each kind).'],
  [98, '2026-12-07', 'Aries needs water until it is 85% terraformed.'],
  [97, '2026-12-07', 'Water on dry worlds, ice melters and water recyclers, rocket fuel hauled to each pad\'s own store, notices that fade by importance, and disasters redrawn with great quakes that reshape the land.'],
  [96, '2026-12-07', 'The test lab: every feature on its own in a small ready-made world, with a button to report bugs.'],
  [95, '2026-12-06', 'Walls are saved again: since version 82 they vanished on every reload.'],
  [94, '2026-12-06', 'Exploring: the unknown is hidden in haze, Explore sends people out, and you deal with a nation only once you have discovered it.'],
  [93, '2026-12-06', 'You can offer your own surrender, pay tribute, or become a tributary or vassal state, and total surrender lets you hide territory from the winner.'],
  [92, '2026-12-06', 'Protectorates between the two players in Rivals.'],
  [91, '2026-12-06', 'Naming settlements taken out again.'],
  [90, '2026-12-06', 'Settlements change style and grow roomier with each age; new diplomacy (pacts, guarantees, embargoes, gifts and more), demands both ways, and protectorates.'],
  [89, '2026-12-06', 'Fixes for the freezes, notices that fade, red ! marks for trouble, learning by doing, raider camps, early events and ten nations.'],
  [88, '2026-12-03', 'You choose your research yourself in an in-game tech tree.'],
  [87, '2026-12-03', 'Behind the scenes: the notes and the code reorganised; the game plays exactly the same.'],
  [86, '2026-12-03', 'Behind the scenes: a rule that the notes are updated with every update.'],
  [85, '2026-12-03', 'Behind the scenes: a handoff guide for whoever works on the game next, checked against the code.'],
  [84, '2026-12-03', 'The university costs less, is paid from the wheat to spare, and has an on/off switch.'],
  [83, '2026-12-03', 'A steady top bar, notices that don\'t flicker, and a university that no longer opens and closes every moment.'],
  [82, '2026-12-03', 'Peace holds: a nation won\'t go back to war for 5 minutes after making peace.'],
  [81, '2026-12-02', 'Rocket factories get an on/off switch for each world, make rockets only when needed, and share them between worlds.'],
  [80, '2026-12-02', 'Launch pads rebuilt around missions in one shared queue per world.'],
  [79, '2026-12-02', 'Climate, seasons, weather, natural disasters and events.'],
  [78, '2026-12-02', 'Behind the scenes: the weather design page redone with climate bands by latitude.'],
  [77, '2026-12-02', 'Behind the scenes: a design page for weather, seasons, disasters and events.'],
  [76, '2026-12-02', 'The Kraal hive-asteroid lands at a random spot, and the Vel\'Shari envoy is drawn at a porter\'s size.'],
  [75, '2026-12-02', 'Two rare alien encounters: the trading Vel\'Shari and the invading Kraal Swarm.'],
  [74, '2026-12-02', 'Behind the scenes: preview scenes for the alien encounters.'],
  [73, '2026-12-01', 'Telescopes decide how far into the galaxy you can see.'],
  [72, '2026-12-01', 'Behind the scenes: pictures for the alien technologies on the tech tree page.'],
  [71, '2026-12-01', 'Behind the scenes: the tech tree page, with eras, branches and colours for what is built, designed or just an idea.'],
  [70, '2026-12-01', 'The bottom bar no longer jumps when hunger notes come and go.'],
  [69, '2026-12-01', 'Behind the scenes: technology designs balanced, and a brainstorm page for later ideas.'],
  [68, '2026-12-01', 'Behind the scenes: pictures for all 43 designed technologies.'],
  [67, '2026-12-01', 'A new opening scene: out to the whole galaxy and back to Earth, once on each device.'],
  [66, '2026-12-01', 'The galaxy in the game: zoom out past the Sun to about 1,000 stars, with a card for every world.'],
  [65, '2026-11-30', 'Behind the scenes: a preview page of the galaxy.'],
  [64, '2026-11-30', 'Behind the scenes: a design page for the space technologies.'],
  [63, '2026-11-30', 'Chips are hauled from the chip factory like other goods, and settlements off your home world are bubble habitats.'],
  [62, '2026-11-30', 'Behind the scenes: the alien designs written up for later.'],
  [61, '2026-11-30', 'Behind the scenes: the alien designs redrawn in-game, solid and richer.'],
  [60, '2026-11-30', 'Behind the scenes: a written description of every alien picture.'],
  [59, '2026-11-30', 'Behind the scenes: the aliens redrawn from the owner\'s reference pictures.'],
  [58, '2026-11-30', 'Behind the scenes: plain alien files that any AI can read.'],
  [57, '2026-11-30', 'Behind the scenes: alien designs redrawn near-realistic.'],
  [56, '2026-11-30', 'Behind the scenes: alien designs shown as they would look in the game.'],
  [55, '2026-11-30', 'Reusable rockets carry freight between worlds.'],
  [54, '2026-11-30', 'One-way rockets, colony ships and hand flight from every world.'],
  [53, '2026-11-30', 'A trade screen with prices by supply and demand, trading with everyone at once, and standing orders.'],
  [52, '2026-11-29', 'Research is slower, needs a university, and six new technologies arrive.'],
  [51, '2026-11-29', 'Fly rockets by hand with a navigation menu and a countdown.'],
  [50, '2026-11-29', 'Megaprojects can be paused, cancelled or taken down.'],
  [49, '2026-11-29', 'Rockets are made at a rocket factory and carried out to the pads.'],
  [48, '2026-11-29', 'Big games with thousands of haulers no longer freeze for seconds at a time.'],
  [47, '2026-11-29', 'Request a boat, train or plane at a hub, and diplomacy couriers you can see travel.'],
  [46, '2026-11-29', 'Reusable rockets travel full as freighters, with freight pads and a menu for paused pads.'],
  [45, '2026-11-29', 'Only one copy of a game saves, and roads keep their lanes when you reload.'],
  [44, '2026-11-29', 'Connect a building to the road at a spot you choose, and haulers on the move eat more.'],
  [43, '2026-11-29', 'Behind the scenes: a note about the in-game AI\'s reach to other worlds.'],
  [42, '2026-11-29', 'Less lag: plane shadows drawn once, quicker routes, and routes remembered.'],
  [41, '2026-11-29', 'Behind the scenes: a rule to share the game\'s link after every update.'],
  [40, '2026-11-29', 'Fixes for walls, peace, answers and rockets, a chip factory switch, and a tidier C.A.I.S.'],
  [39, '2026-11-29', 'Cutscenes for creative mode, in the game.'],
  [38, '2026-11-29', 'Behind the scenes: the warship\'s strike in the cutscenes follows real physics.'],
  [37, '2026-11-29', 'Behind the scenes: second previews of the cutscenes.'],
  [36, '2026-11-28', 'Behind the scenes: first previews of the creative-mode cutscenes.'],
  [35, '2026-11-27', 'The game runs more smoothly, with faster drawing and hauler planning.'],
  [34, '2026-11-27', 'Fixed a freeze in games with many porters.'],
  [33, '2026-11-27', 'Send my game: share your saved game as a link or a file.'],
  [32, '2026-11-27', 'Older iPhones can run the game again, and big realms no longer freeze the screen.'],
  [31, '2026-11-27', 'A big round of bug fixes: getting stuck in space, lost saves, phone layout and more.'],
  [30, '2026-11-27', 'Congratulations when every rival on the planet is gone, and a Return to map button.'],
  [29, '2026-11-27', 'Take down buildings, widen roads to highways, bridges that take turns, and a C.A.I.S. that judges your play.'],
  [28, '2026-11-26', 'Multiplayer with game codes, Request porter, and upgrades at any settlement.'],
  [27, '2026-11-26', 'A guided tutorial, offered on every new world.'],
  [26, '2026-11-26', 'Sound: haulers, battles and builders, from the owner\'s own recordings.'],
  [25, '2026-11-26', 'Behind the scenes: rules for keeping the notes accurate.'],
  [24, '2026-11-26', 'Behind the scenes: notes in the page for AIs reading the link.'],
  [23, '2026-11-26', 'Behind the scenes: handoff notes reachable from the game\'s link alone.'],
  [22, '2026-11-26', 'Vehicles carry loads in proportion to the real thing.'],
  [21, '2026-11-26', 'Real loads with helpers, quays and timetables, traffic and second lanes, upkeep, and counter-offers.'],
  [20, '2026-11-26', 'Haulers hand goods to ports instead of turning into boats, and each territory keeps its own stock.'],
  [19, '2026-11-26', 'In Rivals, the second player runs a full realm of their own.'],
  [18, '2026-11-26', 'On phones, picking Expedition, Attack or Fire closes the panel so you can tap the map.'],
  [17, '2026-11-25', 'Import from your other territories, and move troops between territories and worlds.'],
  [16, '2026-11-25', 'Gun range and fighting withdrawals, the Alcubierre drive, and the Dyson swarm.'],
  [15, '2026-11-25', 'Haulers stay on land and ride trains, territories get flags and colours, and rockets ship goods between worlds.'],
  [14, '2026-11-25', 'Easier and straighter walls, caravans, and bullet trains.'],
  [13, '2026-11-25', 'Multiplayer (Rivals and Co-op), terraforming and domes, and new vehicles and troops.'],
  [12, '2026-11-25', 'Game modes, silicon, cobalt, chips and batteries, and the central computer that becomes C.A.I.S.'],
  [11, '2026-11-24', 'Station networks, wall damage and repair, a gold economy, treaties and surrender terms.'],
  [10, '2026-11-23', 'Trains, permanent roads, wall garrisons and freight between worlds.'],
  [9, '2026-11-23', 'Creative mode refills people to each settlement\'s room at once.'],
  [8, '2026-11-23', 'Creative mode gives unlimited people too.'],
  [7, '2026-11-23', 'Creative mode researches every technology at once.'],
  [6, '2026-11-23', 'The Do not touch button: creative mode with endless resources.'],
  [5, '2026-11-23', 'Fleets, diplomacy, defence, bridges, space, other worlds and nations that live.'],
  [3, '2026-11-23', 'Roads, haulage, walls, fuel, gold, uranium and nukes, and long-range attacks.'],
  [1, '2026-11-23', 'The first version: research, building and commanding, logistics, armies, food and nations with personalities.'],
];
const GAME_VERSION = UPDATES[0][0];
const SEEN_KEY = 'gt-seen-update';
// whether this browser had a saved game when the page opened (before this visit's first save): a returning player
// (and the first time this log is met it is written down at once: the game may reload itself while it starts)
(() => {
  try {
    if (localStorage.getItem(SEEN_KEY)) return;
    let had = false;
    for (let k = 0; k < localStorage.length; k++) if (/^(game-trial-save-v2|game-trial-mp-.*)$/.test(localStorage.key(k))) had = true;   // (a saved game, not the tab marker beside it)
    localStorage.setItem(SEEN_KEY, String(had ? 104 : GAME_VERSION));   // a returning player saw up to v104; a new one sees nothing
  } catch (e) { /* private browsing */ }
})();

// the log: newest first, one line each, scrolling back to version 1
function showUpdateLog() {
  const fmtD = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`; };
  const rows = UPDATES.map(([v, d, s]) => `<div class="ul-row"><div class="ul-v">${v}<span class="ul-d">${fmtD(d)}</span></div><div class="ul-s">${s}</div></div>`).join('');
  showModal(`<div class="md-title">📜 Update log</div><div class="md-body"><p class="muted">Every update since version 1, newest first. You are playing version ${GAME_VERSION}.</p><div class="ul-list">${rows}</div></div>`, [{ label: 'Close', act: () => {} }]);
}
// once after an update: what is new (only the latest; the numbers of any others missed). A new player is not told.
function updateNotice() {
  let seen = null;
  try { seen = +localStorage.getItem(SEEN_KEY) || null; } catch (e) { return; }
  if (seen == null) return;                        // (storage unavailable)
  try { localStorage.setItem(SEEN_KEY, String(GAME_VERSION)); } catch (e) { /* private browsing: it may come again */ }
  if (seen >= GAME_VERSION) return;
  const missed = UPDATES.filter(u => u[0] > seen).map(u => u[0]).reverse();
  const nums = missed.length === 1 ? '' : `Updates ${missed.slice(0, -1).join(', ')} and ${missed[missed.length - 1]} came while you were away. The latest: `;
  notify(`📜 Updated to version ${GAME_VERSION}`, `${nums}${UPDATES[0][2]}`, [{ label: 'Update log', act: showUpdateLog }, { label: 'OK', act: () => {} }]);
}
