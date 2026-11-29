// Round 26, item 2: walls stop haulers (they go through a fortress or a gap left for an older road), they go faster
// beside a wall, a road already there gets a gap, a new road can't be cut through a wall, and goods porters go round.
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
  // grow the territory so a wall can cross it
  for (let k = 0; k < 8; k++) { A.people = A.cap + 400; G.setPct(100); G.startPush(Math.floor(A.lx) + [30, -30, 0, 0, 25, -25, 25, -25][k], Math.floor(A.ly) + [0, 0, 30, -30, 25, 25, -25, -25][k]); run(8); }
  const own = i => G.countryAt(i) === A;
  const near = (x, y, t) => { for (let r = 0; r < 8; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(x + dx, y + dy); if (own(i) && !G.canBuild(i, t)) return i; } return -1; };
  const cx = Math.floor(A.lx), cy = Math.floor(A.ly);
  const fa = near(cx - 16, cy + 8, 'fort'), fb = near(cx + 16, cy + 8, 'fort');
  G.tryBuild(fa, 'fort'); G.tryBuild(fb, 'fort');
  for (let k = 0; k < 120 && (G.buildingAt(fa)?.site || G.buildingAt(fb)?.site); k++) run(1);
  log.push(['two forts', !!G.buildingAt(fa) && !G.buildingAt(fa).site, !!G.buildingAt(fb) && !G.buildingAt(fb).site]);
  // a road already crossing where the wall goes: a road out to a building south of the line
  const bi = near(cx, cy + 16, 'base'); G.tryBuild(bi, 'base'); for (let k = 0; k < 120 && G.buildingAt(bi)?.site; k++) run(1);
  E(`(() => { const P = connectPlan(buildingAt(${bi})); if (!P.why) { roadThroughWalls(P.line); game.connects.push({ a: ${bi}, b: P.to, ...P.line }); markNet(); } })()`);
  const ok = E(`buildWall(${fa}, ${fb})`);
  const w = g.walls[g.walls.length - 1];
  log.push(['wall built', ok, 'tiles', w && w.tiles.length, 'gaps left for the road', w && (w.gaps || []).length]);
  const WBLK = E('WBLK'), WSIDE = E('WSIDE');
  let blocked = 0, side = 0; for (let i = 0; i < WBLK.length; i++) { blocked += WBLK[i]; side += WSIDE[i]; }
  log.push(['blocked tiles', blocked, 'tiles beside the wall', side]);
  // a hauler's route from north of the wall to south of it
  const S = E(`nearestSettlement(activeCountry(), ${cx}, ${cy})`);
  const prof = E('haulProf(activeCountry())');
  const [tx, ty] = [cx + 3.5, cy + 14.5];
  const r = E(`findRoute(${S.i % W + 0.5}, ${Math.floor(S.i / W) + 0.5}, ${tx}, ${ty}, haulProf(activeCountry()))`);
  let through = [];
  for (let k = 0; k < r.pts.length - 1; k++) { const [x0, y0] = r.pts[k], [x1, y1] = r.pts[k + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 4); for (let m = 1; m < n; m++) { const i = G.idx(Math.floor(x0 + (x1 - x0) * m / n), Math.floor(y0 + (y1 - y0) * m / n)); if (WBLK[i]) through.push(i); } }
  const gate = r.pts.some(([x, y]) => { const i = G.idx(Math.floor(x), Math.floor(y)); return i === fa || i === fb || (w.gaps || []).includes(i); });
  log.push(['hauler route crosses blocked wall tiles', through.length, 'goes by a fortress or a gap', gate, 'wet (no way)', !!r.wet]);
  // speed beside the wall
  const t0 = w.tiles[Math.floor(w.tiles.length / 2)], [wx, wy] = [t0 % W, Math.floor(t0 / W)];
  log.push(['side flags', WSIDE[G.idx(wx, wy - 1)], WSIDE[G.idx(wx, wy + 1)], WBLK[t0], E('FLEET.car.offRoad'), E('terrSpeed(' + G.idx(wx, wy - 1) + ')')]);
  log.push(['speed beside the wall vs open grass (hauler)', E(`hSpeed(${G.idx(wx, wy + 1)})`), E(`hSpeed(${G.idx(wx, wy - 6)})`)]);
  // a new road straight through the wall is refused
  const straight = E(`(() => { const L = makeLine(${G.idx(cx + 6, cy + 2)}, ${G.idx(cx + 6, cy + 14)}, sideOf(${G.idx(cx + 6, cy + 2)}), false, 20000); return L ? { ok: roadThroughWalls(L, true), crosses: L.tiles.filter(t => WBLK[t]).length, viaFort: L.tiles.some(t => t === ${fa} || t === ${fb}) } : null; })()`);
  log.push(['a new road across the wall', JSON.stringify(straight)]);
  // troops still cross freely
  const tr = E(`armyRoute(${fa}, ${tx}, ${ty}, activeCountry())`);
  log.push(['troops still get a route', !!tr]);
  // a hauler actually drives there
  const v = g.cars.find(c => c.country === A.id); E(`carGo(game.cars.find(c => c.country === ${A.id}), ${tx}, ${ty}, 'idle')`);
  let crossed = 0; for (let k = 0; k < 400 && v.pts; k++) { G.tick(0.05); if (WBLK[G.idx(Math.floor(v.x), Math.floor(v.y))]) crossed++; }
  log.push(['a porter drove there without stepping on the wall', crossed === 0, 'arrived', !v.pts || v.done]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
await page.evaluate(() => { const G = window.__game, w = G.game.walls[G.game.walls.length - 1]; if (w) { G.cam.x = w.tiles[(w.tiles.length / 2) | 0] % (0, eval)('W'); G.cam.y = Math.floor(w.tiles[(w.tiles.length / 2) | 0] / (0, eval)('W')); G.cam.zoom = 14; } });
await page.waitForTimeout(800); await page.screenshot({ path: '/tmp/r26_wall.png' });
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
