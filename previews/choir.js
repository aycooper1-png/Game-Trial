'use strict';
// One frequency drives the trace, the dust and the rings.
cinema('choir','0 1 2 3',[4,4,6,4,2.7],(a,i,e,t,S)=>{
  const {g,w,h,at,sin,cos,tau,lens,alpha,line,L,o,dust,say}=a;
  const phase=CUT.t*tau*.72;
  if(!i){
    lens(1+e*.11,.441,.37);
    const u=cE(e*1.46);
    g.beginPath();
    for(let x=-w;x<w;x+=3){
      const y=188+u*43*sin(x*.022-phase)+(1-u)*56*sin(35*x+phase)*cos(12*x-phase);
      g.lineTo(x,y);
    }
    g.shadowBlur=11;g.shadowColor='#22acff';g.lineWidth=2.3;g.strokeStyle='#adfaff';g.stroke();
    say('The static has a rhythm.');
  }else if(i===1){
    lens(1+e**3*3.14,.495,.436);
    dust(190,(x,y,z,b)=>{
      const r=(70+y*811)*(1+e*e*z),A=x*tau;
      if(r>238*(1+e**3*3.14))line('#ffefdf80',1,r*cos(A),r*sin(A),(r+e*b*93)*cos(A),(r+e*b*93)*sin(A));
    });
    alpha(cE((t-3.55)*2.3),()=>L(0,0,1500,'#ffd88a'));
  }else if(i<4){
    lens(1.03,.5,.47,2);
    const split=i===3?cE(t*.68):0,orbit=t*1.45;
    g.globalCompositeOperation='lighter';
    for(const d of [-1,1]){
      if(d===1&&!split)continue;
      const x=d*split*255*cos(orbit),y=d*split*127*sin(orbit)-78;
      at(x,y,(1-.45*split)*(i===2?.1+.9*cE(e*1.6):1),()=>{
        const pulse=sin(phase);
        L(0,0,193+pulse*32,'#673dbb7a');L(0,0,88,'#f39631');L(0,0,29,'#ffebca');
        for(let k=0;k<20;k++){
          g.beginPath();
          for(let j=0;j<=152;j++){
            const u=j/152,r=u*(393+pulse*28)+13*sin(35*u+k+phase);
            const b=d*(u*7.3+phase*.26)+k*1.572+sin(k+u*14+phase)*.19;
            g.lineTo(cos(b)*r,sin(b)*r*.71+27*u*sin(u*25+k));
          }
          g.lineWidth=k%4?1.3:2.3;g.strokeStyle=['#ffb65baf','#64abff84','#a87aff69','#5ce7ff70'][k%4];g.stroke();
        }
        dust(590,(u,v,z,b,j)=>{
          const r=u*404,beta=d*(u*7.3+phase*.26)+(j%4)*1.571+(v-.5)*.41;
          const X=cos(beta)*r,Y=sin(beta)*r*.71+z*31-16;
          o(X,Y,b*2.8,b*2.8,j%4?'#9cdaff':'#ffda85');
          if(b>.9)L(X,Y,17,'#6492ffac');
        });
      },-.29);
    }
    if(split)for(let j=0;j<4;j++){
      const r=(t*.72+j*.25)%1;
      alpha(split*(1-r),()=>o(0,-78,1110*r,690*r,null,-.24,'#ffeab2ab',2.4));
    }
  }else{
    lens(1.16-.16*e,.5,.46,3);
    for(let j=0;j<4;j++){
      const r=(e*1.3+j*.27)%1;
      alpha(sin(r*3.14),()=>o(-w*1.62,-49,r*w*3.3,r*w*3.3,null,0,'#ffcf89',4));
    }
    L((e*2-1)*w,0,310,'#ffbc564c');
    say('Something in the sun is singing.');
  }
});
