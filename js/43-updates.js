'use strict';
// Game Trial · js/43-updates.js · The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update.
// Part 43 of 44 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-09: "an update log in the game itself, where it says every update since version 1 and summarizes the
// update with a single sentence", from the Command menu (the 📜 button beside the tutorial's 📖; on a computer hovering
// over either shows more), newest first. And a one-time notice of a new update; a player who missed several is told
// which update numbers came and shown only the latest (the rest are in the log).
// **Every update adds its line at the top of UPDATES** (version, date, one sentence for players). Versions 2 and 4
// were never published. The owner's style (2026-12-09): **like an advert or a friendly PSA, interesting and fun, not
// specific or technical** ("porters are now more efficient", "porters waste less time"); new buildings are just named.
// Versions that only changed notes or design pages are "behind the scenes".
const UPDATES = [
  [106, '2026-12-09', 'The update log got friendlier: short, fun news instead of the fine print.'],
  [105, '2026-12-09', 'New! An update log 📜 in the Command menu, plus a heads-up whenever something new arrives.'],
  [104, '2026-12-09', 'Porters work smarter and waste less time, and new storage buildings arrive: lumber yards, stone yards, warehouses, vaults, tanks and more. Sell your extra goods for gold!'],
  [103, '2026-12-08', 'A fresh coat of paint: dozens of buildings, vehicles and icons look better than ever.'],
  [102, '2026-12-08', 'Volcanoes rise from the land on new worlds. Keep your distance!'],
  [101, '2026-12-07', 'Volcanoes no longer cover the map.'],
  [100, '2026-12-07', 'A slimmer top bar on phones, so you see more of your world.'],
  [99, '2026-12-07', 'Find buildings faster: the Build menu now sorts them by kind.'],
  [98, '2026-12-07', 'Aries stays thirsty until it\'s mostly terraformed.'],
  [97, '2026-12-07', 'Water matters on dry worlds, rockets need real fuel, and earthquakes can reshape the land!'],
  [96, '2026-12-07', 'Meet the test lab: try any feature on its own.'],
  [95, '2026-12-06', 'Your walls stay put when you reload.'],
  [94, '2026-12-06', 'Explore the unknown! Send out scouts and discover new nations.'],
  [93, '2026-12-06', 'Losing a war? Now you can surrender on your own terms, or become a vassal.'],
  [92, '2026-12-06', 'Two players in Rivals can make each other protectorates.'],
  [91, '2026-12-06', 'Settlement naming is gone for now.'],
  [90, '2026-12-06', 'Your towns grow and change style with every age, and diplomacy gets a lot richer.'],
  [89, '2026-12-06', 'Smoother play, neater notices, and raiders roaming the early ages.'],
  [88, '2026-12-03', 'You\'re in charge of research now, with your very own tech tree.'],
  [87, '2026-12-03', 'A behind-the-scenes tidy-up.'],
  [86, '2026-12-03', 'A behind-the-scenes tidy-up.'],
  [85, '2026-12-03', 'A behind-the-scenes tidy-up.'],
  [84, '2026-12-03', 'The university is cheaper to run.'],
  [83, '2026-12-03', 'A calmer screen: no more flickering.'],
  [82, '2026-12-03', 'Peace now lasts: no sudden wars right after a treaty.'],
  [81, '2026-12-02', 'Rocket factories get smarter about what to build.'],
  [80, '2026-12-02', 'Launch pads are easier to manage with missions in one queue.'],
  [79, '2026-12-02', 'Seasons, weather and natural disasters arrive. Watch the skies!'],
  [78, '2026-12-02', 'Behind the scenes: planning the weather.'],
  [77, '2026-12-02', 'Behind the scenes: planning the weather.'],
  [76, '2026-12-02', 'Alien visitors land in surprising places.'],
  [75, '2026-12-02', 'You are not alone: rare alien visitors, some friendly, some… not.'],
  [74, '2026-12-02', 'Behind the scenes: alien sneak peeks.'],
  [73, '2026-12-01', 'Build telescopes to see further into the galaxy.'],
  [72, '2026-12-01', 'Behind the scenes: designing future technologies.'],
  [71, '2026-12-01', 'Behind the scenes: designing future technologies.'],
  [70, '2026-12-01', 'A steadier bottom bar.'],
  [69, '2026-12-01', 'Behind the scenes: designing future technologies.'],
  [68, '2026-12-01', 'Behind the scenes: designing future technologies.'],
  [67, '2026-12-01', 'A brand-new opening scene, from the edge of the galaxy back home.'],
  [66, '2026-12-01', 'Zoom out past the Sun and explore a galaxy of a thousand stars!'],
  [65, '2026-11-30', 'Behind the scenes: mapping the galaxy.'],
  [64, '2026-11-30', 'Behind the scenes: designing space technology.'],
  [63, '2026-11-30', 'Chips travel by porter, and new colonies live in bubble habitats.'],
  [62, '2026-11-30', 'Behind the scenes: alien designs.'],
  [61, '2026-11-30', 'Behind the scenes: alien designs.'],
  [60, '2026-11-30', 'Behind the scenes: alien designs.'],
  [59, '2026-11-30', 'Behind the scenes: alien designs.'],
  [58, '2026-11-30', 'Behind the scenes: alien designs.'],
  [57, '2026-11-30', 'Behind the scenes: alien designs.'],
  [56, '2026-11-30', 'Behind the scenes: alien designs.'],
  [55, '2026-11-30', 'Reusable rockets haul cargo between worlds.'],
  [54, '2026-11-30', 'Colony ships and hand-flown rockets from every world.'],
  [53, '2026-11-30', 'A brand-new trade screen: trade with anyone, or everyone at once.'],
  [52, '2026-11-29', 'Research takes more thought now: build a university!'],
  [51, '2026-11-29', 'Take the controls: fly rockets by hand.'],
  [50, '2026-11-29', 'Change your mind on megaprojects: pause or cancel them.'],
  [49, '2026-11-29', 'New: the rocket factory.'],
  [48, '2026-11-29', 'Huge games run much more smoothly.'],
  [47, '2026-11-29', 'Call for a boat, train or plane, and watch your messengers travel.'],
  [46, '2026-11-29', 'Rockets now fly full of cargo.'],
  [45, '2026-11-29', 'Your saves are safer.'],
  [44, '2026-11-29', 'Connect buildings to the road wherever you like.'],
  [43, '2026-11-29', 'A behind-the-scenes tidy-up.'],
  [42, '2026-11-29', 'Less lag!'],
  [41, '2026-11-29', 'A behind-the-scenes tidy-up.'],
  [40, '2026-11-29', 'Lots of fixes for walls, peace and rockets.'],
  [39, '2026-11-29', 'Epic cutscenes for creative mode.'],
  [38, '2026-11-29', 'Behind the scenes: cutscene previews.'],
  [37, '2026-11-29', 'Behind the scenes: cutscene previews.'],
  [36, '2026-11-28', 'Behind the scenes: cutscene previews.'],
  [35, '2026-11-27', 'The game runs faster.'],
  [34, '2026-11-27', 'Fixed a freeze in busy games.'],
  [33, '2026-11-27', 'Share your game with friends using Send my game.'],
  [32, '2026-11-27', 'Older iPhones can play again.'],
  [31, '2026-11-27', 'A big batch of bug fixes.'],
  [30, '2026-11-27', 'Celebrate when you conquer the planet!'],
  [29, '2026-11-27', 'Tear down buildings, build highways, and meet a smarter computer.'],
  [28, '2026-11-26', 'Play with a friend using a game code.'],
  [27, '2026-11-26', 'New here? Try the guided tutorial.'],
  [26, '2026-11-26', 'Turn up the sound: hear your world come alive.'],
  [25, '2026-11-26', 'A behind-the-scenes tidy-up.'],
  [24, '2026-11-26', 'A behind-the-scenes tidy-up.'],
  [23, '2026-11-26', 'A behind-the-scenes tidy-up.'],
  [22, '2026-11-26', 'Vehicles carry realistic loads.'],
  [21, '2026-11-26', 'Busier roads, traffic, and real cargo.'],
  [20, '2026-11-26', 'Smarter transport by land and sea.'],
  [19, '2026-11-26', 'Your rival in multiplayer gets a whole realm of their own.'],
  [18, '2026-11-26', 'Easier tapping on phones.'],
  [17, '2026-11-25', 'Move goods and troops between your territories.'],
  [16, '2026-11-25', 'Long-range guns, warp drives and a Dyson swarm!'],
  [15, '2026-11-25', 'Rockets ship goods between worlds, and each territory gets its own flag.'],
  [14, '2026-11-25', 'Straighter walls, caravans and bullet trains.'],
  [13, '2026-11-25', 'Multiplayer arrives, and you can terraform whole planets!'],
  [12, '2026-11-25', 'Chips, batteries and your very own AI.'],
  [11, '2026-11-24', 'Railways, treaties and a gold economy.'],
  [10, '2026-11-23', 'All aboard: trains are here!'],
  [9, '2026-11-23', 'Creative mode gets better.'],
  [8, '2026-11-23', 'Creative mode gets better.'],
  [7, '2026-11-23', 'Creative mode gets better.'],
  [6, '2026-11-23', 'Creative mode: endless everything (please don\'t touch!).'],
  [5, '2026-11-23', 'Fleets, diplomacy, space travel and other worlds.'],
  [3, '2026-11-23', 'Roads, walls, fuel, gold and nukes.'],
  [1, '2026-11-23', 'The very first version: build, research and conquer!'],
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
