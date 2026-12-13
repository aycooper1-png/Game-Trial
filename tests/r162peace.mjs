// 1.62 (owner: "my territory kept getting shelled by an enemy that I had made peace with", as the second player in
// co-op): the friend opens the Make peace window, an update from the host loads the game afresh under it, the friend asks
// for peace: the host makes the peace too (before 1.61.1 the order named an old copy of the nation and did nothing on
// the host, so the war, and the shelling, went on there).
// Usage: node r162peace.mjs [port]   (serve the repo and run the local peer server first: docs/testing.md)
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const errs = [];
const mk = async (url, tag) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); await p.goto(url); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 60000 }); return p; };
const host = await mk(`http://localhost:${port}/?mp=host&style=coop&room=tpeace${port}&seed=777&tr=bc`, 'H');
const link = (await host.evaluate(() => document.getElementById('mp-link').value)).replace(/^https?:\/\/[^/]+/, `http://localhost:${port}`);
const guest = await mk(link, 'G');
await guest.waitForTimeout(4000);
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
// the host's realm goes to war with a nation that would take peace
const nid = await host.evaluate(() => (0, eval)(`(() => { const n = game.nations.find(q => q.alive && !q.dumb && q.tiles); n.knowsP = true; game.research.done.add('radio'); setWar('P', n.id, true); addOp('P', n.id, 200); n.lost = 50; return n.id; })()`));
for (let k = 0; k < 12 && !(await guest.evaluate(id => game.nations[id].hostile, nid)); k++) await guest.waitForTimeout(1000);
ok(await guest.evaluate(id => game.nations[id].hostile, nid), 'the friend sees the war');
// (with Radio the request goes at once and the answer comes a few seconds later)
// the friend opens the window, the game reloads under it, the friend taps Plain peace
await guest.evaluate(id => (0, eval)(`(() => { const n = game.nations[${'${id}'}]; window.__stale = n; loadGame(JSON.parse(JSON.stringify(mpSnapshot()))); MP.ui = true; dipAction(__stale, 'peace'); MP.ui = false; })()`.replace('${id}', id)), nid);
for (let k = 0; k < 70 && (await host.evaluate(id => game.nations[id].hostile, nid)); k++) await host.waitForTimeout(1000);
ok(!(await host.evaluate(id => game.nations[id].hostile, nid)), 'the host is at peace with it too (no more shelling)');
for (let k = 0; k < 12 && (await guest.evaluate(id => game.nations[id].hostile, nid)); k++) await guest.waitForTimeout(1000);
ok(!(await guest.evaluate(id => game.nations[id].hostile, nid)), 'and the friend, after the next updates');
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await browser.close();
