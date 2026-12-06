// v95: walls come back when the game is reopened (from v82 to v94 the line saving them was silenced by a note left
// mid-line, so every wall vanished on reload). Builds two fortresses and a wall, saves, reopens twice. node r61wallsave.mjs
import { chromium, CHROME } from '/home/claude/game-trial/tests/pw.mjs';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1200, height: 800 } })).newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const port = process.argv[2] || 8765;
await p.goto(`http://localhost:${port}/?seed=42`); await p.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
const made = await p.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E('tutEnd()'); G.knowAll && G.knowAll(); E('debugOn()');
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const A = G.activeCountry();
  for (let k = 0; k < 8; k++) { A.people = A.cap + 400; G.setPct(100); G.startPush(Math.floor(A.lx) + [30, -30, 0, 0, 25, -25, 25, -25][k], Math.floor(A.ly) + [0, 0, 30, -30, 25, 25, -25, -25][k]); run(8); }
  const own = i => G.countryAt(i) === A;
  const near = (x, y, t) => { for (let r = 0; r < 8; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(x + dx, y + dy); if (own(i) && !G.canBuild(i, t)) return i; } return -1; };
  const cx = Math.floor(A.lx), cy = Math.floor(A.ly);
  const fa = near(cx - 16, cy + 8, 'fort'), fb = near(cx + 16, cy + 8, 'fort');
  G.tryBuild(fa, 'fort'); G.tryBuild(fb, 'fort');
  for (let k = 0; k < 120 && (G.buildingAt(fa)?.site || G.buildingAt(fb)?.site); k++) run(1);
  const ok = E(`buildWall(${fa}, ${fb})`);
  run(2);
  E('debugOff && debugOff()'); g.debug = false;
  E('saveGame()');
  const s = JSON.parse(localStorage.getItem('game-trial-save-v2'));
  return { ok, walls: g.walls.length, saved: (s.walls || []).length, forts: [!!G.buildingAt(fa), !!G.buildingAt(fb)] };
});
console.log('built:', JSON.stringify(made));
const bad = []; if (!made.ok || made.saved !== 1) bad.push('the wall is saved');
for (let k = 0; k < 2; k++) {
  await p.reload(); await p.waitForFunction(() => !document.getElementById('loading'), null, { polling: 500 });
  const r = await p.evaluate(() => { const g = window.__game.game, s = JSON.parse(localStorage.getItem('game-trial-save-v2')); const sw = (s.walls || [])[0]; return { onLoad: g.walls.length, inSave: (s.walls || []).length, fortsAt: sw ? [!!(0, eval)('building')[sw[0]], !!(0, eval)('building')[sw[1]], (0, eval)(`buildingAt(${sw[0]})`)?.type, (0, eval)(`buildingAt(${sw[1]})`)?.type] : null }; });
  console.log('reopen', k + 1, JSON.stringify(r)); if (r.onLoad !== 1) bad.push('the wall is there after reopening ' + (k + 1));
  await p.evaluate(() => (0, eval)('saveGame()'));
}
if (errs.length) bad.push(...errs);
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await b.close();
