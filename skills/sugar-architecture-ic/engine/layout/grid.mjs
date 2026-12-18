import {orientation,identity,compose,worldPoint,localSize,vector,mapSide,inverse} from '../geometry/orientation.mjs'
import {library,pinHeight} from '../model/library.mjs'
export function textWidth(s,size){
  return Math.ceil([...s].reduce((n,c)=>n+(/[\u2e80-\uffff]/u.test(c)?1.04:/[MW@%]/.test(c)?.96:/[il., ]/.test(c)?.36:.69),0)*size)
}
export function layout(model,ir,gap){
  function grid(items,cols=1){
    const rows=[]
    let row=[]
    for(const n of items){
      if(n.full||n.type==='bus'||row.length===cols)row=[]
      if(!row.length)rows.push(row)
      row.push(n)
      if(n.full||n.type==='bus')row=[]
      const count=side=>(n.ports||[]).filter(p=>p.side===side).reduce((a,p)=>a+(p.count||1),0)
      n.w=Math.max(n.edit.w||n.width||148,textWidth(n.label,16)+40,textWidth(n.detail||'',12)+36,
        Math.max(count('top'),count('bottom'))*26+24)
      n.h=Math.max(n.edit.h||n.height||(n.type==='bus'?52:80),Math.max(count('left'),count('right'))*24+24)
      if(n.symbol){
        if(library[n.symbol].pins)n.h=Math.max(n.h,n.detail?132:104)
        else {
          n.w=Math.max(n.w,textWidth(n.label,16)+76)
          if(n.detail){n.h=Math.max(n.h,64);if(n.type==='bus')n.w=Math.max(n.w,textWidth(n.detail,12)+72)}
        }
      }
      if(n.children){
        const inner=grid(n.children,n.columns)
        n.w=Math.max(n.w,inner.w+48)
        n.h=Math.max(n.h,inner.h+82)
        for(const child of n.children){child.x+=(n.w-inner.w)/2;child.y+=58}
      }
      if(n.rotation%180)[n.w,n.h]=[n.h,n.w]
    }
    const normal=rows.filter(r=>!r[0].full&&r[0].type!=='bus')
    const cell=Math.max(0,...normal.flat().map(n=>n.w))
    const w=Math.max(...rows.map(r=>normal.includes(r)?r.length*(cell+gap)-gap:r[0].w))
    let y=0
    for(const r of rows){
      const h=Math.max(...r.map(n=>n.h)),width=(w-gap*(r.length-1))/r.length
      r.forEach((n,i)=>{
        // Avoid stretching a quarter-turned symbol to fill a landscape cell.
        const w=n.rotation%180?n.w:width
        Object.assign(n,{x:i*(width+gap)+(width-w)/2,y,w,h})
      })
      y+=h+gap
    }
    return {w,h:y-gap}
  }
  const size=ir.canvas||grid(model.roots,ir.columns,gap)
  if(ir.canvas)for(const n of model.nodes){
    Object.assign(n,n.box);if(n.edit.w!==undefined)n.w=n.edit.w;if(n.edit.h!==undefined)n.h=n.edit.h
    if(n.w<Math.max(n.symbol?120:60,textWidth(n.label,16)+(n.symbol&&!library[n.symbol].pins?60:12))||
       n.h<(library[n.symbol]?.pins?(n.detail?132:104):42))model.errors.push({code:'G_SIZE',subject:n.id})
  }
  function place(nodes,parent){
    for(const n of nodes){
      const quarter=n.rotation%180!==0
      const swap=quarter&&!ir.canvas
      const w=swap?n.h:n.w,h=swap?n.w:n.h
      const sw=quarter?h:w,sh=quarter?w:h
      const local=orientation(n.rotation,n.mirror)
      n.matrix=compose(parent?.matrix||identity,local)
      const [dx,dy]=vector(inverse(parent?.matrix||identity),n.edit.dx||0,n.edit.dy||0)
      const x=n.x+dx+(parent||ir.canvas?0:48),y=n.y+dy+(parent||ir.canvas?0:76)
      n.slot={x,y,w,h}
      const [cx,cy]=parent?worldPoint(parent,x+sw/2,y+sh/2):
        [x+sw/2,y+sh/2]
      n.w=n.matrix[1]?h:w;n.h=n.matrix[1]?w:h
      n.x=cx-n.w/2;n.y=cy-n.h/2
      if(n.children){
        const [hx,hy]=worldPoint(n,w/2,21)
        const a=n.matrix[1]?42:w,b=n.matrix[1]?w:42
        n.header={x:hx-a/2,y:hy-b/2,w:a,h:b}
        place(n.children,n)
      }
    }
  }
  place(model.roots,null)
  if(ir.canvas)return {...ir.canvas}
  return {width:Math.max(size.w+96,textWidth(ir.title,22)+96),height:size.h+124}
}
export function anchors(model){
  const groups=new Map()
  for(const p of model.ports.values()){
    const k=p.node.id+'.'+p.side
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(p)
  }
  for(const list of groups.values())list.forEach((p,i)=>{
    const [w,h]=localSize(p.node),t=(i+1)/(list.length+1)
    p.dir={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1]}[p.side]
    const [u,v]=p.dir
    p.at=[w*(u?(u+1)/2:t),h*(v?(v+1)/2:t)]
    if(p.node.symbol&&p.node.type==='bus'){
      if(u)p.at[1]=h/2
      else p.at[0]=32+(w-64)*t
    }
    if(u&&library[p.node.symbol]?.pins)p.at[1]=(h-104)/2+8+pinHeight(i,list.length)
    p.at=worldPoint(p.node,...p.at)
    p.dir=vector(p.node.matrix,u,v)
    p.localSide=p.side
    p.side=mapSide(p.node.matrix,p.side)
  })
  function tap(p,peer){
    if((p.node.type!=='bus'&&!p.node.alignPorts)||peer.node.type==='bus')return
    const {x,y,w,h}=p.node,axis=p.dir[0]?1:0
    const val=peer.at[axis],lo=axis?y:x
    const pad=p.node.type==='bus'&&p.node.symbol?34:10
    if(pad===34&&['left','right'].includes(p.localSide))return
    if(val>=lo+pad&&val<=lo+(axis?h:w)-pad)p.at[axis]=val
  }
  for(const e of model.edges){tap(e.src,e.dst);tap(e.dst,e.src)}
}
