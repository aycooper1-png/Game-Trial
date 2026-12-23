'use strict';
// The older Arbiter drawing appears as a seal before the judge takes physical form.
cinema('arb','0 1 2 3',[4,4,5,5,5.8],(a,i,e,t,S)=>{
  const {lens,g,w,h,at,alpha,line,o,L,sin,cos,G,box,say,dust}=a;
  if(!i)lens(1+e*.23,.5,.43);
  else if(i===1){
    const pin=lens(2.4+1.3*e,.5,.318,0);
    pin(.5,.235,()=>{
      alpha(.36,()=>cutAlien(g,0,58,101,0,0));
      g.shadowColor='#59ffbc';g.shadowBlur=9;
      for(let j=0;j<8;j++)for(let k=0;k<16;k++){
        if(t*39<j*16+k)continue;
        at(j*21-74,73+k*7,.75,()=>{
          line('#8effbd',1,0,0,4,4,9,0,9,7);
          if((k+j)%2)line('#66edac',1,-1,4,12,4);
        },sin(j+k)*.3);
      }
    });
    say(S.main.name+'. This is your story.');
  }else if(i===2){
    const pin=lens(2.07-.68*e,.5,.105+.79*e,1);
    for(let j=0;j<4;j++)pin(.5,.111+j*.233,()=>{
      alpha(.94*(1-cE((t-j*1.13)*2)),()=>box(-550,-132,1100,256,'#101215'));
      alpha(1-Math.abs(t-j*1.13-.54),()=>L(0,0,245,'#fdb86355'));
    });
  }else if(i===3){
    const q=t-3.22;
    const pin=lens(1.69-.66*cE(e*1.5),.47,.27+.2*e,2,q>0?10*Math.exp(-q*6):0);
    alpha(1-cE(t*.92),()=>box(-w,-h,w*2,h*2,'#fff8dc'));
    pin(.522,.087,()=>{
      L(0,0,96,'#00bbff87');
      if(q<0)L(0,cE(1+q)*774,47,'#8ce7ff');
    });
    if(q>0)pin(.526,.87,()=>{
      L(0,0,329,'#17c5ffb5');
      for(let k=0;k<5;k++){
        const r=Math.max(0,q*1220-k*83);
        o(0,0,r,r*.19,null,0,'#8adfffcc',6);
      }
    });
  }else{
    const pin=lens(1.32-.31*cE(e),.5,.437,3);
    pin(.5,.431,()=>{
      g.shadowBlur=13;g.shadowColor='#37adff';
      const c='#acfcff',u=cE(t*.74),r=244*u;
      for(const d of [-1,1]){
        line(c,4,0,188,d*112*u,188,0,123);
        const y=-110+d*16*sin(t*4)*u;
        line(c,5,0,-112,d*r,y,d*(r+18),y-22);
        const l=cE((t-.83)*.85);
        for(const side of [-1,1])line(c,2,d*r,y,d*r+side*93*l,y+188*l);
        alpha(cE(t-1.39),()=>at(d*r,y+188,1,()=>{
          a.p('M-94 0 Q0 118 94 0Z','#227aff48',c,4);
          L(0,0,123,'#319cff45');
        }));
      }
      line(c,6,0,188,0,188-390*u);o(0,-113,19,19,'#2177cb',0,c,4);
      alpha(1-e,()=>o(0,0,510*e,420*e,null,0,c,2));
    });
    if(t>2.1)say('You have won everything. Now you will be judged.');
  }
});
