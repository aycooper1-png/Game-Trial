// 1.81: the top bar once a second and never cut off; names whole on the screen; merged badges; notices clear of the corner
// buttons; the third camp; the university goal; long hauler searches in slices give the very same way; the sliced border
// scan gives the same borders. Serve on port 8765, then: node tests/r181.mjs   (about a minute)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
let bad = 0; const ok = (v, what, x) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + what + (x === undefined ? '' : '  ' + JSON.stringify(x))); };
const errs = [];
const open = async (url, save) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|status of/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await c.addInitScript(() => sessionStorage.setItem('gt-fresh', '1'));
  const L = () => p.waitForFunction(() => !document.getElementById('loading') && window.__game, null, { timeout: 120000, polling: 300 });
  await p.goto(url); await L();
  if (save) { await p.evaluate(v => { __game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', v); }, save); await p.reload(); await L(); }
  return p;
};
const B = 'http://localhost:8765/?source=1&';
let p = await open(B + 'seed=777&objtest');
await p.waitForTimeout(500);
ok(await p.evaluate(async () => { const el = document.getElementById('val-wood'); let n = 0; const o = new MutationObserver(() => n++); o.observe(el, { childList: true, subtree: true, characterData: true }); await new Promise(r => setTimeout(r, 5200)); o.disconnect(); return n; }) <= 6, 'the top bar changes at most once a second');
ok(await p.evaluate(() => { objCount('expand', 3); objCount('farm', 3); const g = activeCountry().res.gold; objCount('collect'); objCount('collect'); const shut = document.body.classList.contains('obj-nores'); objCount('collect'); return shut && !document.body.classList.contains('obj-nores') && activeCountry().res.gold - g >= 99.9 && objStep() === 2; }), 'third camp: 100 gold and research, the goal goes on');
ok(await p.evaluate(() => { for (let k = 0; k < 4; k++) objCount('collect'); return objStep() === 3; }), 'seven camps still open the rest');
ok(await p.evaluate(() => { objEnd(); game.research.done.add('irrigation'); uniGoalAt = 0; uniGoal(); return !!document.getElementById('unibox'); }), 'the university goal comes with Irrigation');
ok(await p.evaluate(() => { const C = activeCountry(); Object.assign(C.res, { wood: 500, stone: 500, gold: 200 }); for (const t of [...Array(N).keys()].filter(i => owner[i])) if (!canBuild(t, 'university')) { placeBuilding(t, 'university'); recomputeBuildings(); break; } uniGoalAt = 0; uniGoal(); return game.more.uni.done === 1 && !!document.querySelector('.cheer') && !document.getElementById('unibox'); }), 'built: a celebration, the goal is done');
await p.evaluate(() => { saveGame(); });
ok(await p.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY)).more.uni.done === 1), 'and the save remembers it');
await p.context().close();
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim(), sv = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
p = await open(B + 'seed=' + JSON.parse(sv).seed, sv);
await p.waitForTimeout(5000);
for (const z of [0.6, 1.2, 3]) {
  const r = await p.evaluate(z => { const C = activeCountry(); cam.x = C.lx; cam.y = C.ly; cam.zoom = z; updateHud(); render(); render();
    const over = nameBoxes.filter((a, i) => nameBoxes.some((q, j) => j > i && Math.abs(q.x - a.x) < (q.w + a.w) / 2 - 1 && q.y0 < a.y1 - 1 && a.y0 < q.y1 - 1)).length;
    const cut = [...document.querySelectorAll('#topbar .val, #topbar .incoming')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.id + e.textContent);
    return { names: nameBoxes.length, out: nameBoxes.filter(q => q.x - q.w / 2 < 0 || q.x + q.w / 2 > cw).length, over, cut }; }, z);
  ok(!r.out && !r.over && !r.cut.length, `zoom ${z}: names whole and apart, nothing cut in the bar`, r);
}
ok(await p.evaluate(() => { notify('Test', 'Test', [{ label: 'OK', act: () => {} }]); const n = document.getElementById('notes').getBoundingClientRect(), m = document.getElementById('mapnav').getBoundingClientRect(); return n.top >= m.bottom; }), 'notices stay clear of ⌂ ☰ ⏸');
ok(await p.evaluate(() => badgeGroups([{ x: 100, y: 5000, n: 5 }, { x: 110, y: 5004, n: 7 }, { x: 300, y: 5000, n: 1 }]).map(g => g.n).join() === '12,1'), 'badges on top of each other become one with the total');
ok(await p.evaluate(() => { scanAiBorders(); const k = () => [...aiBorders.keys()].sort().join() + '|' + [...aiGap.keys()].sort().join(), a = k(); borderJob = null; let n = 0; while (!scanAiBorders(false)) n++; return a === k() && n > 5; }), 'the border scan in slices finds the same borders');
ok(await p.evaluate(() => { let same = 0, n = 0; const T = [...Array(N).keys()].filter(i => !wet(i) && landGroup(i) === landGroup(idx(Math.floor(activeCountry().lx), Math.floor(activeCountry().ly)))), cost = i => (wet(i) ? Infinity : 1 / terrSpeed(i));
  for (let k = 0; k < 12; k++) { const a = T[(k * 7919) % T.length], c = T[(k * 104729 + 31) % T.length], P = tilePath(a, c, cost, 400000); LWAY.job = null; wayStart('t' + k, a, c, cost); while (!waySlice(1)); const Q = LWAY.job.P; LWAY.job = null; n++; if (JSON.stringify(P) === JSON.stringify(Q)) same++; } return same === n; }), 'a search in slices finds the very same way');
ok(!errs.length, 'no errors', errs.slice(0, 4));
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
