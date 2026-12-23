'use strict';
// Each film works in a central square of 1000 units. The scenery continues beyond it on both axes.
function arrivalFilm(id, lengths, paint, maps = [], camera = null) {
  const reel = CUT_SCENES[id] = lengths.map((d, i) => ({
    d, cover: !maps.includes(i),
    cam(e,t,S) {
      if (camera) camera(i,e,t,S);
    },
    draw(g,e,t,S) {
      g.save();
      const stage = arrivalStage(g,S);
      paint(stage,i,e,t,S);
      g.restore();
      if (stage.words) cutText(g,stage.words,stage.count,{y:.82,size:Math.min(30,Math.max(20,cw/36)),band:.82,...stage.style});
    }
  }));
  // A short dissolve followed by an unobstructed view, before handing back to the title.
  reel.push({d:1.2,cam(e,t,S) {
    if (camera) camera(5,e,t,S);
    else cutCam(CUT.v0,CUT.v0,1);
  },draw(g,e,t,S) {
    if (S.standIn) {
      g.save();
      const a=arrivalStage(g,S);
      if(id==='bloom') paint(a,5,e,t,S);
      else a.land(S.standIn===1?'#b3b5bd':'#ad6744','#141723','#050912');
      g.restore();
    }
    cutFade(g,1-cE(e*1.45));
  }});
}
// Drawing tools shared only by the preview links.
function arrivalStage(g,S) {
  const s=Math.min(cw,ch)/1000, w=cw/(2*s), h=ch/(2*s);
  const {oval:o,path:p,glow:L,grad:G}=shotInk(g);
  const {sin,cos,PI}=Math, tau=PI*2;
  g.translate(cw/2,ch/2);
  g.scale(s,s);
  g.lineJoin='round';
  g.lineCap='round';
  function at(x,y,z,fn,r=0,sy=z) {
    g.save(); g.translate(x,y); g.rotate(r); g.scale(z,sy); fn(); g.restore();
  }
  function alpha(a,fn) {
    if (a<=0) return;
    g.save(); g.globalAlpha*=c01(a); fn(); g.restore();
  }
  function box(x,y,a,b,c) { g.fillStyle=c; g.fillRect(x,y,a,b); }
  function sky(...cs) { box(-w,-h,2*w,2*h,G(0,-h,0,h,...cs)); }
  function line(c,b,...pts) {
    g.beginPath(); g.moveTo(pts[0],pts[1]);
    for (let i=2;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]);
    g.strokeStyle=c; g.lineWidth=b; g.stroke();
  }
  function stars() {
    g.save(); g.setTransform(dpr,0,0,dpr,0,0); cutSky(g); g.restore();
  }
  function dust(n,fn) {
    const points=cutRand(S,'air',640,r=>[r(),r(),r(),r()]);
    for (let j=0;j<n;j++) fn(...points[j],j);
  }
  function land(base,mid,top) {
    sky(top,mid,base);
    for (let j=0;j<4;j++) {
      const y=j*92-120;
      g.beginPath(); g.moveTo(-w,h);
      for(let x=-w;x<w+25;x+=22) g.lineTo(x,y+sin(x*.009+j*3)*55+sin(x*.02+j)*19+sin(x*2+j)*11);
      g.lineTo(w,h); g.fillStyle=G(0,y-85,0,h,base,mid,top); g.fill();
      box(-w,y+98,2*w,h,mid+'32');
    }
    dust(210,(x,y,z)=>o((x*2-1)*w,230+y*h,1+z*y*20,1+z*y*5,top+'78'));
  }
  function end(e,f=.12) { box(-w,-h,2*w,2*h,'rgba(0,0,0,'+cE(1-(1-e)/f)+')'); }
  function say(words,count=Infinity,style={}) { Object.assign(stage,{words,count,style}); }
  const stage={g,s,w,h,o,p,L,G,sin,cos,tau,at,alpha,box,sky,line,stars,dust,land,end,say};
  return stage;
}
