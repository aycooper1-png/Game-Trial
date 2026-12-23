'use strict';
// A silent cadence links the formation, the running lights and the spear salute.
cinema('skaari','0 1 2 3',[4,5,5,4,2.4],(a,i,e,t,S)=>{
  const {g,lens,alpha,at,o,L,box,line,G,p,dust,h,w,say,sin,cos}=a;
  const beat=Math.exp(-7*(t%.8));
  if(!i){
    const pin=lens(1+e*.19,.52,.36);
    for(let j=-1;j<=1;j++)pin(.5+j*.09,.22+.06*Math.abs(j),()=>alpha(t*3-1-j,()=>{
      const r=5+beat*8;
      L(0,0,9*r,'#ff152bcc');o(0,0,r,r,'#ff4830');o(0,0,r*.42,r*.42,'#fff2e0');
    }));
    say('Every radio plays the same drum.');
  }else if(i===1){
    const pin=lens(1.48-.43*e,.84-.68*cE(e),.37);
    alpha(1-cE(t*.81),()=>box(-w,-h,w*2,h*2,'#010513'));
    for(let j=0;j<3;j++)pin(.11,.225+j*.105,()=>{
      g.globalCompositeOperation='lighter';
      L(0,0,80+beat*94,'#f9261b99');o(-62,0,138,6+beat*6,'#ff230e45');
    });
    alpha(cE((t-4.55)*2.3),()=>L(0,0,1400,'#fc3523c9'));
  }else if(i===2){
    const pin=lens(1.06+.66*e,.513,.53-.24*e,2,beat*9);
    for(const d of [-1,1])for(let j=0;j<9;j++){
      const r=.4*.78**j;
      pin(.51+d*r,.59+.62*r,()=>alpha(beat,()=>{
        L(0,0,99,'#ff4022');dust(12,(x,y,z)=>o((x-.5)*170*(1-beat),-y*74*(1-beat),1,4,'#ffb063',x-.5));
      }));
    }
  }else{
    const pin=lens(i===3?1+.29*e:1.29+.85*cE(t*2),.63,.405,3);
    pin(.601,.307,()=>L(0,0,41+7*sin(t*3),'#ff8d1966'));
    dust(58,(x,y,z,b)=>o((x*2-1)*w,((y+3-CUT.t*.104*z)%1*2-1)*h,z*2,z*4,'#ffc0799d',b));
    if(i===3)say('We have watched your wars, '+S.main.name+'. They were good.',Infinity,{y:.885});
    else{
      const u=cE(t*1.66);
      at(w*(1-u),h*(1-u),.12+u*2.2,()=>{
        const steel=G(-45,0,55,0,'#04091a','#4a6478','#deeffa','#293049','#060912');
        line(steel,34,0,55,0,560);
        p('M0 -153L58 66 0 104 -58 66Z',steel,'#ffd791',2);
        p('M0 -153L-22 55 0 104Z','#1c2136');line('#c2e5ff',2,0,-138,0,88);
        L(0,-152,65,'#ffecd3');
      },.55);
      alpha(cE((t-.42)*4),()=>box(-w,-h,w*2,h*2,'#000000'));
      say('Pay. Fight. Or send your best.');
    }
  }
});
