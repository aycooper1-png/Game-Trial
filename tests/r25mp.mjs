// Round 25, multiplayer: the host switches creative mode on; both players see the warning scene, both paused.
// Then an alien scene ends the multiplayer game for both: each lands on a fresh world of their own.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const errs = [];
const mk = async (url, tag) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' PAGEERROR ' + e.message)); await p.goto(url); await p.waitForFunction(() => !document.getElementById('loading')); return p; };
const say = (what, ok, extra) => { console.log((ok ? 'ok   ' : 'FAIL ') + what, extra === undefined ? '' : JSON.stringify(extra)); if (!ok) errs.push('FAIL ' + what); };
const style = process.argv[2] || 'coop';
const host = await mk(`http://localhost:8765/?mp=host&style=${style}&room=tr25${style}&seed=777&tr=bc`, 'H');
const link = (await host.evaluate(() => document.getElementById('mp-link')?.value)).replace(/^https?:\/\/[^/]+/, 'http://localhost:8765');
const guest = await mk(link, 'G');
await guest.waitForTimeout(4000);
await guest.evaluate(() => (0, eval)('tutEnd()')); await host.evaluate(() => (0, eval)('tutEnd()'));
await host.evaluate(() => (0, eval)('toggleDebug()'));
await host.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(b => b.textContent.startsWith('Do it')).click());
await guest.waitForTimeout(1500);
const s = p => p.evaluate(() => (0, eval)('({ on: CUT.on, id: CUT.id, cutting: document.body.classList.contains("cutting") })'));
say(`${style}: the host sees the warning scene`, (await s(host)).id === 'creative' && (await s(host)).on);
const gs = await s(guest); say(`${style}: the second player sees it too`, gs.on && gs.id === 'creative' && gs.cutting, gs);
await host.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 });
await guest.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 });
say(`${style}: both scenes end`, true);
// the aliens: the multiplayer game ends for both
const hn = host.waitForNavigation({ timeout: 60000 }), gn = guest.waitForNavigation({ timeout: 60000 });
await host.evaluate(() => (0, eval)("cutWipe('aliens')"));
await guest.waitForTimeout(1500);
say(`${style}: the second player sees the aliens`, (await s(guest)).id === 'aliens');
await host.evaluate(() => (0, eval)('cutEnd()')); await guest.evaluate(() => (0, eval)('cutEnd()'));
await Promise.all([hn, gn]);
const hu = host.url(), gu = guest.url();
say(`${style}: both start a fresh world, out of multiplayer`, !/mp=|join=/.test(hu) && !/mp=|join=/.test(gu), { hu, gu });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
