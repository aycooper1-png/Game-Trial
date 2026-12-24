from lib import *
S=Film('maw')
def lamps(c,L_,a=.9):
    for i,(u,v,r) in enumerate(L_): c.light(u,v,r,'#ffc070',a+.12*sin(c.T*8+i*2),mode=1); c.light(u,v,r*.9,'#ffb860',.10)
@S.shot('maw_0',5.4,zmid=1.3)
def _(c):
    c.cam((.5,.46,1.06),(.57,.55,1.45),par=(.045,-.01),k=.2); k=exp(-8*((c.t)%.9)); c.shake=.28*k; lamps(c,[(.575,.56,.18),(.20,.45,.16),(.36,.34,.10),(.80,.6,.13)]); c.fog(.35,'#b89a7a',.5,2.8,.05,y0=.8,y1=.4,seed=1); c.fog(.12,'#8a7a70',.45,2.2,.04,y0=.6,y1=.25,seed=2)
    r=rnd('dp',30); q0=(c.t%.9)/.9; c.puffs([[.583*c.asp+(a-.5)*.18*(1+q0),.62-.05*b*q0,.3,.03+.05*q0,.62,.50,.38,.25*(1-q0)*ss(0,.1,q0),0,0,2,d*90] for a,b,d,e,f,g in r]); c.sparks(.583,.6,70,'#ffc070',.8,c.t%.9,life=.9,vel=.25,grav=.5,dep=.4,spread=1.3,loop=False,key='ds'); c.dust(70,'#ffd8a0',.4,.0015,.02,-.006)
@S.shot('maw_1',6.2,1.3,zmid=1.45)
def _(c):
    c.cam((.40,.60,1.2),(.62,.56,1.38),par=(.07,.004),k=.1,d0=.5); T=c.T; turn=ss(3.0,3.7,c.t); lamps(c,[(.70,.27,.2),(.92,.27,.12),(.1,.2,.2)],.6)
    for i,(u,v,r) in enumerate(((.33,.60,.17),(.60,.58,.20),(.90,.66,.13))):      # they listen, and then all turn at once
        s=sin(T*(1.3+.2*i)+i*2)*(1-turn)+.25*sin(T*19+i)*turn*.35; c.warp(u,v-.06,r*.7,r*1.25,.026*s-.030*turn,-.012*turn,.22*s-.30*turn,.05*turn,dep=(.08,.9)); c.light(u,v-.05,r*.8,'#ffe6c0',.55+.6*turn,mode=1)
    c.warp(.80,.26,.34,.22,-.05+.10*c.e,.0015*sin(T*13),dep=(-1,.45)); c.light(.88-.05+.10*c.e,.29,.10,'#ffe0a0',.35); c.fog(.5,'#a08870',.4,3,.06,y0=.75,y1=.45,seed=3); c.dust(110,'#ffe0b0',.6,.0018,.02,-.005,dep=(.5,1.4)); c.shake=.15*exp(-6*max(0,c.t-3.0))*(c.t>3)
@S.shot('maw_2',5.2,1.3,zmid=1.6)
def _(c):
    c.cam((.5,.12,1.45),(.5,.80,1.6),par=(.012,.02),k=.16,ease=.2); T=c.T; mv=ss(1.6,4.8,c.t); X=-.2+1.4*mv
    for i in range(5): c.warp(X-.12*i,.62+.05*sin(i+T*3),.24,.20,.0,-.040*sin(pi*mv),0,.10*sin(pi*mv),wave=.004*sin(pi*mv),ph=T*9)
    for k in range(3): R=(c.t*.55+k*.5)%1.5; c.light(.5,-.05,1,'#ffb860',1.9*(1-R/1.5),mode=2,ring=R,wid=.07)
    c.light(X-.15,.60,.55,'#ffffff',.8*sin(pi*mv),ry=.20,mode=3); c.shake=.35*sin(pi*mv); c.sparks(.5,.0,120,'#a08868',.8,T,life=2.2,vel=.12,grav=.5,dep=1.2,rx=.8,spread=.6,ang=pi/2,key='fl',kind=1); c.fog(1.1,'#3a2a1c',.45,3,.03,.05,y0=1,y1=.3,seed=4)
@S.shot('maw_3',6.6,1.2,zmid=1.25)
def _(c):
    t=c.t; T=c.T; q=t-1.6; c.cam((.5,.62,1.05),(.5,.48,1.22),par=(.02,0),k=.14); c.shake=(.12*ss(.3,1.6,t) if q<0 else 1.6*exp(-q*1.8)+.9*exp(-max(0,q-2.6)*3)*(q>2.6)); lamps(c,[(.95,.38,.2),(.06,.42,.2)],.7); c.fog(.25,'#6a6660',.55,2.2,.05,y0=.9,y1=.3,seed=5); c.warp(.5,.86,.5,.12,0,-.03*ss(.5,1.6,t),0,0)
    if q>0:
        s=1-(1-min(1,q/1.15))**3; l=ss(2.05,3.0,q); sway=sin(T*1.6); sz=1.02+1.7*l*l; X=.06*(1-l)+.02*sway*(1-l)+.30*l; Y=.86-.92*s+.62*l
        c.layer('maw_subject',X*(1 if not c.tall else .7),Y,sz*(1 if not c.tall else .92),-.10+.10*s+.04*sway-.12*l,.30,dim=.34+.26*s+.18*l,tint='#e8e2dc',haze=.34*(1-l)+.05,hz='#34363a',wave=(0,0,0,0,0,1),warps=[[-.16,-.22,.44,.36,.010*sway,0,.07*sin(T*2.1)-.10*l,.05*l,0,0,0,0],[.12,.10,.45,.45,.018*sin(T*1.6-1),0,.05*sin(T*1.6-1),0,0,0,0,0],[-.17,-.12,.26,.18,0,.030*(ss(.9,1.4,q)+l),0,0,0,0,0,0]])
        r=rnd('soil',120); rows=[]
        for a,b,d,e,f,g in r:
            w=exp(-q*.5); X2=.5*c.asp+(a-.5)*(.45+.9*q*(.4+d)); Y2=.95-(.85*b+.15)*1.25*q+.62*q*q+.05*d; k=.05+.12*(1-exp(-q*1.2))*(.4+e); rows.append([X2,Y2,.55 if d>.35 else .2,k,.30+.12*g,.27+.1*g,.24+.08*g,.9*w*ss(0,.12,q),0,0,2,f*90+q*.4])
        c.puffs(rows); R=rnd('rk',170); o=np.ones(170,F); vx=(R[:,0]-.5)*1.5; vy=-(.4+1.1*R[:,1]); c.sp.append(np.stack([.5*c.asp+(R[:,2]-.5)*.5+vx*q,.98+vy*q+.75*q*q,.6+R[:,3]*.6,.003+.012*R[:,4]**3,.17*o,.14*o,.12*o,o*.95,vx*.012,(vy+1.5*q)*.012,o,o*0],1))
        c.ex=1-ss(4.0,4.6,q); c.bloom=.35
    else: c.sparks(.5,.88,80,'#8a7a68',.8*ss(.5,2,t),t,life=.9,vel=.16*ss(.5,2,t)+.02,grav=.5,dep=.7,rx=.4,spread=.8,key='pre',kind=1)
