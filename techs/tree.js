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

// Which branch each of the game's technologies sits in.
const GAME_BRANCH = {
  irrigation: 'econ', masonry: 'econ', mechanics: 'econ', steam: 'econ', petroleum: 'econ', refrigeration: 'econ',
  mechfarm: 'econ', batteries: 'econ', fission: 'econ',
  wheel: 'trans', sailing: 'trans', horses: 'trans', carriages: 'trans', shipbuilding: 'trans', caravans: 'trans',
  railways: 'trans', automobile: 'trans', flight: 'trans',
  warrior: 'mil', metallurgy: 'mil', gunpowder: 'mil', firearms: 'mil', armor: 'mil', rocketry: 'mil', nukes: 'mil',
  bombers: 'mil', ipbm: 'mil',
  printing: 'sci', electricity: 'sci', radio: 'sci', electronics: 'sci', computing: 'sci', mccs: 'sci', qca: 'sci',
  cais: 'sci',
  spaceflight: 'space', orbital: 'space', reusable: 'space', casimir: 'space', dyson: 'space',
  domes: 'live', terraform: 'live',
};

// Where the designed (yellow) technologies sit: by their section, with a few exceptions.
const DESIGN_BRANCH = { travel: 'space', survive: 'live', ideas: 'space', alien: 'alien', monster: 'mil' };
const DESIGN_BRANCH_OF = { fusion: 'econ', geothermal: 'econ', growlight: 'econ', deepcore: 'econ', terminator: 'live',
  adapted: 'live' };
// A designed technology that is the same thing as one of the game's: shown as the game's node (green), with the
// design's proposed additions in its card.
const DESIGN_IS_GAME = { bubbles: 'domes' };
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
  { id: 'meteorology', name: 'Meteorology', br: 'sci', era: 5, req: ['radio'], from: 'Weather and seasons',
    does: 'Weather forecasts: warnings of storms, droughts and hard winters a season ahead, so you can store wheat and keep boats in port.' },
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
  { id: 'orbitalwar', name: 'Orbital Warships', br: 'mil', era: 9, req: ['docking', 'ipbm'], from: 'Space fleets and orbital war',
    does: 'Warships in orbit: fight over docking stations and wormhole gates, blockade a whole world, bombard the ground.' },
  { id: 'xenoarch', name: 'Xenoarchaeology', br: 'sci', era: 10, req: ['lightsail', 'deepcore'], from: 'Precursor ruins; Anomalies and away missions',
    does: 'Dig sites at the ruins of a vanished people and away teams to strange signals: artefacts, short stories with choices, and a galaxy-wide mystery.' },
  { id: 'xenodiplo', name: 'Xenodiplomacy', br: 'soc', era: 10, req: ['xeno', 'radio'], from: 'A galactic council',
    does: 'A seat at the galactic council: vote on galactic laws (bans on planet-killers, trade rules) and on sanctions against whoever breaks them.' },
  { id: 'aistate', name: 'AI-run State', br: 'soc', era: 10, req: ['cais', 'technocracy'], from: 'Governments and laws',
    does: 'The C.A.I.S. governs: the whole realm runs at its best, but you give up some choices, and it may not always agree with you.' },
  { id: 'ringhab', name: 'Ring Habitat', br: 'space', era: 11, req: ['elevator', 'dyson'], from: 'New megastructures',
    does: 'A megaproject: a small ringworld round a star, a vast new land to settle.' },
  { id: 'stellarengine', name: 'Stellar Engine', br: 'space', era: 11, req: ['sunshade', 'dyson'], from: 'New megastructures',
    does: 'A megaproject: a mirror-and-sail engine that slowly moves a whole star system, away from a danger or towards a prize.' },
  { id: 'matrioshka', name: 'Matrioshka Brain', br: 'sci', era: 11, req: ['dyson', 'mindupload'], from: 'New megastructures',
    does: 'A megaproject: shells of computers round a star, using all its light; research and the C.A.I.S. beyond anything else.' },
  { id: 'transcend', name: 'Transcendence', br: 'soc', era: 11, req: ['mindupload', 'adapted'], from: 'Several victories',
    does: 'The last project of a science victory: a whole people uploaded, beyond the reach of any enemy. The game is won.' },
];

// The aliens' own trees (owner, 2026-12-01: "alien tech in their own separate trees that we can toggle to"), one per
// people or intelligence (monsters have no technology). Sections are the race's own stages (ALIEN_STAGES), not human
// eras. `human` = the id in techs/data.js of a technology humans can get from them (yellow; it also stands on the
// human tree, unconnected). Everything else is red: drawn from the approved alien designs (aliens.html), not refined.
const ALIEN_STAGES = ['Roots', 'Rise', 'Height'];
const ALIEN_TREES = [
  { race: 'velshari', name: "Vel'Shari", icon: '🪶', techs: [
    { id: 'vs_rings', name: 'Spinning Habitats', st: 0, req: [], does: 'Rings that spin to make gravity: their home since their water moon was ruined.' },
    { id: 'vs_crystal', name: 'Contract Crystals', st: 0, req: [], does: 'Deals written into crystal that can\'t be forged or changed; a broken deal turns its crystal dead grey and cracks it.' },
    { id: 'vs_fusion', name: 'Fusion Cargo Drives', st: 1, req: ['vs_rings'], does: 'Slow, heavy freighters that carry bulk goods between stars.' },
    { human: 'magsail', st: 1, req: ['vs_rings'] },
    { id: 'vs_caravan', name: 'Caravan-rings', st: 2, req: ['vs_fusion', 'magsail'], does: 'Whole cities kilometres across that travel from star to star, markets on the inner rim, freighters at the hub.' },
    { id: 'vs_broker', name: 'Galactic Brokerage', st: 2, req: ['vs_crystal', 'vs_caravan'], does: 'They carry messages between alien races and broker peace, for a fee; cheat them once and no ring deals with you again.' },
  ] },
  { race: 'lumen', name: 'Lumen', icon: '🏮', techs: [
    { id: 'lu_photonic', name: 'Photonic Thought', st: 0, req: [], does: 'Minds and machines that work with light, not metal: there is no metal and no fire in the clouds.' },
    { id: 'lu_storm', name: 'Storm Harvesting', st: 0, req: [], does: 'They catch lightning from the storms of their giant world for power.' },
    { id: 'lu_lattice', name: 'Honeycomb Lattices', st: 1, req: ['lu_photonic'], does: 'Golden honeycomb lattices that hold their floating colonies together.' },
    { human: 'floatships', st: 1, req: ['lu_storm'] },
    { id: 'lu_sail', name: 'Laser Light-sails', st: 2, req: ['lu_photonic', 'lu_storm'], does: 'Their only way off their world: light-sails pushed by great lasers, which they need help to build.' },
  ] },
  { race: 'stoneborn', name: 'Stoneborn', icon: '🪨', techs: [
    { id: 'st_diamond', name: 'Pressure-grown Diamond', st: 0, req: [], does: 'Diamond tools grown under the crushing pressure of their world.' },
    { id: 'st_tectonic', name: 'Tectonic Engineering', st: 1, req: ['st_diamond'], does: 'They read and steer the slow movements of the crust.' },
    { human: 'massdriver', st: 1, req: ['st_diamond'] },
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
    { id: 'th_ships', name: 'Ocean-ships', st: 2, req: ['watersuit', 'th_math'], does: 'Ships that carry a piece of their ocean with them: their way to the stars.' },
  ] },
  { race: 'skaari', name: 'Skaari', icon: '🦅', techs: [
    { id: 'sk_steel', name: 'Blued Steel', st: 0, req: [], does: 'Hard steel forged in their snowy mountains, for blades and hulls.' },
    { human: 'raillance', st: 1, req: ['sk_steel'] },
    { id: 'sk_corvette', name: 'Raider Corvettes', st: 1, req: ['sk_steel'], does: 'Fast ships that are all engine and gun.' },
    { id: 'sk_pods', name: 'Boarding Pods', st: 2, req: ['sk_corvette', 'raillance'], does: 'Pods that punch into a station or ship and put warriors aboard.' },
  ] },
  { race: 'arbiters', name: 'Arbiters', icon: '⚖️', techs: [
    { id: 'ar_cage', name: 'Force Cages', st: 0, req: [], does: 'Fields strong enough to hold what nothing else can.' },
    { human: 'blackhole', st: 1, req: ['ar_cage'] },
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
    { id: 'ax_gift', name: 'Knowledge Gifts', st: 2, req: ['ax_predict'], does: 'Whole technologies handed over at once, to those they judge worthy.' },
  ] },
];

if (typeof module !== 'undefined') module.exports = { ERAS, BRANCHES, GAME_BRANCH, DESIGN_BRANCH, DESIGN_BRANCH_OF, DESIGN_IS_GAME, TIER_ERA, ALIEN_ERA, IDEAS, ALIEN_STAGES, ALIEN_TREES };
