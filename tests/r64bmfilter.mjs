// v99 (owner, 2026-12-07): the Build menu's kinds: All, then a small icon per kind of building under the research box;
// tapping one shows only that kind; it opens on All every time; locked buildings still show. Phone and desktop.
// Usage: node r64bmfilter.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const bad = [];
for (const [w, h, n] of [[390, 844, 'phone'], [1300, 900, 'desktop']]) {
  const page = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 500, hasTouch: w < 500 })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.clear(); });
  await page.goto(`http://localhost:${port}/?seed=7`); await page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000, polling: 500 });
  const E = s => page.evaluate(s => (0, eval)(s), s);
  const ok = (name, c, ...x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + ': ' + name, ...x); if (!c) bad.push(n + ': ' + name); };
  await E("tutEnd(); CUT.on && cutEnd(); document.querySelectorAll('#notes .note').forEach(e => e.remove()); toggleBuildMenu(true); 0");
  let r = JSON.parse(await E("JSON.stringify({ btns: [...document.querySelectorAll('#bm-filter .bmf')].map(e => e.dataset.k || 'All'), on: document.querySelector('.bmf.on').dataset.k, cats: document.querySelectorAll('#bm-grid .bm-cat').length, below: document.getElementById('bm-filter').previousElementSibling.id })"));
  ok('All, then one button for each kind (and Crafting), under the research box', r.btns[0] === 'All' && r.btns.includes('Energy') && r.btns.includes('Space') && r.btns.includes('Crafting') && r.below === 'research-box', JSON.stringify(r));
  ok('it opens on All, every kind shown', r.on === '' && r.cats === r.btns.length - 1, JSON.stringify(r));
  await page.click('.bmf[data-k="Space"]'); await page.waitForTimeout(200);
  r = JSON.parse(await E("JSON.stringify({ cats: [...document.querySelectorAll('#bm-grid .bm-cat')].map(e => e.textContent), cards: document.querySelectorAll('#bm-grid .bm-card').length, locked: document.querySelectorAll('#bm-grid .bm-card.locked').length })"));
  ok('Space shows only the space buildings, locked ones included', r.cats.length === 1 && r.cats[0] === 'Space' && r.cards > 3 && r.locked > 0, JSON.stringify(r));
  await page.click('.bmf[data-k="Crafting"]'); await page.waitForTimeout(200);
  r = JSON.parse(await E("JSON.stringify([...document.querySelectorAll('#bm-grid .bm-cat')].map(e => e.textContent))"));
  ok('Crafting shows only crafting', r.length === 1 && r[0] === 'Crafting', JSON.stringify(r));
  await E('toggleBuildMenu(false); toggleBuildMenu(true); 0');
  r = await E("document.querySelector('.bmf.on').dataset.k");
  ok('closed and opened again: back on All', r === '', r);
  ok('no errors', !errs.length, errs.join('\n'));
}
console.log(bad.length ? `\n${bad.length} FAILED` : '\nALL OK');
await b.close();
process.exit(bad.length ? 1 : 0);
