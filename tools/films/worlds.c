// gcc -O3 -march=native -ffast-math rm.c -o rm -lm ; ./rm scene > out.ppm
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float f; typedef struct{f x,y,z;}V;
#define W 1200
#define H 750
static inline V v(f a,f b,f c){V r={a,b,c};return r;} static inline V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sb(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V ml(V a,f s){return v(a.x*s,a.y*s,a.z*s);} static inline V mv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);} static inline f dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline f ln(V a){return sqrtf(dt(a,a));} static inline V nm(V a){return ml(a,1/(ln(a)+1e-9f));} static inline V mx(V a,V b,f t){return ad(ml(a,1-t),ml(b,t));}
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;} static inline f sm(f a,f b,f x){f t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline f h2(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777215.f;}
static f ns(f x,f y){f fx=floorf(x),fy=floorf(y);int a=fx,b=fy;f u=x-fx,w=y-fy;u=u*u*u*(u*(u*6-15)+10);w=w*w*w*(w*(w*6-15)+10);return (h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-w)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*w;}
static f fb(f x,f y,int o){f s=0,a=.5f;for(int i=0;i<o;i++){s+=a*ns(x,y);f t=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f+17;x=t+9;a*=.5f;}return s;}
static f rg(f x,f y,int o){f s=0,a=.5f,p=1;for(int i=0;i<o;i++){f n=1-fabsf(2*ns(x,y)-1);n*=n;s+=a*n*p;p=n;f t=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f+31;x=t+5;a*=.5f;}return s;}
static int S; typedef struct{int k;V p;f a,b,c;int m;f rot;}O; static O ob[400]; static int no=0;
static void put(int k,f x,f y,f z,f a,f b,f c,int m){O o={k,{x,y,z},a,b,c,m,0};ob[no++]=o;}
static f flat=0,seaL=-99;
static f ter(f x,f z,int o){ // ground height
 f d=sqrtf(x*x+(z-9)*(z-9)),q=sm(4,16,d); f g=fb(x*.35f,z*.35f,o)*.5f-.25f;
 switch(S){
  case 0:return g*.35f+q*rg(x*.05f+3,z*.05f,o)*2.2f*sm(14,45,z)-.05f;
  case 1:{f l=fabsf(fb(x*.13f+7,z*.13f,3)*2-.92f);return g*.6f+sm(.02f,.16f,l)*.55f-.42f+q*rg(x*.045f+9,z*.045f,o)*6*sm(16,60,z);}
  case 2:return g*.5f+q*rg(x*.05f+13,z*.05f,o)*3.4f*sm(13,50,z)+.25f*rg(x*.4f,z*.4f,4)*q;
  case 3:return g*.8f+q*rg(x*.028f+2,z*.028f,o)*13*sm(14,70,z);
  case 4:return g*.5f+(sm(-14,8,x)*.9f-.62f)*sm(5,30,fabsf(z-9)+fabsf(x)*.7f)*1.0f+sm(6,30,x)*rg(x*.06f,z*.06f,o)*3.f-.02f;
  case 5:return -9;
  case 6:return g*.7f+q*(fb(x*.06f+4,z*.06f,o)*7-2.2f)*sm(12,50,z);
  case 7:return g*.4f+q*rg(x*.04f+21,z*.04f,o)*4*sm(16,60,z);
  case 9:return g*.6f+q*rg(x*.045f+5,z*.045f,o)*3.6f*sm(13,50,z)+.12f*rg(x*.5f,z*.5f,4);
  case 10:return g*.45f+q*rg(x*.05f+17,z*.05f,o)*3.f*sm(13,50,z)+.22f*rg(x*.4f,z*.4f,4)*q;
  case 11:return g*.9f+q*rg(x*.06f+27,z*.06f,o)*2.6f*sm(10,30,z);
  default:return -99;}
}
static f bump(f x,f z){return 0;}
static V rotp(V p,f a){f c=cosf(a),s=sinf(a);return v(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}
static f sd(V p,int*mi){ f d=1e9;*mi=0; for(int i=0;i<no;i++){O*o=ob+i;V q=sb(p,o->p);f R=o->a+o->b+o->c+1;f far=ln(q)-R*1.5f;if(far>d)continue;f e;if(o->rot)q=rotp(q,o->rot);
  switch(o->k){case 0:e=fmaxf(ln(v(q.x,q.y*o->b,q.z))-o->a,-q.y-.15f);break; // dome
   case 1:{f r=sqrtf(q.x*q.x+q.z*q.z)-o->a,y=fabsf(q.y-o->b*.5f)-o->b*.5f;e=fminf(fmaxf(r,y),0)+sqrtf(fmaxf(r,0)*fmaxf(r,0)+fmaxf(y,0)*fmaxf(y,0))-.01f;}break; // cylinder, height b
   case 2:{f a=fabsf(q.x)-o->a,b=fabsf(q.y-o->b*.5f)-o->b*.5f,c=fabsf(q.z)-o->c;e=fminf(fmaxf(a,fmaxf(b,c)),0)+ln(v(fmaxf(a,0),fmaxf(b,0),fmaxf(c,0)))-.012f;}break;
   case 3:{f r=sqrtf(q.x*q.x+q.z*q.z)-o->a;e=sqrtf(r*r+q.y*q.y)-o->b;}break; // ring
   case 4:{f t=cl(q.x/o->a,-1,1);V w=v(q.x-t*o->a,q.y,q.z);e=ln(w)-o->b;}break; // tube along x
   case 5:{f h=cl(q.y/o->b,0,1),bx=o->c*h*h*o->b;V w=v(q.x-bx,q.y-h*o->b,q.z);e=ln(w)-o->a*(1.1f-h*.7f);}break; // stalk, bent by c
   case 6:e=ln(v(q.x,q.y*o->b,q.z))-o->a;break; // ball
   default:{f r=sqrtf(q.x*q.x+q.z*q.z),a6=atan2f(q.z,q.x),k=1.047197f;a6=fmodf(a6+6.283f,k)-k/2;f hx=r*cosf(a6)-o->a,y=fabsf(q.y)-o->b;e=fmaxf(hx,y);} } // hexagon deck
  if(e<d){d=e;*mi=o->m*1000+i;}} return d;}
static V sunD,sunC,skyT,skyH,fogC;static f fogK,sunS;
static V giant(V d,V c,f r,V o,V*nn,int*hit){f b=dt(d,c);*hit=0;f q=1-b*b,s=sinf(r);if(b>0&&q<s*s){f z=sqrtf(1-q/(s*s));V side=sb(d,ml(c,b));V n=nm(ad(ml(side,1/s),ml(c,-z)));*nn=n;*hit=1;}return o;}
static V bands(V n,V a,V b,V c,f k){f w=n.y*k+fb(n.x*3+n.z*2,n.y*14,5)*1.3f;f s=.5f+.5f*sinf(w*2);f t=fb(n.x*5+8,n.y*30,4);return mx(mx(a,b,s),c,sm(.45f,.75f,t)*.6f);}
static V sky(V d,int full){ f y=fmaxf(d.y,0);V c=mx(skyH,skyT,1-expf(-y*4.2f));f sn=fmaxf(dt(d,sunD),0);c=ad(c,ml(sunC,powf(sn,900/sunS)*3*(sunS>0)+powf(sn,24)*.16f+powf(sn,5)*.10f));
 f dark=1-cl((skyT.x+skyT.y+skyT.z)*(S==4||S==1?5.2f:2.2f),0,1);if(dark>0&&d.y>0){f u=atan2f(d.x,d.z)*160,w=d.y*170;int a=floorf(u),b=floorf(w);f h=h2(a+91,b);if(h>.985f){f dx=u-a-.5f,dy=w-b-.5f;c=ad(c,ml(v(.9f,.95f,1),expf(-(dx*dx+dy*dy)*14)*(h-.985f)*66*dark));}f m=fb(d.x*3+4,d.y*4+d.z,5);c=ad(c,ml(v(.10f,.09f,.16f),dark*sm(.5f,.8f,m)*.5f));}
 int hit;V n; 
 if(S==0||S==8||S==9){V gc=nm(v(-.42f,.30f,1));if(S==0||S==9){giant(d,gc,.30f,c,&n,&hit);if(hit){V k=bands(n,v(.80f,.55f,.34f),v(.95f,.82f,.62f),v(.6f,.30f,.18f),9);f l=cl(dt(n,nm(v(.75f,.35f,-.55f))),0,1);c=ad(ml(k,l*1.1f),ml(c,.25f));}
   // its rings
   if(S==9)goto noring;V e=nm(v(.18f,1,-.10f));f t=dt(gc,e)/(dt(d,e)+1e-6f);V p=sb(ml(d,t),gc);f r=ln(p)/.30f;if(t>0&&r>1.35f&&r<2.25f&&(t<1||!hit)){f k=.35f+.65f*ns(r*26,1);f al=k*sm(1.35f,1.45f,r)*(1-sm(2.1f,2.25f,r))*.75f;if(fabsf(r-1.86f)<.03f)al*=.1f;c=mx(c,v(.85f,.74f,.6f),al);}noring:;}}
 if(S==4){V gc=nm(v(-.50f,.13f,1));f b=dt(d,gc);f q=acosf(cl(b,-1,1))/.17f;if(q<1.0f){f z=sqrtf(1-q*q);f g=fb(d.x*40,d.y*40,5);V k=ad(ml(v(1,.36f,.16f),.75f+.5f*z),ml(v(.5f,.3f,.1f),sm(.5f,.75f,g)*.7f));c=mx(c,k,1-sm(.985f,1,q));}else c=ad(c,ml(v(1,.28f,.12f),expf(-(q-1)*3.2f)*.55f));
   f an=atan2f(d.y-gc.y,d.x-gc.x);f R=q-1.22f-.12f*sinf(an*2+1);if(an>.2f&&an<1.9f)c=ad(c,ml(v(1,.6f,.4f),expf(-R*R*260)*.8f*sm(.2f,.5f,an)*(1-sm(1.5f,1.9f,an))));}
 if(S==1){V gc=nm(v(.45f,.20f,1));f q=acosf(cl(dt(d,gc),-1,1))/.20f;if(q<1){f g=fb(d.x*30,d.y*30,5);c=mx(c,ad(v(1.5f,.95f,.45f),ml(v(1,.5f,.1f),g*.8f)),1-sm(.96f,1,q));}else c=ad(c,ml(v(1.2f,.5f,.16f),expf(-(q-1)*2.6f)*.6f));}
 if(S==6){V a=nm(v(-.38f,.36f,1)),b=nm(v(-.16f,.47f,1));for(int i=0;i<2;i++){giant(d,i?b:a,i?.028f:.06f,c,&n,&hit);if(hit){f l=cl(dt(n,nm(v(.6f,.4f,-.5f))),0,1);c=ad(ml(c,.85f),ml(v(.85f,.82f,.9f),l*(.5f+.3f*fb(n.x*5,n.y*5,4))));}}}
 if(S==11)return ad(ml(skyH,1-sm(0,.5f,d.y)*.2f),ml(v(.05f,.22f,.30f),powf(cl(d.y+.1f,0,1),1.5f)*(.6f+.8f*fb(atan2f(d.x,d.z)*9,1,3))));
 if(full&&S!=0&&S!=8&&S!=9){f cy=(S==5?1.f:S==6?.8f:S==3?1.3f:S==2?1.2f:.5f);if(d.y>.01f){f t=1/(d.y+.09f);f m=fb(d.x*t*1.1f+S*7,d.z*t*1.1f,6);f k=sm(.46f,.72f,m)*cy*.55f*sm(.0f,.16f,d.y);V cc=mx(ad(ml(skyH,.75f),ml(sunC,.32f)),ml(skyT,1.2f),sm(.5f,.85f,m)*.6f);c=mx(c,cc,cl(k,0,.85f));}}
 return c;}
static f march(V o,V d,f tm,int*mi){f t=.02f;*mi=-1;for(int i=0;i<260&&t<tm;i++){V p=ad(o,ml(d,t));int m;f a=p.y-ter(p.x,p.z,t<30?7:5),b=sd(p,&m);f e=a*.55f<b?a*.55f:b;if(e<.0012f*t+.0005f){*mi=a*.55f<b?0:m;return t;}t+=e;}return -1;}
static f shadow(V o,V d){f r=1,t=.05f;for(int i=0;i<60&&t<30;i++){V p=ad(o,ml(d,t));int m;f a=(p.y-ter(p.x,p.z,4))*.6f,b=sd(p,&m);f e=fminf(a,b);if(e<.001f)return 0;r=fminf(r,9*e/t);t+=cl(e,.03f,2);}return cl(r,0,1);}
static V lamp[24],lampC[24];static int nl=0;static void lt(f x,f y,f z,f r,f g,f b){lamp[nl]=v(x,y,z);lampC[nl++]=v(r,g,b);}
static V shade(V o,V d,int dep);
static V windows(V p,V n,int id,f sz,V base,V glow){f u=fabsf(n.y)>.7f?9:(fabsf(n.x)>fabsf(n.z)?p.z:p.x)/sz,w=p.y/sz;if(u==9)return base;f a=u-floorf(u),b=w-floorf(w);f on=h2((int)floorf(u)+id*7,(int)floorf(w)+3)>.42f;f k=(a>.22f&&a<.78f&&b>.25f&&b<.72f)*on;return mx(base,glow,k);}
static V surf(V p,V d,V n,int mi,f t,int dep){ V al,em=v(0,0,0);f rf=0,sp=.05f;int m=mi/1000,id=mi%1000;
 if(mi==0){f sl=1-n.y,g=fb(p.x*2.3f,p.z*2.3f,5),g2=fb(p.x*.5f+30,p.z*.5f,4);
  switch(S){case 0:{al=mx(v(.60f,.74f,.86f),v(.88f,.93f,.97f),g);f c=1-sm(0,.05f,fabsf(rg(p.x*.16f,p.z*.16f,3)-.52f));al=mx(al,v(.22f,.45f,.62f),c*.55f);rf=.16f*(1-g*.6f);sp=.5f;f tn=expf(-((p.x-.2f)*(p.x-.2f)*.10f+(p.z-9)*(p.z-9)*.16f));f cells=ns(p.x*2.2f,p.z*2.2f);em=ml(v(1.0f,.52f,.18f),tn*(.30f+1.1f*sm(.45f,.8f,cells))*.8f);}break;
   case 1:al=mx(v(.055f,.045f,.045f),v(.16f,.12f,.11f),g*g2*2);{f h=p.y+.34f;f k=1-sm(-.02f,.10f,h);f cr=sm(.42f,.62f,fb(p.x*1.6f,p.z*1.6f,5));em=ml(v(2.6f,.62f,.09f),k*(.35f+.9f*(1-cr)));}break;
   case 9:al=mx(v(.42f,.34f,.10f),v(.78f,.66f,.26f),g);al=mx(al,v(.30f,.13f,.06f),sm(.52f,.70f,g2)*.8f);al=mx(al,v(.86f,.84f,.70f),sm(.60f,.75f,fb(p.x*1.1f+8,p.z*1.1f,4))*.7f);break;
   case 11:al=mx(v(.16f,.17f,.15f),v(.34f,.34f,.28f),g);break;
   case 10:case 2:al=mx(v(.075f,.072f,.075f),v(.20f,.19f,.185f),g*1.1f);{f s=h2((int)floorf(p.x*26),(int)floorf(p.z*26));if(s>.978f){al=v(.7f,.85f,.95f);sp=1.6f;rf=.2f;}}break;
   case 3:al=mx(v(.30f,.24f,.19f),v(.50f,.42f,.33f),g);al=mx(al,v(.24f,.20f,.18f),sm(.15f,.5f,sl));break;
   case 4:{al=mx(v(.36f,.22f,.16f),v(.55f,.36f,.24f),g);f ic=sm(5,12,p.x+3*g2);al=mx(al,v(.80f,.78f,.82f),ic);}break;
   case 6:al=mx(v(.10f,.24f,.16f),v(.26f,.42f,.20f),g);al=mx(al,v(.36f,.16f,.42f),sm(.5f,.68f,g2)*.7f);al=mx(al,v(.32f,.30f,.30f),sm(.25f,.55f,sl));break;
   case 7:{f q=sm(-3.f,3.f,p.x+.8f*g2);al=mx(mx(v(.62f,.36f,.18f),v(.78f,.52f,.30f),g),mx(v(.16f,.18f,.26f),v(.30f,.33f,.42f),g),q);}break; default:al=v(.5f,.5f,.5f);} }
 else switch(m){
  case 1:{al=v(.20f,.28f,.32f);rf=.35f;sp=1.6f;f a=atan2f(p.z-ob[id].p.z,p.x-ob[id].p.x),y=(p.y-ob[id].p.y)/ob[id].a;f r1=fabsf(fmodf(a*4/3.14159f+8,1)-.5f),r2=fabsf(fmodf(y*3.2f+4,1)-.5f);if(r1<.03f||r2<.04f){al=v(.7f,.72f,.75f);rf=.05f;}else{f l=fb(p.x*7,p.y*9+p.z*5,3);em=ad(ml(v(1,.62f,.26f),.28f+1.4f*sm(.5f,.72f,l)*(1-y*.7f)),ml(v(.12f,.4f,.12f),(1-y)*.35f));}}break; // glass dome, lived in
  case 2:al=v(.78f,.79f,.80f);sp=.5f;al=windows(p,n,id,.17f,al,v(.2f,.2f,.2f));em=windows(p,n,id,.17f,v(0,0,0),v(1.7f,1.05f,.45f));break; // white building
  case 3:{al=v(.86f,.86f,.84f);sp=.7f;f a=atan2f(p.z-ob[id].p.z,p.x-ob[id].p.x)*ob[id].a*3.2f,y=p.y*3.4f;y=y;a+=.5f*((int)floorf(y)&1);f e=fminf(fminf(a-floorf(a),1-(a-floorf(a))),fminf(y-floorf(y),1-(y-floorf(y))));if(e<.05f)al=v(.22f,.20f,.20f);em=ml(v(1.6f,.34f,.06f),expf(-fmaxf(p.y-ob[id].p.y,0)*5.5f)*.75f);if(p.y-ob[id].p.y>.25f&&p.y-ob[id].p.y<.45f&&fmodf(a*.25f+40,1)<.35f)em=v(.5f,1.2f,1.6f);}break; // ceramic
  case 4:al=v(.42f,.44f,.47f);sp=.6f;rf=.08f;break; // steel
  case 5:al=v(.05f,.05f,.055f);em=ml(v(1.8f,.30f,.05f),sm(.6f,1.6f,p.y));break; // cooling fin
  case 6:al=v(.33f,.30f,.27f);al=windows(p,n,id,.30f,al,v(.2f,.2f,.2f));em=windows(p,n,id,.30f,v(0,0,0),v(1.8f,1.2f,.55f));break; // squat stone building
  case 7:al=v(.25f,.62f,.22f);al=mx(al,v(.12f,.36f,.10f),fb(p.x*6,p.z*6,4));break; // garden
  case 8:{f h=p.y;al=mx(v(.16f,.05f,.22f),v(.42f,.16f,.50f),cl(h*.5f,0,1));em=ml(v(.5f,.12f,.6f),.10f+cl(h*.3f,0,.4f));}break; // violet plant
  case 9:al=v(.2f,.6f,.6f);em=v(.15f,1.1f,1.25f);break; // glowing bulb
  case 10:{al=v(.55f,.40f,.20f);rf=.15f;sp=1;V q=sb(p,ob[id].p);f y=q.y/ob[id].a;f a=atan2f(q.z,q.x);f ce=ns(a*14,y*16);f ed=sm(.35f,.5f,ce)*(1-sm(.5f,.65f,ce));em=ad(ml(v(1.9f,1.05f,.35f),(.18f+.6f*ed)*(1.15f-y)),ml(v(.25f,.4f,.9f),.12f+.2f*cl(y,0,1)));}break; // Lumen envelope
  case 11:{al=v(.36f,.38f,.40f);sp=.9f;rf=.06f;V q=sb(p,ob[id].p);f a=atan2f(q.z,q.x)*8/3.14159f,y=q.y/ob[id].a;f u=a-floorf(a)-.5f,w=(y-.34f)*3.4f;f r=sqrtf(u*u+w*w);if(r<.24f)em=v(2.1f,1.25f,.5f);else if(r<.32f)al=v(.75f,.62f,.35f);f rb=fabsf(fmodf(a*.5f+20,1)-.5f);if(rb<.03f)al=ml(al,1.6f);}break; // steel sea-floor dome
  default:al=v(.6f,.6f,.6f);}
 f sh=shadow(ad(p,ml(n,.02f)),sunD),df=cl(dt(n,sunD),0,1)*sh;f ao=1;for(int i=1;i<5;i++){f h=.09f*i;V q=ad(p,ml(n,h));int k;f e=fminf(sd(q,&k),(q.y-ter(q.x,q.z,5)));ao-=(h-e)*.62f/i;}ao=cl(ao,.12f,1);
 V am=ad(ml(skyT,.55f+.5f*n.y),ml(skyH,.40f));V c=mv(al,ad(ml(sunC,df*1.25f),ml(am,ao)));V hv=nm(sb(sunD,d));c=ad(c,ml(sunC,powf(cl(dt(n,hv),0,1),46)*sp*sh));
 for(int i=0;i<nl;i++){V l=sb(lamp[i],p);f r=ln(l);c=ad(c,ml(mv(al,lampC[i]),cl(dt(n,ml(l,1/r))+.25f,0,1)/(1+r*r*.7f)*ao));}
 if(rf>0&&dep<1){V r=sb(d,ml(n,2*dt(d,n)));f fr=rf+(1-rf)*powf(1-cl(-dt(d,n),0,1),5)*.5f;c=mx(c,shade(ad(p,ml(n,.03f)),r,dep+1),fr);}
 return ad(c,em);}
static V shade(V o,V d,int dep){ int mi;f tw=-1;if(seaL>-50&&d.y<-1e-4f)tw=(seaL-o.y)/d.y;f far=dep?40:150;f t=march(o,d,tw>0&&tw<far?tw:far,&mi);V c;
 if(t<0&&tw>0){V p=ad(o,ml(d,tw));f amp=.10f/(1+tw*.05f);f x=p.x,z=p.z;f e=.06f+tw*.004f;
#define WV(a,b) (fb((a)*.9f,(b)*1.5f,5)+.45f*fb((a)*3.1f+9,(b)*4.4f,4))
  f h0=WV(x,z);V n=nm(v(-(WV(x+e,z)-h0)/e*amp*3,1,-(WV(x,z+e)-h0)/e*amp*3));V r=sb(d,ml(n,2*dt(d,n)));r.y=fabsf(r.y);f fr=.03f+.97f*powf(1-cl(-dt(d,n),0,1),5);V deep=S==5?v(.015f,.10f,.17f):S==4?v(.05f,.05f,.07f):v(.03f,.10f,.14f);V rc=dep?sky(r,1):shade(ad(p,v(0,.03f,0)),r,1);c=mx(ad(deep,ml(sunC,.03f)),rc,fr);c=ad(c,ml(sunC,powf(cl(dt(r,sunD),0,1),260)*2));f fo=sm(.80f,.98f,h0);c=mx(c,ad(ml(skyH,.6f),ml(sunC,.35f)),fo*.5f);t=tw;}
 else if(t<0)return sky(d,1);
 else {V p=ad(o,ml(d,t)),n;if(mi==0){f e=.0035f*t+.004f;int oc=t<14?9:t<40?7:5;n=nm(v(ter(p.x-e,p.z,oc)-ter(p.x+e,p.z,oc),2*e,ter(p.x,p.z-e,oc)-ter(p.x,p.z+e,oc)));}else{f e=.002f;int k;n=nm(v(sd(ad(p,v(e,0,0)),&k)-sd(sb(p,v(e,0,0)),&k),sd(ad(p,v(0,e,0)),&k)-sd(sb(p,v(0,e,0)),&k),sd(ad(p,v(0,0,e)),&k)-sd(sb(p,v(0,0,e)),&k)));}c=surf(p,d,n,mi,t,dep);}
 f fg=1-expf(-t*fogK);V fc=mx(fogC,ad(fogC,ml(sunC,.35f)),powf(cl(dt(d,sunD),0,1),6));return mx(c,fc,fg);}
static void town(f x,f z,int dome,int bl,f s){f y;for(int i=0;i<4;i++){f a=i*2.2f+.5f,r=i?1.5f*s:0;f X=x+cosf(a)*r,Z=z+sinf(a)*r;y=ter(X,Z,6);if(S==5)y=seaL+.25f;f R=(i?.62f-.08f*i:.95f)*s;put(0,X,y-.05f,Z,R,1,0,dome);put(3,X,y+.02f,Z,R+.03f,.05f,0,4);lt(X,y+.4f,Z-R-.3f,1.0f,.55f,.22f);if(i)put(4,(X+x)/2,y+.10f,(Z+z)/2,r*.5f,.11f,0,4),ob[no-1].rot=atan2f(Z-z,X-x);}}
int main(int c,char**a){S=atoi(a[1]);V eye=v(0,1.15f,0),look=v(0,1.0f,9);f fov=1.05f;sunS=1;
 switch(S){
 case 0:sunD=nm(v(.7f,.42f,-.45f));sunC=v(.95f,.92f,.88f);skyT=v(.008f,.012f,.028f);skyH=v(.03f,.05f,.09f);fogC=v(.05f,.08f,.13f);fogK=.006f;put(1,.2f,ter(.2f,9,6)-.1f,9,.42f,.55f,0,4);put(0,.2f,ter(.2f,9,6)+.42f,9,.40f,1,0,1);put(1,1.5f,ter(1.5f,9.6f,6),9.6f,.05f,2.3f,0,4);put(6,1.5f,ter(1.5f,9.6f,6)+2.35f,9.6f,.07f,1,0,9);put(2,-1.6f,ter(-1.6f,8.4f,6)-.05f,8.4f,.35f,.34f,.25f,2);put(1,-3.1f,ter(-3.1f,10,6)-.1f,10,.26f,1.0f,0,4);put(1,-3.7f,ter(-3.7f,10.4f,6)-.1f,10.4f,.26f,1.2f,0,4);lt(.2f,.9f,8.2f,1.2f,.7f,.3f);lt(-1.6f,.7f,7.8f,1.2f,.7f,.3f);break;
 case 1:sunD=nm(v(.45f,.24f,1));sunC=v(1.0f,.48f,.20f);skyT=v(.11f,.035f,.04f);skyH=v(.62f,.20f,.07f);fogC=v(.36f,.11f,.05f);fogK=.013f;town(.0f,8.6f,3,2,1);for(int i=0;i<6;i++){f x=2.4f+.26f*i;put(2,x,ter(x,8.3f,5)-.1f,8.3f,.035f,1.75f,.5f,5);}for(int i=0;i<5;i++)lt(-4+2*i,.0f,5.2f+(i&1)*2,1.6f,.4f,.06f);eye.y=1.35f;break;
 case 2:sunD=nm(v(-.6f,.32f,.55f));sunC=v(1.0f,.72f,.40f);skyT=v(.36f,.25f,.13f);skyH=v(.72f,.53f,.28f);fogC=v(.60f,.44f,.24f);fogK=.013f;town(-.7f,8.6f,1,2,1);for(int i=0;i<3;i++){f x=2.1f+.75f*i,z=9.2f-.3f*i,y=ter(x,z,5)-.1f;put(1,x,y,z,.22f,2.5f,0,2);put(3,x,y+2.5f,z,.24f,.06f,0,4);put(3,x,y+1.2f,z,.24f,.04f,0,4);}for(int i=0;i<4;i++)put(6,3.1f+.42f*i,ter(3.1f+.42f*i,7.2f,5)+.2f,7.2f,.2f,1,0,2);break;
 case 3:sunD=nm(v(.55f,.38f,.35f));sunC=v(1.05f,.86f,.62f);skyT=v(.20f,.27f,.36f);skyH=v(.62f,.58f,.52f);fogC=v(.50f,.48f,.46f);fogK=.012f;for(int i=0;i<6;i++){f x=-3.4f+1.35f*i,z=9+1.1f*sinf(i*2.1f),y=ter(x,z,6)-.12f;put(2,x,y,z,.62f,.75f+.3f*(i%3),.55f,6);for(int k=-1;k<2;k+=2)put(2,x+k*.66f,y,z-.5f,.10f,.55f+.2f*(i%3),.14f,4);lt(x,y+.4f,z-1,1.1f,.65f,.28f);}put(2,-1,ter(-1,6.4f,6)-.05f,6.4f,.05f,.30f,.05f,4);break;
 case 4:sunD=nm(v(-.50f,.16f,1));sunC=v(1.05f,.34f,.17f);skyT=v(.10f,.045f,.075f);skyH=v(.50f,.19f,.14f);fogC=v(.34f,.14f,.13f);fogK=.012f;seaL=-.42f;town(1.2f,8.4f,1,2,.95f);put(2,3.7f,ter(3.7f,8,6)-.1f,8,.6f,.35f,.4f,6);break;
 case 5:sunD=nm(v(.5f,.45f,.6f));sunC=v(1.1f,1.0f,.82f);skyT=v(.12f,.30f,.62f);skyH=v(.58f,.74f,.88f);fogC=v(.55f,.70f,.84f);fogK=.008f;seaL=-.35f;{f P[5][3]={{0,9,1.9f},{-3.7f,10.6f,1.25f},{3.5f,10.2f,1.35f},{-2.3f,6.9f,.85f},{2.7f,7.1f,.75f}};for(int i=0;i<5;i++){f x=P[i][0],z=P[i][1],r=P[i][2];put(7,x,-.12f,z,r,.16f,0,4);put(7,x,.06f,z,r*.93f,.03f,0,i==0||i==3?2:7);put(4,x*.5f,-.02f,(z+9)/2,ln(v(x,0,z-9))*.5f,.06f,0,4);ob[no-1].rot=atan2f(z-9,x);if(i==0){put(0,0,.08f,9.2f,.8f,1,0,1);put(1,-1,.08f,9,.26f,1.5f,0,2);put(1,.95f,.08f,8.7f,.22f,1.05f,0,2);put(1,-.55f,.08f,8.1f,.2f,.6f,0,2);}else if(i<3){put(1,x,.05f,z,.035f,2.2f,0,2);for(int k=0;k<3;k++){f an=k*2.0944f+i;for(int q=1;q<7;q++)put(6,x+cosf(an)*q*.13f,2.25f+sinf(an)*q*.13f,z-.06f,.045f,1,0,2);}put(0,x+.45f,.08f,z-.3f,.32f,1,0,1);}else put(0,x,.08f,z,.38f,1,0,1);}}eye.y=1.5f;look.y=.9f;break;
 case 6:sunD=nm(v(.6f,.32f,.5f));sunC=v(1.0f,.88f,.66f);skyT=v(.10f,.30f,.34f);skyH=v(.56f,.74f,.60f);fogC=v(.46f,.64f,.54f);fogK=.014f;town(.4f,9.4f,1,2,.95f);for(int i=0;i<34;i++){f x=(h2(i,3)-.5f)*13,z=4.2f+h2(i,7)*11;if(fabsf(x-.4f)<2.5f&&z>6)x+=x>.4f?2.7f:-2.7f;f y=ter(x,z,6)-.05f,hh=.6f+1.7f*h2(i,11)*(z>7?1:.55f);put(5,x,y,z,.075f+.03f*h2(i,5),hh,(h2(i,9)-.5f)*.7f,8);f bx=ob[no-1].c*hh;put(6,x+bx,y+hh+.08f,z,.10f+.16f*h2(i,13),1.9f-h2(i,17),0,i%3?8:9);if(i%3==0)lt(x+bx,y+hh+.1f,z-.3f,.1f,.7f,.8f);if(nl>20)nl=20;}break;
 case 7:sunD=nm(v(-1,.10f,.55f));sunC=v(1.3f,.62f,.26f);skyT=v(.10f,.09f,.18f);skyH=v(.52f,.28f,.20f);fogC=v(.34f,.20f,.18f);fogK=.012f;{for(int k=0;k<2;k++)put(4,0,.0f,8.2f+k*1.0f,40,.05f,0,4);for(int i=-7;i<8;i++){f x=i*1.05f+.2f;put(2,x,.12f,8.7f,.46f,.30f,.55f,4);if((i+20)%3==0)put(0,x,.42f,8.7f,.46f,1,0,1);else put(2,x,.42f,8.7f,.34f,.45f+.35f*((i+20)%4),.4f,2);if(i%2==0&&nl<20)lt(x,.5f,7.6f,1.1f,.62f,.26f);}}eye=v(-2.2f,1.25f,.6f);look=v(1.0f,1.0f,9);break;
 case 8:sunD=nm(v(.55f,.20f,.8f));sunC=v(1.15f,.80f,.48f);skyT=v(.16f,.14f,.24f);skyH=v(.86f,.62f,.42f);fogC=v(.80f,.56f,.38f);fogK=.007f;{for(int i=0;i<3;i++){f x=i==0?0:i==1?-6.2f:6.6f,y=i==0?1.7f:i==1?3.1f:2.7f,z=i==0?9:19+i*4,r=i==0?1.75f:1.6f;put(6,x,y,z,r,1.45f,0,10);put(3,x,y-r*.86f,z,r*.62f,.08f,0,2);put(1,x,y-r*1.12f,z,r*.52f,.20f,0,2);put(0,x,y-r*.92f,z,r*.36f,1,0,1);put(1,x,-4,z,.03f,y-r*1.1f+4,0,4);lt(x,y-r*1.2f,z-1.6f,1.3f,.75f,.3f);}}look.y=1.25f;break;
 case 9:sunD=nm(v(.7f,.40f,-.40f));sunC=v(1.0f,.94f,.84f);skyT=v(.010f,.010f,.020f);skyH=v(.05f,.04f,.05f);fogC=v(.10f,.08f,.06f);fogK=.005f;town(1.2f,8.8f,1,2,.9f);break;
 case 10:sunD=nm(v(.55f,.34f,.5f));sunC=v(1.05f,.78f,.50f);skyT=v(.26f,.17f,.12f);skyH=v(.66f,.42f,.24f);fogC=v(.44f,.29f,.18f);fogK=.008f;town(-1.6f,8.8f,1,2,.95f);{f y=ter(2.2f,8.6f,5)-.1f;put(2,2.2f,y,8.6f,.75f,.75f,.5f,2);put(1,2.5f,y,9.2f,.17f,3.0f,0,2);put(3,2.5f,y+2.9f,9.2f,.19f,.06f,0,4);for(int i=0;i<5;i++)put(1,1.2f+.44f*i,ter(1.2f+.44f*i,7.3f,5)-.1f,7.3f,.16f,.85f,0,4);lt(2.2f,y+.5f,7.6f,1.1f,.62f,.26f);}break;
 case 11:sunD=nm(v(.1f,1,.15f));sunC=v(.10f,.30f,.36f);skyT=v(.02f,.10f,.15f);skyH=v(.015f,.085f,.125f);fogC=v(.012f,.075f,.11f);fogK=.052f;{f P[5][3]={{.1f,8.2f,1.15f},{-3.0f,9.4f,.85f},{3.1f,9.2f,.9f},{-1.7f,6.6f,.5f},{2.0f,6.4f,.45f}};for(int i=0;i<5;i++){f x=P[i][0],z=P[i][1],r=P[i][2],y=ter(x,z,6);put(0,x,y-.05f,z,r,1,0,11);put(3,x,y+.04f,z,r+.05f,.08f,0,4);lt(x,y+.4f,z-r-.35f,1.3f,.8f,.32f);if(i){put(4,x*.5f+.05f,y+.12f,(z+8.2f)/2,ln(v(x-.1f,0,z-8.2f))*.5f,.13f,0,4);ob[no-1].rot=atan2f(z-8.2f,x-.1f);}}put(4,-1.0f,1.75f,7.4f,.30f,.15f,0,2);lt(-.45f,1.7f,7.1f,2.4f,2.1f,1.5f);lt(.2f,1.3f,7.0f,1.0f,.9f,.6f);}break;}
 V fw=nm(sb(look,eye)),rt=nm(v(fw.z,0,-fw.x)),up=v(fw.y*rt.z-fw.z*rt.y,fw.z*rt.x-fw.x*rt.z,fw.x*rt.y-fw.y*rt.x);if(up.y<0)up=ml(up,-1);
 static unsigned char im[W*H*3];
 #pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){V s=v(0,0,0);for(int q=0;q<4;q++){f x=(i+.25f+.5f*(q&1)-W*.5f)/H*fov,y=(H*.5f-j-.25f-.5f*(q>>1))/H*fov;V d=nm(ad(fw,ad(ml(rt,x),ml(up,y))));V k;
   if(S==8){ // a sea of clouds
     int mi;f t=march(eye,d,90,&mi);k=t>0?surf(ad(eye,ml(d,t)),d,v(0,0,0),mi,t,1):sky(d,1);if(t>0){V p=ad(eye,ml(d,t)),n;f e=.003f;int z;n=nm(v(sd(ad(p,v(e,0,0)),&z)-sd(sb(p,v(e,0,0)),&z),sd(ad(p,v(0,e,0)),&z)-sd(sb(p,v(0,e,0)),&z),sd(ad(p,v(0,0,e)),&z)-sd(sb(p,v(0,0,e)),&z)));k=surf(p,d,n,mi,t,1);f g=1-expf(-t*fogK);k=mx(k,fogC,g);}
     f A=0;V C=v(0,0,0);f tm=t>0?t:80;if(d.y<.05f)for(f u=1.5f;u<tm&&A<.98f;u*=1.035f){V p=ad(eye,ml(d,u));f top=-.9f+1.1f*fb(p.x*.16f+2,p.z*.40f,5)+.5f*sinf(p.z*.35f);f de=cl((top-p.y)*1.6f,0,1);if(de>0){f tx=fb(p.x*.5f,p.z*1.1f+p.y,4);f li=cl(.45f+(p.y+1.3f)*.55f+(tx-.5f)*.8f,0.12f,1.3f);f bd=.5f+.5f*sinf(p.z*.35f+1);V cc=mx(v(.52f,.30f,.20f),v(1.0f,.82f,.62f),li*(.75f+.35f*bd));cc=mx(cc,fogC,1-expf(-u*.014f));f al=1-expf(-de*u*.075f);C=ad(C,ml(cc,(1-A)*al));A+=(1-A)*al;}}k=ad(ml(k,1-A),C);}
   else k=shade(eye,d,0);
   if(S==4||S==1){} if(S==9){V o=sb(eye,v(1.2f,.0f,8.8f));f b=dt(o,d),c0=dt(o,o)-2.75f*2.75f,D=b*b-c0;if(D>0){f t=-b-sqrtf(D);V p=ad(o,ml(d,t));if(p.y>-.2f){f e=1-fabsf(dt(nm(p),d));f hx=fb(p.x*2+p.y*3,p.y*4+p.z,4);k=ad(k,ml(v(.25f,.62f,1.35f),(powf(e,3.2f)*1.1f+.05f)*(.6f+.8f*hx)));}}}
   s=ad(s,k);}
  s=ml(s,.25f);f vg=1-.32f*powf(((i-W*.5f)*(i-W*.5f)+(j-H*.5f)*(j-H*.5f))/(W*W*.31f),1.1f);f g[3]={s.x*vg,s.y*vg,s.z*vg};for(int q=0;q<3;q++){f x=g[q]*.62f;x=x*x*1.25f/(x+.10f);x=(x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f);im[(j*W+i)*3+q]=cl(powf(cl(x,0,1),1/1.62f)*255+.5f,0,255);}}
 printf("P6\n%d %d\n255\n",W,H);fwrite(im,1,sizeof im,stdout);return 0;}
