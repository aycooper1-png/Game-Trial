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
// only"), behind the same speaker button, enabled for a new world and remembered for a continued one.
// How: each piece is written as a list of notes (musCompose), then played into a silent recording (an offline audio
// context) during the quiet gap before it, then played back. Nothing here touches the game's state or Math.random.
// Every number here is the AI's.
// =====================================================================================================
const MUS = { cur: null, next: null, busy: false, gapUntil: 0, mood: null, since: 0, checkAt: 0, epicT: 0, played: {}, bad: {}, el: null, elGain: null, lastId: null, lastMood: null, fill: false, backupNow: false, cue: null, lab: false, prof: null, rs: 0x9e3779b9 };
const MUS_CFG = {
  sr: 32000,                       // the recordings' sample rate (light on a phone's memory)
  gap: [30, 90],                   // quiet seconds between pieces (owner: "yes")
  fillChance: 0.3, fillGap: [15, 30],   // sometimes a longer gap with a backup piece in it (owner), quiet before and after it
  songLevel: 0.8,                  // the owner's songs' loudness
  genShare: 0.2,                   // the game's own music mixed in as pieces of their own (owner approved, 2026-12-16): about one piece in five
  warGap: [2, 5],                  // when a war breaks out: the drums come soon
  fade: 3,                         // seconds to fade a piece out when the mood changes
  epic: { min: 400, share: 0.35, hold: 20 },   // an epic battle: at least this many troops in the fight, and this share of your army, for this long
  longPeace: 1200,                 // a "long peace": 20 minutes without a war with you
  trackRest: 1500,                 // one of the owner's songs plays at most once in this long (game seconds)
  underFx: 0.85,                   // (2026-12-16, owner: the music "slightly faded so that the sound effects can be heard over it")
  duck: 0.55,                      // and it dips to this share for a moment under each sound effect
  level: { peace: 0.5, golden: 0.55, space: 0.48, war: 0.62, epic: 0.66, theme: 0.58 },   // backup pieces, a little under the songs
};
// the owner's songs (music/), and when each plays (owner, 2026-12-16; the first five's uses the AI's guess, owner: "use
// your judgement"). pools: the moods it may play in, with a weight; cue: the moments it plays for; late: only in the later
// game; after: only once that has happened in this game. p: its style as measured by the AI (key 0 = C, mode, beats a
// minute, brightness, share of drums, drive), which the backup music follows.
const MUS_SONGS = {
  'stone-resonant-chant': { name: "Stone-Resonant Chant", pools: { peace: 0.8, golden: 1, space: 0.5 }, cue: ['start'], p: { root: 4, mode: 'minor', bpm: 125, bright: 957, perc: 0.038, drive: 1.36 } },
  'earth-to-stars': { name: "Earth to Stars", pools: { peace: 1, golden: 1, space: 1 }, p: { root: 4, mode: 'phryg', bpm: 78, bright: 900, perc: 0.211, drive: 2.12 } },
  'curious-horizons': { name: "Curious Horizons", pools: { peace: 1, golden: 0.7, space: 1 }, p: { root: 4, mode: 'minor', bpm: 99, bright: 645, perc: 0.054, drive: 1.98 } },
  'measured-minor': { name: "Measured Minor", pools: { peace: 1, space: 0.8 }, p: { root: 7, mode: 'dorian', bpm: 99, bright: 1056, perc: 0.045, drive: 1.47 } },
  'luminous-resolution': { name: "Luminous Resolution", pools: { peace: 1, golden: 2 }, p: { root: 0, mode: 'major', bpm: 134, bright: 736, perc: 0.013, drive: 1.34 } },
  'ascension-protocol': { name: "Ascension Protocol", pools: { peace: 1, golden: 1, space: 1.5 }, late: 1, p: { root: 4, mode: 'minor', bpm: 125, bright: 1785, perc: 0.058, drive: 1.32 } },
  'the-descending-motif': { name: "The Descending Motif", pools: { peace: 0.7, golden: 0.5, space: 0.7, tense: 0.5, action: 0.3 }, p: { root: 0, mode: 'dorian', bpm: 117, bright: 503, perc: 0.016, drive: 1.07 } },
  'first-contact': { name: "First Contact", pools: { peace: 0.6, space: 0.8, tense: 0.4, action: 0.4 }, cue: ['alien'], p: { root: 7, mode: 'mixo', bpm: 104, bright: 1655, perc: 0.149, drive: 2.07 } },
  'weight-of-silence-1': { name: "The Weight of Silence", pools: { peace: 0.5, space: 0.4 }, cue: ['warEnd', 'loss'], p: { root: 4, mode: 'minor', bpm: 125, bright: 1049, perc: 0.035, drive: 1.23 } },
  'weight-of-silence-2': { name: "The Weight of Silence (II)", pools: { peace: 0.5, space: 0.4 }, cue: ['warEnd', 'loss'], p: { root: 4, mode: 'minor', bpm: 125, bright: 1160, perc: 0.037, drive: 1.26 } },
  'heros-ascent-1': { name: "The Hero's Ascent", pools: { epic: 1.5, golden: 0.4 }, cue: ['triumph'], p: { root: 4, mode: 'minor', bpm: 134, bright: 2182, perc: 0.078, drive: 1.24 } },
  'heros-ascent-2': { name: "The Hero's Ascent (II)", pools: { epic: 1.5, golden: 0.4 }, cue: ['triumph'], p: { root: 4, mode: 'minor', bpm: 85, bright: 2182, perc: 0.071, drive: 1.25 } },
  'fimbulwinters-call': { name: "Fimbulwinter's Call", pools: { tense: 1, action: 1, epic: 0.6 }, cue: ['firstWar'], p: { root: 2, mode: 'major', bpm: 144, bright: 2092, perc: 0.113, drive: 1.87 } },
  'blood-of-the-north': { name: "Blood of the North", pools: { tense: 0.8, action: 1.2, epic: 1 }, p: { root: 2, mode: 'phryg', bpm: 110, bright: 1901, perc: 0.139, drive: 1.82 } },
  'the-final-stand': { name: "The Final Stand", pools: { tense: 0.8, action: 1, epic: 1.2 }, p: { root: 0, mode: 'major', bpm: 125, bright: 1828, perc: 0.077, drive: 1.45 } },
  'half-time-strategy': { name: "Half-Time Strategy", pools: { tense: 2.5 }, p: { root: 5, mode: 'minor', bpm: 144, bright: 1806, perc: 0.126, drive: 1.49, half: 1 } },
  'half-time-pulse': { name: "Half-Time Pulse", pools: { action: 2.5, epic: 0.5 }, p: { root: 2, mode: 'minor', bpm: 144, bright: 2108, perc: 0.165, drive: 1.81, half: 1 } },
  'fimbulwinters-call-late': { name: "Fimbulwinter's Call (late)", pools: { tense: 1, action: 1.2, epic: 1 }, late: 1, p: { root: 2, mode: 'minor', bpm: 110, bright: 2016, perc: 0.119, drive: 1.72 } },
  // (2026-12-16, owner) Shower: first heard in the first colony ship's scene, then part of the music in that playthrough
  'shower': { name: "Shower", pools: { space: 1.5, peace: 0.7, golden: 1 }, after: 'colony', p: { root: 7, mode: 'major', bpm: 144, bright: 1100, perc: 0.161, drive: 1.55 } },
  'frostfield-annihilation': { name: "Frostfield Annihilation", pools: { action: 1, epic: 1.2 }, cue: ['spaceBattle'], after: 'space', p: { root: 2, mode: 'phryg', bpm: 110, bright: 2096, perc: 0.116, drive: 1.97 } },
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
// ---------- the building blocks of a new piece: a key, chords, a motif grown into a melody, accompaniment, a beat ----------
const MUS_SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phryg: [0, 1, 3, 5, 7, 8, 10] };
const MUS_MINORISH = { minor: 1, dorian: 1, phryg: 1 };
// where a chord likes to go next (scale degrees 0..6), for major-ish and minor-ish keys
const MUS_NEXT = {
  maj: [[3, 4, 5, 1, 2, 3, 4, 5], [4, 6, 4, 3], [5, 3, 5, 1], [4, 0, 1, 4, 5], [0, 5, 0, 3, 2], [1, 3, 4, 2, 3], [0, 2, 0]],
  min: [[5, 6, 3, 2, 4, 5, 6, 3], [4, 6, 4], [5, 6, 3, 5], [4, 0, 6, 4], [0, 5, 0, 3], [6, 2, 3, 1, 6], [2, 0, 5, 2]],
};
// the note of scale degree d (any whole number) in key K
const musDeg = (K, d) => K.root + 12 * Math.floor(d / 7) + K.sc[((d % 7) + 7) % 7];
// a chord on degree c: three notes (in a minor key the fifth degree's chord is major, as in the old music)
function musChord(K, c) {
  const n = [musDeg(K, c), musDeg(K, c + 2), musDeg(K, c + 4)];
  if (K.minor && ((c % 7) + 7) % 7 === 4) n[1] += (n[1] - n[0] === 3 ? 1 : 0);
  return n;
}
// a progression of n chords that starts at home and leans back home at its end
function musProg(K, n, R, pick, start) {
  const tab = MUS_NEXT[K.minor ? 'min' : 'maj'], out = [start == null ? 0 : start];
  while (out.length < n) {
    let d = pick(tab[out[out.length - 1]]);
    if (out.length === n - 1) d = pick(K.minor ? [4, 6, 3, 4] : [4, 4, 3, 1]);   // the turn for home
    if (d === out[out.length - 1]) d = (d + 3) % 7;
    out.push(d);
  }
  return out;
}
// the notes of a chord placed close to the last one (smooth movement), around a centre pitch
function musVoice(notes, prev, centre) {
  return notes.map((m, i) => {
    const want = prev ? prev[i] : centre + i * 4;
    let best = m, bd = 1e9;
    for (let o = -36; o <= 36; o += 12) { const x = m + o, dd = Math.abs(x - want) + Math.abs(x - centre) * 0.15; if (dd < bd) { bd = dd; best = x; } }
    return best;
  }).sort((a, b) => a - b);
}
// a motif: a bar of rhythm (beats) and the steps the tune takes (in scale degrees)
function musMotif(R, pick, style) {
  const pools = {
    calm: [[2, 1, 1], [1, 1, 2], [1.5, 0.5, 2], [3, 1], [1, 0.5, 0.5, 2], [2, 2], [1, 1, 1, 1], [0.5, 0.5, 1, 2], [1, 2, 1]],
    bold: [[1.5, 0.5, 2], [1, 1, 2], [0.5, 0.5, 1, 2], [2, 1, 1], [1, 0.5, 0.5, 1, 1], [3, 1], [0.75, 0.25, 1, 2]],
    sparse: [[4], [3, 1], [2, 2], [2, 1, 1], [1, 3]],
  }, rhythm = pick(pools[style]).slice();
  const leap = style === 'bold' ? 0.35 : 0.2, steps = rhythm.map(() => (R() < leap ? pick([2, 3, -2, -3, 4, -4]) : pick([1, -1, 1, -1, 0, 2, -2])));
  return { rhythm, steps, up: R() < 0.5 ? 1 : -1 };
}
// a melody over the chords: the motif repeated, answered, moved and turned upside down, its strong notes on the chord
function musMelody(K, chords, bars, beat, R, pick, o) {
  const notes = [], lo = o.lo, hi = o.hi, a = musMotif(R, pick, o.style), b = musMotif(R, pick, o.style);
  const form = pick([['a', 'a', 'b', 'a2'], ['a', 'b', 'a', 'b2'], ['a', 'a2', 'b', 'b2'], ['a', 'b', 'b2', 'a2'], ['a', 'a', 'a2', 'b']]);
  let d = pick([2, 4, 0, 7]) + o.base;
  for (let bar = 0; bar < bars; bar++) {
    const kind = form[bar % 4], m0 = kind[0] === 'a' ? a : b, inv = kind.length > 1 && R() < 0.5 ? -1 : 1;
    const c = chords[bar], tones = [c, c + 2, c + 4].map(x => ((x % 7) + 7) % 7);
    if (o.rest && R() < o.rest && bar % 4 !== 0) continue;   // a breath
    let t = 0;
    m0.rhythm.forEach((len, i) => {
      if (i > 0 || bar % 4 === 0) d += m0.steps[i] * inv * (kind.length > 1 && i === 0 ? m0.up : 1);
      if (t === 0 || len >= 1.5) {                      // strong notes land on the chord
        let best = d, bd = 9;
        for (let x = d - 3; x <= d + 3; x++) if (tones.includes(((x % 7) + 7) % 7) && Math.abs(x - d) < bd) { bd = Math.abs(x - d); best = x; }
        d = best;
      }
      while (musDeg(K, d) > hi) d -= 7; while (musDeg(K, d) < lo) d += 7;
      const last = bar === bars - 1 && i === m0.rhythm.length - 1;
      if (last) { d = tones[0] + 7 * Math.floor(d / 7); if (musDeg(K, d) < lo) d += 7; }
      notes.push({ t: (bar * 4 + t) * beat, m: musDeg(K, d), dur: (last ? Math.max(len, 2) : len) * beat });
      t += len;
    });
  }
  return notes;
}
// an accompaniment pattern for a bar: which chord notes, when (in beats)
function musPattern(R, pick, kind) {
  if (kind === 'arp') { const shapes = [[0, 1, 2, 3, 2, 1, 0, 1], [0, 2, 1, 3, 1, 2, 0, 2], [0, 1, 2, 1, 3, 1, 2, 1], [0, 2, 3, 2, 1, 2, 3, 2], [3, 2, 1, 0, 1, 2, 3, 2]]; const s = pick(shapes); const tri = R() < 0.3; return (tri ? [0, 1, 2, 3, 1, 2, 0, 1, 2, 3, 2, 1] : s).map((k, i) => [k, i * (tri ? 1 / 3 : 0.5)]); }
  if (kind === 'alberti') return [0, 2, 1, 2, 0, 2, 1, 2].map((k, i) => [k, i * 0.5]);
  if (kind === 'pulse') { const acc = pick([[0, 1.5, 2, 3], [0, 1, 2, 3], [0, 0.5, 1.5, 2.5, 3], [0, 2, 2.5, 3.5]]); return acc.map(t => [-1, t]); }
  if (kind === 'broken') return [[0, 0], [-1, 1], [1, 2], [-1, 3]];
  return [[-1, 0]];
}

// a song's style turned into a key: its keynote placed between A2 and G#3, its mode (phrygian peace becomes minor)
const musKeyOf = (P, calm) => { const mode = calm && P.mode === 'phryg' ? 'minor' : !calm && (P.mode === 'major' || P.mode === 'lydian') ? 'mixo' : P.mode; return { root: 45 + ((P.root - 9 + 12) % 12), sc: MUS_SCALES[mode], minor: !!MUS_MINORISH[mode] }; };
const musClamp = (x, a, b) => Math.max(a, Math.min(b, x));
// peace (and a golden age): a new key, chords, motif, accompaniment and instruments every time; since 1.70 in the
// style of one of the owner's peaceful songs (MUS.prof: its key, mode, speed, brightness, drums)
function musPeace(add, T, g, golden, R, pick) {
  const PR = MUS.prof, scale = golden ? pick(['major', 'lydian', 'major', 'mixo']) : pick(['major', 'major', 'major', 'mixo', 'lydian', 'dorian', 'minor']);
  const K = PR ? musKeyOf(PR, true) : { root: 48 + pick([0, 2, 3, 5, 7, -2, -4]), sc: MUS_SCALES[scale], minor: !!MUS_MINORISH[scale] };
  const beat = PR ? musClamp(60 / PR.bpm * (0.95 + R() * 0.1), 0.4, 0.68) : 0.42 + R() * 0.2;
  const drums = PR && PR.perc > 0.1, bright = PR && PR.bright > 1400;
  const leads = [[['voice', 'reed'], ['voice', 'soft'], ['pluck', 0]], [['voice', 'soft'], ['voice', 'str'], ['voice', 'reed'], ['pluck', 0]], [['voice', 'soft'], ['voice', 'str'], ['piano', 0], ['voice', 'reed']], [['bell', 0], ['voice', 'synth'], ['voice', 'choirU'], ['piano', 0]]][g];
  const accs = [['pluck'], ['pluck', 'piano'], ['piano', 'piano', 'pluck'], ['bell', 'piano']][g];
  const sections = pick([['intro', 'A', 'B', 'A'], ['intro', 'A', 'A', 'B'], ['A', 'B', 'C', 'A'], ['intro', 'A', 'B'], ['intro', 'A', 'C', 'B', 'A']]);
  const theme = !golden && R() < 0.12;                 // now and then the theme, turned major, for old times' sake
  let t = T, prevV = null, melA = null;
  const progs = { A: musProg(K, pick([4, 4, 8]), R, pick), B: musProg(K, pick([4, 8]), R, pick, pick([3, 5, 1])), C: musProg(K, 4, R, pick, pick([5, 3])) };
  const leadA = bright && g < 3 ? pick([['voice', 'str'], ['voice', 'horn'], ['voice', 'choirA']]) : pick(leads), leadB = R() < 0.5 ? leadA : pick(leads);
  for (const sec of sections) {
    const bars = sec === 'intro' ? pick([2, 4]) : 8, prog = progs[sec === 'intro' ? 'A' : sec];
    const chords = Array.from({ length: bars }, (_, i) => prog[Math.floor(i * prog.length / Math.max(bars, prog.length)) % prog.length]);
    const accI = pick(accs), pat = musPattern(R, pick, pick(['arp', 'arp', 'alberti', 'broken', 'pulse'])), padTb = g === 3 ? pick(['soft', 'choirU']) : pick(['str', 'str', 'soft']);
    const loud = sec === 'intro' ? 0.7 : sec === 'C' ? 0.85 : 1;
    for (let bar = 0; bar < bars; bar++) {
      const tb = t + bar * 4 * beat, v = prevV = musVoice(musChord(K, chords[bar]), prevV, 60);
      if (R() < 0.85 || bar === 0) v.forEach((m, i) => add(tb, 'voice', m, 4 * beat, (golden ? 0.05 : 0.035) * loud, (i - 1) * 0.5, padTb, { n: 2, att: 0.9, rel: 1.2 }));
      add(tb, 'voice', musDeg(K, chords[bar]) - 12 - (musDeg(K, chords[bar]) > 52 ? 12 : 0), 4 * beat, 0.045 * loud, 0, 'str', { n: 1, att: 0.4, rel: 0.8 });
      const ext = [v[0], v[1], v[2], v[0] + 12];
      for (const [k, bt] of pat) {
        if (R() < 0.12 && bt > 0) continue;
        const notes = k < 0 ? v : [ext[k]];
        for (const m of notes) accI === 'bell' ? add(tb + bt * beat, 'bell', m + 12, 0.045 * loud, -0.3, 2, 1.2) : add(tb + bt * beat, accI, m + (accI === 'pluck' ? 12 : 0), (bt % 2 === 0 ? 0.08 : 0.06) * loud / (k < 0 ? 1.6 : 1), -0.3, 0);
      }
      if (golden && bar % 4 === 0) add(tb, 'bell', v[2] + 24, 0.05, 0.5, 3.5);
      if (drums && sec !== 'intro') for (let b = 0; b < 4; b++) {   // a light beat, as in the owner's livelier peaceful songs
        if (g <= 1) add(tb + b * beat, 'frame', b % 2 ? 0.08 : 0.13, 0.3);
        else { if (b % 2 === 0) add(tb + b * beat, 'kick', 0.25); add(tb + b * beat + beat / 2, 'hat', 0.03, 0.3); }
      }
    }
    if (sec !== 'intro') {
      let mel;
      if (theme && sec === 'A') { let mt = 0; mel = []; for (const [m, n] of MUS_THEME.tune) { if (mt + n > bars * 4) break; mel.push({ t: mt * beat, m: MUS_MAJ[m] + (K.root - 48) + 12, dur: n * beat }); mt += n; } }
      else if (sec === 'A' && melA && R() < 0.7) mel = melA.map(n => ({ t: n.t, m: n.m + (R() < 0.15 ? pick([2, -1]) : 0), dur: n.dur }));   // the A tune comes back, a little changed
      else mel = musMelody(K, chords, bars, beat, R, pick, { lo: K.root + 10, hi: K.root + 31, base: 7, style: sec === 'C' ? 'sparse' : 'calm', rest: 0.15 });
      if (sec === 'A' && !melA) melA = mel;
      const L = sec === 'B' ? leadB : leadA;
      for (const n of mel) {
        if (L[0] === 'voice') add(t + n.t, 'voice', n.m, n.dur * 0.95, 0.1, 0.25, L[1], { n: 1, att: 0.07, rel: 0.25, vib: 16, breath: L[1] === 'reed' || L[1] === 'soft' ? 0.04 : 0, lp: L[1] === 'synth' ? 2200 : 0 });
        else if (L[0] === 'bell') add(t + n.t, 'bell', n.m + 12, 0.1, 0.25, 1.4, 2.5);
        else add(t + n.t, L[0], n.m + (L[0] === 'pluck' ? 12 : 0), 0.11, 0.25, 0);
      }
    }
    t += bars * 4 * beat;
  }
  const v = musVoice(musChord(K, 0), prevV, 60);
  v.forEach((m, i) => add(t, 'voice', m, 4 * beat, 0.04, (i - 1) * 0.5, 'str', { n: 2, att: 0.3, rel: 2.5 }));
  return t + 4 * beat;
}

// a bar of drums: sixteen steps, the beat made fresh for each piece (the same within a section, so it grooves)
function musBeat(R, pick, g, density) {
  const b = { low: [], mid: [], hi: [] };
  b.low.push(0); if (R() < 0.9) b.low.push(8);
  for (let s = 1; s < 16; s++) if (s !== 8 && R() < density * (s % 4 === 0 ? 0.45 : s % 2 === 0 ? 0.25 : 0.1)) b.low.push(s);
  if (g <= 1) { for (let s = 0; s < 16; s += 2) if (R() < 0.55 + density * 0.4) b.hi.push(s); for (const s of [4, 12]) if (R() < 0.7) b.mid.push(s); }
  else { b.mid.push(4, 12); for (let s = 0; s < 16; s++) if (s % 2 === 0 || R() < density * 0.4) b.hi.push(s); }
  return b;
}
// war: by age, made fresh each time: drums, a driving low part, the men's chant and war cries, horns, chaos
function musWar(add, T, g, epic, R, pick) {
  const PR = MUS.prof, scale = pick(['minor', 'minor', 'phryg', 'dorian']), K = PR ? Object.assign(musKeyOf(PR, false), { minor: true }) : { root: pick([52, 50, 48, 45, 47]), sc: MUS_SCALES[scale], minor: true };
  const half = PR && PR.half, beat = PR ? musClamp(60 / PR.bpm * (0.95 + R() * 0.1), 0.34, 0.6) : [0.4, 0.38, 0.36, 0.35][g] + R() * 0.07, parts = epic ? ['intro', 'A', 'B', 'C', 'A', 'B'] : pick([['intro', 'A', 'B', 'C', 'B'], ['intro', 'A', 'B', 'A'], ['intro', 'B', 'C', 'A', 'B']]);
  const progs = { A: musProg(K, pick([2, 4, 4]), R, pick), B: musProg(K, 4, R, pick, pick([0, 5, 3])) };
  const dens = PR ? musClamp((PR.drive - 1.2) * 0.9 + 0.35, 0.3, 1) : 0.7;
  const beats = { A: musBeat(R, pick, g, dens * (0.8 + R() * 0.3)), B: musBeat(R, pick, g, dens * (1 + R() * 0.3)) };
  if (half) for (const k of ['A', 'B']) { beats[k].low = [0, pick([10, 11, 6])]; beats[k].mid = [8]; }   // a half-time beat (the owner's "Half-Time" songs)
  const ost = Array.from({ length: 16 }, (_, s) => (s === 0 || R() < 0.45 ? pick([0, 0, 0, 7, 12, 3]) : null));   // the low part's figure
  const chant = musMotif(R, pick, 'bold'), cryAt = pick([[3.5], [3.5, 7.5], [7.5], [1.5, 3.5]]), vow = g >= 2 ? 'choirA' : pick(['choirO', 'choirO', 'choirA']);
  const hornTb = g >= 2 ? pick(['horn', 'synth']) : 'horn';
  let t = T, melB = null;
  for (const part of parts) {
    const bars = part === 'intro' ? pick([2, 4]) : part === 'C' ? 4 : 8, big = epic || (part === 'B' && t > T + 30);
    const prog = progs[part === 'B' ? 'B' : 'A'], bt = beats[part === 'B' || part === 'C' ? 'B' : 'A'];
    const chords = Array.from({ length: bars }, (_, i) => prog[i % prog.length]);
    for (let bar = 0; bar < bars; bar++) {
      const tb = t + bar * 4 * beat, r = musDeg(K, chords[bar]) - (musDeg(K, chords[bar]) > 50 ? 12 : 0), q = beat / 4;
      const fill = bar === bars - 1 && part !== 'C';
      // drums
      if (part !== 'C' || bar >= 2) {
        for (const s of bt.low) if (part !== 'intro' || s === 0 || bar === bars - 1) g >= 2 && part !== 'intro' ? add(tb + s * q, 'kick', 0.55) : add(tb + s * q, 'taiko', s === 0 ? 0.8 : 0.55, 1 + (s % 4) * 0.08, (R() - 0.5) * 0.4);
        if (part !== 'intro') {
          for (const s of bt.mid) add(tb + s * q, g === 0 ? 'taiko' : 'snare', g === 0 ? 0.5 : 0.18, 1.4, 0.2);
          for (const s of bt.hi) g === 0 ? add(tb + s * q, 'frame', 0.13 + (s % 4 === 0 ? 0.06 : 0), 0.5) : g === 1 ? add(tb + s * q, 'snare', 0.07, 0.3) : add(tb + s * q, 'hat', 0.05, 0.3);
          if (g >= 2 && bar % 4 === 0) add(tb, 'taiko', 0.75, 1);
          if (g === 1 && bar % 2 === 0) add(tb, 'timp', r - 12, 0.5);
        }
        if (fill) for (let k = 0; k < 8; k++) add(tb + 2 * beat + k * beat / 4, g === 0 ? 'taiko' : 'snare', g === 0 ? 0.3 + k * 0.05 : 0.06 + k * 0.02, 1.2 + k * 0.03, 0);
      }
      if (part === 'intro') { if (bar === bars - 1) add(tb, 'swell', 4 * beat, 0.06); continue; }
      if (part === 'C') {                              // a break: clashing strings and metal, then the drums return
        if (bar === 0) for (const k of [0, 1, 6]) add(tb, 'voice', r + 12 + k, 16 * beat, 0.03, (R() - 0.5) * 1.4, 'str', { n: 3, spread: 50, att: 3, rel: 2, vib: 30 });
        if (R() < 0.6) add(tb + Math.floor(R() * 8) * beat / 2, 'bell', 70 + Math.floor(R() * 12), 0.03, (R() - 0.5) * 1.6, 2.76, 1.5);
        if (bar === 3) add(tb, 'swell', 4 * beat, 0.08);
        continue;
      }
      // the low part
      if (g === 0) add(tb, 'voice', r, 4 * beat, 0.055, 0, 'str', { n: 2, att: 0.2, rel: 0.4, lp: 900 });
      else for (let s = 0; s < 16; s++) if (ost[s] != null) g === 1 ? add(tb + s * q, 'voice', r + 12 + ost[s], q * 0.85, 0.05, 0.3, 'str', { n: 1, att: 0.01, rel: 0.05, vib: 0 }) : add(tb + s * q, 'bass', r + ost[s] - 12, q * 0.9, 0.14);
      // the men's chant: its own rhythm each piece, on the chord's notes; war cries where the piece puts them
      let ct = 0; chant.rhythm.forEach((len, i) => { const m = r - 12 + [0, 7, 3, 5, 0][i % 5] + (chant.steps[i] > 2 ? 12 : 0); add(tb + ct * beat, 'voice', Math.max(38, m), len * beat * 0.9, big ? 0.11 : 0.085, (i % 2 ? 0.2 : -0.2), vow, { n: 3, att: 0.04, rel: 0.25, spread: 22 }); ct += len; });
      if (g <= 1 || big) for (const c of cryAt) if (c < 4 || bar % 2) add(tb + (c % 4) * beat, 'shout', r - 5, 0.15);
      if (g <= 1 && R() < 0.25) add(tb + Math.floor(R() * 8) * beat / 2, 'bell', 70 + Math.floor(R() * 12), 0.022, (R() - 0.5) * 1.6, 2.76, 1.5);
      if (g === 3 && bar % 2 === 0) for (let s = 0; s < 8; s++) add(tb + s * beat / 2, 'bell', musChord(K, chords[bar])[s % 3] + 24, 0.035, s % 2 ? 0.5 : -0.5, 2, 0.5);
    }
    // the horns: in B a melody of their own (made from a bold motif), sometimes the theme's call
    if (part === 'B') {
      const mel = melB || (melB = R() < 0.2 ? (() => { let ht = 0; const out = []; for (let k = 0; k < 4; k++) for (const [m, n] of MUS_THEME.heads[k]) { out.push({ t: ht * beat, m: m - 52 + K.root + (g >= 2 ? 0 : -12), dur: n * beat }); ht += n; } return out; })()
        : musMelody(K, chords, bars, beat, R, pick, { lo: K.root - (g >= 2 ? 0 : 10), hi: K.root + (g >= 2 ? 22 : 12), base: 2, style: 'bold', rest: 0.1 }));
      for (const n of mel) { add(t + n.t, 'voice', n.m, n.dur, 0.07, -0.3, hornTb, { n: 3, att: 0.08, rel: 0.2, lp: 2400, scoop: 80, spread: 16 }); if (big) add(t + n.t, 'voice', n.m + 12, n.dur, 0.055, 0.2, 'choirA', { n: 3, att: 0.1, rel: 0.3 }); }
    }
    t += bars * 4 * beat;
  }
  add(t, 'taiko', 0.9, 1); add(t, 'timp', K.root - 12, 0.7);
  musChord(K, 0).forEach((m, i) => add(t, 'voice', m - 12, 6 * beat, 0.07, (i - 1) * 0.6, vow, { n: 3, att: 0.05, rel: 2 }));
  return t + 6 * beat;
}
// space: a drifting scale, slow chords that go where they like, far bells; later ages a pulse
function musSpace(add, T, g, R, pick) {
  const PR = MUS.prof, scale = pick(['lydian', 'dorian', 'major', 'mixo', 'minor']), K = PR ? musKeyOf(PR, true) : { root: 45 + Math.floor(R() * 10), sc: MUS_SCALES[scale], minor: !!MUS_MINORISH[scale] };
  const beat = PR ? musClamp(120 / PR.bpm, 0.6, 0.95) : 0.6 + R() * 0.3, bars = pick([10, 12, 14]), prog = musProg(K, pick([4, 6, 8]), R, pick), per = pick([1, 2]);
  const chords = Array.from({ length: bars }, (_, i) => prog[Math.floor(i / per) % prog.length]);
  const mel = musMelody(K, chords, bars, beat, R, pick, { lo: K.root + 14, hi: K.root + 36, base: 9, style: 'sparse', rest: 0.35 });
  const pad = g === 0 ? 'str' : pick(['choirU', 'soft', 'choirU']), pulse = g >= 2 && R() < 0.7, pat = musPattern(R, pick, 'arp');
  let prevV = null;
  for (let bar = 0; bar < bars; bar++) {
    const tb = T + bar * 4 * beat, v = prevV = musVoice(musChord(K, chords[bar]), prevV, 62);
    if (bar % per === 0) v.forEach((m, i) => add(tb, 'voice', m, 4 * beat * per, 0.035, (i - 1) * 0.8, pad, { n: 2, att: 1.8, rel: 2, vib: 6 }));
    if (bar % per === 0) add(tb, 'voice', v[0] - 24, 4 * beat * per, 0.04, 0, 'soft', { n: 1, att: 1, rel: 1.5, vib: 0 });
    if (pulse && bar >= 2) for (const [k, bt] of pat) if (k >= 0) add(tb + bt * beat, 'bell', [v[0], v[1], v[2], v[0] + 12][k] + 12, 0.03, k % 2 ? 0.6 : -0.6, 2, 0.6);
    if (g === 3 && bar >= bars / 2) for (let b = 0; b < 4; b++) add(tb + b * beat, 'kick', 0.22);
    if (R() < 0.15) add(tb, 'swell', 4 * beat, 0.03);
  }
  for (const n of mel) add(T + n.t, 'bell', n.m, 0.09, (R() - 0.5) * 1.4, 3.5, 4);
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
function musRender(mood, g, prof) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error('no offline audio'));
  MUS.prof = prof || null;
  let sc; try { sc = musCompose(mood, g); } finally { MUS.prof = null; }
  const sr = MUS_CFG.sr, ac = new OAC(2, Math.ceil(sc.len * sr), sr);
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
// the moods: an epic battle; at war, "action" (fighting now) or "tense" (no fighting just now); a golden age after a
// long peace; space (on another world, or zoomed out to the stars); peace
function musMood() {
  const t = game.time, foes = game.nations.filter(n => n.alive && n.hostile);
  let fight = 0;
  for (const a of game.attacks) fight += a.units || 0;
  for (const r of game.raids) if (!r.done) fight += r.budget || 0;
  if (foes.length || fight > 0) {
    const army = Math.max(1, totalUnits());
    const huge = fight >= MUS_CFG.epic.min && fight >= MUS_CFG.epic.share * army;
    MUS.epicT = huge ? MUS.epicT + 1 : 0;           // (checked every second)
    // a battle in space: fighting on another world, once you are in the Space Age (or a missile between worlds: musCue)
    if (fight > 0 && WORLD && realmEra() >= 7) musCue('spaceBattle');
    if (MUS.epicT >= MUS_CFG.epic.hold) return 'epic';
    if (fight > 0.5) return 'action';
    if (foes.length) return 'tense';
  } else MUS.epicT = 0;
  const lastWar = game.nations.reduce((a, n) => Math.max(a, n.peaceP || 0), 0);
  if (t - lastWar >= MUS_CFG.longPeace && game.countries.some(C => C.realm && C.realm.ga > t)) return 'golden';
  if (WORLD || DISK.R * cam.zoom < Math.min(cw, ch) * 0.45) return 'space';
  return 'peace';
}
const musCalm = m => m === 'peace' || m === 'golden' || m === 'space' || m === 'theme';
const musFighting = m => m === 'tense' || m === 'action' || m === 'epic' || m === 'war';
const musFlags = () => game.mus || (game.mus = {});   // saved with the game: start (the theme played), war (first war), space (a battle in space)
// the later game: half way through the Industrial age (half its technologies) or any later age (owner: "between a and b")
function musLate() {
  const e = realmEra();
  if (e >= 5) return true;
  if (e < 4) return false;
  const four = CFG.techs.filter(t => t.era === 4);
  return four.filter(t => game.research.done.has(t.id)).length * 2 >= four.length;
}
// something happened that has its own song: the first war, a triumph, a war's end, a big loss, aliens, a battle in space
const MUS_CUE_RANK = { loss: 1, warEnd: 1, triumph: 2, alien: 3, firstWar: 3, spaceBattle: 3 };
function musCue(kind) {
  if (kind === 'spaceBattle') { if (musFlags().space) return; musFlags().space = 1; }
  if (kind === 'alien') { if (musFlags().alien) return; musFlags().alien = 1; }
  if (!SND.ctx || SND.muted) return;
  const now = SND.ctx.currentTime, C = MUS.cue;
  if (C && now - C.t < 120 && MUS_CUE_RANK[C.kind] > MUS_CUE_RANK[kind]) return;
  MUS.cue = { kind, t: now };
}
// a song for this mood: never the one that just played; the ones not heard for a while are likelier
function musSongFor(mood, peek) {
  const now = SND.ctx.currentTime, late = musLate(), F = musFlags(), C = MUS.cue && now - MUS.cue.t < 120 ? MUS.cue.kind : null;
  const ok = (k, S) => k !== MUS.lastId && !MUS.bad[k] && (!S.late || late) && (!S.after || F[S.after]);
  if (C) { const list = Object.keys(MUS_SONGS).filter(k => (MUS_SONGS[k].cue || []).includes(C) && ok(k, MUS_SONGS[k])); if (list.length) { if (!peek) MUS.cue = null; return musPick(list); } }
  if (!F.start && musCalm(mood) && ok('stone-resonant-chant', MUS_SONGS['stone-resonant-chant'])) return 'stone-resonant-chant';
  if (musFighting(mood) && !F.war && ok('fimbulwinters-call', MUS_SONGS['fimbulwinters-call'])) return 'fimbulwinters-call';
  const pool = mood === 'theme' ? 'peace' : mood, list = [];
  let sum = 0;
  for (const k in MUS_SONGS) {
    const S = MUS_SONGS[k], w0 = (S.pools[pool] || 0);
    if (!w0 || !ok(k, S)) continue;
    const ago = MUS.played[k] == null ? 1e9 : now - MUS.played[k], w = w0 * Math.max(0.15, Math.min(2, ago / 900));
    list.push([k, w]); sum += w;
  }
  if (!sum) return null;
  let r = musRnd() * sum;
  for (const [k, w] of list) if ((r -= w) <= 0) return k;
  return list[list.length - 1][0];
}
// the style a backup piece is written in: one of the songs of its mood (its key, mode, speed, brightness, drums)
function musProfileFor(mood) {
  const pool = mood === 'theme' ? 'peace' : mood, list = Object.keys(MUS_SONGS).filter(k => MUS_SONGS[k].pools[pool]);
  return list.length ? MUS_SONGS[musPick(list)].p : null;
}
const musGenMood = m => (m === 'tense' || m === 'action' ? 'war' : m);
// on the tap that turns music on: one player for the owner's songs, started (silently) by that tap, so an iPhone lets
// it play later; each song is fetched only when it plays
// all music goes through one bus a little under the sound effects, and dips for a moment under each of them (2026-12-16)
function musBus() {
  if (!MUS.bus) { MUS.bus = SND.ctx.createGain(); MUS.bus.gain.value = MUS_CFG.underFx; MUS.bus.connect(SND.master); }
  return MUS.bus;
}
function musDuck(sec) {
  if (!MUS.bus || !SND.ctx) return;
  const g = MUS.bus.gain, now = SND.ctx.currentTime, lo = MUS_CFG.underFx * MUS_CFG.duck;
  try { g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(lo, now + 0.06); g.setValueAtTime(lo, now + sec * 0.7); g.linearRampToValueAtTime(MUS_CFG.underFx, now + sec + 0.6); } catch (e) {}
}
function musUnlock() {
  if (MUS.el || !SND.ctx) return;
  try {
    const el = new Audio(), sr = 8000, n = 800, b = new ArrayBuffer(44 + n * 2), d = new DataView(b);   // a tenth of a second of silence
    const w = (o, str) => { for (let i = 0; i < str.length; i++) d.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
    el.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    const src = SND.ctx.createMediaElementSource(el), gain = SND.ctx.createGain(); gain.gain.value = 0; src.connect(gain); gain.connect(musBus());
    MUS.el = el; MUS.elGain = gain;
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden && MUS.cur && MUS.cur.el) el.pause(); else if (!document.hidden && MUS.cur && MUS.cur.el && !SND.muted) musTryPlay(MUS.cur); });
  } catch (e) { MUS.el = null; }
}
// start a piece: one of the owner's songs (through the one player) or a written piece
function musStart(item) {
  const c = SND.ctx, now = c.currentTime, lvl = MUS_CFG.level[musGenMood(item.mood)] || 0.6;
  if (!item.title) MUS.lastId = item.song || null;
  if (item.song) {
    const el = MUS.el, g = MUS.elGain, v = (document.querySelector('script[src*="game.js"]') || {}).src?.split('?v=')[1] || '1', id = item.song;
    el.src = `music/${id}.m4a?v=${v}`;
    g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(MUS_CFG.songLevel, now + 1.5);
    const P = MUS.cur = { mood: item.mood, song: id, title: !!item.title, gain: g, el, end: now + 400 };
    P.fail = () => {
      if (MUS.cur !== P) return;
      MUS.cur = null;
      if (P.title) { MUS.titleBad[id] = true; musNextTitle(); return; }
      MUS.bad[id] = 1; MUS.backupNow = true; MUS.gapUntil = 0;
    };
    el.onloadedmetadata = () => { if (MUS.cur === P && isFinite(el.duration)) P.end = SND.ctx.currentTime + el.duration - el.currentTime; };
    el.onended = () => {
      if (MUS.cur !== P) return;
      if (P.title) { MUS.cur = null; musNextTitle(); } else P.end = 0;
    };
    el.onerror = P.fail;
    el.onplaying = () => {
      if (MUS.cur !== P) return;
      P.blocked = false;
      if (id === 'stone-resonant-chant') musFlags().start = 1;
      musButtonLabel();
    };
    musTryPlay(P);
    if (P.title) return;
    MUS.played[id] = now;
    if (musFighting(item.mood)) musFlags().war = 1;
    if (MUS.lab) toast('🎵 ' + MUS_SONGS[id].name);
    return;
  }
  const src = c.createBufferSource(), gain = c.createGain();
  src.buffer = item.buf; gain.gain.value = lvl * item.k;
  src.connect(gain); gain.connect(musBus()); src.start(now + 0.05);
  MUS.cur = { mood: item.mood, gen: 1, src, gain, end: now + item.buf.duration };
  if (MUS.lab) toast('🎼 Backup music: ' + musGenMood(item.mood));
}
function musFadeOut(sec) {
  const P = MUS.cur;
  if (!P) return;
  const c = SND.ctx, now = c.currentTime;
  try { P.gain.gain.cancelScheduledValues(now); P.gain.gain.setValueAtTime(P.gain.gain.value, now); P.gain.gain.linearRampToValueAtTime(0, now + sec); } catch (e) {}
  if (P.src) try { P.src.stop(now + sec + 0.05); } catch (e) {}
  if (P.el) setTimeout(() => { if (!MUS.cur || MUS.cur.el !== P.el) try { P.el.pause(); } catch (e) {} }, sec * 1000 + 100);
  MUS.cur = null;
}
const musGap = r => r[0] + musRnd() * (r[1] - r[0]);
// write a backup piece in the background, in the style of one of the mood's songs
function musWrite(mood) {
  const era = MUS_ERA[Math.min(9, realmEra())];
  MUS.busy = true;
  musRender(musGenMood(mood), era, musProfileFor(mood)).then(r => { MUS.busy = false; r.mood = mood; if (!SND.muted) MUS.next = r; }, () => { MUS.busy = false; });
}
// called every frame; does its work once a second
function stepMusic() {
  if (TITLE.on || MUS.cur?.blocked || SND.muted || !SND.ctx || document.hidden) return;
  const now = SND.ctx.currentTime;
  if (now < MUS.checkAt) return;
  MUS.checkAt = now + 1;
  if (!MUS.seeded) { MUS.seeded = true; MUS.rs = (Date.now() ^ 0x5bd1e995) >>> 0 || 1; }
  const mood = musMood();
  if (mood !== MUS.mood) { MUS.mood = mood; MUS.since = now; }
  const P = MUS.cur, cue = MUS.cue && now - MUS.cue.t < 120;
  if (P && now >= P.end) {                        // a piece ended: a quiet gap, sometimes a longer one with a backup piece in it
    MUS.cur = null;
    if (P.song && !musFighting(mood) && musRnd() < MUS_CFG.fillChance) { MUS.fill = true; MUS.gapUntil = now + musGap(MUS_CFG.fillGap); }
    else { MUS.gapUntil = now + musGap(MUS_CFG.gap); MUS.genTurn = !!P.song && musRnd() < MUS_CFG.genShare; }
  } else if (P && P.lab) return;                   // chosen in the lab: it plays to the end
  else if (P) {
    // the mood changed under the piece: war breaks out, the war is over, a battle grows huge, aliens, a battle in space
    const urgent = cue && (MUS.cue.kind === 'alien' || MUS.cue.kind === 'spaceBattle') && P.song !== 'first-contact' && P.song !== 'frostfield-annihilation';
    const wrong = (musFighting(mood) && musCalm(P.mood)) || (musCalm(mood) && musFighting(P.mood) && now - MUS.since > 8) || (mood === 'epic' && P.gen) || urgent;
    if (wrong) { musFadeOut(MUS_CFG.fade); MUS.gapUntil = now + MUS_CFG.fade + (musFighting(mood) || cue ? musGap(MUS_CFG.warGap) : musGap(MUS_CFG.gap)); MUS.next = null; MUS.fill = false; }
    return;
  }
  // nothing playing: a war that has just broken out (or a moment with its own song) doesn't wait for a long gap
  if ((musFighting(mood) && !musFighting(MUS.lastMood)) || cue) MUS.gapUntil = Math.min(MUS.gapUntil, now + musGap(MUS_CFG.warGap));
  if (MUS.next && musGenMood(MUS.next.mood) !== musGenMood(mood)) MUS.next = null;   // written for another mood
  // a backup piece: in a long gap, when a song can't be played, or when only the song just heard would fit
  // (or its turn as a piece of its own: not when a moment, the theme of a new world or the first war wants its song)
  const F = musFlags(), genTurn = MUS.genTurn && !cue && F.start && !(musFighting(mood) && !F.war);
  let song = null;
  if (!MUS.fill && !MUS.backupNow && !genTurn) { song = musSongFor(mood, true); if (!song) MUS.backupNow = true; }
  if ((MUS.fill || MUS.backupNow || genTurn) && !MUS.next && !MUS.busy) musWrite(mood);
  if (now < MUS.gapUntil) return;
  if (song) { song = musSongFor(mood) || song; MUS.lastMood = mood; musStart({ mood, song }); return; }
  if (MUS.next) {
    const it = MUS.next; MUS.next = null; MUS.fill = false; MUS.backupNow = false; MUS.genTurn = false; MUS.lastMood = mood;
    musStart(it);
  }
}
// the Music lab: a song or a backup piece now (the speaker turns on by itself); it plays to the end
function musPlayNow(kind, arg) {
  if (SND.muted) toggleMute(false);
  if (!SND.ctx) return;
  musFadeOut(0.4); MUS.next = null; MUS.lab = true;
  const go = it => { MUS.gapUntil = 1e9; MUS.lastMood = it.mood; musStart(it); if (MUS.cur) MUS.cur.lab = true; };
  if (kind === 'song') return go({ mood: arg.mood || 'peace', song: arg.id });
  if (kind === 'mood') { const s = musSongFor(arg); return s ? go({ mood: arg, song: s }) : toast('No song of that kind can play just now (not the one just heard).'); }
  if (kind === 'cue') { MUS.cue = { kind: arg, t: SND.ctx.currentTime }; const s = musSongFor('peace'); return s ? go({ mood: arg === 'spaceBattle' ? 'action' : 'peace', song: s }) : toast('That song just played.'); }
  toast('Writing the backup music…');
  const g = MUS.labG != null ? MUS.labG : MUS_ERA[Math.min(9, realmEra())];
  MUS.busy = true; musRender(musGenMood(arg), g, musProfileFor(arg)).then(it => { MUS.busy = false; it.mood = arg; go(it); }, () => { MUS.busy = false; toast('This browser cannot make the music.'); });
}
// The menu and the title/intro control use the same local preference.
function musMute(off) {
  if (off) { musFadeOut(0.5); MUS.next = null; }
  else {
    MUS.gapUntil = 0; MUS.checkAt = 0; musUnlock();
    if (TITLE.on) musPlayTitle();
    else if (CUT.on && CUT.id === 'intro') musPlayIntro();
  }
  musButtonLabel();
}

// The preference belongs to this browser's save slot. Never copy a host's
// speaker setting into a guest's world or carry it over to a fresh game.
const musSetting = () => SAVE_KEY + ':muted';
function musRemember() {
  if (LAB || params.has('shared')) return;
  try { localStorage.setItem(musSetting(), SND.muted ? '1' : '0'); } catch (e) {}
}
function musBoot() {
  if (LAB || params.has('shared')) { SND.muted = true; return; }
  try { SND.muted = !!RESUME && localStorage.getItem(musSetting()) === '1'; } catch (e) {}
  if (!RESUME) musRemember();
  const wake = e => {
    if (SND.muted || e.target?.closest?.('#music-switch') || document.hidden) return;
    if (!SND.ctx || SND.ctx.state !== 'running' || MUS.cur?.blocked) musWake();
  };
  for (const kind of ['pointerup','touchend','click','keydown']) document.addEventListener(kind,wake,true);
}
function musWake() {
  if (SND.muted) return;
  try {
    sndInit();
    if (!SND.ctx) return;
    musUnlock();
    if (SND.ctx.state !== 'running') SND.ctx.resume().then(musButtonLabel, musButtonLabel);
    if (MUS.cur?.el && (MUS.cur.blocked || MUS.cur.el.paused)) musTryPlay(MUS.cur);
  } catch (e) { /* Another gesture may release an interrupted phone context. */ }
}
function musTryPlay(piece) {
  if (document.hidden || SND.muted) return;
  const play = piece.el.play();
  if (play) play.catch(err => {
    if (MUS.cur !== piece || err.name === 'AbortError') return;
    if (err.name === 'NotAllowedError') {
      piece.blocked = true;
      musButtonLabel();
    } else piece.fail();
  });
}
function musButtonLabel() {
  const b = $('music-switch');
  if (!b) return;
  const blocked = !SND.muted && (MUS.cur?.blocked || SND.ctx?.state !== 'running');
  b.textContent = SND.muted ? '🔇' : blocked ? '▶ Music' : '🎵';
  b.setAttribute('aria-label', SND.muted ? 'Turn music on' : blocked ? 'Play music' : 'Mute music');
  b.title = b.getAttribute('aria-label');
}
function musHideButton() { $('music-switch')?.remove(); }
function musButton(parent) {
  musHideButton();
  const b = document.createElement('button');
  b.id = 'music-switch';
  b.onclick = e => {
    e.stopPropagation();
    if (!SND.muted && (MUS.cur?.blocked || SND.ctx?.state !== 'running')) musWake();
    else toggleMute();
  };
  parent.appendChild(b);
  musButtonLabel();
}
const musTitleFirst = roll => roll < 0.9 ? 'heros-ascent-1' : 'fimbulwinters-call-title';
function musTitle() {
  MUS.titleSong = musTitleFirst(crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296);
  MUS.titleBad = {};
  if (!SND.muted) { musWake(); musPlayTitle(); }
  musButton($('open-worlds'));
}
function musPlayTitle() {
  if (TITLE.on && !SND.muted && MUS.el && !MUS.titleBad[MUS.titleSong])
    musStart({song:MUS.titleSong, mood:'peace', title:true});
}
function musNextTitle() {
  const next = MUS.titleSong === 'heros-ascent-1' ? 'fimbulwinters-call-title' : 'heros-ascent-1';
  if (!MUS.titleBad[next]) MUS.titleSong = next;
  musPlayTitle();
}
function musLeaveTitle() {
  musHideButton();
  if (MUS.cur?.title) musFadeOut(0.4);
  MUS.checkAt = MUS.gapUntil = 0;
}
function musPlayIntro() {
  if (MUS.el && !MUS.bad['stone-resonant-chant']) musStart({song:'stone-resonant-chant',mood:'theme'});
}
function musIntro() {
  musLeaveTitle();
  SND.muted = false;
  musRemember();
  musWake();
  musPlayIntro();
  musButton(document.body);
}
