const hit=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y
export function detailPlan(d){
  const links=d.links||d.edges?.map((id,i)=>({id,from:d.nodes[i].id,to:d.nodes[i+1]?.id}))||[]
  const chain=links.length===d.nodes.length-1&&links.every((e,i)=>e.from===d.nodes[i].id&&e.to===d.nodes[i+1].id)
  if(chain)return {links,chain}
  const names=new Map(d.nodes.map(n=>[n.id,n.label]))
  const title=id=>names.get(id)||id
  const rows=links.map(e=>[e.id,[].concat(e.from).map(title).join(', ')+' → '+[].concat(e.to).map(title).join(', ')])
  return {chain,links,rows}
}
export function calloutLayout(s,b,d){
  const {width,height}=s
  if(!['panel','callout','inset'].includes(d.mode)||!d.nodes?.length||!(b.members||[b.id]).includes(d.target))throw Error('R009 invalid detail')
  const plan=detailPlan(d)
  if(!plan.chain){
    const count=Math.ceil(d.nodes.length/3)
    return {side:'panel',guide:null,x:5,y:height+4,w:width-10,h:32+count*34+plan.rows.length*16}
  }
  const w=Math.ceil(Math.max(...d.nodes.map(n=>n.label.length*5.3+10),44))*d.nodes.length+16*(d.nodes.length-1)+16,h=56
  if(w>width-8)throw Error('Detail needs a separate view')
  const cx=b.x+b.w/2,cy=b.y+b.h/2
  const left=Math.max(4,Math.min(width-w-4,cx-w/2))
  const obstacles=[...s.blocks,...s.texts.map(t=>({x:t.x-(t.align==='start'?0:t.str.length*3),y:t.y-6,w:t.str.length*6,h:12}))]
  for(const p of s.paths)for(let i=1;i<p.points.length;i++){
    const [x,y]=p.points[i-1],[u,v]=p.points[i]
    obstacles.push({x:Math.min(x,u),y:Math.min(y,v),w:Math.abs(x-u),h:Math.abs(y-v)})
  }
  const candidates=[
    ['bottom',left,b.y+b.h+18,[cx,b.y+b.h],[cx,b.y+b.h+18]],
    ['top',left,b.y-h-18,[cx,b.y],[cx,b.y-18]],
    ['left',b.x-w-18,cy-h/2,[b.x,cy],[b.x-18,cy]],
    ['right',b.x+b.w+18,cy-h/2,[b.x+b.w,cy],[b.x+b.w+18,cy]]
  ]
  for(const [side,x,y,a,z] of candidates){
    if(d.mode==='panel'||d.placement&&d.placement!=='auto'&&side!==d.placement)continue
    const area={x,y,w,h},line={x:Math.min(a[0],z[0]),y:Math.min(a[1],z[1]),w:Math.abs(z[0]-a[0]),h:Math.abs(z[1]-a[1])}
    if(x<4||y<4||x+w>width-4||y+h>height-4||obstacles.some(n=>hit(area,n)||n!==b&&hit(line,n)))continue
    return {...area,side,guide:d.mode==='callout'?[a,z]:null}
  }
  return {x:(width-w)/2,y:height+4,w,h,side:'panel',guide:null}
}
