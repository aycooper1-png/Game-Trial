'use strict';
// Game Trial · js/45-realm.js · Your people: a hidden mood in each territory, and the realm's events (golden ages, triumphs, festivals, statues, strikes and the like).
// Part 45 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-14: events inside your own land, "other than just porters going on strike", each with reasons that make
// it more or less likely: a golden age for caring for your people a long time, a triumph for winning a big or dangerous
// war, and more. Picked from a list: golden age (+10% gold), triumph (no paying gold), harvest festival (a notable
// surplus only), jubilee (a yes / no offer), statues (only for deeds beyond the norm; several looks), peace and
// prosperity warming the nations, loyal volunteers, a great inventor, the strike (gold and hard work; much rarer when
// things are good; dearer), war weariness and deserters (gently), war refugees, petitions (not too often), space-age
// moments. The mood is hidden and kept for each territory. The nations get golden ages and war weariness too, kept cheap.
// On Peaceful only you can start a war (1.65.2), so the bad events of war come only then; those of your own mismanagement
// (strikes, deserters) always may (1.65.1). Each event says different things depending on how you have played and how it came
// about. The king himself, breakaways, riots, grand openings and the rest wait on the brainstorm page.
// Every number marked (AI's) was chosen by the AI; the owner gave the 10% of a golden age.

const RLM = {
  every: 2,                                        // seconds between looks at the realm
  base: 55,                                        // a territory's mood with nothing for or against it (0 to 100)
  ga: { need: 900, last: 600, rest: 600, great: 2700, gold: 0.10, grow: 0.10 },   // golden age: 15 min of care, lasts 10; a great one after 45 unbroken (AI's; 10% owner's)
  tri: { atkFor: 300, atk: 0.15, fearFor: 600, fear: 1.25, mood: 15, statues: 3 },   // triumph (AI's)
  fest: { grow: 0.15, mood: 8, gain: 1.5, minutes: 8 },   // harvest festival: stores up by half and by 8 minutes of eating over a season (AI's)
  jub: { every: 2400, mood: 12, gold: 0.05, goldMin: 50, wheatS: 60 },   // jubilee: every 40 minutes, an offer (AI's)
  statue: 5,                                       // what a statue adds to its territory's mood (AI's)
  peace: { streak: 600, mood: 65, every: 120, cap: 50 },   // peace and prosperity: +1 opinion every 2 min, up to 50 (AI's)
  vol: { mood: 75, share: 0.02, min: 3, max: 40 },   // loyal volunteers (AI's)
  inv: { need: 1200, share: 0.4, rest: 1800 },     // a great inventor (AI's)
  strike: { perHauler: 15, min: 120 },             // the strike's price (owner: dearer; AI's numbers)
  weary: { after: 1200, low: 30, work: 0.95 },     // war weariness, gently (AI's)
  desert: { after: 60, every: 60, share: 0.03 },   // deserters, gently (AI's)
  ref: { shots: 3, share: 0.04, max: 30, rest: 240 },   // war refugees (AI's)
  pet: { every: [1500, 2100], time: 480, good: 10, bad: 3 },   // petitions, not too often (AI's)
  space: 10, home: 8,                              // a first in space cheers everyone; colonists far from home get homesick (AI's)
  nation: { per: 3, need: 900, last: 600, rest: 1200, news: 600 },   // the nations' golden ages, kept cheap (AI's)
};
const pickOne = a => a[(Math.random() * a.length) | 0];
// the realm-wide state, saved with the game
function realmG() {
  if (game.realm) return game.realm;
  const G = game.realm = { all: 0, jub: game.time + RLM.jub.every, pet: null, petAt: game.time + RLM.pet.every[0], firsts: [], tri: 0, fear: 0, tris: 0,
    peaceT: 0, ppAt: 0, ppTold: 0, uniT: 0, invAt: -1e9, selfT: 0, statues: [], lost: (game.style && game.style.lost) || 0, free: null };
  for (const P of WORLDS) if (P.id && worldGenerated(P.id) && worldData[P.id] && worldData[P.id].g.countries.some(c => c.alive)) G.firsts.push(P.id);   // a game from before: no party for old news
  return G;
}
const realmOf = C => C.realm || (C.realm = { m: 60, ok: 0 });
// what the realm's events do to the rest of the game (called from the code that does the work)
const realmGoldK = C => (C && C.realm && C.realm.ga > game.time ? 1 + RLM.ga.gold : 1) * (C && C.realm && C.realm.weary ? RLM.weary.work : 1);
const realmWorkK = C => (C && C.realm && C.realm.weary ? RLM.weary.work : 1);
const realmGrowK = C => (C && C.realm ? (C.realm.ga > game.time ? 1 + RLM.ga.grow : 1) * (C.realm.fest > game.time ? 1 + RLM.fest.grow : 1) : 1);
const realmAtkK = () => (game.realm && game.realm.tri > game.time ? 1 + RLM.tri.atk : 1);
const realmFearK = () => (game.realm && game.realm.fear > game.time ? RLM.tri.fear : 1);
// On Peaceful the bad events that come from war (weariness, refugees) only come in a war you started (the only kind there,
// 1.65.2); those of your own mismanagement (strikes, deserters) always may (1.65.1, owner)
// gold that came in by trade: counted (for what the golden age says) and raised in a golden age
function realmGoldIn(C, g) {
  if (!C || !(g > 0)) return g;
  const R = realmOf(C); R.gT = (R.gT || 0) + g;
  return g * (R.ga > game.time ? 1 + RLM.ga.gold : 1);
}
// a banner for the realm: in co-op the friend sees it too
function rNote(title, body, at, w = WORLD) {
  const go = at != null ? () => { if (WORLD !== w) return toast('That is on another world.'); cam.anim = null; cam.x = at % W + 0.5; cam.y = ((at / W) | 0) + 0.5; cam.zoom = Math.max(cam.zoom, 6); } : null;
  notify(title, body, go ? [{ label: 'Show me', act: go }] : null, null, go, true);
  chronBanner(title, body);                        // (1.82) the chronicle
  if (MP.role === 'host' && !mpRival()) mpSend({ t: 'rnote', title, body });
}
// how the player has played this game, for what the people say
function realmStyle() {
  const S = game.style || {}, w = typeof worldsWithYou === 'function' ? worldsWithYou().length : 1;
  return { war: (S.wars || 0) >= 2, peace: !(S.wars || 0), hungry: (S.hungry || 0) >= 300, space: w >= 2, betray: (S.betray || 0) >= 1, lost: (S.lost || 0) >= 60 };
}
const bigTown = C => settlementsOf(C).sort((a, b) => (b.lvl || 0) - (a.lvl || 0) || (b.base || 0) - (a.base || 0))[0] || null;
const townName = (C, S) => (S ? placeName(0, S.i % W, (S.i / W) | 0) : C.short);

// ---------- the step: every 2 s, each territory on each world, then the realm, then a few nations ----------
let rmT = 0;
function realmStep(dt) {
  if ((LAB && !LAB.rm) || TUT.on) return;
  rmT += dt;
  if (rmT < RLM.every) return;
  const step = rmT; rmT = 0;
  const G = realmG(), t = game.time;
  G.all = (G.all || 0) * Math.exp(-step / 600);
  // tiles lost to enemies since the last look: the realm mourns them (on the home world)
  const lostNow = (game.style && game.style.lost) || 0, newLoss = Math.max(0, lostNow - (G.lost || 0)); G.lost = lostNow;
  G.mSum = 0; G.mN = 0; G.allSelf = true; G.nSelf = 0;
  forWorlds(() => {
    const busy = {}, cars = {};
    for (const v of game.cars) { cars[v.country] = (cars[v.country] || 0) + 1; if (v.job) busy[v.country] = (busy[v.country] || 0) + 1; }
    const statues = {};
    for (const k of STATUE_TYPES) for (const b of byType(k)) if (b.type === k && owner[b.i]) { const C = countryAt(b.i); if (C) statues[C.id] = (statues[C.id] || 0) + 1; }
    for (const C of game.countries) if (C.alive && C.tiles && C.people > 0) {
      if (!WORLD && newLoss) { const R = realmOf(C); R.loss = Math.min(15, (R.loss || 0) + newLoss * 0.3); }
      realmTerritory(C, step, G, cars[C.id] ? (busy[C.id] || 0) / cars[C.id] : 0.5, statues[C.id] || 0);
    }
  });
  realmRealm(step, G);
  realmNations();
}
// one territory: its mood, a golden age, a festival, deserters, refugees, homesickness, rising from ruin, people moving
// out when it is overfull, a petition
function realmTerritory(C, dt, G, busyNow, nStat) {
  const R = realmOf(C), t = game.time, home = !WORLD;
  R.busy = (R.busy == null ? busyNow : R.busy + (busyNow - R.busy) * Math.min(1, dt / 60));
  R.bonus = (R.bonus || 0) * Math.exp(-dt / 600); R.loss = (R.loss || 0) * Math.exp(-dt / 600);
  const eat = Math.max(1e-3, C.eat || 0), mins = (C.res.wheat || 0) / eat / 60, gold = C.res.gold || 0;
  // the mood (hidden): food, water, gold, the haulers' work, the war, what has happened lately
  let m = RLM.base;
  if (C.hungry) m -= 30; else if (mins >= 5 && (C.rates.wheat || 0) >= 0) m += 12; else if (mins >= 2) m += 5;
  if (C.thirsty) m -= 30;
  if (gold >= 300) m += 8; else if (gold < 20) m -= 10;
  if (R.busy > 0.9) m -= 8; else if (R.busy < 0.6) m += 3;
  if (!home && mins < 5) m -= RLM.home;            // homesick, far from home, unless the stores are full
  if (R.ga > t) m += 8;
  m += R.bonus + (G.all || 0) + nStat * RLM.statue - R.loss - (R.wearyK || 0);
  m = clamp(m, 0, 100);
  R.m = (R.m == null ? m : R.m + (m - R.m) * Math.min(1, dt / 90));
  G.mSum += R.m; G.mN++;
  R.self = !C.hungry && !C.thirsty && (C.prod.wheat || 0) >= eat * 0.999 && (worldWet(WORLD) || (C.rates.water || 0) >= 0);
  if (!R.self) G.allSelf = false; else G.nSelf++;
  R.gM = (R.gM || 0) + (C.goldRate || 0) * dt;    // gold from the mines (what the golden age will say)
  // a golden age: fed, watered and paid for 15 minutes on end (the owner's example)
  const good = !C.hungry && !C.thirsty && mins >= 3 && gold >= 100 && R.m >= 60;
  if (C.hungry || C.thirsty) {
    if (R.ok >= 300 || R.ga > t) R.gM = R.gT = 0;
    R.ok = 0;
    if (R.ga > t) { R.ga = t; rNote('🍂 The Golden Age is over', `Hunger has come to ${C.short}, and with it the end of its golden age.`); }
  } else if (good) R.ok += dt; else R.ok = Math.max(0, R.ok - dt);
  if (!(R.ga > t) && R.ok >= RLM.ga.need && t >= (R.gaEnd || -1e9) + RLM.ga.rest) realmGolden(C, R);
  if (!R.great && R.ok >= RLM.ga.great) { R.great = 1; realmGreatGolden(C, R); }
  // a harvest festival: a season that left the stores far fuller (a notable surplus, owner)
  const sk = Math.floor(t / CLIM.season);
  if (C.hungry) R.hs = 1;
  if (R.sk !== sk) {
    if (R.sk != null && !R.hs && (C.res.wheat || 0) >= (R.w0 || 0) * RLM.fest.gain && (C.res.wheat || 0) - (R.w0 || 0) >= eat * 60 * RLM.fest.minutes) realmFestival(C, R);
    R.sk = sk; R.w0 = C.res.wheat || 0; R.hs = 0;
  }
  // war weariness, gently: a long war with losses wears the people down; very low, they work a little slower
  const war = game.nations.filter(n => n.alive && n.hostile), longest = war.reduce((a, n) => Math.max(a, t - ((n.war0 && n.war0.at) || n.warSince || t)), 0);
  R.wearyK = longest >= RLM.weary.after ? Math.min(10, (longest - RLM.weary.after) / 120 + R.loss * 0.5) : 0;
  if (!R.weary && R.wearyK > 0 && R.m < RLM.weary.low) {
    R.weary = 1;
    const S = realmStyle();
    rNote('🕯 The people are tired of war', pickOne(S.war ? [`${C.short} has buried too many of its sons and daughters in your wars. Its people work slower and pray for peace.`, `War after war: ${C.short} is worn out. Work slows a little until peace, or a victory worth the cost.`]
      : [`This war has gone on long enough for the people of ${C.short}. They work a little slower until it ends, or until a victory lifts their spirits.`, `Funerals and empty seats at every table: ${C.short} longs for peace. Work slows a little.`]), bigTown(C) && bigTown(C).i);
  }
  if (R.weary && (!war.length || R.m >= RLM.weary.low + 15)) { R.weary = 0; if (war.length) toast(`${C.short}'s spirits are up again.`); }
  // deserters, gently: troops left hungry slip away
  R.hungT = C.hungry ? (R.hungT || 0) + dt : 0;
  if (R.hungT >= RLM.desert.after && t >= (R.desT || 0) + RLM.desert.every) {
    let gone = 0, where = null;
    for (const g of garrisons()) if (owner[g.i] && countryAt(g.i) === C && (g.units || 0) >= 5) { const k = Math.max(1, Math.floor(g.units * RLM.desert.share)); g.units -= k; gone += k; where = where || g; }
    if (gone) {
      R.desT = t;
      if (!R.desTold) { R.desTold = 1; rNote('🥾 Deserters', `With nothing in ${C.short}'s granaries, hungry soldiers are slipping away from their forts: ${gone} gone so far. Feed them and they'll stay.`, where && where.i); }
      else toast(`${gone} hungry soldiers deserted in ${C.short}`);
    }
  }
  if (!C.hungry) R.desTold = 0;
  // war refugees: when shells keep falling on a territory, some of its people flee
  if (R.shots >= RLM.ref.shots && t - (R.shotT || -1e9) < 60 && t >= (R.refT || -1e9) + RLM.ref.rest) realmRefugees(C, R);
  // homesick colonists
  if (!home && R.m < 35 && !R.homeTold) { R.homeTold = 1; rNote('🏠 Homesick colonists', `The colonists of ${C.short} miss home. Fuller stores, a supply rocket or a good harvest would cheer them up.`, bigTown(C) && bigTown(C).i); }
  if (R.m > 50) R.homeTold = 0;
  // rising from ruin: a territory hit hard by a disaster that comes back to its old size without going hungry
  if (R.ruin) {
    if (C.hungry || t - R.ruin.t > 1200) R.ruin = null;
    else if (t - R.ruin.t >= 300 && C.people >= R.ruin.p && !R.rebuilt) { R.rebuilt = 1; const S = bigTown(C); realmStatue('statue6', C, `the people of ${C.short}, who rose again from ${R.ruin.what || 'the disaster'}`, pickOne([`${C.short} was shaken to its roots. Not a single person went hungry while it rebuilt, and now it is as large as ever. Its people have raised a statue: the Rebuilder.`, `From the rubble, ${C.short} built itself back, stronger. In ${townName(C, S)} a bronze figure with a hammer now stands on cracked stone.`])); R.ruin = null; }
  }
  // (owner, item 16: "not an event, that should be normal as long as there is a place to go") more people than a
  // territory has room for move to another of yours on the same world with room, rather than drift away
  if (C.cap > 0 && C.people > C.cap + 1) {
    const D = game.countries.filter(q => q.alive && q !== C && q.tiles && (q.cap || 0) - q.people >= 1).sort((a, b) => ((b.cap || 0) - b.people) - ((a.cap || 0) - a.people))[0];
    if (D) { const k = Math.min(C.people - C.cap, (D.cap || 0) - D.people); C.people -= k; D.people += k; if (k >= 5 && t >= (R.moveT || -1e9) + 120) { R.moveT = t; toast(`${Math.round(k)} people moved from crowded ${C.short} to ${D.short}`); } }
  }
  // a petition, when one is due and this territory has a need
  if (G.pet && G.pet.c === C.id && G.pet.w === WORLD) realmPetCheck(C, R, G);
  else if (!G.pet && t >= G.petAt && Math.random() < 0.5) realmPetition(C, R, G);
}
function realmGolden(C, R) {
  const t = game.time, S = realmStyle(), trade = (R.gT || 0) > (R.gM || 0) * 0.6, town = bigTown(C);
  R.ga = t + RLM.ga.last; R.gaEnd = R.ga; R.gaN = (R.gaN || 0) + 1;
  const lines = [];
  if (WORLD) lines.push(`Under a black sky, ${C.short} thrives: full granaries, water flowing, gold in the vaults. A golden age, far from home.`);
  else {
    if (trade) lines.push(`Caravans and cargo crowd ${C.short}'s roads. Coin flows in from every market: the people say you have led them into a golden age.`);
    else lines.push(`The mines of ${C.short} glitter and the granaries overflow. Nobody can remember the last hungry winter: a golden age has begun.`);
    if (S.hungry) lines.push(`They remember the hungry years. Now the granaries are full and the coffers heavy: ${C.short} hails a golden age, and your name with it.`);
    if (S.war) lines.push(`For once the drums are quiet. Fed, watered and paid, ${C.short} enters a golden age.`);
    if (R.gaN > 1) lines.push(`Again! ${C.short} enters another golden age. The old folk say they have never known such times.`);
  }
  rNote('🌟 A Golden Age', `${pickOne(lines)} <b>For 10 minutes: 10% more gold from mines and trade, and faster growth.</b>`, town && town.i);
  R.gM = R.gT = 0;
}
function realmGreatGolden(C, R) {
  const S = bigTown(C);
  realmStatue('statue1', C, `the people of ${C.short}, after 45 minutes of plenty without a hungry day`,
    pickOne([`Forty-five minutes of plenty without a single hungry day. The people of ${C.short} have raised a golden statue of you in ${townName(C, S)}.`,
      `Nobody in ${C.short} has gone hungry in living memory. They have gilded a statue of you, a sheaf of wheat held high.`]));
}
function realmFestival(C, R) {
  const t = game.time, S = bigTown(C), y = S ? (S.i / W) | 0 : C.ly, winter = typeof seasonAt === 'function' && seasonAt(y) === 3;
  R.fest = t + CLIM.season; R.bonus = (R.bonus || 0) + RLM.fest.mood;
  const mega = game.buildings.some(b => b.type === 'farm4' && owner[b.i] && countryAt(b.i) === C);
  const lines = [WORLD ? `The greenhouses of ${C.short} have outdone themselves. The colonists hold a harvest festival under the dome.`
    : mega ? `The mega farms of ${C.short} brought in a mountain of grain. The whole territory turns out for the harvest festival.`
    : `The granaries of ${C.short} are bursting. Music, dancing and fresh bread: a harvest festival!`];
  if (winter && !WORLD) lines.push(`Even with winter at the door, ${C.short} has grain to spare. They celebrate with a harvest festival.`);
  rNote('🎉 A harvest festival', `${pickOne(lines)} <b>The people grow faster this season.</b>`, S && S.i);
}
function realmRefugees(C, R) {
  const t = game.time, n = Math.min(RLM.ref.max, Math.floor(C.people * RLM.ref.share));
  R.refT = t; R.shots = 0;
  if (n < 3) return;
  const D = game.countries.filter(q => q.alive && q !== C && q.tiles && (q.cap || 0) - q.people >= n / 2).sort((a, b) => ((b.cap || 0) - b.people) - ((a.cap || 0) - a.people))[0];
  C.people -= n; R.bonus = (R.bonus || 0) - 3;
  const S = bigTown(C);
  if (D) { const k = Math.min(n, Math.floor((D.cap || 0) - D.people)); D.people += k; rNote('🧳 War refugees', `Shells keep falling on ${C.short}. ${n} people have fled to ${D.short}, which takes them in.`, S && S.i); }
  else rNote('🧳 War refugees', `Shells keep falling on ${C.short}. ${n} people have fled, with nowhere of yours to go.`, S && S.i);
}
// an enemy shell aimed at your land (from the nations' guns): refugees count them
function realmShot(x, y) {
  const i = idx(clamp(Math.floor(x), 0, W - 1), clamp(Math.floor(y), 0, H - 1)), C = owner[i] ? countryAt(i) : null;
  if (!C) return;
  const R = realmOf(C), t = game.time;
  R.shots = t - (R.shotT || -1e9) < 60 ? (R.shots || 0) + 1 : 1; R.shotT = t;
}
// a disaster damaged one of your buildings: a hard hit (three in two minutes) starts the clock on rising from ruin
function realmHit(b) {
  if (!b || !owner[b.i]) return;
  const C = countryAt(b.i);
  if (!C) return;
  const R = realmOf(C), t = game.time;
  if (t - (R.hitT || -1e9) > 120) { R.hits = 0; R.hitP = C.people; }
  R.hits = (R.hits || 0) + 1; R.hitT = t;
  if (R.hits >= 3 && !R.ruin && !R.rebuilt) R.ruin = { p: R.hitP || C.people, t, what: 'the disaster' };
}
// ---------- petitions: a town asks for something (not too often) ----------
const farmsOf = C => game.buildings.filter(b => owner[b.i] && CFG.buildings[b.type] && CFG.buildings[b.type].farm && countryAt(b.i) === C).length;
function realmPetition(C, R, G) {
  const t = game.time, eat = Math.max(1e-3, C.eat || 0), mins = (C.res.wheat || 0) / eat / 60, towns = settlementsOf(C), asks = [];
  const S0 = bigTown(C);
  if (mins < 3) asks.push({ k: 'farm', n0: farmsOf(C), i: S0 && S0.i, say: (town) => `The people of ${town} are worried about food. They ask you for <b>a new farm</b> in ${C.short}.` });
  if (!game.buildings.some(b => b.type === 'granary' && owner[b.i] && countryAt(b.i) === C) && mins < 10) asks.push({ k: 'granary', i: S0 && S0.i, say: (town) => `The people of ${town} want to be ready for lean times. They ask for <b>a granary</b> in ${C.short}.` });
  const lone = towns.filter(S => S !== S0 && !roadTouch(S.i));
  if (lone.length && game.buildings.some(b => owner[b.i] && countryAt(b.i) === C && roadTouch(b.i))) { const S = lone[0]; asks.push({ k: 'road', s: S.i, i: S.i, town: S, say: () => `The townsfolk of ${placeName(0, S.i % W, (S.i / W) | 0)} feel cut off. They ask for <b>a road to their town</b>.` }); }
  if (!worldWet(WORLD) && CFG.buildings.melter && game.research.done.has(CFG.buildings.melter.tech) && !game.buildings.some(b => b.type === 'melter' && owner[b.i] && countryAt(b.i) === C)) asks.push({ k: 'melter', i: S0 && S0.i, say: (town) => `The people of ${town} ration every drop. They ask for <b>an ice melter</b> in ${C.short}.` });
  if (!asks.length) return;
  const A = pickOne(asks);
  G.pet = { c: C.id, w: WORLD, k: A.k, n0: A.n0 || 0, s: A.s, until: t + RLM.pet.time };
  G.petAt = t + RLM.pet.every[0] + Math.random() * (RLM.pet.every[1] - RLM.pet.every[0]);
  rNote('📜 A petition', `${A.say(townName(C, S0))} Do it within ${Math.round(RLM.pet.time / 60)} minutes and they will love you for it.`, A.i);
}
function realmPetCheck(C, R, G) {
  const P = G.pet, t = game.time;
  let done = false;
  if (P.k === 'farm') done = farmsOf(C) > P.n0;
  else if (P.k === 'granary') done = game.buildings.some(b => b.type === 'granary' && owner[b.i] && countryAt(b.i) === C && !underway(b));
  else if (P.k === 'road') done = P.s == null || !buildingAt(P.s) || roadTouch(P.s);
  else if (P.k === 'melter') done = game.buildings.some(b => b.type === 'melter' && owner[b.i] && countryAt(b.i) === C && !underway(b));
  if (done) { G.pet = null; R.bonus = (R.bonus || 0) + RLM.pet.good; rNote('🙏 Petition granted', pickOne([`${C.short} is delighted: you listened. They won't forget it.`, `Cheers in ${C.short}! The petition was granted and the people sing your praises.`])); }
  else if (t > P.until) { G.pet = null; R.bonus = (R.bonus || 0) - RLM.pet.bad; notify('📜 A petition ignored', `${C.short} grumbles: its petition went unanswered.`, null, null, null, false); }
}

// ---------- the realm as a whole: triumph's glow, the jubilee, a great inventor, peace and prosperity, space ----------
function realmRealm(dt, G) {
  const t = game.time, avg = G.mN ? G.mSum / G.mN : 60;
  if (G.pet && !game.countries.length) G.pet = null;
  // the jubilee: every 40 minutes of your reign, an offer of a feast (yes or no, owner)
  if (t >= G.jub) {
    G.jub = t + RLM.jub.every;
    onWorld(0, () => {
      const Cs = game.countries.filter(c => c.alive && c.tiles);
      if (!Cs.length) return;
      const cap = Cs.slice().sort((a, b) => b.people - a.people)[0], all = Cs.reduce((a, c) => a + Math.max(0, c.res.gold || 0), 0);
      const g = Math.max(RLM.jub.goldMin, Math.round(all * RLM.jub.gold)), wh = Math.round(Cs.reduce((a, c) => a + (c.eat || 0), 0) * RLM.jub.wheatS), yrs = Math.max(1, Math.round(t / (CLIM.season * 4)));
      notify('👑 A jubilee', `${yrs} year${yrs === 1 ? '' : 's'} on the throne! The people of ${cap.short} want to hold a feast in your honour. It costs <b>${g} gold</b> and <b>${wh} wheat</b>; everyone's spirits rise.`,
        [{ label: 'Hold the feast', cls: 'go', act: () => onWorld(0, () => {
          if ((cap.res.gold || 0) < g || (cap.res.wheat || 0) < wh) return toast(`${cap.short} hasn't the gold or the wheat for a feast just now.`);
          cap.res.gold -= g; cap.res.wheat -= wh; G.all = (G.all || 0) + RLM.jub.mood;
          rNote('🎊 The jubilee feast', pickOne([`Bonfires on every hill and bread for everyone: the realm drinks to your health.`, `Bunting in every street of ${cap.short}. The jubilee feast will be talked about for years.`]));
        }) }, { label: 'Not this year', act: () => {} }], null, null, true);
    });
  }
  // loyal volunteers: an enemy wave reaches a territory whose people are content: some of them join its fort, once a war
  onWorld(0, () => {
    for (const r of game.raids) {
      if (r.done || r.vol || r.lx == null) continue;
      r.vol = 1;
      const n = game.nations[r.n], C = liveCountry(r.dom) || nearestDomain(r.lx, r.ly);
      if (!n || !n.war0 || n.war0.vol || !C || !C.realm || C.realm.m < RLM.vol.mood) continue;
      const g = garrisons().filter(q => owner[q.i] && countryAt(q.i) === C).sort((a, b) => Math.hypot(a.i % W - r.lx, ((a.i / W) | 0) - r.ly) - Math.hypot(b.i % W - r.lx, ((b.i / W) | 0) - r.ly))[0];
      if (!g) continue;
      const k = clamp(Math.floor(C.people * RLM.vol.share), RLM.vol.min, RLM.vol.max);
      g.units = (g.units || 0) + k; C.people = Math.max(1, C.people - k); n.war0.vol = 1;
      rNote('🛡 Loyal volunteers', pickOne([`${n.full} has come for ${C.short}, but its people love their home: ${k} volunteers have marched into the fort to defend it.`, `"Not one step further!" ${k} of ${C.short}'s people have taken up arms against ${n.short} and joined the garrison.`]), g.i, 0);
    }
  });
  // a great inventor: a university well funded for 20 minutes running pushes the current research ahead
  const RS = game.research, u = typeof myUni === 'function' ? myUni() : null;
  if (u && !u.unpaid && !game.uniOff && uniWheatK > 0.95 && RS.cur) G.uniT += dt; else G.uniT = 0;
  if (G.uniT >= RLM.inv.need && t >= G.invAt + RLM.inv.rest && RS.cur && TECH[RS.cur]) {
    G.uniT = 0; G.invAt = t;
    const cost = techCost(RS.done, RS.cur);
    RS.pts = Math.min(cost * 0.99, (RS.pts || 0) + cost * RLM.inv.share);
    rNote('💡 A great inventor', pickOne([`A brilliant young mind at your university has cracked a stubborn problem: <b>${TECH[RS.cur].name}</b> leaps ahead.`, `Your well-paid scholars are on fire. One of them, working through the night, has pushed <b>${TECH[RS.cur].name}</b> far ahead.`]));
  }
  // peace and prosperity: a long peace in a contented realm slowly warms every nation to you (owner's item 7)
  const atWar = game.nations.some(n => n.alive && n.hostile);
  G.peaceT = atWar ? 0 : G.peaceT + dt;
  if (G.peaceT >= RLM.peace.streak && avg >= RLM.peace.mood && t >= G.ppAt + RLM.peace.every) {
    G.ppAt = t;
    let warmed = 0;
    for (const n of game.nations) if (n.alive && !n.dumb && !n.human && n.knowsP && getOp('P', n.id) < RLM.peace.cap) { addOp('P', n.id, 1); warmed++; }
    if (warmed && !G.ppTold) { G.ppTold = 1; rNote('🕊 Word of a happy realm', 'Travellers tell of your peaceful, prosperous realm. The nations are slowly warming to you.'); }
  }
  if (atWar) G.ppTold = 0;
  // a first in space: a landing on a new world, a first colony
  for (const P of WORLDS) if (P.id && !G.firsts.includes(P.id) && worldGenerated(P.id) && worldData[P.id] && worldData[P.id].g.countries.some(c => c.alive)) {
    G.firsts.push(P.id); G.all = (G.all || 0) + RLM.space;
    const first = G.firsts.length === 1;
    rNote(first ? '🚀 A first in space!' : `🚀 A new world: ${P.name}`, first ? `Your people have set foot on ${P.name}! Every street at home is out celebrating. Spirits soar across the realm.` : `A colony on ${P.name}! The realm celebrates another world made home.`);
  }
  // the Star-Gazer: every world you have settled feeds itself, for 20 minutes running
  G.selfT = G.allSelf && G.nSelf && worldsWithYou().length >= 2 ? G.selfT + dt : 0;
  if (G.selfT >= 1200 && !G.statues.includes('statue4')) {
    G.statues.push('statue4');
    realmStatue('statue4', null, 'the people of every world you settled, each feeding itself', `Every world you have settled now feeds itself: grain under every sky and water in every dome. The people have raised the Star-Gazer in your honour.`);
  }
  // the Gardener of Worlds: Aries made to breathe
  if (!G.statues.includes('statue5') && worldGenerated(2) && worldData[2] && worldData[2].g.countries.some(c => c.alive) && terraFrac(2) >= 0.85) {
    G.statues.push('statue5');
    onWorld(2, () => { const C = game.countries.filter(c => c.alive && c.tiles).sort((a, b) => b.people - a.people)[0]; if (C) realmStatue('statue5', C, 'the people of Aries, a dead world you made to breathe', `Aries breathes! Rain falls on red soil and grass grows where nothing ever grew. The colonists have raised the Gardener of Worlds in your honour.`); });
  }
  // Liberty: you broke free of an overlord and held on to your land for ten minutes
  if (G.free && t - G.free.t >= 600) {
    const free = !protOf('P'), tiles = onWorld(0, () => game.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0));
    if (free && tiles >= G.free.tiles * 0.8 && !G.statues.includes('statue7')) { G.statues.push('statue7'); realmStatue('statue7', null, 'a free people, after you broke the overlord\'s chains', `Ten minutes free, and still standing tall. Your people have raised Liberty in your honour: a torch held high, the overlord's chains broken at its feet.`); }
    G.free = null;
  }
}
// you defied an overlord as its vassal: ten minutes on, Liberty, if you held your ground
function realmFreed(p) {
  if (!p || p.kind !== 'subject') return;
  const G = realmG();
  G.free = { t: game.time, tiles: onWorld(0, () => game.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0)) };
}
// ---------- triumphs: a big or dangerous war won ----------
// the war's end: did you win, and was it big (60+ tiles taken or 15+ minutes) or dangerous (their army at least yours at the start)?
function realmWarEnd(n, dead = false) {
  const w = n.war0;
  if (!w || w.done || (LAB && !LAB.rm)) return;
  w.done = 1;
  const t = game.time, G = realmG(), S = game.style || {};
  const took = Math.max(0, (w.tiles || 0) - n.tiles), myLost = Math.max(0, (S.lost || 0) - (w.myLost || 0));
  const beaten = dead || warLosing(n) >= 0.5;
  if (!beaten || took <= myLost) return;
  const long = t - (w.at || t) >= 900, danger = w.them != null && w.you != null && w.them >= w.you, big = took >= 60 || long;
  if (!big && !danger && !dead) return;
  const grandD = danger && w.them >= 2 * w.you, grandC = dead && w.myTiles != null && (w.tiles || 0) > w.myTiles;
  G.tri = t + RLM.tri.atkFor; G.fear = t + RLM.tri.fearFor; G.all = (G.all || 0) + RLM.tri.mood;
  forWorlds(() => { for (const C of game.countries) if (C.realm) { C.realm.weary = 0; C.realm.loss = 0; } });
  const St = realmStyle(), cap = onWorld(0, () => game.countries.filter(c => c.alive).sort((a, b) => b.people - a.people)[0]), cn = cap ? cap.short : 'your capital';
  const lines = [];
  if (dead) lines.push(`${n.full} is no more. The streets of ${cn} fill with banners as your army marches home in triumph.`);
  if (danger) lines.push(`They had the bigger army. You won anyway. ${cn} throws a triumph the old songs will remember.`);
  if (!w.byYou) lines.push(`${n.full} came to take your land and went home with nothing. The people line the roads to cheer the defenders.`);
  if (took >= 60) lines.push(`${took} tiles taken from ${n.short}. Garlands, trumpets, and a triumph through ${cn}.`);
  if (St.war && !dead) lines.push(`Another war, another triumph. The crowds in ${cn} know the parade route by heart now.`);
  if (!lines.length) lines.push(`Victory over ${n.full}! ${cn} throws a triumph in your honour.`);
  typeof musCue === 'function' && musCue('triumph');
  typeof sfx === 'function' && sfx('win');
  rNote('🏛 A Triumph', `${pickOne(lines)} <b>For 5 minutes your troops fight harder, and for 10 the nations think twice before crossing you.</b>`);
  if ((grandD || grandC) && (G.tris || 0) < RLM.tri.statues) {
    G.tris = (G.tris || 0) + 1;
    if (!w.byYou && grandD) realmStatue('statue3', null, `the defenders who beat back ${n.full}, twice your strength`, `${n.full} came with twice your strength, and lost. Your people have built an Arch of Triumph to remember it.`);
    else realmStatue('statue2', null, `the victory over ${n.full}`, grandC ? `${n.full}, once bigger than your whole realm, is gone. Your people have cast a Victory Rider in bronze.` : `Against twice your strength, you won. Your people have cast a Victory Rider in bronze.`);
  }
}
// ---------- statues: the people raise one (never built by hand); C null = your capital on the home world ----------
const STATUE_TYPES = ['statue1', 'statue2', 'statue3', 'statue4', 'statue5', 'statue6', 'statue7'];
function realmStatue(type, C, why, text) {
  const put = () => {
    const D = C || game.countries.filter(c => c.alive && c.tiles).sort((a, b) => b.people - a.people)[0];
    if (!D) return false;
    const S = bigTown(D);
    if (!S) return false;
    const sx = S.i % W, sy = (S.i / W) | 0;
    for (let r = 2; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = sx + dx, y = sy + dy;
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x;
      if (!owner[i] || countryAt(i) !== D || !isLand(i) || building[i] || NET[i] || depositOf[i] >= 0) continue;
      const b = placeBuilding(i, type);
      b.why = why; b.when = Math.round(game.time);
      game.bldDirty = true;
      rNote(`🗽 ${CFG.buildings[type].name}`, text, i);
      return true;
    }
    return false;
  };
  if (C) return put();
  return onWorld(0, put);
}
// ---------- the nations: golden ages and war weariness, a few nations a look (kept cheap: owner) ----------
let rmNi = 0;
function realmNations() {
  const N = game.nations, t = game.time, G = game.realm;
  if (!N.length) return;
  for (let k = 0; k < Math.min(RLM.nation.per, N.length); k++) {
    const n = N[rmNi = (rmNi + 1) % N.length];
    if (!n.alive || n.human) continue;
    const R = n.rm || (n.rm = { ok: 0, t }), d = t - R.t; R.t = t;
    const peace = !n.hostile && !warsOf(n.id).length, full = n.cap > 0 && n.people >= n.cap * 0.85;
    R.ok = peace && full ? R.ok + d : 0;
    if (R.ok >= RLM.nation.need && !(n.ga > t) && t >= (R.end || -1e9) + RLM.nation.rest) {
      n.ga = t + RLM.nation.last; R.end = n.ga; R.ok = 0;
      if (n.knowsP && !n.dumb && G && t >= (G.natNews || -1e9) + RLM.nation.news) { G.natNews = t; notify(`📰 ${n.short}'s golden age`, `${n.full} is prospering: full granaries and a fat treasury. Its people grow faster and its coffers fill quicker for a while.`, null, null, null, false); }
    }
    n.weary = !!(n.hostile && n.war0 && t - (n.war0.at || t) >= RLM.nation.need && warLosing(n) >= 0.5);
  }
}
const natGrowK = n => (n.ga > game.time ? 1.1 : 1);   // a nation's golden age: 10%, as yours
