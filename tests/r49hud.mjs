// 2026-12-03: the top bar keeps one height, and notices don't flicker. On the owner's game of 2026-12-03
// (tests/fixtures/owner-dec03.txt), whose university used to close and send its notice several times a second.
// Usage: node r49hud.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-dec03.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed, port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true, isMobile: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-intro-seen', '1'); });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const log = [], bad = [], ok = (t, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + t, ...x]); if (!c) bad.push(t); };
for (const w of [390, 430, 1000, 1400]) {
  await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const E = s => (0, eval)(s); window.__game.stopSaving(); try { E('tutEnd()'); } catch (e) {}
    const tb = document.getElementById('topbar'), H = () => { E('updateHud()'); return Math.round(tb.getBoundingClientRect().height); }, hs = new Set();
    const live = E('game.countries').filter(c => c.alive), C = E('activeCountry()');
    hs.add(H()); live.forEach(c => c.hungry = true); hs.add(H()); live.forEach(c => { c.hungry = false; c.noOil = true; }); hs.add(H());
    live.forEach(c => c.noOil = false); C.sat = 0.4; hs.add(H());
    E('updateSeason()'); const s = document.getElementById('season'); s.textContent = '⛈️ Winter · S · 12:34 · 🌋 · 🔥'; hs.add(Math.round(tb.getBoundingClientRect().height)); s.textContent = '🌑'; hs.add(Math.round(tb.getBoundingClientRect().height));
    return { hs: [...hs], badgeIn: document.getElementById('tb-badges').parentNode.className || document.getElementById('tb-badges').parentNode.id };
  });
  ok(`${w} px: the top bar keeps one height whatever the goods and badges say`, r.hs.length === 1, r.hs.join(','), 'badges in ' + r.badgeIn);
}
await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400);
const n = await page.evaluate(async () => {
  const E = s => (0, eval)(s), box = document.getElementById('notes'), out = {}, sleep = ms => new Promise(r => setTimeout(r, ms));
  box.innerHTML = '';
  // the university: a realm with no gold closes it once, says so once, and doesn't flick open and shut
  for (let k = 0; k < 60; k++) E('tickAll(0.05)');   // a few seconds of the game first, so the bill is worked out (it is every 2 s)
  const u = E('myUni()'); let notes = 0; const mo = new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(nd => { if (/university has closed/.test(nd.textContent)) notes++; }))); mo.observe(box, { childList: true });
  u.unpaid = false; E('uniToldAt = -1e9');
  for (const c of E('game.countries')) if (c.alive) c.res.gold = 0;
  let flips = 0, was = u && u.unpaid;
  for (let k = 0; k < 400; k++) { E('stepUniversity(0.05)'); for (const c of E('game.countries')) if (c.alive) c.res.gold += 0.001; if (u.unpaid !== was) { flips++; was = u.unpaid; } }
  await sleep(50); mo.disconnect();
  out.uni = { notes, flips, unpaid: u.unpaid };
  box.innerHTML = '';
  E("notify('Test A', 'one')"); E("notify('Test A', 'two')"); out.same = [box.querySelectorAll('.note').length, box.querySelector('.nb').textContent];
  E("notify('Answer', 'yes', null, null, null, true)");
  for (let k = 0; k < 8; k++) E(`notify('Flood ' + ${0} + '${'x'}' + Math.random(), 'x')`);
  out.flood = [box.querySelectorAll('.note.news').length, box.querySelectorAll('.note.stay').length];
  out.vis = [...box.children].filter(x => getComputedStyle(x).display !== 'none').length;
  E("notify('Offer', 'take it?', [{ label: 'Yes', act: () => {} }])");
  out.visOffer = [...box.children].filter(x => getComputedStyle(x).display !== 'none').map(x => x.className);
  box.innerHTML = '';
  E("notify('Gone', 'again')"); box.querySelector('.note').click(); E("notify('Gone', 'again')"); out.quiet = box.querySelectorAll('.note').length;
  E("notify('Fades', 'soon')"); await sleep(12600); out.faded = [...box.querySelectorAll('.note.news')].filter(x => x._title === 'Fades').length;
  E('toast("hello")'); const t = document.getElementById('toast').getBoundingClientRect(), nb = document.getElementById('bottom').getBoundingClientRect();
  out.toastLow = t.bottom <= nb.top && t.top > innerHeight / 2;
  return out;
});
ok('the university closes with one notice and stays closed until it holds 20 s of its bill (no flicker)', n.uni.notes === 1 && n.uni.flips === 1 && n.uni.unpaid, JSON.stringify(n.uni));
ok('the same news twice: one card with the newer words', n.same[0] === 1 && n.same[1] === 'two', n.same);
ok('a flood of news keeps at most 3, and the answer waiting for a tap stays', n.flood[0] === 3 && n.flood[1] === 1, n.flood);
ok('on a phone one piece of news shows at a time', n.vis === 1, n.vis);
ok('an offer always shows beside it', n.visOffer.length === 2 && n.visOffer[0].includes('offer'), n.visOffer);
ok('news tapped away is not shown again a moment later', n.quiet === 0, n.quiet);
ok('news fades: 8 s on screen, then a 4 s fade (v89)', n.faded === 0, n.faded);
ok('on a phone the short message shows above the bottom panel, clear of the notices', n.toastLow);
for (const l of log) console.log(...l);
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(bad.length ? bad.length + ' FAILED' : 'ALL PASSED');
await browser.close();
