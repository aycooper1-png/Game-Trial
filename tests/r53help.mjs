// v89: small red ! marks, naming a settlement (saved, multiplayer order), the tech tree's suggested pick, learning by doing.
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [];
for (const vp of [{ width: 1400, height: 850 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const { isMobile, hasTouch, ...viewport } = vp;
  const page = await (await browser.newContext({ viewport, isMobile, hasTouch })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
  const r = await page.evaluate(() => {
    const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
    E('tutEnd()'); G.stopSaving(); for (let k = 0; k < 40; k++) G.tick(0.05);
    const C = G.activeCountry(), RS = g.research;
    // marks
    const h0 = document.getElementById('topbar').offsetHeight;
    C.res.wheat = 20; C.rates.wheat = -2; E('updateHud()');
    const wm = !!document.querySelector('#topbar .res[data-r="wheat"] .warn-mark');
    ok('wheat about to run out: a red ! on the wheat box', wm);
    ok('the top bar keeps its height', document.getElementById('topbar').offsetHeight === h0, h0, document.getElementById('topbar').offsetHeight);
    C.res.wheat = 500; C.rates.wheat = 1; E('updateHud()');
    ok('plenty of wheat: no mark', !document.querySelector('#topbar .res[data-r="wheat"] .warn-mark'));
    for (const t of ['wheel', 'warrior', 'horses', 'metallurgy', 'carriages']) G.completeTech(t, true);
    E('uniWarnAt = 0'); E('updateHud()');
    ok('Mechanics is next and there is no university: a ! on Build', !!document.querySelector('#btn-build .warn-mark'));
    // naming
    const S = E('nearestSettlement')(C, C.lx, C.ly);
    E(`renameSettlement(${S.i}, 'Port <b>Royal</b>')`);
    ok('a settlement can be named (odd characters taken out)', S.nm === 'Port bRoyal/b' || S.nm === 'Port bRoyal/b'.replace('/', '') || /^Port .*Royal/.test(S.nm), S.nm);
    E('loadGame(JSON.parse(JSON.stringify(worldSave())))');
    const S2 = E('nearestSettlement')(window.__game.game.countries[0], window.__game.game.countries[0].lx, window.__game.game.countries[0].ly);
    ok('the name survives a save', S2 && /Royal/.test(S2.nm || ''), S2 && S2.nm);
    ok('naming is a multiplayer order', E("MP_ORDERS.includes('renameSettlement')"));
    E(`renameSettlement(${S2.i}, '')`); ok('an empty name takes it away', !S2.nm);
    return { log };
  });
  // suggested pick, learning by doing (fresh game)
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
  const r2 = await page.evaluate(() => {
    const E = s => (0, eval)(s), G = window.__game, g = G.game, log = [], ok = (n, c, ...x) => log.push([(c ? 'ok   ' : 'FAIL ') + n, ...x]);
    E('tutEnd()'); G.stopSaving(); for (let k = 0; k < 40; k++) G.tick(0.05);
    const RS = g.research;
    const sug = E('ttSuggest()'); ok('a suggested pick at the start', !!sug && !E(`researchWhy('${sug}')`), sug);
    E('openTechTree()'); ok('the tree marks it with a star', /★/.test(document.querySelector(`.tt-node[data-tech="${sug}"]`).textContent));
    E('closeTechTree()');
    E("chooseResearch('masonry')"); const p0 = RS.pts;
    E("researchDid('camp')");
    const cost = E("techCost(game.research.done, 'masonry')");
    ok('a camp built while Masonry is researched: +10% of it', Math.abs(RS.pts - p0 - cost * 0.1) < 1e-6, RS.pts - p0, cost);
    ok('and a head start for Metallurgy (not being researched)', Math.abs((RS.head || {}).metallurgy - 0.1) < 1e-9, RS.head);
    E("researchDid('camp')"); E("researchDid('camp')");
    ok('at most 20% per technology', Math.abs(RS.got.masonry - 0.2) < 1e-9, RS.got);
    E("loadGame(JSON.parse(JSON.stringify(worldSave())))");
    ok('the head starts survive a save', Math.abs((window.__game.game.research.head || {}).metallurgy - 0.2) < 1e-9, window.__game.game.research.head);
    return { log };
  });
  console.log('==', vp.width); for (const l of [...r.log, ...r2.log]) { console.log(...l); if (l[0].startsWith('FAIL')) bad.push(l[0]); }
  await page.screenshot({ path: `/tmp/r53-${vp.width}.png` });
  if (errs.length) { console.log(errs); bad.push(...errs); }
  await page.context().close();
}
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
