import {segments,overlap,conflict,obstacles} from '../geometry/segments.mjs'
import {textWidth} from '../layout/grid.mjs'

function simplify(points){
  const out=[]
  for(const p of points){
    const q=out.at(-1),r=out.at(-2)
    if(q&&q[0]===p[0]&&q[1]===p[1])continue
    if(r)for(const i of [0,1]){
      const j=1-i
      if(r[i]===q[i]&&q[i]===p[i]){
        if((p[j]-q[j])*(q[j]-r[j])<0)return null
        out.pop();break
      }
    }
    out.push(p)
  }
  return out
}
function* paths(e,boxes){
  const stub=p=>p.at.map((v,i)=>v+p.dir[i]*18)
  const [x,y]=stub(e.src),[a,b]=stub(e.dst)
  const path=(...via)=>simplify([e.src.at,[x,y],...via,[a,b],e.dst.at])
  if(e.via){
    const {x:u,y:v}=e.via
    for(const first of [[x,v],[u,y]])for(const last of [[a,v],[u,b]])
      yield path(first,[u,v],last)
    return
  }
  // At a group boundary, route the outside lanes nearer the narrower end first.
  if(e.projected&&e.src.dir[0]===-e.dst.dir[0]&&e.src.dir[0]){
    const shrink=e.src.node.h>e.dst.node.h
    const outer=shrink?e.src:e.dst
    const delta=Math.abs(outer.at[1]-outer.node.y-outer.node.h/2)
    const fraction=Math.min(.94,2*delta/outer.node.h)
    const k=x+(a-x)*(shrink?fraction:1-fraction)
    yield path([k,y],[k,b])
  }
  yield path([x,b]);yield path([a,y])
  const xs=new Set([(a+x)/2,x,a]),ys=new Set([(b+y)/2,y,b])
  for(const r of boxes){
    xs.add(r.x-24).add(r.x+r.w+24)
    ys.add(r.y-24).add(r.y+r.h+24)
  }
  for(const k of xs)yield path([k,y],[k,b])
  for(const k of ys)yield path([x,k],[a,k])
}
export function route(model,frame){
  const occupied=[],labels=[]
  // A label on the first lane must not occupy the next lane's straight run.
  // Keep a legal fallback when the predicted run will itself need a detour.
  const direct=model.edges.flatMap(({src,dst,via})=>{
    const axis=src.dir[0]?0:1
    if(via||src.dir[axis]!==-dst.dir[axis]||src.at[1-axis]!==dst.at[1-axis]||
      (dst.at[axis]-src.at[axis])*src.dir[axis]<=0)return []
    return segments([src.at,dst.at])
  })
  for(const e of model.edges){
    const boxes=obstacles(e,model.nodes)
    let best=Infinity
    for(const pts of paths(e,boxes)){
      if(!pts||pts.some(([x,y])=>x<10||y<48||x>frame.width-10||y>frame.height-10))continue
      const lines=segments(pts)
      let cost=40*lines.length
      for(const s of lines){
        cost+=s.w+s.h
        if(s.w+s.h<8||boxes.some(r=>overlap(s,r))||labels.some(r=>overlap(s,r,4))){cost=Infinity;break}
        for(const t of occupied){
          const hit=conflict(s,t)
          if(hit)cost+=hit==='cross'?300:Infinity
        }
      }
      if(cost<best){best=cost;e.points=pts}
      if(lines.length===1&&best<Infinity)break
    }
    if(!e.points){model.errors.push({code:'R_NO_PATH',subject:e.key});continue}
    const lines=segments(e.points)
    occupied.push(...lines)
    if(!e.label)continue
    const w=textWidth(e.label,12)+12,h=20
    let fallback
    for(const s of lines.sort((a,b)=>b.w+b.h-a.w-a.h)){
      for(const sign of [1,-1]){
        const r={x:s.x+s.w/2-w/2+(s.h?sign*(w/2+7):0),y:s.y+s.h/2-h/2-(s.w?sign*16:0),w,h}
        if(r.x<4||r.y<46||r.x+w>frame.width-4||r.y+h>frame.height-4)continue
        if([...boxes,...labels,...occupied].some(t=>overlap(r,t,3)))continue
        if(direct.some(t=>overlap(r,t,5))){fallback??=r;continue}
        e.badge=r;break
      }
      if(e.badge)break
    }
    e.badge??=fallback
    if(e.badge)labels.push(e.badge)
    else model.errors.push({code:'T_LABEL_SPACE',subject:e.key})
  }
}
