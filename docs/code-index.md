# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `js/01-config.js` | 487 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 2 | `js/02-helpers-sprites.js` | 1310 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 3 | `js/03-world-mapgen.js` | 399 | World state (the game object, tile arrays); map generation; wheat fields. |
| 4 | `js/04-territory.js` | 336 | Territory layers; your territories (split, merge, insignia, people, land, power, handing land over). |
| 5 | `js/05-nations.js` | 811 | Computer nations: claiming land, settling, arming; game modes; peace, alliances, research, training, thinking, raids and fire; their lives among themselves (borders, opinions, wars, alliances); their offers to you. |
| 6 | `js/06-diplomacy.js` | 695 | Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 7 | `js/07-trade.js` | 795 | Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders. |
| 8 | `js/08-roads-paths.js` | 1220 | Roads and walls (part 1: the network); tile path search (A*); goods kept on land; route finding (rail); tapping a road (lanes, delete); Connect to road. |
| 9 | `js/09-settlements-buildings.js` | 387 | Settlements and the land they hold; collectors; placing buildings and what a collector may claim; the stock each settlement holds. |
| 10 | `js/10-logistics-imports.js` | 733 | Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase. |
| 11 | `js/11-research.js` | 259 | Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line). |
| 12 | `js/12-bridges.js` | 394 | Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card. |
| 13 | `js/13-expand-military-walls.js` | 1183 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card). |
| 14 | `js/14-fleet-porters.js` | 1384 | The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane). |
| 15 | `js/15-raze.js` | 295 | Taking buildings down (Deconstruct and Abort); what the player has been like (the C.A.I.S. remembers); the questions before a building comes down. |
| 16 | `js/16-tick-save.js` | 632 | The simulation step (tick, tickAll); creative mode; saving and loading; victory (every rival beaten). |
| 17 | `js/17-render.js` | 860 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work. |
| 18 | `js/18-solar-system.js` | 1536 | The solar system: Aries, Zeus, Poseidon and their moons; the seed world; what you can lock onto; the sky seen from another world. |
| 19 | `js/19-megaprojects-missiles.js` | 555 | The late game: the Dyson swarm and the Alcubierre drive (megaprojects), nuclear bombers, interplanetary missiles. |
| 20 | `js/20-worlds.js` | 473 | Worlds: home, the Moon, Aries; swapping a world in and out; colony ships; terraforming; bubble habitats. |
| 21 | `js/21-space.js` | 1668 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets and their marks, nations in space, drawing space, the navigation menu, the launch pad card. |
| 22 | `js/22-input-camera.js` | 557 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map. |
| 23 | `js/23-hud-menus-cards.js` | 381 | The HUD: icons, Build and Command modes, the build menu, building cards. |
| 24 | `js/24-computing-cais.js` | 656 | Central computers; batteries; chip factories; the in-game AI (C.A.I.S.), its commands and panel. |
| 25 | `js/25-sound.js` | 147 | Sound (the owner's recordings). |
| 26 | `js/26-galaxy.js` | 818 | The galaxy (GAL). |
| 27 | `js/27-cutscenes.js` | 1414 | Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes. |
| 28 | `js/28-aliens.js` | 961 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 29 | `js/29-climate.js` | 1341 | Climate, seasons, weather, disasters and events. |
| 30 | `js/30-tutorial.js` | 158 | The tutorial. |
| 31 | `js/31-notices-hud.js` | 457 | Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud). |
| 32 | `js/32-multiplayer.js` | 859 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 33 | `js/33-tech-tree.js` | 190 | The in-game tech tree: choosing research (owner, 2026-12-03, v88). |
| 34 | `game.js` | 157 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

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
- line 1191: airless worlds: haulers in space gear

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/02-helpers-sprites.js`: `$` 8 · `TOUCH` 10 · `say` 11 · `clamp` 12 · `lerp` 13 · `mix` 14 · `mulberry32` 16 · `hash2` 24 · `vnoise` 30 · `fbm` 36 · `fmtTime` 41 · `fmtNum` 45 · `addCost` 46 · `MinHeap` 52 · `cot` 87 · `roof` 87 · `blk` 92 · `SHADOW` 97 · `SETTLE_ART` 98 · `ring` 108 · `ox` 108 · `star` 112 · `rot` 112 · `TSHADOW` 116 · `broadleaf` 118 · `chunk` 121 · `at` 127 · `fleck` 128 · `GREY` 129 · `PALE` 129 · `RUST` 130 · `DEEP` 130 · `SHAPES` 131 · `pix` 516 · `K` 527 · `SVG` 1226 · `SPR` 1226 · `DEP_SPRITE` 1241 · `DEP_RES` 1242 · `DEP_KINDS` 1243 · `DEP_COLOR` 1244 · `BLD_CODE` 1245 · `BLD_COLOR` 1247 · `bldVer` 1251 · `bldMaps` 1252 · `buildingAt` 1253 · `siteKey` 1264 · `siteArr` 1264 · `siteBlds` 1265 · `typeVer` 1273 · `byTypeArr` 1273 · `byTypeIdx` 1274 · `NO_BLDS` 1274 · `byType` 1275 · `byTypes` 1289 · `ladderSteps` 1297 · `RES_ICON` 1308 · `RESOURCES` 1309

## 3. `js/03-world-mapgen.js`

World state (the game object, tile arrays); map generation; wheat fields.

**Sections**

- line 6: world state
- line 110: map generation
- line 271: wheat fields: a farm turns the plain land around it into fields

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/03-world-mapgen.js`: `OCEAN` 8 · `GRASS` 8 · `BIOME_NAME` 9 · `BIOME_KEY` 10 · `params` 12 · `SHARED` 16 · `SAVE_KEY` 17 · `SAVE_V` 18 · `SAVED` 19 · `TAB_KEY` 23 · `TAB_ID` 23 · `tabLost` 25 · `tabOwnsSave` 26 · `SEED` 36 · `RESUME` 37 · `W` 38 · `H` 38 · `rng` 39 · `DIRS4` 40 · `DIRS8` 41 · `idx` 42 · `inb` 43 · `elev` 45 · `moist` 45 · `CLIM_NEW` 48 · `v` 48 · `VEG` 49 · `oceanDist` 50 · `iceT` 51 · `biome` 52 · `isLand` 53 · `DISK` 54 · `DISK_R0` 55 · `landmass` 56 · `owner` 57 · `depositOf` 58 · `building` 59 · `aiOf` 60 · `deposits` 61 · `seaLevel` 62 · `mtnLevel` 62 · `spawn` 63 · `capitalTile` 64 · `game` 66 · `frontier` 107 · `generateTerrain` 112 · `terrainFinish` 174 · `chooseSpawn` 211 · `growBlob` 232 · `addDeposit` 254 · `oilKnown` 263 · `uraniumKnown` 264 · `techKnown` 265 · `resKnown` 266 · `depVisible` 267 · `hasDep` 268 · `isField` 269 · `sowFields` 274 · `SOW_EVERY` 293 · `DESERT_WHEAT` 294 · `stepSowing` 295 · `unsowFields` 312 · `generateWorld` 319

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
- line 462: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 464: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 675: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-nations.js`: `NATION_COLORS` 6 · `NATION_FORMS` 7 · `nationName` 9 · `persDeck` 15 · `newMind` 16 · `spawnNations` 26 · `scanNationTiles` 71 · `recomputeNations` 79 · `nationAt` 90 · `KRW` 93 · `freeLand` 94 · `buildFronts` 96 · `aiClaim` 108 · `aiTake` 122 · `aiSpot` 162 · `MODES` 176 · `MODE` 183 · `modeName` 184 · `engage` 186 · `murderStart` 187 · `setGameMode` 188 · `modePicker` 200 · `provoke` 206 · `aiPeaceScore` 217 · `aiPeace` 221 · `aiAlly` 229 · `aiCompBoost` 248 · `aiResearch` 249 · `aiUnitCap` 264 · `aiTrain` 265 · `yourStrength` 272 · `aiThink` 273 · `touchesYou` 373 · `defenders` 382 · `takeDefenders` 385 · `stepRaid` 390 · `aiFire` 438 · `aiBorders` 467 · `aiGap` 467 · `pairKey` 468 · `scanAiBorders` 470 · `aiReach` 500 · `gapOf` 501 · `canReach` 502 · `borders` 503 · `news` 505 · `cares` 510 · `aiSeize` 512 · `aiBattles` 521 · `opTarget` 560 · `driftOpinions` 585 · `aiRelations` 594 · `aiOverseas` 654 · `offerTo` 676 · `resWord` 683 · `aiOffers` 684 · `stepNationsWorld` 798

## 6. `js/06-diplomacy.js`

Diplomacy: opinions between every pair of players, treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 92: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 217: surrender
- line 298: asking every nation at once
- line 379: what a nation needs (it asks only for these, and seldom)
- line 391: the diplomacy panel: click a nation
- line 540: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-diplomacy.js`: `opKey` 9 · `getOp` 10 · `addOp` 11 · `nameOf` 12 · `shortOf` 13 · `atWar` 15 · `PEACE_HOLD` 23 · `peaceHolds` 24 · `firedBeforePeace` 25 · `callOff` 28 · `setWar` 43 · `allianceOf` 48 · `allied` 49 · `ALLIANCE_NAMES` 50 · `makeAlliance` 51 · `joinAlliance` 58 · `styleAdd` 65 · `leaveAlliance` 66 · `callAllies` 76 · `TREATY` 95 · `treaty` 103 · `treatiesWith` 104 · `addTreaty` 105 · `fmtLeft` 109 · `warBegins` 111 · `breakTreaty` 116 · `fearOf` 126 · `warLosing` 128 · `nationWorth` 135 · `sweet` 142 · `aiTreaty` 144 · `signTreaty` 186 · `stepTreaties` 195 · `pactBoost` 210 · `nearYourLand` 212 · `termsValue` 219 · `aiSurrender` 226 · `doSurrender` 239 · `termsDraft` 267 · `surrenderDialog` 268 · `sendSurrender` 290 · `knownNations` 299 · `askAll` 301 · `askAllNow` 309 · `dipResult` 331 · `openDiplomacyAll` 335 · `renderDiplomacyAll` 342 · `aiNeeds` 380 · `dipOf` 392 · `dipDraft` 392 · `opWord` 393 · `openDiplomacy` 394 · `closeDiplomacy` 404 · `renderDiplomacy` 405 · `dipAction` 468 · `envoyTo` 531 · `goldFor` 544 · `withCounter` 545 · `showCounter` 584 · `replyLog` 613 · `COURIER` 614 · `courierAt` 616 · `courierText` 624 · `drawEnvoys` 630 · `stepEnvoys` 640 · `guardedAttack` 674 · `allianceRow` 681

## 7. `js/07-trade.js`

Trade: what goods are worth, shipments (goods and marching troops) between nations and you, gold, the market price, a nation weighing a deal, standing orders, the trade screen and its orders.

**Sections**

- line 5: trade: what things are worth to a nation
- line 29: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 231: spending gold: the market, rushing a building, hiring troops
- line 234: trade (round 30): one screen for the market and for trading with nations
- line 320: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 400: standing orders
- line 448: the trade screen
- line 547: the orders (multiplayer orders: plain data)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-trade.js`: `PRICE` 6 · `settlementLand` 8 · `settlementValue` 22 · `offerValue` 23 · `tradeEnd` 31 · `techOf` 45 · `tierSpeed` 46 · `legOf` 47 · `straightLeg` 48 · `polyLeg` 49 · `overland` 50 · `max` 50 · `shoreOf` 52 · `TP_G` 59 · `TP_FROM` 59 · `tradePath` 60 · `portOn` 95 · `QUAY_WAIT` 104 · `shipGoods` 105 · `nearestCoast` 160 · `stepShipments` 169 · `shipmentPos` 193 · `drawShipments` 201 · `goldOf` 232 · `MK_ORDER` 233 · `TRADE` 242 · `natHave` 254 · `natWant` 255 · `rarAt` 265 · `rarV` 265 · `rarity` 266 · `lowOf` 278 · `natLow` 279 · `mktAt` 282 · `mktV` 282 · `mktPrices` 283 · `mktPrice` 294 · `mktValue` 295 · `gouge` 297 · `natPrice` 304 · `natSide` 311 · `greedOf` 312 · `tradeC` 314 · `tradeNations` 318 · `aiConsider` 322 · `doTrade` 339 · `quoteFrom` 358 · `quoteDeal` 379 · `takeQuote` 385 · `standLabel` 404 · `addStanding` 409 · `cancelStanding` 414 · `stepStanding` 423 · `TR` 449 · `trOpen` 450 · `showTrade` 451 · `showMarket` 459 · `fmtG` 460 · `trDeal` 462 · `trDraw` 472 · `stepTradeUI` 545 · `tradePropose` 549 · `tradeAskAll` 578 · `rushCost` 601 · `rushSite` 608 · `MERC` 617 · `mercCost` 618 · `hireTroops` 619 · `cardOf` 630 · `CARD_HELD` 630 · `refreshCard` 631 · `showStationCard` 640 · `vesselBtn` 660 · `showBuildingCard` 667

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
- line 118: collectors: each works the deposit tiles within its reach
- line 223: buildings
- line 233: a resource building only goes where it has something to harvest
- line 294: where the goods are: each settlement holds a share of its domain's stock

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-settlements-buildings.js`: `servStamp` 6 · `servD` 6 · `servN` 7 · `landVer` 11 · `landKey` 11 · `sideOf` 12 · `terrSpeed` 14 · `offTime` 16 · `landCapAt` 25 · `isServed` 26 · `reachOffs` 28 · `reachOf` 29 · `eachInReach` 38 · `recomputeLand` 47 · `settlementCap` 89 · `levelOfCap` 95 · `settlementLevel` 101 · `hpOf` 103 · `isRuin` 105 · `settlementGain` 107 · `HARVESTS` 119 · `harvStamp` 121 · `harvD` 121 · `harvN` 122 · `stampWorld` 124 · `marksHere` 125 · `isHarvested` 126 · `harvestable` 128 · `recomputeHarvest` 132 · `harvestGain` 157 · `depFlats` 170 · `depositTiles` 171 · `recomputeBuildings` 183 · `isCoastal` 225 · `COLLECT_KINDS` 237 · `KIND_WORD` 238 · `claimedTile` 239 · `harvestWhy` 250 · `idleCollector` 282 · `drawIdleMarks` 283 · `INV` 300 · `invTimer` 301 · `settlementsOf` 302 · `invPull` 304 · `stepInventories` 328 · `invOf` 351 · `lootSettlement` 353 · `lootNation` 363 · `sourceSettlement` 377

## 10. `js/10-logistics-imports.js`

Logistics: stock per territory, links (sea, rail, air), goods and troops between your territories, shipping between worlds, imports, which way goods go, importing for a purchase.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 145: troops between your territories across the water
- line 428: shipping materials between worlds
- line 440: importing from your other territories on this world
- line 449: round 28: which way goods go between your territories
- line 592: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-logistics-imports.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 126 · `rescueQuay` 127 · `troopW` 149 · `amphibious` 150 · `troopLeg` 151 · `troopsAtQuay` 163 · `impArrive` 180 · `deliver` 195 · `outputShare` 208 · `LOAD_DRAG` 213 · `linkLoad` 214 · `carFull` 222 · `SCHED` 225 · `inboundTo` 227 · `loadAt` 231 · `topUp` 283 · `incomingTo` 299 · `graphCache` 314 · `graphStamp` 314 · `linkGraph` 315 · `routesTo` 329 · `dispatchSupplies` 343 · `finishSite` 397 · `cancelSite` 408 · `nearestCountryTo` 412 · `shipInId` 433 · `buildAuto` 433 · `worldGap` 434 · `rocketPorts` 435 · `hasAI` 439 · `importWay` 444 · `WAY` 457 · `fuelSec` 458 · `linkRuns` 465 · `wayMemo` 469 · `haulSecs` 471 · `legScore` 482 · `rideScore` 492 · `bestWay` 504 · `importPlan` 536 · `askImport` 547 · `importAndBuild` 558 · `sendImports` 571 · `sendBy` 579 · `buyImportPlan` 596 · `askBuyImport` 602 · `importAndBuy` 613 · `buyArrived` 624 · `shipInPlan` 639 · `askShipIn` 659 · `tryBuildShipped` 679 · `tryBuild` 698

## 11. `js/11-research.js`

Research: technologies and their costs, the university, fuel-burning techs, choosing research (the player's line).

**Sections**

- line 6: research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
- line 129: fuel: a domain with no oil can't use the techs that burn it
- line 212: choosing research (owner, 2026-12-03, v88): the player picks; a short line of what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-research.js`: `TECH` 9 · `isUnlocked` 10 · `techMigrate` 14 · `techCost` 20 · `UNI_GATE` 22 · `myUni` 25 · `uniPaidAt` 27 · `uniWorks` 28 · `anyUni` 29 · `UNI_COST` 35 · `TECH_N` 36 · `uniShare` 37 · `uniBillAt` 44 · `uniBillV` 44 · `uniBill` 45 · `perSec` 53 · `UNI_REOPEN` 59 · `UNI_TELL` 59 · `uniToldAt` 60 · `uniWheatK` 60 · `uniBonus` 61 · `setUniOn` 62 · `stepUniversity` 63 · `stepNationUni` 94 · `techSummary` 104 · `pickTech` 117 · `FUEL_TECHS` 131 · `techCache` 132 · `techIn` 133 · `empireOil` 148 · `unitTech` 149 · `treasury` 157 · `goldBoost` 158 · `researchTick` 163 · `researchPace` 191 · `completeTech` 194 · `RQ_MAX` 218 · `researchStarted` 219 · `RS_PING` 220 · `researchWhy` 222 · `chooseResearch` 236 · `unqueueResearch` 247 · `researchFrac` 258

## 12. `js/12-bridges.js`

Bridges: building one, one kind of traffic at a time, upgrades, roads over them, their card.

**Sections**

- line 5: bridges: a stone span over the water
- line 160: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-bridges.js`: `bridgeAt` 6 · `bridgeEnd` 7 · `bridgeCost` 8 · `bridgePlan` 11 · `railable` 36 · `lgArr` 39 · `lgKey` 39 · `lgMemo` 40 · `landGroup` 41 · `bridgeEndsOf` 60 · `addBridge` 61 · `buildBridge` 66 · `canBuild` 79 · `planFor` 99 · `totalCost` 103 · `missingFor` 109 · `shortfall` 114 · `linkedStock` 120 · `empireCap` 125 · `placeBuilding` 126 · `afterBuilt` 138 · `BRIDGE` 167 · `brMaps` 168 · `bridgeOf` 169 · `tileAtXY` 175 · `stepBridges` 176 · `shipKind` 193 · `canCross` 195 · `bridgeGate` 209 · `bridgeNear` 214 · `bridgeKey` 224 · `bridgeByKey` 225 · `bridgeUpCost` 226 · `bridgeRoaded` 227 · `bridgeRoadPlan` 229 · `brEndTile` 245 · `deckRoaded` 246 · `bridgeEndDone` 248 · `bridgeEndPlan` 255 · `bridgeEndName` 280 · `bridgeSel` 284 · `showBridgeCard` 285 · `bridgeConnect` 308 · `bridgeUpgrade` 333 · `bridgeClose` 343 · `bridgeGone` 353 · `roadToBridge` 378

## 13. `js/13-expand-military-walls.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids, moving troops between territories, gun ranges, the fighting withdrawal, mortars and missiles; walls part 2 (health, mending, upgrades, drawing, card).

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 279: military: bases train people into units; units march to fortresses; attacks are launched from
- line 340: moving troops between your territories
- line 431: guns: range
- line 461: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot
- line 503: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)
- line 741: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 814: mending
- line 917: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 1002: drawing: cracks, breaches, steel, guns
- line 1097: the wall's card: click anywhere on a wall

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/13-expand-military-walls.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 24 · `borderTileOf` 72 · `launchExpedition` 87 · `takeWheel` 152 · `nextVehicle` 158 · `canDriveOn` 166 · `stepExpedition` 169 · `driveStep` 178 · `settleSite` 214 · `settleExpedition` 227 · `arrive` 243 · `tileDist` 277 · `garrisons` 283 · `unitsIn` 284 · `totalUnits` 285 · `armyRoute` 294 · `garrisonsOf` 344 · `transferTroops` 345 · `arriveTroops` 371 · `stepTroopFlights` 387 · `drawTroopFlights` 403 · `showTransfer` 413 · `GUN_RANGE` 434 · `gunRange` 435 · `gunTechs` 436 · `gunMult` 437 · `techOfTile` 438 · `turretRange` 439 · `shellRange` 440 · `rangeEdge` 442 · `unitStats` 443 · `techFactor` 455 · `garrisonCap` 460 · `FALLBACK` 464 · `canFallBack` 465 · `fallBack` 466 · `setFallBack` 477 · `endAttack` 484 · `weaponOf` 504 · `weaponsOf` 505 · `silosOf` 506 · `setAiming` 507 · `pickWeapon` 514 · `tryIntercept` 521 · `yourMortars` 549 · `gunStep` 573 · `launchShot` 594 · `fireMissile` 598 · `removeBuilding` 614 · `everyone` 648 · `loseSettlement` 652 · `explode` 657 · `floatText` 715 · `nukeFallout` 718 · `wkey` 746 · `WALL_TECH` 747 · `wallTech` 748 · `wallDefTech` 749 · `WALLUP` 750 · `wallMax` 755 · `fortWalls` 756 · `fortHas` 757 · `fortMax` 758 · `stateOf` 759 · `wallState` 760 · `fortState` 761 · `STATE_WORD` 762 · `wallGroupOf` 764 · `damageWall` 769 · `damageFort` 781 · `wallAtTile` 789 · `siegeWalls` 795 · `wallsAfterWar` 807 · `repKey` 815 · `repairTargets` 816 · `isRuinedWater` 822 · `repNeed` 823 · `repStock` 824 · `carryEach` 825 · `atWarNow` 826 · `threatNear` 827 · `repTimer` 828 · `stepRepairs` 829 · `crewArrives` 871 · `repairHaulJob` 889 · `mendArrive` 905 · `upgradeCost` 918 · `buyWallUpgrade` 929 · `fortGuns` 940 · `wallAA` 956 · `segCross` 979 · `ironWallCross` 985 · `ironWallStep` 993 · `drawWallLine` 1003 · `drawWallFx` 1043 · `showWallCard` 1098 · `wallNear` 1124 · `fortPick` 1138 · `wallHint` 1155 · `cancelWall` 1165 · `colonyHint` 1167 · `fortNear` 1177

## 14. `js/14-fleet-porters.js`

The fleet: haulers, boats, trains and planes; Request porter; Request boat (train, plane).

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 668: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 811: round 30: Request boat (train, plane) at a port (station, airport)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-fleet-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 67 · `carRideRoute` 77 · `carGo` 106 · `carLoad` 123 · `carNextJob` 125 · `siteHaul` 240 · `helpersFor` 247 · `takeUpTo` 248 · `siteCheck` 254 · `siteArrived` 259 · `carArrive` 261 · `trainTier` 439 · `carRefit` 452 · `atHub` 462 · `tileOf` 498 · `stationNearSettlement` 499 · `viaLink` 504 · `loadSpeed` 560 · `LANE` 563 · `roadCap` 564 · `jam` 565 · `stepTraffic` 566 · `CAR_THINK_MS` 581 · `stepCars` 582 · `dropCarJob` 613 · `startDelivery` 627 · `carNeed` 634 · `buyVehicle` 639 · `carWord` 674 · `PORTER_WAY` 675 · `porterHop` 677 · `porterChoose` 693 · `porterPick` 713 · `PORTER_BY` 738 · `askPorter` 740 · `requestPorter` 755 · `porterGo` 765 · `porterArrive` 788 · `HUB_LINK` 815 · `VESSEL_WORD` 816 · `railNet` 818 · `vesselPlan` 824 · `requestVessel` 840 · `porterLands` 851 · `fleetSummary` 859 · `costText` 870 · `multCost` 871 · `orderUpgrade` 872 · `moveAlong` 879 · `sendArmy` 895 · `stepArmy` 901 · `armyArrives` 907 · `transferTimer` 918 · `militaryTick` 919 · `garRouteMemo` 962 · `garRouteSig` 963 · `graphSig` 966 · `garrisonRoute` 979 · `nationStats` 990 · `frontWith` 995 · `attackId` 1009 · `strikeReach` 1011 · `strikePlan` 1019 · `waterBetween` 1048 · `seaCrossing` 1056 · `launchAttack` 1079 · `stepAttack` 1131 · `defendTimer` 1203 · `autoDefend` 1204 · `WALL_OUT` 1284 · `beyondWall` 1285 · `wallGroups` 1335 · `wallTimer` 1343 · `wallGarrisons` 1344 · `nearestFrontierOwned` 1378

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
- line 316: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 357: saving
- line 599: every rival on this planet beaten: congratulations, and a word about what comes next

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-tick-save.js`: `netTimer` 8 · `landTimer` 8 · `tickAll` 10 · `totalPop` 24 · `tick` 25 · `DEBUG_RES` 317 · `toggleDebug` 318 · `debugOn` 324 · `debugOff` 339 · `noSave` 358 · `saveWarned` 359 · `slowFrames` 360 · `saveGame` 361 · `inHand` 381 · `worldSave` 382 · `greenRuns` 451 · `loadGame` 460 · `newGame` 592 · `WIN_LINES` 603 · `aggression` 613 · `winProgress` 617 · `checkVictory` 623

## 17. `js/17-render.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.

**Sections**

- line 6: terrain image
- line 84: camera + rendering
- line 146: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 193: outer space
- line 247: the moon
- line 366: the sun
- line 411: Vulcan: a lava hellscape between the sun and your world
- line 714: machines at work: rigs (and ice drills) hammer away, as in the original
- line 767: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 792: construction crews: scaffolding and builders at every site, a cloud of dust when it's done

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-render.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `SHALLOW` 10 · `DEEP_SEA` 10 · `GR_LO` 11 · `GR_HI` 11 · `DS_A` 12 · `DS_B` 12 · `MT_LO` 13 · `MT_HI` 13 · `FOREST_A` 14 · `FOREST_B` 14 · `tileColor` 15 · `paintTerrain` 60 · `px1` 71 · `repaintTile` 72 · `revealOil` 79 · `canvas` 86 · `ctx` 87 · `patchBeginPath` 91 · `setDashOff` 93 · `clipSeg` 95 · `cumCache` 105 · `tileCum` 106 · `cw` 114 · `ch` 114 · `cam` 117 · `setCamRot` 118 · `savedView` 119 · `resize` 121 · `toScreen` 127 · `toWorld` 131 · `drawWorldImage` 136 · `tileCenter` 143 · `fitZoom` 144 · `VIEW` 147 · `setView` 148 · `inView` 154 · `boxCache` 155 · `tilesBox` 156 · `ptsBox` 164 · `lineSeen` 172 · `skyFar` 173 · `pill` 174 · `STAR_TILE` 194 · `starCanvas` 195 · `starPattern` 196 · `makeStars` 197 · `drawSpace` 229 · `MOON` 248 · `moonCanvas` 253 · `moonBiome` 255 · `MOON_BIOME_NAME` 256 · `paintMoon` 261 · `SUN` 367 · `sunCanvas` 371 · `paintSun` 373 · `sunPos` 402 · `overSun` 406 · `VULCAN` 412 · `vulcanCanvas` 419 · `vulcanGlow` 420 · `vulcanBiome` 421 · `VB` 422 · `VULCAN_BIOME_NAME` 423 · `paintVulcan` 425 · `vulcanPos` 540 · `overVulcan` 545 · `vulcanBiomeAt` 549 · `drawVulcan` 559 · `WORLD_LOCK_ZOOM` 608 · `worldLockable` 609 · `overWorld` 610 · `drawSun` 614 · `moonBiomeAt` 642 · `moonPos` 651 · `drawMoon` 656 · `drawDiskLabel` 701 · `overMoon` 708 · `DRILL_ANIM` 715 · `CHIP` 719 · `drillEffort` 720 · `drillStroke` 725 · `drillJolt` 732 · `drawDrill` 733 · `WORKER` 768 · `drawWorkers` 769 · `crewPos` 794 · `drawCrew` 801 · `drawPuffs` 820 · `GEAR_STEPS` 834 · `gearFrames` 834 · `gearFrame` 835 · `drawSites` 845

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
- line 989: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `drawVehicles` 745 · `TRAIN_LOOK` 788 · `drawTrain` 793 · `RES_COLOR` 839 · `drawYards` 841 · `shadowCache` 863 · `tintCache` 863 · `spriteShadow` 864 · `spriteTint` 873 · `drawPlane` 879 · `drawBridge` 901 · `badge` 926 · `drawTroops` 931 · `skyHide` 991 · `skyShift` 992 · `skyWorldPos` 999 · `drawHomeInSky` 1005 · `drawForeignSky` 1013 · `foreignSkyClick` 1033 · `linkLayer` 1052 · `cachedLayer` 1053 · `mapIcons` 1065 · `iconSeen` 1065 · `mapIcon` 1066 · `render` 1079 · `render0` 1083 · `GROUND` 1283 · `ROCKS` 1285 · `drawDepositsDetail` 1286 · `sprawlOf` 1326 · `OWN_HEX` 1343 · `drawSettlementDetail` 1344 · `PIXEL` 1352 · `drawSettlementPixels` 1353 · `reachRing` 1374 · `drawReachPreview` 1380 · `drawHarvestPreview` 1395 · `drawSettlementHover` 1407 · `drawReachHover` 1422 · `drawVehicle` 1433 · `drawCountryLabels` 1477 · `nearestFrontier` 1528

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
- line 491: hand flight: real thrust, mass, gravity and air
- line 614: space stations
- line 624: ordering a station from a launch pad's card: its fuelled rocket flies itself up and becomes a station
- line 752: reusable rockets: big interplanetary freighters (and station supply on the way)
- line 863: round 29: a reusable rocket you've paused: let a one-way rocket use the pad, or settle with it
- line 1102: the more advanced AI nations go to space too
- line 1179: drawing space
- line 1396: the navigation menu for hand flight (round 30, part 5; owner's rules)
- line 1493: reusable rockets: four marks, each faster, bigger and with longer range
- line 1515: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `allPadsN` 49 · `shIdle` 55 · `reuseFree` 61 · `reuseBuildOk` 68 · `fabOff` 70 · `setRocketFabs` 71 · `reuseComing` 73 · `mqRecall` 77 · `padNeed` 89 · `mqName` 102 · `k10` 109 · `MQ_ICON` 110 · `mqIcon` 111 · `mqDetail` 112 · `missionAdd` 121 · `missionMove` 131 · `missionDrop` 148 · `mqKey` 155 · `mqGone` 157 · `padSlots` 164 · `missionStep` 174 · `shStart` 229 · `mqMoveAt` 237 · `mqRelocate` 238 · `mqAt` 250 · `stepMissions` 251 · `mqSkipped` 262 · `megaWorlds` 264 · `mqSyncMega` 271 · `mqGenSupply` 284 · `MQF` 300 · `techShare` 301 · `rocketSurplus` 303 · `shareNeed` 305 · `mqGenFreight` 321 · `mqStatus` 343 · `FAB` 366 · `FAB_NAME` 367 · `fabsOf` 368 · `fabState` 369 · `fabKinds` 371 · `padFree` 373 · `padWants` 375 · `fabCost` 377 · `fabWhy` 379 · `setFabKind` 384 · `fabMakeOne` 385 · `fabCancel` 386 · `stepFabs` 387 · `SH_SITS` 432 · `padTaken` 434 · `reachFrom` 436 · `fabHaulJob` 438 · `rocketBack` 450 · `stepPads` 455 · `launchRocket` 492 · `toggleEngine` 508 · `takeRocket` 515 · `gravityAt` 522 · `airAt` 528 · `rocketMass` 529 · `orbitOf` 530 · `stepFlight` 539 · `crashRocket` 577 · `endFlight` 584 · `flightStatus` 585 · `predictPath` 595 · `stationCap` 615 · `stationByN` 616 · `myStations` 617 · `circularStation` 619 · `STATION_ORDER` 625 · `orderStation` 626 · `orderPos` 636 · `stepStationOrders` 641 · `drawStationOrders` 654 · `drawStationHint` 658 · `makeStation` 670 · `stepOrbit` 684 · `incomingStation` 692 · `stationWants` 699 · `launchSupply` 709 · `stepSupplyRuns` 720 · `unloadStation` 730 · `expandStation` 737 · `supplyPos` 745 · `shuttlesOf` 757 · `buyShuttle` 758 · `stopPos` 769 · `worldBuildings` 775 · `worldCountry` 780 · `shortages` 782 · `worldTerritories` 786 · `fillScarce` 789 · `bestDelivery` 802 · `planShuttle` 825 · `shuttleLoadLeft` 862 · `shuttleAside` 865 · `shuttlePaid` 875 · `SETTLE` 880 · `settleLoad` 882 · `settleWhy` 896 · `settleShuttle` 905 · `askSettleGoods` 925 · `halfBox` 935 · `askSettleCustom` 936 · `stepShuttlesGround` 942 · `stepShuttlesAir` 1008 · `startLeg` 1074 · `shuttlePos` 1082 · `drawShuttlesHere` 1092 · `aiSpaceTimer` 1103 · `aiSpace` 1104 · `growOutpost` 1151 · `stepSpace` 1168 · `stationPeople` 1177 · `drawAtmosphere` 1180 · `drawDome` 1189 · `drawColonyShips` 1193 · `drawExhaust` 1200 · `drawFlights` 1207 · `drawMovingRocket` 1257 · `drawStations` 1267 · `stationSize` 1277 · `drawStation` 1279 · `drawPadRockets` 1334 · `NAV` 1403 · `navLeft` 1404 · `navCounting` 1405 · `navPos` 1408 · `navR` 1415 · `navName` 1416 · `navTrip` 1419 · `navList` 1428 · `navPick` 1439 · `navArrived` 1440 · `navHud` 1448 · `flightHud` 1466 · `SHUTTLE_MK` 1494 · `shMk` 1500 · `shCargo` 1501 · `shRange` 1503 · `canReachWorld` 1504 · `upgradeShuttle` 1505 · `PADINFO` 1516 · `MQD` 1516 · `padCard` 1517 · `mqBind` 1546 · `sheetModal` 1587 · `buildSheet` 1591 · `colonySheet` 1610 · `askColonyKind` 1622 · `fabCard` 1628 · `fillCard` 1650

## 22. `js/22-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow; Return to map.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 265: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 363: the telescope (2026-12-01): what you can see beyond the solar system
- line 436: camera follow (lock onto a body)
- line 521: lost in space: a button to get back to your map

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `commandClick` 131 · `askAttack` 156 · `keys` 189 · `cancelAll` 233 · `goHome` 244 · `nextCountry` 251 · `askNewGame` 257 · `lastTouch` 266 · `fingers` 267 · `tch` 268 · `fingerMid` 269 · `liftFinger` 309 · `dropHeld` 321 · `lastTap` 329 · `touchTap` 330 · `enterBody` 341 · `clampCam` 349 · `SCOPES` 367 · `SCOPE_SEE` 368 · `scopeAt` 369 · `scopeLv` 369 · `scopeLevel` 370 · `keepInScope` 380 · `solarReach` 386 · `zoomFloor` 387 · `mapStage` 395 · `orbitZoom` 396 · `systemZoom` 397 · `toggleMapView` 398 · `panKeys` 416 · `followBody` 441 · `followMoon` 454 · `followVulcan` 455 · `followSun` 456 · `lockWorld` 459 · `flyToCountry` 468 · `stepCamAnim` 478 · `stopFollow` 487 · `nudgeCam` 495 · `nudgeScreen` 503 · `applyFollow` 508 · `LOSTVIEW` 524 · `LV` 525 · `viewingWorld` 526 · `stepLostView` 534 · `returnToMap` 542 · `saneCamera` 553

## 23. `js/23-hud-menus-cards.js`

The HUD: icons, Build and Command modes, the build menu, building cards.

**Sections**

- line 6: HUD
- line 99: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 198: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 320: one of your buildings: tap it (in Command mode) to see it and act on it

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 34 · `setMode` 100 · `setCmd` 105 · `setTool` 113 · `confirmGhost` 141 · `domainCount` 153 · `shortLine` 159 · `updateConfirm` 169 · `buildOpen` 199 · `cmdOpen` 199 · `toggleBuildMenu` 200 · `toggleCmdMenu` 206 · `researchHtml` 212 · `renderBuildMenu` 230 · `updateCmdMenu` 279 · `roadTouch` 323 · `y` 323 · `isConnected` 324 · `roadStop` 326 · `connectPlan` 337 · `connectToRoad` 366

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
- line 892: events: small stories, often with a choice (one every 8 to 12 minutes, after your first ten)
- line 968: drawing: snow, autumn, the climate map, the weather, the disasters
- line 1232: the top bar's badges (season, Whatchamacallit, Kraal)
- line 1245: the season badge in the top bar, and the forecast it opens
- line 1296: saving

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `vegSowable` 155 · `WX` 162 · `WX_MAXLIFE` 177 · `WX_SPAWN` 179 · `wxMake` 182 · `oceanNear` 213 · `y` 213 · `terraFrac` 214 · `wxNow` 217 · `WXS` 228 · `WXG` 229 · `wxStepWorld` 230 · `envK` 273 · `wxCell` 281 · `wxVessel` 283 · `portFrozen` 292 · `SEASON_WHEAT` 301 · `seasonWheat` 302 · `climFxAt` 311 · `climFarm` 319 · `droughtK` 337 · `climTimer` 340 · `climTickAll` 341 · `nationWheat` 363 · `winterWar` 365 · `winterK` 367 · `DIS_NAME` 374 · `DIS_ICON` 376 · `NO_DMG` 379 · `quakeName` 380 · `disOn` 381 · `shielded` 382 · `solarDown` 383 · `climHit` 386 · `climWreck` 407 · `climHurtNations` 415 · `climNear` 431 · `climSpot` 438 · `disChoices` 454 · `disStep` 471 · `disGap` 484 · `scopeWarn` 486 · `disStart` 488 · `disTell` 536 · `disFocus` 537 · `disRun` 543 · `disStrike` 555 · `placeName` 596 · `windDir` 606 · `VOLC` 609 · `volcanoes` 610 · `oceanNearR` 629 · `y` 629 · `volcDist` 630 · `volcStart` 632 · `volcFlow` 633 · `lavaTile` 652 · `COAST` 661 · `coastD` 662 · `floodStrike` 676 · `wallShield` 701 · `y` 701 · `flam` 703 · `fireStep` 711 · `burnOut` 743 · `fireTroops` 748 · `droughtCreep` 759 · `meteorHit` 773 · `stampCrater` 801 · `climScarRaw` 814 · `climScar` 815 · `climLand` 816 · `climEdits` 818 · `stampCraterQuiet` 827 · `climFxExpire` 829 · `quakeSpot` 841 · `FAULTS` 846 · `faults` 847 · `distToSeg` 857 · `wxSevere` 860 · `evStep` 893 · `evRun` 920 · `climResearchK` 965 · `struck` 966 · `CLMASK` 970 · `climMasks` 971 · `drawWorldRows` 993 · `drawImgPart` 1004 · `drawWorldCap` 1009 · `CLIMV` 1025 · `drawClimateLayer` 1027 · `drawClimateLabels` 1048 · `WX_COL` 1061 · `drawWeather` 1063 · `drawRain` 1105 · `drawSnow` 1114 · `drawHurricane` 1123 · `drawTwister` 1137 · `drawBolt` 1146 · `drawDisasters` 1155 · `drawAurora` 1217 · `PHONE_BAR` 1235 · `placeBadges` 1236 · `updateSeason` 1246 · `showForecast` 1262 · `portFrozenHere` 1292 · `dirWord` 1293 · `k` 1293 · `toggleClimateMap` 1294 · `climSaveObj` 1297 · `climLoadObj` 1301 · `sowSeason` 1317 · `carHalt` 1322 · `climRemote` 1329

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

`js/31-notices-hud.js`: `NOTE_LIFE` 10 · `NOTE_QUIET` 10 · `noteSeen` 11 · `noteGone` 12 · `noteFade` 17 · `notify` 21 · `modalOpen` 65 · `showModal` 66 · `closeModal` 78 · `setPct` 84 · `setTroopPct` 88 · `toastTimer` 93 · `toast` 94 · `fmtCap` 101 · `updateHud` 102 · `updateHover` 203 · `WEAPON_RING` 280 · `drawMissiles` 281 · `drawBuildPreview` 420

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
- line 727: the friend: lay the host's world over this one
- line 803: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/32-multiplayer.js`: `MP` 11 · `mpGuest` 14 · `mpRival` 15 · `SNAP_EVERY` 16 · `mpLink` 18 · `mpTestQ` 20 · `MP_ABC` 24 · `MP_MODES` 25 · `mpCodeSeed` 26 · `mpMakeCode` 31 · `mpReadCode` 39 · `mpLoadPeer` 47 · `LINK` 58 · `MP_NET` 59 · `mpPeerId` 60 · `mpOpen` 61 · `mpBusy` 63 · `mpSend` 67 · `mpOnData` 71 · `mpPeerOpts` 80 · `MP_NETERR` 86 · `mpUp` 88 · `mpWire` 93 · `mpDrop` 104 · `mpPeer` 114 · `mpDial` 156 · `mpWatch` 167 · `mpConnect` 194 · `mpAwake` 225 · `mpBanner` 232 · `mpLost` 240 · `mpStart` 249 · `mpCodeShown` 266 · `mpJoinScreen` 267 · `mpStatusText` 273 · `mpStatus` 274 · `mpWaitingRoom` 275 · `mpSetup` 292 · `mpHostSetup` 301 · `mpJoinSetup` 319 · `mpJoin` 330 · `mpHost` 337 · `mpSnapshot` 344 · `mpLiveSave` 358 · `MP_DROP` 359 · `mpClean` 360 · `mpLive` 361 · `mpHostTick` 367 · `RIV` 383 · `rivals` 384 · `runsOf` 385 · `eachRun` 386 · `aiRelease` 387 · `setTileTo` 395 · `mirrorBuildings` 407 · `rivDestroyed` 425 · `loseUnits` 433 · `myUnits` 437 · `realmSummary` 438 · `rivWorldMsg` 446 · `rivRealmMsg` 461 · `rivApplyRealm` 470 · `rivApplyWorld` 506 · `rivTick` 538 · `rivStart` 547 · `rivSyncWars` 574 · `rivOnWar` 583 · `RIV_HELD` 592 · `rivGiveBack` 593 · `rivOffer` 600 · `rivOnOffer` 614 · `rivOnAnswer` 634 · `mpOnMsg` 653 · `mpPickNation` 719 · `mpApply` 728 · `mpLight` 751 · `toGuestView` 775 · `MP_ORDERS` 805 · `MP_HOST_ONLY` 808 · `mpRef` 809 · `mpDeref` 819 · `MP_FN` 829 · `mpWrap` 830 · `mpRunCmd` 853

## 33. `js/33-tech-tree.js`

The in-game tech tree: choosing research (owner, 2026-12-03, v88).

**Sections**

- line 5: the tech tree (v88): every technology in the game, left to right, as a circle with a picture and a name

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/33-tech-tree.js`: `TECH_BRANCH` 14 · `TT_BRANCHES` 26 · `TT_ERAS` 27 · `TECH_ICON` 30 · `techIcon` 36 · `TT` 44 · `TT_COLW` 45 · `TT_ROWH` 45 · `ttLayout` 47 · `ttState` 75 · `openTechTree` 82 · `closeTechTree` 110 · `ttRing` 112 · `ttNow` 113 · `ttDraw` 121 · `ttCard` 149 · `ttTick` 173 · `askResearch` 181

## 34. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
