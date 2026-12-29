import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1120,height:630},offline:true})
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))})
await p.addInitScript(()=>{

 HTMLMediaElement.prototype.play=()=>{throw Error('No playback')}
})
await p.goto(new URL('./dist/index.html',import.meta.url).href)
const shot=async path=>p.screenshot({path:path+'.jpg',quality:90})
const stored=()=>p.evaluate(()=>localStorage.getItem("star-class-public-v1"))
const original=await stored()
await p.click("#preview");await p.waitForSelector('canvas.flight');await p.keyboard.press("Space");await p.click("#back");assert.equal(await stored(),original);console.log("Preview PASS")
for(const [mode,n] of [['live',10],['live',3],['live',1]]){
 if(n===1)await p.setViewportSize({width:390,height:844})

 await p.fill('#count',String(n));await p.click('#many')
 const base=Date.now()
 assert.equal(await p.locator('video').count(),0)
 assert.equal(await p.locator('canvas.flight').count(),1)
 for(const [time,label] of [[690,'entry'],[2030,'blue'],[3060,'gold'],[4500,'comets'],[5370,'dive']]){
  await p.waitForTimeout(Math.max(0,time-(Date.now()-base)))
  await shot(n+label)
 }
 await p.waitForSelector('.reveal img',{timeout:5000})
 await p.waitForTimeout(180);await shot(n+'shadow')
 await p.waitForTimeout(1660);await shot(n+'final')
 assert([4,5].includes(await p.locator('.nameplate span').count()))
 assert.equal(await p.locator('canvas.aura').count(),1)
 assert.equal(await p.locator('video').count(),0)
 await p.keyboard.press('Space')
 assert.equal(await p.locator('aside img').count(),Math.min(n,8))
 await p.click('#back')
 assert.equal(await p.locator('#stage canvas').count(),0)
 console.log(n,mode,'complete',errors)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
