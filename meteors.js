// Physical camera depth in metres. The chase is framed around the hero;
// each companion travels along its own curved world-space ribbon.
import * as T from 'three'
const ease=T.MathUtils.smoothstep
const peak=(v,x,w)=>Math.exp(-(((v-x)/w)**2))
const white=new T.Color(1,1,1),blue=new T.Color(.035,.38,1),gold=new T.Color(1,.32,.035)
const pulseMat=tint=>new T.ShaderMaterial({
 transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 uniforms:{tint:{value:tint},clock:{value:0},sun:{value:0},strength:{value:0},seed:{value:0}},
 vertexShader:`
 varying vec2 st;
 void main(){
   st=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform vec3 tint;uniform float clock,sun,strength,seed;
 varying vec2 st;
 void main(){
  float u=st.x,x=st.y*2.-1.;
  float f=clock*6.+seed;
  float y=x+.046*sin(f+u*16.)+.023*sin(u*44.+f*1.6);
  float cut=abs(y);
  float spine=exp(-cut*17.);
  float wave=fract(u*3.4-f*.9+.37*y);
  float side=abs(y-.24-.084*sin(f+u*21.));
  float arc=exp(-side*36.)*(.15+wave*.85);
  float edge=exp(-abs(y+.37+.18*wave)*21.);
  float faceted=(.56+.44*fract(5.*y+u*4.-f))*max(0.,1.-cut*1.76);
  vec3 hue=mix(vec3(.006,.164,1.),tint*tint,sun);
  vec3 rim=mix(vec3(.1,.85,1.),tint,sun);
  float plane1=step(abs(y+.24+.18*wave),.22*(1.-wave));
  float plane2=step(abs(y-.18+.1*wave),.08+.22*wave);
  vec3 col=hue*(1.53*faceted+.26*exp(-cut*3.)+.28*plane1+.17*plane2)+rim*(.49*arc+.31*edge+.86*spine);
  col+=vec3(1.,.98,.93)*exp(-u*15.)*exp(-cut*4.8)*3.6;
  gl_FragColor=vec4(col*strength*pow(max(0.,1.-u),1.34)*(1.-smoothstep(.68,.99,abs(x))),1.);
 }`
})
function ribbon(scene,seed,camera,tint){
 const geometry=new T.PlaneGeometry(1,1,54,1),mat=pulseMat(tint)
 mat.uniforms.seed.value=seed*15.65
 const mesh=new T.Mesh(geometry,mat)
 mesh.frustumCulled=false
 mesh.renderOrder=2
 scene.add(mesh)
 const p=geometry.attributes.position
 p.setUsage(T.DynamicDrawUsage)
 return function paint(t,x,y,depth,angle,curve,width,length,brightness,hot,depthSlope){
  mesh.visible=brightness>.001
  if(!mesh.visible)return
  mat.uniforms.clock.value=t
  mat.uniforms.strength.value=brightness
  mat.uniforms.sun.value=hot
  const dx=Math.cos(angle),dy=-Math.sin(angle)
  for(let i=0;i<=54;i++){
   const u=i/54,dist=u*length
   const bend=dist*dist*curve+u*.009*Math.sin(t*10+u*8+seed)
   const r=width*(.001+Math.min(.029,dist*.34)+dist*.055)
   const cx=depth*(x-dist*dx-bend*dy),cy=depth*(y-dist*dy+bend*dx)
   const z=camera.position.z-depth*(1+dist*depthSlope)
   p.setXYZ(i,cx-depth*r*dy,cy+depth*r*dx,z)
   p.setXYZ(i+55,cx+depth*r*dy,cy-depth*r*dx,z)
  }
  p.needsUpdate=true
 }
}
export function meteors(scene,camera,count,tint){
 const tails=Array.from({length:Math.min(20,count)},(_,i)=>ribbon(scene,i,camera,tint))
 const rock=new T.OctahedronGeometry(1,0)
 const faceted=new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending})
 const shards=new T.InstancedMesh(rock,faceted,144)
 shards.frustumCulled=false;shards.renderOrder=3
 scene.add(shards)
 const gem=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{tint:{value:tint},heat:{value:0},alpha:{value:1}},
  vertexShader:`varying vec3 n;
   void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;uniform vec3 tint;uniform float heat,alpha;
   void main(){
    vec3 f=normalize(n);
    float shine=abs(dot(f,normalize(vec3(-.5,.72,.36))));
    vec3 col=mix(vec3(.085,.52,1.),tint,heat);
    gl_FragColor=vec4(col*(.6+shine)+vec3(.43+pow(shine,4.)),alpha);
   }`
 }))
 gem.renderOrder=4;scene.add(gem)
 const scratch=new T.Object3D(),color=new T.Color()
 const noise=i=>((Math.sin(i*427.39)*1643.08)%1+1)%1
 const seeds=Array.from({length:shards.count},(_,i)=>[noise(i+1),noise(i+324),noise(i+789),noise(i+1222)])
 // Extra streaks share one buffer and draw call.
 const extra=count-tails.length
 const points=new T.BufferAttribute(new Float32Array(extra*6),3)
 const lines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',points),
  new T.LineBasicMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending}))
 lines.frustumCulled=false
 lines.renderOrder=3
 scene.add(lines)
 return function update(t,{head,frameSize,axis,offset}){
  // Frustum height at distance D is D times frameSize.y.
  camera.aspect=frameSize.x/frameSize.y
  camera.fov=2*Math.atan(frameSize.y*.5)*180/Math.PI
  camera.position.set(0,0,-1.8*ease(t,0,1.55)-.57*ease(t,3.56,4.57)-1.9*ease(t,5.25,6))
  camera.updateProjectionMatrix()
  const x=head.x-offset.x,y=head.y,theta=Math.atan2(-axis.y,axis.x)
  lines.visible=extra>0&&t>3.45&&t<5.9
  if(lines.visible){
   lines.material.color.copy(tint)
   lines.material.opacity=ease(t,3.45,3.83)*(1-ease(t,5.42,5.9))*.85
   for(let j=0;j<extra;j++){
    const u=(t-3.45)*(.8+noise(j+7)*.4)
    const px=((u+noise(j+51))%1-.5)*frameSize.x
    const py=(noise(j+304)-.5)*frameSize.y-.16*(u-1)
    const z=camera.position.z-6
    points.setXYZ(j*2,px*6,py*6,z)
    points.setXYZ(j*2+1,(px-.12)*6,(py+.045)*6,z)
   }
   points.needsUpdate=true
  }
  const goldMix=ease(t,2.79,3.17),near=peak(t,1.48,.134),end=ease(t,5.32,5.96)
  const life=ease(t,.85,1.12)*(1-ease(t,4.48,4.72))+ease(t,5.21,5.39)
  const shock=peak(t,3.6,.098)+peak(t,5.94,.18)
  const depth=8-4.35*near-4.58*end
  tails[0](t,x,y,depth,theta,0,1.54+near*2.8+end*2.1,1.93,life*(.99+shock*.8+end*.64),goldMix,.2)
  for(let k=1;k<tails.length;k++){
   const r=noise(k+5),s=noise(k+23),slot=(k-1)/Math.max(1,tails.length-2)
   const dive=t>=4.56
   const u=dive?t-4.23-.42*r-.144*slot:t-3.49-.35*r
   const a=dive?-1.1+1.44*slot+(.45+s*.49)*u-.28*u*u:-1.03+u*(2.34+s*.64)
   const b=dive?.59-.83*u-.74*u*u:.49-.42*slot-.31*u+.14*s
   const angle=dive?Math.atan2(.83+1.48*u,.45+s*.49-.56*u):.20+s*.14
   const strength=ease(t,3.49,3.72)*(1-ease(t,5.65,5.98))*(.93+.63*r)
   tails[k](t,a-offset.x,b,7.2+s*4,angle,dive?.21:.01,.93+s*.73,.78+s*.51,strength/Math.sqrt(Math.max(1,tails.length/8)),goldMix,.36)
  }
  const size=.014+.026*peak(t,1.16,.19)+near*.135+.062*end
  gem.visible=life>.005
  gem.position.set(x*depth,y*depth,camera.position.z-depth)
  gem.scale.setScalar(size*depth)
  gem.rotation.set(t*7,t*5,-theta)
  gem.material.uniforms.heat.value=goldMix
  gem.material.uniforms.alpha.value=life*(.95-.83*ease(t,1.45,1.78)+.72*end)
  const dx=axis.x,dy=axis.y
  const spread=peak(t,1.96,.39)+shock+near*.86
  for(let i=0;i<seeds.length;i++){
   const [r,g,h,j]=seeds[i]
   const phase=(t*(.62+g*.9)+r)%1
   const z=depth*(.44+1.04*h)-camera.position.z
   let travel=phase*(.22+.71*g+.53*spread)
   let side=(j-.5)*(.38+spread*.75)*travel+.025*Math.sin(17*phase+h*32)
   if(shock>.15&&h<.64){
    travel=Math.cos(j*6.28)*phase*1.2;side=Math.sin(j*6.28)*phase*.93
   }
   const radius=(.001+.005*g**4)*Math.sin(phase*Math.PI)*(1+spread*2.5)*life*depth*.76
   scratch.position.set(depth*(x-dx*travel-dy*side),depth*(y-dy*travel+dx*side),-z)
   scratch.scale.set(radius*(1.65+h*3.6),radius*.54,radius*.61)
   scratch.rotation.set(t*(1+g*7),j*4,-theta+(g-.5)*.61+Math.sin(t*9+j)*.19)
   scratch.updateMatrix()
   shards.setMatrixAt(i,scratch.matrix)
   color.copy(blue).lerp(tint,goldMix).lerp(white,r**4).multiplyScalar(.35+j*.84)
   shards.setColorAt(i,color)
  }
  shards.instanceMatrix.needsUpdate=true
  shards.instanceColor.needsUpdate=true
 }
}
