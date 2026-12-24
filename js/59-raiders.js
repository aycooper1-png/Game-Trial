'use strict';
// Game Trial · js/59-raiders.js · Raiders (1.87): warlords with a name, a face and a memory; raids that ride over the map, go round or through walls, and carry the loot home; paying, hiring, recruiting and settling them.
// Part 59 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-23: drafts A (raids you can see) and B (warlords with a name), and from C hiring them for a raid, taking
// them in as soldiers or settlers, and paying them to leave you alone. A threat if ignored, never able to take a
// territory; they raid other nations too; they grow rarer with every age but never quite
// stop (owner, 1.87.2; until then new camps stopped at Gunpowder); a stronghold stays until destroyed; never on
// Peaceful. All numbers are the AI's (the assistant's).
//
// game.raiders: the camps { id, x, y, men, next, lead, rank, wins, hoard, truce, grudge }
// game.raidX: { riders: the parties on the map, foes: beaten warlords who will be back, paid, seq }
const RAID = {
  first: 480,          // the first camp, once the game has run 8 minutes
  every: [300, 540],   // then one every 5 to 9 minutes, while there are fewer than `max`
  max: [3, 3, 2, 2, 1],                               // at most this many camps, by age (the last number for all later ages)
  rare: [1, 1.15, 1.5, 2.4, 3.6, 5, 7, 9, 12, 15],    // new camps, and beaten warlords, take this many times longer, by age
  lazy: [1, 1, 1.3, 1.7, 2.4, 3, 3.6, 4.3, 5, 6],     // and each camp waits this many times longer between raids
  dist: [12, 34],      // tiles out from your border
  strike: [190, 300],  // each camp rides out every 3 to 5 minutes
  reach: 55,           // ...to a building of yours within this many tiles
  gather: 12,          // seconds they gather before they set out (time to react)
  speed: { out: 2.2, home: 0.8, flee: 3.6, walk: 1.8 },   // tiles a second; laden riders are slow (your soldiers on foot: 6)
  work: 8,             // seconds they need to loot a place
  march: 90,           // your garrisons within this many tiles can be sent
  guard: 10,           // a garrison this near to them rides out by itself
  steal: 0.12, stealMax: 80,
  send: [0.8, 0.7, 0.6],        // the share of the band that rides, by rank
  loot: [1, 1.3, 1.7],          // how much more a bigger band carries off
  hold: [1, 1.2, 1.6],          // how much harder its camp is to take
  wins: [2, 4],                 // successful raids to become a war camp, then a stronghold
  cap: [16, 28, 50],            // the most men, by rank (+5 to +12 per age)
  wall: 28,            // a wall counts as this many tiles of detour: a longer way round, and they break through
  fight: 0.16,         // how fast a fight goes
  flee: 0.4,           // riders break when this share of them is left
  back: [480, 780],    // a beaten warlord who got away is back in 8 to 13 minutes
};
const RANKS = ['Raider camp', 'War camp', 'Stronghold'];
// what kind of man or woman leads them. pay: gold a head to be left alone · truce: how long that lasts · word: the
// chance the word is kept · join: how strong you must be near them, against their own strength, before they serve you
const WARLORD = {
  greedy: { name: 'the Greedy', pay: 4, truce: 480, word: 1, join: 0.9, caught: 0.3, tale: 'Cheap to pay, and soon back for more.', say: ['Everything has a price. I am the one who names it.', 'Nice farms. What are they worth to you, unburned?', 'I do not hate you. I like you. You have things.'] },
  proud:  { name: 'the Proud', pay: 9, truce: 600, word: 1, join: 1.7, caught: 0.25, tale: 'Insulted by gold. Respects a fair fight: equal numbers, no tricks.', say: ['Send as many as I have. Then we shall see who should be paying whom.', 'I have never run from a fair fight. Have you ever offered one?', 'Gold? Do I look like a merchant?'] },
  cruel:  { name: 'the Cruel', pay: 6, truce: 600, word: 0.6, join: 2.6, caught: 0.45, tale: 'Burns more than they take, and may break their word.', say: ['Fire is quicker than counting.', 'You will know I was there by the smoke.', 'A promise? Of course. I promise.'] },
  honor:  { name: 'the Honorable', pay: 6, truce: 1200, word: 1, join: 1, caught: 0.1, tale: 'Takes what the band needs, burns nothing, and keeps a promise.', say: ['My people are hungry. Yours are not. That is all this is.', 'Give me your word and you will have mine.', 'I take no joy in it. I take the wheat.'] },
};
const WL_KEYS = Object.keys(WARLORD);
const WL_M = ['Borg', 'Hask', 'Toren', 'Ulgar', 'Drogan', 'Kesh', 'Varrik', 'Osric', 'Temur', 'Garrok', 'Jorund', 'Balto'], WL_F = ['Morga', 'Sable', 'Yrsa', 'Kethra', 'Brannwen', 'Zaya', 'Ilka', 'Ragna', 'Tomyra', 'Vesna', 'Astrid', 'Nerys'];
const WL_BY = ['One-Eye', 'Half-Hand', 'the Crow', 'Ironjaw', 'of the Marsh', 'Red-Cloak', 'the Wolf', 'Longknife', 'Ashfoot', 'the Quiet', 'Three-Teeth', 'Stormborn', 'the Magpie', 'Coldwater'];
// goods in words; '' for nothing (costText would say "free")
const raidGoods = R => (Object.values(R).some(v => v >= 0.5) ? costText(R) : '');
const raidX = () => { const X = game.raidX || (game.raidX = {}); if (!X.riders) X.riders = []; if (!X.foes) X.foes = []; X.paid = X.paid || 0; return X; };
// (a camp's men, as they pitch it)
const raidMen = () => 6 + 4 * realmEra() + Math.floor(Math.random() * 7);
const raidMax = c => RAID.cap[c.rank] + realmEra() * [5, 8, 12][c.rank];
const raidOn = () => !!MODE().war;
const raidAge = A => A[Math.min(realmEra(), A.length - 1)];   // a number that goes by the realm's age
const raidWait = () => (RAID.every[0] + Math.random() * (RAID.every[1] - RAID.every[0])) * raidAge(RAID.rare);
const raidOf = id => (game.raiders || []).find(q => q.id === id && !q.gone);
const raidT = c => WARLORD[c.lead.t] || WARLORD.greedy;
const raidShe = c => (c.lead.f ? 'she' : 'he');
const raidId = () => { let m = raidX().seq || 0; for (const c of game.raiders || []) m = Math.max(m, c.id || 0); for (const p of raidX().riders) m = Math.max(m, p.id || 0); return (raidX().seq = m + 1); };
const raidOut = c => raidX().riders.filter(p => p.c === c.id && !p.done);
function raidLeader() {
  const f = Math.random() < 0.45, used = new Set([...(game.raiders || []).map(c => c.lead && c.lead.n), ...raidX().foes.map(q => q.lead.n)]);
  let n = ''; for (let k = 0; k < 20 && (!n || used.has(n)); k++) n = `${rpick(f ? WL_F : WL_M)} ${rpick(WL_BY)}`;
  return { n, f, t: rpick(WL_KEYS), look: 1 + Math.floor(Math.random() * 2e9), beat: 0, fame: 0 };
}
const rpick = a => a[Math.floor(Math.random() * a.length)];
// a camp from an older game gets its warlord
function raidFix(c) { if (!c.lead) c.lead = raidLeader(); if (c.rank == null) c.rank = 0; c.wins = c.wins || 0; c.hoard = c.hoard || {}; c.grudge = c.grudge || 0; return c; }

// ---------- the way over land ----------
// The cheapest way from one place to another on foot or horseback: round water, slowly over mountains, and round walls
// unless that is much further than breaking through (open: your own soldiers, for whom walls have gates). With `see`
// instead of a goal it spreads out up to `max` and reports every tile reached. null: no way by land.
function raidWay(ax, ay, bx, by, { open = false, max = Infinity, see = null } = {}) {
  const pad = see ? Math.ceil(max) : 34, sx = Math.floor(ax), sy = Math.floor(ay), gx = see ? sx : Math.floor(bx), gy = see ? sy : Math.floor(by);
  const x0 = Math.max(0, Math.min(sx, gx) - pad), y0 = Math.max(0, Math.min(sy, gy) - pad), x1 = Math.min(W - 1, Math.max(sx, gx) + pad), y1 = Math.min(H - 1, Math.max(sy, gy) + pad), w = x1 - x0 + 1, h = y1 - y0 + 1;
  if (w * h > 60000) return null;
  const G = new Float32Array(w * h).fill(Infinity), from = new Int32Array(w * h).fill(-1), hk = [], hv = [];
  const est = k => (see ? 0 : Math.hypot(k % w + x0 - gx, ((k / w) | 0) + y0 - gy));
  const push = (v, k) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hv[p] <= v) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const pop = () => { const top = hk[0], k = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hv[c + 1] < hv[c]) c++; if (hv[c] >= v) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return top; };
  const s = (sy - y0) * w + sx - x0, goal = (gy - y0) * w + gx - x0, shut = new Uint8Array(w * h);
  const line = k => { const out = []; for (let q = k; q !== -1; q = from[q]) out.push([q % w + x0 + 0.5, ((q / w) | 0) + y0 + 0.5]); return out.reverse(); };
  G[s] = 0; push(est(s), s);
  while (hk.length) {
    const k = pop();
    if (shut[k]) continue;
    shut[k] = 1;
    const x = k % w + x0, y = ((k / w) | 0) + y0;
    if (see) { if (see(idx(x, y), G[k], () => line(k)) === false) return null; } else if (k === goal) return line(k);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((!dx && !dy) || nx < x0 || ny < y0 || nx > x1 || ny > y1) continue;
      const i = idx(nx, ny), q = (ny - y0) * w + nx - x0;
      if (shut[q] || (!isLand(i) && !bridgeAt[i])) continue;
      if (dx && dy && !open && (WBLK[idx(x + dx, y)] || WBLK[idx(x, y + dy)]) && !WBLK[i]) continue;   // no slipping between two wall corners
      const g = G[k] + (dx && dy ? 1.414 : 1) / terrSpeed(i) + (!open && WBLK[i] ? RAID.wall : 0);
      if (g < G[q] && g <= max) { G[q] = g; from[q] = k; push(g + est(q), q); }
    }
  }
  return null;
}

// ---------- once a second: camps come, grow, ride out and go ----------
function raidStep(dt) {
  if (!game.raiders) game.raiders = [];
  const t = game.time, X = raidX();
  game.raiders.forEach(raidFix);
  // a duelist who bowed and got no answer rides away
  for (const c of game.raiders) if (c.bow && t > c.bow && !c.gone) { c.gone = true; notify(`🏕 ${c.lead.n} rides away`, 'The band has left your hills for good, as promised.'); }
  // a small camp reached by a border pulls back into the wilds (it used to vanish: no warlord lived long enough to
  // grow); a war camp or a stronghold holds its ground until it is stormed
  for (const c of game.raiders) {
    const i = idx(Math.floor(c.x), Math.floor(c.y));
    if (c.gone || c.rank >= (owner[i] ? 1 : 2) || (!owner[i] && !aiOf[i])) continue;
    if (c.war || raidOut(c).length || game.armies.some(a => a.raid === c.id && !a.done)) continue;   // not in the middle of something
    const to = raidSpot([20, RAID.dist[1]]), mine = owner[i];
    if (!to) { c.gone = true; if (mine) notify('🏕 Raiders driven off', `Your border reached ${c.lead.n}'s camp, and there was no wild land left to run to.`); continue; }
    c.x = to[0] + 0.5; c.y = to[1] + 0.5; c.next = Math.max(t + 45, Math.min(c.next, t + 100));   // pushed off their hill, they ride soon
    c.moved = (c.moved || 0) + 1;
    if (mine && c.moved < 2) notify(`🏕 ${c.lead.n} pulls back`, `Your border reached the camp, so the band has moved further out, and is angry about it. Expect a visit.`, null, null, () => raidLook(c), true);
  }
  // more camps than this age has (or Peaceful): the smallest breaks up, one at a time; a stronghold stays
  if (!raidOn()) X.foes = [];
  if (!LAB && game.raiders.length > (raidOn() ? raidAge(RAID.max) : 0)) {
    const c = game.raiders.filter(q => !q.gone && !q.war && (q.rank < 2 || !raidOn()) && t > (q.next || 0) && !raidOut(q).length).sort((p, q) => p.men - q.men)[0];
    if (c) { c.gone = true; notify('🏕 A band breaks up', `Raiding is harder work every year. ${c.lead.n}'s people have gone home.`); }
  }
  game.raiders = game.raiders.filter(c => !c.gone);
  if (LAB && !LAB.raid) return;                    // (the test lab: only from ⚡, v96)
  if (raidOn()) {
    if (!game.raidNext) game.raidNext = Math.max(t + 60, RAID.first);
    if (game.raidNext < t - 60) game.raidNext = t + raidWait() * Math.random();   // (a game from before 1.87.2)
    if (t >= game.raidNext) {
      // word gets round that you pay: they come sooner (it fades)
      game.raidNext = t + raidWait() / (1 + Math.min(0.6, X.paid * 0.12));
      X.paid = Math.max(0, X.paid - 0.25);
      if (game.raiders.length < raidAge(RAID.max)) raidSpawn();
    }
    const f = game.raiders.length < raidAge(RAID.max) && X.foes.find(q => t >= q.at);
    if (f) { X.foes = X.foes.filter(q => q !== f); if (!raidSpawn(f)) { f.at = t + 60; X.foes.push(f); } }
  }
  for (const c of game.raiders) if (raidOn() && t >= c.next && !raidOut(c).length) { c.next = t + (RAID.strike[0] + Math.random() * (RAID.strike[1] - RAID.strike[0])) * raidAge(RAID.lazy); raidMove(c); }
}
// a new camp: empty land (nobody's), RAID.dist tiles out from one of your border tiles. f: a warlord who is back
function raidSpot(dist = RAID.dist) {
  const edge = [...frontier];                      // (the land just outside your border)
  for (let k = 0; k < 60 && edge.length; k++) {
    const e = edge[(Math.random() * edge.length) | 0], a = Math.random() * Math.PI * 2, d = dist[0] + Math.random() * (dist[1] - dist[0]);
    const x = Math.floor(e % W + Math.cos(a) * d), y = Math.floor(((e / W) | 0) + Math.sin(a) * d);
    if (!inb(x, y)) continue;
    const i = idx(x, y);
    if (!isLand(i) || biome[i] === POLAR || owner[i] || aiOf[i] || building[i]) continue;
    if (game.raiders.some(c => Math.hypot(c.x - x, c.y - y) < 15)) continue;
    return [x, y];
  }
  return null;
}
function raidSpawn(f = null) {
  if (!game.raiders) game.raiders = [];
  const at = raidSpot();
  if (!at) return null;
  const [x, y] = at;
  const c = raidFix({ id: raidId(), x: x + 0.5, y: y + 0.5, men: raidMen(), next: game.time + RAID.strike[0] * 0.8 });
  if (f) { c.lead = f.lead; c.grudge = 1; c.men = Math.min(raidMax({ rank: 1 }), Math.round(Math.max(c.men, f.men) * 1.4)); c.rank = 1; c.wins = RAID.wins[0]; }
  game.raiders.push(c);
  if (f) notify(`🏴 ${c.lead.n} is back`, `You beat ${c.lead.f ? 'her' : 'him'} once. Now ${raidShe(c)} is camped near your border with ${c.men} raiders and a long memory.`, null, null, () => raidLook(c), true);
  else notify(`🏕 ${c.lead.n} makes camp`, `${raidT(c).name.replace('the ', 'A ')} warlord with about ${c.men} raiders has settled near your border. ${raidT(c).tale} Tap the camp to deal with ${c.lead.f ? 'her' : 'him'}.`, null, null, () => raidLook(c), true);
  chronAdd(f ? `${c.lead.n} came back, as the old women had said ${raidShe(c)} would, and brought friends.` : `The first raiders pitched their tents in the hills. Their leader was called ${c.lead.n}, and the goats were counted twice that night.`, { x, y, key: f ? 'rb' + c.lead.look : 'raid1' });
  return c;
}
function raidLook(c) { cam.anim = null; cam.x = c.x; cam.y = c.y; cam.zoom = Math.max(cam.zoom, 6); }

// ---------- what a warlord does next ----------
function raidMove(c) {
  const peace = c.truce > game.time, T = c.lead.t, r = Math.random();
  if (c.truce && !peace) { c.truce = 0; notify(`🏕 ${c.lead.n}'s promise has run out`, `${raidShe(c) === 'she' ? 'She' : 'He'} owes you nothing any more. Pay again, or be ready.`, null, null, () => raidLook(c), true); }
  if (peace && !(Math.random() > raidT(c).word && c.truce - game.time < raidT(c).truce * 0.6)) { raidOnNation(c); return; }
  if (peace) { c.truce = 0; notify(`🗡 ${c.lead.n} breaks ${c.lead.f ? 'her' : 'his'} word`, 'You were paid up. It did not matter.', null, null, () => raidLook(c), true, 'warn'); }
  // nothing of yours within reach: no empty threats. They raid a neighbour, or a small camp moves nearer
  if (!game.buildings.some(b => owner[b.i] && !b.site && raidGoal(b) && (raidGoal(b) !== 'settlement' || c.rank === 2) && tileDist(b.i, c.x, c.y) < RAID.reach)) {
    const to = !raidOnNation(c) && c.rank < 1 && raidSpot([RAID.dist[0], 20]);
    if (to) { c.x = to[0] + 0.5; c.y = to[1] + 0.5; }
    return;
  }
  // before riding, some of them talk
  if (!peace && raidOn() && !c.asked) {
    if (T === 'greedy' && r < 0.6) return raidDemand(c);
    if (T === 'proud' && r < 0.6 && raidForce(c, c.men)) return raidChallenge(c);
  }
  c.asked = 0;
  if (r > 0.72 && raidOnNation(c)) return;         // your neighbours have farms too
  raidStrike(c);
}
function raidDemand(c) {
  const g = raidBribe(c), id = c.id;
  c.asked = 1; c.next = game.time + 40;            // no answer: they ride
  notify(`💰 ${c.lead.n} wants ${g} gold`, `“${rpick(raidT(c).say)}” Pay, and the band leaves you alone for ${Math.round(raidT(c).truce / 60)} minutes.`,
    [{ label: `Pay ${g} gold`, act: () => bribeRaiders(id) }, { label: 'Never', cls: 'danger', act: () => {} }]);
}
function raidChallenge(c) {
  const id = c.id;
  c.asked = 1; c.next = game.time + 60;
  notify(`⚔ ${c.lead.n} challenges you`, `“${WARLORD.proud.say[0]}” An even fight: ${c.men} of yours against ${c.men} of theirs. Win, and they never trouble you again.`,
    [{ label: `Accept · ${c.men} troops`, cls: 'go', act: () => duelRaiders(id) }, { label: 'Decline', act: () => {} }]);
}

// ---------- riding out ----------
const raidGoal = b => b.type === 'settlement' ? b.type : HARVESTS[b.type] || CFG.buildings[b.type].farm ? 'yard' : '';
// a party sets out from the camp for tile `to`: k 'out' (a raid), 'join' or 'settle' (they come to live with you)
function raidParty(c, n, to, pts, extra = {}) {
  const p = { id: raidId(), c: c.id, who: c.lead.n, f: c.lead.f, look: c.lead.look, t: c.lead.t, rank: c.rank, n, start: n, k: 'out', to, pts, at: 0, x: pts[0][0], y: pts[0][1], hx: c.x, hy: c.y, wait: RAID.gather, loot: {}, foe: -1, ...extra };
  raidX().riders.push(p);
  return p;
}
function raidStrike(c) {
  const near = [];
  for (const b of game.buildings) {
    if (!owner[b.i] || b.site || b.raze) continue;
    const kind = raidGoal(b);
    if (!kind || (kind === 'settlement' && c.rank < 2)) continue;   // only a stronghold dares a town
    const d = Math.hypot(b.i % W + 0.5 - c.x, ((b.i / W) | 0) + 0.5 - c.y);
    if (d >= RAID.reach) continue;
    const g = garrisons().filter(q => (q.units || 0) >= 1 && tileDist(q.i, b.i % W, (b.i / W) | 0) <= RAID.guard).reduce((s, q) => s + q.units, 0);
    near.push([d + (g > c.men * 0.6 ? 22 : g > 0 ? 6 : 0) + Math.random() * 6 - (kind === 'settlement' ? 8 : 0), b]);   // they like an easy mark
  }
  near.sort((p, q) => p[0] - q[0]);
  for (const [, b] of near.slice(0, 4)) {
    const pts = raidWay(c.x, c.y, b.i % W, (b.i / W) | 0);
    if (!pts || pts.length < 2) continue;
    const n = Math.max(3, Math.round(c.men * RAID.send[c.rank]));
    c.men = Math.max(0, c.men - n);
    const p = raidParty(c, n, b.i, pts), C = countryAt(b.i), name = CFG.buildings[b.type].name.toLowerCase(), g = raidForce(p, 1), id = p.id;
    const by = garrisons().some(q => (q.units || 0) >= n * 0.8 && tileDist(q.i, b.i % W, (b.i / W) | 0) <= RAID.guard);
    notify(`🐎 ${c.lead.n} is riding out`, `${n} raiders are gathering to strike your ${name} in ${C ? C.short : 'your land'}.${by ? ' Troops stand near it and will ride out by themselves.' : g ? '' : ' You have no troops near enough to meet them.'}`,
      g && !by ? [{ label: `Meet them with ${g.n} troops`, cls: 'go', act: () => huntRiders(id) }, { label: 'Show me', act: () => raidLook(p) }] : null, null, () => raidLook(p), true, 'warn');
    return p;
  }
  return null;
}
// the nations a camp can reach by land: Map of nation id to { i (their nearest tile), d, pts }
function raidReach(c, max = 80) {
  const out = new Map();
  raidWay(c.x, c.y, 0, 0, { max, see: (i, d, line) => { const k = aiOf[i] - 1; if (k >= 0 && !out.has(k)) { const n = game.nations[k]; if (n && n.alive && !n.human) out.set(k, { i, d, pts: line() }); } } });
  return out;
}
// they raid a neighbour of yours instead
function raidOnNation(c, nid = null, hired = 0) {
  const R = raidReach(c, hired ? 80 : 45), k = nid != null ? nid : [...R.keys()].filter(q => !protOf(q)).sort((p, q) => R.get(p).d - R.get(q).d)[0], T = R.get(k);
  if (!T || T.pts.length < 2) return null;
  const n = Math.max(3, Math.round(c.men * RAID.send[c.rank]));
  c.men -= n;
  return raidParty(c, n, T.i, T.pts, { foe: k, hired, wait: hired ? 6 : RAID.gather });
}

// ---------- every tick: parties ride, loot, fight and carry it home ----------
function raidGlide(p, dt, v) {                     // along its way; true when it is there
  let left = dt * v;
  while (left > 0 && p.at < p.pts.length - 1) {
    const [x1, y1] = p.pts[p.at + 1], i = idx(Math.floor(x1), Math.floor(y1)), d = Math.hypot(x1 - p.x, y1 - p.y), k = terrSpeed(i);
    if (WBLK[i] && !p.calm && raidBatter(p, i, dt)) return false;   // a wall in the way
    if (d > 0.001) p.dir = x1 >= p.x ? 1 : -1;
    if (left * k < d) { p.x += (x1 - p.x) / d * left * k; p.y += (y1 - p.y) / d * left * k; return false; }
    left -= d / k; p.x = x1; p.y = y1; p.at++;
  }
  return p.at >= p.pts.length - 1;
}
// they break the wall on tile i down; false once it no longer stands in the way
function raidBatter(p, i, dt) {
  if (mpGuest() && !mpRival()) return true;
  let w = null;
  for (const q of game.walls) if (wallState(q) !== 'breached' && (q.tiles.includes(i) || wallSolid(q).includes(i))) { w = q; break; }
  if (!w) return false;
  if (!p.wall) { p.wall = 1; if (p.foe < 0) notify('🧱 Raiders at your wall', `${p.who}'s riders found no gap worth the detour. They are breaking through.`, null, null, () => raidLook(p), true, 'warn'); }
  damageWall(w, dt * (0.06 + 0.012 * p.n));
  return wallState(w) !== 'breached';
}
function ridersTick(dt) {
  const X = game.raidX;
  if (!X || !X.riders || !X.riders.length || CUT.on) { if (game.raiders && game.raiders.length) raidFights(dt); return; }
  if (mpGuest() && !mpRival()) { for (const p of X.riders) if (!p.held && !(p.wait > 0) && p.k !== 'work') raidGlide(p, dt, raidPace(p)); return; }   // the friend in co-op only sees them move
  for (const p of X.riders) {
    if (p.done) continue;
    const c = raidOf(p.c);
    if (!c && !p.calm && p.k !== 'home') { p.done = true; raidDrop(p, `${p.who}'s riders found no camp to go back to and scattered`); continue; }
    if (p.wait > 0) { p.wait -= dt; continue; }
    if (p.held) continue;                          // in a fight
    if (p.k === 'work') { p.job -= dt; if (p.job <= 0) raidLoot(p); continue; }
    if (p.foe < 0 && !p.calm && !p.fled) raidSally(p, dt);
    if (raidGlide(p, dt, raidPace(p))) raidThere(p, c);
  }
  raidFights(dt);
  X.riders = X.riders.filter(p => !p.done);
}
const raidPace = p => (p.fled ? RAID.speed.flee : p.calm ? RAID.speed.walk : p.k === 'home' ? RAID.speed.home : RAID.speed.out);
// a garrison near the riders and strong enough goes after them by itself
function raidSally(p, dt) {
  p.look2 = (p.look2 || 0) - dt;
  if (p.look2 > 0 || p.hunted) return;
  p.look2 = 0.7;
  const g = garrisons().filter(q => (q.units || 0) >= Math.max(1, p.n * 0.8) && tileDist(q.i, p.x, p.y) <= RAID.guard).sort((a, b) => tileDist(a.i, p.x, p.y) - tileDist(b.i, p.x, p.y))[0];
  if (g) raidSend([[g, Math.min(Math.floor(g.units), Math.ceil(p.n * 1.6))]], 'hunt', p);
}
function raidThere(p, c) {
  if (p.k === 'home') {
    p.done = true;
    if (!c) return raidDrop(p, `${p.who}'s riders found no camp to go back to and scattered`);
    c.men += p.n;
    if (p.hired && p.won) return raidShare(p, c);
    let any = 0; for (const r in p.loot) { c.hoard[r] = (c.hoard[r] || 0) + p.loot[r]; any += p.loot[r]; }
    if (any > 0 || p.won) raidGrow(c);
    return;
  }
  if (p.k === 'join' || p.k === 'settle') return raidWelcome(p);
  if (p.foe >= 0) return raidNationHit(p);
  p.k = 'work'; p.job = RAID.work;
}
// success draws more riders to the banner: a camp becomes a war camp, then a stronghold
function raidGrow(c) {
  c.wins++; c.lead.fame = (c.lead.fame || 0) + 1;
  c.men = Math.min(Math.max(c.men, raidMax(c)), Math.round(c.men * 1.18) + 2);
  const rank = c.wins >= RAID.wins[1] ? 2 : c.wins >= RAID.wins[0] ? 1 : 0;
  if (rank <= c.rank) return;
  c.rank = rank;
  notify(rank === 2 ? `🏰 ${c.lead.n} has built a stronghold` : `⛺ ${c.lead.n}'s band is growing`, rank === 2 ? `Walls, towers and ${c.men} raiders. They can strike your towns now, and your border will not drive them away: it must be stormed.` : `Every raid that works brings new riders: ${c.men} now, behind a fence of stakes. Your border no longer frightens them. Stop them before they build walls.`, null, null, () => raidLook(c), true, 'warn');
  if (rank === 2) chronAdd(`${c.lead.n} stopped living in a tent. The stronghold in the hills had walls, and at night we could see its fires.`, { x: c.x, y: c.y, key: 'rs' + c.lead.look });
}
// they turn for home with what they have
function raidTurn(p, fled = false) {
  p.k = 'home'; p.held = false; p.fled = fled;
  const way = raidWay(p.x, p.y, p.hx, p.hy, { open: fled }) || p.pts.slice(0, p.at + 1).reverse();
  p.pts = way.length > 1 ? way : [[p.x, p.y], [p.hx, p.hy]]; p.at = 0;
}
// the looting is done: the goods leave your stores with them
function raidLoot(p) {
  const b = buildingAt(p.to), C = countryAt(p.to), c = raidOf(p.c), T = p.t, k = RAID.loot[p.rank] || 1;
  if (!b || !owner[p.to] || !C) { raidTurn(p); return; }
  const town = b.type === 'settlement', name = CFG.buildings[b.type].name.toLowerCase();
  for (const r of ['wood', 'stone', 'wheat', ...(town ? ['iron', 'gold'] : [])]) { const n = Math.floor(Math.min(RAID.stealMax * k, Math.max(0, C.res[r] || 0) * RAID.steal * k)); if (n >= 1) { C.res[r] -= n; p.loot[r] = n; } }
  const hit = T === 'honor' || (T !== 'cruel' && Math.random() < 0.25) ? null : climHit(b, town ? 0.15 : 0.4);
  let more = null;
  if (T === 'cruel') { more = game.buildings.find(q => q !== b && owner[q.i] && !q.site && raidGoal(q) === 'yard' && tileDist(q.i, b.i % W, (b.i / W) | 0) < 8); if (more) more = climHit(more, 0.4); }
  if (c) c.hit = (c.hit || 0) + 1;
  p.won = 1; raidTurn(p);
  const what = raidGoods(p.loot), g = raidForce(p, 1), id = p.id;
  notify(`🔥 ${p.who} struck your ${name}`, `${Math.round(p.n)} raiders in ${C.short}${what ? ` took ${what}` : ' found nothing worth taking'}${hit ? (town ? ', and hurt the town' : ', and wrecked it') : ''}${more ? ', and burned a second place for fun' : ''}.${what ? ' They ride home slowly with it: catch them and it is yours again.' : ''}`,
    g && what && !p.hunted ? [{ label: `After them · ${g.n} troops`, cls: 'go', act: () => huntRiders(id) }, { label: 'Let them go', act: () => {} }] : null, null, () => raidLook(p), true, 'warn');
  floatText(p.x, p.y - 1, '🔥 Raided', '#ff7a6b');
}
// what they carried falls into your hands
function raidDrop(p, title = null) {
  const what = raidGoods(p.loot), C = nearestDomain(p.x, p.y);
  if (what && C) storeIn(C, p.loot);
  p.loot = {};
  if (title && what) notify('🐎 ' + title, `Your people brought back ${what}.`);
  return what;
}
// at a nation's border: their soldiers near it against the riders
function raidNationHit(p) {
  const n = game.nations[p.foe], c = raidOf(p.c), T = WARLORD[p.t] || WARLORD.greedy;
  if (!n || !n.alive) { raidTurn(p); return; }
  const guard = Math.min(n.units * 0.22, p.n * 2), win = p.n * (0.7 + Math.random() * 0.7) > guard;
  if (win) {
    for (const r of ['wood', 'stone', 'wheat', 'gold']) { const k = Math.floor(Math.min(150, natHave(n, r) * 0.15)); if (k >= 1 && n.stock) { n.stock[r] -= k; p.loot[r] = k; } }
    n.units = Math.max(0, n.units - guard * 0.3); n.people = Math.max(1, n.people - p.n * 0.5); p.n = Math.max(1, p.n - guard * 0.25); p.won = 1;
  } else { n.units = Math.max(0, n.units - p.n * 0.25); p.n = Math.max(1, p.n * 0.5); }
  if (p.hired) {
    const caught = Math.random() < T.caught + (win ? 0 : 0.2);
    if (caught) { addOp('P', n.id, -28); kingMem(n.id, 'P', 'raiders'); }
    notify(win ? `🐎 The raid on ${n.short} worked` : `🐎 The raid on ${n.short} failed`, `${win ? `${p.who} took ${raidGoods(p.loot) || 'little'}. Your share, over half, is on its way.` : `Their soldiers were ready, and half of ${p.who}'s riders fell.`}${caught ? ` <span class="r">But one of them talked: ${n.short} knows who paid.</span>` : ' Nobody knows who paid.'}`, null, null, () => raidLook(p), true);
  }
  raidTurn(p);
  // a strong nation that has had enough burns the camp out
  if (c && !p.hired && c.rank < 2) { n.raided = (n.raided || 0) + 1; if (n.raided >= 2 && n.units > (c.men + p.n) * 3 && Math.random() < 0.3) { n.raided = 0; c.gone = true; notify(`🏕 ${n.short} burned out ${c.lead.n}`, 'The band raided the wrong neighbour once too often.'); } }
}
// a hired raid is home: you get 60% of it
function raidShare(p, c) {
  const C = nearestDomain(c.x, c.y), mine = {};
  for (const r in p.loot) { mine[r] = Math.floor(p.loot[r] * 0.6); c.hoard[r] = (c.hoard[r] || 0) + p.loot[r] - mine[r]; }
  const what = raidGoods(mine);
  if (C && what) { storeIn(C, mine); notify(`🐎 Your share from ${c.lead.n}`, `${what}, brought to ${C.short}.`); }
}

// ---------- your soldiers against them ----------
// garrisons near a place (RAID.march tiles), nearest first, giving up to `want` troops: { n, from: [[garrison, troops]] } or null
function raidForce(at, want) {
  const from = []; let n = 0;
  const need = want === 1 ? Math.ceil((at.n || at.men || 1) * 1.6) : want;
  for (const q of garrisons().filter(q => (q.units || 0) >= 1 && tileDist(q.i, at.x, at.y) <= RAID.march).sort((a, b) => tileDist(a.i, at.x, at.y) - tileDist(b.i, at.x, at.y))) {
    const k = Math.min(Math.floor(q.units), need - n);
    if (k < 1 || from.length >= 5) break;
    from.push([q, k]); n += k;
  }
  return n >= 1 && (want === 1 || n >= want) ? { n, from } : null;
}
// they march by land: purpose 'hunt' (after a party) or 'camp' (against a camp). false when no way leads there
function raidSend(from, purpose, at, extra = {}) {
  const v = troopProf().off; let sent = 0;
  for (const [g, n] of from) {
    const pts = raidWay(g.i % W, (g.i / W) | 0, at.x, at.y, { open: true });
    if (!pts || n < 1) continue;
    if (pts.length < 2) pts.push([at.x, at.y]);
    sendArmy(g, n, { pts, spd: pts.map(() => v), ride: pts.map(() => false) }, purpose, { raid: at.id, dest: g.i, ...extra });
    sent += n;
  }
  if (sent && purpose === 'hunt') at.hunted = 1;
  return sent;
}
// (from stepArmy) a march against raiders: it ends in a fight, not at a garrison
function raidMarch(a, dt) {
  if (mpGuest() && !mpRival()) { if (!a.on) { moveAlong(a, dt, 'troops'); a.done = false; } return; }
  if (a.on) return;
  const T = a.purpose === 'hunt' ? raidX().riders.find(p => p.id === a.raid && !p.done && !p.fled) : raidOf(a.raid);
  if (!T) return raidHomeward(a);
  if (Math.hypot(T.x - a.x, T.y - a.y) < 1.3) { a.on = true; if (a.purpose === 'hunt') T.held = true; return; }
  if (a.purpose === 'hunt') {
    a.re = (a.re || 0) - dt;
    if (a.re <= 0 || a.k >= a.pts.length - 1) {     // the riders move: a new way every second or so
      a.re = 1.2;
      const pts = raidWay(a.x, a.y, T.x, T.y, { open: true });
      if (!pts) return raidHomeward(a);
      const v = troopProf().off;
      a.pts = [[a.x, a.y], ...pts.slice(1), [T.x, T.y]]; a.spd = a.pts.map(() => v); a.ride = a.pts.map(() => false); a.k = 0; a.f = 0;
    }
  }
  moveAlong(a, dt, 'troops');
  if (a.done) { a.done = false; if (a.purpose === 'camp') a.on = true; }
}
function raidHomeward(a) {
  a.on = false; a.purpose = 'garrison'; a.raid = null;
  const g = buildingAt(a.home), pts = g && owner[a.home] ? raidWay(a.x, a.y, a.home % W, (a.home / W) | 0, { open: true }) : null;
  a.dest = a.home;
  if (!pts) { a.done = true; armyArrives(a); return; }
  if (g) g.incoming = (g.incoming || 0) + a.n;
  const v = troopProf().off;
  a.pts = pts.length > 1 ? pts : [[a.x, a.y], pts[0]]; a.spd = a.pts.map(() => v); a.ride = a.pts.map(() => false); a.k = 0; a.f = 0;
}
// the fights going on: troops wear raiders down and the other way round, a little every moment
function raidFights(dt) {
  const A = game.armies.filter(a => (a.purpose === 'hunt' || a.purpose === 'camp') && !a.done);
  if (!A.length) { for (const p of raidX().riders) { p.held = false; p.hunted = 0; } for (const c of game.raiders || []) c.war = null; return; }   // (also after a reload: the soldiers are home again)
  const sum = L => L.reduce((s, a) => s + a.n, 0);
  const round = (L, foe, key, hard, luck) => {
    const u = sum(L), f = foe[key];
    foe[key] = Math.max(0, f - RAID.fight * u * dt / hard * luck);
    const loss = RAID.fight * 0.85 * f * dt / luck;
    for (const a of L) { const k = loss * a.n / Math.max(0.01, u); a.lost = (a.lost || 0) + Math.min(a.n, k); a.n = Math.max(0, a.n - k); }
    for (const a of L) if (a.n < 0.5) { a.n = 0; a.done = true; }
  };
  for (const p of raidX().riders) {
    const L = A.filter(a => a.purpose === 'hunt' && a.raid === p.id && a.on && !a.done);
    if (!L.length) { if (p.held) { p.held = false; if (!A.some(a => a.purpose === 'hunt' && a.raid === p.id && !a.done)) p.hunted = 0; } continue; }
    if (p.done) { L.forEach(raidHomeward); continue; }
    round(L, p, 'n', 1, 1);
    const lost = Math.round(sum(L.map(a => ({ n: a.lost || 0 }))));
    if (p.n < p.start * RAID.flee || p.n < 1) {
      const c = raidOf(p.c), what = raidDrop(p);
      if (c) { c.grudge = Math.min(3, c.grudge + 0.3); c.hit = 0; }
      if (p.n < 1.5) p.done = true; else raidTurn(p, true);
      notify('🛡 Raiders beaten', `Your troops caught ${p.who}'s riders${lost ? ` (${lost} of yours fell)` : ''}.${what ? ` You have your goods back: ${what}.` : ''}${p.done ? ' None of them got away.' : ' The rest fled.'}`, null, null, () => raidLook(p));
      L.filter(a => !a.done).forEach(raidHomeward);
    } else if (L.every(a => a.done)) { p.held = false; p.hunted = 0; notify('⚔ The riders fought through', `${lost} of your troops fell, and ${Math.round(p.n)} of ${p.who}'s raiders ride on.`, null, null, () => raidLook(p), true, 'warn'); }
  }
  for (const c of game.raiders || []) {
    const all = A.filter(a => a.purpose === 'camp' && a.raid === c.id && !a.done), L = all.filter(a => a.on);
    if (!L.length) { c.war = null; continue; }
    if (L.length < all.length && !c.war && (c.wait = (c.wait || 0) + dt) < 15) continue;   // they wait for each other before the assault
    c.wait = 0;
    const duel = L.some(a => a.duel);
    if (!c.war) c.war = { u: sum(L), men: c.men, luck: duel ? 0.92 + Math.random() * 0.26 : 1 };
    round(L, c, 'men', duel ? 0.85 : RAID.hold[c.rank], c.war.luck);
    const lost = Math.round(sum(L.map(a => ({ n: a.lost || 0 }))));
    if (duel && c.men < c.war.men * 0.35) { c.men = Math.round(c.war.men * 0.6); c.war = null; L.filter(a => !a.done).forEach(raidHomeward); raidBow(c, lost); }
    else if (duel && sum(L) < c.war.u * 0.35) { c.men = Math.round(Math.max(c.men, c.war.men * 0.6)); c.war = null; c.truce = game.time + 300; L.filter(a => !a.done).forEach(raidHomeward); notify(`⚔ ${c.lead.n} won the duel`, `${lost} of your troops fell. “A good fight. You have five minutes of peace for it.”`, null, null, () => raidLook(c), true); }
    else if (c.men < 1) { c.war = null; const C = countryAt(L[0].home); L.filter(a => !a.done).forEach(raidHomeward); raidFall(c, C, lost); }
    else if (L.every(a => a.done)) { const men = Math.round(c.men = Math.max(1, c.men)); c.war = null; c.grudge = Math.min(3, c.grudge + 0.5); notify('⚔ The attack failed', `${c.lead.n} held the camp: ${lost} of your troops fell. About ${men} raiders are left.`, null, null, () => raidLook(c), true, 'warn'); }
  }
  game.raiders = (game.raiders || []).filter(c => !c.gone);
}
// a camp is taken: everything in it is yours. Its warlord may get away and be back
function raidFall(c, C, lost) {
  c.gone = true;
  const L = c.lead, men = c.war0 || raidMen(), loot = { ...c.hoard };
  loot.gold = (loot.gold || 0) + 40 + c.rank * 60 + realmEra() * 10; for (const r of ['wood', 'stone']) loot[r] = (loot[r] || 0) + 20 + Math.floor(Math.random() * 40);
  for (const r in loot) loot[r] = Math.round(loot[r]);
  const away = raidOn() && Math.random() < [0.7, 0.45, 0.2, 0][Math.min(3, L.beat || 0)] - (c.rank === 2 ? 0.15 : 0);
  if (!away) { const G = 40 * (L.beat || 0) + 25 * Math.min(6, L.fame || 0) + (c.rank === 2 ? 100 : 0); loot.gold += G; }
  if (C) storeIn(C, loot);
  L.beat = (L.beat || 0) + 1;
  const boss = !away && (L.beat > 1 || c.rank === 2);
  if (away) raidX().foes.push({ lead: L, men, at: game.time + (RAID.back[0] + Math.random() * (RAID.back[1] - RAID.back[0])) * raidAge(RAID.rare) });
  notify(`⚔ ${RANKS[c.rank]} destroyed`, `Your troops overran ${L.n}'s ${c.rank === 2 ? 'stronghold' : 'camp'}${lost ? ` (${lost} fell)` : ''} and brought back ${raidGoods(loot)}. ${away ? `${L.n} got away on a fast horse, swearing you will meet again.` : `${L.n} will not raid again.`}`, null, null, null, true);
  if (boss) { cheer({ icon: '🏴', title: `${L.n} is beaten for good`, text: `The roads are safe again, and ${raidGoods({ gold: loot.gold })} came home.` }); }
  chronAdd(boss ? `They brought back ${L.n}'s banner and hung it over the gate, upside down. Children who had been sent to bed with that name slept badly for one more night, and then very well.` : `The camp of ${L.n} burned, and what had been stolen came home on our own carts.${away ? ` But ${L.n} was not among the dead.` : ''}`, { x: c.x, y: c.y });
}

// ---------- talking to them ----------
const raidBribe = c => Math.max(10, Math.round((c.men + raidOut(c).reduce((s, p) => s + p.n, 0)) * raidT(c).pay * (1 + 0.15 * raidX().paid) * (1 + c.rank * 0.4)));
const raidHire = c => Math.round(c.men * 9 * (1 + c.rank * 0.3));
const raidStr = c => garrisons().filter(q => tileDist(q.i, c.x, c.y) <= RAID.march).reduce((s, q) => s + (q.units || 0), 0);
// would they serve you? how many troops you need near them; fewer when you have beaten or dealt fairly with them
const raidNeed = c => c.bow ? 0 : Math.ceil(c.men * RAID.hold[c.rank] * Math.max(0.3, raidT(c).join - 0.3 * (c.lead.beat || 0) - 0.15 * Math.min(3, c.lead.paid || 0) + 0.2 * c.grudge));
const raidBusy = c => raidOut(c).length > 0 || !!c.war;
// the camp's card: who leads it, what they have, and the big choices
function raidCard(c) {
  raidFix(c);
  const T = raidT(c), id = c.id, need = Math.ceil(c.men * RAID.hold[c.rank] * 1.5), F = raidForce(c, 1), n = F ? Math.min(raidStrMax(c), need) : 0, out = raidOut(c), what = raidGoods(roundRes(c.hoard));
  const odds = n >= c.men * RAID.hold[c.rank] * 1.25 ? '<span class="g">You should win.</span>' : n >= c.men * RAID.hold[c.rank] * 0.95 ? 'It would be close.' : '<span class="r">You would probably lose.</span>';
  const mem = [c.lead.beat ? `beaten ${c.lead.beat === 1 ? 'once' : c.lead.beat + ' times'} by you` : '', c.lead.fame ? `${c.lead.fame} successful raid${c.lead.fame > 1 ? 's' : ''}` : '', c.lead.paid ? 'has taken your gold' : '', c.grudge >= 1 ? 'holds a grudge' : ''].filter(Boolean).join(', ');
  showModal(`<div class="md-title">${['🏕', '⛺', '🏰'][c.rank]} ${RANKS[c.rank]}</div><div class="md-body"><div class="king raider"><img src="${raiderPic(c.lead)}" alt="${c.lead.n}" width="84" height="84"><div class="kg-t"><b>${c.lead.n}</b> <span class="kg-w d">${T.name}</span><div class="kg-q">“${T.say[c.lead.look % T.say.length]}”</div><div class="kg-m">${T.tale}${mem ? ` (${mem})` : ''}</div></div></div>
    About <b>${Math.round(c.men)} raiders</b> in the camp${out.length ? `, ${Math.round(out.reduce((s, p) => s + p.n, 0))} out riding` : ''}.${what ? ` In their stores: <b>${what}</b>.` : ''}${c.truce > game.time ? ` <span class="g">They leave you alone for ${Math.ceil((c.truce - game.time) / 60)} more min.</span>` : ''}
    <br><br>${F ? `You can send <b>${n} troops</b>. ${odds}` : '<span class="r">You have no troops near enough.</span>'}</div>`,
    [{ label: F ? `Attack with ${n} troops` : 'Attack (no troops)', cls: 'danger', off: !F || !!c.war, act: () => attackRaiders(id) },
      { label: 'Talk to them', cls: 'go', act: () => setTimeout(() => { const q = raidOf(id); if (q) raidTalk(q); }, 0) }, { label: 'Leave them', act: () => {} }]);
}
const raidStrMax = c => { let n = 0, k = 0; for (const q of garrisons().filter(q => (q.units || 0) >= 1 && tileDist(q.i, c.x, c.y) <= RAID.march).sort((a, b) => tileDist(a.i, c.x, c.y) - tileDist(b.i, c.x, c.y))) { if (k++ >= 5) break; n += Math.floor(q.units); } return n; };
const roundRes = o => Object.fromEntries(Object.entries(o || {}).map(([r, n]) => [r, Math.round(n)]).filter(([, n]) => n > 0));
function raidTalk(c) {
  const C = nearestDomain(c.x, c.y), id = c.id, T = raidT(c), g = raidBribe(c), h = raidHire(c), need = raidNeed(c), have = Math.floor(raidStr(c)), will = have >= need, busy = raidBusy(c), gold = goldOf(C), men = Math.round(c.men);
  const j = raidJoinCost(c), s = raidSettleCost(c);
  showModal(`<div class="md-title">Talking to ${c.lead.n}</div><div class="md-body"><div class="king raider"><img src="${raiderPic(c.lead)}" alt="${c.lead.n}" width="84" height="84"><div class="kg-t"><div class="kg-q">“${T.say[(c.lead.look + 1) % T.say.length]}”</div></div></div>
    <b>Pay them:</b> they leave you alone for ${Math.round(T.truce / 60)} minutes${T.word < 1 ? ', if they keep their word' : ''}. Word gets round that you pay.<br>
    <b>Hire them:</b> they raid a nation you choose. You get 60% of the loot; they may be caught, and talk.<br>
    <b>Take them in:</b> ${will ? `<span class="g">they would.</span> As soldiers they march to your garrisons. As settlers they become your people, families and all.` : `<span class="r">they won't yet.</span> They respect strength: about ${need} troops of yours near them (you have ${have}), or beat them first.`}${busy ? '<br><span class="a">Some of them are out: wait until they are back.</span>' : ''}</div>`,
    [{ label: `Pay ${g} gold`, off: gold < g || c.truce > game.time, act: () => bribeRaiders(id) },
      { label: `Hire · ${h} gold`, off: gold < h || busy, act: () => setTimeout(() => { const q = raidOf(id); if (q) raidHireList(q); }, 0) },
      { label: `Soldiers · ${j} gold`, off: !will || busy || gold < j || !raidRoom(c), act: () => recruitRaiders(id) },
      { label: `Settlers · ${s} food`, off: !will || busy || !C || C.res.wheat < s, act: () => settleRaiders(id) },
      ...(c.lead.t === 'proud' && !c.bow ? [{ label: `Fair fight · ${men} troops`, off: busy || !raidForce(c, men), act: () => duelRaiders(id) }] : []),
      { label: 'Back', act: () => setTimeout(() => { const q = raidOf(id); if (q) raidCard(q); }, 0) }]);
}
function raidHireList(c) {
  const id = c.id, L = [...raidReach(c)].map(([k, T]) => [game.nations[k], T]).filter(([n]) => !protOf(n.id)).sort((a, b) => a[1].d - b[1].d).slice(0, 5);
  showModal(`<div class="md-title">Whom should they raid?</div><div class="md-body">${L.length ? `${c.lead.n} takes ${raidHire(c)} gold and rides at once. If one of them talks, that nation will hold it against you.` : 'No nation lies within their reach by land.'}</div>`,
    [...L.map(([n]) => ({ label: `${n.short}${allied('P', n.id) ? ' (your ally!)' : ''}`, act: () => hireRaiders(id, n.id) })), { label: 'Back', act: () => setTimeout(() => { const q = raidOf(id); if (q) raidTalk(q); }, 0) }]);
}
const raidJoinCost = c => (c.bow ? 0 : Math.round(c.men * 8)), raidSettleCost = c => (c.bow ? 0 : Math.round(c.men * 6));
const raidRoom = c => garrisons().filter(q => q.type !== 'settlement' && tileDist(q.i, c.x, c.y) <= RAID.march && garrisonCap(q) - (q.units || 0) - (q.incoming || 0) >= 1).sort((a, b) => tileDist(a.i, c.x, c.y) - tileDist(b.i, c.x, c.y))[0] || null;
// a proud warlord beaten in a fair fight bows, and leaves the choice to you
function raidBow(c, lost) {
  c.bow = game.time + 150; c.truce = game.time + 1e6; c.grudge = 0; c.lead.beat = (c.lead.beat || 0) + 1;
  const id = c.id;
  chronAdd(`${c.lead.n} lost a fair fight, laughed, and knelt. Nobody at court knew what to do with ${c.lead.f ? 'her' : 'him'}, so they gave ${c.lead.f ? 'her' : 'him'} soup.`, { x: c.x, y: c.y });
  notify(`⚔ You won the duel with ${c.lead.n}`, `${lost ? `${lost} of yours fell. ` : ''}“Well fought. We will never raid you again.” They would even serve you, for nothing.`,
    [{ label: 'As soldiers', cls: 'go', act: () => recruitRaiders(id) }, { label: 'As settlers', act: () => settleRaiders(id) }, { label: 'Just go in peace', act: () => {} }]);
}

// ---------- the orders (multiplayer orders too) ----------
function attackRaiders(id) {
  const c = raidOf(id), F = c && raidForce(c, Math.min(raidStrMax(c), Math.ceil(c.men * RAID.hold[c.rank] * 1.5)));
  if (!c || !F || c.war) return;
  if (!raidSend(F.from, 'camp', c)) return toast('Your troops find no way there over land.');
  c.war0 = Math.round(c.men);
  if (c.truce > game.time && !c.bow) { c.truce = 0; c.grudge = Math.min(3, c.grudge + 1); }   // you broke the peace you bought
  toast(`${F.n} troops march on ${c.lead.n}'s camp`);
}
function huntRiders(id) {
  const p = raidX().riders.find(q => q.id === id && !q.done && !q.fled), F = p && raidForce(p, 1);
  if (!p) return toast('They are gone.');
  if (!F) return toast('No troops near enough.');
  if (!raidSend(F.from, 'hunt', p)) return toast('Your troops find no way there over land.');
  toast(`${F.n} troops ride after them`);
}
function duelRaiders(id) {
  const c = raidOf(id), F = c && !raidBusy(c) && raidForce(c, Math.round(c.men));
  if (!F) return toast('You need as many troops near them as they have.');
  if (!raidSend(F.from, 'camp', c, { duel: 1 })) return toast('Your troops find no way there over land.');
  c.asked = 0; c.next = Math.max(c.next, game.time + 120); toast(`${F.n} troops march to meet ${c.lead.n}`);
}
function bribeRaiders(id) {
  const c = raidOf(id), C = c && nearestDomain(c.x, c.y), g = c && raidBribe(c);
  if (!c || !C || c.truce > game.time) return;
  if (goldOf(C) < g) return toast(`${C.short} hasn't ${g} gold.`);
  C.res.gold -= g; c.truce = game.time + raidT(c).truce; c.lead.paid = (c.lead.paid || 0) + 1; c.asked = 0; c.grudge = Math.max(0, c.grudge - 0.5); raidX().paid++;
  for (const p of raidOut(c)) if (p.foe < 0 && p.k === 'out' && !p.held) raidTurn(p);   // those on their way turn back
  notify(`🏕 ${c.lead.n} takes the gold`, `The band leaves you alone for ${Math.round(raidT(c).truce / 60)} minutes.${c.lead.t === 'cruel' ? ' Probably.' : ''}`);
}
function hireRaiders(id, nid) {
  const c = raidOf(id), C = c && nearestDomain(c.x, c.y), g = c && raidHire(c), n = game.nations[nid];
  if (!c || !C || !n || !n.alive || n.human || goldOf(C) < g || raidBusy(c)) return;
  if (!raidOnNation(c, nid, 1)) return toast(`They can't reach ${n.short} by land.`);
  C.res.gold -= g; c.lead.paid = (c.lead.paid || 0) + 1;
  if (!(c.truce > game.time)) c.truce = game.time + 180;   // they don't raid the hand that feeds them, for a while
  toast(`${c.lead.n} rides for ${n.short}`);
}
function recruitRaiders(id) { raidTakeIn(id, 'join'); }
function settleRaiders(id) { raidTakeIn(id, 'settle'); }
function raidTakeIn(id, k) {
  const c = raidOf(id), C = c && nearestDomain(c.x, c.y);
  if (!c || !C || raidBusy(c) || raidStr(c) < raidNeed(c)) return;
  const join = k === 'join', cost = join ? raidJoinCost(c) : raidSettleCost(c), r = join ? 'gold' : 'wheat';
  const S = settlementsOf(C).sort((a, b) => tileDist(a.i, c.x, c.y) - tileDist(b.i, c.x, c.y))[0], g = join ? raidRoom(c) : S;
  if (!g) return toast(join ? 'No fortress or base near has room for them.' : 'No settlement near can take them.');
  if ((C.res[r] || 0) < cost) return toast(`${C.short} hasn't ${cost} ${r === 'wheat' ? 'food' : r}.`);
  const pts = raidWay(c.x, c.y, g.i % W, (g.i / W) | 0, { open: true });
  if (!pts) return toast('They find no way to you over land.');
  C.res[r] -= cost; c.gone = true;
  const loot = roundRes(c.hoard); if (raidGoods(loot)) storeIn(C, loot);   // they bring what they have
  raidParty(c, Math.max(1, Math.round(c.men)), g.i, pts.length > 1 ? pts : [...pts, pts[0]], { k, calm: 1, wait: 2 });
  game.raiders = game.raiders.filter(q => !q.gone);
  notify(`🤝 ${c.lead.n} joins you`, `${Math.round(c.men)} raiders strike their tents and come to ${C.short} ${join ? 'to serve as soldiers' : 'to live there with their families'}.${raidGoods(loot) ? ` They bring ${raidGoods(loot)}.` : ''}`, null, null, null, true);
  chronAdd(join ? `${c.lead.n} and the band took our coin and our colours. The sergeants say they are the best riders we have, and the worst at queuing.` : `${c.lead.n}'s people put down their spears and picked up our hoes. By the second harvest nobody could say who had been a raider.`, { x: c.x, y: c.y });
}
function raidWelcome(p) {
  p.done = true;
  const C = countryAt(p.to) || nearestDomain(p.x, p.y);
  if (p.k === 'settle') { if (C) { const n = Math.round(p.n * 3); C.people += n; notify('🏡 New neighbours', `${p.who}'s people have settled in ${C.short}: ${n} more of you now.`); } return; }
  let left = Math.round(p.n);                      // the nearest garrison first, then others with room; anyone over goes home to a town
  for (const q of garrisons().filter(q => q.type !== 'settlement').sort((a, b) => tileDist(a.i, p.x, p.y) - tileDist(b.i, p.x, p.y))) { const k = Math.min(left, Math.floor(garrisonCap(q) - (q.units || 0))); if (k >= 1) { q.units = (q.units || 0) + k; left -= k; } if (left < 1) break; }
  if (left >= 1 && C) C.people += left;
  notify('🛡 New soldiers', `${p.who}'s riders have joined your garrison: ${Math.round(p.n) - Math.max(0, left)} more troops.`);
}
// a tap on riders or a camp opens its card (from clickAt)
function raidTap(x, y) {
  if (WORLD || cam.zoom < 0.8) return false;
  for (const p of (game.raidX && game.raidX.riders) || []) { const [sx, sy] = toScreen(p.x, p.y); if (!p.done && Math.hypot(sx - x, sy - y) < Math.max(22, cam.zoom)) { raidRiderCard(p); return true; } }
  for (const c of game.raiders || []) { const [sx, sy] = toScreen(c.x, c.y); if (Math.hypot(sx - x, sy - y) < Math.max(22, cam.zoom * 1.6)) { raidCard(c); return true; } }
  return false;
}
function raidRiderCard(p) {
  const F = raidForce(p, 1), id = p.id, what = raidGoods(roundRes(p.loot)), n = p.foe >= 0 ? game.nations[p.foe] : null, free = p.calm || p.fled || (n && p.hired);
  const doing = p.calm ? 'They are coming to live with you.' : p.fled ? 'They are running for their camp.' : p.wait > 0 ? 'They are gathering to ride out.' : p.k === 'work' ? 'They are looting.' : p.k === 'home' ? 'They are riding home.' : n ? `They are riding against ${n.short}${p.hired ? ', on your gold' : ''}.` : `They are coming for your ${buildingAt(p.to) ? CFG.buildings[buildingAt(p.to).type].name.toLowerCase() : 'land'}.`;
  showModal(`<div class="md-title">🐎 ${p.who}'s riders</div><div class="md-body"><div class="king raider"><img src="${raiderPic(p)}" alt="${p.who}" width="84" height="84"><div class="kg-t"><b>${Math.round(p.n)} raiders</b><div>${doing}</div>${what ? `<div class="kg-m">Carrying ${what}. Beat them and it is yours.</div>` : ''}</div></div></div>`,
    [...(free ? [] : [{ label: F ? `Send ${F.n} troops after them` : 'No troops near enough', cls: 'danger', off: !F, act: () => huntRiders(id) }]), { label: 'Close', act: () => {} }]);
}

// ---------- how they look ----------
const RAIDER_PICS = new Map();
function raiderPic(L) {
  const key = L.look + (L.who || L.n) + (L.f ? 'f' : 'm') + L.t;
  if (RAIDER_PICS.has(key)) return RAIDER_PICS.get(key);
  if (RAIDER_PICS.size > 40) RAIDER_PICS.clear();
  const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.scale(1.92, 1.92);
  raiderFace(g, L);
  const u = c.toDataURL('image/png'); RAIDER_PICS.set(key, u); return u;
}
const WL_COL = { greedy: '#b8862c', proud: '#8d2f3a', cruel: '#4a4458', honor: '#3f6a5c' };
function raiderFace(g, L) {
  const rnd = cRand((L.look % 2147483000) + 5), pick = a => a[Math.floor(rnd() * a.length)]; rnd(); rnd();
  const skin = pick(['#e9bd95', '#d29a6c', '#b87c50', '#8d5a3a', '#6b4630', '#e2ae86']), hair = pick(['#1f1712', '#4a2d1a', '#8a3b1c', '#c9a062', '#8f8d8a', '#2b2b33']), col = WL_COL[L.t] || '#8d2f3a', sk2 = cutShade(skin, 0.78), hr2 = cutShade(hair, 0.65);
  const wide = (L.f ? 16 : 19) + rnd() * 3, long = 21 + rnd() * 4, hat = Math.floor(rnd() * 4), patch = /One-Eye/.test(L.who || L.n) || rnd() < 0.2, paint = rnd() < 0.45, scar = rnd() < 0.5, beard = L.f ? 0 : pick([0, 1, 1, 2]);
  // dusk, hills and smoke
  const bg = g.createLinearGradient(0, 0, 0, 100); bg.addColorStop(0, '#2a2338'); bg.addColorStop(0.55, '#a8553a'); bg.addColorStop(1, '#3a2620'); g.fillStyle = bg; g.fillRect(0, 0, 100, 100);
  g.fillStyle = 'rgba(30,20,24,0.55)'; g.beginPath(); g.moveTo(0, 66); g.lineTo(18, 50); g.lineTo(34, 62); g.lineTo(60, 46); g.lineTo(82, 60); g.lineTo(100, 50); g.lineTo(100, 100); g.lineTo(0, 100); g.fill();
  g.lineJoin = g.lineCap = 'round';
  // long hair behind, then the cloak, its fur and clasp
  if (L.f || rnd() < 0.4) { g.fillStyle = hr2; g.beginPath(); g.ellipse(50, 54, wide + 8, long + 11, 0, 0, 7); g.fill(); g.fillRect(50 - wide - 8, 54, wide * 2 + 16, 26); }
  g.fillStyle = cutShade(col, 0.6); g.beginPath(); g.moveTo(2, 100); g.quadraticCurveTo(10, 74, 36, 73); g.lineTo(64, 73); g.quadraticCurveTo(90, 74, 98, 100); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(26, 100); g.lineTo(37, 75); g.lineTo(63, 75); g.lineTo(74, 100); g.fill();
  g.fillStyle = '#6b5743'; for (let k = 0; k < 13; k++) { const a = k / 12, x = 14 + a * 72, y = 82 - Math.sin(a * Math.PI) * 7; g.beginPath(); g.ellipse(x, y, 5.6, 7, (a - 0.5) * 1.6, 0, 7); g.fill(); }
  g.fillStyle = '#8b745b'; for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12, x = 14 + a * 72, y = 80 - Math.sin(a * Math.PI) * 7; g.beginPath(); g.ellipse(x, y, 2.6, 4.6, (a - 0.5) * 1.6, 0, 7); g.fill(); }
  g.fillStyle = '#c9c2b0'; g.beginPath(); g.arc(50, 88, 3.4, 0, 7); g.fill(); g.fillStyle = '#7a7466'; g.beginPath(); g.arc(50, 88, 1.5, 0, 7); g.fill();
  // neck, ears, face
  g.fillStyle = sk2; g.fillRect(43, 62, 14, 14); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(50 + s * (wide - 0.5), 51, 3.4, 5.2, 0, 0, 7); g.fill(); }
  g.fillStyle = skin; g.beginPath(); g.moveTo(50 - wide, 42); g.quadraticCurveTo(50 - wide, 26, 50, 26); g.quadraticCurveTo(50 + wide, 26, 50 + wide, 42); g.quadraticCurveTo(50 + wide - (L.f ? 2 : 0), 40 + long, 50, 48 + long); g.quadraticCurveTo(50 - wide + (L.f ? 2 : 0), 40 + long, 50 - wide, 42); g.fill();
  const sh = g.createLinearGradient(50 - wide, 0, 50 + wide, 0); sh.addColorStop(0, 'rgba(255,190,120,0.22)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = sh; g.fill();
  if (paint) { g.fillStyle = L.t === 'cruel' ? 'rgba(20,16,24,0.75)' : 'rgba(150,34,28,0.7)'; if (rnd() < 0.5) g.fillRect(50 - wide + 1, 44, wide * 2 - 2, 5.5); else for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(50 + s * 7, 53 + k * 3.4); g.lineTo(50 + s * (wide - 1.5), 51.5 + k * 3.4); g.lineTo(50 + s * (wide - 1.5), 53 + k * 3.4); g.lineTo(50 + s * 7, 54.4 + k * 3.4); g.fill(); } }
  if (beard) { g.fillStyle = hair; const d = beard === 2 ? 17 : 6; g.beginPath(); g.moveTo(50 - wide, 48); g.quadraticCurveTo(50 - wide + 1, 46 + long + d * 0.5, 50, 50 + long + d); g.quadraticCurveTo(50 + wide - 1, 46 + long + d * 0.5, 50 + wide, 48); g.quadraticCurveTo(50 + wide - 6, 59, 50, 57); g.quadraticCurveTo(50 - wide + 6, 59, 50 - wide, 48); g.fill(); if (beard === 2) { g.strokeStyle = '#c9a24a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(47, 45 + long + d); g.lineTo(53, 45 + long + d); g.stroke(); } }
  // eyes under heavy brows
  const ex = wide * 0.43;
  for (const s of [-1, 1]) {
    const x = 50 + s * ex;
    if (patch && s === 1) { g.fillStyle = '#1b1715'; g.beginPath(); g.ellipse(x, 47, 5.4, 4.8, 0, 0, 7); g.fill(); g.strokeStyle = '#1b1715'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 5, 44); g.lineTo(50 - wide + 1, 34); g.moveTo(x + 4, 44); g.lineTo(50 + wide, 41); g.stroke(); continue; }
    g.fillStyle = '#f5f0e6'; g.beginPath(); g.ellipse(x, 47.2, 3.7, L.t === 'cruel' ? 1.7 : 2.2, 0, 0, 7); g.fill(); g.fillStyle = L.t === 'cruel' ? '#7fa0a8' : '#3b2a1c'; g.beginPath(); g.arc(x, 47.2, 1.8, 0, 7); g.fill(); g.fillStyle = '#0c0a09'; g.beginPath(); g.arc(x, 47.2, 0.9, 0, 7); g.fill();
    g.strokeStyle = hr2; g.lineWidth = L.f ? 1.9 : 2.7; g.beginPath(); g.moveTo(x - s * 4.6, L.t === 'honor' ? 42.2 : 43.6); g.quadraticCurveTo(x, 40.6, x + s * 5, 41.4); g.stroke();
  }
  g.strokeStyle = sk2; g.lineWidth = 1.7; g.beginPath(); g.moveTo(50.5, 47); g.lineTo(53, 55); g.quadraticCurveTo(50, 57, 48, 55.6); g.stroke();
  g.strokeStyle = L.f ? '#8d3b36' : '#6d3a30'; g.lineWidth = L.f ? 2.4 : 1.9; g.beginPath(); g.moveTo(44, 62.5); g.quadraticCurveTo(51, L.t === 'greedy' ? 66 : L.t === 'cruel' ? 60.6 : 62.8, 57, L.t === 'greedy' ? 60.6 : 62.4); g.stroke();
  if (L.t === 'greedy') { g.fillStyle = '#e8b93c'; g.fillRect(51.5, 62.4, 2.2, 1.9); }   // a gold tooth
  if (scar) { g.strokeStyle = cutShade(skin, 1.18); g.lineWidth = 1.5; g.beginPath(); g.moveTo(50 - ex - 3, 37); g.lineTo(50 - ex + 2, 57); g.stroke(); }
  // what they wear on the head
  if (hat === 0) { g.fillStyle = cutShade(col, 0.8); g.beginPath(); g.moveTo(50 - wide - 6, 58); g.quadraticCurveTo(50 - wide - 7, 18, 50, 15); g.quadraticCurveTo(50 + wide + 7, 18, 50 + wide + 6, 58); g.quadraticCurveTo(50 + wide - 1, 31, 50, 30); g.quadraticCurveTo(50 - wide + 1, 31, 50 - wide - 6, 58); g.fill(); }
  else if (hat === 1) { g.fillStyle = '#7d8288'; g.beginPath(); g.moveTo(50 - wide - 2, 40); g.quadraticCurveTo(50 - wide, 18, 50, 14); g.quadraticCurveTo(50 + wide, 18, 50 + wide + 2, 40); g.quadraticCurveTo(50, 33, 50 - wide - 2, 40); g.fill(); g.fillStyle = '#5c6066'; g.fillRect(48, 14, 4, 34); g.fillRect(50 - wide - 2, 36.5, wide * 2 + 4, 4); g.fillStyle = '#e6dcc2'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * (wide - 2), 31); g.quadraticCurveTo(50 + s * (wide + 13), 27, 50 + s * (wide + 11), 10); g.quadraticCurveTo(50 + s * (wide + 5), 22, 50 + s * (wide - 5), 25); g.fill(); } }
  else if (hat === 2) { g.fillStyle = hair; g.beginPath(); g.moveTo(50 - wide - 1, 45); g.quadraticCurveTo(50 - wide - 2, 20, 50, 18); g.quadraticCurveTo(50 + wide + 2, 20, 50 + wide + 1, 45); g.quadraticCurveTo(50 + wide - 5, 33, 50, 34); g.quadraticCurveTo(50 - wide + 5, 33, 50 - wide - 1, 45); g.fill(); g.strokeStyle = col; g.lineWidth = 3.4; g.beginPath(); g.moveTo(50 - wide - 1, 37); g.quadraticCurveTo(50, 30, 50 + wide + 1, 37); g.stroke(); g.fillStyle = '#ece4d2'; g.beginPath(); g.moveTo(50 + wide - 3, 34); g.quadraticCurveTo(50 + wide + 10, 22, 50 + wide + 6, 8); g.quadraticCurveTo(50 + wide - 2, 20, 50 + wide - 6, 33); g.fill(); }
  else { g.fillStyle = '#7a6d5f'; g.beginPath(); g.moveTo(50 - wide - 5, 48); g.quadraticCurveTo(50 - wide - 6, 16, 50, 14); g.quadraticCurveTo(50 + wide + 6, 16, 50 + wide + 5, 48); g.quadraticCurveTo(50 + wide - 2, 31, 50, 32); g.quadraticCurveTo(50 - wide + 2, 31, 50 - wide - 5, 48); g.fill(); g.fillStyle = '#5f5449'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 9, 19); g.lineTo(50 + s * 17, 6); g.lineTo(50 + s * 20, 24); g.fill(); } g.fillStyle = '#d8c9a8'; g.beginPath(); g.moveTo(44, 31); g.lineTo(46, 37); g.lineTo(48, 31.5); g.moveTo(52, 31.5); g.lineTo(54, 37); g.lineTo(56, 31); g.fill(); }
}
// ---------- how they look on the map (refined in 1.87.1: each picture is drawn once and kept) ----------
// a colour, lighter (k > 0) or darker (k < 0)
const raidTone = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
// the same picture with a thin dark edge, so it stands out on any ground
function raidEdge(c, w, a) {
  const o = document.createElement('canvas'), g = o.getContext('2d'); o.width = c.width; o.height = c.height;
  for (let k = 0; k < 8; k++) g.drawImage(c, Math.cos(k * 0.785) * w, Math.sin(k * 0.785) * w);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgba(28,16,10,${a})`; g.fillRect(0, 0, o.width, o.height);
  g.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0);
  return o;
}
// a rider: v picks the horse's coat, the headgear and the weapon; f is the stride (0 standing, 1 to 4), `load` a full
// sack behind the saddle (and a slower stride), `chief` the one who carries the banner
const RIDER_SPR = new Map(), RIDER_COAT = [['#7a4e30', '#2e1d14'], ['#4a3a33', '#1c1614'], ['#a58a68', '#5b4634'], ['#8b8880', '#4c4a47']];
const RIDER_STAND = [[18, 50, 19, 60], [22, 50, 24, 59.5], [49, 50, 49, 60], [46, 50, 45, 59.5]];
const RIDER_STEP = [
  [[14, 48, 6, 54], [17, 49, 10, 57], [57, 46, 65, 51], [54, 48, 61, 56]],
  [[15, 49, 8, 50], [19, 50, 13, 54], [52, 50, 53, 60], [50, 50, 47, 60]],
  [[24, 50, 30, 57], [27, 50, 34, 56], [49, 50, 41, 54], [46, 50, 38, 55]],
  [[19, 51, 20, 60], [22, 51, 26, 60], [55, 47, 52, 55], [53, 47, 48, 53]]];
function riderSpr(col, f, v, load, chief) {
  const key = [col, f, v, load ? 1 : 0, chief ? 1 : 0].join();
  if (RIDER_SPR.has(key)) return RIDER_SPR.get(key);
  if (RIDER_SPR.size > 260) RIDER_SPR.clear();
  const c = document.createElement('canvas'); c.width = 160; c.height = 160; const g = c.getContext('2d'); g.scale(2, 2); g.translate(4, 16); g.lineCap = g.lineJoin = 'round';
  const [coat, dark] = RIDER_COAT[v % 4], fill = (s, d) => { g.fillStyle = s; g.fill(new Path2D(d)); }, line = (s, w, d) => { g.strokeStyle = s; g.lineWidth = w; g.stroke(new Path2D(d)); };
  const hip = [[20, 41], [23, 41], [49, 40], [46, 40]], amp = load ? 0.5 : 1;
  const leg = (n, tone) => { const S = RIDER_STAND[n], T = f ? RIDER_STEP[f - 1][n].map((q, k) => S[k] + (q - S[k]) * amp) : S, [hx, hy] = hip[n]; line(tone, 5, `M${hx} ${hy}L${T[0]} ${T[1]}`); line(tone, 3, `M${T[0]} ${T[1]}L${T[2]} ${T[3]}`); line('#1d1410', 3.4, `M${T[2] - 0.6} ${T[3]}L${T[2] + 1} ${T[3]}`); };
  const far = raidTone(coat, -0.38), run = f && !load;
  leg(1, far); leg(3, far);
  fill(dark, run ? 'M17 32C8 28 3 31 -1 36C4 35 7 38 6 42C11 38 15 38 19 38Z' : 'M17 32C9 33 8 42 9 51C13 49 16 43 19 38Z');   // tail
  fill(coat, 'M15 36C15 28 24 28 30 29.5C36 31 41 30 44 28C48 24 51 18 55 14L56.5 9.5L59 13.6C62 16 66 20 68.5 23C69.5 25 68 27.5 65.5 27C62 26.5 60 25.5 58.5 26C57 31 56 37 52 42C47 45.5 40 44 34 45C28 46 23 47 19 45C15 43 14.5 40 15 36Z');
  g.save(); g.clip(new Path2D('M15 36C15 28 24 28 30 29.5C36 31 41 30 44 28C48 24 51 18 55 14L56.5 9.5L59 13.6C62 16 66 20 68.5 23C69.5 25 68 27.5 65.5 27C62 26.5 60 25.5 58.5 26C57 31 56 37 52 42C47 45.5 40 44 34 45C28 46 23 47 19 45C15 43 14.5 40 15 36Z'));
  g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(34, 49, 24, 8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,215,0.16)'; g.beginPath(); g.ellipse(22, 31, 9, 3.4, 0, 0, 7); g.ellipse(60, 17, 5, 2, 0.7, 0, 7); g.fill(); g.restore();
  leg(0, coat); leg(2, coat);
  fill(dark, 'M56 12C51 13 46 20 42 29C46 29 50 25 52 21C54 18 57 16 58 14Z');                                              // mane
  g.fillStyle = '#120c0a'; g.beginPath(); g.arc(61.4, 18.6, 1.1, 0, 7); g.fill();
  line('#2b1b12', 1.1, 'M65 21.5L62 26M60 15.5L58.5 25.5M65 25Q54 30 43 27');                                            // bridle and reins
  fill(raidTone(col, -0.25), 'M25 29Q34 32 43 29L44 39Q34 42 26 39Z'); line('#d9b45a', 1, 'M26 38Q34 41 44 38');            // saddle cloth
  if (load) { fill('#b8955f', 'M13 29C12 22 17 18 22 19C27 18 31 23 29 30C24 33 17 33 13 29Z'); fill('#8d6c40', 'M19 20L20.5 15.5L24 15.5L24 20Z'); line('#6d512f', 1.2, 'M18.6 20.4L25 20.2M15 29Q22 31.5 28 29'); }
  const cape = run ? 'M34 14C26 14 20 17 10 15C14 20 13 24 9 28C18 29 26 31 33 32Z' : 'M34 14C28 16 25 22 24 34C28 35 32 34 34 33Z';
  if (!load) { fill(col, cape); line(raidTone(col, -0.35), 1, run ? 'M31 20Q22 23 13 21.5M31 25Q22 27 14 26' : 'M30 19Q28 26 27.5 33'); }
  fill('#4a3626', 'M33 28L41 28L45 38L42 40L36 33Z'); line('#2a1c13', 4, 'M43 38L41.5 44L45 45');                              // leg and boot
  fill('#6b4c34', 'M32 31L33 15.5Q37.5 13 42 16L42.5 31Z'); fill('rgba(0,0,0,0.2)', 'M32 31L32.6 21L37 31Z'); line('#2f2017', 1.6, 'M32.3 27.4L42.4 27.4');
  if (load) fill(col, 'M31.5 16Q37 11.5 43 16.5L42.5 21Q37 18 31 22Z');
  // the weapon arm, and what is in it
  const W = chief ? 3 : (v * 7 + 1) % 3;
  line('#5b4330', 3.6, W === 1 ? 'M41 18L48 14' : 'M41 18L47 23'); g.fillStyle = '#d3a07a'; g.beginPath(); g.arc(W === 1 ? 48.6 : 47.6, W === 1 ? 13.4 : 23.4, 2, 0, 7); g.fill();
  if (W === 0) { line('#70543a', 1.8, 'M36 32L64 3'); fill('#dfe3e6', 'M62 7.4L69.5 -3L66.8 8.4Z'); }
  else if (W === 1) { line('#70543a', 2, 'M46.4 18L52 -3'); fill('#c9ced3', 'M50.4 -3C54.5 -7 59.5 -5 60.5 1C57 0.6 53.6 2.2 51.4 4.4Z'); }
  else if (W === 2) { line('#e2e6ea', 2.2, 'M48.5 21.5L60 6'); line('#b58a3c', 2, 'M46.6 19.6L51 22.8'); }
  else { line('#4d3725', 2, 'M47.6 30L47.6 -14'); fill(col, 'M47.6 -14L25 -10.5L31 -6L25 -1L47.6 1Z'); fill('#ece2c8', 'M39.6 -9.6A3.2 3.2 0 1 1 39.59 -9.6M37.8 -4.4H41.6V-1.8H37.8Z'); fill('#d9b45a', 'M47.6 -13.6A1.8 1.8 0 1 1 47.59 -13.6Z'); }
  fill('#d3a07a', 'M34 10A5 5.4 0 1 1 44 10A5 5.4 0 1 1 34 10Z');                                                         // head
  if (v % 3 !== 1) fill(['#3a2418', '', '#7c4a26'][v % 3], 'M38 12L44 11.4Q44 17 40.4 17.6Q36.4 16.6 36 12Z');
  g.fillStyle = '#1a1210'; g.beginPath(); g.arc(42, 9.8, 0.8, 0, 7); g.fill();
  if (chief) { fill('#8b9097', 'M32.6 9.4C32.6 1.6 45.4 1.6 45.4 9.4L42.6 8.2L33 10.6Z'); fill(col, 'M38 3.4C34 -2 28 0 25.6 6C29.6 3.4 34 4.4 38.4 5.4Z'); line('#d9b45a', 1.4, 'M33 9.6L45 8.6'); }
  else if (v % 3 === 0) { fill('#8b9097', 'M32.8 9.2C32.8 2 45.2 2 45.2 9.2Z'); line('#5d6167', 1.4, 'M33 9.4L45.2 9.4M39 3.6L39 9'); }
  else if (v % 3 === 1) fill(raidTone(col, -0.3), 'M31.6 16C30 5 37 1.6 42.6 4.4L44.4 8C40 7 37.6 9 38 16Z');
  else { fill('#6f5f50', 'M32 9.6C31.6 3 36 1.4 39 1.6C43 1.6 46 4 45.6 9.4Q39 6.4 32 9.6Z'); line('#94826e', 1.8, 'M32.6 9.2Q39 6 45.2 9'); }
  if (!chief && W !== 1 && v % 2 === 0) { g.fillStyle = '#4b3524'; g.beginPath(); g.arc(34, 25, 7, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(34, 25, 5.8, 0, 7); g.fill(); line('#e8dcc0', 1.4, 'M34 19.6V30.4M28.6 25H39.4'); g.fillStyle = '#c2c7cc'; g.beginPath(); g.arc(34, 25, 1.9, 0, 7); g.fill(); }   // a round shield
  const e = raidEdge(c, 1.7, 0.75); RIDER_SPR.set(key, e); return e;
}
// a camp: rank 0 a tent, 1 a war camp behind stakes, 2 a stronghold of logs; `loot`: what they stole lies in the open.
// Drawn in units of the camp's size, its middle at (0, 0). The banner, the fires and the smoke are drawn live.
const CAMP_SPR = new Map(), CAMP_U = 120, CAMP_BOX = [-1.3, -1.2, 2.6, 1.9];
function campSpr(r, col, loot) {
  const key = r + col + (loot ? 'l' : '');
  if (CAMP_SPR.has(key)) return CAMP_SPR.get(key);
  const c = document.createElement('canvas'), U = CAMP_U; c.width = CAMP_BOX[2] * U; c.height = CAMP_BOX[3] * U;
  const g = c.getContext('2d'); g.scale(U, U); g.translate(-CAMP_BOX[0], -CAMP_BOX[1]); g.lineCap = g.lineJoin = 'round';
  const poly = (f, ...p) => { g.fillStyle = f; g.beginPath(); for (let k = 0; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.closePath(); g.fill(); };
  const line = (s, w, ...p) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); for (let k = 0; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke(); };
  // a hide tent: a sunny side, a shaded side, poles crossed at the top, a painted hem, a way in
  const tent = (x, y, k, hide) => {
    const X = v => x + v * k, Y = v => y + v * k;
    line('rgba(50,34,22,0.7)', 0.014, X(-0.3), Y(-0.42), X(-0.66), Y(0.03)); line('rgba(50,34,22,0.7)', 0.014, X(0.28), Y(-0.42), X(0.62), Y(0.03));
    line('#4a3424', 0.035 * k, X(0.03), Y(-0.7), X(-0.07), Y(-0.9)); line('#5f4530', 0.035 * k, X(-0.03), Y(-0.7), X(0.08), Y(-0.89));
    const side = new Path2D(`M${X(-0.52)} ${Y(0)}Q${X(-0.2)} ${Y(-0.36)} ${X(0)} ${Y(-0.77)}L${X(0.1)} ${Y(0.05)}Z`), back = new Path2D(`M${X(0)} ${Y(-0.77)}Q${X(0.2)} ${Y(-0.36)} ${X(0.48)} ${Y(-0.02)}L${X(0.1)} ${Y(0.05)}Z`);
    const G = g.createLinearGradient(X(-0.5), 0, X(0.1), 0); G.addColorStop(0, raidTone(hide, 0.2)); G.addColorStop(1, hide); g.fillStyle = G; g.fill(side); g.fillStyle = raidTone(hide, -0.36); g.fill(back);
    g.save(); g.clip(side); line(raidTone(col, 0.05), 0.07 * k, X(-0.56), Y(-0.055), X(0.12), Y(-0.01)); line('rgba(240,222,190,0.75)', 0.014 * k, X(-0.56), Y(-0.105), X(0.12), Y(-0.06)); line('rgba(0,0,0,0.18)', 0.014 * k, X(-0.24), Y(0), X(-0.02), Y(-0.7)); g.fillStyle = raidTone(hide, -0.18); g.fillRect(X(-0.3), Y(-0.27), 0.13 * k, 0.1 * k); g.restore();
    g.save(); g.clip(back); line(raidTone(col, -0.35), 0.07 * k, X(0.08), Y(-0.01), X(0.52), Y(-0.075)); g.restore();
    poly('#1f100b', X(-0.14), Y(0.025), X(-0.015), Y(-0.42), X(0.085), Y(0.05)); poly('rgba(255,158,70,0.4)', X(-0.09), Y(0.03), X(-0.015), Y(-0.2), X(0.05), Y(0.045)); poly(raidTone(hide, 0.32), X(-0.14), Y(0.025), X(-0.015), Y(-0.42), X(-0.2), Y(0.02));
  };
  const stake = (x, y, h) => { poly('#6d4d31', x - 0.045, y, x - 0.03, y - h + 0.09, x, y - h, x + 0.035, y - h + 0.09, x + 0.045, y); poly('rgba(0,0,0,0.25)', x + 0.008, y, x + 0.008, y - h + 0.02, x + 0.035, y - h + 0.09, x + 0.045, y); poly('#d8bd8e', x - 0.03, y - h + 0.09, x, y - h, x + 0.035, y - h + 0.09); };
  const logs = (x, y, w, h) => { const n = Math.max(2, Math.round(w / 0.1)), q = w / n; for (let k = 0; k < n; k++) { const X = x + k * q, up = (k * 7) % 3 * 0.018; poly(['#7b573a', '#6e4d33', '#74523a'][k % 3], X, y + h, X, y - up, X + q / 2, y - 0.07 - up, X + q, y - up, X + q, y + h); g.fillStyle = 'rgba(0,0,0,0.26)'; g.fillRect(X + q * 0.72, y - up, q * 0.28, h + up); g.fillStyle = 'rgba(255,226,180,0.14)'; g.fillRect(X + q * 0.12, y - up, q * 0.18, h + up); } };
  // the trampled ground, and a shadow
  g.fillStyle = 'rgba(92,66,42,0.42)'; g.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.283, q = (0.86 + r * 0.12) * (1 + 0.05 * Math.sin(a * 5 + r) + 0.03 * Math.sin(a * 9)); g.lineTo(Math.cos(a) * q, 0.33 + Math.sin(a) * q * 0.31); } g.fill();
  g.fillStyle = 'rgba(0,0,0,0.24)'; g.beginPath(); g.ellipse(0.06, 0.33, 0.58 + r * 0.2, 0.14 + r * 0.04, 0, 0, 7); g.fill();
  const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;                                     // (what stands on it gets the dark edge)
  const ground = document.createElement('canvas'); ground.width = c.width; ground.height = c.height; ground.getContext('2d').drawImage(c, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();
  if (r === 2) {
    logs(-0.58, -0.36, 1.16, 0.4); g.fillStyle = 'rgba(20,10,6,0.35)'; g.fillRect(-0.6, -0.3, 1.2, 0.35);
    poly('#5d4128', -0.34, 0.05, -0.34, -0.36, 0.34, -0.36, 0.34, 0.05); poly('#a5814c', -0.46, -0.3, -0.3, -0.66, 0.3, -0.66, 0.46, -0.3); poly('#7d5f36', 0.1, -0.3, 0.06, -0.66, 0.3, -0.66, 0.46, -0.3);   // the hall
    for (let k = 0; k < 9; k++) line('rgba(70,48,22,0.4)', 0.012, -0.28 + k * 0.07, -0.65, -0.42 + k * 0.105, -0.31);
    logs(-0.64, -0.04, 1.28, 0.38); line('#4c3422', 0.035, -0.6, 0.06, 0.6, 0.06); line('#4c3422', 0.035, -0.6, 0.25, 0.6, 0.25);
    for (const q of [-1, 1]) {                     // two towers with a lookout in each
      const x = q * 0.64; logs(x - 0.15, -0.4, 0.3, 0.75); g.fillStyle = '#2a1a11'; g.fillRect(x - 0.15, -0.6, 0.3, 0.18); g.fillStyle = '#d3a07a'; g.beginPath(); g.arc(x + 0.01, -0.5, 0.045, 0, 7); g.fill(); g.fillStyle = '#7f858c'; g.beginPath(); g.arc(x + 0.01, -0.51, 0.052, Math.PI, 0); g.fill();
      for (const k of [-0.14, 0.14]) line('#5a3f29', 0.03, x + k, -0.38, x + k, -0.64); g.fillStyle = '#7b573a'; g.fillRect(x - 0.18, -0.45, 0.36, 0.09); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x - 0.18, -0.385, 0.36, 0.025);
      poly('#a5814c', x - 0.24, -0.6, x, -0.88, x + 0.24, -0.6); poly('#7d5f36', x + 0.03, -0.6, x, -0.88, x + 0.24, -0.6); line('#5a4322', 0.018, x - 0.24, -0.6, x + 0.24, -0.6);
      poly(col, x - 0.075, -0.3, x + 0.075, -0.3, x + 0.075, 0.02, x, -0.04, x - 0.075, 0.02); g.fillStyle = '#ece2c8'; g.beginPath(); g.arc(x, -0.19, 0.035, 0, 7); g.fill();
    }
    g.fillStyle = '#3a2618'; g.fillRect(-0.2, -0.1, 0.4, 0.45); g.fillStyle = '#5c4029'; g.fillRect(-0.16, -0.03, 0.155, 0.38); g.fillRect(0.005, -0.03, 0.155, 0.38);        // the gate
    line('#33363a', 0.028, -0.155, 0.06, 0.155, 0.06); line('#33363a', 0.028, -0.155, 0.25, 0.155, 0.25); line('#6d4d31', 0.055, -0.23, -0.1, 0.23, -0.1);
    g.fillStyle = '#ece2c8'; g.beginPath(); g.arc(0, -0.13, 0.055, 0, 7); g.fill(); g.fillRect(-0.03, -0.1, 0.06, 0.045); g.fillStyle = '#2a1a11'; g.beginPath(); g.arc(-0.02, -0.13, 0.014, 0, 7); g.arc(0.02, -0.13, 0.014, 0, 7); g.fill();
    for (const q of [-1, 1]) for (let k = 0; k < 3; k++) stake(q * (0.36 + k * 0.17), 0.47 - k * 0.02, 0.2);
  } else {
    if (r) { for (let k = 0; k < 9; k++) stake(-0.8 + k * 0.2, 0.05 - 0.09 * Math.sin((k + 0.5) / 9 * Math.PI), 0.24); tent(-0.5, 0.12, 0.66, '#86593a'); tent(0.52, 0.1, 0.64, '#7d6247'); }
    tent(0, 0.3, 1, '#93513a');
    if (!r) { line('#5a4029', 0.026, -0.62, 0.3, -0.62, 0.02); line('#5a4029', 0.026, -0.84, 0.32, -0.84, 0.04); line('#5a4029', 0.026, -0.88, 0.1, -0.58, 0.08); }                                  // a rack of spears
    else { line('#5a4029', 0.03, -0.3, 0.46, -0.3, 0.12); g.fillStyle = '#ece2c8'; g.beginPath(); g.arc(-0.3, 0.1, 0.05, 0, 7); g.fill(); g.fillRect(-0.325, 0.12, 0.05, 0.045); }                   // a skull on a pole
    if (!r) for (const x of [-0.8, -0.71, -0.64]) { line('#7d5f42', 0.02, x, 0.34, x + 0.05, -0.16); poly('#d5dade', x + 0.025, -0.14, x + 0.06, -0.26, x + 0.08, -0.13); }
    if (r) for (const k of [-4, -3, -2, 2, 3, 4]) stake(k * 0.21, 0.5 - Math.abs(k) * 0.025, 0.25);
  }
  if (loot) {                                      // sacks and a crate
    const x = r === 2 ? -0.42 : r ? 0.2 : -0.36, y = r ? 0.52 : 0.42;
    g.fillStyle = '#8a6239'; g.fillRect(x - 0.13, y - 0.16, 0.18, 0.16); line('#5f4124', 0.018, x - 0.13, y - 0.16, x + 0.05, y - 0.16, x + 0.05, y, x - 0.13, y, x - 0.13, y - 0.16, x + 0.05, y);
    for (const [a, b, q] of [[0.12, 0, 1], [0.24, 0.015, 0.8]]) { g.fillStyle = q === 1 ? '#cdaa70' : '#b8935a'; g.beginPath(); g.ellipse(x + a, y + b - 0.06 * q, 0.075 * q, 0.07 * q, 0, 0, 7); g.fill(); poly('#a07c48', x + a - 0.025, y + b - 0.12 * q, x + a - 0.035, y + b - 0.165 * q, x + a + 0.035, y + b - 0.165 * q, x + a + 0.025, y + b - 0.12 * q); }
  }
  const e = o.getContext('2d'); e.drawImage(ground, 0, 0); e.drawImage(raidEdge(c, 1.8, 0.7), 0, 0);
  CAMP_SPR.set(key, o); return o;
}
// a living flame of height h standing on (x, y)
function raidFlame(x, y, h, t) {
  const w = Math.sin(t * 7) * h * 0.12, q = h * (0.88 + 0.12 * Math.sin(t * 11));
  for (const [f, k] of [['rgba(255,120,40,0.95)', 1], ['rgba(255,208,96,0.95)', 0.6]]) { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(x - h * 0.32 * k, y); ctx.quadraticCurveTo(x - h * 0.34 * k, y - q * 0.45 * k, x + w * k, y - q * k); ctx.quadraticCurveTo(x + h * 0.36 * k, y - q * 0.4 * k, x + h * 0.3 * k, y); ctx.quadraticCurveTo(x, y + h * 0.14 * k, x - h * 0.32 * k, y); ctx.fill(); }
}
// the camps (tents, then stakes, then walls and towers) and the parties on the map
function drawRaiders(z) {
  if (WORLD || z < 0.8) return;
  const t = performance.now() / 1000;
  for (const c of game.raiders || []) {
    const [sx, sy] = toScreen(c.x, c.y);
    if (sx < -70 || sy < -70 || sx > cw + 70 || sy > ch + 70) continue;
    const r = c.rank || 0, s = clamp(z * 2.4, 18, 44) * (1 + r * 0.16), col = c.lead ? WL_COL[c.lead.t] : '#7a2e22';
    const top = r === 2 ? 1.32 : 1.2, tq = t + c.id * 1.7, fx = sx + s * [0.72, 0.02, 0][r], fy = sy + s * [0.4, 0.5, 0][r];
    ctx.strokeStyle = '#3b2a1e'; ctx.lineWidth = Math.max(1.2, s * 0.045); ctx.beginPath(); ctx.moveTo(sx, sy - s * 0.4); ctx.lineTo(sx, sy - s * top); ctx.stroke();   // the warlord's banner
    const wv = Math.sin(tq * 3) * s * 0.05, w2 = Math.sin(tq * 3 + 1.4) * s * 0.05, by = sy - s * top;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx, by); ctx.quadraticCurveTo(sx + s * 0.24, by + wv - s * 0.03, sx + s * 0.52, by + s * 0.03 + w2); ctx.lineTo(sx + s * 0.4, by + s * 0.15 + w2); ctx.lineTo(sx + s * 0.52, by + s * 0.27 + w2); ctx.quadraticCurveTo(sx + s * 0.24, by + s * 0.33 + wv, sx, by + s * 0.31); ctx.fill();
    ctx.strokeStyle = 'rgba(28,16,10,0.6)'; ctx.lineWidth = Math.max(0.7, s * 0.02); ctx.stroke();
    ctx.fillStyle = '#ece2c8'; ctx.beginPath(); ctx.arc(sx + s * 0.18, by + s * 0.13 + wv * 0.8, s * 0.06, 0, 7); ctx.fill(); ctx.fillRect(sx + s * 0.145, by + s * 0.16 + wv * 0.8, s * 0.07, s * 0.055);   // a skull on it
    ctx.fillStyle = '#d9b45a'; ctx.beginPath(); ctx.arc(sx, by - s * 0.02, s * 0.04, 0, 7); ctx.fill();
    ctx.drawImage(campSpr(r, col, c.hoard && Object.values(c.hoard).some(v => v >= 1)), sx + CAMP_BOX[0] * s, sy + CAMP_BOX[1] * s, CAMP_BOX[2] * s, CAMP_BOX[3] * s);
    if (r < 2) {                                   // the campfire, its glow and its smoke
      ctx.fillStyle = `rgba(255,150,60,${0.15 + 0.05 * Math.sin(tq * 9)})`; ctx.beginPath(); ctx.ellipse(fx, fy, s * 0.34, s * 0.17, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(fx - s * 0.1, fy + s * 0.02); ctx.lineTo(fx + s * 0.1, fy - s * 0.02); ctx.moveTo(fx - s * 0.1, fy - s * 0.02); ctx.lineTo(fx + s * 0.1, fy + s * 0.02); ctx.stroke();
      raidFlame(fx, fy, s * 0.24, tq);
    } else for (const q of [-1, 1]) { ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.moveTo(sx + q * s * 0.28, sy + s * 0.14); ctx.lineTo(sx + q * s * 0.28, sy - s * 0.03); ctx.stroke(); raidFlame(sx + q * s * 0.28, sy - s * 0.03, s * 0.15, tq + q); }
    if (z >= 4) for (let k = 0; k < 3; k++) { const u = (tq * 0.22 + k / 3) % 1; ctx.fillStyle = `rgba(214,206,196,${0.22 * (1 - u)})`; ctx.beginPath(); ctx.arc((r < 2 ? fx : sx - s * 0.2) + s * (0.16 * u + 0.05 * Math.sin(u * 7 + k)), (r < 2 ? fy - s * 0.2 : sy - s * 0.66) - s * 0.75 * u, s * (0.05 + 0.1 * u), 0, 7); ctx.fill(); }
    pill(sx, sy + s * 0.75 + 8, `${c.truce > game.time ? '🕊' : r === 2 ? '🏰' : '🏕'} ${Math.round(c.men)}`, { size: 10.5, fg: '#ffb8a8', bg: 'rgba(48,14,10,0.88)', border: '#a0402e' });
    if (z >= 7 && c.lead) pill(sx, sy + s * 0.75 + 24, c.lead.n, { size: 9.5, fg: '#f0dcc8', bg: 'rgba(30,14,10,0.7)', border: 'rgba(160,64,46,0.5)' });
    if (c.war) { ctx.font = `${Math.round(s * 0.6)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('⚔', sx, sy - s * 0.3 + Math.sin(t * 12) * 2); }
  }
  for (const p of (game.raidX && game.raidX.riders) || []) {
    if (p.done) continue;
    if (p.mx == null || Math.hypot(p.mx - p.x, p.my - p.y) > 6) { p.mx = p.x; p.my = p.y; }
    p.mx += (p.x - p.mx) * 0.2; p.my += (p.y - p.my) * 0.2;
    const [sx, sy] = toScreen(p.mx, p.my), going = !(p.wait > 0) && !p.held && p.k !== 'work';
    if (p.k === 'out' && p.foe < 0 && !p.calm) {   // the way they mean to go, and the place they are after
      ctx.setLineDash([4, 6]); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,110,90,0.55)'; ctx.beginPath(); ctx.moveTo(sx, sy);
      for (let k = p.at + 1; k < p.pts.length; k += 2) ctx.lineTo(...toScreen(...p.pts[k])); ctx.stroke(); ctx.setLineDash([]);
      const [tx, ty] = toScreen(p.to % W + 0.5, ((p.to / W) | 0) + 0.5); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,90,70,${0.55 + 0.35 * Math.sin(t * 5)})`; ctx.beginPath(); ctx.arc(tx, ty, Math.max(9, z * 1.1), 0, 7); ctx.stroke();
    }
    if (sx < -50 || sy < -50 || sx > cw + 50 || sy > ch + 50) continue;
    const s = clamp(z * 1.7, 15, 32), n = Math.min(5, 1 + Math.ceil(p.n / 7)), col = WL_COL[p.t] || '#8d2f3a';
    const load = p.k === 'home' && Object.values(p.loot).some(v => v >= 1), pace = load ? 6 : 11, face = p.dir === -1 ? -1 : 1;
    if (going && z >= 5) for (let k = 0; k < 4; k++) { const u = (t * 1.6 + k / 4) % 1; ctx.fillStyle = `rgba(196,170,130,${0.32 * (1 - u)})`; ctx.beginPath(); ctx.arc(sx - face * s * (0.55 + 0.7 * u + (n > 2 ? 0.45 : 0)), sy + s * (0.4 - 0.18 * u + (k % 2) * 0.12), s * (0.05 + 0.1 * u), 0, 7); ctx.fill(); }   // dust
    for (let k = n - 1; k >= 0; k--) {             // the chief rides in front with the banner
      const ox = (k ? (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 0.8 - face * 0.1 : face * 0.12) * s, oy = (k ? (k % 3) * 0.17 - 0.2 : 0.16) * s, st = going ? 1 + (Math.floor(t * pace + k * 1.7) % 4) : 0, hop = st === 1 || st === 3 ? s * 0.05 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx + ox, sy + oy + s * 0.41, s * 0.42, s * 0.09, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(sx + ox, sy + oy - hop); ctx.scale(face, 1); ctx.drawImage(riderSpr(col, st, (p.id + k * 3) % 12, load, !k), -s * 0.64, -s * 0.84, s * 1.28, s * 1.28); ctx.restore();
    }
    if (p.held) { ctx.font = `${Math.round(s * 0.7)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('⚔', sx, sy - s * 0.6 + Math.sin(t * 12) * 2); }
    pill(sx, sy + s * 0.74 + 8, `${p.calm ? '🤝' : p.k === 'home' && Object.keys(p.loot).length ? '💰' : '🐎'} ${Math.round(p.n)}`, { size: 10.5, fg: p.calm || p.hired ? '#c8f0cf' : '#ffb8a8', bg: 'rgba(48,14,10,0.88)', border: p.calm || p.hired ? '#4f9a63' : '#a0402e' });
  }
}
