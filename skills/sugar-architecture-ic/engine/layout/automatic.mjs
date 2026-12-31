import {visibleHierarchy} from '../model/hierarchy.mjs'
import {normalize} from '../model/ir.mjs'
import {layout,anchors} from '../layout/grid.mjs'
import {audit} from '../validation/drc.mjs'
import {projectGroups} from '../representation/projection.mjs'


function sceneBlock({children,id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,edit,members,representation}){
  // Dominant child function, with declaration order breaking ties.
  const counts=new Map()
  for(const child of children||[])counts.set(child.type,(counts.get(child.type)||0)+1)
  const region=[...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]
  return {...(region?{region}:{}),id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,tint:edit.tint||type,members,representation}
}

// Physical placement and projection. Network geometry is assigned after all placements.
export function placePorts(ir,schema,gap){
    const logical=normalize(ir,schema)
    if(logical.errors.length)return {ok:false,errors:logical.errors}
    const model=visibleHierarchy(logical,ir.hierarchy)
    const frame=layout(model,ir,gap)
    anchors(model,gap===40)
    let view
    try{view=projectGroups(model,ir)}
    catch(e){return {ok:false,errors:[{code:e.message.split(' ')[0],subject:e.message}]}}
    if(view.visuals.length)audit({...model,edges:[]},frame)

    const physical=model.nodes.map(sceneBlock)
    const {visuals,groups,details,internal}=view
    let height=frame.height,width=frame.width
    for(const d of details){
      const original=physical.find(n=>n.id===d.target)
      const scale=1.5,w=original.w*scale,h=original.h*scale
      width=Math.max(width,Math.ceil(w+96))
      Object.assign(d,{x:48,y:height+44,w,h,scale})
      height+=Math.ceil(h+76)
    }
    return {view,model,frame,finish(){
      const crossings=audit(view,frame)
      const scene={hierarchy:model.tree,width,height,title:ir.title,visuals,groups,details,
      ...(visuals.length?{physical,frame}:{}),
      ports:view.ports.map(({key,at,direction,side,node})=>({key,at,direction,side,owner:node.id})),
      blocks:view.nodes.map(sceneBlock),
      wires:view.edges.map(({key,id,main,src,dst,points,badge,label,kind,via})=>({key,id,main,via,wide:kind==='interface'&&[src.node,dst.node].some(n=>n.type==='bus'&&n.symbol),from:src.key,to:dst.key,points,badge,label,kind}))}
      const links=logical.edges.map(e=>({id:e.id??e.key,bits:e.bits,kind:e.kind,from:e.src.key,to:e.dst.key,source:model.hidden?.get(e.src.node.id)?.id,target:model.hidden?.get(e.dst.node.id)?.id,internal:internal.includes(e.key)||!!model.internal?.includes(e.key)}))
      return {scene,links,crossings}
    }}
}
