'use strict';
// =====================================================================================================
// ---------- the twelve arrival films ----------
// Each film is a finished video (previews/film/<id>_wide.mp4, and _tall.mp4 for an upright phone), made by tools/films.
// The phone only has to play it: nothing is drawn picture by picture, so it stays smooth and needs little memory (the
// older films were drawn live from large pictures, and phones choked on them; owner, 2026-12-24). The game draws only
// the words an alien says itself, because they name the player's realm. Nobody narrates.
// =====================================================================================================
const FILM_WORDS = {      // [from, to, words] in seconds of the film
  skaari: [[15.6, 18.6, S => `We have watched your wars, ${S.main.name}. They were good.`], [18.8, 21.3, () => 'Pay. Fight. Or send your best.']],
  arb: [[5.3, 9.0, S => `${S.main.name}. This is your story.`], [18.9, 23.2, () => 'You have won everything. Now you will be judged.']],
  myco: [[16.9, 17.95, () => 'We'], [18.0, 19.05, () => 'We ... are'], [19.1, 20.25, () => 'We ... are ... here'], [20.3, 22.7, () => 'We ... are ... here ... now.']],
  arch: [[17.8, 21.8, () => 'May I see your library?']],
};
const FILM = { v: null, id: '', tall: null, ready: false, failed: false, needTap: false, waited: 0, over: false, bad: null };
const filmTall = () => ch > cw * 1.05;
function filmFit() {                                               // fill the screen when the shape nearly fits, otherwise show all of it
  const v = FILM.v, a = FILM.tall ? 3 / 4 : 16 / 9, s = cw / ch, k = s > a ? s / a : a / s;
  if (v) v.style.objectFit = k < 1.2 ? 'cover' : 'contain';
}
function filmTry() {
  const v = FILM.v;
  if (!v) return;
  const p = v.play();
  if (p) p.then(() => { FILM.needTap = false; }, e => { if (FILM.v === v && e && e.name === 'NotAllowedError') FILM.needTap = true; });   // iPhone's Low Power Mode wants a tap first
}
function filmOpen(id, at) {
  filmClose();
  const v = document.createElement('video');
  v.id = 'cut-film'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#000;pointer-events:none';
  v.style.setProperty('visibility', 'visible', 'important');       // the rest of the page is hidden during a scene
  Object.assign(FILM, { v, id, tall: filmTall(), ready: false, failed: false, needTap: false, waited: 0, over: false });
  v.onplaying = () => { if (FILM.v === v) { FILM.ready = true; FILM.needTap = false; } };
  v.onended = () => { if (FILM.v === v) FILM.over = true; };
  v.onerror = () => { if (FILM.v === v) FILM.failed = true; };
  v.src = `previews/film/${id}_${FILM.tall ? 'tall' : 'wide'}.mp4?f=2`;
  if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true });
  document.body.insertBefore(v, cutCv);
  filmFit(); filmTry();
}
function filmClose() {                                             // give the memory back at once
  const v = FILM.v;
  FILM.v = null; FILM.id = '';
  if (!v) return;
  v.onplaying = v.onended = v.onerror = null;
  v.pause(); v.removeAttribute('src'); v.load(); v.remove();
}
addEventListener('pointerdown', () => { if (FILM.v && FILM.needTap) filmTry(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && FILM.v && !FILM.over) filmTry(); });

function filmReel(id, dur) {
  const words = FILM_WORDS[id] || [];
  CUT_SCENES[id] = [{ d: dur, cover: true,
    cam() {                                                        // the film's own clock leads; the scene follows it
      if (!FILM.v || FILM.id !== id) filmOpen(id, 0);
      else if (FILM.tall !== filmTall()) filmOpen(id, FILM.v.currentTime);   // the phone was turned
      const now = performance.now();
      FILM.waited += Math.min(0.1, (now - (FILM.last || now)) / 1000); FILM.last = now;
      if (FILM.v.currentTime !== FILM.seen) { FILM.seen = FILM.v.currentTime; FILM.waited = 0; }
      if (FILM.needTap) FILM.waited = 0;
      filmFit();
      if (FILM.over || FILM.failed && FILM.waited > 2 || FILM.waited > 20) { if (!FILM.over && CUT.t < dur * 0.8) FILM.bad = id; filmClose(); CUT.t = dur; }
      else CUT.t = Math.min(FILM.v.currentTime, dur - 0.02);
    },
    draw(g, e, t, S) {
      if (!FILM.v) { cutFade(g, 1); return; }
      const plain = { size: Math.min(28, Math.max(19, cw / 40)), weight: 500, band: 0.5, glow: '#000' };
      if (FILM.failed) { cutText(g, 'This film could not be loaded.', 99, plain); return; }
      if (FILM.needTap) { cutText(g, 'Tap to play', 99, plain); return; }
      if (!FILM.ready || FILM.waited > 0.6) {                      // still loading: a small light breathes in the middle
        const a = 0.35 + 0.3 * Math.sin(performance.now() / 380), x = cw / 2, y = ch / 2, r = g.createRadialGradient(x, y, 0, x, y, 22);
        r.addColorStop(0, `rgba(210,225,255,${a})`); r.addColorStop(1, 'rgba(210,225,255,0)'); g.fillStyle = r; g.fillRect(x - 22, y - 22, 44, 44);
      }
      // the lower edge of the picture itself, which on a phone is well above the lower edge of the screen
      const a = FILM.tall ? 3 / 4 : 16 / 9, H = FILM.v.style.objectFit === 'cover' ? ch : Math.min(ch, cw / a), y = (ch / 2 + H * (FILM.tall ? 0.40 : 0.37)) / ch;
      for (const [from, to, say] of words) if (t >= from && t < to) {
        g.save(); g.globalAlpha = Math.min(c01((t - from) / 0.45), c01((to - t) / (words.length > 2 && to < words[words.length - 1][0] ? 0.05 : 0.45)));
        cutText(g, say(S), 999, { ...plain, y }); g.restore();
      }
    } },
  { d: 1.1, cam() { filmClose(); const v = CUT.v0; cutCam(v, v, 0); }, draw(g, e, t, S) { cutFade(g, S.standIn ? 1 : 1 - cE(e)); } }];
}
// how long each film is, in seconds (tools/films prints it)
for (const [id, dur] of Object.entries({ stone: 26.8, bloom: 21.1, skaari: 22.0, myco: 23.3, lumen: 21.5, rem: 23.7, choir: 23.7, arb: 24.1, thal: 23.0, arch: 23.4, lev: 24.4, maw: 19.65 })) filmReel(id, dur);
