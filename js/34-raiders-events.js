'use strict';
// Game Trial · js/34-raiders-events.js · Raider camps of the early ages, and the early events: a travelling merchant, ancient ruins, a royal wedding offer.
// Part 34 of 44 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v89 (owner, 2026-12-06: ideas D "all good ideas" and E "yes" for the first hours of a game). All numbers are the AI's.

// the realm's age: the latest era among the technologies you know (0 = Ancient)
// (1.56: remembered until research changes: it is asked for every house drawn zoomed out)
const realmEra = () => { const D = game.research.done; if (realmEra.d === D && realmEra.n === D.size) return realmEra.e; let e = 0; for (const id of D) if (TECH[id] && TECH[id].era > e) e = TECH[id].era; realmEra.d = D; realmEra.n = D.size; return (realmEra.e = e); };

// ---------- raider camps ----------
// Bands of raiders that belong to nobody pitch camp in empty land near your border during the early ages (until you know
// Gunpowder). Now and then a camp strikes your nearest farm, cabin or camp: a garrison near it beats them off; if not,
// they carry off some of the territory's goods and wreck the building (it waits for your haulers to mend it). Tap a camp
// to send troops from your nearest fortress or base, or pay it to go. Never on Peaceful. Home world only.
const RAID = {
  first: 480,          // the first camp, once the game has run 8 minutes
  every: [300, 540],   // then one every 5 to 9 minutes, while there are fewer than `max`
  max: 3,
  dist: [12, 34],      // tiles out from your border
  strike: [150, 240],  // each camp strikes every 2½ to 4 minutes
  reach: 36,           // ...a building of yours within this many tiles of it
  guard: 14,           // a garrison within this many tiles of the target defends it
  steal: 0.12,         // a successful raid takes this share of the territory's wood, stone and wheat (at most `stealMax` each)
  stealMax: 80,
};
const raidMen = () => 6 + 4 * realmEra() + Math.floor(Math.random() * 7);
const raidOn = () => !!MODE().war && !game.research.done.has('gunpowder');
let raidSeq = 1;
function raidStep(dt) {
  if (!game.raiders) game.raiders = [];
  const t = game.time, R = game.raiders;
  // a camp swallowed by anyone's border is gone (your people, or a nation's, drove it off)
  for (const c of R) {
    const i = idx(Math.floor(c.x), Math.floor(c.y));
    if (owner[i] && !c.gone) { c.gone = true; notify('🏕 Raiders driven off', 'Your border reached a raider camp: the band has fled into the wilds.'); }
    else if (aiOf[i]) c.gone = true;
  }
  if (!raidOn()) {                                 // Gunpowder (or Peaceful): the bands melt away, one by one
    const c = R.find(q => !q.gone);
    if (c && t > (c.next || 0)) { c.gone = true; notify('🏕 The raiders scatter', 'With firearms in the land, the raider bands break up and go home.'); }
  }
  game.raiders = R.filter(c => !c.gone);
  if (!raidOn() || (LAB && !LAB.raid)) return;     // (the test lab: only from ⚡, v96)
  if (!game.raidNext) game.raidNext = Math.max(t + 60, RAID.first);
  if (t >= game.raidNext) {
    game.raidNext = t + RAID.every[0] + Math.random() * (RAID.every[1] - RAID.every[0]);
    if (game.raiders.length < RAID.max) raidSpawn();
  }
  for (const c of game.raiders) if (t >= c.next) { c.next = t + RAID.strike[0] + Math.random() * (RAID.strike[1] - RAID.strike[0]); raidStrike(c); }
}
// a new camp: empty land (nobody's), RAID.dist tiles out from one of your border tiles
function raidSpawn() {
  const edge = [...frontier];                      // (the land just outside your border)
  if (!edge.length) return;
  for (let k = 0; k < 60; k++) {
    const e = edge[(Math.random() * edge.length) | 0], a = Math.random() * Math.PI * 2, d = RAID.dist[0] + Math.random() * (RAID.dist[1] - RAID.dist[0]);
    const x = Math.floor(e % W + Math.cos(a) * d), y = Math.floor(((e / W) | 0) + Math.sin(a) * d);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!isLand(i) || biome[i] === POLAR || owner[i] || aiOf[i] || building[i]) continue;
    if (game.raiders.some(c => Math.hypot(c.x - x, c.y - y) < 15)) continue;
    const c = { id: raidSeq++, x: x + 0.5, y: y + 0.5, men: raidMen(), next: game.time + RAID.strike[0] };
    game.raiders.push(c);
    notify('🏕 Raiders in the hills', `A band of about ${c.men} raiders has made camp near your border. They will come for your farms and camps. Tap the camp to deal with it.`,
      null, null, () => raidLook(c), true);
    return;
  }
}
function raidLook(c) { cam.anim = null; cam.x = c.x; cam.y = c.y; cam.zoom = Math.max(cam.zoom, 6); }
function raidStrike(c) {
  let best = null, bd = RAID.reach;
  for (const b of game.buildings) {
    if (!owner[b.i] || b.site || b.raze || b.type === 'settlement' || !(HARVESTS[b.type] || CFG.buildings[b.type].farm)) continue;
    const d = Math.hypot(b.i % W + 0.5 - c.x, ((b.i / W) | 0) + 0.5 - c.y);
    if (d < bd) { bd = d; best = b; }
  }
  if (!best) return;
  const C = countryAt(best.i), name = CFG.buildings[best.type].name.toLowerCase();
  if (!C) return;
  const g = garrisons().filter(q => countryAt(q.i) === C && (q.units || 0) >= 1 && tileDist(q.i, best.i % W, (best.i / W) | 0) <= RAID.guard)
    .sort((p, q) => (q.units || 0) - (p.units || 0))[0];
  if (g && g.units >= c.men * 0.8) {               // beaten off: the band loses men, the garrison a few
    const lost = Math.min(g.units - 0.5, Math.max(1, Math.round(c.men * 0.15 * Math.random())));
    g.units -= lost; c.men = Math.max(0, Math.round(c.men * (0.45 + Math.random() * 0.2)));
    if (c.men < 3) c.gone = true;
    notify('🛡 Raiders beaten off', `Raiders tried your ${name} in ${C.short}, but the garrison nearby drove them back${lost >= 1 ? ` (${lost} of yours fell)` : ''}.${c.gone ? ' The band has broken up.' : ''}`, null, null, () => raidLook(c));
    return;
  }
  const took = {};
  for (const r of ['wood', 'stone', 'wheat']) { const k = Math.floor(Math.min(RAID.stealMax, Math.max(0, C.res[r]) * RAID.steal)); if (k >= 1) { C.res[r] -= k; took[r] = k; } }
  const hit = climHit(best, 0.4);
  const what = Object.entries(took).map(([r, k]) => `${k} ${r}`).join(', ');
  notify('🔥 Raiders struck', `About ${c.men} raiders hit your ${name} in ${C.short}${what ? `, carrying off ${what}` : ''}${hit ? ', and wrecked it: it waits for your haulers to mend it' : ''}. Tap their camp to send troops, or pay them to go.`,
    null, null, () => raidLook(c));
  floatText(best.i % W + 0.5, ((best.i / W) | 0) - 1, '🔥 Raided', '#ff7a6b');
}
// the camp's card (a question with its choices)
function raidCard(c) {
  const C = nearestDomain(c.x, c.y), g = raidGarrison(c), bribe = raidBribe(c);
  showModal(`<div class="md-title">🏕 Raider camp</div><div class="md-body">About <b>${c.men} raiders</b>, belonging to nobody. They strike your farms and camps every few minutes.
    <br><br>${g ? `Your nearest garrison (${Math.floor(g.units)} troops) can attack them: it sends up to twice their number. More troops than raiders win, and bring back their loot.` : '<span class="r">You have no troops near enough to attack them (a fortress or base with troops).</span>'}</div>`,
    [{ label: g ? `Attack with ${Math.min(Math.floor(g.units), c.men * 2)} troops` : 'Attack (no troops)', cls: 'danger', off: !g, act: () => attackRaiders(c.id) },
      { label: `Pay them to go · ${bribe} gold`, off: !C || goldOf(C) < bribe, act: () => bribeRaiders(c.id) },
      { label: 'Leave them', act: () => {} }]);
}
const raidBribe = c => 6 * c.men;
function raidGarrison(c) {
  return garrisons().filter(q => (q.units || 0) >= 1 && tileDist(q.i, Math.floor(c.x), Math.floor(c.y)) <= 60)
    .sort((p, q) => tileDist(p.i, Math.floor(c.x), Math.floor(c.y)) - tileDist(q.i, Math.floor(c.x), Math.floor(c.y)))[0] || null;
}
// the orders (multiplayer orders too)
function attackRaiders(id) {
  const c = (game.raiders || []).find(q => q.id === id), g = c && raidGarrison(c);
  if (!c || !g) return;
  const sent = Math.min(Math.floor(g.units), c.men * 2), C = countryAt(g.i);
  if (sent < 1) return;
  if (sent > c.men) {                              // a win: some fall, the camp is gone, its loot comes home
    const lost = Math.min(sent, Math.max(0, Math.round(c.men * (0.2 + Math.random() * 0.25))));
    g.units -= lost; c.gone = true;
    const loot = { gold: 30 + c.men * 4, wood: 20 + Math.floor(Math.random() * 40), stone: 20 + Math.floor(Math.random() * 40) };
    if (C) storeIn(C, loot);
    game.raiders = game.raiders.filter(q => !q.gone);
    notify('⚔ Raider camp destroyed', `Your troops overran the camp${lost ? ` (${lost} fell)` : ''} and brought back ${costText(loot)}.`);
  } else {                                         // beaten: half of those sent fall, the band is thinned
    const lost = Math.max(1, Math.round(sent * 0.5));
    g.units -= Math.min(g.units, lost); c.men = Math.max(0, Math.round(c.men - sent * 0.5));
    if (c.men < 3) { c.gone = true; game.raiders = game.raiders.filter(q => !q.gone); }
    notify('⚔ The attack failed', `The raiders held their camp: ${lost} of your troops fell${c.gone ? ', but the band has broken up' : `. About ${c.men} raiders are left`}.`);
  }
}
function bribeRaiders(id) {
  const c = (game.raiders || []).find(q => q.id === id), C = c && nearestDomain(c.x, c.y), g = c && raidBribe(c);
  if (!c || !C || goldOf(C) < g) return;
  C.res.gold -= g; c.gone = true; game.raiders = game.raiders.filter(q => !q.gone);
  notify('🏕 The raiders take the gold', 'They break camp and leave for good.');
}
// a tap near a camp opens its card (from clickAt)
function raidTap(x, y) {
  if (WORLD || !game.raiders || !game.raiders.length || cam.zoom < 0.8) return false;
  for (const c of game.raiders) { const [sx, sy] = toScreen(c.x, c.y); if (Math.hypot(sx - x, sy - y) < Math.max(22, cam.zoom * 1.6)) { raidCard(c); return true; } }
  return false;
}
// the camps on the map: a tent, a fire and the band's number
function drawRaiders(z) {
  if (WORLD || !game.raiders || z < 0.8) return;
  const s = clamp(z * 2.4, 18, 44), t = performance.now() / 1000;
  for (const c of game.raiders) {
    const [sx, sy] = toScreen(c.x, c.y);
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx, sy + s * 0.32, s * 0.6, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2e22'; ctx.beginPath(); ctx.moveTo(sx - s * 0.55, sy + s * 0.3); ctx.lineTo(sx - s * 0.05, sy - s * 0.45); ctx.lineTo(sx + s * 0.4, sy + s * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3d1712'; ctx.beginPath(); ctx.moveTo(sx - s * 0.12, sy + s * 0.3); ctx.lineTo(sx - s * 0.05, sy - s * 0.05); ctx.lineTo(sx + s * 0.05, sy + s * 0.3); ctx.closePath(); ctx.fill();
    const f = 0.7 + 0.3 * Math.sin(t * 9 + c.id);   // the fire
    ctx.fillStyle = `rgba(255,${Math.round(140 + 60 * f)},60,0.95)`; ctx.beginPath(); ctx.arc(sx + s * 0.55, sy + s * 0.2, s * 0.13 * f, 0, Math.PI * 2); ctx.fill();
    pill(sx, sy + s * 0.75 + 8, `🏕 ${c.men}`, { size: 10.5, fg: '#ffb8a8', bg: 'rgba(48,14,10,0.88)', border: '#a0402e' });
  }
}

// ---------- the early events (they join the climate's events: evStep picks one every 8 to 12 minutes) ----------
// more of them in the early ages; fewer once the realm is industrial
function earlyEvents(C, E) {
  const era = realmEra(), early = era <= 2 ? 1 : era <= 4 ? 0.5 : 0.2;
  E.push(['merchant', 1.1 * early]);
  E.push(['ruins', 1.2 * early]);
  if (weddingNation(C)) E.push(['wedding', 0.8 * early]);
}
// a nation that might offer a marriage: alive, at peace with you, not ill-disposed, and near
function weddingNation(C) {
  return game.nations.filter(n => n.alive && n.tiles && !n.hostile && getOp('P', n.id) > -10 && !treaty('nonagg', n.id))
    .sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly))[0] || null;
}
const EARLY_EV = {
  // a travelling merchant: buys what you have most of, sells what you have least of
  merchant(C, go) {
    const kinds = ['wood', 'stone', 'wheat', ...(resKnown('iron') ? ['iron'] : [])];
    const low = kinds.slice().sort((a, b) => C.res[a] - C.res[b])[0], high = kinds.slice().sort((a, b) => C.res[b] - C.res[a])[0];
    const n = 60, price = 35 + Math.floor(Math.random() * 20);
    const btns = [{ label: `Buy ${n} ${low} · ${price} gold`, cls: 'go', act: () => { if (goldOf(C) >= price) { C.res.gold -= price; storeIn(C, { [low]: n }); toast(`${n} ${low} for ${C.short}`); } else toast(`${C.short} hasn't ${price} gold`); } }];
    if (high !== low && C.res[high] >= n) btns.push({ label: `Swap ${n} ${high} for ${Math.round(n * 0.8)} ${low}`, act: () => { if (C.res[high] >= n) { C.res[high] -= n; storeIn(C, { [low]: Math.round(n * 0.8) }); toast('A fair swap'); } } });
    btns.push({ label: 'No thanks', act: () => {} });
    notify('🐪 A travelling merchant', `A merchant's caravan has stopped in ${C.short}. They have ${low} to sell, and will take ${high} in trade.`, btns, null, go, true);
  },
  // ancient ruins near your border: study them (research), dig for treasure (gold), or leave them be
  ruins(C, go) {
    const RS = game.research, open = CFG.techs.filter(t => !RS.done.has(t.id) && t.req.every(q => RS.done.has(q)));
    const cost = RS.cur ? techCost(RS.done, RS.cur) : open.length ? Math.min(...open.map(t => techCost(RS.done, t.id))) : 0;
    const k = Math.round(cost * 0.15), gold = 60 + Math.floor(Math.random() * 90);
    notify('🏛 Ancient ruins', `Your people have found the ruins of a forgotten town near ${C.short}'s border: carvings, tools, a buried storeroom.`,
      [...(cost ? [{ label: 'Study them', cls: 'go', act: () => { RS.pts += k; toast(RS.cur ? `${TECH[RS.cur].name}: your scholars leap ahead` : 'Your scholars will put it to use in your next research'); } }] : []),
        { label: `Dig for treasure (~${gold} gold)`, act: () => { storeIn(C, { gold }); toast(`${gold} gold dug up`); } },
        { label: 'Leave them in peace', act: () => {} }], null, go, true);
  },
  // a royal wedding: friendship and a non-aggression treaty, for a dowry
  wedding(C) {
    const n = weddingNation(C);
    if (!n) return;
    const dowry = 40;
    notify(`💍 A royal wedding? (${n.short})`, `${n.full} proposes to marry their heir into your house. A dowry of ${dowry} gold seals it: they would like you much more, and sign a non-aggression treaty.`,
      [{ label: `Accept · ${dowry} gold`, cls: 'go', act: () => { if (goldOf(C) < dowry) { toast(`${C.short} hasn't the dowry`); addOp('P', n.id, -2); return; } C.res.gold -= dowry; addOp('P', n.id, 25); addTreaty('nonagg', n); toast(`A royal wedding: ${n.short} is family now`); } },
        { label: 'Decline politely', act: () => addOp('P', n.id, -5) }], null, null, true);
  },
};
