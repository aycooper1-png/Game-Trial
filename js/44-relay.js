'use strict';
// Game Trial: the multiplayer relay (1.57.1).
// Two players' devices normally talk straight to each other (WebRTC, found through PeerJS). Some networks block that
// (mobile data, many workplaces and schools), and the game then sat on "Looking for your friend's game…". The relay is
// the way round, needing no account: both games also sign in to free public message services (MQTT brokers over secure
// WebSockets: RELAY.urls) and listen on their room's own channels. When the friend's game can't get a direct line within
// RELAY.after seconds, it sends through the relay instead; the host answers the way it was asked. The rest of the game
// doesn't know the difference: the relay looks like any other line (MP.conn). Messages are packed (fflate) and cut
// into pieces; each is sent through every service that is up, and the first copy to arrive counts.

const RELAY = {
  urls: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  after: 10,                                       // seconds without a direct line before the friend's game uses the relay (AI's number)
  piece: 24000,                                    // characters per piece (public services limit a message's size)
  socks: [], seq: 0, me: '', got: new Map(), parts: new Map(), startAt: 0, conn: null
};
// tests only: &mq=ws://host:port (a message service of your own), &nodirect=1 (as a network that blocks direct lines)
const relayTestQ = () => (params.get('mq') ? '&mq=' + params.get('mq') : '') + (params.get('nodirect') ? '&nodirect=1' : '');
const relayUrls = () => (params.get('mq') ? [params.get('mq')] : RELAY.urls);
const relayUp = () => RELAY.socks.some(s => s.ready);

// ---------- the smallest MQTT client that does the job: connect, listen on one channel, send, keep alive ----------
const RELAY_TE = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
const RELAY_TD = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
function relayLen(n) { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n > 0) b |= 128; out.push(b); } while (n > 0); return out; }
function relayStr(s) { const b = RELAY_TE.encode(s); return [b.length >> 8, b.length & 255, ...b]; }
function relayPacket(head, body) { const u = new Uint8Array(1 + relayLen(body.length).length + body.length); const L = relayLen(body.length); u[0] = head; u.set(L, 1); u.set(body, 1 + L.length); return u; }
function relayBytes(head, parts) { let n = 0; for (const p of parts) n += p.length; const body = new Uint8Array(n); let o = 0; for (const p of parts) { body.set(p, o); o += p.length; } return relayPacket(head, body); }
const relayTopic = to => 'gametrial/v1/' + MP.room + '/' + to;
// sign in to one service, and keep signing in while the game is a multiplayer one
function relayOpen(url) {
  const S = { url, ws: null, ready: false, buf: new Uint8Array(0), ping: 0, tries: 0 };
  RELAY.socks.push(S);
  const go = () => {
    if (!MP.role) return;
    let ws;
    try { ws = S.ws = new WebSocket(url, ['mqtt']); } catch (e) { return later(); }
    ws.binaryType = 'arraybuffer';
    ws.onopen = () => {
      const id = 'gt' + RELAY.me + Math.random().toString(36).slice(2, 6);
      ws.send(relayBytes(0x10, [Uint8Array.from(relayStr('MQTT')), Uint8Array.from([4, 2, 0, 30]), Uint8Array.from(relayStr(id))]));
    };
    ws.onmessage = e => { try { relayRead(S, new Uint8Array(e.data)); } catch (err) { console.warn('mp relay read', err); } };
    ws.onclose = () => { S.ready = false; clearInterval(S.ping); later(); };
    ws.onerror = () => { try { ws.close(); } catch (e) { /* gone */ } };
  };
  const later = () => { if (!MP.role) return; S.tries++; setTimeout(go, Math.min(30000, 2000 * S.tries)); };
  go();
}
// what a service sent: its answers, and messages on our channel
function relayRead(S, chunk) {
  const b = new Uint8Array(S.buf.length + chunk.length); b.set(S.buf); b.set(chunk, S.buf.length);
  let o = 0;
  while (o + 2 <= b.length) {
    let n = 0, mul = 1, k = o + 1, done = false;
    while (k < b.length) { const c = b[k++]; n += (c & 127) * mul; mul *= 128; if (!(c & 128)) { done = true; break; } }
    if (!done || k + n > b.length) break;
    const type = b[o] >> 4, body = b.subarray(k, k + n);
    if (type === 2) {                              // signed in: listen on our channel, and keep the line alive
      if (body[1] === 0) {
        S.ready = true; S.tries = 0;
        S.ws.send(relayBytes(0x82, [Uint8Array.from([0, 1]), Uint8Array.from(relayStr(S.topic || relayTopic(MP.role === 'host' ? 'h' : 'g'))), Uint8Array.from([0])]));
        clearInterval(S.ping); S.ping = setInterval(() => { try { S.ws.send(Uint8Array.from([0xC0, 0])); } catch (e) { /* closing */ } }, 20000);
      }
    } else if (type === 3) {                       // a message
      const tl = (body[0] << 8) | body[1], qos = (b[o] >> 1) & 3, start = 2 + tl + (qos ? 2 : 0);
      (S.receive || relayPiece)(RELAY_TD.decode(body.subarray(start)));
    }
    o = k + n;
  }
  S.buf = b.slice(o);
}
// ---------- messages: packed, cut into pieces, put back together ----------
function relayB64(u) { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
function relayUnB64(t) { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function relaySend(text) {
  const live = RELAY.socks.filter(s => s.ready);
  if (!live.length) return false;
  const body = text.length > 1500 && window.fflate ? 'Z' + relayB64(fflate.deflateSync(fflate.strToU8(text), { level: 6 })) : 'T' + text;
  const id = (++RELAY.seq).toString(36), n = Math.ceil(body.length / RELAY.piece) || 1;
  const topic = Uint8Array.from(relayStr(relayTopic(MP.role === 'host' ? 'g' : 'h')));
  for (let i = 0; i < n; i++) {
    const pkt = relayBytes(0x30, [topic, RELAY_TE.encode(RELAY.me + '|' + id + '|' + i + '|' + n + '|' + body.slice(i * RELAY.piece, (i + 1) * RELAY.piece))]);
    for (const s of live) { try { s.ws.send(pkt); } catch (e) { /* that service is going */ } }
  }
  return true;
}
function relayPiece(t) {
  const p = t.split('|', 4), from = p[0], id = p[1], i = +p[2], n = +p[3];
  if (!from || from === RELAY.me || n > 4000) return;
  const key = from + ':' + id;
  if (RELAY.got.has(key)) return;                  // already had it (from another service)
  let P = RELAY.parts.get(key);
  if (!P) { P = { n, have: 0, bits: new Array(n), at: performance.now() }; RELAY.parts.set(key, P); }
  if (P.bits[i] === undefined) { P.bits[i] = t.slice(p.join('|').length + 1); P.have++; }
  if (P.have < n) { relayTidy(); return; }
  RELAY.parts.delete(key); RELAY.got.set(key, performance.now());
  const body = P.bits.join('');
  let text;
  try { text = body[0] === 'Z' ? fflate.strFromU8(fflate.inflateSync(relayUnB64(body.slice(1)))) : body.slice(1); } catch (e) { console.warn('mp relay message', e); return; }
  relayArrived(text);
}
// forget half-arrived messages and old ids after a while
function relayTidy() {
  const now = performance.now();
  for (const [k, P] of RELAY.parts) if (now - P.at > 30000) RELAY.parts.delete(k);
  if (RELAY.got.size > 400) for (const [k, t] of RELAY.got) if (now - t > 60000) RELAY.got.delete(k);
}
// ---------- the relay as a line ----------
function relayConn(fresh) {
  if (!RELAY.conn) RELAY.conn = { relay: true, open: true, close: () => {} };
  RELAY.conn.open = true;
  if (fresh || !RELAY.conn.send) RELAY.conn.send = d => { if (!relaySend(d)) throw new Error('relay down'); };
  return RELAY.conn;
}
// a message came by the relay: the other side is using it, so we answer the same way
function relayArrived(text) {
  const R = relayConn();
  if (MP.conn !== R) {
    const old = MP.conn;
    if (old && old.open && !old.relay && LINK.up && performance.now() - LINK.rx < 4000) { mpOnData(text, old); return; }   // a direct line is working: keep it
    MP.conn = relayConn(true);
    if (old && !old.relay) { try { old.close(); } catch (e) { /* gone */ } }
  }
  if (mpGuest() && text.indexOf('"t":"relayHi"') >= 0) { LINK.rx = performance.now(); mpSend({ t: MP.joined ? 'rejoin' : 'join' }); return; }
  mpOnData(text, R);
  // a fresh page of the friend's hears the host's game going on: say who we are (a direct line would send this on opening)
  if (mpGuest() && !MP.joined && performance.now() - (RELAY.joinAt || 0) > 4000) { RELAY.joinAt = performance.now(); mpStatus('Connecting through the relay…'); mpSend({ t: 'join' }); }
  // the host is waiting (a fresh page) but hears its friend: ask them to say who they are (a direct line would redial)
  if (MP.role === 'host' && MP.waiting && performance.now() - (RELAY.hiAt || 0) > 3000) { RELAY.hiAt = performance.now(); mpSend({ t: 'relayHi' }); }
}
// once a second (from mpWatch): the friend's game turns to the relay when no direct line has come up in time
function relayWatch() {
  if (!MP.role || MP.tr === 'bc') return;
  const now = performance.now(), c = MP.conn;
  if (mpGuest() && !LINK.up && !relayUp() && !(c && c.relay) && now - RELAY.startAt > 25000 && !RELAY.saidNone) {   // nothing works yet: say so (it keeps trying)
    RELAY.saidNone = true; mpStatus('Still trying… This network blocks both ways of connecting so far. If it goes on, try another Wi-Fi or mobile data.');
  }
  if (!mpGuest() || (c && c.relay) || !relayUp()) return;
  const stuck = LINK.up ? false : now - Math.max(RELAY.startAt, LINK.lostAt || 0) > RELAY.after * 1000;
  if (!stuck && !params.get('nodirect')) return;
  if (c) { MP.conn = null; try { c.close(); } catch (e) { /* never opened */ } }
  MP.conn = relayConn(true);
  LINK.rx = now;
  mpStatus('Connecting through the relay…');
  RELAY.joinAt = now;
  mpSend({ t: MP.joined ? 'rejoin' : 'join' });
}
// a slow relay: big updates wait while much is still going out
const relayBusy = () => RELAY.socks.some(s => s.ready && s.ws.bufferedAmount > 400000);
function relayStart() {
  if (MP.tr === 'bc' || RELAY.socks.length || typeof WebSocket === 'undefined' || !RELAY_TE) return;
  RELAY.me = Math.random().toString(36).slice(2, 8);
  RELAY.startAt = performance.now();
  for (const u of relayUrls()) relayOpen(u);
}
