import {canonical} from './layouts.mjs'
import {projectInstances} from './scene.mjs'
import {textWidth} from '../layout/grid.mjs'
import {identity} from '../geometry/orientation.mjs'
import {overlap} from '../geometry/segments.mjs'

// Leave the physical graph intact. Each boundary pin keeps the original endpoint key.
export function projectGroups(model,ir){
  const nodesById=new Map(model.nodes.map(n=>[n.id,n]))
  const proxies=new Map(),visuals=[],details=[],groups=[]
  for(const plan of model.groups){
    const override=Object.hasOwn(ir.display||{},plan.id)?ir.display[plan.id]:null
    const mode=override?.mode||plan.representation.mode
    const members=plan.members.map(id=>nodesById.get(id))
    const target=override?.target||plan.target||plan.members[0]
    if(!plan.members.includes(target))throw Error('R009 '+target)
    const group={...plan,mode,target}
    groups.push(group)
    if(canonical(mode)==='expanded')continue
    const first=members[0],{parent,type}=first
    const o=canonical(mode)===canonical(plan.representation.mode)?{...plan.representation,mode}:{mode}
    const zoom=mode==='array-detail'||(!override&&plan.target&&mode==='array')
    const detail=zoom?{target}:undefined
    const left=Math.min(...members.map(n=>n.x)),top=Math.min(...members.map(n=>n.y))
    const right=Math.max(...members.map(n=>n.x+n.w)),bottom=Math.max(...members.map(n=>n.y+n.h))
    const folded=['stack','collapsed'].includes(mode)
    const cols=mode==='ellipsis'||mode==='ends'?(o.direction==='vertical'?1:(o.head||1)+(o.tail||1)+1):o.columns||Math.ceil(Math.sqrt(members.length))
    const rows=canonical(mode)==='ellipsis'?(o.direction==='vertical'?(o.head||1)+(o.tail||1)+1:1):o.rows||Math.ceil(members.length/cols)
    const maxText=Math.max(...plan.members.map(id=>textWidth(id,13)))+16
    const w=first.packed?right-left:folded?Math.max(first.w,textWidth(plan.label+' ×'+members.length,14)+32):Math.min(right-left,Math.max(first.w,cols*maxText))
    const h=first.packed?bottom-top:folded?first.h:Math.min(bottom-top,Math.max(first.h,rows*32))
    const proxy={id:plan.id,label:plan.label,type,parent,members:plan.members,representation:o,
      x:(left+right-w)/2,y:(top+bottom-h)/2,w,h,matrix:identity,edit:first.edit,detail}
    const blocked=()=>model.nodes.some(n=>n.parent===parent&&!plan.members.includes(n.id)&&overlap(n,proxy,12))
    if(blocked()){proxy.x=first.x;proxy.y=first.y}
    const v=projectInstances(proxy)
    if(v.cells.some(c=>textWidth(c.text,13)>c.w-4))throw Error('T_FIT '+plan.id)
    if(zoom)details.push({id:plan.id,target})
    visuals.push(v)
    for(const n of members)proxies.set(n.id,proxy)
  }
  const nodes=[...new Set(model.nodes.map(n=>proxies.get(n.id)||n))]
  const edges=[],pins=[],internal=[],sides=new Map()
  for(const e of model.edges){
    const a=proxies.get(e.src.node.id),b=proxies.get(e.dst.node.id)
    if(a&&a===b){internal.push(e.key);continue}
    if(!a&&!b){edges.push(e);continue}
    function boundary(p,proxy,peer){
      if(!proxy)return p
      const pin={...p,node:proxy,at:[...p.at]}
      const k=proxy.id+'.'+pin.side
      if(!sides.has(k))sides.set(k,[])
      sides.get(k).push({pin,peer})
      pins.push(pin)
      return pin
    }
    edges.push({...e,projected:true,src:boundary(e.src,a,e.dst),dst:boundary(e.dst,b,e.src),via:undefined})
  }
  for(const group of sides.values()){
    const axis=group[0].pin.dir[0]?1:0
    group.sort((a,b)=>a.peer.at[axis]-b.peer.at[axis]||a.pin.at[axis]-b.pin.at[axis])
    group.forEach(({pin},i)=>{
      const {x,y,w,h}=pin.node,[dx,dy]=pin.dir,t=(i+1)/(group.length+1)
      pin.at=[x+w*(dx?(dx+1)/2:t),y+h*(dy?(dy+1)/2:t)]
    })
  }
  return {nodes,edges,errors:model.errors,visuals,details,groups,internal,
    ports:[...model.ports.values()].filter(p=>!proxies.has(p.node.id)).concat(pins)}
}
