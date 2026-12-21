import {chromium,CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.GAME_URL||'http://127.0.0.1:8765/')+'?seed=42');
 await page.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:90000});
 const results=await page.evaluate(()=>{
  const check=(value,msg)=>{if(!value)throw Error(msg)};
  const near=(x,y,msg)=>check(Math.abs(x-y)<1e-7,msg+' '+x+' expected '+y);
  noSave=true;tutEnd();
  const R=game.research.done, st={people:100,res:{water:0}};
  for(const [tech,eff] of [['',0],['waterloop',95],['terraform',99],['qca',99.5],['casimir',99.9],['dyson',99.99]]){
    if(tech)R.add(tech);
    near(recyclingPercent(),eff,'efficiency');
    near(stationWaterWant(st,{}),240*(1-eff/100),'station');
  }
  R.delete('terraform');near(recyclingPercent(),99.99,'branch order');
  const earth=activeCountry(),land=owner.findIndex((v,i)=>v&&!building[i]&&!isCoastal(i));
  const inland=placeBuilding(land,'reactor');
  recomputeBuildings();const E=countryAt(land);
  for(const [cool,cap] of [[0,.1],[2.5,.55],[5,1]]){
    inland.cool=cool;prepareCooling(E);near(inland.capacity,cap,'inland capacity');
  }
  inland.cool=.0048;near(worldSave().buildings.find(b=>b.i===land).cool,.0048,'save precision');
  const shore=biome.findIndex((v,i)=>isLand(i)&&isCoastal(i));
  check(shore>=0&&!needsCool({type:'reactor',i:shore}),'sea');
  viewWorld(1);
  const x=Math.floor(DISK.cx),y=Math.floor(DISK.cy),tile=(a,b)=>idx(x+a,y+b);
  arrive({tx:x,ty:y,n:25,kit:{uranium:100,wheat:100,water:100}},true);
  const C=activeCountry();
  check(C,'Moon colony');
  for(let a=-18;a<19;a++)for(let b=-15;b<16;b++)claim(tile(a,b),C.id);
  const add=(a,b,type)=>{const i=tile(a,b);check(owner[i]&&!building[i],'place '+type);return placeBuilding(i,type)};
  const q=add(-5,-4,'recycler'),r=add(4,8,'reactor'),r2=add(0,-8,'reactor'),far=add(11,-4,'reactor');
  const melt=add(-2,-3,'melter');
  recomputeNetwork();C.wg=1;
  check(r.pipe?.source===q.i && r2.pipe?.source===q.i && !far.pipe,'15 tiles and 16 tiles');
  const [[a,b],[u,v],[j,k]]=r.pipe.pts;
  check(v===b&&u===j&&a!==u&&k!==v,'right angle');
  C.people=200;C.waterSat=1;game.cars.length=0;wDrvKey='';
  near(waterUse(C),.00008,'recycled water for 200 people');
  C.res.water=.01;C.wUse=0;prepareCooling(C);
  near(r.capacity,1,'loop first');near(r2.capacity,1,'shared loop');near(far.capacity,.1,'unlinked reserve');
  C.res.water=100;prepareCooling(C);
  const flow=spendCoolant(C,{max:135,use:CFG.fuel.reactor*3},1);
  near(r.coolUse,.0005,'piped');near(far.coolUse,.5,'unlinked');near(flow,.501,'total');
  C.res.water=0;C.people=20;C.res.uranium=100;
  far.zapped=r2.zapped=game.time+100;
  C.pw.need=60;tick(.1,false);
  near(C.mw.max,4.5,'emergency');check(C.waterSat>C.sat,'priority');
  near(C.waterMW*C.waterSat+(C.mw.need-C.waterMW)*C.sat,4.5,'power balance');
  const before=melt.buf.water;
  tick(.1,false);check(melt.buf.water>before,'ice melting');
  // Simulate delivery from the melter to storage.
  C.res.water=melt.buf.water;melt.buf.water=0;tick(.1,false);
  check(r.capacity>.1,'meltwater raises output');
  C.res.uranium=0;tick(.1,false);near(C.mw.gen,0,'fuel required');
  C.res.uranium=100;C.res.water=20;tick(.1,false);near(r.capacity,1,'restart');
  far.zapped=r2.zapped=0;recomputeBuildings();tick(.1,false);
  const lines=[];waterCardLines(q,C,lines);check(lines.join().includes('2 reactors')&&lines.join().includes('99.99%'),'recycler card');
  Object.assign(cam,{x:x+.5,y:y+.5,zoom:13,rot:0,anim:null,follow:null});
  return {flow,labels:lines};
 });
 console.log(results);
 for(const [width,height] of [[390,844],[1280,800]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(550);
  await page.screenshot({path:'/tmp/water-'+width+'.png'});
 }
 await page.evaluate(()=>{
  const q=byType('recycler')[0];removeBuilding(q.i);recomputeBuildings();
  if(byType('reactor').some(b=>b.pipe))throw Error('stale pipe');
 });
 assert.deepEqual(errors,[]);console.log('Water checks passed');
} finally {await browser.close()}
