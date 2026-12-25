# Testing

Part of the notes (start at `CLAUDE.md`). There is no build. The tests drive the game in Chrome with Playwright.

## Every time: the one-command check (v87)

```bash
node tests/check.mjs              # about 2 minutes; serves the repo itself, nothing else needs to be running
node tests/check.mjs --compare    # also: the last commit and your copy play the owner's latest game identically
```

`check.mjs` checks: every part of the code parses; no newer-than-ES2020 syntax (older iPhones); one version tag on
every script and `style.css`; `game.js` loads last; every file in `js/` is loaded; `docs/code-index.md` matches the
code; on a phone-sized and a desktop-sized screen the game loads with no errors, two minutes of game time run, and a
save comes back after a reload. It leaves two screenshots (`check-phone.png`, `check-desktop.png` in the system's
temporary folder): look at them whenever something visual changed. `--compare` adds `perf_eq.mjs` on
`tests/fixtures/owner-dec03.txt` (600 steps): the last commit against your working copy, which must print IDENTICAL for
any change meant to leave the game the same (speed work, moving code between parts).

**Run it before every publish, and tell the owner plainly about anything that fails**, even when your own change
didn't cause it (owner, 2026-12-03, when automatic checks on GitHub were offered: "No for now, but please do update me
if something happens"). Then run the tests that cover what you changed (the list below).

**Two test fixes in v87:** `perf_eq.mjs` waited for the page with Playwright's default check on each animation frame,
but it switches the game's animation frames off (`eq-norf`), so it waited for ever: it now checks every 500 ms, and
takes its ports from `EQ_OLD` / `EQ_NEW` (default 8766 / 8765). `r21.mjs`'s "runs slower" check read the toast at one
fixed moment, but the note comes after the first or the second 10-second window depending on how long the page took to
load; it now waits up to 15 s for it (the same happens on v86).

## Running a single test

Serve the repository folder, then run the test:

```bash
cd <repo folder> && python3 -m http.server 8765      # restart it if tests suddenly fail with "connection refused"
cd <repo folder>/tests && node r13.mjs                # run any test
```

- **Paths for your machine (v87):** every test imports Playwright and the Chrome path from `tests/pw.mjs`. Nothing
  needs editing on another machine: set `PLAYWRIGHT` (path to playwright's `index.mjs`) and `CHROME` (path to Chrome)
  if the defaults (`/opt/npm-tools/node_modules/playwright/index.mjs`, `/usr/bin/google-chrome`) don't exist there;
  without them it falls back to `npm i playwright` and Playwright's own Chromium. Tests still start Chrome with
  `--no-sandbox --use-gl=swiftshader`. (Until v86 every script had the two paths written in.)
- **Not tested so far:** real iPhone Safari (WebKit could not be installed; phone layouts were tested at phone screen
  sizes in Chrome) and real two-device multiplayer over the internet (only two tabs of one browser).
- **How a test works:** open `http://localhost:8765/?seed=42`, wait until the `#loading` element is gone, clear
  `localStorage`, reload, then in `page.evaluate`: `const G = window.__game; G.stopSaving();`, set things up, and run
  the game with `G.tick(0.05)` in a loop (each call is 0.05 s of game time). `window.__game` exports most functions;
  reach anything else with `(0, eval)('someGlobal(...)')`. Always listen for `pageerror` and print "no errors" when
  there were none.
- **Which test covers what** (all in `tests/`):
  - Regression: `long` (a long game), `ui`, `hud` (top bar at 1300, 1500, 1920 px; a slight overflow at 1500 px is
    old and known), `mob5` and `mobexp` (phone), `flow4`, `stress7`, `artgame`, `wet`.
  - Logistics: `r5rail` (a far site supplied by train), `r9` and `r9ship` (other worlds, colonies, rockets), `r10` and
    `r10b` (troop transfers), `r11` (imports), `r13` (imports across water via ports, riders, troops by boat and
    converting, trades with nations through ports), `r13b` (upgrades, where bought haulers appear, road keeping,
    roadside buildings, in-game AI road restructuring, second lanes, straight planes), `r13c` (no hauler over
    capacity), `r14` (counter-offers, envoy timing, upkeep, load and speed).
  - Diplomacy, war, walls: `r5dip`, `r5wall`, `r5a`, `r6a`.
  - **The C.A.I.S. (1.86): `r86cais`** (20 checks, `node tests/r86cais.mjs 5,8` runs some): power, allowance, permissions, mines, trade, haulers, roads, warnings, strategies, peace, surrender, the lock, pausing, the sulk, old saves.
    (`r6c` and `r37trade` stop at the start since the creative button and trade screen moved; `r13b` ends early. The same before 1.86.)
  - **Raiders (1.87): `r87raiders`** (18 checks, `node tests/r87raiders.mjs 2,5` runs some): raids, the chase, garrisons, walls, attacks, defeat, revenge, growth, paying, hiring, soldiers, settlers, the duel, saves, orders, borders. `r54raid` keeps the basics and the early events.
  - In-game AI and computers: `r6b`, `r6c` (r6c builds 27 buildings with 3 porters: slow on purpose since real loads).
  - Space: `r5pad`, `shut4`, `late4`, `ipbm4`.
  - Multiplayer over a real connection: `r17mp` (`node r17mp.mjs coop` and `rivals`): Host a game → the code → Join a
    game on a phone-sized screen with the code typed in small letters with a space → both in; then the line is cut,
    goes silent, the host reloads, the guest reloads: each time both come back by themselves. It needs a matchmaking
    server on this machine: `npm i peer`, then `node tests/peerserver.cjs` (the test passes `?ps=127.0.0.1:9000`).
  - Round 18: `r18raze` (deconstruct a fort for half, its troops march; abort a site; the C.A.I.S. warnings, verdict,
    plea and kill switch; the last-settlement warning; rocket landing chances; also `node r18raze.mjs phone`),
    `r18map` (the placement rule and greyed Confirm, a road tapped, expanded to three lanes, deleted, kept deleted,
    rebuilt; a bridge's turn-taking, troops first, upgrade, card, deconstruction; automatic-model gold prices),
    `r18market` (the market on phone and desktop sizes).
  - Round 19: `r19` (creative mode off from the bottom bar, the tutorial's porter step, the four congratulations
    wordings and only-once, Return to map after 30 s away and when the world is a dot, a saved camera in empty space
    put back on reload; phone size).
  - Round 20: `r20` (phone size: pinch far out and pan away, Map and Home bring the world back and close the panel,
    Map never returns to empty space, a game saved in deep space reopens over your land, a stuck finger is forgotten,
    blur forgets held keys, the page can't be pinch-zoomed), `r20mp` (co-op: the guest's expedition runs self-steering
    on the host without taking the host's camera, the defence toggles, warhead and a C.A.I.S. setting reach the host).
    The audits' reproduction scripts are not in the repo. Three older tests were repaired (their building spot had
    become invalid under round 18's placement rule, or their build loops were too short): `r5dip`, `r15snd`, `shut4`.
  - Round 21: `r21` (as on iOS 15 without `roundRect` and `Array.at`: every zoom draws without errors; a repeating error
    brings the lasting notice; 80 ms steps still refresh the screen and bring the "runs slower" note; a newer version
    online reloads the page exactly once; a circle of merged territories; the by-type index and site list match a full
    scan through a creative game with builds, upgrades and removals; storage full warns once).
  - Round 22: `r22` (Command → Send my game opens the page; a small game makes a short link; Copy; the link opens the
    very same game as a copy with the banner; the receiver's own save untouched; Back to my game; a broken link says so
    and doesn't loop; and with a big save as argument, `node r22.mjs <file with {k, v}>`, the file route and opening
    the file).
  - Round 23: `r23` (the friend's frozen game from `tests/fixtures/friend-freeze.txt`: it loads with its 1,788 porters;
    five routes round the coast that were "unreachable" are found in under 1 s each; a minute of play has no step over
    1.5 s and at most a few over 0.3 s, with porters moving). Suite runners must copy `tests/fixtures/` too.
  - Round 24: `r24` (on the friend's game: the faster path search gives the same paths as the old one written out in
    the test; the nearest settlement equals a look at all of them; a reused land count always equals a full one through
    a minute of shelling and building; a changed tile forces a full count; each world's building index matches a full
    scan across world swaps; the still picture of the route lines follows a new route; off-screen labels aren't drawn).
    1.59: `r159build.mjs` (Build menu: nothing locked, the best farm, rig vs cabin/camp by spare power, own price; Upgrade
    all farms, one at a time per domain). `r155dip` and `r155trade` updated (treaties on Deals; tap the amount; Everyone).
    1.58: `r158dumb.mjs` (a new map: 12 grey nations nearer you than the 10 real ones, none in diplomacy or trade, their card,
    the outline colours, wars that fizzle, a save keeps them, Peaceful). The lab `?lab=dumb`.
    1.57.1: `r1571relay.mjs [coop|rivals] [nopeer]` (as `r17mp`, with direct lines blocked so all goes through the relay;
    needs `node peerserver.cjs` and `node relayserver.cjs` (port 8883; `npm i aedes@0.51 ws`); `nopeer`: the matchmaking
    service can't be reached either). The public services themselves can't be reached from the AI's sandbox.
    1.57: `perf_planets.mjs <fixture> [planets] [port] [steps]` (adds test planets, each a copy of the home realm: ms per
    step, memory, switching, the save packed and loaded back; `PROF=1` splits home and planet steps, `CPU=1` writes
    /tmp/planets.cpuprofile); `r157planets.mjs` (against the published code on 8766: the Moon and Aries drawn the same
    after their pictures were put away, `JP="PICS.keep = 1"` forces it; colonies carry on). `r63water` now sets
    `JUMP.most = 1` for its water check (a colony's people can arrive by train a moment earlier or later in jumps).
    Tools for speed work: `perf_eq.mjs` (old vs new, prints IDENTICAL or the differences), `perf_vis.mjs` (1.56: old vs
    new pictures at several zooms; run it old against old first to see the natural noise of moving vehicles: set
    `NEWPORT=8766`), `perf_spikes.mjs` (1.56: which parts make the long steps) and `perf_bench.mjs`
    (ms per step and per frame); both take a `{k, v}` save file or a Send-my-game payload such as the fixture.
  - Round 25: `r25` (phone size: the stern question and both answers; the warning scene, paused, once per game; reopening:
    kings with 7 rivals → Murder, all allied and at war, saved first; kings2 (easy → hard); kings3 → doomed; the update
    reload plays nothing; the aliens, owed and replayed if closed, then a fresh world; the galaxy with no rival; one rival
    → Murder and one king; renaming), `r25mp` (`node r25mp.mjs coop` and `rivals`: both players see the host's scene, and
    an alien scene sends both to a fresh world). Both need `&cuttest=1` (in the scripts).
  - Round 26: `r26peace` (peace calls off an attack and sends marching troops home; a missile fired before peace lands
    without restarting the war; a total surrender stays at peace), `r26chip` (phone: the switch, no power while off,
    "stop at" with a computer, "keep silicon" with an M.C.C.S., setting a number by hand), `r26rocket` (phone: first
    rocket by itself, then only ordered ones, queued one at a time, prices by computer level, a Dyson pad occupied and
    greyed, a reusable rocket carrying a load and coming back), `r26ans` (phone: answers stay 40 s+ with reason and
    "→", logged on the panel, a tap closes one), `r26wall` (a wall across a road leaves a gap, a hauler's route and a real
    drive never step on the wall and go by a fort or gap, speed beside the wall, a new road goes by the fort, troops
    still cross), `r26def` (the wall decision for weak/even/strong, with and without a building beyond, a wave on the
    near side, held at the wall in play), `r26col` (one cabin per forest cluster where it reaches most, no second for a
    small rest, an idle cabin taken down, the nations' one mine per iron cluster), `r26gam` (the C.A.I.S.'s border line:
    forts near the border, at most two walls each).
  - Round 27: `perf_prof.mjs`, `perf_parts.mjs` (see `docs/code-map.md`); `tests/fixtures/owner-lag.txt` is the owner's game
    of 2026-11-29 (920 buildings, 114 walls, 11 planes, colonies on the Moon and Aries): use it with `perf_bench.mjs`
    and `perf_eq.mjs`.
  - Round 28: `r28road` (phone: the card's Connect to road…, the two choices, Nearest laid then greyed, Select location's
    banner, a tap outside the circle ignored, a tap near the settlement picked, Confirm, one of each, both survive a
    reload, the picked one expanded and deleted on its own), `r28imp` (the owner's Moon from `owner-lag.txt`: an import
    from Lortha to Rahquais; `node r28imp.mjs 8765` walks it (the trains there have no fuel), `node r28imp.mjs 8765 fuel`
    gives the territories wood so the trains run, and it goes by train: 25.8 s against 32.4 s walking with the published
    code on port 8766).
  - The galaxy and the smaller Moon: `r41galaxy` (`node r41galaxy.mjs` and `desk`: 1,000 stars, the whole galaxy reachable,
    star and world cards with facts and resources and no techs or aliens, worlds moving, Home closes the card), `r41moon`
    (the owner's game: every Moon building comes back on land inside the smaller rim, none sharing a tile, land shrinks in
    proportion, routes and haulers kept, a minute of play, a second load moves nothing).
  - Launch missions: `r47pads` (the owner's game, ~5 min: the megaprojects' loads as missions numbered in a row, the
    Dyson's shared by home and the Moon, the drive's by home only; every pad gets NOW and NEXT; a station added, moved up
    into NEXT (the old NEXT back to the top), a NOW mission can't be moved; ✕; ✕ on a drive load pauses it, Resume
    brings them back; Dyson loads go up with goods and stay numbered; Fly the rocket turns NOW into NEXT; a station, an
    ordinary colony ship and a big settler ship fly as a pad's NOW; AUTO supply missions; one to the Moon loaded and flown
    by a reusable rocket; v81: more reusable rockets than pads while pads wait, none while one is idle here, an idle one on
    the Moon called back instead of a new one, the switch (this world only, a half-built rocket waits, no power, on again),
    a world low on stone gets a supply mission from one with plenty after a wait and not again at once; saved and loaded; the card at phone size, dragging a queued mission
    onto NEXT and onto NOW (it stops at NEXT), Build… and Colony ship… (ordinary or big)). Superseded and removed with
    v80: `r26rocket`, `r29rocket`, `r32fab`, `r34jobs`, `r38moon`, `r39freight`. `r33mega` now pauses and resumes from
    Build…. `r5pad`, `r5show2`, `s4`, `s4b` (older one-offs) still call removed functions. `r10` ("colony ship false")
    and `ipbm4` ("aiming on moon false") print the same with the published v79 code: their colony-ship steps were
    already out of date.
  - Top bar and notices: `r49hud` (the owner's game of 2026-12-03: one top bar height at 390, 430, 1000 and 1400 px whatever
    the goods and badges say; the university closes once with one notice and doesn't flicker; same news → one card; a
    flood keeps 3 news and the answer; one news at a time on a phone, offers beside it; news closed isn't shown again at
    once; news fades; the toast above the bottom panel).
  - The university (v84): `r50uni` (the owner's game: the bill on the wheat to spare; plenty → +15%; 70% of the wheat →
    open with a smaller bonus; 30% → closed; no gold → closed; the notice once a minute; the switch: no upkeep, research
    stops, the card says so, saved, on again).
  - v102: `r65volc` (a new map's volcanoes: kinds, near the faults, slopes mountain, deposits round not on them, the start
    clear, the caldera lake; lava down the channels; the save mark; an older game: none in its land, a quake may raise one,
    saved and shaped back in on loading).
  - v99: `r64bmfilter` (the Build menu's kinds, phone and desktop: All then one per kind under the research box; one kind
    alone, locked ones included; Crafting; back on All when reopened).
  - v97: `r63water` (on `owner-lag`: the two water techs given to an older game with colonies; 25 minutes of water on the
    Moon and Aries; -- -- at home and rocket fuel in MATERIALS; recyclers; thirst; ice drills' fuel hauled to the pads'
    stores; a pad with an empty store can't fuel, with fuel it does; the pad card; melters only on polar ice; saving the
    store and the water mark; notices by kind and "Show me" not an offer. The water run into a reusable rocket needs a
    rocket docked at home: run it with `friend-rockets.txt` in place of `owner-lag.txt` to check that too.)
  - v96: `r62lab` (every lab in lab.html opens at phone size with its text and bar, no errors, never saves; your own
    save untouched; war next door with troops; two fortresses; a second territory; the university; the haze; a pad; a
    computer; nations met; crossed-out controls do nothing but say so; ×4; ⚡ an earthquake, the next age, a raider camp;
    the bug report's text and its GitHub address).
  - v95: `r61wallsave` (two fortresses and a wall: saved, still there after reopening twice). `check.mjs` now also checks
    that the save holds walls, roads, buildings, links, haulers, nations and the haze (each by name).
  - 1.68: `r168hbomb.mjs` (War lab, ~2 min: the tech's place, the Strike menu's hydrogen choices, radius 35, ground burnt
    out (≈ 4.5× a nuke's tiles), people killed, counted as 3 nukes for play style and 1 for the aliens, a silo paying 60
    uranium, a hydrogen bomber; screenshot /tmp/r168hb.png).
  - 1.67: `r167rockets.mjs` (fresh map, ~3 min: a Moon colony with only a launch pad gets its rocket; a second waits in
    orbit and lands when a landing pad goes up; an idle rocket is stored at a Moon factory and refitted one model; the
    factory card lists it; `fabMk` best / lower / wait; settler numbers; 75 s; no station round the Moon, one round Aries;
    a hand-flown rocket with settlers founds a Moon colony with the rocket tower, saved; screenshot /tmp/r167tower.png).
    `r33mega` now allows for a refit's cobalt while the drive comes down. `r47pads` fails 3 checks on the published
    1.66.1 as well (an ordinary colony ship lifting off, the card's NOW slot, dragging onto NEXT): not caused by 1.67, left.
  - 1.66: `r166ai.mjs` (the War lab: lessons per mode (none on Easy and Peaceful nor for dumb nations); rich land scores
    higher, mountains lower; on Hard about 16 new weapons a median 4 tiles from your land; more forts while rich in iron; after
    beaten waves the next waits). Fresh-map comparisons (old against new, three seeds, an hour, a passive player) were
    run by hand with a throwaway script (not kept): see `docs/decisions.md`.
  - 1.65.2: `r1652peace.mjs` (owner-dec06 on Peaceful: no nation can start a war, with you or each other; the Declare war
    button is there and you can start one; its raids are not slowed; after peace it can't be restarted by them).
  - 1.65: `r165realm.mjs` (the lab `realm`: a mood is kept; golden age +10% gold and growth; festival; triumph's glow;
    a great triumph's statue; all seven statues, never in the Build menu; the jubilee offer and its cost; a petition; the
    strike's price and its odds; deserters, on Peaceful too (1.65.1); then owner-dec06: mood and a statue with its reason survive a
    reload; 15 s of play at ×4 without errors; picture `/tmp/r165-statues.png`).
  - 1.64.2: `r1642train.mjs` (owner-dec06: a train without wood, oil or power stops; its red ! is drawn and a tap on it
    explains; with wood it runs again; picture `/tmp/r1642-train.png`).
  - 1.64.1: `r1641.mjs` (owner-dec06: the mechanized farm listed beside the mega farm when short of wood; a beaten nation
    stays at war while pressed, leaves 3 minutes after; two enemies' pockets side by side and a pocket beside shut-in free
    land give up; an attack whose front ran out moves on; a remnant founds no colony).
  - 1.64: `r164mega.mjs` (the owner's `fixtures/owner-dec06.txt`: a mechanized farm with Electronics upgrades to a mega
    farm, listed in the Build menu instead of the mechanized farm, in Upgrade all, costs 400 wood; its 28 fields grow to
    110 in an 11 x 11 square (corners too), all harvested by it; kept after a reload; pictures `/tmp/r164-*.png`).
  - 1.62.1 and 1.63: `r1621.mjs` (a friend's game `fixtures/friend-yossi-dec13.txt`: 84 taps on the pictures of 12 towns
    that have a road beside them all pick the town (on 1.62, 66 picked the road); a nation's 51 old pockets stay at peace
    and give up when a war with it starts; a war that starts and ends before any check: the peace hands its 18 pockets
    over; a third nation's 17 pockets, at peace all along, stay).
  - 1.62: `r162war.mjs` (owner-dec06: their pocket in your land and yours in theirs change hands; kept at peace and with
    something built, given up once it goes; the check's time; a new vassal makes peace with your friend, keeps fighting
    your enemy alongside you, may start wars only on your enemies, makes peace when you do, never fights you again); (1.63: its
    peace step now expects the peace to hand the pocket over);
    `r162peace.mjs` (co-op, local peer server: the friend asks peace from a window left open while the game reloaded:
    host and friend both at peace; it passes on 1.61 too). `r58surr` now looks for "Offer your surrender…" in the Make
    peace window (it moved there in 1.55, and the test had failed since); `r59rivsurr` keeps the update notice away.
  - 1.61.1: `r1611name.mjs` (co-op, local peer server: the friend opens the flag window, the game reloads under it, the
    friend renames, picks a sign and colour and taps Save: the host has all three and the friend keeps them; the host
    renames back: the friend sees it).
  - 1.61: `r161coop.mjs` (the owner's co-op save `fixtures/owner-coop-dec13.txt`: thirsty Ixrahis on the Moon is sent
    water and lives, its givers still do well, a station in empty Yrkaothia gets goods from its Moon neighbours; a host
    and a friend page: slim updates under 400 KB copied in a few ms, full ones now and then, stocks the same, no errors).
  - 1.60: `r160world.mjs` (no haze, every nation known, nations still to find you; level 0: zoom and pan stay on the
    world, the Map button skips space; a telescope opens space and the Map button goes on). `r44scope` now expects the
    level-0 floor above the solar system's zoom. **`r60explore` was removed** (the haze is gone); `r155cmd` now prints
    `hazeSpot: null`.
  - v94 (removed in 1.60): `r60explore` (a new map in the haze, nobody met; Explore and its bar; tapping an unknown nation says to explore;
    across water needs a port; a party over land: its price, used up, a band explored; costs by ground; "You have
    discovered"; then tradeable; nations find you in time; at war means known; saved and loaded; an older save: fully
    explored, everyone known; fully explored: congratulations, no Explore button, everyone met; the Moon through a
    Telescope: grey, nameless; none without one). The tests that need nations met from the start (`flow2`, `flow6`,
    `mob`, `r37trade`, `r48peace`, `r13b`, `r14`, `r5show2`, `r6a`, `r26ans`, `s2`, `r30`, `stress7`, `r5dip`, `s6b`) call
    `window.__game.knowAll()` after `stopSaving()`. Found already failing before v94 (left as they were): `mob` and
    `r5show2` (their launch-pad set-up no longer finds a spot: "Cannot read properties of null (reading 'site')").
  - v93: `r58surr` (the panel's two buttons; a strong enemy's counter, its own counter acceptable, handing over goods,
    soldiers and a 30-tile strip that isn't land to win back, the peace that follows; accepting a counter from its notice;
    a tributary paying, stopping and the war that may follow; a nation that stops paying you and the war question; a
    vassal state, asking too early and then becoming a protectorate; their total surrender: the choice, Set your terms,
    applied once only; the window on a phone with every section, the total-surrender warning; a far territory hidden
    (never the front line), concealed in a total surrender, found within a minute (cheated, war) and after two hours
    (surprise, opinion up), dealings giving you away; saving; giving everything: game over and the banner), `r59rivsurr`
    (Rivals, two tabs: the friend surrenders gold, a 20-tile strip and a tributary; the host accepts; gold, land and peace
    in both games; the tribute paid; stopping it asks the host about war; the friend's total surrender, the host annexes
    every territory, the friend has lost). `r56dip` now pins the chance in its "a winning enemy offers" step (it failed
    about one run in eight) and looks for "vassal state".
  - v92: `r57rivprot` (Rivals, two tabs: the host offers protection, the friend agrees, both games hold it; the friend's
    tax reaches the host; a call for aid offers send / wait / refuse; breaking free ends it in both).
  - v90: `r55age` (15% more room per age for you and a nation, the new-age notice, the age's picture used once made,
    pictures of one town in three ages), `r56dip` (the panel's new options; a defence pact drawing you into a war; a
    guarantee; an embargo blocking trade; denouncing weighted by popularity; a gift; a technology swap; a nation giving way
    to a demand and a strong one refusing; a nation's demand of you; protectorate conditions, mild terms accepted and harsh
    refused, forbidden buildings, the tax, calls for aid (wait twice, then not), refusing ends it, harsher terms likelier to
    rebel, saved; a winning enemy making you its protectorate, your tax, the warning before defying it). `r36uni` updated
    (it fills the realm to its room before comparing research rates, and completes Electricity before measuring
    Refrigeration's storage, since a new age now adds room).
  - v89: `r52notes` (news 8 s on screen then a 4 s fade; on a phone the card behind waits; answers after 15 s; offers stay),
    `r53help` (red ! marks without changing the top bar's height, the ★ suggested pick,
    learning by doing and its head starts surviving a save), `r54raid` (ten nations; a raider camp pitches outside the
    border, is paid off; camps saved (the raids themselves: `r87raiders`, 1.87);
    they outlast Gunpowder (1.87.2); the merchant, ruins and royal wedding events and their buttons). `r49hud` updated (it runs 3 s of
    the game before the university check, and checks the new 8 + 4 s fade). **Speed tools:** `perf_prof.mjs`,
    `perf_parts.mjs` and `perf_bench.mjs` now wait for loading with `polling: 500` (they hung with the frame loop off).
    Ad hoc measurements this round (not kept as tests): a two-hour forward run of `owner-dec06.txt`, 600 extra porters and
    a shelling war, and the game on a 4× slower CPU in real time with taps and zooms.
  - Choosing research and the tech tree (v88): `r51pick` (desktop and phone: nothing picked for you and no points pile
    up; choosing starts it, a second choice is lined up; the current one can't be swapped; at most 3 lined up and the
    card says the line is full; a tech needing a lined-up one can be lined up, taking one out takes out what needs it;
    far-off techs say what they need; finishing starts the next; with none, the "Choose your next research" notice;
    university techs can't start without one; the line survives a save; multiplayer orders; the research box opens the
    tree with all 48; the card's Research this starts it; Escape closes). `r36uni` was updated for choosing (Mechanics is
    chosen once the university exists; a closed university pauses research, keeping it).
  - Peace: `r48peace` (the owner's game: peace made; a boxed-in, hostile nation doesn't declare war for 200 thinks; after
    5 minutes it may; at peace no march to take back a captured fortress).
  - The climate: `r46climate` (the owner's game, ~6 min: an old game keeps its map and starts in spring; the badge; weather
    on home and Aries, none on the Moon, the same after a reload; winter in the north, wheat by band, farms' factors, snow
    slowing haulers, frozen ports, attacks in snow, nations' harvest; a quake makes repair sites, roads close, haulers and the
    crew mend it, a repair given up keeps its building; a volcano's lava, rock and ash; a flood; a wildfire and troops; a
    drought; a meteor's crater on the Moon; a solar storm and shielding; Aries' dust storm; none on Peaceful; every event;
    the granary; the techs; saved and loaded: lava, crater and season back; the forecast; then a new map: deserts in the dry
    belts, rainforest to tundra, a start outside rainforest, taiga and tundra).
  - The alien encounters: `r45aliens` (the owner's game: the Vel'Shari's conditions and the hour; arrival scene, the envoy on
    your land, his panel by a tap; cheap rare goods; hover-porters at work; star charts; timber delivered; haggling
    remembered; information; the Whatchamacallit only at full trust without haggling; a nuke after the promise sends them
    away; the warning odds with an observatory; the Kraal land (scene), spread and eat your land, the badge; saved and
    loaded mid-swarm; troops kill the queen-hive; the swarm dies off; the encounter ends). About 6 minutes.
  - The telescope: `r44scope` (phone: level 0 holds zoom and pan to the solar system; Optics, the telescope built, level 1;
    a second refused; each upgrade in turn to level 5; 700 stars at level 2). `r41galaxy` sets the level to 5 first.
  - The tech tree: `r43tree` (techs.html at desktop and phone sizes: nodes by colour, a card opens on a tap, a link in it
    opens another, a tap outside and ✕ close it, an alien tab shows its own tree with its lines). The 252 pictures were
    checked by eye in contact sheets (the tool fails if a picture is missing).
  - The opening: `r42intro` (`node r42intro.mjs` and `desk`, ~3 min: plays on a first visit, the tutorial waits, out at
    the whole galaxy, the game paused, over: the tutorial's offer and the seen mark; a saved game gets it once and ends on
    the whole Earth; the next opening has none; a creative world: the opening first, then the kings).
  - Freight between worlds: `r39freight` (the owner's game: an empty freight pad at home gets a reusable rocket from the
    factory, no more rockets than freight pads; a Moon rocket waits when nothing is short, flies home with stone when home
    is short, straight to Aries when Aries is (a landing pad is put on Aries for it), on the Moon-to-Aries trip time).
  - Chips from the factory: `r40chips` (chips wait in the yard, a hauler brings them to stock, a full yard stops the
    factory, the card says so). `r26chip`'s "stop at" now also counts chips still in the yard.
  - One-way rockets on every world: `r38moon` (the owner's Moon from `owner-lag.txt`: the pad card's switch and colony
    ships, no station button; a factory there makes a one-way rocket and a hauler brings it; fuelled; flown by hand with
    home in its navigation; a colony ship to Aries on the Moon-to-Aries trip).
  - Round 30 part 7: `r37trade` (phone: prices rise when scarcer; the gold opens the screen; a proposal by courier, gold at
    the market price accepted and carried; a fair swap accepted, a poor one refused; wary: swap refused, gold taken;
    gouging at war with all others; no trade at war; Everyone: a courier each, each its own price, Accept; a standing
    order waits while you have plenty, delivers when low, then waits; survives a reload; cancel; a nation proposes one).
    `r18market` was removed (the old market is gone). `r12riv`, `r14`, `r26ans`, `r5dip` now use `tradePropose` / the
    trade screen; `r36uni` checks the proportional upkeep.
  - Round 30 part 6: `r36uni` (costs 2.5×; the gate; no university → nothing past the middle ages and the bar says so;
    one university only; upkeep 2 gold + 3 wheat; it closes without gold and reopens; +15%; Railways unlock stations;
    Refrigeration; Radio makes a message; old saves keep their techs). Tests whose tech lists named Steam for rail now
    add Mechanics and Railways: `flow4`, `r5rail`, `r5wall`, `r6b`, `r9`.
  - Round 30 part 5: `r35nav` (phone: no menu without a computer; with one: countdown 10, orbit and the Moon lit, Aries
    greyed, the engine refused while counting, pick the Moon, GO with the engine still off, the player starts it, the
    menu steps aside, the Moon still in reach after burning fuel).
  - Round 30 part 4: `r33mega` (pause keeps it half built with its power and frees the pad; resume; cancel asks, then the
    blast, then gone with nothing back; a finished drive: self-destruct only without reusable rockets, bring it down for
    half with them), `r34jobs` (phone: three jobs in order, ↑, ✕, the first goes with the fuelled rocket, Fly the rocket
    offered while a job waits, a Dyson load and a station take turns, OCCUPIED without greying, Launch / Freight switch,
    freight asks and sends the rocket back to the factory).
  - Round 30 part 3: `r32fab` (phone: no factory, no rocket; the factory builds a pad's first rocket and a hauler brings
    it; Make one; a spare waits at the factory; a reusable one is made and towed; the pad card sells nothing; a Dyson pad
    is OCCUPIED and its load goes up on a factory rocket). Tests that need rockets now build a factory and a reactor:
    `r10` (also given 1,000 s to finish both megaprojects), `r26rocket` (waits instead of fixed times), `r29rocket`.
  - Round 30 part 2: `r31friend` (the friend's 4,000-hauler game: a forced C.A.I.S. road relay keeps every step under
    1 s (2.7 s on v47); 501 planes drawn zoomed out quickly). Pass a port to run it against the published code.
  - Round 30 part 1: `r30` (phone: one button per bridge end, the first end lays the deck road, then only the other end is
    offered and connects on its own; Request train moves a spare train over along connected lines and says why when none can
    be spared; a courier decides on arrival and answers on return; with a computer the message is instant and the reply
    takes 4 s; the panel shows it in progress).
  - Round 29: `r29rocket` (phone: no extra buttons before pausing; pausing returns the load and shows the paused menu;
    the one-way rocket goes first and the reusable one goes back on; the goods menu; the spot; "Are you sure?"; the
    rocket gone; a new Moon colony with a hold of wheat plus half the price and one farm; a second one joins it with no
    second farm; a freighter run is planned full).
  - After round 28: `r29save` (two tabs of one game: the older stops saving with the notice, the newer's game stays saved,
    Reload hands the save back; a road out to a building widened to a highway stays one after a reload).
  - Round 17 fixes: `r17fix` (one territory: no "shipped in" wording; upgrades of parked haulers and of one walking in
    empty to load; Connect to road far away and greyed; Request porter across a sea route; importing to buy a hauler
    and to hire troops). It runs about 5 minutes: the imports are carried by a few slow haulers.
  - Multiplayer: `r7mp` (run as `node r7mp.mjs coop`), `r12riv` (Rivals: the second player's farms, research,
    expansion, wars, losing land, trades, reload). `r7mp2` needs a real internet connection and fails offline.
  - Music (1.70): `r170music` (~5 min: starts off; the theme first in a new world and playing; the 19 songs served; each
    mood's songs; no repeat in 1,800 picks; later-game songs; the first war, triumph, war's end, loss, aliens (once), a
    battle in space and Frostfield joining the battles; no song fits → backup; 1.70.1: on its turn the game's own piece; backup music in six songs' styles; a song
    that can't load → backup; the marks saved; Music off). It replaced `r169music` (removed), described next:
  - Music (1.69, removed in 1.70): `r169music` (~10 min: starts off, no effects fetched, the button says Music on, every mood in every
    age written and recorded without long silence (and how long that takes), the conductor's moods (peace, war, an epic
    battle after 20 s, space zoomed out, a golden age after a long peace but not after a recent war), the owner's five
    songs served and one playing through the player, Music off stops it). `node r169music.mjs 8765 wav` also saves each
    piece as /tmp/r169-<mood>-<age>.pcm (32 kHz stereo) for listening.
  - Sound (**effects switched off since 1.69**; these tests now fail by design): `r15snd` (starts muted, the mute button, the zoom fade, a moving porter's loop, a nations' battle on and off
    screen, a builder's tap sequence, taps ignored when zoomed out), `phone_mute` (the speaker button on a phone
    screen). Chrome is started with `--autoplay-policy=no-user-gesture-required` for these. Nobody has listened to
    the result: tests check volumes and which clip plays, not how it sounds.
  - Tutorial: `r16tut` (offered on a fresh visit, pauses single player, every core step and its ring, Back, the
    Advanced part, skip asks and can be cancelled, the game runs again after skipping, the 📖 button restarts from
    step 1, "No thanks" closes at once). Run `node r16tut.mjs` and `node r16tut.mjs phone`. It must start with a fresh
    browser (no saved game), because a saved game skips the offer.
  - Saving: `r5save`. Other files are older one-off checks.
  - Round 25 changed how tests switch creative mode on: call `debugOn()` (`toggleDebug()` now opens the warning first);
    `r6c` and `mob5` tap the button, so they press "Do it anyway" and wait for the scene to end. `r7a` (old one-off) fails
    at the colony step on the published v38 code too: its pad isn't finished in time (timing-dependent), not a new bug.
- **Timing:** tests give the game a fixed amount of time. Since real loads, building takes longer, and some loops were
  lengthened. An error like "Cannot read properties of undefined" right after a build loop usually means the building
  wasn't finished in time. Check that before assuming a bug.
- v104: `r104porters.mjs <save> [seconds]` (the old and the new porter ways on the same saved game with the same random
  numbers: goods delivered, loaded and empty driving, idle time, sites waiting, full yards, step time; `ORDER=new,old`
  to swap the order, `EVERY=` to try another dispatcher pace); `r104storage.mjs` (a lumber yard and its two upgrades,
  a full store stopping a cabin and its card, Sell excess: lots shipped and paid, the price moving, the switch and pile
  saved, the resource card and its button).
- 1.55 (v109): `r155top.mjs` (the top bar's height at four widths, icons only), `r155build.mjs` (one-line research, short lines, ⓘ, no upgrades listed), `r155cards.mjs` (🗑, ⋯, switches, buy button, per building), `r155cmd.mjs` (Command menu, ☰ menu, Next domain, the Attack / Talk choice and the battle taps, Strike, a haze tap exploring), `r155dip.mjs` (tabs, reasons, chances, agreed treaties and ✕, Make peace and Treaties windows), `r155trade.mjs` (Buy / Sell, a standing deal, Sell what won't fit, a promise pausing a deal and refusing new ones, the switches saved, the swap view). `r16tut`, `r18raze`, `r50uni`, `r105updates` were updated for the moved buttons.
- 1.54.3 (v108): `r1543.mjs` (research picks itself on a new game with no Choose notice; porters the old way before Radio and the dispatcher's after, with the 📻 notice; the tree's Auto / I choose switch; I choose leaves nothing picked and asks; saved; back to Auto picks again). `r51pick.mjs` now switches to I choose first (it tests choosing). `r104porters.mjs` forces each way with `PORTER_MODE`.
- v105: `r105updates.mjs` (the update log newest first back to version 1, 📖 and 📜 side by side with their tips, the notice for a player who missed three updates, none the second time, none for a new player, this update only for a player who had a save).

## The Map Conquest decisions, first part (1.71)
- `tests/r171.mjs` (~1 min): the event log (logged, counted, listed, saved), every sound effect plays and the music sits
  under them, an inland reactor refused for the coast, an H-bomb's crater and bare trees that pass, a tip shows once, the
  Build menu keeps its section, the lighter top bar zoomed out, the colony scene once with Shower.
- `tests/r42intro.mjs` was rewritten: the opening on every new world, no tutorial offer after it, a saved game opens
  without it, a creative world gets the kings, a new map plays it again. `tests/r16tut.mjs` starts the tutorial by hand
  (it is only in the menu now). `tests/r64bmfilter.mjs` brought up to date (1.59's hidden kinds; 1.71's remembered kind).
  `tests/r170music.mjs` counts 20 songs.
- The title screen was checked with a script (phone and desktop; New game → the opening → a double tap → Skip; Continue
  flies down; no errors), not yet a test in `tests/`. Test pages need `?titletest` to see the title.

## The owner's answers (1.72)
- `tests/r172.mjs` (~2 min): the first goals one by one with their gifts (`?objtest`), the reveal (`?revealtest`), the
  simplified view's switch, crater land (nobody's, ×7 / ×4), troop bars, a town ring and a lively town (pictures in /tmp),
  ⌨ Controls, a direct sailing in the links lab (a third territory, a chain of two sea routes; the boat goes home after
  90 s), the name on the title and the page.
- New URL switches for tests: `?objtest` (the first goals in a Playwright browser), `?revealtest` (the reveal).
- 1.72.1: `tests/r172.mjs` also builds an inland reactor in the links lab: stopped without water, a notice, then a port and porters bring sea water and it runs; `tests/r171.mjs` now checks an inland reactor may be built.

## 1.73 checks
Serve the root locally on port 8800 and run `node tests/yossi.mjs` (or set GAME_URL to a local root with trailing slash). Uses pw.mjs. Covers no-chip farm fallback, manual tier, queue and Mega Farm preference in the save, difficulty gates, border ordering and finder. Also run tests/check.mjs as usual. On a shoreline check that close placement fails, adjacent catch areas never count a tile twice, and haulers collect food. For multiplayer use two same-origin tabs with tr=bc in both modes and verify the guest cannot resume. Compare attacks with an identical random stream and starting state to check iteration order.

## 1.74 · Contract Vault (2026-12-20)

Serve locally on port 8765 and run `node tests/contracts.mjs`. Checks both viewport sizes with a seeded
envoy, including renewal and dismissal, hostile wave damage, charter site selection, Moon landing, invalid
orders, shipment timing and charges, troop conservation, failed delivery, saves and the Alien encounters lab.
For a manual check open ?lab=aliens, start, tap ⚡ to call the trader, then ⚡ and Contract Vault.

## 1.75 · Open Multiplayer (2026-12-20)

With Python websockets installed, run `python tests/room-server.py` and `python -m http.server 8765` in
separate terminals, then `node tests/rooms.mjs`. Uses real PeerJS data channels with loopback signalling,
a local STUN binding responder and MQTT directory. Browser contexts have distinct storage. The AI timer
is advanced in the test. Also run `node tests/check.mjs`. On phones try steps 9–10 of the iPhone checklist.


## Music (1.76)

Serve the repository at http://127.0.0.1:8765/ or set GAME_URL to a server root with trailing slash. Run `node tests/music.mjs` with the usual Playwright settings. Tests cover the 90/10 boundary, simulated track end, real media playback, intro, mute, Continue and a new difficulty with desktop and touch input.


## 1.77 · Battle Lock and cut-off territory (2026-12-21)

Serve the game on port 8765 and run node tests/battle.mjs for desktop and touch. Run r162war, r1621 and r1641 with the saved games for both ownership directions, peace and mixed pockets. The older tests now use a fortress for protected land and check the 1.73 farm tier switch.


## 1.77.1 · Alien cutscenes (2026-12-21)

Serve on port 8765 or set GAME_URL. Run node tests/cinema.mjs with Playwright. Inspect /tmp/cine-* for each shot at 1200×720 and 390×844. The link test advances to the end to check the title callback.

## 1.78 · Water and emergency power

Serve the repository root on port 8765 and run `node tests/water.mjs` (or set GAME_URL with a trailing slash). Checks Earth and a controlled Moon layout, research rates, station demand, range, fuel, emergency power, ice production and restart after simulated delivery.

## 1.84 · The aliens' conditions (2026-12-23)

`node tests/r45aliens.mjs` (port 8765, on the packed files: **pack first**): the lower thresholds, the hint at the fourth nuke, five nukes, Peaceful.

## 1.83 · Smooth borders (2026-12-22)

`node tests/r183.mjs` (port 8765; `packed` for the players' files): scraps, spikes, holes, what stays, your attack's front, truce, shortest war, goals you
choose, no early rival bloc.

## 1.82 · Kings, council, victories, chronicle (2026-12-22)

`node tests/r182.mjs` (serve on port 8765; add `packed` to test the files players get): kings, succession, memories, council, victories, rivals, the round's
judging, goals, chronicle, save and load, the lab. `node tests/r182mp.mjs` (needs `tests/room-server.py` too): two players hold the same
standing and are told once who won. By hand: `./?lab=council`, ⚡.
`node tests/longgame.mjs <minutes> <seed or fixture:name> <mode>`: a bot plays and writes down how everyone grows; `node tests/wars.mjs 8765 <seeds>` counts wars.
`tests/battle.mjs` fails about one run in four on 1.81 and 1.82 alike (the lock is gone before the test reads it): run it again.

## 1.81 · Smoother and clearer (2026-12-22)

`node tests/r181.mjs` (serve on port 8765): the bar once a second, names, badges and notices on a phone, the third camp, the university
goal, and that searches and scans done in slices give the same answers. `tests/check.mjs` now also fails when `play/` was not packed after a
change, when a name is declared twice, and when the notes don't name the current version. `perf_eq.mjs` / `--compare` against a version before
1.81 shows differences by design: the nations' round draws its random numbers in another order.

For the arrival films, serve port 8765 and run `node tests/films.mjs [ids]`: every film at phone and computer size plays, ends, frees its memory and returns to the title; Low Power Mode, a turned phone and a missing film. Stills in /tmp/film_*.png. Needs Google Chrome (MP4).

## Trackside trains · 1.85
Serve the repository on port 8766 and run `node tests/trackside.mjs`. Creates a Moon colony and checks insufficient stock, porter capacity, exact charges, a second train and rider waiting, the saved countdown, electric refit and movement after reopening.

## 2.0 (js/60 to js/70)
`r2ground`, `r2supply`, `r2navy`, `r2sky`, `r2sky2`, `r2stars`, `r2look`, `r2orbit`, `r2visits [shots]`, `r2brain`: one part each (`PORT=` picks the server). `r2labs`: the three new labs, every trigger. `r2coop`: visitors, fleets and the Brain for the friend, and the friend's orders.
`r2late [fixture]`: an old save with every technology and willing visitors, 50 minutes, a reload in the middle. Old failures that 1.87.2 has too: `r168hbomb` (1), `r33mega` (4), `r172` (2), `r157planets`, `r104storage`, `r182mp`, the lab "flight" in `r62lab`. `r165realm` and `r161coop` need an idle computer.
`r2films`: every alien film plays in the packed game and the visitor's window opens after it.
`r204`: the "Dock and fleet" window, seismographs that run out, one notice less (2.0.4).
`r203`: the bugs found in the check of 2.0 (2.0.3). `r2monkey [rounds] [seed]`: random choices, orders, taps and worlds in the three 2.0 labs; run it after any change to js/60 to js/72.
`r202`: visitors' landing places, films (host, friend, tried again), wars under one ruler, rockets seen on every world, four old saves (2.0.2).
`r2share`: a pad short of something (2.0.1), on the owner's game with goods set by the test.
