// v91: protectorates between the two human players in Rivals: an offer and its answer, mirrored in both games; the
// protectorate's tax reaches the ruler; a call for aid (wait / send / refuse); breaking free ends it in both. node r57rivprot.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const errs = [], bad = [];
const mk = async (url, tag) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); await p.goto(url); return p; };
const room = 'rp' + Date.now() % 100000;
const host = await mk(`http://localhost:8765/?mp=host&style=rivals&room=${room}&seed=4242&tr=bc`, 'H');
await host.evaluate(() => localStorage.clear());
const guest = await mk(`http://localhost:8765/?join=${room}&seed=4242&style=rivals&tr=bc`, 'G');
await guest.waitForTimeout(2500);
const run = async s => { for (let k = 0; k < s * 4; k++) { await host.evaluate(() => { for (let j = 0; j < 5; j++) (0, eval)('tickAll(0.05)'); }); await guest.evaluate(() => { for (let j = 0; j < 5; j++) (0, eval)('tickAll(0.05)'); }); await host.waitForTimeout(30); } };
const ok = (n, c, ...x) => { console.log((c ? 'ok   ' : 'FAIL ') + n, ...x.map(v => JSON.stringify(v))); if (!c) bad.push(n); };
await run(3);
await Promise.all([host, guest].map(p => p.evaluate(() => { try { (0, eval)('tutEnd()'); } catch (e) {} document.getElementById('notes').innerHTML = ''; })));
// the host, much stronger, offers protection
const sent = await host.evaluate(() => { const E = s => (0, eval)(s), G = window.__game, n = G.game.nations[G.MP.nid];
  const S = E('nearestSettlement')(G.activeCountry(), G.activeCountry().lx, G.activeCountry().ly); S.units = 500; n.units = 1; n.people = 10;
  G.MP.ui = true; E(`dipAction(game.nations[${G.MP.nid}], 'prot:offer:20:missile')`); return E('dipMsg'); });
ok('the host sends the offer', /sent/i.test(sent), sent);
await run(2);
const seen = await guest.evaluate(() => [...document.querySelectorAll('#notes .note')].map(e => e.innerText.replace(/\n/g, ' ')).find(t => /protectorate/i.test(t)) || '');
ok('the friend sees it', /protection/.test(seen), seen.slice(0, 120));
await guest.evaluate(() => { const b = [...document.querySelectorAll('#notes .note button')].find(b => b.textContent === 'Agree'); window.__game.MP.ui = true; b && b.click(); });
await run(2);
const both = [await host.evaluate(() => { const E = s => (0, eval)(s); const p = E(`protOf(${window.__game.MP.nid})`); return p && p.r; }), await guest.evaluate(() => { const E = s => (0, eval)(s); const p = E(`protOf('P')`); return p && p.r === window.__game.MP.nid && p.lim.missile && p.tax; })];
ok('both games hold the protectorate (host rules, the friend pays 20%, no missiles)', both[0] === 'P' && both[1] === 0.2, both);
// the tax
const w0 = await host.evaluate(() => { const C = window.__game.activeCountry(); C.res.wood = 0; return 0; });
await guest.evaluate(() => { const E = s => (0, eval)(s), g = window.__game.game; for (const c of g.countries) if (c.alive) { c.prod = { wood: 2 }; c.res.wood = 900; } E(`protOf('P').next = 0`); E('protStep()'); });   // (the step's own count of what was made would overwrite the test's)
await run(2);
const hw = await host.evaluate(() => Math.round(window.__game.activeCountry().res.wood));
ok('the friend\'s tax reaches the host', hw > w0, hw);
// a call for aid: the host is offered wait / send aid / refuse
await host.evaluate(() => { document.getElementById('notes').innerHTML = ''; });
await guest.evaluate(() => { const E = s => (0, eval)(s), G = window.__game; G.MP.ui = true; E(`dipAction(game.nations[${G.MP.nid}], 'prot:help')`); });
await run(2);
const btns = await host.evaluate(() => [...document.querySelectorAll('#notes .note.offer button')].map(b => b.textContent));
ok('the host is asked for aid: send, wait or refuse', btns.includes('Send aid…') && btns.includes('Wait') && btns.includes('Refuse'), btns);
await host.evaluate(() => { const b = [...document.querySelectorAll('#notes .note button')].find(b => b.textContent === 'Wait'); window.__game.MP.ui = true; b && b.click(); });
await run(2);
// the friend breaks free
await guest.evaluate(() => { const E = s => (0, eval)(s), G = window.__game; G.MP.ui = true; E(`dipAction(game.nations[${G.MP.nid}], 'prot:free')`); });
await run(2);
const after = [await host.evaluate(() => !!(0, eval)(`protOf(${window.__game.MP.nid})`)), await guest.evaluate(() => !!(0, eval)(`protOf('P')`))];
ok('breaking free ends it in both games', !after[0] && !after[1], after);
if (errs.length) { console.log(errs.slice(0, 5)); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
