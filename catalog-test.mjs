import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {effect,tone,rank} from './effects.js'
import data from './dist/catalog.json' with {type:'json'}
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true})
 await p.goto(new URL('./dist/index.html',import.meta.url).href)
 console.log(await p.innerText('#book'))
 await p.click('#book')
 for(const [id,n,c] of [[137,4,'#b175ff'],[149,5,'#ffae42'],[147,5,'#ffae42']]){
  const x=data.characters.find(x=>x.id===id+1e7)
  assert.equal(rank(id),n);assert.equal(tone(id),c)
  await p.fill('#library input',x.en)
  assert((await p.innerText('#library>div')).includes(x.zh))
  assert.equal(await p.locator('#library b').first().evaluate(el=>el.style.color),n===4?'rgb(177, 117, 255)':'rgb(255, 174, 66)')
 }
 assert.equal(effect([{id:137},{id:149}],'normal').highest,5)
 await p.click('#close');await p.click('#list')
 assert(await p.isHidden('#library'))
 const available=data.characters.filter(x=>!x.missing.length)
 const valid=new Set((available.length?available:data.characters.filter(x=>x.wish)).map(x=>x.id-1e7))
 assert(await p.evaluate(ids=>JSON.parse(localStorage.getItem('star-class-public-v1')).cast.every(([,id])=>ids.includes(id)),[...valid]))
 console.log('catalog PASS')
}finally{await b.close()}
