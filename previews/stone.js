'use strict';
// The Long Throw. The glint runs down the ridge before the legs start moving.
arrivalFilm('stone',[4,4,5,4,3],(a,i,e,t,S)=>{
  const {g,p,o,L,G,w,h,line,at,alpha,land,box,sin,cos,dust,say,end}=a;
  // Six ringed feet, overlapping iron scales, a diamond mill and three heat pits per cheek.
  function beast(x,y,z,walk,light,turn=0,nod=0) {
    at(x,y,z,()=>{
      o(0,1,105,9,'#08050995');
      const iron=G(-9,0,9,1,'#211d1c','#97877a','#413c3a','#120f12');
      for(let k=0;k<6;k++) at(k*25-65,-4-Math.max(0,sin(walk+k*3))*7,1,()=>{
        box(-9,-39,18,41,iron);
        for(let j=0;j<4;j++) o(0,-j*7,11,3,iron,0,'#19151b',1);
      });
      const shell='M-92 -28Q-85 -99 0 -98Q72 -97 84 -28Q5 -12 -92 -28Z';
      p(shell,'#17131a','#c0a487',2);
      g.save();g.clip(new Path2D(shell));
      const plate=G(0,0,2,17,'#c1b2a1','#796d60','#39302b','#0c0908');
      for(let j=0;j<8;j++) for(let k=-5;k<=5;k++) at(k*19+(j%2)*9,-35-j*10,1,()=>{
        p('M-10 0Q0 -4 10 0L8 10 0 16 -8 11Z',plate,'#100e11',1);
        line('#ecd9be88',.8,-8,6,-6,10,0,13);
      });
      box(-100,-110,200,100,G(-20,-100,5,-22,'#14131a00','#2014191c','#090811db'));
      g.restore();
      for(let k=-3;k<=3;k++) at(k*22,-93+k*k*2.95,1-Math.abs(k)*.12,()=>{
        alpha(light-k*.09,()=>{
          L(0,-10,35,'#35bfffbd');
          p('M-8 0L-5 -25 1 -36 7 -26 9 0Z',G(-8,0,8,-5,'#163e87','#acffff','#2285cb'),'#bdfcff',1);
          line('#ffffff',1,1,-35,0,-18,6,-25);
        });
      },k*.21);
      at(88-turn*22,-41+nod*13,1+turn*.25,()=>{
        p('M-38 -6L-24 -25 -3 -30 23 -23 36 -5 28 13 5 19 -29 15Z',G(-8,-28,0,18,'#d6c4ab','#61574c','#18131a'),'#1c1416',2);
        for(const d of [-1,1]) at(18*(1-turn)+d*17,-9,1,()=>{
          if(d===1&&turn<.32)return;
          p('M-14 -6L-6 -12 12 -10 15 -4 7 4 -8 3Z','#231a17','#b0a084',.8);
          for(let j=-1;j<=1;j++){L(j*7,-3,7,'#ff651eab');o(j*7,-3,2,1.9-nod*1.7,'#ffcd67')}
        },-.18*d);
        at(24*(1-turn),7,1,()=>{
          for(let k=-2;k<=2;k++)at(k*5,0,1,()=>p('M-3 -3L3 -2 2 5 -2 7Z','#c9d4da','#394150',.7));
        });
      },nod*.18);
    });
  }
  if(i===0){
    o(157,-146,71,71,G(102,-201,189,-110,'#f6e7cf','#827e82','#141421'));
    dust(55,(x,y,z)=>{if(x*x+y*y<1)o(157+(x-.5)*85,-146+(y-.5)*83,z*10,z*8,'#231e294e')});
    for(let j=70;j>=0;j--){
      const u=Math.max(0,e-j*.005),b=c01((u-.34)*2.7)*3.3-1.65;
      const x=u<.34?-460+u*1788:157+111*cos(b)-(u>.71?(u-.71)*650:0);
      const y=u<.34?-385+u*378:-146+111*sin(b)+(u>.71?(u-.71)*350:0);
      alpha(1-j/71,()=>{o(x,y,6,6,'#ffd693');if(!j)L(x,y,60,'#fff7be')});
    }
    say('That is not how meteors fall.');
  } else if(i===1){
    const q=t-2;
    box(-w,-h,2*w,2*h,'#100e265e');
    p('M-190 88L-52 -49 -22 -35 5 -98 49 -23 74 -38 178 82Z','#423a42');
    p('M-190 88L-52 -49 -22 -35 5 -98 -8 12 -40 8Z','#ac9080');
    p('M-46 -13L5 -98 32 -50 6 -64 -12 -25 -15 -40Z','#efe5db');
    if(q<0)at(q*420,q*350-46,1,()=>{
      p('M-670 -565L15 -14 0 23Z',G(-450,-400,0,0,'#f3682400','#ffad3a','#fff9cb'));
      L(0,0,98,'#ffae38');o(0,0,17,17,'#fffadc');
    });
    else {
      o(0,0,120,49,'#231512',0,'#fa962b',6);
      dust(160,(x,y,z)=>{const r=(80+q*285)*(.65+z*.4);o(r*cos(x*6.28),r*.53*sin(x*6.28)-q*y*70,15+q*33,18+q*24,'#dac2a25a')});
      alpha(1-q*2,()=>box(-w,-h,2*w,2*h,'#fff5db'));
    }
    end(e);
  } else {
    land('#996546','#452a28','#0c0a16');L(-230,-80,580,'#ff8d3748');
    o(0,30,405,136,'#180f15',0,'#c57a49',10);
    if(i===2) {
      for(let j=0;j<12;j++){
        const u=cE((t-j*.18)/2.7);
        beast((j%4-1.5)*(109+u*124),-60+Math.floor(j/4)*135+80*(1-u),.48+.19*Math.floor(j/4),t*6+j,(t-j*.19)*2);
      }
      alpha(1-e*1.62,()=>box(-w,-h,2*w,2*h,'#1d1824'));
      dust(65,(x,y,z)=>alpha(.34-e*.42,()=>L((x-.5)*1250,(y-.5)*600-e*175,200+z*150,'#e2bb8d')));
    } else if(i===3){
      for(const d of [-1,1]) at(d*247,82,-d,()=>beast(0,0,1.48,t*9,2,0,.5+.5*sin(t*9)),0,1);
      at(0,0,cE(e*2),()=>{
        o(0,35,98,97,'#07060a');
        for(const d of [-1,1])box(80*d-9,-72,18,188,'#90552f');
        box(-112,-76,224,18,'#b87845');
        if(t>2.45){L(0,-49,125,'#ffac39');o(0,-49,11,14,'#fff4bc')}
      });
      dust(65,(x,y,z)=>{const u=(x+t*.88)%1;o((y-.5)*u*1300,80-u*(1-u)*z*1450,z*11,z*8,'#251519')});
    } else {
      const turn=cE(t*1.45);
      beast(-285,208,4.3+.4*e,0,2,turn,sin(cE((t-1.54)/1.23)*Math.PI));
      say('The Stoneborn have come to dig.');end(e);
    }
  }
},[0,1],(i,e,t,S)=>{
  if(!S.peak){
    let k=Math.floor(N/2);
    while(k<N && (biome[k]!==MOUNTAIN || building[k]))k++;
    S.peak=k<N?{x:k%W+.5,y:Math.floor(k/W)+.5}:S.main;
  }
  const v={x:S.peak.x,y:S.peak.y,zoom:Math.min(cw,ch)/40};
  if(i===0)cutCam(cutPlanet(1.65),cutPlanet(1.32),e);
  else if(i===1){
    cutCam(cutPlanet(1.32),v,cE(e*2.25));
    if(t>2)cam.x+=Math.sin(t*70)*Math.exp((2-t)*3);
  }else if(i===5)cutCam(v,v,0);
});
