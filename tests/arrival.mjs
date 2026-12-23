import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const [, ,id,on]=process.argv;
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
  const p=await b.newPage();
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message); console.error(e.message)});
  await p.goto((process.env.GAME_URL||'http://127.0.0.1:8765/')+'?titletest=1&seed=42&cutscene='+id+(on?'&on='+on:''));
  await p.waitForFunction(id=>typeof CUT!=='undefined' && CUT.on && CUT.id===id,id,{timeout:45000});
  await p.waitForFunction(()=>CUT.t>0.1);
  await p.evaluate(()=>{window.advanceFilm=cutBefore;cutBefore=()=>{}});
  for (const [width,height] of [[1200,720],[390,844]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>cw===w,width);
    for(let i=0;i<6;i++) {
      await p.evaluate(i=>{
        const idTest=k=>CUT.id==="maw" && k===4?.31:.74;
        const parts=CUT_SCENES[CUT.id];
        const offset=parts.slice(0,i).reduce((a,b)=>a+b.d,0);
        for (const f of [.01,.3,.5,.98,idTest(i)]) {
          CUT.t=offset+parts[i].d*f;
          advanceFilm(0);
          cutAfter();
        }
      },i);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      await p.screenshot({path:'/tmp/'+id+'-'+width+'-'+i+'.jpg',quality:88});
    }
  }
  assert.ok(await p.evaluate(()=>{
    const d=CUT_SCENES[CUT.id].reduce((a,b)=>a+b.d,0);
    CUT.t=d+.001;advanceFilm(0);
    return d<=25 && TITLE.on && CUT.id==='title';
  }));
  assert.deepEqual(errors,[]);
  console.log(id,'frames and return passed');
} finally {await b.close()}
