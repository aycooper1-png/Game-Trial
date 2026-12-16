// 1.68: the hydrogen bomb (owner, 2026-12-15). In the War lab: Thermonuclear Weapons after Nuclear Weapons and Computing;
// a hydrogen bomb from a silo reaches 35 tiles (a nuke 11), burns out the whole blast and kills far more; it counts as one
// nuke for the aliens and three on how you play; the Strike menu offers it for silos and bombers; a bomber and an
// interplanetary missile carry it too; pictures of the blast. Usage: node r168hbomb.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await p.goto(`http://localhost:${port}/?lab=war&seed=4242`);
await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const r = await p.evaluate(() => (0, eval)(`(() => { const r = {};
  const T = CFG.techs.find(t => t.id === 'hbomb'); r.req = T && T.req; r.has = game.research.done.has('hbomb');
  const n = game.nations.filter(m => m.alive && m.hostile)[0];
  // a silo of ours, ready
  const C = activeCountry(); C.res.uranium = 5000; C.res.iron = 5000; C.res.oil = 5000; C.res.chips = 500;
  let s = byType('silo').find(q => q.type === 'silo' && owner[q.i]);
  if (!s) { debugOn(); const i = (() => { for (let rr = 4; rr < 30; rr++) for (let dx = -rr; dx <= rr; dx++) for (const dy of [-rr, rr]) { const t = idx(Math.floor(C.lx) + dx, Math.floor(C.ly) + dy); if (!canBuild(t, 'silo') && countryAt(t) === C) return t; } return -1; })(); tryBuild(i, 'silo'); debugOff(); s = buildingAt(i); s.site = null; s.ready = 0; delete s.need; }
  r.silo = !!s;
  const place = type => { debugOn(); for (let rr = 6; rr < 40; rr++) for (let dx = -rr; dx <= rr; dx++) for (const dy of [-rr, rr]) { const t = idx(Math.floor(C.lx) + dx, Math.floor(C.ly) + dy); if (!canBuild(t, type) && countryAt(t) === C) { tryBuild(t, type); debugOff(); const q = buildingAt(t); q.site = null; delete q.need; return q; } } debugOff(); };
  if (!byType('airport').some(q => q.type === 'airport' && owner[q.i])) place('airport');
  // the strike menu
  strikeChoice(); r.menu = [...document.querySelectorAll('#modal button, .md-btns button')].map(x => x.textContent).join(' | '); closeModal && closeModal();
  // a nation's land far from ours to aim at: its centre
  const tx = Math.floor(n.lx), ty = Math.floor(n.ly);
  const tiles0 = n.tiles, people0 = n.people, st0 = { ...(game.style || {}) }, ag0 = aggression();
  setWarhead('hbomb'); r.cost = { ...CFG.hbomb.cost };
  const u0 = C.res.uranium;
  explode(tx + 0.5, ty + 0.5, { w: 'missile', nuke: 'h', ai: -1, at: game.time });
  r.paid = 0;
  r.lostTiles = tiles0 - n.tiles; r.peopleLeft = n.people / Math.max(1, people0);
  r.blastR = game.blasts[game.blasts.length - 1].R; r.hb = !!game.blasts[game.blasts.length - 1].hb;
  r.nukes = (game.style.nukes || 0) - (st0.nukes || 0); r.hnukes = (game.style.hnukes || 0) - (st0.hnukes || 0); r.ag = aggression() - ag0;
  // compare: a plain nuke burns out far less
  const m2 = game.nations.filter(m => m.alive && m !== n && m.tiles > 300)[0], t2 = m2 ? m2.tiles : 0;
  if (m2) explode(Math.floor(m2.lx) + 0.5, Math.floor(m2.ly) + 0.5, { w: 'missile', nuke: true, ai: -1, at: game.time });
  r.nukeLost = m2 ? t2 - m2.tiles : -1;
  // a silo launch pays the hydrogen price
  game.research.done.add('hbomb'); s.ready = 0; const ur = C.res.uranium; setWarhead('hbomb');
  const fx = s.i % W + 20, fy = (s.i / W) | 0;
  r.inRange = pickWeapon(fx, fy).inR.length;
  fireMissile(fx, fy); r.siloPaid = ur - C.res.uranium; r.flying = game.missiles.some(m => m.nuke === 'h');
  // a bomber with the hydrogen warhead
  const nb = game.bombers.length; C.res.cobalt = 500; setWarhead('hbomb'); sendBomber(s.i % W + 25, (s.i / W) | 0);
  r.bomber = game.bombers.length === nb + 1 && !!game.bombers[game.bombers.length - 1].hb;
  // a blast to look at, over our own camera
  strikeChoice(); r.menu = [...document.querySelectorAll('#modal button, .md-btns button')].map(x => x.textContent).join(' | '); closeModal && closeModal();
  game.blasts = []; game.missiles = []; game.bombers = [];
  cam.x = tx + 0.5; cam.y = ty + 0.5; cam.zoom = 3;
  explode(tx + 0.5, ty + 0.5, { w: 'missile', nuke: 'h', ai: -1, at: game.time });
  return r; })()`));
console.log(JSON.stringify(r));
ok(r.req && r.req.includes('nukes') && r.req.includes('computing'), 'Thermonuclear Weapons comes after Nuclear Weapons and Computing', r.req);
ok(r.silo && /Hydrogen bomb/.test(r.menu) && /Hydrogen bomber/.test(r.menu), 'the Strike menu offers the hydrogen bomb and the hydrogen bomber', r.menu);
ok(r.blastR === 35 && r.hb, 'its blast reaches 35 tiles (a nuke 11)', r.blastR);
ok(r.lostTiles > 0 && r.lostTiles > 3 * Math.max(1, r.nukeLost), 'it burns out far more land than a nuke', [r.lostTiles, r.nukeLost]);
ok(r.peopleLeft < 0.5, 'it kills far more', r.peopleLeft);
ok(r.nukes === 1 && r.hnukes === 1 && r.ag === 9, 'one nuke for the aliens, three on how you play', [r.nukes, r.hnukes, r.ag]);
ok(r.inRange > 0 && r.siloPaid === 60 && r.flying, 'a silo launch pays the hydrogen price and flies', [r.inRange, r.siloPaid, r.flying]);
ok(r.bomber, 'a bomber carries a hydrogen bomb when that warhead is chosen');
const shots = [];
for (const [k, at] of [['flash', 0.02], ['fireball', 0.12], ['cloud', 0.4], ['late', 0.75]]) {
  await p.evaluate(at => (0, eval)(`game.blasts.forEach(b => b.t = ${at}); window.__freeze = 1`), at);
  await p.evaluate(() => (0, eval)('game.paused = true; document.querySelectorAll(".toast,#toasts,.note").forEach(e => e.style.display = "none")'));
  await p.waitForTimeout(250);
  await p.evaluate(at => (0, eval)(`game.blasts.forEach(b => b.t = ${at})`), at);
  await p.waitForTimeout(120);
  await p.screenshot({ path: `/tmp/hb_${k}.png` }); shots.push(k);
}
ok(!errs.length, 'no errors', errs.slice(0, 3));
await b.close();
console.log(bad ? `${bad} FAILED` : 'ALL OK');
process.exit(bad ? 1 : 0);
