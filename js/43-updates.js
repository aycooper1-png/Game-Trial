'use strict';
// Game Trial · js/43-updates.js · The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update.
// Part 43 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-09: "an update log in the game itself, where it says every update since version 1 and summarizes the
// update with a single sentence", from the Command menu (the 📜 button beside the tutorial's 📖; on a computer hovering
// over either shows more), newest first. And a one-time notice of a new update; a player who missed several is told
// which update numbers came and shown only the latest (the rest are in the log).
// **Every update adds its line at the top of UPDATES** (version name, date, one sentence for players, build number =
// the ?v= in index.html). Version names (owner, 2026-12-09): big.normal.small. Big (first number, the rest reset:
// 2.0) only when the owner says so (ask whenever an update might be big enough); normal (middle) for anything new;
// small (last) for fine-tuning or fixing an earlier update, even an older one: it takes a decimal on the current
// number and its line names the update it fixes ("Fixes the volcanoes from 1.48"). Behind-the-scenes work is small.
// Every old version was renumbered this way (build numbers 2 and 4 were never published). The owner's style (2026-12-09): **like an advert or a friendly PSA, interesting and fun, not
// specific or technical** ("porters are now more efficient", "porters waste less time"); new buildings are just named.
// Versions that only changed notes or design pages are "behind the scenes".
const UPDATES = [
  ['2.0.4', '2026-12-25', 'Your space stations open for business: docks, tugs and war fleets now share one tidy window. And every seismograph hides a surprise: will it find 5 hidden mines, or 20?', 166],
  ['2.0.3', '2026-12-25', 'A big tidy-up among the stars! Clearer buttons, easier-to-read windows, one tap bar at a time, and a pile of little bugs swept out of the airlock.', 165],
  ['2.0.2', '2026-12-25', 'Three, two, one, LIFT-OFF! Watch every rocket roar off its pad, cross the dark between your worlds and land on its flames. The visitors have a new look, park on open ground and never miss their big entrance, and the nations under your wing have learned to get along.', 164],
  ['2.0.1', '2026-12-24', 'Your worlds have started talking to each other! Launch pad short of something rare? Another world takes the job, or a rocket brings the goods over. Fixes rockets that left without their cargo, and rockets nobody towed to the pad on faraway worlds.', 163],
  ['2.0', '2026-12-24', 'The biggest update ever! Sail warships, launch carriers, tow comets home, settle planets under other suns, fight wars in orbit, and wrap your own Sun in a machine that dreams. Twelve strangers may come to visit. Most of them are nice. Look up now and then, and if the stars go out, please turn off the lights.', 162],
  ['1.87.2', '2026-12-23', 'Raiding is a dying trade. The raiders from 1.87 turn up less and less as the ages go by. Less is not never, so keep a lookout.', 161],
  ['1.87.1', '2026-12-23', 'The raiders from 1.87 went shopping: proper horses, flapping cloaks, a skull on every banner, and campfires you can almost smell. Still not nice people.', 160],
  ['1.87', '2026-12-23', 'The raiders have names now, and faces, and very long memories. Watch them ride, chase them down for your stolen grain, pay them, hire them, or offer them a nice house. Whatever you do, do not let them build walls.', 159],
  ['1.86', '2026-12-23', 'Your AI went back to school! It fights cleverer wars, begs for peace on your behalf, waters your colonies if you let it, and keeps its hands off your rare goods. Just be nice to it: it has started to have moods.', 158],
  ['1.85', '2026-12-23', 'Porters bring upgrades to stranded trains and the line closes while they work.', 157],
  ['1.84', '2026-12-23', "Company is coming! Good neighbours and busy traders may now meet the Vel'Shari much earlier. And think twice before you press that red button too often: something out there can see the flash.", 156],
  ['1.83', '2026-12-22', 'Clean, smooth borders at last: no more crumbs of five countries on your battlefield! Wars mean something, peace holds, and you can pick science or friendship as your goal on the way to conquering it all.', 155],
  ['1.82', '2026-12-22', 'Meet the kings who remember everything you do, take your seat in the World Council, win by science or friendship, chase three goals in every age and read the chronicle your realm writes itself!', 154],
  ['1.81', '2026-12-22', 'Big realms run smoother, the map is easier to read on a phone, three camps bring gold and research, and the university gets the party it deserves!', 153],
  ['1.80', '2026-12-22', 'An open university has a secret invitation for curious explorers!', 152],
  ['1.79.3', '2026-12-22', 'Each farm, fishery or mining upgrade triples the room for goods waiting for porters!', 151],
  ['1.79.2', '2026-12-22', 'Busy fleets spend less time looking for work when a harvest comes in!', 150],
  ['1.79.1', '2026-12-22', 'With Radio, full yards call the nearest free hauler while your other deliveries keep moving!', 149],
  ['1.79', '2026-12-21', 'Fly straight into orbit in Practice, choose how clever and how bold your rivals are, or invite seven friends to a world!', 148],
  ['1.78', '2026-12-21', "Colony recyclers pipe water to nearby reactors, research makes every drop last longer and dry reactors keep your water systems running!", 147],
  ['1.77.1', '2026-12-21', "Meet the Arbiters in robes of light, watch the Vel’Shari speak in colour and see the Kraal climb from the dust in redrawn cutscenes.", 146],
  ['1.77', '2026-12-21', "Keep tapping the same foe to attack until you tap × or the war ends, and watch small undefended pockets surrender even with farms and roads!", 145],
  ['1.76', '2026-12-21', "Two songs welcome you to the title screen, and Stone-Resonant Chant opens every new world with music on!", 144],
  ['1.75', '2026-12-20', "Start a public world or join one from the title screen and compete with up to three other players!", 143],
  ['1.74', '2026-12-20', "Open the Vel'Shari Contract Vault to hire Plume Guards or send goods, troops and settlers straight to their destination without ports or launch pads.", 142],
  ['1.73', '2026-12-20', 'The Yossi update 2.0 — Cast your nets, pick a building level, find any building and pause to plan your next move while sharper rivals wait on Hard and Murder!', 141],
  ['1.72.1', '2026-12-17', 'Fixes the reactors from 1.71: build them inland too, porters keep them cool with sea water or melted ice.', 140],
  ['1.72', '2026-12-17', 'Welcome to Ad Infinitum! First goals that open the game step by step, boats that sail straight where they\'re needed, towns bustling up close, battle bars, healing craters and a very honest simple mode.', 139],
  ['1.71', '2026-12-16', 'Roll out the red carpet: a gleaming title screen, an opening for every new world, brand-new sounds, a news log, handy first-time tips, and nuclear craters that slowly heal.', 138],
  ['1.70.1', '2026-12-16', 'The royal composers join the band: now and then a brand-new piece, never heard before, slips in between the songs.', 137],
  ['1.70', '2026-12-16', 'Your realm has a real soundtrack now: nineteen songs, from a stone-carved chant at the dawn of the world to Viking war cries and battles among the stars. Tap 🔇 in the ☰ menu.', 136],
  ['1.69.1', '2026-12-16', 'Fixes the music from 1.69: every piece is brand new now, with its own tune, chords, beat and instruments. No more déjà vu.', 135],
  ['1.69', '2026-12-16', 'The game has music! Chanting warriors and thundering drums in war, gentle tunes in peace, starlight in space, and a few very special songs for your greatest moments. Tap 🔇 in the ☰ menu.', 134],
  ['1.68', '2026-12-15', 'Meet the hydrogen bomb: ten times a nuke, one blinding flash and a cloud that swallows the sky. Use with care (the neighbours will talk).', 133],
  ['1.67', '2026-12-15', 'Rockets got smarter: they land on any free pad (or circle until one opens), rest and get upgraded at the factory, and a rocket you fly to the Moon can found a whole colony.', 132],
  ['1.66.1', '2026-12-15', 'Big fleets get a tune-up: porters find their way and their next job a little quicker.', 131],
  ['1.66', '2026-12-15', 'The nations have been studying your games. On Hard and Murder they play like the best of you: richer land, smarter forts, bigger armies. Good luck.', 130],
  ['1.65.3', '2026-12-14', 'The Kraal Swarm grows hungrier: an empire of just 666 haulers is now enough to draw them in.', 129],
  ['1.65.2', '2026-12-14', 'Peaceful just got a little spicier: nobody will pick a fight with you, but you can still start one. Then it is a real war.', 128],
  ['1.65.1', '2026-12-14', 'Peaceful mode is no excuse: unpaid haulers still strike and hungry soldiers still wander off. Fixes 1.65.', 127],
  ['1.65', '2026-12-14', 'Your people have feelings now! Golden ages, triumphs, harvest festivals, jubilees and statues in your honour, plus strikes and petitions when they want something.', 126],
  ['1.64.2', '2026-12-14', 'Thirsty trains now wave a little red flag: tap it to find out what fuel they need.', 125],
  ['1.64.1', '2026-12-13', 'THE YOSSI UPDATE! Wars you start, you finish: enemies stop wandering off mid-fight, troops mop up the stragglers, and moon farms are cheap again. Fixes 1.62 and 1.64.', 124],
  ['1.64', '2026-12-13', 'Mega farms! Learn Electronics and your mechanized farms grow into huge squares of wheat. Bring plenty of wood.', 122],
  ['1.63', '2026-12-13', 'Peace that tidies up: when a war ends, the little cut-off pockets it left behind go to whoever surrounds them.', 121],
  ['1.62.1', '2026-12-13', 'Fixes the pockets and taps from 1.62: old enemy pockets give up when a new war starts, and tapping a town picks the town, not the road.', 120],
  ['1.62', '2026-12-13', 'Loyal vassals and tidy borders: vassal states now follow your wars and your peace, and tiny cut-off pockets of enemy land surrender on their own, no more hunting for crumbs.', 119],
  ['1.61.1', '2026-12-13', 'Fixes renaming in co-op: when the second player renames a territory (or changes its flag), both of you now see it.', 118],
  ['1.61', '2026-12-13', 'Good neighbours: your territories now carry building goods, food and water to each other over land (hello, thirsty Moon colonies!), and co-op runs smooth for your friend even in a huge game.', 117],
  ['1.60', '2026-12-12', 'The whole world in plain sight: no more haze, every nation ready to talk from day one, and a telescope to lift your eyes past your own planet.', 116],
  ['1.59', '2026-12-12', 'A tidier Build menu that only shows what you can build (and the best version of it), one switch to upgrade every farm or mine, and simpler diplomacy and trade.', 115],
  ['1.58', '2026-12-11', 'Grey hordes ahead! Big brutish nations crowd new maps, you start anywhere on the globe, and friends glow green, wards blue and foes red.', 114],
  ['1.57.1', '2026-12-11', 'Fixes multiplayer from 1.57 and before: friends now get in on any network, even when the game used to sit on "Looking for your friend\'s game".', 113],
  ['1.57', '2026-12-10', 'Room for an empire among the stars: dozens of busy planets now run smoothly, and even giant realms still save.', 112],
  ['1.56', '2026-12-10', 'Less lag! The map glides more smoothly and big wars stutter less: same game, just quicker on its feet.', 111],
  ['1.55.1', '2026-12-10', 'Tidier corner: the Next domain button is gone. Just tap one of your domains to jump to it.', 110],
  ['1.55', '2026-12-10', 'Simpler controls! Just tap the map to expand, explore or attack, plus a tidy ☰ menu, clearer building cards, diplomacy in tabs, easy Buy and Sell, and a cleaner top bar.', 109],
  ['1.54.3', '2026-12-10', 'Tune-up for 1.53 and 1.42: before Radio, porters find their own work the old-fashioned way, then get their jobs over the airwaves. Research picks itself again (✋ I choose in the tech tree puts you in charge).', 108],
  ['1.54.2', '2026-12-09', 'New version numbers! Spot a big update, a fresh feature or a quick tune-up at a glance.', 107],
  ['1.54.1', '2026-12-09', 'The update log got friendlier: short, fun news instead of the fine print.', 106],
  ['1.54', '2026-12-09', 'New! An update log 📜 in the Command menu, plus a heads-up whenever something new arrives.', 105],
  ['1.53', '2026-12-09', 'Porters work smarter and waste less time, and new storage buildings arrive: lumber yards, stone yards, warehouses, vaults, tanks and more. Sell your extra goods for gold!', 104],
  ['1.52', '2026-12-08', 'A fresh coat of paint: dozens of buildings, vehicles and icons look better than ever.', 103],
  ['1.51', '2026-12-08', 'Volcanoes rise from the land on new worlds. Keep your distance!', 102],
  ['1.50.1', '2026-12-07', 'Fixes the volcanoes from 1.48: they no longer cover the map.', 101],
  ['1.50', '2026-12-07', 'A slimmer top bar on phones, so you see more of your world.', 100],
  ['1.49', '2026-12-07', 'Find buildings faster: the Build menu now sorts them by kind.', 99],
  ['1.48.1', '2026-12-07', 'Aries stays thirsty until it\'s mostly terraformed.', 98],
  ['1.48', '2026-12-07', 'Water matters on dry worlds, rockets need real fuel, and earthquakes can reshape the land!', 97],
  ['1.47', '2026-12-07', 'Meet the test lab: try any feature on its own.', 96],
  ['1.46.1', '2026-12-06', 'Fixed: your walls stay put when you reload.', 95],
  ['1.46', '2026-12-06', 'Explore the unknown! Send out scouts and discover new nations.', 94],
  ['1.45', '2026-12-06', 'Losing a war? Now you can surrender on your own terms, or become a vassal.', 93],
  ['1.44.2', '2026-12-06', 'Protectorates from 1.44 now work between two players in Rivals too.', 92],
  ['1.44.1', '2026-12-06', 'Settlement naming is gone for now.', 91],
  ['1.44', '2026-12-06', 'Your towns grow and change style with every age, and diplomacy gets a lot richer.', 90],
  ['1.43', '2026-12-06', 'Smoother play, neater notices, and raiders roaming the early ages.', 89],
  ['1.42', '2026-12-03', 'You\'re in charge of research now, with your very own tech tree.', 88],
  ['1.41.6', '2026-12-03', 'A behind-the-scenes tidy-up.', 87],
  ['1.41.5', '2026-12-03', 'A behind-the-scenes tidy-up.', 86],
  ['1.41.4', '2026-12-03', 'A behind-the-scenes tidy-up.', 85],
  ['1.41.3', '2026-12-03', 'The university from 1.30 is cheaper to run.', 84],
  ['1.41.2', '2026-12-03', 'A calmer screen: no more flickering.', 83],
  ['1.41.1', '2026-12-03', 'Peace now lasts: no sudden wars right after a treaty.', 82],
  ['1.41', '2026-12-02', 'Rocket factories get smarter about what to build.', 81],
  ['1.40', '2026-12-02', 'Launch pads are easier to manage with missions in one queue.', 80],
  ['1.39', '2026-12-02', 'Seasons, weather and natural disasters arrive. Watch the skies!', 79],
  ['1.38.3', '2026-12-02', 'Behind the scenes: planning the weather.', 78],
  ['1.38.2', '2026-12-02', 'Behind the scenes: planning the weather.', 77],
  ['1.38.1', '2026-12-02', 'Alien visitors land in surprising places.', 76],
  ['1.38', '2026-12-02', 'You are not alone: rare alien visitors, some friendly, some… not.', 75],
  ['1.37.1', '2026-12-02', 'Behind the scenes: alien sneak peeks.', 74],
  ['1.37', '2026-12-01', 'Build telescopes to see further into the galaxy.', 73],
  ['1.36.5', '2026-12-01', 'Behind the scenes: designing future technologies.', 72],
  ['1.36.4', '2026-12-01', 'Behind the scenes: designing future technologies.', 71],
  ['1.36.3', '2026-12-01', 'A steadier bottom bar.', 70],
  ['1.36.2', '2026-12-01', 'Behind the scenes: designing future technologies.', 69],
  ['1.36.1', '2026-12-01', 'Behind the scenes: designing future technologies.', 68],
  ['1.36', '2026-12-01', 'A brand-new opening scene, from the edge of the galaxy back home.', 67],
  ['1.35', '2026-12-01', 'Zoom out past the Sun and explore a galaxy of a thousand stars!', 66],
  ['1.34.2', '2026-11-30', 'Behind the scenes: mapping the galaxy.', 65],
  ['1.34.1', '2026-11-30', 'Behind the scenes: designing space technology.', 64],
  ['1.34', '2026-11-30', 'Chips travel by porter, and new colonies live in bubble habitats.', 63],
  ['1.33.7', '2026-11-30', 'Behind the scenes: alien designs.', 62],
  ['1.33.6', '2026-11-30', 'Behind the scenes: alien designs.', 61],
  ['1.33.5', '2026-11-30', 'Behind the scenes: alien designs.', 60],
  ['1.33.4', '2026-11-30', 'Behind the scenes: alien designs.', 59],
  ['1.33.3', '2026-11-30', 'Behind the scenes: alien designs.', 58],
  ['1.33.2', '2026-11-30', 'Behind the scenes: alien designs.', 57],
  ['1.33.1', '2026-11-30', 'Behind the scenes: alien designs.', 56],
  ['1.33', '2026-11-30', 'Reusable rockets haul cargo between worlds.', 55],
  ['1.32', '2026-11-30', 'Colony ships and hand-flown rockets from every world.', 54],
  ['1.31', '2026-11-30', 'A brand-new trade screen: trade with anyone, or everyone at once.', 53],
  ['1.30', '2026-11-29', 'Research takes more thought now: build a university!', 52],
  ['1.29', '2026-11-29', 'Take the controls: fly rockets by hand.', 51],
  ['1.28', '2026-11-29', 'Change your mind on megaprojects: pause or cancel them.', 50],
  ['1.27', '2026-11-29', 'New: the rocket factory.', 49],
  ['1.26.1', '2026-11-29', 'Huge games run much more smoothly.', 48],
  ['1.26', '2026-11-29', 'Call for a boat, train or plane, and watch your messengers travel.', 47],
  ['1.25', '2026-11-29', 'Rockets now fly full of cargo.', 46],
  ['1.24.1', '2026-11-29', 'Your saves are safer, and roads keep their lanes.', 45],
  ['1.24', '2026-11-29', 'Connect buildings to the road wherever you like.', 44],
  ['1.23.1', '2026-11-29', 'Behind the scenes: notes for future builders.', 43],
  ['1.23', '2026-11-29', 'Less lag!', 42],
  ['1.22.2', '2026-11-29', 'Behind the scenes: notes for future builders.', 41],
  ['1.22.1', '2026-11-29', 'Lots of fixes for walls, peace and rockets.', 40],
  ['1.22', '2026-11-29', 'Epic cutscenes for creative mode.', 39],
  ['1.21.3', '2026-11-29', 'Behind the scenes: cutscene previews.', 38],
  ['1.21.2', '2026-11-29', 'Behind the scenes: cutscene previews.', 37],
  ['1.21.1', '2026-11-28', 'Behind the scenes: cutscene previews.', 36],
  ['1.21', '2026-11-27', 'The game runs faster.', 35],
  ['1.20.1', '2026-11-27', 'Fixed a freeze in busy games.', 34],
  ['1.20', '2026-11-27', 'Share your game with friends using Send my game.', 33],
  ['1.19.2', '2026-11-27', 'Older iPhones can play again.', 32],
  ['1.19.1', '2026-11-27', 'A big batch of bug fixes: no more getting stuck in space.', 31],
  ['1.19', '2026-11-27', 'Celebrate when you conquer the planet!', 30],
  ['1.18', '2026-11-27', 'Tear down buildings, build highways, and meet a smarter computer.', 29],
  ['1.17', '2026-11-26', 'Play with a friend using a game code.', 28],
  ['1.16', '2026-11-26', 'New here? Try the guided tutorial.', 27],
  ['1.15', '2026-11-26', 'Turn up the sound: hear your world come alive.', 26],
  ['1.14.4', '2026-11-26', 'Behind the scenes: notes for future builders.', 25],
  ['1.14.3', '2026-11-26', 'Behind the scenes: notes for future builders.', 24],
  ['1.14.2', '2026-11-26', 'Behind the scenes: notes for future builders.', 23],
  ['1.14.1', '2026-11-26', 'Vehicles carry realistic loads (a tune-up of 1.14).', 22],
  ['1.14', '2026-11-26', 'Busier roads, traffic, and real cargo.', 21],
  ['1.13', '2026-11-26', 'Smarter transport by land and sea.', 20],
  ['1.12', '2026-11-26', 'Your rival in multiplayer gets a whole realm of their own.', 19],
  ['1.11.1', '2026-11-26', 'Easier tapping on phones when you send out troops.', 18],
  ['1.11', '2026-11-25', 'Move goods and troops between your territories.', 17],
  ['1.10', '2026-11-25', 'Long-range guns, warp drives and a Dyson swarm!', 16],
  ['1.9', '2026-11-25', 'Rockets ship goods between worlds, and each territory gets its own flag.', 15],
  ['1.8', '2026-11-25', 'Straighter walls, caravans and bullet trains.', 14],
  ['1.7', '2026-11-25', 'Multiplayer arrives, and you can terraform whole planets!', 13],
  ['1.6', '2026-11-25', 'Chips, batteries and your very own AI.', 12],
  ['1.5', '2026-11-24', 'Railways, treaties and a gold economy.', 11],
  ['1.4', '2026-11-23', 'All aboard: trains are here!', 10],
  ['1.3.3', '2026-11-23', 'Creative mode gets better: people refill in a flash.', 9],
  ['1.3.2', '2026-11-23', 'Creative mode gets better: plenty of people too.', 8],
  ['1.3.1', '2026-11-23', 'Creative mode gets better: every technology at once.', 7],
  ['1.3', '2026-11-23', 'Creative mode: endless everything (please don\'t touch!).', 6],
  ['1.2', '2026-11-23', 'Fleets, diplomacy, space travel and other worlds.', 5],
  ['1.1', '2026-11-23', 'Roads, walls, fuel, gold and nukes.', 3],
  ['1.0', '2026-11-23', 'The very first version: build, research and conquer!', 1],
];
const GAME_VERSION = UPDATES[0][0];                  // (a name like '1.54.2'; the 4th field of each line is its old build number)
const SEEN_KEY = 'gt-seen-update';
// where a version stands in the log (0 = newest); remembered marks from before v107 were plain build numbers (104-106)
function updateIdx(seen) {
  let i = UPDATES.findIndex(u => u[0] === seen);
  if (i < 0 && /^\d+$/.test(seen)) i = UPDATES.findIndex(u => u[3] === +seen);
  return i;
}
// a small tweak (three numbers, like 1.54.2) comes without a notice; a normal (1.55) or big (2.0) update brings one
const isTweak = v => v.split('.').length > 2;
// whether this browser had a saved game when the page opened (before this visit's first save): a returning player
// (and the first time this log is met it is written down at once: the game may reload itself while it starts)
(() => {
  try {
    if (localStorage.getItem(SEEN_KEY)) return;
    let had = false;
    for (let k = 0; k < localStorage.length; k++) if (/^(game-trial-save-v2|game-trial-mp-.*)$/.test(localStorage.key(k))) had = true;   // (a saved game, not the tab marker beside it)
    localStorage.setItem(SEEN_KEY, had ? '1.53' : GAME_VERSION);   // a returning player saw up to 1.53 (old v104); a new one sees nothing
  } catch (e) { /* private browsing */ }
})();

// the log: newest first, one line each, scrolling back to version 1.0; normal and big updates stand out, tweaks are quieter
function showUpdateLog() {
  const fmtD = d => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`; };
  const rows = UPDATES.map(([v, d, s]) => `<div class="ul-row${isTweak(v) ? ' ul-tweak' : ''}"><div class="ul-v">${v}<span class="ul-d">${fmtD(d)}</span></div><div class="ul-s">${s}</div></div>`).join('');
  showModal(`<div class="md-title">📜 Update log</div><div class="md-body"><p class="muted">Every update since version 1.0, newest first. You are playing version ${GAME_VERSION}.<br>Big updates change the first number, normal ones the middle, small tweaks the last.</p><div class="ul-list">${rows}</div></div>`, [{ label: 'Close', act: () => {} }]);
}
// once after a normal or big update: what is new (only the latest), and the numbers of any others missed, tweaks
// included. Small tweaks alone bring no notice (the mark stays, so the next notice still names them). A new player is not told.
function updateNotice() {
  let seen = null;
  try { seen = localStorage.getItem(SEEN_KEY); } catch (e) { return; }
  if (seen == null) return;                        // (storage unavailable)
  const si = updateIdx(seen);
  const latest = UPDATES.findIndex(u => !isTweak(u[0]));            // the newest normal or big update
  if (si < 0) { try { localStorage.setItem(SEEN_KEY, GAME_VERSION); } catch (e) { /* none */ } return; }   // (a mark this log can't place)
  if (si <= latest) return;                        // nothing new but tweaks (or nothing at all)
  try { localStorage.setItem(SEEN_KEY, GAME_VERSION); } catch (e) { /* private browsing: it may come again */ }
  const missed = UPDATES.slice(0, si).map(u => u[0]).reverse();
  const nums = missed.length === 1 ? '' : missed.length > 4 ? `${missed.length - 1} other updates came while you were away. The latest: ` : `Updates ${missed.slice(0, -1).join(', ')} and ${missed[missed.length - 1]} came while you were away. The latest: `;
  notify(`📜 Updated to version ${GAME_VERSION}`, `${nums}${UPDATES[latest][2]}`, [{ label: 'Update log', act: showUpdateLog }, { label: 'OK', act: () => {} }]);
}
