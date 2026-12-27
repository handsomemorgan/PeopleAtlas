// Three different kinds of fading light for the remnants atlas.
// A lensed edge-on disk, a bipolar outflow with a dusty waist, nested elliptical shells.
void echo(int type){
 setup(960,720,51345+type*7919);
 for(int j=0;j<H;j++) for(int i=0;i<W;i++){
  double u=(i+.5-W*.5)/(.50*W),v=(j+.5-H*.5)/(.50*W);
  double fall=sm((1.-hypot(u,1.33333*v))*3.8);
  if(fall<.00001)continue;
  double d=hypot(u,v)+1.e-7,ux=u/d,uy=v/d;
  double a=f(u*3.1+1,v*3.1-2,6,.63),b=f(u*4.6,v*4.6,6,.64);
  double q=f(u*10.+a*.61,v*10.+b*.63,7,.66);
  double t=f(u*17.+q*.74,v*17.+a*.48,5,.57);
  double z=f(u*49.+b*.50,v*49.+t*.49,4,.62);
  double n=f(ux*2.68+d*.45,uy*2.68+d*.31,6,.63);
  double rays=f(ux*8.15+d*.41,uy*8.15-d*.68,6,.72);
  double dust=sat(.51+.29*a+.23*b+.48*q+.17*t+.23*z);
  double den=dust*dust;
  color L{};
  if(type==0){
   // Foreground hot disc and longitudinal orbital streaks. Multiple radii bend over and under the silhouette.
   double r0=.138;
   double Y=v-.012*a-.004*q;
   double bend=.137*pin(u*5.);
   double g1=hypot(u/1.07,(Y+.028)*1.12),g2=hypot(u,(Y-.018)*1.37);
   double r=min(hypot(u,Y*3.2),min(g1+.16*sq(max(0.,v*9)),g2+.13*sq(min(0.,v*11))));
   double radius=hypot(u,(Y+.021)*6.7);
   double disc=sm((radius-r0*1.7)*19)*sm((.864-radius)*1.75);
   double hot=pin((radius-.27)*4)*disc;
   double rings=sin(114*radius+.5*a+1.4*t+.72*z)*.51+.46;
   double w=sm((r-r0)*65.)*exp(-13.*max(0.,r-r0));
   double edge=pin((d-r0)*186);
   double shadow=sm((d-r0)*38);
   double arc=pin((v+bend)*51.);
   color fire=mix({1.,.119,.025},{1.,.66,.24},sm(.56-1.4*u+.48*a));
   color disk=mix(fire,{.91,.83,1.},sm(.34-1.5*u+.14*t)*.67);
   L+=mix(color{.18,.082,.33},fire,.43)*(den*pin((d-.274)*2.5)*.15);
   L+=fire*(w*(.63+.88*den+.41*rings)*(.95-.79*u+.56*ux*ux)*shadow);
   L+=mix(white,fire,.35)*(.68*edge*(1.-.62*ux)+.22*pin((d-r0)*34)*shadow);
   L+=fire*(.49*arc*(1.-sm(d*3.3))+.049*pin((v+.03)*5.7)*pin(u*1.6)*shadow);
   L+=disk*((disc*(.09+den*.41)+hot*(.5+rings*1.2))*(.68+.29*a-.27*ux)*sm((v+.036)*83.));
   L+=fire*(.27*pin((Y-.015)*39)*pow(sat(1.-abs(u)),.47));
   L+=mix(white,fire,.25)*(1.2*pin((Y-.023)*186)*pin(u*2.8));
   L+=fire*(.36*pin((v-.023)*209)*pin(u*1.5));
   L+=color{.26,.33,.91}*(.25*pin((u+.027*b)*34)*pin((d-.262)*7.)*shadow*(.05+den));
  }else if(type==1){
   double x=abs(u-.049*b-.025*t),y=v+.032*a+.014*q+.027*sin(6*u);
   double D=hypot(x,y);
   double w=.103+.465*pow(sat(1.9*x),1.53);
   double wing=f(ux*4.06-2,uy*4.06+3.,6,.62);
   double part=sm(1.56-2.6*abs(uy)+1.21*a+.49*rays);
   double gas=sm(.5+.69*rays+.63*q+.21*t);
   double t1=(abs(y)-w*.56-.09*wing-.035*b-.014*z);
   double edge=pin(t1*37)+.56*pin((t1-.074)*49);
   double curl=pin(t1*9.);
   double shell=pin((D-.479-.125*n-.056*t-.031*b)*13.);
   double v2=f(ux*17.05+D,uy*17.05+D,6,.62);
   double star=sm(.28+.72*v2+.26*t+.43*rays);
   double soft=pin((D-.37)*3.)*(.15+.61*den);
   color temp=mix({.033,.22,.95},{.068,.99,.81},sm(.43+.69*n+.62*q+.12*v2));
   temp=mix(temp,{1.,.258,.09},sm(.58+1.29*wing+.73*rays+.74*den-.83*abs(ux)));
   double near=pin((D-.186)*4.5);
   double sh=sm((x-.039)*11.+.29*a+.27*t);
   L+=temp*((soft*(.19+gas*.31+star*.42)+shell*(gas*.59+den*.29)+.18*near)*part*sh);
   L+=mix(temp,white,.21)*((.18+gas+.7*star)*(.36*edge+curl*.75*den)+1.09*star*gas*den*near*part)*sh;
   L+=color{1.,.27,.062}*(pin((abs(y)-.059-.13*a)*28)*pin((x-.07)*9.5)*(.2+.61*den));
   L+=color{.58,.85,1.}*(.056*pin(D*3.)+.041*pin(abs(y)*19.)*sh);
   L+=color{.109,.48,.87}*(.082*pin((x-.07)*9.)*pin(y*4.75)*den);
  }else{
   double x=u+.025*q,y=v+.016*t;
   double r=hypot(x*.91,y*1.29);
   double a0=r-.405-.043*b-.021*t-.016*z-.055*n;
   double a1=r-.263-.066*b+.026*q-.009*t;
   double halo=pin((r-.55)*4.1);
   double ripple=.5+.5*sin(81*r+3.15*b+1.56*q+.4*rays);
   double outer=pin(a0*8.85);
   double radial=sm(.31+.8*rays+.35*q+.23*t+.51*n);
   double sh=sm((r-.075)*6.);
   color aur=mix({.58,.13,.97},{.96,.206,.129},sm(.38+1.5*a+.69*t+.53*rays));
   color hot=mix({1.,.72,.20},{1.,.74,.88},sm(.29+.84*b+.49*t));
   color inner=mix({.046,.32,.91},{.083,.94,.88},sm(.51+.46*rays+.53*den+.39*t));
   L+=aur*(halo*(.021*den+.20*radial*den+.017)+outer*(.086+.57*den+.57*radial+.09*ripple));
   L+=hot*(pin(a0*39.)*(.27+.42*ripple+.71*den)*sm(.48+.69*rays+.51*b)+.13*pin(a0*11)*ripple);
   L+=inner*((.29+den*.68)*pin(a1*10)*(.46+.29*rays+.22*t+.14*n)+.29*pin(a1*54)*radial);
   L+=color{.82,.27,.12}*(.159*halo*radial*ripple*sh);
   L+=mix(aur,white,.33)*(.42*pin((r-.236-.119*rays-.04*t)*58.)*den);
  }
  pixels[j*W+i]=L*(fall*(.72+.61*rand01()));
 }
 stars(94000,.91,.79,.0029,true);
 store(type==0?"horizon":type==1?"wings":"iris",0,type==2?.76:1.);
}
