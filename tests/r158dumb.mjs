// 1.58: the dumb nations (grey, they only build and fight) and the outlines (allies green, protected blue, enemies red).
// A new map: 12 grey nations nearer you than the 10 real ones, none of them in diplomacy or trade, a card instead of the
// panel, wars with them that fizzle out, the outline colours on the map, a save that keeps them, Peaceful keeps them quiet.
// Usage: node r158dumb.mjs [port=8765]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=4242`); await load();
let fails = 0; const ok = (c, what, extra = '') => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, extra); };
const E = s => page.evaluate(c => (0, eval)(c), s);
await E('window.__game.stopSaving(); tutEnd(); 0');
const r = await E(`(() => { const sp = [spawn.x, spawn.y], d = n => Math.hypot(n.lx - sp[0], n.ly - sp[1]);
  const D = game.nations.filter(n => n.dumb), R = game.nations.filter(n => !n.dumb);
  return { dumb: D.length, real: R.length, grey: D.every(n => n.col.join() === CFG.dumb.col.join()), dumbTiles: D.reduce((a, n) => a + n.tiles, 0),
    nearD: D.reduce((a, n) => a + d(n), 0) / D.length, nearR: R.reduce((a, n) => a + d(n), 0) / R.length,
    known: knownNations().some(n => n.dumb), trade: tradeNations().some(n => n.dumb), center: Math.hypot(sp[0] - DISK.cx, sp[1] - DISK.cy) }; })()`);
ok(r.dumb === 12 && r.real === 10, '12 dumb nations and the 10 real ones', JSON.stringify(r));
ok(r.grey, 'every dumb nation is grey');
ok(r.dumbTiles > 30000, 'together they hold about a tenth of the land', r.dumbTiles);
ok(r.nearD < r.nearR, 'they are nearer you than the real nations', Math.round(r.nearD) + ' vs ' + Math.round(r.nearR));
ok(!r.known && !r.trade, 'none of them in diplomacy or trade');
const card = await E(`(() => { const n = game.nations.find(n => n.dumb); openDiplomacy(n); const t = document.getElementById('md-text').innerText; closeModal(); return { t, panel: document.getElementById('diplo').classList.contains('show') }; })()`);
ok(/dumb nation/.test(card.t) && !card.panel, 'tapping one shows its card, not the diplomacy panel', card.t.slice(0, 60));
// the outlines: an edge tile of a nation, its colour on the border layer
const edgeCol = id => E(`(() => { const n = game.nations[${id}]; NMARK.at = 0; nationMarks(); flushLayer(borderLayer); for (let t = 0; t < N; t++) if (aiOf[t] === n.id + 1 && borderLayer.img.data[t * 4 + 3] > 0) { const d = borderLayer.img.data; return [d[t * 4], d[t * 4 + 1], d[t * 4 + 2]].join(); } return 'none'; })()`);
const did = await E('game.nations.find(n => n.dumb).id'), rid = await E('game.nations.find(n => !n.dumb).id');
const greyEdge = await edgeCol(did);
ok(greyEdge.split(',').every(v => +v < 70), 'a dumb nation has a dark grey line round it', greyEdge);
await E(`setWar('P', ${did}, true); 0`);
ok(await edgeCol(did) === '230,50,50', 'at war with you: red');
await E(`makeAlliance('P', ${rid}); 0`);
ok(await edgeCol(rid) === '60,200,90', 'allied: green');
const rid2 = await E(`game.nations.find(n => !n.dumb && n.id !== ${rid}).id`);
await E(`addTreaty('guarantee', game.nations[${rid2}]); 0`);
ok(await edgeCol(rid2) === '70,140,245', 'one whose independence you guarantee: blue');
await E(`setWar(${did}, ${rid}, true); 0`);
const rid3 = await E(`game.nations.find(n => n.dumb && n.id !== ${did}).id`);
await E(`setWar(${rid3}, ${rid}, true); 0`);
ok(await edgeCol(rid3) === '230,50,50', 'at war with your ally: red too');
// a war with a dumb nation fizzles out
const fiz = await E(`(() => { const n = game.nations[${did}]; n.warSince = game.time - 999; n.warLen = 200; game.raids = game.raids.filter(r => r.n !== n.id); aiThink(n); return n.hostile; })()`);
ok(!fiz, 'its war with you fizzles out by itself');
const fiz2 = await E(`(() => { const A = game.nations[${rid3}], B = game.nations[${rid}]; game.dumbWars = game.dumbWars || {}; game.dumbWars[pairKey(A.id, B.id)] = game.time - 1; dumbPair(A, B, true, true); return atWar(A.id, B.id); })()`);
ok(!fiz2, 'and its wars with other nations too');
// a minute of play, then the save comes back with the same dumb nations
await E('for (let k = 0; k < 1200; k++) tickAll(0.05); noSave = false; saveGame(); 0');
const before = await E('game.nations.filter(n => n.dumb).map(n => n.short).join()');
await page.reload(); await load();
const after = await E('window.__game.stopSaving(); game.nations.filter(n => n.dumb).map(n => n.short).join()');
ok(before === after && before.length > 0, 'a save keeps them', after.slice(0, 50));
// Peaceful: they never attack
const calm = await E(`(() => { setGameMode('peaceful'); let wars = 0; for (const n of game.nations) if (n.dumb) for (let k = 0; k < 400; k++) { n.warSince = null; aiThink(n); if (n.hostile) wars++; } return wars; })()`);
ok(calm === 0, 'on Peaceful they never attack');
ok(!errs.length, 'no errors', errs.slice(0, 3).join(' | '));
console.log(fails ? fails + ' FAILED' : 'ALL OK');
await browser.close();
