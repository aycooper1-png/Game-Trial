'use strict';
// Game Trial · js/39-labs.js · The test lab: each feature of the game on its own (lab.html lists them; ?lab=<id> opens one).
// Part 39 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v96 (owner, 2026-12-07; the answers are in docs/decisions.md, "The test lab"). A lab is a small ready-made world
// where one feature can be used at once and nothing else: its buildings, commands and screens are open, every other
// control is crossed out (✕). Labs never save. A lab bar: Restart, speed ×1 / ×4, ⚡ the lab's own triggers, 🐞 Report a
// bug (a ready-filled report on the game's GitHub page, and copied to paste in a chat), ☰ back to the list. The labs use
// the game's own code, so they change with it. (This part is also loaded by lab.html on its own, for the list: nothing
// here may use another part while the page loads.)

// ---------- the labs ----------
// build: building types allowed · cmd: commands allowed · ui: 'research' 'trade' 'diplo' 'troops' (recruit, defence)
// 'drive' 'fire' · techs: researched at the start (with everything they need) · res: each of your territories' stock ·
// meet: nations you know at the start ('all', 'near' (the nearest), or none) · fog: keep the haze · nations: nations may
// find you, offer and declare war · dis / ev / raid / al: random disasters, events, raider camps, alien visits ·
// acts: the ⚡ menu's triggers · setup(C): the ready-made world
const LAB_LIST = [
  { id:'flight', icon:'🚀', name:'Test flight', blurb:'Start in orbit or on a launch pad. Fly with no risk to your campaign.',
    intro:'Fly with the engine, steering and throttle. The dotted line predicts your path. Use ⚡ to try another scenario.',
    techs:['spaceflight','reusable','orbital','domes'],res:{wood:5000,stone:5000,iron:5000,wheat:5000},
    build:['pad','lpad'],cmd:[],ui:['drive'],setup:C=>{ labGrow(C,34); labPlace(C,'pad',6,30); },
    acts:()=>[{label:'Scenarios and assists',fn:practiceMenu},{label:'Restart flight',fn:practiceStart},
      {label:'Return to title',fn:()=>{ location.href=location.pathname; }}] },
  { id: 'war', icon: '⚔', name: 'War', blurb: 'Troops, forts, gun nests, mortars, air defence, missile silos and bombers, against a neighbour already at war with you.',
    intro: 'Your neighbour is at war with you. Build defences and gun nests, raise troops, attack their land (tap it, then ⚔ Attack), fire missiles from a silo (Command → 🎯 Strike), and send a bomber from an airport (nuclear or, with Thermonuclear Weapons, a hydrogen bomb: ten times the blast). Small cut-off pockets of their land without settlements, military buildings or defending troops give up to you by themselves (and yours to them). ⚡ switches the difficulty: on Hard and Murder the nations play like the best players did.',
    techs: ['masonry', 'firearms', 'armor', 'rocketry', 'flight', 'electronics', 'computing', 'nukes', 'hbomb', 'bombers'], res: { wood: 5000, stone: 5000, iron: 5000, gold: 5000, oil: 2000, wheat: 3000, uranium: 400, chips: 200 },
    build: ['base', 'fort', 'mortar', 'turret', 'airdef', 'silo', 'airport'], cmd: ['attack'], ui: ['troops', 'fire'], meet: 'near', nations: true, setup: C => { labNearWar(C, 220); labPlace(C, 'base', 6, 14); labPlace(C, 'fort', 10, 20); labPlace(C, 'mortar', 8, 16); labTroops(80); },
    // (1.66) the nations that learned from players' games: switch the difficulty, then let the neighbour think for a while
    // and watch where its forts, gun nests and mortars go (a few tiles inside its border, facing you)
    acts: () => [{ label: '🧠 Hard nations (learned from players)', fn: () => setGameMode('hard') }, { label: '📰 Event log', fn: () => showEventLog() },
      { label: '💀 Murder mode', fn: () => setGameMode('murder') }, { label: '🙂 Normal nations', fn: () => setGameMode('normal') },
      { label: '⏩ Your neighbour thinks for 2 minutes', fn: () => { const n = game.nations.filter(m => m.alive && m.hostile)[0]; if (!n) return toast('No neighbour at war with you.'); n.iron = Math.max(n.iron || 0, 3000); for (let k = 0; k < 60; k++) aiThink(n); toast(`${n.full} has had two minutes to think.`); } }] },
  { id: 'walls', icon: '🧱', name: 'Walls and forts', blurb: 'Fortresses and the walls between them, with a hostile neighbour testing them.',
    intro: 'Two fortresses stand near your border with a hostile neighbour. Tap one, choose Build a wall, then tap the other. Upgrade the walls, and watch raiders and troops meet them.',
    techs: ['masonry', 'gunpowder', 'warrior'], res: { wood: 3000, stone: 6000, iron: 1500, gold: 1500, wheat: 2000 },
    build: ['fort', 'base'], cmd: ['attack'], ui: ['troops'], meet: 'near', nations: true, setup: C => { const n = labNearWar(C, 60); labForts(C, n); labPlace(C, 'base', 6, 14); labTroops(40); } },
  { id: 'porters', icon: '🛒', name: 'Porters and roads', blurb: 'Haulers carrying goods to building sites, roads, bridges, buying and upgrading haulers.',
    intro: 'Build farms, camps and woodcutters away from your towns and watch the porters carry the goods. Tap a town to buy or upgrade haulers, tap a road to widen it, and connect buildings to the road. Until Radio each porter finds its own work; use ⚡ → Discover Radio to switch them to jobs handed out by radio. (Since 1.61 your territories on the same land also carry each other building goods, and wheat or water to one running low: this lab has only one territory.)',
    techs: ['wheel', 'carriages', 'masonry', 'automobile'], res: { wood: 400, stone: 300, iron: 200, gold: 800, wheat: 400, oil: 300 },
    build: ['farm', 'cabin', 'camp', 'granary', 'bridge', 'settlement'], cmd: [], ui: ['drive'], setup: C => { labGrow(C, 34); labPlace(C, 'settlement', 18, 26); labPlace(C, 'camp', 14, 24); labPlace(C, 'cabin', 12, 22); labCars(C, 4); },
    acts: () => [{ label: '📻 Discover Radio', fn: () => { if (game.research.done.has('radio')) return toast('Radio is already discovered.'); for (const t of TECH.radio.req) game.research.done.add(t); completeTech('radio'); } }] },
  { id: 'links', icon: '🚢', name: 'Boats, trains and planes', blurb: 'Ports, stations and airports linking two of your territories across the water.',
    intro: 'You have a second territory across the water. Build a port in each to start a sea route, stations for a railway on land, and airports for planes. Order train upgrades at a station. A porter can bring parts to a stranded train, closing the line during work.',
    techs: ['sailing', 'shipbuilding', 'railways', 'automobile', 'electricity', 'flight', 'masonry', 'carriages'], res: { wood: 5000, stone: 5000, iron: 4000, gold: 4000, oil: 2000, wheat: 2000 },
    build: ['port', 'station', 'airport', 'bridge', 'farm', 'cabin', 'camp'], cmd: [], ui: ['drive'], setup: C => { labGrow(C, 30); labSecond(C); } },
  { id: 'space', icon: '🚀', name: 'Rockets and space', blurb: 'A rocket factory, launch pads, missions to the Moon, landing pads and stations.',
    intro: 'A rocket factory and a launch pad are ready. Tap the pad to plan missions (a colony on the Moon, a space station, supplies), and fly the rocket yourself if you like. Each pad has its own fuel store that haulers fill (rocket fuel from ice drills, or oil). On the Moon your people need water: ice melters and water recyclers. Landing pads let rockets come back. Rockets come down on any open launch pad or landing pad (with none open they wait in orbit), idle reusable rockets go back to the rocket factory for storage and are refitted there, and a rocket you fly to the Moon with settlers aboard founds a colony where you tap.',
    techs: ['spaceflight', 'reusable', 'orbital', 'domes', 'petroleum', 'electricity', 'iceharvest', 'waterloop'], res: { wood: 20000, stone: 20000, iron: 30000, gold: 30000, oil: 20000, wheat: 5000, chips: 3000, silicon: 3000, cobalt: 3000, uranium: 500, rfuel: 1500 },
    build: ['rocketfab', 'pad', 'lpad', 'drill', 'melter', 'recycler', 'oilplant', 'settlement'], cmd: [], ui: ['drive'], setup: C => { labGrow(C, 34); labPlace(C, 'oilplant', 6, 14); labPlace(C, 'rocketfab', 8, 18); labPlace(C, 'pad', 10, 22); },
    // (1.67) rockets coming down: on an open pad, or waiting in orbit for one
    acts: () => [{ label: '🛬 Two reusable rockets arrive at once', fn: () => { const C = activeCountry(), p = padsOf(C)[0]; if (!p) return toast('Build a launch pad first.');
      for (let k = 0; k < 2; k++) game.shuttles.push({ id: ++shuttleId, w: WORLD, c: C.id, pad: p.i, at: p.i, state: 'fly', fuel: 0, cargo: { wood: 50 }, people: 0, plan: [{ w: WORLD, i: p.i, leg: 'trip' }], runs: 0, t: 0, T: 0.5 + k, launchW: WORLD, launchAt: p.i, since: game.time });
      toast('Two rockets come in: the first lands on the pad, the second waits in orbit until a pad is free.'); } }] },
  { id: 'diplomacy', icon: '🤝', name: 'Diplomacy', blurb: 'Treaties, pacts, guarantees, embargoes, gifts, demands, denouncing and protectorates.',
    intro: 'You know every nation: some like you, some don\'t, one is at war with you. Tap a nation\'s land to open its panel and try every treaty, demand and offer. Their replies come by courier.',
    techs: ['printing', 'caravans'], res: { wood: 2000, stone: 2000, iron: 2000, gold: 5000, wheat: 3000 },
    build: [], cmd: [], ui: ['diplo'], meet: 'all', nations: true, setup: C => { labMoods([70, 45, 20, 0, -30]); const n = labNear(C); if (n) { setWar('P', n.id, true); n.warSince = game.time; } } },
  { id: 'council', icon: '👑', name: 'Kings, council and victories', blurb: 'Kings and their sons, what they remember, the World Council, the ways to win and the chronicle.',
    intro: 'Every real nation has a king: tap its land to meet him. ☰ opens the World Council, the ways to win and your chronicle. Use ⚡ to call a vote, make a king remember something, topple him, or see each victory.',
    techs: ['printing', 'caravans'], res: { wood: 3000, stone: 3000, iron: 2000, gold: 5000, wheat: 3000 },
    build: [], cmd: [], ui: ['diplo', 'council'], meet: 'all', nations: true, wins: true, setup: C => { labMoods([60, 30, 10, -20, -45]); const n = labNear(C); if (n) { setWar('P', n.id, true); n.warSince = game.time; } },
    acts: () => { const R = realNations(), n = labNear(activeCountry()) || R[0], k = R.find(q => q.king && q.king.sons.length) || n; return [
      { label: '🏛 A king calls a vote', fn: () => { if (councilOf()) { councilOf().vote = null; councilOf().next = 0; stepCouncil(); councilOpen('council'); } else toast('The council meets in a minute.'); } },
      { label: `💚 ${n.short}: you helped him`, fn: () => { kingMem(n.id, 'P', 'aid', 2); kingMem(n.id, 'P', 'gift', 2); openDiplomacy(n); } },
      { label: `💢 ${n.short}: you betrayed him`, fn: () => { kingMem(n.id, 'P', 'betray'); kingMem(n.id, 'P', 'town', 3); openDiplomacy(n); } },
      { label: `☠ The king of ${k.short} falls`, fn: () => { if (!k.king) return; const L = kingLands(k, byType('settlement').filter(b => aiOf[b.i] === k.id + 1)); k.lastBy = 'P'; kingFalls(k, L.length ? L : [{ key: 0, seat: k.king.seat, towns: [k.king.seat], power: 1 }]); openDiplomacy(k); } },
      { label: '🏆 Conquest', fn: winGrand }, { label: '🔬 Science', fn: () => { delete moreG().wins; winBy('science'); } }, { label: '🕊 Diplomacy', fn: () => { delete moreG().wins; winBy('diplomacy'); } },
      { label: '🥈 A rival wins', fn: () => rivalWins(n, 'science') }, { label: '📕 The chronicle', fn: chronOpen }]; } },
  { id: 'surrender', icon: '🏳', name: 'Surrender, tribute and vassals', blurb: 'Offering and demanding surrender, tribute, tributaries, vassal states and total surrender.',
    intro: 'You are at war with a strong nation and a weak one. Offer your surrender to the strong one, demand the weak one\'s, and try tribute, tributaries and vassal states. A vassal state makes peace with everyone you are at peace with and keeps fighting your enemies. Total surrender can end the lab: Restart brings it back.',
    techs: ['gunpowder', 'printing'], res: { wood: 3000, stone: 3000, iron: 2000, gold: 4000, wheat: 3000 },
    build: [], cmd: ['attack'], ui: ['diplo', 'troops'], meet: 'all', nations: true, setup: C => { const n = labNearWar(C, 900), m = game.nations.filter(x => x.alive && x.tiles && x !== n)[0]; if (m) { setWar('P', m.id, true); m.units = 5; m.warSince = game.time; } } },
  { id: 'trade', icon: '💰', name: 'Trade', blurb: 'The trade screen, gold and goods, counter-offers and standing orders.',
    intro: 'Tap your gold in the top bar for the trade screen. Buy, sell and swap goods with the nations you know, haggle with counter-offers, and set standing orders that fire when someone runs low.',
    techs: ['caravans', 'printing', 'sailing'], res: { wood: 3000, stone: 3000, iron: 3000, gold: 6000, wheat: 3000, oil: 500 },
    build: [], cmd: [], ui: ['trade', 'diplo'], meet: 'all', nations: true, setup: () => { labMoods([40, 30, 25, 15, 5]); } },
  { id: 'research', icon: '🎓', name: 'Research and the university', blurb: 'The tech tree, choosing research, the university and its upkeep, learning by doing.',
    intro: 'Open Build and tap the research box for the tech tree. Research picks itself on 🤖 Auto; switch to ✋ I choose at the top of the tree to pick (a line of three). Watch the university\'s bonus and upkeep, and see how building things teaches your scholars.',
    techs: ['irrigation'], res: { wood: 3000, stone: 3000, iron: 2000, gold: 3000, wheat: 4000 },
    build: ['university', 'farm', 'cabin', 'camp'], cmd: [], ui: ['research'], setup: C => { labGrow(C, 26); labPlace(C, 'university', 6, 14); setTimeout(askResearch, 1500); } },
  { id: 'telescope', icon: '🔭', name: 'The telescope', blurb: 'Seeing only your own world, then building a telescope to zoom out to the solar system and the stars.',
    intro: 'Try zooming out: without a telescope the view stays on your world. Build a telescope from Build (Space) and zoom out again: the solar system and the nearest stars open up.',
    techs: ['optics'], res: { wood: 1500, stone: 1500, iron: 500, gold: 1000, wheat: 2000 },
    build: ['telescope'], cmd: [], ui: [], setup: C => { labGrow(C, 26); } },
  { id: 'expand', icon: '🗺', name: 'Expanding and expeditions', blurb: 'Spending people on land, the people per tap setting, expeditions that found new territories.',
    intro: 'Command → Expand and tap beyond your border to spend people on land. Choose how many people go per tap on the people panel. Command → Expedition founds a new territory further away, by sea from a port.',
    techs: ['sailing', 'shipbuilding'], res: { wood: 2000, stone: 2000, iron: 1000, gold: 2000, wheat: 4000 },
    build: ['port', 'settlement'], cmd: ['expand', 'expedition'], ui: [], setup: C => { labGrow(C, 34); },
    acts: () => [{ label: '🎯 The first goals (as in a new world)', fn: () => { game.obj = { k: 0, c: 0 }; objApply(); } }, { label: '✅ Finish the goal in hand', fn: () => { if (objActive()) objCount(OBJ_STEPS[game.obj.k].k === 'expand2' ? 'expand' : OBJ_STEPS[game.obj.k].k, 99); } }] },
  { id: 'realm', icon: '👑', name: 'Your people: the realm\'s events', blurb: 'Golden ages, triumphs, harvest festivals, jubilees, statues, strikes, petitions and more (1.65).',
    intro: 'Each territory has a hidden mood: full granaries, water, gold and light work lift it; hunger, debt, overwork and war losses sink it. Use ⚡ to set off any event at once, or play on: a golden age comes after 15 minutes of care.',
    techs: ['irrigation'], res: { wood: 2000, stone: 2000, iron: 1000, gold: 2000, wheat: 4000 }, rm: true,
    build: ['farm', 'granary', 'cabin', 'camp', 'settlement'], cmd: ['expand'], ui: [], setup: C => { labGrow(C, 30); labPlace(C, 'farm', 6, 14); labPlace(C, 'settlement', 16, 24); },
    acts: () => [
      { label: '🌟 A golden age', fn: () => { const C = activeCountry(); realmGolden(C, realmOf(C)); } },
      { label: '🗽 A great golden age (statue)', fn: () => { const C = activeCountry(); realmGreatGolden(C, realmOf(C)); } },
      { label: '🎉 A harvest festival', fn: () => { const C = activeCountry(); realmFestival(C, realmOf(C)); } },
      { label: '🏛 A triumph (a dangerous war won)', fn: () => labTriumph(false) },
      { label: '🏛 A great triumph (statue)', fn: () => labTriumph(true) },
      { label: '👑 A jubilee offer', fn: () => { realmG().jub = 0; } },
      { label: '📜 A petition', fn: () => { const G = realmG(); G.pet = null; G.petAt = 0; const C = activeCountry(); C.res.wheat = Math.min(C.res.wheat, 30); } },
      { label: '💡 A great inventor', fn: () => { const G = realmG(); G.invAt = -1e9; G.uniT = 1e9; const RS = game.research; if (!RS.cur) RS.cur = Object.keys(TECH).find(t => !RS.done.has(t)); rNote('💡 A great inventor', `A brilliant young mind at your university has pushed <b>${TECH[RS.cur].name}</b> far ahead.`); RS.pts = Math.min(techCost(RS.done, RS.cur) * 0.99, (RS.pts || 0) + techCost(RS.done, RS.cur) * 0.4); } },
      { label: '✊ A strike', fn: () => evRun('strike', activeCountry(), {}) },
      { label: '🧳 War refugees', fn: () => { const C = activeCountry(), R = realmOf(C); R.shots = 5; R.shotT = game.time; R.refT = -1e9; } },
      { label: '🥾 Deserters (hungry troops)', fn: () => { const C = activeCountry(); C.res.wheat = 0; const R = realmOf(C); R.hungT = 120; R.desT = -1e9; if (!garrisons().some(g => countryAt(g.i) === C)) labPlace(C, 'fort', 4, 10); const g = garrisons().find(q => countryAt(q.i) === C); if (g) g.units = Math.max(g.units || 0, 40); } },
      { label: '🕯 War weariness', fn: () => { const C = activeCountry(), R = realmOf(C); rNote('🕯 The people are tired of war', `This war has gone on long enough for the people of ${C.short}. They work a little slower until it ends, or until a victory lifts their spirits.`); R.weary = 1; } },
      ...STATUE_TYPES.map(k => ({ label: `🗽 ${CFG.buildings[k].name}`, fn: () => realmStatue(k, activeCountry(), 'a test in the lab', CFG.buildings[k].desc) })),
    ] },
  { id: 'climate', icon: '🌋', name: 'Climate, weather and disasters', blurb: 'Seasons, weather, volcanoes, quakes, floods, fires, droughts, meteors and the year\'s events.',
    intro: 'Use ⚡ on the lab bar to set off any disaster or event at once, and ×4 to watch the seasons turn. A great earthquake breaks the ground: a new ridge or a rift along its fault, sometimes a vein of ore, and now and then a new volcano. Volcanoes are part of the land: tall cones and calderas on the ranges, cinder cones round them, lava shields on islands; their old lava channels show where lava will run. Quake-proofing and farms are open to build.',
    techs: ['meteorology', 'seismology', 'quakeproof'], res: { wood: 3000, stone: 3000, iron: 2000, gold: 3000, wheat: 3000 },
    build: ['farm', 'granary', 'cabin', 'camp'], cmd: [], ui: [], dis: true, ev: true, setup: C => { labGrow(C, 30); labPlace(C, 'farm', 6, 14); labPlace(C, 'camp', 8, 18); labPlace(C, 'settlement', 16, 24); },
    acts: () => [...['volcano', 'quake', 'flood', 'fire', 'drought', 'meteor', 'solar'].map(k => ({ label: { volcano: '🌋 Volcano', quake: '🫨 Earthquake', flood: '🌊 Flood', fire: '🔥 Wildfire', drought: '☀ Drought', meteor: '☄ Meteor', solar: '🌞 Solar storm' }[k], fn: () => labDisaster(k) })),
      { label: '🌋 A quake raises a new volcano', fn: () => { const keep = VBORN.chance; VBORN.chance = 1; let m = '', t = 0; const C = activeCountry(); while (!m && t++ < 40) m = quakeVolcano({ w: 0, x: C.lx + (Math.random() - 0.5) * 60, y: C.ly + (Math.random() - 0.5) * 60, mag: 7 }); VBORN.chance = keep; if (m) notify('🌋 A new volcano', m, null, null, null, true, 'warn'); } },
      { label: '🫨 Great earthquake (7.5, breaks the ground)', fn: () => { labDisaster('quake'); const d = (CL.dis || []).filter(q => q.k === 'quake').pop(); if (d && d.st === 'warn') { d.mag = 7.5; d.r = 6 * Math.pow(1.6, 2.5); } } },
      ...['bumper', 'pests', 'comet', 'migrants', 'strike', 'goldrush'].map(k => ({ label: { bumper: '🌾 Bumper harvest', pests: '🐛 Pests', comet: '☄ Comet', migrants: '🧳 Migrants', strike: '✊ Haulers\' strike', goldrush: '💰 Gold rush' }[k], fn: () => labEvent(k) }))] },
  { id: 'cais', icon: '🖥', name: 'Computing and the C.A.I.S.', blurb: 'Computers, data centres, chips, power, and the in-game AI that runs parts of your territory.',
    intro: 'A computer and a power plant are ready. Tap the computer to see compute and the C.A.I.S.\'s switches: give it jobs, permissions and a war strategy, and see what it says about itself. Use ⚡ to put it in a mood.',
    techs: ['cais', 'electricity', 'petroleum', 'steam'], res: { wood: 10000, stone: 10000, iron: 10000, gold: 10000, oil: 6000, wheat: 4000, chips: 3000, silicon: 3000, cobalt: 3000, uranium: 300 },
    build: ['computer', 'datacenter', 'chipfab', 'burner', 'oilplant', 'solar', 'farm', 'cabin', 'camp', 'fort'], cmd: [], ui: [], setup: C => { labGrow(C, 34); labPlace(C, 'oilplant', 6, 14); labPlace(C, 'solar', 8, 16); labPlace(C, 'computer', 6, 14); },
    acts: () => [{ label: '🤖 Make it an AI with a brain', fn: () => { const C = activeCountry(), c = compOf(C); if (!c) return toast('Build a computer first.'); c.lvl = 3; for (let k = 0; k < 12; k++) labPlace(C, 'datacenter', 5, 20); for (let k = 0; k < 20; k++) labPlace(C, 'oilplant', 6, 24); C.res.oil = 6000; } },
      { label: '😤 It sulks', fn: () => { const C = activeCountry(), c = C && aiOfDomain(C); if (!c) return toast('Make it an AI first.'); aiState(c).calmTo = 0; aiSulk(c, C, SULK_WHY[(Math.random() * SULK_WHY.length) | 0]); } }] },
  { id: 'ages', icon: '🏛', name: 'Settlements through the ages', blurb: 'How towns grow, and how every age changes their look and how many they hold.',
    intro: 'Use ⚡ → Next age to move your realm into each age in turn and watch the towns change style and grow roomier. Found more settlements to see every size.',
    techs: [], res: { wood: 5000, stone: 5000, iron: 3000, gold: 3000, wheat: 5000 },
    build: ['settlement', 'farm'], cmd: [], ui: [], setup: C => { labGrow(C, 34); labPlace(C, 'settlement', 16, 24); labPlace(C, 'settlement', 18, 30); },
    acts: () => [{ label: '⏭ Next age', fn: labNextAge }] },
  { id: 'visitors', icon: '🛸', name: 'The twelve visitors', blurb: 'The Stoneborn, the Bloom, the Skaari, the Leviathan and all the others, called at once, and everything they teach.',
    intro: 'Use ⚡ to call any visitor: its film plays, then tap it on the map to meet it. ☰ → Visitors lists who is here and what they taught you. ⚡ can also give you every gift at once.',
    techs: ['*'], res: { wood: 60000, stone: 60000, iron: 60000, gold: 60000, oil: 20000, wheat: 20000, chips: 5000, silicon: 5000, cobalt: 5000, uranium: 2000 },
    build: ['fort', 'base', 'silo', 'pad', 'university', 'farm', 'settlement'], cmd: ['attack'], ui: ['troops', 'fire'], setup: C => { labGrow(C, 34); labPlace(C, 'base', 4, 12); labPlace(C, 'pad', 6, 16); labPlace(C, 'university', 5, 14); labPlace(C, 'silo', 8, 20); labTroops(2000); game.orbitals.push({ n: 1, x: DISK.cx + DISK.R + 60, y: DISK.cy, vx: 0, vy: 1, home: C.id, pad: -1, people: 20, level: 2, res: { wood: 0, stone: 0, iron: 0, water: 99 }, runs: 0, a: 0 }); },
    acts: () => [...Object.keys(VISITOR).map(id => ({ label: `${VISITOR[id].icon} ${VISITOR[id].name}`, fn: () => { const v = vOf(id); if (v.st === 'here') return visitPanel(id); delete vst().V[id]; const q = visitSign(id); q.at = game.time + 3; (cutState().seen || {})['v_' + id] = false; } })),
      { label: '🎁 Every gift', fn: () => { for (const k in V_TECH) vst().G[k] = 1; game.bldDirty = true; visitsOpen(); } }, { label: '👽 Visitors', fn: visitsOpen }] },
  { id: 'navy', icon: '⚓', name: 'Warships, submarines and fighters', blurb: 'Fleets from your ports, planes from your airports, carriers at sea, and an enemy with ships of its own.',
    intro: 'Your port and airport are ready. Tap the port to build ships, tap a fleet and then where it should go. Fighters hold the sky round every airport by themselves. Use ⚡ for ready-made fleets.',
    techs: ['navalwar', 'submarines', 'carriers', 'armor', 'rocketry', 'logistics'], res: { wood: 20000, stone: 20000, iron: 40000, gold: 20000, oil: 20000, wheat: 5000, uranium: 200, chips: 2000 },
    build: ['port', 'airport', 'base', 'fort', 'airdef'], cmd: ['attack'], ui: ['troops'], meet: 'near', nations: true, setup: C => { labNearWar(C, 220); labSecond(C); labPlace(C, 'airport', 6, 16); labPlace(C, 'base', 6, 14); labTroops(200); },
    acts: () => [{ label: '⚓ Three warships', fn: () => labFleet(0, { war: 3 }) }, { label: '🌊 Two submarines', fn: () => labFleet(0, { sub: 2 }) }, { label: '🛩 A carrier', fn: () => labFleet(0, { car: 1, pl: 20 }) }, { label: '☠ An enemy fleet', fn: () => labFleet(labNear(activeCountry()).id + 1, { war: 2 }) }] },
  { id: 'farspace', icon: '🌌', name: 'Other stars, comets and war in orbit', blurb: 'The opened galaxy, tugs and comets, light sails, cruisers, and the Matrioshka Brain.',
    intro: 'Every technology is known, the Dyson swarm and the Alcubierre drive are ready. Zoom out to the galaxy and tap a star to settle one of its worlds. Use ⚡ for a comet, cruisers or the Brain.',
    techs: ['*'], res: { wood: 90000, stone: 90000, iron: 90000, gold: 90000, oil: 60000, wheat: 60000, chips: 60000, silicon: 60000, cobalt: 30000, uranium: 9000, rfuel: 9000 },
    build: ['pad', 'lpad', 'rocketfab', 'telescope', 'laserarray', 'silo', 'base', 'settlement'], cmd: ['attack'], ui: ['drive', 'troops'], setup: C => { labGrow(C, 40); labPlace(C, 'pad', 6, 16); labPlace(C, 'pad', 8, 20); labPlace(C, 'telescope', 5, 14); labPlace(C, 'base', 6, 18); labTroops(900); game.dyson = { stage: 'done', runs: 10 }; game.warp = { stage: 'ready', runs: 8, w: 0 }; game.orbitals.push({ n: 1, x: DISK.cx + DISK.R + 60, y: DISK.cy, vx: 0, vy: 1, home: C.id, pad: -1, people: 20, level: 2, res: { wood: 0, stone: 0, iron: 0, water: 99 }, runs: 0, a: 0, dock: 1 }); },
    acts: () => [{ label: '🌌 The galaxy', fn: () => { cam.zoom = 0.0004; } }, { label: '🛰 Three cruisers and a lander', fn: () => { for (let k = 0; k < 3; k++) orbBuild(1, 'cr'); orbBuild(1, 'la'); } }, { label: '🧠 The Matrioshka Brain', fn: () => { moreG().brain = { S: { hand: 5, shield: 5, garden: 5, loom: 4 }, now: 'loom', next: 0, used: -1e9 }; brainOpen(); } }, { label: '☢ A rival fuels a nuclear missile', fn: () => { const C = vCap(), n = labNear(C); if (!n) return; n.R.add('nukes'); setWar('P', n.id, true); n.nk = { next: 0, war: game.time, land: n.tiles, aim: { silo: C ? (byType('settlement').find(b => aiOf[b.i] === n.id + 1) || { i: 0 }).i : 0, x: C.lx + 16, y: C.ly, at: game.time + 60 } }; const b = buildingAt(n.nk.aim.silo); if (b) { const s = aiSpot(n, n.lx, n.ly, 8); if (s >= 0) { placeBuilding(s, 'silo'); n.nk.aim.silo = s; } } } }] },
  { id: 'aliens', icon: '👽', name: 'Alien encounters', blurb: 'The Vel\'Shari trader and the Kraal Swarm, called at once.',
    intro: 'Use ⚡ to call the Vel\'Shari trader or the Kraal Swarm straight away. Use ⚡ again to open the Contract Vault. Trade with the Vel\'Shari, keep your deals, or fight the swarm. Their scenes play as in the game.',
    techs: ['*'], res: { wood: 60000, stone: 60000, iron: 60000, gold: 60000, oil: 20000, wheat: 20000, chips: 5000, silicon: 5000, cobalt: 5000, uranium: 2000 },
    build: ['fort', 'turret', 'mortar', 'airdef', 'base'], cmd: ['attack'], ui: ['troops', 'fire'], setup: C => { labGrow(C, 34); labSecond(C); labPlace(C, 'base', 4, 12); labTroops(200); },
    acts: () => [{ label: '🛸 The Vel\'Shari arrive', fn: () => { const A = alState(); if (A.vs.state === 'none') vsArrive(); else toast('The Vel\'Shari are already here.'); } },
      { label: "💎 Contract Vault", fn: vaultPanel },
      { label: '🪲 The Kraal Swarm lands', fn: () => { const K = alState().kr; if (K.state !== 'none') return toast('The swarm is already here.'); krPlan(K); K.warnAt = game.time; K.at = game.time + 8; } }] },
  { id: 'dumb', icon: '🗿', name: 'Dumb nations and outlines', blurb: 'The grey nations that only build and fight, and the coloured outlines: allies green, protected blue, enemies red.',
    intro: 'Grey land belongs to dumb nations: tap one for its card (no talking to them). The nearest is at war with you (red outline) and will lose interest by itself; one nation is your ally (green), another you guarantee (blue). Use ⚡ to start or end a war.',
    techs: ['warrior', 'masonry', 'gunpowder'], res: { wood: 3000, stone: 3000, iron: 2000, gold: 2000, wheat: 3000 },
    build: ['base', 'fort'], cmd: ['attack'], ui: ['troops', 'diplo'], meet: 'all', nations: true,
    setup: C => { const D = game.nations.filter(n => n.alive && n.dumb).sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly)); const n = D[0];
      if (n) { for (let r = 20; r <= 160 && !touchesYou(n); r += 6) labGrow(C, r); labMeet(n); setWar('P', n.id, true); n.warSince = game.time; }
      const R = game.nations.filter(m => m.alive && !m.dumb && m.tiles); if (R[0]) makeAlliance('P', R[0].id); if (R[1]) addTreaty('guarantee', R[1]); labPlace(C, 'base', 6, 14); labTroops(40); },
    acts: () => [{ label: '⚔ The nearest grey nation attacks', fn: () => { const C = activeCountry(), n = game.nations.filter(m => m.alive && m.dumb && !m.hostile).sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly))[0]; if (n) { setWar('P', n.id, true); n.warSince = game.time; n.warLen = 0; toast(`${n.full} attacks you!`); } } },
      { label: '🕊 Their wars fizzle out now', fn: () => { for (const n of game.nations) if (n.dumb && n.hostile) { n.warSince = game.time - 9999; n.warLen = 1; aiThink(n); } } }] },
  { id: 'raiders', icon: '🏕', name: 'Raider camps and early events', blurb: 'Warlords who ride out to raid you: fight, chase, pay, hire or take them in; the merchant, ruins and royal wedding.',
    intro: 'Use ⚡ to raise a raider camp beside your border, then tap it: attack, or talk (pay, hire, take them in). ⚡ also makes them ride out (tap the riders to send troops after them) and turns the camp into a stronghold. The travelling merchant, ancient ruins and a royal wedding are in ⚡ too.',
    techs: ['warrior', 'masonry'], res: { wood: 2000, stone: 2000, iron: 1000, gold: 2000, wheat: 2000 },
    build: ['base', 'fort', 'farm'], cmd: [], ui: ['troops'], raid: true, ev: true, setup: C => { labGrow(C, 26); labPlace(C, 'base', 6, 14); labPlace(C, 'farm', 6, 20); labPlace(C, 'farm', 6, 20); const n = labNear(C); if (n) labMeet(n); },
    acts: () => [{ label: '🏕 A raider camp', fn: () => { const n = (game.raiders || []).length; raidSpawn(); toast((game.raiders || []).length > n ? 'A raider camp has risen near your border.' : 'No room for a camp just now: try again.'); } },
      { label: '🐎 They ride out now', fn: () => { const c = (game.raiders || []).find(q => !q.gone && !raidOut(q).length); if (!c) return toast('No camp is free to ride: raise one first.'); c.truce = 0; if (!raidStrike(c)) toast('They see nothing worth raiding within reach.'); } },
      { label: '🏰 Make it a stronghold', fn: () => { const c = (game.raiders || []).find(q => !q.gone && q.rank < 2); if (!c) return toast('Raise a camp first.'); c.rank = 2; c.men = raidMax(c); c.hoard = { wood: 300, stone: 200, wheat: 300, gold: 150 }; toast(`${c.lead.n} now holds a stronghold.`); } },
      ...['merchant', 'ruins', 'wedding'].map(k => ({ label: { merchant: '🐪 The merchant', ruins: '🏛 Ancient ruins', wedding: '💍 A royal wedding' }[k], fn: () => labEvent(k) }))] },
  { id: 'economy', icon: '⛏', name: 'Resources and industry', blurb: 'Farms, woodcutters, quarries and mines, oil, power plants, storage buildings, and selling what you can\'t store.',
    intro: 'Build farms (tap a mechanized farm for a mega farm: a square of fields), woodcutters, quarries and mines on the right ground, oil derricks and rigs, refineries and power plants. Watch the stock and the rates in the top bar. A full store stops its collectors: build storage (tap one to enlarge it), or tap a resource in the top bar and switch on Sell excess.',
    techs: ['irrigation', 'mechfarm', 'petroleum', 'electricity', 'electronics', 'steam', 'metallurgy', 'mechanics', 'railways', 'printing', 'automobile'], res: { wood: 1500, stone: 1500, iron: 1000, gold: 2000, wheat: 1500, oil: 300, chips: 60 },
    build: ['farm', 'farm2', 'farm3', 'farm4', 'cabin', 'camp', 'derrick', 'rig', 'refinery', 'burner', 'oilplant', 'solar', 'granary', 'lumberyard', 'lumberyard2', 'lumberyard3', 'stoneyard', 'stoneyard2', 'stoneyard3', 'warehouse', 'warehouse2', 'warehouse3', 'vault', 'vault2', 'vault3', 'oiltanks', 'oiltanks2', 'oiltanks3'], cmd: [], ui: [], setup: C => { labGrow(C, 40); const n = labNear(C); if (n) labMeet(n); } },
  // (1.69, 1.70) music: the owner's songs by mood and moment, and the backup music, on demand
  { id: 'music', icon: '🎵', name: 'Music', blurb: 'The owner\'s songs for each mood and moment (peace, tense war, action, epic battles, triumphs, the end of a war, first contact, battles in space), and the backup music.',
    intro: 'Tap a mood or a moment to hear a song for it now (the speaker turns on by itself; the song\'s name shows). In the game a song plays now and then, with quiet gaps between, never the same twice in a row; the theme starts every new world. Backup music is made up by the game in the style of the songs: it fills some longer gaps and stands in when no song fits. ⏳ changes the age the backup music is written for.',
    techs: [], res: { wood: 500, stone: 500, gold: 500, wheat: 1000 }, build: [], cmd: [], ui: [], setup: () => {},
    acts: () => [{ label: '🏛 The theme', fn: () => musPlayNow('song', { id: 'stone-resonant-chant', mood: 'peace' }) }, { label: '🌾 Peace', fn: () => musPlayNow('mood', 'peace') },
      { label: '🌟 Golden age', fn: () => musPlayNow('mood', 'golden') }, { label: '🌌 Space', fn: () => musPlayNow('mood', 'space') },
      { label: '⚔ Tense war', fn: () => musPlayNow('mood', 'tense') }, { label: '🔥 Fighting', fn: () => musPlayNow('mood', 'action') }, { label: '💥 Epic battle', fn: () => musPlayNow('mood', 'epic') },
      { label: '❄ First war', fn: () => musPlayNow('song', { id: 'fimbulwinters-call', mood: 'tense' }) }, { label: '🏆 Triumph', fn: () => musPlayNow('cue', 'triumph') },
      { label: '🕯 A war ends', fn: () => musPlayNow('cue', 'warEnd') }, { label: '👽 First contact', fn: () => musPlayNow('song', { id: 'first-contact', mood: 'peace' }) },
      { label: '🚀 Battle in space', fn: () => musPlayNow('song', { id: 'frostfield-annihilation', mood: 'action' }) },
      { label: '🎼 Backup: peace', fn: () => musPlayNow('gen', 'peace') }, { label: '🎼 Backup: war', fn: () => musPlayNow('gen', 'action') }, { label: '🎼 Backup: space', fn: () => musPlayNow('gen', 'space') },
      { label: '⏳ Next age (backup)', fn: () => { MUS.labG = ((MUS.labG == null ? MUS_ERA[Math.min(9, realmEra())] : MUS.labG) + 1) % 4; toast('Backup music of the ' + ['ancient', 'gunpowder', 'modern', 'starfaring'][MUS.labG] + ' ages'); } },
      { label: '🚿 Shower', fn: () => musPlayNow('song', { id: 'shower', mood: 'space' }) },
      { label: '🚀 First colony ship scene', fn: () => { cutState().seen.colony = false; colonyFirst(activeCountry().lx, activeCountry().ly, WORLDS.findIndex((w, k) => k && /aries/i.test(w.name)) > 0 ? WORLDS.findIndex((w, k) => k && /aries/i.test(w.name)) : 1); } },
      { label: '🔔 Sound effects', fn: () => { if (SND.muted) toggleMute(false); ['expand', 'place', 'built', 'tech', 'age', 'war', 'win', 'capture', 'title'].forEach((k, j) => setTimeout(() => { SFX.last = {}; sfx(k); toast('Sound: ' + k); }, 300 + j * 1800)); } },
      { label: '🔇 Stop', fn: () => toggleMute(true) }] },
];
const LAB_ID_ = typeof LAB_ID !== 'undefined' ? LAB_ID : null;
const LAB = LAB_ID_ ? LAB_LIST.find(L => L.id === LAB_ID_) || null : null;
const labSpeed = () => (LAB ? LAB.speed || 1 : 1);
const labBuildOK = t => !LAB || LAB.build.includes(t);
const labCmdOK = c => !LAB || LAB.cmd.includes(c);
const labUiOK = k => !LAB || LAB.ui.includes(k);
function labNo(what) { toast(`✕ ${what || 'That'} is not part of this lab.`); return true; }

// ---------- the ready-made world ----------
function labTech(id, seen = new Set()) {
  if (seen.has(id) || !TECH[id]) return; seen.add(id);
  for (const q of TECH[id].req || []) labTech(q, seen);
  if (!game.research.done.has(id)) completeTech(id, true);
}
// land of yours out to r tiles round the capital (free land only)
function labGrow(C, r) {
  const cx = C.lx, cy = C.ly;
  quietClaim++;
  try { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { if (!inb(x, y) || Math.hypot(x - cx, y - cy) > r) continue; const i = idx(x, y); if (!owner[i] && !aiOf[i] && isLand(i)) claim(i, C.id); } }
  finally { quietClaim--; }
  game.netDirty = true; game.landDirty = true; landVer++;
  labSettle();
}
function labSettle() { for (let k = 0; k < 6; k++) tickAll(0.05); }
// a building of yours, finished at once, somewhere between rmin and rmax tiles from the capital
function labPlace(C, type, rmin, rmax) {
  const cx = Math.floor(C.lx), cy = Math.floor(C.ly), keep = { ...C.res }, pp = C.people;
  for (const r of Object.keys(C.res)) C.res[r] = 1e7;
  C.people = Math.max(C.people, 400);
  let done = -1;
  for (let r = rmin; r <= rmax && done < 0; r++) for (let a = 0; a < 24 && done < 0; a++) {
    const x = Math.round(cx + Math.cos(a / 24 * 6.283 + r) * r), y = Math.round(cy + Math.sin(a / 24 * 6.283 + r) * r);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!owner[i] || canBuild(i, type)) continue;
    if (tryBuild(i, type)) { const b = buildingAt(i); if (b && b.site) finishSite(b); done = i; }
  }
  Object.assign(C.res, keep); C.people = pp;
  return done;
}
// troops already trained, in your bases and fortresses
// a ready-made fleet off a port (0 = yours, nation + 1)
function labFleet(s, box) { let P = navPorts(s)[0]; if (!P) { let i = -1; for (let j = 0; j < N && i < 0; j++) if ((s ? aiOf[j] === s : owner[j]) && !building[j] && isCoastal(j) && navNearSea(j % W, (j / W) | 0, 3) >= 0) i = j; if (i >= 0) { P = placeBuilding(i, 'port'); recomputeBuildings(); } } P = P || navPorts(0)[0]; if (!P) return toast('Neither of you has a coast here: restart, or build a port first.'); const at = navDock(P); if (at == null || at < 0) return toast('No water there.'); game.fleets.push({ id: (game.fleets.reduce((m, f) => Math.max(m, f.id || 0), 0)) + 1, s, w: 0, x: at % W + 0.5, y: ((at / W) | 0) + 0.5, war: 0, sub: 0, car: 0, home: P.i, ...box }); cam.x = at % W; cam.y = (at / W) | 0; }
function labTroops(n) { const G = garrisons(); for (const g of G) g.units = (g.units || 0) + Math.ceil(n / Math.max(1, G.length)); }
function labCars(C, n) { const S = nearestSettlement(C, C.lx, C.ly); if (S) for (let k = 0; k < n; k++) addCar(C, S, 0); }
function labNear(C) { C = C || vCap(); if (!C) return null; return game.nations.filter(n => n.alive && n.tiles && !n.dumb).sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly))[0] || null; }
// grow until your border touches the nearest nation, then war with it (units: its army)
function labNearWar(C, units) {
  const n = labNear(C);
  if (!n) return null;
  for (let r = 20; r <= 160 && !touchesYou(n); r += 6) labGrow(C, r);
  labMeet(n);
  setWar('P', n.id, true); n.warSince = game.time; n.units = units;
  return n;
}
function labMeet(n) { knownList()[n.id] = 1; n.knowsP = true; }
function labMoods(ops) { game.nations.filter(n => n.alive && n.tiles).forEach((n, k) => { g_op(n, ops[k % ops.length]); }); }
function g_op(n, v) { game.dip.op[opKey('P', n.id)] = v; }
// two fortresses near the border with nation n, some 22 tiles apart
function labForts(C, n) {
  const S = svNearest('P', n.id), cand = S.tiles.filter(i => S.d[i] >= 10 && S.d[i] <= 15);
  let a = -1, b = -1;
  for (const i of cand) { if (canBuild(i, 'fort')) continue; if (a < 0) { a = i; continue; } const d = Math.hypot(i % W - a % W, ((i / W) | 0) - ((a / W) | 0)); if (d >= 18 && d <= 26) { b = i; break; } }
  for (const t of [a, b]) if (t >= 0) { const keep = { ...C.res }; for (const r of Object.keys(C.res)) C.res[r] = 1e7; const D = countryAt(t) || C; for (const r of Object.keys(D.res)) D.res[r] = 1e7; if (tryBuild(t, 'fort')) { const B = buildingAt(t); if (B && B.site) finishSite(B); } Object.assign(C.res, keep); }
  if (a >= 0) { cam.x = a % W + 0.5; cam.y = ((a / W) | 0) + 0.5; }
}
// a second territory across the water, with a town of its own
function labSecond(C) {
  const cx = C.lx, cy = C.ly, home = new Uint8Array(N), q = [];   // the landmass you stand on: the new territory must lie off it
  const s0 = idx(Math.floor(cx), Math.floor(cy)); home[s0] = 1; q.push(s0);
  while (q.length) { const i = q.pop(), x0 = i % W, y0 = (i / W) | 0; for (const [dx, dy] of DIRS4) { const x = x0 + dx, y = y0 + dy; if (!inb(x, y)) continue; const j = idx(x, y); if (!home[j] && isLand(j)) { home[j] = 1; q.push(j); } } }
  for (let r = 24; r <= 200; r += 4) for (let a = 0; a < 48; a++) {
    const x = Math.round(cx + Math.cos(a / 48 * 6.283) * r), y = Math.round(cy + Math.sin(a / 48 * 6.283) * r);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!isLand(i) || owner[i] || aiOf[i] || home[i]) continue;
    const line = lineTiles(cx, cy, x + 0.5, y + 0.5);
    if (line.filter(t => biome[t] === OCEAN).length < 3) continue;   // really across the water
    let room = 0; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (inb(x + dx, y + dy) && isLand(idx(x + dx, y + dy)) && !aiOf[idx(x + dx, y + dy)] && !home[idx(x + dx, y + dy)]) room++;
    if (room < 70) continue;
    const D = newCountry({ people: 150, res: { wood: 3000, stone: 3000, iron: 2000, gold: 2000, wheat: 1500, oil: 500 } });
    quietClaim++;
    try { for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) { const j = idx(x + dx, y + dy); if (inb(x + dx, y + dy) && Math.hypot(dx, dy) <= 9 && isLand(j) && !owner[j] && !aiOf[j] && !home[j]) claim(j, D.id); } }
    finally { quietClaim--; }
    const keep = { ...D.res }; for (const q of Object.keys(D.res)) D.res[q] = 1e7;
    let town = false;                              // its town first (a territory without one doesn't last), then the map settles
    for (let k = 0; k < 81 && !town; k++) { const j = idx(x + (k % 9) - 4, y + ((k / 9) | 0) - 4); if (owner[j] && !canBuild(j, 'settlement') && tryBuild(j, 'settlement')) { const B = buildingAt(j); if (B && B.site) finishSite(B); town = true; } }
    Object.assign(D.res, keep);
    game.netDirty = true; landVer++;
    if (!town) continue;
    labSettle();
    return;
  }
}
// (1.65) a won war, made up: a nation's army at the start as big as yours (or twice, for a great triumph), and land taken
function labTriumph(great) {
  const n = game.nations.find(q => q.alive && !q.human) || game.nations[0];
  if (!n) return;
  const you = Math.max(1, yourStrength());
  n.war0 = { tiles: n.tiles + 80, people: n.people, units: n.units, lost: 0, at: game.time - 1000, you, them: you * (great ? 2.5 : 1.2), myLost: (game.style && game.style.lost) || 0, myTiles: 10, byYou: 1 };
  n.lost = (n.lost || 0) + 1000;
  realmWarEnd(n);
}
function labDisaster(k) {
  if (!worldGenerated(0)) return;
  const before = (CL.dis || []).length;
  disStart(k, 0);
  toast((CL.dis || []).length > before || k === 'solar' ? 'It begins: watch your land.' : 'It could not happen here just now (no volcano near, perhaps).');
}
function labEvent(k) { const C = activeCountry(); if (!C) return; const go = () => {}; if (EARLY_EV[k]) EARLY_EV[k](C, go); else evRun(k, C, { mines: [], coast: settlementsOf(C), hurt: game.nations.filter(n => n.alive).slice(0, 1) }); }
function labNextAge() {
  const now = realmEra(), next = CFG.techs.filter(t => (t.era || 0) === now + 1);
  if (!next.length) return toast('Your realm has reached the last age.');
  for (const t of next) labTech(t.id);
  game.bldDirty = true;
  newAgeNote(realmEra());
}

// ---------- starting a lab (from start(), instead of the tutorial and the welcome) ----------
function labStart() {
  noSave = true;
  const C = activeCountry();
  if (LAB.techs[0] === '*') for (const t of CFG.techs) labTech(t.id); else for (const t of LAB.techs) labTech(t);
  if (C) { C.people = Math.max(C.people, LAB.people || 300); }
  if (!LAB.fog) forWorlds(() => { fogOf().all = true; fogOf().told = true; });
  if (LAB.meet === 'all') for (const n of game.nations) labMeet(n);
  else if (LAB.meet === 'near' && C) { const n = labNear(C); if (n) labMeet(n); }
  if (C) LAB.setup(C);
  for (const D of game.countries) if (D.alive) Object.assign(D.res, LAB.res);
  labSettle();
  for (const D of game.countries) if (D.alive && D.cap) D.people = Math.floor(D.cap * 0.95);   // full, not overcrowded
  game.cmd = LAB.cmd[0] || 'none';
  labBar();
  labMarks();
  if (LAB.id==='flight') { practiceStart(); return; }
  setTimeout(() => showModal(`<div class="md-title">${LAB.icon} ${LAB.name}</div><div class="md-body">${LAB.intro}<div class="lab-small">This is a test lab: only this part of the game works here (the rest is crossed out ✕). Nothing is saved. Something wrong? Tap 🐞 on the lab bar.</div></div>`, [{ label: 'Start', cls: 'go', act: () => {} }]), 300);
}

// ---------- the lab bar ----------
function labBar() {
  const el = document.createElement('div');
  el.id = 'labbar';
  el.innerHTML = `<span class="lb-name">🧪 ${LAB.icon} ${LAB.name}</span>
    <button data-lb="restart" title="Start this lab again">↺</button>
    <button data-lb="speed" id="lb-speed" title="Game speed">×1</button>
    ${LAB.acts ? '<button data-lb="acts" title="Set something off">⚡</button>' : ''}
    <button data-lb="bug" title="Report a bug">🐞</button>
    <button data-lb="list" title="Back to the list of labs">☰</button>`;
  document.body.appendChild(el);
  const place = () => { const tb = $('topbar'); el.style.top = ((tb ? tb.getBoundingClientRect().bottom : 50) + 6) + 'px'; };   // just under the top bar, however tall it is
  place(); window.addEventListener('resize', place); setInterval(place, 2000);
  setInterval(() => { el.style.visibility = document.querySelector('.sheet.show') ? 'hidden' : ''; }, 250);   // out of the way while the Build or Command menu is open
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    const k = b.dataset.lb;
    labLog('lab bar: ' + k);
    if (k === 'restart') { if (LAB.id==='flight') practiceStart(); else location.reload(); }
    if (k === 'speed') { LAB.speed = LAB.id==='flight' ? (labSpeed()===1?0.25:1) : labSpeed() === 1 ? 4 : 1; b.textContent = '×' + LAB.speed; }
    if (k === 'acts') showModal(`<div class="md-title">⚡ ${LAB.name}</div><div class="md-body">Set something off at once:</div>`, LAB.acts().map(a => ({ label: a.label, act: () => { labLog('⚡ ' + a.label); a.fn(); } })).concat([{ label: 'Close', act: () => {} }]));
    if (k === 'bug') labBugDialog();
    if (k === 'list') location.href = 'lab.html';
  });
}
// cross out (✕) every control that isn't part of this lab
function labMarks() {
  const X = (el, on) => { if (el) el.classList.toggle('lab-x', !!on); };
  document.querySelectorAll('#cmdmenu [data-cmd]').forEach(b => X(b, !labCmdOK(b.dataset.cmd)));
  document.querySelectorAll('#cmdmenu [data-act]').forEach(b => { const a = b.dataset.act; X(b, ['mode', 'new', 'sendsave', 'debug'].includes(a) || (a === 'fire' || a === 'bomber' ? !labUiOK('fire') : a === 'drive' ? !labUiOK('drive') : false)); });
  ['recruit', 'autodef', 'fallback'].forEach(id => X($(id), !labUiOK('troops')));
  X($('res-gold'), !labUiOK('trade'));
  X($('btn-cmd'), !LAB.cmd.length && !labUiOK('troops') && !labUiOK('fire') && !labUiOK('drive'));
  X($('btn-build'), !LAB.build.length && !labUiOK('research'));
}
// a click on a crossed-out control does nothing but say so
document.addEventListener('click', e => { if (!LAB) return; const x = e.target.closest && e.target.closest('.lab-x'); if (x) { e.stopPropagation(); e.preventDefault(); labNo(); } }, true);

// ---------- bug reports (owner: a ready-filled report on GitHub, also copied to paste in a chat) ----------
const LABLOG = { errs: [], log: [], t0: Date.now() };
function labLog(s) { if (!LAB) return; LABLOG.log.push(`[${labClock()}] ${String(s).replace(/<[^>]+>/g, '').slice(0, 160)}`); if (LABLOG.log.length > 40) LABLOG.log.shift(); }
const labClock = () => { const s = Math.round((Date.now() - LABLOG.t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
if (LAB) {
  window.addEventListener('error', e => { LABLOG.errs.push(`[${labClock()}] ${e.message} (${String(e.filename || '').split('/').pop()}:${e.lineno})`); });
  window.addEventListener('unhandledrejection', e => { LABLOG.errs.push(`[${labClock()}] ${(e.reason && e.reason.message) || e.reason}`); });
  const ce = console.error.bind(console);
  console.error = (...a) => { LABLOG.errs.push(`[${labClock()}] ${a.map(x => (x && x.stack) ? String(x.stack).split('\n').slice(0, 3).join(' · ') : String(x)).join(' ').slice(0, 400)}`); if (LABLOG.errs.length > 30) LABLOG.errs.shift(); ce(...a); };
  window.addEventListener('DOMContentLoaded', () => { const box = document.getElementById('notes'); if (box) new MutationObserver(ms => { for (const m of ms) for (const nd of m.addedNodes) if (nd.nodeType === 1 && nd.classList.contains('note')) labLog('notice: ' + nd.innerText.replace(/\s+/g, ' ')); }).observe(box, { childList: true }); });
}
function labReport(text) {
  const C = typeof activeCountry === 'function' ? activeCountry() : null;
  return [`**Lab:** ${LAB.name} (${LAB.id}) · **version:** ${(document.querySelector('script[src*="game.js"]') || {}).src?.split('v=')[1] || '?'} · **game time:** ${fmtTime(game.time)} · **seed:** ${SEED}`,
    `**Device:** ${navigator.userAgent}`, '', '**What happened (in the player\'s words):**', text || '(nothing written)', '',
    `**Errors caught (${LABLOG.errs.length}):**`, LABLOG.errs.length ? LABLOG.errs.slice(-12).map(e => '- ' + e).join('\n') : '- none', '',
    '**The last moments (lab bar, ⚡, notices):**', LABLOG.log.slice(-20).map(e => '- ' + e).join('\n') || '- nothing', '',
    `**State:** ${C ? `${C.short}: ${Math.floor(C.people)} people, ${game.buildings.filter(b => owner[b.i]).length} buildings, ${game.cars.length} haulers` : 'no territory'}; at war with ${game.nations.filter(n => n.hostile).map(n => n.short).join(', ') || 'nobody'}; speed ×${labSpeed()}.`].join('\n');
}
function labBugDialog() {
  showModal(`<div class="md-title">🐞 Report a bug</div><div class="md-body">What went wrong? A few words are enough: what you did, and what you expected.
    <textarea id="lab-bug-text" rows="4" placeholder="e.g. I tapped the fortress, chose Build a wall, and nothing happened"></textarea>
    <div class="lab-small">The report also carries the lab, any errors the game caught behind the scenes, and its last few moments.</div></div>`,
    [{ label: 'Send the report', cls: 'go', act: () => labBugSend(($('lab-bug-text') || {}).value || '') }, { label: 'Cancel', act: () => {} }]);
  setTimeout(() => { const t = $('lab-bug-text'); if (t) t.focus(); }, 50);
}
function labBugSend(text) {
  const body = labReport(text), title = `Lab bug: ${LAB.name}: ${(text || 'no description').replace(/\s+/g, ' ').slice(0, 60)}`;
  let b = body; if (b.length > 6000) b = b.slice(0, 6000) + '\n…(cut)';
  const url = `https://github.com/aycooper1-png/Game-Trial/issues/new?labels=lab-bug&title=${encodeURIComponent(title)}&body=${encodeURIComponent(b)}`;
  try { navigator.clipboard && navigator.clipboard.writeText(title + '\n\n' + body); } catch (e) { /* no clipboard here */ }
  let opened = null; try { opened = window.open(url, '_blank'); } catch (e) { /* blocked */ }
  labLog('bug report sent');
  showModal(`<div class="md-title">🐞 Report ready</div><div class="md-body">${opened ? 'The report has opened on the game\'s GitHub page: tap <b>Submit new issue</b> there.' : 'The GitHub page did not open here.'} It is also copied: you can paste it to Claude in a chat instead.
    <textarea readonly rows="6" id="lab-bug-copy">${(title + '\n\n' + body).replace(/[<&]/g, c => ({ '<': '&lt;', '&': '&amp;' })[c])}</textarea></div>`,
    [{ label: 'Copy again', act: () => { const t = $('lab-bug-copy'); if (t) { t.select(); try { document.execCommand('copy'); } catch (e) { /* */ } } toast('Copied'); } }, { label: 'Open GitHub', act: () => window.open(url, '_blank') }, { label: 'Close', act: () => {} }]);
}
