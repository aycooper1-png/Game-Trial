// v89: news shows 8 s while on screen, then fades over 4 s; answers/reminders after 15 s; offers keep 30 s.
// On a phone only the top card shows, so the one behind it keeps its time. node r52notes.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const bad = [];
for (const vp of [{ width: 1400, height: 850 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const { isMobile, hasTouch, ...viewport } = vp;
  const page = await (await browser.newContext({ viewport, isMobile, hasTouch })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
  await page.evaluate(() => (0, eval)('tutEnd()')); await page.waitForTimeout(3000);
  await page.evaluate(() => { document.getElementById('notes').innerHTML = ''; window.notify('📰 First news', 'one'); window.notify('📰 Second news', 'two'); window.notify('✋ An answer', 'stays a while', null, null, null, true); window.notify('🤝 An offer', 'yes or no?', [{ label: 'Yes', act: () => {} }]); });
  const st = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#notes .note')].map(e => [e.querySelector('.nt').textContent, (e.classList.contains('fade') ? 'fading' : 'shown') + (e.offsetParent ? '' : '/hidden')])));
  const ok = (name, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + vp.width + ' ' + name, JSON.stringify(x)); if (!c) bad.push(name); };
  await page.waitForTimeout(7000); let s = await st();
  ok('at 7 s all are still there, not fading', Object.keys(s).length === 4 && !Object.values(s).some(v => v.startsWith('fading')), s);
  if (!isMobile) {
    await page.waitForTimeout(2000); s = await st();
    ok('at 9 s both news cards are fading', s['📰 Second news'].startsWith('fading') && s['📰 First news'].startsWith('fading'), s);
    await page.waitForTimeout(4000); s = await st();
    ok('at 13 s the news is gone (4 s fade), the answer and offer stay', !s['📰 Second news'] && !s['📰 First news'] && s['✋ An answer'] && s['🤝 An offer'], s);
    await page.waitForTimeout(4000); s = await st();
    ok('the answer fades after 15 s on screen; the offer is still there', s['✋ An answer'] && s['✋ An answer'].startsWith('fading') && s['🤝 An offer'], s);
  } else {   // a phone: one card at a time (the newest, the answer, on top); the news behind it waits with its clock stopped
    await page.waitForTimeout(2000); s = await st();
    ok('at 9 s the answer shows and the news waits behind it, unfaded', s['✋ An answer'] === 'shown' && s['📰 Second news'] === 'shown/hidden', s);
    await page.waitForTimeout(7000); s = await st();
    ok('at 16 s the answer is fading (15 s on screen)', s['✋ An answer'] && s['✋ An answer'].startsWith('fading'), s);
    await page.waitForTimeout(4500); s = await st();
    ok('then the news comes forward, with its full 8 s ahead', !s['✋ An answer'] && s['📰 Second news'] === 'shown', s);
    await page.waitForTimeout(8500); s = await st();
    ok('and fades 8 s later; the offer is still there', s['📰 Second news'] && s['📰 Second news'].startsWith('fading') && s['🤝 An offer'], s);
  }
  if (errs.length) { console.log(errs); bad.push(...errs); }
  await page.context().close();
}
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
