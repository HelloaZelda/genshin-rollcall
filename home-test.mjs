import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 await p.addInitScript(()=>{
  localStorage.setItem('star-class-public-v1',JSON.stringify({names:['星一','星二','星三','星四','星五'],order:['星一','星二','星三','星四','星五'],demo:false,round:1,absent:[],seen:[],history:[]}))
  window.cues=[];window.active=new Set()
  const disconnect=AudioBufferSourceNode.prototype.disconnect
  AudioBufferSourceNode.prototype.disconnect=function(...args){active.delete(this);return disconnect.apply(this,args)}
  window.contexts=[]
  window.AudioContext=class extends AudioContext{constructor(...args){super(...args);contexts.push(this)}}
  const fn=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   cues.push([this.buffer.duration,this.playbackRate.value,this.context.state]);active.add(this);this.addEventListener('ended',()=>active.delete(this));return fn.apply(this,args)
  }
 })
 await p.goto(new URL('./dist/index.html',import.meta.url).href)
 for(const [width,height] of [[1280,720],[390,844],[768,1024]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(450)
  console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('#many').getBoundingClientRect().bottom]))
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('#many').getBoundingClientRect().bottom<innerHeight))
  await p.screenshot({path:'work/ui-'+width+'.jpg',quality:70})
 }
 await p.click('#gear');await p.waitForTimeout(400)
 assert(await p.evaluate(()=>cues.some(x=>x[0]===1.5&&Math.abs(x[1]-1.16)<.001)))
 await p.fill('#volume','27');await p.click('#gear');await p.click('#sound')
 const muted=await p.evaluate(()=>cues.length)
 await p.click('#list');await p.click('#close')
 assert.equal(await p.evaluate(()=>cues.length),muted)
 await p.click('#sound');await p.fill('#count','2');await p.selectOption('#effect','radiance');await p.click('#preview')
 await p.waitForTimeout(1000)
 await p.evaluate(()=>document.querySelector('#many').click())
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')).seen.length),0)
 await p.click('#skip');await p.waitForTimeout(300)
 assert.equal(await p.evaluate(()=>active.size),0)
 await p.click('#back');await p.click('#preview');await p.waitForSelector('.nameplate')
 await p.click('#result');await p.waitForTimeout(400)
 console.log(await p.evaluate(()=>cues.slice(-12)))
 assert(await p.evaluate(()=>[1.35,.83].every(v=>cues.some(x=>Math.abs(x[1]-v)<.001))))
 await p.keyboard.press('Space');await p.click('#back')
 await p.evaluate(async()=>{await contexts[0].suspend();document.dispatchEvent(new Event('visibilitychange'))})
 await p.waitForTimeout(300)
 assert.equal(await p.evaluate(()=>contexts.length),1)
 assert.equal(await p.evaluate(()=>contexts[0].state),'running')
 assert.equal(await p.evaluate(()=>cues.filter(x=>Math.abs(x[1]-1.16)<.001).length),1)
 await p.click('#sound');await p.reload()
 assert.equal(await p.innerText('#sound'),'已静音')
 assert.equal(await p.inputValue('#volume'),'27')
 assert.deepEqual(errors,[])
 console.log('HOME PASS')
}finally{await browser.close()}
const fallback=await chromium.launch({channel:'chrome'})
try{
 const p=await fallback.newPage({offline:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 await p.addInitScript(()=>{window.AudioContext=class{constructor(){throw Error('Unavailable')}}})
 await p.goto(new URL('./dist/index.html',import.meta.url).href)
 await p.evaluate(()=>{document.querySelector('.portrait img').src='gentian/wish/not-present.png'})
 await p.waitForSelector('.portrait img.unavailable')
 assert.equal(await p.getAttribute('.portrait img.unavailable','alt'),'暂无配图')
 await p.fill('#count','4');await p.click('#many')
 const expected=await p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')).history[0].items.map(x=>x.name))
 for(let name of expected){
  assert.equal(await p.innerText('.nameplate b'),name)
  await p.click('#result')
 }
 assert.deepEqual(await p.locator('aside h2').allTextContents(),expected)
 console.log('PASS missing, audio unavailable, reveal order')
}finally{await fallback.close()}
