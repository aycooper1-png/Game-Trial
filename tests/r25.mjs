// Round 25: the cutscenes in the game. The stern question before creative mode; the warning scene once per game;
// reopening a creative world: the kings (modes raised, every rival allied and at war with you), harsher the second and
// third time, then the aliens (a new world afterwards); the galaxy when no rival is left; the consequences saved before
// a scene plays; the game's own reload after an update plays nothing; renaming a territory in the flag editor.
// Run: node r25.mjs   (phone size)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push('CONSOLE ' + m.text().slice(0, 300)); });
const URL = 'http://localhost:8765/?seed=42&cuttest=1';
const ready = () => page.waitForFunction(() => !document.getElementById('loading') && window.__game, null, { timeout: 120000 });
const log = (...a) => console.log(...a);
let bad = 0; const ok = (c, msg) => { if (!c) bad++; log((c ? 'ok   ' : 'FAIL ') + msg); };
const E = s => page.evaluate(s2 => (0, eval)(s2), s);
const reopen = async () => { await page.reload(); await ready(); await page.waitForTimeout(2200); };
const save = () => E('saveGame()');

await page.goto(URL); await ready();
await page.evaluate(() => localStorage.clear()); await page.reload(); await ready();
await E('tutEnd()');
// 1. the stern question
await E('toggleDebug()');
const q = await E("document.querySelector('#modal.show #md-text')?.innerText || ''");
ok(/remember this/.test(q), 'switching creative on asks first: ' + q.replace(/\s+/g, ' ').slice(0, 90));
await E("[...document.querySelectorAll('#md-btns button')].find(b => b.textContent.startsWith('Leave')).click()");
ok(!(await E('game.debug')), '"Leave the world alone" keeps creative mode off');
await E('toggleDebug()');
await E("[...document.querySelectorAll('#md-btns button')].find(b => b.textContent.startsWith('Do it')).click()");
ok(await E('game.debug && CUT.on && CUT.id === "creative"'), '"Do it anyway": creative on, the warning scene plays');
const t0 = await E('game.time'); await page.waitForTimeout(1500);
ok(await E(`game.time === ${t0}`), 'the game is paused during the scene');
ok(await E("document.body.classList.contains('cutting')"), 'the rest of the screen is hidden');
await page.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 });
ok(true, 'the scene ends by itself');
await E('debugOff()'); await E('debugOn()');
ok(!(await E('CUT.on')), 'switching it on again: no second warning scene (once per game)');

// 2. kings 1: several rivals, normal → murder (two levels), all allied and at war
const nR = await E('homeRivals().length');
await save(); await reopen();
ok(await E('CUT.on && CUT.id === "kings"'), `reopened in creative mode: the kings scene (${nR} rivals)`);
ok(await E('CUT.S.rivals.length') === nR, 'one king per rival');
ok(await E('game.gmode') === 'murder', 'mode normal → ' + await E('game.gmode'));
const al = await E('JSON.stringify(allianceOf(homeRivals()[0].id)?.members.length)');
ok(+al === nR, `every rival in one alliance (${al} members)`);
ok(await E("homeRivals().every(n => n.hostile)"), 'every rival at war with you');
ok(await E('JSON.parse(localStorage.getItem(SAVE_KEY)).cutState.kings') === 1, 'saved before the scene plays');
await E('cutEnd()');
// 3. lowered by hand → kings 2 (easy → hard)
await E("setGameMode('easy')"); await save(); await reopen();
ok(await E('CUT.id === "kings2" && game.gmode === "hard"'), 'second time: kings2, easy → ' + await E('game.gmode'));
await E('cutEnd()');
await E("setGameMode('peaceful')"); await save(); await reopen();
ok(await E('CUT.id === "kings3" && game.cutState.doomed'), 'third time: kings3 and no turning back, mode ' + await E('game.gmode'));
await E('cutEnd()');
// 4. the update's own reload plays nothing
await save(); await page.evaluate(() => sessionStorage.setItem('gt-fresh-now', '1')); await reopen();
ok(!(await E('CUT.on')), "the game's own reload after an update: no scene");
// 5. doomed → the aliens, whatever the mode; owed if closed mid-scene; a new world after
await E("setGameMode('easy')"); await save(); await reopen();
ok(await E('CUT.id === "aliens"'), 'doomed: the aliens scene (mode was easy)');
ok(await E('JSON.parse(localStorage.getItem(SAVE_KEY)).cutState.pending') === 'aliens', 'the wipe is saved as owed');
await reopen();
ok(await E('CUT.id === "aliens"'), 'closed mid-scene: it plays again on the next open');
await page.waitForTimeout(3000);
const shots = [];
for (const at of [6, 14, 22, 30]) { await E(`CUT.t = ${at}`); await page.waitForTimeout(400); shots.push(await page.screenshot({ path: `/tmp/r25_aliens_${at}.png` })); }
await Promise.all([page.waitForNavigation({ timeout: 60000 }), E('cutEnd()')]); await ready();
ok(!(await E('game.debug')) && !(await E('game.cutState')), 'after the aliens: a fresh world (seed ' + await E('SEED') + ')');

// 6. galaxy: no rival left
await page.goto(URL); await ready(); await E('tutEnd()'); await E('debugOn()');
await E('for (const n of game.nations) { n.alive = false; n.tiles = 0; }');
ok(await E('homeRivals().length') === 0, 'every rival gone');
await save(); await reopen();
ok(await E('CUT.id === "galaxy"'), 'reopened with no rival left: the galaxy scene');
await Promise.all([page.waitForNavigation({ timeout: 60000 }), E('cutEnd()')]); await ready();
ok(!(await E('game.debug')), 'after the galaxy: a fresh world');

// 7. one rival left → murder, a single king
await page.goto(URL); await ready(); await E('tutEnd()'); await E('debugOn()');
await E("game.nations.forEach((n, k) => { if (k) { n.alive = false; n.tiles = 0; } }); setGameMode('easy'); cutRaiseKings()");
ok(await E('game.gmode === "murder" && CUT.S.rivals.length === 1'), 'one rival: straight to the hardest mode, one king');
await E('cutEnd()');

// 8. renaming in the flag editor
await E('showInsignia(activeCountry())');
await page.fill('#ins-name', '  Avalon<b> ');
await E("[...document.querySelectorAll('#md-btns button')].find(b => b.textContent === 'Save').click()");
ok(await E('activeCountry().short') === 'Avalonb', 'renamed: ' + await E('activeCountry().full'));
ok(await E('cutMain().name') === 'Avalonb', 'the scenes use the new name');
await page.screenshot({ path: '/tmp/r25_flag.png' });

log(errs.length ? errs.join('\n') : 'no errors');
log(bad ? bad + ' FAILED' : 'all passed');
await browser.close();
