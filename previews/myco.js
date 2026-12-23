'use strict';
// The ripple around the fairy ring is the first utterance of a distributed mind.
cinema('myco','0 1 2 3',[4,3,5,5,4.3],(a,i,e,t,S)=>{
  const {g,w,h,alpha,lens,L,o,line,dust,sin,cos,box,say}=a;
  if(i===0){
    const pin=lens(1.1+.54*e,.51,.37+.29*cE(e));
    pin(.503,.66,()=>{
      L(0,0,180+sin(t*26)*24,'#ffb78481');
      dust(82,(x,y,z,b)=>{
        const q=c01(t*.48-x*.63);
        alpha(q*3,()=>{
          const X=78+q*y*151+14*sin(t*3+b*17),Y=-194+q*361;
          L(X,Y,9,'#c3a4ff');o(X,Y,1+z,1+z,'#fff');
        });
      });
    });
    say('Something came home with us.');
  }else if(i===1){
    const pin=lens(1.36-.35*cE(e),.5,.71);
    for(let j=0;j<44;j++){
      const b=j*.143;
      pin(.5+.388*cos(b),.616+.14*sin(b),()=>alpha(cE(t*2-j*.1),()=>L(0,0,44,'#efffff95')));
    }
  }else if(i===2){
    const pin=lens(1.63-.62*e,.5,.45);
    pin(.505,.414,()=>{
      g.globalCompositeOperation='lighter';
      // Keep forks attached to the growing tip, with a pulse passing down the trunk.
      function thread(x,y,b,n,u,r){
        for(let j=0;j<Math.min(u,n);j++){
          b+=sin(j*.93+r)*.22;
          const X=x+12*cos(b),Y=y+12*sin(b);
          line('#be9bff95',1.2+n*.02,x,y,X,Y);
          if(j===Math.floor(u))L(X,Y,29,'#8beaff');
          if(j%8===4 && n>9)thread(X,Y,b+sin(j*3)*.91,n*.39,u-j,r+5);
          x=X;y=Y;
        }
      }
      for(let j=0;j<24;j++){
        const b=j*.262;
        thread(339*cos(b),306*sin(b),b,48,Math.max(0,t*13-j*.53),j);
      }
    });
  }else{
    const pin=lens(i===3?2.32-1.31*cE(e):1.45+.18*e,.52,i===3?.87-.48*cE(e):.265,3);
    const times=[0,.51,1.1,1.79];
    const k=times.filter(v=>v<=t).length-1;
    const wave=i===3?e:Math.min(1,(t-times[k])*1.92);
    pin(.523,.273,()=>{
      g.globalCompositeOperation='lighter';
      for(let j=0;j<40;j++)L(564*wave*cos(j*.157),193*wave*sin(j*.157),65,'#a54eff47');
      L(0,0,215+145*wave,'#ff76df48');
    });
    dust(185,(x,y,z,b)=>{
      const X=(x*2-1)*w+22*sin(t+z*21),Y=((y+CUT.t*(.024+.074*z))%1*2-1)*h;
      o(X,Y,1+z*2,1+z*2,'#efffffc7');if(b<.2)L(X,Y,14,'#ba82ff');
    });
    if(i===4)say(['We','We ... are','We ... are ... here','We ... are ... here ... now.'][k]);
  }
});
