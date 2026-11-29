// Round 26, item 3: peace (and surrender) calls off every attack; troops head home; a missile fired before peace lands
// without restarting the war; land handed over in a total surrender doesn't restart it either.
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
  // a base and troops
  const spot = t => { for (let r = 3; r < 48; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const i = G.idx(Math.floor(A.lx) + dx, Math.floor(A.ly) + dy); if (!G.canBuild(i, t) && G.countryAt(i) === A) return i; } return -1; };
  const fi = spot('fort'); G.tryBuild(fi, 'fort'); for (let k = 0; k < 60 && G.buildingAt(fi)?.site; k++) run(1);
  const f = G.buildingAt(fi); f.units = 200;
  const nearest = g.nations.filter(n => n.alive && n.tiles).sort((p, q) => Math.hypot(p.lx - A.lx, p.ly - A.ly) - Math.hypot(q.lx - A.lx, q.ly - A.ly));
  let n = null, ok = false;
  const ar = G.arrays ? G.arrays() : null, aiOf = G.aiOf;
  const edgeOf = c => { let best = -1, bd = 1e9; for (let i = 0; i < aiOf.length; i++) if (aiOf[i] === c.id + 1) { const d = Math.hypot(i % 1000 - A.lx, Math.floor(i / 1000) - A.ly); if (d < bd) { bd = d; best = i; } } return best; };
  const Wd = E('W');
  const edge2 = c => { let best = -1, bd = 1e9; for (let i = 0; i < aiOf.length; i++) if (aiOf[i] === c.id + 1) { const d = Math.hypot(i % Wd - A.lx, Math.floor(i / Wd) - A.ly); if (d < bd) { bd = d; best = i; } } return best; };
  n = nearest[0]; E(`provoke(game.nations[${n.id}])`);
  const at = { id: 9999, nation: n.id, tx: n.lx, ty: n.ly, units: 0, coming: 20, work: 0, lx: A.lx + 5, ly: A.ly, country: A.id, start: 50 };
  g.attacks.push(at);
  E(`sendArmy(buildingAt(${fi}), 20, armyRoute(${fi}, ${A.lx + 30}, ${A.ly}, activeCountry()), 'attack', { attack: 9999 })`);
  ok = true;
  log.push(['attack under way', n.short, 'hostile', n.hostile]);
  run(0.5);
  const before = { attacks: g.attacks.filter(a => a.nation === n.id).length, armies: g.armies.filter(a => a.purpose === 'attack').length };
  // a missile in the air
  g.missiles.push({ at: g.time, x0: A.lx, y0: A.ly, x1: n.lx, y1: n.ly, t: 0.5, dur: 3, w: 'missile', ai: -1 });
  E(`setWar('P', ${n.id}, false)`);
  log.push(['peace made', 'before', JSON.stringify(before), 'after: attacks', g.attacks.filter(a => a.nation === n.id && !a.done).length, 'armies heading home', g.armies.filter(a => a.purpose === 'home').length, 'still attacking', g.armies.filter(a => a.purpose === 'attack').length]);
  run(20);
  log.push(['20 s later: still at peace', !n.hostile, 'attacks on them', g.attacks.filter(a => a.nation === n.id).length]);
  // total surrender of another nation
  const m = nearest.find(c => c !== n && c.alive);
  E(`provoke(game.nations[${m.id}])`);
  E(`doSurrender(game.nations[${m.id}], { total: true })`);
  log.push(['total surrender: at peace', !m.hostile, 'their land left', m.tiles]);
  run(5);
  log.push(['5 s later still at peace', !m.hostile]);
  return log;
});
for (const l of out) console.log(JSON.stringify(l));
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
