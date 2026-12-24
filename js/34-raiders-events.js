'use strict';
// Game Trial · js/34-raiders-events.js · The realm's age, and the early events: a travelling merchant, ancient ruins, a royal wedding offer. (Raiders: js/59-raiders.js.)
// Part 34 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// v89 (owner, 2026-12-06: ideas D "all good ideas" and E "yes" for the first hours of a game). All numbers are the AI's.

// the realm's age: the latest era among the technologies you know (0 = Ancient)
// (1.56: remembered until research changes: it is asked for every house drawn zoomed out)
const realmEra = () => { const D = game.research.done; if (realmEra.d === D && realmEra.n === D.size) return realmEra.e; let e = 0; for (const id of D) if (TECH[id] && TECH[id].era > e) e = TECH[id].era; realmEra.d = D; realmEra.n = D.size; return (realmEra.e = e); };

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
