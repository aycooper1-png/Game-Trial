# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `fflate.min.js` | 2 |  |
| 2 | `js/01-config.js` | 618 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 3 | `js/02-helpers-sprites.js` | 1804 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 4 | `js/03-world-mapgen.js` | 462 | World state (the game object, tile arrays); map generation; wheat fields. |
| 5 | `js/04-territory.js` | 376 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 6 | `js/05-nations.js` | 1033 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 7 | `js/06-diplomacy.js` | 798 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 8 | `js/07-trade.js` | 945 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 9 | `js/08-roads-paths.js` | 1271 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 10 | `js/09-settlements-buildings.js` | 438 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 11 | `js/10-logistics-imports.js` | 797 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 12 | `js/11-research.js` | 326 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 13 | `js/12-bridges.js` | 397 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 14 | `js/13-expand-military-walls.js` | 1335 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 15 | `js/14-fleet-porters.js` | 1423 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 16 | `js/15-raze.js` | 295 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 17 | `js/16-tick-save.js` | 694 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 18 | `js/17-render.js` | 909 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 19 | `js/18-solar-system.js` | 1600 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 20 | `js/19-megaprojects-missiles.js` | 560 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 21 | `js/20-worlds.js` | 534 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 22 | `js/21-space.js` | 1870 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 23 | `js/22-input-camera.js` | 637 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 24 | `js/23-hud-menus-cards.js` | 483 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 25 | `js/24-computing-cais.js` | 658 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 26 | `js/25-sound.js` | 154 | Sound (the owner's recordings). |
| 27 | `js/26-galaxy.js` | 818 | The galaxy (GAL). |
| 28 | `js/27-cutscenes.js` | 1414 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 29 | `js/28-aliens.js` | 961 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 30 | `js/29-climate.js` | 1848 | Climate, seasons, weather, disasters and events. |
| 31 | `js/30-tutorial.js` | 158 | The tutorial. |
| 32 | `js/31-notices-hud.js` | 596 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 33 | `js/32-multiplayer.js` | 950 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 34 | `js/33-tech-tree.js` | 206 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 35 | `js/34-raiders-events.js` | 204 | Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. |
| 36 | `js/35-age-styles.js` | 149 | Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match. |
| 37 | `js/36-protectorates-diplomacy.js` | 696 | More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates. |
| 38 | `js/37-surrender.js` | 654 | Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory. |
| 39 | `js/38-explore.js` | 268 | Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds. |
| 40 | `js/39-labs.js` | 358 | The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one). |
| 41 | `js/40-water.js` | 196 | Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them. |
| 42 | `js/41-dispatch.js` | 297 | Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up. |
| 43 | `js/42-storage-sales.js` | 200 | Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card. |
| 44 | `js/43-updates.js` | 195 | The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update. |
| 45 | `js/44-relay.js` | 157 |  |
| 46 | `js/45-realm.js` | 423 | Your people: a hidden mood in each territory, and the realm's events (golden ages, triumphs, festivals, statues, strikes and the like). |
| 47 | `js/46-music.js` | 690 | Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments. |
| 48 | `game.js` | 180 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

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
- line 533: storage buildings (v104, owner 2026-12-09: "storage buildings for each resource which expands the storage

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/01-config.js`: `CFG` 38 · `STORE_LVL` 539 · `STORE_BLD` 540 · `STORE_WORD` 553 · `BLD_SHORT` 564 · `SELL` 617

## 3. `js/02-helpers-sprites.js`

Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.

**Sections**

- line 6: small helpers
- line 84: sprites (same item models as the concept art)
- line 86: little front-on buildings, reused to draw settlements at each level
- line 1461: airless worlds: haulers in space gear
- line 1644: v104: storage buildings (one drawing each; the larger levels wear a badge of 2 or 3 gold bars)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `pix` 706 · `K` 717 · `lvlBadge` 1656 · `STB` 1659 · `stFig` 1663 · `STATUE_SHAPES` 1666 · `SVG` 1717 · `SPR` 1717 · `DEP_SPRITE` 1732 · `DEP_RES` 1733 · `DEP_KINDS` 1734 · `DEP_COLOR` 1735 · `BLD_CODE` 1736 · `BLD_COLOR` 1739 · `bldVer` 1744 · `bldMaps` 1745 · `buildingAt` 1746 · `siteKey` 1757 · `siteArr` 1757 · `siteBlds` 1758 · `typeVer` 1766 · `byTypeArr` 1766 · `byTypeIdx` 1767 · `NO_BLDS` 1767 · `byType` 1768 · `byTypes` 1782 · `ladderSteps` 1790 · `RES_ICON` 1802 · `RESOURCES` 1803

## 4. `js/03-world-mapgen.js`

World state (the game object, tile arrays); map generation; wheat fields.

**Sections**

- line 6: world state
- line 145: map generation
- line 325: wheat fields: a farm turns the plain land around it into fields

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/03-world-mapgen.js`: `OCEAN` 8 · `GRASS` 8 · `BIOME_NAME` 9 · `BIOME_KEY` 10 · `params` 12 · `SHARED` 16 · `LAB_ID` 17 · `SAVE_KEY` 18 · `SAVE_V` 19 · `SAVE_PACK_AT` 23 · `packSave` 24 · `unpackSave` 35 · `readSave` 46 · `SAVED` 47 · `TAB_KEY` 51 · `TAB_ID` 51 · `tabLost` 53 · `tabOwnsSave` 54 · `SEED` 64 · `RESUME` 65 · `W` 66 · `H` 66 · `rng` 67 · `DIRS4` 68 · `DIRS8` 69 · `idx` 70 · `inb` 71 · `elev` 73 · `moist` 73 · `CLIM_NEW` 76 · `v` 76 · `VOLC_NEW` 79 · `v` 79 · `DUMB_NEW` 82 · `v` 82 · `VEG` 83 · `oceanDist` 84 · `iceT` 85 · `biome` 86 · `isLand` 87 · `DISK` 88 · `DISK_R0` 89 · `landmass` 90 · `owner` 91 · `depositOf` 92 · `building` 93 · `aiOf` 94 · `deposits` 95 · `seaLevel` 96 · `mtnLevel` 96 · `spawn` 97 · `capitalTile` 98 · `game` 100 · `frontier` 142 · `generateTerrain` 147 · `terrainFinish` 210 · `chooseSpawn` 247 · `chooseSpawnAnywhere` 270 · `growBlob` 286 · `addDeposit` 308 · `oilKnown` 317 · `uraniumKnown` 318 · `techKnown` 319 · `resKnown` 320 · `depVisible` 321 · `hasDep` 322 · `isField` 323 · `sowFields` 329 · `SOW_EVERY` 355 · `DESERT_WHEAT` 356 · `stepSowing` 357 · `unsowFields` 374 · `generateWorld` 381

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
- line 239: game modes: how the other nations play
- line 325: (1.66, owner 2026-12-15) what the nations learned from real players' games
- line 633: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 635: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 892: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `DUMB_FORMS` 78 · `isDumb` 79 · `talks` 80 · `dumbMind` 81 · `spawnDumb` 86 · `scanNationTiles` 137 · `recomputeNations` 145 · `nationAt` 156 · `KRW` 159 · `freeLand` 160 · `buildFronts` 162 · `aiClaim` 174 · `aiTake` 188 · `aiSpot` 229 · `MODES` 247 · `MODE` 254 · `modeName` 255 · `engage` 257 · `murderStart` 258 · `setGameMode` 259 · `modePicker` 271 · `provoke` 277 · `warByYou` 285 · `provokeWar` 286 · `aiPeaceScore` 295 · `aiPeace` 299 · `aiAlly` 307 · `lessonK` 331 · `LESSONS` 332 · `aiThreat` 342 · `aiDefSpot` 359 · `aiLandScore` 371 · `aiCompBoost` 378 · `aiResearch` 379 · `aiUnitCap` 394 · `aiTrain` 395 · `yourStrength` 404 · `PRESS_KEEP` 405 · `aiThink` 406 · `touchesYou` 542 · `defenders` 551 · `takeDefenders` 554 · `stepRaid` 559 · `aiFire` 608 · `aiBorders` 638 · `aiGap` 638 · `pairKey` 639 · `scanAiBorders` 641 · `aiReach` 671 · `gapOf` 672 · `canReach` 673 · `borders` 674 · `news` 676 · `cares` 681 · `aiSeize` 683 · `aiBattles` 693 · `opParts` 734 · `opTarget` 760 · `driftOpinions` 765 · `aiRelations` 774 · `dumbPair` 839 · `OVERSEAS_MIN` 866 · `aiOverseas` 868 · `offerTo` 893 · `resWord` 900 · `aiOffers` 901 · `stepNationsWorld` 1020

## 7. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 97: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 228: surrender
- line 282: asking every nation at once
- line 364: what a nation needs (it asks only for these, and seldom)
- line 376: the diplomacy panel: click a nation
- line 399: 1.55 (owner): the panel's tabs, how likely a yes is, why they feel as they do, ending a treaty
- line 638: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 52 · `allied` 53 · `ALLIANCE_NAMES` 54 · `makeAlliance` 55 · `joinAlliance` 62 · `styleAdd` 69 · `leaveAlliance` 70 · `callAllies` 80 · `TREATY` 100 · `treaty` 108 · `treatiesWith` 109 · `addTreaty` 110 · `fmtLeft` 114 · `warBegins` 116 · `breakTreaty` 122 · `fearOf` 132 · `warLosing` 134 · `nationWorth` 141 · `sweet` 148 · `aiTreaty` 150 · `signTreaty` 192 · `stepTreaties` 203 · `pactBoost` 221 · `nearYourLand` 223 · `termsValue` 230 · `aiSurrender` 238 · `doSurrender` 251 · `surrenderDialog` 281 · `knownNations` 283 · `askAll` 285 · `askAllNow` 293 · `dipResult` 315 · `openDiplomacyAll` 319 · `renderDiplomacyAll` 326 · `aiNeeds` 365 · `dipOf` 377 · `dipDraft` 377 · `opWord` 378 · `dumbCard` 380 · `openDiplomacy` 387 · `dipTab` 400 · `dipOdds` 402 · `opReasons` 420 · `TREATY_ENDABLE` 428 · `askEndTreaty` 429 · `endTreaty` 434 · `peaceWindow` 442 · `PEACE_PAY` 456 · `peacePayK` 457 · `dipOddsPay` 458 · `treatiesWindow` 460 · `closeDiplomacy` 467 · `renderDiplomacy` 468 · `dipAction` 541 · `envoyTo` 629 · `goldFor` 642 · `withCounter` 643 · `showCounter` 682 · `replyLog` 716 · `COURIER` 717 · `courierAt` 719 · `courierText` 727 · `drawEnvoys` 733 · `stepEnvoys` 743 · `guardedAttack` 777 · `allianceRow` 784

## 8. `js/07-trade.js`

Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.

**Sections**

- line 5: trade: what things are worth to a nation
- line 29: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 231: spending gold: the market, rushing a building, hiring troops
- line 234: trade (round 30): one screen for the market and for trading with nations
- line 320: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 401: 1.55 (owner): trade never works against your diplomacy (idea 35)
- line 413: standing orders
- line 487: the trade screen
- line 681: the orders (multiplayer orders: plain data)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `nearestCoast` 160 · `stepShipments` 169 · `shipmentPos` 193 · `drawShipments` 201 · `goldOf` 232 · `MK_ORDER` 233 · `TRADE` 242 · `natHave` 254 · `natWant` 255 · `rarAt` 265 · `rarV` 265 · `rarity` 266 · `lowOf` 278 · `natLow` 279 · `mktAt` 282 · `mktV` 282 · `mktPrices` 283 · `mktPrice` 294 · `mktValue` 295 · `gouge` 297 · `natPrice` 304 · `natSide` 311 · `greedOf` 312 · `tradeC` 314 · `tradeNations` 318 · `aiConsider` 322 · `doTrade` 339 · `quoteFrom` 359 · `quoteDeal` 380 · `takeQuote` 386 · `tradeBlock` 404 · `standLabel` 417 · `addStanding` 422 · `cancelStanding` 427 · `stepStanding` 439 · `standDeal` 464 · `standingGo` 475 · `standingSkip` 482 · `setStandingOn` 483 · `setStandAuto` 484 · `setStandAsk` 485 · `TR` 488 · `trOpen` 489 · `showTrade` 490 · `showMarket` 498 · `fmtG` 499 · `trDeal` 501 · `trDrawSwap` 512 · `trDraw` 587 · `bestPartner` 666 · `stepTradeUI` 679 · `tradePropose` 683 · `tradeAskAll` 713 · `rushCost` 736 · `rushSite` 743 · `MERC` 752 · `mercCost` 753 · `hireTroops` 754 · `cardOf` 765 · `CARD_HELD` 765 · `refreshCard` 766 · `showStationCard` 775 · `vesselBtn` 796 · `showBuildingCard` 803

## 9. `js/08-roads-paths.js`

Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road.

**Sections**

- line 6: roads and walls
- line 34: A* over tiles (8 directions), with a cost for stepping onto each tile
- line 519: goods carried overland stay on land: a stretch that would cross water goes round it
- line 719: drawing
- line 827: route finding
- line 957: tapping a road: Expand it (another lane, up to three) or Delete it
- line 1077: round 28: Connect to road, two ways

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/08-roads-paths.js`: `NET` 13 · `WBLK` 17 · `WSIDE` 17 · `slowVer` 20 · `slowSig` 20 · `hbVer` 23 · `hbSig` 23 · `WBLK_ANY` 24 · `WALL_SIDE` 25 · `DEFM` 26 · `roads` 27 · `roadsDirty` 27 · `roadWorks` 28 · `stepRoadWorks` 29 · `AS_G` 37 · `AS_STAMP` 37 · `asRun` 38 · `asExp` 38 · `D8` 39 · `HEAP_I` 42 · `HEAP_F` 42 · `AS_CS` 43 · `AS_CV` 43 · `D8X` 44 · `D8Y` 44 · `tilePath` 45 · `netCost` 103 · `wallLine` 114 · `smoothLine` 152 · `packLine` 185 · `unpackLine` 190 · `makeLine` 202 · `roadServe` 215 · `roadEnemy` 283 · `cutRoad` 285 · `roadPlans` 302 · `buildRoads` 303 · `lastSettlements` 389 · `markNet` 391 · `wallSolid` 404 · `roadTiles` 415 · `wallSig` 416 · `wallBlocks` 417 · `wallBlocks0` 434 · `roadThroughWalls` 453 · `hSpeed` 463 · `crossesBlock` 465 · `markDefense` 470 · `defenseMult` 488 · `netGraph` 490 · `wet` 520 · `crossesWater` 521 · `landWayCache` 526 · `longWayCache` 526 · `landWay` 528 · `keepOnLand` 567 · `lgCache` 586 · `landOf` 587 · `tileAt` 595 · `sameLand` 596 · `carLand` 597 · `carReach` 598 · `findRoute` 599 · `findRoute0` 603 · `roadTier` 704 · `boatTier` 705 · `haulProf` 707 · `troopProf` 712 · `roadLook` 720 · `traceLine` 725 · `drawRoadWorks` 745 · `drawRoadLines` 773 · `roadLayer` 790 · `drawRoads` 791 · `gScore` 828 · `cameFrom` 828 · `seen` 829 · `closed` 829 · `stampN` 830 · `railPath` 833 · `seaPath` 879 · `straightPath` 915 · `linkKind` 921 · `LINK_NAME` 922 · `HUB_NAME` 923 · `planCache` 925 · `linkPlan` 926 · `ROAD_MAX_LANES` 962 · `roadSel` 963 · `roadNear` 964 · `roadPayer` 978 · `laneCost` 979 · `spurRef` 981 · `spurBy` 982 · `spurPaid` 983 · `showRoadCard` 984 · `roadExpand` 996 · `roadExpandAt` 1005 · `askRoadDelete` 1006 · `roadDelete` 1015 · `roadRebuild` 1033 · `drawRoadSel` 1038 · `drawBridgeSel` 1046 · `aiPruneRoads` 1054 · `altRoadLen` 1065 · `PICK_REACH` 1081 · `besideRoad` 1083 · `connectChoices` 1089 · `askConnect` 1100 · `pickTargets` 1110 · `pickPlan` 1128 · `PK` 1138 · `startPick` 1139 · `cancelPick` 1144 · `pickAt` 1146 · `confirmPick` 1161 · `connectPick` 1169 · `pickHint` 1184 · `drawPick` 1200 · `wallPlanMemo` 1230 · `wallPlanCached` 1231 · `wallPlan` 1237 · `pickWallEnd` 1248 · `buildWall` 1259

## 10. `js/09-settlements-buildings.js`

Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds.

**Sections**

- line 5: settlements: the land holds the capacity, a settlement unlocks what's in its reach
- line 151: collectors: each works the deposit tiles within its reach
- line 271: buildings
- line 281: a resource building only goes where it has something to harvest
- line 343: where the goods are: each settlement holds a share of its domain's stock

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-settlements-buildings.js`: `servStamp` 6 · `servD` 6 · `servN` 7 · `landVer` 11 · `landKey` 11 · `sideOf` 12 · `terrSpeed` 14 · `offTime` 16 · `landCapAt` 25 · `isServed` 26 · `reachOffs` 28 · `reachOf` 29 · `eachInReach` 38 · `sqOffs` 47 · `squareOf` 48 · `sqOf` 57 · `fieldOffs` 58 · `harvOffs` 59 · `eachInOffs` 60 · `recomputeLand` 69 · `AGE_GROW` 115 · `ageGrowth` 116 · `settlementCap` 122 · `levelOfCap` 128 · `settlementLevel` 134 · `hpOf` 136 · `isRuin` 138 · `settlementGain` 140 · `HARVESTS` 152 · `harvStamp` 154 · `harvD` 154 · `harvN` 155 · `stampWorld` 157 · `marksHere` 158 · `isHarvested` 159 · `harvestable` 161 · `recomputeHarvest` 165 · `harvestGain` 204 · `depFlats` 217 · `depositTiles` 218 · `recomputeBuildings` 230 · `isCoastal` 273 · `COLLECT_KINDS` 285 · `KIND_WORD` 286 · `claimedTile` 287 · `harvestWhy` 298 · `idleCollector` 330 · `drawIdleMarks` 331 · `INV` 349 · `invTimer` 350 · `settlementsOf` 351 · `nearInv` 354 · `invPull` 355 · `stepInventories` 379 · `invOf` 402 · `lootSettlement` 404 · `lootNation` 414 · `sourceSettlement` 428

## 11. `js/10-logistics-imports.js`

Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 146: troops between your territories across the water
- line 415: (1.61) food and water for a territory running out
- line 491: shipping materials between worlds
- line 503: importing from your other territories on this world
- line 512: round 28: which way goods go between your territories
- line 655: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-logistics-imports.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 127 · `rescueQuay` 128 · `troopW` 150 · `amphibious` 151 · `troopLeg` 152 · `troopsAtQuay` 164 · `impArrive` 181 · `deliver` 196 · `outputShare` 209 · `LOAD_DRAG` 214 · `linkLoad` 215 · `carFull` 223 · `SCHED` 226 · `inboundTo` 228 · `loadAt` 232 · `topUp` 284 · `incomingTo` 300 · `graphCache` 315 · `graphStamp` 315 · `linkGraph` 316 · `routesTo` 330 · `giversTo` 346 · `siteNeeds` 354 · `dispatchSupplies` 361 · `SHARE` 423 · `shareNeeds` 424 · `finishSite` 459 · `cancelSite` 471 · `nearestCountryTo` 475 · `shipInId` 496 · `buildAuto` 496 · `worldGap` 497 · `rocketPorts` 498 · `hasAI` 502 · `importWay` 507 · `WAY` 520 · `fuelSec` 521 · `linkRuns` 528 · `wayMemo` 532 · `haulSecs` 534 · `legScore` 545 · `rideScore` 555 · `bestWay` 567 · `importPlan` 599 · `askImport` 610 · `importAndBuild` 621 · `sendImports` 634 · `sendBy` 642 · `buyImportPlan` 659 · `askBuyImport` 665 · `importAndBuy` 676 · `buyArrived` 687 · `shipInPlan` 702 · `askShipIn` 722 · `tryBuildShipped` 742 · `tryBuild` 761

## 12. `js/11-research.js`

Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line).

**Sections**

- line 6: research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
- line 154: fuel: a domain with no oil can't use the techs that burn it
- line 247: choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next
- line 259: learning by doing (v89; owner: "ok" to research boosts from doing)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-research.js`: `TECH` 9 · `isUnlocked` 10 · `t` 10 · `techMigrate` 16 · `techCost` 23 · `UNI_GATE` 25 · `myUni` 28 · `uniPaidAt` 30 · `uniWorks` 31 · `anyUni` 32 · `UNI_COST` 38 · `TECH_N` 39 · `uniShare` 40 · `uniBillAt` 47 · `uniBillV` 47 · `uniBill` 48 · `perSec` 56 · `UNI_REOPEN` 62 · `UNI_TELL` 62 · `uniToldAt` 63 · `uniWheatK` 63 · `uniBonus` 64 · `setUniOn` 65 · `stepUniversity` 66 · `stepNationUni` 97 · `techSummary` 107 · `resourceProfile` 122 · `playerTechScore` 130 · `researchAuto` 136 · `setResearchManual` 137 · `pickTech` 142 · `FUEL_TECHS` 156 · `techCache` 157 · `techIn` 158 · `empireOil` 173 · `unitTech` 174 · `treasury` 182 · `goldBoost` 183 · `researchTick` 188 · `researchPace` 222 · `completeTech` 225 · `RQ_MAX` 253 · `researchStarted` 254 · `BOOST` 263 · `BOOST_MAX` 263 · `LEARN_BY` 264 · `LEARN_WORD` 270 · `researchDid` 273 · `RS_PING` 287 · `researchWhy` 289 · `chooseResearch` 303 · `unqueueResearch` 314 · `researchFrac` 325

## 13. `js/12-bridges.js`

Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.

**Sections**

- line 5: bridges: a stone span over the water
- line 163: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `canBuild` 79 · `planFor` 102 · `totalCost` 106 · `missingFor` 112 · `shortfall` 117 · `linkedStock` 123 · `empireCap` 128 · `placeBuilding` 129 · `afterBuilt` 141 · `BRIDGE` 170 · `brMaps` 171 · `bridgeOf` 172 · `tileAtXY` 178 · `stepBridges` 179 · `shipKind` 196 · `canCross` 198 · `bridgeGate` 212 · `bridgeNear` 217 · `bridgeKey` 227 · `bridgeByKey` 228 · `bridgeUpCost` 229 · `bridgeRoaded` 230 · `bridgeRoadPlan` 232 · `brEndTile` 248 · `deckRoaded` 249 · `bridgeEndDone` 251 · `bridgeEndPlan` 258 · `bridgeEndName` 283 · `bridgeSel` 287 · `showBridgeCard` 288 · `bridgeConnect` 311 · `bridgeUpgrade` 336 · `bridgeClose` 346 · `bridgeGone` 356 · `roadToBridge` 381

## 14. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 282: military: bases train people into units; units march to fortresses; attacks are launched from
- line 343: moving troops between your territories
- line 434: guns: range
- line 464: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 506: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 550: (1.62) cut-off pockets of land
- line 893: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 966: mending
- line 1069: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1154: drawing: cracks, breaches, steel, guns
- line 1249: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 25 · `borderTileOf` 73 · `launchExpedition` 88 · `takeWheel` 154 · `nextVehicle` 160 · `canDriveOn` 168 · `stepExpedition` 171 · `driveStep` 181 · `settleSite` 217 · `settleExpedition` 230 · `arrive` 246 · `tileDist` 280 · `garrisons` 286 · `unitsIn` 287 · `totalUnits` 288 · `armyRoute` 297 · `garrisonsOf` 347 · `transferTroops` 348 · `arriveTroops` 374 · `stepTroopFlights` 390 · `drawTroopFlights` 406 · `showTransfer` 416 · `GUN_RANGE` 437 · `gunRange` 438 · `gunTechs` 439 · `gunMult` 440 · `techOfTile` 441 · `turretRange` 442 · `shellRange` 443 · `rangeEdge` 445 · `unitStats` 446 · `techFactor` 458 · `garrisonCap` 463 · `FALLBACK` 467 · `canFallBack` 468 · `fallBack` 469 · `setFallBack` 480 · `endAttack` 487 · `weaponOf` 507 · `weaponsOf` 508 · `silosOf` 509 · `setAiming` 510 · `pickWeapon` 517 · `tryIntercept` 524 · `POCKET` 558 · `pocketT` 561 · `pocketQ` 561 · `pocketNote` 562 · `pocketPairs` 565 · `pocketPeace` 566 · `pocketStep` 567 · `yourMortars` 679 · `gunStep` 705 · `launchShot` 726 · `fireMissile` 730 · `removeBuilding` 747 · `everyone` 782 · `loseSettlement` 786 · `explode` 791 · `BLAST` 857 · `blastFlush` 858 · `floatText` 867 · `nukeFallout` 870 · `wkey` 898 · `WALL_TECH` 899 · `wallTech` 900 · `wallDefTech` 901 · `WALLUP` 902 · `wallMax` 907 · `fortWalls` 908 · `fortHas` 909 · `fortMax` 910 · `stateOf` 911 · `wallState` 912 · `fortState` 913 · `STATE_WORD` 914 · `wallGroupOf` 916 · `damageWall` 921 · `damageFort` 933 · `wallAtTile` 941 · `siegeWalls` 947 · `wallsAfterWar` 959 · `repKey` 967 · `repairTargets` 968 · `isRuinedWater` 974 · `repNeed` 975 · `repStock` 976 · `carryEach` 977 · `atWarNow` 978 · `threatNear` 979 · `repTimer` 980 · `stepRepairs` 981 · `crewArrives` 1023 · `repairHaulJob` 1041 · `mendArrive` 1057 · `upgradeCost` 1070 · `buyWallUpgrade` 1081 · `fortGuns` 1092 · `wallAA` 1108 · `segCross` 1131 · `ironWallCross` 1137 · `ironWallStep` 1145 · `drawWallLine` 1155 · `drawWallFx` 1195 · `showWallCard` 1250 · `wallNear` 1276 · `fortPick` 1290 · `wallHint` 1307 · `cancelWall` 1317 · `colonyHint` 1319 · `fortNear` 1329

## 15. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 692: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 835: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 68 · `carRideRoute` 78 · `carGo` 107 · `carLoad` 124 · `carNextJob` 126 · `siteHaul` 245 · `helpersFor` 252 · `takeUpTo` 253 · `siteCheck` 259 · `siteArrived` 264 · `carArrive` 266 · `trainTier` 450 · `carRefit` 463 · `atHub` 473 · `tileOf` 509 · `stationNearSettlement` 510 · `viaLink` 515 · `loadSpeed` 571 · `LANE` 574 · `roadCap` 575 · `jam` 576 · `stepTraffic` 577 · `CAR_THINK_MS` 592 · `stepCars` 593 · `dropCarJob` 636 · `startDelivery` 651 · `carNeed` 658 · `buyVehicle` 663 · `carWord` 698 · `PORTER_WAY` 699 · `porterHop` 701 · `porterChoose` 717 · `porterPick` 737 · `PORTER_BY` 762 · `askPorter` 764 · `requestPorter` 779 · `porterGo` 789 · `porterArrive` 812 · `HUB_LINK` 839 · `VESSEL_WORD` 840 · `railNet` 842 · `vesselPlan` 848 · `requestVessel` 864 · `porterLands` 875 · `fleetSummary` 883 · `costText` 894 · `multCost` 895 · `orderUpgrade` 896 · `moveAlong` 903 · `sendArmy` 919 · `stepArmy` 925 · `armyArrives` 931 · `transferTimer` 942 · `militaryTick` 943 · `garRouteMemo` 986 · `garRouteSig` 987 · `graphSig` 990 · `garrisonRoute` 1003 · `nationStats` 1014 · `frontWith` 1019 · `attackId` 1033 · `strikeReach` 1035 · `strikePlan` 1043 · `waterBetween` 1072 · `seaCrossing` 1080 · `launchAttack` 1103 · `ATTACK_MOVE` 1153 · `stepAttack` 1156 · `defendTimer` 1242 · `autoDefend` 1243 · `WALL_OUT` 1323 · `beyondWall` 1324 · `wallGroups` 1374 · `wallTimer` 1382 · `wallGarrisons` 1383 · `nearestFrontierOwned` 1417

## 16. `js/15-raze.js`

Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down.

**Sections**

- line 6: taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
- line 203: what the player has been like this game (the C.A.I.S. remembers, and says so)
- line 266: the questions before a building comes down

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/15-raze.js`: `RAZE` 14 · `paidFor` 16 · `halfOf` 21 · `razeTime` 23 · `aiGuards` 28 · `razeRefund` 30 · `razeOrder` 40 · `stepRaze` 70 · `razeDone` 88 · `townGone` 101 · `razeTroops` 117 · `CRASH` 135 · `hubGone` 136 · `stepIdleFleet` 160 · `scrapPlane` 181 · `RLAND` 193 · `aiPowerAll` 194 · `landChance` 199 · `STYLE_RES` 206 · `stepStyle` 207 · `IMPORTANT_TECH` 216 · `playStyle` 217 · `AI_WARN` 232 · `aiVerdict` 245 · `aiSay` 253 · `aiRefuse` 254 · `askRaze` 267 · `askAbort` 289

## 17. `js/16-tick-save.js`

The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten).

**Sections**

- line 6: simulation tick
- line 357: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 398: saving
- line 661: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `JUMP` 15 · `jumpAcc` 16 · `jumpN` 17 · `viewW` 17 · `planetBusy` 19 · `watchedPlanet` 21 · `stepPlanets` 22 · `tickAll` 36 · `totalPop` 51 · `tick` 52 · `DEBUG_RES` 358 · `toggleDebug` 359 · `debugOn` 365 · `debugOff` 380 · `noSave` 399 · `saveWarned` 400 · `slowFrames` 401 · `SAVE_T` 402 · `saveGame` 403 · `inHand` 426 · `worldSave` 427 · `greenRuns` 500 · `loadGame` 509 · `newGame` 654 · `WIN_LINES` 665 · `aggression` 675 · `winProgress` 679 · `checkVictory` 685

## 18. `js/17-render.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.

**Sections**

- line 6: terrain image
- line 88: camera + rendering
- line 154: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 201: outer space
- line 296: the moon
- line 415: the sun
- line 460: Vulcan: a lava hellscape between the sun and your world
- line 763: machines at work: rigs (and ice drills) hammer away, as in the original
- line 816: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 841: construction crews: scaffolding and builders at every site, a cloud of dust when it's done

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `terrVer` 10 · `picsOff` 11 · `SHALLOW` 12 · `DEEP_SEA` 12 · `GR_LO` 13 · `GR_HI` 13 · `DS_A` 14 · `DS_B` 14 · `MT_LO` 15 · `MT_HI` 15 · `FOREST_A` 16 · `FOREST_B` 16 · `tileColor` 17 · `paintTerrain` 63 · `px1` 74 · `repaintTile` 75 · `revealOil` 83 · `canvas` 90 · `ctx` 91 · `patchBeginPath` 95 · `setDashOff` 97 · `clipSeg` 99 · `cumCache` 109 · `tileCum` 110 · `cw` 118 · `ch` 118 · `cam` 121 · `setCamRot` 122 · `savedView` 123 · `resize` 125 · `toScreen` 131 · `toWorld` 135 · `drawWorldImage` 140 · `tileCenter` 151 · `fitZoom` 152 · `VIEW` 155 · `setView` 156 · `inView` 162 · `boxCache` 163 · `tilesBox` 164 · `ptsBox` 172 · `lineSeen` 180 · `skyFar` 181 · `pill` 182 · `STAR_TILE` 202 · `starCanvas` 203 · `starPattern` 204 · `makeStars` 205 · `drawSpace` 237 · `drawSpace` 272 · `MOON` 297 · `moonCanvas` 302 · `moonBiome` 304 · `MOON_BIOME_NAME` 305 · `paintMoon` 310 · `SUN` 416 · `sunCanvas` 420 · `paintSun` 422 · `sunPos` 451 · `overSun` 455 · `VULCAN` 461 · `vulcanCanvas` 468 · `vulcanGlow` 469 · `vulcanBiome` 470 · `VB` 471 · `VULCAN_BIOME_NAME` 472 · `paintVulcan` 474 · `vulcanPos` 589 · `overVulcan` 594 · `vulcanBiomeAt` 598 · `drawVulcan` 608 · `WORLD_LOCK_ZOOM` 657 · `worldLockable` 658 · `overWorld` 659 · `drawSun` 663 · `moonBiomeAt` 691 · `moonPos` 700 · `drawMoon` 705 · `drawDiskLabel` 750 · `overMoon` 757 · `DRILL_ANIM` 764 · `CHIP` 768 · `drillEffort` 769 · `drillStroke` 774 · `drillJolt` 781 · `drawDrill` 782 · `WORKER` 817 · `drawWorkers` 818 · `crewPos` 843 · `drawCrew` 850 · `drawPuffs` 869 · `GEAR_STEPS` 883 · `gearFrames` 883 · `gearFrame` 884 · `drawSites` 894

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
- line 1030: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `SEEN_FROM` 748 · `drawVehicles` 749 · `trainWarn` 798 · `trainWarnTap` 805 · `TRAIN_LOOK` 822 · `drawTrain` 827 · `RES_COLOR` 873 · `drawYards` 875 · `shadowCache` 897 · `tintCache` 897 · `spriteShadow` 898 · `spriteTint` 907 · `drawPlane` 913 · `drawBridge` 935 · `badge` 960 · `drawTroops` 965 · `skyHide` 1032 · `skyShift` 1033 · `skyWorldPos` 1040 · `drawHomeInSky` 1046 · `drawForeignSky` 1054 · `foreignSkyClick` 1074 · `linkLayer` 1093 · `cachedLayer` 1094 · `mapIcons` 1106 · `iconSeen` 1106 · `mapIcon` 1107 · `render` 1120 · `render0` 1124 · `GROUND` 1330 · `ROCKS` 1332 · `drawDepositsDetail` 1333 · `sprawlOf` 1373 · `OWN_HEX` 1390 · `drawSettlementDetail` 1391 · `PIXEL` 1401 · `settleLayer` 1404 · `drawSettlementPixels` 1405 · `drawSettlementPixels0` 1411 · `reachRing` 1432 · `reachSquare` 1438 · `drawReachPreview` 1443 · `drawHarvestPreview` 1458 · `drawSettlementHover` 1470 · `drawReachHover` 1485 · `drawVehicle` 1496 · `drawCountryLabels` 1540 · `nearestFrontier` 1592

## 20. `js/19-megaprojects-missiles.js`

The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles.

**Sections**

- line 6: the late game: the Dyson swarm, nuclear bombers, interplanetary missiles
- line 8: The Dyson swarm: a launch pad at home builds one enormous rocket (slowly, and at a huge price). Launched, it flies
- line 12: megaprojects: the Dyson swarm and the Alcubierre drive
- line 24: pausing, cancelling and dismantling a megaproject (round 30, part 4; owner's rules)
- line 156: the Alcubierre drive at work
- line 185: drawing the megaprojects
- line 416: nuclear bombers: from an airport, anywhere on this world; terribly expensive, and easy to shoot down
- line 502: interplanetary missiles: a silo on any world can strike any other world

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/19-megaprojects-missiles.js`: `DYSON` 11 · `MEGA` 18 · `megaOf` 22 · `megaFrac` 23 · `MEGA_BOOM` 29 · `megaPause` 30 · `megaResume` 31 · `megaBlowUp` 32 · `megaBringDown` 39 · `megaHome` 47 · `askMegaCancel` 51 · `megaChunk` 60 · `worldAnchor` 61 · `worldOrbitR` 62 · `dysonStage` 63 · `normalizeDyson` 65 · `megaPos` 71 · `megaShuttleBack` 78 · `startMega` 82 · `stepMega` 95 · `megaLaunch` 125 · `stepDyson` 142 · `dysonPower` 143 · `buildDysonRocket` 144 · `launchDyson` 145 · `buildWarp` 146 · `megaRunPos` 148 · `WARP` 160 · `warpFree` 161 · `me` 161 · `warpUsers` 162 · `stepWarpUsers` 164 · `warpPath` 178 · `drawDyson` 186 · `drawMegaBoom` 200 · `megaBlast` 210 · `drawSwarm` 238 · `drawWarp` 285 · `drawWarpDrive` 300 · `drawReceiverBeams` 375 · `drawReceiverGlow` 389 · `drawReceiverSkyBeams` 402 · `BOMBER` 417 · `bomberAirports` 418 · `sendBomber` 419 · `skyDanger` 435 · `stepBombers` 447 · `bomberPos` 468 · `drawBombers` 469 · `bombing` 494 · `setBombing` 495 · `IPBM` 503 · `ipbmSilos` 504 · `fireIPBM` 509 · `stepIPBMs` 526 · `drawIPBMs` 542

## 21. `js/20-worlds.js`

Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats.

**Sections**

- line 6: worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in"
- line 8: Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
- line 47: (1.57) the pictures of planets nobody is looking at are put away
- line 288: seeing another world
- line 309: colony ships: a ready rocket on a launch pad carries settlers and a kit to another world
- line 429: the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
- line 469: bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats)
- line 508: terraforming: a terraformer slowly turns the dust around it green (and so fit to live on)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/20-worlds.js`: `WORLDS` 10 · `WORLD` 19 · `worldData` 20 · `GAME_KEYS` 21 · `worldGenerated` 23 · `stashWorld` 24 · `useWorld` 32 · `shrinkOf` 46 · `PICS` 52 · `picsWanted` 53 · `paintPictures` 55 · `putPicturesAway` 71 · `picsUse` 78 · `picsAhead` 85 · `onWorld` 106 · `forWorlds` 112 · `worldCap` 113 · `worldFarm` 114 · `genWorld` 116 · `stampCraters` 147 · `shrinkTerrain` 164 · `migrateShrink` 188 · `scatterDeposits` 258 · `PAL` 282 · `worldPal` 286 · `camOf` 289 · `viewWorld` 290 · `worldsWithYou` 307 · `COLONY` 310 · `colonyReady` 311 · `startColony` 323 · `pickColonySite` 332 · `sendColony` 351 · `bigColonyWhy` 353 · `launchColony` 361 · `stepColonyShips` 377 · `colonyShipPos` 418 · `TERRA` 431 · `planetTerra` 432 · `terraOf` 433 · `terraNeed` 440 · `poweredTerraformers` 441 · `greened` 446 · `stepPlanetTerraform` 447 · `terraPct` 468 · `bubble` 473 · `bubbleCluster` 486 · `drawDomes` 499 · `terraTimer` 509 · `stepTerraform` 510

## 22. `js/21-space.js`

Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card.

**Sections**

- line 6: space: rockets, hand flight, space stations and reusable rockets
- line 8: A launch pad with no rocket builds one at once for `iron`. Then it is fuelled: the domain's ice drills pump into
- line 21: launch missions (owner, 2026-12-02: no pad modes, one queue of missions)
- line 124: the orders (they work for the second player too)
- line 168: each pad's turn (from stepPads, on the pad's world)
- line 254: the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds
- line 365: rocket factories (round 30, part 3)
- line 456: freight between worlds (owner, 2026-11-30; as missions since 2026-12-02)
- line 519: hand flight: real thrust, mass, gravity and air
- line 680: space stations
- line 693: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 823: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 942: (1.67) rocket factories store reusable rockets (owner, 2026-12-15)
- line 956: (1.67) where a rocket comes down: any open launch pad or landing pad (owner, 2026-12-15)
- line 973: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1261: the more advanced AI nations go to space too
- line 1340: drawing space
- line 1567: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1664: reusable rockets: four marks, each faster, bigger and with longer range
- line 1686: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `allPadsN` 49 · `shIdle` 55 · `shSpare` 61 · `reuseFree` 63 · `reuseBuildOk` 70 · `fabOff` 72 · `setRocketFabs` 73 · `reuseComing` 75 · `mqRecall` 79 · `padNeed` 91 · `mqName` 104 · `k10` 112 · `MQ_ICON` 113 · `mqIcon` 114 · `mqDetail` 115 · `missionAdd` 125 · `missionMove` 136 · `missionDrop` 153 · `mqKey` 160 · `mqGone` 162 · `padSlots` 169 · `missionStep` 179 · `shStart` 234 · `mqMoveAt` 242 · `mqRelocate` 243 · `mqAt` 255 · `stepMissions` 256 · `mqSkipped` 267 · `megaWorlds` 269 · `mqSyncMega` 276 · `mqGenSupply` 289 · `MQF` 305 · `techShare` 306 · `rocketSurplus` 308 · `shareNeed` 310 · `mqGenFreight` 326 · `mqStatus` 348 · `FAB` 371 · `FAB_NAME` 372 · `fabsOf` 373 · `fabState` 374 · `fabKinds` 376 · `padFree` 378 · `padWants` 380 · `mkCost` 383 · `mkOk` 384 · `bestMkOk` 385 · `reuseNeed` 387 · `fabMk` 394 · `fabCost` 402 · `fabWhy` 404 · `setFabKind` 409 · `fabMakeOne` 410 · `fabCancel` 411 · `stepFabs` 412 · `SH_SITS` 458 · `padTaken` 460 · `reachFrom` 462 · `fabHaulJob` 464 · `rocketBack` 476 · `stepPads` 481 · `launchRocket` 520 · `flightColony` 546 · `rkPick` 560 · `rkDown` 569 · `toggleEngine` 574 · `takeRocket` 581 · `gravityAt` 588 · `airAt` 594 · `rocketMass` 595 · `orbitOf` 596 · `stepFlight` 605 · `crashRocket` 643 · `endFlight` 650 · `flightStatus` 651 · `predictPath` 661 · `stationCap` 681 · `stationByN` 682 · `isMoonWorld` 684 · `stW` 685 · `myStations` 686 · `circularStation` 688 · `STATION_ORDER` 694 · `orderStation` 695 · `orderPos` 705 · `stepStationOrders` 710 · `drawStationOrders` 723 · `drawStationHint` 727 · `makeStation` 739 · `stepOrbit` 754 · `incomingStation` 762 · `stationWants` 769 · `launchSupply` 780 · `stepSupplyRuns` 791 · `unloadStation` 801 · `expandStation` 808 · `supplyPos` 816 · `shuttlesOf` 828 · `buyShuttle` 829 · `stopPos` 840 · `worldBuildings` 846 · `worldCountry` 851 · `shortages` 853 · `worldTerritories` 857 · `fillScarce` 860 · `bestDelivery` 873 · `planShuttle` 896 · `shuttleLoadLeft` 941 · `STORE` 947 · `shToStore` 948 · `landSpots` 959 · `spotOpen` 961 · `openSpot` 968 · `shuttleAside` 975 · `shuttlePaid` 986 · `SETTLE` 993 · `settleHold` 994 · `settleLoad` 996 · `settleWhy` 1010 · `settleShuttle` 1019 · `askSettleGoods` 1040 · `halfBox` 1052 · `askSettleCustom` 1053 · `stepShuttlesGround` 1059 · `stepShuttlesAir` 1150 · `startLeg` 1233 · `shuttlePos` 1241 · `drawShuttlesHere` 1251 · `aiSpaceTimer` 1262 · `aiSpace` 1263 · `growOutpost` 1311 · `stepSpace` 1328 · `stationPeople` 1338 · `drawAtmosphere` 1341 · `drawDome` 1350 · `drawColonyShips` 1354 · `drawExhaust` 1361 · `drawFlights` 1368 · `drawMovingRocket` 1418 · `drawOrbitHere` 1429 · `drawStations` 1439 · `stationSize` 1448 · `drawStation` 1450 · `drawPadRockets` 1505 · `NAV` 1574 · `navLeft` 1575 · `navCounting` 1576 · `navPos` 1579 · `navR` 1586 · `navName` 1587 · `navTrip` 1590 · `navList` 1599 · `navPick` 1610 · `navArrived` 1611 · `navHud` 1619 · `flightHud` 1637 · `SHUTTLE_MK` 1665 · `shMk` 1671 · `shCargo` 1672 · `shRange` 1674 · `canReachWorld` 1675 · `upgradeShuttle` 1676 · `PADINFO` 1687 · `MQD` 1687 · `padCard` 1688 · `mqBind` 1718 · `sheetModal` 1759 · `buildSheet` 1763 · `colonySheet` 1783 · `askColonyKind` 1795 · `fabCard` 1801 · `fillCard` 1829

## 23. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 328: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 431: the telescope (2026-12-01): what you can see beyond the solar system
- line 516: camera follow (lock onto a body)
- line 601: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `bldUnderTap` 137 · `commandClick` 159 · `BATTLE_KEEP` 196 · `enemyTap` 197 · `tapChoiceClose` 215 · `askAttack` 217 · `keys` 251 · `cancelAll` 295 · `goHome` 307 · `nextCountry` 314 · `askNewGame` 320 · `lastTouch` 329 · `fingers` 330 · `tch` 331 · `fingerMid` 332 · `liftFinger` 372 · `dropHeld` 384 · `lastTap` 392 · `touchTap` 393 · `enterBody` 404 · `clampCam` 412 · `SCOPES` 435 · `SCOPE_SEE` 436 · `scopeAt` 437 · `scopeLv` 437 · `scopeLevel` 438 · `keepInScope` 448 · `solarReach` 454 · `scopeFree` 457 · `worldOnly` 458 · `scopeHintT` 459 · `scopeHint` 460 · `zoomFloor` 463 · `mapStage` 472 · `orbitZoom` 473 · `systemZoom` 474 · `toggleMapView` 475 · `panKeys` 496 · `followBody` 521 · `followMoon` 534 · `followVulcan` 535 · `followSun` 536 · `lockWorld` 539 · `flyToCountry` 548 · `stepCamAnim` 558 · `stopFollow` 567 · `nudgeCam` 575 · `nudgeScreen` 583 · `applyFollow` 588 · `LOSTVIEW` 604 · `LV` 605 · `viewingWorld` 606 · `stepLostView` 614 · `returnToMap` 622 · `saneCamera` 633

## 24. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 106: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 207: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 385: one of your buildings: tap it (in Command mode) to see it and act on it
- line 447: 1.55 (owner, 2026-12-10): the ☰ menu (the game itself), Next domain and Home beside it, Strike

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 34 · `setMode` 107 · `setCmd` 112 · `setTool` 121 · `confirmGhost` 150 · `domainCount` 162 · `shortLine` 168 · `updateConfirm` 178 · `buildOpen` 208 · `cmdOpen` 208 · `toggleBuildMenu` 209 · `toggleCmdMenu` 217 · `researchHtml` 223 · `bmKind` 241 · `BM_ICON` 242 · `bmTypes` 261 · `bmFilterRow` 273 · `renderBuildMenu` 286 · `updateCmdMenu` 344 · `roadTouch` 388 · `y` 388 · `isConnected` 389 · `roadStop` 391 · `connectPlan` 402 · `connectToRoad` 431 · `gmOpen` 448 · `toggleGameMenu` 449 · `updateGameMenu` 455 · `placeMapNav` 462 · `strikeChoice` 467

## 25. `js/24-computing-cais.js`

Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel.

**Sections**

- line 6: computing: the central computer of each domain, its upgrades and data centers
- line 58: batteries: crafted (not placed). Spare power charges them, shortfalls drain them
- line 73: chip factories: silicon and a little gold into chips
- line 153: C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you
- line 264: the commands
- line 618: its panel: open the computer

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/24-computing-cais.js`: `COMP` 11 · `compOf` 20 · `dcCount` 21 · `compFx` 23 · `bestComputer` 30 · `needsComputer` 36 · `upgradeComputer` 41 · `researchPeople` 53 · `BATTERY` 59 · `CRAFTS` 60 · `craft` 64 · `CHIP_DEF` 77 · `chipSet` 78 · `compLvl` 79 · `setChipFabs` 81 · `chipHalt` 92 · `chipsWaiting` 102 · `stepChipFabs` 107 · `chipCard` 127 · `AICMD` 158 · `STRATS` 170 · `ACT_ALONE` 176 · `aiOfDomain` 177 · `aiState` 178 · `aiCompute` 180 · `aiCan` 185 · `aiLedger` 187 · `aiSpend` 192 · `aiNote` 198 · `fmtClock` 199 · `aiAsk` 201 · `aiSpotNear` 209 · `aiBuild` 220 · `aiTimer2` 235 · `stepAIs` 236 · `aiResearchBonus` 263 · `aiDoBuild` 265 · `AI_COLLECT` 294 · `aiCollectorSpot` 295 · `aiPruneCollectors` 317 · `aiDoGrid` 331 · `aiDoTrade` 338 · `aiDoLogistics` 366 · `aiRoadStretch` 377 · `aiRoadBlds` 378 · `roadScore` 388 · `aiDoRoads` 398 · `aiDoWarning` 443 · `GAMBIT` 462 · `gambitEdges` 463 · `aiDoGambit` 485 · `aiDoWar` 552 · `aiAmbush` 592 · `aiDoDiplo` 603 · `computerLines` 619 · `aiTab` 628 · `showAIPanel` 629

## 26. `js/25-sound.js`

Sound (the owner's recordings).

**Sections**

- line 6: sound: the owner's own recordings (sounds/*.mp3)
- line 14: 2026-12-16 (owner: "music should replace previous sound effects", "Remove them, music only"): the effects below are

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/25-sound.js`: `SND_FX` 16 · `SND` 17 · `SND_ZOOM` 18 · `SND_KIND` 19 · `SND_LOOPS` 20 · `SND_LEVEL` 21 · `SND_NEAREST` 22 · `SND_WORKER1` 23 · `SND_FILES` 24 · `sndZoom` 25 · `sndLoopify` 27 · `sndInit` 38 · `toggleMute` 53 · `sndStartLoop` 61 · `sndStopLoop` 72 · `sndClash` 79 · `stepSound` 83 · `sndTalking` 123 · `sndTapBuilder` 124 · `sndBuilderSays` 139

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
- line 106: starting and ending
- line 151: drawing helpers
- line 215: the kings
- line 352: spaceships, aliens, the galaxy
- line 560: the impact (the warship's scene)
- line 678: the texts
- line 698: the scenes
- line 858: the opening (2026-12-01): once per device, out to the whole galaxy and back to the Earth
- line 975: the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/27-cutscenes.js`: `CUT` 13 · `cutCv` 14 · `cutG` 16 · `cE` 17 · `c01` 18 · `cLerp` 19 · `cutCam` 21 · `cutPlanetZoom` 23 · `cutPlanet` 24 · `cutMain` 26 · `cutRivals` 32 · `cutState` 40 · `CUT_MODES` 41 · `homeRivals` 42 · `cutPlay` 44 · `cutFromHost` 50 · `cutWipe` 57 · `cutGangUp` 64 · `cutRaiseKings` 77 · `cutOnOpen` 91 · `askCreative` 101 · `cutStart` 107 · `cutEnd` 120 · `cutBefore` 131 · `cutAfter` 140 · `CUT_SERIF` 152 · `CUT_MONO` 153 · `cutText` 155 · `cutN` 185 · `cps` 185 · `cutStars` 187 · `cutSky` 188 · `cutFade` 194 · `cutRing` 196 · `cutBoom` 205 · `cutShade` 216 · `cutKing` 226 · `cutHall` 305 · `cutKings` 332 · `cutShipFlare` 356 · `cutAlienShipShape` 362 · `cutAlienShip` 368 · `cutDreadShape` 405 · `cutDreadnought` 410 · `cutAlien` 441 · `cutHand` 469 · `cutGalaxy` 498 · `cutCockpit` 500 · `cutBarePlanet` 535 · `cutBlackHole` 548 · `CUT_CRATER` 563 · `cutNear` 564 · `cutCraterPx` 565 · `cutRand` 567 · `cutCrater` 570 · `cutEjecta` 623 · `cutFireball` 634 · `cutSmoke` 649 · `cutPlume` 661 · `cutPlanetOnScreen` 676 · `CUT_TEXT` 679 · `cutOut` 701 · `CUT_SCENES` 702 · `INTRO_KEY` 861 · `INTRO` 862 · `INTRO_QUOTE` 863 · `introView` 875 · `introEnds` 880 · `introEase` 890 · `introQuote` 891 · `introWanted` 908 · `introPlay` 913 · `cutQueue` 922 · `cutLater` 923 · `cutKingScene` 927 · `cutFitText` 968 · `cutTau` 979 · `cutWorldName` 981 · `cutCaravanRing` 984 · `cutFold` 1030 · `cutMagsail` 1044 · `cutBeamDown` 1052 · `cutVelshari` 1068 · `cutHiveRock` 1137 · `cutKraal` 1182 · `cutSwarm` 1235 · `cutHazard` 1268 · `cutEnvoySpot` 1280 · `cutLandSpot` 1281 · `cutPreview` 1403

## 29. `js/28-aliens.js`

The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm.

**Sections**

- line 6: the alien encounters (owner, 2026-12-02): the Vel'Shari come to trade, the Kraal Swarm comes to eat
- line 29: counting what the conditions ask for
- line 51: when they come: a chance in each 10 minutes once the conditions hold
- line 83: the Vel'Shari
- line 189: the panel: tap the envoy
- line 338: the Vel'Shari's hover-porters (rented)
- line 463: the Kraal Swarm
- line 522: planning the fall: which world, where, and how much warning the astronomers give
- line 641: each step
- line 779: your troops against it
- line 850: the Vel'Shari's legions
- line 867: seeing it
- line 952: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/28-aliens.js`: `AL` 13 · `alState` 24 · `alTrade` 31 · `alWiped` 33 · `alHaulers` 35 · `alSettled` 37 · `alAllTech` 38 · `vsReady` 39 · `alThinWorlds` 46 · `krReady` 47 · `alRoll` 52 · `alTimer` 63 · `stepAliens` 64 · `VS` 85 · `vsTrust` 100 · `vsHere` 101 · `vsC` 103 · `vsArrive` 108 · `vsFocus` 129 · `vsLeave` 131 · `vsKept` 141 · `vsBreak` 142 · `vsStep` 144 · `vsOnProvoke` 171 · `vsOnNuke` 172 · `vsRare` 174 · `vsPrice` 179 · `vsPay` 181 · `vsCostTxt` 188 · `vsPanel` 190 · `vsDealName` 221 · `vsDealState` 222 · `vsRemote` 231 · `vsAgain` 232 · `vsAct` 233 · `vsBuy` 244 · `vsBackOut` 245 · `vsPledge` 246 · `vsSellH` 247 · `vsWhats` 248 · `vsCallHelp` 249 · `vsDeal` 251 · `vsSeal` 255 · `vsInfo` 269 · `vsSellHaulers` 278 · `updateWhats` 290 · `vsSize` 303 · `drawVelshari` 304 · `drawVsRing` 320 · `vsTap` 328 · `hovRent` 343 · `hovRecall` 347 · `hovSpare` 353 · `hovJob` 354 · `hovHome` 388 · `hovStep` 389 · `hovGo` 415 · `P_HOP` 420 · `hovArrive` 421 · `drawHover` 442 · `KRN` 473 · `KR` 485 · `krActive` 486 · `krWorldName` 487 · `krMap` 489 · `krNewMap` 499 · `krSaveMaps` 501 · `krPix` 508 · `drawKraalLayer` 515 · `krPick` 523 · `krRandomSpot` 540 · `krLead` 544 · `krPlan` 551 · `krWarn` 557 · `krLand` 562 · `krSeed` 577 · `krTake` 585 · `krClear` 611 · `krCost` 619 · `krSay` 640 · `krStep` 642 · `krSpread` 675 · `krFight` 700 · `krAmbush` 723 · `krMounds` 743 · `krLaunch` 749 · `krQueenDies` 760 · `krCollapse` 765 · `krBlast` 772 · `krAttack` 780 · `krStepAttack` 806 · `krEndAttack` 843 · `krHelp` 851 · `krHelpStep` 856 · `KRNhelp` 862 · `krHelpEnd` 863 · `krFocus` 868 · `krCount` 874 · `krBadge` 876 · `drawKraal` 887 · `krTap` 940 · `alSaveObj` 953 · `alLoadObj` 954

## 30. `js/29-climate.js`

Climate, seasons, weather, disasters and events.

**Sections**

- line 6: climate, seasons, weather, natural disasters and events (2026-12-02)
- line 86: biomes (home, maps made from now on)
- line 157: weather
- line 298: what the climate does to your farms (worked out every second for each farm)
- line 339: the climate's step: every world, once a second
- line 369: natural disasters
- line 1170: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 1262: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1475: v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters")
- line 1738: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1751: the season badge in the top bar, and the forecast it opens
- line 1802: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `vegSowable` 155 · `WX` 162 · `WX_MAXLIFE` 177 · `WX_SPAWN` 179 · `wxMake` 182 · `oceanNear` 213 · `y` 213 · `terraFrac` 214 · `wxNow` 217 · `WXS` 228 · `WXG` 229 · `wxStepWorld` 230 · `envK` 273 · `wxCell` 281 · `wxVessel` 283 · `portFrozen` 292 · `SEASON_WHEAT` 301 · `seasonWheat` 302 · `climFxAt` 311 · `climFarm` 319 · `droughtK` 337 · `climTimer` 340 · `climTickAll` 341 · `nationWheat` 363 · `winterWar` 365 · `winterK` 367 · `DIS_NAME` 374 · `DIS_ICON` 376 · `NO_DMG` 379 · `quakeName` 380 · `disOn` 381 · `shielded` 382 · `solarDown` 383 · `climHit` 386 · `climWreck` 408 · `climHurtNations` 416 · `climNear` 432 · `climSpot` 439 · `disChoices` 455 · `disStep` 472 · `disGap` 485 · `scopeWarn` 487 · `disStart` 489 · `disTell` 537 · `disFocus` 538 · `disRun` 544 · `disStrike` 556 · `placeName` 599 · `windDir` 609 · `VOLC` 612 · `VKIND` 620 · `VNAMES` 626 · `VGEN` 627 · `VPART` 628 · `VROLE` 628 · `VR_CORE` 629 · `VR_CRATER` 629 · `volcGeom` 631 · `volcStamp` 638 · `volcGen` 679 · `volcanoes` 742 · `volcTileColor` 765 · `volcAll` 801 · `volcDeposits` 804 · `oceanNearR` 819 · `y` 819 · `volcDist` 820 · `volcStart` 822 · `volcFlow` 823 · `lavaTile` 846 · `COAST` 855 · `coastD` 856 · `floodStrike` 870 · `wallShield` 895 · `y` 895 · `flam` 897 · `fireStep` 905 · `burnOut` 937 · `fireTroops` 942 · `droughtCreep` 953 · `meteorHit` 967 · `stampCrater` 996 · `climScarRaw` 1009 · `climScar` 1010 · `climLand` 1011 · `climEdits` 1013 · `stampCraterQuiet` 1023 · `climFxExpire` 1025 · `quakeSpot` 1037 · `FAULTS` 1042 · `RUPT` 1049 · `quakeRupture` 1050 · `VBORN` 1100 · `quakeVolcano` 1101 · `faults` 1125 · `distToSeg` 1135 · `wxSevere` 1138 · `evStep` 1171 · `evRun` 1201 · `strikeK` 1254 · `climResearchK` 1259 · `struck` 1260 · `CLMASK` 1264 · `climMasks` 1265 · `drawWorldRows` 1288 · `drawImgPart` 1299 · `CAP_EDGE` 1304 · `capEdge` 1305 · `drawWorldCap` 1319 · `CLIMV` 1333 · `drawClimateLayer` 1335 · `drawClimateLabels` 1356 · `WX_COL` 1369 · `drawWeather` 1371 · `drawRain` 1413 · `drawSnow` 1422 · `drawHurricane` 1431 · `drawTwister` 1447 · `drawBolt` 1467 · `onScr` 1477 · `drawVolcCones` 1482 · `drawEruption` 1516 · `drawLava` 1547 · `drawFire` 1571 · `drawFlood` 1600 · `drawQuake` 1629 · `shakeOn` 1650 · `quakeShake` 1651 · `drawMeteorIn` 1660 · `drawMeteorAfter` 1668 · `DRY_PAT` 1680 · `drawDrought` 1681 · `drawDisasters` 1698 · `drawAurora` 1723 · `PHONE_BAR` 1741 · `placeBadges` 1742 · `updateSeason` 1752 · `showForecast` 1768 · `portFrozenHere` 1798 · `dirWord` 1799 · `k` 1799 · `toggleClimateMap` 1800 · `climSaveObj` 1803 · `climLoadObj` 1807 · `sowSeason` 1824 · `carHalt` 1829 · `climRemote` 1836

## 31. `js/30-tutorial.js`

The tutorial.

**Sections**

- line 6: the tutorial: a guided tour, step by step

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/30-tutorial.js`: `TUT` 13 · `tutPic` 14 · `tutHome` 15 · `tutLook` 16 · `TUT_STEPS` 17 · `tutStart` 101 · `tutEnd` 107 · `tutShow` 111 · `tutAct` 129 · `tutFrame` 141

## 32. `js/31-notices-hud.js`

Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud).

**Sections**

- line 5: notifications and questions

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/31-notices-hud.js`: `NOTE_LIFE` 13 · `NOTE_FADE` 13 · `NOTE_KIND` 19 · `NOTE_LOOK` 20 · `noteSeen` 21 · `noteGone` 22 · `noteFade` 28 · `noteLast` 30 · `noteClock` 31 · `notify` 46 · `modalOpen` 99 · `showModal` 100 · `closeModal` 112 · `setPct` 119 · `setTroopPct` 124 · `toastTimer` 129 · `toast` 130 · `fmtCap` 137 · `RUNS_OUT` 142 · `uniWarn` 143 · `uniWarnAt` 143 · `warnMark` 144 · `updateHud` 150 · `updateHover` 270 · `WEAPON_RING` 347 · `drawHBomb` 351 · `drawMissiles` 419 · `drawBuildPreview` 559

## 33. `js/32-multiplayer.js`

Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS.

**Sections**

- line 5: multiplayer: two players, one world. The host's game runs the world; the friend's game shows it
- line 21: game codes: six letters and digits that say everything a friend's game needs
- line 45: the wire: PeerJS (or, for testing, two tabs of one browser)
- line 277: the waiting room
- line 296: starting a multiplayer game (from New map): host one, or join one with a code
- line 348: the host: snapshots out, orders in
- line 428: Rivals: two whole players
- line 792: the friend: lay the host's world over this one
- line 892: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/32-multiplayer.js`: `MP` 11 · `mpGuest` 14 · `mpRival` 15 · `SNAP_EVERY` 16 · `mpLink` 18 · `mpTestQ` 20 · `MP_ABC` 24 · `MP_MODES` 25 · `mpCodeSeed` 26 · `mpMakeCode` 31 · `mpReadCode` 39 · `mpLoadPeer` 47 · `LINK` 58 · `MP_NET` 59 · `mpPeerId` 60 · `mpOpen` 61 · `mpBusy` 63 · `mpSend` 68 · `mpOnData` 73 · `mpPeerOpts` 83 · `MP_NETERR` 89 · `mpUp` 91 · `mpWire` 96 · `mpDrop` 107 · `mpPeer` 117 · `mpDial` 159 · `mpWatch` 170 · `mpConnect` 197 · `mpAwake` 230 · `mpBanner` 237 · `mpLost` 245 · `mpStart` 254 · `mpCodeShown` 271 · `mpJoinScreen` 272 · `mpStatusText` 278 · `mpStatus` 279 · `mpWaitingRoom` 280 · `mpSetup` 297 · `mpHostSetup` 306 · `mpJoinSetup` 324 · `mpJoin` 335 · `mpHost` 342 · `mpSnapshot` 349 · `mpLiveSave` 363 · `MP_DROP` 364 · `mpClean` 365 · `mpLive` 366 · `MP_FULL_GAP` 384 · `MP_AHEAD` 384 · `mpMapKey` 386 · `mpB` 394 · `mpSlim` 395 · `mpSentFull` 409 · `MP_LOAD_SHARE` 416 · `MP_GAP_MAX` 416 · `mpFullGap` 417 · `mpHostTick` 418 · `RIV` 436 · `rivals` 437 · `runsOf` 438 · `eachRun` 439 · `aiRelease` 440 · `setTileTo` 448 · `mirrorBuildings` 460 · `rivDestroyed` 478 · `loseUnits` 486 · `myUnits` 490 · `realmSummary` 491 · `rivWorldMsg` 499 · `rivRealmMsg` 514 · `rivApplyRealm` 523 · `rivApplyWorld` 559 · `rivTick` 591 · `rivStart` 600 · `rivSyncWars` 628 · `rivOnWar` 637 · `RIV_HELD` 646 · `rivGiveBack` 647 · `rivOffer` 654 · `rivOnOffer` 668 · `rivOnAnswer` 688 · `mpOnMsg` 707 · `mpPickNation` 784 · `mpApply` 793 · `MP_KEEP_CLIM` 810 · `mpApplySlim` 812 · `mpApplyRest` 822 · `mpLight` 837 · `toGuestView` 864 · `MP_ORDERS` 894 · `MP_HOST_ONLY` 897 · `mpRef` 898 · `mpDeref` 910 · `MP_FN` 920 · `mpWrap` 921 · `mpRunCmd` 944

## 34. `js/33-tech-tree.js`

The in-game tech tree: choosing research (owner, 2026-12-03, v88).

**Sections**

- line 5: the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/33-tech-tree.js`: `TECH_BRANCH` 14 · `TT_BRANCHES` 26 · `TT_ERAS` 27 · `TECH_ICON` 30 · `techIcon` 36 · `TT` 44 · `TT_COLW` 45 · `TT_ROWH` 45 · `ttLayout` 47 · `ttState` 75 · `openTechTree` 82 · `closeTechTree` 112 · `ttRing` 114 · `ttNow` 115 · `SUGGEST_UNTIL` 126 · `ttSuggest` 127 · `ttDraw` 135 · `ttCard` 164 · `ttTick` 189 · `askResearch` 197

## 35. `js/34-raiders-events.js`

Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer.

**Sections**

- line 11: raider camps
- line 160: the early events (they join the climate's events: evStep picks one every 8 to 12 minutes)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/34-raiders-events.js`: `realmEra` 9 · `RAID` 16 · `raidMen` 27 · `raidOn` 28 · `raidSeq` 29 · `raidStep` 30 · `raidSpawn` 53 · `raidLook` 70 · `raidStrike` 71 · `raidCard` 99 · `raidBribe` 107 · `raidGarrison` 108 · `attackRaiders` 113 · `bribeRaiders` 132 · `raidTap` 139 · `drawRaiders` 145 · `earlyEvents` 162 · `weddingNation` 169 · `EARLY_EV` 173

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
- line 156: the ready-made world
- line 264: starting a lab (from start(), instead of the tutorial and the welcome)
- line 283: the lab bar
- line 321: bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/39-labs.js`: `LAB_LIST` 18 · `LAB_ID_` 148 · `LAB` 149 · `labSpeed` 150 · `labBuildOK` 151 · `labCmdOK` 152 · `labUiOK` 153 · `labNo` 154 · `labTech` 157 · `labGrow` 163 · `labSettle` 171 · `labPlace` 173 · `labTroops` 189 · `labCars` 190 · `labNear` 191 · `labNearWar` 193 · `labMeet` 201 · `labMoods` 202 · `g_op` 203 · `labForts` 205 · `labSecond` 213 · `labTriumph` 241 · `labDisaster` 249 · `labEvent` 255 · `labNextAge` 256 · `labStart` 265 · `labBar` 284 · `labMarks` 309 · `LABLOG` 322 · `labLog` 323 · `labClock` 324 · `labReport` 332 · `labBugDialog` 340 · `labBugSend` 347

## 41. `js/40-water.js`

Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them.

**Sections**

- line 67: the launch pads' own stores
- line 172: space stations drink too (they recycle most of it once you know Closed-loop Water Recycling)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/40-water.js`: `WT` 15 · `WET_ARIES` 19 · `worldWet` 20 · `drinks` 22 · `recyclersCover` 24 · `wDrv` 30 · `wDrvKey` 30 · `waterUse` 31 · `waterStep` 39 · `iceStep` 53 · `padStore` 68 · `padTopUp` 70 · `padFuelJob` 76 · `rocketWaterJob` 95 · `wSpots` 112 · `waterSpot` 113 · `waterArrive` 130 · `waterDropJob` 161 · `padStoreLine` 166 · `stationWater` 173 · `stationWaterWant` 184 · `waterCardLines` 186

## 42. `js/41-dispatch.js`

Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/41-dispatch.js`: `PORTER_MODE` 21 · `porterOld` 23 · `DISPATCH` 24 · `dispAt` 25 · `heatAdd` 28 · `heatOf` 34 · `cellKey` 36 · `freeGrid` 39 · `freeTaken` 48 · `nearestFree` 50 · `carPrelude` 81 · `dispatch` 88 · `carRareJob` 253 · `dispatchAll` 285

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

`js/43-updates.js`: `UPDATES` 17 · `GAME_VERSION` 153 · `SEEN_KEY` 154 · `updateIdx` 156 · `isTweak` 162 · `showUpdateLog` 175 · `updateNotice` 182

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

- line 74: the step: every 2 s, each territory on each world, then the realm, then a few nations
- line 237: petitions: a town asks for something (not too often)
- line 264: the realm as a whole: triumph's glow, the jubilee, a great inventor, peace and prosperity, space
- line 347: triumphs: a big or dangerous war won
- line 378: statues: the people raise one (never built by hand); C null = your capital on the home world
- line 404: the nations: golden ages and war weariness, a few nations a look (kept cheap: owner)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/45-realm.js`: `RLM` 17 · `pickOne` 36 · `realmG` 38 · `realmOf` 45 · `realmGoldK` 47 · `realmWorkK` 48 · `realmGrowK` 49 · `realmAtkK` 50 · `realmFearK` 51 · `realmGoldIn` 55 · `rNote` 61 · `realmStyle` 67 · `bigTown` 71 · `townName` 72 · `rmT` 75 · `realmStep` 76 · `realmTerritory` 101 · `realmGolden` 179 · `realmGreatGolden` 194 · `realmFestival` 200 · `realmRefugees` 210 · `realmShot` 221 · `realmHit` 228 · `farmsOf` 238 · `realmPetition` 239 · `realmPetCheck` 253 · `realmRealm` 265 · `realmFreed` 342 · `realmWarEnd` 349 · `STATUE_TYPES` 379 · `realmStatue` 380 · `rmNi` 405 · `realmNations` 406 · `natGrowK` 422

## 47. `js/46-music.js`

Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments.

**Sections**

- line 63: timbres: one cycle of each instrument's sound, shaped by the resonances of a voice, a reed, a horn
- line 93: the instruments, played into one recording
- line 201: composing: a piece is a list of notes, written before it is played
- line 221: the building blocks of a new piece: a key, chords, a motif grown into a melody, accompaniment, a beat
- line 486: recording a piece (in the quiet before it plays)
- line 506: the conductor: what to play, and when

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/46-music.js`: `MUS` 17 · `MUS_CFG` 18 · `MUS_SONGS` 35 · `MUS_ERA` 56 · `musRnd` 59 · `musPick` 60 · `musHz` 61 · `MUS_VOW` 64 · `MUS_TIMBRE` 65 · `MUS_WAVES` 76 · `musCoef` 78 · `musBand` 94 · `MUS_THEME` 202 · `musTriad` 207 · `MUS_MAJ` 209 · `musCompose` 211 · `MUS_SCALES` 222 · `MUS_MINORISH` 223 · `MUS_NEXT` 225 · `musDeg` 230 · `musChord` 232 · `musProg` 238 · `musVoice` 249 · `musMotif` 258 · `musMelody` 268 · `musPattern` 294 · `musKeyOf` 303 · `musClamp` 304 · `musPeace` 307 · `musBeat` 361 · `musWar` 370 · `musSpace` 428 · `musThemePiece` 447 · `musRender` 487 · `musMood` 509 · `musCalm` 529 · `musFighting` 530 · `musFlags` 531 · `musLate` 533 · `MUS_CUE_RANK` 541 · `musCue` 542 · `musSongFor` 551 · `musProfileFor` 571 · `musGenMood` 575 · `musUnlock` 578 · `musStart` 593 · `musFadeOut` 618 · `musGap` 627 · `musWrite` 629 · `stepMusic` 635 · `musPlayNow` 673 · `musMute` 686

## 48. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
