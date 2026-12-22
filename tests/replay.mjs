// No clocks or network required. Run two complete identical streams of seven
// independent clients. Simulate dropped frames, bad baselines and missing ACKs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {deflateRawSync,inflateRawSync} from 'node:zlib';
const deflateSync=x=>deflateRawSync(x);
const ctx=vm.createContext({performance,TextEncoder,window:{fflate:true},fflate:{deflateSync},
  relayB64:b=>b.toString('base64'),WORLDS:[0,1],roomField:(k,v)=>v,
  roomWrite:(c,m)=>c.send(JSON.stringify(m)), roomFree:()=>true});
vm.runInContext(fs.readFileSync('js/52-sync.js','utf8'),ctx);
function decode(s) {
  return JSON.parse(s[0]==='Z'?inflateRawSync(Buffer.from(s.slice(s.indexOf(':')+1),'base64')).toString():s);
}
function replay() {
  let seed=42, damage=0, expected=0, trace=0;
  const random=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const players=Array.from({length:7},()=>({a:{delta:true},b:{delta:true},events:[],receipts:[]}));
  for(const p of players) {
    p.a.send=s=>p.events.push(s);
    p.b.send=s=>p.receipts.push(s);
  }
  for(let tick=1;tick<=10000;tick++) {
    const p=players[random()%7], {a,b,events,receipts}=p;
    const hit=random()%12, n=random()%999;
    const m={t:'realm',dmg:{1:hit},me:{people:n},worlds:[
      {w:0,runs:[0,n+1,1,999-n],blds:[[n,'farm',0,1]]},
      {w:1,runs:[0,1000],blds:Array.from({length:100},(_,i)=>[i,'mine',0,1])}]};
    expected+=hit;
    ctx.syncSend(a,m);
    if(tick%43===0) { events.shift(); ctx.syncRetry(a); }
    const packet=decode(events.shift());
    if(tick%31===0) packet.sum++;
    let result=ctx.syncReceive(b,packet,true);
    if(!result) {
      const refresh=decode(receipts.shift());
      assert.equal(refresh.t,'refresh');
      ctx.syncReceive(a,refresh,false);
      result=ctx.syncReceive(b,decode(events.shift()),true);
    }
    assert.equal(JSON.stringify(result),JSON.stringify(m));
    damage+=result.dmg[1];
    trace=ctx.syncFingerprint(trace+'|'+JSON.stringify(result));
    ctx.syncApplied(b);
    if(tick%17===0) {
      receipts.shift();
      ctx.syncRetry(a);
      assert.equal(ctx.syncReceive(b,decode(events.shift()),true),undefined);
    }
    ctx.syncReceive(a,decode(receipts.shift()),false);
    assert.equal(a.pending,null);
    assert.equal(a.sentSeq,b.receivedSeq);
  }
  assert.equal(damage,expected);
  return {trace,damage,seq:players.map(p=>p.a.sentSeq)};
}
const a=replay();
assert.deepEqual(replay(),a);
console.log('Two identical 10,000-message replays',a);
