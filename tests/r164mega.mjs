// 1.64: the mega farm (owner, 2026-12-13). On the owner's game (tests/fixtures/owner-dec06.txt): a mechanized farm with
// Electronics upgrades to a mega farm; its fields spread out into an 11 x 11 square and it harvests all of them at 4.5x per
// field; it costs a large amount of wood; the Build menu lists it in place of the mechanized farm, Upgrade all knows it,
// placing one draws a square; it survives a reload. Pictures in /tmp/r164-*.png. Usage: node r164mega.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw, seed = JSON.parse(v).seed;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await p.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await p.reload(); await load();
await p.evaluate(() => { (0, eval)('tutEnd(); toggleCmdMenu(false)'); });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {};
  for (const t of ['irrigation', 'mechfarm', 'electronics', 'petroleum']) game.research.done.add(t);
  // the player's farm with the most open land round it
  let F = null, best = -1;
  for (const b of game.buildings) { if (!owner[b.i] || !CFG.buildings[b.type].farm || b.site) continue;
    let n = 0; eachInOffs(b.i, squareOf(5), t => { if (owner[t] && isLand(t) && !building[t] && (depositOf[t] < 0 || isField(t)) && biome[t] === GRASS) n++; });
    if (n > best) { best = n; F = b; } }
  r.open = best; window.__F = F; r.fi = F.i;
  placeBuilding(F.i, 'farm3'); recomputeBuildings();
  r.before = deposits[F.field].tiles.length; r.workBefore = F.work.wheat;
  const C = countryAt(F.i); for (const k of ['wood', 'stone', 'iron', 'oil', 'chips']) C.res[k] = 5000;
  r.cost = CFG.buildings.farm4.cost; r.next = nextUp('farm3'); r.menu = bmTypes().filter(t => /^farm/.test(t));
  r.fam = UPFAM.farm.types.includes('farm4');
  r.why = canBuild(F.i, 'farm4') || null;
  tryBuild(F.i, 'farm4'); r.site = !!F.site && F.site.type;
  finishSite(F);
  r.type = F.type;
  for (let k = 0; k < 400; k++) stepSowing(2);
  recomputeBuildings();
  const T = deposits[F.field].tiles, fx = F.i % W, fy = (F.i / W) | 0;
  r.after = T.length; r.workAfter = F.work.wheat;
  r.cheb = Math.max(...T.map(t => Math.max(Math.abs(t % W - fx), Math.abs(((t / W) | 0) - fy))));
  r.corner = T.some(t => { const dx = t % W - fx, dy = ((t / W) | 0) - fy; return dx * dx + dy * dy > 16; });
  r.mult = CFG.buildings.farm4.farm;
  // a new mega farm placed on open land: the yellow square shows
  cam.x = fx + 0.5; cam.y = fy + 0.5; cam.zoom = 13;
  return r; })()`));
console.log(JSON.stringify(r));
ok(r.next === 'farm4', 'a mechanized farm upgrades to the mega farm', r.next);
ok(r.menu.includes('farm4') && !r.menu.includes('farm3'), 'the Build menu lists the mega farm, not the mechanized farm', r.menu);
ok(r.fam, 'Upgrade all knows the mega farm');
ok(r.cost.wood >= 300, 'it costs a large amount of wood', r.cost);
ok(!r.why && r.site === 'farm4' && r.type === 'farm4', 'the upgrade is built', [r.why, r.site, r.type]);
ok(r.after > r.before * 2 && r.after <= 120, 'its fields spread out', [r.before, r.after]);
ok(r.cheb === 5 && r.corner, 'into a square 5 tiles out, corners too', [r.cheb, r.corner]);
ok(r.workAfter === r.after, 'it harvests every field it has', [r.workAfter, r.after]);
await p.screenshot({ path: '/tmp/r164-farm.png' });
await p.evaluate(() => (0, eval)('cam.zoom = 30'));
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/r164-close.png' });
// placing one: the square
const g = await p.evaluate(() => (0, eval)(`(() => { setTool('farm4'); game.ghost = game.ghost || {}; game.ghost.type = 'farm4'; game.ghost.i = __F.i + 14 + 6 * W; cam.x = __F.i % W + 12; cam.y = ((__F.i / W) | 0) + 6; cam.zoom = 13; return [game.tool, game.ghost.i]; })()`));
await p.waitForTimeout(600);
await p.screenshot({ path: '/tmp/r164-place.png' });
await p.evaluate(() => (0, eval)('setTool(null)'));
// a reload keeps it
await p.evaluate(() => (0, eval)('saveGame()'));
await p.reload(); await load();
const r3 = await p.evaluate(fi => (0, eval)(`(() => { const b = buildingAt(${fi}); recomputeBuildings(); return { type: b && b.type, fields: b && b.field != null ? deposits[b.field].tiles.length : 0, work: b && b.work && b.work.wheat }; })()`), r.fi);
ok(r3.type === 'farm4' && r3.fields === r.after && r3.work === r.after, 'a reload keeps the mega farm and its fields', r3);
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
