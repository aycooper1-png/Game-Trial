// 1.59: the Build menu shows only what you can build, the best version of each (built straight away for its own price);
// the basic collectors come back while you're short of power for a mining rig; Upgrade all on farms and collectors.
// The owner's latest game at phone size. Usage: node r159build.mjs [port=8765]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync('fixtures/owner-dec06.txt', 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript(() => sessionStorage.setItem('gt-fresh', '1'));
const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
await page.goto(`http://localhost:${port}/?seed=${JSON.parse(v).seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await page.reload(); await load();
let fails = 0; const ok = (c, what, extra = '') => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', what, extra); };
const E = s => page.evaluate(c => (0, eval)(c), s);
await E('window.__game.stopSaving(); tutEnd(); noSave = true; 0');
const m = await E(`(() => { toggleBuildMenu(true); const names = [...document.querySelectorAll('#buildmenu .bm-card .name, #buildmenu .bm-card b')].map(e => e.textContent); toggleBuildMenu(false);
  const T = bmTypes(); return { locked: T.filter(t => !isUnlocked(t)).length, farm: T.includes('farm'), best: T.find(t => t.startsWith('farm')), rig: T.includes('rig'), camp: T.includes('camp'), spare: (activeCountry().mw.max || 0) - (activeCountry().mw.need || 0) }; })()`);
ok(m.locked === 0, 'nothing locked is listed');
ok(!m.farm && m.best && m.best !== 'farm', 'the best farm you have is listed, not the basic one', m.best);
const rich = await E(`(() => { const C = activeCountry(), was = C.mw.max; C.mw.max = C.mw.need + 50; const T = bmTypes(); C.mw.max = was; return { rig: T.includes('rig'), camp: T.includes('camp'), cabin: T.includes('cabin') }; })()`);
ok(rich.rig && !rich.camp && !rich.cabin, 'with power to spare: the mining rig instead of the cabin and camp', JSON.stringify(rich));
const short = await E(`(() => { const C = activeCountry(), was = C.mw.max; C.mw.max = C.mw.need; const T = bmTypes(); C.mw.max = was; return { rig: T.includes('rig'), camp: T.includes('camp'), cabin: T.includes('cabin') }; })()`);
ok(short.camp && short.cabin, 'short of power: the cabin and camp come back', JSON.stringify(short));
const cost = await E(`JSON.stringify(totalCost('${m.best}', null)) === JSON.stringify(CFG.buildings['${m.best}'].cost)`);
ok(cost, 'built straight away it costs just its own price');
// Upgrade all farms: some farms get upgraded over a minute, one at a time per domain
const r = await E(`(() => { const C = activeCountry(); for (const c of game.countries) if (c.alive) { c.res.wood += 5000; c.res.stone += 5000; c.res.iron += 5000; c.res.gold += 5000; }
  const low = () => game.buildings.filter(b => (b.type === 'farm' || (b.type === 'farm2' && nextUp('farm2'))) && owner[b.i]).length;
  const before = low(); setAutoUp('farm', true); let most = 0;
  for (let k = 0; k < 1200; k++) { tickAll(0.05); const per = {}; for (const b of game.buildings) if (b.site && UPFAM.farm.types.includes(b.site.type) && owner[b.i]) per[countryOf[b.i]] = (per[countryOf[b.i]] || 0) + 1; most = Math.max(most, ...Object.values(per), 0); }
  return { before, after: low(), most }; })()`);
ok(r.after < r.before, 'Upgrade all farms upgrades them as you can afford it', r.before + ' → ' + r.after);
ok(r.most <= 1, 'one at a time per domain', r.most);
ok(await E(`!upFamOf('telescope')`), 'not on the telescope');
ok(!errs.length, 'no errors', errs.slice(0, 3).join(' | '));
console.log(fails ? fails + ' FAILED' : 'ALL OK');
await browser.close();
