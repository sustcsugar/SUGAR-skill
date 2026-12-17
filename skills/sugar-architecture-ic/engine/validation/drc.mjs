import {overlap,segments,conflict,obstacles} from '../geometry/segments.mjs'
export function audit(model,frame){
  const {nodes,edges,errors}=model
  const fail=(code,subject)=>errors.push({code,subject})
  const tracks=[],badges=[]
  let crossings=0
  nodes.forEach((n,i)=>{
    const parent=nodes.find(p=>p.id===n.parent)||{x:0,y:0,w:frame.width,h:frame.height}
    if(n.x<parent.x+8||n.y<parent.y+(parent.header?8:44)||parent.header&&overlap(parent.header,n,2)||n.x+n.w>parent.x+parent.w-8||n.y+n.h>parent.y+parent.h-8)fail('G_BOUNDARY',n.id)
    for(const m of nodes.slice(0,i))if(n.parent===m.parent&&overlap(n,m,12))fail('G_SPACING',n.id+' / '+m.id)
  })
  for(const e of edges){
    if(!e.points)continue
    const parts=segments(e.points),boxes=obstacles(e,nodes)
    for(const [p,k,d] of [[e.src,0,1],[e.dst,e.points.length-1,-1]]){
      const q=e.points[k],next=e.points[k+d]
      if(q.some((v,i)=>v!==p.at[i]||p.dir[i]&&(next[i]-v)*p.dir[i]<12))fail('R_ANCHOR',p.key)
    }
    for(const s of parts){
      if(s.w*s.h||s.w+s.h<8)fail('R_SEGMENT',e.key)
      if(boxes.some(b=>overlap(s,b)))fail('R_THROUGH',e.key)
      for(const t of tracks){
        const hit=conflict(s,t)
        if(hit==='cross')crossings++
        else if(hit)fail('R_CONTACT',e.key)
      }
    }
    tracks.push(...parts)
    if(e.badge){
      if([...boxes,...badges].some(r=>overlap(e.badge,r,2)))fail('T_OVERLAP',e.key)
      badges.push(e.badge)
    }
  }
  for(const b of badges)if(tracks.some(t=>overlap(b,t,2)))fail('T_TRACK',b)
  return crossings
}
