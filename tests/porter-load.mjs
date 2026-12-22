// Replay an abrupt harvest on the existing 4,000-hauler save. Use the same
// command against a server on the previous commit to compare assignment latency.
import { chromium, CHROME } from './pw.mjs';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const raw=readFileSync(new URL('fixtures/friend-rockets.txt',import.meta.url),'utf8').trim();
const save=gunzipSync(Buffer.from(raw.slice(1),'base64url')).toString();
const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
  for(const radio of [true,false]) {
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(s=>{
      localStorage.setItem('game-trial-save-v2',s);
      window.requestAnimationFrame=()=>0;
    },save);
    await page.goto('http://127.0.0.1:8765/');
    await page.waitForFunction(()=>window.__game && !document.getElementById('loading'),null,{polling:200,timeout:90000});
    const result=await page.evaluate(radio=>{
      window.__game.stopSaving();
      tutEnd();
      if(radio) game.research.done.add('radio'); else game.research.done.delete('radio');
      const C=game.countries.filter(c=>c.alive).sort((a,b)=>game.cars.filter(v=>v.country===b.id).length-game.cars.filter(v=>v.country===a.id).length)[0];
      tickAll(0.05);
      const yards=game.buildings.filter(b=>countryAt(b.i)===C && HARVESTS[b.type] && b.work && !underway(b)).slice(0,200);
      for(const b of yards) { b.buf={wood:yardCapacity(b)}; b.full=true; }
      if(C.store) C.store.wood=1e8;
      const cars=game.cars.filter(v=>v.country===C.id);
      for(const v of cars) if(!v.pts) v.idle=1;
      const samples=[],ms=[],assigned=new Set();
      for(let k=1;k<=100;k++) {
        if(C.store) C.store.wood=1e8;
        const t=performance.now();
        tickAll(0.05);
        ms.push(performance.now()-t);
        for(const b of yards) if(b.claim>0) assigned.add(b);
        if([1,5,10,20,40,100].includes(k)) samples.push(assigned.size);
      }
      ms.sort((a,b)=>a-b);
      return {radio,full:yards.filter(b=>b.full).length,blocked:yards.filter(b=>yardStopped(b,C)).length,idle:cars.filter(v=>!v.pts).length,jobs:cars.reduce((m,v)=>{let a=v.act||"rest";m[a]=(m[a]||0)+1;return m},{}),cars:cars.length,yards:yards.length,samples,meanMs:ms.reduce((a,b)=>a+b)/ms.length,p95:ms[94]};
    },radio);
    console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);
    assert.ok(result.cars>500 && result.yards>50);
    if (radio) {
      assert.ok(result.samples[5] >= result.yards * 0.9, 'full yards waited too long');
      assert.ok(result.jobs.loadYard > 0, 'ordinary freight stalled');
      const checks = await page.evaluate(() => {
        const C = game.countries.find(c => game.cars.filter(v => v.country === c.id).length >= 500);
        const b = game.buildings.find(b => countryAt(b.i) === C && HARVESTS[b.type] && b.work &&
          !underway(b) && sameLand(nearestSettlement(C, ...tileCenter(b.i)).i, b.i));
        const [x, y] = tileCenter(b.i);
        const idle = dx => ({kind:'car', country:C.id, tier:FLEET.car.tiers.length-1,
          x:x+dx, y, idle:1, cargo:{}});
        const near = idle(.1), far = idle(.4);
        b.buf = {wood:yardCapacity(b)};
        b.claim = 0;
        C.res.wood = 0;
        C.store.wood = 10000;
        yardCalls.delete(C);
        pingYard(C,b);
        pingYard(C,b);
        const calls = yardCalls.get(C);
        const unique = calls.size === 1;
        answerYards(C,[far, {...idle(0),call:{}}, {...idle(0),cargo:{wood:1}},
          {...idle(0),idle:-1}, near],calls,Infinity);
        const nearest = near.job?.at === b.i && !far.job && b.claim > 0 && b.claim === near.job.claim;
        dropCarJob(near);
        game.sellX = {};
        C.res.wood = C.store.wood;
        pingYard(C,b);
        return {unique,nearest,released:b.claim === 0,blocked:!yardCalls.has(C)};
      });
      assert.deepEqual(checks,{unique:true,nearest:true,released:true,blocked:true});
    }
    const storage = await page.evaluate(() => {
      const tiers = ['farm','farm2','farm3','farm4','fishhut','fishdock','fishery','fishplant',
        'camp','cabin','derrick','rig','refinery','drill','melter'];
      const b = game.buildings.find(b => owner[b.i] && HARVESTS[b.type] && b.work && !underway(b));
      const C = countryAt(b.i);
      placeBuilding(b.i, 'farm');
      b.buf = {wheat:80};
      b.claim = 10;
      b.full = b.stopFull = true;
      placeBuilding(b.i, 'farm2');
      const retained = b.buf.wheat === 80 && b.claim === 10 && !b.full && !b.stopFull;
      b.work = {wheat:120};
      C.store.wheat = 1e8;
      game.cars = [];
      tickAll(0.05);
      const growing = b.buf.wheat > 80 && !b.full;
      b.buf.wheat = 239.99999;
      tickAll(0.05);
      const capped = b.full && Math.abs(b.buf.wheat - 240) < 1e-6;
      return {sizes:tiers.map(type => yardCapacity({type})),retained,growing,capped};
    });
    assert.deepEqual(storage,{sizes:[80,240,720,2160,80,240,720,2160,80,80,80,240,80,80,80],
      retained:true,growing:true,capped:true});
    await page.close();
  }
} finally {await browser.close();}
