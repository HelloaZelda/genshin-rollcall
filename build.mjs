import {build} from 'esbuild'
import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
await build({entryPoints:['main.js'],bundle:true,minify:true,outfile:'dist/app.js'})
for(const file of ['index.html','style.css'])copyFileSync(file,'dist/'+file)
