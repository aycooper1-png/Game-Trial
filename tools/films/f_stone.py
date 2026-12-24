from lib import *
S=Film('stone')
@S.shot('stone_orbit',5.2,zmid=1.2)
def _(c):
    x=.5 if not c.tall else .46; c.cam((x,.52,1.06),(x+.03,.47,1.3),par=(.02,0),k=.1)
    c.flow(.5,.95,1.4,.34,vx=.05,dep=(.3,2),speed=.25)
    # the stone comes in past the Moon, bends round it and falls behind the edge of the world
    mx,my=.47*c.asp,.345; n=150; rows=[]
    for j in range(n):
        q=c.e*1.16-j*.0021-.04
        if q<0 or q>1: continue
        p0,p1,p2,p3=np.array([mx-1.0,my-.30]),np.array([mx+.12,my-.34]),np.array([mx+.36,my-.02]),np.array([mx+.12,.80]); B=(1-q)**3*p0+3*(1-q)**2*q*p1+3*(1-q)*q*q*p2+q**3*p3
        k=(1-j/n)**2; f=1-ss(.93,1,q); rows.append([B[0],B[1],.2,.0022+.0035*k,1,.62+.3*k,.25+.55*k*k,(.55 if j else 1)*k*f,0,0,0,0])
        if j==0: rows+= [[B[0],B[1],.2,.02,1,.55,.2,.55*f,0,0,0,0],[B[0],B[1],.2,.0055,1,.95,.85,1*f,0,0,0,0]]
    if rows: c.puffs(rows)
@S.shot('stone_impact',5.4,1.1,zmid=1.35)
def _(c):
    hit=2.35; q=c.t-hit; c.shake=1.5*exp(-q*2.4) if q>0 else 0
    c.cam((.5,.47,1.1),(.505,.42,1.42),par=(.03,.01),k=.25,ease=.3)
    c.flow(.36,.16,.92,.26,vx=.05,dep=(-1,.25),speed=.2,lum=(-1,.4)); c.fog(.35,'#8f93ad',.5,2.2,.035,y0=.8,y1=.35,seed=1); c.fog(.62,'#6d6a80',.4,3,.05,y0=.85,y1=.5,seed=2)
    X,Y=.505*c.asp,.315
    if q<0:
        d=-q/hit; rows=[]
        for j in range(80):
            u=d+j*.0045; rows.append([X+.42*u,Y-.66*u,.12,(.011 if j==0 else .0065)*(1-j/84),1,.55+.4*(1-j/80),.22+.5*(1-j/80)**2,.9*(1-j/80)**1.5,0,0,0,0])
        rows.append([X+.42*d,Y-.66*d,.12,.05,1,.5,.18,.5,0,0,0,0]); c.puffs(rows); g=(1-d)**3; c.light(.505,.3,.9,'#ff9a50',.8*g,mode=1); c.light(.505,.32,.4,'#ff9a50',.35*g)
    else:
        c.light(.505,.32,1.6,'#ffd9a8',3.2*exp(-q*3.4)); c.light(.505,.33,.8,'#ff7a35',1.3*exp(-q*.9),mode=0,dep=(-1,.5)); c.light(.5,.45,1.7,'#ff9a5a',1.6*exp(-q*.9),mode=1)
        r=rnd('imp',150); rows=[]
        for j in range(150):
            a,b,d,e_,f_,g_=r[j]; k=exp(-q*1.3); g=1-exp(-q*(.55+.35*b))
            up=g*(.10+.42*b); wd=(.10+.30*b*b+.16*(b>.72))*(.45+g); sp=(a-.5)*2*wd*(.5+.5*d); R=.05+.12*g*(.55+d)
            hot=k*(1.15-b)+.10*(1-b); rows.append([X+sp,Y+.13-up,.015,R,.20+.85*hot,.19+.42*hot,.23+.08*hot,.5*ss(0,.25,q),0,0,2,e_*90+q*.16])
        # what the blow throws down the slopes: low, pale, following the ground
        r2=rnd('imp3',60)
        for j in range(60):
            a,b,d,e_,f_,g_=r2[j]; sp=(a-.5)*2*(1-exp(-q*.9))*(.35+.6*d); rows.append([X+sp,Y+.17+abs(sp)*.12+.03*b,.06,.03+.10*(1-exp(-q*.8))*(.5+d),.60,.52,.54,.3*ss(.05,.5,q),0,0,2,e_*90-q*.1])
        rows.sort(key=lambda v:v[1]); c.puffs(rows); c.light(.505,.40,.62,'#ffb878',2.2*exp(-q*1.5),dep=(-1,.045)); c.light(.505,.35,.3,'#ffe0b0',3*exp(-q*4)); c.sparks(.505,.35,110,'#ffb060',.9,q,life=2.2,vel=.42,grav=.34,dep=.02,spread=1.1,loop=False,streak=.04,key='imp2',size=.0012)
        w=ss(.5,2.6,q); c.fog(.2+.9*w,'#4a4149',.95*w,2.4,.1,.02,y0=.2,y1=-.5,contrast=.35,seed=3,soft=.3)
    c.dust(60,'#ffd9a8',.35,.0013,.02,-.005)
@S.shot('stone_hero',6.0,1.5,zmid=1.35)
def _(c):
    a,b=((.42,.45,1.3),(.80,.42,1.16)) if c.tall else ((.4,.46,1.42),(.55,.43,1.1)); c.cam(a,b,par=(.045,.008),k=-.14,d0=.6)
    br=sin(c.T*1.5); c.warp(.5,.42,.62,.4,0,-.006*br,0,.012*br,dep=(.2,2)); hd=ss(1.4,4.4,c.t); c.warp(.82,.42,.34,.34,.0,-.022*hd+.004*sin(c.T*1.1),-.10*hd,0,dep=(.2,2))
    c.warp(.66,.62,.16,.24,.006*sin(c.t*1.2),-.012*max(0,sin(c.t*1.5-1)),0,0,dep=(.2,2))
    for j,(x,y) in enumerate([(.322,.242),(.432,.166),(.524,.149),(.60,.17),(.671,.219),(.74,.24)]):
        k=ss(.5+j*.36,1.5+j*.36,c.t)*(.8+.2*sin(c.T*2.1-j*.8)); c.light(x,y,.17,'#2a8cff',3.0*k,mode=1,dep=(.15,2)); c.light(x,y,.12,'#2f90ff',.35*k)
    w=1-ss(.2,2.6,c.t); c.fog(1.3,'#4a4149',.95*w,2.4,.1,.02,y0=.2,y1=-.5,contrast=.35,seed=3,soft=.2)
    c.fog(.13,'#8d8799',.6,2.4,.05,y0=.9,y1=.3,seed=4); c.fog(.98,'#5d5866',.55,3.4,.12,y0=1.05,y1=.62,seed=5); c.dust(110,'#ffdcb0',.5,.0014,.03,-.008)
@S.shot('stone_mine',5.6,1.4,zmid=1.3)
def _(c):
    a,b=((.56,.62,1.3),(.55,.42,1.1)) if c.tall else ((.42,.62,1.42),(.54,.47,1.1)); c.cam(a,b,par=(.04,-.02),k=.2)
    fl=.8+.12*sin(c.T*7.3)+.08*sin(c.T*17); u=ss(.3,1.9,c.t); c.light(.575,.55,.62,'#ff7a28',1.5*u*fl,ry=.55,mode=1); c.light(.575,.72,.4,'#ff8a35',.35*u*fl,ry=.42); c.light(.568,.27,.16,'#ffb060',1.2*u*fl,mode=1)
    c.flow(.578,.62,.36,.42,vy=-.12,lum=(.3,2),speed=.8); c.fog(.7,'#c96a30',.45,3.6,.02,.09,y0=.95,y1=.2,seed=6,morph=.25); c.fog(1.0,'#2a2430',.5,2.6,.06,y0=1,y1=.55,seed=7)
    c.warp(.12,.42,.42,.4,0,-.007*sin(c.T*1.6),.03*sin(c.T*.9),.01*sin(c.T*1.6)); c.sparks(.578,.86,170,'#ffae50',.95*u,c.T,life=2.6,vel=.33,grav=-.06,dep=.75,rx=.18,spread=.35,key='emb'); c.dust(70,'#ffb060',.5,.0014,.015,-.05)
@S.shot('stone_eye',5.6,1.5,zmid=1.25)
def _(c):
    c.cam((.5,.42,1.04),(.5,.36,1.42),par=(.012,-.012),k=.22,d0=.55,ease=.25)
    c.warp(.5,.5,.85,.75,0,-.005*sin(c.T*1.5),0,.012*sin(c.T*1.5)); w=ss(.8,1.8,c.t)
    bl=ss(2.75,2.95,c.t)-ss(3.08,3.55,c.t)
    for x in (.381,.621): c.light(x,.297,.095,'#38aaff',(2.6*w*(.85+.15*sin(c.T*2)))*(1-bl)+.0,ry=.06,mode=1); c.light(x,.297,.11,'#2f9aff',.55*w*(1-bl)); c.light(x,.297,.075,'#ffffff',.97*bl+.55*(1-w),ry=.045,mode=3)
    c.fog(.35,'#8d8799',.5,2.4,.05,y0=.9,y1=.1,seed=4); c.fog(1.1,'#4d4754',.5,3,.09,y0=1.05,y1=.68,seed=8); c.dust(100,'#ffdcb0',.5,.0015,.02,-.012)
