'use strict';
// Two messages bookend the lunar survey. No sound comes from the probe.
cinema('rem','0 1 2 3',[4.6,4,4.5,4,3.7],(a,i,e,t,S)=>{
  const {w,h,g,alpha,lens,box,line,L,o,G,cos,sin,tall,say}=a;
  if(!i || i===4){
    lens(1.03+e*.11,.5,.47,0);
    const red=i && t>.68,c=red?'#ff4e4c':'#60fcac';
    const off=i?cE((t-2.96)*4):0;
    if(off){
      box(-w,-h,2*w,2*h,'#010205');
      L(0,0,95*(1-off)+1,'#ff312f86');
      line(c,3,-w*(1-off),0,w*(1-off),0);
      return;
    }
    alpha(.17,()=>L(0,-62,w*.75,c));
    for(let k=-254;k<=221;k+=6)line('#75ffb50b',1,-w*.61,k,w*.61,k);
    const n=(t-(i?.12:1.08))*32;
    if(!i && t<1.1){
      for(let k=0;k<5;k++)for(let j=0;j<24;j++)
        if(k*24+j<t*188 && sin(j*4+k)>-.66)box(-243+j*18,-142+k*36,12,8,'#66efaf89');
    }else say(i?'It says we are family.':'I have been talking to someone.',n,{font:CUT_MONO,y:.46,color:c,glow:c,size:tall?21:Math.min(30,cw/47),band:0});
    if(t%.81<.44)box(-224,92,21,5,c);
    S.mapPlate=({g,w,h})=>{
      const H=Math.max(h,w/1.78);
      g.drawImage(a.frames[1],-1.78*H,-H,H*3.56,H*2);
    };
  }else if(i===1)lens(1+e**3*.84,.5,.55);
  else if(i===2){
    const pin=lens(1+e**2*.91,.5-.081*e,.51-.22*e);
    pin(.401,.291,()=>alpha(cE((t-3.4)*2),()=>{
      L(0,0,98,'#ed0b129a');o(0,0,5,5,'#ff4434');
    }));
  }else{
    const pin=lens(1+e**3*1.48,.525,.424);
    for(const d of [-1,1])[[.165,.174,41],[.25,.299,77],[.288,.532,86],[.385,.365,44],[.396,.56,39]].forEach(([x,y,r],j)=>{
      pin(.5+x*d,y,()=>{
        const u=cE((t-j*.48-(d+1)*.095)*6);
        alpha(1-u,()=>o(0,0,r,r,'#060608f2'));
        alpha(u,()=>{L(0,0,r*1.65,'#ff0000d8');L(0,0,14,'#ffba7f')});
      });
    });
    pin(.5,.424,()=>{
      g.globalCompositeOperation='lighter';
      alpha(cE(t*.61),()=>o(0,0,236,236,null,0,'#ec081c7a',4));
      L(70,-29,53,'#82b6ff66');
    });
  }
});
