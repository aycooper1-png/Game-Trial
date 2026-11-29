// Round 26, item 1: troops behind a wall. A wave beyond the wall: the wall's force against it decides (stronger: out
// at 15+ tiles beyond; even: 30+; weaker: never); something of yours out there makes them go out unless weaker; held at
// the wall, the land beyond isn't taken back. A wave on the near side: they meet it as before.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 800 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
await page.goto('http://localhost:8765/?seed=42'); await page.waitForFunction(() => !document.getElementById('loading'));
await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForFunction(() => !document.getElementById('loading'));
const out = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), log = [];
  E('tutEnd()'); G.stopSaving(); E('debugOn()');
  const run = s => { for (let k = 0; k < s * 20; k++) G.tick(0.05); };
  const A = G.activeCountry(), W = E('W');
  // grow the territory so a wall can cross it
  for (let k = 0; k < 8; k++) { A.people = A.cap + 400; G.setPct(100); G.startPush(Math.floor(A.lx) + [30, -30, 0, 0, 25, -25, 25, -25][k], Math.floor(A.ly) + [0, 0, 30, -30, 25, 25, -25, -25][k]); run(8); }
  const own = i => G.countryAt(i) === A;
  const near = (x, y, t) => { for (let r = 0; r < 8; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(x + dx, y + dy); if (own(i) && !G.canBuild(i, t)) return i; } return -1; };
  const cx = Math.floor(A.lx), cy = Math.floor(A.ly);
  const fa = near(cx - 16, cy + 8, 'fort'), fb = near(cx + 16, cy + 8, 'fort');
  G.tryBuild(fa, 'fort'); G.tryBuild(fb, 'fort');
  for (let k = 0; k < 120 && (G.buildingAt(fa)?.site || G.buildingAt(fb)?.site); k++) run(1);
  log.push(['two forts', !!G.buildingAt(fa) && !G.buildingAt(fa).site, !!G.buildingAt(fb) && !G.buildingAt(fb).site]);
  // a road already crossing where the wall goes: a road out to a building south of the line
  const bi = near(cx, cy + 16, 'base'); G.tryBuild(bi, 'base'); for (let k = 0; k < 120 && G.buildingAt(bi)?.site; k++) run(1);
  E(`(() => { const P = connectPlan(buildingAt(${bi})); if (!P.why) { roadThroughWalls(P.line); game.connects.push({ a: ${bi}, b: P.to, ...P.line }); markNet(); } })()`);
  const ok = E(`buildWall(${fa}, ${fb})`);
  const w = g.walls[g.walls.length - 1];
  log.push(['wall built', ok, 'tiles', w && w.tiles.length, 'gaps left for the road', w && (w.gaps || []).length]);
  const n = g.nations.find(m => m.alive && m.tiles); E(`provoke(game.nations[${n.id}])`);
  const F = [G.buildingAt(fa), G.buildingAt(fb)];
  const wave = (x, y, budget) => { const r = { n: n.id, lx: x, ly: y, budget, dom: A.id, done: false }; return r; };
  const decide = (r) => { r.bwAt = null; const b = E('beyondWall')(r); return b ? { out: b.out, rel: b.rel, depth: b.depth, mine: b.mine, force: b.force } : 'no wall between'; };
  const south = [cx + 0.5, cy + 15.5], north = [cx + 0.5, cy - 4.5];
  // without the base out there (deconstruct it first? just test both: with it, and on bare land elsewhere)
  for (const f of F) f.units = 10;
  log.push(['weak wall force (20 vs 60), base beyond', JSON.stringify(decide(wave(...south, 60)))]);
  for (const f of F) f.units = 40;
  log.push(['strong (80 vs 30), base beyond', JSON.stringify(decide(wave(...south, 30)))]);
  log.push(['even (80 vs 75), base beyond', JSON.stringify(decide(wave(...south, 75)))]);
  // take the base and its road away: bare land beyond
  E(`removeBuilding(${bi})`); E(`game.connects = game.connects.filter(c => c.a !== ${bi}); markNet()`);
  log.push(['strong, bare land beyond (deep)', JSON.stringify(decide(wave(...south, 30)))]);
  const WO = E('WALL_OUT'), keep = { ...WO };
  const d = decide(wave(...south, 30)).depth; WO.strong = d + 1; WO.even = d + 20;   // as if the land beyond were shallower than the rule
  log.push(['strong, bare land, shallower than the rule', JSON.stringify(decide(wave(...south, 30)))]);
  WO.strong = d - 5; log.push(['strong, deep enough', JSON.stringify(decide(wave(...south, 30)))]);
  log.push(['even, between the two depths', JSON.stringify(decide(wave(...south, 75)))]);
  Object.assign(WO, keep);
  log.push(['a wave on the near side', JSON.stringify(decide(wave(...north, 30)))]);
  // held at the wall in the game: no defenders go out, lost land beyond is dropped
  for (const f of F) f.units = 10;
  const r = wave(...south, 60); g.raids.push(r);
  const lostT = E(`idx(${Math.floor(south[0])}, ${Math.floor(south[1])})`); E(`game.lost.set(${lostT}, game.time)`);
  const before = g.attacks.filter(a => a.defend).length;
  E('defendTimer = 5; autoDefend(0.05)');
  log.push(['in play: defenders sent out', g.attacks.filter(a => a.defend).length - before, 'held at the wall', !!r.atWall, 'lost land beyond forgotten', !E(`game.lost.has(${lostT})`)]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
