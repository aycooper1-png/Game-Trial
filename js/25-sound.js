'use strict';
// Game Trial · js/25-sound.js · Sound (the owner's recordings).
// Part 25 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- sound: the owner's own recordings (sounds/*.mp3) ----------
// You hear a thing only when you're zoomed in on it: full volume only fully zoomed in, fading as you zoom out, and
// silent before the buildings turn into map icons. Moving haulers (each model its own sound; electric trucks are
// silent), land battles fought by troops (yours and the nations', when you're zoomed in on them), and the builders at
// a construction site, who talk when you tap them. No sound in space; missiles make none.
// To keep it from turning into a din, each kind of sound is one voice: the few nearest the middle of the screen set
// how loud it is and where it sits left to right. The game starts muted every time it's opened.
// =====================================================================================================
// 2026-12-16 (owner: "music should replace previous sound effects", "Remove them, music only"): the effects below are
// switched off; the speaker button turns the music on and off (js/46-music.js). The recordings stay in sounds/.
const SND_FX = false;
const SND = { muted: true, ctx: null, master: null, buf: {}, loops: {}, ready: false, loading: false, clashes: [], crews: new WeakMap(), talking: null };
const SND_ZOOM = { silent: 13, full: CFG.zoomMax, tap: 25, curve: 1.6 };   // silent at or below `silent` (map icons start at detailZoom 10); taps from `tap`
const SND_KIND = { porter: 'porter', handcart: 'handcart', horse: 'horse', carriage: 'wagon', caravan: 'wagon', truck: 'truck', etruck: null, autohauler: 'autohauler' };
const SND_LOOPS = ['porter', 'handcart', 'horse', 'wagon', 'truck', 'autohauler', 'fight'];
const SND_LEVEL = { porter: 0.8, handcart: 0.8, horse: 0.85, wagon: 0.85, truck: 0.7, autohauler: 0.7, fight: 0.9 };
const SND_NEAREST = 3;                             // at most this many of one kind count towards its loudness
const SND_WORKER1 = [1, 2, 3, 4, 5, 6].map(k => 'worker1-' + k);   // a first tap: one of these short replies, at random
const SND_FILES = [...SND_LOOPS, ...SND_WORKER1, 'worker2', 'worker3', 'worker4'];
const sndZoom = z => (z <= SND_ZOOM.silent ? 0 : Math.pow(clamp((z - SND_ZOOM.silent) / (SND_ZOOM.full - SND_ZOOM.silent), 0, 1), SND_ZOOM.curve));
// a seamless loop: the end of the sound is faded into its start, so there's no gap or click where it repeats
function sndLoopify(buf) {
  const ctx = SND.ctx, xf = Math.min(0.35, buf.duration * 0.12), n = Math.floor(xf * buf.sampleRate), len = buf.length - n;
  if (n < 32 || len < n * 2) return buf;
  const out = ctx.createBuffer(buf.numberOfChannels, len, buf.sampleRate);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const a = buf.getChannelData(c), o = out.getChannelData(c);
    o.set(a.subarray(0, len));
    for (let i = 0; i < n; i++) { const t = i / n; o[i] = a[i] * Math.sqrt(t) + a[len + i] * Math.sqrt(1 - t); }
  }
  return out;
}
function sndInit() {                               // on the first unmute (a tap: browsers, iPhones above all, need one)
  if (SND.ctx || SND.loading) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  SND.ctx = new AC();
  const comp = SND.ctx.createDynamicsCompressor();  // several sounds at once never get harsh
  SND.master = SND.ctx.createGain(); SND.master.gain.value = 0.9;
  SND.master.connect(comp); comp.connect(SND.ctx.destination);
  document.addEventListener('visibilitychange', () => { if (!SND.ctx) return; if (document.hidden) SND.ctx.suspend(); else if (!SND.muted) SND.ctx.resume(); });   // a hidden tab is silent
  if (!SND_FX) { SND.ready = true; return; }      // music only: the effects' recordings aren't fetched
  SND.loading = true;
  const v = (document.querySelector('script[src*="game.js"]') || {}).src?.split('?v=')[1] || '1';
  Promise.all(SND_FILES.map(f => fetch(`sounds/${f}.mp3?v=${v}`).then(r => r.arrayBuffer()).then(d => new Promise((ok, no) => SND.ctx.decodeAudioData(d, ok, no))).then(b => { SND.buf[f] = SND_LOOPS.includes(f) ? sndLoopify(b) : b; }).catch(() => {})))
    .then(() => { SND.ready = true; SND.loading = false; });
}
function toggleMute(on) {
  SND.muted = on ?? !SND.muted;
  if (!SND.muted) { sndInit(); if (SND.ctx && SND.ctx.state !== 'running') SND.ctx.resume(); }
  if (typeof musMute === 'function') musMute(SND.muted);
  else if (SND.ctx) { for (const k in SND.loops) sndStopLoop(k); if (SND.talking) { try { SND.talking.src.stop(); } catch (e) {} SND.talking = null; } }
  toast(SND_FX ? (SND.muted ? 'Sound off' : 'Sound on: zoom in close to hear haulers, battles and builders (tap a builder)') : (SND.muted ? 'Music off' : 'Music on: a piece now and then, with quiet between'));
  if (typeof updateCmdMenu === 'function') updateCmdMenu();
}
function sndStartLoop(kind) {
  const b = SND.buf[kind];
  if (!b) return null;
  const src = SND.ctx.createBufferSource(), gain = SND.ctx.createGain(), pan = SND.ctx.createStereoPanner ? SND.ctx.createStereoPanner() : null;
  src.buffer = b; src.loop = true;
  src.playbackRate.value = 0.97 + Math.random() * 0.06;   // a little variety
  gain.gain.value = 0;
  src.connect(gain); if (pan) { gain.connect(pan); pan.connect(SND.master); } else gain.connect(SND.master);
  src.start(0, Math.random() * b.duration);         // from a random point, so the same sound doesn't always start the same way
  return (SND.loops[kind] = { src, gain, pan, quiet: 0 });
}
function sndStopLoop(kind) {
  const L = SND.loops[kind];
  if (!L) return;
  try { L.gain.gain.setTargetAtTime(0, SND.ctx.currentTime, 0.05); L.src.stop(SND.ctx.currentTime + 0.3); } catch (e) {}
  delete SND.loops[kind];
}
// nations fighting each other: where, and when (heard only if you're zoomed in on it)
function sndClash(x, y) {
  SND.clashes.push({ x, y, t: game.time, w: WORLD });
  if (SND.clashes.length > 60) SND.clashes.splice(0, SND.clashes.length - 60);
}
function stepSound() {
  if (!SND_FX) return;
  if (SND.muted || !SND.ready || !SND.ctx || document.hidden) return;
  const z = cam.zoom, zg = sndZoom(z), want = {};
  if (zg > 0.002 && !game.flying) {
    const cx = cw / 2, cy = ch / 2, R = Math.hypot(cw, ch) / 2;
    const add = (kind, wx, wy) => {
      const [sx, sy] = toScreen(wx, wy);
      if (sx < -30 || sy < -30 || sx > cw + 30 || sy > ch + 30) return;   // only what's on screen
      const w = 1 - 0.65 * Math.min(1, Math.hypot(sx - cx, sy - cy) / R);   // the middle of the screen is loudest
      (want[kind] || (want[kind] = [])).push({ w, p: clamp((sx - cx) / (cw / 2), -1, 1) });
    };
    for (const v of game.cars) {                   // haulers on the move (not parked, not loading, not riding a train)
      if (!v.moving || (v.ride && v.ride[v.k])) continue;
      const k = SND_KIND[tierOf(v).id];
      if (k) add(k, v.x, v.y);
    }
    for (const at of game.attacks) if (at.units >= 0.5 && at.lx != null) add('fight', at.lx, at.ly);   // your troops attacking
    for (const r of game.raids) if (r.lx != null && !r.done && r.budget >= 0.5) add('fight', r.lx, r.ly);   // theirs, in your land
    for (const c of SND.clashes) if (c.w === WORLD && game.time - c.t < 3) add('fight', c.x, c.y);   // nations against each other
  }
  const now = SND.ctx.currentTime;
  for (const kind of SND_LOOPS) {
    const list = (want[kind] || []).sort((p, q) => q.w - p.w).slice(0, SND_NEAREST);
    let g = 0, pan = 0;
    for (const e of list) { g += e.w; pan += e.p * e.w; }
    if (g > 0) pan /= g;
    g = Math.min(1, g * 0.6) * zg * (SND_LEVEL[kind] || 0.8);
    let L = SND.loops[kind];
    if (g > 0.003 && !L) L = sndStartLoop(kind);
    if (!L) continue;
    L.gain.gain.setTargetAtTime(g, now, 0.12);
    if (L.pan) L.pan.pan.setTargetAtTime(pan * 0.7, now, 0.15);
    L.quiet = g > 0.003 ? 0 : L.quiet + 1;
    if (L.quiet > 120) sndStopLoop(kind);          // quiet for a couple of seconds: let it go
  }
}
// builders: tapped (zoomed in, sound on) while they're building, each says his lines in turn: one of the short replies
// at random each tap until all have been said, then the next three clips, then nothing more. Each builder counts his
// own taps; a builder at another site starts again from the beginning.
function sndTalking(b, k) { const T = SND.talking; return !!(T && T.site === b.site && T.k === k && SND.ctx && SND.ctx.currentTime < T.until); }
function sndTapBuilder(x, y) {
  if (!SND_FX) return false;
  if (SND.muted || !SND.ready || cam.zoom < SND_ZOOM.tap) return false;
  const z = cam.zoom;
  for (const b of game.buildings) {
    if (!b.site || b.site.crew == null) continue;  // only while they're building
    for (let k = 0; k < 3; k++) {
      const { bx, by, bob, size } = crewPos(b, k, z);
      if (Math.hypot(x - bx, y - (by - bob - size * 0.5)) > Math.max(18, size * 0.65)) continue;
      sndBuilderSays(b, k);
      return true;
    }
  }
  return false;
}
function sndBuilderSays(b, k) {
  if (sndTalking(b, k)) return;                    // still talking: let him finish
  let st = SND.crews.get(b.site);
  if (!st) SND.crews.set(b.site, (st = [0, 1, 2].map(() => ({ left: [...SND_WORKER1], next: 0 }))));
  const me = st[k];
  let clip = null;
  if (me.left.length) clip = me.left.splice((Math.random() * me.left.length) | 0, 1)[0];
  else if (me.next < 3) clip = ['worker2', 'worker3', 'worker4'][me.next++];
  if (!clip || !SND.buf[clip]) return;             // he's said all he has to say
  if (SND.talking) { try { SND.talking.src.stop(); } catch (e) {} }
  const src = SND.ctx.createBufferSource(), gain = SND.ctx.createGain();
  src.buffer = SND.buf[clip]; gain.gain.value = 0.7 + 0.3 * sndZoom(cam.zoom);
  src.connect(gain); gain.connect(SND.master); src.start();
  SND.talking = { site: b.site, k, src, until: SND.ctx.currentTime + SND.buf[clip].duration };
}

// =====================================================================================================
// ---------- (2026-12-16, owner: "Yes, but I do not like the sound effects that I had, you may make your own. (Note: The
// music should be slightly faded so that the sound effects can be heard over it)") the game's own sounds, made as they
// play (no recordings): expanding, placing a building, a building finished (on screen), a discovery, a new age, war,
// a victory, a town taken, a grander name. Behind the same speaker button as the music; the music sits a little lower
// (MUS_CFG.underFx) and dips briefly under each sound. Every number here is the AI's.
// =====================================================================================================
const SFX = { last: {}, gap: { expand: 0.15, place: 0.1, built: 1.2, tech: 2, age: 4, war: 3, win: 3, capture: 2, title: 3 }, vol: 0.5 };
function sfx(kind, x, y) {
  if (SND.muted || !SND.ctx || SND.ctx.state !== 'running' || document.hidden || (typeof CUT !== 'undefined' && CUT.on && kind !== 'war')) return;
  if (x != null && y != null && typeof toScreen === 'function') { const [sx, sy] = toScreen(x, y); if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) return; }   // only what you can see
  const ac = SND.ctx, t = ac.currentTime;
  if (t - (SFX.last[kind] || -9) < (SFX.gap[kind] || 0.2)) return;
  SFX.last[kind] = t;
  const out = ac.createGain(); out.gain.value = SFX.vol; out.connect(SND.master);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const tone = (at, m, dur, vol, type, opt) => {
    opt = opt || {};
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(hz(m + (opt.from || 0)), at);
    if (opt.from) o.frequency.exponentialRampToValueAtTime(hz(m), at + (opt.glide || 0.08));
    let node = o;
    if (opt.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(opt.lp, at); if (opt.lpTo) f.frequency.exponentialRampToValueAtTime(opt.lpTo, at + dur); o.connect(f); node = f; }
    g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + (opt.att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    node.connect(g); g.connect(out); o.start(at); o.stop(at + dur + 0.05);
  };
  const bell = (at, m, dur, vol) => { tone(at, m, dur, vol, 'sine'); tone(at, m + 12, dur * 0.6, vol * 0.35, 'sine'); tone(at, m + 19.02, dur * 0.35, vol * 0.18, 'sine'); };
  const noise = (at, dur, vol, f, q, type) => {
    const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    n.buffer = b; const bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = type || 'bandpass'; bp.frequency.value = f; bp.Q.value = q || 1;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); n.connect(bp); bp.connect(g); g.connect(out); n.start(at);
  };
  const drum = (at, vol) => { tone(at, 31, 0.5, vol, 'sine', { from: 7, glide: 0.12 }); noise(at, 0.08, vol * 0.5, 900, 0.8, 'lowpass'); };
  const brass = (at, m, dur, vol) => { tone(at, m, dur, vol, 'sawtooth', { lp: 600, lpTo: 1800, att: 0.05, from: -1, glide: 0.1 }); tone(at, m + 0.08, dur, vol * 0.7, 'sawtooth', { lp: 500, lpTo: 1500, att: 0.06 }); };
  let len = 0.6;
  switch (kind) {
    case 'expand': noise(t, 0.35, 0.12, 1400, 0.7); tone(t + 0.02, 67, 0.35, 0.18, 'triangle'); tone(t + 0.09, 74, 0.4, 0.15, 'triangle'); break;   // a breath of wind and a lift
    case 'place': noise(t, 0.06, 0.35, 900, 2); tone(t, 50, 0.14, 0.3, 'sine', { from: 5, glide: 0.04 }); len = 0.3; break;   // a wooden knock
    case 'built': bell(t, 72, 0.9, 0.16); bell(t + 0.09, 76, 0.9, 0.14); bell(t + 0.18, 79, 1.1, 0.14); len = 1.2; break;   // a bright chime
    case 'tech': [72, 76, 79, 84, 88].forEach((m, k) => bell(t + k * 0.07, m, 0.8, 0.1)); len = 1.2; break;   // a sparkle
    case 'age': [55, 59, 62, 67].forEach((m, k) => brass(t + k * 0.04, m, 1.6, 0.06)); bell(t + 0.3, 79, 1.6, 0.1); len = 1.8; break;   // a swelling chord
    case 'war': drum(t, 0.5); brass(t + 0.05, 45, 1.3, 0.12); brass(t + 0.05, 52, 1.3, 0.07); drum(t + 0.7, 0.4); len = 1.5; break;   // a war horn and drums
    case 'win': [60, 64, 67].forEach((m, k) => brass(t + k * 0.16, m, k === 2 ? 1.1 : 0.3, 0.09)); brass(t + 0.32, 72, 1.1, 0.06); noise(t + 0.32, 1, 0.08, 6000, 0.5, 'highpass'); drum(t + 0.32, 0.4); len = 1.5; break;   // a fanfare
    case 'capture': brass(t, 62, 0.25, 0.09); brass(t + 0.16, 67, 0.6, 0.09); drum(t + 0.16, 0.35); len = 0.9; break;
    case 'title': bell(t, 76, 1.2, 0.12); bell(t + 0.18, 83, 1.4, 0.12); len = 1.4; break;
    default: return;
  }
  if (typeof musDuck === 'function') musDuck(len);
}
