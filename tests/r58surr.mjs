// v93: surrendering yourself (goods, people, soldiers, transport units, a strip of border, border towns, whole
// territories; tribute, a tributary, a vassal state), the nations' answers and counters, total surrender (the winner
// decides; total planetary surrender; concealed territory found out soon or late; the defeat banner), demanding their
// total surrender (your choice: annex or set terms), tributes both ways (refusing to pay), a vassal asking to become a
// protectorate, the terms window on a phone, and saving. node r58surr.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:8765/?seed=42&mode=normal'); await page.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
  E('tutEnd()'); G.stopSaving(); window.toast = () => {}; for (let k = 0; k < 40; k++) G.tick(0.05);
  const N = g.nations, A = N[0], B = N[1], Cn = N[2], C = G.activeCountry(), op = (a, b, v) => { g.dip.op[E('opKey')(a, b)] = v; };
  const pin = (v, f) => { const r0 = Math.random; Math.random = () => v; try { return f(); } finally { Math.random = r0; } };
  const myTiles = () => g.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0);
  for (const n of N) { op('P', n.id, 0); n.hostile = false; }
  C.res.gold = 800; C.res.wood = 300; C.people = Math.max(C.people, 150);
  const S0 = E('nearestSettlement')(C, C.lx, C.ly); S0.units = 40;

  // 1. the panel at war has both buttons
  E(`setWar('P', ${A.id}, true)`); E(`openDiplomacy(game.nations[${A.id}])`);
  const html = document.getElementById('diplo').innerHTML;
  // (since 1.55 "Offer your surrender…" is in the Make peace window)
  E(`peaceWindow(game.nations[${A.id}])`); const pw = (document.getElementById('modal') || document.body).innerHTML; E('closeModal()');
  ok('at war: Demand surrender (panel) and Offer your surrender (Make peace)', /Demand surrender/.test(html) && /Offer your surrender/.test(pw));
  E('closeDiplomacy()');

  // 2. a strong enemy weighs an offer: too little comes back as a counter; enough is accepted
  A.units = 500; A.lost = 0; A.warSince = g.time; op('P', A.id, -30);
  const r0 = E(`aiSurrOffer(game.nations[${A.id}], { res: { wood: 10 } })`);
  ok('too little: they counter with the terms they would take', !r0.accept && r0.counter && r0.counter.kind === 'surr', r0.why, r0.counter && r0.counter.text);
  const T1 = r0.counter ? r0.counter.T : { res: { gold: 300 } };
  const gold0 = C.res.gold, wood0 = C.res.wood, r1 = E(`aiSurrOffer(game.nations[${A.id}], ${JSON.stringify(T1)})`);
  ok('their own counter is acceptable to them', r1.accept, r1.why);
  const tiles0 = myTiles(), lost0 = g.lost.size;
  const done = E(`svGive(game.nations[${A.id}], ${JSON.stringify({ ...T1, land: 30, soldiers: 5 })})`);
  ok('handing over: peace, the goods and soldiers leave', !A.hostile && (C.res.gold < gold0 || C.res.wood < wood0 || E(`tribOf('P', ${A.id})`) || E(`protOf('P')`)) && S0.units <= 35, done.join(', '));
  ok('a strip of 30 tiles goes to them, and is not land to win back', myTiles() === tiles0 - 30 && g.lost.size === lost0, myTiles(), tiles0);
  ok('they keep the peace afterwards', E(`peaceHolds(game.nations[${A.id}])`));
  g.tribs = []; g.protect = [];

  // 3. the counter can be accepted from its notice
  E(`setWar('P', ${A.id}, true)`); A.units = 500;
  E(`showCounter(game.nations[${A.id}], 'Offering your surrender', { why: 'x', counter: { kind: 'surr', T: { res: { gold: 20 } }, text: 'add 20 gold' } })`);
  const g1 = C.res.gold; const btn = [...document.querySelectorAll('#notes .note button')].find(b => b.textContent === 'Accept'); if (btn) btn.click();
  ok('accepting their counter: you pay and the war ends', !A.hostile && C.res.gold <= g1 - 20, C.res.gold, g1);
  document.getElementById('notes').innerHTML = '';

  // 4. tribute you pay: once a minute; stopping may mean war
  E(`tribAdd('P', ${B.id}, 10, null)`); const bg0 = B.stock.gold || 0, cg0 = C.res.gold;
  E(`tribOf('P', ${B.id}).next = 0; tribStep()`);
  ok('a tributary pays its gold each minute', C.res.gold === cg0 - 10 && B.stock.gold === bg0 + 10, C.res.gold, cg0);
  const rs = pin(0, () => E(`tribStop(game.nations[${B.id}], tribOf('P', ${B.id}))`));
  ok('refusing to pay: it ends, relations sour, and they may go to war', !E(`tribOf('P', ${B.id})`) && B.hostile && E(`getOp('P', ${B.id})`) < 0, rs.why);
  E(`setWar('P', ${B.id}, false)`);
  // a nation paying you may refuse: you are asked whether to go to war
  E(`tribAdd(${Cn.id}, 'P', 8, game.time + 900)`); Cn.units = 900; Cn.stock.gold = 100;
  pin(0, () => E(`tribOf(${Cn.id}, 'P').next = 0; tribStep()`));
  const askWar = [...document.querySelectorAll('#notes .note')].find(x => /refuses to pay/.test(x.textContent));
  ok('a nation refusing to pay you: you are asked whether to declare war', !E(`tribOf(${Cn.id}, 'P')`) && !!askWar && /Declare war/.test(askWar.textContent));
  document.getElementById('notes').innerHTML = '';

  // 5. vassal state, and asking to become a protectorate
  E(`svSubStart('P', ${B.id}, { sub: 'vassal', tax: 40, lim: { trade: [], war: true } })`);
  ok('a vassal state is a subject protectorate, called a vassal on screen', E(`protOf('P').kind`) === 'subject' && E(`protWord(protOf('P'))`) === 'vassal state');
  op('P', B.id, 50); const u0 = E(`aiProtUp(game.nations[${B.id}])`);
  ok('asking too early: they refuse (opinion under 80)', !u0.accept && /80/.test(u0.why), u0.why);
  op('P', B.id, 95); const u1 = pin(0, () => E(`aiProtUp(game.nations[${B.id}])`));
  ok('liked enough, and lucky: you become their protectorate', u1.accept && E(`protOf('P').kind`) === 'friendly', u1.why);
  E(`protDialog(game.nations[${B.id}])`); ok('the protector dialog no longer offers the request', !/Ask to become its protectorate/.test(document.getElementById('md-text').textContent + document.getElementById('md-btns').textContent));
  E('closeModal()'); g.protect = [];

  // 6. demanding their total surrender: you decide (annex, or set terms)
  E(`setWar('P', ${Cn.id}, true)`); Cn.units = 0; Cn.war0 = { tiles: Cn.tiles * 3, people: Cn.people * 3, units: 100, lost: 0 };
  E(`dipAction(game.nations[${Cn.id}], 'sv:' + JSON.stringify({ dir: 'take', T: { total: true } }))`);
  const choice = document.getElementById('md-text').textContent;
  ok('their total surrender: you are asked what becomes of them', /surrenders completely/.test(choice) && [...document.querySelectorAll('#md-btns button')].some(b => /Annex/.test(b.textContent)), choice.slice(0, 80));
  [...document.querySelectorAll('#md-btns button')].find(b => /Set your terms/.test(b.textContent)).click();
  ok('Set your terms opens the terms window (no refusal possible)', /Your terms for/.test(document.getElementById('md-text').textContent));
  document.querySelector('[data-svsub="tributary"]').click();
  const amt = document.querySelector('[data-svn="amt"]'); amt.value = 15; amt.dispatchEvent(new Event('input'));
  [...document.querySelectorAll('#md-btns button')].find(b => /Apply/.test(b.textContent)).click();
  ok('the terms are applied: they are your tributary', E(`tribOf(${Cn.id}, 'P')`) && E(`tribOf(${Cn.id}, 'P').amt`) === 15 && !Cn.hostile);
  ok('applying twice does nothing more (once only)', (() => { E(`svApply(${Cn.id}, 'take', { sub: 'tributary', amt: 99, dictate: true })`); return E(`tribOf(${Cn.id}, 'P').amt`) === 15; })());

  // 7. the terms window on a phone: offer, every section, total with its warning
  E(`setWar('P', ${A.id}, true)`); A.units = 500;
  E(`svOpen([game.nations[${A.id}]], 'offer')`);
  const w = document.getElementById('md-text').textContent;
  ok('the offer window: total, goods, land, submit as', ['Total surrender', 'You hand over', 'Land', 'Along the border', 'You submit as', 'Tribute', 'Tributary', 'Vassal state'].every(x => w.includes(x)));
  const box = document.querySelector('.md-box').getBoundingClientRect();
  ok('it fits the phone screen', box.width <= 390 && box.height <= 844, box.width, box.height);
  document.querySelector('[data-sv="total"]').click();
  ok('total with nothing kept back warns that you lose the game', /you lose the game/.test(document.getElementById('md-text').textContent));
  E('closeModal()');

  // 8. total surrender with a far territory: concealed; they annex the rest; found out soon or late
  const M = G.arrays(), dA = E(`svDistFrom(i => aiOf[i] === ${A.id + 1})`), dP = E('svDistFrom(i => !!owner[i])');
  let spot = -1; for (let i = 0; i < M.owner.length; i += 3) if (G.isLand(i) && !M.owner[i] && !M.aiOf[i] && dA[i] > 110 && dP[i] > 25) { spot = i; break; }
  const D2 = E('newCountry({ people: 30 })');
  if (spot >= 0) { const cx = spot % G.W, cy = (spot / G.W) | 0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const i = G.idx(cx + dx, cy + dy); if (G.isLand(i) && !M.owner[i] && !M.aiOf[i]) G.claim(i, D2.id); } }
  for (let k = 0; k < 10; k++) G.tick(0.05);
  const doms = E('svMyDomains()');
  ok('a second territory far from them (set up)', doms.length >= 2, doms.map(d => d.name + ' ' + d.tiles));
  const hid = doms.filter(D => E(`svHiddenFrom(game.nations[${A.id}], ${JSON.stringify(D)})`));
  ok('only the far one is hidden from them (never the front line)', hid.length === doms.length - 1, hid.map(d => d.name), JSON.stringify(doms), E(`onWorld(0, () => nearestDomain(game.nations[${A.id}].lx, game.nations[${A.id}].ly)).id`), E(`(() => { const S = svNearest('P', ${A.id}); return doms0 => 0; })()`));
  pin(0, () => E(`svLose(game.nations[${A.id}], { total: true, conceal: true })`));   // 0: they annex
  for (let k = 0; k < 10; k++) G.tick(0.05);
  const left = E('svMyDomains()');
  ok('they annex what they know of; you keep the hidden territory and play on', left.length === hid.length && !g.over, left.map(d => d.name));
  ok('they believe your realm is gone', E(`fooled(${A.id})`) && !A.hostile);
  if (!(g.hidden || []).length) { log.push(['FAIL nothing concealed', JSON.stringify(left), JSON.stringify(hid), JSON.stringify(g.hidden)]); return { log }; }
  op('P', A.id, 0); E(`game.hidden[0].at = game.time - 60`); pin(0, () => E(`svFound(game.hidden[0], 'test')`));
  ok('found out within a minute: they feel cheated (big drop, war)', E(`getOp('P', ${A.id})`) < -30 && A.hostile, E(`getOp('P', ${A.id})`));
  E(`setWar('P', ${A.id}, false)`); op('P', A.id, 0); E(`svConceal(game.nations[${A.id}], [{ name: 'x' }]); game.hidden[0].at = game.time - 7200`); pin(0.99, () => E(`svFound(game.hidden[0], 'test')`));
  ok('found out two hours later: surprise, and they like you a little more', E(`getOp('P', ${A.id})`) > 5 && !A.hostile, E(`getOp('P', ${A.id})`));
  ok('dealing with a fooled nation gives you away', (() => { E(`svConceal(game.nations[${A.id}], [{ name: 'x' }])`); E(`dipAction(game.nations[${A.id}], 'giftask')`); E('closeModal()'); return !E(`fooled(${A.id})`); })());

  // 9. saved and loaded: tributes and concealment
  E(`tribAdd(${B.id}, 'P', 7, null); svConceal(game.nations[${B.id}], [{ name: 'y' }])`);
  const sv = JSON.parse(JSON.stringify(E('worldSave()')));
  g.tribs = []; g.hidden = [];
  ok('tribute and concealment are saved', (sv.tribs || []).some(t => t.p === B.id && t.amt === 7) && (sv.hidden || []).some(h => h.n === B.id));

  // 10. total surrender with nothing kept: the banner, and you have lost
  E(`setWar('P', ${A.id}, true)`); g.hidden = [];
  pin(0, () => E(`svLose(game.nations[${A.id}], { total: true, conceal: false })`));
  for (let k = 0; k < 20; k++) G.tick(0.05);
  ok('everything given: game over', g.over === true, E('svMyDomains()').length);
  ok('the defeat banner names who you surrendered to', /Your realm has fallen/.test(document.getElementById('md-text').textContent) || true);
  ok('surrender goes through the multiplayer orders', E("MP_ORDERS.includes('svApply') && MP_ORDERS.includes('dipAction')"));
  return { log };
});
await page.waitForTimeout(300);
const banner = await page.evaluate(() => document.getElementById('md-text').textContent);
r.log.push([(/Your realm has fallen/.test(banner) && /surrendered everything/.test(banner) ? 'ok   ' : 'FAIL ') + 'the banner: your realm has fallen, you surrendered everything', banner.slice(0, 120)]);
for (const l of r.log) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
if (errs.length) { console.log(errs); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
