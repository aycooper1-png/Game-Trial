'use strict';
// Game Trial · js/14-nations.js · Computer nations: borders, opinions, wars, alliances, trade, offers to you.
// Part 14 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the nations among themselves: borders, opinions, wars, alliances, trade, and offers to you ----------
// =====================================================================================================
// Every few seconds each nation weighs up its neighbours like a person would: who it borders, who it trades with,
// who shares its enemies, who betrayed whom. Opinions drift toward what those facts say; wars, peace and
// alliances follow from opinions, strength and personality. Now and then a nation makes you an offer.
let aiBorders = new Map(), aiGap = new Map(), borderTimer = 99, dipTimer = 0, offerTimer = 0, newsAt = -99;
const pairKey = (a, b) => (a < b ? a * 1000 + b : b * 1000 + a);
// which nations touch which (and some of the tiles where), rescanned every 15 s
function scanAiBorders() {
  aiBorders = new Map(); aiGap = new Map();
  const edges = game.nations.map(() => []), seen = game.nations.map(() => 0);
  for (let y = 0; y < H - 1; y++) {
    const row = y * W;
    for (let x = 0; x < W - 1; x++) {
      const i = row + x, a = aiOf[i];
      if (!a) continue;
      if (aiOf[i + 1] !== a || aiOf[i + W] !== a || (x && aiOf[i - 1] !== a) || (y && aiOf[i - W] !== a)) {   // an edge tile: keep a fair sample of them
        const k = ++seen[a - 1], E = edges[a - 1];
        if (E.length < 250) E.push(i); else if (Math.random() < 250 / k) E[(Math.random() * 250) | 0] = i;
      }
      for (const j of [i + 1, i + W]) {
        const b = aiOf[j];
        if (!b || b === a) continue;
        const k = pairKey(a - 1, b - 1);
        let L = aiBorders.get(k);
        if (!L) aiBorders.set(k, L = []);
        if (L.length < 800) L.push(i, j);
      }
    }
  }
  // how far apart every two nations are, and the two edge tiles closest together
  for (let a = 0; a < edges.length; a++) for (let b = a + 1; b < edges.length; b++) {
    let best = null;
    for (const p of edges[a]) { const px = p % W, py = (p / W) | 0; for (const q of edges[b]) { const d = (q % W - px) ** 2 + (((q / W) | 0) - py) ** 2; if (!best || d < best.d) best = { d, a: p, b: q }; } }
    if (best) { best.d = Math.sqrt(best.d); aiGap.set(pairKey(a, b), best); }
  }
}
// how far a nation's armies reach to fight another: over land nearby, across the sea with ships, anywhere with planes
const aiReach = n => 40 + (n.R.has('sailing') ? 90 : 0) + (n.R.has('flight') ? 150 : 0);
const gapOf = (a, b) => (aiGap.get(pairKey(a, b)) || { d: Infinity }).d;
const canReach = (X, Y) => borders(X.id, Y.id) || gapOf(X.id, Y.id) <= aiReach(X);
const borders = (a, b) => aiBorders.has(pairKey(a, b));
// big news is shared, but not so often it drowns everything else
function news(title, body, involvesYou) {
  if (!involvesYou && game.time - newsAt < 45) return;
  newsAt = game.time;
  notify(title, body);
}
const cares = n => touchesYou(n) || allied('P', n.id) || n.hostile;
// one nation's tile goes to another
function aiSeize(win, lose, i) {
  if (aiOf[i] !== lose.id + 1) return;
  const x = i % W, y = (i / W) | 0;
  lose.lastBy = win.id; aiOf[i] = win.id + 1; lose.tiles--; lose.sx -= x; lose.sy -= y; win.tiles++; win.sx += x; win.sy += y;
  paintTerr(i);
  for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) { const nb = idx(x + dx, y + dy); if (aiOf[nb]) paintTerr(nb); else if (freeLand(nb)) win.front.add(nb); }
  game.landDirty = true;
}
// two nations at war fight along their border: both lose troops, the stronger side takes land
function aiBattles() {
  for (const k of game.dip.wars) {
    const [a, b] = k.split('|').map(Number), A = game.nations[a], B = game.nations[b];
    if (!A || !B || !A.alive || !B.alive) { game.dip.wars.delete(k); continue; }
    let L = aiBorders.get(pairKey(a, b));
    if (!L) {                                      // no shared border: whoever can reach lands troops on the other's nearest edge
      const G2 = aiGap.get(pairKey(a, b));
      if (!G2 || (G2.d > aiReach(A) && G2.d > aiReach(B))) continue;   // out of each other's reach: a cold war
      L = [G2.a, G2.b];
    }
    const pa = unitStats(A.R).power * (A.pers.defense > 1.3 ? 1.15 : 1), pb = unitStats(B.R).power * (B.pers.defense > 1.3 ? 1.15 : 1);
    const ca = A.units * 0.3, cb = B.units * 0.3, sa = ca * pa + 1, sb = cb * pb + 1;
    const lossA = Math.min(ca, 0.2 * sb / pa), lossB = Math.min(cb, 0.2 * sa / pb);
    A.units -= lossA; B.units -= lossB; A.lost = (A.lost || 0) + lossA; B.lost = (B.lost || 0) + lossB;
    const edge = (sa - sb) / (sa + sb), take = Math.round(Math.abs(edge) * 40 + Math.random() * 4);
    const [win, lose] = edge >= 0 ? [A, B] : [B, A];
    let got = 0;
    for (let k2 = 0; k2 < L.length && got < take; k2++) {
      const t = L[(Math.random() * L.length) | 0];
      if (aiOf[t] !== lose.id + 1) continue;
      const x = t % W, y = (t / W) | 0;
      if (L.length > 2 && !DIRS4.some(([dx, dy]) => inb(x + dx, y + dy) && aiOf[idx(x + dx, y + dy)] === win.id + 1)) continue;
      aiSeize(win, lose, t); got++;
      if (got === 1) sndClash(x + 0.5, y + 0.5);   // fighting here (heard if you're zoomed in on it)
      for (const [dx, dy] of DIRS4) {               // and push on a little past it
        if (got >= take || !inb(x + dx, y + dy)) continue;
        const nb = idx(x + dx, y + dy);
        if (aiOf[nb] === lose.id + 1 && Math.random() < 0.5) { aiSeize(win, lose, nb); got++; L.push(nb, t); }
      }
    }
    if (lose.tiles <= 0) {                          // wiped out
      lose.alive = false; lose.people = 0; setWar(a, b, false);
      for (const al of game.alliances) al.members = al.members.filter(m => m !== lose.id);
      game.alliances = game.alliances.filter(al => al.members.length > 1);
      news(`⚔ ${lose.full} has fallen`, `${win.full} has conquered the last of its land.`, cares(win));
    }
  }
}
// the opinion two players (nations, or you) "should" have of each other, given everything between them
function opTarget(a, b) {
  let t = 0;
  if (allied(a, b)) t += 35;
  if (atWar(a, b)) t -= 55;
  const isP = a === 'P' || b === 'P', n = game.nations[isP ? (a === 'P' ? b : a) : a];
  if (isP ? touchesYou(n) : borders(a, b) || gapOf(a, b) < 60) t -= 8;      // neighbours compete for land
  const foes = id => game.nations.filter(m => m.alive && m.id !== a && m.id !== b && atWar(id, m.id)).map(m => m.id);
  const fa = foes(a), fb = new Set(foes(b));
  if (fa.some(f => fb.has(f))) t += 18;                                  // the enemy of my enemy
  if (!isP && game.nations[b] && n.pers.id === game.nations[b].pers.id) t += 6;   // birds of a feather
  t += Math.min(25, (n.trades || {})[isP ? 'P' : b] || 0);                 // old trading partners trust each other
  if (!isP) {                                                              // a common threat draws them together
    const B = game.nations[b];
    if (game.nations.some(m => m.alive && m.id !== a && m.id !== b && m.pers.aggression >= 0.08 && gapOf(m.id, a) < 120 && gapOf(m.id, b) < 120 &&
      m.units * unitStats(m.R).power > Math.max(n.units * unitStats(n.R).power, B.units * unitStats(B.R).power))) t += 14;
    if (gapOf(a, b) > 120 && !atWar(a, b)) t += 6;                         // far enough apart to have nothing to fight over
  }
  if (n.pers.id === 'warlord') t -= 10;
  if (n.pers.id === 'scholar' || n.pers.id === 'turtle') t += 5;
  if (isP) {
    t -= MODE().hate;                              // Murder mode: they simply don't like you
    if (MODE().smart && yourStrength() > Math.max(...game.nations.filter(m => m.alive).map(m => m.units * unitStats(m.R).power), 1) * 1.3) t -= 10;   // sharp nations distrust the strongest player
  }
  return t;
}
function driftOpinions() {
  const live = game.nations.filter(n => n.alive && n.tiles);
  const ids = ['P', ...live.map(n => n.id)];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j], o = getOp(a, b), t = opTarget(a, b);
    if (Math.abs(o - t) > 0.5) addOp(a, b, Math.sign(t - o) * Math.min(1.2, Math.abs(t - o) * 0.04 + 0.3));
  }
}
// nations decide on war, peace, alliances and trade with each other
function aiRelations() {
  const live = game.nations.filter(n => n.alive && n.tiles && !n.human);   // a friend's realm makes its own choices
  for (const A of live) for (const B of live) {
    if (A.id >= B.id) continue;
    const op = getOp(A.id, B.id), war = atWar(A.id, B.id), touch = canReach(A, B) || canReach(B, A);
    const sa = A.units * unitStats(A.R).power, sb = B.units * unitStats(B.R).power;
    if (!war && touch && !allied(A.id, B.id)) {
      // who might start it: the more aggressive, the more it dislikes the other, the stronger it is, the more boxed in
      for (const [X, Y, sx, sy] of [[A, B, sa, sb], [B, A, sb, sa]]) {
        const cool = game.time - ((X.peaceAt || {})[Y.id] ?? -999) < 150;
        if (cool || !canReach(X, Y)) continue;
        const p = MODE().aiWars * X.pers.aggression * 0.45 * (op < -40 ? 2.2 : op < -10 ? 1.2 : op < 20 ? 0.5 : 0.08) * (sx > sy * 1.3 ? 1.6 : sx < sy * 0.7 ? 0.3 : 1) * ((X.stuck || 0) >= 4 ? 2 : 1);
        if (Math.random() < p) {
          setWar(X.id, Y.id, true); addOp(X.id, Y.id, -25);
          callAllies(Y.id, X.id);
          news(`⚔ War: ${X.short} attacks ${Y.short}`, `${X.full} (${X.pers.name}) has declared war on ${Y.full}.${allied('P', Y.id) ? ' <b>They are your ally.</b>' : ''}`, cares(X) || cares(Y));
          break;
        }
      }
    } else if (war) {
      // peace: when the war is costly, opinions soften, or one side is clearly losing and the winner is content
      const weary = ((A.lost || 0) + (B.lost || 0)) / Math.max(20, A.units + B.units);
      const p = 0.012 + weary * 0.05 + (op > -20 ? 0.03 : 0) + (A.pers.id === 'warlord' || B.pers.id === 'warlord' ? -0.01 : 0);
      if (Math.random() < p) {
        setWar(A.id, B.id, false); addOp(A.id, B.id, 12); A.lost = B.lost = 0;
        (A.peaceAt || (A.peaceAt = {}))[B.id] = game.time; (B.peaceAt || (B.peaceAt = {}))[A.id] = game.time;
        news(`🕊 Peace between ${A.short} and ${B.short}`, `${A.full} and ${B.full} have signed a peace.`, cares(A) || cares(B));
      }
    }
    // alliances: friends band together, especially against a shared enemy (you, perhaps)
    const both = getOp('P', A.id) < -35 && getOp('P', B.id) < -35;   // a shared dislike of you draws them together (more so in Murder mode)
    if (!war && op > (both ? 30 / MODE().gang : MODE().smart ? 22 : 30) && Math.random() < 0.12 * Math.min(2, MODE().talk || 0.5)) {
      const alA = allianceOf(A.id), alB = allianceOf(B.id);
      if (!alA && !alB) {
        const al = makeAlliance(A.id, B.id);
        news(`🤝 ${al.name[4].toUpperCase() + al.name.slice(5)} founded`, `${A.full} and ${B.full} have formed ${al.name}${both ? ', and neither of them likes you' : ''}.`, both || cares(A) || cares(B));
      } else if (alA && !alB && !alA.members.includes('P') && getOp(alA.leader, B.id) > 25) { joinAlliance(alA, B.id); news(`🤝 ${B.short} joins ${alA.name}`, `${B.full} has joined ${alA.name}.`, cares(B)); }
      else if (alB && !alA && !alB.members.includes('P') && getOp(alB.leader, A.id) > 25) { joinAlliance(alB, A.id); news(`🤝 ${A.short} joins ${alB.name}`, `${A.full} has joined ${alB.name}.`, cares(A)); }
    }
    // a falling-out: members who have come to hate each other leave
    if (allied(A.id, B.id) && op < -25) {
      const quitter = A.pers.aggression > B.pers.aggression ? A : B;
      leaveAlliance(quitter.id);
      news(`💔 ${quitter.short} walks out`, `${quitter.full} has left its alliance after a falling-out.`, cares(quitter));
    }
    // trade: friends swap what they have plenty of, and like each other more for it
    if (!war && op > 15 && Math.random() < 0.2 && A.stock && B.stock) {
      const r = RESOURCES[(Math.random() * RESOURCES.length) | 0], give = A.stock[r] > B.stock[r] ? A : B, get = give === A ? B : A, n = Math.min(30, (give.stock[r] - get.stock[r]) / 3);
      if (n > 5 && r !== 'gold') { const pay = Math.min(Math.max(0, get.stock.gold || 0), n * mktPrice(r)); get.stock.gold -= pay; give.stock.gold = (give.stock.gold || 0) + pay; }   // (round 30: the buyer pays the market price in gold, as far as it can)
      if (n > 5) { give.stock[r] -= n; if (n > 12 && game.shipments.length < 8) shipGoods({ side: give.id }, { side: get.id }, { [r]: n }, { maxExp: 60000 });   /* (a short search for the way: two nations' cargo is only a picture on the map; a long one could hold the game up for half a second) */ else get.stock[r] += n; addOp(A.id, B.id, 1.5); for (const [X, Y] of [[A, B], [B, A]]) (X.trades || (X.trades = {}))[Y.id] = ((X.trades || {})[Y.id] || 0) + 0.5; }
    }
  }
  // allies share their science: research goes faster in an alliance (and faster still with a scholar in it)
  for (const al of game.alliances) {
    const ms = al.members.filter(m => m !== 'P').map(m => game.nations[m]).filter(n => n && n.alive);
    const boost = 0.12 + (ms.some(n => n.pers.id === 'scholar') ? 0.08 : 0);
    for (const n of ms) n.rpts += n.people * CFG.research.perPerson * CFG.research.aiMult * boost * 6;
  }
}
// boxed in with nowhere left to grow: a nation with ships sends settlers across the water
function aiOverseas(n) {
  if (!n.R.has('sailing') || n.people < 120 || (n.stuck || 0) < 4 || Math.random() > 0.15) return;
  let best = -1, bd = Infinity;
  for (let k = 0; k < 500; k++) {
    const t = (Math.random() * N) | 0;
    if (!freeLand(t) || biome[t] !== GRASS || depositOf[t] >= 0) continue;
    const x = t % W, y = (t / W) | 0;
    let clear = true;
    for (let dy = -8; dy <= 8 && clear; dy += 2) for (let dx = -8; dx <= 8 && clear; dx += 2) { if (!inb(x + dx, y + dy)) continue; const j = idx(x + dx, y + dy); if (owner[j] || aiOf[j]) clear = false; }
    if (!clear) continue;
    const d = Math.hypot(x - n.lx, y - n.ly);
    if (d < bd && d < 260) { bd = d; best = t; }
  }
  if (best < 0) return;
  const bx = best % W, by = (best / W) | 0;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { if (dx * dx + dy * dy > 17 || !inb(bx + dx, by + dy)) continue; const t = idx(bx + dx, by + dy); if (freeLand(t)) aiClaim(n, t); }
  placeBuilding(best, 'settlement'); game.bldDirty = true;
  n.people -= 30; n.stuck = 0;
  if (n.tiles && Math.hypot(bx - spawn.x, by - spawn.y) < 200) news(`⛵ ${n.short} settles overseas`, `${n.full} has founded a colony across the water.`, false);
}

// ---------- offers: a nation comes to you ----------
function offerTo(n, title, body, yes, no, yesLabel = 'Accept', noLabel = 'Decline', expire = null, counter = null) {
  const btns = [{ label: yesLabel, cls: 'go', act: yes }];
  // countering: their offer goes into your panel with them, for you to change and send back (or a draft of your own)
  btns.push({ label: 'Counter…', act: counter || (() => { dipMsg = `<span class="d">↔ Countering ${n.short}'s offer (${title.replace(/<[^>]+>/g, '')}): set your terms and send them.</span>`; openDiplomacy(n); }) });
  btns.push({ label: noLabel, act: no || (() => {}) });
  notify(`${n.short}: ${title}`, body, btns, expire);
}
const resWord = (o) => Object.entries(o).filter(([, v]) => v >= 1).map(([r, v]) => `${Math.round(v)} ${r}`).join(' and ');
function aiOffers() {
  const C0 = activeCountry();
  if (!C0 || document.querySelectorAll('#notes .nbtns').length >= 2) return;   // don't pile offers up
  const near = n => game.countries.some(c => c.alive && c.tiles && Math.hypot(c.lx - n.lx, c.ly - n.ly) < 260);
  // on Easy only the nations you've dealt with come to you; on Hard they take the initiative more
  const live = game.nations.filter(n => n.alive && n.tiles && !n.human && (MODE().talk > 0 || n.engaged) && (touchesYou(n) || near(n) || Math.abs(getOp('P', n.id)) > 20 || allied('P', n.id)));
  if (!live.length) return;
  const n = live[(Math.random() * live.length) | 0], op = getOp('P', n.id), C = nearestDomain(n.lx, n.ly) || C0;
  if (game.time - (n.offerAt ?? -999) < 420 / Math.max(0.7, MODE().talk || 1)) return;   // each nation proposes something only every 7 minutes or so
  const mine = allianceOf('P'), theirs = allianceOf(n.id);
  const ideas = [];
  // peace, with something to sweeten it, from a nation that's losing
  if (n.hostile && ((n.lost || 0) > n.units * 0.6 || n.units < aiUnitCap(n) * 0.2)) ideas.push('peace');
  // tribute: a strong, aggressive neighbour that doesn't like you
  const needs = aiNeeds(n);
  if (!n.hostile && touchesYou(n) && needs.length && !treaty('nonagg', n.id) && ['warlord', 'raider', 'opportunist'].includes(n.pers.id) && op < 10 && n.units * unitStats(n.R).power > yourStrength() * 1.3) ideas.push('demand');
  if (!n.hostile && op > -30 && n.stock && needs.some(([r]) => C.res[r] > 40)) ideas.push('trade');   // only for what it needs
  if (!n.hostile && touchesYou(n) && op > 0 && !treaty('nonagg', n.id) && fearOf(n) > 1.2 && n.pers.id !== 'warlord') ideas.push('nonagg');
  if (!n.hostile && op > 10 && n.stock && !(game.standing || []).some(o => o.n === n.id) && needs.some(([r]) => r !== 'gold' && C.res[r] > lowOf(C, r) * 3)) ideas.push('standing');
  if (!n.hostile && op > 25 && !treaty('research', n.id) && (n.pers.id === 'scholar' || Math.random() < 0.3)) ideas.push('research');
  if (!n.hostile && op > 50 && !allied('P', n.id) && !(mine && theirs)) ideas.push('ally');
  if (allied('P', n.id)) { const foe = game.nations.find(m => m.alive && atWar(n.id, m.id) && !m.hostile && !allied('P', m.id)); if (foe) ideas.push('help:' + foe.id); }
  if (!ideas.length) return;
  const idea = ideas[(Math.random() * ideas.length) | 0];
  n.offerAt = game.time;
  if (idea === 'trade') {
    // they ask only for what they need (and you have), and pay with what they have most of; friends drive softer bargains
    const want = needs.map(([r]) => r).find(r => C.res[r] > 40);
    const theirs2 = RESOURCES.filter(r => r !== want && r !== 'iron' && !needs.some(([q]) => q === r) && (r !== 'uranium' || n.R.has('fission'))).sort((a, b) => (n.stock[b] || 0) * PRICE[b] - (n.stock[a] || 0) * PRICE[a])[0];
    if (!theirs2 || !want || (n.stock[theirs2] || 0) < 40) return;
    const need = needs.find(([r]) => r === want)[1];
    const giveN = Math.floor(Math.min(n.stock[theirs2] * 0.5, 120)), value = giveN * PRICE[theirs2] * (op > 30 ? 1.15 : op > 0 ? 1 : 0.85);
    const askN = Math.floor(Math.min(C.res[want] * 0.6, value / PRICE[want], need * 1.2));
    if (giveN < 10 || askN < 5) return;
    offerTo(n, 'a trade', `${n.full} offers <b>${giveN} ${theirs2}</b> for <b>${askN} ${want}</b> from ${C.short}.`, () => {
      if (C.res[want] < askN) return toast(`${C.short} no longer has ${askN} ${want}`);
      C.res[want] -= askN; n.stock[theirs2] -= giveN; addOp('P', n.id, 6);
      shipGoods({ side: n.id }, { side: 'P', C }, { [theirs2]: giveN }); shipGoods({ side: 'P', C }, { side: n.id }, { [want]: askN });
      (n.trades || (n.trades = {})).P = (n.trades.P || 0) + 3;
      toast(`Trade agreed with ${n.short}: ${giveN} ${theirs2} is on its way`);
    }, () => addOp('P', n.id, -1), 'Accept', 'Decline', null, () => {
      TR.give = { [want]: askN }; TR.get = { [theirs2]: giveN }; TR.mkt = false;
      showTrade(n.id); TR.msg = `${n.short} offered ${giveN} ${theirs2} for ${askN} ${want}: change it and propose.`; trDraw();
    });
  } else if (idea === 'standing') {
    // a standing order: they'd take a good of yours whenever they run low on it, paying the market price in gold
    const r = needs.map(([q]) => q).find(q => q !== 'gold' && C.res[q] > lowOf(C, q) * 3);
    if (!r) return;
    const amt = Math.max(10, Math.round(Math.min(natWant(n, r), C.res[r] * 0.1) / 10) * 10);
    offerTo(n, 'a standing order', `${n.full} asks for a <b>standing order</b>: whenever they run low on ${r}, ${C.short} sends them <b>${amt} ${r}</b>, and they pay the market price in gold (now about ${fmtG(amt * mktPrice(r))} gold). Either of you can cancel it at any time.`, () => {
      addStanding(n, C, {}, { [r]: amt }, true, 'them'); addOp('P', n.id, 4);
      toast(`Standing order with ${n.short} agreed`);
    }, () => addOp('P', n.id, -1), 'Agree', 'Decline', null, () => { TR.give = { [r]: amt }; TR.get = {}; TR.mkt = true; showTrade(n.id); });
  } else if (idea === 'ally') {
    const join = theirs && !mine;
    offerTo(n, join ? `join ${theirs.name}?` : 'an alliance?', join ? `${n.full} invites you into ${theirs.name}. Allies come to each other's aid, and a betrayal is never forgotten.`
      : mine ? `${n.full} asks to join ${mine.name}.` : `${n.full} proposes an alliance with you.`, () => {
      if (join) joinAlliance(theirs, 'P'); else if (mine) joinAlliance(mine, n.id); else makeAlliance('P', n.id);
      addOp('P', n.id, 10); toast(`You and ${n.short} are now allies.`);
      if (cmdOpen) updateCmdMenu();
    }, () => addOp('P', n.id, -4));
  } else if (idea === 'nonagg' || idea === 'research') {
    offerTo(n, idea === 'nonagg' ? 'a non-aggression treaty?' : 'a research pact?', `${n.full} proposes a ${TREATY[idea].name.toLowerCase()} for ${Math.round(TREATY[idea].T / 60)} minutes. ${TREATY[idea].desc}`, () => {
      signTreaty(n, idea); toast(`${TREATY[idea].name} with ${n.short} signed.`);
    }, () => addOp('P', n.id, -2), 'Sign', 'Decline');
  } else if (idea === 'peace') {
    const gift = {};
    for (const r of ['iron', 'stone', 'wood']) if ((n.stock[r] || 0) > 30) gift[r] = Math.floor(n.stock[r] * 0.3);
    offerTo(n, 'peace?', `${n.full} has had enough of the war and asks for peace${resWord(gift) ? `, offering ${resWord(gift)}` : ''}.`, () => {
      setWar('P', n.id, false); n.lost = 0; addOp('P', n.id, 12);
      for (const r in gift) n.stock[r] -= gift[r];
      if (boxSum(gift)) shipGoods({ side: n.id }, { side: 'P', C }, gift);
      toast(`Peace with ${n.short}.`);
    }, () => addOp('P', n.id, -3), 'Make peace', 'Fight on');
  } else if (idea === 'demand') {
    const need = needs.find(([q]) => C.res[q] > 60);   // they demand what they're short of
    if (!need) return;
    const r = need[0], amt = Math.floor(Math.min(C.res[r] * 0.35, 150, need[1] * 1.3));
    if (amt < 15) return;
    let answered = false;
    const refuse = () => {
      if (answered) return; answered = true;
      addOp('P', n.id, -15);
      if (Math.random() < 0.45 && !n.hostile && !treaty('nonagg', n.id) && !peaceHolds(n)) { setWar('P', n.id, true); n.warSince = game.time; toast(`${n.full} takes your refusal as an insult and declares war!`); callAllies('P', n.id); }
      else toast(`${n.short} grumbles, but backs down for now.`);
    };
    offerTo(n, 'a demand', `${n.full} (${n.pers.name}) demands <b>${amt} ${r}</b> from ${C.short}, "for the sake of peace". Refusing may mean war.`, () => {
      if (answered) return; answered = true;
      const pay = Math.min(amt, C.res[r]); C.res[r] -= pay; addOp('P', n.id, 8);
      if (pay > 0) shipGoods({ side: 'P', C }, { side: n.id }, { [r]: pay });
      toast(`You paid ${n.short} ${Math.round(pay)} ${r}.`);
    }, refuse, 'Pay', 'Refuse', refuse, () => {      // offer less: they take it if it's at least half, or it's a refusal
      if (answered) return;
      setTimeout(refuse, 30000);                   // the question is still theirs: left unanswered (the dialog closed, or ignored), it's a refusal
      const less = Math.floor(amt / 2);
      showModal(`<div class="md-title">Counter ${n.short}'s demand</div><div class="md-body">They demand ${amt} ${r}. Offer: <input id="dm-n" type="number" min="0" max="${amt}" value="${less}"> ${r}<br><span class="d">They may take less if it's enough; if not, it counts as a refusal.</span></div>`,
        [{ label: 'Send', cls: 'go', act: () => {
          if (answered) return;
          const k = Math.max(0, Math.floor(+document.getElementById('dm-n')?.value || 0));
          answered = true;
          if (k >= amt * (0.45 + Math.random() * 0.2) && C.res[r] >= k) { C.res[r] -= k; addOp('P', n.id, 3); if (k > 0) shipGoods({ side: 'P', C }, { side: n.id }, { [r]: k }); notify(`✓ ${n.short} takes ${k} ${r}`, 'They grumble, but accept.'); }
          else { answered = false; refuse(); }
        } }, { label: 'Refuse', act: refuse }]);
    });
  } else if (idea.startsWith('help:')) {
    const foe = game.nations[+idea.slice(5)];
    offerTo(n, 'a call for help', `Your ally ${n.full} is at war with ${foe.full} and asks you to join in.`, () => {
      if (!foe.alive || !n.alive) return toast('That war is already over.');
      setWar('P', foe.id, true); foe.warSince = game.time; addOp('P', foe.id, -35); addOp('P', n.id, 15); callAllies(foe.id, 'P');
      toast(`You declared war on ${foe.short} alongside ${n.short}.`);
    }, () => addOp('P', n.id, -10), 'Declare war', 'Stay out');
  }
}
// once a frame, from the home tick
function stepNationsWorld(dt) {
  if (mpGuest()) return;                           // the host's game makes the nations' decisions
  borderTimer += dt; dipTimer += dt; offerTimer += dt;
  if (borderTimer > 15) { borderTimer = 0; scanAiBorders(); }
  if (dipTimer > 6) {
    dipTimer = 0;
    driftOpinions();
    aiRelations();
    aiBattles();
    for (const n of game.nations) if (n.alive && n.tiles && !n.human) aiOverseas(n);
  }
  if (offerTimer > 100 + Math.random() * 60) { offerTimer = 0; if (game.started && !game.over) aiOffers(); }   // now and then, not all the time
}

