# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `fflate.min.js` | 2 |  |
| 2 | `js/01-config.js` | 646 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 3 | `js/02-helpers-sprites.js` | 1808 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 4 | `js/03-world-mapgen.js` | 514 | World state (the game object, tile arrays); map generation; wheat fields. |
| 5 | `js/04-territory.js` | 376 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 6 | `js/05-nations.js` | 1130 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 7 | `js/06-diplomacy.js` | 814 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 8 | `js/07-trade.js` | 953 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 9 | `js/08-roads-paths.js` | 1359 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 10 | `js/09-settlements-buildings.js` | 486 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 11 | `js/10-logistics-imports.js` | 911 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 12 | `js/11-research.js` | 327 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 13 | `js/12-bridges.js` | 405 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 14 | `js/13-expand-military-walls.js` | 1424 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 15 | `js/14-fleet-porters.js` | 1643 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 16 | `js/15-raze.js` | 300 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 17 | `js/16-tick-save.js` | 752 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 18 | `js/17-render.js` | 870 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 19 | `js/18-solar-system.js` | 1718 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 20 | `js/19-megaprojects-missiles.js` | 560 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 21 | `js/20-worlds.js` | 536 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 22 | `js/21-space.js` | 1877 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 23 | `js/22-input-camera.js` | 667 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 24 | `js/23-hud-menus-cards.js` | 536 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 25 | `js/24-computing-cais.js` | 828 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 26 | `js/25-sound.js` | 205 | Sound (the owner's recordings). |
| 27 | `js/26-galaxy.js` | 818 | The galaxy (GAL). |
| 28 | `js/27-cutscenes.js` | 1958 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 29 | `js/28-aliens.js` | 962 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 30 | `js/29-climate.js` | 1936 | Climate, seasons, weather, disasters and events. |
| 31 | `js/30-tutorial.js` | 159 | The tutorial. |
| 32 | `js/31-notices-hud.js` | 749 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 33 | `js/32-multiplayer.js` | 982 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 34 | `js/33-tech-tree.js` | 207 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 35 | `js/34-raiders-events.js` | 55 | The realm's age, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. (Raiders: js/59-raiders.js.) |
| 36 | `js/35-age-styles.js` | 150 | Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match. |
| 37 | `js/36-protectorates-diplomacy.js` | 696 | More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates. |
| 38 | `js/37-surrender.js` | 654 | Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory. |
| 39 | `js/38-explore.js` | 268 | Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds. |
| 40 | `js/39-labs.js` | 385 | The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one). |
| 41 | `js/40-water.js` | 314 | Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them. |
| 42 | `js/41-dispatch.js` | 386 | Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up. |
| 43 | `js/42-storage-sales.js` | 200 | Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card. |
| 44 | `js/43-updates.js` | 219 | The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update. |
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
| 61 | `js/60-ground.js` | 171 | 2.0: what comes out of the ground: geothermal plants, grow-light farms, seismographs. |
| 62 | `js/61-supply.js` | 142 | 2.0: supply lines (Military Logistics): armies far from home need the way behind them open. |
| 63 | `js/62-navy.js` | 489 | 2.0: warships and submarines: guard your sea routes, close an enemy's port, cover a landing. |
| 64 | `js/63-sky.js` | 152 | 2.0: fighters that hold the sky round every airport, and carriers that take that sky to sea. |
| 65 | `game.js` | 204 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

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
- line 558: storage buildings (v104, owner 2026-12-09: "storage buildings for each resource which expands the storage

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/01-config.js`: `CFG` 38 · `STORE_LVL` 564 · `STORE_BLD` 565 · `STORE_WORD` 578 · `BLD_SHORT` 589 · `SELL` 645

## 3. `js/02-helpers-sprites.js`

Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.

**Sections**

- line 6: small helpers
- line 84: sprites (same item models as the concept art)
- line 86: little front-on buildings, reused to draw settlements at each level
- line 1455: airless worlds: haulers in space gear
- line 1638: v104: storage buildings (one drawing each; the larger levels wear a badge of 2 or 3 gold bars)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `K` 706 · `lvlBadge` 1650 · `STB` 1653 · `stFig` 1657 · `STATUE_SHAPES` 1660 · `SVG` 1721 · `SPR` 1721 · `DEP_SPRITE` 1736 · `DEP_RES` 1737 · `DEP_KINDS` 1738 · `DEP_COLOR` 1739 · `BLD_CODE` 1740 · `BLD_COLOR` 1743 · `bldVer` 1748 · `bldMaps` 1749 · `buildingAt` 1750 · `siteKey` 1761 · `siteArr` 1761 · `siteBlds` 1762 · `typeVer` 1770 · `byTypeArr` 1770 · `byTypeIdx` 1771 · `NO_BLDS` 1771 · `byType` 1772 · `byTypes` 1786 · `ladderSteps` 1794 · `RES_ICON` 1806 · `RESOURCES` 1807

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
- line 217: countries: every separate piece of your territory is a country with its own

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/04-territory.js`: `makeLayer` 12 · `markDirty` 19 · `flushLayer` 24 · `fillLayer` 29 · `borderLayer` 29 · `PIXEL_BORDER_BELOW` 30 · `COL` 31 · `DOMAIN_COLORS` 35 · `DOMAIN_SIGNS` 36 · `domHex` 50 · `hexRGB` 51 · `signGold` 52 · `flagSVG` 53 · `domCol` 57 · `domainRGB` 58 · `showInsignia` 64 · `NAME_MAX` 90 · `cleanName` 91 · `escAttr` 92 · `setInsignia` 93 · `flagKey` 102 · `NMARK_RGB` 107 · `nationMark` 108 · `NMARK` 118 · `nationMarks` 119 · `paintTerr` 133 · `quietClaim` 166 · `claim` 167 · `tileCost` 201 · `resetTileStats` 203 · `addTileStats` 207 · `comp` 221 · `countryOf` 222 · `countryName` 223 · `TITLE_TIERS` 230 · `titleFor` 237 · `retitle` 244 · `handOver` 258 · `nearestDomain` 265 · `defenseAt` 271 · `depBox` 276 · `resBox` 277 · `newPower` 278 · `freePeople` 281 · `newCountry` 282 · `liveCountry` 292 · `countryAt` 297 · `activeCountry` 298 · `mergeCountry` 300 · `recomputeNetwork` 313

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
- line 985: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `DUMB_FORMS` 78 · `isDumb` 79 · `talks` 80 · `dumbMind` 81 · `spawnDumb` 86 · `scanNationTiles` 137 · `recomputeNations` 145 · `nationAt` 156 · `KRW` 159 · `freeLand` 160 · `buildFronts` 162 · `aiClaim` 174 · `aiTake` 189 · `aiSpot` 230 · `MODES` 248 · `SKILLS` 256 · `TEMPER` 257 · `AI_PAIRS` 258 · `AI_DEFAULTS` 259 · `validPair` 268 · `aiQuery` 269 · `MODE` 271 · `aiControls` 272 · `aiRead` 277 · `aiOptions` 278 · `aiSelection` 281 · `modeName` 282 · `engage` 284 · `murderStart` 285 · `setGameMode` 286 · `modePicker` 299 · `provoke` 306 · `warByYou` 314 · `provokeWar` 315 · `aiPeaceScore` 324 · `aiPeace` 328 · `aiAlly` 336 · `lessonK` 360 · `momentum` 363 · `followCapture` 366 · `LESSONS` 380 · `aiThreat` 390 · `aiDefSpot` 407 · `aiLandScore` 420 · `aiCompBoost` 427 · `aiResearch` 428 · `aiUnitCap` 443 · `aiTrain` 444 · `yourStrength` 453 · `PRESS_KEEP` 454 · `aiThink` 455 · `touchesYou` 595 · `defenders` 604 · `takeDefenders` 607 · `stepRaid` 612 · `aiFire` 666 · `aiBorders` 696 · `aiGap` 696 · `pairKey` 697 · `borderJob` 701 · `scanAiBorders` 702 · `aiReach` 738 · `gapOf` 739 · `canReach` 740 · `borders` 741 · `news` 743 · `cares` 748 · `aiSeize` 750 · `aiBattles` 760 · `opParts` 802 · `opTarget` 829 · `driftOpinions` 834 · `relJob` 845 · `aiRelations` 846 · `TRUCE` 860 · `WAR_MIN` 860 · `truced` 861 · `warAge` 862 · `stepRelations` 863 · `relatePair` 874 · `dumbPair` 932 · `OVERSEAS_MIN` 959 · `aiOverseas` 961 · `offerTo` 986 · `resWord` 993 · `aiOffers` 994 · `stepNationsWorld` 1113

## 7. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 107: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 240: surrender
- line 294: asking every nation at once
- line 376: what a nation needs (it asks only for these, and seldom)
- line 388: the diplomacy panel: click a nation
- line 412: 1.55 (owner): the panel's tabs, how likely a yes is, why they feel as they do, ending a treaty
- line 654: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 59 · `allied` 60 · `ALLIANCE_NAMES` 61 · `makeAlliance` 62 · `joinAlliance` 70 · `styleAdd` 78 · `leaveAlliance` 79 · `callAllies` 89 · `TREATY` 110 · `treaty` 118 · `treatiesWith` 119 · `addTreaty` 120 · `fmtLeft` 125 · `warBegins` 127 · `breakTreaty` 134 · `fearOf` 144 · `warLosing` 146 · `nationWorth` 153 · `sweet` 160 · `aiTreaty` 162 · `signTreaty` 204 · `stepTreaties` 215 · `pactBoost` 233 · `nearYourLand` 235 · `termsValue` 242 · `aiSurrender` 250 · `doSurrender` 263 · `surrenderDialog` 293 · `knownNations` 295 · `askAll` 297 · `askAllNow` 305 · `dipResult` 327 · `openDiplomacyAll` 331 · `renderDiplomacyAll` 338 · `aiNeeds` 377 · `dipOf` 389 · `dipDraft` 389 · `opWord` 390 · `dumbCard` 392 · `openDiplomacy` 399 · `dipTab` 413 · `dipOdds` 415 · `opReasons` 433 · `TREATY_ENDABLE` 441 · `askEndTreaty` 442 · `endTreaty` 447 · `peaceWindow` 455 · `PEACE_PAY` 469 · `peacePayK` 470 · `dipOddsPay` 471 · `treatiesWindow` 473 · `closeDiplomacy` 480 · `renderDiplomacy` 481 · `dipAction` 556 · `envoyTo` 645 · `goldFor` 658 · `withCounter` 659 · `showCounter` 698 · `replyLog` 732 · `COURIER` 733 · `courierAt` 735 · `courierText` 743 · `drawEnvoys` 749 · `stepEnvoys` 759 · `guardedAttack` 793 · `allianceRow` 800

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

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `stepShipments` 160 · `shipmentPos` 185 · `drawShipments` 193 · `goldOf` 224 · `MK_ORDER` 225 · `TRADE` 234 · `natHave` 246 · `natWant` 247 · `rarAt` 257 · `rarV` 257 · `rarity` 258 · `lowOf` 270 · `natLow` 271 · `mktAt` 274 · `mktV` 274 · `mktPrices` 275 · `mktPrice` 286 · `mktValue` 287 · `gouge` 289 · `natPrice` 296 · `natSide` 303 · `greedOf` 304 · `tradeC` 306 · `tradeNations` 310 · `aiConsider` 314 · `doTrade` 331 · `quoteFrom` 353 · `quoteDeal` 374 · `takeQuote` 380 · `tradeBlock` 398 · `standLabel` 411 · `addStanding` 416 · `cancelStanding` 421 · `stepStanding` 433 · `standDeal` 458 · `standingGo` 469 · `standingSkip` 476 · `setStandingOn` 477 · `setStandAuto` 478 · `setStandAsk` 479 · `TR` 482 · `trOpen` 483 · `showTrade` 484 · `showMarket` 492 · `fmtG` 493 · `trDeal` 495 · `trDrawSwap` 506 · `trDraw` 581 · `bestPartner` 660 · `stepTradeUI` 673 · `tradePropose` 677 · `tradeAskAll` 707 · `rushCost` 730 · `rushSite` 737 · `MERC` 746 · `mercCost` 747 · `hireTroops` 748 · `cardOf` 759 · `CARD_HELD` 759 · `refreshCard` 760 · `showStationCard` 769 · `vesselBtn` 790 · `showBuildingCard` 797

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
- line 154: fuel: a domain with no oil can't use the techs that burn it
- line 248: choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next
- line 260: learning by doing (v89; owner: "ok" to research boosts from doing)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-research.js`: `TECH` 9 · `isUnlocked` 10 · `t` 10 · `techMigrate` 16 · `techCost` 23 · `UNI_GATE` 25 · `myUni` 28 · `uniPaidAt` 30 · `uniWorks` 31 · `anyUni` 32 · `UNI_COST` 38 · `TECH_N` 39 · `uniShare` 40 · `uniBillAt` 47 · `uniBillV` 47 · `uniBill` 48 · `perSec` 56 · `UNI_REOPEN` 62 · `UNI_TELL` 62 · `uniToldAt` 63 · `uniWheatK` 63 · `uniBonus` 64 · `setUniOn` 65 · `stepUniversity` 66 · `stepNationUni` 97 · `techSummary` 107 · `resourceProfile` 122 · `playerTechScore` 130 · `researchAuto` 136 · `setResearchManual` 137 · `pickTech` 142 · `FUEL_TECHS` 156 · `techCache` 157 · `techIn` 158 · `empireOil` 173 · `unitTech` 174 · `treasury` 182 · `goldBoost` 183 · `researchTick` 188 · `researchPace` 222 · `completeTech` 225 · `RQ_MAX` 254 · `researchStarted` 255 · `BOOST` 264 · `BOOST_MAX` 264 · `LEARN_BY` 265 · `LEARN_WORD` 271 · `researchDid` 274 · `RS_PING` 288 · `researchWhy` 290 · `chooseResearch` 304 · `unqueueResearch` 315 · `researchFrac` 326

## 13. `js/12-bridges.js`

Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.

**Sections**

- line 5: bridges: a stone span over the water
- line 171: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `worldHasSea` 80 · `canBuild` 85 · `planFor` 111 · `totalCost` 115 · `missingFor` 121 · `shortfall` 126 · `empireCap` 131 · `placeBuilding` 132 · `afterBuilt` 149 · `BRIDGE` 178 · `brMaps` 179 · `bridgeOf` 180 · `tileAtXY` 186 · `stepBridges` 187 · `shipKind` 204 · `canCross` 206 · `bridgeGate` 220 · `bridgeNear` 225 · `bridgeKey` 235 · `bridgeByKey` 236 · `bridgeUpCost` 237 · `bridgeRoaded` 238 · `bridgeRoadPlan` 240 · `brEndTile` 256 · `deckRoaded` 257 · `bridgeEndDone` 259 · `bridgeEndPlan` 266 · `bridgeEndName` 291 · `bridgeSel` 295 · `showBridgeCard` 296 · `bridgeConnect` 319 · `bridgeUpgrade` 344 · `bridgeClose` 354 · `bridgeGone` 364 · `roadToBridge` 389

## 14. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 285: military: bases train people into units; units march to fortresses; attacks are launched from
- line 346: moving troops between your territories
- line 437: guns: range
- line 467: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 509: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 553: smooth borders (1.83, owner: "there's like a tiny bit of that territory belongs to several other people")
- line 982: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 1055: mending
- line 1158: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1243: drawing: cracks, breaches, steel, guns
- line 1338: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 28 · `borderTileOf` 76 · `launchExpedition` 91 · `takeWheel` 157 · `nextVehicle` 163 · `canDriveOn` 171 · `stepExpedition` 174 · `driveStep` 184 · `settleSite` 220 · `settleExpedition` 233 · `arrive` 249 · `tileDist` 283 · `garrisons` 289 · `unitsIn` 290 · `totalUnits` 291 · `armyRoute` 300 · `garrisonsOf` 350 · `transferTroops` 351 · `arriveTroops` 377 · `stepTroopFlights` 393 · `drawTroopFlights` 409 · `showTransfer` 419 · `GUN_RANGE` 440 · `gunRange` 441 · `gunTechs` 442 · `gunMult` 443 · `techOfTile` 444 · `turretRange` 445 · `shellRange` 446 · `rangeEdge` 448 · `unitStats` 449 · `techFactor` 461 · `garrisonCap` 466 · `FALLBACK` 470 · `canFallBack` 471 · `fallBack` 472 · `setFallBack` 483 · `endAttack` 490 · `weaponOf` 510 · `weaponsOf` 511 · `silosOf` 512 · `setAiming` 513 · `pickWeapon` 520 · `tryIntercept` 527 · `sideAt` 555 · `nearSide` 556 · `TIDY` 566 · `tidyI` 567 · `tidySeen` 567 · `tidyStep` 568 · `pocketProtected` 618 · `POCKET` 619 · `pocketT` 622 · `pocketQ` 622 · `pocketNote` 623 · `pocketPairs` 630 · `pocketPeace` 631 · `pocketJob` 632 · `pocketStep` 633 · `yourMortars` 759 · `gunStep` 785 · `launchShot` 806 · `fireMissile` 810 · `removeBuilding` 827 · `everyone` 862 · `loseSettlement` 866 · `explode` 871 · `BLAST` 938 · `blastFlush` 939 · `floatText` 948 · `nukeFallout` 958 · `wkey` 987 · `WALL_TECH` 988 · `wallTech` 989 · `wallDefTech` 990 · `WALLUP` 991 · `wallMax` 996 · `fortWalls` 997 · `fortHas` 998 · `fortMax` 999 · `stateOf` 1000 · `wallState` 1001 · `fortState` 1002 · `STATE_WORD` 1003 · `wallGroupOf` 1005 · `damageWall` 1010 · `damageFort` 1022 · `wallAtTile` 1030 · `siegeWalls` 1036 · `wallsAfterWar` 1048 · `repKey` 1056 · `repairTargets` 1057 · `isRuinedWater` 1063 · `repNeed` 1064 · `repStock` 1065 · `carryEach` 1066 · `atWarNow` 1067 · `threatNear` 1068 · `repTimer` 1069 · `stepRepairs` 1070 · `crewArrives` 1112 · `repairHaulJob` 1130 · `mendArrive` 1146 · `upgradeCost` 1159 · `buyWallUpgrade` 1170 · `fortGuns` 1181 · `wallAA` 1197 · `segCross` 1220 · `ironWallCross` 1226 · `ironWallStep` 1234 · `drawWallLine` 1244 · `drawWallFx` 1284 · `showWallCard` 1339 · `wallNear` 1365 · `fortPick` 1379 · `wallHint` 1396 · `cancelWall` 1406 · `colonyHint` 1408 · `fortNear` 1418

## 15. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 904: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 1047: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 68 · `carRideRoute` 78 · `carGo` 107 · `carLoad` 134 · `openYards` 138 · `localPriority` 155 · `localPickup` 156 · `carNextJob` 178 · `siteHaul` 303 · `helpersFor` 310 · `takeUpTo` 311 · `siteCheck` 317 · `siteArrived` 322 · `carArrive` 324 · `railClosed` 511 · `railParts` 514 · `railCalls` 521 · `railDelivery` 547 · `stepRailWork` 579 · `trainTier` 597 · `carRefit` 610 · `atHub` 622 · `tileOf` 658 · `stationNearSettlement` 659 · `viaLink` 664 · `loadSpeed` 720 · `LANE` 723 · `roadCap` 724 · `jam` 725 · `stepTraffic` 726 · `CAR_THINK_MS` 741 · `porterCursor` 744 · `stepCars` 745 · `dropCarJob` 847 · `startDelivery` 863 · `carNeed` 870 · `buyVehicle` 875 · `carWord` 910 · `PORTER_WAY` 911 · `porterHop` 913 · `porterChoose` 929 · `porterPick` 949 · `PORTER_BY` 974 · `askPorter` 976 · `requestPorter` 991 · `porterGo` 1001 · `porterArrive` 1024 · `HUB_LINK` 1051 · `VESSEL_WORD` 1052 · `railNet` 1054 · `vesselPlan` 1060 · `requestVessel` 1076 · `porterLands` 1087 · `fleetSummary` 1095 · `costText` 1106 · `multCost` 1107 · `orderUpgrade` 1108 · `moveAlong` 1115 · `sendArmy` 1136 · `stepArmy` 1142 · `armyArrives` 1149 · `transferTimer` 1160 · `militaryTick` 1161 · `garRouteMemo` 1204 · `garRouteSig` 1205 · `graphSig` 1208 · `garrisonRoute` 1221 · `nationStats` 1232 · `frontWith` 1237 · `attackId` 1251 · `strikeReach` 1253 · `strikePlan` 1261 · `waterBetween` 1290 · `seaCrossing` 1298 · `launchAttack` 1321 · `ATTACK_MOVE` 1372 · `stepAttack` 1375 · `defendTimer` 1462 · `autoDefend` 1463 · `WALL_OUT` 1543 · `beyondWall` 1544 · `wallGroups` 1594 · `wallTimer` 1602 · `wallGarrisons` 1603 · `nearestFrontierOwned` 1637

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
- line 397: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 440: saving
- line 715: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `JUMP` 15 · `jumpAcc` 16 · `jumpN` 17 · `viewW` 17 · `planetBusy` 19 · `watchedPlanet` 21 · `stepPlanets` 22 · `simRandom` 39 · `tickAll` 45 · `tickSimulation` 50 · `totalPop` 65 · `tick` 66 · `DEBUG_RES` 398 · `toggleDebug` 399 · `debugOn` 406 · `debugOff` 422 · `noSave` 441 · `saveWarned` 442 · `slowFrames` 443 · `SAVE_T` 444 · `saveGame` 445 · `inHand` 469 · `worldSave` 470 · `greenRuns` 544 · `loadGame` 553 · `newGame` 707 · `WIN_LINES` 719 · `aggression` 729 · `winProgress` 733 · `checkVictory` 739

## 18. `js/17-render.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.

**Sections**

- line 6: terrain image
- line 88: camera + rendering
- line 154: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 203: outer space
- line 263: the moon
- line 382: the sun
- line 423: Vulcan: a lava hellscape between the sun and your world
- line 717: machines at work: rigs (and ice drills) hammer away, as in the original
- line 770: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 795: construction crews: scaffolding and builders at every site, a cloud of dust when it's done

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `terrVer` 10 · `picsOff` 11 · `SHALLOW` 12 · `DEEP_SEA` 12 · `GR_LO` 13 · `GR_HI` 13 · `DS_A` 14 · `DS_B` 14 · `MT_LO` 15 · `MT_HI` 15 · `FOREST_A` 16 · `FOREST_B` 16 · `tileColor` 17 · `paintTerrain` 63 · `px1` 74 · `repaintTile` 75 · `revealOil` 83 · `canvas` 90 · `ctx` 91 · `patchBeginPath` 95 · `setDashOff` 97 · `clipSeg` 99 · `cumCache` 109 · `tileCum` 110 · `cw` 118 · `ch` 118 · `cam` 121 · `setCamRot` 122 · `savedView` 123 · `resize` 125 · `toScreen` 131 · `toWorld` 135 · `drawWorldImage` 140 · `tileCenter` 151 · `fitZoom` 152 · `VIEW` 155 · `setView` 156 · `inView` 162 · `boxCache` 163 · `tilesBox` 164 · `ptsBox` 172 · `lineSeen` 180 · `skyFar` 181 · `pill` 182 · `STAR_TILE` 204 · `starCanvas` 205 · `starPattern` 206 · `makeStars` 207 · `drawSpace` 239 · `MOON` 264 · `moonCanvas` 269 · `moonBiome` 271 · `MOON_BIOME_NAME` 272 · `paintMoon` 277 · `SUN` 383 · `sunCanvas` 387 · `paintSun` 389 · `sunPos` 418 · `VULCAN` 424 · `vulcanCanvas` 431 · `vulcanGlow` 432 · `vulcanBiome` 433 · `VB` 434 · `VULCAN_BIOME_NAME` 435 · `paintVulcan` 437 · `vulcanPos` 552 · `vulcanBiomeAt` 557 · `drawVulcan` 567 · `WORLD_LOCK_ZOOM` 616 · `worldLockable` 617 · `overWorld` 618 · `drawSun` 622 · `moonBiomeAt` 650 · `moonPos` 659 · `drawMoon` 664 · `drawDiskLabel` 709 · `DRILL_ANIM` 718 · `CHIP` 722 · `drillEffort` 723 · `drillStroke` 728 · `drillJolt` 735 · `drawDrill` 736 · `WORKER` 771 · `drawWorkers` 772 · `crewPos` 797 · `drawCrew` 804 · `drawPuffs` 823 · `GEAR_STEPS` 844 · `gearFrames` 844 · `gearFrame` 845 · `drawSites` 855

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

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `SEEN_FROM` 748 · `drawVehicles` 749 · `trainWarn` 799 · `trainWarnTap` 806 · `TRAIN_LOOK` 829 · `drawTrain` 834 · `RES_COLOR` 880 · `drawYards` 882 · `shadowCache` 904 · `tintCache` 904 · `spriteShadow` 905 · `spriteTint` 914 · `drawPlane` 920 · `drawBridge` 942 · `badge` 967 · `nameBoxes` 973 · `badgeGroups` 974 · `drawTroops` 985 · `skyHide` 1057 · `skyShift` 1058 · `skyWorldPos` 1065 · `drawHomeInSky` 1071 · `drawForeignSky` 1079 · `foreignSkyClick` 1099 · `linkLayer` 1118 · `cachedLayer` 1119 · `mapIcons` 1131 · `iconSeen` 1131 · `mapIcon` 1132 · `render` 1145 · `render0` 1149 · `GROUND` 1367 · `ROCKS` 1369 · `drawDepositsDetail` 1370 · `sprawlOf` 1410 · `OWN_HEX` 1427 · `drawSettlementDetail` 1428 · `TOWN_LIFE` 1439 · `townLife` 1440 · `PIXEL` 1478 · `settleLayer` 1481 · `drawSettlementPixels` 1482 · `drawSettlementPixels0` 1488 · `reachRing` 1509 · `reachSquare` 1515 · `drawReachPreview` 1520 · `drawHarvestPreview` 1535 · `drawSettlementHover` 1547 · `drawReachHover` 1562 · `drawVehicle` 1573 · `troopBar` 1620 · `townRing` 1627 · `drawCountryLabels` 1639 · `nearestFrontier` 1710

## 20. `js/19-megaprojects-missiles.js`

The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles.

**Sections**

- line 6: the late game: the Dyson swarm, nuclear bombers, interplanetary missiles
- line 8: The Dyson swarm: a launch pad at home builds one enormous rocket (slowly, and at a huge price). Launched, it flies
- line 12: megaprojects: the Dyson swarm and the Alcubierre drive
- line 24: pausing, cancelling and dismantling a megaproject (round 30, part 4; owner's rules)
- line 155: the Alcubierre drive at work
- line 184: drawing the megaprojects
- line 415: nuclear bombers: from an airport, anywhere on this world; terribly expensive, and easy to shoot down
- line 502: interplanetary missiles: a silo on any world can strike any other world

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/19-megaprojects-missiles.js`: `DYSON` 11 · `MEGA` 18 · `megaOf` 22 · `megaFrac` 23 · `MEGA_BOOM` 29 · `megaPause` 30 · `megaResume` 31 · `megaBlowUp` 32 · `megaBringDown` 39 · `megaHome` 47 · `askMegaCancel` 51 · `megaChunk` 60 · `worldAnchor` 61 · `worldOrbitR` 62 · `dysonStage` 63 · `normalizeDyson` 65 · `megaPos` 71 · `megaShuttleBack` 78 · `startMega` 82 · `stepMega` 95 · `megaLaunch` 125 · `stepDyson` 142 · `dysonPower` 143 · `buildDysonRocket` 144 · `launchDyson` 145 · `megaRunPos` 147 · `WARP` 159 · `warpFree` 160 · `me` 160 · `warpUsers` 161 · `stepWarpUsers` 163 · `warpPath` 177 · `drawDyson` 185 · `drawMegaBoom` 199 · `megaBlast` 209 · `drawSwarm` 237 · `drawWarp` 284 · `drawWarpDrive` 299 · `drawReceiverBeams` 374 · `drawReceiverGlow` 388 · `drawReceiverSkyBeams` 401 · `BOMBER` 416 · `bomberAirports` 417 · `sendBomber` 418 · `skyDanger` 434 · `stepBombers` 447 · `bomberPos` 468 · `drawBombers` 469 · `bombing` 494 · `setBombing` 495 · `IPBM` 503 · `ipbmSilos` 504 · `fireIPBM` 509 · `stepIPBMs` 526 · `drawIPBMs` 542

## 21. `js/20-worlds.js`

Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats.

**Sections**

- line 6: worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in"
- line 8: Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
- line 47: (1.57) the pictures of planets nobody is looking at are put away
- line 288: seeing another world
- line 309: colony ships: a ready rocket on a launch pad carries settlers and a kit to another world
- line 431: the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
- line 471: bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats)
- line 510: terraforming: a terraformer slowly turns the dust around it green (and so fit to live on)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/20-worlds.js`: `WORLDS` 10 · `WORLD` 19 · `worldData` 20 · `GAME_KEYS` 21 · `worldGenerated` 23 · `stashWorld` 24 · `useWorld` 32 · `shrinkOf` 46 · `PICS` 52 · `picsWanted` 53 · `paintPictures` 55 · `putPicturesAway` 71 · `picsUse` 78 · `picsAhead` 85 · `onWorld` 106 · `forWorlds` 112 · `worldCap` 113 · `worldFarm` 114 · `genWorld` 116 · `stampCraters` 147 · `shrinkTerrain` 164 · `migrateShrink` 188 · `scatterDeposits` 258 · `PAL` 282 · `worldPal` 286 · `camOf` 289 · `viewWorld` 290 · `worldsWithYou` 307 · `COLONY` 310 · `colonyReady` 311 · `startColony` 323 · `pickColonySite` 332 · `sendColony` 352 · `bigColonyWhy` 354 · `launchColony` 362 · `stepColonyShips` 379 · `colonyShipPos` 420 · `TERRA` 433 · `planetTerra` 434 · `terraOf` 435 · `terraNeed` 442 · `poweredTerraformers` 443 · `greened` 448 · `stepPlanetTerraform` 449 · `terraPct` 470 · `bubble` 475 · `bubbleCluster` 488 · `drawDomes` 501 · `terraTimer` 511 · `stepTerraform` 512

## 22. `js/21-space.js`

Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card.

**Sections**

- line 6: space: rockets, hand flight, space stations and reusable rockets
- line 8: A launch pad with no rocket builds one at once for `iron`. Then it is fuelled: the domain's ice drills pump into
- line 21: launch missions (owner, 2026-12-02: no pad modes, one queue of missions)
- line 119: the orders (they work for the second player too)
- line 163: each pad's turn (from stepPads, on the pad's world)
- line 249: the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds
- line 360: rocket factories (round 30, part 3)
- line 451: freight between worlds (owner, 2026-11-30; as missions since 2026-12-02)
- line 514: hand flight: real thrust, mass, gravity and air
- line 686: space stations
- line 699: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 829: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 948: (1.67) rocket factories store reusable rockets (owner, 2026-12-15)
- line 962: (1.67) where a rocket comes down: any open launch pad or landing pad (owner, 2026-12-15)
- line 979: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1268: the more advanced AI nations go to space too
- line 1347: drawing space
- line 1574: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1671: reusable rockets: four marks, each faster, bigger and with longer range
- line 1693: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `shIdle` 50 · `shSpare` 56 · `reuseFree` 58 · `reuseBuildOk` 65 · `fabOff` 67 · `setRocketFabs` 68 · `reuseComing` 70 · `mqRecall` 74 · `padNeed` 86 · `mqName` 99 · `k10` 107 · `MQ_ICON` 108 · `mqIcon` 109 · `mqDetail` 110 · `missionAdd` 120 · `missionMove` 131 · `missionDrop` 148 · `mqKey` 155 · `mqGone` 157 · `padSlots` 164 · `missionStep` 174 · `shStart` 229 · `mqMoveAt` 237 · `mqRelocate` 238 · `mqAt` 250 · `stepMissions` 251 · `mqSkipped` 262 · `megaWorlds` 264 · `mqSyncMega` 271 · `mqGenSupply` 284 · `MQF` 300 · `techShare` 301 · `rocketSurplus` 303 · `shareNeed` 305 · `mqGenFreight` 321 · `mqStatus` 343 · `FAB` 366 · `FAB_NAME` 367 · `fabsOf` 368 · `fabState` 369 · `fabKinds` 371 · `padFree` 373 · `padWants` 375 · `mkCost` 378 · `mkOk` 379 · `bestMkOk` 380 · `reuseNeed` 382 · `fabMk` 389 · `fabCost` 397 · `fabWhy` 399 · `setFabKind` 404 · `fabMakeOne` 405 · `fabCancel` 406 · `stepFabs` 407 · `SH_SITS` 453 · `padTaken` 455 · `reachFrom` 457 · `fabHaulJob` 459 · `rocketBack` 471 · `stepPads` 476 · `launchRocket` 515 · `flightColony` 541 · `rkPick` 555 · `rkDown` 564 · `toggleEngine` 570 · `takeRocket` 577 · `practiceGravity` 585 · `flightMu` 586 · `gravityAt` 587 · `airAt` 593 · `rocketMass` 594 · `orbitOf` 595 · `stepFlight` 604 · `crashRocket` 643 · `endFlight` 656 · `flightStatus` 657 · `predictPath` 667 · `stationCap` 687 · `stationByN` 688 · `isMoonWorld` 690 · `stW` 691 · `myStations` 692 · `circularStation` 694 · `STATION_ORDER` 700 · `orderStation` 701 · `orderPos` 711 · `stepStationOrders` 716 · `drawStationOrders` 729 · `drawStationHint` 733 · `makeStation` 745 · `stepOrbit` 760 · `incomingStation` 768 · `stationWants` 775 · `launchSupply` 786 · `stepSupplyRuns` 797 · `unloadStation` 807 · `expandStation` 814 · `supplyPos` 822 · `shuttlesOf` 834 · `buyShuttle` 835 · `stopPos` 846 · `worldBuildings` 852 · `worldCountry` 857 · `shortages` 859 · `worldTerritories` 863 · `fillScarce` 866 · `bestDelivery` 879 · `planShuttle` 902 · `shuttleLoadLeft` 947 · `STORE` 953 · `shToStore` 954 · `landSpots` 965 · `spotOpen` 967 · `openSpot` 974 · `shuttleAside` 981 · `shuttlePaid` 992 · `SETTLE` 999 · `settleHold` 1000 · `settleLoad` 1002 · `settleWhy` 1016 · `settleShuttle` 1025 · `askSettleGoods` 1047 · `halfBox` 1059 · `askSettleCustom` 1060 · `stepShuttlesGround` 1066 · `stepShuttlesAir` 1157 · `startLeg` 1240 · `shuttlePos` 1248 · `drawShuttlesHere` 1258 · `aiSpaceTimer` 1269 · `aiSpace` 1270 · `growOutpost` 1318 · `stepSpace` 1335 · `stationPeople` 1345 · `drawAtmosphere` 1348 · `drawDome` 1357 · `drawColonyShips` 1361 · `drawExhaust` 1368 · `drawFlights` 1375 · `drawMovingRocket` 1425 · `drawOrbitHere` 1436 · `drawStations` 1446 · `stationSize` 1455 · `drawStation` 1457 · `drawPadRockets` 1512 · `NAV` 1581 · `navLeft` 1582 · `navCounting` 1583 · `navPos` 1586 · `navR` 1593 · `navName` 1594 · `navTrip` 1597 · `navList` 1606 · `navPick` 1617 · `navArrived` 1618 · `navHud` 1626 · `flightHud` 1644 · `SHUTTLE_MK` 1672 · `shMk` 1678 · `shCargo` 1679 · `shRange` 1681 · `canReachWorld` 1682 · `upgradeShuttle` 1683 · `PADINFO` 1694 · `MQD` 1694 · `padCard` 1695 · `mqBind` 1725 · `sheetModal` 1766 · `buildSheet` 1770 · `colonySheet` 1790 · `askColonyKind` 1802 · `fabCard` 1808 · `fillCard` 1836

## 23. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 358: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 461: the telescope (2026-12-01): what you can see beyond the solar system
- line 546: camera follow (lock onto a body)
- line 631: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `bldUnderTap` 139 · `commandClick` 161 · `playerAttack` 197 · `clearBattleLock` 204 · `battleHud` 208 · `enemyTap` 222 · `tapChoiceClose` 240 · `askAttack` 242 · `keys` 276 · `cancelAll` 320 · `goHome` 333 · `nextCountry` 340 · `askNewGame` 346 · `lastTouch` 359 · `fingers` 360 · `tch` 361 · `fingerMid` 362 · `liftFinger` 402 · `dropHeld` 414 · `lastTap` 422 · `touchTap` 423 · `enterBody` 434 · `clampCam` 442 · `SCOPES` 465 · `SCOPE_SEE` 466 · `scopeAt` 467 · `scopeLv` 467 · `scopeLevel` 468 · `keepInScope` 478 · `solarReach` 484 · `scopeFree` 487 · `worldOnly` 488 · `scopeHintT` 489 · `scopeHint` 490 · `zoomFloor` 493 · `mapStage` 502 · `orbitZoom` 503 · `systemZoom` 504 · `toggleMapView` 505 · `panKeys` 526 · `followBody` 551 · `followMoon` 564 · `followVulcan` 565 · `followSun` 566 · `lockWorld` 569 · `flyToCountry` 578 · `stepCamAnim` 588 · `stopFollow` 597 · `nudgeCam` 605 · `nudgeScreen` 613 · `applyFollow` 618 · `LOSTVIEW` 634 · `LV` 635 · `viewingWorld` 636 · `stepLostView` 644 · `returnToMap` 652 · `saneCamera` 663

## 24. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 114: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 217: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 437: one of your buildings: tap it (in Command mode) to see it and act on it
- line 499: 1.55 (owner, 2026-12-10): the ☰ menu (the game itself), Next domain and Home beside it, Strike

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 36 · `setMode` 115 · `setCmd` 120 · `setTool` 129 · `confirmGhost` 158 · `domainCount` 172 · `shortLine` 178 · `updateConfirm` 188 · `buildOpen` 218 · `cmdOpen` 218 · `toggleBuildMenu` 219 · `toggleCmdMenu` 226 · `researchHtml` 232 · `bmKind` 251 · `bmRemember` 252 · `BM_ICON` 253 · `tierPick` 267 · `tierGroups` 267 · `bmTypes` 268 · `addTierSwitch` 299 · `bmFilterRow` 323 · `renderBuildMenu` 336 · `updateCmdMenu` 396 · `roadTouch` 440 · `y` 440 · `isConnected` 441 · `roadStop` 443 · `connectPlan` 454 · `connectToRoad` 483 · `gmOpen` 500 · `toggleGameMenu` 501 · `updateGameMenu` 507 · `placeMapNav` 515 · `strikeChoice` 520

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
- line 107: starting and ending
- line 153: drawing helpers
- line 220: the kings
- line 382: spaceships, aliens, the galaxy
- line 679: the impact (the warship's scene)
- line 797: the texts
- line 817: the scenes
- line 977: the opening (2026-12-01): once per device, out to the whole galaxy and back to the Earth
- line 1044: the first colony ship (2026-12-16, owner: "when the first colony ship to another planet is launched it should
- line 1186: the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land
- line 1777: the title screen (2026-12-16, owner: "a beautiful super high def view of the planet earth (how it looks in the

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/27-cutscenes.js`: `CUT` 13 · `cutCv` 14 · `cutG` 16 · `cE` 17 · `c01` 18 · `cLerp` 19 · `cutCam` 21 · `cutPlanetZoom` 23 · `cutPlanet` 24 · `cutMain` 26 · `cutRivals` 32 · `cutState` 40 · `CUT_MODES` 41 · `homeRivals` 42 · `cutPlay` 44 · `cutFromHost` 50 · `cutWipe` 57 · `cutGangUp` 64 · `cutRaiseKings` 77 · `cutOnOpen` 91 · `askCreative` 101 · `cutStart` 108 · `cutEnd` 121 · `cutBefore` 133 · `cutAfter` 142 · `CUT_SERIF` 154 · `CUT_MONO` 155 · `cutText` 157 · `cutN` 187 · `cps` 187 · `cutStars` 189 · `cutSky` 190 · `cutFade` 199 · `cutRing` 201 · `cutBoom` 210 · `cutShade` 221 · `cutKing` 231 · `cutHall` 310 · `cutKings` 360 · `cutShipFlare` 386 · `cutAlienShipShape` 392 · `cutAlienShip` 398 · `cutDreadShape` 444 · `cutDreadnought` 449 · `shotPaths` 480 · `shotInk` 481 · `cutAlien` 509 · `cutHand` 562 · `cutGalaxy` 593 · `cutCockpit` 607 · `cutBarePlanet` 654 · `cutBlackHole` 667 · `CUT_CRATER` 682 · `cutNear` 683 · `cutCraterPx` 684 · `cutRand` 686 · `cutCrater` 689 · `cutEjecta` 742 · `cutFireball` 753 · `cutSmoke` 768 · `cutPlume` 780 · `cutPlanetOnScreen` 795 · `CUT_TEXT` 798 · `cutOut` 820 · `CUT_SCENES` 821 · `INTRO_KEY` 980 · `INTRO` 981 · `INTRO_QUOTE` 982 · `introView` 994 · `introEnds` 999 · `introEase` 1009 · `introQuote` 1010 · `introWanted` 1030 · `introPlay` 1035 · `COLONY_CUT` 1049 · `colonyFirst` 1050 · `colonyTarget` 1058 · `colonyWide` 1064 · `cutRocket` 1071 · `colonyMusic` 1089 · `colonyAhead` 1096 · `colonyFly` 1101 · `colonyPad` 1112 · `cutQueue` 1133 · `cutLater` 1134 · `cutKingScene` 1138 · `cutFitText` 1179 · `cutTau` 1190 · `cutWorldName` 1192 · `cutCaravanRing` 1195 · `cutFold` 1241 · `cutMagsail` 1255 · `cutBeamDown` 1263 · `cutEnvoyPortrait` 1280 · `cutEnvoyLight` 1350 · `cutVelshari` 1366 · `cutHiveRock` 1435 · `cutKraal` 1478 · `cutKraalRim` 1551 · `cutSwarm` 1591 · `cutHazard` 1624 · `cutEnvoySpot` 1636 · `cutLandSpot` 1637 · `cutPreview` 1756 · `TITLE` 1788 · `titleWanted` 1789 · `titleView` 1795 · `titleNoteHost` 1802 · `titleArtMake` 1806 · `cRand` 1817 · `titleLights` 1819 · `titleArt` 1825 · `titleMenu` 1895 · `titleStart` 1921 · `titleNewHere` 1934 · `openingStart` 1940 · `SKIP` 1946 · `skipTap` 1947

## 29. `js/28-aliens.js`

The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm.

**Sections**

- line 6: the alien encounters (owner, 2026-12-02): the Vel'Shari come to trade, the Kraal Swarm comes to eat
- line 31: counting what the conditions ask for
- line 50: when they come: a chance in each 10 minutes once the conditions hold
- line 83: the Vel'Shari
- line 189: the panel: tap the envoy
- line 339: the Vel'Shari's hover-porters (rented)
- line 464: the Kraal Swarm
- line 523: planning the fall: which world, where, and how much warning the astronomers give
- line 642: each step
- line 780: your troops against it
- line 851: the Vel'Shari's legions
- line 868: seeing it
- line 953: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/28-aliens.js`: `AL` 13 · `alState` 26 · `alTrade` 33 · `alWiped` 35 · `alHaulers` 37 · `alSettled` 39 · `vsReady` 40 · `krReady` 47 · `krHint` 49 · `alRoll` 51 · `alTimer` 62 · `stepAliens` 63 · `VS` 85 · `vsTrust` 100 · `vsHere` 101 · `vsC` 103 · `vsArrive` 108 · `vsFocus` 129 · `vsLeave` 131 · `vsKept` 141 · `vsBreak` 142 · `vsStep` 144 · `vsOnProvoke` 171 · `vsOnNuke` 172 · `vsRare` 174 · `vsPrice` 179 · `vsPay` 181 · `vsCostTxt` 188 · `vsPanel` 190 · `vsDealName` 222 · `vsDealState` 223 · `vsRemote` 232 · `vsAgain` 233 · `vsAct` 234 · `vsBuy` 246 · `vsBackOut` 247 · `vsPledge` 248 · `vsSellH` 249 · `vsWhats` 250 · `vsCallHelp` 251 · `vsDeal` 253 · `vsSeal` 257 · `vsInfo` 271 · `vsSellHaulers` 278 · `updateWhats` 290 · `vsSize` 303 · `drawVelshari` 304 · `drawVsRing` 321 · `vsTap` 329 · `hovRent` 344 · `hovRecall` 348 · `hovSpare` 354 · `hovJob` 355 · `hovHome` 389 · `hovStep` 390 · `hovGo` 416 · `P_HOP` 421 · `hovArrive` 422 · `drawHover` 443 · `KRN` 474 · `KR` 486 · `krActive` 487 · `krWorldName` 488 · `krMap` 490 · `krNewMap` 500 · `krSaveMaps` 502 · `krPix` 509 · `drawKraalLayer` 516 · `krPick` 524 · `krRandomSpot` 541 · `krLead` 545 · `krPlan` 552 · `krWarn` 558 · `krLand` 563 · `krSeed` 578 · `krTake` 586 · `krClear` 612 · `krCost` 620 · `krSay` 641 · `krStep` 643 · `krSpread` 676 · `krFight` 701 · `krAmbush` 724 · `krMounds` 744 · `krLaunch` 750 · `krQueenDies` 761 · `krCollapse` 766 · `krBlast` 773 · `krAttack` 781 · `krStepAttack` 807 · `krEndAttack` 844 · `krHelp` 852 · `krHelpStep` 857 · `KRNhelp` 863 · `krHelpEnd` 864 · `krFocus` 869 · `krCount` 875 · `krBadge` 877 · `drawKraal` 888 · `krTap` 941 · `alSaveObj` 954 · `alLoadObj` 955

## 30. `js/29-climate.js`

Climate, seasons, weather, disasters and events.

**Sections**

- line 6: climate, seasons, weather, natural disasters and events (2026-12-02)
- line 86: biomes (home, maps made from now on)
- line 165: weather
- line 306: what the climate does to your farms (worked out every second for each farm)
- line 347: the climate's step: every world, once a second
- line 378: natural disasters
- line 1258: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 1350: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1563: v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters")
- line 1826: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1839: the season badge in the top bar, and the forecast it opens
- line 1890: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `TREEOFF` 160 · `treeBare` 161 · `vegSowable` 163 · `WX` 170 · `WX_MAXLIFE` 185 · `WX_SPAWN` 187 · `wxMake` 190 · `oceanNear` 221 · `y` 221 · `terraFrac` 222 · `wxNow` 225 · `WXS` 236 · `WXG` 237 · `wxStepWorld` 238 · `envK` 281 · `wxCell` 289 · `wxVessel` 291 · `portFrozen` 300 · `SEASON_WHEAT` 309 · `seasonWheat` 310 · `climFxAt` 319 · `climFarm` 327 · `droughtK` 345 · `climTimer` 348 · `climTickAll` 349 · `nationWheat` 372 · `winterWar` 374 · `winterK` 376 · `DIS_NAME` 383 · `DIS_ICON` 385 · `NO_DMG` 388 · `quakeName` 389 · `disOn` 390 · `shielded` 391 · `solarDown` 392 · `climHit` 395 · `climWreck` 417 · `climHurtNations` 425 · `climNear` 441 · `climSpot` 448 · `disChoices` 464 · `disStep` 481 · `disGap` 494 · `scopeWarn` 496 · `disStart` 498 · `disNote` 547 · `disTell` 548 · `disFocus` 549 · `disRun` 555 · `disStrike` 567 · `placeName` 610 · `windDir` 620 · `VOLC` 623 · `VKIND` 631 · `VNAMES` 637 · `VGEN` 638 · `VPART` 639 · `VROLE` 639 · `VR_CORE` 640 · `VR_CRATER` 640 · `volcGeom` 642 · `volcStamp` 649 · `volcGen` 690 · `volcanoes` 753 · `volcTileColor` 776 · `volcAll` 812 · `volcDeposits` 815 · `oceanNearR` 830 · `y` 830 · `volcDist` 831 · `volcStart` 833 · `volcFlow` 834 · `lavaTile` 857 · `COAST` 866 · `coastD` 867 · `floodStrike` 881 · `wallShield` 906 · `y` 906 · `flam` 908 · `fireStep` 916 · `burnOut` 948 · `fireTroops` 953 · `droughtCreep` 964 · `meteorHit` 978 · `NUKE_SCAR` 1011 · `nukeScar` 1012 · `craterFree` 1045 · `CRATER_CLAIM` 1067 · `craterClaim` 1068 · `climDepGone` 1070 · `stampCrater` 1074 · `climScarRaw` 1087 · `climScar` 1088 · `climLand` 1089 · `climEdits` 1091 · `stampCraterQuiet` 1101 · `climFxExpire` 1103 · `quakeSpot` 1125 · `FAULTS` 1130 · `RUPT` 1137 · `quakeRupture` 1138 · `VBORN` 1188 · `quakeVolcano` 1189 · `faults` 1213 · `distToSeg` 1223 · `wxSevere` 1226 · `evStep` 1259 · `evRun` 1289 · `strikeK` 1342 · `climResearchK` 1347 · `struck` 1348 · `CLMASK` 1352 · `climMasks` 1353 · `drawWorldRows` 1376 · `drawImgPart` 1387 · `CAP_EDGE` 1392 · `capEdge` 1393 · `drawWorldCap` 1407 · `CLIMV` 1421 · `drawClimateLayer` 1423 · `drawClimateLabels` 1444 · `WX_COL` 1457 · `drawWeather` 1459 · `drawRain` 1501 · `drawSnow` 1510 · `drawHurricane` 1519 · `drawTwister` 1535 · `drawBolt` 1555 · `onScr` 1565 · `drawVolcCones` 1570 · `drawEruption` 1604 · `drawLava` 1635 · `drawFire` 1659 · `drawFlood` 1688 · `drawQuake` 1717 · `shakeOn` 1738 · `quakeShake` 1739 · `drawMeteorIn` 1748 · `drawMeteorAfter` 1756 · `DRY_PAT` 1768 · `drawDrought` 1769 · `drawDisasters` 1786 · `drawAurora` 1811 · `PHONE_BAR` 1829 · `placeBadges` 1830 · `updateSeason` 1840 · `showForecast` 1856 · `portFrozenHere` 1886 · `dirWord` 1887 · `k` 1887 · `toggleClimateMap` 1888 · `climSaveObj` 1891 · `climLoadObj` 1895 · `sowSeason` 1912 · `carHalt` 1917 · `climRemote` 1924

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
- line 913: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/32-multiplayer.js`: `MP` 11 · `mpGuest` 14 · `mpRival` 15 · `SNAP_EVERY` 16 · `mpLink` 18 · `mpTestQ` 20 · `MP_ABC` 24 · `MP_MODES` 25 · `mpCodeSeed` 26 · `mpMakeCode` 31 · `mpReadCode` 39 · `mpLoadPeer` 47 · `LINK` 58 · `MP_NET` 59 · `mpPeerId` 60 · `mpOpen` 61 · `mpBusy` 63 · `mpSend` 68 · `mpOnData` 74 · `mpPeerOpts` 84 · `MP_NETERR` 90 · `mpUp` 92 · `mpWire` 97 · `mpDrop` 108 · `mpPeer` 118 · `mpDial` 160 · `mpWatch` 171 · `mpConnect` 198 · `mpAwake` 231 · `mpBanner` 238 · `mpLost` 246 · `mpStart` 255 · `mpCodeShown` 272 · `mpJoinScreen` 273 · `mpStatusText` 279 · `mpStatus` 280 · `mpWaitingRoom` 281 · `mpSetup` 298 · `mpHostSetup` 311 · `mpJoinSetup` 328 · `mpJoin` 339 · `mpHost` 347 · `mpSnapshot` 354 · `mpLiveSave` 368 · `MP_DROP` 369 · `mpClean` 370 · `mpLive` 371 · `MP_FULL_GAP` 389 · `MP_AHEAD` 389 · `mpMapKey` 391 · `mpB` 399 · `mpSlim` 400 · `mpSentFull` 414 · `MP_LOAD_SHARE` 421 · `MP_GAP_MAX` 421 · `mpFullGap` 422 · `mpHostTick` 423 · `RIV` 441 · `rivals` 442 · `runsOf` 443 · `eachRun` 444 · `aiRelease` 445 · `setTileTo` 453 · `mirrorBuildings` 465 · `rivDestroyed` 483 · `loseUnits` 491 · `myUnits` 495 · `realmSummary` 496 · `rivWorldMsg` 504 · `rivRealmMsg` 519 · `rivApplyRealm` 528 · `rivApplyWorld` 565 · `rivTick` 597 · `rivStart` 606 · `rivSyncWars` 634 · `rivOnWar` 643 · `RIV_HELD` 652 · `rivGiveBack` 653 · `rivOffer` 660 · `rivOnOffer` 675 · `rivOnAnswer` 695 · `mpOnMsg` 714 · `mpPickNation` 794 · `mpApply` 803 · `MP_KEEP_CLIM` 820 · `mpApplySlim` 822 · `mpApplyRest` 832 · `mpLight` 858 · `toGuestView` 885 · `MP_ORDERS` 915 · `MP_HOST_ONLY` 918 · `mpRef` 919 · `mpDeref` 931 · `MP_FN` 941 · `mpWrap` 942 · `mpRunCmd` 970

## 34. `js/33-tech-tree.js`

The in-game tech tree: choosing research (owner, 2026-12-03, v88).

**Sections**

- line 5: the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/33-tech-tree.js`: `TECH_BRANCH` 14 · `TT_BRANCHES` 26 · `TT_ERAS` 27 · `TECH_ICON` 30 · `techIcon` 36 · `TT` 44 · `TT_COLW` 45 · `TT_ROWH` 45 · `ttLayout` 47 · `ttState` 75 · `openTechTree` 82 · `closeTechTree` 113 · `ttRing` 115 · `ttNow` 116 · `SUGGEST_UNTIL` 127 · `ttSuggest` 128 · `ttDraw` 136 · `ttCard` 165 · `ttTick` 190 · `askResearch` 198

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
- line 61: pacts at war time: called by callAllies(victim, attacker) wherever a war starts
- line 94: denouncing, gifts, technology exchange, reparations
- line 148: demands (both ways)
- line 243: protectorates
- line 388: calls for aid (owner's rules): the first two times a protectorate asks during a war you may wait (it
- line 437: agreeing a protectorate
- line 478: the panel: a row of extra buttons, and what each one does (dipAction routes here)
- line 626: between the two human players in Rivals (v92; owner: "yes" to protectorates there too)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/36-protectorates-diplomacy.js`: `PROT_OP` 12 · `PROT_POWER` 12 · `sidePower` 15 · `powerRatio` 20 · `B` 20 · `popularity` 22 · `aiTreatyMore` 28 · `signTreatyMore` 48 · `tradeBanned` 54 · `pactBusy` 62 · `pactsCall` 63 · `denounce` 97 · `sendGift` 104 · `techsFor` 114 · `aiTechSwap` 115 · `doTechSwap` 124 · `aiPeaceRep` 130 · `doPeaceRep` 137 · `DEMANDS` 149 · `borderTown` 159 · `demandWhy` 166 · `settlementsOfN` 176 · `aiDemand` 178 · `doDemand` 185 · `aiDemandYou` 198 · `keptAway` 239 · `tradeOffWith` 240 · `backedOff` 241 · `LIMITS` 247 · `protList` 254 · `protWord` 255 · `protOf` 256 · `protsBy` 257 · `limText` 258 · `limCount` 259 · `protForbids` 261 · `protStart` 265 · `warsOf` 284 · `vassalWars` 285 · `vassalCool` 297 · `vassalFollowStep` 298 · `vassalJoins` 311 · `vassalHeld` 313 · `protEnd` 314 · `protIncome` 319 · `protStep` 320 · `protRebel` 354 · `protDefied` 367 · `protObey` 376 · `aidKey` 391 · `aidCheck` 392 · `aidAsk` 398 · `aidMenu` 409 · `doAid` 424 · `protWhy` 439 · `aiProtAccept` 448 · `protTermsFrom` 455 · `aiForceProt` 464 · `dipMoreHtml` 479 · `pickNation` 503 · `dipMore` 507 · `protLimFrom` 589 · `protLimStr` 590 · `protDialog` 592 · `ptTerms` 617 · `rivHuman` 631 · `rivProtOffer` 632 · `rivOnProtOffer` 638 · `rivOnProtAnswer` 647 · `rivProtEnd` 655 · `rivProtMsg` 657 · `rivAidAsk` 676 · `rivAidMenu` 683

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
- line 182: the ready-made world
- line 290: starting a lab (from start(), instead of the tutorial and the welcome)
- line 310: the lab bar
- line 348: bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/39-labs.js`: `LAB_LIST` 18 · `LAB_ID_` 174 · `LAB` 175 · `labSpeed` 176 · `labBuildOK` 177 · `labCmdOK` 178 · `labUiOK` 179 · `labNo` 180 · `labTech` 183 · `labGrow` 189 · `labSettle` 197 · `labPlace` 199 · `labTroops` 215 · `labCars` 216 · `labNear` 217 · `labNearWar` 219 · `labMeet` 227 · `labMoods` 228 · `g_op` 229 · `labForts` 231 · `labSecond` 239 · `labTriumph` 267 · `labDisaster` 275 · `labEvent` 281 · `labNextAge` 282 · `labStart` 291 · `labBar` 311 · `labMarks` 336 · `LABLOG` 349 · `labLog` 350 · `labClock` 351 · `labReport` 359 · `labBugDialog` 367 · `labBugSend` 374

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

`js/43-updates.js`: `UPDATES` 17 · `GAME_VERSION` 177 · `SEEN_KEY` 178 · `updateIdx` 180 · `isTweak` 186 · `showUpdateLog` 199 · `updateNotice` 206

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
- line 78: the seismograph
- line 111: on the map
- line 161: its card, and why it can't stand somewhere

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/60-ground.js`: `GEO` 11 · `GROWL` 12 · `SEISMO` 13 · `geoSource` 17 · `geoReady` 26 · `geoMW` 27 · `groundCount` 29 · `groundStep` 37 · `seismoOn` 79 · `seismoHears` 80 · `seismoFind` 82 · `sideTaken` 109 · `GROUND_ART` 112 · `drawGround` 113 · `groundPreview` 148 · `groundWhy` 162 · `groundCard` 163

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
- line 306: the nations' fleets
- line 385: tapping a fleet, then the sea
- line 427: on the map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/62-navy.js`: `NAVY` 12 · `NAV_TIER` 24 · `NAV_NAME` 25 · `navTech` 26 · `navTier` 27 · `navPow` 28 · `navHas` 29 · `navCost` 30 · `navFleets` 31 · `navHere` 32 · `navN` 33 · `navShips` 34 · `navSilent` 35 · `navId` 36 · `navWord` 37 · `navFoe` 38 · `navForce` 45 · `navSeen` 47 · `navHeard` 51 · `navSeenT` 54 · `navFrom` 54 · `navSea` 55 · `navNearSea` 56 · `navPath` 63 · `navOpen` 87 · `navStraits` 93 · `navTile` 94 · `navSail` 96 · `navPorts` 106 · `navDock` 107 · `navShut` 109 · `navShutTile` 118 · `navHolds` 120 · `navLinkHeld` 122 · `navBuild` 125 · `navLaunch` 136 · `navYards` 144 · `navGo` 157 · `navAuto` 172 · `navEscort` 174 · `navT` 185 · `navSlow` 186 · `navyStep` 187 · `navMove` 200 · `navHurt` 214 · `navFight` 215 · `NAV_GUNS` 235 · `navCoast` 236 · `navPrey` 250 · `navWet` 269 · `navShow` 270 · `navWarn` 271 · `navRest` 277 · `navCover` 302 · `navOnLine` 304 · `navNations` 307 · `navAiPort` 332 · `navBig` 342 · `navAiFleet` 350 · `navOff` 379 · `navSel` 386 · `navChoose` 387 · `navTap` 397 · `navCard` 416 · `NAV_PIC` 428 · `navPic` 429 · `drawNavy` 445 · `all5` 479 · `navClosing` 481 · `navSave` 487 · `navLoad` 488

## 64. `js/63-sky.js`

2.0: fighters that hold the sky round every airport, and carriers that take that sky to sea.

**Sections**

- line 5: Owner (design "go" on techs.html, 2026-12-24): with Carriers each of your airports keeps 4 fighters by itself. They hold a circle of
- line 63: a carrier's planes against ships, and Strike
- line 108: the airport's card
- line 115: on the map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/63-sky.js`: `SKY` 10 · `skyOn` 11 · `skyBases` 13 · `skyHolds` 25 · `skyAll` 26 · `skySides` 27 · `skyOver` 29 · `skyFoe` 30 · `skyTroops` 31 · `skyHears` 32 · `skyT` 34 · `skyStep` 35 · `skyFlak` 61 · `skyShips` 65 · `skyReady` 71 · `skyStrike` 72 · `skyLaunch` 85 · `skyStrikes` 86 · `skyCard` 109 · `skyPic` 116 · `skyPlane` 117 · `skyFly` 126 · `drawSky` 127 · `k2` 150 · `navStrike` 151

## 65. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
