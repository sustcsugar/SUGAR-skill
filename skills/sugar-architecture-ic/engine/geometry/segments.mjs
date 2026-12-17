export function overlap(a,b,pad=0){
  return a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y
}
export function segments(path){
  return path.slice(1).map(([x,y],i)=>{
    const [a,b]=path[i]
    return {x:Math.min(x,a),y:Math.min(y,b),w:Math.abs(x-a),h:Math.abs(y-b)}
  })
}
export function conflict(a,b){
  if(!!a.w===!!b.w)return overlap(a,b,5)?'parallel':null
  if(overlap(a,b))return 'cross'
  return overlap(a,b,2)?'touch':null
}
export function obstacles(edge,nodes){
  const ancestors=new Set()
  for(const port of [edge.src,edge.dst]){
    let n=port.node
    while(n.parent){ancestors.add(n.parent);n=nodes.find(t=>t.id===n.parent)}
  }
  return nodes.map(n=>ancestors.has(n.id)?n.header:n)
}
