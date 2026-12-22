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
  if (!process.env.ROOM_PRIVATE) {
  const a=await screen(0);
  await title(a);
  await a.screenshot({path:'/tmp/title-phone.png'}); await a.click('#tt-open');
  await a.fill('#room-title','The Lagoon');
  await a.click('#ai-custom summary');
  await a.selectOption('#ai-skill','4'); await a.selectOption('#ai-aggr','0');
  await play(a,'Anne');
  await wait(a,'ROOM.lead===ROOM.id');
  const expected=await run(a,'roomChoose().id');
  const ctx=a.context();
  const b=await screen(1);
  await title(b);
  await b.waitForSelector('#open-list button');
  await b.screenshot({path:'/tmp/room-title.png'});
  await b.click('#open-list button');await play(b,'Ben');
  await wait(b,'!!ROOM.synced');
  assert.equal(await run(b,'ROOM.id'),expected);
  assert.equal(await run(b,'game.aiPair'),'40');
  assert.equal(await run(b,"getComputedStyle(document.querySelector('[data-act=debug]')).display"),'none');
  console.log('sync',await run(a,'[ROOM.people.map(p=>[p.name,p.off]),game.time,ROOM.links.size]'));
  for (const i of [2,3,4,5,6,7]) {
    const p=await screen(i); await title(p);await p.click('#open-list button');await play(p,'Explorer '+i);
  }
  await wait(a,'ROOM.links.size===7 && [...ROOM.links.values()].every(c=>c.sync.lastUnits!=null)');
  for(const p of pages) {
    await wait(p,'ROOM.people.length===8');
    assert.equal(await run(p,'new Set(ROOM.people.map(p=>p.id)).size'),8);
    assert.equal(await run(p,'debugOn();game.debug'),false);
    console.log('players',await run(p,'[ROOM.id,game.time,game.ownedCount,game.nations.filter(n=>n.human).map(n=>[n.id,n.tiles,n.short])]'));
  }
  const watch=await screen(8);
  await title(watch);
  await wait(watch,'DIRECTORY.sockets.some(s=>s.ready)');
  await watch.waitForTimeout(4050);
  assert.equal(await watch.locator('#open-list button').count(),0);
  await watch.click('#tt-mp');await watch.click('#mp-go-join');
  await watch.fill('#mp-code-in',await run(a,'MP.room'));
  await watch.click('#md-btns .go');
  await watch.fill('#room-name','Anne'); await watch.click('#room-go');
  await watch.waitForURL(/open=1/);
  await wait(watch,'typeof ROOM!=="undefined" && ROOM?.blocked');
  assert.equal(await run(a,'ROOM.links.size'),7);
  console.log('full listing removed and ninth seat rejected');
  await watch.close();
  await wait(a,'[...ROOM.links.values()].every(c=>c.sentSeq>=2 && c.receivedSeq>=2)',75000);
  console.log('traffic',await run(a,'syncStats'));
  assert.ok(await run(a,'syncStats.sent < syncStats.raw'));
  const when=await run(b,'game.time');
  await a.close();
  await wait(b,'ROOM.lead===ROOM.id && ROOM.links.size===6',45000);
  console.log('takeover',await run(b,'[ROOM.id,ROOM.lead,game.time]'));
  assert.equal(await run(b,'!!ROOM.people[0].ai'),false);
  assert.ok(await run(b,'game.time')>when);
  await run(b,'ROOM.people[0].off=Date.now()-61000;roomWatch()');
  await wait(b,'ROOM.people[0].ai && game.nations[ROOM.base].short.startsWith("AI")');
  const back=await screen(0,ctx);
  await title(back);
  await back.getByText('Continue multiplayer',{exact:false}).first().click();
  await back.click('#room-go');
  await back.waitForURL(/open=1/);
  await wait(back,'typeof ROOM!=="undefined" && ROOM?.ready && ROOM.id===ROOM.lead && ROOM.links.size===7',80000);
  await wait(b,'ROOM.people[0].ai===false && ROOM.lead===ROOM.base');
  console.log('returned',await run(back,'[ROOM.id,ROOM.lead,game.time,ROOM.links.size]'));
  assert.equal(await run(back,'ROOM.people.length'),8);
  assert.equal(await run(b,'game.nations[ROOM.base].short'),'Anne');
  await run(back,'game.nations.forEach(n=>{if(!roomPerson(n.id)) n.alive=false})');
  assert.ok(await run(back,'!!roomChoose()?.tiles'));
  console.log('fallback settlement created');
  for (const p of pages) if (!p.isClosed()) await p.close();
  }
  const host=await screen(0), visitor=await screen(1);
  await Promise.all([title(host),title(visitor)]);
  await run(host,"localStorage.setItem(SAVE_KEY,'solo sentinel')");
  await host.click('#tt-mp'); await host.click('#mp-go-private');
  await host.selectOption('#room-limit','2');
  await play(host,'Private host');
  await wait(host,'ROOM.lead===ROOM.id');
  assert.equal(await run(host,"localStorage.getItem('game-trial-save-v2')"),'solo sentinel');
  assert.equal(await run(host,'DIRECTORY.sockets.length'),0);
  await visitor.waitForTimeout(3800);
  assert.equal(await visitor.locator('#open-list button').count(),0);
  await visitor.click('#tt-mp'); await visitor.click('#mp-go-join');
  await visitor.fill('#mp-code-in',await run(host,'MP.room'));
  await visitor.click('#md-btns .go');
  await play(visitor,'Private guest');
  await wait(visitor,'!!ROOM.synced');
  assert.equal(await run(visitor,'ROOM.listed'),false);
  assert.equal(await run(visitor,'ROOM.limit'),2);
  assert.equal(await run(host,'ROOM.links.size'),1);
  assert.equal(await run(visitor,"lobbyGet('name')"),'Private guest');
  console.log('private code, remembered name and separate solo save passed');
  assert.deepEqual(errors,[]);
} catch(e) {
  for(const p of pages) if (p && !p.isClosed()) console.log('status',await run(p,'[location.search,document.body.innerText.slice(-190),ROOM&&[ROOM.ready,ROOM.id,ROOM.lead,ROOM.term,ROOM.peer?.open,ROOM.up?.open,ROOM.links.size,ROOM.people.map(p=>p.name),ROOM.synced]]').catch(()=>null));
  throw e;
} finally {await browser.close();}
