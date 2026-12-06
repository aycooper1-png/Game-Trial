// 2026-12-03: peace holds. Right after peace a nation doesn't declare war again for PEACE_HOLD (5 min), even boxed in
// and hostile-minded; it may after; and your troops don't march to take back a fortress it captured while at peace
// (that marched in and restarted the war). On the owner's game (tests/fixtures/owner-lag.txt). Usage: node r48peace.mjs
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
await page.goto(`http://localhost:8765/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); window.__game.knowAll(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const r = await page.evaluate(() => {
  const E = s => (0, eval)(s), log = [], bad = [], ok = (t, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + t, ...x]); if (!c) bad.push(t); };
  window.__game.stopSaving(); window.__game.knowAll(); E('tutEnd(); CUT.on && cutEnd(); viewWorld(0)');
  if (E('MODE().war') === false || !E('MODE().aggr')) E("setGameMode && setGameMode('normal')");
  const n = E('game.nations').find(q => q.alive && E('touchesYou')(q));
  if (!n) return { log: [['FAIL no nation touches you']], bad: ['none'] };
  E('setWar')('P', n.id, true); E('setWar')('P', n.id, false);
  ok('peace made', !n.hostile && n.peaceP != null);
  n.pers.aggression = 50; n.stuck = 999; E('game.dip.op')[E('opKey')('P', n.id)] = -90;
  let k = 0; for (; k < 200 && !n.hostile; k++) { E("aiThink")(n); }
  ok('a boxed-in, hostile nation does not declare war again during the peace (200 thinks)', !n.hostile);
  n.peaceP -= 301;
  for (k = 0; k < 200 && !n.hostile; k++) E('aiThink')(n);
  ok('after 5 minutes it may', n.hostile, k);
  E('setWar')('P', n.id, false);
  // a fortress it took, at peace: your troops stay home
  const f = [...Array(E('N')).keys()].find(i => E('aiOf')[i] === n.id + 1) ?? -1;
  E('game.lostForts').set(f, E('game.time'));
  const a0 = E('game.attacks').length;
  E('autoDefend')(1); E('autoDefend')(1);
  ok('at peace, no march to take back the fortress they captured', E('game.attacks').length === a0 && !n.hostile, E('game.attacks').length - a0);
  return { log, bad };
});
for (const l of r.log) console.log(...l);
console.log(errs.length ? errs.join('\n') : 'no errors');
console.log(r.bad.length ? r.bad.length + ' FAILED' : 'ALL PASSED');
await browser.close();
