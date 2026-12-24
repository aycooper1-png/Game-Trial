from lib import *
S=Film('bloom')
def wheat(c,a=.012,v0=.75,dep=(.18,2)):                         # a wind goes through the field in waves
    for i in range(6): c.warp(.08+.17*i,v0,.34,.42,a*sin(c.T*1.7-i*1.1)+a*.5*sin(c.T*2.9-i*1.9),0,0,0,dep=dep)
@S.shot('bloom_0',5.4,zmid=1.25)
def _(c):
    c.cam((.42,.42,1.08) if not c.tall else (.42,.45,1.05),(.56,.5,1.34) if not c.tall else (.55,.5,1.3),par=(.05,.01),k=.2)
    wheat(c); c.flow(.5,.12,1.3,.24,vx=.045,dep=(-1,.12),speed=.18); c.light(.37,.32,.9,'#ffd08a',.35+.05*sin(c.T)); c.dust(130,'#fff0be',.7,.0017,.03,-.004,wob=.02); c.fog(.16,'#ffc9a0',.35,2,.03,y0=.62,y1=.34,seed=1)
@S.shot('bloom_1',5.4,1.3,zmid=1.35)
def _(c):
    x=.5 if not c.tall else .52; c.cam((x,.5,1.04),(.53,.44,1.62),par=(.03,0),k=.28,d0=.6,ease=.2)
    for i,u in enumerate((.2,.5,.8)): c.warp(u,.3,.5,.75,.010*sin(c.T*1.5-i*.8),0,.02*sin(c.T*1.5-i*.8))
    p=.5+.5*sin(c.t*4.2)**3; g=ss(.4,3.5,c.t); c.warp(.533,.45,.075,.085,0,0,0,.10*g+.05*p); c.light(.533,.45,.10,'#ff2a4a',.8*g*(.5+.5*p),mode=1); c.light(.533,.45,.16,'#ff1f4a',.16*g*(.5+.5*p))
    r=c.t*.22; c.light(.515,.47,1,'#ff1a40',.9*g*(1-c.e*.6),ry=1.5,mode=2,ring=(c.t*.34)%.75,wid=.12,dep=(.5,2)); c.light(.515,.55,.20,'#ff2446',.45*g,ry=.6,mode=1,dep=(.4,2)); c.dust(110,'#ffe3a8',.7,.0022,.02,-.012,wob=.03)
@S.shot('bloom_2',6.8,1.4,zmid=1.3)
def _(c):
    a,b=((.42,.78,1.5),(.44,.42,1.12)); c.cam(a,b,par=(.04,-.02),k=-.2,d0=.45); wheat(c,.008,.7,(.12,.42))
    B=[(.265,.33),(.328,.18),(.33,.43),(.411,.11),(.496,.25),(.495,.4)]
    for j,(x,y) in enumerate(B):
        s=sin(c.T*1.3+j*1.4); c.warp(x,y+.05,.17,.24,.008*s,0,.03*s,0); g=ss(.7+j*.42,2.2+j*.42,c.t); b=.5+.5*sin(c.T*2.4-j*.9)
        c.warp(x,y,.085,.085,0,0,0,-.10*(1-g)+.035*b); c.light(x,y,.075,'#ff5a7a',g*(.9+.9*b),mode=1); c.light(x,y,.15,'#ff2a5a',.34*g*(.6+.4*b))
        if c.t>3+j*.25: c.sparks(x,y-.03,34,'#ff9ab0',.9*ss(3+j*.25,3.8+j*.25,c.t),c.T,life=3.4,vel=.09,grav=-.02,dep=.75,rx=.02,spread=2.4,key=f'sp{j}',size=.0024,streak=0)
    c.flow(.5,.88,1.2,.3,vx=.02,vy=-.006,dep=(.3,2),speed=.3); c.light(.4,.95,1.2,'#ff2a40',.7*ss(0,3,c.t),ry=.4,mode=1); c.fog(.4,'#a04468',.4,2.6,.04,y0=.8,y1=.45,seed=2); c.dust(90,'#ffb0c0',.6,.0022,.02,-.03,wob=.03)
@S.shot('bloom_3',5.2,1.4,zmid=1.25)
def _(c):
    c.cam((.51,.52,1.62),(.5,.5,1.04),par=(.02,.012),k=-.14); g=ss(.2,4.6,c.t)
    # the crimson creeps outward through the crop itself
    R=.07+.33*g
    for j in range(9):
        a=j*.698+.4; r=R*(.55+.45*abs(sin(j*2.1))); u=.5+cos(a)*r*.62/c.asp*1.25; v=.52+sin(a)*r*.62; c.light(u,v,.05+.17*g,'#10d8b8',.62*g,mode=3,dep=(-1,2)); c.light(u,v,.05+.15*g,'#ff1838',.20*g)
    c.light(.5,.52,.16+.2*g,'#ff2c48',1.0+.4*sin(c.T*2.6),mode=1); c.flow(.12,.72,.4,.5,vx=-.02,vy=.035,lum=(-1,.35),speed=.4); c.fog(1.2,'#e8c8c8',.32,1.8,.06,y0=-1,y1=-2,contrast=.18,seed=3); c.dust(70,'#ff9aa8',.55,.0022,.03,-.01,dep=(.9,1.5))
