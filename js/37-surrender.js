'use strict';
// Game Trial · js/37-surrender.js · Surrender both ways: offering your own, the terms window, tribute and tributaries, vassal states, total surrender, concealed territory.
// Part 37 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v93 (owner, 2026-12-06; the answers are in docs/decisions.md, "Surrendering yourself, tributaries, vassal states").
// What the owner decided: you can offer your surrender as well as demand theirs; what is handed over (goods and gold,
// people, soldiers, transport units, border towns, a strip of land, whole territories); three ways to submit (tribute,
// a tributary paying for good, a vassal state: what used to be called a subordinate protectorate); total surrender lets
// the winner choose any of these or annex; a territory they can't see can be concealed; found out soon, they feel
// cheated; found out late, they are surprised and like you a little more. Every number here is the AI's.

const TRIB_T = 900;                                // tribute (not a tributary) offered in a surrender lasts 15 minutes
const VAS_UP = 80;                                 // a vassal may ask to become a protectorate once its overlord likes it this much
const HIDE_D = 80;                                 // a territory this far (tiles) from a nation's land, not touching it, is hidden from it
const FIND_D = 50;                                 // a concealed territory is found once that nation's land comes this close
const SV_STRIP_MAX = 800;                          // the most land a strip of border may hand over at once

// ---------- tribute: gold a minute, for a while (tribute) or for good (a tributary) ----------
// game.tribs: [{ p: the payer ('P' or a nation id), r: the receiver, amt (gold a minute), until (null: for good), next, since }]
const tribList = () => game.tribs || (game.tribs = []);
const tribOf = (p, r) => tribList().find(t => t.p === p && t.r === r) || null;
function tribAdd(p, r, amt, until) {
  game.tribs = tribList().filter(t => !(t.p === p && t.r === r));
  const t = { p, r, amt: Math.max(1, Math.floor(amt)), until: until == null ? null : until, next: game.time + 60, since: game.time };
  game.tribs.push(t);
  return t;
}
function tribEnd(t, why) { game.tribs = tribList().filter(q => q !== t); if (why) notify('💰 Tribute ends', why); }
const tribWord = t => (t.until == null ? 'for good (a tributary)' : `for ${fmtLeft(t)} more`);
// your income, as the protectorates' tax counts a nation's: gold-worth a minute
const yourIncome = () => game.countries.reduce((a, c) => a + (c.alive ? c.tiles * 0.012 + c.people * 0.004 : 0), 0);
// once a minute each payer pays; a nation that resents paying may stop (you are asked whether that means war)
function tribStep() {
  for (const t of tribList().slice()) {
    if (t.until != null && game.time >= t.until) { tribEnd(t, t.p === 'P' ? `Your tribute to ${shortOf(t.r)} is paid in full.` : `${shortOf(t.p)} has paid its tribute in full.`); continue; }
    if (game.time < t.next) continue;
    t.next = game.time + 60;
    const live = id => id === 'P' ? game.countries.some(c => c.alive) : game.nations[id] && game.nations[id].alive && game.nations[id].tiles;
    if (!live(t.p) || !live(t.r)) { tribEnd(t); continue; }
    if (t.p === 'P') {
      let left = t.amt, paid = 0;
      for (const c of game.countries.filter(q => q.alive).sort((a, b) => goldOf(b) - goldOf(a))) { const k = Math.floor(Math.min(left, Math.max(0, c.res.gold || 0))); if (k >= 1) { c.res.gold -= k; left -= k; paid += k; } if (left < 1) break; }
      if (!paid) continue;
      if (rivHuman(t.r)) mpSend({ to: t.r, t: 'trib', gold: paid });
      else game.nations[t.r].stock.gold = (game.nations[t.r].stock.gold || 0) + paid;
      continue;
    }
    if (rivHuman(t.p)) continue;                   // the other player's own game pays (Rivals)
    const n = game.nations[t.p], C = nearestDomain(n.lx, n.ly);
    if (t.r === 'P' && MODE().war && tribRefuses(n, t)) {
      tribEnd(t);
      addOp('P', n.id, -15);
      notify(`💰 ${n.short} refuses to pay`, `${n.full} will no longer pay you tribute. Declare war on them for it?`,
        [{ label: 'Declare war', cls: 'danger', act: () => { if (n.alive && !n.hostile) { setWar('P', n.id, true); n.warSince = game.time; callAllies('P', n.id); } } }, { label: 'Let it go', act: () => {} }]);
      continue;
    }
    const pay = Math.floor(Math.min(t.amt, Math.max(0, n.stock.gold || 0)));
    if (pay >= 1) {
      n.stock.gold -= pay;
      if (t.r === 'P' && C) shipGoods({ side: n.id }, { side: 'P', C }, { gold: pay });
      else if (t.r !== 'P') game.nations[t.r].stock.gold = (game.nations[t.r].stock.gold || 0) + pay;
    }
  }
}
// a nation paying you thinks about stopping: likelier the stronger it has grown against you and the less it likes you
function tribRefuses(n, t) {
  const ratio = clamp(powerRatio(n.id, 'P'), 0.05, 4), op = getOp('P', n.id);
  const chance = 0.012 * (t.until == null ? 1 : 0.5) * Math.pow(ratio / 0.6, 1.4) * (op < 0 ? 1.6 : op > 40 ? 0.4 : 1);
  return Math.random() < chance;
}
// you stop paying (or let them off paying you): relations suffer; a nation may go to war over it
function tribStop(n, t) {
  if (t.p === 'P') {
    tribEnd(t);
    if (rivHuman(n.id)) { mpSend({ to: n.id, t: 'tribStop' }); return { accept: true, why: `You stopped paying ${n.short}: they decide what to do about it.` }; }
    addOp('P', n.id, -20);
    if (MODE().war && !n.hostile && Math.random() < (t.until == null ? 0.5 : 0.35)) { setWar('P', n.id, true); n.warSince = game.time; callAllies('P', n.id); return { accept: true, why: `You stopped paying: ${n.full} declares war on you!` }; }
    return { accept: true, why: `You stopped paying ${n.short}. They are angry, but let it be for now.` };
  }
  tribEnd(t);
  if (rivHuman(n.id)) mpSend({ to: n.id, t: 'tribFree' });
  addOp('P', n.id, 12);
  return { accept: true, why: `You let ${n.short} off its tribute: they are grateful.` };
}

// ---------- a vassal asking to become a protectorate (owner: only when the overlord likes it very much, and even then it may say no) ----------
function aiProtUp(n) {
  const p = protOf('P');
  if (!p || p.r !== n.id || p.kind !== 'subject') return { accept: false, why: 'You are not their vassal.' };
  const op = getOp('P', n.id);
  if (op < VAS_UP) return { accept: false, why: `They don't think well enough of you yet (opinion ${Math.round(op)}, at least ${VAS_UP}).` };
  const chance = 0.35 + (op - VAS_UP) / 20 * 0.4 + ({ scholar: 0.15, turtle: 0.15, warlord: -0.25, raider: -0.15 }[n.pers.id] || 0);
  if (Math.random() < chance) { p.kind = 'friendly'; addOp('P', n.id, 5); return { accept: true, why: `${n.full} agrees: you are its protectorate now, no longer its vassal.` }; }
  p.upNo = game.time;
  return { accept: false, why: 'They would rather keep you as a vassal, for now.' };
}
// one of your vassal nations asks you the same (from protStep's minute: see svStep)
function vassalsAskUp() {
  for (const p of protList()) {
    if (p.r !== 'P' || p.kind !== 'subject' || rivHuman(p.s)) continue;
    const n = game.nations[p.s];
    if (!n || !n.alive || getOp('P', n.id) < VAS_UP || game.time - (p.upAsk ?? -1e9) < 600 || Math.random() > 0.004) continue;
    p.upAsk = game.time;
    offerTo(n, 'become your protectorate?', `${n.full}, your vassal state, asks to become your <b>protectorate</b> instead: the same terms (tax ${Math.round(p.tax * 100)}%, ${limText(p.lim)}), but as a friend under your protection rather than a subject.`,
      () => { p.kind = 'friendly'; addOp('P', n.id, 10); notify(`📜 ${n.short} is your protectorate`, 'No longer a vassal state: a friend under your protection.'); },
      () => addOp('P', n.id, -5), 'Agree', 'Keep them as a vassal');
    return;
  }
}

// ---------- the land: distances, border strips, your territories on every world ----------
// how far every tile is from the land that `src` marks (4 directions, over land and water alike): one sweep of the map
function svDistFrom(src) {
  const d = new Int32Array(N).fill(-1), q = new Int32Array(N);
  let h = 0, t = 0;
  for (let i = 0; i < N; i++) if (src(i)) { d[i] = 0; q[t++] = i; }
  while (h < t) {
    const i = q[h++], x = i % W, y = (i / W) | 0, nd = d[i] + 1;
    if (x > 0 && d[i - 1] < 0) { d[i - 1] = nd; q[t++] = i - 1; }
    if (x < W - 1 && d[i + 1] < 0) { d[i + 1] = nd; q[t++] = i + 1; }
    if (y > 0 && d[i - W] < 0) { d[i - W] = nd; q[t++] = i - W; }
    if (y < H - 1 && d[i + W] < 0) { d[i + W] = nd; q[t++] = i + W; }
  }
  return d;
}
const sideTile = (side, i) => (side === 'P' ? !!owner[i] : aiOf[i] === side + 1);
// the giver's tiles, nearest the receiver's land first (home world): cached while the terms window is open
let SV_NEAR = null;
function svNearest(giver, recv) { return onWorld(0, () => svNearest0(giver, recv)); }
function svNearest0(giver, recv) {
  const key = giver + '>' + recv + ':' + landVer;
  if (SV_NEAR && SV_NEAR.key === key) return SV_NEAR;
  const d = svDistFrom(i => sideTile(recv, i)), tiles = [];
  for (let i = 0; i < N; i++) if (sideTile(giver, i) && d[i] >= 0) tiles.push(i);
  tiles.sort((a, b) => d[a] - d[b]);
  SV_NEAR = { key, d, tiles };
  return SV_NEAR;
}
// a strip of k tiles along the border, and the towns that stand on it
function svStrip(giver, recv, k) { return onWorld(0, () => svStrip0(giver, recv, k)); }
function svStrip0(giver, recv, k) {
  const S = svNearest(giver, recv), tiles = S.tiles.slice(0, Math.max(0, Math.floor(k)));
  const set = new Set(tiles), towns = byType('settlement').filter(b => b.type === 'settlement' && set.has(b.i));
  return { tiles, towns };
}
// the giver's towns, the ones nearest the border first
function svTowns(giver, recv, max = 8) { return onWorld(0, () => svTowns0(giver, recv, max)); }
function svTowns0(giver, recv, max) {
  const S = svNearest(giver, recv);
  return byType('settlement').filter(b => b.type === 'settlement' && !underway(b) && sideTile(giver, b.i) && S.d[b.i] >= 0)
    .sort((a, b) => S.d[a.i] - S.d[b.i]).slice(0, max).map(b => ({ i: b.i, lvl: CFG.settlement.levels[settlementLevel(b)].name, land: settlementLand(b).length, d: S.d[b.i] }));
}
// every territory of yours, on every world
function svMyDomains() {
  const out = [];
  forWorlds(() => { for (const c of game.countries) if (c.alive && c.tiles) out.push({ w: WORLD, id: c.id, name: c.full, tiles: c.tiles, people: Math.floor(c.people), lx: c.lx, ly: c.ly }); });
  return out;
}
// does side id hold land on world w? (computer nations live on the home world only)
function holdsOn(id, w) {
  if (w === 0) return true;
  if (id !== 'P' && !rivHuman(id)) return false;
  return !!onWorld(w, () => { for (let i = 0; i < N; i++) if (aiOf[i] === id + 1) return true; return false; });
}
// each home territory's distance to their land (the nearest is the front line), kept with the distances
function svDomDist(S) {
  if (!S.dom) {
    S.dom = new Map();
    onWorld(0, () => { for (let i = 0; i < N; i++) if (owner[i] && S.d[i] >= 0) { const c = liveCountry(countryOf[i]); if (c && !(S.dom.get(c.id) <= S.d[i])) S.dom.set(c.id, S.d[i]); } });
  }
  return S;
}
// is this territory of yours out of a nation's sight? (another world it isn't on, or far away with nothing between you)
function svHiddenFrom(n, D, near) {
  if (rivHuman(n.id)) return false;                // the other player's map shows your land as it is: nothing can be hidden from them
  if (D.w !== 0) return true;
  const S = svDomDist(near || svNearest('P', n.id));
  const mine = S.dom.get(D.id) ?? Infinity, front = Math.min(...S.dom.values());
  return mine > HIDE_D && mine > front;            // the territory the war is with is never hidden from them
}
// your territory on the front line with a nation: the one whose land is nearest theirs (it pays what a surrender hands over)
function svFront(n) {
  const S = svDomDist(svNearest('P', n.id));
  let best = null, bd = Infinity;
  for (const [id, d] of S.dom) if (d < bd) { bd = d; best = id; }
  return onWorld(0, () => (best != null && liveCountry(best)) || nearestDomain(n.lx, n.ly));
}
// tiles of yours handed to a nation: theirs now, and not land your troops should win back
function cedeTile(n, i) {
  if (!owner[i]) return;
  const off = WORLD !== 0, keep = off ? { tiles: n.tiles, sx: n.sx, sy: n.sy, lx: n.lx, ly: n.ly } : null;
  aiTake(n, i);
  if (keep) Object.assign(n, keep);                // a nation's numbers count its home land only
  game.lost.delete(i); game.lostForts.delete(i);
  if (game.style && game.style.lost) game.style.lost--;
}
// hand tiles over (on world w) to nation nid; to the other player, their game is told too
function svCede(nid, w, tiles) {
  const n = game.nations[nid];
  const go = () => { for (const i of tiles) cedeTile(n, i); game.netDirty = true; game.bldDirty = true; game.landDirty = true; };
  if (w === WORLD) go(); else if (worldGenerated(w)) onWorld(w, go);
  if (rivHuman(nid) && tiles.length) mpSend({ to: nid, t: 'cede', w, tiles });
}
// the other player handed us land (Rivals): it joins our nearest territory on that world (a new one if we have none there)
function svOnCede(m) {
  if (!worldGenerated(m.w)) genWorld(m.w);
  onWorld(m.w, () => {
    const n = game.nations[MP.nid];
    let C = null;
    quietClaim++;
    try {
      for (const i of m.tiles || []) {
        if (owner[i]) continue;
        if (aiOf[i] === MP.nid + 1) aiRelease(n, i);
        if (!C) C = nearestDomain(i % W + 0.5, ((i / W) | 0) + 0.5) || newCountry({ people: 10 });
        claim(i, C.id);
      }
    } finally { quietClaim--; }
    game.netDirty = true; game.bldDirty = true; game.landDirty = true;
  });
}
// a whole territory's tiles
const domTiles = (w, id) => onWorld(w, () => { const out = []; for (let i = 0; i < N; i++) if (owner[i] && liveCountry(countryOf[i]) && liveCountry(countryOf[i]).id === id) out.push(i); return out; });

// ---------- worth: what a surrender hands over, as the nations weigh it ----------
function yourWorth() {
  let v = 0;
  for (const c of game.countries) if (c.alive) { for (const r in c.res) v += Math.max(0, c.res[r] || 0) * (PRICE[r] || 1); v += c.people * 0.2; }
  for (const b of game.buildings) if (b.type === 'settlement' && owner[b.i]) v += settlementValue(b);
  return v + totalUnits() * 4;
}
// the value of a way of submitting (giver: 'P' or a nation)
function svSubValue(giver, T) {
  if (T.sub === 'tribute') return (T.amt || 0) * (TRIB_T / 60) * PRICE.gold;
  if (T.sub === 'tributary') return (T.amt || 0) * 60 * PRICE.gold;
  if (T.sub === 'vassal') return giver === 'P' ? yourWorth() * (0.45 + (T.tax || 30) / 100 * 0.6 + 0.05 * limCount(T.lim || {}))   // your own submission weighs more to a winner than a nation's (it can't refuse you later as easily)
    : nationWorth(game.nations[giver]) * (0.25 + (T.tax || 30) / 100 * 0.6 + 0.05 * limCount(T.lim || {}));
  return 0;
}
// what you offer, as nation n weighs it
function svOfferValue(n, T) {
  let v = 0;
  for (const r in T.res || {}) v += (T.res[r] || 0) * (PRICE[r] || 1);
  v += (T.people || 0) * 0.3 + (T.soldiers || 0) * 5 + (T.vehicles || 0) * 30;
  const towns = new Set(T.towns || []);
  if (T.land) { const s = svStrip('P', n.id, T.land); v += s.tiles.length * 3; for (const b of s.towns) towns.add(b.i); }
  for (const t of towns) { const b = buildingAt(t); if (b) v += settlementValue(b) * 1.3; }
  for (const [w, id] of T.doms || []) { const D = svMyDomains().find(d => d.w === w && d.id === id); if (D) v += D.tiles * 4 + D.people * 0.5; }
  return v + svSubValue('P', T);
}
// a short account of terms, for notices
function svSummary(T, giver) {
  const out = [];
  if (T.total) return T.planet ? 'total surrender of everything on the home world' : 'total surrender';
  if (boxSum(T.res || {})) out.push(costText(T.res));
  if (T.people) out.push(`${T.people} people`);
  if (T.soldiers) out.push(`${T.soldiers} soldiers`);
  if (T.vehicles) out.push(`${T.vehicles} transport units`);
  if ((T.towns || []).length) out.push(`${T.towns.length} border town${T.towns.length > 1 ? 's' : ''}`);
  if (T.land) out.push(`${T.land} tiles of land along the border`);
  if ((T.doms || []).length) out.push(`${T.doms.length} whole territor${T.doms.length > 1 ? 'ies' : 'y'}`);
  if (T.sub === 'tribute') out.push(`tribute of ${T.amt} gold a minute for ${Math.round(TRIB_T / 60)} minutes`);
  if (T.sub === 'tributary') out.push(`becoming a tributary (${T.amt} gold a minute, for good)`);
  if (T.sub === 'vassal') out.push(`becoming a vassal state (tax ${T.tax}%, ${limText(T.lim || {})})`);
  return out.join(', ') || 'nothing';
}

// ---------- you surrender: a nation's answer (accept, refuse, or the terms it would take) ----------
function aiSurrOffer(n, T) {
  if (!n.hostile) return { accept: false, why: "You're not at war with them." };
  if (T.total) return { accept: true, why: `${n.full} accepts your total surrender.` };
  const C = svFront(n);
  for (const r in T.res || {}) if ((T.res[r] || 0) > (C.res[r] || 0) + 0.01) return { accept: false, why: `${C.short} hasn't ${T.res[r]} ${r}.` };
  if (T.sub === 'vassal' && protOf('P')) return { accept: false, why: 'You are already under someone else\'s rule.' };
  const worth = Math.max(100, yourWorth()), base = aiPeaceScore(n), score = X => base + svOfferValue(n, X) / worth * 1.5;
  if (score(T) > 0.15) return { accept: true, why: base > 0.15 ? 'They gladly take your terms: the war is over.' : 'They accept your surrender on these terms.' };
  // a counter: the lightest of these that they would take (more gold; a tributary; a vassal state, its tax rising)
  const why = 'Not enough for how the war is going.', need = (0.17 - score(T)) * worth / 1.5;
  const g = Math.ceil(need / PRICE.gold), haveG = Math.floor(goldOf(C) - ((T.res && T.res.gold) || 0));
  if (g > 0 && g <= haveG) { const T2 = { ...T, res: { ...(T.res || {}), gold: ((T.res && T.res.gold) || 0) + g } }; if (score(T2) > 0.15) return { accept: false, why, counter: { kind: 'surr', T: T2, text: `They would accept if you added <b>${g} gold</b>.` } }; }
  if (!T.sub || T.sub === 'tribute' || T.sub === 'tributary') {
    const T0 = { ...T, sub: '' }, amt = Math.max(5, Math.ceil((0.17 - score(T0)) * worth / 1.5 / (60 * PRICE.gold)));
    const T2 = { ...T, sub: 'tributary', amt };
    if (amt > (T.sub === 'tributary' ? T.amt || 0 : 0) && amt <= Math.max(8, yourIncome() * 0.8) && score(T2) > 0.15) return { accept: false, why, counter: { kind: 'surr', T: T2, text: `They would accept if you became their <b>tributary</b>, paying ${amt} gold a minute for good.` } };
  }
  if (!protOf('P')) for (let tax = Math.max(35, T.sub === 'vassal' ? (T.tax || 30) + 5 : 35); tax <= 90; tax += 5) {
    const lim = { trade: [], war: true, ...(T.sub === 'vassal' ? T.lim || {} : {}), ...(tax >= 60 ? { missile: true } : {}) };
    const T2 = { ...T, sub: 'vassal', tax, lim };
    if (score(T2) > 0.15) return { accept: false, why, counter: { kind: 'surr', T: T2, text: `They would accept if you became their <b>vassal state</b> (tax ${tax}%, ${limText(lim)}).` } };
  }
  return { accept: false, why: 'They will take nothing less than your total surrender.' };
}
// you hand over what you offered; the war ends
function svGive(n, T) { return onWorld(0, () => svGive0(n, T)); }
function svGive0(n, T) {
  const C = svFront(n), done = [];
  setWar('P', n.id, false); n.lost = 0; addOp('P', n.id, 5);
  const goods = {};
  for (const r in T.res || {}) { const k = Math.floor(Math.min(T.res[r] || 0, Math.max(0, C.res[r] || 0))); if (k >= 1) { C.res[r] -= k; goods[r] = k; } }
  if (boxSum(goods)) { if (rivHuman(n.id)) mpSend({ to: n.id, t: 'svGoods', res: goods }); else shipGoods({ side: 'P', C }, { side: n.id }, goods); done.push(costText(goods)); }
  if (T.people) { const k = Math.floor(Math.min(T.people, Math.max(0, C.people - 1))); C.people -= k; if (!rivHuman(n.id)) n.people += k; if (k) done.push(`${k} people`); }
  if (T.soldiers) {
    let left = Math.floor(T.soldiers);
    for (const g of garrisons().sort((p, q) => tileDist(p.i, n.lx, n.ly) - tileDist(q.i, n.lx, n.ly))) { if (left <= 0) break; const k = Math.min(Math.floor(g.units || 0), left); g.units -= k; left -= k; }
    const k = Math.floor(T.soldiers) - left; if (!rivHuman(n.id)) n.units += k; if (k) done.push(`${k} soldiers`);
  }
  if (T.vehicles) {
    const mine = game.cars.filter(v => v.country === C.id && !v.gone).sort((a, b) => (a.job ? 1 : 0) - (b.job ? 1 : 0));
    const k = Math.min(T.vehicles, Math.max(0, mine.length - 1));
    for (const v of mine.slice(0, k)) { dropCarJob(v); v.gone = true; }
    game.cars = game.cars.filter(v => !v.gone);
    if (k) done.push(`${k} transport units`);
  }
  const tiles = new Set();
  if (T.land) for (const i of svStrip('P', n.id, T.land).tiles) tiles.add(i);
  for (const t of T.towns || []) { const b = buildingAt(t); if (b && owner[t]) for (const i of settlementLand(b)) if (owner[i]) tiles.add(i); }
  if (tiles.size) { svCede(n.id, 0, [...tiles]); done.push(`${tiles.size} tiles of land`); }
  for (const [w, id] of T.doms || []) { const tl = domTiles(w, id); if (tl.length) { svCede(n.id, w, tl); done.push(`a territory on ${WORLDS[w].name}`); } }
  svSubStart('P', n.id, T);
  if (T.sub) done.push(T.sub === 'vassal' ? 'you are their vassal state' : T.sub === 'tributary' ? 'you are their tributary' : 'you pay them tribute');
  game.bldDirty = true; game.landDirty = true;
  return done;
}
// a way of submitting starts: payer gives to ruler
function svSubStart(giver, recv, T) {
  if (T.sub === 'tribute') tribAdd(giver, recv, T.amt || 10, game.time + TRIB_T);
  if (T.sub === 'tributary') tribAdd(giver, recv, T.amt || 10, null);
  if (T.sub === 'vassal') protStart(recv, giver, (T.tax || 30) / 100, { trade: [], ...(T.lim || {}) }, 'subject');
}

// ---------- total surrender ----------
// a nation that has your total surrender decides what becomes of you
function svAiChoice(n) {
  const id = n.pers.id, w = { annex: 1 + (id === 'warlord' ? 2 : 0) + (id === 'expander' ? 1.5 : 0) + (id === 'raider' ? 1 : 0), vassal: 1.5 + (id === 'turtle' || id === 'scholar' ? 1 : 0), tributary: 1 + (id === 'opportunist' ? 1.5 : 0) };
  if (protOf('P')) w.vassal = 0;
  let r = Math.random() * (w.annex + w.vassal + w.tributary);
  for (const k of ['annex', 'vassal', 'tributary']) { r -= w[k]; if (r < 0) return k; }
  return 'annex';
}
// you surrendered completely to nation n: T.planet (only the home world), T.conceal (keep what they can't see)
function svLose(n, T) { return onWorld(0, () => svLose0(n, T)); }
function svLose0(n, T) {
  const doms = svMyDomains(), near = svNearest('P', n.id);
  const kept = doms.filter(D => (T.planet && D.w !== 0) || (T.conceal && svHiddenFrom(n, D, near)));
  const given = doms.filter(D => !kept.includes(D));
  const hidden = T.conceal ? kept.filter(D => !(T.planet && D.w !== 0)) : [];
  const pick = svAiChoice(n);
  setWar('P', n.id, false); n.lost = 0;
  if (pick === 'annex') {
    game.fellTo = n.full;
    for (const D of given) svCede(n.id, D.w, domTiles(D.w, D.id));
    if (hidden.length) svConceal(n, hidden);
    const left = kept.length;
    notify(`🏳 ${n.full} annexes your realm`, left ? `They take ${given.length} territor${given.length === 1 ? 'y' : 'ies'}. ${hidden.length ? `They believe your realm is gone: ${hidden.map(D => D.name).join(', ')} ${hidden.length === 1 ? 'lives' : 'live'} on in secret.` : `You keep ${kept.map(D => `${D.name} (${WORLDS[D.w].name})`).join(', ')}.`}` : 'Everything you built is theirs now.');
    return;
  }
  if (hidden.length) svConceal(n, hidden);
  if (pick === 'vassal') {
    const tax = clamp(0.3 + (powerRatio(n.id, 'P') - 2) * 0.05, 0.3, 0.6), lim = { trade: [], war: true, missile: true, ...(n.pers.id === 'warlord' ? { cannon: true } : {}) };
    protStart(n.id, 'P', tax, lim, 'subject');
    notify(`🏳 You are ${n.short}'s vassal state`, `${n.full} takes your total surrender and makes you its vassal: you keep your land, pay ${Math.round(tax * 100)}% of your income each minute, and accept: ${limText(lim)}.`);
  } else {
    const amt = Math.max(5, Math.round(yourIncome() * 0.35));
    tribAdd('P', n.id, amt, null);
    notify(`🏳 You are ${n.short}'s tributary`, `${n.full} takes your total surrender and makes you its tributary: ${amt} gold a minute, for good. You may refuse to pay one day, but it may mean war.`);
  }
}
// a nation accepted your demand for their total surrender: you decide what becomes of them
let svWin = {};                                     // nations whose total surrender waits for your decision (so it's applied only once)
function svWinChoice(n) {
  if (rivHuman(n.id)) return svRivWinChoice(n, (svWin[n.id] && svWin[n.id].doms) || []);
  svWin[n.id] = { doms: null };
  setWar('P', n.id, false); n.lost = 0;
  showModal(`<div class="md-title">🏳 ${n.full} surrenders completely</div><div class="md-body">Everything they have is yours to decide. Annex them outright, or set any terms you like: goods, people, troops, land, and whether they become your vassal state, your tributary, or pay you tribute.</div>`,
    [{ label: 'Annex them', cls: 'danger', act: () => svApply(n.id, 'take', { total: true, dictate: true }) },
      { label: 'Set your terms…', cls: 'go', act: () => svOpen([n], 'dictate') }]);
}
// apply terms both sides have agreed to (a multiplayer order: from the dictate window and the winner's choice)
function svApply(nid, dir, T) {
  const n = game.nations[nid];
  if (!n || !n.alive) return;
  if (T.dictate) { if (!svWin[nid]) return; delete svWin[nid]; }
  if (dir === 'take') {
    if (rivHuman(nid)) { mpSend({ to: nid, t: 'svDecide', T }); if (T.annex) notify(`🏳 You annex ${T.annex.length} of ${n.short}'s territories`, 'Their land is joining yours.'); else { svRivGet(n, T); notify(`🏳 ${n.short}: your terms are set`, svSummary(T)); } return; }
    doSurrender(n, T);
  } else svGive(n, T);
}

// ---------- concealed territory (owner: "it will appear to the other player like you completely surrendered") ----------
// game.hidden: [{ n: the nation fooled, at: when, doms: names (for the notice) }]
const hiddenList = () => game.hidden || (game.hidden = []);
const fooled = nid => hiddenList().some(h => h.n === nid);
function svConceal(n, doms) { hiddenList().push({ n: n.id, at: game.time, doms: doms.map(D => D.name) }); }
// found out: soon after, they feel cheated (opinion falls, likely war); much later, surprise, and a little more respect
function svFound(h, how) {
  game.hidden = hiddenList().filter(q => q !== h);
  const n = game.nations[h.n];
  if (!n || !n.alive) return;
  const t = game.time - h.at, f = clamp((t - 180) / 1620, 0, 1);
  const d = -45 * (1 - f) + f * (2 + 10 * Math.min(1, t / 7200));
  addOp('P', n.id, d);
  const war = MODE().war && !n.hostile && Math.random() < 0.6 * (1 - f);
  if (war) { setWar('P', n.id, true); n.warSince = game.time; callAllies('P', n.id); }
  if (f < 0.5) notify(`😠 ${n.short} has found you out`, `${how}: ${n.full} sees that your realm survived its surrender, and feels cheated${war ? '. It declares war!' : ` (opinion ${Math.round(d)}).`}`);
  else notify(`😮 ${n.short} is astonished`, `${how}: ${n.full} had long thought your realm gone, and is amazed to find you alive. They think a little better of you for it (opinion +${Math.round(d)}).`);
}
// every few seconds: has a fooled nation come near a territory it doesn't know about?
function hiddenStep() {
  if (!hiddenList().length || game.time - (hiddenStep.at || 0) < 5) return;
  hiddenStep.at = game.time;
  for (const h of hiddenList().slice()) {
    const n = game.nations[h.n];
    if (!n || !n.alive || !n.tiles) { game.hidden = hiddenList().filter(q => q !== h); continue; }
    if (touchesYou(n)) { svFound(h, 'Your borders now touch'); continue; }
    let close = false;
    onWorld(0, () => { const d = svDistFrom(i => aiOf[i] === n.id + 1); for (let i = 0; i < N && !close; i++) if (owner[i] && d[i] >= 0 && d[i] <= FIND_D) close = true; });
    if (close) svFound(h, 'Their land has spread close to yours');
  }
}
// any dealings with a nation that thinks you gone give you away (from dipAction)
function svContact(n) { const h = hiddenList().find(q => q.n === n.id); if (h) svFound(h, 'Your envoy gave you away'); }
// the minute's work (from stepTreaties)
function svStep() { tribStep(); vassalsAskUp(); hiddenStep(); }

// ---------- the terms window: demanding their surrender, offering yours, or (total surrender) dictating ----------
// svD: { ids: [nation ids], mode: 'demand' | 'offer' | 'dictate', T }
let svD = null;
const svNew = () => ({ res: {}, people: 0, soldiers: 0, vehicles: 0, land: 0, towns: [], doms: [], sub: '', amt: 10, tax: 30, lim: { trade: [] }, total: false, planet: false, conceal: true });
function svOpen(list, mode, T0 = null) {
  SV_NEAR = null;
  svD = { ids: list.map(n => n.id), mode, T: { ...svNew(), ...(T0 ? JSON.parse(JSON.stringify(T0)) : {}) } };
  if (mode === 'dictate') svD.T.total = false;
  svShow();
}
const svOne = () => (svD.ids.length === 1 ? game.nations[svD.ids[0]] : null);
const svGiver = () => (svD.mode === 'offer' ? 'P' : svD.ids[0]);
const svRecv = () => (svD.mode === 'offer' ? svD.ids[0] : 'P');
function svHave(r) {                                 // how much of a good the giver holds
  const n = game.nations[svD.ids[0]];
  if (svD.mode === 'offer') { const C = svFront(n); return Math.floor(Math.max(0, C.res[r] || 0)); }
  return Math.floor(Math.max(0, r === 'iron' ? n.iron || 0 : (n.stock || {})[r] || 0));
}
function svShow() {
  const one = svOne(), D = svD, T = D.T, offer = D.mode === 'offer', dict = D.mode === 'dictate';
  const who = one ? one.full : `every nation at war with you (${D.ids.map(id => shortOf(id)).join(', ')})`;
  const title = offer ? '🏳 Offer your surrender' : dict ? `🏳 Your terms for ${one.short}` : '⚔ Demand surrender';
  const intro = offer ? `To ${who}. They weigh what you hand over against how the war is going for them.`
    : dict ? 'They surrendered completely: whatever you set here is done, no questions asked.'
      : `To ${who}. They weigh how badly the war is going for them against how heavy your terms are.`;
  const html = `<div class="md-title">${title}</div><div class="md-body sv">
    <div class="sv-intro">${intro}</div>
    ${one && !dict ? svTotalHtml(one) : ''}
    ${T.total ? '' : svGoodsHtml() + (one ? svLandHtml(one) : '') + svSubHtml(one)}
    </div>`;
  const send = offer ? 'Offer surrender' : dict ? 'Apply the terms' : 'Send the terms';
  showModal(html, [{ label: send, cls: offer ? 'go' : 'danger', act: svSend }, { label: dict ? 'Back' : 'Cancel', act: () => { if (dict) svWinChoice(one); else svD = null; } }]);
  svWire();
}
function svTotalHtml(n) {
  const T = svD.T, offer = svD.mode === 'offer';
  let more = '';
  if (T.total && offer) {
    const doms = svMyDomains(), worlds = new Set(doms.map(D => D.w)), near = svNearest('P', n.id), hid = doms.filter(D => svHiddenFrom(n, D, near));
    const hidOn = hid.filter(D => !(T.planet && D.w !== 0));
    more = `${worlds.size > 1 ? `<label class="sv-opt"><input type="checkbox" data-sv="planet" ${T.planet ? 'checked' : ''}><span><b>Only the home world</b> (total planetary surrender): everything on Home is theirs; you keep ${doms.filter(D => D.w !== 0).map(D => `${D.name} (${WORLDS[D.w].name})`).join(', ')}.</span></label>` : ''}
      ${hidOn.length ? `<label class="sv-opt"><input type="checkbox" data-sv="conceal" ${T.conceal ? 'checked' : ''}><span><b>Conceal hidden territory</b>: ${n.short} knows nothing of ${hidOn.map(D => `${D.name} (${WORLDS[D.w].name}, ${D.tiles} tiles)`).join(', ')}. They will think your realm is gone; if they find out soon, they will feel cheated.</span></label>` : ''}
      ${!(worlds.size > 1 && T.planet) && !(hidOn.length && T.conceal) ? '<div class="sv-warn">With nothing kept back, your realm falls: <b>you lose the game</b>.</div>' : ''}
      <div class="sv-note">They decide what becomes of you: they may annex you, make you their vassal state, or their tributary.</div>`;
  } else if (T.total) more = '<div class="sv-note">If they accept, you decide what becomes of them: annex them, or set any terms you like.</div>';
  return `<label class="sv-total ${T.total ? 'on' : ''}"><input type="checkbox" data-sv="total" ${T.total ? 'checked' : ''}><span><b>Total surrender</b><br><span class="d">${offer ? 'Hand everything over: they decide your fate.' : 'Everything they have: you decide their fate.'}</span></span></label>${more}`;
}
function svGoodsHtml() {
  const T = svD.T, res = RESOURCES.filter(resKnown), one = svOne(), offer = svD.mode === 'offer';
  const box = (k, v, lbl, max) => `<label class="sv-f"><span>${lbl}</span><input type="number" inputmode="numeric" min="0" step="5" data-svn="${k}" value="${v || ''}" placeholder="${max != null ? 'of ' + fmtNum(max) : '0'}"></label>`;
  const n = game.nations[svD.ids[0]], C = offer ? svFront(n) : null;
  const folk = offer ? Math.max(0, Math.floor(C.people - 1)) : one ? Math.floor(one.people * 0.5) : null;
  const troops = offer ? Math.floor(garrisons().reduce((a, g) => a + (g.units || 0), 0)) : one ? Math.floor(one.units) : null;
  const cars = offer ? game.cars.filter(v => v.country === C.id).length : null;
  return `<div class="sv-sec"><div class="sv-h">${offer ? 'You hand over' : 'They hand over'}${offer ? ` <span class="d">(from ${C.short})</span>` : ''}${svD.ids.length > 1 ? ' <span class="d">(each of them)</span>' : ''}</div>
    <div class="sv-grid">${res.map(r => box('res.' + r, T.res[r], r[0].toUpperCase() + r.slice(1), one ? svHave(r) : null)).join('')}
    ${box('people', T.people, 'People', folk)}${box('soldiers', T.soldiers, 'Soldiers', troops)}${box('vehicles', T.vehicles, 'Transport units', cars)}</div></div>`;
}
function svLandHtml(n) {
  const T = svD.T, offer = svD.mode === 'offer', giver = svGiver(), recv = svRecv();
  const S = svNearest(giver, recv), max = Math.max(0, Math.min(SV_STRIP_MAX, S.tiles.length - (giver === 'P' ? 1 : 0)));
  const towns = svTowns(giver, recv, svD.mode === 'dictate' ? 12 : 8);
  const doms = offer ? svMyDomains() : [];
  return `<div class="sv-sec"><div class="sv-h">Land</div>
    ${max >= 10 ? `<div class="sv-row"><span>Along the border</span><input type="range" min="0" max="${Math.floor(max / 10) * 10}" step="10" data-sv="land" value="${Math.min(T.land, max)}"><b id="sv-landv">${T.land} tiles</b></div>
    <div class="sv-sub" id="sv-landt">${svLandText(T.land)}</div>` : ''}
    ${towns.length ? `<div class="sv-lbl">${offer ? 'Your' : 'Their'} border towns</div><div class="sv-chips">${towns.map(t => `<label class="sv-chip ${T.towns.includes(t.i) ? 'on' : ''}"><input type="checkbox" data-svtown="${t.i}" ${T.towns.includes(t.i) ? 'checked' : ''}><span>${t.lvl} <span class="d">· ${t.land} tiles · ${t.d > 1 ? t.d + ' tiles away' : 'on the border'}</span></span></label>`).join('')}</div>` : ''}
    ${doms.length > 1 || (doms.length && doms[0].w !== 0) ? `<div class="sv-lbl">Whole territories</div>${doms.map(D => { const ok = holdsOn(n.id, D.w), k = D.w + ':' + D.id;
      return `<label class="sv-dom ${ok ? '' : 'off'} ${T.doms.some(([w, id]) => w + ':' + id === k) ? 'on' : ''}"><input type="checkbox" data-svdom="${k}" ${ok ? '' : 'disabled'} ${T.doms.some(([w, id]) => w + ':' + id === k) ? 'checked' : ''}><span><b>${D.name}</b><br><span class="d">${WORLDS[D.w].name} · ${D.tiles} tiles · ${D.people} people${ok ? '' : ` · they have no land on ${WORLDS[D.w].name}: only a total surrender can give it`}</span></span></label>`; }).join('')}` : ''}
  </div>`;
}
function svLandText(k) {
  if (!k) return '<span class="d">No land.</span>';
  const s = svStrip(svGiver(), svRecv(), k), by = {};
  for (const b of s.towns) { const L = CFG.settlement.levels[settlementLevel(b)].name.toLowerCase(); by[L] = (by[L] || 0) + 1; }
  const t = Object.entries(by).map(([L, c]) => `${c} ${L}${c > 1 ? 's' : ''}`).join(', ');
  return `${s.tiles.length} tiles nearest ${svD.mode === 'offer' ? 'them' : 'you'}${t ? `, with ${t} on it` : ', no towns on it'}.`;
}
function svSubHtml(one) {
  const T = svD.T, offer = svD.mode === 'offer', giverId = svGiver();
  const vasOff = !one || (offer ? !!protOf('P') : !!protOf(one.id));
  const seg = [['', 'None'], ['tribute', 'Tribute'], ['tributary', 'Tributary'], ['vassal', 'Vassal state']];
  const who = offer ? 'You' : 'They';
  let det = '';
  if (T.sub === 'tribute') det = `<div class="sv-row"><input type="number" inputmode="numeric" min="1" step="5" data-svn="amt" value="${T.amt}" class="sv-num"><span>gold a minute, for ${Math.round(TRIB_T / 60)} minutes</span></div>`;
  if (T.sub === 'tributary') det = `<div class="sv-row"><input type="number" inputmode="numeric" min="1" step="5" data-svn="amt" value="${T.amt}" class="sv-num"><span>gold a minute, for good</span></div><div class="sv-sub">Either side may one day refuse to pay: it sours relations, and the other may go to war over it.</div>`;
  if (T.sub === 'vassal') {
    const others = game.nations.filter(m => m.alive && m.tiles && m.id !== (one ? one.id : -1));
    det = `<div class="sv-row"><span>Tax</span><input type="range" min="10" max="90" step="5" data-sv="tax" value="${T.tax}"><b id="sv-taxv">${T.tax}%</b></div>
      <div class="sv-sub">of ${offer ? 'your' : 'their'} income each minute. ${offer ? '' : 'The harsher the terms, the likelier they rebel (likelier still the closer they are to your strength).'}</div>
      <div class="sv-chips">${Object.entries(LIMITS).map(([k, L]) => `<label class="sv-chip ${T.lim[k] ? 'on' : ''}"><input type="checkbox" data-svlim="${k}" ${T.lim[k] ? 'checked' : ''}><span>${L.name}</span></label>`).join('')}</div>
      <div class="sv-row"><span>Army of at most</span><input type="number" inputmode="numeric" min="0" step="5" data-svn="army" value="${T.lim.army || ''}" placeholder="no cap" class="sv-num"></div>
      <div class="sv-row"><span>No trade with</span><select data-sv="trade"><option value="">anyone allowed</option>${others.map(m => `<option value="${m.id}" ${(T.lim.trade || []).includes(m.id) ? 'selected' : ''}>${m.short}</option>`).join('')}</select></div>`;
  }
  return `<div class="sv-sec"><div class="sv-h">${who} submit as</div>
    <div class="sv-seg">${seg.map(([k, L]) => `<button type="button" data-svsub="${k}" class="${T.sub === k ? 'on' : ''}" ${k === 'vassal' && vasOff ? 'disabled' : ''}>${L}</button>`).join('')}</div>
    <div class="sv-sub">${T.sub === '' ? 'Peace only: nothing owed afterwards.' : T.sub === 'tribute' ? `${who} pay a set amount of gold each minute, for a while.` : T.sub === 'tributary' ? `${who} pay gold each minute, for good.` : `${who} keep ${offer ? 'your' : 'their'} land and government, but pay a share of income and live by limits.`}</div>${det}</div>`;
}
// keep the draft in step with the window; redraw it when its shape changes
function svWire() {
  const T = svD.T, box = $('md-text');
  const keepScroll = () => { const y = box.scrollTop; svShow(); $('md-text').scrollTop = y; };
  box.querySelectorAll('[data-svn]').forEach(el => el.addEventListener('input', () => {
    const k = el.dataset.svn, v = Math.max(0, Math.floor(+el.value || 0));
    if (k.startsWith('res.')) T.res[k.slice(4)] = v; else if (k === 'army') T.lim.army = v; else T[k] = v;
  }));
  box.querySelectorAll('[data-sv]').forEach(el => el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    const k = el.dataset.sv;
    if (k === 'total' || k === 'planet' || k === 'conceal') { T[k] = el.checked; keepScroll(); }
    else if (k === 'land') { T.land = +el.value; $('sv-landv').textContent = T.land + ' tiles'; $('sv-landt').innerHTML = svLandText(T.land); }
    else if (k === 'tax') { T.tax = +el.value; $('sv-taxv').textContent = T.tax + '%'; }
    else if (k === 'trade') T.lim.trade = el.value === '' ? [] : [+el.value];
  }));
  box.querySelectorAll('[data-svtown]').forEach(el => el.addEventListener('change', () => { const t = +el.dataset.svtown; T.towns = T.towns.filter(q => q !== t); if (el.checked) T.towns.push(t); }));
  box.querySelectorAll('[data-svdom]').forEach(el => el.addEventListener('change', () => { const [w, id] = el.dataset.svdom.split(':').map(Number); T.doms = T.doms.filter(([a, b]) => !(a === w && b === id)); if (el.checked) T.doms.push([w, id]); }));
  box.querySelectorAll('[data-svlim]').forEach(el => el.addEventListener('change', () => { T.lim[el.dataset.svlim] = el.checked; }));
  box.querySelectorAll('.sv-chip input, .sv-dom input').forEach(el => el.addEventListener('change', () => el.parentElement.classList.toggle('on', el.checked)));
  box.querySelectorAll('[data-svsub]').forEach(el => el.addEventListener('click', () => { T.sub = el.dataset.svsub; keepScroll(); }));
}
// send the terms (each nation gets its own courier); dictated terms are simply done
function svSend() {
  const D = svD, T = JSON.parse(JSON.stringify(D.T));
  svD = null;
  const empty = !T.total && !T.sub && !boxSum(T.res) && !T.people && !T.soldiers && !T.vehicles && !T.land && !T.towns.length && !T.doms.length;
  if (empty && D.mode !== 'offer') { toast('Put something in the terms first.'); svD = D; return svShow(); }
  for (const k of Object.keys(T.lim)) if (!T.lim[k] || (Array.isArray(T.lim[k]) && !T.lim[k].length && k !== 'trade')) delete T.lim[k];
  if (D.mode === 'dictate') return svApply(D.ids[0], 'take', { ...T, dictate: true });
  for (const id of D.ids) dipAction(game.nations[id], 'sv:' + JSON.stringify({ dir: D.mode === 'offer' ? 'give' : 'take', T }));
}
// from dipMore: 'sv:' + { dir: 'give' (you surrender) | 'take' (you demand theirs), T }
function svDip(n, o, say2, envoy) {
  const T = o.T;
  if (rivHuman(n.id)) {
    const doms = o.dir === 'give' && T.total ? svMyDomains().filter(D => !(T.planet && D.w !== 0)).map(D => [D.w, D.id, D.name, D.tiles, D.people]) : null;
    if (o.dir === 'give' && T.total && T.planet) T.doms = svMyDomains().filter(D => D.w === 0).map(D => [D.w, D.id]);
    mpSend({ to: n.id, t: 'offer', kind: 'surr', dir: o.dir, T, doms });
    return say2({ accept: true, why: 'Sent: they decide.' });
  }
  if (o.dir === 'take') {                          // your demand: answered at once, as it always was
    const r = aiSurrender(n, T);
    if (r.accept) { if (T.total) { svWinChoice(n); r.why = `${n.full} surrenders completely: decide what becomes of them.`; } else doSurrender(n, T); }
    return say2(r);
  }
  return envoy(`Offering your surrender (${svSummary(T)})`, () => {
    const r = aiSurrOffer(n, T);
    if (!r.accept) return r;
    if (T.total) { svLose(n, T); return { accept: true, why: r.why }; }
    const done = svGive(n, T);
    return { accept: true, why: `${r.why} Handed over: ${done.join(', ') || 'nothing but your word'}.` };
  }, 'The war is over.');
}

// ---------- between the two players in Rivals ----------
// you receive your side of agreed terms (their game hands over its side; goods come with them)
function svRivGet(n, T) {
  const C = activeCountry();
  setWar('P', n.id, false);
  if (C && T.people) C.people += Math.floor(T.people);
  if (T.soldiers) { const g = garrisons()[0]; if (g) g.units = (g.units || 0) + Math.floor(T.soldiers); }
  if (C && T.vehicles) { const S = byType('settlement').find(b => b.type === 'settlement' && countryAt(b.i) === C); if (S) for (let k = 0; k < T.vehicles; k++) addCar(C, S); }
  if (T.sub) svSubStart(n.id, 'P', T);
}
// they handed you goods (Rivals)
function svRivMsg(m) {
  const n = game.nations[MP.nid];
  if (!n) return false;
  if (m.t === 'offer' && m.kind === 'surr') {
    const T = m.T, give = m.dir === 'give';       // give: they surrender to you; take: they demand your surrender
    const text = give ? `${n.full} offers its surrender: ${svSummary(T)}.` : `${n.full} demands your surrender: ${svSummary(T)}.`;
    offerTo(n, give ? 'their surrender' : 'your surrender', text, () => {
      if (give && T.total) { mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: true, dir: m.dir, T }); svRivWinChoice(n, m.doms || []); return; }
      if (give) { svRivGet(n, T); mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: true, dir: m.dir, T }); notify(`🏳 ${n.short} has surrendered`, svSummary(T)); return; }
      if (T.total) { setWar('P', n.id, false); mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: true, dir: m.dir, T, doms: svMyDomains().map(D => [D.w, D.id, D.name, D.tiles, D.people]) }); notify(`🏳 You surrendered to ${n.short}`, 'They decide what becomes of you.'); return; }
      const done = svGive(n, T); mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: true, dir: m.dir, T }); notify(`🏳 You surrendered to ${n.short}`, `Handed over: ${done.join(', ') || 'nothing but your word'}.`);
    }, () => mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: false }), 'Accept', 'Refuse', null, () => {
      mpSend({ to: n.id, t: 'answer', kind: 'surr', yes: false, countering: true });
      svOpen([n], give ? 'demand' : 'offer', T);
    });
    return true;
  }
  if (m.t === 'answer' && m.kind === 'surr') {
    if (!m.yes) { notify(m.countering ? `↔ ${n.short} is making a counter-offer` : `${n.short} refused`, m.countering ? 'Their terms will come as an offer.' : ''); return true; }
    const T = m.T;
    if (m.dir === 'give') { if (T.total) { setWar('P', n.id, false); notify(`🏳 ${n.short} accepts your total surrender`, 'They decide what becomes of you.'); } else { const done = svGive(n, T); notify(`🏳 ${n.short} accepts your surrender`, `Handed over: ${done.join(', ') || 'nothing but your word'}.`); } }
    else if (T.total) svRivWinChoice(n, m.doms || []);
    else { svRivGet(n, T); notify(`🏳 ${n.short} accepts your terms`, svSummary(T)); }
    return true;
  }
  if (m.t === 'svDecide') {                        // the winner decided what becomes of you
    const T = m.T;
    setWar('P', n.id, false);
    if (T.annex) {
      game.fellTo = n.full;
      for (const [w, id] of T.annex) svCede(n.id, w, domTiles(w, id));
      notify(`🏳 ${n.short} annexes ${T.annex.length} of your territories`, svMyDomains().length > T.annex.length ? 'What they did not take is still yours.' : 'Everything you built is theirs now.');
    } else if (T.total) {
      game.fellTo = n.full;
      for (const D of svMyDomains()) svCede(n.id, D.w, domTiles(D.w, D.id));
    } else { const done = svGive(n, T); notify(`🏳 ${n.short} sets its terms`, `Handed over: ${done.join(', ') || 'nothing'}.`); }
    return true;
  }
  if (m.t === 'svGoods') { const C = activeCountry(); if (C && m.res) storeIn(C, m.res); return true; }
  if (m.t === 'cede') { svOnCede(m); return true; }
  if (m.t === 'trib') { const C = activeCountry(); if (C) storeIn(C, { gold: m.gold || 0 }); return true; }
  if (m.t === 'tribStop') {
    const t = tribOf(MP.nid, 'P'); if (t) tribEnd(t);
    notify(`💰 ${n.short} refuses to pay`, `${n.full} will no longer pay you tribute. Declare war on them for it?`, [{ label: 'Declare war', cls: 'danger', act: () => { if (!n.hostile) setWar('P', n.id, true); } }, { label: 'Let it go', act: () => {} }]);
    return true;
  }
  if (m.t === 'tribFree') { const t = tribOf('P', MP.nid); if (t) tribEnd(t, `${n.short} has let you off your tribute.`); return true; }
  if (m.t === 'protUp') {
    const p = protOf(n.id);
    if (!p || p.r !== 'P') return true;
    offerTo(n, 'become your protectorate?', `${n.full}, your vassal state, asks to become your <b>protectorate</b> instead (same terms).`, () => { p.kind = 'friendly'; mpSend({ t: 'protUpAns', yes: true }); }, () => mpSend({ t: 'protUpAns', yes: false }), 'Agree', 'Keep them as a vassal');
    return true;
  }
  if (m.t === 'protUpAns') { const p = protOf('P'); if (m.yes && p) p.kind = 'friendly'; notify(m.yes ? `📜 ${n.short} agrees` : `${n.short} says no`, m.yes ? 'You are its protectorate now, no longer its vassal.' : 'You remain its vassal state.'); return true; }
  return false;
}
// the other player surrendered completely: annex any of their territories, or set terms
function svRivWinChoice(n, doms) {
  setWar('P', n.id, false);
  const rows = doms.map(([w, id, name, tiles, people]) => `<label class="sv-dom"><input type="checkbox" data-svannex="${w}:${id}" checked><span><b>${name}</b><br><span class="d">${WORLDS[w].name} · ${tiles} tiles · ${people} people</span></span></label>`).join('');
  svWin[n.id] = { doms };
  showModal(`<div class="md-title">🏳 ${n.full} surrenders completely</div><div class="md-body sv"><div class="sv-intro">Their realm is yours to decide. Annex the territories you choose, or set terms instead.</div>
    <div class="sv-sec"><div class="sv-h">Their territories</div>${rows || '<span class="d">None listed.</span>'}</div></div>`,
    [{ label: 'Annex the chosen', cls: 'danger', act: () => { const annex = [...document.querySelectorAll('[data-svannex]')].filter(el => el.checked).map(el => el.dataset.svannex.split(':').map(Number)); svApply(n.id, 'take', { annex, total: false, dictate: true }); } },
      { label: 'Set your terms…', cls: 'go', act: () => svOpen([n], 'dictate') }]);
}
