# Known gaps and open items

Part of the notes (start at `CLAUDE.md`). Everything known to be untested, unfinished or left alone, round by round.
Remove a gap when you fix it; add new ones (anything you couldn't test, couldn't finish, or noticed and left alone).
The owner's unanswered questions are in `docs/open-questions.md`.

- **The arrival films as videos (2026-12-24):** tested in Chrome at phone and computer size, not on a real iPhone (Safari, Low Power Mode, a slow connection). About 2 to 4 MB each. No sound yet.
- **`harsh.html`** is settled (2026-12-24), to be built in 2.0; GPT's 27 pictures (branch `gpt-films`): all accepted and filmed into the videos (2026-12-24). Version 2.0 was published the same day.

- **1.65, the realm's events:** every number is a first guess (see decisions, "The realm's events"), never played through
  a long game: how often golden ages, festivals, strikes and petitions really come. The events fire as tested in the lab
  and the mood and statues survive a reload, but the natural paths (a real 15-minute golden age, a real great triumph,
  Aries reaching 85%, a real rebuild after a disaster) were only tested piece by piece. The nations' golden ages and
  weariness (`n.ga`, `n.rm`, `n.weary`) are not saved (they start again after a reload). Co-op banners reach the friend
  by a message (`rnote`), untested between two devices; the friend's own territories' moods are kept by the host.
- **1.64, the mega farm:** its numbers (4.5x per field, 400 wood and the rest of the cost, 4 workers) are first guesses,
  never played through a long game. Its drawing is the mechanized farm's with a GPS mast (no new drawing review). Not
  checked on a real iPhone or in two-device multiplayer (building and upgrading go through the usual orders).
- **1.58, the dumb nations:** never played through a long game: how often they attack (0.4% every 2 s while touching you),
  how long their wars last (3–6 minutes) and how strong they feel are first guesses. Their grey is light over pale
  ground (deserts, ice). Real nations start at least 200 tiles from you, so they may be fewer near you than before. Not
  checked on a real iPhone. Multiplayer: the host's map decides; both two-tab tests (r17mp) pass on new maps with them.
- **1.57.1, the relay:** tested only with a local message service of the same kind (two tabs, both modes, reloads); the
  three public services can't be reached from the AI's sandbox, so it is **not yet confirmed on real devices**. Public
  test services promise nothing (they may limit or drop busy rooms); big co-op snapshots (a large realm, every 2 s) go
  through them packed. Anyone who knows a room's code could listen in. If they ever fail, a relay with an account (a
  TURN service) is the sturdier option the owner turned down for now.
- **1.57, dozens of planets:** measured with 30 test planets that are copies of the owner's whole realm (much busier than
  real colonies), in Chrome; not on a real iPhone, where memory is the risk: each planet's map still takes about 35 MB
  (every planet is home-sized), so a phone may run out somewhere past ~20–30 planets. **Later, with the galaxy:** map size
  by planet size (needs W/H/N per planet: a large change), and planets with nothing of the players' kept only as their
  saved summary until visited (`worldSave`/`genWorld`+`loadGame` already do this; many parts call `onWorld` on every
  planet, so it needs care). On jump planets, things done once per moment (boats and trains topping up in port) happen
  less often. A save of 30 such planets is 2.4 million characters packed, close to Safari's limit (about 2.5 million);
  saving it takes about 1 s (now once a minute). Loading still makes every planet's map at start (about 1 s each here).
  Multiplayer's other-player planet (`MP.peerWorld`) was checked only by the two-tab tests passing, not watched.
- **v104, porters and storage:** not checked on a real iPhone or two real devices. Goods for sale on another world going
  home by rocket: the mission is made (checked on the owner's game), but a whole flight with a sale load was not watched
  (no reusable rocket in the saved games). Nations barely want chips (`natWant` 0), so chips sell cheaply. The old
  porter code (`carNextJob`, `PORTER_MODE`) is kept only for the comparison test; it could be removed later. Spreading
  rarely triggers in the owner's games (haulers are seldom idle long), and was checked in a staged test. The figures
  in the comparison are from 45–120 s runs: long games may differ.
- **v103, the 57 redrawn drawings:** checked side by side at 16–40 px, in the owner's game at phone size (screenshots) and
  with `node tests/check.mjs --compare` (IDENTICAL: drawings only); not on a real iPhone. The jet's exhaust flames are drawn by
  `drawPlane` at fixed spots that were made for the old jet: they may not sit exactly on the new engines. The self-driving
  space hauler (old buggy) still puffs exhaust in a vacuum (its redraw lost the vote). The wheat field (wheatTile) is drawn
  twice per tile and is denser than before; watch whether it feels busy.
- **v102, volcanoes in the land:** checked on three new maps in Chrome at phone size (screenshots) and by `r65volc`; not on a
  real iPhone, and never played through a long game (how often a cone erupts near you, how far the lava reaches). The Moon
  and Aries have none (Aries' extinct shields, like Mars' Olympus Mons, left for later). On older maps the old unseen
  volcano spots still erupt (as before); only quake-born ones are drawn there.

- **v97, water and fuel:** the numbers (water per person and per driver, the recycler's 200 people, the melter's 0.8/s, the
  pads' stores, 25 minutes) are first guesses, never played over a long game. Computer nations don't need water (they have
  no colonies of their own off home). A territory whose people die of thirst keeps its buildings. Real iPhone not checked.
- **`r47pads` was already failing before v97** (checked on the published v96 code): "an ordinary colony ship lifts off",
  "the card shows NOW, NEXT and the queue", "dragging the first queued mission onto NEXT", and sometimes "calls back the
  idle rocket" (it passes or fails from run to run, on v96 too). Left alone; worth a look.
- **v97, disasters:** the new drawings were checked in Chrome at phone size (screenshots), not on a real iPhone; the screen
  shake moves the whole map canvas for 2.5 s (CSS), which should be cheap but was not timed on a phone.

- **The freeze the owner saw on 2026-12-06** ("completely freeze and I had to turn off my phone") could not be reproduced:
  on their game, in Chrome, nothing ever stopped for more than a fifth of a second, even two game hours later, with 600
  more porters, in a big war, or on a CPU four times slower (where the phone was simply busy every frame, about 9 pictures
  a second). The v89 fixes give a struggling phone breathing room (drawing paced, lighter at a distance, shells recounted
  together, saving every 20 s). If it freezes again, the most useful thing is to know what was on screen and to have the
  game sent straight after. A real iPhone was not available.
- **Protectorates** (v90; between the two players in Rivals since v92, checked in two tabs of one browser, not two devices)
  are not made between computer nations. The "open borders to us" demand is recorded as a treaty but nations don't yet march through
  your land because of it. All v90 diplomacy numbers are first guesses (decisions, v90), never played over a long game.
- **The test lab** (v96): tested in Chrome at phone size, not on a real iPhone. Not every action inside each lab was
  tried (the labs use the game's own code, so they share its gaps). The bug report needs the owner signed in to GitHub
  in that browser; otherwise the copied text goes into a chat. Labs that pick a "nearest nation" or a far landmass depend
  on seed 4242's map; a different `&seed=` may set up less well.
- **No haze (1.60):** the v94 exploring code is kept but switched off (`fogOn()` false); the saves still carry `fog`
  and `known`. The nations' finding you is still a growing circle of sight, not parties you can see. The level-0 zoom
  limit was tested in Chrome at phone size; on a real iPhone the pinch at the limit is worth a look.
- **Old tests failing before v94:** `mob` and `r5show2` (their launch-pad set-up no longer fits); not fixed this round.
- **Surrender** (v93): tested in Chrome at phone size and in two tabs of one browser (Rivals), not on a real iPhone or two
  devices. Computer nations never offer you *their* surrender of their own accord, and never make each other tributaries
  or vassals. Concealing is not offered against the other human player (their map mirrors your land live, so it can't be
  hidden). "Offer surrender to all" sends the same terms to each nation (each would get the goods listed); a vassal state
  can't be offered to several. Every number (answers, counters, the nations' choices, discovery) is a first guess.
- **The tech tree's designs (2026-12-23):** every unbuilt human technology is designed; the owner's notes of 2026-12-24 (`docs/tech-notes.md`) say which go in. All answered 2026-12-24: build and test everything on a branch, release only as 2.0. The galaxy's rules were reviewed the same day (`docs/tech-notes.md`); a last few questions are with the owner. **The alien encounters: only two of fourteen start in play**, the other films are previews. The Hydrogen Bomb has no picture on the tech page (`g_hbomb`).
- **Raiders (1.87):** balanced in computer-played games of up to an hour only; never tried by two people together (in co-op the host's game runs them, the second player's orders are sent like others) or on a real iPhone.
  **Raiders through the ages** (draft D: pirates, outlaws, smugglers and hackers, space pirates) is a rough draft on `future.html#raiders`: build nothing until the owner says so, then one age at a time.
- **Early building is slow** now that porters carry only 10 and nothing carries more than it holds. The owner chose
  this; upgrading haulers pays off a lot. Watch for complaints and offer options, don't change it unasked.
- **Multiplayer over the real internet is still untested by an AI**: the new connection code was tested between two
  separate browser windows over real WebRTC with a matchmaking server on the same machine (`r17mp`), not between two
  phones through the public PeerJS service. Two devices that both sit behind strict networks can only connect through
  PeerJS's free relay (TURN) servers; if those are down, such a pair cannot connect at all, and only a relay server of
  the owner's own would fix that.
- A phone that is locked or switched to another app freezes the page: the game cannot run or answer until the player
  comes back (then it reconnects by itself). The screen wake lock (`mpAwake`) only prevents the screen sleeping.
- Request porter: a hauler waiting on a quay for a boat that never comes (no boat on the route) waits for ever, like
  goods do. Imports ordered for a purchase (`game.pendingBuys`) are not saved: after a reload the goods still arrive,
  but go into stock and the player buys by hand. Calling a hauler from another world was not tested in a browser.
- Round 18, not tested in a browser: a plane actually crashing when the last airport goes, a towed plane reaching a
  new airport, a rocket turning back or landing on open ground (only the chances were checked), troops crossing a
  basic bridge while a train waits (the rules were checked directly), a new settlement's road over a bridge, the
  space buggies on the Moon (the sprites were checked side by side), and the in-game AI deleting a road.
- Bridges between two **different** territories: roads stay inside one territory (each road belongs to one), so
  "Connect to road" stops at the bridge's end when the far shore is another territory.
- When a deconstructed hub's vessels move to another route they start at its first end, wherever that is.
- **The C.A.I.S. (1.86):** its balance was tried in short wars and colonies only, never over a long game; its new settings were not tried in two-player co-op or Rivals; its questions (peace, sulk) show only on the host's screen in co-op (the friend can make up with it in its window).
- In co-op, the C.A.I.S. dialogue count is kept on each player's own screen (the host's game decides only the kill
  switch). Not saved: imports for purchases (as before), a bridge that was coming down (it is saved as gone).
- Round 22: the share menu with a file (`navigator.share` with files) and WhatsApp itself were not tested (no phone
  here); the page falls back to saving the file. A game played from a home-screen icon keeps its save apart from Safari's:
  then `save.html` must be opened from that icon's app (the page says so when it finds no game).
- Round 23: the friend's game still runs below real time on a desktop (about 0.55 game seconds per second here, most
  of it drawing 1,788 porters in this machine's software graphics); on his phone it will be slower but should no
  longer stop. Not tried on his phone yet.
- One saver per game: what was overwritten in the friend's game can't be brought back; his exact cause isn't proven
  (no save). A game kept from a home-screen icon and in Safari has two separate stores, so those don't clash.
- The opening (v67): checked in Chrome at phone and desktop sizes, not on a real iPhone (the Palatino italic falls back to
  Georgia or Times there). In co-op the host's world waits while the host watches it (about 45 s), as for other scenes.
- Launch missions (v80): checked in Chrome at phone size (dragging with a mouse on a touch-sized screen), not on a real
  iPhone, and not between two devices in co-op (the orders are in `MP_ORDERS`). Only one load of a megaproject flies at a
  time, so several pads holding its loads wait in turn. In the owner's game the Dyson and drive loads fill every home
  pad's NOW and NEXT at first, so other missions wait behind them unless moved up. Missions on a world with no launch
  pads wait there unseen. A big settler ship's goods come from the territory of the pad that flies it, when it flies.
  v81: the sharing waits and thresholds are first guesses, not played over a long game; a called-back rocket that lands
  on another territory's pad on its home world is towed only within that territory.
- The climate (v79): checked in Chrome at phone size, not on a real iPhone, not played over a long game: the numbers (how
  harsh winter is, how often disasters come, how hard they hit) are first guesses. Old games keep their biomes (owner); a
  multiplayer guest whose map rules differ from the host's reloads once on joining (not tested between two devices).
  Events and disaster notices go to the host only in multiplayer (as nations' offers do); the friend sees the weather, the
  season and the disasters on the map. Nations' buildings aren't damaged by most disasters (they lose people and stock);
  lava and meteors destroy anything. A long game keeps every burnt tile in its save until it grows back (two years).
  The snow and autumn pictures cost a few ms a frame on the desktop (measured 1–2 ms); not measured on a phone.
- The alien encounters (v75): checked in Chrome at phone size, not on a real iPhone, not played in a long real game; the
  numbers (prices, the swarm's speed and strength) are first guesses: watch for a swarm that is too easy or impossible.
  Co-op tested only for no breakage (r7mp), not with the encounters between two devices. Rivals: each player's own game
  rolls its own encounters. Hover-porters don't use roads or haulers' traffic and aren't drawn while between worlds.
  The swarm's land can't be expanded into until it is cleared. Computer nations don't attack the swarm themselves (only
  their troops hold when it reaches them).
- The telescope (v73): checked in Chrome at phone size, not on a real iPhone. A game whose saved camera is far out in the
  galaxy is pulled back to what its telescope allows on loading. Taking the telescope down takes the sight away again.
- The galaxy (v66): checked in Chrome at phone and desktop sizes, not on a real iPhone. Very far out the whole galaxy is
  one picture plus ~1,000 dots, cheap; nothing of it is drawn while you're near home. Galaxy worlds can't be reached.
  The Moon's move on loading an old save: troops waiting on a Moon quay are not kept (goods are, in stock); walls on the
  Moon keep their ends (moved in) and are redrawn between them. Aries is unchanged for now.
- Freight between worlds: not played over a long game; a rocket waits on its pad when no world needs what its world can
  spare, so rockets may gather on colonies while home builds new ones for its empty freight pads (the fleet stays at most
  one per freight pad). Rockets already docked two to a pad in old saves stay so until they fly. The alien page was
  checked at phone and desktop sizes in Chrome, not on a real iPhone. Round 3's pictures use SVG filters (lighting, noise, blend modes): checked in Chrome only; Safari may draw the lighting a little differently (no iPhone here).
- One-way rockets on every world: checked in Chrome at phone size on the owner's Moon, not on a real iPhone. A
  hand-flown rocket from another world flies over that world's map; reaching a body still only gives a toast. A colony
  ship to your home world lands like any colony (domes, a greenhouse farm).
- Round 30 part 7: the trade screen was checked in Chrome at phone size, not on a real iPhone, nor in co-op between two
  devices (quotes and answers go to the host's screen, as other offers do). Prices haven't been played over a long game:
  watch for goods that get very dear or very cheap. Quotes aren't saved. Trading happens with your home-world
  territories only. Since v83 the university's upkeep is paid by all your territories on its world; a realm with no gold income (or no wheat to
  spare) pays none of that. Research is now much slower overall; nobody has played a
  full game with it yet.
- Round 30 part 5: a hand-flown rocket that reaches the Moon or another body can't land or do anything there (only a toast);
  only orbit (a space station) does something, as before. The reach of other bodies is a rough scale, not flight physics.
- Round 30 part 4: the job list is home only (one-way rockets are); the explosion was checked picture by picture, not
  on a real iPhone. A colony job checks settlers and goods only when its turn comes (it waits, saying why).
- Round 30 part 3: old saves with launch pads and no factory get no new rockets until a factory is built (the pad card
  says so); a megaproject under way in such a save stalls until then. Rocket haulers aren't saved mid-trip (the rocket
  counts back at the factory). Not seen on a real iPhone or in co-op between two devices.
- Round 30 part 2: the friend's game still runs below real time zoomed out (0.8 of real time here; slower on a phone):
  4,000 haulers each cost something every step, and many cross roadless islands, so their long routes over land are
  searched tile by tile (still ~30% of a step). Not proven what the friend meant by "glitch" (no description); the 3 s
  stalls are the likeliest. A faster way for those long searches (a shared map of distances to a goal) would choose a
  different but equally short way sometimes, so it was not done without asking.
- Round 29: not seen on a real iPhone or in co-op between two devices. The reusable rocket is moved aside at once (no
  tow animation). A rocket waiting to be full can wait long if its territory has little to spare (it goes after 3 min
  only if haulers can't finish loading). Shuttles saved before v46 lost their refit mark on reload (`mk` wasn't saved:
  an old bug, fixed now; refits made before can't be recovered).
- Round 28: not seen on a real iPhone or in co-op between two devices. The scores are estimates (a train's wait is half
  its round trip, whatever the timetable holds), so a close call can go either way. The owner's Moon: both trains are
  stuck because Rahquais and Torkelus have no wood, oil or power; nothing tells the player that a train is out of fuel
  (offered to the owner as an idea, not built). A hauler's wheat now changes with what it does, so a territory's upkeep
  number on the people bar moves up and down.
- Round 26: not seen on a real iPhone. Haulers already on their way when a new wall goes up finish that trip over it
  (the next trip goes round). The "beyond the wall" judgement uses the nearest wall within 30 tiles and the side of its
  line facing the central settlement; a wall that curls round on itself could be judged the wrong way. The C.A.I.S.'s
  "thinnest land" rule is read as: the thinner the land at that edge, the sooner a new line (30 tiles) and the wider,
  the later (up to 60); it does not search for the narrowest neck of land. A nation's recent answers (`n.replies`) are
  not saved. The rocket queue and reusable rockets doing megaproject loads were tested on home only.
- Round 25: the cutscenes were not seen on a real iPhone (Chrome at phone and desktop sizes, picture by picture), nor in
  multiplayer between two real devices (two tabs of one browser). A scene triggered by the host opening the game while
  the friend is not connected yet reaches the friend only if it is still playing when they join.
- Round 24: speed was measured in desktop Chrome with software graphics, not on an iPhone (whose canvas works
  differently: the gains in drawing calls should carry over, the exact numbers won't). Other worlds still run in full
  every step (to keep the game identical); a world of ~460 buildings costs ~2–3 ms a step here. Panning still draws
  every route line each frame; hundreds of air routes (every pair of airports gets one, so 44 airports make ~900) are
  the main cost then.
- Round 19/20/21: the friend's freeze was never seen on a real iPhone. Round 21's iOS 15 finding matches the screenshot
  exactly, but the friend's iOS version is not known. If it happens again: ask which iOS (Settings → General → About)
  and for a screenshot of the "Something keeps going wrong" notice if one appears.
- Very big realms still run slower than real time on a phone (by design since round 21, rather than freezing). Drawing
  is not budgeted: a frame with a lot on screen can still take a while on a slow phone.
- Round 20 leftovers: the in-game AI's builder on another world, and the build-menu previews, now recount the shared
  tile marks when needed (`marksHere`), which costs ~1.5 ms each time the world in hand changes. Not exercised on a
  real iPhone: the page-zoom block (Chrome's phone emulation honours `user-scalable=no`), `100dvh`.
- Co-op: offers with buttons from computer nations still go only to the host.
- Round 19: Nations living only on other worlds don't stop the congratulations (it is about the
  home planet).
- **Rivals:** computer nations raid only the host; their offers go only to the host; fights between computer nations
  and the second player are worked out on the host's side using a copy of the second player's troops.
- Troops sent to another world by rocket: if their launch pad is across water, the march to it may still show a boat
  on the way (old path).
- A side that can fly sends traded goods by plane directly, not via airports.
- Envoys are not saved: reloading the game drops proposals still on the way.
- Computer nations trading with each other have no counter-offers (out of sight).
- The tech tree design page (v71; restyled v88): checked in Chrome at phone and desktop sizes, not on a real iPhone. With 107 technologies the lines
  are busy in the later eras; hovering or opening one highlights its own lines. On a phone the tree is swiped sideways.
- The in-game tech tree and choosing research (v88): checked in Chrome at phone and desktop sizes, not on a real iPhone
  (swiping the tree sideways, the card as a sheet from the bottom). The line of 3 and the reminder notices are first
  guesses (AI's), never played over a long game; a player who never opens the tree researches nothing (on purpose, the
  notice and the gold Build button say so). The card pictures were composed from the game's own sprites (not painted).
- People bar (v70): the note under the bar (`.bar-note`) is always two lines tall and `#people-rate` at most two, so the bottom panel no longer jumps up and down as "stores last…" / hunger notes come and go (owner, 2026-12-01).
- Top bar (v83): from 1281 to 1560 px the rates beside the labels may be cut short with "…" (nothing overlaps any more). Checked in Chrome at phone, tablet and desktop sizes, not on a real iPhone.
- **Music (1.70):** the owner's songs play by mood and moment; the backup music follows each song's measured style
  (key, mode, speed, brightness, drums; measured by the AI, not heard). The music folder is about 63 MB; each song is
  fetched only when it plays (about 3.5 MB). The tense / action split, the later game (half the Industrial age), the
  long-gap backup (about one song in three) and the moments' songs (triumph, war's end, lost territory) are the AI's.
  The game's own music is mixed in at about one piece in five (1.70.1, owner approved; the share is the AI's). Not tried on a real iPhone.
- **Music (1.69):** placeholder music made by the game; no AI has heard it (checked by its notes, loudness and timings);
  not tried on a real iPhone (the first tap on the speaker unlocks it; the owner's songs play through one player started
  by that tap). Writing a piece takes about a third of its length here, in the quiet gap before it; on an old phone it
  may slow the game a little while it writes. The epic battle's measure (400 troops and 35% of your army for 20 s), the
  gaps (30–90 s) and the long peace (20 min) are the AI's numbers. The owner's songs came from Suno: if they were made
  on Suno's free plan, Suno's terms allow only personal, non-commercial use.
- The sound effects are switched off (1.69, owner). Below: what was true of them.
- Sound was never heard by an AI (they can't listen): it was checked by volumes, timings and which clip plays. Sound
  on a real iPhone was not tested (Safari needs the first tap, which the mute button provides).
- Boats, trains, planes, the electric truck, buildings and missiles have no sound yet (owner's choice for now).
- The tutorial was checked on desktop and phone sizes in Chrome, not on a real iPhone. It explains things in words
  and rings buttons; it doesn't wait for the player to actually do each thing.
- **1.55 (simpler controls), untested or first guesses:** a real iPhone (the Attack / Talk choice's place near the
  screen's edges, the ☰ corner under the top bar on every phone, the trade slider with a finger); two real devices
  (Strike, ending treaties, the standing-deal switches and ask-first answers are multiplayer orders, tested only in one
  browser); the AI's numbers: 20 s of battle taps, −10 for ending a treaty, "maybe" bands, peace bought at +0.1 per 100
  gold (at most +0.5), +0.5 opinion per lot of excess sold. The hidden old buttons (expand / attack / explore / fire /
  bomber) stay in the page for the code that still uses their modes.
- **1.61:** the slim co-op updates and the spacing of full ones were tested with the owner's save in two pages of one
  browser and in the two-tab multiplayer tests, not on a real phone over the internet; how often full updates come on an
  iPhone depends on its load time (8–30 s). Between full updates the friend sees the host's new buildings, roads and
  borders a little late (their own orders show at once). Food and water sharing: never played over a long game; a
  territory with no hauler of its own is still served by the giver's haulers. Oskelus in the owner's save stays empty: it
  has no farms and the territories that could feed it are short of wheat themselves.

## The nations that learned from players (1.66)
- Tested on fresh maps with a player who did nothing, and in the War lab; **never played against a real player over a long
  game on Hard or Murder**. The armies and growth on Hard may prove too strong or too weak: the numbers are in `LESSONS`,
  `MODES` and `aiTrain` (all *AI's numbers*). The saves are snapshots: the order players did things in could not be learned.
- Not learned (left alone): nukes and missiles at players' scale (the best players fired dozens), other worlds, farms and
  roads (the nations' economy has none of these).

## Grok's review R01, still open (1.66.1)
- R01-P5 (recounting settlements' land after every change of hands during wars), R01-P6 (the old per-hauler job search
  before Radio scans every settlement; a grid must keep the same tie order).
- R01-P1: long searches round water are still about a third of the step time in the friend's 4,000-hauler game; the
  backwards-search idea was measured and dropped (see decisions, "Grok's reviews").

## The hydrogen bomb (1.68)
- The nations don't use nuclear weapons yet: the owner wants them to "eventually"; questions in `docs/open-questions.md`.
- The price (60 uranium, 150 iron, 25 oil, 10 chips) and the 98% cap are the AI's, never played over a long game.

## Rockets (1.67)
- Tested in the browser on fresh maps only (`r167rockets`); never over a long game with many rockets, nor on a real iPhone.
  Porters towing rockets between pads and factories adds traffic; the idle times (`STORE`) are AI's numbers.
- `r47pads` fails 3 checks, on 1.66.1 too (colony ship lift-off, the card's NOW slot, dragging onto NEXT): not looked into.
- Hand-flown rockets: a one-way rocket only (reusable ones can't be flown by hand: owner "ok for now"). AI nations'
  stations still only round home.

## The Map Conquest decisions, first part (1.71)
- **Not checked on a real iPhone:** the title screen (its artwork's speed on an older phone, the menu over the safe area),
  the double tap for Skip, the new sounds through the phone's speaker, the music's dip.
- The title screen has no test in `tests/` yet (a script checked it). The opening no longer plays for multiplayer
  games (the game would wait for one player only); nor do the title or the tips in the test lab.
- The colony scene uses the planets' real positions: when the target is far, the crossing is shown wide and small.
- Nuclear craters only on the home world (`SCAR` is home-only, as the climate scars were); craters on other worlds show
  only the old blast marks.
- The event log logs from the host's side; the co-op second player's log is their own copy of what they saw (not synced).
- Old: `tests/r64bmfilter.mjs` had been failing since 1.59 (it expected kinds that 1.59 hides); fixed this round.
- Waiting on the owner: everything listed in `docs/open-questions.md`, "The Map Conquest decisions: questions".

## The owner's answers (1.72)
- **Not checked on a real iPhone:** the goal box's place under ⌂ / ☰, the "Are you an idiot?" switch, towns up close.
- **The first goals' pace was never played through**: 7 woodcutters or mining camps with porters carrying 10 may take a
  long time (owner chose "b", strict); a map with few forests or rocks near the start could stall goal 3. Watch for it.
- Direct sailings were tested in the lab with a hand-made chain of routes; never in a long real game. Only boats (not
  trains or planes); at most 4 at once; a boat's place is not saved while it is on its way between routes.
- The reveal's "store full" counts wood, stone, iron, wheat, oil and uranium at 95%; a territory that starts full opens
  storage at once.
- The CONTROLS panel hides after 5 minutes once per device; old saves on a device that never had it get the 5 minutes.
- Co-op teams, city zones and smoother fronts are not built (`docs/open-questions.md`).
- **1.72.1, inland reactors:** older saves' inland reactors (built before 1.71) now stop until water comes; a territory
  with nothing on the coast and no ice melters gets one notice per reactor. The tank's numbers were never played through.

## 1.73
Phone checks used Chromium emulation. Still to verify on physical phones and across a real network. Pending plans live in memory and disappear on reload. Orders that depend on the same supplies can fail on resume. Long campaign balance of fishing and the new wartime behavior needs player feedback. The controlled attack benchmark isolates the front search and combat, not whole-device frame rate.

## 1.74 · Contract Vault (2026-12-20)

Balance and natural late-game arrival need a long playthrough. Tests use Chromium emulation, not physical
phones or two linked players. Guards defend against nation raids. Kraal assistance remains its own deal.
Interstellar fares, scaled guards, Lumen defenses and floating colonies await playable galaxy worlds.

## 1.75 · Open Multiplayer (2026-12-20)

No physical phone or external carrier test. PeerJS address availability and ICE connectivity affect election
speed. Contact loss, browser suspension or partitions can delay or interrupt syncing. A replacement uses the
latest mirrored map, not an exact copy of every in-flight task. AI uses the nation economy while the browser
retains the player's detailed local save. Public discovery depends on third-party brokers. Four-player Rivals
needs WebRTC. No adversarial or long late-game mobile load test. Optional Co-op teams remain deferred.


## 1.76 · Device check

Confirm the title-to-intro switch on physical iOS Safari, including a difficulty change that reloads the page.

## 1.84 · The aliens' conditions (2026-12-23)

Not known: how often each comes in real games (the shares on `aliens.html` are estimates), and whether a Kraal landing on the home world, now possible before any colony,
is too hard for a small realm. The limit of three encounters must be built with the third one.

## 1.83 · Smooth borders (2026-12-22)

Not seen on a real iPhone, nor in a long game with two real devices (the host tidies the land, the guests receive it as any other change).
The edge between a nation and free land is still a little rough. Wars with grey nations are still many (about 7 new ones a minute worldwide).

## 1.82 · Kings, council, victories, chronicle (2026-12-22)

Not tested on a real iPhone, nor with two real devices (two browsers on one computer). Old two-player Co-op: the guest does not see the council,
the chronicle or the goals (the host's game keeps them). Rivals has no council during play. 

**Long test games (point 14), done 2026-12-22** with `tests/longgame.mjs` (a simple bot that builds and expands, or a saved game left alone) and
`tests/wars.mjs`: about 17 games of 28 to 290 minutes on Peaceful, Easy, Normal and Hard. No page errors. The bot plays far worse than a person (300 to 400
people at 90 minutes; the owner's own saves have 30,000 to 45,000), so nothing here says how hard the game is for the owner. **Found (1, 2 and 3 were changed in 1.83, owner: "Yes"; 4 and 5 left alone, though 4 eased by itself):**
1. *Revolving-door wars:* about 9 to 11 new wars a minute worldwide (800 to 1,000 in 90 minutes on two maps), nearly all with grey nations and
   lasting some 4 minutes; two real nations stop after about 1 minute. The same in 1.80, so not new. Proposal: 10 minutes' truce
   after a peace, real wars last at least 3 minutes, no news of grey nations' wars.
2. *A rival can win by diplomacy too early:* once, after 54 minutes (warning) and 59 (win), in one of the 7 Normal and Hard games where it was watched for. Proposal: not before 2 hours of play.
3. *The council always votes for peace:* all 22 peace votes counted passed. Proposal: kings weigh their own quarrels more, so about half pass.
4. *Real nations die out:* 10 at the start, 3 to 7 after 90 minutes, 2 in the owner's save after four hours. Proposal: leave it, or let a lost
   nation's biggest colony rise again.
5. *No rival came near a science victory:* the best had 49 of 51 technologies after 280 minutes and was at war (which halts it). Proposal: leave it.

## 1.81 · Smoother and clearer (2026-12-22)

Measured in desktop Chrome on saved games (steps over 50 ms in a minute: 34 to 8 and 36 to 15 on two of them); a real iPhone was not
available. Left: `markNet` after a new road, `recomputeBuildings` in big wars, and searches in fleets of 1,500 or more haulers. A cargo between
two far nations may be drawn going straight over land or sea.

## 2.0: what is built and what was left out (published 2026-12-24)
Built and tested by themselves: geothermal, grow-light, seismograph, supply lines, warships, submarines, carriers, comets and asteroids, Space Telescope, docking stations, tugs, pulsars, the opened galaxy with the harsh worlds (floatships wait for the Lumen), light sails, Interferometer, Deep-Space Observatory, war between worlds.
Built too: the twelve visitors and what they teach (js/68, js/69), the Observatory's signals, chitin, the Matrioshka Brain and the nations' nuclear weapons (js/70).

Published with the owner's go-ahead on 2026-12-24 (v162). To roll back: commit `db1ba6c` is the last version before it (1.87.2).
Not in 2.0, or simpler than its design page: nations fire nuclear missiles only at you, not at each other; Seasteading at home; melt drills as a building; medicine from living worlds; the alien gifts are effects for the whole realm (no sky-town or Tide-lock you place by hand); the Sun's dimming doesn't change the climate; films have no sound (owner: "later").
Never tested: a real iPhone, two real devices with the 2.0 parts.
- 2.0.3, waiting for the owner: a separate window for a space station's war fleet and dock (its card is long on a phone), and whether seismographs should find ore without end (each one 2 or 3 veins every 20 minutes).
- 2.0.2: the films in multiplayer were tested with one browser playing each side, not on two real phones; whether the owner's missing films were in a multiplayer game isn't known. The new look of the visitors waits for the owner's opinion.
- 2.0.1, pads that help each other: tested on the owner's old game with goods set by the test, not in a long natural game. A mission that waits for settlers isn't helped. The pad's queue still waits behind a stuck mission, except for ordered shipments and rockets called back for them.
