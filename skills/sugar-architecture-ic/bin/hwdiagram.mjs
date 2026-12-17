import {session} from '../engine/session.mjs'
import {realpathSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {sep,join} from 'node:path'
import {destinations} from '../engine/assets.mjs'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {deliver} from '../engine/delivery.mjs'
import {design} from '../engine/model/design.mjs'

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
    writeFileSync(out,JSON.stringify(design(model),null,2)+'\n',{flag:'wx'})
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
  const contract=option('--contract')?JSON.parse(readFileSync(option('--contract'),'utf8')):null
  const request=design(ir)
  if(option('--export'))request.export=option('--export').split(',')
  const report=await deliver(request,out,action==='validate',contract,input,dirs)
  if(!report.ok)process.exitCode=1
  complete(report,report.artifacts?.[0]??null)
  return {...report,mode}
}
try{console.log(JSON.stringify(await run(),null,2))}
catch(error){console.error(error.message);process.exitCode=1}
