'use strict';
// Sixteen pressure waves, then the camera follows their path back to the sea.
cinema('thal','0 1 2 3 subject',[4,4.5,4.6,5,4.6],(a,i,e,t,S)=>{
  const {g,w,h,frames,lens,say,o,box,L,at,line,dust,alpha,sin,cos}=a;
  if(!i){
    const pin=lens(1.04+.28*e,.5,.59,0,t<2.8?2:0);
    pin(.51,.75,()=>alpha(1-cE(t-2.4),()=>L(0,0,99,'#d4faff')));
    dust(310,(x,y,z)=>line('#f1fbff83',1+z,((x+t*.49)%1*2-1)*w,(y*2-1)*h,((x+t*.49)%1*2-1)*w-29*z,(y*2-1)*h-6*z));
    S.mapPlate=({g,h,w})=>{
      const H=Math.max(h,w/1.78);
      g.drawImage(frames[0],-H*1.78,-H,H*3.56,2*H);
    };
  }else if(i===1){
    const pin=lens(1+.19*e,.49,.5);
    pin(.49,.5,()=>{
      for(const [count,start,step] of [[3,.03,.23],[5,1.16,.19],[8,2.57,.18]]){
        for(let j=0;j<count;j++){
          const q=t-start-j*step;
          if(q>0 && q<.73){
            const r=97+q*689;
            alpha(1-q/.73,()=>{
              o(0,0,r,r,null,0,'#afffff55',17);
              o(0,0,r,r,null,0,'#e4ffff',3);
            });
          }
        }
      }
    });
    say('Something is knocking from below.');
  }else if(i===2){
    lens(1+3.91*e**2,.5,.5);
    dust(140,(x,y,z,b)=>{
      const r=111+((y+e*1.56)%1)**2*925,ang=6.28*x;
      at(0,0,1,()=>line('#b9eaff8c',z*2,r,0,r+r*b*.11,0),ang);
    });
    alpha(cE((e-.59)*2.45),()=>box(-w,-h,w*2,h*2,'#01040b'));
  }else{
    const pin=lens(i===3?1.52-.5*e:1.02+e*.13,.5,.53,3);
    if(i===3){
      alpha(1-cE((t-1.6)/3.25),()=>box(-w,-h,w*2,h*2,'#01040b'));
      pin(.47,.575,()=>{
        L(0,0,29,'#ffb735');o(0,0,4,4,'#ffebbf');
        dust(280,(x,y,z,b,j)=>alpha((t-.5-Math.log(j+1)*.57)*3,()=>{
          const X=(x-.5)*1620,Y=120-y*(104+Math.abs(X)*.59);
          o(X,Y,z*2,z*3,'#ffd791');if(b<.2)L(X,Y,19,'#fdaf467a');
        }));
      });
    }else{
      const u=cE(e*1.83),shy=cE((t-2.67)*.94);
      at(-92+63*u-58*shy,855-945*u+86*shy,.55+.78*u-.23*shy,()=>{
        L(0,0,522,'#1378bb59');
        g.drawImage(frames[4],-500,-300,1000,600);
        [[-.32,-.04],[-.21,.06],[-.09,.12],[.005,-.007],[.114,.045],[.22,.1],[.35,.055]].forEach(([x,y],j)=>{
          alpha(.48+.5*sin(t*8-j),()=>L(x*1000,y*1000,32,'#ffb846'));
        });
      },-.21+.19*u+.21*shy);
      if(t>1.36)say('They have been here all along.');
    }
    dust(105,(x,y,z,b)=>o((2*x-1)*w+sin(t+z*18)*14,((y+2-t*.082*b)%1*2-1)*h,z*3,z*3,'#95e9ff68'));
  }
});
