import {unzipSync,strFromU8} from 'fflate'
export const sample='林知夏 沈星河 苏云舟 江望舒 陆清言 夏之遥 方子墨 顾晚晴 叶书宁 徐星野 陈安然 季明川 何小满 林予安 吕青禾 周景行 李初阳 张念一 许朝雨 白沐辰 罗可心 唐乐言 宋雨桐 丁一诺 郑南星 吴沐风 赵锦书 刘若溪 黄知行 孟云帆'.split(' ')
export function random(n:number){
 const a=new Uint32Array(1), bound=2**32-(2**32%n)
 do{crypto.getRandomValues(a)}while(a[0]>=bound)
 return a[0]%n
}
export function day(d=new Date()){return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
export type Item={name:string,up:boolean,art:number}
export type RecordRow={when:number,round:number,items:Item[]}
export function fresh(names:string[]=sample,demo=true){
 const order=names.slice()
 for(let i=order.length-1;i>0;i--){let j=random(i+1);[order[i],order[j]]=[order[j],order[i]]}
 return {names,order,demo,round:1,seen:[] as string[],absent:[] as string[],history:[] as RecordRow[]}
}
export type State=ReturnType<typeof fresh>
export function up(s:State,d=day()){
 const order=s.order.filter(x=>!s.absent.includes(x))
 let n=order.length
 return Array.from({length:n},(_,i)=>order[((d*3+i)%n+n)%n]).slice(0,3)
}
export function pool(s:State){return s.names.filter(x=>!s.absent.includes(x)&&!s.seen.includes(x))}
export function draw(s:State,count:number,d=day(),rng=random){
 const active=up(s,d),eligible=pool(s)
 if(!Number.isSafeInteger(count)||count<1)throw Error('请输入正整数抽数')
 if(eligible.length<count) throw Error('本轮剩余人数不足')
 const items:Item[]=[]
 while(items.length<count){
  const weights=eligible.map(n=>active.includes(n)?3:1)
  let ticket=rng(weights.reduce((a,b)=>a+b,0))
  const idx=weights.findIndex(w=>(ticket-=w)<0)
  const name=eligible.splice(idx,1)[0],slot=active.indexOf(name)
  items.push({name,up:slot>=0,art:slot>=0?slot:random(3)})
 }
 return {...s,seen:s.seen.concat(items.map(i=>i.name)),history:[{items,when:Date.now(),round:s.round},...s.history].slice(0,500)}
}
export function parseList(input:string){
 const rows:string[][]=[]
 let row:string[]=[],cell='',quoted=false
 input=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()+'\n'
 for(let i=0;i<input.length;i++){
  const c=input[i]
  if(c==='"'){if(quoted&&input[i+1]==='"'){cell+=c;i++}else quoted=!quoted}
  else if(!quoted&&/[,，、;；\n\t]/.test(c)){
   row.push(cell.trim());cell=''
   if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
  }else cell+=c
 }
 if(quoted) throw Error('引号不完整，请检查名单')
 const pos=rows.slice(0,12).findIndex(r=>r.some(x=>/^(学生姓名|姓名|名字|name|student name)$/i.test(x)))
 const col=pos<0?-1:rows[pos].findIndex(x=>/^(学生姓名|姓名|名字|name|student name)$/i.test(x))
 let names=(pos>=0?rows.slice(pos+1).map(r=>r[col]):rows.flat()).filter(Boolean)
 if(names.length===1&&pos<0&&/^[\u3400-\u9fff\s]+$/.test(names[0]))names=names[0].split(/\s+/)
 const used=new Set<string>()
 names=names.map(x=>{let y=x,i=1;while(used.has(y))y=x+'·'+(++i);used.add(y);return y})
 if(names.length>500||names.some(n=>[...n].length>16||/[\n\r\t]/.test(n)))throw Error('最多 500 人，每个姓名限 16 字')
 return names
}
export async function readList(bytes:Uint8Array,ext:string){
 if(bytes.length>8*1024*1024)throw Error('请使用 8 MB 以内的文件')
 if(!/\.xlsx$/i.test(ext)){
  if(/\.xls$/i.test(ext))throw Error('请将旧版 .xls 另存为 .xlsx')
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{return new TextDecoder('gb18030').decode(bytes)}
 }
 let total=0
 const files=unzipSync(bytes,{filter:f=>{
  if(!/^xl\/(sharedStrings|worksheets\/sheet\d+|workbook)\.xml$|^xl\/_rels\/workbook.xml.rels$/.test(f.name))return false
  if((total+=f.originalSize)>24*1024*1024)throw Error('工作簿过大，请另存为 CSV')
  return true
 }})
 function xml(path:string){
  const data=files[path]
  if(!data)throw Error('找不到工作表，请另存为 CSV')
  const raw=strFromU8(data)
  if(raw.includes('<!DOCTYPE'))throw Error('无法读取此工作簿')
  return new DOMParser().parseFromString(raw,'application/xml')
 }
 const strings=files['xl/sharedStrings.xml']?Array.from(xml('xl/sharedStrings.xml').getElementsByTagName('si'),e=>e.textContent):[]
 const id=xml('xl/workbook.xml').getElementsByTagName('sheet')[0]?.getAttribute('r:id')
 const dest=Array.from(xml('xl/_rels/workbook.xml.rels').getElementsByTagName('Relationship')).find(e=>e.getAttribute('Id')===id)?.getAttribute('Target')||'worksheets/sheet1.xml'
 const sheet=xml(dest.startsWith('/')?dest.slice(1):'xl/'+dest)
 return Array.from(sheet.getElementsByTagName('row'),r=>{
  const cols:string[]=[]
  for(const c of Array.from(r.getElementsByTagName('c'))){
   const idx=[...(c.getAttribute('r')||'A').replace(/\d/g,'')].reduce((v,l)=>26*v+l.charCodeAt(0)-64,0)-1
   if(idx>512)continue
   let val=c.getElementsByTagName('v')[0]?.textContent||'',t=c.getAttribute('t')
   if(t==='s')val=strings[+val]||''
   if(t==='inlineStr')val=c.getElementsByTagName('is')[0]?.textContent||''
   cols[idx]='"'+val.replaceAll('"','""')+'"'
  }
  return cols.join('\t')
 }).join('\n')
}
