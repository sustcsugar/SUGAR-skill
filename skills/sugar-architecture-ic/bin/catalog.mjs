import {browserEngine} from './browser-engine.mjs'
import {library} from '../engine/model/library.mjs'
import {svg} from '../engine/render/svg.mjs'
import {compile} from '../engine/model/scene.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8')
const schema=JSON.parse(read('schemas/architecture.schema.json'))
const themes=Object.fromEntries(['paper','night','mono'].map(k=>[k,JSON.parse(read('themes/'+k+'.json'))]))
import {taskDir} from '../engine/assets.mjs'
const out=process.argv[2]||taskDir('outputs','catalog-'+Date.now())
const data=[]
mkdirSync(join(out,'svg'),{recursive:true})
for(const [symbol,{type,pins,group,name}] of Object.entries(library)){
  const label=symbol.toUpperCase()
  const module={id:'u_'+symbol,type,symbol,label}
  const r=compile({title:label,version:1,modules:[module],connections:[]},schema)
  if(!r.ok||!name)throw Error(symbol)
  writeFileSync(join(out,'svg',symbol+'.svg'),svg(r.scene,themes.paper,true))
  data.push({module,group,pins,name})
}
writeFileSync(join(out,'index.html'),read('engine/render/catalog.html')
  .replace('__ENGINE__',()=>browserEngine(read))
  .replace('__DATA__',()=>JSON.stringify({data,schema,themes})))
console.log('Wrote '+data.length+' components to '+out)
