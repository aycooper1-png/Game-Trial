'use strict';
// The letter predicts sunrise. Its loose pages are caught in the rotating gate.
cinema('arch','0 1 2 3',[5,3,5,4,3.6],(a,i,e,t,S)=>{
  const {g,lens,at,L,o,G,sin,cos,dust,line,box,alpha,say,w,h,tall}=a;
  if(!i){
    const pin=lens(1.05+e*.11);
    pin(.5,.49,()=>{
      const lines=tall?['You will read','this at dawn.','You are holding','a cup.']:['You will read this at dawn.','You are holding a cup.'];
      g.font='italic '+(tall?60:54)+'px Georgia,serif';
      let n=(t-.31)*21;
      lines.forEach((s,k)=>{
        const X=-g.measureText(s).width/2,Y=(k-(lines.length-1)*.5)*99;
        g.save();g.beginPath();g.rect(X-2,Y-71,Math.max(0,g.measureText(s.slice(0,n<0?0:Math.floor(n))).width+Math.max(0,n%1)*22),95);g.clip();
        g.fillStyle='#28190f';g.fillText(s,X,Y);g.restore();n-=s.length;
      });
    });
  }else if(i===1){
    const pin=lens(1.04+.21*e,.5,.49);
    pin(.48,.46,()=>{
      for(let j=0;j<66;j++){
        const u=(j/66+t*.41)%1;
        L(u*64*sin(11*u+2*t),-u*423,21+u*62,'#fff1da08');
      }
      L(821-642*e,-163,582,'#ffbc6b7d');
    });
  }else{
    const q=CUT.t-8;
    const pin=lens(i===2?1+.09*e:i===3?1.09+.22*e:1.31+.4*e,.503,i===4?.35:.46,i===2?2:3);
    const opening=cE((q-.83)*.37);
    pin(.501,.42,()=>{
      const r=60+opening*277;
      for(let j=0;j<3;j++)at(0,0,1,()=>{
        const x=1+opening*(347+j*43)*Math.abs(sin(q*.72+j));
        o(0,0,x,r,null,0,'#81cbff84',6);
        o(0,0,x,r,null,0,'#f9e9bd',1.8);
        for(let k=0;k<48;k++){
          const b=k*.131+q*(j%2?.61:-.61);
          line('#ffe3a6b9',2,x*cos(b),r*sin(b),(x+11)*cos(b),(r+11)*sin(b));
          if(!(k%9))L(x*cos(b),r*sin(b),23,'#9fe4ff');
        }
      },opening*(j-1)*1.22);
      if(i===2)L(0,0,46+opening*260,'#3c97ffaa');
      else L(8,-121,100+34*sin(q*6),'#87eaffbf');
      alpha(opening,()=>dust(38,(x,y,z,b)=>{
        const angle=x*6.28+q*(.45+b*.28);
        at((350+y*418)*sin(angle),cos(angle)*154+z*552-245,.35+y,()=>{
          a.p('M-24 -12Q-8 -19 1 -11T23 -11L23 12Q8 17 0 12T-24 12Z','#f5d6a4','#fff5ce',1);
          for(let j=0;j<4;j++)line('#926c4966',1,-18,-7+j*4,8,-6+j*4);
        },angle,.57*cos(q*4+5*b));
      }));
    });
    alpha(1-Math.abs(q-5)*2.2,()=>box(-w,-h,w*2,h*2,'#dbfaff'));
    if(i===4)say('May I see your library?');
  }
});
