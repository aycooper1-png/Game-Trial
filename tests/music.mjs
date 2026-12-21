import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const base=(process.env.GAME_URL || 'http://127.0.0.1:8765/')+'?titletest=1&introtest=1';
for(const blocked of [false,true]) {
  const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--autoplay-policy='+(blocked?'user-gesture-required':'no-user-gesture-required')]});
  try {
    const p=await browser.newPage({viewport:blocked?{width:390,height:844}:{width:1280,height:820},hasTouch:blocked,isMobile:blocked});
    p.setDefaultTimeout(15000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message); console.log(e.message);});
    const get=s=>p.evaluate(s=>(0,eval)(s),s);
    const wait=s=>p.waitForFunction(s=>(0,eval)(s),s,{timeout:30000});
    const tap=sel=>blocked?p.tap(sel):p.click(sel);
    const playing=id=>wait("MUS.cur?.song==='"+id+"' && SND.ctx.state==='running' && !MUS.el.paused && MUS.el.currentTime>.2");
    const title=async()=>{await p.goto(base);await p.waitForSelector('#tt-new',{timeout:60000});};
    await title();
    try {
      assert.equal(await get("Array.from({length:100},(_,i)=>musTitleFirst(i/100)).filter(x=>x==='heros-ascent-1').length"),90);
      if(blocked) await tap('#open-worlds > div:first-child');
      const song=await get('MUS.titleSong');
      await playing(song);
      console.log('title',blocked,song);
      await get("MUS.el.dispatchEvent(new Event('ended'))");
      await playing(song==='heros-ascent-1'?'fimbulwinters-call-title':'heros-ascent-1');
      assert.equal(await get('!!musFlags().war'),false);
      await p.screenshot({path:'/tmp/mus-title-'+blocked+'.png'});
      await tap('#music-switch');
      assert.equal(await get('SND.muted'),true);
      await tap('#tt-new'); await tap('[data-mode=normal]');
      await playing('stone-resonant-chant');
      assert.equal(await get("CUT.on && CUT.id==='intro'"),true);
      await p.screenshot({path:'/tmp/mus-intro-'+blocked+'.png'});
      await tap('#music-switch');
      await wait('SND.muted && MUS.el.paused');
      await get('cutEnd();saveGame()');
      await title();
      assert.equal(await get('SND.muted && !!RESUME'),true);
      await tap('#tt-cont'); await wait('!TITLE.on');
      assert.equal(await get('SND.muted'),true);
      await title();
      await p.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
      await tap('#tt-new'); await tap('[data-mode=easy]');
      await p.waitForURL(u=>u.searchParams.get('mode')==='easy');
      await p.waitForSelector('#music-switch',{timeout:60000});
      if(blocked) await tap('#cut');
      await playing('stone-resonant-chant');
      assert.equal(await get('SND.muted'),false);
      assert.deepEqual(errors,[]);
      console.log('music passed',blocked);
    } catch(e) {
      console.log(await get('[TITLE.on,CUT.id,SND.muted,SND.ctx?.state,MUS.cur?.song,MUS.el?.paused,MUS.el?.error?.message,MUS.el?.currentTime,MUS.cur?.blocked,document.querySelector("#music-switch")?.textContent]'));
      throw e;
    }
  } finally { await browser.close(); }
}
