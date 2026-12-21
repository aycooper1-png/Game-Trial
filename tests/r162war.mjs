// 1.62 (owner): 1. a vassal state's wars follow its overlord's: peace with everyone the overlord is at peace with, its
// wars on the overlord's enemies end when the overlord's do, it may start a war only on the overlord's enemies; a war
// declared on it later it fights on its own. 2. During a war, a small cut-off pocket (at most 60 tiles, no settlement or military building,
// none of its side's troops) wholly surrounded by its enemy's land passes to that enemy: theirs to you, yours to them;
// not at peace, not with a fortress in it (until that goes).
// Usage: node r162war.mjs [port]   (on the owner's game tests/fixtures/owner-dec06.txt)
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
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {}, G = window.__game;
  const n = game.nations.find(q => q.alive && q.hostile && !q.dumb && q.tiles > 200);
  // 2. pockets (first, while the wars are as saved)
  const clean = (i, mine) => { for (let dy = -3; dy <= 6; dy++) for (let dx = -3; dx <= 6; dx++) { const j = i + dy * W + dx; if (mine ? !owner[j] : aiOf[j] !== n.id + 1) return false; if (building[j] || NET[j] || !isLand(j)) return false; } for (const rd of roads) for (const t of rd.tiles) { const x = t % W - i % W, y = ((t / W) | 0) - ((i / W) | 0); if (x >= -1 && x <= 4 && y >= -1 && y <= 4) return false; } return true; };
  let mine = -1, theirs = -1;
  for (let i = W * 50; i < N - W * 50 && (mine < 0 || theirs < 0); i += 37) { if (mine < 0 && owner[i] && clean(i, true)) mine = i; if (theirs < 0 && aiOf[i] === n.id + 1 && clean(i, false)) theirs = i; }
  const patch = i => { const T = []; for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) T.push(i + dy * W + dx); return T; };
  const A = patch(mine), B = patch(theirs);
  for (const i of A) aiTake(n, i);
  quietClaim++; for (const i of B) claim(i, nearestDomain(i % W, (i / W) | 0).id, true); quietClaim--;
  pocketAll = false; pocketT = 99; const t0 = performance.now(); pocketStep(0); r.ms = performance.now() - t0;
  r.theirsToYou = A.filter(i => owner[i]).length; r.yoursToThem = B.filter(i => aiOf[i] === n.id + 1).length;
  const A2 = patch(mine + 8 * W);
  r.ok2 = A2.every(i => owner[i] && !building[i]);
  if (r.ok2) {
    for (const i of A2) aiTake(n, i); setWar('P', n.id, false); pocketT = 99; pocketStep(0); r.peaceKept = A2.filter(i => owner[i]).length;   // (1.63: the peace hands it over)
    setWar('P', n.id, true); for (const i of A2) aiTake(n, i); building[A2[5]] = BLD_CODE.fort; pocketNote(A2[5]); pocketT = 99; pocketStep(0); r.builtKept = A2.filter(i => aiOf[i] === n.id + 1).length;
    building[A2[5]] = 0; pocketNote(A2[5]); pocketT = 99; pocketStep(0); r.afterGone = A2.filter(i => owner[i]).length;
  }
  pocketAll = true; pocketT = 99; const t1 = performance.now(); pocketStep(0); r.wholeMs = performance.now() - t1;
  // 1. a vassal
  const V = game.nations[3], friend = game.nations.find(m => m.alive && !m.hostile && m.id !== 3 && !m.dumb && m.tiles);
  setWar(3, friend.id, true);
  const foe = game.nations.find(m => m.alive && m.hostile && m.id !== 3 && !m.dumb);
  setWar(3, foe.id, true);
  doSurrender(V, { sub: 'vassal', tax: 30, lim: {} });
  r.peaceWithFriend = !atWar(3, friend.id); r.stillAtWarWithYourFoe = atWar(3, foe.id); r.follows = (protOf(3).follow || []).includes(foe.id);
  r.heldFromFriend = vassalHeld(3, friend.id); r.freeOnFoe = !vassalHeld(3, foe.id);
  setWar('P', foe.id, false); vassalFollowStep(); r.peaceWhenYouMakePeace = !atWar(3, foe.id);
  for (let k = 0; k < 300; k++) G.tick(0.1);
  r.notAtWarWithYou = !V.hostile;
  return r; })()`));
console.log(JSON.stringify(r));
ok(r.theirsToYou === 16, 'their cut-off pocket inside your land becomes yours', r.theirsToYou);
ok(r.yoursToThem === 16, 'your cut-off pocket inside theirs becomes theirs', r.yoursToThem);
ok(r.ms < 30, 'the check near changed land is quick', Math.round(r.ms) + ' ms');
ok(r.ok2 && r.peaceKept === 16, 'the war ends before the check: the peace hands the pocket over (1.63)', r.peaceKept);
ok(r.ok2 && r.builtKept === 16, 'with a fortress in it, it stays', r.builtKept);
ok(r.ok2 && r.afterGone === 16, 'once that is gone, it gives up', r.afterGone);
ok(r.peaceWithFriend, 'the new vassal makes peace with a nation you are at peace with');
ok(r.stillAtWarWithYourFoe && r.follows, 'it keeps fighting your enemy, alongside you');
ok(r.heldFromFriend && r.freeOnFoe, 'it may start a war only on your enemies');
ok(r.peaceWhenYouMakePeace, 'you make peace with that enemy: so does it');
ok(r.notAtWarWithYou, 'it never fights you again in 30 s of play');
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(`(whole-map pocket check, once after a load: ${Math.round(r.wholeMs)} ms)`);
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
