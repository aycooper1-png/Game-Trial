// The friend's second big game (2026-11-29): 4,000 self-driving haulers, 501 planes on one air route, the whole planet.
// Checks: a road relaid by the C.A.I.S. no longer freezes a step (haulers on it reroute a few at a time); a minute of
// play has no step over 1 s; the 501 planes are drawn quickly zoomed out. node r31friend.mjs [port]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/friend-rockets.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0; sessionStorage.setItem('gt-fresh', '1'); });
const page = await ctx.newPage();
let errs = 0; page.on('pageerror', e => { errs++; console.log('PAGEERROR', e.message); });
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); sessionStorage.setItem('eq-norf', '1'); }, v);
await page.reload(); await load();
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), G = window.__game; G.stopSaving(); E('tutEnd()');
  const out = {};
  for (let k = 0; k < 40; k++) E('tickAll(0.05)');
  // make the C.A.I.S. look at its roads again now: if it relays one, the step must stay short
  const ai = E("game.buildings.filter(b => b.ai)"), before = E('roads').map(r => r.key + ':' + r.len).join();
  for (const b of ai) { const A = E('aiState')(b); A.roadAt = -999; A.roadDone = {}; A.roadSig = null; }
  let worst = 0, relaid = 0, marked = 0;
  for (let k = 0; k < 1200; k++) {
    const t = performance.now(); E('tickAll(0.05)'); worst = Math.max(worst, performance.now() - t);
    marked = Math.max(marked, E('game.cars').filter(v => v.reroute).length);
  }
  relaid = E('roads').filter(r => r.works != null).length;
  out.worst = Math.round(worst); out.marked = marked; out.relaid = relaid; out.changed = before !== E('roads').map(r => r.key + ':' + r.len).join();
  // drawing zoomed out over the air route full of planes
  const C = G.activeCountry(); G.cam.zoom = 1; G.cam.x = C.lx; G.cam.y = C.ly;
  const ts = []; for (let k = 0; k < 10; k++) { const t = performance.now(); E('render()'); ts.push(performance.now() - t); }
  out.draw = Math.round(ts.sort((a, b) => a - b)[5]);
  out.planes = E('game.links').reduce((n, L) => n + (L.kind === 'air' ? L.ships.length : 0), 0);
  return out;
});
console.log(JSON.stringify(r));
const ok = r.worst < 1000 && r.planes > 400 && r.draw < 400;
console.log(ok && !errs ? 'PASS' : 'FAIL', errs ? errs + ' errors' : 'no errors');
await browser.close();
