import numpy as np,cv2,ctypes,subprocess,sys,os
from math import sin,cos,pi,exp,log,sqrt,floor
L=ctypes.CDLL('./cam.so'); F=np.float32; P=lambda a:a.ctypes.data_as(ctypes.c_void_p); cf=ctypes.c_float; ci=ctypes.c_int
rs=np.random.RandomState(5); NZ=rs.rand(512,512).astype(F)
def ss(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def mix(a,b,e): return a+(b-a)*e
def hexc(s): return [int(s[i:i+2],16)/255 for i in (1,3,5)]
RND={}
def rnd(key,n,m=6):
    k=(key,n,m)
    if k not in RND: RND[k]=np.random.RandomState(abs(hash_(key))%2**31).rand(n,m).astype(F)
    return RND[k]
def hash_(s):
    h=7
    for ch in str(s): h=(h*131+ord(ch))%2147483647
    return h
PICS={}
def pic(name,scale):
    k=(name,scale)
    if k not in PICS:
        a=cv2.imread(f'up/{name}.png',cv2.IMREAD_UNCHANGED); d=cv2.imread(f'depth/{name}.png',0)
        h=int(round(scale)); w=int(round(a.shape[1]*h/a.shape[0])); it=cv2.INTER_AREA if h<a.shape[0] else cv2.INTER_CUBIC
        a=np.ascontiguousarray(cv2.resize(a,(w,h),interpolation=it))
        d=np.ascontiguousarray(cv2.resize(d,(w,h),interpolation=cv2.INTER_LINEAR)) if d is not None else None
        PICS[k]=(a,d)
    return PICS[k]
class C:                                                         # one moment of one shot
    def __init__(s,W,H,name,e,t,T,dur,zmid=1.25):
        s.W,s.H,s.name,s.e,s.t,s.T,s.dur=W,H,name,e,t,T,dur; s.tall=H>W; s.q=min(1302,round(H*zmid*1.05/40)*40)
        s.img,s.dep=pic(name,s.q); s.h,s.w=s.img.shape[:2]; s.asp=s.w/s.h
        s.wa=[];s.fl=[];s.li=[];s.fo=[];s.sp=[];s.after=[]; s.camv=[s.asp/2,.5,1,0,0,0,.4,0]; s.ex=1; s.shake=0; s.bloom=.35; s.pre=None
    def cam(s,a,b,par=(0,0),k=.12,d0=.4,ease=0,roll=0,sway=1):   # a, b: x y zoom at the start and the end
        e=mix(s.e,ss(0,1,s.e),ease); z=a[2]*(b[2]/a[2])**e; r=(1/z-1/a[2])/(1/b[2]-1/a[2]) if abs(b[2]-a[2])>.02 else e
        x=mix(a[0],b[0],r)*s.asp; y=mix(a[1],b[1],r); T=s.T
        px=par[0]*(e-.5)*2+.006*sway*sin(T*.63+1); py=par[1]*(e-.5)*2+.004*sway*sin(T*.81)
        x+=.004*sway*sin(T*.47)+s.shake*.012*sin(T*61)*cos(T*17); y+=.003*sway*sin(T*.71+2)+s.shake*.012*cos(T*53)
        hw=s.W/s.H/2/z+abs(px)*.6; hh=.5/z+abs(py)*.6; x=min(s.asp-hw,max(hw,x)) if hw*2<s.asp else s.asp/2; y=min(1-hh,max(hh,y)) if hh<.5 else .5
        s.camv=[x,y,z,px,py,k*(e-.5)*2,d0,roll+.0015*sway*sin(T*.5)]
    def x(s,u): return u*s.asp
    def flow(s,u,v,rx,ry,vx=0,vy=0,rad=0,swirl=0,lum=(-1,2),dep=(-1,2),speed=.5,soft=.4,inv=0): s.fl.append([u*s.asp,v,rx,ry,vx,vy,rad,swirl,lum[0],lum[1],dep[0],dep[1],speed,soft,inv,0])
    def warp(s,u,v,rx,ry,dx=0,dy=0,rot=0,sc=0,dep=(-1,2),wave=0,ph=0): s.wa.append([u*s.asp,v,rx,ry,dx,dy,rot,sc,dep[0],dep[1],wave,ph])
    def light(s,u,v,r,col,a,ry=None,mode=0,ring=0,wid=.1,dep=(-1,2)):
        c=hexc(col); s.li.append([u*s.asp,v,r,ry or r,c[0]*a,c[1]*a,c[2]*a,mode,ring,wid,dep[0],dep[1]])
    def fog(s,dep,col,a,scale=3,vx=.05,vy=0,y0=2,y1=3,contrast=.3,soft=.12,seed=0,morph=.12):   # full strength above y0, none below y1 (or the other way)
        c=hexc(col); T=s.T; s.fo.append([dep,soft,c[0],c[1],c[2],a,scale,-T*vx*scale*3,-T*vy*scale*3,y0,y1,contrast,seed*37.7,T*morph])
    def dust(s,n,col,a,size=.0016,vx=.01,vy=-.01,key='dust',dep=(.35,1.25),kind=0,wob=.012,streak=0):
        r=rnd(key,n); T=s.T; x,y,z=s.camv[:3]; hw=s.W/s.H/z*.62+.06; hh=.62/z+.05; d=dep[0]+(dep[1]-dep[0])*r[:,2]; par=.5+d
        X=((r[:,0]+T*vx*par/(2*hw))%1*2-1)*hw+x+wob*np.sin(T*(.5+r[:,3])+r[:,4]*40); Y=((r[:,1]+T*vy*par/(2*hh))%1*2-1)*hh+y+wob*np.cos(T*(.4+r[:,4])+r[:,3]*40)
        tw=.55+.45*np.sin(T*(1+2*r[:,3])+r[:,5]*40); c=hexc(col); o=np.ones(n,F)
        s.sp.append(np.stack([X,Y,d,size*(.4+r[:,5]**2*1.6)*par,o*c[0],o*c[1],o*c[2],a*tw*(.3+.7*r[:,4]),o*vx*streak,o*vy*streak,o*kind,o*0],1))
    def sparks(s,u,v,n,col,a,t,life=1.2,vel=.3,up=.4,grav=.3,size=.0016,dep=1,key='sp',spread=pi,ang=-pi/2,loop=True,rx=0,streak=.03,kind=0):
        r=rnd(key,n); q=((t/life+r[:,0])%1 if loop else np.clip(t/life/(.4+.6*r[:,0]),0,1)); tt=q*life; A=ang+(r[:,1]-.5)*2*spread; V=vel*(.25+.75*r[:,2])
        X=u*s.asp+(r[:,3]-.5)*2*rx+np.cos(A)*V*tt+.02*np.sin(tt*5+r[:,4]*40); Y=v+np.sin(A)*V*tt-up*0*tt+grav*tt*tt*.5; c=hexc(col); o=np.ones(n,F)
        al=a*np.clip(q*12,0,1)*(1-q)**1.2*(.4+.6*r[:,5]); vx=np.cos(A)*V; vy=np.sin(A)*V+grav*tt
        s.sp.append(np.stack([X,Y,o*dep,size*(.5+r[:,4]),o*c[0],o*c[1],o*c[2],al,vx*streak,vy*streak,o*kind,o*0],1))
    def puffs(s,rows): s.sp.append(np.array(rows,F).reshape(-1,12))
    def draw(s,extra=None):
        W,H=s.W,s.H; out=np.empty((H,W,3),np.uint8); od=np.empty((H,W),F); A=lambda l,m:np.array(l,F).reshape(-1,m)
        img=s.pre(s.img) if s.pre else s.img; cv=np.array(s.camv,F); wa,fl,li,fo=A(s.wa,12),A(s.fl,16),A(s.li,12),A(s.fo,14)
        L.warp(P(img),s.w,s.h,P(s.dep),P(out),P(od),W,H,P(cv),P(wa),len(wa),P(fl),len(fl),P(li),len(li),P(fo),len(fo),P(NZ),cf(s.T))
        for f in s.after: f(out,od)
        if s.sp: p=np.ascontiguousarray(np.concatenate(s.sp).astype(F)); L.specks(P(out),P(od),W,H,P(cv),P(p),len(p),P(NZ))
        if s.ex!=1: out=cv2.convertScaleAbs(out,alpha=max(0,s.ex))
        return out
    def layer(s,name,x,y,size,rot,dep,dim=1,tint='#ffffff',haze=0,hz='#000000',wave=(0,0,0,0,0,1),warps=()):
        S,_=pic(name,1000); S=S if S.shape[2]==4 else cv2.cvtColor(S,cv2.COLOR_BGR2BGRA); m=np.array([x,y,size,rot,dim,*hexc(tint),haze,*hexc(hz),dep],F); wa=np.array(list(warps),F).reshape(-1,12); wv=np.array(wave,F)
        s.after.append(lambda o,d:L.layer(P(S),S.shape[1],S.shape[0],P(o),P(d),s.W,s.H,P(m),P(wa),len(wa),P(wv),cf(s.T)))
    def choir(s,x,y,size,tilt,opened,tight,bright,turn):
        m=np.array([x,y,size,tilt,opened,tight,bright,turn],F); s.after.append(lambda o,d:L.choir(P(o),s.W,s.H,P(m),P(NZ),cf(s.T)))
def bloom(o,a):
    if a<=0: return o
    s=cv2.resize(o,(o.shape[1]//4,o.shape[0]//4),interpolation=cv2.INTER_AREA); s=cv2.LUT(s,np.clip((np.arange(256)-120)*1.5,0,255).astype(np.uint8))
    s=cv2.addWeighted(cv2.GaussianBlur(s,(0,0),5),.6,cv2.GaussianBlur(s,(0,0),20),.7,0); s=cv2.resize(s,(o.shape[1],o.shape[0]),interpolation=cv2.INTER_LINEAR); s=cv2.convertScaleAbs(s,alpha=a)
    return 255-cv2.multiply(255-o,255-s,scale=1/255.)
SQ=(np.arange(256,dtype=np.uint16)**2).astype(np.uint16); RT=np.sqrt(np.arange(65536)).round().clip(0,255).astype(np.uint8)
def dissolve(a,b,w): return RT[cv2.addWeighted(SQ[a],1-w,SQ[b],w,0)]      # mixed as light mixes, so the blend doesn't turn grey
FILMS={}
class Film:
    def __init__(s,id): s.id=id; s.shots=[]; FILMS[id]=s
    def shot(s,name,dur,over=0,zmid=1.25):                       # over: seconds it shares with the shot before
        def d(f): t0=(s.shots[-1][3]+s.shots[-1][1]-over) if s.shots else 0; s.shots.append((name,dur,over,t0,f,zmid)); return f
        return d
    @property
    def dur(s): return s.shots[-1][3]+s.shots[-1][1]
    def frame(s,T,W,H,n=0):
        o=None
        for name,dur,over,t0,f,zm in s.shots:
            t=T-t0
            if t<0 or t>=dur+1e-6: continue
            c=C(W,H,name,t/dur,t,T,dur,zm); f(c); im=bloom(c.draw(),c.bloom)
            if o is None: o=im
            else:
                w=ss(0,over,t); o=dissolve(o,im,w)
        end=1-ss(s.dur-1.1,s.dur-.05,T); o=np.ascontiguousarray(o); L.grade(P(o),W,H,cf(ss(0,.9,T)*end),cf(.5),cf(.16 if H>W else 0),n+1); return o
SIZES={'wide':(1280,720),'tall':(720,960)}
def sheet(id,cols=6,rows=4,half=True):
    fm=FILMS[id]; k=cols*rows; out=[]
    for kind in ('wide','tall'):
        W,H=SIZES[kind]; W,H=(W//2,H//2) if half else (W,H); tw=300 if kind=='wide' else 150; ims=[]
        for i in range(k):
            T=(i+.5)/k*fm.dur; a=fm.frame(T,W,H,i); a=cv2.resize(a,(tw,round(tw*H/W)),interpolation=cv2.INTER_AREA); cv2.putText(a,f'{T:.1f}',(4,12),0,.38,(255,255,255),1,cv2.LINE_AA); ims.append(a)
        c=cols if kind=='wide' else cols*2; out.append(np.vstack([np.hstack(ims[r*c:r*c+c]) for r in range(k//c)]))
    cv2.imwrite(f'/tmp/s_{id}.jpg',np.vstack(out),[1,88])
def render(id,kind,crf=27,fps=30):
    fm=FILMS[id]; W,H=SIZES[kind]; os.makedirs('out',exist_ok=True); n=int(fm.dur*fps)
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-c:v','libx264','-preset','slow','-crf',str(crf),'-maxrate','3500k','-bufsize','6000k','-pix_fmt','yuv420p','-profile:v','high','-level','4.0','-g','60','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','-an',f'out/{id}_{kind}.mp4'],stdin=subprocess.PIPE)
    for i in range(n): p.stdin.write(cv2.cvtColor(fm.frame(i/fps,W,H,i),cv2.COLOR_BGR2RGB).tobytes())
    p.stdin.close(); p.wait(); return n

from PIL import Image,ImageDraw,ImageFont
TX={}
def textmask(lines,font,size,gap,w,h):                           # white writing on black, plus where each letter sits, for revealing it
    k=(tuple(lines),font,size,w,h)
    if k not in TX:
        im=Image.new('L',(w,h),0); d=ImageDraw.Draw(im); f=ImageFont.truetype(font,size); o=np.full((h,w),9e9,F); n=0; H=gap*len(lines); 
        for i,l in enumerate(lines):
            x=(w-d.textlength(l,f))/2; y=(h-H)/2+i*gap; d.text((x,y),l,255,f); W=d.textlength(l,f); m=len(l); xs=(np.arange(w)-x)/max(1,W)*m; y0,y1=int(max(0,y+gap*.08)),int(min(h,y+gap*1.08)); o[y0:y1]=n+xs[None]; n+=m+3
        TX[k]=(np.array(im,F)/255,o,n)
    return TX[k]
