// 1.55: the Command menu (Expedition, Strike, one Send per tap row), the ☰ menu with Next domain and ⌂ in the map's
// corner, a tap on a nation at war (Attack / Talk, then taps attack during the battle), a tap on the haze (explorers),
// Strike's choice. Owner's game at phone size, plus a new game for the haze. Shots to /tmp/ui/m155-*.png
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const raw = fs.readFileSync(new URL('./fixtures/owner-dec06.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const R = {};
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  await ctx.addInitScript(sv => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('game-trial-save-v2', sv); localStorage.setItem('gt-seen-update', '9.9'); } }, v);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
  const E = s => p.evaluate(s => (0, eval)(s), s);
  await E(`try{tutEnd()}catch(e){}; try{window.__game.stopSaving()}catch(e){}; try{toggleCmdMenu(false)}catch(e){}`);
  await p.addStyleTag({ content: '#notes{display:none!important} #toast{display:none!important}' }); await p.waitForTimeout(2500);
  await p.screenshot({ path: '/tmp/ui/m155-map.png' });
  R.mapnav = await E(`[...document.querySelectorAll('#mapnav button')].filter(b=>!b.hidden).map(b=>b.textContent)`);
  await E('toggleCmdMenu(true)'); await p.waitForTimeout(500);
  R.cmdButtons = await E(`[...document.querySelectorAll('#cmdmenu button')].filter(b=>b.offsetParent).map(b=>b.innerText.replace(/\\s+/g,' '))`);
  R.cmdSub = await E(`document.getElementById('cm-sub').textContent`);
  R.sendN = await E(`document.getElementById('send-n').textContent`);
  await p.screenshot({ path: '/tmp/ui/m155-cmd.png' });
  await E(`document.querySelector('#pct-buttons [data-p="50"]').click()`); R.pcts = await E('[game.sendPct, game.troopPct]');
  await E('toggleCmdMenu(false)');
  await p.click('#mapnav [data-act="gmenu"]'); await p.waitForTimeout(400);
  R.gmenu = await E(`[...document.querySelectorAll('#gmenu .gm-grid button')].map(b=>b.textContent)`);
  await p.screenshot({ path: '/tmp/ui/m155-gmenu.png' });
  await p.click('#gmenu [data-act="gmclose"]'); await p.waitForTimeout(200);
  R.gmenuClosed = !(await E(`document.getElementById('gmenu').classList.contains('show')`));
  // Next domain
  R.noNextButton = !(await E(`!!document.querySelector('#mapnav [data-act="next"]')`));   // (1.55.1: removed, owner)
  // a nation at war: the choice where you tap
  const spot = await E(`(()=>{ const n = game.nations.find(n=>n.alive&&n.hostile&&isKnown(n)); if(!n) return null; for (let i=0;i<N;i++) if (aiOf[i]===n.id+1 && owner[i]===0) { return {n:n.id, x:i%W, y:(i/W)|0}; } return null })()`).catch(e => 'err ' + e.message);
  R.enemy = spot;
  if (spot && spot.x != null) {
    await E(`(()=>{ const t = { i: idx(${spot.x}, ${spot.y}), x: ${spot.x}, y: ${spot.y} }; mouse.x = 200; mouse.y = 420; commandClick(t); })()`);
    await p.waitForTimeout(400);
    R.choice = await E(`document.getElementById('tapchoice') && document.getElementById('tapchoice').innerText.replace(/\\s+/g,' ')`);
    await p.screenshot({ path: '/tmp/ui/m155-choice.png' });
    const at0 = await E('game.attacks.length');
    await p.click('#tapchoice [data-a="attack"]'); await p.waitForTimeout(400);
    R.battle = await E('game.battle && game.battle.n'); R.attackToast = await E(`document.getElementById('toast').textContent`); R.attacksAfter1 = [at0, await E('game.attacks.length + (document.getElementById("modal").classList.contains("show") ? " +modal" : "")')];
    await E(`closeModal && document.getElementById('modal').classList.contains('show') && closeModal()`).catch(() => {});
    await E(`(()=>{ const t = { i: idx(${spot.x}, ${spot.y}), x: ${spot.x}, y: ${spot.y} }; commandClick(t); })()`); await p.waitForTimeout(300);
    R.secondTapNoChoice = !(await E(`!!document.getElementById('tapchoice')`));
  }
  // Strike
  await E('toggleCmdMenu(true)'); await p.waitForTimeout(300);
  R.strikeShown = await E(`!document.getElementById('btn-strike').hidden`);
  if (R.strikeShown) { await p.click('#btn-strike'); await p.waitForTimeout(400); R.strike = await E(`document.getElementById('modal').classList.contains('show') ? document.getElementById('modal').innerText.replace(/\\s+/g,' ').slice(0,200) : 'aiming:' + game.aiming + ' bombing:' + bombing + ' silos:' + silosOf().length`); }
  R.errs = errs; await ctx.close();
}
{ // a new game: tapping the haze sends explorers (1.60: there is no haze any more: hazeSpot should be null)
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?seed=11`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
  const E = s => p.evaluate(s => (0, eval)(s), s);
  await E(`try{tutEnd()}catch(e){}`); await p.waitForTimeout(1500);
  const h = await E(`(()=>{ const C = game.countries[0]; const cx = C.cx|0 || 0; for (let r = 20; r < 90; r++) for (let a = 0; a < 6.28; a += 0.2) { const x = Math.round((C.lx||C.x||W/2) + Math.cos(a)*r), y = Math.round((C.ly||C.y||H/2) + Math.sin(a)*r); if (!inb(x,y)) continue; const i = idx(x,y); if (!owner[i] && !explored(i) && biome[i] !== OCEAN && biome[i] !== VOID) return {x,y}; } return null })()`).catch(e => 'err ' + e.message);
  R.hazeSpot = h;
  if (h && h.x != null) { const n0 = await E('(game.explorers||[]).length'); await E(`commandClick({ i: idx(${h.x}, ${h.y}), x: ${h.x}, y: ${h.y} })`); R.explorers = [n0, await E('(game.explorers||[]).length')]; }
  R.errs2 = errs; await ctx.close();
}
console.log(JSON.stringify(R, null, 1));
await b.close();
