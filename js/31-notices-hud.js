'use strict';
// Game Trial · js/31-notices-hud.js · Notifications, toasts and questions (notify, toast, showModal); updating the top bar and bottom panel (updateHud).
// Part 31 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- notifications and questions ----------
// News shows for NOTE_LIFE seconds **while it is actually on screen** (on a phone only the top one shows, so the ones
// waiting behind it keep their time), then fades out over NOTE_FADE seconds (owner, 2026-12-06: 8 s, then a 4 s fade).
// An answer or reminder (stay) does the same after NOTE_STAY_LIFE seconds on screen (owner: everything but offers fades;
// 15 s); a tap still closes it at once. An offer (buttons) waits up to 30 s for an answer, as before.
// The same news again while it still shows (same title) updates that card and starts its clock again, instead of a
// second card or a flicker of cards pushing each other out; the very same news that went away under NOTE_QUIET seconds
// ago isn't shown again (only logged). (AI's numbers: NOTE_QUIET, NOTE_NEWS, NOTE_STAY)
const NOTE_LIFE = 8, NOTE_FADE = 4, NOTE_STAY_LIFE = 15, NOTE_QUIET = 15, NOTE_NEWS = 3, NOTE_STAY = 4;
// v97 (owner, 2026-12-07: "notifications should disappear quicker based on how (un)important they are: weather
// notifications fade away after 3-5 seconds. Stuff you need to respond to still stays longer"; warnings "a bit" shorter
// than the 12 s offered): a notice's kind sets its time on screen. weather 4 s, news 8 s, warn (disasters, warnings)
// 10 s, an answer (stay) 15 s; an offer (a real choice) still waits up to 30 s. A card whose only buttons just show
// you something ("Show me", NOTE_LOOK) is not a question: it fades like its kind, its button still works.
const NOTE_KIND = { weather: 4, news: NOTE_LIFE, warn: 10, stay: NOTE_STAY_LIFE };
const NOTE_LOOK = /^(Show me|Open their panel)$/;
const noteSeen = new Map();                         // title + body -> when it last went away (real time, ms)
function noteGone(el) {
  if (!el.isConnected) return;
  clearTimeout(el._t); el.remove();
  if (el._key) noteSeen.set(el._key, Date.now());
}
// (re)start a card's clock: it counts only while the card is on screen (noteClock)
function noteFade(el) { clearTimeout(el._t); el.classList.remove('fade'); el._seen = 0; el._fading = false; }
// every quarter second: each news or answer card that is visible gains time; past its life it fades, then goes
let noteLast = 0;
function noteClock() {
  const now = performance.now(), dt = noteLast ? Math.min(1, (now - noteLast) / 1000) : 0;
  noteLast = now;
  const box = $('notes');
  if (!box || document.hidden) return;
  for (const el of box.querySelectorAll('.note.news, .note.stay')) {
    if (el._fading || el.offsetParent === null) continue;   // hidden (behind the top card on a phone, or a sheet is open): its clock waits
    el._seen = (el._seen || 0) + dt;
    if (el._seen >= (NOTE_KIND[el._kind] || (el.classList.contains('stay') ? NOTE_STAY_LIFE : NOTE_LIFE))) {
      el._fading = true; el.classList.add('fade');
      el._t = setTimeout(() => noteGone(el), NOTE_FADE * 1000);
    }
  }
}
setInterval(noteClock, 250);
function notify(title, body, buttons = null, onExpire = null, onClick = null, stay = false, kind = null) {
  const box = $('notes');
  if (!box) return;
  if (SIMPLE && kind === 'weather') return;        // (2026-12-17) the simplified view: no weather news
  let look = null;                                 // "Show me" buttons only: not a question (v97)
  if (buttons && buttons.length && buttons.every(b => b.look || NOTE_LOOK.test(b.label))) { look = buttons; buttons = null; if (!kind) kind = stay ? 'warn' : 'news'; }
  if (kind === 'weather' || kind === 'warn') stay = true;   // kept among the answers, so a burst of news doesn't push them out
  const el = document.createElement('div');
  el.className = buttons ? 'note offer' : stay ? 'note stay' : 'note news';
  el._kind = kind || (stay ? 'stay' : 'news');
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
    same.querySelector('.nb').innerHTML = body; same._key = key; same._onClick = onClick; same._kind = el._kind;
    same.style.cursor = onClick ? 'pointer' : '';
    if (box.firstChild !== same) box.prepend(same);
    noteFade(same);
    return;
  }
  const gone = noteSeen.get(key);
  if (!stay && gone && Date.now() - gone < NOTE_QUIET * 1000) return;   // just went away: not again so soon
  if (MP.role === 'host' && MP.conn && !mpRival()) mpSend({ t: 'note', title, body, k: el._kind });   // co-op: your friend sees the news too
  el._title = title; el._key = key; el._onClick = onClick;
  el.addEventListener('click', () => { const f = el._onClick; noteGone(el); if (f) f(); });
  if (onClick) el.style.cursor = 'pointer';
  if (look) {                                      // its buttons only show you something
    const row = document.createElement('div'); row.className = 'nbtns';
    for (const b of look) { const x = document.createElement('button'); x.textContent = b.label; if (b.cls) x.className = b.cls; x.onclick = e => { e.stopPropagation(); noteGone(el); b.act(); }; row.appendChild(x); }
    el.appendChild(row);
  }
  box.prepend(el);
  // old news makes room for new; an offer waiting for your answer is never pushed out by news, nor an answer by news
  for (let plain = [...box.querySelectorAll('.note.news')]; plain.length > NOTE_NEWS;) noteGone(plain.pop());
  for (let st = [...box.querySelectorAll('.note.stay')]; st.length > NOTE_STAY;) noteGone(st.pop());
  noteFade(el);
  game.notes.push({ t: game.time, title, body });
  if (game.notes.length > 200) game.notes.splice(0, game.notes.length - 200);
}
let modalOpen = false;
function showModal(html, buttons) {
  $('md-text').innerHTML = html;
  $('md-text').parentNode.classList.toggle('win-box', /win-small/.test(html));
  const wrap = $('md-btns');
  wrap.innerHTML = '';
  for (const b of buttons) {
    const el = document.createElement('button');
    el.textContent = b.label; if (b.html) { el.innerHTML = b.html; el.classList.add('vs-act'); } if (b.cls) el.className = b.cls; el.disabled = !!b.off;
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

// (2026-12-16, owner: "fine, put it in the menu") the event log: wars, raids, conquests and lost territories, newest
// first, each with a Go that flies the camera there. Kept with the game (the last EVLOG_MAX).
const EVLOG_MAX = 60;
function evLog(icon, text, x, y, w) {
  if (!game.evlog) game.evlog = [];
  try { chronEvent(icon, text, x, y, w); } catch (e) { console.warn('chronicle', e); }   // (1.82) and the chronicle
  game.evlog.unshift({ t: Math.round(game.time), ic: icon, s: text, x: x == null || !isFinite(x) ? null : Math.round(x), y: y == null || !isFinite(y) ? null : Math.round(y), w: w == null ? WORLD : w });
  if (game.evlog.length > EVLOG_MAX) game.evlog.length = EVLOG_MAX;
  game.evNew = (game.evNew || 0) + 1;
}
// where a nation is, roughly (the middle of its land)
const evAt = n => n && n.tiles ? [n.sx / n.tiles, n.sy / n.tiles] : [n && n.lx, n && n.ly];
function evGo(e) {
  if (e.x == null) return;
  if ((e.w || 0) !== WORLD) viewWorld(e.w || 0);
  cam.anim = null; cam.x = e.x + 0.5; cam.y = e.y + 0.5; cam.zoom = Math.max(cam.zoom, 4);
}
function showEventLog() {
  game.evNew = 0;
  const L = game.evlog || [], ago = t => { const s = Math.max(0, game.time - t); return s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : `${Math.floor(s / 3600)} h ${Math.floor(s / 60) % 60} min ago`; };
  const rows = L.length ? L.map((e, k) => `<div class="ev-row"><span class="ev-ic">${e.ic}</span><div class="ev-s">${e.s}<div class="ev-t">${ago(e.t)}</div></div>${e.x != null ? `<button class="ev-go" data-k="${k}">Go</button>` : ''}</div>`).join('')
    : '<p class="muted">Nothing yet: wars, raids, conquests and lost territories will be listed here.</p>';
  showModal(`<div class="md-title">📰 Event log</div><div class="md-body"><div class="ev-list">${rows}</div></div>`, [{ label: 'Close', act: () => {} }]);
  for (const b of document.querySelectorAll('#md-text .ev-go')) b.addEventListener('click', () => { const e = L[+b.dataset.k]; closeModal(); if (e) evGo(e); });
  updateGameMenu();
}

// 1.55 (owner): one "Send per tap" row: the same share of your people to expand and of your troops to attack
function setPct(p) {
  game.sendPct = p; game.troopPct = p;
  document.querySelectorAll('#pct-buttons .pbtn').forEach(el => el.classList.toggle('on', +el.dataset.p === p));
  document.querySelectorAll('#troop-buttons .pbtn').forEach(el => el.classList.toggle('on', +el.dataset.p === p));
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
// v89 (owner: "don't make it too obnoxious, more like a small red exclamation mark over the resource in question or the
// university"): a small red ! in the corner of a box of the top bar (or a button), on or off; it never changes the
// box's size. What sets them is in updateHud (AI's choices: a stock that runs out within RUNS_OUT seconds at the
// present rate, people at their limit and not growing, power short, and Mechanics waiting for a university).
const RUNS_OUT = 120;
let uniWarn = false, uniWarnAt = 0;
function warnMark(el, on) {
  if (!el) return;
  let m = el.querySelector(':scope > .warn-mark');
  if (on && !m) { m = document.createElement('span'); m.className = 'warn-mark'; m.textContent = '!'; el.appendChild(m); typeof tip === 'function' && tip('warn'); }
  else if (!on && m) m.remove();
}
// (1.81, owner: "it should update no more than once a second") the top bar, the people panel and the Build button are
// redrawn once a second at most. What answers your finger or a rocket in flight (steering, an open card or menu, the
// placing bar, the hover text) still follows at once. timed: the game's own call, ten times a second; without it (a
// test, a window that just closed) everything is redrawn now.
let hudBarAt = -1e9;
function hudLive() {
  $('cmd-label').textContent = game.aiming || bombing ? 'Strike' : game.mode === 'build' ? 'Back' : game.cmd === 'expedition' ? 'Expedition' : '';   // (1.55: no modes to name)
  if (cmdOpen) updateCmdMenu();
  if (game.ghost) updateConfirm();
  if (!game.driving && !game.flying) for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) if (TOUCH) keys.delete(k);
  updateHover();
}
// numbers short enough for a phone's bar: 83,574 → 83.6k (the whole number is on the resource's own card)
const fmtBar = n => (innerWidth <= 760 && n >= 10000 ? (n >= 1e6 ? fmtNum(n) : (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k') : fmtNum(n));
// nothing in the bar is ever cut off: a text too long for its box is set a little smaller (measured only when its length changes)
function fitBar() {
  const L = [];
  for (const el of document.querySelectorAll('#topbar .val, #season, #people-lbl, #val-units')) {
    const k = el.textContent.length + ':' + innerWidth + ':' + (el.parentElement ? el.parentElement.clientWidth : 0);
    if (el._fit !== k) { el._fit = k; el.style.fontSize = ''; L.push(el); }
  }
  const W0 = L.map(el => { const p = el.id === 'season' ? el.parentElement : el; return [el, p.clientWidth, el.scrollWidth + (el.id === 'season' ? 6 : 0), parseFloat(getComputedStyle(el).fontSize)]; });
  for (const [el, room, need, fs] of W0) if (room > 0 && need > room + 1) el.style.fontSize = Math.max(fs * 0.62, fs * room / need - 0.2).toFixed(1) + 'px';
}
function updateHud(timed) {
  battleHud();
  stepGoals(); uniGoal();                                       // (1.81) the university goal's box
  ttTick();                                        // the open tech tree's progress (v88)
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
  if (timed === true && performance.now() - hudBarAt < 1000) return hudLive();
  hudBarAt = performance.now();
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
  // (2026-12-16, owner: "The bar can be lighter if you are zoomed out of all specific territories and you are just looking
  // at your general inventory… Otherwise, no.") zoomed out: the totals alone, without the rates or the room left (the bar
  // keeps its height); zoomed in: the full bar, with the territory you're looking at (or the one selected) under each total
  let here = null;
  const zoomedOut = cam.zoom < CFG.cityZoom;
  $('topbar').classList.toggle('light', zoomedOut);
  if (live.length > 1 && !zoomedOut) {
    const [wx, wy] = toWorld(cw / 2, ch / 2), t = tileAt(wx, wy);
    here = (owner[t] && countryAt(t)) || C;
  }
  $('res-oil').hidden = !oilKnown() || SIMPLE && !(tot.oil >= 1);
  $('res-uranium').hidden = !uraniumKnown() || SIMPLE && !(tot.uranium >= 1);
  if (!revealed('store') && ['wood', 'stone', 'iron', 'wheat', 'oil', 'uranium'].some(r => cap[r] > 0 && tot[r] >= cap[r] * 0.95)) reveal('store');   // (2026-12-17) a store has filled
  const ironBox = document.querySelector('#topbar .res[data-r="iron"]'); if (ironBox) ironBox.hidden = SIMPLE && !(tot.iron >= 1);   // (2026-12-17) the simplified view: rarer goods only once you have some
  const space = game.research.done.has('spaceflight'), wet = worldWet(WORLD);
  $('res-water').hidden = !space;                  // v97: water shows once you can leave the home world
  for (const r of RESOURCES) {
    if (!$('val-' + r) || !$('rate-' + r)) continue;
    if (r === 'water' && wet) { $('val-water').innerHTML = '-- --<div class="store"></div>'; $('rate-water').textContent = ''; continue; }   // liquid water here (owner)
    const f = game.debug ? 1 : clamp(tot[r] / cap[r], 0, 1);
    $('val-' + r).innerHTML = (game.debug ? '∞' : fmtBar(tot[r]) + `<span class="capn"> / ${fmtCap(cap[r])}</span>`) +
      (here ? `<div class="terrn" title="${here.full}'s own stock">${here.short}: ${game.debug ? '∞' : fmtNum(Math.max(0, here.res[r]))}</div>` : '') +
      `<div class="store"><div style="width:${(f * 100).toFixed(0)}%;background:${f >= 0.999 ? '#f2c14e' : { wood: '#56963f', stone: '#9aa1a8', iron: '#bd7b56', oil: '#59616b', wheat: '#e0bc4e', uranium: '#7ee05a', gold: '#f2c14e', water: '#3a9be0' }[r]}"></div></div>`;
    const el = $('rate-' + r), v = rate[r];
    // what is on its way between your territories sits beside the rate, so it never pushes the stock out of its box (1.81)
    let on = el.nextElementSibling;
    if (!on) { on = document.createElement('span'); on.className = 'incoming'; on.title = 'on its way between your territories'; el.after(on); }
    on.textContent = inc[r] >= 1 ? '⇢' + fmtBar(inc[r]) : '';
    el.textContent = `${v < 0 ? '' : '+'}${v.toFixed(Math.abs(v) < 1 && v !== 0 ? 2 : 1)}/s`;
    el.classList.toggle('zero', Math.abs(v) < 0.05);
    el.classList.toggle('neg', v < -0.05);
  }
  $('rate-wheat').textContent = (rate.wheat < 0 ? '' : '+') + rate.wheat.toFixed(2) + '/s' + (hungry ? ' HUNGRY' : '');
  if (!wet && live.some(c => c.thirsty)) $('rate-water').textContent += ' DRY';
  for (const r of RESOURCES) {                     // the small red marks: a stock about to run out
    const box = document.querySelector(`#topbar .res[data-r="${r}"]`);
    if (box) warnMark(box, !game.debug && r !== 'gold' && !(r === 'water' && wet) && ((rate[r] < -0.05 && tot[r] / -rate[r] < RUNS_OUT) || (r === 'wheat' && hungry) || (r === 'water' && live.some(c => c.thirsty))));
  }
  const gb = goldBoost();
  $('res-gold').title = `Gold: trade with the nations (tap), to rush buildings, hire troops and in diplomacy. Your treasury also speeds research by ${fmtNum(gb.research * 60)} a minute, training by ${Math.round(gb.train * 100)}%, and makes your troops ${Math.round(gb.power * 100)}% stronger.`;
  const noOil = live.some(c => c.noOil);
  $('rate-oil').textContent += noOil ? ' OUT' : '';
  const M = C.mw, short = M.need > 0 && C.sat < 0.999;
  $('val-power').textContent = M.need || M.max ? `${fmtNum(M.need)} / ${fmtNum(M.max)} MW` : '-';

  // silicon, cobalt and chips: one box, once you know electronics
  $('res-tech').hidden = !techKnown();
  if (techKnown()) $('val-tech').innerHTML = ['silicon', 'cobalt', 'chips', ...(space ? ['rfuel'] : [])].map(r => `<span title="${r === 'rfuel' ? 'rocket fuel' : r}">${SVG[RES_ICON[r]].replace('width="64" height="64"', 'width="13" height="13"')}${game.debug ? '∞' : fmtNum(Math.max(0, tot[r] || 0))}</span>`).join(' ');
  $('val-power').classList.toggle('short', short);
  $('rate-power').textContent = short ? `${Math.round(M.gen / M.need * 100)}%` : M.need ? 'OK' : '';
  const bc = (C.res.batteries || 0) * BATTERY.store;   // batteries: how full, beside the label
  if (bc > 0) $('rate-power').textContent += ` 🔋${Math.round((C.charge || 0) / bc * 100)}%`;
  $('rate-power').classList.toggle('neg', short);
  warnMark($('val-power').closest('.res'), short && !game.debug);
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
  $('val-units').textContent = tu >= 1 || isUnlocked('base') ? `⚔ ${fmtNum(du)} ${innerWidth <= 760 && live.length > 1 ? 'here' : unitStats().type.name}${live.length > 1 && tu - du >= 1 ? ` · ${fmtNum(tu)} in all` : ''}` : '';
  const full = C.cap > 0 && C.people >= C.cap - 0.5 && C.growth <= 0.01;
  if (!full) C.fullAt = null; else if (C.fullAt == null) C.fullAt = game.time;
  warnMark($('people'), !game.debug && ((full && game.time - C.fullAt > 60) || C.growth < -0.05));   // no room to grow for a minute (or shrinking)
  $('people-fill').style.width = (C.cap ? clamp(C.people / C.cap, 0, 1) * 100 : 0) + '%';
  if (game.debug) { if (!$('people-rate').querySelector('.dbg-off')) $('people-rate').innerHTML = '<button class="dbg-off">Creative mode ON · tap to switch off</button>'; } else $('people-rate').innerHTML = (cinc.people >= 1 ? `<span class="incoming">+${fmtNum(cinc.people)} arriving</span> ` : '') +
    (C.thirsty ? `<span style="color:var(--bad)">No water: dying of thirst ${C.growth.toFixed(1)}/s</span>` : C.hungry && C.growth < 0 ? `<span style="color:var(--bad)">Starving: ${C.growth.toFixed(1)}/s</span>`
      : C.hungry ? `<span style="color:var(--bad)">Not enough food to grow</span>`
      : C.growth > 0 ? `+${C.growth.toFixed(1)} / sec` : C.growth < 0 ? `<span style="color:var(--bad)">Overcrowded: ${C.growth.toFixed(1)} / sec</span>` : (C.people >= C.cap - 0.5 ? 'Full' : ''));
  const left = C.prod.wheat < (C.eat || 0) && C.res.wheat > 0 ? C.res.wheat / ((C.eat || 0) - C.prod.wheat) : Infinity;   // living off the stores
  $('bar-note').innerHTML = `food supports ${fmtNum(C.foodCap || 0)}${(C.feedWheat || 0) >= 0.05 ? ` · upkeep ${(C.feedWheat).toFixed(1)}/s` : ''}${left < 600 ? ` <span style="color:${left < 60 ? 'var(--bad)' : '#f0a64a'}">· stores last ${left < 60 ? Math.round(left) + ' s' : Math.round(left / 60) + ' min'}</span>` : ''} · ${C.pw.workers ? `${fmtNum(Math.min(C.people, C.pw.workers))} at work` : 'nobody at work'}${C.staff < 0.999 ? ` (need ${C.pw.workers})` : ''}`;
  $('bar-note').classList.toggle('neg', C.staff < 0.999 || !!C.hungry);
  // research on the Build button
  const f = researchFrac(), t = game.research.cur && TECH[game.research.cur];
  $('rb-fill').style.width = (f * 100).toFixed(1) + '%';
  const RSb = game.research;
  $('rb-label').textContent = t ? (RSb.blocked ? `${t.name}: university closed` : `${t.name} ${Math.floor(f * 100)}%`) : Object.keys(TECH).every(id => RSb.done.has(id)) ? 'All researched' : RSb.blocked ? (RSb.hasUni ? 'University closed: research stopped' : 'Needs a university (Build menu)') : 'Choose research';
  if (!labUiOK('research')) $('rb-label').textContent = 'Research: not in this lab';   // (the test lab, v96)
  $('btn-build').classList.toggle('pick', !t && !!RSb.idle && labUiOK('research'));   // nothing chosen: the button asks for a pick (v88)
  if (!(game.time < (uniWarnAt || 0))) {           // Mechanics can be researched next but there's no university: a red ! on Build (checked every 2 s)
    uniWarnAt = game.time + 2;
    uniWarn = !game.debug && [...UNI_GATE].some(id => !RSb.done.has(id) && TECH[id].req.every(q => RSb.done.has(q))) && !anyUni();
  }
  warnMark($('btn-build'), uniWarn && labUiOK('research'));
  const avail = garrisons().reduce((a, b) => a + Math.floor(b.units || 0), 0);
  $('send-n').textContent = `= ${fmtNum(sendFrom(C))} people · ${fmtNum(Math.floor(avail * game.sendPct / 100))} troops`;
  $('troop-n').textContent = `= ${Math.floor(avail * game.troopPct / 100)} troops`;
  if (buildOpen) { $('research-box').innerHTML = researchHtml(); }
  fitBar();
  placeMapNav();                                   // (1.55: the corner buttons sit just under the top bar)
  document.body.style.setProperty('--bottom-h', $('bottom').offsetHeight + 'px');
  document.body.style.setProperty('--top-h', $('topbar').offsetHeight + 'px');
  hudLive();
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
      if (HARVESTS[hb.type] && hb.work) info += ` · works ${DEP_KINDS.filter(k => hb.work[k]).map(k => `${hb.work[k]} ${CFG.buildings[hb.type].fish ? 'water' : k} tiles`).join(', ') || 'nothing in reach'}`;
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
// (1.68, owner: "more intense and more imposing") a hydrogen bomb: a white flash over the whole screen, two shockwaves
// racing out, a white-hot fireball, the burnt land glowing, embers flung out, and a towering mushroom cloud: a fiery
// stem with a condensation collar, a rolling cap lit from inside, and a pale ice cap above it early on
function drawHBomb(b, sx, sy, r0) {
  const t = b.t, fade = 1 - t, seed = b.seed || 1, P = (j, k) => hash2(seed, j, k);
  const puff = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); };
  if (t < 0.1) {                                    // the flash, over the whole screen (half a second)
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(255,253,240,${0.92 * (1 - t / 0.1)})`; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  }
  // the land at ground zero, burning (fire adds light: 'lighter'), then a scorched ring
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r0 * 1.2), gl = Math.max(0, 1 - t * 1.4);
  g.addColorStop(0, `rgba(255,170,70,${0.8 * gl})`); g.addColorStop(0.5, `rgba(220,60,20,${0.5 * gl})`); g.addColorStop(1, 'rgba(120,20,5,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, sy, r0 * 1.2, r0 * 0.78, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(sx, sy, r0, r0 * 0.65, 0, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(30,20,15,${0.35 * Math.min(1, t * 3) * fade})`; ctx.lineWidth = Math.max(2, r0 * 0.12); ctx.stroke();
  // two shockwaves: a white condensation ring and the dark pressure front behind it
  for (const [k, col, w] of [[1, '255,255,255', 0.08], [0.86, '45,30,28', 0.05]]) {
    const rr = r0 * (0.2 + 2.4 * Math.pow(t, 0.5)) * k, a = Math.max(0, 0.8 * (1 - t * 1.3));
    if (a <= 0) continue;
    ctx.beginPath(); ctx.ellipse(sx, sy, rr, rr * 0.62, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = Math.max(2, r0 * w * (1 - t * 0.5)); ctx.stroke();
  }
  // the base surge: a ring of dust rolling out along the ground
  const rise = Math.min(1, t * 1.3), show = Math.min(1, t * 6), hgt = r0 * 2.7 * rise, top = sy - hgt;
  for (let j = 0; j < 16; j++) {
    const a = (j / 16) * Math.PI * 2 + P(j, 71), d = r0 * (0.35 + 0.75 * rise) * (0.85 + P(j, 72) * 0.3);
    puff(sx + Math.cos(a) * d, sy + Math.sin(a) * d * 0.6, r0 * (0.14 + 0.1 * rise), `rgba(${120 + j * 3},${100 + j * 2},${88 + j * 2},${0.55 * show * (1 - t * 0.7)})`);
  }
  // the stem: billows rising, fire at the foot
  const sw0 = r0 * 0.3, cap = r0 * 0.95 * (0.4 + 0.8 * rise), sw1 = cap * 0.24;
  for (let j = 0; j < 14; j++) {
    const u = j / 13, y = sy - hgt * u, w = sw0 + (sw1 - sw0) * Math.sqrt(u), jx = (P(j, 81) - 0.5) * w * 0.5;
    const hot = Math.max(0, 1 - u * 1.8) * Math.max(0, 1 - t * 1.2);
    puff(sx + jx, y, w * (0.8 + P(j, 82) * 0.3), `rgba(${Math.round(110 + 145 * hot)},${Math.round(90 + 60 * hot)},${Math.round(80 - 20 * hot)},${0.88 * show * (1 - t * 0.45)})`);
  }
  const cy = sy - hgt * 0.5;                        // a condensation collar round the stem
  if (rise > 0.35) { ctx.beginPath(); ctx.ellipse(sx, cy, sw1 * 2.6, sw1 * 0.6, 0, 0, Math.PI * 2); ctx.strokeStyle = `rgba(245,245,240,${0.75 * Math.max(0, 1 - t * 1.3)})`; ctx.lineWidth = Math.max(2, sw1 * 0.4); ctx.stroke(); }
  // the cap: a rolling ring of billows, dark below, lit from inside early, with a pale ice cap riding on top
  const capA = 0.92 * Math.min(1, rise * 2) * (1 - t * 0.5), inner = Math.max(0, 1 - t * 1.6);
  ctx.beginPath(); ctx.ellipse(sx, top + cap * 0.22, cap * 1.08, cap * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(62,44,40,${capA})`; ctx.fill();
  for (let ring = 0; ring < 3; ring++) {
    const n = 12 - ring * 3, rw = cap * (1 - ring * 0.28), ry = top - cap * ring * 0.2;
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + P(j + ring * 20, 83), px = sx + Math.cos(a) * rw * 0.82, py = ry + Math.sin(a) * rw * 0.3;
      const lit = Math.sin(a) < 0 ? 1 : 0.55;       // the far side lit, the near side in shadow
      puff(px, py, rw * (0.3 + P(j + ring * 20, 84) * 0.1), `rgba(${Math.round((150 + 70 * inner) * lit)},${Math.round((118 + 30 * inner) * lit)},${Math.round(100 * lit)},${capA})`);
    }
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';   // the fire still burning in its heart
  g = ctx.createRadialGradient(sx, top, 0, sx, top, cap * 0.8);
  g.addColorStop(0, `rgba(255,150,60,${0.7 * inner * Math.min(1, rise * 2)})`); g.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(sx, top, cap * 0.8, cap * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (t < 0.45 && rise > 0.2) { ctx.beginPath(); ctx.ellipse(sx, top - cap * 0.62, cap * 0.9, cap * 0.15, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(236,242,248,${0.6 * (1 - t / 0.45)})`; ctx.fill(); }
  // embers flung out and up
  for (let j = 0; j < 30; j++) {
    const a = P(j, 91) * Math.PI * 2, d = r0 * (0.5 + P(j, 92) * 1.5) * Math.min(1, t * 2.4);
    const ex = sx + Math.cos(a) * d, ey = sy + Math.sin(a) * d * 0.6 - r0 * 1.5 * t * P(j, 93) + r0 * 1.7 * t * t;
    puff(ex, ey, Math.max(1.3, r0 * 0.02), `rgba(255,${150 + (j % 5) * 20},60,${0.95 * Math.max(0, 1 - t * 1.5)})`);
  }
  // the fireball at its foot, white-hot early
  if (t < 0.5) {
    const u = t / 0.5, fr = r0 * (0.5 + 0.55 * Math.sqrt(u));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    g = ctx.createRadialGradient(sx, sy - fr * 0.25, 0, sx, sy, fr);
    g.addColorStop(0, `rgba(255,255,245,${1 - u})`); g.addColorStop(0.3, `rgba(255,215,120,${0.95 * (1 - u)})`);
    g.addColorStop(0.7, `rgba(240,90,30,${0.7 * (1 - u)})`); g.addColorStop(1, 'rgba(120,20,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, fr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}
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
    if (b.hb) { drawHBomb(b, sx, sy, r0); continue; }   // (1.68) a hydrogen bomb: its own, far bigger picture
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
  if (GROUND_ART[type]) groundPreview(i, type, z);
  if (HARVESTS[type]) drawHarvestPreview(i, type, z);
  if (def.farm) { if (def.sq) reachSquare(i, '#e0bc4e', z, [4, 4], def.sq); else reachRing(i, '#e0bc4e', z, [4, 4], CFG.wheat.radius); }   // (1.64: the mega farm's square)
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

// =====================================================================================================
// ---------- first-time tips (2026-12-16, owner: "tips show up the first time in each new game and they will also indicate
// that the ! means that there's an issue"; and "5c… only the first time": the first time something goes wrong, a short
// word on why and what to do). Each tip shows once per game (game.tips, saved), as a notice with "Got it". The words
// and the moments are the AI's.
// =====================================================================================================
const TIPS = {
  warn: ['❗ A red ! means trouble', 'Whenever a box or button gets a small red <b>!</b>, something there needs you: a stock running out, people at their limit, power short. Tap it to see what.'],
  starve: ['🌾 Your people are hungry', 'A territory has run out of food. Build more farms or fisheries near your settlements, and keep a few porters free to carry the harvest home.'],
  thirst: ['💧 Out of water', 'There is no water to drink here, and thirst works faster than hunger. Build ice melters (and later water recyclers), or bring water by rocket.'],
  raid: ['🔥 Raiders!', 'An enemy is raiding your land. Fight back by tapping their land, build walls and forts along the border it comes from, or make peace: peace ends the raids.'],
  war: ['⚔ War has come to you', 'Another nation has declared war on you. Tap their land to attack or to talk peace. Forts and walls along that border help it hold.'],
  fallen: ['🏳 A territory has fallen', 'When a territory loses all its land or people, it is gone. Keep your people growing (houses and food), and defend the borders that face an enemy.'],
  disaster: ['🌋 Disasters', 'Fires, floods, storms and quakes come with the seasons and the climate. Damaged buildings are rebuilt by themselves with a little stone and wood; anything destroyed you build again. They never come on Peaceful.'],
  tutorial: ['📖 New here?', 'The tutorial is in the ☰ menu (📖): it shows you round in a few minutes, one button at a time.'],
  strike: ['✊ A strike', 'Haulers strike when they are overworked and underpaid: keep some gold in hand and enough porters for the work, and strikes become rare.'],
};
function tip(id, extra) {
  if (!game.started || LAB_ID) return;   // not in the test lab
  if (!game.tips) game.tips = {};
  if (game.tips[id] || !TIPS[id]) return;
  game.tips[id] = 1;
  const [title, body] = TIPS[id];
  notify(title, body + (extra ? ' ' + extra : ''), [{ label: 'Got it', act: () => {} }], null, null, false, 'tip');
}

// =====================================================================================================
// ---------- the simplified view (2026-12-17, owner: "at the bottom of the menu, there is an option with a toggle. The
// question is are you an idiot, if you toggle yes you will get a simplified view, if you toggle no, you will get a
// regular view"; then "generally ok, but simplify it a bit more"; the label exactly as written). Per device. Yes hides:
// the per-second rates, the room left, each territory's own line and what is on its way in the top bar; iron, oil and
// uranium until you have some; the ⋯ More lists and the ⓘ notes on cards and in the Build menu; the Build menu's kinds
// (everything in one list); weather news; the troop bars. Warnings, the red ! marks and every button you need stay.
// =====================================================================================================
let SIMPLE = false;
try { SIMPLE = localStorage.getItem('gt-simple') === '1'; } catch (e) { /* private mode */ }
function setSimple(on) {
  SIMPLE = !!on;
  try { localStorage.setItem('gt-simple', SIMPLE ? '1' : '0'); } catch (e) {}
  applySimple();
  if (typeof updateHud === 'function' && game.started) updateHud();
  if (typeof renderBuildMenu === 'function' && buildOpen) renderBuildMenu();
}
function applySimple() {
  document.body.classList.toggle('simple', SIMPLE);
  const y = $('simple-yes'), n = $('simple-no');
  if (y) y.classList.toggle('on', SIMPLE);
  if (n) n.classList.toggle('on', !SIMPLE);
}

// =====================================================================================================
// ---------- the step-by-step reveal (2026-12-17, owner: ok to "a small version: the Pressure tab after your first war,
// standing deals after your first trade, storage after a store fills, 'New: …' tips; anything urgent always shown").
// game.reveal holds what has been opened (saved); an older game, the test lab, a multiplayer guest and creative mode
// see everything. Each opening says "New: …" once.
// =====================================================================================================
const REVEAL = {
  war: ['New: Pressure', 'Now that you know war, the diplomacy window has a <b>Pressure</b> tab: demands, embargoes, denouncing.'],
  trade: ['New: standing deals', 'You have traded: in the trade screen a buy can now repeat <b>every time you run low</b>.'],
  store: ['New: storage', 'A store of yours is full: the Build menu now has <b>Storage</b> buildings (a granary, warehouses and more) to hold more.'],
};
function revealed(k) { return !game.reveal || navigator.webdriver && !params.has('revealtest') || !!game.reveal[k] || LAB_ID || MP.role === 'guest' || game.debug; }
function reveal(k) {
  if (!game.reveal || game.reveal[k]) return;
  game.reveal[k] = 1;
  if (game.started && REVEAL[k] && !LAB_ID) notify(REVEAL[k][0], REVEAL[k][1], null, null, null, false, 'news');
  if (k === 'store' && buildOpen && typeof renderBuildMenu === 'function') renderBuildMenu();
}

// =====================================================================================================
// ---------- the controls box (2026-12-17, owner: "ok" to 4c, "show the controls box once, then hide it": on a computer,
// for the first few minutes, with "Controls" in ☰; never on phones). The box is the CONTROLS panel at the bottom right
// of a computer's screen (#help). On a device that has never had it, it shows for CTL_BOX.secs of play, then hides for
// good (localStorage gt-help-seen); ⌨ Controls in ☰ shows or hides it again. The minutes are the AI's.
// =====================================================================================================
const CTL_BOX = { secs: 300 };
let helpSeen = false;
try { helpSeen = localStorage.getItem('gt-help-seen') === '1'; } catch (e) { /* private mode */ }
// from start (game.js): hidden at once on a device that has had its minutes; otherwise it goes when they're up
function helpStart() {
  if (LAB_ID) return;
  if (helpSeen) { document.body.classList.add('help-off'); return; }
  const left = Math.max(10, CTL_BOX.secs - (game.time || 0));
  setTimeout(() => { document.body.classList.add('help-off'); try { localStorage.setItem('gt-help-seen', '1'); } catch (e) {} helpSeen = true; }, left * 1000);
}
// ⌨ Controls in ☰: show it again, or hide it
function showControls() { document.body.classList.toggle('help-off'); }
