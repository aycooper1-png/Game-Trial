// Round 28: Connect to road with two choices (phone size). A fort off the road: the card's "Connect to road…" opens
// the choice; Nearest road lays the road; then Nearest is greyed and Select location opens the picking banner; a tap
// near a building inside the circle picks it (dashed road, price, Confirm on), a tap outside the circle doesn't;
// Confirm lays the second road; both choices then greyed; the picked road survives a save and reload, and can be
// tapped, expanded and deleted on its own. Usage: node r28road.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message + '\n' + e.stack));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 90000 });
await page.goto('http://localhost:8765/?seed=42'); await load();
await page.evaluate(() => localStorage.clear()); await page.reload(); await load();
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
const s1 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s); G.stopSaving(); E('tutEnd()'); E('debugOn()');
  const A = G.activeCountry(), S0 = g.buildings.find(b => b.type === 'settlement' && G.owner[b.i]);
  for (const t of ['warrior', 'masonry']) G.completeTech(t, true);
  let spot = -1;
  for (let r = 14; r >= 5 && spot < 0; r--) for (let dy = -r; dy <= r && spot < 0; dy++) for (let dx = -r; dx <= r && spot < 0; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const i = S0.i + dy * G.W + dx; if (!G.canBuild(i, 'fort') && !E('roadTouch')(i)) spot = i; }
  const okb = G.tryBuild(spot, 'fort');
  if (!okb) return { err: 'build failed: ' + spot + ' ' + document.getElementById('toast').textContent };
  for (let k = 0; k < 2400 && G.buildingAt(spot).site; k++) G.tick(0.05);
  window.__spot = spot;
  const b = G.buildingAt(spot);
  G.cam.x = spot % G.W + 0.5; G.cam.y = Math.floor(spot / G.W) + 0.5; G.cam.zoom = 8;
  G.showBuildingCard(b);
  return { spot, built: !b.site, btns: [...document.querySelectorAll('#bc-btns button')].map(x => x.textContent + (x.disabled ? ' [off]' : '')) };
});
if (s1.err) { console.log(s1.err); process.exit(1); }
ok(s1.built, 'fort finished off the road');
ok(s1.btns.some(t => t === 'Connect to road…'), 'card offers "Connect to road…": ' + s1.btns.join(' | '));
const s2 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), b = G.buildingAt(window.__spot);
  [...document.querySelectorAll('#bc-btns button')].find(x => x.textContent === 'Connect to road…').click();
  const m1 = [...document.querySelectorAll('#md-btns button')].map(x => x.textContent + (x.disabled ? ' [off]' : ''));
  [...document.querySelectorAll('#md-btns button')].find(x => x.textContent.startsWith('Nearest road')).click();
  const near = g.connects.filter(c => c.a === b.i && !c.pick).length;
  G.showBuildingCard(b);
  [...document.querySelectorAll('#bc-btns button')].find(x => x.textContent === 'Connect to road…').click();
  const m2 = [...document.querySelectorAll('#md-btns button')].map(x => x.textContent + (x.disabled ? ' [off]' : ''));
  [...document.querySelectorAll('#md-btns button')].find(x => x.textContent.startsWith('Select location')).click();
  const hint = document.getElementById('pick-hint'), conf0 = hint && hint.querySelector('button').disabled;
  // a tap far outside the circle: nothing picked
  const ts = E('toScreen');
  E('clickAt')(0, 5, 200);
  const outside = E('PK').to;
  // a tap a little off a building in reach (the settlement): picked
  const S0 = g.buildings.find(q => q.type === 'settlement' && G.owner[q.i]);
  E('render()');
  const [sx, sy] = ts(...E('tileCenter')(S0.i));
  E('clickAt')(0, sx + 14, sy + 10);
  const PK = E('PK');
  E('render()');
  return { m1, near, m2, hint: !!hint, conf0, outside, picked: PK.to, want: S0.i, why: PK.P && PK.P.why, text: hint && hint.querySelector('span').textContent, conf1: hint && hint.querySelector('button').disabled };
});
ok(s2.m1.length === 3 && s2.m1[0].startsWith('Nearest road ·') && s2.m1[1] === 'Select location…', 'two choices + Cancel: ' + s2.m1.join(' | '));
ok(s2.near === 1, 'Nearest road laid');
ok(s2.m2[0].includes('[off]') && !s2.m2[1].includes('[off]'), 'then Nearest greyed, Select open: ' + s2.m2.join(' | '));
ok(s2.hint && s2.conf0, 'picking banner shows, Confirm greyed before a pick');
ok(s2.outside === -1, 'a tap outside the circle picks nothing');
ok(s2.picked === s2.want && !s2.why, 'a tap near the settlement picks it: ' + s2.text);
ok(s2.conf1 === false, 'Confirm enabled after a good pick');
await page.waitForTimeout(4000); await page.screenshot({ path: '/home/claude/work/r28pick.png' });
const s3 = await page.evaluate(() => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s), b = G.buildingAt(window.__spot);
  document.getElementById('pick-hint').querySelectorAll('button')[0].click();
  const both = [g.connects.filter(c => c.a === b.i && !c.pick).length, g.connects.filter(c => c.a === b.i && c.pick).length];
  G.showBuildingCard(b);
  const btns = [...document.querySelectorAll('#bc-btns button')].map(x => x.textContent);
  E('noSave = false'); E('saveGame()'); E('noSave = true');
  return { both, btns, hint: !!document.getElementById('pick-hint') };
});
ok(s3.both[0] === 1 && s3.both[1] === 1, 'one of each now');
ok(!s3.hint, 'banner gone after Confirm');
ok(!s3.btns.includes('Connect to road…'), 'no more Connect to road button once both exist: ' + s3.btns.join(' | '));
await page.reload(); await load();
const s4 = await page.evaluate(spot => {
  const G = window.__game, g = G.game, E = s => (0, eval)(s); G.stopSaving();
  const pk = g.connects.find(c => c.a === spot && c.pick), nr = g.connects.find(c => c.a === spot && !c.pick);
  const C = G.activeCountry(); C.res.stone = 9999;
  const l0 = nr.lanes || 1;
  E('roadExpandAt')('spur', E('spurRef')(pk));
  const exp = [nr.lanes || 1, pk.lanes || 1];
  E('roadDelete')('spur', E('spurRef')(pk), true);
  return { pk: !!pk, nr: !!nr, l0, exp, after: [g.connects.some(c => c.a === spot && c.pick), g.connects.some(c => c.a === spot && !c.pick)] };
}, s1.spot).catch(e => ({ err: String(e) }));
ok(s4.pk && s4.nr, 'both roads come back after a reload (the picked one still marked as picked)');
ok(s4.exp && s4.exp[0] === s4.l0 && s4.exp[1] === 2, 'expanding the picked road widens only it');
ok(s4.after && !s4.after[0] && s4.after[1], 'deleting the picked road leaves the nearest one');
console.log(errs.length ? errs.join('\n') : 'no errors');
await browser.close();
