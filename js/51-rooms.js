'use strict';
// Up to eight-player Rivals. A stable nation number per seat, including the founder, keeps
// every other realm in place when the signalling address passes to another browser.
const ROOM = params.get('open') === '1' && mpRival() && mpReadCode(MP.room) ? {
  limit: roomLimit(+lobbyGet('limit-'+MP.room)), id: -1, lead: -1, people: [], links: new Map(), next: 0, ready: false, term: 0, age: 0,
  address: 'adinfinite143-' + MP.room, owner: lobbyGet('owner-'+MP.room)==='1',
  title: lobbyText(lobbyGet('world-'+MP.room)), listed: lobbyGet('public-'+MP.room)==='1'
} : null;
function roomSlots() {
  ROOM.base = game.nations.length;
  // Dormant slots also let a late player found a town when no AI nation remains.
  for (let k=0;k<MAX_HUMANS;k++) {
    const id = game.nations.length, col = NATION_COLORS[id % NATION_COLORS.length];
    game.nations.push({id, ...nationName(id), col, hex:'rgb('+col.join(',')+')', alive:false,
      lx:0,ly:0,sx:0,sy:0,tiles:0,people:0,cap:0,growth:0,front:new Set(),warFront:new Set(),
      ...newMind(id,mulberry32(SEED+id))});
  }
}
const roomState = () => ({limit:ROOM.limit,people:ROOM.people,lead:ROOM.lead,title:ROOM.title,listed:ROOM.listed});
const roomPerson = id => ROOM.people.find(p=>p.id===id);
const roomWorldId = w => Number.isInteger(w) && !!WORLDS[w];
const roomName = p => (p.ai?'AI · ':'') + p.name;
function roomLabels() {
  const r = ROOM;
  for (const p of r.people) {
    const n = game.nations[p.id];
    if (!n || p.id===r.id) continue;
    n.human = !p.ai; n.caretaker=!!p.ai;
    n.short = n.full = roomName(p);
  }
  let el = $('room-players');
  if (!el) { el=document.createElement('div'); el.id='room-players'; $('gmenu').appendChild(el); }
  el.textContent = r.title+' · '+MP.room+'\n'+r.people.map(p=>
    (p.off?'○ ':'● ')+roomName(p)+(p.id===r.id?' (you)':'')+(p.id===r.lead?' ★':'')).join('  ');
}
function roomRoster(s) {
  const r=ROOM;
  if (!s || !Array.isArray(s.people) || s.people.length>MAX_HUMANS ||
      s.people.some(p=>!Number.isInteger(p.id)||!game.nations[p.id]||!lobbyText(p.name))) throw Error('Invalid roster');
  for (const p of s.people) {
    p.name=lobbyText(p.name,18);
    const old=roomPerson(p.id);
    if (r.ready && p.id!==r.id && (!old || !!old.off!==!!p.off)) toast(p.name+(p.off?' disconnected.':' joined.'));
  }
  r.limit=roomLimit(s.limit || 4); r.people=s.people; r.lead=s.lead; r.title=lobbyText(s.title); r.listed=!!s.listed;
  roomLabels();
}
function roomAdvertise(closed=false) {
  if (ROOM.listed && ROOM.lead===ROOM.id) lobbyPublish({code:MP.room,name:ROOM.title,limit:ROOM.limit,seats:ROOM.people.length,closed:closed||game.over});
}
function roomChanged() {
  roomLabels();
  for (const c of ROOM.links.values()) roomWrite(c,{t:'roster',state:roomState()});
  roomAdvertise();
}
function roomChoose() {
  const used = ROOM.people.map(p=>p.id===ROOM.id ? activeCountry() : game.nations[p.id]).filter(Boolean);
  const dist = (x,y) => Math.min(...used.map(c=>(c.lx-x)**2+(c.ly-y)**2));
  const live=game.nations.filter(n=>n.alive && n.tiles && !n.dumb && !roomPerson(n.id));
  live.sort((a,b)=>dist(b.lx,b.ly)-dist(a.lx,a.ly));
  if (live.length) return live[0];
  const n=game.nations.find(n=>n.id>ROOM.base && !roomPerson(n.id));
  let best=-1,d=-1;
  for (let i=0;i<N;i++) {
    if (biome[i]!==GRASS || !freeLand(i) || building[i] || depositOf[i]>=0) continue;
    const x=i%W,y=Math.floor(i/W), score=dist(x,y);
    if (score>d && x>3 && x<W-4 && y>3 && y<H-4) { best=i; d=score; }
  }
  if (!n || best<0) return null;
  n.alive=true; n.people=70;
  for (let y=-3;y<=3;y++) for(let x=-3;x<=3;x++) {
    const i=best+x+y*W;
    if (freeLand(i) && !building[i]) aiClaim(n,i);
  }
  placeBuilding(best,'settlement');
  return n;
}
// A first-time player inherits buildings and land. Keep starter supplies plus
// three quarters of actual estimated stocks, never award this a second time.
function roomSeed(id, returning) {
  const sv=mpSnapshot(), n=sv.nations[id], lead=ROOM.id;
  const me=realmSummary(), p=roomPerson(id);
  const res={...resBox(),wood:80,stone:80,wheat:100,iron:30,gold:20};
  for (const k of RESOURCES) {
    const have=Math.max(0,(k==='iron'?n.iron:n.stock && n.stock[k])||0);
    res[k]=returning?have:res[k]+Math.floor(.75*have);
  }
  const research=returning?n.R:[];
  // Reuse the existing Rivals bootstrap but map the coordinator into its OWN slot.
  const old=MP.me;
  MP.me={short:p.name,full:p.name,tier:0};
  toGuestView(sv,id); MP.me=old;
  for (const w of [sv,...sv.worlds.filter(Boolean)]) {
    for (let i=0;i<w.runs.length;i+=2) if (w.runs[i]===-id-1) w.runs[i]=-lead-1;
    for (const b of w.buildings) b.units=0;
    if (w!==sv && w.runs.some((v,i)=>i%2===0 && v===1)) w.countries[0]={...w.countries[0],alive:true,people:40,res:resBox()};
  }
  sv.nations[lead]={...sv.nations[lead],...me,hostile:!!n.hostile};
  sv.nations[id]={...n,alive:false,people:0,units:0,hostile:false};
  sv.countries[0].res=res;
  sv.research={done:research,cur:null,pts:0};
  sv.dip={op:{},wars:[]}; sv.alliances=[]; sv.treaties=[]; sv.standing=[]; sv.protect=[]; sv.tribs=[];
  delete sv.mpCam; sv.raiders=[]; sv.raidX=null; sv.events=[]; sv.aliens=null; sv.realm=null; sv.obj=null; sv.more=null; sv.reveal=null; sv.events=[]; sv.roads=[];
  for (const a of game.nations) sv.nations[a.id].hostile=a.id===lead?!!n.hostile:a.id!==id && atWar(id,a.id);
  return sv;
}
function roomAs(id,fn) {
  const was=MP.nid; MP.nid=id;
  try { return fn(); } finally { MP.nid=was; }
}
// Separate reconciliation queues for each incoming realm.
function roomRival(c,fn) {
  const old={};
  for (const k of Object.keys(c.sync)) { old[k]=RIV[k]; RIV[k]=c.sync[k]; }
  try { return roomAs(c.seat,fn); }
  finally { for (const k of Object.keys(old)) { c.sync[k]=RIV[k]; RIV[k]=old[k]; } }
}
function roomWorld() {
  const worlds=[];
  forWorlds(()=>worlds.push({ w:WORLD,runs:runsOf(i=>owner[i]?-ROOM.id-1:-aiOf[i]),
    blds:game.buildings.map(b=>[b.i,b.type,b.site||b.mirrorSite?1:0,b.lvl||0]) }));
  const nations=game.nations.map(n=>n.id===ROOM.id?realmSummary():
    {alive:n.alive,people:n.people,units:n.units,iron:n.iron,stock:n.stock,R:[...n.R]});
  return {t:'map',worlds,nations,time:game.time,aiPair:game.aiPair,mode:game.gmode};
}
function roomMap(c,base,restore=false) {
  const q=c.sync;
  if (syncSend(c,{...base, restore, wars:game.nations.map(n=>n.id===ROOM.id?!!game.nations[c.seat].hostile:
    n.id!==c.seat && atWar(n.id,c.seat)),lost:q.lost,won:q.won,hostDmg:q.hostDmg,destroyed:q.destroyed})) {
    q.lost=[]; q.won=[]; q.hostDmg=0; q.destroyed=[];
  }
}
function roomReceiveMap(m) {
  const r=ROOM, own=m.nations[r.id];
  // A returning player keeps their local queues, vehicles and research, but the
  // current map and any changes made under AI stewardship take precedence.
  for (const w of m.worlds) {
    for (let i=0;i<w.runs.length;i+=2) if (w.runs[i]===-r.id-1) w.runs[i]=1;
    if (m.restore) {
      if (!worldGenerated(w.w)) genWorld(w.w);
      onWorld(w.w,()=>{
        let i=0;
        for (let k=0;k<w.runs.length;k+=2) {
          const v=w.runs[k],end=i+w.runs[k+1];
          for (;i<end;i++) {
            if (owner[i] && v<0) aiTake(game.nations[-v-1],i);
            if (!owner[i] && v===1) {
              const C=nearestDomain(i%W,Math.floor(i/W)) || activeCountry();
              if (C) { if (aiOf[i]) aiRelease(game.nations[aiOf[i]-1],i); claim(i,C.id); }
            }
          }
        }
        mirrorBuildings(w.blds,i=>!owner[i],w.w,()=>false);
        RIV.mb[w.w]=new Set();
      });
    }
  }
  if (m.restore && own.stock) {
    // Never rewind the returning device's clock or roll the rest of the world back.
    if (Number.isFinite(m.time)) game.time=Math.max(game.time,m.time);
    const cs=game.countries.filter(c=>c.alive);
    for (const k of RESOURCES) {
      const sum=cs.reduce((s,c)=>s+c.res[k],0);
      cs.forEach((c,i)=>{ c.res[k]=(own.stock[k]||0)*(sum?c.res[k]/sum:i===0?1:0); });
    }
    for (const tech of own.R) game.research.done.add(tech);
  }
  m.nations[r.id]={alive:false,R:[],people:0,units:0,stock:resBox(),iron:0};
  m.nations.forEach((n,i)=>{ n.war=m.wars[i]; });
  rivApplyWorld(m);
  game.aiPair=validPair(m.aiPair);
  if (MODES[m.mode]) game.gmode=m.mode;
  roomLabels(); r.synced=performance.now();
}
function roomCheckRealm(m) {
  if (!Array.isArray(m.worlds)||m.worlds.length>WORLDS.length||!m.me||!Array.isArray(m.me.R)) return false;
  const finite=x=>Number.isFinite(x)&&x>=0&&x<1e13;
  if (![m.me.people,m.me.units,m.me.iron,...Object.values(m.me.stock||{}),...Object.values(m.dmg||{})].every(finite)) return false;
  return m.worlds.every(w=>roomWorldId(w.w) && Array.isArray(w.runs) && !(w.runs.length%2) &&
    w.runs.every((x,i)=>i%2?Number.isInteger(x)&&x>0:x===0||x===1) &&
    w.runs.reduce((a,x,i)=>i%2?a+x:a,0)===N && Array.isArray(w.blds) &&
    w.blds.length<=N && w.blds.every(b=>Array.isArray(b)&&Number.isInteger(b[0])&&b[0]>=0&&b[0]<N&&Object.hasOwnProperty.call(CFG.buildings,b[1])));
}
function roomTick(dt) {
  const r=ROOM;
  roundTick();                                     // (1.82) who is winning the round
  if (!r.ready || r.lead<0 || (r.age+=dt)<1) return;
  r.age=0;
  if (mpGuest()) {
    if (r.up && r.up.accepted && syncReady(r.up)) syncSend(r.up,{...rivRealmMsg(),canHost:roomAble()});
  } else {
    const links=[...r.links.values()].filter(syncReady);
    if (links.length) {
      const map=roomWorld();
      for (const c of links) roomMap(c,map);
    }
  }
  for (const n of game.nations) {
    if (n.id===r.id) continue;
    if (RIV.agreed[n.id]!==undefined && RIV.agreed[n.id]!==!!n.hostile) {
      RIV.sentAt[n.id]=game.time; roomSend({t:'war',k:n.id,on:!!n.hostile});
    }
    RIV.agreed[n.id]=!!n.hostile;
  }
}

// Diplomacy is addressed by seat. Guests cannot issue host orders or act as another player.
const ROOM_MAIL = ['offer','answer','tax','protEnd','protUp','aid','aidNo','aidAsk','trib','tribFree','tribStop','cede','svGoods','svDecide'];
function roomRoute(from,m) {
  if (m.t==='war') {
    if (!Number.isInteger(m.k)||!game.nations[m.k]||m.k===from) return;
    const side=id=>id===ROOM.id?'P':id;
    if (from!==ROOM.id) setWar(side(from),side(m.k),!!m.on);
    if (m.k===ROOM.id) RIV.agreed[from]=!!m.on;
    else roomWrite(ROOM.links.get(m.k),{t:'hostWar',from,on:!!m.on});
    return;
  }
  if (!ROOM_MAIL.includes(m.t) || !roomPerson(m.to) || m.to===from) return;
  if (m.to!==ROOM.id) return roomWrite(ROOM.links.get(m.to),{t:'mail',from,m});
  roomAs(from,()=>{
    if (rivProtMsg(m) || svRivMsg(m)) return;
    if (m.t==='offer') rivOnOffer(m);
    if (m.t==='answer') rivOnAnswer(m);
  });
}
function roomSend(m) {
  if (m.t==='plan' && !mpGuest()) {
    for (const c of ROOM.links.values()) roomWrite(c,m);
    return true;
  }
  if (!ROOM_MAIL.includes(m.t) && m.t!=='war') return false;
  if (m.to==null) m.to=MP.nid;
  if (mpGuest()) return roomWrite(ROOM.up,{t:'mail',m});
  roomRoute(ROOM.id,m);
  return true;
}

// The broker never receives a save or a seat credential. Sign a fresh challenge
// over the data channel, so a copied display name cannot take another player's seat.
const roomAlgo = {name:'ECDSA',namedCurve:'P-256'};
const roomSig = {name:'ECDSA',hash:'SHA-256'};
async function roomKeys() {
  const key='seat-'+MP.room;
  let pair;
  if (lobbyGet(key)) pair=JSON.parse(lobbyGet(key));
  else {
    const kp=await crypto.subtle.generateKey(roomAlgo,true,['sign','verify']);
    pair={pub:relayB64(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey))),
      priv:await crypto.subtle.exportKey('jwk',kp.privateKey)};
    lobbyPut(key,JSON.stringify(pair));
  }
  ROOM.key=pair.pub;
  ROOM.sign=await crypto.subtle.importKey('jwk',pair.priv,roomAlgo,false,['sign']);
}
function roomFree(c) { return c && c.open && c.bufferSize<8 && (!c.dataChannel || c.dataChannel.bufferedAmount<300000); }
function roomWrite(c,m) {
  if (!c || !c.open) return false;
  try { c.send(JSON.stringify(m)); return true; }
  catch(e) { return false; }
}
function roomAccept(c,m) {
  const r=ROOM;
  let p=r.people.find(a=>a.key===m.key);
  const fresh=!p;
  if (!p) {
    if (r.people.length>=r.limit) return roomWrite(c,{t:'reject',reason:'This world is full.'});
    const n=roomChoose();
    if (!n) return roomWrite(c,{t:'reject',reason:'There is no open land left.'});
    p={id:n.id,key:m.key,name:lobbyText(m.name,18)||'Explorer'};
    r.people.push(p);
  }
  if (p.id===r.id) return roomWrite(c,{t:'reject',reason:'This realm is already open on this device.'});
  const prior=r.links.get(p.id);
  const wasAway=!!p.off, restore=!!p.ai || !!m.saved && !m.playing;
  c.seat=p.id; c.sync={gain:{},won:[],prev:{},pend:{},hostDmg:0,lastUnits:null,lost:[],mb:{},gone:{},destroyed:[]};
  r.links.set(p.id,c);
  if (prior) prior.close();
  delete p.checkAt; p.off=0; p.ai=false; p.name=lobbyText(m.name,18)||p.name;
  roomLabels();
  const sv=fresh || (!m.saved&&!m.playing) ? roomSeed(p.id,!fresh) : null;
  c.delta=m.syncVersion===SYNC_VERSION;
  roomWrite(c,{t:'welcome',syncVersion:SYNC_VERSION,state:roomState(),id:p.id,sv,paused:planning});
  roomMap(c,roomWorld(),restore && !sv);
  roomChanged();
  if (!m.playing || fresh || wasAway) toast(p.name+' joined.');
  if (p.id===r.base) c.returning=true;
}
async function roomMessage(c,m,inbound) {
  const r=ROOM;
  if (inbound) {
    if (c.seat==null) {
      if (m.t!=='hello'||typeof m.key!=='string'||m.key.length>100||c.checking) return;
      c.checking=true;
      const key=await crypto.subtle.importKey('raw',relayUnB64(m.key),roomAlgo,false,['verify']);
      if (!await crypto.subtle.verify(roomSig,key,relayUnB64(m.sig),c.challenge)) return c.close();
      if (c.open && r.lead===r.id && c.term===r.term) onWorld(0,()=>roomAccept(c,m));
      return;
    }
    if (r.links.get(c.seat)!==c) return;
    m=syncReceive(c,m,true);
    if (!m) return;
    if (m.t==='realm' && roomCheckRealm(m)) {
      m.me.full=m.me.short=roomPerson(c.seat).name;
      m.me.hex=game.nations[c.seat].hex;
      onWorld(0,()=>roomRival(c,()=>rivApplyRealm(m)));
      syncApplied(c);
      if (c.returning && m.canHost) {
        c.returning=false;
        roomMap(c,roomWorld());
        roomWrite(c,{t:'take'});
      }
    }
    if (m.t==='mail' && m.m) onWorld(0,()=>roomRoute(c.seat,m.m));
    if (m.t==='ack' && c.seat===r.base) roomYield(c.seat);
    if (m.t==='beat') c.available=!!m.canHost;
    if (m.t==='score' && roundOk(m.m)) ROUND.got.set(c.seat,m.m);   // (1.82) that player's own measure, for the round
    return;
  }
  if (r.up!==c) return;
  if (m.t==='challenge') {
    const sig=await crypto.subtle.sign(roomSig,r.sign,relayUnB64(m.data));
    return roomWrite(c,{t:'hello',syncVersion:SYNC_VERSION,key:r.key,sig:relayB64(new Uint8Array(sig)),name:r.name,
      saved:!!(RESUME && RESUME.roomState),playing:r.ready});
  }
  if (m.t==='reject') { r.blocked=true; mpStatus(lobbyText(m.reason,60)); c.close(); return; }
  if (m.t==='welcome') {
    if (!m.state.people.some(p=>p.id===m.id&&p.key===r.key)) return;
    c.delta=m.syncVersion===SYNC_VERSION;
    r.id=m.id; r.preferred=null; roomRoster(m.state);
    if (m.sv) onWorld(0,()=>roomAs(r.id,()=>rivStart(m.sv)));
    if (planning!==!!m.paused) setPlanning(!!m.paused);
    roomPlay(); c.accepted=true; r.age=SNAP_EVERY;
    return;
  }
  if (!c.accepted) return;
  m=syncReceive(c,m,false);
  if (!m) return;
  if (m.t==='roster') roomRoster(m.state);
  if (m.t==='standing') roundKeep(m.s);
  if (m.t==='map') { onWorld(0,()=>roomReceiveMap(m)); syncApplied(c); }
  if (m.t==='hostWar' && roomPerson(m.from)) { setWar('P',m.from,!!m.on); RIV.agreed[m.from]=!!m.on; }
  if (m.t==='mail' && roomPerson(m.from) && m.m.to===r.id && ROOM_MAIL.includes(m.m.t)) onWorld(0,()=>roomRoute(m.from,m.m));
  if (m.t==='plan') setPlanning(!!m.on);
  if (m.t==='take' && r.id===r.base && roomAble()) roomWrite(c,{t:'ack'});
  if (m.t==='handoff') { r.preferred=m.next; c.drop(); c.close(); }
}
function roomField(k,v) {
  if (k==='__proto__'||k==='prototype'||k==='constructor'||/[<>]/.test(k)) throw Error('Invalid field');
  return typeof v==='string'?v.replace(/[<>]/g,''):v;
}
function roomWire(c,inbound) {
  const r=ROOM;
  c.term=r.term;
  c.rx=performance.now();
  c.on('open',()=>{
    c.rx=performance.now();
    if (inbound) {
      c.challenge=crypto.getRandomValues(new Uint8Array(24));
      roomWrite(c,{t:'challenge',data:relayB64(c.challenge)});
    }
  });
  c.on('data',raw=>{
    if (typeof raw!=='string'||raw.length>8000000) return;
    let m;
    try {
      if (raw[0]==='Z') {
        if (!c.delta) return;
        const colon=raw.indexOf(':'), size=Number(raw.slice(1,colon));
        if (colon<2 || !Number.isInteger(size) || size<1 || size>8000000) return;
        raw=fflate.strFromU8(fflate.inflateSync(relayUnB64(raw.slice(colon+1)),{out:new Uint8Array(size)}));
      }
      m=JSON.parse(raw,roomField);
    } catch(e) { return; }
    if (!m || typeof m!=='object') return;
    c.rx=performance.now();
    roomMessage(c,m,inbound).catch(e=>{ console.warn('Room packet',e); c.close(); });
  });
  const drop=()=>{
    if (inbound && r.links.get(c.seat)===c) {
      r.links.delete(c.seat);
      const p=roomPerson(c.seat);
      if (p) { p.off=Date.now(); toast(p.name+' disconnected.'); roomChanged(); }
    } else if (r.up===c) {
      r.up=null; r.lost=performance.now(); r.next=r.lost+400;
    }
  };
  c.on('close',drop); c.on('error',drop);
  c.drop=drop;
  setTimeout(()=>{ if (inbound && c.seat==null) c.close(); },15000);
}
function roomPlay() {
  const r=ROOM;
  MP.waiting=false;
  if (!r.ready) {
    r.ready=true; noSave=false; MP.waiting=false; MP.joined=true; RIV.ready=true;
    closeModal(); lobbyPut('last',MP.room); lobbyPut('world-'+MP.room,r.title);
    roomLabels(); saveGame();
  }
}
function roomAble() {
  return !document.hidden && !game.over && (ROOM.id===ROOM.base || !!ROOM.synced) && !tabLost && !(navigator.deviceMemory && navigator.deviceMemory<1) &&
    (!ROOM.lastFrame || performance.now()-ROOM.lastFrame<3500);
}
function roomYield(next) {
  const r=ROOM;
  if (r.lead!==r.id) return;
  roomAdvertise(true); lobbyStop();
  const old=r.peer; r.peer=null; r.term++;
  for (const c of r.links.values()) roomWrite(c,{t:'handoff',next});
  r.links.clear(); r.lead=next; MP.role='guest'; r.preferred=next;
  r.lost=performance.now(); r.next=r.lost+900;
  if (old) { if (!old.disconnected) old.disconnect(); setTimeout(()=>old.destroy(),550); }
}
function roomPromote() {
  const r=ROOM;
  r.previous=r.lead; r.departed=r.preferred==null || r.preferred<0;
  r.lead=r.id; r.preferred=null; MP.role='host'; r.lost=0;
  for (const p of r.people) {
    if (p.id===r.id) { delete p.checkAt; p.off=0;p.ai=false; }
    else if (!p.off) {
      // Do not announce everyone else as leaving while they redial the new host.
      if (p.id===r.previous && r.departed) { p.off=Date.now(); toast(p.name+' disconnected.'); }
      else p.checkAt=Date.now()+12000;
    }
  }
  onWorld(0,()=>{ scanNationTiles(); buildFronts(); });
  roomPlay(); roomLabels();
  if (r.listed) lobbyStart(true);
  if (planning && r.id!==r.base) setPlanning(false);
}
// One registered PeerJS address per world arbitrates simultaneous candidates.
// A failed claim dials the winner. No second independent AI simulation starts.
function roomPeer(claim) {
  const r=ROOM, term=++r.term;
  if (r.peer) r.peer.destroy();
  const peer=r.peer=claim ? new Peer(r.address,mpPeerOpts()) : new Peer('ai-'+crypto.getRandomValues(new Uint32Array(3)).join('-'),mpPeerOpts());
  r.claiming=claim; r.deadline=performance.now()+14000;
  peer.on('open',()=>{
    if (term!==r.term) return;
    if (claim) roomPromote();
    else roomDial();
  });
  peer.on('connection',c=>{
    if (term!==r.term||!claim||r.lead!==r.id||r.links.size>=MAX_HUMANS) return c.close();
    roomWire(c,true);
  });
  peer.on('error',e=>{
    if (term!==r.term) return;
    if (e.type==='peer-unavailable') {
      if (r.up && !r.up.open) { const c=r.up; c.drop(); c.close(); }
      r.next=performance.now()+1700;
      if (!r.ready) mpStatus('Looking for this world…');
    } else if (e.type==='unavailable-id') {
      r.claiming=false; r.peer=null; r.next=performance.now()+500; r.dialFirst=true;
    } else if (!r.ready) mpStatus('Connection unavailable. Retrying…');
  });
  peer.on('disconnected',()=>{
    if (term!==r.term) return;
    if (r.lead===r.id && r.ready) roomYield(-1);
    else { r.peer=null; r.next=performance.now()+1000; }
  });
}
function roomDial() {
  const r=ROOM;
  if (r.up || !r.peer || !r.peer.open) return;
  const c=r.up=r.peer.connect(r.address,{reliable:true});
  if (c) roomWire(c,false);
}
function roomWatch() {
  const r=ROOM, now=performance.now();
  if (r.blocked) return;
  if (r.ready && r.lead===r.id) {
    for (const p of r.people) if (p.id!==r.id && p.checkAt && Date.now()>=p.checkAt && !r.links.has(p.id)) {
      p.off=p.checkAt-12000; delete p.checkAt;
      toast(p.name+' disconnected.'); roomChanged();
    }
    for (const c of r.links.values()) {
      if (now-c.rx>9000) { c.drop(); c.close(); }
      else roomWrite(c,{t:'beat'});
    }
    for (const p of r.people) if (p.off && !p.ai && Date.now()-p.off>=60000) {
      p.ai=true; roomChanged(); toast('AI now manages '+p.name+'.');
    }
    if (document.hidden) {
      const c=[...r.links.values()].find(c=>c.available);
      if (c) roomYield(c.seat);
    }
    return;
  }
  if (r.up) {
    const c=r.up;
    if (now-c.rx>(c.accepted?9000:15000)) { c.drop(); c.close(); }
    else if (c.accepted) roomWrite(c,{t:'beat',canHost:roomAble()});
    return;
  }
  if (r.ready && now-r.lost>14000 && !roomAble()) MP.waiting=true;
  if (now<r.next) return;
  if (r.peer && !r.peer.open && now<r.deadline) return;
  const rank=r.people.filter(p=>p.id!==r.lead&&!p.off).findIndex(p=>p.id===r.id);
  const candidate=r.ready && roomAble() && now-r.lost>(r.preferred===r.id?200: r.preferred>=0?5000:1200+Math.max(0,rank)*1400);
  if (candidate && !r.dialFirst) { roomPeer(true); return; }
  r.dialFirst=false;
  if (!r.peer || !r.peer.open) roomPeer(false); else roomDial();
}
async function roomStart() {
  const r=ROOM;
  r.name=lobbyText(lobbyGet('name'),18)||'Explorer';
  MP.waiting=true; noSave=true; mpWrap(); mpAwake();
  showModal('<div class="md-title">Connecting to world</div><div class="md-body" id="mp-status">Joining…</div>',
    [{label:'Back to title',act:()=>{location.href=location.pathname;}}]);
  try {
    await Promise.all([mpLoadPeer(),roomKeys()]);
    if (r.owner) {
      r.id=r.base;
      if (RESUME && RESUME.roomState) roomRoster(RESUME.roomState);
      else r.people=[{id:r.id,name:r.name,key:r.key}];
      r.people[0].name=r.name;
      r.lead=-1;
      if (!RESUME) roomPlay();
    }
    roomPeer(r.owner);
    setInterval(roomWatch,1000);
    document.addEventListener('visibilitychange',()=>{ mpAwake(); roomWatch(); });
    window.addEventListener('pagehide',()=>{
      if (r.lead===r.id) roomYield([...r.links.values()].find(c=>c.available)?.seat ?? -1);
      else if (r.peer) r.peer.destroy();
    });
  } catch(e) { mpStatus('Unable to connect. Open the game over HTTPS in a current browser.'); console.warn(e); }
}
