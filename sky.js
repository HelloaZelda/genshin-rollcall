import {meteors} from './meteors'
import * as T from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {home,screen,film,nebula,shardVertex,shardPixel} from './shaders'

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const W=16/9
// Seconds, x from left, y from top, inclination below horizontal.
// After the tracking shot the camera whips up, then catches the diving star.
const keys=[
 [0,.391,.26,27],[.833,.391,.26,36],[1,.417,.317,48],[1.2,.41,.27,58],
 [1.333,.494,.386,63],[1.35,.82,1.13,62],[1.477,.777,1.05,59],[1.62,.702,.81,51],[1.75,.507,.525,23],
 [1.8,.512,.539,22],[2,.5,.528,21],[2.2,.525,.544,20],[2.4,.528,.539,20],
 [2.6,.538,.545,19],[2.8,.55,.556,19],[3,.553,.55,19],[3.26,.553,.56,18],
 [3.42,.559,.547,18],[3.54,.642,.713,14],[3.94,.66,.685,13],[4.1,.654,.595,12],
 [4.2,.675,.553,12],[4.3,.66,.473,11],[4.4,.663,.411,11],[4.5,.766,.233,11],
 [4.63,1.04,.12,11],[4.8,1.24,-.12,11],[5.14,.613,-.23,67],[5.30,.654,.04,67],
 [5.4,.662,.224,68],[5.5,.634,.306,68],[5.6,.585,.419,65],[5.7,.578,.556,64],
 [5.8,.619,.591,61],[5.91,.667,.822,58],[6.04,.69,.93,57]
]
export function track(t){
 const i=keys.findIndex(k=>k[0]>t)
 if(i<1)return keys[i===0?0:keys.length-1]
 const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0])
 return a.map((x,j)=>x+(b[j]-x)*f)
}
function layer(stage,reveal=false,count=1,fx){
 const renderer=new T.WebGLRenderer({powerPreference:'high-performance'})
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.04,100)
 const params={t:0,multi:+(count>1),ratio:1,px:1,opening:+reveal,
   frameSize:new T.Vector2(),offset:new T.Vector2(),head:new T.Vector2(),axis:new T.Vector2(),
   captureFX:+(fx?.special==='radiance'),tint:new T.Color()}
 const uniforms=Object.fromEntries(Object.entries(params).map(([k,value])=>[k,{value}]))
 function add(obj){obj.frustumCulled=false;scene.add(obj)}
 add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:screen,fragmentShader:reveal?nebula:film,depthWrite:false})))
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from({length:(reveal?660:310)*3},()=>Math.random()),3))
 add(new T.Points(geometry,new T.ShaderMaterial({uniforms,vertexShader:shardVertex,fragmentShader:shardPixel,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
 const update=reveal?null:meteors(scene,camera,count,params.tint)
 let composer,bloom,slow=0,last,scale=1
 const canvas=renderer.domElement
 canvas.className=reveal?'aura':'flight'
 stage.prepend(canvas)
 function size(){
  const ratio=innerWidth/innerHeight
  uniforms.ratio.value=ratio
  const h=reveal?1:Math.min(1,W/ratio)
  params.frameSize.set(ratio*h,h)
  const pr=scale*Math.min(devicePixelRatio,1540/innerWidth,920/innerHeight,1.25)
  uniforms.px.value=innerHeight*pr/740
  renderer.setPixelRatio(pr);renderer.setSize(innerWidth,innerHeight,false)
  if(composer){composer.setPixelRatio(pr);composer.setSize(innerWidth,innerHeight)}
 }
 size()
 if(renderer.extensions.has('EXT_color_buffer_float')&&navigator.hardwareConcurrency>=6){
   composer=new EffectComposer(renderer)
   composer.addPass(new RenderPass(scene,camera))
   bloom=new UnrealBloomPass(new T.Vector2(400,240),reveal?.28:.21,.36,1.04)
   composer.addPass(bloom)
 }
 window.addEventListener('resize',size)
 function draw(t){
  uniforms.t.value=t
  const {frameSize,offset,head,axis}=params
  if(reveal){
   const wide=innerWidth>innerHeight
   head.set(wide?.105*innerWidth/innerHeight:0,wide?.018:.1)
  }else{
   const [,x,y,deg]=track(t+(count>1?.043*T.MathUtils.smoothstep(t,5.29,5.67):0))
   head.set((x-.5)*W,.5-y)
   axis.set(Math.cos(deg*Math.PI/180),-Math.sin(deg*Math.PI/180))
   // The camera follows the action during portrait cropping, never mirrors it.
   const pan=T.MathUtils.smoothstep(t,.85,1.83),tilt=T.MathUtils.smoothstep(t,2,3.6)
   const focus=.394+.106*pan+.096*tilt
   const room=W-frameSize.x
   offset.set(T.MathUtils.clamp((focus-.5)*W,-room*.5,room*.5),0)
   const c=params.tint.set(fx.color).convertLinearToSRGB()
   if(fx.special==='radiance'){
    c.setRGB(1,.55,.08).lerp(new T.Color(.84+.15*Math.cos(8*t),.18,.96),T.MathUtils.smoothstep(t,3.39,3.9))
   }else if(fx.special==='aurora')c.setHSL(.48+.1*Math.sin(6*t),1,.6)
   update(t,params)
  }
  const now=performance.now()
  if(now-last>36&&++slow===7){
   scale=.75
   if(bloom)bloom.enabled=false
   size()
  }
  last=now
  if(composer&&bloom.enabled)composer.render();else renderer.render(scene,camera)
 }
 function dispose(){
  window.removeEventListener('resize',size)
  canvas.remove()
  for(const obj of scene.children){obj.material.dispose();obj.geometry.dispose();if(obj.isInstancedMesh)obj.dispose()}
  bloom?.dispose();composer?.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 return {draw,dispose,tint:params.tint}
}
function tryLayer(...args){
 try{return layer(...args)}catch(error){console.warn('WebGL 降级',error);return null}
}
export function fly(stage,done,count,style){
 if(reduced()&&!stage.classList.contains('testing')){done();return}
 const fx=tryLayer(stage,false,count,style)
 if(!fx){done();return}
 let cancelled=false,raf,start
 function stop(){
  if(cancelled)return
  cancelled=true;cancelAnimationFrame(raf);fx.dispose()
 }
 function frame(now){
  start??=now
  const t=(now-start)/1000
  if(t>=6.04){stop();done();return}
  fx.draw(t)
  raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return stop
}

let glow,loop
export function uncover(stage,color){
 if(reduced()&&!stage.classList.contains("testing"))return
 glow??=tryLayer(stage,true)
 if(!glow)return
 cancelAnimationFrame(loop)
 glow.tint.set(color).convertLinearToSRGB()
 const start=performance.now()
 function frame(){
  const t=(performance.now()-start)/1000
  glow.draw(t)
  if(t<9)loop=requestAnimationFrame(frame)
 }
 frame()
}
export function clearAura(){
 cancelAnimationFrame(loop);glow?.dispose();glow=null
}

export function homeSky(host,stage){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
 if(!gl)return
 const r=new T.WebGLRenderer({canvas,context:gl})
 const uniforms={t:{value:0},ratio:{value:1}}
 const scene=new T.Scene(),camera=new T.Camera()
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:screen,fragmentShader:home}))
 quad.frustumCulled=false
 scene.add(quad)
 host.append(canvas)
 let mark=-1
 function size(){
  const scale=Math.min(1,940/innerWidth,630/innerHeight)
  r.setSize(innerWidth*scale,innerHeight*scale,false)
  uniforms.ratio.value=innerWidth/innerHeight
  mark=-1
 }
 function frame(now){
  if(!document.hidden && stage.hidden && !host.hidden && (mark<0||(!reduced()&&now-mark>55))){
    uniforms.t.value=now*.001
    r.render(scene,camera)
    mark=now
  }
  requestAnimationFrame(frame)
 }
 size();window.addEventListener('resize',size);frame(0)
}
