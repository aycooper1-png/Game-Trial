// 1.61: the owner's co-op game (tests/fixtures/owner-coop-dec13.txt, 2.5 hours, the owner was the friend on a phone).
// 1. The Moon's territories help each other over land: a thirsty one is sent water (it died of thirst before), and a
//    building in the empty one can be made with its neighbours' goods.
// 2. Co-op updates: the host sends slim updates with the numbers between full ones; the friend copies them in a few ms;
//    full ones come at most every 8-30 s (by how long the friend takes to load one); both sides end the same.
// Usage: node r161coop.mjs [port]   (serve the repo on 8765 first)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-coop-dec13.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString(), seed = JSON.parse(v).seed;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = async () => { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
  const load = () => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 300000, polling: 500 });
  await p.goto(`http://localhost:${port}/?seed=${seed}`); await load();
  await p.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); }, v);
  await p.reload(); await load(); await p.evaluate(() => { window.__game.stopSaving(); (0, eval)('noSave = true; tutEnd()'); }); return p; };
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const H = await page(), G = await page();
// 1. the Moon
const moon = await H.evaluate(() => (0, eval)(`(() => { const r = {};
  for (let k = 0; k < 1200; k++) __game.tick(0.1);
  onWorld(1, () => { r.ppl = game.countries.map(C => Math.round(C.people)); });
  const C = onWorld(1, () => game.countries[1]); viewWorld(1); const S = nearestSettlement(C, C.lx, C.ly);
  r.plan = importPlan(C, { wood: 9, iron: 5 }, S.i); viewWorld(0); return r; })()`));
ok(moon.ppl[0] >= 20, 'two minutes on: thirsty Ixrahis is sent water and lives (66 people; before 1.61 it fell to 1)', moon.ppl);
ok(moon.ppl[2] >= 25 && moon.ppl[3] >= 40, 'its neighbours that gave the water still do well', moon.ppl);
ok(!!moon.plan && moon.plan.from.every(f => f.id !== 1), 'a station in empty Yrkaothia: goods from its Moon neighbours', moon.plan);
// 2. co-op updates
await H.evaluate(() => (0, eval)(`MP.role = 'host'; MP.style = 'coop'; window.__out = []; mpSend = m => { __out.push(JSON.stringify(m)); return true; }; MP.conn = { open: true, send() {} }; mpBusy = () => false; MP.waiting = false; 0`));
await G.evaluate(() => (0, eval)(`MP.role = 'guest'; MP.style = 'coop'; MP.joined = true; LINK.up = true; 0`));
const first = await H.evaluate(() => (0, eval)(`(() => { const sv = mpSnapshot(); mpSentFull(sv); return JSON.stringify(sv); })()`));
await G.evaluate(m => mpApply(JSON.parse(m), true), first);
const rows = [];
for (let s = 0; s < 14; s++) {
  const out = await H.evaluate(() => (0, eval)(`(() => { for (let k = 0; k < 20; k++) __game.tick(0.1); __out = []; const pn = performance.now; window.__fake = (window.__fake || 0) + 2000; performance.now = () => pn.call(performance) + __fake; MP.lastSnap = SNAP_EVERY; mpHostTick(0); performance.now = pn; return __out[0] || null; })()`));
  const ms = await G.evaluate(m => { for (let k = 0; k < 20; k++) __game.tick(0.1); const t = performance.now(); mpOnMsg(JSON.parse(m)); return Math.round(performance.now() - t); }, out);
  rows.push({ t: JSON.parse(out).t, kb: Math.round(out.length / 1024), ms });
}
console.log(rows.map(r => `${r.t}:${r.kb}KB:${r.ms}ms`).join(' '));
const slim = rows.filter(r => r.t === 'snapL'), full = rows.filter(r => r.t === 'snap');
ok(slim.length >= 9 && full.length >= 1 && full.length <= 5, 'most updates are slim; full ones only now and then (the clock here moves 2 s a step plus real time)', { slim: slim.length, full: full.length });
ok(Math.max(...slim.map(r => r.kb)) < 400, 'slim updates are small (the whole game was about 1,100 KB)', slim.map(r => r.kb));
ok(slim.reduce((a, r) => a + r.ms, 0) / slim.length < 30, 'the friend copies a slim update in a few ms', slim.map(r => r.ms));
const same = await Promise.all([H, G].map(p => p.evaluate(() => (0, eval)(`[...game.countries.map(C => [C.res.wood, C.res.stone]).flat(), ...onWorld(1, () => game.countries.map(C => C.res.water))]`))));
ok(same[0].every((x, k) => Math.abs(x - same[1][k]) <= Math.max(2, Math.abs(x) * 0.01)), 'the friend\'s stocks match the host\'s after the last update (the save rounds them)', same.map(a => a.map(Math.round)));
ok(!H.errs.length && !G.errs.length, 'no errors', [H.errs.slice(0, 3), G.errs.slice(0, 3)]);
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
