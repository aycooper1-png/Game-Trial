// 2.0: every alien arrival plays its film inside the packed game and then opens the visitor's window; the Vel'Shari and the Kraal play theirs.   node tests/r2films.mjs
import { chromium, CHROME } from './pw.mjs';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); let errs = []; p.on('pageerror', e => errs.push(e.message + (e.stack || '').slice(0, 200))); p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
await p.goto(`http://localhost:${process.env.PORT || 8765}/?seed=42`); await p.waitForFunction(() => !document.getElementById('loading')); const E = s => p.evaluate(s => (0, eval)(s), s);
await E("try{tutEnd()}catch(e){};game.obj=null;noSave=true;0"); await p.waitForFunction(() => !(0, eval)('CUT.on'), null, { timeout: 60000 }).catch(() => {});
for (const id of ['stone', 'bloom', 'skaari', 'myco', 'lumen', 'rem', 'choir', 'arb', 'thal', 'arch', 'lev', 'maw']) {
  errs = []; await E(`game.visits=null;visitSign('${id}');visitArrive('${id}');0`); let ok = false, r = null;
  for (let k = 0; k < 40 && !ok; k++) { await p.waitForTimeout(500); r = await E("(()=>{const v=typeof FILM!=='undefined'&&FILM.v;return [CUT.on,CUT.id,v?v.currentTime:0,v&&v.currentSrc?v.currentSrc.split('/').pop():'',v&&v.error?v.error.code:0]})()"); ok = r[0] && r[1] === id && r[2] > 0.5 && r[3].startsWith(id); }
  let win = false; for (let k = 0; k < 160 && ok && !win; k++) { await p.waitForTimeout(500); win = await E(`!CUT.on && !!document.querySelector('.vs-pic') && document.querySelector('.vs-pic').style.backgroundImage.includes('${id}')`); }
  await E("closeModal();0"); if (!ok || !win || errs.length) bad++; console.log(ok && win && !errs.length ? 'ok  ' : 'FAIL', id, JSON.stringify(r), 'window after', win, errs.slice(0, 2).join(' | '));
}
for (const id of ['velshari', 'kraal']) { errs = []; await E(`cutPlay('${id}');0`); await p.waitForTimeout(4000); const on = await E(`CUT.on&&CUT.id==='${id}'`); let end = false; for (let k = 0; k < 240 && !end; k++) { await p.waitForTimeout(500); end = await E('!CUT.on'); } if (!on || !end || errs.length) bad++; console.log(on && end && !errs.length ? 'ok  ' : 'FAIL', id, on, end, errs.slice(0, 2).join(' | ')); await E("try{closeModal()}catch(e){};0"); }
console.log(bad ? `${bad} FAILED` : 'ALL OK'); await b.close(); process.exit(bad ? 1 : 0);
