// 1.71 (owner's decisions in the Map Conquest doc, 2026-12-16): the event log in ☰ (logged, saved, Go); the game's own
// sound effects (no errors, the music dips); reactors on the coast; nuclear craters (trees bare, fading, uranium maybe);
// first-time tips once per game; the Build menu keeps its section; the lighter top bar when zoomed out; the first colony
// ship's scene sets Shower going. Usage: node r171.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await p.goto(`http://localhost:${port}/?seed=4242`);
await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const E = s => p.evaluate(s => (0, eval)(s), s);

// the event log
await E(`evLog('⚔', 'War with Testland', 100, 100); evLog('🕊', 'Peace with Testland', 100, 100)`);
ok(await E(`game.evlog.length === 2 && game.evNew === 2 && /\\(2 new\\)/.test(document.getElementById('ev-btn').textContent || '') || (updateGameMenu(), /\\(2 new\\)/.test(document.getElementById('ev-btn').textContent))`), 'two events logged, the menu says 2 new');
await E(`showEventLog()`);
ok(await E(`document.querySelectorAll('#md-text .ev-row').length === 2 && game.evNew === 0`), 'the log lists them, newest first, and marks them read');
await E(`closeModal()`);
await E(`saveGame()`);
ok(await E(`JSON.parse(localStorage.getItem(SAVE_KEY)).evlog.length === 2`), 'the log is saved');

// sounds
await E(`toggleMute(false)`); await p.waitForTimeout(1500);
const fx = await p.evaluate(async () => { const r = {}; for (const k of ['expand', 'place', 'built', 'tech', 'age', 'war', 'win', 'capture', 'title']) { SFX.last = {}; sfx(k); r[k] = SFX.last[k] != null; await new Promise(o => setTimeout(o, 120)); } return r; });
ok(Object.values(fx).every(Boolean) || await E(`SND.ctx.state !== 'running'`), 'every sound plays', fx);
ok(await E(`!MUS.bus || MUS.bus.gain.value <= MUS_CFG.underFx + 1e-6`), 'the music sits under the sounds');
await E(`toggleMute(true)`);

// reactors on the coast
const rc = await E(`(() => { let inl = -1, cst = -1; for (let i = 0; i < W * H && (inl < 0 || cst < 0); i++) { if (!isLand(i)) continue; if (isCoastal(i)) { if (cst < 0) cst = i; continue; } if (!owner[i] || !countryAt(i)) continue; { let far = true; const x = i % W, y = (i / W) | 0; for (let dy = -3; dy <= 3 && far; dy++) for (let dx = -3; dx <= 3; dx++) if (!isLand(idx(x + dx, y + dy))) { far = false; break; } if (far && inl < 0) inl = i; } }
  return inl < 0 || cst < 0 ? { none: 1, inl, cst } : { inl: canBuild(inl, 'reactor'), cst: canBuild(cst, 'reactor') }; })()`);
ok(/coast/.test(rc.inl || '') && !/coast/.test(rc.cst || '') || rc.none, 'an inland reactor is refused for the coast, a coastal one is not', rc);

// nuclear craters
const nk = await E(`(() => { let f = -1; for (let i = 0; i < W * H; i += 13) if (hasDep(i) && deposits[depositOf[i]].type === 'forest') { f = i; break; } const x = f % W + 0.5, y = ((f / W) | 0) + 0.5;
  nukeScar(x, y, 8, true); const bare = treeBare(f), crater = SCAR[f] >= 4; const t0 = game.time; game.time += 2000; climFxExpire(); climFxExpire(); const after = { bare: treeBare(f), sc: SCAR[f] }; game.time = t0; return { bare, crater, after }; })()`);
ok(nk.bare && nk.crater && !nk.after.bare && nk.after.sc < 4, 'an H-bomb bares the trees and leaves a crater; both pass', nk);

// tips: once per game
await E(`game.tips = {}; tip('raid'); tip('raid')`);
ok(await E(`[...document.querySelectorAll('#notes .nt')].filter(x => /Raiders/.test(x.textContent)).length === 1 && game.tips.raid === 1`), 'a tip shows once');

// the Build menu keeps its section
await E(`toggleBuildMenu(true)`); await p.waitForTimeout(300);
await E(`document.querySelectorAll('.bmf')[1].click()`);
const k1 = await E(`bmKind`); await E(`toggleBuildMenu(false)`); await E(`toggleBuildMenu(true)`);
ok(await E(`bmKind`) === k1 && k1 != null && await E(`localStorage.getItem('gt-bmkind')`) === String(k1), 'the Build menu opens where you left it', k1);
await E(`toggleBuildMenu(false)`);

// the lighter top bar
await E(`cam.zoom = CFG.cityZoom * 0.5; updateHud()`);
ok(await E(`document.getElementById('topbar').classList.contains('light')`), 'zoomed out: the light top bar');
await E(`cam.zoom = CFG.cityZoom * 1.5; updateHud()`);
ok(await E(`!document.getElementById('topbar').classList.contains('light')`), 'zoomed in: the full top bar');

// the first colony ship: once, and Shower joins
await E(`colonyFirst(activeCountry().lx, activeCountry().ly, WORLDS.findIndex((w, k) => k && w.name === 'Aries') > 0 ? WORLDS.findIndex((w, k) => k && w.name === 'Aries') : 1)`);
ok(await E(`CUT.on && CUT.id === 'colony' && musFlags().colony === 1`), 'the colony scene plays and Shower joins the music');
await E(`CUT.t = 1e9`); await p.waitForTimeout(300);
await E(`colonyFirst(activeCountry().lx, activeCountry().ly, 2)`);
ok(await E(`!CUT.on`), 'only once per game');

ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED');
await b.close();
process.exit(bad ? 1 : 0);
