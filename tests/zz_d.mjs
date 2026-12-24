// node longgame.mjs <minutes> <seed|fixture:name> <mode> [ai pair]  : a bot plays (or the saved realm runs on its own) and the balance is written down
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const [,,MIN,what,mode='normal']=process.argv; const br=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=swiftshader']});
const ctx=await br.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage(); const errs={}; const er=m=>errs[m]=(errs[m]||0)+1; p.on('pageerror',e=>er(e.message.slice(0,200)));p.on('console',m=>{if((m.type()==='error'&&!/ERR_|status of/.test(m.text()))||/^chronicle/.test(m.text()))er(m.text().slice(0,200))});
await ctx.addInitScript(()=>{sessionStorage.setItem('gt-fresh','1');window.requestAnimationFrame=()=>0});
const L=()=>p.waitForFunction(()=>!document.getElementById('loading')&&window.__game,null,{timeout:120000,polling:300});
const fx=what.startsWith('fixture:')&&zlib.gunzipSync(Buffer.from(fs.readFileSync(new URL('./fixtures/'+what.slice(8)+'.txt',import.meta.url),'utf8').trim().slice(1).replace(/-/g,'+').replace(/_/g,'/'),'base64')).toString();
await p.goto('http://localhost:8778/?seed='+(fx?JSON.parse(fx).seed:what)+'&objtest');await L();
if(fx){await p.evaluate(v=>{__game.stopSaving();localStorage.clear();localStorage.setItem('game-trial-save-v2',v)},fx);await p.reload();await L();}
await p.evaluate(({mode,fx})=>{const E=window.E=s=>(0,eval)(s);__game.stopSaving();if(!fx)E(`setGameMode('${mode}')`);objEnd();window.BOT={cnt:{},kills:0,ev:[],fell:0};},{mode,fx:!!fx});
p.on('console',m=>{if(/NAV/.test(m.text()))console.log(m.text())});p.on('framenavigated',f=>console.log('navigated',f.url()));await p.evaluate(()=>{const o=notify;addEventListener('beforeunload',()=>console.log('NAV '+new Error().stack+JSON.stringify([game.over,CUT.on,CUT.id,game.time])));});const rows=[];const T0=Date.now();
for(let m=0;m<+MIN;m++){
 const r=await p.evaluate(async({fx,m})=>{const E=window.E;const W0=W;
  const near=(type,R=24)=>{const S=byType('settlement').filter(b=>owner[b.i]);for(const s of S.sort(()=>Math.random()-.5).slice(0,8)){const x0=s.i%W0,y0=s.i/W0|0;for(let d=2;d<R;d++)for(let a=0;a<16;a++){const x=Math.round(x0+d*Math.cos(a*.3927)),y=Math.round(y0+d*Math.sin(a*.3927));if(!inb(x,y))continue;const i=idx(x,y);if(owner[i]&&!canBuild(i,type))return i;}}return null;};
  const build=t=>{const c=CFG.buildings[t].cost,C=activeCountry();if(CFG.buildings[t].tech&&!game.research.done.has(CFG.buildings[t].tech))return;if(!Object.keys(c).every(k=>(C.res[k]||0)>=c[k]*1.15))return;const i=near(t);if(i==null){BOT.cnt['no '+t]=(BOT.cnt['no '+t]||0)+1;return}const n=game.buildings.length;tryBuild(i,t);if(game.buildings.length>n)BOT.cnt[t]=(BOT.cnt[t]||0)+1;};
  const num=t=>byType(t).filter(b=>owner[b.i]).length;
  const expand=()=>{const C=activeCountry();if(!C||sendFrom(C)<8)return;const f=[...frontier].filter(i=>!aiOf[i]&&isLand(i)&&biome[i]!==MOUNTAIN);if(!f.length)return;const i=f[Math.random()*f.length|0];startPush(i%W0,i/W0|0);};
  for(const n of game.nations)if(n.hostile&&!fx&&!n._t){n._t=1} for(let t=0;t<60;t++){ for(let k=0;k<20;k++)tickAll(0.05);
   if(modalOpen)closeModal(); const g=document.getElementById('win-grand');if(g)g.remove();
   if(!fx&&!game.over&&activeCountry()&&t%5===0){ const s=num('settlement')||1,q={farm:s*3.5+3,cabin:s*1.2+1,camp:s*1.6+2,settlement:3+game.ownedCount/350,university:1,base:Math.min(8,s/3),port:Math.min(3,s/6),fort:Math.min(6,s/4),burner:Math.min(8,s/2),oilplant:Math.min(6,s/5),derrick:Math.min(8,s/3),rig:Math.min(8,s/4),refinery:3,chipfab:2,station:Math.min(4,s/6),telescope:1,computer:1,datacenter:3,airport:Math.min(2,s/10),reactor:Math.min(4,s/8),pad:2,rocketfab:1,airdef:2,silo:1,mortar:Math.min(4,s/4),turret:Math.min(5,s/4)};
     const hun=game.countries.some(c=>c.alive&&c.hungry);if(hun)q.farm=num('farm')+3;const L=Object.keys(q).filter(k=>num(k)<q[k]&&(!CFG.buildings[k].tech||game.research.done.has(CFG.buildings[k].tech))).sort((a,b)=>(hun?(b==='farm')-(a==='farm'):0)||num(a)/q[a]-num(b)/q[b]).slice(0,4);const uni=!num('university')&&game.research.done.has('irrigation');for(const k of uni&&!hun?['university']:num('settlement')<q.settlement&&!hun&&num('farm')>=s*3?['settlement',...L]:L)build(k); const C=activeCountry();if(t%10===0&&!hun&&C.people>C.cap*0.8)expand();
     if(t===0){for(const n of realNations())if(getOp('P',n.id)>=25&&!allied('P',n.id)&&!n.hostile)try{dipAction(n,'ally')}catch(e){}} }
  }
  goalAt=0;stepGoals();goalAt=0;stepGoals();const R=realNations(),C=councilOf(),G=game.more.goals;
  return {min:Math.round(game.time/60),pop:Math.round(game.population||0),land:game.ownedCount,uni:byType('university').filter(b=>owner[b.i]).length,tech:game.research.done.size,cur:game.research.cur,units:typeof myUnits==='function'?Math.round(myUnits()):0,gold:Math.round((activeCountry()||{res:{}}).res.gold||0),over:!!game.over,hungry:game.countries.some(c=>c.alive&&c.hungry),
   ai:R.map(n=>[n.short.slice(0,6),n.R.size,Math.round(n.people),n.tiles,Math.round((n.proj||0)*100),n.hostile?1:0,Math.round(getOp('P',n.id))]),dumb:game.nations.filter(n=>n.alive&&n.dumb).length,wins:game.more.wins,race:game.more.race,goals:G?Object.keys(G.done).length:0,cn:C?C.hist.length:null,ch:game.more.chron?game.more.chron.ch.map(c=>c.l.length):[],kingsB:R.map(n=>n.king&&n.king.born),log:(game.evlog||[]).length};
 },{fx:!!fx,m}).catch(e=>({err:e.message.slice(0,300)}));
 if(r.err){console.log('ERR',r.err);break}
 if(m%10===9||r.over||m===0)console.log(JSON.stringify(r));
 if(r.over)break;
}
console.log('EV',JSON.stringify(await p.evaluate(()=>({cnt:BOT.cnt,evlog:(game.evlog||[]).map(e=>Object.values(e).slice(0,3)).slice(-60),council:councilOf()&&councilOf().hist,goals:game.more.goals,chron:chronText().slice(0,3500),more:JSON.stringify(game.more).length}))));
console.log('ERRORS',JSON.stringify(errs),'secs',(Date.now()-T0)/1000|0);await br.close();
