import {sounds} from './sound'
import {effect,rank,tone as auraColor} from './effects'
import {dial,stars} from './reveal'

import {fresh,day,up,pool,draw,readList,parseList} from './engine.ts'
import {homeSky,fly,uncover,clearAura} from './sky'
const $=s=>document.querySelector(s), key='star-class-public-v1', stage=$('#stage'),result=$('#result'),dlg=$('dialog')
const saved=JSON.parse(localStorage.getItem(key))
// The default class is compiled into app.js. Existing non-demo records take priority.
const initial=["熊唯舟", "韩曾子天", "欧阳傲雪", "王彬岚", "邬思锐", "徐畅", "张伦赫", "包心怡", "陈智健", "程泽宇", "冯越泽", "张皓阳", "高语晨", "胡嘉芮", "何裴静梓", "胡曜扬", "胡亦烊", "钟思远", "姜子涵", "刘乃心", "邱承明", "曲梓轩", "覃雅萱", "吴彦泽", "王宁静", "汪诗睿", "王贞皓", "向品臣", "叶子涵", "叶子沐", "曾熙晨", "张明昊", "赵贞宇", "崔稼荷"]
let s=(!saved||saved.demo)?fresh(initial,false):saved
let today,stop,items,i
const audio=sounds()
document.addEventListener('error',e=>{
 const el=e.target
 if(el instanceof HTMLImageElement&&el.matches('.portrait img,.reveal img,aside img,.avatar')){
  el.removeAttribute('src');el.alt='暂无配图';el.classList.add('unavailable')
 }
},true)
const settings=$('#settings')
function toggleSettings(open){settings.hidden=!open;$('#gear').setAttribute('aria-expanded',String(open))}
$('#gear').onclick=()=>toggleSettings(settings.hidden)
document.addEventListener('click',e=>{if(!e.target.closest('#settings,#gear'))toggleSettings(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleSettings(false)})
$('#palace').innerHTML=Array.from({length:21},(_,j)=>'<i style="height:'+(j===10?85:13+Math.sin(j*4)**2*32+12*Math.sin(j/20*Math.PI))+'%"></i>').join('')
const safe=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;')


import catalog from './dist/catalog.json'
const rows=catalog.characters
const priority=[47,89,52,46,30,73,87,37,91]
const available=rows.filter(x=>!x.missing.length).map(x=>x.id-10000000)
const visualIds=[...new Set([...priority.filter(id=>available.includes(id)),...available])]
const ids=visualIds.length?visualIds:rows.filter(x=>x.wish).map(x=>x.id-10000000)
const wish=rows.filter(x=>x.wish)
const missing=rows.filter(x=>x.missing.length)
$('#book').textContent='图鉴 '+catalog.version+' · 角色 '+rows.length+' · 可用立绘 '+visualIds.length+' · 缺图 '+missing.length
$('#book').onclick=()=>{
 $('#manage').hidden=$('#history').hidden=true
 const library=$('#library')
 library.hidden=false
 library.innerHTML='<h2>角色图鉴 · '+catalog.version+'</h2><p>祈愿角色 '+wish.length+' 位，其中 '+wish.filter(x=>!x.missing.length).length+' 位配图齐全。另计空、荧、埃洛伊及两种奇偶形态。若已有完整配图，优先使用完整套图；无配图时使用图鉴信息占位。</p><input type=search placeholder="搜索角色、ID 或版本"><div></div>'
 const input=library.querySelector('input')
 input.oninput=()=>{
  library.lastChild.innerHTML=[...rows].sort((a,b)=>b.id-a.id).filter(x=>[x.zh,x.en,x.id,x.version,x.element].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).map(x=>
   '<p><b style="color:'+auraColor(x.id-10000000)+'">'+safe(x.zh)+' · '+safe(x.en)+' '+x.rank+'★</b>　'+safe(x.element)+' · '+x.version+'<br><small>'+x.id+(x.wish?'':' · 非祈愿')+'　'+(x.missing.length?'缺 '+x.missing.join(' / '):'配图齐全')+'</small></p>').join('')
 }
 input.oninput();dlg.showModal()
}
const fallback='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 440"><rect width="240" height="440" rx="20" fill="#22375c"/><path d="M120 80 L134 123 L178 125 L143 151 L156 194 L120 167 L84 194 L97 151 L62 125 L106 123 Z" fill="#e9d6a0"/><text x="120" y="255" text-anchor="middle" fill="#f3e7c8" font-size="24">缺少立绘</text></svg>')
const path=(kind,id)=>rows.find(x=>x.id===10000000+id)?.files?.[kind]||fallback
function assign(state){
 const active=up(state)
 const previous=new Map(state.cast||[]),cast=new Map()
 for(const name of state.names)if(ids.includes(previous.get(name)))cast.set(name,previous.get(name))
 const used=new Set(cast.values()),free=ids.filter(id=>!used.has(id))
 for(const name of [...active,...state.order])if(!cast.has(name))cast.set(name,free.shift()??ids[cast.size%ids.length])
 state.cast=state.names.map(name=>[name,cast.get(name)])
}
function character(name){return s.cast.find(pair=>pair[0]===name)[1]}
let cache=[]
function preload(urls){
 cache=urls.map(src=>{let im=new Image();im.src=src;im.decode().catch(()=>{});return im})
}
function art(k,id,kind='splash'){
 const src=localStorage.getItem(key+k)
 return '<img class="'+(src?'custom':kind)+'" src="'+(src||path(kind,id))+'" alt="">'
}
function render(){
 today=day()
 const bg=localStorage.getItem(key+9)
 $("#sky").hidden=!!bg
 document.body.style.backgroundImage=bg?'linear-gradient(#09153066,#09153066),url('+bg+')':''
 const n=pool(s).length;$('#count').max=n;$('#notice').textContent='';preload(up(s,today).map(x=>path('splash',character(x))))
 $('#date').textContent=new Date().toLocaleDateString()+'  ✦  '+(s.demo?'演示班级':'第 '+s.round+' 轮')
 $('#classSize').textContent='班级　'+s.names.length+' 人'
 $('#boost').innerHTML=up(s).length?'今日 '+up(s).length+' 位同学点名权重 <strong>×3</strong>':'暂无在场同学'
 $('#cards').innerHTML=up(s).map((x,k)=>`<article style="--tone:${auraColor(character(x))}"><small class="rating">${"★".repeat(rank(character(x)))}</small><div class="portrait">${art(k,character(x),'wish')}</div>${[k+3,k+6].map(j=>localStorage.getItem(key+j)?`<img class="badge" style="left:${j<6?5:73}%" src="${localStorage.getItem(key+j)}">`:"").join("")}<div class="plaque"><b>${safe(x)}</b><span>${safe(rows.find(r=>r.id===1e7+character(x)).zh)}</span><em>${s.seen.includes(x)?'已点名':'UP'}</em></div></article>`).join('')||'全员缺席'
 $('#status').textContent='第 '+s.round+' 轮　剩余 '+n+' / '+s.names.length+' 人　缺席 '+s.absent.length+' 人'
 document.querySelectorAll('[data-n]').forEach(b=>b.disabled=n<+b.dataset.n)
}
function save(next){assign(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{alert('本地空间不足，未保存');throw Error('storage')}s=next;render()}
save(s)
homeSky($("#sky"),stage)
setInterval(()=>{if(day()!=today)render()},1000)
$('#close').onclick=()=>dlg.close()
function panel(manage){$('#library').hidden=true;$('#manage').hidden=!manage;$('#history').hidden=manage;dlg.showModal()}
$('#list').onclick=()=>{
 $('#names').innerHTML=s.names.map(x=>'<label><input type=checkbox '+(s.absent.includes(x)?'checked':'')+'><img class=avatar src='+path('icon',character(x))+'>'+safe(x)+'</label>').join('')
 $('#names').onchange=()=>save({...s,absent:s.names.filter((_,j)=>$('#names').children[j].firstChild.checked)})
 panel(true)
}
$('#log').onclick=()=>{$('#history').innerHTML='<h2>祈愿历史</h2>'+s.history.map(h=>'<p>'+new Date(h.when).toLocaleString()+' · 第'+h.round+'轮<br>'+h.items.map(x=>safe(x.name)+(x.up?' ↑':'')).join('、')+'</p>').join('');panel(false)}
$('#file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{$('textarea').value=await readList(new Uint8Array(await f.arrayBuffer()),f.name)}catch(err){alert(err.message)}e.target.value=''}
$('#apply').onclick=()=>{try{let names=parseList($('textarea').value);if(!names.length)throw Error('名单为空');if(confirm('导入 '+names.length+' 人并清空原名单及历史？')){save(fresh(names,false));dlg.close();$('textarea').value=''}}catch(e){alert(e.message)}}
Array.from({length:10},(_,k)=>{let input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';$('#art').append(k===9?'背景':['立绘','头像','元素图标'][Math.floor(k/3)]+(1+k%3),input);input.onchange=async()=>{try{let im=await createImageBitmap(input.files[0]),c=document.createElement('canvas');let scale=Math.min(1,(k===9?1600:k<3?850:180)/Math.max(im.width,im.height));c.height=im.height*scale;c.width=im.width*scale;c.getContext('2d').drawImage(im,0,0,c.width,c.height);localStorage.setItem(key+k,c.toDataURL('image/webp',.9));render()}catch{alert('图片无法读取或空间不足')}}})
$('#clear').onclick=()=>{Array.from({length:10},(_,k)=>localStorage.removeItem(key+k));render()}
$('#reset').onclick=()=>{if(confirm('开启新轮次？保留缺席和历史。'))save({...s,round:s.round+1,seen:[]})}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('当前浏览器不支持全屏')}}

function next(){
 if(i>=items.length)return summary()
 const x=items[i++],tone=auraColor(x.id)
 result.className=items.length===1?'reveal solo':'reveal'
 preload(items.slice(i,i+2).map(v=>path('splash',v.id)))
 result.style.setProperty('--tone',tone)
 uncover(stage,tone)
 result.innerHTML=dial()+art(x.art,x.id)+
  '<div class="nameplate"><b>'+safe(x.name)+'</b><h2 aria-label="'+rank(x.id)+'星">'+stars(rank(x.id))+'</h2></div>'+
  '<div class="continue">'+i+' / '+items.length+'　点击继续　❯</div><div class="veil"></div>'
 audio.reveal(rank(x.id),stage.dataset.effect)
 result.onclick=next
}
function summary(){
 audio.stop();clearAura();stop?.();stop=null
 $('#skip').hidden=true
 result.onclick=null
 result.className='summary'
 const size=8
 function page(start){
  const end=Math.min(start+size,items.length)
  result.innerHTML='<h2>本次祈愿 · '+items.length+' 人</h2><aside>'+items.slice(start,end).map((x,j)=>
   '<section style="--tone:'+auraColor(x.id)+';--n:'+j+'">'+art(x.art,x.id,'wish')+'<small>'+'★'.repeat(rank(x.id))+'</small><h2>'+safe(x.name)+'</h2></section>').join('')+
   '</aside><nav><button id=prev>上一页</button>'+ (start+1)+'–'+end+' / '+items.length+'<button id=more>下一页</button><button id=back>返回首页</button></nav>'
  $('#prev').disabled=!start
  $('#more').disabled=end===items.length
  $('#prev').onclick=()=>page(start-size)
  $('#more').onclick=()=>page(end)
  $('#back').onclick=()=>{stage.hidden=true;result.className='';result.innerHTML='';cache=[]}
 }
 page(0)
}
$('#skip').onclick=summary
function play(itemsToShow,preview=false){
 items=itemsToShow
 preload(items.slice(0,2).map(x=>path('splash',x.id)))
 const fx=effect(items,$('#effect').value)
 Object.assign(stage.dataset,{count:items.length,highest:fx.highest,color:fx.color,effect:fx.special})
 stage.classList.toggle('testing',preview)
 i=0
 stage.hidden=false
 $('#skip').hidden=false
 stage.onclick=()=>{if(!result.innerHTML&&!stage.hidden)summary()}
 audio.flight(fx.special)
 try{stop=fly(stage,next,items.length,fx)}catch(error){console.warn(error);next()}
}
function start(n,preview=false){
 if(!stage.hidden)return
 const left=pool(s).length
 if(!Number.isSafeInteger(n)||n<1||n>left){
  $('#notice').textContent=left?'请输入 1 至 '+left+' 之间的整数，本轮还剩 '+left+' 人':'本轮已结束，请开启新一轮'
  return
 }
 $('#notice').textContent=''
 if(preview){
  const demo=[...new Set([...([6,47,89,52].filter(id=>ids.includes(id))),...ids])]
  return play(Array.from({length:n},(_,j)=>({id:demo[j%demo.length],art:j%3,name:'试播 '+(j+1)})),true)
 }
 const state=draw(s,n)
 for(const x of state.history[0].items)x.id=character(x.name)
 save(state)
 play(state.history[0].items)
}
$('#preview').onclick=()=>start($('#count').valueAsNumber,true)
$('#many').onclick=()=>start($('#count').valueAsNumber)
$('#count').onkeydown=e=>{if(e.key==='Enter'&&!e.repeat)$('#many').click()}
$('[data-n]').onclick=()=>start(1)
$('#edit').onclick=()=>{$('textarea').value=s.names.map(x=>'"'+x.replaceAll('"','""')+'"').join('\n');$('textarea').focus()}
$('#update').onclick=()=>{
 try{
 const names=parseList($('textarea').value)
 if(!names.length)throw Error('先点击编辑当前名单，或输入名单')
 const keep=x=>names.includes(x)
 save({...s,names,demo:false,seen:s.seen.filter(keep),absent:s.absent.filter(keep),order:s.order.filter(keep).concat(names.filter(x=>!s.names.includes(x)))})
 dlg.close()
 }catch(e){alert(e.message)}
}
window.addEventListener('keydown',e=>{
 if(!stage.hidden&&e.code==='Space'){e.preventDefault();if(!e.repeat&& !$('#skip').hidden)summary()}
})