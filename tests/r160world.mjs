// 1.60 (owner): no haze and no discovering nations; before a telescope the view stays on your world
import { chromium, CHROME } from './pw.mjs';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8765/?seed=42'); await p.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
const r = await p.evaluate(() => {
  const G = window.__game; G.stopSaving(); const E = s => (0, eval)(s), r = {};
  E('tutEnd()');
  const cam = E('cam'), R = E('DISK.R'), m = Math.min(E('cw'), E('ch'));
  r.noHaze = !E('fogOn()') && E('game.nations.every(n => isKnown(n))');
  r.knownList = E('knownNations().length') > 0;
  r.nationsStillSeek = E('nationsSeek()') && E('game.nations.some(n => n.alive && !n.knowsP && !n.dumb)');
  r.L0 = E('scopeLevel()') === 0;
  cam.zoom = 1e-9; E('keepInScope()');
  r.zoomStaysOnWorld = Math.abs(cam.zoom * 2.3 * R - m) < 1;          // the whole world fits, no further
  cam.x = E('DISK.cx') + R * 50; E('clampCam()');
  r.panStaysOnWorld = Math.hypot(cam.x - E('DISK.cx'), cam.y - E('DISK.cy')) <= R * 0.96;
  E('mapStage = 0; toggleMapView()'); const s1 = E('mapStage'); E('toggleMapView()');
  r.mapSkipsSpace = s1 === 1 && E('mapStage') === 0;
  // a telescope
  const C = E('activeCountry()'); let spot = -1;
  E("game.research.done.add('optics'); for (const k in activeCountry().res) activeCountry().res[k] = 1e6");
  for (let d = 2; d < 30 && spot < 0; d++) for (let a = 0; a < 24 && spot < 0; a++) { const x = Math.round(C.lx + Math.cos(a) * d), y = Math.round(C.ly + Math.sin(a) * d), i = y * E('W') + x; if (!E(`canBuild(${i}, 'telescope')`)) spot = i; }
  E(`tryBuild(${spot}, 'telescope')`); E(`(() => { const t = game.buildings.find(q => q.type === 'telescope'); t.site = null; })()`);
  E('scopeAt = -1e9'); r.L1 = E('scopeLevel()') === 1;
  cam.zoom = 1e-9; E('keepInScope()');
  r.telescopeOpensSpace = cam.zoom < m / (2.3 * R) / 100;
  E('mapStage = 0; toggleMapView(); toggleMapView()'); r.mapGoesOn = E('mapStage') === 2;
  return r;
});
console.log(r, errs.length ? errs : 'no errors');
console.log(Object.values(r).every(v => v === true) && !errs.length ? 'ALL OK' : 'FAILED');
await b.close();
