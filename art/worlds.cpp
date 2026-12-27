// View-space render of fractured, impact-scarred and volatile worlds.
// The base view places the key light above-left. map.js turns each visible
// hemisphere towards the barycentre. Longitudes wrap on the hidden side.
struct impact {double x,y,z,r,age,rays;};
struct specimen {
 string id;int seed,style;
 color base,dust,air,hot;
 double basin,ash,phase;
};
double pin(double x){return exp(-x*x);}
void moon(const specimen& s){
 setup(512,512,s.seed);
 vector<impact> basins;
 for(int i=0;i<92;i++){
  double theta=2*pi*rand01(),nz=rand01(),lat=sqrt(1.-nz*nz);
  double rad=(i<4?.174+rand01()*.17:.018+pow(rand01(),4)*.124);
  double age=rand01();
  basins.push_back({lat*cos(theta),lat*sin(theta),nz,rad,age,rand01()});
 }
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double x=(i+.5-W*.5)/(W*.5),y=(j+.5-H*.5)/(H*.5),D=hypot(x,y)+1.e-8;
  double r=D/.53,tx=x/D,ty=y/D,edge=abs(r-1),theta=atan2(y,x);
  double side=sat(.39-.53*tx-.51*ty);
  double puff=f(6*tx+.1*r,6*ty-.2*r,6,.67);
  double corona=exp(-edge*5.5)*(.028+.257*side)*(.96+.44*puff);
  color out=s.air*corona;
  if(r<1.){
   const double X=tx*r,Y=ty*r,Z=sqrt(max(0.,1.-r*r)),nx=atan2(X,Z),ny=asin(Y);
   double u=nx*2.97+2.43,v=ny*3.36-1.23;
   double cirrus=f(u*4.1+2.5,v*4.1+1.24,6,.63);
   double relief=f(u*23+2,v*23+nx*.5,5,.64);
   double rock=f(u*.72-.22,v*.72-.09,7,.64),ridge=f(u*1.44-.16+.18*rock,v*1.44+.15*cirrus,6,.61);
   double ice=f(u*.61+.36*ridge,v*.61+.38*rock+3,7,.58);
   double floorheight=.12+.68*rock+.21*ridge+.16*cirrus+.055*relief;
   double sheen=0,rough=0,excav=0,vents=0,displace=0;
   if(s.basin>0){
    for(auto t:basins){
     double a=X-t.x,b=Y-t.y,c=Z-t.z;
     double rr=a*a+b*b+c*c;
     if(rr>6*sq(t.r))continue;
     double rad=sqrt(rr)/t.r+.036*cirrus+.016*relief;
     double toward=(-a*.69-b*.67+c*s.phase)/(sqrt(rr)+1e-6);
     double rays=.5+.49*sin(atan2(a,b)*(26+round(23*t.r))+cirrus*.96);
     double age=.65+.35*t.age;
     double lip=pin((rad-.96)*8.5);
     double bowl=sm((1.-rad)*2.94);
     rough+=age*(lip*.54+pin(rad*11.)*.5-bowl*.23);
     excav+=age*toward*(-.67*pin((rad-.73)*4)+.71*pin((rad-1.09)*8));
     if(t.r>.14)rough+=sm((rad-1.)*8)*sm((2.4-rad))*pow(rays,7.)*age*t.r*.63;
    }
   }
   // Volcanic ridges, icy fissures or atmospheric shear around a rotating pole.
   double plates=f(u*.61+.29*cirrus+.19*ice,v*.8+.24*rock+.06*ridge,5,.55);
   double fissures=exp(-38*abs(plates+.037*cirrus+.018*relief));
   double fault=exp(-10*abs(plates+.037*cirrus+.018*relief));
   double hot=sm(.61+ice*1.29-.54*rock);
   color surface=mix(s.base,s.dust,sm((floorheight+.34)*1.07));
   color glow=black;
   double atmosphere=1;
   if(s.style==1){
    // Multiscale solidifying lava lakes. The broken rock in their interior stays dark.
    double h=floorheight+.33*ice+.09*cirrus;
    double molten=sm((.11-h)*4);
    vents=(.31+1.56*hot)*(.61*fissures+.27*fault+1.1*pin((h-.04)*21));
    vents+=molten*pow(sat(1.88*ridge+.61*cirrus+.25*relief+.3),2.4);
    surface=surface*(1.-.54*molten);
    glow=s.hot*(vents*(.85+.56*cirrus+.24*relief)+.05*molten)+mix(s.hot,white,.49)*pow(sat(vents-.65),4);
   }else if(s.style==2){
    // Differential rotation and cloud trains.
    double a=u*.47,b=v*2.3+rock*.38+.12*cirrus;
    double z=f(a+ice*.43,b+f(a,b,6,.51)*.7,7,.57);
    double seam=f(a+z*.33,b*4.7+z*.63+.29*ice+.056*relief,6,.61);
    double ribbon=sin(7.9*b+z*4.85+seam*1.73);
    surface=mix(s.base,s.dust,.62+.47*z+.22*seam+.196*ribbon);
    surface=mix(surface,s.hot,sm((z+seam*.45+.16*ribbon-.19)*2.1)*.65);
    surface=surface*(.98+.14*relief+.16*cirrus+.21*seam);
    sheen=.24;
   }else if(s.style==3){
    double terr=sm((floorheight-.091)*12);
    double coast=pin((floorheight-.12)*16.);
    double cloud=sm((f(.76*u+.51*ridge,.69*v+.42*ice+2.7,7,.64)+.44*cirrus+.06*relief-.078)*1.97);
    surface=mix(s.base,s.dust*(1.0+.23*cirrus+.55*ridge),terr);
    surface+=s.air*(.15*coast);
    surface=mix(surface,s.hot,cloud*.81);sheen=(1-terr)*(1-cloud);
   }else if(s.style==4){
    // Frozen crust and weathered mineral scars.
    double w=sat(.52+.74*ice+.26*ridge+.22*cirrus);
    surface=mix(s.base,s.dust,w);
    surface=surface*(1.-(.45*hot+.42)*fault);
    glow=s.hot*(hot*(.17*fault+.42*fissures)+.022*sm(ice+.22));
    atmosphere=.71;
   }else{
    double w=sat(.53+.8*ice+.74*ridge+.18*cirrus);
    surface=mix(surface,s.dust,w*.48);
    surface=surface*(1.+.24*ridge+.25*cirrus+.13*relief);
    atmosphere=.47;
   }
   double light=(-.7*X-.68*Y+s.phase*Z)/sqrt(.9524+s.phase*s.phase);
   double sculpt=1+.24*cirrus+.19*relief+s.basin*rough;
   double albedo=pow(sat(light+excav*s.basin*.77*sm((light+.05)*3.)),.82);
   double night=.018+(.053+.016*sm(ice))*s.ash;
   double against=pow(sat((.69*X+.57*Y+.27*Z)*1.03),4.);
   double tangent=sq(1.-Z);
   double glint=pow(sat(-.426*X-.421*Y+.800*Z),76.);
   out=surface*((albedo*1.43+night)*max(.11,sculpt))
      +s.air*(atmosphere*(tangent*(.2+1.06*side)+against*.029))
      +mix(s.air,white,.45)*(sheen*glint*1.65)
      +glow+color{.004f,.005f,.011f};
   out+=s.hot*(s.style==1?.22:.031)*(1-side)*pow(1-Z,2.32);
  }
  double limb=exp(-79*edge)*(.207+1.02*side)*(1.+puff*.48);
  out+=s.air*limb+mix(white,s.air,.72)*(exp(-151*edge)*(.15+.7*side));
  pixels[j*W+i]=out*sm((1-D)*4.8);
 }
 store(s.id);
}
void worlds(){
 vector<specimen> worlds={
 {"magma",510,1,{.025,.016,.032},{.31,.15,.084},{1.,.143,.034},{1.,.161,.012},.53,1.,.22},
 {"brass",882,0,{.076,.048,.01},{.48,.304,.139},{.94,.52,.18},{.96,.66,.44},1.04,1.,.11},
 {"plume",718,1,{.014,.013,.033},{.172,.09,.163},{.87,.26,.24},{1.,.11,.156},.45,1.,-.15},
 {"agate",696,4,{.043,.021,.046},{.48,.189,.071},{.99,.4,.14},{1.,.67,.36},.69,.55,.31},
 {"tarnish",1992,0,{.017,.029,.063},{.37,.301,.193},{.73,.6,.35},{.96,.48,.073},1.18,1.,-.32},
 {"ash",485,0,{.096,.063,.067},{.41,.272,.24},{1.,.45,.19},{1.,.27,.05},.89,.65,.62},
 {"slate",518,0,{.032,.04,.054},{.29,.30,.30},{.59,.63,.7},{.72,.68,.61},1.11,.9,.5},
 {"obsidian",139,0,{.008,.006,.03},{.18,.176,.318},{.56,.52,.84},{.61,.53,.79},1.16,.74,-.31},
 {"rime",3319,4,{.012,.025,.053},{.22,.329,.43},{.31,.69,.89},{.12,.56,1.},.82,.84,.18},
 {"lunar",727,0,{.057,.074,.091},{.43,.441,.475},{.58,.8,1.},{.44,.8,1.},1.12,.92,-.1},
 {"permafrost",988,4,{.048,.062,.109},{.52,.67,.79},{.43,.48,.75},{.38,.48,.7},.8,.64,-.47},
 {"typhoon",30,2,{.008,.044,.184},{.12,.382,.85},{.21,.68,.99},{.87,.92,1.},0,.15,.39},
 {"aurora",825,2,{.014,.043,.115},{.018,.55,.4},{.21,.94,.81},{.78,1.,.7},0,.15,.31},
 {"titan",219,2,{.14,.042,.028},{.98,.58,.231},{.99,.71,.34},{1.,.86,.7},0,.21,.12},
 {"world",719,3,{.01,.093,.33},{.083,.316,.131},{.13,.57,1.},{1.,1.,.95},0.,.33,.59},
 {"aqua",1288,3,{.006,.077,.273},{.016,.55,.72},{.14,.73,1.},{.83,.95,.98},0.,.21,.11},
 {"lilac",1878,2,{.041,.012,.084},{.45,.088,.365},{.84,.4,.82},{.997,.811,.93},0,.23,.44},
 };
 for(auto&s:worlds)moon(s);
}
