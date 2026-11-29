// Round 26, item 6: the C.A.I.S. puts one collector on each cluster nobody works, where it reaches the most; a second
// only where a good part is still out of reach; it takes down a collector whose ground another already works; the
// computer nations put one mine per iron cluster.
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
  const A = G.activeCountry();
  for (let k = 0; k < 6; k++) { A.people = A.cap + 400; G.setPct(100); G.startPush(Math.floor(A.lx) + [30, -30, 0, 0, 25, -25][k], Math.floor(A.ly) + [0, 0, 30, -30, 25, 25][k]); run(8); }
  const deps = E('deposits');
  const forests = deps.map((d, k) => ({ d, k })).filter(({ d }) => d.type === 'forest' && d.tiles.length >= 8 && d.tiles.filter(t => G.countryAt(t) === A).length >= 8);
  log.push(['forest clusters in the territory', forests.length, forests.map(f => f.d.tiles.length).join(',')]);
  const f = forests.sort((p, q) => q.d.tiles.length - p.d.tiles.length)[0];
  const s1 = E(`aiCollectorSpot(activeCountry(), deposits[${f.k}], 'cabin')`);
  G.tryBuild(s1, 'cabin');
  const reach = t => { const R = E('CFG.collectorReach'); return f.d.tiles.filter(u => G.countryAt(u) === A && Math.hypot(u % E('W') - t % E('W'), Math.floor(u / E('W')) - Math.floor(t / E('W'))) <= R).length; };
  log.push(['first cabin reaches', reach(s1), 'of', f.d.tiles.length, 'tiles']);
  const s2 = E(`aiCollectorSpot(activeCountry(), deposits[${f.k}], 'cabin')`);
  log.push(['a second one?', s2 < 0 ? 'no (the rest is a small part)' : `yes, reaching ${reach(s2)} more`]);
  for (let k = 0; k < 60 && G.buildingAt(s1)?.site; k++) run(1);
  // a redundant cabin right next to the first, then pruning
  const W = E('W'); let s3 = -1;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { const i = s1 + dx + dy * W; if (!G.canBuild(i, 'cabin')) { s3 = i; break; } }
  log.push(['a cabin next to it can be placed by hand?', s3 >= 0 ? 'yes' : 'no (blocked: everything in reach is claimed)']);
  // a cabin placed by hand right on top of the first one's ground: the C.A.I.S. takes one of them down
  if (s3 >= 0) {
    G.tryBuild(s3, "cabin"); for (let k = 0; k < 300 && G.buildingAt(s3)?.site; k++) run(1);
    // make s3 redundant: every forest tile it reaches is also reached by s1 or another cabin? check, then prune
    const fake = { i: -1 };
    E('aiPruneCollectors')(fake, A);
    const razing = [s1, s3].filter(i => G.buildingAt(i) && G.buildingAt(i).raze).length;
    log.push(['prune: collectors coming down', razing, 'note', (fake.ai && fake.ai.log[0]) || '(none: each still works ground of its own)']);
  }
  // an idle one: a cabin whose forest has been cut away
  {
    const fk = forests.find(x => x !== f && x.d.tiles.length < 20);
    if (fk) {
      const si = E(`aiCollectorSpot(activeCountry(), deposits[${fk.k}], 'cabin')`); G.tryBuild(si, "cabin"); for (let k = 0; k < 300 && G.buildingAt(si)?.site; k++) run(1);
      for (const t of [...fk.d.tiles]) E(`(() => { const t = ${t}; const d = deposits[depositOf[t]]; if (d) d.tiles = d.tiles.filter(u => u !== t); depositOf[t] = -1; })()`);
      run(2);
      const fake = { i: -1 }; E('aiPruneCollectors')(fake, A);
      log.push(['idle cabin state', si, JSON.stringify({ site: !!(G.buildingAt(si) || {}).site, type: (G.buildingAt(si) || {}).type, cty: G.countryAt(si) === A, idle: E('idleCollector')(G.buildingAt(si) || {}) })]);
      log.push(['a cabin with nothing left: coming down', !!(G.buildingAt(si) && G.buildingAt(si).raze), (fake.ai && fake.ai.log[0]) || '']);
    }
  }
  // the nations: mines per iron cluster after a few minutes
  run(180);
  const ironDeps = deps.filter(d => d.type === 'iron' && d.tiles.length);
  let clusters = 0, camps = 0, worst = 0;
  for (const d of ironDeps) {
    const owners = new Set(d.tiles.map(t => G.aiOf[t]).filter(Boolean));
    for (const o of owners) {
      const c = G.game.buildings.filter(b => b.type === 'camp' && G.aiOf[b.i] === o && d.tiles.some(t => Math.hypot(t % W - b.i % W, Math.floor(t / W) - Math.floor(b.i / W)) <= 4)).length;
      if (c) { clusters++; camps += c; worst = Math.max(worst, c); }
    }
  }
  log.push(['nations: iron clusters with a mine', clusters, 'mines on them', camps, 'most on one cluster', worst]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
