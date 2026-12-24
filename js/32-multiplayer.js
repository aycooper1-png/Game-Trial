'use strict';
// Game Trial · js/32-multiplayer.js · Multiplayer: codes, the connection, the waiting room, host and friend, Rivals, MP_ORDERS.
// Part 32 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ---------- multiplayer: two players, one world. The host's game runs the world; the friend's game shows it ----------
// The host starts a game with Multiplayer, copies the link and sends it however they like. The friend opens it and
// the game starts for both. Co-op: you share one empire. Rivals: the friend runs a nation of their own.
// The two browsers link up directly through the free PeerJS matchmaking service (no game server). The host's game
// sends the friend the whole world every couple of seconds; the friend's orders go to the host, who carries them out.
// =====================================================================================================
const MP = { role: null, style: 'coop', room: null, nid: -1, depth: 0, conn: null, peer: null, waiting: false, ui: false, sent: 0, lastSnap: 0, tr: params.get('tr') || 'peer' };
if (params.get('mp') === 'host') Object.assign(MP, { role: 'host', style: params.get('style') === 'rivals' ? 'rivals' : 'coop', room: params.get('room') });
if (params.get('join')) Object.assign(MP, { role: 'guest', style: params.get('style') === 'rivals' ? 'rivals' : 'coop', room: params.get('join') });
const mpGuest = () => MP.role === 'guest';
const mpRival = () => MP.style === 'rivals';
const SNAP_EVERY = 2;
// the link the host can also send: the same map (seed and mode), the room to join, the style
const mpLink = () => `${location.origin}${location.pathname}?join=${MP.room}&seed=${SEED}&style=${MP.style}&mode=${game.gmode}${ROOM?"&open=1":""}${mpTestQ()}`;
// tests only: &tr=bc (two tabs of one browser, no network) and &ps=host:port (a matchmaking server of your own)
const mpTestQ = () => (MP.tr === 'bc' ? '&tr=bc' : '') + (params.get('ps') ? '&ps=' + params.get('ps') : '') + relayTestQ();
// ---------- game codes: six letters and digits that say everything a friend's game needs ----------
// The first five are random (they name the room, and the map's seed is worked out from them); the last one holds the
// style and how the other nations play. No 0, O, 1 or I: they are too easy to mix up when read out.
const MP_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MP_MODES = ['peaceful', 'easy', 'normal', 'hard', 'murder'];
function mpCodeSeed(code) {
  let h = 2166136261;
  for (const ch of code.slice(0, 5)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 1000000;
}
function mpMakeCode(style, mode) {
  const rnd = n => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; } catch (e) { return (Math.random() * n) | 0; } };
  let s = '';
  for (let k = 0; k < 5; k++) s += MP_ABC[rnd(32)];
  const v = (style === 'coop' ? 5 : 0) + Math.max(0, MP_MODES.indexOf(mode));
  return s + MP_ABC[v + 10 * rnd(3)];
}
// what a typed code means (spaces, dashes and small letters are fine), or null if it can't be a code
function mpReadCode(text) {
  const code = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6 || [...code].some(ch => !MP_ABC.includes(ch))) return null;
  const v = MP_ABC.indexOf(code[5]) % 10;
  return { code, seed: mpCodeSeed(code), style: v >= 5 ? 'coop' : 'rivals', mode: MP_MODES[v % 5] };
}
// ---------- the wire: PeerJS (or, for testing, two tabs of one browser) ----------
// PeerJS (MIT licence) ships with the game; the copy on unpkg is the fallback
function mpLoadPeer() {
  const load = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => (window.Peer ? ok() : fail(new Error('no Peer'))); s.onerror = () => fail(new Error('could not load ' + src));
    document.head.appendChild(s);
  });
  if (window.Peer) return Promise.resolve();
  return load('peerjs.min.js').catch(() => load('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'));
}
// The state of the line between the two players. A watchdog (mpWatch, once a second) keeps it alive: it sends a
// heartbeat, notices a dead line within seconds, and redials by itself, so nobody has to reload the page.
const LINK = { up: false, rx: 0, tx: 0, nextPeer: 0, nextDial: 0, dialAt: 0, fails: 0, lostAt: 0, gone: false, timer: null, lock: null, notFound: 0 };
const MP_NET = { ping: 2, dead: 12, wake: 5, dialWait: 15, grace: 45, busy: 1500000 };   // seconds (busy: bytes still waiting to go out)
const mpPeerId = () => 'gametrial-' + MP.room;
const mpOpen = () => !!MP.conn && MP.conn.open !== false;
// too much still waiting to go out (a slow line): big updates wait a moment instead of piling up
function mpBusy() {
  if (MP.conn && MP.conn.relay) return relayBusy();   // (1.57.1) through the relay (js/44-relay.js)
  const c = MP.conn, dc = c && c.dataChannel;
  return !!dc && ((dc.bufferedAmount || 0) + (c.bufferSize || 0) * 16000 > MP_NET.busy);
}
function mpSend(msg) {
  if (ROOM) return roomSend(msg);
  if (!mpOpen()) return false;
  if (msg && typeof msg === 'object') msg.vw = viewW;   // (1.57) which planet this player is looking at
  try { MP.conn.send(JSON.stringify(msg)); LINK.tx = performance.now(); return true; } catch (e) { console.warn('mp send', e); return false; }
}
function mpOnData(d, c) {
  if (c !== MP.conn) return;                       // a line we've already given up on
  LINK.rx = performance.now();
  if (!LINK.up) mpUp();
  let m;
  try { m = typeof d === 'string' ? JSON.parse(d) : d; } catch (e) { console.warn('mp message', e); return; }
  if (m && typeof m.vw === 'number') MP.peerWorld = m.vw;   // (1.57) the other player's planet runs every moment
  if (!m || m.t === 'ping') return;
  try { mpOnMsg(m); } catch (e) { console.warn('mp message', m.t, e); }
}
function mpPeerOpts() {
  const ps = (params.get('ps') || '').split(':');
  return { debug: 0, ...(ps[1] ? { host: ps[0], port: +ps[1], path: '/', secure: false } : {}), config: { iceServers: [
    { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] },
    { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }], sdpSemantics: 'unified-plan' } };
}
const MP_NETERR = ['network', 'server-error', 'socket-error', 'socket-closed'];
// the line is up (again)
function mpUp() {
  LINK.up = true; LINK.fails = 0; LINK.notFound = 0;
  if (LINK.lostAt) { LINK.lostAt = 0; mpBanner(''); }
}
// hook a data connection up: the newest one is the line, older ones are ignored
function mpWire(c) {
  c.on('open', () => {
    if (c !== MP.conn) return;
    LINK.rx = performance.now();
    if (mpGuest()) { mpStatus('Connected. Getting the world…'); mpSend({ t: MP.joined ? 'rejoin' : 'join' }); }
  });
  c.on('data', d => mpOnData(d, c));
  c.on('close', () => mpDrop(c));
  c.on('error', e => { console.warn('mp line', e && e.type); mpDrop(c); });
}
// this line is dead: let go of it (the watchdog brings a new one up)
function mpDrop(c) {
  if (c !== MP.conn) return;
  MP.conn = null;
  const was = LINK.up;
  LINK.up = false;
  try { c.close(); } catch (e) { /* already closed */ }
  LINK.nextDial = performance.now() + 800;
  if (was || MP.joined) mpLost();
}
// open (or reopen) our place on the matchmaking service
function mpPeer() {
  const now = performance.now();
  LINK.nextPeer = now + 5000;
  if (MP.peer && !MP.peer.destroyed) { try { MP.peer.destroy(); } catch (e) { /* gone already */ } }
  let p;
  try { p = MP.peer = MP.role === 'host' ? new window.Peer(mpPeerId(), mpPeerOpts()) : new window.Peer(mpPeerOpts()); }
  catch (e) { mpStatus('This browser cannot open a direct connection (WebRTC is switched off or blocked).'); return; }
  p.on('open', () => {
    if (p !== MP.peer) return;
    if (MP.role === 'host') { if (MP.waiting) mpStatus('Room open. Waiting for your friend…'); }
    else { mpStatus('Looking for your friend\'s game…'); LINK.nextDial = 0; mpWatch(); }
  });
  p.on('disconnected', () => { if (p === MP.peer) LINK.nextPeer = performance.now() + 1500; });   // lost the matchmaking service: the watchdog signs in again (a line already up carries on)
  p.on('error', e => {
    if (p !== MP.peer) return;
    const t = e && e.type;
    if (t === 'peer-unavailable') {                // the host's room isn't there (yet): keep trying
      const c = MP.conn;
      if (c && !c.open) { MP.conn = null; try { c.close(); } catch (e2) { /* never opened */ } }
      LINK.notFound++; LINK.nextDial = performance.now() + Math.min(8000, 2000 + LINK.notFound * 500);
      mpStatus(MP.joined ? 'Waiting for the host to come back…' : LINK.notFound < 4 ? 'Looking for your friend\'s game…' : 'Can\'t find that game yet: still trying. Check the code with your friend, and that their game is open on their screen.');
      return;
    }
    if (t === 'unavailable-id') { LINK.nextPeer = performance.now() + 4000; if (MP.waiting) mpStatus('Reopening the room…'); return; }   // a reload: the old room takes a moment to close
    if (MP_NETERR.includes(t)) { LINK.nextPeer = performance.now() + 3000; if (!mpOpen()) mpStatus('Can\'t reach the free matchmaking service (PeerJS) right now: trying again…'); return; }
    if (t === 'browser-incompatible' || t === 'webrtc') { mpStatus('This browser cannot open a direct connection (WebRTC is switched off or blocked).'); return; }
    console.warn('mp peer', t, e && e.message);
  });
  if (MP.role === 'host') p.on('connection', c => {
    const cid = (c.metadata && c.metadata.cid) || null;
    const alive = MP.conn && MP.conn.open && performance.now() - LINK.rx < 8000;
    if (alive && cid !== MP.guestId) {             // two players only: a stranger while your friend is in
      c.on('open', () => { try { c.send(JSON.stringify({ t: 'full' })); } catch (e) { /* they've gone */ } setTimeout(() => { try { c.close(); } catch (e) { /* gone */ } }, 800); });
      return;
    }
    const old = MP.conn;                           // your friend dialling again: the new line replaces the old one
    MP.conn = c; MP.guestId = cid; LINK.up = false;
    if (old && old !== c) { try { old.close(); } catch (e) { /* gone */ } }
    mpWire(c);
  });
}
// the friend dials the host's room
function mpDial() {
  const p = MP.peer, now = performance.now();
  if (!p || p.destroyed || !p.open || p.disconnected || params.get('nodirect')) return;   // (nodirect: tests, as a network that blocks direct lines)
  LINK.dialAt = now; LINK.nextDial = now + 3000;
  let c;
  try { c = p.connect(mpPeerId(), { reliable: true, metadata: { cid: MP.cid } }); } catch (e) { console.warn('mp dial', e); return; }
  if (!c) return;
  MP.conn = c;
  mpWire(c);
}
// once a second: heartbeat, dead-line check, and bringing back whatever has gone
function mpWatch() {
  if (!MP.role || MP.tr === 'bc' || !window.Peer) return;
  const now = performance.now(), c = MP.conn;
  if (c && c.open) {
    if (now - LINK.tx > MP_NET.ping * 1000) mpSend({ t: 'ping' });
    const ice = c.peerConnection && c.peerConnection.iceConnectionState;
    if (now - LINK.rx > MP_NET.dead * 1000 || ice === 'failed' || ice === 'closed') mpDrop(c);
  } else if (c && mpGuest() && now - LINK.dialAt > MP_NET.dialWait * 1000) {   // a dial that never got through
    MP.conn = null;
    try { c.close(); } catch (e) { /* never opened */ }
    LINK.fails++;
    LINK.nextDial = now + Math.min(6000, 1000 * LINK.fails);
    if (LINK.fails % 2 === 0) LINK.nextPeer = 0, mpPeer();   // a fresh start sometimes gets through where a retry doesn't
    if (!MP.joined) mpStatus('Still connecting… (try ' + (LINK.fails + 1) + '). Some networks block direct connections: if this goes on, one of you could try another Wi-Fi or mobile data.');
  }
  const p = MP.peer;
  if (!p || p.destroyed) { if (now >= LINK.nextPeer) mpPeer(); }
  else if (p.disconnected) { if (now >= LINK.nextPeer) { LINK.nextPeer = now + 5000; try { p.reconnect(); } catch (e) { mpPeer(); } } }
  else if (mpGuest() && p.open && !MP.conn && now >= LINK.nextDial) mpDial();
  // the host: a friend gone for good (not just a hiccup) hands their rivals nation to the computer
  if (MP.role === 'host' && LINK.lostAt && !LINK.gone && now - LINK.lostAt > MP_NET.grace * 1000) {
    LINK.gone = true;
    const n = game.nations[MP.nid];
    if (n && mpRival()) { n.human = false; mpBanner('Your friend has left: the computer runs their nation until they come back (the same code works).', true); }
    else mpBanner('Your friend has left. The same code lets them back in.', true);
  }
}
async function mpConnect() {
  if (MP.tr === 'bc') {                            // testing: two tabs talk over a BroadcastChannel
    const ch = new BroadcastChannel('gt-' + MP.room), me = MP.role;
    const conn = { send: d => ch.postMessage({ from: me, d }), close: () => ch.close() };
    ch.onmessage = e => { const m = e.data; if (m.from !== me) mpOnData(m.d, conn); };
    MP.conn = conn; LINK.up = true;
    if (mpGuest()) mpSend({ t: 'join' });
    return;
  }
  try { MP.cid = localStorage.getItem('gt-mp-cid') || ''; } catch (e) { MP.cid = ''; }
  if (!MP.cid) { MP.cid = Math.random().toString(36).slice(2, 12); try { localStorage.setItem('gt-mp-cid', MP.cid); } catch (e) { /* storage blocked */ } }
  relayStart();                                    // (1.57.1) the relay, for networks that block direct lines (js/44-relay.js)
  let peerOk = true;
  try { await mpLoadPeer(); } catch (e) { peerOk = false; mpStatus('Could not load the direct connection (PeerJS): trying the relay…'); }
  if (peerOk) mpPeer();
  if (!LINK.timer) {
    LINK.timer = setInterval(() => { try { mpWatch(); } catch (e) { console.warn('mp watch', e); } try { relayWatch(); } catch (e) { console.warn('mp relay', e); } }, 1000);
    // back from another app or a locked screen (phones freeze the page): give the line a few seconds to show it's alive, then redial
    const wake = () => {
      if (document.hidden) return;
      const now = performance.now();
      LINK.rx = Math.max(LINK.rx, now - (MP_NET.dead - MP_NET.wake) * 1000);
      LINK.nextPeer = Math.min(LINK.nextPeer, now + 300); LINK.nextDial = Math.min(LINK.nextDial, now + 300);
      mpSend({ t: 'ping' });
      mpAwake();
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pageshow', wake);
    window.addEventListener('online', wake);
    mpAwake();
  }
}
// keep the screen on during a multiplayer game where the browser allows it: a sleeping phone drops the line
function mpAwake() {
  try {
    if (!MP.role || !navigator.wakeLock || document.hidden || (LINK.lock && !LINK.lock.released)) return;
    navigator.wakeLock.request('screen').then(l => { LINK.lock = l; }, () => {});
  } catch (e) { /* not allowed here */ }
}
// a strip at the top of the screen about the line (nothing shown while all is well)
function mpBanner(text, fade) {
  let el = $('mp-net');
  if (!text) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'mp-net'; document.body.appendChild(el); }
  el.textContent = text;
  clearTimeout(mpBanner.t);
  if (fade) mpBanner.t = setTimeout(() => { if (el.isConnected) el.remove(); }, 9000);
}
function mpLost() {
  if (!LINK.lostAt) LINK.lostAt = performance.now();
  LINK.gone = false;
  if (MP.role === 'host') {
    if (MP.waiting) return;
    mpBanner('Your friend\'s connection dropped. Waiting for them to reconnect…');
  } else if (MP.joined) mpBanner(mpRival() ? 'Connection to your friend lost. Reconnecting… (your realm carries on)' : 'Connection to the host lost. Reconnecting… (the game waits)');
  else mpStatus('Connection lost: trying again…');
}
function mpStart() {
  mpWrap();
  // the host's game is the world: a hidden tab gets no animation frames, so it keeps time with a slow timer instead
  if (MP.role === 'host') {
    let last = performance.now();
    setInterval(() => {
      const now = performance.now(), dt = Math.min(2, (now - last) / 1000); last = now;
      if (planning || !document.hidden || !MP.conn) return;
      try { for (let k = 0; k < Math.round(dt * CFG.tickHz); k++) tickAll(1 / CFG.tickHz); } catch (e) { console.error(e); }
    }, 500);
  }
  if (mpGuest()) {
    noSave = !mpRival() || !RESUME;                // co-op: the host's game is the game; rivals: your realm is saved here once it's set up
    mpJoinScreen();
  } else mpWaitingRoom();
  mpConnect();
}
const mpCodeShown = () => (mpReadCode(MP.room) ? MP.room : '');
function mpJoinScreen() {
  const code = mpCodeShown();
  showModal(`<div class="md-title">Joining your friend's game…</div><div class="md-body">${code ? `<div class="mp-code small">${code}</div>` : ''}<div id="mp-status" class="g">${mpStatusText || 'Connecting…'}</div>
    <div class="d">This keeps trying by itself. The host's game must be open on their screen.</div></div>`, [{ label: 'Play alone instead', act: () => { MP.role = null; location.search = ''; } }]);
}
// ---------- the waiting room ----------
let mpStatusText = '';
function mpStatus(t) { mpStatusText = t; const el = $('mp-status'); if (el) el.textContent = t; }
function mpWaitingRoom() {
  MP.waiting = true;
  const code = mpCodeShown();
  showModal(`<div class="md-title">Waiting for your friend</div><div class="md-body">${code ? `Your game code:
    <div class="mp-code" id="mp-code">${code}</div>
    Your friend opens the game, taps <b>New map → 🎮 Multiplayer → Join a game</b> and types this code. The game starts for both of you as soon as they're in.
    <div class="d" style="margin-top:8px">Or send them this link instead:</div>` : 'Send them this link (any way you like). The game starts as soon as they open it.'}
    <div class="mp-link"><input id="mp-link" readonly value="${mpLink()}"><button id="mp-copy">Copy</button></div>
    <div class="d">${mpRival() ? 'Rivals: they get a nation of their own on this map.' : 'Co-op: you share one empire.'} · ${modeName()}</div>
    <div id="mp-status" class="g">${mpStatusText || 'Opening the room…'}</div>
    <div class="d">Keep this screen open while you wait.</div></div>`,
    [{ label: 'Play alone instead', act: () => { MP.waiting = false; MP.role = null; if (MP.peer) MP.peer.destroy(); if (MP.conn && MP.conn.close) MP.conn.close(); MP.conn = null; mpBanner(''); } }]);
  const copy = (text, said) => (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => mpStatus(said), () => { const el = $('mp-link'); if (el) { const was = el.value; el.value = text; el.select(); document.execCommand('copy'); el.value = was; } mpStatus(said); });
  $('mp-copy').onclick = () => { $('mp-link').select(); copy($('mp-link').value, 'Link copied. Waiting for your friend…'); };
  if ($('mp-code')) $('mp-code').onclick = () => copy(code, 'Code copied. Waiting for your friend…');
}
// ---------- starting a multiplayer game (from New map): host one, or join one with a code ----------
function mpSetup() {
  showModal(`<div class="md-title">🎮 Multiplayer</div><div class="md-body">Choose a world.
    <div class="mode-list">
      <button class="mode-btn mp" id="mp-go-open"><b>Open multiplayer</b><span>Anyone can join · up to 8 players</span></button>
      <button class="mode-btn mp" id="mp-go-private"><b>Private Rivals</b><span>Invite by code · up to 8 players</span></button>
      <button class="mode-btn mp" id="mp-go-join"><b>Join a game</b><span>Type the code your friend gave you.</span></button>
      <button class="mode-btn mp" id="mp-go-host"><b>Co-op</b><span>Two players share one empire · private code</span></button>
    </div></div>`, [{ label: 'Cancel', act: () => {} }]);
  $('mp-go-open').onclick = () => lobbyForm(null,'',true);
  $('mp-go-private').onclick = () => lobbyForm(null,'',false);
  $('mp-go-host').onclick = () => { closeModal(); mpHostSetup(); };
  $('mp-go-join').onclick = () => { closeModal(); mpJoinSetup(); };
}
function mpHostSetup() {
  let style = 'coop', mode = game.gmode || 'normal';
  const draw = () => {
    showModal(`<div class="md-title">Host a game</div><div class="md-body">You host a new map. When you start, you get a code for your friend; the game begins once they join.
      <div class="lbl" style="margin-top:8px">HOW YOU PLAY</div>
      <div class="mode-list">
        <button class="mode-btn${style === 'coop' ? ' sel' : ''}" data-style="coop"><b>Co-op</b><span>You both command one shared empire.</span></button>
      </div>
      <div class="lbl" style="margin-top:8px">THE OTHER NATIONS</div>
      <div class="mode-list">${Object.entries(MODES).map(([k, M]) => `<button class="mode-btn small${mode === k ? ' sel' : ''}" data-m="${k}"><b>${M.name}</b></button>`).join('')}</div>
      ${aiOptions()}<div class="d" style="margin-top:8px">Starting a new map replaces your saved single-player game.</div></div>`,
      [{ label: 'Start game', cls: 'go', act: () => mpHost(style, mode,aiSelection()) }, { label: 'Back', act: () => mpSetup() }]);
    for (const el of document.querySelectorAll('#md-text [data-style]')) el.onclick = () => { style = el.dataset.style; draw(); };
    for (const el of document.querySelectorAll('#md-text [data-m]')) el.onclick = () => { mode = el.dataset.m; draw(); };
  };
  draw();
}
function mpJoinSetup(typed, msg) {
  showModal(`<div class="md-title">Join a game</div><div class="md-body">Type the 6-character code your friend's game is showing.
    <input id="mp-code-in" class="mp-code-in" maxlength="9" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" inputmode="text" placeholder="CODE" value="${(typed || '').replace(/[^A-Za-z0-9 -]/g, '')}">
    <div id="mp-join-msg" class="${msg ? 'r' : 'd'}">${msg || 'Codes use letters and the digits 2 to 9 (never 0, O, 1 or I).'}</div></div>`,
    [{ label: 'Join', cls: 'go', act: () => mpJoin(($('mp-code-in') || {}).value) }, { label: 'Back', act: () => mpSetup() }]);
  const el = $('mp-code-in');
  el.oninput = () => { el.value = el.value.toUpperCase(); const m = $('mp-join-msg'); if (m && m.className === 'r') { m.className = 'd'; m.textContent = 'Codes use letters and the digits 2 to 9 (never 0, O, 1 or I).'; } };
  el.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { const v = el.value; closeModal(); mpJoin(v); } };
  if (!TOUCH) setTimeout(() => el.focus(), 30);
}
// join with a code: the code says which room, which map and which rules
function mpJoin(text) {
  const c = mpReadCode(text);
  if (!c) return mpJoinSetup(text, 'That isn\'t a game code: it has 6 letters and digits (never 0, O, 1 or I). Check it with your friend.');
  if (c.style === 'rivals' && MP_ABC.indexOf(c.code[5]) >= 20) return lobbyForm(c.code, c.code);
  saveGame();                                      // your own single-player game stays as it is
  noSave = true;
  location.search = `?join=${c.code}&seed=${c.seed}&style=${c.style}${c.mode !== 'normal' ? '&mode=' + c.mode : ''}${mpTestQ()}`;
}
function mpHost(style, mode,pair='') {
  noSave = true;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ }
  const room = mpMakeCode(style, mode), seed = mpCodeSeed(room);
  location.search = `?mp=host&style=${style}&room=${room}&seed=${seed}${aiQuery(pair)}${mode !== 'normal' ? '&mode=' + mode : ''}${mpTestQ()}`;
}
// ---------- the host: snapshots out, orders in ----------
function mpSnapshot() {
  const was = WORLD;
  mpLiveSave = true;
  try {
    useWorld(0);
    const data = worldSave();
    data.worlds = WORLDS.map(P => (P.star ? starSaveOf(P.id) : P.id && worldData[P.id] ? onWorld(P.id, worldSave) : null));
    data.live = mpLive();
    data.mpCam = [cam.x, cam.y];
    data.mp = { style: MP.style, nid: MP.nid, hostName: (game.countries.find(c => c.alive) || {}).short || 'Host' };
    useWorld(was);
    return data;
  } finally { mpLiveSave = false; useWorld(was); }
}
let mpLiveSave = false;                            // a live snapshot: things on the move stay where they are (not sent home)
const MP_DROP = new Set(['job', 'L', 'via', 'trail', 'plan', 'ride']);
const mpClean = arr => JSON.parse(JSON.stringify(arr, (k, v) => (MP_DROP.has(k) ? undefined : v)));
function mpLive() {
  const out = {};
  for (const k of ['armies', 'attacks', 'raids', 'pushes', 'missiles', 'blasts']) { try { out[k] = mpClean(game[k] || []); } catch (e) { out[k] = []; } }
  for (const a of out.armies) if (Array.isArray(a.pts) && a.k > 0) { a.pts = a.pts.slice(a.k); if (Array.isArray(a.spd)) a.spd = a.spd.slice(a.k); a.k = 0; }   // (1.61) only the way still ahead
  // (1.61) each hauler's way ahead only (from where it is, at most MP_AHEAD points, to 2 decimals): the whole of every
  // path made the update hundreds of KB in a big game; the next update, 2 s later, brings the next stretch
  const r2 = p => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100], ahead = (a, k) => (a ? a.slice(k, k + MP_AHEAD) : a);
  try { out.cars = game.cars.map(v => { const k = v.pts ? Math.max(0, v.k || 0) : 0; return { id: v.id, kind: 'car', country: v.country, tier: v.tier, x: v.x, y: v.y, cargo: v.cargo, pts: v.pts ? v.pts.slice(k, k + MP_AHEAD).map(r2) : v.pts, spd: ahead(v.spd, k), k: 0, f: v.f, ride: v.ride ? ahead(v.ride, k) : null, home: v.home, plan: [], idle: 0 }; }); } catch (e) { out.cars = []; }
  return out;
}
// (1.61) Co-op updates. Until 1.60 the host sent the whole game every 2 s (1.1 MB in the owner's 2.5-hour game), and the
// friend's game reloaded all of it whenever anything on the map had changed (26 updates in 29 late in that game: a
// building, a farm's field, a road, a border), which took longer and longer as the game grew: on the owner's phone it
// became unplayable. Now: the whole game (with the map) only when the map has changed, and at most every MP_FULL_GAP
// seconds; in between a slim update with the numbers (stocks, people, troops, research, diplomacy, every building's
// state, the vehicles on the move), which the friend copies in place. The friend's own game runs on between updates
// as before, and does what the friend orders at once, so nothing waits on the next full update but other changes to the
// map (AI's number: 8 s).
const MP_FULL_GAP = 8, MP_AHEAD = 40;
// the map's fingerprint: land, buildings (and farm fields), roads, walls, links, bridges, space; a change needs a full load
function mpMapKey(sv) {
  const key = w => JSON.stringify([w.runs, w.green || null, w.buildings.map(b => [b.i, b.t, !!b.site, b.field ? b.field.length : 0]),
    (w.roads || []).length, (w.roads || []).filter(r => r.w).length, (w.walls || []).map(x => x[3] || 0), (w.connects || []).length, (w.links || []).length, (w.bridges || []).length,
    w.space ? [w.space.counts, (w.space.flights || []).length, (w.space.orbitals || []).length, (w.space.shuttles || []).length, (w.space.colonyShips || []).length] : 0]);
  return [key(sv), ...(sv.worlds || []).map(w => (w ? key(w) : ''))].join('#');
}
// the slim update: what the friend copies in place (mpLight), with the state of each building that changed since the last
// update as [tile, units, ready, level, inventory, oil, still needed, to sow] (MP.sbPrev: what was last sent, per world)
const mpB = b => [b.i, b.units || 0, b.ready || 0, b.lvl ?? null, b.inv ?? null, b.oil || 0, (b.site && b.site.need) || null, b.sow ?? null];
function mpSlim(sv) {
  const prev = MP.sbPrev || (MP.sbPrev = []);
  const B = (list, k) => {
    const was = prev[k] || (prev[k] = new Map()), out = [];
    for (const b of list) { const a = mpB(b), s = JSON.stringify(a); if (was.get(b.i) !== s) { was.set(b.i, s); out.push(a); } }
    return out;
  };
  const w1 = (w, k) => w && { countries: w.countries, sb: B(w.buildings, k) };
  return { slim: 1, ...w1(sv, 0), worlds: (sv.worlds || []).map((w, k) => w1(w, k)), nations: sv.nations, research: sv.research, raiders: sv.raiders, raidX: sv.raidX, protect: sv.protect, tribs: sv.tribs,
    hidden: sv.hidden, known: sv.known, aiPair:sv.aiPair, gmode: sv.gmode, debug: sv.debug, time: sv.time, peakPop: sv.peakPop, sendPct: sv.sendPct, troopPct: sv.troopPct,
    dip: sv.dip, treaties: sv.treaties, standing: sv.standing, alliances: sv.alliances, live: sv.live, aliens: sv.aliens, visits: sv.visits, orb: sv.orb, vis: sv.vis, navy: sv.navy, brain: sv.more && sv.more.brain,   // (2.0: the last five)
    clim: sv.clim && { t0: sv.clim.t0, dis: sv.clim.dis, fx: sv.clim.fx, comet: sv.clim.comet } };
}
// the host has just sent the whole game (on joining, coming back, or a full update): the slim ones follow from here
function mpSentFull(sv) {
  MP.sentKey = mpMapKey(sv); MP.fullAt = performance.now() / 1000;
  const map = list => new Map(list.map(b => [b.i, JSON.stringify(mpB(b))]));
  MP.sbPrev = [map(sv.buildings), ...(sv.worlds || []).slice(1).map(w => (w ? map(w.buildings) : new Map()))];
}
// how long the friend's game took to load the last full update (it tells the host): a slow phone gets them less often,
// so it spends at most about 1/MP_LOAD_SHARE of its time on them (AI's numbers: 8 to 30 s apart)
const MP_LOAD_SHARE = 15, MP_GAP_MAX = 30;
const mpFullGap = () => clamp((MP.guestMs || 0) / 1000 * MP_LOAD_SHARE, MP_FULL_GAP, MP_GAP_MAX);
function mpHostTick(dt) {
  if (MP.role !== 'host' || !mpOpen() || MP.waiting || mpRival()) return;   // rivals: rivTick
  if ((MP.lastSnap += dt) < SNAP_EVERY) return;
  if (mpBusy()) { MP.lastSnap = SNAP_EVERY - 0.5; return; }   // a slow line: the last update is still going out
  MP.lastSnap = 0;
  const sv = mpSnapshot(), k = mpMapKey(sv), now = performance.now() / 1000;
  if (MP.sentKey == null || (k !== MP.sentKey && now - (MP.fullAt || 0) >= mpFullGap())) { mpSend({ t: 'snap', sv }); mpSentFull(sv); }
  else mpSend({ t: 'snapL', sv: mpSlim(sv) });
}
// =====================================================================================================
// ---------- Rivals: two whole players ----------
// Each browser runs a complete player: its own domains, farms and fields, haulers, research, fleets, space
// programme, computers, walls, everything. On each side, nation slot MP.nid is the OTHER human's realm, mirrored
// from their updates. The host's game decides for the computer nations; the friend's game mirrors them.
// Updates every couple of seconds, both ways: the land and buildings each one holds, their people and troops.
// When one side takes land from the other (or a computer nation does), the loser is told and gives it up; losses of
// troops in fights the other side worked out are passed on the same way.
// =====================================================================================================
const RIV = { gain: {}, won: [], prev: {}, pend: {}, seen: {}, hostDmg: 0, lastUnits: null, lost: [], applying: false, at: 0, ready: false, agreed: {}, sentAt: {}, mb: {}, gone: {}, destroyed: [] };
const rivals = () => MP.role && mpRival();
function runsOf(f) { const out = []; let cur = f(0), n = 0; for (let i = 0; i < N; i++) { const v = f(i); if (v === cur) n++; else { out.push(cur, n); cur = v; n = 1; } } out.push(cur, n); return out; }
function eachRun(runs, cb) { let i = 0; for (let k = 0; k < runs.length; k += 2) { const v = runs[k], n = runs[k + 1]; if (v) for (let j = 0; j < n; j++) cb(i + j, v); i += n; } }
function aiRelease(n, i) {                         // a nation gives up a tile (to nobody)
  if (!aiOf[i]) return;
  const x = i % W, y = (i / W) | 0;
  aiOf[i] = 0;
  if (!WORLD) { n.tiles = Math.max(0, n.tiles - 1); n.sx -= x; n.sy -= y; if (n.tiles) { n.lx = n.sx / n.tiles + 0.5; n.ly = n.sy / n.tiles + 0.5; } }   // a nation's numbers count its home land only
  paintTerr(i); for (const [dx, dy] of DIRS4) if (inb(x + dx, y + dy)) paintTerr(idx(x + dx, y + dy));
  game.landDirty = true;
}
function setTileTo(i, nid) {                       // make a tile nation nid's (or free, for -1), whoever held it
  const cur = aiOf[i] ? aiOf[i] - 1 : -1;
  if (owner[i]) { if (nid < 0) return; aiTake(game.nations[nid], i); return; }
  if (cur === nid) return;
  if (cur >= 0) aiRelease(game.nations[cur], i);
  if (nid >= 0 && isLand(i)) {
    if (!WORLD) aiClaim(game.nations[nid], i);
    else { aiOf[i] = nid + 1; paintTerr(i); for (const [dx, dy] of DIRS4) if (inb(i % W + dx, ((i / W) | 0) + dy)) paintTerr(idx(i % W + dx, ((i / W) | 0) + dy)); game.landDirty = true; }   // the other human's colony
  }
}
// buildings on tiles that aren't ours: the other side's list is the truth. One of theirs that's gone here since the
// last update (shelled, bombed, nuked) is reported back as destroyed, and not put back until they've removed it.
function mirrorBuildings(list, mine, w, theirs = () => true) {
  const want = new Map(list.map(([i, t, site, lvl]) => [i, { t, site, lvl }]));
  const had = RIV.mb[w] || new Set(), gone = RIV.gone[w] || (RIV.gone[w] = new Set());
  for (const i of had) if (!building[i] && theirs(i)) { RIV.destroyed.push([w, i]); gone.add(i); }
  for (const i of [...gone]) if (!want.has(i)) gone.delete(i);
  for (const b of [...game.buildings]) if (!mine(b.i) && !want.has(b.i)) removeBuilding(b.i);
  const now = new Set();
  for (const [i, d] of want) {
    if (mine(i) || !CFG.buildings[d.t] || gone.has(i)) continue;
    if (theirs(i)) now.add(i);
    let b = buildingAt(i);
    if (b && b.type !== d.t) { removeBuilding(i); b = null; }
    if (!b) { building[i] = BLD_CODE[d.t]; b = { i, type: d.t }; game.buildings.push(b); bldVer++; game.bldDirty = true; }
    b.lvl = d.lvl || 0; b.mirrorSite = !!d.site;
  }
  RIV.mb[w] = now;
}
// the other side destroyed some of my buildings: they go here too
function rivDestroyed(list) {
  for (const [w, i] of list || []) {
    // mine, or (on the host) a computer nation's that the friend's guns hit
    const go = () => { const b = buildingAt(i); if (b && (owner[i] || (MP.role === 'host' && aiOf[i] && aiOf[i] !== MP.nid + 1))) { removeBuilding(i); game.blasts.push({ x: i % W + 0.5, y: ((i / W) | 0) + 0.5, t: 0, R: 1.2, life: 1.1, big: false, seed: i | 0 }); floatText(i % W + 0.5, ((i / W) | 0) - 0.5, `${CFG.buildings[b.type].name} destroyed`, '#ff7a6b'); game.bldDirty = true; } };
    if (w === WORLD) go(); else if (worldGenerated(w)) onWorld(w, go);
  }
}
// what my realm's troops lost in fights the other side worked out: taken from my garrisons, biggest first
function loseUnits(n) {
  let left = n;
  for (const b of garrisons().sort((p, q) => (q.units || 0) - (p.units || 0))) { if (left <= 0) break; const k = Math.min(b.units || 0, left); b.units -= k; left -= k; }
}
const myUnits = () => garrisons().reduce((a, b) => a + (b.units || 0), 0) + game.attacks.reduce((a, at) => a + (at.done ? 0 : at.units + at.coming), 0);
function realmSummary() {
  const C = game.countries.filter(c => c.alive), res = resBox();
  for (const c of C) for (const r in c.res) res[r] = (res[r] || 0) + Math.max(0, c.res[r] || 0);
  const top = C[0] || {};
  return { people: C.reduce((a, c) => a + c.people, 0), units: Math.round(myUnits()), stock: res, iron: res.iron, R: [...game.research.done],
    full: `${top.full || 'Your friend'} (your friend)`, short: top.short || 'Friend', hex: domHex(top), alive: C.length > 0, cx: top.lx, cy: top.ly };
}
// ---- the host: what the friend needs to know ----
function rivWorldMsg() {
  const nid1 = MP.nid + 1, worlds = [];
  forWorlds(() => {
    worlds.push({ w: WORLD, runs: runsOf(i => (owner[i] ? -nid1 : aiOf[i] === nid1 ? 1 : aiOf[i] ? -aiOf[i] : 0)),
      blds: game.buildings.filter(b => aiOf[b.i] !== nid1).map(b => [b.i, b.type, b.site || b.mirrorSite ? 1 : 0, b.lvl || 0]) });
  });
  const me = realmSummary(), hn = game.nations[MP.nid];
  const nations = game.nations.map(n => n.id === MP.nid
    ? { ...me, war: !!hn.hostile }
    : { alive: n.alive, people: n.people, units: n.units, iron: n.iron, stock: n.stock, R: [...(n.R || [])], war: atWar(n.id, MP.nid) });
  const out = { t: 'world', worlds, nations, lost: RIV.lost, won: RIV.won, hostDmg: Math.round(RIV.hostDmg), destroyed: RIV.destroyed };
  RIV.lost = []; RIV.won = []; RIV.hostDmg = 0; RIV.destroyed = [];
  return out;
}
// ---- the friend: what the host needs to know ----
function rivRealmMsg() {
  const worlds = [];
  forWorlds(() => worlds.push({ w: WORLD, runs: runsOf(i => (owner[i] ? 1 : 0)), blds: game.buildings.filter(b => owner[b.i]).map(b => [b.i, b.type, b.site ? 1 : 0, b.lvl || 0]) }));
  const dmg = {};                                  // troops the nations lost to my attacks since the last update
  for (const n of game.nations) { const was = RIV.seen[n.id]; if (was != null && n.units < was - 0.5) dmg[n.id] = Math.round(was - n.units); RIV.seen[n.id] = n.units; }
  const destroyed = RIV.destroyed; RIV.destroyed = [];
  return { t: 'realm', worlds, me: realmSummary(), dmg, destroyed };
}
// ---- the host applies the friend's realm ----
function rivApplyRealm(m) {
  const n = game.nations[MP.nid], nid1 = MP.nid + 1;
  if (!n) return;
  RIV.applying = true;
  try {
    for (const [k, lost] of Object.entries(m.dmg || {})) {   // fights the friend worked out
      if (+k === (ROOM ? ROOM.id : MP.nid)) loseUnits(lost);                     // against my realm
      else { const a = game.nations[k]; if (a) a.units = Math.max(0, a.units - lost); }
    }
    if (RIV.lastUnits != null && n.units < RIV.lastUnits - 0.5) RIV.hostDmg += RIV.lastUnits - n.units;   // fights worked out here
    for (const Wd of m.worlds || []) {
      if (!worldGenerated(Wd.w)) genWorld(Wd.w);
      onWorld(Wd.w, () => {
        const want = new Set(); eachRun(Wd.runs, i => want.add(i));
        const prev = RIV.prev[Wd.w] || new Set(), pend = RIV.pend[Wd.w] || (RIV.pend[Wd.w] = new Set()), gain = RIV.gain[Wd.w] || (RIV.gain[Wd.w] = new Set());
        for (const i of prev) if (aiOf[i] !== nid1) { RIV.lost.push([Wd.w, i, owner[i] ? (ROOM ? ROOM.id : MP.nid) : aiOf[i] ? aiOf[i] - 1 : -1]); pend.add(i); }   // taken from the friend here
        for (let i = 0; i < N; i++) if (aiOf[i] === nid1 && !prev.has(i) && !want.has(i) && !gain.has(i)) { gain.add(i); RIV.won.push([Wd.w, i]); }   // won for the friend here (their wars with the nations)
        for (const i of [...pend]) if (!want.has(i)) pend.delete(i);   // they've given it up: done
        for (const i of [...gain]) if (want.has(i) || aiOf[i] !== nid1) gain.delete(i);   // they've taken it up (or lost it again)
        // Newly gained land was marked above. Only previous tiles can need release.
        for (const i of prev) if (aiOf[i] === nid1 && !want.has(i) && !gain.has(i)) aiRelease(n, i);
        for (const i of want) if (!pend.has(i) && aiOf[i] !== nid1) setTileTo(i, MP.nid);
        const now = new Set(); for (const i of want) if (aiOf[i] === nid1) now.add(i);
        for (const i of gain) now.add(i);
        RIV.prev[Wd.w] = now;
        mirrorBuildings(Wd.blds, i => aiOf[i] !== nid1, Wd.w);
      });
    }
    rivDestroyed(m.destroyed);
    const s = m.me || {};
    Object.assign(n, { people: s.people || 0, units: s.units || 0, stock: s.stock || n.stock, iron: s.iron || 0, R: new Set(s.R || []), full: s.full || n.full, short: s.short || n.short, hex: s.hex || n.hex, human: true });
    if (!s.alive && !n.tiles) n.alive = false;
    RIV.lastUnits = n.units;
    game.bldDirty = true;
  } finally { RIV.applying = false; }
}
// ---- the friend applies the host's world ----
function rivApplyWorld(m) {
  RIV.applying = true;
  try {
    for (const Wd of m.worlds || []) {
      if (!worldGenerated(Wd.w)) genWorld(Wd.w);
      onWorld(Wd.w, () => {
        const tgt = new Int32Array(N).fill(-1);   // -1 free; k: nation k; -2: says it's mine
        eachRun(Wd.runs, (i, v) => { tgt[i] = v === 1 ? -2 : -v - 1; });
        for (let i = 0; i < N; i++) { if (owner[i] || tgt[i] === -2) continue; const cur = aiOf[i] ? aiOf[i] - 1 : -1; if (cur !== tgt[i]) setTileTo(i, tgt[i]); }
        for (const [w, i, by] of m.lost || []) if (w === Wd.w && owner[i]) { if (by >= 0) aiTake(game.nations[by], i); }   // land taken from me over there
        for (const [w, i] of m.won || []) if (w === Wd.w && !owner[i]) {   // land my troops won over there: it joins my nearest domain
          const x = i % W, y = (i / W) | 0, C = nearestDomain(x + 0.5, y + 0.5);
          if (C) { if (aiOf[i]) aiRelease(game.nations[aiOf[i] - 1], i); claim(i, C.id); }
        }
        mirrorBuildings(Wd.blds, i => !!owner[i], Wd.w);
      });
    }
    (m.nations || []).forEach((s, k) => {
      const n = game.nations[k];
      if (!n) return;
      Object.assign(n, { alive: s.alive, people: s.people, units: s.units, iron: s.iron, stock: s.stock || n.stock, R: new Set(s.R || []) });
      if (k === MP.nid) Object.assign(n, { full: s.full, short: s.short, hex: s.hex || n.hex, human: true });
      if ((!ROOM || k !== ROOM.id) && k !== MP.nid && game.time - (RIV.sentAt[k] ?? -99) > 6 && !!n.hostile !== !!s.war) { setWar('P', k, !!s.war); }   // my wars with the nations, as the host's game has them
      if (k !== MP.nid) RIV.agreed[k] = !!n.hostile;
      RIV.seen[k] = n.units;
    });
    if (m.hostDmg) loseUnits(m.hostDmg);
    rivDestroyed(m.destroyed);
    game.bldDirty = true;
  } finally { RIV.applying = false; }
}
// ---- every couple of seconds, both ways ----
function rivTick(dt) {
  if (!rivals() || !mpOpen() || MP.waiting || (mpGuest() && !RIV.ready)) return;
  if ((RIV.at += dt) < SNAP_EVERY) return;
  if (mpBusy()) { RIV.at = SNAP_EVERY - 0.5; return; }   // a slow line: the last update is still going out
  RIV.at = 0;
  const was = WORLD;
  try { rivSyncWars(); mpSend(MP.role === 'host' ? rivWorldMsg() : rivRealmMsg()); } finally { useWorld(was); }
}
// the friend's first look: the nation picked for them becomes their own realm (a full player), the host's a nation
function rivStart(sv) {
  if (!ROOM && RESUME && game.mpNid === MP.nid) { RIV.ready = true; noSave = false; game.nations[MP.nid].human = true; return; }   // back again: their own save already has it all
  noSave = false;
  loadGame(ROOM ? sv : toGuestView(sv, MP.nid));
  forWorlds(() => { game.fog = fogNew(); }); game.known = {}; game.fogT0 = game.time; for (const n of game.nations) n.knowsP = false;   // a realm of their own: its own haze (v94)
  const C = game.countries[0];
  if (C) {
    C.people = Math.max(C.people, 60);
    for (const b of game.buildings) if (owner[b.i] && b.type === 'farm' && !b.field) sowFields(b.i, true);   // their fields, sown
    for (const S of game.buildings.filter(b => owner[b.i] && b.type === 'settlement')) {   // and a farm by each settlement that has none
      const sx = S.i % W, sy = (S.i / W) | 0;
      if (byType('farm').some(b => b.type === 'farm' && owner[b.i] && Math.hypot(b.i % W - sx, ((b.i / W) | 0) - sy) < 7)) continue;
      let at = -1, fd = Infinity;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { if (!inb(sx + dx, sy + dy)) continue; const i = idx(sx + dx, sy + dy), d = Math.abs(dx * dx + dy * dy - 16); if (owner[i] && biome[i] === GRASS && depositOf[i] < 0 && !building[i] && d < fd) { fd = d; at = i; } }
      if (at >= 0) { placeBuilding(at, 'farm'); sowFields(at, true); }
    }
    const S = game.buildings.find(b => owner[b.i] && b.type === 'settlement');
    if (S) for (let k = 0; k < 2; k++) addCar(C, S, 0);   // two porters to start, as any new realm has
    cam.x = C.lx; cam.y = C.ly;
  }
  game.mpNid = MP.nid;
  game.started = true;
  markNet(); game.bldDirty = true; game.landDirty = true;
  RIV.ready = true;
  saveGame();
}
// wars, both ways. However a war starts or ends here (a declaration, a betrayal, a peace deal), the other game is
// told; the host's game also has the friend's wars with the computer nations, and tells the friend of theirs.
function rivSyncWars() {
  const ks = MP.role === 'host' ? [MP.nid] : game.nations.map(n => n.id);
  for (const k of ks) {
    const n = game.nations[k]; if (!n) continue;
    const cur = !!n.hostile;
    if (RIV.agreed[k] === undefined) { RIV.agreed[k] = cur; continue; }
    if (cur !== RIV.agreed[k]) { RIV.agreed[k] = cur; RIV.sentAt[k] = game.time; mpSend({ t: 'war', k, on: cur }); }
  }
}
function rivOnWar(m) {
  RIV.applying = true;
  const against = m.k === MP.nid, n = game.nations[MP.nid];
  try {
    if (MP.role === 'host' && !against) setWar(m.k, MP.nid, m.on);   // the friend and a computer nation
    else { setWar('P', MP.nid, m.on); RIV.agreed[MP.nid] = m.on; }   // the two of you
  } finally { RIV.applying = false; }
  if (against) notify(m.on ? `⚔ ${n.short} has declared war on you!` : `🕊 Peace with ${n.short}`, m.on ? 'Their troops may come at any moment.' : '');
}
const RIV_HELD = [];                               // what you put into trade offers that are still waiting for an answer
function rivGiveBack(h) {
  const k = RIV_HELD.indexOf(h);
  if (k < 0) return;
  RIV_HELD.splice(k, 1);
  const back = () => { const C = liveCountry(h.c) || activeCountry(); if (C) for (const r in h.give) C.res[r] = (C.res[r] || 0) + h.give[r]; };
  if (worldGenerated(h.w)) onWorld(h.w, back);
}
function rivOffer(kind, offer, target) {
  if (ROOM && target != null) return roomAs(target, () => rivOffer(kind, offer));                   // peace or a trade, to the other human
  if (kind === 'trade') {                          // what you offer is set aside until they answer, so it can't be spent meanwhile
    const n = game.nations[MP.nid], C = (n && nearestDomain(n.lx, n.ly)) || activeCountry();
    if (!C) return;
    const give = {};
    for (const r in offer.give || {}) { const k = Math.min(offer.give[r] || 0, Math.max(0, C.res[r] || 0)); if (k > 0) { give[r] = k; C.res[r] -= k; } }
    offer = { give, ask: offer.ask || {} };
    const h = { give, c: C.id, w: WORLD, target: MP.nid };
    RIV_HELD.push(h);
    setTimeout(() => rivGiveBack(h), 60000);       // no answer at all (the line dropped): it comes back
  }
  mpSend({ t: 'offer', kind, offer });
  toast(kind === 'peace' ? 'Peace offered: waiting for their answer.' : 'Trade offered: waiting for their answer.');
}
function rivOnOffer(m) {
  const n = game.nations[MP.nid];
  if (m.kind === 'peace') return offerTo(n, 'peace?', `${n.full} asks for peace.`, () => { setWar('P', n.id, false); mpSend({ to: n.id, t: 'answer', kind: 'peace', yes: true }); }, () => mpSend({ to: n.id, t: 'answer', kind: 'peace', yes: false }), 'Make peace', 'Refuse');
  if (m.kind === 'trade') {
    const give = m.offer.give || {}, ask = m.offer.ask || {};   // theirs: give is what they give me
    return offerTo(n, 'a trade?', `${n.short} offers ${resWord(give) || 'nothing'} for ${resWord(ask) || 'nothing'}.`, () => {
      const C = activeCountry();
      if (!C) { toast('You have no territory here to trade from.'); return mpSend({ to: n.id, t: 'answer', kind: 'trade', yes: false }); }
      for (const r in ask) if ((C.res[r] || 0) < ask[r]) { toast(`You don't have ${ask[r]} ${r}.`); return mpSend({ to: n.id, t: 'answer', kind: 'trade', yes: false }); }
      for (const r in ask) C.res[r] -= ask[r];
      storeIn(C, give);
      mpSend({ to: n.id, t: 'answer', kind: 'trade', yes: true, offer: m.offer });
    }, () => mpSend({ to: n.id, t: 'answer', kind: 'trade', yes: false }), 'Accept', 'Decline', null, () => {
      mpSend({ to: n.id, t: 'answer', kind: 'trade', yes: false, countering: true });   // their terms go into your panel: change them and send them back
      dipDraft = { give: { res: { ...ask }, towns: [] }, ask: { res: { ...give }, towns: [] } };
      dipMsg = `<span class="d">↔ Countering ${n.short}'s trade: change the terms and propose them.</span>`;
      openDiplomacy(n);
    });
  }
}
function rivOnAnswer(m) {
  const n = game.nations[MP.nid], C = activeCountry();
  if (m.kind === 'peace') { notify(m.yes ? `🕊 ${n.short} agreed to peace` : `${n.short} refused peace`, ''); return; }
  if (m.kind === 'trade') {
    const h = ROOM ? RIV_HELD.find(x => x.target === MP.nid) : RIV_HELD[0];                         // answers come back in the order the offers went out
    if (!m.yes) { if (h) rivGiveBack(h); return notify(m.countering ? `↔ ${n.short} is making a counter-offer` : `${n.short} turned down your trade`, m.countering ? 'Their terms will come as an offer.' : ''); }
    const give = m.offer.give || {}, ask = m.offer.ask || {};
    if (h) RIV_HELD.shift();                       // already set aside when you offered
    const settle = () => {
      const D = (h && liveCountry(h.c)) || C;
      if (!D) return;
      if (!h) for (const r in give) D.res[r] = Math.max(0, (D.res[r] || 0) - give[r]);
      storeIn(D, ask);
    };
    if (h && worldGenerated(h.w)) onWorld(h.w, settle); else settle();
    notify(`🤝 ${n.short} accepted your trade`, `You gave ${resWord(give) || 'nothing'} and got ${resWord(ask) || 'nothing'}.`);
  }
}

function mpOnMsg(m) {
  if (m.t === 'plan') { if (mpGuest()) setPlanning(!!m.on); return; }
  if (mpGuest() && (m.t === 'hello' || m.t === 'back')) setPlanning(!!m.paused);
  if (m.t === 'cut') { if (MP.role === 'guest') cutFromHost(m); return; }
  if (MP.role === 'host') {
    if (m.t === 'rejoin' && MP.live && !MP.waiting) {   // the friend's line dropped and is back: carry on where we were
      LINK.gone = false;
      if (mpRival()) { const n = game.nations[MP.nid]; if (n) n.human = true; RIV.at = SNAP_EVERY; }
      const svB = mpRival() ? null : mpSnapshot(); mpSend({ t: 'back', paused: planning, sv: svB }); if (svB) mpSentFull(svB);
      if (MP.cutMsg && !MP.cutSent && CUT.on) MP.cutSent = mpSend(MP.cutMsg);
      MP.lastSnap = 0;
      toast('Your friend is back.');
      return;
    }
    if (m.t === 'join' || m.t === 'rejoin') {
      MP.live = true; LINK.gone = false;
      if (mpRival() && MP.nid < 0) { let k = -1; try { k = +(localStorage.getItem('gt-mp-' + MP.room) ?? -1); } catch (e) { /* storage blocked */ } MP.nid = game.nations[k] && game.nations[k].alive ? k : mpPickNation(); try { localStorage.setItem('gt-mp-' + MP.room, MP.nid); } catch (e) { /* storage blocked */ } }
      if (mpRival()) { const n = game.nations[MP.nid]; n.human = true; n.hostile = n.hostile || false; RIV.prev = {}; RIV.pend = {}; RIV.lastUnits = null; }
      MP.waiting = false; closeModal();
      const svH = mpSnapshot(); mpSend({ t: 'hello', paused: planning, style: MP.style, nid: MP.nid, sv: svH }); if (!mpRival()) mpSentFull(svH);
      if (MP.cutMsg && !MP.cutSent && CUT.on) MP.cutSent = mpSend(MP.cutMsg);   // a scene that started before the friend was in
      if (mpRival()) RIV.at = SNAP_EVERY;            // and the world straight after
      const c0 = MP.conn; MP.conn = null;          // (this one is for the host only)
      notify('🎮 Your friend has joined', mpRival() ? `They run a realm of their own (where ${game.nations[MP.nid].full} was): every building, vehicle and tech, just like you. Trade, make peace or fight: it's up to you both.` : 'You share this empire: both of you can give any order.');
      MP.conn = c0;
      return;
    }
    if (m.t === 'cmd' && MP_ORDERS.includes(m.fn) && !MP_HOST_ONLY.includes(m.fn) && Array.isArray(m.args)) return planning ? planOrder(m) : mpRunCmd(m);
    if (m.t === 'perf') { MP.guestMs = +m.ms || 0; return; }   // (1.61) how long the friend took to load a full update
    if (m.t === 'realm') return rivApplyRealm(m);
    if (m.t === 'war') return rivOnWar(m);
    if (rivProtMsg(m) || svRivMsg(m)) return;      // protectorates (v92), surrender and tribute (v93) between the two players
    if (m.t === 'offer') return rivOnOffer(m);
    if (m.t === 'answer') return rivOnAnswer(m);
    return;
  }
  // the friend
  if (m.t === 'full') { LINK.nextDial = performance.now() + 10000; return mpStatus('That game already has two players.'); }
  if (m.t === 'back') {                            // the line dropped and is back: the host's game went on meanwhile
    if (!mpRival() && m.sv) { MP.lastKey = null; mpApply(m.sv, false); }
    toast('Reconnected.');
    return;
  }
  if (m.t === 'hello' && MP.joined) {              // the host reloaded their game while we stayed in: take up their world again
    MP.style = m.style; MP.nid = m.nid;
    if (mpRival()) { RIV.ready = true; const n = game.nations[MP.nid]; if (n) n.human = true; }
    else { MP.lastKey = null; mpApply(m.sv, false); }
    toast('Reconnected: the host is back.');
    return;
  }
  if (m.t === 'hello' && m.sv && !!m.sv.dumbMap !== DUMB_NEW && params.get('join')) {   // (1.58) the host's map has (or hasn't) the dumb nations: ours the same
    try { localStorage.setItem('gt-dumb-' + params.get('join'), m.sv.dumbMap ? '1' : '0'); location.reload(); return; } catch (e) { /* storage blocked: carry on */ }
  }
  if (m.t === 'hello' && m.sv && !!m.sv.volcMap !== VOLC_NEW && params.get('join')) {   // (v102) the host's map has (or hasn't) the new volcanoes: ours the same
    try { localStorage.setItem('gt-volc-' + params.get('join'), m.sv.volcMap ? '1' : '0'); location.reload(); return; } catch (e) { /* storage blocked: carry on */ }
  }
  if (m.t === 'hello' && m.sv && !!m.sv.climMap !== CLIM_NEW && params.get('join')) {   // the host's map was made by the other rules: make ours the same way
    try { localStorage.setItem('gt-clim-' + params.get('join'), m.sv.climMap ? '1' : '0'); location.reload(); return; } catch (e) { /* storage blocked: carry on */ }
  }
  if (m.t === 'hello') {
    MP.joined = true; MP.style = m.style; MP.nid = m.nid;
    if (!mpRival()) lobbyPut('coop-return',MP.room);
    if (mpRival()) rivStart(m.sv); else mpApply(m.sv, true);
    closeModal();
    if (!(mpRival() && RESUME && game.mpNid === MP.nid)) setTimeout(() => tip('tutorial'), 600);   // (2026-12-16, owner: the tutorial is in the menu now) a newcomer is told where the tour is (not when coming back to their realm)
    notify('🎮 Joined', mpRival() ? 'Your own realm: every building, vehicle, technology and space programme, as in any game. The other human and the computer nations are your neighbours.' : 'You share this empire with the host: your orders count as theirs.');
    return;
  }
  if (m.t === 'snap') return mpRival() ? null : mpApply(m.sv, false);
  if (m.t === 'snapL') return mpRival() || !MP.joined ? null : mpApplySlim(m.sv);   // (1.61) the numbers only
  if (m.t === 'world') return rivApplyWorld(m);
  if (m.t === 'war') return rivOnWar(m);
  if (rivProtMsg(m) || svRivMsg(m)) return;        // protectorates (v92), surrender and tribute (v93) between the two players
  if (m.t === 'offer') return rivOnOffer(m);
  if (m.t === 'answer') return rivOnAnswer(m);
  if (m.t === 'note') return notify(m.title, m.body, null, null, null, m.k === 'warn' || m.k === 'weather', m.k === 'weather' || m.k === 'warn' ? m.k : null);
  if (m.t === 'toast') return toast(m.text);
  if (m.t === 'rnote') return notify(m.title, m.body, null, null, null, true);   // (1.65) the realm's events, in co-op
}
// the friend's realm (rivals): a computer nation of good size, not right next door
function mpPickNation() {
  const C = game.countries.find(c => c.alive) || { lx: spawn.x, ly: spawn.y };
  const live = game.nations.filter(n => n.alive && n.tiles && !n.dumb);   // (1.58: a friend never gets a dumb nation)
  const you = game.countries.reduce((a, c) => a + (c.alive ? c.tiles || 0 : 0), 0) || 200;
  const score = n => Math.abs(n.tiles - you * 1.2) + Math.max(0, 90 - Math.hypot(n.lx - C.lx, n.ly - C.ly)) * 8;   // about your size, not on your doorstep
  live.sort((a, b) => score(a) - score(b));
  return live[0] ? live[0].id : 0;
}
// ---------- the friend: lay the host's world over this one ----------
function mpApply(sv, first) {
  const was = WORLD, camWas = { ...cam };        // co-op only: in rivals each game runs its own realm (rivApplyWorld)
  delete sv.cam;
  const live = sv.live || {};
  useWorld(0);
  // most updates change no land and no buildings: then only the numbers are copied (a full load repaints the whole map)
  const keys = mpMapKey(sv);
  const C0 = sv.clim || {}, climK = [(C0.landEd || []).length, (C0.craters || []).length, (C0.deps || []).length, (C0.born || []).length].join();
  if (first || keys !== MP.lastKey || !mpLight(sv)) {
    MP_KEEP_CLIM = !first && climK === MP.climK;   // (1.61) the climate's land as it was: not replayed (it repainted every world)
    const t0 = performance.now();
    try { loadGame(sv); } finally { MP_KEEP_CLIM = false; }
    if (!first && MP.role === 'guest') mpSend({ t: 'perf', ms: Math.round(performance.now() - t0) });
  }
  MP.lastKey = keys; MP.climK = climK;
  mpApplyRest(sv, live, was, camWas, first);
}
let MP_KEEP_CLIM = false;
// (1.61) a slim update from the host: the numbers copied in place, the map left as it is
function mpApplySlim(sv) {
  const was = WORLD, camWas = { ...cam };
  useWorld(0);
  const ex = w => { if (w && w.sb) w.buildings = w.sb.map(a => ({ i: a[0], units: a[1], ready: a[2], lvl: a[3] ?? undefined, inv: a[4] ?? undefined, oil: a[5], site: a[6] ? { need: a[6] } : null, sow: a[7] ?? undefined })); };
  ex(sv); (sv.worlds || []).forEach(ex);
  mpLight(sv, true);
  if (sv.clim) { const w2 = WORLD; useWorld(0); climRemote({ ...sv.clim, landEd: CL.landEd, craters: CL.craters, deps: CL.deps }); useWorld(w2); }
  mpApplyRest({ ...sv, clim: undefined }, sv.live || {}, was, camWas, false);
}
// the rest of an update: the things on the move, the aliens, the climate, and back to the world and view you had
function mpApplyRest(sv, live, was, camWas, first) {
  useWorld(0);
  for (const k of ['armies', 'attacks', 'raids', 'pushes', 'missiles', 'blasts']) if (Array.isArray(live[k])) game[k] = live[k];
  if (Array.isArray(live.cars)) game.cars = live.cars;
  // (2026-12-16, owner: names that grow, "if it's not in there for multiplayer, then add it"): in co-op the friend is told
  // too when a territory of the realm takes a grander name (the host's game announces it in retitle)
  if (MP.role === 'guest') {
    const T = MP.titles || (MP.titles = {});
    for (const c of game.countries) {
      if (!c || !c.alive) continue;
      const o = T[c.id];
      if (o && !first && c.tier > o.tier && o.full !== c.full) { toast(`${o.full} is now ${c.full}!`); floatText(c.lx, c.ly - 3, `Now ${c.full}`, '#f2c14e'); }
      T[c.id] = { tier: c.tier, full: c.full };
    }
  }
  if (sv.aliens !== undefined) { const key = sv.aliens ? JSON.stringify(sv.aliens.kr && sv.aliens.kr.maps || null) : ''; if (key !== MP.alKey) { MP.alKey = key; const was2 = WORLD; useWorld(0); alLoadObj(sv.aliens); useWorld(was2); } else game.aliens = sv.aliens; }   // the aliens (co-op: the host's)
  if (sv.clim !== undefined) { const w2 = WORLD; useWorld(0); climRemote(sv.clim); useWorld(w2); }   // the climate (co-op: the host's)
  if (MP.role === 'guest' && !mpRival()) {         // 2.0: visitors, war in orbit, comets, fleets, the Brain (co-op: the host's); what you are pointing at stays
    const keep = [navSel, orbAim, visPick, visitAim]; visitLoad(sv.visits); orbLoad(sv.orb); visLoad(sv.vis); navLoad(sv.navy); [navSel, orbAim, visPick, visitAim] = keep; if (navSel != null && typeof navSel !== 'number' && !game.fleets.some(F => F.id === navSel.id)) navSel = null;
    const br = sv.slim ? sv.brain : sv.more && sv.more.brain; if (br) moreG().brain = br;
  }
  if (was && worldGenerated(was)) useWorld(was);
  if (!first) Object.assign(cam, camWas);
  else if (sv.mpCam) { cam.x = sv.mpCam[0]; cam.y = sv.mpCam[1]; }
  game.started = true;
  if (buildOpen) renderBuildMenu();
}
// the quick update: same land, same buildings; copy stocks, people, units, research and diplomacy
// (loose, 1.61: a slim update) the friend's map may differ for now (a building the friend just placed, one the host has
// that the next full update brings): what matches is copied, the rest waits
function mpLight(sv, loose) {
  const lightWorld = w => {
    if (w.fog) { const k = JSON.stringify(w.fog).length + ':' + (w.fog.all ? 1 : 0); if (!game.fog || game.fog.k !== k) { game.fog = fogLoad(w.fog); game.fog.k = k; } }   // the host's map of what is explored (co-op, v94)
    if (!loose && (game.countries.length !== w.countries.length || game.buildings.length !== w.buildings.length)) return false;
    w.countries.forEach((sc, k) => { const c = game.countries[k]; if (!c) return; Object.assign(c, { people: sc.people, alive: sc.alive, short: sc.short, full: sc.full, tier: sc.tier, mergedInto: sc.mergedInto }); if (sc.chip) c.chip = sc.chip; if (sc.hex !== c.hex || sc.sign !== c.sign) setInsignia(c, sc.hex || '#2f7de1', sc.sign || 'bands'); c.res = { ...resBox(), ...sc.res }; });
    const at = loose ? new Map(game.buildings.map(b => [b.i, b])) : null;
    for (let k = 0; k < w.buildings.length; k++) {
      const sb = w.buildings[k], b = loose ? at.get(sb.i) : game.buildings[k];
      if (loose && !b) continue;
      if (!loose && (b.i !== sb.i || b.type !== sb.t)) return false;
      b.units = sb.units || 0; b.ready = sb.ready || 0; b.lvl = sb.lvl; b.inv = sb.inv; if (sb.oil) b.oil = sb.oil;
      if (sb.site && b.site) Object.assign(b.site, { need: sb.site.need || b.site.need });
      if (sb.sow) b.toSow = sb.sow;
    }
    return true;
  };
  if (!lightWorld(sv)) return false;
  game.nations.forEach((n, k) => { const sn = sv.nations[k]; if (!sn) return; Object.assign(n, { people: sn.people, alive: sn.alive, hostile: !!sn.hostile, units: sn.units || 0, rpts: sn.rpts || 0 }); if (sn.iron != null) n.iron = sn.iron; if (sn.R) n.R = techMigrate(new Set(sn.R)); if (sn.stock) n.stock = sn.stock; });
  const RS = sv.research || {};
  game.research.done = techMigrate(new Set(RS.done || [])); game.research.cur = RS.cur || null; game.research.pts = RS.pts || 0; game.research.q = (RS.q || []).filter(id => TECH[id] && !game.research.done.has(id)); game.research.got = RS.got || {}; game.research.head = RS.head || {}; game.raiders = sv.raiders || []; game.raidX = sv.raidX || null; game.protect = sv.protect || []; game.tribs = sv.tribs || []; game.hidden = sv.hidden || []; if (sv.known) game.known = sv.known;
  Object.assign(game, { aiPair:validPair(sv.aiPair), gmode: MODES[sv.gmode] ? sv.gmode : 'normal', debug: !!sv.debug, time: sv.time, peakPop: sv.peakPop, sendPct: sv.sendPct || 25, troopPct: sv.troopPct || 50 });
  game.dip = { op: (sv.dip && sv.dip.op) || {}, wars: new Set((sv.dip && sv.dip.wars) || []) }; game.treaties = sv.treaties || []; game.standing = sv.standing || []; game.alliances = sv.alliances || [];
  const ok = (sv.worlds || []).every((w, k) => !w || !worldGenerated(k) || onWorld(k, () => lightWorld(w)) || loose);
  return ok;
}
// rivals: the host's world, seen from the friend's realm. The friend's nation becomes "your" domain, and the host's
// empire takes that nation's place. The host's own vehicles, links and space programme are left out.
function toGuestView(sv, nid) {
  const v = sv, slot = -(nid + 1), me = v.nations[nid] || {};
  const host = { people: 0, res: resBox() };
  for (const c of v.countries) if (c.alive) { host.people += c.people; for (const r in c.res) host.res[r] = (host.res[r] || 0) + (c.res[r] || 0); }
  const swapRuns = runs => { for (let k = 0; k < runs.length; k += 2) { const x = runs[k]; runs[k] = x === slot ? 1 : x > 0 ? slot : x; } };
  swapRuns(v.runs);
  if (!MP.me) { const L = game.nations[nid] || {}; MP.me = { short: L.short || 'Your realm', full: L.full || 'Your realm', tier: 0 }; }   // the realm's own name, kept from the first look
  const local = MP.me;
  v.countries = [{ short: local.short, full: local.full, tier: local.tier, alive: true, people: me.people || 0, res: { ...resBox(), ...(me.stock || {}), iron: me.iron || 0 } }];
  v.nations[nid] = { ...me, people: host.people, iron: host.res.iron, stock: host.res, R: (v.research && v.research.done) || [], hostile: !!me.hostile };
  v.research = { done: me.R || [], cur: null, pts: 0 };
  const swapId = id => (id === 'P' ? nid : id === nid ? 'P' : id);
  const op = {};
  for (const k in (v.dip && v.dip.op) || {}) { const [a, b] = k.split('|').map(x => (x === 'P' ? 'P' : +x)); op[opKey(swapId(a), swapId(b))] = v.dip.op[k]; }
  const wars = ((v.dip && v.dip.wars) || []).map(k => { const [a, b] = k.split('|').map(x => (x === 'P' ? 'P' : +x)); return opKey(swapId(a), swapId(b)); });
  v.dip = { op, wars };
  v.alliances = (v.alliances || []).map(al => ({ ...al, leader: swapId(al.leader), members: al.members.map(swapId) }));
  v.treaties = (v.treaties || []).filter(t => t.n === nid);
  v.roads = (v.roads || []).map(r => ({ ...r, s: r.s === slot ? 1 : r.s > 0 ? slot : r.s }));
  v.cars = []; v.links = []; v.connects = []; v.hubJobs = []; v.shipments = []; v.walls = v.walls || [];
  v.fleetTarget = { car: 0, boat: 0, plane: 0 };
  for (const b of v.buildings) { b.site = null; b.ai = undefined; b.inv = undefined; }
  v.space = { counts: (v.space && v.space.counts) || [0, 0, 0], flights: [], orbitals: [], shuttles: [], returning: [], colonyShips: [], dyson: null, orders: [] };
  v.live = { raids: [], armies: [], attacks: [], pushes: [], missiles: (v.live && v.live.missiles) || [], blasts: (v.live && v.live.blasts) || [], cars: [] };
  v.debug = false; v.debugSnap = null;
  v.worlds = (v.worlds || []).map(w => { if (!w) return null; swapRuns(w.runs); w.countries = [{ short: '-', full: '-', tier: 0, alive: false, people: 0, res: resBox() }]; w.cars = []; w.links = []; w.connects = []; w.hubJobs = []; for (const b of w.buildings) { b.site = null; b.ai = undefined; } return w; });
  return v;
}
// ---------- the friend's orders ----------
// which of your actions are orders (sent to the host): only ones you make with a click or a key, never the world's own
const MP_ORDERS = ['brainShell', 'vact', 'giftUse', 'bloomBurn', 'bloomRing', 'signalAnswer', 'vsBeyond', 'navBuild', 'navGo', 'navAuto', 'skyStrike', 'starSettle', 'orbBuild', 'orbSend', 'orbBack', 'orbStrike', 'orbLand', 'sailLaunch', 'lookStart', 'farMark', 'farName', 'obsLoad', 'visPush', 'visLaunch', 'dockBuild', 'tugBuild', 'tugSend', 'councilPut', 'councilVote', 'setAutoUp', 'chooseResearch', 'unqueueResearch', 'setResearchManual', 'endTreaty', 'attackRaiders', 'huntRiders', 'duelRaiders', 'hireRaiders', 'recruitRaiders', 'settleRaiders', 'bribeRaiders', 'setUniOn', 'missionAdd', 'missionMove', 'missionDrop', 'setRocketFabs', 'vaultOrder', 'vsBuy', 'vsBackOut', 'vsPledge', 'vsSellH', 'vsWhats', 'vsCallHelp', 'vsSeal', 'krAttack', 'megaPause', 'megaResume', 'megaBlowUp', 'megaBringDown', 'setFabKind', 'fabMakeOne', 'fabCancel', 'setChipFabs', 'importAndBuild', 'importAndBuy', 'requestPorter', 'requestVessel', 'razeOrder', 'scrapPlane', 'bridgeConnect', 'bridgeUpgrade', 'bridgeClose', 'roadExpandAt', 'roadDelete', 'roadRebuild', 'transferTroops', 'setFallBack', 'setInsignia', 'tryBuildShipped', 'tryBuild', 'startPush', 'launchAttack', 'launchExpedition', 'buyVehicle', 'orderUpgrade', 'buyShuttle', 'upgradeShuttle', 'orderStation',
  'setSellExcess', 'buildBridge', 'connectToRoad', 'connectPick', 'buildWall', 'provoke', 'craft', 'dipAction', 'svApply', 'startExplore', 'askAll', 'tradePropose', 'standingGo', 'standingSkip', 'setStandingOn', 'setStandAuto', 'setStandAsk', 'tradeAskAll', 'takeQuote', 'cancelStanding', 'rushSite', 'hireTroops', 'upgradeComputer', 'buyWallUpgrade',
  'setPct', 'setTroopPct', 'removeBuilding', 'buildDysonRocket', 'launchDyson', 'startMega', 'sendColony', 'setAutoDefend', 'setRecruit', 'setWarhead', 'shuttleAside', 'settleShuttle', 'expandStation', 'aiSet', 'aiSoothe', 'leaveAlliance', 'fireMissile', 'fireIPBM', 'sendBomber', 'setGameMode', 'toggleDebug'];
const MP_HOST_ONLY = ['setGameMode', 'toggleDebug'];   // the rules of the game: the host's call
function mpRef(x) {
  if (x && typeof x === 'object') {
    // (1.61.1) a nation or territory from an older load of the game (a window left open while the host's update loaded
    // the game afresh) is still sent by its number: before, it went as a copy the host couldn't find, and the order did nothing
    if (x.pers && (game.nations.includes(x) || (typeof x.id === 'number' && game.nations[x.id]))) return { $n: x.id };
    if (x.i != null && x.type && CFG.buildings[x.type]) return { $b: x.i };
    if (x.short && x.res && (game.countries.includes(x) || (typeof x.id === 'number' && game.countries[x.id]))) return { $c: x.id };
    if (x.pad != null && x.state) return { $sh: x.id };
    if (x.n != null && x.level != null && game.orbitals.includes(x)) return { $st: x.n };
  }
  return x;
}
function mpDeref(x) {
  if (x && typeof x === 'object') {
    if ('$n' in x) return game.nations[x.$n];
    if ('$b' in x) return buildingAt(x.$b);
    if ('$c' in x) return game.countries[x.$c];
    if ('$sh' in x) return game.shuttles.find(s => s.id === x.$sh);
    if ('$st' in x) return game.orbitals.find(s => s.nation == null && s.n === x.$st);
  }
  return x;
}
const MP_FN = {};
function mpWrap() {
  // a click or key anywhere on the page: what it sets off is the friend's order (until the event is over)
  for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown', 'change', 'input', 'touchend'])
    window.addEventListener(ev, () => { MP.ui = true; setTimeout(() => { MP.ui = false; }, 0); }, true);
  for (const name of MP_ORDERS) {
    let orig;
    try { orig = eval(name); } catch (e) { continue; }   // a function this build doesn't have
    if (typeof orig !== 'function') continue;
    MP_FN[name] = orig;
    const wrapped = function (...args) {
      if (planning && MP.ui && !MP.depth && !MP_HOST_ONLY.includes(name) && name !== 'dipAction') {
        const cmd={t:'cmd', fn:name, args:args.map(mpRef),w:WORLD};
        if (mpGuest() && !mpRival()) { mpSend(cmd); toast('Sent to host for resume'); return true; }
        return planOrder(cmd,true);
      }
      if (!mpGuest() || !MP.ui || MP.depth) return orig.apply(this, args);   // only the outermost order is sent
      if (MP_HOST_ONLY.includes(name)) { toast('Only the host can change that.'); return false; }
      if (mpRival()) return orig.apply(this, args);   // rivals: your realm runs in your own game
      // diplomacy that opens a question first (war) or hands on to another order (attack, expand): the inner order is what's sent
      if (name === 'dipAction' && ['war', 'attack', 'expand'].includes(args[1])) return orig.apply(this, args);
      mpSend({ t: 'cmd', fn: name, args: args.map(mpRef), w: WORLD });
      MP.depth++;
      try { return orig.apply(this, args); }       // and here at once, for feedback (the next update from the host corrects it)
      finally { MP.depth--; }
    };
    try { eval(`${name} = wrapped`); } catch (e) { delete MP_FN[name]; }
  }
}
function mpRunCmd(m,local=false) {
  const fn = Object.hasOwnProperty.call(MP_FN,m.fn) && MP_FN[m.fn];
  if (!fn) return;
  const go = () => {
    const prior=buildAuto;
    if (!local && !buildAuto) buildAuto='remote';
    try { fn(...m.args.map(mpDeref)); }
    catch (e) { console.warn('mp order',m.fn,e); if (local) toast('That order is no longer available.'); }
    finally { buildAuto=prior; }
  };
  if (m.w !== WORLD && (!m.w || worldGenerated(m.w))) onWorld(m.w || 0, go); else go();
}
