import {clouds} from './clouds'
// Coordinates in units of the master film's height. Positive y points up.
export const shared = `
uniform float t,ratio,multi,captureFX;
uniform vec2 frameSize,offset,head,axis;
uniform vec3 tint;
varying vec2 uv0;
const vec3 ice=vec3(.19,.63,1.);
const vec3 sun=vec3(1.,.58,.16);
float rise(float a,float b){return smoothstep(a,b,t);}
float pulse(float a,float w){float k=(a-t)/w;return exp(-k*k);}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(float i){return fract(sin(i*42.362)*512.981);}
`
export const screen=`
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const film = shared+`
${clouds}
vec3 glint(vec2 d,vec3 c,float power){
 vec2 p=abs(d);
 float r=length(p);
 float core=exp(-r*112.)*2.1;
 float rays=exp(-p.y*740.-p.x*11.)+exp(-p.x*595.-p.y*59.);
 return power*(c*(.54*exp(-r*19.)+rays)+vec3(core));
}
vec3 lens(vec2 d){
 float r=length(d),age=rise(2.97,3.31);
 float edge=(r-.08-.176*age)*100.;
 vec3 rainbow=exp(-abs(vec3(edge)+vec3(-1.5,0.,1.5))*.73);
 return rainbow*age*smoothstep(.045,.19,abs(d.y+.44*d.x))*(1.-rise(3.47,3.68));
}
void main(){
 vec2 p=(uv0-.5)*frameSize+offset;
 vec2 d=p-head;
 float gold=rise(2.79,3.14);
 vec3 color=mix(ice,tint,gold);
 float flight=rise(.9,1.25)*(1.-rise(4.48,4.63))+rise(5.25,5.44);
 float approach=pulse(1.46,.097);
 float plunge=rise(5.62,5.98);
 float flash=rise(3.48,3.512)*(1.-rise(3.514,3.641))+rise(5.82-.077*multi,5.976)*.86;
 vec3 col=t<1.35?passage(p):atmosphere(p);
   col*=1.-.142*rise(.56,1.14)*(1.-rise(1.29,1.36));
   if(t>=1.35 && t<1.66){
    float swipe=1.-rise(1.478,1.66);
    vec3 field=mix(vec3(.38,.73,1.),vec3(.16,.32,.66),uv0.x);
    col=mix(col,field,swipe);
   }
   col=mix(col,vec3(1.),1.-rise(.064,.792));
   if(t<1.7)col+=glint(d,ice,.58+approach);
   col+=glint(d/(.69+approach*6.+plunge*2.8),color,flight*.91);
   col+=lens(d)*1.46;
   
   float lateral=abs(dot(d,vec2(-axis.y,axis.x)));
   float rush=approach*.61+plunge*.69;
   col+=color*exp(-lateral*15./(.7+rush))*rush*2.1;
   col+=color*exp(-abs(d.y)*550.-abs(d.x)*7.)*flight*(.34+gold);
   col+=color*exp(-abs(d.x)*460.-abs(d.y)*32.)*.55*flight;
   float intensity=.27;
 col+=intensity*flight*color*exp(-length(d)*9.);
 for(int j=0;j<8;j++){
  float k=float(j);
  vec2 v=rot((hash(k+3.)-.5)*.29)*axis;
  float l=-dot(d,v);
  float w=abs(dot(d,vec2(-v.y,v.x))+.0015*sin(l*21.+t*11.+k));
  float h=fract(1.5*l+t*(.98+hash(k))+.27*k);
  col+=color*flight*intensity*exp(-w*1100.-abs(l)*2.)*smoothstep(.02,.14,l)*smoothstep(.5,1.,h);
 }
 float blast=pulse(3.56,.058)+pulse(5.96,.144);
 float flare=rise(3.48,3.55)*(1.-rise(3.62,4.42));
 if(captureFX>.5 && t>3.35 && t<4.8){
   float age=t-3.35;
   float a=atan(d.y,d.x);
   float r=length(d);
   vec3 prism=.56+.44*cos(vec3(.0,2.15,4.3)+a*3.-age*7.);
   float ring=exp(-110.*abs(r-.44*age))+.7*exp(-170.*abs(r-.32*age));
   float beams=pow(abs(cos(a*8.+age*1.5)),32.)*exp(-r*5.);
   col+=(prism+vec3(.42,.0,.35))*(ring+beams)*rise(3.35,3.6)*(1.-rise(4.15,4.8));
 }
 col+=tint*flare*(.68+.63*exp(-length(d)*3.3));
 float rays=atan(d.y,d.x);
 float spokes=pow(abs(sin(rays*13.+.6*sin(31.*rays)+t)),14.);
 col+=blast*vec3(1.,.75,.44)*spokes*exp(-length(d)*3.1)*1.3;
 col+=vec3(1.,.68,.37)*blast*exp(-abs(d.x)*19.)*.72;
 col+=vec3(1.,.82,.58)*blast*exp(-abs(d.y)*92.)*.82;
 col+=vec3(.114,.19,.32)*pulse(4.59,.421)*(1.-.43*uv0.y);
 col+=vec3(.12,.24,.48)*pulse(2.25,1.08)*(.29-.16*uv0.y);
 col+=vec3(.28,.39,.56)*.051*rise(4.96,5.23);
 col=mix(col,vec3(1.),clamp(flash+rise(5.91,5.99),0.,1.));
 gl_FragColor=vec4(col,1.);
}
`
export const nebula=shared+`
${clouds}
void main(){
 vec2 p=(uv0-.5)*vec2(ratio,1.)-head;
 float r=length(p),a=atan(p.y,p.x);
 float hit=pulse(.62,.135);
 vec2 q=rot(.08*t)*p;
 vec3 dust=vec3(fractal(q*4.1+.17*t));
 float rays=pow(abs(sin(17.*a+sin(13.*a-t*.62)*2.)),12.);
 float ring=exp(-240.*abs(r-.66*(1.-exp(-max(0.,t-.5)*4.))));
 float halo=exp(-3.8*r);
 vec3 col=vec3(.023,.032,.085)+tint*(.06+dust.b*halo*.83);
 col+=mix(vec3(1.,.45,.09),tint,rise(.58,.96))*(.27+rays*.16)*exp(-r*2.);
 col+=vec3(1.,.71,.33)*ring*exp(-max(0.,t-.5)*3.);
 col+=(.09+hit)*vec3(1.,.84,.45)*exp(-abs(p.y)*66.-abs(p.x)*2.);
 col+=vec3(1.,.71,.31)*hit*(.28+rays)*exp(-r);
 gl_FragColor=vec4(col,1.);
}
`
export const shardVertex=shared+`
uniform float opening,px;
varying vec3 radiance;
varying vec2 dir;
varying float style;
void main(){
 float seed=position.x,u=position.y,v=position.z;
 float radius=0.,power=0.;
 vec2 p;
 vec3 c=mix(ice,tint,rise(2.8,3.1));
 float a=seed*6.283185;
 dir=vec2(cos(a),sin(a));
 style=v;
 if(opening>.5){
   float age=max(0.,t-.52);
   float z=fract(u*.96+t*.035);
   float distance=(.09+v*.92)*(.25+.85*(1.-exp(-age*(1.8+u*3.))));
   if(u<.6)distance=.05+z*1.3;
   p=head+dir*distance+vec2(.02*cos(t+u*16.),.06*sin(t*.63+v*5.));
   c=mix(tint,vec3(1.,.78,.36),step(.35,seed));
   power=(.45+.41*sin(t*(2.+u*4.)+seed*414.))*(.7+1.2*pulse(.78,.3));
   radius=2.+8.*pow(v,6.)+pulse(.75,.2)*20.;
   style=age<.54&&u>.6?.1:.87;
 }else if(t<1.56){
   float z=fract(u+t*.51);
   dir=rot(-t*.83+z*1.6)*dir;
   p=vec2(-.19,.245)+dir*(.025+z*z*.91);
   radius=2.+z*z*17.;power=.79*sin(z*3.14159)*rise(.34,.79);
 }else{
   float age=fract(u+t*(.72+.66*v));
   float burst=pulse(3.79,.26)+pulse(5.94,.25);
   float edge=seed*2.-1.;
   vec2 side=vec2(-axis.y,axis.x);
   dir=normalize(-axis+side*edge*(.24+v*.62));
   float reach=age*(.38+v*.96);
   p=head+dir*reach+side*(age*.1*sin(14.*age+u*33.));
   if(v>.54){
     p=head+dir*reach*.68;
     dir=rot(t*2.+a)*dir;
   }
   if(burst>.13&&u>.43){
     dir=vec2(cos(a),sin(a));p=head+dir*age*1.08;
   }
   radius=(2.+18.*pow(v,7.)+burst*21.)*(1.-age*.74);
   power=(.42+burst)*sin(age*3.14159)*(1.-rise(4.46,4.58)+rise(5.32,5.46));
 }
 gl_Position=vec4(2.*(p-offset)/frameSize,0.,1.);
 gl_PointSize=max(1.,radius*px);
 radiance=c*power;
}
`
export const shardPixel=`
varying vec3 radiance;
varying vec2 dir;
varying float style;
void main(){
 vec2 p=gl_PointCoord-vec2(.5);p.y=-p.y;
 vec2 q=abs(vec2(dot(dir,p),dot(vec2(-dir.y,dir.x),p)));
 float diamond=1.-smoothstep(.27,.47,q.x+q.y*(style<.55?8.:2.3));
 float star=exp(-min(abs(p.x),abs(p.y))*40.-length(p)*4.);
 float glow=exp(-dot(q,q)*19.);
 gl_FragColor=vec4(radiance*(.36*glow+(style>.8?star*1.6:diamond)),1.);
}
`

export const home=shared+clouds+`
void main(){
 vec2 p=(uv0-.5)*vec2(ratio,1.);
 vec3 sky=mix(vec3(.76,.93,1.),vec3(.11,.42,.85),uv0.y);
 vec2 q=p*vec2(3.,5.)+vec2(t*.009,3.);
 float f=fractal(q+fractal(q*1.5)*.45);
 float v=f+abs(p.x)*.12-.17*p.y;
 float a=smoothstep(.54,.63,v);
 vec3 cloud=mix(vec3(.58,.75,.99),vec3(1.,.997,.99),smoothstep(.56,.67,v+.035*mist(q*12.)));
 sky=mix(sky,cloud,a);
 sky+=vec3(.34,.28,.17)*exp(-length(p-vec2(.08,.41))*5.);
 gl_FragColor=vec4(sky,1.);
}
`