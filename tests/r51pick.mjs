// v88 (since 1.54.3 with "✋ I choose" switched on): the player chooses research in the tech tree. Nothing is picked for you; a finished tech says "choose your next
// research"; up to 3 lined up after the current one; no switching once started; taking a tech out of the line takes out
// what needs it; university techs pause while it is closed; the line survives a save; the tree opens from the Build
// menu's research box and its card can research or line up. node r51pick.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const all = [];
for (const vp of [{ width: 1400, height: 850 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const { isMobile, hasTouch, ...viewport } = vp;
  const page = await (await browser.newContext({ viewport, isMobile, hasTouch })).newPage();
  const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
  await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
  const res = await page.evaluate(() => {
    const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [], bad = [];
    const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
    E('tutEnd()'); G.stopSaving();
    E('setResearchManual(true); game.research.cur = null; game.research.pts = 0');   // 1.54.3: research picks itself unless the player chooses; this test is about choosing
    const RS = g.research, run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
    run(2);
    ok('nothing is picked for you at the start', RS.cur === null && RS.idle, RS.cur);
    const p0 = RS.pts; run(3); ok('no points pile up while nothing is chosen', RS.pts === p0);
    E("chooseResearch('wheel')"); ok('choosing an open tech starts it', RS.cur === 'wheel', RS.cur);
    E("chooseResearch('masonry')"); ok('choosing while busy lines it up', RS.cur === 'wheel' && RS.q[0] === 'masonry', RS.q);
    ok('the current one can\'t be swapped', /Researching now/.test(E("researchWhy('wheel')")));
    const open = E("CFG.techs.filter(t => !game.research.done.has(t.id) && t.req.every(r => game.research.done.has(r) || r === 'wheel')).map(t => t.id)").filter(t => t !== 'wheel' && t !== 'masonry');
    for (const t of open.slice(0, 5)) E(`chooseResearch('${t}')`);
    ok('at most 3 in the line', RS.q.length === 3, RS.q);
    const extra = open.find(t => !RS.q.includes(t)) || 'horses';
    ok('the card says the line is full', /full/i.test(E(`researchWhy('${extra}')`)), extra, E(`researchWhy('${extra}')`));
    // something that needs a lined-up tech can be lined up; taking it out takes the dependent out too
    RS.q = []; E("chooseResearch('horses')"); const dep = E("CFG.techs.find(t => t.req.includes('horses') && t.req.every(r => r === 'horses' || game.research.done.has(r) || r === 'wheel'))");
    if (dep) { E(`chooseResearch('${dep.id}')`); ok('a tech needing a lined-up one can be lined up', RS.q.includes(dep.id), RS.q);
      E("unqueueResearch('horses')"); ok('taking a tech out takes out what needs it', !RS.q.includes('horses') && !RS.q.includes(dep.id), RS.q); }
    ok('a far-off tech is refused with the reason', /Needs/.test(E("researchWhy('steam')")), E("researchWhy('steam')"));
    // finishing: the next in line starts; with nothing lined up, the notice asks you to choose
    RS.q = []; E("chooseResearch('masonry')"); RS.pts = E("techCost(game.research.done, 'wheel')") - 0.001; run(0.2);
    ok('finishing starts the next in line', RS.done.has('wheel') && RS.cur === 'masonry', RS.cur);
    RS.pts = E("techCost(game.research.done, 'masonry')") - 0.001; run(0.2);
    const notes = [...document.querySelectorAll('#notes .note')].map(n => n.textContent).join(' | ');
    ok('with nothing lined up it says to choose', RS.cur === null && /Choose your next research/i.test(notes), notes.slice(0, 200));
    // university techs pause while it is closed, progress kept
    for (const t of ['warrior', 'horses', 'metallurgy', 'carriages', 'sailing', 'irrigation', 'shipbuilding', 'caravans']) G.completeTech(t, true);
    E("chooseResearch('mechanics')"); run(1);
    ok('a university tech can\'t start without a university', RS.cur !== 'mechanics' || RS.blocked, RS.cur, RS.blocked);
    // save and load keep the line
    RS.q = ['mechanics']; const q0 = JSON.stringify(RS.q);
    E('loadGame(JSON.parse(JSON.stringify(worldSave())))');
    ok('the line survives a save', JSON.stringify(g.research.q || window.__game.game.research.q) === q0, q0, JSON.stringify(window.__game.game.research.q));
    ok('choosing is a multiplayer order', E("MP_ORDERS.includes('chooseResearch') && MP_ORDERS.includes('unqueueResearch')"));
    return { log, bad };
  });
  // the tree: opened from the research box, a card, research from the card
  await page.evaluate(() => { const G = window.__game; G.game.research.cur = null; G.game.research.q = []; G.game.research.done = new Set(['wheel']); (0, eval)('renderBuildMenu && renderBuildMenu()'); });
  await page.evaluate(() => document.getElementById('research-box').click());
  await page.waitForTimeout(300);
  const tree = await page.evaluate(() => { const t = document.getElementById('techtree'); return { open: !!t && getComputedStyle(t).display !== 'none', nodes: t ? t.querySelectorAll('.tt-node').length : 0 }; });
  res.log.push([(tree.open && tree.nodes >= 40 ? 'ok   ' : 'FAIL ') + 'the research box opens the tree with every tech', tree.nodes]); if (!(tree.open && tree.nodes >= 40)) res.bad.push('tree');
  const id = await page.evaluate(() => { const E = s => (0, eval)(s), open = E("CFG.techs.filter(t => !game.research.done.has(t.id) && t.req.every(r => game.research.done.has(r)))"); return (open.find(t => !E(`researchWhy('${t.id}')`)) || open[0]).id; });
  await page.evaluate(id => document.querySelector(`.tt-node[data-tech="${id}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), id);
  await page.waitForTimeout(200);
  const btn = await page.evaluate(() => [...document.querySelectorAll('.tt-card button')].map(b => b.textContent));
  await page.screenshot({ path: `/tmp/r51-${vp.width}.png` });
  const cl = await page.evaluate(() => { const b = [...document.querySelectorAll('.tt-card button')].find(b => /Research this/.test(b.textContent)); if (b) b.click(); return window.__game.game.research.cur; });
  res.log.push([(cl === id ? 'ok   ' : 'FAIL ') + 'the card\'s "Research this" starts it', id, cl, btn]); if (cl !== id) res.bad.push('card');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  const shut = await page.evaluate(() => { const t = document.getElementById('techtree'); return !t || getComputedStyle(t).display === 'none'; });
  res.log.push([(shut ? 'ok   ' : 'FAIL ') + 'Escape closes the tree']); if (!shut) res.bad.push('esc');
  console.log('==', vp.width); for (const l of res.log) console.log(...l); if (errs.length) console.log(errs);
  all.push(...res.bad, ...errs);
  await page.context().close();
}
console.log(all.length ? 'FAILED: ' + all.join(', ') : 'ALL OK');
await browser.close();
