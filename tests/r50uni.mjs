// 2026-12-03 (v84): the university's upkeep on the wheat to spare and a little cheaper; short of wheat it works at a
// smaller bonus; it closes only without its gold or under half its wheat; an on/off switch; the notice once a minute.
// On the owner's game of 2026-12-03 (tests/fixtures/owner-dec03.txt). Usage: node r50uni.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-dec03.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed, port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-intro-seen', '1'); });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const r = await page.evaluate(async () => {
  const E = s => (0, eval)(s), out = {}; window.__game.stopSaving(); try { E('tutEnd()'); } catch (e) {}
  for (let k = 0; k < 60; k++) window.__game.tick(0.05);
  const u = E('myUni()'), live = E('game.countries').filter(c => c.alive), box = document.getElementById('notes');
  E('uniBillAt = -99'); const B = E('uniBill()');
  let gross = 0; for (const c of live) gross += Math.max(0, c.prod.wheat);
  out.bill = { gold: B.gold, wheat: B.wheat, share: B.share, grossWheat: gross };
  const step = (n, f) => { for (let k = 0; k < n; k++) { if (f) f(); E('stepUniversity(0.05)'); } };
  const setW = w => live.forEach(c => c.res.wheat = w / live.length), setG = g => live.forEach(c => c.res.gold = g / live.length);
  // plenty: open, full bonus
  u.unpaid = false; E('uniWheatK = 1'); setG(1e6); setW(1e6); step(200); out.full = [u.unpaid, E('uniBonus()')];
  // (the owner's realm has no wheat to spare just now, so the wheat bill is 0: set one by hand for the wheat checks)
  const fake = () => { E('uniBillAt = game.time'); E('uniBillV = { gold: 1, wheat: 10, share: 0.2 }'); };
  const B2 = { wheat: 10 };
  // wheat coming in at ~70% of the bill: open, a smaller bonus
  { setW(0); step(400, () => { fake(); live.forEach(c => c.res.wheat += B2.wheat * 0.05 * 0.7 / live.length); }); out.part = [u.unpaid, E('uniWheatK'), E('uniBonus()')]; }
  // wheat at ~30%: closes
  { setW(0); step(200, () => { fake(); live.forEach(c => c.res.wheat += B2.wheat * 0.05 * 0.3 / live.length); }); out.low = u.unpaid; }
  E('uniBillAt = -99');
  // gold short: closes; one notice even if it opens and closes again within a minute
  u.unpaid = false; E('uniToldAt = -1e9'); box.innerHTML = ''; let notes = 0;
  const mo = new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(nd => { if (/university has closed/.test(nd.textContent)) notes++; }))); mo.observe(box, { childList: true });
  setW(1e6); setG(0); step(5); out.goldShort = u.unpaid;
  setG(1e6); step(5); setG(0); step(5); await new Promise(r => setTimeout(r, 30)); out.notes1 = notes;
  box.innerHTML = ''; E('game.time += 61'); setG(1e6); step(5); setG(0); step(5); await new Promise(r => setTimeout(r, 30)); out.notes2 = notes; mo.disconnect();
  // the switch: off = no upkeep, not working; card button
  setG(1e6); setW(1e6); step(5); const g0 = live.reduce((t, c) => t + c.res.gold, 0);
  E('setUniOn(false)'); step(100); out.offPaid = g0 - live.reduce((t, c) => t + c.res.gold, 0); E('game.time += 1'); out.offWorks = E('uniWorks()');
  E('cardOf = ' + u.i); E('refreshCard(true)'); out.cardBtn = [...document.querySelectorAll('#bc-btns .bc-switch')].map(b => b.textContent + (b.querySelector('button.on') || {}).textContent).find(t => /university/i.test(t));   // (1.55: an On / Off switch)
  out.cardLine = document.getElementById('bcard').textContent.match(/Closed by you[^.]*/);
  E('noSave = false'); E('saveGame()'); E('noSave = true'); const sv = JSON.parse(localStorage.getItem('game-trial-save-v2')); out.saved = sv.space && sv.space.uniOff;
  E('setUniOn(true)'); step(5); out.onAgain = E('uniWorks()');
  // nations: a bonus share, not just true/false
  out.nat = E('game.nations').filter(n => n.alive && n.uni).map(n => n.uni).slice(0, 3);
  return out;
});
const ok = (t, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; }; let bad = 0;
ok('the bill: on the wheat to spare, well under the gross harvest', r.bill.wheat < r.bill.grossWheat * 0.5, r.bill);
ok('plenty: open with the full +15%', !r.full[0] && Math.abs(r.full[1] - 1.15) < 0.01, r.full);
if (r.part) ok('70% of the wheat: still open, a smaller bonus', !r.part[0] && r.part[2] > 1.05 && r.part[2] < 1.14, r.part);
if (r.low !== undefined) ok('30% of the wheat: closed', r.low === true);
ok('no gold: closed', r.goldShort === true);
ok('the closed notice once within a minute, again after a minute', r.notes1 === 1 && r.notes2 === 2, [r.notes1, r.notes2]);
ok('closed by hand: no upkeep, research past the middle ages stops', r.offPaid === 0 && !r.offWorks, [r.offPaid, r.offWorks]);
ok('the card has the switch and says so', /University open.*Off$/.test(r.cardBtn || '') && !!r.cardLine, [r.cardBtn, r.cardLine && r.cardLine[0]]);
ok('saved', r.saved === 1);
ok('opened again: it works', r.onAgain === true);
console.log('nations\' university shares', JSON.stringify(r.nat));
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(bad ? bad + ' FAILED' : 'ALL PASSED');
await browser.close();
