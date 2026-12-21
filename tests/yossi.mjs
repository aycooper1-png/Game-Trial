// Run against a local, fresh game. No private save or accounts needed.
import {chromium,CHROME} from './pw.mjs';
const browser=await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto((process.env.GAME_URL || 'http://127.0.0.1:8800/')+'?seed=42');
  await page.waitForFunction(()=>!document.getElementById('loading'),null,{timeout:90000});
  await page.evaluate(()=> (0,eval)(`(()=>{
    const check=(pass,label)=>{if(!pass) throw Error(label)};
    tutEnd(); closeModal(); objEnd(); setPlanning(true);
    const C=activeCountry();
    C.res.wood=500;C.res.stone=300;C.res.iron=100;C.res.oil=25;C.res.chips=0;
    for(const k of ['irrigation','mechfarm','electronics','sailing','mechanics']) game.research.done.add(k);
    check(bmTypes().includes('farm3'),'No chips must still allow mechanized farms');
    C.res.chips=5;
    check(bmTypes().includes('farm4'),'Affordable Mega Farm');
    C.res.chips=0;
    toggleBuildMenu(true);
    document.querySelector('[data-tier="farm3"] .tier-row button').click();
    check(bmTypes().includes('farm2'),'Switch to irrigated');
    toggleBuildMenu(false);
    check(!game.autoUp?.mega,'Mega opt-in');
    const i=owner.findIndex((o,i)=>o && !building[i] && !canBuild(i,'farm'));
    check(i>=0,'Find farm spot');
    MP.ui=true;
    tryBuild(i,'farm');setAutoUp('mega',true);MP.ui=false;
    check(plans.length===2 && !building[i] && !game.autoUp?.mega,'Orders must wait');
    setPlanning(false);
    check(building[i] && worldSave().space.autoUp.mega,'Apply and save');
    for (const mode of ['hard','murder','normal','easy','peaceful']) {
      game.gmode=mode;
      const a=momentum({pers:{aggression:.12}}), b=momentum({pers:{aggression:.01}});
      check(['hard','murder'].includes(mode)?a>b&&b>0:!a&&!b,'Difficulty '+mode);
      check(!momentum({dumb:true}),'Untrained nations');
    }
    const f=new BattleFront();
    for(let i=0;i<9000;i+=3)f.add(i);
    for(const r of [14,24]){
      const out=[...f].filter(i=>Math.abs(i%W-130.5)<=r&&Math.abs(Math.floor(i/W)-5.5)<=r);
      check(out.join()===f.near(130.5,5.5,r).join(),'Border order');
      f.delete(out[0]);f.add(out[0]);
    }
    openFinder(); check($('find-list').children.length,'Locate buildings');
    $('find-list').firstChild.click();check(!$('find-nav').hidden,'Locate jump');
  })()`));
  if(errors.length) throw Error(errors.join(' / '));
  console.log('Yossi regression checks passed');
} finally { await browser.close(); }
