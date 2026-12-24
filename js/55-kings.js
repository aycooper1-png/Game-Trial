'use strict';
// Game Trial · js/55-kings.js · Kings with faces: each nation's king and his sons, what he remembers of you and of the other kings, his portrait (1.82).
// Loaded after 54-goals.js, before game.js.

// =====================================================================================================
// Every real nation has a king (owner, 2026-12-22). He rules the territory he lives in; each of the nation's other
// territories (land across the water, or on another world) is ruled by one of his sons. Kings do not age. When the king's
// territory is conquered he is killed, and the most powerful son left becomes king. The player has no king, nor do the grey
// nations or other players. A king remembers what you did for him and to him ("not just grudges, friendships too"):
// that weighs on the opinion his nation has of you, and a true friend stands by you.
// n.king = { name, no, look, seat (a settlement's tile), mem: { P: [[kind, value, time]], 3: [...] }, sons: [{ name, look, seat, w, land }] }
// (AI's choices: the names, looks, what is remembered and how much, how fast it fades, what friendship and grudges do.)
// =====================================================================================================
const KG = { every: 1, half: 2400, halfDeep: 5400, max: 40, friend: 10, sworn: 25, heir: 0.5 };
const KING_A = ['Al', 'Ber', 'Cor', 'Dra', 'Ed', 'Fen', 'Gar', 'Hal', 'Is', 'Jor', 'Kel', 'Lor', 'Mar', 'Nor', 'Os', 'Per', 'Quin', 'Ro', 'Ser', 'Tor', 'Ul', 'Val', 'Wil', 'Yor', 'Zan'];
const KING_B = ['dric', 'mund', 'ric', 'win', 'gar', 'bert', 'mar', 'ian', 'ander', 'eth', 'olan', 'ulf', 'ius', 'emir', 'aric', 'okh', 'an', 'orin', 'ard', 'esh'];
const ROMAN = ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X', ' XI', ' XII'];
// what a king remembers: [what he says of it (you / another king), the weight added each time, the most it can weigh, does it fade slowly]
const KMEM = {
  war:     ['you marched against him', 'marched against him', -14, -28],
  town:    ['you took his towns', 'took his towns', -3, -20],
  betray:  ['you betrayed your word to him', 'betrayed him', -30, -40, 1],
  nuke:    ['you burned his land with atomic fire', 'burned his land with atomic fire', -36, -40, 1],
  father:  ['you killed his father', 'killed his father', -30, -40, 1],
  shame:   ['you shamed him before the world', 'shamed him before the world', -8, -16],
  against: ['you voted against him in the council', 'voted against him in the council', -6, -12],
  raiders: ['you paid raiders to rob him', 'paid raiders to rob him', -14, -28],
  peace:   ['you made an honourable peace', 'made an honourable peace', 6, 12],
  gift:    ['you sent him gifts', 'sent him gifts', 6, 18],
  trade:   ['you trade fairly with him', 'trades fairly with him', 0.6, 12],
  word:    ['you signed your word and kept it', 'kept its word', 4, 12],
  ally:    ['you stood beside him as an ally', 'stood beside him as an ally', 12, 20, 1],
  aid:     ['you came when he needed you', 'came when he needed it', 14, 28, 1],
  study:   ['your scholars worked side by side', 'shared its scholars', 6, 14],
  vote:    ['you spoke for him in the council', 'spoke for him in the council', 6, 14],
};
const kingly = n => !!n && n.alive && n.tiles > 0 && !n.dumb && !n.human && !n.caretaker;
const kingRnd = (a, b) => hash2(SEED + 17, a * 31 + 7, b * 131 + 3);
// a new face and name for nation n; k tells one of its people from the next
function kingBorn(n, k) {
  const r = q => kingRnd(n.id * 97 + k, q);
  const L = game.more || (game.more = {}), used = L.kn || (L.kn = {});
  let nm = ''; for (let t = 0; t < 12; t++) { nm = KING_A[Math.floor(r(t * 2 + 1) * KING_A.length)] + KING_B[Math.floor(r(t * 2 + 2) * KING_B.length)]; if (!used[nm]) break; }
  used[nm] = 1;
  return { name: nm, look: Math.floor(r(91) * 1e9) };
}
const kingName = n => (n.king ? `King ${n.king.name}${ROMAN[n.king.no] || ''}` : n.short);
// the nation's territories: its towns grouped by the land they stand on (home), and its colonies on other worlds
function kingLands(n, towns) {
  const M = new Map();
  for (const b of towns) { const k = landGroup(b.i), g = M.get(k) || M.set(k, { key: k, w: 0, towns: [], seat: b.i, best: -1, power: 0 }).get(k); const s = (b.tiles || 1) + (b.base || 0); g.towns.push(b.i); g.power += s; if (s > g.best) { g.best = s; g.seat = b.i; } }
  if (n.outposts) for (const w in n.outposts) { const O = n.outposts[w]; if (O && O.tiles > 0) M.set('w' + w, { key: 'w' + w, w: +w, towns: [O.i], seat: O.i, best: 0, power: O.tiles * 0.2 }); }
  return [...M.values()].sort((a, b) => b.power - a.power);
}
let kingNext = 0, kingK = 0;
// a nation or two a second: births, falls and successions (called with the home world in hand, from the nations' step)
function stepKings() {
  if (game.time < kingNext || mpGuest() || (LAB && !LAB.nations && !LAB.kings)) return;
  kingNext = game.time + KG.every;
  const L = game.nations.length;
  for (let k = 0, done = 0; k < L && done < 3; k++) { const n = game.nations[kingK = (kingK + 1) % L]; if (kingly(n)) { kingCheck(n); done++; } }
}
function kingCheck(n) {
  const id = n.id + 1, towns = byType('settlement').filter(b => aiOf[b.i] === id && !underway(b)), lands = kingLands(n, towns);
  n.kTowns = towns.length;
  if (!lands.length) return;                       // no town left: he is with his last soldiers (the nation's end is his)
  let K = n.king;
  if (!K) { const c = lands[0]; K = n.king = { ...kingBorn(n, 0), no: 1 + Math.floor(kingRnd(n.id, 5) * 5), seat: c.seat, w: c.w, mem: {}, sons: [], born: 1 }; }
  const landOfSeat = q => lands.find(g => (g.w || 0) === (q.w || 0) && (g.w ? true : g.towns.includes(q.seat) || (isLand(q.seat) && landGroup(q.seat) === g.key)));
  // the king's own territory
  let home = landOfSeat(K);
  if (!home) {                                     // not one of his towns stands there any more: it was conquered, and he fell with it
    kingFalls(n, lands);
    K = n.king; home = landOfSeat(K) || lands[0];
  }
  if (!home.towns.includes(K.seat)) K.seat = home.seat;   // his town was lost, not his land: he holds court in the next
  // his sons: one for each other territory
  const left = [];
  for (const s of K.sons) { const g = landOfSeat(s); if (!g || g === home || left.some(q => q.land === g.key)) continue; if (!g.towns.includes(s.seat)) s.seat = g.seat; s.land = g.key; s.power = Math.round(g.power); left.push(s); }
  for (const g of lands) if (g !== home && !left.some(s => s.land === g.key)) {
    K.born = (K.born || 1) + 1; left.push({ ...kingBorn(n, K.born), seat: g.seat, w: g.w, land: g.key, power: Math.round(g.power) });
  }
  K.sons = left;
}
// the king's territory is conquered: he is killed; the most powerful son still ruling somewhere takes the crown
function kingFalls(n, lands) {
  const K = n.king, t = K.seat, w = K.w || 0;
  const by = w ? null : owner[t] ? 'P' : aiOf[t] && aiOf[t] !== n.id + 1 ? aiOf[t] - 1 : n.lastBy != null ? n.lastBy : null, killer = by == null ? '' : by === 'P' ? 'your army' : game.nations[by] ? game.nations[by].full : '';
  const heirs = K.sons.filter(s => lands.some(g => (g.w || 0) === (s.w || 0) && (g.w || g.towns.includes(s.seat)))).map(s => ({ s, p: (lands.find(g => (g.w || 0) === (s.w || 0) && (g.w || g.towns.includes(s.seat))) || {}).power || 0 })).sort((a, b) => b.p - a.p);
  const old = kingName(n), h = heirs.length ? heirs[0].s : { ...kingBorn(n, (K.born = (K.born || 1) + 1)), seat: lands[0].seat, w: lands[0].w }, mem = {};
  for (const k in K.mem) { const L = K.mem[k].map(([a, v, at]) => [a, v * KG.heir, at]).filter(q => Math.abs(q[1]) >= 0.5); if (L.length) mem[k] = L; }   // part of the friendships and the grudges pass on
  n.king = { name: h.name, look: h.look, no: 1, seat: h.seat, w: h.w || 0, mem, sons: K.sons.filter(s => s !== h), born: K.born, killed: { name: old, by } };
  if (by != null) kingMem(n.id, by, 'father');
  const text = `${old} was killed when his land fell${killer ? ` to ${killer}` : ''}. ${heirs.length ? `His son ${h.name}, the most powerful left, takes the crown` : `${h.name}, of his blood, takes the crown`} of ${n.full}.`;
  if (by === 'P' || cares(n)) notify('👑 The king is dead', text, null, null, () => openDiplomacy(n), true); else news('👑 The king is dead', text, false);
  evLog('👑', `${old} of ${n.short} was killed; ${kingName(n)} is king`, h.seat % W, (h.seat / W) | 0);
}
// ---------- what he remembers ----------
// side `who` ('P' or a nation) did something to, or for, nation a: his king remembers it (times: several at once)
function kingMem(a, who, kind, times = 1) {
  const n = game.nations[a], M = KMEM[kind];
  if (!n || !n.king || !M || a === who || mpGuest()) return;
  const L = n.king.mem[who] || (n.king.mem[who] = []), e = L.find(q => q[0] === kind), v0 = e ? kingFade(e) : 0, v = M[2] > 0 ? Math.min(M[3], v0 + M[2] * times) : Math.max(M[3], v0 + M[2] * times);
  if (e) { e[1] = v; e[2] = game.time; } else L.push([kind, v, game.time]);
}
const kingFade = ([k, v, t]) => v * Math.pow(0.5, Math.max(0, game.time - t) / (KMEM[k] && KMEM[k][4] ? KG.halfDeep : KG.half));
// how much of a friend (above 0) or an enemy (below) side `who` is to the king of nation a
function kingBond(a, who) {
  const n = game.nations[a], L = n && n.king && n.king.mem[who];
  if (!L) return 0;
  let s = 0; for (const e of L) s += kingFade(e);
  return clamp(s, -KG.max, KG.max);
}
// between two sides, either king's view (an opinion here is one number for the pair)
const kingPair = (a, b) => (a === 'P' ? 0 : kingBond(a, b)) + (b === 'P' ? 0 : kingBond(b, a));
const kingWord = v => (v >= KG.sworn ? 'Sworn friend' : v >= KG.friend ? 'Friend' : v > -KG.friend ? 'No strong feelings' : v > -KG.sworn ? 'Holds a grudge' : 'Blood enemy');
// how likely he is to start a war on side `who`: friends hold back, old wrongs push him on
const kingWarK = (a, who) => { const v = kingBond(a, who); return v >= KG.sworn ? 0.05 : v >= KG.friend ? 0.4 : v <= -KG.sworn ? 1.6 : v <= -KG.friend ? 1.25 : 1; };
// a nation has attacked you: sworn friends who are not bound by any pact may come all the same
function kingRally(attacker) {
  for (const n of game.nations) {
    if (!kingly(n) || n.id === attacker || n.hostile || atWar(n.id, attacker) || allied(n.id, attacker) || allied(n.id, 'P') || kingBond(n.id, 'P') < KG.sworn || Math.random() > 0.45 || !MODE().war) continue;
    setWar(n.id, attacker, true); addOp(n.id, attacker, -20);
    notify(`👑 ${kingName(n)} stands with you`, `"You came when I needed you. Now it is my turn." ${n.full} declares war on ${game.nations[attacker].full}.`, null, null, () => openDiplomacy(n), true);
    evLog('👑', `${kingName(n)} of ${n.short} joined your war out of friendship`, n.lx, n.ly);
  }
}
// ---------- his portrait: drawn once for each face, colours and mood, kept as a picture ----------
const KING_PICS = new Map();
function kingPic(who, hex, mood = 0, size = 96) {
  const key = who.look + hex + mood + size;
  if (KING_PICS.has(key)) return KING_PICS.get(key);
  if (KING_PICS.size > 120) KING_PICS.clear();
  const c = document.createElement('canvas'); c.width = c.height = size * 2; const g = c.getContext('2d'); g.scale(size * 2 / 100, size * 2 / 100);
  kingFace(g, who.look, hex, mood, who.son);
  const u = c.toDataURL('image/png'); KING_PICS.set(key, u); return u;
}
function kingFace(g, look, col, mood, son) {
  const rnd = cRand((look % 2147483000) + 11), pick = a => a[Math.floor(rnd() * a.length)]; rnd(); rnd();
  const skin = pick(['#f1c7a3', '#e2ae86', '#c98d62', '#a86f48', '#7d4f33', '#5c3a27', '#edbb93']), hair = son ? pick(['#2a1d15', '#5a3820', '#8c5a2b', '#1b1b20', '#b5803a']) : pick(['#2a1d15', '#5a3820', '#8c5a2b', '#c9c6c0', '#8f8d8a', '#e9e4da', '#a8482a', '#1b1b20']);
  const wide = 17 + rnd() * 5, long = 21 + rnd() * 5, beard = son ? pick([0, 0, 1, 3]) : pick([0, 1, 2, 2, 3, 4]), style = Math.floor(rnd() * 4), nose = rnd(), crown = Math.floor(rnd() * 3), scar = rnd() < 0.18, eye = pick(['#3b2a1c', '#2c4a6b', '#3f5d3a', '#51504e']);
  const sk2 = cutShade(skin, 0.8), hr2 = cutShade(hair, 0.7), cd = cutShade(col, 0.55), gold = '#eebd3d', goldD = '#a87a18';
  const bg = g.createRadialGradient(50, 40, 8, 50, 50, 70); bg.addColorStop(0, cutShade(col, 1.25)); bg.addColorStop(1, cutShade(col, 0.35)); g.fillStyle = bg; g.fillRect(0, 0, 100, 100);
  g.fillStyle = 'rgba(255,255,255,0.07)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(50, 44); g.arc(50, 44, 80, k * 1.047, k * 1.047 + 0.4); g.closePath(); g.fill(); }
  g.lineJoin = g.lineCap = 'round';
  if (style === 1 || style === 3) { g.fillStyle = hr2; g.beginPath(); g.ellipse(50, 50, wide + 7, long + 8, 0, 0, 7); g.fill(); g.fillRect(50 - wide - 7, 50, wide * 2 + 14, 22); }
  g.fillStyle = cd; g.beginPath(); g.moveTo(4, 100); g.quadraticCurveTo(12, 76, 36, 74); g.lineTo(64, 74); g.quadraticCurveTo(88, 76, 96, 100); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.moveTo(30, 100); g.lineTo(38, 75); g.lineTo(62, 75); g.lineTo(70, 100); g.closePath(); g.fill();
  g.fillStyle = '#f6f2e8'; g.beginPath(); g.moveTo(22, 81); g.quadraticCurveTo(50, 98, 78, 81); g.lineTo(70, 72); g.quadraticCurveTo(50, 86, 30, 72); g.closePath(); g.fill();
  g.fillStyle = '#25211f'; for (const [x, y] of [[30, 80], [39, 85], [50, 87.5], [61, 85], [70, 80]]) { g.beginPath(); g.ellipse(x, y, 1, 2, 0, 0, 7); g.fill(); }
  g.fillStyle = sk2; g.fillRect(43, 62, 14, 15);
  g.fillStyle = sk2; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(50 + s * (wide - 0.5), 51, 3.6, 5.4, 0, 0, 7); g.fill(); }
  g.fillStyle = skin; g.beginPath(); g.moveTo(50 - wide, 44); g.quadraticCurveTo(50 - wide, 28, 50, 28); g.quadraticCurveTo(50 + wide, 28, 50 + wide, 44); g.quadraticCurveTo(50 + wide, 44 + long, 50, 48 + long); g.quadraticCurveTo(50 - wide, 44 + long, 50 - wide, 44); g.fill();
  const sh = g.createLinearGradient(50 - wide, 0, 50 + wide, 0); sh.addColorStop(0, 'rgba(255,255,255,0.14)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = sh; g.fill();
  // beard
  g.fillStyle = hair;
  if (beard === 1 || beard === 2) { const d = beard === 2 ? 16 : 6; g.beginPath(); g.moveTo(50 - wide, 50); g.quadraticCurveTo(50 - wide + 2, 48 + long + d * 0.5, 50, 50 + long + d); g.quadraticCurveTo(50 + wide - 2, 48 + long + d * 0.5, 50 + wide, 50); g.quadraticCurveTo(50 + wide * 0.62, 59, 50 + 8, 57.5); g.quadraticCurveTo(50, 55.5, 42, 57.5); g.quadraticCurveTo(50 - wide * 0.62, 59, 50 - wide, 50); g.fill(); if (beard === 2) { g.strokeStyle = hr2; g.lineWidth = 0.9; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(50 + x, 68); g.quadraticCurveTo(50 + x * 0.8, 76, 50 + x * 0.4, 46 + long + d); g.stroke(); } } }
  if (beard === 4) { g.beginPath(); g.moveTo(43, 64); g.quadraticCurveTo(50, 90, 57, 64); g.fill(); }
  if (beard >= 2) { g.beginPath(); g.moveTo(50, 57.5); g.quadraticCurveTo(43, 54.5, 36, 61); g.quadraticCurveTo(44, 62.5, 50, 59.5); g.quadraticCurveTo(56, 62.5, 64, 61); g.quadraticCurveTo(57, 54.5, 50, 57.5); g.fill(); }
  // eyes and brows: they show what he thinks of you
  const anger = mood < 0 ? -mood : 0, joy = mood > 0 ? mood : 0, ex = wide * 0.43;
  for (const s of [-1, 1]) {
    const x = 50 + s * ex; g.fillStyle = '#fbf8f2'; g.beginPath(); g.ellipse(x, 47, 3.7, joy > 1 ? 2.1 : anger > 1 ? 1.9 : 2.6, 0, 0, 7); g.fill();
    g.fillStyle = eye; g.beginPath(); g.arc(x, 47.1, 1.9, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x, 47.1, 0.9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 0.9, 45.9, 0.8, 0.8);
    g.strokeStyle = sk2; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, 45.6); g.quadraticCurveTo(x, 43.6, x + 4, 45.6); g.stroke();
    g.strokeStyle = hair === '#e9e4da' || hair === '#c9c6c0' ? '#b9b5ad' : hr2; g.lineWidth = 2.3; g.beginPath(); g.moveTo(x - s * 4.6, 41.6 + anger * 1.5 - joy * 0.7); g.quadraticCurveTo(x, 39.6 - joy, x + s * 5, 41.4 - anger * 0.7); g.stroke();
  }
  if (anger > 1) { g.strokeStyle = sk2; g.lineWidth = 0.9; for (const x of [-1.4, 1.4]) { g.beginPath(); g.moveTo(50 + x, 40); g.lineTo(50 + x * 0.8, 43.5); g.stroke(); } }
  g.strokeStyle = sk2; g.lineWidth = 1.7; g.beginPath(); g.moveTo(50.5, 46); g.quadraticCurveTo(54 + nose * 2.5, 53, 53 + nose * 1.5, 54.5); g.quadraticCurveTo(50, 56.5, 47.6, 54.4); g.stroke();
  g.strokeStyle = beard ? '#6a2f28' : cutShade(skin, 0.55); g.lineWidth = 1.7; g.beginPath(); g.moveTo(45, 62 + (anger ? 1 : 0)); g.quadraticCurveTo(50, 62 + joy * 2.4 - anger * 2.2, 55, 62 + (anger ? 1 : 0)); g.stroke();
  if (scar) { g.strokeStyle = 'rgba(150,60,50,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(50 + ex - 1, 38); g.lineTo(50 + ex + 3.5, 56); g.stroke(); }
  // hair, then the crown (a son wears a plain circlet)
  g.fillStyle = hair; g.beginPath(); g.moveTo(50 - wide - 1.5, 48); g.quadraticCurveTo(50 - wide - 3, 25, 50, 24); g.quadraticCurveTo(50 + wide + 3, 25, 50 + wide + 1.5, 48); g.quadraticCurveTo(50 + wide - 1, 37, 50 + wide * 0.55, 34); g.quadraticCurveTo(style === 2 ? 58 : 50, style === 0 ? 38 : 33, 50 - wide * 0.55, 35); g.quadraticCurveTo(50 - wide + 1, 38, 50 - wide - 1.5, 48); g.fill();
  const y = 33, w = wide + 2; g.fillStyle = gold; g.strokeStyle = goldD; g.lineWidth = 0.9;
  if (son) { g.beginPath(); g.moveTo(50 - w, y - 3); g.quadraticCurveTo(50, y + 2, 50 + w, y - 3); g.lineTo(50 + w, y + 0.5); g.quadraticCurveTo(50, y + 5.5, 50 - w, y + 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(50, y + 1.6, 2, 0, 7); g.fill(); return; }
  g.beginPath(); g.moveTo(50 - w, y); const pts = crown === 1 ? 7 : 5, top = crown === 2 ? 15 : 19;
  for (let k = 0; k < pts; k++) { const a = 50 - w + (2 * w) * (k / (pts - 1)); g.lineTo(a, y - (k % 2 && crown === 1 ? top * 0.62 : top)); if (k < pts - 1) g.lineTo(a + w / (pts - 1), y - 7.5); }
  g.lineTo(50 + w, y); g.quadraticCurveTo(50, y + 5, 50 - w, y); g.closePath(); g.fill(); g.stroke();
  for (let k = 0; k < pts; k++) { const a = 50 - w + 2 * w * (k / (pts - 1)); g.fillStyle = k % 2 ? '#fff3cf' : col; g.beginPath(); g.arc(a, y - (k % 2 && crown === 1 ? top * 0.62 : top) - 1, 1.8, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#d0213a'; g.beginPath(); g.ellipse(50, y - 2.2, 2.6, 2.1, 0, 0, 7); g.fill(); g.fillStyle = '#2f7de1'; for (const s of [-1, 1]) { g.beginPath(); g.arc(50 + s * w * 0.55, y - 2.8, 1.6, 0, 7); g.fill(); }
}
// ---------- in the diplomacy panel ----------
const kingMood = n => { const v = kingBond(n.id, 'P') + getOp('P', n.id) * 0.25 - (n.hostile ? 12 : 0); return v > 22 ? 2 : v > 7 ? 1 : v < -22 ? -2 : v < -7 ? -1 : 0; };
function kingSays(n) {
  const v = kingBond(n.id, 'P'), P = n.pers.id;
  if (n.hostile) return v >= KG.friend ? 'It pains me that it came to this.' : P === 'warlord' || P === 'raider' ? 'Bring your best. I will bring mine.' : 'You chose this road. Walk it.';
  if (v >= KG.sworn) return 'My friend. My door, my table and my army are yours.';
  if (v >= KG.friend) return 'You have dealt well with me. I do not forget it.';
  if (v <= -KG.sworn) return 'There is blood between us. Choose your words with care.';
  if (v <= -KG.friend) return 'I remember what you did. Speak, and be brief.';
  return { warlord: 'Strength is the only language I trust. Are you strong?', expander: 'The world is wide. See that you leave some of it to me.', turtle: 'Good walls make good neighbours.', scholar: 'Sit. Tell me what your people have learned.', opportunist: 'There is a price for everything. What are you selling?', raider: 'Nice towns you have. It would be a shame.' }[P] || 'Speak.';
}
function kingHtml(n) {
  const K = n.king;
  if (!K) return '';
  const v = kingBond(n.id, 'P'), L = (K.mem.P || []).map(e => [e[0], kingFade(e)]).filter(e => Math.abs(e[1]) >= 1).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 3);
  const best = game.nations.filter(m => m.id !== n.id && m.king && m.alive).map(m => [m, kingBond(n.id, m.id)]).filter(e => Math.abs(e[1]) >= KG.friend).sort((a, b) => b[1] - a[1]);
  const fr = best.filter(e => e[1] > 0).slice(0, 2).map(e => e[0].short), en = best.filter(e => e[1] < 0).slice(-2).map(e => e[0].short);
  return `<div class="king"><img src="${kingPic(K, n.hex, kingMood(n))}" alt="${kingName(n)}, ${kingWord(v).toLowerCase()}" width="84" height="84"><div class="kg-t"><b>${kingName(n)}</b> <span class="kg-w ${v >= KG.friend ? 'g' : v <= -KG.friend ? 'r' : 'd'}">${v >= KG.friend ? '♥' : v <= -KG.friend ? '⚔' : '·'} ${kingWord(v)}</span>
    <div class="kg-q">“${kingSays(n)}”</div>${L.length ? `<div class="kg-m">He remembers: ${L.map(([k, x]) => `<span class="${x > 0 ? 'g' : 'r'}">${KMEM[k][0]}</span>`).join(', ')}.</div>` : ''}
    ${fr.length || en.length ? `<div class="kg-m">${fr.length ? `Friend of ${fr.join(' and ')}. ` : ''}${en.length ? `Feuds with ${en.join(' and ')}.` : ''}</div>` : ''}</div></div>
    ${K.sons.length ? `<div class="kg-sons">${K.sons.slice().sort((a, b) => (b.power || 0) - (a.power || 0)).slice(0, 4).map((s, k) => `<span title="Rules ${s.w ? WORLDS[s.w].name : 'a territory across the water'}${k ? '' : ' · the most powerful: the next king'}"><img src="${kingPic({ ...s, son: 1 }, n.hex, 0, 40)}" alt="" width="30" height="30">${s.name}${k ? '' : ' <em>heir</em>'}<small>${s.w ? WORLDS[s.w].short : 'overseas'}</small></span>`).join('')}</div>` : ''}`;
}
