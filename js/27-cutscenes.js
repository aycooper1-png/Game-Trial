'use strict';
// Game Trial · js/27-cutscenes.js · Cutscenes (creative mode, the kings, aliens, galaxy, the opening) and the alien encounters' scenes.
// Part 27 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- cutscenes: short scenes drawn in the game's own style, with text ----------
// The camera moves over the real world (the game draws itself as usual); everything else (shockwaves, kings, alien
// ships, the galaxy, text) is drawn on a canvas of its own laid over the game (#cut). While a scene plays the game is
// paused, the buttons and bars are hidden and taps do nothing. Each scene is a list of timed parts in CUT_SCENES; a
// part is a function of its own time. Round 25: shown first as previews only (address ?cutscene=<name>), changing
// nothing in the game; the triggers (creative mode) come once the owner approves them.
// =====================================================================================================
const CUT = { on: false, id: '', t: 0, v0: null, S: null, cover: false, done: null };
const cutCv = document.createElement('canvas');
cutCv.id = 'cut';
const cutG = cutCv.getContext('2d');
const cE = t => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);   // ease in-out
const c01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
const cLerp = (a, b, e) => a + (b - a) * e;
// the camera between two views (zoom changes evenly in steps of scale, like the game's own camera moves)
function cutCam(a, b, e) { cam.x = cLerp(a.x, b.x, e); cam.y = cLerp(a.y, b.y, e); cam.zoom = a.zoom * Math.pow(b.zoom / a.zoom, e); }
// the zoom at which the whole planet fits the screen (k > 1 leaves more space round it)
const cutPlanetZoom = (k = 1) => Math.min(cw, ch) / (2 * DISK.R * 1.12 * k);
const cutPlanet = k => ({ x: DISK.cx, y: DISK.cy, zoom: cutPlanetZoom(k) });
// the player's main territory (the one with the most people on the world in hand) and its name
function cutMain() {
  const L = game.countries.filter(c => c.alive && c.tiles > 0);
  const C = L.sort((p, q) => q.people - p.people)[0] || activeCountry();
  return { C, x: C ? C.lx : DISK.cx, y: C ? C.ly : DISK.cy, name: C ? C.short : 'Stranger' };
}
// the rivals still standing (their colours and names, for the kings)
function cutRivals() {
  const L = game.nations.filter(n => n.alive && n.tiles > 0).map(n => ({ hex: n.hex, col: n.col, short: n.short, full: n.full }));
  return L;
}

// ---------- when the cutscenes play (round 25) ----------
// game.cutState (saved with the home world): the scenes already played (each plays once per game), how many kings scenes,
// the doom after the third, a scene owed (its consequences are saved before it plays, so closing the page can't dodge them)
function cutState() { return game.cutState || (game.cutState = { seen: {}, kings: 0, doomed: false, pending: null, mode0: null }); }
const CUT_MODES = ['peaceful', 'easy', 'normal', 'hard', 'murder'];
const homeRivals = () => onWorld(0, () => game.nations.filter(n => n.alive && n.tiles > 0));
// play a scene here and, as the host of a multiplayer game, on the friend's screen too (or as soon as the friend is in)
function cutPlay(id, opt = {}) {
  const S0 = { main: cutMain(), rivals: cutRivals() };
  if (MP.role === 'host') { MP.cutMsg = { t: 'cut', id, level: opt.level || 1, one: !!opt.one, main: opt.main || { x: S0.main.x, y: S0.main.y, name: S0.main.name }, rivals: S0.rivals }; MP.cutSent = mpSend(MP.cutMsg); }
  cutStart(id, { ...opt, rivals: S0.rivals });
}
// the friend's side: the host's scene (an alien scene ends this multiplayer game for both: a fresh world each)
function cutFromHost(m) {
  if (!CUT_SCENES[m.id] || (CUT.on && CUT.id === m.id)) return;
  if (cutLater(() => cutFromHost(m))) return;
  const wipe = m.id === 'aliens' || m.id === 'galaxy';
  cutStart(m.id, { level: m.level, one: m.one, rivals: m.rivals || [], main: m.main, done: wipe ? () => newGame(game.gmode) : null });
}
// the world-ending scenes: the game is gone; a new world in the mode the player had before the kings raised it
function cutWipe(id) {
  const st = cutState();
  st.pending = id; st.seen[id] = true;
  saveGame();                                        // closing the page mid-scene: it plays again next time
  cutPlay(id, { done: () => newGame(st.mode0 || game.gmode) });
}
// every rival nation bands together against you (opinions of you sink; at war with you where the mode allows wars)
function cutGangUp() {
  const R = homeRivals();
  if (!R.length) return;
  onWorld(0, () => {
    const ids = R.map(n => n.id);
    for (const al of game.alliances) al.members = al.members.filter(m => m !== 'P' && !ids.includes(m));
    game.alliances = game.alliances.filter(al => al.members.length > 1);
    if (ids.length > 1) { const al = makeAlliance(ids[0], ids[1]); for (const id of ids.slice(2)) joinAlliance(al, id); }
    game.treaties = (game.treaties || []).filter(t => !(t.a === 'P' && ids.includes(t.b)) && !(t.b === 'P' && ids.includes(t.a)));
    for (const n of R) { addOp('P', n.id, -60); if (MODE().war) setWar('P', n.id, true); }
  });
}
// the kings: the rivals raise their game (one left: the hardest mode; several: two modes harder, and all of them ally)
function cutRaiseKings() {
  const st = cutState(), R = homeRivals();
  if (st.mode0 == null) st.mode0 = game.gmode;
  st.kings = (st.kings || 0) + 1;
  const level = Math.min(3, st.kings), id = level === 1 ? 'kings' : level === 2 ? 'kings2' : 'kings3';
  st.seen[id] = true;
  if (level >= 3) st.doomed = true;                  // no turning back: the next time the game opens, the aliens come
  const k = Math.max(0, CUT_MODES.indexOf(game.gmode));
  setGameMode(R.length === 1 ? 'murder' : CUT_MODES[Math.min(CUT_MODES.length - 1, k + 2)]);
  cutGangUp();
  saveGame();
  cutPlay(id, { level, one: R.length === 1 });
}
// the game was opened on a world already in creative mode: which scene, if any
function cutOnOpen() {
  if (!game.debug || CUT.on || game.over) return;
  const st = cutState();
  if (st.pending) return cutWipe(st.pending);         // closed in the middle of the end of the world
  const R = homeRivals();
  if (!R.length) return cutWipe('galaxy');            // nobody left to fight: the universe takes notice
  if (st.doomed || game.gmode === 'murder') return cutWipe('aliens');
  cutRaiseKings();
}
// creative mode switched on: the stern question first, then (once per game) the warning scene
function askCreative() {
  if (MP.role) return;
  showModal('<div class="md-title">⚠ Break the laws of this world?</div><div class="md-body">Creative mode gives you infinite resources and every technology at once. <b>The world will remember this.</b> Others may take notice, and every time you come back to a world you have bent this way, they will make you pay for it. There may be no undoing what follows.</div>',
    [{ label: 'Do it anyway', cls: 'danger', act: () => { debugOn(); if (!cutState().seen.creative) { cutState().seen.creative = true; cutPlay('creative'); } } }, { label: 'Leave the world alone', cls: 'go', act: () => {} }]);
}

// ---------- starting and ending ----------
function cutStart(id, opt = {}) {
  if (CUT.on || !CUT_SCENES[id]) return;
  if (!cutCv.parentNode) document.body.appendChild(cutCv);
  const M = opt.main ? { C: null, ...opt.main } : cutMain();
  CUT.on = true; CUT.id = id; CUT.t = 0; CUT.cover = false; CUT.done = opt.done || null;
  CUT.v0 = { x: cam.x, y: cam.y, zoom: cam.zoom, rot: cam.rot };
  CUT.S = { main: M, rivals: opt.rivals || cutRivals(), level: opt.level || 1, seed: 1 + (Math.random() * 1e6 | 0) };
  if (!CUT.S.rivals.length) CUT.S.rivals = [{ hex: '#c0392b', short: 'Varn' }, { hex: '#2e86c1', short: 'Ostria' }, { hex: '#27ae60', short: 'Kell' }];
  if (opt.one) CUT.S.rivals = CUT.S.rivals.slice(0, 1);
  cam.follow = null; cam.anim = null;
  document.body.classList.add('cutting');
  cutFitText();
}
function cutEnd() {
  const v = CUT.v0;
  if (v) { cam.x = v.x; cam.y = v.y; cam.zoom = v.zoom; setCamRot(v.rot); }
  CUT.on = false; CUT.cover = false; CUT.S = null;
  cutG.setTransform(1, 0, 0, 1, 0, 0); cutG.clearRect(0, 0, cutCv.width, cutCv.height);
  document.body.classList.remove('cutting');
  const d = CUT.done; CUT.done = null;
  if (d) d();
  while (!CUT.on && cutQueue.length) { const f = cutQueue.shift(); try { f(); } catch (e) { console.error(e); } }
}
// before the game draws: move the camera for this moment of the scene
function cutBefore(dt) {
  if (!CUT.on) return;
  CUT.t += dt;
  const sc = CUT_SCENES[CUT.id];
  let t = CUT.t;
  for (const p of sc) { if (t < p.d) { if (p.cam) p.cam(t / p.d, t, CUT.S); CUT.cover = !!p.cover; return; } t -= p.d; }
  cutEnd();
}
// after the game draws: the scene's own pictures and text on top
function cutAfter() {
  if (!CUT.on) return;
  const W2 = Math.round(cw * dpr), H2 = Math.round(ch * dpr);
  if (cutCv.width !== W2 || cutCv.height !== H2) { cutCv.width = W2; cutCv.height = H2; }
  const g = cutG;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W2, H2); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sc = CUT_SCENES[CUT.id];
  let t = CUT.t;
  for (const p of sc) { if (t < p.d) { if (p.draw) p.draw(g, t / p.d, t, CUT.S); return; } t -= p.d; }
}

// ---------- drawing helpers ----------
const CUT_SERIF = '"Palatino Linotype", Palatino, Georgia, "Times New Roman", serif';
const CUT_MONO = 'Menlo, "Courier New", monospace';
// text written out letter by letter (n letters shown), wrapped to the screen, on a dark band
function cutText(g, text, n, { y = 0.5, size = 22, color = '#f4ead2', glow = 'rgba(0,0,0,0)', font = CUT_SERIF, band = 0.6, caps = false, jitter = 0, weight = 700 } = {}) {
  size = Math.max(14, Math.min(size, cw / 14));
  g.save();
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = [], maxW = Math.min(cw * 0.86, 640);
  for (const para of (caps ? text.toUpperCase() : text).split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) { const tryL = cur ? cur + ' ' + w : w; if (g.measureText(tryL).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tryL; }
    lines.push(cur);
  }
  const lh = size * 1.32, h = lines.length * lh, y0 = ch * y - h / 2;
  if (band > 0) {
    const gr = g.createLinearGradient(0, y0 - size * 1.4, 0, y0 + h + size * 1.4);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.25, `rgba(0,0,0,${band})`); gr.addColorStop(0.75, `rgba(0,0,0,${band})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, y0 - size * 1.4, cw, h + size * 2.8);
  }
  let left = n;
  lines.forEach((L, k) => {
    if (left <= 0) return;
    const s = L.slice(0, Math.max(0, Math.floor(left)));
    left -= L.length + 1;
    const full = g.measureText(L).width, x = cw / 2 - full / 2 + g.measureText(s).width / 2;
    const jx = jitter ? (Math.random() - 0.5) * jitter : 0, jy = jitter ? (Math.random() - 0.5) * jitter : 0;
    g.shadowColor = glow; g.shadowBlur = size * 0.7;
    g.fillStyle = color; g.fillText(s, x + jx, y0 + lh * (k + 0.5) + jy);
  });
  g.restore();
}
// the letters to show at time t (seconds) for a text written at cps letters a second
const cutN = (t, cps = 28) => Math.max(0, t * cps);
// a starry sky of our own (for the parts where the game isn't drawn)
let cutStars = null;
function cutSky(g, tint = '#03040a') {
  g.fillStyle = tint; g.fillRect(0, 0, cw, ch);
  if (!cutStars) { const r = mulberry32(77); cutStars = Array.from({ length: 420 }, () => [r(), r(), r() * 1.4 + 0.3, 0.3 + r() * 0.7]); }
  for (const [x, y, s, a] of cutStars) { g.fillStyle = `rgba(230,236,255,${a})`; g.fillRect(x * cw, y * ch, s, s); }
}
// a fade to black (a = 0 clear, 1 black)
function cutFade(g, a) { if (a > 0) { g.fillStyle = `rgba(0,0,0,${c01(a)})`; g.fillRect(0, 0, cw, ch); } }
// a ring of light (shockwave) round a screen point
function cutRing(g, x, y, r, w, col, a) {
  if (r <= 0 || a <= 0) return;
  g.save(); g.globalAlpha = c01(a);
  const gr = g.createRadialGradient(x, y, Math.max(0, r - w), x, y, r + w);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r + w, 0, Math.PI * 2); g.fill();
  g.restore();
}
// a fiery burst: white core, orange fire, dark smoke at the edge
function cutBoom(g, x, y, r, a) {
  if (r <= 0 || a <= 0) return;
  g.save(); g.globalAlpha = c01(a);
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,230,140,1)'); gr.addColorStop(0.55, 'rgba(255,120,30,0.95)');
  gr.addColorStop(0.8, 'rgba(150,40,20,0.7)'); gr.addColorStop(1, 'rgba(40,20,20,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ---------- the kings ----------
function cutShade(hex, f) {             // a colour made darker (f < 1) or lighter (f > 1)
  const m = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(hex) || null;
  let r, gg, b;
  if (m) [r, gg, b] = [+m[1], +m[2], +m[3]];
  else { const h = hex.replace('#', ''); r = parseInt(h.slice(0, 2), 16); gg = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); }
  const k = v => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return `rgb(${k(r)},${k(gg)},${k(b)})`;
}
// one king, standing at (x, y) (his feet), h pixels tall. sw: how far he has drawn his sword (0 sheathed … 1 raised
// high); pt: how far he points it at you (0 … 1); armor: 0 robes, 1 plate armour and a helm, 2 heavier still
function cutKing(g, x, y, h, col, { sw = 0, pt = 0, armor = 0, glint = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(h / 100, h / 100);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const dark = cutShade(col, 0.55), steel = '#aeb6c2', steelD = '#5d6573', gold = '#e8b830', goldD = '#a87c18';
  // cape
  g.fillStyle = dark;
  g.beginPath(); g.moveTo(-17, -70); g.quadraticCurveTo(-33, -30, -34, 0); g.lineTo(34, 0); g.quadraticCurveTo(33, -30, 17, -70); g.closePath(); g.fill();
  // scabbard at the left hip
  g.fillStyle = '#3a2416'; g.save(); g.translate(-15, -40); g.rotate(0.28); g.fillRect(-2.5, 0, 5, 40); g.fillStyle = gold; g.fillRect(-3, 38, 6, 3); g.restore();
  // body
  if (!armor) {
    g.fillStyle = col;
    g.beginPath(); g.moveTo(-15, -68); g.lineTo(15, -68); g.lineTo(24, -3); g.lineTo(-24, -3); g.closePath(); g.fill();
    g.fillStyle = '#f4f1ea';                       // ermine trim
    g.fillRect(-24, -8, 48, 6); g.fillRect(-3, -68, 6, 62);
    g.fillStyle = '#1b1b1b'; for (const [ex, ey] of [[-18, -5], [-9, -5], [8, -5], [17, -5], [0, -58], [0, -44], [0, -30], [0, -16]]) g.fillRect(ex - 0.8, ey - 1.2, 1.6, 2.4);
    g.fillStyle = gold; g.fillRect(-17, -42, 34, 4);   // belt
  } else {
    // plate armour: steel body, a tabard in his colours, pauldrons
    const gr = g.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, steelD); gr.addColorStop(0.45, steel); gr.addColorStop(1, steelD);
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(-16, -68); g.lineTo(16, -68); g.lineTo(20, -3); g.lineTo(-20, -3); g.closePath(); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(-9, -60); g.lineTo(9, -60); g.lineTo(11, -4); g.lineTo(-11, -4); g.closePath(); g.fill();
    g.fillStyle = gold; g.fillRect(-1.5, -52, 3, 18); g.fillRect(-6, -46, 12, 3);   // a cross on the tabard
    g.fillStyle = steelD; for (let k = 0; k < 4; k++) g.fillRect(-18, -30 + k * 7, 36, 1.4);
    for (const s of [-1, 1]) { g.fillStyle = steel; g.beginPath(); g.ellipse(s * 16, -66, armor > 1 ? 10 : 8, armor > 1 ? 7 : 5.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = steelD; g.lineWidth = 1; g.stroke();
      if (armor > 1) { g.fillStyle = steelD; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(s * (10 + k * 4), -72); g.lineTo(s * (12 + k * 4), -80); g.lineTo(s * (14 + k * 4), -72); g.fill(); } } }
    g.fillStyle = '#2b2b2b'; g.fillRect(-17, -42, 34, 4);
  }
  // the left arm, resting on the hilt of nothing (the sword hand is the right)
  g.strokeStyle = armor ? steel : cutShade(col, 0.8); g.lineWidth = 7;
  g.beginPath(); g.moveTo(-15, -64); g.lineTo(-20, -44); g.lineTo(-15, -36); g.stroke();
  // head
  g.fillStyle = '#e2b48f'; g.beginPath(); g.arc(0, -80, 10, 0, Math.PI * 2); g.fill();
  if (!armor) {
    g.fillStyle = '#6b4a2e'; g.beginPath(); g.moveTo(-9, -79); g.quadraticCurveTo(-8, -64, 0, -62); g.quadraticCurveTo(8, -64, 9, -79); g.quadraticCurveTo(0, -73, -9, -79); g.fill();
    g.fillStyle = '#1b1b1b'; g.fillRect(-5, -83, 2.4, 2.4); g.fillRect(2.6, -83, 2.4, 2.4);
    g.strokeStyle = '#3a2416'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-7, -87); g.lineTo(-2, -85); g.moveTo(7, -87); g.lineTo(2, -85); g.stroke();   // a frown
  } else {
    // a closed helm with a slit, eyes glowing in the dark of it
    const gr = g.createLinearGradient(-11, 0, 11, 0); gr.addColorStop(0, steelD); gr.addColorStop(0.5, steel); gr.addColorStop(1, steelD);
    g.fillStyle = gr; g.beginPath(); g.moveTo(-11, -70); g.lineTo(-11, -84); g.quadraticCurveTo(0, -96, 11, -84); g.lineTo(11, -70); g.quadraticCurveTo(0, -66, -11, -70); g.fill();
    g.fillStyle = '#0d0d0d'; g.fillRect(-9, -84, 18, 3.4);
    g.shadowColor = '#ff2a1a'; g.shadowBlur = 6; g.fillStyle = '#ff3a22'; g.fillRect(-6, -83.6, 3, 2.4); g.fillRect(3, -83.6, 3, 2.4); g.shadowBlur = 0;
    g.strokeStyle = steelD; g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 3, -78); g.lineTo(k * 3, -72); g.stroke(); }
  }
  // crown
  g.fillStyle = gold; g.strokeStyle = goldD; g.lineWidth = 0.8;
  const cy = armor ? -90 : -86.5;   // (the band sits low on the brow, just above the eyes)
  g.beginPath(); g.moveTo(-10, cy + 2); g.lineTo(-10, cy - 6); g.lineTo(-6, cy - 2); g.lineTo(-3, cy - 9); g.lineTo(0, cy - 3); g.lineTo(3, cy - 9); g.lineTo(6, cy - 2); g.lineTo(10, cy - 6); g.lineTo(10, cy + 2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d0213a'; g.beginPath(); g.arc(0, cy - 1, 1.6, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2f7de1'; g.beginPath(); g.arc(-6, cy, 1.1, 0, Math.PI * 2); g.arc(6, cy, 1.1, 0, Math.PI * 2); g.fill();
  // the sword arm and the sword
  const sh = [15, -64];
  let hx, hy, ang, len = 52;
  if (pt > 0) {                                     // swinging round to point at you: the blade shortens as it turns toward you
    hx = cLerp(24, 6, pt); hy = cLerp(-112, -70, pt); ang = cLerp(-1.2, -1.57, pt); len = 52 * (1 - 0.86 * pt);
  } else if (sw < 0.3) {                            // drawing it out of the scabbard
    const e = sw / 0.3; hx = cLerp(-12, 12, e); hy = cLerp(-40, -60, e); ang = cLerp(1.85, 1.6, e); len = 52 * e;
  } else {                                          // raising it high
    const e = cE((sw - 0.3) / 0.7); hx = cLerp(12, 24, e); hy = cLerp(-60, -112, e); ang = cLerp(1.6, -1.2, e);
  }
  g.strokeStyle = armor ? steel : cutShade(col, 0.8); g.lineWidth = 7;
  g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo((sh[0] + hx) / 2 + 4, (sh[1] + hy) / 2); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = armor ? steelD : '#e2b48f'; g.beginPath(); g.arc(hx, hy, 3.6, 0, Math.PI * 2); g.fill();
  if (sw > 0 || pt > 0) {
    g.save(); g.translate(hx, hy); g.rotate(ang);
    g.fillStyle = '#5a3a20'; g.fillRect(-7, -1.8, 7, 3.6);                // grip
    g.fillStyle = gold; g.fillRect(-1, -7, 3, 14);                        // crossguard
    const bg = g.createLinearGradient(0, -3, 0, 3); bg.addColorStop(0, '#f6f8fb'); bg.addColorStop(0.5, '#c9d0da'); bg.addColorStop(1, '#8a929e');
    g.fillStyle = bg; g.beginPath(); g.moveTo(2, -2.6); g.lineTo(2 + len, -2.2); g.lineTo(2 + len + 6 * (len / 52), 0); g.lineTo(2 + len, 2.2); g.lineTo(2, 2.6); g.closePath(); g.fill();
    if (glint > 0) { const gx = 2 + len + 4; g.globalAlpha = c01(glint); g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 12;
      const s = 4 + 8 * Math.min(1, glint) + (pt > 0 ? 6 * pt : 0); g.beginPath(); g.moveTo(gx - s, 0); g.lineTo(gx, -s * 0.18); g.lineTo(gx + s, 0); g.lineTo(gx, s * 0.18); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(gx, -s); g.lineTo(gx + s * 0.18, 0); g.lineTo(gx, s); g.lineTo(gx - s * 0.18, 0); g.closePath(); g.fill(); }
    g.restore();
  } else { g.fillStyle = '#5a3a20'; g.save(); g.translate(-14, -42); g.rotate(0.28); g.fillRect(-1.8, -8, 3.6, 8); g.fillStyle = gold; g.fillRect(-5, -1, 10, 2.4); g.restore(); }
  g.restore();
}
// the hall the kings stand in: a sky (dusk, or red for the second time), a castle against it, their banners
function cutHall(g, S, level, a) {
  const sky = g.createLinearGradient(0, 0, 0, ch);
  if (level >= 2) { sky.addColorStop(0, '#12030a'); sky.addColorStop(0.55, '#5a0e0e'); sky.addColorStop(1, '#1a0606'); }
  else { sky.addColorStop(0, '#070a1c'); sky.addColorStop(0.6, '#2c1f45'); sky.addColorStop(1, '#120c18'); }
  g.fillStyle = sky; g.fillRect(0, 0, cw, ch);
  // a castle in silhouette
  const base = ch * 0.78;
  g.fillStyle = level >= 2 ? '#1a0505' : '#0b0912';
  g.beginPath(); g.moveTo(0, base);
  const tw = cw / 9;
  for (let k = 0; k <= 9; k++) { const x = k * tw, hh = (k % 3 === 1 ? 0.36 : k % 2 ? 0.26 : 0.2) * ch; g.lineTo(x, base - hh); for (let m = 0; m < 3; m++) { g.lineTo(x + tw * (m + 0.25) / 3, base - hh); g.lineTo(x + tw * (m + 0.25) / 3, base - hh - 8); g.lineTo(x + tw * (m + 0.6) / 3, base - hh - 8); g.lineTo(x + tw * (m + 0.6) / 3, base - hh); } }
  g.lineTo(cw, base); g.lineTo(cw, ch); g.lineTo(0, ch); g.closePath(); g.fill();
  // banners, one per king, hanging behind them
  const n = S.rivals.length;
  S.rivals.forEach((r, k) => {
    const x = cw * (k + 0.5) / n, w = Math.min(46, cw / n * 0.42), top = ch * 0.12, hh = ch * 0.34;
    g.fillStyle = '#2a2018'; g.fillRect(x - w * 0.62, top - 4, w * 1.24, 4);
    g.fillStyle = r.hex; g.beginPath(); g.moveTo(x - w / 2, top); g.lineTo(x + w / 2, top); g.lineTo(x + w / 2, top + hh); g.lineTo(x, top + hh - w * 0.4); g.lineTo(x - w / 2, top + hh); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w * 0.2, top, w * 0.3, hh - w * 0.2);
    g.fillStyle = '#e8b830'; g.beginPath(); g.arc(x, top + hh * 0.35, w * 0.18, 0, Math.PI * 2); g.fill();
  });
  // embers rising (the second time)
  if (level >= 2) { const r = mulberry32(S.seed); for (let k = 0; k < 70; k++) { const x = r() * cw, sp = 20 + r() * 50, y = ch - ((CUT.t * sp + r() * ch) % ch); g.fillStyle = `rgba(255,${120 + (r() * 80 | 0)},40,${0.4 + r() * 0.5})`; g.fillRect(x, y, 2, 2); } }
  g.fillStyle = level >= 2 ? '#140404' : '#0a0810'; g.fillRect(0, ch * 0.9, cw, ch * 0.1);   // the floor
  cutFade(g, 1 - a);
}
// the kings in a row; t: time since they appeared
function cutKings(g, S, level, t) {
  const n = S.rivals.length, one = n === 1;
  // many kings stand in ranks: the front rank biggest, the ones behind smaller and higher up (drawn first)
  const per = one ? 1 : Math.max(3, Math.min(8, Math.floor(cw / 85))), rows = Math.ceil(n / per);
  const h0 = one ? Math.min(ch * 0.62, cw * 1.1) : Math.min(ch * 0.36, cw / Math.min(n, per) * 1.25, ch * 0.5 / (1 + 0.55 * (rows - 1)));
  const armor = level >= 3 ? 2 : level >= 2 ? 1 : 0, gap = Math.min(0.35, 2.2 / n);
  const spot = k => { const r = Math.floor(k / per), inRow = Math.min(per, n - r * per), c = k - r * per, b = rows - 1 - r, f = Math.pow(0.85, b);
    return { x: cw * (c + 0.5 + (b % 2 ? 0.5 : 0)) / (inRow + (b % 2 ? 1 : 0)), y: ch * 0.9 - b * h0 * 0.58, h: h0 * f, back: b }; };
  S.rivals.forEach((r, k) => {
    const P = spot(k), x = P.x, y = P.y, h = P.h;
    const t0 = 1.2 + k * gap, sw = c01((t - t0) / 1.1), pt = one ? c01((t - t0 - 1.6) / 0.9) : 0;
    const glint = sw >= 1 ? Math.max(0, 1 - Math.abs((t - t0 - 1.25) * 3)) + (one && pt >= 1 ? 0.6 : 0) : 0;
    const push = one ? 1 + 0.35 * cE(c01((t - t0 - 1.6) / 1.4)) : 1;    // the last king comes toward you as he points
    g.save(); g.translate(x, y); g.scale(push, push); g.translate(-x, -y);
    cutKing(g, x, y, h, r.hex, { sw, pt, armor, glint });
    g.restore();
    if (!one && rows === 1) { g.font = `700 ${Math.max(9, Math.min(14, h * 0.11))}px ${CUT_SERIF}`; g.textAlign = 'center'; g.fillStyle = '#e8d9a8'; g.fillText(r.short.toUpperCase(), x, y + Math.max(11, h * 0.12)); }
  });
}

// ---------- spaceships, aliens, the galaxy ----------
// The ships are seen from above, like everything else in the game. ang: the way the nose points (radians, 0 = right);
// shadow (0 … 1): the ship hangs high over the ground and its shadow falls below and to the side (over the planet);
// fire (0 … 1): its gun glows.
function cutShipFlare(g, x, y, w, L, col, t, k) {     // an engine's flame, pointing backwards (+x)
  const len = L * (0.85 + 0.15 * Math.sin(t * 31 + k * 1.7));
  const fl = g.createLinearGradient(x, 0, x + len, 0);
  fl.addColorStop(0, 'rgba(255,255,255,0.95)'); fl.addColorStop(0.25, col); fl.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fl; g.beginPath(); g.moveTo(x, y - w); g.quadraticCurveTo(x + len * 0.4, y - w * 0.8, x + len, y); g.quadraticCurveTo(x + len * 0.4, y + w * 0.8, x, y + w); g.closePath(); g.fill();
}
function cutAlienShipShape(g) {
  g.beginPath();
  g.moveTo(-52, 0); g.lineTo(-34, -6); g.lineTo(-8, -9); g.lineTo(4, -30); g.lineTo(20, -38); g.lineTo(26, -33); g.lineTo(22, -15);
  g.lineTo(42, -11); g.lineTo(52, -7); g.lineTo(52, 7); g.lineTo(42, 11); g.lineTo(22, 15); g.lineTo(26, 33); g.lineTo(20, 38); g.lineTo(4, 30);
  g.lineTo(-8, 9); g.lineTo(-34, 6); g.closePath();
}
function cutAlienShip(g, x, y, s, t, ang = Math.PI, { shadow = 0, fire = 0 } = {}) {
  if (shadow > 0) {
    g.save(); g.translate(x + s * 0.3 * shadow, y + s * 0.5 * shadow); g.rotate(ang + Math.PI); g.scale(s / 100 * 0.9, s / 100 * 0.9);
    g.fillStyle = `rgba(0,0,0,${0.32 * shadow})`; cutAlienShipShape(g); g.fill(); g.restore();
  }
  g.save(); g.translate(x, y + Math.sin(t * 2.2) * s * 0.01); g.rotate(ang + Math.PI); g.scale(s / 100, s / 100);
  g.lineJoin = 'round';
  cutShipFlare(g, 52, 0, 4.5, 26, 'rgba(90,255,150,0.7)', t, 0);
  for (const sy of [-1, 1]) cutShipFlare(g, 25, sy * 30, 3, 15, 'rgba(90,255,150,0.6)', t, sy + 2);
  // the hull, lit from the top left
  const hull = g.createLinearGradient(-20, -40, 20, 40); hull.addColorStop(0, '#7c8794'); hull.addColorStop(0.45, '#3a414b'); hull.addColorStop(1, '#161a20');
  g.fillStyle = hull; cutAlienShipShape(g); g.fill();
  g.strokeStyle = 'rgba(200,220,235,0.55)'; g.lineWidth = 0.8; g.stroke();
  // the wings' darker plates and their seams
  g.fillStyle = 'rgba(10,14,18,0.45)';
  for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(6, sy * 13); g.lineTo(18, sy * 33); g.lineTo(22, sy * 30); g.lineTo(19, sy * 15); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 0.6;
  g.beginPath(); for (const xx of [-22, -8, 8, 24, 38]) { g.moveTo(xx, -8); g.lineTo(xx + 2, 8); } g.moveTo(-34, 0); g.lineTo(52, 0); g.stroke();
  // the raised spine and the bridge
  const sp = g.createLinearGradient(0, -5, 0, 5); sp.addColorStop(0, '#a9b4c0'); sp.addColorStop(1, '#4a525d');
  g.fillStyle = sp; g.beginPath(); g.moveTo(-40, 0); g.lineTo(-20, -3.5); g.lineTo(40, -4.5); g.lineTo(46, 0); g.lineTo(40, 4.5); g.lineTo(-20, 3.5); g.closePath(); g.fill();
  g.fillStyle = '#20262d'; g.beginPath(); g.ellipse(14, 0, 7, 3.2, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(120,255,170,0.85)'; g.beginPath(); g.ellipse(12.5, -0.6, 4, 1.5, 0, 0, Math.PI * 2); g.fill();   // its lit windows
  // rows of small windows, running lights blinking on the wingtips
  g.fillStyle = '#7dffaa'; g.shadowColor = '#4dff8a'; g.shadowBlur = 4;
  for (let k = 0; k < 7; k++) { g.fillRect(-26 + k * 8, -6.5, 2, 1); g.fillRect(-26 + k * 8, 5.5, 2, 1); }
  const on = Math.floor(t * 1.5) % 2;
  g.fillStyle = on ? '#ff4d4d' : '#552020'; g.beginPath(); g.arc(20, -37, 1.4, 0, Math.PI * 2); g.fill();
  g.fillStyle = on ? '#552020' : '#4dff6a'; g.beginPath(); g.arc(20, 37, 1.4, 0, Math.PI * 2); g.fill();
  // the gun in its nose
  g.shadowBlur = 0;
  const r = 3 + 2.5 * fire, gl = g.createRadialGradient(-50, 0, 0, -50, 0, r * 3);
  gl.addColorStop(0, `rgba(230,255,235,${0.6 + 0.4 * fire})`); gl.addColorStop(0.35, `rgba(80,255,140,${0.35 + 0.5 * fire})`); gl.addColorStop(1, 'rgba(40,255,120,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(-50, 0, r * 3, 0, Math.PI * 2); g.fill();
  g.restore();
}
// the great black ship that fires the black hole (seen from above, nose pointing at ang); ch0: how charged its gun is
function cutDreadShape(g) {
  g.beginPath();
  g.moveTo(-60, 0); g.lineTo(-44, -8); g.lineTo(-10, -14); g.lineTo(10, -24); g.lineTo(36, -26); g.lineTo(48, -40); g.lineTo(56, -36); g.lineTo(54, -20);
  g.lineTo(64, -12); g.lineTo(64, 12); g.lineTo(54, 20); g.lineTo(56, 36); g.lineTo(48, 40); g.lineTo(36, 26); g.lineTo(10, 24); g.lineTo(-10, 14); g.lineTo(-44, 8); g.closePath();
}
function cutDreadnought(g, x, y, s, t, ch0 = 0, ang = Math.PI) {
  g.save(); g.translate(x, y + Math.sin(t * 1.3) * s * 0.006); g.rotate(ang + Math.PI); g.scale(s / 100, s / 100);
  g.lineJoin = 'round';
  for (const [yy, k] of [[-30, 0], [-8, 1], [8, 2], [30, 3]]) cutShipFlare(g, Math.abs(yy) > 20 ? 54 : 64, yy, 4, 22, 'rgba(255,90,40,0.75)', t, k);
  const hull = g.createLinearGradient(-20, -40, 20, 40); hull.addColorStop(0, '#5e5866'); hull.addColorStop(0.4, '#25212b'); hull.addColorStop(1, '#09080b');
  g.fillStyle = hull; cutDreadShape(g); g.fill();
  g.strokeStyle = 'rgba(200,140,255,0.5)'; g.lineWidth = 0.7; g.stroke();
  // spikes along its flanks
  g.fillStyle = '#1a1620';
  for (const sy of [-1, 1]) for (let k = 0; k < 6; k++) { const xx = -30 + k * 11, w = 12 + k * 2.2; g.beginPath(); g.moveTo(xx, sy * (w * 0.55)); g.lineTo(xx + 3, sy * (w + 7)); g.lineTo(xx + 6, sy * (w * 0.6)); g.closePath(); g.fill(); }
  // armour plates and seams
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 0.6; g.beginPath();
  for (let k = 0; k < 9; k++) { const xx = -40 + k * 11; g.moveTo(xx, -12 - k * 1.2); g.lineTo(xx + 3, 12 + k * 1.2); }
  g.moveTo(-50, 0); g.lineTo(64, 0); g.stroke();
  // the raised middle, a tower with the bridge, hangar slits, rows of red windows
  const mid = g.createLinearGradient(0, -10, 0, 10); mid.addColorStop(0, '#7a7284'); mid.addColorStop(1, '#2a2530');
  g.fillStyle = mid; g.beginPath(); g.moveTo(-30, -6); g.lineTo(44, -9); g.lineTo(50, 0); g.lineTo(44, 9); g.lineTo(-30, 6); g.closePath(); g.fill();
  g.fillStyle = '#8e86a0'; g.fillRect(30, -5, 10, 10); g.fillStyle = '#b5adc6'; g.fillRect(33, -3, 5, 6);
  g.fillStyle = '#0a090c'; for (const sy of [-1, 1]) g.fillRect(-4, sy * 17 - 1.2, 22, 2.4);
  g.fillStyle = '#ff2b3a'; g.shadowColor = '#ff2030'; g.shadowBlur = 4;
  for (let k = 0; k < 12; k++) { const lit = (Math.floor(t * 2) + k * 5) % 7 !== 0; if (!lit) continue; g.fillRect(-24 + k * 5.6, -8.5, 1.6, 1.2); g.fillRect(-24 + k * 5.6, 7.3, 1.6, 1.2); }
  g.fillStyle = '#ff7a3a'; g.fillRect(34.5, -1, 2, 2);
  // the cannon at its nose, glowing violet as it charges
  g.shadowBlur = 0;
  g.fillStyle = '#16121b'; g.beginPath(); g.arc(-52, 0, 6.5, 0, Math.PI * 2); g.fill();
  const r = 5 + 7 * ch0, gl = g.createRadialGradient(-52, 0, 0, -52, 0, r * 2.4);
  gl.addColorStop(0, `rgba(245,225,255,${0.35 + 0.65 * ch0})`); gl.addColorStop(0.3, `rgba(160,60,255,${0.3 + 0.6 * ch0})`); gl.addColorStop(1, 'rgba(70,0,140,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(-52, 0, r * 2.4, 0, Math.PI * 2); g.fill();
  g.restore();
}
// an alien officer, from the waist up, facing right; walk: bobbing as it walks; talk: its mouth moving
function cutAlien(g, x, y, h, walk = 0, talk = 0) {
  g.save(); g.translate(x, y + Math.abs(Math.sin(walk * Math.PI * 4)) * -h * 0.02); g.scale(h / 100, h / 100);
  // uniform: shoulders with pads, lit from the galaxy on its right
  const un = g.createLinearGradient(-30, 0, 30, 0); un.addColorStop(0, '#0d1014'); un.addColorStop(0.7, '#262d36'); un.addColorStop(1, '#3d4753');
  g.fillStyle = un; g.beginPath(); g.moveTo(-30, 2); g.lineTo(-27, -40); g.quadraticCurveTo(-20, -54, 0, -56); g.quadraticCurveTo(20, -54, 27, -40); g.lineTo(30, 2); g.closePath(); g.fill();
  g.fillStyle = '#2e3742'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 22, -46, 10, 5, sx * 0.3, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-14, -30); g.quadraticCurveTo(-10, -12, -14, 2); g.moveTo(12, -30); g.quadraticCurveTo(9, -14, 13, 2); g.stroke();   // folds
  g.fillStyle = '#3b8f5a'; g.fillRect(-16, -53, 32, 3.5);                                         // collar
  g.fillStyle = '#c9a43a'; for (let k = 0; k < 3; k++) g.fillRect(9, -38 + k * 5, 9, 2);         // rank stripes
  g.fillStyle = '#9b1d2a'; g.beginPath(); g.arc(-12, -36, 3, 0, Math.PI * 2); g.fill();            // a medal
  // neck and head: green skin, lit on the right, a shadow under the jaw
  const sk = g.createLinearGradient(-20, 0, 24, 0); sk.addColorStop(0, '#2f5e3e'); sk.addColorStop(0.55, '#6db27d'); sk.addColorStop(1, '#9fe0ad');
  g.fillStyle = sk; g.fillRect(-4.5, -66, 9, 14);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(-4.5, -66, 9, 4);
  g.fillStyle = sk; g.beginPath(); g.moveTo(-14, -78); g.quadraticCurveTo(-22, -112, 4, -114); g.quadraticCurveTo(28, -112, 24, -82); g.quadraticCurveTo(18, -64, 5, -63); g.quadraticCurveTo(-8, -64, -14, -78); g.fill();
  g.strokeStyle = 'rgba(30,60,40,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -106); g.quadraticCurveTo(4, -110, 14, -106); g.stroke();   // brow ridge
  // the big black eyes with a gleam of the galaxy in them
  g.fillStyle = '#050706';
  g.beginPath(); g.ellipse(-3, -88, 6, 10, -0.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(14, -88, 5, 9.5, 0.45, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,230,200,0.85)'; g.beginPath(); g.arc(-1, -93, 1.4, 0, Math.PI * 2); g.arc(16, -93, 1.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(150,120,255,0.5)'; g.beginPath(); g.arc(-4, -85, 0.9, 0, Math.PI * 2); g.arc(13, -85, 0.8, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(20,40,25,0.6)'; g.fillRect(4, -78, 1.2, 2); g.fillRect(7, -78, 1.2, 2);       // nostrils
  g.strokeStyle = '#244a31'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(1, -71); g.quadraticCurveTo(6, -70 + talk * 2.5, 11, -71); g.stroke();   // mouth
  g.restore();
}
// your own arm and hand, reaching in from the bottom right corner of the screen and pointing at (tx, ty); u: 0 out of
// sight … 1 in place
function cutHand(g, u, tx = cw / 2, ty = ch * 0.42) {
  const s = Math.min(cw, ch) / 230, wx = cw * 0.74, wy = ch * 0.76, a = Math.atan2(ty - wy, tx - wx);
  const back = (1 - cE(u)) * Math.hypot(cw, ch) * 0.6;
  g.save(); g.translate(wx - Math.cos(a) * back, wy - Math.sin(a) * back); g.rotate(a); g.scale(s, s);
  // the sleeve, running back off the corner of the screen, with folds
  const sl = g.createLinearGradient(0, -60, 0, 60); sl.addColorStop(0, '#3c4652'); sl.addColorStop(0.5, '#1b2028'); sl.addColorStop(1, '#0a0c10');
  g.fillStyle = sl; g.beginPath(); g.moveTo(-26, -30); g.lineTo(-900, -70); g.lineTo(-900, 80); g.lineTo(-26, 32); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 2;
  g.beginPath(); for (const xx of [-90, -170, -260, -360]) { g.moveTo(xx, -34 - xx * 0.03); g.quadraticCurveTo(xx - 20, 0, xx + 6, 36 - xx * 0.04); } g.stroke();
  g.strokeStyle = 'rgba(160,180,200,0.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, -30); g.lineTo(-900, -69); g.stroke();   // light along its top
  g.fillStyle = '#3b8f5a'; g.beginPath(); g.moveTo(-34, -32); g.lineTo(-20, -31); g.lineTo(-20, 33); g.lineTo(-34, 34); g.closePath(); g.fill();   // the cuff
  // the hand: palm and back of the hand, curled fingers, thumb, one long finger pointing
  const sk = g.createLinearGradient(0, -30, 0, 30); sk.addColorStop(0, '#a6e4b3'); sk.addColorStop(0.45, '#6aae7b'); sk.addColorStop(1, '#2d5a3b');
  g.fillStyle = sk;
  g.beginPath(); g.moveTo(-22, -26); g.quadraticCurveTo(10, -32, 34, -18); g.quadraticCurveTo(44, -6, 40, 10); g.quadraticCurveTo(26, 30, -22, 28); g.closePath(); g.fill();
  for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(34 - k * 3, 2 + k * 9, 12, 6.5, 0.35, 0, Math.PI * 2); g.fill(); }   // curled fingers
  g.strokeStyle = 'rgba(25,50,32,0.6)'; g.lineWidth = 1.2;
  for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(34 - k * 3, 2 + k * 9, 6.5, 0.4, 2.4); g.stroke(); }
  g.fillStyle = sk; g.beginPath(); g.moveTo(-4, -24); g.quadraticCurveTo(18, -40, 34, -34); g.quadraticCurveTo(38, -28, 30, -24); g.quadraticCurveTo(14, -20, 2, -14); g.closePath(); g.fill();   // thumb
  // the pointing finger, three joints and a dark nail
  const fg = g.createLinearGradient(0, -20, 0, -6); fg.addColorStop(0, '#b4ecc0'); fg.addColorStop(1, '#4f8f60');
  g.fillStyle = fg; g.beginPath(); g.moveTo(30, -21); g.quadraticCurveTo(80, -24, 128, -18); g.quadraticCurveTo(136, -14, 128, -9); g.quadraticCurveTo(80, -6, 32, -6); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(25,50,32,0.55)'; g.lineWidth = 1; g.beginPath(); for (const xx of [60, 95]) { g.moveTo(xx, -21); g.quadraticCurveTo(xx + 2, -14, xx, -7); } g.stroke();
  g.fillStyle = '#2a3a30'; g.beginPath(); g.ellipse(127, -15.5, 5, 3, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(200,190,255,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(34, -21); g.quadraticCurveTo(80, -24, 126, -19); g.stroke();   // the galaxy's light on it
  g.restore();
}
// the galaxy: a spiral of stars, drawn once into a picture of its own
// the galaxy: the game's own galaxy (the one you can zoom out to), made from the map's seed (owner, 2026-11-30)
function cutGalaxy() { return GAL.cutImage(); }
// the inside of the spaceship's window: a metal frame round the glass, faint reflections on it, a console with screens
function cutCockpit(g, a) {
  g.save(); g.globalAlpha = c01(a);
  const m = Math.min(cw, ch) * 0.07, r = Math.min(cw, ch) * 0.12, bot = ch * 0.68;
  const win = () => { g.moveTo(m + r, m); g.lineTo(cw - m - r, m); g.quadraticCurveTo(cw - m, m, cw - m, m + r); g.lineTo(cw - m, bot - r); g.quadraticCurveTo(cw - m, bot, cw - m - r, bot);
    g.lineTo(m + r, bot); g.quadraticCurveTo(m, bot, m, bot - r); g.lineTo(m, m + r); g.quadraticCurveTo(m, m, m + r, m); g.closePath(); };
  // reflections on the glass
  g.save(); g.beginPath(); win(); g.clip();
  const rf = g.createLinearGradient(0, 0, cw, ch); rf.addColorStop(0, 'rgba(255,255,255,0.06)'); rf.addColorStop(0.3, 'rgba(255,255,255,0)'); rf.addColorStop(0.55, 'rgba(255,255,255,0.04)'); rf.addColorStop(0.62, 'rgba(255,255,255,0)');
  g.fillStyle = rf; g.fillRect(0, 0, cw, ch);
  g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = cw * 0.05; g.beginPath(); g.moveTo(cw * 0.15, bot); g.lineTo(cw * 0.55, m); g.stroke();
  g.restore();
  // the frame: brushed metal, a highlight on its inner edge, rivets
  const fr = g.createLinearGradient(0, 0, 0, ch); fr.addColorStop(0, '#2a313b'); fr.addColorStop(0.5, '#171b21'); fr.addColorStop(1, '#0d1014');
  g.fillStyle = fr; g.beginPath(); g.rect(0, 0, cw, ch); win(); g.fill('evenodd');
  g.strokeStyle = 'rgba(150,170,195,0.35)'; g.lineWidth = 2; g.beginPath(); win(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(cw / 2, 0); g.lineTo(cw / 2, m); g.stroke();
  g.fillStyle = '#3a434f'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(m / 2, m + k * (bot - m) / 8, 2, 0, Math.PI * 2); g.arc(cw - m / 2, m + k * (bot - m) / 8, 2, 0, Math.PI * 2); g.fill(); }
  // the console, lit faintly by the galaxy, with screens and buttons
  const cg = g.createLinearGradient(0, ch * 0.7, 0, ch); cg.addColorStop(0, '#2c3440'); cg.addColorStop(0.15, '#1a1f26'); cg.addColorStop(1, '#07090b');
  g.fillStyle = cg; g.beginPath(); g.moveTo(0, ch * 0.74); g.quadraticCurveTo(cw / 2, ch * 0.7, cw, ch * 0.74); g.lineTo(cw, ch); g.lineTo(0, ch); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(170,150,255,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, ch * 0.74); g.quadraticCurveTo(cw / 2, ch * 0.7, cw, ch * 0.74); g.stroke();
  const sw = Math.min(80, cw * 0.17), sh = sw * 0.55;
  for (const [fx, k] of [[0.3, 0], [0.55, 1]]) {
    const x = cw * fx, y = ch * 0.79;
    g.fillStyle = '#05140c'; g.fillRect(x, y, sw, sh); g.strokeStyle = '#33404c'; g.lineWidth = 2; g.strokeRect(x, y, sw, sh);
    g.strokeStyle = 'rgba(80,255,140,0.7)'; g.lineWidth = 1; g.beginPath();
    for (let j = 0; j <= 20; j++) { const px = x + 3 + j * (sw - 6) / 20, py = y + sh / 2 + Math.sin(j * 0.9 + CUT.t * (3 + k)) * sh * 0.3 * (k ? 0.5 : 1); j ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
  }
  for (let k = 0; k < 14; k++) { const on = (Math.floor(CUT.t * 2.5) + k * 7) % 5 !== 0, col = ['#4dff8a', '#ffcc33', '#ff4040', '#4db8ff'][k % 4];
    g.fillStyle = on ? col : '#2a2f36'; g.shadowColor = col; g.shadowBlur = on ? 6 : 0; g.fillRect(cw * (0.06 + k * 0.066), ch * 0.9 + (k % 2) * 8, 7, 4); }
  g.shadowBlur = 0;
  g.restore();
}
// the planet as bare ground: no territories, no buildings, no names (after it has been wiped clean)
function cutBarePlanet(g) {
  const P = cutPlanetOnScreen();
  const gl = g.createRadialGradient(P.x, P.y, P.r * 0.95, P.x, P.y, P.r * 1.12); gl.addColorStop(0, 'rgba(140,190,255,0.35)'); gl.addColorStop(1, 'rgba(140,190,255,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(P.x, P.y, P.r * 1.12, 0, Math.PI * 2); g.fill();
  g.save(); g.translate(cw / 2, ch / 2); g.rotate(cam.rot); g.imageSmoothingEnabled = cam.zoom < 2;
  g.drawImage(terrainCanvas, -cam.x * cam.zoom, -cam.y * cam.zoom, W * cam.zoom, H * cam.zoom);
  g.restore();
  const sh = g.createRadialGradient(P.x - P.r * 0.4, P.y - P.r * 0.4, P.r * 0.2, P.x, P.y, P.r);   // the night side
  sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,10,0.45)');
  g.fillStyle = sh; g.beginPath(); g.arc(P.x, P.y, P.r, 0, Math.PI * 2); g.fill();
  return P;
}
// a black hole: the dark middle, a bright ring swirling round it
function cutBlackHole(g, x, y, r, t) {
  if (r <= 0) return;
  const gl = g.createRadialGradient(x, y, r * 0.8, x, y, r * 3.2); gl.addColorStop(0, 'rgba(190,120,255,0.55)'); gl.addColorStop(0.4, 'rgba(90,30,170,0.25)'); gl.addColorStop(1, 'rgba(20,0,40,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3.2, 0, Math.PI * 2); g.fill();
  g.save(); g.translate(x, y);
  for (let k = 0; k < 3; k++) { g.save(); g.rotate(t * (1.6 + k * 0.7) + k); g.scale(1, 0.32);
    const ring = g.createRadialGradient(0, 0, r * 1.05, 0, 0, r * (2.2 + k * 0.3)); ring.addColorStop(0, 'rgba(255,240,220,0.9)'); ring.addColorStop(0.35, 'rgba(255,170,90,0.6)'); ring.addColorStop(1, 'rgba(120,40,200,0)');
    g.fillStyle = ring; g.beginPath(); g.arc(0, 0, r * (2.2 + k * 0.3), 0, Math.PI * 2); g.fill(); g.restore(); }
  g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(255,230,200,0.85)'; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); g.arc(0, 0, r * 1.04, 0, Math.PI * 2); g.stroke();
  g.restore();
}
// ---------- the impact (the warship's scene) ----------
// Where the beam strikes is where everything happens: the camera close over it, the crater the same size in the world
// (DISK.R * CUT_CRATER) whether seen close up or from far out. Light comes from the top left, as on the game's map.
const CUT_CRATER = 0.28;
const cutNear = S => ({ x: S.main.x, y: S.main.y, zoom: cutPlanetZoom(1) * 2.6 });
const cutCraterPx = () => DISK.R * CUT_CRATER * cam.zoom;
// fixed random numbers for one scene (so its rocks and puffs keep their shapes from frame to frame)
function cutRand(S, key, n, make) { const k = '_' + key; if (!S[k]) { const r = mulberry32(S.seed + key.length * 977); S[k] = Array.from({ length: n }, (_, i) => make(r, i)); } return S[k]; }
// the crater: a burnt land round it, light streaks of thrown-out rock, a raised rim, the bowl, and molten rock in it
// (heat 0 … 1: how bright the molten rock is; show: how much of it can be seen yet)
function cutCrater(g, S, x, y, r, P, { heat = 1, age = 0, show = 1 } = {}) {
  if (show <= 0 || r <= 0) return;
  const rim = cutRand(S, 'rim', 48, (q, i) => 1 + (q() - 0.5) * 0.14);
  const shape = k => { g.beginPath(); rim.forEach((f, i) => { const a = i / rim.length * Math.PI * 2, rr = r * k * f; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }); g.closePath(); };
  g.save();
  g.beginPath(); g.arc(P.x, P.y, P.r, 0, Math.PI * 2); g.clip();          // the crater is in the ground: nothing of it past the planet's edge
  g.globalAlpha = c01(show);
  // the burnt ground, darkest near the rim
  for (const [ox, oy, k] of cutRand(S, 'burn', 7, q => [(q() - 0.5) * 0.5, (q() - 0.5) * 0.5, 1.5 + q() * 0.5])) {
    const bx = x + ox * r, by = y + oy * r, gr = g.createRadialGradient(bx, by, r * 0.8, bx, by, r * k);
    gr.addColorStop(0, 'rgba(22,14,10,0.6)'); gr.addColorStop(0.5, 'rgba(40,28,20,0.3)'); gr.addColorStop(1, 'rgba(40,28,20,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(bx, by, r * k, 0, Math.PI * 2); g.fill();
  }
  // rays of pale thrown-out rock (as round craters on the Moon)
  g.lineCap = 'round';
  for (const [a, L, w] of cutRand(S, 'rays', 18, q => [q() * Math.PI * 2, 1.4 + q() * 1.4, 0.015 + q() * 0.03])) {
    const gr = g.createLinearGradient(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * L, y + Math.sin(a) * r * L);
    gr.addColorStop(0, 'rgba(160,150,138,0.4)'); gr.addColorStop(1, 'rgba(160,150,138,0)');
    g.strokeStyle = gr; g.lineWidth = r * w; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r * L, y + Math.sin(a) * r * L); g.stroke();
  }
  // the raised rim: lit on the side facing the light, in shadow on the other
  const rg = g.createLinearGradient(x - r, y - r, x + r, y + r); rg.addColorStop(0, '#a89a88'); rg.addColorStop(0.5, '#6e6255'); rg.addColorStop(1, '#2e2620');
  g.fillStyle = rg; shape(1.2); g.fill();
  // the bowl: the wall facing the light is lit (bottom right), the near wall in shadow (top left)
  const bg = g.createRadialGradient(x, y, 0, x, y, r);
  bg.addColorStop(0, '#2a1d16'); bg.addColorStop(0.7, '#3d3028'); bg.addColorStop(1, '#55483d');
  g.fillStyle = bg; shape(1); g.fill();
  g.save(); shape(1); g.clip();
  const wl = g.createLinearGradient(x - r, y - r, x + r, y + r); wl.addColorStop(0, 'rgba(0,0,0,0.55)'); wl.addColorStop(0.55, 'rgba(0,0,0,0)'); wl.addColorStop(1, 'rgba(255,230,200,0.18)');
  g.fillStyle = wl; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
  // molten rock pooled at the bottom, a dark crust floating on it, cracks glowing between the plates
  if (heat > 0) {
    const mr = r * 0.62, pulse = 0.85 + 0.15 * Math.sin(age * 2.3);
    const mg = g.createRadialGradient(x + r * 0.05, y + r * 0.05, 0, x, y, mr);
    mg.addColorStop(0, `rgba(255,250,215,${heat * pulse})`); mg.addColorStop(0.25, `rgba(255,200,80,${heat})`); mg.addColorStop(0.6, `rgba(230,90,20,${heat * 0.95})`); mg.addColorStop(1, 'rgba(120,30,10,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(x, y, mr, 0, Math.PI * 2); g.fill();
    // a cooling crust: dark plates near the edge of the pool, fewer toward its white-hot middle
    for (const [a, d, s, sp, j] of cutRand(S, 'crust', 22, q => [q() * Math.PI * 2, 0.3 + q() * 0.32, 0.04 + q() * 0.06, (q() - 0.5) * 0.06, [q(), q(), q(), q(), q(), q(), q()]])) {
      const cx = x + Math.cos(a + age * sp) * d * r, cy = y + Math.sin(a + age * sp) * d * r, cs = s * r;
      g.fillStyle = `rgba(40,22,15,${0.55 + d * 0.5})`;
      g.beginPath(); j.forEach((u, k) => { const aa = k / j.length * Math.PI * 2 + a, rr = cs * (0.55 + u * 0.7); k ? g.lineTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr) : g.moveTo(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr); }); g.closePath(); g.fill();
    }
    // its glow lights the bowl
    g.globalCompositeOperation = 'lighter';
    const gl = g.createRadialGradient(x, y, 0, x, y, r * 1.1); gl.addColorStop(0, `rgba(255,120,30,${0.35 * heat})`); gl.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = gl; g.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
  g.restore();
}
// rock thrown out of the blast: seen from above, a rock grows as it flies up toward you and shrinks as it falls, then
// lies where it landed; the hot ones glow
function cutEjecta(g, S, x, y, r, t) {
  for (const [a, v, s, hot] of cutRand(S, 'ej', 170, q => [q() * Math.PI * 2, 0.5 + q() * 1.2, 0.012 + q() * 0.03, q() < 0.35])) {
    const T = 1.1 * v, f = c01(t / T), d = r * (0.6 + 3.4 * v * (1 - Math.pow(1 - f, 2)));
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, up = Math.sin(Math.PI * f), sz = Math.max(1, r * s * (1 + 1.4 * up));
    if (f < 1) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px + up * r * 0.12, py + up * r * 0.2, sz, sz * 0.7); }   // its shadow, further off the higher it is
    g.fillStyle = f < 1 ? (hot ? `rgba(255,${140 + (v * 60 | 0)},60,0.95)` : '#8a7a6a') : (hot && t < T + 3 ? `rgba(200,80,30,${0.9 - (t - T) * 0.25})` : 'rgba(70,58,48,0.9)');
    g.fillRect(px - sz / 2, py - sz / 2, sz, sz * 0.8);
  }
}
// the fireball: puffs of burning gas that swell and rise (toward you, so they grow), cooling white → yellow → orange →
// red → black smoke
function cutFireball(g, S, x, y, r, t) {
  if (t > 5.5) return;
  const puffs = cutRand(S, 'fb', 18, q => [q() * Math.PI * 2, q(), 0.5 + q() * 0.7, q()]);
  for (const [a, u, w, ph] of puffs) {
    const grow = 1 - Math.exp(-t * 1.6), d = r * 0.9 * grow * u, rr = r * (0.45 + 1.1 * grow) * w * (1 + 0.15 * t);
    const px = x + Math.cos(a) * d + t * r * 0.12, py = y + Math.sin(a) * d - t * r * 0.05;
    const T = Math.exp(-(t + ph * 0.4) / 1.0);                     // how hot it still is
    const col = T > 0.65 ? [255, 250, 220] : T > 0.4 ? [255, 200, 90] : T > 0.22 ? [240, 110, 30] : T > 0.1 ? [140, 50, 25] : [45, 38, 34];
    const al = (t < 3 ? 0.9 : 0.9 * (1 - (t - 3) / 2.5)) * (T > 0.1 ? 1 : 0.8);
    const gr = g.createRadialGradient(px, py, 0, px, py, rr);
    gr.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${al})`); gr.addColorStop(0.6, `rgba(${col[0] * 0.8 | 0},${col[1] * 0.7 | 0},${col[2] * 0.6 | 0},${al * 0.7})`); gr.addColorStop(1, `rgba(${col[0] * 0.5 | 0},${col[1] * 0.4 | 0},${col[2] * 0.4 | 0},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, Math.PI * 2); g.fill();
  }
}
// smoke and dust: grey puffs spreading out and drifting with the wind, thinning as they go
function cutSmoke(g, S, x, y, spread, t, alpha, n) {
  if (alpha <= 0 || t < 0) return;
  for (const [a, u, w, sh] of cutRand(S, 'sm' + n, n, q => [q() * Math.PI * 2, q(), 0.6 + q() * 0.8, 0.5 + q() * 0.5])) {
    const d = spread * (0.3 + u * (1 - Math.exp(-t * 0.6)) * 1.6), rr = spread * 0.5 * w * (1 + t * 0.25);
    const px = x + Math.cos(a) * d + t * spread * 0.18, py = y + Math.sin(a) * d - t * spread * 0.06;
    const gr = g.createRadialGradient(px, py, 0, px, py, rr);
    gr.addColorStop(0, `rgba(${60 * sh | 0},${55 * sh | 0},${52 * sh | 0},${alpha})`); gr.addColorStop(1, `rgba(40,36,34,0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, Math.PI * 2); g.fill();
  }
}
// from far out: smoke and dust still pouring out of the crater and trailing away, the finest of it out past the edge of
// the planet into space; the crater's glow on the ground round it
function cutPlume(g, S, x, y, r, P, t) {
  const ang = Math.atan2(y - P.y, x - P.x) + 0.6;                     // the wind carries it round
  for (let k = 0; k < 26; k++) {
    const f = ((k / 26) + t * 0.05) % 1, d = r * (0.3 + f * 4.5), w = r * (0.35 + f * 1.2);
    const px = x + Math.cos(ang) * d + Math.sin(k * 1.7) * r * 0.25 * f, py = y + Math.sin(ang) * d + Math.cos(k * 2.3) * r * 0.25 * f;
    const gr = g.createRadialGradient(px, py, 0, px, py, w); gr.addColorStop(0, `rgba(70,62,58,${0.32 * (1 - f)})`); gr.addColorStop(1, 'rgba(50,45,42,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, w, 0, Math.PI * 2); g.fill();
  }
  for (const [a, v, s] of cutRand(S, 'drift', 60, q => [q() * Math.PI * 2, 0.3 + q(), 1 + q() * 1.6])) {   // rock flung out into space, still flying
    const d = r * (1.2 + v * (3 + t * 0.6)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    if (Math.hypot(px - P.x, py - P.y) < P.r) continue;            // (over the planet it has landed)
    g.fillStyle = v > 0.9 ? 'rgba(255,140,60,0.8)' : 'rgba(120,105,92,0.85)'; g.fillRect(px, py, s, s);
  }
}
// where the planet is on screen now
function cutPlanetOnScreen() { const [x, y] = toScreen(DISK.cx, DISK.cy); return { x, y, r: DISK.R * cam.zoom }; }

// ---------- the texts ----------
const CUT_TEXT = {
  creative: ['You have broken the laws of this world.', 'Beware. Others may take notice.'],
  kings: (S, level) => {
    const n = S.rivals.length, names = S.rivals.map(r => r.short);
    const list = n === 2 ? names.join(' and ') : names.slice(0, -1).join(', ') + ' and ' + names[n - 1];
    if (n === 1) return level >= 2
      ? `The King of ${names[0]} has not slept since you defied him.\nHe has melted down his treasury to arm every soul that still draws breath in his land.\nThere is no wall he will not break, no price he will not pay.\nHe does not want your surrender. He wants you gone.`
      : `One crown still stands against you.\nThe King of ${names[0]} has seen you tear at the laws that hold this world together.\nHe has nothing left but his throne, his blade and his people,\nand he has staked every last one of them on your end.`;
    return level >= 2
      ? `You were warned. You did not listen.\nThe kings of ${list} have melted their crowns into war-helms and emptied every treasury into the forges.\nThere will be no truce, no tribute and no mercy.\nThey will not rest until your name is ash.`
      : `Word of your crime has crossed every border.\nThe rulers of ${list} have seen you break the laws that bind this world.\nOld wars are forgotten. Old grudges are buried.\nToday they stand as one, and they have sworn an oath: this world will not suffer you to live.`;
  },
  alienWarn: name => `HUMAN ${name.toUpperCase()}.\nYOU HAVE VIOLATED GALACTIC AND UNIVERSAL LAW.\nPREPARE TO BE ELIMINATED.`,
  wiped: 'You have been wiped off the face of the earth.',
  report: name => `Sir. ${name} has broken this world's laws.\nThey are a danger to this world... and must be terminated.`,
  destroy: 'Destroy it all.',
  gone: name => `${name} has been wiped out of existence.`,
};

// ---------- the scenes ----------
// every part: d (seconds), cam(e, t, S) to move the camera (e: 0 … 1 through the part), draw(g, e, t, S), cover: the
// scene's own picture covers the whole screen (the game isn't drawn)
const cutOut = d => ({ d, cam: e => cutCam(CUT.v0, cutPlanet(1), cE(e)) });   // from your view out to the whole planet
const CUT_SCENES = {
  // 1) creative mode switched on
  creative: [
    cutOut(4),
    { d: 1.5, cam: e => cutCam(cutPlanet(1), cutPlanet(1.6), cE(e)) },
    { d: 4, cam: () => cutCam(cutPlanet(1.6), cutPlanet(1.6), 1),
      draw: (g, e, t, S) => {
        const [x, y] = toScreen(S.main.x, S.main.y), far = Math.hypot(cw, ch);
        g.fillStyle = `rgba(255,30,20,${0.35 * Math.max(0, 1 - t * 2)})`; g.fillRect(0, 0, cw, ch);   // a red flash
        for (let k = 0; k < 3; k++) { const tt = t - k * 0.45, r = tt > 0 ? Math.pow(tt / 3.2, 1.15) * far * 1.25 : 0; cutRing(g, x, y, r, 18 + r * 0.05, 'rgba(255,40,30,0.95)', 1 - tt / 3.4); }
        cutBoom(g, x, y, 22 * Math.max(0, 1 - t), 1 - t);
      } },
    { d: 6, cam: () => cutCam(cutPlanet(1.6), cutPlanet(1.6), 1),
      draw: (g, e, t) => { g.fillStyle = `rgba(0,0,0,${0.5 * c01(t / 0.6)})`; g.fillRect(0, 0, cw, ch);   // the world dims under the words
        cutText(g, CUT_TEXT.creative[0], cutN(t, 30), { y: 0.42, size: 26, color: '#ffe6e0', glow: 'rgba(255,40,30,0.9)', caps: true, band: 0 });
        if (t > 2.2) cutText(g, CUT_TEXT.creative[1], cutN(t - 2.2, 30), { y: 0.57, size: 22, color: '#ff6a5a', glow: 'rgba(255,0,0,0.9)', band: 0 }); } },
    { d: 0.6, cam: e => cutCam(cutPlanet(1.6), CUT.v0, e * e * e) },
  ],
  // 2) the kings (level 1; kings2 and kings3 are the harsher repeats)
  kings: null, kings2: null, kings3: null,
  // 3) the alien warship burns your land away
  aliens: [
    cutOut(4),
    { d: 1.2, cam: e => cutCam(cutPlanet(1), cutPlanet(1.8), cE(e)) },
    { d: 3, cam: () => cutCam(cutPlanet(1.8), cutPlanet(1.8), 1),
      draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw, s = Math.min(cw * 0.55, P.r * 1.25), k = cE(e);
        // it pulls up beside the planet, its nose turned toward it (below it on a tall phone screen)
        const st = tall ? { x: P.x, y: P.y + P.r + s * 0.78, a: -Math.PI / 2 } : { x: P.x + P.r + s * 0.85, y: P.y, a: Math.PI };
        const from = tall ? { x: P.x + s * 0.3, y: ch + s } : { x: cw + s, y: P.y - s * 0.3 };
        S.ship = { x: cLerp(from.x, st.x, k), y: cLerp(from.y, st.y, k), s, a: st.a };
        cutAlienShip(g, S.ship.x, S.ship.y, s, t, st.a); } },
    { d: 6.5, cam: () => cutCam(cutPlanet(1.8), cutPlanet(1.8), 1),
      draw: (g, e, t, S) => { cutAlienShip(g, S.ship.x, S.ship.y, S.ship.s, t + 3, S.ship.a, { fire: 0.2 + 0.2 * Math.sin(t * 3) });
        cutText(g, CUT_TEXT.alienWarn(S.main.name), cutN(t, 22), { y: 0.12, size: 19, color: '#7dff9e', glow: 'rgba(40,255,120,0.9)', font: CUT_MONO, jitter: 1.4 }); } },
    // it comes down over your land and hangs there, high up, its shadow on the ground below, its nose on the target
    { d: 3.8, cam: (e, t, S) => cutCam(cutPlanet(1.8), { x: S.main.x, y: S.main.y, zoom: cutPlanetZoom(1) * 2.6 }, cE(e)),
      draw: (g, e, t, S) => { const [x, y] = toScreen(S.main.x, S.main.y), k = cE(e), s1 = Math.min(cw, ch) * 0.5;
        const hx = x - s1 * 0.15, hy = y - Math.min(ch * 0.26, s1 * 0.75), aim = Math.atan2(y - hy, x - hx);
        let da = aim - S.ship.a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        S.over = { x: cLerp(S.ship.x, hx, k), y: cLerp(S.ship.y, hy, k), s: cLerp(S.ship.s, s1, k), a: S.ship.a + da * k };
        cutAlienShip(g, S.over.x, S.over.y, S.over.s, t + 9.5, S.over.a, { shadow: k }); } },
    // the beam: the gun charges, the beam burns into the ground; the ground at the spot glows, then boils
    { d: 2.4, cam: (e, t, S) => cutCam(cutNear(S), cutNear(S), 1),
      draw: (g, e, t, S) => { const [x, y] = toScreen(S.main.x, S.main.y), O = S.over, nx = O.x + Math.cos(O.a) * O.s * 0.5, ny = O.y + Math.sin(O.a) * O.s * 0.5;
        const ch0 = c01(t / 0.6), on = t > 0.6, w = on ? (7 + 5 * Math.sin(t * 40)) * Math.min(1, (t - 0.6) * 5) : 0, heat = c01((t - 0.6) / 1.8);
        if (on) {
          const hr = cutCraterPx(S) * (0.15 + 0.6 * heat);          // the patch of ground heating up round the spot
          const hg = g.createRadialGradient(x, y, 0, x, y, hr); hg.addColorStop(0, `rgba(255,250,220,${0.9 * heat + 0.1})`); hg.addColorStop(0.3, `rgba(255,170,60,${0.8 * heat})`); hg.addColorStop(1, 'rgba(120,20,0,0)');
          g.fillStyle = hg; g.beginPath(); g.arc(x, y, hr, 0, Math.PI * 2); g.fill();
          g.save(); g.lineCap = 'round'; g.shadowColor = '#3dff7a'; g.shadowBlur = 30;
          g.strokeStyle = 'rgba(80,255,130,0.5)'; g.lineWidth = w * 3; g.beginPath(); g.moveTo(nx, ny); g.lineTo(x, y); g.stroke();
          g.strokeStyle = '#eaffef'; g.lineWidth = w; g.stroke(); g.restore();
          cutSmoke(g, S, x, y, cutCraterPx(S) * 0.5, t - 0.6, 0.35 * heat, 6);   // steam and smoke boiling off
        }
        cutAlienShip(g, O.x, O.y, O.s, t + 13.3, O.a, { shadow: 1, fire: ch0 }); } },
    // the blast: a blinding flash; a fireball that swells, rises and cools from white to orange to black smoke; a shock
    // wave running out over the ground; rock thrown out in every direction, landing in a ring; the land under it all is
    // gone (from here on the planet is drawn bare, with the crater where the beam struck)
    { d: 6.5, cover: true, cam: (e, t, S) => cutCam(cutNear(S), { x: S.main.x, y: S.main.y, zoom: cutPlanetZoom(1) * 2 }, cE(c01((t - 1.5) / 5))),
      draw: (g, e, t, S) => {
        const shake = Math.max(0, 1 - t / 1.4) * 9; g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        cutSky(g); cutBarePlanet(g);
        const [x, y] = toScreen(S.main.x, S.main.y), r = cutCraterPx(S), P = cutPlanetOnScreen();
        cutCrater(g, S, x, y, r, P, { heat: 1, age: t, show: c01((t - 1.2) / 2.5) });
        cutEjecta(g, S, x, y, r, t);
        // the shock wave: fast at first, slowing as it spreads (a blast wave grows like t^0.4); bright at its front, dust behind it
        const sr = r * 6 * Math.pow(c01(t / 5), 0.4);
        cutRing(g, x, y, sr, 4 + sr * 0.04, 'rgba(255,240,220,0.85)', 1 - c01(t / 4.5));
        cutRing(g, x, y, sr * 0.93, sr * 0.08, 'rgba(120,90,70,0.45)', 1 - c01(t / 5));
        cutSmoke(g, S, x, y, r * 1.6, t - 0.6, 0.7 * c01((t - 0.6) / 1.4) * (1 - c01((t - 3) / 3.5)), 22);   // the smoke rises behind the fire, then thins
        cutFireball(g, S, x, y, r, t);
        g.restore();
        if (t < 0.7) { g.fillStyle = `rgba(255,255,245,${1 - t / 0.7})`; g.fillRect(0, 0, cw, ch); }   // the flash
        const O = S.over, k = cE(c01(t / 2));       // the ship climbs away, its shadow fading in the glare
        if (O && k < 1) cutAlienShip(g, O.x - k * cw * 0.2, O.y - k * ch * 0.7, O.s * (1 + 0.4 * k), t + 15.7, O.a - k * 0.6, { shadow: Math.max(0, 1 - 2 * k) });
      } },
    // the smoke clears from the crater; the light slowly goes
    { d: 3.2, cover: true, cam: (e, t, S) => { const z = cutPlanetZoom(1) * 2; cam.x = S.main.x; cam.y = S.main.y; cam.zoom = z; },
      draw: (g, e, t, S) => { cutSky(g); cutBarePlanet(g); const [x, y] = toScreen(S.main.x, S.main.y), r = cutCraterPx(S), P = cutPlanetOnScreen();
        cutCrater(g, S, x, y, r, P, { heat: 1 - 0.15 * e, age: 6.5 + t, show: 1 });
        cutEjecta(g, S, x, y, r, 6.5 + t);
        cutSmoke(g, S, x, y, r * 1.6, 6.5 + t, 0.25 * (1 - e), 18);
        cutFade(g, cE(e)); } },
    // the planet again: bare, nothing left on it, and where your land was a vast crater with the molten rock showing,
    // smoke and dust still pouring up out of it and drifting off into space
    { d: 9, cover: true, cam: e => { cam.x = DISK.cx + DISK.R * cLerp(-0.3, 0.25, e); cam.y = DISK.cy + DISK.R * 0.05; cam.zoom = cutPlanetZoom(1.15); setCamRot(CUT.v0.rot + e * 0.22); },
      draw: (g, e, t, S) => {
        cutSky(g);
        const P = cutBarePlanet(g), [x, y] = toScreen(S.main.x, S.main.y), r = cutCraterPx(S);
        cutCrater(g, S, x, y, r, P, { heat: 0.85, age: 10 + t, show: 1 });
        cutPlume(g, S, x, y, r, P, t);
        cutFade(g, 1 - c01(t / 1.6));
        if (t > 3) cutText(g, CUT_TEXT.wiped, cutN(t - 3, 26), { y: 0.86, size: 22, color: '#fff', glow: 'rgba(255,90,40,0.8)' });
      } },
  ],
  // 4) the galaxy: someone far away gives the order, and the world falls into a black hole
  galaxy: [
    cutOut(4),
    { d: 5, cam: e => cutCam(cutPlanet(1), { x: DISK.cx, y: DISK.cy, zoom: cutPlanetZoom(1) / 600 }, e * e) },
    { d: 1.2, cover: true, draw: (g, e) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 7, [fx, fy] = GAL.solFrac(); g.globalAlpha = e; g.drawImage(G, cw / 2 - s / 2 - fx * s, ch / 2 - s / 2 - fy * s, s, s); g.globalAlpha = 1; } },   // (it starts on the Sun)
    { d: 6, cover: true, draw: (g, e) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 7 * Math.pow(1.1 / 7, cE(e)), [fx, fy] = GAL.solFrac(), k = 1 - cE(e); g.drawImage(G, cw / 2 - s / 2 - fx * s * k, cLerp(ch / 2, ch * 0.42, cE(e)) - s / 2 - fy * s * k, s, s); } },
    { d: 2, cover: true, draw: (g, e) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 1.1; g.drawImage(G, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s); cutCockpit(g, e); } },
    { d: 3, cover: true, draw: (g, e, t) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 1.1; g.drawImage(G, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s); cutCockpit(g, 1);
        cutAlien(g, cLerp(-cw * 0.3, cw * 0.24, cE(e)), ch * 0.95, Math.min(ch * 0.55, cw * 0.8), t / 3); } },
    { d: 6.5, cover: true, draw: (g, e, t, S) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 1.1; g.drawImage(G, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s); cutCockpit(g, 1);
        cutAlien(g, cw * 0.24, ch * 0.95, Math.min(ch * 0.55, cw * 0.8), 0, Math.sin(t * 14) > 0 && t < 5 ? 1 : 0);
        cutText(g, CUT_TEXT.report(S.main.name), cutN(t, 24), { y: 0.12, size: 18, color: '#9effb6', glow: 'rgba(40,255,120,0.7)', font: CUT_MONO }); } },
    { d: 4.5, cover: true, draw: (g, e, t) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 1.1; g.drawImage(G, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s); cutCockpit(g, 1);
        cutAlien(g, cw * 0.24, ch * 0.95, Math.min(ch * 0.55, cw * 0.8));
        cutHand(g, c01(t / 1.6));
        if (t > 1.9) cutText(g, CUT_TEXT.destroy, cutN(t - 1.9, 9), { y: 0.14, size: 34, color: '#ffdddd', glow: 'rgba(255,0,0,0.9)', caps: true }); } },
    { d: 2, cover: true, draw: (g, e) => { cutSky(g); const G = cutGalaxy(), s = Math.min(cw, ch) * 1.1; g.drawImage(G, cw / 2 - s / 2, ch * 0.42 - s / 2, s, s); cutCockpit(g, 1); cutAlien(g, cw * 0.24, ch * 0.95, Math.min(ch * 0.55, cw * 0.8)); cutHand(g, 1); cutFade(g, e); } },
    { d: 5, cover: true, draw: g => cutFade(g, 1) },
    { d: 4.5, cam: e => cutCam(cutPlanet(1.05), cutPlanet(1.7), cE(e) * 0.6), draw: (g, e) => cutFade(g, 1 - c01(e * 2.5)) },
    { d: 3, cam: e => cutCam(cutPlanet(1.05), cutPlanet(1.7), 0.6 + 0.4 * cE(e)),
      draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw, s = Math.min(cw * (tall ? 0.85 : 0.5), P.r * 2.4), k = cE(e);
        // it rises up beside the planet (below it on a tall phone screen) and turns its cannon on it
        const st = tall ? { x: P.x, y: P.y + P.r * 1.45 + s * 0.5, a: -Math.PI / 2 } : { x: P.x + P.r * 1.5 + s * 0.55, y: P.y, a: Math.PI };
        const from = tall ? { x: P.x, y: ch + s * 0.8 } : { x: cw + s, y: P.y };
        S.dn = { x: cLerp(from.x, st.x, k), y: cLerp(from.y, st.y, k), s, a: st.a }; cutDreadnought(g, S.dn.x, S.dn.y, s, t, 0, st.a); } },
    { d: 1.6, cam: () => cutCam(cutPlanet(1.05), cutPlanet(1.7), 1),
      draw: (g, e, t, S) => { cutDreadnought(g, S.dn.x, S.dn.y, S.dn.s, t + 3, e, S.dn.a); } },
    { d: 1.4, cam: () => cutCam(cutPlanet(1.05), cutPlanet(1.7), 1),
      draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), D = S.dn, nx = D.x + Math.cos(D.a) * D.s * 0.52, ny = D.y + Math.sin(D.a) * D.s * 0.52;
        const gx = P.x - Math.cos(D.a) * P.r * 1.3, gy = P.y - Math.sin(D.a) * P.r * 1.3;   // it stops between the ship and the planet
        S.bh = { x: cLerp(nx, gx, cE(e)), y: cLerp(ny, gy, cE(e)) };
        cutDreadnought(g, D.x, D.y, D.s, t + 4.6, 1 - e, D.a);
        cutBlackHole(g, S.bh.x, S.bh.y, P.r * cLerp(0.04, 0.16, e), t);
        if (e > 0.98 && !S.snap) {                  // a picture of the planet as it is, to pull into the hole
          const s = document.createElement('canvas'), R = Math.ceil(P.r * 1.08 * dpr);
          s.width = s.height = R * 2; s.getContext('2d').drawImage(canvas, P.x * dpr - R, P.y * dpr - R, R * 2, R * 2, 0, 0, R * 2, R * 2);
          S.snap = { c: s, x: P.x, y: P.y, r: P.r * 1.08 };
        } } },
    { d: 6, cover: true, draw: (g, e, t, S) => {
        cutSky(g);
        const sn = S.snap, B = S.bh, k = cE(e);
        cutDreadnought(g, S.dn.x - Math.cos(S.dn.a) * t * S.dn.s * 0.04, S.dn.y - Math.sin(S.dn.a) * t * S.dn.s * 0.04, S.dn.s, t + 6, 0, S.dn.a);   // it backs away
        if (sn) {                                   // the planet stretched toward the hole, turning, shrinking into it
          const x = cLerp(sn.x, B.x, k * k), y = cLerp(sn.y, B.y, k * k), sc = Math.max(0, 1 - k * 1.02);
          const ang = Math.atan2(B.y - sn.y, B.x - sn.x);
          g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc * (1 + 0.9 * k), sc * (1 - 0.35 * k)); g.rotate(-ang + k * 3);
          g.drawImage(sn.c, -sn.r, -sn.r, sn.r * 2, sn.r * 2); g.restore();
          const rr = mulberry32(3);
          for (let m = 0; m < 60; m++) { const a = rr() * Math.PI * 2 + t * (1 + rr()), d = sn.r * (1.4 - k) * rr() + 6; g.fillStyle = rr() < 0.5 ? '#5a7fb0' : '#7a6a50'; g.fillRect(B.x + Math.cos(a) * d * 1.6, B.y + Math.sin(a) * d * 0.6, 2, 2); }
        }
        const P0 = sn ? sn.r : 60;
        cutBlackHole(g, B.x, B.y, P0 * 0.15 * (1 + 0.6 * Math.sin(k * Math.PI)), t);
      } },
    { d: 6, cover: true, draw: (g, e, t, S) => {
        cutSky(g);
        const B = S.bh, P0 = S.snap ? S.snap.r : 60;
        cutBlackHole(g, B.x, B.y, P0 * 0.15 * (1 - cE(c01(e * 1.3))), t + 6);
        if (t > 1.2) cutText(g, CUT_TEXT.gone(S.main.name), cutN(t - 1.2, 22), { y: 0.82, size: 22, color: '#e8dcff', glow: 'rgba(150,60,255,0.9)' });
      } },
  ],
};
// ---------- the opening (2026-12-01): once per device, out to the whole galaxy and back to the Earth ----------
// The quote is W. F. Trotter's 1910 translation of Blaise Pascal's Pensées (fragment 72), in the public domain; its parts
// are shown in order, with the passages between them left out.
const INTRO_KEY = 'gt-intro-seen';
const INTRO = { out: 17, hold: 7, back: 17, tail: 3.5 };     // seconds: zooming out, on the whole galaxy, zooming in, the quote's last words
const INTRO_QUOTE = [                                         // [from, to] in seconds from the start
  [1.0, 6.2, 'Let man then contemplate the whole of nature in her full and grand majesty,'],
  [6.6, 11.6, 'let the earth appear to him a point in comparison with the vast circle described by the sun;'],
  [12.0, 18.6, 'and let him wonder at the fact that this vast circle is itself but a very fine point in comparison with that described by the stars in their revolution round the firmament.'],
  [19.0, 24.4, 'It is an infinite sphere, the centre of which is everywhere, the circumference nowhere.'],
  [24.8, 30.0, 'Returning to himself, let man consider what he is in comparison with all existence;'],
  [30.4, 35.6, 'let him regard himself as lost in this remote corner of nature.'],
  [36.0, 44.5, 'What is a man in the Infinite?\n— Blaise Pascal, Pensées'],
];
// the view between the Earth and the whole galaxy at f (0 = the Earth view a, 1 = the galaxy b): the zoom changes evenly in
// steps of scale, and the middle of the screen moves in step with how wide the view is, so the Earth stays in sight until
// the view is far wider than the gap
function introView(a, b, f) {
  const z = a.zoom * Math.pow(b.zoom / a.zoom, f);
  const k = (1 / z - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom);
  cam.zoom = z; cam.x = cLerp(a.x, b.x, k); cam.y = cLerp(a.y, b.y, k);
}
function introEnds(S) {
  if (!S.earth) {
    const hole = GAL.stars.find(s => s.cls === 'SMBH'), [gx, gy] = GAL.starXY(hole), sun = GAL.stars.find(s => s.sol), [sx, sy] = GAL.starXY(sun);
    const R = Math.hypot(gx - sx, gy - sy) * 1.5;               // the Sun is a third of the way out: the disc's radius
    S.earth = cutPlanet(1);
    const z = Math.min(cw, ch * 0.8) / (2.25 * R);
    S.galaxy = { x: gx, y: gy + ch * 0.08 / z, zoom: z };       // a little above the middle, clear of the words
  }
  return S;
}
const introEase = e => (1 - Math.cos(Math.PI * c01(e))) / 2;   // slow away, slow arriving
function introQuote(g, t) {
  for (const [a, b, txt] of INTRO_QUOTE) {
    if (t < a || t > b) continue;
    const al = Math.min(1, (t - a) / 1.6, (b - t) / 1.6);
    g.save(); g.globalAlpha = c01(al);
    cutText(g, txt, 1e9, { y: 0.85, size: Math.min(24, cw / 18), weight: 'italic 400', band: 0.55, color: '#efe6cf', glow: 'rgba(255,240,200,0.25)' });
    g.restore();
  }
}
CUT_SCENES.intro = [
  { d: INTRO.out, cam: (e, t, S) => { introEnds(S); introView(S.from, S.galaxy, Math.pow(introEase(e), 1.7)); },   // (2026-12-16) slowly at first, then faster
    draw: (g, e, t, S) => { if (S.art) titleArt(g, 1 - c01(t / 3), CUT.t); introQuote(g, t); } },
  { d: INTRO.hold, cam: (e, t, S) => { introEnds(S); cutCam(S.galaxy, { ...S.galaxy, zoom: S.galaxy.zoom * 1.06 }, e); }, draw: (g, e, t) => introQuote(g, INTRO.out + t) },
  { d: INTRO.back, cam: (e, t, S) => { introEnds(S); introView(S.earth, { ...S.galaxy, zoom: S.galaxy.zoom * 1.06 }, 1 - introEase(e)); }, draw: (g, e, t) => introQuote(g, INTRO.out + INTRO.hold + t) },
  { d: INTRO.tail, cam: (e, t, S) => { introEnds(S); cutCam(S.earth, S.earth, 0); }, draw: (g, e, t) => introQuote(g, INTRO.out + INTRO.hold + INTRO.back + t) },
];
// played once per device (any player, new or old, the first time they open the game after this was added); never on a
// copy someone sent; the game waits while it plays. `then` runs afterwards (the tutorial's offer, an owed cutscene)
// (2026-12-16, owner: the opening "shows for every new world"; it was once per device) a new world, not a copy someone
// sent, not a multiplayer game (the game would wait for one player only), not the test lab
function introWanted() {
  if (params.has('shared') || MP.role || LAB) return false;
  if (navigator.webdriver && !params.has('introtest')) return false;   // the tests' browsers (except the one that tests this)
  return !RESUME || noSave;
}
function introPlay(fromTitle) {
  musIntro();
  if (WORLD !== 0) viewWorld(0);
  const from = { x: cam.x, y: cam.y, zoom: cam.zoom };
  cutStart('intro', { done: () => { musHideButton(); try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* private mode */ } if (typeof tip === 'function') setTimeout(() => tip('tutorial'), 1500); } });
  CUT.S.from = from; CUT.S.art = !!fromTitle;
  introEnds(CUT.S);
  CUT.v0 = { x: CUT.S.earth.x, y: CUT.S.earth.y, zoom: CUT.S.earth.zoom, rot: cam.rot };   // it ends on the whole Earth
}
// ---------- the first colony ship (2026-12-16, owner: "when the first colony ship to another planet is launched it should
// trigger a cutscene lasting 30ish seconds and a song I will give you called shower should play, after that point it will
// be incorporated as regular music for the game in that playthrough. It does not play before that point.") Once per game.
// The camera eases onto the pad, the rocket lifts off, the view pulls out (slowly, then faster) until the world it's bound
// for is in sight, and the rocket crosses to it. main: { x, y (the pad), w (the world it flies to), name (that world's) }
const COLONY_CUT = { pad: 4, lift: 7, out: 9, cross: 8, back: 2 };   // seconds (the AI's)
function colonyFirst(fx, fy, w) {
  const st = cutState();
  musFlags().colony = 1;                            // Shower joins the music from now on
  if (st.seen.colony || !WORLDS[w]) return;
  st.seen.colony = true;
  cutPlay('colony', { main: { x: fx, y: fy, w, name: WORLDS[w].name } });
}
// where the world w is in the sky of the world in hand (game units), or null
function colonyTarget(w) {
  if (WORLD) return typeof skyWorldPos === 'function' ? skyWorldPos(w) : null;
  const B = WORLDS[w] && LOCK[WORLDS[w].body];
  return B ? B.pos() : null;
}
// a view that shows both the world in hand and the target (or just the whole world)
function colonyWide(S) {
  const T = colonyTarget(S.main.w);
  if (!T) return cutPlanet(2.4);
  const cx = (DISK.cx + T[0]) / 2, cy = (DISK.cy + T[1]) / 2, span = Math.hypot(T[0] - DISK.cx, T[1] - DISK.cy) + DISK.R * 2.6;
  return { x: cx, y: cy, zoom: Math.min(cw, ch) / span };
}
// a rocket on the overlay: nose along ang (screen radians), its flame behind
function cutRocket(g, x, y, ang, s, fire) {
  g.save(); g.translate(x, y); g.rotate(ang + Math.PI / 2); g.scale(s, s);
  if (fire > 0) {
    const fl = 10 + 8 * fire + Math.random() * 4;
    const gr = g.createLinearGradient(0, 6, 0, 6 + fl); gr.addColorStop(0, 'rgba(255,250,220,0.95)'); gr.addColorStop(0.4, 'rgba(255,170,60,0.85)'); gr.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-3, 6); g.quadraticCurveTo(0, 6 + fl * 1.2, 3, 6); g.closePath(); g.fill();
  }
  g.fillStyle = '#e9edf2'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(4.2, -6, 3.6, 6); g.lineTo(-3.6, 6); g.quadraticCurveTo(-4.2, -6, 0, -12); g.fill();
  g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(2.6, -9, 2.9, -7); g.lineTo(-2.9, -7); g.quadraticCurveTo(-2.6, -9, 0, -12); g.fill();
  g.fillStyle = '#5c6b7a'; g.beginPath(); g.moveTo(3.6, 2); g.lineTo(6.5, 7.5); g.lineTo(3.4, 6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-3.6, 2); g.lineTo(-6.5, 7.5); g.lineTo(-3.4, 6); g.closePath(); g.fill();
  g.fillStyle = '#7fc8ff'; g.beginPath(); g.arc(0, -3.5, 1.4, 0, Math.PI * 2); g.fill();
  g.restore();
}
// the music: Shower, from the lift-off (with the music on)
function colonyMusic() {
  if (SND.muted || !SND.ctx || !MUS.el || !MUS_SONGS.shower) return;
  musFadeOut(1); MUS.next = null; MUS.gapUntil = 1e9;
  musStart({ mood: 'space', song: 'shower' });
  if (MUS.cur) MUS.cur.lab = true;                  // it plays to its end, whatever the mood does meanwhile
}
// how far along the rocket is while the view widens: a steady part of the screen ahead of the world (the share of the way)
function colonyAhead(S, z) {
  const T = colonyTarget(S.main.w) || [DISK.cx, DISK.cy - DISK.R * 8], span = Math.max(1, Math.hypot(T[0] - DISK.cx, T[1] - DISK.cy) - DISK.R * 1.05);
  return Math.min(0.35, 0.26 * Math.min(cw, ch) / z / span);
}
// the rocket on its way: f = 0 at the world's edge, 1 at the target; drawn where it really is, with its trail
function colonyFly(g, S, f, fire) {
  const T = colonyTarget(S.main.w) || [DISK.cx, DISK.cy - DISK.R * 8];
  const dx = T[0] - DISK.cx, dy = T[1] - DISK.cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const sx = DISK.cx + ux * DISK.R * 1.05, sy = DISK.cy + uy * DISK.R * 1.05, span = L - DISK.R * 1.05;
  const at = q => { const b = Math.sin(q * Math.PI) * span * 0.08; return [sx + ux * span * q - uy * b, sy + uy * span * q + ux * b]; };
  g.strokeStyle = 'rgba(255,220,160,0.4)'; g.lineWidth = 2; g.beginPath();
  for (let q = 0; q <= 24; q++) { const [wx, wy] = at(f * q / 24), [px, py] = toScreen(wx, wy); if (q) g.lineTo(px, py); else g.moveTo(px, py); }
  g.stroke();
  const [wx, wy] = at(f), [px, py] = toScreen(wx, wy), [nx, ny] = toScreen(...at(Math.min(1, f + 0.01)));
  cutRocket(g, px, py, Math.atan2(ny - py, nx - px), 0.8, fire);
}
const colonyPad = S => ({ x: S.main.x, y: S.main.y, zoom: Math.max(6, cutPlanetZoom(1) * 9) });
CUT_SCENES.colony = [
  { d: COLONY_CUT.pad, cam: (e, t, S) => cutCam(CUT.v0, colonyPad(S), cE(e)),
    draw: (g, e, t, S) => { const [x, y] = toScreen(S.main.x, S.main.y); cutRocket(g, x, y - 6, -Math.PI / 2, 1.4, 0);
      cutText(g, 'The first colony ship', cutN(t - 0.6, 24), { y: 0.2, size: 28, caps: true, band: 0.4, glow: 'rgba(255,220,150,0.5)' }); } },
  { d: COLONY_CUT.lift, cam: (e, t, S) => { if (t < 0.05 && !S.music) { S.music = true; colonyMusic(); } cutCam(colonyPad(S), cutPlanet(1.2), Math.pow(e, 2.2)); },
    draw: (g, e, t, S) => { const [x, y] = toScreen(S.main.x, S.main.y), rise = Math.pow(e, 1.7) * ch * 0.38;
      for (let k = 0; k < 14; k++) { const a = c01(1 - t / 3) * (0.5 - k * 0.03); if (a > 0) { g.fillStyle = `rgba(220,220,215,${a})`; g.beginPath(); g.arc(x + Math.sin(k * 2.3) * (10 + t * 9), y - 2 + Math.cos(k * 1.7) * 3, 6 + t * 5, 0, Math.PI * 2); g.fill(); } }
      g.strokeStyle = 'rgba(255,230,190,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y - 6 - rise); g.stroke();
      cutRocket(g, x, y - 6 - rise, -Math.PI / 2, 1.4 - 0.6 * e, 1);
      cutText(g, `Bound for ${S.main.name}`, cutN(t - 1, 24), { y: 0.2, size: 24, band: 0.35, glow: 'rgba(160,200,255,0.5)' }); } },
  { d: COLONY_CUT.out, cam: (e, t, S) => introView(cutPlanet(1.2), colonyWide(S), Math.pow(e, 1.8)),
    draw: (g, e, t, S) => colonyFly(g, S, colonyAhead(S, cam.zoom) * c01(e * 3), 0.7) },
  { d: COLONY_CUT.cross, cam: (e, t, S) => cutCam(colonyWide(S), colonyWide(S), 1),
    draw: (g, e, t, S) => { const f0 = colonyAhead(S, colonyWide(S).zoom); colonyFly(g, S, f0 + (1 - f0) * cE(e), 0.5);
      if (e > 0.85) { const T = colonyTarget(S.main.w); if (T) { const [tx, ty] = toScreen(T[0], T[1]); cutRing(g, tx, ty, 10 + 60 * (e - 0.85) / 0.15, 6, 'rgba(255,230,170,0.9)', 1 - (e - 0.85) / 0.15); } }
      cutText(g, 'A new world awaits', cutN(t - 2, 22), { y: 0.82, size: 24, band: 0.4, weight: 'italic 400', glow: 'rgba(255,240,200,0.3)' }); } },
  { d: COLONY_CUT.back, cam: (e, t, S) => introView(CUT.v0, colonyWide(S), 1 - cE(e)) },
];

// anything that would start while a scene plays waits for its end
const cutQueue = [];
function cutLater(fn) { if (CUT.on) { cutQueue.push(fn); return true; } return false; }

// the kings: zoom out, the words, then the hall and the kings drawing their swords (level 3 ends looking out at the
// alien warship, silently)
function cutKingScene(level) {
  const parts = [
    cutOut(4),
    { d: 0.6, cam: () => cutCam(CUT.v0, cutPlanet(1), 1) },
    { d: 0, cam: () => {} },                        // (the text part below sets its own length)
  ];
  parts[2] = { d: 14, cam: () => cutCam(CUT.v0, cutPlanet(1), 1),
    draw: (g, e, t, S) => {
      const txt = CUT_TEXT.kings(S, level);
      if (!S.tl) S.tl = txt.length / 30 + 2.5;      // the time it takes to write, and a moment to read it
      g.fillStyle = `rgba(0,0,0,${level >= 2 ? 0.45 : 0.3})`; g.fillRect(0, 0, cw, ch);
      if (level >= 2) { g.fillStyle = `rgba(120,0,0,${0.2 + 0.08 * Math.sin(t * 3)})`; g.fillRect(0, 0, cw, ch); }
      cutText(g, txt, cutN(t, 30), { y: 0.5, size: level >= 2 ? 21 : 20, color: level >= 2 ? '#ffd9cc' : '#f4ead2', glow: level >= 2 ? 'rgba(255,30,10,0.85)' : 'rgba(232,184,48,0.6)', band: 0.7 });
      // the text fades into the hall as it ends
      const a = c01((t - S.tl) / 1.2);
      if (a > 0) { g.globalAlpha = a; cutHall(g, S, level, 1); g.globalAlpha = 1; }
    } };
  parts.push({ d: 6.5, cover: true, draw: (g, e, t, S) => {
    cutHall(g, S, level, 1);
    cutKings(g, S, level, t);
    const title = S.rivals.length === 1 ? (level >= 2 ? 'THE LAST KING WILL NOT KNEEL' : 'THE LAST KING') : (level >= 2 ? 'THE WORLD IS AT WAR WITH YOU' : 'THE ALLIANCE OF KINGS');
    if (t > 3.6) cutText(g, title, cutN(t - 3.6, 18), { y: 0.06, size: 22, color: level >= 2 ? '#ff8a70' : '#e8b830', band: 0.35, glow: 'rgba(0,0,0,0.9)' });
  } });
  parts.push({ d: 1.4, cover: true, draw: (g, e, t, S) => { cutHall(g, S, level, 1); cutKings(g, S, level, 6.5 + t); cutFade(g, e); } });
  if (level >= 3) {                                 // the third time: far out in space, something has been watching
    const far = () => { const tall = ch > cw, d = tall ? [0.32, -0.95] : [0.95, -0.32], R = DISK.R;
      return { x: DISK.cx + d[0] * R * 12, y: DISK.cy + d[1] * R * 12, s: R * 1.4, a: Math.atan2(-d[1], -d[0]) }; };
    const outView = () => { const F = far(); return { x: (DISK.cx + F.x) / 2, y: (DISK.cy + F.y) / 2, zoom: Math.min(cw, ch) / (DISK.R * 2 * 8.4) }; };
    const ship = (g, t) => { const F = far(), [x, y] = toScreen(F.x, F.y); cutAlienShip(g, x, y, F.s * cam.zoom, t, F.a + cam.rot); };
    parts.push({ d: 0.8, cam: () => cutCam(CUT.v0, cutPlanet(1), 1), draw: (g, e, t) => { ship(g, t); cutFade(g, 1 - e); } });
    parts.push({ d: 10, cam: e => cutCam(cutPlanet(1), outView(), cE(e)), draw: (g, e, t) => ship(g, t + 0.8) });
    parts.push({ d: 3.5, cam: () => cutCam(cutPlanet(1), outView(), 1), draw: (g, e, t) => ship(g, t + 10.8) });
    parts.push({ d: 2.5, cam: () => cutCam(cutPlanet(1), outView(), 1), draw: (g, e, t) => { ship(g, t + 14.3); cutFade(g, e); } });
  }
  parts.push({ d: 0.5, draw: (g, e) => cutFade(g, 1 - e) });
  return parts;
}
CUT_SCENES.kings = cutKingScene(1);
CUT_SCENES.kings2 = cutKingScene(2);
CUT_SCENES.kings3 = cutKingScene(3);
// the kings' text part lasts as long as its words take: set when the scene starts (see cutStart's caller below)
function cutFitText() {
  for (const id of ['kings', 'kings2', 'kings3']) {
    const lvl = id === 'kings' ? 1 : id === 'kings2' ? 2 : 3, P = CUT_SCENES[id][2];
    if (CUT.on && CUT.id === id) P.d = CUT_TEXT.kings(CUT.S, lvl).length / 30 + 2.5 + 1.3;
  }
}
// =====================================================================================================
// ---------- the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land ----------
// Previews first (owner: "make a preview link of the cutscenes so we can workshop all of them"): ?cutscene=velshari or
// ?cutscene=kraal (&on=moon or &on=aries: the world the hive-asteroid falls on, if you have it). Nothing in the game changes.
// =====================================================================================================
const cutTau = Math.PI * 2;
// the name of the world in hand, as the astronomers would say it
const cutWorldName = () => WORLD === 0 ? 'Earth' : (WORLDS[WORLD] ? WORLDS[WORLD].name.replace(/^the /, 'the ') : 'this world');
// a caravan-ring seen at a slant from above: a spinning metal wheel with lit windows on its outer face, the strip of land
// and golden spires on its inner face, spokes to a golden hub with a blue crystal heart. rev: 0 … 1 as it appears
function cutCaravanRing(g, x, y, R, t, rev = 1, ang = -0.28, tilt = 0.34) {
  if (rev <= 0) return;
  g.save(); g.translate(x, y); g.rotate(ang);
  const ry = R * tilt, th = Math.max(2, R * 0.075), spin = t * 0.12;
  const P = (a, k = 1) => [Math.cos(a) * R * k, Math.sin(a) * ry * k];
  g.globalAlpha = c01(rev * 1.3);
  // the far half (top): its inner face is seen, the inhabited strip with spires facing us
  g.lineCap = 'butt';
  g.strokeStyle = '#2c3038'; g.lineWidth = th * 1.6; g.beginPath(); g.ellipse(0, 0, R, ry, 0, Math.PI, cutTau); g.stroke();
  const land = g.createLinearGradient(0, -ry, 0, 0); land.addColorStop(0, '#3e6a3a'); land.addColorStop(1, '#88a85a');
  g.strokeStyle = land; g.lineWidth = th * 1.05; g.beginPath(); g.ellipse(0, th * 0.45, R * 0.985, ry * 0.98, 0, Math.PI, cutTau); g.stroke();
  for (let k = 0; k < 70; k++) {                    // golden spires along the inner strip, turning with the ring
    const a = Math.PI + ((k / 70 + spin / cutTau) % 1) * Math.PI, [px, py] = P(a, 0.985), h = th * (0.6 + 0.9 * ((k * 37) % 7) / 7);
    g.strokeStyle = k % 3 ? 'rgba(240,200,110,0.95)' : 'rgba(120,220,255,0.95)'; g.lineWidth = Math.max(0.7, th * 0.12);
    g.beginPath(); g.moveTo(px, py + th * 0.45); g.lineTo(px * 0.995, py + th * 0.45 + h * 0.8); g.stroke();
  }
  // spokes (far ones first) and the hub
  for (let k = 0; k < 6; k++) { const a = spin + k * cutTau / 6, [px, py] = P(a, 0.97);
    g.strokeStyle = Math.sin(a) < 0 ? 'rgba(140,150,165,0.75)' : 'rgba(0,0,0,0)'; g.lineWidth = Math.max(1, th * 0.28); g.beginPath(); g.moveTo(0, 0); g.lineTo(px, py); g.stroke(); }
  const hr = R * 0.12, hg = g.createRadialGradient(-hr * 0.3, -hr * 0.4, 0, 0, 0, hr);
  hg.addColorStop(0, '#fff2c0'); hg.addColorStop(0.5, '#d9a440'); hg.addColorStop(1, '#5a3c14');
  g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, hr, hr * 0.62, 0, 0, cutTau); g.fill();
  for (let k = 0; k < 8; k++) { const a = spin * 2 + k * cutTau / 8; g.fillStyle = 'rgba(255,240,190,0.9)'; g.fillRect(Math.cos(a) * hr * 1.05 - 1, Math.sin(a) * hr * 0.66 - 1, 2.2, 2.2); }   // docks
  const cg = g.createRadialGradient(0, 0, 0, 0, 0, hr * 0.5); cg.addColorStop(0, '#e8fbff'); cg.addColorStop(0.5, '#59d8ff'); cg.addColorStop(1, 'rgba(40,140,255,0)');
  g.fillStyle = cg; g.beginPath(); g.arc(0, 0, hr * 0.5, 0, cutTau); g.fill();
  for (let k = 0; k < 6; k++) { const a = spin + k * cutTau / 6, [px, py] = P(a, 0.97);
    if (Math.sin(a) >= 0) { g.strokeStyle = 'rgba(170,180,195,0.9)'; g.lineWidth = Math.max(1, th * 0.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(px, py); g.stroke(); } }
  // the near half (bottom): the outer face, lit metal with rows of windows
  const met = g.createLinearGradient(0, 0, 0, ry + th); met.addColorStop(0, '#5a606b'); met.addColorStop(0.6, '#a9b0ba'); met.addColorStop(1, '#40454e');
  g.strokeStyle = met; g.lineWidth = th * 2; g.beginPath(); g.ellipse(0, th * 0.5, R, ry, 0, 0, Math.PI); g.stroke();
  for (let row = 0; row < 3; row++) for (let k = 0; k < 120; k++) {
    const a = ((k / 120 + spin / cutTau) % 1) * Math.PI, [px, py] = P(a), on = (k * 13 + row * 7) % 9 !== 0;
    if (!on) continue;
    g.fillStyle = row === 1 ? 'rgba(255,214,140,0.95)' : 'rgba(255,240,200,0.7)';
    g.fillRect(px - 0.8, py + th * (0.05 + row * 0.42), Math.max(1, th * 0.18), Math.max(0.8, th * 0.12));
  }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(0.6, th * 0.15); g.beginPath(); g.ellipse(0, th * 0.5 - th, R, ry, 0, 0.15, Math.PI - 0.15); g.stroke();   // its top edge catching the light
  g.restore();
  if (rev < 1) {                                     // appearing: a shimmer of gold and blue light round it
    g.save(); g.globalCompositeOperation = 'lighter';
    const a = 1 - rev, hl = g.createRadialGradient(x, y, R * 0.2, x, y, R * 1.5);
    hl.addColorStop(0, `rgba(255,230,170,${0.55 * a})`); hl.addColorStop(0.6, `rgba(110,190,255,${0.3 * a})`); hl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hl; g.beginPath(); g.arc(x, y, R * 1.5, 0, cutTau); g.fill(); g.restore();
  }
}
// space folding open: stars smeared round a point, rings of light, a dark heart (s: 0 … 1 how far it has opened)
function cutFold(g, x, y, r, s, t) {
  if (s <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 40; k++) {                    // starlight pulled into arcs round the point
    const rr = r * (0.3 + (k * 0.618 % 1) * 1.4), a0 = k * 2.39 + t * (0.6 + (k % 5) * 0.15), len = 0.3 + s * 1.3;
    g.strokeStyle = `rgba(${200 + (k % 3) * 20},${215 + (k % 2) * 30},255,${0.35 * s})`; g.lineWidth = 1 + (k % 3) * 0.4;
    g.beginPath(); g.ellipse(x, y, rr, rr * 0.55, -0.28, a0, a0 + len); g.stroke();
  }
  for (let k = 0; k < 3; k++) { const p = (t * 0.7 + k / 3) % 1; cutRing(g, x, y, r * (0.2 + p * 1.6), 2 + 6 * (1 - p), 'rgba(140,200,255,0.9)', s * (1 - p) * 0.8); }
  g.restore();
  const dk = g.createRadialGradient(x, y, 0, x, y, r * 0.5 * s); dk.addColorStop(0, `rgba(0,0,6,${0.9 * s})`); dk.addColorStop(1, 'rgba(0,0,6,0)');
  g.fillStyle = dk; g.beginPath(); g.arc(x, y, r * 0.5 * s, 0, cutTau); g.fill();
}
// a magnetic-sail freighter: a speck of gold ship in a faint loop of glowing wire
function cutMagsail(g, x, y, s, a) {
  g.save(); g.globalAlpha = c01(a);
  g.strokeStyle = 'rgba(140,220,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, s, s * 0.45, -0.3, 0, cutTau); g.stroke();
  g.strokeStyle = 'rgba(140,220,255,0.18)'; g.beginPath(); for (let k = 0; k < 6; k++) { const q = k * cutTau / 6; g.moveTo(x, y); g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s * 0.45); } g.stroke();
  g.fillStyle = '#ffd77a'; g.fillRect(x - 2, y - 1, 4, 2);
  g.restore();
}
// a column of light from the sky to (x, y): w its width, a its strength
function cutBeamDown(g, x, y, w, a, t) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - w, 0, x + w, 0);
  gr.addColorStop(0, 'rgba(255,210,120,0)'); gr.addColorStop(0.35, `rgba(255,215,130,${0.35 * a})`); gr.addColorStop(0.5, `rgba(255,250,225,${0.85 * a})`); gr.addColorStop(0.65, `rgba(120,220,255,${0.35 * a})`); gr.addColorStop(1, 'rgba(120,220,255,0)');
  g.fillStyle = gr; g.fillRect(x - w, 0, w * 2, y);
  const pool = g.createRadialGradient(x, y, 0, x, y, w * 2.2); pool.addColorStop(0, `rgba(255,245,210,${0.8 * a})`); pool.addColorStop(1, 'rgba(255,200,100,0)');
  g.fillStyle = pool; g.beginPath(); g.ellipse(x, y, w * 2.2, w * 0.8, 0, 0, cutTau); g.fill();
  for (let k = 0; k < 40; k++) {                    // motes of light rising in the beam
    const p = (t * 0.35 + k * 0.137) % 1, px = x + Math.sin(k * 7.1 + t * 2) * w * 0.6, py = y - p * y;
    g.fillStyle = `rgba(255,240,200,${a * (1 - p)})`; g.fillRect(px, py, 2, 2);
  }
  g.restore();
}
// a Vel'Shari standing side on, facing left: feet at (x, y), h tall to the top of its crest. talk: its skin ripples
// with colour (how they speak); u: 0 … 1 as it forms in the beam
function cutVelshari(g, x, y, h, t, talk = 0, u = 1) {
  if (u <= 0) return;
  g.save(); g.translate(x, y); g.scale(h / 105, h / 105);
  g.globalAlpha = c01(u);
  const sway = Math.sin(t * 1.3) * 1.2;
  // shadow on the ground
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(18, 1, 40, 4, 0, 0, cutTau); g.fill();
  // the tail of eyed plumes, trailing back and down
  const plume = (x0, y0, x1, y1, cx, cy, col, eye) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#5a2d8a'); gr.addColorStop(0.55, col); gr.addColorStop(1, '#f2c14e');
    g.strokeStyle = gr; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(x1, y1, 4.2, 2.6, Math.atan2(y1 - cy, x1 - cx), 0, cutTau); g.fill();
    if (eye) { g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x1, y1, 2.2, 0, cutTau); g.fill(); g.fillStyle = '#1aa6a0'; g.beginPath(); g.arc(x1, y1, 1.2, 0, cutTau); g.fill(); g.fillStyle = '#0b2033'; g.beginPath(); g.arc(x1, y1, 0.55, 0, cutTau); g.fill(); }
  };
  plume(38, -42, 82, -30 + sway, 64, -48, '#d0402e', 1); plume(38, -40, 86, -14 + sway, 66, -34, '#8a3fd0', 1);
  plume(37, -38, 78, 0 + sway, 60, -22, '#1aa6a0', 1); plume(36, -37, 66, 4 + sway, 52, -14, '#d0402e', 1); plume(38, -44, 74, -44 + sway, 60, -56, '#e8a03a', 1);
  // legs: four, thin, with the knee bending backwards like a bird's, clawed feet
  const leg = (hx, hy, dx, shade) => {
    g.strokeStyle = shade; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 3.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - 5 + dx, -21); g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(hx - 5 + dx, -21); g.lineTo(hx + 4 + dx, -8); g.lineTo(hx - 1 + dx, -0.5); g.stroke();
    g.strokeStyle = '#d9c9a0'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx - 6 + dx, 0); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx - 4 + dx, 1.2); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx + 3 + dx, 0.6); g.stroke();
  };
  leg(30, -34, 2, '#3b2a6e'); leg(2, -36, -1, '#3b2a6e');            // the far legs, darker
  // the body: long and low behind, rising at the front; iridescent purple and blue, lit from above
  const sk = g.createLinearGradient(0, -60, 0, -26); sk.addColorStop(0, '#8fb4ff'); sk.addColorStop(0.35, '#6a5ad8'); sk.addColorStop(0.8, '#4a2c8a'); sk.addColorStop(1, '#2a1650');
  g.fillStyle = sk; g.beginPath(); g.moveTo(-6, -40); g.quadraticCurveTo(10, -52, 30, -48); g.quadraticCurveTo(44, -44, 40, -36); g.quadraticCurveTo(30, -27, 10, -29); g.quadraticCurveTo(-4, -30, -6, -40); g.fill();
  // chest and neck: the long curved neck with cream plates down its front
  g.fillStyle = sk; g.beginPath(); g.moveTo(-8, -36); g.quadraticCurveTo(-12, -52, -10, -62); g.quadraticCurveTo(-12, -76, -20, -86); g.lineTo(-13, -90); g.quadraticCurveTo(-2, -76, 0, -62); g.quadraticCurveTo(4, -50, 6, -40); g.closePath(); g.fill();
  g.fillStyle = '#e9dcb4'; for (let k = 0; k < 9; k++) { const q = k / 8, px = cLerp(-11, -19, q * q) - 1, py = cLerp(-44, -84, q); g.beginPath(); g.ellipse(px, py, 2.4, 2.1, 0.3, 0, cutTau); g.fill(); }
  // colour patterns rippling over the skin: how they talk
  if (talk > 0) for (let k = 0; k < 14; k++) {
    const p = (t * 1.6 + k * 0.23) % 1, px = cLerp(36, -8, p) + Math.sin(k) * 3, py = -40 + Math.sin(k * 2.3) * 6 - p * 8;
    const hue = (t * 120 + k * 40) % 360;
    g.fillStyle = `hsla(${hue},95%,70%,${0.8 * talk * Math.sin(p * Math.PI)})`; g.beginPath(); g.arc(px, py, 1.6 + (k % 3) * 0.6, 0, cutTau); g.fill();
  }
  leg(24, -32, 0, '#4b3590'); leg(-2, -34, 1, '#4b3590');             // the near legs
  // arms: slender, three clawed fingers, one hand raised in greeting
  g.strokeStyle = '#5a49b8'; g.lineCap = 'round'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-6, -60); g.lineTo(-16, -50); g.lineTo(-13, -40); g.stroke();
  const raise = c01(talk);
  g.beginPath(); g.moveTo(-4, -60); g.lineTo(-20, -60 - raise * 6); g.lineTo(-26, -66 - raise * 10); g.stroke();
  g.strokeStyle = '#e9dcb4'; g.lineWidth = 0.9; g.beginPath();
  for (const [hx, hy, a] of [[-13, -40, 1.5], [-26, -66 - raise * 10, -1.7]]) for (const d of [-0.5, 0, 0.5]) { g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a + d) * 4, hy + Math.sin(a + d) * 4); }
  g.stroke();
  // the gold harness and the contract crystal on the chest, glowing
  g.strokeStyle = '#e8b84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -64); g.quadraticCurveTo(-2, -52, 8, -46); g.stroke();
  const cr = g.createRadialGradient(-6, -56, 0, -6, -56, 7); cr.addColorStop(0, 'rgba(230,255,255,1)'); cr.addColorStop(0.4, 'rgba(90,220,255,0.9)'); cr.addColorStop(1, 'rgba(40,140,255,0)');
  g.fillStyle = cr; g.beginPath(); g.arc(-6, -56, 7, 0, cutTau); g.fill();
  g.fillStyle = '#bff4ff'; g.beginPath(); g.moveTo(-6, -59.5); g.lineTo(-3.5, -56); g.lineTo(-6, -52.5); g.lineTo(-8.5, -56); g.closePath(); g.fill();
  // the head: a bird's, a hooked cream beak, a big amber eye, a crest of long red and gold plumes swept back
  for (let k = 0; k < 6; k++) {
    const gr = g.createLinearGradient(-16, -94, 14, -104); gr.addColorStop(0, '#f2c14e'); gr.addColorStop(0.5, '#e0502e'); gr.addColorStop(1, '#9a1e22');
    g.strokeStyle = gr; g.lineWidth = 2.6 - k * 0.25; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-17, -93); g.quadraticCurveTo(-4, -104 - k * 1.5 + sway * 0.4, 12 + k * 2, -100 + k * 3.2 + sway); g.stroke();
  }
  const hd = g.createRadialGradient(-22, -92, 1, -19, -88, 9); hd.addColorStop(0, '#9ec2ff'); hd.addColorStop(1, '#4b3590');
  g.fillStyle = hd; g.beginPath(); g.ellipse(-19, -89, 8, 6, -0.25, 0, cutTau); g.fill();
  g.fillStyle = '#efe2bd'; g.beginPath(); g.moveTo(-25, -92); g.quadraticCurveTo(-36, -92, -38, -86); g.quadraticCurveTo(-37, -83, -35, -84); g.quadraticCurveTo(-33, -87, -25, -86); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,70,40,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-25, -88.5); g.lineTo(-35, -86.5); g.stroke();
  g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(-21, -91, 2.3, 0, cutTau); g.fill();
  g.fillStyle = '#1a0d02'; g.beginPath(); g.arc(-21.4, -91, 1.1, 0, cutTau); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-20.6, -92.2, 0.7, 0.7);
  // forming in the beam: bright scan lines over it
  if (u < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; g.fillStyle = 'rgba(255,240,200,0.6)'; for (let k = 0; k < 22; k++) g.fillRect(-40, -106 + k * 5 + ((t * 30) % 5), 130, 1.4); }
  g.restore();
}
// the hive-asteroid up close: a dark, pitted rock riddled with six-sided holes; things move inside them, thin legs reach
// out, and vents at its back burn pale fuel the hive makes in its own bodies. (x, y) centre, r its size, t time
function cutHiveRock(g, S, x, y, r, t, burn = 1) {
  const sh = cutRand(S, 'rock', 28, (q, i) => 0.78 + q() * 0.3);
  const rot = t * 0.08;
  // the exhaust: pulses of pale blue-white fire from the vents behind it
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const a = rot + Math.PI * 0.15 + (k - 1) * 0.35, vx = x + Math.cos(a) * r * 0.85, vy = y + Math.sin(a) * r * 0.85, pulse = 0.6 + 0.4 * Math.sin(t * 9 + k * 2);
    const L = r * (1.4 + 0.6 * pulse) * burn, ex = vx + Math.cos(a) * L, ey = vy + Math.sin(a) * L;
    const gr = g.createLinearGradient(vx, vy, ex, ey); gr.addColorStop(0, `rgba(230,250,255,${0.9 * burn})`); gr.addColorStop(0.3, `rgba(150,220,200,${0.5 * burn})`); gr.addColorStop(1, 'rgba(80,160,140,0)');
    g.strokeStyle = gr; g.lineWidth = r * 0.22 * pulse; g.lineCap = 'round'; g.beginPath(); g.moveTo(vx, vy); g.lineTo(ex, ey); g.stroke();
  }
  g.restore();
  // the rock
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); sh.forEach((k, i) => { const a = i / sh.length * cutTau, px = Math.cos(a) * r * k, py = Math.sin(a) * r * k * 0.86; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath();
  const rg = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); rg.addColorStop(0, '#6b5d52'); rg.addColorStop(0.55, '#3a302b'); rg.addColorStop(1, '#120e0d');
  g.fillStyle = rg; g.fill();
  g.save(); g.clip();
  // pits and old craters
  for (const [px, py, pr] of cutRand(S, 'pits', 26, q => [(q() - 0.5) * 1.8, (q() - 0.5) * 1.6, 0.04 + q() * 0.12])) {
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(px * r, py * r, pr * r, 0, cutTau); g.fill();
    g.strokeStyle = 'rgba(160,140,120,0.25)'; g.lineWidth = 1; g.beginPath(); g.arc(px * r - pr * r * 0.2, py * r - pr * r * 0.2, pr * r, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
  }
  // the hive's six-sided holes, faintly green inside, with glistening bodies shifting in them
  for (const [px, py, hr, ph] of cutRand(S, 'hex', 34, q => [(q() - 0.5) * 1.5, (q() - 0.5) * 1.3, 0.035 + q() * 0.05, q() * 9])) {
    const hx = px * r, hy = py * r, s2 = hr * r;
    g.fillStyle = '#050403'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * cutTau / 6; k ? g.lineTo(hx + Math.cos(a) * s2, hy + Math.sin(a) * s2) : g.moveTo(hx + Math.cos(a) * s2, hy + Math.sin(a) * s2); } g.closePath(); g.fill();
    const gl = g.createRadialGradient(hx, hy, 0, hx, hy, s2); gl.addColorStop(0, `rgba(120,255,90,${0.25 + 0.2 * Math.sin(t * 3 + ph)})`); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fill();
    if (Math.sin(t * 2.3 + ph) > 0.2) { g.fillStyle = 'rgba(190,200,160,0.7)'; g.fillRect(hx - s2 * 0.3 + Math.sin(t * 7 + ph) * s2 * 0.3, hy - s2 * 0.2, s2 * 0.25, s2 * 0.12); }   // a glint of wet chitin
    if (Math.sin(t * 1.7 + ph * 2) > 0.55) {             // a thin jointed leg reaching out and feeling the dark
      const a = ph + Math.sin(t * 5 + ph) * 0.4, L = s2 * 3;
      g.strokeStyle = '#1b1410'; g.lineWidth = Math.max(1, s2 * 0.18); g.lineJoin = 'round';
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * L * 0.6, hy + Math.sin(a) * L * 0.6 - s2); g.lineTo(hx + Math.cos(a + 0.6) * L, hy + Math.sin(a + 0.6) * L); g.stroke();
    }
  }
  const lt = g.createLinearGradient(-r, -r, r, r); lt.addColorStop(0, 'rgba(255,235,200,0.12)'); lt.addColorStop(0.45, 'rgba(0,0,0,0)'); lt.addColorStop(1, 'rgba(0,0,0,0.75)');
  g.fillStyle = lt; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);       // lit from the upper left, the far side in shadow
  g.restore();
  g.strokeStyle = 'rgba(220,200,170,0.35)'; g.lineWidth = Math.max(1, r * 0.02); g.beginPath(); sh.forEach((k, i) => { const a = i / sh.length * cutTau; if (a > Math.PI * 0.9 && a < Math.PI * 1.75) g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k * 0.86); }); g.stroke();   // the sunlit rim
  g.restore();
}
// a Kraal soldier up close, coming over the crater's rim: broad armoured head-shield edged with spines, a cluster of glossy
// eyes, huge hooked mandibles opening and closing, acid dripping and smoking where it falls, serrated forelegs raised.
// (x, y): the bottom middle; h: its height on screen; open: 0 … 1 how wide the mandibles gape
function cutKraal(g, x, y, h, t, open = 0.5) {
  g.save(); g.translate(x, y); g.scale(h / 100, h / 100);
  const chit = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#4a3a2c'); gr.addColorStop(0.45, '#1c1511'); gr.addColorStop(0.7, '#2c3a26'); gr.addColorStop(1, '#0a0807'); return gr; };
  const bob = Math.sin(t * 3) * 1.5;
  // the body behind: plated segments, spines along the back
  g.fillStyle = chit(-40, -60, 40, 0); g.beginPath(); g.ellipse(0, -18, 46, 22, 0, Math.PI, cutTau); g.fill();
  g.fillStyle = '#0d0a08'; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 10 - 3, -32 + Math.abs(k) * 2); g.lineTo(k * 10 + k * 1.5, -52 + Math.abs(k) * 4); g.lineTo(k * 10 + 3, -32 + Math.abs(k) * 2); g.fill(); }
  // forelegs: raised scythes with saw teeth, twitching
  for (const sd of [-1, 1]) {
    const tw = Math.sin(t * 6 + sd) * 3;
    g.strokeStyle = '#1a1410'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sd * 22, -30); g.lineTo(sd * 42, -62 + tw); g.lineTo(sd * 30, -92 + tw); g.stroke();
    g.strokeStyle = 'rgba(150,160,120,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sd * 21, -32); g.lineTo(sd * 40, -63 + tw); g.stroke();
    g.fillStyle = '#0a0807'; for (let k = 0; k < 6; k++) { const q = k / 6, px = cLerp(sd * 42, sd * 30, q), py = cLerp(-62, -92, q) + tw; g.beginPath(); g.moveTo(px, py); g.lineTo(px - sd * 6, py + 2); g.lineTo(px, py + 4); g.fill(); }
  }
  // the head-shield: wide, ridged, its edge lined with spines
  g.save(); g.translate(0, bob);
  g.fillStyle = chit(-30, -70, 30, -20); g.beginPath(); g.moveTo(-34, -40); g.quadraticCurveTo(-30, -74, 0, -78); g.quadraticCurveTo(30, -74, 34, -40); g.quadraticCurveTo(18, -30, 0, -28); g.quadraticCurveTo(-18, -30, -34, -40); g.fill();
  g.strokeStyle = 'rgba(170,190,140,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-24, -66); g.quadraticCurveTo(0, -76, 24, -66); g.moveTo(0, -77); g.lineTo(0, -46); g.stroke();
  g.fillStyle = '#0a0807'; for (let k = 0; k < 11; k++) { const a = Math.PI * (1.08 + k * 0.084), px = Math.cos(a) * 34, py = -40 + Math.sin(a) * 36; g.beginPath(); g.moveTo(px - 2, py); g.lineTo(px * 1.25, py * 1.12 - 4); g.lineTo(px + 2, py); g.fill(); }
  // the eyes: a cluster of small glossy black domes, each with a sick glint
  for (const [ex, ey, er] of [[-9, -50, 3.2], [9, -50, 3.2], [-15, -45, 2.4], [15, -45, 2.4], [-5, -57, 2], [5, -57, 2], [-12, -56, 1.6], [12, -56, 1.6]]) {
    g.fillStyle = '#020202'; g.beginPath(); g.arc(ex, ey, er, 0, cutTau); g.fill();
    g.fillStyle = 'rgba(255,60,40,0.55)'; g.beginPath(); g.arc(ex + er * 0.3, ey + er * 0.3, er * 0.35, 0, cutTau); g.fill();
    g.fillStyle = 'rgba(230,255,220,0.8)'; g.fillRect(ex - er * 0.45, ey - er * 0.5, er * 0.35, er * 0.35);
  }
  // antennae, whipping
  g.strokeStyle = '#120d0a'; g.lineWidth = 1.4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 6, -70); g.quadraticCurveTo(sd * 30, -110 + Math.sin(t * 4 + sd) * 8, sd * 60 + Math.sin(t * 3) * 6, -118); g.stroke(); }
  // the mouth: palps working, and the mandibles: two great curved hooks with inner teeth
  g.fillStyle = '#3a1512'; g.beginPath(); g.ellipse(0, -30, 10 * (0.4 + open), 6, 0, 0, cutTau); g.fill();
  g.strokeStyle = '#2a1e16'; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 4, -32); g.quadraticCurveTo(sd * 8, -24 + Math.sin(t * 9) * 2, sd * 5, -18); g.stroke(); }
  for (const sd of [-1, 1]) {
    const o = 0.25 + open * 0.55;
    g.save(); g.translate(sd * 15, -31); g.rotate(sd * o * 1.2); g.scale(1.55, 1.55);
    const mg = g.createLinearGradient(0, 0, sd * 10, 30); mg.addColorStop(0, '#3a2c20'); mg.addColorStop(1, '#0b0806');
    g.fillStyle = mg; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(sd * 22, 4, sd * 6, 34); g.quadraticCurveTo(sd * 2, 26, sd * 6, 20); g.quadraticCurveTo(sd * 10, 6, -sd * 2, 4); g.closePath(); g.fill();
    g.fillStyle = '#d8d2b0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sd * (3 + k), 8 + k * 6); g.lineTo(-sd * (1 - k * 0.3), 10 + k * 6); g.lineTo(sd * (4 + k), 12 + k * 6); g.fill(); }
    // acid at the tip: a glowing drop, falling and smoking
    const dp = (t * 0.9 + (sd > 0 ? 0.5 : 0)) % 1;
    g.fillStyle = 'rgba(160,255,60,0.95)'; g.shadowColor = '#9bff3a'; g.shadowBlur = 8;
    g.beginPath(); g.arc(sd * 6, 35, 1.8, 0, cutTau); g.fill();
    g.beginPath(); g.ellipse(sd * 6, 35 + dp * 30, 1.4, 2.2, 0, 0, cutTau); g.fill();
    g.shadowBlur = 0; g.restore();
  }
  // strings of saliva between the mandibles
  g.strokeStyle = 'rgba(200,230,170,0.35)'; g.lineWidth = 0.7; g.beginPath();
  for (let k = 0; k < 3; k++) { const sp = 10 + open * 22; g.moveTo(-sp, -14 + k * 9); g.quadraticCurveTo(0, -6 + k * 9 + open * 8, sp, -14 + k * 9); }
  g.stroke();
  g.restore();
  g.restore();
}
// the swarm pouring out of (x, y): thousands of dark bodies in columns, and the stain of the land they hold, reaching
// out in fingers. R: how far it has spread (screen pixels); t: seconds since it started
function cutSwarm(g, S, x, y, R, t) {
  if (R <= 0) return;
  const fingers = cutRand(S, 'fing', 14, (q, i) => [i / 14 * cutTau + (q() - 0.5) * 0.4, 0.55 + q() * 0.75, q()]);
  // the stain: a dark, lumpy blot with crooked fingers reaching out, each a chain of blobs wandering as it goes
  g.save();
  const blobs = cutRand(S, 'blobs', 1, () => {
    const q = mulberry32(S.seed + 4242), L = [];
    for (let k = 0; k < 40; k++) { const a = q() * cutTau, d = Math.sqrt(q()) * 0.45; L.push([Math.cos(a) * d, Math.sin(a) * d, 0.12 + q() * 0.14, 0]); }
    for (const [fa, fl] of fingers) {
      let a = fa, px = 0, py = 0, w = 0.16;
      for (let st = 0; st < 26; st++) {
        a += (q() - 0.5) * 0.5; px += Math.cos(a) * fl * 0.045; py += Math.sin(a) * fl * 0.045; w *= 0.94;
        L.push([px, py, w + q() * 0.03, Math.hypot(px, py)]);
        if (q() < 0.12) { let b2 = a + (q() < 0.5 ? 0.9 : -0.9), bx = px, by = py, bw = w * 0.8; for (let j = 0; j < 8; j++) { b2 += (q() - 0.5) * 0.5; bx += Math.cos(b2) * fl * 0.04; by += Math.sin(b2) * fl * 0.04; bw *= 0.9; L.push([bx, by, bw, Math.hypot(bx, by)]); } }
      }
    }
    return L;
  })[0];
  g.fillStyle = 'rgba(18,10,8,0.85)'; g.beginPath();
  for (const [bx, by, br, d] of blobs) { if (d > 1) continue; const rr = br * R * (0.9 + 0.1 * Math.sin(t * 3 + bx * 40)); g.moveTo(x + bx * R + rr, y + by * R); g.arc(x + bx * R, y + by * R, rr, 0, cutTau); }
  g.fill();
  // the bodies: columns streaming out along the fingers, the rest seething in the stain
  const bugs = cutRand(S, 'bugs', 2400, (q, i) => { const F = fingers[i % fingers.length]; return [F[0] + (q() - 0.5) * 0.22, F[1], q(), q()]; });
  g.fillStyle = 'rgba(40,26,18,0.95)';
  for (const [a, fl, p0, j] of bugs) {
    const p = (p0 + t * (0.18 + j * 0.12)) % 1, rr = R * fl * p * 1.02, w = Math.sin(t * 8 + j * 40) * 2;
    const px = x + Math.cos(a) * rr - Math.sin(a) * w, py = y + Math.sin(a) * rr + Math.cos(a) * w;
    g.fillRect(px, py, 1.6, 1.6);
  }
  g.fillStyle = 'rgba(150,170,120,0.55)'; for (let k = 0; k < 140; k++) { const [a, fl, p0, j] = bugs[k * 17]; const p = (p0 + t * 0.25) % 1; g.fillRect(x + Math.cos(a) * R * fl * p, y + Math.sin(a) * R * fl * p - 1, 1, 1); }   // a glint here and there
  g.restore();
}
// a bright warning sign with a count of them: ☣ and the number
function cutHazard(g, x, y, n, a) {
  g.save(); g.globalAlpha = c01(a);
  const s = Math.max(15, Math.min(24, cw / 22));
  g.font = `700 ${s}px ${CUT_MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = '☣ ' + Math.round(n).toLocaleString('en-US'), w = g.measureText(txt).width + s;
  g.fillStyle = 'rgba(20,0,0,0.8)'; g.fillRect(x - w / 2, y - s * 0.8, w, s * 1.6);
  g.strokeStyle = Math.sin(CUT.t * 8) > 0 ? '#ff3a2a' : '#ffcc33'; g.lineWidth = 2; g.strokeRect(x - w / 2, y - s * 0.8, w, s * 1.6);
  g.fillStyle = '#ffdd55'; g.fillText(txt, x, y + 1);
  g.restore();
}
// where the hive-asteroid comes down (a spot on your main territory on the world in hand, else near the middle)
// where the Vel'Shari envoy is beamed down: just south of the middle of your main territory (clear of the town's name)
function cutEnvoySpot(S) { if (!S.env) S.env = { x: S.main.x + 3, y: S.main.y + 9 }; return S.env; }
function cutLandSpot(S) { if (!S.land) { const [x, y] = krRandomSpot(); S.land = { x, y }; } return S.land; }   // (in play: set to where it really lands)

CUT_TEXT.vsLog = ['OBSERVATORY · NIGHT SHIFT', 'Faint light bending near {world}.', 'Instruments check out. It is not a fault.'];
CUT_TEXT.vsHere = ['OBJECT IN HIGH ORBIT.', 'SIZE: 41 KILOMETRES ACROSS.', 'IT WAS NOT THERE ONE SECOND AGO.'];
CUT_TEXT.vsGreet = name => `Well met, ${name}.\nWe are the Vel'Shari. We have been listening to your little world for a long time.\nYou have climbed far, for so young a people.\nCome. Let us trade.`;
CUT_TEXT.vsSkin = '[ Colours ripple across its skin. Your translators struggle to keep up. ]';
CUT_TEXT.krLanded = world => `THE KRAAL HAVE LANDED ON ${world.toUpperCase()}.`;

// the Vel'Shari arrive: light bends beside your world, space folds open, and their ring is suddenly there, forty
// kilometres of it; one of them is sent down in a column of light to stand in your land
CUT_SCENES.velshari = [
  cutOut(4),
  { d: 2, cam: e => cutCam(cutPlanet(1), cutPlanet(1.9), cE(e)) },
  // something is wrong: light bends beside the planet
  { d: 5, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw; S.fx = tall ? P.x : P.x + P.r * 1.75; S.fy = tall ? P.y - P.r * 1.75 : P.y - P.r * 0.25;
      cutFold(g, S.fx, S.fy, P.r * 1.1, cE(e) * 0.9, t);
      const L = CUT_TEXT.vsLog; cutText(g, L[0], cutN(t, 30), { y: 0.08, size: 15, color: '#9fd8ff', font: CUT_MONO, band: 0.4 });
      if (t > 1.2) cutText(g, L[1].replace('{world}', cutWorldName()), cutN(t - 1.2, 30), { y: 0.14, size: 15, color: '#cfe8ff', font: CUT_MONO, band: 0 });
      if (t > 3) cutText(g, L[2], cutN(t - 3, 30), { y: 0.19, size: 15, color: '#cfe8ff', font: CUT_MONO, band: 0 }); } },
  // space folds open with a flash, and the ring is there
  { d: 3.5, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), R = P.r * 1.2;
      const shake = Math.max(0, 1 - t / 1.2) * 6; g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      cutFold(g, S.fx, S.fy, P.r * 1.1, 1 - c01(t / 1.4), t + 5);
      cutCaravanRing(g, S.fx, S.fy, R, t, c01((t - 0.25) / 2.2));
      g.restore();
      if (t < 0.9) { g.fillStyle = `rgba(255,248,225,${(1 - t / 0.9) * 0.95})`; g.fillRect(0, 0, cw, ch); }
      cutRing(g, S.fx, S.fy, P.r * (0.4 + t * 1.3), 6, 'rgba(255,230,170,0.9)', 1 - t / 2.2); } },
  // it turns, settles into orbit; freighters with glowing wire sails peel away from its hub
  { d: 7, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw, k = cE(e);
      const tx = tall ? P.x + P.r * 0.15 : P.x + P.r * 1.35, ty = tall ? P.y - P.r * 1.35 : P.y - P.r * 0.55;
      S.rx = cLerp(S.fx, tx, k); S.ry = cLerp(S.fy, ty, k); S.rR = P.r * cLerp(1.2, 0.85, k);
      cutCaravanRing(g, S.rx, S.ry, S.rR, t + 3.5, 1, -0.28 + k * 0.1);
      for (let i = 0; i < 4; i++) { const q = c01((t - 1 - i * 0.9) / 5); if (q > 0) cutMagsail(g, S.rx + Math.cos(i * 1.7) * S.rR * (0.2 + q * 1.2), S.ry + Math.sin(i * 1.7 + 0.5) * S.rR * 0.4 * (0.2 + q * 1.5), 9 + q * 8, q * 3); }
      const L = CUT_TEXT.vsHere; cutText(g, L[0], cutN(t, 26), { y: 0.82, size: 18, color: '#ffe7b0', font: CUT_MONO, band: 0.5 });
      if (t > 1.6) cutText(g, L[1], cutN(t - 1.6, 26), { y: 0.88, size: 16, color: '#ffe7b0', font: CUT_MONO, band: 0 });
      if (t > 3.6) cutText(g, L[2], cutN(t - 3.6, 22), { y: 0.94, size: 17, color: '#ff9a7a', font: CUT_MONO, band: 0 }); } },
  // down to your land: a column of light from the sky
  { d: 4, cam: (e, t, S) => cutCam(cutPlanet(1.9), { x: cutEnvoySpot(S).x, y: cutEnvoySpot(S).y, zoom: Math.min(14, cutPlanetZoom(1) * 40) }, cE(e)),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), k = cE(e);
      if (k < 0.6) cutCaravanRing(g, cLerp(S.rx, cw * 0.15, k), cLerp(S.ry, -ch * 0.3, k), S.rR * (1 + k * 3), t + 10.5, 1 - k / 0.6, -0.18);
      const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y); cutBeamDown(g, x, y, Math.min(cw, ch) * 0.05, c01((e - 0.55) / 0.3), t); } },
  // the envoy forms in the light, the beam fades
  { d: 4.5, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); },
    draw: (g, e, t, S) => { const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y), h = Math.min(ch * 0.5, cw * 0.62);
      g.fillStyle = `rgba(0,0,10,${0.5 * c01(t / 1)})`; g.fillRect(0, 0, cw, ch);
      const by = y + h * 0.2;
      cutBeamDown(g, x, by, Math.min(cw, ch) * cLerp(0.05, 0.16, c01(t / 1)) * (1 - c01((t - 3) / 1.5) * 0.8), 1 - c01((t - 3) / 1.5), t + 4);
      cutVelshari(g, x - h * 0.1, by, h, t, 0, c01((t - 0.8) / 2.2)); } },
  // it speaks, in colour; the translators catch up; a "!" over its head
  { d: 12, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); },
    draw: (g, e, t, S) => { const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y), h = Math.min(ch * 0.5, cw * 0.62), by = y + h * 0.2;
      g.fillStyle = 'rgba(0,0,10,0.5)'; g.fillRect(0, 0, cw, ch);
      cutVelshari(g, x - h * 0.1, by, h, t + 4.5, t < 10 ? 1 : 0, 1);
      cutText(g, CUT_TEXT.vsSkin, cutN(t, 40), { y: 0.1, size: 14, color: '#bfe6ff', weight: 400, band: 0.4 });
      if (t > 1.8) cutText(g, CUT_TEXT.vsGreet(S.main.name), cutN(t - 1.8, 24), { y: 0.86, size: 18, color: '#ffe9b8', glow: 'rgba(255,190,80,0.6)' });
      if (t > 9.5) { const a = c01((t - 9.5) / 0.6), s = h * 0.12, bob = Math.sin(t * 4) * s * 0.08;
        g.save(); g.globalAlpha = a; g.font = `900 ${s}px ${CUT_SERIF}`; g.textAlign = 'center'; g.fillStyle = '#ffd84a'; g.shadowColor = '#ffb000'; g.shadowBlur = 14;
        g.fillText('!', x - h * 0.28, by - h * 1.02 + bob); g.restore(); } } },
  { d: 1, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); }, draw: (g, e) => cutFade(g, cE(e)) },
];

// the Kraal land: a hive-asteroid out of the dark, crawling with things; it falls on the world, cracks open, and the
// swarm pours out, a stain spreading over the land faster than anything should move
CUT_SCENES.kraal = [
  cutOut(4),
  { d: 2.5, cam: e => cutCam(cutPlanet(1), cutPlanet(2.4), cE(e)) },
  // in the dark between the worlds: the rock tumbling past, close; things moving in its holes
  { d: 7, cover: true,
    draw: (g, e, t, S) => { cutSky(g, '#020205'); const r = Math.min(cw, ch) * 0.42, k = e;
      cutFade(g, 0); cutHiveRock(g, S, cLerp(cw * 1.1, cw * 0.38, k), cLerp(-ch * 0.15, ch * 0.55, k), r * cLerp(0.8, 1.15, k), t);
      cutFade(g, 1 - c01(t / 1.2)); cutFade(g, c01((t - 6.2) / 0.8)); } },
  // the world, and the rock falling on it (burning if the world has air)
  { d: 5, cam: () => cutCam(cutPlanet(2.4), cutPlanet(2.4), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), L = cutLandSpot(S), [lx, ly] = toScreen(L.x, L.y), k = e * e;
      const sx = P.x + P.r * 2.6, sy = P.y - P.r * 2.2, x = cLerp(sx, lx, k), y = cLerp(sy, ly, k), air = WORLD === 0 || (WORLDS[WORLD] && WORLDS[WORLD].air);
      if (air && k > 0.55) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x + (sx - lx) * 0.15, y + (sy - ly) * 0.15); gr.addColorStop(0, 'rgba(255,220,150,0.95)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.strokeStyle = gr; g.lineWidth = 6 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (sx - lx) * 0.15, y + (sy - ly) * 0.15); g.stroke(); g.restore(); }
      const rr = Math.max(5, P.r * 0.07 * (1 - k * 0.5));
      g.save(); g.globalCompositeOperation = 'lighter'; const hl = g.createRadialGradient(x, y, 0, x, y, rr * 4); hl.addColorStop(0, 'rgba(200,255,220,0.35)'); hl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, rr * 4, 0, cutTau); g.fill(); g.restore();
      cutHiveRock(g, S, x, y, rr, t + 7, 1 - k * 0.6);
      cutFade(g, 1 - c01(t / 0.6)); } },
  // the impact, close over the land: a flash, the ground shakes, a fireball and a ring of dust
  { d: 4.5, cam: (e, t, S) => { const L = cutLandSpot(S); cutCam({ x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 3 }, { x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 4 }, e); },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y), r = Math.min(cw, ch) * 0.12;
      const shake = Math.max(0, 1 - t / 1.6) * 14; g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      g.fillStyle = 'rgba(20,12,8,0.85)'; g.beginPath(); g.arc(x, y, r * 0.9, 0, cutTau); g.fill();
      cutRing(g, x, y, r * 6 * Math.pow(c01(t / 4), 0.4), 5, 'rgba(230,210,180,0.8)', 1 - c01(t / 4));
      cutSmoke(g, S, x, y, r * 1.6, t - 0.3, 0.75 * (1 - c01((t - 2.5) / 2)), 20);
      cutEjecta(g, S, x, y, r, t);
      cutBoom(g, x, y, r * 3.2 * Math.pow(c01(t / 0.7), 0.5), 1 - c01((t - 0.6) / 1.8));
      g.restore();
      if (t < 0.5) { g.fillStyle = `rgba(255,250,235,${1 - t / 0.5})`; g.fillRect(0, 0, cw, ch); } } },
  // silence. the dust thins; the rock lies cracked open in its crater, green light leaking from the cracks
  { d: 4, cam: (e, t, S) => { const L = cutLandSpot(S); cam.x = L.x; cam.y = L.y; cam.zoom = cutPlanetZoom(1) * 4; },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y), r = Math.min(cw, ch) * 0.12;
      g.fillStyle = 'rgba(20,12,8,0.85)'; g.beginPath(); g.arc(x, y, r * 0.9, 0, cutTau); g.fill();
      cutEjecta(g, S, x, y, r, 4.5 + t);
      cutHiveRock(g, S, x, y, r * 0.62, 12, 0);
      g.save(); g.strokeStyle = `rgba(140,255,80,${0.4 + 0.5 * e})`; g.shadowColor = '#8cff50'; g.shadowBlur = 10; g.lineWidth = 2;
      for (const [a, l] of cutRand(S, 'crack', 7, q => [q() * cutTau, 0.4 + q() * 0.6])) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.62 * l * e, y + Math.sin(a) * r * 0.55 * l * e); g.stroke(); }
      g.restore();
      cutSmoke(g, S, x, y, r * 1.6, 4.5 + t, 0.4 * (1 - e), 16); } },
  // one of them climbs over the rim, close: mandibles opening, acid dripping
  { d: 5, cover: true,
    draw: (g, e, t) => { const sk = g.createLinearGradient(0, 0, 0, ch); sk.addColorStop(0, '#1a1410'); sk.addColorStop(0.6, '#3a2a1c'); sk.addColorStop(1, '#0b0806'); g.fillStyle = sk; g.fillRect(0, 0, cw, ch);
      for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(160,130,100,${0.05 + (k % 4) * 0.02})`; g.beginPath(); g.arc((k * 97 + t * 20) % cw, ch * (0.2 + (k * 0.37 % 0.6)), 30 + k * 3, 0, cutTau); g.fill(); }   // drifting dust
      const h = Math.min(ch * 0.62, cw * 1.05), rise = cE(c01(t / 2.2));
      cutKraal(g, cw / 2, ch * 0.84 + h * 0.75 * (1 - rise), h, t, 0.5 + 0.5 * Math.sin(t * 2.2));
      g.fillStyle = '#0b0806'; g.beginPath(); g.moveTo(0, ch); g.lineTo(0, ch * 0.9); for (let k = 0; k <= 12; k++) g.lineTo(k * cw / 12, ch * (0.88 + 0.03 * Math.sin(k * 2.7))); g.lineTo(cw, ch); g.fill();   // the crater's rim
      cutFade(g, 1 - c01(t / 0.5)); cutFade(g, c01((t - 4.6) / 0.4)); } },
  // and then all of them: the stain spreading over the land, faster than anything should move, and the count climbing
  { d: 8, cam: (e, t, S) => { const L = cutLandSpot(S); cutCam({ x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 4 }, { x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 2.2 }, cE(e)); },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y);
      cutSwarm(g, S, x, y, Math.min(cw, ch) * (0.06 + 0.42 * Math.pow(e, 0.7)), t);
      cutHazard(g, cw / 2, ch * 0.08, 300 * Math.pow(1 + t, 3.4), c01(t / 0.6));
      if (t > 2.5) cutText(g, CUT_TEXT.krLanded(cutWorldName()), cutN(t - 2.5, 26), { y: 0.88, size: 20, color: '#ffd6c8', glow: 'rgba(255,40,20,0.85)', font: CUT_MONO, caps: true });
      cutFade(g, 1 - c01(t / 0.5)); } },
];
// previews: ?cutscene=velshari | kraal (&on=moon | aries) over your world once it has loaded; then you're back where you
// were. Nothing in the game changes.
function cutPreview() {
  const id = params.get('cutscene');
  if (!id || !CUT_SCENES[id]) return;
  const on = { moon: 1, aries: 2 }[params.get('on')];
  const go = () => {
    if (on && worldGenerated(on)) viewWorld(on);
    if (cutLater(go)) return;
    cutStart(id);
  };
  setTimeout(go, 900);
}

// =====================================================================================================
// ---------- the title screen (2026-12-16, owner: "a beautiful super high def view of the planet earth (how it looks in the
// game but with extra artwork to make it really nice)"; "the in game cutscene smoothly transitions from it: it starts on
// the title screen, the extra details fade as the cutscene starts, and the zoom out starts slowly and speeds up"; the
// opening "shows for every new world"; "double clicking the scene brings up a skip option at the bottom right, which fades
// after 5 seconds if not clicked"; the menu: a new single-player game, continue single player, a new multiplayer game,
// continue a multiplayer game you were hosting). The title is a scene of its own (the game waits behind it): the real
// home world, whole, with the artwork on top (a glow of air round it, night on one side with city lights, drifting
// clouds, the Sun's glare, the name). Continue flies down to where you left off; New game asks how the nations play and
// opens a new world, which starts on the same view and goes straight into the opening. Not in the test lab, a copy
// someone sent, a multiplayer game, or the game's own reload after an update. The artwork's details are the AI's.
// =====================================================================================================
const TITLE = { on: false, art: null, leaveT: 2.6, fadeIn: 1.6, hostKey: 'gt-last-host', newKey: 'gt-newstart' };
function titleWanted() {
  if (LAB || params.has('shared') || MP.role || params.get('join')) return false;
  if (navigator.webdriver && !params.has('titletest')) return false;   // the tests' browsers (except the one that tests this)
  return true;
}
// the home world's whole face, a little to one side of the menu
function titleView() {
  const top = Math.min(ch * .22, 169) + Math.min(64, cw / 7.5, ch * .072) * 1.85;          // under the name
  const bot = (TITLE.menuTop || ch - (ch > cw ? 250 : ch * 0.09 + 240)) - 16;            // above the menu
  const r = Math.max(60, Math.min(cw * 0.42, (bot - top) * 0.46)), z = r / DISK.R, my = (top + bot) / 2;
  return { x: DISK.cx, y: DISK.cy + (ch / 2 - my) / z, zoom: z };
}
// remembers the last game you hosted, so the title can offer to go on hosting it (a single-player new game forgets it)
function titleNoteHost() {
  try { if (MP.role === 'host') localStorage.setItem(TITLE.hostKey, location.search); } catch (e) { /* storage blocked */ }
}
// the artwork, made once: a cloud layer (soft noise), and the stars' glints
function titleArtMake() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'), rnd = cRand(SEED * 7 + 3);
  for (let k = 0; k < 260; k++) {                  // clouds: soft white blobs in streaks along the latitudes
    const y = rnd() * n, x = rnd() * n, w = 20 + rnd() * 70, h = w * (0.18 + rnd() * 0.25), a = 0.05 + rnd() * 0.12;
    const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(x, y); g.scale(1, h / w); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, w, 0, Math.PI * 2); g.fill(); g.restore();
  }
  TITLE.art = { clouds: c, lights: titleLights() };
}
// a seeded random-number maker for the artwork
function cRand(s) { let a = s >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; }
// the settlements of the home world (every nation's and yours), as warm points for the night side
function titleLights() {
  const L = [];
  try { onWorld(0, () => { for (const b of game.buildings) if (b.type === 'settlement' && !b.site) L.push([b.i % W + 0.5, ((b.i / W) | 0) + 0.5, 1]); for (const n of game.nations) if (n.alive !== false && isFinite(n.lx) && isFinite(n.ly)) L.push([n.lx, n.ly, 1.6]); }); } catch (e) {}
  return L;
}
// the artwork over the planet; a = how much of it shows (1 on the title, fading to 0 as the opening starts)
function titleArt(g, a, t) {
  if (a <= 0.01) return;
  if (!TITLE.art) titleArtMake();
  const P = cutPlanetOnScreen(), sun = -0.78 * Math.PI;   // the light comes from the upper left
  const lx = Math.cos(sun), ly = Math.sin(sun);
  g.save(); g.globalAlpha = a;
  // a deep vignette round the edges
  const vg = g.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.8);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,8,0.7)'); g.fillStyle = vg; g.fillRect(0, 0, cw, ch);
  // the Sun's glare beyond the planet's rim, and a soft streak of light across the screen
  const sx = P.x + lx * P.r * 1.9, sy = P.y + ly * P.r * 1.9;
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, P.r * 1.6); sg.addColorStop(0, 'rgba(255,248,225,0.55)'); sg.addColorStop(0.15, 'rgba(255,220,160,0.18)'); sg.addColorStop(1, 'rgba(255,200,140,0)');
  g.globalCompositeOperation = 'lighter'; g.fillStyle = sg; g.fillRect(0, 0, cw, ch); g.globalCompositeOperation = 'source-over';
  g.save(); g.beginPath(); g.arc(P.x, P.y, P.r, 0, Math.PI * 2); g.clip();
  // drifting clouds (two layers at different speeds)
  const C = TITLE.art.clouds, s = P.r * 2.2;
  for (const [sp, al, sc] of [[0.006, 0.9, 1], [0.011, 0.55, 1.4]]) {
    const off = ((t * sp) % 1) * s * sc;
    g.globalAlpha = a * al;
    for (let k = -1; k <= 1; k++) g.drawImage(C, P.x - s * sc / 2 + off + k * s * sc, P.y - s * sc / 2, s * sc, s * sc);
  }
  g.globalAlpha = a;
  // night on the side away from the Sun, with the towns' lights in it
  const ng = g.createLinearGradient(P.x + lx * P.r, P.y + ly * P.r, P.x - lx * P.r, P.y - ly * P.r);
  ng.addColorStop(0, 'rgba(0,0,10,0)'); ng.addColorStop(0.5, 'rgba(0,0,12,0.05)'); ng.addColorStop(0.72, 'rgba(2,4,20,0.62)'); ng.addColorStop(1, 'rgba(1,2,12,0.86)');
  g.fillStyle = ng; g.fillRect(P.x - P.r, P.y - P.r, P.r * 2, P.r * 2);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, k] of TITLE.art.lights) {
    const [px, py] = toScreen(x, y), d = ((px - P.x) * -lx + (py - P.y) * -ly) / P.r;   // how far into the night
    if (d < 0.2) continue;
    const al = Math.min(1, (d - 0.2) * 2.2) * (0.75 + 0.25 * Math.sin(t * 2 + x));
    const r = Math.max(2, P.r * 0.012 * k);
    const lg = g.createRadialGradient(px, py, 0, px, py, r * 3); lg.addColorStop(0, `rgba(255,214,140,${0.9 * al})`); lg.addColorStop(1, 'rgba(255,170,80,0)');
    g.fillStyle = lg; g.fillRect(px - r * 3, py - r * 3, r * 6, r * 6);
  }
  // a sunlit edge
  const rg = g.createRadialGradient(P.x - lx * P.r * 0.25, P.y - ly * P.r * 0.25, P.r * 0.85, P.x, P.y, P.r * 1.02);
  rg.addColorStop(0, 'rgba(160,210,255,0)'); rg.addColorStop(1, 'rgba(170,215,255,0.28)'); g.fillStyle = rg; g.fillRect(P.x - P.r, P.y - P.r, P.r * 2, P.r * 2);
  g.restore();
  // the air: a blue glow hugging the planet, brightest on the day side
  g.globalCompositeOperation = 'lighter';
  const ag = g.createRadialGradient(P.x, P.y, P.r * 0.97, P.x, P.y, P.r * 1.14); ag.addColorStop(0, 'rgba(110,180,255,0.5)'); ag.addColorStop(0.4, 'rgba(80,150,255,0.18)'); ag.addColorStop(1, 'rgba(60,120,255,0)');
  g.fillStyle = ag; g.beginPath(); g.arc(P.x, P.y, P.r * 1.14, 0, Math.PI * 2); g.arc(P.x, P.y, P.r * 0.97, 0, Math.PI * 2, true); g.fill();
  const dg = g.createRadialGradient(P.x + lx * P.r * 0.6, P.y + ly * P.r * 0.6, 0, P.x + lx * P.r * 0.6, P.y + ly * P.r * 0.6, P.r * 0.9);
  dg.addColorStop(0, 'rgba(140,200,255,0.25)'); dg.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = dg;
  g.beginPath(); g.arc(P.x, P.y, P.r * 1.12, 0, Math.PI * 2); g.arc(P.x, P.y, P.r * 0.995, 0, Math.PI * 2, true); g.fill();
  g.globalCompositeOperation = 'source-over';
  // the name
  if (TITLE.on) {
    const size = Math.min(64, cw / 7.5, ch * .072), ty = ch < 541 && cw > ch ? ch * .54 : Math.min(ch * .22, 169) + size * .55;
    g.font = `700 ${size}px ${CUT_SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,220,150,0.55)'; g.shadowBlur = size * 0.5;
    const tg = g.createLinearGradient(0, ty - size / 2, 0, ty + size / 2); tg.addColorStop(0, '#fff6dc'); tg.addColorStop(1, '#e2b965');
    g.fillStyle = tg; g.fillText('AD INFINITUM', cw / 2, ty);   // (2026-12-17, owner: "let's call the game: Ad Infinitum")
    g.shadowBlur = 0; g.font = `italic 400 ${Math.max(13, size * 0.3)}px ${CUT_SERIF}`; g.fillStyle = 'rgba(240,230,205,0.85)';
    g.fillText('From one settlement to the stars', cw / 2, ty + size * 0.8);
  }
  g.restore();
}
CUT_SCENES.title = [
  { d: 1e9, cam: (e, t, S) => {
      const v = titleView();
      if (S.leave == null) { cutCam(v, v, 0); return; }
      const f = c01((CUT.t - S.leave) / TITLE.leaveT);   // Continue: down to where you left off
      introView(v, CUT.v0, introEase(f));
      if (f >= 1) { TITLE.on = false; cutEnd(); }
    },
    draw: (g, e, t, S) => titleArt(g, (S.leave == null ? c01(t / TITLE.fadeIn) : 1 - c01((CUT.t - S.leave) / (TITLE.leaveT * 0.6))), CUT.t) },
];
// the menu under the name
function titleMenu() {
  let host = null; try { host = localStorage.getItem(TITLE.hostKey); } catch (e) {}
  const saved = !!RESUME && !noSave, hosted = saved && !!host;
  let m = $('title');
  if (!m) { m = document.createElement('div'); m.id = 'title'; document.body.appendChild(m); }
  const B = (id, ic, txt, sub) => `<button id="${id}"><b>${ic} ${txt}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
  m.innerHTML = `<div class="tt-box">
    ${saved && !hosted ? B('tt-cont', '▶', 'Continue', `${fmtTime(game.time)} played`) : ''}
    ${B('tt-new', '🌍', 'New game', 'A new world, alone against the nations')}
    ${hosted ? B('tt-host', '▶', 'Continue hosting', `Your multiplayer game, ${fmtTime(game.time)} played`) : ''}
    ${B('tt-open', '🌐', 'Open multiplayer', 'Start a public world · up to 4 players')}
    ${B('tt-mp', '🎮', 'Private multiplayer / Co-op', 'Host privately or enter a code')}
  </div>`;
  const go = f => () => { m.classList.add('gone'); setTimeout(() => m.remove(), 700); f(); };
  if ($('tt-cont')) $('tt-cont').onclick = go(() => { musLeaveTitle(); CUT.S.leave = CUT.t; });
  if ($('tt-host')) $('tt-host').onclick = go(() => { location.search = host; });
  $('tt-new').onclick = () => askNewGame(true);
  $('tt-mp').onclick = () => mpSetup();
  lobbyTitle(m);
  musTitle();
  requestAnimationFrame(() => { m.classList.add('show'); const bx = m.querySelector('.tt-box'); TITLE.menuTop = bx ? bx.getBoundingClientRect().top : 0; });
}
// the page opens on the title (game.js); a new world chosen there opens on the same view and goes into the opening
function titleStart() {
  let fresh = false; try { fresh = sessionStorage.getItem(TITLE.newKey) === '1'; sessionStorage.removeItem(TITLE.newKey); } catch (e) {}
  if (fresh) return openingStart(true);
  TITLE.on = true;
  if (WORLD !== 0) viewWorld(0);
  const v0 = { x: cam.x, y: cam.y, zoom: cam.zoom, rot: cam.rot };
  cutStart('title', {});
  CUT.v0 = v0;
  document.body.classList.add('titling');
  titleMenu();
  const off = () => { if (!TITLE.on) { document.body.classList.remove('titling'); const m = $('title'); if (m) m.remove(); return; } setTimeout(off, 300); }; off();
}
// New game on the title of a world never played (no save) in the same mode: straight into the opening, no reload
function titleNewHere() {
  TITLE.on = false; CUT.on = false; CUT.S = null; document.body.classList.remove('cutting', 'titling');
  const m = $('title'); if (m) m.remove();
  openingStart(true);
}
// a new world from the title: the same view, the artwork fading as the opening begins
function openingStart(fromTitle) {
  if (WORLD !== 0) viewWorld(0);
  const v = titleView(); cam.x = v.x; cam.y = v.y; cam.zoom = v.zoom;
  introPlay(fromTitle);
}
// a double tap (or double click) on the opening brings up Skip at the bottom right; untouched, it fades after 5 s
const SKIP = { at: 0, el: null, t: null };
function skipTap() {
  if (!CUT.on || CUT.id !== 'intro') return;
  const now = performance.now();
  if (now - SKIP.at > 400) { SKIP.at = now; return; }
  SKIP.at = 0;
  let b = SKIP.el;
  if (!b) { b = SKIP.el = document.createElement('button'); b.id = 'cut-skip'; b.textContent = 'Skip ⏭'; document.body.appendChild(b);
    b.onclick = e => { e.stopPropagation(); b.classList.remove('show'); if (CUT.on && CUT.id === 'intro') { CUT.t = 1e9; } }; }
  b.classList.add('show'); clearTimeout(SKIP.t); SKIP.t = setTimeout(() => b.classList.remove('show'), 5000);
}
cutCv.addEventListener('pointerup', skipTap);
