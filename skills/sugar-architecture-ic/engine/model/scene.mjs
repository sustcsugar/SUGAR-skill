import {normalize} from './ir.mjs'
import {layout,anchors} from '../layout/grid.mjs'
import {route} from '../routing/orthogonal.mjs'
import {audit} from '../validation/drc.mjs'

export function compile(ir,schema){
  let best
  for(const gap of ir.canvas?[0]:[64,96,144,208]){
    const model=normalize(ir,schema)
    if(model.errors.length)return {ok:false,errors:model.errors}
    const frame=layout(model,ir,gap)
    anchors(model)
    route(model,frame)
    const crossings=audit(model,frame)
    const scene={...frame,title:ir.title,
      ports:[...model.ports.values()].map(({key,at,direction,side})=>({key,at,direction,side})),
      blocks:model.nodes.map(({id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,edit})=>({id,parent,x,y,w,h,slot,matrix,rotation,mirror,label,detail,type,symbol,tint:edit.tint||type})),
      wires:model.edges.map(({key,src,dst,points,badge,label,kind,via})=>({key,via,wide:kind==='interface'&&[src.node,dst.node].some(n=>n.type==='bus'&&n.symbol),from:src.key,to:dst.key,points,badge,label,kind}))}
    const result={ok:!model.errors.length,errors:model.errors,gap,crossings,scene}
    if(result.ok)return result
    if(!best||best.errors.length>result.errors.length)best=result
  }
  return best
}
