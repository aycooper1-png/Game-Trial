'use strict';
// Game Trial · js/46-music.js · Music: made up as the game runs, by mood and age, with quiet gaps; the owner's own songs at great moments.
// Part 46 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// Owner, 2026-12-16 (placeholder music, "inspired by" the owner's songs): the theme, as heard in four of the owner's
// songs (E minor, ancient and epic, long held notes over E minor, D and C, a long B major that aches for home); peace in
// the manner of "Luminous Resolution" (C major, the Canon chords, piano and strings, no drums); war with chanting men,
// war cries and great drums, which changes with the age (gunpowder: snares, timpani, brass; modern: a pounding synth
// bass); space. Peace and space change with the age too (owner: "yes"). A piece now and then, with quiet gaps between
// (owner); war music whenever you are at war (owner); the owner's own songs "sometimes", for a golden age after a long
// peace or an epic battle of huge proportions (owner). Music replaced the sound effects (owner, "Remove them, music
// only"), behind the same speaker button, starting muted every time (owner).
// How: each piece is written as a list of notes (musCompose), then played into a silent recording (an offline audio
// context) during the quiet gap before it, then played back. Nothing here touches the game's state or Math.random.
// Every number here is the AI's.
// =====================================================================================================
const MUS = { cur: null, next: null, busy: false, gapUntil: 0, mood: null, since: 0, checkAt: 0, epicT: 0, played: {}, first: true, el: null, elGain: null, last: null, rs: 0x9e3779b9 };
const MUS_CFG = {
  sr: 32000,                       // the recordings' sample rate (light on a phone's memory)
  gap: [30, 90],                   // quiet seconds between pieces
  warGap: [2, 5],                  // when a war breaks out: the drums come soon
  fade: 3,                         // seconds to fade a piece out when the mood changes
  epic: { min: 400, share: 0.35, hold: 20 },   // an epic battle: at least this many troops in the fight, and this share of your army, for this long
  longPeace: 1200,                 // a "long peace": 20 minutes without a war with you
  trackRest: 1500,                 // one of the owner's songs plays at most once in this long (game seconds)
  level: { peace: 0.55, golden: 0.6, space: 0.5, war: 0.7, epic: 0.75, theme: 0.62 },
};
// the owner's own songs (music/), for the great moments only
const MUS_TRACKS = {
  epic: ['heros-ascent-1', 'heros-ascent-2'],
  golden: ['luminous-resolution', 'weight-of-silence-1', 'weight-of-silence-2'],
};
const MUS_ERA = [0, 0, 0, 1, 1, 2, 2, 2, 3, 3];   // the ten ages -> four sounds: ancient, gunpowder, modern, the stars

// the music's own dice (never Math.random, so the game plays the same with music on or off)
const musRnd = () => { let x = MUS.rs; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; MUS.rs = x >>> 0; return MUS.rs / 4294967296; };
const musPick = a => a[Math.floor(musRnd() * a.length)];
const musHz = m => 440 * Math.pow(2, (m - 69) / 12);

// ---------- timbres: one cycle of each instrument's sound, shaped by the resonances of a voice, a reed, a horn ----------
const MUS_VOW = { a: [[730, 1], [1090, 0.5], [2440, 0.2]], o: [[520, 1], [830, 0.5], [2400, 0.12]], u: [[340, 1], [720, 0.28], [2300, 0.06]], e: [[530, 1], [1840, 0.45], [2480, 0.3]] };
const MUS_TIMBRE = {
  // [tilt, floor, formants [[Hz, gain, width]], odd/even]
  str: [0.95, 0.55, [[450, 1, 0.5], [1500, 0.7, 0.5], [3200, 0.35, 0.4]], 1],
  choirA: [0.45, 0.02, MUS_VOW.a.map(([f, g]) => [f, g, 0.16]), 1],
  choirO: [0.45, 0.02, MUS_VOW.o.map(([f, g]) => [f, g, 0.16]), 1],
  choirU: [0.5, 0.02, MUS_VOW.u.map(([f, g]) => [f, g, 0.16]), 1],
  reed: [1.05, 0.25, [[950, 1, 0.35], [2600, 0.4, 0.3]], 0.35],
  horn: [0.75, 0.35, [[600, 1, 0.45], [1300, 0.7, 0.4]], 1],
  synth: [1, 1, [], 1],
  soft: [1.8, 1, [], 0.5],
};
const MUS_WAVES = new Map();
// the strength of each harmonic of a note of timbre `tb` at pitch m (cached by timbre and pitch)
function musCoef(tb, m) {
  const key = tb + m;
  let c = MUS_WAVES.get(key);
  if (c) return c;
  const [tilt, floor, forms, even] = MUS_TIMBRE[tb], f0 = musHz(m), n = Math.max(2, Math.min(64, Math.floor(7000 / f0)));
  const re = new Float32Array(n + 1), im = new Float32Array(n + 1);
  for (let k = 1; k <= n; k++) {
    const f = f0 * k; let a = floor;
    for (const [F, g, w] of forms) { const d = Math.log(f / F) / w; a += g * Math.exp(-d * d); }
    im[k] = a * Math.pow(k, -tilt) * (k % 2 ? 1 : even);
  }
  c = [re, im]; MUS_WAVES.set(key, c);
  return c;
}

// ---------- the instruments, played into one recording ----------
function musBand(ac) {
  const rnd = musRnd, waves = new Map();
  const wave = (tb, m) => { const k = tb + m; let w = waves.get(k); if (!w) { const [re, im] = musCoef(tb, m); w = ac.createPeriodicWave(re, im); waves.set(k, w); } return w; };
  // a hall: a soft reverberation made of fading noise
  const out = ac.createGain(), comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 3.5; comp.attack.value = 0.01; out.connect(comp); comp.connect(ac.destination);
  const verb = ac.createConvolver(), len = Math.floor(ac.sampleRate * 3.6), ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 2.8) * Math.min(1, i / (ac.sampleRate * 0.015)); }
  verb.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.38; verb.connect(wet); wet.connect(out);
  const bus = ac.createGain(); bus.gain.value = 0.7; bus.connect(out); bus.connect(verb);
  const drumBus = ac.createGain(); drumBus.gain.value = 0.85; drumBus.connect(out); const dv = ac.createGain(); dv.gain.value = 0.3; drumBus.connect(dv); dv.connect(verb);
  const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const noise = (t, dur) => { const n = ac.createBufferSource(); n.buffer = nb; n.loop = true; n.start(t, rnd() * 0.9); n.stop(t + dur); return n; };
  const to = (node, pan, drum) => {
    const dest = drum ? drumBus : bus;
    if (ac.createStereoPanner && pan) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(p); p.connect(dest); } else node.connect(dest);
  };
  const env = (g, t, a, v, hold, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold > a) g.gain.setValueAtTime(v, t + hold); g.gain.linearRampToValueAtTime(0.0001, t + Math.max(hold, a) + r); };
  const lfo = (t, dur, rate, cents, delay) => { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cents, t + delay); l.connect(g); l.start(t); l.stop(t + dur); return g; };
  const I = {
    // a held voice of any timbre: strings, choir, reed, horn, synth (n slightly detuned players, a gentle vibrato)
    voice(t, m, dur, vol, pan, tb, o) {
      o = o || {};
      const n = o.n || 2, g = ac.createGain(), att = o.att != null ? o.att : Math.min(0.5, dur * 0.3), rel = o.rel != null ? o.rel : 0.5;
      const vib = lfo(t, dur + rel + 0.1, o.vr || 5 + rnd(), o.vib != null ? o.vib : 12, Math.min(0.6, dur * 0.5));
      let dest = g;
      if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(o.lp * 0.25, t); f.frequency.linearRampToValueAtTime(o.lp, t + Math.min(0.25, dur * 0.4)); f.frequency.linearRampToValueAtTime(o.lp * 0.6, t + dur); f.connect(g); dest = f; }
      for (let i = 0; i < n; i++) {
        const osc = ac.createOscillator(); osc.setPeriodicWave(wave(tb, m)); osc.frequency.value = musHz(m);
        osc.detune.value = n > 1 ? (i / (n - 1) - 0.5) * (o.spread || 14) : 0; vib.connect(osc.detune);
        if (o.scoop) { osc.detune.setValueAtTime(osc.detune.value - o.scoop, t); osc.detune.linearRampToValueAtTime(osc.detune.value, t + 0.14); }
        osc.connect(dest); osc.start(t); osc.stop(t + dur + rel + 0.1);
      }
      if (o.breath) { const nn = noise(t, dur + rel), bp = ac.createBiquadFilter(), bg = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = Math.min(6000, musHz(m) * 3); bp.Q.value = 1.5; bg.gain.value = o.breath; nn.connect(bp); bp.connect(bg); bg.connect(g); }
      env(g, t, att, vol / Math.sqrt(n), dur, rel); to(g, pan);
    },
    // plucked: lyre (0), lute (1), harp; the harmonics die away, the high ones first
    pluck(t, m, vol, pan, bright) {
      const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(bright || 3500, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.8);
      for (const [r, a, ty] of [[1, 1, 'triangle'], [2, 0.4, 'sine'], [3, 0.15, 'sine']]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.frequency.value = musHz(m) * r; og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(t + 2.2); }
      f.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(vol * 0.25, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 2); to(g, pan);
    },
    piano(t, m, vol, pan) {
      const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(4500, t); f.frequency.exponentialRampToValueAtTime(800, t + 1.4);
      for (const [r, a] of [[1, 1], [2.002, 0.45], [3.006, 0.18], [4.01, 0.08]]) { const o = ac.createOscillator(), og = ac.createGain(); o.frequency.value = musHz(m) * r; og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(t + 3.2); }
      f.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 3); to(g, pan);
    },
    // bell or electric piano (one sine bending another)
    bell(t, m, vol, pan, ratio, len) {
      len = len || 3; const c = ac.createOscillator(), mo = ac.createOscillator(), mg = ac.createGain(), g = ac.createGain();
      c.frequency.value = musHz(m); mo.frequency.value = musHz(m) * (ratio || 3.5);
      mg.gain.setValueAtTime(musHz(m) * 1.8, t); mg.gain.exponentialRampToValueAtTime(1, t + len * 0.6); mo.connect(mg); mg.connect(c.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      c.connect(g); to(g, pan); c.start(t); mo.start(t); c.stop(t + len + 0.1); mo.stop(t + len + 0.1);
    },
    // a gang of men crying "HEY!"
    shout(t, m, vol) {
      for (let v = 0; v < 4; v++) {
        const tt = t + rnd() * 0.03, g = ac.createGain(), sum = ac.createGain(), o = ac.createOscillator();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(musHz(m + 1.5 + rnd() * 0.5), tt); o.frequency.exponentialRampToValueAtTime(musHz(m - 3), tt + 0.38);
        o.connect(sum); const n = noise(tt, 0.1), ng = ac.createGain(); ng.gain.value = 0.5; n.connect(ng); ng.connect(sum);
        for (const [F, a] of MUS_VOW.e) { const b = ac.createBiquadFilter(), bg = ac.createGain(); b.type = 'bandpass'; b.frequency.value = F; b.Q.value = 6; bg.gain.value = a * 3; sum.connect(b); b.connect(bg); bg.connect(g); }
        g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(vol, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.4);
        to(g, (v - 1.5) * 0.35); o.start(tt); o.stop(tt + 0.45);
      }
    },
    taiko(t, vol, p, pan) {
      p = p || 1; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(95 * p, t); o.frequency.exponentialRampToValueAtTime(40 * p, t + 0.55);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      const n = noise(t, 0.12), nf = ac.createBiquadFilter(), ng = ac.createGain(); nf.type = 'lowpass'; nf.frequency.value = 1000; ng.gain.setValueAtTime(vol * 0.8, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g); n.connect(nf); nf.connect(ng); to(g, pan, 1); to(ng, pan, 1); o.start(t); o.stop(t + 1.4);
    },
    frame(t, vol, pan) {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(95, t + 0.1);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      const n = noise(t, 0.06), nf = ac.createBiquadFilter(), ng = ac.createGain(); nf.type = 'bandpass'; nf.frequency.value = 1900; ng.gain.setValueAtTime(vol * 0.45, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g); n.connect(nf); nf.connect(ng); to(g, pan, 1); to(ng, pan, 1); o.start(t); o.stop(t + 0.35);
    },
    snare(t, vol, pan) {
      const n = noise(t, 0.2), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.8;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17); n.connect(f); f.connect(g); to(g, pan, 1);
    },
    hat(t, vol, pan) {
      const n = noise(t, 0.06), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 7000;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); n.connect(f); f.connect(g); to(g, pan, 1);
    },
    timp(t, m, vol) {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(musHz(m) * 1.07, t); o.frequency.exponentialRampToValueAtTime(musHz(m), t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 2); o.connect(g); to(g, 0, 1); o.start(t); o.stop(t + 2.1);
    },
    kick(t, vol) {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g); to(g, 0, 1); o.start(t); o.stop(t + 0.35);
    },
    bass(t, m, dur, vol) {          // synth bass, plucked short
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = musHz(m);
      f.type = 'lowpass'; f.Q.value = 5; f.frequency.setValueAtTime(1600, t); f.frequency.exponentialRampToValueAtTime(160, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(f); f.connect(g); to(g, 0, 1); o.start(t); o.stop(t + dur + 0.02);
    },
    swell(t, dur, vol) {            // a rush of air that rises (or the sea)
      const n = noise(t, dur), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 1.5; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5000, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05); n.connect(f); f.connect(g); to(g, 0);
    },
  };
  return { I, out };
}

// ---------- composing: a piece is a list of notes, written before it is played ----------
const MUS_THEME = {   // the theme heard in the owner's songs: E minor, beats at about 129 a minute
  chords: [[52, 1, 4], [50, 0, 8], [52, 1, 12], [50, 0, 2], [45, 1, 2], [52, 1, 8], [50, 0, 8], [48, 0, 8], [50, 0, 4], [45, 1, 4], [47, 0, 8], [52, 1, 8]],
  tune: [[64, 3], [67, 1], [69, 7], [67, 1], [71, 12], [74, 2], [72, 2], [71, 4], [67, 2], [66, 2], [66, 2], [62, 6], [64, 8], [74, 4], [72, 4], [71, 6], [75, 2], [76, 8]],
  heads: [[[64, 1.5], [67, 0.5], [69, 2]], [[71, 2], [71, 0.5], [74, 1.5]], [[72, 1.5], [71, 0.5], [67, 2]], [[66, 1.5], [62, 0.5], [64, 2]]],
};
const musTriad = (r, mi) => [r, r + (mi ? 3 : 4), r + 7];
// the theme turned major (E minor -> C major, a third lower): "the hero at home"
const MUS_MAJ = { 64: 60, 66: 62, 67: 64, 69: 65, 71: 67, 72: 69, 74: 71, 75: 71, 76: 72, 62: 59 };

function musCompose(mood, g) {
  const ev = [], add = (t, fn, ...a) => ev.push([t, fn, a]);
  const R = musRnd, pick = musPick;
  let T = 0.2;
  if (mood === 'peace' || mood === 'golden') T = musPeace(add, T, g, mood === 'golden', R, pick);
  else if (mood === 'war' || mood === 'epic') T = musWar(add, T, g, mood === 'epic', R, pick);
  else if (mood === 'space') T = musSpace(add, T, g, R, pick);
  else T = musThemePiece(add, T, g, R);
  return { ev, len: T + 1.5 };
}
// peace: the Canon chords (or a cousin of them), an arpeggio, a melody from the theme turned major
function musPeace(add, T, g, golden, R, pick) {
  const beat = [0.5, 0.48, 0.47, 0.5][g], key = pick([0, 0, 7, -3]);
  const progs = [[[48, 0], [43, 0], [45, 1], [40, 1], [41, 0], [48, 0], [50, 1], [43, 0]], [[48, 0], [45, 1], [41, 0], [43, 0]], [[41, 0], [43, 0], [40, 1], [45, 1]], [[48, 0], [41, 0], [45, 1], [43, 0]]];
  const prog = pick(progs).map(([r, mi]) => [r + key, mi]), bars = golden ? 24 : pick([16, 20, 24]);
  const arpI = ['pluck', 'pluck', 'piano', 'bell'][g], lead = [['voice', 'reed'], ['voice', 'soft'], ['voice', 'soft'], ['bell', 0]][g];
  // the melody: the theme turned major, or a free one walking over the chords
  const tune = R() < 0.6 ? MUS_THEME.tune.map(([m, n]) => [MUS_MAJ[m] + key, n]) : null;
  let mt = T + 4 * 4 * beat, mi = 0, walk = 64 + key;
  for (let bar = 0; bar < bars; bar++) {
    const [r, minor] = prog[bar % prog.length], ch = musTriad(r, minor), tb = T + bar * 4 * beat;
    ch.forEach((m, i) => add(tb, 'voice', m + 12, 4 * beat, golden ? 0.05 : 0.035, (i - 1) * 0.5, g === 3 ? 'soft' : 'str', { n: 2, att: 1.2, rel: 1.4, lp: 0 }));
    if (bar === 0 || g !== 3) add(tb, 'voice', r - 12 + (r < 46 ? 12 : 0), 4 * beat, 0.05, 0, 'str', { n: 1, att: 0.6, rel: 1 });
    const arp = [ch[0], ch[1] + 12, ch[2] + 12, ch[0] + 24, ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[2] + 12];
    if (bar >= 2 || bar === 0) for (let b = 0; b < 8; b++) if (b % 2 === 0 || R() < 0.75) add(tb + b * beat / 2, arpI, arp[b] + (g === 3 ? 12 : 0), (b % 4 === 0 ? 0.09 : 0.06), -0.3, 0);
    if (golden && bar % 4 === 0) add(tb, 'bell', ch[0] + 36, 0.05, 0.5, 3.5);
  }
  // the melody comes in after four bars, and rests in the middle third
  const end = T + bars * 4 * beat - 4 * beat;
  if (tune) {
    for (const [m, n] of tune) { if (mt + n * beat > end) break; lead[0] === 'bell' ? add(mt, 'bell', m + 12, 0.1, 0.25, 1.4, 2.5) : add(mt, 'voice', m + 12, n * beat * 0.95, 0.1, 0.25, lead[1], { n: 1, att: 0.08, rel: 0.25, vib: 18, breath: lead[1] === 'reed' ? 0.05 : 0.04 }); mt += n * beat; }
  } else {
    for (let bar = 4; bar < bars - 1; bar++) {
      if (bar >= bars / 2 - 1 && bar < bars / 2 + 1) continue;
      const [r, minor] = prog[bar % prog.length], tones = musTriad(r, minor).map(x => x + 24);
      let b = 0;
      while (b < 4) {
        const n = pick([1, 1, 2, 2, 3]), target = pick(tones);
        walk = Math.abs(target - walk) > 7 ? walk + Math.sign(target - walk) * pick([2, 3, 4]) : target;
        const len = Math.min(n, 4 - b), t0 = T + (bar * 4 + b) * beat;
        lead[0] === 'bell' ? add(t0, 'bell', walk + 12, 0.1, 0.25, 1.4, 2.5) : add(t0, 'voice', walk, len * beat * 0.95, 0.1, 0.25, lead[1], { n: 1, att: 0.08, rel: 0.25, vib: 18, breath: 0.04 });
        b += len;
      }
    }
  }
  const last = prog[0];
  musTriad(last[0], last[1]).forEach((m, i) => add(T + bars * 4 * beat, 'voice', m + 12, 4 * beat, 0.04, (i - 1) * 0.5, 'str', { n: 2, att: 0.3, rel: 2.5 }));
  return T + bars * 4 * beat + 4 * beat;
}
// war: by age. Drums, a chant, war cries, horns calling the theme, and chaos behind
function musWar(add, T, g, epic, R, pick) {
  const beat = [0.43, 0.4, 0.375, 0.36][g];
  const progs = [[52, 52, 50, 48], [52, 48, 50, 47], [52, 45, 48, 47], [52, 50, 48, 50]];
  const prog = pick(progs), parts = epic ? ['intro', 'A', 'B', 'C', 'A2', 'B2', 'end'] : ['intro', 'A', 'B', 'C', 'A2', 'end'];
  let t = T;
  for (const part of parts) {
    const bars = part === 'intro' ? 2 : part === 'C' ? 4 : part === 'end' ? 1 : 8;
    for (let bar = 0; bar < bars; bar++) {
      const tb = t + bar * 4 * beat, r = prog[bar % 4], full = part !== 'intro' && part !== 'C', big = part === 'A2' || part === 'B2';
      if (part === 'end') {
        add(tb, 'taiko', 1, 0.8); add(tb, 'timp', 40, 0.7);
        musTriad(52, 1).forEach((m, i) => add(tb, 'voice', m, 6 * beat, 0.07, (i - 1) * 0.6, g >= 2 ? 'choirA' : 'choirO', { n: 3, att: 0.05, rel: 2 }));
        continue;
      }
      // drums
      if (g <= 1 || part === 'intro') [[0, 0.8, 1], [1.5, 0.5, 1.3], [2, 0.75, 1], [2.75, 0.4, 1.4], [3, 0.6, 1.1]].forEach(([b, v, p]) => { if (part !== 'intro' || b === 0 || bar === 1) add(tb + b * beat, 'taiko', v * (part === 'C' ? 0.6 : 1), p, (R() - 0.5) * 0.4); });
      if (g === 0) for (let b = 0; b < 8; b++) add(tb + b * beat / 2, 'frame', 0.13 + (b % 2 ? 0 : 0.07), 0.5);
      if (g === 1 && full) { for (let b = 0; b < 8; b++) add(tb + b * beat / 2, 'snare', b % 2 ? 0.08 : 0.14, 0.2); add(tb, 'timp', r - 12, 0.55); add(tb + 2 * beat, 'timp', r - 12, 0.4); if (bar % 4 === 3) for (let k = 0; k < 12; k++) add(tb + 2 * beat + k * beat / 6, 'snare', 0.05 + k * 0.012, 0.2); }
      if (g >= 2 && part !== 'intro') { [0, 1.5, 2, 3].forEach(b => add(tb + b * beat, 'kick', 0.55)); add(tb + beat, 'snare', 0.2); add(tb + 3 * beat, 'snare', 0.22); for (let b = 0; b < 8; b++) add(tb + b * beat / 2, 'hat', 0.05, 0.3); if (bar % 4 === 0) add(tb, 'taiko', 0.8, 1); }
      if (part === 'C') { if (bar === 0) add(tb, 'voice', r + 12, 16 * beat, 0.03, -0.5, 'str', { n: 3, spread: 60, att: 3, rel: 2, vib: 30 }); if (bar === 0) add(tb, 'voice', r + 13, 16 * beat, 0.03, 0.5, 'str', { n: 3, spread: 60, att: 3, rel: 2, vib: 30 }); if (bar === 3) add(tb, 'swell', 4 * beat, 0.08); continue; }
      if (part === 'intro') { if (bar === 1) add(tb, 'swell', 4 * beat, 0.06); continue; }
      // the low part: a drone and chant (ancient), racing strings (gunpowder), a pounding bass (modern and later)
      if (g === 0) { add(tb, 'voice', 40, 4 * beat, 0.06, 0, 'str', { n: 2, att: 0.3, rel: 0.5, lp: 900 }); }
      if (g === 1) for (let b = 0; b < 16; b++) add(tb + b * beat / 4, 'voice', r + 12 + [0, 7, 12, 7][b % 4] + (b >= 8 ? 3 : 0), beat / 4 * 0.85, 0.05, 0.3, 'str', { n: 1, att: 0.01, rel: 0.05, vib: 0 });
      if (g >= 2) for (let b = 0; b < 16; b++) add(tb + b * beat / 4, 'bass', r - 12 + (b % 4 === 3 ? 12 : 0), beat / 4 * 0.9, 0.14);
      if (g === 3) for (let b = 0; b < 8; b++) add(tb + b * beat / 2, 'bell', musTriad(r, r === 52)[b % 3] + 24, 0.04, (b % 2 ? 0.5 : -0.5), 2, 0.5);
      // the men chant: a call and an answer (in every age; more voices when it is big)
      const vow = g >= 2 ? 'choirA' : 'choirO', cv = big ? 0.12 : 0.09;
      if (bar % 2 === 0) { add(tb, 'voice', r - 12, beat * 1.8, cv, -0.2, vow, { n: 3, att: 0.05, rel: 0.3, spread: 22 }); add(tb + 2 * beat, 'voice', r - 10 + (r === 47 ? 1 : 0), beat * 1.8, cv, 0.2, vow, { n: 3, att: 0.05, rel: 0.3, spread: 22 }); }
      else { add(tb, 'voice', r - 12, beat * 3.4, cv, 0, vow, { n: 3, att: 0.05, rel: 0.4, spread: 22 }); if (g <= 1 || big) add(tb + beat * 3.5, 'shout', r - 7, 0.16); }
      // the horns call the theme's head; when big, the choir sings it above
      if (part === 'B' || part === 'B2' || (big && bar % 2 === 0)) {
        const h = MUS_THEME.heads[bar % 4]; let ht = tb;
        for (const [m, n] of h) { add(ht, 'voice', m - (g >= 2 ? 0 : 12), n * beat, 0.07, -0.3, 'horn', { n: 3, att: 0.1, rel: 0.2, lp: 2400, scoop: 90, spread: 16 }); if (big) add(ht, 'voice', m, n * beat, 0.06, 0.2, 'choirA', { n: 3, att: 0.1, rel: 0.3 }); ht += n * beat; }
      }
      if (g <= 1 && R() < 0.3) add(tb + Math.floor(R() * 8) * beat / 2, 'bell', 70 + Math.floor(R() * 12), 0.025, (R() - 0.5) * 1.6, 2.76, 1.5);   // clanging metal
    }
    t += bars * 4 * beat;
  }
  return t + 6 * beat;
}
// space: slow chords with a soft choir, the theme's notes far away on bells; later ages add a pulse
function musSpace(add, T, g, R, pick) {
  const beat = 0.7, progs = [[[52, 1], [48, 0], [50, 0], [47, 0]], [[52, 1], [50, 0], [48, 0], [50, 0]], [[45, 1], [48, 0], [52, 1], [47, 0]]];
  const prog = pick(progs), bars = 12, notes = [64, 67, 69, 71, 74, 72, 71, 66, 62, 64];
  for (let bar = 0; bar < bars; bar++) {
    const [r, mi] = prog[bar % 4], tb = T + bar * 4 * beat, ch = musTriad(r, mi);
    ch.forEach((m, i) => add(tb, 'voice', m + 12, 4 * beat, 0.035, (i - 1) * 0.8, g === 0 ? 'str' : 'choirU', { n: 2, att: 1.8, rel: 2, vib: 6 }));
    add(tb, 'voice', r - 12, 4 * beat, 0.04, 0, 'soft', { n: 1, att: 1, rel: 1.5, vib: 0 });
    if (bar >= 1) for (let b = 0; b < 2; b++) if (R() < 0.8) add(tb + b * 2 * beat + (R() < 0.3 ? beat : 0), 'bell', notes[(bar * 2 + b) % notes.length] + 12, 0.09, (R() - 0.5) * 1.4, 3.5, 4);
    if (g >= 2 && bar >= 4) for (let b = 0; b < 8; b++) add(tb + b * beat / 2, 'bell', ch[b % 3] + 24 + (b >= 4 ? 7 : 0), 0.035, b % 2 ? 0.6 : -0.6, 2, 0.6);
    if (g === 3 && bar >= 6) for (let b = 0; b < 4; b++) add(tb + b * beat, 'kick', 0.25);
  }
  return T + bars * 4 * beat + 1;
}
// the theme: once on its own (the old reed, or the age's lead), then a bridge, then the whole band
function musThemePiece(add, T, g, R) {
  const beat = 0.465, lead = ['reed', 'horn', 'str', 'synth'][g];
  let t = T;
  add(t, 'voice', 40, beat * 90, 0.05, 0, 'str', { n: 2, att: 3, rel: 3, lp: 800 });
  for (let b = 0; b < 8; b += 2) add(t + b * beat, 'frame', 0.25, 0);
  add(t + 6 * beat, 'taiko', 0.6, 1);
  t += 8 * beat;
  const play = (t0, big) => {
    let c = t0;
    for (const [r, mi, n] of MUS_THEME.chords) {
      musTriad(r, mi).forEach((m, i) => add(c, 'voice', m, n * beat, big ? 0.045 : 0.03, (i - 1) * 0.5, 'str', { n: 2, att: 0.6, rel: 0.8 }));
      if (big) musTriad(r, mi).forEach((m, i) => add(c, 'voice', m - 12 + (i ? 0 : 12), n * beat, 0.04, (i - 1) * 0.6, 'choirO', { n: 3, att: 0.5, rel: 0.6 }));
      c += n * beat;
    }
    c = t0;
    for (const [m, n] of MUS_THEME.tune) {
      if (big) { add(c, 'voice', m, n * beat, 0.11, -0.15, 'choirA', { n: 4, att: 0.12, rel: 0.4, spread: 18 }); add(c, 'voice', m - 12, n * beat, 0.06, 0.2, 'horn', { n: 2, att: 0.12, rel: 0.3, lp: 2000, scoop: 60 }); }
      else add(c, 'voice', m, n * beat, 0.14, 0.1, lead, { n: 1, att: 0.1, rel: 0.3, vib: 22, scoop: lead === 'reed' ? 50 : 0, breath: lead === 'reed' ? 0.06 : 0, lp: lead === 'synth' ? 2500 : 0 });
      c += n * beat;
    }
    for (let b = 0; b < 76; b++) {
      const tb = t0 + b * beat;
      if (big) { if (b % 4 === 0) add(tb, 'taiko', 0.7, 1, -0.2); if (b % 8 === 3 || b % 8 === 6) add(tb, 'taiko', 0.45, 1.3, 0.3); if (b % 2) add(tb, 'frame', 0.14, 0.4); }
      else if (b % 4 === 0) add(tb, 'frame', 0.22, 0);
    }
    return c;
  };
  t = play(t, false);
  for (const [r, n] of [[48, 8], [50, 8], [47, 16]]) {
    musTriad(r, 0).forEach((m, i) => { add(t, 'voice', m, n * beat, 0.05, (i - 1) * 0.6, 'choirA', { n: 3, att: 1, rel: 0.8 }); add(t, 'voice', m + 12, n * beat, 0.035, (i - 1) * 0.5, 'str', { n: 2, att: 1, rel: 0.8 }); });
    add(t, 'timp', r - 12, 0.55); t += n * beat;
  }
  for (let b = 0; b < 8; b++) add(t - (8 - b) * beat / 2, 'taiko', 0.3 + b * 0.06, 1.2);
  t = play(t, true);
  [52, 56, 59, 64].forEach((m, i) => { add(t, 'voice', m, 8 * beat, 0.06, (i - 1.5) * 0.5, 'choirA', { n: 3, att: 0.2, rel: 2.5 }); add(t, 'voice', m + 12, 8 * beat, 0.04, (i - 1.5) * 0.5, 'str', { n: 2, att: 0.2, rel: 2.5 }); });
  add(t, 'taiko', 0.9, 1); add(t, 'timp', 40, 0.7);
  return t + 8 * beat + 1.5;
}

// ---------- recording a piece (in the quiet before it plays) ----------
function musRender(mood, g) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error('no offline audio'));
  const sc = musCompose(mood, g), sr = MUS_CFG.sr, ac = new OAC(2, Math.ceil(sc.len * sr), sr);
  const { I } = musBand(ac);
  for (const [t, fn, a] of sc.ev) I[fn](t, ...a);
  return new Promise((ok, no) => {
    ac.oncomplete = e => ok(e.renderedBuffer);
    const p = ac.startRendering();
    if (p && p.then) p.then(ok, no);
  }).then(buf => {
    let pk = 0;                                    // even out: every piece about as loud as its mood wants
    for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i += 3) { const v = Math.abs(d[i]); if (v > pk) pk = v; } }
    return { buf, mood, g, k: pk > 0 ? 0.9 / pk : 1 };
  });
}

// ---------- the conductor: what to play, and when ----------
// the mood: an epic battle, war, a golden age after a long peace, space, or peace
function musMood() {
  const t = game.time, foes = game.nations.filter(n => n.alive && n.hostile);
  if (foes.length || game.raids.length) {
    let fight = 0;
    for (const a of game.attacks) fight += a.units || 0;
    for (const r of game.raids) if (!r.done) fight += r.budget || 0;
    const army = Math.max(1, totalUnits());
    const huge = fight >= MUS_CFG.epic.min && fight >= MUS_CFG.epic.share * army;
    MUS.epicT = huge ? MUS.epicT + 1 : 0;           // (checked every second)
    if (MUS.epicT >= MUS_CFG.epic.hold) return 'epic';
    if (foes.length) return 'war';
  } else MUS.epicT = 0;
  const lastWar = game.nations.reduce((a, n) => Math.max(a, n.peaceP || 0), 0);
  if (t - lastWar >= MUS_CFG.longPeace && game.countries.some(C => C.realm && C.realm.ga > t)) return 'golden';
  if (WORLD || DISK.R * cam.zoom < Math.min(cw, ch) * 0.45) return 'space';
  return 'peace';
}
const musCalm = m => m === 'peace' || m === 'golden' || m === 'space' || m === 'theme';
const musFighting = m => m === 'war' || m === 'epic';
// one of the owner's songs for this moment, if one hasn't played too lately
function musTrackFor(mood) {
  const list = MUS_TRACKS[mood];
  if (!list) return null;
  const free = list.filter(k => !(MUS.played[k] > game.time - MUS_CFG.trackRest));
  return free.length ? musPick(free) : null;
}
// on the tap that turns music on: one player for the owner's songs, started (silently) by that tap, so an iPhone lets
// it play later; each song is fetched only when it plays
function musUnlock() {
  if (MUS.el || !SND.ctx) return;
  try {
    const el = new Audio(), sr = 8000, n = 800, b = new ArrayBuffer(44 + n * 2), d = new DataView(b);   // a tenth of a second of silence
    const w = (o, str) => { for (let i = 0; i < str.length; i++) d.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
    el.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    const src = SND.ctx.createMediaElementSource(el), gain = SND.ctx.createGain(); gain.gain.value = 0; src.connect(gain); gain.connect(SND.master);
    MUS.el = el; MUS.elGain = gain;
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden && MUS.cur && MUS.cur.el) el.pause(); else if (!document.hidden && MUS.cur && MUS.cur.el && !SND.muted) el.play().catch(() => {}); });
  } catch (e) { MUS.el = null; }
}
function musStart(item) {
  const c = SND.ctx, now = c.currentTime, lvl = MUS_CFG.level[item.mood] || 0.6;
  if (item.track) {
    const el = MUS.el, g = MUS.elGain, v = (document.querySelector('script[src*="game.js"]') || {}).src?.split('?v=')[1] || '1';
    el.src = `music/${item.track}.m4a?v=${v}`;
    g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(lvl * 0.85, now + 2);
    const P = MUS.cur = { mood: item.mood, track: item.track, gain: g, el, end: now + 400 };
    el.onloadedmetadata = () => { if (MUS.cur === P && isFinite(el.duration)) P.end = SND.ctx.currentTime + el.duration - el.currentTime; };
    el.onended = () => { if (MUS.cur === P) P.end = 0; };
    const p = el.play(); if (p && p.catch) p.catch(() => { if (MUS.cur === P) P.end = 0; });
    MUS.played[item.track] = game.time;
    return;
  }
  const src = c.createBufferSource(), gain = c.createGain();
  src.buffer = item.buf; gain.gain.value = lvl * item.k;
  src.connect(gain); gain.connect(SND.master); src.start(now + 0.05);
  MUS.cur = { mood: item.mood, src, gain, end: now + item.buf.duration };
}
function musFadeOut(sec) {
  const P = MUS.cur;
  if (!P) return;
  const c = SND.ctx, now = c.currentTime;
  try { P.gain.gain.cancelScheduledValues(now); P.gain.gain.setValueAtTime(P.gain.gain.value, now); P.gain.gain.linearRampToValueAtTime(0, now + sec); } catch (e) {}
  if (P.src) try { P.src.stop(now + sec + 0.05); } catch (e) {}
  if (P.el) setTimeout(() => { try { P.el.pause(); } catch (e) {} }, sec * 1000 + 100);
  MUS.cur = null;
}
const musGap = r => r[0] + musRnd() * (r[1] - r[0]);
// called every frame; does its work once a second
function stepMusic() {
  if (SND.muted || !SND.ctx || document.hidden) return;
  const now = SND.ctx.currentTime;
  if (now < MUS.checkAt) return;
  MUS.checkAt = now + 1;
  if (!MUS.seeded) { MUS.seeded = true; MUS.rs = (Date.now() ^ 0x5bd1e995) >>> 0 || 1; }
  const mood = musMood(), era = MUS_ERA[Math.min(9, realmEra())];
  if (mood !== MUS.mood) { MUS.mood = mood; MUS.since = now; }
  const P = MUS.cur;
  if (musCalm(mood) && now - MUS.since > 8) MUS.last = MUS.last && musFighting(MUS.last) ? null : MUS.last;
  if (P && now >= P.end) { MUS.cur = null; MUS.gapUntil = now + musGap(MUS_CFG.gap); }
  if (MUS.gapUntil > 1e8 && !P) MUS.gapUntil = now + musGap(MUS_CFG.gap);   // after a piece played from the lab
  else if (P && P.lab) return;                     // chosen in the lab: it plays to the end
  else if (P) {
    // the mood changed under the piece: war breaks out, or the war is over, or a battle grows huge
    const wrong = (musFighting(mood) && musCalm(P.mood)) || (musCalm(mood) && musFighting(P.mood) && now - MUS.since > 8) || (mood === 'epic' && P.mood === 'war' && musTrackFor('epic'));
    if (wrong) { musFadeOut(MUS_CFG.fade); MUS.gapUntil = now + MUS_CFG.fade + (musFighting(mood) ? musGap(MUS_CFG.warGap) : musGap(MUS_CFG.gap)); MUS.next = null; }
    return;
  }
  // nothing playing: a war that has just broken out doesn't wait for the end of a quiet gap
  if (musFighting(mood) && !musFighting(MUS.last) && MUS.gapUntil > now + 6) MUS.gapUntil = now + musGap(MUS_CFG.warGap);
  const want = MUS.first && musCalm(mood) ? 'theme' : mood;
  if (MUS.next && (MUS.next.mood !== want || MUS.next.g !== era)) MUS.next = null;   // written for another mood or age
  if (!MUS.next && !MUS.busy) {
    const tr = (mood === 'epic' || mood === 'golden') && !MUS.first ? musTrackFor(mood) : null;
    if (tr && MUS.el) MUS.next = { mood, g: era, track: tr };
    else {
      MUS.busy = true;
      musRender(want, era).then(r => { MUS.busy = false; if (!SND.muted) MUS.next = r; }, () => { MUS.busy = false; MUS.gapUntil = now + 30; });
    }
  }
  if (MUS.next && now >= MUS.gapUntil) {
    const it = MUS.next; MUS.next = null; MUS.first = false; MUS.last = it.mood;
    musStart(it);
  }
}
// the Music lab: play a mood now (the age's sound chosen in the lab, else your age's); the owner's songs for epic and golden
function musPlayNow(mood, track) {
  if (SND.muted) toggleMute(false);
  if (!SND.ctx) return;
  musFadeOut(0.4); MUS.next = null; MUS.first = false;
  const g = MUS.labG != null ? MUS.labG : MUS_ERA[Math.min(9, realmEra())], go = it => { MUS.gapUntil = 1e9; MUS.last = it.mood; musStart(it); if (MUS.cur) MUS.cur.lab = true; };
  if (track) { const k = musPick(MUS_TRACKS[mood]); return go({ mood, g, track: k }); }
  toast('Writing the music…');
  MUS.busy = true; musRender(mood, g).then(it => { MUS.busy = false; go(it); }, () => { MUS.busy = false; toast('This browser cannot make the music.'); });
}
// the speaker button: music on or off (it starts off every time the game is opened)
function musMute(off) {
  if (off) { musFadeOut(0.5); MUS.next = null; }
  else { MUS.gapUntil = 0; musUnlock(); }
}
