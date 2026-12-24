from lib import *
S=Film('rem'); MONO='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def screen(c,lines,start,cps,col,red=0,off=0):                   # the words are on the monitor itself, so they move with it
    def f(img):
        o=img.copy(); h,w=o.shape[:2]; x0,x1,y0,y1=int(.15*w),int(.87*w),int(.13*h),int(.83*h); H,W=y1-y0,x1-x0; size=int(h*(.052 if c.tall else .060)); m,at,n=textmask(lines,MONO,size,int(size*1.7),W,H)
        q=(c.t-start)*cps; a=m*np.clip(q-at,0,1); cur=((c.T*1.6)%1<.55)*((at>q)&(at<q+.62)&(np.abs((np.arange(H)[:,None]-H/2)%(size*1.7)-0)>-1)) if 0<q<n+40 else 0
        fl=(.9+.07*sin(c.T*47)+.05*sin(c.T*9))*(1-off); yy=np.arange(H)[:,None]; sc=.82+.18*np.sin(yy*pi*2/(h/190.)); roll=.06*np.exp(-((yy/H-(c.T*.23)%1.3)/.05)**2); base=.045+roll
        glow=cv2.GaussianBlur(cv2.resize(a.astype(F),(W//4,H//4)),(0,0),h/260.); glow=cv2.resize(glow,(W,H)); g=((a*1.0+glow*.75)*sc+base)*fl; k=np.array(hexc(col)[::-1],F)*255; r=o[y0:y1,x0:x1].astype(F); edge=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/(.04*W),0,1)[None]*np.clip(np.minimum(yy,H-1-yy)/(.05*H),0,1)
        o[y0:y1,x0:x1]=np.clip(r+(g*edge)[...,None]*k,0,255).astype(np.uint8); return o
    return f
@S.shot('rem_0',5.0,zmid=1.2)
def _(c):
    c.cam((.5,.48,1.04),(.505,.48,1.2),par=(.02,.01),k=.16); c.pre=screen(c,['I have been','talking','to someone.'] if c.tall else ['I have been talking','to someone.'],1.0,17,'#5cffae'); fl=.9+.07*sin(c.T*47)
    c.light(.51,.47,.95,'#40ff9a',.10*fl,ry=.6); c.light(.51,.5,1.2,'#50ffa0',.5*fl,mode=1); c.dust(40,'#a0ffd0',.35,.0014,.008,-.004,dep=(.9,1.4))
@S.shot('rem_1',5.6,1.4,zmid=1.4)
def _(c):
    c.cam((.5,.5,1.05),(.505,.52,1.9),par=(.02,-.02),k=.34,ease=.25); c.dust(40,'#ffffff',.25,.0012,.01,-.004,dep=(.8,1.3)); g=ss(2.6,5,c.t); c.light(.497,.535,.05,'#ff2a20',.55*g*(.6+.4*sin(c.T*5))); c.puffs([[.497*c.asp,.535,2,.0028,1,.25,.18,g*(.7+.3*sin(c.T*5)),0,0,0,0]])
@S.shot('rem_2',6.2,1.5,zmid=1.35)
def _(c):
    c.cam((.55,.62,1.1),(.47,.34,1.5),par=(.05,-.02),k=.28,d0=.4,ease=.2); st=lambda k:max(0,sin(c.T*1.9+k))
    c.warp(.53,.27,.34,.28,.006*sin(c.T*.95),-.008*abs(sin(c.T*1.9)),.02*sin(c.T*.95),dep=(.15,2))
    for i,(u,v,r) in enumerate(((.10,.72,.22),(.27,.72,.13),(.40,.74,.10),(.52,.76,.10),(.63,.74,.10),(.72,.70,.13),(.93,.70,.22))): c.warp(u,v,r,.34,(.014 if i%2 else -.010)*st(i*1.7),-.020*st(i*1.7),0,0,dep=(.12,.62))
    g=ss(2.8,4.4,c.t); c.light(.40,.29,.10,'#ff2018',3*g,mode=1); c.light(.401,.291,.12,'#ff1a10',.6*g*(.85+.15*sin(c.T*6))); c.puffs([[.401*c.asp,.291,2,.007,1,.3,.2,g,0,0,0,0]]); c.light(.6,.12,.5,'#5a9aff',.35,mode=1)
    c.sparks(.5,.9,60,'#c8c8d0',.4,c.T,life=2.8,vel=.09,grav=.02,dep=.7,rx=.75,key='md',kind=1,streak=0)
EYES=[(.165,.174,.045),(.25,.299,.075),(.288,.532,.085),(.385,.365,.05),(.396,.56,.045)]
@S.shot('rem_3',5.8,1.4,zmid=1.3)
def _(c):
    c.cam((.5,.43,1.05),(.5,.43,1.7),par=(.008,.008),k=.26,ease=.35); f=.93+.07*sin(c.T*23)
    for d in (-1,1):
        for j,(x,y,r) in enumerate(EYES):
            u=ss(1.2+j*.42+(d+1)*.1,1.45+j*.42+(d+1)*.1,c.t)*f; X=.5+x*d*.92; c.light(X,y,r*1.5,'#ffffff',.93*(1-u),mode=3); c.light(X,y,r*1.4,'#ff2a20',1.6*u,mode=1); c.light(X,y,r*2.0,'#ff1810',.26*u)
    u=ss(.2,1.3,c.t)*f; c.light(.5,.424,.44,'#ffffff',.85*(1-u),mode=3); c.light(.5,.424,.36,'#ff3828',1.1*u,mode=1); c.light(.5,.424,.55,'#ff1a10',.20*u); ir=ss(3.4,4.6,c.t); c.warp(.5,.424,.2,.2,.004*sin(c.T*.8),0,.25*sin(c.T*.35),-.25*ir); c.dust(60,'#ff8a80',.4,.0014,.008,-.008)
@S.shot('rem_0',5.0,1.2,zmid=1.2)
def _(c):
    off=ss(4.0,4.35,c.t); c.cam((.505,.48,1.2),(.5,.48,1.08),par=(.02,.01),k=.12); c.pre=screen(c,['It says','we are','family.'] if c.tall else ['It says we are family.'],.9,13,'#ff4a48',off=off); fl=(.9+.07*sin(c.T*47))*(1-off); c.light(.51,.47,.95,'#ff3030',.12*fl,ry=.6); c.light(.51,.5,1.2,'#ff5a50',.9*fl,mode=1)
