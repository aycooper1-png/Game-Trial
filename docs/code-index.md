# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `fflate.min.js` | 2 |  |
| 2 | `js/01-config.js` | 622 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 3 | `js/02-helpers-sprites.js` | 1814 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 4 | `js/03-world-mapgen.js` | 514 | World state (the game object, tile arrays); map generation; wheat fields. |
| 5 | `js/04-territory.js` | 376 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 6 | `js/05-nations.js` | 1091 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 7 | `js/06-diplomacy.js` | 800 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 8 | `js/07-trade.js` | 948 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 9 | `js/08-roads-paths.js` | 1271 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 10 | `js/09-settlements-buildings.js` | 495 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 11 | `js/10-logistics-imports.js` | 909 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 12 | `js/11-research.js` | 327 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 13 | `js/12-bridges.js` | 410 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 14 | `js/13-expand-military-walls.js` | 1342 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 15 | `js/14-fleet-porters.js` | 1506 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 16 | `js/15-raze.js` | 295 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 17 | `js/16-tick-save.js` | 727 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 18 | `js/17-render.js` | 916 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 19 | `js/18-solar-system.js` | 1674 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 20 | `js/19-megaprojects-missiles.js` | 560 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 21 | `js/20-worlds.js` | 536 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 22 | `js/21-space.js` | 1882 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 23 | `js/22-input-camera.js` | 664 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 24 | `js/23-hud-menus-cards.js` | 531 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 25 | `js/24-computing-cais.js` | 659 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 26 | `js/25-sound.js` | 205 | Sound (the owner's recordings). |
| 27 | `js/26-galaxy.js` | 818 | The galaxy (GAL). |
| 28 | `js/27-cutscenes.js` | 1950 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 29 | `js/28-aliens.js` | 965 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 30 | `js/29-climate.js` | 1935 | Climate, seasons, weather, disasters and events. |
| 31 | `js/30-tutorial.js` | 159 | The tutorial. |
| 32 | `js/31-notices-hud.js` | 719 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 33 | `js/32-multiplayer.js` | 982 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 34 | `js/33-tech-tree.js` | 207 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 35 | `js/34-raiders-events.js` | 204 | Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. |
| 36 | `js/35-age-styles.js` | 149 | Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match. |
| 37 | `js/36-protectorates-diplomacy.js` | 696 | More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates. |
| 38 | `js/37-surrender.js` | 654 | Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory. |
| 39 | `js/38-explore.js` | 268 | Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds. |
| 40 | `js/39-labs.js` | 370 | The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one). |
| 41 | `js/40-water.js` | 314 | Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them. |
| 42 | `js/41-dispatch.js` | 386 | Porters (v104): a dispatcher hands out each territory's jobs to its nearest free hauler; idle haulers spread out to where work comes up. |
| 43 | `js/42-storage-sales.js` | 200 | Full stores stop the work; "sell excess": goods your stores can't hold go to the nations for gold (on other worlds, by rocket when it's worth it); the resource card. |
| 44 | `js/43-updates.js` | 209 | The update log (every version since 1, one sentence each, newest first) and the one-time notice of a new update. |
| 45 | `js/44-relay.js` | 157 |  |
| 46 | `js/45-realm.js` | 424 | Your people: a hidden mood in each territory, and the realm's events (golden ages, triumphs, festivals, statues, strikes and the like). |
| 47 | `js/46-music.js` | 815 | Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments. |
| 48 | `js/47-objectives.js` | 76 | The first goals: the controls open one by one as the player reaches them (2026-12-17) |
| 49 | `js/48-yossi.js` | 143 |  |
| 50 | `js/49-contracts.js` | 215 |  |
| 51 | `js/50-lobby.js` | 138 |  |
| 52 | `js/51-rooms.js` | 527 |  |
| 53 | `js/52-sync.js` | 133 |  |
| 54 | `js/53-setup.js` | 128 |  |
| 55 | `game.js` | 202 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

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
- line 537: storage buildings (v104, owner 2026-12-09: "storage buildings for each resource which expands the storage

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/01-config.js`: `CFG` 38 · `STORE_LVL` 543 · `STORE_BLD` 544 · `STORE_WORD` 557 · `BLD_SHORT` 568 · `SELL` 621

## 3. `js/02-helpers-sprites.js`

Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.

**Sections**

- line 6: small helpers
- line 84: sprites (same item models as the concept art)
- line 86: little front-on buildings, reused to draw settlements at each level
- line 1461: airless worlds: haulers in space gear
- line 1644: v104: storage buildings (one drawing each; the larger levels wear a badge of 2 or 3 gold bars)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `pix` 706 · `K` 717 · `lvlBadge` 1656 · `STB` 1659 · `stFig` 1663 · `STATUE_SHAPES` 1666 · `SVG` 1727 · `SPR` 1727 · `DEP_SPRITE` 1742 · `DEP_RES` 1743 · `DEP_KINDS` 1744 · `DEP_COLOR` 1745 · `BLD_CODE` 1746 · `BLD_COLOR` 1749 · `bldVer` 1754 · `bldMaps` 1755 · `buildingAt` 1756 · `siteKey` 1767 · `siteArr` 1767 · `siteBlds` 1768 · `typeVer` 1776 · `byTypeArr` 1776 · `byTypeIdx` 1777 · `NO_BLDS` 1777 · `byType` 1778 · `byTypes` 1792 · `ladderSteps` 1800 · `RES_ICON` 1812 · `RESOURCES` 1813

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
- line 690: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 692: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 950: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `DUMB_FORMS` 78 · `isDumb` 79 · `talks` 80 · `dumbMind` 81 · `spawnDumb` 86 · `scanNationTiles` 137 · `recomputeNations` 145 · `nationAt` 156 · `KRW` 159 · `freeLand` 160 · `buildFronts` 162 · `aiClaim` 174 · `aiTake` 189 · `aiSpot` 230 · `MODES` 248 · `SKILLS` 256 · `TEMPER` 257 · `AI_PAIRS` 258 · `AI_DEFAULTS` 259 · `validPair` 268 · `aiQuery` 269 · `MODE` 271 · `aiControls` 272 · `aiRead` 277 · `aiOptions` 278 · `aiSelection` 281 · `modeName` 282 · `engage` 284 · `murderStart` 285 · `setGameMode` 286 · `modePicker` 299 · `provoke` 306 · `warByYou` 314 · `provokeWar` 315 · `aiPeaceScore` 324 · `aiPeace` 328 · `aiAlly` 336 · `lessonK` 360 · `momentum` 363 · `followCapture` 366 · `LESSONS` 380 · `aiThreat` 390 · `aiDefSpot` 407 · `aiLandScore` 420 · `aiCompBoost` 427 · `aiResearch` 428 · `aiUnitCap` 443 · `aiTrain` 444 · `yourStrength` 453 · `PRESS_KEEP` 454 · `aiThink` 455 · `touchesYou` 595 · `defenders` 604 · `takeDefenders` 607 · `stepRaid` 612 · `aiFire` 665 · `aiBorders` 695 · `aiGap` 695 · `pairKey` 696 · `scanAiBorders` 698 · `aiReach` 728 · `gapOf` 729 · `canReach` 730 · `borders` 731 · `news` 733 · `cares` 738 · `aiSeize` 740 · `aiBattles` 750 · `opParts` 792 · `opTarget` 818 · `driftOpinions` 823 · `aiRelations` 832 · `dumbPair` 897 · `OVERSEAS_MIN` 924 · `aiOverseas` 926 · `offerTo` 951 · `resWord` 958 · `aiOffers` 959 · `stepNationsWorld` 1078

## 7. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 97: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 229: surrender
- line 283: asking every nation at once
- line 365: what a nation needs (it asks only for these, and seldom)
- line 377: the diplomacy panel: click a nation
- line 401: 1.55 (owner): the panel's tabs, how likely a yes is, why they feel as they do, ending a treaty
- line 640: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 52 · `allied` 53 · `ALLIANCE_NAMES` 54 · `makeAlliance` 55 · `joinAlliance` 62 · `styleAdd` 69 · `leaveAlliance` 70 · `callAllies` 80 · `TREATY` 100 · `treaty` 108 · `treatiesWith` 109 · `addTreaty` 110 · `fmtLeft` 114 · `warBegins` 116 · `breakTreaty` 123 · `fearOf` 133 · `warLosing` 135 · `nationWorth` 142 · `sweet` 149 · `aiTreaty` 151 · `signTreaty` 193 · `stepTreaties` 204 · `pactBoost` 222 · `nearYourLand` 224 · `termsValue` 231 · `aiSurrender` 239 · `doSurrender` 252 · `surrenderDialog` 282 · `knownNations` 284 · `askAll` 286 · `askAllNow` 294 · `dipResult` 316 · `openDiplomacyAll` 320 · `renderDiplomacyAll` 327 · `aiNeeds` 366 · `dipOf` 378 · `dipDraft` 378 · `opWord` 379 · `dumbCard` 381 · `openDiplomacy` 388 · `dipTab` 402 · `dipOdds` 404 · `opReasons` 422 · `TREATY_ENDABLE` 430 · `askEndTreaty` 431 · `endTreaty` 436 · `peaceWindow` 444 · `PEACE_PAY` 458 · `peacePayK` 459 · `dipOddsPay` 460 · `treatiesWindow` 462 · `closeDiplomacy` 469 · `renderDiplomacy` 470 · `dipAction` 543 · `envoyTo` 631 · `goldFor` 644 · `withCounter` 645 · `showCounter` 684 · `replyLog` 718 · `COURIER` 719 · `courierAt` 721 · `courierText` 729 · `drawEnvoys` 735 · `stepEnvoys` 745 · `guardedAttack` 779 · `allianceRow` 786

## 8. `js/07-trade.js`

Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.

**Sections**

- line 5: trade: what things are worth to a nation
- line 29: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 231: spending gold: the market, rushing a building, hiring troops
- line 234: trade (round 30): one screen for the market and for trading with nations
- line 320: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 402: 1.55 (owner): trade never works against your diplomacy (idea 35)
- line 414: standing orders
- line 488: the trade screen
- line 682: the orders (multiplayer orders: plain data)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `nearestCoast` 160 · `stepShipments` 169 · `shipmentPos` 193 · `drawShipments` 201 · `goldOf` 232 · `MK_ORDER` 233 · `TRADE` 242 · `natHave` 254 · `natWant` 255 · `rarAt` 265 · `rarV` 265 · `rarity` 266 · `lowOf` 278 · `natLow` 279 · `mktAt` 282 · `mktV` 282 · `mktPrices` 283 · `mktPrice` 294 · `mktValue` 295 · `gouge` 297 · `natPrice` 304 · `natSide` 311 · `greedOf` 312 · `tradeC` 314 · `tradeNations` 318 · `aiConsider` 322 · `doTrade` 339 · `quoteFrom` 360 · `quoteDeal` 381 · `takeQuote` 387 · `tradeBlock` 405 · `standLabel` 418 · `addStanding` 423 · `cancelStanding` 428 · `stepStanding` 440 · `standDeal` 465 · `standingGo` 476 · `standingSkip` 483 · `setStandingOn` 484 · `setStandAuto` 485 · `setStandAsk` 486 · `TR` 489 · `trOpen` 490 · `showTrade` 491 · `showMarket` 499 · `fmtG` 500 · `trDeal` 502 · `trDrawSwap` 513 · `trDraw` 588 · `bestPartner` 667 · `stepTradeUI` 680 · `tradePropose` 684 · `tradeAskAll` 714 · `rushCost` 737 · `rushSite` 744 · `MERC` 753 · `mercCost` 754 · `hireTroops` 755 · `cardOf` 766 · `CARD_HELD` 766 · `refreshCard` 767 · `showStationCard` 776 · `vesselBtn` 797 · `showBuildingCard` 804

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
- line 303: buildings
- line 313: a resource building only goes where it has something to harvest
- line 398: where the goods are: each settlement holds a share of its domain's stock

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-settlements-buildings.js`: `servStamp` 6 · `servD` 6 · `servN` 7 · `landVer` 11 · `landKey` 11 · `sideOf` 12 · `terrSpeed` 14 · `offTime` 16 · `landCapAt` 25 · `isServed` 26 · `reachOffs` 28 · `reachOf` 29 · `eachInReach` 38 · `sqOffs` 47 · `squareOf` 48 · `sqOf` 57 · `fieldOffs` 58 · `harvOffs` 59 · `eachInOffs` 60 · `recomputeLand` 69 · `AGE_GROW` 115 · `ageGrowth` 116 · `settlementCap` 122 · `levelOfCap` 128 · `settlementLevel` 134 · `hpOf` 136 · `isRuin` 138 · `settlementGain` 140 · `HARVESTS` 152 · `yardSizes` 156 · `yardCapacity` 167 · `harvStamp` 168 · `harvD` 168 · `harvN` 169 · `stampWorld` 171 · `marksHere` 172 · `isHarvested` 173 · `harvestable` 175 · `recomputeHarvest` 179 · `harvestGain` 234 · `depFlats` 247 · `depositTiles` 248 · `recomputeBuildings` 260 · `isCoastal` 305 · `COLLECT_KINDS` 317 · `KIND_WORD` 318 · `claimedTile` 319 · `harvestWhy` 330 · `idleCollector` 385 · `drawIdleMarks` 386 · `INV` 404 · `invTimer` 405 · `settlementsOf` 406 · `nearInv` 409 · `invPull` 410 · `stepInventories` 434 · `invOf` 457 · `lootSettlement` 459 · `lootNation` 469 · `sourceSettlement` 485

## 11. `js/10-logistics-imports.js`

Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 146: troops between your territories across the water
- line 422: (1.61) food and water for a territory running out
- line 500: shipping materials between worlds
- line 512: importing from your other territories on this world
- line 521: round 28: which way goods go between your territories
- line 664: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)
- line 808: (2026-12-17, owner: "any ship can sail from any port to any port"; then "keep routes, but boats can leave
- line 873: (2026-12-17, owner: "I want nuclear power plants to be able to function away from water if they can be given

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-logistics-imports.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 127 · `rescueQuay` 128 · `troopW` 150 · `amphibious` 151 · `troopLeg` 152 · `troopsAtQuay` 170 · `impArrive` 187 · `deliver` 203 · `outputShare` 216 · `LOAD_DRAG` 221 · `linkLoad` 222 · `carFull` 230 · `SCHED` 233 · `inboundTo` 235 · `loadAt` 239 · `topUp` 291 · `incomingTo` 307 · `graphCache` 322 · `graphStamp` 322 · `linkGraph` 323 · `routesTo` 337 · `giversTo` 353 · `siteNeeds` 361 · `dispatchSupplies` 368 · `SHARE` 430 · `shareNeeds` 431 · `finishSite` 466 · `cancelSite` 480 · `nearestCountryTo` 484 · `shipInId` 505 · `buildAuto` 505 · `worldGap` 506 · `rocketPorts` 507 · `hasAI` 511 · `importWay` 516 · `WAY` 529 · `fuelSec` 530 · `linkRuns` 537 · `wayMemo` 541 · `haulSecs` 543 · `legScore` 554 · `rideScore` 564 · `bestWay` 576 · `importPlan` 608 · `askImport` 619 · `importAndBuild` 630 · `sendImports` 643 · `sendBy` 651 · `buyImportPlan` 668 · `askBuyImport` 674 · `importAndBuy` 685 · `buyArrived` 696 · `shipInPlan` 711 · `askShipIn` 731 · `tryBuildShipped` 751 · `tryBuild` 770 · `DIRECT` 816 · `directFor` 818 · `isWaiting` 824 · `boatFree` 825 · `directSail` 827 · `stepDirect` 853 · `RWATER` 877 · `needsCool` 878 · `coolArrive` 879 · `stepReactorWater` 885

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
- line 176: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `worldHasSea` 80 · `canBuild` 85 · `planFor` 110 · `totalCost` 114 · `missingFor` 120 · `shortfall` 125 · `linkedStock` 131 · `empireCap` 136 · `placeBuilding` 137 · `afterBuilt` 154 · `BRIDGE` 183 · `brMaps` 184 · `bridgeOf` 185 · `tileAtXY` 191 · `stepBridges` 192 · `shipKind` 209 · `canCross` 211 · `bridgeGate` 225 · `bridgeNear` 230 · `bridgeKey` 240 · `bridgeByKey` 241 · `bridgeUpCost` 242 · `bridgeRoaded` 243 · `bridgeRoadPlan` 245 · `brEndTile` 261 · `deckRoaded` 262 · `bridgeEndDone` 264 · `bridgeEndPlan` 271 · `bridgeEndName` 296 · `bridgeSel` 300 · `showBridgeCard` 301 · `bridgeConnect` 324 · `bridgeUpgrade` 349 · `bridgeClose` 359 · `bridgeGone` 369 · `roadToBridge` 394

## 14. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 285: military: bases train people into units; units march to fortresses; attacks are launched from
- line 346: moving troops between your territories
- line 437: guns: range
- line 467: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 509: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 900: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 973: mending
- line 1076: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1161: drawing: cracks, breaches, steel, guns
- line 1256: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 28 · `borderTileOf` 76 · `launchExpedition` 91 · `takeWheel` 157 · `nextVehicle` 163 · `canDriveOn` 171 · `stepExpedition` 174 · `driveStep` 184 · `settleSite` 220 · `settleExpedition` 233 · `arrive` 249 · `tileDist` 283 · `garrisons` 289 · `unitsIn` 290 · `totalUnits` 291 · `armyRoute` 300 · `garrisonsOf` 350 · `transferTroops` 351 · `arriveTroops` 377 · `stepTroopFlights` 393 · `drawTroopFlights` 409 · `showTransfer` 419 · `GUN_RANGE` 440 · `gunRange` 441 · `gunTechs` 442 · `gunMult` 443 · `techOfTile` 444 · `turretRange` 445 · `shellRange` 446 · `rangeEdge` 448 · `unitStats` 449 · `techFactor` 461 · `garrisonCap` 466 · `FALLBACK` 470 · `canFallBack` 471 · `fallBack` 472 · `setFallBack` 483 · `endAttack` 490 · `weaponOf` 510 · `weaponsOf` 511 · `silosOf` 512 · `setAiming` 513 · `pickWeapon` 520 · `tryIntercept` 527 · `pocketProtected` 555 · `POCKET` 556 · `pocketT` 559 · `pocketQ` 559 · `pocketNote` 560 · `pocketPairs` 567 · `pocketPeace` 568 · `pocketStep` 569 · `yourMortars` 685 · `gunStep` 711 · `launchShot` 732 · `fireMissile` 736 · `removeBuilding` 753 · `everyone` 788 · `loseSettlement` 792 · `explode` 797 · `BLAST` 863 · `blastFlush` 864 · `floatText` 873 · `nukeFallout` 876 · `wkey` 905 · `WALL_TECH` 906 · `wallTech` 907 · `wallDefTech` 908 · `WALLUP` 909 · `wallMax` 914 · `fortWalls` 915 · `fortHas` 916 · `fortMax` 917 · `stateOf` 918 · `wallState` 919 · `fortState` 920 · `STATE_WORD` 921 · `wallGroupOf` 923 · `damageWall` 928 · `damageFort` 940 · `wallAtTile` 948 · `siegeWalls` 954 · `wallsAfterWar` 966 · `repKey` 974 · `repairTargets` 975 · `isRuinedWater` 981 · `repNeed` 982 · `repStock` 983 · `carryEach` 984 · `atWarNow` 985 · `threatNear` 986 · `repTimer` 987 · `stepRepairs` 988 · `crewArrives` 1030 · `repairHaulJob` 1048 · `mendArrive` 1064 · `upgradeCost` 1077 · `buyWallUpgrade` 1088 · `fortGuns` 1099 · `wallAA` 1115 · `segCross` 1138 · `ironWallCross` 1144 · `ironWallStep` 1152 · `drawWallLine` 1162 · `drawWallFx` 1202 · `showWallCard` 1257 · `wallNear` 1283 · `fortPick` 1297 · `wallHint` 1314 · `cancelWall` 1324 · `colonyHint` 1326 · `fortNear` 1336

## 15. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 775: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 918: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 68 · `carRideRoute` 78 · `carGo` 107 · `carLoad` 124 · `openYards` 128 · `localPriority` 145 · `localPickup` 146 · `carNextJob` 168 · `siteHaul` 293 · `helpersFor` 300 · `takeUpTo` 301 · `siteCheck` 307 · `siteArrived` 312 · `carArrive` 314 · `trainTier` 498 · `carRefit` 511 · `atHub` 523 · `tileOf` 559 · `stationNearSettlement` 560 · `viaLink` 565 · `loadSpeed` 621 · `LANE` 624 · `roadCap` 625 · `jam` 626 · `stepTraffic` 627 · `CAR_THINK_MS` 642 · `porterCursor` 645 · `stepCars` 646 · `dropCarJob` 719 · `startDelivery` 734 · `carNeed` 741 · `buyVehicle` 746 · `carWord` 781 · `PORTER_WAY` 782 · `porterHop` 784 · `porterChoose` 800 · `porterPick` 820 · `PORTER_BY` 845 · `askPorter` 847 · `requestPorter` 862 · `porterGo` 872 · `porterArrive` 895 · `HUB_LINK` 922 · `VESSEL_WORD` 923 · `railNet` 925 · `vesselPlan` 931 · `requestVessel` 947 · `porterLands` 958 · `fleetSummary` 966 · `costText` 977 · `multCost` 978 · `orderUpgrade` 979 · `moveAlong` 986 · `sendArmy` 1002 · `stepArmy` 1008 · `armyArrives` 1014 · `transferTimer` 1025 · `militaryTick` 1026 · `garRouteMemo` 1069 · `garRouteSig` 1070 · `graphSig` 1073 · `garrisonRoute` 1086 · `nationStats` 1097 · `frontWith` 1102 · `attackId` 1116 · `strikeReach` 1118 · `strikePlan` 1126 · `waterBetween` 1155 · `seaCrossing` 1163 · `launchAttack` 1186 · `ATTACK_MOVE` 1236 · `stepAttack` 1239 · `defendTimer` 1325 · `autoDefend` 1326 · `WALL_OUT` 1406 · `beyondWall` 1407 · `wallGroups` 1457 · `wallTimer` 1465 · `wallGarrisons` 1466 · `nearestFrontierOwned` 1500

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
- line 379: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 422: saving
- line 689: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `JUMP` 15 · `jumpAcc` 16 · `jumpN` 17 · `viewW` 17 · `planetBusy` 19 · `watchedPlanet` 21 · `stepPlanets` 22 · `simRandom` 39 · `tickAll` 45 · `tickSimulation` 50 · `totalPop` 65 · `tick` 66 · `DEBUG_RES` 380 · `toggleDebug` 381 · `debugOn` 388 · `debugOff` 404 · `noSave` 423 · `saveWarned` 424 · `slowFrames` 425 · `SAVE_T` 426 · `saveGame` 427 · `inHand` 451 · `worldSave` 452 · `greenRuns` 525 · `loadGame` 534 · `newGame` 681 · `WIN_LINES` 693 · `aggression` 703 · `winProgress` 707 · `checkVictory` 713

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

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `terrVer` 10 · `picsOff` 11 · `SHALLOW` 12 · `DEEP_SEA` 12 · `GR_LO` 13 · `GR_HI` 13 · `DS_A` 14 · `DS_B` 14 · `MT_LO` 15 · `MT_HI` 15 · `FOREST_A` 16 · `FOREST_B` 16 · `tileColor` 17 · `paintTerrain` 63 · `px1` 74 · `repaintTile` 75 · `revealOil` 83 · `canvas` 90 · `ctx` 91 · `patchBeginPath` 95 · `setDashOff` 97 · `clipSeg` 99 · `cumCache` 109 · `tileCum` 110 · `cw` 118 · `ch` 118 · `cam` 121 · `setCamRot` 122 · `savedView` 123 · `resize` 125 · `toScreen` 131 · `toWorld` 135 · `drawWorldImage` 140 · `tileCenter` 151 · `fitZoom` 152 · `VIEW` 155 · `setView` 156 · `inView` 162 · `boxCache` 163 · `tilesBox` 164 · `ptsBox` 172 · `lineSeen` 180 · `skyFar` 181 · `pill` 182 · `STAR_TILE` 202 · `starCanvas` 203 · `starPattern` 204 · `makeStars` 205 · `drawSpace` 237 · `drawSpace` 272 · `MOON` 297 · `moonCanvas` 302 · `moonBiome` 304 · `MOON_BIOME_NAME` 305 · `paintMoon` 310 · `SUN` 416 · `sunCanvas` 420 · `paintSun` 422 · `sunPos` 451 · `overSun` 455 · `VULCAN` 461 · `vulcanCanvas` 468 · `vulcanGlow` 469 · `vulcanBiome` 470 · `VB` 471 · `VULCAN_BIOME_NAME` 472 · `paintVulcan` 474 · `vulcanPos` 589 · `overVulcan` 594 · `vulcanBiomeAt` 598 · `drawVulcan` 608 · `WORLD_LOCK_ZOOM` 657 · `worldLockable` 658 · `overWorld` 659 · `drawSun` 663 · `moonBiomeAt` 691 · `moonPos` 700 · `drawMoon` 705 · `drawDiskLabel` 750 · `overMoon` 757 · `DRILL_ANIM` 764 · `CHIP` 768 · `drillEffort` 769 · `drillStroke` 774 · `drillJolt` 781 · `drawDrill` 782 · `WORKER` 817 · `drawWorkers` 818 · `crewPos` 843 · `drawCrew` 850 · `drawPuffs` 869 · `GEAR_STEPS` 890 · `gearFrames` 890 · `gearFrame` 891 · `drawSites` 901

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
- line 1033: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `SEEN_FROM` 748 · `drawVehicles` 749 · `trainWarn` 798 · `trainWarnTap` 805 · `TRAIN_LOOK` 822 · `drawTrain` 827 · `RES_COLOR` 873 · `drawYards` 875 · `shadowCache` 897 · `tintCache` 897 · `spriteShadow` 898 · `spriteTint` 907 · `drawPlane` 913 · `drawBridge` 935 · `badge` 960 · `drawTroops` 965 · `skyHide` 1035 · `skyShift` 1036 · `skyWorldPos` 1043 · `drawHomeInSky` 1049 · `drawForeignSky` 1057 · `foreignSkyClick` 1077 · `linkLayer` 1096 · `cachedLayer` 1097 · `mapIcons` 1109 · `iconSeen` 1109 · `mapIcon` 1110 · `render` 1123 · `render0` 1127 · `GROUND` 1342 · `ROCKS` 1344 · `drawDepositsDetail` 1345 · `sprawlOf` 1385 · `OWN_HEX` 1402 · `drawSettlementDetail` 1403 · `TOWN_LIFE` 1414 · `townLife` 1415 · `PIXEL` 1453 · `settleLayer` 1456 · `drawSettlementPixels` 1457 · `drawSettlementPixels0` 1463 · `reachRing` 1484 · `reachSquare` 1490 · `drawReachPreview` 1495 · `drawHarvestPreview` 1510 · `drawSettlementHover` 1522 · `drawReachHover` 1537 · `drawVehicle` 1548 · `troopBar` 1595 · `townRing` 1602 · `drawCountryLabels` 1614 · `nearestFrontier` 1666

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
- line 124: the orders (they work for the second player too)
- line 168: each pad's turn (from stepPads, on the pad's world)
- line 254: the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds
- line 365: rocket factories (round 30, part 3)
- line 456: freight between worlds (owner, 2026-11-30; as missions since 2026-12-02)
- line 519: hand flight: real thrust, mass, gravity and air
- line 691: space stations
- line 704: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 834: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 953: (1.67) rocket factories store reusable rockets (owner, 2026-12-15)
- line 967: (1.67) where a rocket comes down: any open launch pad or landing pad (owner, 2026-12-15)
- line 984: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1273: the more advanced AI nations go to space too
- line 1352: drawing space
- line 1579: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1676: reusable rockets: four marks, each faster, bigger and with longer range
- line 1698: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `allPadsN` 49 · `shIdle` 55 · `shSpare` 61 · `reuseFree` 63 · `reuseBuildOk` 70 · `fabOff` 72 · `setRocketFabs` 73 · `reuseComing` 75 · `mqRecall` 79 · `padNeed` 91 · `mqName` 104 · `k10` 112 · `MQ_ICON` 113 · `mqIcon` 114 · `mqDetail` 115 · `missionAdd` 125 · `missionMove` 136 · `missionDrop` 153 · `mqKey` 160 · `mqGone` 162 · `padSlots` 169 · `missionStep` 179 · `shStart` 234 · `mqMoveAt` 242 · `mqRelocate` 243 · `mqAt` 255 · `stepMissions` 256 · `mqSkipped` 267 · `megaWorlds` 269 · `mqSyncMega` 276 · `mqGenSupply` 289 · `MQF` 305 · `techShare` 306 · `rocketSurplus` 308 · `shareNeed` 310 · `mqGenFreight` 326 · `mqStatus` 348 · `FAB` 371 · `FAB_NAME` 372 · `fabsOf` 373 · `fabState` 374 · `fabKinds` 376 · `padFree` 378 · `padWants` 380 · `mkCost` 383 · `mkOk` 384 · `bestMkOk` 385 · `reuseNeed` 387 · `fabMk` 394 · `fabCost` 402 · `fabWhy` 404 · `setFabKind` 409 · `fabMakeOne` 410 · `fabCancel` 411 · `stepFabs` 412 · `SH_SITS` 458 · `padTaken` 460 · `reachFrom` 462 · `fabHaulJob` 464 · `rocketBack` 476 · `stepPads` 481 · `launchRocket` 520 · `flightColony` 546 · `rkPick` 560 · `rkDown` 569 · `toggleEngine` 575 · `takeRocket` 582 · `practiceGravity` 590 · `flightMu` 591 · `gravityAt` 592 · `airAt` 598 · `rocketMass` 599 · `orbitOf` 600 · `stepFlight` 609 · `crashRocket` 648 · `endFlight` 661 · `flightStatus` 662 · `predictPath` 672 · `stationCap` 692 · `stationByN` 693 · `isMoonWorld` 695 · `stW` 696 · `myStations` 697 · `circularStation` 699 · `STATION_ORDER` 705 · `orderStation` 706 · `orderPos` 716 · `stepStationOrders` 721 · `drawStationOrders` 734 · `drawStationHint` 738 · `makeStation` 750 · `stepOrbit` 765 · `incomingStation` 773 · `stationWants` 780 · `launchSupply` 791 · `stepSupplyRuns` 802 · `unloadStation` 812 · `expandStation` 819 · `supplyPos` 827 · `shuttlesOf` 839 · `buyShuttle` 840 · `stopPos` 851 · `worldBuildings` 857 · `worldCountry` 862 · `shortages` 864 · `worldTerritories` 868 · `fillScarce` 871 · `bestDelivery` 884 · `planShuttle` 907 · `shuttleLoadLeft` 952 · `STORE` 958 · `shToStore` 959 · `landSpots` 970 · `spotOpen` 972 · `openSpot` 979 · `shuttleAside` 986 · `shuttlePaid` 997 · `SETTLE` 1004 · `settleHold` 1005 · `settleLoad` 1007 · `settleWhy` 1021 · `settleShuttle` 1030 · `askSettleGoods` 1052 · `halfBox` 1064 · `askSettleCustom` 1065 · `stepShuttlesGround` 1071 · `stepShuttlesAir` 1162 · `startLeg` 1245 · `shuttlePos` 1253 · `drawShuttlesHere` 1263 · `aiSpaceTimer` 1274 · `aiSpace` 1275 · `growOutpost` 1323 · `stepSpace` 1340 · `stationPeople` 1350 · `drawAtmosphere` 1353 · `drawDome` 1362 · `drawColonyShips` 1366 · `drawExhaust` 1373 · `drawFlights` 1380 · `drawMovingRocket` 1430 · `drawOrbitHere` 1441 · `drawStations` 1451 · `stationSize` 1460 · `drawStation` 1462 · `drawPadRockets` 1517 · `NAV` 1586 · `navLeft` 1587 · `navCounting` 1588 · `navPos` 1591 · `navR` 1598 · `navName` 1599 · `navTrip` 1602 · `navList` 1611 · `navPick` 1622 · `navArrived` 1623 · `navHud` 1631 · `flightHud` 1649 · `SHUTTLE_MK` 1677 · `shMk` 1683 · `shCargo` 1684 · `shRange` 1686 · `canReachWorld` 1687 · `upgradeShuttle` 1688 · `PADINFO` 1699 · `MQD` 1699 · `padCard` 1700 · `mqBind` 1730 · `sheetModal` 1771 · `buildSheet` 1775 · `colonySheet` 1795 · `askColonyKind` 1807 · `fabCard` 1813 · `fillCard` 1841

## 23. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 355: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 458: the telescope (2026-12-01): what you can see beyond the solar system
- line 543: camera follow (lock onto a body)
- line 628: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `bldUnderTap` 137 · `commandClick` 159 · `playerAttack` 195 · `clearBattleLock` 202 · `battleHud` 206 · `enemyTap` 220 · `tapChoiceClose` 238 · `askAttack` 240 · `keys` 274 · `cancelAll` 318 · `goHome` 330 · `nextCountry` 337 · `askNewGame` 343 · `lastTouch` 356 · `fingers` 357 · `tch` 358 · `fingerMid` 359 · `liftFinger` 399 · `dropHeld` 411 · `lastTap` 419 · `touchTap` 420 · `enterBody` 431 · `clampCam` 439 · `SCOPES` 462 · `SCOPE_SEE` 463 · `scopeAt` 464 · `scopeLv` 464 · `scopeLevel` 465 · `keepInScope` 475 · `solarReach` 481 · `scopeFree` 484 · `worldOnly` 485 · `scopeHintT` 486 · `scopeHint` 487 · `zoomFloor` 490 · `mapStage` 499 · `orbitZoom` 500 · `systemZoom` 501 · `toggleMapView` 502 · `panKeys` 523 · `followBody` 548 · `followMoon` 561 · `followVulcan` 562 · `followSun` 563 · `lockWorld` 566 · `flyToCountry` 575 · `stepCamAnim` 585 · `stopFollow` 594 · `nudgeCam` 602 · `nudgeScreen` 610 · `applyFollow` 615 · `LOSTVIEW` 631 · `LV` 632 · `viewingWorld` 633 · `stepLostView` 641 · `returnToMap` 649 · `saneCamera` 660

## 24. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 109: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 212: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 432: one of your buildings: tap it (in Command mode) to see it and act on it
- line 494: 1.55 (owner, 2026-12-10): the ☰ menu (the game itself), Next domain and Home beside it, Strike

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 34 · `setMode` 110 · `setCmd` 115 · `setTool` 124 · `confirmGhost` 153 · `domainCount` 167 · `shortLine` 173 · `updateConfirm` 183 · `buildOpen` 213 · `cmdOpen` 213 · `toggleBuildMenu` 214 · `toggleCmdMenu` 221 · `researchHtml` 227 · `bmKind` 246 · `bmRemember` 247 · `BM_ICON` 248 · `tierPick` 262 · `tierGroups` 262 · `bmTypes` 263 · `addTierSwitch` 294 · `bmFilterRow` 318 · `renderBuildMenu` 331 · `updateCmdMenu` 391 · `roadTouch` 435 · `y` 435 · `isConnected` 436 · `roadStop` 438 · `connectPlan` 449 · `connectToRoad` 478 · `gmOpen` 495 · `toggleGameMenu` 496 · `updateGameMenu` 502 · `placeMapNav` 510 · `strikeChoice` 515

## 25. `js/24-computing-cais.js`

Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel.

**Sections**

- line 6: computing: the central computer of each domain, its upgrades and data centers
- line 58: batteries: crafted (not placed). Spare power charges them, shortfalls drain them
- line 73: chip factories: silicon and a little gold into chips
- line 154: C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you
- line 265: the commands
- line 619: its panel: open the computer

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/24-computing-cais.js`: `COMP` 11 · `compOf` 20 · `dcCount` 21 · `compFx` 23 · `bestComputer` 30 · `needsComputer` 36 · `upgradeComputer` 41 · `researchPeople` 53 · `BATTERY` 59 · `CRAFTS` 60 · `craft` 64 · `CHIP_DEF` 77 · `chipSet` 78 · `compLvl` 79 · `setChipFabs` 81 · `chipHalt` 92 · `chipsWaiting` 102 · `stepChipFabs` 107 · `chipCard` 128 · `AICMD` 159 · `STRATS` 171 · `ACT_ALONE` 177 · `aiOfDomain` 178 · `aiState` 179 · `aiCompute` 181 · `aiCan` 186 · `aiLedger` 188 · `aiSpend` 193 · `aiNote` 199 · `fmtClock` 200 · `aiAsk` 202 · `aiSpotNear` 210 · `aiBuild` 221 · `aiTimer2` 236 · `stepAIs` 237 · `aiResearchBonus` 264 · `aiDoBuild` 266 · `AI_COLLECT` 295 · `aiCollectorSpot` 296 · `aiPruneCollectors` 318 · `aiDoGrid` 332 · `aiDoTrade` 339 · `aiDoLogistics` 367 · `aiRoadStretch` 378 · `aiRoadBlds` 379 · `roadScore` 389 · `aiDoRoads` 399 · `aiDoWarning` 444 · `GAMBIT` 463 · `gambitEdges` 464 · `aiDoGambit` 486 · `aiDoWar` 553 · `aiAmbush` 593 · `aiDoDiplo` 604 · `computerLines` 620 · `aiTab` 629 · `showAIPanel` 630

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
- line 1769: the title screen (2026-12-16, owner: "a beautiful super high def view of the planet earth (how it looks in the

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/27-cutscenes.js`: `CUT` 13 · `cutCv` 14 · `cutG` 16 · `cE` 17 · `c01` 18 · `cLerp` 19 · `cutCam` 21 · `cutPlanetZoom` 23 · `cutPlanet` 24 · `cutMain` 26 · `cutRivals` 32 · `cutState` 40 · `CUT_MODES` 41 · `homeRivals` 42 · `cutPlay` 44 · `cutFromHost` 50 · `cutWipe` 57 · `cutGangUp` 64 · `cutRaiseKings` 77 · `cutOnOpen` 91 · `askCreative` 101 · `cutStart` 108 · `cutEnd` 121 · `cutBefore` 133 · `cutAfter` 142 · `CUT_SERIF` 154 · `CUT_MONO` 155 · `cutText` 157 · `cutN` 187 · `cps` 187 · `cutStars` 189 · `cutSky` 190 · `cutFade` 199 · `cutRing` 201 · `cutBoom` 210 · `cutShade` 221 · `cutKing` 231 · `cutHall` 310 · `cutKings` 360 · `cutShipFlare` 386 · `cutAlienShipShape` 392 · `cutAlienShip` 398 · `cutDreadShape` 444 · `cutDreadnought` 449 · `shotPaths` 480 · `shotInk` 481 · `cutAlien` 509 · `cutHand` 562 · `cutGalaxy` 593 · `cutCockpit` 607 · `cutBarePlanet` 654 · `cutBlackHole` 667 · `CUT_CRATER` 682 · `cutNear` 683 · `cutCraterPx` 684 · `cutRand` 686 · `cutCrater` 689 · `cutEjecta` 742 · `cutFireball` 753 · `cutSmoke` 768 · `cutPlume` 780 · `cutPlanetOnScreen` 795 · `CUT_TEXT` 798 · `cutOut` 820 · `CUT_SCENES` 821 · `INTRO_KEY` 980 · `INTRO` 981 · `INTRO_QUOTE` 982 · `introView` 994 · `introEnds` 999 · `introEase` 1009 · `introQuote` 1010 · `introWanted` 1030 · `introPlay` 1035 · `COLONY_CUT` 1049 · `colonyFirst` 1050 · `colonyTarget` 1058 · `colonyWide` 1064 · `cutRocket` 1071 · `colonyMusic` 1089 · `colonyAhead` 1096 · `colonyFly` 1101 · `colonyPad` 1112 · `cutQueue` 1133 · `cutLater` 1134 · `cutKingScene` 1138 · `cutFitText` 1179 · `cutTau` 1190 · `cutWorldName` 1192 · `cutCaravanRing` 1195 · `cutFold` 1241 · `cutMagsail` 1255 · `cutBeamDown` 1263 · `cutEnvoyPortrait` 1280 · `cutEnvoyLight` 1350 · `cutVelshari` 1366 · `cutHiveRock` 1435 · `cutKraal` 1478 · `cutKraalRim` 1551 · `cutSwarm` 1591 · `cutHazard` 1624 · `cutEnvoySpot` 1636 · `cutLandSpot` 1637 · `cutPreview` 1756 · `TITLE` 1780 · `titleWanted` 1781 · `titleView` 1787 · `titleNoteHost` 1794 · `titleArtMake` 1798 · `cRand` 1809 · `titleLights` 1811 · `titleArt` 1817 · `titleMenu` 1887 · `titleStart` 1913 · `titleNewHere` 1926 · `openingStart` 1932 · `SKIP` 1938 · `skipTap` 1939

## 29. `js/28-aliens.js`

The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm.

**Sections**

- line 6: the alien encounters (owner, 2026-12-02): the Vel'Shari come to trade, the Kraal Swarm comes to eat
- line 29: counting what the conditions ask for
- line 51: when they come: a chance in each 10 minutes once the conditions hold
- line 84: the Vel'Shari
- line 190: the panel: tap the envoy
- line 342: the Vel'Shari's hover-porters (rented)
- line 467: the Kraal Swarm
- line 526: planning the fall: which world, where, and how much warning the astronomers give
- line 645: each step
- line 783: your troops against it
- line 854: the Vel'Shari's legions
- line 871: seeing it
- line 956: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/28-aliens.js`: `AL` 13 · `alState` 24 · `alTrade` 31 · `alWiped` 33 · `alHaulers` 35 · `alSettled` 37 · `alAllTech` 38 · `vsReady` 39 · `alThinWorlds` 46 · `krReady` 47 · `alRoll` 52 · `alTimer` 63 · `stepAliens` 64 · `VS` 86 · `vsTrust` 101 · `vsHere` 102 · `vsC` 104 · `vsArrive` 109 · `vsFocus` 130 · `vsLeave` 132 · `vsKept` 142 · `vsBreak` 143 · `vsStep` 145 · `vsOnProvoke` 172 · `vsOnNuke` 173 · `vsRare` 175 · `vsPrice` 180 · `vsPay` 182 · `vsCostTxt` 189 · `vsPanel` 191 · `vsDealName` 223 · `vsDealState` 224 · `vsRemote` 233 · `vsAgain` 234 · `vsAct` 235 · `vsBuy` 247 · `vsBackOut` 248 · `vsPledge` 249 · `vsSellH` 250 · `vsWhats` 251 · `vsCallHelp` 252 · `vsDeal` 254 · `vsSeal` 258 · `vsInfo` 272 · `vsSellHaulers` 281 · `updateWhats` 293 · `vsSize` 306 · `drawVelshari` 307 · `drawVsRing` 324 · `vsTap` 332 · `hovRent` 347 · `hovRecall` 351 · `hovSpare` 357 · `hovJob` 358 · `hovHome` 392 · `hovStep` 393 · `hovGo` 419 · `P_HOP` 424 · `hovArrive` 425 · `drawHover` 446 · `KRN` 477 · `KR` 489 · `krActive` 490 · `krWorldName` 491 · `krMap` 493 · `krNewMap` 503 · `krSaveMaps` 505 · `krPix` 512 · `drawKraalLayer` 519 · `krPick` 527 · `krRandomSpot` 544 · `krLead` 548 · `krPlan` 555 · `krWarn` 561 · `krLand` 566 · `krSeed` 581 · `krTake` 589 · `krClear` 615 · `krCost` 623 · `krSay` 644 · `krStep` 646 · `krSpread` 679 · `krFight` 704 · `krAmbush` 727 · `krMounds` 747 · `krLaunch` 753 · `krQueenDies` 764 · `krCollapse` 769 · `krBlast` 776 · `krAttack` 784 · `krStepAttack` 810 · `krEndAttack` 847 · `krHelp` 855 · `krHelpStep` 860 · `KRNhelp` 866 · `krHelpEnd` 867 · `krFocus` 872 · `krCount` 878 · `krBadge` 880 · `drawKraal` 891 · `krTap` 944 · `alSaveObj` 957 · `alLoadObj` 958

## 30. `js/29-climate.js`

Climate, seasons, weather, disasters and events.

**Sections**

- line 6: climate, seasons, weather, natural disasters and events (2026-12-02)
- line 86: biomes (home, maps made from now on)
- line 165: weather
- line 306: what the climate does to your farms (worked out every second for each farm)
- line 347: the climate's step: every world, once a second
- line 377: natural disasters
- line 1257: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 1349: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1562: v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters")
- line 1825: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1838: the season badge in the top bar, and the forecast it opens
- line 1889: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `TREEOFF` 160 · `treeBare` 161 · `vegSowable` 163 · `WX` 170 · `WX_MAXLIFE` 185 · `WX_SPAWN` 187 · `wxMake` 190 · `oceanNear` 221 · `y` 221 · `terraFrac` 222 · `wxNow` 225 · `WXS` 236 · `WXG` 237 · `wxStepWorld` 238 · `envK` 281 · `wxCell` 289 · `wxVessel` 291 · `portFrozen` 300 · `SEASON_WHEAT` 309 · `seasonWheat` 310 · `climFxAt` 319 · `climFarm` 327 · `droughtK` 345 · `climTimer` 348 · `climTickAll` 349 · `nationWheat` 371 · `winterWar` 373 · `winterK` 375 · `DIS_NAME` 382 · `DIS_ICON` 384 · `NO_DMG` 387 · `quakeName` 388 · `disOn` 389 · `shielded` 390 · `solarDown` 391 · `climHit` 394 · `climWreck` 416 · `climHurtNations` 424 · `climNear` 440 · `climSpot` 447 · `disChoices` 463 · `disStep` 480 · `disGap` 493 · `scopeWarn` 495 · `disStart` 497 · `disNote` 546 · `disTell` 547 · `disFocus` 548 · `disRun` 554 · `disStrike` 566 · `placeName` 609 · `windDir` 619 · `VOLC` 622 · `VKIND` 630 · `VNAMES` 636 · `VGEN` 637 · `VPART` 638 · `VROLE` 638 · `VR_CORE` 639 · `VR_CRATER` 639 · `volcGeom` 641 · `volcStamp` 648 · `volcGen` 689 · `volcanoes` 752 · `volcTileColor` 775 · `volcAll` 811 · `volcDeposits` 814 · `oceanNearR` 829 · `y` 829 · `volcDist` 830 · `volcStart` 832 · `volcFlow` 833 · `lavaTile` 856 · `COAST` 865 · `coastD` 866 · `floodStrike` 880 · `wallShield` 905 · `y` 905 · `flam` 907 · `fireStep` 915 · `burnOut` 947 · `fireTroops` 952 · `droughtCreep` 963 · `meteorHit` 977 · `NUKE_SCAR` 1010 · `nukeScar` 1011 · `craterFree` 1044 · `CRATER_CLAIM` 1066 · `craterClaim` 1067 · `climDepGone` 1069 · `stampCrater` 1073 · `climScarRaw` 1086 · `climScar` 1087 · `climLand` 1088 · `climEdits` 1090 · `stampCraterQuiet` 1100 · `climFxExpire` 1102 · `quakeSpot` 1124 · `FAULTS` 1129 · `RUPT` 1136 · `quakeRupture` 1137 · `VBORN` 1187 · `quakeVolcano` 1188 · `faults` 1212 · `distToSeg` 1222 · `wxSevere` 1225 · `evStep` 1258 · `evRun` 1288 · `strikeK` 1341 · `climResearchK` 1346 · `struck` 1347 · `CLMASK` 1351 · `climMasks` 1352 · `drawWorldRows` 1375 · `drawImgPart` 1386 · `CAP_EDGE` 1391 · `capEdge` 1392 · `drawWorldCap` 1406 · `CLIMV` 1420 · `drawClimateLayer` 1422 · `drawClimateLabels` 1443 · `WX_COL` 1456 · `drawWeather` 1458 · `drawRain` 1500 · `drawSnow` 1509 · `drawHurricane` 1518 · `drawTwister` 1534 · `drawBolt` 1554 · `onScr` 1564 · `drawVolcCones` 1569 · `drawEruption` 1603 · `drawLava` 1634 · `drawFire` 1658 · `drawFlood` 1687 · `drawQuake` 1716 · `shakeOn` 1737 · `quakeShake` 1738 · `drawMeteorIn` 1747 · `drawMeteorAfter` 1755 · `DRY_PAT` 1767 · `drawDrought` 1768 · `drawDisasters` 1785 · `drawAurora` 1810 · `PHONE_BAR` 1828 · `placeBadges` 1829 · `updateSeason` 1839 · `showForecast` 1855 · `portFrozenHere` 1885 · `dirWord` 1886 · `k` 1886 · `toggleClimateMap` 1887 · `climSaveObj` 1890 · `climLoadObj` 1894 · `sowSeason` 1911 · `carHalt` 1916 · `climRemote` 1923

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
- line 633: first-time tips (2026-12-16, owner: "tips show up the first time in each new game and they will also indicate
- line 659: the simplified view (2026-12-17, owner: "at the bottom of the menu, there is an option with a toggle. The
- line 683: the step-by-step reveal (2026-12-17, owner: ok to "a small version: the Pressure tab after your first war,
- line 702: the controls box (2026-12-17, owner: "ok" to 4c, "show the controls box once, then hide it": on a computer,

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/31-notices-hud.js`: `NOTE_LIFE` 13 · `NOTE_FADE` 13 · `NOTE_KIND` 19 · `NOTE_LOOK` 20 · `noteSeen` 21 · `noteGone` 22 · `noteFade` 28 · `noteLast` 30 · `noteClock` 31 · `notify` 46 · `modalOpen` 100 · `showModal` 101 · `closeModal` 113 · `EVLOG_MAX` 121 · `evLog` 122 · `evAt` 129 · `evGo` 130 · `showEventLog` 135 · `setPct` 146 · `setTroopPct` 151 · `toastTimer` 156 · `toast` 157 · `fmtCap` 164 · `RUNS_OUT` 169 · `uniWarn` 170 · `uniWarnAt` 170 · `warnMark` 171 · `updateHud` 177 · `updateHover` 305 · `WEAPON_RING` 382 · `drawHBomb` 386 · `drawMissiles` 454 · `drawBuildPreview` 594 · `TIPS` 638 · `tip` 649 · `SIMPLE` 666 · `setSimple` 668 · `applySimple` 675 · `REVEAL` 688 · `revealed` 693 · `reveal` 694 · `CTL_BOX` 707 · `helpSeen` 708 · `helpStart` 711 · `showControls` 718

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
- line 167: the ready-made world
- line 275: starting a lab (from start(), instead of the tutorial and the welcome)
- line 295: the lab bar
- line 333: bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/39-labs.js`: `LAB_LIST` 18 · `LAB_ID_` 159 · `LAB` 160 · `labSpeed` 161 · `labBuildOK` 162 · `labCmdOK` 163 · `labUiOK` 164 · `labNo` 165 · `labTech` 168 · `labGrow` 174 · `labSettle` 182 · `labPlace` 184 · `labTroops` 200 · `labCars` 201 · `labNear` 202 · `labNearWar` 204 · `labMeet` 212 · `labMoods` 213 · `g_op` 214 · `labForts` 216 · `labSecond` 224 · `labTriumph` 252 · `labDisaster` 260 · `labEvent` 266 · `labNextAge` 267 · `labStart` 276 · `labBar` 296 · `labMarks` 321 · `LABLOG` 334 · `labLog` 335 · `labClock` 336 · `labReport` 344 · `labBugDialog` 352 · `labBugSend` 359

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

`js/43-updates.js`: `UPDATES` 17 · `GAME_VERSION` 167 · `SEEN_KEY` 168 · `updateIdx` 170 · `isTweak` 176 · `showUpdateLog` 189 · `updateNotice` 196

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
- line 379: statues: the people raise one (never built by hand); C null = your capital on the home world
- line 405: the nations: golden ages and war weariness, a few nations a look (kept cheap: owner)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/45-realm.js`: `RLM` 17 · `pickOne` 36 · `realmG` 38 · `realmOf` 45 · `realmGoldK` 47 · `realmWorkK` 48 · `realmGrowK` 49 · `realmAtkK` 50 · `realmFearK` 51 · `realmGoldIn` 55 · `rNote` 61 · `realmStyle` 67 · `bigTown` 71 · `townName` 72 · `rmT` 75 · `realmStep` 76 · `realmTerritory` 101 · `realmGolden` 179 · `realmGreatGolden` 194 · `realmFestival` 200 · `realmRefugees` 210 · `realmShot` 221 · `realmHit` 228 · `farmsOf` 238 · `realmPetition` 239 · `realmPetCheck` 253 · `realmRealm` 265 · `realmFreed` 342 · `realmWarEnd` 349 · `STATUE_TYPES` 380 · `realmStatue` 381 · `rmNi` 406 · `realmNations` 407 · `natGrowK` 423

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

`js/47-objectives.js`: `OBJ_STEPS` 16 · `OBJ_GIFT` 23 · `objActive` 26 · `objStep` 27 · `objBegin` 29 · `objCount` 35 · `objDone` 43 · `objEnd` 55 · `objApply` 57 · `objTypes` 71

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

`js/50-lobby.js`: `MAX_HUMANS` 4 · `roomLimit` 5 · `DIRECTORY` 6 · `lobbyText` 7 · `lobbyGet` 10 · `lobbyPut` 11 · `lobbyPublish` 12 · `lobbyStop` 16 · `lobbyStart` 23 · `lobbyDraw` 63 · `lobbyTitle` 81 · `lobbyForm` 100

## 52. `js/51-rooms.js`



**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/51-rooms.js`: `ROOM` 4 · `roomSlots` 9 · `roomState` 19 · `roomPerson` 20 · `roomWorldId` 21 · `roomName` 22 · `roomLabels` 23 · `roomRoster` 36 · `roomAdvertise` 48 · `roomChanged` 51 · `roomChoose` 56 · `roomSeed` 80 · `roomAs` 107 · `roomRival` 112 · `roomWorld` 118 · `roomMap` 126 · `roomReceiveMap` 133 · `roomCheckRealm` 175 · `roomTick` 184 · `ROOM_MAIL` 207 · `roomRoute` 208 · `roomSend` 225 · `roomAlgo` 239 · `roomSig` 240 · `roomKeys` 241 · `roomFree` 254 · `roomWrite` 255 · `roomAccept` 260 · `roomMessage` 287 · `roomField` 344 · `roomWire` 348 · `roomPlay` 388 · `roomAble` 397 · `roomYield` 401 · `roomPromote` 411 · `roomPeer` 430 · `roomDial` 460 · `roomWatch` 466 · `roomStart` 502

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

## 55. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
