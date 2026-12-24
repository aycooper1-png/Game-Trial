# Draws harsh/twilight.jpg: a tidally locked world, day side left, night side right, the settled strip between. Run: python3 tools/films/twilight.py
import numpy as np,cv2
W,H=1200,750; S=2; w,h=W*S,H*S; R=np.random.RandomState(11)
def noise(P,f,o,seed):                                            # soft noise on the ball itself, so nothing stretches at the edge
    r=np.random.RandomState(seed); s=0; a=.5
    G=r.rand(32,32,32).astype(np.float32)
    for k in range(o):
        q=P*f+k*7.3+40; i=np.floor(q).astype(int); u=q-i; u=u*u*(3-2*u); c=0
        for dx in (0,1):
            for dy in (0,1):
                for dz in (0,1): c=c+G[(i[...,0]+dx)%32,(i[...,1]+dy)%32,(i[...,2]+dz)%32]*np.where(dx,u[...,0],1-u[...,0])*np.where(dy,u[...,1],1-u[...,1])*np.where(dz,u[...,2],1-u[...,2])
        s=s+a*c; a*=.52; f*=2.03
    return s
Y,X=np.mgrid[0:h,0:w].astype(np.float32); x=(X-w*.5)/(h*.43); y=(Y-h*.5)/(h*.43); r2=x*x+y*y; ball=r2<1; z=np.sqrt(np.clip(1-r2,0,1)); P=np.stack([x,y,z],-1)
n=noise(P,2.6,7,1); m=noise(P,6,6,2); cr=noise(P,4.2,6,3); t=x+.10*(n-.5)*2                    # t: where between day (-1) and night (+1)
def ss(a,b,v): v=np.clip((v-a)/(b-a),0,1); return v*v*(3-2*v)
def C(*c): return np.array(c,np.float32)
def mx(a,b,k): return a+(b-a)*k[...,None]
rock=mx(C(.30,.13,.07),C(.62,.33,.16),ss(.35,.65,m)); lava=np.exp(-((cr-.5)/.020)**2)*ss(-.35,-.8,t); sand=mx(C(.62,.42,.24),C(.80,.60,.38),ss(.35,.65,m))
land=mx(C(.22,.34,.16),C(.42,.44,.22),ss(.4,.6,m)); land=mx(land,C(.06,.20,.30)*np.ones(3,np.float32),ss(.54,.58,n)); ice=mx(C(.55,.66,.80),C(.90,.95,1.),ss(.3,.65,m)); crack=np.exp(-((cr-.5)/.012)**2); ice=mx(ice,C(.25,.42,.62),crack*.6)
col=mx(rock,sand,ss(-.62,-.22,t)); col=mx(col,land,ss(-.17,-.09,t)); col=mx(col,ice,ss(.09,.19,t))
L=np.clip(-x*.86+z*.36+.10,0,1)**.8; L=np.maximum(L,.10+.13*ss(.95,.1,x)); warm=mx(C(1.12,.86,.62),C(.55,.72,1.05),ss(-.2,.35,x)); col=col*L[...,None]*warm*1.25
col+=lava[...,None]*C(1.5,.48,.08)
strip=np.exp(-(t/.085)**2); col+=strip[...,None]*C(.05,.09,.04)
im=np.zeros((h,w,3),np.float32); s=R.rand(1500,3)
for a,b,c in s: cv2.circle(im,(int(a*w),int(b*h)),1 if c<.93 else 2,(float(.25+.7*c),)*3,-1,cv2.LINE_AA)
d=np.sqrt(r2); halo=np.exp(-np.clip(d-1,0,9)*16)*(d>=.995); im+=halo[...,None]*mx(C(1.1,.55,.25),C(.25,.5,1.),ss(-.6,.5,x))*.55
edge=np.clip((1-d)*h*.43/1.6,0,1); rim=(1-z)**3*.55; col+=rim[...,None]*mx(C(1.1,.6,.3),C(.3,.55,1.),ss(-.6,.5,x)); im=mx(im,col,edge)
glow=np.zeros((h,w,3),np.float32)                                  # towns along the line, and the red star's light from the left
for k in range(120):
    yy=R.uniform(-.93,.93); xx=R.normal(0,.030)
    if xx*xx+yy*yy<.95: cv2.circle(glow,(int(w*.5+xx*h*.43),int(h*.5+yy*h*.43)),R.choice([1,2,2,3]),(1.,.74,.36),-1,cv2.LINE_AA)
im+=glow*1.1+cv2.GaussianBlur(glow,(0,0),7)*2.2+cv2.GaussianBlur(glow,(0,0),26)*2
sun=np.exp(-((X/w+.03)**2*7+((Y/h-.5)*.62)**2*7)); im+=sun[...,None]*C(1.0,.30,.12)*.75
im=1-np.exp(-np.clip(im,0,None)*1.35); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA); cv2.imwrite('harsh/twilight.jpg',(np.clip(im,0,1)**.88*255).astype(np.uint8)[...,::-1],[1,88])
