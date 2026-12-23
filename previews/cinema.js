'use strict';
// Only decode the requested film. Hold its clock until the camera can make every cut.
function cinema(id,names,lengths,direct,where) {
  let ready=false, failed=false;
  const frames=names.split(' ').map(name=>{
    const frame=new Image();
    if(id!=='lev'||(name!=='them'&&name!=='strike')) frame.src='previews/'+id+'/'+name+(['bell','subject'].includes(name)?'.webp':'.jpg');
    if(id==='lev' && (name==='them'||name==='strike')) frame.src='aliens/pics/lev_'+name+'.jpg';
    return frame;
  });
  Promise.all(frames.map(f=>f.decode?f.decode():new Promise((resolve,reject)=>{
    if(f.complete && f.naturalWidth)resolve();
    else { f.onload=resolve; f.onerror=reject; }
  }))).then(()=>{ready=true},()=>{failed=true});
  // Keep effects pinned to the photographed subject when the lens or screen changes.
  arrivalFilm(id,lengths,(a,i,e,t,S)=>{
    const {g,w,h,box,G,alpha}=a;
    box(-w,-h,w*2,h*2,'#030509');
    if(!ready){
      if(failed) {a.say('Preview unavailable. Please reload.');return}
      a.L(0,0,44,'#bcd9fd88');a.o(0,0,5,5,'#ffffff');return;
    }
    const tall=h>w;
    const frameH=Math.min(h,1.32*w),frameW=Math.min(w,frameH*2.2);
    // Frame coordinates are fractions of the source width and height.
    function lens(z=1,x=.5,y=.5,k=i,shake=0){
      const f=frames[k], ratio=f.naturalWidth/f.naturalHeight;
      const H=Math.max(2*frameH,2*frameW/ratio)*z,W=H*ratio;
      const X=Math.min(W-frameW,Math.max(frameW,x*W))+shake*Math.sin(t*83);
      const Y=Math.min(H-frameH,Math.max(frameH,y*H))+shake*Math.cos(t*67);
      g.drawImage(f,-X,-Y,W,H);
      return (u,v,fn)=>a.at(u*W-X,v*H-Y,H/1000,fn);
    }
    g.save();
    g.beginPath();g.rect(-frameW,-frameH,frameW*2,frameH*2);g.clip();
    direct({...a,lens,tall,frames},i,e,t,S);
    const vignette=g.createRadialGradient(0,0,frameH*.26,0,0,Math.hypot(frameW,frameH));
    vignette.addColorStop(0,'#02030900');vignette.addColorStop(1,'#00020a98');
    box(-w,-h,w*2,h*2,vignette);
    for(const d of [-1,1])box(-w,frameH*d,2*w,-frameH*d*(tall?.38:.27),G(0,frameH*d,0,frameH*d*(tall?.62:.73),tall?'#030509':'#030509a6','#03050900'));
    g.restore();
    if(a.words)a.style={size:Math.min(30,Math.max(19,cw/43)),weight:500,band:tall?0:.54,y:tall?.5+.38*frameH/h:.857,glow:'#000000',...a.style};
    if(i===0)alpha(1-cE(t*2),()=>box(-w,-h,2*w,2*h,'#030509'));
    if(i===lengths.length-1)a.end(e,.44/lengths[i]);
  },[],(i,e,t,S)=>{
    if(!ready&&!failed)CUT.t=0;
    if(failed && CUT.t>3)CUT.t=30;
    if(i===5){
      const v=where?where(S):CUT.v0;
      cutCam(v,v,0);
    }
  });
}
