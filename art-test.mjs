import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import data from './dist/catalog.json' with {type:'json'}
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1100,height:710}})
await p.goto(new URL('./dist/index.html',import.meta.url).href)
const complete=data.characters.filter(x=>!x.missing.length)
const files=complete.flatMap(x=>Object.values(x.files))
await p.evaluate(async files=>{for(const file of files){const img=new Image();img.src=file;await img.decode()}},files)
console.log(files.length,'images decoded (fallback is used if no files)')
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')))
const initial=await read()
await p.click('#list');await p.click('label');await p.click('#close');await p.reload()
assert.deepEqual((await read()).cast,initial.cast)
await p.fill('#count','3');await p.click('#many')
await p.waitForSelector('.reveal img');await p.waitForTimeout(1450)
await p.screenshot({path:'reveal.jpg'})
for(let i=0;i<3;i++){
 let item=(await read()).history[0].items[i]
 assert.equal(item.id,new Map(initial.cast).get(item.name))
 const actual=await p.getAttribute('.reveal img','src'),expected=data.characters.find(x=>x.id===10000000+item.id)?.files?.splash
 if(expected)assert.equal(actual,expected);else assert(actual.startsWith('data:image/svg+xml'))
 await p.click('#result b')
}
assert.equal(await p.locator('aside img.wish').count(),3)
console.log('PASS')
}finally{await b.close()}
