# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `fflate.min.js` | 2 |  |
| 2 | `js/01-config.js` | 694 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 3 | `js/02-helpers-sprites.js` | 1811 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 4 | `js/03-world-mapgen.js` | 514 | World state (the game object, tile arrays); map generation; wheat fields. |
| 5 | `js/04-territory.js` | 377 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 6 | `js/05-nations.js` | 1132 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 7 | `js/06-diplomacy.js` | 815 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 8 | `js/07-trade.js` | 955 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 9 | `js/08-roads-paths.js` | 1359 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 10 | `js/09-settlements-buildings.js` | 486 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 11 | `js/10-logistics-imports.js` | 911 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 12 | `js/11-research.js` | 332 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 13 | `js/12-bridges.js` | 407 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 14 | `js/13-expand-military-walls.js` | 1416 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 15 | `js/14-fleet-porters.js` | 1645 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 16 | `js/15-raze.js` | 300 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 17 | `js/16-tick-save.js` | 767 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 18 | `js/17-render.js` | 873 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 19 | `js/18-solar-system.js` | 1724 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 20 | `js/19-megaprojects-missiles.js` | 559 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 21 | `js/20-worlds.js` | 541 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 22 | `js/21-space.js` | 1867 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 23 | `js/22-input-camera.js` | 671 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 24 | `js/23-hud-menus-cards.js` | 538 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 25 | `js/24-computing-cais.js` | 828 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 26 | `js/25-sound.js` | 205 | Sound (the owner's recordings). |
| 27 | `js/26-galaxy.js` | 844 | The galaxy (GAL). |
| 28 | `js/27-cutscenes.js` | 1959 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 29 | `js/28-aliens.js` | 966 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 30 | `js/29-climate.js` | 1937 | Climate, seasons, weather, disasters and events. |
| 31 | `js/30-tutorial.js` | 159 | The tutorial. |
| 32 | `js/31-notices-hud.js` | 749 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 33 | `js/32-multiplayer.js` | 986 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 34 | `js/33-tech-tree.js` | 210 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 35 | `js/34-raiders-events.js` | 55 | The realm's age, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. (Raiders: js/59-raiders.js.) |
| 36 | `js/35-age-styles.js` | 150 | Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match. |
| 37 | `js/36-protectorates-diplomacy.js` | 701 | More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates. |
| 38 | `js/37-surrender.js` | 654 | Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory. |
| 39 | `js/38-explore.js` | 268 | Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds. |
| 40 | `js/39-labs.js` | 403 | The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one). |
| 41 | `js/40-water.js` | 314 | Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them. |
| 42 | `js/41-dispatch.js` | 386 | Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up. |
| 43 | `js/42-storage-sales.js` | 200 | Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card. |
| 44 | `js/43-updates.js` | 224 | The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update. |
| 45 | `js/44-relay.js` | 157 |  |
| 46 | `js/45-realm.js` | 425 | Your people: a hidden mood in each territory, and the realm's events (golden ages, triumphs, festivals, statues, strikes and the like). |
| 47 | `js/46-music.js` | 815 | Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments. |
| 48 | `js/47-objectives.js` | 86 | The first goals: the controls open one by one as the player reaches them (2026-12-17) |
| 49 | `js/48-yossi.js` | 143 |  |
| 50 | `js/49-contracts.js` | 215 |  |
| 51 | `js/50-lobby.js` | 139 |  |
| 52 | `js/51-rooms.js` | 530 |  |
| 53 | `js/52-sync.js` | 133 |  |
| 54 | `js/53-setup.js` | 128 |  |
| 55 | `js/54-goals.js` | 137 | Celebrations (the banner with confetti), and the goal to build the university (1.81). |
| 56 | `js/55-kings.js` | 204 | Kings with faces: each nation's king and his sons, what he remembers of you and of the other kings, his portrait (1.82). |
| 57 | `js/56-council.js` | 399 | Ways to win (conquest, science, diplomacy), the race with the rivals, the World Council, joint studies, and who won a multiplayer round (1.82). |
| 58 | `js/57-chronicle.js` | 161 | The realm's chronicle: a book that writes itself as you play, a chapter for each age, with an epilogue (1.82). |
| 59 | `js/58-cais-command.js` | 347 | The C.A.I.S. beyond the economy (1.86): early warning, war command and its strategies, seeking peace, diplomacy, and its sulks. |
| 60 | `js/59-raiders.js` | 855 | Raiders (1.87): warlords with a name, a face and a memory; raids that ride over the map, go round or through walls, and carry the loot home; paying, hiring, recruiting and settling them. |
| 61 | `js/60-ground.js` | 177 | 2.0: what comes out of the ground: geothermal plants, grow-light farms, seismographs. |
| 62 | `js/61-supply.js` | 142 | 2.0: supply lines (Military Logistics): armies far from home need the way behind them open. |
| 63 | `js/62-navy.js` | 499 | 2.0: warships and submarines: guard your sea routes, close an enemy's port, cover a landing. |
| 64 | `js/63-sky.js` | 152 | 2.0: fighters that hold the sky round every airport, and carriers that take that sky to sea. |
| 65 | `js/64-visitors.js` | 339 | 2.0: comets and asteroids that really fly by, the Space Telescope, docking stations, comet tugs, pulsar navigation. |
| 66 | `js/65-starworlds.js` | 345 | 2.0: the opened galaxy: worlds of other stars as places to settle, starships, harsh worlds and their technologies, planets that sleep. |
| 67 | `js/66-farlook.js` | 110 | 2.0: light sails, the Interferometer (maps of worlds nobody has visited), the Deep-Space Observatory. |
| 68 | `js/67-orbit.js` | 190 | 2.0: war between worlds: cruisers and landers, the battle for an orbit, holding it, landing from it. |
| 69 | `js/68-visits.js` | 323 | 2.0: the twelve visitors: when each comes, what it does, what you can do, and what it teaches you. |
| 70 | `js/69-visit-art.js` | 120 | 2.0: how the twelve visitors look on the map (flat pictures like the game's own), and the dark that comes with the Leviathan. |
| 71 | `js/70-brain.js` | 98 | 2.0: the Matrioshka Brain (four shells round your Sun, and "that was only a thought"), and nuclear weapons in the hands of other nations. |
| 72 | `js/71-share.js` | 155 | A launch pad (or rocket factory) that is short of something: another of your pads takes the job over, or your other territories and worlds send the goods. |
| 73 | `js/72-rockets.js` | 81 | 2.0.2: every rocket seen leaving its pad, flying between the worlds, and coming down; from home and from any other world. |
| 74 | `game.js` | 205 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

## 1. `fflate.min.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`fflate.min.js`: 

## 2. `js/01-config.js`

Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds).

**Sections**

- line 5: older phones: stand-ins for a few newer browser features (iPhones before iOS 16 lack them)
- line 36: CONFIG — all tuning numbers live here
- line 604: storage buildings (v104, owner 2026-12-09: "storage buildings for each resource which expands the storage

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/01-config.js`: `CFG` 38 · `STORE_LVL` 610 · `STORE_BLD` 611 · `STORE_WORD` 624 · `BLD_SHORT` 635 · `SELL` 693

## 3. `js/02-helpers-sprites.js`

Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.

**Sections**

- line 6: small helpers
- line 84: sprites (same item models as the concept art)
- line 86: little front-on buildings, reused to draw settlements at each level
- line 1458: airless worlds: haulers in space gear
- line 1641: v104: storage buildings (one drawing each; the larger levels wear a badge of 2 or 3 gold bars)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `K` 706 · `lvlBadge` 1653 · `STB` 1656 · `stFig` 1660 · `STATUE_SHAPES` 1663 · `SVG` 1724 · `SPR` 1724 · `DEP_SPRITE` 1739 · `DEP_RES` 1740 · `DEP_KINDS` 1741 · `DEP_COLOR` 1742 · `BLD_CODE` 1743 · `BLD_COLOR` 1746 · `bldVer` 1751 · `bldMaps` 1752 · `buildingAt` 1753 · `siteKey` 1764 · `siteArr` 1764 · `siteBlds` 1765 · `typeVer` 1773 · `byTypeArr` 1773 · `byTypeIdx` 1774 · `NO_BLDS` 1774 · `byType` 1775 · `byTypes` 1789 · `ladderSteps` 1797 · `RES_ICON` 1809 · `RESOURCES` 1810

## 4. `js/03-world-mapgen.js`

World state (the game object, tile arrays); map generation; wheat fields.

**Sections**

- line 6: world state
- line 196: map generation
- line 376: wheat fields: a farm turns the plain land around it into fields

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/03-world-mapgen.js`: `OCEAN` 8 · `GRASS` 8 · `BIOME_NAME` 9 · `BIOME_KEY` 10 · `params` 12 · `SHARED` 16 · `LAB_ID` 17 · `SAVE_KEY` 18 · `SAVE_V` 19 · `SAVE_PACK_AT` 23 · `packSave` 24 · `unpackSave` 35 · `readSave` 46 · `SAVED` 47 · `TAB_KEY` 51 · `TAB_ID` 51 · `tabLost` 53 · `tabOwnsSave` 54 · `SEED` 64 · `RESUME` 65 · `worldOptions` 68 · `mapScale` 80 · `W` 81 · `H` 81 · `rng` 83 · `DIRS4` 84 · `DIRS8` 85 · `idx` 86 · `inb` 87 · `elev` 89 · `moist` 89 · `CLIM_NEW` 92 · `v` 92 · `VOLC_NEW` 95 · `v` 95 · `DUMB_NEW` 98 · `v` 98 · `VEG` 99 · `oceanDist` 100 · `iceT` 101 · `biome` 102 · `isLand` 103 · `DISK` 104 · `DISK_R0` 105 · `landmass` 106 · `owner` 107 · `depositOf` 108 · `building` 109 · `aiOf` 110 · `deposits` 111 · `seaLevel` 112 · `mtnLevel` 112 · `spawn` 113 · `capitalTile` 114 · `game` 116 · `BattleFront` 160 · `frontier` 193 · `generateTerrain` 198 · `terrainFinish` 261 · `chooseSpawn` 298 · `chooseSpawnAnywhere` 321 · `growBlob` 337 · `addDeposit` 359 · `oilKnown` 368 · `uraniumKnown` 369 · `techKnown` 370 · `resKnown` 371 · `depVisible` 372 · `hasDep` 373 · `isField` 374 · `sowFields` 380 · `SOW_EVERY` 406 · `DESERT_WHEAT` 407 · `stepSowing` 408 · `unsowFields` 425 · `generateWorld` 432

## 5. `js/04-territory.js`

Territory layers; your territories (split, merge, insignia, people, land, power, handing land over).

**Sections**

- line 6: territory layers
- line 8: Two 1-px-per-tile layers: a flat tint for every owned tile, and the border
- line 34: each domain's insignia: a colour (its land on the map) and a sign (its flag)
- line 218: countries: every separate piece of your territory is a country with its own

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/04-territory.js`: `makeLayer` 12 · `markDirty` 19 · `flushLayer` 24 · `fillLayer` 29 · `borderLayer` 29 · `PIXEL_BORDER_BELOW` 30 · `COL` 31 · `DOMAIN_COLORS` 35 · `DOMAIN_SIGNS` 36 · `domHex` 50 · `hexRGB` 51 · `signGold` 52 · `flagSVG` 53 · `domCol` 57 · `domainRGB` 58 · `showInsignia` 64 · `NAME_MAX` 90 · `cleanName` 91 · `escAttr` 92 · `setInsignia` 93 · `flagKey` 102 · `NMARK_RGB` 107 · `nationMark` 108 · `NMARK` 118 · `nationMarks` 119 · `paintTerr` 133 · `quietClaim` 166 · `claim` 167 · `tileCost` 202 · `resetTileStats` 204 · `addTileStats` 208 · `comp` 222 · `countryOf` 223 · `countryName` 224 · `TITLE_TIERS` 231 · `titleFor` 238 · `retitle` 245 · `handOver` 259 · `nearestDomain` 266 · `defenseAt` 272 · `depBox` 277 · `resBox` 278 · `newPower` 279 · `freePeople` 282 · `newCountry` 283 · `liveCountry` 293 · `countryAt` 298 · `activeCountry` 299 · `mergeCountry` 301 · `recomputeNetwork` 314

## 6. `js/05-nations.js`

Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you.

**Sections**

- line 5: AI nations (v1: static civilizations in their own colours)
- line 73: (1.58, owner 2026-12-11) the dumb nations
- line 158: AI nations, v2: they claim land, found settlements, arm themselves and guard their borders
- line 240: game modes: how the other nations play
- line 354: (1.66, owner 2026-12-15) what the nations learned from real players' games
- line 691: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 693: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 987: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `DUMB_FORMS` 78 · `isDumb` 79 · `talks` 80 · `dumbMind` 81 · `spawnDumb` 86 · `scanNationTiles` 137 · `recomputeNations` 145 · `nationAt` 156 · `KRW` 159 · `freeLand` 160 · `buildFronts` 162 · `aiClaim` 174 · `aiTake` 189 · `aiSpot` 230 · `MODES` 248 · `SKILLS` 256 · `TEMPER` 257 · `AI_PAIRS` 258 · `AI_DEFAULTS` 259 · `validPair` 268 · `aiQuery` 269 · `MODE` 271 · `aiControls` 272 · `aiRead` 277 · `aiOptions` 278 · `aiSelection` 281 · `modeName` 282 · `engage` 284 · `murderStart` 285 · `setGameMode` 286 · `modePicker` 299 · `provoke` 306 · `warByYou` 314 · `provokeWar` 315 · `aiPeaceScore` 324 · `aiPeace` 328 · `aiAlly` 336 · `lessonK` 360 · `momentum` 363 · `followCapture` 366 · `LESSONS` 380 · `aiThreat` 390 · `aiDefSpot` 407 · `aiLandScore` 420 · `aiCompBoost` 427 · `aiResearch` 428 · `aiUnitCap` 443 · `aiTrain` 444 · `yourStrength` 453 · `PRESS_KEEP` 454 · `aiThink` 455 · `touchesYou` 595 · `defenders` 604 · `takeDefenders` 607 · `stepRaid` 612 · `aiFire` 666 · `aiBorders` 696 · `aiGap` 696 · `pairKey` 697 · `borderJob` 701 · `scanAiBorders` 702 · `aiReach` 738 · `gapOf` 739 · `canReach` 740 · `borders` 741 · `news` 743 · `cares` 748 · `aiSeize` 750 · `aiBattles` 760 · `opParts` 802 · `opTarget` 829 · `driftOpinions` 834 · `relJob` 845 · `aiRelations` 846 · `TRUCE` 860 · `WAR_MIN` 860 · `truced` 861 · `warAge` 862 · `stepRelations` 863 · `relatePair` 874 · `dumbPair` 933 · `OVERSEAS_MIN` 961 · `aiOverseas` 963 · `offerTo` 988 · `resWord` 995 · `aiOffers` 996 · `stepNationsWorld` 1115

## 7. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 108: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 241: surrender
- line 295: asking every nation at once
- line 377: what a nation needs (it asks only for these, and seldom)
- line 389: the diplomacy panel: click a nation
- line 413: 1.55 (owner): the panel's tabs, how likely a yes is, why they feel as they do, ending a treaty
- line 655: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 60 · `allied` 61 · `ALLIANCE_NAMES` 62 · `makeAlliance` 63 · `joinAlliance` 71 · `styleAdd` 79 · `leaveAlliance` 80 · `callAllies` 90 · `TREATY` 111 · `treaty` 119 · `treatiesWith` 120 · `addTreaty` 121 · `fmtLeft` 126 · `warBegins` 128 · `breakTreaty` 135 · `fearOf` 145 · `warLosing` 147 · `nationWorth` 154 · `sweet` 161 · `aiTreaty` 163 · `signTreaty` 205 · `stepTreaties` 216 · `pactBoost` 234 · `nearYourLand` 236 · `termsValue` 243 · `aiSurrender` 251 · `doSurrender` 264 · `surrenderDialog` 294 · `knownNations` 296 · `askAll` 298 · `askAllNow` 306 · `dipResult` 328 · `openDiplomacyAll` 332 · `renderDiplomacyAll` 339 · `aiNeeds` 378 · `dipOf` 390 · `dipDraft` 390 · `opWord` 391 · `dumbCard` 393 · `openDiplomacy` 400 · `dipTab` 414 · `dipOdds` 416 · `opReasons` 434 · `TREATY_ENDABLE` 442 · `askEndTreaty` 443 · `endTreaty` 448 · `peaceWindow` 456 · `PEACE_PAY` 470 · `peacePayK` 471 · `dipOddsPay` 472 · `treatiesWindow` 474 · `closeDiplomacy` 481 · `renderDiplomacy` 482 · `dipAction` 557 · `envoyTo` 646 · `goldFor` 659 · `withCounter` 660 · `showCounter` 699 · `replyLog` 733 · `COURIER` 734 · `courierAt` 736 · `courierText` 744 · `drawEnvoys` 750 · `stepEnvoys` 760 · `guardedAttack` 794 · `allianceRow` 801

## 8. `js/07-trade.js`

Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.

**Sections**

- line 5: trade: what things are worth to a nation
- line 29: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 223: spending gold: the market, rushing a building, hiring troops
- line 226: trade (round 30): one screen for the market and for trading with nations
- line 312: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 395: 1.55 (owner): trade never works against your diplomacy (idea 35)
- line 407: standing orders
- line 481: the trade screen
- line 675: the orders (multiplayer orders: plain data)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `stepShipments` 160 · `shipmentPos` 185 · `drawShipments` 193 · `goldOf` 224 · `MK_ORDER` 225 · `TRADE` 234 · `natHave` 246 · `natWant` 247 · `rarAt` 257 · `rarV` 257 · `rarity` 258 · `lowOf` 270 · `natLow` 271 · `mktAt` 274 · `mktV` 274 · `mktPrices` 275 · `mktPrice` 286 · `mktValue` 287 · `gouge` 289 · `natPrice` 296 · `natSide` 303 · `greedOf` 304 · `tradeC` 306 · `tradeNations` 310 · `aiConsider` 314 · `doTrade` 331 · `quoteFrom` 353 · `quoteDeal` 374 · `takeQuote` 380 · `tradeBlock` 398 · `standLabel` 411 · `addStanding` 416 · `cancelStanding` 421 · `stepStanding` 433 · `standDeal` 458 · `standingGo` 469 · `standingSkip` 476 · `setStandingOn` 477 · `setStandAuto` 478 · `setStandAsk` 479 · `TR` 482 · `trOpen` 483 · `showTrade` 484 · `showMarket` 492 · `fmtG` 493 · `trDeal` 495 · `trDrawSwap` 506 · `trDraw` 581 · `bestPartner` 660 · `stepTradeUI` 673 · `tradePropose` 677 · `tradeAskAll` 707 · `rushCost` 730 · `rushSite` 737 · `MERC` 746 · `mercCost` 747 · `hireTroops` 748 · `cardOf` 759 · `CARD_HELD` 759 · `refreshCard` 760 · `showStationCard` 769 · `vesselBtn` 791 · `showBuildingCard` 798

## 9. `js/08-roads-paths.js`

Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road.

**Sections**

- line 6: roads and walls
- line 34: A* over tiles (8 directions), with a cost for stepping onto each tile
- line 587: goods carried overland stay on land: a stretch that would cross water goes round it
- line 796: drawing
- line 904: route finding
- line 1034: tapping a road: Expand it (another lane, up to three) or Delete it
- line 1165: round 28: Connect to road, two ways

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/08-roads-paths.js`: `NET` 13 · `WBLK` 17 · `WSIDE` 17 · `slowVer` 20 · `slowSig` 20 · `hbVer` 23 · `hbSig` 23 · `WBLK_ANY` 24 · `WALL_SIDE` 25 · `DEFM` 26 · `roads` 27 · `roadsDirty` 27 · `roadWorks` 28 · `stepRoadWorks` 29 · `AS_G` 37 · `AS_STAMP` 37 · `asRun` 38 · `asExp` 38 · `D8` 39 · `HEAP_I` 42 · `HEAP_F` 42 · `AS_CS` 43 · `AS_CV` 43 · `LWAY` 48 · `WAY_PENDING` 49 · `wayStart` 50 · `wayPush` 59 · `waySlice` 67 · `D8X` 111 · `D8Y` 111 · `tilePath` 112 · `netCost` 170 · `wallLine` 181 · `smoothLine` 219 · `packLine` 252 · `unpackLine` 257 · `makeLine` 269 · `roadServe` 282 · `roadEnemy` 350 · `cutRoad` 352 · `roadPlans` 369 · `buildRoads` 370 · `lastSettlements` 457 · `markNet` 459 · `wallSolid` 472 · `roadTiles` 483 · `wallSig` 484 · `wallBlocks` 485 · `wallBlocks0` 502 · `roadThroughWalls` 521 · `hSpeed` 531 · `crossesBlock` 533 · `markDefense` 538 · `defenseMult` 556 · `netGraph` 558 · `wet` 588 · `crossesWater` 589 · `landWayCache` 594 · `longWayCache` 594 · `landWay` 596 · `keepOnLand` 644 · `lgCache` 663 · `landOf` 664 · `tileAt` 672 · `sameLand` 673 · `carLand` 674 · `carReach` 675 · `findRoute` 676 · `findRoute0` 680 · `roadTier` 781 · `boatTier` 782 · `haulProf` 784 · `troopProf` 789 · `roadLook` 797 · `traceLine` 802 · `drawRoadWorks` 822 · `drawRoadLines` 850 · `roadLayer` 867 · `drawRoads` 868 · `gScore` 905 · `cameFrom` 905 · `seen` 906 · `closed` 906 · `stampN` 907 · `railPath` 910 · `seaPath` 956 · `straightPath` 992 · `linkKind` 998 · `LINK_NAME` 999 · `HUB_NAME` 1000 · `planCache` 1002 · `linkPlan` 1003 · `ROAD_MAX_LANES` 1039 · `roadSel` 1040 · `roadNear` 1041 · `roadPayer` 1055 · `laneCost` 1056 · `spurRef` 1058 · `spurBy` 1059 · `spurPaid` 1060 · `showRoadCard` 1061 · `roadExpand` 1073 · `roadExpandAt` 1082 · `askRoadDelete` 1083 · `roadDelete` 1092 · `roadRebuild` 1110 · `drawRoadSel` 1115 · `drawBridgeSel` 1123 · `REDUNDANT` 1132 · `aiPruneRoads` 1133 · `altRoad` 1151 · `PICK_REACH` 1169 · `besideRoad` 1171 · `connectChoices` 1177 · `askConnect` 1188 · `pickTargets` 1198 · `pickPlan` 1216 · `PK` 1226 · `startPick` 1227 · `cancelPick` 1232 · `pickAt` 1234 · `confirmPick` 1249 · `connectPick` 1257 · `pickHint` 1272 · `drawPick` 1288 · `wallPlanMemo` 1318 · `wallPlanCached` 1319 · `wallPlan` 1325 · `pickWallEnd` 1336 · `buildWall` 1347

## 10. `js/09-settlements-buildings.js`

Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds.

**Sections**

- line 5: settlements: the land holds the capacity, a settlement unlocks what's in its reach
- line 151: collectors: each works the deposit tiles within its reach
- line 293: buildings
- line 303: a resource building only goes where it has something to harvest
- line 388: where the goods are: each settlement holds a share of its domain's stock

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-settlements-buildings.js`: `servStamp` 6 · `servD` 6 · `servN` 7 · `landVer` 11 · `landKey` 11 · `sideOf` 12 · `terrSpeed` 14 · `offTime` 16 · `landCapAt` 25 · `isServed` 26 · `reachOffs` 28 · `reachOf` 29 · `eachInReach` 38 · `sqOffs` 47 · `squareOf` 48 · `sqOf` 57 · `fieldOffs` 58 · `harvOffs` 59 · `eachInOffs` 60 · `recomputeLand` 69 · `AGE_GROW` 115 · `ageGrowth` 116 · `settlementCap` 122 · `levelOfCap` 128 · `settlementLevel` 134 · `hpOf` 136 · `isRuin` 138 · `settlementGain` 140 · `HARVESTS` 152 · `yardSizes` 156 · `yardCapacity` 167 · `harvStamp` 168 · `harvD` 168 · `harvN` 169 · `stampWorld` 171 · `marksHere` 172 · `isHarvested` 173 · `harvestable` 175 · `recomputeHarvest` 179 · `depFlats` 236 · `depositTiles` 237 · `recomputeBuildings` 249 · `isCoastal` 295 · `COLLECT_KINDS` 307 · `KIND_WORD` 308 · `claimedTile` 309 · `harvestWhy` 320 · `idleCollector` 375 · `drawIdleMarks` 376 · `INV` 394 · `invTimer` 395 · `settlementsOf` 396 · `nearInv` 399 · `invPull` 400 · `stepInventories` 424 · `invOf` 447 · `lootSettlement` 449 · `lootNation` 459 · `sourceSettlement` 476

## 11. `js/10-logistics-imports.js`

Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 146: troops between your territories across the water
- line 422: (1.61) food and water for a territory running out
- line 501: shipping materials between worlds
- line 513: importing from your other territories on this world
- line 522: round 28: which way goods go between your territories
- line 666: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)
- line 810: (2026-12-17, owner: "any ship can sail from any port to any port"; then "keep routes, but boats can leave
- line 875: (2026-12-17, owner: "I want nuclear power plants to be able to function away from water if they can be given

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-logistics-imports.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 127 · `rescueQuay` 128 · `troopW` 150 · `amphibious` 151 · `troopLeg` 152 · `troopsAtQuay` 170 · `impArrive` 187 · `deliver` 203 · `outputShare` 216 · `LOAD_DRAG` 221 · `linkLoad` 222 · `carFull` 230 · `SCHED` 233 · `inboundTo` 235 · `loadAt` 239 · `topUp` 291 · `incomingTo` 307 · `graphCache` 322 · `graphStamp` 322 · `linkGraph` 323 · `routesTo` 337 · `giversTo` 353 · `siteNeeds` 361 · `dispatchSupplies` 368 · `SHARE` 430 · `shareNeeds` 431 · `finishSite` 466 · `cancelSite` 481 · `nearestCountryTo` 485 · `shipInId` 506 · `buildAuto` 506 · `worldGap` 507 · `rocketPorts` 508 · `hasAI` 512 · `importWay` 517 · `WAY` 530 · `fuelSec` 531 · `linkRuns` 538 · `wayMemo` 543 · `haulSecs` 545 · `legScore` 556 · `rideScore` 566 · `bestWay` 578 · `importPlan` 610 · `askImport` 621 · `importAndBuild` 632 · `sendImports` 645 · `sendBy` 653 · `buyImportPlan` 670 · `askBuyImport` 676 · `importAndBuy` 687 · `buyArrived` 698 · `shipInPlan` 713 · `askShipIn` 733 · `tryBuildShipped` 753 · `tryBuild` 772 · `DIRECT` 818 · `directFor` 820 · `isWaiting` 826 · `boatFree` 827 · `directSail` 829 · `stepDirect` 855 · `RWATER` 879 · `needsCool` 880 · `coolArrive` 881 · `stepReactorWater` 887

## 12. `js/11-research.js`

Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line).

**Sections**

- line 6: research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
- line 159: fuel: a domain with no oil can't use the techs that burn it
- line 253: choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next
- line 265: learning by doing (v89; owner: "ok" to research boosts from doing)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-research.js`: `TECH` 9 · `isUnlocked` 10 · `t` 10 · `techMigrate` 16 · `SIDE_TECH` 25 · `mainTechs` 26 · `mainSize` 27 · `techCost` 28 · `UNI_GATE` 30 · `myUni` 33 · `uniPaidAt` 35 · `uniWorks` 36 · `anyUni` 37 · `UNI_COST` 43 · `TECH_N` 44 · `uniShare` 45 · `uniBillAt` 52 · `uniBillV` 52 · `uniBill` 53 · `perSec` 61 · `UNI_REOPEN` 67 · `UNI_TELL` 67 · `uniToldAt` 68 · `uniWheatK` 68 · `uniBonus` 69 · `setUniOn` 70 · `stepUniversity` 71 · `stepNationUni` 102 · `techSummary` 112 · `resourceProfile` 127 · `playerTechScore` 135 · `researchAuto` 141 · `setResearchManual` 142 · `pickTech` 147 · `FUEL_TECHS` 161 · `techCache` 162 · `techIn` 163 · `empireOil` 178 · `unitTech` 179 · `treasury` 187 · `goldBoost` 188 · `researchTick` 193 · `researchPace` 227 · `completeTech` 230 · `RQ_MAX` 259 · `researchStarted` 260 · `BOOST` 269 · `BOOST_MAX` 269 · `LEARN_BY` 270 · `LEARN_WORD` 276 · `researchDid` 279 · `RS_PING` 293 · `researchWhy` 295 · `chooseResearch` 309 · `unqueueResearch` 320 · `researchFrac` 331

## 13. `js/12-bridges.js`

Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.

**Sections**

- line 5: bridges: a stone span over the water
- line 173: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `worldHasSea` 80 · `canBuild` 85 · `planFor` 113 · `totalCost` 117 · `missingFor` 123 · `shortfall` 128 · `empireCap` 133 · `placeBuilding` 134 · `afterBuilt` 151 · `BRIDGE` 180 · `brMaps` 181 · `bridgeOf` 182 · `tileAtXY` 188 · `stepBridges` 189 · `shipKind` 206 · `canCross` 208 · `bridgeGate` 222 · `bridgeNear` 227 · `bridgeKey` 237 · `bridgeByKey` 238 · `bridgeUpCost` 239 · `bridgeRoaded` 240 · `bridgeRoadPlan` 242 · `brEndTile` 258 · `deckRoaded` 259 · `bridgeEndDone` 261 · `bridgeEndPlan` 268 · `bridgeEndName` 293 · `bridgeSel` 297 · `showBridgeCard` 298 · `bridgeConnect` 321 · `bridgeUpgrade` 346 · `bridgeClose` 356 · `bridgeGone` 366 · `roadToBridge` 391

## 14. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 285: military: bases train people into units; units march to fortresses; attacks are launched from
- line 346: moving troops between your territories
- line 428: guns: range
- line 458: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 500: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 544: smooth borders (1.83, owner: "there's like a tiny bit of that territory belongs to several other people")
- line 974: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 1047: mending
- line 1150: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1235: drawing: cracks, breaches, steel, guns
- line 1330: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 28 · `borderTileOf` 76 · `launchExpedition` 91 · `takeWheel` 157 · `nextVehicle` 163 · `canDriveOn` 171 · `stepExpedition` 174 · `driveStep` 184 · `settleSite` 220 · `settleExpedition` 233 · `arrive` 249 · `tileDist` 283 · `garrisons` 289 · `unitsIn` 290 · `totalUnits` 291 · `armyRoute` 300 · `garrisonsOf` 350 · `transferTroops` 351 · `arriveTroops` 377 · `stepTroopFlights` 393 · `showTransfer` 410 · `GUN_RANGE` 431 · `gunRange` 432 · `gunTechs` 433 · `gunMult` 434 · `techOfTile` 435 · `turretRange` 436 · `shellRange` 437 · `rangeEdge` 439 · `unitStats` 440 · `techFactor` 452 · `garrisonCap` 457 · `FALLBACK` 461 · `canFallBack` 462 · `fallBack` 463 · `setFallBack` 474 · `endAttack` 481 · `weaponOf` 501 · `weaponsOf` 502 · `silosOf` 503 · `setAiming` 504 · `pickWeapon` 511 · `tryIntercept` 518 · `sideAt` 546 · `nearSide` 547 · `TIDY` 557 · `tidyI` 558 · `tidySeen` 558 · `tidyStep` 559 · `pocketProtected` 609 · `POCKET` 610 · `pocketT` 613 · `pocketQ` 613 · `pocketNote` 614 · `pocketPairs` 621 · `pocketPeace` 622 · `pocketJob` 623 · `pocketStep` 624 · `yourMortars` 750 · `gunStep` 776 · `launchShot` 797 · `fireMissile` 801 · `removeBuilding` 818 · `everyone` 853 · `loseSettlement` 857 · `explode` 862 · `BLAST` 930 · `blastFlush` 931 · `floatText` 940 · `nukeFallout` 950 · `wkey` 979 · `WALL_TECH` 980 · `wallTech` 981 · `wallDefTech` 982 · `WALLUP` 983 · `wallMax` 988 · `fortWalls` 989 · `fortHas` 990 · `fortMax` 991 · `stateOf` 992 · `wallState` 993 · `fortState` 994 · `STATE_WORD` 995 · `wallGroupOf` 997 · `damageWall` 1002 · `damageFort` 1014 · `wallAtTile` 1022 · `siegeWalls` 1028 · `wallsAfterWar` 1040 · `repKey` 1048 · `repairTargets` 1049 · `isRuinedWater` 1055 · `repNeed` 1056 · `repStock` 1057 · `carryEach` 1058 · `atWarNow` 1059 · `threatNear` 1060 · `repTimer` 1061 · `stepRepairs` 1062 · `crewArrives` 1104 · `repairHaulJob` 1122 · `mendArrive` 1138 · `upgradeCost` 1151 · `buyWallUpgrade` 1162 · `fortGuns` 1173 · `wallAA` 1189 · `segCross` 1212 · `ironWallCross` 1218 · `ironWallStep` 1226 · `drawWallLine` 1236 · `drawWallFx` 1276 · `showWallCard` 1331 · `wallNear` 1357 · `fortPick` 1371 · `wallHint` 1388 · `cancelWall` 1398 · `colonyHint` 1400 · `fortNear` 1410

## 15. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 904: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 1047: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 68 · `carRideRoute` 78 · `carGo` 107 · `carLoad` 134 · `openYards` 138 · `localPriority` 155 · `localPickup` 156 · `carNextJob` 178 · `siteHaul` 303 · `helpersFor` 310 · `takeUpTo` 311 · `siteCheck` 317 · `siteArrived` 322 · `carArrive` 324 · `railClosed` 511 · `railParts` 514 · `railCalls` 521 · `railDelivery` 547 · `stepRailWork` 579 · `trainTier` 597 · `carRefit` 610 · `atHub` 622 · `tileOf` 658 · `stationNearSettlement` 659 · `viaLink` 664 · `loadSpeed` 720 · `LANE` 723 · `roadCap` 724 · `jam` 725 · `stepTraffic` 726 · `CAR_THINK_MS` 741 · `porterCursor` 744 · `stepCars` 745 · `dropCarJob` 847 · `startDelivery` 863 · `carNeed` 870 · `buyVehicle` 875 · `carWord` 910 · `PORTER_WAY` 911 · `porterHop` 913 · `porterChoose` 929 · `porterPick` 949 · `PORTER_BY` 974 · `askPorter` 976 · `requestPorter` 991 · `porterGo` 1001 · `porterArrive` 1024 · `HUB_LINK` 1051 · `VESSEL_WORD` 1052 · `railNet` 1054 · `vesselPlan` 1060 · `requestVessel` 1076 · `porterLands` 1087 · `fleetSummary` 1095 · `costText` 1106 · `multCost` 1107 · `orderUpgrade` 1108 · `moveAlong` 1115 · `sendArmy` 1136 · `stepArmy` 1142 · `armyArrives` 1149 · `transferTimer` 1160 · `militaryTick` 1161 · `garRouteMemo` 1204 · `garRouteSig` 1205 · `graphSig` 1208 · `garrisonRoute` 1221 · `nationStats` 1232 · `frontWith` 1237 · `attackId` 1251 · `strikeReach` 1253 · `strikePlan` 1261 · `waterBetween` 1290 · `seaCrossing` 1298 · `launchAttack` 1323 · `ATTACK_MOVE` 1374 · `stepAttack` 1377 · `defendTimer` 1464 · `autoDefend` 1465 · `WALL_OUT` 1545 · `beyondWall` 1546 · `wallGroups` 1596 · `wallTimer` 1604 · `wallGarrisons` 1605 · `nearestFrontierOwned` 1639

## 16. `js/15-raze.js`

Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down.

**Sections**

- line 6: taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
- line 203: what the player has been like this game (the C.A.I.S. remembers, and says so)
- line 271: the questions before a building comes down

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/15-raze.js`: `RAZE` 14 · `paidFor` 16 · `halfOf` 21 · `razeTime` 23 · `aiGuards` 28 · `razeRefund` 30 · `razeOrder` 40 · `stepRaze` 70 · `razeDone` 88 · `townGone` 101 · `razeTroops` 117 · `CRASH` 135 · `hubGone` 136 · `stepIdleFleet` 160 · `scrapPlane` 181 · `RLAND` 193 · `aiPowerAll` 194 · `landChance` 199 · `STYLE_RES` 206 · `stepStyle` 207 · `IMPORTANT_TECH` 216 · `playStyle` 218 · `AI_WARN` 235 · `AI_JUDGE` 248 · `aiVerdict` 249 · `aiSay` 257 · `aiRefuse` 258 · `askRaze` 272 · `askAbort` 294

## 17. `js/16-tick-save.js`

The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten).

**Sections**

- line 6: simulation tick
- line 403: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 446: saving
- line 730: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `JUMP` 15 · `jumpAcc` 16 · `jumpN` 17 · `viewW` 17 · `planetBusy` 19 · `watchedPlanet` 21 · `stepPlanets` 22 · `simRandom` 39 · `tickAll` 45 · `tickSimulation` 50 · `totalPop` 65 · `tick` 66 · `DEBUG_RES` 404 · `toggleDebug` 405 · `debugOn` 412 · `debugOff` 428 · `noSave` 447 · `saveWarned` 448 · `slowFrames` 449 · `SAVE_T` 450 · `saveGame` 451 · `inHand` 475 · `worldSave` 476 · `greenRuns` 554 · `loadGame` 563 · `newGame` 722 · `WIN_LINES` 734 · `aggression` 744 · `winProgress` 748 · `checkVictory` 754

## 18. `js/17-render.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.

**Sections**

- line 6: terrain image
- line 90: camera + rendering
- line 156: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 205: outer space
- line 265: the moon
- line 384: the sun
- line 425: Vulcan: a lava hellscape between the sun and your world
- line 720: machines at work: rigs (and ice drills) hammer away, as in the original
- line 773: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 798: construction crews: scaffolding and builders at every site, a cloud of dust when it's done

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `terrVer` 10 · `picsOff` 11 · `SHALLOW` 12 · `DEEP_SEA` 12 · `GR_LO` 13 · `GR_HI` 13 · `DS_A` 14 · `DS_B` 14 · `MT_LO` 15 · `MT_HI` 15 · `FOREST_A` 16 · `FOREST_B` 16 · `tileColor` 17 · `paintTerrain` 65 · `px1` 76 · `repaintTile` 77 · `revealOil` 85 · `canvas` 92 · `ctx` 93 · `patchBeginPath` 97 · `setDashOff` 99 · `clipSeg` 101 · `cumCache` 111 · `tileCum` 112 · `cw` 120 · `ch` 120 · `cam` 123 · `setCamRot` 124 · `savedView` 125 · `resize` 127 · `toScreen` 133 · `toWorld` 137 · `drawWorldImage` 142 · `tileCenter` 153 · `fitZoom` 154 · `VIEW` 157 · `setView` 158 · `inView` 164 · `boxCache` 165 · `tilesBox` 166 · `ptsBox` 174 · `lineSeen` 182 · `skyFar` 183 · `pill` 184 · `STAR_TILE` 206 · `starCanvas` 207 · `starPattern` 208 · `makeStars` 209 · `drawSpace` 241 · `MOON` 266 · `moonCanvas` 271 · `moonBiome` 273 · `MOON_BIOME_NAME` 274 · `paintMoon` 279 · `SUN` 385 · `sunCanvas` 389 · `paintSun` 391 · `sunPos` 420 · `VULCAN` 426 · `vulcanCanvas` 433 · `vulcanGlow` 434 · `vulcanBiome` 435 · `VB` 436 · `VULCAN_BIOME_NAME` 437 · `paintVulcan` 439 · `vulcanPos` 554 · `vulcanBiomeAt` 559 · `drawVulcan` 569 · `WORLD_LOCK_ZOOM` 618 · `worldLockable` 619 · `overWorld` 620 · `drawSun` 624 · `moonBiomeAt` 653 · `moonPos` 662 · `drawMoon` 667 · `drawDiskLabel` 712 · `DRILL_ANIM` 721 · `CHIP` 725 · `drillEffort` 726 · `drillStroke` 731 · `drillJolt` 738 · `drawDrill` 739 · `WORKER` 774 · `drawWorkers` 775 · `crewPos` 800 · `drawCrew` 807 · `drawPuffs` 826 · `GEAR_STEPS` 847 · `gearFrames` 847 · `gearFrame` 848 · `drawSites` 858

## 19. `js/18-solar-system.js`

The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world.

**Sections**

- line 6: the wider solar system: Aries, Zeus, Poseidon and their moons.
- line 74: Aries: the red planet
- line 135: gas giants: banded clouds, a great storm, white ovals
- line 171: moons of Zeus
- line 224: moons of Poseidon
- line 249: the bodies themselves
- line 291: the seed world: a whole planet (and its moons) generated from the map seed.
- line 370: painters for generated bodies
- line 490: build the seed world and its moons
- line 594: everything you can lock onto, in hit-test order (small moons first, the sun last)
- line 1055: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `SEEN_FROM` 748 · `drawVehicles` 749 · `trainWarn` 799 · `trainWarnTap` 806 · `TRAIN_LOOK` 829 · `drawTrain` 834 · `RES_COLOR` 880 · `drawYards` 882 · `shadowCache` 904 · `tintCache` 904 · `spriteShadow` 905 · `spriteTint` 914 · `drawPlane` 920 · `drawBridge` 942 · `badge` 967 · `nameBoxes` 973 · `badgeGroups` 974 · `drawTroops` 985 · `skyHide` 1057 · `skyShift` 1058 · `skyWorldPos` 1065 · `drawHomeInSky` 1071 · `drawForeignSky` 1079 · `foreignSkyClick` 1099 · `linkLayer` 1118 · `cachedLayer` 1119 · `mapIcons` 1131 · `iconSeen` 1131 · `mapIcon` 1132 · `render` 1145 · `render0` 1149 · `GROUND` 1373 · `ROCKS` 1375 · `drawDepositsDetail` 1376 · `sprawlOf` 1416 · `OWN_HEX` 1433 · `drawSettlementDetail` 1434 · `TOWN_LIFE` 1445 · `townLife` 1446 · `PIXEL` 1484 · `settleLayer` 1487 · `drawSettlementPixels` 1488 · `drawSettlementPixels0` 1494 · `reachRing` 1515 · `reachSquare` 1521 · `drawReachPreview` 1526 · `drawHarvestPreview` 1541 · `drawSettlementHover` 1553 · `drawReachHover` 1568 · `drawVehicle` 1579 · `troopBar` 1626 · `townRing` 1633 · `drawCountryLabels` 1645 · `nearestFrontier` 1716

## 20. `js/19-megaprojects-missiles.js`

The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles.

**Sections**

- line 6: the late game: the Dyson swarm, nuclear bombers, interplanetary missiles
- line 8: The Dyson swarm: a launch pad at home builds one enormous rocket (slowly, and at a huge price). Launched, it flies
- line 12: megaprojects: the Dyson swarm and the Alcubierre drive
- line 24: pausing, cancelling and dismantling a megaproject (round 30, part 4; owner's rules)
- line 156: the Alcubierre drive at work
- line 185: drawing the megaprojects
- line 414: nuclear bombers: from an airport, anywhere on this world; terribly expensive, and easy to shoot down
- line 501: interplanetary missiles: a silo on any world can strike any other world

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/19-megaprojects-missiles.js`: `DYSON` 11 · `MEGA` 18 · `megaOf` 22 · `megaFrac` 23 · `MEGA_BOOM` 29 · `megaPause` 30 · `megaResume` 31 · `megaBlowUp` 32 · `megaBringDown` 39 · `megaHome` 47 · `askMegaCancel` 51 · `megaChunk` 60 · `worldAnchor` 61 · `worldOrbitR` 62 · `dysonStage` 63 · `normalizeDyson` 65 · `megaPos` 71 · `megaShuttleBack` 78 · `startMega` 82 · `stepMega` 95 · `megaLaunch` 125 · `stepDyson` 143 · `dysonPower` 144 · `buildDysonRocket` 145 · `launchDyson` 146 · `megaRunPos` 148 · `WARP` 160 · `warpFree` 161 · `me` 161 · `warpUsers` 162 · `stepWarpUsers` 164 · `warpPath` 178 · `drawDyson` 186 · `drawMegaBoom` 198 · `megaBlast` 208 · `drawSwarm` 236 · `drawWarp` 283 · `drawWarpDrive` 298 · `drawReceiverBeams` 373 · `drawReceiverGlow` 387 · `drawReceiverSkyBeams` 400 · `BOMBER` 415 · `bomberAirports` 416 · `sendBomber` 417 · `skyDanger` 433 · `stepBombers` 446 · `bomberPos` 467 · `drawBombers` 468 · `bombing` 493 · `setBombing` 494 · `IPBM` 502 · `ipbmSilos` 503 · `fireIPBM` 508 · `stepIPBMs` 525 · `drawIPBMs` 541

## 21. `js/20-worlds.js`

Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats.

**Sections**

- line 6: worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in"
- line 8: Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
- line 48: (1.57) the pictures of planets nobody is looking at are put away
- line 291: seeing another world
- line 312: colony ships: a ready rocket on a launch pad carries settlers and a kit to another world
- line 436: the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
- line 476: bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats)
- line 515: terraforming: a terraformer slowly turns the dust around it green (and so fit to live on)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/20-worlds.js`: `WORLDS` 10 · `WORLD` 19 · `worldData` 20 · `GAME_KEYS` 21 · `worldGenerated` 23 · `stashWorld` 24 · `useWorld` 32 · `shrinkOf` 47 · `PICS` 53 · `picsWanted` 54 · `paintPictures` 56 · `putPicturesAway` 72 · `picsUse` 79 · `picsAhead` 86 · `onWorld` 107 · `forWorlds` 113 · `worldCap` 114 · `worldFarm` 115 · `genWorld` 117 · `stampCraters` 150 · `shrinkTerrain` 167 · `migrateShrink` 191 · `scatterDeposits` 261 · `PAL` 285 · `worldPal` 289 · `camOf` 292 · `viewWorld` 293 · `worldsWithYou` 310 · `COLONY` 313 · `colonyReady` 314 · `startColony` 326 · `pickColonySite` 335 · `sendColony` 355 · `bigColonyWhy` 357 · `launchColony` 365 · `stepColonyShips` 382 · `colonyShipPos` 425 · `TERRA` 438 · `planetTerra` 439 · `terraOf` 440 · `terraNeed` 447 · `poweredTerraformers` 448 · `greened` 453 · `stepPlanetTerraform` 454 · `terraPct` 475 · `bubble` 480 · `bubbleCluster` 493 · `drawDomes` 506 · `terraTimer` 516 · `stepTerraform` 517

## 22. `js/21-space.js`

Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card.

**Sections**

- line 6: space: rockets, hand flight, space stations and reusable rockets
- line 8: A launch pad with no rocket builds one at once for `iron`. Then it is fuelled: the domain's ice drills pump into
- line 21: launch missions (owner, 2026-12-02: no pad modes, one queue of missions)
- line 119: the orders (they work for the second player too)
- line 164: each pad's turn (from stepPads, on the pad's world)
- line 255: the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds
- line 367: rocket factories (round 30, part 3)
- line 459: freight between worlds (owner, 2026-11-30; as missions since 2026-12-02)
- line 522: hand flight: real thrust, mass, gravity and air
- line 694: space stations
- line 707: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 834: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 956: (1.67) rocket factories store reusable rockets (owner, 2026-12-15)
- line 970: (1.67) where a rocket comes down: any open launch pad or landing pad (owner, 2026-12-15)
- line 987: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1271: the more advanced AI nations go to space too
- line 1350: drawing space
- line 1562: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1659: reusable rockets: four marks, each faster, bigger and with longer range
- line 1681: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `shIdle` 50 · `shSpare` 56 · `reuseFree` 58 · `reuseBuildOk` 65 · `fabOff` 67 · `setRocketFabs` 68 · `reuseComing` 70 · `mqRecall` 74 · `padNeed` 86 · `mqName` 99 · `k10` 107 · `MQ_ICON` 108 · `mqIcon` 109 · `mqDetail` 110 · `missionAdd` 120 · `missionMove` 131 · `missionDrop` 148 · `mqKey` 155 · `mqGone` 157 · `padSlots` 165 · `missionStep` 176 · `shStart` 236 · `mqRelocate` 244 · `mqAt` 256 · `stepMissions` 257 · `mqSkipped` 268 · `megaWorlds` 270 · `mqSyncMega` 278 · `mqGenSupply` 291 · `MQF` 307 · `techShare` 308 · `rocketSurplus` 310 · `shareNeed` 312 · `mqGenFreight` 328 · `mqStatus` 350 · `FAB` 373 · `FAB_NAME` 374 · `fabsOf` 375 · `fabState` 376 · `fabKinds` 378 · `padFree` 380 · `padWants` 382 · `mkCost` 385 · `mkOk` 386 · `bestMkOk` 387 · `reuseNeed` 389 · `fabMk` 396 · `fabCost` 404 · `fabWhy` 406 · `setFabKind` 411 · `fabMakeOne` 412 · `fabCancel` 413 · `stepFabs` 414 · `SH_SITS` 461 · `padTaken` 463 · `reachFrom` 465 · `fabHaulJob` 467 · `rocketBack` 479 · `stepPads` 484 · `launchRocket` 523 · `flightColony` 549 · `rkPick` 563 · `rkDown` 572 · `toggleEngine` 578 · `takeRocket` 585 · `practiceGravity` 593 · `flightMu` 594 · `gravityAt` 595 · `airAt` 601 · `rocketMass` 602 · `orbitOf` 603 · `stepFlight` 612 · `crashRocket` 651 · `endFlight` 664 · `flightStatus` 665 · `predictPath` 675 · `stationCap` 695 · `stationByN` 696 · `isMoonWorld` 698 · `stW` 699 · `myStations` 700 · `circularStation` 702 · `STATION_ORDER` 708 · `orderStation` 709 · `orderPos` 719 · `stepStationOrders` 724 · `drawStationHint` 738 · `makeStation` 750 · `stepOrbit` 765 · `incomingStation` 773 · `stationWants` 780 · `launchSupply` 791 · `stepSupplyRuns` 802 · `unloadStation` 812 · `expandStation` 819 · `supplyPos` 827 · `shuttlesOf` 839 · `buyShuttle` 840 · `stopPos` 851 · `worldBuildings` 857 · `worldCountry` 862 · `shortages` 864 · `worldTerritories` 868 · `fillScarce` 871 · `bestDelivery` 884 · `planShuttle` 907 · `shTruck` 954 · `shuttleLoadLeft` 955 · `STORE` 961 · `shToStore` 962 · `landSpots` 973 · `spotOpen` 975 · `openSpot` 982 · `shuttleAside` 989 · `shuttlePaid` 1000 · `SETTLE` 1007 · `settleHold` 1008 · `settleLoad` 1010 · `settleWhy` 1024 · `settleShuttle` 1033 · `askSettleGoods` 1055 · `halfBox` 1067 · `askSettleCustom` 1068 · `stepShuttlesGround` 1074 · `stepShuttlesAir` 1166 · `startLeg` 1253 · `shuttlePos` 1262 · `aiSpaceTimer` 1272 · `aiSpace` 1273 · `growOutpost` 1321 · `stepSpace` 1338 · `stationPeople` 1348 · `drawAtmosphere` 1351 · `drawDome` 1360 · `drawExhaust` 1364 · `drawFlights` 1371 · `drawMovingRocket` 1421 · `drawOrbitHere` 1432 · `drawStations` 1441 · `stationSize` 1442 · `drawStation` 1444 · `drawPadRockets` 1500 · `NAV` 1569 · `navLeft` 1570 · `navCounting` 1571 · `navPos` 1574 · `navR` 1581 · `navName` 1582 · `navTrip` 1585 · `navList` 1594 · `navPick` 1605 · `navArrived` 1606 · `navHud` 1614 · `flightHud` 1632 · `SHUTTLE_MK` 1660 · `shMk` 1666 · `shCargo` 1667 · `shRange` 1669 · `canReachWorld` 1670 · `upgradeShuttle` 1671 · `PADINFO` 1682 · `MQD` 1682 · `padCard` 1683 · `mqBind` 1714 · `sheetModal` 1755 · `buildSheet` 1759 · `colonySheet` 1780 · `askColonyKind` 1792 · `fabCard` 1798 · `fillCard` 1826

## 23. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 362: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 465: the telescope (2026-12-01): what you can see beyond the solar system
- line 550: camera follow (lock onto a body)
- line 635: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `bldUnderTap` 142 · `commandClick` 164 · `playerAttack` 200 · `clearBattleLock` 207 · `battleHud` 211 · `enemyTap` 225 · `tapChoiceClose` 243 · `askAttack` 245 · `keys` 279 · `cancelAll` 323 · `goHome` 337 · `nextCountry` 344 · `askNewGame` 350 · `lastTouch` 363 · `fingers` 364 · `tch` 365 · `fingerMid` 366 · `liftFinger` 406 · `dropHeld` 418 · `lastTap` 426 · `touchTap` 427 · `enterBody` 438 · `clampCam` 446 · `SCOPES` 469 · `SCOPE_SEE` 470 · `scopeAt` 471 · `scopeLv` 471 · `scopeLevel` 472 · `keepInScope` 482 · `solarReach` 488 · `scopeFree` 491 · `worldOnly` 492 · `scopeHintT` 493 · `scopeHint` 494 · `zoomFloor` 497 · `mapStage` 506 · `orbitZoom` 507 · `systemZoom` 508 · `toggleMapView` 509 · `panKeys` 530 · `followBody` 555 · `followMoon` 568 · `followVulcan` 569 · `followSun` 570 · `lockWorld` 573 · `flyToCountry` 582 · `stepCamAnim` 592 · `stopFollow` 601 · `nudgeCam` 609 · `nudgeScreen` 617 · `applyFollow` 622 · `LOSTVIEW` 638 · `LV` 639 · `viewingWorld` 640 · `stepLostView` 648 · `returnToMap` 656 · `saneCamera` 667

## 24. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 116: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 219: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 439: one of your buildings: tap it (in Command mode) to see it and act on it
- line 501: 1.55 (owner, 2026-12-10): the ☰ menu (the game itself), Next domain and Home beside it, Strike

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 36 · `setMode` 117 · `setCmd` 122 · `setTool` 131 · `confirmGhost` 160 · `domainCount` 174 · `shortLine` 180 · `updateConfirm` 190 · `buildOpen` 220 · `cmdOpen` 220 · `toggleBuildMenu` 221 · `toggleCmdMenu` 228 · `researchHtml` 234 · `bmKind` 253 · `bmRemember` 254 · `BM_ICON` 255 · `tierPick` 269 · `tierGroups` 269 · `bmTypes` 270 · `addTierSwitch` 301 · `bmFilterRow` 325 · `renderBuildMenu` 338 · `updateCmdMenu` 398 · `roadTouch` 442 · `y` 442 · `isConnected` 443 · `roadStop` 445 · `connectPlan` 456 · `connectToRoad` 485 · `gmOpen` 502 · `toggleGameMenu` 503 · `updateGameMenu` 509 · `placeMapNav` 517 · `strikeChoice` 522

## 25. `js/24-computing-cais.js`

Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel.

**Sections**

- line 6: computing: the central computer of each domain, its upgrades and data centers
- line 58: batteries: crafted (not placed). Spare power charges them, shortfalls drain them
- line 73: chip factories: silicon and a little gold into chips
- line 154: C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you
- line 383: the commands
- line 754: its panel: open the computer
- line 764: the AI's own window: jobs, permissions, military, energy, log

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/24-computing-cais.js`: `COMP` 11 · `compOf` 20 · `dcCount` 21 · `compFx` 23 · `bestComputer` 30 · `needsComputer` 36 · `upgradeComputer` 41 · `researchPeople` 53 · `BATTERY` 59 · `CRAFTS` 60 · `craft` 64 · `CHIP_DEF` 77 · `chipSet` 78 · `compLvl` 79 · `setChipFabs` 81 · `chipHalt` 92 · `chipsWaiting` 102 · `stepChipFabs` 107 · `chipCard` 128 · `AICMD` 160 · `WAR_JOBS` 174 · `ACT_ALONE` 175 · `AI_RARE` 177 · `AIPERM` 178 · `aiMay` 190 · `aiMayUse` 191 · `AIOPT` 193 · `aiOpt` 197 · `v` 197 · `aiOfDomain` 198 · `aiState` 199 · `aiCompute` 210 · `aiCan` 215 · `AI_POWER` 218 · `aiPowerDraw` 219 · `aiJobOn` 228 · `aiMakes` 235 · `aiRemember` 236 · `aiWatchJobs` 245 · `aiLedger` 262 · `aiAfford` 270 · `aiSpend` 275 · `aiNote` 280 · `fmtClock` 281 · `AI_ASK` 284 · `aiAsk` 285 · `aiSpotNear` 301 · `aiStuck` 313 · `aiHand` 314 · `aiMayOrder` 316 · `aiBuild` 317 · `aiTimer2` 336 · `stepAIs` 337 · `aiResearchBonus` 370 · `AI_FOCUS` 373 · `aiTechScore` 379 · `aiRising` 385 · `aiCount` 386 · `aiPolarSpot` 388 · `AI_WORKS` 399 · `aiExtras` 401 · `aiDoBuild` 443 · `AI_COLLECT` 487 · `aiCollectorSpot` 488 · `aiPruneCollectors` 510 · `aiDoGrid` 524 · `aiBatteries` 532 · `AI_SELL` 535 · `aiSellLine` 536 · `aiDoTrade` 544 · `AI_HAUL` 577 · `aiHaulNeed` 578 · `aiDoLogistics` 579 · `aiRoadStretch` 594 · `aiRoadBlds` 595 · `roadScore` 605 · `aiDoRoads` 615 · `GAMBIT` 665 · `gambitEdges` 666 · `aiDoGambit` 688 · `computerLines` 755 · `aiTab` 765 · `showAIPanel` 766

## 26. `js/25-sound.js`

Sound (the owner's recordings).

**Sections**

- line 6: sound: the owner's own recordings (sounds/*.mp3)
- line 14: 2026-12-16 (owner: "music should replace previous sound effects", "Remove them, music only"): the effects below are
- line 157: (2026-12-16, owner: "Yes, but I do not like the sound effects that I had, you may make your own. (Note: The

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/25-sound.js`: `SND_FX` 16 · `SND` 17 · `SND_ZOOM` 18 · `SND_KIND` 19 · `SND_LOOPS` 20 · `SND_LEVEL` 21 · `SND_NEAREST` 22 · `SND_WORKER1` 23 · `SND_FILES` 24 · `sndZoom` 25 · `sndLoopify` 27 · `sndInit` 38 · `toggleMute` 53 · `sndStartLoop` 62 · `sndStopLoop` 73 · `sndClash` 80 · `stepSound` 84 · `sndTalking` 124 · `sndTapBuilder` 125 · `sndBuilderSays` 140 · `SFX` 163 · `sfx` 164

## 27. `js/26-galaxy.js`

The galaxy (GAL).

**Sections**

- line 6: the galaxy (2026-12-01): ~1,000 stars round your solar system, made from the map's seed

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/26-galaxy.js`: `GAL` 14

## 28. `js/27-cutscenes.js`

Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes.

**Sections**

- line 6: cutscenes: short scenes drawn in the game's own style, with text
- line 37: when the cutscenes play (round 25)
- line 108: starting and ending
- line 154: drawing helpers
- line 221: the kings
- line 383: spaceships, aliens, the galaxy
- line 680: the impact (the warship's scene)
- line 798: the texts
- line 818: the scenes
- line 978: the opening (2026-12-01): once per device, out to the whole galaxy and back to the Earth
- line 1045: the first colony ship (2026-12-16, owner: "when the first colony ship to another planet is launched it should
- line 1187: the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land
- line 1778: the title screen (2026-12-16, owner: "a beautiful super high def view of the planet earth (how it looks in the

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/27-cutscenes.js`: `CUT` 13 · `cutCv` 14 · `cutG` 16 · `cE` 17 · `c01` 18 · `cLerp` 19 · `cutCam` 21 · `cutPlanetZoom` 23 · `cutPlanet` 24 · `cutMain` 26 · `cutRivals` 32 · `cutState` 40 · `CUT_MODES` 41 · `homeRivals` 42 · `cutPlay` 44 · `cutFromHost` 50 · `cutWipe` 58 · `cutGangUp` 65 · `cutRaiseKings` 78 · `cutOnOpen` 92 · `askCreative` 102 · `cutStart` 109 · `cutEnd` 122 · `cutBefore` 134 · `cutAfter` 143 · `CUT_SERIF` 155 · `CUT_MONO` 156 · `cutText` 158 · `cutN` 188 · `cps` 188 · `cutStars` 190 · `cutSky` 191 · `cutFade` 200 · `cutRing` 202 · `cutBoom` 211 · `cutShade` 222 · `cutKing` 232 · `cutHall` 311 · `cutKings` 361 · `cutShipFlare` 387 · `cutAlienShipShape` 393 · `cutAlienShip` 399 · `cutDreadShape` 445 · `cutDreadnought` 450 · `shotPaths` 481 · `shotInk` 482 · `cutAlien` 510 · `cutHand` 563 · `cutGalaxy` 594 · `cutCockpit` 608 · `cutBarePlanet` 655 · `cutBlackHole` 668 · `CUT_CRATER` 683 · `cutNear` 684 · `cutCraterPx` 685 · `cutRand` 687 · `cutCrater` 690 · `cutEjecta` 743 · `cutFireball` 754 · `cutSmoke` 769 · `cutPlume` 781 · `cutPlanetOnScreen` 796 · `CUT_TEXT` 799 · `cutOut` 821 · `CUT_SCENES` 822 · `INTRO_KEY` 981 · `INTRO` 982 · `INTRO_QUOTE` 983 · `introView` 995 · `introEnds` 1000 · `introEase` 1010 · `introQuote` 1011 · `introWanted` 1031 · `introPlay` 1036 · `COLONY_CUT` 1050 · `colonyFirst` 1051 · `colonyTarget` 1059 · `colonyWide` 1065 · `cutRocket` 1072 · `colonyMusic` 1090 · `colonyAhead` 1097 · `colonyFly` 1102 · `colonyPad` 1113 · `cutQueue` 1134 · `cutLater` 1135 · `cutKingScene` 1139 · `cutFitText` 1180 · `cutTau` 1191 · `cutWorldName` 1193 · `cutCaravanRing` 1196 · `cutFold` 1242 · `cutMagsail` 1256 · `cutBeamDown` 1264 · `cutEnvoyPortrait` 1281 · `cutEnvoyLight` 1351 · `cutVelshari` 1367 · `cutHiveRock` 1436 · `cutKraal` 1479 · `cutKraalRim` 1552 · `cutSwarm` 1592 · `cutHazard` 1625 · `cutEnvoySpot` 1637 · `cutLandSpot` 1638 · `cutPreview` 1757 · `TITLE` 1789 · `titleWanted` 1790 · `titleView` 1796 · `titleNoteHost` 1803 · `titleArtMake` 1807 · `cRand` 1818 · `titleLights` 1820 · `titleArt` 1826 · `titleMenu` 1896 · `titleStart` 1922 · `titleNewHere` 1935 · `openingStart` 1941 · `SKIP` 1947 · `skipTap` 1948

## 29. `js/28-aliens.js`

The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm.

**Sections**

- line 6: the alien encounters (owner, 2026-12-02): the Vel'Shari come to trade, the Kraal Swarm comes to eat
- line 31: counting what the conditions ask for
- line 50: when they come: a chance in each 10 minutes once the conditions hold
- line 83: the Vel'Shari
- line 189: the panel: tap the envoy
- line 341: the Vel'Shari's hover-porters (rented)
- line 466: the Kraal Swarm
- line 525: planning the fall: which world, where, and how much warning the astronomers give
- line 645: each step
- line 784: your troops against it
- line 855: the Vel'Shari's legions
- line 872: seeing it
- line 957: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/28-aliens.js`: `AL` 13 · `alState` 26 · `alTrade` 33 · `alWiped` 35 · `alHaulers` 37 · `alSettled` 39 · `vsReady` 40 · `krReady` 47 · `krHint` 49 · `alRoll` 51 · `alTimer` 62 · `stepAliens` 63 · `VS` 85 · `vsTrust` 100 · `vsHere` 101 · `vsC` 103 · `vsArrive` 108 · `vsFocus` 129 · `vsLeave` 131 · `vsKept` 141 · `vsBreak` 142 · `vsStep` 144 · `vsOnProvoke` 171 · `vsOnNuke` 172 · `vsRare` 174 · `vsPrice` 179 · `vsPay` 181 · `vsCostTxt` 188 · `vsPanel` 190 · `vsDealName` 223 · `vsDealState` 224 · `vsRemote` 233 · `vsAgain` 234 · `vsAct` 235 · `vsBuy` 248 · `vsBackOut` 249 · `vsPledge` 250 · `vsSellH` 251 · `vsWhats` 252 · `vsCallHelp` 253 · `vsDeal` 255 · `vsSeal` 259 · `vsInfo` 273 · `vsSellHaulers` 280 · `updateWhats` 292 · `vsSize` 305 · `drawVelshari` 306 · `drawVsRing` 323 · `vsTap` 331 · `hovRent` 346 · `hovRecall` 350 · `hovSpare` 356 · `hovJob` 357 · `hovHome` 391 · `hovStep` 392 · `hovGo` 418 · `P_HOP` 423 · `hovArrive` 424 · `drawHover` 445 · `KRN` 476 · `KR` 488 · `krActive` 489 · `krWorldName` 490 · `krMap` 492 · `krNewMap` 502 · `krSaveMaps` 504 · `krPix` 511 · `drawKraalLayer` 518 · `krPick` 526 · `krRandomSpot` 543 · `krLead` 548 · `krPlan` 555 · `krWarn` 561 · `krLand` 566 · `krSeed` 581 · `krTake` 589 · `krClear` 615 · `krCost` 623 · `krSay` 644 · `krStep` 646 · `krSpread` 679 · `krFight` 704 · `krAmbush` 727 · `krMounds` 747 · `krLaunch` 753 · `krQueenDies` 764 · `krCollapse` 770 · `krBlast` 777 · `krAttack` 785 · `krStepAttack` 811 · `krEndAttack` 848 · `krHelp` 856 · `krHelpStep` 861 · `KRNhelp` 867 · `krHelpEnd` 868 · `krFocus` 873 · `krCount` 879 · `krBadge` 881 · `drawKraal` 892 · `krTap` 945 · `alSaveObj` 958 · `alLoadObj` 959

## 30. `js/29-climate.js`

Climate, seasons, weather, disasters and events.

**Sections**

- line 6: climate, seasons, weather, natural disasters and events (2026-12-02)
- line 86: biomes (home, maps made from now on)
- line 165: weather
- line 306: what the climate does to your farms (worked out every second for each farm)
- line 347: the climate's step: every world, once a second
- line 378: natural disasters
- line 1259: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 1351: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1564: v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters")
- line 1827: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1840: the season badge in the top bar, and the forecast it opens
- line 1891: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `TREEOFF` 160 · `treeBare` 161 · `vegSowable` 163 · `WX` 170 · `WX_MAXLIFE` 185 · `WX_SPAWN` 187 · `wxMake` 190 · `oceanNear` 221 · `y` 221 · `terraFrac` 222 · `wxNow` 225 · `WXS` 236 · `WXG` 237 · `wxStepWorld` 238 · `envK` 281 · `wxCell` 289 · `wxVessel` 291 · `portFrozen` 300 · `SEASON_WHEAT` 309 · `seasonWheat` 310 · `climFxAt` 319 · `climFarm` 327 · `droughtK` 345 · `climTimer` 348 · `climTickAll` 349 · `nationWheat` 372 · `winterWar` 374 · `winterK` 376 · `DIS_NAME` 383 · `DIS_ICON` 385 · `NO_DMG` 388 · `quakeName` 389 · `disOn` 390 · `shielded` 391 · `solarDown` 392 · `climHit` 395 · `climWreck` 417 · `climHurtNations` 425 · `climNear` 441 · `climSpot` 448 · `disChoices` 464 · `disStep` 481 · `disGap` 495 · `scopeWarn` 497 · `disStart` 499 · `disNote` 548 · `disTell` 549 · `disFocus` 550 · `disRun` 556 · `disStrike` 568 · `placeName` 611 · `windDir` 621 · `VOLC` 624 · `VKIND` 632 · `VNAMES` 638 · `VGEN` 639 · `VPART` 640 · `VROLE` 640 · `VR_CORE` 641 · `VR_CRATER` 641 · `volcGeom` 643 · `volcStamp` 650 · `volcGen` 691 · `volcanoes` 754 · `volcTileColor` 777 · `volcAll` 813 · `volcDeposits` 816 · `oceanNearR` 831 · `y` 831 · `volcDist` 832 · `volcStart` 834 · `volcFlow` 835 · `lavaTile` 858 · `COAST` 867 · `coastD` 868 · `floodStrike` 882 · `wallShield` 907 · `y` 907 · `flam` 909 · `fireStep` 917 · `burnOut` 949 · `fireTroops` 954 · `droughtCreep` 965 · `meteorHit` 979 · `NUKE_SCAR` 1012 · `nukeScar` 1013 · `craterFree` 1046 · `CRATER_CLAIM` 1068 · `craterClaim` 1069 · `climDepGone` 1071 · `stampCrater` 1075 · `climScarRaw` 1088 · `climScar` 1089 · `climLand` 1090 · `climEdits` 1092 · `stampCraterQuiet` 1102 · `climFxExpire` 1104 · `quakeSpot` 1126 · `FAULTS` 1131 · `RUPT` 1138 · `quakeRupture` 1139 · `VBORN` 1189 · `quakeVolcano` 1190 · `faults` 1214 · `distToSeg` 1224 · `wxSevere` 1227 · `evStep` 1260 · `evRun` 1290 · `strikeK` 1343 · `climResearchK` 1348 · `struck` 1349 · `CLMASK` 1353 · `climMasks` 1354 · `drawWorldRows` 1377 · `drawImgPart` 1388 · `CAP_EDGE` 1393 · `capEdge` 1394 · `drawWorldCap` 1408 · `CLIMV` 1422 · `drawClimateLayer` 1424 · `drawClimateLabels` 1445 · `WX_COL` 1458 · `drawWeather` 1460 · `drawRain` 1502 · `drawSnow` 1511 · `drawHurricane` 1520 · `drawTwister` 1536 · `drawBolt` 1556 · `onScr` 1566 · `drawVolcCones` 1571 · `drawEruption` 1605 · `drawLava` 1636 · `drawFire` 1660 · `drawFlood` 1689 · `drawQuake` 1718 · `shakeOn` 1739 · `quakeShake` 1740 · `drawMeteorIn` 1749 · `drawMeteorAfter` 1757 · `DRY_PAT` 1769 · `drawDrought` 1770 · `drawDisasters` 1787 · `drawAurora` 1812 · `PHONE_BAR` 1830 · `placeBadges` 1831 · `updateSeason` 1841 · `showForecast` 1857 · `portFrozenHere` 1887 · `dirWord` 1888 · `k` 1888 · `toggleClimateMap` 1889 · `climSaveObj` 1892 · `climLoadObj` 1896 · `sowSeason` 1913 · `carHalt` 1918 · `climRemote` 1925

## 31. `js/30-tutorial.js`

The tutorial.

**Sections**

- line 6: the tutorial: a guided tour, step by step

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/30-tutorial.js`: `TUT` 13 · `tutPic` 14 · `tutHome` 15 · `tutLook` 16 · `TUT_STEPS` 17 · `tutStart` 101 · `tutEnd` 108 · `tutShow` 112 · `tutAct` 130 · `tutFrame` 142

## 32. `js/31-notices-hud.js`

Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud).

**Sections**

- line 5: notifications and questions
- line 663: first-time tips (2026-12-16, owner: "tips show up the first time in each new game and they will also indicate
- line 689: the simplified view (2026-12-17, owner: "at the bottom of the menu, there is an option with a toggle. The
- line 713: the step-by-step reveal (2026-12-17, owner: ok to "a small version: the Pressure tab after your first war,
- line 732: the controls box (2026-12-17, owner: "ok" to 4c, "show the controls box once, then hide it": on a computer,

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/31-notices-hud.js`: `NOTE_LIFE` 13 · `NOTE_FADE` 13 · `NOTE_KIND` 19 · `NOTE_LOOK` 20 · `noteSeen` 21 · `noteGone` 22 · `noteFade` 28 · `noteLast` 30 · `noteClock` 31 · `notify` 46 · `modalOpen` 100 · `showModal` 101 · `closeModal` 114 · `EVLOG_MAX` 122 · `evLog` 123 · `evAt` 131 · `evGo` 132 · `showEventLog` 137 · `setPct` 148 · `setTroopPct` 153 · `toastTimer` 158 · `toast` 159 · `fmtCap` 166 · `RUNS_OUT` 171 · `uniWarn` 172 · `uniWarnAt` 172 · `warnMark` 173 · `hudBarAt` 183 · `hudLive` 184 · `fmtBar` 192 · `fitBar` 194 · `updateHud` 203 · `updateHover` 334 · `WEAPON_RING` 411 · `drawHBomb` 415 · `drawMissiles` 483 · `drawBuildPreview` 623 · `TIPS` 668 · `tip` 679 · `SIMPLE` 696 · `setSimple` 698 · `applySimple` 705 · `REVEAL` 718 · `revealed` 723 · `reveal` 724 · `CTL_BOX` 737 · `helpSeen` 738 · `helpStart` 741 · `showControls` 748

## 33. `js/32-multiplayer.js`

Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS.

**Sections**

- line 5: multiplayer: two players, one world. The host's game runs the world; the friend's game shows it
- line 21: game codes: six letters and digits that say everything a friend's game needs
- line 45: the wire: PeerJS (or, for testing, two tabs of one browser)
- line 278: the waiting room
- line 297: starting a multiplayer game (from New map): host one, or join one with a code
- line 353: the host: snapshots out, orders in
- line 433: Rivals: two whole players
- line 802: the friend: lay the host's world over this one
- line 917: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/32-multiplayer.js`: `MP` 11 · `mpGuest` 14 · `mpRival` 15 · `SNAP_EVERY` 16 · `mpLink` 18 · `mpTestQ` 20 · `MP_ABC` 24 · `MP_MODES` 25 · `mpCodeSeed` 26 · `mpMakeCode` 31 · `mpReadCode` 39 · `mpLoadPeer` 47 · `LINK` 58 · `MP_NET` 59 · `mpPeerId` 60 · `mpOpen` 61 · `mpBusy` 63 · `mpSend` 68 · `mpOnData` 74 · `mpPeerOpts` 84 · `MP_NETERR` 90 · `mpUp` 92 · `mpWire` 97 · `mpDrop` 108 · `mpPeer` 118 · `mpDial` 160 · `mpWatch` 171 · `mpConnect` 198 · `mpAwake` 231 · `mpBanner` 238 · `mpLost` 246 · `mpStart` 255 · `mpCodeShown` 272 · `mpJoinScreen` 273 · `mpStatusText` 279 · `mpStatus` 280 · `mpWaitingRoom` 281 · `mpSetup` 298 · `mpHostSetup` 311 · `mpJoinSetup` 328 · `mpJoin` 339 · `mpHost` 347 · `mpSnapshot` 354 · `mpLiveSave` 368 · `MP_DROP` 369 · `mpClean` 370 · `mpLive` 371 · `MP_FULL_GAP` 389 · `MP_AHEAD` 389 · `mpMapKey` 391 · `mpB` 399 · `mpSlim` 400 · `mpSentFull` 414 · `MP_LOAD_SHARE` 421 · `MP_GAP_MAX` 421 · `mpFullGap` 422 · `mpHostTick` 423 · `RIV` 441 · `rivals` 442 · `runsOf` 443 · `eachRun` 444 · `aiRelease` 445 · `setTileTo` 453 · `mirrorBuildings` 465 · `rivDestroyed` 483 · `loseUnits` 491 · `myUnits` 495 · `realmSummary` 496 · `rivWorldMsg` 504 · `rivRealmMsg` 519 · `rivApplyRealm` 528 · `rivApplyWorld` 565 · `rivTick` 597 · `rivStart` 606 · `rivSyncWars` 634 · `rivOnWar` 643 · `RIV_HELD` 652 · `rivGiveBack` 653 · `rivOffer` 660 · `rivOnOffer` 675 · `rivOnAnswer` 695 · `mpOnMsg` 714 · `mpPickNation` 794 · `mpApply` 803 · `MP_KEEP_CLIM` 820 · `mpApplySlim` 822 · `mpApplyRest` 832 · `mpLight` 862 · `toGuestView` 889 · `MP_ORDERS` 919 · `MP_HOST_ONLY` 922 · `mpRef` 923 · `mpDeref` 935 · `MP_FN` 945 · `mpWrap` 946 · `mpRunCmd` 974

## 34. `js/33-tech-tree.js`

The in-game tech tree: choosing research (owner, 2026-12-03, v88).

**Sections**

- line 5: the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/33-tech-tree.js`: `TECH_BRANCH` 14 · `TT_BRANCHES` 28 · `TT_ERAS` 29 · `TECH_ICON` 32 · `techIcon` 39 · `TT` 47 · `TT_COLW` 48 · `TT_ROWH` 48 · `ttLayout` 50 · `ttState` 78 · `openTechTree` 85 · `closeTechTree` 116 · `ttRing` 118 · `ttNow` 119 · `SUGGEST_UNTIL` 130 · `ttSuggest` 131 · `ttDraw` 139 · `ttCard` 168 · `ttTick` 193 · `askResearch` 201

## 35. `js/34-raiders-events.js`

The realm's age, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. (Raiders: js/59-raiders.js.)

**Sections**

- line 11: the early events (they join the climate's events: evStep picks one every 8 to 12 minutes)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/34-raiders-events.js`: `realmEra` 9 · `earlyEvents` 13 · `weddingNation` 20 · `EARLY_EV` 24

## 36. `js/35-age-styles.js`

Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/35-age-styles.js`: `AGE_STYLE` 11 · `AGE_STYLE_NAME` 12 · `AGE_PAL` 14 · `ageOf` 22 · `ERA_MEMO` 24 · `nationEra` 25 · `ASH` 27 · `ageHouse` 29 · `ageLandmark` 68 · `ageShapes` 95 · `AGE_RAS_ASKED` 110 · `ageSprite` 111 · `ageSpriteFor` 123 · `rkTowerSprite` 128 · `agePixel` 140 · `newAgeNote` 145

## 37. `js/36-protectorates-diplomacy.js`

More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates.

**Sections**

- line 8: new treaties (they join TREATY, so they show as chips, lapse and renew like the others)
- line 62: pacts at war time: called by callAllies(victim, attacker) wherever a war starts
- line 95: denouncing, gifts, technology exchange, reparations
- line 149: demands (both ways)
- line 244: protectorates
- line 393: calls for aid (owner's rules): the first two times a protectorate asks during a war you may wait (it
- line 442: agreeing a protectorate
- line 483: the panel: a row of extra buttons, and what each one does (dipAction routes here)
- line 631: between the two human players in Rivals (v92; owner: "yes" to protectorates there too)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/36-protectorates-diplomacy.js`: `PROT_OP` 12 · `PROT_POWER` 12 · `sidePower` 15 · `powerRatio` 20 · `B` 20 · `popularity` 22 · `aiTreatyMore` 28 · `signTreatyMore` 48 · `tradeBanned` 54 · `pactBusy` 63 · `pactsCall` 64 · `denounce` 98 · `sendGift` 105 · `techsFor` 115 · `aiTechSwap` 116 · `doTechSwap` 125 · `aiPeaceRep` 131 · `doPeaceRep` 138 · `DEMANDS` 150 · `borderTown` 160 · `demandWhy` 167 · `settlementsOfN` 177 · `aiDemand` 179 · `doDemand` 186 · `aiDemandYou` 199 · `keptAway` 240 · `tradeOffWith` 241 · `backedOff` 242 · `LIMITS` 248 · `protList` 255 · `protWord` 256 · `protOf` 257 · `sameRulerK` 261 · `q` 261 · `protsBy` 262 · `limText` 263 · `limCount` 264 · `protForbids` 266 · `protStart` 270 · `warsOf` 289 · `vassalWars` 290 · `vassalCool` 302 · `vassalFollowStep` 303 · `vassalJoins` 316 · `vassalHeld` 318 · `protEnd` 319 · `protIncome` 324 · `protStep` 325 · `protRebel` 359 · `protDefied` 372 · `protObey` 381 · `aidKey` 396 · `aidCheck` 397 · `aidAsk` 403 · `aidMenu` 414 · `doAid` 429 · `protWhy` 444 · `aiProtAccept` 453 · `protTermsFrom` 460 · `aiForceProt` 469 · `dipMoreHtml` 484 · `pickNation` 508 · `dipMore` 512 · `protLimFrom` 594 · `protLimStr` 595 · `protDialog` 597 · `ptTerms` 622 · `rivHuman` 636 · `rivProtOffer` 637 · `rivOnProtOffer` 643 · `rivOnProtAnswer` 652 · `rivProtEnd` 660 · `rivProtMsg` 662 · `rivAidAsk` 681 · `rivAidMenu` 688

## 38. `js/37-surrender.js`

Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory.

**Sections**

- line 18: tribute: gold a minute, for a while (tribute) or for good (a tributary)
- line 86: a vassal asking to become a protectorate (owner: only when the overlord likes it very much, and even then it may say no)
- line 111: the land: distances, border strips, your territories on every world
- line 225: worth: what a surrender hands over, as the nations weigh it
- line 268: you surrender: a nation's answer (accept, refuse, or the terms it would take)
- line 331: total surrender
- line 389: concealed territory (owner: "it will appear to the other player like you completely surrendered")
- line 425: the terms window: demanding their surrender, offering yours, or (total surrender) dictating
- line 577: between the two players in Rivals

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/37-surrender.js`: `TRIB_T` 12 · `VAS_UP` 13 · `HIDE_D` 14 · `FIND_D` 15 · `SV_STRIP_MAX` 16 · `tribList` 20 · `tribOf` 21 · `tribAdd` 22 · `tribEnd` 28 · `tribWord` 29 · `yourIncome` 31 · `tribStep` 33 · `tribRefuses` 66 · `tribStop` 72 · `aiProtUp` 87 · `vassalsAskUp` 98 · `svDistFrom` 113 · `sideTile` 126 · `SV_NEAR` 128 · `svNearest` 129 · `svNearest0` 130 · `svStrip` 140 · `svStrip0` 141 · `svTowns` 147 · `svTowns0` 148 · `svMyDomains` 154 · `holdsOn` 160 · `svDomDist` 166 · `svHiddenFrom` 174 · `svFront` 182 · `cedeTile` 189 · `svCede` 198 · `svOnCede` 205 · `domTiles` 223 · `yourWorth` 226 · `svSubValue` 233 · `svOfferValue` 241 · `svSummary` 252 · `aiSurrOffer` 269 · `svGive` 294 · `svGive0` 295 · `svSubStart` 325 · `svAiChoice` 333 · `svLose` 341 · `svLose0` 342 · `svWin` 369 · `svWinChoice` 370 · `svApply` 379 · `hiddenList` 391 · `fooled` 392 · `svConceal` 393 · `svFound` 395 · `hiddenStep` 408 · `svContact` 421 · `svStep` 423 · `svD` 427 · `svNew` 428 · `svOpen` 429 · `svOne` 435 · `svGiver` 436 · `svRecv` 437 · `svHave` 438 · `svShow` 443 · `svTotalHtml` 459 · `svGoodsHtml` 472 · `svLandHtml` 483 · `svLandText` 496 · `svSubHtml` 503 · `svWire` 524 · `svSend` 545 · `svDip` 555 · `svRivGet` 579 · `svRivMsg` 588 · `svRivWinChoice` 645

## 39. `js/38-explore.js`

Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds.

**Sections**

- line 27: the explored map of one world (game.fog, kept per world)
- line 143: Explore: send a party at a spot in the haze
- line 200: the haze, drawn over the map
- line 247: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/38-explore.js`: `FOG` 13 · `HAZE_RGB` 25 · `fogNew` 29 · `fogOf` 30 · `fogOn` 33 · `nationsSeek` 34 · `fogTotal` 35 · `fogShare` 36 · `explored` 37 · `knownList` 39 · `isKnown` 40 · `discover` 41 · `fogMark` 49 · `fogReveal` 56 · `fogCheckDone` 64 · `fogCongrats` 74 · `fogDist` 83 · `fogNear` 103 · `fogNations` 114 · `fogSeeNations` 123 · `fogT` 133 · `fogNT` 133 · `fogTick` 134 · `exploreCost` 144 · `lineTiles` 146 · `explorePlan` 152 · `startExplore` 167 · `stepExplorer` 179 · `drawExplorers` 188 · `fogExpedition` 198 · `FOGC` 203 · `fogBlurred` 204 · `fogPicture` 213 · `drawFog` 236 · `fogSave` 248 · `FOG_LEGACY` 258 · `fogLoad` 259

## 40. `js/39-labs.js`

The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one).

**Sections**

- line 12: the labs
- line 198: the ready-made world
- line 308: starting a lab (from start(), instead of the tutorial and the welcome)
- line 328: the lab bar
- line 366: bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/39-labs.js`: `LAB_LIST` 18 · `LAB_ID_` 190 · `LAB` 191 · `labSpeed` 192 · `labBuildOK` 193 · `labCmdOK` 194 · `labUiOK` 195 · `labNo` 196 · `labTech` 199 · `labGrow` 205 · `labSettle` 213 · `labPlace` 215 · `labFleet` 232 · `labTroops` 233 · `labCars` 234 · `labNear` 235 · `labNearWar` 237 · `labMeet` 245 · `labMoods` 246 · `g_op` 247 · `labForts` 249 · `labSecond` 257 · `labTriumph` 285 · `labDisaster` 293 · `labEvent` 299 · `labNextAge` 300 · `labStart` 309 · `labBar` 329 · `labMarks` 354 · `LABLOG` 367 · `labLog` 368 · `labClock` 369 · `labReport` 377 · `labBugDialog` 385 · `labBugSend` 392

## 41. `js/40-water.js`

Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them.

**Sections**

- line 169: the launch pads' own stores
- line 274: space stations drink too (they recycle most of it once you know Closed-loop Water Recycling)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/40-water.js`: `WT` 15 · `WET_ARIES` 19 · `worldWet` 20 · `drinks` 22 · `waterRecovery` 24 · `recyclingPercent` 29 · `connectCoolant` 33 · `prepareCooling` 49 · `spendCoolant` 78 · `allocateWaterPower` 91 · `drawCoolantPipes` 101 · `recyclersCover` 124 · `wDrv` 128 · `wDrvKey` 128 · `waterUse` 129 · `waterStep` 137 · `iceStep` 152 · `padStore` 170 · `padTopUp` 172 · `padFuelJob` 178 · `rocketWaterJob` 197 · `wSpots` 214 · `waterSpot` 215 · `waterArrive` 232 · `waterDropJob` 263 · `padStoreLine` 268 · `stationWater` 275 · `stationWaterWant` 286 · `waterCardLines` 288

## 42. `js/41-dispatch.js`

Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/41-dispatch.js`: `PORTER_MODE` 21 · `porterOld` 23 · `DISPATCH` 24 · `yardCalls` 27 · `pingYard` 28 · `answerYards` 38 · `offerCursor` 82 · `dispAt` 83 · `heatAdd` 86 · `heatOf` 92 · `cellKey` 94 · `freeGrid` 97 · `freeTaken` 106 · `nearestFree` 108 · `carPrelude` 139 · `dispatch` 146 · `carRareJob` 328 · `nextDispatcher` 361 · `dispatchAll` 362

## 43. `js/42-storage-sales.js`

Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card.

**Sections**

- line 51: selling, every few seconds (on each world in hand, from tickAll)
- line 96: other worlds: the excess goes home by rocket, only when it must
- line 128: the resource card: tap a resource in the top bar
- line 162: (1.59, owner 2026-12-11) "Upgrade all", like the porters'

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/42-storage-sales.js`: `sellOn` 19 · `saleLeft` 21 · `storeFull` 26 · `yardStopped` 30 · `saleTake` 37 · `setSellExcess` 43 · `saleWord` 49 · `stepSales` 52 · `storeIn0` 69 · `sellLot` 71 · `salePaid` 92 · `saleValue` 97 · `saleRocket` 98 · `saleLoad` 112 · `saleLanded` 124 · `showResCard` 129 · `resLabel` 146 · `bindResCards` 148 · `UPFAM` 166 · `upFamOf` 167 · `nextUp` 169 · `setAutoUp` 176 · `autoUpT` 177 · `stepAutoUp` 178

## 44. `js/43-updates.js`

The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/43-updates.js`: `UPDATES` 17 · `GAME_VERSION` 182 · `SEEN_KEY` 183 · `updateIdx` 185 · `isTweak` 191 · `showUpdateLog` 204 · `updateNotice` 211

## 45. `js/44-relay.js`



**Sections**

- line 22: the smallest MQTT client that does the job: connect, listen on one channel, send, keep alive
- line 73: messages: packed, cut into pieces, put back together
- line 109: the relay as a line

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/44-relay.js`: `RELAY` 11 · `relayTestQ` 18 · `relayUrls` 19 · `relayUp` 20 · `RELAY_TE` 23 · `RELAY_TD` 24 · `relayLen` 25 · `relayStr` 26 · `relayPacket` 27 · `relayBytes` 28 · `relayTopic` 29 · `relayOpen` 31 · `relayRead` 51 · `relayB64` 74 · `relayUnB64` 75 · `relaySend` 76 · `relayPiece` 88 · `relayTidy` 104 · `relayConn` 110 · `relayArrived` 117 · `relayWatch` 133 · `relayBusy` 150 · `relayStart` 151

## 46. `js/45-realm.js`

Your people: a hidden mood in each territory, and the realm's events (golden ages, triumphs, festivals, statues, strikes and the like).

**Sections**

- line 75: the step: every 2 s, each territory on each world, then the realm, then a few nations
- line 238: petitions: a town asks for something (not too often)
- line 265: the realm as a whole: triumph's glow, the jubilee, a great inventor, peace and prosperity, space
- line 348: triumphs: a big or dangerous war won
- line 380: statues: the people raise one (never built by hand); C null = your capital on the home world
- line 406: the nations: golden ages and war weariness, a few nations a look (kept cheap: owner)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/45-realm.js`: `RLM` 17 · `pickOne` 36 · `realmG` 38 · `realmOf` 45 · `realmGoldK` 47 · `realmWorkK` 48 · `realmGrowK` 49 · `realmAtkK` 50 · `realmFearK` 51 · `realmGoldIn` 55 · `rNote` 61 · `realmStyle` 68 · `bigTown` 72 · `townName` 73 · `rmT` 76 · `realmStep` 77 · `realmTerritory` 102 · `realmGolden` 180 · `realmGreatGolden` 195 · `realmFestival` 201 · `realmRefugees` 211 · `realmShot` 222 · `realmHit` 229 · `farmsOf` 239 · `realmPetition` 240 · `realmPetCheck` 254 · `realmRealm` 266 · `realmFreed` 343 · `realmWarEnd` 350 · `STATUE_TYPES` 381 · `realmStatue` 382 · `rmNi` 407 · `realmNations` 408 · `natGrowK` 424

## 47. `js/46-music.js`

Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments.

**Sections**

- line 67: timbres: one cycle of each instrument's sound, shaped by the resonances of a voice, a reed, a horn
- line 97: the instruments, played into one recording
- line 205: composing: a piece is a list of notes, written before it is played
- line 225: the building blocks of a new piece: a key, chords, a motif grown into a melody, accompaniment, a beat
- line 490: recording a piece (in the quiet before it plays)
- line 510: the conductor: what to play, and when

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/46-music.js`: `MUS` 17 · `MUS_CFG` 18 · `MUS_SONGS` 37 · `MUS_ERA` 60 · `musRnd` 63 · `musPick` 64 · `musHz` 65 · `MUS_VOW` 68 · `MUS_TIMBRE` 69 · `MUS_WAVES` 80 · `musCoef` 82 · `musBand` 98 · `MUS_THEME` 206 · `musTriad` 211 · `MUS_MAJ` 213 · `musCompose` 215 · `MUS_SCALES` 226 · `MUS_MINORISH` 227 · `MUS_NEXT` 229 · `musDeg` 234 · `musChord` 236 · `musProg` 242 · `musVoice` 253 · `musMotif` 262 · `musMelody` 272 · `musPattern` 298 · `musKeyOf` 307 · `musClamp` 308 · `musPeace` 311 · `musBeat` 365 · `musWar` 374 · `musSpace` 432 · `musThemePiece` 451 · `musRender` 491 · `musMood` 513 · `musCalm` 533 · `musFighting` 534 · `musFlags` 535 · `musLate` 537 · `MUS_CUE_RANK` 545 · `musCue` 546 · `musSongFor` 555 · `musProfileFor` 575 · `musGenMood` 579 · `musBus` 583 · `musDuck` 587 · `musUnlock` 592 · `musStart` 607 · `musFadeOut` 646 · `musGap` 655 · `musWrite` 657 · `stepMusic` 663 · `musPlayNow` 701 · `musMute` 714 · `musSetting` 726 · `musRemember` 727 · `musBoot` 731 · `musWake` 741 · `musTryPlay` 751 · `musButtonLabel` 762 · `musHideButton` 770 · `musButton` 771 · `musTitleFirst` 783 · `musTitle` 784 · `musPlayTitle` 790 · `musNextTitle` 794 · `musLeaveTitle` 799 · `musPlayIntro` 804 · `musIntro` 807

## 48. `js/47-objectives.js`

The first goals: the controls open one by one as the player reaches them (2026-12-17)

**Sections**

- line 8: A new world starts with five goals in a small box at the top left. Each one done opens more of the game, with a small

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/47-objectives.js`: `OBJ_STEPS` 16 · `OBJ_GIFT` 23 · `objActive` 26 · `objStep` 27 · `objBegin` 29 · `objCount` 35 · `objDone` 44 · `objEnd` 56 · `objApply` 58 · `objTypes` 72 · `OBJ_HALF` 78 · `OBJ_HALF_GOLD` 78 · `objHalf` 79

## 49. `js/48-yossi.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/48-yossi.js`: `foundTiles` 4 · `foundIndex` 4 · `buildingList` 5 · `closeFinder` 39 · `openFinder` 43 · `visitFound` 50 · `markFound` 66 · `planning` 84 · `plans` 85 · `pauseLabel` 86 · `planOrder` 92 · `setPlanning` 105 · `townFrames` 123 · `townWalker` 124

## 50. `js/49-contracts.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/49-contracts.js`: `VAULT` 2 · `vaultTime` 9 · `vaultWorld` 10 · `vaultCountry` 11 · `vaultPosts` 12 · `vaultTroops` 13 · `vaultPanel` 14 · `vaultOrder` 91 · `vaultStep` 144 · `vaultDefend` 182 · `vaultDraw` 198

## 51. `js/50-lobby.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/50-lobby.js`: `MAX_HUMANS` 4 · `roomLimit` 5 · `DIRECTORY` 6 · `lobbyText` 7 · `lobbyGet` 10 · `lobbyPut` 11 · `lobbyPublish` 12 · `lobbyStop` 16 · `lobbyStart` 23 · `lobbyDraw` 63 · `lobbyTitle` 81 · `lobbyForm` 101

## 52. `js/51-rooms.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/51-rooms.js`: `ROOM` 4 · `roomSlots` 9 · `roomState` 19 · `roomPerson` 20 · `roomWorldId` 21 · `roomName` 22 · `roomLabels` 23 · `roomRoster` 36 · `roomAdvertise` 48 · `roomChanged` 51 · `roomChoose` 56 · `roomSeed` 80 · `roomAs` 107 · `roomRival` 112 · `roomWorld` 118 · `roomMap` 126 · `roomReceiveMap` 133 · `roomCheckRealm` 175 · `roomTick` 184 · `ROOM_MAIL` 208 · `roomRoute` 209 · `roomSend` 226 · `roomAlgo` 240 · `roomSig` 241 · `roomKeys` 242 · `roomFree` 255 · `roomWrite` 256 · `roomAccept` 261 · `roomMessage` 288 · `roomField` 347 · `roomWire` 351 · `roomPlay` 391 · `roomAble` 400 · `roomYield` 404 · `roomPromote` 414 · `roomPeer` 433 · `roomDial` 463 · `roomWatch` 469 · `roomStart` 505

## 53. `js/52-sync.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/52-sync.js`: `SYNC_VERSION` 4 · `SYNC_RETRY` 4 · `syncStats` 5 · `syncBytes` 6 · `syncFingerprint` 9 · `syncPart` 16 · `syncExpand` 26 · `syncLayers` 37 · `syncPacket` 43 · `syncWrite` 47 · `syncSend` 66 · `syncReady` 78 · `syncRetry` 84 · `syncReceive` 92 · `syncApplied` 126

## 54. `js/53-setup.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/53-setup.js`: `quietDisplay` 3 · `deviceSettings` 4 · `exercises` 18 · `practiceMenu` 20 · `practiceStart` 37 · `scenarioFields` 78 · `scenarioForm` 84 · `readScenario` 112 · `scenarioTech` 122

## 55. `js/54-goals.js`

Celebrations (the banner with confetti), and the goal to build the university (1.81).

**Sections**

- line 6: A celebration: a banner under the top bar with confetti falling behind it, gone by itself after a few seconds. It never
- line 49: The university goal (1.81, owner: "yes" to making it a proper goal with a celebration). Research stops at Mechanics
- line 85: Three goals for each age (1.82, owner: "yes 100 gold and a cheer"). Optional: nothing waits on them and nothing is lost by

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/54-goals.js`: `CHEER` 9 · `cheer` 10 · `cheerNext` 14 · `confetti` 28 · `uniGoalAt` 54 · `uniStopped` 55 · `uniGoal` 56 · `uniTap` 78 · `mineB` 89 · `forCount` 90 · `goalLinks` 91 · `AGE_GOALS` 92 · `GOAL_GOLD` 104 · `goalAt` 105 · `goalsOn` 106 · `goalsAll` 107 · `e` 107 · `stepGoals` 108 · `goalsToggle` 129 · `goalsDraw` 130

## 56. `js/55-kings.js`

Kings with faces: each nation's king and his sons, what he remembers of you and of the other kings, his portrait (1.82).

**Sections**

- line 6: Every real nation has a king (owner, 2026-12-22). He rules the territory he lives in; each of the nation's other
- line 98: what he remembers
- line 128: his portrait: drawn once for each face, colours and mood, kept as a picture
- line 182: in the diplomacy panel

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/55-kings.js`: `KG` 14 · `KING_A` 15 · `KING_B` 16 · `ROMAN` 17 · `KMEM` 19 · `kingly` 37 · `kingRnd` 38 · `kingBorn` 40 · `kingName` 47 · `kingLands` 49 · `kingNext` 55 · `kingK` 55 · `stepKings` 57 · `kingCheck` 63 · `kingFalls` 86 · `kingMem` 100 · `kingFade` 106 · `kingBond` 108 · `kingPair` 115 · `kingWord` 116 · `kingWarK` 118 · `kingRally` 120 · `KING_PICS` 129 · `kingPic` 130 · `kingFace` 138 · `kingMood` 183 · `kingSays` 184 · `kingHtml` 193

## 57. `js/56-council.js`

Ways to win (conquest, science, diplomacy), the race with the rivals, the World Council, joint studies, and who won a multiplayer round (1.82).

**Sections**

- line 11: Ways to win (owner, 2026-12-22). Conquest is the absolute one: no rival left on the home world, a big glamorous window.
- line 125: the rivals' race
- line 158: The World Council (owner, 2026-12-22: votes on wars, embargoes and nuclear bans). It is founded once a nation or you know
- line 271: a joint study with a friendly nation, and the council's year of science
- line 294: the window: the council, and the race to win
- line 342: Who won a multiplayer round (owner, 2026-12-22). In a Rivals world with two or more players, the leading game works out the

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/56-council.js`: `moreG` 6 · `realNations` 7 · `soloLike` 8 · `WIN` 22 · `workDone` 23 · `bondOf` 24 · `winState` 25 · `winNext` 31 · `stepWins` 32 · `winAim` 50 · `setAim` 51 · `winBy` 57 · `winText` 65 · `winWindow` 71 · `winGrand` 78 · `worldMini` 112 · `stepRace` 126 · `rivalWins` 152 · `CNC` 165 · `councilOf` 166 · `councilLaw` 167 · `seatName` 168 · `MOTION` 169 · `stepCouncil` 176 · `councilMoot` 194 · `councilIdea` 196 · `councilCall` 209 · `councilVote` 216 · `councilLean` 219 · `councilSays` 230 · `councilTally` 231 · `councilCount` 236 · `councilPass` 248 · `councilShuns` 261 · `councilNuked` 263 · `STUDY` 272 · `studyOn` 273 · `studyBoost` 274 · `studyWhy` 275 · `studyStart` 283 · `stepStudy` 288 · `councilTab` 295 · `councilOpen` 296 · `councilShut` 297 · `seatPic` 298 · `mood` 298 · `bar` 299 · `c` 299 · `councilDraw` 300 · `councilTap` 331 · `councilPut` 339 · `ROUND` 350 · `roundMine` 351 · `roundOk` 357 · `roundJudge` 359 · `roundTick` 372 · `roundKeep` 380 · `roundTitle` 387

## 58. `js/57-chronicle.js`

The realm's chronicle: a book that writes itself as you play, a chapter for each age, with an epilogue (1.82).

**Sections**

- line 6: The chronicle (owner, 2026-12-22: "make it epic"). Every moment that matters gets a sentence in an old storyteller's voice,
- line 108: the pictures: each age's town against its sky
- line 135: the book

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/57-chronicle.js`: `CHR` 12 · `chronG` 13 · `chronPick` 14 · `k` 14 · `chronMe` 15 · `ORD` 16 · `chronWhen` 17 · `chronCap` 18 · `chronAdd` 20 · `chronEvent` 30 · `chronBanner` 56 · `CHR_FIRST` 64 · `chronBuilt` 70 · `CHR_AGE` 71 · `CHR_DAWN` 76 · `CHR_TECH` 79 · `chronAge` 82 · `chronHeard` 83 · `stepChronicle` 84 · `chronEnd` 101 · `CHR_SKY` 109 · `chronPicture` 110 · `ROM` 136 · `chEsc` 137 · `q` 137 · `chronOpen` 138 · `chronShut` 155 · `chronText` 156 · `chronShare` 157

## 59. `js/58-cais-command.js`

The C.A.I.S. beyond the economy (1.86): early warning, war command and its strategies, seeking peace, diplomacy, and its sulks.

**Sections**

- line 9: strategies
- line 148: early warning
- line 193: seeking peace
- line 240: diplomacy
- line 286: it sulks (owner, 2026-12-23: "a fun mini rebellion … being rebellious and causing some minor issues")

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/58-cais-command.js`: `STRATS` 12 · `AI_WAR` 21 · `aiMine` 22 · `aiTroops` 23 · `aiForecast` 26 · `aiRaidOn` 36 · `aiFoes` 37 · `aiMayStrat` 38 · `aiPlan` 40 · `aiGuardOf` 61 · `aiHoldK` 68 · `aiAmbush` 70 · `aiTargets` 81 · `aiStrike` 89 · `aiHomeward` 98 · `aiDoWar` 99 · `aiPillageHome` 135 · `aiDoWarning` 151 · `AI_PEACE` 194 · `aiPressure` 196 · `aiDoPeace` 207 · `AI_DIPLO` 241 · `aiDoDiplo` 242 · `aiWarPanel` 270 · `SULK` 290 · `SULK_WHY` 291 · `SULK_DO` 292 · `aiSulking` 301 · `aiSulkK` 302 · `aiHolds` 303 · `aiSulkOk` 304 · `aiSulk` 305 · `aiSoothe` 316 · `stepSulk` 327 · `aiSulkBanner` 346

## 60. `js/59-raiders.js`

Raiders (1.87): warlords with a name, a face and a memory; raids that ride over the map, go round or through walls, and carry the loot home; paying, hiring, recruiting and settling them.

**Sections**

- line 73: the way over land
- line 107: once a second: camps come, grow, ride out and go
- line 177: what a warlord does next
- line 211: riding out
- line 259: every tick: parties ride, loot, fight and carry it home
- line 387: your soldiers against them
- line 500: talking to them
- line 551: the orders (multiplayer orders too)
- line 630: how they look
- line 680: how they look on the map (refined in 1.87.1: each picture is drawn once and kept)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/59-raiders.js`: `RAID` 13 · `RANKS` 38 · `WARLORD` 41 · `WL_KEYS` 47 · `WL_M` 48 · `WL_F` 48 · `WL_BY` 49 · `raidGoods` 51 · `raidX` 52 · `raidMen` 54 · `raidMax` 55 · `raidOn` 56 · `raidAge` 57 · `raidWait` 58 · `raidOf` 59 · `raidT` 60 · `raidShe` 61 · `raidId` 62 · `raidOut` 63 · `raidLeader` 64 · `rpick` 69 · `raidFix` 71 · `raidWay` 77 · `raidStep` 108 · `raidSpot` 149 · `raidSpawn` 162 · `raidLook` 175 · `raidMove` 178 · `raidDemand` 198 · `raidChallenge` 204 · `raidGoal` 212 · `raidParty` 214 · `raidStrike` 219 · `raidReach` 245 · `raidOnNation` 251 · `raidGlide` 260 · `raidBatter` 272 · `ridersTick` 281 · `raidPace` 298 · `raidSally` 300 · `raidThere` 307 · `raidGrow` 322 · `raidTurn` 332 · `raidLoot` 338 · `raidDrop` 354 · `raidNationHit` 362 · `raidShare` 380 · `raidForce` 389 · `raidSend` 400 · `raidMarch` 413 · `raidHomeward` 432 · `raidFights` 442 · `raidFall` 484 · `raidBribe` 501 · `raidHire` 502 · `raidStr` 503 · `raidNeed` 505 · `raidBusy` 506 · `raidCard` 508 · `raidStrMax` 519 · `k` 519 · `roundRes` 520 · `raidTalk` 521 · `raidHireList` 535 · `raidJoinCost` 540 · `raidSettleCost` 540 · `raidRoom` 541 · `raidBow` 543 · `attackRaiders` 552 · `huntRiders` 560 · `duelRaiders` 567 · `bribeRaiders` 573 · `hireRaiders` 581 · `recruitRaiders` 589 · `settleRaiders` 590 · `raidTakeIn` 591 · `raidWelcome` 607 · `raidTap` 617 · `raidRiderCard` 623 · `RAIDER_PICS` 631 · `raiderPic` 632 · `WL_COL` 640 · `raiderFace` 641 · `raidTone` 682 · `f` 682 · `raidEdge` 684 · `RIDER_SPR` 693 · `RIDER_COAT` 693 · `RIDER_STAND` 694 · `RIDER_STEP` 695 · `riderSpr` 700 · `CAMP_SPR` 744 · `CAMP_U` 744 · `campSpr` 745 · `raidFlame` 802 · `drawRaiders` 807

## 61. `js/60-ground.js`

2.0: what comes out of the ground: geothermal plants, grow-light farms, seismographs.

**Sections**

- line 5: Owner (2026-12-24, docs/tech-notes.md): geothermal "only ... on ice or by/on volcanos. When placed on ice it would have to
- line 15: geothermal
- line 36: their step (from tick, after the ice drills; the world in hand)
- line 79: the seismograph
- line 117: on the map
- line 167: its card, and why it can't stand somewhere

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/60-ground.js`: `GEO` 11 · `GROWL` 12 · `SEISMO` 13 · `geoSource` 17 · `geoReady` 26 · `geoMW` 27 · `groundCount` 29 · `groundStep` 37 · `seismoOn` 80 · `seismoHears` 81 · `seismoMost` 83 · `seismoLeft` 84 · `seismoFind` 86 · `sideTaken` 115 · `GROUND_ART` 118 · `drawGround` 119 · `groundPreview` 154 · `groundWhy` 168 · `groundCard` 169

## 62. `js/61-supply.js`

2.0: supply lines (Military Logistics): armies far from home need the way behind them open.

**Sections**

- line 5: Owner (2026-12-24): "I don't want to have to do extra building when I'm fighting a war ... just focus on commanding troops while
- line 108: on the map: a thin green line with little wagons on it; red beyond the cut

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/61-supply.js`: `SUP` 11 · `supplyOn` 12 · `supplyK` 14 · `supplyHurt` 16 · `supTimer` 18 · `supplyStep` 19 · `supplyLook` 33 · `go4` 51 · `supplyFoes` 53 · `supplySources` 62 · `supSeen` 76 · `supFrom` 76 · `supplyPath` 77 · `supplyDraw` 109

## 63. `js/62-navy.js`

2.0: warships and submarines: guard your sea routes, close an enemy's port, cover a landing.

**Sections**

- line 5: Owner (design "go" on techs.html, 2026-12-24): one kind of warship that modernises with your age; fleets with one badge, moved
- line 53: the way over water
- line 104: ports
- line 124: building them
- line 156: sending them
- line 184: every step
- line 307: the nations' fleets
- line 386: tapping a fleet, then the sea
- line 437: on the map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/62-navy.js`: `NAVY` 12 · `NAV_TIER` 24 · `NAV_NAME` 25 · `navTech` 26 · `navTier` 27 · `navPow` 28 · `navHas` 29 · `navCost` 30 · `navFleets` 31 · `navHere` 32 · `navN` 33 · `navShips` 34 · `navSilent` 35 · `navId` 36 · `navWord` 37 · `navFoe` 38 · `navForce` 45 · `navSeen` 47 · `navHeard` 51 · `navSeenT` 54 · `navFrom` 54 · `navSea` 55 · `navNearSea` 56 · `navPath` 63 · `navOpen` 87 · `navStraits` 93 · `navTile` 94 · `navSail` 96 · `navPorts` 106 · `navDock` 107 · `navShut` 109 · `navShutTile` 118 · `navHolds` 120 · `navLinkHeld` 122 · `navBuild` 125 · `navLaunch` 136 · `navYards` 144 · `navGo` 157 · `navAuto` 172 · `navEscort` 174 · `navT` 185 · `navSlow` 186 · `navyStep` 187 · `navMove` 201 · `navHurt` 215 · `navFight` 216 · `NAV_GUNS` 236 · `navCoast` 237 · `navPrey` 251 · `navWet` 270 · `navShow` 271 · `navWarn` 272 · `navRest` 278 · `navCover` 303 · `navOnLine` 305 · `navNations` 308 · `navAiPort` 333 · `navBig` 343 · `navAiFleet` 351 · `navOff` 380 · `navSel` 387 · `aimOnly` 390 · `navChoose` 396 · `navTap` 407 · `navCard` 426 · `NAV_PIC` 438 · `navPic` 439 · `drawNavy` 455 · `all5` 489 · `navClosing` 491 · `navSave` 497 · `navLoad` 498

## 64. `js/63-sky.js`

2.0: fighters that hold the sky round every airport, and carriers that take that sky to sea.

**Sections**

- line 5: Owner (design "go" on techs.html, 2026-12-24): with Carriers each of your airports keeps 4 fighters by itself. They hold a circle of
- line 63: a carrier's planes against ships, and Strike
- line 108: the airport's card
- line 115: on the map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/63-sky.js`: `SKY` 10 · `skyOn` 11 · `skyBases` 13 · `skyHolds` 25 · `skyAll` 26 · `skySides` 27 · `skyOver` 29 · `skyFoe` 30 · `skyTroops` 31 · `skyHears` 32 · `skyT` 34 · `skyStep` 35 · `skyFlak` 61 · `skyShips` 65 · `skyReady` 71 · `skyStrike` 72 · `skyLaunch` 85 · `skyStrikes` 86 · `skyCard` 109 · `skyPic` 116 · `skyPlane` 117 · `skyFly` 126 · `drawSky` 127 · `k2` 150 · `navStrike` 151

## 65. `js/64-visitors.js`

2.0: comets and asteroids that really fly by, the Space Telescope, docking stations, comet tugs, pulsar navigation.

**Sections**

- line 5: Owner (design "go" on techs.html, 2026-12-24; the rules of how often: "Comets and asteroids" there). Once a minute the sky asks
- line 28: what comes, and where it is
- line 98: the Space Telescope
- line 111: docking stations and tugs
- line 210: tapping them
- line 259: drawing

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/64-visitors.js`: `VISIT` 12 · `vis` 19 · `visOn` 20 · `visScope` 21 · `dockOf` 22 · `anyDock` 23 · `dockFuel` 24 · `pulsarK` 25 · `dockMW` 26 · `visRnd` 29 · `visStep` 30 · `visAsk` 43 · `visAdd` 51 · `visComet` 52 · `visPeace` 60 · `visRock` 62 · `visAim` 67 · `visTell` 68 · `visPush` 74 · `visWorldAt` 85 · `visAt` 86 · `visDockAt` 96 · `visLaunch` 99 · `dockBuild` 112 · `tugBuild` 121 · `buyBtn` 129 · `more` 129 · `stationC` 130 · `dockMany` 133 · `dockTugs` 134 · `dockCard` 135 · `dockWindow` 143 · `tugSend` 150 · `visTugs` 162 · `visMine` 177 · `cometFall` 187 · `visShow` 211 · `visFocus` 212 · `visZoomOK` 214 · `visShift` 215 · `visTap` 216 · `visCard` 223 · `visPick` 236 · `visWhere` 237 · `visHint` 242 · `visDrop` 247 · `visMark` 257 · `drawVisitors` 260 · `rockDraw` 277 · `cometDraw` 283 · `tugDraw` 292 · `scopeDraw` 297 · `dockDraw` 302 · `drawCometFall` 317 · `drawPods` 332 · `visSave` 337 · `visLoad` 338

## 66. `js/65-starworlds.js`

2.0: the opened galaxy: worlds of other stars as places to settle, starships, harsh worlds and their technologies, planets that sleep.

**Sections**

- line 5: Owner (docs/tech-notes.md, 2026-12-24): jumps of 3,000 light years (10,000 with pulsars), about a minute for every 1,000; no fixed
- line 20: the eleven technologies of the harsh worlds
- line 79: worlds that never turn: noon on the left, midnight on the right, a strip of evening between
- line 113: starships
- line 173: the map of a new world: what the common machinery (js/20 genWorld) leaves to do
- line 186: planets that sleep
- line 227: the flares of small red stars
- line 258: the nations among the stars
- line 271: the galaxy map's cards
- line 303: on the ground: what tells you which world you are on
- line 323: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/65-starworlds.js`: `STAR` 11 · `far` 19 · `HARSH` 21 · `harshOf` 29 · `SORT_NAME` 47 · `SORT_GOOD` 48 · `SORT_MAP` 50 · `starBody` 62 · `starKeyOf` 63 · `starWorldOf` 64 · `starName` 65 · `starJoin` 67 · `starStrip` 80 · `starStripColor` 81 · `starLock` 89 · `starDear` 98 · `starCost` 103 · `starWhy` 104 · `starShips` 114 · `starTime` 115 · `starJump` 116 · `starRoute` 118 · `starSettled` 128 · `starNo` 130 · `starPads` 141 · `starSettle` 142 · `starSite` 158 · `starShape` 174 · `asleep` 189 · `starIdle` 190 · `sleepWorld` 191 · `wakeWorld` 196 · `sleepForecast` 204 · `sleepSum` 213 · `starT` 214 · `starStep` 215 · `starFlares` 228 · `starFlareOn` 238 · `starWork` 240 · `starHeat` 249 · `starWater` 251 · `starWet` 252 · `starFuel` 254 · `starVets` 256 · `starNations` 259 · `LY1` 272 · `starCardHtml` 274 · `starCardBind` 286 · `starDraw` 291 · `STAR_DOME` 304 · `drawStarWorld` 305 · `farSave` 324 · `farLoad` 325 · `sleepC` 330 · `starSaveOf` 331 · `starLoadOf` 336 · `starLeg` 338 · `WORLD_PIC` 339 · `starLanded` 340

## 67. `js/66-farlook.js`

2.0: light sails, the Interferometer (maps of worlds nobody has visited), the Deep-Space Observatory.

**Sections**

- line 5: Owner (design "go" on techs.html, 2026-12-24). A sail only looks. The Interferometer needs one Array station on another world and looks
- line 55: on the cards
- line 94: on the galaxy map, and the beam on the ground

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/66-farlook.js`: `LOOK` 9 · `farKnown` 10 · `researchGift` 11 · `laserOf` 12 · `arrayOn` 13 · `sailLaunch` 14 · `lookStart` 25 · `farMark` 32 · `farName` 33 · `obsLoad` 34 · `obsOn` 43 · `lookStep` 44 · `sailThere` 50 · `lookCardHtml` 56 · `lookStarHtml` 61 · `lookStarBind` 68 · `lookCard` 69 · `deepSky` 84 · `lookDraw` 95 · `drawBeam` 102 · `lookBtns` 105

## 68. `js/67-orbit.js`

2.0: war between worlds: cruisers and landers, the battle for an orbit, holding it, landing from it.

**Sections**

- line 5: Owner (design "go" on techs.html, "Orbital Warships", 2026-12-24): first the orbit, then the ground. The crossing takes 3 to 6 minutes
- line 68: every step (with the home world)
- line 115: the nations
- line 133: what you see and tap

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/67-orbit.js`: `ORB` 11 · `orb` 17 · `orbAt` 18 · `s` 18 · `orbCount` 19 · `orbName` 20 · `orbHolder` 22 · `orbShut` 23 · `s` 23 · `orbWreck` 24 · `orbBuild` 25 · `orbTime` 32 · `orbSend` 34 · `orbBack` 41 · `orbStrike` 42 · `orbFire` 47 · `orbLand` 49 · `orbDown` 66 · `orbT` 69 · `orbStep` 70 · `orbStep2` 74 · `orbArrive` 92 · `orbFight` 98 · `orbGround` 111 · `orbNT` 116 · `orbNations` 117 · `orbAiStrike` 131 · `orbShips` 134 · `orbRows` 135 · `orbAsk` 141 · `orbHow` 146 · `orbAim` 147 · `orbHint` 148 · `orbTap` 156 · `orbWin` 158 · `orbWatch` 159 · `orbPaint` 163 · `orbShip` 175 · `drawOrbitWar` 180 · `orbSave` 188 · `orbLoad` 189

## 69. `js/68-visits.js`

2.0: the twelve visitors: when each comes, what it does, what you can do, and what it teaches you.

**Sections**

- line 5: Owner (docs/tech-notes.md, aliens-encounters.js): encounters only for now, no homes in the galaxy; at most three alien encounters a game
- line 38: when each comes (aliens-encounters.js)
- line 89: what they teach
- line 131: where each stands
- line 167: what goes on while they are here
- line 237: what you can do: [label, what it means, act(v) or false]
- line 289: what the Deep-Space Observatory hears
- line 294: tapping

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/68-visits.js`: `VT` 11 · `VISITOR` 13 · `vst` 27 · `vOf` 28 · `vHere` 29 · `vMet` 30 · `gift` 31 · `visitCount` 32 · `S` 32 · `pastMin` 33 · `vPanels` 34 · `mw` 34 · `eachWorldMine` 35 · `minesOn` 36 · `caisOn` 37 · `V_WHEN` 39 · `myUniAny` 53 · `visitKept` 54 · `vT` 55 · `visitsStep` 56 · `visitCount0` 70 · `visitFlight` 78 · `visitLaunch` 79 · `visitSign` 80 · `visitArrive` 81 · `visitTell` 83 · `visitTold` 84 · `visitFilm` 85 · `visitGone` 86 · `visitFocus` 87 · `give` 88 · `V_TECH` 90 · `GIFTS7` 101 · `mawHush` 103 · `giftMine` 104 · `giftAtk` 105 · `giftHurt` 106 · `giftResearch` 107 · `giftHarvest` 108 · `giftHaul` 109 · `giftSun` 110 · `giftMW` 111 · `giftHomes` 112 · `giftFuel` 113 · `giftFast` 114 · `mindN` 115 · `remDial` 116 · `giftCost` 117 · `giftStep` 118 · `magSail` 126 · `vCap` 127 · `vPay` 128 · `vTroops` 129 · `vHomeTroops` 130 · `V_NONE` 132 · `vStoneSpot` 133 · `vNear` 134 · `ok` 134 · `vEmpty` 137 · `vOpen` 140 · `V_ROOM` 147 · `vAt` 148 · `vPut` 149 · `vMineWorld` 150 · `V_PLACE` 151 · `V_TEXT` 159 · `V_CHRON` 165 · `V_COME` 166 · `lumenTo` 169 · `visitAside` 173 · `V_STEP` 177 · `blT` 190 · `bloomStep` 191 · `waterAtB` 203 · `bloomBurn` 204 · `bloomRing` 209 · `levMild` 213 · `levSetMild` 214 · `levStep` 215 · `mawStep` 223 · `arbScore` 230 · `arbVerdict` 231 · `VQ` 239 · `ask` 240 · `V_DO` 244 · `giftNow` 258 · `visitList` 262 · `vact` 263 · `vactHere` 266 · `visitPic` 267 · `visitPanel` 268 · `visitsOpen` 273 · `GIFT_USE` 281 · `giftUse` 284 · `signalList` 290 · `r` 290 · `signalAng` 291 · `signalAnswer` 292 · `signalDraw` 293 · `visitAim` 295 · `visitHint` 296 · `visitTap` 297 · `visitSave` 302 · `visitLoad` 303 · `VS_BEYOND` 305 · `vsBeyond` 306 · `filmsLoad` 310 · `filmsAt` 310 · `filmsReady` 311 · `cutArrival` 315 · `filmsStep` 319

## 70. `js/69-visit-art.js`

2.0: how the twelve visitors look on the map (flat pictures like the game's own), and the dark that comes with the Leviathan.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/69-visit-art.js`: `VA` 4 · `V_INK` 10 · `V_SHAPES` 11 · `V_RAS` 48 · `vSpr` 54 · `V_ART` 59 · `bloomDraw` 90 · `drawVisits` 97 · `drawVisitSky` 111

## 71. `js/70-brain.js`

2.0: the Matrioshka Brain (four shells round your Sun, and "that was only a thought"), and nuclear weapons in the hands of other nations.

**Sections**

- line 5: the Matrioshka Brain
- line 64: nuclear weapons in other hands

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/70-brain.js`: `BRAIN` 11 · `SHELLS` 12 · `brainOf` 16 · `shellOn` 17 · `shellsDone` 18 · `brainAwake` 19 · `brainSun` 20 · `brainMay` 21 · `brainShell` 22 · `brainStep` 26 · `brainMine` 34 · `brainGuard` 35 · `brainGarden` 36 · `brainLoom` 37 · `brainPast` 39 · `brainKeep` 40 · `brainWait` 44 · `brainReach` 45 · `brainThought` 46 · `brainWoke` 51 · `brainOpen` 52 · `drawBrain` 57 · `NNUKE` 69 · `nukeWill` 70 · `nukeSilo` 74 · `nukeAim` 75 · `nnT` 79 · `nationNukes` 80 · `nukeStruck` 96 · `drawNukeAims` 97

## 72. `js/71-share.js`

A launch pad (or rocket factory) that is short of something: another of your pads takes the job over, or your other territories and worlds send the goods.

**Sections**

- line 5: Owner (2026-12-24): when the launch pad waits for a rare resource that other planets have, "figure out a way that either of the planets

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/71-share.js`: `HELP` 15 · `helpFor` 16 · `helpSame` 17 · `mqCost` 19 · `helpHas` 20 · `helpMiss` 21 · `helpBank` 23 · `helpDrop` 24 · `liveCountry2` 28 · `helpKeep` 29 · `helpSpare` 31 · `helpPad` 37 · `mqShort` 44 · `helpBest` 63 · `helpText` 68 · `helpFetch` 70 · `helpArrived` 105 · `helpLanded` 110 · `helpFromOrbit` 116 · `helpOrder` 123 · `helpMine` 124 · `helpFirst` 125 · `helpTidy` 130 · `helpRocket` 136 · `C` 136 · `helpLoad` 138 · `helpHold` 139 · `fabHelp` 141 · `helpStock` 145 · `helpJoint` 149 · `helpStuck` 154 · `m` 154

## 73. `js/72-rockets.js`

2.0.2: every rocket seen leaving its pad, flying between the worlds, and coming down; from home and from any other world.

**Sections**

- line 5: Owner (2026-12-25): "when rockets are lifting off, you don't really see them lift off and you don't see them travel between planets

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/72-rockets.js`: `RKT` 12 · `rktSpot` 13 · `rktList` 15 · `rktWorld` 32 · `troopFlightPos` 33 · `drawRockets` 37 · `rktTop` 50 · `rktH` 51 · `rktSize` 52 · `rktSmoke` 53 · `rktBody` 54 · `rktUp` 57 · `rktDown` 65 · `rktFly` 72

## 74. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
