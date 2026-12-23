'use strict';
// The vein in a single ear of wheat becomes a river on the aerial view.
cinema('bloom','0 1 2 3',[4,4,4,3,3.5],(a,i,e,t,S)=>{
  const {g,w,h,lens,alpha,L,line,dust,sin,cos,o,box,say}=a;
  function veins(x,y,r,angle,u,n) {
    for(let j=0;j<n;j++){
      const b=angle+sin(j*43)*.78;
      let X=x,Y=y;
      for(let k=1;k<=30*u;k++){
        const v=b+sin(j*34+k*.47)*.47,s=r*(.032+.012*sin(j));
        const dx=X+s*cos(v),dy=Y+s*sin(v);
        line('#960422cd',(31-k)*r*.00052,X,Y,dx,dy);
        if(k%6===0)line('#9e083195',1,X,Y,X+s*3*cos(v+1),Y+s*3*sin(v+1));
        X=dx;Y=dy;
      }
    }
  }
  if(i===0){
    const pin=lens(1.08+.07*e,.42+.21*e,.45);
    pin(.37,.3,()=>L(0,0,230,'#ffd48555'));
    dust(96,(x,y,z,b)=>o(((x+t*.034)%1*2-1)*w,(y*1.2-.6)*h+23*sin(t+b*32),z*3,z*3,'#fff0be79'));
    say('One field is a little pink this morning.');
  }else if(i===1){
    const pin=lens(1.02+cE(e)*.37,.514,.45);
    pin(.533,.45,()=>{
      L(0,0,90+32*sin(t*6),'#ff0335aa');
      veins(-90,16,360,-1.52,e,10);veins(-90,16,395,1.67,e,9);
    });
  }else if(i<4){
    const q=i===2?0:t, pin=lens(i===2?1.46-.43*e:1.03+.12*e,.37+.35*cE(q/3),i===2?.73-.32*cE(e):.41,2);
    const bulbs=[[.265,.33],[.328,.18],[.33,.43],[.411,.11],[.496,.25],[.495,.4]];
    if(i===2)alpha(.7*(1-e),()=>box(-w,-h,w*2,h*2,'#180720'));
    bulbs.forEach(([x,y],j)=>pin(x,y,()=>{
      const u=Math.max(0,q-.35);
      g.globalCompositeOperation='lighter';
      alpha(i===2?cE(t-j*.47):1-u*2,()=>{
        L(0,0,107+sin(CUT.t*5+j)*19,'#ff084cac');L(0,0,33,'#ffd2ad');
      });
      if(u>0){
        L(0,0,155*Math.exp(-u*3),'#ff7899');
        dust(74,(v,b,z,k)=>{
          const X=u*u*125+u*(v-.42)*320,Y=u*(b-.65)*156+22*sin(5*u+k*33);
          o(X,Y,1+z*3,1+z*3,'#ff4a55');
          if(v>.82)L(X,Y,20,'#ff1342ba');
        });
      }
    }));
  }else{
    const pin=lens(1.52-.5*cE(e),.5+e*.08,.51,3);
    pin(.5,.51,()=>{
      g.globalCompositeOperation='multiply';
      for(let k=0;k<7;k++)veins(0,0,250,k,.4+.6*e,8);
      dust(230,(x,y,z)=>L((x-.5)*(190+e*189),(y-.5)*(86+e*118),14+z*38,'#be093239'));
    });
    S.mapPlate=({g,w,h})=>{
      const H=Math.max(h,w/1.77);
      g.drawImage(a.frames[3],-H*1.77,-H,3.54*H,2*H);
    };
    say('The Bloom has taken root.');
  }
});
