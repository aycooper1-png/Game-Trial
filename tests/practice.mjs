import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
const root='http://127.0.0.1:8765/';
try {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  p.on('response',r=>{if(r.status()>=400) console.log(r.url());});
  await p.addInitScript(()=>{window.WebSocket=class {close(){} };});
  p.on('pageerror',e=>{errors.push(e.message); console.log(e.message);});
  p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,120));});
  p.setDefaultTimeout(75000);
  await p.goto(root+'?titletest=1');
  await p.waitForSelector('#tt-settings');
  await p.screenshot({path:'/tmp/title148.png'});
  await p.click('#tt-settings'); await p.check('#opt-quiet'); await p.click('#md-btns .go');
  await p.click('#tt-new');
  await p.selectOption('#ai-skill','4'); await p.selectOption('#ai-aggr','0');
  await p.click('#ai-go');
  await p.waitForURL(/ai=40/);
  await p.waitForFunction(()=>window.__game && !document.querySelector('#loading'));
  assert.equal(await p.evaluate(()=>MODE().smart&&!MODE().war),true);
  await p.evaluate(()=>{ sessionStorage.removeItem(TITLE.newKey); saveGame(); });
  await p.goto(root+'?titletest=1');
  await p.waitForSelector('#tt-cont');
  await p.screenshot({path:"/tmp/continued148.png"});
  assert.equal(await p.evaluate(()=>game.aiPair),'40');
  await p.click('#tt-practice'); await p.click('#md-btns .go');
  await p.waitForURL(/lab=flight/);
  const saved=await p.evaluate(()=>localStorage.getItem('game-trial-save-v2'));
  assert.ok(saved);
  for(const id of ['orbit','launch','insert','moon','transfer','emergency','entry']) {
    if(id!=='orbit') await p.goto(root+'?lab=flight&exercise='+id+'&safe=1&gravity=0.5');
    await p.waitForFunction(()=>window.__game && game.flying && game.flying.training);
    assert.ok(!p.url().includes('source='));
    if(id==='orbit') { await p.waitForSelector('#dpad.show'); await p.waitForSelector('#flight-hud'); await p.waitForTimeout(1400); await p.screenshot({path:'/tmp/orbit148.png'}); }
    const state=await p.evaluate(()=>{
      const f=game.flying;
      const state=[f.x,f.y,f.vx,f.vy,f.fuel,!!f.landed,!!f.col,f.training.free];
      f.engine=true; stepFlight(f,0.05); practiceStart(); saveGame();
      return state;
    });
    console.log(id,state);
    assert.ok(state.slice(0,5).every(Number.isFinite));
    assert.equal(state[5],id==='launch');
    assert.equal(state[6],['moon','transfer'].includes(id));
    assert.equal(state[7],id!=='emergency');
    assert.equal(await p.evaluate(()=>localStorage.getItem('game-trial-save-v2')),saved);
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
