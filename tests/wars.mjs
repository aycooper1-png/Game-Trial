// how many wars, how long: node tests/wars.mjs 8765 777 4242  (90 minutes of play for each map, nobody at the controls)
import { chromium, CHROME } from './pw.mjs';
const [,,port,...seeds]=process.argv;const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=swiftshader']});
for(const s of seeds){const c=await br.newContext(),p=await c.newPage();await c.addInitScript(()=>{sessionStorage.setItem('gt-fresh','1');window.requestAnimationFrame=()=>0});
await p.goto(`http://localhost:${port}/?seed=${s}&objtest`);await p.waitForFunction(()=>!document.getElementById('loading')&&window.__game,null,{timeout:120000,polling:300});
const r=await p.evaluate(async()=>{__game.stopSaving();objEnd();const st={},len={dd:[],dr:[],rr:[]},cnt={dd:0,dr:0,rr:0,P:0};let snap=[];const N0=game.nations;
 for(let t=0;t<90*60;t++){for(let k=0;k<20;k++)tickAll(0.05);if(modalOpen)closeModal();game.over=false;
  for(let i=0;i<N0.length;i++){for(let j=i+1;j<N0.length;j++){const w=atWar(i,j),k=i+'_'+j,ty=N0[i].dumb&&N0[j].dumb?'dd':N0[i].dumb||N0[j].dumb?'dr':'rr';if(w&&!st[k]){st[k]=t+1;cnt[ty]++}else if(!w&&st[k]){len[ty].push(t+1-st[k]);st[k]=0}}
   const w=atWar('P',i);if(w&&!st['P'+i]){st['P'+i]=1;cnt.P++}else if(!w)st['P'+i]=0;}
  if(t%900===899)snap.push([Math.round(t/60),N0.filter(n=>n.alive&&!n.dumb).length,N0.filter(n=>n.alive&&n.dumb).length,Math.round(N0.filter(n=>!n.dumb).reduce((a,n)=>a+(n.alive?n.people:0),0)),Math.max(...N0.filter(n=>n.alive).map(n=>n.R.size))]);}
 const med=a=>a.length?a.sort((x,y)=>x-y)[a.length>>1]:0;return JSON.stringify({cnt,med:{dd:med(len.dd),dr:med(len.dr),rr:med(len.rr)},snap,people:Math.round(game.population)})}).catch(e=>e.message.slice(0,200));
console.log(port,s,r);await c.close();}
await br.close();
