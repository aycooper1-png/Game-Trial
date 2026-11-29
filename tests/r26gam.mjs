// Round 26, item 8: the C.A.I.S.'s walls (Hadrian's Gambit) go up as one line of forts along the border facing the
// nations, each fort joined to at most two neighbours (no zigzag web); no new line just in front of an old one.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const out = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [];
  E('tutEnd()'); G.stopSaving(); E('debugOn()');
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const A = G.activeCountry(), W = E('W');
  // push the border out toward the nearest nation
  const n = g.nations.filter(m => m.alive && m.tiles).sort((p, q) => Math.hypot(p.lx - A.lx, p.ly - A.ly) - Math.hypot(q.lx - A.lx, q.ly - A.ly))[0];
  for (let k = 0; k < 10; k++) { A.people = A.cap + 600; G.setPct(100); G.startPush(Math.floor(n.lx), Math.floor(n.ly)); run(10); }
  for (let k = 0; k < 4; k++) { A.people = A.cap + 600; G.setPct(100); G.startPush(Math.floor(A.lx) + [40, -40, 0, 0][k], Math.floor(A.ly) + [0, 0, 40, -40][k]); run(10); }
  E('aiSpend = function () { return true; }');      // the test lets it spend freely
  const fake = { i: -1 };
  for (let k = 0; k < 80; k++) { const S = E('aiState')(fake); S.gambitAt = -99; E('aiDoGambit')(fake, A); run(3); }
  const forts = g.buildings.filter(b => b.type === 'fort' && b.gl != null);
  const walls = g.walls.filter(w => G.countryAt(w.a) === A);
  const deg = f => walls.filter(w => w.a === f.i || w.b === f.i).length;
  log.push(['line forts', forts.length, 'finished', forts.filter(f => !f.site).length, 'walls', walls.length, 'most walls on one fort', Math.max(0, ...forts.map(deg))]);
  // how far each line fort is from the border (should be near it)
  const edgeDist = f => { const x = f.i % W, y = Math.floor(f.i / W); for (let r = 1; r < 30; r++) for (let a = 0; a < 16; a++) { const px = Math.round(x + Math.cos(a / 16 * 6.283) * r), py = Math.round(y + Math.sin(a / 16 * 6.283) * r); if (G.countryAt(G.idx(px, py)) !== A) return r; } return 30; };
  log.push(['line forts: tiles from the border', forts.map(edgeDist).join(',')]);
  // how many face a nation within 40 tiles
  const facing = forts.filter(f => { const x = f.i % W, y = Math.floor(f.i / W); for (let a = 0; a < 16; a++) for (let d = 4; d <= 44; d += 4) { const t = G.idx(Math.round(x + Math.cos(a / 16 * 6.283) * d), Math.round(y + Math.sin(a / 16 * 6.283) * d)); if (G.aiOf[t]) return true; } return false; }).length;
  log.push(['line forts near a nation', facing, 'of', forts.length]);
  window.__fx = forts.length ? [forts[0].i % W, Math.floor(forts[0].i / W)] : [A.lx, A.ly];
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
await page.evaluate(() => { const G = window.__game; G.cam.x = window.__fx[0]; G.cam.y = window.__fx[1]; G.cam.zoom = 4; (0, eval)('if (typeof toggleCmdMenu === "function") toggleCmdMenu(false)'); });
await page.waitForTimeout(800); await page.screenshot({ path: '/tmp/r26_gambit.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
