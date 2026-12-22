'use strict';
// The public directory carries short-lived advertisements only. Games use direct PeerJS links.
// No directory sockets in a solo game or a private room.
const MAX_HUMANS=8;
const roomLimit = n => [2,4,6,MAX_HUMANS].includes(n) ? n : MAX_HUMANS;
const DIRECTORY = { topic: 'adinfinitum/lobby/143', rooms: new Map(), sockets: [], timer: 0 };
function lobbyText(s, max = 24) {
  return typeof s === 'string' ? s.replace(/[^\p{L}\p{M}\p{N} ._’'-]/gu, '').trim().slice(0, max) : '';
}
function lobbyGet(key) { try { return localStorage.getItem('ai-' + key) || ''; } catch (e) { return ''; } }
function lobbyPut(key, value) { try { localStorage.setItem('ai-' + key, value); } catch (e) { /* session only */ } }
function lobbyPublish(data) {
  const packet = relayBytes(0x30, [Uint8Array.from(relayStr(DIRECTORY.topic)), RELAY_TE.encode(JSON.stringify(data))]);
  for (const s of DIRECTORY.sockets) if (s.ready && s.ws.readyState === 1 && s.ws.bufferedAmount < 10000) s.ws.send(packet);
}
function lobbyStop() {
  clearInterval(DIRECTORY.timer); DIRECTORY.timer = 0;
  for (const s of DIRECTORY.sockets.splice(0)) {
    clearInterval(s.ping); clearTimeout(s.retry);
    if (s.ws) { s.ws.onclose = null; s.ws.close(); }
  }
}
function lobbyStart(host) {
  lobbyStop();
  const D = DIRECTORY;
  if (!host) D.rooms.clear();
  for (const url of relayUrls()) {
    const s = { topic: D.topic, ready: false, tries: 0, buf: new Uint8Array(0) };
    D.sockets.push(s);
    s.receive = raw => {
      if (raw.length > 480) return;
      const m = JSON.parse(raw);
      if (host || !m || !/^[A-Z2-9]{6}$/.test(m.code) || !mpReadCode(m.code) || MP_ABC.indexOf(m.code[5]) < 20) return;
      const limit=roomLimit(m.limit||4);
      if (m.seats >= limit || m.closed) D.rooms.delete(m.code);
      else if (Number.isInteger(m.seats) && m.seats >= 1 && m.seats < limit && lobbyText(m.name) && (D.rooms.size < 80 || D.rooms.has(m.code)))
        D.rooms.set(m.code, { limit, name: lobbyText(m.name), seats: m.seats, at: Date.now() });
      lobbyDraw();
    };
    const open = () => {
      if (!D.sockets.includes(s)) return;
      s.buf = new Uint8Array(0);
      let ws;
      try { ws = s.ws = new WebSocket(url, ['mqtt']); } catch (e) { return; }
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => ws.send(relayBytes(0x10, [Uint8Array.from(relayStr('MQTT')), Uint8Array.from([4,2,0,30]), Uint8Array.from(relayStr('ai'+Math.random().toString(36).slice(2)))]));
      ws.onmessage = e => {
        if (e.data.byteLength + s.buf.length > 65536) return ws.close();
        const ready = s.ready;
        try { relayRead(s,new Uint8Array(e.data)); } catch (err) { s.buf = new Uint8Array(0); }
        if (!ready && s.ready && host) roomAdvertise();
      };
      ws.onclose = () => { s.ready = false; clearInterval(s.ping); s.retry = setTimeout(open, 8000); };
    };
    open();
  }
  D.timer = setInterval(() => {
    if (host) roomAdvertise();
    else if (!TITLE.on || !$('title')) lobbyStop();
    else lobbyDraw();
  }, host ? 3500 : 1500);
}
function lobbyDraw() {
  const el = $('open-list');
  if (!el) return;
  for (const [k,r] of DIRECTORY.rooms) if (Date.now()-r.at > 12000) DIRECTORY.rooms.delete(k);
  const key = JSON.stringify([...DIRECTORY.rooms].map(([k,r])=>[k,r.name,r.seats,r.limit])) + DIRECTORY.sockets.some(s=>s.ready);
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  const y = el.scrollTop;
  el.textContent = '';
  for (const [code,r] of DIRECTORY.rooms) {
    const b = document.createElement('button'), label = document.createElement('strong'), join = document.createElement('b');
    label.textContent = r.name;
    join.textContent = r.seats + '/' + r.limit + ' · Join';
    b.append(label,join); b.onclick = () => lobbyForm(code, r.name); el.appendChild(b);
  }
  if (!el.childElementCount) el.textContent = DIRECTORY.sockets.some(s=>s.ready) ? 'No open worlds yet. Start one below.' : 'Looking for worlds…';
  el.scrollTop = y;
}
function lobbyTitle(m) {
  m.insertAdjacentHTML('afterbegin','<section id="open-worlds"><div>OPEN WORLDS · RIVALS</div><div id="open-list">Looking for worlds…</div></section>');
  const last = lobbyGet('last'), c = mpReadCode(last);
  if (c && lobbyGet('seat-'+last)) {
    const b = document.createElement('button');
    b.textContent = '↩ Continue multiplayer · '+(lobbyText(lobbyGet('world-'+last)) || last);
    b.onclick = () => lobbyForm(last,lobbyGet('world-'+last)||last);
    $('tt-open').before(b);
  }
  const coop=mpReadCode(lobbyGet('coop-return'));
  if (coop && coop.style==='coop') {
    const b=document.createElement('button');
    b.textContent='↩ Continue Co-op · '+coop.code;
    b.onclick=()=>mpJoin(coop.code);
    $('tt-open').before(b);
  }
  roundTitle(m);                                   // (1.82) who won the last round
  $('tt-open').onclick = () => lobbyForm(null,'',true);
  lobbyStart(false);
}
function lobbyForm(code, title, listed = true) {
  const host = !code;
  showModal(`<div class="md-title">${host ? listed ? 'Open multiplayer' : 'Private multiplayer' : 'Join '+lobbyText(title || code)}</div>
    <div class="md-body room-form"><label>Display name<input id="room-name" maxlength="18" placeholder="Choose a name"></label>
    ${host ? '<label>World name<input id="room-title" maxlength="24"></label><label>Player limit<select id="room-limit"><option>2</option><option>4</option><option>6</option><option selected>8</option></select></label><label>Computer nations<select id="room-mode"></select></label>' : ''}
    ${host ? aiOptions() : ''}
    <div class="d">${host ? (listed ? 'Anyone can join from the title screen.' : 'Only players with your code can join.') + ' Start immediately. Choose a limit of two to eight players.' : 'Your name is visible to other players. Return on this device to reclaim your realm.'}</div>
    <button class="mode-btn mp" id="room-go"><b>${host?'Start world':'Join world'}</b></button><div id="room-error" class="r"></div></div>`,[{label:'Cancel',act:()=>{}}]);
  const name = $('room-name');
  name.value = lobbyText(lobbyGet('name'),18);
  if (host) {
    $('ai-custom').ontoggle=()=>{ $('room-mode').disabled=$('ai-custom').open; };
    for (const k of MP_MODES) $('room-mode').add(new Option(MODES[k].name,k));
    $('room-mode').value = game.gmode || 'normal';
    name.oninput = () => { $('room-title').placeholder = (lobbyText(name.value,18) || 'Your') + '’s World'; };
    name.oninput();
  }
  $('room-go').onclick = () => {
    const who = lobbyText(name.value,18);
    if (!who) { $('room-error').textContent='Enter a display name.'; return; }
    lobbyPut('name',who);
    if (host) {
      const k = MP_MODES.indexOf(aiSelection()?'normal':$('room-mode').value);
      code = mpMakeCode('rivals',MP_MODES[k]).slice(0,5) + MP_ABC[20+k];
      lobbyPut('world-'+code,lobbyText($('room-title').value) || who+'’s World');
      lobbyPut('public-'+code,listed?'1':'0');
      lobbyPut('owner-'+code,'1');
      lobbyPut('limit-'+code,$('room-limit').value);
    }
    if (!lobbyGet('name') || (host && !lobbyGet('owner-'+code))) {
      $('room-error').textContent='Allow site storage to remember your player and reclaim this world.';
      return;
    }
    const c = mpReadCode(code);
    saveGame(); noSave = true;
    location.search = '?join='+c.code+'&style=rivals&open=1&seed='+c.seed+'&mode='+c.mode+(host?aiQuery(aiSelection()):'')+mpTestQ();
  };
}
