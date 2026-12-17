import {session} from '../engine/session.mjs'
import {realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {sep,join} from 'node:path'
import {destinations,writeAssets} from '../engine/assets.mjs'
import {browserEngine} from './browser-engine.mjs'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {compile} from '../engine/model/scene.mjs'
import {svg} from '../engine/render/svg.mjs'

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replace(/^\uFEFF/,'')
const schema=JSON.parse(read('schemas/architecture.schema.json'))
const themes=Object.fromEntries(['paper','night','mono'].map(name=>[name,JSON.parse(read('themes/'+name+'.json'))]))
function bundle(ir){
  const engine=browserEngine(read)
  const payload=JSON.stringify({ir,themes,schema}).replaceAll('<','\\u003c')
  return read('engine/render/viewer.html').replace('__ENGINE__',()=>engine)
    .replace('__VIEWER__',()=>read('engine/render/editor.js')+'\n'+read('engine/render/viewer.js')).replace('__PAYLOAD__',()=>payload)
}
async function run(){
  const [action,input,target]=process.argv.slice(2)
  const option=k=>{const i=process.argv.indexOf(k);return i<0?undefined:process.argv[i+1]}
  const managed=action==='finalize'&&target==='--task'
  if(action==='finalize'&&!managed&&process.argv.includes('--task'))throw Error('Choose output.html or --task')
  if(action==='finalize'&&!managed&&['--outputs','--reports','--cache'].some(k=>process.argv.includes(k)))
    throw Error('Asset roots require --task')
  const dirs=managed?destinations(option('--task'),option):null
  const out=managed?join(dirs.outputs,'diagram.html'):target
  if(action==='template'){
    const {fabric}=await import('../engine/publication/fabric.mjs')
    const model=fabric(input,Number(option('--size')||4))
    writeFileSync(out,JSON.stringify(model,null,2)+'\n',{flag:'wx'})
    return {template:input,output:out}
  }
  if(action==='confirm')return session(input).confirm(out,option('--view'),option('--source'),option('--answer'))
  if(action==='analyze'){
    const {analyze}=await import('../engine/topology.mjs')
    const load=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''))
    return {repeated:analyze(load(input),load(out))}
  }
  if(!['validate','finalize'].includes(action)||!input||action==='finalize'&&!out?.endsWith('.html'))
    throw Error('node bin/hwdiagram.mjs validate input.json | finalize input.json (--task name | output.html)')
  const ir=JSON.parse(readFileSync(input,'utf8').replace(/^\uFEFF/,''))
  const example=realpathSync(input).startsWith(realpathSync(fileURLToPath(new URL('../examples',import.meta.url)))+sep)
  const mode=option('--mode')||(example?'fixture':action==='validate'?'inspect':'author')
  if(!['inspect','author','rebuild','fixture'].includes(mode)||mode==='inspect'&&action!=='validate'||mode==='fixture'&&!example)
    throw Error('Invalid mode or non-bundled fixture')
  const complete=['author','rebuild'].includes(mode)?session(dirname(input)).authorize(ir,mode):()=>{}
  const plan=resolve(dirname(input),'topology.json')
  if(existsSync(plan)||existsSync(resolve(dirname(input),'modules.json'))||ir.viewId){
    const {checkView}=await import('../engine/topology.mjs')
    const json=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''))
    checkView(json(resolve(dirname(input),'modules.json')),json(plan),ir)
  }
  if(ir.profile==='publication'||ir.version===2){
    const {deliver}=await import('../engine/publication/delivery.mjs')
    const i=process.argv.indexOf('--contract')
    const contract=i<0?null:JSON.parse(readFileSync(process.argv[i+1],'utf8'))
    const result=await deliver(ir,out,action==='validate',contract,dirs,input)
    if(!result.ok)process.exitCode=1
    complete(result,action==='finalize'?out:null)
    return {...result,mode}
  }
  const {scene,...report}=compile(ir,schema)
  if(!report.ok){process.exitCode=1;return report}
  Object.assign(report,{blocks:scene.blocks.length,wires:scene.wires.length,width:scene.width,height:scene.height,browser:'unchecked'})
  if(action==='finalize'){
    report.artifacts=writeAssets(out,{
      html:bundle(ir),svg:svg(scene,themes[ir.theme||'paper']),
      'scene.json':JSON.stringify(scene,null,2),'report.json':JSON.stringify(report,null,2)
    },dirs,input)
  }
  complete(report,action==='finalize'?out:null)
  return {...report,mode}
}
try{console.log(JSON.stringify(await run(),null,2))}
catch(error){console.error(error.message);process.exitCode=1}
