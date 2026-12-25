'use strict';
// Game Trial · js/28-aliens.js · The alien encounters: the Vel'Shari, hover-porters, the Kraal Swarm.
// Part 28 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the alien encounters (owner, 2026-12-02): the Vel'Shari come to trade, the Kraal Swarm comes to eat ----------
// Temporary encounters that only happen in specific scenarios (CLAUDE.md, section 4). Each has its conditions; once they
// all hold, a small chance in each 10 minutes of play, rising, certain within the hour. The Vel'Shari park their ring
// over your home world and beam an envoy down into your main territory: every trade with them goes through him. The
// Kraal come once (never on Peaceful): a hive-asteroid falls on a world, and the swarm spreads until its queen-hive dies.
// State: game.aliens (saved with the home world); the swarm's land per world in KR (saved in game.aliens.kr.maps).
// =====================================================================================================
const AL = {
  check: 5,                                         // seconds between looks at the conditions
  window: 600,                                      // owner: a random moment within each 10 minutes of play
  odds: [0.1, 0.15, 0.25, 0.4, 0.6, 1],             // the chance in each window, rising (AI's); the sixth is certain (owner: within an hour)
  // the Vel'Shari (1.84, owner 2026-12-23: "when you reach a certain point in trade/diplomacy", the threshold lowered; the numbers are the AI's):
  // Radio (they hear you), 12 trades, 2 nations trading with you in the last 10 minutes, and an ally or two friends (opinion 25+)
  vsTech: 'radio', vsTrades: 12, vsRecent: 600, vsNations: 2, vsFriend: 25,
  krNukes: 5,                                       // the Kraal (1.84, owner: "fulfilled when you use a nuke 5+ times"; before: 2 nations wiped out, 2 worlds, 2 nukes, 666 haulers)
  // the Kraal's warning by telescope level (owner: with an observatory 10% none, 25% 30 s–1 min, 30% 1–2 min, 30% up to
  // 3 min, 15% up to 5 min (those add up to 110: used in proportion); each level lower is worse: AI's)
  warn: [[80, 18, 2, 0, 0], [65, 24, 9, 2, 0], [50, 28, 15, 6, 1], [35, 30, 22, 10, 3], [20, 30, 28, 16, 6], [10, 25, 30, 30, 15]],
  warnSpan: [[0, 0], [30, 60], [60, 120], [120, 180], [180, 300]],
};
function alState() {
  return game.aliens || (game.aliens = { trades: 0, wiped: 0,
    vs: { since: 0, win: -1, at: null, state: 'none', x: 0, y: 0, kept: 0, haggled: false, deals: [], info: false, follow: null, whats: 0, charts: false, help: false, seen: 0 },
    kr: { since: 0, win: -1, at: null, warnAt: null, warned: false, w: 0, x: 0, y: 0, state: 'none', hives: [], maps: {}, eggs: [], boost: 0, said: {} } });
}
// ---------- counting what the conditions ask for ----------
// a trade with a nation (any kind: a proposal, an accepted price, a standing order's delivery)
function alTrade(n) { const A = alState(); A.trades++; if (n) n.tradeP = game.time; }
// a nation wiped out by you (your troops took its last land)
function alWiped(n) { if (n && n.lastBy === 'P') alState().wiped++; }
// every hauler you own on every world (rented Vel'Shari hover-porters are not yours and don't count)
function alHaulers() { let t = 0; for (const P of WORLDS) { const L = P.id === WORLD ? game.cars : worldData[P.id] ? worldData[P.id].g.cars : []; t += L.length; } return t; }
// your territories on world w (any settlement standing)
const alSettled = w => worldGenerated(w) && worldTerritories(w).length > 0;
function vsReady() {
  const A = alState();
  if (!game.research.done.has(AL.vsTech) || A.trades < AL.vsTrades) return false;
  const L = game.nations.filter(n => n.alive && n.tiles && !n.human);
  if (L.filter(n => n.tradeP != null && game.time - n.tradeP < AL.vsRecent).length < AL.vsNations) return false;
  return L.some(n => allied('P', n.id)) || L.filter(n => getOp('P', n.id) >= AL.vsFriend).length >= 2;
}
function krReady() { return MODE().war && ((game.style || {}).nukes || 0) >= AL.krNukes; }
// one nuke short of it, a word of warning (1.84, the AI's: so that nobody calls them down without a hint)
function krHint() { if (LAB || !MODE().war || alState().kr.state !== 'none' || ((game.style || {}).nukes || 0) !== AL.krNukes - 1) return; notify('🔭 Astronomers', 'Something moved in the dark beyond the last planet, just after the flash. It has never done that before.', null, null, null, true); }
// ---------- when they come: a chance in each 10 minutes once the conditions hold ----------
function alRoll(E, ready) {
  if (E.state !== 'none' || E.at != null) return false;
  if (!ready) return false;
  E.since += AL.check;
  const k = Math.floor(E.since / AL.window);
  if (k <= E.win) return false;
  E.win = k;
  if (Math.random() >= AL.odds[Math.min(k, AL.odds.length - 1)]) return false;
  E.at = game.time + Math.random() * AL.window;     // a random moment within the next 10 minutes
  return true;
}
let alTimer = 0;
function stepAliens(dt) {
  alTimer += dt;
  if (alTimer >= AL.check) { alTimer = 0; krBadge(); updateWhats(); }
  if (!game.started || game.over || (mpGuest() && !mpRival()) || CUT.on) return;   // (co-op: the host's game decides)
  const A = alState();
  if (alTimer === 0 && !LAB) {                     // (the test lab calls them from ⚡, v96)
    alRoll(A.vs, vsReady());
    if (A.kr.state === 'none' && alRoll(A.kr, krReady())) krPlan(A.kr);
  }
  if (A.vs.state === 'none' && A.vs.at != null && game.time >= A.vs.at) vsArrive();
  const K = A.kr;
  if (K.warnAt != null && !K.warned && game.time >= K.warnAt) { K.warned = true; krWarn(K); }
  if (K.state === 'none' && K.at != null && game.time >= K.at) krLand(K, true);
  if (A.vs.state === 'here') vsStep(dt);
  vaultStep(A.vs);
  krStep(dt);
  hovStep(dt);
}

// =====================================================================================================
// ---------- the Vel'Shari ----------
// =====================================================================================================
const VS = {
  basicOff: 0.3,                                    // their rare goods at 30% of the market price (AI's)
  lots: [100, 500],
  trust: [1, 2, 4, 6],                              // deals kept for each level of trust, 1 … 4 (AI's)
  hover: { n: 5, mins: 10, gold: 900, cap: 400, speed: 14, hop: 20 },   // owner: a low-level rocket's load (the Mk I hold, 400)
  charts: { gold: 2000, chips: 300 },
  timber: { wood: 300, every: 300, times: 6, pay: 2, grace: 60 },
  peace: { gold: 1000, keep: 1200 },
  info: { gold: 500 },
  pledge: { gold: 3000, keep: 900 },                // paid for agreeing never to fire a nuke; it counts as kept after 15 min
  buyHaul: { each: 12 },
  whats: { gold: 25000, wood: 60000, max: 10 },
  help: { gold: 30000, iron: 8000, chips: 2000, secs: 90, win: 0.85 },
  haggle: 0.75,
};
const vsTrust = () => { const k = alState().vs.kept; let L = 0; for (const t of VS.trust) if (k >= t) L++; return L; };
const vsHere = () => alState().vs.state === 'here';
// the territory he stands in (home world), or your biggest there
function vsC() {
  const V = alState().vs;
  return onWorld(0, () => { const i = idx(Math.floor(V.x), Math.floor(V.y)); return countryAt(i) || game.countries.filter(c => c.alive && c.tiles).sort((a, b) => b.tiles - a.tiles)[0] || null; });
}
// they arrive: the scene, then he stands in your main territory with a "!" over his head
function vsArrive() {
  const A = alState(), V = A.vs;
  V.state = 'here'; V.at = null; V.since0 = game.time; typeof musCue === 'function' && musCue('alien');
  if (WORLD !== 0) viewWorld(0);
  const M = cutMain(), C = M.C;
  // a spot just south of the middle of your main territory, on your land
  let best = -1, bd = Infinity;
  for (const room of [3, 2, 1, 0]) if (best < 0) for (let dy = -22; dy <= 22; dy++) for (let dx = -22; dx <= 22; dx++) {   // (2.0.2, owner: with some empty space round him)
    const x = Math.round(M.x + 3 + dx), y = Math.round(M.y + 9 + dy);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!owner[i] || building[i] || !isLand(i)) continue;
    const d = dx * dx + dy * dy;
    if (d < bd && (!room || vEmpty(x, y, room, V_NONE))) { bd = d; best = i; }
  }
  if (best >= 0) { V.x = best % W + 0.5; V.y = ((best / W) | 0) + 0.5; } else { V.x = M.x; V.y = M.y + 3; }
  saveGame();
  cutPlay('velshari');
  if (CUT.on) { CUT.v0 = { x: V.x, y: V.y, zoom: Math.max(cam.zoom, 12), rot: cam.rot }; CUT.S.env = { x: V.x, y: V.y }; }
  cutLater(() => notify("👽 The Vel'Shari", `A Vel'Shari envoy stands in ${C ? C.short : 'your land'}. Tap him to trade.`, null, null, () => vsFocus(), true));
}
function vsFocus() { const V = alState().vs; if (WORLD !== 0) viewWorld(0); stopFollow(); cam.anim = { x0: cam.x, y0: cam.y, z0: cam.zoom, x1: V.x, y1: V.y, z1: Math.max(10, cam.zoom), t: 0 }; }
// they leave for good (a broken deal): every deal ends, the porters fly off, the ring goes
function vsLeave(why) {
  const A = alState(), V = A.vs;
  if (V.state !== 'here') return;
  V.state = 'gone'; V.leftAt = game.time;
  for (const d of V.deals) d.over = true;
  hovRecall(true);
  closeModal();
  notify("👽 The Vel'Shari have gone", `${why} Its contract crystal turned dead grey and cracked. Their ring has left your sky, and no Vel'Shari will deal with you again.`, null, null, null, true);
}
// a deal kept (to the end, without changing its terms)
function vsKept(d) { const V = alState().vs; if (d) d.over = true; V.kept++; const L = vsTrust(); if (L > (V.trustSaid || 0)) { V.trustSaid = L; toast(`The Vel'Shari trust you more (trust ${L} of 4).`); } }
function vsBreak(d, why) { if (d) d.over = true; vsLeave(why); }
// the deals running each step: timber due, peace kept, the nuke pledge, rented porters running out
function vsStep(dt) {
  const V = alState().vs;
  for (const d of V.deals) {
    if (d.over) continue;
    if (d.kind === 'timber') {
      if (game.time >= d.next) {
        const C = vsC(), want = d.wood;
        if (C && C.res.wood >= want) {
          C.res.wood -= want; const pay = Math.round(want * mktPrice('wood') * VS.timber.pay * d.mult); C.res.gold += pay;
          d.done++; d.next = game.time + VS.timber.every; d.late = false;
          toast(`Timber pact: ${want} wood beamed up, ${fmtNum(pay)} gold paid (${d.done}/${d.times}).`);
          if (d.done >= d.times) { vsKept(d); toast('Timber pact fulfilled.'); }
        } else if (!d.late) { d.late = true; d.dueBy = game.time + VS.timber.grace; notify("👽 Timber is due", `The Vel'Shari expect ${want} wood from ${C ? C.short : 'you'} now. You have ${Math.floor(C ? C.res.wood : 0)}. Deliver within ${VS.timber.grace} s or the deal is broken.`, null, null, null, true); }
        else if (game.time >= d.dueBy) vsBreak(d, 'You failed to deliver the timber you promised.');
      }
    } else if (d.kind === 'peace') {
      const n = game.nations[d.n];
      if (!n || !n.alive || game.time >= d.until) vsKept(d);
    } else if (d.kind === 'pledge') {
      if (!d.counted && game.time >= d.since + VS.pledge.keep) { d.counted = true; vsKept(null); }
    } else if (d.kind === 'hover') {
      if (game.time >= d.until) { hovRecall(false); vsKept(d); toast("The rented hover-porters fly home: deal kept."); }
    }
  }
  V.deals = V.deals.filter(d => !d.over || game.time - (d.t0 || 0) < 1);
}
// you attack a nation you promised peace with (hooked into provoke), or fire a nuke after the pledge (hooked into explode)
function vsOnProvoke(n) { const V = alState().vs; if (V.state !== 'here') return; const d = V.deals.find(q => q.kind === 'peace' && !q.over && q.n === n.id); if (d) vsBreak(d, `You attacked ${n.short}, whom you promised to leave in peace.`); }
function vsOnNuke() { const V = alState().vs; if (V.state !== 'here') return; const d = V.deals.find(q => q.kind === 'pledge' && !q.over); if (d) vsBreak(d, 'You fired a nuclear weapon after promising never to.'); }
// the goods they sell cheaply: the three rarest raw goods on your worlds
function vsRare() {
  const raw = ['oil', 'uranium', 'silicon', 'cobalt', 'iron'];
  const r0 = onWorld(0, () => Object.fromEntries(raw.map(r => [r, rarity(r)])));
  return raw.sort((a, b) => r0[a] - r0[b]).slice(0, 3);
}
const vsPrice = r => Math.max(0.1, Math.round(mktPrice(r) * VS.basicOff * 100) / 100);
// paying: the box comes out of the envoy's territory's stock (false if it can't)
function vsPay(box) {
  const C = vsC();
  if (!C) return false;
  for (const r in box) if ((C.res[r] || 0) < box[r] - 0.01) { toast(`Not enough ${r} in ${C.short}: ${fmtNum(box[r])} needed.`); return false; }
  for (const r in box) C.res[r] -= box[r];
  return true;
}
const vsCostTxt = box => Object.entries(box).map(([r, n]) => `${fmtNum(n)} ${r}`).join(' + ');
// ---------- the panel: tap the envoy ----------
function vsPanel() {
  const A = alState(), V = A.vs;
  if (V.state !== 'here') return;
  const C = vsC(), L = vsTrust(), stars = '★'.repeat(L) + '☆'.repeat(4 - L);
  const active = V.deals.filter(d => !d.over);
  const row = (title, txt, btns) => `<div class="vs-row"><div class="vs-t">${title}</div><div class="vs-d">${txt}</div><div class="vs-b">${btns}</div></div>`;
  const b = (act, label, off, cls = '') => `<button class="vs-btn ${cls}" data-vs="${act}"${off ? ' disabled' : ''}>${label}</button>`;
  let h = `<div class="md-title">👽 Vel'Shari envoy</div><div class="md-body vs-panel">
    <div class="vs-trust">Trust ${stars} · deals kept: ${V.kept}${V.haggled ? ' · <span class="r">they remember your haggling</span>' : ''}</div>
    <div class="vs-h">Trade (paid from ${C ? C.short : '-'}; beamed straight down)</div>`;
  h += row("Contract Vault", "Hire defenders or book a direct flight.", b("vault", "Open vault"));
  for (const r of vsRare()) h += row(`${r[0].toUpperCase() + r.slice(1)}`, `${vsPrice(r)} gold each (market ${Math.round(mktPrice(r) * 100) / 100})`, VS.lots.map(n => b(`buy:${r}:${n}`, `Buy ${n} · ${fmtNum(Math.ceil(vsPrice(r) * n))} g`)).join(''));
  h += `<div class="vs-h">Deals over the crystal ${L ? '' : '<small>(each one kept earns their trust)</small>'}</div>`;
  if (active.length) h += active.map(d => row(vsDealName(d), vsDealState(d), d.kind === 'pledge' || d.kind === 'charts' ? '' : b(`back:${V.deals.indexOf(d)}`, 'Back out', false, 'danger'))).join('');
  const busy = k => active.some(d => d.kind === k);
  const deal = (k, title, txt, cost, off) => row(title, `${txt}<br><small>${cost ? 'Price: ' + vsCostTxt(cost) : 'Nothing to pay up front'}</small>`, b(`deal:${k}`, 'Seal it', off) + b(`haggle:${k}`, 'Haggle', off, 'mini'));
  h += !busy('hover') ? deal('hover', `Rent ${VS.hover.n} hover-porters`, `For ${VS.hover.mins} minutes. They hover: no roads, ports or pads, and they fly between worlds. Each carries ${VS.hover.cap} (a small rocket's load) wherever your sites and territories need it.`, { gold: VS.hover.gold }) : '';
  if (!V.charts) h += deal('charts', 'Star charts', 'Their maps of the galaxy: your telescope sees as far as an observatory, at once and for good.', { ...VS.charts });
  if (!busy('timber')) h += deal('timber', 'Timber pact', `Their rings have no forests. Deliver ${VS.timber.wood} wood every ${VS.timber.every / 60} minutes, ${VS.timber.times} times; they pay ${VS.timber.pay}× the market price each time. Miss one and the deal is broken.`, null);
  const foes = game.nations.filter(n => n.alive && n.tiles && n.hostile);
  if (foes.length && !busy('peace')) h += row('Brokered peace', `They make a nation at war with you sign peace. You must leave it alone for ${VS.peace.keep / 60} minutes.<br><small>Price: ${fmtNum(VS.peace.gold)} gold</small>`, foes.slice(0, 4).map(n => b(`peace:${n.id}`, `With ${n.short}`)).join(''));
  h += '<div class="vs-h">Things from beyond</div>' + VS_BEYOND.filter(q => !gift(q[0])).map(q => row(V_TECH[q[0]][0], V_TECH[q[0]][1], b('beyond:' + q[0], `${fmtNum(q[1])} gold`))).join('');   // 2.0 (js/68)
  const K = A.kr, nukes = (game.style || {}).nukes || 0;
  if (!V.info && K.state === 'none' && nukes < AL.krNukes) h += deal('info', 'Information', 'Something they know about this part of space, and think you should too. Sold only once.', { gold: VS.info.gold });
  if (V.info && V.follow === 'nukes' && !busy('pledge') && !V.pledged) h += row('A promise', `They will pay you to agree never to fire a nuclear weapon. Firing one breaks the deal.<br><small>They pay: ${fmtNum(VS.pledge.gold)} gold</small>`, b('pledge', 'Promise'));
  if (V.info && (V.follow === 'haulers' || alHaulers() >= 200)) h += row('Sell them haulers', `They'll take some of your haulers off your hands, ${VS.buyHaul.each} gold each (empty ones first).`, [100, 500, 1000].map(n => b(`sellh:${n}`, `Sell ${n}`)).join(''));
  if (L >= 4 && !V.haggled && V.whats < VS.whats.max) h += row('🌈 Shiny Whatchamacallit', `A rainbow crystal. They won't say what it is. ${V.whats}/${VS.whats.max} bought.`, b('whats:gold', `${fmtNum(VS.whats.gold)} gold`) + b('whats:wood', `${fmtNum(VS.whats.wood)} wood`));
  else if (V.kept && !V.haggled && V.whats < VS.whats.max) h += `<div class="vs-hint">Keep your word and they may show you something special (trust ★★★★).</div>`;
  if (L >= 4 && krActive() && !V.help) h += row('⚔ Their help against the Kraal', `Their legions sweep in. With their technology the tide will very likely turn.<br><small>Price: ${vsCostTxt({ gold: VS.help.gold, iron: VS.help.iron, chips: VS.help.chips })}</small>`, b('help', 'Call them in', false, 'danger'));
  h += '</div>';
  showModal(h, [{ label: 'Close', act: () => {} }]);
  for (const el of document.querySelectorAll('[data-vs]')) el.addEventListener('click', e => { e.stopPropagation(); vsAct(el.dataset.vs); });
}
function vsDealName(d) { return { hover: 'Hover-porters (rented)', timber: 'Timber pact', peace: 'Brokered peace', pledge: 'No nuclear weapons', charts: 'Star charts' }[d.kind] || d.kind; }
function vsDealState(d) {
  if (d.kind === 'hover') return `${Math.max(0, Math.ceil((d.until - game.time) / 60))} min left`;
  if (d.kind === 'timber') return `${d.done}/${d.times} delivered · next ${d.wood} wood in ${Math.max(0, Math.ceil(d.next - game.time))} s${d.late ? ' · <span class="r">LATE</span>' : ''}`;
  if (d.kind === 'peace') { const n = game.nations[d.n]; return `Leave ${n ? n.short : 'them'} alone for ${Math.max(0, Math.ceil((d.until - game.time) / 60))} more min`; }
  if (d.kind === 'pledge') return 'Never fire a nuclear weapon';
  return '';
}
// the buttons
// (each thing done is an order of its own, so the second player in co-op can do it too: MP_ORDERS)
const vsRemote = () => buildAuto === 'remote';            // carrying out the friend's order on the host: no dialogs here
const vsAgain = () => { if (!vsRemote()) setTimeout(vsPanel, 0); };
function vsAct(a) {
  const V = alState().vs, [k, x, y] = a.split(':');
  if (k === "vault") return vaultPanel();
  if (k === 'beyond') { vsBeyond(x); return vsAgain(); }
  if (k === 'buy') return vsBuy(x, +y);
  if (k === 'back') { const d = V.deals[+x]; if (!d) return; showModal(`<div class="md-title">Back out of the deal?</div><div class="md-body">The Vel'Shari never forget a broken deal. They will leave, and never come back.</div>`, [{ label: 'Back out', cls: 'danger', act: () => vsBackOut(+x) }, { label: 'Keep my word', cls: 'go', act: vsAgain }]); return; }
  if (k === 'deal' || k === 'haggle') return vsDeal(x, k === 'haggle');
  if (k === 'peace') return vsDeal('peace', false, +x);
  if (k === 'pledge') return vsPledge();
  if (k === 'sellh') return vsSellH(+x);
  if (k === 'whats') return vsWhats(x);
  if (k === 'help') { vsCallHelp(); closeModal(); }
}
function vsBuy(r, n) { const cost = Math.ceil(vsPrice(r) * n); if (!vsPay({ gold: cost })) return; storeIn(vsC(), { [r]: n }); toast(`${n} ${r} beamed down into ${vsC().short}.`); vsAgain(); }
function vsBackOut(k) { const d = alState().vs.deals[k]; if (d) vsBreak(d, 'You backed out of a deal.'); }
function vsPledge() { const V = alState().vs; if (V.pledged) return; V.pledged = true; const C = vsC(); C.res.gold += VS.pledge.gold; V.deals.push({ kind: 'pledge', since: game.time, t0: game.time }); toast(`You promised: no nuclear weapons. ${fmtNum(VS.pledge.gold)} gold paid into ${C.short}.`); vsAgain(); }
function vsSellH(n0) { const V = alState().vs, n = vsSellHaulers(n0); if (n) { vsC().res.gold += n * VS.buyHaul.each; toast(`The Vel'Shari took ${n} of your haulers for ${fmtNum(n * VS.buyHaul.each)} gold.`); if (!V.soldH) { V.soldH = true; vsKept(null); } } vsAgain(); }
function vsWhats(kind) { const V = alState().vs; if (V.whats >= VS.whats.max) return; const box = kind === 'gold' ? { gold: VS.whats.gold } : { wood: VS.whats.wood }; if (!vsPay(box)) return; V.whats++; toast('🌈 A Shiny Whatchamacallit! (tap it in the corner of your inventory)'); updateWhats(); vsAgain(); }
function vsCallHelp() { const V = alState().vs; if (V.help) return; const box = { gold: VS.help.gold, iron: VS.help.iron, chips: VS.help.chips }; if (!vsPay(box)) return; V.help = true; krHelp(); }
// sealing a deal over the crystal (haggled: a quarter off, and they remember)
function vsDeal(kind, haggle, nid) {
  if (!haggle) return vsSeal(kind, false, nid);
  showModal(`<div class="md-title">Haggle?</div><div class="md-body">The envoy's skin flickers a dull colour. He will agree to a quarter off... and the Vel'Shari will remember that you bent the terms in your favour.</div>`, [{ label: 'Haggle', act: () => vsSeal(kind, true, nid) }, { label: 'Pay their price', cls: 'go', act: () => vsSeal(kind, false, nid) }]);
}
function vsSeal(kind, haggle, nid) {
  const V = alState().vs, m = haggle ? VS.haggle : 1, C = vsC();
  if (!C || V.state !== 'here') return;
  {
    if (kind === 'hover') { if (!vsPay({ gold: Math.round(VS.hover.gold * m) })) return; V.deals.push({ kind, until: game.time + VS.hover.mins * 60, t0: game.time }); hovRent(VS.hover.n); toast(`${VS.hover.n} hover-porters at your service for ${VS.hover.mins} minutes.`); }
    else if (kind === 'charts') { if (!vsPay({ gold: Math.round(VS.charts.gold * m), chips: Math.round(VS.charts.chips * m) })) return; V.charts = true; scopeAt = -1e9; vsKept(null); toast('Star charts: your telescope now sees the whole galaxy, every world in full.'); }
    else if (kind === 'timber') { V.deals.push({ kind, wood: VS.timber.wood, times: VS.timber.times, done: 0, next: game.time + VS.timber.every, mult: m, t0: game.time }); toast(`Timber pact sealed: ${VS.timber.wood} wood every ${VS.timber.every / 60} min from ${C.short}.`); }
    else if (kind === 'peace') { const n = game.nations[nid]; if (!n || !vsPay({ gold: Math.round(VS.peace.gold * m) })) return; setWar('P', n.id, false); V.deals.push({ kind, n: n.id, until: game.time + VS.peace.keep, t0: game.time }); toast(`${n.full} signs peace with you, before a Vel'Shari crystal.`); }
    else if (kind === 'info') { if (!vsPay({ gold: Math.round(VS.info.gold * m) })) return; V.info = true; if (haggle) V.haggled = true; vsInfo(); return; }
    if (haggle) V.haggled = true;
    vsAgain();
  }
}
// the information they sell once, about the Kraal: the light of nuclear weapons calls them
function vsInfo() {
  const V = alState().vs;
  V.follow = 'nukes';
  const txt = `"You have learned to split the atom. Others have, too. Some of them learned what the light of those weapons calls down out of the dark: it is seen a very long way off, and not everything that sees it is curious. Whatever you do, do not use them. We have seen worlds where that light was the last thing anyone chose to make."`;
  if (!vsRemote()) showModal(`<div class="md-title">👽 What they know</div><div class="md-body vs-info">${txt}</div>`, [{ label: 'Go on…', cls: 'go', act: vsPanel }]);
}
// they take haulers off your hands: empty, standing ones first, never a territory's last
function vsSellHaulers(n) {
  let left = n;
  forWorlds(() => {
    const per = {};
    for (const v of game.cars) per[v.country] = (per[v.country] || 0) + 1;
    const pick = game.cars.filter(v => !v.job && !boxSum(v.cargo || {})).concat(game.cars.filter(v => v.job || boxSum(v.cargo || {})));
    for (const v of pick) { if (left < 1) break; if ((per[v.country] || 0) <= 1) continue; if (v.job) dropCarJob(v); per[v.country]--; v.gone = true; left--; }
    game.cars = game.cars.filter(v => !v.gone);
  });
  return n - left;
}
// the Shiny Whatchamacallit, in the corner of your inventory
function updateWhats() {
  const V = alState().vs;
  let el = $('whats');
  if (!V.whats) { if (el) el.hidden = true; return; }
  if (!el) {
    el = document.createElement('button'); el.id = 'whats'; el.title = 'Shiny Whatchamacallit';
    el.addEventListener('click', e => { e.stopPropagation(); showModal(`<div class="md-title">🌈 Shiny Whatchamacallit ×${alState().vs.whats}</div><div class="md-body">You have no idea what to do with this but it's cool.</div>`, [{ label: 'Nice', cls: 'go', act: () => {} }]); });
    placeBadges(el);
  }
  el.hidden = false; el.textContent = '🌈' + (V.whats > 1 ? '×' + V.whats : '');
}
// the envoy on the map, and the ring in the sky over your home world
// a porter is drawn in a box clamp(z × 1.15, 12, 34) px (drawVehicles); the envoy stands as tall as that box
const vsSize = z => clamp(z * 1.15, 12, 34);
function drawVelshari(z) {
  const V = alState().vs;
  vaultDraw(V, z);
  if (V.state !== 'here' || WORLD !== 0) return;
  const [sx, sy] = toScreen(V.x, V.y);
  if (sx < -80 || sy < -80 || sx > cw + 80 || sy > ch + 80) return;
  if (z >= 1.2) {                                 // the size of one of your porters (owner, 2026-12-02), seen from the same zoom on
    const h = vsSize(z);
    cutVelshari(ctx, sx + h * 0.15, sy + h * 0.15, h, performance.now() / 1000, 0, 1);
    const bob = Math.sin(performance.now() / 250) * h * 0.05;
    ctx.save(); ctx.font = `900 ${Math.max(14, h * 0.4)}px ${CUT_SERIF}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.shadowColor = '#ffb000'; ctx.shadowBlur = 10;
    ctx.fillText('!', sx - h * 0.05, sy - h * 0.95 + bob); ctx.restore();
  } else {
    ctx.save(); ctx.fillStyle = '#ffd84a'; ctx.strokeStyle = '#4a2c8a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = `900 12px ${CUT_SERIF}`; ctx.textAlign = 'center'; ctx.fillText('!', sx, sy - 8); ctx.restore();
  }
}
function drawVsRing(z) {
  const V = alState().vs;
  if (V.state !== 'here' || WORLD !== 0 || z > 1.2) return;
  const [px, py] = toScreen(DISK.cx + DISK.R * 1.55, DISK.cy - DISK.R * 0.95), R = DISK.R * z * 0.38;
  if (R < 3) return;
  cutCaravanRing(ctx, px, py, R, performance.now() / 1000, 1, -0.28);
}
// tapping the envoy
function vsTap(sx, sy) {
  const V = alState().vs;
  if (V.state !== 'here' || WORLD !== 0) return false;
  const [x, y] = toScreen(V.x, V.y), h = vsSize(cam.zoom);
  if (Math.hypot(sx - x, sy - (y - h * 0.4)) > Math.max(26, h)) return false;   // (generous: he is small)
  vsPanel();
  return true;
}

// =====================================================================================================
// ---------- the Vel'Shari's hover-porters (rented) ----------
// They hover: no roads, ports or pads; they fly straight, and between worlds. Each carries a small rocket's load.
// Jobs: a building site's goods still in its settlement, else whatever one of your territories is shortest of that another
// (on any world) can spare. A list of their own (not your haulers).
// =====================================================================================================
function hovRent(n) {
  const A = alState(), V = A.vs, L = A.hov || (A.hov = []);
  for (let k = 0; k < n; k++) L.push({ id: (A.hovSeq = (A.hovSeq || 0) + 1), w: 0, x: V.x + (k - n / 2) * 1.5, y: V.y - 2, st: 'idle', cargo: {}, t: 0 });
}
function hovRecall(lost) {
  const A = alState();
  for (const p of A.hov || []) if (boxSum(p.cargo) && !lost) { const D = p.to && worldCountry(p.to.w, p.to.c); if (D) storeIn(D, p.cargo); }
  A.hov = [];
}
// a territory's goods that can be spared (keeps 80 and half its store)
const hovSpare = (C, r) => Math.max(0, (C.res[r] || 0) - Math.max(80, ((C.store && C.store[r]) || 0) * 0.5));
function hovJob(p) {
  const P = VS.hover;
  // 1) a building site waiting for goods that are already paid for (on the porter's world first)
  for (const w of [p.w, ...WORLDS.map(q => q.id).filter(q => q !== p.w)]) {
    if (!worldGenerated(w)) continue;
    const j = onWorld(w, () => {
      for (const b of siteBlds()) {
        const S = b.site; if (!S || !owner[b.i]) continue;
        const left = boxSum(siteHaul(S)) - (S.claim || 0);
        if (left < 5) continue;
        const C = countryAt(b.i), H = C && nearestSettlement(C, ...tileCenter(b.i));
        if (!H) continue;
        return { kind: 'site', w, site: b.i, from: tileCenter(H.i), to: tileCenter(b.i) };
      }
      return null;
    });
    if (j) return j;
  }
  // 2) a shortage: the most-short territory, from the one that can spare the most of that good (any worlds)
  let best = null, bs = 0;
  const terr = [];
  for (const P2 of WORLDS) if (worldGenerated(P2.id)) for (const { c } of worldTerritories(P2.id)) { const C = worldCountry(P2.id, c); if (C && C.alive && !terr.some(t => t.C === C)) terr.push({ w: P2.id, C }); }
  const busy = (alState().hov || []).filter(q => q !== p && q.job && q.job.kind === 'supply').map(q => q.job.dst.C.id + ':' + q.job.dst.w + ':' + q.job.r);
  for (const D of terr) for (const [r, need] of shortages(D.C)) {
    if (busy.includes(D.C.id + ':' + D.w + ':' + r)) continue;   // another porter is already bringing it
    for (const S of terr) {
      if (S.C === D.C) continue;
      const k = Math.min(need, hovSpare(S.C, r), P.cap);
      if (k > bs && k >= 20) { bs = k; best = { kind: 'supply', r, k, src: S, dst: D }; }
    }
  }
  return best;
}
// the place a territory's goods go in and out: its settlement nearest its middle
function hovHome(w, C) { return onWorld(w, () => { const S = nearestSettlement(C, C.lx, C.ly); return S ? tileCenter(S.i) : [C.lx, C.ly]; }); }
function hovStep(dt) {
  const A = alState(), L = A.hov;
  if (!L || !L.length) return;
  const P = VS.hover;
  for (const p of L) {
    if (p.st === 'space') { p.t -= dt; if (p.t <= 0) { p.w = p.nw; p.x = p.nx; p.y = p.ny; p.st = 'fly'; } continue; }
    if (p.st === 'idle') {
      p.t -= dt; if (p.t > 0) continue;
      const j = hovJob(p);
      if (!j) { p.t = 3; continue; }
      p.job = j;
      if (j.kind === 'site') {
        onWorld(j.w, () => { const b = buildingAt(j.site); if (b && b.site) { const take = Math.min(P.cap, boxSum(siteHaul(b.site)) - (b.site.claim || 0)); j.take = take; b.site.claim = (b.site.claim || 0) + take; } });
        hovGo(p, j.w, ...j.from, 'load');
      } else hovGo(p, j.src.w, ...hovHome(j.src.w, j.src.C), 'load');
      continue;
    }
    if (p.st === 'fly') {
      const d = Math.hypot(p.tx - p.x, p.ty - p.y), s = P.speed * dt;
      if (d > s) { p.x += (p.tx - p.x) / d * s; p.y += (p.ty - p.y) / d * s; continue; }
      p.x = p.tx; p.y = p.ty;
      hovArrive(p);
    }
  }
}
// off to (x, y) on world w (straight across, or up and across space to another world)
function hovGo(p, w, x, y, act) {
  p.act = act;
  if (w !== p.w) { p.st = 'space'; p.t = P_HOP(); p.nw = w; p.nx = x; p.ny = y - 3; p.tx = x; p.ty = y; return; }
  p.st = 'fly'; p.tx = x; p.ty = y;
}
const P_HOP = () => VS.hover.hop;
function hovArrive(p) {
  const j = p.job, P = VS.hover;
  if (!j) { p.st = 'idle'; return; }
  if (p.act === 'load') {
    if (j.kind === 'site') {
      onWorld(j.w, () => { const b = buildingAt(j.site); if (b && b.site) { p.cargo = takeUpTo(siteHaul(b.site), j.take || P.cap); } });
      if (!boxSum(p.cargo)) { p.st = 'idle'; p.job = null; return; }
      return hovGo(p, j.w, ...j.to, 'drop');
    }
    const S = j.src.C, k = Math.floor(Math.min(j.k, hovSpare(S, j.r)));
    if (k < 1) { p.st = 'idle'; p.job = null; return; }
    S.res[j.r] -= k; p.cargo = { [j.r]: k };
    return hovGo(p, j.dst.w, ...hovHome(j.dst.w, j.dst.C), 'drop');
  }
  if (p.act === 'drop') {
    if (j.kind === 'site') onWorld(j.w, () => { const b = buildingAt(j.site); if (b && b.site) { const S = b.site; S.hauled = S.hauled || {}; for (const r in p.cargo) S.hauled[r] = (S.hauled[r] || 0) + p.cargo[r]; S.claim = Math.max(0, (S.claim || 0) - (j.take || 0)); siteCheck(b); } else { const C = countryAt(j.site); if (C) storeIn(C, p.cargo); } });
    else storeIn(j.dst.C, p.cargo);
    p.cargo = {}; p.job = null; p.st = 'idle'; p.t = 0.5;
  }
}
// drawn: a gold disc hovering, with a glow under it and its load on top
function drawHover(z) {
  const L = alState().hov;
  if (!L || !L.length) return;
  for (const p of L) {
    if (p.w !== WORLD || p.st === 'space') continue;
    const [sx, sy] = toScreen(p.x, p.y);
    if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) continue;
    const s = clamp(z * 0.9, 3, 16), bob = Math.sin(performance.now() / 300 + p.id) * s * 0.15;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx + s * 0.4, sy + s * 0.5, s * 0.9, s * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(sx, sy - s * 0.6 + bob, 0, sx, sy - s * 0.6 + bob, s * 1.6); g.addColorStop(0, 'rgba(120,220,255,0.5)'); g.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy - s * 0.6 + bob, s * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b84a'; ctx.strokeStyle = '#5a3c14'; ctx.lineWidth = Math.max(1, s * 0.12);
    ctx.beginPath(); ctx.ellipse(sx, sy - s * 0.6 + bob, s, s * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (boxSum(p.cargo)) { ctx.fillStyle = '#9a6b3a'; ctx.fillRect(sx - s * 0.45, sy - s * 1.15 + bob, s * 0.9, s * 0.5); }
    ctx.fillStyle = '#59d8ff'; ctx.beginPath(); ctx.arc(sx, sy - s * 0.6 + bob, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// =====================================================================================================
// ---------- the Kraal Swarm ----------
// A hive-asteroid falls on a world (more often one with thin or no air; a little more often where more lives). The
// swarm holds land tile by tile, eating everything on it (your land, the nations', buildings, settlements and their
// people), spreading faster the more it holds (spawning mounds). Abilities from real insects: army ants bridge water
// with their own bodies, bombardier acid eats walls, termites tunnel under them, locusts strip the land, trapdoor ambushes
// take haulers, parasitoid eggs ride wounded troops and haulers home and hatch there; in a creative game also Ravenous
// Consumption and Group Predation (owner). Your forts and bases near it fight it by themselves; troops sent with Attack
// push into it; only the queen-hive's death ends it (troops, or a nuke on it). Left alone it eats the world, and a grown
// queen-hive throws a new hive-asteroid at another world.
// =====================================================================================================
const KRN = {
  seed: 4, base: 3, perMound: 2.2, moundEvery: 1500,   // tiles a second: 3 + 2.2 a mound; a mound per 1,500 tiles (AI's)
  water: 4, mountain: 2, tunnel: 0.15, tunnelReach: [4, 8], acid: 0.2,
  bugs: 150,                                           // bodies a tile, for the ☣ count
  fortR: 10, clear: 0.35, bite: 0.004, ageBite: 1200,  // forts fight what's within 10 tiles
  egg: 0.01, eggTime: [60, 120], ambush: 0.25, eggCarry: 0.25,
  queenHp: 400, queenGrow: 0.4, queenMax: 3000, queenHit: 0.15, queenBite: 0.02,
  spreadAge: 1200, spreadHeld: 2500, spreadLead: [90, 180],
  ravenous: { tile: 0.002, building: 0.05, settlement: 0.3, troop: 0.004, hauler: 0.02, half: 30, max: 3 },   // creative only
  predation: { ratio: 1.5, rate: 0.03 },              // creative only: surrounded troops lose 3% a second to the swarm
  helpRate: 300,
};
const KR = { m: {}, front: {}, cv: {}, img: {}, dirty: {}, count: {}, budget: {}, fightT: 0, ambT: 0, flushT: 0, said: {} };
const krActive = () => { const K = alState().kr; return K.state === 'here' && K.hives.some(h => !h.dead); };
const krWorldName = w => w === 0 ? 'Earth' : WORLDS[w].name;
// the swarm's land on world w (decoded from the save the first time it's asked for)
function krMap(w) {
  if (KR.m[w]) return KR.m[w];
  const K = alState().kr, enc = K.maps && K.maps[w];
  if (!enc) return null;
  const m = KR.m[w] = new Uint8Array(N); KR.front[w] = []; KR.count[w] = 0;
  let i = 0;
  for (let k = 0; k < enc.length; k += 2) { const v = enc[k], n = enc[k + 1]; if (v) for (let j = 0; j < n; j++) { m[i + j] = 1; KR.count[w]++; } i += n; }
  for (let t = 0; t < N; t++) if (m[t]) { KR.front[w].push(t); krPix(w, t, true); }
  return m;
}
function krNewMap(w) { if (!KR.m[w]) { KR.m[w] = new Uint8Array(N); KR.front[w] = []; KR.count[w] = 0; } return KR.m[w]; }
// for saving: runs of [value, length]
function krSaveMaps() {
  const K = alState().kr, out = {};
  for (const w in KR.m) { const m = KR.m[w], enc = []; let v = m[0], n = 0; for (let i = 0; i < N; i++) { if (m[i] === v) n++; else { enc.push(v, n); v = m[i]; n = 1; } } enc.push(v, n); out[w] = enc; }
  for (const w in K.maps || {}) if (!(w in out)) out[w] = K.maps[w];
  K.maps = out;
}
// the picture of it (1 px a tile, like the territory layers), updated a pixel at a time
function krPix(w, i, on) {
  if (!KR.cv[w]) { const c = document.createElement('canvas'); c.width = W; c.height = H; KR.cv[w] = c; KR.img[w] = c.getContext('2d').createImageData(W, H); }
  const d = KR.img[w].data, o = i * 4, x = i % W, y = (i / W) | 0;
  if (on) { const v = (x * 7 + y * 13) % 9; d[o] = 22 + v * 2; d[o + 1] = 12 + v; d[o + 2] = 8 + v; d[o + 3] = 225; } else d[o + 3] = 0;
  const b = KR.dirty[w] || (KR.dirty[w] = [x, y, x, y]);
  if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
}
function drawKraalLayer() {
  const c = KR.cv[WORLD];
  if (!c || !KR.count[WORLD]) return;
  const b = KR.dirty[WORLD];
  if (b && (performance.now() - KR.flushT > 200)) { KR.flushT = performance.now(); c.getContext('2d').putImageData(KR.img[WORLD], 0, 0, b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1); KR.dirty[WORLD] = null; }
  drawWorldImage(c);
}
// ---------- planning the fall: which world, where, and how much warning the astronomers give ----------
function krPick() {
  const C = [];
  for (const P of WORLDS) {
    if (!worldGenerated(P.id)) continue;
    let life = 0;
    onWorld(P.id, () => { for (const c of game.countries) if (c.alive) life += c.people; life += game.cars.length; for (const b of garrisons()) life += b.units || 0; if (!P.id) for (const n of game.nations) if (n.alive) life += n.people + (n.units || 0); });
    const air = P.id === 0 ? 1 : P.id === 1 ? 3 : 2;                   // the Moon has no air, Aries little: hit more often
    C.push({ w: P.id, wt: air, life });
  }
  const tot = C.reduce((a, c) => a + c.life, 0) || 1;
  for (const c of C) c.wt *= 1 + 0.5 * c.life / tot;                   // a little more often where more lives
  let r = Math.random() * C.reduce((a, c) => a + c.wt, 0), w = C[0].w;
  for (const c of C) { r -= c.wt; if (r <= 0) { w = c.w; break; } }
  const spot = onWorld(w, krRandomSpot);           // anywhere on that world's land (owner, 2026-12-02: randomised)
  return { w, x: spot[0], y: spot[1] };
}
// a random spot on the land of the world in hand (every land tile as likely as any other; not the sea or the polar ice)
function krRandomSpot() {
  for (let k = 0; k < 20000; k++) { const room = k < 6000 ? 5 : k < 12000 ? 2 : 0;   // (2.0.2) open ground, not on top of a building or a resource
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * DISK.R * 0.95, x = Math.floor(DISK.cx + Math.cos(a) * d), y = Math.floor(DISK.cy + Math.sin(a) * d); if (inb(x, y) && isLand(idx(x, y)) && (!room || vEmpty(x, y, room, V_NONE)) && biome[idx(x, y)] !== POLAR) return [x + 0.5, y + 0.5]; }
  return [DISK.cx, DISK.cy];
}
function krLead() {
  const L = clamp(scopeLevel(), 0, 5), P = AL.warn[L], tot = P.reduce((a, b) => a + b, 0);
  let r = Math.random() * tot, k = 0;
  for (; k < P.length; k++) { r -= P[k]; if (r <= 0) break; }
  const [a, b] = AL.warnSpan[Math.min(k, 4)];
  return k === 0 ? 0 : a + Math.random() * (b - a);
}
function krPlan(K) {
  const p = krPick();
  K.w = p.w; K.x = p.x; K.y = p.y;
  const lead = krLead();
  K.warnAt = lead > 0 ? Math.max(game.time, K.at - lead) : null;
}
function krWarn(K, next) {
  const P = next || K;
  notify('🔭 Astronomers', `Astronomers detect a meteor heading in the direction of ${krWorldName(P.w)}.`, null, null, () => { if (P.w !== WORLD) viewWorld(P.w); }, true);
}
// it lands: the hive on that world, a first patch round it, the scene (the first time)
function krLand(K, first, P = K) {
  const w = P.w;
  K.state = 'here'; if (first) { K.at = null; typeof musCue === 'function' && musCue('alien'); }
  const hive = { w, x: P.x, y: P.y, age: 0, hp: KRN.queenHp, dead: false, mounds: [] };
  K.hives.push(hive);
  onWorld(w, () => { krNewMap(w); krSeed(w, Math.floor(P.x), Math.floor(P.y), KRN.seed); });
  if (first) {
    saveGame();
    if (WORLD !== w) viewWorld(w);
    cutPlay('kraal');
    if (CUT.on) { CUT.S.land = { x: P.x, y: P.y }; CUT.v0 = { x: P.x, y: P.y, zoom: cutPlanetZoom(1) * 2.2, rot: cam.rot }; }
    cutLater(() => notify('☣ The Kraal', `The Kraal Swarm has landed on ${krWorldName(w)}. Your forts and bases near it will fight. Only killing its queen-hive will end it: tap the swarm to send troops.`, null, null, () => krFocus(), true));
  } else notify('☣ The Kraal', `A hive-asteroid has struck ${krWorldName(w)}. The swarm is there now.`, null, null, () => krFocus(w), true);
}
// a patch of swarm round (x, y), radius r (the landing; eggs hatching; tunnels coming up)
function krSeed(w, x, y, r) {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (dx * dx + dy * dy > r * r || !inb(x + dx, y + dy)) continue;
    const i = idx(x + dx, y + dy);
    if (isLand(i) && !KR.m[w][i]) krTake(w, i);
  }
}
// the swarm takes a tile: everything on it is eaten (your land, a nation's, its buildings, a settlement's people)
function krTake(w, i) {
  const m = KR.m[w], x = i % W, y = (i / W) | 0, K = alState().kr, R = KRN.ravenous, cr = !!game.debug;
  let meal = R.tile;
  if (owner[i]) {
    const c = countryAt(i);
    if (c && building[i] === BLD_CODE.settlement) { loseSettlement(i); meal = R.settlement; }
    if (NET[i] & 2) { const wl = wallAtTile(i); if (wl) damageWall(wl, wallMax(wl)); }
    if (c) { c.tiles--; c.sx -= x; c.sy -= y; if (c.tiles) { c.lx = c.sx / c.tiles + 0.5; c.ly = c.sy / c.tiles + 0.5; } if (biome[i] === MOUNTAIN) c.geo.mtn--; else if (biome[i] === DESERT) c.geo.desert--; if (isCoastal(i)) c.geo.coast--; }
    if (c && game.style) game.style.lost = (game.style.lost || 0) + 1;
    owner[i] = 0; countryOf[i] = -1; game.ownedCount--; frontier.delete(i);
    game.netDirty = true; game.landDirty = game.bldDirty = true;
  } else if (aiOf[i]) {
    const n = game.nations[aiOf[i] - 1];
    if (building[i] === BLD_CODE.settlement) { loseSettlement(i); meal = R.settlement; }
    n.tiles--; n.sx -= x; n.sy -= y; if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; }
    n.lastBy = 'K';
    aiOf[i] = 0; game.bldDirty = true;
  }
  if (building[i]) { if (meal < R.building) meal = R.building; const b = buildingAt(i); if (b && b.units) b.units = 0; removeBuilding(i); }
  m[i] = 1; KR.count[w] = (KR.count[w] || 0) + 1; KR.front[w].push(i);
  paintTerr(i);
  for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) paintTerr(idx(x + dx, y + dy));
  krPix(w, i, true);
  if (cr) K.boost = Math.min(R.max, (K.boost || 0) + meal);   // Ravenous Consumption: they breed faster after a meal
}
// a tile won back from it
function krClear(w, i) {
  const m = KR.m[w];
  if (!m || !m[i]) return;
  m[i] = 0; KR.count[w]--; krPix(w, i, false);
  const x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) { const nb = idx(x + dx, y + dy); if (m[nb]) KR.front[w].push(nb); if (owner[nb]) frontier.add(i); }
}
// what taking a tile costs the swarm (and the defenders' answer), or -1: not this time
function krCost(w, from, i) {
  if (!isLand(i)) return biome[i] === OCEAN ? KRN.water : -1;   // army ants bridge water with their own bodies
  let c = biome[i] === MOUNTAIN ? KRN.mountain : 1;
  if (owner[i] && (NET[i] & 2)) {                                  // a wall: bombardier acid eats it; sometimes they tunnel under
    const wl = wallAtTile(i);
    if (wl && !wl.breached) {
      damageWall(wl, wallMax(wl) * KRN.acid);
      if (Math.random() < KRN.tunnel) {
        const fx = from % W, fy = (from / W) | 0, dx = i % W - fx, dy = ((i / W) | 0) - fy, k = KRN.tunnelReach[0] + Math.random() * (KRN.tunnelReach[1] - KRN.tunnelReach[0]);
        const tx = Math.round(fx + dx * k), ty = Math.round(fy + dy * k);
        if (inb(tx, ty) && isLand(idx(tx, ty))) { krSeed(w, tx, ty, 1); krSay('tunnel', 'The Kraal tunnelled under your wall and came up behind it.'); }
      }
      return -1;
    }
  }
  const b = building[i] ? buildingAt(i) : null;
  if (b && (b.units || 0) >= 1) { b.units = Math.max(0, b.units - 1.5); return -1; }   // a garrison standing its ground
  if (aiOf[i]) { const n = game.nations[aiOf[i] - 1]; if ((n.units || 0) >= 1) { n.units -= 0.6; if (Math.random() < 0.35) return -1; } }
  return c;
}
// a note now and then (not every time)
function krSay(k, msg, gap = 45) { if ((KR.said[k] || -1e9) + gap > game.time) return; KR.said[k] = game.time; toast('☣ ' + msg); }
// ---------- each step ----------
function krStep(dt) {
  const K = alState().kr;
  KRW = KR.m[WORLD] || null;
  if (K.state !== 'here') return;
  const cr = !!game.debug, R = KRN.ravenous;
  if (cr && K.boost) K.boost *= Math.pow(0.5, dt / R.half);
  // eggs hatching
  for (const e of K.eggs) if (!e.done && game.time >= e.at) { e.done = true; if (K.hives.some(h => h.w === e.w && !h.dead) && worldGenerated(e.w)) onWorld(e.w, () => { krNewMap(e.w); krSeed(e.w, Math.floor(e.x), Math.floor(e.y), 2); }); krSay('egg', `Eggs hatched inside your land on ${krWorldName(e.w)}: something your troops or haulers carried home.`); }
  K.eggs = K.eggs.filter(e => !e.done);
  // a second hive-asteroid on its way
  if (K.next) { if (K.next.warnAt != null && !K.next.warned && game.time >= K.next.warnAt) { K.next.warned = true; krWarn(K, K.next); } if (game.time >= K.next.at) { const P = K.next; K.next = null; krLand(K, false, P); } }
  if (K.help && game.time >= K.help.until) krHelpEnd();
  KR.fightT += dt; KR.ambT += dt;
  const fight = KR.fightT >= 1, amb = KR.ambT >= 2;
  if (fight) KR.fightT = 0; if (amb) KR.ambT = 0;
  for (const h of K.hives) {
    if (h.dead && !KR.count[h.w]) continue;
    if (!worldGenerated(h.w)) continue;
    onWorld(h.w, () => {
      krMap(h.w) || krNewMap(h.w);
      if (h.dead) return krCollapse(h.w, dt);
      if (K.hives.indexOf(h) !== K.hives.findIndex(q => q.w === h.w && !q.dead)) return;   // one hive does a world's spreading
      h.age += dt; h.hp = Math.min(KRN.queenMax, h.hp + KRN.queenGrow * dt);
      krSpread(h, dt, cr);
      if (fight) krFight(h, cr);
      if (amb) krAmbush(h);
      if (K.help) krHelpStep(h, dt);
      krMounds(h);
      if (!K.next && !h.launched && h.age > KRN.spreadAge && KR.count[h.w] > KRN.spreadHeld) krLaunch(h);
    });
  }
  if (K.hives.length && K.hives.every(h => h.dead) && WORLDS.every(P => !KR.count[P.id])) { K.state = 'over'; notify('☣ The Kraal are gone', 'Every queen-hive is dead and the swarm has died with them. The land they held is empty, and yours to take back.', null, null, null, true); }
}
function krSpread(h, dt, cr) {
  const w = h.w, m = KR.m[w], F = KR.front[w], K = alState().kr;
  const mounds = 1 + Math.floor((KR.count[w] || 0) / KRN.moundEvery);
  const rate = (KRN.base + KRN.perMound * mounds) * (1 + (cr ? K.boost || 0 : 0));
  KR.budget[w] = (KR.budget[w] || 0) + rate * dt;
  let tries = 0;
  while (KR.budget[w] >= 1 && F.length && tries++ < 4000) {
    const r = (Math.random() * F.length) | 0, t = F[r];
    if (!m[t]) { F[r] = F[F.length - 1]; F.pop(); continue; }
    const x = t % W, y = (t / W) | 0, [dx, dy] = DIRS8[(Math.random() * 8) | 0], nx = x + dx, ny = y + dy;
    if (!inb(nx, ny)) continue;
    const nb = idx(nx, ny);
    if (m[nb] || biome[nb] === ICE || biome[nb] === VOID) {
      let open = false;
      for (const [ex, ey] of DIRS8) { if (inb(x + ex, y + ey)) { const q = idx(x + ex, y + ey); if (!m[q] && biome[q] !== ICE && biome[q] !== VOID) { open = true; break; } } }
      if (!open) { F[r] = F[F.length - 1]; F.pop(); }
      continue;
    }
    const c = krCost(w, t, nb);
    KR.budget[w] -= c < 0 ? 1 : c;
    if (c >= 0) krTake(w, nb);
  }
  if (KR.budget[w] > 50) KR.budget[w] = 50;
}
// your forts, bases and garrisoned settlements near the swarm fight it by themselves
function krFight(h, cr) {
  const w = h.w, m = KR.m[w], us = unitStats(), K = alState().kr, R = KRN.fortR;
  for (const b of garrisons()) {
    if ((b.units || 0) < 1) continue;
    const bx = b.i % W, by = (b.i / W) | 0, held = [];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (!inb(bx + dx, by + dy)) continue; const i = idx(bx + dx, by + dy); if (m[i]) held.push([dx * dx + dy * dy, i]); }
    if (!held.length) continue;
    const p = held.length;
    b.krWork = (b.krWork || 0) + KRN.clear * Math.sqrt(b.units * us.atk);
    held.sort((a, c) => a[0] - c[0]);
    let k = 0;
    while (b.krWork >= 1 && k < held.length) { krClear(w, held[k++][1]); b.krWork -= 1; }
    b.krWork = Math.min(b.krWork, 20);
    let loss = p * KRN.bite * (1 + h.age / KRN.ageBite) / us.hp;
    if (cr && p > b.units * KRN.predation.ratio) { loss += b.units * KRN.predation.rate; krSay('pred' + b.i, `Your troops at ${(countryAt(b.i) || {}).short || 'the front'} are being dragged out of their ranks into the swarm and torn apart.`, 60); }
    loss = Math.min(b.units, loss);
    b.units -= loss;
    if (cr) K.boost = Math.min(KRN.ravenous.max, (K.boost || 0) + loss * KRN.ravenous.troop);
    if (loss > 0 && Math.random() < KRN.egg) K.eggs.push({ w, x: bx + (Math.random() - 0.5) * 12, y: by + (Math.random() - 0.5) * 12, at: game.time + KRN.eggTime[0] + Math.random() * (KRN.eggTime[1] - KRN.eggTime[0]) });
    krSay('fight' + b.i, `Your troops at ${(countryAt(b.i) || {}).short || 'the front'} are fighting the Kraal.`, 90);
  }
}
// trapdoor ambushes: haulers passing close to the swarm are dragged under (a few get away, carrying eggs)
function krAmbush(h) {
  const w = h.w, m = KR.m[w], K = alState().kr;
  let lost = 0;
  for (const v of game.cars) {
    if (!v.moving || v.egg) continue;
    const x = Math.floor(v.x), y = Math.floor(v.y);
    let near = false;
    for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (inb(x + dx, y + dy) && m[idx(x + dx, y + dy)]) { near = true; break; }
    if (!near || Math.random() > KRN.ambush) continue;
    if (Math.random() < KRN.eggCarry) { v.egg = game.time + KRN.eggTime[0] + Math.random() * (KRN.eggTime[1] - KRN.eggTime[0]); continue; }
    if (v.job) dropCarJob(v);
    v.gone = true; lost++;
  }
  for (const v of game.cars) if (v.egg && game.time >= v.egg && !v.gone) { if (v.job) dropCarJob(v); v.gone = true; K.eggs.push({ w, x: v.x, y: v.y, at: game.time }); }
  if (lost || game.cars.some(v => v.gone)) {
    game.cars = game.cars.filter(v => !v.gone);
    if (lost) { if (game.debug) K.boost = Math.min(KRN.ravenous.max, (K.boost || 0) + lost * KRN.ravenous.hauler); krSay('amb', `Kraal burst out of the ground and dragged ${lost} of your haulers under.`, 30); }
  }
}
// spawning mounds: one per 1,500 tiles held, on its land
function krMounds(h) {
  const want = 1 + Math.floor((KR.count[h.w] || 0) / KRN.moundEvery), m = KR.m[h.w];
  h.mounds = h.mounds.filter(i => m[i]);
  for (let k = 0; h.mounds.length < want && k < 30; k++) { const F = KR.front[h.w]; const t = F[(Math.random() * F.length) | 0]; if (t != null && m[t]) h.mounds.push(t); }
}
// a grown queen-hive throws a new hive-asteroid at another world (where you have land, and no swarm yet)
function krLaunch(h) {
  const K = alState().kr;
  const to = WORLDS.filter(P => P.id !== h.w && worldGenerated(P.id) && alSettled(P.id) && !K.hives.some(q => q.w === P.id && !q.dead));
  if (!to.length) return;
  h.launched = true;
  const P = to[(Math.random() * to.length) | 0];
  const spot = onWorld(P.id, krRandomSpot);
  const at = game.time + KRN.spreadLead[0] + Math.random() * (KRN.spreadLead[1] - KRN.spreadLead[0]), lead = krLead();
  K.next = { w: P.id, x: spot[0], y: spot[1], at, warnAt: lead > 0 ? Math.max(game.time, at - lead) : null };
}
// the queen-hive is dead: the swarm on that world dies off
function krQueenDies(h, how) {
  if (h.dead) return;
  h.dead = true;
  if (h.w === WORLD || !game.over) give('chitin', 'The Kraal');   // 2.0 (js/68)
  notify('☣ The queen-hive is dead', `${how} The Kraal on ${krWorldName(h.w)} are dying.`, null, null, null, true);
}
function krCollapse(w, dt) {
  const F = KR.front[w], m = KR.m[w];
  let n = Math.ceil(600 * dt);
  for (let t = 0; t < N && n > 0; t++) if (m[t]) { krClear(w, t); n--; }
  if (!KR.count[w]) KR.front[w] = [];
}
// a blast (missile, bomb, nuke) clears the swarm under it; a nuke on the queen-hive kills it
function krBlast(x, y, R, nuke) {
  const K = alState().kr, w = WORLD, m = KR.m[w];
  if (!m || K.state !== 'here') return;
  const cx = Math.floor(x), cy = Math.floor(y), r = Math.ceil(R);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= R * R && inb(cx + dx, cy + dy)) krClear(w, idx(cx + dx, cy + dy));
  for (const h of K.hives) if (h.w === w && !h.dead && Math.hypot(h.x - x, h.y - y) <= R + 1) { if (nuke) krQueenDies(h, 'A nuclear blast burned it out.'); else { h.hp -= 250; if (h.hp <= 0) krQueenDies(h, 'Your missiles broke it open.'); } }
}
// ---------- your troops against it ----------
function krAttack(tx, ty, queen) {
  const K = alState().kr;
  const h = K.hives.find(q => q.w === WORLD && !q.dead);
  if (queen && !h) return toast('No queen-hive on this world.');
  if (queen) { tx = h.x; ty = h.y; }
  // the troops set out from your land nearest the target
  let best = -1, bd = Infinity;
  const reach = strikeReach() + 10, cx = Math.floor(tx), cy = Math.floor(ty);
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) { if (!inb(cx + dx, cy + dy)) continue; const i = idx(cx + dx, cy + dy); if (owner[i]) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } } }
  if (best < 0) return toast(`The swarm there is too far from your land: your troops strike up to ${reach} tiles out.`);
  const T = countryAt(best), [sx, sy] = tileCenter(best);
  const all = garrisons().filter(b => (b.units || 0) >= 1), avail = all.reduce((a, b) => a + Math.floor(b.units), 0), want = Math.floor(avail * game.troopPct / 100);
  if (want < 1) return toast('No troops ready on this world.');
  const at = { id: attackId++, kraal: true, nation: -1, queen: !!queen, tx, ty, units: 0, coming: 0, work: 0, lx: sx, ly: sy, country: T.id, start: 0 };
  let left = want;
  for (const b of all.sort((p, q) => tileDist(p.i, sx, sy) - tileDist(q.i, sx, sy))) {
    if (left < 1) break;
    const r = armyRoute(b.i, sx, sy, T); if (!r) continue;
    const k = Math.min(Math.floor(b.units), left); if (k < 1) continue;
    sendArmy(b, k, r, 'attack', { attack: at.id }); at.coming += k; left -= k;
  }
  if (at.coming < 1) return toast(`None of your troops can reach ${T.short} from here.`);
  at.start = at.coming;
  game.attacks.push(at);
  toast(`${at.coming} ${unitStats().type.name} march ${queen ? 'on the queen-hive' : 'into the swarm'}.`);
}
function krStepAttack(at, dt) {
  const K = alState().kr, w = WORLD, m = KR.m[w];
  if (at.units < 0.5) { if (at.coming < 0.5) at.done = true; return; }
  if (!m) { at.done = true; return; }
  const h = K.hives.find(q => q.w === w && !q.dead), us = unitStats(), cr = !!game.debug;
  if (at.queen) { if (!h) { at.done = true; return; } at.tx = h.x; at.ty = h.y; }
  const cx = Math.floor(at.lx), cy = Math.floor(at.ly);
  let p = 0;
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (inb(cx + dx, cy + dy) && m[idx(cx + dx, cy + dy)]) p++;
  let loss = p * 0.006 * (1 + (h ? h.age : 0) / KRN.ageBite) / us.hp * dt;
  if (cr && p > at.units * KRN.predation.ratio) { loss += at.units * KRN.predation.rate * dt; krSay('predA', 'Your soldiers are being pulled out of the column into the swarm and torn apart.', 60); }
  loss = Math.min(at.units, loss); at.units -= loss; at.lost = (at.lost || 0) + loss;
  if (loss > 0 && Math.random() < KRN.egg * dt) K.eggs.push({ w, x: at.lx, y: at.ly, at: game.time + KRN.eggTime[0] + Math.random() * 60 });
  // at the queen-hive: the last fight
  if (h && Math.hypot(at.lx - h.x, at.ly - h.y) < 2.5) {
    h.hp -= KRN.queenHit * at.units * us.atk * dt;
    const bite = Math.min(at.units, KRN.queenBite * h.hp / us.hp * dt); at.units -= bite; at.lost = (at.lost || 0) + bite;
    if (h.hp <= 0) { krQueenDies(h, 'Your troops broke into the queen-hive and killed it.'); at.done = true; }
    return;
  }
  at.work += (1 + 0.4 * Math.sqrt(at.units * us.atk)) * dt;
  while (at.work >= 1 && at.units >= 0.5) {
    const x0 = Math.floor(at.lx), y0 = Math.floor(at.ly);
    let best = -1, bd = Math.hypot(at.lx - at.tx, at.ly - at.ty);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (!inb(x0 + dx, y0 + dy)) continue;
      const i = idx(x0 + dx, y0 + dy);
      if (!m[i]) continue;
      const d = Math.hypot(x0 + dx + 0.5 - at.tx, y0 + dy + 0.5 - at.ty);
      if (d < bd + 1.5) { if (best < 0 || d < bd) { bd = d; best = i; } }
    }
    if (best >= 0) { krClear(w, best); at.killed = (at.killed || 0) + KRN.bugs; at.lx = best % W + 0.5; at.ly = ((best / W) | 0) + 0.5; at.work -= 1; continue; }
    const d = Math.hypot(at.tx - at.lx, at.ty - at.ly);
    if (d < 2) { at.done = true; break; }                         // the ground they were sent to is clear
    at.lx += (at.tx - at.lx) / d; at.ly += (at.ty - at.ly) / d; at.work -= 0.5;
  }
}
function krEndAttack(at) {
  if (at.units >= 1) {
    const g = garrisons().sort((p, q) => tileDist(p.i, at.lx, at.ly) - tileDist(q.i, at.lx, at.ly))[0];
    if (g) g.units = (g.units || 0) + Math.floor(at.units);
  }
  if (at.start >= 1) toast(`Your troops are back from the swarm: ${fmtNum(at.killed || 0)} Kraal killed, ${Math.round(at.lost || 0)} of yours lost${at.units >= 1 ? `, ${Math.floor(at.units)} back in their fort` : ''}.`);
}
// ---------- the Vel'Shari's legions ----------
function krHelp() {
  const K = alState().kr;
  K.help = { until: game.time + VS.help.secs };
  notify("👽 The Vel'Shari answer", 'Their legions are coming down on the swarm. Golden skiffs fill the sky.', null, null, () => krFocus(), true);
}
function krHelpStep(h, dt) {
  const w = h.w, F = KR.front[w], m = KR.m[w];
  let n = KRNhelp(dt);
  for (let k = 0; k < 6 * n && n > 0 && F.length; k++) { const t = F[(Math.random() * F.length) | 0]; if (m[t]) { krClear(w, t); n--; } }
  h.hp -= 6 * dt;
}
const KRNhelp = dt => Math.ceil(KRN.helpRate * dt);
function krHelpEnd() {
  const K = alState().kr; K.help = null;
  for (const h of K.hives) if (!h.dead) { if (Math.random() < VS.help.win) krQueenDies(h, "The Vel'Shari's legions cut their way to the queen-hive and burned it out."); else { h.hp *= 0.3; notify("👽 The Vel'Shari withdraw", `They broke the swarm's back on ${krWorldName(h.w)}, but its queen-hive still lives. Finish it.`, null, null, null, true); } }
}
// ---------- seeing it ----------
function krFocus(w) {
  const K = alState().kr, h = K.hives.find(q => !q.dead && (w == null || q.w === w)) || K.hives[0];
  if (!h) return;
  if (h.w !== WORLD) viewWorld(h.w);
  stopFollow(); cam.anim = { x0: cam.x, y0: cam.y, z0: cam.zoom, x1: h.x, y1: h.y, z1: Math.max(3, cam.zoom), t: 0 };
}
function krCount() { let t = 0; for (const w in KR.count) t += KR.count[w] || 0; return t * KRN.bugs; }
// the ☣ badge under the top bar: how many, where; tap: to the queen-hive
function krBadge() {
  const K = alState().kr;
  let el = $('kr-badge');
  const on = K.state === 'here' && krCount() > 0;
  if (!on) { if (el) el.classList.remove('show'); return; }
  if (!el) { el = document.createElement('button'); el.id = 'kr-badge'; el.addEventListener('click', e => { e.stopPropagation(); krFocus(); }); placeBadges(el); }   // in the top bar, beside your goods
  const worlds = WORLDS.filter(P => KR.count[P.id]).map(P => P.id === 0 ? 'Earth' : P.short).join(', ');
  el.textContent = `☣ ${fmtNum(krCount())} Kraal · ${worlds}`;
  el.classList.add('show');
}
// the mounds, the queen-hive, the bodies seething on its land up close, the Vel'Shari's skiffs
function drawKraal(z) {
  const K = alState().kr, m = KR.m[WORLD];
  if (!m || !KR.count[WORLD]) return;
  const t = performance.now() / 1000;
  if (z >= 5) {                                    // the bodies, seething
    const c = [toWorld(0, 0), toWorld(cw, 0), toWorld(0, ch), toWorld(cw, ch)];
    const x0 = Math.max(0, Math.floor(Math.min(...c.map(p => p[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...c.map(p => p[0]))));
    const y0 = Math.max(0, Math.floor(Math.min(...c.map(p => p[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...c.map(p => p[1]))));
    ctx.fillStyle = 'rgba(150,120,80,0.9)';          // (lit backs of chitin, so they show on the dark stain)
    let n = 0;
    const s = Math.max(1, z * 0.12);
    for (let y = y0; y <= y1 && n < 4000; y++) for (let x = x0; x <= x1 && n < 4000; x++) {
      if (!m[idx(x, y)]) continue;
      for (let k = 0; k < 2; k++) {
        const ph = (x * 12.9898 + y * 78.233 + k * 3.1) % 6.283, px = x + 0.5 + Math.sin(t * 1.7 + ph) * 0.35, py = y + 0.5 + Math.cos(t * 1.3 + ph * 2) * 0.35;
        const [sx, sy] = toScreen(px, py); ctx.fillRect(sx, sy, s * 2, s); n++;
      }
    }
  }
  for (const h of K.hives) {
    if (h.w !== WORLD) continue;
    if (z >= 1.5) for (const i of h.mounds) {
      const [sx, sy] = toScreen(i % W + 0.5, ((i / W) | 0) + 0.5), r = Math.max(4, z * 0.9);
      if (sx < -20 || sy < -20 || sx > cw + 20 || sy > ch + 20) continue;
      ctx.fillStyle = '#1a110c'; ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(140,255,80,0.5)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(sx + Math.cos(k * 2.1) * r * 0.45, sy + Math.sin(k * 2.1) * r * 0.35, r * 0.14, 0, Math.PI * 2); ctx.fill(); }
    }
    if (h.dead) continue;
    const [sx, sy] = toScreen(h.x, h.y), r = Math.max(7, z * 2.2);
    if (sx > -60 && sy > -60 && sx < cw + 60 && sy < ch + 60) {
      ctx.save();
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2); g.addColorStop(0, 'rgba(140,255,80,0.35)'); g.addColorStop(1, 'rgba(140,255,80,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#120b08'; ctx.beginPath();
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, rr = r * (k % 2 ? 0.75 : 1.25 + 0.1 * Math.sin(t * 3 + k)); ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(150,255,90,${0.6 + 0.3 * Math.sin(t * 4)})`; ctx.beginPath(); ctx.arc(sx, sy, r * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (z >= 0.8) { pill(sx, sy - r * 1.6 - 8, `☣ Queen-hive · ${Math.round(h.hp)}`, '#ff8a6a'); }
    }
  }
  if (K.help) {                                    // the Vel'Shari's legions: golden skiffs and beams over the swarm
    const F = KR.front[WORLD] || [];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 40 && F.length; k++) {
      const i = F[(k * 7919 + Math.floor(t * 3) * 104729) % F.length], [sx, sy] = toScreen(i % W + 0.5, ((i / W) | 0) + 0.5);
      ctx.strokeStyle = 'rgba(255,215,120,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx + 40, sy - 160); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.fillStyle = '#ffd77a'; ctx.fillRect(sx + 38 + Math.sin(t + k) * 4, sy - 164, 6, 3);
    }
    ctx.restore();
  }
}
// tapping the swarm's land: what it is, and send troops (here, or at the queen-hive)
function krTap(t) {
  if (!KRW || !KRW[t.i]) return false;
  const K = alState().kr, h = K.hives.find(q => q.w === WORLD && !q.dead);
  showModal(`<div class="md-title">☣ The Kraal Swarm</div><div class="md-body">About <b>${fmtNum((KR.count[WORLD] || 0) * KRN.bugs)}</b> of them on ${krWorldName(WORLD)}, holding ${fmtNum(KR.count[WORLD] || 0)} tiles${h ? `. Its queen-hive has <b>${Math.round(h.hp)}</b> strength left` : ''}.
    It eats everything on the land it takes, bridges water with its own bodies, eats walls with acid and tunnels under them. Your forts and bases near it fight by themselves. <b>Only killing the queen-hive ends it.</b>
    <br><small>Sends ${game.troopPct}% of your troops on this world.</small></div>`,
    [{ label: 'Strike at the queen-hive', cls: 'danger', act: () => krAttack(0, 0, true), off: !h },
     { label: 'Send troops here', act: () => krAttack(t.x + 0.5, t.y + 0.5, false) },
     { label: 'Cancel', act: () => {} }]);
  return true;
}

// ---------- saving ----------
function alSaveObj() { if (!game.aliens) return null; krSaveMaps(); return game.aliens; }
function alLoadObj(a) {
  game.aliens = a || null;
  for (const k of ['m', 'front', 'cv', 'img', 'dirty', 'count', 'budget']) KR[k] = {};
  KRW = null;
  if (a && a.kr && a.kr.maps) for (const w in a.kr.maps) if (worldGenerated(+w)) krMap(+w);
  KRW = KR.m[WORLD] || null;
}
