'use strict';
// Game Trial · js/30-tutorial.js · The tutorial.
// Part 30 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the tutorial: a guided tour, step by step ----------
// Offered whenever a new world starts (and to the second player when they join). Each step is a card (a picture,
// a few plain and slightly silly sentences) and, where it helps, a glowing ring around the real button or spot on the
// map it's talking about. Next, Back, and Skip tutorial (which asks first) on every step. The core tour covers the
// early game; at its end you're offered the Advanced part. The 📖 Tutorial button in the ☰ menu (1.55) starts it again from
// step 1. In single player the game is paused while the tutorial is open; in multiplayer it keeps running.
// =====================================================================================================
const TUT = { on: false, part: 'core', i: 0, asking: false };
const tutPic = (...names) => names.map(n => SVG[n] ? `<img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(SVG[n])}" alt="">` : '').join('');
const tutHome = () => { const C = activeCountry(); const S = C && nearestSettlement(C, C.lx, C.ly); return S ? tileCenter(S.i) : C ? [C.lx, C.ly] : null; };
const tutLook = (p, z) => { if (!p) return; stopFollow(); cam.anim = { x0: cam.x, y0: cam.y, z0: cam.zoom, x1: p[0], y1: p[1] + (ch * 0.2) / z, z1: z, t: 0 }; };   // the spot sits in the upper part of the screen, clear of the card
const TUT_STEPS = {
  core: [
    { title: 'Welcome, Your Majesty', pic: ['settle1', 'person', 'farm'], first: true,
      text: `This is your realm: one small settlement, a handful of people, and big dreams. Want a quick tour? It's short, and mostly painless.`,
      cam: () => tutLook(tutHome(), 16) },
    { title: 'Getting around', pic: ['tree', 'rock'],
      text: say('<b>Drag</b> to move the map. <b>Scroll</b> to zoom in and out. The top-right corner says how close you are (Map, Region, Town, Detail).', '<b>Drag one finger</b> to move the map. <b>Pinch</b> to zoom in and out. The top-right corner says how close you are (Map, Region, Town, Detail).'),
      el: '#val-view' },
    { title: 'Your territory', pic: ['settle1'],
      text: `The land inside the coloured border is yours. Everything starts at your settlement: people live near it, and goods end up there. Treat it nicely.`,
      map: () => tutHome(), cam: () => tutLook(tutHome(), 14) },
    { title: 'Growing your border', pic: ['person'],
      text: `${say('Click', 'Tap')} just past your border: some of your people walk out and claim the land. No buttons needed! <b>Send per tap</b> in the <b>Command</b> menu decides how many go. More land = more room for people.`,
      el: '#btn-cmd' },
    { title: 'People', pic: ['person', 'house'],
      text: `This bar shows your people and your limit. The limit comes from your land, but only land within 12 tiles of a settlement counts (grass holds the most, mountains and ice hardly any). People regrow by themselves, fastest when you're about half full. So spend them, they'll be back.`,
      el: '#people' },
    { title: 'Food', pic: ['farm', 'fishhut', 'food'],
      text: `Your people, haulers and soldiers share one food supply. Build <b>farms</b> on the plains or <b>fisheries</b> beside water. If the stores run dry, nobody new is born and hungry people wander off. Nobody likes a hungry kingdom.`,
      el: '#val-wheat' },
    { title: 'Your stock', pic: ['tree', 'rock', 'ore'],
      text: `Up here: how much wood, stone, iron, food and gold you have, and how fast it's coming in (the green numbers). With more than one territory, the small numbers underneath are the one you're looking at.`,
      el: '#topbar' },
    { title: 'Building', pic: ['farm', 'cabin', 'camp'],
      text: `Open <b>Build</b>, pick something, ${say('click', 'tap')} where it should go, then <b>Confirm</b>. Builders show up, hammer away, and it's done. Start with a <b>farm</b> or two: see "Food".`,
      el: '#btn-build' },
    { title: 'Collecting resources', pic: ['cabin', 'lumberjack', 'camp', 'miner'],
      text: `A <b>Logger's cabin</b> goes in a forest, a <b>Miner's camp</b> on stone, iron or gold. They fill up with goods, and your haulers carry them home. Put them close to a settlement or a road: walking is slow.`,
      el: '#btn-build' },
    { title: 'Settlements', pic: ['settle1', 'house2', 'house3'],
      text: `A new <b>settlement</b> unlocks the land around it, so your people limit goes up. Settlements are joined by roads automatically, and haulers love roads.`,
      el: '#btn-build' },
    { title: 'Haulers', pic: ['porter', 'handcart', 'horse', 'truck'],
      text: `Porters carry everything: from your settlement to building sites, and from cabins and camps back home. Each one carries only so much, so big jobs take several trips. ${say('Click', 'Tap')} a settlement to <b>buy more</b> or <b>upgrade</b> them (one model at a time: handcarts, horses, carriages... trucks). Better haulers stick to the roads.`,
      map: () => { const v = game.cars.find(v => countryAt(tileAt(v.x, v.y)) === activeCountry()) || game.cars[0]; return v ? [v.x, v.y] : tutHome(); }, cam: () => tutLook(tutHome(), 20) },
    { title: 'More porters', pic: ['settle1', 'porter', 'porter'],
      text: `Need more porters? ${say('Click', 'Tap')} your <b>settlement</b> (the town in the middle of your land). Its card has <b>Buy 1 porter</b> (the price of one is right on the button), <b>Upgrade all</b> for better haulers, and <b>Request porter</b> to call one over from another settlement. Trading lives behind the gold in the top bar.`,
      map: () => { const C = activeCountry(), S = C && nearestSettlement(C, C.lx, C.ly); return S ? tileCenter(S.i) : tutHome(); }, cam: () => tutLook(tutHome(), 22) },
    { title: 'Research', pic: ['research', 'gear'],
      text: `Your scientists pick what to invent next by themselves. Open <b>Build</b> and ${say('click', 'tap')} the research box at the top to see the <b>tech tree</b>. Want to be the boss? Switch it from <b>🤖 Auto</b> to <b>✋ I choose</b>, ${say('click', 'tap')} a circle, then <b>Research this</b> (up to three more can wait in line; once one has started it can't be swapped). New tech unlocks buildings, better haulers, soldiers and much more. To get past the middle ages you'll need a <b>university</b> (just one, and it eats gold and wheat).`,
      el: '#rb-label' },
    { title: 'Power', pic: ['burner', 'bolt'],
      text: `A settlement holds its first 170 people for free. Past that, the extra room only works with power: build a <b>Steam plant</b> once you've researched it. No power, no big city.`,
      el: '#val-power' },
    { title: 'Soldiers', pic: ['base', 'soldier', 'fort'],
      text: `Research <b>Warrior Code</b> to build <b>military bases</b>, which train troops. Forts (later) defend your border on their own. To attack a nation you're at war with, ${say('click', 'tap')} its land and pick <b>⚔ Attack</b> (declare war first in its panel). While the battle lasts, each ${say('click', 'tap')} attacks again. <b>Send per tap</b> sets how many go. Be brave, not reckless.`,
      el: '#btn-cmd' },
    { title: 'Neighbours', pic: ['person', 'goldI'],
      text: `Other nations share your world, each with a king who remembers what you do for him and to him. ${say('Click', 'Tap')} their land to open their panel: ask for peace, sign treaties, trade, or form alliances. A courier carries your message: you can watch it walk (or sail) there with a ✉ over it, and their answer comes when it's back. Once you have a computer (or Radio), messages arrive at once and they answer in a few seconds. The answer is yes, no, or a counter-offer you can accept, reject or counter back, and each proposal shows how likely a yes is. To buy and sell, tap your <b>gold</b>: pick a good, slide how much, then <b>Buy</b> or <b>Sell</b>. A buy can repeat every time you run low, and <b>Sell what won't fit</b> turns full stores into gold. Prices follow supply and demand.`,
      cam: () => { const C = activeCountry(), n = game.nations.filter(n => n.alive).sort((p, q) => Math.hypot(p.lx - C.lx, p.ly - C.ly) - Math.hypot(q.lx - C.lx, q.ly - C.ly))[0]; if (n) tutLook([n.lx, n.ly], 6); },
      map: () => { const C = activeCountry(), n = game.nations.filter(n => n.alive).sort((p, q) => Math.hypot(p.lx - C.lx, p.ly - C.ly) - Math.hypot(q.lx - C.lx, q.ly - C.ly))[0]; return n ? [n.lx, n.ly] : null; } },
    { title: "That's the basics!", pic: ['settle1', 'house3', 'rocket'], last: true,
      text: `You now know enough to build a realm (and probably to lose one). There's an <b>Advanced</b> part about new territories, ports, moving troops, the central computer and space. Want it now? You can always come back: the 📖 Tutorial in the ☰ menu starts the tour again.`,
      cam: () => tutLook(tutHome(), 14) },
  ],
  adv: [
    { title: 'New territories', pic: ['settle1', 'boat'],
      text: `<b>Command → Expedition</b> sends people off to found a brand-new territory somewhere else, even across the sea. Each territory has its own people, stock and limit. ${say('Click', 'Tap')} one to look after it.`,
      el: '#btn-cmd' },
    { title: 'Sending goods between territories', pic: ['porter', 'port', 'sailboat', 'porter'],
      text: `Short of something? Your nearest territory can send it. Over land, haulers walk it over. Across water you need a <b>port</b> (or rail station, or airport) at both ends: haulers carry the goods to the quay, a boat takes them across, and the other side's haulers bring them in. No ports, no deliveries. Porters do not swim.` },
    { title: 'Boats, trains and planes', pic: ['port', 'station', 'airport'],
      text: `Build two ports (stations, airports) and they're linked: buy a boat (train, plane) at either one. They keep a timetable, but wait a few seconds for goods that are on the way. Upgrade them like haulers.` },
    { title: 'Moving troops', pic: ['fort', 'soldier', 'boat'],
      text: `${say('Click', 'Tap')} a base or fort, then <b>⋯</b> in its corner and <b>Transfer troops</b> to move them to another territory. Over water they march to the port and take a boat. Modern mechanised troops can cross on their own if no boat is free: slowly, and a bit green.` },
    { title: 'Seasons, weather and disasters', pic: ['granary', 'farm'],
      text: `The badge at the top shows the season (the top and bottom halves of the world have opposite ones). Winter starves the cold north of wheat, snow slows haulers and frozen ports stop old boats: fill a <b>granary</b> before it comes. Storms, quakes, floods, fires and meteors can damage buildings: your haulers bring a little stone and wood to mend them. ${say('Click', 'Tap')} the badge for the forecast.`,
      el: '#season' },
    { title: 'Busy roads and upkeep', pic: ['truck', 'food'],
      text: `Too many haulers on one road and they slow down; a road that stays jammed gets a second lane (it costs stone). Haulers and soldiers have upkeep: food for people and horses, oil for trucks, power for electric ones.` },
    { title: 'The central computer', pic: ['computer', 'computerAI', 'datacenter'],
      text: `Later on, a <b>central computer</b> speeds up research and saves power. Upgrade it far enough and it becomes an AI that can run things for you: building, trade, war, even reshaping roads. Data centers and power make it smarter. Keep an eye on it.` },
    { title: 'Missiles and walls', pic: ['silo', 'mortar', 'fort'],
      text: `Cannons and machine guns fire by themselves. Missile silos and bombers you aim: <b>Command → 🎯 Strike</b>. With Masonry you can build walls between two fortresses (${say('click', 'tap')} a fortress and choose <b>Build a wall</b>). Walls stop haulers too: they go through the fortresses, so think where your roads run.` },
    { title: 'Space', pic: ['rocketfab', 'rocket', 'pad'],
      text: `Far up the research tree: launch pads, rockets and colonies on the Moon and beyond. Every rocket job is a <b>mission</b>: add them on a launch pad's card with <b>Build…</b> (space stations, megaprojects) and <b>Colony ship…</b>. Each pad shows the mission it's working on (green) and its next one (yellow); the rest wait in a queue all your pads on that world share. Drag them to change the order. Rockets come from a <b>rocket factory</b>, by themselves, as the missions need them.` },
    { title: 'Reusable rockets', pic: ['pad', 'shuttle', 'lpad'],
      text: `They come back to fly again. Once you have them, supply missions appear by themselves (marked AUTO) whenever one of your worlds or space stations is short of something another can spare, and they fly them, always full. In <b>Colony ship…</b> you can also send a <b>big settler ship</b>: it uses up a reusable rocket but lands with a big load of goods you choose. The factory stops making them once there are enough.` },
    { title: 'Playing with a friend', pic: ['person', 'person'],
      text: `<b>New map → Multiplayer</b>: one of you taps <b>Host a game</b> and gets a code; the other taps <b>Join a game</b> and types it. <b>Rivals</b>: you each run your own realm, as neighbours (friendly or not). <b>Co-op</b>: you run one empire together.` },
    { title: 'All done!', pic: ['rocket', 'settle1'], last: true,
      text: `That's everything. Go forth and rule wisely (or at least loudly). The 📖 Tutorial in the ☰ menu brings this tour back any time.` },
  ],
};
function tutStart(part = 'core', i = 0) {
  objEnd();                                        // (2026-12-17) the tutorial shows every button: the first goals end, all open
  if (cutLater(() => tutStart(part, i))) return;
  TUT.on = true; TUT.part = part; TUT.i = i; TUT.asking = false;
  toggleBuildMenu(false); toggleCmdMenu(false, true); showBuildingCard(null);
  tutShow();
}
function tutEnd() {
  TUT.on = false; TUT.asking = false;
  $('tut').hidden = true; $('tut-hl').hidden = true;
}
function tutShow() {
  const steps = TUT_STEPS[TUT.part], S = steps[TUT.i], box = $('tut');
  if (S.cam) S.cam();
  const n = steps.length, part = TUT.part === 'adv' ? 'Advanced · ' : '';
  let btns;
  if (TUT.asking) btns = `<span class="tut-ask">Skip the tutorial?</span><button data-t="noskip">Keep going</button><button data-t="skip" class="go">Yes, skip</button>`;
  else if (S.first) btns = `<button data-t="skipnow">No thanks</button><button data-t="next" class="go">Start the tour</button>`;
  else if (S.last && TUT.part === 'core') btns = `<button data-t="back">Back</button><button data-t="end">Finish</button><button data-t="adv" class="go">Advanced part</button>`;
  else if (S.last) btns = `<button data-t="back">Back</button><button data-t="end" class="go">Finish</button>`;
  else btns = `<button data-t="back"${TUT.i ? '' : ' disabled'}>Back</button><button data-t="next" class="go">Next</button>`;
  box.innerHTML = `<div class="tut-pic">${tutPic(...(S.pic || []))}</div>
    <div class="tut-title">${S.title}</div><div class="tut-text">${S.text}</div>
    <div class="tut-foot"><span class="tut-n">${part}${TUT.i + 1} / ${n}</span>${S.first || S.last || TUT.asking ? '' : '<button data-t="ask" class="tut-skip">Skip tutorial</button>'}</div>
    <div class="tut-btns">${btns}</div>`;
  box.hidden = false;
  box.querySelectorAll('button[data-t]').forEach(b => b.onclick = e => { e.stopPropagation(); tutAct(b.dataset.t); });
  tutFrame();
}
function tutAct(t) {
  const steps = TUT_STEPS[TUT.part];
  if (t === 'next') { if (TUT.i < steps.length - 1) TUT.i++; }
  else if (t === 'back') { if (TUT.i > 0) TUT.i--; else if (TUT.part === 'adv') { TUT.part = 'core'; TUT.i = TUT_STEPS.core.length - 1; } }
  else if (t === 'ask') TUT.asking = true;
  else if (t === 'noskip') TUT.asking = false;
  else if (t === 'skip' || t === 'skipnow') { tutEnd(); toast('Tutorial skipped. The 📖 Tutorial in the ☰ menu brings it back.'); return; }
  else if (t === 'adv') { TUT.part = 'adv'; TUT.i = 0; }
  else if (t === 'end') { tutEnd(); toast('Have fun! The 📖 Tutorial in the ☰ menu brings the tour back.'); return; }
  tutShow();
}
// every frame: the ring around what the step is about, and the card out of its way
function tutFrame() {
  if (!TUT.on) return;
  const S = TUT_STEPS[TUT.part][TUT.i], hl = $('tut-hl'), box = $('tut');
  let r = null;
  if (S.el) { const el = document.querySelector(S.el); if (el) { const b = el.getBoundingClientRect(); if (b.width && b.height) r = { x: b.left - 6, y: b.top - 6, w: b.width + 12, h: b.height + 12 }; } }
  else if (S.map) { const p = S.map(); if (p) { const [sx, sy] = toScreen(p[0], p[1]), d = clamp(cam.zoom * 2.2, 46, 120); r = { x: sx - d / 2, y: sy - d / 2, w: d, h: d, round: true }; } }
  if (r) { Object.assign(hl.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', borderRadius: r.round ? '50%' : '12px' }); hl.hidden = false; }
  else hl.hidden = true;
  // the card goes to the half of the screen away from the ring
  const low = r && (S.map ? r.y + r.h / 2 > innerHeight * 0.62 : r.y + r.h / 2 > innerHeight / 2);
  box.classList.toggle('top', !!low); box.classList.toggle('bottom', !low);
  if (r) {                                         // a short screen: if the card still lies over the ring, it takes whichever side covers it less
    const over = () => { const b = box.getBoundingClientRect(); return Math.max(0, Math.min(b.bottom, r.y + r.h) - Math.max(b.top, r.y)); };
    const a = over();
    if (a > 4) { box.classList.toggle('top', !low); box.classList.toggle('bottom', !!low); if (over() >= a) { box.classList.toggle('top', !!low); box.classList.toggle('bottom', !low); } }
  }
}
