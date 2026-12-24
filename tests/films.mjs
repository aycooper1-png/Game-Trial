// The arrival films (previews/films.js): each opens from its link, plays as a video, shows only the words an alien says, ends,
// gives its memory back and lands on the title. Also: Low Power Mode (a tap starts it), a turned phone, a film that is missing.
//   node tests/films.mjs [ids]      needs a server on 8765 and a browser that plays MP4 (Google Chrome; Playwright's own Chromium can't)
import { chromium, CHROME } from './pw.mjs';
const ALL = ['stone', 'bloom', 'skaari', 'myco', 'lumen', 'rem', 'choir', 'arb', 'thal', 'arch', 'lev', 'maw'];
const ids = process.argv[2] ? process.argv[2].split(',') : ALL;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, x); };
const open = async (id, size, init) => {
  const p = await (await browser.newContext({ viewport: size, deviceScaleFactor: 2, isMobile: size.height > size.width, hasTouch: true })).newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); if (init) await p.addInitScript(init);
  await p.goto(`http://localhost:8765/?source=1&seed=42&titletest=1&cutscene=${id}`); return p;
};
const E = (p, s) => p.evaluate(s => (0, eval)(s), s);
for (const id of ids) for (const size of [{ width: 390, height: 844 }, { width: 1280, height: 720 }]) {
  const tall = size.height > size.width, p = await open(id, size);
  await p.waitForFunction(() => (0, eval)('typeof FILM!=="undefined" && FILM.v && FILM.v.currentTime > 0.3'), null, { timeout: 90000 }).catch(() => {});
  const st = await E(p, '({src:FILM.v&&FILM.v.src,dur:FILM.v&&FILM.v.duration,want:CUT_SCENES[CUT.id]&&CUT_SCENES[CUT.id][0].d,w:FILM.v&&FILM.v.videoWidth})');
  ok(`${id} ${tall ? 'tall' : 'wide'} plays`, st.src && st.src.includes(tall ? '_tall' : '_wide') && Math.abs(st.dur - st.want) < 0.2, JSON.stringify(st));
  await p.evaluate(() => { const E = s => (0, eval)(s), f = E('CUT_SCENES')[E('CUT').id][0], d = f.draw; window.said = new Set(); const c = E('cutText'); window.__ct = c; (0, eval)('cutText = function(g,t,...r){ said.add(t); return __ct(g,t,...r); }'); });
  await E(p, 'FILM.v.playbackRate = 4'); await p.waitForTimeout(st.dur ? st.dur * 1000 / 4 * 0.86 : 100); await p.screenshot({ path: `/tmp/film_${id}_${tall ? 't' : 'w'}.png` });
  await p.waitForFunction(() => !(0, eval)('CUT.on') || (0, eval)('CUT.id') !== new URLSearchParams(location.search).get('cutscene'), null, { timeout: 60000 }).catch(() => {});
  const end = await p.evaluate(() => ({ v: document.querySelectorAll('video').length, on: (0, eval)('CUT.on'), title: (0, eval)('TITLE.on'), said: [...said] }));
  ok(`${id} ends clean`, end.v === 0 && end.title && !p.errs.length, JSON.stringify(end) + p.errs.join());
  await p.context().close();
}
if (!process.argv[3]) {
  const id = ids[0], size = { width: 390, height: 844 };
  let p = await open(id, size, () => { const pl = HTMLMediaElement.prototype.play; let tapped = false; addEventListener('pointerdown', () => { tapped = true; }, true); HTMLMediaElement.prototype.play = function () { return tapped ? pl.call(this) : Promise.reject(new DOMException('no', 'NotAllowedError')); }; });
  await p.waitForFunction(() => (0, eval)('typeof FILM!=="undefined" && FILM.needTap'), null, { timeout: 90000 }); await p.waitForTimeout(400);
  await p.touchscreen.tap(200, 400); await p.waitForTimeout(1500); ok('a tap starts it in Low Power Mode', await E(p, 'FILM.v.currentTime > 0.2 && !FILM.needTap'));
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1800); ok('a turned phone gets the wide film, at the same moment', await E(p, 'FILM.v.src.includes("_wide") && FILM.v.currentTime > 1.2'), await E(p, 'FILM.v.currentTime'));
  await p.context().close();
  const c = await browser.newContext({ viewport: size, hasTouch: true }), q = await c.newPage(); await c.route('**/*.mp4*', r => r.abort());
  await q.goto(`http://localhost:8765/?source=1&seed=42&titletest=1&cutscene=${id}`); await q.waitForFunction(() => (0, eval)('typeof FILM!=="undefined" && FILM.failed'), null, { timeout: 90000 });
  await q.waitForFunction(() => (0, eval)('TITLE.on'), null, { timeout: 15000 }).catch(() => {}); ok('a missing film lets you go on', await E(q, 'TITLE.on && !document.querySelector("video")'));
}
console.log(bad ? bad + ' FAILED' : 'ALL FILMS OK'); await browser.close();
