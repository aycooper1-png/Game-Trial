from lib import *
S=Film('lumen')
def bolt(c,u,v,a,seed):                                          # lightning inside the cloud: it lights the cloud, no drawn zigzag
    c.light(u,v,.62,'#9cc4ff',4.2*a,ry=.36,mode=1); c.light(u+.03,v-.02,.34,'#b8d6ff',.5*a,ry=.2); c.light(u-.09,v+.09,.3,'#8ab4ff',2.0*a,mode=1)
def flick(q): return 0 if q<0 else exp(-q*7)+.7*exp(-abs(q-.16)*26)
def rain(c,a):
    r=rnd('rain',300); T=c.T; n=300; x,y,z=c.camv[:3]; hw=c.W/c.H/z*.6; hh=.6/z; o=np.ones(n,F); d=.3+1.0*r[:,2]; X=((r[:,0]*3-T*.06)%1*2-1)*hw+x; Y=((r[:,1]+T*(1.0+.8*r[:,2]))%1*2-1)*hh+y
    c.sp.append(np.stack([X,Y,d,o*.0009,o*.62,o*.74,o,a*(.15+.35*r[:,3]),-o*.006,.035*(.5+r[:,2]),o*0,o*0],1))
def water(c,v0,a=.004): c.flow(.5,v0,1.5,.13,vx=.012,vy=.004,dep=(.05,2),speed=.7); c.warp(.5,v0,1.4,.12,0,0,0,0,wave=a,ph=c.T*3)
@S.shot('lumen_0',5.2,zmid=1.25)
def _(c):
    c.cam((.46,.52,1.18),(.5,.44,1.06),par=(.03,.01),k=.1); c.flow(.5,.36,1.5,.5,vx=.075,vy=.006,dep=(-1,.3),speed=.22,soft=.3); water(c,.9)
    for t0,u,v in ((.9,.36,.24),(2.5,.62,.3),(2.95,.44,.4),(4.0,.5,.22),(4.3,.68,.2),(4.6,.3,.36)): bolt(c,u,v,flick(c.t-t0),t0)
    rain(c,.8)
@S.shot('lumen_1',5.4,1.6,zmid=1.25)
def _(c):
    c.cam((.5,.46,1.05),(.5,.40,1.3),par=(.02,.012),k=.12); o=c.e; c.flow(.18,.3,.8,.5,vx=-.07,vy=-.012,dep=(-1,.2),speed=.25); c.flow(.82,.3,.8,.5,vx=.07,vy=-.012,dep=(-1,.2),speed=.25); water(c,.92); rain(c,.6*(1-ss(0,2.5,c.t)))
    c.light(.5,.46,.9,'#ffc070',.9*ss(.8,4,c.t),ry=.4,mode=1); c.light(.5,.5,.8,'#ffb060',.20*ss(1,4.5,c.t),ry=.35)
    for i,(u,v) in enumerate(((.095,.25),(.14,.30),(.905,.31),(.96,.33))): c.warp(u,v,.10,.10,.004*sin(c.T*.8+i),-.012*sin(c.T*.6+i)-.03*c.e); c.light(u,v,.09,'#ffc060',1.6+.6*sin(c.T*1.6+i),mode=1)
    c.dust(60,'#ffdca0',.5,.0016,.006,-.01)
@S.shot('lumen_2',7.2,1.6,zmid=1.3)
def _(c):
    c.cam((.55,.42,1.34),(.5,.48,1.05),par=(.055,.01),k=-.2,d0=.5); T=c.T
    for i,(u,v,r) in enumerate(((.545,.12,.30),(.395,.18,.17),(.72,.17,.15),(.35,.33,.08),(.655,.31,.08))):
        p=max(0,sin(T*1.25+i*1.3)); c.warp(u,v,r,r*.85,.010*sin(T*.5+i*2),-.016*sin(T*.62+i)-.012*p,.02*sin(T*.5+i),.05*sin(T*1.25+i*1.3),dep=(.02,.75)); c.light(u,v+.03,r*.9,'#ffb850',1.0+.7*sin(T*1.25+i*1.3+.8),mode=1,dep=(-1,.75)); c.light(u,v+.05,r*1.1,'#ffa838',.10+.05*sin(T*1.25+i*1.3+.8),dep=(-1,.75))
    c.warp(.555,.38,.05,.13,.010*sin(T*1.9),0,.07*sin(T*1.9),dep=(.6,2)); 
    for i,u in enumerate((.07,.23,.48,.72,.9)): c.warp(u,.55,.2,.5,.003*sin(T*.9+i*2),-.003*sin(T*1.3+i),dep=(.6,2))
    water(c,.72,.003); c.light(.52,.72,.4,'#ffb040',.9+.3*sin(T*1.25),ry=.25,mode=1,dep=(-1,.7)); c.dust(130,'#ffdc9a',.85,.0020,.008,-.022,wob=.03)
@S.shot('lumen_3',7.0,1.5,zmid=1.3)
def _(c):
    c.cam((.52,.62,1.42),(.5,.42,1.03),par=(.02,-.02),k=-.16,d0=.5); T=c.T; p=sin(T*1.25)
    c.warp(.5,.30,1.0,.55,0,-.012*p,0,.022*p,dep=(.2,2)); c.warp(.5,.86,.5,.36,.02*sin(T*.9),.012*p,.03*sin(T*.7),0,dep=(-1,.6),wave=.006,ph=T*2.2)
    for i,(u,v) in enumerate(((.09,.75),(.29,.88),(.95,.76),(.81,.92))): c.warp(u,v,.14,.13,0,-.014*sin(T*.9+i),0,.05*sin(T*1.25+i)); c.light(u,v,.13,'#ffb850',.8+.5*sin(T*1.3+i),mode=1)
    c.light(.51,.45,.5,'#ffc050',.55+.4*sin(T*1.25+.8),mode=1); c.light(.51,.5,1,'#ffb040',.55,mode=2,ring=(c.t*.36)%1.1,wid=.12); c.light(.51,.55,.34,'#ffb040',.12+.08*p); c.flow(.51,.72,.10,.34,vy=.05,lum=(.4,2),speed=.9)
    c.dust(170,'#ffe0a0',.9,.0022,.006,-.02,wob=.04)
