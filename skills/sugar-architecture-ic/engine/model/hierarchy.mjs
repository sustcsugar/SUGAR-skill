// Work on the transient normalized graph. The source IR remains the edit model.
export function visibleHierarchy(logical,config){
  if(!config)return logical
  const tree=[],nodes=[],hidden=new Map(),ports=new Map(),edges=[],internal=[]
  const known=new Set(),state=config.expanded||{}
  function visit(n,depth,owner){
    if(n.children){
      known.add(n.id)
      const open=Object.hasOwn(state,n.id)?state[n.id]:depth<(config.initialDepth??1)
      tree.push({id:n.id,label:n.label,parent:n.parent,depth,open,count:n.children.length,kind:config.displayGroups?.includes(n.id)?"display":"hardware",members:n.children.map(child=>child.id)})
      if(!owner&&!open){
        owner=n
        n.detail=n.children.length+' submodules'
      }
    }
    if(owner&&owner!==n)hidden.set(n.id,owner)
    else nodes.push(n)
    for(const child of n.children||[])visit(child,depth+1,owner)
    if(owner===n)delete n.children
  }
  for(const root of logical.roots)visit(root,1,null)
  for(const id of Object.keys(state))if(!known.has(id))throw Error('H_UNKNOWN '+id)
  for(const [key,p] of logical.ports)if(!hidden.has(p.node.id))ports.set(key,p)
  function pin(p,owner){
    if(!owner)return p
    const proxy={...p,node:owner}
    ports.set(p.key,proxy)
    owner.ports=[...owner.ports||[],{side:p.side}]
    return proxy
  }
  for(const e of logical.edges){
    const a=hidden.get(e.src.node.id),b=hidden.get(e.dst.node.id)
    if((a||e.src.node)===(b||e.dst.node)){internal.push(e.key);continue}
    edges.push(a||b?{...e,src:pin(e.src,a),dst:pin(e.dst,b),via:undefined,projected:true}:e)
  }
  return {...logical,tree,nodes,ports,edges,internal,hidden,groups:logical.groups.filter(g=>!hidden.has(g.members[0]))}
}

// Projection for explicitly arranged panels. Preserve the real network endpoints;
// visual aliases and boundary pin names exist only in the compiled scene.
export function projectPanelHierarchy(blocks,edges,groups,config){
  const state=config?.expanded||{},known=new Map(groups.map(g=>[g.id,g]))
  const tree=groups.map(g=>({...g,open:state[g.id]??(g.depth<(config?.initialDepth??1)),count:g.members.length}))
  const byId=new Map(blocks.map(b=>[b.id,b])),owners=new Map(),closed=[]
  for(const g of tree){
    if(g.open)continue
    if(g.members.every(id=>owners.has(id)))continue
    if(g.members.some(id=>owners.has(id)))throw Error('Overlapping folded panel groups '+g.id)
    const children=g.members.map(id=>byId.get(id))
    if(children.some(b=>!b))throw Error('Missing panel group child '+g.id)
    const x=Math.min(...children.map(b=>b.x)),y=Math.min(...children.map(b=>b.y))
    const w=Math.max(...children.map(b=>b.x+b.w))-x,h=Math.max(...children.map(b=>b.y+b.h))-y
    const members=[...new Set(children.flatMap(b=>b.members||[b.id]))]
    const aliases=[...new Set(children.map(b=>b.id))]
    const anchor=children[0];const proxy={id:g.id,label:g.label+' · '+(g.kind==='hardware'?'Hardware':'Display'),type:'base',x:anchor.x,y:anchor.y,w:Math.max(anchor.w,120),h:Math.max(anchor.h,64),members,aliases,ports:[],font:anchor.font,descriptionFont:anchor.descriptionFont,panelGroup:true}
    for(const id of [...members,...aliases])owners.set(id,proxy)
    closed.push(proxy)
  }
  for(const id of Object.keys(state))if(!known.has(id))throw Error("Unknown panel group "+id)
  function boundary(endpoint,side,direction){
    const [id,...rest]=endpoint.split('.'),owner=owners.get(id)
    if(!owner)return null
    if(!rest.length)return null
    const pin=id+'.'+rest.join('.'),source=byId.get(id)?.ports?.find(p=>p.id===rest.join('.'))
    if(!owner.ports.some(p=>p.id===pin))owner.ports.push({id:pin,side:source?.side||side,direction:source?.direction||direction,width:source?.width})
    return pin
  }
  const projected=edges.map(edge=>{
    const endpoints=[].concat(edge.from,edge.to)
    const aliases=endpoints.map(endpoint=>owners.get(endpoint.split('.')[0]))
    if(aliases.every(x=>x&&x===aliases[0]))return {...edge,internal:true}
    if(!aliases.some(Boolean))return edge
    const next={...edge,via:undefined,channel:undefined,trunk:undefined}
    if(typeof edge.from==='string')next.fromPin=boundary(edge.from,'right','out')||edge.fromPin
    if(typeof edge.to==='string')next.toPin=boundary(edge.to,'left','in')||edge.toPin
    return next
  })
  return {blocks:[...blocks.filter(b=>!owners.has(b.id)),...closed],edges:projected,tree,closed:closed.length}
}
