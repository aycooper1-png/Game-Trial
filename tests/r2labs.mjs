// 2.0: the three new labs (js/39): they open, every ⚡ trigger runs, and half a minute of play after each has no errors.   node tests/r2labs.mjs [shots]
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] }); let bad = 0; const PORT = process.env.PORT || 8765;
for (const id of (process.argv[3] ? [process.argv[3]] : ['navy', 'farspace', 'visitors'])) {
  const p = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n').slice(1, 4).join(' ')));
  await p.goto(`http://localhost:${PORT}/?source=1&nofilm=1&lab=${id}`); await p.waitForFunction(() => !document.getElementById('loading')); await p.evaluate(() => { const E = window.E = s => (0, eval)(s); E('closeModal()'); E('game.paused=true'); });
  const n = await p.evaluate(() => E('LAB').acts().length); const out = [];
  for (let k = 0; k < n; k++) { const r = await p.evaluate(k => { const A = E('LAB').acts()[k]; try { A.fn(); for (let q = 0; q < 300; q++) E('tickAll')(0.1); E('render')(); E('closeModal')(); return A.label; } catch (e) { return 'ERR ' + A.label + ' ' + e.message + (e.stack || '').split('\n').slice(1, 3).join(' '); } }, k); out.push(r); }
  if (process.argv.includes('shots')) await p.screenshot({ path: `/tmp/visits/lab_${id}.png` });
  const st = await p.evaluate(() => ({ fleets: E('game').fleets.map(f => [f.s, f.war, f.sub, f.car]), here: Object.entries((E('game').visits || { V: {} }).V).map(([k, v]) => k + ':' + v.st), orb: E('game').orbit && E('game').orbit.F.length, brain: E('shellsDone')() })); const f = errs.length || out.some(x => /^ERR/.test(x)); if (f) bad++; console.log(f ? 'FAIL' : 'ok  ', id, n, 'triggers', JSON.stringify(st), errs.slice(0, 3).join(' | '), out.filter(x => /^ERR/.test(x)).join(' | '));
}
console.log(bad ? `${bad} FAILED` : 'ALL OK'); await browser.close(); process.exit(bad ? 1 : 0);
