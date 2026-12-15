// 1.66: the nations learned from players' games (owner, 2026-12-15). In the War lab (a neighbour at war with you): on Hard
// its forts, gun nests and mortars go a few tiles inside its border facing you, not round a random town; the lessons are
// full on Hard and Murder, a little on Normal, none on Easy and Peaceful nor for the dumb nations; rich land scores higher;
// a nation sitting on iron builds more forts; a beaten wave makes the next wait. Usage: node r166ai.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await p.goto(`http://localhost:${port}/?lab=war&seed=4242`);
await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {};
  const n = game.nations.filter(m => m.alive && m.hostile)[0]; r.n = !!n;
  const K = m => { setGameMode(m); return [lessonK(n, 'learn'), lessonK(n, 'best')]; };
  r.k = { peaceful: K('peaceful'), easy: K('easy'), normal: K('normal'), hard: K('hard'), murder: K('murder') };
  const D = game.nations.find(m => m.dumb); r.dumb = D ? lessonK(D, 'learn') + lessonK(D, 'best') : 0;
  setGameMode('hard'); setWar('P', n.id, true);
  // land: an iron tile scores above plain grass, a mountain below
  let iron = -1, grass = -1, mtn = -1;
  for (let i = 0; i < N && (iron < 0 || grass < 0 || mtn < 0); i++) { if (depositOf[i] >= 0 && deposits[depositOf[i]].type === 'iron' && iron < 0) iron = i; else if (depositOf[i] < 0 && biome[i] === GRASS && grass < 0) grass = i; else if (depositOf[i] < 0 && biome[i] === MOUNTAIN && mtn < 0) mtn = i; }
  r.land = [aiLandScore(iron, 1), aiLandScore(grass, 1), aiLandScore(mtn, 1), aiLandScore(iron, 0)];
  // weapons: where do they go? distance from each new one to your nearest land
  const near = i => { const x = i % W, y = (i / W) | 0; let best = 99; for (let dy = -40; dy <= 40; dy++) for (let dx = -40; dx <= 40; dx++) { const q = idx(x + dx, y + dy); if (inb(x + dx, y + dy) && owner[q]) best = Math.min(best, Math.hypot(dx, dy)); } return best; };
  const mine = () => game.buildings.filter(q => aiOf[q.i] === n.id + 1 && /^(fort|turret|mortar)$/.test(q.type)).map(q => q.i);
  for (const t of ['masonry', 'gunpowder', 'firearms', 'armor', 'rocketry']) n.R.add(t);
  const before = new Set(mine());
  n.iron = 1e6; n.ironCap = 2e6; n.tiles = Math.max(n.tiles, 6000);
  for (let k = 0; k < 80; k++) aiThink(n);
  const added = mine().filter(i => !before.has(i));
  r.added = added.length; r.dist = added.map(near).sort((a, b) => a - b);
  r.forts = game.buildings.filter(q => aiOf[q.i] === n.id + 1 && q.type === 'fort').length;
  // the same on Easy: the old way (near a town)
  setGameMode('easy'); const before2 = new Set(mine()); for (let k = 0; k < 80; k++) aiThink(n);
  const added2 = mine().filter(i => !before2.has(i)); r.distEasy = added2.map(near).sort((a, b) => a - b);
  // a beaten wave: the next one waits for more troops
  setGameMode('hard'); n.beaten = 0; const cap = aiUnitCap(n); n.units = cap * 0.4; n.lastRaid = -999; game.raids = game.raids.filter(q => q.n !== n.id);
  aiThink(n); r.raid0 = game.raids.some(q => q.n === n.id);
  game.raids = game.raids.filter(q => q.n !== n.id); n.beaten = 2; n.units = cap * 0.4; n.lastRaid = -999; aiThink(n); r.raid2 = game.raids.some(q => q.n === n.id);
  return r; })()`));
console.log(JSON.stringify(r));
const med = a => a.length ? a[a.length >> 1] : 99;
ok(r.n, 'the lab has a neighbour at war with you');
ok(r.k.peaceful[0] === 0 && r.k.easy[0] === 0 && r.k.peaceful[1] === 0, 'Easy and Peaceful: no lessons', r.k);
ok(r.k.normal[0] > 0 && r.k.normal[0] < 0.5 && r.k.normal[1] === 0, 'Normal: a little (what every player did)', r.k.normal);
ok(r.k.hard[0] === 1 && r.k.hard[1] === 1 && r.k.murder[0] === 1 && r.k.murder[1] === 1, 'Hard and Murder: fully, best games too');
ok(r.dumb === 0, 'the dumb nations stay dumb');
ok(r.land[0] > r.land[1] && r.land[2] < r.land[1] && r.land[3] === 0, 'rich land scores higher, mountains lower', r.land);
ok(r.added >= 3, 'on Hard it builds several weapons', r.added);
ok(med(r.dist) <= 12, 'on Hard they go a few tiles inside its border, facing you', r.dist);
ok(med(r.dist) < med(r.distEasy) || !r.distEasy.length, 'nearer you than the old way (Easy)', [med(r.dist), med(r.distEasy)]);
ok(r.forts > 4, 'a big nation sitting on iron keeps more forts than the old cap', r.forts);
ok(r.raid0 && !r.raid2, 'after beaten waves the next one waits to be stronger', [r.raid0, r.raid2]);
ok(!errs.length, 'no errors', errs.slice(0, 3));
await p.screenshot({ path: '/tmp/r166ai.png' });
await b.close();
console.log(bad ? `${bad} FAILED` : 'ALL OK');
process.exit(bad ? 1 : 0);
