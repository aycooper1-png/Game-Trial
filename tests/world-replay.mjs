// Repeat a fixed-step world with the same input script. Vary cosmetic random
// draws between ticks and compare the shared multiplayer state every 100 steps.
import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
const ticks=Number(process.env.TICKS||1000);
async function run(noise) {
  const p=await b.newPage();
  await p.addInitScript(()=>{
    window.requestAnimationFrame=()=>1;
    let n=123;
    Math.random=()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
  });
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/?seed=12345&size=compact&start=steam&ai=40&research=fast&resources=rich&guide=off&disasters=off&open=1');
  await p.waitForFunction(()=>window.__game && game.started && !document.getElementById('loading'),null,{polling:200,timeout:90000});
  const trace=await p.evaluate(({ticks,noise})=>{
    const out=[];
    if(W!==800||!game.research.done.has('steam')||MODE().war||!MODE().smart) throw Error('Scenario failed');
    tutEnd();
    for(let i=0;i<ticks;i++) {
      if(i===50) setGameMode('normal','23');
      if(i===150) setGameMode('normal','40');
      if(i===250) setPct(30);
      if(noise) for(let j=0;j<10;j++) Math.random();
      tickAll(0.05);
      if(i%100===0 || i===ticks-1) out.push(syncFingerprint(JSON.stringify([game.simState,game.time,game.aiPair,game.sendPct,rivWorldMsg(),realmSummary()])));
    }
    saveGame();
    return out;
  },{ticks,noise});
  await p.goto('http://127.0.0.1:8765/');
  await p.waitForFunction(()=>window.__game && !document.getElementById('loading'),null,{polling:200,timeout:90000});
  assert.equal(await p.evaluate(()=>!!RESUME && W===800 && game.simState===RESUME.simState && game.aiPair==='40' && game.research.done.has('steam')),true);
  assert.deepEqual(errors,[]);
  await p.close();
  return trace;
}
try {
  const trace=await run(false);
  assert.deepEqual(await run(true),trace);
  console.log(ticks,'simulation steps matched across both runs and both saves loaded',trace.at(-1));
} finally { await b.close(); }
