// The tech tree on techs.html (2026-12-01): eras, branches, where each technology sits, and the brainstormed (red)
// technologies. tools/render-techs.mjs reads this with techs/data.js (yellow: designed and refined) and the game's own
// technologies, read live from game.js (green: in the game). Re-run that tool whenever the game's technologies change.
'use strict';

// The game's research steps (CFG.techs[].era, 0 to 9) get names; designed technologies go on into eras 10 and 11.
const ERAS = ['Ancient', 'Classical', 'Medieval', 'Renaissance', 'Industrial', 'Modern', 'Atomic', 'Space Age',
  'Interplanetary', 'Stellar', 'Interstellar', 'Galactic'];

// Branches, left to right.
const BRANCHES = [
  ['soc', 'Society and government'],
  ['econ', 'Economy and industry'],
  ['trans', 'Transport'],
  ['mil', 'Military'],
  ['sci', 'Science and computing'],
  ['space', 'Space and the stars'],
  ['live', 'Living on other worlds'],
  ['alien', 'From the aliens'],
];

// The branch of each of the game's technologies is in the game itself: TECH_BRANCH in js/30-tech-tree.js (v88; it was
// GAME_BRANCH here). tools/render-techs.mjs reads it from the game. Give a new game technology one there.

// Where the designed (yellow) technologies sit: by their section, with a few exceptions.
const DESIGN_BRANCH = { travel: 'space', survive: 'live', ideas: 'space', alien: 'alien', monster: 'mil' };
const DESIGN_BRANCH_OF = { fusion: 'econ', geothermal: 'econ', growlight: 'econ', deepcore: 'econ', terminator: 'live',
  adapted: 'live' };
// A designed technology that is the same thing as one of the game's: shown as the game's node (green), with the
// design's proposed additions in its card.
const DESIGN_IS_GAME = { bubbles: 'domes', water: 'waterloop',
  subice: 'subglacial', ceramics: 'heatshell', xeno: 'xenobio', flare: 'flareshelter', pressure: 'pressurehab' };   // (2.0: built under these names)
// Merged away or dropped (owner, 2026-12-24, harsh.html): melt drills are part of Subglacial Habitats, heat pipes of Heat-proof Shells, and worlds that never turn have a strip to live on.
const DESIGN_GONE = ['meltdrill', 'heatpipe', 'terminator'];   // (v97: Closed-loop Water Recycling is built)
// The earliest era of each design tier (a technology also comes at least one era after everything it needs).
const TIER_ERA = { 1: 7, 2: 8, 3: 9, 4: 10 };
// Alien technologies need contact, which needs a starship.
const ALIEN_ERA = { 3: 10, 4: 11 };

// Brainstormed technologies (red): pulled from future.html, rougher than the designed ones. `era` is the earliest;
// it moves later if what it needs is later. `from` = the brainstorm idea it serves.
const IDEAS = [
  { id: 'laws', name: 'Code of Laws', br: 'soc', era: 0, req: [], from: 'Governments and laws',
    does: 'Your first government: a chiefdom becomes a monarchy, with a first law to choose (for example conscription or a harvest tithe).' },
  { id: 'currency', name: 'Currency and Taxes', br: 'soc', era: 1, req: ['laws', 'irrigation'], from: 'Taxes and a real treasury',
    does: 'Towns pay taxes in gold; set the rate. High taxes slow growth and make towns unhappy; armies and buildings can be paid in gold.' },
  { id: 'workshops', name: 'Workshops', br: 'econ', era: 2, req: ['mechanics'], from: 'Goods made from goods',
    does: 'The first made goods (tools, cloth, bread) from workshops, carried by haulers like chips are now. Growing towns ask for them.' },
  { id: 'culture', name: 'Theatres and Libraries', br: 'soc', era: 3, req: ['printing'], from: 'Culture and wonders',
    does: 'Culture buildings make towns happier; one-of-a-kind wonders (a great library, an observatory) give the realm a lasting bonus.' },
  { id: 'banking', name: 'Banking', br: 'soc', era: 3, req: ['currency', 'caravans'], from: 'Taxes and a real treasury',
    does: 'Borrow gold from nations or lend it to them, with interest; a treasury that earns.' },
  { id: 'republic', name: 'Republic', br: 'soc', era: 3, req: ['laws', 'printing'], from: 'Governments and laws',
    does: 'A second government: elected councils, freer trade and faster research, but war tires the people sooner.' },
  { id: 'medicine', name: 'Medicine', br: 'econ', era: 4, req: ['printing', 'irrigation'], from: 'Disasters and events',
    does: 'Hospitals: plagues spread slower and kill fewer; towns grow a little faster.' },
  { id: 'navalwar', name: 'Naval Warfare', br: 'mil', era: 4, req: ['steam', 'firearms'], from: 'Navies and air forces',
    does: 'Warships you command: guard your sea routes, blockade an enemy port, carry an invasion.' },
  { id: 'logistics', name: 'Military Logistics', br: 'mil', era: 4, req: ['railways', 'firearms'], from: 'Supply lines and terrain',
    does: 'Armies far from home need food and ammunition hauled to them; supply depots, and a bonus for well-supplied troops.' },
  { id: 'ecology', name: 'Ecology', br: 'econ', era: 5, req: ['mechfarm'], from: 'Wildlife and ecology',
    does: 'Nature reserves and fishing quotas: wildlife stops vanishing; terraformed worlds get living things you can see.' },
  { id: 'espionage', name: 'Espionage', br: 'soc', era: 5, req: ['radio', 'republic'], from: 'Spies',
    does: 'Spies: steal a technology, sabotage a power plant, start unrest, or find out what a nation plans. Theirs come for you too.' },
  { id: 'submarines', name: 'Submarines', br: 'mil', era: 5, req: ['navalwar', 'electricity'], from: 'Navies and air forces',
    does: 'Hidden warships that sink boats on enemy sea routes; found only by your own ships or planes.' },
  { id: 'carriers', name: 'Carriers and Fighters', br: 'mil', era: 6, req: ['navalwar', 'flight'], from: 'Navies and air forces',
    does: 'Fighter planes that cover armies and shoot down bombers; carriers that take them across the sea.' },
  { id: 'technocracy', name: 'Technocracy', br: 'soc', era: 7, req: ['computing', 'republic'], from: 'Governments and laws',
    does: 'A government of experts: research much faster, but people care less for culture and grow restless.' },
  { id: 'spacescope', name: 'Space Telescope', br: 'sci', era: 7, req: ['reusable', 'computing'], from: 'The telescope ladder (2026-12-01)',
    does: 'A telescope in orbit, above the air. The ground ladder already tells you what every world is; this one watches what moves: rockets, missiles and stray rocks anywhere in the solar system show on the map, and anything coming in gives you a warning. It needs a reusable rocket flight to service it every few minutes.' },
  { id: 'interferometer', name: 'Interferometer Array', br: 'sci', era: 9, req: ['spacescope', 'qca'], from: 'The telescope ladder (2026-12-01)',
    does: 'Telescopes on your home world, the Moon and in orbit read together as one mirror as wide as their distance. Sees the surface of far worlds: where their deposits lie and where a colony could land, before anyone goes there. Needs a telescope on two worlds.' },
  { id: 'deepobs', name: 'Deep-Space Observatory', br: 'sci', era: 10, req: ['interferometer', 'lightsail'], from: 'The telescope ladder (2026-12-01)',
    does: 'Mirrors flung far out of the solar system, using the Sun as a lens (light bends round it). Shows other galaxies, finds alien signals and the places they live, and warns of anything coming towards you from deep space well before it arrives.' },
  { id: 'orbitalwar', name: 'Orbital Warships', br: 'mil', era: 9, req: ['docking', 'ipbm'], from: 'Space fleets and orbital war',
    does: 'Warships in orbit: fight over docking stations and wormhole gates, blockade a whole world, bombard the ground.' },
  { id: 'xenoarch', name: 'Xenoarchaeology', br: 'sci', era: 10, req: ['lightsail', 'deepcore'], from: 'Precursor ruins; Anomalies and away missions',
    does: 'Dig sites at the ruins of a vanished people and away teams to strange signals: artefacts, short stories with choices, and a galaxy-wide mystery.' },
  { id: 'xenodiplo', name: 'Xenodiplomacy', br: 'soc', era: 10, req: ['xenobio', 'radio'], from: 'A galactic council',
    does: 'A seat at the galactic council: vote on galactic laws (bans on planet-killers, trade rules) and on sanctions against whoever breaks them.' },
  { id: 'aistate', name: 'AI-run State', br: 'soc', era: 10, req: ['cais', 'technocracy'], from: 'Governments and laws',
    does: 'The C.A.I.S. governs: the whole realm runs at its best, but you give up some choices, and it may not always agree with you.' },
  { id: 'ringhab', name: 'Ring Habitat', br: 'space', era: 11, req: ['elevator', 'dyson'], from: 'New megastructures',
    does: 'A megaproject: a small ringworld round a star, a vast new land to settle.' },
  { id: 'stellarengine', name: 'Stellar Engine', br: 'space', era: 11, req: ['sunshade', 'dyson'], from: 'New megastructures',
    does: 'A megaproject: a mirror-and-sail engine that slowly moves a whole star system, away from a danger or towards a prize.' },
  { id: 'matrioshka', name: 'Matrioshka Brain', br: 'sci', era: 11, req: ['dyson', 'cais'], from: 'New megastructures',
    does: 'A megaproject: shells of computers round a star, using all its light; research and the C.A.I.S. beyond anything else.' },
  { id: 'transcend', name: 'Transcendence', br: 'soc', era: 11, req: ['mindupload', 'adapted'], from: 'Several victories',
    does: 'The last project of a science victory: a whole people uploaded, beyond the reach of any enemy. The game is won.' },
];

// The aliens' own trees (owner, 2026-12-01: "alien tech in their own separate trees that we can toggle to"), one per
// people or intelligence (monsters have no technology). Sections are the race's own stages (ALIEN_STAGES), not human
// eras. `human` = the id in techs/data.js of a technology humans can get from them (yellow; it also stands on the
// human tree, unconnected). Everything else is theirs alone; since 2026-12-23 all of it is refined in techs/refined.js (yellow); without an entry there it is red.
const ALIEN_STAGES = ['Roots', 'Rise', 'Height'];
const ALIEN_TREES = [
  { race: 'velshari', name: "Vel'Shari", icon: '🪶', techs: [
    { human: 'spinhab', st: 0, req: [] },
    { id: 'vs_crystal', name: 'Contract Crystals', st: 0, req: [], does: 'The Contract Vault hires out individual Plume Guards by the minute and direct freight, relief, troop and colony flights by the trip. Deals written into crystal that can\'t be forged or changed; a broken deal turns its crystal dead grey and cracks it.' },
    { human: 'contact', st: 1, req: ['vs_crystal'] },
    { id: 'vs_fusion', name: 'Fusion Cargo Drives', st: 1, req: ['spinhab'], does: 'Large contract ships fly quickly between ground and orbit without pads or ports. Future interstellar trips command a premium. Sail-sleds provide local transport only.' },
    { human: 'magsail', st: 1, req: ['spinhab'] },
    { id: 'vs_caravan', name: 'Caravan-rings', st: 2, req: ['vs_fusion', 'magsail'], does: 'Whole cities kilometres across that travel from star to star, markets on the inner rim, freighters at the hub.' },
    { id: 'vs_broker', name: 'Galactic Brokerage', st: 2, req: ['contact', 'vs_caravan'], does: 'They carry messages between alien races and broker peace, for a fee; cheat them once and no ring deals with you again.' },
  ] },
  { race: 'lumen', name: 'Lumen', icon: '🏮', techs: [
    { id: 'lu_photonic', name: 'Photonic Thought', st: 0, req: [], does: 'Minds and machines that work with light, not metal: there is no metal and no fire in the clouds.' },
    { id: 'lu_storm', name: 'Storm Harvesting', st: 0, req: [], does: 'They catch lightning from the storms of their giant world for power.' },
    { id: 'lu_lattice', name: 'Honeycomb Lattices', st: 1, req: ['lu_photonic'], does: 'Golden honeycomb lattices that hold their floating colonies together.' },
    { human: 'aerostat', st: 1, req: ['lu_lattice'] },
    { human: 'floatships', st: 1, req: ['lu_storm'] },
    { id: 'lu_sail', name: 'Light-reflector Sail', st: 2, req: ['lu_photonic', 'lu_lattice'], does: 'A lattice of Lumen pushed into space by the light of another. They need no lasers and no help: only each other.' },
  ] },
  { race: 'stoneborn', name: 'Stoneborn', icon: '🪨', techs: [
    { id: 'st_diamond', name: 'Pressure-grown Diamond', st: 0, req: [], does: 'Diamond tools grown under the crushing pressure of their world.' },
    { id: 'st_tectonic', name: 'Tectonic Engineering', st: 1, req: ['st_diamond'], does: 'They read and steer the slow movements of the crust.' },
    { human: 'massdriver', st: 1, req: ['st_diamond'] },
    { human: 'quietmine', st: 3, req: [] },
    { id: 'st_throw', name: 'The Long Throw', st: 2, req: ['massdriver', 'st_tectonic'], does: 'They throw themselves into space from a rail in the deep, aimed so that the pull of planets and stars bends the path to where they want to go.' },
    { id: 'st_quake', name: 'Quake-making', st: 2, req: ['st_tectonic'], does: 'They can calm an earthquake, or start one: under an enemy city if they must.' },
  ] },
  { race: 'mycelari', name: 'Mycelari', icon: '🍄', techs: [
    { id: 'my_decay', name: 'Total Decay', st: 0, req: [], does: 'It can break down anything, even plastic and metal ore.' },
    { id: 'my_medicine', name: 'Fungal Medicines', st: 0, req: [], does: 'Cures grown to order, for any living thing it has tasted.' },
    { human: 'grown', st: 1, req: ['my_decay'] },
    { id: 'my_spores', name: 'Seed Pods', st: 2, req: ['grown', 'my_medicine'], does: 'Spore pods thrown into space that wake on a dead world and turn it green over centuries.' },
  ] },
  { race: 'thalassi', name: 'Thalassi', icon: '🐙', techs: [
    { id: 'th_sound', name: 'Sound-maps', st: 0, req: [], does: 'They "see" by sound: their whole world mapped in echoes.' },
    { id: 'th_bio', name: 'Grown Tools', st: 0, req: [], does: 'No fire burns under the ice, so they grew their tools instead of forging them.' },
    { id: 'th_math', name: 'Echo Mathematics', st: 1, req: ['th_sound'], does: 'Brilliant mathematics grown out of the sound-maps.' },
    { human: 'watersuit', st: 1, req: ['th_bio'] },
    { human: 'tidelock', st: 1, req: ['th_bio', 'th_sound'] },
    { id: 'th_ships', name: 'Ocean-ships', st: 2, req: ['watersuit', 'th_math'], does: 'Ships that carry a piece of their ocean with them: their way to the stars.' },
  ] },
  { race: 'skaari', name: 'Skaari', icon: '🦅', techs: [
    { human: 'bluedsteel', st: 0, req: [] },
    { human: 'raillance', st: 1, req: ['bluedsteel'] },
    { id: 'sk_corvette', name: 'Raider Corvettes', st: 1, req: ['bluedsteel'], does: 'Fast ships that are all engine and gun.' },
    { id: 'sk_pods', name: 'Boarding Pods', st: 2, req: ['sk_corvette', 'raillance'], does: 'Pods that punch into a station or ship and put warriors aboard.' },
  ] },
  { race: 'arbiters', name: 'Arbiters', icon: '⚖️', techs: [
    { id: 'ar_cage', name: 'Force Cages', st: 0, req: [], does: 'Fields strong enough to hold what nothing else can.' },
    { human: 'blackhole', st: 1, req: ['ar_cage'] },
    { id: 'ar_vault', name: 'Gravity Chest and Vault', st: 1, req: ['ar_cage'], does: 'A gravity chest with a force cage inside: it can hold almost anything.' },
    { id: 'ar_beam', name: 'The Green Beam', st: 1, req: ['ar_cage'], does: 'The beam that leaves a scar glowing like lava; you have seen it before.' },
    { id: 'ar_dread', name: 'Dreadnoughts', st: 2, req: ['ar_beam', 'blackhole'], does: 'The great warships of galactic law.' },
    { id: 'ar_stellar', name: 'Star Engineering', st: 2, req: ['blackhole'], does: 'Engineering on the scale of whole stars.' },
  ] },
  { race: 'remnant', name: 'Remnant', icon: '🤖', techs: [
    { id: 're_copy', name: 'Self-copying Machines', st: 0, req: [], does: 'Machines that build more of themselves from whatever rock they find.' },
    { human: 'assembly', st: 1, req: ['re_copy'] },
    { id: 're_code', name: 'Infiltration Code', st: 1, req: ['re_copy'], does: 'Code that can talk its way into other machines (your C.A.I.S. too).' },
    { id: 're_hive', name: 'Belt Hives', st: 2, req: ['assembly', 're_code'], does: 'Factories in any asteroid belt, spreading from star to star, still working for makers who died a million years ago.' },
  ] },
  { race: 'choir', name: 'Choir', icon: '🎶', techs: [
    { id: 'ch_song', name: 'Radio Song', st: 0, req: [], does: 'Their way of talking: song in radio, heard across the system.' },
    { id: 'ch_field', name: 'Field Weaving', st: 0, req: [], does: 'Control of the magnetic fields of their star.' },
    { human: 'flarechannel', st: 1, req: ['ch_field'] },
    { id: 'ch_flare', name: 'Flares on Purpose', st: 2, req: ['flarechannel', 'ch_song'], does: 'They make their star throw out a burst of energy, where they choose.' },
  ] },
  { race: 'archive', name: 'Archive', icon: '📚', techs: [
    { id: 'ax_shells', name: 'Computing Shells', st: 0, req: [], does: 'Shells of computers round their star, using its light: a Matrioshka brain.' },
    { id: 'ax_sims', name: 'Simulated Worlds', st: 1, req: ['ax_shells'], does: 'Whole worlds simulated inside the shells, where their extinct people still live.' },
    { id: 'ax_predict', name: 'Prediction', st: 1, req: ['ax_shells'], does: 'They foresee a great deal of what others will do.' },
    { human: 'mindupload', st: 2, req: ['ax_sims'] },
    { id: 'ax_gift', name: 'Knowledge Gifts', st: 1, req: ['ax_shells'], does: 'Whole technologies handed over at once, to those they judge worthy.' },
    { human: 'gift_grammar', st: 2, req: ['ax_gift'] },
    { human: 'gift_foresight', st: 2, req: ['ax_gift'] },
    { human: 'gift_cold', st: 2, req: ['ax_gift'] },
    { human: 'gift_routes', st: 2, req: ['ax_gift'] },
    { human: 'gift_library', st: 2, req: ['ax_gift'] },
    { human: 'gift_weather', st: 2, req: ['ax_gift'] },
    { human: 'gift_sleep', st: 2, req: ['ax_gift'] },
  ] },
];

// Ability trees (owner, 2026-12-01): the four monsters have one instead of a tech tree; the Choir, Lumen, Mycelari and
// Remnant have one as well as their tech tree. Abilities come with growth: each creature (or colony, hive, web, swarm)
// unlocks them as it grows through its stages, and how strong each one is depends on that individual's own age. Refined in techs/refined.js (2026-12-23).
const ABILITY_TREES = [
  { race: 'kraal', name: 'Kraal Swarm', icon: '🐜', monster: true, stages: ['Brood', 'Hive', 'Queen-hive'],
    growth: 'A hive grows from a brood dropped by a hive-asteroid to a queen-hive in about an hour of game time; an older hive sprays stronger acid and spawns faster.',
    abil: [
      { id: 'kr_strip', name: 'Strip the Land', st: 0, req: [], does: 'Workers by the thousand strip the land bare behind the army: farms and forests there are gone.' },
      { id: 'kr_acid', name: 'Acid Spray', st: 0, req: [], does: 'Soldiers spray acid that eats through walls and armour.' },
      { id: 'kr_tunnel', name: 'Tunnelling', st: 1, req: ['kr_acid'], does: 'They dig under walls and come up behind them.' },
      { id: 'kr_mound', name: 'Spawning Mounds', st: 1, req: ['kr_strip'], does: 'Mounds pop up in land they hold and pour out more of them.' },
      { id: 'kr_mind', name: 'One Mind', st: 2, req: ['kr_mound'], does: 'The whole hive moves as one: feints, flanking attacks, and a rush where your line is thinnest.' },
      { id: 'kr_rock', name: 'Hive-asteroid', st: 2, req: ['kr_tunnel', 'kr_mound'], does: 'A grown queen-hive hollows an asteroid and pushes it towards another world: the next invasion.' },
    ] },
  { race: 'leviathan', name: 'Void Leviathans', icon: '🐋', monster: true, stages: ['Calf', 'Grazer', 'Ancient'],
    growth: 'A calf grows over thousands of years; in the game one meets them at any age, and an older one smells metal from further away and bites harder.',
    abil: [
      { id: 'lv_smell', name: 'Metal Sense', st: 0, req: [], does: 'It smells metal and engine heat from far away: a ring on the system map shows how far.' },
      { id: 'lv_graze', name: 'Belt Grazing', st: 0, req: [], does: 'It grazes metal-rich asteroids; a belt it feeds on is left half eaten.' },
      { id: 'lv_maw', name: 'Steel-cutting Maw', st: 1, req: ['lv_graze'], does: 'Its maw cuts through rock and steel: stations and docking stations are food.' },
      { id: 'lv_sail', name: 'Starlight Sails', st: 1, req: ['lv_smell'], does: 'Its ridged fins spread as sails to catch starlight and cross between stars.' },
      { id: 'lv_hunt', name: 'Engine Hunter', st: 2, req: ['lv_maw', 'lv_smell'], does: 'An ancient one hunts rockets in flight by their engine heat.' },
      { id: 'lv_pod', name: 'The Pod', st: 2, req: ['lv_sail'], does: 'It calls others: a pod of leviathans arrives at a rich system.' },
    ] },
  { race: 'gravemaw', name: 'Gravemaw', icon: '🕳️', monster: true, stages: ['Hatchling', 'Hunter', 'Elder'],
    growth: 'A hatchling grows into an elder over years of game time; an older Gravemaw hears from further away and has more eating tentacles.',
    abil: [
      { id: 'gm_fingers', name: 'Listening-fingers', st: 0, req: [], does: 'Pale jointed fingers poke up through the ground round its hunting ground and feel every footstep; they show a day before it strikes.' },
      { id: 'gm_tunnel', name: 'Tunnel Web', st: 0, req: [], does: 'Kilometres of tunnels under a whole region.' },
      { id: 'gm_strike', name: 'Strike from Below', st: 1, req: ['gm_fingers'], does: 'An eating tentacle bursts up under whatever made the noise and drags it down: a hauler, a squad, a building.' },
      { id: 'gm_arms', name: 'More Maws', st: 1, req: ['gm_strike'], does: 'Three eating tentacles, then up to five, striking in different places.' },
      { id: 'gm_swallow', name: 'Swallow a Mine', st: 2, req: ['gm_arms', 'gm_tunnel'], does: 'An elder takes a whole busy mine at once: the ground opens and it is gone.' },
      { id: 'gm_eggs', name: 'Egg Sacs', st: 2, req: ['gm_tunnel'], does: 'Egg sacs in the dark below: a nest means more of them next year.' },
    ] },
  { race: 'bloom', name: 'Bloom', icon: '🦠', monster: true, stages: ['Spore', 'Film', 'Planet-bloom'],
    growth: 'A patch grows from a few spores to a film over a region, then a whole world; an older patch spreads faster and dissolves more.',
    abil: [
      { id: 'bl_stow', name: 'Stowaway Spores', st: 0, req: [], does: 'Spores ride your own rockets and land with the cargo.' },
      { id: 'bl_creep', name: 'Creeping Film', st: 0, req: [], does: 'A red film creeps over the tiles, a field a day.' },
      { id: 'bl_dissolve', name: 'Dissolve', st: 1, req: ['bl_creep'], does: 'It dissolves anything alive under it: crops, forests, people.' },
      { id: 'bl_heat', name: 'Heat Surge', st: 1, req: ['bl_creep'], does: 'It spreads much faster in heat: hot worlds and summers.' },
      { id: 'bl_tower', name: 'Fruiting Towers', st: 2, req: ['bl_dissolve'], does: 'Towers throw spores into the wind: new patches appear far away downwind.' },
      { id: 'bl_meteor', name: 'Meteor Seeding', st: 2, req: ['bl_tower', 'bl_stow'], does: 'A world it has finished with throws spores into space on meteorites.' },
    ] },
  { race: 'choir', name: 'Choir', icon: '🎶', stages: ['Strand', 'Chorus', 'Great Song'],
    growth: 'Each strand copies itself and grows more complex; the older the chorus, the stronger its flares and gifts.',
    abil: [
      { id: 'cha_copy', name: 'Self-copying Strands', st: 0, req: [], does: 'Strands of charged dust copy themselves and pass on their shape.' },
      { id: 'cha_sense', name: 'Field Sense', st: 0, req: [], does: 'They feel every ship and swarm near their star through its magnetism.' },
      { id: 'cha_gift', name: 'Gift of Light', st: 1, req: ['cha_copy'], does: 'If they like you, a burst of extra power for your Dyson swarm.' },
      { id: 'cha_burn', name: 'Burn the Swarm', st: 1, req: ['cha_sense'], does: 'A lash of fire that burns out satellites and parts of a Dyson swarm.' },
      { id: 'cha_mind', name: 'One Slow Mind', st: 2, req: ['cha_gift', 'cha_burn'], does: 'The whole chorus thinks as one: it can be talked to, once you understand its song.' },
    ] },
  { race: 'lumen', name: 'Lumen', icon: '🏮', stages: ['Bud', 'Colony', 'Reef'],
    growth: 'A bud grows into a colony and colonies join into a reef over centuries; an older reef shines brighter and knows more.',
    abil: [
      { id: 'lua_float', name: 'Float Bladders', st: 0, req: [], does: 'Bladders of hydrogen hold them up in the clouds.' },
      { id: 'lua_speak', name: 'Light Speech', st: 0, req: [], does: 'They speak in rings of coloured light pulsing out from the bell.' },
      { id: 'lua_glare', name: 'Glare-swarm', st: 1, req: ['lua_speak'], does: 'Only after an attack, focused flashes can blind or destroy the aggressor. A Static Veil disrupts missiles while decoys cover a retreat into deep clouds.' },
      { id: 'lua_drift', name: 'Drift-pods', st: 1, req: ['lua_float'], does: 'Strings of float bladders carry goods on the wind.' },
      { id: 'lua_teach', name: 'Reef Teaching', st: 2, req: ['lua_glare', 'lua_drift'], does: 'A grown reef teaches physics: new technologies for a friend.' },
    ] },
  { race: 'mycelari', name: 'Mycelari', icon: '🍄', stages: ['Threads', 'Web', 'Continent'],
    growth: 'The web spreads under the ground over centuries; the older the web, the faster it spreads and the more it can do at once.',
    abil: [
      { id: 'mya_spread', name: 'Spreading Web', st: 0, req: [], does: 'Pale threads spread slowly along the ground: their land on the map is a web, not a block of colour.' },
      { id: 'mya_speaker', name: 'Grow a Speaker', st: 1, req: ['mya_spread'], does: 'A giant mushroom grown to meet you and talk through its glowing gills.' },
      { id: 'mya_mines', name: 'Puffball Mines', st: 1, req: ['mya_spread'], does: 'Buried spore bombs that burst when stepped on.' },
      { id: 'mya_guard', name: 'Sporeguard', st: 2, req: ['mya_mines'], does: 'Tall caps that cough clouds of poison spores at intruders.' },
      { id: 'mya_overgrow', name: 'Overgrow', st: 2, req: ['mya_speaker'], does: 'If offended, it quietly overgrows a colony of yours.' },
    ] },
  { race: 'remnant', name: 'Remnant', icon: '🤖', stages: ['Probe', 'Swarm', 'Foundry-mind'],
    growth: 'A single probe copies itself into a swarm, and a swarm builds a foundry-mind; an older swarm is bigger and harder to stop.',
    abil: [
      { id: 'rea_repair', name: 'Self-repair', st: 0, req: [], does: 'Black spider-probes mend themselves from whatever they find.' },
      { id: 'rea_strip', name: 'Grey Stripping', st: 0, req: [], does: 'Where it lands, the land is cut into neat grey squares, spreading in straight lines.' },
      { id: 'rea_relay', name: 'Relay Spires', st: 1, req: ['rea_repair'], does: 'Spires keep every probe in touch with the whole.' },
      { id: 'rea_convert', name: 'Converters', st: 1, req: ['rea_strip'], does: 'Crawlers that eat hills and turn them into parts.' },
      { id: 'rea_offer', name: 'Offer Upgrades', st: 2, req: ['rea_relay'], does: 'It talks to your C.A.I.S. and offers it upgrades.' },
      { id: 'rea_take', name: 'Take Over', st: 2, req: ['rea_offer', 'rea_convert'], does: 'Or it tries to take your C.A.I.S. over.' },
    ] },
];

if (typeof module !== 'undefined') module.exports = { ERAS, BRANCHES, DESIGN_BRANCH, DESIGN_BRANCH_OF, DESIGN_IS_GAME, DESIGN_GONE, TIER_ERA, ALIEN_ERA, IDEAS, ALIEN_STAGES, ALIEN_TREES, ABILITY_TREES };
