// Work on the transient normalized graph. The source IR remains the edit model.
export function visibleHierarchy(logical,config){
  if(!config)return logical
  const tree=[],nodes=[],hidden=new Map(),ports=new Map(),edges=[],internal=[]
  const known=new Set(),state=config.expanded||{}
  function visit(n,depth,owner){
    if(n.children){
      known.add(n.id)
      const open=Object.hasOwn(state,n.id)?state[n.id]:depth<(config.initialDepth??1)
      tree.push({id:n.id,label:n.label,parent:n.parent,depth,open,count:n.children.length})
      if(!owner&&!open){
        owner=n
        n.detail=n.children.length+' 个子模块'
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
