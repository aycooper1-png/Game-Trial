# Code map: how the game's code is organised

Part of the notes (start at `CLAUDE.md`). Read this file when a request touches code you haven't read yet; read
the bullets for the systems you'll change in full. **To find where a name or a section lives, search
`docs/code-index.md`** (generated from the code, always exact: file and line for every top-level name and section).

## The parts (since v87, grouped by subject since v88)

Until v86 the whole game was one file, `game.js` (about 24,100 lines). In v87 it was cut, unchanged, into 30 parts in
the old file's order. **In v88 (owner, 2026-12-03: "regroup by subject … only if it is superior") the same code was
regrouped into 33 parts by subject**, `js/01-config.js` … `js/33-tech-tree.js` (since v89 also `js/34-raiders-events.js`; since v93 `js/37-surrender.js`; since v94 `js/38-explore.js`; since v90 `js/35-age-styles.js` and `js/36-protectorates-diplomacy.js`), then `game.js` (the start: a copy someone
sent, Send my game, the version check, `init`, `start` and its frame loop, `window.__game`, and the call to `init()`).
Each part's second line says what it holds; the list is the table at the top of `docs/code-index.md`.
How v88 was proved to change nothing: every top-level statement of the old parts is in the new ones exactly once (only
the order of whole sections moved; two mixed sections were cut at a function: "moving troops between your
territories" held shipments, handing land over, the nations' thinking and the territories' core, and "guns: range" held
`researchTick` / `completeTech`); all 2,061 top-level names have identical values after loading; and `tests/perf_eq.mjs`
plays the owner's three saved games (`owner-dec03`, `owner-lag`, `friend-freeze`) IDENTICAL old against new. Speed was
the same within measuring noise (a few % either way). The one-off tools used are not kept; to regroup again, cut at
section banners, keep load-time code after what it uses, and prove it the same three ways.

**How the parts work together (rules for changing them):**
- `index.html` loads them as plain `<script>` tags, in order, `game.js` last. They are not modules: **every top-level
  function, `const` and `let` is global and shared by all parts**, exactly as when they were one file.
- **Load order matters only for code that runs while the page loads** (top-level statements, `const X = (() => …)()`
  and the like): such code may use only what earlier parts (or its own part) define. Functions called later (from
  `init`, the frame loop, clicks, timers) may live in any part. A part that throws while loading stops the rest of
  that part, so a mistake here shows at once as a page error (`node tests/check.mjs` looks for them).
- **A new part:** name it `js/NN-subject.js` with the same 4-line header (first line `'use strict';`), add its
  `<script>` tag to `index.html` in the right place with the current `?v=N`, and re-run `node tools/code-index.mjs`.
  The check fails if a file in `js/` isn't loaded.
- **The cache tag:** every `<script>` line and `style.css` carry the same `?v=N`; raise them all together. The root
  file keeps the name `game.js` on purpose: phones still running v86 or older look for `game.js?v=N` in the new
  `index.html` to know a newer version is out (`checkFresh`), and the sound loader and `checkFresh` read the version
  from the `game.js` tag.
- **Where to put new code:** in the part of its subject (the code index's table says what each holds). Some small
  pieces still sit beside the code that calls them rather than with their subject (search the index, don't guess).
  Moving code between parts is allowed when it makes things clearer, but check the game is unchanged with
  `node tests/check.mjs --compare`. Top-level code that runs at load (for example `resBox`, `underway`, used while the
  config and the nations load) must stay in a part loaded before its first use.

## Order of the parts, by subject

1. **`CFG`** (`js/01-config.js`): tuning numbers. Keys include `buildings`, `techs`, `techFx`, `units`, `military`
   (including `feed`, the troops' wheat upkeep), `fleet` (all vehicles and their models), `personalities`, `weapons`,
   `drive`, `moon`, `sun`, `vulcan`, `planets`. Some newer systems keep their numbers in a named const beside the
   code instead (`LANE`, `SCHED`, `QUAY_MAX`, `QUAY_WAIT`). Put new tuning numbers in one of those two places.
2. Small helpers; sprites (v103: 57 drawings in `SHAPES` redrawn after the graphics review, each marked `// redrawn v103`;
   `SVG`, `RAS`, `SPR`: every building, vehicle and unit is drawn as SVG, then turned into
   images) (`js/02-helpers-sprites.js`).
3. World state (`js/03-world-mapgen.js`): `const game = { ... }` holds almost everything: `countries` (your territories), `nations` (computer
   nations), `buildings`, `links`, `cars` (haulers), `hubJobs` (goods waiting in yards for a hauler), `shipments`
   (goods and troops travelling outside the link system), `research`, `armies`, `attacks`, `raids`, `dip`,
   `treaties`, `alliances`, `fleetTarget`, `envoys`, and more. Map layers are typed arrays indexed by tile:
   `biome`, `owner` (1 = yours), `countryOf`, `aiOf` (nation id + 1; 0 = none), `building`, `depositOf`, `NET`
   (bit 1 = your road on this tile), `bridgeAt`, `landmass`. Tile index `i = y * W + x`.
4. Then, by subject (v88): territories, nations, diplomacy, trade, roads, settlements and buildings, logistics, research,
   bridges, expanding and the military with walls, the fleet, razing, the tick and saving, rendering, the solar system,
   megaprojects and missiles, worlds, space, input, the HUD and cards, computing and C.A.I.S., sound, the galaxy,
   cutscenes, aliens, climate, the tutorial, notifications, **multiplayer** (`js/32-multiplayer.js`), the **tech tree**
   (`js/33-tech-tree.js`) and the **raider camps and early events** (`js/34-raiders-events.js`, v89), then the later parts
   (35–44, in the code index) and the **realm's events** (`js/45-realm.js`, 1.65).
5. `game.js` (last): the start, then `window.__game = { ... }` (exports used only by the tests), then `init()`.

**Line numbers change all the time: find things by searching** `docs/code-index.md`, or the code for the names below
or for the section banners (`// ======` blocks and `// ---------- title ----------` lines). The bullets below were
written over many rounds and some still say where things sat in the old single file ("just before the tutorial
section", "end of file"): since v88 those places mean nothing; search the code index for the name.

### Code terms
- **Country `C`** = one of your territories (see CLAUDE.md, section 1). Has `res` (stock), `people`, `cap`, power, `alive`.
  `activeCountry()` is the one the top bar shows; `liveCountry(id)`; `countryAt(tile)`.
- **Nation `n`** = a computer nation. Stock `n.stock`, techs `n.R` (a Set), land `n.tiles`, centre `n.lx, n.ly`.
- **Side**: `'P'` is you; nations are numbers (their id). `sideOf(tile)`.
- **Link `L`**: a route between two hubs: `L.a`, `L.b` (tiles), `L.kind` (`'sea'`, `'rail'` or `'air'`), `L.ships`
  (its vehicles), `L.req.a` / `L.req.b` (consignments waiting on each quay), `L.out.a` / `L.out.b` (bulk goods
  waiting), `L.path` (tiles).
- **Trackside upgrades (1.85)**. `railCalls` sends an idle departure-territory hauler via `fetchRail` and `fitRail`. `railDelivery` stages whole units on `V.parts`. `V.fieldGoal`, staged parts, stalled state and remaining `V.refit` survive world saves. Ordinary saves refund cargo still in transit and omit the temporary porter reservation. `railClosed` excludes the link from routing and `stepRailWork` freezes all trains during the countdown. Rail rides in `moveAlong` carry endpoint pairs so a previously planned trip also waits.
- **Car `v`** = one road hauler. `v.job`, `v.act` (what it does on arrival), `v.pts` / `v.spd` / `v.via` (its
  route, speed per stretch, and which road each stretch is on), `v.cargo`, `v.tier` (model), `v.country`.
- **Worlds:** each world (home, Moon, Aries, ...) is a full map; only one is "swapped in" at a time. `WORLD` is the
  current one; `useWorld(w)`, `onWorld(w, fn)`, `forWorlds(fn)`, `worldGenerated(w)`, `genWorld(w)`. `GAME_KEYS`
  lists the fields of `game` that belong to each world; `shipments`, `shipIns` and `troopFlights` are shared by all
  worlds. **Code that touches one world must run while that world is swapped in.**

### Main systems and their key functions
- **Tick:** `tickAll(dt)` runs every world, the envoys and multiplayer, calling `tick(dt)` for each world: economy,
  food (people plus upkeep `C.feedWheat`), power (`P.need + trainMW + carMW`), research, nations, haulers
  (`stepCars`, which starts with `stepTraffic`), links (boats, trains, planes), shipments.
- **Roads:** `roads` (global list of road lines: `pts`, `cum`, `len`, `tiles`, `key`, `side`, `a`, `b`, `lanes`,
  `len0` (length when first laid), `works` (closed for road works until)), `game.connects` (short roads out to
  single buildings), `buildRoads()` (new roads between settlements, laid straight by `makeLine`), `netGraph()` (the
  road network as a graph; `edges` lets haulers join a road mid-way), `markNet()` (refresh after changes).
- **Routing:** `findRoute(ax, ay, bx, by, prof)` → `findRoute0`: shortest time over the road graph, joining a road at
  its nearest point. `prof.avoid` (from the model's `stick`) makes better vehicles keep to roads. `keepOnLand` keeps
  off-road stretches off water. Profiles: `carProf(v)`, `haulProf(C)`.
- **Calling a hauler ("Request porter"):** `askPorter(S)` (the question), `requestPorter(S)` (the order), `porterPick`
  / `porterChoose` (who comes), `porterHop` (which link, weights in `PORTER_WAY`), `porterGo` (it sets off, from
  `carNextJob` once it is free), `porterArrive` (acts `calledIn`, `boardCall`, `liftoff`), `porterLands`. The call is
  `v.call = { to, c, w }` (saved). Across a link it travels as a consignment `{ porter: ... }` on `L.req`; between
  worlds as a `game.troopFlights` entry with `porter`.
- **Taking buildings down (round 18):** `razeOrder(i, abort)` (the order, in `MP_ORDERS`), `askRaze` / `askAbort`
  (the questions), `razeRefund`, `paidFor`, `halfOf`, `razeTime`, `stepRaze` (haul → dust → `razeDone`), `townGone`,
  `razeTroops`, `hubGone`, `stepIdleFleet` / `game.idleFleet` (per world, saved), `scrapPlane`, `RAZE`, `CRASH`.
  `b.raze = { abort, keep, stage, t, T, h }` (saved). Rockets: the landing check at the top of the "down on a world"
  part of `stepShuttlesAir`, `landChance`, `RLAND`, `aiPowerAll`. The C.A.I.S. talk: `aiGuards`, `aiRefuse`, `AI_WARN`,
  `aiVerdict`, `playStyle`, `stepStyle` (`game.style`, saved), `IMPORTANT_TECH`.
- **Roads you tap:** shown in the bottom building card (`cardOf === -3`; bridges `cardOf === -4`, `bridgeSel`,
  `drawBridgeSel`), so the picked road stays visible. `roadNear`, `showRoadCard`, `roadExpand` / `roadExpandAt`, `askRoadDelete`, `roadDelete`,
  `roadRebuild`, `drawRoadSel` (`roadSel`), `ROAD_MAX_LANES`, `aiPruneRoads`, `altRoadLen`; `buildRoads` skips
  `game.noRoad` pairs. Lanes are drawn 1×, 1.75×, 2.45× wide (a highway gets a gold centre line).
- **Bridges:** `BRIDGE`, `bridgeOf` (tile → bridge, cached), `stepBridges` (`br.on`, troop breaks, closing),
  `canCross`, `bridgeGate`, `bridgeNear`, `showBridgeCard`, `bridgeConnect` / `bridgeUpgrade` / `bridgeClose` (by key
  `s:b`, in `MP_ORDERS`), `bridgeGone`, `bridgeRoadPlan`, `roadToBridge` (from `finishSite`). `br.up` is saved.
- **Placement and fields:** `harvestWhy`, `claimedTile`, `COLLECT_KINDS`, `idleCollector`, `drawIdleMarks`,
  `DESERT_WHEAT` (in `stepSowing` and `recomputeHarvest`).
- **Peaceful wars (1.65.2):** `provoke(n)` (your war) runs `provokeWar(n)` with `warByYou` raised, which lets `setWar(..., true)`
  through on Peaceful (`MODE().war` false) for you and the enemy's allies joining; any other call stays blocked. A hostile
  nation's raid timer uses aggression 1 when the mode has no wars; `launchAttack` no longer refuses on Peaceful;
  `pocketStep` runs on Peaceful while anyone is at war with you.
- **The realm's events (1.65, `js/45-realm.js`):** `RLM` (every tuning number); `realmStep(dt)` (called with `evStep`
  in the climate step, host or Rivals only; every 2 s: `realmTerritory` for each territory on every world via
  `forWorlds`, then `realmRealm`, then `realmNations`, a few nations a look). Per territory `C.realm` (saved as `rm`):
  `m` hidden mood 0–100 (moves toward a target from food minutes, `hungry`, `thirsty`, gold, `busy` (share of its haulers
  with a job, smoothed), `loss` (tiles lost, decaying), `bonus` (events, decaying), statues, homesickness, `wearyK`); `ok`
  seconds of care (golden age at 900, great at 2700 → `statue1`), `ga`/`gaEnd`/`gaN`, `gM`/`gT` (gold from mines /
  trade, for the text), `sk`/`w0`/`hs` (season, stores at its start, hungry in it: the festival), `fest`, `weary`,
  `hungT`/`desT` (deserters), `shots`/`shotT`/`refT` (refugees, from `realmShot` in `aiFire`), `hits`/`hitT`/`hitP`/
  `ruin`/`rebuilt` (`realmHit` in `climHit` → `statue6`), `homeTold`, `moveT` (people moving out of an overfull
  territory). Realm-wide `game.realm` (saved with the home world as `realm`, made by `realmG()`): `all` (mood for everyone,
  decaying), `jub` (next jubilee), `pet`/`petAt` (the petition: `k` farm, granary, road or melter; checked by
  `realmPetCheck`), `firsts` (worlds celebrated), `tri`/`fear` (a triumph's glow: `realmAtkK` in `stepAttack`'s kill
  rate, `realmFearK` in `yourStrength`), `tris` (triumph statues, at most 3), `peaceT`/`ppAt`/`ppTold` (peace and
  prosperity: +1 opinion), `uniT`/`invAt` (inventor), `selfT` (`statue4`), `statues` (kinds given once), `free`
  (`realmFreed` in `protDefied` → `statue7` after 10 min), `lost`, `natNews`. Effects elsewhere: `realmGoldK`/`realmWorkK`
  in the harvest loop (js/16), `realmGrowK` on growth, `realmGoldIn` on trade gold (js/07, shipments now carry `fs`, who
  sent them) and sales (js/42), `natGrowK` for a nation's golden age (`n.ga`, `n.rm`, not saved), `n.weary` in
  `aiPeaceScore`. Wars: `warBegins` stores `you`, `them`, `myLost`, `myTiles` in `n.war0`, `provoke` sets `byYou`;
  `realmWarEnd(n, dead)` runs from `setWar(false)` and from a nation's death by your hand (`w.done` stops a second run).
  The strike: `strikeK(C)` weights it in `evStep` (on Peaceful too since 1.65.1; `realmBad()` was removed in 1.65.2: war weariness needs a war, which on Peaceful only you can start), price `RLM.strike`. Banners: `rNote`
  (co-op: sent to the friend as `rnote`). Statues: `statue1`–`statue7` in `CFG.buildings` (`hidden`, so `isUnlocked`
  says no), `STATUE_SHAPES` in js/02, codes 74–80, `b.why`/`b.when` saved; `realmStatue(type, C, why, text)` puts one on
  a free tile 2–8 tiles from the territory's biggest town (C null: your biggest territory on the home world). Lab `realm`
  (`labTriumph`).
- **1.64.2:** `trainWarn(sx, sy)` draws the red ! over a train with `V.stalled` (in the link vehicles' drawing, js/18);
  `trainWarnTap(x, y)` (called first in the map click, js/22) explains it.
- **1.64.1:** `keep` on a building (`bmTypes` keeps the one before while the active territory holds less of that good than
  its cost); `PRESS_KEEP` and `n.hitAt` (set by `launchAttack` and `stepAttack`; `aiThink`'s peace rules check it);
  `ATTACK_MOVE` (`stepAttack` moves `at.lx/ly/tx/ty` to the nation's nearest `frontier` tile); `pocketStep`'s `cluster`
  (with `pocketSeen2`, `pocketQ2`, `pocketScan2`); `OVERSEAS_MIN` and `waterBetween` in `aiOverseas`.
- **The mega farm (1.64):** `CFG.buildings.farm4` (`from: 'farm3'`, `tech: 'electronics'`, `farm: 4.5`, `sq: 5`; `BLD_CODE` 73,
  `SHAPES.farm4` = the mechanized farm's drawing plus a GPS mast). `sq` makes a farm's fields and harvest a square:
  `squareOf(S)`, `sqOf(type)`, `fieldOffs(type)` (where a farm sows: the square, else `CFG.wheat.radius`), `harvOffs(type)`
  (where a collector harvests: the square, else `CFG.collectorReach`), `eachInOffs(i, o, fn)` (js/09). Used in `sowFields`
  (a mega farm that already has fields adds the rest of its square to `b.toSow`, from `afterBuilt` when `def.sq`),
  `recomputeHarvest` (per building offsets; a mega farm's own fields count as distance 0, so it always works them),
  `claimedTile`, `harvestWhy`, `drawHarvestPreview`, and the placing border `reachSquare` (js/18; js/31).
  In `UPFAM.farm`, `WORKER`, the economy lab. Computer nations build no farms.
- **Space gear:** (v103: `sp_handcart`, `sp_carriage`, `sp_caravan`, `sp_truck`, `sp_etruck` are drawings of their own; `sp_porter` and
  `sp_horse` are still the ground drawing plus `helmet()`, the horse's placed for the v103 horse) `airless()`, `v.space`, sprites `sp_porter`, `sp_handcart`, `sp_horse`, `sp_carriage`, `sp_caravan`,
  `sp_truck`, `sp_etruck`, `sp_autohauler` (made right after the last `Object.assign(SHAPES, ...)`).
- **Trade (round 30 part 7; replaced the market and the diplomacy trade boxes):** `TRADE` (numbers), `natHave`, `natWant`,
  `rarity(r)` (per world, from `deposits`), `lowOf(C, r)` / `natLow(n, r)` ("running low"), `mktPrices()` / `mktPrice(r)` /
  `mktValue(box)` (gold a unit, every 2 s; `mktAt = -99` forces a recount), `gouge(n)`, `natPrice(n, r, amt, selling)`,
  `natSide`, `greedOf`, `tradeC()` (the trading territory, home world), `aiConsider(n, offer)` (rewritten: gold values;
  `r.more` = gold short), `doTrade(n, offer, C)` (runs on the home world), `quoteFrom(n, want, offer, C)`, `quoteDeal(q)`,
  `takeQuote(id)`, standing orders `game.standing` (saved, also in the co-op snapshot; `game.standSeq`), `standLabel`,
  `addStanding(n, C, get, give, mkt, when)`, `cancelStanding(id)`, `stepStanding()` (home world, every 2 s, from `tick`),
  the screen `TR` (state), `showTrade(p)` (`showMarket` opens it), `trDraw`, `trDeal`, `stepTradeUI` (redraw each second,
  from `tickAll`), orders `tradePropose(nid, get, give, { mkt, stand, towns, C })` and `tradeAskAll(get, give, cid)` (in
  `MP_ORDERS` with `takeQuote`, `cancelStanding`). Quotes: `game.quotes` (not saved). Proposals go by `envoyTo(n, label,
  decide, then, extra)` (taken out of `dipAction`; `extra.onBack` handles the answer, `quiet`, `quoteG`). Styles `.tr-*`
  (end of `style.css`); the old `.mk-*` tile and chip styles are reused. `MARKET`, `priceOf`, `lotGold`, `tradeWhy`,
  `marketTrade`, `marketDraw`, `MK` are gone; `dipDraft` is left only for the old code paths (`trade-old`).
- **Importing for a purchase:** `askBuyImport`, `importAndBuy`, `buyImportPlan`, `sendImports` (shared with
  `importAndBuild`), `buyArrived` (called from `impArrive`), `game.pendingBuys` (not saved).
- **Haulers:** `carRefit(v, C)` (the upgrade, whenever an empty hauler stops in a settlement: called from `carArrive`
  and `carNextJob`), `carNextJob(v)` picks the next job (nearest building sites first, then yards, pickups from
  collectors, exports, rockets...), `carGo(v, x, y, act)`, `carArrive(v)` handles each `act` (`loadSite`, `deliver`,
  `loadYard`, `board`, `deliverImp`, `tradeOut`, `toLink`, ...), `dropCarJob`, `atHub` (upgrades happen here),
  `addCar`, `buyVehicle`, `orderUpgrade`, `fleetSummary`, `helpersFor`, `takeUpTo`.
- **Building sites:** `tryBuild(i, type)`. On a site `S`: `need` (still to be paid in), `cost`, `hauled`, `imported`,
  `cars` / `claim` (haulers working it), `pending` (on its way by train). `siteHaul(S)` = what still has to be carried
  out from the settlement. **1.61:** `giversTo(C, site)` (the linked territories from `routesTo`, then those on the same
  land, nearest first, as `[id, 'land']`) is what `dispatchSupplies` asks; `siteNeeds(D, r)` (what D's own sites still
  need) is all `importPlan` keeps back (it kept 20); `shareNeeds()` (every second, after `dispatchSupplies`; `SHARE`
  holds its numbers) sends wheat, and water where `!worldWet(WORLD)`, to a territory below a minute of its use: over land
  as a hub job for the needy territory's own hauler at the giver's settlement (`then: { type: 'site', site, imp: true }`,
  which `impArrive` puts in stock), else `sendBy`; `C.helpAt[r]` (not saved) spaces the sends. `siteCheck(b)` starts the building crew when everything is there. `dispatchSupplies()`
  fills `need` from stock or asks your linked territories. `rushSite` (pay gold).
- **Goods between your territories:** `importPlan`, `importWay`, `askImport`, `importAndBuild`,
  `sendConsignment(D, q, at)`, `boardLink`, `deliver(q, C, hub)`, `impArrive`, `toYard`, `yardDone`, `routesTo(C)`.
  Quays: `QUAY_MAX`, `quayLoad`. Timetables: `SCHED`, `inboundTo`, `loadAt(..., append)`, `topUp`.
- **Shipments** (things travelling outside links, drawn on the map): `shipGoods(from, to, res, opt)`, `tradePath`,
  `stepShipments`. Each has legs of kind `land`, `sea`, `air`, `quay` (waiting on a quay, drawn as crates) or `amph`
  (troops crossing by themselves). Used for trades with nations and for troops on the march.
- **Troops:** `transferTroops`, `troopLeg`, `troopsAtQuay`, `arriveTroops`, `garrisons()`, armies, attacks, raids.
- **Traffic and speed:** `stepTraffic`, `jam(road)`, `roadCap`, `LANE`, `loadSpeed(f)`.
- **In-game AI (C.A.I.S.), 1.86:** the economy in `js/24`, war, warning, peace, diplomacy and the sulk in `js/58-cais-command.js`. `b.ai` (saved whole): `cmds` (jobs, `AICMD`), `perm` (`AIPERM`, `aiMay`), `opt` (`AIOPT`, `aiOpt`),
  `ledger`, `run`/`halt` (jobs running / paused), `makes` (what the territory normally makes, `aiMakes`: production reads 0 while a store is full), `strat`/`now`/`why`, `sulk`, `calmTo`, `talk`. Every setting goes through `aiSet` (an `MP_ORDERS` order), making up through `aiSoothe`.
  `aiJobOn` decides if a job runs (compute, one point of slack); `aiPowerDraw` (from `tick`) sets `C.aiMW` and `C.liveMW` from plants with fuel only; `aiLedger`/`aiAfford`/`aiSpend` are the allowance, `aiMayOrder` limits imports, `aiBuild(…, allowed)` skips the rare-goods check for a permitted building.
  War: `aiPlan` picks the strategy, `aiForecast` plays a fight ahead by `stepAttack`'s rules, `launchAttack(n, x, y, {C, pct})` uses one territory's troops, `aiGuardOf`/`aiHoldK`/`aiAmbush` act on `stepRaid`. Peace: `aiPressure`, `aiDoPeace`. `game.research.dir` is the director's focus (`aiTechScore`). `C.sulkTo` slows haulers (`aiSulkK` in `stepCars`). The older bullets below still hold unless they differ.
- **In-game AI (C.A.I.S.):** `aiState(b)`, `aiCompute(C)`, `AICMD` (its commands), `aiDoRoads` (road restructuring:
  `roadServe`, `roadScore`, `aiRoadStretch`, `aiRoadBlds`), `showAIPanel`.
- **Computer nations:** `aiThink`, `aiOffers`, `offerTo` (always shows Accept / Counter… / Decline), `aiConsider`
  (judges trades), `aiTreaty`, `aiPeace` / `aiPeaceScore`, `aiAlly`, `doTrade`, `signTreaty`.
- **Diplomacy screen:** `openDiplomacy(n)`, `renderDiplomacy`, `dipAction(act)` (your proposals go by envoy:
  `game.envoys`, `stepEnvoys`), counter-offers (`withCounter`, `showCounter`), asking every nation (`askAll` →
  `askAllNow`).
- **Messages:** `notify(title, body, buttons, expire, onTap, stay)` (notification), `toast(msg)` (short message),
  `showModal(html, buttons)` (dialog). Since v83 a notice has a class: `offer` (buttons; 30 s), `stay` (an answer, waits
  for a tap; 4 kept) or `news` (fades after `NOTE_LIFE` 9 s; 3 kept). News or an answer with the **same title** as one
  showing updates that card (`_title`, `_key`) and restarts its clock (`noteFade`); news whose exact title + body went away
  under `NOTE_QUIET` 15 s ago isn't shown again (`noteSeen`, `noteGone`). On a phone one non-offer shows at a time (CSS by
  class, **not `:has()`**, which iOS before 15.4 lacks); the toast sits above the bottom panel. `game.notes` keeps the
  last 200.
- **Top bar (v83):** `#tb-badges` holds the season, Whatchamacallit and Kraal badges (`placeBadges(el)`; `PHONE_BAR` =
  `matchMedia('(max-width: 1280px)')` moves the holder into the domain's row, else it sits at the end of the bar).
  `#topbar.multi` (more than one territory) makes the boxes taller for the `.terrn` line. Phone (≤760) and tablet
  (761–1280, two or three rows of 8) boxes have a fixed height, labels and numbers never wrap; 761–1560 hides the icons
  and VIEW (`.hide-mid`). **Don't let anything in the top bar change its height**: give new items a fixed size.
- **Top bar:** `updateHud()` (totals, each territory's own stock line `.terrn`, the people bar with upkeep).
- **Saving:** `saveGame()` / `loadGame(sv)` in the browser's localStorage (key `SAVE_KEY`), automatically every
  10 s. **A new field that must survive a reload has to be added to both.** (Envoys are not saved.)
- **Music, 1.70 (the owner's songs):** `MUS_SONGS` (each song: `name`, `pools` {mood: weight} for `peace`, `golden`,
  `space`, `tense`, `action`, `epic`; `cue` (moments: `start`, `firstWar`, `triumph`, `warEnd`, `loss`, `alien`,
  `spaceBattle`); `late`; `after: 'space'`; `p` its measured style {root, mode, bpm, bright, perc, drive, half}).
  `musMood()` now returns epic / action (fighting now) / tense (at war, no fighting) / golden / space / peace, and calls
  `musCue('spaceBattle')` for fighting on another world in the Space Age. `musFlags()` = `game.mus` (saved: `start`,
  `war`, `space`, `alien`; old saves over 10 min get `start`). `musLate()`, `musCue(kind)` (from `setWar` (warEnd),
  `realmWarEnd` (triumph), a territory falling in `js/04-territory.js` (loss), `vsArrive` and `krLand` (alien),
  `fireIPBM` (spaceBattle); `MUS_CUE_RANK`), `musSongFor(mood, peek)` (never `MUS.lastId`, nor a song that failed
  (`MUS.bad`), nor a late / not-yet song; a fresh cue's song first; then the theme for a new world, Fimbulwinter's Call
  for the first war; else weighted by how long ago it played), `musProfileFor(mood)`, `musGenMood`, `musWrite(mood)`.
  `musStart` plays a song through `MUS.el` (or a backup buffer); a song that can't load is marked bad and a backup piece
  stands in (`MUS.backupNow`). `stepMusic` after a song: a quiet gap, or (`MUS_CFG.fillChance`) a short gap and a
  backup piece (`MUS.fill`); 1.70.1: after a song, `MUS.genTurn` (chance `MUS_CFG.genShare`) makes the next piece the
  game's own, unless a cue, the new world's theme or the first war wants its song. The backup writers (`musPeace`, `musWar`, `musSpace`) follow `MUS.prof` (set by
  `musRender(mood, g, prof)`) through `musKeyOf`. `musPlayNow(kind, arg)` for the lab ('song', 'mood', 'cue', 'gen').
- **Music** (`js/46-music.js`, 1.69): `MUS` (the conductor's state: `cur` the piece playing `{mood, src|el, gain, end,
  track?, lab?}`, `next` the piece written and waiting, `busy` (writing one), `gapUntil`, `mood`/`since`, `epicT`,
  `played` (when each of the owner's songs last played, game time), `first` (the theme comes first), `el`/`elGain`
  (the one player for the owner's songs, made and started silently on the tap that turns music on, so iPhones let it
  play later), `last`, `rs` (the music's own dice: never `Math.random`), `labG`), `MUS_CFG` (sample rate 32 kHz, gaps,
  the epic battle's measure, the long peace, each mood's loudness), `MUS_TRACKS` (moment → files in `music/`),
  `MUS_ERA` (ten ages → four sounds). Timbres: `MUS_TIMBRE` / `musCoef` (one cycle of each instrument shaped by
  formants, cached; played with `createPeriodicWave`: choir vowels, strings, reed, horn, synth). `musBand(ac)` makes the
  instruments for one recording (`voice`, `pluck`, `piano`, `bell`, `shout`, `taiko`, `frame`, `snare`, `hat`, `timp`,
  `kick`, `bass`, `swell`) with a hall reverb and a compressor. `musCompose(mood, g)` writes a piece as a list of
  notes (`musPeace`, `musWar`, `musSpace`, `musThemePiece`; `MUS_THEME` holds the theme's chords, tune and the horn
  calls; `MUS_MAJ` turns it major). Since 1.69.1 every piece is generated fresh from building blocks: `MUS_SCALES`,
  `MUS_NEXT` (where each chord likes to go), `musDeg`, `musChord`, `musProg` (a progression leaning home), `musVoice`
  (smooth chord placement), `musMotif` / `musMelody` (a motif grown into a melody over the chords, strong notes on the
  chord), `musPattern` (arpeggio, Alberti, pulse, broken), `musBeat` (a 16-step drum bar); `musRender` records it in an `OfflineAudioContext` (quick: about a third of its
  length in Chrome here) and evens its loudness. `musMood()` (epic / war / golden / space / peace), `musTrackFor`,
  `musStart`, `musFadeOut`, `stepMusic()` (from `frame()` after `stepSound`, works once a second: ends a piece, fades a
  piece the mood has left (calm ↔ war after 8 s; war → epic when a song is free), writes the next piece in the quiet
  gap, starts it when the gap is over), `musMute(off)` (from `toggleMute`), `musPlayNow(mood, track)` (the Music lab).
  In 1.76, musBoot reads the device mute setting for Continue. musTitle and musIntro share one media player.
  musRemember writes mute to a separate local key. Title plays leave the gameplay music flags alone.
- **Sound** (just before "notifications and questions"; **switched off since 1.69**, `SND_FX = false`: `sndInit` makes
  the audio context without fetching the recordings, `stepSound` and `sndTapBuilder` do nothing; `toggleMute` is the
  music's button and calls `musMute`): `SND` (state: `muted`, `ctx`, `buf`, `loops`, `clashes`,
  `crews`, `talking`), `SND_ZOOM` (fade: silent at or below zoom 13, full only at `CFG.zoomMax` 40, curve 1.6;
  builder taps from zoom 25), `SND_KIND` (hauler model → sound; `etruck` is `null` = silent), `SND_LOOPS`,
  `SND_LEVEL`, `SND_NEAREST`, `SND_WORKER1`, `SND_FILES`, `sndZoom(z)`, `sndLoopify` (crossfades a loop's end into
  its start so it repeats without a gap), `sndInit` (makes the Web Audio context on the first unmute and loads
  `sounds/*.mp3`), `toggleMute`, `stepSound` (called every frame from `frame()` after `render`), `sndClash(x, y)`
  (called where nations fight each other), `crewPos(b, k, z)` (where builder k of a site stands; used by `drawCrew`
  and for taps), `sndTapBuilder(x, y)` (called from `clickAt`), `sndBuilderSays`, `sndTalking`. The mute button is
  `#cmdmenu button[data-act="mute"]` in `index.html` (handled in the `#cmdmenu` click handler; its icon is set in
  `updateCmdMenu`).
- **Tutorial** (just before "notifications and questions", after Sound): `TUT` (state: `on`, `part` = `'core'` or
  `'adv'`, `i` = step, `asking` = the skip question is showing), `TUT_STEPS.core` / `TUT_STEPS.adv` (each step:
  `title`, `text`, `pic` (sprite names drawn from `SVG`), and optionally `el` (a CSS selector to ring), `map` (a
  function giving a map spot to ring), `cam` (moves the camera), `first`, `last`), `tutStart(part, i)`, `tutEnd`,
  `tutShow`, `tutAct`, `tutFrame` (every frame from `frame()`: places the ring `#tut-hl` and moves the card `#tut`
  to the half of the screen away from it), `tutLook(p, z)`, `tutHome`, `tutPic`. The pause is one line in `frame()`
  (`if (TUT.on && !MP.role && game.time > 0.5) acc = 0`). Offered from `init()` on a new world (in place of the old
  "Welcome" note) and in `mpOnMsg` on `hello` for a joining player (not when a Rivals guest comes back to their own
  realm). The 📖 button is `#cmdmenu button[data-act="tutorial"]`. **If you change a feature the tutorial
  describes, update its text too.**
- **Round 20 helpers:** `stampWorld` / `marksHere()` (the served/worked tile marks are shared by all worlds: call
  `marksHere()` before reading `isServed` / `isHarvested` for the world in hand), `inHand(v)` (a hauler's load that
  belongs to an import or consignment, saved as a hub job with `at: -1`), `dropHeld` (touch/keys reset on blur),
  `colonyHint` (the colony-pick Cancel banner), `sendColony(pad, w, tx, ty)`, the co-op setters `setAutoDefend`,
  `setRecruit`, `setWarhead`, (`setPadPaused`, `stopPadSupply`, `setPadSupply`, `setPadOnly`: removed in v80, see Launch
  missions), `aiSet(b, key, value, sub)`, and Rivals `RIV_HELD` / `rivGiveBack`.
- **Round 21 helpers:** the stand-ins for older browsers at the very top of the file; `byType(t)` / `byTypes(...ts)`
  (buildings by type, in list order; `typeVer`, `bldVer`), `siteBlds()` (buildings with a site, once per step),
  `gearFrame`, `FRAME_BUDGET` / `slowFrames` / `slowN` / `slowSaid` (in `init`'s frame loop), `checkFresh` (newer version
  online → save and reload once; `sessionStorage` key `gt-fresh`), `saveWarned`, the repeating-error notice in `guard`,
  `opt.maxExp` on `shipGoods` (passed to `tradePath`). **When you add a scan of all buildings for one type, use
  `byType`**; when you change a building's `type` anywhere new, bump `typeVer`.
- **Sending a game (round 22):** `save.html` packs the save (`game-trial-save-v2`, else a `game-trial-mp-…` one) as
  gzip (`CompressionStream`, iOS 16.4+; else plain) in base64url: `g…` or `j…`. Link: `save.html#<payload>`, used when
  it is at most `LINK_MAX` = 60,000 characters (WhatsApp's limit is 65,536); else the same text as a file
  `game-trial-save.txt` (share menu with files, or a download). Opening (`#…` or a picked file): unpacked, put in
  `window.name` as `gtshared:<json>`, then `./?shared=1`. In the code: `SHARED` (`js/03-world-mapgen.js`, read before `SEED`),
  `SAVE_KEY` becomes `game-trial-shared-view`, `noSave` is set after loading, `sharedHint()` (the banner, with Back to
  my game), `sendMyGame()` (Command button `data-act="sendsave"`), and a shared game that fails to load clears
  `window.name` before its reload (no loop). **To read a payload yourself:** strip up to `#`, base64url-decode, gunzip
  if it starts with `g` (e.g. Python `gzip.decompress(base64.urlsafe_b64decode(p[1:] + '=' * (-len(p[1:]) % 4)))`),
  and you have the save JSON; load it in a test with `localStorage.setItem('game-trial-save-v2', json)` after
  `stopSaving()` and `noSave = true`, then reload.
- **Speed (round 24; every change gives the same game, see `docs/decisions.md`, Round 24):**
  - *Drawing.* `render()` sets the view box `VIEW` (`setView`) and calls `render0()` (the old body). Lines wholly off
    screen are skipped (`inView`, `tilesBox`, `ptsBox`, `lineSeen`, boxes cached in `boxCache`); long lines are traced
    only near the screen (`tracePath`, `traceLine`, air routes cut with `clipSeg`), and the part left out is given as the
    dash offset (`setDashOff`, cumulative lengths `tileCum`), so dashes don't move. **`ctx.beginPath` is patched**
    (`patchBeginPath`) to put the dash offset back to 0 after such a line; **the game itself never sets
    `lineDashOffset`** (if you need it, set it after `beginPath`). **`ctx` is a `let`**: `cachedLayer(L, key, draw)`
    draws the route lines (`linkLayer`: road links, rail, air) into a canvas of their own while the camera stands still
    and puts that picture on screen each frame; the key holds camera, screen, world, the links and Masonry. **Anything
    drawn in a cached layer must depend only on what is in its key** (nothing animated). `pill` draws nothing wholly
    off screen (it used to slide far-off labels onto the edge). Map-view hub icons are made once (`mapIcon`,
    `iconSeen` skips the same icon on the same spot). Far out (zoom < 0.7) only the top house dot per half pixel is
    drawn (`drawSettlementPixels`). `gearFrame(ang, small)` has a 36-pixel set. Stars are skipped when the map fills
    the screen. Scaffolding is one stroke (`drawCrew`).
  - *Steps.* `tilePath`: typed heap (`HEAP_I`, `HEAP_F`), each tile's cost asked once per search (`AS_CS`, `AS_CV`),
    `D8X/D8Y/D8D`: the same search, step for step. `reachOf(R)`: the reach offsets, in the old loop order.
    `recomputeLand` reuses the last count when nothing changed (`landKey`; **`landVer` goes up in `paintTerr`,
    `repaintTile`, the merge relabelling in `recomputeNetwork` and `loadGame`: if you ever change `owner`, `aiOf`,
    `countryOf` or `biome` without calling one of those, bump `landVer` yourself**). `depositTiles()`: all deposit tiles
    in one flat list (rebuilt when a deposit gains or loses tiles). `nearestSettlement` skips settlements that can't be
    nearer; `carNextJob` does its costly checks (`here`, `landSettlement`, `quayLoad`) only for a pickup or export
    that would be the best yet, and sorts sites by distances worked out once. `explode` recounts only when a building
    or wall was in the blast. `byType` and `buildingAt` keep one index per world's building list (`byTypeIdx`,
    `bldMaps`), so `useWorld` no longer bumps `bldVer` / `graphVer`. The per-route step work skips resources neither
    end makes and empty quays. `CAR_THINK_MS` is a `let` so tests can lift it.
- **Cutscenes (round 25)** (just before the tutorial section): `CUT` (state: `on`, `id`, `t`, `v0`
  = the camera to return to, `S` = the scene's data: `main` (your main territory: `cutMain`), `rivals` (`cutRivals`),
  `cover` = the scene's own picture covers the screen so the game isn't drawn), the overlay canvas `cutCv` (`#cut`,
  styles at the end of `style.css`; `body.cutting` hides every other element), `cutStart(id, { one, rivals, main, level, done })`,
  `cutEnd`, `cutBefore(dt)` (moves the camera, from `frame()` before `render`) and `cutAfter()` (draws over the game,
  after `render`). In `frame()`: `if (CUT.on) acc = 0` (paused, multiplayer too), no pan keys or camera animation, and
  `render` is skipped while `CUT.cover`. `saveGame` and the key handler do nothing while `CUT.on`. Scenes:
  `CUT_SCENES` = lists of parts `{ d, cam(e, t, S), draw(g, e, t, S), cover }`: `creative`, `kings` / `kings2` /
  `kings3` (made by `cutKingScene(level)`; its text part's length is set by `cutFitText`), `aliens`, `galaxy`. Texts in
  `CUT_TEXT`. Drawing: `cutText` (letter by letter, wrapped, `cutN`), `cutSky`, `cutFade`, `cutRing`, `cutBoom`,
  `cutKing` / `cutKings` (ranks) / `cutHall`, `cutAlienShip`, `cutDreadnought`, `cutAlien`, `cutHand`, `cutGalaxy`
  (drawn once), `cutCockpit`, `cutBlackHole`, `cutCrater` / `cutEjecta` / `cutFireball` / `cutSmoke` / `cutPlume` (the impact), `cutPlanetZoom` /
  `cutPlanet` / `cutPlanetOnScreen`, `cutCam`. Ships: `cutAlienShip(g, x, y, s, t, ang, { shadow, fire })`, `cutDreadnought(g, x, y, s, t, charge, ang)` (seen from above; `ang` = where the nose points), `cutShipFlare`, `cutBarePlanet`. (The `?cutscene=` preview links of the approval rounds are gone.)
  **When they play** (right after `cutRivals`): `game.cutState` = `{ seen, kings, doomed, pending, mode0 }` (saved with
  the home world in `saveGame` / `loadGame`; `cutState()` makes it). `askCreative` (the stern question; `toggleDebug`
  calls it when switching on) → `debugOn` (the old switching-on code) and, once, `cutPlay('creative')`. `init` calls
  `cutOnOpen` 1.2 s after loading a saved game, except: a copy someone sent, the multiplayer guest, the game's own
  update reload (`checkFresh` sets `sessionStorage` `gt-fresh-now`, read and cleared in `init`), and a Playwright browser
  (`navigator.webdriver`) unless the URL has `&cuttest=1`. `cutOnOpen`: an owed scene (`pending`) → `cutWipe`; no rival
  on the home world (`homeRivals`) → `cutWipe('galaxy')`; `doomed` or mode Murder → `cutWipe('aliens')`; else
  `cutRaiseKings` (level = kings count, max 3; mode up two in `CUT_MODES` or Murder with one rival; `cutGangUp`; level 3
  sets `doomed`). **Everything is saved before the scene starts.** `cutWipe` ends with `newGame(mode0)`. Multiplayer:
  `cutPlay` (host) sends `{ t: 'cut', id, level, one, main, rivals }` (`MP.cutMsg`, re-sent on `hello` / `back` if the
  friend wasn't in), the guest's `mpOnMsg` → `cutFromHost`; after an alien scene the guest also calls `newGame`.
  Renaming: `setInsignia(C, hex, sign, name)` (an MP order already), `cleanName`, `NAME_MAX` (20), `escAttr`, the
  `#ins-name` box in `showInsignia`.
- **Round 26:**
  - *Peace* (item 3; v82 below): `setWar('P', n, false)` sets `n.peaceP` (time of peace) and calls `callOff(n)` (every attack on
    that nation done with `calledOff`; armies marching to it re-routed home; `endAttack` gives one "called off" toast).
    1.68 hydrogen bomb: `CFG.hbomb {radius 35, damage 400, kill 10, cost}`, tech `hbomb`; `game.warhead === 'hbomb'`
    (`setWarhead`, an MP order); `fireMissile` / `sendBomber` (`B.hb`) / `fireIPBM` pass `nuke: 'h'` to `explode`, which
    uses `CFG.hbomb`, adds `styleAdd('hnukes')` (`aggression()` +6 each, so with `nukes` = 3 nukes; the aliens see 1)
    and a blast `{hb: 1, life: 5}` drawn by `drawHBomb` (js/31); `nukeFallout` burns out the whole radius and kills ×10
    (cap 0.98). The nations never fire nuclear weapons (owner's item 4 pending).
    Missiles, bombers and interplanetary missiles carry `at` (launch time); `explode` / `nukeFallout(x, y, R, m)` don't
    `provoke` when `firedBeforePeace(m, who)`. `quietClaim` (counter, before `claim`): land handed over (`handOver`,
    total surrender in `doSurrender`) no longer calls `provoke` (it used to restart the war at once: a real bug).
    v82: `PEACE_HOLD` (300 s) / `peaceHolds(n)`: a nation doesn't declare war on you (the war roll in `aiThink`, and the
    "insult" after a refused demand) for 5 min after peace; `autoDefend`'s "go back for a fortress they took" only runs
    against a nation you're at war with (at peace it marched in, `claim` provoked, and the war was back).
  - *Chip factories* (item 7): `C.chip = { off, stop: { on, n }, keep: { on, n } }` (saved with the territory, copied in
    co-op), `chipSet(C)`, `CHIP_DEF` (200 chips / 100 silicon, *AI's defaults*), `compLvl(C)` (−1 none, 0 central …
    3 C.A.I.S.), `setChipFabs(cid, key, value)` (in `MP_ORDERS`), `chipHalt(C, was)` (with 1 chip / 2 silicon of slack
    before restarting), `stepChipFabs` sets `b.halt` (`'off'`, `'stop'`, `'keep'`): a halted factory makes nothing and
    `recomputeBuildings` counts no power for it. Card: `chipCard` (buttons with class `mini` for the rules, ✎ opens a
    number box `#chip-n`). "Stop at" needs any computer, "keep" needs the M.C.C.S. or later.
  - *One-way rockets* (item 5): `b.made` (rockets this pad has built) and `b.rocketQ` (ordered, waiting) on a pad
    (saved in `sp.made` / `sp.q`; an old save's pad counts as having made one if it holds a rocket). In `stepPads`: a pad
    builds a rocket by itself only if it has never made one, or one is queued (`orderRocket(i)` / `cancelRocket(i)`, in
    `MP_ORDERS`, max 20), or it supplies a station. Price `rocketCost(C)` = `CFG.rocket.iron` less `ROCKET_OFF` by
    `compLvl` (0 / 5 / 10 / 15%). `padJob(b)` = `'supply'`, `'dyson'` or `'warp'` (a megaproject's pad, only while
    `megaByShuttle()` is false) and `padJobText`: the card's first line says "Occupied: …" and every pad button made
    after `b0` is greyed except those with `keep` (Pause, Stop supplying; Deconstruct and Connect to road come from
    outside the pad block). Megaprojects (`stepMega`): without reusable rockets each load also costs a rocket (iron) from
    its pad; with them (`megaByShuttle()`: Reusable Rockets researched and at least one bought) a docked, empty reusable
    rocket fuelled to 90%+ on any world takes the load (`sh.state = 'mega'`, fuel used up, `M.run.sh`), and
    `megaShuttleBack` docks it again empty at the end of the return leg (an old save reloads it docked).
  - *Answers from nations* (item 4): `notify(title, body, buttons, onExpire, onClick, stay)`: with `stay` the notice
    (class `note stay`, gold edge) never fades or gets pushed out by news; a tap closes it (and opens their panel); at
    most 4 are kept (on a phone one shows at a time, as for all news). The diplomacy `envoy(label, decide, then)` takes
    the text of what follows an acceptance; `stepEnvoys` adds the change in their opinion of you (`getOp` before and
    after), writes "→ …" under the reason, and logs it with `replyLog(n, …)` in `n.replies` (last 5, not saved), shown on
    the nation's panel as "THEIR RECENT ANSWERS" (`.dp-replies`). Asking every nation: also lasting, also logged.
  - *Walls and haulers* (item 2): `WBLK` (wall tiles a hauler can't cross: every standing (not breached) wall tile of
    yours plus the corner tiles of its diagonal steps (`wallSolid(w)`), except fortress tiles (the gates) and `w.gaps`)
    and `WSIDE` (land right beside a wall), rebuilt by `wallBlocks()` from `markNet` (`wallVer` goes up each time).
    `w.gaps` (saved in the wall's extras): worked out once, when `wallBlocks` first sees the wall, as the tiles where a
    road already runs (so old saves get gaps wherever roads cross now). Haulers (`carProf` / `haulProf` have `hauler`):
    `keepOnLand` uses `crossesBlock` (water or `WBLK`, the end tiles excepted) and `landWay(…, hb)` (A* with `WBLK`
    impassable and `hSpeed`); `offTime(…, hauler)` and `moveAlong` (gate `'road'`) use `hSpeed` = `WALL_SIDE` (0.7) of
    road speed beside a wall. Car graph `wall` speed stays 0 (they don't ride on the wall itself). Goods shipments
    (`shipGoods` without troops; nations' trade porters too) use `tradePath(…, blk)`; troops are not blocked. Roads:
    `netCost` makes `WBLK` impassable for your roads; `makeLine` drops the corner rounding if it would clip a wall;
    `roadThroughWalls(L, dry)` refuses a line through a wall except within 2 tiles of a fortress (those tiles become
    gaps); checked for new settlement roads, relaid roads, bridge roads, Connect to road (`connectPlan` says why), spur
    roads and the C.A.I.S. road restructuring. Gaps are drawn as a patch of road across the wall (`drawWallLine`).
  - *Troops behind a wall* (item 1): in `autoDefend`, each wave first asks `beyondWall(r)` (worked out every 4 s, kept on
    the wave as `r.bw`): the nearest standing wall of that territory within 30 tiles, and which side of it the wave is on
    against the territory's central settlement (the wall's line seen locally, `sideOfW`). On the far side: `depth` (rays
    straight out from the wall near the wave over your land and land just lost, max 80), `mine` (a building or road
    of yours beyond that stretch of wall, not past its ends), `force` (troops in the forts of that wall group and on
    their way there) against the wave (`WALL_OUT`: stronger by 25%+ → out from 15 tiles deep, within 25% → 30, weaker →
    never; `mine` → out unless weaker). Held (`r.atWall`): no defenders are sent, and the land it took beyond the wall
    is dropped from `game.lost` (not taken back). `wallGarrisons` still gathers the wall's troops at the fort nearest
    the threat. A wave on your side of the wall is met as before.
  - *The C.A.I.S.'s collectors* (item 6, in `aiDoBuild`): a farm only after the territory's net wheat
    (`C.prod.wheat` − people × `CFG.wheat.perPerson` − `C.feedWheat`, i.e. what the fields yield whether or not it was
    carried in) has been short for `AI_COLLECT.farmShort` (45 s) (`A.wheatShort`). Collectors: `aiCollectorSpot(C, d,
    type)` (cluster tiles no collector reaches, `claimedTile` counts sites too; none if it's under `minNew` 6 tiles and
    `minShare` 30% of the cluster, unless nothing works it yet; the free spot within reach+6 of their middle that reaches
    the most). `aiPruneCollectors(b, C)` every 60 s: a cabin, camp, derrick or refinery that works nothing nobody else
    does is deconstructed (`razeOrder`), one at a time, with a log line. Nations (in their build step): one camp per iron
    cluster, on the tile reaching the most iron no camp of theirs reaches, another only on the same "good part" rule.
  - *Hadrian's Gambit* (item 8, `aiDoGambit`, every 8 s): `gambitEdges(C)` samples up to 4,000 tiles in the territory's
    box (`C.box`) for border tiles, each with its outward direction, `near` (a nation not allied with you within
    `GAMBIT.threat` 40 tiles) or else a nation within `GAMBIT.far` 120 tiles out that way (open land or sea: a line only
    after the nation-facing ones), and `width` (your land straight back from it). A fort goes up `inset` 3 tiles inside an
    edge with no line fort (`b.gl`, saved) within `spacing` 18 tiles, unless a wall or line fort stands within the gap
    straight behind it (`behind`): 25 tiles where `near`, else 30 to 60 by `width` (thin land 30, wide 60). Walls join
    line forts within `link` 28 tiles, nearest first, at most two walls per fort, only if the wall's middle runs near the
    border, and never closing a triangle. Old walls and forts are left as they are (forts without `gl` aren't linked by it).
    Wall upgrades (step 3) as before.
- **Speed, round 27** (the owner's own lagging game, `tests/fixtures/owner-lag.txt`):
  - *Plane shadows:* `ctx.filter = 'brightness(0)'` per plane per frame (and the bombers' shadow, and the green tint of
    troops crossing water by themselves) cost a full extra drawing pass each: 11 planes in the air took ~55–100 ms of a
    ~100 ms frame zoomed out. Now `spriteShadow(img)` (a black silhouette made once, `shadowCache`) and
    `spriteTint(img, filter)` (`tintCache`). **Don't set `ctx.filter` while drawing the map**: make a tinted copy once.
  - *Route search:* `findRoute0`'s Dijkstra picked the next junction by scanning the whole list (`dist`) each time; now a
    heap (`HD`/`HO`/`HN`, ties broken by `ord` = order first reached, exactly the old scan's choice); `near` keeps the 5
    nearest with a stable insertion instead of sorting every junction.
  - *Bases → fortresses:* `garrisonRoute(b, f)` remembers `armyRoute` results (`garRouteMemo`), cleared when
    `graphSig(G)` (a fingerprint of every network line's points and of `NET`) changes; the network object is rebuilt
    often without changing.
  - *Walls:* `wallVer` now moves only when `WBLK`, `WSIDE` or `NET` really changed (`wallSig`), so remembered hauler
    ways (`landWay`, trade paths) aren't thrown away at every `markNet`.
  - *A real bug fixed (round 26's):* `WBLK`, `WSIDE`, `wallVer`, `wallSig` were one set for all worlds, so a world with no
    walls (Moon, Aries) wiped home's: home haulers then walked through walls until home's network was next redone. They
    are now kept per world (`stashWorld` / `useWorld`, made fresh in `genWorld`).
  - Checked with `perf_eq.mjs`: identical on the friend's game; on the owner's game identical to the published code
    with only that world bug fixed in it (the bug fix itself changes which way some haulers go).
  - Tools: `perf_prof.mjs` (CPU profile of drawing or steps, top functions) and `perf_parts.mjs` (each drawing part
    switched off in turn: what it costs).
- **1.59 (Build menu, Upgrade all, diplomacy and trade tidied):**
  - *Build menu:* `bmTypes()` (`js/23-hud-menus-cards.js`): unlocked types minus every type an unlocked better version
    upgrades (`from`), unless that version uses power the active domain hasn't spare (`C.mw.max − C.mw.need < use`);
    `bmFilterRow` hides kinds with nothing listed; crafts only when researched. Costs shown are each type's own;
    `ladderSteps(type, null)` returns `[type]` (built straight away: own price); `canBuild` lets a mining rig (array
    `from`) be built straight away beside a deposit; `harvestWhy` checks it.
  - *Upgrade all* (`js/42-storage-sales.js`): `UPFAM` (`farm`, `mine`), `upFamOf`, `nextUp(type)`, `setAutoUp(fam, on)`
    (in `MP_ORDERS`), `stepAutoUp(dt)` from `tick` every 3 s per world (`autoUpT[WORLD]`); `game.autoUp` saved
    (`autoUp`). The card switch is in `showBuildingCard` (`js/07-trade.js`).
  - *Diplomacy:* `renderDiplomacy` panes rebuilt (Talk / Deals / Pressure); tribute in the `demandask` window
    (`js/36-protectorates-diplomacy.js`). `treatiesWindow` is no longer opened from the panel.
  - *Trade:* `bestPartner(get, give)`; `TR.edit` (number box), `TR.cfg` (⚙ settings); the sell-excess switch for the
    picked good is a row in the standing deals (`data-sx`).
- **1.67 (rocket fixes, `js/21-space.js` unless named):** shuttle states gain `'orbit'` (`sh.orbW`, `sh.stop`, `sh.oa`
  angle, `sh.look`; saved like `'fly'`: back on its launch pad) and `'stored'` (`sh.at` = `sh.pad` = the factory's tile,
  `sh.upDone`; saved as `sto: 1`). `landSpots(w)`, `spotOpen(i, but)` (inside `onWorld`), `openSpot(w, near, sh)`; the arrival
  part of `stepShuttlesAir` uses them before the old lpad / turn-back / open-ground rules. `STORE { idle, long, refit,
  wait }`, `shToStore(sh, C, from)`, `shSpare(sh)` (idle on a pad or stored: used by `reuseFree`, `reuseBuildOk`,
  `mqRecall`, `mqRelocate`, `stepFabs`, `rocketSurplus`); `SH_SITS` holds `'mega'` too. Tow completion (`carArrive`
  'towed', `js/14-fleet-porters.js`) stores the rocket when `towTo` is a rocket factory. Models: `mkCost(mk)`, `mkOk(k)`,
  `bestMkOk()`, `reuseNeed(C)`, `fabMk(C, need)`; `F.cur.mk`. Settling: `SETTLE { people: 60, keep, hold: 1.5, pickMk: 1 }`,
  `settleHold(mk)`. Stations: `isMoonWorld(w)`, `stW(st)`, `st.w` / order `o.w` / supply run `r.w`; `drawOrbitHere(z)` (each
  world's stations, supply rockets and orbit-waiting rockets; `js/18-solar-system.js` calls it on other worlds), station
  clicks filtered by world (`js/22-input-camera.js`). Hand-flown colony: `f.col` (set in `launchRocket`), `flightColony(f)`
  (from `stepSpace`), `game.rkLand`, `rkPick()`, `rkDown(R, tx, ty)`; `pickColonySite` and the cancel paths handle
  `colonyFrom.rk`; `stepColonyShips` sets `S.rk = 1` (saved as `rk` on the building); `rkTowerSprite(b)`
  (`js/35-age-styles.js`) drawn by `drawSettlementDetail`. Space lab: ⚡ two rockets arrive at once.
- **1.66.1 (Grok's review R01, speed):** `js/08-roads-paths.js`: `slowVer`/`slowSig` (roads on MOUNTAIN or POLAR tiles) and
  `hbVer`/`hbSig` (WBLK, WSIDE and those roads), both made in `wallBlocks()` and swapped per world in `stashWorld`/`useWorld`;
  `landWay`'s two cache keys end in `'h' + hbVer` (haulers keeping clear of walls) or `'r' + slowVer` (everything else).
  `wallVer` (every road) still keys the trade routes in `js/07-trade.js`. `js/41-dispatch.js`: `cellKey(gx, gy)` (number key
  of a grid cell, used by `freeGrid` and `nearestFree`), and `nearestFree` scans only each ring's edge in the old order.
  `js/18-solar-system.js` `drawTroops`: `T0 = ctx.getTransform()` and `ctx.setTransform(six numbers)` per hauler; `towing`
  map of shuttles per frame.
- **1.66 (the nations learn from players' games, `js/05-nations.js`):** `MODES[m].learn` (Normal 0.25, Hard and Murder 1)
  and `.best` (Hard and Murder 1), `.tileCap` (Hard 2, Murder 2.5: `CFG.ai.maxTiles` × it when `best`); `lessonK(n, k)` (0 for
  dumb nations); `LESSONS` (`value` per deposit type, `terrain`, `inset` per weapon type, `hoard` 0.5, `fortTiles` 3000,
  `townGap`); `aiThreat(n)` (a tile of yours from `n.warFront` when you are a danger, else a tile of a nation at war with
  it from `aiBorders`); `aiDefSpot(n, type, towns)` (with chance `learn`: silo near the centre, airdef by the biggest
  town, fort/turret/mortar/base `inset` tiles from the threat toward the nation's centre; -1 = the old `aiSpot` near a
  town); `aiLandScore(i, L)` subtracted from a free tile's distance in the expand step (which looks at 50 + 40·learn
  tiles). In `aiThink`: `Ln`, `hoard`, the fort cap + `Ln·tiles/fortTiles`, bases × `hoard`, up to `1 + 2·Ln` weapons a think, `12·Ln`
  extra town tries 10-16 tiles from an old town; the raid `ready` threshold rises with `n.beaten` (not saved; set in
  `stepRaid` when a wave ends with `r.took` < 10), budget +60% when the army is over 70% of its cap. `aiTrain`: × `big`
  (1 + best · min(4, cap/5000), × 1.4 while over half its iron store).
- **1.58 (the dumb nations, outlines, random start):**
  - *Map:* `DUMB_NEW` (`js/03-world-mapgen.js`; saved as `dumbMap`; a joining friend learns it from the host's `hello`,
    localStorage `gt-dumb-<code>`; in the lab only for `?lab=dumb`). `chooseSpawnAnywhere()` (own random numbers, so the
    rest of the map is made the same) when `DUMB_NEW`. `spawnNations`: real nations at least `CFG.dumb.realFar` from
    you, then `spawnDumb(centers)` (own random numbers): the land nearest a centre with a ragged edge, `CFG.dumb.tiles`.
  - *The nations:* `n.dumb` (set when made; the pers id `'dumb'` is saved with the nation), `isDumb`, `talks`,
    `dumbMind`, `DUMB_FORMS`. `aiThink`: a dumb one declares war on you at `CFG.dumb.warChance` a think and its war ends
    after `n.warLen` (`warLen` range) unless a raid is out. `aiRelations` hands pairs with a dumb nation to
    `dumbPair(A, B, war, touch)` (wars start and end; end times in `game.dumbWars`, not saved: set again lazily).
    Left out of: `driftOpinions`, `aiOffers`, `knownNations`, `tradeNations`, the market's supply and demand, gouging,
    `popularity`, the C.A.I.S.'s trades, `mpPickNation`, `labNear`. `openDiplomacy` shows `dumbCard(n)` instead; the
    at-war tap has no Talk for them. Research: `pers.research` 0.6.
  - *Outlines:* `NMARK_RGB`, `nationMark(n)` (3 red: at war with you or an ally of yours; 1 green: allied; 2 blue: your
    protectorate, `treaty('guarantee')`, `treaty('defense')`), `nationMarks()` (from `render0`, once a second: `n._mk`,
    and a nation whose mark changed is repainted on the world on screen; `NMARK.painted[world]`). `paintTerr` uses the
    mark for a nation's edge, else its colour × 0.75 (dumb: × `CFG.dumb.edge`).
- **1.57 (dozens of planets; owner's answers in decisions, "Dozens of planets"):**
  - *Stepping:* `tickAll` runs home (`tick(dt, true)`) then `stepPlanets(dt, was)`: `JUMP` (`perStep` 1, `most` 20,
    `quiet` 20), `jumpAcc[w]` (time waiting), `jumpN`, `planetBusy(w)` (a living domain with tiles there),
    `watchedPlanet(w, was)` (on screen, or `MP.peerWorld`). Busy unwatched planets step when `(jumpN + w) % K === 0` with
    `K = clamp(ceil(busy / perStep), 1, most)` and `dt = jumpAcc[w]`. `viewW` is the planet on screen (set in `tickAll`).
    Multiplayer: every message carries `vw` (`mpSend`), read into `MP.peerWorld` (`mpOnData`).
  - *Pictures:* `picsOff` and `terrVer` are per-world (in `stashWorld`/`useWorld`). `PICS` (`keep` 3, `recent`, `job`),
    `picsWanted(w)`, `paintPictures()` (land + both territory layers, whole), `putPicturesAway()` (canvases to 0×0,
    layer images dropped, `FOGC.blur[w]` cleared), `picsUse()` (from `render0`), `picsAhead(w)` (from `render0` while
    `cam.follow` is a planet's body: 4 ms of rows a frame into `PICS.job`). `paintTerr` and `flushLayer` do nothing to a
    layer without its image; `loadGame` paints only a planet that will be seen (`picsWanted`).
  - *Memory:* `genWorld` sets `moist = null` once a planet is made (only map-making reads it).
  - *Saving:* `fflate.min.js` (loaded first); `packSave(json)` / `unpackSave(t)` / `readSave(key)` in
    `js/03-world-mapgen.js` ("Z1", byte count, ":", 15 bits a character from U+0020); `saveGame` packs at or above
    `SAVE_PACK_AT` (1,000,000) or when the plain save doesn't fit; `SAVED` reads either; `save.html` has `readLocal`.
    `SAVE_T` (last save's ms and time): the 20 s autosave in `game.js` skips while a save took over 250 ms and the last
    was under a minute ago.
- **1.56 (less lag; checked IDENTICAL):**
  - *Settlements:* `drawSettlementPixels` is a `cachedLayer` (`settleLayer`) keyed on the camera and a hash of every
    settlement's tile, `_n`, `_lvl`, age and ruin; the old body is `drawSettlementPixels0`. Its far-zoom dots were drawn
    inside the per-settlement loop (O(n²)): now once, after it.
  - *Roads:* `drawRoads` draws the lines through `cachedLayer(roadLayer, …)` (`drawRoadLines(z)`), keyed on the camera
    and a hash of each road's ends, lanes, works, side, length and points, `game.connects` and the realms' tech counts
    (their look); road works, selection, walls and nation traffic stay live.
  - *Land:* `drawWorldImage` draws only the visible part of the world image (2-tile margin). `drawSpace`'s rim glow fills
    only the ring 0.9R–1.1R.
  - *Ages:* `realmEra` and `nationEra` remember their answer until the realm's research set grows (`ERA_MEMO`, a
    WeakMap, so nothing new is saved).
  - *Road planning:* `buildRoads` compares only settlements in neighbouring squares of a 40-tile grid, sorts pairs by
    (length, first, second) — the order the full comparison gave — and keeps each side's plan in `roadPlans` (WeakMap by
    `game`, per side) until the side's settlements, the set of road keys or `game.noRoad` change.
  - *Harvest:* `recomputeHarvest`'s two reach loops are written out (like `recomputeLand`'s), skip tiles with no deposit
    first and ask `depVisible` once per kind.
  - *Aiming and goods:* `aiFire` and `yourMortars` skip targets further than the best / the range along one axis before
    working out the distance; `invPull` does the same with `nearInv`.
  - Tools: `perf_vis.mjs` (old vs new pictures, pixel counts and diff images in /tmp/ui), `perf_spikes.mjs` (each step
    part's total and worst, and what the longest steps held; `NAMES=a,b` adds functions), `perf_prof.mjs` now takes
    `PAN=…`, `LINES=fn,…` (hottest lines) and `CALLERS=fn`.
- **Round 28:**
  - *Connect to road:* `PICK_REACH` (30), `besideRoad(b)`, `connectChoices(b)` (the dialog's two choices), `askConnect`,
    `pickTargets(b)`, `pickPlan(b, to)`, `PK` (picking state: `from`, `to`, `P`, `T`; not saved), `startPick`, `pickAt(x, y)`
    (from the top of `clickAt`), `confirmPick`, `cancelPick` (also from `cancelAll`/Esc), `pickHint` (`#pick-hint`, styles at
    the end of `style.css`), `drawPick` (after `drawWallFx` in the map drawing), `connectPick(a, to)` (the order, in
    `MP_ORDERS`; `connectToRoad` now also takes a tile). A picked road is a `game.connects` entry with `pick: true`
    (saved as a 4th element `1`); refs to roads out: `spurRef(c)` (`'p' + tile` for a picked one) and `spurBy(ref)` (used
    by `roadExpandAt` and `roadDelete`). `connectPlan` ignores the building's picked road when looking for the nearest.
  - *Ways for goods:* `WAY` (numbers), `fuelSec(C, r)`, `linkRuns(L, V)`, `haulSecs(C, a, b)` (`findRoute` time,
    remembered 30 s in `wayMemo`), `legScore`, `rideScore`, `bestWay(D, C, site, amt)` (→ `{ kind: 'land' }` or
    `{ kind: 'link', via: [{ a, b, end }, …] }`), `sendBy(D, C, i, res, imp)` (used by `sendImports` and
    `dispatchSupplies`); a consignment keeps its chosen links in `q.via` and `sendConsignment` follows it (falls back to
    `routesTo` if a link is gone). `rescueQuay(L, dt)` / `LINK_DEAD`, `L.deadT` (not saved).
  - *Upkeep:* tiers' `walk` beside `feed`; `v.riding` (set in `stepCars`), `v.moving` is now false while `v.wait` runs.
- **Round 29 (reusable rockets):** `setPadPaused` now calls `shuttleUnload(sh, C)` for a docked reusable rocket (load
  back to stock, plan and claimed shipping orders dropped). `shuttleAside(pi)` (order; `sh.state = 'aside'`,
  `sh.asideSeen`, handled at the top of the non-docked part of `stepShuttlesGround`; saved as `aside: 1|2`; drawn beside
  the pad). Settling: `SETTLE` (people 40, keep 20), `settleLoad(C, hold, how)` (`'wheat'`, `'build'`, `'all'` or a box),
  `shuttlePaid(sh)`, `halfBox`, `settleWhy(sh, w)`, `settleShuttle(pi, w, tx, ty, how)` (order; pushes a colony ship
  with `big: true`), `askSettleGoods` / `askSettleCustom` (`.settle-custom` inputs), and `startColony(b, w, rs)` /
  `pickColonySite` (with `game.colonyFrom.rs` it asks "Are you sure?" and calls `settleShuttle`). Freighters:
  `fillScarce(load, room, C, D)`, `worldTerritories(w)`, plan stops may carry `fwd` (a territory without a pad of its own:
  on landing the goods go on with `sendBy`). Greenhouse farm: only when `game.countries[before]` exists (a new colony).
  Pad card: the paused menu is built after "Make it a freight pad" (`setPadOnly`). Shuttles now also save `mk`.
- **Freight between worlds (v55):** `SH_SITS`, `padTaken(p, but)`, `freightPads()` (every world, every 5 s),
  `freightOwed(C)` (used by `stepFabs`: `owedR`, a `reuse` build with `auto`), `reachFrom(sh, a, b)`, `bestDelivery(sh,
  C)` (the world and territory most short of what C can spare; used by `planShuttle` from home and from other worlds);
  the `landed` step tows only to a free pad; `startLeg` times a trip with `worldGap(sh.w, w)`.
- **One-way rockets on every world (v54):** `!WORLD` checks removed from `fabKinds`, `fabWhy`, `padFree`, `fabHaulJob`,
  `stepFabs`, `runPadJobs`, the pad card (mode switch, status line, Fly the rocket, Let a one-way rocket use the pad, job
  list, colony ships); `padWants` gives a first rocket unasked at home only; `launchColony` uses `worldGap(WORLD, w)`;
  `colonyShipPos` starts a ship from another world at that world's body. Flights carry `f.w` (the world they left from):
  stepped over it (`stepSpace`), drawn only there (`drawFlights` also runs on other worlds), clicked only there, and
  `takeRocket` views it; navigation: `navPos(id)` / `navR` / `navName` (bodies in the sky of the world in hand, via
  `skyShift`; `'home'` = your home world), `navTrip` / `navList` work from the rocket's world; `makeStation` refuses away
  from home.
- **Round 30 part 7 (v53):** see "Trade" above; university upkeep: `UNI_COST`, `TECH_N`, `uniShare(land, techs)`,
  `uniBill()` (yours, every 2 s, all worlds), `perSec`, `stepNationUni` (pays from the nation's stock).
- **Round 30 part 6 (v52):** `CFG.research` (`slow`, `uni`, `uniGold`, `uniWheat`, `printing`), `UNI_GATE`, `myUni`, (v83/v84: `stepUniversity` pays from every territory of yours on the university's world by share of stock; gold in full, wheat as far as it goes: `uniWheatK` (share of the wheat paid lately, smoothed) sets `uniBonus()` = 1 + 0.15 × it; it closes without its gold or under half its wheat, and reopens at `UNI_REOPEN` 20 s of the gold and of half the wheat; the closed notice at most once in `UNI_TELL` 60 s, `uniToldAt`; `game.uniOff` / `setUniOn(on)` (in `MP_ORDERS`, saved as `space.uniOff`): closed by hand, no bill; `uniBill` charges the wheat on the surplus (production − people − `feedWheat`), `UNI_COST` 0.075 + 0.15 × progress; a nation's `n.uni` is now the share of wheat it paid (0.5–1) or false),
  `uniPaidAt` / `uniWorks()` (paid within the last 0.5 s), `anyUni()` (every world; used by `canBuild` and, every 2 s,
  for the research bar's words: `RS.blocked`, `RS.hasUni`), `stepUniversity(dt)` (from `tick`, with `stepFabs`),
  `stepNationUni(n)`, `pickTech(R, score, uni)`, `techMigrate(R)` (on load, also nations), building `university`
  (`BLD_CODE` 34, sprite in `SVG`), new techs `mechanics`, `printing`, `railways`, `refrigeration`, `radio`, `orbital`
  (with `techFx` notes); `station` and the steam train now need `railways`; Radio in the envoy's `wire`; Refrigeration in
  the storage line of the economy step; Orbital in `navList`. Station colours: `myCol` in `drawStations`.
- **v90 (ages, diplomacy, protectorates):**
  - *Room by age:* `AGE_GROW` 0.15, `ageGrowth(R)` (1 + 0.15 × the latest era in a tech set); `recomputeLand` multiplies each
    settlement's `base` by it (yours by `game.research.done`, a nation's by `n.R`) after the cached land count and before
    the dome; `completeTech` sets `game.bldDirty` and calls `newAgeNote(era)` when the era rises; a nation's discovery of
    a new era sets `game.bldDirty` too.
  - *Styles* (`js/35-age-styles.js`): `AGE_STYLE` (age → [style, colour variant]), `AGE_STYLE_NAME`, `AGE_PAL` (palettes),
    `ageHouse`, `ageLandmark`, `ageShapes(st, v)` (h1–h3 houses, c0–c3 centrepieces), `ageSprite(st, v, kind)` (makes
    `SVG`/`RAS` entries named `age{st}_{v}_{kind}` on first use; null until the picture has loaded), `ageSpriteFor(b, kind,
    fallback)` (used by `drawSettlementDetail`), `agePixel(b, type)` (used by `drawSettlementPixels`), `ageOf(b)`,
    `nationEra(n)`, `newAgeNote(era)`.
  - *Diplomacy* (`js/36-protectorates-diplomacy.js`): `TREATY.defense`, `.guarantee`, `.embargo` (with `foe`); `aiTreatyMore`
    (from the end of `aiTreaty`), `signTreatyMore` (from `signTreaty`); `pactsCall(victim, attacker)` (from the top of
    `callAllies`: pacts, guarantees, a protectorate attacked); `tradeBanned(a, b)` (nation-to-nation trade);
    `sidePower`, `powerRatio(a, b)`, `popularity(id)`; `denounce`, `sendGift`, `techsFor`, `aiTechSwap`, `doTechSwap`,
    `aiPeaceRep`, `doPeaceRep`; `DEMANDS`, `demandWhy`, `aiDemand`, `doDemand` (yours of them), `aiDemandYou` (theirs of
    you, idea `dem2` in `aiOffers`), `keptAway`, `tradeOffWith`, `backedOff`; the panel: `dipMoreHtml(n)` (in
    `renderDiplomacy`) and `dipMore(n, act, say2, envoy)` (from `dipAction`: every new option is a `dipAction` word, e.g.
    `t:embargo:3`, `gift:50`, `tech:wheel:masonry`, `rep:100`, `dem:town`, `dem:joinwar:4`, `prot:offer:30:cannon.army40.tr2`,
    `prot:ask`, `prot:release`, `prot:free`, `prot:help`, `aid:war:4`, `aid:send:20:iron=50`), `pickNation`.
  - *Protectorates:* `game.protect` [{ r, s, tax, lim: { cannon, missile, space, ally, war, army, trade: [] }, kind, since,
    next, asks, calm, risk, warned }] (saved at home; the light load copies it), `LIMITS`, `protOf(s)`, `protsBy(r)`,
    `protForbids(id, type)` (nations' `wants`, `tryBuild` via `protObey`), `protStart`, `protEnd`, `protStep` (from
    `stepTreaties`: tax, army cap, `protRebel`, `aidCheck`), `protDefied`, `protObey(kind, detail, go)`, `aidAsk`,
    `aidMenu`, `doAid`, `protWhy`, `aiProtAccept`, `protTermsFrom`, `aiForceProt` (idea `force` in `aiOffers`), `protDialog`,
    `protWord(p)` ('vassal state' for kind `subject`, v93), (the old surrender-dialog box `termsProtHtml` and friends were
    removed in v93: a vassal state is now one of the ways to submit in the terms window), `PROT_OP` 40, `PROT_POWER` 2. Nations: a bound nation (`backedOff`, or a protectorate either way) doesn't declare war on
    you; a protectorate with the war limit (or against its ruler) starts no war; with the ally limit forms no alliance;
    with the space limit puts up no station. Promises saved as `promises` (`peaceWith`, `noTradeP`, `backoffN`).
  - *Between the two players in Rivals (v92):* `rivHuman(id)`, `rivProtOffer(n, role, tax, lim)`, `rivOnProtOffer`,
    `rivOnProtAnswer`, `rivProtEnd(why)`, `rivProtMsg(m)` (from `mpOnMsg` on both sides: `offer`/`answer` of kind `prot`,
    `protEnd`, `tax`, `aidAsk`, `aid`, `aidNo`), `rivAidAsk`, `rivAidMenu`, `ptTerms()` (the dialog's terms as `tax:limits`);
    `protStep` skips a human protectorate's tax on the ruler's side (its own game pays and sends it); `protWhy` skips the
    opinion rule for a human. The Rivals branch of `dipAction` lets `protask` and `prot:*` through.
- **v96 (the test lab):** `js/39-labs.js`. `LAB_ID` (in `js/03-world-mapgen.js`: `?lab=<id>`; the save key becomes
  `game-trial-lab`, nothing is loaded, the seed is 4242) and `LAB` (the lab's entry in `LAB_LIST`, or null). Each entry:
  `id, icon, name, blurb, intro, techs ('*' = all), res, build, cmd, ui ('research' 'trade' 'diplo' 'troops' 'drive'
  'fire'), meet ('all' | 'near'), fog, nations, dis, ev, raid, al, acts(), setup(C)`. Checks used across the game:
  `labBuildOK` (`setTool`, Build cards), `labCmdOK` (`setCmd`, `commandClick`), `labUiOK` (`openDiplomacy`,
  `openTechTree`, the gold box, the research box and label), `labSpeed()` (the frame loop's `acc`), `LAB` in `disStep`,
  `evStep`, `raidStep`, `stepAliens`, `fogNations`, `fogSeeNations`, `discover` (no notice when the map is open). Set-up
  helpers: `labTech`, `labGrow`, `labPlace` (built and finished at once), `labNearWar`, `labForts`, `labSecond` (a
  territory on another landmass), `labTroops`, `labCars`, `labMoods`, `labDisaster`, `labEvent`, `labNextAge`.
  `labStart()` (from `start()` instead of the tutorial), `labBar()`, `labMarks()` (`.lab-x`; a capturing click listener
  blocks crossed-out controls), `LABLOG` / `labLog` / `labReport` / `labBugDialog` / `labBugSend`. `lab.html` loads this
  part alone and builds the list from `LAB_LIST`. Tests: `tests/r62lab.mjs`.
- **v95:** `worldSave` writes `walls` on its own line again: from v82 to v94 a comment left mid-line after `connects`
  silenced it, so walls were never saved. Keep comments at the end of a line, never before more code on it.
- **1.60 (no haze, no discovering):** `fogOn()` in `js/38-explore.js` now returns **false** always, which turns off the
  haze, its picture, explorers, haze taps, discovery notices and `isKnown` (every nation known); the v94 code below is kept,
  dormant. `nationsSeek()` (`!game.debug`) replaced `fogOn()` in `js/05-nations.js`'s two `knowsP` gates (a nation deals
  with you only once it has found you: `fogNations`, still run by `fogTick`). The zoom limit is in `js/22-input-camera.js`
  (see the telescope below). The Exploring lab became `telescope` in `LAB_LIST`.
- **1.62.1, taps on buildings** (`js/22-input-camera.js`): `commandClick` asks `bldUnderTap(wx, wy)` (at zoom ≥ 3) before
  walls, bridges and roads: one of your buildings whose picture covers the tap (a settlement: within
  `(2.5 + level × 0.35) × 0.45` tiles of its drawing's centre; others within 0.75 of the tile's centre), or a settlement
  whose house (`sprawlOf`) stands on the tapped tile.
- **1.62, vassal wars** (`js/36-protectorates-diplomacy.js`): `protStart` calls `vassalWars(p)` for a subject (`kind
  'subject'`) nation: wars with sides its overlord is at peace with end (`setWar`, `vassalCool` sets both `peaceAt`),
  the rest go in `p.follow` (saved with `game.protect`); `vassalFollowStep()` (from `stepTreaties`, after `protStep`)
  ends a followed war when the overlord's ends; `vassalHeld(x, y)` (in `aiRelations`, the dumb nations' wars and
  `aiThink`'s `bound`) stops a vassal starting a war on anyone but its overlord's enemies; `vassalJoins(x, y)` adds a war
  it starts on an overlord's enemy to `p.follow`; `aidCheck` leaves `p.follow` wars out. `warsOf(id)` lists a side's wars.
- **1.62, cut-off pockets** (`js/13-expand-military-walls.js`): `pocketStep(dt)` (from `tick`, every `POCKET.every` 5 s,
  home world, not on the friend's game) looks round tiles noted by `pocketNote(i)` (called by `claim` when it conquers,
  `aiTake`, `aiSeize`, `removeBuilding`), or over the whole map once after `loadGame` and after any new war (`setWar`
  sets `pocketAll`, 1.62.1), and after any peace (`setWar(…, false)` calls `pocketPeace(a, b)`, 1.63: the pair goes in
  `pocketPairs` and counts as at war for the next check): a piece of one side's
  land of at most `POCKET.most` 60 tiles, all round it one side it is at war with or water, no
  settlement, military building or active defender (armies, attacks and raids), passes: `claim(…, true)`
  under `quietClaim` to you, `aiTake` to a nation from you, `aiSeize` between nations; a toast tells you. Never between
  the two players in Rivals (`n.human`).
- **v94 (exploring, switched off in 1.60):** all in `js/38-explore.js` unless named. `FOG` (every number), `HAZE_RGB`.
  - *Per world:* `game.fog` { ex (Uint8Array: 1 = explored), n, all, told, d (distance from your land, Uint8, 255 = far;
    not saved), dv (the `landVer` it was worked out for), cv (a change counter for the picture) } (`'fog'` is in
    `GAME_KEYS`, so each world keeps its own), `fogNew`, `fogOf`, `fogTotal` (tiles that aren't `VOID`), `fogShare`,
    `explored(i)`, `fogOn()` (false in creative mode), `fogMark(i)`, `fogReveal(x, y, r)`, `fogCheckDone` (at `FOG.auto`:
    `all`, `fogCongrats(met)`), `fogDist(cap)` (round distances from your land), `fogNear` (each second when your land
    changed: marks what's within `FOG.clear`), `fogSeeNations` (every 5 s: a nation's land on explored ground is met).
  - *Realm-wide:* `game.known` { nid: 1 } (`knownList`, `isKnown(n)`, `discover(n, quiet)` with the notice), `n.knowsP`
    (saved as `kp`; `fogNations` every 5 s on the home world: sight `FOG.sight` + `FOG.grow` × (time − `game.fogT0`));
    `setWar` sets `knowsP`. Gates: `commandClick` (unknown nation = haze), `knownNations`, `tradeNations` (or the one whose
    counter you answer, `TR.p`), `drawCountryLabels`, `aiOffers` (needs `knowsP`), `aiThink`'s `bound` (no war without it).
  - *Explore:* `game.cmd === 'explore'` (button `#btn-explore`, bar `#xp-fill`, `updateCmdMenu` hides it when `all`),
    `explorePlan(tx, ty)` (start, port, price, `sea`), `startExplore` (a multiplayer order; people from that territory's
    free people), `game.explorers` [{ id, w, x, y, tx, ty, n, sea, c }] (not saved), `stepExplorer`, `drawExplorers`,
    `fogExpedition(e)` (from `stepExpedition`). `fogTick(dt)` from `tickAll` (not on a Co-op friend's side).
  - *The picture:* `fogPicture()` (half resolution, `FOGC`; rebuilt when it changes, at most ~3 times a second),
    `fogBlurred()` (the terrain averaged over 8×8 tiles, once per world), `drawFog()` (in `render0`, after `drawWallFx`,
    before `drawExplorers` and `drawPick`). Other worlds: `FOG.scopeHaze[scopeLevel()]`, grey foreign land from
    `FOG.scopeNeed[WORLD]`.
  - *Saving:* `fogSave()` (runs, or `{ all }`) as `fog` in each world's save; home also `fogV: 1`, `known`, `fogT0`.
    `fogLoad(s)`; `FOG_LEGACY` (a save without `fogV`: worlds with your land fully explored, every nation known and
    knowing you). Rivals: `rivStart` gives the friend's realm a fresh haze; Co-op: `lightWorld` takes the host's `fog`.
    Tests: `window.__game.knowAll()`.
- **v93 (surrender both ways, tribute, vassal states):** all in `js/37-surrender.js` unless named.
  - *Tribute:* `game.tribs` [{ p: payer, r: receiver ('P' or a nation id), amt (gold a minute), until (null = a tributary,
    for good), next, since }] (saved at home with `worldSave`; the Co-op light load copies it), `TRIB_T` 900, `tribAdd`,
    `tribEnd`, `tribOf(p, r)`, `tribWord`, `tribStep` (each minute: you pay from your richest territories; a nation pays
    from its stock; `tribRefuses` may make a nation stop, and you are asked "Declare war?"), `tribStop(n, t)` (you stop
    paying, or let them off). The old peace-time "Demand tribute" treaty (`TREATY.tribute`, nation → you) is separate and
    unchanged.
  - *Vassal → protectorate:* `VAS_UP` 80, `aiProtUp(n)` (your overlord's answer; the `prot:up` word in `dipMore`, a button
    in `protDialog`), `vassalsAskUp()` (your vassal nations ask you). The kind stays `'subject'` in the data; only the
    words changed (`protWord`).
  - *Land:* `svDistFrom(src)` (one sweep of the map: each tile's distance from the marked land), `svNearest(giver, recv)`
    (the giver's tiles, nearest the receiver first; cached by `landVer` in `SV_NEAR`), `svStrip(giver, recv, k)` (a strip
    and the towns on it), `svTowns`, `svDomDist(S)` (each home territory's distance), `svFront(n)` (your front-line
    territory: it pays what a surrender hands over), `svMyDomains()` (every territory on every world), `holdsOn(id, w)`,
    `svHiddenFrom(n, D)` (`HIDE_D` 80), `cedeTile(n, i)` (like `aiTake`, but not land to win back, and on another world
    it leaves the nation's home numbers alone), `svCede(nid, w, tiles)` (and a `cede` message to the other player),
    `svOnCede(m)`, `domTiles(w, id)`. All of these work on the home world (`onWorld(0, …)`).
  - *Worth and answers:* `yourWorth()`, `yourIncome()`, `svSubValue(giver, T)`, `svOfferValue(n, T)`, `svSummary(T)`,
    `aiSurrOffer(n, T)` (accept, or a counter `{ kind: 'surr', T }` that `showCounter` accepts or reopens in the window),
    `svGive(n, T)` (you hand over; peace), `svSubStart(giver, recv, T)`. `termsValue`, `aiSurrender` and `doSurrender`
    (in diplomacy) take `T.land` and `T.sub` too.
  - *Total surrender:* `svAiChoice(n)`, `svLose(n, T)` (`T.planet`: only the home world; `T.conceal`), `svWinChoice(n)`
    (their total surrender: Annex them / Set your terms…), `svWin` (a once-only token), `svApply(nid, dir, T)` (a
    multiplayer order: dictated terms and annexing), `game.fellTo` (named in the defeat banner, `recomputeNetwork`).
  - *Concealed:* `game.hidden` [{ n, at, doms }] (saved), `fooled(nid)` (such a nation makes no offers to you and declares
    no war: `aiOffers`, `aiThink`), `svConceal`, `svFound(h, how)`, `hiddenStep()` (every 5 s; `FIND_D` 50),
    `svContact(n)` (from the top of `dipAction`). `svStep()` (from `stepTreaties`) runs tribute, vassals asking and this.
  - *The window:* `svD` { ids, mode: 'demand' | 'offer' | 'dictate', T }, `svNew()`, `svOpen(list, mode, T0)` (the old
    `surrenderDialog(list)` now just calls it), `svShow`, `svTotalHtml`, `svGoodsHtml`, `svLandHtml`, `svLandText`,
    `svSubHtml`, `svWire`, `svSend` (each nation gets `dipAction(n, 'sv:' + JSON)`; `dipMore` hands it to `svDip`), `svDip`.
    Styles: `.sv-*` at the end of `style.css`. Panel words: `svoffer`, `sv:{…}`, `trib:stop`, `trib:free`, `prot:up`.
  - *Rivals:* `svRivMsg(m)` (from `mpOnMsg` on both sides: `offer`/`answer` of kind `surr`, `svDecide`, `svGoods`,
    `cede`, `trib`, `tribStop`, `tribFree`, `protUp`, `protUpAns`), `svRivGet(n, T)`, `svRivWinChoice(n, doms)`. The Rivals
    branch of `dipAction` lets `surrender`, `svoffer`, `sv:` and `trib:` through.
- **v89 (freezes, notices, early ages):**
  - *Frame pacing* (`start` in `game.js`): `stepMs`, `drawMs` (smoothed), `busyMs` = their sum; `drawEvery` = 1, 2 or 3 (busy
    over 26 / 45 ms); the map is drawn only every `drawEvery` frames unless `lively` (a touch, drag, wheel or key in the last
    1.5 s, `cam.anim`, `cam.follow`, `game.driving` / `game.flying`, the tech tree open, a cutscene). Steps still run every
    frame; their budget is 20 ms instead of `FRAME_BUDGET` (30) when `drawMs` > 40. `window.__game.drawEvery()`.
  - *Shells:* `BLAST` (`on`, `dirty`, `list`) and `blastFlush()` (in the expand/military part): the missiles loop in `tick`
    sets `BLAST.on`; `explode` then defers its `recomputeBuildings` and its "N killed" text to `blastFlush` (one recount per
    step; the killed count of several shells in one step shows once, over the last). Bombers and interplanetary missiles
    still recount at once.
  - *Drawing:* `SEEN_FROM` (car 1.2, rail 0.6, boat 0.4, plane 0.3: below these zooms a vehicle isn't drawn); `capEdge`
    (`CAP_EDGE`, the snow line's edge cached; `drawWorldCap` rounds the latitude to 1/20°); `climMasks` keeps only the world
    in view's pictures. Saving every 20 s (`setInterval(saveGame, 20000)`).
  - *Notices:* `NOTE_LIFE` 8, `NOTE_FADE` 4, `NOTE_STAY_LIFE` 15; `noteClock()` (every 250 ms) adds time only to visible
    cards (`offsetParent`), then `.fade` (a 4 s CSS fade) and `noteGone`; `noteFade(el)` restarts a card's clock.
  - *Red marks:* `warnMark(el, on)` (`.warn-mark` in `style.css`), `RUNS_OUT` 120 s, `uniWarn` (every 2 s: Mechanics open and
    no `anyUni()`), people full for 60 s (`C.fullAt`, not saved); a closed university gets the map's red ! (`drawIdleMarks`).
  - *Naming* (v89) was removed in v91: no `b.nm`, no `renameSettlement`, no map labels (a name in an old save is ignored).
  - *Suggested pick:* `ttSuggest()`, `SUGGEST_UNTIL` 6 (a ★ badge and a card line).
  - *Learning by doing:* `LEARN_BY` (what → techs), `LEARN_WORD`, `BOOST` 0.1, `BOOST_MAX` 0.2, `researchDid(kind)`;
    `game.research.got` (granted so far) and `.head` (head starts, applied by `researchStarted`), both saved. Called from
    `finishSite` (your buildings), `startPush`, `launchExpedition` (`bySea`), `doTrade`, `provoke`, `signTreaty` ('research').
  - *Raiders* (`js/59-raiders.js`, 1.87): numbers in `RAID`, `RANKS`, `WARLORD`. State: `game.raiders` [{ id, x, y, men, next, lead { n, f, t, look, beat, fame, paid }, rank, wins, hoard, truce, grudge }],
    `game.raidNext`, `game.raidX` (`raidX()`) { riders, foes, paid, seq }; saved at home and in the light multiplayer copy; `raidFix` completes an old camp. By age (`raidAge`): `RAID.max` camps, `RAID.rare` (new camps and comebacks), `RAID.lazy` (time between raids). `raidStep` (once a second, `climTickAll`, host or Rivals): coming, pulling back
    (`raidSpot`), `raidMove` (demand, challenge, raid a nation or you). `ridersTick(dt)` every tick: `raidGlide`, `raidBatter` (walls), `raidSally`, `raidThere`, `raidTurn`, `raidFights`. `raidWay` finds the way over land (a wall counts as 28 tiles).
    Your troops: armies with purpose `hunt` or `camp` and `a.raid`, moved by `raidMarch` (from `stepArmy`), home by `raidHomeward`. Cards `raidCard`, `raidTalk`, `raidHireList`, `raidRiderCard`; `raidTap` (from `clickAt`); `drawRaiders(z)`, `raiderPic`. Pictures kept once drawn: `riderSpr(col, stride, variant, load, chief)`, `campSpr(rank, col, loot)`, both edged by `raidEdge`; banner, fire (`raidFlame`), smoke and dust are drawn live.
    Orders (`MP_ORDERS`): `attackRaiders`, `huntRiders`, `duelRaiders`, `bribeRaiders`, `hireRaiders`, `recruitRaiders`, `settleRaiders`.
  - *Early events* (`js/34-raiders-events.js`): `realmEra()`; `earlyEvents(C, E)` adds `merchant`, `ruins`,
    `wedding` to `evStep`'s list; `EARLY_EV[k](C, go)` runs them (from `evRun`); `weddingNation(C)`.
  - *Nations:* `CFG.ai.count` 10 (was 7), `NATION_COLORS` has 10.
- **Choosing research and the tech tree (v88):** `game.research` = `{ done, cur, pts, rate, gold, q }`; `q` is the line
  (saved in `saveGame` / `loadGame` and the multiplayer state; cleared by creative mode). In `js/11-research.js`:
  **Since 1.54.3 research picks itself unless `game.research.manual`** (saved in `saveGame` / `loadGame`; `researchAuto()`,
  `setResearchManual(on)` in `MP_ORDERS`, the tree's `#tt-auto` switch drawn in `ttDraw`): on Auto, with nothing lined
  up, `researchTick` and `completeTech` pick with `pickTech(RS.done, playerTechScore(), uni)` (`playerTechScore`,
  `resourceProfile` brought back from before v88), and a university-gated tech gives way when there is none; `askResearch`
  says nothing on Auto. With I choose: `researchTick(dt, gold)` never picks for the player: it starts `q[0]` when its requirements are done (and, for a
  `UNI_GATE` tech, a university works); with nothing chosen, or a gated tech and no working university, `RS.rate` is 0
  and progress is kept (`RS.idle`, `RS.blocked`); `RS.pace` = what research would run at now (the tree's estimates);
  `researchPace(uni)`; `completeTech(id, quiet)` takes it off `q`, starts the next, and notifies (a `stay` notice "Choose
  your next research" whose tap calls `openTechTree()` when nothing is next); `RQ_MAX` 3; `researchWhy(id)` (the reason it
  can't be chosen, or ''), `chooseResearch(id)`, `unqueueResearch(id)` (also takes out what needs it), both in
  `MP_ORDERS`; `researchFrac()`. Nations still use `pickTech`. HUD: `researchHtml` (the Build menu's `#research-box`,
  "Tap here for the tech tree"), the Build button's label and its `pick` glow (in the notices part). In
  `js/33-tech-tree.js`: `TECH_BRANCH` (each game tech's branch; `tools/render-techs.mjs` reads it from the game),
  `TT_BRANCHES`, `TT_ERAS`, `TECH_ICON` / `techIcon(id)` (the sprite in the circle), `TT` (state), `ttLayout()` (column =
  depth of requirements, rows by branch), `ttState(id)` (`done` / `cur` / `queued` / `open` / `locked`), `openTechTree(sel)`
  / `closeTechTree()` (the `#techtree` overlay; Escape closes it, in the input part; while it is open `body.tt-on` hides the short messages, `#toast`), `ttDraw()`, `ttCard()` (picture
  `techs/pics/g_<id>.jpg`, made by `tools/render-techs.mjs` from `techs/art10.js`), `ttTick()` (from `updateHud`),
  `askResearch()` (a new game's first notice, from `start` in `game.js`; not for a Co-op guest). Test: `tests/r51pick.mjs`.
- **Round 30 part 5 (v51):** `NAV` (count, reach, list), `navLeft`, `navCounting`, `navTrip(id)`, `navList(f)`,
  `navPick(id)`, `navArrived(f)` (from `stepFlight`), `navHud()` (`#nav-menu`, called each frame after `flightHud`; styles
  at the end of `style.css`); `f.nav = { t0, pick, open, fuel0, told, reopened }` (set in `launchRocket` when a computer
  exists; flights aren't saved); the dotted line at the top of `drawFlights`; `toggleEngine` and `stepFlight` refuse the
  engine while counting; the flight readout's `data-act="nav"` button.
- **Round 30 part 4 (v50):** megaprojects: `MEGA_BOOM`, `megaPause(k, on)`, `megaResume(k, pi)`, `megaBlowUp(k)`,
  `megaBringDown(k)` (all in `MP_ORDERS`), `megaHome(M)`, `askMegaCancel(k)`; new stages `'boom'` (`M.boomAt`, `M.frac0`)
  and `'down'` (`M.t`, `M.T`), and `M.paused` (all saved with the whole object); `stepMega` handles them; `megaFrac` /
  `dysonPower` know them; drawing `drawMegaBoom(sx, sy, R, e, ring)` / `megaBlast` from `drawDyson`. Pad jobs (just
  before `padJobText`): `megaOnPad`, `padJobsSync(b)` (keeps `b.jobs` in step with `b.supply` and the megaproject's pad),
  `padJobName`, `padJobAdd(i, job)` / `padJobMove(i, n)` / `padJobDrop(i, n)` (in `MP_ORDERS`), `padJobDone`,
  `runPadJobs(b, C)` (from `stepPads`, replacing its old supply launch), `padJobCard`, `askFreight`. `sendColony` now
  adds a colony job; `launchColony` launches; `colonyReady(b, listing)`; `stepMega`'s one-way branch waits for its turn.
  `b.jobs` saved in `sp.jobs` (one-time jobs only; standing ones are rebuilt). `padWants` counts a pad with jobs.
- **Round 30 part 3 (v49), rocket factories** (just before `stepPads`): `FAB` (times, queue max), `FAB_NAME`, `fabsOf(C)`,
  `fabState(b)` (`b.fab = { kind, q: [kinds], cur: { kind, auto }, t, st (one-way rockets ready), out, wait }`, saved as
  `fab` with rockets on haulers counted back into `st`), `fabKinds`, `padFree(p)`, `padWants(p)`, `fabCost`, `fabWhy`, orders
  `setFabKind(i, kind)` / `fabMakeOne(i)` / `fabCancel(i)` (in `MP_ORDERS`), `stepFabs(dt)` (called before `stepPads` in
  `tick`), `fabHaulJob` (step 1c2 of `carNextJob`: job `rocketHaul` `{ fab, pad, on }`, acts `loadRk` / `dropRk` in
  `carArrive`, undone in `dropCarJob` / `rocketBack`), `p.rkIn` (the hauler bringing a pad its rocket; not saved),
  `fabCard` (card), the factory branch and the OCCUPIED sign in `drawPadRockets`, `.occupied` / `.sel` / `.dim` in
  `style.css`. Shuttles on the ground waiting for a tow are now saved as such (`gr`, `at`). `stepPads` no longer builds
  rockets; `stepMega`'s one-way branch takes `b.rocket`. `orderRocket` / `cancelRocket` / `buyShuttle` remain as functions
  (used by `shuttleAside` and tests) but have no buttons.
- **Round 30 part 2 (v48):** `asExp` (set by `tilePath`), `landWay` (one 400,000 search), `v.reroute` (handled at the top
  of the moving part of `stepCars`, set by `aiDoRoads` for haulers whose `v.via` holds the relaid road), `onTop` in
  `drawVehicles`, button `tip` in `fillCard` (`.tipped` / `small`). **Give a new card button a `tip` when its words don't
  say plainly what it does.**
- **One saver per game (2026-11-29, v45):** right after `SAVED` is read at the top: `TAB_KEY` (`SAVE_KEY + ':tab'`),
  `TAB_ID` (made from the clock, **not** `Math.random`, which tests fix), written on every page load; `tabOwnsSave()`
  (called in `saveGame` just before writing): if another page has written `TAB_KEY` since, it sets `tabLost` and
  `noSave` and shows a lasting notice with **Reload**. Road lanes: roads out to buildings save their `lanes` as a 5th
  element of the `connects` entry (`[a, b, line, pick 0/1, lanes]`), and a road relaid after a war (`buildRoads` step 3)
  keeps the lanes it had.
- **Chips hauled, bubble habitats (2026-11-30, v63):** `stepChipFabs` puts chips into the factory's yard `b.buf.chips`
  (a full yard, `FLEET.car.store`, stops it: `b.full`), haulers fetch them with the ordinary pickup job (step 3 of
  `carNextJob`, any building with `buf`); `chipsWaiting(C)` counts chips still in yards, used by `chipHalt` ("stop at")
  and the storage check. Cobalt and silicon already came through collector yards (`HARVESTS`). Batteries are crafted
  from the Build menu (no building), so they're unchanged. Off home, settlements are drawn as **bubble habitats**:
  `bubble(sx, sy, r, z)` (one film bubble: clear fill, iridescent rim, glint, reflection) and `bubbleCluster(b, sx, sy,
  r, z)` (the big bubble and 2–4 small ones by `b.base`, joined by tunnels, the same for the same town from `b.i`), used by
  `drawDome` (close up) and `drawDomes` (zoomed out). The tech was already called Bubble Habitats (`domes`); texts that
  said "domes" now say bubble habitats (field names `dome`, `drawDome` kept).
- **The galaxy (2026-12-01, v66)** (just before the cutscenes): `GAL` (one module) = the preview page's galaxy made from
  `SEED` with its own random numbers (`build`, `CLS`, `TYPES`, `genSys`, `derive` / `classify` / `finish`), placed so the
  Sun's star sits on `sunPos()` + `skyShift()` (`solXY`, `starXY`, `bodyXY`, `kep`). Scale: 1 AU = `SUN.dist` tiles.
  `GAL.draw(z)` (from `render0` after the backdrop; returns at once when the view is under 1e-4 light years wide and near
  home), `GAL.tap(x, y)` (top of `clickAt`), `GAL.step(dt)` (from `frame`: the smooth flight `flyTo` (van Wijk & Nuij) and
  following; `lift()` puts the picked thing in the upper screen on a phone while the card shows), `GAL.stop` / `halt` /
  `nudged` (panning, pinching, the wheel), `GAL.close` (from `goHome`, `returnToMap`, `toggleMapView`), the card `#galcard`
  (made by the module; styles at the end of `style.css`), `showStar`, `showBody`, `fitSystem`, `fitBody`, `cutImage()`
  (the cutscene's galaxy picture; `cutGalaxy` returns it) and `solFrac()`. `CFG.zoomMin` is `1e-13` and `clampCam`'s
  reach is galaxy-sized. `skyFar` (set in `render0`): far out, `pill` labels of our own system aren't drawn.
- **The opening (v67)** (right after `CUT_SCENES`): `INTRO_KEY` (`localStorage` `gt-intro-seen`, set by the scene's
  `done`), `INTRO` (seconds), `INTRO_QUOTE` (`[from, to, text]`), `introView(a, b, f)` (zoom by scale, the middle moving in
  step with the view's width), `introEnds(S)` (`S.earth` = `cutPlanet(1)`, `S.galaxy` = round the black hole `SMBH`),
  `introEase`, `introQuote(g, t)`, `CUT_SCENES.intro`, `introWanted()` (**1.71: a new world**, `!RESUME || noSave`; not a
  shared copy, multiplayer or the lab; not in a Playwright browser unless `?introtest=1`), `introPlay(fromTitle)` (from
  `openingStart`, called by `start` or the title; `INTRO_KEY` is still set but no longer read). See "The title screen" below. `cutQueue` / `cutLater(fn)`: what
  would start while a scene plays waits for `cutEnd` (used by `tutStart`, `cutFromHost`, and `cutOnOpen` at start, which
  now decides from `wasCreative`, the creative mode the game was opened in). `checkFresh` waits while a scene plays.
  `GAL.draw` draws during the opening only (other scenes draw their own pictures), without star names; `pill` draws
  nothing during it.
- **The telescope (v73)** (right after `clampCam`): `SCOPES` (the five building types, in order), `SCOPE_SEE` (500 near,
  700 seen at level 2, 6 systems with planets at level 2, half, an eighth: *AI's numbers*), `scopeLevel()` (0–5: the best
  finished scope on world 0 by its `CFG.buildings[t].scope`; 5 in creative mode; worked out every 0.5 s; a toast when it
  rises), `solarReach()`, `zoomFloor()` (used by the wheel, the pinch and `keepInScope`), `keepInScope()` (every frame from
  `frame()`, not during a cutscene). `clampCam` now pans within the solar system (level 0) or the 500th star (level 1).
  **1.60:** `scopeFree()` (a cutscene, `cam.follow`, `game.flying`, `game.driving`, `game.colonyPick`) and `worldOnly()`
  (level 0 and not free): then `zoomFloor()` is `min(cw, ch) / (2.3 · DISK.R)` (the world in hand fits) and `clampCam`
  keeps the view's centre within `0.95 · DISK.R` of `DISK`; `scopeHint(z)` (wheel and pinch) toasts "Build a telescope…"
  at most once a minute (`scopeHintT`); `toggleMapView` goes from the whole world straight back to your view.
  In `GAL`: `s.dRank` (distance rank), `s.vis2` (the 700 seen at level 2: the 500 nearest, the black hole, then the
  brightest as seen from the Sun), `nearR`, `nOthers`, `lvl()` (5 during a cutscene), `seeStar(st, L)`, `seePlanets(st, L)`
  (0 none, 1 seen from afar, 2 full), `nearReach()`, `kindName(b)`, `infoOf(b)`, `showFar(b)` (the "seen from afar" card;
  `showBody` sends to it); `drawSystem` draws only the star(s) when its planets can't be seen; the galaxy's glow only from
  level 2. Exports `solXY`, `nearReach`. Placement: `canBuild` (home world only; one telescope). Tech `optics`.
- **The alien encounters' scenes (2026-12-02, v74, previews)** (right after `cutFitText`): `cutWorldName`, `cutCaravanRing(g, x,
  y, R, t, rev, ang, tilt)`, `cutFold` (space folding open), `cutMagsail`, `cutBeamDown`, `cutVelshari(g, x, y, h, t, talk, u)`
  (small map sprite), `cutEnvoyPortrait` and `cutEnvoyLight` (1.77.1 close-up), `cutHiveRock(g, S, x, y, r, t, burn)`, `cutKraal(g, x, y, h, t, open)` (close-up), `cutSwarm(g, S, x,
  y, R, t)` (the stain and the bodies), `cutHazard`, `cutEnvoySpot` / `cutLandSpot`; texts `CUT_TEXT.vsLog`, `vsHere`,
  `vsGreet`, `vsSkin`, `krLanded`; scenes `CUT_SCENES.velshari` and `CUT_SCENES.kraal`; `cutPreview()` (from `start`, after
  `introPlay`): `?cutscene=velshari` or `?cutscene=kraal` (`&on=moon|aries`). Played in the game by `vsArrive` and `krLand`.
- 1.77.1 · At ordinary single-player title startup, game.js routes the four home preview links straight to cutStart with titleStart on completion. No cutWipe. shotInk uses reusable Path2D outlines cleared by cutEnd. cutKraalRim stages the side-on soldier and cutGalaxy softens the map edge once per shot.
- **The alien encounters (2026-12-02, v75)** (just before the tutorial section, after the scenes):
  - *Common:* `AL` (numbers: `check` 5 s, `window` 600 s, `odds` per 10-minute window [0.1, 0.15, 0.25, 0.4, 0.6, 1],
    condition numbers, `warn` (telescope level → chances of none / 30–60 s / 1–2 / 2–3 / 3–5 min), `warnSpan`),
    `alState()` (= `game.aliens`, saved with the home world: `trades`, `wiped`, `vs`, `kr`, `hov`, `hovSeq`), `alTrade(n)`
    (from `doTrade`; sets `n.tradeP`), `alWiped(n)` (from `recomputeNations` when a nation dies; `n.lastBy` = `'P'` (set in
    `claim` when you conquer), a nation id (in the nation-vs-nation take) or `'K'` (the swarm)), `alHaulers()`, `alSettled(w)`,
    `alAllTech`, `vsReady()`, `alThinWorlds`, `krReady()`, `alRoll(E, ready)` (the chance; `E.since` counts only while ready),
    `stepAliens(dt)` (from `tickAll` with the envoys; co-op guest only updates the badges), `alSaveObj` / `alLoadObj`.
  - *Vel'Shari:* `VS` (all prices and numbers, AI's), `vsTrust()` (deals kept 1/2/4/6 → ★1–4), `vsC()` (the envoy's
    territory, home), `vsArrive()` (spot south of the main territory's middle, `cutPlay('velshari')`), `vsFocus`,
    `vsLeave(why)` / `vsBreak`, `vsKept`, `vsStep` (timber deliveries and grace, peace and pledge timers, rental end),
    `vsOnProvoke(n)` (from `provoke`), `vsOnNuke()` (from `explode`), `vsRare()`, `vsPrice`, `vsPay`, `vsPanel()` (the modal;
    `.vs-*` styles at the end of `style.css`), `vsAct` (buttons) → orders `vsBuy`, `vsBackOut`, `vsPledge`, `vsSellH`,
    `vsWhats`, `vsCallHelp`, `vsSeal(kind, haggle, nid)` (all in `MP_ORDERS`; `vsRemote()` = carrying out the friend's
    order on the host: no dialogs), `vsDeal` (the haggle question), `vsInfo`, `vsSellHaulers`, `updateWhats` (`#whats` in
    the top bar), `drawVelshari` / `drawVsRing` / `vsTap` (from `clickAt`). Hover-porters (not haulers, not saved as cars):
    `alState().hov` entries `{ id, w, x, y, st: idle|fly|space, cargo, job, act, t }`; `hovRent`, `hovRecall`, `hovSpare`,
    `hovJob` (a site's paid goods first, else the worst shortage another territory on any world can spare; one porter per
    shortage), `hovHome`, `hovStep`, `hovGo`, `hovArrive`, `drawHover`.
  - *Kraal:* `KRN` (numbers, AI's), `KR` (runtime per world: `m` (Uint8Array, 1 = swarm), `front` (tiles that may spread),
    `cv` / `img` / `dirty` (the 1-px picture), `count`, `budget`), `KRW` (the world in hand's map; set in `useWorld`, used
    by `freeLand` and `claim`, which refuse swarm tiles), `krMap(w)` (decodes `kr.maps` runs lazily), `krSaveMaps`, `krPix`,
    `drawKraalLayer` (after the border layer in `render0`), `krPick` / `krLead` / `krPlan` / `krWarn` / `krLand(K, first, P)`,
    `krSeed`, `krTake(w, i)` (your tile: unowned, building removed, settlement's people lost; a nation's tile likewise),
    `krClear`, `krCost` (water ×4, mountain ×2, walls: acid + 15% tunnel, a garrison or a nation's troops hold), `krSay`,
    `krStep` (eggs, a second hive-asteroid `K.next`, the help, per hive: `krSpread`, `krFight` (every 1 s: garrisons within
    10 tiles clear and bleed; creative: predation), `krAmbush` (every 2 s: haulers within 2 tiles; `v.egg`), `krMounds`,
    `krLaunch`), `krQueenDies`, `krCollapse`, `krBlast` (from `explode`), `krAttack(tx, ty, queen)` (order; an attack
    with `kraal: true`, handled by `krStepAttack` / `krEndAttack` from `stepAttack` / `endAttack`), `krHelp` / `krHelpStep` /
    `krHelpEnd`, `krFocus`, `krCount`, `krBadge` (`#kr-badge` in the top bar), `drawKraal` (bodies from zoom 5, mounds,
    queen-hive with its strength, the Vel'Shari's legions), `krTap(t)` (from `commandClick`: the card with Strike at the
    queen-hive / Send troops here). Queen: `hp` 400 growing 0.4/s to 3,000; `K.boost` = Ravenous Consumption (creative).
- **Launch missions (2026-12-02, v80)** (replaced the pad modes, the pad job list, freight pads, pausing a pad and the
  paused menu; the module sits where `padJob` used to be, just before the rocket factories): `game.mq` (one array, shared
  by all worlds, saved in the home save's `space.mq`; `game.mqSeq`; `game.mqSkip` = keys of AUTO missions taken off,
  not saved). A mission `m = { id, k: 'station'|'colony'|'supply'|'freight'|'mega', w | ws, at }`: `w` = the world
  whose pads take it (`ws` = several, for a megaproject's load: `megaWorlds`, worlds with your pads whose cost is within
  ×1.25 of the best: the Dyson by `SUN_AU` (home 1, Moon 1, Aries 1.52), the drive by `worldGap` to the world it's built
  round + 1); `at = { w, i, s: 'n' | 'x' }` while a pad holds it as NOW or NEXT; the array's order is the queue's order.
  Colony: `to, tx, ty, big, how`; supply: `st`; freight: `to`, `order` (a `game.shipIns` id), `auto`; mega: `m`, `n`
  (its load number, renumbered by `mqSyncMega`), `as`/`asT` (which rocket an 'any' mission settled on). Helpers:
  `mqAll`, `mqWorlds`, `mqOn`, `mqSlot`, `padNow(b)`, `padNext(b)`, `mqQueue(w)`, `mqById`, `mqFront`, `mqNeed(m)`
  ('one', 'reuse', 'any'), `padNeed(b)` (what the pad's NOW needs: 'one', 'reuse' or null), `mqReuseOk`, `shDocked(b)`,
  `shIdle(sh)`, `reuseFree(C, b)`, `reuseBuildOk(C)` (**the owner's stop rule**, v81: a reusable rocket is made only for a
  pad waiting for one, while the factories there are on and none of C's on that world is idle; no cap by the number of
  pads), `reuseComing(w)` (flying there + recall missions to it), `mqRecall(w)` (option b: an idle rocket on another world
  that can reach w gets a recall mission `{ k: 'freight', recall: true, rs }` at the top of its world's queue; tried
  in `stepFabs` before a new one is built), `fabOff(w)` / `setRocketFabs(w, on)` (one switch for every rocket factory
  of yours on world w: `game.fabOffW`, saved as `space.fabOff`; off: `stepFabs` skips them with `wait = 'switched
  off'`, a half-built rocket keeps its progress, `recomputeBuildings` counts no power), `mqName`, `mqIcon`, `mqDetail`, `k10`.
  Orders (in `MP_ORDERS`): `missionAdd(m)` (station or colony), `missionMove(id, w, i, before)` (into pad i's NEXT on
  world w, or before mission `before`, or to the end; never into NOW), `missionDrop(id)` (a mega load pauses the
  project; an AUTO one is skipped for `MQ.skip` 90 s); `mqGone(m)`. Each pad (from `stepPads`): `padSlots(b)` (NEXT moves
  up to NOW; the first queue mission for this world fills the gap), `missionStep(b, C)` (sets `b.mWhy`; one-way: station
  → `orderStation`, colony → `launchColony`, supply → `launchSupply`, mega → `megaLaunch(k, b, null)`; reusable: a one-way
  rocket there goes back to the factory's count, big colony → `settleShuttle`, mega → `megaLaunch(k, b, sh)`, supply or
  freight → `planShuttle(sh, m)` + `shStart(sh, P, C)` with `sh.mission = m.id`, `m.sh = sh.id`; the mission is over when
  that rocket flies), `mqRelocate(C)` (every 2 s: an idle reusable rocket of C is towed to a pad whose NOW needs one).
  Global, every 5 s from the home tick (`stepMissions`): slots on pads that are gone go back to the top; `mqSyncMega`,
  `mqGenSupply` (a station that `stationWants` something, with a computer), `mqGenFreight` (`game.shipIns` orders at
  once; and, v81, sharing between worlds: `MQF`, `techShare()`, `rocketSurplus(w)` (idle rockets beyond one), `shareNeed(a,
  b, mk)` (a territory of world a with a good at 60%+ of its storage while one on world b is under 30%); per pair of
  worlds a wait `MQF.base` 300 s × √(trip/30) ÷ (0.5 + 1.5 × techs share) ÷ plenty (1 to 3) ÷ (1 + surplus), the clock
  in `game.mqLast` (not saved; starts when first looked at); up to 1 + surplus missions per pair (max 4); a world with 2+
  spare idle rockets also sends one (`bal: true`) to a world with fewer rockets per pad). `planShuttle` lets recall and
  `bal` runs fly with whatever the far world is scarcest of, even nearly empty. `stepMega` no longer launches (its launch is `megaLaunch`; one load on its way up at a time); `startMega` /
  `megaResume(k)` / `megaPause` reset `mqAt`. `planShuttle(sh, m)` now plans one mission (station: up then down; an order;
  or `bestDelivery` to `m.to`); the ground step no longer plans runs by itself. The stepFabs demand: one-way rockets for
  pads whose NOW needs one, reusable ones for pads whose NOW needs one (less those idle, landed or being towed, and only
  while `reuseBuildOk`). Landed rockets are towed first to a pad whose NOW needs a reusable one. Fly the rocket
  (`launchRocket`) turns NOW into NEXT (that NEXT goes to the top of the queue). Card: `padCard(b, C, lines, btns)` (the
  generic lines go under `<details class="mq-info">` ⓘ, `PADINFO` keeps it open), `mqBind` (✕, dragging by `.mq-grip`:
  `MQD`), `mqStatus(b, m)`, `sheetModal(title, sub, rows)`, `buildSheet(b)`, `colonySheet(b)`, `askColonyKind(b, w)`,
  `bigColonyWhy(b, w)`, `askSettleGoods(b, w)` / `askSettleCustom(b, w, hold)` (the big settler ship's goods),
  `startColony(b, w, { big, how })`, `pickColonySite` (adds the mission), `sendColony` (now only adds a mission).
  `fillCard` doesn't rebuild the card while a finger is down on it (`CARD_HELD`, at most 4 s) or a mission is dragged.
  Styles `.mq-*`, `.sh-*`, `#bc-btns button.blue` (end of `style.css`). Old saves: `sp.jobs` → `mqLegacy` → the queue;
  `b.supply`, `b.paused`, `b.shuttleOnly`, `b.rocketQ`, `b.jobs` are no longer read or saved. **Removed:** `padJob`,
  `padJobsSync`, `padJobAdd/Move/Drop/Done`, `runPadJobs`, `padJobCard`, `padJobText`, `askFreight`, `setPadOnly`,
  `setPadPaused`, `stopPadSupply`, `setPadSupply`, `orderRocket`, `cancelRocket`, `freightPads`, `freightOwed`,
  `stationOrder`, `padClick`, `megaOnPad`. (The bullets below for rounds 26, 29, 30 parts 3–4, v54 and v55 describe
  the code before this.)
- **Climate, seasons, weather, disasters and events (2026-12-02, v79)** (one section just before the tutorial section,
  banner "climate, seasons, weather, natural disasters and events"; design and science in `weather.html`):
  - *Map rules:* `CLIM_NEW` (top, beside `elev`: home maps made from now on use the climate rules; a save's `climMap` flag
    keeps an older map's rules; a multiplayer guest takes the host's via `hello` and localStorage `gt-clim-<room>`, reloading
    once), `VEG` (home only, new maps: biome inside grassland; `VEG_NAME` 0 grass, 1 rainforest, 2 savanna, 3 temperate forest,
    4 taiga, 5 tundra, 6 dry scrub; `VEG_FOREST`, `VEG_HARSH`, `VEG_WHEAT`, `VEG_SPEED`, `VEG_SOW`, `VEG_COL`, `vegAt`,
    `vegColor`, `vegSowable`), `climDryness(inside, polar)` (dry belts, distance inland, rain shadow along the band's wind,
    moisture noise; the driest `CFG.desertShare` of land is desert) and `climVegetation(D, cut)`, both from `generateTerrain`
    (home only, `!WORLD && CLIM_NEW`; no `rng` calls, so older maps come out exactly as before). The forest deposit spec
    takes `(b, i)` (`sp.ok(biome[i], i)`); `chooseSpawn` avoids `VEG_HARSH`.
  - *Climate:* `CLIM` (numbers), `CLIMW` / `climOf(w)` (tilt, year against Earth's, air), `CL` (state, saved with home:
    `t0` clock start, `dis`, `next`, `evNext`, `landEd` [w, tile, biome, scar, until], `craters` [w, x, y, R], `deps`
    [w, type, tiles], `fx` (ash, rich soil, bumper, pests: `{ w, x, y, r | c, farm, until }`), `seq`, `comet`, `strike`,
    `solar`, `bolts`, `gdustOn`), `climT()`, `latOf(y)`, `isNorth(y)`, `BANDS` / `bandOf(lat)`, `seasonPhase(w, t)`,
    `seasonAt(y, w, t)`, `warmthAt`, `seasonLeft`, `snowLat`, `SNOW_BAND`, `SEASON_WHEAT` / `seasonWheat(y, w)`,
    `climFxAt`, `climFarm(b, C)` → `b.climK` (each farm, every second; used in the wheat rate in `tick`), `droughtK`,
    `nationWheat(n)` (nations' harvest), `winterWar(n)` (in the nations' war roll), `winterK(x, y)` (in `stepAttack`),
    `sowSeason(b)` (in `stepSowing`). `SCAR` (home: 1 lava rock, 2 burnt forest, 3 crater floor; `scarN`, `SCAR_COL`,
    `climScarRaw`, `climScar`, `climLand`), `climEdits(w)` (re-applies craters, land changes and deposits: from
    `climLoadObj` for home and the end of `genWorld` for others), `stampCrater` / `stampCraterQuiet`.
  - *Weather:* `WX` (kinds and effects), `WX_SPAWN`, `WX_MAXLIFE`, `wxMake(w, k)` (from the seed, the slot and the land:
    the same for both players and after a reload), `wxNow(s, t)`, `WXS[w]` (systems), `WXG[w]` (coarse map, 16×16 tiles:
    `off`, `on`, `farm`, `air`, `airJ`, `sea`, `rain`, `any`), `wxStepWorld(w)`, `envK(px, py, i, onRoad)` (in `moveAlong`:
    haulers and troops), `wxCell`, `wxVessel(L, V)` and `L.frozen` / `portFrozen(L)` (in the vessels' speed in `tick`),
    `terraFrac(w)`, `oceanNear`.
  - *The step:* `climTickAll(dt)` (from `tickAll`, once a second): every world's weather, farms' `climK`, frozen ports,
    lightning-struck plants back on (`b.zapped`, counted out in `recomputeBuildings`); then (not on a co-op guest)
    `disStep`, `wxSevere`, `evStep`; `climFxExpire`, `updateSeason`.
  - *Disasters:* `DIS_NAME`, `DIS_ICON`, `NO_DMG`, `disOn()` (not Peaceful), `solarDown()` (in `compOf`), `shielded()`,
    `climHit(b, how)` (damage: a repair site `b.site = { type: b.type, repair: true, cost }` of `CLIM.repair` of its price in
    stone and wood, carried by haulers and built by the crew like any site; `cancelSite` keeps a repair's building; a
    settlement gets `b.dmg` and loses people, and mends as before), `climWreck(b)`, `climHurtNations`, `climNear`,
    `climSpot(w, pred, spread)`, `disChoices`, `disStep`, `disGap`, `scopeWarn`, `disStart(k, w, at)`, `disTell`,
    `disFocus`, `disRun`, `disStrike`, `placeName`, `windDir`, `volcanoes()` (`VOLC`), `volcStart` / `volcFlow` / `lavaTile`,
    `coastD` (`COAST`), `floodStrike`, `wallShield`, `flam`, `fireStep`, `burnOut`, `fireTroops(id)`, `droughtCreep`,
    `meteorHit`, `quakeSpot`, `faults()` (`FAULTS`), `distToSeg`, `wxSevere` (hurricanes, tornadoes, storm surge, lightning).
  - *Events:* `evStep`, `evRun(k, C, X)`, `climResearchK()` (in `researchTick`), `struck(cid)` / `carHalt(v)` (in
    `stepCars`: strikes, and self-driving and electric haulers in a solar storm).
  - *Drawing and screens:* `CLMASK` / `climMasks(w)` (snow, autumn forests, the bands), `drawWorldRows`, `drawWorldCap`,
    `drawImgPart` (only what's on screen), `drawClimateLayer` (right after the terrain in `render0`), `CLIMV` /
    `toggleClimateMap`, `drawClimateLabels`, `WX_COL`, `drawWeather`, `drawRain`, `drawSnow`, `drawHurricane`,
    `drawTwister`, `drawBolt`, `drawDisasters`, `drawAurora` (after `drawKraal` in `render0`); the badge `#season`
    (`updateSeason`, made in the top bar; styles at the end of `style.css`) opens `showForecast()` (`.wx-body`);
    `dirWord`, `portFrozenHere`. Saving: `climSaveObj` / `climLoadObj` (home save `clim`, map flag `climMap`), a repair
    site's `repair` flag in the building's saved site; co-op: `climRemote(o)` from `mpApply`.
  - *Building and techs:* `granary` (`BLD_CODE` 40, sprite in `SVG`, `store` 150, counted as `c.pw.granaries`, added to
    wheat storage); techs `meteorology`, `seismology` (after Radio), `quakeproof` (Electronics + Seismology), `weathersat`
    (Spaceflight + Meteorology), `shielding` (M.C.C.S.), with `techFx` notes and `GAME_BRANCH` entries in `techs/tree.js`
    (the red Meteorology idea was taken out of `IDEAS`). The C.A.I.S. builds a granary in autumn (in `aiDoBuild`).
- **Smaller Moon (v66):** `WORLDS[1].shrink` (0.83), `shrinkOf(w)`, `DISK_R0` (home's disk radius; `useWorld` sets
  `DISK.R = DISK_R0 * shrinkOf(w)`), `terrainFinish()` (the tail of `generateTerrain`), `shrinkTerrain(k)` (from
  `genWorld`: resamples the map towards the middle), `migrateShrink(sv, sw, w, k)` (from the top of `loadGame`, for a
  world saved before; the save's world carries `sk` = the shrink it was saved with).
- **Multiplayer** (end of file): `MP` (role, style, connection), PeerJS (or `tr=bc`, a test channel inside one
  browser), `MP_ORDERS` (player orders, wrapped by `mpWrap`), `MP_HOST_ONLY`.
  - **Starting and joining:** `mpSetup` (Host a game / Join a game) → `mpHostSetup` → `mpHost`, or `mpJoinSetup` →
    `mpJoin`. Both end by reloading the page with the URL parameters below. **Game codes** (`mpMakeCode`,
    `mpReadCode`, `mpCodeSeed`, alphabet `MP_ABC`): 6 characters; the first five are random and name the room (the
    map seed is a hash of them), the sixth holds the style and the mode (`MP_MODES`). The code **is** the room name
    (`MP.room`), so nothing has to be exchanged before the two connect. Old-style links (`?join=...`) still work, and
    the waiting room still offers one.
  - **The line:** `LINK` (state) and `MP_NET` (timings, in seconds). `mpPeer` signs in to the matchmaking service,
    `mpDial` (guest) calls the host's room, `mpWire` hooks a connection up, `mpOnData` receives, `mpDrop` lets go of
    a dead one, `mpLost` / `mpUp` / `mpBanner` tell the player. **`mpWatch` runs once a second and drives every
    retry**: heartbeat (`ping` every 2 s), a line is dead after 12 s of silence (5 s after the page wakes up) or when
    ICE says failed, the guest redials by itself, either side signs in again if the matchmaking service drops it.
    The host accepts the newest connection from the same friend (`MP.cid`, kept in localStorage `gt-mp-cid`) and
    answers `full` only to a stranger while the friend's line is alive. Messages: `join` (first time, or after the
    guest reloaded) → `hello`; `rejoin` (the line dropped, pages still open) → `back` (co-op: with a snapshot); a
    `hello` to a guest that is already in (the host reloaded) is taken as a reconnection, never as a fresh start.
    `mpBusy` holds big updates back while the last one is still going out. `mpAwake` asks for a screen wake lock.
    Co-op: the guest's `tickAll` waits while `LINK.up` is false. Rivals: after `MP_NET.grace` (45 s) without the
    friend, the host's computer runs their nation.
  - (see also the war bullets: 1.62's pockets and vassal wars)
  - **Renaming in co-op (1.61.1):** `showInsignia` keeps the territory's `id` and world and its Save calls
    `onWorld(w, () => setInsignia(game.countries[id] || C, …))`; `mpRef` sends a territory or nation by its number even
    when the object is from an older load (no longer in `game.countries` / `game.nations`). Other windows that hold a
    territory or nation object are covered by the second rule.
  - **Co-op updates (1.61):** `mpHostTick` sends `{ t: 'snap', sv }` (the whole game) only when `mpMapKey(sv)` differs
    from `MP.sentKey` and `mpFullGap()` seconds have passed since `MP.fullAt` (`MP_FULL_GAP` 8 to `MP_GAP_MAX` 30, by
    `MP.guestMs`, the friend's last full load time, which the friend sends as `{ t: 'perf', ms }`, × `MP_LOAD_SHARE`
    15); otherwise `{ t: 'snapL', sv: mpSlim(sv) }`: countries, nations, research, diplomacy, `live`, the climate's
    clock and weather, and per world `sb`, the buildings whose `mpB` state changed since the last send (`MP.sbPrev`,
    reset by `mpSentFull` after every full send, hello and back). The friend: `mpApplySlim` → `mpLight(sv, true)`
    (loose: matched by tile, nothing refused) → `mpApplyRest` (vehicles, aliens, climate, world and view). `mpApply`
    sets `MP_KEEP_CLIM` when the climate's land changes are the same counts as last time, and `loadGame` then calls
    `climRemote` instead of `climLoadObj` (no repaint of every world). `mpLive` sends each hauler's way ahead only
    (`MP_AHEAD` 40 points, 2 decimals) and each army's from where it is.
  - **The relay (1.57.1, `js/44-relay.js`):** `RELAY` (`urls`: three public MQTT-over-WebSocket services, `after` 10 s,
    `piece` 24,000 characters, `socks`, `me`, `got`, `parts`, `conn`). `relayStart` (from `mpConnect`, before PeerJS
    loads, so it works even when PeerJS can't load) opens every service (`relayOpen`: a tiny MQTT 3.1.1 client: CONNECT,
    SUBSCRIBE to `gametrial/v1/<room>/h` (host) or `/g` (friend), PUBLISH QoS 0, PINGREQ every 20 s, reconnects with
    back-off up to 30 s). `relaySend` packs (`fflate`, 'Z' + base64; 'T' for short text), cuts into pieces
    `me|id|i|n|data`, sends through every service that is up; `relayPiece` puts them together, the first copy counts
    (`got`). The relay is a line like any other: `relayConn()` (`relay: true`), so `mpSend`, `mpWatch` (heartbeat, dead
    after 12 s) and `mpOnMsg` work unchanged; `mpBusy` asks `relayBusy`. `relayWatch` (once a second, beside `mpWatch`):
    the friend's game switches to the relay when no direct line came up within `RELAY.after` of starting or of losing
    the line. `relayArrived`: a message by the relay makes it this side's line too (unless a direct line answered in the
    last 4 s); a fresh friend's page hearing the host's game sends `join`; a waiting (reloaded) host hearing its friend
    sends `relayHi`, answered with `join`/`rejoin`. Tests only: `&mq=ws://…` (a service of your own), `&nodirect=1`
    (`mpDial` does nothing: as a network that blocks direct lines), both carried by `relayTestQ` in `mpTestQ`.
  - **Co-op:** the host's browser runs the world; the guest's shows it (`mpSnapshot`, `mpApply`, `toGuestView`) and
    sends its orders to the host.
  - **Rivals:** the `RIV` module. Each browser runs its own full realm. Each side sees the other human as a nation
    in slot `MP.nid`. Every 2 s the host sends `rivWorldMsg` (the world, the computer nations, what the guest lost)
    and the guest sends `rivRealmMsg` (its land, buildings, stats, damage dealt). `rivApplyWorld`,
    `rivApplyRealm`, `mirrorBuildings`, `rivSyncWars`, `rivOffer` / `rivOnOffer` (trades and peace between the two
    humans, with counters), `rivStart` (the guest's first join). The guest's save key is `game-trial-mp-<room>`.
  - **When you add a player action, add it to `MP_ORDERS`** (unless it is host-only), and check it works for the
    guest in both modes.

### Volcanoes in the land (v102, `js/29-climate.js`)
- `VOLC_NEW` (`js/03-world-mapgen.js`, beside `CLIM_NEW`; saved as `volcMap`; a Co-op guest takes the host's through
  `hello` and localStorage `gt-volc-<room>`). `volcGen()` (end of `generateTerrain`, home only): `VGEN` (each `{ kind, cx, cy,
  x, y, i, R, seed, ch, name }`, hash dice only), then `volcStamp(V, k)` for each: `VPART` (Int16, volcano index + 1) and
  `VROLE` (`VR_CORE`, `VR_CRATER`, `VR_TONGUE`, `VR_ASH`, `VR_SULPH`, `VR_APRON`), biome MOUNTAIN on slopes and crater, `elev`
  raised into a cone and lowered along the channels. `volcGeom(V, x, y)` (its uneven distance), `VKIND`, `VNAMES`.
  `volcDeposits()` (in `generateWorld`, after the scattered deposits). `chooseSpawn` keeps away from them.
- `volcAll()` = `VGEN` (new maps) + `CL.born` (quake-born, saved in the climate's save as `born`, re-stamped in `climEdits(0)`):
  the order `VPART` numbers them. `volcanoes()` (what eruptions choose from): new maps `volcAll()`; older maps their old peaks
  plus `CL.born`.
- Colour: `tileColor` → `volcTileColor(i, c, asRole)` (home, `VPART[i]`). Drawing: `drawVolcCones(z)` (steam asleep; crater,
  caldera lake and shield channels glowing tile by tile while it erupts), `drawEruption` (`d.vk`: ash by kind).
- Eruption: `disStart('volcano', 0, at)` takes the volcano nearest `at` (`at.soon`: seconds to the eruption); `d.vi` (its
  index in `volcAll()`); `volcFlow` keeps lava off the volcano's own slopes except its channels and round the vent.
- Quake-born: `quakeVolcano(d)` from the quake's strike (`VBORN`: magnitude 6+, 6%, within 25 tiles, erupts after 40 s).
- Test: `tests/r65volc.mjs`.

### The top bar on phones (v100, `style.css`)
- The last `@media (max-width: 760px)` block of `style.css`: `#topbar .res.country` gets `order: 9` (after gold and power)
  and a two-row grid (flag; name; `#tb-badges` under it), `.lbl` font-size 0 (only `#country-count` shows); the power box
  has `id="res-power"` (in `index.html`) and a wider flex; `.store` 3 px. The phone bar's own earlier rules (the fixed
  heights, 38 / 50 px) still apply. Things below the bar follow its height through `--top-h` (`updateHud`).

### The Build menu's kinds (v99, `js/23-hud-menus-cards.js`)
- `#bm-filter` (in `index.html`, between `#research-box` and `#bm-grid`), `bmKind` (null = All; **1.71: kept when the menu
  closes, and remembered in `localStorage` `gt-bmkind` by `bmRemember()`**; it was reset on every opening), `BM_ICON` (24 × 24 SVG per kind, `currentColor`), `bmFilterRow()` (called by `renderBuildMenu`,
  which skips the other kinds and Crafting when one is chosen). Styles `.bmf`, `.bmf.on`, `.bmf.dim` (end of `style.css`).
  Test: `tests/r64bmfilter.mjs`.

### Water and rocket fuel (v97, `js/40-water.js`)
- **Resources:** `rfuel` (rocket fuel) and `water` were added to `RESOURCES`, `resBox`, `CFG.storage`, `PRICE`, `RES_ICON`
  (`fuelI`, `waterI`), `RES_COLOR`; `resKnown` returns false for both, so they never appear in trade, diplomacy or surrender
  lists. Numbers: `CFG.water` and `CFG.rocket` (`storeFuel`, `storeOil`, `padFill`, `padAsk`).
- **Water:** `worldWet(w)` (home; Aries when `terraFrac(2) > WET_ARIES` (0.85, owner)), `drinks(v)` (every car tier but `autohauler`),
  `recyclersCover(c)`, `waterUse(c)` (drivers counted once a step per world), `waterStep(c, dt)` (called in `tick` right
  after the food block: wet worlds keep `c.res.water` = `c.store.water`; dry ones drink, `c.wg` marks the 25 minutes given,
  `c.thirsty`, no births and `-max(0.2, people × thirst)`), `stationWater(dt)` (global; `st.res.water`, `st.wg`),
  `stationWaterWant` (10 minutes ahead; `stationWants`, `incomingStation`, `launchSupply`, `unloadStation` carry `water`).
- **Ice:** `iceStep(dt)` (after the harvest loop in `tick`): drills pile `rfuel`, melters `water` (not on wet worlds) in
  `b.buf` for the usual pickups; sets `b.pumping` (the drill's animation). Placement: `canBuild` (melter: polar ice only).
- **Pads:** `padStore(b)` = `b.pst { rfuel, oil }` (saved as `sp.pf`; a pad saved before v97 loads full); `stepPads`
  fills a tank from it (`padFill`/s of rocket fuel, else `padOil` oil burned); `padTopUp` (no haulers in the territory);
  `padFuelJob(v, C, here, landSettlement)` (hauler job `padFuel`, `b.fueler` = the car's id, acts `loadPadFuel` /
  `dropPadFuel` in `waterArrive`); `padStoreLine(b, C)` (the card's bars, `.pst` / `.pst-bar` in `style.css`).
- **Water into rockets at home:** `rocketWaterJob(v, C, here)` (job `rocketWater`, act `loadWater`, then the usual
  `rocketDrop`), `waterSpot(i)` (the land tile nearest a pad that touches water, cached per world and pad), `sh.wclaim`
  (water claimed, counted by `shuttleLoadLeft`; the stock job skips water on wet worlds); `waterDropJob(J)` from
  `dropCarJob`.
- **Top bar:** `#res-water` (hidden until Spaceflight; "-- --" when `worldWet(WORLD)`; " DRY" and a red ! when a territory
  is thirsty); rocket fuel in `#val-tech` after chips once Spaceflight is known (phones: a 2 × 2 grid).
- **Technologies:** `iceharvest` (Ice melter `melter`, code 41) and `waterloop` (Water recycler `recycler`, code 42,
  `covers`); `techMigrate(R, preWater)`: a save without `wv` that has `domes` gets both. `TECH_BRANCH`: 'live'. Cards:
  `waterCardLines(b, C, lines)` (drill, melter, recycler).
- **Notices (v97):** `notify(title, body, buttons, onExpire, onClick, stay, kind)`: `kind` 'weather' | 'warn' (both kept
  among the answers), `NOTE_KIND` sets the time on screen per kind, `el._kind`; buttons that only show something
  (`NOTE_LOOK`: "Show me", "Open their panel") make a news/warn card with its button row instead of an offer. The Co-op
  guest gets the kind (`mpSend({ t: 'note', ..., k })`).
- **Disasters drawn (in `js/29-climate.js`):** `drawVolcCones` (v101: a small crater ring on the summit tile, capped at 16 px), `drawEruption` (size capped), `drawLava`, `drawFire`, `drawFlood`,
  `drawQuake`, `quakeShake` (CSS transform on `#game`), `drawMeteorIn`, `drawMeteorAfter` (`d.hits` from `meteorHit`),
  `drawDrought` (`DRY_PAT`), `drawTwister` (a funnel). `quakeRupture(d)` with `RUPT`: `d.rup = { lines, kind, at }`, ridges
  via `climLand` (biome MOUNTAIN), rifts via `climScar(0, i, 3)` (`SCAR_COL[3]`), veins via `addDeposit` + `CL.deps`.

### URL parameters
`?seed=N` (map seed) · `?mode=peaceful|easy|normal|hard|murder` · host: `?mp=host&style=rivals|coop&room=X` ·
guest: `?join=X&style=...` (X is the game code when the game was started from the Host screen) · `&tr=bc` (tests:
connect two tabs of one browser instead of over the internet) · `&ps=host:port` (tests: use a PeerJS matchmaking
server of your own, see `tests/r17mp.mjs`).

### The haulers' dispatcher (v104, `js/41-dispatch.js`)
- `stepCars` (js/14) collects each territory's free haulers (no route, `v.idle > DISPATCH.ready`) into a map and calls
  `dispatchAll(free, CAR_THINK_MS)`; each territory's round (`dispatch(C, F, budget)`) is due every `DISPATCH.every` s
  (`dispAt`, not saved). In order: `carPrelude` (off the water, refit, a call), building sites (source settlement as
  before, nearest free hauler to it), `game.hubJobs` yards, `carRareJob` (tow, `fabHaulJob`, `rocketWaterJob`,
  `padFuelJob`, rocket loading, `repairHaulJob`, oil for a base; every `DISPATCH.rare` s, skipping land with none),
  pickups and exports (a heap of [load over distance, job, hauler]; a job whose hauler went elsewhere is offered again;
  collectors with `yardStopped` skipped), then parking and spreading (`C.idleAvg` per settlement tile, `C.heat` jobs
  lately via `heatAdd`/`heatOf`, `C.spreadAt`; none saved). `nearestFree` uses `freeGrid` (cells when more than 48 free,
  a count per land so unreachable spots cost nothing). Arrivals in `stepCars` share `CAR_THINK_MS` (past it a hauler
  waits a step at its stop); the dispatcher has its own. **Since 1.54.3 the old way runs until Radio**: `porterOld()` (true while `game.research.done` lacks `'radio'`, with
  `PORTER_MODE` 'auto', the default) is read once per `stepCars`; then free haulers call `carNextJob` themselves and no
  spreading happens (the dispatcher only gets haulers of the new way). `PORTER_MODE` 'old' / 'new' forces one way (the
  comparison test). `completeTech('radio')` posts the 📻 notice. The porter lab has ⚡ Discover Radio.
  `DISPATCH.moved` counts spreading moves (tests). Test: `tests/r104porters.mjs`.

### Full stores, storage buildings, selling (v104, `js/42-storage-sales.js`, `js/01-config.js`)
- **Storage buildings:** `STORE_BLD`, `STORE_LVL`, generated into `CFG.buildings` (`id`, `id2`, `id3`, `cat: 'Storage'`,
  `store: {good: amount}`, `from`); `recomputeBuildings` adds them to `c.pw.store` (the granary's numeric `store` counts
  as wheat); `tick` adds `c.pw.store[r]` to `c.store[r]`. Drawings `SHAPES.<id>`, levels 2 and 3 = the drawing plus
  `lvlBadge(n)`; `BLD_CODE` 43–72. `CATEGORIES` has 'Storage' (icon `BM_ICON.Storage`).
- **Full stores:** `storeFull(C, r)`, `yardStopped(b, C)`; in `tick`'s harvest loop a collector with `b.full` and
  `yardStopped` sets `b.stopFull`, produces nothing and adds its `use` to `c.stopMW` (taken off `P.need`); `iceStep` the
  same; `chipHalt` returns 'full'. Card lines in `showBuildingCard` and `chipCard`.
- **Selling:** `game.sellX` (saved, home), `C.sale` (saved per territory), `C.sold` (last lot, not saved);
  `setSellExcess(r, on)` (in `MP_ORDERS`); `storeIn` passes overflow to `saleTake`; `stepSales()` (per world, from
  `tick` after `stepCars`, every `SELL.every` s): `sellLot` picks the known, peaceful, computer nation with the best
  `natPrice` and the gold, takes the gold off it, and `shipGoods(..., { pay })`; the shipment (saved with `pay`) pays
  through `salePaid` on arrival; via a port the hub job's `then.pay` gives each load its share (`tradeFromPort`). Other
  worlds: `saleRocket` adds a freight mission `{ sale: C.id }` when `saleValue(C.sale) >= SELL.rocket ×` the trip's fuel at
  `PRICE.rfuel`; `planShuttle` loads it with `saleLoad` (and any rocket flying home takes some along: `P.sale` → `sh.sale`),
  `saleLanded` on landing (a saved rocket's sale goods are saved in its cargo). The resource card: `showResCard`, bound
  by `bindResCards` (from `start`); gold keeps opening the market. Test: `tests/r104storage.mjs`.

### The update log (v105, `js/43-updates.js`)
- `UPDATES` (['1.54.2', 'YYYY-MM-DD', sentence, build], newest first; names big.normal.small since v107, the 4th field the
  old build number = `?v=`, read by `updateIdx` for marks saved before v107 (104-106); `isTweak` = three numbers: no pop-up; **add a line with every update**, short and fun, never technical (owner, v106)), `GAME_VERSION` (its
  first), `SEEN_KEY` ('gt-seen-update' in localStorage: the last version this browser was told of; written at page load
  the first time: `GAME_VERSION`, or '1.53' (old 104) when a saved game (`game-trial-save-v2` or `game-trial-mp-*`) was already there).
  `showUpdateLog()` (a `showModal` list, styles `.ul-*` in `style.css`); `updateNotice()` (from `start` in `game.js`, 4 s
  in, not with `?shared` or in a lab: a `notify` with Update log / OK, listing missed numbers when more than one).
  The button: `data-act="updates"` in `#cmdmenu` (`.icon-pair` with the tutorial's button, both `.mute.half`, `title`
  tips), handled in `bindMenus` (js/23). Test: `tests/r105updates.mjs`.

## Simpler controls (1.55)
- **Taps** (`js/22-input-camera.js`, `commandClick`): `hazeTap` (fog on, not charted, not yours, `!explored(i)`, not
  aiming an expedition or attack) → `startExplore`; a known nation with `n.hostile` (and `game.cmd === 'expand'`) →
  `enemyTap(n, t)`: the `#tapchoice` bubble at `mouse` (Attack → `guardedAttack` → `playerAttack`, Talk → `openDiplomacy`).
  A successful player attack sets `game.battle` until ×, peace, defeat or a replacement target. `battleHud` updates
  #battle-lock in the map controls. Single-player saves carry battleTarget. Multiplayer locks stay local.
  `tapChoiceClose()` on every `clickAt` and after 6 s. The lab check uses the tap's intent (explore / attack / cmd).
- **Command menu** (`index.html` `#cmdmenu`): the old `data-cmd` expand / attack / explore and `data-act` fire / bomber
  buttons are kept **hidden** (`class="gone"`); `#btn-strike` (`data-act="strike"` → `strikeChoice()`: missile,
  nuclear missile, bomber; one choice starts at once); Drive in the action row; one `#pct-buttons` row (`setPct` sets
  `sendPct` and `troopPct`; `loadGame` aligns them); `#army-info` in its own row; toggles row hidden. The bottom row
  moved: `#mapnav` (⌂ `home`, ☰ `gmenu`; `next` removed in 1.55.1) and `#gmenu` (`toggleGameMenu`, `updateGameMenu`, placed under the
  top bar by `placeMapNav` from `updateHud`; hidden under `body.dip-open` on a phone and in the tech tree). One click
  handler (`onAct`) serves `#cmdmenu`, `#gmenu`, `#mapnav`. The bottom Command button's label: '' / Strike / Expedition.
- **Cards** (`fillCard`, `js/21-space.js`): button kinds `trash` (🗑 in `#bc-tools`), `more` (under ⋯, `.bc-more`),
  `switch` (`.bc-switch`, `on`, `act(on)`), and `html`. `showBuildingCard` (`js/07-trade.js`): no settlement Trade;
  Deconstruct = trash; Transfer troops, Rebuild the deleted road = more; university, "All bases train troops",
  "All forts defend by themselves", "Fighting withdrawal" (with C.A.I.S.) = switches; `.fleet-line` with the model's
  drawing (`SVG[T.id]`); "Buy 1 …" with `costHtml`; "Upgrade all" with its cost or free.
- **Diplomacy** (`js/06-diplomacy.js`): `dipTab` (talk / deals / pressure; reset per nation; at war only Talk),
  `dipOdds(n, k)` ('ally', 'peace', 't:<kind>', 'truce'), `opReasons(n)` (from `opParts` in `js/05-nations.js`;
  `opTarget` = their sum, same order as before), `TREATY_ENDABLE`, `askEndTreaty`, `endTreaty(nid, kind)` (MP order),
  `peaceWindow(n)` (act `peacewin`), `treatiesWindow(n)` (act `treaties`), act `peacepay:<gold>` (`PEACE_PAY`,
  `peacePayK`, `dipOddsPay`). `dipMoreHtml(n, 'info')` gives only the protectorate / tribute lines.
- **Trade** (`js/07-trade.js`): `tradeBlock(n)` (war, `tradeOffWith`, `tradeBanned('P', n)`, opinion < −40) used by
  `stepStanding` (`o.why` = paused; war still cancels), `tradePropose` ("Embargoed: …"), `tradeAskAll`, `sellLot`
  (`js/42`), nations' trade and standing ideas (`js/05`). `standDeal`, `standingGo` / `standingSkip` (ask-first notice
  when `game.standAuto === false`), `setStandingOn(id, on)` (`o.off`), `setStandAuto`, `setStandAsk` ('ask' / 'never'),
  all MP orders; `game.standAuto` / `game.standAsk` saved. `trDraw` = the Buy / Sell screen (`TR.amt`, `TR.stand`,
  `TR.swap`); `trDrawSwap` = the old screen (goods for goods; `TR.mkt` always true). `SELL.warm` 0.5 (opinion per lot
  of excess sold).
- **Build menu** (`js/23-hud-menus-cards.js`): `researchHtml` is one line (`.rs-line`); the list skips buildings with
  `from` (upgrades); `b.short` (from `BLD_SHORT` in `js/01-config.js`) with `.bm-i` (ⓘ) toggling `.info` (the full
  `desc` in `.bm-more`).
- **Top bar** (`index.html`): the resource boxes' `.lbl` hold only their rate (words gone; `title` names them); icons
  show on every width (`style.css` 1.55 rules: scaled up; on 761–1560 px a 13 px icon sits where the word was).


## The Map Conquest decisions, first part (1.71)
- **The title screen** (`js/27-cutscenes.js`, end): `TITLE` (`on`, `art`, `menuTop`, `leaveT`, `fadeIn`, `hostKey`
  `gt-last-host`, `newKey` `gt-newstart` in `sessionStorage`), `titleWanted()` (not lab, shared, multiplayer, a join
  link, a Playwright browser unless `?titletest`), `titleStart()` (from `start` in `game.js` unless the game's own update
  reload `gt-fresh-now`): a scene `CUT_SCENES.title` (one endless part; `S.leave` set by Continue flies down to `CUT.v0`
  with `introView`, then `cutEnd`), `titleView()` (the planet sized between the name and the menu; `TITLE.menuTop` measured
  when the menu shows), `titleMenu()` (`#title` with `#tt-cont` / `#tt-new` / `#tt-host` / `#tt-mp`), `titleArt(g, a, t)`
  (vignette, Sun glare, two cloud layers from `titleArtMake()`, night with `titleLights()`, a sunlit rim, the air's glow, the
  name), `cRand(seed)`, `titleNoteHost()` (a host's `location.search` saved), `titleNewHere()` (New game on a world never
  played, same mode: no reload), `openingStart(fromTitle)` (puts the camera on `titleView()`, then `introPlay`). `newGame()`
  sets `gt-newstart` (and forgets the hosted game); the next load skips the menu and goes into the opening.
  `askNewGame(fromTitle)`. CSS: `body.titling` (the menu and `#modal` stay visible while `body.cutting` hides the rest),
  `#title`, `#cut-skip`. Labels (`drawCountryLabels`, `pill`) are hidden during the title and the opening.
- **Skipping the opening**: `SKIP`, `skipTap()` on `cutCv` `pointerup`: two taps within 0.4 s show `#cut-skip`, which
  fades after 5 s; tapping it sets `CUT.t = 1e9` (the scene ends).
- **The first colony ship's scene**: `COLONY_CUT`, `colonyFirst(fx, fy, w)` (from the colony rocket in `js/20-worlds.js` and
  the big settler ship in `js/21-space.js`; the hand-flown rocket only sets `musFlags().colony`), `colonyTarget`,
  `colonyWide`, `colonyAhead`, `colonyFly` (the rocket in world positions along an arc), `cutRocket`, `colonyMusic`,
  `colonyPad`, `CUT_SCENES.colony`; once per game (`cutState().seen.colony`), sent to the second player by `cutPlay`.
  Shower: `MUS_SONGS.shower` with `after: 'colony'` (`music/shower.m4a`).
- **The event log** (`js/31-notices-hud.js`): `EVLOG_MAX` 60, `evLog(icon, text, x, y, w)` (into `game.evlog`, newest
  first; `game.evNew`), `evAt(n)`, `evGo(e)`, `showEventLog()`; `#ev-btn` in `#gmenu` (`act === 'events'`, the count in
  `updateGameMenu`). Logged from `setWar` (war, peace), the territory-fallen code (`js/04`), raids, nations wiped out or
  conquered, `aiTake` (a town lost) and `lootNation` (a town taken). Saved (`evlog`, `evNew`).
- **First-time tips**: `TIPS`, `tip(id)` (once per game in `game.tips`, saved; an older save has seen them all; never in
  the lab). From `warnMark` (the red !), starving (`js/16`), thirst (`js/40`), `setWar` (war on you), raids (`js/05`),
  a territory fallen (`js/04`), `disNote` / `disTell` (disasters, `js/29`), the strike, and after the opening (`tutorial`).
- **Sound effects** (`js/25-sound.js`, end): `SFX`, `sfx(kind, x, y)` (made with the audio context; off while muted, hidden,
  during a scene except war, or off screen when a place is given; each kind has a minimum gap), `musDuck(sec)` and
  `musBus()` in `js/46-music.js` (all music through one gain at `MUS_CFG.underFx` 0.85, dipping to `duck` 0.55).
- **Nuclear craters** (`js/29-climate.js`): `NUKE_SCAR`, `nukeScar(x, y, R, hb)` (home world only; called by `nukeFallout`),
  `SCAR` codes 4–8 in `SCAR_COL`, `TREEOFF` and `treeBare(i)` (used by the harvest checks in `js/09` and the forest drawing in
  `js/17`), `climDepGone(tiles)`; entries in `CL.landEd` (`[0, i, biome, code, until, treeUntil]`) and `CL.deps`
  (`[0, '-', tiles]`) so it all comes back on load; `climFxExpire` regrows the trees and fades the craters.
- **Reactors on the coast**: `canBuild` in `js/12-bridges.js` (`worldHasSea()`, cached per world and `landVer`).
- **Feedback**: `game.puffs` entries with `ring` and `r` (a widening ring, `drawPuffs`), from `startPush` and the Build
  menu's placing.
- **The lighter top bar**: `updateHud` sets `#topbar.light` when `cam.zoom < CFG.cityZoom`; CSS hides `.res .rate`
  (keeping its room) and `.capn`.
- **Names that grow, co-op guest**: `mpApplyRest` compares `MP.titles` and shows "X is now Y!".
- **The menu buttons on the left**: `#mapnav` and `#gmenu` (`style.css`), `#mapnav` under open panels (`z-index` 5).

## The owner's answers (1.72)
- **The name:** "Ad Infinitum" on the title (`titleArt`), the page's `<title>`, save.html, the design pages (and their
  tools' templates in `tools/render-*.mjs`). Code headers keep "Game Trial" (`tools/code-index.mjs` reads them).
- **The first goals** (`js/47-objectives.js`): `OBJ_STEPS` (expand 3, farm 3, collect 7 woodcutters `cabin` or mining camps
  `camp`, tree 1, expand2 5), `OBJ_GIFT`, `game.obj` `{ k, c }` (saved), `objActive`, `objStep`, `objBegin` (from `start`
  for a new world; not lab, multiplayer, creative, or Playwright unless `?objtest`), `objCount(kind)` (from `startPush`,
  `finishSite`, `openTechTree`), `objDone`, `objEnd` (from `tutStart`), `objApply` (body classes `obj-nobuild`,
  `obj-nores`, `obj-nocmd`; `#objbox` placed under `#mapnav`), `objTypes()` (used by `bmTypes`). `openDiplomacy` waits for
  goal 4; starving is skipped while `objActive()`.
- **The step-by-step reveal** (`js/31-notices-hud.js`): `REVEAL`, `revealed(k)` (true for an older game with no
  `game.reveal`, the lab, the guest, creative mode, Playwright unless `?revealtest`), `reveal(k)` ("New: …" once).
  `game.reveal` (saved; `{}` for a new world, set in `start`). Used by the diplomacy tabs, the trade screen's "How often"
  row, `bmTypes` (the Storage kind); triggered by `setWar`, `doTrade`, `updateHud` (wood, stone, iron, wheat, oil or uranium
  at 95% of its room).
- **The simplified view:** `SIMPLE` (`localStorage` `gt-simple`), `setSimple`, `applySimple` (`body.simple`), the switch
  `.gm-simple` at the bottom of `#gmenu` (`simple-yes` / `simple-no`); hides with CSS (rates, `.capn`, `.terrn`,
  `.incoming`, ⋯ More, ⓘ, `#bm-filter`), and in code iron / oil / uranium boxes until owned, weather news (`notify`),
  `troopBar`; `renderBuildMenu` keeps `bmKind` null.
- **Direct sailings** (`js/10-logistics-imports.js`, end): `DIRECT` (idle 90, max 4), `directFor(via)` (from `sendBy` and
  `troopLeg`), `directSail(p1, p2)` (a link `{ direct: true, home: [a, b], idle }` with a boat from a route at p1, or one
  spared elsewhere, `V.transit`), `stepDirect(dt)` (every second with `shareNeeds`; the boat goes home by `transit`).
  Direct links don't share the ends' output (the step in `js/16`) nor count in `nLinks`; saved with `direct`, `home`,
  `idle`; their path is not drawn as a route (only the boat).
- **Crater land:** `craterFree(i)` (in `nukeScar`, `js/29`), `CRATER_CLAIM`, `craterClaim(i)` (in `tileCost`, `js/04`).
- **Troop bars and town rings** (`js/18-solar-system.js`): `troopBar(sx, sy, f, col, z)` under pushes (`p.start`), raids
  (`r.start`, the nation's `hex`) and attacks (`at.peak`); `townRing(r, z)` round the settlement a raid aims at.
- **Towns up close:** `TOWN_LIFE` (zoom 20), `townLife(b, z)` after `drawSettlementDetail` (smoke, a flag in `OWN_HEX`
  or the nation's `hex`, walking people; animated by `performance.now()`).
- **The controls box:** the CONTROLS panel `#help`; `CTL_BOX`, `helpStart()` (from `start`), `showControls()` (toggle,
  from ⌨ Controls `#ctl-btn.pc-only` in `#gmenu`), `body.help-off`, `localStorage` `gt-help-seen`.

## Reactor cooling (1.78)
- In 09, recomputeBuildings caches plants and recyclers by territory. In 40, connectCoolant picks the nearest recycler off Earth within 15 tiles centre to centre. Part 18 draws the cached paths. Wet coasts supply cooling directly. Part 10 orders porter deliveries for wet inland tanks. Part 16 saves fractional tank levels.
- Part 16 calls prepareCooling before dispatch and spendCoolant after fuel allocation. Dry colonies protect ten seconds of drinking water, then fill connected demand first. Ten seconds of coolant supports full output. Use scales with dispatch above the dry baseline. During shortages allocateWaterPower prioritises water equipment via c.waterSat.
- waterRecovery supplies the highest known milestone to waterUse and stationWater. Both station orders and consumption use that rate.

## 1.84: the aliens' conditions

`js/28-aliens.js`: `AL.vs*`, `vsReady`, `AL.krNukes`, `krReady`, `krHint` (called from `explode` in js/13).

## 1.83: smooth borders, truce, goals
- **js/13:** `tidyStep` (from the tick, home world, not for a guest): sweeps the map in 15 s, collects `tidyOut`, hands it all over at the end of
  the sweep (one by one it cost 5 ms a step). `nearSide(i, side)` = how many of the 8 tiles round i a side holds (0 = you, k = nation k - 1); used by `stepAttack`,
  `stepRaid`, `aiThink` (expanding) and `aiBattles` to fill notches first.
- **js/05:** `TRUCE`, `WAR_MIN`, `truced`, `warAge` (`game.more.warAt`, set in `setWar`); `n.peaceAt` is saved (`pa`).
- **js/56:** `game.more.aim`, `winAim`, `setAim`, `winWindow` (the goal reached), `winBy` (a notice when it isn't your goal), `WIN.rivalFrom`.

## 1.82: kings, council, victories, goals, chronicle
Everything new is kept in `game.more` (saved whole, null for a guest): `council`, `wins`, `race`, `accord`, `study`, `goals`, `chron`, `kn` (names used);
each king is `n.king = {name,no,look,seat,w,mem,sons,born}` (saved with the nation), a rival's great work `n.proj`.
- **js/55-kings.js:** `stepKings` (from the nations' step, 3 nations a second) → `kingCheck` (`kingLands` groups towns by `landGroup`; births, sons) →
  `kingFalls`. `kingMem(a, who, kind, times)` is how anything is remembered (kinds: `KMEM`); `kingBond` feeds `opParts`, `kingWarK` the odds of war,
  `kingRally` friends who join. `kingPic` draws a portrait once and keeps it. `kingHtml` is the part of the diplomacy panel.
- **js/56-council.js:** `stepWins` (from the tick, home world, once a second): victories (`winState`, `winBy`, `winGrand`), `stepRace` (rivals),
  `stepCouncil` (`MOTION`, `councilLean` = how a king votes, `councilPass`), `stepStudy`. Asked elsewhere: `councilShuns` (trade), `councilNuked`,
  `studyBoost` (research). `councilPut` and `councilVote` are orders (`MP_ORDERS`). `checkVictory` (js/16) calls `winBy('conquest')`.
- **The round (Rivals):** `roundTick` (from `roomTick`) sends `{t:'score'}` up and `{t:'standing'}` down; `roundJudge` is pure; `roundKeep` stores it on
  the device (`lobbyPut('round')`), `roundTitle` shows it once.
- **js/54-goals.js:** `AGE_GOALS`, `stepGoals` (from `updateHud`, once a second), the 🎯 button is added to `#mapnav`.
- **js/57-chronicle.js:** `evLog` → `chronEvent` (matches the log's own sentences: **change an evLog text and look here too**), `rNote` → `chronBanner`,
  first buildings → `chronBuilt`, `newAgeNote` → `chronAge`, `stepChronicle` (people, worlds, the curve). `chronOpen` is the book.

## 1.81: work spread over steps, labels that fit, later goals
- **Nations' round:** `aiRelations` only lists the pairs (`relJob`); `stepRelations` handles about 1/80 of them a step (`relatePair`), at most
  one new cargo a step. `scanAiBorders(false)` carries a scan on (`borderJob`) and swaps `aiBorders` / `aiGap` in when whole; with no
  argument it finishes at once (tests, first scan).
- **Pockets:** `pocketJob` = a whole-map look under way (N / 24 tiles a step); a direct `pocketStep(0)` or `pocketStep(5)` does it whole.
- **Roads:** `buildRoads` stops after about 12 ms (`late`) and goes on a second later.
- **Long hauler searches:** `carGo` sets `LWAY.on`; `landWay` then does at most `LWAY.short` tiles at once, else starts `wayStart` and
  throws `WAY_PENDING`; `carGo` catches it (`v.way` = where to, `v.waySince`), and `stepCars` carries the one search on (`waySlice`)
  and lets the hauler ask again. Same search, same way. Off with `CAR_THINK_MS >= 1e6` (the comparison tests) and in fleets of 1,500+.
- **The top bar:** `updateHud(true)` (the frame loop) redraws at most once a second (`hudBarAt`); `hudLive` is what must follow at once.
  `fmtBar` short numbers on phones, `fitBar` sets a text smaller when its box is too narrow.
- **Labels:** `drawCountryLabels` places names through `place` (kept in `nameBoxes`); `badgeGroups` merges garrison and army badges;
  `floatText` adds up "N killed". `pill` sets `textAlign` itself.
- **js/54-goals.js:** `cheer({icon,title,text,secs})` (a banner with `confetti`), `uniGoal` (the university's box). Kept in `game.more`
  (saved whole; `game.more.uni`). `objHalf` (js/47) is the third camp.
- **Publishing:** `tools/pack.mjs` writes `play/sources.json`; `tests/check.mjs` compares it with `js/`, looks for names declared twice and
  for the "Current version" lines.

## 1.73 additions
- js/48-yossi.js loads before game.js. buildingList groups owned tiles on generated worlds on demand. visitFound rechecks ownership. markFound draws the ring. townWalker lazily caches poses per era, outfit and direction for townLife.
- planning stops the frame accumulator and the hidden host timer. mpWrap captures player orders in plans. setPlanning(false) dispatches them via mpRunCmd, using tile and world references. The host shares pause with plan, hello and back. No plans in snapshots or saves.
- bmTypes, tierPick and addTierSwitch in 23 select unlocked tiers. Auto-upgrade in 42 checks game.autoUp.mega, saved in space.autoUp. fishhut, fishdock, fishery and fishplant use building codes 81–84. The nearest-water pass in recomputeHarvest writes b.work.wheat and a visual fishLane. Production in 16 uses the existing wheat yard and transport pipeline.
- BattleFront in 03 is a Set per world. Its near method builds a lazy spatial index for stepAttack and retains insertion order. momentum and followCapture in 05 use the existing best difficulty gate.

## 1.74 · Contract Vault (2026-12-20)

js/49-contracts.js runs before game.js. js/28-aliens.js opens the vault and steps saved guards and flights
on the host clock. js/05-nations.js calls vaultDefend for a raid. js/20-worlds.js passes a selected tile to
vaultOrder, also registered with multiplayer for queued and guest commands. Charters use normal colonyShips.
Flight and guard records live under aliens.vs and are optional in older saves.

## 1.75 · Open Multiplayer (2026-12-20)

The title in js/27-cutscenes.js calls lobbyTitle in js/50-lobby.js. The directory shares the MQTT packet
reader in js/44-relay.js. Ordinary solo play closes directory sockets. Four-seat URLs use open=1 and the
per-room join save key. js/51-rooms.js reserves common nation indices before loading and reuses the Rivals
mirror functions of js/32-multiplayer.js with separate reconciliation state per seat. One world scan supplies
all active recipients. Each client runs its own economy and sends realm summaries. The coordinator runs AI.
The PeerJS room address arbitrates elections. A returning founder proves their seat, applies a current map,
sends a realm update and acknowledges takeover before the temporary host releases the address. Addressed
messages route trade, peace, tribute, surrender and protectorates. No guest co-op commands enter this path.

## 2.0 (branch `v2`, not published)
- `js/60-ground.js`: **geothermal plants** (`geoSource`: ice, or within `GEO.near` tiles of a volcano; an ice well's progress `b.gp`, 0 to 1; its MW go into `c.pw.geo` through `groundCount`), **grow-light farms** (make wheat straight into their yard, no fields), **seismographs** (`seismoFind` adds veins and keeps them in `CL.deps`; `seismoHears` gives a minute's warning and halves quake damage). `groundStep` runs from `tick`, `drawGround` draws them at work, `groundPreview` lights up good ground while placing. Saved per building as `gr: [gp, source, ear, finds, grown]`. Test: `tests/r2ground.mjs`.
- `js/61-supply.js`: **supply lines** (Military Logistics). `supplyStep` (every 2 s) looks for a way home for each of your attacks and each nation's wave (`supplyPath`: any distance over own land, `SUP.free` tiles beyond it, water with ports; blocked by enemy troops and raiders near it); `q.out` = seconds cut off, `supplyK` = how hard it still hits (1 to 0.75), used in `stepAttack`. `supplyDraw`: the line and its wagons. Test: `tests/r2supply.mjs`.
- `js/62-navy.js`: **warships and submarines** (Naval Warfare, Submarines). `NAVY` numbers, `NAV_TIER` (gunboat, ironclad, destroyer, missile cruiser, by technology). `game.fleets`: `{id, s side (0 you, nation + 1), w world, x, y, war, sub, car, path, home, guard, job, auto}`, a part of a ship is damage. Orders `navBuild`, `navGo`, `navAuto`. `navyStep` moves, fights (`navFight`), coast cannon (`navCoast`), sinks boats and troops at sea (`navPrey`), mends, merges, escorts (`navRest`), nations (`navNations`, `navAiFleet`). `navShut(x, y, side)` = closed port (used by links `navLinkHeld`, shipments `navHolds`, `n.navShut` slows training and tires the nation); `navOnLine` cuts supply lines; `navCover` helps a landing. `navPath` over water, `navStraits` = water shut to submarines, `navSeen` = who sees a submarine. Tapping: `navTap`, `navChoose`. Test `tests/r2navy.mjs`.
- `js/63-sky.js`: **fighters and carriers** (Carriers & Fighters). `SKY` numbers; `skyBases(side)` (airports, a nation's biggest town, carriers), planes in `b.pl` / `F.pl`; `skyStep` builds planes and lets two enemy skies fight; `skyTroops` (+10%), `skyFoe` (bombers' danger), `skyShips` (a carrier's planes against warships), order `skyStrike`. Test `tests/r2sky.mjs`.
- `js/64-visitors.js`: **comets, asteroids, the Space Telescope, docking stations, comet tugs, pulsars**. `VISIT` numbers; `game.vis` = `{L things in the sky, last minute asked, scope, tugs, out, park, peace}`. `visAsk(m)` decides from the map's number what comes in minute m; `visRock(w)` is a rock on course (js/29 `disStep` calls it instead of striking at once; the strike is still js/29's `meteor`, with `d.vis`); `visComet`; `visAt(v, lead)` = where it is. Orders `visLaunch`, `visPush`, `dockBuild`, `tugBuild`, `tugSend`. `cometFall` makes the lake. `dockFuel(w)`, `dockMW(c)`, `pulsarK()` are used by js/21 and js/16. Drawing `drawVisitors`, `dockDraw`, `drawCometFall`, `drawPods`. Test `tests/r2sky2.mjs`.
- `js/65-starworlds.js`: **the opened galaxy**. `STAR` numbers; `game.far` = `{W: worlds in order, names, claims: star → nation, vet, fl: flares, mark}`. `harshOf(body)` says what a world of js/26 is for a settler (`lock` = the technology, `k` = how much dearer, `sort`); `SORT_MAP` makes its map (water, colours, mines). `starJoin(d)` adds it to `WORLDS` (ids from 3), `starShape(P)` finishes the map inside `genWorld`. `starLock(i)` / `starDear(i)` / `starWhy(i, type)`: land that needs a technology, price, what can't stand there (used by `claim`, `totalCost`, `canBuild`). Starships: `starRoute`, `starNo`, order `starSettle`, `starSite`, `starLanded`. Sleep: `asleep[w]`, `sleepWorld`, `wakeWorld` (any `useWorld(w)` wakes it), `sleepForecast`; `starSaveOf` / `starLoadOf` in the save. `starFlares`, `starWork`, `starHeat`, `starWater`, `starFuel`, `starVets`, `starNations`. Card `starCardHtml`, map `starDraw`, ground `drawStarWorld`. `edenStar` and `sysExtras` in js/26: one breathable world within 5,000 light years, about ten hot Jupiters. Test `tests/r2stars.mjs`.
- `js/66-farlook.js`: **light sails, Interferometer, Deep-Space Observatory**. `LOOK` numbers; in `game.far`: `known` (star → 1 sail, 2 Interferometer), `sails`, `look`, `mark` (world id → landing tile), `obs`. Orders `sailLaunch`, `lookStart`, `farMark`, `farName`, `obsLoad`. `farKnown(id)` lifts js/26 `seeStar` / `seePlanets`. `lookCard('map', body)` makes the world's real map, shows it and puts it away. Buildings `laserarray`, `arraystation`. `lookDraw` on the galaxy map, `drawBeam`. Test `tests/r2look.mjs`.
- `js/67-orbit.js`: **war between worlds** (Orbital Warships). `ORB` numbers; `game.orbit` = `{F fleets, B battles, wreck}`. `orbHolder(w)`, `orbShut(w, side)` (js/21: rockets wait), `orbWreck(w)`. Orders `orbBuild`, `orbSend`, `orbBack`, `orbStrike`, `orbLand` (an attack with `orb: 1` and `pool`: only the nation's soldiers on that world fight, js/14 `stepAttack`). `orbStep2`, `orbFight`, `orbGround`, `orbNations`. Seen: `orbWatch` (the battle's own view), `orbHint` (the bar while you hold an orbit), `drawOrbitWar`. Test `tests/r2orbit.mjs`.
- `js/68-visits.js`: **the twelve visitors** (encounters). `VT` (at most 3 a game with the Vel'Shari and the Kraal, 20 min apart, none in the first 30 min), `VISITOR` (name, colour, chance, sign), `V_WHEN` (conditions), `V_PLACE`, `V_COME`, `V_STEP` (while here), `V_DO` (choices: `[label, text, act]`), `V_TECH` (what they teach). `game.visits = {V, G gifts, C counters, last, sig}`; `visitsStep` (js/16), `visitSign` → `visitArrive` → `visitGone`. Orders `vact(id, k, path)` (path = answers to `ask()` questions), `giftUse`, `bloomBurn`, `bloomRing`, `signalAnswer`, `vsBeyond`. What gifts change: `giftMine/Harvest/Sun/MW/Homes/Cost/Atk/Hurt/Research/Haul/Fuel/Fast` (1 or 0 without visitors). `cutArrival(id)` plays the film (`previews/films.js`). Command menu: 👽 Visitors = `visitsOpen`. Test `tests/r2visits.mjs [shots]`.
- (2.0.2) `vEmpty`, `vOpen(w, r, d0, at, ok)` (open ground), `V_ROOM`, `visitAside`, `lumenTo`; films: `filmsReady`, `cutArrival(id, again)`, `filmsStep`, `cutState().seen['film_' + id]`, `FILM.bad`; `sameRulerK(a, b)` (js/36).
- `js/69-visit-art.js`: how they look: `V_SHAPES` (SVG pictures in the buildings' style, `V_RAS`, `vSpr`), `V_ART[id]`, `bloomDraw`, `drawVisits` (after the buildings), `drawVisitSky` (the Leviathan's dark and eye, the Choir in the Sun). Portraits: `visits/<id>.jpg`.
- `js/70-brain.js`: **the Matrioshka Brain**: `BRAIN`, `SHELLS`, `game.more.brain`, `brainShell` (order), `brainStep`, `brainMine/Guard/Garden/Loom/Sun`; `brainKeep`/`brainThought`: copies of the save in memory, the page is opened again from the one 3 minutes old (alone only). **Nuclear weapons of the nations**: `NNUKE`, `n.nk`, `nationNukes`, `nukeWill`, `nukeStruck`, `drawNukeAims`. Test `tests/r2brain.mjs`.
- `js/71-share.js`: **a pad short of something** (2.0.1). `mqCost(m)`, `mqShort(m, b, C)` (from `missionStep`, js/21: null, or what is short and what is done about it; `m.lack`), `helpPad` (another pad takes it), `helpFetch(H, h, i, C, cost, more, m)` (orders: `sendBy` on this world, `game.shipIns` with `h: {mq|fab|st}` and `first` from others), `m.got`/`fab.got` (kept aside; `helpBank` puts it into the stock right before paying), `helpArrived` (js/10 `impArrive`), `helpLanded`, `helpFromOrbit`, `helpFirst` (js/21 `padSlots`), `helpTidy` (`stepMissions`), `helpLoad`/`helpHold`, `fabHelp`, `helpStock` (docks, tugs, cruisers), `helpJoint` (the Brain). Test `tests/r2share.mjs [1 2 …]`.
- (2.0.4) `dockMany`, `dockCard`, `dockWindow(n)` (js/64), `orbRows` (js/67); `seismoMost`, `seismoLeft`, `b.veins` (js/60); `visitTell`, `visitTold`, `v.tell` (js/68).
- (2.0.3) `aimOnly(keep)` (js/62) ends the other "tap here" bars; `viewWorld` ends all. `buyBtn(name, picture, cost, C, act)`, `stationC(st)` (js/64), `orbCount(n, word)` (js/67).
- `js/72-rockets.js`: **every rocket in the air** (2.0.2). `rktList()` puts reusable rockets, colony ships, troop and hauler flights, megaproject loads, station orders and supply runs in one form; `drawRockets(z)` (after the names, js/18) shows each as `rktUp` (on its pad), `rktDown` (landing) or `rktFly` (on the solar map or another world's sky, by `skyShift`). `RKT` = seconds. A new kind of rocket only needs a line in `rktList`.
- **Side branches** (js/11): `SIDE_TECH`: technologies that don't raise other prices and aren't needed for the science victory; `mainSize(R)`, `mainTechs()`.

## Arrival films
`previews/films.js` is loaded (after the game, before `game.js`) only for `?cutscene=<one of the twelve ids>`. `filmReel(id, seconds)` puts one long shot in `CUT_SCENES`; `filmOpen` lays a `<video>` under the scene's canvas (`previews/film/<id>_wide.mp4` or `_tall.mp4`), the scene's clock follows the video's, and `filmClose` removes it and frees its memory. `FILM_WORDS`: what an alien says, drawn by the game because it names the realm. A tap starts the film if the phone's Low Power Mode blocks it; a film that can't load lets the player go on after 2 seconds (20 if it only hangs). `cutPreview(titleStart)` as before. How the films are made: `tools/films/README.md`.
