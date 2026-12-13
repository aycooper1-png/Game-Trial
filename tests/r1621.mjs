// 1.62.1 and 1.63, from a friend's game (tests/fixtures/friend-yossi-dec13.txt, 2.3 hours, Normal, many nations broken up):
// 1. a tap on a settlement's picture picks the settlement, not the road running into it ("often when i try to click on
//    settlements, it clicks on roads instead"); 2. when a war starts, old cut-off pockets of that nation inside your land
//    count again (before, only land that had just changed hands was looked at, so pockets left from an earlier war
//    stayed for ever). Usage: node r1621.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/friend-yossi-dec13.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString(), seed = JSON.parse(v).seed;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await p.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
await p.reload(); await load();
await p.evaluate(() => { window.__game.stopSaving(); (0, eval)('noSave = true; tutEnd()'); });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {};
  const rd = new Set(); for (const q of roads) if (q.side > 0) for (const t of q.tiles || []) rd.add(t);
  const S = byType('settlement').filter(b => owner[b.i] && [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1].some(o => rd.has(b.i + o))).slice(0, 12);
  const got = {}, sb = window.showBuildingCard, sr = window.showRoadCard; let last = '';
  window.showBuildingCard = b => { last = b ? (b.type === 'settlement' ? 'settlement' : 'other') : last; return sb(b); };
  window.showRoadCard = q => { last = 'road'; return sr(q); };
  cam.zoom = 8;
  for (const b of S) for (const [ox, oy] of [[0.5, 0.3], [-0.4, 0.3], [1.4, 0.3], [0.5, -0.6], [0.5, 1.2], [1.2, 1.1], [-0.2, -0.4]]) {
    cam.x = b.i % W + 0.5; cam.y = ((b.i / W) | 0) + 0.5;
    const [sx, sy] = toScreen(b.i % W + ox, ((b.i / W) | 0) + oy); last = 'nothing'; clickAt(0, sx, sy); got[last] = (got[last] || 0) + 1;
  }
  window.showBuildingCard = sb; window.showRoadCard = sr; showBuildingCard(null);
  r.taps = got; r.towns = S.length;
  // pockets of a nation at peace, then a war with it
  const roadT = new Set(); for (const q of roads) for (const t of q.tiles || []) roadT.add(t);   // (a road on a pocket keeps it)
  const pockets = id => { const seen = new Uint8Array(N); let k = 0;
    for (let i0 = 0; i0 < N; i0++) { if (aiOf[i0] !== id + 1 || seen[i0]) continue; const Q = [i0]; seen[i0] = 1; let enc = true, built = false;
      for (let h = 0; h < Q.length; h++) { const i = Q[h], x = i % W; if (building[i] || NET[i] || roadT.has(i)) built = true;
        for (const j of [x < W - 1 ? i + 1 : -1, x > 0 ? i - 1 : -1, i + W < N ? i + W : -1, i - W]) { if (j < 0) continue; if (aiOf[j] === id + 1) { if (!seen[j]) { seen[j] = 1; Q.push(j); } continue; } if (!owner[j] && (aiOf[j] || isLand(j))) enc = false; } }
      if (enc && !built && Q.length <= 60) { k++; } }
    return k; };
  pocketAll = false; pocketRecent = [];
  const n = game.nations.filter(q => q.alive && !q.hostile && !q.human).sort((a, b) => pockets(b.id) - pockets(a.id))[0];
  r.nation = n.short; r.before = pockets(n.id);
  pocketT = 99; pocketStep(0); r.atPeace = pockets(n.id);
  setWar('P', n.id, true); pocketT = 99; pocketStep(0); pocketT = 99; pocketStep(0); r.atWar = pockets(n.id);   // (twice: a pocket that changed in the first look is looked at again)
  // 1.63 (owner: "b"): a war ends before any check ran: the peace hands its pockets over; another nation's stay
  const m = game.nations.filter(q => q.alive && !q.hostile && !q.human && q !== n).sort((a, b) => pockets(b.id) - pockets(a.id))[0];
  r.other = m.short; r.otherBefore = pockets(m.id);
  const m2 = game.nations.filter(q => q.alive && !q.hostile && !q.human && q !== n && q !== m).sort((a, b) => pockets(b.id) - pockets(a.id))[0];
  r.third = m2.short; r.thirdBefore = pockets(m2.id);
  setWar('P', m.id, true); setWar('P', m.id, false); pocketT = 99; pocketStep(0); pocketT = 99; pocketStep(0);
  r.otherAfterPeace = pockets(m.id); r.thirdAfter = pockets(m2.id);
  return r; })()`));
console.log(JSON.stringify(r));
ok(r.towns >= 5 && r.taps.settlement === r.towns * 7, 'taps on a town\'s picture next to a road pick the town', r.taps);
ok(r.before > 0 && r.atPeace === r.before, 'at peace its pockets stay', [r.nation, r.before, r.atPeace]);
ok(r.atWar === 0, 'a war starts: its old pockets in your land give up', r.atWar);
ok(r.otherBefore > 0 && r.otherAfterPeace === 0, 'a war ends: the peace hands its cut-off pockets over (1.63)', [r.other, r.otherBefore, r.otherAfterPeace]);
ok(r.thirdAfter === r.thirdBefore, 'pockets of a nation you were at peace with all along stay', [r.third, r.thirdBefore, r.thirdAfter]);
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
