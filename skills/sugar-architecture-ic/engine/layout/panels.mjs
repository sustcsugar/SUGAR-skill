function cycle(index){
  if(!Number.isSafeInteger(index)||index<0)throw Error('Invalid cycle index')
  return 'T'+(index+1)
}
// Geometry in typographic design units. Stages share one axis across lanes.
export function layouts(c,p){
  const {width,label,block,box,path}=c
  if(p.heading)label(6,p.top,p.heading,10.5,'ink',true,'start',width,null,'heading')
  if(p.subtitle)label(width-6,p.top,p.subtitle,9,'muted',false,'end',width,null,'heading')
  for(const band of p.bands||[])box(...band)
  for(const t of p.notes||[])label(...t)
  for(const n of p.blocks||[])block(n)
  if(p.layout==='panel')return
  if(p.layout==='pipeline'){
    const left=p.left??6,right=p.right??width-6,gap=p.gap??16
    const weights=p.stages.map(s=>s.weight||1)
    const unit=(right-left-gap*(weights.length-1))/weights.reduce((s,x)=>s+x,0)
    if(unit<=0||weights.some(x=>x<=0))throw Error('Invalid stage weights')
    let x=left,last=-1
    const columns=p.stages.map((s,i)=>{
      if(s.edge!==undefined&&s.edge<=last)throw Error('Stages must advance')
      last=s.edge??last
      const col={x,w:unit*weights[i]}
      const title=s.edge===undefined?s.title:cycle(s.edge)
      if(s.edge===undefined&&/^(E[0-9]+|T0)$/.test(title))throw Error('Use T1, T2, ...')
      if(s.edge!==undefined&&s.title&&s.title!==title)throw Error('Expected cycle '+title)
      if(title)label(x+col.w/2,p.axisY,title,9,'muted',true,'middle',col.w+gap-2)
      x+=col.w+gap
      return col
    })
    for(const l of p.lanes){
      for(const n of l.cells){
        const a=columns[n.col],b=columns[n.col+(n.span||1)-1]
        if(!a||!b)throw Error('Invalid cell '+n.id)
        const h=n.h||l.h
        block({...n,x:a.x,w:b.x+b.w-a.x,y:l.y-h/2,h})
      }
    }
    return
  }
  if(p.layout==='reduction'){
    const {inputs,topY,pitch,columns,operation='OVER',firstEdge=5}=p
    const count=inputs.length,depth=Math.log2(count)
    if(count<2||!Number.isInteger(depth)||columns.length!==depth+1||new Set(inputs).size!==count)
      throw Error('An ordered reduction needs distinct power-of-two inputs and one column per level')
    let prev=[]
    for(let level=0;level<=depth;level++){
      const [cx,w]=columns[level],h=level?24:18
      label(cx,p.axisY,cycle(firstEdge+level),9.5,'muted',true)
      const next=[]
      for(let i=0;i<count/(2**level);i++){
        const cy=topY+pitch*((i+.5)*2**level-.5)
        const id=level?'reduce_'+level+'_'+i:inputs[i]
        const n={id,x:cx-w/2,y:cy-h/2,w,h,label:level?operation:inputs[i],type:level?'blend':'compute'}
        block(n)
        if(level){
          for(const j of [0,1]){
            const a=prev[i*2+j],x=a.x+a.w,y=a.y+a.h/2,k=(x+n.x)/2
            path(a.id+' → '+id+(j?' B':' F'),[[x,y],[k,y],[k,cy+(j?5:-5)],[n.x,cy+(j?5:-5)]],{main:true})
          }
        }
        next.push(n)
      }
      prev=next
    }
    return
  }
  if(p.layout==='timing'){
    const {rows,start=0,end,left=96,pitch=22,axisY}=p
    const step=(width-left-6)/(end-start+1)
    for(let e=start;e<=end;e++){
      const x=left+(e-start)*step
      box(x,axisY-8,step-1,rows.length*pitch+18,e%2?'white':'base','none',0)
      label(x+step/2,axisY,cycle(e),9,'muted',true)
    }
    rows.forEach((r,i)=>{
      const y=axisY+(i+1)*pitch
      label(7,y,r.label,9.5,'ink',true,'start',left-10,null,'heading')
      let last=start-1
      for(const [a,b,name,type] of r.spans){
        if(a<=last||b<a||b>end)throw Error('Invalid timing span '+name)
        const x=left+(a-start)*step,w=(b-a+1)*step-3
        box(x+1,y-pitch/2+2,w,pitch-4,type,stylesFor(type),2)
        label(x+1+w/2,y,name,9,'ink',false,'middle',w-2,null,'description')
        last=b
      }
    })
    return
  }
  throw Error('Unknown layout '+p.layout)
}
function stylesFor(t){
  return ({control:'warm',memory:'accent',blend:'purple',compute:'line'})[t]||'rule'
}
