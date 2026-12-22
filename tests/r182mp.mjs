// 1.82: two players in one room: both hold the same standing, and the title screen says once who won the round.
// Needs tests/room-server.py and port 8765, like tests/rooms.mjs: node tests/r182mp.mjs
import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:CHROME,args:['--allow-loopback-in-peer-connection','--disable-features=WebRtcHideLocalIpsWithMdns','--no-sandbox','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
const url='http://127.0.0.1:8765/?titletest=1&ps=127.0.0.1:8777&mq=ws://127.0.0.1:8778';
const run=(p,s)=>p.evaluate(s=>(0,eval)(s),s);
const wait=(p,s,t=35000)=>p.waitForFunction(s=>(0,eval)(s),s,{timeout:t});
const errors=[];
const pages=[];
async function screen(i,ctx) {
  const c=ctx||await browser.newContext({viewport:i===0?{width:390,height:844}:{width:1080,height:790},isMobile:i===0});
  const p=await c.newPage();
  p.on('pageerror',e=>{errors.push(e.message);console.log(i,e.stack?.slice(0,450));});
  p.on('console',m=>{if(m.text().includes('Room packet')) errors.push(m.text()); if(['warning','error'].includes(m.type())&&!/Oscillator|Failed to load resource/.test(m.text())) console.log(i,m.text().slice(0,180));});
  p.setDefaultTimeout(25000);
  await p.addInitScript(()=>{
    localStorage.setItem('ai-quiet','1');
    const RTC=window.RTCPeerConnection;
    window.RTCPeerConnection=class extends RTC {
      constructor(opts) { super({...opts,iceServers:[{urls:'stun:127.0.0.1:3478'}]}); }
    };
  });
  pages[i]=p;
  return p;
}
async function title(p) {
  await p.goto(url);
  await p.waitForSelector('#tt-open',{timeout:90000});
}
async function play(p,name) {
  await p.fill('#room-name',name);
  await p.click('#room-go');
  await p.waitForURL(/open=1/);
  await wait(p,'typeof ROOM!=="undefined" && ROOM?.ready',75000);
  console.log(name,await run(p,'[ROOM.id,ROOM.lead,game.started,game.time,ROOM.people.length,game.nations.length]'));
}
try {
  const a=await screen(0); await title(a); await a.click('#tt-open'); await a.fill('#room-title','The Lagoon'); await play(a,'Anne'); await wait(a,'ROOM.lead===ROOM.id');
  await a.waitForTimeout(11000); assert.equal(await run(a,'ROUND.now'),null); console.log('ok alone: no judging');
  const b=await screen(1); await title(b); await b.waitForSelector('#open-list button'); await b.click('#open-list button'); await play(b,'Ben'); await wait(b,'!!ROOM.synced');
  await run(a,"game.research.done=new Set(Object.keys(TECH).slice(0,30)),1"); 
  await wait(a,'ROUND.now && ROUND.now.rows.length===2 && ROUND.got.size===2',60000); await wait(b,'ROUND.now && ROUND.now.rows.length===2',60000);
  await a.waitForTimeout(12000);
  const x=await run(a,'JSON.stringify(ROUND.now)'),y=await run(b,'JSON.stringify(ROUND.now)'); console.log(x); assert.equal(JSON.parse(x).win,JSON.parse(y).win); console.log('ok both hold the same winner');
  console.log('kings on the guest',await run(b,'realNations().filter(n=>n.king).length+"/"+realNations().length'),'goal button',await run(b,'!!moreG()'));
  for (const [p,n] of [[b,'ben'],[a,'anne']]) { await title(p); await p.waitForSelector('.round-end'); console.log(n,await p.locator('.re-w').textContent()); await p.screenshot({path:'/home/claude/work/round-'+n+'.png'}); await title(p); assert.equal(await p.locator('.round-end').count(),0); }
  console.log('ok told once on the title screen'); assert.deepEqual(errors,[]); console.log('ALL PASSED');
} catch (e) { console.log('FAILED',e.stack.slice(0,900)); process.exitCode=1; } finally { await browser.close(); }
