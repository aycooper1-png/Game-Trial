// v96: the test lab. lab.html lists every lab; each lab opens at phone size with no errors, its short text and its bar;
// your own saved game is never touched; what isn't part of a lab is crossed out and does nothing; each lab's ready-made
// world (war next door with troops, a second territory across the water, the university, the haze, two fortresses…);
// the ⚡ triggers (a disaster, the next age, a raider camp); ×4 speed; the bug report (its text, and GitHub). node r62lab.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const bad = [], ok = (n, c, ...x) => { console.log((c ? 'ok   ' : 'FAIL ') + n, ...x.map(v => typeof v === 'string' ? v : JSON.stringify(v))); if (!c) bad.push(n); };
const list = await ctx.newPage(); await list.goto('http://localhost:8765/lab.html'); await list.waitForTimeout(600);
await list.evaluate(() => localStorage.setItem('game-trial-save-v2', 'MY-REAL-GAME'));
const labs = await list.evaluate(() => [...document.querySelectorAll('a.lab')].map(a => a.getAttribute('href').split('lab=')[1]));
ok('lab.html lists every lab', labs.length >= 17 && labs.includes('war') && labs.includes('trade'), labs.length);
const open = async id => { const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(`http://localhost:8765/?lab=${id}`); await p.waitForFunction(() => !document.getElementById('loading'), null, { polling: 400, timeout: 120000 }); await p.waitForTimeout(500); return p; };
const run = (p, s) => p.evaluate(s => { for (let k = 0; k < s * 20; k++) (0, eval)('tickAll(0.05)'); }, s);
const E = (p, s) => p.evaluate(s => (0, eval)(s), s);
for (const id of labs) {
  const p = await open(id);
  const intro = await p.evaluate(() => document.getElementById('md-text').innerText);
  await E(p, 'closeModal()'); await run(p, 3);
  const st = await p.evaluate(() => { const E = s => (0, eval)(s), g = window.__game.game, C = E('activeCountry()');
    return { bar: !!document.getElementById('labbar'), x: document.querySelectorAll('.lab-x').length, noSave: E('noSave'), doms: g.countries.filter(c => c.alive).length, war: g.nations.filter(n => n.hostile).length,
      troops: E('totalUnits()'), uni: g.buildings.some(b => b.type === 'university' && !b.site), fog: !E('fogOf().all'), forts: g.buildings.filter(b => b.type === 'fort' && !b.site && E('owner')[b.i]).length,
      pad: g.buildings.some(b => b.type === 'pad' && !b.site), comp: g.buildings.some(b => b.type === 'computer' && !b.site), known: Object.keys(E('knownList()')).length, crowd: C.people > (C.cap || 1e9) }; });
  ok(`${id}: opens with its text and bar, no errors, never saves`, intro.length > 40 && st.bar && st.noSave && !p.errs.length, p.errs.slice(0, 2));
  if (id === 'war') ok('war: at war next door, with troops', st.war >= 1 && st.troops >= 40, st);
  if (id === 'walls') ok('walls: two fortresses and a hostile neighbour', st.forts >= 2 && st.war >= 1, st);
  if (id === 'links') ok('links: a second territory across the water', st.doms >= 2, st);
  if (id === 'research') ok('research: the university stands', st.uni, st);
  if (id === 'explore') ok('explore: the haze is there', st.fog, st);
  if (id === 'space') ok('space: a launch pad stands', st.pad, st);
  if (id === 'cais') ok('cais: a computer stands', st.comp, st);
  if (id === 'diplomacy' || id === 'trade') ok(`${id}: every nation met`, st.known >= 5, st);
  if (id === 'war') {
    const blocked = await p.evaluate(() => { const t = []; window.toast = m => t.push(m); (0, eval)('toggleBuildMenu(true)'); const x = document.querySelector('#bm-grid .bm-card.lab-x'); x && x.click(); (0, eval)("setTool('farm')"); (0, eval)("setCmd('expand')"); (0, eval)('toggleBuildMenu(false)'); return { t, tool: window.__game.game.tool, cmd: window.__game.game.cmd }; });
    ok('war: crossed-out buildings and commands do nothing but say so', blocked.t.length >= 3 && blocked.t.every(m => /not part of this lab/.test(m)) && blocked.tool !== 'farm' && blocked.cmd === 'attack', blocked);
    const tw = await p.evaluate(() => window.__game.game.time); await p.evaluate(() => document.getElementById('lb-speed').click()); await p.waitForTimeout(1500); const tw2 = await p.evaluate(() => window.__game.game.time);
    ok('×4 speed', (await p.evaluate(() => document.getElementById('lb-speed').textContent)) === '×4' && tw2 - tw > 2.5, tw2 - tw);
  }
  if (id === 'climate') {
    await p.evaluate(() => document.querySelector('[data-lb="acts"]').click()); await p.waitForTimeout(200);
    const n0 = await E(p, '(CL.dis || []).length');
    await p.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(b => /Earthquake/.test(b.textContent)).click());
    ok('climate: ⚡ sets off an earthquake', (await E(p, '(CL.dis || []).length')) > n0);
    await p.evaluate(() => document.querySelector('[data-lb="bug"]').click()); await p.fill('#lab-bug-text', 'test report');
    const pop = ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null);
    await p.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(b => /Send/.test(b.textContent)).click());
    const pg = await pop, url = pg ? decodeURIComponent(pg.url()) : ''; if (pg) await pg.close();
    const rep = await p.evaluate(() => document.getElementById('lab-bug-copy').value);
    ok('the bug report: the lab, the words, errors and the last moments', /Climate/.test(rep) && /test report/.test(rep) && /Errors caught/.test(rep) && /Earthquake/.test(rep), rep.slice(0, 120));
    ok('the bug report opens on the game\'s GitHub page', /aycooper1-png\/Game-Trial\/issues\/new/.test(url) && /lab-bug/.test(url), url.slice(0, 120));
  }
  if (id === 'ages') { const e0 = await E(p, 'realmEra()'); await p.evaluate(() => document.querySelector('[data-lb="acts"]').click()); await p.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(b => /Next age/.test(b.textContent)).click()); ok('ages: ⚡ Next age', (await E(p, 'realmEra()')) === e0 + 1); }
  if (id === 'raiders') { await p.evaluate(() => document.querySelector('[data-lb="acts"]').click()); await p.evaluate(() => [...document.querySelectorAll('#md-btns button')].find(b => /raider camp/.test(b.textContent)).click()); ok('raiders: ⚡ a raider camp', (await E(p, '(game.raiders || []).length')) >= 1); }
  await p.close();
}
ok('your own saved game is untouched', await list.evaluate(() => localStorage.getItem('game-trial-save-v2') === 'MY-REAL-GAME'));
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
