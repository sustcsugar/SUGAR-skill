import {visualNode} from '../representation/layouts.mjs'

// No canvas positions, routing hints or font measurements in this graph.
export function visualGraph(ir){
  const nodes=[],edges=[]
  function add(n){
    nodes.push(n.representation?visualNode(n):{id:n.id,label:n.label,...(n.symbol?{symbol:n.symbol}:{}),sources:n.members||[n.id]})
    if(n.detail){
      for(const sub of n.detail.nodes||[])nodes.push({id:sub.id,label:sub.label,reference:n.detail.target})
      if(n.detail.links)for(const {id,from,to,kind,bits} of n.detail.links)edges.push({id,from,to,kind,bits,detail:true})
      else for(const [i,id] of (n.detail.edges||[]).entries())edges.push({id,from:n.detail.nodes[i].id,to:n.detail.nodes[i+1].id,detail:true})
    }
  }
  for(const p of ir.panels){
    for(const n of p.blocks||[])add(n)
    for(const lane of p.lanes||[])for(const n of lane.cells)add(n)
    if(p.layout==='reduction'){
      let prev=p.inputs
      for(const id of prev)add({id,label:id})
      for(let layer=1;prev.length>1&&prev.length%2===0;layer++){
        const next=[]
        for(let i=0;i<prev.length;i+=2){
          const id='reduce_'+layer+'_'+i/2
          add({id,label:p.operation||'OVER'})
          next.push(id)
          for(const j of [0,1])edges.push({id:prev[i+j]+' → '+id+(j?' B':' F'),from:prev[i+j],to:id,ordered:true})
        }
        prev=next
      }
    }
  }
  for(const {id,from,to,kind='data',bits,fields} of ir.nets||[])edges.push({id,from,to,kind,bits,fields})
  return {version:1,nodes,edges}
}

export function layoutIR(s){
  const rect=({id,x,y,w,h})=>({id,x,y,w,h})
  return {version:1,width:s.width,height:s.height,blocks:s.blocks.map(rect),
    groups:s.visuals.map(v=>({id:v.id,cells:v.cells.map(rect),layers:v.layers.map(rect)})),
    ports:s.paths.map(p=>({net:p.id,start:p.points[0],end:p.points.at(-1)})),
    labels:s.texts.map(({x,y,owner,layer})=>({x,y,owner,layer}))}
}
export function review(s){
  const area=s.width*s.height
  const ratio=s.blocks.reduce((a,b)=>a+b.w*b.h,0)/area
  const quadrants=[0,0,0,0]
  for(const n of s.blocks)quadrants[Number(n.x+n.w/2>s.width/2)+2*Number(n.y+n.h/2>s.height/2)]+=n.w*n.h
  let length=0,bends=0,direct=0,reversals=0
  for(const p of s.paths){
    bends+=p.points.length-2
    const [x,y]=p.points[0],[u,v]=p.points.at(-1)
    direct+=Math.abs(x-u)+Math.abs(y-v)
    p.points.slice(1).forEach(([a,b],i)=>{
      length+=Math.abs(a-p.points[i][0])+Math.abs(b-p.points[i][1])
      if(p.main&&a<p.points[i][0])reversals++
    })
  }
  const rows=new Map()
  for(const n of s.blocks){
    const y=Math.round(n.y+n.h/2)
    if(!rows.has(y))rows.set(y,[])
    rows.get(y).push(n)
  }
  const spacing=[]
  for(const [y,items] of rows)if(items.length>=3){
    items.sort((a,b)=>a.x-b.x)
    const gaps=items.slice(1).map((n,i)=>n.x-items[i].x-items[i].w)
    spacing.push({y,gaps,spread:Math.max(...gaps)-Math.min(...gaps)})
  }
  return {areaRatio:ratio,quadrantBlockArea:quadrants,alignedRows:spacing,length,bends,reversals,
    detour:direct?length/direct:null,fontSizes:[...new Set([...s.texts,...s.componentTexts||[]].map(t=>t.size))],
    manual:['Check reading order and emphasis','Check print-size labels and grayscale','Verify meaning against the specification']}
}
