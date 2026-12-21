import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
 const p=await b.newPage();
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await p.goto((process.env.GAME_URL||'http://127.0.0.1:8765/')+'?seed=42');
 await p.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:90000});
 await p.evaluate(()=>{tutEnd();noSave=true;cutBefore=()=>{};});
 for (const [width,height] of [[1200,720],[390,844]]) {
  await p.setViewportSize({width,height});
  await p.waitForFunction(w=>cw===w,width);
  for(const [name,id,k,time] of [['envoy','velshari',7,9.6],['soldier','kraal',6,3.6],['arbiter','galaxy',6,5.7],['order','galaxy',7,3.7],['ship','aliens',3,5],['hall','kings',3,4.8],['colony','colony',1,3.2],['beam','velshari',6,2.4],['hive','kraal',2,5.8]]){
   await p.evaluate(({id,k,time})=>{
    if(CUT.on)cutEnd();cutStart(id);
    CUT.t=0;
    for(let i=0;i<=k;i++){
     const part=CUT_SCENES[id][i],t=i===k?Math.min(time,part.d-.1):part.d-.01;
     if(part.cam)part.cam(t/part.d,t,CUT.S);
     CUT.cover=!!part.cover;
     CUT.t+=t;
     cutAfter();
     if(i<k)CUT.t+=.01;
    }
   },{id,k,time});
   await p.waitForTimeout(120);
   await p.screenshot({path:'/tmp/'+(process.env.TAG||'cine')+'-'+width+'-'+name+'.png'});
  }
 }
 // Also exercise the real link with the normal title screen enabled.
 await p.close();
 for(const id of ['galaxy','velshari','kraal','aliens']){
  const p=await b.newPage({viewport:{width:390,height:844}});
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||'http://127.0.0.1:8765/')+'?seed=42&titletest=1&cutscene='+id);
  await p.waitForFunction(id=>typeof CUT!=='undefined' && CUT.on && CUT.id===id,id,{timeout:90000});
  assert.equal(await p.evaluate(()=>{for(let i=0;i<400 && !TITLE.on;i++){cutBefore(.24);if(!TITLE.on)cutAfter()}return TITLE.on && CUT.id==='title' && !!$('tt-new')}),true);
  await p.close();
 }
 assert.deepEqual(errors,[]);
 console.log('Cutscene frames and preview links passed.');
}finally{await b.close()}
