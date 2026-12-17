// Independent invariants. Never import a layout or projection algorithm here.
import {isDeepStrictEqual as equal} from 'node:util'
const near=(a,b)=>Math.abs(a-b)<1e-6
export function validateRepresentation(b,v){
  const ids=b.members||[b.id],o=b.representation,flat=v.cells.flatMap(c=>c.sources)
  const check=(ok,code)=>{if(!ok)throw Error(code+' '+b.id)}
  const mode=({ends:'ellipsis',all:'expanded','array-detail':'array'})[o.mode]||o.mode
  check(v.id===b.id&&mode===v.mode,'R006')
  check(new Set(flat).size===flat.length,'R002')
  check(flat.length===ids.length&&ids.every(id=>flat.includes(id)),'R001')
  check(equal(flat,ids),'R004')
  const folded=['stack','collapsed'].includes(mode)
  const head=o.head??1,tail=o.tail??1,skip=mode==='ellipsis'
  const count=folded?1:skip?head+tail+1:ids.length
  check(v.cells.length===count,'R005')
  const depth=mode==='stack'?Math.min(o.visibleLayers??3,ids.length):1
  check(v.layers.length===depth-1,'R011')
  const [dx,dy]=o.offset||[4,-4]
  const all=[...v.layers,...v.cells]
  for(const c of all)check(c.w>3&&c.h>=11&&c.x>=b.x&&c.y>=b.y&&c.x+c.w<=b.x+b.w+.001&&c.y+c.h<=b.y+b.h+.001,'R011')
  if(folded){
    check(near(Math.min(...all.map(c=>c.x)),b.x)&&near(Math.min(...all.map(c=>c.y)),b.y),'R011')
    for(const [i,c] of all.entries()){
      check(near(c.w+Math.abs(dx)*(depth-1),b.w)&&near(c.h+Math.abs(dy)*(depth-1),b.h),'R011')
      if(i)check(near(all[i-1].x-c.x,dx)&&near(all[i-1].y-c.y,dy),'R011')
    }
  }else{
    check(Number.isInteger(v.columns)&&Number.isInteger(v.rows)&&v.rows*v.columns>=count,'R012')
    if(skip)check(o.direction==='vertical'?v.columns===1:v.rows===1,'R005')
    else check((!o.columns||v.columns===o.columns)&&(!o.rows||v.rows===o.rows),'R012')
  }
  for(const [i,c] of v.cells.entries()){
    const hole=skip&&i===head
    check(c.hidden===hole&&c.sources.length===(hole?ids.length-head-tail:folded?ids.length:1),'R005')
    const name=c.sources[0],suffix=/([0-9]+)\]?$/.exec(name)
    const expected=hole?(o.direction==='vertical'?'⋮':'…'):count===1?b.label+' ×'+ids.length:
      suffix&&o.prefix!==undefined?o.prefix+suffix[1]:name
    check(c.text===expected,'R003')
    check(c.selected===Boolean(b.detail&&c.sources.includes(b.detail.target)),'R009')
    if(folded)continue
    const x=(c.x+c.w/2-b.x)*v.columns/b.w-.5,y=(c.y+c.h/2-b.y)*v.rows/b.h-.5
    const col=Math.round(x),row=Math.round(y)
    check(near(x,col)&&near(y,row)&&near((c.w+3)*v.columns,b.w)&&near((c.h+3)*v.rows,b.h),'R012')
    const order=skip?'row-major':o.order
    const index=order==='column-major'?col*v.rows+row:row*v.columns+(order==='snake'&&row%2?v.columns-1-col:col)
    check(index===i,'R004')
  }
}

export function checkNetworks(edges,nets){
  if(edges.length!==nets.length)throw Error('R007 network coverage')
  for(const edge of edges){
    const n=nets.find(x=>x.id===edge.id)
    if(!n||n.kind!==(edge.kind||'data'))throw Error('R008 '+edge.id)
    const a=[].concat(edge.from),b=[].concat(edge.to)
    const bits=edge.fields?.length?edge.fields.reduce((sum,f)=>sum+f.bits,0):edge.bits
    const size=Math.max(a.length,b.length)
    if(n.bits!==bits||n.totalBits!==(bits?bits*(edge.kind==='broadcast'?1:size):null)||n.lanes.length!==size||
      n.lanes.some(([src,dst],i)=>src!==(a[i]??a[0])||dst!==(b[i]??b[0])))throw Error('R007 '+edge.id)
  }
}
