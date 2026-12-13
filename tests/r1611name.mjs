// 1.61.1 (owner): in Co-op the second player renames a territory (and changes its colour and sign): both players see it.
// Usage: node r1611name.mjs   (serve the repo on 8765 and run the local peer server first: docs/testing.md)
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const errs = [];
const mk = async (url, tag) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); await p.goto(url); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 60000 }); return p; };
const host = await mk('http://localhost:8765/?mp=host&style=coop&room=tname&seed=777&tr=bc', 'H');
const link = (await host.evaluate(() => document.getElementById('mp-link').value)).replace(/^https?:\/\/[^/]+/, 'http://localhost:8765');
const guest = await mk(link, 'G');
await guest.waitForTimeout(4000);
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
// the friend opens the flag window, an update from the host reloads the game while it is open (before 1.61 that was
// every 2 s; now a full update every 8-30 s), then the friend types a name, picks a sign and colour, and taps Save
await guest.evaluate(() => (0, eval)(`showInsignia(game.countries[0]); loadGame(JSON.parse(JSON.stringify(mpSnapshot()))); 0`));
await guest.fill('#ins-name', 'Harbourton');
await guest.evaluate(() => document.querySelector('.ins-sign[data-sign="cross"]').click());
const want = await guest.evaluate(() => (0, eval)(`(() => { const b = [...document.querySelectorAll('.ins-col')].find(e => !e.classList.contains('sel')); b.click(); return b.dataset.col; })()`));
await guest.evaluate(() => document.querySelector('#md-btns button.go').click());
await guest.waitForTimeout(5000);
const st = p => p.evaluate(() => (0, eval)(`({ short: game.countries[0].short, hex: game.countries[0].hex, sign: game.countries[0].sign })`));
const h = await st(host), g = await st(guest);
ok(h.short === 'Harbourton' && h.sign === 'cross' && h.hex === want, 'the host has the new name, sign and colour', h);
ok(g.short === 'Harbourton' && g.sign === 'cross', 'the friend keeps it after the next updates', g);
// and the other way: the host renames, the friend sees it with the next updates
await host.evaluate(() => (0, eval)(`setInsignia(game.countries[0], game.countries[0].hex, 'bands', 'Saltmarsh')`));
// updates go every 2 s of game time, which runs slower in a tab in the background: wait up to 12 s
for (let k = 0; k < 12 && (await st(guest)).short !== 'Saltmarsh'; k++) await guest.waitForTimeout(1000);
const g2 = await st(guest);
ok(g2.short === 'Saltmarsh' && g2.sign === 'bands', 'the host renames it back: the friend sees it', g2);
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await browser.close();
