import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import ranks from './rarity.json' with {type:'json'}
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:960,height:640}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 p.on('dialog',d=>d.accept())
 p.setDefaultTimeout(12000)
 const click=s=>p.click(s),fill=n=>p.fill('#count',String(n)),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')))
 await p.goto(new URL('./dist/index.html',import.meta.url).href)
 await click('#list');await p.fill('textarea',Array.from({length:500},(_,i)=>'演示'+i).join('\n'));await click('#apply')
 const initial=await state()
 for(let n of ['',0,-1,1.5,501]){await fill(n);await click('#many');assert(await p.innerText('#notice'))}
 for(let n of [1,2]){
  await fill(n);await p.selectOption('#effect',n===1?'normal':'radiance');await click('#preview')
  assert.equal(await p.getAttribute('#stage','data-highest'),n===1?'4':'5')
  assert.equal(await p.getAttribute('#stage','data-effect'),n===1?'normal':'radiance')
  assert.equal(await p.locator('#stage canvas').count(),1)
  for(let j=0;j<n;j++){
   await p.waitForSelector('.nameplate')
   assert.equal(await p.locator('.nameplate span').count(),4+j)
   assert.equal(await p.locator('#result').evaluate(el=>el.style.getPropertyValue('--tone')),j?'#ffae42':'#b175ff')
   await click('#result')
  }
  await click('#back')
 }
 assert.deepEqual(await state(),initial)
 await fill(500);await p.selectOption("#effect","aurora");await click("#preview");await p.waitForTimeout(4100);await click("#skip");await click("#back");assert.deepEqual(await state(),initial)
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const n of [1,2,4,7,10,11,465]){
  if(n===7)await p.setViewportSize({width:390,height:844})
  if(n===11)await p.setViewportSize({width:960,height:640})
  await fill(n);await click(n===1?'[data-n]':'#many')
  const st=await state(),items=st.history[0].items
  assert.equal(items.length,n);assert.equal(new Set(st.seen).size,st.seen.length)
  assert.equal(+await p.getAttribute('#stage','data-highest'),Math.max(...items.map(x=>ranks[x.id])))
  await p.keyboard.press('Space')
  let total=0
  do{
   const page=await p.locator('aside section').evaluateAll(nodes=>nodes.map(x=>[x.querySelector('h2').textContent,x.querySelector('small').textContent.length,x.style.getPropertyValue('--tone')]))
   assert(page.length)
   for(let [name,k,c] of page){let x=items[total++];assert.equal(name,x.name);assert.equal(k,ranks[x.id]);assert.equal(c,k===4?'#b175ff':'#ffae42')}
   if(total<n)await p.locator('#more').evaluate(el=>el.click())
  }while(total<n)
  assert.equal(total,n);await click('#back');console.log('PASS',n)
 }
 await click('#many');assert(await p.innerText('#notice'));assert.equal((await state()).seen.length,500)
 assert.deepEqual(errors,[])
}finally{await b.close()}
