import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,renameSync,unlinkSync} from 'node:fs'
import {resolve} from 'node:path'
import {analyze} from './topology.mjs'

const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const read=p=>JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/,''))
export function session(dir){
  const file=resolve(dir,'session.json')
  const s=existsSync(file)?read(file):{version:1,history:[],views:{}}
  const modules=read(resolve(dir,'modules.json'))
  const digest=hash(modules)
  function record(state,fields={}){
    s.state=state
    s.history.push({state,...fields,time:new Date().toISOString()})
    const tmp=file+'.'+process.pid+'.tmp'
    writeFileSync(tmp,JSON.stringify(s,null,2)+'\n',{flag:'wx'})
    try{renameSync(tmp,file)}
    catch(error){unlinkSync(tmp);throw error}
  }
  function topology(id){
    if(!s.inventory?.source||s.inventory.digest!==digest)throw Error('Confirm inventory revision first')
    const {views,...graph}=read(resolve(dir,'topology.json'))
    const repeated=analyze(modules,graph)
    const v=views?.[id]
    if(!Object.hasOwn(views||{},id)||!v.drawing||!v.layout||['__proto__','constructor','prototype'].includes(id))throw Error('Missing view')
    const {repeat,...view}=v
    return {view:hash([digest,graph,view]),repeat:hash(repeat||{}),layout:v.layout,drawing:v.drawing,needsRepeat:repeated.some(g=>g.instances.some(x=>v.nodes?.includes(x)))}
  }
  function confirm(step,id,source,answer){
    if(!source?.trim()||!answer?.trim())throw Error('Supply user reply and its source')
    const evidence={source,answer}
    if(step==='inventory'){
      if(!modules.approved||!modules.revision||!modules.modules?.length)throw Error('Inventory not approved')
      record('INVENTORY_READY',{digest})
      s.inventory={...evidence,digest}
      s.views={}
      record('INVENTORY_CONFIRMED',s.inventory)
      return s.state
    }
    const d=topology(id)
    if(step==='view'){
      record('TOPOLOGY_READY',{id,digest:d.view})
      s.views[id]={view:{...evidence,digest:d.view}}
      record('VIEW_CONFIRMED',{id,...s.views[id].view})
      if(!d.needsRepeat){
        s.views[id].repeat={source:'no repeated instances',digest:d.repeat}
        record('REPRESENTATION_CONFIRMED',{id,...s.views[id].repeat})
      }
    }else if(step==='repeat'){
      if(s.views[id]?.view?.digest!==d.view)throw Error('Confirm view first')
      s.views[id].repeat={...evidence,digest:d.repeat}
      record('REPRESENTATION_CONFIRMED',{id,...s.views[id].repeat})
    }else throw Error('Unknown decision')
    return s.state
  }
  function authorize(ir,mode){
    const id=ir.viewId,d=topology(id),v=s.views[id]
    if(v?.view?.digest!==d.view||!v.view.source||v.repeat?.digest!==d.repeat||!v.repeat.source)throw Error('Missing or expired view decisions')
    if(ir.panels&&!ir.panels.some(p=>p.layout===d.layout))throw Error('Layout differs from confirmed choice')
    if(!ir.panels&&(ir.layout?.type||ir.layout||'grid')!==d.layout)throw Error('Layout differs from confirmed choice')
    if(ir.version===3&&(ir.drawing?.type||ir.drawing||'architecture')!==d.drawing)throw Error('Drawing differs from confirmed choice')
    const input=hash(ir)
    if(mode==='rebuild'&&v.last!==input)throw Error('Rebuild requires the previously delivered design')
    return (result,output)=>{
      if(!result.ok)return
      record('COMPILED',{id,input})
      record('VALIDATED',{id,input})
      if(output){
        v.last=input
        record('DELIVERED',{id,input,artifact:createHash('sha256').update(readFileSync(output)).digest('hex')})
      }
    }
  }
  return {confirm,authorize}
}
