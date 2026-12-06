// v90: each age reached makes settlements hold 15% more (on top of the land rule), for you and the nations; a notice for a
// new age; settlements drawn in their age's style. node r55age.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
  E('tutEnd()'); G.stopSaving(); for (let k = 0; k < 40; k++) G.tick(0.05);
  const C = G.activeCountry(), S = E('nearestSettlement')(C, C.lx, C.ly), n = g.nations[0];
  E('recomputeBuildings()'); const b0 = S.base, cap0 = C.cap, nc0 = n.cap;
  document.getElementById('notes').innerHTML = '';
  G.completeTech('wheel'); G.completeTech('sailing');   // Sailing is Classical: a new age
  E('recomputeBuildings()');
  ok('a new age: the settlement holds 15% more on the same land', Math.abs(S.base / b0 - 1.15) < 0.01, b0, S.base);
  ok('and the territory too', C.cap > cap0 * 1.1, cap0, C.cap);
  ok('a notice says so', [...document.querySelectorAll('#notes .note')].some(x => /new age/i.test(x.textContent)));
  for (const t of CFG.techs.filter(t => t.era <= 2)) n.R.add(t.id); E('recomputeBuildings()');
  ok('a nation in the Medieval age holds 30% more', Math.abs(n.cap / nc0 - 1.3) < 0.02, nc0, n.cap);
  const first = E('ageSpriteFor')(S, 'c' + E('settlementLevel')(S), 'x');
  ok("the first time, the old picture stands in while the age's one is made", first === 'x' && !!E('SVG')['age1_0_c' + E('settlementLevel')(S)], first);
  return { log, i: S.i };
});
await page.waitForTimeout(300);
const later = await page.evaluate(i => { const E = s => (0, eval)(s), S = E('buildingAt')(i); return E('ageSpriteFor')(S, 'c' + E('settlementLevel')(S), 'x'); }, r.i);
r.log.push([(/^age1_0_c/.test(later) ? 'ok   ' : 'FAIL ') + "a moment later the settlement is drawn in its age's style", later]);
// pictures: home at the detail view in three ages
for (const [era, name] of [[0, 'ancient'], [4, 'industrial'], [8, 'interplanetary']]) {
  await page.evaluate(([era, i]) => { const E = s => (0, eval)(s), G = window.__game, RS = G.game.research; RS.done = new Set(CFG.techs.filter(t => t.era <= era).map(t => t.id)); E('recomputeBuildings()');
    const [x, y] = E('tileCenter')(i); G.cam.x = x; G.cam.y = y; G.cam.zoom = 16; E('render()'); }, [era, r.i]);
  await page.waitForTimeout(400);
  await page.evaluate(() => (0, eval)('render()'));
  await page.screenshot({ path: `/tmp/r55-${name}.png`, clip: { x: 45, y: 250, width: 300, height: 300 } });
}
for (const l of r.log) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
if (errs.length) { console.log(errs); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
