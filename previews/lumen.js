'use strict';
// The sky counts twice. The nearest colony answers across the water.
cinema('lumen','0 1 2 3 bell',[4,4,6,4,3],(a,i,e,t,S)=>{
  const {g,w,h,frames,lens,alpha,at,L,line,o,dust,sin,cos,box,G,say}=a;
  if(i<2){
    const pin=lens(1.03+CUT.t*.012,.42+.014*CUT.t,.48,0);
    const r=i?t%2:t;
    const beats=i?[.18,.78,1.38]:[.73,2.87];
    beats.forEach((start,j)=>{
      const age=r-start;
      if(age<0 || age>.5)return;
      pin([.35,.49,.634][j],.25+j*.07,()=>alpha(Math.exp(-age*7),()=>{
        g.globalCompositeOperation='lighter';
        L(0,0,375,'#7abbffab');
        let x=0,y=-75;
        for(let k=1;k<33;k++){
          const u=x+sin(k*43+j*3)*27+5,v=y+6+7*cos(k*44);
          line('#defbff',1.7,x,y,u,v);L(x,y,24,'#92bcff63');
          if(k%7===1)line('#d4f4ff8d',1,u,v,u-34,v+32,u-16,v+35,u-66,v+62);
          x=u;y=v;
        }
      }));
    });
    dust(380,(x,y,z,b)=>{
      const Y=((y+CUT.t*(1+z))%1*2-1)*h,X=(2*x-1)*w-Y*.21;
      line('#bccfff33',.45+b,X,Y,X-6*z,Y+26*z);
    });
    if(i)say('The lightning is counting.');
  }else if(i===2){
    lens(1.125-.12*e,.53,.49,1);
    for(const d of [-1,1]){
      const edge=d*w*cE(e*1.6);
      g.save();g.beginPath();g.rect(edge,-h,d*w,2*h);g.clip();
      alpha(1-cE(t*.44),()=>{g.translate(edge,0);lens(1.126,.53,.48,0)});
      g.restore();
    }
    function float(x,y,r,q){
      at(x,y,r,()=>{
        L(0,0,630,'#ffb95344');
        g.drawImage(frames[4],-500,-320,1000,917);
        g.globalCompositeOperation='lighter';
        L(0,0,215+sin(t*2+q)*49,'#f585206d');
        for(let j=0;j<23;j++){
          const u=(j/23+t*.12)%1;
          o(142*sin(14*u+j)*u,u*514,2,2,'#ffe4acda');
        }
      },.062*sin(q+t*.66));
    }
    alpha(cE((e-.28)*2.1),()=>{
      float(-292-98*e,-57-76*e,.198,4);
      float(302+82*e,-20-59*e,.226,3);
    });
    alpha(cE(t*.49),()=>float(-131+206*e,-222+108*e+14*sin(t),.51+.39*e,1));
    alpha(1-cE(t*.38),()=>L(0,-80,650,'#89afffa5'));
  }else if(i===3){
    const pin=lens(1.31-.3*e,.514,.55-e*.12,2);
    pin(.552,.452,()=>{L(0,0,74,'#ffde8670');L((e-.5)*1490,194,457,'#ffb73968')});
  }else{
    const pin=lens(1+.12*e,.5,.47,3);
    alpha(.72*(1-cE((t-.3)*2)),()=>box(-w,-h,2*w,2*h,'#080c26'));
    pin(.5,.55,()=>{
      g.globalCompositeOperation='lighter';
      for(let j=0;j<3;j++){
        const u=c01((t-.35-j*.54)/1.35);
        alpha(sin(u*Math.PI),()=>{
          L(0,0,u*710,'#ff9f337d');
          o(0,0,80+u*763,30+u*297,null,0,'#ffda8f88',3);
        });
      }
    });
    say('The Lumen have found a quiet sky.');
  }
});
