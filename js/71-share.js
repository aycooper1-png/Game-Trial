'use strict';
// Game Trial · js/71-share.js · A launch pad (or rocket factory) that is short of something: another of your pads takes the job over, or your other territories and worlds send the goods.
// Part 71 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (2026-12-24): when the launch pad waits for a rare resource that other planets have, "figure out a way that either of the planets
// can share the job, or that resource would have to be transported to that planet". So, every few seconds, for a pad's NOW mission it can't pay:
//   1. the job goes to another pad whose territory has everything (a megaproject's load: on any world of the solar system; a station or a
//      colony ship: on the same world);
//   2. else the goods are fetched: over land or by link from your territories on this world, by reusable rocket from other worlds
//      (game.shipIns orders with `h`). What arrives is kept aside for the mission (m.got), so nobody else uses it up meanwhile.
// A rocket factory short of materials gets them the same way (its fab.got). (All numbers are the AI's.)
// A holder H (a mission, or a factory's fab) has: got {res: kept aside}, loc {res: {n, t}} on its way on this world, lack (text), hAt (last look).
// An order's h: { mq: mission id } | { fab: tile } | { st: 1 } (just into the stock).
// =====================================================================================================
const HELP = { every: 5, keep: 20, more: 0.4, lost: 300, drop: 15 };
const helpFor = (h, w) => { if (!h) return null; if (h.mq != null) { const m = mqById(h.mq); return m && (!m.at || m.at.w === w) ? m : null; } if (h.fab != null) return onWorld(w, () => { const b = buildingAt(h.fab); return b && b.type === 'rocketfab' ? fabState(b) : null; }); return null; };
const helpSame = (a, b) => !!a && !!b && a.mq === b.mq && a.fab === b.fab && a.st === b.st;
// what a mission costs its territory (null: nothing it could be short of)
function mqCost(m) { return m.k === 'station' ? STATION_ORDER.cost : m.k === 'colony' && !m.big ? addCost(COLONY.kit, COLONY.cost) : m.k === 'mega' ? megaChunk(m.m) : null; }
const helpHas = (H, C, r) => Math.max(0, C.res[r] || 0) + ((H.got && H.got[r]) || 0);
const helpMiss = (H, C, cost) => { for (const r in cost) if (helpHas(H, C, r) < cost[r] - 1e-6) return r; return null; };
// what was kept aside goes (back) into the territory's stock: right before it is paid, or when it is no longer needed
function helpBank(H, C) { if (!H.got) return; if (C) for (const r in H.got) C.res[r] = (C.res[r] || 0) + H.got[r]; H.got = null; }
function helpDrop(m) {                               // a mission is over, or moves to another world: its goods stay where they are
  if (m.got && m.gw != null && worldGenerated(m.gw)) helpBank(m, liveCountry2(m.gw, m.gc)); m.got = m.loc = null; m.lack = null;
  if (m.id != null) for (const o of game.shipIns) if (o.h && o.h.mq === m.id) o.h = { st: 1 };   // (on its way already: into the stock)
}
const liveCountry2 = (w, id) => onWorld(w, () => (id != null && id >= 0 && liveCountry(id)) || game.countries.find(c => c.alive && c.tiles) || null);
function helpKeep(H, w, C, res) { H.got = H.got || {}; H.gw = w; H.gc = C.id; for (const r in res) H.got[r] = (H.got[r] || 0) + res[r]; }
// what territory D (its world in hand) can give of r: not what its own building sites and its own pads' missions need
function helpSpare(D, r, not) {
  let n = (D.res[r] || 0) - HELP.keep - siteNeeds(D, r);
  for (const p of padsOf(D)) { const m = padNow(p); if (!m || m === not || (not && m.k === 'mega' && not.k === 'mega' && m.m === not.m)) continue; const c = mqCost(m); if (c && c[r]) n -= Math.max(0, c[r] - ((m.got && m.got[r]) || 0)); }
  return Math.floor(n);
}
// can a pad of this world's territory D take mission m, now or as its next one? the pad and its slot, or null
function helpPad(D, m, but) {
  const cost = mqCost(m); if (missingFor(cost, D) || (m.k === 'colony' && D.people < COLONY.people + 20)) return null;
  for (const r in cost) if (helpSpare(D, r, m) + HELP.keep < cost[r]) return null;
  const L = padsOf(D).filter(p => p !== but && (p.rocket || shDocked(p) || fabsOf(D).length));
  const a = L.find(p => !padNow(p)); if (a) return { i: a.i, s: 'n' }; const b = L.find(p => !padNext(p) && !padNow(p).lack); return b ? { i: b.i, s: 'x' } : null;
}
// a pad's NOW mission: null when its territory can pay for it, else what it is short of and what is being done about it
function mqShort(m, b, C) {
  const cost = mqCost(m); if (!cost || !C) return (m.lack = null); if (m.got && (m.gw !== WORLD || m.gc !== C.id)) helpDrop(m); if (!helpMiss(m, C, cost)) return (m.lack = null);
  if (m.lack && m.hAt != null && game.time - m.hAt < HELP.every && game.time >= m.hAt) return m.lack; m.hAt = game.time;
  // 1. somebody else can do it
  const ws = m.k === 'mega' ? WORLDS.filter(P => !P.star && worldGenerated(P.id)).map(P => P.id).sort((p, q) => (q === WORLD) - (p === WORLD) || worldGap(p, WORLD) - worldGap(q, WORLD)) : [WORLD], here = WORLD, short = helpText(m, C, cost);
  if (m.k === 'mega') {                            // (one load flies at a time: a pad that can pay sends it; and only one pad gathers goods)
    const L = mqAll().filter(x => x !== m && x.k === 'mega' && x.m === m.m && x.at && x.at.s === 'n'), o = L.find(x => x.lack === null) || helpBest(m, b, C, L);
    if (o) for (const q of game.shipIns) if (q.h && q.h.mq === m.id && q.sh == null) q.done = true;   // (its own orders that haven't left yet are called off)
    if (o) return (m.lack = `${short}. ${o.lack ? `The goods are being gathered ${o.at.w === here ? 'at another pad here' : 'on ' + WORLDS[o.at.w].name}` : `${o.at.w === here ? 'Another pad here' : WORLDS[o.at.w].name} sends the next load`}`);
  }
  for (const w of ws) {
    const got = onWorld(w, () => { for (const D of game.countries) if (D.alive && !(w === here && D === C)) { const p = helpPad(D, m, null); if (p) return { ...p, D }; } return null; }); if (!got) continue;
    helpDrop(m); m.at = { w, i: got.i, s: got.s }; m.as = null; m.sh = null;
    toast(`${mqName(m)}: ${C.short} is short of goods, so ${got.D.short}${w === here ? '' : ' on ' + WORLDS[w].name} does it.`); return 'handed over';
  }
  // 2. the goods come here
  return (m.lack = helpFetch(m, { mq: m.id }, b.i, C, cost, m.k === 'mega' ? Math.max(0, MEGA[m.m].runs - megaOf(m.m).runs - 1) : 0, m));
}
// several pads are stuck with loads of the same megaproject: the one that lacks least gathers (or the one goods are already on their way to); null: this one
function helpBest(m, b, C, L) {
  const S = L.filter(x => x.lack); if (!S.length) return null; const cost = mqCost(m), coming = x => game.shipIns.some(o => o.h && o.h.mq === x.id) || (x.loc && Object.keys(x.loc).length > 0), lack = (x, D) => Object.keys(cost).reduce((a, r) => a + Math.max(0, cost[r] - helpHas(x, D, r)), 0);
  if (coming(m)) return null; const o = S.find(coming); if (o) return o; const mine = lack(m, C);
  return S.map(x => { const D = worldCountry(x.at.w, onWorld(x.at.w, () => countryOf[x.at.i])); return { x, n: D ? lack(x, D) : 1e9 }; }).filter(q => q.n < mine - 1e-6 || (Math.abs(q.n - mine) < 1e-6 && q.x.id < m.id)).sort((p, q) => p.n - q.n)[0]?.x || null;
}
const helpText = (H, C, cost) => 'short of ' + Object.keys(cost).filter(r => helpHas(H, C, r) < cost[r] - 1e-6).map(r => `${Math.ceil(cost[r] - helpHas(H, C, r))} ${saleWord(r)}`).join(', ');
// goods for holder H (tile i of territory C, this world in hand) are ordered wherever you have them. more: how many further loads could use them
function helpFetch(H, h, i, C, cost, more = 0, m = null) {
  const here = WORLD, short = helpText(H, C, cost), need = {}, say2 = []; let coming = false, why = null;
  if (H.loc) for (const r in H.loc) if (game.time - H.loc[r].t > HELP.lost) delete H.loc[r];
  for (const r in cost) { let n = cost[r] - helpHas(H, C, r); if (n <= 1e-6) continue; const fly = game.shipIns.reduce((a, o) => a + (o.to === here && o.c === C.id && helpSame(o.h, h) ? o.res[r] || 0 : 0), 0), loc = H.loc && H.loc[r] ? H.loc[r].n : 0; if (fly + loc > 0) coming = true; n = Math.ceil(n - fly - loc - 1e-6); if (n > 0) need[r] = n; }
  // what this territory has of it is kept aside too, so it isn't used up while the rest is on its way
  const aside = () => { if (h.st) return; const box = {}; for (const r in cost) { const k = Math.min(Math.max(0, C.res[r] || 0), cost[r] - ((H.got && H.got[r]) || 0)); if (k > 0 && helpHas(H, C, r) < cost[r] - 1e-6) { C.res[r] -= k; box[r] = k; } } if (boxSum(box) > 0) helpKeep(H, here, C, box); };
  for (const D of game.countries) {                // your other territories on this world: by haulers, or by link
    if (!Object.keys(need).length) break; if (D === C || !D.alive || !D.tiles) continue; const box = {}; for (const r in need) { const k = Math.min(need[r], helpSpare(D, r, m)); if (k >= 1) box[r] = k; } if (!boxSum(box) || !importWay(D, C, i)) continue;
    aside(); for (const r in box) { D.res[r] -= box[r]; need[r] -= box[r]; if (need[r] <= 0) delete need[r]; H.loc = H.loc || {}; H.loc[r] = { n: ((H.loc[r] || {}).n || 0) + box[r], t: game.time }; } sendBy(D, C, i, box, true); say2.push(`${costText(box)} from ${D.short}`); coming = true;
  }
  const mk = Math.max(0, ...game.shuttles.map(sh => sh.mk || 0)), fly = mqReuseOk();
  for (const w of WORLDS.map(P => P.id).filter(w => w !== here && worldGenerated(w)).sort((p, q) => worldGap(p, here) - worldGap(q, here))) {   // other worlds, the nearest first
    if (!Object.keys(need).length) break;
    const o = onWorld(w, () => {
      const T = game.countries.filter(D => D.alive && D.tiles), P = T.filter(D => padsOf(D).length); let no = null;
      for (const D of [...P, ...T.filter(D => !P.includes(D))]) {
        const box = {}; for (const r in need) { const sp = helpSpare(D, r, m); const k = Math.min(need[r], sp); if (k >= 1) box[r] = k; } if (!boxSum(box)) continue; const what = Object.keys(box).map(saleWord).join(', '), nm = `${WORLDS[w].name} has ${what}`;
        if (!fly) { no = no || `${nm}, but it takes ${game.research.done.has('reusable') ? 'a computer to steer the rockets' : 'Reusable Rockets'} to bring it`; continue; } if (!P.length) { no = no || `${nm}, but no launch pad to send it from`; continue; } if (!reachFrom({ w, mk }, w, here)) { no = no || `${nm}, but your rockets don't reach that far`; continue; }
        if (!P.includes(D)) {                      // it has no pad of its own: to the neighbour's that has one, and on from there
          const E = P.find(E => importWay(D, E, padsOf(E)[0].i)); if (!E) { no = no || `${nm}, but no way to its launch pad`; continue; } D.helpSent = D.helpSent || {}; const g = {}; for (const r in box) if (game.time - (D.helpSent[r] ?? -1e9) > HELP.lost) { g[r] = box[r]; D.helpSent[r] = game.time; D.res[r] -= box[r]; } if (boxSum(g)) sendBy(D, E, padsOf(E)[0].i, g, true); return { gather: E.short, box };
        }
        const first = { ...box }; let room = (SHUTTLE_MK[mk] || SHUTTLE_MK[0]).cargo - boxSum(box);   // room left in the hold: the same goods for the next loads
        if (more) for (const r in box) { const k = Math.floor(Math.min(room, cost[r] * more, helpSpare(D, r, m) * HELP.more - box[r])); if (k >= 1) { box[r] += k; room -= k; } }
        return { D: D.id, box, first };
      }
      return no ? { no } : null;
    });
    if (!o) continue; if (o.no) { why = why || o.no; continue; } if (o.gather) { say2.push(`${costText(o.box)} on its way to the launch pad of ${o.gather} on ${WORLDS[w].name}`); for (const r in o.box) delete need[r]; coming = true; continue; }
    aside(); game.shipIns.push({ id: ++shipInId, to: here, c: C.id, lpad: i, site: null, from: w, src: o.D, res: o.box, first: o.first, sh: null, h: { ...h } }); mqAt = -99; for (const r in o.first) { need[r] -= o.first[r]; if (need[r] <= 0) delete need[r]; } say2.push(`${costText(o.box)} from ${WORLDS[w].name}`); coming = true;
  }
  if (say2.length) toast(`${C.short} is ${short}. Ordered: ${say2.join('; ')}.`);
  const from = [...new Set(game.shipIns.filter(o => o.to === here && o.c === C.id && helpSame(o.h, h)).map(o => WORLDS[o.from || 0].name))], left = Object.keys(need).map(saleWord).join(', ');
  return coming ? `${short}. On its way${from.length ? ' from ' + from.join(' and ') : ''}${left ? `; nobody can spare more ${left} yet` : ''}` : `${short}${why ? `. ${why}` : ''}`;
}
// goods hauled to tile `at` on this world: kept aside for the mission or factory there that asked for them (true), or not (false)
function helpArrived(at, res, C) {
  const b = buildingAt(at), H = b && (b.type === 'pad' ? padNow(b) : b.type === 'rocketfab' ? b.fab : null); if (!H || !H.loc || !Object.keys(res).some(r => H.loc[r])) return false;
  helpKeep(H, WORLD, C, res); for (const r in res) if (H.loc[r]) { H.loc[r].n -= res[r]; if (H.loc[r].n < 0.5) delete H.loc[r]; } return true;
}
// a rocket is down (or in orbit) at world w with goods for order o: they are kept aside for whoever asked. Takes them out of `cargo`
function helpLanded(o, cargo, w) {
  if (!o || !o.h || o.h.st) return false; const H = helpFor(o.h, w), box = {}; for (const r in o.res) { const k = Math.min(o.res[r], cargo[r] || 0); if (k > 0) box[r] = k; } if (!H || !boxSum(box)) return false;
  const C = liveCountry2(w, H.at ? onWorld(w, () => countryOf[H.at.i]) : o.c); if (!C) return false; helpKeep(H, w, C, box); for (const r in box) { cargo[r] -= box[r]; o.res[r] -= box[r]; } o.res = Object.fromEntries(Object.entries(o.res).filter(([r]) => o.first && o.first[r] > (box[r] || 0) + 0.5).map(([r]) => [r, o.first[r] - (box[r] || 0)])); o.first = { ...o.res };   // (what didn't fit is flown again only as far as it is needed)
  if (boxSum(o.res) < 1) o.done = true; return true;
}
// no pad open for a rocket that brings goods for the very mission that blocks the pad: the goods come down in its cargo lander, and it flies back
function helpFromOrbit(sh) {
  const s = sh.stop, o = s && s.order && game.shipIns.find(x => x.id === s.order); if (!o || !o.h || orbShut(sh.orbW) || game.time - (sh.orbT ?? (sh.orbT = game.time)) < HELP.drop) return false; const w = sh.orbW; if (!helpLanded(o, sh.cargo, w)) return false;
  onWorld(w, () => { if (boxSum(sh.cargo) >= 1) { const D = liveCountry2(w, o.c); if (D) storeIn(D, sh.cargo); } }); o.sh = null; sh.cargo = {}; const from = sh.launchW ?? o.from ?? 0, L = landSpots(from); sh.orbT = null; sh.stop = null;
  toast(`Goods for ${WORLDS[w].name} came down in a cargo lander: no pad there was free.`); if (!L.length || from === w) { sh.stop = { w, i: s.i, leg: 'trip' }; return true; }
  sh.state = 'fly'; sh.plan = [{ w: from, i: L[0], leg: 'trip', from: w, ...(from === 0 ? { home: true } : {}) }]; startLeg(sh, stopPos({ w, i: s.i })); return true;
}
// orders by rocket: which pads may take one (the goods are in that territory's stock), and a pad stuck with a mission it can't pay lets one go first
const helpOrder = m => (m.order != null ? game.shipIns.find(o => o.id === m.order && o.h) : null);
const helpMine = (m, b) => { const o = helpOrder(m); return !o || (o.from === WORLD && countryOf[b.i] === o.src); };
function helpFirst(b) {
  const now = padNow(b); if (!now || !now.lack || now.sh != null) return; const q = mqAll().find(m => m !== now && (helpOrder(m) ? helpMine(m, b) : m.recall && m.help) && mqOn(m, WORLD) && (!m.at || (m.at.w === WORLD && m.at.i === b.i))); if (!q) return;
  const nx = padNext(b); if (nx && nx !== q) { nx.at = null; mqFront(nx); } now.at.s = 'x'; q.at = { w: WORLD, i: b.i, s: 'n' };
}
// old orders: the mission is gone, or the sender has nothing left of it (then others are asked)
function helpTidy() {
  for (const o of game.shipIns) { if (!o.h) continue; if (o.h.mq != null && !mqById(o.h.mq)) o.h = { st: 1 }; if (o.sh != null) continue; const D = worldGenerated(o.from) && worldCountry(o.from, o.src), pad = D && D.alive && onWorld(o.from, () => padsOf(D).length); if (!pad || (o.h.st && !o.want) || Object.keys(o.res).every(r => (D.res[r] || 0) < Math.min(5, o.res[r]))) o.done = true; }
  if (game.shipIns.some(o => o.done)) game.shipIns = game.shipIns.filter(o => !o.done);
  for (const m of mqAll()) if (helpOrder(m) && m.at && m.at.s === 'n' && m.sh == null && !helpRocket(m.at.w, m.at.i)) mqRecall(m.at.w, true);   // no rocket where the goods are: an idle one flies there
}
// is there a reusable rocket for pad i of world w, or one that will come?
const helpRocket = (w, i) => onWorld(w, () => { const p = buildingAt(i), C = p && countryAt(i); return !p || !C || !!shDocked(p) || padTaken(p) || reuseComing(w) > 0 || !!reuseFree(C, p) || (fabsOf(C).length > 0 && !fabOff()) || mqAll().some(m => m.recall && m.to === w); });
// (planShuttle) an ordered load: first what is needed now, then as much of the rest as fits. And it doesn't leave without the first part (4 minutes at most)
function helpLoad(o, C, load, room) { for (const box of [o.first || {}, o.res]) for (const r in box) { const k = Math.floor(Math.min(box[r] - (load[r] || 0), room, Math.max(0, C.res[r]) - (load[r] || 0))); if (k >= 1) { load[r] = (load[r] || 0) + k; room -= k; } } return room; }
function helpHold(sh) { const s = sh.plan[0], o = s && s.order && game.shipIns.find(x => x.id === s.order); if (!o || !o.h || !o.first || game.time - sh.since > 240) return false; const t = shTruck(sh); return Object.keys(o.first).some(r => (sh.cargo[r] || 0) < o.first[r] - 0.5 && (t || (sh.want || {})[r] > 0.5)); }
// a rocket factory (this world in hand) can't pay for the rocket it should build
function fabHelp(b, C, cost, F) {
  if (!helpMiss(F, C, cost)) { helpBank(F, C); return null; } if (F.lack && F.hAt != null && game.time - F.hAt < HELP.every && game.time >= F.hAt) return F.lack; F.hAt = game.time; return (F.lack = helpFetch(F, { fab: b.i }, b.i, C, cost));
}
// something for a station in space (a dock, a tug, a cruiser …) that territory C on world w can't pay: ordered into its stock. What to tell the player
function helpStock(w, C, cost, what) {
  return onWorld(w, () => { const n0 = game.shipIns.length, t = helpFetch({}, { st: 1 }, nearestSettlement(C, C.lx, C.ly) ? nearestSettlement(C, C.lx, C.ly).i : idx(Math.floor(C.lx), Math.floor(C.ly)), C, cost); for (const o of game.shipIns) if (o.h && o.h.st && o.to === w) o.want = 1; return `${what}: ${C.short} is ${t}.${/On its way/.test(t) ? ' Try again when it is there.' : ''}`; });
}
// a joint payment by every territory on a world with a launch pad (the Matrioshka Brain's loads): what is missing, or null when it was paid
function helpJoint(box) {
  const L = []; for (const P of WORLDS) if (worldGenerated(P.id) && worldBuildings(P.id, 'pad').length) onWorld(P.id, () => { for (const C of game.countries) if (C.alive && C.tiles) L.push(C); }); if (!L.length) return 'a launch pad';
  for (const r in box) { const have = L.reduce((a, C) => a + Math.max(0, C.res[r] || 0), 0); if (have < box[r]) return `${Math.ceil(box[r] - have)} more ${saleWord(r)}`; }
  for (const r in box) { let n = box[r]; for (const C of L.slice().sort((a, b) => (b.res[r] || 0) - (a.res[r] || 0))) { const k = Math.min(n, Math.max(0, C.res[r] || 0)); C.res[r] -= k; n -= k; if (n <= 0) break; } } return null;
}
const helpStuck = i => { const p = buildingAt(i), m = p && padNow(p); return !!(m && m.lack); };   // (this world in hand) that pad's mission can't be paid for
