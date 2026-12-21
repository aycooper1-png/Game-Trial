import {chromium, CHROME} from './pw.mjs';
import assert from 'node:assert/strict';
const browser = await chromium.launch({executablePath:CHROME,args:['--no-sandbox']});
try {
  for (const phone of [false,true]) {
    const p=await browser.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:800},hasTouch:phone,isMobile:phone});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
    const tap=s=>phone?p.tap(s):p.click(s);
    await p.goto((process.env.GAME_URL||'http://127.0.0.1:8765/')+'?lab=war&seed=42');
    await p.getByRole('button',{name:'Start',exact:true}).click();
    await p.evaluate(()=>{
      game.cmd='expand'; game.troopPct=20;
      const n=game.nations.find(n=>n.hostile && touchesYou(n));
      const i=aiOf.findIndex((k,i)=>k===n.id+1 && [i+1,i-1,i-W,i+W].some(j=>owner[j]));
      window.target={i,x:i%W,y:Math.floor(i/W)};
      mouse.x=innerWidth/2;mouse.y=innerHeight/2;
      enemyTap(n,target);
    });
    await tap('#tapchoice [data-a=attack]');
    await p.waitForSelector('#battle-lock',{timeout:4000});
    await p.waitForTimeout(500);
    await p.screenshot({path:'/tmp/lock-'+phone+'.png'});
    assert.equal(await p.evaluate(()=>{
      const count=game.attacks.length;
      game.time+=300;
      commandClick(target);
      return game.attacks.length===count+1 && !$('tapchoice');
    }),true);
    const orders=await p.evaluate(()=>game.attacks.length);
    await tap('#battle-lock');
    assert.equal(await p.evaluate(()=>game.attacks.length),orders);
    assert.equal(await p.evaluate(()=>{commandClick(target);return !game.battle && !!$('tapchoice')}),true);
    await tap('#tapchoice [data-a=attack]');
    await p.evaluate(()=>setWar('P',game.battle.n,false));
    assert.equal(await p.evaluate(()=>!game.battle && $('battle-lock').hidden),true);
    await p.evaluate(()=>{
      const n=nationAt(target.i);
      provoke(n);
      const check=(cond,msg)=>{if(!cond)throw Error(msg)};
      const i=owner.findIndex((v,k)=>v && isLand(k) && !building[k] && [k+1,k-1,k-W,k+W].every(j=>owner[j]));
      check(i>0,'fixture');
      aiTake(n,i);
      const id=n.id+1;
      building[i]=BLD_CODE.farm;NET[i]=1;
      const raid={n:n.id,lx:i%W+.5,ly:Math.floor(i/W)+.5,budget:3};
      game.raids.push(raid);
      pocketStep(5);check(aiOf[i]===id,'defender');
      raid.done=true;pocketStep(5);check(owner[i] && building[i]===BLD_CODE.farm && NET[i]===1,'defender left');
      aiTake(n,i);
      for(const type of ['settlement','fort','base','mortar','turret','silo','airdef']){
        building[i]=BLD_CODE[type];pocketNote(i);pocketStep(5);check(aiOf[i]===id,type);
      }
      building[i]=0;setWar('P',n.id,false);pocketStep(5);check(owner[i]&&!n.hostile,'peace');
      provoke(n);
      // A second seed in an oversized component must never surrender a fragment.
      const start=idx(50,50);
      for(let y=45;y<=55;y++) for(let x=45;x<=116;x++){const t=idx(x,y);owner[t]=1;aiOf[t]=0;countryOf[t]=activeCountry().id;}
      for(let j=0;j<61;j++){
        const t=start+j;
        biome[t]=GRASS;aiOf[t]=id;owner[t]=building[t]=0;
      }
      pocketAll=false;pocketRecent=[start,start+60];pocketStep(5);
      check(aiOf[start+60]===id && aiOf[start]===id,'61 tiles');
      owner[start+60]=1;aiOf[start+60]=0;pocketNote(start+60);pocketStep(5);
      check(owner.slice(start,start+60).every(Boolean),'60 tiles');
      game.battle={n:n.id};n.alive=false;battleHud();
      check(!game.battle && $('battle-lock').hidden,'defeat');
    });
    assert.deepEqual(errors,[]);console.log('passed',phone?'phone':'desktop');await p.close();
  }
} finally {await browser.close()}
