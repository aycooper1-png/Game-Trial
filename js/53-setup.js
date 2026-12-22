'use strict';
// These preferences stay on the device even when a friend hosts.
let quietDisplay=lobbyGet('quiet')==='1';
function deviceSettings() {
  const check=(id,label,on)=>'<label><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'> '+label+'</label>';
  showModal('<div class="md-title">Settings</div><div class="md-body ai-config">'+
    check('opt-audio','Sound and music',!SND.muted)+check('opt-simple','Simplified controls',SIMPLE)+
    check('opt-quiet','Mobile power saving · draw less often while idle',quietDisplay)+'</div>',
    [{label:'Apply',cls:'go',act:()=>{
      quietDisplay=$('opt-quiet').checked;
      lobbyPut('quiet',quietDisplay?'1':'0');
      setSimple($('opt-simple').checked);
      toggleMute(!$('opt-audio').checked);
    }},{label:'Cancel',act:()=>{}}]);
}

// Practice has its own lab key. Never pass a campaign seed or room code.
const exercises={orbit:'Free orbit',launch:'Launch from Earth',insert:'Orbital insertion',
  moon:'Moon approach',transfer:'Interplanetary transfer',emergency:'Fuel emergency',entry:'Reentry'};
function practiceMenu() {
  const pick=params.get('exercise')||'orbit';
  showModal('<div class="md-title">Spacecraft practice</div><div class="md-body ai-config">Your campaign stays untouched.'+
    '<label>Start<select id="exercise">'+Object.entries(exercises).map(([id,name])=>
      '<option value="'+id+'" '+(pick===id?'selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
    '<label>Gravity<select id="gravity">'+[1,0.5,1.5].map(g=>'<option '+(+params.get('gravity')===g?'selected':'')+'>'+g+'</option>').join('')+'</select></label>'+
    '<label><input id="free-fuel" type="checkbox" '+(params.get('fuel')!=='limited'?'checked':'')+'> Unlimited fuel except in emergencies</label>'+
    '<label><input id="safe-flight" type="checkbox" '+(params.has('safe')?'checked':'')+'> Landing assist · survive impact</label>'+
    '<p>Use ×1 for slow motion and ↺ to try again.</p></div>',
    [{label:'Fly',cls:'go',act:()=>{
      location.search='?lab=flight&exercise='+$('exercise').value+'&gravity='+$('gravity').value+
        ($('free-fuel').checked?'':'&fuel=limited')+($('safe-flight').checked?'&safe=1':'');
    }},{label:'All labs',act:()=>{location.href='lab.html';}},{label:'Back',act:()=>{}}]);
}

// A circular orbit uses the game's own gravitational parameter. A pilot can
// change orbits using exactly the same flight controls as a normal launch.
function practiceStart() {
  if (!LAB || LAB.id!=='flight') return;
  if (WORLD || game.colonyPick || game.rkLand) { location.reload(); return; }
  document.body.classList.add('flight-practice');
  const id=params.get('exercise')||'orbit', C=activeCountry(), F=CFG.rocket.flight;
  const pad=padsOf(C)[0], r=DISK.R+F.atm+55;
  const speed=Math.sqrt(flightMu()/r);
  const f={x:DISK.cx+r,y:DISK.cy,vx:0,vy:speed,a:Math.PI/2,engine:false,throttle:1,
    fuel:CFG.rocket.tank,landed:false,left:true,orbit:false,everOrbit:true,t:0,n:++rocketCount,
    pad:pad?pad.i:null,home:C.id,w:0,training:{free:id!=='emergency'&&params.get('fuel')!=='limited',safe:params.has('safe')}};
  let tip='Turn, throttle up and fire the engine to change your orbit.';
  if (id==='launch') {
    const i=pad?pad.i:idx(Math.floor(C.lx),Math.floor(C.ly));
    f.x=i%W+0.5; f.y=Math.floor(i/W)+0.5; f.vy=0; f.landed=true; f.left=false;
    f.a=Math.atan2(f.y-DISK.cy,f.x-DISK.cx); tip='Start the engine to lift off. Turn sideways above the rim.';
  } else if (id==='moon'||id==='transfer') {
    const body=id==='moon'?'moon':(WORLDS.find(p=>p.id>1 && p.body && LOCK[p.body])?.body||'moon');
    const [x,y]=navPos(body), a=Math.atan2(y-DISK.cy,x-DISK.cx);
    const d=id==='moon'?navR(body)*2.6:r;
    f.x=(id==='moon'?x:DISK.cx)+(id==='moon'?-1:1)*d*Math.cos(a);
    f.y=(id==='moon'?y:DISK.cy)+(id==='moon'?-1:1)*d*Math.sin(a);
    f.a=a; f.vx=speed*Math.cos(a); f.vy=speed*Math.sin(a);
    f.col={n:COLONY.people,kit:{...COLONY.kit},c:C.id};
    tip='Intercept '+navName(body)+' with your settlers, then choose a landing site.';
  } else if (id==='insert') {
    f.vy*=0.78; f.vx=4; tip='Burn along your orbit until the predicted path clears the atmosphere.';
  } else if (id==='entry'||id==='emergency') {
    f.vy*=0.48; f.vx=-6; f.a=0;
    if (id==='emergency') f.fuel*=0.12;
    tip='Brake your descent before the rim. Watch the red impact mark.';
  }
  f.trail=[[f.x,f.y]];
  game.flights.length=0;
  game.flights.push(f);
  takeRocket(f);
  cam.x=f.x; cam.y=f.y; cam.zoom=id==='launch'?2:0.72;
  updateHud();
  toast(tip);
}

// The same choices can be combined with a quick difficulty or a custom AI pair.
const scenarioFields={
  size:['Map size','standard','compact','large'],start:['Start with','wheel','steam','spaceflight'],
  resources:['Resource deposits','normal','scarce','rich'],research:['Research pace','normal','slow','fast'],
  disasters:['Disasters outside Peaceful','on','off'],guide:['First goals and tips','on','off'],
  goal:['Victory','conquest','orbit']
};
function scenarioForm() {
  const choices=Object.entries(scenarioFields).map(([key,[name,...values]])=>
    '<label>'+name+'<select id="sc-'+key+'">'+values.map(v=>'<option value="'+v+'">'+v[0].toUpperCase()+v.slice(1)+'</option>').join('')+'</select></label>').join('');
  const form=document.createElement('details');
  form.className='ai-config';
  form.innerHTML='<summary>World settings</summary>'+choices+
    '<label>Map seed (optional)<input type="number" min="1" max="2147483647" id="sc-seed" placeholder="Random"></label>'+
    '<p>Orbit adds a victory for building a station. The campaign continues after victory.</p>';
  document.querySelector('#md-text .ai-config').before(form);
  const bar=document.createElement('div');
  bar.className='scenario-bar';
  for (const [text,mode,opts] of [
    ['Peaceful civilization','peaceful',{}],['World conquest','murder',{}],
    ['Space race','normal',{goal:'orbit',research:'fast',start:'steam'}],
    ['Expert strategy','hard',{}],['Mobile performance','normal',{size:'compact'}]
  ]) {
    const b=document.createElement('button');
    b.textContent=text;
    b.onclick=()=>{
      for (const [k,values] of Object.entries(scenarioFields)) $('sc-'+k).value=opts[k]||values[1];
      if (opts.size==='compact') { quietDisplay=true; lobbyPut('quiet','1'); }
      closeModal();
      newGame(mode,'',readScenario());
    };
    bar.appendChild(b);
  }
  form.before(bar);
}
function readScenario() {
  const q=new URLSearchParams();
  for (const [key,values] of Object.entries(scenarioFields)) {
    const v=$('sc-'+key).value;
    if (v!==values[1]) q.set(key,v);
  }
  const seed=Number($('sc-seed').value);
  if (Number.isInteger(seed)&&seed>0&&seed<=2147483647) q.set('seed',seed);
  return q.toString()?'&'+q:'';
}
function scenarioTech(id) {
  if (!TECH[id] || game.research.done.has(id)) return;
  for (const req of TECH[id].req) scenarioTech(req);
  completeTech(id,true);
  for (const n of game.nations) if (n.alive && !n.dumb) n.R.add(id);
}
