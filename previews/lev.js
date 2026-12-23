'use strict';
// A registered starfield lets the predator appear without disturbing the station.
cinema('lev','0 1 them strike',[4,5,4,6,3.3],(a,i,e,t,S)=>{
  const {g,lens,tall,alpha,o,L,at,w,h,box,dust,sin,cos,tau,say}=a;
  if(!i){
    const pin=lens(1.23-e*.23,.51,.46);
    for(const x of [.387,.615])pin(x,.37,()=>alpha((1+cos(t*4))/2,()=>L(0,0,28,'#ff7335ba')));
    return;
  }
  const x=.779,y=.464;
  let z,X,Y;
  if(i===1){
    z=1.05+1.71*cE(e);X=.92-.194*cE(e);Y=.83-.54*cE(e);
  }else if(i===2){
    z=2.76-.62*e;X=.726;Y=.29+.019*e;
  }else if(i===3){
    const u=cE(e*1.6),v=cE((e-.61)/.58);
    z=2.14-1.14*u+v*.96;X=.726+(tall?.088:.017)*u;Y=.309+.189*u;
  }else{
    const v=cE(.39/.58);
    z=1+v*.96+e**2*28;X=cLerp(tall?.814:.743,x,cE(e*3));Y=cLerp(.498,y,cE(e*3));
  }
  let pin=lens(z,X,Y,1);
  if(i===1){
    pin(.5,.5,()=>{
      const front=e*2130-942;
      dust(520,(u,v,b,k)=>{
        const px=u*1510-755,py=v*992-496;
        const r=px-front+.49*py+63*sin(py*.021);
        if(r<0 && r> -360)L(px,py,101,'#0304185d');
        else o(px,py,k*1.7,k*1.7,'#effbffb8');
      });
    });
    if(t>.91)say('The stars are moving.');
    return;
  }
  if(i===2 || (i===3 && t<2.2)){
    // Only the brow becomes visible first. Leave the jaw hidden for the next cut.
    pin(.72,.29,()=>{
      g.save();g.beginPath();g.ellipse(0,0,381,35+(i===2?e:1)*17,-.46,0,tau);g.clip();
      g.globalAlpha=i===2?cE(t*.52):1;
      g.drawImage(a.frames[2],-1080,-290,1500,1000);g.restore();
    });
  }
  if(i>=3){
    // Reveal the jaw at the same coordinates as the eyes.
    alpha(cE(t*.46+(i===4?1:0)),()=>{pin=lens(z,X,Y,2)});
    alpha(i===4?1:cE((t-2.84)*.43),()=>{pin=lens(z,X,Y,3)});
  }
  if(i<4)for(const [j,[u,v]] of [[.663,.327],[.705,.295],[.754,.264],[.776,.253]].entries()){
    pin(u,v,()=>{
      const q=i===2?cE((t-.51-j*.46)*2):1;
      alpha(1-q,()=>o(0,0,16,9,'#0b0b17',.31));
      alpha(q,()=>{
        g.globalCompositeOperation='lighter';
        L(0,0,33,'#ff6d23a6');o(0,0,6,3.5,'#ffc568',.25);
      });
    });
  }
  if(i>=3)pin(x,y,()=>{
    const u=i===3?cE((t-1.2)*.37):1;
    alpha(u,()=>{
      for(let j=0;j<108;j++){
        const a0=j*2.4+CUT.t*(.42+j%4*.14),r=95+7*sin(j);
        o(cos(a0)*r,sin(a0)*r,2+j%6,.71,'#ffca7f9a',a0+1.57);
      }
      L(93*cos(CUT.t*.9),93*sin(CUT.t*.9),30,'#ffbe6792');
    });
  });
  if(i===4){
    alpha(cE((t-.54)*1.49),()=>box(-w,-h,w*2,h*2,'#000000'));
    if(t>.91)say('It smells metal.');
  }
});
