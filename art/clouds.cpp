// Ionized filaments, a lensed disk and the exposed shell of a supernova.
void fog(int k,string id){
 setup(1152,864,7635+47*k);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double u=(double(i)-W/2)/(W*.5),v=(double(j)-H/2)/(W*.5);
  double rot=k==1?-.23:k==0?.51:-.24;
  double x=cos(rot)*u+sin(rot)*v,y=-sin(rot)*u+cos(rot)*v;
  double edge=sm((1.-sqrt(u*u+v*v*1.78))*3.);
  if(edge<.0001)continue;
  double a=x,b=y/(k==2?.67:.76);
  double d=sqrt(x*x+y*y)+.0001,R=sqrt(a*a+b*b)+.0001,ang=atan2(b,a);
  double twist=k==2?.25/R:1.4*sqrt(R),sa=sin(ang+twist),ca=cos(ang+twist);
  double X=R*ca*3.7,Y=R*sa*3.7;
  double h=f(X+4,Y+9,5),q=f(X-2,Y+1,6),q2=f(X*.82,Y*.85,3);
  double T=f(X+.64*h,Y+.66*q,8,.58);
  double w=f(X+T*.43+.3*h,Y-.53*T+q*.51,8,.66);
  double F=f(X*2.2+.63*h,Y*2.2+q-.34*w,8,.59);
  double t=f(a*28,b*25,6,.63);
  double g=sat(.5+.4*w+.3*q+.22*t);
  double grain=.8+.4*rand01();
  double knots=pow(.45+.62*abs(T)+.38*abs(q)+.3*abs(t),3.);
  double wisps=exp(-abs(.09+w*.38+F*.26+.086*t)*17);
  double dens=exp(-2.2*R)*pow(max(0.,.83+q2*.48+T+.73*w+.27*t),2.65)*knots;
  double sn=exp(-1.6*R)*pow(.62*q+.28*h+.66,2.);
  double tear=exp(-pow(abs(y)*6.,1.24));
  color field;
  if(k==0){
   double r=R+.16*h-.08*F+.038*w;
   color outer=mix({.19,.016,.26},{.98,.055,.11},g);
   color inner=mix({1.,.14,.035},{1.,.53,.19},T+.47+F*.24);
   double shell=exp(-abs(r-.33-w*.09)*12.)+.82*exp(-sq((r-.3+q*.045)*24.));
   field=outer*(.8*dens+sn*.13*wisps+.22*sn);
   field+=inner*(.58*shell*(.32+t*.22+w*.41+.19*grain)*knots);
   field+=outer*(tear*(.82*dens+.3*sn*wisps));
   field+=color{.96,.017,.014}*(.19*exp(-d*3.));
   field=field*sm((d-.011)*7+T*.15);
   field+=inner*(.13*exp(-d*14.)+exp(-d*84.)*1.6+.25*exp(-abs(v)*345.-abs(u)*21.));
  }else if(k==1){
   double ring=.155,rd=d/ring;
   color neb=mix({.045,.12,.6},{.56,.046,.9},g+.25);
   field=neb*(.67*dens+sn*(.3*wisps+.18)+.08*exp(-4*d));
   color plasma=mix({.34,.034,.91},{1.,.45,.83},.6*h+.4*w+.4+.16*F);
   double yy=abs(y),r2=sqrt(sq(x)+sq(yy/.20));
   double disk=.0;
   if(d>ring){
    double bb=atan2(y/.20,x);
    double m=pow(1+.58*f(r2*97,bb*3.1,6,.67),4.);
    disk=pow(.225/(r2+.16),3.5)*m*3.5;
    double lens=(rd-1.)*(1+sq(x/d)*4.5);
    disk+=exp(-lens*5.)*(1.+.62*f(lens*18,ang*7));
    disk+=.59*exp(-lens*1.85)*abs(f(lens*76.,x*43,4)+.27);
    disk+=pow(max(.0,1.-lens),5.);
   }
   double boost=.62+.38*x/d-.22*y/d;
   field=field*sm((rd-.99)*3);
   field+=plasma*(disk*boost+exp(-abs(rd-1)*6.)*.24+tear*.22*exp(-abs(x)*3.));
   field+=mix(white,plasma,.39)*(exp(-abs(rd-1.)*78.)*2.6*boost);
   field=field*sm((rd-.9)*11.);
   field+=plasma*(exp(-yy*361.-abs(x-.19)*5.)*.69);
  }else{
   double r=R+.06*h+.08*F-.025*w;
   color hot=mix({1.,.15,.033},{.23,.76,1.},sm((q+.34*h)*4.+.77));
   double shell=exp(-abs(r-.42+.04*w)*32.)+.36*exp(-abs(r-.32+q*.09)*36.);
   field=hot*(.33*dens+.84*shell*knots*(.5+.26*t+.46*g)+sn*.16*wisps);
   field+=color{.3,.39,.53}*(.08*sn+exp(-R*4)*.05);
   field=field*(.5+.5*grain);
   field+=color{.95,.53,.25}*(.47*exp(-d*18.)+3*exp(-d*90.)+.57*exp(-abs(v)*346.-abs(u)*9.));
  }
  pixels[j*W+i]=field*edge;
 }
 stars(55000,1.1,.7,.0016,true);
 if(k!=1)flare(W/2,H/2,4.,color{1.,.87,.71}*2,13.);
 store(id);
}
// Linear-light spheres with layered cloud bands, atmospheric scattering and coronae.
void orb(int seed,string name,color dark,color bright,bool star=false,int ring=0){
 setup(512,512,seed);
 for(int j=0;j<H;j++) for(int i=0;i<W;i++){
  double x=(i+.5-W*.5)/(W*.5),y=(j+.5-H*.5)/(H*.5),R=sqrt(x*x+y*y)+.00001,ang=atan2(y,x);
  double r=R/(star?.265:ring==1?.385:.535);
  double u=x/R,v=y/R;
  double s=sm((1.-R)*5);
  double t=f(u*8.,v*8.,5),b=f(u*21,v*21,6);
  color c=black;
  if(star){
   double d=max(.0,r-1.);
   double burst=f(u*5+r*2,v*5-r,6,.66),t2=f(u*16-r,v*16+r*3,7,.62);
   double halo=exp(-d*(2.9+.9*t+.35*b))*(1.+burst*.56+.21*t2);
   c=dark*(halo*.85+.21*exp(-d*1.8));
   c+=bright*(pow(sat(.6+.36*b+.35*t2+.56*t),3.)*exp(-d*3.2)*.86+.33*halo);
   c+=bright*(1.48*exp(-d*11.)*(1.+.6*t2+.35*t));
   c+=bright*(.32*exp(-sq(y*330)-abs(x)*3.5));
   if(r<1.){
    double z=sqrt(1.-sq(r));
    double detail=f(x*37,y*40,6,.73),gas=f(x*12+detail*.15,y*12-z*.4,6,.68);
    c=dark*(2.1+z*5.)+bright*(1.37+z*1.88+gas*.99+detail*.96)+white*(z*.29);
   }
  }else{
   double h=exp(-abs(r-1)*4);
   c+=bright*(h*.24*(.54-u*.36-v*.26));
   if(r<1.){
    double z=sqrt(1.-r*r),lx=u*r,ly=v*r;
    double u0=atan2(lx,z),v0=asin(ly);
    double shade=sat(-.69*lx-.63*ly+.23*z);
    double sw=f(u0*3+2,v0*3+z,6,.67),t2=f(u0*13,v0*13,6,.65),cl=f(u0*2.3+sw*.61,v0*2.3+t2*.11,8,.64);
    double sea=f(sw*3+u0*6,t2*.3+v0*6,6,.65);
    double band=f(u0*1.3+1,v0*21+sw+cl*.7,6,.66);
    double temp=sat(.48+cl*.71+sea*.18+.32*t2);
    color surf=mix(dark,bright,seed%2?sat(.5+.68*band+.23*sw+.15*t2):sm((temp-.44)*4));
    if(ring==2)surf=surf*(.2+pow(max(.0,sea+.52*t2+.17),2.5));
    else surf=mix(surf,white,sm((sea+cl+sw*.36-.12)*1.6)*.49);
    c=surf*(pow(shade,.81)*1.34+.015)+bright*(sq(1.-z)*(.19+shade*.8))+color{.005,.006,.014};
   }
   c+=bright*(.46*exp(-abs(r-1)*57.)*(.54-u*.36-v*.26));
   if(ring==1){
    double p=.9487*x-.3162*y,q=.3162*x+.9487*y;
    double rd=sqrt(p*p+sq(q/.22));
    if(rd>.48&&rd<.87&&(r>1||q>0)){
     double m=(.64+.25*sin(rd*826)+.19*noise(rd*302,1.))*sm((rd-.48)*10)*sm((.87-rd)*8);
     if(abs(rd-.712)<.009)m*=.17;
     c=mix(c,mix(bright,white,.3),m);
    }
   }
  }
  pixels[j*W+i]=c*s;
 }
 store(name);
}
void extras(){
 fog(0,"veil");fog(1,"abyss");fog(2,"ashes");
 orb(417,"sol",{1.,.235,.014},{1.,.65,.115},true);
 orb(611,"nova",{.14,.4,1.},{.31,.77,1.},true);
 orb(271,"rose",{.62,.06,.28},{1.,.37,.59},true);
 orb(823,"gas",{.27,.11,.041},{1.,.69,.33},false,1);
 orb(322,"terra",{.018,.082,.28},{.027,.49,.72});
 orb(232,"basalt",{.034,.024,.044},{.39,.43,.49},false,2);
 orb(19,"cloud",{.053,.03,.25},{.69,.38,.82});
 orb(64,"ice",{.017,.063,.13},{.23,.82,.77});
 orb(753,"dune",{.12,.04,.015},{.79,.26,.089});
}
// Two stages of a cooling star. Fractures are evaluated in projected surface space.
void relic(int which){
 setup(512,512,2912+556*which);
 color bright=which?color{.37,.60,.94}:color{.99,.33,.075};
 color fire=which?color{.62,.76,1.}:color{1.,.52,.13};
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
   double x=(i+.5-W/2.)/(W*.5),y=(j+.5-H/2.)/(H*.5);
   double d=hypot(x,y)+1.e-7,r=d/.53,u=x/d,v=y/d;
   double s=sm((1.-d)*5.),e=abs(r-1.),t=f(u*5,v*5,6),fuzz=f(u*12+r,v*12+r,6,.71);
   double side=sm(.33-.6*u-.47*v+.21*t);
   color c=bright*(exp(-e*5.8)*(.05+.26*side)*(.95+.55*fuzz+.22*t));
   if(r<1.){
     double z=sqrt(1.-r*r),lx=r*u,ly=r*v,sunlit=sat(-.64*lx-.65*ly+.4*z);
     double a=atan2(lx,z)*3.,b=asin(ly)*3.,c0=f(a+11,b-2,5),m=f(a+3,b+17,6),q=f(a*6+z,b*7,7,.68);
     double ridge=abs(f(a+.81*m,b+c0*.73,5)+.073*q);
     double seam=exp(-49.*ridge);
     double veins=exp(-12.*ridge);
     double flow=sm((m-c0)*1.9+.41);
     color stone=mix({.025,.023,.036},{.13,.15,.17},c0+.51)*(.72+.94*q+.16*m);
     c=stone*(.14+pow(sunlit,1.29)*1.13);
     double ember=(.15+.79*flow)*(which?.16:1.);
     c+=bright*(veins*ember*.72+(.07+fuzz*.023)*sq(1.-z));
     c+=fire*(seam*ember*1.83);
     c+=mix(white,bright,.59)*(pow(1.-z,4)*(.28+.71*side));
   }
   c+=bright*(exp(-e*67)*(.38+.88*side)*(.83+.56*fuzz));
   if(which)c+=white*(exp(-e*138)*.77*(.39+side));
   pixels[W*j+i]=c*s;
 }
 store(which?"cinder":"ember");
}
