import fs from 'node:fs'
import assert from 'node:assert/strict'
const catalog=JSON.parse(fs.readFileSync('characters.json','utf8'))
const {characters}=catalog
const ids=new Set(),ranks={}
const validFile=p=>{
 try{
  const h=fs.readFileSync('dist/'+p).subarray(0,12)
  return p.endsWith('.png')?h.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):h.toString('ascii',0,4)==='RIFF'&&h.toString('ascii',8,12)==='WEBP'
 }catch{return false}
}
for(const row of characters){
 const {id,zh,en,rank,element,version}=row
 assert(Number.isInteger(id)&&id>10000000&&!ids.has(id)&&zh&&en&&[4,5].includes(rank)&&element&&version,JSON.stringify(row))
 ids.add(id);ranks[id-10000000]=rank;row.missing=[];row.files={}
 for(const kind of ['icon','splash','wish']){
  const stem='gentian/'+kind+'/'+id
  const f=[stem+'.png',stem+'.webp'].find(validFile)
  if(f)row.files[kind]=f;else row.missing.push(kind)
 }
}
const missing=characters.filter(x=>x.missing.length)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/catalog.json',JSON.stringify(catalog,null,2))
fs.writeFileSync('rarity.json',JSON.stringify(ranks,null,2))
fs.writeFileSync('dist/missing.tsv',['ID\t中文\tEnglish\t星级\t元素\t版本\t缺少或文件无效',...missing.map(x=>[x.id,x.zh,x.en,x.rank,x.element,x.version,x.missing.join(',')].join('\t'))].join('\n'))
console.log({total:characters.length,wish:characters.filter(x=>x.wish).length,sets:characters.length-missing.length,missing:missing.length})
if(missing.length)console.log('缺图项见 dist/missing.tsv；只使用你有权限的本地图片。')
