// 1.54.3 (owner, 2026-12-10): porters work the old way until Radio, then the dispatcher's way (with a notice);
// research picks itself unless switched to "I choose" in the tech tree (saved; the switch drawn in the tree's header).
// Usage: node r1543.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', 1); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${port}/?seed=7`); await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 180000 });
const E = s => p.evaluate(s => (0, eval)(s), s);
await E(`try{tutEnd()}catch(e){}`).catch(() => {});
const R = {};
const notes = () => E(`[...document.querySelectorAll('#notes .note')].map(n => n.innerText.replace(/\\s+/g,' ').slice(0,90))`);
// --- research: automatic from the start, no "choose" notice
await p.waitForTimeout(6000);
R.autoStart = await E(`({ manual: !!game.research.manual, cur: game.research.cur })`);
R.chooseNotice = (await notes()).some(t => /Choose your (first|next) research/.test(t));
// --- porters: the old way before Radio
R.oldBefore = await E(`porterOld()`);
await E(`for (const c of game.countries) if (c.alive) { c.res.wood += 400; c.res.stone += 400; }`);
await E(`(()=>{ const C = game.countries[0]; const S = game.buildings.find(b => b.type === 'settlement'); for (let k = 0; k < 6; k++) buyVehicle && 0; return 1 })()`);
const m0 = await E(`DISPATCH.moved || 0`);
await E(`game.speed = 4`).catch(() => {});
await p.waitForTimeout(15000);
R.oldJobs = await E(`game.cars.filter(v => v.job).length + '/' + game.cars.length`);
R.oldSpread = (await E(`DISPATCH.moved || 0`)) - m0;
// --- Radio: the switch and its notice
await E(`for (const t of ['bronze','writing','masonry','electricity']) game.research.done.add(t); completeTech('radio')`);
await p.waitForTimeout(1500);
R.oldAfter = await E(`porterOld()`);
R.radioNotice = (await notes()).find(t => /radio/i.test(t)) || null;
R.nextAuto = await E(`game.research.cur`);
await p.waitForTimeout(8000);
R.newJobs = await E(`game.cars.filter(v => v.job).length + '/' + game.cars.length`);
// --- the switch in the tech tree
await E(`openTechTree()`); await p.waitForTimeout(600);
R.switchOn = await E(`[...document.querySelectorAll('#tt-auto button')].map(b => b.textContent + (b.classList.contains('on') ? '*' : '')).join(' | ')`);
await p.screenshot({ path: '/tmp/ui/tt-auto.png' });
await p.click('#tt-auto button[data-m="manual"]'); await p.waitForTimeout(300);
R.afterClick = await E(`!!game.research.manual + ' ' + [...document.querySelectorAll('#tt-auto button')].map(b => b.classList.contains('on') ? 'on' : '-').join(',')`);
await E(`closeTechTree()`);
// manual: finishing the current one leaves nothing picked and asks
const cur = await E(`game.research.cur`);
await E(`game.research.q = []; completeTech(game.research.cur)`); await p.waitForTimeout(800);
R.manualAfter = await E(`game.research.cur`);
R.manualAsks = (await notes()).some(t => /Choose your next research/.test(t));
// saved and loaded
await E(`saveGame()`); const sv = await E(`JSON.parse(localStorage.getItem('game-trial-save-v2')).research.manual`).catch(e => 'err ' + e.message);
R.saved = sv;
// back to auto: it picks again within a tick
await E(`setResearchManual(false)`); await p.waitForTimeout(1500);
R.autoAgain = await E(`game.research.cur`);
R.finished = cur;
R.errors = errs;
console.log(JSON.stringify(R, null, 1));
await b.close();
