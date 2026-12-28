import {dial,stars,auraColor} from './reveal'

import {fresh,day,up,pool,draw,readList,parseList} from './engine.ts'
import {homeSky,fly,uncover,clearAura} from './sky'
const $=s=>document.querySelector(s), key='star-class-public-v1', stage=$('#stage'),result=$('#result'),dlg=$('dialog')
const saved=JSON.parse(localStorage.getItem(key))
// The default class is compiled into app.js. Existing non-demo records take priority.
const initial=["熊唯舟", "韩曾子天", "欧阳傲雪", "王彬岚", "邬思锐", "徐畅", "张伦赫", "包心怡", "陈智健", "程泽宇", "冯越泽", "张皓阳", "高语晨", "胡嘉芮", "何裴静梓", "胡曜扬", "胡亦烊", "钟思远", "姜子涵", "刘乃心", "邱承明", "曲梓轩", "覃雅萱", "吴彦泽", "王宁静", "汪诗睿", "王贞皓", "向品臣", "叶子涵", "叶子沐", "曾熙晨", "张明昊", "赵贞宇", "崔稼荷"]
let s=(!saved||saved.demo)?fresh(initial,false):saved
let today,ctx,stop,items,i
const safe=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;')


const ids=[47,89,52,46,30,73,87,37,91,2,3,5,6,7,14,15,16,20,21,22,23,24,25,26,27,29,31,32,33,34,35,36,38,39,41,42,43,44,45,48,49,50,51,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,74,75,76,77,78,79,80,81,82,83,84,85,86,88,90,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111]
const path=(kind,id)=>'gentian/'+kind+'/'+(10000000+id)+'.webp'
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
 const n=pool(s).length;preload(up(s,today).map(x=>path('splash',character(x))))
 $('#date').textContent=new Date().toLocaleDateString()+'  ✦  '+('第 '+s.round+' 轮')
 $('#cards').innerHTML=up(s).map((x,k)=>`<article style="--tone:${auraColor(character(x))}"><div class="portrait">${art(k,character(x))}</div>${[k+3,k+6].map(j=>localStorage.getItem(key+j)?`<img class="badge" style="left:${j<6?5:73}%" src="${localStorage.getItem(key+j)}">`:"").join("")}<b>${safe(x)}</b><em>${s.seen.includes(x)?'已点名':'UP ×3'}</em></article>`).join('')||'全员缺席'
 $('#status').textContent='第 '+s.round+' 轮　剩余 '+n+' / '+s.names.length+' 人　缺席 '+s.absent.length+' 人'
 document.querySelectorAll('[data-n]').forEach(b=>b.disabled=n<+b.dataset.n)
}
function save(next){assign(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{alert('本地空间不足，未保存');throw Error('storage')}s=next;render()}
save(s)
homeSky($("#sky"),stage)
setInterval(()=>{if(day()!=today)render()},1000)
$('#close').onclick=()=>dlg.close()
function panel(manage){$('#manage').hidden=!manage;$('#history').hidden=manage;dlg.showModal()}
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
$('#sound').onclick=e=>{ctx??=new AudioContext();e.target.textContent=e.target.textContent==='静音'?'音效开':'静音'}
function next(){
 if(i>=items.length)return summary()
 const x=items[i++],tone=auraColor(x.id)
 result.className='reveal'
 result.style.setProperty('--tone',tone)
 uncover(stage,tone)
 result.innerHTML=dial()+art(x.art,x.id)+
  '<div class="nameplate"><b>'+safe(x.name)+'</b><h2 aria-label="五星">'+stars+'</h2></div>'+
  '<div class="continue">'+i+' / '+items.length+'　点击继续　❯</div><div class="veil"></div>'
 if(ctx&&$('#sound').textContent==='音效开'){let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.45);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5)}
 result.onclick=next
}
function summary(){clearAura();result.className='summary';stop?.();stop=null;$('#skip').hidden=true;result.innerHTML='<h2>✦ 本次祈愿 ✦</h2><aside>'+items.map((x,j)=>'<section style="--tone:'+auraColor(x.id)+';--n:'+j+'">'+art(x.art,x.id,'wish')+'<h2>'+safe(x.name)+'</h2></section>').join('')+'</aside><button>返回首页</button>';result.onclick=()=>{stage.hidden=true;result.className='';result.onclick=null;result.innerHTML=''}}
$('#skip').onclick=summary
function play(itemsToShow,preview=false){
 items=itemsToShow
 preload(items.flatMap(x=>[path('splash',x.id),path('wish',x.id)]))
 stage.classList.toggle('testing',preview)
 i=0
 stage.hidden=false
 $('#skip').hidden=false
 stage.onclick=()=>{if(!result.innerHTML&&!stage.hidden)summary()}
 try{stop=fly(stage,next,items.length)}catch(error){console.warn(error);next()}
}
$('#preview').onclick=()=>play([47,89,52].map((id,art)=>({art,id,name:['枫原万叶','芙宁娜','雷电将军'][art]})),true)
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
 const state=draw(s,+b.dataset.n)
 for(const x of state.history[0].items)x.id=character(x.name)
 save(state)
 play(state.history[0].items)
})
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
