from lib import *
S=Film('arb')
@S.shot('arb_0',5.6,zmid=1.3)
def _(c):
    c.cam((.5,.60,1.04),(.5,.46,1.42),par=(.035,-.012),k=.26,d0=.4); c.flow(.5,.2,1.6,.34,vx=.05,dep=(-1,.15),speed=.2); c.flow(.5,.80,1.4,.14,vy=.008,vx=.008,dep=(.1,.7),speed=.6)
    c.fog(.09,'#c9bfc4',.55,2.2,.05,y0=.72,y1=.35,seed=1); c.fog(.5,'#a49aa4',.4,3,.08,y0=.95,y1=.62,seed=2); c.light(.12,.5,.7,'#ffc890',.45+.1*sin(c.T),mode=1); c.dust(60,'#ffe6c8',.4,.0015,.02,-.008)
    for i,u in enumerate((.13,.78,.86,.93)): c.warp(u,.8,.10,.3,.0025*sin(c.T*1.1+i*2),0,dep=(.6,2))
@S.shot('arb_1',7.2,1.4,zmid=1.4)
def _(c):
    c.cam((.5,.20,1.62),(.5,.70,1.5),par=(.012,.02),k=.08,ease=.2)
    for j in range(4):                                            # one age after another lights up on the stone
        g=ss(.5+j*1.25,1.5+j*1.25,c.t); v=.115+j*.235; c.light(.5,v,.62,'#ffffff',.86*(1-g),ry=.16,mode=3); c.light(.5,v,.55,'#ffb060',(.9+.25*sin(c.T*7+j)*(j==2))*g,ry=.14,mode=1)
    c.flow(.5,.60,.4,.09,vy=-.035,lum=(.25,2),speed=.8); c.flow(.5,.36,.5,.09,vx=.03,speed=.35); c.flow(.5,.12,.5,.08,vx=.02,speed=.3)
    c.light(.28,.5,.2,'#ffb870',.5+.2*sin(c.T*1.3),ry=.9,mode=1); c.light(.74,.5,.2,'#ffb870',.5+.2*sin(c.T*1.3+1),ry=.9,mode=1); c.fog(1.2,'#b0a4a8',.28,2.4,.05,y0=1.0,y1=.6,seed=3); c.dust(90,'#ffdcb0',.6,.0018,.012,-.012)
@S.shot('arb_3',6.4,1.5,zmid=1.25)
def _(c):
    ta,tb=((.5,.46,1.42),(.5,.48,1.04)) if not c.tall else ((.60,.5,1.25),(.78,.5,1.02)); c.cam(ta,tb,par=(.02,.02),k=-.26,d0=.3,roll=.12*(c.e-.5)); T=c.T; g=ss(.6,3.2,c.t); w=ss(1.2,4,c.t)
    c.light(.5,.46,1,'#5ab8ff',2.6*g*(1-ss(.9,1.3,c.t*.30)),ry=.72,mode=2,ring=min(1.3,c.t*.30),wid=.12); c.light(.5,.46,1,'#46a8ff',2.2*w*(.85+.15*sin(T*2)),ry=.74,mode=2,ring=.71,wid=.055); c.light(.5,.46,1,'#46a8ff',.24*w*(.85+.15*sin(T*2)),ry=.74,mode=4,ring=.71,wid=.05); c.light(.5,.46,.62,'#3a90ff',.16*w,ry=.46)
    c.light(.5,.46,1,'#ffc070',1.0,ry=.74,mode=2,ring=.88,wid=.08); c.fog(.6,'#aeb8c8',.4,2,.04,.02,y0=-1,y1=-2,contrast=.2,seed=6); c.flow(.5,.46,.55,.42,swirl=.10,dep=(-1,.4),speed=.25)
    c.sparks(.5,.62,120,'#a8dcff',.9*w,T,life=4,vel=.08,grav=-.05,dep=.7,rx=.75,key='ar',size=.0022,streak=0)

@S.shot('arb_2',9.4,1.6,zmid=1.45)
def _(c):
    e0=c.e; c.e=1-max(0,1-e0)**1.7; c.cam((.47,.66,1.3),(.46,.24,1.95),par=(.035,-.012),k=.18,d0=.5); c.e=e0; T=c.T; c.warp(.46,.55,.28,.62,0,-.004*sin(T*1.2),0,.006*sin(T*1.2),dep=(.35,2)); hd=ss(4.2,6.8,c.t); c.warp(.435,.115,.085,.11,0,.007*hd,.10*hd,dep=(.35,2))
    c.warp(.42,.88,.22,.25,.008*sin(T*.9),0,.02*sin(T*.9),dep=(.35,2)); g=.8+.4*sin(T*1.7)+1.6*exp(-((c.t-4.6)/.4)**2); c.light(.522,.10,.10,'#3aa8ff',1.6*g,mode=1); c.light(.522,.10,.16,'#2f9cff',.34*g); c.light(.45,.6,.22,'#3aa8ff',1.2*g,ry=.45,mode=1)
    c.light(.36,.35,.55,'#fff0d8',.25,ry=.8); c.flow(.8,.2,.6,.4,vx=.04,dep=(-1,.12),speed=.22); c.fog(.12,'#c0b4b8',.5,2.4,.05,y0=.8,y1=.35,seed=4); c.fog(.95,'#8a8088',.4,3,.08,y0=1.0,y1=.78,seed=5); c.dust(110,'#fff0d8',.7,.0016,.012,-.010)
