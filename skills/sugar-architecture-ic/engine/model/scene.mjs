import {normalize} from './ir.mjs'
import {layout,anchors} from '../layout/grid.mjs'
import {route} from '../routing/orthogonal.mjs'
import {audit} from '../validation/drc.mjs'
import {engineeringView} from '../representation/engineering.mjs'
import {instanceScene} from '../representation/scene.mjs'

function sceneBlock({id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,edit,members,representation}){
  return {id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,tint:edit.tint||type,members,representation}
}

export function compile(ir,schema){
  let best
  for(const gap of ir.canvas?[0]:[64,96,144,208]){
    const model=normalize(ir,schema)
    if(model.errors.length)return {ok:false,errors:model.errors}
    const frame=layout(model,ir,gap)
    anchors(model)
    let view
    try{view=engineeringView(model,ir)}
    catch(e){return {ok:false,errors:[{code:e.message.split(' ')[0],subject:e.message}]}}
    if(view.visuals.length)audit({...model,edges:[]},frame)
    route(view,frame)
    const crossings=audit(view,frame)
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
    const scene=instanceScene({width,height,title:ir.title,visuals,groups,details,
      ...(visuals.length?{physical,frame}:{}),
      ports:view.ports.map(({key,at,direction,side,node})=>({key,at,direction,side,owner:node.id})),
      blocks:view.nodes.map(sceneBlock),
      wires:view.edges.map(({key,src,dst,points,badge,label,kind,via})=>({key,via,wide:kind==='interface'&&[src.node,dst.node].some(n=>n.type==='bus'&&n.symbol),from:src.key,to:dst.key,points,badge,label,kind}))},
      model.edges.map(e=>({id:e.key,kind:e.kind,from:e.src.key,to:e.dst.key,internal:internal.includes(e.key)})))
    const result={ok:!model.errors.length,errors:model.errors,gap,crossings,scene}
    if(result.ok)return result
    if(!best||best.errors.length>result.errors.length)best=result
  }
  return best
}
