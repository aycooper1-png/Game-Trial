'use strict';
// Game Trial · js/57-chronicle.js · The realm's chronicle: a book that writes itself as you play, a chapter for each age, with an epilogue (1.82).
// Loaded after 56-council.js, before game.js.

// =====================================================================================================
// The chronicle (owner, 2026-12-22: "make it epic"). Every moment that matters gets a sentence in an old storyteller's voice,
// under the age it happened in; each chapter opens with a picture of that age. It hangs on the event log (evLog), the banners of
// the realm's events (rNote), new ages, first buildings and round numbers of people. A win or your fall writes the epilogue.
// game.more.chron = { from, ch: [{ e: era, t, l: [[time, text, x, y, w]] , p, k }], seen: { key: 1 }, s: [[time, people, land]], end }
// (AI's choices: the wording, the pictures, what is worth a line. At most 60 lines a chapter; the curve is one point a minute.)
// =====================================================================================================
const CHR = { max: 60, every: 60, next: 0 };
const chronG = () => { const M = moreG(); return M.chron || (M.chron = { from: Math.round(game.time), ch: [], seen: {}, s: [] }); };
const chronPick = (a, k = 0) => a[Math.floor(hash2(SEED, Math.round(game.time) + 13, k + 7 + (chronG().ch.slice(-1)[0] || { l: [] }).l.length) * a.length) % a.length];
const chronMe = () => cutMain().name;
const ORD = n => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n - 1] || `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`;
function chronWhen() { const y = 1 + Math.floor(game.time / 1920), q = ['spring', 'summer', 'autumn', 'winter'][Math.floor(game.time / 480) % 4]; return `in the ${q} of the ${ORD(y)} year`; }
const chronCap = s => s[0].toUpperCase() + s.slice(1);
// a line; key: only the first time
function chronAdd(text, { x, y, w, key } = {}) {
  if ((LAB && !LAB.wins) || (!game.started && game.time < 1)) return;
  const B = chronG(); if (key) { if (B.seen[key]) return; B.seen[key] = 1; }
  const e = realmEra(); let c = B.ch[B.ch.length - 1];
  if (!c || c.e !== e) { c = { e, t: Math.round(game.time), l: [] }; B.ch.push(c); }
  const last = c.l[c.l.length - 1]; if (last && last[1] === text) return;
  c.l.push([Math.round(game.time), text, x != null && isFinite(x) ? Math.round(x) : null, y != null && isFinite(y) ? Math.round(y) : null, w == null ? WORLD : w]);
  if (c.l.length > CHR.max) c.l.splice(1, 1);
}
// the event log's entries, told as a story
function chronEvent(ic, s, x, y, w) {
  const at = { x, y, w }, me = chronMe(); let m;
  const T = L => chronAdd(chronPick(L), at);
  if (/^(War|Peace) with /.test(s)) { const nm = s.replace(/^\w+ with /, ''), n = game.nations.find(q => q.full === nm || q.short === nm); if (n && n.dumb) return; }   // (the grey nations' skirmishes are no history)
  if (ic === '⚔' && (m = s.match(/^War with (.+)$/))) return T([`${chronCap(chronWhen())} the drums were beaten, for war had come with ${m[1]}.`, `Then came the war with ${m[1]}. Mothers counted their sons, and smiths did not sleep.`, `${m[1]} and ${me} took up arms against each other ${chronWhen()}.`]);
  if (ic === '🕊' && (m = s.match(/^Peace with (.+)$/))) return T([`Peace was made with ${m[1]}, and the swords went back above the hearths.`, `${chronCap(chronWhen())} the war with ${m[1]} ended. Those who came home planted trees.`]);
  if (ic === '🏰' && (m = s.match(/^You took a town from (.+)$/))) return T([`A town of ${m[1]} opened its gates to the banners of ${me}.`, `The army of ${me} took a town from ${m[1]}, and the bells there rang a new tune.`]);
  if (ic === '🏚' && (m = s.match(/^(.+) took one of your towns$/))) return T([`A dark day: ${m[1]} took one of our towns. Its name is still spoken at table.`, `${m[1]} broke through, and a town was lost.`]);
  const dead = nm => { const n = game.nations.find(q => q.full === nm || q.short === nm); return n && n.king ? ` ${kingName(n)} fell with it.` : ''; };
  if (ic === '💀' && (m = s.match(/^You conquered (.+)$/))) return T([`So ended ${m[1]}.${dead(m[1])} Its last city opened to ${me} ${chronWhen()}, and its songs are sung in our halls now.`]);
  if (ic === '💀' && (m = s.match(/^(.+) conquered (.+)$/))) return T([`Far off, ${m[1]} swallowed ${m[2]} whole.${dead(m[2])} Travellers spoke of it for a generation.`]);
  if (ic === '💀' && (m = s.match(/^(.+) has fallen$/))) return T([`${m[1]} was no more. Grass grows in its streets.`]);
  if (ic === '🏳') return T([`${s.replace(' has fallen', '')} was lost to us. The chronicler sets down his pen here for a while.`]);
  if (ic === '👑' && (m = s.match(/^(King .+) of (.+) was killed; (King .+) is king$/))) return T([`${m[1]} of ${m[2]} was killed when his land fell, and ${m[3]} wore the crown before it was cold.`, `They say ${m[1]} of ${m[2]} died with his sword in his hand. ${m[3]} rules there now, and remembers.`]);
  if (ic === '👑' && (m = s.match(/^(King .+) joined your war out of friendship$/))) return T([`No treaty bound him, yet ${m[1]} rode to our side. Friendship was reason enough.`]);
  if (ic === '🏛' && /founded/.test(s)) return T([`${chronCap(chronWhen())} the kings of the world sat down at one table. ${me} had a chair there too.`]);
  if (ic === '🏛' && /year of science/.test(s)) return /passed/.test(s) ? chronAdd('The kings agreed on one thing: that they knew too little. For a while lamps burned late in every capital of the world.', { key: 'sci' + realmEra() }) : null;
  if (ic === '🏛' && /passed: Ban nuclear/.test(s)) return chronAdd('The kings laid their hands on one page and swore never to burn a city with the fire of the atom. The ink was dry before the doubts were.', { key: 'ban' + realmEra() });
  if (ic === '🏛' && (m = s.match(/^The council passed: (.+)$/))) return T([`The council of kings resolved: ${m[1][0].toLowerCase() + m[1].slice(1)}.`]);
  if (ic === '☢') return T([`${me} broke the ban of the council, and the sky burned. No one who saw it speaks of it.`]);
  if (ic === '🥈') return T([`The honour went elsewhere: ${s.replace(' won by', ' was first in the world by')}. ${me} endured.`]);
  if (/^You reached the science victory/.test(s)) return chronAdd(`There was nothing left in the books that ${me} had not written there. The wise were pleased for an evening. In the morning they looked at the borders again.`, { key: 'ms' });
  if (/^You reached the diplomacy victory/.test(s)) return chronAdd(`For once every king alive called ${me} a friend on the same day. It was written down at once, in case it did not last.`, { key: 'md' });
  if (ic === '🏆' || (ic === '🔬' || ic === '🕊') && /^You won by/.test(s)) return chronEnd(ic === '🏆' ? 'conquest' : ic === '🔬' ? 'science' : 'diplomacy');
}
// the realm's own banners (golden ages, triumphs, statues, festivals, strikes...)
function chronBanner(title, body) {
  const t = title.replace(/<[^>]+>/g, ''), b = String(body || '').replace(/<b>[\s\S]*?<\/b>/g, '').replace(/<[^>]+>/g, '').trim(), first = (b.match(/^.*?[.!?](?=\s|$)/) || [b])[0];
  if (/golden age/i.test(t)) chronAdd(`They called it the golden age. ${first}`);
  else if (/Triumph/.test(t)) chronAdd(first || b);
  else if (/🗽/.test(t)) chronAdd(first || b);
  else if (/festival|jubilee/i.test(t)) chronAdd(first, { key: 'fest' + realmEra() });
  else if (/inventor/i.test(t)) chronAdd(first);
}
const CHR_FIRST = {
  settlement: 'A second fire was lit on the horizon: a new settlement, and the first road between two hearths.', port: 'The first port was built, and the sea stopped being the end of the world.', base: 'A barracks was raised. From then on some slept lighter, and all slept safer.',
  fort: 'The first walls of a fortress rose. Peace, the masons said, is made of stone.', university: 'The university opened its doors. Old men wept, and children asked why.', station: 'Iron rails were laid, and the first train came in screaming. Dogs hid. Children ran after it.',
  airport: 'A machine left the ground and did not fall. The first airport was built round the field where it happened.', reactor: 'They split what cannot be split, and by its light the nights grew short.', pad: 'A tower was built that pointed straight up. Everyone knew what for.', computer: 'The first thinking machine was switched on. It asked for more power.',
  telescope: 'A great glass eye was turned to the sky, and the sky turned out to be full.', silo: 'Holes were dug that everybody hoped would never open.', farm4: 'Fields were ploughed as far as the eye could see, and hunger became a word for old people.', datacenter: 'Halls were filled with machines that never sleep.',
};
function chronBuilt(type) { if (CHR_FIRST[type] && (type !== 'settlement' || byType('settlement').filter(b => owner[b.i]).length > 1)) chronAdd(CHR_FIRST[type], { key: 'b:' + type }); }
const CHR_AGE = [
  ['The first fires', 'Before there were roads there were footpaths, and before there were kings there were stories.'], ['The age of bronze and marble', 'Men learned to write, and at once began to write down who owed them what.'], ['The age of walls', 'Bells, banners, and stone upon stone.'],
  ['The age of new eyes', 'Printed pages went further than any army, and came back with questions.'], ['The age of smoke', 'The rivers turned wheels, the wheels turned the world, and the sky turned grey.'], ['The age of engines', 'Everything grew faster, and nobody could say where they were all going.'],
  ['The age of the atom', 'They held a small sun in their hands, and their hands shook.'], ['The age of rockets', 'For the first time a mother could look up at night and say: your father is there.'], ['The age of many worlds', 'Home was no longer a place, but a direction.'], ['The age of stars', 'The chronicler has no words for this. He writes them all the same.'],
];
const CHR_DAWN = [null, 'the first scribe of ME cut a mark in wet clay. Nobody could stop him after that.', 'ME built in stone, and for the first time its people made things meant to outlive them.', 'a book was printed in ME, and by winter a thousand people held the same thought at once.',
  'the first engine coughed, caught and ran. Horses in ME looked up, and did not like what they heard.', 'the streets of ME were lit by wire. The night, which had belonged to wolves and thieves, was given back.', 'the wise of ME opened the smallest thing there is, and found the greatest inside it.',
  'the people of ME looked up and stopped wondering who lived there. They had decided to go.', 'a child of ME asked which of the lights was home. It was a fair question by then.', 'ME ran out of sky, and began on the stars.'];
const CHR_TECH = { wheel: 'Somebody rolled a log, and somebody else had the sense to cut it thin. Nothing in the realm stood still again.', irrigation: 'Water was taught to walk to the fields. The old gods of rain were thanked politely, and visited less.', sailing: 'A tree was hollowed, pushed out, and came back with fish. The next one went further.', gunpowder: 'The alchemists were looking for eternal life. What they found was louder.', printing: 'Ink, lead and a wine press: with these three things a printer changed more than any king.',
  steam: 'Fire was locked in an iron belly and put to work. It has not had a day off since.', railways: 'Two straight lines were drawn across the realm. A week of walking became an afternoon.', electricity: 'Lightning was brought indoors, where it proved useful and well mannered.', radio: 'A voice crossed the mountains without a mouth. Old women made the sign against evil, then asked to hear it again.', flight: 'Two men, some cloth and a hill. The fall took longer than expected, and that was the whole invention.',
  fission: 'They found a fire that needs no wood and leaves no smoke, and is not safe to stand beside.', nukes: 'The weapon worked. The ones who had built it walked home without speaking.', computing: 'A machine was asked a question that would have taken a man his life. It answered before he sat down.', spaceflight: 'There was a new kind of door, and it opened upwards.', domes: 'They learned to carry a little weather with them, under glass.', dyson: 'Drawings were made of a cloak for the sun. Nobody laughed, which was how they knew the age had changed.', casimir: 'It was shown that empty space is not empty, and can be made to push. Somebody folded a sheet of paper, touched the two ends together, and said no more.' };
function chronAge(e) { const B = chronG(), p = B.ch[B.ch.length - 1]; if (p) { p.p = Math.round(game.population || 0); p.k = game.research.done.size; } const A = CHR_DAWN[e]; if (A) chronAdd(`${chronCap(chronWhen())} ${A.replace(/ME/g, chronMe())}`, { key: 'age' + e }); }
let chronHeard = 0;
function stepChronicle() {
  if ((LAB && !LAB.wins) || game.time < CHR.next || WORLD !== 0) return;
  CHR.next = game.time + 5; const B = chronG();
  if (!B.ch.length) chronAdd(B.from > 120 ? `The early years of ${chronMe()} were never written down. The chronicler takes up his pen ${chronWhen()}, with ${fmtNum(game.population || 0)} souls to write about.` : `In the beginning there were ${Math.round(game.population || 98)} people, a field, a forest and a hill of stone. They called the place ${chronMe()}, and it was enough.`, { key: 'start' });
  const p = game.population || 0; for (const [n, s] of [[500, 'five hundred'], [1000, 'a thousand'], [5000, 'five thousand'], [10000, 'ten thousand'], [50000, 'fifty thousand'], [100000, 'a hundred thousand'], [500000, 'half a million'], [1000000, 'a million']]) if (p >= n && !B.seen['p' + n]) { const old = B.from > 120 && game.time - B.from < 10; if (old) B.seen['p' + n] = 1; else chronAdd(`They counted the people ${chronWhen()}, and the count came to ${s}. It was done again to be sure.`, { key: 'p' + n }); }
  const fresh = !B.seen.t0; B.seen.t0 = 1;           // (what was so before the chronicle began is not news)
  const once = (k, on, text, o) => { if (!on || B.seen[k]) return; if (fresh) B.seen[k] = 1; else chronAdd(text, { ...o, key: k }); };
  for (const t in CHR_TECH) once('t:' + t, game.research.done.has(t), CHR_TECH[t]);
  for (const n of realNations()) if (allied('P', n.id)) once('al' + n.id, true, `${kingName(n)} of ${n.short} and the people of ${chronMe()} swore to stand together. They cut one loaf in two and ate it, which is how it was done.`, { x: n.lx, y: n.ly });
  for (const pr of game.protect || []) if (pr.r === 'P' && game.nations[pr.s]) once('pr' + pr.s, true, `${game.nations[pr.s].full} asked for the shelter of ${chronMe()}, and was given it.`, { x: game.nations[pr.s].lx, y: game.nations[pr.s].ly });
  { const H = game.countries.find(c => c.alive && c.hungry); once('hun' + realmEra(), !!H, H ? `It was a hungry season${H.short ? ` in ${H.short}` : ''}. Bread was weighed like silver, and nobody left a crust.` : '', H ? { x: H.lx, y: H.ly } : {}); }
  for (const [q, w] of [[1000, 'A rider could no longer cross the realm in a day.'], [5000, 'The mapmakers asked for larger paper.'], [20000, 'There were villages that paid their taxes and had never met anyone who had seen the capital.'], [80000, 'It was said the sun had to work hard to find a morning when it was not shining on us.']]) once('land' + q, game.ownedCount >= q, w);
  for (const P of WORLDS) if (P.id && worldGenerated(P.id) && !B.seen['w' + P.id] && onWorld(P.id, () => game.countries.some(c => c.alive && c.tiles > 0))) chronAdd(`Under another sky, a door was opened and a foot set down. There are people of ${chronMe()} on ${P.name} now.`, { key: 'w' + P.id, w: P.id });
  if (workDone() && !B.seen.work) chronAdd(dysonStage() === 'done' ? 'A swarm of mirrors was hung round the sun. They had put a harness on the day itself.' : 'An engine was finished that folds the dark like cloth. The stars were suddenly near.', { key: 'work' });
  if (!B.s.length || game.time - B.s[B.s.length - 1][0] >= CHR.every) { B.s.push([Math.round(game.time), Math.round(p), game.ownedCount || 0]); if (B.s.length > 240) B.s = B.s.filter((q, k) => k % 2 === 0 || k === B.s.length - 1); }
  if (game.over && !B.end) chronEnd('fall');
}
function chronEnd(kind) {
  const B = chronG(), me = chronMe(), was = B.end; if (was && (was.k === 'conquest' || was.k === kind)) return;
  const n = B.ch.reduce((a, c) => a + c.l.length, 0), T = { conquest: `And so there was one banner over all the world, and it was the banner of ${me}. No king was left to envy it, and none to share the view. Those who come after will ask how it was done. It is all written here.`,
    science: `And so ${me} came to know what can be known, and built what could not be built. The old questions were answered. By morning there were new ones. That was the best of it.`, diplomacy: `And so the nations stood together, and ${me} stood in the middle of them. No great wall was broken for it, and no great song was written. There was only a long table, and a place for everyone.`,
    fall: `And so ${me} fell, as all things do. The fields went back to grass and the roads to footpaths. But somebody carried this book out of the fire, or you would not be reading it.` };
  B.end = { k: kind, t: Math.round(game.time), s: T[kind], n };
}
// ---------- the pictures: each age's town against its sky ----------
const CHR_SKY = [['#f3b57a', '#7a5a86', '#3b3a4a'], ['#ffe0a8', '#7fb0cf', '#5b6a3f'], ['#e7c6a0', '#6f86a8', '#3d4a35'], ['#ffd9a0', '#c98d8a', '#574a4a'], ['#c9a585', '#6d6a72', '#2f2c30'], ['#ffd2a6', '#4e6f9e', '#26303f'], ['#c8f0e4', '#3f7f8c', '#1d3038'], ['#ffb27a', '#3a2f66', '#15162c'], ['#e59bd0', '#3b1f5e', '#120d28'], ['#8fd3ff', '#10123a', '#05060f']];
function chronPicture(e, seed) {
  const k = 'c' + e + seed; chronPicture.m = chronPicture.m || new Map(); if (chronPicture.m.has(k)) return chronPicture.m.get(k);
  const c = document.createElement('canvas'), w = c.width = 900, h = c.height = 300, g = c.getContext('2d'), r = cRand(seed * 31 + e * 977 + 5), S = CHR_SKY[Math.min(9, e)];
  const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, S[1]); sk.addColorStop(0.72, S[0]); g.fillStyle = sk; g.fillRect(0, 0, w, h);
  if (e >= 7) { g.fillStyle = '#fff'; for (let q = 0; q < 150; q++) { g.globalAlpha = 0.25 + r() * 0.7; g.fillRect(r() * w, r() * h * 0.6, r() < 0.1 ? 2.2 : 1.2, 1.2); } g.globalAlpha = 1; }
  const sx = w * (0.2 + r() * 0.6), sy = h * 0.36, sR = e >= 8 ? 70 : 34, gl = g.createRadialGradient(sx, sy, 4, sx, sy, sR * 4); gl.addColorStop(0, 'rgba(255,240,200,0.75)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
  g.fillStyle = e >= 8 ? '#d9b48a' : '#fff3d2'; g.beginPath(); g.arc(sx, sy, sR, 0, 7); g.fill(); if (e >= 8) { g.strokeStyle = 'rgba(255,230,190,0.6)'; g.lineWidth = 7; g.beginPath(); g.ellipse(sx, sy, sR * 1.7, sR * 0.36, -0.3, 0, 7); g.stroke(); }
  const hill = (y0, a, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); let y = y0; const f1 = 0.004 + r() * 0.004, f2 = 0.013 + r() * 0.01, p = r() * 9; for (let x = 0; x <= w; x += 6) g.lineTo(x, y + Math.sin(x * f1 + p) * a + Math.sin(x * f2 + p * 2) * a * 0.35); g.lineTo(w, h); g.closePath(); g.fill(); return x => y + Math.sin(x * f1 + p) * a + Math.sin(x * f2 + p * 2) * a * 0.35; };
  const mix = q => cutShade(S[2], q); hill(h * 0.62, 26, mix(1.9)); hill(h * 0.71, 20, mix(1.45)); const gy = hill(h * 0.8, 9, S[2]), dk = mix(0.62), lit = e >= 4 ? '#ffe08a' : '#ffbf6a';
  const box = (x, W2, H2) => { const y = gy(x + W2 / 2); g.fillStyle = dk; g.fillRect(x, y - H2, W2, H2 + 12); return y; }, win = (x, y, n = 1) => { g.fillStyle = lit; for (let q = 0; q < n; q++) if (r() < 0.75) g.fillRect(x, y + q * 9, 3, 4.5); };
  const roof = (x, W2, y, H2) => { g.fillStyle = dk; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + W2 / 2, y - H2); g.lineTo(x + W2 + 3, y); g.closePath(); g.fill(); };
  const n = 15 + e; for (let q = 0; q < n; q++) {
    const x = w * (0.1 + 0.8 * (q + r() * 0.6) / n), mid = 1 - Math.abs(x / w - 0.5) * 1.5;
    if (e === 0) { const y = gy(x), z = 15 + r() * 9; g.fillStyle = dk; g.beginPath(); g.arc(x, y + 2, z, Math.PI, 0); g.fill(); roof(x - z, z * 2, y - z * 0.4, z); if (r() < 0.5) win(x - 1.5, y - 7); }
    else if (e === 1) { const W2 = 32 + r() * 26, H2 = 20 + mid * 26, y = box(x, W2, 4); g.fillRect(x, y - H2, W2, 6); for (let p = 2; p < W2 - 2; p += 8) g.fillRect(x + p, y - H2, 3.6, H2); roof(x, W2, y - H2, 11); }
    else if (e === 2) { const tall = q % 4 === 1, W2 = tall ? 16 : 24, H2 = tall ? 62 + mid * 46 : 20 + r() * 12, y = box(x, W2, H2); if (tall) { for (let p = 0; p < 3; p++) g.fillRect(x - 2 + p * 7.6, y - H2 - 6, 4.6, 7); if (r() < 0.6) { roof(x, W2, y - H2 - 3, 22); g.fillRect(x + W2 / 2 - 0.7, y - H2 - 38, 1.4, 15); g.fillStyle = '#b5303c'; g.fillRect(x + W2 / 2, y - H2 - 38, 11, 6); } } else roof(x, W2, y - H2, 15); win(x + W2 / 2 - 1.5, y - H2 + 12, tall ? 3 : 1); }
    else if (e === 3) { const dome = q % 5 === 2, W2 = dome ? 40 : 22, H2 = 30 + mid * 34, y = box(x, W2, H2); if (dome) { g.beginPath(); g.arc(x + W2 / 2, y - H2, W2 * 0.44, Math.PI, 0); g.fill(); g.fillRect(x + W2 / 2 - 2, y - H2 - W2 * 0.44 - 12, 4, 14); } else roof(x, W2, y - H2, 11); for (let p = 5; p < W2 - 4; p += 9) win(x + p, y - H2 + 9, 3); }
    else if (e === 4) { const ch = q % 3 === 0, W2 = 30 + r() * 16, H2 = 24 + mid * 24, y = box(x, W2, H2); for (let p = 0; p < W2 - 8; p += 12) roof(x + p, 11, y - H2 + 1, 9); if (ch) { g.fillRect(x + 6, y - H2 - 52, 7, 55); for (let p = 0; p < 6; p++) { g.fillStyle = `rgba(70,64,66,${0.42 - p * 0.06})`; g.beginPath(); g.arc(x + 12 + p * 13, y - H2 - 57 - p * 8, 7 + p * 4, 0, 7); g.fill(); } } for (let p = 5; p < W2 - 4; p += 9) win(x + p, y - H2 + 10, 2); }
    else if (e <= 6) { const W2 = 17 + r() * 14, H2 = 38 + mid * (e === 5 ? 78 : 96) * (0.5 + r() * 0.6), y = box(x, W2, H2); if (r() < 0.4) g.fillRect(x + W2 / 2 - 1, y - H2 - 16, 2, 17); if (e === 6 && q % 6 === 3) { g.beginPath(); g.moveTo(x - 10, y + 3); g.quadraticCurveTo(x + 4, y - 32, x - 2, y - 62); g.lineTo(x + 24, y - 62); g.quadraticCurveTo(x + 18, y - 32, x + 32, y + 3); g.fill(); g.fillStyle = 'rgba(235,245,245,0.35)'; g.beginPath(); g.arc(x + 14, y - 74, 14, 0, 7); g.arc(x + 28, y - 84, 17, 0, 7); g.fill(); } for (let p = 3; p < W2 - 3; p += 6) win(x + p, y - H2 + 6, Math.floor(H2 / 10)); }
    else { const dm = q % 3 === 0, W2 = 18 + r() * 14, H2 = 34 + mid * 90 * (0.4 + r() * 0.7); if (dm) { const y = gy(x); g.fillStyle = 'rgba(170,220,255,0.24)'; g.strokeStyle = 'rgba(200,235,255,0.65)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y + 3, 24 + r() * 16, Math.PI, 0); g.fill(); g.stroke(); win(x - 6, y - 9); win(x + 5, y - 12); } else { const y = box(x, W2, H2); g.beginPath(); g.ellipse(x + W2 / 2, y - H2, W2 / 2, 13, 0, Math.PI, 0); g.fill(); for (let p = 3; p < W2 - 3; p += 6) win(x + p, y - H2 + 6, Math.floor(H2 / 10)); } }
  }
  if (e >= 7) { const x = w * (0.3 + r() * 0.4), y = h * 0.3; g.save(); g.translate(x, y); g.rotate(e >= 8 ? 1.1 : 0.12); const fl = g.createLinearGradient(0, 24, 0, 150); fl.addColorStop(0, 'rgba(255,230,160,0.95)'); fl.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = fl; g.beginPath(); g.moveTo(-6, 22); g.lineTo(6, 22); g.lineTo(15, 150); g.lineTo(-15, 150); g.closePath(); g.fill(); g.fillStyle = '#f4f6fa'; g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(10, -14, 8, 22); g.lineTo(-8, 22); g.quadraticCurveTo(-10, -14, 0, -32); g.fill(); g.fillStyle = '#c8424a'; g.beginPath(); g.moveTo(-8, 8); g.lineTo(-17, 26); g.lineTo(-8, 22); g.moveTo(8, 8); g.lineTo(17, 26); g.lineTo(8, 22); g.fill(); g.restore(); }
  const v = g.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.62); v.addColorStop(0, 'rgba(40,20,0,0)'); v.addColorStop(1, 'rgba(40,20,0,0.5)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  const u = c.toDataURL('image/jpeg', 0.86); chronPicture.m.set(k, u); return u;
}
// ---------- the book ----------
const ROM = n => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n - 1] || String(n);
const chEsc = s => String(s).replace(/[<>&]/g, q => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[q]);
function chronOpen() {
  if (LAB && !LAB.wins) return toast('The chronicle is not kept in the test lab.');
  CHR.next = 0; onWorld(0, stepChronicle);
  const B = chronG(), me = chronMe(), C = game.countries.find(c => c.alive) || game.countries[0]; let el = $('chron'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'chron'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The chronicle');
  const S = B.s, pk = Math.max(1, ...S.map(q => q[1])), t0 = S.length ? S[0][0] : 0, t1 = S.length ? Math.max(t0 + 1, S[S.length - 1][0]) : 1;
  const curve = S.length > 2 ? `<figure class="ch-c"><svg viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label="The people of ${chEsc(me)} over time"><path class="a" d="M0,120 ${S.map(q => `L${((q[0] - t0) / (t1 - t0) * 600).toFixed(1)},${(112 - q[1] / pk * 98).toFixed(1)}`).join(' ')} L600,120 Z"/><path class="b" d="M${S.map(q => `${((q[0] - t0) / (t1 - t0) * 600).toFixed(1)},${(112 - q[1] / pk * 98).toFixed(1)}`).join(' L')}"/></svg><figcaption>The people of ${chEsc(me)}, from ${fmtNum(S[0][1])} to ${fmtNum(S[S.length - 1][1])}</figcaption></figure>` : '';
  const line = (l, k) => `<p${l[2] != null ? ` class="go" data-x="${l[2]}" data-y="${l[3]}" data-w="${l[4] || 0}" tabindex="0"` : ''}>${k ? chEsc(l[1]) : `<span class="cap">${chEsc(l[1][0])}</span>${chEsc(l[1].slice(1))}`}</p>`;
  el.innerHTML = `<div class="ch-top"><button data-share>Share</button><button class="x" data-shut aria-label="Close">✕</button></div><div class="ch-book"><header><div class="ch-flag">${flagSVG(C, 54, 68)}</div><div class="ch-pre">THE CHRONICLE OF</div><h1>${chEsc(me)}</h1><div class="ch-pre s">as it was written down by those who were there</div>${curve}</header>
    ${B.ch.map((c, k) => `<section><img src="${chronPicture(c.e, SEED % 1000)}" alt="${TT_ERAS[c.e]} age"><div class="ch-n">Chapter ${ROM(k + 1)} · ${TT_ERAS[c.e] || ''}</div><h2>${CHR_AGE[c.e][0]}</h2><blockquote>${CHR_AGE[c.e][1]}</blockquote>${c.l.map(line).join('')}${c.p ? `<div class="ch-f">At its end: ${fmtNum(c.p)} people, ${c.k} technologies</div>` : ''}</section>`).join('')}
    ${B.end ? `<section class="ch-end"><div class="ch-n">Epilogue</div><p>${chEsc(B.end.s)}</p><div class="ch-orn">❦</div></section>` : '<div class="ch-orn">❦</div><p class="ch-more">The rest is not yet written.</p>'}</div>`;
  document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  const go = p => { if (!p) return; const w = +p.dataset.w; chronShut(); if (WORLD !== w) viewWorld(w); cam.anim = null; stopFollow(); cam.x = +p.dataset.x + 0.5; cam.y = +p.dataset.y + 0.5; cam.zoom = Math.max(cam.zoom, 5); };
  el.addEventListener('click', e => { if (e.target.closest('[data-shut]')) return chronShut(); if (e.target.closest('[data-share]')) return chronShare(); go(e.target.closest('p.go')); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') chronShut(); if (e.key === 'Enter' && e.target.matches('p.go')) go(e.target); e.stopPropagation(); });
  el.querySelector('[data-shut]').focus({ preventScroll: true });
}
function chronShut() { const el = $('chron'); if (el) { el.classList.remove('show'); setTimeout(() => el.remove(), 450); } }
function chronText() { const B = chronG(); return `THE CHRONICLE OF ${chronMe().toUpperCase()}\n\n` + B.ch.map((c, k) => `CHAPTER ${ROM(k + 1)}: ${CHR_AGE[c.e][0]} (${TT_ERAS[c.e]})\n${CHR_AGE[c.e][1]}\n\n${c.l.map(l => l[1]).join('\n')}`).join('\n\n') + (B.end ? `\n\nEPILOGUE\n${B.end.s}` : '') + '\n\nWritten in Ad Infinitum'; }
function chronShare() {
  const text = chronText(), copy = () => (navigator.clipboard ? navigator.clipboard.writeText(text).then(() => toast('The chronicle is copied: paste it anywhere.'), () => toast('It could not be copied here.')) : toast('It could not be copied here.'));
  if (navigator.share) navigator.share({ title: `The chronicle of ${chronMe()}`, text }).catch(e => { if (e && e.name !== 'AbortError') copy(); }); else copy();
}
