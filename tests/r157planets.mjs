// 1.57: planets nobody is looking at. (1) Their pictures are put away and painted again on arrival: the Moon and Aries
// drawn after the new code's lazy painting look the same as the published code's (old server on 8766). (2) Unwatched
// planets run in jumps: after 60 s of play the colonies on them carry on (people, stocks close to the old code's).
// Usage: node r157planets.mjs [fixture=fixtures/owner-lag.txt]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const fx = process.argv[2] || 'fixtures/owner-lag.txt';
const raw = fs.readFileSync(fx, 'utf8').trim();
const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : raw;
const seed = JSON.parse(v).seed;
async function run(port, sa = 12345) {
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(SA => {
    let a = SA; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    if (sessionStorage.getItem('eq-norf')) window.requestAnimationFrame = () => 0;
    sessionStorage.setItem('gt-fresh', '1');
  }, sa);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
  const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
  await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
  await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); localStorage.setItem('gt-seen-update', '9.9'); sessionStorage.setItem('eq-norf', '1'); }, v);
  await page.reload(); await load();
  if (process.env.JP) await page.evaluate(j => { window.__JP = j; }, process.env.JP);
  const out = await page.evaluate(() => {
    const E = s => (0, eval)(s); E('noSave = true'); E('tutEnd()');
    if (window.__JP && E('typeof JUMP') !== 'undefined') E(window.__JP);
    const r = { shots: {} };
    const shot = () => { E('render()'); const c = document.querySelector('canvas'); return c.toDataURL('image/png'); };
    for (const w of [1, 2, 0, 1]) { E(`viewWorld(${w})`); E('cam.zoom = 1.2'); const C = E('activeCountry()'); if (C) { E(`cam.x = ${C.lx}; cam.y = ${C.ly}`); } r.shots[w + '_' + Object.keys(r.shots).length] = shot(); }
    E('viewWorld(0)');
    for (let k = 0; k < 1200; k++) E('tickAll(0.05)');
    r.worlds = E(`WORLDS.map(P => { const cs = P.id === WORLD ? game.countries : worldData[P.id] ? worldData[P.id].g.countries : []; return cs.filter(c => c.alive).map(c => ({ people: Math.round(c.people), wheat: Math.round(c.res.wheat || 0), iron: Math.round(c.res.iron || 0), stone: Math.round(c.res.stone || 0) })); })`);
    if (E('typeof picsOff') !== 'undefined') r.picsAway = E('WORLDS.map(P => P.id === WORLD ? picsOff : worldData[P.id] ? !!worldData[P.id].picsOff : null)');
    return r;
  }).catch(e => ({ err: String(e) }));
  out.errs = errs;
  await browser.close();
  return out;
}
const [A, B] = [await run(8766), await run(8765)];
if (process.env.NOISE) { const C = await run(8766, 777), D = await run(8766, 4242); console.log('old seed 777', JSON.stringify(C.worlds)); console.log('old seed 4242', JSON.stringify(D.worlds)); }
const { PNG } = await import('pngjs').catch(() => ({ PNG: null }));
console.log('old worlds', JSON.stringify(A.worlds), A.errs, A.err || '');
console.log('new worlds', JSON.stringify(B.worlds), B.errs, 'pictures away', JSON.stringify(B.picsAway));
for (const k in B.shots) {
  if (!A.shots || !A.shots[k]) { console.log(k, 'no old shot'); continue; }
  fs.writeFileSync(`/tmp/r157-${k}-old.png`, Buffer.from(A.shots[k].split(',')[1], 'base64'));
  fs.writeFileSync(`/tmp/r157-${k}-new.png`, Buffer.from(B.shots[k].split(',')[1], 'base64'));
  console.log(k, A.shots[k] === B.shots[k] ? 'SAME PICTURE' : 'differs (see /tmp/r157-' + k + '-*.png)');
}
