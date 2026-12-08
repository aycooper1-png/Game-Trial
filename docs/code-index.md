# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `js/01-config.js` | 506 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 2 | `js/02-helpers-sprites.js` | 1335 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 3 | `js/03-world-mapgen.js` | 405 | World state (the game object, tile arrays); map generation; wheat fields. |
| 4 | `js/04-territory.js` | 337 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 5 | `js/05-nations.js` | 821 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 6 | `js/06-diplomacy.js` | 693 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 7 | `js/07-trade.js` | 797 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 8 | `js/08-roads-paths.js` | 1220 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 9 | `js/09-settlements-buildings.js` | 399 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 10 | `js/10-logistics-imports.js` | 735 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 11 | `js/11-research.js` | 295 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 12 | `js/12-bridges.js` | 395 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 13 | `js/13-expand-military-walls.js` | 1202 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 14 | `js/14-fleet-porters.js` | 1391 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 15 | `js/15-raze.js` | 295 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 16 | `js/16-tick-save.js` | 647 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 17 | `js/17-render.js` | 861 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 18 | `js/18-solar-system.js` | 1548 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 19 | `js/19-megaprojects-missiles.js` | 555 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 20 | `js/20-worlds.js` | 473 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 21 | `js/21-space.js` | 1673 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 22 | `js/22-input-camera.js` | 561 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 23 | `js/23-hud-menus-cards.js` | 419 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 24 | `js/24-computing-cais.js` | 656 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 25 | `js/25-sound.js` | 147 | Sound (the owner's recordings). |
| 26 | `js/26-galaxy.js` | 818 | The galaxy (GAL). |
| 27 | `js/27-cutscenes.js` | 1414 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 28 | `js/28-aliens.js` | 961 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 29 | `js/29-climate.js` | 1834 | Climate, seasons, weather, disasters and events. |
| 30 | `js/30-tutorial.js` | 158 | The tutorial. |
| 31 | `js/31-notices-hud.js` | 521 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 32 | `js/32-multiplayer.js` | 866 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 33 | `js/33-tech-tree.js` | 204 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 34 | `js/34-raiders-events.js` | 203 | Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. |
| 35 | `js/35-age-styles.js` | 135 | Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match. |
| 36 | `js/36-protectorates-diplomacy.js` | 657 | More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates. |
| 37 | `js/37-surrender.js` | 654 | Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory. |
| 38 | `js/38-explore.js` | 265 | Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds. |
| 39 | `js/39-labs.js` | 298 | The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one). |
| 40 | `js/40-water.js` | 195 | Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them. |
| 41 | `game.js` | 174 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

## 1. `js/01-config.js`

Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds).

**Sections**

- line 5: older phones: stand-ins for a few newer browser features (iPhones before iOS 16 lack them)
- line 36: CONFIG — all tuning numbers live here

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/01-config.js`: `CFG` 38

## 2. `js/02-helpers-sprites.js`

Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear.

**Sections**

- line 6: small helpers
- line 84: sprites (same item models as the concept art)
- line 86: little front-on buildings, reused to draw settlements at each level
- line 1216: airless worlds: haulers in space gear

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `pix` 516 · `K` 527 · `SVG` 1251 · `SPR` 1251 · `DEP_SPRITE` 1266 · `DEP_RES` 1267 · `DEP_KINDS` 1268 · `DEP_COLOR` 1269 · `BLD_CODE` 1270 · `BLD_COLOR` 1272 · `bldVer` 1276 · `bldMaps` 1277 · `buildingAt` 1278 · `siteKey` 1289 · `siteArr` 1289 · `siteBlds` 1290 · `typeVer` 1298 · `byTypeArr` 1298 · `byTypeIdx` 1299 · `NO_BLDS` 1299 · `byType` 1300 · `byTypes` 1314 · `ladderSteps` 1322 · `RES_ICON` 1333 · `RESOURCES` 1334

## 3. `js/03-world-mapgen.js`

World state (the game object, tile arrays); map generation; wheat fields.

**Sections**

- line 6: world state
- line 114: map generation
- line 276: wheat fields: a farm turns the plain land around it into fields

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/03-world-mapgen.js`: `OCEAN` 8 · `GRASS` 8 · `BIOME_NAME` 9 · `BIOME_KEY` 10 · `params` 12 · `SHARED` 16 · `LAB_ID` 17 · `SAVE_KEY` 18 · `SAVE_V` 19 · `SAVED` 20 · `TAB_KEY` 24 · `TAB_ID` 24 · `tabLost` 26 · `tabOwnsSave` 27 · `SEED` 37 · `RESUME` 38 · `W` 39 · `H` 39 · `rng` 40 · `DIRS4` 41 · `DIRS8` 42 · `idx` 43 · `inb` 44 · `elev` 46 · `moist` 46 · `CLIM_NEW` 49 · `v` 49 · `VOLC_NEW` 52 · `v` 52 · `VEG` 53 · `oceanDist` 54 · `iceT` 55 · `biome` 56 · `isLand` 57 · `DISK` 58 · `DISK_R0` 59 · `landmass` 60 · `owner` 61 · `depositOf` 62 · `building` 63 · `aiOf` 64 · `deposits` 65 · `seaLevel` 66 · `mtnLevel` 66 · `spawn` 67 · `capitalTile` 68 · `game` 70 · `frontier` 111 · `generateTerrain` 116 · `terrainFinish` 179 · `chooseSpawn` 216 · `growBlob` 237 · `addDeposit` 259 · `oilKnown` 268 · `uraniumKnown` 269 · `techKnown` 270 · `resKnown` 271 · `depVisible` 272 · `hasDep` 273 · `isField` 274 · `sowFields` 279 · `SOW_EVERY` 298 · `DESERT_WHEAT` 299 · `stepSowing` 300 · `unsowFields` 317 · `generateWorld` 324

## 4. `js/04-territory.js`

Territory layers; your territories (split, merge, insignia, people, land, power, handing land over).

**Sections**

- line 6: territory layers
- line 8: Two 1-px-per-tile layers: a flat tint for every owned tile, and the border
- line 34: each domain's insignia: a colour (its land on the map) and a sign (its flag)
- line 178: countries: every separate piece of your territory is a country with its own

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/04-territory.js`: `makeLayer` 12 · `markDirty` 19 · `flushLayer` 24 · `fillLayer` 29 · `borderLayer` 29 · `PIXEL_BORDER_BELOW` 30 · `COL` 31 · `DOMAIN_COLORS` 35 · `DOMAIN_SIGNS` 36 · `domHex` 50 · `hexRGB` 51 · `signGold` 52 · `flagSVG` 53 · `domCol` 57 · `domainRGB` 58 · `showInsignia` 64 · `NAME_MAX` 86 · `cleanName` 87 · `escAttr` 88 · `setInsignia` 89 · `flagKey` 98 · `paintTerr` 100 · `quietClaim` 128 · `claim` 129 · `tileCost` 162 · `resetTileStats` 164 · `addTileStats` 168 · `comp` 182 · `countryOf` 183 · `countryName` 184 · `TITLE_TIERS` 191 · `titleFor` 198 · `retitle` 205 · `handOver` 219 · `nearestDomain` 226 · `defenseAt` 232 · `depBox` 237 · `resBox` 238 · `newPower` 239 · `freePeople` 242 · `newCountry` 243 · `liveCountry` 253 · `countryAt` 258 · `activeCountry` 259 · `mergeCountry` 261 · `recomputeNetwork` 274

## 5. `js/05-nations.js`

Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you.

**Sections**

- line 5: AI nations (v1: static civilizations in their own colours)
- line 92: AI nations, v2: they claim land, found settlements, arm themselves and guard their borders
- line 172: game modes: how the other nations play
- line 465: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 467: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 680: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `scanNationTiles` 71 · `recomputeNations` 79 · `nationAt` 90 · `KRW` 93 · `freeLand` 94 · `buildFronts` 96 · `aiClaim` 108 · `aiTake` 122 · `aiSpot` 162 · `MODES` 176 · `MODE` 183 · `modeName` 184 · `engage` 186 · `murderStart` 187 · `setGameMode` 188 · `modePicker` 200 · `provoke` 206 · `aiPeaceScore` 218 · `aiPeace` 222 · `aiAlly` 230 · `aiCompBoost` 249 · `aiResearch` 250 · `aiUnitCap` 265 · `aiTrain` 266 · `yourStrength` 273 · `aiThink` 274 · `touchesYou` 376 · `defenders` 385 · `takeDefenders` 388 · `stepRaid` 393 · `aiFire` 441 · `aiBorders` 470 · `aiGap` 470 · `pairKey` 471 · `scanAiBorders` 473 · `aiReach` 503 · `gapOf` 504 · `canReach` 505 · `borders` 506 · `news` 508 · `cares` 513 · `aiSeize` 515 · `aiBattles` 524 · `opTarget` 563 · `driftOpinions` 588 · `aiRelations` 597 · `aiOverseas` 659 · `offerTo` 681 · `resWord` 688 · `aiOffers` 689 · `stepNationsWorld` 808

## 6. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 94: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 223: surrender
- line 277: asking every nation at once
- line 359: what a nation needs (it asks only for these, and seldom)
- line 371: the diplomacy panel: click a nation
- line 533: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 49 · `allied` 50 · `ALLIANCE_NAMES` 51 · `makeAlliance` 52 · `joinAlliance` 59 · `styleAdd` 66 · `leaveAlliance` 67 · `callAllies` 77 · `TREATY` 97 · `treaty` 105 · `treatiesWith` 106 · `addTreaty` 107 · `fmtLeft` 111 · `warBegins` 113 · `breakTreaty` 118 · `fearOf` 128 · `warLosing` 130 · `nationWorth` 137 · `sweet` 144 · `aiTreaty` 146 · `signTreaty` 188 · `stepTreaties` 199 · `pactBoost` 216 · `nearYourLand` 218 · `termsValue` 225 · `aiSurrender` 233 · `doSurrender` 246 · `surrenderDialog` 276 · `knownNations` 278 · `askAll` 280 · `askAllNow` 288 · `dipResult` 310 · `openDiplomacyAll` 314 · `renderDiplomacyAll` 321 · `aiNeeds` 360 · `dipOf` 372 · `dipDraft` 372 · `opWord` 373 · `openDiplomacy` 374 · `closeDiplomacy` 385 · `renderDiplomacy` 386 · `dipAction` 450 · `envoyTo` 524 · `goldFor` 537 · `withCounter` 538 · `showCounter` 577 · `replyLog` 611 · `COURIER` 612 · `courierAt` 614 · `courierText` 622 · `drawEnvoys` 628 · `stepEnvoys` 638 · `guardedAttack` 672 · `allianceRow` 679

## 7. `js/07-trade.js`

Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.

**Sections**

- line 5: trade: what things are worth to a nation
- line 29: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 231: spending gold: the market, rushing a building, hiring troops
- line 234: trade (round 30): one screen for the market and for trading with nations
- line 320: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 401: standing orders
- line 449: the trade screen
- line 548: the orders (multiplayer orders: plain data)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `nearestCoast` 160 · `stepShipments` 169 · `shipmentPos` 193 · `drawShipments` 201 · `goldOf` 232 · `MK_ORDER` 233 · `TRADE` 242 · `natHave` 254 · `natWant` 255 · `rarAt` 265 · `rarV` 265 · `rarity` 266 · `lowOf` 278 · `natLow` 279 · `mktAt` 282 · `mktV` 282 · `mktPrices` 283 · `mktPrice` 294 · `mktValue` 295 · `gouge` 297 · `natPrice` 304 · `natSide` 311 · `greedOf` 312 · `tradeC` 314 · `tradeNations` 318 · `aiConsider` 322 · `doTrade` 339 · `quoteFrom` 359 · `quoteDeal` 380 · `takeQuote` 386 · `standLabel` 405 · `addStanding` 410 · `cancelStanding` 415 · `stepStanding` 424 · `TR` 450 · `trOpen` 451 · `showTrade` 452 · `showMarket` 460 · `fmtG` 461 · `trDeal` 463 · `trDraw` 473 · `stepTradeUI` 546 · `tradePropose` 550 · `tradeAskAll` 579 · `rushCost` 602 · `rushSite` 609 · `MERC` 618 · `mercCost` 619 · `hireTroops` 620 · `cardOf` 631 · `CARD_HELD` 631 · `refreshCard` 632 · `showStationCard` 641 · `vesselBtn` 662 · `showBuildingCard` 669

## 8. `js/08-roads-paths.js`

Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road.

**Sections**

- line 6: roads and walls
- line 28: A* over tiles (8 directions), with a cost for stepping onto each tile
- line 483: goods carried overland stay on land: a stretch that would cross water goes round it
- line 683: drawing
- line 776: route finding
- line 906: tapping a road: Expand it (another lane, up to three) or Delete it
- line 1026: round 28: Connect to road, two ways

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/08-roads-paths.js`: `NET` 13 · `WBLK` 17 · `WSIDE` 17 · `WBLK_ANY` 18 · `WALL_SIDE` 19 · `DEFM` 20 · `roads` 21 · `roadsDirty` 21 · `roadWorks` 22 · `stepRoadWorks` 23 · `AS_G` 31 · `AS_STAMP` 31 · `asRun` 32 · `asExp` 32 · `D8` 33 · `HEAP_I` 36 · `HEAP_F` 36 · `AS_CS` 37 · `AS_CV` 37 · `D8X` 38 · `D8Y` 38 · `tilePath` 39 · `netCost` 97 · `wallLine` 108 · `smoothLine` 146 · `packLine` 179 · `unpackLine` 184 · `makeLine` 196 · `roadServe` 209 · `roadEnemy` 277 · `cutRoad` 279 · `buildRoads` 296 · `lastSettlements` 360 · `markNet` 362 · `wallSolid` 375 · `roadTiles` 386 · `wallSig` 387 · `wallBlocks` 388 · `wallBlocks0` 398 · `roadThroughWalls` 417 · `hSpeed` 427 · `crossesBlock` 429 · `markDefense` 434 · `defenseMult` 452 · `netGraph` 454 · `wet` 484 · `crossesWater` 485 · `landWayCache` 490 · `longWayCache` 490 · `landWay` 492 · `keepOnLand` 531 · `lgCache` 550 · `landOf` 551 · `tileAt` 559 · `sameLand` 560 · `carLand` 561 · `carReach` 562 · `findRoute` 563 · `findRoute0` 567 · `roadTier` 668 · `boatTier` 669 · `haulProf` 671 · `troopProf` 676 · `roadLook` 684 · `traceLine` 689 · `drawRoadWorks` 709 · `drawRoads` 736 · `gScore` 777 · `cameFrom` 777 · `seen` 778 · `closed` 778 · `stampN` 779 · `railPath` 782 · `seaPath` 828 · `straightPath` 864 · `linkKind` 870 · `LINK_NAME` 871 · `HUB_NAME` 872 · `planCache` 874 · `linkPlan` 875 · `ROAD_MAX_LANES` 911 · `roadSel` 912 · `roadNear` 913 · `roadPayer` 927 · `laneCost` 928 · `spurRef` 930 · `spurBy` 931 · `spurPaid` 932 · `showRoadCard` 933 · `roadExpand` 945 · `roadExpandAt` 954 · `askRoadDelete` 955 · `roadDelete` 964 · `roadRebuild` 982 · `drawRoadSel` 987 · `drawBridgeSel` 995 · `aiPruneRoads` 1003 · `altRoadLen` 1014 · `PICK_REACH` 1030 · `besideRoad` 1032 · `connectChoices` 1038 · `askConnect` 1049 · `pickTargets` 1059 · `pickPlan` 1077 · `PK` 1087 · `startPick` 1088 · `cancelPick` 1093 · `pickAt` 1095 · `confirmPick` 1110 · `connectPick` 1118 · `pickHint` 1133 · `drawPick` 1149 · `wallPlanMemo` 1179 · `wallPlanCached` 1180 · `wallPlan` 1186 · `pickWallEnd` 1197 · `buildWall` 1208

## 9. `js/09-settlements-buildings.js`

Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds.

**Sections**

- line 5: settlements: the land holds the capacity, a settlement unlocks what's in its reach
- line 129: collectors: each works the deposit tiles within its reach
- line 234: buildings
- line 244: a resource building only goes where it has something to harvest
- line 306: where the goods are: each settlement holds a share of its domain's stock

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-settlements-buildings.js`: `servStamp` 6 · `servD` 6 · `servN` 7 · `landVer` 11 · `landKey` 11 · `sideOf` 12 · `terrSpeed` 14 · `offTime` 16 · `landCapAt` 25 · `isServed` 26 · `reachOffs` 28 · `reachOf` 29 · `eachInReach` 38 · `recomputeLand` 47 · `AGE_GROW` 93 · `ageGrowth` 94 · `settlementCap` 100 · `levelOfCap` 106 · `settlementLevel` 112 · `hpOf` 114 · `isRuin` 116 · `settlementGain` 118 · `HARVESTS` 130 · `harvStamp` 132 · `harvD` 132 · `harvN` 133 · `stampWorld` 135 · `marksHere` 136 · `isHarvested` 137 · `harvestable` 139 · `recomputeHarvest` 143 · `harvestGain` 168 · `depFlats` 181 · `depositTiles` 182 · `recomputeBuildings` 194 · `isCoastal` 236 · `COLLECT_KINDS` 248 · `KIND_WORD` 249 · `claimedTile` 250 · `harvestWhy` 261 · `idleCollector` 293 · `drawIdleMarks` 294 · `INV` 312 · `invTimer` 313 · `settlementsOf` 314 · `invPull` 316 · `stepInventories` 340 · `invOf` 363 · `lootSettlement` 365 · `lootNation` 375 · `sourceSettlement` 389

## 10. `js/10-logistics-imports.js`

Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 145: troops between your territories across the water
- line 429: shipping materials between worlds
- line 441: importing from your other territories on this world
- line 450: round 28: which way goods go between your territories
- line 593: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-logistics-imports.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 126 · `rescueQuay` 127 · `troopW` 149 · `amphibious` 150 · `troopLeg` 151 · `troopsAtQuay` 163 · `impArrive` 180 · `deliver` 195 · `outputShare` 208 · `LOAD_DRAG` 213 · `linkLoad` 214 · `carFull` 222 · `SCHED` 225 · `inboundTo` 227 · `loadAt` 231 · `topUp` 283 · `incomingTo` 299 · `graphCache` 314 · `graphStamp` 314 · `linkGraph` 315 · `routesTo` 329 · `dispatchSupplies` 343 · `finishSite` 397 · `cancelSite` 409 · `nearestCountryTo` 413 · `shipInId` 434 · `buildAuto` 434 · `worldGap` 435 · `rocketPorts` 436 · `hasAI` 440 · `importWay` 445 · `WAY` 458 · `fuelSec` 459 · `linkRuns` 466 · `wayMemo` 470 · `haulSecs` 472 · `legScore` 483 · `rideScore` 493 · `bestWay` 505 · `importPlan` 537 · `askImport` 548 · `importAndBuild` 559 · `sendImports` 572 · `sendBy` 580 · `buyImportPlan` 597 · `askBuyImport` 603 · `importAndBuy` 614 · `buyArrived` 625 · `shipInPlan` 640 · `askShipIn` 660 · `tryBuildShipped` 680 · `tryBuild` 699

## 11. `js/11-research.js`

Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line).

**Sections**

- line 6: research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
- line 132: fuel: a domain with no oil can't use the techs that burn it
- line 216: choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next
- line 228: learning by doing (v89; owner: "ok" to research boosts from doing)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-research.js`: `TECH` 9 · `isUnlocked` 10 · `techMigrate` 16 · `techCost` 23 · `UNI_GATE` 25 · `myUni` 28 · `uniPaidAt` 30 · `uniWorks` 31 · `anyUni` 32 · `UNI_COST` 38 · `TECH_N` 39 · `uniShare` 40 · `uniBillAt` 47 · `uniBillV` 47 · `uniBill` 48 · `perSec` 56 · `UNI_REOPEN` 62 · `UNI_TELL` 62 · `uniToldAt` 63 · `uniWheatK` 63 · `uniBonus` 64 · `setUniOn` 65 · `stepUniversity` 66 · `stepNationUni` 97 · `techSummary` 107 · `pickTech` 120 · `FUEL_TECHS` 134 · `techCache` 135 · `techIn` 136 · `empireOil` 151 · `unitTech` 152 · `treasury` 160 · `goldBoost` 161 · `researchTick` 166 · `researchPace` 194 · `completeTech` 197 · `RQ_MAX` 222 · `researchStarted` 223 · `BOOST` 232 · `BOOST_MAX` 232 · `LEARN_BY` 233 · `LEARN_WORD` 239 · `researchDid` 242 · `RS_PING` 256 · `researchWhy` 258 · `chooseResearch` 272 · `unqueueResearch` 283 · `researchFrac` 294

## 12. `js/12-bridges.js`

Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.

**Sections**

- line 5: bridges: a stone span over the water
- line 161: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `canBuild` 79 · `planFor` 100 · `totalCost` 104 · `missingFor` 110 · `shortfall` 115 · `linkedStock` 121 · `empireCap` 126 · `placeBuilding` 127 · `afterBuilt` 139 · `BRIDGE` 168 · `brMaps` 169 · `bridgeOf` 170 · `tileAtXY` 176 · `stepBridges` 177 · `shipKind` 194 · `canCross` 196 · `bridgeGate` 210 · `bridgeNear` 215 · `bridgeKey` 225 · `bridgeByKey` 226 · `bridgeUpCost` 227 · `bridgeRoaded` 228 · `bridgeRoadPlan` 230 · `brEndTile` 246 · `deckRoaded` 247 · `bridgeEndDone` 249 · `bridgeEndPlan` 256 · `bridgeEndName` 281 · `bridgeSel` 285 · `showBridgeCard` 286 · `bridgeConnect` 309 · `bridgeUpgrade` 334 · `bridgeClose` 344 · `bridgeGone` 354 · `roadToBridge` 379

## 13. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 282: military: bases train people into units; units march to fortresses; attacks are launched from
- line 343: moving troops between your territories
- line 434: guns: range
- line 464: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 506: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 760: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 833: mending
- line 936: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1021: drawing: cracks, breaches, steel, guns
- line 1116: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 25 · `borderTileOf` 73 · `launchExpedition` 88 · `takeWheel` 154 · `nextVehicle` 160 · `canDriveOn` 168 · `stepExpedition` 171 · `driveStep` 181 · `settleSite` 217 · `settleExpedition` 230 · `arrive` 246 · `tileDist` 280 · `garrisons` 286 · `unitsIn` 287 · `totalUnits` 288 · `armyRoute` 297 · `garrisonsOf` 347 · `transferTroops` 348 · `arriveTroops` 374 · `stepTroopFlights` 390 · `drawTroopFlights` 406 · `showTransfer` 416 · `GUN_RANGE` 437 · `gunRange` 438 · `gunTechs` 439 · `gunMult` 440 · `techOfTile` 441 · `turretRange` 442 · `shellRange` 443 · `rangeEdge` 445 · `unitStats` 446 · `techFactor` 458 · `garrisonCap` 463 · `FALLBACK` 467 · `canFallBack` 468 · `fallBack` 469 · `setFallBack` 480 · `endAttack` 487 · `weaponOf` 507 · `weaponsOf` 508 · `silosOf` 509 · `setAiming` 510 · `pickWeapon` 517 · `tryIntercept` 524 · `yourMortars` 552 · `gunStep` 576 · `launchShot` 597 · `fireMissile` 601 · `removeBuilding` 617 · `everyone` 651 · `loseSettlement` 655 · `explode` 660 · `BLAST` 724 · `blastFlush` 725 · `floatText` 734 · `nukeFallout` 737 · `wkey` 765 · `WALL_TECH` 766 · `wallTech` 767 · `wallDefTech` 768 · `WALLUP` 769 · `wallMax` 774 · `fortWalls` 775 · `fortHas` 776 · `fortMax` 777 · `stateOf` 778 · `wallState` 779 · `fortState` 780 · `STATE_WORD` 781 · `wallGroupOf` 783 · `damageWall` 788 · `damageFort` 800 · `wallAtTile` 808 · `siegeWalls` 814 · `wallsAfterWar` 826 · `repKey` 834 · `repairTargets` 835 · `isRuinedWater` 841 · `repNeed` 842 · `repStock` 843 · `carryEach` 844 · `atWarNow` 845 · `threatNear` 846 · `repTimer` 847 · `stepRepairs` 848 · `crewArrives` 890 · `repairHaulJob` 908 · `mendArrive` 924 · `upgradeCost` 937 · `buyWallUpgrade` 948 · `fortGuns` 959 · `wallAA` 975 · `segCross` 998 · `ironWallCross` 1004 · `ironWallStep` 1012 · `drawWallLine` 1022 · `drawWallFx` 1062 · `showWallCard` 1117 · `wallNear` 1143 · `fortPick` 1157 · `wallHint` 1174 · `cancelWall` 1184 · `colonyHint` 1186 · `fortNear` 1196

## 14. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 675: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 818: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 67 · `carRideRoute` 77 · `carGo` 106 · `carLoad` 123 · `carNextJob` 125 · `siteHaul` 244 · `helpersFor` 251 · `takeUpTo` 252 · `siteCheck` 258 · `siteArrived` 263 · `carArrive` 265 · `trainTier` 445 · `carRefit` 458 · `atHub` 468 · `tileOf` 504 · `stationNearSettlement` 505 · `viaLink` 510 · `loadSpeed` 566 · `LANE` 569 · `roadCap` 570 · `jam` 571 · `stepTraffic` 572 · `CAR_THINK_MS` 587 · `stepCars` 588 · `dropCarJob` 619 · `startDelivery` 634 · `carNeed` 641 · `buyVehicle` 646 · `carWord` 681 · `PORTER_WAY` 682 · `porterHop` 684 · `porterChoose` 700 · `porterPick` 720 · `PORTER_BY` 745 · `askPorter` 747 · `requestPorter` 762 · `porterGo` 772 · `porterArrive` 795 · `HUB_LINK` 822 · `VESSEL_WORD` 823 · `railNet` 825 · `vesselPlan` 831 · `requestVessel` 847 · `porterLands` 858 · `fleetSummary` 866 · `costText` 877 · `multCost` 878 · `orderUpgrade` 879 · `moveAlong` 886 · `sendArmy` 902 · `stepArmy` 908 · `armyArrives` 914 · `transferTimer` 925 · `militaryTick` 926 · `garRouteMemo` 969 · `garRouteSig` 970 · `graphSig` 973 · `garrisonRoute` 986 · `nationStats` 997 · `frontWith` 1002 · `attackId` 1016 · `strikeReach` 1018 · `strikePlan` 1026 · `waterBetween` 1055 · `seaCrossing` 1063 · `launchAttack` 1086 · `stepAttack` 1138 · `defendTimer` 1210 · `autoDefend` 1211 · `WALL_OUT` 1291 · `beyondWall` 1292 · `wallGroups` 1342 · `wallTimer` 1350 · `wallGarrisons` 1351 · `nearestFrontierOwned` 1385

## 15. `js/15-raze.js`

Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down.

**Sections**

- line 6: taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
- line 203: what the player has been like this game (the C.A.I.S. remembers, and says so)
- line 266: the questions before a building comes down

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/15-raze.js`: `RAZE` 14 · `paidFor` 16 · `halfOf` 21 · `razeTime` 23 · `aiGuards` 28 · `razeRefund` 30 · `razeOrder` 40 · `stepRaze` 70 · `razeDone` 88 · `townGone` 101 · `razeTroops` 117 · `CRASH` 135 · `hubGone` 136 · `stepIdleFleet` 160 · `scrapPlane` 181 · `RLAND` 193 · `aiPowerAll` 194 · `landChance` 199 · `STYLE_RES` 206 · `stepStyle` 207 · `IMPORTANT_TECH` 216 · `playStyle` 217 · `AI_WARN` 232 · `aiVerdict` 245 · `aiSay` 253 · `aiRefuse` 254 · `askRaze` 267 · `askAbort` 289

## 16. `js/16-tick-save.js`

The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten).

**Sections**

- line 6: simulation tick
- line 321: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 362: saving
- line 614: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `tickAll` 10 · `totalPop` 24 · `tick` 25 · `DEBUG_RES` 322 · `toggleDebug` 323 · `debugOn` 329 · `debugOff` 344 · `noSave` 363 · `saveWarned` 364 · `slowFrames` 365 · `saveGame` 366 · `inHand` 386 · `worldSave` 387 · `greenRuns` 459 · `loadGame` 468 · `newGame` 607 · `WIN_LINES` 618 · `aggression` 628 · `winProgress` 632 · `checkVictory` 638

## 17. `js/17-render.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.

**Sections**

- line 6: terrain image
- line 85: camera + rendering
- line 147: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 194: outer space
- line 248: the moon
- line 367: the sun
- line 412: Vulcan: a lava hellscape between the sun and your world
- line 715: machines at work: rigs (and ice drills) hammer away, as in the original
- line 768: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 793: construction crews: scaffolding and builders at every site, a cloud of dust when it's done

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `SHALLOW` 10 · `DEEP_SEA` 10 · `GR_LO` 11 · `GR_HI` 11 · `DS_A` 12 · `DS_B` 12 · `MT_LO` 13 · `MT_HI` 13 · `FOREST_A` 14 · `FOREST_B` 14 · `tileColor` 15 · `paintTerrain` 61 · `px1` 72 · `repaintTile` 73 · `revealOil` 80 · `canvas` 87 · `ctx` 88 · `patchBeginPath` 92 · `setDashOff` 94 · `clipSeg` 96 · `cumCache` 106 · `tileCum` 107 · `cw` 115 · `ch` 115 · `cam` 118 · `setCamRot` 119 · `savedView` 120 · `resize` 122 · `toScreen` 128 · `toWorld` 132 · `drawWorldImage` 137 · `tileCenter` 144 · `fitZoom` 145 · `VIEW` 148 · `setView` 149 · `inView` 155 · `boxCache` 156 · `tilesBox` 157 · `ptsBox` 165 · `lineSeen` 173 · `skyFar` 174 · `pill` 175 · `STAR_TILE` 195 · `starCanvas` 196 · `starPattern` 197 · `makeStars` 198 · `drawSpace` 230 · `MOON` 249 · `moonCanvas` 254 · `moonBiome` 256 · `MOON_BIOME_NAME` 257 · `paintMoon` 262 · `SUN` 368 · `sunCanvas` 372 · `paintSun` 374 · `sunPos` 403 · `overSun` 407 · `VULCAN` 413 · `vulcanCanvas` 420 · `vulcanGlow` 421 · `vulcanBiome` 422 · `VB` 423 · `VULCAN_BIOME_NAME` 424 · `paintVulcan` 426 · `vulcanPos` 541 · `overVulcan` 546 · `vulcanBiomeAt` 550 · `drawVulcan` 560 · `WORLD_LOCK_ZOOM` 609 · `worldLockable` 610 · `overWorld` 611 · `drawSun` 615 · `moonBiomeAt` 643 · `moonPos` 652 · `drawMoon` 657 · `drawDiskLabel` 702 · `overMoon` 709 · `DRILL_ANIM` 716 · `CHIP` 720 · `drillEffort` 721 · `drillStroke` 726 · `drillJolt` 733 · `drawDrill` 734 · `WORKER` 769 · `drawWorkers` 770 · `crewPos` 795 · `drawCrew` 802 · `drawPuffs` 821 · `GEAR_STEPS` 835 · `gearFrames` 835 · `gearFrame` 836 · `drawSites` 846

## 18. `js/18-solar-system.js`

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
- line 996: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `SEEN_FROM` 748 · `drawVehicles` 749 · `TRAIN_LOOK` 795 · `drawTrain` 800 · `RES_COLOR` 846 · `drawYards` 848 · `shadowCache` 870 · `tintCache` 870 · `spriteShadow` 871 · `spriteTint` 880 · `drawPlane` 886 · `drawBridge` 908 · `badge` 933 · `drawTroops` 938 · `skyHide` 998 · `skyShift` 999 · `skyWorldPos` 1006 · `drawHomeInSky` 1012 · `drawForeignSky` 1020 · `foreignSkyClick` 1040 · `linkLayer` 1059 · `cachedLayer` 1060 · `mapIcons` 1072 · `iconSeen` 1072 · `mapIcon` 1073 · `render` 1086 · `render0` 1090 · `GROUND` 1293 · `ROCKS` 1295 · `drawDepositsDetail` 1296 · `sprawlOf` 1336 · `OWN_HEX` 1353 · `drawSettlementDetail` 1354 · `PIXEL` 1363 · `drawSettlementPixels` 1364 · `reachRing` 1385 · `drawReachPreview` 1391 · `drawHarvestPreview` 1406 · `drawSettlementHover` 1418 · `drawReachHover` 1433 · `drawVehicle` 1444 · `drawCountryLabels` 1488 · `nearestFrontier` 1540

## 19. `js/19-megaprojects-missiles.js`

The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles.

**Sections**

- line 6: the late game: the Dyson swarm, nuclear bombers, interplanetary missiles
- line 8: The Dyson swarm: a launch pad at home builds one enormous rocket (slowly, and at a huge price). Launched, it flies
- line 12: megaprojects: the Dyson swarm and the Alcubierre drive
- line 24: pausing, cancelling and dismantling a megaproject (round 30, part 4; owner's rules)
- line 156: the Alcubierre drive at work
- line 185: drawing the megaprojects
- line 416: nuclear bombers: from an airport, anywhere on this world; terribly expensive, and easy to shoot down
- line 499: interplanetary missiles: a silo on any world can strike any other world

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/19-megaprojects-missiles.js`: `DYSON` 11 · `MEGA` 18 · `megaOf` 22 · `megaFrac` 23 · `MEGA_BOOM` 29 · `megaPause` 30 · `megaResume` 31 · `megaBlowUp` 32 · `megaBringDown` 39 · `megaHome` 47 · `askMegaCancel` 51 · `megaChunk` 60 · `worldAnchor` 61 · `worldOrbitR` 62 · `dysonStage` 63 · `normalizeDyson` 65 · `megaPos` 71 · `megaShuttleBack` 78 · `startMega` 82 · `stepMega` 95 · `megaLaunch` 125 · `stepDyson` 142 · `dysonPower` 143 · `buildDysonRocket` 144 · `launchDyson` 145 · `buildWarp` 146 · `megaRunPos` 148 · `WARP` 160 · `warpFree` 161 · `me` 161 · `warpUsers` 162 · `stepWarpUsers` 164 · `warpPath` 178 · `drawDyson` 186 · `drawMegaBoom` 200 · `megaBlast` 210 · `drawSwarm` 238 · `drawWarp` 285 · `drawWarpDrive` 300 · `drawReceiverBeams` 375 · `drawReceiverGlow` 389 · `drawReceiverSkyBeams` 402 · `BOMBER` 417 · `bomberAirports` 418 · `sendBomber` 419 · `skyDanger` 432 · `stepBombers` 444 · `bomberPos` 465 · `drawBombers` 466 · `bombing` 491 · `setBombing` 492 · `IPBM` 500 · `ipbmSilos` 501 · `fireIPBM` 506 · `stepIPBMs` 521 · `drawIPBMs` 537

## 20. `js/20-worlds.js`

Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats.

**Sections**

- line 6: worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in"
- line 8: Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
- line 229: seeing another world
- line 250: colony ships: a ready rocket on a launch pad carries settlers and a kit to another world
- line 368: the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
- line 408: bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats)
- line 447: terraforming: a terraformer slowly turns the dust around it green (and so fit to live on)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/20-worlds.js`: `WORLDS` 10 · `WORLD` 19 · `worldData` 20 · `GAME_KEYS` 21 · `worldGenerated` 23 · `stashWorld` 24 · `useWorld` 32 · `shrinkOf` 46 · `onWorld` 48 · `forWorlds` 54 · `worldCap` 55 · `worldFarm` 56 · `genWorld` 58 · `stampCraters` 88 · `shrinkTerrain` 105 · `migrateShrink` 129 · `scatterDeposits` 199 · `PAL` 223 · `worldPal` 227 · `camOf` 230 · `viewWorld` 231 · `worldsWithYou` 248 · `COLONY` 251 · `colonyReady` 252 · `startColony` 264 · `pickColonySite` 273 · `sendColony` 291 · `bigColonyWhy` 293 · `launchColony` 301 · `stepColonyShips` 317 · `colonyShipPos` 357 · `TERRA` 370 · `planetTerra` 371 · `terraOf` 372 · `terraNeed` 379 · `poweredTerraformers` 380 · `greened` 385 · `stepPlanetTerraform` 386 · `terraPct` 407 · `bubble` 412 · `bubbleCluster` 425 · `drawDomes` 438 · `terraTimer` 448 · `stepTerraform` 449

## 21. `js/21-space.js`

Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card.

**Sections**

- line 6: space: rockets, hand flight, space stations and reusable rockets
- line 8: A launch pad with no rocket builds one at once for `iron`. Then it is fuelled: the domain's ice drills pump into
- line 21: launch missions (owner, 2026-12-02: no pad modes, one queue of missions)
- line 120: the orders (they work for the second player too)
- line 163: each pad's turn (from stepPads, on the pad's world)
- line 249: the game's own missions, every 5 s: megaproject loads, station supplies, supplies between worlds
- line 360: rocket factories (round 30, part 3)
- line 430: freight between worlds (owner, 2026-11-30; as missions since 2026-12-02)
- line 493: hand flight: real thrust, mass, gravity and air
- line 616: space stations
- line 626: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 755: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 866: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1105: the more advanced AI nations go to space too
- line 1183: drawing space
- line 1400: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1497: reusable rockets: four marks, each faster, bigger and with longer range
- line 1519: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `allPadsN` 49 · `shIdle` 55 · `reuseFree` 61 · `reuseBuildOk` 68 · `fabOff` 70 · `setRocketFabs` 71 · `reuseComing` 73 · `mqRecall` 77 · `padNeed` 89 · `mqName` 102 · `k10` 109 · `MQ_ICON` 110 · `mqIcon` 111 · `mqDetail` 112 · `missionAdd` 121 · `missionMove` 131 · `missionDrop` 148 · `mqKey` 155 · `mqGone` 157 · `padSlots` 164 · `missionStep` 174 · `shStart` 229 · `mqMoveAt` 237 · `mqRelocate` 238 · `mqAt` 250 · `stepMissions` 251 · `mqSkipped` 262 · `megaWorlds` 264 · `mqSyncMega` 271 · `mqGenSupply` 284 · `MQF` 300 · `techShare` 301 · `rocketSurplus` 303 · `shareNeed` 305 · `mqGenFreight` 321 · `mqStatus` 343 · `FAB` 366 · `FAB_NAME` 367 · `fabsOf` 368 · `fabState` 369 · `fabKinds` 371 · `padFree` 373 · `padWants` 375 · `fabCost` 377 · `fabWhy` 379 · `setFabKind` 384 · `fabMakeOne` 385 · `fabCancel` 386 · `stepFabs` 387 · `SH_SITS` 432 · `padTaken` 434 · `reachFrom` 436 · `fabHaulJob` 438 · `rocketBack` 450 · `stepPads` 455 · `launchRocket` 494 · `toggleEngine` 510 · `takeRocket` 517 · `gravityAt` 524 · `airAt` 530 · `rocketMass` 531 · `orbitOf` 532 · `stepFlight` 541 · `crashRocket` 579 · `endFlight` 586 · `flightStatus` 587 · `predictPath` 597 · `stationCap` 617 · `stationByN` 618 · `myStations` 619 · `circularStation` 621 · `STATION_ORDER` 627 · `orderStation` 628 · `orderPos` 638 · `stepStationOrders` 643 · `drawStationOrders` 656 · `drawStationHint` 660 · `makeStation` 672 · `stepOrbit` 686 · `incomingStation` 694 · `stationWants` 701 · `launchSupply` 712 · `stepSupplyRuns` 723 · `unloadStation` 733 · `expandStation` 740 · `supplyPos` 748 · `shuttlesOf` 760 · `buyShuttle` 761 · `stopPos` 772 · `worldBuildings` 778 · `worldCountry` 783 · `shortages` 785 · `worldTerritories` 789 · `fillScarce` 792 · `bestDelivery` 805 · `planShuttle` 828 · `shuttleLoadLeft` 865 · `shuttleAside` 868 · `shuttlePaid` 878 · `SETTLE` 883 · `settleLoad` 885 · `settleWhy` 899 · `settleShuttle` 908 · `askSettleGoods` 928 · `halfBox` 938 · `askSettleCustom` 939 · `stepShuttlesGround` 945 · `stepShuttlesAir` 1011 · `startLeg` 1077 · `shuttlePos` 1085 · `drawShuttlesHere` 1095 · `aiSpaceTimer` 1106 · `aiSpace` 1107 · `growOutpost` 1155 · `stepSpace` 1172 · `stationPeople` 1181 · `drawAtmosphere` 1184 · `drawDome` 1193 · `drawColonyShips` 1197 · `drawExhaust` 1204 · `drawFlights` 1211 · `drawMovingRocket` 1261 · `drawStations` 1271 · `stationSize` 1281 · `drawStation` 1283 · `drawPadRockets` 1338 · `NAV` 1407 · `navLeft` 1408 · `navCounting` 1409 · `navPos` 1412 · `navR` 1419 · `navName` 1420 · `navTrip` 1423 · `navList` 1432 · `navPick` 1443 · `navArrived` 1444 · `navHud` 1452 · `flightHud` 1470 · `SHUTTLE_MK` 1498 · `shMk` 1504 · `shCargo` 1505 · `shRange` 1507 · `canReachWorld` 1508 · `upgradeShuttle` 1509 · `PADINFO` 1520 · `MQD` 1520 · `padCard` 1521 · `mqBind` 1551 · `sheetModal` 1592 · `buildSheet` 1596 · `colonySheet` 1615 · `askColonyKind` 1627 · `fabCard` 1633 · `fillCard` 1655

## 22. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 269: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 367: the telescope (2026-12-01): what you can see beyond the solar system
- line 440: camera follow (lock onto a body)
- line 525: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `commandClick` 132 · `askAttack` 160 · `keys` 193 · `cancelAll` 237 · `goHome` 248 · `nextCountry` 255 · `askNewGame` 261 · `lastTouch` 270 · `fingers` 271 · `tch` 272 · `fingerMid` 273 · `liftFinger` 313 · `dropHeld` 325 · `lastTap` 333 · `touchTap` 334 · `enterBody` 345 · `clampCam` 353 · `SCOPES` 371 · `SCOPE_SEE` 372 · `scopeAt` 373 · `scopeLv` 373 · `scopeLevel` 374 · `keepInScope` 384 · `solarReach` 390 · `zoomFloor` 391 · `mapStage` 399 · `orbitZoom` 400 · `systemZoom` 401 · `toggleMapView` 402 · `panKeys` 420 · `followBody` 445 · `followMoon` 458 · `followVulcan` 459 · `followSun` 460 · `lockWorld` 463 · `flyToCountry` 472 · `stepCamAnim` 482 · `stopFollow` 491 · `nudgeCam` 499 · `nudgeScreen` 507 · `applyFollow` 512 · `LOSTVIEW` 528 · `LV` 529 · `viewingWorld` 530 · `stepLostView` 538 · `returnToMap` 546 · `saneCamera` 557

## 23. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 99: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 201: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 358: one of your buildings: tap it (in Command mode) to see it and act on it

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 34 · `setMode` 100 · `setCmd` 105 · `setTool` 115 · `confirmGhost` 144 · `domainCount` 156 · `shortLine` 162 · `updateConfirm` 172 · `buildOpen` 202 · `cmdOpen` 202 · `toggleBuildMenu` 203 · `toggleCmdMenu` 211 · `researchHtml` 217 · `bmKind` 239 · `BM_ICON` 240 · `bmFilterRow` 252 · `renderBuildMenu` 263 · `updateCmdMenu` 316 · `roadTouch` 361 · `y` 361 · `isConnected` 362 · `roadStop` 364 · `connectPlan` 375 · `connectToRoad` 404

## 24. `js/24-computing-cais.js`

Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel.

**Sections**

- line 6: computing: the central computer of each domain, its upgrades and data centers
- line 58: batteries: crafted (not placed). Spare power charges them, shortfalls drain them
- line 73: chip factories: silicon and a little gold into chips
- line 151: C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you
- line 262: the commands
- line 616: its panel: open the computer

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/24-computing-cais.js`: `COMP` 11 · `compOf` 20 · `dcCount` 21 · `compFx` 23 · `bestComputer` 30 · `needsComputer` 36 · `upgradeComputer` 41 · `researchPeople` 53 · `BATTERY` 59 · `CRAFTS` 60 · `craft` 64 · `CHIP_DEF` 77 · `chipSet` 78 · `compLvl` 79 · `setChipFabs` 81 · `chipHalt` 92 · `chipsWaiting` 101 · `stepChipFabs` 106 · `chipCard` 126 · `AICMD` 156 · `STRATS` 168 · `ACT_ALONE` 174 · `aiOfDomain` 175 · `aiState` 176 · `aiCompute` 178 · `aiCan` 183 · `aiLedger` 185 · `aiSpend` 190 · `aiNote` 196 · `fmtClock` 197 · `aiAsk` 199 · `aiSpotNear` 207 · `aiBuild` 218 · `aiTimer2` 233 · `stepAIs` 234 · `aiResearchBonus` 261 · `aiDoBuild` 263 · `AI_COLLECT` 292 · `aiCollectorSpot` 293 · `aiPruneCollectors` 315 · `aiDoGrid` 329 · `aiDoTrade` 336 · `aiDoLogistics` 364 · `aiRoadStretch` 375 · `aiRoadBlds` 376 · `roadScore` 386 · `aiDoRoads` 396 · `aiDoWarning` 441 · `GAMBIT` 460 · `gambitEdges` 461 · `aiDoGambit` 483 · `aiDoWar` 550 · `aiAmbush` 590 · `aiDoDiplo` 601 · `computerLines` 617 · `aiTab` 626 · `showAIPanel` 627

## 25. `js/25-sound.js`

Sound (the owner's recordings).

**Sections**

- line 6: sound: the owner's own recordings (sounds/*.mp3)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/25-sound.js`: `SND` 14 · `SND_ZOOM` 15 · `SND_KIND` 16 · `SND_LOOPS` 17 · `SND_LEVEL` 18 · `SND_NEAREST` 19 · `SND_WORKER1` 20 · `SND_FILES` 21 · `sndZoom` 22 · `sndLoopify` 24 · `sndInit` 35 · `toggleMute` 49 · `sndStartLoop` 56 · `sndStopLoop` 67 · `sndClash` 74 · `stepSound` 78 · `sndTalking` 117 · `sndTapBuilder` 118 · `sndBuilderSays` 132

## 26. `js/26-galaxy.js`

The galaxy (GAL).

**Sections**

- line 6: the galaxy (2026-12-01): ~1,000 stars round your solar system, made from the map's seed

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/26-galaxy.js`: `GAL` 14

## 27. `js/27-cutscenes.js`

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

## 28. `js/28-aliens.js`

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

## 29. `js/29-climate.js`

Climate, seasons, weather, disasters and events.

**Sections**

- line 6: climate, seasons, weather, natural disasters and events (2026-12-02)
- line 86: biomes (home, maps made from now on)
- line 157: weather
- line 298: what the climate does to your farms (worked out every second for each farm)
- line 339: the climate's step: every world, once a second
- line 369: natural disasters
- line 1169: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 1248: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1461: v97: the disasters drawn better (owner, 2026-12-07: "improve look of volcanos and other natural disasters")
- line 1724: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1737: the season badge in the top bar, and the forecast it opens
- line 1788: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `vegSowable` 155 · `WX` 162 · `WX_MAXLIFE` 177 · `WX_SPAWN` 179 · `wxMake` 182 · `oceanNear` 213 · `y` 213 · `terraFrac` 214 · `wxNow` 217 · `WXS` 228 · `WXG` 229 · `wxStepWorld` 230 · `envK` 273 · `wxCell` 281 · `wxVessel` 283 · `portFrozen` 292 · `SEASON_WHEAT` 301 · `seasonWheat` 302 · `climFxAt` 311 · `climFarm` 319 · `droughtK` 337 · `climTimer` 340 · `climTickAll` 341 · `nationWheat` 363 · `winterWar` 365 · `winterK` 367 · `DIS_NAME` 374 · `DIS_ICON` 376 · `NO_DMG` 379 · `quakeName` 380 · `disOn` 381 · `shielded` 382 · `solarDown` 383 · `climHit` 386 · `climWreck` 407 · `climHurtNations` 415 · `climNear` 431 · `climSpot` 438 · `disChoices` 454 · `disStep` 471 · `disGap` 484 · `scopeWarn` 486 · `disStart` 488 · `disTell` 536 · `disFocus` 537 · `disRun` 543 · `disStrike` 555 · `placeName` 598 · `windDir` 608 · `VOLC` 611 · `VKIND` 619 · `VNAMES` 625 · `VGEN` 626 · `VPART` 627 · `VROLE` 627 · `VR_CORE` 628 · `VR_CRATER` 628 · `volcGeom` 630 · `volcStamp` 637 · `volcGen` 678 · `volcanoes` 741 · `volcTileColor` 764 · `volcAll` 800 · `volcDeposits` 803 · `oceanNearR` 818 · `y` 818 · `volcDist` 819 · `volcStart` 821 · `volcFlow` 822 · `lavaTile` 845 · `COAST` 854 · `coastD` 855 · `floodStrike` 869 · `wallShield` 894 · `y` 894 · `flam` 896 · `fireStep` 904 · `burnOut` 936 · `fireTroops` 941 · `droughtCreep` 952 · `meteorHit` 966 · `stampCrater` 995 · `climScarRaw` 1008 · `climScar` 1009 · `climLand` 1010 · `climEdits` 1012 · `stampCraterQuiet` 1022 · `climFxExpire` 1024 · `quakeSpot` 1036 · `FAULTS` 1041 · `RUPT` 1048 · `quakeRupture` 1049 · `VBORN` 1099 · `quakeVolcano` 1100 · `faults` 1124 · `distToSeg` 1134 · `wxSevere` 1137 · `evStep` 1170 · `evRun` 1199 · `climResearchK` 1245 · `struck` 1246 · `CLMASK` 1250 · `climMasks` 1251 · `drawWorldRows` 1274 · `drawImgPart` 1285 · `CAP_EDGE` 1290 · `capEdge` 1291 · `drawWorldCap` 1305 · `CLIMV` 1319 · `drawClimateLayer` 1321 · `drawClimateLabels` 1342 · `WX_COL` 1355 · `drawWeather` 1357 · `drawRain` 1399 · `drawSnow` 1408 · `drawHurricane` 1417 · `drawTwister` 1433 · `drawBolt` 1453 · `onScr` 1463 · `drawVolcCones` 1468 · `drawEruption` 1502 · `drawLava` 1533 · `drawFire` 1557 · `drawFlood` 1586 · `drawQuake` 1615 · `shakeOn` 1636 · `quakeShake` 1637 · `drawMeteorIn` 1646 · `drawMeteorAfter` 1654 · `DRY_PAT` 1666 · `drawDrought` 1667 · `drawDisasters` 1684 · `drawAurora` 1709 · `PHONE_BAR` 1727 · `placeBadges` 1728 · `updateSeason` 1738 · `showForecast` 1754 · `portFrozenHere` 1784 · `dirWord` 1785 · `k` 1785 · `toggleClimateMap` 1786 · `climSaveObj` 1789 · `climLoadObj` 1793 · `sowSeason` 1810 · `carHalt` 1815 · `climRemote` 1822

## 30. `js/30-tutorial.js`

The tutorial.

**Sections**

- line 6: the tutorial: a guided tour, step by step

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/30-tutorial.js`: `TUT` 13 · `tutPic` 14 · `tutHome` 15 · `tutLook` 16 · `TUT_STEPS` 17 · `tutStart` 101 · `tutEnd` 107 · `tutShow` 111 · `tutAct` 129 · `tutFrame` 141

## 31. `js/31-notices-hud.js`

Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud).

**Sections**

- line 5: notifications and questions

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/31-notices-hud.js`: `NOTE_LIFE` 13 · `NOTE_FADE` 13 · `NOTE_KIND` 19 · `NOTE_LOOK` 20 · `noteSeen` 21 · `noteGone` 22 · `noteFade` 28 · `noteLast` 30 · `noteClock` 31 · `notify` 46 · `modalOpen` 99 · `showModal` 100 · `closeModal` 112 · `setPct` 118 · `setTroopPct` 122 · `toastTimer` 127 · `toast` 128 · `fmtCap` 135 · `RUNS_OUT` 140 · `uniWarn` 141 · `uniWarnAt` 141 · `warnMark` 142 · `updateHud` 148 · `updateHover` 267 · `WEAPON_RING` 344 · `drawMissiles` 345 · `drawBuildPreview` 484

## 32. `js/32-multiplayer.js`

Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS.

**Sections**

- line 5: multiplayer: two players, one world. The host's game runs the world; the friend's game shows it
- line 21: game codes: six letters and digits that say everything a friend's game needs
- line 45: the wire: PeerJS (or, for testing, two tabs of one browser)
- line 272: the waiting room
- line 291: starting a multiplayer game (from New map): host one, or join one with a code
- line 343: the host: snapshots out, orders in
- line 375: Rivals: two whole players
- line 733: the friend: lay the host's world over this one
- line 810: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/32-multiplayer.js`: `MP` 11 · `mpGuest` 14 · `mpRival` 15 · `SNAP_EVERY` 16 · `mpLink` 18 · `mpTestQ` 20 · `MP_ABC` 24 · `MP_MODES` 25 · `mpCodeSeed` 26 · `mpMakeCode` 31 · `mpReadCode` 39 · `mpLoadPeer` 47 · `LINK` 58 · `MP_NET` 59 · `mpPeerId` 60 · `mpOpen` 61 · `mpBusy` 63 · `mpSend` 67 · `mpOnData` 71 · `mpPeerOpts` 80 · `MP_NETERR` 86 · `mpUp` 88 · `mpWire` 93 · `mpDrop` 104 · `mpPeer` 114 · `mpDial` 156 · `mpWatch` 167 · `mpConnect` 194 · `mpAwake` 225 · `mpBanner` 232 · `mpLost` 240 · `mpStart` 249 · `mpCodeShown` 266 · `mpJoinScreen` 267 · `mpStatusText` 273 · `mpStatus` 274 · `mpWaitingRoom` 275 · `mpSetup` 292 · `mpHostSetup` 301 · `mpJoinSetup` 319 · `mpJoin` 330 · `mpHost` 337 · `mpSnapshot` 344 · `mpLiveSave` 358 · `MP_DROP` 359 · `mpClean` 360 · `mpLive` 361 · `mpHostTick` 367 · `RIV` 383 · `rivals` 384 · `runsOf` 385 · `eachRun` 386 · `aiRelease` 387 · `setTileTo` 395 · `mirrorBuildings` 407 · `rivDestroyed` 425 · `loseUnits` 433 · `myUnits` 437 · `realmSummary` 438 · `rivWorldMsg` 446 · `rivRealmMsg` 461 · `rivApplyRealm` 470 · `rivApplyWorld` 506 · `rivTick` 538 · `rivStart` 547 · `rivSyncWars` 575 · `rivOnWar` 584 · `RIV_HELD` 593 · `rivGiveBack` 594 · `rivOffer` 601 · `rivOnOffer` 615 · `rivOnAnswer` 635 · `mpOnMsg` 654 · `mpPickNation` 725 · `mpApply` 734 · `mpLight` 757 · `toGuestView` 782 · `MP_ORDERS` 812 · `MP_HOST_ONLY` 815 · `mpRef` 816 · `mpDeref` 826 · `MP_FN` 836 · `mpWrap` 837 · `mpRunCmd` 860

## 33. `js/33-tech-tree.js`

The in-game tech tree: choosing research (owner, 2026-12-03, v88).

**Sections**

- line 5: the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/33-tech-tree.js`: `TECH_BRANCH` 14 · `TT_BRANCHES` 26 · `TT_ERAS` 27 · `TECH_ICON` 30 · `techIcon` 36 · `TT` 44 · `TT_COLW` 45 · `TT_ROWH` 45 · `ttLayout` 47 · `ttState` 75 · `openTechTree` 82 · `closeTechTree` 111 · `ttRing` 113 · `ttNow` 114 · `SUGGEST_UNTIL` 125 · `ttSuggest` 126 · `ttDraw` 134 · `ttCard` 162 · `ttTick` 187 · `askResearch` 195

## 34. `js/34-raiders-events.js`

Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer.

**Sections**

- line 10: raider camps
- line 159: the early events (they join the climate's events: evStep picks one every 8 to 12 minutes)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/34-raiders-events.js`: `realmEra` 8 · `RAID` 15 · `raidMen` 26 · `raidOn` 27 · `raidSeq` 28 · `raidStep` 29 · `raidSpawn` 52 · `raidLook` 69 · `raidStrike` 70 · `raidCard` 98 · `raidBribe` 106 · `raidGarrison` 107 · `attackRaiders` 112 · `bribeRaiders` 131 · `raidTap` 138 · `drawRaiders` 144 · `earlyEvents` 161 · `weddingNation` 168 · `EARLY_EV` 172

## 35. `js/35-age-styles.js`

Settlements in the style of their age: six looks (ancient huts to space-age domes), each at four sizes, with houses to match.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/35-age-styles.js`: `AGE_STYLE` 11 · `AGE_STYLE_NAME` 12 · `AGE_PAL` 14 · `ageOf` 22 · `nationEra` 23 · `ASH` 25 · `ageHouse` 27 · `ageLandmark` 66 · `ageShapes` 93 · `AGE_RAS_ASKED` 108 · `ageSprite` 109 · `ageSpriteFor` 121 · `agePixel` 126 · `newAgeNote` 131

## 36. `js/36-protectorates-diplomacy.js`

More diplomacy: defence pacts, guarantees, embargoes, technology exchange, gifts, denouncing, reparations, demands both ways, and protectorates.

**Sections**

- line 8: new treaties (they join TREATY, so they show as chips, lapse and renew like the others)
- line 61: pacts at war time: called by callAllies(victim, attacker) wherever a war starts
- line 94: denouncing, gifts, technology exchange, reparations
- line 148: demands (both ways)
- line 243: protectorates
- line 353: calls for aid (owner's rules): the first two times a protectorate asks during a war you may wait (it
- line 402: agreeing a protectorate
- line 443: the panel: a row of extra buttons, and what each one does (dipAction routes here)
- line 587: between the two human players in Rivals (v92; owner: "yes" to protectorates there too)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/36-protectorates-diplomacy.js`: `PROT_OP` 12 · `PROT_POWER` 12 · `sidePower` 15 · `powerRatio` 20 · `B` 20 · `popularity` 22 · `aiTreatyMore` 28 · `signTreatyMore` 48 · `tradeBanned` 54 · `pactBusy` 62 · `pactsCall` 63 · `denounce` 97 · `sendGift` 104 · `techsFor` 114 · `aiTechSwap` 115 · `doTechSwap` 124 · `aiPeaceRep` 130 · `doPeaceRep` 137 · `DEMANDS` 149 · `borderTown` 159 · `demandWhy` 166 · `settlementsOfN` 176 · `aiDemand` 178 · `doDemand` 185 · `aiDemandYou` 198 · `keptAway` 239 · `tradeOffWith` 240 · `backedOff` 241 · `LIMITS` 247 · `protList` 254 · `protWord` 255 · `protOf` 256 · `protsBy` 257 · `limText` 258 · `limCount` 259 · `protForbids` 261 · `protStart` 265 · `protEnd` 280 · `protIncome` 285 · `protStep` 286 · `protRebel` 320 · `protDefied` 333 · `protObey` 341 · `aidKey` 356 · `aidCheck` 357 · `aidAsk` 363 · `aidMenu` 374 · `doAid` 389 · `protWhy` 404 · `aiProtAccept` 413 · `protTermsFrom` 420 · `aiForceProt` 429 · `dipMoreHtml` 444 · `pickNation` 467 · `dipMore` 471 · `protLimFrom` 550 · `protLimStr` 551 · `protDialog` 553 · `ptTerms` 578 · `rivHuman` 592 · `rivProtOffer` 593 · `rivOnProtOffer` 599 · `rivOnProtAnswer` 608 · `rivProtEnd` 616 · `rivProtMsg` 618 · `rivAidAsk` 637 · `rivAidMenu` 644

## 37. `js/37-surrender.js`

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

## 38. `js/38-explore.js`

Exploring: the haze over the unknown, explorers, discovering nations, what telescopes show of other worlds.

**Sections**

- line 27: the explored map of one world (game.fog, kept per world)
- line 140: Explore: send a party at a spot in the haze
- line 197: the haze, drawn over the map
- line 244: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/38-explore.js`: `FOG` 13 · `HAZE_RGB` 25 · `fogNew` 29 · `fogOf` 30 · `fogOn` 31 · `fogTotal` 32 · `fogShare` 33 · `explored` 34 · `knownList` 36 · `isKnown` 37 · `discover` 38 · `fogMark` 46 · `fogReveal` 53 · `fogCheckDone` 61 · `fogCongrats` 71 · `fogDist` 80 · `fogNear` 100 · `fogNations` 111 · `fogSeeNations` 120 · `fogT` 130 · `fogNT` 130 · `fogTick` 131 · `exploreCost` 141 · `lineTiles` 143 · `explorePlan` 149 · `startExplore` 164 · `stepExplorer` 176 · `drawExplorers` 185 · `fogExpedition` 195 · `FOGC` 200 · `fogBlurred` 201 · `fogPicture` 210 · `drawFog` 233 · `fogSave` 245 · `FOG_LEGACY` 255 · `fogLoad` 256

## 39. `js/39-labs.js`

The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one).

**Sections**

- line 12: the labs
- line 105: the ready-made world
- line 204: starting a lab (from start(), instead of the tutorial and the welcome)
- line 223: the lab bar
- line 261: bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/39-labs.js`: `LAB_LIST` 18 · `LAB_ID_` 97 · `LAB` 98 · `labSpeed` 99 · `labBuildOK` 100 · `labCmdOK` 101 · `labUiOK` 102 · `labNo` 103 · `labTech` 106 · `labGrow` 112 · `labSettle` 120 · `labPlace` 122 · `labTroops` 138 · `labCars` 139 · `labNear` 140 · `labNearWar` 142 · `labMeet` 150 · `labMoods` 151 · `g_op` 152 · `labForts` 154 · `labSecond` 162 · `labDisaster` 189 · `labEvent` 195 · `labNextAge` 196 · `labStart` 205 · `labBar` 224 · `labMarks` 249 · `LABLOG` 262 · `labLog` 263 · `labClock` 264 · `labReport` 272 · `labBugDialog` 280 · `labBugSend` 287

## 40. `js/40-water.js`

Water and rocket fuel (v97): water on dry worlds, ice melters and water recyclers, the launch pads' own fuel stores and the haulers that fill them.

**Sections**

- line 67: the launch pads' own stores
- line 172: space stations drink too (they recycle most of it once you know Closed-loop Water Recycling)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/40-water.js`: `WT` 15 · `WET_ARIES` 19 · `worldWet` 20 · `drinks` 22 · `recyclersCover` 24 · `wDrv` 30 · `wDrvKey` 30 · `waterUse` 31 · `waterStep` 39 · `iceStep` 53 · `padStore` 68 · `padTopUp` 70 · `padFuelJob` 76 · `rocketWaterJob` 95 · `wSpots` 112 · `waterSpot` 113 · `waterArrive` 130 · `waterDropJob` 161 · `padStoreLine` 166 · `stationWater` 173 · `stationWaterWant` 184 · `waterCardLines` 186

## 41. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
