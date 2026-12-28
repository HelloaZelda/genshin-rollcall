import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1100,height:710}})
await p.goto(new URL('./dist/index.html',import.meta.url).href)
const ids=fs.readdirSync('dist/gentian/splash').filter(x=>x.endsWith('.webp'))
for(const dir of ['splash','wish','icon'])await p.evaluate(async({dir,ids})=>{
 for(const file of ids){const img=new Image();img.src='gentian/'+dir+'/'+file;await img.decode()}
},{dir,ids})
console.log(ids.length*3,'images decoded')
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')))
const initial=await read()
await p.click('#list');await p.click('label');await p.click('#close');await p.reload()
assert.deepEqual((await read()).cast,initial.cast)
await p.click('[data-n="3"]')
await p.waitForSelector('.reveal img');await p.waitForTimeout(1450)
await p.screenshot({path:'reveal.jpg'})
for(let i=0;i<3;i++){
 let item=(await read()).history[0].items[i]
 assert.equal(item.id,new Map(initial.cast).get(item.name))
 assert.equal(await p.getAttribute('.reveal img','src'),'gentian/splash/'+(10000000+item.id)+'.webp')
 await p.click('#result b')
}
assert.equal(await p.locator('aside img.wish').count(),3)
console.log('PASS')
}finally{await b.close()}
