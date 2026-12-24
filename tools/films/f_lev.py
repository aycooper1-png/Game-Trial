from lib import *
S=Film('lev'); LE=[(.663,.327),(.705,.295),(.754,.264),(.776,.253)]
@S.shot('lev_0',5.4,zmid=1.3)
def _(c):
    c.cam((.5,.44,1.36),(.505,.48,1.1),par=(.03,.012),k=-.12); T=c.T
    for x in (.387,.615): c.light(x,.37,.05,'#ff7a40',.55*max(0,cos(T*3.4))**4)
    c.flow(.5,.35,1.8,.5,vx=.02,vy=-.008,dep=(-1,.12),speed=.2); c.dust(50,'#dce6ff',.5,.0011,.006,-.002); c.light(.5,.45,1.6,'#ffffff',.35*ss(3.4,5.4,c.t),mode=3)
@S.shot('lev_1',6.6,1.5,zmid=1.25)
def _(c):
    # something passes between us and the stars: they go out, and come back
    c.cam((.68,.55,1.06),(.72,.50,1.34),par=(.02,0),k=.1); T=c.T; q=c.t/6.0; c.flow(.5,.5,1.6,.9,vx=.014,vy=-.01,dep=(-1,.6),speed=.2); X=-.25+1.55*ss(-.1,1.15,q)
    for j in range(7): c.light(X-.13*j,.40+.05*sin(j*.8+T*.8)+.03*j*.3,.40-.028*abs(j-1),'#ffffff',.97*ss(.05,.25,q),ry=.27-.02*abs(j-2),mode=3,dep=(-1,.8))
    c.light(.96,.82,.12,'#ffb080',.5*max(0,cos(T*3.4))**4,mode=1); c.light(.5,.5,1.9,'#ffffff',.85*ss(4.6,6.4,c.t),mode=3)
@S.shot('pics_lev_them',7.6,1.6,zmid=1.45)
def _(c):
    c.cam((.70,.34,1.9),(.72,.42,1.28),par=(.03,.01),k=-.16,d0=.5,ease=.2); t=c.t; T=c.T; up=ss(2.6,7.2,t); c.light(.6,.45,2.4,'#ffffff',.985-.72*up,mode=3)
    for j,(u,v) in enumerate(LE): g=ss(.7+j*.5,1.1+j*.5,t); bl=1-.9*(exp(-((t-3.3-j*.03)/.07)**2)); c.light(u,v,.026,'#ff8a30',(26-20*up)*g*bl,mode=1); c.light(u,v,.045,'#ff6a20',.75*g*bl)
    c.warp(.55,.45,.8,.6,0,.006*sin(T*.8),.006*sin(T*.8),.006*sin(T*.8),dep=(.12,2)); c.light(.45,.4,1,'#b060ff',5*(1-up)*ss(3,4,t),mode=2,ring=((t-3)*.4)%1.4,wid=.12); c.flow(.1,.4,.8,.8,vx=.02,dep=(-1,.1),speed=.25)
@S.shot('pics_lev_strike',7.4,1.7,zmid=1.8)
def _(c):
    t=c.t; T=c.T; go=ss(4.0,6.6,t); a,b=((.70,.44,1.16),(.778,.468,1.42)); c.cam(a,b,par=(.05,.006),k=.18,d0=.45); z=1+9*go**2.6; c.camv[2]*=z; c.camv[0]=mix(c.camv[0],.779*c.asp,min(1,go*1.6)); c.camv[1]=mix(c.camv[1],.464,min(1,go*1.6)); c.shake=.5*ss(3.2,4.4,t)*(1-go)
    c.light(.6,.45,2.4,'#ffffff',.30-.16*ss(0,3,t),mode=3); br=ss(1,3.8,t); c.warp(.72,.42,.75,.6,0,.007*sin(T*.9),.004*sin(T*.9),0,dep=(.2,2)); c.warp(.78,.28,.34,.22,.0,-.030*br,-.05*br,0,dep=(.2,2)); c.warp(.76,.72,.30,.22,0,.030*br,.05*br,0,dep=(.2,2))
    for j in range(4): c.warp(.10+.13*j,.42,.26,.42,0,.012*sin(T*1.1-j*1.1),.02*sin(T*1.1-j*1.1),0,dep=(.05,2))
    for u,v in LE: c.light(u,v,.05,'#ff9a30',1.6+.5*sin(T*3+u*20),mode=1); c.light(u,v,.05,'#ff7a20',.25)
    c.light(.45,.42,1,'#a860ff',1.3,mode=2,ring=(T*.42)%1.5,wid=.14); c.light(.779,.464,.16,'#ff9a40',.7+.5*sin(T*4),mode=1); c.light(.779,.464,.13,'#ff8030',.10+.08*sin(T*4))
    r=rnd('suck',150); q=(r[:,0]+T*(.18+.3*r[:,1]))%1; A=r[:,2]*2*pi+q*1.5; R=.75*(1-q)**1.4+.01; o=np.ones(150,F); c.sp.append(np.stack([.779*c.asp+np.cos(A)*R,.464+np.sin(A)*R*.8,o*1.3,(.0011+.0012*r[:,3])/z**.7,o*.95,o*.8,o,.5*(1-min(1,go*2.2))*ss(1,3,t)*np.sin(pi*q),-np.cos(A)*.03*q,-np.sin(A)*.03*q,o*0,o*0],1)); c.ex=1-ss(6.0,7.0,t)
