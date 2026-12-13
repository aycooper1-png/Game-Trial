import { chromium, CHROME } from './pw.mjs';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox','--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto('http://localhost:8765/?seed=42'); await p.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
const out = await p.evaluate(async () => {
  const G = window.__game; G.stopSaving(); const E = s => (0, eval)(s); const r = {};
  document.querySelectorAll('#tut').forEach(e => e.remove());
  const cam = E('cam');
  const tryOut = () => { cam.zoom = 1e-13; E('keepInScope()'); const z = cam.zoom, ly = E('cw') / z / (E('LY') || 63241) ; return z; };
  r.L0 = E('scopeLevel()'); r.floor0 = E('zoomFloor()'); r.sysZ = E('systemZoom()');
  cam.zoom = 1e-13; cam.x += 1e12; E('keepInScope()'); const [sx, sy] = E('GAL.solXY()');
  r.L0_held = cam.zoom >= r.floor0 * 0.999 && Math.hypot(cam.x - sx, cam.y - sy) <= E('solarReach()') * 1.001;
  // place a telescope
  const C = E('activeCountry()'); for (const k in C.res) C.res[k] = 5000; C.res.chips = 500; C.res.silicon = 500; C.res.gold = 5000;
  E("game.research.done.add('optics')");
  let spot = -1; const W = E('W');
  for (let d = 2; d < 30 && spot < 0; d++) for (let a = 0; a < 24 && spot < 0; a++) { const x = Math.round(C.lx + Math.cos(a) * d), y = Math.round(C.ly + Math.sin(a) * d), i = y * W + x; if (!E(`canBuild(${i}, 'telescope')`)) spot = i; }
  r.spot = spot; r.why = E(`canBuild(${spot}, 'telescope')`);
  E(`tryBuild(${spot}, 'telescope')`);
  for (let k = 0; k < 4000 && E(`buildingAt(${spot})`).site; k++) G.tick(0.05);
  r.built = !E(`buildingAt(${spot})`).site;
  E('scopeAt = -1e9'); r.L1 = E('scopeLevel()'); r.floor1 = E('zoomFloor()');
  r.second = E(`canBuild(${spot + 3}, 'telescope')`);
  const stars = E('GAL.stars'); r.seen1 = stars.filter(s => !s.sol && s.dRank < 500).length;
  for (const [t, tech] of [['radioscope', 'radio'], ['radioarray', 'electronics'], ['greatscope', 'computing'], ['observatory', 'qca']]) {
    E(`game.research.done.add('${tech}')`); r['why_' + t] = E(`canBuild(${spot}, '${t}')`); E(`tryBuild(${spot}, '${t}')`);
    for (let k = 0; k < 6000 && E(`buildingAt(${spot})`).site; k++) G.tick(0.05);
    E('scopeAt = -1e9'); r['L_' + t] = E('scopeLevel()') + ' floor ' + E('zoomFloor()').toExponential(2);
  }
  r.vis2 = stars.filter(s => s.vis2).length; r.n = stars.length;
  const ok = r.L0 === 0 && r.L0_held && r.floor0 > r.sysZ /* 1.60: before a telescope the view stays on your world */ && r.L1 === 1 && r.second && r.vis2 === 700 && r.L_observatory.startsWith('5');
  r.PASS = ok;
  return r;
});
console.log(JSON.stringify(out, null, 1)); console.log(errs.length ? errs : 'no errors'); await b.close();
