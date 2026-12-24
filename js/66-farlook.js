'use strict';
// Game Trial · js/66-farlook.js · 2.0: light sails, the Interferometer (maps of worlds nobody has visited), the Deep-Space Observatory.
// Part 66 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====================================================================================================
// Owner (design "go" on techs.html, 2026-12-24). A sail only looks. The Interferometer needs one Array station on another world and looks
// at one star at a time, within 5,000 light years; the map it shows is the world's real map, and the place you mark there is where your
// starship lands. The Observatory listens for those who will come (js/67). (Every number is the AI's.)
// =====================================================================================================
const LOOK = { sails: 5, sail: { silicon: 10 }, sailWait: 60, beam: 10, sailPts: 0.04, luck: 0.18, reach: 5000, time: 180, lookPts: 0.06, obs: { iron: 100, silicon: 60, chips: 40 }, obsLoads: 4, obsT: 600, lastPic: 3600 };
const farKnown = id => (game.far && game.far.known && game.far.known[id]) || 0;   // 1: a sail has been there · 2: the Interferometer has looked at it
const researchGift = k => { const RS = game.research; if (!RS.cur) return 0; const n = techCost(RS.done, RS.cur) * k; RS.pts += n; return n; };
const laserOf = () => { let L = null; forWorlds(() => { for (const b of byType('laserarray')) if (!L && b.type === 'laserarray' && owner[b.i] && !underway(b)) L = { w: WORLD, b, C: countryAt(b.i) }; }); return L; };
const arrayOn = () => { let ok = false; for (const P of WORLDS) if (P.id && !asleep[P.id] && worldData[P.id] || P.id && P.id === WORLD) onWorld(P.id, () => { for (const b of byType('arraystation')) if (b.type === 'arraystation' && owner[b.i] && !underway(b)) { const C = countryAt(b.i); if (C && (C.sat ?? 1) >= 0.5) ok = ok || P.id; } }); return ok; };
function sailLaunch(star = -1) {                    // an order (MP_ORDERS)
  const F = far(), L = laserOf(); if (!visOn('lightsail') || !L) { toast('Light sails leave from a laser array: build one.'); return false; }
  if (F.sailAt != null && game.time - F.sailAt < LOOK.sailWait && game.time >= F.sailAt) { toast(`The lasers cool down: ${Math.ceil(LOOK.sailWait - game.time + F.sailAt)} seconds more.`); return false; }
  if (!L.C || (L.C.sat ?? 1) < 0.5) { toast('The laser array has too little power.'); return false; }
  const miss = missingFor(LOOK.sail, L.C); if (miss) { toast(`${L.C.short} is short of ${miss}`); return false; }
  const S = GAL.stars, to = star >= 0 ? [S[star]] : S.filter(s => !s.sol && !farKnown(s.id) && s.cls !== 'SMBH' && !(F.sails || []).some(q => q.to === s.id)).sort((a, b) => a.dist - b.dist).slice(0, LOOK.sails);
  if (!to.length || !to[0]) { toast('There is no star left to send them to.'); return false; }
  for (const r in LOOK.sail) L.C.res[r] -= LOOK.sail[r];
  F.sailAt = game.time; F.sails = F.sails || []; for (const s of to) F.sails.push({ to: s.id, t0: Math.round(game.time), T: starTime(s.dist) });
  L.b.beam = game.time; toast(star >= 0 ? `Twenty sails leave together for ${to[0].name}: ${Math.max(1, Math.round(starTime(to[0].dist) / 60))} min.` : `Twenty sails fan out to ${to.length} stars: ${to.map(s => s.name).join(', ')}.`); return true;
}
function lookStart(st) {                             // an order: the Interferometer turns to this star
  const F = far(), s = GAL.stars[st]; if (!visOn('interferometer') || !s) return false;
  if (!arrayOn()) { toast('It needs an Array station with power on another world.'); return false; }
  if (s.dist > LOOK.reach) { toast(`Too far: it sees ${fmtNum(LOOK.reach)} light years.`); return false; }
  if (F.look) { toast(`It is still looking at ${GAL.stars[F.look.st].name}: ${Math.ceil(LOOK.time - game.time + F.look.t0)} seconds more.`); return false; }
  F.look = { st, t0: game.time }; toast(`The telescopes turn to ${s.name}. In ${LOOK.time / 60} minutes its worlds come into focus.`); return true;
}
function farMark(k, i) { const F = far(); F.mark = F.mark || {}; F.mark[k] = i; toast('Marked: your starship will land there.'); return true; }   // an order
function farName(k, n) { const F = far(); n = String(n || '').replace(/[<>&"]/g, '').trim().slice(0, 24); if (!n) return false; F.names[k] = n; const [st, b, m] = k.split(',').map(Number), P = WORLDS.find(q => q.star && q.star.st === st && q.star.b === b && q.star.m === m); if (P) P.name = P.short = n; evLog('🔭', `A far world got its name: ${n}`); return true; }   // an order
function obsLoad(pad) {                              // an order: one load of mirrors goes up with the rocket on this pad
  const b = buildingAt(pad), C = b && countryAt(pad), F = far(); if (!b || b.type !== 'pad' || !owner[pad] || !C || !visOn('deepobs')) return false;
  F.obs = F.obs || { n: 0 }; if (F.obs.n >= LOOK.obsLoads) return false;
  if (rocketState(b) !== 'ready') { toast('It needs a fuelled one-way rocket on this pad.'); return false; }
  const miss = missingFor(LOOK.obs, C); if (miss) { toast(`${C.short} is short of ${miss}`); return false; }
  for (const r in LOOK.obs) C.res[r] -= LOOK.obs[r]; b.rocket = null; F.obs.n++; floatText(pad % W + 0.5, ((pad / W) | 0) - 1.5, 'Lift-off!', '#f2c14e');
  if (F.obs.n >= LOOK.obsLoads) { F.obs.t0 = game.time; notify('🔭 The mirrors are on their way', `The last of ${LOOK.obsLoads} loads is up. In ${LOOK.obsT / 60} minutes the mirrors are far enough out that the Sun itself becomes their lens.`); } else toast(`${F.obs.n} of ${LOOK.obsLoads} loads of mirrors are up.`);
  return true;
}
const obsOn = () => !!(game.far && game.far.obs && game.far.obs.t0 != null && game.time - game.far.obs.t0 >= LOOK.obsT);
function lookStep() {                                // once a second, with the home world (js/65 starStep)
  const F = game.far; if (!F) return; const t = game.time;
  if (F.sails && F.sails.length) { for (const q of F.sails) if (t - q.t0 >= q.T) { q.done = 1; sailThere(q.to); } if (F.sails.some(q => q.done)) F.sails = F.sails.filter(q => !q.done); }
  if (F.look && t - F.look.t0 >= LOOK.time) { const s = GAL.stars[F.look.st]; F.look = null; F.known = F.known || {}; const first = F.known[s.id] !== 2; F.known[s.id] = 2; GAL.genSys(s); if (first) researchGift(LOOK.lookPts); notify(`🔭 ${s.name} in focus`, `${s.sys.bodies.length ? 'Its worlds are no longer dots: tap one and choose "See its map". You can mark where to land.' : 'It has no worlds.'}`, [{ label: 'Show me', act: () => { GAL.showStar(s); GAL.flyTo(s, GAL.fitSystem(s)); } }]); evLog('🔭', `The Interferometer looked at the worlds of ${s.name}`); }
  if (F.obs && F.obs.t0 != null) { if (obsOn() && !F.obs.told) { F.obs.told = 1; notify('📡 The Deep-Space Observatory listens', 'Open the galaxy map: rings pulse where somebody is talking.'); evLog('📡', 'The Deep-Space Observatory began to listen'); } if (t - F.obs.t0 >= LOOK.obsT + LOOK.lastPic && !F.obs.pic) { F.obs.pic = 1; notify('🌌 Its last picture', 'Beyond the last star of our galaxy there is another sky.', [{ label: 'Look', cls: 'go', act: deepSky }]); evLog('🌌', 'The Observatory took a picture of the sky behind all skies'); } }
}
function sailThere(id) {
  const F = far(), s = GAL.stars[id]; F.known = F.known || {}; if (!F.known[id]) F.known[id] = 1; GAL.genSys(s); const n = s.sys.bodies.length, lucky = Math.random() < LOOK.luck, life = s.sys.bodies.some(b => b.life || b.moons.some(m => m.life)); researchGift(LOOK.sailPts * (lucky ? 3 : 1));
  const say2 = life ? 'One of them is green.' : lucky ? ['On the night side of one there was a light, for a moment.', 'Something regular lies on one of them: a wall, or a road.', 'The sail heard three short notes before it was gone.'][Math.floor(Math.random() * 3)] : n ? 'Rock, ice and silence.' : 'No worlds at all.';
  F.sailN = (F.sailN || 0) + 1; const T = `The sails fell past ${s.name}: ${n} world${n === 1 ? '' : 's'}. ${say2}`; if (life || lucky || F.sailN <= 2) notify('✨ A sail sends its picture', T, [{ label: 'Show me', act: () => { GAL.showStar(s); GAL.flyTo(s, GAL.fitSystem(s)); } }]); else toast(T); evLog('✨', T);
}
// ---------- on the cards ----------
function lookCardHtml(b) {                            // under starCardHtml: what the telescopes can add
  const s = b.star, F = game.far, k = farKnown(s.id); let t = '';
  if (k >= 2 && b.kind === 'rocky') t += '<br><button class="gbtn" data-far="map">🔭 See its map</button> <button class="gbtn" data-far="name">✎ Name it</button>';
  return t;
}
function lookStarHtml(st) {                           // on a star's card
  let t = ''; const F = game.far || {}; if (st.sol || st.cls === 'SMBH') return t;
  const sail = (F.sails || []).find(q => q.to === st.id);
  if (visOn('lightsail')) t += sail ? `<div class="gset">✨ Sails on their way: ${Math.max(1, Math.ceil((sail.T - game.time + sail.t0) / 60))} min.</div>` : farKnown(st.id) ? '' : '<div class="gset">✨ Nobody has been here. <button class="gbtn" data-star="sail">Send light sails</button></div>';
  if (visOn('interferometer')) t += F.look && F.look.st === st.id ? `<div class="gset">🔭 Coming into focus: ${Math.ceil(LOOK.time - game.time + F.look.t0)} s.</div>` : farKnown(st.id) >= 2 ? '' : st.dist <= LOOK.reach ? '<div class="gset"><button class="gbtn" data-star="look">🔭 Look closer</button></div>' : '';
  return t;
}
function lookStarBind(el, st) { for (const q of el.querySelectorAll('[data-star]')) q.onclick = () => { if (q.dataset.star === 'sail') sailLaunch(st.id); else lookStart(st.id); GAL.showStar(st); }; }
function lookCard(a, b) {
  GAL.close();                                       // (its card would cover the window)
  const k = starKeyOf(b), key = [k.st, k.b, k.m].join();
  if (a === 'name') { showModal(`<div class="md-title">Name this world</div><div class="md-body"><input id="farname" maxlength="24" value="${starName(b)}" style="width:100%;padding:10px;font:inherit;font-size:16px;border-radius:8px;border:1px solid #3a4658;background:#0e141d;color:inherit"></div>`, [{ label: 'Give it this name', cls: 'go', act: () => { if (farName(key, ($('farname') || {}).value) !== false) GAL.showBody(b); } }, { label: 'Cancel', act: () => {} }]); return; }
  if (a !== 'map') return;
  const P = starWorldOf(b) || starJoin(k); if (!P) return; const F = far(); if (!F.W.some(q => q.st === k.st && q.b === k.b && q.m === k.m)) F.W.push(k);
  const S = 460, was = asleep[P.id] || worldData[P.id] || P.id === WORLD, pic = document.createElement('canvas'); pic.width = pic.height = S;
  let site = -1; const R = DISK_R0 * P.shrink;
  onWorld(0, () => { genWorld(P.id); onWorld(P.id, () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data; for (let i = 0; i < N; i++) { if (biome[i] === VOID) continue; const q = tileColor(i), o = i * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; } g.putImageData(im, 0, 0); pic.getContext('2d').drawImage(c, W / 2 - R, H / 2 - R, 2 * R, 2 * R, 0, 0, S, S); }); site = F.mark && F.mark[P.id] != null ? F.mark[P.id] : starSite(P.id); if (!was) { worldData[P.id] = undefined; delete worldData[P.id]; } });
  showModal(`<div class="md-title">🔭 ${starName(b)}</div><div class="md-body"><div id="farmap" style="position:relative;width:min(100%,${S}px);aspect-ratio:1;margin:auto;border-radius:50%;overflow:hidden;filter:blur(18px);transition:filter 3.2s"></div><div style="margin-top:8px">${SORT_NAME[P.h.sort]}. ${say('Click', 'Tap')} the place where your starship should land.</div></div>`, [{ label: 'Close', cls: 'go', act: () => GAL.showBody(b) }]);
  const el = $('farmap'); if (!el) return; pic.style.cssText = 'width:100%;height:100%;display:block'; el.appendChild(pic); requestAnimationFrame(() => requestAnimationFrame(() => (el.style.filter = 'none')));
  const dot = document.createElement('div'); dot.style.cssText = 'position:absolute;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #10261a,0 0 12px #7bd389;pointer-events:none'; const put = i => { dot.style.left = ((i % W + 0.5 - W / 2 + R) / (2 * R) * 100) + '%'; dot.style.top = ((((i / W) | 0) + 0.5 - H / 2 + R) / (2 * R) * 100) + '%'; dot.hidden = false; }; el.appendChild(dot); if (site >= 0) put(site); else dot.hidden = true;
  el.onclick = e => { const r = el.getBoundingClientRect(), x = Math.floor(W / 2 - R + (e.clientX - r.left) / r.width * 2 * R), y = Math.floor(H / 2 - R + (e.clientY - r.top) / r.height * 2 * R); if (!inb(x, y)) return; const i = idx(x, y); put(i); farMark(P.id, i); };
}
// the sky behind all skies: its last picture
function deepSky() {
  const S = 640, c = document.createElement('canvas'); c.width = S; c.height = Math.round(S * 0.8); const g = c.getContext('2d'), r = mulberry32(SEED + 91); g.fillStyle = '#04050a'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 420; k++) {
    const x = r() * S, y = r() * c.height, d = Math.pow(r(), 3.2), s = 1.2 + d * 30, h = r() < 0.5 ? 24 + r() * 26 : 200 + r() * 40, a = r() * 6.283, sq = 0.25 + r() * 0.75; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, sq); g.globalCompositeOperation = 'lighter';
    const q = g.createRadialGradient(0, 0, 0, 0, 0, s); q.addColorStop(0, `hsla(${h},70%,88%,0.95)`); q.addColorStop(0.25, `hsla(${h},70%,66%,0.5)`); q.addColorStop(1, `hsla(${h},80%,45%,0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, s, 0, 6.283); g.fill();
    if (s > 9) { g.strokeStyle = `hsla(${h + 170},70%,80%,0.32)`; g.lineWidth = s * 0.12; for (const f of [0, Math.PI]) { g.beginPath(); for (let u = 0; u < 26; u++) { const w = s * 0.14 + u / 26 * s * 0.85, b = f + u * 0.17; g.lineTo(Math.cos(b) * w, Math.sin(b) * w); } g.stroke(); } } g.restore();
  }
  showModal('<div class="md-title">The sky behind all skies</div><div class="md-body"><div id="deepsky"></div><div style="margin-top:8px">Every smudge is a galaxy like ours, with its own hundred billion suns. The light left them before there were people.</div></div>', [{ label: 'Close', act: () => {} }]);
  c.style.cssText = 'width:100%;border-radius:10px;display:block'; const el = $('deepsky'); if (el) el.appendChild(c);
}
// ---------- on the galaxy map, and the beam on the ground ----------
function lookDraw(z, starXY, stars) {                 // sails, the star being looked at, the four pulsars
  const at = id => toScreen(...starXY(stars[id])), t = game.time, F = game.far || {}, [hx, hy] = at(0);
  for (const q of F.sails || []) { const [x, y] = at(q.to), u = clamp((t - q.t0) / q.T, 0, 1); ctx.strokeStyle = 'rgba(190,140,255,0.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y); ctx.stroke(); for (let k = 0; k < 4; k++) { const v = u - k * 0.006, a = Math.sin(k * 4 + q.to) * 4; ctx.fillStyle = `rgba(225,205,255,${0.9 - k * 0.2})`; ctx.fillRect(lerp(hx, x, v) + a - 1, lerp(hy, y, v) + Math.cos(k * 5) * 3 - 1, 2, 2); } }
  if (F.look) { const [x, y] = at(F.look.st), u = (t - F.look.t0) / LOOK.time; ctx.strokeStyle = '#c9a0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, -1.57, -1.57 + u * 6.283); ctx.stroke(); }
  if (visOn('pulsar')) { const L = lookDraw.p || (lookDraw.p = stars.filter(s => s.cls === 'NS').sort((a, b) => a.dist - b.dist).slice(0, 4)); L.forEach((s, k) => { const [x, y] = at(s.id), on = Math.max(0, Math.sin(t * (3 + k * 1.7) + k)) ** 6; ctx.strokeStyle = 'rgba(120,220,255,0.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = `rgba(160,235,255,${0.25 + 0.75 * on})`; ctx.beginPath(); ctx.arc(x, y, 2 + on * 3, 0, 6.283); ctx.fill(); }); }
  if (typeof signalDraw === 'function') signalDraw(z, at, stars);
}
function drawBeam(z) {                                // the violet beam everyone on the map can see
  for (const b of byType('laserarray')) { if (b.beam == null || game.time - b.beam > LOOK.beam || game.time < b.beam) continue; const [x, y] = toScreen(b.i % W + 0.5, ((b.i / W) | 0) + 0.3), u = (game.time - b.beam) / LOOK.beam, a = Math.sin(Math.min(1, u * 6) * 1.57) * (1 - Math.max(0, u - 0.85) / 0.15), w = Math.max(2, z * 0.35); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [k, c] of [[4, 'rgba(150,80,255,0.12)'], [2, 'rgba(180,120,255,0.3)'], [0.7, 'rgba(240,225,255,0.95)']]) { const g = ctx.createLinearGradient(0, y, 0, -40); g.addColorStop(0, c); g.addColorStop(1, 'rgba(160,100,255,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - w * k / 2, -40, w * k, y + 40); } ctx.restore(); }
}
function lookBtns(b, C, lines, btns) {                 // the cards of the laser array, the Array station and the launch pad
  if (b.type === 'laserarray' && !underway(b)) { const F = game.far || {}, left = F.sailAt != null ? LOOK.sailWait - game.time + F.sailAt : 0; lines.push(`Sails under way: <b>${(F.sails || []).length}</b>. Stars seen by them: <b>${Object.keys(F.known || {}).length}</b>. To send them to one star, tap it on the galaxy map.`); btns.push({ label: left > 0 ? `Launch in ${Math.ceil(left)} s` : `Launch light sails · ${costText(LOOK.sail)}`, cls: left > 0 ? '' : 'go', off: left > 0, act: () => { sailLaunch(-1); refreshCard(true); } }); }
  if (b.type === 'arraystation' && !underway(b)) lines.push((C.sat ?? 1) >= 0.5 ? '<span class="g">Linked with your telescope at home: two worlds that see as one.</span> On the galaxy map, tap a star within 5,000 light years and choose Look closer.' : '<span class="a">Too little power: it needs 15 MW.</span>');
  if (b.type === 'pad' && visOn('deepobs') && !WORLD) { const n = (game.far && game.far.obs && game.far.obs.n) || 0; if (n < LOOK.obsLoads) btns.push({ label: `Deep-Space Observatory: load ${n + 1} of ${LOOK.obsLoads} · ${costText(LOOK.obs)}`, off: rocketState(b) !== 'ready', act: () => { obsLoad(b.i); refreshCard(true); } }); }
}
