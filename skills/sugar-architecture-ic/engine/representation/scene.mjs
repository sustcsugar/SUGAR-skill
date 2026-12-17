import {project} from './layouts.mjs'
import {validateRepresentation} from './validate.mjs'

// The approved grouping survives both materialization and viewer overrides.
export function instancePlans(ir){
  const plans=[...(ir.instanceGroups||[])]
  function collect(list){
    for(const n of list){
      if(n.members||n.repeat>1){
        const members=n.members||Array.from({length:n.repeat},(_,i)=>n.id+'['+i+']')
        plans.push({id:n.id,label:n.label,members,representation:n.representation||{mode:'expanded'},...(n.target?{target:n.target}:{})})
      }
      if(n.modules)collect(n.modules)
    }
  }
  collect(ir.modules||[])
  return plans
}

export function projectInstances(block,node){
  const v=project(block,node)
  validateRepresentation(block,v)
  return v
}

// Common scene contract: physical IDs -> visible owners/cells, logical lanes -> paths.
// Keep each backend's extra geometry for editing / print checks.
export function instanceScene(scene,links){
  const visuals=scene.visuals||[]
  const owners=new Map(),cells=new Map()
  for(const v of visuals)for(const [i,c] of v.cells.entries()){
    for(const source of c.sources)cells.set(source,i)
  }
  const instances=[]
  for(const b of scene.blocks){
    for(const id of b.members||[b.id]){
      if(owners.has(id))throw Error('R002 duplicate source '+id)
      owners.set(id,b.id)
      instances.push({id,owner:b.id,cell:cells.get(id)??null})
    }
  }
  const owner=k=>owners.get(k.split('.')[0])||k.split('.')[0]
  const paths=scene.paths||scene.wires.map(({key,points,kind})=>({id:key,points,kind}))
  const routed=new Map()
  paths.forEach(({id},i)=>{
    if(!routed.has(id))routed.set(id,[])
    routed.get(id).push(i)
  })
  const connections=links.map(({id,from,to,internal,kind,fromPin,toPin,source,target})=>({
    id,kind,from,to,fromPin,toPin,source:source??owner(from),target:target??owner(to),internal:!!internal,
    paths:routed.get(id)||[]
  }))
  const groups=scene.groups||scene.blocks.filter(b=>b.members).map(b=>({
    id:b.id,label:b.label,members:b.members,representation:b.representation,
    mode:b.representation?.mode||'collapsed',target:b.detail?.target
  }))
  return {...scene,groups,visuals,instances,connections,paths}
}

export function paintInstances(v,rect){
  return [...v.layers,...v.cells].map(c=>c.hidden?'':rect(c,c.selected?'memory':c.sources?'compute':'base',c.selected?'accent':'line')).join('')
}
