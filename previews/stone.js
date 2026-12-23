'use strict';
// The Long Throw. Follow the stone past the Moon and cut on its descent.
cinema('stone','orbit impact hero mine eye',[4.3,3.7,5,4.3,4.5],(a,i,e,t,S)=>{
  const {g,w,h,lens,tall,L,G,alpha,o,line,at,box,dust,sin,cos,say}=a;
  if(!i){
    const pin=lens(1+.065*e,.5,.44);
    pin(.51,.345,()=>{
      // Tangents join a grazing arc above the lunar limb.
      function orbit(u) {
        if(u<.36)return [-800+u*2222,-199+u*14];
        if(u<.75){const b=(u-.36)*5.32;return [194*sin(b),-194*cos(b)]}
        return [170-(u-.75)*713,94+(u-.75)*1250];
      }
      g.globalCompositeOperation='lighter';
      for(let j=86;j>=0;j--){
        const [x,y]=orbit(e-j*.0024),[u,v]=orbit(e-(j+1)*.0024);
        alpha((1-j/87)**2,()=>{
          line('#ffdba9',1.7,x,y,u,v);
          if(!(j%4))L(x,y,11,'#ff904544');
          if(!j){L(x,y,41,'#ff9a36ac');L(x,y,13,'#fff7da');o(x,y,4,4,'#fff')}
        });
      }
    });
    if(t>.68)say('That is not how meteors fall.');
    return;
  }
  if(i===1){
    const q=t-1.87;
    const pin=lens(1.06+.15*e,.505,.42,1,q>0?21*Math.exp(-q*3):0);
    pin(.505,.303,()=>{
      if(q<0){
        at(-q*185,q*274,1,()=>{
          g.rotate(.594);
          for(let j=0;j<180;j++){
            const r=1+j*.096;
            o(sin(j*.57)*r*.18,-j*3,r,7,'rgba(255,161,77,'+(.52*(1-j/180))+')');
          }
          g.globalCompositeOperation='lighter';
          line(G(0,0,0,-350,'#fffaf1','#ff612000'),6,0,0,0,-350);
          L(0,0,107,'#ff873ab5');L(0,0,23,'#fff9bf');o(0,0,6,9,'#fff');
        });
      }else{
        const r=q*742;
        alpha(1-q*.8,()=>o(0,0,r,r*.29,null,0,'#ffe7c98c',5+q*10));
        dust(240,(x,y,z,b)=>{
          const u=x*6.28,R=r*(.52+.4*y);
          L(R*sin(u),R*cos(u)*.34-q*121*z,24+q*132*z,'#dfb69c45');
          const px=(b-.5)*q*1410,py=-y*q*711+q*q*511;
          o(px,py,z*6,z*3,'#221614',u+q*6);
        });
        L(0,0,330+q*320,'#ff8a3fbb');L(0,0,140+q*120,'#fff5cb');
        alpha(1-q*2.1,()=>box(-2400,-2400,4800,4800,'#fff6df'));
      }
    });
    alpha(cE((q-1.04)*1.32),()=>box(-w,-h,2*w,2*h,'#13131a'));
    return;
  }
  if(i===2){
    const pin=lens(1.19-.18*e,tall?.32+.47*cE(e):.46+.1*e,.43);
    alpha(.96-.96*cE(t*.48),()=>box(-w,-h,2*w,2*h,'#10131c'));
    [[.322,.242],[.432,.166],[.524,.149],[.671,.219],[.827,.381]].forEach(([x,y],j)=>{
      pin(x,y,()=>alpha(cE((t-j*.48-.17)*2),()=>{
        g.globalCompositeOperation='lighter';
        L(0,0,j===4?33:95,'#1686ff7c');L(0,0,j===4?9:25,'#42dcff9c');
      }));
    });
  }else if(i===3){
    const pin=lens(1.27-.26*cE(e),.31+.245*cE(e),.62-.16*cE(e));
    pin(.568,.276,()=>{
      const u=cE((t-1.62)*4);
      alpha(1-u,()=>L(0,0,174,'#0c0806df'));
      g.globalCompositeOperation='lighter';
      alpha(u,()=>{L(0,0,155+sin(23*t)*11,'#ff8d36a6');L(0,0,37,'#ffcd70')});
    });
    pin(.37,.776,()=>dust(92,(x,y,z,b)=>{
      const u=(t*1.35+x*.28)%1;
      o(u*(y-.49)*404,u*u*540-u*z*581,1+4*b,1+2*b,b>.64?'#ffb254':'#191619',z+u*7);
    }));
    pin(.578,.883,()=>dust(125,(x,y,z,b)=>{
      const u=(x+.36*t)%1;
      o((y-.5)*307+sin(t+b*17)*u*82,-u*529*z,1+b,3,'#ffb451ac');
    }));
  }else{
    const pin=lens(1.02+.095*cE(e),.5,.45);
    const blink=cE((t-1.38)*6)-cE((t-1.63)*3.4);
    for(const d of [-1,1])pin(d<0?.378:.624,.294,()=>{
      g.rotate(-d*.39);
      alpha(1-blink,()=>L(0,0,54,'#52cfff54'));
      if(blink>0){
        g.beginPath();g.ellipse(0,0,40,26,0,0,Math.PI*2);g.clip();
        box(-43,-55,86,29+blink*54,G(0,-20,0,22,'#181b23','#31323c','#09090e'));
        line('#13121b',5,-39,blink*48-32,0,blink*52-26,39,blink*48-32);
      }
    });
    if(t>1.85)say('The Stoneborn have come to dig.');
  }
  dust(108,(x,y,z,b)=>{
    const px=((x+CUT.t*.019*(1+b))%1*2-1)*w,py=((y+2-CUT.t*.021*z)%1*2-1)*h;
    alpha(.12+.47*b,()=>o(px,py,1+z*2,1+z*2,'#ffdbad'));
  });
},S=>{
  let k=Math.floor(N/2);
  while(k<N && (biome[k]!==MOUNTAIN || building[k]))k++;
  return k<N?{x:k%W+.5,y:Math.floor(k/W)+.5,zoom:Math.min(cw,ch)/40}:CUT.v0;
});
