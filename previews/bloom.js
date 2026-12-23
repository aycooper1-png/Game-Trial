'use strict';
// The infection is always rooted. Even the closest bulbs have no eyes or faces.
arrivalFilm('bloom',[4,4,4,3,3],(a,i,e,t,S)=>{
  const {w,h,g,o,p,G,L,at,sky,line,box,dust,sin,cos,alpha,say,end}=a;
  const wind=CUT.t;
  function field() {
    sky('#212444','#cd796a','#ffdf91','#312933');
    L(-196,-151,430,'#ffca70');o(-196,-151,59,59,'#fff3b9');
    for(let k=0;k<4;k++){
      for(let x=-w-80;x<w+80;x+=70) o(x,44+k*37,140,138+sin(x*.008+k)*47,['#ac655a','#835444','#454838','#46522c'][k]);
    }
    box(-w,10,2*w,h,G(0,10,0,460,'#fdc458','#996220','#231729'));
    for(let j=0;j<15;j++)at(260+sin(j*4)*145,-55+j*4,.62+j*.035,()=>{
      box(-19,-43,38,49,'#412a30');
      p('M-27 -42L-6 -64 26 -43Z','#702e28','#ee8955',2);
      box(-10,-30,8,13,'#ffdb80');L(-6,-26,21,'#ffb54d82');
    });
    dust(500,(x,y,z)=>{const v=y*y*h;line('#f3c3549a',1+y*4,(x*2-1)*w,10+v,(x*2-1)*w+z*14,9+v-60*y)});
  }
  if(i>=4){
    if(S.standIn) {
      sky('#184b36','#8a963d','#294532');
      dust(270,(x,y,z)=>o((2*x-1)*w,(2*y-1)*h,14+z*76,20+z*34,'#264e333d'));
      for(let j=-3;j<4;j++)box(j*95,-170,88,272,j%2?'#b39939':'#d9b84c');
      line('#eac48d',9,-w,248,200,126,378,-233,w,-325);
      dust(42,(x,y,z)=>box(300+x*130,-285+145*y,10+z*12,14,'#e0cfaa'));
    }
    if(i===5)return;
    dust(240,(x,y,z)=>{const r=x*(95+e*100);o(r*cos(y*6.28),r*sin(y*6.28),12+z*16,14+z*16,'#a9072dc9');o(r*cos(y*6.28),r*sin(y*6.28),3,3,'#ff7681')});
    say('The Bloom has taken root.');end(e);return;
  }
  field();
  if(i===1)box(-w,-h,2*w,2*h,'#2d1a2199');
  if(i<3) {
    const macro=i===1;
    for(let k=-15;k<=15;k++) at(k*(macro?186:78),macro?81:222+sin(k*327)*52,macro?2.8:1.1,()=>{
      line('#e6a439',5,0,500,0,-15);
      for(let j=0;j<16;j++)at(0,-j*6,1,()=>{
        const d=j%2?1:-1;
        line('#ffe797',.7,0,0,d*29,-68);
        o(d*7,0,5,14,G(-12,-7,12,8,'#a25721','#ffea89','#bf7120'),-d*.57);
        const u=macro?(k< -1?-1:t-(k+1)*1.06-j*.047):i===2?3:0;
        if(u>0)o(d*7,0,c01(u*4)*6,c01(u*4)*14,'#ba092f',-d*.57);
      });
    },-.13+.065*sin(wind*1.6+k));
    if(i===0)say('One field is a little pink this morning.');
  }
  if(i>=2){
    const u=i===2?e:1;
    box(-w,h-(h+10)*c01(u*2),2*w,(h+10)*c01(u*2),G(0,0,0,h,'#b81239','#5f001f','#190b1c'));
    dust(460,(x,y,z)=>{if(y>1-u*2)o((x*2-1)*w,y*h,6+z*35,2+z*15,z>.5?'#fa32573d':'#35021d71')});
    for(let j=0;j<22;j++){
      const b=cE((u-.23-(j%6)*.06)*2.35), x=sin(j*39)*w*.93;
      if(!b)continue;
      at(x,64+j*14,b*(.52+j*.044),()=>{
        const c=31*sin(wind+j),v=-164-65*sin(j*7);
        line('#510926',12,0,0,c*.1,v*.44,c,v);
        line('#ff6579',3,-4,0,c*.1-4,v*.44,c-4,v);
        const burst=i===3?c01((t-.36)*4):0;
        L(c,v,95+burst*65,'#ff234f8a');
        o(c,v,26,29*(1-burst*.86),G(c-21,v-22,c+5,v+23,'#ffdfb3','#ff1856','#720528'));
        L(c-7,v-10,15,'#fff8cd');
        if(burst)dust(13,(r,y,z)=>{const q=t-.36;o(c+q*(r*150+40),v-q*(y*130+27)+q*q*15,z*4,z*4,'#ff928b')});
      });
    }
    if(i===3)alpha(1-e,()=>L(0,0,890,'#ff30514a'));
  }
},[4],(i,e,t,S)=>{
  if(i>=4){const v={x:S.main.x,y:S.main.y,zoom:Math.min(cw,ch)/96};cutCam(v,v,0)}
});
