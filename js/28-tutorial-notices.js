'use strict';
// Game Trial · js/28-tutorial-notices.js · The tutorial; notifications, toasts and questions (notify, toast, showModal).
// Part 28 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the tutorial: a guided tour, step by step ----------
// Offered whenever a new world starts (and to the second player when they join). Each step is a card (a picture,
// a few plain and slightly silly sentences) and, where it helps, a glowing ring around the real button or spot on the
// map it's talking about. Next, Back, and Skip tutorial (which asks first) on every step. The core tour covers the
// early game; at its end you're offered the Advanced part. The 📖 button in the Command panel starts it again from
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
      text: `Open <b>Command</b>, pick <b>Expand</b>, then ${say('click', 'tap')} just past your border: some of your people walk out and claim the land. The <b>People per click</b> buttons decide how many go. More land = more room for people.`,
      el: '#btn-cmd' },
    { title: 'People', pic: ['person', 'house'],
      text: `This bar shows your people and your limit. The limit comes from your land, but only land within 12 tiles of a settlement counts (grass holds the most, mountains and ice hardly any). People regrow by themselves, fastest when you're about half full. So spend them, they'll be back.`,
      el: '#people' },
    { title: 'Food', pic: ['farm', 'wheat'],
      text: `Everyone eats wheat, and so do your haulers and soldiers. <b>Farms</b> grow it. If the stores run dry, nobody new is born and hungry people wander off. Nobody likes a hungry kingdom.`,
      el: '#val-wheat' },
    { title: 'Your stock', pic: ['tree', 'rock', 'ore'],
      text: `Up here: how much wood, stone, iron, wheat and gold you have, and how fast it's coming in (the green numbers). With more than one territory, the small numbers underneath are the one you're looking at.`,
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
      text: `Need more porters? ${say('Click', 'Tap')} your <b>settlement</b> (the town in the middle of your land). Its card has <b>Buy porter</b>, and <b>Upgrade</b> for better haulers. That's also where you find <b>Trade</b> (also behind the gold in the top bar), and <b>Request porter</b> to call one over from another settlement.`,
      map: () => { const C = activeCountry(), S = C && nearestSettlement(C, C.lx, C.ly); return S ? tileCenter(S.i) : tutHome(); }, cam: () => tutLook(tutHome(), 22) },
    { title: 'Research', pic: ['research', 'gear'],
      text: `Your people invent things all by themselves as they grow. The <b>Build</b> button shows what they're working on. Open it to see what's next. New tech unlocks buildings, better haulers, soldiers and much more. To get past the middle ages you'll need a <b>university</b> (just one, and it eats gold and wheat).`,
      el: '#rb-label' },
    { title: 'Power', pic: ['burner', 'bolt'],
      text: `A settlement holds its first 170 people for free. Past that, the extra room only works with power: build a <b>Steam plant</b> once you've researched it. No power, no big city.`,
      el: '#val-power' },
    { title: 'Soldiers', pic: ['base', 'soldier', 'fort'],
      text: `Research <b>Warrior Code</b> to build <b>military bases</b>, which train troops. Forts (later) defend your border on their own. To attack, open <b>Command</b>, pick <b>Attack</b>, and ${say('click', 'tap')} a nation's land. <b>Troops per attack</b> sets how many go. Be brave, not reckless.`,
      el: '#btn-cmd' },
    { title: 'Neighbours', pic: ['person', 'goldI'],
      text: `Other nations share your world. ${say('Click', 'Tap')} their land (in Expand) to open their panel: ask for peace, sign treaties, trade, or form alliances. A courier carries your message: you can watch it walk (or sail) there with a ✉ over it, and their answer comes when it's back. Once you have a computer (or Radio), messages arrive at once and they answer in a few seconds. The answer stays until you tap it: yes, no, or a counter-offer you can accept, reject or counter back. To buy and sell, tap your <b>gold</b>: pick a nation or Everyone, what you want and what you give. Prices follow supply and demand, and a <b>standing order</b> sends goods whenever you run low.`,
      cam: () => { const C = activeCountry(), n = game.nations.filter(n => n.alive).sort((p, q) => Math.hypot(p.lx - C.lx, p.ly - C.ly) - Math.hypot(q.lx - C.lx, q.ly - C.ly))[0]; if (n) tutLook([n.lx, n.ly], 6); },
      map: () => { const C = activeCountry(), n = game.nations.filter(n => n.alive).sort((p, q) => Math.hypot(p.lx - C.lx, p.ly - C.ly) - Math.hypot(q.lx - C.lx, q.ly - C.ly))[0]; return n ? [n.lx, n.ly] : null; } },
    { title: "That's the basics!", pic: ['settle1', 'house3', 'rocket'], last: true,
      text: `You now know enough to build a realm (and probably to lose one). There's an <b>Advanced</b> part about new territories, ports, moving troops, the central computer and space. Want it now? You can always come back: the 📖 book in the Command panel starts the tour again.`,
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
      text: `${say('Click', 'Tap')} a base or fort and choose <b>Transfer troops</b> to move them to another territory. Over water they march to the port and take a boat. Modern mechanised troops can cross on their own if no boat is free: slowly, and a bit green.` },
    { title: 'Seasons, weather and disasters', pic: ['granary', 'farm'],
      text: `The badge at the top shows the season (the top and bottom halves of the world have opposite ones). Winter starves the cold north of wheat, snow slows haulers and frozen ports stop old boats: fill a <b>granary</b> before it comes. Storms, quakes, floods, fires and meteors can damage buildings: your haulers bring a little stone and wood to mend them. ${say('Click', 'Tap')} the badge for the forecast.`,
      el: '#season' },
    { title: 'Busy roads and upkeep', pic: ['truck', 'wheat'],
      text: `Too many haulers on one road and they slow down; a road that stays jammed gets a second lane (it costs stone). Haulers and soldiers have upkeep: wheat for people and horses, oil for trucks, power for electric ones.` },
    { title: 'The central computer', pic: ['computer', 'computerAI', 'datacenter'],
      text: `Later on, a <b>central computer</b> speeds up research and saves power. Upgrade it far enough and it becomes an AI that can run things for you: building, trade, war, even reshaping roads. Data centers and power make it smarter. Keep an eye on it.` },
    { title: 'Missiles and walls', pic: ['silo', 'mortar', 'fort'],
      text: `Cannons and machine guns fire by themselves. Missile silos you aim: <b>Command → Fire</b>. With Masonry you can build walls between two fortresses (${say('click', 'tap')} a fortress and choose <b>Build a wall</b>). Walls stop haulers too: they go through the fortresses, so think where your roads run.` },
    { title: 'Space', pic: ['rocketfab', 'rocket', 'pad'],
      text: `Far up the research tree: launch pads, rockets and colonies on the Moon and beyond. Every rocket job is a <b>mission</b>: add them on a launch pad's card with <b>Build…</b> (space stations, megaprojects) and <b>Colony ship…</b>. Each pad shows the mission it's working on (green) and its next one (yellow); the rest wait in a queue all your pads on that world share. Drag them to change the order. Rockets come from a <b>rocket factory</b>, by themselves, as the missions need them.` },
    { title: 'Reusable rockets', pic: ['pad', 'shuttle', 'lpad'],
      text: `They come back to fly again. Once you have them, supply missions appear by themselves (marked AUTO) whenever one of your worlds or space stations is short of something another can spare, and they fly them, always full. In <b>Colony ship…</b> you can also send a <b>big settler ship</b>: it uses up a reusable rocket but lands with a big load of goods you choose. The factory stops making them once there are enough.` },
    { title: 'Playing with a friend', pic: ['person', 'person'],
      text: `<b>New map → Multiplayer</b>: one of you taps <b>Host a game</b> and gets a code; the other taps <b>Join a game</b> and types it. <b>Rivals</b>: you each run your own realm, as neighbours (friendly or not). <b>Co-op</b>: you run one empire together.` },
    { title: 'All done!', pic: ['rocket', 'settle1'], last: true,
      text: `That's everything. Go forth and rule wisely (or at least loudly). The 📖 book in the Command panel brings this tour back any time.` },
  ],
};
function tutStart(part = 'core', i = 0) {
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
  else if (t === 'skip' || t === 'skipnow') { tutEnd(); toast('Tutorial skipped. The 📖 book in the Command panel brings it back.'); return; }
  else if (t === 'adv') { TUT.part = 'adv'; TUT.i = 0; }
  else if (t === 'end') { tutEnd(); toast('Have fun! The 📖 book in the Command panel brings the tour back.'); return; }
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

// ---------- notifications and questions ----------
// News fades after NOTE_LIFE seconds; an answer (stay) waits for a tap; an offer (buttons) waits up to 30 s for an answer.
// The same news again while it still shows (same title) updates that card and starts its clock again, instead of a
// second card or a flicker of cards pushing each other out; the very same news that went away under NOTE_QUIET seconds
// ago isn't shown again (only logged). (AI's numbers)
const NOTE_LIFE = 9, NOTE_QUIET = 15, NOTE_NEWS = 3, NOTE_STAY = 4;
const noteSeen = new Map();                         // title + body -> when it last went away (real time, ms)
function noteGone(el) {
  if (!el.isConnected) return;
  clearTimeout(el._t); el.remove();
  if (el._key) noteSeen.set(el._key, Date.now());
}
function noteFade(el, sec) {
  clearTimeout(el._t); el.classList.remove('fade');
  el._t = setTimeout(() => { el.classList.add('fade'); el._t = setTimeout(() => noteGone(el), 600); }, sec * 1000);
}
function notify(title, body, buttons = null, onExpire = null, onClick = null, stay = false) {
  const box = $('notes');
  if (!box) return;
  const el = document.createElement('div');
  el.className = buttons ? 'note offer' : stay ? 'note stay' : 'note news';
  el.innerHTML = `<div class="nt">${title}</div><div class="nb">${body}</div>`;
  if (buttons) {                                   // an offer: it stays until you answer (or it expires)
    const row = document.createElement('div');
    row.className = 'nbtns';
    for (const b of buttons) {
      const x = document.createElement('button');
      x.textContent = b.label; if (b.cls) x.className = b.cls;
      x.onclick = e => { e.stopPropagation(); if (!el.isConnected) return; clearTimeout(el._t); el.remove(); b.act(); };
      row.appendChild(x);
    }
    el.appendChild(row);
    box.prepend(el);
    el._t = setTimeout(() => { if (el.isConnected) { el.remove(); if (onExpire) onExpire(); } }, 30000);
    return;
  }
  const key = title + '\u0001' + body;
  // the same news is already showing: bring it to the top with the new words, and start its clock again
  const same = [...box.children].find(x => !x.classList.contains('offer') && x._title === title && x.classList.contains('stay') === !!stay);
  if (same) {
    same.querySelector('.nb').innerHTML = body; same._key = key; same._onClick = onClick;
    same.style.cursor = onClick ? 'pointer' : '';
    if (box.firstChild !== same) box.prepend(same);
    if (!stay) noteFade(same, NOTE_LIFE); else same.classList.remove('fade');
    return;
  }
  const gone = noteSeen.get(key);
  if (!stay && gone && Date.now() - gone < NOTE_QUIET * 1000) return;   // just went away: not again so soon
  if (MP.role === 'host' && MP.conn && !mpRival()) mpSend({ t: 'note', title, body });   // co-op: your friend sees the news too
  el._title = title; el._key = key; el._onClick = onClick;
  el.addEventListener('click', () => { const f = el._onClick; noteGone(el); if (f) f(); });
  if (onClick) el.style.cursor = 'pointer';
  box.prepend(el);
  // old news makes room for new; an offer waiting for your answer is never pushed out by news, nor an answer by news
  for (let plain = [...box.querySelectorAll('.note.news')]; plain.length > NOTE_NEWS;) noteGone(plain.pop());
  for (let st = [...box.querySelectorAll('.note.stay')]; st.length > NOTE_STAY;) noteGone(st.pop());
  if (!stay) noteFade(el, NOTE_LIFE);
  game.notes.push({ t: game.time, title, body });
  if (game.notes.length > 200) game.notes.splice(0, game.notes.length - 200);
}
let modalOpen = false;
function showModal(html, buttons) {
  $('md-text').innerHTML = html;
  const wrap = $('md-btns');
  wrap.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.textContent = b.label; if (b.cls) el.className = b.cls; el.disabled = !!b.off;
    el.addEventListener('click', () => { closeModal(); b.act(); });
    wrap.appendChild(el);
  }
  $('modal').classList.add('show'); modalOpen = true;
}
function closeModal() {
  $('modal').classList.remove('show'); modalOpen = false;
  // multiplayer: the waiting room (or the join screen) stays up until both players are in
  setTimeout(() => { if (modalOpen) return; if (MP.waiting) mpWaitingRoom(); else if (mpGuest() && !MP.joined) mpJoinScreen(); }, 0);
}

function setPct(p) {
  game.sendPct = p;
  document.querySelectorAll('#pct-buttons .pbtn').forEach(el => el.classList.toggle('on', +el.dataset.p === p));
}
function setTroopPct(p) {
  game.troopPct = p;
  document.querySelectorAll('#troop-buttons .pbtn').forEach(el => el.classList.toggle('on', +el.dataset.p === p));
}

let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

const fmtCap = cap => cap >= 10000 ? (cap / 1000).toFixed(1) + 'k' : fmtNum(cap);
function updateHud() {
  colonyHint();
  $('dpad').classList.toggle('show', !!(game.driving || game.flying) && TOUCH);
  $('dp-settle').textContent = game.flying ? (game.flying.engine ? 'Cut engine' : 'Engine') : 'Settle';
  $('dp-park').textContent = game.flying ? 'Let go' : 'Park';
  flightHud(); navHud();
  if (cardOf !== -1 && $('bcard').classList.contains('show') && game.time - (game.cardAt || 0) > 0.5) refreshCard();
  // on a phone, an open sheet hides the plain notifications (offers waiting for an answer stay)
  document.body.classList.toggle('sheet-open', TOUCH && (buildOpen || cmdOpen || $('bcard').classList.contains('show')));
  const C = activeCountry();
  if (!C) { $('val-view').textContent = WORLD ? WORLDS[WORLD].short + (game.colonyPick ? ' · pick a landing site' : '') : $('val-view').textContent; return; }   // game over, or a world you haven't landed on
  const live = game.countries.filter(c => c.alive);
  $('topbar').classList.toggle('multi', live.length > 1);
  $('val-country').textContent = C.full;
  const fk = C.id + domHex(C) + (C.sign || '');
  if (fk !== flagKey) { flagKey = fk; const fl = document.querySelector('#topbar .flag'); fl.innerHTML = flagSVG(C); fl.classList.add('drawn'); }
  $('country-count').textContent = live.length > 1 ? `${live.indexOf(C) + 1} of ${live.length}` : '';
  // the general inventory: every domain's stock added up (each domain's own stock shows when you point at it)
  const tot = resBox(), rate = resBox(), cap = resBox(), inc = resBox();
  let gold = 0, eat = 0, hungry = false;
  for (const c of live) {
    for (const r of RESOURCES) { tot[r] += Math.max(0, c.res[r]); rate[r] += c.rates[r] || 0; cap[r] += c.store ? c.store[r] : CFG.storage[r].base; }
    gold += c.goldRate || 0; eat += c.eat || 0; hungry = hungry || c.hungry;
  }
  for (const L of game.links) for (const V of L.ships) if (V.cargo) for (const r of RESOURCES) inc[r] += V.cargo[r] || 0;
  // with more than one territory: the selected (or zoomed-in) territory's own stock, small, under each total
  let here = null;
  if (live.length > 1) {                           // zoomed in: the territory you're looking at; zoomed out: the one selected
    const [wx, wy] = toWorld(cw / 2, ch / 2), t = tileAt(wx, wy);
    here = (cam.zoom >= CFG.cityZoom && owner[t] && countryAt(t)) || C;
  }
  $('res-oil').hidden = !oilKnown();
  $('res-uranium').hidden = !uraniumKnown();
  for (const r of RESOURCES) {
    if (!$('val-' + r) || !$('rate-' + r)) continue;
    const f = game.debug ? 1 : clamp(tot[r] / cap[r], 0, 1);
    $('val-' + r).innerHTML = (game.debug ? '∞' : fmtNum(tot[r]) + `<span class="capn"> / ${fmtCap(cap[r])}</span>`) +
      (inc[r] >= 1 ? `<span class="incoming" title="on its way between your domains">+${fmtNum(inc[r])}</span>` : '') +
      (here ? `<div class="terrn" title="${here.full}'s own stock">${here.short}: ${game.debug ? '∞' : fmtNum(Math.max(0, here.res[r]))}</div>` : '') +
      `<div class="store"><div style="width:${(f * 100).toFixed(0)}%;background:${f >= 0.999 ? '#f2c14e' : { wood: '#56963f', stone: '#9aa1a8', iron: '#bd7b56', oil: '#59616b', wheat: '#e0bc4e', uranium: '#7ee05a', gold: '#f2c14e' }[r]}"></div></div>`;
    const el = $('rate-' + r), v = rate[r];
    el.textContent = `${v < 0 ? '' : '+'}${v.toFixed(Math.abs(v) < 1 && v !== 0 ? 2 : 1)}/s`;
    el.classList.toggle('zero', Math.abs(v) < 0.05);
    el.classList.toggle('neg', v < -0.05);
  }
  $('rate-wheat').textContent = (rate.wheat < 0 ? '' : '+') + rate.wheat.toFixed(2) + '/s' + (hungry ? ' HUNGRY' : '');
  const gb = goldBoost();
  $('res-gold').title = `Gold: trade with the nations (tap), to rush buildings, hire troops and in diplomacy. Your treasury also speeds research by ${fmtNum(gb.research * 60)} a minute, training by ${Math.round(gb.train * 100)}%, and makes your troops ${Math.round(gb.power * 100)}% stronger.`;
  const noOil = live.some(c => c.noOil);
  $('rate-oil').textContent += noOil ? ' OUT' : '';
  const M = C.mw, short = M.need > 0 && C.sat < 0.999;
  $('val-power').textContent = M.need || M.max ? `${fmtNum(M.need)} / ${fmtNum(M.max)} MW` : '-';

  // silicon, cobalt and chips: one box, once you know electronics
  $('res-tech').hidden = !techKnown();
  if (techKnown()) $('val-tech').innerHTML = ['silicon', 'cobalt', 'chips'].map(r => `<span title="${r}">${SVG[RES_ICON[r]].replace('width="64" height="64"', 'width="13" height="13"')}${game.debug ? '∞' : fmtNum(Math.max(0, tot[r] || 0))}</span>`).join(' ');
  $('val-power').classList.toggle('short', short);
  $('rate-power').textContent = short ? `${Math.round(C.sat * 100)}%` : M.need ? 'OK' : '';
  const bc = (C.res.batteries || 0) * BATTERY.store;   // batteries: how full, beside the label
  if (bc > 0) $('rate-power').textContent += ` 🔋${Math.round((C.charge || 0) / bc * 100)}%`;
  $('rate-power').classList.toggle('neg', short);
  $('val-terr').textContent = (game.ownedCount / game.landTiles * 100).toFixed(1) + '%';
  $('val-time').textContent = fmtTime(game.time);
  $('save-note').textContent = game.savedAt != null && game.time - game.savedAt < 2.5 ? 'SAVED' : '';
  $('val-view').textContent = WORLD ? WORLDS[WORLD].short + (game.colonyPick ? ' · pick a landing site' : '') : cam.follow ? (mapStage === 3 ? 'Solar system' : LOCK[cam.follow].short)
    : cam.zoom < orbitZoom() * 0.6 ? 'Solar' : cam.zoom >= CFG.detailZoom ? 'Detail' : cam.zoom >= CFG.cityZoom ? 'Region'
    : cam.zoom > fitZoom() * 0.8 ? 'Map' : 'Orbit';
  // people (in the domain you're viewing), its troops in green below
  const cinc = incomingTo(C);
  $('people-lbl').textContent = live.length > 1 ? `PEOPLE · ${C.short.toUpperCase()} · EMPIRE ${fmtNum(game.population)}` : 'PEOPLE';
  $('val-people').textContent = `${fmtNum(C.people)} / ${fmtNum(C.cap)}`;
  const du = unitsIn(C), tu = totalUnits();
  $('val-units').textContent = tu >= 1 || isUnlocked('base') ? `⚔ ${fmtNum(du)} ${unitStats().type.name}${live.length > 1 && tu - du >= 1 ? ` · ${fmtNum(tu)} in all` : ''}` : '';
  $('people-fill').style.width = (C.cap ? clamp(C.people / C.cap, 0, 1) * 100 : 0) + '%';
  if (game.debug) { if (!$('people-rate').querySelector('.dbg-off')) $('people-rate').innerHTML = '<button class="dbg-off">Creative mode ON · tap to switch off</button>'; } else $('people-rate').innerHTML = (cinc.people >= 1 ? `<span class="incoming">+${fmtNum(cinc.people)} arriving</span> ` : '') +
    (C.hungry && C.growth < 0 ? `<span style="color:var(--bad)">Starving: ${C.growth.toFixed(1)}/s</span>`
      : C.hungry ? `<span style="color:var(--bad)">Not enough food to grow</span>`
      : C.growth > 0 ? `+${C.growth.toFixed(1)} / sec` : C.growth < 0 ? `<span style="color:var(--bad)">Overcrowded: ${C.growth.toFixed(1)} / sec</span>` : (C.people >= C.cap - 0.5 ? 'Full' : ''));
  const left = C.prod.wheat < (C.eat || 0) && C.res.wheat > 0 ? C.res.wheat / ((C.eat || 0) - C.prod.wheat) : Infinity;   // living off the stores
  $('bar-note').innerHTML = `fields feed ${fmtNum(C.foodCap || 0)}${(C.feedWheat || 0) >= 0.05 ? ` · upkeep ${(C.feedWheat).toFixed(1)}/s` : ''}${left < 600 ? ` <span style="color:${left < 60 ? 'var(--bad)' : '#f0a64a'}">· stores last ${left < 60 ? Math.round(left) + ' s' : Math.round(left / 60) + ' min'}</span>` : ''} · ${C.pw.workers ? `${fmtNum(Math.min(C.people, C.pw.workers))} at work` : 'nobody at work'}${C.staff < 0.999 ? ` (need ${C.pw.workers})` : ''}`;
  $('bar-note').classList.toggle('neg', C.staff < 0.999 || !!C.hungry);
  // research on the Build button
  const f = researchFrac(), t = game.research.cur && TECH[game.research.cur];
  $('rb-fill').style.width = (f * 100).toFixed(1) + '%';
  $('rb-label').textContent = t ? `${t.name} ${Math.floor(f * 100)}%` : Object.keys(TECH).every(id => game.research.done.has(id)) ? 'All researched' : game.research.blocked ? (game.research.hasUni ? 'University closed: research stopped' : 'Needs a university (Build menu)') : 'Research starting…';
  $('cmd-label').textContent = game.aiming ? 'Fire' : game.mode === 'build' ? 'Back' : { expand: 'Expand', attack: 'Attack', expedition: 'Expedition' }[game.cmd];
  $('send-n').textContent = `= ${sendFrom(C)} people`;
  const avail = garrisons().reduce((a, b) => a + Math.floor(b.units || 0), 0);
  $('troop-n').textContent = `= ${Math.floor(avail * game.troopPct / 100)} troops`;
  if (buildOpen) { $('research-box').innerHTML = researchHtml(); }
  if (cmdOpen) updateCmdMenu();
  if (game.ghost) updateConfirm();
  if (!game.driving && !game.flying) for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) if (TOUCH) keys.delete(k);
  document.body.style.setProperty('--bottom-h', $('bottom').offsetHeight + 'px');
  document.body.style.setProperty('--top-h', $('topbar').offsetHeight + 'px');
  updateHover();
}

function updateHover() {
  const tip = $('tooltip');
  if (mouse.in && !TOUCH) {
    const [wx, wy] = toWorld(mouse.x, mouse.y);
    const body = bodyUnder(wx, wy);
    if (body) {
      $('hover-info').textContent = body.info(wx, wy) + (cam.follow === body.id ? '' : ' · click to lock on');
      tip.style.display = 'none';
      return;
    }
    if (worldLockable() && overWorld(wx, wy)) {
      $('hover-info').textContent = 'Your world · click to lock on';
      tip.style.display = 'none';
      return;
    }
  }
  const t = mouse.in ? hoverTile() : null;
  if (!t) { $('hover-info').innerHTML = '&nbsp;'; tip.style.display = 'none'; return; }
  const b = biome[t.i];
  let info = BIOME_NAME[b];
  if (b === ICE) info += ' · the edge of the world';
  if (b === OCEAN && bridgeAt[t.i]) info += ' · bridge';
  if (isLand(t.i)) {
    const foe = nationAt(t.i);
    info += foe ? ` · ${foe.full} (${foe.pers.name}) · ${fmtNum(foe.people)} people · ${fmtNum(foe.units)} ${unitStats(foe.R).type.name} · ${foe.R.size} techs${foe.hostile ? ' · AT WAR' : ''}`
      : ` · ${tileCost(t.i)} people/tile`;
    if (hasDep(t.i)) info += ` · ${deposits[depositOf[t.i]].type === 'wheat' ? 'wheat field' : deposits[depositOf[t.i]].type}`;
    if (building[t.i] === BLD_CODE.settlement) {
      const sb = buildingAt(t.i), dark = owner[t.i] && sb.base > CFG.settlement.powerAbove && countryAt(t.i).sat < 0.999;
      info += ` · ${CFG.settlement.levels[settlementLevel(sb)].name} · holds ${Math.round(settlementCap(sb))} people from ${sb.tiles} tiles in reach${dark ? ' (short of power: could hold ' + Math.round(sb.base) + ')' : ''}${sb.dmg ? ` · damaged: ${Math.ceil(hpOf(sb) - sb.dmg)} of ${hpOf(sb)} hits left` : ''}`;
    } else if (building[t.i]) {
      const hb = buildingAt(t.i);
      info += ` · ${CFG.buildings[hb.type].name}`;
      if (hb.site) info += ` · under construction: needs ${Object.entries(hb.site.need).filter(([, v]) => v >= 0.5).map(([r, v]) => `${Math.ceil(v)} ${r}`).join(', ') || 'nothing more'}`;
      else if (hb.type === 'base' || hb.type === 'fort') info += ` · ${Math.floor(hb.units || 0)} / ${garrisonCap(hb)} units${hb.training ? ' · training' : ''}`;
      if (HARVESTS[hb.type] && hb.work) info += ` · works ${DEP_KINDS.filter(k => hb.work[k]).map(k => `${hb.work[k]} ${k} tiles`).join(', ') || 'nothing in reach'}`;
    }
    else if (hasDep(t.i) && owner[t.i] && (marksHere(), !isHarvested(t.i))) {
      const k = deposits[depositOf[t.i]].type;
      info += ` · nobody works this tile: put a ${k === 'forest' ? "logger's cabin" : k === 'oil' ? 'oil derrick' : k === 'wheat' ? 'farm' : "miner's camp"} within ${CFG.collectorReach} tiles`;
    }
    if (owner[t.i]) {                               // a domain's own (hidden) stock
      const c = countryAt(t.i);
      if (c) info += ` · ${c.full}: ${RESOURCES.filter(r => r !== 'oil' || oilKnown()).map(r => `${fmtNum(Math.max(0, c.res[r]))} ${r}`).join(', ')}`;
    }
  }
  $('hover-info').textContent = info;

  const placeTip = (html, bad) => {
    tip.innerHTML = html;
    tip.classList.toggle('bad', bad);
    tip.style.display = 'block';
    tip.style.left = Math.min(mouse.x + 18, cw - 290) + 'px';
    tip.style.top = Math.min(mouse.y + 18, ch - 120) + 'px';
  };
  if (TOUCH) { tip.style.display = 'none'; return; }
  if (game.aiming) {
    const { inR, ready } = pickWeapon(t.x, t.y), o = ready || inR[0], foe = nationAt(t.i), mine = countryAt(t.i);
    const cost = o ? Object.entries(o.Wp.cost).map(([r, n]) => `${n} ${r}`).join(' · ') : '';
    placeTip(`<div class="t">${o ? 'Fire a ' + o.Wp.name.toLowerCase() : 'Fire'}: click</div>
      <div class="${ready ? 'g' : 'r'}">${ready ? `${Math.round(o.d)} tiles from your ${CFG.buildings[o.b.type].name.toLowerCase()}` : o ? `Reloading: ${Math.ceil(o.b.ready - game.time)}s` : `Out of range (silos reach ${CFG.weapons.missile.range} tiles)`}</div>
      ${foe ? `<div class="d">Target: ${foe.full} · ${fmtNum(foe.people)} people${foe.hostile ? '' : ' · not at war with you yet'}</div>` : mine ? `<div class="r">That's your own land!</div>` : ''}
      ${o ? `<div class="d">Cost: ${cost} · blast radius ${o.Wp.radius}</div>` : ''}
      <div class="d">F or Esc to stop aiming</div>`, !ready);
    return;
  }
  if (game.mode === 'command' && !game.ghost) {
    const foe = nationAt(t.i);
    if (foe && (game.cmd === 'attack' || game.cmd === 'expand')) {
      const touch = !!frontWith(foe, t.x, t.y), them = unitStats(foe.R);
      placeTip(`<div class="t">${foe.full}</div><div class="d">${foe.pers.name} · ${fmtNum(foe.units)} ${them.type.name} · ${foe.R.size} techs${foe.hostile ? ' · <span class="r">at war</span>' : ''}</div>
        <div class="${touch ? 'g' : 'd'}">${touch ? (game.cmd === 'attack' ? 'Click to attack' : 'Click: attack, or stop at the border') : "Your border doesn't touch it here yet"}</div>`, false);
      return;
    }
  }
  tip.style.display = 'none';
}
const WEAPON_RING = { shell: 'rgba(255,170,70,0.9)', missile: 'rgba(255,122,107,0.85)' };
function drawMissiles(z) {
  // burnt ground where something landed, fading over time
  for (const sc of game.scorch) {
    const [sx, sy] = toScreen(sc.x, sc.y), r = Math.max(5, sc.R * z * 0.95);
    ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(22,18,16,${0.42 * (1 - sc.t)})`; ctx.fill();
  }
  // reload bars under every weapon that's reloading (yours and theirs)
  if (z >= CFG.cityZoom) for (const b of game.buildings) {      // how much more a damaged building can take
    if (!b.dmg) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i)), w = Math.max(22, z * 1.6), f = clamp(1 - b.dmg / hpOf(b), 0, 1), up = b.type === 'settlement' ? z * 1.7 : z * 0.95;
    ctx.fillStyle = 'rgba(20,26,37,0.9)'; ctx.fillRect(sx - w / 2 - 1, sy - up - 1, w + 2, 6);
    ctx.fillStyle = '#7a2a25'; ctx.fillRect(sx - w / 2, sy - up, w, 4);
    ctx.fillStyle = f > 0.5 ? '#7bd389' : '#f2c14e'; ctx.fillRect(sx - w / 2, sy - up, w * f, 4);
  }
  if (z >= CFG.cityZoom) for (const b of game.buildings) {
    if (!(CFG.buildings[b.type].weapon || CFG.buildings[b.type].defense) || (b.ready || 0) <= game.time || !b.rd) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i)), w = Math.max(20, z * 1.5), f = clamp(1 - (b.ready - game.time) / b.rd, 0, 1);
    ctx.fillStyle = 'rgba(20,26,37,0.9)'; ctx.fillRect(sx - w / 2 - 1, sy + z * 0.75 - 1, w + 2, 6);
    ctx.fillStyle = owner[b.i] ? '#7bd389' : '#ff7a6b'; ctx.fillRect(sx - w / 2, sy + z * 0.75, w * f, 4);
  }
  const lifted = (x, y, air, zz) => { const [sx, sy] = toScreen(x, y); return [sx, sy - (air ? Math.sin(Math.PI * air.e) * Math.max(26, air.dist * zz * air.arc) : 0)]; };
  for (const b of game.buildings) {                // a turret that's firing: flickering tracers and a muzzle flash
    if (b.type !== 'turret' || !b.aim || game.time - (b.fire || -9) > 0.12) continue;
    const [ax, ay] = toScreen(...tileCenter(b.i)), [bx, by] = toScreen(b.aim[0], b.aim[1]);
    for (let j = 0; j < 3; j++) {
      const jx = (Math.random() - 0.5) * z * 1.6, jy = (Math.random() - 0.5) * z * 1.6, f0 = Math.random() * 0.6, f1 = f0 + 0.25;
      ctx.beginPath(); ctx.moveTo(lerp(ax, bx + jx, f0), lerp(ay, by + jy, f0)); ctx.lineTo(lerp(ax, bx + jx, f1), lerp(ay, by + jy, f1));
      ctx.strokeStyle = 'rgba(255,236,150,0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(ax, ay, Math.max(3, z * 0.35), 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,220,120,0.9)'; ctx.fill();
  }
  for (const tr of game.tracers) {                 // an interceptor's streak up to where it met the shot
    const [ax, ay] = toScreen(tr.x0, tr.y0), [bx, by] = lifted(tr.x1, tr.y1, tr.air, z);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
    ctx.strokeStyle = `rgba(190,245,255,${0.9 * (1 - tr.t)})`; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${1 - tr.t})`; ctx.lineWidth = 1; ctx.stroke();
  }
  if (game.aiming) {
    for (const b of game.buildings) {              // their air defense: shots aimed inside these rings get knocked down
      if (b.type !== 'airdef' || !aiOf[b.i]) continue;
      const [sx, sy] = toScreen(...tileCenter(b.i));
      ctx.beginPath(); ctx.arc(sx, sy, CFG.airDefense.range * z, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(120,200,255,0.07)'; ctx.fill();
      ctx.setLineDash([3, 5]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(120,200,255,0.85)'; ctx.stroke(); ctx.setLineDash([]);
    }
    for (const b of silosOf()) {
      const [sx, sy] = toScreen(...tileCenter(b.i)), kind = CFG.buildings[b.type].weapon;
      ctx.beginPath(); ctx.arc(sx, sy, CFG.weapons[kind].range * z, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,122,107,0.05)'; ctx.fill();
      ctx.setLineDash(kind === 'shell' ? [4, 5] : [8, 6]); ctx.lineWidth = 2; ctx.strokeStyle = WEAPON_RING[kind]; ctx.stroke(); ctx.setLineDash([]);
    }
    const t = mouse.in ? hoverTile() : null;
    if (t) {
      const { inR, ready } = pickWeapon(t.x, t.y), o = ready || inR[0];
      const [sx, sy] = toScreen(t.x + 0.5, t.y + 0.5), r = Math.max(8, ((o ? o.Wp.radius : 1.5) + 0.5) * z);
      ctx.lineWidth = 2; ctx.strokeStyle = ready ? '#ff7a6b' : 'rgba(255,122,107,0.45)';
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - r - 6, sy); ctx.lineTo(sx + r + 6, sy); ctx.moveTo(sx, sy - r - 6); ctx.lineTo(sx, sy + r + 6); ctx.stroke();
    }
  }
  for (const m of game.missiles) {
    const Wp = CFG.weapons[m.w], dist = Math.hypot(m.x1 - m.x0, m.y1 - m.y0), lift = Math.max(26, dist * z * Wp.arc);
    const ground = e => toScreen(lerp(m.x0, m.x1, e), lerp(m.y0, m.y1, e));
    const at = e => { const [sx, sy] = ground(e); return [sx, sy - Math.sin(Math.PI * e) * lift]; };   // a ballistic arc, lifted towards the top of the screen
    const big = m.w === 'missile', k = clamp(z / 9, 0.75, 2.4) * (big ? 1 : 0.8);
    const [hx, hy] = at(m.t), [px, py] = at(Math.max(0, m.t - 0.02)), ang = Math.atan2(hy - py, hx - px);
    // where it will land, and its shadow racing along the ground
    const [tx, ty] = toScreen(m.x1, m.y1);
    ctx.lineWidth = 1.5; ctx.strokeStyle = m.ai >= 0 ? 'rgba(255,90,70,0.95)' : 'rgba(255,122,107,0.7)';
    ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(tx, ty, Math.max(7, Wp.radius * z), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const [gx, gy] = ground(m.t);
    ctx.beginPath(); ctx.ellipse(gx, gy, 5 * k, 2.5 * k, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
    // smoke trail: puffs left along the arc, older ones bigger and fainter
    const puffs = big ? 22 : 9, span = big ? 0.5 : 0.22;
    for (let j = 1; j <= puffs; j++) {
      const e = m.t - j / puffs * span;
      if (e < 0) break;
      const [qx, qy] = at(e), age = j / puffs;
      ctx.beginPath(); ctx.arc(qx + Math.sin(j * 2.3 + m.x0) * 2 * k * age, qy, (1.6 + age * (big ? 5 : 2.5)) * k, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${big ? '225,225,225' : '150,150,150'},${0.5 * (1 - age)})`; ctx.fill();
    }
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang); ctx.scale(k, k);
    if (big) {
      const fl = 7 + Math.random() * 6;               // the flame flickers
      ctx.beginPath(); ctx.moveTo(-8, -2.6); ctx.lineTo(-8 - fl, 0); ctx.lineTo(-8, 2.6); ctx.closePath(); ctx.fillStyle = '#ff9a3c'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, -1.4); ctx.lineTo(-8 - fl * 0.55, 0); ctx.lineTo(-8, 1.4); ctx.closePath(); ctx.fillStyle = '#fff3b0'; ctx.fill();
      ctx.fillStyle = '#59616b';                       // fins
      ctx.beginPath(); ctx.moveTo(-8, -2.4); ctx.lineTo(-10.5, -5.5); ctx.lineTo(-4.5, -2.4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, 2.4); ctx.lineTo(-10.5, 5.5); ctx.lineTo(-4.5, 2.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eef1f3'; ctx.fillRect(-8, -2.4, 13, 4.8);
      ctx.fillStyle = m.ai >= 0 ? game.nations[m.ai].hex : '#2f7de1'; ctx.fillRect(-3, -2.4, 3, 4.8);   // a band in its owner's colour
      ctx.beginPath(); ctx.moveTo(5, -2.4); ctx.quadraticCurveTo(10.5, -1.6, 11.5, 0); ctx.quadraticCurveTo(10.5, 1.6, 5, 2.4); ctx.closePath(); ctx.fillStyle = '#d64045'; ctx.fill();
      ctx.strokeStyle = 'rgba(30,36,44,0.7)'; ctx.lineWidth = 0.6; ctx.strokeRect(-8, -2.4, 13, 4.8);
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fillStyle = '#2b3038'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(1, -0.9, 1.8, 0.9, 0, 0, Math.PI * 2); ctx.fillStyle = '#8d969e'; ctx.fill();
    }
    ctx.restore();
  }
  // explosions: a flash, a fireball, a shockwave ring, sparks, then smoke that hangs and rises
  for (const b of game.blasts) {
    const [sx, sy] = lifted(b.x, b.y, b.air, z), r0 = Math.max(b.big ? 16 : 9, (b.R + 1) * z);
    const tf = Math.min(1, b.t * 2.2), ease = 1 - (1 - tf) * (1 - tf);     // the fire is over in under half the blast's life
    if (b.nuke) {                                  // a nuclear flash, and the mushroom cloud rising over it
      ctx.beginPath(); ctx.arc(sx, sy, r0 * (0.6 + b.t * 1.6), 0, Math.PI * 2); ctx.fillStyle = `rgba(255,250,220,${0.5 * (1 - b.t)})`; ctx.fill();
      const hgt = r0 * 1.6 * Math.min(1, b.t * 1.6), cap = r0 * 0.55 * (0.6 + b.t * 0.6);
      ctx.fillStyle = `rgba(120,96,80,${0.75 * (1 - b.t * 0.8)})`; ctx.fillRect(sx - cap * 0.18, sy - hgt, cap * 0.36, hgt);
      ctx.beginPath(); ctx.ellipse(sx, sy - hgt, cap, cap * 0.6, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(160,120,90,${0.8 * (1 - b.t * 0.8)})`; ctx.fill();
    }
    for (let j = 0; j < (b.big ? 7 : 4); j++) {                           // smoke
      const a = hash2(b.seed, j, 61) * Math.PI * 2, d = hash2(b.seed, j, 62) * r0 * 0.6;
      const qx = sx + Math.cos(a) * d * (0.5 + b.t), qy = sy + Math.sin(a) * d * 0.6 - b.t * r0 * (0.5 + hash2(b.seed, j, 63) * 0.5);
      ctx.beginPath(); ctx.arc(qx, qy, r0 * (0.22 + b.t * 0.35), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${60 + j * 9},${58 + j * 9},${58 + j * 9},${0.5 * Math.pow(1 - b.t, 1.4)})`; ctx.fill();
    }
    if (tf < 1) {
      const fr = r0 * (0.35 + 0.75 * ease), g = ctx.createRadialGradient(sx, sy, 0, sx, sy, fr);
      g.addColorStop(0, `rgba(255,250,220,${1 - tf})`);
      g.addColorStop(0.35, `rgba(255,170,50,${0.9 * (1 - tf)})`);
      g.addColorStop(0.75, `rgba(215,70,25,${0.6 * (1 - tf)})`);
      g.addColorStop(1, 'rgba(90,20,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, fr, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = 'round';
      for (let j = 0; j < (b.big ? 14 : 7); j++) {                         // sparks flying outward
        const a = hash2(b.seed, j, 64) * Math.PI * 2, v = 0.7 + hash2(b.seed, j, 65) * 0.9;
        const d0 = r0 * ease * v * 0.9, d1 = r0 * ease * v * 1.25;
        ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * d0, sy + Math.sin(a) * d0 * 0.8); ctx.lineTo(sx + Math.cos(a) * d1, sy + Math.sin(a) * d1 * 0.8);
        ctx.strokeStyle = `rgba(255,${200 + j * 3},120,${1 - tf})`; ctx.lineWidth = b.big ? 2.2 : 1.5; ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(sx, sy, r0 * (0.3 + 1.5 * ease), r0 * (0.3 + 1.5 * ease) * 0.8, 0, 0, Math.PI * 2);   // shockwave
      ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - tf)})`; ctx.lineWidth = (b.big ? 5 : 3) * (1 - tf) + 0.5; ctx.stroke();
    }
    if (b.t < 0.07) { ctx.beginPath(); ctx.arc(sx, sy, r0 * 1.3, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - b.t / 0.07)})`; ctx.fill(); }
  }
}

// the building you're placing: where it would go, what it would reach, and whether it can go there
function drawBuildPreview(z) {
  const g = game.ghost;
  if (g && g.type === 'bridge') {                  // the span you're planning, green if it can be built
    const end = g.i >= 0 ? g.i : mouse.in ? tileAtScreen(mouse.x, mouse.y) : -1;
    if (g.a >= 0) {
      const [sx, sy] = toScreen(...tileCenter(g.a));
      ctx.beginPath(); ctx.arc(sx, sy, Math.max(6, z * 0.6), 0, Math.PI * 2); ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 2; ctx.stroke();
      if (end >= 0 && end !== g.a) { const p = bridgePlan(g.a, end); if (p.b >= 0 || (p.tiles && p.tiles.length)) drawBridge(p.s, p.b >= 0 ? p.b : p.tiles[p.tiles.length - 1], z, p.why ? '#ff7a6b' : '#7bd389'); }
    }
    return;
  }
  if (!g || g.i < 0) return;
  const i = g.i, x = i % W, y = (i / W) | 0, type = g.type, def = CFG.buildings[type];
  const plan = planFor(i, type);
  const ok = !canBuild(i, type);
  if (plan && plan.routes) for (const r of plan.routes) strokeRoute(r.path, def.link === 'rail' ? 'rail' : def.link, z, true);
  if (type === 'settlement') drawReachPreview(i, z);
  if (HARVESTS[type]) drawHarvestPreview(i, type, z);
  if (def.farm) reachRing(i, '#e0bc4e', z, [4, 4], CFG.wheat.radius);
  if (type === 'mortar') reachRing(i, '#7bd389', z, [4, 5], CFG.weapons.shell.range * gunMult());
  if (type === 'turret') reachRing(i, '#7bd389', z, [4, 5], CFG.turret.range * gunMult());
  if (def.defense) {
    for (const b of game.buildings) if (b.type === 'airdef' && owner[b.i]) reachRing(b.i, 'rgba(255,255,255,0.3)', z, [3, 7], CFG.airDefense.range);
    reachRing(i, '#7bd389', z, [6, 5], CFG.airDefense.range);
  }
  const [sx, sy] = toScreen(x, y), s = Math.max(z, 10), off = (s - z) / 2;
  ctx.fillStyle = ok ? 'rgba(123,211,137,0.3)' : 'rgba(255,122,107,0.3)';
  ctx.fillRect(sx - off, sy - off, s, s);
  ctx.strokeStyle = ok ? '#7bd389' : '#ff7a6b'; ctx.lineWidth = 2;
  ctx.strokeRect(sx - off, sy - off, s, s);
  drawSprite(type, x + 0.5, y + 0.5, Math.max(z * 1.3, 26), 0.75);
  if (g.set) {                                     // a handle: drag it to move
    const [cx, cy] = toScreen(x + 0.5, y + 0.5), r = Math.max(22, z * 1.4);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(242,193,78,0.85)'; ctx.stroke(); ctx.setLineDash([]);
  }
}

// ======================================================================
// main loop
// ======================================================================
