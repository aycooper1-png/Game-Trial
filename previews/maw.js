'use strict';
// Keep the body's location a secret. Even in the cross section we see only vibration.
cinema('maw','0 1 2 3 subject',[4,4,4,3,5.4],(a,i,e,t,S)=>{
  const {g,w,h,at,lens,L,alpha,line,G,box,o,sin,cos,dust,say,frames}=a;
  if(i===0){
    const pin=lens(1.025+.24*e,.53,.58,0,3*Math.exp(-11*(t%.7)));
    pin(.583,.6,()=>{
      L(0,0,143+34*sin(t*11),'#ffb8566a');
      dust(55,(x,y,z)=>{
        const u=(t*1.7+x)%1;
        o(200*u*(y-.5),-190*z*u*(1-u),z*2,z*3,'#ffcb84');
      });
    });
    say('New plants around the mine. They are pale.');
    S.mapPlate=({g,h,w})=>{
      const H=Math.max(h,w/1.78);
      g.drawImage(frames[0],-H*1.78,-H,H*3.56,2*H);
    };
  }else if(i===1){
    const pin=lens(1.21,.46+.18*e,.56);
    pin(.5,.89,()=>{
      for(let j=0;j<13;j++){
        const X=777*sin(j*89),Y=44*cos(j*89),height=176+119*cos(j*17);
        let x=X,y=Y;
        const turn=cE((t-.49-.41*(X/777+1))*.83)*1.82-.94;
        for(let k=0;k<19;k++){
          const theta=turn*k*.086+.028*sin(k+t*17),b=height/19;
          const u=x+b*sin(theta),v=y-b*cos(theta);
          line('#251919',14-k*.65,x+2,y,u+2,v);
          line(k%3?'#cbb8a2':'#897368',11-k*.55,x,y,u,v);
          line('#fff5d9',2,x-2,y,u-2,v);
          x=u;y=v;
        }
      }
      L((e-.45)*1700,-492,409,'#ffdf9b6a');
    });
  }else if(i===2){
    lens(1.58,.5,.27+.48*e);
    for(let j=0;j<5;j++){
      const r=(t-j*.7)*522;
      if(r>0)alpha(.89-r/2135,()=>o(0,-540,r,r*.88,null,0,'#ffcf78',4));
    }
    alpha(cE((t-2.45)*.77),()=>L((t-3.6)*1220,192,1460,'#000000'));
  }else if(i===3){
    const b=Math.max(0,1-Math.abs(t-1.34)*2);
    lens(1.09,.575,.585,0,b*12);
    alpha(b,()=>dust(131,(x,y,z)=>o((x-.5)*861,163+y*84-z*b*165,z*6,z*4,'#2a2725')));
  }else{
    const surge=1-(1-c01(t*.89))**3,lunge=cE((t-1.86)*1.09);
    lens(1.07,.5,.5,3,34*Math.exp(-2*t));
    if(t<3.06){
      at(41+213*lunge,785-1196*surge-461*lunge,1.04+1.96*lunge,()=>{
        g.drawImage(frames[4],-429,0,858,1024);
      },-.12+.12*surge+.05*sin(t*3));
      dust(256,(x,y,z,b)=>{
        const u=t*(.71+b*.56);
        const X=u*(x-.5)*1402,Y=429+u*u*409-u*(336+y*1032);
        o(X,Y,2+z*14,2+z*8,'#17151a',u*6+b);
        line('#b6a493',1,X-z*8,Y,X+z*6,Y-4);
        if(b>.46)L((x-.5)*(525+u*580),460-83*u*y,55+u*112,'#b8a48a25');
      });
    }else{
      box(-w,-h,2*w,2*h,'#000000');
      say('Be quiet.');
    }
  }
});
