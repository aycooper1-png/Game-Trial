from lib import *
S=Film('choir'); song=lambda T: .5+.5*sin(T*pi*1.44)
@S.shot('choir_0',5.6,zmid=1.25)
def _(c):
    c.cam((.42,.52,1.08),(.5,.42,1.36),par=(.04,.012),k=.18); b=song(c.T); g=ss(1,4.5,c.t); c.light(.52,.26,.30,'#ffc060',(.25+.9*b)*g,mode=1); c.light(.52,.25,.2,'#ffb050',.30*b*g); c.light(.43,.55,.4,'#ffc070',.5,mode=1)
    c.light(.72,.2,.8,'#a0a0ff',.7*g*(.5+.5*b),mode=1); r=(c.T*.72)%1
    c.dust(60,'#cfe0ff',.4,.0014,.008,-.004)
@S.shot('choir_1',5.8,1.4,zmid=1.5)
def _(c):
    c.cam((.5,.45,1.05),(.497,.44,2.3),par=(.006,.004),k=.10,ease=.35); b=song(c.T); c.flow(.5,.44,.205,.205,swirl=.10,rad=.03,speed=.35,soft=.2); c.flow(.5,.44,.95,.62,rad=.16,swirl=.10,lum=(.10,2),speed=.4,soft=.3)
    c.light(.5,.44,.24,'#ffb040',.25+.45*b,mode=1); c.light(.5,.44,.7,'#ff9a30',.4+.7*b,mode=1); c.light(.5,.44,1,'#ffb050',1.4,mode=2,ring=(c.T*.40)%1.2+.2,wid=.10); c.light(.5,.44,.6,'#ffa030',.16*b); c.sparks(.5,.44,90,'#ffd080',.8,c.T,life=3,vel=.22,grav=0,dep=1.2,rx=.12,key='su',streak=.02)
@S.shot('choir_2',9.6,1.6,zmid=1.2)
def _(c):
    t=c.t; c.cam((.5,.60,1.24),(.5,.47,1.04),par=(.01,-.01),k=-.08); b=song(c.T); c.flow(.5,1.05,1.3,.42,swirl=.02,vx=.02,vy=-.03,lum=(.15,2),speed=.5,soft=.25); c.flow(.5,.55,1.4,.35,vy=-.06,lum=(.14,2),dep=(-1,.6),speed=.5)
    c.light(.5,.9,1.4,'#ff9a40',.35+.4*b,ry=.4,mode=1); o=ss(.6,4.2,t); y=.20-.29*ss(.4,4.4,t); sz=(.30+.26*o)*(1.0 if not c.tall else .80); sp=ss(5.4,8.6,t)
    c.light(.5,.40,.8,'#8060ff',.20*o); a=(t-5.4)*.42
    if sp<=0: c.choir(0,y,sz*1.0,.55,.12+.9*o,9.5,(.25+.75*o)*(.85+.3*b),.85)
    else:
        d=sp*.23*(1 if not c.tall else .8)
        for s_ in (-1,1): c.choir(s_*d*cos(a),y+s_*d*.42*sin(a),sz*(1-.30*sp),.55,1.02,9.5-1.5*sp*(s_>0),(.5+.5*sp)*(.85+.3*b)*(1 if s_<0 else 1),.85*(1 if s_<0 else .93))
    c.sparks(.5,.86,130,'#ffb870',.8,c.T,life=3.6,vel=.20,grav=-.05,dep=1.2,rx=.75,spread=.6,key='ch',streak=.02)
@S.shot('choir_3',5.4,1.8,zmid=1.3)
def _(c):
    c.cam((.40 if c.tall else .46,.48,1.3),(.45 if c.tall else .52,.46,1.04),par=(.03,0),k=-.12); b=song(c.T); c.flow(.545,.46,.33,.33,vx=.022,lum=(.0,2),dep=(.45,2),speed=.3,soft=.2); c.light(.0,.43,1.1,'#ffb050',.6+.9*b,mode=1); c.light(.36,.42,.5,'#ffd9a0',.5+1.1*b,mode=1); c.light(.0,.43,.9,'#ff9a40',.22+.22*b)
    c.light(.0,.43,1,'#ffc880',2.2,mode=2,ring=((c.T*.24)%1)*2,wid=.10); c.dust(120,'#ffd9a0',.7,.0016,.05,-.003,wob=.01)
