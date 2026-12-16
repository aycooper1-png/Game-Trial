// 1.69: music (owner, 2026-12-16). The speaker button turns music on (it starts off); the sound effects are gone; every
// mood (peace, golden, space, war, epic, the theme) in every age (ancient, gunpowder, modern, the stars) is written and
// recorded without errors, is not silent, and is recorded quickly; the conductor picks the right mood (war when at war,
// an epic battle when the fight is huge, space on another world or zoomed out, a golden age after a long peace); the
// owner's songs are served and play through the one player. Writes /tmp/r169-<mood>-<age>.wav samples if asked
// (node r169music.mjs [port] [wav]).
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
const port = process.argv[2] || 8765, wav = process.argv[3] === 'wav';
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await p.goto(`http://localhost:${port}/?seed=777`);
await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const E = s => p.evaluate(s => (0, eval)(s), s);

ok(await E('SND.muted && !SND.ctx'), 'the game opens with the music off');
// turning it on: no effects fetched, the music starts writing its first piece (the theme)
await E(`toggleMute(false)`);
await p.waitForTimeout(2500);
const on = await E(`({ fx: SND_FX, loops: Object.keys(SND.loops).length, bufs: Object.keys(SND.buf).length, label: (updateGameMenu(), document.querySelector('#gmenu button[data-act="mute"]').textContent), busy: MUS.busy || !!MUS.next || !!MUS.cur, el: !!MUS.el })`);
ok(!on.fx && on.loops === 0 && on.bufs === 0, 'no sound effects: none fetched, none playing', on);
ok(/Music on/.test(on.label), 'the button says Music on', on.label);
ok(on.busy, 'the first piece is being written or playing', on);
ok(on.el, 'the player for the owner\'s songs is ready');

// every mood in every age: recorded, not silent, how long it takes
for (const mood of ['theme', 'peace', 'golden', 'space', 'war', 'epic']) for (const g of [0, 1, 2, 3]) {
  if (mood === 'theme' && g > 0 && g < 3) continue;
  const r = await p.evaluate(async ([mood, g, wav]) => {
    const t0 = performance.now();
    const it = await musRender(mood, g), ms = performance.now() - t0, d = it.buf.getChannelData(0);
    let pk = 0, sum = 0, quiet = 0, run = 0; const step = Math.floor(it.buf.sampleRate / 4);
    for (let i = 0; i < d.length; i += step) { let e = 0; for (let j = i; j < Math.min(d.length, i + step); j += 4) { e += d[j] * d[j]; pk = Math.max(pk, Math.abs(d[j])); } e = Math.sqrt(e / (step / 4)); sum += e; run = e < 0.002 ? run + 0.25 : 0; quiet = Math.max(quiet, run); }
    const out = { secs: +it.buf.duration.toFixed(1), ms: Math.round(ms), pk: +pk.toFixed(3), quietest: quiet, nan: !isFinite(pk) };
    if (wav) {   // 16-bit stereo, for listening
      const L = it.buf.getChannelData(0), R = it.buf.getChannelData(1), n = L.length, k = it.k * 0.9, b = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { b[2 * i] = Math.max(-1, Math.min(1, L[i] * k)) * 32767; b[2 * i + 1] = Math.max(-1, Math.min(1, R[i] * k)) * 32767; }
      let s = ''; const u = new Uint8Array(b.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      out.pcm = btoa(s); out.sr = it.buf.sampleRate;
    }
    return out;
  }, [mood, g, wav]);
  if (r.pcm) { fs.writeFileSync(`/tmp/r169-${mood}-${g}.pcm`, Buffer.from(r.pcm, 'base64')); delete r.pcm; }
  ok(!r.nan && r.pk > 0.01 && r.quietest < 6 && r.secs > 25, `${mood}, age ${g}: written and recorded, never silent long`, r);
}

// the conductor's moods
const moods = await E(`(() => { const r = {}, save = { WORLD, z: cam.zoom };
  r.peace = musMood();
  const n = game.nations.find(m => m.alive && !m.dumb) || game.nations.find(m => m.alive);
  n.hostile = true; r.war = musMood();
  game.attacks.push({ units: 5000, lx: 0, ly: 0 }); for (let i = 0; i < 25; i++) musMood(); r.epic = musMood(); game.attacks.pop(); r.after = musMood();
  n.hostile = false; MUS.epicT = 0;
  cam.zoom = 0.05; r.zoomedOut = musMood(); cam.zoom = save.z;
  game.time = Math.max(game.time, 2000); game.nations.forEach(m => { m.peaceP = 0; }); const C = game.countries[0]; C.realm = C.realm || {}; const ga = C.realm.ga; C.realm.ga = game.time + 100; r.golden = musMood();
  game.nations[0].peaceP = game.time - 60; r.goldenAfterWar = musMood(); C.realm.ga = ga;
  return r; })()`);
ok(moods.peace === 'peace', 'peace when nothing is happening', moods.peace);
ok(moods.war === 'war', 'war when at war', moods.war);
ok(moods.epic === 'epic' && moods.after === 'war', 'an epic battle when the fight is huge for 20 seconds; war again after', moods);
ok(moods.zoomedOut === 'space', 'space when zoomed out to the stars', moods.zoomedOut);
ok(moods.golden === 'golden' && moods.goldenAfterWar === 'peace', 'a golden age after a long peace (not after a recent war)', moods);

// the owner's songs: served, and one plays through the player
const song = await p.evaluate(async () => {
  const r = {};
  for (const k of ['heros-ascent-1', 'heros-ascent-2', 'luminous-resolution', 'weight-of-silence-1', 'weight-of-silence-2']) { const res = await fetch(`music/${k}.m4a`, { method: 'HEAD' }); r[k] = res.status; }
  (0, eval)(`MUS_TRACKS.epic = ['heros-ascent-1']; musPlayNow('epic', 1)`);
  await new Promise(ok => setTimeout(ok, 3000));
  r.playing = (0, eval)(`!!(MUS.cur && MUS.cur.track === 'heros-ascent-1' && MUS.cur.lab && MUS.el.currentTime > 0.3)`);
  r.dur = (0, eval)(`MUS.el.duration`);
  (0, eval)(`toggleMute(true)`); await new Promise(ok => setTimeout(ok, 800));
  r.stopped = (0, eval)(`!MUS.cur && MUS.el.paused`);
  return r;
});
ok(Object.values(song).filter(v => v === 200).length === 5, 'the five songs are served', song);
ok(song.playing && song.dur > 100, 'a song plays through the player', song);
ok(song.stopped, 'Music off stops it');
ok(errs.length === 0, 'no errors', errs.slice(0, 5));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
process.exit(bad ? 1 : 0);
