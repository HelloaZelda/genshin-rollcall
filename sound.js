import glass from './glass'
export function sounds(){
 const $=s=>document.querySelector(s),button=$('#sound'),slider=$('#volume')
 let ctx,bus,noise,sample,muted=localStorage.getItem('wishMuted')==='1',active=new Set(),generation=0
 slider.value=localStorage.getItem('wishVolume')??45
 function update(){
  button.textContent=muted?'已静音':'音效开'
  button.setAttribute('aria-pressed',String(!muted))
  $('#level').textContent=slider.value+'%'
  if(bus)bus.gain.setTargetAtTime(muted?0:slider.value/100,ctx.currentTime,.008)
 }
 function stop(){
  generation++
  for(const src of active){
   try{src.disconnect();src.stop()}catch{}
  }
  active.clear()
 }
 function unlock(){try{enable()}catch{muted=true;button.textContent='音效不可用'}}
 function enable(){
  if(muted||!window.AudioContext)return
  if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
  ctx=new AudioContext()
  ctx.resume().catch(()=>{})
  bus=ctx.createGain();bus.connect(ctx.destination);update()
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const id=generation
  ctx.decodeAudioData(Uint8Array.from(atob(glass),x=>x.charCodeAt(0)).buffer).then(b=>{
   sample=b
   if(generation===id&&!muted)cue('startup',0,.84,.75,1.16)
  }).catch(()=>{})
  $('#hint').hidden=true
 }
 function cue(...args){try{emit(...args)}catch{stop()}}
 function emit(type,delay,length,volume,rate=1,startHz=0,endHz=0){
  if(!ctx||muted||!+slider.value)return
  const at=ctx.currentTime+delay,src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=startHz?noise:sample
  if(!src.buffer)return
  src.playbackRate.value=rate
  if(startHz){
   src.loop=true
   const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=.84
   f.frequency.setValueAtTime(startHz,at);f.frequency.exponentialRampToValueAtTime(endHz,at+length)
   src.connect(f).connect(gain)
  }else src.connect(gain)
  gain.gain.setValueAtTime(.0001,at)
  gain.gain.linearRampToValueAtTime(startHz?volume:volume*2.4,at+(startHz?length*.4:.008))
  gain.gain.exponentialRampToValueAtTime(.0001,at+length)
  gain.connect(bus);active.add(src);src.onended=()=>{active.delete(src);gain.disconnect()}
  src.start(at);src.stop(at+length)
 }
 function flight(special){
  stop()
  cue('launch',0,1.75,.61,1,180,2600)
  cue('rush',1.34,2.45,.48,1,500,3800)
  cue('burst',3.46,.86,.8,1.4)
  if(special==='radiance')cue('prism',3.65,1.45,.47,1,5800,1100)
  cue('fall',4.65,1.42,.75,1,2100,160)
 }
 function reveal(rank,special){
  stop()
  cue('impact',0,.48,.65,1,620,90)
  cue('crystal',.25,rank===5?1.6:1,.92,rank===5?.83:1.35)
  if(special==='radiance')cue('sparkle',.45,1.04,.42,1,900,6800)
 }
 slider.oninput=()=>{muted=!+slider.value;localStorage.setItem('wishVolume',slider.value);localStorage.setItem('wishMuted',+muted);unlock();update();if(muted)stop()}
 button.onclick=()=>{muted=!muted;if(!muted&&!+slider.value)slider.value=45;localStorage.setItem('wishVolume',slider.value);localStorage.setItem('wishMuted',+muted);if(muted)stop();else{unlock();cue('on',0,.5,.65)}update()}
 document.addEventListener('pointerdown',e=>{if(e.target!==button)unlock()},true)
 document.addEventListener('click',e=>{
  if(e.target===button)return
  unlock()
  if(e.target.closest('button')&&!e.target.closest('#stage'))cue('click',0,.072,.37,1,2400,470)
 },true)
 document.addEventListener('keydown',e=>{if(!e.repeat)unlock()},true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();ctx?.suspend().catch(()=>{})}else if(ctx&&!muted)ctx.resume().catch(()=>{})})
 update();$('#hint').hidden=muted
 return {flight,reveal,stop}
}
