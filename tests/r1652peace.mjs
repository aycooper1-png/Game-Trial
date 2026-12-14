// 1.65.2 (owner): on Peaceful only you can start a war, and then it is a real one (its allies may join, it raids you as in
// any war); no nation can start one. On the owner's game (tests/fixtures/owner-dec06.txt).   Usage: node r1652peace.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString(), seed = JSON.parse(v).seed;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await p.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await p.reload(); await load();
await p.evaluate(() => { window.__game.stopSaving(); (0, eval)('noSave = true; tutEnd()'); });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {};
  setGameMode('peaceful');
  r.calm = game.nations.every(n => !n.hostile);
  const n = game.nations.find(q => q.alive && !q.human && !q.dumb), m = game.nations.find(q => q.alive && !q.human && q !== n);
  setWar('P', m.id, true); r.theyCant = !m.hostile;            // a nation can't start one
  setWar(n.id, m.id, true); r.notEachOther = !atWar(n.id, m.id);
  r.button = (() => { openDiplomacy(n); const tb = document.querySelector('#diplo [data-tab="pressure"]'); if (tb) tb.click(); const t = !!document.querySelector('#diplo [data-dp="war"]:not([disabled])'); closeDiplomacy(); return t; })();
  provoke(n); r.youCan = !!n.hostile && !!n.war0 && n.war0.byYou === 1;
  r.raidK = (() => { const M = MODE(); return M.war ? M.aggr : 1; })();
  setWar('P', n.id, false); r.peace = !n.hostile;
  setWar('P', n.id, true); r.stays = !n.hostile;               // and it can't come back by itself
  return r; })()`));
ok(r.calm, 'Peaceful: no wars to begin with');
ok(r.theyCant && r.notEachOther, 'nations cannot start a war, with you or each other', r);
ok(r.youCan, 'you can start one');
ok(r.button, 'the Declare war button is there on Peaceful');
ok(r.raidK === 1, 'they fight back as in a normal war');
ok(r.peace && r.stays, 'after peace, no nation can restart it');
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
