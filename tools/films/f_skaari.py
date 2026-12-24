from lib import *
S=Film('skaari')
beat=lambda T: exp(-6.5*((T+.2)%.86))+.45*exp(-7*((T+.2-.24)%.86))
@S.shot('skaari_0',5.0,zmid=1.2)
def _(c):
    c.cam((.5,.56,1.05),(.52,.44,1.24),par=(.01,-.01),k=.1); b=beat(c.T); c.flow(.5,.85,1.3,.42,vx=.03,dep=(.2,2),speed=.22)
    rows=[]
    for j in range(9):                                            # far lights in a wedge, coming closer
        side=(j+1)//2*(1 if j%2 else -1); g=ss(.5+j*.22,1.5+j*.22,c.t); far=1-.55*ss(0,5,c.t); X=c.asp*.52+side*.055*(1.5-far); Y=.23+abs(side)*.020*(1.5-far)-.02*c.e; k=(1.6-far)
        rows+=[[X,Y,.1,.0022*k,1,.72,.55,g,0,0,0,0],[X,Y,.1,.011*k,1,.12,.08,(.25+.5*b)*g,0,0,0,0]]
    c.puffs(rows)
@S.shot('skaari_1',6.0,1.3,zmid=1.25)
def _(c):
    a,b_=((.66,.41,1.26),(.42,.43,1.05)) if not c.tall else ((.88,.38,1.35),(.28,.4,1.16)); c.cam(a,b_,par=(-.05,0),k=.18,d0=.5); b=beat(c.T); c.shake=.12*b
    c.warp(.45,.4,.95,.5,0,.006*sin(c.T*.9),.008*sin(c.T*.7)); c.flow(.6,.86,1.2,.34,vx=.03,dep=(-1,.5),speed=.25); c.flow(.6,.72,1.0,.16,vx=.03,vy=-.03,lum=(.12,2),dep=(-1,.4),speed=.5)
    c.light(.10,.38,.55,'#ff2a18',.9+1.3*b,mode=1); c.light(.09,.38,.38,'#ff2a18',.22+.35*b); c.light(.45,.42,.9,'#ff5a30',.35*b,mode=1)
    for j,y in enumerate((.225,.33,.435)): c.sparks(.03,y+.06,40,'#ff6a40',.8,c.T,life=.7,vel=.5,grav=0,dep=1,spread=.16,ang=pi,key=f'j{j}',streak=.05,rx=.02)
    for (x,y) in ((.52,.16),(.72,.23),(.46,.6),(.78,.6),(.14,.625)): c.light(x,y,.07,'#ff3a20',1.4+b,mode=1)
@S.shot('skaari_2',5.8,1.3,zmid=1.4)
def _(c):
    b=beat(c.T); c.shake=.5*b; c.cam((.51,.52,1.1),(.513,.36,1.75),par=(.012,.01),k=.32,d0=.4)
    w=c.T*7.3/2; c.warp(.51,.5,.17,.5,.006*sin(w),-.006*abs(sin(w)),.012*sin(w),dep=(.2,2)); c.warp(.47,.72,.12,.25,.010*sin(w+1),0,.03*sin(w),dep=(.15,2)); c.warp(.51,.12,.08,.13,.004*sin(c.T*3),0,.05*sin(c.T*2.1),dep=(.1,2))
    for d in (-1,1):
        for j in range(4): c.warp(.51+d*(.42-.09*j),.5,.12,.5,0,-.014*b*(1-j*.2),0,0,dep=(.1,2))
    c.light(.5,.12,.9,'#ff3018',.6+1.2*b,mode=1); c.light(.51,.95,1.1,'#ff4a28',1.0*b,ry=.4,mode=1); c.fog(.12,'#b02418',.5,2.6,.03,.02,y0=.0,y1=.75,seed=4); c.fog(.9,'#4a1210',.35,3,.05,y0=1,y1=.7,seed=5)
    c.dust(170,'#ff7a3a',.9,.0018,.02,-.05,wob=.02); c.dust(60,'#ffc080',.6,.0013,-.01,-.03,key='d2')
@S.shot('skaari_3',7.4,1.3,zmid=1.3)
def _(c):
    c.cam((.52,.4,1.06),(.62,.35,1.5) if not c.tall else (.6,.36,1.34),par=(-.035,.006),k=.2,d0=.5); b=beat(c.T)*(1-ss(4,6.5,c.t)); tn=ss(.8,4.2,c.t)
    c.warp(.60,.36,.52,.5,.006*tn,.012*tn+.004*sin(c.T*1.2),.055*tn-.012*sin(c.T*.8),0,dep=(.2,2)); c.warp(.4,.85,.8,.4,0,-.008*sin(c.T*1.2),0,.01*sin(c.T*1.2),dep=(.3,2))
    for i in range(5): c.warp(.30+.07*i,.14+.03*(i%2),.13,.22,.012*sin(c.T*1.9-i*.8),.004*sin(c.T*2.3-i),0.04*sin(c.T*1.7-i*.7),0,dep=(.15,2))
    c.warp(.69,.52,.13,.10,0,.010*max(0,sin(c.T*2.2))*ss(1.5,2,c.t)*(1-ss(6,6.6,c.t)),0,0,dep=(.2,2)); bl=ss(5.0,5.12,c.t)-ss(5.2,5.5,c.t)
    c.light(.60,.31,.05,'#ffb02a',2.2+.5*sin(c.T*2),mode=1); c.light(.60,.31,.07,'#ff9a20',.35*(1-bl)); c.light(.60,.31,.04,'#ffffff',.85*bl,ry=.03,mode=3); c.light(.85,.3,1.1,'#ff2a18',.35+.7*b,mode=1); c.flow(.85,.4,.8,.8,vx=.03,vy=-.05,dep=(-1,.12),speed=.3)
    c.dust(170,'#ff8a40',.9,.0020,.015,-.06,wob=.03)
