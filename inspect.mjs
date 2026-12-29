import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1024,height:640}})
p.on('console',x=>console.log(x.text().slice(0,400)));p.on('pageerror',console.error)
await p.context().setOffline(true);await p.goto(new URL('./dist/index.html',import.meta.url).href)
let shot=path=>p.screenshot({path:path+'.jpg'})
const total=await p.evaluate(()=>JSON.parse(localStorage.getItem('star-class-public-v1')).names.length);await shot('home');await p.click('[data-n="10"]');await p.waitForTimeout(2300);await shot('cg');await p.keyboard.press('Space');await p.waitForTimeout(600);await shot('sum');await p.click('#back')
await p.setViewportSize({width:390,height:844});await shot('phone');await p.reload();if(!(await p.innerText('#status')).includes((total-10)+' / '+total))throw Error('persistence');await p.click('[data-n="1"]');await p.waitForTimeout(500);await shot('portal');await p.mouse.click(120,300);await p.waitForSelector('#result button');console.log('offline persistence and skip PASS');await b.close()
