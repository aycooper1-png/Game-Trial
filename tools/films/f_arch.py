from lib import *
S=Film('arch'); import glob; HAND=[f for f in glob.glob('/usr/share/texmf/fonts/opentype/public/tex-gyre/*chor*')+['/usr/share/fonts/truetype/google-fonts/Lora-Italic-Variable.ttf']][0]
@S.shot('arch_0',6.6,zmid=1.25)
def _(c):
    c.cam((.5,.46,1.24),(.5,.47,1.36),par=(.02,.012),k=.12,d0=.45); L_=['You will','read this','at dawn.','','You are','holding','a cup.'] if c.tall else ['You will read this at dawn.','','You are holding a cup.']
    def pre(img):
        o=img.copy(); h,w=o.shape[:2]; x0,x1,y0,y1=int(.21*w),int(.80*w),int(.08*h),int(.86*h); size=int(h*(.078 if c.tall else .088)); m,at,n=textmask(L_,HAND,size,int(size*1.12),x1-x0,y1-y0); a=m*np.clip((c.t-.7)*13-at,0,1)*.88; r=o[y0:y1,x0:x1].astype(F); ink=np.array([22,26,44],F); o[y0:y1,x0:x1]=(r+(ink*(r/255)-r)*a[...,None]).astype(np.uint8); return o
    c.pre=pre; g=ss(1,6,c.t); c.light(.25+.35*c.e,.1,1.1,'#ffc890',.20*g); c.light(.5,.4,1.2,'#ffb870',.20*g,mode=1); c.light(.95-.5*c.e,.55,.42,'#ffffff',.16,ry=1.2,mode=3); c.dust(70,'#ffe2b8',.6,.0018,.012,-.008,dep=(.8,1.4)); c.ex=.86
@S.shot('arch_1',5.0,1.4,zmid=1.35)
def _(c):
    c.cam((.44,.52,1.12),(.5,.45,1.4),par=(.045,.006),k=.16,d0=.45); c.flow(.45,.18,.16,.26,vy=-.10,vx=.012,dep=(-1,.45),speed=.55,soft=.6); c.fog(.5,'#ffe8c8',.32,5,.0,.10,y0=-1,y1=.44,contrast=.2,seed=2,morph=.3) if False else None
    r=rnd('stm',26); rows=[]
    for a,b,d,e,f,g in r: q=(c.T*.15+a)%1; rows.append([.475*c.asp+.05*(b-.5)+.05*q*sin(c.T*.8+d*9+q*5),.44-q*.36,.6,.025+.06*q,.95,.88,.78,.10*sin(pi*q)**1.2,0,0,2,e*90+q*1.2])
    c.puffs(rows); s_=ss(.4,4.6,c.t); c.light(.25+.35*s_,.22,.8,'#ffc070',.28*s_+.06); c.light(.55,.3,1.2,'#ffb860',.55*s_,mode=1); c.warp(.49,.465,.10,.03,0,0,0,0,wave=.003,ph=c.T*3); c.dust(110,'#ffdca0',.8,.0018,.012,-.010)
def pages(c,a,o):
    r=rnd('pg',34); rows=[]
@S.shot('arch_2',6.4,1.4,zmid=1.3)
def _(c):
    c.cam((.5,.62,1.06),(.5,.47,1.3),par=(.035,-.014),k=.22); T=c.T; c.flow(.5,.06,1.5,.2,vx=.04,dep=(-1,.1),speed=.2); g=ss(1.2,5.6,c.t); b=.85+.15*sin(T*5)*sin(T*3.1)
    c.light(.5,.45,.10+.34*g,'#3a90ff',.9*g*b); c.light(.5,.45,.55,'#5aa8ff',1.6*g*b,mode=1); c.light(.5,.88,.5,'#4a9cff',2.2*g*b,ry=.3,mode=1); c.light(.5,.45,1,'#7ab8ff',2.0*g,ry=.8,mode=2,ring=(T*.30)%1.1,wid=.10); c.flow(.5,.90,1.2,.14,vy=.01,vx=.006,speed=.6,dep=(.4,2))
    c.fog(.3,'#c8c0c8',.45,2.6,.05,y0=.78,y1=.48,seed=3); c.sparks(.5,.70,90,'#a8d4ff',.9*g,T,life=3.2,vel=.12,grav=-.06,dep=.5,rx=.35,key='pp',streak=0,size=.0020); c.dust(70,'#ffe8c8',.5,.0016,.015,-.01); c.warp(.05,.12,.4,.3,.006*sin(T*1.2),.003*sin(T*1.7),.01*sin(T)); c.light(.5,.45,.7,'#d8ecff',2.2*ss(5.0,6.4,c.t))
@S.shot('arch_3',8.4,1.4,zmid=1.35)
def _(c):
    c.cam((.503,.46,1.06),(.503,.38,1.62),par=(.035,.006),k=.2,ease=.25); T=c.T; w=1-ss(0,2.2,c.t); b=.8+.2*sin(T*2.3)+.10*sin(T*11); c.light(.503,.45,.7,'#d8ecff',2.2*w)
    c.warp(.503,.42,.16,.34,.004*sin(T*.9),-.007*sin(T*1.2),.02*sin(T*.7),.015*sin(T*1.2)); c.warp(.445,.47,.07,.13,-.006*sin(T*1.1),-.012*ss(3,5.5,c.t),0,0); c.warp(.56,.47,.07,.13,.006*sin(T*1.1),-.012*ss(3,5.5,c.t),0,0)
    c.light(.503,.42,.30,'#70b8ff',.28*b,ry=.42,mode=1); c.light(.503,.33,.12,'#a8d8ff',.16*b); c.light(.503,.42,.5,'#3a88ff',.12*b); c.flow(.503,.42,.11,.30,vy=-.05,lum=(.35,2),speed=.8); c.light(.503,.2,1,'#ffd890',2.4,ry=.30,mode=2,ring=.62+.05*sin(T),wid=.18); c.light(.503,.42,1,'#8ac4ff',.7,mode=2,ring=(T*.34)%1.1,wid=.10)
    c.flow(.5,.17,.75,.16,swirl=.10,lum=(.2,2),speed=.4); c.flow(.5,.90,1.2,.14,vy=.01,speed=.6,dep=(.4,2)); c.light(.503,.88,.4,'#4a9cff',1.4*b,ry=.25,mode=1); c.sparks(.503,.72,120,'#c0e0ff',.9,T,life=3.4,vel=.13,grav=-.07,dep=.6,rx=.3,key='pq',streak=0,size=.0021); c.dust(80,'#ffe8c0',.6,.0018,.012,-.012)
