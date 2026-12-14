// 1.64.2 (owner): a train that can't run for want of fuel shows a small red ! over it; tapping it explains why.
// On the owner's game (tests/fixtures/owner-dec06.txt). Picture: /tmp/r1642-train.png.   Usage: node r1642train.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString(), seed = JSON.parse(v).seed;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await p.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await p.reload(); await load();
await p.evaluate(() => { window.__game.stopSaving(); (0, eval)('noSave = true; tutEnd(); toggleCmdMenu(false)'); });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => {
  let L = game.links.find(q => q.kind === 'rail' && (q.ships || []).length);
  if (!L) return { none: game.links.map(q => q.kind) };
  const V = L.ships[0], C = countryAt(L.a);
  C.res.wood = 0; C.res.oil = 0; const mw = C.mw; C.mw = { max: 0, need: 50 }; atHub(V, C); C.mw = mw;
  const [wx, wy] = vehiclePos(L, V); cam.anim = null; cam.x = wx; cam.y = wy; cam.zoom = 14; window.__V = V; window.__L = L;
  return { stalled: V.stalled }; })()`));
ok(r.stalled, 'with no wood or oil the train stops', r);
await p.evaluate(() => (0, eval)('game.paused = true; (function k() { __V.stalled = true; requestAnimationFrame(k); })()'));
await p.waitForTimeout(800);
await p.screenshot({ path: '/tmp/r1642-train.png' });
const r2 = await p.evaluate(() => (0, eval)(`(() => { __V.stalled = true; const [wx, wy] = vehiclePos(__L, __V), [sx, sy] = toScreen(wx, wy); const n0 = document.querySelectorAll('.note, .notif, #notes > *').length; const hit = trainWarnTap(sx, sy - Math.max(14, cam.zoom * 1.2)); return { hit, text: document.body.innerText.includes('This train has no fuel'), z: cam.zoom, seen: SEEN_FROM.rail, st: __V.stalled, tr: __V.transit, sx, sy }; })()`));
ok(r2.hit && r2.text, 'tapping its ! explains it', r2);
const r3 = await p.evaluate(() => (0, eval)(`(() => { const C = countryAt(__L.a); C.res.wood = 500; atHub(__V, C); return !__V.stalled; })()`));
ok(r3, 'with wood again it runs');
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
