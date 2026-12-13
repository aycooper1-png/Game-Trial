// v93: surrender between the two human players in Rivals: the friend offers its surrender (gold, a strip of its border,
// becoming a tributary); the host accepts; the gold and the land reach the host, the tribute is paid. Then the friend
// surrenders completely and the host annexes one of its territories. node r59rivsurr.mjs
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
await ctx.addInitScript(() => { try { if (!localStorage.getItem('gt-seen-update')) localStorage.setItem('gt-seen-update', '9.9'); } catch (e) {} });
const errs = [], bad = [];
const mk = async (url, tag) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); await p.goto(url); return p; };
const room = 'rs' + Date.now() % 100000;
const host = await mk(`http://localhost:8765/?mp=host&style=rivals&room=${room}&seed=4242&tr=bc`, 'H');
await host.evaluate(() => { localStorage.clear(); localStorage.setItem('gt-seen-update', '9.9'); });   // (1.62: no "Updated to version" notice in the way of the ones this test reads)
const guest = await mk(`http://localhost:8765/?join=${room}&seed=4242&style=rivals&tr=bc`, 'G');
await guest.waitForTimeout(2500);
const run = async s => { for (let k = 0; k < s * 4; k++) { await host.evaluate(() => { for (let j = 0; j < 5; j++) (0, eval)('tickAll(0.05)'); }); await guest.evaluate(() => { for (let j = 0; j < 5; j++) (0, eval)('tickAll(0.05)'); }); await host.waitForTimeout(30); } };
const ok = (n, c, ...x) => { console.log((c ? 'ok   ' : 'FAIL ') + n, ...x.map(v => JSON.stringify(v))); if (!c) bad.push(n); };
await run(3);
await Promise.all([host, guest].map(p => p.evaluate(() => { try { (0, eval)('tutEnd()'); } catch (e) {} document.getElementById('notes').innerHTML = ''; })));
const mine = p => p.evaluate(() => window.__game.game.countries.reduce((a, c) => a + (c.alive ? c.tiles : 0), 0));
// at war
await host.evaluate(() => { const G = window.__game; G.MP.ui = true; (0, eval)(`setWar('P', ${G.MP.nid}, true)`); });
await run(3);
const atWar = await guest.evaluate(() => !!window.__game.game.nations[window.__game.MP.nid].hostile);
ok('both at war (set up)', atWar);
// the friend offers: 100 gold, 20 tiles along the border, a tributary at 5 gold a minute
const [h0, g0] = [await mine(host), await mine(guest)];
const hg0 = await host.evaluate(() => Math.round(window.__game.activeCountry().res.gold));
const sent = await guest.evaluate(() => { const E = s => (0, eval)(s), G = window.__game; G.activeCountry().res.gold = 500; G.MP.ui = true;
  E(`dipAction(game.nations[${G.MP.nid}], 'sv:' + JSON.stringify({ dir: 'give', T: { res: { gold: 100 }, land: 20, sub: 'tributary', amt: 5 } }))`); return E('dipMsg'); });
ok('the friend sends its surrender', /Sent/i.test(sent), sent);
await run(2);
const seen = await host.evaluate(() => [...document.querySelectorAll('#notes .note')].map(e => e.innerText.replace(/\n/g, ' ')).find(t => /surrender/i.test(t)) || '');
ok('the host sees it, with what is offered', /offers its surrender/.test(seen) && /tributary/.test(seen), seen.slice(0, 160));
await host.evaluate(() => { const b = [...document.querySelectorAll('#notes .note button')].find(b => b.textContent === 'Accept'); window.__game.MP.ui = true; b && b.click(); });
await run(4);
const [h1, g1] = [await mine(host), await mine(guest)];
const hg1 = await host.evaluate(() => Math.round(window.__game.activeCountry().res.gold));
ok('the gold reaches the host', hg1 >= hg0 + 100, hg0, hg1);
ok('20 tiles of the friend\'s border are the host\'s now, in both games', h1 === h0 + 20 && g1 === g0 - 20, [h0, h1, g0, g1]);
const peace = [await host.evaluate(() => !window.__game.game.nations[window.__game.MP.nid].hostile), await guest.evaluate(() => !window.__game.game.nations[window.__game.MP.nid].hostile)];
ok('peace in both games', peace[0] && peace[1], peace);
const tribs = [await host.evaluate(() => { const t = (0, eval)(`tribOf(${window.__game.MP.nid}, 'P')`); return t && t.amt; }), await guest.evaluate(() => { const t = (0, eval)(`tribOf('P', ${window.__game.MP.nid})`); return t && t.amt; })];
ok('both games hold the tributary (5 gold a minute)', tribs[0] === 5 && tribs[1] === 5, tribs);
const hg2 = await host.evaluate(() => Math.round(window.__game.activeCountry().res.gold));
await guest.evaluate(() => (0, eval)(`tribOf('P', ${window.__game.MP.nid}).next = 0; tribStep()`));
await run(2);
const hg3 = await host.evaluate(() => Math.round(window.__game.activeCountry().res.gold));
ok('the tribute is paid to the host', hg3 >= hg2 + 5, hg2, hg3);
// the friend stops paying: the host is asked whether to go to war
await host.evaluate(() => { document.getElementById('notes').innerHTML = ''; });
await guest.evaluate(() => { const G = window.__game; G.MP.ui = true; (0, eval)(`dipAction(game.nations[${G.MP.nid}], 'trib:stop')`); });
await run(2);
const ask = await host.evaluate(() => [...document.querySelectorAll('#notes .note')].map(e => e.innerText).find(t => /refuses to pay/.test(t)) || '');
ok('the friend stops paying: the host is asked about war', /Declare war/.test(ask), ask.slice(0, 100));
// total surrender: the host annexes the friend's territory
await host.evaluate(() => { document.getElementById('notes').innerHTML = ''; const G = window.__game; G.MP.ui = true; (0, eval)(`setWar('P', ${G.MP.nid}, true)`); });
await run(3);
await guest.evaluate(() => { const G = window.__game; G.MP.ui = true; (0, eval)(`dipAction(game.nations[${G.MP.nid}], 'sv:' + JSON.stringify({ dir: 'give', T: { total: true } }))`); });
await run(2);
await host.evaluate(() => { const b = [...document.querySelectorAll('#notes .note button')].find(b => b.textContent === 'Accept'); window.__game.MP.ui = true; b && b.click(); });
await run(1);
const pick = await host.evaluate(() => document.getElementById('md-text').innerText);
ok('the host chooses what becomes of them, territory by territory', /surrenders completely/.test(pick) && /tiles/.test(pick), pick.slice(0, 160));
await host.evaluate(() => { const b = [...document.querySelectorAll('#md-btns button')].find(b => /Annex/.test(b.textContent)); window.__game.MP.ui = true; b && b.click(); });
await run(6);
const [h2, g2] = [await mine(host), await mine(guest)];
ok('annexed: the friend\'s land is the host\'s', g2 === 0 && h2 >= h1 + g1 - 5, [h1, h2, g1, g2]);
const over = await guest.evaluate(() => [window.__game.game.over, document.getElementById('md-text').innerText.slice(0, 80)]);
ok('the friend has lost: the banner', over[0] === true && /fallen/.test(over[1]), over);
if (errs.length) { console.log(errs.slice(0, 5)); bad.push(...errs); }
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : 'ALL OK'); await browser.close();
