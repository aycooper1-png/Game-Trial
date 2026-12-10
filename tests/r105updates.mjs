// v105: the update log (📜 beside 📖 in the Command menu; every version, newest first) and the one-time notice:
// a returning player who missed versions 103-105 is told the numbers and shown only the latest; the notice comes once;
// a brand-new player gets none. Screenshots in /tmp/ul/. Usage: node r105updates.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const R = {};
async function open(seen, save) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(([seen, save]) => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); if (seen) localStorage.setItem('gt-seen-update', seen); if (save) localStorage.setItem('game-trial-save-v2', '{}'); } }, [seen, save]);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?seed=42`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000 });
  await p.evaluate(() => { try { (0, eval)('tutEnd()'); } catch (e) { /* none */ } });
  await p.waitForTimeout(5500);
  return { p, ctx, errs };
}
// returning player, last saw 102
let { p, ctx, errs } = await open('102');
R.notice = await p.evaluate(() => [...document.querySelectorAll('#notes .note')].map(n => n.innerText).find(t => /Updated to version/.test(t)) || null);
await p.screenshot({ path: '/tmp/ul/notice.png' });
R.seenNow = await p.evaluate(() => localStorage.getItem('gt-seen-update'));
await p.evaluate(() => (0, eval)('toggleGameMenu(true)')); await p.waitForTimeout(400);   // (1.55: 📖 and 📜 are in the ☰ menu)
await p.screenshot({ path: '/tmp/ul/cmd.png' });
R.buttons = await p.evaluate(() => { const a = document.querySelector('[data-act="tutorial"]').getBoundingClientRect(), c = document.querySelector('[data-act="updates"]').getBoundingClientRect(); return { sideBySide: Math.abs(a.top - c.top) < 4, tipTutorial: document.querySelector('[data-act="tutorial"]').title, tipLog: document.querySelector('[data-act="updates"]').title }; });
await p.click('[data-act="updates"]'); await p.waitForTimeout(500);
await p.screenshot({ path: '/tmp/ul/log.png' });
R.log = await p.evaluate(() => { const rows = [...document.querySelectorAll('.ul-row .ul-v')].map(x => x.firstChild.textContent); return { first: rows[0], last: rows[rows.length - 1], count: rows.length }; });
await p.evaluate(() => { const l = document.querySelector('.ul-list'); l.scrollTop = l.scrollHeight; }); await p.waitForTimeout(300);
await p.screenshot({ path: '/tmp/ul/log-end.png' });
R.errors1 = errs; await ctx.close();
// the same player again (last saw 1.54, old build 105): only small tweaks since, so no notice
({ p, ctx, errs } = await open('105'));
R.secondTime = await p.evaluate(() => [...document.querySelectorAll('#notes .note')].some(n => /Updated to version/.test(n.innerText)));
await ctx.close();
// a player who last saw 1.52: told of 1.53 to the newest, with the latest normal update's news
({ p, ctx, errs } = await open('1.52'));
R.fromNewName = await p.evaluate(() => [...document.querySelectorAll('#notes .note')].map(n => n.innerText).find(t => /Updated to version/.test(t)) || null);
R.tweakRows = await p.evaluate(() => (0, eval)('UPDATES').filter(u => u[0].split('.').length > 2).length);
await ctx.close();
// brand-new player: no notice
({ p, ctx, errs } = await open(null, false));
R.newPlayer = await p.evaluate(() => [...document.querySelectorAll('#notes .note')].some(n => /Updated to version/.test(n.innerText))); R.newDbg = await p.evaluate(() => ({ seen: localStorage.getItem('gt-seen-update'), keys: Object.keys(localStorage) }));
await ctx.close();
// a player with a saved game who never saw the log: told of this update only
({ p, ctx, errs } = await open(null, true));
R.existingPlayer = await p.evaluate(() => [...document.querySelectorAll('#notes .note')].map(n => n.innerText).find(t => /Updated to version/.test(t)) || null);
await ctx.close();
console.log(JSON.stringify(R, null, 1));
await b.close();
