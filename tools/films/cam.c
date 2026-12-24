// gcc -O3 -march=native -ffast-math -shared -fPIC -fopenmp cam.c -o cam.so -lm
#include <math.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
typedef uint8_t u8; typedef float f;
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;}
static inline f sm(f a,f b,f x){f t=cl((x-a)/(b-a+1e-6f),0,1);return t*t*(3-2*t);}
// colour lookup, x and y in pixels
static inline void sam(const u8*I,int w,int h,int c,f x,f y,f*o){x=cl(x,0,w-1.01f);y=cl(y,0,h-1.01f);int a=x,b=y;f u=x-a,v=y-b;const u8*p=I+(b*w+a)*c,*q=p+w*c;
 f A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v;for(int k=0;k<c;k++)o[k]=p[k]*A+p[k+c]*B+q[k]*C+q[k+c]*D;}
static inline f sam1(const u8*I,int w,int h,f x,f y){f o[1];sam(I,w,h,1,x,y,o);return o[0]*(1/255.f);}
// repeating noise, 512 x 512
static inline f nz(const f*N,f x,f y){f fx=floorf(x),fy=floorf(y);int a=((int)fx)&511,b=((int)fy)&511,a1=(a+1)&511,b1=(b+1)&511;f u=x-fx,v=y-fy;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (N[b*512+a]*(1-u)+N[b*512+a1]*u)*(1-v)+(N[b1*512+a]*(1-u)+N[b1*512+a1]*u)*v;}
// Units: heights of the picture. x runs 0..asp, y 0..1.
// cam: cx cy zoom px py k d0 roll
// W (12 each): cx cy rx ry dx dy rot scale dlo dhi wave phase
// F (16): cx cy rx ry vx vy radial swirl lumlo lumhi dlo dhi speed soft invert _
// L (12): cx cy rx ry r g b mode ring width dlo dhi     mode 0 soft light, 1 lifts the picture's own light, 2 a travelling ring of 1, 3 darkens
// G (14): depth soft r g b density scale ox oy y0 y1 contrast seed morph    fog sheets
void warp(const u8*I,int iw,int ih,const u8*Dp,u8*out,f*od,int W,int H,const f*cam,const f*Wa,int nw,const f*Fl,int nf,const f*Li,int nl,const f*Fo,int ng,const f*N,f T){
 f cx=cam[0],cy=cam[1],z=cam[2],px=cam[3],py=cam[4],K=cam[5],d0=cam[6],ro=cam[7],cr=cosf(ro),sr=sinf(ro);
 f mv=(fabsf(px)+fabsf(py)+fabsf(K)*.7f/z)*H*z; int ST=(int)cl(mv/1.5f,6,44);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  f a=(i+.5f-W*.5f)/H/z,b=(j+.5f-H*.5f)/H/z,x=a*cr-b*sr,y=a*sr+b*cr;   // offset from the camera's centre
  f d=1,qx=0,qy=0,pd=1,pe=1; int hit=0;
  for(int s=0;s<=ST;s++){ d=1-(f)s/ST; f e=d-d0,m=1/(1+K*e); qx=cx+(x-px*e)*m; qy=cy+(y-py*e)*m;
   f D=sam1(Dp,iw,ih,qx*ih,qy*ih),er=D-d; if(er>=0){ if(s){f t=pe/(pe-er+1e-6f); d=pd+(d-pd)*cl(t,0,1); e=d-d0;m=1/(1+K*e);qx=cx+(x-px*e)*m;qy=cy+(y-py*e)*m;} hit=1;break;} pd=d;pe=er;}
  if(!hit)d=0;
  for(int k=0;k<nw;k++){const f*w=Wa+12*k;f X=(qx-w[0])/w[2],Y=(qy-w[1])/w[3],r=X*X+Y*Y;if(r>=1||d<w[8]||d>w[9])continue;f g=(1-r)*(1-r);g*=sm(w[8]-.001f,w[8]+.06f,d);
   f wx=qx-w[0],wy=qy-w[1],A=-w[6]*g,S=1/(1+w[7]*g),c=cosf(A),s=sinf(A);
   f wv=w[10]*g*sinf(w[11]+Y*5+X*3); qx=w[0]+(wx*c-wy*s)*S-w[4]*g-wv; qy=w[1]+(wx*s+wy*c)*S-w[5]*g-wv*.4f;}
  f C[3];sam(I,iw,ih,3,qx*ih,qy*ih,C);
  for(int k=0;k<nf;k++){const f*w=Fl+16*k;f X=(qx-w[0])/w[2],Y=(qy-w[1])/w[3],r=X*X+Y*Y;f m=1-sm(1-w[13],1,sqrtf(r));if(w[14]>0)m=1-m;if(m<=.004f)continue;
   m*=sm(w[10]-.04f,w[10]+.04f,d)*(1-sm(w[11]-.04f,w[11]+.04f,d));if(m<=.004f)continue;
   f lu=(C[0]*.114f+C[1]*.587f+C[2]*.299f)/255;m*=sm(w[8]-.08f,w[8]+.08f,lu)*(1-sm(w[9]-.08f,w[9]+.08f,lu));if(m<=.004f)continue;
   f rx=qx-w[0],ry=qy-w[1],n=nz(N,qx*9+k*31,qy*9),vx=w[4]+rx*w[6]-ry*w[7],vy=w[5]+ry*w[6]+rx*w[7];
   f cu=nz(N,qx*14+T*.11f+7,qy*14)-.5f,cv=nz(N,qx*14+91,qy*14-T*.13f)-.5f,sp=sqrtf(vx*vx+vy*vy);vx+=cu*sp*.9f;vy+=cv*sp*.9f;
   f ph=T*w[12]+n*.8f,p1=ph-floorf(ph),p2=ph+.5f-floorf(ph+.5f),ww=1-fabsf(2*p1-1);f c1[3],c2[3];
   vx*=m;vy*=m; sam(I,iw,ih,3,(qx-vx*(p1-.5f))*ih,(qy-vy*(p1-.5f))*ih,c1);sam(I,iw,ih,3,(qx-vx*(p2-.5f))*ih,(qy-vy*(p2-.5f))*ih,c2);
   for(int q=0;q<3;q++)C[q]+=(c1[q]*ww+c2[q]*(1-ww)-C[q])*sm(0,.35f,m);}
  f lum=(C[0]*.114f+C[1]*.587f+C[2]*.299f)/255,hot=sm(.16f,.75f,fmaxf(C[0],fmaxf(C[1],C[2]))/255);
  for(int k=0;k<nl;k++){const f*w=Li+12*k;f X=(qx-w[0])/w[2],Y=(qy-w[1])/w[3],r=sqrtf(X*X+Y*Y),g;int mo=w[7];if(d<w[10]-.05f||d>w[11]+.05f)continue;
   if(mo==2||mo==4){f e=(r-w[8])/w[9];g=expf(-e*e);}else{if(r>1)continue;g=1-r*r;g=g*g*g;}
   if(mo==0||mo==4){g*=.35f+.65f*fminf(lum,1)+.25f*mo;for(int q=0;q<3;q++)C[q]+=fmaxf(255-C[q],0)*(1-expf(-w[6-q]*g));}
   else if(mo==3){for(int q=0;q<3;q++)C[q]*=1-cl(w[6-q]*g,0,1);}
   else for(int q=0;q<3;q++)C[q]*=1+w[6-q]*g*hot;}
  {f mm=fmaxf(C[0],fmaxf(C[1],C[2]));if(mm>200&&nl){f t=200+55*(1-expf(-(mm-200)/80)),q0=t/mm,wh=cl((mm-255)/520,0,.85f);for(int q=0;q<3;q++){C[q]*=q0;C[q]+=(t-C[q])*wh;}}}
  for(int k=0;k<ng;k++){const f*w=Fo+14*k;f v=sm(w[0]+w[1],w[0]-w[1],d);if(v<.01f)continue;f e=w[0]-d0,m=1/(1+K*e),X=cx+(x-px*e)*m,Y=cy+(y-py*e)*m;
   f vp=w[9]>w[10]?sm(w[10],w[9],Y):1-sm(w[9],w[10],Y);if(vp<.01f)continue;
   f s=w[6],n=nz(N,X*s+w[7]+w[12],Y*s*1.7f+w[8])*.55f+nz(N,X*s*2.3f+w[7]*1.7f-w[13]*.6f,Y*s*3.7f+w[8]+w[13]*.4f+40)*.29f+nz(N,X*s*5.1f+w[7]*2.3f+w[13],Y*s*7.7f+w[8]*1.5f)*.16f;
   f A=cl(w[5]*vp*v*sm(.5f-w[11],.5f+w[11],n),0,1);for(int q=0;q<3;q++)C[q]+=(w[4-q]*255-C[q])*A;}
  u8*o=out+(j*W+i)*3;for(int q=0;q<3;q++)o[q]=cl(C[q]+.5f,0,255);od[j*W+i]=d;
 }}
// one cut-out layer (BGRA, straight alpha). m: x y (its centre, frame heights from the middle) size rot  dim r g b(tint) haze hr hg hb  depth   wave: amp freq speed ox oy grow
void layer(const u8*S,int sw,int sh,u8*out,f*od,int W,int H,const f*m,const f*Wa,int nw,const f*wv,f T){
 f c=cosf(-m[3]),s=sinf(-m[3]);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){ if(od[j*W+i]>m[12])continue;
  f a=((i+.5f-W*.5f)/H-m[0])/m[2],b=((j+.5f-H*.5f)/H-m[1])/m[2],x=a*c-b*s,y=a*s+b*c;f lim=.75f*sw/sh;if(fabsf(x)>lim+.2f||fabsf(y)>.75f)continue;
  f ex=x-wv[3],ey=y-wv[4],r=sqrtf(ex*ex+ey*ey),g=powf(r,wv[5]);f th=atan2f(ey,ex);
  f A=wv[0]*g*sinf(r*wv[1]-T*wv[2]+sinf(th*3)*1.3f)+wv[0]*.45f*g*sinf(r*wv[1]*1.7f-T*wv[2]*1.31f+th*2);f nx=-ey/(r+.02f),ny=ex/(r+.02f);x+=nx*A;y+=ny*A;
  for(int k=0;k<nw;k++){const f*w=Wa+12*k;f X=(x-w[0])/w[2],Y=(y-w[1])/w[3],rr=X*X+Y*Y;if(rr>=1)continue;f q=(1-rr)*(1-rr),wx=x-w[0],wy=y-w[1],B=-w[6]*q,Z=1/(1+w[7]*q),cc=cosf(B),ss=sinf(B);x=w[0]+(wx*cc-wy*ss)*Z-w[4]*q;y=w[1]+(wx*ss+wy*cc)*Z-w[5]*q;}
  f u=(x+.5f*sw/sh)*sh,v=(y+.5f)*sh;if(u<0||v<0||u>=sw-1||v>=sh-1)continue;f C[4];sam(S,sw,sh,4,u,v,C);f al=C[3]/255;if(al<.01f)continue;
  u8*o=out+(j*W+i)*3;for(int q=0;q<3;q++){f col=C[q]*m[4]*m[7-q];col+=(m[11-q]*255-col)*m[8];o[q]=cl(o[q]+(col-o[q])*al+.5f,0,255);}od[j*W+i]=od[j*W+i]*(1-al)+m[12]*al;
 }}
// specks and puffs. P (12 each): x y (picture heights) depth size r g b alpha sx sy kind(0 light,1 solid,2 puff) seed
void specks(u8*out,const f*od,int W,int H,const f*cam,const f*P,int n,const f*N){
 f cx=cam[0],cy=cam[1],z=cam[2],px=cam[3],py=cam[4],K=cam[5],d0=cam[6];
 for(int k=0;k<n;k++){const f*p=P+12*k;if(p[7]<=.002f)continue;f e=p[2]-d0,M=1+K*e,X=((p[0]-cx)*M+px*e)*z*H+W*.5f,Y=((p[1]-cy)*M+py*e)*z*H+H*.5f,R=p[3]*z*M*H,sx=p[8]*z*H,sy=p[9]*z*H,ln=sqrtf(sx*sx+sy*sy);int kind=p[10];
  f al=p[7];if(R<.75f){al*=R*R/.5625f;R=.75f;} f ext=(kind==2?1.f:2.4f)*R+ln*.5f;int x0=cl(X-ext,0,W),x1=cl(X+ext+1,0,W),y0=cl(Y-ext,0,H),y1=cl(Y+ext+1,0,H);
  f ux=ln>.01f?sx/ln:1,uy=ln>.01f?sy/ln:0;
  for(int j=y0;j<y1;j++)for(int i=x0;i<x1;i++){f dv=od[j*W+i]-p[2];f vis=kind==2?1-sm(-.02f,.025f,dv):(dv>.03f?0:1);if(vis<=0)continue;f dx=i+.5f-X,dy=j+.5f-Y,al2=dx*ux+dy*uy,pe=-dx*uy+dy*ux;al2=fmaxf(fabsf(al2)-ln*.5f,0);f r=(al2*al2+pe*pe)/(R*R),g,shade=1;
   if(kind==2){if(r>=1)continue;f q=sqrtf(r),nn=nz(N,dx/R*3.1f+p[11],dy/R*3.1f+p[11]*1.7f)*.6f+nz(N,dx/R*7.3f+p[11]*3,dy/R*7.3f)*.4f;g=sm(0,.6f,(1-q)-(1-nn)*.85f+.18f)*(1-r);shade=.35f+1.05f*nn+.28f*dy/R;}
   else{g=expf(-r*1.4f);if(g<.012f)continue;}
   g*=al*vis;u8*o=out+(j*W+i)*3;for(int q=0;q<3;q++){f c=p[6-q]*255*shade;f v=kind==0?o[q]+(255-o[q])*(1-expf(-g*p[6-q])):o[q]+(c-o[q])*cl(g,0,1);o[q]=cl(v+.5f,0,255);}}
 }}
// the Choir: strands of burning gas turning above a star, worked out afresh for every picture. m: x y size tilt open split-tightness bright turn
void choir(u8*out,int W,int H,const f*m,const f*N,f T){
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){f a=((i+.5f-W*.5f)/H-m[0])/m[2],b=((j+.5f-H*.5f)/H-m[1])/m[2];f c=cosf(.3f),s=sinf(.3f),x=a*c-b*s,y=(a*s+b*c)/m[3],r=sqrtf(x*x+y*y);if(r>1.15f)continue;
  f th=atan2f(y,x),R[3]={0,0,0};f edge=(1-sm(.55f*m[4],1.02f*m[4]+.02f,r));if(edge<=0)continue;
  static const f PC[9][3]={{1.f,.66f,.30f},{.38f,.60f,1.f},{.62f,.42f,1.f},{.30f,.80f,1.f},{1.f,.80f,.45f},{.45f,.50f,1.f},{.75f,.45f,1.f},{.35f,.72f,1.f},{1.f,.72f,.5f}};
  static const int AR[9]={2,2,3,4,5,7,9,12,16};
  f wob=nz(N,x*2.3f+T*.16f+20,y*2.3f-T*.12f)-.5f,wo2=nz(N,x*6-T*.22f,y*6+T*.16f+50)-.5f,ph0=th-m[5]*powf(r+.03f,.62f);
  f arm=expf(-(1-sinf(2*ph0+T*m[7]+wob*2.2f))*1.15f),arm2=expf(-(1-sinf(2*ph0+T*m[7]+wob*2.2f+2.4f))*1.6f);
  for(int k=0;k<9;k++){f n=AR[k],ph=n*ph0+T*m[7]*n*.5f*(1+.05f*(k%3))+k*2.1f+wob*(2.2f+n*.75f)+wo2*(.8f+n*.32f);f v=1-sinf(ph),sh=(16+r*60)/(1+n*.10f);
   f line=expf(-v*sh)*(k<2?.95f:.62f)+expf(-v*2.4f)*.05f,st=nz(N,r*15-T*1.4f+k*17,k*9+wob*3);st=.2f+2.3f*st*st;f g=line*st*edge*m[6]*(arm*1.25f+arm2*.35f+.05f)*(.55f+.32f/(r*2.4f+.25f));for(int q=0;q<3;q++)R[q]+=PC[k][q]*g;}
  {f gl=(arm*.34f+.05f)*edge*m[6]*(1-r*.6f);R[0]+=gl*(.35f+.6f*(1-r));R[1]+=gl*.42f;R[2]+=gl*(.95f-.3f*(1-r));}
  f fine=nz(N,r*70-T*3,th*20.37183f);fine=sm(.86f,1.f,fine)*edge*m[6]*.22f;for(int q=0;q<3;q++)R[q]+=fine*(q==2?1.f:.75f);
  f co=expf(-r*r*60)*2.4f+expf(-r*r*9)*.5f;R[0]+=co*m[6]*1.f;R[1]+=co*m[6]*.74f;R[2]+=co*m[6]*.5f;
  u8*o=out+(j*W+i)*3;for(int q=0;q<3;q++)o[q]=cl(o[q]+(255-o[q])*(1-expf(-powf(R[2-q],1.25f)*1.5f))+.5f,0,255);}}
// exposure, tint, vignette, softened top and bottom, a breath of dither against banding
void grade(u8*o,int W,int H,f ex,f vig,f feather,unsigned seed){
 #pragma omp parallel for
 for(int j=0;j<H;j++){unsigned s=seed*7919u+j*104729u+1;f y=(j+.5f)/H*2-1,fe=feather>0?sm(0,feather,1-fabsf(y)):1;for(int i=0;i<W;i++){f x=(i+.5f)/W*2-1,v=ex*fe*(1-vig*sm(.45f,1.9f,x*x+y*y));u8*p=o+(j*W+i)*3;
  s^=s<<13;s^=s>>17;s^=s<<5;f n=((s&255)+((s>>8)&255))/255.f-1;for(int q=0;q<3;q++)p[q]=cl(p[q]*v+.5f+(p[q]*v>.7f?n*.8f:0),0,255);}}}
