'use strict';
// The Yossi update 2.0. Only enumerate buildings when asked. Keep tile ids, never live
// building references across a view change, a conquest or a network snapshot.
let foundTiles = [], foundIndex = 0;
function buildingList(reset) {
  const world = $('find-world'), territory = $('find-country'), list = $('find-list');
  if (reset) {
    world.replaceChildren(new Option('All worlds',''));
    for (const p of WORLDS) if (!p.id || worldData[p.id]) world.add(new Option(p.name,p.id));
    $('find-query').value = '';
  }
  const prior = reset ? '' : territory.value, groups = new Map();
  territory.replaceChildren(new Option('All territories',''));
  forWorlds(() => {
    if (world.value && +world.value !== WORLD) return;
    for (const c of game.countries) if (c.alive) territory.add(new Option(c.short+' · '+WORLDS[WORLD].short,WORLD+'/'+c.id));
    for (const b of game.buildings) if (owner[b.i] && !isRuin(b) && CFG.buildings[b.type]) {
      if (!groups.has(b.type)) groups.set(b.type,[]);
      groups.get(b.type).push({ w:WORLD, i:b.i, domain:WORLD+'/'+countryOf[b.i], type:b.type });
    }
  });
  if ([...territory.options].some(o=>o.value===prior)) territory.value=prior;
  const filter = () => {
    list.replaceChildren();
    const query = $('find-query').value.trim().toLowerCase();
    for (const [type,all] of groups) {
      const def = CFG.buildings[type], hits = all.filter(h=>!territory.value || territory.value===h.domain);
      if (!hits.length || ![def.name,def.cat,type].join(' ').toLowerCase().includes(query)) continue;
      const btn = document.createElement('button');
      btn.innerHTML = (SVG[type] || '') + def.name + '<b>'+hits.length+'</b>';
      btn.onclick=()=>{ closeFinder(); foundTiles=hits; foundIndex=0; visitFound(0); };
      list.append(btn);
    }
    if (!list.childElementCount) list.textContent = 'No matching buildings';
  };
  territory.onchange = $('find-query').oninput = filter;
  filter();
}
function closeFinder() {
  if ($('finder').close) $('finder').close();
  else $('finder').removeAttribute('open');
}
function openFinder() {
  toggleGameMenu(false); showBuildingCard(null);
  $('find-nav').hidden=true;
  buildingList(true);
  if ($('finder').showModal) $('finder').showModal();
  else $('finder').setAttribute('open','');
}
function visitFound(delta) {
  foundIndex += delta;
  while (foundTiles.length) {
    foundIndex = (foundIndex+foundTiles.length)%foundTiles.length;
    const {i,w,type} = foundTiles[foundIndex];
    if (onWorld(w,()=>owner[i] && buildingAt(i)?.type===type && !isRuin(buildingAt(i)))) {
      viewWorld(w); stopFollow(); cam.anim=null;
      cam.x=i%W+.5; cam.y=Math.floor(i/W)+.5; cam.zoom=Math.max(cam.zoom,22);
      $('find-title').textContent=CFG.buildings[type].name+' · '+(foundIndex+1)+'/'+foundTiles.length;
      $('find-nav').hidden=false;
      return;
    }
    foundTiles.splice(foundIndex,1);
  }
  $('find-nav').hidden=true; toast('No matching buildings left.');
}
function markFound(z) {
  const hit=foundTiles[foundIndex];
  if (!hit || $('find-nav').hidden || hit.w!==WORLD) return;
  if (!owner[hit.i] || buildingAt(hit.i)?.type!==hit.type) { $('find-nav').hidden=true; return; }
  const [x,y]=toScreen(...tileCenter(hit.i));
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,Math.max(18,z*1.05),0,2*Math.PI);
  ctx.strokeStyle='#352a21'; ctx.lineWidth=5; ctx.stroke(); ctx.strokeStyle='#ffde60'; ctx.lineWidth=3; ctx.stroke(); ctx.restore();
}
$('find-open').onclick=openFinder;
$('find-close').onclick=()=>closeFinder();
$('find-end').onclick=()=>{ $('find-nav').hidden=true; };
$('find-world').onchange=()=>buildingList(false);
$('find-back').onclick=()=>visitFound(-1);
$('find-next').onclick=()=>visitFound(1);
$('find-title').onclick=openFinder;

// Pause lives in this session only. Use the existing order dispatcher so the same
// checks (technology, ownership, cost, placement) still run when play resumes.
let planning=false;
const plans=[];
function pauseLabel() {
  const btn=$('pause-world');
  btn.textContent=planning ? (mpGuest()?'Host paused':'▶ Resume')+(plans.length?' · '+plans.length:'') : 'Ⅱ';
  btn.setAttribute('aria-pressed', String(planning));
  btn.setAttribute('aria-label',planning?'Resume':'Pause');
}
function planOrder(cmd,local=false) {
  if (local && cmd.fn==='tryBuild') {
    const [i,type]=cmd.args, why=canBuild(i,type);
    if (why) { toast(why); return false; }
    if (plans.some(p=>p.cmd.fn==='tryBuild' && p.cmd.w===cmd.w && p.cmd.args[0]===i)) {
      toast('Already planned for this tile'); return false;
    }
  }
  plans.push({cmd,local});
  pauseLabel();
  toast('Planned for resume · '+plans.length);
  return true;
}
function setPlanning(on) {
  planning=on;
  if (!on) {
    const ui=MP.ui;
    MP.ui=false;
    try { for (const p of plans.splice(0)) mpRunCmd(p.cmd,p.local); }
    finally { MP.ui=ui; }
  }
  pauseLabel();
}
$('pause-world').onclick=()=>{
  if (mpGuest()) return toast('Only the host can pause or resume.');
  setPlanning(!planning);
  if (MP.role==='host') mpSend({t:'plan',on:planning});
  if (planning) toast('Paused · Orders run in sequence when you resume. Resume before leaving to keep them.');
};

// Age-specific tiny sprites, created once per visible outfit and walking pose.
const townFrames = new Map();
function townWalker(age,k,q) {
  const id = age*48 + k*8 + q;
  if (townFrames.has(id)) return townFrames.get(id);
  const c=document.createElement('canvas'); c.width=32; c.height=24;
  const g=c.getContext('2d');
  if(q>=4){g.translate(32,0);g.scale(-1,1)}
  const p=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},l=[0,2,0,-2][q%4],a=Math.abs(l)/2;
  p(10,20,13,2,'#0003');p(13-l,16,3,5,'#403633');p(17+l,16,3,5,'#382622');g.translate(0,-a);
  p(12,9,8,8,'#412d22');p(13,10,6,6,['#b44931','#396492','#558241','#a5712a','#773e84','#b84934'][k]);p(13,3,7,7,'#4c3327');p(15,5,5,4,k%3?'#f0be86':'#ba8052');p(19,6,1,1,'#331a11');p(15,12,5,2,'#ffcc97');
  if(k%3===0){p(10,4,13,2,'#754221');p(13,2,7,3,'#ebbc57');p(18,11,9,6,'#663f23');p(19,12,7,4,'#d69047');p(20,9,2,3,'#ffdf81');p(23,8,2,4,'#edbe4a')}
  if(k%3===1){p(18,13,13,2,'#56341d');p(21,10,10,6,'#653f28');p(22,11,8,4,'#bd834d');p(23,8,6,2,'#edd169');p(24,16,5,5,'#372c20');p(26,17+a,2,2,'#bcb5a1')}
  if (age===0) { p(12,11,7,5,'#b88243'); p(12,3,7,2,'#4d3020'); p(10,4,12,1,'#f6d97d'); }
  if (age===1 && k%3!==0) { p(12,2,8,3,'#733831'); p(11,4,10,1,'#dbaf57'); }
  if (age===2) { p(12,2,8,3,'#393641'); p(12,4,10,2,'#5a5251'); p(14,10,2,6,'#60422b'); }
  if (age===3) { p(12,2,8,3,'#efac23'); p(11,4,11,2,'#ffda6a'); p(13,13,6,2,'#ffe794'); }
  if (age===4) { p(11,1,11,9,'#e4edf8'); p(14,3,8,5,'#245387'); p(15,3,6,2,'#87ecfc'); p(12,10,8,6,'#bdcce7'); p(13,12,5,2,'#48b4ea'); }
  townFrames.set(id,c);
  return c;
}
