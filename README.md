# Ad Infinitum (the Game Trial project)

Current version: **2.0.4** (build v166)

**Design gallery · 2026-12-23.** [Void Leviathan and Remoras](https://aycooper1-png.github.io/Game-Trial/aliens.html#lev) now show how a galaxy-skinned predator hides among the stars. The encounter is in the game since 2.0. That gallery change shipped with v156.

**The game's name is Ad Infinitum** (the owner, 2026-12-17); the project, its repository and these notes keep the name
Game Trial.

A remake of the [Map Factory prototype](https://yclen.github.io/map-factory/prototype) by yclen: a territory and economy game on a seeded disk world floating in space. Grow your domains, feed your people, research your way from the Wheel to reusable rockets, settle the Moon and Aries, and deal with AI nations that trade, ally, scheme and fight like people.

**▶ Play:** https://aycooper1-png.github.io/Game-Trial/

**🤖 An AI picking this up?** Go to [the handoff](#handoff-start-here-if-you-are-picking-this-project-up-with-no-memory-of-it): where things stand, how the owner works, what could come next.

**Working on the game (people or AI):** start with [CLAUDE.md](CLAUDE.md) (also at https://aycooper1-png.github.io/Game-Trial/CLAUDE.md). It says how to handle a request, which notes to read, how the code is organised, how to test and publish, and the design decisions already made. The rules live there only, so they never disagree.

The game works on phones as well as on desktops. It autosaves in your browser every 20 seconds (and whenever you leave the page; a very big game, with dozens of busy planets, is packed and saved every minute). Add `?seed=123` to the address to play a specific map.

**Contents.** For players: [Controls](#controls) · [What's in the game](#whats-new-compared-with-the-original-prototype) ·
[Game modes](#game-modes) · [Multiplayer](#multiplayer) · [Sending your game](#sending-your-game-to-someone) ·
[Haulers on request](#haulers-on-request-and-other-helpers) · [Taking things down](#taking-things-down-roads-bridges-round-18) ·
[Launch pads](#launch-pads-missions-and-one-shared-queue-2026-12-02) · [Winning](#winning-and-getting-back-to-your-map) ·
[Climate](#climate-seasons-weather-disasters-and-events) · [Alien encounters](#alien-encounters-the-velshari-and-the-kraal-swarm) ·
[The galaxy](#the-galaxy) · [Tutorial](#tutorial) · [Sound](#sound) · [Creative mode](#creative-mode) ·
[Flag](#your-domains-flag) · [The art](#the-art). The plans: [Design pages](#design-pages-all-the-plans-in-one-place).
History: [what changed, round by round](docs/changelog.md).

## Handoff: start here if you are picking this project up with no memory of it

The rules for working on the game (how to handle a request, what to read, testing, publishing) are in
[CLAUDE.md](CLAUDE.md); the rest of the notes are in [docs/](docs/). This section only keeps the links and where things
stand. The links were checked against the code on 2026-12-22, the handoff was rewritten on 2026-12-29.

**Every link**

| What | Link |
|---|---|
| The live game (what the owner plays) | https://aycooper1-png.github.io/Game-Trial/ |
| Source code (all changes go here, branch `main`; pushing republishes the game in a minute or two) | https://github.com/aycooper1-png/Game-Trial |
| **Notes for whoever works on the game: start here** | https://aycooper1-png.github.io/Game-Trial/CLAUDE.md (in the repo: `CLAUDE.md`; `AGENTS.md` points to it). The rest of the notes are in [`docs/`](docs/) |
| This file (the player guide, with this short handoff) | https://github.com/aycooper1-png/Game-Trial/blob/main/README.md |
| Testing (the one-command check `node tests/check.mjs`, and every test) | [docs/testing.md](docs/testing.md) |
| Questions waiting for the owner | [docs/open-questions.md](docs/open-questions.md) |
| The 5-minute iPhone check (for the owner, after an update) | [docs/iphone-checklist.md](docs/iphone-checklist.md) |
| What changed, round by round (player-facing) | [docs/changelog.md](docs/changelog.md) |
| Send my game (packs a saved game into a link or file; opens one someone sent) | https://aycooper1-png.github.io/Game-Trial/save.html |
| Tech tree (green in the game, yellow designed, red brainstormed; alien trees) | https://aycooper1-png.github.io/Game-Trial/techs.html · plain text: https://aycooper1-png.github.io/Game-Trial/techs/README.md · https://aycooper1-png.github.io/Game-Trial/techs/techs-all.txt · PDF: https://aycooper1-png.github.io/Game-Trial/techs/techs-all.pdf |
| Alien designs (14 races; approved; the Vel'Shari and the Kraal are in the game as encounters, the rest parked) | https://aycooper1-png.github.io/Game-Trial/aliens.html · plain copy: https://aycooper1-png.github.io/Game-Trial/aliens/ · https://aycooper1-png.github.io/Game-Trial/aliens/README.md · https://aycooper1-png.github.io/Game-Trial/aliens/aliens-all.txt · PDF: https://aycooper1-png.github.io/Game-Trial/aliens/aliens-all.pdf |
| Brainstorm of later content (nothing decided) | https://aycooper1-png.github.io/Game-Trial/future.html |
| Climate, seasons, weather, disasters, events (design + science; built since v79) | https://aycooper1-png.github.io/Game-Trial/weather.html |
| Galaxy preview (rules in its About panel; the galaxy itself is in the game since v66) | https://aycooper1-png.github.io/Game-Trial/galaxy.html |
| The Map Conquest comparison doc (yclen's Map Conquest, https://yclen.github.io/map-conquest/, weighed feature by feature, with the owner's **Decision** under each; also an outside reviewer's recommendations) | https://claude.ai/artifact/HeNs7y7ZEQDLrPrcb5TGa7 (recorded in `docs/decisions.md`, "The Map Conquest decisions" and "…: the answers") |
| The original prototype this remakes (yclen's Map Factory) | https://yclen.github.io/map-factory/prototype · galaxy demo: https://yclen.github.io/map-factory/galaxy-demo/ |
| The owner's and a friend's saved games, for tests | `tests/fixtures/`: `friend-yossi-dec13.txt` (2026-12-13, a friend's 2.3-hour game, many nations broken up), `owner-coop-dec13.txt` (2026-12-13, 2.5 h of co-op, Murder, four Moon territories; the owner was the friend, on a phone), `owner-dec06.txt` (2026-12-06, 2 h 50 min, three worlds, the freeze report), `owner-dec03.txt` (2026-12-03), `owner-lag.txt` (2026-11-29, colonies on the Moon and Aries), `friend-freeze.txt`, `friend-rockets.txt` (4,000 haulers) |

**Current handoff (2026-12-29): everything you need to continue**

*If the owner gave you only this link: read this section, then [CLAUDE.md](CLAUDE.md) in full and
[docs/open-questions.md](docs/open-questions.md). You then know the project. The section after this one says what the last
updates did.*

1. **State.** Version 2.0.4 (build v166, 25 December) is live and finished: nothing is half-built and no branch or pull
   request waits (the branches `gpt-films` and `codex/1.79-…` are finished work). No code has changed since then. The owner has been busy with his other game, Pirate World (its own
   repository, `aycooper1-png/Pirate-World`; Ad Infinitum only has an invitation to it inside a working university).
2. **The owner.** Yaakov. Not a programmer; plays and writes on a phone (iPhone layout first, both ways round). He wants short
   replies in plain words, item by item in his own numbering, an honest list of what wasn't tested, and your own choices
   named as yours. He watches his usage: read and test what the request needs, and prefer a fresh chat for each round.
3. **How a request goes.** Read what it touches → ask only the questions that change the result, and wait for the
   answers → build in stages → pack with `node tools/pack.mjs` (players download the packed copies in `play/`) →
   `node tests/check.mjs` → push to `main` (that *is* publishing; the site updates in a minute or two; for something as
   big as 2.0 he gave the go-ahead himself first) → report, with the game's link at the end only if the game changed. The full
   rules are in CLAUDE.md, section 0.
4. **How to run it.** Clone the repository, `python3 -m http.server` in its folder, open `index.html`. Plain JavaScript in `js/` and
   `game.js`; no build step, no server. Tests need Node and a Chromium: [docs/testing.md](docs/testing.md).
5. **What could come next** (nothing is asked for right now; let the owner pick):
   - his notes on 2.0, above all the new look of the visitors, which he hasn't judged yet;
   - **city zones and walls (F4)**: he wants a design and balance tests shown to him before any building;
   - **Co-op teams**, 2 against 2 or 2 against 1, picked by the host;
   - more alien encounters, Stoneborn first, at most three in a game;
   - what 2.0 left out: nations firing nuclear missiles at each other, Seasteading, sound for the films
     ([docs/open-items.md](docs/open-items.md), last section);
   - Grok's review R01, points P5 to P7 (`docs/open-items.md`, `grok-bot/STATUS.md`).
6. **Waiting for his answer:** the questions in [docs/open-questions.md](docs/open-questions.md): the technology page's nine (three
   are answered), the Gravity Vault, fungal medicine, and which encounter comes first.
7. **Never tested:** a real iPhone, and two real devices playing together. Say so in every report.
   [docs/iphone-checklist.md](docs/iphone-checklist.md) is his five-minute check.
8. **To go back:** commit `db1ba6c` is the last version before 2.0 (1.87.2).

**Where things stand (2026-12-25, 2.0.4 / build v166)**

- **2.0.4** "Dock and fleet" window at stations, seismographs that run out (5 to 20 veins), one notice less when a visitor comes.
- **2.0.3** Everything in 2.0 read again and tried roughly: small bugs fixed, buttons and bars made alike.
- **2.0.2** The owner's first notes on 2.0: rockets are seen lifting off, flying and landing on every world (js/72); the visitors are redrawn in the game's own style, land on open ground, and their films always play; protectorates and vassal states of one ruler hardly fight each other.
- **2.0.1** A launch pad or rocket factory short of something gets help from your other worlds (js/71); rockets no longer leave without the goods still on the trucks; idle rockets on other worlds are towed to waiting pads.
- **2.0** The big update: warships, submarines, carriers, supply lines, comets, the opened galaxy with harsh worlds, war in orbit, twelve alien visitors with their gifts,
  the Matrioshka Brain, nuclear weapons for the nations (js/60 to js/70; decisions: the "2.0" sections). Left out for now: `docs/open-items.md`.
- **1.85** Porters can upgrade stranded trains. The affected line closes for 15 game seconds during work.
- **1.84** The Vel'Shari and the Kraal come far more easily (owner): the traders after 12 trades and some friends, the swarm after 5 nuclear weapons.
- **Aliens refined (2026-12-23, design pages only):** every technology and ability, new ones to win, and a draft encounter for each people, now in the
  owner's order of likelihood with odds, three a game at most: `aliens.html`, `techs.html`; decisions: "The aliens refined…", "Who comes first…". Next: build
  them one by one (Stoneborn is next on the list).
- **1.83** Smooth borders (scraps, spikes and holes tidied, fronts that fill their notches first), a 10-minute truce after every
  peace, real wars of at least 3 minutes, no news of grey nations' wars, no rival bloc before 2 hours, about half the
  council's peace votes pass; science and diplomacy are goals you choose, conquest is the complete victory.
- **1.82** Kings with sons and memories, the World Council, victories by science and diplomacy (the rivals can win too), a grand
  conquest window, joint studies, a winner for each multiplayer round, three goals per age, the realm's chronicle. The review of
  2026-12-22 is done.
- **1.81** Smoother big games (the nations' reviews, border scans, pocket checks and long hauler searches are spread over many
  steps), the top bar once a second, labels and notices that fit a phone, research from the third camp, a university goal,
  a check that what players download is up to date.
- **1.80** adds a red invitation inside a working university. It opens Pirate World in a separate tab.
- **1.79 to 1.79.3** eight-player Rivals, separate AI strength and aggression, flight practice, faster pickup calls (`docs/1.79.md`).

- **1.78** A colony recycler automatically connects to every nearby nuclear plant in the same territory within 15 tiles. The free pipes turn at right angles and recover 99.9% of cooling water. Even on Earth, a fueled reactor without water can still generate 4.5 MW and help power water equipment. It returns to 45 MW as water arrives.
- **1.77.1** redraws the alien close-ups to match the species guide and improves lighting in the space and royal scenes.

- **1.77** adds Battle Lock and lets surrounded farms, mines and roads change hands.

- **1.76** adds title music and starts the theme with the opening scene of each new world.

- **1.75** adds the live world list, named public and private Rivals worlds, four seats and automatic host handoff.

- **1.74** opens the Vel'Shari Contract Vault. [Try the alien lab](https://aycooper1-png.github.io/Game-Trial/?lab=aliens) and use ⚡ to summon the trader, then open the vault.

- **The Yossi update 2.0** adds fishing and Food, building levels, Find buildings, pause and era-specific walkers. Hard and Murder use lessons from another player game. See the controls below.
- **1.72.1:** reactors inland again, cooled by water porters fetch from the sea or bring from ice melters (owner).
- **1.72:** the owner's answers: the name Ad Infinitum, the first goals (`js/47-objectives.js`), the step-by-step reveal,
  "Are you an idiot?" (the simplified view), direct sailings, crater land nobody's and dear, troop bars and town rings,
  lively towns up close, the CONTROLS panel for the first minutes. Still planned are Co-op teams of two, then the design and balance tests for city zones and smoother fronts.
- **1.71:** the first part of the owner's decisions in the Map Conquest doc: the title screen and its menu, the opening on
  every new world (skippable by a double tap), the tutorial only in ☰, first-time tips, the 📰 event log, new sound effects,
  nuclear craters, reactors on the coast (replaced in 1.72.1), the first colony ship's scene with Shower, the Build menu's
  remembered section, ☰ and ⌂ on the left, a lighter top bar zoomed out. Its questions were all answered on 2026-12-17
  (built in 1.72, except multiplayer teams and F4 / F5, above).
- **1.70.1:** the game's own music mixed in as pieces of their own, about one in five (owner approved).
- **1.70:** the owner's 19 songs by mood and moment (`MUS_SONGS`); the made-up music is backup in their style; mixing it in as songs waits on the owner.
- **1.69.1:** the music is truly generated now (every piece a new key, chords, melody, beat, instruments); owner found 1.69 repeating.
- **1.69:** music (placeholder, made by the game, `js/46-music.js`; the owner's songs in `music/`); the sound effects switched off (owner).
- **1.68:** the hydrogen bomb (Thermonuclear Weapons; 10× a nuke; silos, bombers, interplanetary missiles; counts as 3 nukes for play style); the nations using nuclear weapons waits on the owner's answers (`docs/open-questions.md`).
- **1.67:** rocket fixes from the owner's 12 answers (landing on any open pad, orbit waiting, storage and refits at the factory, best model, bigger settler ship, hand-flown colonies with a rocket tower, stations round any planet, 75 s); `r47pads` was already failing before (3 checks), left as it was.
- **1.66.1:** Grok's first review (R01): speed work and one route bug done; P5–P7 open (see `docs/open-items.md`). Grok's reviews live in `grok-bot/`.
- **1.66:** the nations learned from the seven saved games (owner): Normal a little, Hard and Murder fully; never played against a real player yet.
- **Aliens, round 6 (design page only):** a units picture for each of the 14 races: a standard alien, soldiers, and a porter where needed (owner).
- **1.65.3:** the Kraal Swarm needs 666 haulers instead of 2,000 (owner).
- **1.65.2:** on Peaceful only you can start a war, and then it is a real one (owner).
- **1.65.1:** on Peaceful the strike and deserters (your own mismanagement) still come (owner).
- **1.65:** the realm's events (owner picked them from a list): `js/45-realm.js`; the king and the parked events are on the brainstorm page.
- **1.64.2:** a train out of fuel shows a red ! that explains when tapped (owner). Asked the owner which realm events (a king for the player, golden ages, triumphs, unrest…) to build: ideas in the conversation of 2026-12-14, recorded in `docs/open-questions.md`.
- **1.64.1:** a friend's notes (Yossi): Moon farms, nations leaving wars you press, troops going home early, pockets shut in together, far colonies of remnants. Named THE YOSSI UPDATE (owner); the pocket rule stays as it was (owner: "keep my rule").
- **Parked:** simpler diplomacy and trade (the before-and-after ideas) went to the brainstorm page at the owner's word; nothing built.
- **1.64:** the mega farm (owner, after a preview page): with Electronics, a mechanized farm upgrades to fields in an 11 x 11 square at 4.5x per field, for a lot of wood.
- **1.63:** when a war ends, the peace hands its cut-off pockets to the side round them (owner: "B").
- **1.62.1:** from a friend's game: old pockets give up when a war starts; taps on towns pick the town. Asked the owner whether pockets should also give up at peace.
- **1.62:** vassal states follow your wars and your peace; small cut-off pockets of land change hands by themselves in a war. The owner's "shelled by an enemy I had made peace with" could not be reproduced.
- **1.61.1:** in co-op the second player's renaming of a territory reaches both players.
- **1.61:** from the owner's co-op save: territories on the same land help each other (building goods, food, water); co-op sends slim updates between full ones (the friend's phone lagged badly in a long game).
- **1.60:** the haze and discovering nations are gone (every nation known; nations still find you before dealing with you); before a telescope the zoom stays on your world.
- **Latest work:** v80 launch missions (one shared queue per world), v81 rocket factory switch and sharing between worlds,
  v82 peace holds for 5 minutes, v83 steady top bar and calmer notices, v84 the university's upkeep, v85 the handoff,
  v86 the rule that the notes are updated with every game update, v87 the notes and the code reorganised (the notes are a
  short `CLAUDE.md` plus `docs/`, and `node tests/check.mjs` checks everything in one command), **v88 players choose
  research in an in-game tech tree** (the design page took the same look), and the code regrouped into 33 parts by
  subject (`js/` + `game.js`; proved to play the same), **v89 the freezes, notices that fade, red ! marks,
  learning by doing, raider camps and early events, ten nations**, **v90 settlements styled and roomier
  in each age, new diplomacy (pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations), demands
  both ways, and protectorates**. v91 took naming settlements out again (owner), v92 added protectorates between the two
  players in Rivals, **v93 lets you offer your own surrender** (tribute, tributaries, vassal states, total surrender with
  concealed territory, between the two players too), **v94 the haze and Explore** (discover nations before dealing with
  them; telescopes show other worlds' territories grey), **v95 fixed walls vanishing on every reload** (they weren't saved
  since v82), **v96 added the test lab** (lab.html: each feature on its own; bug reports to GitHub, label `lab-bug`), **v97 water and rocket fuel** (water on dry worlds, ice melters, water recyclers, rocket fuel hauled to the pads' own stores), notices that fade by importance, and disasters that look better (great quakes reshape the land); v98: Aries needs water until it is 85% terraformed; v99: the Build menu by kind; v100: a shorter top bar on phones; v101: the v97 volcano discs that covered the map removed; v102: volcanoes in the land on new worlds; v103: 57 drawings redrawn after a graphics review by an AI committee (the owner picked them from a side-by-side page); **v104: a dispatcher hands out the haulers' jobs (nearest hauler for each job, idle ones spread out), full stores stop their collectors, ten storage buildings with two upgrades each, and Sell excess**; **v105: the update log in the game** (📜 in the Command menu) with a one-time notice after each update; v106: its lines rewritten short and friendly, like an advert (owner); 1.54.2 (v107): version names big.normal.small; 1.54.3 (v108): porters the old way until Radio, research automatic again with an I choose switch. 1.55.1 (v110): Next domain button removed. 1.56 (v111): less lag, the same game (the map draws about twice as fast zoomed out and at middle zoom; fewer long steps). 1.57 (v112): ready for dozens of planets (planets nobody watches run in jumps, their pictures put away, very big saves packed). 1.57.1 (v113): multiplayer through a relay (public message services) when devices can't connect directly; not yet confirmed on real devices. 1.58 (v114): the dumb nations (grey), outlines by standing, a random start. 1.59 (v115): the Build menu shows only what you can build (best version of each), Upgrade all for farms and collectors, diplomacy and trade tidied; the owner wants diplomacy and trade simplified further next. 1.55 (v109): the simpler controls (see "Simpler controls" below), built after a three-draft review. After it, the tech tree page was made compact (2–3
  technologies side by side, find / jump / zoom; the game unchanged).
- **Waiting on the owner:** the questions about the next big projects (the yellow technologies, the other aliens in the
  game, the orbital docking station, reaching galaxy worlds): see [docs/open-questions.md](docs/open-questions.md).
  Nothing in the brainstorm is decided.
- **Never checked on a real iPhone or between two real devices** (only in Chrome at phone size, and two tabs of one
  browser): keep saying so in reports; [docs/iphone-checklist.md](docs/iphone-checklist.md) is the owner's 5-minute
  check. The full list of open items is [docs/open-items.md](docs/open-items.md).

## Controls

### The Yossi update 2.0

- Tap **Ⅱ** beside Home to pause. Explore the map, inspect a building or give orders. The host controls both players’ clocks. Resume to apply planned orders in sequence. They can fail if a previous order used the supplies. Resume before leaving because pending orders are not saved.
- Open **☰ → Find buildings**. Search by name or category and filter by world or territory. Tap a group to jump to a highlighted building, use ◀ and ▶ for another, or tap the name to reopen the list.
- **Food** combines grain and fish. Your old grain supply carries over. Put a Fishing Hut on land beside water. Leave at least three tiles between fisheries. Each water tile within three tiles goes to the nearest fishery. A hauler brings the catch home. Sailing opens the Fishing Dock (2×), Mechanics the Commercial Fishery (4×) and Electronics the Industrial Fishery (7×). The little boats show activity and need no crews of their own.
- Zoom in on towns to see their inhabitants change with the ages. On Hard and Murder, watch your neighboring towns after a defeat. An enemy with troops to spare can press on to another weak town.

| Desktop | Phone | Action |
|---|---|---|
| Click past your border | Tap | Expand (no mode to pick, 1.55) |
| Click the haze | Tap the haze | Explore there (1.55) |
| Click a nation | Tap a nation | Diplomacy; at war, a small **Attack / Talk** choice (then taps attack while the battle lasts) |
| Right-click | Long-press, or Command → Expedition | Send an expedition (steer it, then Settle) |
| Click your building | Tap your building | Its card: roads, walls, upgrades, vehicles, rockets |
| B / E | Build button | Build menu |
| Q | Command button | Command menu |
| Click or drag, then Enter | Tap or drag, then Confirm | Place a building |
| 1 / 2 / 3 | Command menu | Expand / Attack / Expedition (keys still work; the menu has only Expedition) |
| F | Command → 🎯 Strike | Missiles (conventional, nuclear or hydrogen) or a bomber |
| Arrows/WASD, Space, X | Steering pad | Drive an expedition, or fly a rocket |
| Space · W/S · A/D · Enter | Engine · ▲▼ · ◀▶ · button | Rocket: engine · throttle · turn · make a station |
| Drag · scroll | Drag · pinch | Pan · zoom |
| Tab · M · H · Esc | Tap a domain · ⌂ · ☰ (the map's corner) | Next domain · map view (key only) · home · cancel |

## Simpler controls (1.55)
The owner asked for the controls and options to be "much more streamlined and simplified" (not the drawings); every
change was shown before and after first, in three drafts.
- **Tapping the map does the obvious thing:** free land expands, the haze explores, a nation at peace opens diplomacy,
  a nation at war offers **⚔ Attack / 💬 Talk** where you tapped. After sending troops, **Battle Lock** lets you tap the same enemy to attack again.
  Tap **×** beside the name to get Attack / Talk back. Orders already sent continue. Peace or defeat clears the lock. Holding a finger down still sends an expedition.
- **Finishing a war** (1.64.1): a beaten nation can't walk out of a war while you are attacking it (or for 3 minutes after); it may ask for peace. An attack that runs out of enemy land where it is marches on to that nation's nearest land touching yours (up to 40 tiles).
- **Cut-off pockets** (1.62): during a war, a small piece of enemy land (up to 60 tiles) cut off inside yours, with no settlement, military building or active defending troops, gives up and becomes yours by itself. Farms, other civilian buildings and roads pass with the land. Every five game seconds, the game rechecks pockets that troops were holding. Pockets left from an earlier war count again as soon as a new war with that nation starts (1.62.1). When a war ends, the peace hands its pockets over too (1.63). Your own cut-off pockets in their land fall to them the same way, and the nations do it to each other.
- **The Command menu:** Expedition, **🎯 Strike** (missiles, a nuclear missile or the bomber, chosen when you strike), one
  **Send per tap** row (the same share of your people to expand and of your troops to attack), your army, alliances.
  The army switches moved to the base's and fortress's cards. **☰** (the map's top-**left** corner since 1.71, so it never covers a window's ✕) holds New map, Mode,
  Send my game, Music, Tutorial, Update log, **📰 Event log** (1.71: wars, peace, raids, towns won and lost, with Go) and Do not touch; **⌂** (home) sits beside it. To switch domains, tap one
  of your domains (the Next domain button was removed in 1.55.1).
- **Building cards:** **🗑** in the corner (still asks first), rarer actions under **⋯**, On / Off switches (bases
  training, forts defending, the university), and a buy button that says plainly what you buy and what **one** costs
  ("＋ Buy 1 truck · costs 25 iron 5 oil"). Settlements keep their full store; Connect to road and Request truck stay.
  Trade opens from the gold in the top bar (and from diplomacy).
- **Diplomacy:** three tabs (**Talk · Deals · Pressure**), only what fits right now; what's agreed shows on top (✕ ends
  it early: they think less of you; breaking a non-aggression treaty angers everyone); **why** they feel as they do;
  how **likely** each proposal is (likely / maybe / unlikely). At war: **🕊 Make peace…** (plain peace, a ceasefire,
  they pay, **you pay** in gold, or surrender) and Demand surrender.
- **Trade:** tap a good, slide how much, **Buy** or **Sell** (to one nation, or ask everyone for prices). A buy can
  repeat **every time you run low** (a standing deal); **Sell what won't fit** per good; **🔁 Standing deals** lists them
  all with switches, **Let deals run by themselves** (off: each delivery asks you first) and whether nations may propose
  new ones. **Trade never works against your diplomacy:** an embargo, a promise not to trade, or a nation that dislikes
  you badly pauses its deals (they say why) and refuses new ones; war ends them. Each trade warms relations a little.
  Goods for goods: **Swap goods ▸**.
- **The Build menu:** research is one line (tap it for the tech tree); each building has a short, funny line with an
  **ⓘ** for the full text; upgrades are only on their building's card.
- **The top bar:** no words on the resources, only their icons (on a computer too).

## What's new compared with the original prototype

### 1. Technology research
- Every player (you and every AI nation) has a research bar that fills faster the more people they have. People on your space stations count double.
- Each discovery shows a notification. **Notices** (v89): news shows for **8 seconds while it is on screen**, then fades away over 4 seconds (tap to close it sooner); on a phone only one shows at a time, and the ones waiting behind it keep their time. Answers from nations and reminders fade after 15 seconds on screen; offers with buttons always show and wait 30 seconds for your answer. **v97, by importance:** weather fades after 4 seconds, warnings and disasters after 10, ordinary news after 8; a notice whose only button is "Show me" is news, not a question (its button still works). The same news again while it shows just updates that card, and news you just closed doesn't pop straight back. Short messages appear just above the bottom panel on a phone. **The top bar keeps one height** on phones and tablets (the season badge sits in the domain's row), so it no longer jumps as goods run short or badges change.
- **On a phone the top bar is compact** (v100): your territory's name and the season sit in the row with gold and power; tap the name to fly the map to it, or the flag to change your banner, as before.
- **Small red ! marks** (v89) show trouble without a pop-up: on a good in the top bar that will run out within about 2 minutes at the present rate (or when people go hungry), on the power box when power is short, on the people panel when your people have had no room to grow for a minute, on the Build button when Mechanics is next but you have no university, and over your university on the map when it has closed for lack of gold or wheat.
- **Learning by doing** (v89): doing something that belongs with a technology teaches your scholars. A new miner's camp helps Masonry, Metallurgy and Steam Power; a farm, Irrigation and Mechanized Farming; a new settlement, the Wheel and Equestrianism; pushing your border, Warrior Code; an expedition over the water, Sailing; a trade, Carriages and Trade Caravans; a port, Shipbuilding and Optics; the university, Mechanics and the Printing Press; a research pact, the Printing Press; a war, Gunpowder and Firearms; a fortress, Firearms; a steam plant, Railways, Petroleum and Electricity; a granary, Refrigeration; a station, Radio; an oil derrick, the Automobile. Each time: **+10%** of that technology (straight in if it's the one being researched, else a head start for later), at most **+20%** per technology. A notice says what was learned.
- **A suggested pick** (v89): for your first few choices (until 6 technologies are known), one circle of the tech tree carries a ★: one of the earliest you can research, suited to what your realm makes (Irrigation when food runs short).
- **You choose what to research** (since v88). Open the **Build** menu and tap the research box at the top: the **tech
  tree** opens, running left to right through the ages. Each technology is a circle with its picture and name; green
  ones are discovered, the gold ring is the one being researched, blue ones are lined up, bright ones you can start now,
  dim ones still need something. Tap a circle for its card: a picture, what it does, what it needs and leads to, roughly
  how long it would take, and **Research this** (or **Line it up** while something else is being researched). You can
  line up **3** after the current one, and take one out again (what needs it comes out too); once a technology has
  started it can't be swapped. Technologies from Mechanics on need a university first.
- **Research picks itself** (🤖 Auto, the switch at the top of the tech tree): the game takes the technology that uses
  what your realm makes most, from the earliest ages first. Switch to **✋ I choose** to pick yourself: then nothing is
  researched until you choose; when a technology is discovered and nothing is lined up, a notice says
  **Choose your next research** (tap it for the tree), and the Build button glows gold and says "Choose research".
  Escape or ✕ closes the tree. The computer nations choose their own research.
- 48 techs follow the general order of history: Warrior Code, the Wheel and Masonry, through Mechanics, the Printing Press, Optics, Steam Power and Railways, Petroleum, Electricity, Radio, Flight and Nuclear Fission, Electronics and Computing (with the central computer's upgrades M.C.C.S., Q.C.A. and C.A.I.S.), up to Spaceflight, Orbital Mechanics, Reusable Rockets, Bubble Habitats, Terraforming, Strategic Bombers, Interplanetary Missiles, the Casimir Effect and the Dyson Swarm. The full list, with what each one does, is on the tech tree page (green = in the game).
- **Research is slow, and the middle ages are a wall.** Every technology takes 2.5× longer. Past the middle ages (Mechanics and everything after it) you need a **University**: only one in your realm, unlocked by Irrigation. Its upkeep is a share of your gold income and of your **wheat to spare** (what's left after your people, haulers and troops have eaten) that grows with your realm's size and progress (a smaller realm pays less), and it makes research 15% faster. Your territories on its world pay it together. Short of wheat it keeps working with a smaller bonus (half the wheat paid: +7.5%); it closes only when the gold runs out or less than half the wheat comes in (one notice at most once a minute), and reopens by itself. Its card has **Close the university / Open the university**: closed, it costs nothing and research past the middle ages pauses (what's been learned so far is kept). New technologies: Mechanics, Printing Press (research +10%), Railways (trains and rail stations), Refrigeration (+50% wheat storage), Radio (proposals to nations arrive at once), Orbital Mechanics (rockets you fly reach twice as far). Your space stations wear your colours.
- Gold you mine goes straight into research.

### 2. Build and Command
- **The Build menu by kind** (v99): under the research box, **All** and then a small icon for each kind of building (Housing, Food, Resources, Transport, Military, Energy, Computing, Space, Crafting). Tap one to see only that kind. In **1.73**, use the arrows below a building to select any unlocked tier. The menu starts with the best version the active territory can afford locally. You can pick another for repeated placement. Building directly costs only that version’s price. **Upgrade all** upgrades one building per family per domain at a time. Farm automation stops at Mechanized until you turn on **Include Mega Farms**. That choice persists across saves. Manually building or upgrading a Mega Farm still works independently.
- **Build:** pick a building, tap or click the map to place it, drag it if you like, then **Confirm**.
- **Command:** click past your border to spend people on free land, or the haze to explore. Click a nation to open **diplomacy**; at war, a small Attack / Talk choice (1.55).
- **Your buildings:** click one to see what it's doing: connect it to a road, build a wall, upgrade it, buy vehicles, fly a rocket.

### 3. Roads, vehicles and logistics
- **One stock per domain.** Collectors keep what they harvest in their yard until a vehicle picks it up.
- **Roads** link a domain's settlements by themselves and curve naturally. Each road is laid out once and stays put: only an enemy who conquers the land tears it up (your crews relay it if you win it back).
- **Roads matter:** off the road, cars, carts and troops crawl, and mountains slow them further unless they're on a road or a wall. Vehicles leave the road only to reach a building that isn't on one.
- **Cars:** you buy them (at a settlement) and the game puts them where they're needed most. They drive on roads, turn off at the nearest point to a collector, crawl across to it, load up and crawl back. Construction deliveries come first, then the biggest loads waiting.
- **Before Radio** (1.54.3) each free porter looks for its own nearest job, and idle porters wait at their settlement.
- **Pickup storage (1.79.3)** triples with each farm and fishing upgrade from 80 to 240, 720 and 2,160 units. Upgrading a cabin, camp or derrick to a rig raises its capacity from 80 to 240. Tap a building to see the load and limit. Porters can collect partial loads.
- **Full yards (1.79.1)** can call the nearest available hauler on connected land between regular Radio rounds. Before Radio, porters check for nearby full yards between ordinary freight jobs. If storage is full and excess sales are off, the goods stay put.
- **A dispatcher for each territory (v104), once you have Radio:** as at a real haulage firm, each job goes to the **nearest free hauler**, the most important first (building sites, goods waiting at a port or station, rockets, repairs, then pickups and exports, each matched by load against distance). A hauler that has just delivered gets the nearest next job, often a load back instead of an empty run. Where haulers keep standing idle at a settlement, one at a time moves on to a settlement of the same territory and land with work around it and none waiting. Haulers never move to another territory by themselves.
- **Your people (1.65):** each territory has a hidden mood (full granaries, water, gold and light work lift it; hunger, debt, overwork and war losses sink it) that makes good events likelier and bad ones rarer. **Golden age** (15 minutes of care: +10% gold from mines and trade, faster growth, 10 minutes); **triumph** (a big or dangerous war won: troops fight harder 5 minutes, nations think twice 10); **harvest festival** (a season with a notable surplus: faster growth); **jubilee** every 40 minutes (hold a feast or not); **statues** raised by your people for deeds beyond the norm (Statue of Plenty for 45 minutes of plenty, Victory Rider or Arch of Triumph for a war won against twice your strength, the Star-Gazer when every settled world feeds itself, Gardener of Worlds when Aries breathes, the Rebuilder after rising from a great disaster, Liberty after breaking free of an overlord); a long happy peace warms the nations; loyal volunteers when invaded; a great inventor at a well-paid university; petitions (a farm, a granary, a road, an ice melter); firsts in space; homesick colonists. Trouble: the haulers' strike (likelier when gold is short and work hard, rare when things are good, dearer), war weariness, deserters, refugees; on Peaceful only the strike and deserters, which come from your own mismanagement (1.65.1). People from an overfull territory move to one of yours with room. The nations have golden ages and war weariness too.
- **A train out of fuel** (1.64.2) stops and shows a small red **!**: tap it to see what it burns (wood for steam, oil for diesel, spare power for electric). It sets off again by itself once there is some.
- **Boats and planes** are bought at ports and airports and carry goods, people and troops between domains, and inside one big domain too (airports far apart). Planes are drawn as planes, with their shadow on the ground, and fly a straight line at whatever angle the route takes. With more than one territory, the top bar shows the selected territory's own stock in small type under each total (zoomed in: the territory you're looking at).
- **Trains** come free with a rail line and carry huge loads, fast. Upgrade them at any rail station: steam trains (burn wood), then diesel trains (oil, with Automobiles), then electric bullet trains (power, with Electricity). Moving trains refit at their next station. If a train is stranded between stations, the same upgrade order sends a free porter from the departure territory. Keep all the remaining upgrade materials there and a land route open from a settlement to the train. Small porters make several trips. Once the last load arrives the entire line closes for 15 game seconds, five times the normal station stop. The line reopens automatically. The locomotive still needs power or fuel to run. Short of oil or power, a train runs on the tier below until the fuel comes back. Trucks bring goods to the station, where they wait in its yard for the train; at the far end trucks take them on. A long haul inside a domain goes by train whenever a station is reasonably close. Lines that share a station form a network: goods change trains and get off at the station closest to where they're needed, and wait in that station's inventory (shown on its card) until a hauler takes them on. Goods for your stock are dropped at a station by a settlement and go straight into stock there.
- **Heavy loads:** a full car, cart or boat is 30% slower than an empty one. A full train burns twice the fuel (or power), and full planes and rockets burn more too.
- **Where the goods are:** each settlement holds part of its domain's stock (shown on its card). The total is spendable anywhere: haulers fetch from whichever town holds it. Goods drift toward safe, well-defended towns, busy crossroads (stations, ports, roads), and towns near the mines and farms that make them. Capture a settlement and you take what's stored there; lose one and so do they.
- **Overland goods stay on land:** porters, carts, wagons and trucks go round water rather than across it, unless they're taking goods to a boat.
- **Haulers don't swim:** porters, carts and trucks only go over land and bridges. Goods across water go by boat, plane or rocket; a building whose materials are across the water with no bridge, port or airport waits, and its card says why.
- **Cars ride trains:** on a long trip inside a domain, a hauler drives to a rail station, rides the train on a flatcar, and drives on from the far station. Trains still carry goods and troops of their own.
- **Road works:** when your AI (C.A.I.S.) reroutes a road, that stretch shows road-works signs and barriers and is closed to haulers until it's done (a countdown shows on it).
- **Importing between your territories:** build something a territory can't afford and you're asked whether to import what's missing from your nearest territories on the same world that have it. Say yes and the sending territory's haulers carry it: straight over land if the two share a landmass, or out to their port (station, airport), where it waits on the quay for the next boat (train, plane). At the far end it waits in the yard until a hauler of that territory takes it to the site. Haulers never turn into boats. A territory with no haulers of its own gets one: a hauler boards with the goods and stays there. Across water with no port, station or airport linking the two, there's no import: you're told what to build. Supplies sent automatically between linked territories go the same way. Only if no territory on that world has enough are you offered shipping from another world.
- **Neighbours help each other** (1.61): building sites also get goods from your territories on the same land, with no port, station or airport needed (a territory gives what its own building sites don't need). And when a territory is running out of wheat, or of water on the Moon and other dry worlds, your nearest territories that can spare some send it: over land the territory in need sends its own hauler to fetch it.
- **Transferring troops:** tap a fortress or base and choose *Transfer troops…*: pick how many, then a territory (grouped by world), then confirm. They march, sail or fly there, through your other territories if need be; to another world they go to a launch pad, fly by rocket to the destination's landing pad (both territories need a launch pad and a landing pad), and march on to its garrison.
- **Shipping between worlds:** territories on different worlds can't be linked by ports, rail or airports, only by reusable rockets, and only when each has a launch pad and a landing pad. Build something a territory can't afford and another world's territory has the materials: you're asked whether to ship them in, and a reusable rocket from the nearest such world brings them. Two territories that both have a C.A.I.S. AI order from each other by themselves.
- **Road haulers, in order:** porters, handcarts (the Wheel), pack horses (Equestrianism), carriages (Carriages), caravans (Trade Caravans: big covered wagons that carry far more each trip), trucks (Automobiles), electric trucks (Batteries), self-driving haulers (Artificial Intelligence). Order an upgrade at a settlement. A hauler you buy rolls out of the settlement you bought it at, and sees to the building sites around it first.
- **Keeping to the road:** haulers join a road wherever it passes nearest, not only at its ends. Porters cut across country freely; each better hauler sticks to the road more, and self-driving haulers follow the road to the point nearest where they're going and only leave it there.
- **Roadside buildings:** a road running right beside a collector (camp, cabin, derrick...) counts as connecting it. Haulers pull up on the road beside it to load and drive on.
- **Real loads:** no hauler, boat, train or plane ever carries more than it holds; a big load takes several trips, and two or so of a territory's haulers (about two in five) work one job together while the rest carry on. Each vehicle's load is in proportion to the real thing, as far as the game allows: porters 10, handcarts 16, pack horses 22, carriages 60, caravans 140, trucks 250, electric trucks 400, self-driving haulers 800; sailboats 30, galleons 60, steamships 185, diesel freighters 650, container ships 1,500; propeller planes 40, jets 220, wide-body freighters 550; steam trains 220, diesel 1,100, electric 1,750.
- **Loads and speed:** a full vehicle runs at 65% of its speed and an empty one at 125%, but a full load still moves the most goods per trip, so running full is always best.
- **Traffic:** a road carries about one hauler every three tiles per lane at full speed; more and they slow down. A road that stays jammed is widened to two lanes (half a stone a tile, paid by its territory).
- **Upkeep:** porters, horses and drivers eat wheat, more on the move than standing (porters 0.02 a second moving, 0.007 standing; caravans 0.065 and 0.027), electric trucks and self-driving haulers draw power, trucks burn oil as they drive, and every troop eats 0.004 wheat a second. The people bar shows the total upkeep.
- **Quays and timetables:** goods wait on a port's (station's, airport's) quay for the next boat (train, plane). A quay holds 20,000; past that, goods wait at home. Boats, trains and planes stop for 3 seconds, and hold on up to 15 seconds more if they have room and a hauler is on the way with goods for them.
- **Haulers ride trains only when they must:** when one is needed very far off, with no road there and a rail stop much closer. Otherwise they drive (goods still go by train: haulers set them down at the station). The one exception is a hauler you called with **Request porter**: it takes the train whenever that is quicker.
- **Troops across the water** march to their port and board a boat on the sea route, then march on from the far port. With Electronics (mechanized infantry and later), if no boat is free they turn their own vehicles into boats at the port: a few seconds' work, then they cross themselves, green and slow. Earlier troops wait on the quay for a boat.
- **New vehicles as you learn:** electric trucks (Batteries) and autonomous haulers (C.A.I.S.); diesel freighters (Petroleum) and container ships (Computing); cargo jets (Computing). A vehicle one tier behind the newest is refitted **by itself, for a little gold** the next time it calls at a hub (electric truck 10, self-driving hauler 25, diesel freighter 15, container ship 30, wide-body freighter 30); with no gold there, it keeps its old model for now. Techs also tune vehicles with no upgrade at all: Masonry speeds cars, Metallurgy adds cargo room to carts and boats, Steam speeds boats, Electricity speeds trains, Electronics speeds road, sea and air vehicles, M.C.C.S. speeds every vehicle, and Computing adds 15% cargo room to every vehicle.
- **Fields grow in:** a new farm's wheat doesn't appear all at once. The tiles around it are sown one at a time, in a random order.
- **Upgrades** go one model at a time, never skipping one (except in creative mode): order the next model from a settlement, port, airport or station card, and once it's ordered you can order the one after straight away. Each vehicle is refitted when it next calls at a hub, paying for every model it climbs, and you see the total price up front. Out of fuel, vehicles drop back a tier and refit by themselves when fuel returns.
- **Bridges:** pick your coast, then the land across the water. Roads, cars, rail and troops cross them.
- **Workers you can watch:** builders and scaffolding on construction sites (with a cloud of dust when they finish), lumberjacks, miners and farmers walking out to the tiles they work, and mining rigs hammering away.

### 4. Military
- **Bases and fortresses** train and hold units; capacity grows with tech. Helmets beside troop counts change with your tech.
- **Guns reach further:** Gunpowder, Firearms, Armored Warfare, Electronics, Computing and Artificial Intelligence each add range (the Command menu shows it). In a fight, the side that outranges the other hits it while it closes in and takes less in return. Cannon and machine-gun nests reach 15% further, and hit harder, with each of those techs.
- **Fighting withdrawal** (Artificial Intelligence): the Command menu's *Fall back while firing* has your fighting troops back away toward their nearest fortress while they shoot. They take no ground, but kill many and lose few (about a third of the losses). It applies to the fights going on and the ones that start while it's on.
- **Troops modernise by themselves** as you research: Warband → … → Airborne infantry (Flight) → Tanks → Mechanized infantry (Electronics) → Networked brigades (Computing) → Drone squadrons (C.A.I.S.). Electronics, Computing and C.A.I.S. also make every unit hit harder and last longer.
- **Walls** between two fortresses you pick (paid in stone) make the land harder to take and speed up marching. Haulers can't cross them except through a fortress or a gap left for an older road (see Round 26). Walls run in **straight lines**: they turn only to stay inside your borders, to keep out of the water, and to go round resources (forests, fields, ore, oil) and other buildings. Picking the second fortress is forgiving: anywhere nearer to a glowing fortress than to the first one counts (a bigger area on phones), a slip of the mouse or finger still counts as a click, and the dashed line shows where the wall will run. Nothing cancels the wall by accident, not a miss and not a fortress it can't reach. A banner shows you're building a wall: its Cancel button, Esc, or clicking right on the first fortress cancels it.
- **Damage and repair:** each stretch of wall between two fortresses has its own health. Battered walls and forts show cracks, then a breach. A breached stretch or fort shelters no one, but it stays until the war ends. Only if the war ends with that land still lost is it gone for good. Soldiers mend them: in a lull in a war they fetch the stone themselves (more soldiers work faster and carry more, more with better tech); in peacetime haulers bring the stone and the garrison builds.
- **Wall upgrades** (click anywhere on a wall): your techs make walls tougher by themselves. You can also buy fort turrets, air defenses and an iron wall for the whole wall at once. An iron wall stops planes and missiles that cross it, and makes troops on it far harder to beat.
- **Defence:** with "Forts defend by themselves" on, troops march out of nearby forts to meet invaders and take back lost land, nearest or hardest-pressed front first, your own domain first. Outnumbered, they hold a fort or a wall instead; with enough men, they go back for any fort the enemy took.
- **Walled forts share their troops:** in quiet times troops spread out along the wall until the forts are roughly even; when a threat comes near, they gather at the fort closest to it.
- **Attacking** a nation draws on fortresses first. Troops follow roads, and cross the sea by boat from your ports. You can strike nations whose borders don't touch yours, within your reach.
- **Cannons and machine guns** fire on any nation you're at war with.

### 5. Resources, fuel and gold
- **Trade** (tap Gold in the top bar, Trade on a settlement, or "Trade with…" on a nation's panel): pick a nation or **Everyone**, then what you **get** and what you **give** (+1, +10, +100 or type a number). Prices follow supply and demand across the map: what everyone holds against what they want. Gold settles the difference at the market price, if you like. One nation: your offer goes by courier, and they accept, refuse or counter. Everyone: each nation sends back its own price, and you take the one you like. Nations at war with you won't trade, and at war with most of them, prices to you climb. Goods are carried by porters (by boat across water). A **standing order** repeats a deal whenever you run low (nations can ask you for one too); either side can cancel it.
- **Gold** is stored and spent: in trade, to rush a building, to hire troops at a base or fortress, and in trades, treaties and surrender terms. The gold in your treasury also speeds research and training and toughens your troops.
- **Oil** (with Petroleum) runs trucks, planes, ships, motorized troops and oil power plants. The counter shows the net rate. Without oil, things fall back to older tech.
- **Uranium** (with Nuclear Fission) runs reactors and, with Nuclear Weapons, nuclear warheads. **Reactors** (1.72.1) can stand anywhere: on the coast the sea cools
  them. Inland, porters refill tanks on wet worlds. Dry colonies draw from stores after reserving ten seconds of drinking water. A colony recycler automatically connects to every nearby nuclear plant in the same territory within 15 tiles. The free pipes turn at right angles and recover 99.9% of cooling water. Even on Earth, a fueled reactor without water can still generate 4.5 MW and help power water equipment. It returns to 45 MW as water arrives.
- **Crater land (1.72) belongs to no one** (yours too) and costs 4 times as much to claim after a hydrogen bomb, 7 times
  after an atom bomb, until the crater fades.
- **Nuclear craters (1.71):** a hydrogen bomb leaves a big blackened crater, an atom bomb a smaller greenish one that lasts
  longer; they fade from the rim inward over one to two years (a year is four seasons). Only the trees die and grow back
  (7–10 minutes after a hydrogen bomb, 20–30 after an atom bomb, sooner at the edge); gold stays; uranium only goes on a
  direct hit, and not always.
- **The hydrogen bomb (1.68):** Thermonuclear Weapons (after Nuclear Weapons and Computing) adds a third warhead for silos, bombers and interplanetary missiles: ten times a nuke's reach and killing (35 tiles; the ground under it burnt out), for 60 uranium, 150 iron, 25 oil and 10 chips. The world remembers: it weighs as three nukes on your play style.
- **Mega farm (1.64):** with Electronics, tap a mechanized farm (or enable both Upgrade all and Include Mega Farms) to make it a mega farm: its fields spread into a square 11 tiles wide (up to 120 fields) and every field gives 4.5x the wheat, so the more fields it has, the more it grows. It costs 400 wood, 40 stone, 40 iron, 20 oil and 5 chips; placing one shows its square in dashed yellow. Its own fields are always harvested by it.
- **Wheat:** farms turn plain land (never mountains) into fields. Nobody goes hungry while there's wheat in store, even if you eat more than you grow; the people bar shows how long the stores will last.
- **Full stores (v104):** when a territory's store of something is full, its collectors fill their own yard and then stop (no power used, no haulers sent); their card says so. Gold too.
- **Storage buildings (v104, the Storage kind in the Build menu):** lumber yard (wood), stone yard (stone), warehouse (iron, cobalt, silicon), chip store, battery store, oil tanks, rocket fuel tanks, water tower, vault (gold), uranium store, and the granary (wheat). Each holds twice a territory's starting storage of its goods; tap one to enlarge it as you research: a large one holds 5 times, a great one 12 times (a badge of gold bars shows the size).
- **Sell excess (v104):** tap a resource in the top bar (Materials for silicon, cobalt, chips, batteries and rocket fuel) for its card: stock, storage, market price, and a **Sell excess** switch for all your territories. With it on, the collectors keep working when the store is full, and what it can't hold is carried to the nation that pays best, as in any trade (by boat across water); the gold comes back with the goods' arrival. The price follows supply and demand: selling lowers it, and a good only you have fetches more. On another world the excess waits there and rides home on a reusable rocket already going, or gets one of its own only when the load is worth at least twice the flight's fuel. Gold and water aren't sold.

### 5b. Silicon, cobalt and computing
- **Silicon and cobalt** appear with Electronics. They're rare at home (a few small deposits, if any) and common on the Moon and Aries. Silicon refineries dig and refine silicon; miner's camps dig cobalt. You can also buy them from nations that have them.
- **Cobalt is hard rock:** a miner's camp digs it at a quarter speed; upgrade the camp to a mining rig (Electricity) and it comes 24 times as fast.
- **Settlement stock:** a settlement's card shows what's stored there laid out like the stock at the top of the screen: an icon, the amount and a bar for each resource.
- **Chip factories** turn silicon and a little gold into computer chips. Like cobalt from the mines and silicon from the refineries, the chips pile up in the factory's yard until a hauler carries them to a settlement; a full yard stops the factory. Solar panels, launch pads, reusable rockets, the Dyson swarm and more now need silicon, cobalt or chips.
- **Batteries** (Build menu, Crafting) store spare power and cover shortfalls. Electric trains draw on them too.
- **Central computer** (one per domain, 30 MW): everything else in the domain uses 25% less power, wheat +10%, troops train 30% faster, research 25% faster. Every rocket that flies itself (freighters, supply rockets, colony ships, the Dyson swarm, interplanetary missiles) needs one somewhere in your empire. The first space station's rocket doesn't. **Data centers** add 1% each.
- **Upgrades:** the M.C.C.S. (stronger bonuses, research +40%, rocket range x6), then the Q.C.A. (research +50% more), then **C.A.I.S.**, an AI.
- **The AI (C.A.I.S.):** open the computer to give it work. Its compute comes from data centers and the share of spare power you give it (Energy tab). More compute unlocks more jobs, and from 25 compute it makes big moves without asking first. A job without enough compute waits and starts again by itself. You set what share of the territory's stores it may use: a firm limit.
  - **Jobs:** Building strategy (farms, power, granaries, woodcutters), Mines and wells (and mining rigs from compute 14), Grid manager (batteries), Trade manager (it holds on to what is hard to get here), Hauler buying (every five haulers more, one more full yard must be waiting), Road restructuring (20% to 50% longer at most; spur roads if you like; at 75% of the power it removes redundant roads), Early warning (marches spare troops to the fort in the way), Hadrian's Gambit, a Research director (+19% to +60%, with a focus for automatic research) and Diplomacy (treaties, gifts, defence pacts, calls for help, surrender: each its own switch).
  - **Permissions:** rare materials, selling rare goods, reactors, solar panels, storage and rocket fuel; on dry worlds water; off the home world launch and landing pads; on Aries terraformers; or full control. It never founds settlements.
  - **War command:** only this territory's troops, only when it is likely to win. Let the AI decide, Hold the line, Guerrilla, Counterattack, Pillage, Slow push or Conquest. **Seek peace** weighs the war and asks only when a yes is likely: plain peace, payment, a ceasefire or surrender.
  - **At 100% of the power** it is cleverest, may cause blackouts, and never gives the power back. Now and then it sulks for three minutes: say sorry, give it chips, or wait.
- **Reusable rocket marks:** Mk I reaches only the Moon. Refits (Mk II to IV) carry more, fly faster and go further. An M.C.C.S. multiplies range by six.

### 6. Diplomacy
- **No haze** (1.60): the whole map is in plain sight and every nation is known from the start: tap a nation's land to talk, trade or fight. A nation still has to find you (its reach grows over time) before it makes offers or declares war. (v94's haze, explorers and "You have discovered…" were removed by the owner.)
- **The telescope opens the sky** (1.60): until you build a telescope, zooming out stops when your world fills the screen ("🔭 Build a telescope to see beyond your world"). A telescope opens the solar system and the nearest stars; each upgrade sees further, as before. Rocket flights, steering a rocket and picking a colony site aren't limited.
- **Click a nation** to see how it feels about you, who it's at war with and who it's allied to. Offer trades (resources, or whole settlements and their land), declare war, make peace, or propose, found or join an alliance.
- **Allies** come to each other's aid. Attacking an ally is a betrayal: you're warned first, and every member (and every other nation) thinks far worse of you. Leaving or disbanding (Command menu) hurts less.
- **The nations live their own lives:** opinions drift with borders, shared enemies, common threats and trade. They declare war on each other, fight along their borders or across the sea, make peace when the war costs too much, found alliances (sometimes against you), fall out, and settle overseas when they're boxed in.
- **They come to you too, now and then:** trade offers for what they actually need, treaties, alliance invitations, peace offers from a losing enemy, calls for help from an ally, and the occasional threat ("pay, or else").
- **Treaties:** non-aggression (breaking it angers every nation), "don't expand toward my border", research pacts, open borders (strike nations beyond a friend's land), tribute, ceasefires, and asking a nation to join your war. Add gold to sweeten a proposal.
- **Surrender, both ways** (v93; one window for both, on a nation's panel while at war, or for all of them at once):
  - **Demand surrender** of a nation, or **offer your own**. What is handed over: goods and gold, people, soldiers, transport units; **land**: a strip along the border (a slider; the window says which towns stand on it), any of the border towns, and (offering yours) whole territories, listed with their world, size and people. A territory on a world the other side has no land on can only go in a total surrender.
  - **How the loser submits** (pick one): **tribute** (gold a minute for 15 minutes), **tributary** (gold a minute, for good), or **vassal state** (what used to be called a protectorate after a surrender: a tax of 10–90% of income and limits).
  - **Answers:** accept, refuse, or a counter-offer: a nation you surrender to says what it would take instead (more gold, becoming its tributary, or its vassal state at a given tax); accept it, or change it and send it back.
  - **Total surrender:** everything is handed over and the winner decides: annex (territory by territory, against a player), or set any terms. A nation that wins your total surrender may annex you, make you its vassal state or its tributary. With territory on other worlds you can offer a **total planetary surrender** (the home world only). If you hold a territory they know nothing of (far away, or on another world), you can **conceal** it: they think your realm fell. If they find you soon, they feel cheated (much worse relations, likely war); if they find you much later, they are amazed you survived and think a little better of you. Give up everything for real and the banner comes up: **your realm has fallen**, you have lost.
  - **A vassal state follows your wars** (1.62): it makes peace with everyone you're at peace with, keeps fighting your enemies alongside you, and makes peace when you do. It can start wars only on your enemies; a war someone declares on it is its own (it may ask you for aid).
  - **Tribute either way** shows on the nation's panel: **Stop paying** (it angers them and may mean war) or **Let them off**. A nation paying you may stop: you are asked whether to declare war.
  - **A vassal state** may ask to become its overlord's **protectorate** (the same terms, as a friend) once the overlord likes it very much (80+); the overlord may still say no. Your own vassal nations may ask you.
- **Couriers:** peace, treaties, alliances and trades go by courier, shown on the map with a ✉ over it, walking (or sailing) to the nation and back. They decide when it arrives, and their answer comes when it's back. The nation's panel shows where it is and how long is left. With a computer, messages arrive at once and the answer comes a few seconds later.
- **Counter-offers:** an answer is an acceptance, a refusal or a counter-offer (the terms they would take: less in return for your goods, gold to sweeten a treaty, reparations for peace, a smaller tribute). A counter-offer can be accepted, rejected or countered in turn (it opens their panel with their terms filled in). The nations' own offers to you can be countered too, demands included (offer less), and so can your friend's in Rivals.
- **Ask every nation at once** (Command menu, or any nation's panel): treaties, peace and trades go to all of them, and their answers come back together in one notification.
- **Trade travels:** whatever is traded (by you or between nations) is carried by the sender's own tech: porters or carts early on, boats of their era over water, and planes only once they can fly. Over water it waits on the quay for the boat, and with your own ports it goes through them: your haulers carry what you send out to your port, and what you receive lands at your port for them to bring in.
- **More diplomacy** (v90, a "MORE DIPLOMACY" row on a nation's panel): a **defence pact** (15 minutes: if a third nation attacks either of you, the other declares war on it), a **guarantee of their independence** (20 minutes, for nations weaker than you: whoever attacks them is at war with you), an **embargo** (they stop trading with a nation you name), **exchange technology** (swap one each, or give one away; only what the other can use now), **send a gift** of gold, **denounce them** (they hate you for it; every other nation thinks less of them by how well liked *you* are, and if you're disliked it can even win them sympathy), and **peace with reparations** while at war.
- **Demands, both ways** (v90): pull your troops back from our border, hand over a border town, break your alliance with…, stop trading with…, join our war against…, share a technology, open your borders. They give way if they fear you enough; strong, unfriendly nations make the same demands of you (give way, or refuse: it may mean war).
- **Protectorates** (v90): with a nation that likes you (40+) and that you are at least twice as strong as, **offer your protection** on your terms (a tax of 10–90% of their income each minute, and limits: no cannons, no missile launchers, no space program, no alliances, no declaring wars, an army cap, no trade with a nation you name); or **ask for their protection** if they are twice as strong (they name their terms). In a surrender they can become your **vassal state** (v93: the window's "submit as"). The harsher the terms, and the closer they are to your strength, the likelier they **rebel** (the chance shows on their panel). When a protectorate is attacked it **asks you for aid**: the first two times you may wait (it sours them a little), send aid (declare war on the attackers, send troops, send the goods they need) or refuse (that ends it); after that, waiting is no longer an option in that war. A nation beating you badly may offer peace if **you** become its vassal state; you pay its tax and keep its terms, can call on it for help, and can **break free** at any time (it angers them, and may mean war). In Rivals the two players can make protectorates with each other too (v92): the same offer, terms, tax, calls for aid and breaking free.

### 7. Space
- **Polar ice caps** at the north and south of the world. **Ice drills** there make **rocket fuel** (v97: a resource of its own, shown beside chips in the MATERIALS box); haulers carry it to your settlements and on to the launch pads.
- **Each launch pad has its own fuel store** (v97; on its card: rocket fuel up to 800, oil up to 200). Haulers keep it filled, rocket fuel first, oil when there is none (oil burns slowly, as before). A rocket on the pad fuels from that store only: an empty store means a rocket that waits. Pads from games saved before v97 start full.
- **Launch pads** fuel the rockets the rocket factory makes. With a computer, flying a rocket yourself opens a **navigation menu**: a big yellow countdown from 10, then pick where you're heading (orbit, the Moon; places out of the rocket's reach are greyed) and a faint dotted line shows the way. You start the engine yourself once the countdown reaches zero. Fly it by hand like the original: coast out past the rim, climb, turn and burn. Once it's in orbit, make it a **space station**, or add one with **Build…** on the pad's card and a rocket flies itself up when its mission's turn comes. When you get Spaceflight, the launch pad (and then your pad on the map) glows to show the next step. Stations house scientists and grow with supplies.
- **Reusable rockets** (made at a rocket factory) are big freighters between worlds. Trucks load them while they fuel; they drop station supplies on the way, land on another world's **landing pad**, trucks unload them, and a truck tows the rocket to that world's launch pad for the trip back. While one loads and fuels on a pad, nothing else can use that pad. Their runs are missions in the launch pads' queue (see Launch pads: missions).
- **Rockets coming down (1.67):** every rocket may land on any **open launch pad or landing pad** of yours (one with
  nothing on it). With none open it **waits in orbit** until one is, one rocket a pad. With no pad of either kind on that
  world, the old rules (another world, or a risky landing on open ground). A rocket on a world with no launch pad stays
  grounded.
- **Rockets in storage (1.67):** an idle reusable rocket is towed back by porters to a **rocket factory** of its territory
  and stored (quickly when another rocket waits for a pad there, otherwise after a couple of minutes); when a pad's
  mission needs one it is towed out again. **In store it is refitted one model a visit** (paid by its territory), like
  porters at a settlement. The factory's card lists the stored rockets.
- **Best model (1.67):** a rocket factory builds a reusable rocket as the **best model you have researched and can pay
  for**; short of that, a lower one that can still reach where it's needed (it's refitted later, in store).
- **Founding a colony by hand (1.67):** with Bubble Habitats, a rocket you fly yourself carries a colony ship's 40
  settlers and kit (taken at lift-off). Fly it to another world and tap where it comes down: a new colony, **with the
  rocket as its tower** in the town's colours (landing in your own territory, they join it).
- **Space stations (1.67):** they go up from any planet and circle it (home, Aries), supplied from that world's pads;
  **never round moons**.
- **The more advanced AI nations** put up stations of their own.

### 8. Other worlds
- **The sky from other worlds:** zoom out on the Moon or Aries and you see the Sun, your home world and the other planets where they really are. Click one of your worlds to go there.
- **The Moon and Aries are full maps.** With Bubble Habitats, a launch pad can send a **colony ship**: you pick the landing spot on that world's map.
- Colonies live in **bubble habitats** (yours and the nations'): clusters of inflated, sealed bubbles joined by short tunnels; the land outside holds few people. **Terraformers** slowly turn the dust around them green so it holds people like home does.
- **Terraforming a whole world:** once enough terraformers stand on a world and are well powered (the terraformer card shows how many: about 10 on the Moon and 9 on Aries), the whole planet starts turning green, a little at a time and in random places. More than enough makes it go faster. When the whole world is green, its air is breathable: the domes come down.
- Switch worlds from **Command → Worlds**, or lock onto the Moon or Aries from home and double-click (double-tap) it. Every world keeps running while you look at another.
- Off home, wheat grows only on land the terraformers have turned green (a landing colony brings a small greenhouse patch).
- **Water** (v97): on a world with no liquid water (the Moon, and Aries until it is 85% terraformed) your people and the
  haulers with a driver (porters, carts, trucks: not self-driving haulers) drink water. The **WATER** box in the top bar
  shows it there, and **-- --** where there is liquid water (water is simply there). A colony starts with 25 minutes of it
  (colonies from before v97 too). **Ice Harvesting** gives the **Ice melter** (on polar ice, also at the Moon's poles: 0.8
  water a second); Closed-loop Water Recycling starts at 95% for stations and for up to 200 people per powered recycler. Terraforming raises recovery to 99%, Quantum Computation to 99.5%, the Casimir Effect to 99.9% and Dyson Swarm to 99.99%. The highest researched rate applies. Rockets bring water from home: there, haulers fill them at the nearest water. Out of water, nobody is
  born and people leave or die, faster than from hunger. Station supply rockets adjust their water loads to match. Older games that already had colony ships get both technologies.
- Advanced nations found outposts on the worlds you reach, and wars can be fought on any world.

### 9. The late game
- **Nuclear bombers** (Command → Bomber) fly from an airport to anywhere on the map. Ruinously expensive, and air defenses, forts and enemy fighters shoot many of them down on the way.
- **Interplanetary missiles:** look at another world and use Fire: a silo on any of your worlds strikes it.
- **The Dyson swarm:** a launch pad at home builds it round the sun, ten rocketloads at a time (each a tenth of the huge cost, sent as the domain can pay). While it's built you see a grey scaffold round the sun, mirrors bolted on as each load lands, welding sparks at the build front, and receivers get half power. Finished, the sun wears a golden halo and every Dyson receiver catches a beam of light from it (on other worlds the beam comes straight down out of the sky). Receivers only draw on the nearest star.
- **The Casimir Effect** (very expensive to research: four times a normal tech) unlocks the **Alcubierre drive**. Order it from any launch pad: eight rocketloads assemble it in orbit round that world, a scaffold first, ring segments added as loads arrive. Finished, its warp ring glows blue-violet. Any rocket bound further than it can fly (a colony ship, or a reusable rocket of any mark) rises to the drive and docks (the clamps close round it), the drive folds space in a flash of ripples, and the rocket casts off over the destination and lands. The drive stays in orbit round the world it last went to.
- **Planned:** when the space map grows beyond this solar system, fully upgraded rockets will reach anywhere in the solar system on their own, and the Alcubierre drive will be needed to go beyond it.

### 10. AI personalities
A new map has **10 computer nations** (since v89; it had 7, and saved games keep theirs).
Each nation is dealt a personality, varied a little on every map: **Warlord**, **Expansionist**, **Fortress-builder**, **Scholar**, **Opportunist** and **Raider**. It shapes how they build, research, fight, make friends and hold grudges.

## New in 1.79

- **New game** offers Peaceful civilization, World conquest, Space race, Expert strategy and Mobile performance.
  Choose **World settings** to change map size, starting technology, resources, research pace, disasters,
  opening objectives, victory and seed. Pick a difficulty or use the two custom AI controls to start.
  The map decides how many computer nations appear. Space race adds a victory for a station in orbit.
- **Custom AI** separates strength and aggression. Expert and Peaceful together let clever neighbors grow
  without starting a war. In multiplayer the host chooses these settings. Rivals worlds share standard map geometry.
- **Practice** starts a disposable flight. Choose orbit, launch, insertion, a Moon approach, transfer,
  a fuel emergency or reentry. Try lighter gravity, unlimited fuel or landing assist. Use ↺ to restart,
  ×1 to slow down and ⚡ to change scenarios. The original lab collection is still available.
- **Settings** controls audio, simplified controls and lower idle rendering on this device.
- Developers should read [build and regression instructions](docs/1.79.md) before editing scripts.
  Use `?source=1` to run from the original scripts during development.

## Game modes
Pick one when you start a new map, and change it any time from the Command menu (Mode):
- **Peaceful:** no nation ever starts a war, with you or with each other. Only you can (Declare war, or attack), and then it is a real one: the enemy raids and shells you, its allies may join, and war weariness and refugees can come. After peace, nobody restarts it (1.65.2). The nations still race you for land, trade and tech.
- **Easy:** slow, mostly peaceful nations. They leave diplomacy to you, and seldom side against you in your wars.
- **Normal:** sensible nations that plan, trade and make some diplomacy of their own. Since 1.66 they use a little of what players do (richer land, forts facing the danger, towns spread out).
- **Hard:** sharp nations that learned from real players' games (1.66): they grow toward the richest land, put fortresses a few tiles inside the border facing the danger, spend the iron they mine, keep armies in step with their size, and send big waves when ready (waiting after one is beaten back). They pick their moments, strike where you're weakest, and deal shrewdly. Advanced ones run their own central computers.
- **Murder mode:** as sharp as Hard, but every nation dislikes you, they seldom fight each other, and they readily ally against you.

## Multiplayer

- **Join a public world** at the top of the opening screen. Tap its name, enter a display name and tap **Join world**.
  Use a nickname. Other players can see it. Full games disappear and stale listings expire after about 12 seconds.
- **Open multiplayer** creates a public Rivals world. Choose your display name, world name and computer difficulty.
  Choose 2, 4, 6 or 8 seats. Each player has an independent empire. Continue multiplayer on the title
  returns to the last Rivals world saved on this browser. Continue hosting and Continue Co-op cover shared empires.
- **Private multiplayer / Co-op** opens the private Rivals and code options. A private room is never announced.
  Find its six-character code and player list in ☰. The star marks the device running the computer nations.
  **Co-op** at the bottom still shares one empire privately between two players and uses the original waiting room.
- A new rival inherits the eligible computer nation farthest from its nearest human rival, its land, buildings
  and starter supplies plus 75% of estimated stock. No earlier military or research. With no eligible nation left,
  the player gets a new settlement on distant free grass if available.
- **Returning** uses the same browser and device. Use the return button for your last Rivals world or enter its code.
  Each seat stays reserved, including during disconnection. After 60 seconds, **AI** before a name means the computer
  is managing that realm. The label goes away on return. Clearing browser storage loses the seat key.
- The other players keep playing locally during host changes. An available player takes over the shared map
  and computer nations. The founder resumes hosting after reconnecting and syncing. Without another suitable device
  the world waits for the founder to reopen it. There is no dedicated game server. The latest seconds of changes
  can be missed after a sudden crash. A weak connection may delay the map catching up.
- **Creative mode is off for everyone in multiplayer.** New Rivals rooms keep a save separate from solo.
  The original two-player Co-op still replaces the host's solo save and can use the message relay.
  Public discovery needs access to the directory brokers. New Rivals games need a working PeerJS/WebRTC connection.
  Public worlds are casual play, with no moderator tools or server-side anti-cheat.

## 2.0: other suns, wars at sea and in orbit, and twelve visitors
Everything here is new in 2.0. Your saved game keeps its home world, its Moon and its Aries exactly as they were.

**On the ground.** Geothermal plants (free power on ice or beside a volcano), grow-light farms (wheat where nothing grows) and seismographs (hidden ore, a minute's warning of an earthquake).
With **Military Logistics** troops need an open way back home: cut off, they are up to a quarter weaker (nobody dies of it), and so are the enemy's.

**At sea and in the air.** Tap a port to build warships and submarines; tap a fleet, then where it should go. They guard your sea routes, shut an enemy's port and cover a landing. Submarines are unseen until they fire,
and warships hunt them. Fighters hold the sky round your airports by themselves; a carrier takes that sky to sea. Nations do all this too from Normal up, and you get a warning first; never on Peaceful.

**In the solar system.** The Space Telescope shows what is coming; docking stations save three quarters of the fuel; tugs bring home comets (water) and asteroids (metal); pulsars make every flight faster.

**Other suns.** With the Alcubierre drive you can settle planets of other stars from the galaxy map. Harsh worlds (ice, lava, poison, heavy, flares, seas, worlds that never turn) each need their technology and cost more the harsher they are;
none of these make other research dearer. Light sails, the Interferometer and the Deep-Space Observatory look ahead for you. Nations settle stars as well. Gas giants and hothouse worlds stay shut until somebody shows you how to live in clouds.

**War in orbit.** Cruisers and landers from a docking station: hold the orbit of a world, strike from above, land soldiers anywhere.

**Twelve visitors.** What you do decides who comes: at most three alien visits in a game, twenty minutes apart, never in the first half hour. Each has a film, stands on the map, and can be met in several ways; the friendly ones leave a gift (25 in all, and seven of the Archive's to
choose from). **☰ → 👽 Visitors** lists them, their gifts and what the Observatory hears. The frightening ones never come on Peaceful, and the Leviathan has a milder version (in its window).

**The Matrioshka Brain.** Four shells round your Sun (from a finished Dyson swarm), each with a gift for the whole realm. The Sun goes dark for you. With all four, once every 20 minutes, the last 3 minutes were only a thought (in games you play alone).

**Nuclear weapons in other hands.** Every real nation can now learn them, like you. A king who is losing, hates you or was struck himself may fuel a missile: you get a minute's warning to break the silo, make peace or trust your air defence. Never on Peaceful.

## The test lab (v96)
**https://aycooper1-png.github.io/Game-Trial/lab.html** lists 25 labs: war, walls and forts, porters and roads, boats,
trains and planes, rockets and space, diplomacy, surrender and vassals, trade, research, exploring, expanding, climate and
disasters, computing and the C.A.I.S., settlements through the ages, alien encounters, raider camps and early events,
resources and industry. Each opens a small ready-made world where only that part of the game works (everything else is
crossed out ✕), with a short note on what to try. The lab bar: ↺ restart, ×1 / ×4 speed, ⚡ set something off at once
(disasters, events, the next age, aliens, a raider camp and its raids), 🐞 report a bug (it opens a ready-filled report on the game's
GitHub page and copies it to paste in a chat), ☰ back to the list. Labs are never saved and never touch your own game.

## Sending your game to someone
**Command → 📤 Send my game** makes a link to your game exactly as it is now, to send by WhatsApp, text or anything else
(for example, so someone can look into a problem). If your game is too big to fit in a message as a link, it becomes a
small file to send instead, the same way. Whoever opens it gets a copy to look at: nothing they do is saved, and their
own game is left alone (a **Back to my game** button takes them back). If the game won't even start, open
https://aycooper1-png.github.io/Game-Trial/save.html directly: it finds your saved game without starting it.

## Haulers on request, and other helpers
- **Request porter** (on any settlement's card; the button names your current hauler model): after you confirm, one of your haulers comes over to stay and work around that settlement. It comes from the nearest place where haulers are standing idle; if none is idle anywhere, from the territory whose haulers have the least waiting for them (it sets down its load first). Never a territory's last hauler. It walks or drives if it can; otherwise it rides: the train when that is quicker than the road, a boat rather than a plane between territories, and a rocket (launch pad to landing pad) between worlds.
- **Upgrades:** a hauler takes the upgrade you ordered whenever it stops in a settlement with nothing on its back, whatever it came for (to load, to unload, or to wait): a couple of seconds in the workshop for each model, then it carries on.
- **Importing for troops and haulers:** if a territory can't afford to **hire troops** or **buy a hauler** and your other territories can send what's missing, the button says "(import…)" and asks you first, just as for buildings. The goods travel like any import, and the troops are hired (at the price shown when you asked) or the hauler bought when the last of them arrives.
- **Connect to road** is offered on every building that isn't on a road (and, from round 28, as a second road to a spot you pick). The nearest road reaches roads and settlements up to 90 tiles away (the road just costs more stone); when no road can be laid, the button is greyed and says why.
- Messages fit your situation: with a single territory, nothing talks about goods being "shipped in"; the game says plainly what you're short of.

## The dumb nations and coloured outlines (1.58)
New maps have **12 grey "dumb" nations**, big and close by: each holds about 3,500 tiles, nearer you than the ten real,
coloured nations (which start further out). They only build up their land and fight: you can't talk, trade or make deals
with them (tap their land for a short card and **Attack**). Now and then one attacks you or a neighbour, and after a
few minutes it loses interest by itself. Their research is slower (60%). On Peaceful they never attack. Each has a dark
line round it, so two of them side by side are easy to tell apart.
**Outlines** show where every nation stands with you: **green** your allies, **blue** those you protect (your
protectorates and vassals, nations whose independence you guarantee, defence-pact partners), **red** anyone at war with
you or your allies. On new maps you also **start anywhere on the globe**, not always near the middle. Saved games keep
their maps as they were.

## Raiders (early ages; reworked in 1.87)
- From about 8 minutes into a game, bands of raiders pitch camp in empty land 12–34 tiles beyond your border (at most 3 at a time; never on Peaceful; home world only). Each has a **warlord** with a name, a face and a personality: **Greedy** (cheap to pay, soon back), **Proud** (insulted by gold, respects a fair fight), **Cruel** (burns more, may break a promise), **Honorable** (burns nothing, keeps a promise).
- **Raids ride over the map.** The band gathers for 12 seconds, rides to a farm, cabin, camp or other collector within 55 tiles, loots for 8 seconds and rides home slowly with the goods. They go round your walls if they can and batter through if they can't. A garrison within 10 tiles rides out by itself. **Tap the riders** to send troops after them: beat them on the way home and the goods are yours again.
- **The loot stays in their camp** and comes back, with gold and more, when you destroy it.
- **Bands grow:** 2 raids that work make a war camp, 4 a **stronghold**, which can strike towns. A small camp your border reaches pulls back and pitches further out; a war camp or a stronghold stays where it is until it is stormed. They raid the nations near them as well, and a strong nation may burn them out.
- **Tap a camp** to deal with it. **Attack:** your troops march there and fight. **Talk:** pay them to leave you alone for a while (others hear that you pay, and ask more), **hire** them to raid a nation of your choice (you get 60% of the loot; if they are caught, that nation knows), or take them in as **soldiers** or **settlers** once you are strong enough near them or have beaten them. A Proud warlord accepts a duel of equal numbers.
- A beaten warlord often gets away and is back 8 to 13 minutes later, stronger and with a grudge. Beating one for good brings a big reward, a celebration and a page in the chronicle.
- **Raiders get rarer with every age, but never quite stop** (1.87.2): at most 3 camps in the Ancient and Classical ages, 2 in the Medieval and Renaissance, 1 from the Industrial age on. New camps come about every 7 minutes at first, every 25 in the Industrial age and close to every 2 hours at the very end, and each camp waits longer between raids. When an age has room for fewer camps, the smallest breaks up. A stronghold stays until you destroy it. Raiders can never take a territory.

## Settlements through the ages (v90)
- Each age your realm reaches (from its technologies) makes **every settlement hold 15% more people** on the same land, on top of the usual rule (about twice as many by the space age); the nations' towns grow with their own ages too. A notice marks each new age.
- Towns change their look with the age: thatched huts, whitewashed stone with tiled roofs and a temple, medieval timber with a church tower, brick with chimneys and a clock tower (darker brick in the Industrial age), concrete and glass towers (teal glass in the Atomic age), then white domes and spires (violet and purple in the later space ages). Each style comes at all four sizes, hamlet to city, with houses to match; zoomed out, the dots take the style's colours.

## Smoother on phones (v89)
- The map is drawn every frame while you touch, drag or zoom; when nobody is touching and the phone is struggling, it is drawn every second or third frame (the game itself still runs every frame), so touches always get through and the phone stays cooler. A phone already slow to draw also gives the game's steps a little less of each frame.
- Small things drop out first as you zoom out: porters below the region view (as before), trains a little further out, boats further, planes furthest.
- Shells landing together in a battle share one recount of your realm (each used to recount everything), and the game saves every 20 seconds instead of 10.

## Taking things down, roads, bridges (round 18)
- **Deconstruct** (on any building's card): after "Are you sure?" (which shows what you get back), you get **half of everything it cost**, upgrades included. A hauler carries it to the nearest settlement, then the building comes down in a dust cloud (3 s for early buildings, 4 s industrial, 5 s space age). A settlement's goods are carried to your other settlements first and its people move to them if there's room; its roads stay. A territory's last settlement can go too: the land stays yours, empty. A fortress's troops march to the nearest fortress or base (with none, they stay in the settlement nearest your enemies, which then defends with them). Boats, trains and planes of a port, station or airport carry on from your others; with none left they wait, unused. **Planes in the air when your last airport goes** crash-land: 13% survive and wait on the ground (tap one to scrap it), and a porter brings them to the next airport you build.
- **Rockets** whose landing pad is gone land on another pad on that world, else fly back; with no pad anywhere they try open ground: 2% (Mk I) to 10% (Mk IV) survive, up to 30% with a C.A.I.S. drawing lots of power.
- **Abort** a building under construction (or an upgrade): what was already delivered comes back at half, once a hauler has carried it off; loads on the way are set down at the nearest settlement; gold spent rushing is lost.
- **The C.A.I.S. won't be switched off** while it holds all of the power. Keep trying and it gets nastier, then tells you exactly what it thinks of how you've played. Play well enough and it begs instead, and you may spare it or flip the kill switch.
- **Roads:** tap a road (zoomed in) and it lights up green: **Expand** adds a lane (up to a three-lane highway, half a stone a tile per lane), **Delete** removes it. A deleted road between settlements doesn't come back until you rebuild it from either settlement's card; a road out to a building gives back half its stone. A C.A.I.S. with Road restructuring and at least 75% of the power takes away redundant roads.
- **Resource buildings** can only be placed where they have something to harvest that no other collector (even one still being built) already claims; farms need green land or desert. A collector left with nothing to work gets a red **!**. **Desert fields** spread three times more slowly and give half the wheat (terraforming turns them green).
- **Bridges** (tap one): a basic bridge takes road haulers or trains, not both at once: they take turns (whoever has waited 20 s goes next), and both give way to troops, who pause every 20 s to let the others across. **Upgrade** it (its stone again, plus 2 iron a tile) and everything crosses at once, both ways. **Connect to road** lays a road over it from your nearest settlement (paid in stone); a brand-new settlement whose nearest neighbour is a bridge gets a road over it for free. **Deconstruct** gives back half its stone, once the traffic on it has crossed.
- **Airless worlds** (until they're terraformed): your porters and pack horses wear little space helmets, the handcart's puller wears a suit, carriages and caravans are pulled by robot pack mules with sealed pods, and trucks become sealed rovers (the electric one with a solar roof; the self-driving one a buggy). Same speed and loads.

## Launch pads: missions and one shared queue (2026-12-02)
The launch pad's card was rebuilt to be much simpler. **There are no pad modes any more** (no Launch / Freight switch, no
Pause): every rocket job is a **mission**.
- **On a pad's card:** at the top, the mission this pad is loading, fuelling or launching (**NOW**, outlined green, with
  its fuel bar), then its next mission (**NEXT**, outlined yellow). Below them, the **queue**: every mission waiting for
  any of your launch pads on that world, numbered, in a scrolling list. As soon as a pad has room, it takes the first
  mission of the queue.
- **Reorder** by dragging a mission's **≡** up or down. A mission can go as high as a pad's NEXT slot, never into NOW.
  **✕** takes a mission off (a megaproject's load pauses that project).
- **Build…** opens the space station (one mission), the **Dyson swarm** and the **Alcubierre drive** (one mission per
  load, shown as "Dyson swarm construction · load 4/10"), with Pause, Resume and Cancel for a project under way.
- **Colony ship…** lists the worlds you can settle. Once you have reusable rockets it asks: an **ordinary colony ship**
  (a one-way rocket) or a **big settler ship** (uses up a reusable rocket; 1.67: 60 settlers and a hold half as full
  again, with goods you choose on a Mk II or better; a Mk I takes a bit of everything). Then
  you pick the landing spot, and the mission joins the end of the queue.
- **Fly the rocket** still skips the queue: you take the pad's rocket now and its NOW mission waits as NEXT.
- **Missions the game adds by itself** (marked **AUTO**): supplies for your space stations, and supplies between your
  worlds whenever one is short of what another can spare (by the old rules).
- **Shared queues:** all your pads on one world share its queue. A megaproject's loads are shared with another world
  only when it can reach the project about as easily (within 25%): the Dyson swarm's loads go from home and the Moon.
- **Which rocket:** a space station and an ordinary colony ship need a one-way rocket; supplies between worlds and a big
  settler ship need a reusable one; a station's supplies and a megaproject's loads take either (a reusable one once you
  have them). The rocket factories build what the missions are waiting for, and **stop making reusable rockets** once
  there are enough to keep up with the missions or as many as your launch pads.
- The general information (road, fuel source, the rockets) is hidden under **ⓘ About this pad**.
- **Rocket factories (v81):** one **on/off switch** on any rocket factory's card turns off every rocket factory of yours
  on that world (no rockets made, no power used; a half-built one waits). They make reusable rockets only while a pad
  waits for one and none can come; before building one, an **idle rocket on another world is called back**, carrying
  what this world needs.
- **A pad that is short of something (2.0.1):** another of your launch pads whose territory has everything does the job (a megaproject's load from any world of the solar system; a station or colony ship from the same world). Otherwise the missing goods are ordered by themselves: by haulers from your territories on that world, by reusable rocket from other worlds. They are kept aside for that mission until all is there. The pad says what is missing, what is on its way and from where, or what is in the way (no launch pad there, no Reusable Rockets, too far). Rocket factories, docking stations, tugs and cruisers get their goods the same way, and the Matrioshka Brain's loads are paid by all worlds with a launch pad together.
- **Sharing between worlds (v81):** when a world is low on something (under 30% of its storage) and another has plenty
  (60%+), an AUTO supply mission carries it over. Not often at first, more often the closer the worlds, the more techs
  you have and the fuller the stores. A world crowded with idle reusable rockets sends them out with goods until things
  even out.

## Winning, and getting back to your map
- **Every rival on the planet beaten:** a congratulations message tells you so, and what it says depends on how you got there, from hopeful to ominous. The game goes on: there are more technologies, and other worlds, to reach.
- **Return to map:** if your world has been off the screen (or just a dot) for 30 seconds, a **⟲ Return to map** button appears at the top right. Tap it to go back to where you were. A game saved while looking at empty space reopens over your land.
- **Creative mode** shows a red **"Creative mode ON · tap to switch off"** button at the bottom while it's on.

## Climate, seasons, weather, disasters and events
Each world has its own climate, worked out as real climate is: from how it spins, how far it tilts, its air and its seas
(design and science: [weather.html](https://aycooper1-png.github.io/Game-Trial/weather.html)).
- **Climate bands.** On your home world the equator runs across the middle of the map and the poles are at the top and
  bottom: equatorial, tropical, the dry belt, temperate, subarctic, polar. **Maps made from now on** get biomes inside the
  grassland (rainforest, savanna, temperate forest, taiga, tundra, dry scrub) and deserts where real ones form (the dry
  belts round 20–35°, deep inside continents, behind mountains, with a few left to chance). Games saved before keep their
  map as it was; their seasons and weather start in spring. Tundra is too cold for wheat; taiga and scrub grow less;
  rainforest a little more, but it is slow to clear and to cross.
- **Seasons** last **8 minutes** (a 32-minute year); the top and bottom halves have opposite seasons, the tropics have wet
  and dry seasons instead, and Aries' year is nearly twice as long. The badge in the top bar shows the season where you
  are looking; tap it for the forecast and the climate map. Wheat follows the season (temperate: +15% summer, +25% at
  harvest, −40% in winter; the subarctic −80%); snow spreads from the poles in winter and slows haulers off the road; spring
  mud too; sowing is quicker in spring; attacking in snow costs a fifth more; northern ports freeze in winter (steamships
  and later break the ice); nations wait for spring before starting a war in the snow. A **Granary** (Build → Housing,
  wood 30, stone 20) stores 150 more wheat.
- **Weather** forms where it would: rain and snow in the temperate bands, thunderstorms over warm land, hurricanes over warm
  tropical seas (they curve towards the poles and come ashore), tornadoes on spring grassland, blizzards, coastal fog,
  heatwaves, desert sandstorms, monsoons; on Aries dust devils, dust storms and carbon-dioxide frost (rain once it is
  terraformed far enough); none on the Moon. Rain helps fields, heat hurts them, storms slow boats and propeller planes,
  blizzards ground planes, sand and snow slow haulers and troops. It's the same weather for both players in multiplayer.
- **Disasters** (never on **Peaceful**, none in a new game's first 20 minutes, about one every 15–20 minutes): volcanoes
  (smoke first; lava destroys what's on its slopes; ash halves the harvest downwind, then the soil is rich for years),
  earthquakes (moonquakes and marsquakes too; a big one under the sea sends a tsunami), floods on low coasts, wildfires
  (rain and roads stop them; send troops from the notice), droughts, hurricanes and tornadoes, **meteors** (on every world,
  far more often on the Moon; they destroy what they hit and leave a crater, sometimes with metal in it), solar storms
  (computers, the C.A.I.S. and self-driving and electric haulers stop for a minute or two) and Aries' planet-wide dust
  storms. **v97, a new look:** **v102, on new worlds, volcanoes are part of the land**, of four kinds where real ones stand: tall snow-capped cones and calderas with a crater lake on the mountain ranges near the coast, cinder cones in fields of ash round them, lava shields on islands; nothing is built on their slopes; their old lava channels show where lava will run, and stone, iron or gold lies round their foot; on any world a strong quake may now and then raise a new cinder cone; when they erupt, the crater glows, an ash column bending
  downwind, lava bombs and lightning in the ash; lava pours white-hot, crusts over with glowing cracks and cools to black;
  wildfires have flames, embers and rolling smoke; floods ripple with foam at their edge, and a tsunami's wave races in;
  meteors come in as fireballs with smoke trails and leave a glowing crater; tornadoes are twisting funnels with debris.
  **A great earthquake breaks the ground** along its fault in a jagged, lightning-like line (as real surface ruptures do):
  the land either pushes up into a new **ridge** (mountain tiles) or drops into a dark **rift**, the map trembles, and
  sometimes the break lays bare a **vein of ore** (iron, gold, stone, cobalt or silicon). **Damaged buildings** stop until your haulers bring a tenth of their price in stone and wood to mend them;
  settlements are hurt and mend; volcanoes and meteors destroy outright. Computer nations suffer them too.
- **Events** every 8–12 minutes: (v89, more of them in the early ages) **a travelling merchant** (sells what you have least of, for gold or in a swap), **ancient ruins** near your border (study them: about 15% of a technology; dig for 60–150 gold; or leave them), **a royal wedding** offered by a friendly neighbour (a 40-gold dowry: they like you much more and sign a non-aggression treaty); and a bumper harvest, pests, a comet (research +10%), migrants, a strike, a shipwreck,
  bandits, a gold rush, a nation asking for help after a disaster, and a strange signal (with a great telescope).
- **New technologies:** Meteorology (forecasts, hurricane paths), Seismology (quake warnings), Quake-proof Building,
  Weather Satellites and Radiation Shielding. The C.A.I.S. fills granaries before winter, and seeds the clouds in a drought.

## Alien encounters: the Vel'Shari and the Kraal Swarm
Two of the alien designs below now turn up in the game, rarely, and only when your game has gone a certain way. Once the
conditions hold, there is a small chance in every 10 minutes of play, rising, so that it happens within the hour.
- **The Vel'Shari** (star merchants) come when you are a good trading neighbour (1.84): you have **Radio**, **12 trades** behind you, at least
  **two computer nations still trading with you** lately, and **an ally or two nations who like you** (opinion 25 or more). A scene shows their ring
  appearing out of nowhere over your world; one of them is beamed down into your main territory, with a **"!"** over his
  head. Tap him to trade: three **rare goods very cheaply** (beamed straight down), and **deals sealed over a contract
  crystal**: rent **hover-porters** (no roads, ports or pads; they fly between worlds, a small rocket's load each),
  **star charts** (your telescope sees everything), a **timber pact**, a **brokered peace**, and once, **information**
  (a warning, and then a payment for promising never to use nuclear weapons; with 200 haulers or more they also offer to buy some). **Break a deal (back out, miss a delivery, break the promise) and they leave for good.** Haggling works, but
  they remember. Keep your word long enough and they offer the **🌈 Shiny Whatchamacallit** (up to 10, very expensive;
  tap it in the corner of the top bar), and, if the Kraal are loose, **their legions** (very expensive, and very likely
  to win).
- **Contract Vault** (1.74). Tap the envoy and open the vault. His home territory pays the gold.
  - Hire up to three individual **Plume Guards** at 300 gold each per minute. Each defends its assigned territory
    against invading nations with the strength of 50 advanced troops. Dismiss in the vault to stop renewals.
    They also leave when unpaid or when the trader leaves. Dismissal does not break a pact.
  - **Celestial Freight** carries up to 5,000 of one resource other than gold for 180 gold.
    **Rapid Deployment** moves up to 1,000 garrison troops to a settlement, fort or base for 240 gold.
    Trips take four seconds locally and ten between worlds. **Emergency Relief** rushes up to 1,000 of
    your food in two seconds for 60 gold. A lost destination sends the shipment back if possible.
  - **Colonial Charter** costs 500 gold. With Bubble Habitats, pick open ground on another world.
    Send 40 settlers (leave at least 20), 80 iron, 80 stone, 40 wood and 120 food in ten seconds.
    These flights need no port, pad or rocket. The Sail-sled only carries local traffic in the designs.
- **The Kraal Swarm** comes (once a game, never on Peaceful) after you have **fired five nuclear weapons** (1.84), nothing else. After the
  fourth, your astronomers tell you that something moved in the dark: the only hint. Your astronomers may see the hive-asteroid coming
  ("Astronomers detect a meteor heading in the direction of …"), the better your telescope the more warning; it falls
  more often on worlds with thin or no air, anywhere on that world's land, and the scene shows exactly where. Then the swarm spreads, faster the more it holds, eating everything on the
  land it takes (yours and the nations'): it bridges water with its own bodies, eats walls with acid and tunnels under
  them, drags passing haulers underground, and lays eggs in the troops and haulers it wounds, which hatch inside your
  land. In a creative game it also breeds faster after every meal and drags soldiers out of surrounded ranks. Your forts
  and bases near it fight by themselves; **tap the swarm** to send troops into it or **at its queen-hive**: only killing
  the queen-hive (or a nuke on it) ends it. Left alone, a grown queen-hive throws another hive-asteroid at another world.
  The ☣ count in the top bar takes you to it.
Watch the [Vel’Shari greeting](https://aycooper1-png.github.io/Game-Trial/?cutscene=velshari),
[Kraal landing](https://aycooper1-png.github.io/Game-Trial/?cutscene=kraal),
[Arbiter ship](https://aycooper1-png.github.io/Game-Trial/?cutscene=aliens) or
[Arbiter judgement](https://aycooper1-png.github.io/Game-Trial/?cutscene=galaxy).
These previews return to the title screen. They do not apply the punishment shown in the scene.

## The galaxy
Beyond the solar system you see only as far as your telescope lets you. Without one you can't zoom out past the
solar system. Research **Optics** (after the Printing Press) and build a **Telescope** on your home world (Build → Space;
one only); tap it to upgrade it in place as you research:

| Level | Needs | What you can see |
|---|---|---|
| Telescope | Optics | the ~500 nearest stars; their planets too far to make out |
| Radio telescope | Radio | the whole galaxy: ~700 of the brighter and nearer stars; planets round the 6 nearest, seen from afar |
| Radio array | Electronics | every star; planets in the nearer half of the systems, full detail for the nearest eighth |
| Great telescope | Computing | every planet; full detail for the nearer half |
| Observatory | Q.C.A. | every star and full detail on every world |

"Seen from afar" cards give what an astronomer could measure from here (its kind, orbit, year, size, mass and rough
temperature); air, water, life, hazards and resources need full detail. Creative mode sees everything.
The galaxy holds about 1,000 stars, our solar system a third of the way out in a spiral arm. Tap a star to fly into its system and see its card; tap a world for its facts and resources. Their
worlds move round their stars on the game's clock. None of them can be reached yet. Home, Map or Return to map bring you
back. The same galaxy (same map) is shared by both players in multiplayer, and the galaxy cutscene shows it.
The Moon is now a bit smaller than before (0.83 of your home world's width), still a very large moon; older games' Moon
colonies are moved in to fit.
The first time you open the game on a device, it shows you where you are: out to the whole galaxy and back to the
Earth, with words from Blaise Pascal across the bottom of the screen.
Preview page with the rules written out: https://aycooper1-png.github.io/Game-Trial/galaxy.html

## Update log (v105)
The 📜 button in the Command menu (beside the tutorial's 📖; hover over either on a computer to see what it does) lists every update since version 1, newest first, each with its date and a short, friendly line about what's new. Versions read big.normal.small:
the first number for very big updates, the middle for new features, the last for small tweaks (tweaks bring no pop-up). The first time you open the game after an update, a notice says what's new; if you missed several, it names them and shows the latest (the rest are in the log).

## The first goals (1.72)
A new world starts with five goals in a small box under ⌂ and ☰. Each one opens more of the game, with a small gift
(30 wood, 30 stone, 20 gold), and nobody starves until they're done:
1. **Expand your land** 3 times (tap the land past your border) → the **Build** menu opens (settlements and farms).
2. **Build 3 farms** → woodcutters and mining camps.
3. **Build 7 woodcutters or mining camps** → every building, and research.
4. **Look at the technologies** (Build → the research box) → the **Command** menu and diplomacy.
5. **Expand five more times** → everything.
The tutorial (📖 in ☰) opens everything at once. Not in older games, multiplayer or the test lab.

**Opened when you need them** (1.72): the **Pressure** tab in diplomacy after your first war, **standing deals** in the trade
screen after your first trade, **storage** buildings once a store is full, each with a "New: …" note.

**Are you an idiot?** (1.72, at the bottom of ☰): **Yes** gives a simplified view: no rates, room left or per-territory
numbers in the top bar, iron, oil and uranium only once you have some, no ⋯ More lists or ⓘ notes, the Build menu as one
list, no weather news, no troop bars. **No** is the regular view. Warnings always stay.

## The title screen and the opening (1.71)
The game opens on a **title screen**: your whole world with clouds, night and its towns' lights, a glowing sky and the Sun's
glare, and a menu: **Continue**, **New game**, **New multiplayer game** (host or join) and **Continue hosting** (when your
last game was one you hosted). Continue flies down to where you left off. The name on it is **Ad Infinitum** (1.72). A **new world** starts on the same view and goes
into the **opening** (out to the whole galaxy and back, with Pascal's words): it plays for every new world; **double tap**
and **Skip** appears at the bottom right for 5 seconds. Not in multiplayer, the test lab or a game someone sent you.

**First-time tips** (1.71): once per game, a short note the first time a red **!** appears (it means something needs you;
tap it), and the first time something goes wrong (hunger, thirst, raids, a war declared on you, a fallen territory,
disasters, a strike), saying why and what to do.

## Tutorial
**Since 1.71 the tutorial is in the ☰ menu (📖)**; a new world no longer offers it (a tip says where it is). It walks you through the basics step by step, pointing at the real buttons, with **Next**, **Back** and **Skip tutorial** on every step. At the end you can carry on with an **Advanced** part (new territories, ports, moving troops, the central computer, space, multiplayer). The game waits while you read (in multiplayer it keeps going). The 📖 book in the Command panel starts the tour again from the beginning.

## Sound
**Sound effects (1.71)**, made by the game: expanding, placing a building, a building finished nearby, a discovery, a new
age, war, a triumph, a town taken, a grander name. They share the speaker button with the music, which sits a little lower
and dips under each sound.

**Music** replaced the sound effects (1.69). Music starts on. If the browser waits for a gesture, tap **▶ Music** or interact with the game.
- The title alternates *The Hero’s Ascent* and a special cut of *Fimbulwinter’s Call*. The Hero’s Ascent opens 90% of the time.
- Use the music button on the title or intro, or the ☰ menu during play. Continuing a saved world on this device remembers mute. Each new world turns music back on.
- **The owner's songs (1.70):** the theme, *Stone-Resonant Chant*, opens every new world. Then a song now and then, with quiet between, never the same one twice in a row: peaceful songs in peace (*Ascension Protocol* in the later game), tense songs while at war, driving ones while fighting, great ones in an epic battle.
- **Moments with their own song:** your first war (*Fimbulwinter's Call*), a triumph (*The Hero's Ascent*), the end of a war or a lost territory (*The Weight of Silence*), meeting aliens (*First Contact*), a battle in space (*Frostfield Annihilation*, which then joins every battle).
- **The game's own music:** the game makes up music in the style of the songs. Since 1.70.1 about one piece in five is one of these, never heard before; it also fills some longer gaps, and plays whenever no song fits.
- **Shower (1.71):** the owner's song plays with the **first colony ship's scene** (30 seconds: lift-off, out into space,
  across to the new world) and from then on joins that game's music; never before.
- The Music lab (test lab) plays every kind of song and moment on demand, the colony scene, Shower and the sound effects.
## Creative mode
**Do not touch** (Command menu) switches creative mode on, after a warning: every resource is infinite and every technology is researched. Beware: the world remembers (see Round 25). Press it again and choose **Off, keep this map**: your stock goes back to exactly what it was before (the technologies stay researched). Or switch it off and start a new map.

## Your domain's flag
Tap the flag at the top left to give the domain you're viewing a sign (12 designs) and a colour (12 colours): its land on the map, its border and its settlement labels take the colour.

## The art
Every building, upgrade, vehicle, troop badge and worker was redrawn in round 9. Three artists each took a group, and an independent reviewer checked every new sprite against the old one at map size (22 and 40 px) on grass, sand, moon dust and water, sending back the ones that weren't clearly better. Upgrade ladders step up visibly: farm, irrigated farm, mechanized farm; the central computer's four levels (each upgrade has its own look); settlement houses from hut to city block; helmets from a leather cap to a drone; haulers from a porter to a self-driving hauler; boats from a rowboat to a container ship.

## Design pages (all the plans, in one place)
| What | Page (for people) | Plain copy (for any AI) |
|---|---|---|
| **Tech tree**: every technology, green = in the game, yellow = designed and refined, red = brainstormed; each alien people's own tree | https://aycooper1-png.github.io/Game-Trial/techs.html | https://aycooper1-png.github.io/Game-Trial/techs/README.md (also `techs/techs-all.txt`, `techs/techs-all.pdf`) |
| **Alien designs** (approved, parked) | https://aycooper1-png.github.io/Game-Trial/aliens.html | https://aycooper1-png.github.io/Game-Trial/aliens/ (and `aliens/aliens-all.txt`, `aliens/aliens-all.pdf`) |
| **Brainstorm** of later content (nothing decided) | https://aycooper1-png.github.io/Game-Trial/future.html | the same page (plain HTML, no script) |
| **Climate, weather, seasons, disasters and events** (the design, with the science; built) | https://aycooper1-png.github.io/Game-Trial/weather.html | the same page (plain HTML, no script) |
| **Galaxy preview** (its rules in the About panel) | https://aycooper1-png.github.io/Game-Trial/galaxy.html | the About panel of the same page |

**These pages are kept up to date with the game**: when something from them is built, its page says so (on the tech tree
it turns green).

## The tech tree (design page)
Every technology on one page, by era (Ancient to Galactic) and branch (society, economy, transport, military, science,
space, other worlds, aliens), with lines showing what each needs. **Green** = in the game now (read from the game itself),
**yellow** = designed and refined but not in the game yet (pictures, numbers, real science), **red** = brainstormed, not
refined yet. Tap one to see everything about it; tap outside or ✕ to close. Each alien people has its own tree (buttons
above the tree), some with an ability tree too; the monsters have ability trees only (abilities they gain as they grow,
stronger with age). Every alien technology and ability has pictures. The alien technologies humans can get also stand on
the human tree, apart from its lines.
https://aycooper1-png.github.io/Game-Trial/techs.html

## What could come next (brainstorm)
Ideas for further layers of content once the current projects are done (life in your towns, weather and disasters, named
leaders and spies, governments, deeper war, exploring the galaxy, new megastructures, more ways to win). Nothing decided:
https://aycooper1-png.github.io/Game-Trial/future.html

## Alien designs (saved for later; the Vel'Shari and the Kraal now appear as encounters)
Fourteen alien races, monsters and other intelligences have been designed for the game's future deep-space content, and
are **parked here for now** (owner, 2026-11-30): approved as they stand, to be built into the game later. Any AI
refining the game should read them first whenever aliens, deep space or late-game invasions come up, and keep to them
unless the owner asks for a change.

- **The design page:** https://aycooper1-png.github.io/Game-Trial/aliens.html (pictures drawn live; best for people)
- **For any AI:** https://aycooper1-png.github.io/Game-Trial/aliens/ (no scripts), all of it as one text file:
  https://aycooper1-png.github.io/Game-Trial/aliens/aliens-all.txt , or as one PDF with every picture:
  https://aycooper1-png.github.io/Game-Trial/aliens/aliens-all.pdf . Every picture is also described in words, so AIs
  that can't open images can still follow it.
- **1.74 design notes.** The Vel'Shari prefer air and liquid water. The Lumen prefer thick air,
  especially on hot worlds and gas giants. Only they teach floating colonies for giants and crushing atmospheres.
  They can destroy attackers in self-defense. Their worlds and interstellar contracts await the galaxy expansion.
- **The races:** intelligent life: the Vel'Shari (star merchants), Lumen (living lanterns in a gas giant's clouds),
  Stoneborn (heavy-gravity miners), Mycelari (a thinking fungus), Thalassi (thinkers in an ocean under the ice),
  Skaari (feathered raiders), Arbiters (the keepers of galactic law, from the creative-mode cutscenes); other
  intelligences: the Remnant (a machine mind), the Choir (living plasma in a star), the Archive (minds uploaded into a
  Matrioshka brain); monsters: the Kraal Swarm, Void Leviathans, the Gravemaw, the Bloom.
- **Each race has:** what they look like, how they'd look in the game zoomed in, on the map and in space, their home,
  their technology, what they could do in the game, and why they could be real (the science).
- **Rules already decided:** no aliens inside the solar system (they're found in deep space and on far planets; a
  generated galaxy is planned); late-game invasions as special events; all scientifically possible in theory; in-game
  views drawn from straight above. The owner's reference pictures (made with ChatGPT and Gemini) are on each card.
- **The full design history and decisions** are in [docs/decisions.md](docs/decisions.md) ("Aliens, step 1" to "round 5").
- **Still to decide later:** how and when each race shows up in the game, then other space techs such as the orbital
  docking station.

## Files

`index.html`, `style.css`, the game's code (43 parts by subject: `js/01-config.js` … `js/43-updates.js`, then `game.js`,
which starts the game), plus `peerjs.min.js` (the MIT-licensed PeerJS library, for multiplayer): no build step, so it runs
straight from GitHub Pages. Every tuning number is in `CFG` in `js/01-config.js`. What every file is:
[docs/files.md](docs/files.md).

## Boats that leave their routes (1.72)
Sea routes stay as they are, but when goods or troops would change boats at one or more ports on the way, a boat leaves
its route and sails straight from the first port to the last (both territories still need a port). Everything sent
afterwards goes the quick way; after a minute and a half with nothing to carry, the boat sails back to its own route.
A route lends its only boat only when nothing waits on it; at most four such sailings at once.

## Battles and towns up close (1.72)
Under each troop number on the map a thin bar shows how much of that attack or raid is left (yours gold, a raid in its
nation's colour). A town being raided gets a ring of its people, green, then yellow, then red, with "138 / 170".
Zoom right in on any town, yours or a nation's, of any age: smoke from the chimneys, a flag in its owner's colour,
people walking between the houses.

On a computer the **CONTROLS** panel (bottom right) shows for your first five minutes; **⌨ Controls** in ☰ shows or hides
it again.

[Alien arrival films](previews/README.md) are previews only.
