// Round 26, item 4: a nation's answer stays on screen until tapped, says why and what follows, and is kept on the
// nation's panel (phone size).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const out = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [];
  E('tutEnd()'); G.stopSaving();
  document.querySelectorAll('#notes .note').forEach(x => x.remove());
  const n = g.nations.find(m => m.alive && m.tiles);
  E(`openDiplomacy(game.nations[${n.id}])`);
  E("dipDraft.ask.res.wood = 500");                 // asking for goods for nothing: they should refuse
  E(`dipAction(game.nations[${n.id}], 'trade')`);
  E(`dipDraft.ask.res = {}; dipDraft.give.res = { wheat: 5 }; dipAction(game.nations[${n.id}], 'trade')`);   // a small gift
  E(`dipAction(game.nations[${n.id}], 't:nonagg')`);
  for (let k = 0; k < 200 * 20 && (g.envoys || []).length; k++) G.tick(0.05);   // round 30: couriers walk there and back
  for (let k = 0; k < 40 * 20; k++) G.tick(0.05);   // then 40 s: answers that would have faded before
  log.push(['answers still on screen after 40 s', [...document.querySelectorAll('#notes .note.stay')].map(x => x.innerText.replace(/\s+/g, ' ')).join('\n   ')]);
  E(`openDiplomacy(game.nations[${n.id}])`);
  log.push(['on the panel', document.querySelector('.dp-replies')?.innerText.replace(/\n/g, ' | ')]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l, null, 1));
await page.evaluate(() => (0, eval)('closeDiplomacy ? closeDiplomacy() : 0')).catch(() => {});
await page.waitForTimeout(1500); await page.screenshot({ path: '/tmp/r26_ans.png' });
const before = await page.evaluate(() => document.querySelectorAll('#notes .note.stay').length);
await page.evaluate(() => document.querySelector('#notes .note.stay').click());
console.log('tapping one closes it:', before, '->', await page.evaluate(() => document.querySelectorAll('#notes .note.stay').length));
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
