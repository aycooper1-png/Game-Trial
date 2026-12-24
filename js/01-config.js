'use strict';
// Game Trial · js/01-config.js · Stand-ins for older phones, then CFG: every tuning number (buildings, techs, units, vehicles, nations, worlds).
// Part 1 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- older phones: stand-ins for a few newer browser features (iPhones before iOS 16 lack them) ----------
// Without these, an older iPhone threw an error on every frame: the map was drawn only up to the first rounded label
// (just stars when zoomed out), and some game steps stopped part-way. Newer browsers keep their own versions.
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
    let r = Array.isArray(radii) ? radii[0] : radii;
    r = Math.max(0, Math.min(+r || 0, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}
for (const P of [Array.prototype, String.prototype]) if (!P.at) Object.defineProperty(P, 'at', { configurable: true, writable: true, value: function (n) { n = Math.trunc(n) || 0; if (n < 0) n += this.length; return n < 0 || n >= this.length ? undefined : this[n]; } });
/*
 * Map Factory — playable prototype of the core loop (design v3).
 *
 *   land you own near a settlement -> people capacity -> people regrow -> spend people to claim land
 *   -> deposits inside your territory produce -> resources build settlements
 *
 * Every separate piece of your territory is a country with its own people,
 * stockpile and power. Expeditions found new countries; links move people and
 * cargo between them. Names grow with each country's size.
 *
 * Everything you might want to tune is in CFG below.
 * Add ?seed=123 to the URL to replay a specific map.
 */

// ======================================================================
// CONFIG — all tuning numbers live here
// ======================================================================
const CFG = {
  // The world is a disk floating in space, ringed by an ice wall.
  mapW: 1000, mapH: 1000,
  continentScale: 115,         // bigger = bigger continents (noise feature size, in tiles)
  climateScale: 150,           // bigger = larger desert regions
  iceWall: { min: 2.5, extra: 4 },
  // Polar ice: an ice continent at the north and south poles (the top and bottom of the disk). Land further than
  // `start` x the radius from the middle (north or south) is ice; its edge wanders by `wobble`, and a strait about
  // `strait` x the radius wide is sunk in front of each cap so the ice reads as its own continent.
  poles: { start: 0.83, wobble: 0.05, strait: 0.04 },  // wall thickness in tiles: min + up to extra (wobbles around the rim)
  waterFraction: 0.5,          // share of the disk (inside the wall) that is ocean
  mountainShare: 0.13,         // top X% of land by height becomes mountains
  desertShare: 0.24,           // driest X% of land becomes desert

  startPeople: 100, startRadius: 8,
  // Land holds the capacity: every owned land tile can support this many people...
  landCap: { grass: 0.5, desert: 0.2, mountain: 0.1, polar: 0.06 },
  // ...but only if a settlement is within `reach` tiles of it. Each tile counts for its nearest settlement,
  // so settlements packed together share the same land. A settlement's level is read off the capacity it serves.
  // Capacity above `powerAbove` only counts with power (`cityUse` MW per settlement that big).
  // People above a country's capacity die off slowly (`shrink` = share of the excess per second).
  settlement: { reach: 12, powerAbove: 170, cityUse: 2, shrink: 0.01,
                levels: [{ name: 'Hamlet', cap: 0 }, { name: 'Village', cap: 50 }, { name: 'Town', cap: 110 }, { name: 'City', cap: 175 }] },
  startResources: { wood: 60, stone: 60, iron: 0, oil: 0, wheat: 120, uranium: 0 },
  // An expedition takes the same share of its country's stockpile as of its people (the send %),
  // and at least this much if home has it: enough for a station with some track, or a cabin and a camp.
  expeditionKit: { wood: 40, stone: 40, wheat: 40 },
  // what one train / ship carries per trip. Goods and people ride the vehicle, so long routes deliver slower and later.
  vehicles: { rail: { cargo: 30, people: 12 }, sea: { cargo: 40, people: 10 } },
  minShare: 0.25,              // each end of a link gets at least 25% of the other end's output, however few people it has

  // people regrowth:  growth/sec = rate * P * (1 - P/C) + base
  growthRate: 0.06, growthBase: 0.3,

  // people spent per tile claimed, by biome
  tileCost: { grass: 0.5, desert: 1.5, mountain: 2.5, polar: 3 },
  // how fast a push claims land: "work" per second; a tile takes (cost / grass cost) work
  pushWorkPerSec: budget => 4 + 3 * Math.sqrt(budget),

  // Collectors harvest the deposit tiles within `collectorReach` of them (their own country's land only). A tile is
  // worked by its nearest collector, so two side by side share the same tiles: more of them on one deposit gives less each.
  collectorReach: 4,
  // Roads: settlements in the same country join up by themselves, each to its nearest neighbours within `roadMax`
  // tiles, along the grid with one or two right-angle turns, when such a route stays on that country's land.
  // Trucks drive them. For show only.
  roadMax: 34, roadLinks: 2, truckSpeed: 5,
  // Every resource can only be stockpiled so far: a country stores `base` plus `perCap` for each person its settlements
  // can house. Collectors set how fast a store fills; settlements set how much it holds. Wood and stone are generous
  // (enough for a long building spree); iron is tighter, because it is what war runs on.
  storage: { wood: { base: 200, perCap: 5 }, stone: { base: 200, perCap: 5 }, iron: { base: 50, perCap: 1 }, oil: { base: 60, perCap: 1 }, wheat: { base: 150, perCap: 2 }, uranium: { base: 40, perCap: 0.2 }, gold: { base: 300, perCap: 2 }, silicon: { base: 80, perCap: 0.5 }, cobalt: { base: 60, perCap: 0.4 }, chips: { base: 60, perCap: 0.4 }, batteries: { base: 40, perCap: 0.3 }, rfuel: { base: 400, perCap: 1 }, water: { base: 300, perCap: 3 } },
  // AI nations keep iron under the same rule: they mine the iron in their land, plus a small trickle so none is ever unarmed.
  iron: { aiStart: 30, aiTrickle: 0.15 },
  prodPerTile: { forest: 0.1, stone: 0.12, iron: 0.1, oil: 0.1, gold: 0.05, wheat: 0.065, uranium: 0.02, silicon: 0.04, cobalt: 0.03 },   // stone a bit richer: it's in almost everything   // per owned, connected deposit tile, per second

  // tech = the research that unlocks it (none: known from the start). See CFG.techs.
  buildings: {
    // the one housing building. It has no capacity of its own: it unlocks the capacity of the land around it.
    settlement: { cat: 'Housing', name: 'Settlement', cost: { wood: 40, stone: 40 }, people: 20,
               desc: 'Houses the people the land within 12 tiles can support, and grows from hamlet to city as you own more of it. Costs 20 settlers. Spread them out: land is only counted once.' },
    fishhut: {"cat": "Food", "name": "Fishing Hut", "fish": 1, "boat": 0, "cost": {"wood": 20, "stone": 5}, "workers": 3, "desc": "Build on a shore, at least 3 tiles from other fisheries. The nearest fishery works each water tile within 3 tiles. Haulers bring food home.", "short": "Food from nearby water \u00b7 1\u00d7 catch"},
    fishdock: {"cat": "Food", "name": "Fishing Dock", "fish": 2, "boat": 1, "cost": {"wood": 30, "stone": 20}, "workers": 4, "desc": "Build on a shore, at least 3 tiles from other fisheries. The nearest fishery works each water tile within 3 tiles. Haulers bring food home.", "short": "Food from nearby water \u00b7 2\u00d7 catch", "tech": "sailing", "from": "fishhut"},
    fishery: {"cat": "Food", "name": "Commercial Fishery", "fish": 4, "boat": 2, "cost": {"wood": 60, "stone": 30, "iron": 25}, "workers": 5, "desc": "Build on a shore, at least 3 tiles from other fisheries. The nearest fishery works each water tile within 3 tiles. Haulers bring food home.", "short": "Food from nearby water \u00b7 4\u00d7 catch", "tech": "mechanics", "from": "fishdock"},
    fishplant: {"cat": "Food", "name": "Industrial Fishery", "fish": 7, "boat": 3, "cost": {"wood": 110, "iron": 60, "oil": 25, "chips": 4}, "workers": 6, "desc": "Build on a shore, at least 3 tiles from other fisheries. The nearest fishery works each water tile within 3 tiles. Haulers bring food home.", "short": "Food from nearby water \u00b7 7\u00d7 catch", "tech": "electronics", "from": "fishery"},
    farm:    { cat: 'Food', name: 'Farm', cost: { wood: 20, stone: 5 }, workers: 4, on: ['wheat'], farm: 1,
               desc: 'Turns the plain land within 3 tiles into wheat fields and works them. Haulers take the harvest home as food.' },
    farm2:   { cat: 'Food', name: 'Irrigated farm', tech: 'irrigation', from: 'farm', cost: { wood: 20, stone: 20 }, workers: 4, on: ['wheat'], farm: 1.7,
               desc: 'Tap a farm to upgrade it: canals and crop rotation, 1.7x the wheat from the same fields.' },
    farm3:   { cat: 'Food', name: 'Mechanized farm', tech: 'mechfarm', from: 'farm2', cost: { stone: 20, iron: 20, oil: 10 }, workers: 2, on: ['wheat'], farm: 2.8,
               desc: 'Tap an irrigated farm to upgrade it: tractors and harvesters, 2.8x the wheat and fewer workers.' },
    growfarm: { cat: 'Food', name: 'Grow-light farm', tech: 'growlight', cost: { stone: 40, iron: 20, silicon: 10 }, use: 4, workers: 2,
               desc: 'Wheat anywhere, in any season: ice, desert, rock or another world. Three glass floors under violet lamps give as much as a farm in summer, all year. Uses 4 MW.' },
    // 1.64 (owner, 2026-12-13): the mega farm: its fields fill a square 5 tiles out (11 x 11, up to 120 fields) instead of the
    // round patch 3 tiles out, with much more wheat from each field (owner: "much higher"; it grows with the fields it has),
    // comes with Electronics and costs a large amount of wood (owner). sq = how far the square reaches. (AI's numbers: 4.5x, the cost but the wood's size, 4 workers)
    // 1.65 (owner, 2026-12-14): statues your people raise to you after a deed beyond the norm. Never built by hand
    // (hidden); each look belongs to one kind of deed (js/45-realm.js, STATUE_WHY). Each lifts its territory's mood.
    statue1: { cat: 'Statue', hidden: true, name: 'Statue of Plenty', cost: {}, desc: 'Raised by your people after a great golden age: a gilded monarch with a sheaf of wheat held high.' },
    statue2: { cat: 'Statue', hidden: true, name: 'Victory Rider', cost: {}, desc: 'Raised by your people after a great conquest: a bronze rider, sword raised.' },
    statue3: { cat: 'Statue', hidden: true, name: 'Arch of Triumph', cost: {}, desc: 'Raised by your people after you beat back a far stronger enemy.' },
    statue4: { cat: 'Statue', hidden: true, name: 'The Star-Gazer', cost: {}, desc: 'Raised by your people when every world you settled could feed itself: a silver figure holding up a ringed world.' },
    statue5: { cat: 'Statue', hidden: true, name: 'Gardener of Worlds', cost: {}, desc: 'Raised by your people when a dead world was made to breathe: a figure planting a sapling, in a fountain.' },
    statue6: { cat: 'Statue', hidden: true, name: 'The Rebuilder', cost: {}, desc: 'Raised by your people after they rose again from a great disaster: a figure with a raised hammer on cracked stone.' },
    statue7: { cat: 'Statue', hidden: true, name: 'Liberty', cost: {}, desc: 'Raised by your people after you broke free of an overlord: a torch held high, a broken chain at its feet.' },
    farm4:   { cat: 'Food', name: 'Mega farm', tech: 'electronics', from: 'farm3', cost: { wood: 400, stone: 40, iron: 40, oil: 20, chips: 5 }, workers: 4, on: ['wheat'], farm: 4.5, sq: 5, keep: 'wood',
               desc: 'Tap a mechanized farm to upgrade it: GPS-steered harvesters work a square of fields 5 tiles out (11 x 11, up to 120 fields) instead of the round patch, at 4.5x the wheat from every field. The more fields it has, the more wheat.' },
    // collectors: a deposit only produces once something works it. Early on that's people.
    cabin:   { cat: 'Resources', name: "Logger's cabin", cost: { wood: 5, stone: 10 }, workers: 5, on: ['forest'],
               desc: 'Cuts the forest within 4 tiles of it. Employs 5 of the domain\'s people. Two close together share the same trees.' },
    camp:    { cat: 'Resources', name: "Miner's camp", cost: { wood: 15, stone: 5 }, workers: 5, on: ['stone', 'iron', 'gold', 'uranium', 'cobalt'],
               desc: 'Mines the stone, iron, gold (and later uranium and cobalt) within 4 tiles. Cobalt is hard rock: a camp digs it only slowly (a quarter speed); upgrade it to a mining rig to cut it properly. Carts haul what it digs to the nearest settlement. Gold is spent at the market, on rushing buildings and hiring troops, and in diplomacy; your treasury also speeds research. Employs 5 people.' },
    refinery: { cat: 'Resources', name: 'Silicon refinery', tech: 'electronics', cost: { stone: 30, iron: 25 }, workers: 4, use: 4, on: ['silicon'],
               desc: 'Digs the quartz sand within 4 tiles and refines it into pure silicon, for solar panels and computer chips. Silicon is rare at home and common on other worlds. Uses 4 MW.' },
    derrick: { cat: 'Resources', name: 'Oil derrick', tech: 'petroleum', cost: { stone: 15, iron: 20 }, workers: 3, on: ['oil'],
               desc: 'Pumps the oil within 4 tiles of it. Oil is only found once you research Petroleum.' },
    rig:     { cat: 'Resources', name: 'Mining rig', tech: 'electricity', cost: { wood: 20, stone: 10, iron: 10 }, use: 4,
               from: ['cabin', 'camp', 'derrick'],
               desc: 'Tap a cabin, camp or derrick to upgrade it: 3x the output (cobalt 6x, and 24x what a camp gets) and frees its workers, but runs on 4 MW. No power, no output.' },
    // transport: links between your domains. Goods, people and troops ride them.
    // not a building on one tile: a span over the water, built by picking your coast and then the land across
    bridge:  { cat: 'Transport', name: 'Bridge', span: true, tech: 'masonry', cost: { stone: 8 },
               desc: 'Pick your own coast, then the land across the water. Stone for every tile of water, and each tile costs more than the last. Joins the land on both ends into one domain: roads, cars, troops and rail cross it. A bridge to free land claims where it lands.' },
    port:    { cat: 'Transport', name: 'Port', tech: 'sailing', cost: { wood: 25, stone: 10 }, link: 'sea',
               desc: 'On the coast. Opens a sea route to your nearest port. Ships carry goods, people and troops.' },
    station: { cat: 'Transport', name: 'Rail station', tech: 'railways', cost: { wood: 15, stone: 10, iron: 10 }, link: 'rail',
               desc: 'Lays rail to your nearest station on the same land. Trains are fast and carry a lot.' },
    airport: { cat: 'Transport', name: 'Airport', tech: 'flight', cost: { stone: 40, iron: 30, oil: 20 }, link: 'air',
               desc: 'Planes fly straight to every other airport you own, over land and sea.' },
    // energy: every domain has its own power budget (supply from plants, demand from machines)
    burner:  { cat: 'Energy', name: 'Steam plant', tech: 'steam', cost: { wood: 10, stone: 20 }, gen: 8,
               desc: 'Burns wood for 8 MW of power, up to 0.25 wood/s. It only burns what your domain needs.' },
    oilplant: { cat: 'Energy', name: 'Oil power plant', tech: 'petroleum', cost: { stone: 30, iron: 20 }, gen: 14,
               desc: 'Burns oil for 14 MW, up to 0.3 oil/s. Only burns what the domain needs. No oil, no power.' },
    reactor: { cat: 'Energy', name: 'Nuclear reactor', tech: 'fission', cost: { stone: 80, iron: 60 }, gen: 45,
               desc: 'Up to 45 MW on uranium. Without cooling water it still generates 4.5 MW, prioritising water systems. Coastal water is free. Inland porters fetch water. On colonies a recycler within 15 tiles automatically pipes back 99.9% of coolant.' },
    solar:   { cat: 'Energy', name: 'Solar panel', tech: 'electronics', cost: { stone: 10, iron: 5, silicon: 4 }, gen: 1.5,
               desc: '1.5 MW, free, forever. Each panel takes a tile you can\'t use for anything else.' },
    // 2.0 (js/60-ground.js)
    geoplant: { cat: 'Energy', name: 'Geothermal plant', tech: 'geothermal', cost: { stone: 60, iron: 40 },
               desc: 'Free power from the deep, for ever. Only on ice, or within 3 tiles of a volcano. By a volcano: 25 MW at once. On ice it first drills for about 5 minutes, drawing 20 MW, and then gives 15 MW.' },
    // space: rockets fly from launch pads; ice drills on the polar caps make their fuel (oil does too, slower and dearer)
    pad:     { cat: 'Space', name: 'Launch pad', tech: 'spaceflight', cost: { stone: 80, iron: 60, chips: 4 },
               desc: 'Rockets are made at a rocket factory and brought here by haulers; the pad fuels them from its own store, which haulers keep filled with rocket fuel from your ice drills (or with oil, slower and dearer): tap it to fly. On any world, reusable rockets load and fuel here.' },
    university: { cat: 'Housing', name: 'University', tech: 'irrigation', cost: { wood: 60, stone: 80, gold: 30 },
               desc: 'Only one in your whole realm. Research 15% faster, and without a working one nothing from Mechanics on can be researched. Its upkeep in gold and wheat grows with your realm\'s size, income and progress; when its territory can\'t pay, it closes.' },
    seismo:  { cat: 'Resources', name: 'Seismograph', tech: 'seismo', cost: { stone: 40, iron: 20 }, use: 3,
               desc: 'Listens 40 tiles around. Finds hidden veins of ore, feels an earthquake a full minute ahead, and halves the damage in its circle. Uses 3 MW.' },
    // 2.0: looking further (js/66)
    laserarray: { cat: 'Space', name: 'Laser array', tech: 'lightsail', cost: { stone: 120, iron: 80, silicon: 20 }, use: 3,
               desc: 'Sends light sails to the stars: a fan of mirrors no heavier than a coin, pushed by light. Each star they reach is known from then on. Uses 3 MW.' },
    arraystation: { cat: 'Space', name: 'Array station', tech: 'interferometer', cost: { stone: 120, iron: 100, chips: 30 }, use: 15,
               desc: 'On another world only. Together with your telescope at home it sees as one eye as wide as the way between them: the maps of worlds within 5,000 light years. Uses 15 MW.' },
    // the granary (2026-12-02): the first answer to winter
    granary: { cat: 'Housing', name: 'Granary', tech: null, cost: { wood: 30, stone: 20 }, store: 150,
               desc: 'Stores 150 more wheat in its territory, for the winter (and for droughts and floods). Any number.' },
    // the telescope (2026-12-01): one building on your home world, upgraded in place; each step lets you see further out
    telescope:   { cat: 'Space', name: 'Telescope', tech: 'optics', cost: { wood: 30, stone: 40, gold: 20 }, scope: 1,
               desc: 'Only one, on your home world. Lets you zoom out past the solar system to the ~500 nearest stars (too far to make out their planets). Tap it to upgrade as you research.' },
    radioscope:  { cat: 'Space', name: 'Radio telescope', tech: 'radio', from: 'telescope', cost: { stone: 60, iron: 60, gold: 20 }, scope: 2,
               desc: 'Tap your telescope to upgrade it: a great dish. Zoom out to the whole galaxy and see ~700 of the brighter and nearer stars, and planets round a few of the nearest, with what can be measured from here.' },
    radioarray:  { cat: 'Space', name: 'Radio array', tech: 'electronics', from: 'radioscope', cost: { stone: 80, iron: 100, chips: 10 }, scope: 3,
               desc: 'Tap your radio telescope to upgrade it: a field of dishes working as one. Every star in the galaxy, planets in the nearer half of the systems, full detail for the nearest.' },
    greatscope:  { cat: 'Space', name: 'Great telescope', tech: 'computing', from: 'radioarray', cost: { stone: 120, iron: 120, chips: 20, silicon: 20 }, scope: 4,
               desc: 'Tap your radio array to upgrade it: a giant mirror whose shape a computer corrects a thousand times a second. Every planet in the galaxy, full detail for the nearer half.' },
    observatory: { cat: 'Space', name: 'Observatory', tech: 'qca', from: 'greatscope', cost: { stone: 150, iron: 150, chips: 40, silicon: 30, gold: 60 }, scope: 5,
               desc: 'Tap your great telescope to upgrade it: every instrument at once, read by a quantum computer. Every star and full detail on every planet in the galaxy.' },
    rocketfab: { cat: 'Space', name: 'Rocket factory', tech: 'spaceflight', cost: { stone: 100, iron: 120, chips: 6 }, use: 8,
               desc: 'Builds the rockets: one-way rockets and, with Reusable Rockets, reusable ones. Pick the kind and press Make one; it also builds, by itself, the rockets your launch pads\' missions need. Haulers carry the rockets out to the pads. Uses 8 MW.' },
    drill:   { cat: 'Space', name: 'Ice drill', tech: 'spaceflight', cost: { stone: 20, iron: 25 }, use: 6,
               desc: 'Only on polar ice. Splits ice into hydrogen and oxygen: rocket fuel, 0.5 a second on full power. Haulers take it to your settlements and on to the launch pads. Uses 6 MW.' },
    // v97 (owner, 2026-12-07): water where there is no liquid water, and the buildings that make it last
    melter:  { cat: 'Space', name: 'Ice melter', tech: 'iceharvest', cost: { stone: 20, iron: 30 }, use: 5,
               desc: 'Only on polar ice. Melts and filters the ice into drinking water, 0.8 a second on full power; haulers take it to your settlements. On worlds with no liquid water, people (and haulers with drivers) need water to live. Uses 5 MW.' },
    recycler: { cat: 'Housing', name: 'Water recycler', tech: 'waterloop', cost: { stone: 20, iron: 40, chips: 2 }, use: 2, covers: 200,
               desc: 'Reclaims 95% to 99.99% of drinking water for 200 people as technology improves. On colonies it also connects to every reactor within 15 tiles in the same territory. Uses 2 MW.' },
    receiver: { cat: 'Energy', name: 'Dyson receiver', tech: 'dyson', cost: { stone: 200, iron: 300, silicon: 60, chips: 30 }, gen: 250,
               desc: 'Catches the power the Dyson swarm beams down: 250 MW, on any world, once the swarm is complete (half while it is still being built). Nothing at all before.' },
    terraformer: { cat: 'Space', name: 'Terraformer', tech: 'terraform', cost: { stone: 80, iron: 120, uranium: 10, chips: 10 }, use: 20, reach: 16, rate: 3,
               desc: 'Turns the dust within 16 tiles green, a few tiles a second on full power (20 MW): green land holds as many people as at home. Works on deserts anywhere.' },
    lpad:    { cat: 'Space', name: 'Landing pad', tech: 'reusable', cost: { stone: 50, iron: 30, chips: 3 },
               desc: 'Reusable rockets land here, on any world. Trucks take the cargo away, then tow the rocket to a launch pad to load and fuel for its next run.' },
    // computing: chips from silicon, the central computer that runs a domain, and the data centres that feed it
    chipfab: { cat: 'Computing', name: 'Chip factory', tech: 'electronics', cost: { stone: 40, iron: 40, silicon: 10 }, use: 6, fab: true,
               desc: 'Turns silicon (2 each) and a little gold (0.5 each) into computer chips, about one every 12 seconds on full power. Uses 6 MW.' },
    datacenter: { cat: 'Computing', name: 'Data center', tech: 'computing', cost: { stone: 30, iron: 30, chips: 15 }, use: 8, dc: true,
               desc: "Feeds the domain's central computer: each one makes it 1% more effective. Once it is an AI, data centers are its brain: more of them (and more power) make it smarter. Uses 8 MW." },
    computer: { cat: 'Computing', name: 'Central computer', tech: 'computing', cost: { stone: 120, iron: 100, chips: 40, silicon: 30, gold: 40 }, comp: true,
               desc: 'One per domain, and power-hungry (30 MW). In its domain: everything else uses 25% less power, wheat +10%, troops train 30% faster, research 25% faster. Rockets need one to fly themselves. Upgrades: M.C.C.S., Q.C.A., and finally an AI (C.A.I.S.).' },
    // military
    base:    { cat: 'Military', name: 'Military base', tech: 'warrior', cost: { wood: 30, stone: 20 }, base: true,
               desc: 'Trains people into military units. Units wait here until you build a fortress, then march to it. Stops when everything is full.' },
    fort:    { cat: 'Military', name: 'Fortress', tech: 'masonry', cost: { stone: 50, wood: 10 }, fort: true,
               desc: 'Holds military units sent from your bases. Attacks are launched from fortresses first.' },
    mortar:  { cat: 'Military', name: 'Cannon', tech: 'gunpowder', cost: { wood: 20, stone: 20, iron: 5 }, weapon: 'shell',
               desc: 'Fires by itself at the buildings of any nation you are at war with, up to 22 tiles away. Shots cost 5 iron.' },
    turret:  { cat: 'Military', name: 'Machine-gun nest', tech: 'firearms', cost: { stone: 25, iron: 15 }, gun: true,
               desc: 'Cuts down enemy troops pushing into your land within 9 tiles of it, by itself, for a little iron.' },
    airdef:  { cat: 'Military', name: 'Air defense', tech: 'flight', cost: { stone: 30, iron: 30 }, use: 2, defense: true,
               desc: 'Shoots down shells and missiles aimed at anything within 14 tiles of it. Each interception costs 8 iron. Uses 2 MW.' },
    silo:    { cat: 'Military', name: 'Missile silo', tech: 'rocketry', cost: { stone: 30, iron: 20, oil: 20 }, use: 3, weapon: 'missile',
               desc: 'Use 🎯 Strike in the Command menu, then pick a target up to 110 tiles away. Each missile costs 10 oil and 60 iron. Uses 3 MW.' },
  },
  // ---------- technology ----------
  // Every player researches one tech at a time. Speed = perPerson x population (gold adds goldPts per unit mined).
  // A tech costs base x growth^(techs already known). `uses` are the resources it leans on: the next tech is
  // picked among the earliest ones you can research, preferring the ones that use what you produce most.
  // Rockets: a launch pad builds one for `iron` when it has none, then fills its `tank`: from the domain's ice drills
  // (drillFuel a second each, on full power) or, with no drills, by burning oil (oilFuel fuel for each oil, padOil oil a second).
  // Flight, in tiles and seconds: gravity pulls toward the middle of the world (mu / r^2 past the rim), air thins out over
  // `atm` tiles past the rim. A full tank is worth ve x ln(4) = 125 tiles/s, enough for orbit with a good gravity turn.
  // v97 (owner, 2026-12-07: "the launch pad should have an inventory that stores fuel of either kind. The rockets fuel
  // the same way once they are on the pad, but the pad has to have fuel"): haulers bring rocket fuel (from the territory's
  // stock, made by ice drills) or oil to each pad's own store (storeFuel / storeOil); a rocket on the pad fills from it,
  // padFill fuel a second, or burns the pad's oil as before. A pad asks for more under padAsk of its store. (AI's numbers)
  // Water (v97, owner): on a world with no liquid water every person drinks `person` a second and every hauler with a
  // driver `hauler`; water recyclers (covers people each) cut their people's use by `recycled`; out of water, people leave
  // or die `thirst` times faster than when wheat runs out; a colony starts with startMin minutes of it. (AI's numbers,
  // but startMin: the owner's 25 minutes for colonies that were already there.)
  water: { person: 0.004, hauler: 0.003, recycled: 0.95, thirst: 0.03, startMin: 25, melter: 0.8, station: 0.004 },
  rocket: { iron: 100, ironReserve: 20, tank: 400, drillFuel: 0.5, oilFuel: 3, padOil: 1, oilKeep: 30, storeFuel: 800, storeOil: 200, padFill: 8, padAsk: 0.6,
    flight: { mu: 1.08e6, atm: 120, scaleH: 35, drag: 0.008, dry: 1, wet: 3, ve: 90, thrust: 24, turn: 1.8, throttleRate: 0.8, lost: 40 } },
  // Space stations: a rocket in orbit becomes one. It houses `cap` people a level (they count toward your research) and
  // keeps a stock; supply rockets (or reusable rockets) bring `people` and `each` of wood, stone and iron per trip.
  station: { cap: 20, people: 10, each: 25, keep: 50, trip: 15, expand: { stone: 60, iron: 60 }, research: 2 },
  // Reusable rockets: made at a rocket factory. Each run: up to a station that needs supplies, down to a landing pad
  // (or straight back), then a hop home. Each leg burns fuel; they refuel on their launch pad.
  // Reusable rockets: big freighters between worlds (and station supply on the way). Each leg burns fuel from the tank.
  shuttle: { cost: { iron: 150, stone: 30, oil: 30, cobalt: 15, chips: 12 }, tank: 300, cargo: 400, people: 30, legs: { up: 110, down: 40, orbit: 20, trip: 140 },
    time: { up: 12, down: 9, orbit: 6, trip: 0.6 }, turn: 3 },   // trip: to another world's landing pad (time: x that world's distance)
  research: { perPerson: 0.006, base: 60, growth: 1.2, goldPts: 4, aiMult: 0.5, slow: 2.5, uni: 1.15, printing: 1.1 },   // slow, uni: owner's numbers (round 30; upkeep: UNI_COST)
  techs: [
    { id: 'warrior',     name: 'Warrior Code',      era: 0, uses: ['wood'],          tags: ['mil'],   req: [] },
    { id: 'wheel',       name: 'The Wheel',         era: 0, uses: ['wood'],          tags: ['trans'], req: [] },
    { id: 'masonry',     name: 'Masonry',           era: 0, uses: ['stone'],         tags: ['mil', 'trans'], req: [] },
    { id: 'sailing',     name: 'Sailing',           era: 1, uses: ['wood'],          tags: ['trans'], req: ['wheel'] },
    { id: 'metallurgy',  name: 'Metallurgy',        era: 1, uses: ['iron'],          tags: ['mil'],   req: ['warrior'] },
    { id: 'horses',      name: 'Equestrianism',     era: 1, uses: ['wheat'],         tags: ['mil', 'trans'], req: ['wheel'] },
    { id: 'irrigation',  name: 'Irrigation',        era: 1, uses: ['wheat', 'stone'], tags: ['econ'], req: ['masonry'] },
    { id: 'carriages',   name: 'Carriages',         era: 2, uses: ['wood'],          tags: ['trans'], req: ['horses'] },
    // round 30: the first great hurdle out of the middle ages (it and everything after it need a working university)
    { id: 'mechanics',   name: 'Mechanics',         era: 2, uses: ['wood', 'iron'],  tags: ['econ', 'trans'], req: ['carriages', 'metallurgy'], costMult: 2 },
    { id: 'printing',    name: 'Printing Press',    era: 3, uses: ['wood'],          tags: ['econ'],  req: ['mechanics'] },
    { id: 'optics',      name: 'Optics',            era: 3, uses: ['wood', 'stone'], tags: ['econ'],  req: ['printing'] },   // 2026-12-01: the telescope
    { id: 'shipbuilding',name: 'Shipbuilding',      era: 2, uses: ['wood', 'iron'],  tags: ['trans'], req: ['sailing'] },
    { id: 'gunpowder',   name: 'Gunpowder',         era: 2, uses: ['iron', 'stone'], tags: ['mil'],   req: ['metallurgy', 'mechanics'] },
    { id: 'firearms',    name: 'Firearms',          era: 3, uses: ['iron'],          tags: ['mil'],   req: ['gunpowder'] },
    { id: 'caravans',    name: 'Trade Caravans',    era: 3, uses: ['wheat', 'wood'], tags: ['trans', 'econ'], req: ['carriages'] },
    { id: 'steam',       name: 'Steam Power',       era: 3, uses: ['wood', 'iron'],  tags: ['econ', 'trans'], req: ['mechanics'] },
    { id: 'railways',    name: 'Railways',          era: 3, uses: ['wood', 'iron'],  tags: ['trans'], req: ['steam'] },
    { id: 'petroleum',   name: 'Petroleum',         era: 3, uses: ['iron'],          tags: ['econ'],  req: ['steam'] },
    { id: 'electricity', name: 'Electricity',       era: 4, uses: ['iron', 'stone'], tags: ['econ'],  req: ['steam'] },
    { id: 'refrigeration', name: 'Refrigeration',   era: 4, uses: ['wheat', 'iron'], tags: ['econ'],  req: ['electricity'] },
    { id: 'radio',       name: 'Radio',             era: 4, uses: ['iron', 'silicon'], tags: ['econ', 'mil'], req: ['electricity'] },
    { id: 'meteorology', name: 'Meteorology',       era: 4, uses: ['iron', 'wood'], tags: ['econ'],  req: ['radio'] },   // 2026-12-02: the climate's answers
    { id: 'seismology',  name: 'Seismology',        era: 4, uses: ['iron', 'stone'], tags: ['econ'], req: ['radio'] },
    { id: 'logistics',   name: 'Military Logistics', era: 4, uses: ['wheat', 'iron'], tags: ['mil'],  req: ['railways', 'firearms'] },   // 2.0
    { id: 'navalwar',    name: 'Naval Warfare',     era: 4, uses: ['iron', 'wood'], tags: ['mil', 'trans'], req: ['shipbuilding', 'steam', 'firearms'] },   // 2.0
    { id: 'submarines',  name: 'Submarines',        era: 5, uses: ['iron', 'oil'],  tags: ['mil'],   req: ['navalwar', 'batteries'] },   // 2.0
    { id: 'mechfarm',    name: 'Mechanized Farming',era: 4, uses: ['wheat', 'oil'],  tags: ['econ'],  req: ['irrigation', 'petroleum'] },
    { id: 'automobile',  name: 'Automobiles',       era: 4, uses: ['oil', 'iron'],   tags: ['mil', 'trans'], req: ['petroleum'] },
    { id: 'flight',      name: 'Flight',            era: 5, uses: ['oil', 'iron'],   tags: ['trans', 'mil'], req: ['automobile', 'electricity'] },
    { id: 'armor',       name: 'Armored Warfare',   era: 5, uses: ['oil', 'iron'],   tags: ['mil'],   req: ['automobile', 'firearms'] },
    { id: 'rocketry',    name: 'Rocketry',          era: 5, uses: ['oil', 'iron'],   tags: ['mil'],   req: ['flight'] },
    { id: 'electronics', name: 'Electronics',       era: 5, uses: ['silicon', 'iron'], tags: ['econ'], req: ['electricity'] },
    { id: 'quakeproof',  name: 'Quake-proof Building', era: 5, uses: ['iron', 'stone'], tags: ['econ'], req: ['electronics', 'seismology'] },
    { id: 'geothermal',  name: 'Geothermal Power',  era: 5, uses: ['iron', 'stone'], tags: ['econ'], req: ['electricity', 'petroleum'] },   // 2.0
    { id: 'seismo',      name: 'Listening to the Rock', era: 5, uses: ['iron', 'stone'], tags: ['econ'], req: ['seismology', 'electronics'] },   // 2.0
    { id: 'growlight',   name: 'Grow-light Farming', era: 6, uses: ['silicon', 'wheat'], tags: ['econ'], req: ['electronics', 'mechfarm'] },   // 2.0
    { id: 'carriers',    name: 'Carriers & Fighters', era: 6, uses: ['iron', 'oil'], tags: ['mil'],  req: ['navalwar', 'flight', 'electronics'] },   // 2.0
    { id: 'batteries',   name: 'Batteries',         era: 5, uses: ['cobalt', 'iron'], tags: ['econ'], req: ['electronics'] },
    { id: 'computing',   name: 'Computing',         era: 6, uses: ['chips', 'silicon'], tags: ['econ'], req: ['electronics'] },
    { id: 'mccs',        name: 'Mass Central Computation', era: 7, uses: ['chips'], tags: ['econ'], req: ['computing', 'spaceflight'] },
    { id: 'qca',         name: 'Quantum Computation', era: 8, uses: ['chips', 'cobalt'], tags: ['econ'], req: ['mccs'] },
    { id: 'cais',        name: 'Artificial Intelligence', era: 9, uses: ['chips', 'silicon'], tags: ['econ', 'mil'], req: ['qca'] },
    { id: 'fission',     name: 'Nuclear Fission',   era: 5, uses: ['iron', 'stone'], tags: ['econ'],  req: ['electricity'] },
    { id: 'nukes',       name: 'Nuclear Weapons',   era: 6, uses: ['uranium', 'oil'], tags: ['mil'],  req: ['fission', 'rocketry'] },
    { id: 'spaceflight', name: 'Spaceflight',       era: 6, uses: ['iron', 'oil'],   tags: ['trans'], req: ['rocketry', 'electricity'] },
    { id: 'weathersat',  name: 'Weather Satellites', era: 7, uses: ['iron', 'chips'], tags: ['econ'], req: ['spaceflight', 'meteorology'] },
    { id: 'shielding',   name: 'Radiation Shielding', era: 8, uses: ['iron', 'cobalt'], tags: ['econ'], req: ['mccs'] },
    { id: 'orbital',     name: 'Orbital Mechanics', era: 7, uses: ['iron', 'oil'],   tags: ['trans'], req: ['spaceflight'] },
    { id: 'spacescope',  name: 'Space Telescope',   era: 7, uses: ['silicon', 'chips'], tags: ['econ'], req: ['spaceflight', 'computing', 'optics'] },   // 2.0
    { id: 'reusable',    name: 'Reusable Rockets',  era: 7, uses: ['iron', 'cobalt'], tags: ['trans'], req: ['orbital', 'computing'] },
    { id: 'pulsar',      name: 'Pulsar Navigation', era: 8, uses: ['chips', 'silicon'], tags: ['trans'], req: ['reusable', 'radio'] },   // 2.0
    { id: 'docking',     name: 'Docking Stations',  era: 8, uses: ['iron', 'chips'], tags: ['trans'], req: ['reusable'] },   // 2.0
    { id: 'comet',       name: 'Comet Tugs',        era: 8, uses: ['uranium', 'iron'], tags: ['econ'], req: ['docking', 'fission', 'spacescope'] },   // 2.0
    { id: 'lightsail',   name: 'Light Sails',       era: 8, uses: ['silicon', 'iron'], tags: ['econ'], req: ['spacescope', 'reusable'] },   // 2.0
    { id: 'interferometer', name: 'Interferometer', era: 8, uses: ['silicon', 'chips'], tags: ['econ'], req: ['spacescope', 'domes'] },   // 2.0
    { id: 'deepobs',     name: 'Deep-Space Observatory', era: 9, uses: ['silicon', 'chips'], tags: ['econ'], req: ['interferometer', 'mccs'] },   // 2.0
    { id: 'domes',       name: 'Bubble Habitats',   era: 7, uses: ['stone', 'iron'], tags: ['econ'],  req: ['spaceflight'] },
    { id: 'iceharvest',  name: 'Ice Harvesting',    era: 7, uses: ['iron', 'stone'], tags: ['econ'],  req: ['spaceflight'] },   // v97 (owner: "use your discretion for creating the tech")
    { id: 'waterloop',   name: 'Closed-loop Water Recycling', era: 7, uses: ['iron', 'chips'], tags: ['econ'], req: ['domes'] },   // v97: the yellow design, now built
    { id: 'terraform',   name: 'Terraforming',      era: 8, uses: ['uranium', 'iron'], tags: ['econ'], req: ['domes', 'fission', 'reusable'] },
    // 2.0: the harsh worlds (harsh.html; js/65)
    { id: 'subglacial', name: 'Subglacial Habitats', era: 8, uses: ['stone', 'uranium'], tags: ['econ'], req: ['iceharvest', 'fission', 'reusable'] },
    { id: 'heatshell', name: 'Heat-Proof Shells', era: 8, uses: ['stone', 'silicon'], tags: ['econ'], req: ['domes', 'reusable'] },
    { id: 'scrubbers', name: 'Atmospheric Scrubbers', era: 8, uses: ['iron', 'chips'], tags: ['econ'], req: ['terraform'] },
    { id: 'oxygen', name: 'Oxygen Extraction', era: 8, uses: ['iron', 'silicon'], tags: ['econ'], req: ['waterloop', 'reusable'] },
    { id: 'exo', name: 'Powered Exoskeletons', era: 8, uses: ['iron', 'batteries'], tags: ['econ'], req: ['domes', 'batteries', 'mccs'] },
    { id: 'magshield', name: 'Magnetic Shielding', era: 9, uses: ['iron', 'cobalt'], tags: ['econ'], req: ['shielding'] },
    { id: 'flareshelter', name: 'Flare Shelters', era: 8, uses: ['stone', 'batteries'], tags: ['econ'], req: ['shielding'] },
    { id: 'seastead', name: 'Seasteading', era: 8, uses: ['iron', 'stone'], tags: ['econ'], req: ['domes', 'shipbuilding'] },
    { id: 'pressurehab', name: 'Pressure Habitats', era: 9, uses: ['iron', 'cobalt'], tags: ['econ'], req: ['seastead', 'reusable'] },
    { id: 'xenobio', name: 'Xenobiology', era: 8, uses: ['wheat', 'chips'], tags: ['econ'], req: ['domes', 'refrigeration'] },
    { id: 'adapted',     name: 'Adapted Colonists', era: 9, uses: ['wheat', 'chips'], tags: ['econ'], req: ['xenobio', 'cais'] },   // 2.0
    { id: 'matrioshka',  name: 'Matrioshka Brain',  era: 9, uses: ['silicon', 'chips'], tags: ['econ'], req: ['dyson', 'cais'], costMult: 4 },   // 2.0
    { id: 'orbitalwar',  name: 'Orbital Warships',  era: 9, uses: ['iron', 'chips'], tags: ['mil'],  req: ['docking', 'mccs', 'armor'] },   // 2.0
    { id: 'hbomb',       name: 'Thermonuclear Weapons', era: 7, uses: ['uranium', 'oil'], tags: ['mil'], req: ['nukes', 'computing'] },
    { id: 'bombers',     name: 'Strategic Bombers', era: 7, uses: ['oil', 'iron'],   tags: ['mil'],   req: ['nukes', 'flight'] },
    { id: 'ipbm',        name: 'Interplanetary Missiles', era: 8, uses: ['uranium', 'oil'], tags: ['mil'], req: ['nukes', 'reusable'] },
    { id: 'casimir',     name: 'The Casimir Effect', era: 9, uses: ['uranium', 'chips'], tags: ['trans', 'econ'], req: ['qca', 'reusable'], costMult: 4 },
    { id: 'dyson',       name: 'Dyson Swarm',       era: 9, uses: ['iron', 'uranium'], tags: ['econ'], req: ['terraform', 'reusable'] },
  ],
  // what each tech does besides unlocking buildings (multipliers stack). Shown in the unlock notification.
  techFx: {
    mechanics:    { note: 'Gears, levers and clockwork: the way out of the middle ages (Steam Power and Gunpowder build on it)' },
    printing:     { note: 'Books for everyone: research 10% faster' },
    optics:       { note: 'Ground lenses: build a telescope on your home world and see the nearest stars' },
    railways:     { note: 'Rail stations and steam trains' },
    refrigeration:{ note: 'Cold stores: every territory holds 50% more wheat' },
    meteorology:  { note: 'Forecasts: what the next season brings, where weather is heading, hurricane paths on the map, and warnings of floods and droughts' },
    seismology:   { note: 'Seismographs: 10 to 30 s warning before an earthquake' },
    geothermal:   { note: 'Geothermal plants: free power from ice caps and volcanoes' },
    growlight:    { note: 'Grow-light farms: wheat anywhere, in any season' },
    seismo:       { note: 'Seismographs you can build: they find hidden ore, and feel earthquakes a full minute ahead' },
    logistics:    { note: 'Supply lines: your armies in the field lose 10% fewer troops, and any army cut off from home, yours or an enemy\'s, slowly weakens. Nothing to build: only keep the way behind them open' },
    lightsail:    { note: 'A laser array sends tiny sails to the nearest stars, a minute for every 1,000 light years: each one they pass is known, whatever your telescope can see' },
    interferometer: { note: 'An Array station on another world looks at a star within 5,000 light years: you see the maps of its worlds, and mark where to land' },
    deepobs:      { note: 'Mirrors sent far out from your launch pads: you hear who else is out there, long before they come' },
    spacescope:   { note: 'A telescope above the air: launch it from a launch pad. It shows everything that moves in the solar system, and rocks on course for you five minutes ahead' },
    pulsar:       { note: 'Four pulsars tell every rocket exactly where it is: flights between your worlds are a quarter faster, and a line shows the way into orbit' },
    docking:      { note: 'Make a space station a docking station: rockets leaving that world use a quarter of the fuel' },
    comet:        { note: 'Tugs from a docking station catch what flies past: comets for water, asteroids for metal' },
    subglacial: { note: 'Towns under the ice: ice worlds, frozen seas and methane worlds open to you, and the dark half of worlds that never turn' },
    heatshell: { note: 'White shells against the heat: lava worlds and scorched worlds open to you, and the bright half of worlds that never turn' },
    scrubbers: { note: 'Worlds with poisonous air open to you; terraforming goes half again as fast there' },
    oxygen: { note: 'Carbon worlds, and worlds whose air is all carbon dioxide, open to you' },
    exo: { note: 'Heavy worlds open to you; soldiers trained there are 15% stronger for the rest of their lives' },
    magshield: { note: 'Volcanic moons, worlds in radiation belts and worlds near dead stars open to you' },
    flareshelter: { note: 'On worlds of small red stars a flare stops work for 20 seconds instead of a minute, and fills your batteries' },
    seastead: { note: 'Towns that float: ocean worlds open to you' },
    pressurehab: { note: 'Steel domes on the sea floor: the deep warm oceans under hydrogen skies open to you' },
    xenobio: { note: 'Living worlds open whole, not only for one town, and their plants give a quarter more food than wheat' },
    adapted:      { note: 'People born for the worlds they live on: harsh worlds cost nothing extra any more, and towns under other suns grow half again as fast' },
    matrioshka:   { note: 'Four shells of thinking metal round your Sun, each with a gift for the whole realm. The Sun goes dark, and the last three minutes can be only a thought' },
    orbitalwar:   { note: 'Cruisers and landers from a docking station: hold the orbit of a world, strike from above, and put soldiers down anywhere on it' },
    navalwar:     { note: 'Warships from any port: tap one, then tap where it should go. They guard your sea routes, close an enemy\'s port and cover a landing' },
    carriers:     { note: 'Fighters hold the sky 20 tiles round every airport by themselves; carriers take that sky to sea and can strike a target' },
    submarines:   { note: 'Submarines from any port: unseen until they fire. Strong against cargo and carriers, weak once a warship hears them' },
    quakeproof:   { note: 'Earthquakes do 70% less damage on your home world' },
    weathersat:   { note: 'Weather satellites: exact forecasts, how long each storm will last' },
    shielding:    { note: 'Solar storms no longer stop your computers, the C.A.I.S. or your self-driving and electric haulers' },
    radio:        { note: 'Your proposals reach other nations at once (no courier), and their answers come back in a few seconds' },
    orbital:      { note: 'Better flight paths: rockets you fly yourself reach twice as far' },
    wheel:        { note: 'Handcarts: upgrade your cars at any settlement' },
    masonry: { capMult: 0.25, note: 'Stone roads · walls between fortresses', veh: { car: { speed: 1.06 } }, vnote: 'Paved roads: carts and trucks 6% faster' },
    sailing:      { note: 'Ports, and boats to buy for them' },
    metallurgy: { unit: { hp: 1.8 }, note: 'Iron armour: units are 80% tougher', veh: { car: { cargo: 1.1 }, boat: { cargo: 1.1 } }, vnote: 'Iron axles and fittings: carts and boats carry 10% more' },
    horses:       { unit: { speed: 1.6 }, note: 'Cavalry: troops move faster · pack horses for your cars' },
    carriages:    { note: 'Carriages for your cars' },
    caravans:     { note: 'Caravans for your cars: big wagon trains that carry far more each trip' },
    shipbuilding: { note: 'Galleons for your fleet' },
    gunpowder:    { unit: { atk: 1.5 }, note: 'Muskets: units hit 50% harder and shoot from 1 tile off · cannon and gun nests reach 15% further' },
    firearms:     { unit: { atk: 1.6 }, note: 'Rifles: units hit 60% harder and shoot 2 tiles further · guns on buildings reach and hit harder' },
    steam: { note: 'Steamships for your fleet · trains on your rail', veh: { boat: { speed: 1.06 } }, vnote: 'Better hulls: boats 6% faster' },
    petroleum:    { note: 'Oil deposits appear on the map' },
    electricity: { capMult: 0.25, note: 'Bases and fortresses hold more', veh: { rail: { speed: 1.08 } }, vnote: 'Electric signalling: trains 8% faster' },
    electronics: { note: 'Silicon and cobalt deposits appear on the map · silicon refineries, chip factories, solar panels', unit: { atk: 1.15 }, veh: { car: { speed: 1.06 }, boat: { speed: 1.06 }, plane: { speed: 1.06 } }, vnote: 'Radios: troops hit 15% harder; dispatch makes every vehicle 6% faster' },
    batteries: { note: 'Craft batteries in the Build menu: they store spare power and cover shortfalls', veh: { car: { speed: 1.04 } }, vnote: 'Electric motors: road vehicles 4% faster' },
    computing: { note: 'Central computers and data centers · rockets that fly themselves', unit: { hp: 1.1, atk: 1.1 }, veh: { car: { cargo: 1.15 }, boat: { cargo: 1.15 }, plane: { cargo: 1.15 }, rail: { cargo: 1.15 } }, vnote: 'Battlefield computers; containerised loads: every vehicle carries 15% more' },
    mccs: { note: 'Upgrade a central computer to the M.C.C.S.: stronger bonuses, research +40%, rocket range x6', veh: { car: { speed: 1.08 }, boat: { speed: 1.08 }, plane: { speed: 1.08 }, rail: { speed: 1.08 } }, vnote: 'Route planning: every vehicle 8% faster' },
    qca:          { note: 'Upgrade an M.C.C.S. to the Q.C.A.: research +50% more. Raises closed-loop water recovery to at least 99.5%' },
    cais: { note: 'Upgrade a Q.C.A. to C.A.I.S.: an AI that can run parts of the domain for you · troops can fall back while firing (a fortress\'s card) · range +2', unit: { hp: 1.2, atk: 1.3 }, vnote: 'AI-guided drones: troops 20% tougher, 30% stronger' },
    automobile:   { unit: { speed: 1.8 }, fuel: true, note: 'Trucks for your cars, motorized infantry: much faster, but they burn oil' },
    flight:       { note: 'Planes to buy: they fly between your airports' },
    armor:        { unit: { hp: 2, atk: 1.5 }, capMult: 0.25, fuel: true, note: 'Tanks: far tougher and stronger, but they burn oil' },
    rocketry:     { note: 'Jets for your planes' },
    fission:      { note: 'Uranium deposits appear on the map' },
    nukes:        { note: 'Your missile silos can carry a nuclear warhead (Command → 🎯 Strike)' },
    spaceflight:  { note: 'Launch pads and ice drills: fly rockets by hand into orbit and turn them into space stations' },
    reusable:     { note: 'Landing pads, and reusable rockets that fly themselves between your pads and stations' },
    domes:        { note: 'Colony ships: a launch pad can send settlers to the Moon or Aries, to live in bubble habitats' },
    iceharvest:   { note: 'Ice melters: drinking water from the polar ice, on any world' },
    waterloop:    { note: 'Water recyclers and stations reclaim 95% of drinking water, rising to 99.99%. Colony recyclers also return 99.9% of nearby reactors’ cooling water' },
    terraform:    { note: 'Terraformers slowly turn another world\'s land green and breathable. Raises closed-loop water recovery to at least 99%' },
    hbomb:        { note: 'Hydrogen bombs: a third warhead for your silos, bombers and interplanetary missiles, ten times a nuclear one (Command → 🎯 Strike)' },
    bombers:      { note: 'Nuclear bombers fly from your airports (Command → Bomber): ruinously expensive, and easy prey for air defenses' },
    ipbm:         { note: 'Missile silos can strike other worlds: aim from the world you want to hit' },
    dyson:        { note: 'A launch pad at home builds the Dyson swarm round the sun, a rocketload at a time; once it is up, Dyson receivers on any world pour out power. Raises closed-loop water recovery to at least 99.99%' },
    casimir:      { note: 'The Alcubierre drive: build it from a launch pad, a rocketload at a time. In orbit, it carries any rocket that docks with it to another world almost at once. Raises closed-loop water recovery to at least 99.9%' },
  },
  // military units: the newest kind you know is what your bases train (and your older units are re-equipped).
  units: [
    { tech: null,         name: 'Warband',     people: 3, oil: 0, helm: 'helmLeather' },
    { tech: 'metallurgy', name: 'Swordsmen',   people: 4, oil: 0, helm: 'helmBronze' },
    { tech: 'horses',     name: 'Cavalry',     people: 5, oil: 0, helm: 'helmIron' },
    { tech: 'gunpowder',  name: 'Musketeers',  people: 5, oil: 0, helm: 'helmIron' },
    { tech: 'firearms',   name: 'Riflemen',    people: 6, oil: 0, helm: 'helmSteel' },
    { tech: 'automobile', name: 'Motorized infantry', people: 6, oil: 0.3, helm: 'helmModern' },
    { tech: 'flight',     name: 'Airborne infantry', people: 6, oil: 0.4, helm: 'helmAirborne' },
    { tech: 'armor',      name: 'Tanks',       people: 8, oil: 0.8, helm: 'helmModern' },
    { tech: 'electronics',name: 'Mechanized infantry', people: 7, oil: 0.6, helm: 'helmMech' },
    { tech: 'computing',  name: 'Networked brigades', people: 7, oil: 0.6, helm: 'helmMech' },
    { tech: 'cais',       name: 'Drone squadrons', people: 4, oil: 0.3, helm: 'helmDrone' },
  ],
  military: {
    feed: 0.004,                       // wheat each unit eats a second (its upkeep), wherever it is
    baseCap: 30, fortCap: 60,          // units a base / fortress holds, x (1 + capMult of your techs + 0.05 per tech known)
    train: 0.25,                       // units a base trains per second (x the same tech factor)
    keep: 0.45,                        // bases only recruit while the domain is above this share of its capacity
    speed: 6,                          // tiles per second on foot over land (x unit speed techs)
    transfer: 3,                       // seconds between a base's shipments to its fortresses
    tileWork: 0.6,                     // units lost per tile taken from a nation with no troops left (x their people density)
    kill: 0.08,                        // units one engaged unit kills per second, at equal strength
  },
  // links: what one vehicle carries per trip and how fast it goes (tiles/s), before tech
  // Cargo is in proportion to the real thing as far as the game allows: a porter carries about 30 kg, a pack horse 120,
  // a wagon most of a tonne, a caravan 2.5 t, a truck 10 t, a self-driving rig 25 t; a sailboat 20 t, a container ship
  // 150,000 t; a DC-3 3 t, a 747 freighter 120 t; a steam freight train 1,000 t, an electric one 8,000 t.
  // Your fleet: every car, boat and plane is bought, and the more you have the more goods move. A kind's tiers open with
  // tech; your fleet is upgraded only when you choose to (at a settlement, port or airport), one vehicle at a time
  // as each one calls in at one, paying each one's `cost`. `fuel`: oil a second while it's moving (steamships burn wood
  // before Petroleum). Out of fuel, a vehicle drops to the tier below until it calls in somewhere that has fuel again.
  fleet: {
    car: { name: 'cars', hub: 'settlement', offRoad: 0.2, start: 3, store: 80, tiers: [
      { id: 'porter',   name: 'Porters',     tech: null,         cargo: 10, speed: 4,  cost: { wood: 8 }, stick: 1, feed: 0.007, walk: 0.02 },
      { id: 'handcart', name: 'Handcarts',   tech: 'wheel',      cargo: 16, speed: 5,  cost: { wood: 12 }, stick: 1.3, feed: 0.007, walk: 0.017 },
      { id: 'horse',    name: 'Pack horses', tech: 'horses',     cargo: 22, speed: 7,  cost: { wood: 10, wheat: 20 }, stick: 1.6, feed: 0.018, walk: 0.045 },
      { id: 'carriage', name: 'Carriages',   tech: 'carriages',  cargo: 60, speed: 8,  cost: { wood: 25, iron: 5 }, stick: 2.2, feed: 0.018, walk: 0.04 },
      { id: 'caravan',  name: 'Caravans',    tech: 'caravans',   cargo: 140, speed: 8.5, cost: { wood: 30, iron: 8, wheat: 20 }, stick: 3, feed: 0.027, walk: 0.065 },
      { id: 'truck',    name: 'Trucks',      tech: 'automobile', cargo: 250, speed: 15, cost: { iron: 25, oil: 5 }, stick: 5, feed: 0.008, walk: 0.012, fuel: 0.03 },
      // `feed`: wheat a second standing still; `walk`: wheat a second while moving (people and animals working hard eat far more; a driver barely more). AI's numbers, owner's rule (2026-11-29)
      // later tiers come by themselves (auto): a truck is refitted next time it calls in, once you know how, for a little gold (owner: "a small amount of gold"; AI's numbers)
      { id: 'etruck',   name: 'Electric trucks', tech: 'batteries', cargo: 400, speed: 17, cost: { gold: 10 }, stick: 9, feed: 0.008, walk: 0.012, mw: 0.15, auto: true },
      { id: 'autohauler', name: 'Self-driving haulers', tech: 'cais', cargo: 800, speed: 22, cost: { gold: 25 }, stick: 30, mw: 0.2, auto: true } ] },
    boat: { name: 'boats', hub: 'port', tiers: [
      { id: 'sailboat',  name: 'Sailboats',  tech: 'sailing',      cargo: 30, speed: 6,  cost: { wood: 30 } },
      { id: 'galleon',   name: 'Galleons',   tech: 'shipbuilding', cargo: 60, speed: 7.5, cost: { wood: 40, iron: 10 } },
      { id: 'steamship', name: 'Steamships', tech: 'steam',        cargo: 185, speed: 12, cost: { iron: 35 }, fuel: 0.1, woodFuel: 0.12 },
      { id: 'freighter', name: 'Diesel freighters', tech: 'petroleum', cargo: 650, speed: 14, cost: { gold: 15 }, fuel: 0.12, auto: true },
      { id: 'container', name: 'Container ships', tech: 'computing', cargo: 1500, speed: 16, cost: { gold: 30 }, fuel: 0.14, auto: true } ] },
    plane: { name: 'planes', hub: 'airport', tiers: [
      { id: 'plane', name: 'Propeller planes', tech: 'flight',   cargo: 40, speed: 30, cost: { iron: 30, oil: 10 }, fuel: 0.3 },
      { id: 'jet',   name: 'Jets',             tech: 'rocketry', cargo: 220, speed: 55, cost: { iron: 50, oil: 20 }, fuel: 0.5 },
      { id: 'cargojet', name: 'Wide-body freighters', tech: 'computing', cargo: 550, speed: 60, cost: { gold: 30 }, fuel: 0.6, auto: true } ] },
    // a train comes free with each rail line. You upgrade them at any station (steam, then diesel, then electric bullet
    // trains): each is refitted, and paid for, when it next pulls in. Short of oil or power, a train runs on the tier below.
    rail: { name: 'trains', hub: 'station', tiers: [
      { id: 'steamtrain', name: 'Steam trains',    tech: 'railways',       cargo: 220, people: 60,  speed: 20, cost: {}, wood: 0.12 },
      { id: 'diesel',     name: 'Diesel trains',   tech: 'automobile',  cargo: 1100, people: 90,  speed: 26, cost: { iron: 30, oil: 10 }, oil: 0.06 },
      { id: 'electric',   name: 'Electric bullet trains', tech: 'electricity', cargo: 1750, people: 140, speed: 42, cost: { iron: 50, stone: 30 }, mw: 4 } ] },
  },
  transport: { road: { cargo: 8, people: 6, speed: 5 }, sea: { cargo: 25, people: 10, speed: 6 },
               rail: { cargo: 60, people: 20, speed: 14 }, air: { cargo: 30, people: 15, speed: 30 } },
  // food: every person eats `perPerson` wheat a second. A farm's field tile grows `perTile` a second (x farm level).
  wheat: { perPerson: 0.01, perTile: 0.065, radius: 3, start: 120, starveShrink: 0.01 },
  // gold is stored and spent (the market, rushing buildings, hiring troops, diplomacy). The gold in your treasury also
  // speeds research and training and makes your troops a little stronger: as if `perRate` gold were mined each second.
  gold: { count: 1 / 3000, train: 0.35, trainMax: 0.8, power: 0.07, powerMax: 0.2, perRate: 400 },
  oil: { count: 1 / 2600 },            // oil fields per land tile (deserts, grassland), hidden until Petroleum
  uranium: { count: 1 / 6000 },
  rare: { home: 1 / 110000, away: 1 / 2600 },   // silicon and cobalt deposits per land tile: scarce at home, common elsewhere        // uranium per land tile (mountains, deserts), hidden until Nuclear Fission
  // Roads join the settlements of each domain by themselves, for free. Everything moves faster on them.
  // Other buildings join when you connect them (stone per tile). Walls join two fortresses you pick.
  // links inside one domain: worth having only between hubs at least this far apart (tiles)
  intraLink: { rail: 20, air: 60, sea: 40 },
  roads: { max: 40, links: 2, connectPerTile: 0.4, connectMin: 4, connectReach: 30, connectFar: 90, offRoad: 0.2, troopRoad: 4, repair: 30 },
  // off the roads and walls, rough ground slows everything that walks or drives (x speed)
  terrainSpeed: { mountain: 0.35, polar: 0.55 },
  walls: { range: 36, stonePerTile: 1.5, ironPerTile: 0, speed: 0.8, speedTech: { firearms: 0.9, automobile: 1 },
           defense: 3, near: 2, fortDefense: 1.6, fortReach: 9 },
  // Fuel (oil): trucks, planes, ships, motorized units and oil plants burn it every second they run.
  // Before Petroleum, steamships burn wood. A domain with no oil falls back: carriages, sail, grounded planes.
  fuel: { truck: 0.03, plane: 0.3, ship: 0.1, shipWood: 0.12, motor: 0.004, tank: 0.01, oilplant: 0.3, reactor: 0.03 },
  // how far beyond your own land troops can strike (tiles), by tech
  reach: { base: 14, horses: 14, automobile: 30, flight: 25, armor: 10 },
  // a nuclear warhead on one of your missiles: Command → Strike → Nuclear missile
  nuke: { radius: 11, damage: 40, cost: { uranium: 25, iron: 60, oil: 10 } },
  // (1.68, owner: "a nuclear bomb × 10" in damage, "c": ten times the area and ten times the killing) a hydrogen bomb:
  // radius 35 (about ten times the area), damage 400, the whole blast burnt out; its price is the AI's (2.5x a nuke)
  hbomb: { radius: 35, damage: 400, kill: 10, cost: { uranium: 60, iron: 150, oil: 25, chips: 10 } },
  // AI personalities: each nation draws one (with a little random variation) so every game plays differently.
  personalities: [
    { id: 'warlord',  name: 'Warlord',      aggression: 0.12, military: 0.35, raidEvery: 16, raidShare: 0.5, expand: 0.04, research: 0.8, defense: 1.0, prefer: 'mil' },
    { id: 'expander', name: 'Expansionist', aggression: 0.03, military: 0.15, raidEvery: 30, raidShare: 0.4, expand: 0.09, research: 0.9, defense: 0.9, prefer: 'trans' },
    { id: 'turtle',   name: 'Fortress-builder', aggression: 0.01, military: 0.3, raidEvery: 45, raidShare: 0.3, expand: 0.03, research: 1.0, defense: 1.8, prefer: 'mil' },
    { id: 'scholar',  name: 'Scholar',      aggression: 0.02, military: 0.12, raidEvery: 30, raidShare: 0.4, expand: 0.05, research: 1.8, defense: 1.1, prefer: 'econ' },
    { id: 'opportunist', name: 'Opportunist', aggression: 0.05, military: 0.22, raidEvery: 22, raidShare: 0.45, expand: 0.05, research: 1.0, defense: 1.0, prefer: 'mil', strikesWeak: true },
    { id: 'raider',   name: 'Raider',       aggression: 0.08, military: 0.28, raidEvery: 9, raidShare: 0.22, expand: 0.03, research: 0.85, defense: 0.8, prefer: 'mil' },
  ],
  power: { burnerWood: 0.25, rigMult: 3 },
  cobaltCamp: 0.25, cobaltRig: 2,                   // cobalt: a miner's camp digs it slowly, a mining rig 24x faster
  // AI nations (v1: static). Taking a tile of theirs costs extra people: defenseBase + defensePerDensity x (their people per tile)
  // (1.58, owner 2026-12-11) the dumb nations ("dumb NPCs"): they only build up their land and fight; they never talk,
  // trade or plan. Grey, many, big, closer to you than the real nations. Owner: 12 of them, about a tenth of the land in
  // all (answer 1b), growing up to the nations' 5,000 tiles (2: "good"), research at 60% speed (4), wars now and then
  // that fizzle out by themselves (3b). The other numbers are AI's.
  dumb: { count: 12, tiles: 3500, minTiles: 1200, nearYou: [100, 420], apart: 95, fromReal: 45, keepClear: 70, towns: [3, 8], tilesPerTown: 450,
          col: [128, 128, 132], edge: 0.42, research: 0.6, warChance: 0.004, npcWar: 0.02, warLen: [180, 360],
          realFar: 200 },   // the real nations start at least this far from you (relaxed if the map has no room)
  ai: { count: 10,   // nations on a new map (owner, 2026-12-06: "increase the overall number of npc players by a few"; was 7; saved games keep theirs)
         minDist: 75, radius: [8, 14], tilesPerSettlement: 300, fill: [0.6, 0.9], growth: 0.5,
        defenseBase: 0.5, defensePerDensity: 2.5, killShare: 0.6,
        // v2: nations play the game. Every `think` seconds each one may build a weapon, found a settlement and claim land.
        think: 2, expandAt: 0.75, expandShare: 0.05, maxTiles: 5000, settleGain: 40,
        tilesPerMortar: 500, maxMortars: 4, tilesPerSilo: 1200, maxSilos: 3, tilesPerAirDef: 900, maxAirDefs: 2, tilesPerTurret: 500, maxTurrets: 3,
        // Their mortars fire at your buildings and expeditions in range; their silos only once they're at war with you.
        reloadMult: { shell: 1, missile: 1 },      // they pay for every shot in iron, as you do, so they reload as fast as you
        // Soldiers: a nation whose border touches yours may turn on you (`aggression` = chance per think). At war it sends
        // waves into your land, openfront-style: `raidShare` of its people every `raidEvery` seconds while it is at least
        // `attackAt` full. A wave advances like one of your own pushes (at `raidSpeed` x the pace); each of your tiles costs it
        // the land price plus more the more crowded your country is. A nation boxed in for `boxedThinks` thinks declares war too.
        attackAt: 0.6, raidShare: 0.25, raidEvery: 20, raidSpeed: 0.5, aggression: 0.04, boxedThinks: 8 },
  // weapons: range in tiles, reload in seconds, blast radius in tiles, flight speed, how high the arc is.
  // A blast damages the buildings in it (`damage` hits each). It doesn't kill people on open land: people die when their settlement goes.
  // hp: hits a building can take. Settlements get tougher with each level, and a damaged one holds fewer people:
  // its capacity falls in step with its hit points, and each hit kills that share of the people living there.
  // Damage repairs itself, one hit every `repairSec`.
  hp: { settlement: [8, 12, 18, 25], other: 2, repairSec: 15 },
  // air defense: shoots down an incoming shell or missile whose target is within `range` of it, if loaded and paid for
  airDefense: { range: 14, reload: 3, cost: { iron: 8 } },
  // gun turret: kills soldiers of a push whose front is within `range`, `kills` a second, paying `iron` per soldier
  turret: { range: 9, kills: 6, iron: 0.15 },
  mortarReserve: 20,           // your mortars fire by themselves, but not below this much iron
  weapons: {
    shell:   { name: 'Mortar shell', range: 22, reload: 2.5, radius: 1.5, damage: 1, speed: 24, arc: 0.75, cost: { iron: 5 } },
    missile: { name: 'Missile', range: 110, reload: 10, radius: 3, damage: 5, speed: 36, arc: 0.3, cost: { oil: 10, iron: 60 } },
  },

  // rail: a new station links itself to the nearest station by the cheapest land route
  trackCostPerTile: { wood: 0.15, stone: 0.15 },
  trackWeight: { grass: 1, desert: 1.5, mountain: 3, polar: 3 },   // track through mountains costs 3x
  railMaxLength: 120,
  // Bridges: tile k of water a bridge crosses costs `stone` + `grow` x (k - 1) stone, so a bridge of L tiles costs
  // stone x L + grow x L(L-1)/2: 10 tiles = 125, 20 = 350, 30 = 675, 50 = 1625. At most `maxLen` tiles of water.
  bridge: { stone: 8, grow: 1, maxLen: 50 },          // max weighted track length for one link
  seaMaxLength: 500,           // max sea route length (tiles)
  trainSpeed: 12, shipSpeed: 9,

  expeditionSpeed: 18,         // tiles per second (autopilot only: the playtest bot's expeditions)
  // Expeditions are vehicles you drive: a truck over land, a boat over water. One physics model for both:
  // thrust along the heading, drag from whatever is underneath. Top speed = accel / drag (tiles per second).
  drive: {
    truck: { accel: 26, turn: 2.8, drag: { grass: 2.4, desert: 3.4, mountain: 6.5 } },   // about 11 / 7.5 / 4 tiles a second
    boat: { accel: 9, turn: 1.6, drag: 0.9 },                                            // about 10, and it drifts
    supplies: 90,              // seconds of supplies on board
    starve: 1,                 // people lost per second once they run out
    landReach: 2,              // a boat can put settlers ashore on free land this close
  },
  outpostRadius: 5,            // land claimed on arrival

  // the moon: a smaller world orbiting the disk (visual only, for now)
  // orbit 30 = half the real Earth–Moon distance (the real Moon is ~60 Earth radii away)
  moon: {
    radius: 130, orbit: 30, period: 240,   // radius in tiles; orbit = x disk radius; period in seconds
    plainsShare: 0.42,                     // share of the moon covered by dark basalt plains (the rest is highlands)
    craters: 340,                          // how many craters to scatter (most land on the highlands)
  },
  // the sun: the disk circles it once a "year". The game stays centred on the disk, so normally
  // the sun appears to circle you; lock onto the sun to see your world going around it instead.
  sun: {
    radius: 12,                            // x disk radius (the real Sun is ~109x Earth; scaled down to fit)
    distance: 24,                          // x the Earth-Moon distance (real: ~390x)
    year: 720,                             // seconds per orbit
  },
  // Vulcan: a lava world orbiting the sun, inside your world's orbit
  vulcan: {
    size: 0.7,                             // x your world's radius
    orbit: 0.45,                           // x your world's distance from the sun
    year: 217,                             // seconds per orbit (closer to the sun = faster)
    spin: 90,                              // seconds per turn on its own axis
    lavaShare: 0.2,                        // share of the surface that is open lava sea
  },
  // the outer planets (size = x your world's radius, orbit = x your world's distance from the sun,
  // spin = seconds per turn). Years follow Kepler's law: farther out = slower.
  planets: {
    aries:    { size: 0.53, orbit: 1.5, spin: 120 },   // the red planet
    zeus:     { size: 5.0,  orbit: 3.2, spin: 40 },    // banded gas giant with 3 moons
    poseidon: { size: 3.8,  orbit: 5.0, spin: 50 },    // blue ringed gas giant with 2 moons
    seedWorld: { orbit: 7.5 },                          // the far planet, generated from the map seed
  },

  tickHz: 20,
  zoomMin: 1e-13, zoomMax: 40, startZoom: 14,   // (zoomMin: far enough out to see the whole galaxy)
  detailZoom: 10,              // >= this: full sprites
  cityZoom: 5,                 // <  this: map view (city icons + deposit markers)
};

// ---------- storage buildings (v104, owner 2026-12-09: "storage buildings for each resource which expands the storage
// capacity for that resource, just like we do now for wheat"; chips and batteries their own, the tank farm split up
// completely; "each one should have 2 upgrades", by "a significant margin", and the basic one "increased by a decent
// amount"). Each holds more of its goods in its territory; tap one to enlarge it as you research (the farm's way:
// `from`). (AI's numbers: each level holds 2, 5 and 12 times the territory's starting storage of that good; the costs
// and technologies.) The granary (wheat) joins them in the Storage kind of the Build menu.
const STORE_LVL = [2, 5, 12];
const STORE_BLD = [
  // id, name, goods, technology for each level, cost of each level
  ['lumberyard', 'Lumber yard', ['wood'], [null, 'mechanics', 'railways'], [{ wood: 30, stone: 10 }, { wood: 60, stone: 40 }, { wood: 60, stone: 60, iron: 30 }]],
  ['stoneyard', 'Stone yard', ['stone'], [null, 'mechanics', 'railways'], [{ wood: 20, stone: 20 }, { wood: 40, stone: 60 }, { stone: 80, iron: 30 }]],
  ['warehouse', 'Warehouse', ['iron', 'cobalt', 'silicon'], ['metallurgy', 'railways', 'electricity'], [{ wood: 30, stone: 40 }, { stone: 80, iron: 30 }, { stone: 120, iron: 80 }]],
  ['chipstore', 'Chip store', ['chips'], ['electronics', 'computing', 'qca'], [{ stone: 30, iron: 30, silicon: 5 }, { stone: 50, iron: 50, chips: 5 }, { stone: 80, iron: 80, chips: 15 }]],
  ['batterystore', 'Battery store', ['batteries'], ['batteries', 'computing', 'qca'], [{ stone: 30, iron: 30, cobalt: 5 }, { stone: 50, iron: 60, cobalt: 10 }, { stone: 80, iron: 90, chips: 10 }]],
  ['oiltanks', 'Oil tanks', ['oil'], ['petroleum', 'automobile', 'electronics'], [{ stone: 20, iron: 30 }, { stone: 30, iron: 60 }, { stone: 40, iron: 100 }]],
  ['fueltanks', 'Rocket fuel tanks', ['rfuel'], ['spaceflight', 'orbital', 'reusable'], [{ stone: 30, iron: 50 }, { stone: 40, iron: 90, chips: 4 }, { stone: 60, iron: 140, chips: 10 }]],
  ['watertower', 'Water tower', ['water'], ['spaceflight', 'iceharvest', 'waterloop'], [{ stone: 30, iron: 30 }, { stone: 40, iron: 60 }, { stone: 60, iron: 100, chips: 4 }]],
  ['vault', 'Vault', ['gold'], [null, 'printing', 'electricity'], [{ stone: 50, gold: 20 }, { stone: 80, iron: 30, gold: 40 }, { stone: 120, iron: 60, gold: 60 }]],
  ['uraniumstore', 'Uranium store', ['uranium'], ['fission', 'spaceflight', 'shielding'], [{ stone: 60, iron: 40 }, { stone: 100, iron: 80 }, { stone: 150, iron: 120, chips: 10 }]],
];
const STORE_WORD = { wood: 'wood', stone: 'stone', iron: 'iron', cobalt: 'cobalt', silicon: 'silicon', chips: 'chips', batteries: 'batteries', oil: 'oil', rfuel: 'rocket fuel', water: 'water', gold: 'gold', uranium: 'uranium' };
for (const [id, name, goods, techs, costs] of STORE_BLD) for (let L = 0; L < 3; L++) {
  const k = L ? id + (L + 1) : id, store = {};
  for (const r of goods) store[r] = CFG.storage[r].base * STORE_LVL[L];
  const holds = goods.map(r => `${store[r]} ${STORE_WORD[r]}`).join(', ');
  CFG.buildings[k] = { cat: 'Storage', name: L === 0 ? name : (L === 1 ? 'Large ' : 'Great ') + name.charAt(0).toLowerCase() + name.slice(1), tech: techs[L], cost: costs[L], store, ...(L ? { from: L === 1 ? id : id + '2' } : {}),
    desc: L === 0 ? `Holds ${holds} more in its territory. Any number. Tap it to enlarge it as you research.` : `Tap a ${L === 1 ? name.toLowerCase() : 'large ' + name.toLowerCase()} to enlarge it: holds ${holds} more in its territory.` };
}
CFG.buildings.granary.cat = 'Storage';
// 1.55 (owner, 2026-12-10): the Build menu's one-line descriptions, "very concise and informative as well as humorous where
// possible"; the full text (desc) opens with the card's ⓘ. Upgrades (anything with from) are not in the Build list.
const BLD_SHORT = {
  settlement: 'Home for everyone the land around it can feed. Spread them out: land only counts once.',
  farm: 'Grow food on the nearby plains.',
  farm4: 'A square of wheat 11 tiles wide, steered by GPS. Eats a forest of wood to build.',
  cabin: 'Chops the forest nearby. Two side by side squabble over the same trees.',
  camp: 'Digs stone, iron and gold nearby (uranium and cobalt later). Cobalt? Slowly. Very slowly.',
  refinery: 'Refines quartz into silicon for chips and solar panels. Every computer starts as a rock. 4 MW.',
  derrick: 'Pumps the oil nearby. Needs Petroleum, and a strong stomach.',
  bridge: 'Pick your shore, then the other one. Every tile of water costs more stone than the last.',
  port: 'Ships carry goods, people and troops to your nearest port. Coast only, obviously.',
  station: 'Rails to your nearest station on the same land. Fast, and carries a lot.',
  airport: 'Planes fly straight to all your other airports. Over land, over sea, over traffic.',
  burner: '8 MW from burning wood. Smells like a campfire, works like one too.',
  oilplant: '14 MW from burning oil. No oil, no power.',
  reactor: "45 MW from a pinch of uranium. Please don't lick the glowing bits.",
  geoplant: 'Free heat from below. Ice or volcanoes only. The planet pays the bill.',
  growfarm: 'Wheat under purple lamps, any time, any place. 4 MW.',
  laserarray: 'Pushes mirrors to the stars with light. 3 MW.',
  arraystation: 'Half of a telescope as wide as the solar system. Not at home. 15 MW.',
  seismo: 'Listens to the ground. The ground has a lot to say, mostly about ore. 3 MW.',
  solar: '1.5 MW from sunshine, free, forever. Takes up its tile.',
  pad: 'Fuels rockets from its own tank and sends them up. Rockets come from the rocket factory.',
  university: "Research 15% faster. Only one: it's very exclusive.",
  granary: '+150 food stored, for winters, droughts and other surprises.',
  telescope: 'See past the solar system. Upgrade it to see the whole galaxy. Only one.',
  rocketfab: 'Builds the rockets your launch pads need. 8 MW.',
  drill: 'Polar ice into rocket fuel. Polar ice only. 6 MW.',
  melter: 'Polar ice into drinking water, for worlds with nothing to drink. 5 MW.',
  recycler: "Recycles water for 200 people. Automatically pipes coolant to reactors within 15 tiles on colonies. 2 MW.",
  receiver: 'Catches 250 MW beamed down from your Dyson swarm. Sunglasses recommended.',
  terraformer: 'Turns dust green within 16 tiles. Deserts hate it. 20 MW.',
  lpad: 'Where reusable rockets come home to land, on any world.',
  chipfab: 'Silicon and a pinch of gold become computer chips. 6 MW.',
  datacenter: 'Makes your central computer 1% smarter. Stack them: brains are cheap. 8 MW.',
  computer: 'One per domain: less power, more wheat, faster troops and research. 30 MW.',
  base: 'Turns people into soldiers. They wait here until a fortress has room.',
  fort: 'Holds your troops, and attacks set out from here. Makes raiders think twice.',
  mortar: 'Shells enemy buildings up to 22 tiles away, all by itself. 5 iron a shot.',
  turret: 'Stops troops pushing into your land within 9 tiles. Hungry for iron.',
  airdef: 'Shoots down shells and missiles within 14 tiles. 8 iron per catch. 2 MW.',
  silo: 'Missiles up to 110 tiles away: fire them with Strike. 10 oil and 60 iron each.',
  lumberyard: '+400 wood storage. Upgrade it twice to hold more.',
  stoneyard: '+400 stone storage. Upgrade it twice to hold more.',
  warehouse: '+100 iron, 120 cobalt, 160 silicon storage. Upgrade it twice to hold more.',
  chipstore: '+120 chips. Upgrade it twice to hold more.',
  batterystore: '+80 batteries. Upgrade it twice to hold more.',
  oiltanks: '+120 oil. Upgrade it twice to hold more.',
  fueltanks: '+800 rocket fuel. No smoking nearby.',
  watertower: '+600 water. A classic.',
  vault: '+600 gold. Keep it locked.',
  uraniumstore: '+80 uranium. Lead-lined, naturally.',
};
for (const k in BLD_SHORT) if (CFG.buildings[k]) CFG.buildings[k].short = BLD_SHORT[k];
// selling what you have too much of (v104, owner: "an option for each resource to 'sell excess' where the resource
// buildings will continue to produce"; porters carry it to a nation as with other trades and the gold comes back with
// them; the price "always follows the rules of supply and demand"). (AI's numbers) seconds between a territory's
// sales; the smallest lot worth sending; the most in one lot; what waits for a buyer, at most, beside a full store
// (times the store); on another world, a rocket flies only when the load is worth this many times the flight's fuel
const SELL = { warm: 0.5, every: 5, min: 10, lot: 200, pile: 1, rocket: 2 };
