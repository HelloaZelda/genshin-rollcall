// Entirely analytical cloud field. No samplers or precomputed images.
// Domain-warped noise controls the illuminated edges of layered cloud banks.
export const clouds=`
float rand2(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float mist(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(rand2(i),rand2(i+vec2(1.,0.)),f.x),
            mix(rand2(i+vec2(0.,1.)),rand2(i+1.),f.x),f.y);
}
float fractal(vec2 p){
 const mat2 m=mat2(1.63,1.27,-1.27,1.63);
 float s=.5*mist(p);p=m*p+8.71;
 s+=.25*mist(p);p=m*p+6.32;
 s+=.125*mist(p);p=m*p+2.29;
 return s+.0625*mist(p)+.03125*mist(m*p);
}
float billow(vec2 p){
 vec2 i=floor(p),q=fract(p);
 float d=1.;
 for(int x=0;x<=1;x++)for(int y=0;y<=1;y++){
  vec2 v=vec2(float(x),float(y));
  float n=rand2(i+v);
  d=min(d,length(q-v+.27*(vec2(n,fract(n*7.9))-.5))-.28*n);
 }
 return d;
}
vec3 portal(vec2 p,float time,float zoom){
 vec2 q=p/zoom;
 float r=length(q);
 vec2 v=rot(.46*time-.94*r)*q;
 float a=atan(v.y,v.x);
 float n=fractal(10.*v+vec2(.13*time,2.));
 float wisps=fractal(v*21.+vec2(n,r)*2.);
 float funnel=r+.056*(n-.45)+.014*sin(a*9.+r*17.);
 vec3 sky=mix(vec3(.015,.063,.22),vec3(.28,.63,1.),smoothstep(.06,.48,r));
 sky+=vec3(.23,.47,.71)*smoothstep(.105,.25,funnel+.045*wisps);
 sky+=vec3(.18,.29,.42)*smoothstep(.07,.24,r)*pow(.5+.5*sin(a*17.+r*41.+n*7.),3.);
 for(int i=0;i<3;i++){
  float k=float(i);
  vec2 w=rot(-k*.29-.07*k*time)*v*(5.1-k*.82)+k*14.;
  float b=billow(w+.34*vec2(wisps,n));
  float d=funnel-.255-k*.146+.122*(.47-b)+.048*(wisps-.48);
  float edge=1.-smoothstep(.0,.058+.012*k,d);
  float light=clamp(.73-b*.88+.36*(n-.46)+.24*wisps,.0,1.);
  vec3 col=mix(vec3(.125,.375,.79),vec3(.77,.91,1.),light);
  col+=vec3(.24,.28,.34)*smoothstep(.43,.64,light);
  col+=edge*vec3(.41,.36,.29);
  col+=.27*exp(-abs(d)*195.);
  sky=mix(sky,min(col,vec3(1.)),smoothstep(-.004,.006,d));
 }
 sky+=vec3(.34,.56,.96)*exp(-r*13.);
 return mix(sky,vec3(.31,.61,.99),smoothstep(.62,1.19,r)*.76);
}
vec3 passage(vec2 p){
 float z=rise(.98,1.48);
 vec2 c=vec2(-.19,.245)+vec2(-.12,.31)*z;
 return portal(p-c,t,1.+.09*(t-.72)+1.38*z);
}
vec3 atmosphere(vec2 p){
 float pan=rise(3.52,4.93);
 float tilt=mix(.116,-.008,pan);
 vec2 q=vec2(p.x,p.y-tilt*p.x);
 float bank=-.331-.161*pan;
 vec3 navy=mix(vec3(.044,.058,.175),vec3(.04,.105,.305),pan);
 vec3 sky=mix(navy,vec3(.34,.59,.986),pow(clamp((.53-p.y)/.99,0.,1.),1.63));
 sky+=vec3(.24,.25,.25)*exp(-abs(q.y-bank)*11.);
 float riseR=smoothstep(.11,1.,q.x);
 float riseL=smoothstep(.26,1.02,-q.x);
 float crest=bank+mix(.452*riseR+.135*riseL,.064,pan);
 if(q.y>crest+.17)return sky;
 for(int i=0;i<3;i++){
   float k=float(i),speed=.018+.016*k;
   vec2 w=(q+vec2((t-2.4)*speed,0.))*(12.-k*3.1)+vec2(k*21.,4.);
   float n=fractal(w*1.63);
   float b=billow(w+vec2(.27*n,.44*n));
   float cap=crest-.045*k+.037*(n-.52)+(.065+.02*k)*(.39-b)+.042*(mist(w*.43)-.4);
   float d=cap-q.y;
   float shade=clamp(.24+.63*n+.51*b-smoothstep(.0,.055,d)*.37,.0,1.);
   vec3 color=mix(vec3(.47,.62,.95),vec3(1.,.98,.99),shade);
   color+=vec3(.25,.29,.26)*exp(-max(0.,d)*142.);
   color+=vec3(.18)*smoothstep(.58,.64,n);
   sky=mix(sky,min(color,vec3(1.)),smoothstep(-.003,.003,d));
 }
 float line=q.y-bank;
 if(line<0.){
   float n=fractal(vec2(q.x*6.+t*.56,line*56.));
   vec3 sea=mix(vec3(.19,.39,.835),vec3(.72,.86,1.),exp(line*11.));
   sea+=smoothstep(.48,.74,n)*.22;
   sky=mix(sky,sea,smoothstep(.0,.105,-line));
 }
 return sky;
}
`
