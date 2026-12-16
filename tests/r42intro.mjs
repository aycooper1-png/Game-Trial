// 2026-12-01: the opening; (2026-12-16, owner) every new world, not once per device: out to the whole galaxy and back to
// the whole Earth with Pascal's words along the bottom; the game waits; no tutorial offer after it (the tutorial is in the
// menu), a word on where it is; a saved game opens without it; a creative world gets the kings. Usage: node r42intro.mjs [desk]
import { chromium, CHROME } from './pw.mjs';
const vp = process.argv[2] === 'desk' ? { width: 1400, height: 900 } : { width: 390, height: 844 };
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await (await b.newContext({ viewport: vp })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const URL = 'http://localhost:8765/?seed=42&introtest=1';
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000 });
const bad = [], ok = (n, c, ...x) => { console.log(c ? 'ok  ' : 'FAIL', n, ...x); if (!c) bad.push(n); };
const S = () => p.evaluate(() => { const E = s => (0, eval)(s); return { on: E('CUT.on'), id: E('CUT.id'), z: E('cam.zoom'), time: E('game.time'), tut: !document.getElementById('tut').hidden, seen: localStorage.getItem('gt-intro-seen'), pz: E('cutPlanetZoom(1)'), x: E('cam.x'), cx: E('DISK.cx') }; });
await p.goto(URL); await load();
let s = await S(); ok('a first visit plays the opening', s.on && s.id === 'intro');
ok('the tutorial waits', !s.tut);
await p.waitForTimeout(20000); s = await S();
ok('out at the whole galaxy', s.on && s.z < 1e-11, s.z);
ok('the game waits meanwhile', s.time < 1, s.time);
await p.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 }); await p.waitForTimeout(2000); s = await S();
ok('over: no tutorial offer (it is in the menu), a word on where it is', !s.on && !s.tut && await p.evaluate(() => !!(0, eval)('game.tips && game.tips.tutorial')));
ok('it ends on the whole Earth', Math.abs(s.z - s.pz) < 1e-6 && Math.abs(s.x - s.cx) < 1, JSON.stringify(s));
// a saved game: no opening (2026-12-16: every new world, not once per device)
await p.evaluate(() => { const E = s => (0, eval)(s); window.__game.tick(0.05); E('noSave = false'); E('game.started = true'); E('saveGame()'); });
await p.reload(); await load(); await p.waitForTimeout(1500); s = await S();
ok('a saved game opens without the opening', !s.on, JSON.stringify(s));
// a world opened in creative mode: the kings
await p.evaluate(() => { const E = s => (0, eval)(s); E('debugOn()'); E('noSave = false'); E('saveGame()'); });
await p.goto(URL + '&cuttest=1'); await load();
await p.waitForFunction(() => (0, eval)('CUT.on'), null, { timeout: 30000 });
ok('creative world: the kings', await p.evaluate(() => (0, eval)('CUT.id')) === 'kings');
// a new map from the menu: the opening again
await p.evaluate(() => { (0, eval)('CUT.t = 1e9'); });
await p.waitForTimeout(500);
await p.evaluate(() => { sessionStorage.setItem('gt-newstart', '1'); localStorage.removeItem((0, eval)('SAVE_KEY')); (0, eval)('noSave = true'); });
await p.goto(URL); await load(); await p.waitForTimeout(500); s = await S();
ok('a new map: the opening again', s.on && s.id === 'intro', JSON.stringify(s));
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL PASSED');
await b.close();
