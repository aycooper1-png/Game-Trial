from lib import *
S=Film('thal')
@S.shot('thal_0',5.2,zmid=1.25)
def _(c):
    c.cam((.5,.52,1.06),(.505,.60,1.42),par=(.045,-.01),k=.2); c.shake=.05 if c.t<3.2 else 0; c.flow(.5,.18,1.5,.32,vx=.07,dep=(-1,.12),speed=.22); c.fog(.12,'#a9b8c6',.6,2.4,.14,y0=.7,y1=.35,seed=1); c.fog(.8,'#b9c8d6',.55,3.4,.26,y0=1.0,y1=.7,seed=2,morph=.3)
    for u,v in ((.42,.545),(.60,.54)): c.light(u,v,.13,'#ffe0a0',.8+.15*sin(c.T*9),mode=1); c.light(u,v,.12,'#ffd890',.16)
    c.warp(.505,.45,.05,.36,.0012*sin(c.T*38)*(c.t<3.2),0,dep=(.1,.6))
    r=rnd('snow',420); T=c.T; n=420; x,y,z=c.camv[:3]; hw=c.W/c.H/z*.6; hh=.6/z; o=np.ones(n,F); d=.25+1.1*r[:,2]; X=((r[:,0]+T*(.16+.3*r[:,2]))%1*2-1)*hw+x; Y=((r[:,1]+T*.07*(1+r[:,3])+.02*np.sin(T*2+r[:,4]*30))%1*2-1)*hh+y
    c.sp.append(np.stack([X,Y,d,.0009+.0022*r[:,5]**3*d,o,o,o,.25+.5*r[:,3],.018*d,o*.003,o*0,o*0],1))
knock=[.5,.75,1.0,1.75,1.97,2.19,2.41,2.63]+[3.4+i*.17 for i in range(8)]
@S.shot('thal_1',6.0,1.4,zmid=1.35)
def _(c):
    c.cam((.5,.5,1.05),(.492,.5,1.72),par=(.012,.01),k=.22,ease=.25); T=c.T; c.flow(.495,.5,.19,.19,swirl=.55,speed=.45,soft=.25); hit=0
    for i,k in enumerate(knock):                                  # each knock from below goes out through the ice as light
        q=c.t-k
        if 0<q<1.0: R=.16+q*.95; f=(1-q)**1.6; hit=max(hit,exp(-q*9)); c.light(.495,.5,1,'#7ff0ff',2.8*f,mode=2,ring=R,wid=.045); c.light(.495,.5,1,'#6fe8ff',.20*f,mode=4,ring=R,wid=.03)
    c.shake=.55*hit; c.light(.495,.5,.2,'#48e0ff',.45*hit+.12); c.sparks(.495,.5,110,'#dffaff',.7,T,life=3.4,vel=.13,grav=0,dep=1.2,rx=.16,key='bu',streak=0,size=.0026); c.dust(50,'#d8f8ff',.5,.0026,.004,-.02,wob=.02)
@S.shot('thal_2',5.4,1.5,zmid=2.0)
def _(c):
    z=1.05*(3.4/1.05)**c.e; c.cam((.5,.5,1.05),(.5,.5,3.3),par=(.006,.006),k=.5,ease=.45,roll=.35*c.e*c.e); c.flow(.5,.5,1.3,.8,rad=.42,swirl=.12,speed=.75,soft=.1); c.light(.5,.5,.35,'#04080c',0,mode=3); c.light(.5,.5,1,'#80e8ff',1.2,mode=2,ring=(c.t*.8)%1.1,wid=.12)
    c.light(.5,.5,.9,'#ffffff',.9*ss(3.6,5.2,c.t),mode=3); r=rnd('bub',120); q=(r[:,0]+c.t*.42)%1; A=r[:,1]*2*pi+.4*c.t; R=.03+q**2.2*.75/c.camv[2]*1.05; o=np.ones(120,F); c.sp.append(np.stack([.5*c.asp+np.cos(A)*R,.5+np.sin(A)*R,o*1.5,(.0008+.0042*q*q*r[:,2])/c.camv[2]*1.05,o*.75,o*.95,o,.75*q,np.cos(A)*.05*q/c.camv[2],np.sin(A)*.05*q/c.camv[2],o*0,o*0],1))
@S.shot('thal_3',11.2,1.8,zmid=1.25)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.62,1.42),(.5,.47,1.06),par=(.03,-.02),k=-.2,ease=.15); lit=ss(.4,4.2,t); c.light(.5,.5,2.2,'#ffffff',.93*(1-ss(0,3.6,t)),mode=3)
    c.flow(.5,.06,1.6,.24,vx=.03,vy=.01,speed=.6,lum=(.1,2),dep=(-1,.3)); c.warp(.5,.15,1.7,.4,0,0,0,0,wave=.010,ph=T*1.2)
    for i,(u,v) in enumerate(((.10,.50),(.22,.62),(.86,.42),(.76,.50),(.93,.72),(.03,.66))): c.light(u,v,.26,'#ffbc50',1.3*ss(.8+i*.45,2.4+i*.45,t)+.2*sin(T*1.4+i),mode=1)
    c.fog(.25,'#0f5478',.45,2,.03,y0=.9,y1=.2,seed=3); u=ss(1.6,7.2,t); s2=ss(8.0,10.6,t)
    X=(-.10+.12*u-.08*s2)*(1 if not c.tall else .55)+.012*sin(T*.7); Y=.10-.17*u+.05*s2+.016*sin(T*.9); size=(.07+.60*u)*(1 if not c.tall else .86); push=sin(T*2.1)
    c.layer('thal_subject',X,Y,size*(1+.02*push),-.32+.30*u+.03*sin(T*.6),.93,dim=.5+.42*u,tint='#c4d6ff',haze=min(1,1.02*(1-u)**.7+.08),hz='#0d4a6e',wave=(.030,10,2.6,.02,-.10,1.7),warps=[[.05,-.24,.34,.26,0,-.010*push,0,.05*push,0,0,0,0]])
    c.dust(170,'#a8e8ff',.6,.0018,.006,-.022,wob=.03); r=rnd('bb',26); T2=t; rows=[[.5*c.asp+X+(a-.5)*.3,.5+Y-((T2*.11*(1+b)+d)%1)*.6,.9,.002+.004*e*e,.8,.96,1,.45*u*sin(pi*((T2*.11*(1+b)+d)%1)),0,0,0,0] for a,b,d,e,f_,g in r]; c.puffs(rows)
