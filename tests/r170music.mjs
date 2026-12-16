// 1.70: the owner's songs (owner, 2026-12-16). Music starts off; the first song of a new world is the theme (Stone-Resonant
// Chant); the 19 songs are served; each mood has its songs (peace, golden, space, tense war, fighting, epic battles); the
// first war plays Fimbulwinter's Call; a triumph The Hero's Ascent; a war's end The Weight of Silence; aliens First Contact;
// a battle in space Frostfield Annihilation, which then joins the battles; later-game songs only in the later game; never
// the same song twice in a row; backup music in each song's style when no song fits or a song can't load; the marks are
// saved with the game; Music off stops it all. Usage: node r170music.mjs [port]
import { chromium, CHROME } from './pw.mjs';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-seen-update', '9.9'); });
await p.goto(`http://localhost:${port}/?seed=777`);
await p.waitForFunction(() => !document.getElementById('loading') && window.__game && window.__game.game.started, null, { timeout: 300000, polling: 500 });
let bad = 0; const ok = (c, t, x) => { console.log(c ? 'ok  ' : 'FAIL', t, x === undefined ? '' : JSON.stringify(x)); if (!c) bad++; };
const E = s => p.evaluate(s => (0, eval)(s), s);

ok(await E('SND.muted && !SND.ctx'), 'the game opens with the music off');
await E(`toggleMute(false)`);
await p.waitForTimeout(4000);
const first = await E(`({ song: MUS.cur && MUS.cur.song, t: MUS.el && MUS.el.currentTime, fx: Object.keys(SND.loops).length + Object.keys(SND.buf).length, start: musFlags().start })`);
ok(first.song === 'stone-resonant-chant' && first.t > 0.5 && first.start, 'the first song of a new world is the theme, and it plays', first);
ok(first.fx === 0, 'no sound effects');

const songs = await p.evaluate(async () => { const r = {}; for (const k of Object.keys(MUS_SONGS)) r[k] = (await fetch(`music/${k}.m4a`, { method: 'HEAD' })).status; return r; });
ok(Object.keys(songs).length === 20 && Object.values(songs).every(s => s === 200), 'all 20 songs are served (Shower too, 2026-12-16)', songs);

const r = await E(`(() => { const r = {}; musFadeOut(0.05); MUS.cue = null;
  const pool = (mood, n = 300) => { const seen = {}; let rep = 0; for (let i = 0; i < n; i++) { const s = musSongFor(mood); if (s === MUS.lastId) rep++; seen[s] = (seen[s] || 0) + 1; MUS.lastId = s; MUS.played[s] = SND.ctx.currentTime; } return { seen, rep }; };
  const F = musFlags(); F.start = 1; F.war = 1; delete F.space;
  r.peace = pool('peace'); r.golden = pool('golden'); r.space = pool('space'); r.tense = pool('tense'); r.action = pool('action'); r.epic = pool('epic');
  // later game
  const done = new Set(game.research.done); r.lateBefore = musLate();
  CFG.techs.filter(t => t.era <= 5).forEach(t => game.research.done.add(t.id)); realmEra.d = null; r.lateAfter = musLate(); r.peaceLate = pool('peace'); r.tenseLate = pool('tense');
  game.research.done = done; realmEra.d = null;
  // the first war
  delete F.war; MUS.lastId = null; r.firstWar = musSongFor('tense'); F.war = 1;
  // moments
  const cue = k => { MUS.cue = null; musCue(k); return musSongFor('peace'); };
  r.triumph = cue('triumph'); r.warEnd = cue('warEnd'); r.loss = cue('loss'); r.alien = cue('alien'); r.alienAgain = cue('alien');
  r.frostBefore = !!pool('action', 100).seen['frostfield-annihilation'];
  MUS.cue = null; musCue('spaceBattle'); r.space1 = musSongFor('action'); r.frostAfter = !!pool('action', 200).seen['frostfield-annihilation'];
  // nothing fits: backup
  const save = { ...MUS.bad }; for (const k in MUS_SONGS) MUS.bad[k] = 1; r.none = musSongFor('peace'); MUS.bad = save;
  return r; })()`);
const reps = ['peace', 'golden', 'space', 'tense', 'action', 'epic'].reduce((a, k) => a + r[k].rep, 0);
ok(reps === 0, 'never the same song twice in a row (1,800 picks)', reps);
ok(r.peace.seen['earth-to-stars'] && r.peace.seen['curious-horizons'] && r.peace.seen['measured-minor'] && r.peace.seen['luminous-resolution'] && !r.peace.seen['blood-of-the-north'], 'peace songs', Object.keys(r.peace.seen));
ok(r.golden.seen['luminous-resolution'] > 20, 'golden ages favour Luminous Resolution', r.golden.seen);
ok(r.tense.seen['half-time-strategy'] > 40 && !r.tense.seen['half-time-pulse'] && !r.tense.seen['earth-to-stars'], 'tense war: Half-Time Strategy most, war songs, no peace songs', r.tense.seen);
ok(r.action.seen['half-time-pulse'] > 40 && !r.action.seen['half-time-strategy'], 'fighting: Half-Time Pulse most', r.action.seen);
ok(r.epic.seen['heros-ascent-1'] && r.epic.seen['the-final-stand'], 'epic battles: The Hero\'s Ascent, The Final Stand…', r.epic.seen);
ok(!r.peace.seen['ascension-protocol'] && !r.tense.seen['fimbulwinters-call-late'] && r.peaceLate.seen['ascension-protocol'] && r.tenseLate.seen['fimbulwinters-call-late'] && !r.lateBefore && r.lateAfter, 'later-game songs only in the later game', { before: r.lateBefore, after: r.lateAfter });
ok(r.firstWar === 'fimbulwinters-call', 'the first war plays Fimbulwinter\'s Call', r.firstWar);
ok(/heros-ascent/.test(r.triumph) && /weight-of-silence/.test(r.warEnd) && /weight-of-silence/.test(r.loss), 'a triumph, a war\'s end, a lost territory', [r.triumph, r.warEnd, r.loss]);
ok(r.alien === 'first-contact' && r.alienAgain !== 'first-contact', 'aliens met: First Contact (once)', [r.alien, r.alienAgain]);
ok(!r.frostBefore && r.space1 === 'frostfield-annihilation' && r.frostAfter, 'a battle in space: Frostfield Annihilation, then it joins the battles', [r.frostBefore, r.space1, r.frostAfter]);
ok(r.none === null, 'no song fits: backup music', r.none);

// backup music in each style: written, not silent
for (const [mood, g] of [['peace', 0], ['golden', 2], ['space', 3], ['action', 0], ['tense', 1], ['epic', 2]]) {
  const x = await p.evaluate(async ([mood, g]) => {
    const prof = musProfileFor(mood), t0 = performance.now(), it = await musRender(musGenMood(mood), g, prof), d = it.buf.getChannelData(0);
    let pk = 0, quiet = 0, run = 0; const step = Math.floor(it.buf.sampleRate / 4);
    for (let i = 0; i < d.length; i += step) { let e = 0; for (let j = i; j < Math.min(d.length, i + step); j += 4) { e += d[j] * d[j]; pk = Math.max(pk, Math.abs(d[j])); } e = Math.sqrt(e / (step / 4)); run = e < 0.002 ? run + 0.25 : 0; quiet = Math.max(quiet, run); }
    return { secs: +it.buf.duration.toFixed(1), ms: Math.round(performance.now() - t0), pk: +pk.toFixed(3), quiet, prof };
  }, [mood, g]);
  ok(x.pk > 0.01 && x.quiet < 6 && x.secs > 25 && x.ms < x.secs * 1000 * 1.5, `backup music, ${mood}, age ${g}, in a song's style`, x);
}
// a song that can't load: a backup piece stands in
const fb = await p.evaluate(async () => { (0, eval)(`MUS_SONGS['zz-missing'] = { name: 'Missing', pools: { peace: 100 }, p: MUS_SONGS['measured-minor'].p }; musFadeOut(0.05); MUS.next = null; MUS.lab = false; MUS.lastId = null; musStart({ mood: 'peace', song: 'zz-missing' })`); await new Promise(ok => setTimeout(ok, 1500)); const r = (0, eval)(`({ bad: !!MUS.bad['zz-missing'], backup: MUS.backupNow || !!MUS.cur && !!MUS.cur.gen || MUS.busy || !!MUS.next })`); (0, eval)(`delete MUS_SONGS['zz-missing']`); return r; });
ok(fb.bad && fb.backup, 'a song that cannot load is skipped for a backup piece', fb);
// the game's own music as a piece of its own (owner approved): on its turn a piece is written instead of a song
const mix = await E(`(() => { musFadeOut(0.05); MUS.next = null; MUS.lab = false; MUS.cue = null; MUS.busy = false; musFlags().start = 1; MUS.fill = false; MUS.backupNow = false; MUS.genTurn = true; MUS.gapUntil = 0; MUS.checkAt = 0; stepMusic();
  return { writing: MUS.busy || !!MUS.next, song: MUS.cur && MUS.cur.song || null, share: MUS_CFG.genShare }; })()`);
ok(mix.writing && !mix.song, 'on its turn the game\'s own music plays as a piece of its own (about 1 in 5)', mix);
await p.waitForFunction(() => (0, eval)('!MUS.busy'), null, { timeout: 120000, polling: 500 });
// the marks are saved with the game
const sv = await E(`(() => { saveGame(); const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); return s.mus || (s.home && s.home.mus) || null; })()`);
ok(sv && sv.start === 1 && sv.war === 1 && sv.space === 1 && sv.alien === 1, 'the music\'s marks are saved with the game', sv);
await E(`toggleMute(true)`); await p.waitForTimeout(900);
ok(await E(`!MUS.cur && MUS.el.paused`), 'Music off stops it');
const errs2 = errs.filter(e => !/404/.test(e));   // (the missing song asked for on purpose)
ok(errs2.length === 0, 'no errors', errs2.slice(0, 5));
console.log(bad ? `${bad} FAILED` : 'ALL OK');
await b.close();
process.exit(bad ? 1 : 0);
