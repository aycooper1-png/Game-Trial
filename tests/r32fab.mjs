// Round 30 part 3: rockets come from a rocket factory, never from a launch pad. No factory: no rocket. A factory builds a
// pad's first rocket by itself and a hauler carries it out; Make one builds the picked kind (the others greyed); spare
// rockets wait at the factory; a reusable rocket is towed to a pad; a pad building the Dyson swarm is OCCUPIED (big
// banner) and its loads go up on factory rockets. Phone size. node r32fab.mjs [shot.png]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const shot = process.argv[2];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const res = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
  const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
  E('tutEnd()'); G.stopSaving();
  const A = G.activeCountry();
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const done = i => { for (let j = 0; j < 200 && G.buildingAt(i)?.site; j++) run(1); };
  const fill = () => { for (const r of ['wood', 'stone', 'iron', 'oil', 'wheat', 'gold', 'silicon', 'cobalt', 'chips', 'uranium']) A.res[r] = 5000; };
  const card = i => { E(`cardOf = ${i}; refreshCard(true)`); return { lines: [...document.querySelectorAll('#bc-body > div')].map(d => d.textContent), btns: [...document.querySelectorAll('#bc-btns button')].map(x => (x.disabled ? '(grey) ' : '') + (x.firstChild || x).textContent + (x.classList.contains('dim') ? ' [dim]' : '')) }; };
  E('debugOn()');
  const pi = spot('pad'); G.tryBuild(pi, 'pad'); done(pi);
  const di = spot('drill'); if (di >= 0) { G.tryBuild(di, 'drill'); done(di); }
  const ri = spot('reactor'); G.tryBuild(ri, 'reactor'); done(ri);   // power for the factory
  G.debugOff(); fill();
  const pad = G.buildingAt(pi);
  run(30);
  ok('no factory: the pad builds no rocket', !pad.rocket, 'made', pad.made || 0);
  ok('the pad card says to build a factory', card(pi).lines.some(l => /no rocket factory/i.test(l)));
  E('debugOn()'); const fi = spot('rocketfab'); G.tryBuild(fi, 'rocketfab'); done(fi); G.debugOff(); fill();
  const fab = G.buildingAt(fi);
  ok('factory built', fab && fab.type === 'rocketfab' && !fab.site);
  fab.fab = null; const iron0 = A.res.iron; run(2);
  ok('it starts the pad\'s first rocket by itself, paying iron', fab.fab && fab.fab.cur && fab.fab.cur.auto, 'iron paid', Math.round(iron0 - A.res.iron));
  let t = 0; for (; t < 120 && !pad.rocket; t++) { fill(); run(1); }
  ok('a hauler brought it to the pad', !!pad.rocket, 'after s', t, 'made', pad.made);
  pad.rocket = null; fill(); run(40);
  ok('after it flew: no new rocket by itself', !pad.rocket && !fab.fab.cur && fab.fab.st === 0);
  const c1 = card(fi);
  ok('factory card: kind picked and Make one', c1.btns.some(b => /One-way rocket/.test(b)) && c1.btns.some(b => /^Make one/.test(b)), c1.btns.join(' | '));
  E(`fabMakeOne(${fi}); fabMakeOne(${fi})`);
  for (t = 0; t < 120 && !pad.rocket; t++) { fill(); run(1); }
  ok('Make one: built and delivered', !!pad.rocket, 's', t);
  for (t = 0; t < 60 && fab.fab.st < 1; t++) { fill(); run(1); }
  ok('the second waits at the factory while the pad holds one', fab.fab.st === 1 && !!pad.rocket, 'st', fab.fab.st);
  pad.rocket = null; for (t = 0; t < 60 && !pad.rocket; t++) { fill(); run(1); }
  ok('pad free: the waiting one is carried out', !!pad.rocket && fab.fab.st === 0, 's', t);
  // reusable rockets
  E('debugOn()'); const ci = spot('computer'); G.tryBuild(ci, 'computer'); done(ci); G.debugOff();
  G.completeTech('reusable', true); fill();
  const c2 = card(fi);
  ok('with Reusable Rockets: both kinds, the other greyed', c2.btns.some(b => /Reusable rocket.*\[dim\]/.test(b)) && c2.btns.some(b => /● One-way rocket/.test(b)), c2.btns.join(' | '));
  E(`setFabKind(${fi}, 'reuse'); fabMakeOne(${fi})`);
  pad.rocket = null;
  let sh = null; for (t = 0; t < 200 && !(sh && sh.state === 'docked'); t++) { fill(); run(1); sh = g.shuttles[0]; }
  ok('a reusable rocket was made and towed to the pad', sh && sh.state === 'docked' && sh.pad === pi, 's', t, sh && sh.state);
  ok('the pad card no longer sells rockets', !card(pi).btns.some(b => /Buy a reusable|Order a rocket/.test(b)), card(pi).btns.join(' | '));
  // the Dyson swarm (without reusable rockets): occupied, loads go up on factory rockets
  g.shuttles.length = 0; E(`setFabKind(${fi}, 'oneway')`);
  G.completeTech('dyson', true); pad.rocket = null; pad.rocketQ = 0;
  E(`game.research.done.delete('reusable')`);
  E(`startMega('dyson', buildingAt(${pi}))`); fill(); run(1);
  ok('Dyson pad: occupied, waiting for a factory rocket', E(`padJob(buildingAt(${pi}))`) === 'dyson' && /rocket factory/.test(E('game.dyson.short') || ''), E('game.dyson.short'));
  const c3 = card(pi);
  ok('OCCUPIED banner at the top of the card', !!document.querySelector('#bc-body .occupied'), c3.lines[0]);
  for (t = 0; t < 200 && !E('game.dyson.run'); t++) { fill(); run(1); }
  ok('a factory rocket took the first load', !!E('game.dyson.run'), 's', t);
  E(`cardOf = ${fi}; refreshCard(true)`);
  return { log, bad };
});
for (const l of res.log) console.log(...l);
if (shot) await page.screenshot({ path: shot });
console.log(res.bad.length || errs.length ? 'FAIL ' + res.bad.join('; ') : 'PASS');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
