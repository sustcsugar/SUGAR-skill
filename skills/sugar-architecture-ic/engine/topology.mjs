import {design,resolveDesign} from './model/design.mjs'
import {instancePlans} from './representation/scene.mjs'
import {canonical} from './representation/layouts.mjs'
import {isDeepStrictEqual as equal} from 'node:util'
function requireThat(ok,why){if(!ok)throw Error('Topology: '+why)}
function unique(ids){
  requireThat(ids.every(x=>typeof x==='string'&&x.trim())&&new Set(ids).size===ids.length,'invalid or duplicate IDs')
  return ids
}
export function analyze(m,t){
  requireThat(m.approved===true&&m.revision&&m.revision===t.revision,'confirm module revision')
  const ids=unique(m.modules.flatMap(x=>x.instances))
  requireThat(ids.every(id=>!id.includes('.')),'dots reserved for ports')
  const parents=new Map(t.nodes.map(n=>[n.id,n.parent]))
  requireThat(ids.length===parents.size&&parents.size===t.nodes.length&&ids.every(x=>parents.has(x)),'inventory mismatch')
  requireThat(t.nodes.filter(n=>n.parent===null).length===1,'expected one root')
  for(let id of ids){
    const seen=new Set()
    while(id!==null){
      requireThat(parents.has(id)&&!seen.has(id),'unknown parent or cycle '+id)
      seen.add(id)
      id=parents.get(id)
    }
  }
  unique(t.edges.map(e=>e.id))
  for(const e of t.edges)for(const side of [e.from,e.to]){
    const list=[].concat(side)
    requireThat(list.length&&list.every(x=>typeof x==='string'&&parents.has(x.split('.')[0])),'unknown endpoint '+e.id)
  }
  unique(m.modules.map(x=>x.type))
  for(const g of m.modules)requireThat(g.instances.length,'empty module '+g.type)
  return m.modules.filter(g=>g.instances.length>1)
}
export function checkView(m,t,ir){
  const original=ir
  if(ir.version===3){
    const {graph,panels,nets,panelGroups}=resolveDesign(design(ir))
    ir={...graph,modules:graph.modules.length?graph.modules:undefined,panels,panelGroups,connections:original.connections}
  }
  const repeated=analyze(m,t)
  if(original.version===3&&ir.panelGroups?.some(g=>g.kind==='hardware')){
    function verifyHardwareParents(nodes,parent){
      for(const node of nodes){
        if(parent){
          const members=node.members||[node.id]
          for(const id of members)requireThat(t.nodes.find(n=>n.id===id)?.parent===parent,'wrong panel parent '+id)
        }
        if(node.modules)verifyHardwareParents(node.modules,node.id)
      }
    }
    verifyHardwareParents(original.modules)
  }
  const v=t.views?.[ir.viewId]
  requireThat(v?.drawing&&v.layout,'choose drawing and layout')
  const blocks=[]
  function walk(ms,parent){
    for(const n of ms){
      if(ir.hierarchy?.displayGroups?.includes(n.id)){walk(n.modules||[],parent);continue}
      for(let i=0;i<(n.members?.length||n.repeat||1);i++){
        const id=n.members?.[i]??(n.repeat>1?n.id+'['+i+']':n.id)
        blocks.push({id})
        if(parent)requireThat(t.nodes.find(x=>x.id===id)?.parent===parent,'wrong parent '+id)
      }
      if(n.modules)walk(n.modules,n.id)
    }
  }
  if(ir.modules)walk(ir.modules)
  for(const p of ir.panels||[]){
    blocks.push(...p.blocks||[],...(p.lanes||[]).flatMap(l=>l.cells))
    if(p.layout==='reduction'){
      blocks.push(...p.inputs.map(id=>({id})))
      for(let count=p.inputs.length/2,k=1;count>=1;count/=2,k++)
        for(let i=0;i<count;i++)blocks.push({id:'reduce_'+k+'_'+i})
    }
  }
  for(const group of ir.panelGroups||[])if(group.kind==="hardware"){requireThat(t.nodes.some(n=>n.id===group.id),"unknown hardware group "+group.id);blocks.push({id:group.id})}
  const groups=ir.modules?instancePlans(ir):blocks
  const visible=unique(blocks.flatMap(n=>n.members||[n.id]))
  requireThat(equal([...visible].sort(),[...unique(v.nodes)].sort())&&visible.every(id=>t.nodes.some(n=>n.id===id)),'view membership')
  for(const g of repeated)if(g.instances.some(x=>visible.includes(x)))
  {
    const choice=v.repeat?.[g.type]
    requireThat(['stack','ends','array-detail','all','expanded','collapsed','ellipsis','array'].includes(choice),'choose display for '+g.type)
    const group=groups.find(n=>n.members?.some(id=>g.instances.includes(id)))
    if(group){
      requireThat(equal(group.members,g.instances.filter(id=>visible.includes(id))),'R004 order '+g.type)
      requireThat(canonical(choice)===canonical(group.representation?.mode||'collapsed'),'R006 '+g.type)
      if(choice==='array-detail')requireThat(group.detail||group.target,'R009 missing detail')
    }else requireThat(canonical(choice)==='expanded','R006 '+g.type)
  }
  for(const b of blocks)if(b.detail){
    const d=b.detail
    const children=t.nodes.filter(n=>n.parent===d.target)
    const nodes=children.map(n=>({id:n.id,label:n.label}))
    const inside=id=>children.some(n=>n.id===id.split('.')[0])
    const links=t.edges.filter(e=>[].concat(e.from).some(inside)&&[].concat(e.to).some(inside))
    requireThat(nodes.length&&nodes.every(n=>n.label),'R009 missing child labels')
    if(original.version===3)original.modules.find(n=>n.id===b.id).detail=d
    d.nodes=nodes
    d.links=links
    d.edges=links.map(e=>e.id)
  }
  const links=ir.nets||ir.connections||[]
  requireThat(unique(v.edges).length===links.length,'edge count')
  links.forEach((l,i)=>{
    const e=t.edges.find(x=>x.id===v.edges[i])
    for(const endpoint of [].concat(l.from,l.to))
      requireThat(visible.includes(endpoint.split('.')[0])||blocks.some(n=>n.id===endpoint&&n.members?.every(id=>t.nodes.find(x=>x.id===id)?.parent===endpoint)),'endpoint outside view')
    requireThat(e?.kind===l.kind,'R008 network semantics '+v.edges[i])
    requireThat(['bits','lanes','fields'].every(k=>equal(l[k],e?.[k])),'R007 interface '+v.edges[i])
    requireThat(e&&(!l.id||l.id===e.id)&&['from','to'].every(k=>equal(l[k],e[k])),'edge mismatch '+v.edges[i])
  })
}
