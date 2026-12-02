// 2026-12-01: the galaxy in the game. Zoom out past the Sun to the whole galaxy (the same one as galaxy.html for the same
// seed); tap a star for its card, fly into its system, tap a world for its card (basic facts and resources, nothing about
// technologies or aliens, nothing reachable); other systems' worlds move with the game's clock; Home brings you back and
// closes the card. Usage: node r41galaxy.mjs [desk]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const desk = process.argv[2] === 'desk';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: desk ? { width: 1400, height: 900 } : { width: 390, height: 844 }, hasTouch: !desk });
const errs = []; p.on('pageerror', e => errs.push(e.message));
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000 });
await p.goto('http://localhost:8765/?seed=42'); await load();
await p.evaluate(() => localStorage.clear()); await p.reload(); await load();
const bad = [], ok = (n, c, ...x) => { console.log(c ? 'ok  ' : 'FAIL', n, ...x); if (!c) bad.push(n); };
const r = await p.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game; G.stopSaving(); E('tutEnd()'); E('scopeLevel = () => 5');   // (since v73 the galaxy needs a telescope: give it the observatory)
  const GAL = E('GAL'), cam = E('cam'), out = {};
  out.n = GAL.stars.length;
  // the whole galaxy on screen
  const sun = GAL.stars.find(s => s.sol);
  [cam.x, cam.y] = GAL.starXY(sun); cam.zoom = E('cw') / (2.3 * 50000 * 63241 * E('SUN').dist);
  out.zoomOk = cam.zoom >= E('CFG.zoomMin');
  E('render()');
  // a star with worlds: its card and its system
  const st = GAL.stars.find(x => x.cls === 'G' && !x.sol && GAL.genSys(x).bodies.length >= 4);
  GAL.showStar(st); out.starCard = document.getElementById('galcard').innerText;
  GAL.flyTo(st, GAL.fitSystem(st), 50); for (let k = 0; k < 10; k++) GAL.step(0.02);
  const bd = st.sys.bodies.find(q => q.kind === 'rocky') || st.sys.bodies[0];
  GAL.showBody(bd); out.bodyCard = document.getElementById('galcard').innerText;
  const a = GAL.bodyXY(bd); for (let k = 0; k < 400; k++) G.tick(0.05); const c = GAL.bodyXY(bd);
  out.moved = Math.hypot(c[0] - a[0], c[1] - a[1]);
  E('render()');
  E('goHome()'); out.closed = document.getElementById('galcard').style.display === 'none'; out.home = cam.zoom > 1;
  return out;
});
ok('about a thousand stars', r.n > 900 && r.n < 1100, r.n);
ok('the camera can reach the whole galaxy', r.zoomOk);
ok('a star\'s card lists its worlds', /World|world/.test(r.starCard));
ok('a world\'s card has its facts and resources', /Gravity/.test(r.bodyCard) && /Resources/.test(r.bodyCard), r.bodyCard.slice(0, 60).replace(/\n/g, ' '));
ok('nothing about technologies, aliens or reaching it', !/techn|alien|reach|research/i.test(r.starCard + r.bodyCard));
ok('worlds move with the game clock', r.moved > 0, r.moved);
ok('Home closes the card and comes back', r.closed && r.home);
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL PASSED');
await b.close();
