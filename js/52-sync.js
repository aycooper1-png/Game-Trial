'use strict';
// One ordered stream in each direction per Rivals connection. Keep the wire
// image separate from the simulation, which mutates received arrays.
const SYNC_VERSION = 1, SYNC_RETRY = 3000;
const syncStats = { packets:0, full:0, retries:0, raw:0, sent:0 };
const syncBytes = new TextEncoder();

// A cheap consistency check on serialized state, not a player identity check.
function syncFingerprint(s) {
  let h = 2166136261;
  for (let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619);
  return h >>> 0;
}

// Keep both matching ends of a run list even when its middle grows.
function syncPart(old, next) {
  if (old === next) return null;
  if (!old) return next;
  let a=0, b=0, cap=Math.min(old.length,next.length);
  while (a<cap && old[a]===next[a]) a++;
  while (b<cap-a && old[old.length-1-b]===next[next.length-1-b]) b++;
  return a+b>20 ? [a,b,next.slice(a,next.length-b)] : next;
}

// Rebuild a section only against the acknowledged baseline.
function syncExpand(old, part) {
  if (typeof part==='string') return part;
  if (typeof old!=='string') throw Error('Missing baseline');
  if (part===null) return old;
  if (!Array.isArray(part) || part.length!==3) throw Error('Bad section');
  const [a,b,mid]=part;
  if (!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a+b>old.length||typeof mid!=='string') throw Error('Bad range');
  return old.slice(0,a)+mid+old.slice(old.length-b);
}

// Compare world layers independently. Changes on Earth never resend the Moon.
function syncLayers(m) {
  const {worlds,nations,...events}=m;
  const layers=[JSON.stringify(events),JSON.stringify(nations||null)];
  for (const w of worlds) layers.push(JSON.stringify(w.w),JSON.stringify(w.runs),JSON.stringify(w.blds));
  return layers;
}
function syncPacket(seq,layers,base) {
  const parts=layers.map((v,i)=>syncPart(base && base[i],v));
  return {t:'frame',seq,base:base?seq-1:0,parts,sum:syncFingerprint(layers.join('\n'))};
}
function syncWrite(c,packet) {
  c.pending.at=performance.now();
  syncStats.packets++;
  if (!packet.base) syncStats.full++;
  const plain=JSON.stringify(packet), bytes=syncBytes.encode(plain);
  let wire=plain;
  if (bytes.length>1200 && window.fflate) {
    const small='Z'+bytes.length+':'+relayB64(fflate.deflateSync(bytes,{level:1}));
    if (small.length<bytes.length) wire=small;
  }
  try {
    c.send(wire);
    syncStats.sent+=wire===plain ? bytes.length : wire.length;
    return true;
  } catch(e) { return false; }
}

// Retain unacknowledged combat events even on a failed send. A transfer of
// leadership may queue a final map immediately after the welcome snapshot.
function syncSend(c,m) {
  if (!c.delta) return roomWrite(c,m);
  if (c.pending) {
    (c.outbox || (c.outbox=[])).push(m);
    return true;
  }
  const layers=syncLayers(m), seq=(c.sentSeq||0)+1;
  syncStats.raw+=syncBytes.encode(JSON.stringify(m)).length;
  c.pending={seq,layers};
  syncWrite(c,syncPacket(seq,layers,c.sentLayers));
  return true;
}
function syncReady(c) {
  if (!roomFree(c)) return false;
  if (!c.pending) return true;
  if (performance.now()-c.pending.at>SYNC_RETRY) syncRetry(c);
  return false;
}
function syncRetry(c) {
  const p=c.pending;
  if (!p) return;
  syncStats.retries++;
  syncWrite(c,syncPacket(p.seq,p.layers,null));
}

// Acknowledge after application. A repeated sequence must never cause a second hit.
function syncReceive(c,m,inbound) {
  if (m.t==='receipt'||m.t==='refresh') {
    if (!c.pending || m.seq!==c.pending.seq) return;
    if (m.t==='refresh') { syncRetry(c); return; }
    c.sentSeq=m.seq;
    c.sentLayers=c.pending.layers;
    c.pending=null;
    if (c.outbox && c.outbox.length) syncSend(c,c.outbox.shift());
    return;
  }
  if (m.t!=='frame') return m;
  if (!c.delta || !Number.isSafeInteger(m.seq) || m.seq<1) return;
  const last=c.receivedSeq||0;
  if (m.seq<=last) { roomWrite(c,{t:'receipt',seq:m.seq}); return; }
  let layers, msg;
  try {
    if (m.seq!==last+1 || (m.base!==0 && m.base!==last) || !Array.isArray(m.parts) ||
        m.parts.length<2 || (m.parts.length-2)%3 || m.parts.length>2+3*WORLDS.length) throw Error('Missing frame');
    layers=m.parts.map((v,i)=>syncExpand(m.base?c.receivedLayers[i]:null,v));
    const raw=layers.join('\n');
    if (raw.length>8000000 || syncFingerprint(raw)!==m.sum) throw Error('State mismatch');
    const [events,nations,...data]=layers.map(s=>JSON.parse(s,roomField));
    msg=events;
    if (msg.t!==(inbound?'realm':'map')) throw Error('Unexpected state');
    if (nations) msg.nations=nations;
    msg.worlds=[];
    for (let i=0;i<data.length;i+=3) msg.worlds.push({w:data[i],runs:data[i+1],blds:data[i+2]});
  } catch (e) {
    roomWrite(c,{t:'refresh',seq:m.seq});
    return;
  }
  c.nextFrame={seq:m.seq,layers};
  return msg;
}
function syncApplied(c) {
  if (!c.nextFrame) return;
  c.receivedSeq=c.nextFrame.seq;
  c.receivedLayers=c.nextFrame.layers;
  c.nextFrame=null;
  roomWrite(c,{t:'receipt',seq:c.receivedSeq});
}
