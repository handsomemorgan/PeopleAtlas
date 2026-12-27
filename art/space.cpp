// Offline radiance maps for the atlas. Linear accumulation, then a photographic shoulder.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <random>
#include <string>
#include <vector>
using namespace std;
constexpr double pi=3.141592653589793;
int W,H;
struct color {
 float r,g,b;
 color operator*(double s)const {return {float(r*s),float(g*s),float(b*s)};}
 color operator*(const color& s)const{return {r*s.r,g*s.g,b*s.b};}
 color operator+(const color& s)const{return {r+s.r,g+s.g,b+s.b};}
 color& operator+=(const color& s){r+=s.r;g+=s.g;b+=s.b;return *this;}
};
const color white={1,1,1},black={0,0,0};
vector<color> pixels;
mt19937 rng;
double rand01(){return double(rng())/4294967296.;}
inline double sat(double s){return min(1.,max(0.,s));}
inline double sq(double x){return x*x;}
inline double sm(double x){x=sat(x);return x*x*(3-2*x);}
inline color mix(color a,color b,double t){return a*(1.-sat(t))+b*sat(t);}
inline double mix(double a,double b,double t){return a*(1.-sat(t))+b*sat(t);}
double mtx[1024*1024];
inline double noise(double x,double y) {
 int ix=int(floor(x)),iy=int(floor(y));double fx=x-ix,fy=y-iy;
 int a=(ix&1023),b=((ix+1)&1023),c=(iy&1023)*1024,d=((iy+1)&1023)*1024;
 fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 return ((mtx[a+c]*(1-fx)+fx*mtx[b+c])*(1-fy)+(mtx[a+d]*(1-fx)+fx*mtx[b+d])*fy);
}
double f(double x,double y,int n=8,double rough=.54) {
 double p=0.,amp=.52;
 for(int i=0;i<n;++i){
  p+=noise(x,y)*amp;double t=x*1.689+y*1.171+7.37;
  y=-x*1.171+y*1.689;x=t;amp*=rough;
 }
 return p;
}
void setup(int w,int h,int seed){
 rng.seed(seed);
 for(double &x:mtx)x=rand01()*2.-1.;
 W=w;H=h;pixels=vector<color>(w*h);
}
void store(const string& nm,double bias=0,double scale=1.){
 FILE *o=fopen(("art/"+nm+".rgb").c_str(),"wb");
 for(auto px:pixels){
  double grain=(rand01()+rand01()-1)*.004;
  for(double c:{px.r,px.g,px.b}){
    c=max(0.,c*scale);double b=1.-exp(-c*.92);
    int v=round(sat(pow(b,.62)+grain+bias)*255);
    putc(v,o);
  }
 }
 fclose(o);printf("%s %d %d\n",nm.c_str(),W,H);fflush(stdout);
}
void flare(double x,double y,double s,color col,double streak=0.){
 double r=max(.7,s*5);
 if(streak>0)r=max(r,s*streak*3);
 for(int j=max(0,int(y-r));j<=min(H-1,int(y+r+1));++j)
  for(int i=max(0,int(x-r));i<=min(W-1,int(x+r+1));++i){
   double a=(i-x),b=(j-y),d=(a*a+b*b)/sq(s);
   double pix=exp(-d*1.5)+.17*exp(-d*.22)+.036*exp(-d*.05);
   if(streak>0.)pix+=.22*exp(-sqrt(d)/streak)*(exp(-sq(b/(.45+.16*s)))+.45*exp(-sq(a/(.35+.1*s)))*exp(-abs(b)/s/2));
   pixels[j*W+i]+=col*pix;
  }
}
void stars(int n,double size,double alpha,double flareRate,bool galaxy=false){
 for(int i=0;i<n;i++){
   double x=rand01()*(W-1),y=rand01()*(H-1),u=x/W*2-1,v=y/H*2-1;
   color dust=pixels[int(y)*W+int(x)];
   double a=alpha;
   if(galaxy){
    a*=sm(3.4*(1.-sqrt(u*u+v*v)));
    double den=dust.r+dust.g+dust.b;
    if(rand01()>sat(pow(den,.59)*1.7+.05)||a<.001)continue;
    a*=.33+min(2.,sqrt(den));
   }
   double w=rand01();
   color col=mix({.38,.67,1.},{1.,.95,.86},rand01());
   if(rand01()<.11)col={1.,.63,.35};
   if(galaxy)col=mix(col,dust*(1./max(.01,double(max(dust.r,max(dust.g,dust.b))))),.52);
   double s=size*(.24+.55*pow(w,4.));
   double l=a*(.04+pow(w,5)*.33)*(.3+rand01());
   bool spike=rand01()<flareRate;
   if(spike){l*=3.+5*rand01();s+=.6+rand01()*1.6;}
   flare(x,y,s,col*l,spike?2.+4*rand01():0.);
 }
}
void sky(){
 setup(2560,1600,815);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double a=(double(i)-W/2)/H,b=double(j)/H-.5;
  double n=f(a*3.,b*3.),p=f(a*3.-4,b*3.+5);
  double q=f(a*6+2+n*.9,b*6+p*.7,10,.62),g=f(a*9+n*.65,b*10+p,8,.65);
  double m=exp(-sq((b+.39*a+.1*cos(a*7)-.04+n*.13)*5));
  double m2=exp(-sq((b-.12*a-.34-.1*cos(a*9)+p*.1)*10));
  double d=.008*pow(max(0.,.64+q*.88+g*.37+n*.55),2.7)*(.2+1.8*m+1.2*m2);
  color nebula=mix({.035,.26,.69},{.53,.18,.66},sm((a+.31+p*.46)*1.5));
  double e=.0005+.0009*(n+1.);
  color v=color{.24,.52,1.}*e+nebula*(d+(.002+.002*q)*(m+m2));
  pixels[j*W+i]=v;
 }
 stars(53000,.88,.68,.00165);
 stars(5300,1.6,.85,.008);
 store("sky");
}
struct Galaxy {string id;int seed;double tilt,rot,twist;int arms; color cool,hot,knot;};
void galaxy(Galaxy cfg){
 setup(1152,864,cfg.seed);
 auto [name,seed,tilt,rot,twist,arms,cold,warm,knot]=cfg;
 double z=sin(rot),w=cos(rot),phase=rand01()*pi;
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double u=(double(i)-W/2)/(W*.5),v=(double(j)-H/2)/(W*.5);
  double x=w*u+z*v,y=-z*u+w*v;
  double edge=sm((1.-sqrt(u*u+v*v*1.78))*4.);
  if(!edge)continue;
  double a=x,b=y/tilt;
  double R=sqrt(a*a+b*b)+.0001,D=sqrt(x*x+sq(y/(tilt*.42+.58)))+.0001;
  double base=atan2(b,a),swirl=phase+twist*log(1.+R*6.);
  double ca=cos(base+swirl),sa=sin(base+swirl);
  double X=ca*R*3.8,Y=sa*R*3.8;
  double t=f(X+4,Y+13,5),h=f(X-2,Y+4,5);
  double nr=f(X+t*.45,Y+h*.35,8,.625),kr=f(X*3+h,Y*3+t,7,.69);
  double part=f(x*24,y*26,6,.72);
  double th=(base+swirl)*arms +(.32*t+.38*nr)*sqrt(R)+.12*sin(R*18.);
  double brush=pow(abs(cos(th*.5)),6.)+.23*pow(abs(cos(th+1.-t*1.4)),5.);
  double opac=exp(-pow(R*2.75,1.2))*sm((1.-R)*3.);
  double grain=.7+.75*rand01();
  double neb=pow(max(.03,1.+nr*1.4+kr*.85+part*.55),2.4);
  double dust=exp(-max(0.,(f(X*2.7+14+t*.8,Y*2.4+h*.75,7,.67)+.26*kr+.25))*pow(abs(cos(th*.5-.4)),4.)*6.);
  double cc=(brush*1.9+.08)*opac*grain*neb*dust;
  double k=sm((kr+.42*nr+.11)*1.35)*(.72*rand01()+.64);
  double haze=.095*exp(-R*3.55)*(.68+.42*nr+.2*kr)*(.22+.78*dust);
  color mid=mix(cold,knot,k*.89),main=mix(warm,mid,sm((R-.045)*3.)+.20);
  color light=main*(.48*cc+haze);
  light+=cold*(.028*exp(-D*4.5)*(1+nr*.95));
  light+=mix(warm,white,.35)*(.94*exp(-D*13.5)+.22*exp(-R*8.))*mix(1.,dust,sm(R*9)*.82);
  light+=warm*(1.48*exp(-D*23.)+4.*exp(-D*68.));
  light+=mix(white,warm,.35)*(.35*exp(-abs(x)*11.-abs(y)*98.));
  light+=white*(.83*exp(-abs(v)*510.-abs(u)*7.4));
  pixels[j*W+i]=light*edge;
 }
 stars(310000,1.08,.94,.00098,true);
 stars(69000,.86,.43,.00032,true);
 flare(W/2,H/2,5.,white*2.5,11);
 store(name);
}
#include "clouds.cpp"
#include "worlds.cpp"
#include "remnants.cpp"
#include "echoes.cpp"
int main(int argc,char**argv){
 if(argc<2||string(argv[1])=="echoes"){echo(0);echo(1);echo(2);}
 if(argc<2||string(argv[1])=="remnants"){ejecta(0);ejecta(1);dustlane();}
 if(argc<2||string(argv[1])=="worlds")worlds();
 if(argc<2||string(argv[1])=="relic"){relic(0);relic(1);}
 if(argc<2||string(argv[1])=="extras")extras();
 if(argc<2||argv[1]==string("sky"))sky();
 vector<Galaxy> galaxies={
 {"valley",133,.54,-.30,3.3,2,{.095,.39,1.},{.55,.79,1.},{.43,.26,1.}},
 {"street",745,.45,.35,-2.4,3,{1.,.30,.063},{1.,.79,.36},{.93,.15,.08}},
 {"asia",662,.68,-.45,-3.9,2,{.49,.19,.94},{.97,.57,.93},{.11,.43,1.}},
 {"europe",540,.38,-.24,3.65,3,{.025,.62,.92},{.18,1.,.98},{.21,.39,1.}},
 {"india",285,.65,.38,2.4,2,{.99,.25,.18},{1.,.73,.34},{.84,.17,.4}},
 {"south",331,.49,-.49,3.,4,{.03,.76,.51},{.6,1.,.68},{.07,.45,.97}},
 {"pacific",48,.26,.07,-2.9,2,{.13,.34,1.},{.91,.69,1.},{.85,.22,.53}},
 {"orbit",79,.69,.14,-1.7,4,{.15,.46,.92},{.98,.95,.87},{.04,.85,.87}}};
 for(auto &g:galaxies)if(argc<2||string(argv[1])==g.id)galaxy(g);
}
