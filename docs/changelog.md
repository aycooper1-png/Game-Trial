# What changed, round by round

The player-facing story of each round, newest first. (Until v86 these were sections of the README.) Rounds not listed
here are described in the README's topic sections and, for whoever works on the game, in `docs/decisions.md`.
**From v87 on, add a short entry at the top for every update that changes what players see.**

## 2.0.4 (2026-12-25): dock and fleet, seismographs, fewer notices
- A space station's dock, comet tugs and war fleet have a window of their own, "Dock and fleet". It appears once you know two of Docking Stations, Comet Tugs and Orbital Warships.
- A seismograph finds 5 to 20 hidden veins in all (chance, by its place), then only listens for earthquakes. Its card says so. One from an older save counts two veins for each find so far.
- A visitor whose film plays sends no notice any more: its window opens after the film. If the film can't be shown, the notice comes after half a minute. In co-op the friend's window opens after the film too.

## 2.0.3 (2026-12-25): a check of everything in 2.0
Fixed:
- Goods brought down from orbit because no pad was free (2.0.1) didn't finish their order, so the rocket stayed up there: half a line of code had ended up behind a comment.
- A "tap here" bar (send a fleet, drop a comet, burn the Bloom, aim from orbit) could stay on after you looked at another world or the Bloom was gone, and swallow every tap. Two could lie on top of each other. Now one at a time.
- A rock pushed aside jumped to another place in the sky. A comet's landing place could be picked after it had gone, with no answer.
- Ships of a fallen nation stayed on the sea for ever. Two carriers that joined lost one's planes.
- "Watch it" at the Leviathan gave research every time: once now. The Stoneborn trade at most every two minutes.
- The Stoneborn's new mine moved the view to the wrong place when you were on another world.
- "Show me" on a comet left it outside a phone's screen.
Clearer:
- Buttons for cruisers, landers, tugs and the dock look like the port's (picture, name, price). The visitors' list has short buttons with the price in the text (long ones squeezed the text to one word a line).
- Notices move below a "tap here" bar on a phone. All these bars have one style.
- "Send the fleet" says so when there is nowhere to send it. The Remnant's "dial" is now "its hold on your computer".
- Only one dotted line for a rocket on the solar map (the Space Telescope drew a second).

## 2.0.2 (2026-12-25): the owner's first notes on 2.0
- **Nations under one ruler** (your protectorates and vassal states, or another nation's) are a twentieth as likely to start a war with each other, don't join wars against each other, and stop soon if they are at war.
- **Arrival films**: they never played in a multiplayer game, and one that met another scene or a failed download counted as seen. Now they play for the host and the friend, are tried again until shown, and the visitor's window has "Watch their arrival". A visitor already here in an older save shows its film once.
- **The visitors' look**: redrawn as flat pictures with dark outlines and soft shadows, like the buildings. Same beings.
- **Where they land**: open ground with nothing on it, 3 to 6 tiles free all round, near what they came for. One that stands on something steps aside. The Vel'Shari's envoy and the Kraal's asteroid too.
- **Rockets**: a real lift-off from the pad (fire, smoke, straight up) and a landing on every world; the flight between worlds has a tail and its way ahead, also in the sky of other worlds. All kinds of rockets.

## 2.0.1 (2026-12-24): worlds help each other's launch pads
- A launch pad or rocket factory short of something: another world does the job, or the goods are flown over by themselves. The pad says what is on its way.
- Fixed: rockets that left without goods still on the trucks; idle rockets on other worlds that nobody towed to a waiting pad.

## 2.0 (2026-12-24): other suns, wars at sea and in orbit, twelve visitors
- New on the ground: geothermal plants, grow-light farms, seismographs, supply lines for troops.
- At sea and in the air: warships, submarines, fighters, carriers.
- In space: the Space Telescope, docking stations, comet and asteroid tugs, pulsars, light sails, the Interferometer, the Deep-Space Observatory, cruisers and landers.
- The galaxy is open: settle worlds of other stars, each kind of harsh world with its own technology; nations do too.
- Twelve alien visitors, with films, choices and gifts; at most three alien visits a game.
- The Matrioshka Brain; the last three minutes can be only a thought.
- Real nations can learn nuclear weapons.

**Alien films · 2026-12-24.** All twelve arrival films were remade as videos: real camera movement, soft blends, no narrator, and light work for a phone. Later that day they were filmed again with 27 new pictures: more scenes and closer looks at each visitor.

**Design gallery · 2026-12-23.** [Void Leviathan and Remoras](https://aycooper1-png.github.io/Game-Trial/aliens.html#lev) now show how a galaxy-skinned predator hides among the stars. The encounter remains a proposal. That gallery change shipped with v156.

## 1.87.2 (2026-12-23): raiders get rarer
- Raiders appear less and less with every age, but never stop altogether (they used to stop at Gunpowder).

## 1.87.1 (2026-12-23): the raiders' new look
- Riders have four coats of horse, a real gallop, cloaks, different headgear and weapons; the chief rides in front with the banner; laden riders carry sacks and go at a walk.
- Camps have hide tents, a campfire with smoke, stakes, and a stronghold with towers, lookouts and torches. Stolen goods lie outside. Every banner has the warlord's color and a skull.

## 1.87 (2026-12-23): raiders with names
- **Raids you can see:** riders cross the map, go round walls or batter through, loot, and carry the goods home slowly. Troops nearby ride out by themselves; tap the riders to send more. Catch them and the goods are yours again. Your attacks on a camp march there too.
- **Warlords:** each band has a leader with a name, a face, a personality (Greedy, Proud, Cruel, Honorable) and a memory. Bands grow from a tent to a war camp to a stronghold. Beaten leaders often come back angrier.
- **More than fighting:** pay them, hire them to raid a nation, or take them in as soldiers or settlers.
- They raid the nations too. New camps stop at Gunpowder; a stronghold stays until you destroy it.
- **Changed:** a camp your border reaches no longer vanishes: it moves further out, and bigger ones stand their ground.

## 1.86 (2026-12-23): the in-game AI reworked
- **Jobs:** mines and wells are their own job (with mining rigs later); hauler buying waits longer the more haulers there are; redundant roads go, not quiet ones; the research director can have a focus; diplomacy has its own switches (treaties, gifts, pacts, calls for help, surrender).
- **Permissions tab:** rare materials, selling rare goods, reactors, solar panels, storage, rocket fuel, and by world water, pads and terraformers; or full control.
- **War:** seven strategies, one of which switches by itself; only its own territory's troops; it attacks only when likely to win and breaks off losing fights. Seek peace, with what it may ask for.
- **Fixed:** it drew power from plants with no fuel; its allowance grew without end; it never asked for peace; it kept announcing demands that were refused; troops jumped to the front; jobs paused for want of compute could not be unticked; clean-up of idle mines rarely ran.
- **Moods:** at 100% of the power it keeps it, and sometimes it sulks.

## 1.85 · 2026-12-23 · Trackside train upgrades

A porter brings parts to a stranded train when you order an upgrade. A countdown marks the 15-second line closure. The fuel warning now names the departure territory on return trips too.

## 1.84 · Company is coming (v156, 2026-12-23)

- **The Vel'Shari** come far earlier: Radio, 12 trades, two nations trading with you and an ally or two friends are enough. No colonies or full tech tree needed.
- **The Kraal Swarm** comes once you have fired five nuclear weapons, whatever else you did. After the fourth, your astronomers notice something. Never on Peaceful.
- **Alien pages:** who is most likely to come, in order, with what calls them; three a game at most.

## 1.83 · Smooth borders and real wars (v155, 2026-12-22)

- **Smooth borders.** Little scraps of land wedged between nations, single stray tiles, thin spikes and holes go to the neighbour they
  border most, everywhere on the home world. Attacks (yours and theirs) fill notches and pockets first, so fronts move as a line. Your own land is
  never taken by the tidying.
- **Wars and peace:** ten minutes of truce after every peace (with you too), wars between real nations last at least three minutes, and
  the grey nations' quarrels are no longer news unless an ally of yours is in one.
- **Goals:** in ☰ Ways to win you can make science or diplomacy your goal and end your story there. Otherwise they are milestones:
  conquest is the complete victory. No rival bloc can form before two hours of play.
- **World Council:** kings no longer vote for every peace; about half pass.

## 1.82 · Kings, council, victories and the chronicle (v154, 2026-12-22)

- **Kings.** Every nation but the grey ones has a king with a face, a mood and a memory: tap its land to meet him. He holds one territory
  and his sons hold the others. Take his land and he dies; the most powerful son takes the crown, and remembers. Help him and he
  holds back from war, or even joins yours.
- **World Council** (☰). Once three nations live and somebody knows the Printing Press, kings vote on ending wars, embargoes, a ban on
  nuclear weapons and a year of science. You have a vote, and can put a motion every 5 minutes.
- **Ways to win** (☰). Conquest has a grand new window. You can also win by science (every technology, then the Dyson swarm or the
  Alcubierre drive) or by diplomacy (every real nation left is with you for 3 minutes). Rivals can too, except on Peaceful; you
  are warned, and can stop them or play on.
- **Joint study** in a friendly nation's panel: 60 gold, research 25% faster for both for 5 minutes.
- **Multiplayer:** when a world stops with two or more players standing, the title screen says who won the round.
- **Goals of the age:** 🎯 beside ⏸, three for each age, 100 gold and a cheer each. All optional.
- **The chronicle** (☰): your realm's story as a book, a chapter and a picture for each age, with an epilogue. Tap a line to go there, or share it.

## 1.81 · Smoother and clearer (v153, 2026-12-22)

- **Big games hitch less.** The nations' reviews of each other, the border scan, the look for cut-off pockets, road planning and
  haulers' long searches are spread out instead of done all at once. A hauler with a very long way round may stand for a moment first.
- **The top bar** updates once a second. On a phone, big stocks are short (83.6k), goods on their way show beside the rate (⇢) and
  nothing is cut off.
- **The map reads better:** names stay whole on the screen and never lie on each other, overlapping troop badges become one with the
  total, "killed" labels add up, and notices leave ⌂, ☰ and ⏸ free. After many updates the notice says how many, not every number.
- **First goals:** the third camp brings 100 gold and opens research. The other four still open every building.
- **The university** is a goal of its own, with a celebration when it opens.

## 1.80 · A secret invitation (v152, 2026-12-22)

Tap the red question in an active university to visit Pirate World in another tab. Nothing downloads from Pirate World until you choose to go.

## 1.79.3 · Larger pickup yards (v151, 2026-12-22)

Each farm, fishing and extraction upgrade triples the space for goods waiting for a porter. Existing upgraded buildings gain the extra room on load. A building's card shows how much space it has used.

## 1.79 through 1.79.2 · Rivals, practice and faster pickups (v148–150, 2026-12-22)

Invite up to seven friends, resume multiplayer, tune AI strength and aggression separately, or try a spacecraft in Practice. Full yards call a nearby free porter after Radio. Earlier porters look for full yards between freight jobs. Idle fleets skip dispatch work between rounds unless a producer calls.

## 1.78 · Water and emergency power (v147, 2026-12-21)

A colony recycler automatically connects to every nearby nuclear plant in the same territory within 15 tiles. The free pipes turn at right angles and recover 99.9% of cooling water. Even on Earth, a fueled reactor without water can still generate 4.5 MW and help power water equipment. It returns to 45 MW as water arrives.

Closed-loop Water Recycling starts at 95% for stations and for up to 200 people per powered recycler. Terraforming raises recovery to 99%, Quantum Computation to 99.5%, the Casimir Effect to 99.9% and Dyson Swarm to 99.99%. The highest researched rate applies.

## 1.77.1 · Alien encounters (v146, 2026-12-21)

Watch colour ripple across the Vel’Shari envoy’s skin, see a Kraal soldier climb out of a dusty crater, and meet the grey Arbiter in blue-lit robes. Updated the royal hall, starship lighting and colony rocket. The four alien preview links now play before the title screen.

## 1.77 · Battle Lock and cut-off territory (v145, 2026-12-21)

Tap Attack once and keep tapping that enemy to send more troops. Tap × by the name for Attack / Talk again. Peace or defeat ends Battle Lock. Surrounded land of up to 60 tiles can surrender with farms, mines and roads. Settlements, military buildings and active defenders hold it.

## 1.76 · Opening music (v144, 2026-12-21)

The title alternates The Hero’s Ascent (90% chance to open) and Fimbulwinter’s Call. Every new world turns music on and starts Stone-Resonant Chant with the intro. Mute from either screen or the game menu. Continue remembers your choice on this device.

## 1.75 · Open Multiplayer (v143, 2026-12-20)

Start a named world right away or join one from the top of the opening screen. Four players can compete in public
or by code. Players can reclaim their empire on the same device, with AI care after a minute away and automatic
hosting transfers. Creative mode is gone from multiplayer. Private two-player Co-op remains available.

## 1.74 · Vel'Shari Contract Vault (v142, 2026-12-20)

Tap the envoy to hire individual Plume Guards or book freight, food relief, troop transfers and colony flights.
No port, pad or rocket is needed. The alien guide shows the new Sail-sled and the Lumen's plans.

## 1.73 · The Yossi update 2.0 (v141, 2026-12-20)

Build fisheries on the shore, choose building levels, and protect your chips with a separate Mega Farm switch. Find your buildings from the menu and pause to give orders. Zoom in to watch towns change with each age. Large battles search nearby borders more efficiently. On Hard and Murder, rivals can press an advantage after taking a town.

## 1.72.1 (v140, 2026-12-17): reactors inland
- Nuclear reactors can stand away from the sea again: inland they need cooling water, which porters fetch from the sea
  (at your nearest building on the coast, a port is best) or bring from your ice melters. Without water they stop.

## 1.72 (v139, 2026-12-17): Ad Infinitum
- The game has a name: **Ad Infinitum**.
- A new world starts with five goals (expand, farms, woodcutters and mining camps, the technologies, expand again): each
  one opens more of the game, with a small gift; nobody starves until they're done. The tutorial in ☰ opens everything.
- Some things open when you first need them: the Pressure tab after your first war, standing deals after your first
  trade, storage buildings once a store is full.
- "Are you an idiot?" at the bottom of the ☰ menu: Yes gives a simplified view.
- Boats leave their routes when needed and sail straight to where goods or troops are going.
- Nuclear craters belong to no one and are hard to claim (harder after an atom bomb).
- Bars under the troop numbers show what's left of each attack; a town under attack shows a ring of its people.
- Zoom right in: towns have smoke, a flag and people walking about.
- On a computer the CONTROLS panel shows for your first minutes; ⌨ Controls in ☰ brings it back.

## 1.71 (v138, 2026-12-16): a title screen, sounds, tips and nuclear craters
- The game opens on a title screen: your whole world with clouds, night lights and a glowing sky, and a menu (Continue,
  New game, New multiplayer game, Continue hosting).
- Every new world starts with the opening, straight from the title; a double tap shows Skip.
- The tutorial now lives in the ☰ menu; first-time tips explain the red ! and what to do the first time something goes
  wrong (hunger, raids, war, disasters, strikes…).
- 📰 Event log in the ☰ menu: wars, peace, raids, towns won and lost, with Go buttons.
- New sound effects made by the game, with the music a little quieter under them.
- Nuclear blasts leave craters (black for hydrogen bombs, greenish for atom bombs) that fade over one or two years; the
  forests grow back; gold stays, uranium only sometimes goes.
- New nuclear reactors must stand on the coast.
- The first colony ship to another world gets its own scene, with the song "Shower", which then joins the music.
- The Build menu remembers its section; ☰ and ⌂ moved to the left so they never cover a window's ✕; the top bar is lighter
  when you're zoomed out; a ring shows where you expand or build; the co-op friend sees grander names too.

## 1.70.1 (v137, 2026-12-16): the game's own music mixed in
- The game's own music (in the style of the owner's songs) now plays as pieces of their own, about one in five.

## 1.70 (v136, 2026-12-16): the owner's own songs
- 19 songs by the owner now play: the theme (Stone-Resonant Chant) opens every new world; peaceful songs in peace and
  space, tense and action songs in war, great ones for epic battles; the first war, a triumph, the end of a war, a lost
  territory, meeting aliens and battles in space each have their song; later-game songs come in the later game. Never
  the same song twice in a row. The game's own music now plays as a backup, in the style of the songs.

## 1.69.1 (v135, 2026-12-16): music that doesn't repeat
- Every piece is new: its own key, speed, chords, melody, beat, instruments and shape. The theme comes only at the
  start and now and then in peace (owner: the music was "the same thing again and again").

## 1.69 (v134, 2026-12-16): music
- Music replaced the sound effects (the speaker in the ☰ menu, off every time the game opens). The game makes it up as it
  goes, inspired by the owner's songs: the theme first, then a piece now and then with quiet between; peace on piano and
  strings, war with chanting men and great drums, space, each in the sound of your age; the owner's own songs for an epic
  battle or a golden age after a long peace. A Music lab plays each mood on demand. Placeholder music for now.

## 1.68 (v133, 2026-12-15): the hydrogen bomb
- A new technology, Thermonuclear Weapons (after Nuclear Weapons and Computing): a hydrogen bomb ten times a nuke, in
  area and in killing, from silos, bombers and interplanetary missiles (Command → 🎯 Strike); it weighs as three nukes on
  your reputation; a new blast: a white flash, shockwaves and a towering mushroom cloud.

## 1.67 (v132, 2026-12-15): rocket fixes
- Rockets land on any open launch pad or landing pad, and wait in orbit when none is free; idle reusable rockets go back
  to a rocket factory for storage and are refitted there; factories build the best model you can afford; the big settler
  ship carries 60 settlers and more goods; a rocket you fly to another world with settlers founds a colony, with the
  rocket as its tower; space stations round any planet (not moons); stalled loads leave after 75 s.

## 1.66.1 (v131, 2026-12-15): quicker big fleets (Grok's review)
- Behind the scenes, from Grok's first review: the dispatcher finds the nearest free hauler faster, haulers are drawn
  more cheaply, wall-aware haulers stop re-planning their way round lakes whenever a road is built somewhere, and porters
  now notice new roads over mountains and ice when going round water (a bug).

## 1.66 (v130, 2026-12-15): the nations learned from real players
- The nations studied the owner's and friends' games: they grow toward rich land, put forts a few tiles inside the border
  facing the danger, spend the iron they mine and spread their towns. On Hard and Murder they also keep armies in step
  with their size, keep growing, send bigger waves when ready and wait after a beaten one. Normal is a little smarter;
  Easy and Peaceful are unchanged.

## 1.65.3 (v129, 2026-12-14): the Kraal Swarm needs fewer haulers
- The Kraal Swarm's hauler condition is now 666 haulers instead of 2,000 (owner). The other conditions are unchanged.

## 1.65.2 (v128, 2026-12-14): wars you start on Peaceful
- On Peaceful you can now declare war or attack. No nation ever starts a war, but one you start is real: raids,
  shelling, allies joining, war weariness and refugees. After peace, nobody restarts it.

## 1.65.1 (v127, 2026-12-14): mismanagement on Peaceful
- On Peaceful, haulers still strike over poor pay and hard work, and hungry troops still desert: those are your own doing.
  Only the bad events of war stay off.

## 1.65 (v126, 2026-12-14): your people
- Each territory has a hidden **mood**: full granaries, water, gold and light work lift it; hunger, debt, overwork and
  war losses sink it. It makes good events likelier and bad ones rarer.
- **Golden age** after 15 minutes of care: 10% more gold from mines and trade and faster growth for 10 minutes.
  **Triumph** after a big or dangerous war won: troops fight harder for 5 minutes, nations think twice for 10.
  **Harvest festival** after a season with a notable surplus. **Jubilee** every 40 minutes: hold a feast or not.
- **Statues** for deeds beyond the norm, seven looks: Statue of Plenty, Victory Rider, Arch of Triumph, the
  Star-Gazer, Gardener of Worlds, the Rebuilder, Liberty.
- A long peace in a happy realm slowly warms the nations; loyal volunteers when you're invaded; a great inventor;
  petitions now and then; firsts in space; homesick colonists.
- The haulers' strike now depends on gold and hard work, is much rarer when things are good, and costs more.
  Gently: war weariness, deserters when troops go hungry, refugees from shelled towns. None of the bad events on Peaceful
  (changed in 1.65.1: strikes and deserters, your own doing, come on Peaceful too).
- People from an overfull territory move to another of yours with room.
- The nations have golden ages and war weariness too.

## 1.64.2 (v125, 2026-12-14): trains out of fuel
- A train that has stopped for want of fuel shows a small red **!** over it; tap it to see what it needs.

## 1.64.1 (v123–124, 2026-12-13): THE YOSSI UPDATE (a friend's notes)
- Farms on the Moon and Aries: the Build menu offers the mechanized farm again while a territory hasn't the mega farm's
  400 wood (since 1.64 it offered only the mega farm).
- A beaten nation no longer "stops fighting you" by itself while you are attacking it, or for 3 minutes after your last
  attack; it can still ask for peace, and you can say no. This was also why troops left one nation when you attacked another.
- When an attack runs out of enemy land where it is, the troops march on to the nearest land of that nation still
  touching yours (up to 40 tiles away) instead of going home and leaving stragglers.
- Small pockets shut in together now give up too: two enemies' pockets side by side, or a pocket beside a patch of free
  land that is itself shut in (corners by the sea). The old rules still apply (at most 60 tiles, nothing built).
- A nation down to a remnant (under 150 tiles) or at war no longer founds colonies, and colonies really go overseas.

## 1.64 (v122, 2026-12-13): mega farms
- With Electronics, a mechanized farm can be upgraded to a **mega farm** (tap it, or Upgrade all). Its fields spread out
  into a square 11 tiles wide (up to 120 fields, against about 28), and each field gives 4.5x the wheat (the mechanized
  farm: 2.8x), so a big mega farm grows about six times the wheat. It costs 400 wood, 40 stone, 40 iron, 20 oil and 5
  chips. Placing one shows its square in dashed yellow; in the Build menu it takes the mechanized farm's place.

## 1.63 (v121, 2026-12-13): peace tidies up
- When a war ends, its small cut-off pockets (the same rules as in war) go to whoever's land surrounds them, both ways.
  Pockets of a nation you were never at war with stay.

## 1.62.1 (v120, 2026-12-13): pockets and taps
- Old cut-off pockets of a nation inside your land now give up when a war with it starts (before, only pockets made in
  the current fighting did).
- Tapping a town's picture (or one of its houses) picks the town, not the road that runs into it.

## 1.62 (v119, 2026-12-13): loyal vassals, tidy borders
- A vassal state now makes peace with everyone you're at peace with, keeps fighting your enemies alongside you, and makes
  peace when you do. It can start wars only on your enemies; a war someone declares on it is its own (it may ask for aid).
- During a war, a small cut-off pocket of enemy land inside yours (up to 60 tiles, nothing built on it, none of their
  troops in it) gives up and becomes yours. Your own pockets in their land fall to them the same way, and the nations
  do it to each other.

## 1.61.1 (v118, 2026-12-13): renaming in co-op
- When the second player renames a territory or changes its flag in co-op, both players now see it (it was lost when
  the game updated while the window was open).

## 1.61 (v117, 2026-12-13): good neighbours, smooth co-op
- Your territories on the same land carry each other building goods (no port or station needed), and wheat, and water
  on the Moon and other dry worlds, to one that's running out. The one in need sends its own hauler to fetch it.
- An ice melter with no power says so on its card.
- Co-op: the second player's game no longer reloads the whole game every 2 seconds: it gets the numbers every 2 s and
  the map only when it changed (every 8–30 s, slower phones less often). Far less data goes over the line too.

## 1.60 (v116, 2026-12-12): no haze, no discovering, the telescope opens the sky
- The haze is gone on every world, with the explorers and the "charted!" notices; every nation is known from the start.
  Nations still find you (their reach grows) before they make offers or declare war.
- Before a telescope you can't zoom out past your own world (a notice says why, at most once a minute); the telescope
  opens the solar system and the nearest stars, then the ladder as before.
- The tutorial's Neighbours step and the test lab's Exploring lab (now The telescope) follow.

## 1.59 (v115, 2026-12-12): a tidier Build menu, Upgrade all, simpler diplomacy and trade
- Build menu: only what you can build now; of a building with better versions only the best you have, built straight
  away for its own price; the logger's cabin, miner's camp and oil derrick come back while you can't power a mining rig.
- Farms and collectors: an Upgrade all switch on their card (every domain, one at a time, when the domain can pay).
- Diplomacy: Talk is alliance and trade; every treaty on the Deals tab; Pressure has one Demand (tribute inside it),
  embargo, denounce, protectorate and war.
- Trade: "Everyone" goes straight to the nation best placed to take the deal; tap the amount to type it; "Sell what
  won't fit" once, in the standing deals; the two deal settings behind ⚙.

## 1.58 (v114, 2026-12-11): the dumb nations, outlines, a random start
- New maps: 12 grey "dumb" nations, each about 3,500 tiles (about a tenth of the land in all), nearer you than the 10 real
  nations (which start further out). They only build up their land and fight: no talking, trading or deals (tap their
  land: a short card with Attack). They pick fights now and then, and each war fizzles out by itself after 3–6 minutes.
  Their research runs at 60%.
- You start in a random part of the globe on new maps, not always near the middle.
- Nations' outlines: green your allies, blue those you protect (protectorates, vassals, guarantees, defence pacts), red
  anyone at war with you or your allies.
- Saved games keep their old maps. A new test lab: Dumb nations and outlines.

## 1.57.1 (v113, 2026-12-11): multiplayer on any network
- When the two devices can't connect directly (mobile data, many workplace and school networks), the game now passes
  everything through free public relay services after about 10 seconds. Nothing to set up: the code or link as before.

## 1.57 (v112, 2026-12-10): ready for dozens of planets
- Planets nobody is looking at run in bigger jumps (a few moments at once, at most a second), so many busy planets
  don't slow the game; the planet on screen (and the other player's, in multiplayer) and home run every moment.
- The maps of planets you haven't looked at lately are put away and painted again when you arrive (about a tenth of a
  second; a planet you follow in the sky is painted ahead).
- A very big game is packed before it is saved, so it still fits the browser's storage; such a game saves every minute.

## 1.56 (v111, 2026-12-10): less lag
- The map draws about twice as fast zoomed out and at middle zoom (settlements and roads are kept as ready pictures while
  nothing about them changes; only the part of the land on screen is drawn), and the game's busiest moments stutter less
  (road planning, harvest counting, enemy mortars aiming, where goods gather). The game plays exactly the same.

## 1.55.1 (v110, 2026-12-10)
- The Next domain button is gone from the map's corner; tap one of your domains to switch to it.

## 1.55 (v109, 2026-12-10): simpler controls
- Tapping the map expands, explores, or (at war) offers Attack / Talk; the Command menu has Expedition, Strike, one Send
  per tap row; ☰ with Next domain and ⌂ in the map's corner; the Map button is gone.
- Building cards: 🗑, ⋯ More, On / Off switches, a clear "Buy 1 …" button with the price of one; no Trade on settlements.
- Diplomacy in three tabs with reasons, chances and agreed treaties (✕ ends one); a Make peace window (you can pay too).
- Trade: Buy / Sell with a slider; repeat when you run low; Sell what won't fit; standing deals with switches and a
  permission switch; embargoes pause deals; each trade warms relations.
- Build menu: one-line research, short funny descriptions with ⓘ, no upgrades in the list. Top bar: icons only.

## 1.54.3 (v108, 2026-12-10): porters before Radio; research picks itself again
- Until Radio, porters find their own work (the nearest job each) and wait at their settlement when idle; with Radio the
  dispatcher hands out the jobs and idle porters move to where the work is (a notice says so).
- Research picks itself again, as before 1.42; the tech tree's 🤖 Auto / ✋ I choose switch lets you choose instead.

## 1.54.2 (v107, 2026-12-09): new version numbers
- Versions are named big.normal.small (now 1.54.2); every old update renumbered. Small tweaks show in the update log
  but bring no pop-up. (Older entries below keep their old build numbers; the update log lists both.)

## v106 (2026-12-09): a friendlier update log
- The update log reads like friendly news now: short, fun lines instead of technical details.

## v105 (2026-12-09): the update log
- **📜 Update log** in the Command menu (beside the tutorial's 📖): every update since version 1, with its date and one
  sentence, newest first. After an update, a one-time notice shows what's new (and the numbers of any others you missed).

## v104 (2026-12-09): haulers dispatched, full stores, storage buildings, selling excess
- **A dispatcher for each territory:** every job goes to the nearest free hauler, most important first; pickups are matched
  by load against distance across the whole territory; idle haulers move on to settlements with work and none waiting.
  Tested side by side on four saved games: building sites wait about 45% less, collectors sit full about 40% less, less
  driving empty, and the game runs as fast or faster (twice as fast with 1,788 haulers).
- **Full stores stop the work:** collectors fill their own yard, then stop (no power, no haulers sent). Gold too.
- **Storage buildings** (a new Storage kind in the Build menu): lumber yard, stone yard, warehouse (iron, cobalt,
  silicon), chip store, battery store, oil tanks, rocket fuel tanks, water tower, vault, uranium store, with the granary;
  each enlarges twice (large, great) as you research.
- **Sell excess:** tap a resource in the top bar; with the switch on, what your stores can't hold is carried to the nation
  that pays best and the gold comes back; from other worlds by rocket only when it's worth the flight.

## v103 (2026-12-08): 57 drawings redrawn (the graphics review)
- After a review of every drawing in the game (by an AI committee, judged blind), the owner picked **57 new drawings**:
  derrick, trading post (not shown in the game), airport, fort, coal burner, mine rig, mining camp, missile silo, air defence, data centre, computer, radio telescope, radio array, great telescope, water recycler, granary, observatory, terraformer, bridge; the space-gear handcart, carriage, caravan, truck and electric truck; propeller plane, expedition boat, handcart, pack horse, carriage, caravan, rowboat, diesel freighter, self-driving hauler, wide-body freighter, jet, shuttle; soldier, the iron, steel and modern helmets; trees A, B, C (oak, grove, conifer); farm, irrigated farm, the wheat field on the map; the resource icons for wheat, wood, stone, iron, gold, oil, machine parts, silicon, hydrogen fuel, battery and uranium.
- On airless worlds the carriage and caravan are now pulled by **robot pack mules** and carry sealed pods; the space
  handcart's puller wears a full suit; the space trucks are sealed rovers (one with a solar roof). The space porter and the
  space pack horse keep their glass helmets.
- Nothing else changed: the game plays exactly the same.

## v102 (2026-12-08): volcanoes in the land (new worlds)
- On new worlds volcanoes are part of the land, of four kinds, where real ones stand: **tall snow-capped cones** and
  **calderas with a crater lake** on the mountain ranges along the fault lines near the coast, **cinder cones** in fields
  of ash round them, **lava shields** on islands. Their old lava channels show where lava will run, and an eruption's lava
  does run down them; stone, iron or gold lies round their foot.
- Worlds you are already playing keep their land, but a strong earthquake may now and then raise a new volcano.

## v101 (2026-12-07): volcanoes no longer cover the map
- The big brown volcano discs from v97, which grew with the zoom and hid land and buildings, are gone: a volcano is now a
  small crater mark on its summit, glowing when it stirs. Eruption smoke and wildfire smoke no longer swell when zoomed in.

## v100 (2026-12-07): a shorter top bar on phones
- The territory name and the season badge moved into the gold and power row: the bar is about 30 pixels shorter, with
  every number still there and no text made smaller. Tablets and desktop are unchanged.

## v99 (2026-12-07): the Build menu by kind
- Under the research box: **All**, then a small icon for each kind of building (Housing, Food, Resources, Transport,
  Military, Energy, Computing, Space, Crafting). Tap one to see only that kind; the menu opens on All every time.

## v98 (2026-12-07): Aries needs water until it is 85% terraformed
- Aries counts as dry (water drunk, shown and carried) until it is 85% terraformed, no longer 40%. Its weather still
  turns Earth-like at 40%.

## v97 (2026-12-07): water, rocket fuel, quieter notices, disasters redrawn
- **Water** on worlds without liquid water (the Moon, Aries until 85% terraformed, space stations): people and haulers with
  drivers drink it; a WATER box in the top bar (-- -- at home); **Ice melters** (Ice Harvesting) and **Water recyclers**
  (Closed-loop Water Recycling); rockets from home carry it (haulers fill them at the nearest water); out of water, people
  leave or die. Colonies already there were given 25 minutes of water, and older games with colonies get both technologies.
- **Rocket fuel** is now a resource (beside chips): ice drills make it, haulers carry it. **Each launch pad has its own fuel
  store** (rocket fuel or oil), and a rocket fuels only from it.
- **Notices fade by importance:** weather after 4 s, warnings after 10 s, news after 8 s; "Show me" notices no longer wait
  like offers.
- **Disasters redrawn:** volcano cones, eruptions, glowing lava, flames and smoke, flood water with foam, fireball meteors,
  twisting tornadoes, cracked drought. **Great earthquakes break the ground** in a jagged line: a new ridge or a rift, and
  sometimes a vein of ore.

## Tech tree page made compact (2026-12-07; the game itself unchanged)
- **techs.html is much smaller:** smaller circles, and crowded eras put 2 or 3 technologies side by side, so the human
  tree is less than half the size it was (no more long columns in Space and Living on other worlds).
- **A toolbar over the tree:** 🔎 find a technology (it scrolls to it and flashes it), Jump to a branch, buttons to dim
  In game / Designed / Ideas, and − / + / Fit zoom (Fit shows the whole tree on one screen).

## v96 (2026-12-07): the test lab
- **A new link, lab.html:** 17 labs, each a small ready-made world where one part of the game works on its own and the
  rest is crossed out, with a short note on what to try, restart, ×4 speed, ⚡ triggers and a 🐞 bug report that opens on
  the game's GitHub page (and is copied for a chat). Labs never save and never touch your game.
- Fixed a small wording slip: "a earthquake is coming" now reads "an earthquake is coming".

## v95 (2026-12-06): walls stay when you reopen the game
- **Fixed:** every wall disappeared each time the game was reopened. Since v82 (2026-12-03) the walls were simply not
  written into the save (a note had been left in the middle of the line that saves them, silencing it). Walls built from
  now on are kept. Walls lost before this fix can't be brought back: rebuild them (with Hadrian's Gambit on, the C.A.I.S.
  walls its line forts together again over time, paying the stone again).

## v94 (2026-12-06): exploring and the haze
- **New maps start in the haze:** clear round your land, blurring further out, then haze. **Command → Explore** sends a
  party of explorers (used up, much cheaper than expanding; more over mountains and water, and across water only from a
  port) to clear a band. Explored land stays clear. The Explore button shows a small progress bar, and leaves the menu
  with a congratulations notice once a world is charted.
- **You meet nations by exploring** ("You have discovered …"); only then can you trade, talk or fight. A nation that
  finds you first can send couriers, which you can only answer.
- **Telescopes** show other worlds' territories as grey patches (the Moon from a Telescope, Aries from a Radio telescope)
  and thin those worlds' haze; owners and resources stay hidden.
- **Your existing games:** every world you already had land on is fully explored and every nation there is known.

## v93 (2026-12-06): surrendering yourself, tributaries and vassal states
- **Offer your surrender**, not only demand theirs: a nation's panel at war (and "All nations") has both. One tidy
  window for both: goods and gold, people, soldiers, transport units; land (a strip along the border, border towns,
  whole territories); and how the loser submits: **tribute** (15 minutes), **tributary** (for good) or **vassal state**
  (the new name for a protectorate kept after a surrender).
- A nation answers yes, no, or with the terms it would take; accept those, or change them and send them back.
- **Total surrender:** the winner decides (annex, or any terms). Yours may be only the home world (total planetary
  surrender), and you can **conceal** a territory they don't know about: they think you fell, and are angry if they find
  you soon, impressed if much later. Give up everything and the banner says your realm has fallen: you have lost.
- **Tribute** shows on the panel either way: stop paying (it may mean war) or let them off; a nation that stops paying
  you asks whether you want war. **A vassal state** can ask to become its overlord's protectorate once very well liked.
- All of it works between the two players in Rivals (except concealing: the other player's map shows your land).

## v92 (2026-12-06): protectorates between players
- In Rivals the two players can make protectorates with each other: offer or ask, agree or decline, the tax arrives
  each minute, the protectorate can call for aid (wait, send aid, refuse) and can break free.

## v91 (2026-12-06): naming settlements taken out
- The owner didn't like it: settlements can no longer be named, and names given in v89–v90 are dropped.

## v90 (2026-12-06): towns of every age, protectorates and new diplomacy
- **Each age makes your towns roomier** (15% more people per age, on top of the land rule) and changes their look: six
  styles from thatched huts to space-age spires, each at every size, with colour changes between neighbouring ages.
- **New diplomacy:** defence pacts, guarantees of independence, embargoes, technology exchange, gifts, denouncing (it
  hurts more when you are well liked), and peace with reparations.
- **Demands both ways:** pull back from the border, hand over a town, break an alliance, stop trading with someone,
  join a war, share a technology, open borders.
- **Protectorates:** offer your protection or ask for one when friendly and much stronger (or weaker); keep a beaten
  nation as a protectorate in its surrender; taxes of 10–90%, limits, rebellions when the rule is harsh, calls for aid
  (wait, send aid, refuse); a nation beating you may make you its protectorate, and you can break free.

## v89 (2026-12-06): no more freezes, calmer notices, the early ages livelier
- **Freezes:** the phone gets breathing room. When nobody is touching the screen and the phone is struggling, the map is
  drawn every second or third frame while the game keeps running; small things vanish as you zoom out, porters first,
  then trains, boats and planes; a battle's shells share one recount of your realm; the snow line is no longer worked out
  again every frame; other worlds' climate pictures are let go; the game saves every 20 seconds. Measured on your game: on
  a simulated slow phone the screen updates twice as often; a big war runs about 17% faster.
- **Notices:** news shows 8 seconds while on screen, then fades over 4 seconds; answers and reminders fade after 15
  seconds; offers still wait 30 seconds.
- **Small red ! marks** for goods about to run out, short power, people with no room, and the university.
- **Name your settlements** from their card (shown on the map too).
- **A suggested pick** (★) in the tech tree for your first choices; **learning by doing** (building, trading, fighting
  speeds up the matching technologies, up to 20% each).
- **Raider camps** in the early ages (attack them, pay them off, or keep garrisons near your farms), and new events:
  a travelling merchant, ancient ruins, a royal wedding.
- **Ten computer nations** on new maps (was seven).
- The brainstorm page has a realm chronicle, a recent-news list and royal goals written up.

## v88 (2026-12-03): you choose your research
- **A tech tree in the game.** Tap the research box at the top of the Build menu: the tree opens, left to right through
  the ages, every technology a circle with its picture and name. Tap one for its card (a new picture, what it does, what
  it needs, how long it would take) and **Research this**, or **Line it up** (up to 3 waiting). No swapping once a
  technology has started.
- **Nothing is researched until you choose**: when one is discovered, a notice says *Choose your next research*, and the
  Build button glows gold until you do. A new game asks for your first choice. The computer nations still choose their own.
- When the university closes, research past the middle ages now pauses and keeps its progress (it used to drop it).
- The tech tree design page looks like the game's tree now, still with every brainstormed and designed technology.
- Behind the scenes the game's code is now grouped by subject (checked to play exactly the same).

## v87 (2026-12-03): the notes and the code reorganised
Nothing changes in play: the game was checked to play exactly the same, step for step, on three saved games. Behind the
scenes the game's code is now in 30 parts by subject instead of one very long file, and the notes for whoever works on
the game are a short starting file plus topic files, with one command that checks everything before an update goes out.
Phones still running the old version pick up the new one by themselves, as before.

## Peace holds (2026-12-03)
- After peace is made, a nation keeps it for **5 minutes** before it may declare war on you again (it used to be able to
  declare war again within seconds). Your troops no longer march to take back a fortress a nation captured while you're
  at peace with it (that broke the peace by itself).

## Round 30 (first part): bridge ends, calling boats, couriers
- **Bridges:** each end has its own **Connect the north/south/east/west end** button: a road from that end to the nearest road or settlement on its side, paid by that side's territory. The first end connected also lays the road over the deck.
- **Request boat / train / plane** on a port's, station's or airport's card: one idle vessel moves over from another of your routes that can spare one (each route keeps at least one), and is on its way for as long as the trip takes. Trains only come along rail lines that are connected to this one.
- **Diplomacy couriers** (see Couriers below): you can see your message travelling, the answer comes when the courier is back, and computers make it instant.

## Round 29: reusable rockets, freight pads, settling with a big rocket
*(Freight pads and the pause menu were replaced on 2026-12-02 by launch missions, above; the big settler ship is now in Colony ship….)*
- **Reusable rockets work like boats between ports.** Once a world has a launch pad or landing pad of yours, they fly back and forth by themselves. They carry whatever your territories asked for first, then fill the rest of the hold with what the destination is short of, and only take off full (as full as home can spare). If a world has just one pad, they land there and the goods are passed on to your other territories on that world.
- **Pausing a pad** that has a reusable rocket on it puts its load back in stock and shows a short menu:
  - **Let a one-way rocket use the pad**: the reusable rocket waits beside the pad and goes back on once the one-way rocket has flown.
  - **Settle on the Moon / Aries with this rocket…**: choose the goods (Fill with wheat, Fill with building materials, Fill with everything, or Custom), tap the landing spot, and confirm "This will consume this rocket". It carries 40 settlers, a full hold, and half of what the rocket cost. It won't come back. Landing in one of your own territories adds everything to it.
- **Make it a freight pad**: the old "reusable rockets only" button. A freight pad turns teal and only ships goods with reusable rockets.
- A colony ship landing in a territory you already have no longer builds a free greenhouse farm (only brand-new colonies get one).
- The tutorial's advanced part has a new step on reusable rockets.

## Fixes (after round 28)
- **Only one copy of your game saves.** If the game is open in two tabs (or an old tab is still around), the one opened last keeps saving and the older one stops, with a message and a **Reload** button. Before, an old tab could save its older game over your newer one, so a whole session of progress could seem to vanish.
- Roads out to single buildings keep their extra lanes after a reload (they used to drop back to one lane), and a road rebuilt after a war comes back as wide as it was.

## Round 28: roads where you want them, trains for imports, hungry haulers
- **Connect to road** now asks how: **Nearest road** (as before) or **Select location**. With Select location a circle shows the 30 tiles around the building. Tap any of your roads, buildings or settlements inside it (near is good enough: the closest one to your finger is picked). A dashed line shows where the road will run, with its price in stone, and you **Confirm** or **Cancel** in the banner at the top. A building can have one of each. A choice that can't be done is greyed out, with the reason.
- **Goods between your territories take the train (or boat) when that's better.** For every import and every automatic delivery the game compares walking all the way with a hauler carrying the goods to the station, the train taking them across, and the other territory's haulers taking them on from there. It counts how soon the goods arrive, how long the haulers are kept busy (a hauler freed early goes and fetches more), and the fuel used. Fuel counts for little while a territory has plenty and for a lot when it's nearly out. Planes are only used when they're clearly better. If the far territory has no haulers of its own, one rides along and stays. Goods left waiting at a station whose train can't run (no fuel at either end) go on by road after 20 seconds.
- **Haulers eat more when they move.** A porter carrying a load eats about three times what it eats standing still; horses and caravans more still; truck drivers only a little more. Self-driving haulers eat nothing.

## Round 27: a big game runs lighter
Zoomed out over a big realm the map took about a tenth of a second to draw, mostly because of the planes' shadows. Each
shadow was being recoloured from scratch on every frame. Shadows are now made once and reused, and they look the same.
Zoomed out, the map now draws two to three times faster. Haulers and troops also work out their routes faster, and the
game no longer throws away routes it has already worked out every time the road network is tidied. One real bug was
fixed too: a colony on the Moon or Aries could make your walls at home stop blocking haulers for a while.

## Round 26: walls, peace, answers, rockets and a tidier C.A.I.S.
- **Troops behind a wall** (with "Forts defend by themselves"): when enemies invade land on the far side of one of your walls, the wall's troops weigh themselves against them. Clearly stronger, they go out if there are 15 or more tiles beyond the wall there; about as strong, only if there are 30 or more; weaker, they stay on the wall and in its forts. Anything you've built out there (a road counts) makes them go out, unless they're weaker. Held at the wall, they let the enemy come up to it and don't go back for that land. Forts without a wall work as before.
- **Walls stop haulers.** Porters, carts and trucks (and the nations' trade porters) can't cross a wall: they go through its fortresses, or through a gap left where a road ran before the wall was built. Right beside a wall they move almost as fast as on a road (70%). A new road can't be laid through a wall, only through one of its fortresses. Troops still cross walls as before.
- **Peace means peace.** When a war ends (peace or surrender), every attack on that nation is called off and the troops head home. Missiles and shells already in the air still land, but don't start the war again. Land handed over in a surrender or a deal no longer restarts the war either.
- **Clear answers.** When a nation answers you (a trade, a gift, a request for goods, a treaty, an alliance, peace), the answer stays on screen until you tap it, with their reason and what happens now (for example "the goods are on their way" or "their opinion of you: +6"). Each nation's panel lists its last few answers.
- **Rocket factory.** Rockets are built at a **rocket factory**, never on a launch pad. Pick the kind on its card (one-way, or reusable once researched; the other kind is greyed) and press **Make one**; it also builds each launch pad's first rocket, and the rockets a pad's job needs, by itself. Finished rockets wait at the factory until a hauler carries one to an empty pad (a reusable one is towed). It uses 8 MW and works slower short of power. *(The OCCUPIED banner and the rest of this pad text were replaced on 2026-12-02 by launch missions, above.)* A one-way rocket costs 100 iron, 5% less with an M.C.C.S., 10% with a Q.C.A. and 15% with a C.A.I.S. in that territory. Every button on a launch pad's card says in small print what it does. A pad supplying a station or building the Dyson swarm or Alcubierre drive is **Occupied**: its other buttons are greyed, and each load goes up on a rocket from the factory. Once you have reusable rockets, those loads fly with them from any pad, and the rockets come back to be used again. A megaproject can be **paused** (it stays half built, and a half-built swarm keeps its power) or **cancelled** (it self-destructs in a blast: nothing comes back). A finished one can be dismantled: with reusable rockets you can bring it down for half its cost, or blow it up.
- **Launch pad job list and modes** *(replaced on 2026-12-02 by launch missions, above)*. A pad was either **Launch** (one-way rockets) or **Freight** (reusable rockets shipping goods): one switch at the top of its card. In launch mode every job (a space station, a colony ship, supplying a station, a megaproject's loads) joins the pad's list and goes when the pad's rocket is fuelled; supplying and megaproject loads take turns with the other jobs. Move a job up with ↑, take it off with ✕. Flying the rocket yourself skips the list. All of this works on every world (the Moon, Aries…): factories there make one-way rockets, pads have the switch and the list, colony ships can go from one world to another, and you can fly a rocket by hand from there. Space stations still go up from your home world only. **Freight between worlds:** every freight pad gets a reusable rocket built for it (when you have the resources), one rocket a pad. Rockets carry goods from any world to any other, going where a world is short of something another can spare, and wait on their pad when nothing is needed. A rocket isn't tied to a pad: when it lands it is towed to any free pad there.
- **Chip factories** have an on/off switch (it works for all of a territory's chip factories, from any of their cards), so silicon can pile up when you want it to. With a central computer you can also have them **stop at** a number of chips, and with the next upgrade **keep** a reserve of silicon. Switched off or paused, they draw no power.
- **The C.A.I.S. builds collectors sensibly:** one on each cluster nobody works yet, placed to reach as much of it as possible (a second only on a big cluster with a good part still out of reach), farms only when the territory really produces less wheat than it eats, and it takes down collectors that have nothing left to work or whose ground another already covers. The computer nations put one mine per iron cluster too.
- **The C.A.I.S.'s walls** (Hadrian's Gambit) go up as one line of forts and wall along the border facing the nations, no zigzags. A new line only goes up once your border has moved well past the old one (25 tiles where an enemy is close, otherwise 30 to 60, sooner where the land is thin). Land facing open country or the sea gets a wall only if a nation lies that way, and after the rest. Walls already built stay as they are.

## Round 25: creative mode has consequences
Switching creative mode on now asks first, sternly: the world will remember. If you go ahead, a short scene shows the
world noticing. Come back later to a world still in creative mode and the rival nations' kings rise against you: the
game gets harder (two difficulty levels up, or straight to Murder mode when only one rival is left) and every rival
nation allies against you and goes to war with you; good diplomacy can still win some of them back over time. It gets
worse the second and third time, and after the third there is no turning back: the next time you open that world,
an alien warship wipes you off the face of the earth. If you had already conquered every rival, something far
bigger notices instead. After either alien scene the old world is gone and you start a new one. The scenes can't be
skipped, each plays once per game, the game pauses while they play, and in multiplayer both players see them (an
alien scene ends the multiplayer game for both). The flag and colour editor can now also **rename** a territory: the
scenes call you by your main territory's name.

## Round 24: big games run lighter
The game now does much less work for the same result, especially in big realms and with colonies on other worlds:
haulers choose their jobs far faster, the land is only recounted when it has actually changed, switching between
worlds no longer throws away what the game had worked out, and the map skips drawing things that are off screen.
While you aren't moving the camera, the road, rail and air route lines are kept as a ready picture instead of being
drawn again every frame. Everything plays exactly as before. One small visible change: labels for things off screen
no longer pile up along the edges of the screen.

## Round 23: the "frozen" game
A friend's game froze a few minutes after he bought a lot of porters. With his game in hand the cause was found: the
way porters work out a path round a coast could go round in circles and give up on places it could actually reach, so
with hundreds of porters looking for work at once the game stopped for over a minute at a time. That's fixed, and big
fleets can no longer hold up the game: his game now runs smoothly where it used to stop.

## Round 21: older iPhones and very big realms
- **Older iPhones** (before iOS 16) could only draw the map up to the first label: zoomed out, just the stars. That's
  fixed, and the game now runs on iPhones from iOS 13.4 up.
- **Very big realms** no longer make the screen freeze: the game slows down instead (and says so once), so the screen
  keeps answering your fingers. It's also faster overall in big games.
- **Always the newest version:** if your phone kept an older copy of the game, it notices the new one when it starts and
  reloads once by itself.
- If something keeps going wrong, a note stays on screen with what it was: send a screenshot of it to whoever gave you
  the game.

## Round 20: the big debug
A bug-hunting round, no new features. Among other things: **Home** and **Map** always bring your land back (and close
the Command panel on a phone), even from deep space or while flying a rocket; a touch the phone forgot to report no
longer makes the map ignore you; the page itself can no longer be pinch-zoomed by accident on an iPhone; looking at the
Moon or Aries before settling there no longer wrecks your save; silicon refineries and cobalt mines now actually
produce; offers from nations stay on screen until you answer; a building's card never grows taller than the screen;
picking a colony's landing site has a **Cancel** button; and in co-op the second player's expeditions, colony ships,
defence settings, warhead choice and C.A.I.S. settings now reach the host's game.
