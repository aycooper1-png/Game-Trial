// 2026-12-01: the opening. The first time the game is opened on a device: out to the whole galaxy and back to the whole
// Earth with Pascal's words along the bottom; the game waits, the tutorial's offer comes after; it never plays again on
// that device; an old player's saved game gets it once too and ends on the whole Earth. Usage: node r42intro.mjs [desk]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const vp = process.argv[2] === 'desk' ? { width: 1400, height: 900 } : { width: 390, height: 844 };
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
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
await p.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 }); await p.waitForTimeout(300); s = await S();
ok('over: the tutorial offers itself, never shown again here', !s.on && s.tut && s.seen === '1');
// a saved game, the opening not yet seen on this device
await p.evaluate(() => { const E = s => (0, eval)(s); E('tutEnd()'); window.__game.tick(0.05); E('noSave = false'); E('game.started = true'); E('saveGame()'); localStorage.removeItem('gt-intro-seen'); });
await p.reload(); await load();
s = await S(); ok('an old player gets it once too', s.on && s.id === 'intro');
await p.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 90000 }); s = await S();
ok('it ends on the whole Earth', !s.on && Math.abs(s.z - s.pz) < 1e-6 && Math.abs(s.x - s.cx) < 1, JSON.stringify(s));
await p.reload(); await load(); await p.waitForTimeout(1500); s = await S();
ok('the next opening: no scene', !s.on, JSON.stringify(s));
// a world opened in creative mode: the opening first, then the kings
await p.evaluate(() => { const E = s => (0, eval)(s); E('debugOn()'); E('noSave = false'); E('saveGame()'); localStorage.removeItem('gt-intro-seen'); });
await p.goto(URL + '&cuttest=1'); await load(); await p.waitForTimeout(2000);
s = await S(); ok('creative world: the opening plays first', s.on && s.id === 'intro', s.id);
await p.waitForFunction(() => (0, eval)('CUT.on && CUT.id !== "intro"'), null, { timeout: 90000 });
ok('then the kings', await p.evaluate(() => (0, eval)('CUT.id')) === 'kings');
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL PASSED');
await b.close();
