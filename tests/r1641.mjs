// 1.64.1: a friend's notes after more play (2026-12-13). On the owner's game (tests/fixtures/owner-dec06.txt):
// 1. the Build menu keeps the mechanized farm while a territory can't pay the mega farm's 400 wood (the Moon, Aries);
// 2. a beaten nation doesn't walk out of a war you are pressing (an attack on it, or one in the last 3 minutes);
// 3. two enemies' pockets side by side inside your land, and a pocket beside shut-in free land, give up;
// 4. an attack whose front runs out moves on to the nation's nearest land still touching yours;
// 5. a nation down to a remnant founds no colony far away.   Usage: node r1641.mjs [port]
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
  // 1. the Build menu
  for (const t of ['irrigation', 'mechfarm', 'electronics']) game.research.done.add(t);
  const C = activeCountry(), keep = C.res.wood;
  C.res.wood = 50; r.poor = bmTypes().filter(t => /^farm/.test(t));
  r.canSwitch = tierGroups.get('farm3')?.types.includes('farm4');
  C.res.wood = 5000; r.rich = bmTypes().filter(t => /^farm/.test(t));
  C.res.wood = keep;
  // 2. a war you are pressing
  const n = game.nations.find(q => q.alive && q.hostile && !q.dumb && q.tiles > 200 && !q.human);
  const rnd = Math.random; Math.random = () => 0;
  n.units = 0; n.lastRaid = -1000; game.raids = game.raids.filter(q => q.n !== n.id); n.hitAt = game.time;
  try { aiThink(n); } catch (e) { r.e1 = String(e); }
  r.pressed = !!n.hostile;
  n.hitAt = game.time - 400; game.attacks = game.attacks.filter(a => a.nation !== n.id);
  n.units = 0; n.lastRaid = -1000;
  try { aiThink(n); } catch (e) { r.e2 = String(e); }
  r.left = !n.hostile;
  Math.random = rnd;
  // 3. pockets: two hostile nations' patches side by side inside your land, and a patch beside shut-in free land
  const foes = game.nations.filter(q => q.alive && !q.human && q.tiles > 50).slice(0, 2);
  for (const q of foes) if (!q.hostile) { q.hostile = true; }
  const clean = i => { for (let dy = -3; dy <= 7; dy++) for (let dx = -3; dx <= 9; dx++) { const j = i + dy * W + dx; if (!owner[j] || building[j] || NET[j] || !isLand(j)) return false; } return true; };
  const spots = [];
  for (let i = W * 50; i < N - W * 50 && spots.length < 2; i += 41) if (clean(i) && !spots.some(s => Math.abs(s % W - i % W) < 20 && Math.abs(((s / W) | 0) - ((i / W) | 0)) < 20)) spots.push(i);
  r.spots = spots.length;
  const patch = (i, ox, w) => { const T = []; for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < w; dx++) T.push(i + dy * W + dx + ox); return T; };
  const A = patch(spots[0], 0, 3), B = patch(spots[0], 3, 3);
  for (const i of A) aiTake(foes[0], i);
  for (const i of B) aiTake(foes[1], i);
  // free land beside a pocket, both shut in
  const P = patch(spots[1], 0, 3), F = patch(spots[1], 3, 2);
  for (const i of P) aiTake(foes[0], i);
  for (const i of F) { aiTake(foes[1], i); aiOf[i] = 0; foes[1].tiles--; } landVer++; game.landDirty = true;
  r.freeMade = F.every(i => !owner[i]);
  pocketAll = true; pocketStep(10); pocketStep(10);
  r.twoGone = A.concat(B).every(i => owner[i]);
  r.freeCase = P.every(i => owner[i]);
  // 4. the front runs out: the troops move on
  const m = foes[0]; let far = -1;
  for (const i of frontier) if (aiOf[i] === m.id + 1) { far = i; break; }
  r.far = far;
  if (far >= 0) {
    const fx = far % W + 0.5 + 25, fy = ((far / W) | 0) + 0.5;
    const at = { id: 9999, nation: m.id, tx: fx, ty: fy, units: 20, coming: 0, work: 5, lx: fx, ly: fy, country: C.id, start: 20 };
    // only works when no land of theirs touches yours within 14 tiles of there
    let near = false; for (const i of frontier) if (aiOf[i] === m.id + 1 && Math.abs(i % W - fx) <= 14 && Math.abs(((i / W) | 0) - fy) <= 14) near = true;
    r.near = near;
    stepAttack(at, 0.1);
    r.moved = !at.done && Math.hypot(at.lx - fx, at.ly - fy) > 5;
  }
  // 5. a remnant founds no colony
  const z = game.nations.find(q => q.alive && !q.human && q.R.has('sailing')) || game.nations.find(q => q.alive && !q.human);
  if (z) { z.R.add('sailing'); const t0 = z.tiles; z.people = 500; z.stuck = 10; z.hostile = false; const keepT = z.tiles; z.tiles = 40; const before = game.buildings.length; Math.random = () => 0.01; try { aiOverseas(z); } finally { Math.random = rnd; } r.noColony = game.buildings.length === before; z.tiles = keepT; }
  return r; })()`));
console.log(JSON.stringify(r));
ok(r.poor.includes('farm3') && r.canSwitch, 'short of wood: show the mechanized farm and keep the mega farm on the tier switch', r.poor);
ok(!r.rich.includes('farm3') && r.rich.includes('farm4'), 'with the wood: only the mega farm', r.rich);
ok(r.pressed && !r.e1, 'a beaten nation stays at war while you press it', r.e1);
ok(r.left && !r.e2, 'and may leave it 3 minutes after you stop', r.e2);
ok(r.spots === 2 && r.twoGone, 'two enemies\' pockets side by side give up together');
ok(r.freeCase, 'a pocket beside shut-in free land gives up', r.freeMade);
ok(r.far >= 0 && r.moved, 'an attack whose front runs out moves on', [r.far, r.near, r.moved]);
ok(r.noColony, 'a remnant founds no colony overseas');
ok(!errs.length, 'no errors', errs.slice(0, 3));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
