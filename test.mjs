import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {zipSync,strToU8} from 'fflate'
const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage();p.setDefaultTimeout(15000);p.on('pageerror',console.error);p.on('dialog',d=>d.accept())
await p.clock.install({time:new Date(2026,5,1,12)})
await p.goto(new URL('./dist/index.html',import.meta.url).href)
let click=x=>p.click(x),cards=()=>p.locator('article b').allTextContents()
let first=await cards();assert.equal(first.length,3);await p.reload();assert.deepEqual(await cards(),first)
await p.clock.fastForward(86400000);assert((await cards()).every(x=>!first.includes(x)))
await click('#full');console.log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement));await click('#full')
await click('#list');const absent=await p.locator('#names label').first().textContent();await click('label');await click('#close')
let all=[]
for(let n of [1,3,10]){
 await p.fill('#count',String(n));await click('#many')
 if(n===1){console.log('WebGL',await p.locator('canvas').count());await p.waitForSelector('#result b');await click('#result b')}
 else if(n===3){for(let j=0;j<3;j++){await p.waitForSelector('#result b');await click('#result b')}}
 else await click('#skip')
 let a=await p.locator('aside h2').allTextContents();while(await p.isEnabled('#more')){await click('#more');a.push(...await p.locator('aside h2').allTextContents())}assert.equal(a.length,n);all.push(...a);await click('#back')
}
assert.equal(new Set(all).size,14);assert(!all.includes(absent));await click('#reset');console.log(await p.innerText('#status'))
for(let [width,height] of [[390,844],[768,1024],[1280,720]]){await p.setViewportSize({width,height});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
for(let name of ['a.csv','a.xlsx']){
 await click('#list')
 let buffer=name.endsWith('csv')?Buffer.from('姓名\n小明\n小明'):Buffer.from(zipSync({'xl/workbook.xml':strToU8('<w><sheet/></w>'),'xl/_rels/workbook.xml.rels':strToU8('<r/>'),'xl/worksheets/sheet1.xml':strToU8('<s>'+['姓名','小明','小明'].map(x=>'<row><c t="inlineStr"><is>'+x+'</is></c></row>').join('')+'</s>')}))
 await p.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer});await p.waitForFunction(()=>document.querySelector('textarea').value.includes('小明'));await click('#apply');assert((await cards()).includes('小明·2'));await p.evaluate(()=>document.querySelector('textarea').value='')
}
console.log('PASS')
}finally{await b.close()}
