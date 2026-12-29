import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
fs.mkdirSync('dist',{recursive:true})
for(const name of ['index.html','style.css'])fs.copyFileSync(name,'dist/'+name)
if(process.env.GENTIAN_DIR){
 const from=path.resolve(process.env.GENTIAN_DIR)
 for(const kind of ['icon','splash','wish']){
  const dir=path.join(from,kind)
  if(!fs.existsSync(dir))continue
  const dest=path.join('dist','gentian',kind);fs.mkdirSync(dest,{recursive:true})
  for(const f of fs.readdirSync(dir))if(/^\d{8}\.(png|webp)$/.test(f)&&!fs.existsSync(path.join(dest,f)))fs.copyFileSync(path.join(dir,f),path.join(dest,f))
 }
}
for(const kind of ['icon','splash','wish'])fs.mkdirSync(path.join('dist','gentian',kind),{recursive:true})
const r=spawnSync(process.execPath,['catalog-build.mjs'],{stdio:'inherit'})
if(r.status!==0)process.exit(r.status||1)
await build({entryPoints:['main.js'],bundle:true,minify:true,outfile:'dist/app.js'})
