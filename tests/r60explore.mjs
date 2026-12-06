// v94: exploring. A new map starts in the haze (only round your land is clear; nobody met); the Explore button and its
// bar; tapping an unknown nation does nothing but say to explore; across water explorers need a port; a party over
// land costs people (used up) and clears a band; finding a nation's land: "You have discovered"; nations find you as
// their sight grows; the trade list holds only nations you've met; a fully explored world: the congratulations and no
// Explore button; the explored map saved and loaded; an older save: the worlds you were on fully explored, every nation
// known; on another world the telescope shows nameless grey territories. node r60explore.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:8765/?seed=42&mode=normal'); await page.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
  E('tutEnd()'); G.stopSaving(); window.toast = m => { window.lastToast = m; }; for (let k = 0; k < 40; k++) G.tick(0.05); E('fogTick(1.1)');
  const C = G.activeCountry(), N = g.nations, M = G.arrays(), NN = M.owner.length;
  // 1. the haze at the start
  ok('a new map is mostly haze', E('fogShare()') < 0.02 && !E('fogOf().all'), E('fogShare()'));
  ok('nobody met yet, and nobody knows you', Object.keys(E('knownList()')).length === 0 && N.every(n => !n.knowsP));
  const near = N.slice().sort((a, b) => Math.hypot(a.lx - C.lx, a.ly - C.ly) - Math.hypot(b.lx - C.lx, b.ly - C.ly))[0];
  ok('your own land and round it are clear', E(`explored(${G.idx(Math.floor(C.lx), Math.floor(C.ly))})`) && E('fogOf().d')[G.idx(Math.floor(C.lx) + 10, Math.floor(C.ly))] <= 15);
  E('toggleCmdMenu(true)');
  const xb = document.getElementById('btn-explore');
  ok('Explore is in the Command menu, with its progress bar', xb && !xb.hidden && !!document.getElementById('xp-fill'));
  E('toggleCmdMenu(false)');
  // 2. an unknown nation's land: nothing to open
  let nt = -1; for (let i = 0; i < NN; i++) if (M.aiOf[i] === near.id + 1) { nt = i; break; }
  window.lastToast = ''; E('closeDiplomacy()'); E(`commandClick({ i: ${nt}, x: ${nt % G.W}, y: ${(nt / G.W) | 0} })`);
  ok('tapping an unknown nation: no panel, explore first', !document.getElementById('diplo').classList.contains('show') && /explore/i.test(window.lastToast), window.lastToast);
  ok('the trade list holds only nations you have met', E('tradeNations()').length === 0 && E('knownNations()').length === 0);
  // 3. across water without a port
  const wp = E(`explorePlan(${Math.floor(near.lx)}, ${Math.floor(near.ly)})`);
  ok('across water: explorers need a port', !!wp.why === /port/i.test(wp.why || '') , wp.why || ('over land, ' + wp.people + ' people'));
  // 4. a party over land: people used up, a band cleared
  let tgt = null;
  for (let a = 0; a < 72 && !tgt; a++) { const ang = a / 72 * 6.283, tx = Math.floor(C.lx + Math.cos(ang) * 80), ty = Math.floor(C.ly + Math.sin(ang) * 80); const P = E(`explorePlan(${tx}, ${ty})`); if (!P.why && !P.sea) tgt = [tx, ty, P]; }
  ok('a spot over land to explore (set up)', !!tgt);
  if (!tgt) return { log };
  C.people = Math.max(C.people, 200); const p0 = C.people, n0 = E('fogOf().n');
  E(`startExplore(${tgt[0]}, ${tgt[1]})`);
  ok('the explorers cost people (fewer than expanding that far would)', p0 - C.people === tgt[2].people && tgt[2].people < 80 * 0.5, tgt[2].people);
  for (let k = 0; k < 200 && (g.explorers || []).length; k++) E('fogTick(0.1)');
  ok('they walk to the spot and are gone (used up)', !(g.explorers || []).length);
  ok('a band of land is explored for good', E('fogOf().n') > n0 + 600 && E(`explored(${G.idx(tgt[0], tgt[1])})`), E('fogOf().n') - n0);
  const pw = E(`explorePlan(${tgt[0]}, ${tgt[1]})`);
  ok('mountains and water cost more than plain land', E("FOG.cost.mountain") >= 3 * E("FOG.cost.land") - 1e-9 && E("FOG.cost.water") >= 4 * E("FOG.cost.land") - 1e-9 && E("FOG.cost.water") < 0.5, pw.people);
  // 5. discovering a nation
  document.getElementById('notes').innerHTML = ''; g.time = Math.max(g.time, 60);   // (no notices in a new game's first seconds)
  E(`fogReveal(${nt % G.W}, ${(nt / G.W) | 0}, 3)`);
  const note = [...document.querySelectorAll('#notes .note')].map(x => x.innerText).find(t => /discovered/.test(t)) || '';
  ok('finding their land: "You have discovered …"', E(`isKnown(game.nations[${near.id}])`) && new RegExp(near.full.replace(/[()]/g, '.')).test(note), note.slice(0, 90));
  ok('now you can trade with them', E('tradeNations()').some(n => n.id === near.id));
  // 6. the nations find you as their sight grows
  g.fogT0 = g.time - 3000; E('onWorld(0, fogNations)');
  ok('nations find you in time (their own explorers and traders)', N.some(n => n.knowsP), N.filter(n => n.knowsP).map(n => n.short));
  ok('a nation at war with you knows of you', (() => { const X = N.find(n => !n.knowsP && n.alive); if (!X) return true; E(`setWar('P', ${X.id}, true)`); const k = X.knowsP; E(`setWar('P', ${X.id}, false)`); return k; })());
  // 7. saved and loaded
  const sv = JSON.parse(JSON.stringify(E('worldSave()')));
  const nA = E('fogOf().n'); E('loadGame')(JSON.parse(JSON.stringify(sv)));
  ok('the explored map and who you have met are saved', E('fogOf().n') === nA && E(`isKnown(game.nations[${near.id}])`) && !E('fogOf().all'), nA, E('fogOf().n'));
  // 8. an older save: the worlds you were on fully explored, every nation known
  const old = JSON.parse(JSON.stringify(sv)); delete old.fog; delete old.fogV; delete old.known; delete old.fogT0; for (const n of old.nations) delete n.kp;
  E('loadGame')(old);
  ok('an older save: your world fully explored, every nation known, every nation knows you', E('fogOf().all') && N.every(n => E(`isKnown(game.nations[${n.id}])`) && n.knowsP));
  E('loadGame')(JSON.parse(JSON.stringify(sv)));
  // 9. fully explored: congratulations, and Explore leaves the menu
  document.getElementById('notes').innerHTML = '';
  E('fogOf().n = Math.ceil(fogTotal() * 0.985); fogCheckDone()');
  const cg = [...document.querySelectorAll('#notes .note')].map(x => x.innerText).find(t => /Congratulations/.test(t)) || '';
  ok('a fully explored world: the congratulations', /charted/.test(cg) && /Congratulations/.test(cg), cg.slice(0, 80));
  E('toggleCmdMenu(true)'); ok('and no Explore button there any more', document.getElementById('btn-explore').hidden); E('toggleCmdMenu(false)');
  ok('everyone on that world is met', N.filter(n => n.alive && n.tiles).every(n => E(`isKnown(game.nations[${n.id}])`)));
  // 10. another world, through the telescope: grey and nameless
  E('genWorld(1)');
  const nid3 = N[3].id;
  const grey = E('onWorld(1, () => {' +
    ' game.fog = fogNew(); let t = -1; for (let i = 0; i < N; i += 2) if (biome[i] !== VOID && (i % W) % 2 === 0 && ((i / W) | 0) % 2 === 0) { t = i; break; }' +
    ' aiOf[t] = ' + (nid3 + 1) + '; const was = scopeLevel; scopeLevel = () => 0; FOGC.key = ""; FOGC.t = 0; let c = fogPicture(), w = W >> 1, o = ((((t / W) | 0) >> 1) * w + ((t % W) >> 1)) * 4, px = c.getContext("2d").getImageData(0, 0, w, H >> 1).data;' +
    ' const none = [px[o], px[o + 1], px[o + 2]];' +
    ' scopeLevel = () => 1; FOGC.key = ""; FOGC.t = 0; c = fogPicture(); px = c.getContext("2d").getImageData(0, 0, w, H >> 1).data;' +
    ' const one = [px[o], px[o + 1], px[o + 2], px[o + 3]]; scopeLevel = was; aiOf[t] = 0; FOGC.key = ""; return { none, one }; })');
  ok('the Moon through a Telescope: a nameless grey territory (none without one)', grey.one[0] === 124 && grey.one[1] === 128 && grey.one[3] > 200 && !(grey.none[0] === 124 && grey.none[1] === 128), JSON.stringify(grey));
  ok('exploring goes through the multiplayer orders', E("MP_ORDERS.includes('startExplore')"));
  return { log };
});
for (const l of r.log) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
if (errs.length) { console.log(errs); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
