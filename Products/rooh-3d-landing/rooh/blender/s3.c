// 3D smoke: coarse velocity solve, fine density with MacCormack advection and curl-noise detail, lit and ray-marched
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
#define X 88
#define Y 132
#define Z 44
#define M 3
#define DX (X*M)
#define DY (Y*M)
#define DZ (Z*M)
#define V(i,j,k) ((size_t)(k)*X*Y+(j)*X+(i))
#define Dn(i,j,k) ((size_t)(k)*DX*DY+(j)*DX+(i))
typedef float f;
static f *u,*v,*w,*u2,*v2,*w2,*p,*p2,*dv,*T,*T2,*cx,*cy,*cz,*cm,*d,*d1,*d2;
static int PM[512];
static f gr(int h,f x,f y,f z){h&=15;f a=h<8?x:y,b=h<4?y:(h==12||h==14?x:z);return((h&1)?-a:a)+((h&2)?-b:b);}
static f fd(f t){return t*t*t*(t*(t*6-15)+10);}
static f lp(f t,f a,f b){return a+t*(b-a);}
static f ns(f x,f y,f z){int A=(int)floorf(x)&255,B=(int)floorf(y)&255,C=(int)floorf(z)&255;x-=floorf(x);y-=floorf(y);z-=floorf(z);f U=fd(x),W=fd(y),S=fd(z);int a=PM[A]+B,aa=PM[a&255]+C,ab=PM[(a+1)&255]+C,b=PM[(A+1)&255]+B,ba=PM[b&255]+C,bb=PM[(b+1)&255]+C;return lp(S,lp(W,lp(U,gr(PM[aa&255],x,y,z),gr(PM[ba&255],x-1,y,z)),lp(U,gr(PM[ab&255],x,y-1,z),gr(PM[bb&255],x-1,y-1,z))),lp(W,lp(U,gr(PM[(aa+1)&255],x,y,z-1),gr(PM[(ba+1)&255],x-1,y,z-1)),lp(U,gr(PM[(ab+1)&255],x,y-1,z-1),gr(PM[(bb+1)&255],x-1,y-1,z-1))));}
static inline f sm(const f*a,f x,f y,f z,int nx,int ny,int nz){if(x<0)x=0;if(y<0)y=0;if(z<0)z=0;if(x>nx-1.001f)x=nx-1.001f;if(y>ny-1.001f)y=ny-1.001f;if(z>nz-1.001f)z=nz-1.001f;int i=x,j=y,k=z;f s=x-i,t=y-j,r=z-k;size_t o=((size_t)k*ny+j)*nx+i,sx=1,sy=nx,sz=(size_t)nx*ny;const f*q=a+o;return lp(r,lp(t,lp(s,q[0],q[sx]),lp(s,q[sy],q[sy+sx])),lp(t,lp(s,q[sz],q[sz+sx]),lp(s,q[sz+sy],q[sz+sy+sx])));}
#define A(n) aligned_alloc(64,((n)*4+63)/64*64)
int main(int c,char**a){int WU=330,F=240,XF=48;if(c>1)F=atoi(a[1]),XF=2;srand(5);for(int i=0;i<256;i++)PM[i]=i;for(int i=255;i>0;i--){int j=rand()%(i+1),t=PM[i];PM[i]=PM[j];PM[j]=t;}for(int i=0;i<256;i++)PM[256+i]=PM[i];
 size_t n=X*Y*Z,m=(size_t)DX*DY*DZ;f**P[]={&u,&v,&w,&u2,&v2,&w2,&p,&p2,&dv,&T,&T2,&cx,&cy,&cz,&cm};for(int i=0;i<15;i++){*P[i]=A(n);memset(*P[i],0,n*4);}d=A(m);d1=A(m);d2=A(m);memset(d,0,m*4);
 f*img=malloc(DX*DY*8);
 for(int s=0;s<WU+F+XF;s++){f t=s*.04f;
  // sources: three soft wicks that wander
  for(int q=0;q<3;q++){f sx=X*(.5f+(q-1)*.17f+.05f*sinf(t*.9f+q*2.1f)),sz=Z*(.5f+.10f*sinf(t*.7f+q*1.7f)),sy=5;f R=5.2f+1.2f*sinf(t*1.7f+q);f pw=.90f+.10f*sinf(t*1.1f+q*2.6f);
   #pragma omp parallel for
   for(int k=0;k<Z;k++)for(int j=0;j<14;j++)for(int i=0;i<X;i++){f r=((i-sx)*(i-sx)+(k-sz)*(k-sz))/(R*R)+(j-sy)*(j-sy)/9.f;if(r<1){size_t o=V(i,j,k);f g=1-r;T[o]=fmaxf(T[o],g*pw);v[o]+=.10f*g;u[o]+=.12f*g*ns(i*.2f,t*2,q*5);}}
   #pragma omp parallel for
   for(int k=0;k<DZ;k++)for(int j=0;j<14*M;j++)for(int i=0;i<DX;i++){f x=i/(f)M,y=j/(f)M,z=k/(f)M;f r=((x-sx)*(x-sx)+(z-sz)*(z-sz))/(R*R)+(y-sy)*(y-sy)/9.f;if(r<1){f nn=.5f+.9f*ns(x*.55f,y*.55f-t*5,z*.55f+q*9);size_t o=Dn(i,j,k);f g=(1-r)*fmaxf(0,nn)*pw;if(g>d[o])d[o]=lp(.30f,d[o],g);}}}
  // forces
  #pragma omp parallel for
  for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){size_t o=V(i,j,k);cx[o]=.5f*((w[o+X]-w[o-X])-(v[o+X*Y]-v[o-X*Y]));cy[o]=.5f*((u[o+X*Y]-u[o-X*Y])-(w[o+1]-w[o-1]));cz[o]=.5f*((v[o+1]-v[o-1])-(u[o+X]-u[o-X]));cm[o]=sqrtf(cx[o]*cx[o]+cy[o]*cy[o]+cz[o]*cz[o]);}
  #pragma omp parallel for
  for(int k=2;k<Z-2;k++)for(int j=2;j<Y-2;j++)for(int i=2;i<X-2;i++){size_t o=V(i,j,k);f gx=cm[o+1]-cm[o-1],gy=cm[o+X]-cm[o-X],gz=cm[o+X*Y]-cm[o-X*Y],l=1.f/(sqrtf(gx*gx+gy*gy+gz*gz)+1e-5f);gx*=l;gy*=l;gz*=l;f e=.20f;u[o]+=e*(gy*cz[o]-gz*cy[o]);v[o]+=e*(gz*cx[o]-gx*cz[o]);w[o]+=e*(gx*cy[o]-gy*cx[o]);v[o]+=.150f*T[o];f h=j/(f)Y;u[o]+=.016f*ns(i*.045f,j*.045f-t*.4f,t*.25f)*h;w[o]+=.010f*ns(i*.05f+9,j*.05f-t*.4f,t*.25f+4)*h;}
  // project
  #pragma omp parallel for
  for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){size_t o=V(i,j,k);dv[o]=.5f*(u[o+1]-u[o-1]+v[o+X]-v[o-X]+w[o+X*Y]-w[o-X*Y]);}
  for(int it=0;it<36;it++){
   #pragma omp parallel for
   for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){size_t o=V(i,j,k);p2[o]=(p[o-1]+p[o+1]+p[o-X]+p[o+X]+p[o-X*Y]+p[o+X*Y]-dv[o])*(1/6.f);}f*q=p;p=p2;p2=q;}
  #pragma omp parallel for
  for(int k=1;k<Z-1;k++)for(int j=1;j<Y-1;j++)for(int i=1;i<X-1;i++){size_t o=V(i,j,k);u[o]-=.5f*(p[o+1]-p[o-1]);v[o]-=.5f*(p[o+X]-p[o-X]);w[o]-=.5f*(p[o+X*Y]-p[o-X*Y]);}
  // advect coarse
  #pragma omp parallel for
  for(int k=0;k<Z;k++)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){size_t o=V(i,j,k);f x=i-u[o],y=j-v[o],z=k-w[o];u2[o]=sm(u,x,y,z,X,Y,Z)*.997f;v2[o]=sm(v,x,y,z,X,Y,Z)*.997f;w2[o]=sm(w,x,y,z,X,Y,Z)*.997f;T2[o]=sm(T,x,y,z,X,Y,Z)*.9915f;if(i<2||k<2||i>X-3||k>Z-3){u2[o]*=.8f;w2[o]*=.8f;}}
  f*q;q=u;u=u2;u2=q;q=v;v=v2;v2=q;q=w;w=w2;w2=q;q=T;T=T2;T2=q;
  // fine density: forward, back, correct. small-scale swirl grows with height
  #define VEL(i,j,k) f X0=(i)/(f)M,Y0=(j)/(f)M,Z0=(k)/(f)M;f a0=sm(u,X0,Y0,Z0,X,Y,Z)*M,b0=sm(v,X0,Y0,Z0,X,Y,Z)*M,c0=sm(w,X0,Y0,Z0,X,Y,Z)*M;
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<DZ;k++)for(int j=0;j<DY;j++)for(int i=0;i<DX;i++){VEL(i,j,k)d1[Dn(i,j,k)]=sm(d,i-a0,j-b0,k-c0,DX,DY,DZ);}
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<DZ;k++)for(int j=0;j<DY;j++)for(int i=0;i<DX;i++){size_t o=Dn(i,j,k);if(d1[o]<1e-4f){d2[o]=0;continue;}VEL(i,j,k)f back=sm(d1,i+a0,j+b0,k+c0,DX,DY,DZ);f val=d1[o]+.5f*(d[o]-back);f x=i-a0,y=j-b0,z=k-c0;int ii=x,jj=y,kk=z;f lo=1e9,hi=0;for(int r=0;r<8;r++){int I=ii+(r&1),J=jj+((r>>1)&1),K=kk+(r>>2);I=I<0?0:I>DX-1?DX-1:I;J=J<0?0:J>DY-1?DY-1:J;K=K<0?0:K>DZ-1?DZ-1:K;f q=d[Dn(I,J,K)];if(q<lo)lo=q;if(q>hi)hi=q;}d2[o]=(val<lo?lo:val>hi?hi:val)*.9915f;}
  q=d;d=d2;d2=q;
  if(s<WU)continue;
  // light from the lower centre behind the smoke plus soft sky; march each column
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<DY;j++)for(int i=0;i<DX;i++){f Tr=1,L=0;f lx=DX*.5f,ly=DY*.10f,lz=DZ*.15f;for(int k=DZ-1;k>=0;k-=1){f de=d[Dn(i,j,k)];if(de<.002f)continue;f ab=1-expf(-de*.052f);
     f vx=lx-i,vy=ly-j,vz=lz-k,l=1/sqrtf(vx*vx+vy*vy+vz*vz+1);vx*=l;vy*=l;vz*=l;f od=0;for(int q=1;q<9;q++){f r=q*q*.9f;od+=sm(d,i+vx*r,j+vy*r,k+vz*r,DX,DY,DZ)*(1.8f*q-.9f);}f up=0;for(int q=1;q<5;q++){f r=q*4.f;up+=sm(d,i,j+r*.6f,k+r*.8f,DX,DY,DZ)*4;}
     f li=1.15f*expf(-od*.060f)+.30f*expf(-up*.08f)+.03f;L+=Tr*ab*li;Tr*=1-ab;if(Tr<.01f)break;}img[(j*DX+i)*2]=L;img[(j*DX+i)*2+1]=1-Tr;}
  fwrite(img,8,DX*DY,stdout);if(s%20==0)fprintf(stderr,"%d ",s);}
 return 0;}
