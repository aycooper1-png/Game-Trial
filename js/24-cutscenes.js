'use strict';
// Game Trial · js/24-cutscenes.js · Cutscenes (creative mode, kings, aliens, galaxy, the opening).
// Part 24 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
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
  if (MP.role === 'host') { MP.cutMsg = { t: 'cut', id, level: opt.level || 1, one: !!opt.one, main: { x: S0.main.x, y: S0.main.y, name: S0.main.name }, rivals: S0.rivals }; MP.cutSent = mpSend(MP.cutMsg); }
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
  { d: INTRO.out, cam: (e, t, S) => { introEnds(S); introView(S.from, S.galaxy, introEase(e)); }, draw: (g, e, t) => introQuote(g, t) },
  { d: INTRO.hold, cam: (e, t, S) => { introEnds(S); cutCam(S.galaxy, { ...S.galaxy, zoom: S.galaxy.zoom * 1.06 }, e); }, draw: (g, e, t) => introQuote(g, INTRO.out + t) },
  { d: INTRO.back, cam: (e, t, S) => { introEnds(S); introView(S.earth, { ...S.galaxy, zoom: S.galaxy.zoom * 1.06 }, 1 - introEase(e)); }, draw: (g, e, t) => introQuote(g, INTRO.out + INTRO.hold + t) },
  { d: INTRO.tail, cam: (e, t, S) => { introEnds(S); cutCam(S.earth, S.earth, 0); }, draw: (g, e, t) => introQuote(g, INTRO.out + INTRO.hold + INTRO.back + t) },
];
// played once per device (any player, new or old, the first time they open the game after this was added); never on a
// copy someone sent; the game waits while it plays. `then` runs afterwards (the tutorial's offer, an owed cutscene)
function introWanted() {
  if (params.has('shared')) return false;
  if (navigator.webdriver && !params.has('introtest')) return false;   // the tests' browsers (except the one that tests this)
  try { return localStorage.getItem(INTRO_KEY) !== '1'; } catch (e) { return false; }
}
function introPlay() {
  if (WORLD !== 0) viewWorld(0);
  const from = { x: cam.x, y: cam.y, zoom: cam.zoom };
  cutStart('intro', { done: () => { try { localStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* private mode: it may play again */ } } });
  CUT.S.from = from;
  introEnds(CUT.S);
  CUT.v0 = { x: CUT.S.earth.x, y: CUT.S.earth.y, zoom: CUT.S.earth.zoom, rot: cam.rot };   // it ends on the whole Earth
}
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
