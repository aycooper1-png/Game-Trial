# The films with GPT's pictures (2026-12-24): new shots, and the new order of each film. The other shots come from f_<id>.py.
from lib import *
import f_stone,f_bloom,f_skaari,f_myco,f_lumen,f_rem,f_choir,f_arb,f_thal,f_arch,f_lev,f_maw
from f_skaari import beat
from f_choir import song
from f_lumen import rain,water,bolt,flick
from f_maw import lamps
NEW={}
def shot(name,zmid=1.25):
    def d(f): NEW[name]=(f,zmid); return f
    return d
def order(id,L_):                                                 # [name, seconds, seconds shared with the shot before]
    old={s[0]:(s[4],s[5]) for s in FILMS[id].shots}; fm=Film(id)
    for name,dur,over in L_:
        fn,z=NEW.get(name) or old[name]; t0=(fm.shots[-1][3]+fm.shots[-1][1]-over) if fm.shots else 0; fm.shots.append((name,dur,over,t0,fn,z))
# ---- Choir ----
def stars(c): c.dust(120,'#dfe6ff',.55,.0009,.001,-.0005,dep=(.0,.05),wob=.001)
@shot('choir_spiral_star_v1')
def _(c):
    c.cam((.5,.62,1.32),(.5,.46,1.06),par=(.012,-.012),k=-.10); T=c.T; b=song(T); g=ss(.2,2.6,c.t)
    c.flow(.497,.345,.44,.40,swirl=.62,rad=-.02,speed=.34,soft=.45,lum=(.03,2)); c.flow(.5,.98,1.5,.34,vx=.03,vy=-.02,lum=(.12,2),speed=.5,soft=.3); c.flow(.5,.70,.12,.20,vy=-.09,speed=.7,soft=.5)
    c.warp(.497,.345,.42,.38,0,0,.05*sin(T*.7),.03*(b-.5)); c.light(.497,.345,.62,'#ffffff',.95*(1-g),mode=3); c.light(.497,.345,.5,'#ffb060',.5*b*g,mode=1); c.light(.497,.345,1,'#c8a0ff',1.1*g,mode=2,ring=(T*.36)%.62,wid=.08); c.light(.5,1.0,1.3,'#ff9a40',.25+.35*b,ry=.35,mode=1)
    c.sparks(.5,.80,110,'#ffb870',.8,T,life=3.4,vel=.2,grav=-.05,dep=1.2,rx=.75,spread=.6,key='ch',streak=.02); stars(c)
@shot('choir_spiral_two_v1')
def _(c):
    c.cam((.51,.46,1.05),(.51,.42,1.24),par=(.012,-.006),k=.12); T=c.T; b=song(T)
    for (u,v,r,s) in ((.420,.510,.24,.70),(.603,.312,.27,-.62)): c.flow(u,v,r,r,swirl=s*(1 if s>0 else -1),speed=.36,soft=.45,lum=(.03,2)); c.warp(u,v,r,r,.010*sin(T*.8+u*9),.010*cos(T*.8+u*9),.06*sin(T*.7+u*5),.04*(b-.5)); c.light(u,v,r*1.2,'#ffb060',.55*(b if s>0 else 1-b),mode=1); c.light(u,v,1,'#c8a0ff',1.0,mode=2,ring=(T*.34+u)%.4,wid=.06)
    c.flow(.5,.98,1.5,.34,vx=.03,vy=-.02,lum=(.12,2),speed=.5,soft=.3); c.light(.5,1.0,1.3,'#ff9a40',.25+.35*b,ry=.35,mode=1); c.sparks(.5,.80,110,'#ffb870',.8,T,life=3.4,vel=.2,grav=-.05,dep=1.2,rx=.75,spread=.6,key='ch',streak=.02); stars(c)
@shot('choir_spiral_core_v1',1.6)
def _(c):
    c.cam((.494,.485,1.08),(.494,.485,2.3),par=(.004,.004),k=.18,ease=.3,roll=-.30*c.e); T=c.T; b=song(T)
    c.flow(.494,.485,1.1,.8,swirl=.55,rad=.14,speed=.38,soft=.15); c.light(.494,.485,.30,'#ffc070',.3+.5*b,mode=1); c.light(.494,.485,1,'#ffb0a0',1.0,mode=2,ring=(T*.45)%1.1,wid=.12); c.light(.494,.485,.9,'#ffe0b0',1.6*ss(3.0,4.2,c.t))
    c.sparks(.494,.485,140,'#ffd9a0',.8,T,life=2.6,vel=.35,grav=0,dep=1.2,rx=.03,key='core',streak=.03)
# ---- Gravemaw ----
@shot('maw_fingers_v1',1.4)
def _(c):
    c.cam((.36,.60,1.18),(.52,.56,1.34),par=(.05,.004),k=.12,d0=.5); T=c.T; turn=ss(2.7,3.3,c.t); lamps(c,[(.125,.12,.14),(.275,.11,.12),(.50,.26,.10)],.6)
    for i,(u,v,r) in enumerate(((.145,.60,.075),(.225,.52,.085),(.38,.52,.08),(.475,.50,.17),(.560,.54,.085),(.715,.60,.085),(.815,.60,.085))):   # they listen; then all of them turn at once
        s=sin(T*(1.2+.13*i)+i*1.7)*(1-turn)+.12*sin(T*21+i)*turn; c.warp(u,v,r*.8,r*1.25,.018*s-.020*turn,-.008*turn,.20*s-.26*turn,0,dep=(.05,2)); c.light(u,v,r,'#ffe6c0',.3+.7*turn,mode=1)
    c.warp(.86,.35,.40,.62,0,.0016*sin(T*31),dep=(.1,2)); c.fog(.45,'#a08060',.45,3,.06,y0=.75,y1=.4,seed=3); c.dust(110,'#ffd9a0',.6,.0018,.02,-.005,dep=(.5,1.4)); c.shake=.2*exp(-6*max(0,c.t-2.7))*(c.t>2.7)
@shot('maw_maw_erupt_v1',1.35)
def _(c):
    t=c.t; T=c.T; up=1-(1-min(1,t/1.1))**3; c.cam((.46,.60,1.05),(.44,.40,1.42),par=(.03,-.015),k=.2,ease=.1); c.shake=1.5*exp(-t*1.5)+.12; lamps(c,[(.10,.05,.2),(.10,.24,.12),(.63,.42,.08)],.6)
    c.warp(.42,.34,.42,.62,.012*sin(T*1.5),.36*(1-up),.03*sin(T*1.5),0,dep=(.1,2)); c.warp(.41,.20,.26,.26,.016*sin(T*2.0+1),.012*sin(T*2.6),.09*sin(T*2.0),0,dep=(.1,2)); c.warp(.405,.27,.12,.12,0,.018*(.5+.5*sin(T*3.1)),0,0,dep=(.1,2)); c.light(.41,.24,.35,'#ffffff',.55*(1-up),mode=3)
    r=rnd('soil2',130); rows=[]
    for a,b,d,e,f,g in r:
        w=exp(-t*.75); k=.04+.12*(1-exp(-t*1.2))*(.4+e); rows.append([.47*c.asp+(a-.5)*(.35+.8*t*(.4+d)),.86-(.75*b+.1)*1.1*t+.55*t*t*.6+.04*d,.9 if d>.5 else .12,k,.36+.14*g,.27+.1*g,.19+.07*g,.62*w,0,0,2,f*90+t*.4])
    c.puffs(rows); R=rnd('rk2',150); o=np.ones(150,F); vx=(R[:,0]-.5)*1.4; vy=-(.4+1.0*R[:,1]); c.sp.append(np.stack([.47*c.asp+(R[:,2]-.5)*.4+vx*t,.88+vy*t+.6*t*t,.6+R[:,3]*.6,.002+.010*R[:,4]**3,.17*o,.13*o,.10*o,o*.95,vx*.012,(vy+1.2*t)*.012,o,o*0],1))
    c.flow(.42,.72,.6,.22,vy=-.05,vx=.02,speed=.6,soft=.5); c.dust(90,'#d8b890',.6,.0022,.03,.02,dep=(.7,1.4))
@shot('maw_maw_lunge_v1',1.5)
def _(c):
    t=c.t; T=c.T; go=ss(1.3,2.5,t); c.cam((.5,.42,1.06),(.5,.50,1.45),par=(.01,.01),k=.35,ease=.2); c.camv[2]*=1+3.6*go**2; c.camv[1]=mix(c.camv[1],.55,go); c.shake=.35+1.2*go
    c.warp(.5,.42,.55,.62,.010*sin(T*3.0),.008*sin(T*4.1),.02*sin(T*3.0),0); o=ss(.1,1.5,t); c.warp(.5,.86,.34,.30,0,.045*o,0,0); c.warp(.5,.12,.5,.26,0,-.020*o,0,0); c.light(.5,.55,.3,'#ffffff',.6*go,mode=3); c.flow(.5,.5,1.3,.9,rad=.10,speed=.9,inv=1,soft=.3); R=rnd('rk3',110); q=(R[:,0]+T*.8)%1; A=R[:,1]*2*pi; o1=np.ones(110,F); rr=.12+q**1.6*1.0
    c.sp.append(np.stack([.5*c.asp+np.cos(A)*rr,.5+np.sin(A)*rr,o1*1.6,.0015+.008*q*R[:,2]**2,.30*o1,.22*o1,.15*o1,.9*np.sin(pi*q),np.cos(A)*.05*q,np.sin(A)*.05*q,o1,o1*0],1)); c.ex=1-ss(2.35,2.6,t)
# ---- Thalassi ----
@shot('thal_octopus_city_v1',1.3)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.62,1.40),(.5,.45,1.06),par=(.035,-.015),k=-.16,ease=.15); p=sin(T*1.9); near=ss(.6,5.2,t)
    c.light(.5,.5,2.2,'#ffffff',.95*(1-ss(.1,3.4,t)),mode=3); c.light(.525,.50,.62,'#ffffff',.85*(1-ss(2.2,5.0,t)),ry=.56,mode=3,dep=(.25,2))
    c.flow(.5,.05,1.5,.2,vx=.04,speed=.6,lum=(.1,2),soft=.4); c.warp(.5,.10,1.6,.3,0,0,0,0,wave=.008,ph=T*1.3)
    c.warp(.53,.45,.62,.55,.012*sin(T*.7),-.020*near-.010*p,.02*sin(T*.6),.05*near+.012*p,dep=(.2,2)); c.warp(.50,.27,.20,.18,0,-.006*p,0,.035*p,dep=(.2,2))
    for i,(u,v,r) in enumerate(((.29,.33,.13),(.30,.52,.15),(.40,.68,.16),(.53,.74,.16),(.66,.74,.17),(.74,.56,.16),(.66,.36,.11),(.47,.60,.12))): c.warp(u,v,r,r,.020*sin(T*1.3+i*1.1),.022*cos(T*1.15+i*1.7),.30*sin(T*1.05+i*1.3),0,dep=(.2,2),wave=.006,ph=T*2+i)
    for i,(u,v) in enumerate(((.08,.36),(.12,.72),(.88,.35),(.84,.62),(.95,.55))): c.light(u,v,.26,'#ffbc50',.8*ss(.4+i*.5,2.0+i*.5,t)+.15*sin(T*1.4+i),mode=1)
    for u,v in ((.525,.42),(.605,.42)): c.light(u,v,.05,'#ffc040',2.6*ss(1.6,2.4,t),mode=1); c.light(u,v,.06,'#ffb030',.35*ss(1.6,2.4,t)*(1-ss(3.6,5.2,t)))
    c.light(.53,.55,1,'#ffb0ff',1.5*ss(3,4.4,t),mode=2,ring=(T*.30)%.75,wid=.09,dep=(.2,2)); c.dust(170,'#a8e8ff',.6,.0018,.006,-.022,wob=.03); r=rnd('bb',30); c.puffs([[.53*c.asp+(a-.5)*.5,.72-((t*.10*(1+b)+d)%1)*.7,.95,.002+.004*e*e,.8,.96,1,.45*near*sin(pi*((t*.10*(1+b)+d)%1)),0,0,0,0] for a,b,d,e,f_,g in r])
@shot('thal_octopus_eye_v1',1.4)
def _(c):
    t=c.t; T=c.T; c.cam((.42,.55,1.06),(.49,.42,1.36),par=(.035,-.01),k=.14,d0=.6,ease=.15); p=sin(T*1.6); bl=ss(1.9,2.03,t)-ss(2.12,2.5,t)
    c.warp(.40,.35,.8,.6,0,.006*p,0,.010*p); c.warp(.50,.80,.62,.32,.012*sin(T*.9),.012*sin(T*1.1),.03*sin(T*.9),0,dep=(.3,2)); c.warp(.90,.60,.18,.30,.014*sin(T*1.2),.01*cos(T),.14*sin(T*1.1),0,dep=(.15,2)); c.warp(.50,.40,.10,.09,.006*sin(T*.5),.003*sin(T*.7),0,.04*sin(T*.8))
    c.warp(.50,.33,.18,.10,0,.055*bl,0,0); c.light(.50,.405,.16,'#ffc040',.30+.15*p,ry=.12,mode=1); c.light(.50,.40,.17,'#1a1030',0,mode=3); c.light(.3,.3,1,'#d090ff',1.5,mode=2,ring=(T*.36)%1.3,wid=.12); c.light(.55,.85,1,'#ffb050',1.4,mode=2,ring=(T*.40)%1.2,wid=.12); c.dust(110,'#a8e8ff',.6,.0026,.006,-.03,wob=.03,dep=(.2,1.4))
# ---- Void Leviathan ----
def beacon(c,u,v,r=.06): c.light(u,v,r,'#ffb080',.6*max(0,cos(c.T*3.4))**4,mode=1)
@shot('lev_lev_dark_v1',1.3)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.60,1.32),(.5,.42,1.12),par=(.02,-.02),k=-.14); beacon(c,.5,.60); c.flow(.5,.5,1.8,.9,vx=.012,vy=-.008,speed=.2,lum=(-1,.5)); c.light(.5,.33,.95,'#ffffff',.95*(1-ss(.4,2.4,t)),ry=.20,mode=3); c.warp(.5,.30,.8,.22,0,-.012*ss(0,4,t)+.004*sin(T),0,0)
    for j,u in enumerate((.462,.485,.529,.552)): g=ss(1.9+j*.33,2.15+j*.33,t); c.light(u,.306,.022,'#ff8a30',5*g,mode=1); c.light(u,.306,.030,'#ff6a20',.6*g)
    c.light(.5,.35,1,'#8060ff',2.0*ss(2.4,3.4,t),mode=2,ring=((t-2.4)*.4)%1.2,wid=.12)
@shot('lev_lev_over_v2',1.35)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.66,1.36),(.5,.44,1.05),par=(.012,-.02),k=-.18,ease=.15); up=ss(.3,3.6,t); c.light(.5,.36,1.35,'#ffffff',.94*(1-up),ry=.62,mode=3); beacon(c,.5,.82); c.shake=.22*ss(2.5,4.6,t)
    c.warp(.5,.34,1.0,.52,0,.026*up+.006*sin(T*.9),0,.03*up,dep=(.02,2)); br=.5+.5*sin(T*1.6); c.warp(.5,.60,.62,.26,0,.018*ss(3.0,4.8,t),0,0)
    for d in (-1,1): c.warp(.5+d*.38,.18,.30,.32,d*.008*sin(T*1.1),.012*sin(T*1.1+d),d*.05*sin(T*1.1),0)
    for j,(u,v) in enumerate(((.312,.31),(.345,.337),(.385,.367),(.622,.367),(.662,.337),(.695,.31))): g=ss(.4+j*.12,.7+j*.12,t)*(1-.92*exp(-((t-2.7)/.07)**2)); c.light(u,v,.05,'#ff9a30',(1.6+5*(1-up))*g,mode=1); c.light(u,v,.05,'#ff7a20',.40*g)
    c.light(.5,.30,1,'#a860ff',1.6*up,mode=2,ring=(T*.40)%1.4,wid=.14); c.flow(.5,.85,1.6,.30,vx=.014,speed=.2,lum=(-1,.6),soft=.5)
@shot('lev_lev_mouth_v1',1.8)
def _(c):
    t=c.t; T=c.T; go=ss(1.6,4.4,t); c.cam((.5,.46,1.05),(.497,.42,1.35),par=(.006,.006),k=.30); c.camv[2]*=1+9*go**2.4; c.camv[1]=mix(c.camv[1],.42,go); c.camv[0]=mix(c.camv[0],.497*c.asp,go); c.shake=.35*(1-go); beacon(c,.497,.583,.04)
    op=ss(.2,2.4,t); c.warp(.5,.18,.75,.34,0,-.030*op+.006*sin(T*1.3),0,0); c.warp(.5,.78,.62,.36,0,.038*op,0,0); c.warp(.497,.42,.44,.42,0,0,.03*sin(T*.6),.08*op); c.flow(.5,.45,1.6,1.1,rad=-.10,swirl=.06,speed=.45,inv=0,soft=.2,lum=(-1,.75)); c.light(.497,.42,1,'#a860ff',1.4,mode=2,ring=1.3-(T*.5)%1.3,wid=.14); c.light(.497,.42,.32,'#ff9a40',.4+.3*sin(T*4),mode=1)
    for u,v in ((.325,.122),(.277,.17),(.247,.208),(.222,.27),(.675,.122),(.725,.17),(.755,.208),(.778,.27)): c.light(u,v,.05,'#ff9a30',1.2+.4*sin(T*3+u*20),mode=1)
    r=rnd('suck',160); q=(r[:,0]+T*(.18+.3*r[:,1]))%1; A=r[:,2]*2*pi+q*1.2; R=.85*(1-q)**1.4+.01; o=np.ones(160,F); z=c.camv[2]; c.sp.append(np.stack([.497*c.asp+np.cos(A)*R,.42+np.sin(A)*R*.8,o*1.3,(.0011+.0012*r[:,3])/max(1,z/1.3)**.7,o*.95,o*.8,o,.5*(1-min(1,go*2.0))*np.sin(pi*q),-np.cos(A)*.03*q,-np.sin(A)*.03*q,o*0,o*0],1)); c.ex=1-ss(4.3,4.9,t)
# ---- Stoneborn ----
CR='#2a8cff'
@shot('stone_beast_dig_v1',1.35)
def _(c):
    t=c.t; T=c.T; hit=[.7,1.9,3.1]; k=max([exp(-(t-h)*5) for h in hit if t>=h] or [0]); c.shake=.7*k; c.cam((.42,.50,1.32),(.55,.50,1.08),par=(.04,.006),k=.14); s=sin(T*5.236+1.2)
    c.warp(.62,.40,.36,.42,0,.020*s,.05*s,0,dep=(.2,2)); c.warp(.45,.64,.18,.26,0,.022*s,0,0,dep=(.2,2)); c.warp(.76,.60,.16,.26,0,-.022*s,0,0,dep=(.2,2)); c.warp(.40,.32,.5,.34,0,-.006*sin(T*1.5),0,.01*sin(T*1.5),dep=(.2,2))
    c.light(.46,.21,.34,CR,1.6+.6*sin(T*2),ry=.12,mode=1); c.light(.47,.20,.22,'#2f90ff',.16); r=rnd('dg',60)
    for n_,h in enumerate(hit):
        q=t-h
        if 0<q<2.2: c.sparks(.44+.16*(n_%2),.70,70,'#4a3c34',.95,q,life=1.6,vel=.62,grav=1.1,dep=.8,rx=.14,spread=1.0,loop=False,key=f'dg{n_}',kind=1,size=.0042,streak=.012); c.puffs([[(.44+.16*(n_%2))*c.asp+(a-.5)*(.2+.4*q),.74-.14*b*q,.75,.03+.08*q*(.5+d),.62,.50,.42,.30*exp(-q*1.5)*ss(0,.1,q),0,0,2,e*90+q*.4] for a,b,d,e,f,g in r[n_*20:n_*20+20]])
    c.fog(.12,'#a8949a',.5,2.4,.05,y0=.7,y1=.3,seed=4); c.fog(1.0,'#7a665e',.4,3.2,.10,y0=1.05,y1=.7,seed=5); c.dust(100,'#ffdcb0',.5,.0015,.03,-.008)
@shot('stone_beast_rear_v1',1.35)
def _(c):
    t=c.t; T=c.T; ro=ss(.9,1.7,t)*(1-ss(3.4,4.2,t)); c.cam((.5,.62,1.06),(.5,.34,1.40),par=(.014,-.02),k=.24,ease=.15); c.shake=.55*ro*(.6+.4*sin(T*9))
    c.warp(.5,.24,.30,.34,0,-.030*ro,.012*sin(T*17)*ro,0,dep=(.2,2)); c.warp(.5,.36,.13,.20,0,.026*ro,0,.05*ro,dep=(.2,2)); c.warp(.5,.55,.55,.5,0,-.010*ro,0,.03*ro+.008*sin(T*1.5),dep=(.2,2)); c.light(.5,.27,.10,'#ff7a30',.8*ro,mode=1)
    for u in (.36,.40,.60,.64): c.light(u,.24,.16,CR,(1.0+1.8*ro),mode=1); 
    for u in (.435,.565): c.light(u,.155,.04,'#38aaff',2.4,mode=1); c.light(u,.155,.05,'#2f9aff',.4)
    r=rnd('sh',60); c.puffs([[(.2+.6*a)*c.asp,.35+.35*b+.10*((t*.3+d)%1),.5,.03+.06*((t*.3+d)%1),.70,.58,.48,.20*(.3+ro)*sin(pi*((t*.3+d)%1)),0,0,2,e*90+t*.2] for a,b,d,e,f,g in r]); c.fog(.12,'#a8949a',.5,2.4,.05,y0=.7,y1=.3,seed=4); c.dust(120,'#ffdcb0',.5,.0015,.02,.03)
# ---- Bloom ----
@shot('bloom_bulb_open_v1',1.35)
def _(c):
    t=c.t; T=c.T; c.cam((.44,.46,1.08),(.47,.40,1.40),par=(.03,.004),k=.16); o=ss(.5,2.8,t); br=sin(T*1.8)
    for i in range(6): c.warp(.10+.17*i,.78,.30,.36,.010*sin(T*1.7-i*1.1)+.005*sin(T*2.9-i*1.9),0,dep=(.05,.9))
    c.warp(.40,.42,.24,.26,.006*sin(T*.9),0,.03*sin(T*.9),.02*br); c.warp(.50,.46,.10,.12,.012*o,.012*o,.10*o,0); c.light(.41,.42,.24,'#ff5a7a',.25+.25*br,mode=1); c.light(.49,.36,.18,'#ffb0a0',.40*o); c.flow(.62,.22,.34,.24,vx=.10,vy=-.055,speed=.5,lum=(.3,2),soft=.5)
    c.sparks(.49,.36,150,'#ff9ab4',1.0*o,T,life=4,vel=.20,grav=-.02,dep=.9,rx=.03,spread=.75,ang=-.65,key='bo',size=.0026,streak=0); c.dust(90,'#ffd0b0',.6,.002,.03,-.01,wob=.03)
@shot('bloom_field_taken_v1',1.25)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.60,1.42),(.5,.47,1.05),par=(.035,-.012),k=-.2); g=ss(0,2.6,t)
    for i,(u,v,r) in enumerate(((.455,.48,.05),(.503,.44,.06),(.425,.545,.05),(.555,.525,.05),(.56,.59,.05),(.445,.61,.05))): b=.5+.5*sin(T*2.4-i*.9); c.warp(u,v,.05,.05,0,0,0,.10*b); c.light(u,v,r*1.3,'#ff6a90',.5+.8*b,mode=1); c.light(u,v,.10,'#ff2a5a',.20*b)
    c.warp(.5,.58,.2,.3,.006*sin(T*1.2),0,.03*sin(T*1.2),0); c.light(.5,.82,1,'#ff2a40',1.7,ry=.7,mode=2,ring=(T*.34)%1.4,wid=.14,dep=(.1,2)); c.light(.5,.8,1.4,'#ff2a40',.25+.25*sin(T*1.9),ry=.4,mode=1,dep=(.1,2)); c.flow(.5,.18,1.4,.26,vx=.04,speed=.2,dep=(-1,.1)); c.fog(.14,'#a05080',.45,2.4,.04,y0=.55,y1=.32,seed=2); c.dust(170,'#ffa0b8',.8,.0024,.02,-.03,wob=.03)
# ---- Skaari ----
@shot('skaari_fleet_front_v1',1.35)
def _(c):
    T=c.T; b=beat(T); c.cam((.5,.40,1.05),(.5,.30,1.55),par=(.008,.012),k=.34,ease=.2); c.shake=.15*b; c.flow(.5,.88,1.4,.26,vy=.05,vx=.01,speed=.25,dep=(-1,.4)); c.flow(.5,.62,1.4,.14,vx=.03,vy=-.03,lum=(.12,2),dep=(-1,.4),speed=.5)
    c.warp(.5,.28,.75,.42,0,.006*sin(T*.9),.006*sin(T*.7),0,dep=(.15,2))
    for i,(u,v) in enumerate(((.12,.42),(.23,.47),(.34,.55),(.66,.55),(.77,.47),(.88,.42))): c.warp(u,v,.12,.08,.006*sin(T*.8+i),.010*sin(T*1.1+i*2)); c.light(u,v,.09,'#ff3a20',.6+.8*b,mode=1)
    for u in (.42,.5,.575): c.light(u,.08,.22,'#ff2a18',.6+1.0*b,ry=.26,mode=1); c.light(u,.06,.16,'#ff2a18',.12+.18*b); c.flow(u,.04,.10,.16,vy=-.14,speed=1.2,soft=.4)
    c.light(.5,.45,.5,'#ff3a20',.3+.9*b,mode=1)
@shot('skaari_spears_down_v1',1.4)
def _(c):
    T=c.T; b=beat(T); c.shake=.5*b; c.cam((.5,.52,1.06),(.515,.36,1.62),par=(.012,.01),k=.28,d0=.4); w=T*7.3/2; c.warp(.515,.50,.17,.55,.005*sin(w),-.006*abs(sin(w)),.010*sin(w),dep=(.15,2)); c.warp(.50,.16,.10,.15,.004*sin(T*3),0,.05*sin(T*2.1),dep=(.1,2)); c.warp(.44,.52,.10,.4,.010*sin(w+1),0,.03*sin(w),dep=(.1,2))
    for i,(u,v) in enumerate(((.145,.78),(.22,.72),(.275,.68),(.32,.65),(.945,.80),(.86,.73),(.80,.70),(.755,.67))): c.light(u,v,.10,'#ffa050',.2+1.6*b,mode=1); c.light(u,v,.05,'#ffa050',.5*b); c.sparks(u,v,16,'#ffb060',1.0*b,T%.86,life=.6,vel=.24,grav=.7,dep=1.2,spread=1.2,key=f'ss{i}',size=.0013)
    for d in (-1,1):
        for j in range(3): c.warp(.5+d*(.40-.10*j),.45,.12,.5,0,-.012*b*(1-j*.2),0,0,dep=(.1,2))
    c.light(.5,.95,1.1,'#ff4a28',.7*b,ry=.4,mode=1); c.light(.72,.18,.5,'#ff3018',.4+.6*b,mode=1); c.fog(.10,'#b02418',.4,2.6,.03,.02,y0=0,y1=.7,seed=4); c.dust(150,'#ff8a40',.9,.0018,.02,-.05,wob=.02)
# ---- Mycelari ----
@shot('myco_threads_floor_v1',1.35)
def _(c):
    t=c.t; T=c.T; c.cam((.47,.72,1.40),(.505,.46,1.10),par=(.045,-.02),k=.16)
    for k in range(3): R=((t*.42+k/3)%1)*1.0; c.light(.455,.86,1,'#c890ff',2.6*(1-R)*ss(0,.1,R),mode=2,ring=R,wid=.07)
    c.light(.47,.80,.7,'#b070ff',.4+.2*sin(T*2),mode=1); c.light(.505,.30,.3,'#a070ff',.30*ss(2.4,4.4,t)); c.light(.505,.42,.35,'#ffc070',.4,ry=.12,mode=1); c.warp(.505,.28,.05,.2,0,0,0,0)
    for i,(u,v) in enumerate(((.20,.74),(.24,.80),(.71,.74),(.83,.78),(.90,.80),(.10,.42),(.22,.52))): c.light(u,v,.08,'#c89aff',.6+.6*sin(T*1.6+i*1.4),mode=1)
    c.fog(.22,'#6a7aa0',.6,2.4,.05,y0=.55,y1=.2,seed=3); c.dust(130,'#d8b8ff',.9,.0021,.008,-.028,wob=.03)
@shot('myco_caps_wake_v1',1.3)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.84,1.55),(.5,.44,1.05),par=(.03,-.02),k=-.22,ease=.2); times=[2.6,3.7,4.8,6.0]; age=min([t-k for k in times if t>=k] or [9]); w=exp(-age*1.1); wake=ss(.4,3.2,t)
    c.light(.5,.35,1.3,'#ffffff',.62*(1-wake),mode=3); c.warp(.5,.22,.62,.32,0,-.006*sin(T*1.1),0,.012*sin(T*1.1)+.018*w,dep=(.1,2))
    for i,(u,v) in enumerate(((.16,.45),(.81,.50),(.35,.58),(.22,.60),(.70,.65))): c.warp(u,v,.12,.10,0,-.006*sin(T*1.3+i),0,.03*sin(T*1.3+i)); c.light(u,v,.18,'#d090ff',(.4+.4*sin(T*1.3+i)+.7*w)*wake,mode=1)
    c.light(.5,.24,1,'#d08aff',1.2*w,mode=2,ring=age*.75,wid=.16); c.light(.5,.26,.75,'#d088ff',.30+.15*sin(T*1.4)+.5*w,mode=1); c.light(.5,.75,.6,'#7a9aff',.6+.4*sin(T*2),ry=.35,mode=1); c.light(.5,.26,.7,'#b060ff',.08+.18*w)
    c.fog(.15,'#6a5aa8',.5,2.4,.05,y0=.9,y1=.45,seed=5); c.dust(260,'#e8d8ff',1,.0022,.012,.035,wob=.03,key='snow'); c.dust(50,'#c090ff',.6,.0055,.01,.03,wob=.03,key='snow2')
# ---- Lumen ----
@shot('lumen_clouds_part_v1',1.3)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.50,1.05),(.5,.40,1.42),par=(.02,.012),k=.14); g=ss(.4,4.2,t); c.flow(.15,.3,.8,.5,vx=-.07,vy=-.012,dep=(-1,.3),speed=.25); c.flow(.85,.3,.8,.5,vx=.07,vy=-.012,dep=(-1,.3),speed=.25); water(c,.92); rain(c,.7*(1-ss(1.5,4.6,t)))
    c.warp(.525,.40,.32,.20,0,.016*g+.004*sin(T*1.2),0,.06*g); c.light(.52,.42,.34,'#ffffff',.7*(1-g),ry=.2,mode=3); c.light(.52,.42,.42,'#ffc070',1.4*g*(.85+.15*sin(T*1.25)),ry=.24,mode=1); c.light(.52,.42,.4,'#ffb060',.16*g,ry=.22); c.light(.5,.88,.3,'#ffb060',.8*g,ry=.12,mode=1); bolt(c,.30,.26,flick(t-.5),1); bolt(c,.75,.2,flick(t-1.7)*.7,2)
@shot('lumen_above_town_v1',1.3)
def _(c):
    T=c.T; c.cam((.44,.54,1.34),(.52,.46,1.05),par=(.05,-.008),k=-.18,d0=.5)
    for i,(u,v,r) in enumerate(((.515,.22,.36),(.22,.35,.16),(.805,.37,.17),(.095,.44,.05),(.345,.50,.05),(.675,.49,.05))):
        c.warp(u,v,r,r*.9,.008*sin(T*.5+i*2),-.014*sin(T*.62+i),.02*sin(T*.5+i),.045*sin(T*1.25+i*1.3)); c.light(u,v+.02,r*.8,'#ffb850',.30+.35*sin(T*1.25+i*1.3+.8),mode=1); c.light(u,v+.04,r*1.0,'#ffa838',.07+.04*sin(T*1.25+i*1.3+.8))
    c.warp(.515,.55,.16,.24,.012*sin(T*.9),0,.04*sin(T*.8),0,wave=.004,ph=T*2); c.flow(.515,.56,.05,.22,vy=.06,lum=(.4,2),speed=.9); water(c,.72,.003); c.light(.515,.72,.3,'#ffb040',.5+.3*sin(T*1.25),ry=.16,mode=1); c.flow(.5,.16,1.5,.3,vx=.03,dep=(-1,.08),speed=.2); c.dust(130,'#ffdc9a',.85,.0020,.008,-.022,wob=.03)
# ---- Remnant ----
@shot('rem_eye_wakes_v1',1.4)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.46,1.06),(.51,.43,1.55),par=(.02,.004),k=.18,ease=.2); f=.93+.07*sin(T*23); u=ss(1.1,2.3,t)*f
    c.light(.51,.43,.36,'#ffffff',.80*(1-u),ry=.42,mode=3); c.light(.51,.43,.34,'#ff3828',.8*u,ry=.40,mode=1); c.light(.51,.43,.5,'#ff1a10',.20*u); c.warp(.51,.43,.24,.28,.006*sin(T*.8),.004*sin(T*1.1),.16*sin(T*.4),-.10*ss(2.6,3.6,t))
    for j,(x,y,r) in enumerate(((.72,.13,.07),(.84,.26,.10),(.85,.55,.10),(.965,.35,.07),(.28,.38,.08),(.25,.60,.07),(.21,.48,.05))): g=ss(2.2+j*.18,2.4+j*.18,t)*f; c.light(x,y,r*1.2,'#ff2018',.42*g); c.light(x,y,r*.5,'#ff4030',.5*g)
    c.sparks(.33,.20,90,'#b8b4b0',.7,T,life=2.4,vel=.10,grav=.10,dep=.9,rx=.16,spread=.7,ang=2.4,key='ew',kind=1,size=.002,streak=.02); c.dust(60,'#c8c4c0',.4,.0016,-.02,.01)
@shot('rem_many_probes_v2',1.35)
def _(c):
    t=c.t; T=c.T; c.cam((.52,.56,1.50),(.5,.48,1.05),par=(.045,-.01),k=-.16,d0=.5); st=lambda k:max(0,sin(T*1.9+k))
    c.warp(.5,.36,.30,.24,.006*sin(T*.95),-.008*abs(sin(T*1.9)),.012*sin(T*.95),dep=(.3,2))
    for i,(u,v) in enumerate(((.27,.60),(.35,.58),(.40,.58),(.53,.62),(.60,.58),(.65,.58),(.74,.60))): c.warp(u,v,.11,.30,(.012 if i%2 else -.010)*st(i*1.7),-.018*st(i*1.7),0,0,dep=(.3,2))
    c.light(.504,.36,.09,'#ff2a20',1.2,mode=1); c.light(.504,.36,.16,'#ff1a10',.22*(.85+.15*sin(T*6)))
    for i,(u,v,r) in enumerate(((.127,.545,.05),(.21,.455,.03),(.044,.495,.02),(.762,.335,.03),(.858,.30,.024),(.966,.292,.02),(.87,.41,.045))): g=ss(1.0+i*.42,1.2+i*.42,t)*(.85+.15*sin(T*5+i)); c.warp(u,v,.07,.08,.004*sin(T*1.9+i),-.006*st(i*2.1),0,0); c.light(u,v,r*1.3,'#ff2018',1.6*g,mode=1); c.light(u,v,r*1.5,'#ff1a10',.55*g)
    c.fog(.5,'#8a8c94',.25,3,.05,y0=.95,y1=.62,seed=2)
# ---- Arbiters ----
@shot('arb_scales_v1',1.3)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.34,1.40),(.5,.48,1.05),par=(.02,.02),k=-.2,d0=.3); g=ss(.2,2.2,t); a=.035*sin(T*1.1)*exp(-t*.25)
    c.light(.5,.42,.55,'#ffffff',.85*(1-g),mode=3); c.warp(.5,.24,.34,.12,0,0,a,0); c.warp(.365,.42,.11,.24,0,-.6*a,0,0); c.warp(.635,.42,.11,.24,0,.6*a,0,0)
    c.light(.5,.23,.30,'#60b8ff',.30*g*(.85+.15*sin(T*2)),mode=1); c.light(.5,.23,.24,'#3a90ff',.14*g); c.light(.5,.62,1,'#5ab8ff',1.6*g,ry=.62,mode=2,ring=(t*.30)%1.2,wid=.10); c.flow(.5,.65,.5,.18,vy=.01,speed=.6,lum=(.12,2)); c.flow(.5,.10,1.3,.2,vx=.04,speed=.2,dep=(-1,.12))
    c.light(.12,.25,.7,'#ffc890',.3+.1*sin(T),mode=1); c.sparks(.5,.62,90,'#a8dcff',.8*g,T,life=4,vel=.08,grav=-.05,dep=.8,rx=.55,key='ar',size=.0021,streak=0); c.dust(80,'#ffe6c8',.5,.0016,.015,-.008)
@shot('arb_judge_face_v1',1.45)
def _(c):
    t=c.t; T=c.T; c.cam((.52,.52,1.08),(.50,.30,1.62),par=(.03,-.008),k=.16,d0=.5,ease=.2); c.warp(.49,.62,.42,.5,0,-.005*sin(T*1.2),0,.006*sin(T*1.2),dep=(.2,2)); hd=ss(1.2,3.6,t); c.warp(.495,.19,.15,.20,-.003*hd,.010*hd,-.035*hd+.006*sin(T*.7),0,dep=(.2,2)); bl=ss(4.0,4.12,t)-ss(4.2,4.5,t)
    for u in (.474,.538): c.warp(u,.178,.032,.030,0,.012*bl,0,0); c.light(u,.180,.024,'#ffffff',.5*bl,ry=.02,mode=3); c.light(u,.178,.020,'#9ad0ff',.5*hd,mode=1)
    g=.8+.4*sin(T*1.7); c.light(.685,.17,.13,'#3aa8ff',1.0*g,mode=1); c.light(.685,.17,.20,'#2f9cff',.24*g); c.light(.55,.72,.12,'#3aa8ff',.9*g,ry=.4,mode=1); c.flow(.5,.14,1.4,.3,vx=.035,speed=.2,dep=(-1,.1)); c.fog(.10,'#c0b4b8',.45,2.4,.05,y0=.8,y1=.4,seed=4); c.dust(110,'#fff0d8',.7,.0016,.012,-.010)
# ---- Archive ----
@shot('arch_gate_opens_v1',1.35)
def _(c):
    t=c.t; T=c.T; c.cam((.5,.58,1.06),(.5,.42,1.45),par=(.035,-.012),k=.22); g=ss(.6,3.4,t); b=.85+.15*sin(T*5)*sin(T*3.1)
    c.light(.5,.45,.34,'#ffffff',.55*(1-g),mode=3); c.flow(.5,.41,.34,.36,swirl=.30*g+.05,speed=.30,lum=(.28,2),soft=.35); c.warp(.5,.41,.36,.38,0,0,.07*sin(T*.7),.05*g); c.light(.5,.45,.05+.05*g,'#8ac8ff',.7*g*b,ry=.40); c.light(.5,.45,.3,'#5aa8ff',.9*g*b,ry=.5,mode=1); c.light(.5,.45,.55,'#3a90ff',.16*g*b)
    c.light(.5,.85,.5,'#4a9cff',1.6*g*b,ry=.3,mode=1); c.light(.5,.41,1,'#ffd890',1.6*g,mode=2,ring=.30+.03*sin(T),wid=.08); c.flow(.5,.88,1.2,.16,vy=.01,vx=.006,speed=.6,dep=(.3,2)); c.fog(.25,'#c8c0c8',.4,2.6,.05,y0=.72,y1=.45,seed=3); c.sparks(.5,.66,90,'#a8d4ff',.9*g,T,life=3.2,vel=.12,grav=-.06,dep=.5,rx=.3,key='pp',streak=0,size=.0020); c.dust(70,'#ffe8c8',.5,.0016,.015,-.01); c.warp(.06,.08,.35,.25,.006*sin(T*1.2),.003*sin(T*1.7),.01*sin(T)); c.light(.5,.45,.8,'#d8ecff',2.4*ss(4.0,5.2,t))
@shot('arch_avatar_near_v1',1.4)
def _(c):
    t=c.t; T=c.T; w=1-ss(0,1.6,t); c.cam((.52,.52,1.06),(.50,.40,1.38),par=(.035,-.006),k=.16,d0=.5,ease=.15); b=.8+.2*sin(T*2.3); re=ss(1.0,3.4,t); c.light(.54,.4,.8,'#d8ecff',1.6*w)
    c.warp(.54,.42,.36,.55,.004*sin(T*.9),-.006*sin(T*1.2),.012*sin(T*.7),.008*sin(T*1.2),dep=(.2,2)); c.warp(.36,.66,.20,.24,-.010*re,-.020*re+.004*sin(T*1.3),0,.10*re,dep=(.2,2)); c.warp(.545,.17,.12,.20,0,.004*sin(T*1.1),.04*sin(T*.6),0,dep=(.2,2)); c.flow(.54,.45,.30,.50,vy=-.05,vx=.01,lum=(.30,2),speed=.7,dep=(.2,2))
    c.light(.555,.49,.14,'#c0e4ff',.35*b); c.light(.555,.49,1,'#9ad0ff',1.3,mode=2,ring=(T*.36)%.9,wid=.10); c.light(.36,.68,.16,'#a8dcff',.22*re*b); 
    for i,(u,v) in enumerate(((.095,.38),(.225,.30),(.225,.52),(.21,.62),(.22,.84),(.70,.18),(.755,.51),(.765,.72),(.38,.90),(.12,.60))): c.warp(u,v,.09,.08,.014*sin(T*.8+i*1.7),.016*cos(T*.7+i*2.1),.22*sin(T*.8+i),0)
    c.flow(.5,.30,.95,.24,swirl=.08,lum=(.35,2),speed=.35,dep=(-1,.5)); c.sparks(.54,.75,110,'#c0e0ff',.9,T,life=3.4,vel=.13,grav=-.07,dep=1,rx=.35,key='pq',streak=0,size=.0021); c.dust(80,'#ffe8c0',.6,.0018,.012,-.012)
order('choir',[('choir_0',5.0,0),('choir_1',5.2,1.3),('choir_spiral_star_v1',6.0,1.5),('choir_spiral_two_v1',5.4,1.6),('choir_spiral_core_v1',4.2,1.3),('choir_3',4.8,1.2)])
order('maw',[('maw_0',5.0,0),('maw_fingers_v1',5.2,1.2),('maw_2',4.8,1.2),('maw_maw_erupt_v1',4.4,.25),('maw_maw_lunge_v1',3.4,.5)])
order('thal',[('thal_0',5.0,0),('thal_1',5.4,1.4),('thal_2',5.4,1.4),('thal_octopus_city_v1',7.8,1.8),('thal_octopus_eye_v1',5.4,1.4)])
order('lev',[('lev_0',4.6,0),('lev_1',5.6,1.4),('lev_lev_dark_v1',5.0,1.6),('lev_lev_over_v2',6.0,1.6),('pics_lev_strike',4.2,1.1),('lev_lev_mouth_v1',5.6,.9)])
order('stone',[('stone_orbit',4.6,0),('stone_impact',5.2,1.0),('stone_hero',5.4,1.5),('stone_beast_dig_v1',4.8,1.3),('stone_mine',4.4,1.2),('stone_beast_rear_v1',5.0,1.2),('stone_eye',4.8,1.2)])
order('bloom',[('bloom_0',4.8,0),('bloom_1',5.0,1.3),('bloom_bulb_open_v1',5.4,1.3),('bloom_2',5.4,1.4),('bloom_field_taken_v1',6.0,1.5)])
order('skaari',[('skaari_0',4.6,0),('skaari_1',5.0,1.3),('skaari_fleet_front_v1',4.6,1.2),('skaari_spears_down_v1',5.4,1.2),('skaari_3',7.4,1.3)])
order('myco',[('myco_0',5.2,0),('myco_1',4.6,1.3),('myco_threads_floor_v1',5.2,1.3),('myco_2',4.6,1.3),('myco_caps_wake_v1',9.0,1.4)])
order('lumen',[('lumen_0',4.6,0),('lumen_clouds_part_v1',5.6,1.5),('lumen_above_town_v1',5.8,1.5),('lumen_2',5.6,1.5),('lumen_3',5.8,1.4)])
order('rem',[('rem_0',5.0,0),('rem_1',4.8,1.3),('rem_eye_wakes_v1',5.0,1.4),('rem_2',4.8,1.3),('rem_many_probes_v2',5.6,1.3),('rem_0',5.0,1.2)])
order('arb',[('arb_0',5.0,0),('arb_1',6.8,1.4),('arb_scales_v1',5.4,1.4),('arb_2',5.6,1.4),('arb_judge_face_v1',7.0,1.5)])
order('arch',[('arch_0',6.4,0),('arch_1',4.8,1.4),('arch_gate_opens_v1',5.4,1.3),('arch_3',5.4,1.4),('arch_avatar_near_v1',7.0,1.5)])
