// 2026-11-29 (after round 28): one copy of a game saves. Two tabs of one game: the newer one owns the save, the older
// one stops saving with a lasting notice and a Reload button (and never writes its older game over the newer one);
// after Reload the old tab owns it again. Also: roads out to single buildings keep their extra lanes through a reload.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const errs = [];
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://localhost:8765/?seed=42'); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 90000 }); return p; };
const A = await open();
await A.evaluate(() => { localStorage.clear(); }); await A.reload(); await A.waitForFunction(() => !document.getElementById('loading'));
await A.evaluate(() => { (0, eval)('tutEnd()'); window.__game.game.countries[0].res.wood = 111; (0, eval)('saveGame()'); });
const B = await open();
await B.evaluate(() => { (0, eval)('tutEnd()'); window.__game.game.countries[0].res.wood = 222; (0, eval)('saveGame()'); });
const a1 = await A.evaluate(() => { (0, eval)('saveGame()'); const sv = JSON.parse(localStorage.getItem('game-trial-save-v2')); return { lost: (0, eval)('tabLost'), note: [...document.querySelectorAll('.note')].map(n => n.textContent).join(' | '), wood: sv.countries ? sv.countries[0].res.wood : JSON.stringify(sv).match(/"wood":(\d+)/)[1] }; });
ok(a1.lost, 'the older tab stops saving');
ok(/open somewhere else/.test(a1.note) && /Reload/.test(a1.note), 'it says so, with Reload');
ok(+a1.wood === 222, 'the newer tab\'s game is still the one saved (' + a1.wood + ')');
const b1 = await B.evaluate(() => { window.__game.game.countries[0].res.wood = 333; (0, eval)('saveGame()'); return [(0, eval)('tabLost'), JSON.stringify(JSON.parse(localStorage.getItem('game-trial-save-v2'))).match(/"wood":(\d+)/)[1]]; });
ok(!b1[0] && +b1[1] === 333, 'the newer tab keeps saving');
await A.reload(); await A.waitForFunction(() => !document.getElementById('loading'));
const a2 = await A.evaluate(() => [(0, eval)('tabLost'), Math.round(window.__game.game.countries[0].res.wood)]);
ok(!a2[0] && a2[1] >= 300, 'after Reload the old tab carries on with the latest game (wood ' + a2[1] + ')');
const b2 = await B.evaluate(() => { (0, eval)('saveGame()'); return (0, eval)('tabLost'); });
ok(b2, 'and now the other tab is the one that stops');
// lanes of a road out to a building
await B.close();
const l = await A.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s);
  E('debugOn()');
  const S0 = g.buildings.find(b => b.type === 'settlement' && G.owner[b.i]);
  let spot = -1;
  for (let r = 14; r >= 5 && spot < 0; r--) for (let dy = -r; dy <= r && spot < 0; dy++) for (let dx = -r; dx <= r && spot < 0; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const i = S0.i + dy * G.W + dx; if (!G.canBuild(i, 'fort') && !E('roadTouch')(i)) spot = i; }
  G.tryBuild(spot, 'fort');
  for (let k = 0; k < 2400 && G.buildingAt(spot).site; k++) G.tick(0.05);
  E('connectToRoad')(spot);
  const c = g.connects.find(q => q.a === spot);
  E('roadExpandAt')('spur', E('spurRef')(c)); E('roadExpandAt')('spur', E('spurRef')(c));
  E('saveGame()');
  return { spot, lanes: c.lanes };
});
await A.reload(); await A.waitForFunction(() => !document.getElementById('loading'));
const l2 = await A.evaluate(spot => (window.__game.game.connects.find(q => q.a === spot) || {}).lanes, l.spot);
ok(l.lanes === 3 && l2 === 3, 'a road out to a building widened to a highway is still one after a reload (' + l.lanes + ' → ' + l2 + ')');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
