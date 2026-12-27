// Filaments in an optically thin shell. The centre stays clear for names and stars.
void ejecta(bool cold){
 setup(1664,1248,cold?11986:1879);
 color broad=cold?color{.24,.41,.98}:color{1.,.145,.043};
 color end=cold?color{.32,1.,.97}:color{1.,.47,.15};
 color core=cold?color{.53,.30,.66}:color{.49,.096,.24};
 color frost=cold?color{.25,.51,.69}:color{.059,.32,.67};
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  double x=(i+.5-W*.5)/(W*.5),y=(j+.5-H*.5)/(H*.5);
  double d=hypot(x,y)+1e-6,ux=x/d,uy=y/d;
  double u=x*4.2,v=y*4.2;
  double a=f(1.8*ux,1.8*uy,5),b=f(3*ux+5,3*uy,5);
  double m=f(.8*u,.8*v,6),h=f(3.12*u+.6*m,3.12*v+.26*a,7,.58);
  double wispy=f(u*11.3+.6*h,v*11.3+.6*m,6,.63);
  double f1=f(ux*2.7+d*.17,uy*2.7+d*.27,7,.72);
  double f2=f(ux*7.7-d*.73,uy*7.7+d*.19,6,.68);
  double fall=sm((1.-d)*4)*sm((d-.092)*5);
  double rim=d-.596-.179*a-.089*b-.027*h-.021*wispy-.066*m;
  double inner=d-.373+.078*b-.027*h-.01*m;
  double p=pin(rim*7.5),q=pin(inner*11.6),w=sm(.49+f1*.89+.38*h+.16*wispy);
  double fil=pin(rim*41.+1.1*h)+.675*pin(rim*67.-3.1+1.24*wispy);
  double streak=pin(inner*31)+.77*pin(inner*76.-.78*f1);
  double window=sm(.42+.56*b+.67*f2-.24*f1);
  double dend=exp(-22*abs(f(u*1.43+.42*h,v*1.43-.67*m,6)+.118*wispy));
  double grains=pow(sat(.45+.68*h+.38*wispy+.23*m),3.);
  double bark=sm(.55+.63*f2+.22*wispy+.26*h);
  double arm=pow(sat(.69+f2+.76*f1+.21*wispy),5.)*sm((d-.28)*3.5)*pin((d-.49)*4.5);
  color light=mix(broad,end,sm((.56*b-.36*f2+.49)));
  light=mix(light,frost,sm((f1-.22)*2.-.42*h)*.92);
  color c=core*(.14*pin((d-.47)*3.)*grains);
  c+=light*(p*(.108+.35*bark+1.77*grains+.29*dend)*w);
  c+=mix(end,white,.26)*(fil*(w*bark*(grains+.083)*.89+.03*window));
  c+=frost*((.29*grains+.11*bark)*q*(1.-w)+streak*window*grains*.48);
  c+=light*((.09+.28*grains+.16*bark)*arm);
  c+=broad*(dend*window*(p*.24+q*.11));
  c=c*(.56+.52*rand01())*(.31+.97*window)*fall;
  pixels[j*W+i]=c;
 }
 for(int i=0;i<9800;i++){
  double a=2*pi*rand01(),w=f(cos(a)*3.5+1,sin(a)*3.5,5);
  double r=.521+.17*w+.13*(rand01()+rand01()+rand01()-1.5);
  double x=W/2.+r*cos(a)*W*.5,y=H/2.+r*sin(a)*H*.5;
  double z=pow(rand01(),7.)*.81+.12;
  flare(x,y,.31+z*.8,mix(end,white,rand01())*pow(z,2.1),rand01()<.004?4:0);
 }
 store(cold?"wisp":"ejecta");
}
void dustlane(){
 setup(1536,1152,42048);
 for(int i=0;i<31000;i++){
  double u=rand01()*2*pi,ca=cos(u),sa=sin(u);
  double w=sm(.39+.38*f(ca*3.2,sa*3.2,5)+.44*f(ca*10,sa*10,4));
  double n=rand01()+rand01()+rand01()-1.5;
  double r=.76+n*(.127+.035*w)+(rand01()<.19?.093:0.);
  double x=W/2.+r*ca*W*.49,y=H/2.+r*sa*H*.455+.009*H*(rand01()-.5);
  double z=pow(rand01(),9.2),size=(.45+3.3*z)*(.8+.29*sa);
  color tint=mix({.44,.56,.75},{.97,.73,.44},rand01());
  if(z<.89)flare(x,y,.18+size*.35,tint*((.15+z*.57)*(.13+2.18*w)));else {
   double phase=rand01()*6.28,r1=rand01()*.53+.55;
   for(int j=round(y-size*1.2);j<y+1.2*size;j++)for(int k=round(x-size*1.2);k<x+1.2*size;k++){
    if(k<0||j<0||k>=W||j>=H)continue;
    double a=(k-x)/size,b=(j-y)/size;
    double t=a*cos(phase)+b*sin(phase),v=(b*cos(phase)-a*sin(phase))/r1;
    double d=t*t+v*v;
    if(d>1.+.3*noise(a*3+52*phase,b*2.1))continue;
    double lit=sat(-ca*a-sa*b+.26*sqrt(max(0.,1.-d))+.35*(rand01()-.5));
    pixels[j*W+k]+=tint*((.11+pow(lit,1.3))*(.1+w*1.45)*(.46+rand01()*.69));
   }
  }
 }
 store("belt");
}
