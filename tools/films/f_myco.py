from lib import *
S=Film('myco')
@S.shot('myco_0',5.6,zmid=1.25)
def _(c):
    c.cam((.5,.40,1.08),(.503,.60,1.5),par=(.012,.02),k=.24); fl=.85+.15*sin(c.T*31)*sin(c.T*19); land=ss(3.2,4.6,c.t)
    c.warp(.503,.34,.12,.62,0,-.05*(1-ss(0,3.6,c.t)),dep=(.2,2)); c.light(.503,.66,.22,'#ffb070',1.4*fl*(1-land),mode=1); c.light(.503,.70,.30,'#ff9a60',.40*fl*(1-land)); c.light(.5,.86,.9,'#ff9a70',.9*fl*(1-land),ry=.3,mode=1)
    c.flow(.3,.72,.6,.2,vx=-.12,dep=(.05,2),speed=.8); c.flow(.7,.72,.6,.2,vx=.12,dep=(.05,2),speed=.8); c.flow(.5,.2,1.3,.3,vx=.03,dep=(-1,.1),speed=.2); c.fog(.35,'#c08aa8',.55,2.6,.05,y0=.82,y1=.5,seed=1); c.fog(.75,'#7a5a80',.35,3,.07,y0=1,y1=.7,seed=2)
    r=rnd('spf',70); T=c.t; rows=[[c.asp*.503+(a-.5)*.09+sin(T*1.1+d*20)*.02+(a-.5)*.1*T*.4,.45+b*.12+((T*.055*(.6+e)+d)%1)*.33,.4,.0014+.001*f,.86,.74,1,.95*ss(1.5,3,T)*sin(pi*((T*.055*(.6+e)+d)%1)),0,0,0,0] for a,b,d,e,f,g in r]; c.puffs(rows)
@S.shot('myco_1',5.4,1.4,zmid=1.3)
def _(c):
    c.cam((.5,.72,1.55),(.5,.56,1.08),par=(.035,-.012),k=-.18,d0=.5)
    for i in range(4): c.warp((.03,.12,.88,.98)[i],.62,.18,.5,.012*sin(c.T*1.4+i),0,.03*sin(c.T*1.4+i),dep=(.45,2))
    r=c.t*.32; c.light(.5,.615,1,'#cfe6ff',2.2,ry=.40,mode=2,ring=(c.t*.42)%1.0,wid=.13); c.light(.5,.62,.85,'#dff0ff',1.1*ss(.2,2.5,c.t),ry=.3,mode=1)
    c.flow(.5,.2,1.4,.4,vx=.03,dep=(-1,.2),speed=.25); c.fog(.28,'#c9d6d8',.5,2.2,.05,y0=.62,y1=.25,seed=3); c.dust(130,'#e8f4ff',.8,.0016,.01,-.022,wob=.03); c.sparks(.5,.62,60,'#dff2ff',.9*ss(1,2.5,c.t),c.T,life=3.4,vel=.07,grav=-.05,dep=.8,rx=.62,spread=.5,key='rg',size=.0022,streak=0)
@S.shot('myco_2',5.8,1.3,zmid=1.35)
def _(c):
    c.cam((.505,.5,1.7),(.5,.48,1.05),par=(.01,.008),k=-.07,roll=.10*(c.e-.5)); q=c.t
    for k in range(3):                                            # the glow runs inward along the threads already in the picture
        R=1.05*(1-((q*.30+k/3)%1)); c.light(.505,.45,1,'#8fb4ff',5.0*ss(0,.25,1.05-R)*ss(0,.12,R),mode=2,ring=R,wid=.085)
        c.light(.505,.45,1,'#9a7aff',.16*ss(0,.25,1.05-R)*ss(0,.2,R),mode=4,ring=R,wid=.10)
    c.light(.505,.42,.4,'#b48aff',.22*ss(1.5,4.8,q)); c.light(.505,.42,.34,'#c8a8ff',1.2*ss(2,4.5,q),mode=1); c.fog(1.1,'#8a90b8',.14,1.8,.05,y0=-1,y1=-2,contrast=.2,seed=4); c.dust(110,'#c8b8ff',.8,.0020,.01,-.01,wob=.03)
@S.shot('myco_3',9.0,1.5,zmid=1.35)
def _(c):
    c.cam((.52,.82,1.6),(.52,.42,1.04),par=(.03,-.02),k=-.22,ease=.2)
    times=[2.6,3.7,4.8,6.0]; age=min([c.t-k for k in times if c.t>=k] or [9]); w=exp(-age*1.1)
    c.warp(.52,.26,.62,.36,0,-.006*sin(c.T*1.1),0,.012*sin(c.T*1.1)+.018*w,dep=(.2,2)); 
    for x,y in ((.29,.58),(.82,.52),(.2,.66)): c.warp(x,y,.14,.12,0,-.006*sin(c.T*1.3+x*9),0,.03*sin(c.T*1.3+x*9))
    c.light(.52,.27,1,'#d08aff',1.3*w,mode=2,ring=age*.75,wid=.16); c.light(.52,.30,.75,'#c878ff',.55+.2*sin(c.T*1.4)+.6*w,mode=1); c.light(.52,.3,.7,'#b060ff',.14+.25*w); c.light(.52,.62,.3,'#6a8aff',1.4+.5*sin(c.T*2),ry=.4,mode=1)
    c.light(.29,.6,.2,'#b080ff',1+.6*sin(c.T*1.3),mode=1); c.light(.83,.53,.2,'#b080ff',1+.6*sin(c.T*1.1+2),mode=1)
    c.fog(.45,'#6a5aa8',.6,2.4,.05,y0=.95,y1=.5,seed=5); c.dust(260,'#e0ccff',1,.0022,.012,.035,wob=.03,key='snow'); c.dust(50,'#c090ff',.6,.0055,.01,.03,wob=.03,key='snow2')
