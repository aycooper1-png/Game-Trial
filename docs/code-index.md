# Code index (generated)

Made by `node tools/code-index.mjs` from the code itself: do not edit by hand. Search this page for a name to find its file and line, or for a subject to find its section. Files are listed in the order `index.html` loads them; they all share one global scope. What each system does, and the rules around it, are in `docs/code-map.md`.

| # | File | Lines | What it holds |
|---|---|---|---|
| 1 | `js/01-config.js` | 488 | Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds). |
| 2 | `js/02-helpers-sprites.js` | 1311 | Small helpers; the sprites (every building, vehicle and unit drawn as SVG, then turned into images); space gear. |
| 3 | `js/03-world-mapgen.js` | 400 | World state (the game object, tile arrays); map generation; wheat fields. |
| 4 | `js/04-territory-nations.js` | 1195 | Territory layers; your territories (split, merge, insignia); computer nations claiming land; game modes; diplomacy opinions; what goods are worth; trade shipments; troops between territories. |
| 5 | `js/05-roads-paths-settlements.js` | 993 | Roads and walls (part 1); tile path search (A*); keeping goods on land; settlements and the land they hold; collectors. |
| 6 | `js/06-logistics.js` | 428 | Logistics: stock per territory, links (sea, rail, air), imports and consignments. |
| 7 | `js/07-research-buildings-imports.js` | 835 | Research and the university; fuel; gun ranges; buildings and sites; route finding; bridges (building one); imports between territories and worlds; which way goods go. |
| 8 | `js/08-expand-military.js` | 340 | Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids. |
| 9 | `js/09-fleet-raze-bridges-porters.js` | 2200 | The fleet (haulers, boats, trains, planes); taking buildings down; bridges (traffic, cards); play style; tapping roads; placement rules; victory; Return to map; Request porter and Request boat; the fighting withdrawal. |
| 10 | `js/10-tick-save-weapons.js` | 836 | The simulation step (tick, tickAll); creative mode; saving and loading; mortars and missiles. |
| 11 | `js/11-render-sky.js` | 714 | The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan. |
| 12 | `js/12-solar-system.js` | 989 | The solar system: the Sun, Aries, Zeus, Poseidon, moons; the seed world; what you can lock onto. |
| 13 | `js/13-megaprojects-missiles.js` | 556 | The late game: the Dyson swarm, nuclear bombers, interplanetary missiles. |
| 14 | `js/14-nations.js` | 356 | Computer nations: borders, opinions, wars, alliances, trade, offers to you. |
| 15 | `js/15-worlds.js` | 474 | Worlds: home, the Moon, Aries; swapping a world in and out. |
| 16 | `js/16-space.js` | 2188 | Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets, nations in space, drawing space; also machines, workers and building crews at work. |
| 17 | `js/17-input-camera.js` | 520 | Input: mouse, keys, touch; the telescope and zoom limits; camera follow. |
| 18 | `js/18-hud-menus-cards.js` | 567 | The HUD: top bar and bottom panel; Build and Command modes; the build menu; building cards; Connect to road. |
| 19 | `js/19-computing-cais.js` | 678 | Central computers; reusable rocket marks; batteries; chip factories; the in-game AI (C.A.I.S.) and its panel. |
| 20 | `js/20-stock-walls-trade-padcard.js` | 1260 | Settlement stock; walls part 2 (health, mending, upgrades, drawing, card); gold, trade, standing orders, the trade screen; the launch pad card. |
| 21 | `js/21-diplomacy.js` | 610 | Diplomacy part 2: treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers. |
| 22 | `js/22-sound.js` | 148 | Sound (the owner's recordings). |
| 23 | `js/23-galaxy.js` | 819 | The galaxy (GAL). |
| 24 | `js/24-cutscenes.js` | 974 | Cutscenes (creative mode, kings, aliens, galaxy, the opening). |
| 25 | `js/25-alien-scenes.js` | 447 | The alien encounters' scenes. |
| 26 | `js/26-aliens.js` | 962 | The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm. |
| 27 | `js/27-climate.js` | 1342 | Climate, seasons, weather, disasters and events. |
| 28 | `js/28-tutorial-notices.js` | 612 | The tutorial; notifications, toasts and questions (notify, toast, showModal). |
| 29 | `js/29-multiplayer.js` | 861 | Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS. |
| 30 | `game.js` | 156 | Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last. |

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

## 4. `js/04-territory-nations.js`

Territory layers; your territories (split, merge, insignia); computer nations claiming land; game modes; diplomacy opinions; what goods are worth; trade shipments; troops between territories.

**Sections**

- line 6: territory layers
- line 8: Two 1-px-per-tile layers: a flat tint for every owned tile, and the border
- line 34: each domain's insignia: a colour (its land on the map) and a sign (its flag)
- line 178: countries: every separate piece of your territory is a country with its own
- line 218: AI nations (v1: static civilizations in their own colours)
- line 305: AI nations, v2: they claim land, found settlements, arm themselves and guard their borders
- line 385: game modes: how the other nations play
- line 430: diplomacy: every pair of players (you are 'P', nations by id) has an opinion of each other (-100..100),
- line 515: trade: what things are worth to a nation
- line 539: trade shipments: what's traded between nations (and you) is carried, and arrives when it gets there
- line 670: moving troops between your territories

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/04-territory-nations.js`: `makeLayer` 12 · `markDirty` 19 · `flushLayer` 24 · `fillLayer` 29 · `borderLayer` 29 · `PIXEL_BORDER_BELOW` 30 · `COL` 31 · `DOMAIN_COLORS` 35 · `DOMAIN_SIGNS` 36 · `domHex` 50 · `hexRGB` 51 · `signGold` 52 · `flagSVG` 53 · `domCol` 57 · `domainRGB` 58 · `showInsignia` 64 · `NAME_MAX` 86 · `cleanName` 87 · `escAttr` 88 · `setInsignia` 89 · `flagKey` 98 · `paintTerr` 100 · `quietClaim` 128 · `claim` 129 · `tileCost` 162 · `resetTileStats` 164 · `addTileStats` 168 · `comp` 182 · `countryOf` 183 · `countryName` 184 · `TITLE_TIERS` 191 · `titleFor` 198 · `retitle` 205 · `NATION_COLORS` 219 · `NATION_FORMS` 220 · `nationName` 222 · `persDeck` 228 · `newMind` 229 · `spawnNations` 239 · `scanNationTiles` 284 · `recomputeNations` 292 · `nationAt` 303 · `KRW` 306 · `freeLand` 307 · `buildFronts` 309 · `aiClaim` 321 · `aiTake` 335 · `aiSpot` 375 · `MODES` 389 · `MODE` 396 · `modeName` 397 · `engage` 399 · `murderStart` 400 · `setGameMode` 401 · `modePicker` 413 · `provoke` 419 · `opKey` 433 · `getOp` 434 · `addOp` 435 · `nameOf` 436 · `shortOf` 437 · `atWar` 439 · `PEACE_HOLD` 447 · `peaceHolds` 448 · `firedBeforePeace` 449 · `callOff` 452 · `setWar` 467 · `allianceOf` 472 · `allied` 473 · `ALLIANCE_NAMES` 474 · `makeAlliance` 475 · `joinAlliance` 482 · `styleAdd` 489 · `leaveAlliance` 490 · `callAllies` 500 · `PRICE` 516 · `settlementLand` 518 · `settlementValue` 532 · `offerValue` 533 · `tradeEnd` 541 · `techOf` 555 · `tierSpeed` 556 · `legOf` 557 · `straightLeg` 558 · `polyLeg` 559 · `overland` 560 · `max` 560 · `shoreOf` 562 · `TP_G` 569 · `TP_FROM` 569 · `tradePath` 570 · `portOn` 605 · `QUAY_WAIT` 614 · `shipGoods` 615 · `garrisonsOf` 674 · `transferTroops` 675 · `arriveTroops` 701 · `stepTroopFlights` 717 · `drawTroopFlights` 733 · `showTransfer` 743 · `nearestCoast` 761 · `stepShipments` 770 · `shipmentPos` 794 · `drawShipments` 802 · `handOver` 833 · `nearestDomain` 840 · `aiPeaceScore` 846 · `aiPeace` 850 · `aiAlly` 858 · `aiCompBoost` 877 · `aiResearch` 878 · `aiUnitCap` 893 · `aiTrain` 894 · `yourStrength` 901 · `aiThink` 902 · `touchesYou` 1002 · `defenders` 1011 · `takeDefenders` 1014 · `stepRaid` 1019 · `aiFire` 1067 · `defenseAt` 1091 · `depBox` 1096 · `resBox` 1097 · `newPower` 1098 · `freePeople` 1101 · `newCountry` 1102 · `liveCountry` 1112 · `countryAt` 1117 · `activeCountry` 1118 · `mergeCountry` 1120 · `recomputeNetwork` 1133

## 5. `js/05-roads-paths-settlements.js`

Roads and walls (part 1); tile path search (A*); keeping goods on land; settlements and the land they hold; collectors.

**Sections**

- line 6: roads and walls
- line 28: A* over tiles (8 directions), with a cost for stepping onto each tile
- line 483: goods carried overland stay on land: a stretch that would cross water goes round it
- line 683: drawing
- line 776: settlements: the land holds the capacity, a settlement unlocks what's in its reach
- line 889: collectors: each works the deposit tiles within its reach

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/05-roads-paths-settlements.js`: `NET` 13 · `WBLK` 17 · `WSIDE` 17 · `WBLK_ANY` 18 · `WALL_SIDE` 19 · `DEFM` 20 · `roads` 21 · `roadsDirty` 21 · `roadWorks` 22 · `stepRoadWorks` 23 · `AS_G` 31 · `AS_STAMP` 31 · `asRun` 32 · `asExp` 32 · `D8` 33 · `HEAP_I` 36 · `HEAP_F` 36 · `AS_CS` 37 · `AS_CV` 37 · `D8X` 38 · `D8Y` 38 · `tilePath` 39 · `netCost` 97 · `wallLine` 108 · `smoothLine` 146 · `packLine` 179 · `unpackLine` 184 · `makeLine` 196 · `roadServe` 209 · `roadEnemy` 277 · `cutRoad` 279 · `buildRoads` 296 · `lastSettlements` 360 · `markNet` 362 · `wallSolid` 375 · `roadTiles` 386 · `wallSig` 387 · `wallBlocks` 388 · `wallBlocks0` 398 · `roadThroughWalls` 417 · `hSpeed` 427 · `crossesBlock` 429 · `markDefense` 434 · `defenseMult` 452 · `netGraph` 454 · `wet` 484 · `crossesWater` 485 · `landWayCache` 490 · `longWayCache` 490 · `landWay` 492 · `keepOnLand` 531 · `lgCache` 550 · `landOf` 551 · `tileAt` 559 · `sameLand` 560 · `carLand` 561 · `carReach` 562 · `findRoute` 563 · `findRoute0` 567 · `roadTier` 668 · `boatTier` 669 · `haulProf` 671 · `troopProf` 676 · `roadLook` 684 · `traceLine` 689 · `drawRoadWorks` 709 · `drawRoads` 736 · `servStamp` 777 · `servD` 777 · `servN` 778 · `landVer` 782 · `landKey` 782 · `sideOf` 783 · `terrSpeed` 785 · `offTime` 787 · `landCapAt` 796 · `isServed` 797 · `reachOffs` 799 · `reachOf` 800 · `eachInReach` 809 · `recomputeLand` 818 · `settlementCap` 860 · `levelOfCap` 866 · `settlementLevel` 872 · `hpOf` 874 · `isRuin` 876 · `settlementGain` 878 · `HARVESTS` 890 · `harvStamp` 892 · `harvD` 892 · `harvN` 893 · `stampWorld` 895 · `marksHere` 896 · `isHarvested` 897 · `harvestable` 899 · `recomputeHarvest` 903 · `harvestGain` 928 · `depFlats` 941 · `depositTiles` 942 · `recomputeBuildings` 954

## 6. `js/06-logistics.js`

Logistics: stock per territory, links (sea, rail, air), imports and consignments.

**Sections**

- line 6: logistics: every domain keeps its own (hidden) stock. Links join domains: sea routes, rail and air
- line 65: goods sent between your territories
- line 145: troops between your territories across the water

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/06-logistics.js`: `CARGO_RES` 11 · `emptyBox` 12 · `boxSum` 13 · `underway` 14 · `LINK_FLEET` 16 · `rideSpeed` 17 · `linkStats` 18 · `unloadAt` 26 · `intraArrive` 39 · `toYard` 50 · `yardDone` 55 · `linkByEnds` 70 · `hasCarOn` 71 · `QUAY_MAX` 73 · `quayLoad` 74 · `sendConsignment` 76 · `boardLink` 100 · `tradeFromPort` 118 · `LINK_DEAD` 126 · `rescueQuay` 127 · `troopW` 149 · `amphibious` 150 · `troopLeg` 151 · `troopsAtQuay` 163 · `impArrive` 180 · `deliver` 195 · `outputShare` 208 · `LOAD_DRAG` 213 · `linkLoad` 214 · `carFull` 222 · `SCHED` 225 · `inboundTo` 227 · `loadAt` 231 · `topUp` 283 · `incomingTo` 299 · `graphCache` 314 · `graphStamp` 314 · `linkGraph` 315 · `routesTo` 329 · `dispatchSupplies` 343 · `finishSite` 397 · `cancelSite` 408 · `nearestCountryTo` 412

## 7. `js/07-research-buildings-imports.js`

Research and the university; fuel; gun ranges; buildings and sites; route finding; bridges (building one); imports between territories and worlds; which way goods go.

**Sections**

- line 6: research: one tech at a time, faster the more people you have (gold you mine speeds it up too).
- line 141: fuel: a domain with no oil can't use the techs that burn it
- line 175: guns: range
- line 234: route finding
- line 365: buildings
- line 375: bridges: a stone span over the water
- line 529: shipping materials between worlds
- line 541: importing from your other territories on this world
- line 550: round 28: which way goods go between your territories
- line 693: importing for something you hire or buy (troops at a base or fort, a hauler at a settlement)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/07-research-buildings-imports.js`: `TECH` 9 · `isUnlocked` 10 · `techMigrate` 14 · `techCost` 20 · `UNI_GATE` 22 · `myUni` 25 · `uniPaidAt` 27 · `uniWorks` 28 · `anyUni` 29 · `UNI_COST` 35 · `TECH_N` 36 · `uniShare` 37 · `uniBillAt` 44 · `uniBillV` 44 · `uniBill` 45 · `perSec` 53 · `UNI_REOPEN` 59 · `UNI_TELL` 59 · `uniToldAt` 60 · `uniWheatK` 60 · `uniBonus` 61 · `setUniOn` 62 · `stepUniversity` 63 · `stepNationUni` 94 · `techSummary` 104 · `resourceProfile` 115 · `pickTech` 125 · `playerTechScore` 137 · `FUEL_TECHS` 143 · `techCache` 144 · `techIn` 145 · `empireOil` 160 · `unitTech` 161 · `treasury` 169 · `goldBoost` 170 · `GUN_RANGE` 178 · `gunRange` 179 · `gunTechs` 180 · `gunMult` 181 · `techOfTile` 182 · `turretRange` 183 · `shellRange` 184 · `rangeEdge` 186 · `unitStats` 187 · `techFactor` 199 · `garrisonCap` 204 · `researchTick` 205 · `completeTech` 218 · `researchFrac` 232 · `gScore` 235 · `cameFrom` 235 · `seen` 236 · `closed` 236 · `stampN` 237 · `railPath` 240 · `seaPath` 286 · `straightPath` 322 · `linkKind` 328 · `LINK_NAME` 329 · `HUB_NAME` 330 · `planCache` 332 · `linkPlan` 333 · `isCoastal` 367 · `bridgeAt` 376 · `bridgeEnd` 377 · `bridgeCost` 378 · `bridgePlan` 381 · `railable` 406 · `lgArr` 409 · `lgKey` 409 · `lgMemo` 410 · `landGroup` 411 · `bridgeEndsOf` 430 · `addBridge` 431 · `buildBridge` 436 · `canBuild` 449 · `planFor` 469 · `totalCost` 473 · `missingFor` 479 · `shortfall` 484 · `linkedStock` 490 · `empireCap` 495 · `placeBuilding` 496 · `afterBuilt` 508 · `shipInId` 534 · `buildAuto` 534 · `worldGap` 535 · `rocketPorts` 536 · `hasAI` 540 · `importWay` 545 · `WAY` 558 · `fuelSec` 559 · `linkRuns` 566 · `wayMemo` 570 · `haulSecs` 572 · `legScore` 583 · `rideScore` 593 · `bestWay` 605 · `importPlan` 637 · `askImport` 648 · `importAndBuild` 659 · `sendImports` 672 · `sendBy` 680 · `buyImportPlan` 697 · `askBuyImport` 703 · `importAndBuy` 714 · `buyArrived` 725 · `shipInPlan` 740 · `askShipIn` 760 · `tryBuildShipped` 780 · `tryBuild` 799

## 8. `js/08-expand-military.js`

Expanding (pushes) and expeditions; the military: bases, forts, attacks, raids.

**Sections**

- line 6: pushes (left-click) and expeditions (right-click)
- line 279: military: bases train people into units; units march to fortresses; attacks are launched from

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/08-expand-military.js`: `pushId` 8 · `sendFrom` 10 · `startPush` 12 · `stepPush` 24 · `borderTileOf` 72 · `launchExpedition` 87 · `takeWheel` 152 · `nextVehicle` 158 · `canDriveOn` 166 · `stepExpedition` 169 · `driveStep` 178 · `settleSite` 214 · `settleExpedition` 227 · `arrive` 243 · `tileDist` 277 · `garrisons` 283 · `unitsIn` 284 · `totalUnits` 285 · `armyRoute` 294

## 9. `js/09-fleet-raze-bridges-porters.js`

The fleet (haulers, boats, trains, planes); taking buildings down; bridges (traffic, cards); play style; tapping roads; placement rules; victory; Return to map; Request porter and Request boat; the fighting withdrawal.

**Sections**

- line 6: the fleet: cars on the roads of each domain, boats on sea routes, planes between airports. You buy every one.
- line 669: taking buildings down: Deconstruct (a finished building) and Abort (one under construction)
- line 866: what the player has been like this game (the C.A.I.S. remembers, and says so)
- line 929: the questions before a building comes down
- line 958: tapping a road: Expand it (another lane, up to three) or Delete it
- line 1079: bridges: one kind of traffic at a time, troops first; upgrade, connect to the road, deconstruct
- line 1313: a resource building only goes where it has something to harvest
- line 1373: every rival on this planet beaten: congratulations, and a word about what comes next
- line 1406: lost in space: a button to get back to your map
- line 1442: calling a hauler to a settlement ("Request porter" on a settlement's card)
- line 1585: round 30: Request boat (train, plane) at a port (station, airport)
- line 2158: the fighting withdrawal (Artificial Intelligence): ranged troops back away while they shoot

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/09-fleet-raze-bridges-porters.js`: `FLEET` 11 · `carId` 12 · `airless` 14 · `tierOpen` 15 · `fleetTarget` 16 · `workTier` 18 · `vehKey` 26 · `vehCache` 26 · `scaledTier` 27 · `tierOf` 40 · `carProf` 41 · `nearestSettlement` 46 · `storeIn` 59 · `addCar` 67 · `carRideRoute` 77 · `carGo` 106 · `carLoad` 123 · `carNextJob` 125 · `siteHaul` 240 · `helpersFor` 247 · `takeUpTo` 248 · `siteCheck` 254 · `siteArrived` 259 · `carArrive` 261 · `trainTier` 439 · `carRefit` 452 · `atHub` 462 · `tileOf` 498 · `stationNearSettlement` 499 · `viaLink` 504 · `loadSpeed` 560 · `LANE` 563 · `roadCap` 564 · `jam` 565 · `stepTraffic` 566 · `CAR_THINK_MS` 581 · `stepCars` 582 · `dropCarJob` 613 · `startDelivery` 627 · `carNeed` 634 · `buyVehicle` 639 · `RAZE` 677 · `paidFor` 679 · `halfOf` 684 · `razeTime` 686 · `aiGuards` 691 · `razeRefund` 693 · `razeOrder` 703 · `stepRaze` 733 · `razeDone` 751 · `townGone` 764 · `razeTroops` 780 · `CRASH` 798 · `hubGone` 799 · `stepIdleFleet` 823 · `scrapPlane` 844 · `RLAND` 856 · `aiPowerAll` 857 · `landChance` 862 · `STYLE_RES` 869 · `stepStyle` 870 · `IMPORTANT_TECH` 879 · `playStyle` 880 · `AI_WARN` 895 · `aiVerdict` 908 · `aiSay` 916 · `aiRefuse` 917 · `askRaze` 930 · `askAbort` 952 · `ROAD_MAX_LANES` 963 · `roadSel` 964 · `roadNear` 965 · `roadPayer` 979 · `laneCost` 980 · `spurRef` 982 · `spurBy` 983 · `spurPaid` 984 · `showRoadCard` 985 · `roadExpand` 997 · `roadExpandAt` 1006 · `askRoadDelete` 1007 · `roadDelete` 1016 · `roadRebuild` 1034 · `drawRoadSel` 1039 · `drawBridgeSel` 1047 · `aiPruneRoads` 1055 · `altRoadLen` 1066 · `BRIDGE` 1086 · `brMaps` 1087 · `bridgeOf` 1088 · `tileAtXY` 1094 · `stepBridges` 1095 · `shipKind` 1112 · `canCross` 1114 · `bridgeGate` 1128 · `bridgeNear` 1133 · `bridgeKey` 1143 · `bridgeByKey` 1144 · `bridgeUpCost` 1145 · `bridgeRoaded` 1146 · `bridgeRoadPlan` 1148 · `brEndTile` 1164 · `deckRoaded` 1165 · `bridgeEndDone` 1167 · `bridgeEndPlan` 1174 · `bridgeEndName` 1199 · `bridgeSel` 1203 · `showBridgeCard` 1204 · `bridgeConnect` 1227 · `bridgeUpgrade` 1252 · `bridgeClose` 1262 · `bridgeGone` 1272 · `roadToBridge` 1297 · `COLLECT_KINDS` 1317 · `KIND_WORD` 1318 · `claimedTile` 1319 · `harvestWhy` 1330 · `idleCollector` 1362 · `drawIdleMarks` 1363 · `WIN_LINES` 1377 · `aggression` 1387 · `winProgress` 1391 · `checkVictory` 1397 · `LOSTVIEW` 1409 · `LV` 1410 · `viewingWorld` 1411 · `stepLostView` 1419 · `returnToMap` 1427 · `saneCamera` 1438 · `carWord` 1448 · `PORTER_WAY` 1449 · `porterHop` 1451 · `porterChoose` 1467 · `porterPick` 1487 · `PORTER_BY` 1512 · `askPorter` 1514 · `requestPorter` 1529 · `porterGo` 1539 · `porterArrive` 1562 · `HUB_LINK` 1589 · `VESSEL_WORD` 1590 · `railNet` 1592 · `vesselPlan` 1598 · `requestVessel` 1614 · `porterLands` 1625 · `fleetSummary` 1633 · `costText` 1644 · `multCost` 1645 · `orderUpgrade` 1646 · `moveAlong` 1653 · `sendArmy` 1669 · `stepArmy` 1675 · `armyArrives` 1681 · `transferTimer` 1692 · `militaryTick` 1693 · `garRouteMemo` 1736 · `garRouteSig` 1737 · `graphSig` 1740 · `garrisonRoute` 1753 · `nationStats` 1764 · `frontWith` 1769 · `attackId` 1783 · `strikeReach` 1785 · `strikePlan` 1793 · `waterBetween` 1822 · `seaCrossing` 1830 · `launchAttack` 1853 · `stepAttack` 1905 · `defendTimer` 1977 · `autoDefend` 1978 · `WALL_OUT` 2058 · `beyondWall` 2059 · `wallGroups` 2109 · `wallTimer` 2117 · `wallGarrisons` 2118 · `nearestFrontierOwned` 2152 · `FALLBACK` 2161 · `canFallBack` 2162 · `fallBack` 2163 · `setFallBack` 2174 · `endAttack` 2181

## 10. `js/10-tick-save-weapons.js`

The simulation step (tick, tickAll); creative mode; saving and loading; mortars and missiles.

**Sections**

- line 6: simulation tick
- line 316: debug ("Do not touch"): creative mode, every resource infinite. Turning it off starts a new map
- line 357: saving
- line 599: weapons: mortars (short range, quick) and missile silos (long range, slow, powered)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/10-tick-save-weapons.js`: `netTimer` 8 · `landTimer` 8 · `tickAll` 10 · `totalPop` 24 · `tick` 25 · `DEBUG_RES` 317 · `toggleDebug` 318 · `debugOn` 324 · `debugOff` 339 · `noSave` 358 · `saveWarned` 359 · `slowFrames` 360 · `saveGame` 361 · `inHand` 381 · `worldSave` 382 · `greenRuns` 451 · `loadGame` 460 · `newGame` 592 · `weaponOf` 600 · `weaponsOf` 601 · `silosOf` 602 · `setAiming` 603 · `pickWeapon` 610 · `tryIntercept` 617 · `yourMortars` 645 · `gunStep` 669 · `launchShot` 690 · `fireMissile` 694 · `removeBuilding` 710 · `everyone` 744 · `loseSettlement` 748 · `explode` 753 · `floatText` 811 · `nukeFallout` 814

## 11. `js/11-render-sky.js`

The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan.

**Sections**

- line 6: terrain image
- line 84: camera + rendering
- line 146: what the camera can see (world tiles): drawing skips lines that lie wholly outside it
- line 193: outer space
- line 247: the moon
- line 366: the sun
- line 411: Vulcan: a lava hellscape between the sun and your world

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/11-render-sky.js`: `terrainCanvas` 8 · `terrainCtx` 9 · `SHALLOW` 10 · `DEEP_SEA` 10 · `GR_LO` 11 · `GR_HI` 11 · `DS_A` 12 · `DS_B` 12 · `MT_LO` 13 · `MT_HI` 13 · `FOREST_A` 14 · `FOREST_B` 14 · `tileColor` 15 · `paintTerrain` 60 · `px1` 71 · `repaintTile` 72 · `revealOil` 79 · `canvas` 86 · `ctx` 87 · `patchBeginPath` 91 · `setDashOff` 93 · `clipSeg` 95 · `cumCache` 105 · `tileCum` 106 · `cw` 114 · `ch` 114 · `cam` 117 · `setCamRot` 118 · `savedView` 119 · `resize` 121 · `toScreen` 127 · `toWorld` 131 · `drawWorldImage` 136 · `tileCenter` 143 · `fitZoom` 144 · `VIEW` 147 · `setView` 148 · `inView` 154 · `boxCache` 155 · `tilesBox` 156 · `ptsBox` 164 · `lineSeen` 172 · `skyFar` 173 · `pill` 174 · `STAR_TILE` 194 · `starCanvas` 195 · `starPattern` 196 · `makeStars` 197 · `drawSpace` 229 · `MOON` 248 · `moonCanvas` 253 · `moonBiome` 255 · `MOON_BIOME_NAME` 256 · `paintMoon` 261 · `SUN` 367 · `sunCanvas` 371 · `paintSun` 373 · `sunPos` 402 · `overSun` 406 · `VULCAN` 412 · `vulcanCanvas` 419 · `vulcanGlow` 420 · `vulcanBiome` 421 · `VB` 422 · `VULCAN_BIOME_NAME` 423 · `paintVulcan` 425 · `vulcanPos` 540 · `overVulcan` 545 · `vulcanBiomeAt` 549 · `drawVulcan` 559 · `WORLD_LOCK_ZOOM` 608 · `worldLockable` 609 · `overWorld` 610 · `drawSun` 614 · `moonBiomeAt` 642 · `moonPos` 651 · `drawMoon` 656 · `drawDiskLabel` 701 · `overMoon` 708

## 12. `js/12-solar-system.js`

The solar system: the Sun, Aries, Zeus, Poseidon, moons; the seed world; what you can lock onto.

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

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/12-solar-system.js`: `BODY` 10 · `kepler` 11 · `makeBody` 12 · `genericPos` 31 · `genericBiomeAt` 37 · `paintBody` 47 · `paintAries` 75 · `ZEUS_STYLE` 136 · `POSEIDON_STYLE` 140 · `paintGasGiant` 144 · `paintHephaestus` 172 · `paintAthena` 191 · `paintHermes` 202 · `paintTriton` 225 · `paintAmphitrite` 238 · `hsl` 295 · `rgbStr` 300 · `hueName` 301 · `SYLLABLES` 306 · `makeName` 307 · `LIQUIDS` 314 · `MINOR_TYPES` 320 · `planetRecipe` 329 · `gasStyle` 371 · `paintRocky` 376 · `paintMinor` 432 · `SEED_PLANET` 491 · `GEN_MOON_IDS` 492 · `DRAW_ORDER` 522 · `drawBodyGeneric` 524 · `drawOuterBodies` 591 · `LOCKABLE` 596 · `LOCK` 612 · `bodyUnder` 614 · `drawLockHover` 624 · `COMP_SPR` 641 · `spriteOf` 642 · `drawSprite` 643 · `tracePath` 653 · `strokeRoute` 672 · `vehiclePos` 711 · `cargoBadge` 721 · `SHIP_SPRITE` 744 · `drawVehicles` 745 · `TRAIN_LOOK` 788 · `drawTrain` 793 · `RES_COLOR` 839 · `drawYards` 841 · `shadowCache` 863 · `tintCache` 863 · `spriteShadow` 864 · `spriteTint` 873 · `drawPlane` 879 · `drawBridge` 901 · `badge` 926 · `drawTroops` 931

## 13. `js/13-megaprojects-missiles.js`

The late game: the Dyson swarm, nuclear bombers, interplanetary missiles.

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

`js/13-megaprojects-missiles.js`: `DYSON` 11 · `MEGA` 18 · `megaOf` 22 · `megaFrac` 23 · `MEGA_BOOM` 29 · `megaPause` 30 · `megaResume` 31 · `megaBlowUp` 32 · `megaBringDown` 39 · `megaHome` 47 · `askMegaCancel` 51 · `megaChunk` 60 · `worldAnchor` 61 · `worldOrbitR` 62 · `dysonStage` 63 · `normalizeDyson` 65 · `megaPos` 71 · `megaShuttleBack` 78 · `startMega` 82 · `stepMega` 95 · `megaLaunch` 125 · `stepDyson` 142 · `dysonPower` 143 · `buildDysonRocket` 144 · `launchDyson` 145 · `buildWarp` 146 · `megaRunPos` 148 · `WARP` 160 · `warpFree` 161 · `me` 161 · `warpUsers` 162 · `stepWarpUsers` 164 · `warpPath` 178 · `drawDyson` 186 · `drawMegaBoom` 200 · `megaBlast` 210 · `drawSwarm` 238 · `drawWarp` 285 · `drawWarpDrive` 300 · `drawReceiverBeams` 375 · `drawReceiverGlow` 389 · `drawReceiverSkyBeams` 402 · `BOMBER` 417 · `bomberAirports` 418 · `sendBomber` 419 · `skyDanger` 432 · `stepBombers` 444 · `bomberPos` 465 · `drawBombers` 466 · `bombing` 491 · `setBombing` 492 · `IPBM` 500 · `ipbmSilos` 501 · `fireIPBM` 506 · `stepIPBMs` 521 · `drawIPBMs` 537

## 14. `js/14-nations.js`

Computer nations: borders, opinions, wars, alliances, trade, offers to you.

**Sections**

- line 6: the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you
- line 8: Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
- line 219: offers: a nation comes to you

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/14-nations.js`: `aiBorders` 11 · `aiGap` 11 · `pairKey` 12 · `scanAiBorders` 14 · `aiReach` 44 · `gapOf` 45 · `canReach` 46 · `borders` 47 · `news` 49 · `cares` 54 · `aiSeize` 56 · `aiBattles` 65 · `opTarget` 104 · `driftOpinions` 129 · `aiRelations` 138 · `aiOverseas` 198 · `offerTo` 220 · `resWord` 227 · `aiOffers` 228 · `stepNationsWorld` 342

## 15. `js/15-worlds.js`

Worlds: home, the Moon, Aries; swapping a world in and out.

**Sections**

- line 6: worlds: your home, the Moon and Aries. Each is a full map; the one on screen is "swapped in"
- line 8: Every per-world thing (the tile arrays, deposits, roads, domains, buildings, links, cars, troops...) lives in
- line 229: seeing another world
- line 250: colony ships: a ready rocket on a launch pad carries settlers and a kit to another world
- line 368: the whole planet: with enough powered terraformers, the entire world slowly greens. When it's done the
- line 408: bubble habitats (owner, 2026-11-30: the old glass domes became bubble habitats)
- line 447: terraforming: a terraformer slowly turns the dust around it green (and so fit to live on)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/15-worlds.js`: `WORLDS` 10 · `WORLD` 19 · `worldData` 20 · `GAME_KEYS` 21 · `worldGenerated` 23 · `stashWorld` 24 · `useWorld` 32 · `shrinkOf` 46 · `onWorld` 48 · `forWorlds` 54 · `worldCap` 55 · `worldFarm` 56 · `genWorld` 58 · `stampCraters` 88 · `shrinkTerrain` 105 · `migrateShrink` 129 · `scatterDeposits` 199 · `PAL` 223 · `worldPal` 227 · `camOf` 230 · `viewWorld` 231 · `worldsWithYou` 248 · `COLONY` 251 · `colonyReady` 252 · `startColony` 264 · `pickColonySite` 273 · `sendColony` 291 · `bigColonyWhy` 293 · `launchColony` 301 · `stepColonyShips` 317 · `colonyShipPos` 357 · `TERRA` 370 · `planetTerra` 371 · `terraOf` 372 · `terraNeed` 379 · `poweredTerraformers` 380 · `greened` 385 · `stepPlanetTerraform` 386 · `terraPct` 407 · `bubble` 412 · `bubbleCluster` 425 · `drawDomes` 438 · `terraTimer` 448 · `stepTerraform` 449

## 16. `js/16-space.js`

Space: launch missions, rocket factories, freight between worlds, hand flight, stations, reusable rockets, nations in space, drawing space; also machines, workers and building crews at work.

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
- line 1493: machines at work: rigs (and ice drills) hammer away, as in the original
- line 1546: people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back
- line 1571: construction crews: scaffolding and builders at every site, a cloud of dust when it's done
- line 1640: the sky from another world: on the Moon or Aries, zoom out and the Sun, your home world and the other

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/16-space.js`: `rocketState` 10 · `rocketCount` 11 · `stationCount` 11 · `padsOf` 12 · `padBusy` 14 · `ROCKET_OFF` 17 · `rocketCost` 18 · `megaByShuttle` 20 · `MQ` 34 · `mqLegacy` 35 · `SUN_AU` 36 · `mqAll` 37 · `mqWorlds` 38 · `mqOn` 39 · `mqSlot` 40 · `padNow` 41 · `padNext` 41 · `mqQueue` 42 · `mqById` 43 · `mqNeed` 44 · `mqReuseOk` 45 · `shDocked` 46 · `mqFront` 47 · `mqPadsAt` 48 · `mqPadsN` 48 · `allPadsN` 49 · `shIdle` 55 · `reuseFree` 61 · `reuseBuildOk` 68 · `fabOff` 70 · `setRocketFabs` 71 · `reuseComing` 73 · `mqRecall` 77 · `padNeed` 89 · `mqName` 102 · `k10` 109 · `MQ_ICON` 110 · `mqIcon` 111 · `mqDetail` 112 · `missionAdd` 121 · `missionMove` 131 · `missionDrop` 148 · `mqKey` 155 · `mqGone` 157 · `padSlots` 164 · `missionStep` 174 · `shStart` 229 · `mqMoveAt` 237 · `mqRelocate` 238 · `mqAt` 250 · `stepMissions` 251 · `mqSkipped` 262 · `megaWorlds` 264 · `mqSyncMega` 271 · `mqGenSupply` 284 · `MQF` 300 · `techShare` 301 · `rocketSurplus` 303 · `shareNeed` 305 · `mqGenFreight` 321 · `mqStatus` 343 · `FAB` 366 · `FAB_NAME` 367 · `fabsOf` 368 · `fabState` 369 · `fabKinds` 371 · `padFree` 373 · `padWants` 375 · `fabCost` 377 · `fabWhy` 379 · `setFabKind` 384 · `fabMakeOne` 385 · `fabCancel` 386 · `stepFabs` 387 · `SH_SITS` 432 · `padTaken` 434 · `reachFrom` 436 · `fabHaulJob` 438 · `rocketBack` 450 · `stepPads` 455 · `launchRocket` 492 · `toggleEngine` 508 · `takeRocket` 515 · `gravityAt` 522 · `airAt` 528 · `rocketMass` 529 · `orbitOf` 530 · `stepFlight` 539 · `crashRocket` 577 · `endFlight` 584 · `flightStatus` 585 · `predictPath` 595 · `stationCap` 615 · `stationByN` 616 · `myStations` 617 · `circularStation` 619 · `STATION_ORDER` 625 · `orderStation` 626 · `orderPos` 636 · `stepStationOrders` 641 · `drawStationOrders` 654 · `drawStationHint` 658 · `makeStation` 670 · `stepOrbit` 684 · `incomingStation` 692 · `stationWants` 699 · `launchSupply` 709 · `stepSupplyRuns` 720 · `unloadStation` 730 · `expandStation` 737 · `supplyPos` 745 · `shuttlesOf` 757 · `buyShuttle` 758 · `stopPos` 769 · `worldBuildings` 775 · `worldCountry` 780 · `shortages` 782 · `worldTerritories` 786 · `fillScarce` 789 · `bestDelivery` 802 · `planShuttle` 825 · `shuttleLoadLeft` 862 · `shuttleAside` 865 · `shuttlePaid` 875 · `SETTLE` 880 · `settleLoad` 882 · `settleWhy` 896 · `settleShuttle` 905 · `askSettleGoods` 925 · `halfBox` 935 · `askSettleCustom` 936 · `stepShuttlesGround` 942 · `stepShuttlesAir` 1008 · `startLeg` 1074 · `shuttlePos` 1082 · `drawShuttlesHere` 1092 · `aiSpaceTimer` 1103 · `aiSpace` 1104 · `growOutpost` 1151 · `stepSpace` 1168 · `stationPeople` 1177 · `drawAtmosphere` 1180 · `drawDome` 1189 · `drawColonyShips` 1193 · `drawExhaust` 1200 · `drawFlights` 1207 · `drawMovingRocket` 1257 · `drawStations` 1267 · `stationSize` 1277 · `drawStation` 1279 · `drawPadRockets` 1334 · `NAV` 1403 · `navLeft` 1404 · `navCounting` 1405 · `navPos` 1408 · `navR` 1415 · `navName` 1416 · `navTrip` 1419 · `navList` 1428 · `navPick` 1439 · `navArrived` 1440 · `navHud` 1448 · `flightHud` 1466 · `DRILL_ANIM` 1494 · `CHIP` 1498 · `drillEffort` 1499 · `drillStroke` 1504 · `drillJolt` 1511 · `drawDrill` 1512 · `WORKER` 1547 · `drawWorkers` 1548 · `crewPos` 1573 · `drawCrew` 1580 · `drawPuffs` 1599 · `GEAR_STEPS` 1613 · `gearFrames` 1613 · `gearFrame` 1614 · `drawSites` 1624 · `skyHide` 1642 · `skyShift` 1643 · `skyWorldPos` 1650 · `drawHomeInSky` 1656 · `drawForeignSky` 1664 · `foreignSkyClick` 1684 · `linkLayer` 1703 · `cachedLayer` 1704 · `mapIcons` 1716 · `iconSeen` 1716 · `mapIcon` 1717 · `render` 1730 · `render0` 1734 · `GROUND` 1934 · `ROCKS` 1936 · `drawDepositsDetail` 1937 · `sprawlOf` 1977 · `OWN_HEX` 1994 · `drawSettlementDetail` 1995 · `PIXEL` 2003 · `drawSettlementPixels` 2004 · `reachRing` 2025 · `drawReachPreview` 2031 · `drawHarvestPreview` 2046 · `drawSettlementHover` 2058 · `drawReachHover` 2073 · `drawVehicle` 2084 · `drawCountryLabels` 2128 · `nearestFrontier` 2179

## 17. `js/17-input-camera.js`

Input: mouse, keys, touch; the telescope and zoom limits; camera follow.

**Sections**

- line 6: input
- line 8: any drag pans (or, in build mode, drags the building you're placing) · plain clicks = actions
- line 264: touch: one finger pans (or drags the building you're placing), two pinch-zoom, a tap is a click
- line 362: the telescope (2026-12-01): what you can see beyond the solar system
- line 435: camera follow (lock onto a body)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/17-input-camera.js`: `mouse` 9 · `hoverTile` 11 · `tileAtScreen` 16 · `tx` 16 · `onGhost` 18 · `moveGhost` 24 · `moveGhostSoft` 51 · `clickAt` 62 · `commandClick` 131 · `askAttack` 156 · `keys` 189 · `cancelAll` 232 · `goHome` 243 · `nextCountry` 250 · `askNewGame` 256 · `lastTouch` 265 · `fingers` 266 · `tch` 267 · `fingerMid` 268 · `liftFinger` 308 · `dropHeld` 320 · `lastTap` 328 · `touchTap` 329 · `enterBody` 340 · `clampCam` 348 · `SCOPES` 366 · `SCOPE_SEE` 367 · `scopeAt` 368 · `scopeLv` 368 · `scopeLevel` 369 · `keepInScope` 379 · `solarReach` 385 · `zoomFloor` 386 · `mapStage` 394 · `orbitZoom` 395 · `systemZoom` 396 · `toggleMapView` 397 · `panKeys` 415 · `followBody` 440 · `followMoon` 453 · `followVulcan` 454 · `followSun` 455 · `lockWorld` 458 · `flyToCountry` 467 · `stepCamAnim` 477 · `stopFollow` 486 · `nudgeCam` 494 · `nudgeScreen` 502 · `applyFollow` 507

## 18. `js/18-hud-menus-cards.js`

The HUD: top bar and bottom panel; Build and Command modes; the build menu; building cards; Connect to road.

**Sections**

- line 6: HUD
- line 99: modes: Build (place buildings) and Command (expand, attack, expeditions, fire)
- line 198: the build menu: research in progress, and every building (locked ones show the tech they need)
- line 312: one of your buildings: tap it (in Command mode) to see it and act on it
- line 373: round 28: Connect to road, two ways

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/18-hud-menus-cards.js`: `iconFill` 8 · `CATEGORIES` 11 · `costHtml` 12 · `setAutoDefend` 15 · `setRecruit` 16 · `setWarhead` 17 · `shuttleUnload` 19 · `aiSet` 26 · `initUI` 34 · `setMode` 100 · `setCmd` 105 · `setTool` 113 · `confirmGhost` 141 · `domainCount` 153 · `shortLine` 159 · `updateConfirm` 169 · `buildOpen` 199 · `cmdOpen` 199 · `toggleBuildMenu` 200 · `toggleCmdMenu` 206 · `researchHtml` 212 · `renderBuildMenu` 222 · `updateCmdMenu` 271 · `roadTouch` 315 · `y` 315 · `isConnected` 316 · `roadStop` 318 · `connectPlan` 329 · `connectToRoad` 358 · `PICK_REACH` 377 · `besideRoad` 379 · `connectChoices` 385 · `askConnect` 396 · `pickTargets` 406 · `pickPlan` 424 · `PK` 434 · `startPick` 435 · `cancelPick` 440 · `pickAt` 442 · `confirmPick` 457 · `connectPick` 465 · `pickHint` 480 · `drawPick` 496 · `wallPlanMemo` 526 · `wallPlanCached` 527 · `wallPlan` 533 · `pickWallEnd` 544 · `buildWall` 555

## 19. `js/19-computing-cais.js`

Central computers; reusable rocket marks; batteries; chip factories; the in-game AI (C.A.I.S.) and its panel.

**Sections**

- line 6: computing: the central computer of each domain, its upgrades and data centers
- line 58: reusable rockets: four marks, each faster, bigger and with longer range
- line 80: batteries: crafted (not placed). Spare power charges them, shortfalls drain them
- line 95: chip factories: silicon and a little gold into chips
- line 173: C.A.I.S.: the AI a central computer becomes. It runs parts of its domain for you
- line 284: the commands
- line 638: its panel: open the computer

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/19-computing-cais.js`: `COMP` 11 · `compOf` 20 · `dcCount` 21 · `compFx` 23 · `bestComputer` 30 · `needsComputer` 36 · `upgradeComputer` 41 · `researchPeople` 53 · `SHUTTLE_MK` 59 · `shMk` 65 · `shCargo` 66 · `shRange` 68 · `canReachWorld` 69 · `upgradeShuttle` 70 · `BATTERY` 81 · `CRAFTS` 82 · `craft` 86 · `CHIP_DEF` 99 · `chipSet` 100 · `compLvl` 101 · `setChipFabs` 103 · `chipHalt` 114 · `chipsWaiting` 123 · `stepChipFabs` 128 · `chipCard` 148 · `AICMD` 178 · `STRATS` 190 · `ACT_ALONE` 196 · `aiOfDomain` 197 · `aiState` 198 · `aiCompute` 200 · `aiCan` 205 · `aiLedger` 207 · `aiSpend` 212 · `aiNote` 218 · `fmtClock` 219 · `aiAsk` 221 · `aiSpotNear` 229 · `aiBuild` 240 · `aiTimer2` 255 · `stepAIs` 256 · `aiResearchBonus` 283 · `aiDoBuild` 285 · `AI_COLLECT` 314 · `aiCollectorSpot` 315 · `aiPruneCollectors` 337 · `aiDoGrid` 351 · `aiDoTrade` 358 · `aiDoLogistics` 386 · `aiRoadStretch` 397 · `aiRoadBlds` 398 · `roadScore` 408 · `aiDoRoads` 418 · `aiDoWarning` 463 · `GAMBIT` 482 · `gambitEdges` 483 · `aiDoGambit` 505 · `aiDoWar` 572 · `aiAmbush` 612 · `aiDoDiplo` 623 · `computerLines` 639 · `aiTab` 648 · `showAIPanel` 649

## 20. `js/20-stock-walls-trade-padcard.js`

Settlement stock; walls part 2 (health, mending, upgrades, drawing, card); gold, trade, standing orders, the trade screen; the launch pad card.

**Sections**

- line 6: where the goods are: each settlement holds a share of its domain's stock
- line 100: walls, part 2: every stretch between two fortresses has its own health. Joined stretches are one wall for
- line 173: mending
- line 276: upgrades: bought for the whole wall at once (only the stretches that don't have it yet pay)
- line 361: drawing: cracks, breaches, steel, guns
- line 456: the wall's card: click anywhere on a wall
- line 542: spending gold: the market, rushing a building, hiring troops
- line 545: trade (round 30): one screen for the market and for trading with nations
- line 631: a nation weighs a deal: { accept, why } (and a counter-offer in gold when it would do it for more)
- line 711: standing orders
- line 759: the trade screen
- line 858: the orders (multiplayer orders: plain data)
- line 1106: the launch pad's card (owner, 2026-12-02): this pad's NOW and NEXT missions, the shared queue, three buttons

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/20-stock-walls-trade-padcard.js`: `INV` 12 · `invTimer` 13 · `settlementsOf` 14 · `invPull` 16 · `stepInventories` 40 · `invOf` 63 · `lootSettlement` 65 · `lootNation` 75 · `sourceSettlement` 89 · `wkey` 105 · `WALL_TECH` 106 · `wallTech` 107 · `wallDefTech` 108 · `WALLUP` 109 · `wallMax` 114 · `fortWalls` 115 · `fortHas` 116 · `fortMax` 117 · `stateOf` 118 · `wallState` 119 · `fortState` 120 · `STATE_WORD` 121 · `wallGroupOf` 123 · `damageWall` 128 · `damageFort` 140 · `wallAtTile` 148 · `siegeWalls` 154 · `wallsAfterWar` 166 · `repKey` 174 · `repairTargets` 175 · `isRuinedWater` 181 · `repNeed` 182 · `repStock` 183 · `carryEach` 184 · `atWarNow` 185 · `threatNear` 186 · `repTimer` 187 · `stepRepairs` 188 · `crewArrives` 230 · `repairHaulJob` 248 · `mendArrive` 264 · `upgradeCost` 277 · `buyWallUpgrade` 288 · `fortGuns` 299 · `wallAA` 315 · `segCross` 338 · `ironWallCross` 344 · `ironWallStep` 352 · `drawWallLine` 362 · `drawWallFx` 402 · `showWallCard` 457 · `wallNear` 483 · `fortPick` 497 · `wallHint` 514 · `cancelWall` 524 · `colonyHint` 526 · `fortNear` 536 · `goldOf` 543 · `MK_ORDER` 544 · `TRADE` 553 · `natHave` 565 · `natWant` 566 · `rarAt` 576 · `rarV` 576 · `rarity` 577 · `lowOf` 589 · `natLow` 590 · `mktAt` 593 · `mktV` 593 · `mktPrices` 594 · `mktPrice` 605 · `mktValue` 606 · `gouge` 608 · `natPrice` 615 · `natSide` 622 · `greedOf` 623 · `tradeC` 625 · `tradeNations` 629 · `aiConsider` 633 · `doTrade` 650 · `quoteFrom` 669 · `quoteDeal` 690 · `takeQuote` 696 · `standLabel` 715 · `addStanding` 720 · `cancelStanding` 725 · `stepStanding` 734 · `TR` 760 · `trOpen` 761 · `showTrade` 762 · `showMarket` 770 · `fmtG` 771 · `trDeal` 773 · `trDraw` 783 · `stepTradeUI` 856 · `tradePropose` 860 · `tradeAskAll` 889 · `rushCost` 912 · `rushSite` 919 · `MERC` 928 · `mercCost` 929 · `hireTroops` 930 · `cardOf` 941 · `CARD_HELD` 941 · `refreshCard` 942 · `showStationCard` 951 · `vesselBtn` 971 · `showBuildingCard` 978 · `PADINFO` 1107 · `MQD` 1107 · `padCard` 1108 · `mqBind` 1137 · `sheetModal` 1178 · `buildSheet` 1182 · `colonySheet` 1201 · `askColonyKind` 1213 · `fabCard` 1219 · `fillCard` 1241

## 21. `js/21-diplomacy.js`

Diplomacy part 2: treaties, surrender, asking every nation, what nations need, the diplomacy panel, counter-offers.

**Sections**

- line 6: diplomacy, part 2: treaties, surrender terms, and asking every nation at once
- line 131: surrender
- line 212: asking every nation at once
- line 293: what a nation needs (it asks only for these, and seldom)
- line 305: the diplomacy panel: click a nation
- line 454: counter-offers

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/21-diplomacy.js`: `TREATY` 9 · `treaty` 17 · `treatiesWith` 18 · `addTreaty` 19 · `fmtLeft` 23 · `warBegins` 25 · `breakTreaty` 30 · `fearOf` 40 · `warLosing` 42 · `nationWorth` 49 · `sweet` 56 · `aiTreaty` 58 · `signTreaty` 100 · `stepTreaties` 109 · `pactBoost` 124 · `nearYourLand` 126 · `termsValue` 133 · `aiSurrender` 140 · `doSurrender` 153 · `termsDraft` 181 · `surrenderDialog` 182 · `sendSurrender` 204 · `knownNations` 213 · `askAll` 215 · `askAllNow` 223 · `dipResult` 245 · `openDiplomacyAll` 249 · `renderDiplomacyAll` 256 · `aiNeeds` 294 · `dipOf` 306 · `dipDraft` 306 · `opWord` 307 · `openDiplomacy` 308 · `closeDiplomacy` 318 · `renderDiplomacy` 319 · `dipAction` 382 · `envoyTo` 445 · `goldFor` 458 · `withCounter` 459 · `showCounter` 498 · `replyLog` 527 · `COURIER` 528 · `courierAt` 530 · `courierText` 538 · `drawEnvoys` 544 · `stepEnvoys` 554 · `guardedAttack` 588 · `allianceRow` 595

## 22. `js/22-sound.js`

Sound (the owner's recordings).

**Sections**

- line 6: sound: the owner's own recordings (sounds/*.mp3)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/22-sound.js`: `SND` 14 · `SND_ZOOM` 15 · `SND_KIND` 16 · `SND_LOOPS` 17 · `SND_LEVEL` 18 · `SND_NEAREST` 19 · `SND_WORKER1` 20 · `SND_FILES` 21 · `sndZoom` 22 · `sndLoopify` 24 · `sndInit` 35 · `toggleMute` 49 · `sndStartLoop` 56 · `sndStopLoop` 67 · `sndClash` 74 · `stepSound` 78 · `sndTalking` 117 · `sndTapBuilder` 118 · `sndBuilderSays` 132

## 23. `js/23-galaxy.js`

The galaxy (GAL).

**Sections**

- line 6: the galaxy (2026-12-01): ~1,000 stars round your solar system, made from the map's seed

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/23-galaxy.js`: `GAL` 14

## 24. `js/24-cutscenes.js`

Cutscenes (creative mode, kings, aliens, galaxy, the opening).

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

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/24-cutscenes.js`: `CUT` 13 · `cutCv` 14 · `cutG` 16 · `cE` 17 · `c01` 18 · `cLerp` 19 · `cutCam` 21 · `cutPlanetZoom` 23 · `cutPlanet` 24 · `cutMain` 26 · `cutRivals` 32 · `cutState` 40 · `CUT_MODES` 41 · `homeRivals` 42 · `cutPlay` 44 · `cutFromHost` 50 · `cutWipe` 57 · `cutGangUp` 64 · `cutRaiseKings` 77 · `cutOnOpen` 91 · `askCreative` 101 · `cutStart` 107 · `cutEnd` 120 · `cutBefore` 131 · `cutAfter` 140 · `CUT_SERIF` 152 · `CUT_MONO` 153 · `cutText` 155 · `cutN` 185 · `cps` 185 · `cutStars` 187 · `cutSky` 188 · `cutFade` 194 · `cutRing` 196 · `cutBoom` 205 · `cutShade` 216 · `cutKing` 226 · `cutHall` 305 · `cutKings` 332 · `cutShipFlare` 356 · `cutAlienShipShape` 362 · `cutAlienShip` 368 · `cutDreadShape` 405 · `cutDreadnought` 410 · `cutAlien` 441 · `cutHand` 469 · `cutGalaxy` 498 · `cutCockpit` 500 · `cutBarePlanet` 535 · `cutBlackHole` 548 · `CUT_CRATER` 563 · `cutNear` 564 · `cutCraterPx` 565 · `cutRand` 567 · `cutCrater` 570 · `cutEjecta` 623 · `cutFireball` 634 · `cutSmoke` 649 · `cutPlume` 661 · `cutPlanetOnScreen` 676 · `CUT_TEXT` 679 · `cutOut` 701 · `CUT_SCENES` 702 · `INTRO_KEY` 861 · `INTRO` 862 · `INTRO_QUOTE` 863 · `introView` 875 · `introEnds` 880 · `introEase` 890 · `introQuote` 891 · `introWanted` 908 · `introPlay` 913 · `cutQueue` 922 · `cutLater` 923 · `cutKingScene` 927 · `cutFitText` 968

## 25. `js/25-alien-scenes.js`

The alien encounters' scenes.

**Sections**

- line 6: the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/25-alien-scenes.js`: `cutTau` 10 · `cutWorldName` 12 · `cutCaravanRing` 15 · `cutFold` 61 · `cutMagsail` 75 · `cutBeamDown` 83 · `cutVelshari` 99 · `cutHiveRock` 168 · `cutKraal` 213 · `cutSwarm` 266 · `cutHazard` 299 · `cutEnvoySpot` 311 · `cutLandSpot` 312 · `cutPreview` 434

## 26. `js/26-aliens.js`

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

`js/26-aliens.js`: `AL` 13 · `alState` 24 · `alTrade` 31 · `alWiped` 33 · `alHaulers` 35 · `alSettled` 37 · `alAllTech` 38 · `vsReady` 39 · `alThinWorlds` 46 · `krReady` 47 · `alRoll` 52 · `alTimer` 63 · `stepAliens` 64 · `VS` 85 · `vsTrust` 100 · `vsHere` 101 · `vsC` 103 · `vsArrive` 108 · `vsFocus` 129 · `vsLeave` 131 · `vsKept` 141 · `vsBreak` 142 · `vsStep` 144 · `vsOnProvoke` 171 · `vsOnNuke` 172 · `vsRare` 174 · `vsPrice` 179 · `vsPay` 181 · `vsCostTxt` 188 · `vsPanel` 190 · `vsDealName` 221 · `vsDealState` 222 · `vsRemote` 231 · `vsAgain` 232 · `vsAct` 233 · `vsBuy` 244 · `vsBackOut` 245 · `vsPledge` 246 · `vsSellH` 247 · `vsWhats` 248 · `vsCallHelp` 249 · `vsDeal` 251 · `vsSeal` 255 · `vsInfo` 269 · `vsSellHaulers` 278 · `updateWhats` 290 · `vsSize` 303 · `drawVelshari` 304 · `drawVsRing` 320 · `vsTap` 328 · `hovRent` 343 · `hovRecall` 347 · `hovSpare` 353 · `hovJob` 354 · `hovHome` 388 · `hovStep` 389 · `hovGo` 415 · `P_HOP` 420 · `hovArrive` 421 · `drawHover` 442 · `KRN` 473 · `KR` 485 · `krActive` 486 · `krWorldName` 487 · `krMap` 489 · `krNewMap` 499 · `krSaveMaps` 501 · `krPix` 508 · `drawKraalLayer` 515 · `krPick` 523 · `krRandomSpot` 540 · `krLead` 544 · `krPlan` 551 · `krWarn` 557 · `krLand` 562 · `krSeed` 577 · `krTake` 585 · `krClear` 611 · `krCost` 619 · `krSay` 640 · `krStep` 642 · `krSpread` 675 · `krFight` 700 · `krAmbush` 723 · `krMounds` 743 · `krLaunch` 749 · `krQueenDies` 760 · `krCollapse` 765 · `krBlast` 772 · `krAttack` 780 · `krStepAttack` 806 · `krEndAttack` 843 · `krHelp` 851 · `krHelpStep` 856 · `KRNhelp` 862 · `krHelpEnd` 863 · `krFocus` 868 · `krCount` 874 · `krBadge` 876 · `drawKraal` 887 · `krTap` 940 · `alSaveObj` 953 · `alLoadObj` 954

## 27. `js/27-climate.js`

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

`js/27-climate.js`: `CLIM` 21 · `CLIMW` 32 · `climOf` 37 · `CL` 39 · `climT` 40 · `latOf` 42 · `isNorth` 43 · `BANDS` 45 · `bandOf` 46 · `SEASONS` 47 · `SEASON_ICON` 47 · `seasonPhase` 49 · `seasonAt` 56 · `warmthAt` 63 · `seasonLeft` 70 · `snowLat` 78 · `SNOW_BAND` 84 · `VEG_NAME` 88 · `VEG_FOREST` 89 · `VEG_HARSH` 90 · `VEG_WHEAT` 91 · `VEG_SPEED` 92 · `VEG_SOW` 93 · `VEG_COL` 94 · `vegAt` 96 · `climDryness` 100 · `climVegetation` 138 · `vegColor` 147 · `SCAR` 152 · `scarN` 152 · `SCAR_COL` 153 · `vegSowable` 155 · `WX` 162 · `WX_MAXLIFE` 177 · `WX_SPAWN` 179 · `wxMake` 182 · `oceanNear` 213 · `y` 213 · `terraFrac` 214 · `wxNow` 217 · `WXS` 228 · `WXG` 229 · `wxStepWorld` 230 · `envK` 273 · `wxCell` 281 · `wxVessel` 283 · `portFrozen` 292 · `SEASON_WHEAT` 301 · `seasonWheat` 302 · `climFxAt` 311 · `climFarm` 319 · `droughtK` 337 · `climTimer` 340 · `climTickAll` 341 · `nationWheat` 363 · `winterWar` 365 · `winterK` 367 · `DIS_NAME` 374 · `DIS_ICON` 376 · `NO_DMG` 379 · `quakeName` 380 · `disOn` 381 · `shielded` 382 · `solarDown` 383 · `climHit` 386 · `climWreck` 407 · `climHurtNations` 415 · `climNear` 431 · `climSpot` 438 · `disChoices` 454 · `disStep` 471 · `disGap` 484 · `scopeWarn` 486 · `disStart` 488 · `disTell` 536 · `disFocus` 537 · `disRun` 543 · `disStrike` 555 · `placeName` 596 · `windDir` 606 · `VOLC` 609 · `volcanoes` 610 · `oceanNearR` 629 · `y` 629 · `volcDist` 630 · `volcStart` 632 · `volcFlow` 633 · `lavaTile` 652 · `COAST` 661 · `coastD` 662 · `floodStrike` 676 · `wallShield` 701 · `y` 701 · `flam` 703 · `fireStep` 711 · `burnOut` 743 · `fireTroops` 748 · `droughtCreep` 759 · `meteorHit` 773 · `stampCrater` 801 · `climScarRaw` 814 · `climScar` 815 · `climLand` 816 · `climEdits` 818 · `stampCraterQuiet` 827 · `climFxExpire` 829 · `quakeSpot` 841 · `FAULTS` 846 · `faults` 847 · `distToSeg` 857 · `wxSevere` 860 · `evStep` 893 · `evRun` 920 · `climResearchK` 965 · `struck` 966 · `CLMASK` 970 · `climMasks` 971 · `drawWorldRows` 993 · `drawImgPart` 1004 · `drawWorldCap` 1009 · `CLIMV` 1025 · `drawClimateLayer` 1027 · `drawClimateLabels` 1048 · `WX_COL` 1061 · `drawWeather` 1063 · `drawRain` 1105 · `drawSnow` 1114 · `drawHurricane` 1123 · `drawTwister` 1137 · `drawBolt` 1146 · `drawDisasters` 1155 · `drawAurora` 1217 · `PHONE_BAR` 1235 · `placeBadges` 1236 · `updateSeason` 1246 · `showForecast` 1262 · `portFrozenHere` 1292 · `dirWord` 1293 · `k` 1293 · `toggleClimateMap` 1294 · `climSaveObj` 1297 · `climLoadObj` 1301 · `sowSeason` 1317 · `carHalt` 1322 · `climRemote` 1329

## 28. `js/28-tutorial-notices.js`

The tutorial; notifications, toasts and questions (notify, toast, showModal).

**Sections**

- line 6: the tutorial: a guided tour, step by step
- line 159: notifications and questions
- line 610: main loop

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/28-tutorial-notices.js`: `TUT` 13 · `tutPic` 14 · `tutHome` 15 · `tutLook` 16 · `TUT_STEPS` 17 · `tutStart` 101 · `tutEnd` 107 · `tutShow` 111 · `tutAct` 129 · `tutFrame` 141 · `NOTE_LIFE` 164 · `NOTE_QUIET` 164 · `noteSeen` 165 · `noteGone` 166 · `noteFade` 171 · `notify` 175 · `modalOpen` 219 · `showModal` 220 · `closeModal` 232 · `setPct` 238 · `setTroopPct` 242 · `toastTimer` 247 · `toast` 248 · `fmtCap` 255 · `updateHud` 256 · `updateHover` 354 · `WEAPON_RING` 431 · `drawMissiles` 432 · `drawBuildPreview` 571

## 29. `js/29-multiplayer.js`

Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS.

**Sections**

- line 6: multiplayer: two players, one world. The host's game runs the world; the friend's game shows it
- line 22: game codes: six letters and digits that say everything a friend's game needs
- line 46: the wire: PeerJS (or, for testing, two tabs of one browser)
- line 273: the waiting room
- line 292: starting a multiplayer game (from New map): host one, or join one with a code
- line 344: the host: snapshots out, orders in
- line 376: Rivals: two whole players
- line 728: the friend: lay the host's world over this one
- line 804: the friend's orders

**Top-level names** (name, line; each list on one line, so a search shows the file):

`js/29-multiplayer.js`: `MP` 12 · `mpGuest` 15 · `mpRival` 16 · `SNAP_EVERY` 17 · `mpLink` 19 · `mpTestQ` 21 · `MP_ABC` 25 · `MP_MODES` 26 · `mpCodeSeed` 27 · `mpMakeCode` 32 · `mpReadCode` 40 · `mpLoadPeer` 48 · `LINK` 59 · `MP_NET` 60 · `mpPeerId` 61 · `mpOpen` 62 · `mpBusy` 64 · `mpSend` 68 · `mpOnData` 72 · `mpPeerOpts` 81 · `MP_NETERR` 87 · `mpUp` 89 · `mpWire` 94 · `mpDrop` 105 · `mpPeer` 115 · `mpDial` 157 · `mpWatch` 168 · `mpConnect` 195 · `mpAwake` 226 · `mpBanner` 233 · `mpLost` 241 · `mpStart` 250 · `mpCodeShown` 267 · `mpJoinScreen` 268 · `mpStatusText` 274 · `mpStatus` 275 · `mpWaitingRoom` 276 · `mpSetup` 293 · `mpHostSetup` 302 · `mpJoinSetup` 320 · `mpJoin` 331 · `mpHost` 338 · `mpSnapshot` 345 · `mpLiveSave` 359 · `MP_DROP` 360 · `mpClean` 361 · `mpLive` 362 · `mpHostTick` 368 · `RIV` 384 · `rivals` 385 · `runsOf` 386 · `eachRun` 387 · `aiRelease` 388 · `setTileTo` 396 · `mirrorBuildings` 408 · `rivDestroyed` 426 · `loseUnits` 434 · `myUnits` 438 · `realmSummary` 439 · `rivWorldMsg` 447 · `rivRealmMsg` 462 · `rivApplyRealm` 471 · `rivApplyWorld` 507 · `rivTick` 539 · `rivStart` 548 · `rivSyncWars` 575 · `rivOnWar` 584 · `RIV_HELD` 593 · `rivGiveBack` 594 · `rivOffer` 601 · `rivOnOffer` 615 · `rivOnAnswer` 635 · `mpOnMsg` 654 · `mpPickNation` 720 · `mpApply` 729 · `mpLight` 752 · `toGuestView` 776 · `MP_ORDERS` 806 · `MP_HOST_ONLY` 809 · `mpRef` 810 · `mpDeref` 820 · `MP_FN` 830 · `mpWrap` 831 · `mpRunCmd` 854

## 30. `game.js`

Starting the game: a copy someone sent, Send my game, the version check, init, the frame loop, the exports for tests. Loaded last.

**Sections**

- (none)

**Top-level names** (name, line; each list on one line, so a search shows the file):

`game.js`: `sharedHint` 9 · `sendMyGame` 17 · `checkFresh` 22 · `init` 39 · `start` 46
