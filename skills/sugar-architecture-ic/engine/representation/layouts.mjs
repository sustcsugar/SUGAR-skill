const positive=n=>Number.isSafeInteger(n)&&n>0
export const canonical=m=>({all:'expanded',ends:'ellipsis','array-detail':'array'})[m]??m
export function arrayLayout(n,w,h,o={}){
  if(!positive(n)||!Number.isFinite(o.aspect??1.5)||(o.aspect??1.5)<=0||![o.rows,o.columns].every(x=>x===undefined||positive(x)))throw Error('Invalid grid')
  const candidates=[]
  const order=o.order||'row-major'
  if(!['row-major','column-major','snake'].includes(order))throw Error('Invalid order')
  const links=o.affinity||[]
  if(!Array.isArray(links)||links.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(k=>!Number.isInteger(k)||k<0||k>=n)))throw Error('Invalid lane affinity')
  function position(i,r,c){
    const y=order==='column-major'?i%r:Math.floor(i/c)
    const x=order==='column-major'?Math.floor(i/r):order==='snake'&&y%2?c-1-i%c:i%c
    return [x,y]
  }
  for(let c=o.columns||1;c<=(o.columns||n);c++){
    if(o.columns&&c!==o.columns)continue
    const r=o.rows||Math.ceil(n/c)
    if(c*r<n)continue
    const cw=w/c,ch=h/r
    // Compare cell proportions and unused capacity in [0,1].
    const ratio=cw/ch/(o.aspect||1.5)
    const distance=links.reduce((sum,[a,b])=>{
      const [x,y]=position(a,r,c),[u,v]=position(b,r,c)
      return sum+Math.abs(x-u)*cw+Math.abs(y-v)*ch
    },0)/((w+h)*Math.max(links.length,1))
    const cost=1-Math.min(ratio,1/ratio)+(1-n/(c*r))+distance
    if(cw>6&&ch>=14)candidates.push({columns:c,rows:r,cost,cw,ch})
  }
  const best=candidates.sort((a,b)=>a.cost-b.cost||a.columns-b.columns)[0]
  if(!best)throw Error('Insufficient grid capacity')
  const {columns:c,rows:r,cw,ch}=best
  return {...best,cells:Array.from({length:n},(_,i)=>{
    const [x,y]=position(i,r,c)
    return {x:x*cw+1.5,y:y*ch+1.5,w:cw-3,h:ch-3}
  })}
}
export function stackLayout(w,h,o={}){
  const {visibleLayers=3,offset=[4,-4]}=o
  if(!positive(visibleLayers)||offset.length!==2||!offset.every(Number.isFinite)||!offset.some(Boolean))throw Error('Invalid stack')
  const [dx,dy]=offset,k=visibleLayers-1
  if(k*Math.abs(dx)>=w||k*Math.abs(dy)>=h)throw Error('R011 stack exceeds envelope')
  return Array.from({length:k+1},(_,i)=>({
    x:(dx>0?k-i:i)*Math.abs(dx),y:(dy>0?k-i:i)*Math.abs(dy),
    w:w-k*Math.abs(dx),h:h-k*Math.abs(dy)
  }))
}
export function ellipsisLayout(ids,o={}){
  const {head=1,tail=1,direction='horizontal'}=o
  if(!positive(head)||!positive(tail)||head+tail>=ids.length||!['horizontal','vertical'].includes(direction))throw Error('Invalid ellipsis range')
  return [...ids.slice(0,head).map(id=>[id]),ids.slice(head,-tail),...ids.slice(-tail).map(id=>[id])]
}
export function visualNode(b){
  const o=b.representation,mode=canonical(o.mode),ids=b.members||[b.id]
  if(!ids.length||new Set(ids).size!==ids.length)throw Error('R002 invalid instances')
  const groups=['collapsed','stack'].includes(mode)?[ids]:mode==='ellipsis'?ellipsisLayout(ids,o):ids.map(id=>[id])
  const cells=groups.map((sources,i)=>{
    const hidden=mode==='ellipsis'&&i===(o.head??1)
    const name=sources[0],num=name.match(/\d+(?=\]?$)/)?.[0]
    const text=hidden?(o.direction==='vertical'?'⋮':'…'):groups.length===1?b.label+' ×'+ids.length:
      o.prefix!==undefined&&num!==undefined?o.prefix+num:name
    return {sources,hidden,text,selected:!!b.detail&&sources.includes(b.detail.target)}
  })
  if(new Set(cells.map(c=>c.text)).size!==cells.length)throw Error('R003 ambiguous labels')
  return {id:b.id,mode,cells}
}
export function project(b,visual=visualNode(b)){
  const {x,y,w,h,representation:o}=b,{mode}=visual
  let layers=[],grid
  if(mode==='collapsed'||mode==='stack'){
    layers=stackLayout(w,h,{...o,visibleLayers:mode==='collapsed'?1:Math.min(visual.cells[0].sources.length,o.visibleLayers??3)})
    grid={cells:[layers.pop()]}
  }else if(mode==='ellipsis'){
    grid=arrayLayout(visual.cells.length,w,h,o.direction==='vertical'?{columns:1}:{rows:1})
  }else if(mode==='array'||mode==='expanded')grid=arrayLayout(visual.cells.length,w,h,o)
  else throw Error('Unknown representation')
  const absolute=g=>({...g,x:g.x+x,y:g.y+y})
  const cells=visual.cells.map((cell,i)=>({...cell,...absolute(grid.cells[i])}))
  return {id:b.id,mode,cells,layers:layers.map(absolute),rows:grid.rows,columns:grid.columns}
}
