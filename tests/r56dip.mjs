// v90: defence pacts, guarantees, embargoes, denouncing (weighted by how liked you are), gifts, technology exchange,
// reparations, demands both ways, protectorates (agreed, after surrender, you as one; tax, limits, rebellion, aid). node r56dip.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:8765/?seed=42&mode=normal'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
  E('tutEnd()'); G.stopSaving(); window.toast = () => {}; for (let k = 0; k < 40; k++) G.tick(0.05);
  const N = g.nations, [A, B, Cn, D] = N, C = G.activeCountry(), op = (a, b, v) => { g.dip.op[E('opKey')(a, b)] = v; };
  for (const n of N) { g.dip.op[E('opKey')('P', n.id)] = 0; n.hostile = false; }
  const S0 = E('nearestSettlement')(C, C.lx, C.ly); S0.units = 300; C.people = Math.max(C.people, 200);   // your army, for the tests of strength
  // panel
  E(`openDiplomacy(game.nations[${A.id}])`);
  const html = document.getElementById('diplo').innerHTML;
  ok('the panel has the new options', ['Defence pact', 'Guarantee', 'Embargo', 'Exchange technology', 'Send a gift', 'Denounce', 'Demand', 'Protectorate'].every(w => html.includes(w)));
  E('closeDiplomacy()');
  // defence pact: B attacks A -> you join against B
  op('P', A.id, 60); let r1 = E(`aiTreaty(game.nations[${A.id}], 'defense', {})`);
  ok('a friendly nation signs a defence pact', r1.accept, r1.why); E(`signTreaty(game.nations[${A.id}], 'defense', {})`);
  E(`setWar(${B.id}, ${A.id}, true); callAllies(${A.id}, ${B.id})`);
  ok('a third nation attacks your partner: you are at war with it', B.hostile, B.hostile);
  E(`setWar('P', ${B.id}, false); setWar(${B.id}, ${A.id}, false)`);
  // guarantee
  A.units = 1; op('P', A.id, 0); const rg = E(`aiTreaty(game.nations[${A.id}], 'guarantee', {})`);
  ok('a weak nation accepts your guarantee', rg.accept, rg.why);
  // embargo
  op('P', Cn.id, 70); op(Cn.id, D.id, 0); const re = E(`aiTreaty(game.nations[${Cn.id}], 'embargo', { foe: ${D.id} })`);
  ok('a friend agrees to an embargo', re.accept, re.why); E(`signTreaty(game.nations[${Cn.id}], 'embargo', { foe: ${D.id} })`);
  ok('the embargo blocks their trade', E(`tradeBanned(${Cn.id}, ${D.id})`));
  // denounce, weighted by popularity
  for (const n of N) op('P', n.id, 60); op(D.id, A.id, 0); const before1 = E(`getOp(${A.id}, ${D.id})`); E(`denounce(game.nations[${D.id}])`); const drop1 = before1 - E(`getOp(${A.id}, ${D.id})`);
  for (const n of N) op('P', n.id, -60); op(D.id, A.id, 0); E(`denounce(game.nations[${D.id}])`); const drop2 = -E(`getOp(${A.id}, ${D.id})`);
  ok('denouncing hurts more when you are well liked', drop1 > 10 && drop2 <= 0, drop1, drop2);
  for (const n of N) op('P', n.id, 0);
  // gift
  C.res.gold = 200; const o0 = E(`getOp('P', ${B.id})`); E(`sendGift(game.nations[${B.id}], 100)`);
  ok('a gift: gold goes, they like you more', C.res.gold === 100 && E(`getOp('P', ${B.id})`) > o0, C.res.gold);
  // technology exchange
  G.completeTech('wheel', true); B.R = new Set(['warrior']); op('P', B.id, 20);
  const give = E(`techsFor(game.research.done, game.nations[${B.id}].R)`)[0];
  B.R.add('masonry'); const get = E(`techsFor(game.nations[${B.id}].R, game.research.done)`).includes('masonry') ? 'masonry' : null;
  const rt = E(`aiTechSwap(game.nations[${B.id}], '${give}', '${get}')`);
  if (rt.accept) E(`doTechSwap(game.nations[${B.id}], '${give}', '${get}')`);
  ok('a fair technology swap', rt.accept && g.research.done.has('masonry') && B.R.has(give), rt.why, give, get);
  // demands of a nation
  B.units = 1; B.people = 20;
  op('P', B.id, 0); B.R = new Set(['warrior', 'wheel', 'masonry', 'sailing']);
  const n0 = g.research.done.size, rd = E(`aiDemand(game.nations[${B.id}], 'tech')`); if (rd.accept) E(`doDemand(game.nations[${B.id}], 'tech')`);
  ok('a frightened nation gives way to a demand (a technology)', rd.accept && g.research.done.size === n0 + 1, rd.why);
  B.units = 5000; const rd2 = E(`aiDemand(game.nations[${B.id}], 'open')`);
  ok('a strong one refuses', !rd2.accept, rd2.why);
  // a nation's demand of you
  document.getElementById('notes').innerHTML = ''; const shown = E(`aiDemandYou(game.nations[${B.id}], activeCountry())`);
  ok('a nation can make a demand of you (accept or refuse)', shown && [...document.querySelectorAll('#notes .note')].some(x => /demands that you/.test(x.textContent)));
  // protectorate by agreement
  op('P', Cn.id, 70); Cn.units = 1; Cn.people = 30;
  ok('protectorate conditions: friendly and much weaker', E(`protWhy('P', ${Cn.id})`) === '', E(`protWhy('P', ${Cn.id})`));
  const rp = E(`aiProtAccept(game.nations[${Cn.id}], 0.15, { trade: [] })`);
  ok('they accept mild terms', rp.accept, rp.why);
  const rp2 = E(`aiProtAccept(game.nations[${Cn.id}], 0.8, { trade: [], cannon: true, missile: true, space: true, war: true })`);
  ok('but not harsh ones', !rp2.accept, rp2.why);
  E(`protStart('P', ${Cn.id}, 0.5, { trade: [], cannon: true }, 'friendly')`);
  ok('a protectorate forbids what its terms say', E(`protForbids(${Cn.id}, 'mortar')`) && !E(`protForbids(${Cn.id}, 'farm')`));
  Cn.stock.gold = 500; C.res.gold = 0; E('protOf(' + Cn.id + ').next = 0; protStep()');
  ok('it pays its tax (on its way to you)', Cn.stock.gold < 500, Cn.stock.gold);
  // aid requests: wait offered twice, then not
  const p = E(`protOf(${Cn.id})`); const btns = [];
  for (let k = 0; k < 3; k++) { document.getElementById('notes').innerHTML = ''; E(`aidAsk(protOf(${Cn.id}), ${D.id}, true)`); btns.push([...document.querySelectorAll('#notes .note.offer button')].map(b => b.textContent).join('/')); }
  ok('a call for aid: wait, send or refuse twice; then no waiting', /Wait/.test(btns[0]) && /Wait/.test(btns[1]) && !/Wait/.test(btns[2]), btns);
  [...document.querySelectorAll('#notes .note.offer button')].find(b => b.textContent === 'Refuse').click();
  ok('refusing aid ends the protectorate', !E(`protOf(${Cn.id})`));
  // rebellion likelier with harsh terms and a closer balance of power
  E(`protStart('P', ${Cn.id}, 0.1, { trade: [] }, 'subject')`); E(`protRebel(protOf(${Cn.id}))`); const mild = E(`protOf(${Cn.id}) ? protOf(${Cn.id}).risk : 1`);
  if (E(`protOf(${Cn.id})`)) E(`protEnd(protOf(${Cn.id}))`);
  const rnd = Math.random; Math.random = () => 0.999;
  E(`protStart('P', ${Cn.id}, 0.9, { trade: [], cannon: true, missile: true, war: true }, 'subject')`); E(`protRebel(protOf(${Cn.id}))`); const harsh = E(`protOf(${Cn.id}).risk`); Math.random = rnd;
  ok('harsher terms: likelier to rebel', harsh > mild * 5, mild, harsh);
  // save
  E('loadGame(JSON.parse(JSON.stringify(worldSave())))');
  ok('protectorates survive a save', E(`!!protOf(${Cn.id})`));
  // you as a protectorate, forced
  const g2 = window.__game.game, X = g2.nations[D.id]; X.hostile = true; X.units = 99999;
  document.getElementById('notes').innerHTML = '';
  const rnd2 = Math.random; Math.random = () => 0.1;   // (it offers half the time: pinned, so the test doesn't fail one run in eight)
  const forced = E(`aiForceProt(game.nations[${D.id}])`); Math.random = rnd2;
  const note = [...document.querySelectorAll('#notes .note')].find(x => /vassal state/.test(x.textContent));   // (v93: a subject protectorate is called a vassal state)
  ok('a winning enemy offers peace if you become its vassal state', forced && !!note);
  if (note) note.querySelector('button').click();
  ok('accepting: you are its vassal state, at peace', E(`protOf('P') && protOf('P').r === ${D.id}`) && !X.hostile);
  if (!E(`protOf('P')`)) { log.push(['DEBUG', forced, note && note.textContent.slice(0, 150), E(`powerRatio(${D.id}, 'P')`), X.hostile, JSON.stringify(E('game.protect'))]); return { log }; }
  const cvBefore = g2.countries[0].res.wood; g2.countries[0].prod = { wood: 1 }; g2.countries[0].res.wood = 500; E(`protOf('P').next = 0; protStep()`);
  ok('you pay your tax', g2.countries[0].res.wood < 500, g2.countries[0].res.wood);
  E(`protOf('P').lim.cannon = true`); const blocked = E(`protObey('build', 'mortar', () => {})`);
  ok('building what your terms forbid asks first', blocked && /Defy/.test(document.getElementById('md-text').textContent));
  [...document.querySelectorAll('#md-btns button')].find(b => /anyway/.test(b.textContent)).click();
  ok('defying ends it', !E(`protOf('P')`));
  ok('the new options go through the multiplayer order', E("MP_ORDERS.includes('dipAction')"));
  return { log };
});
for (const l of r.log) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
if (errs.length) { console.log(errs); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
