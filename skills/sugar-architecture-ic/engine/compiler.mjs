import {grayReview} from './validation/grayscale.mjs'
import {component,componentSVG,withPins} from './render/components.mjs'
import {textLayer} from './render/layers.mjs'
import {projectInstances,instanceScene} from './representation/scene.mjs'
import {calloutLayout,detailPlan} from './representation/detail.mjs'
import {visualGraph,layoutIR,review} from './model/passes.mjs'
import {checkNetworks} from './representation/validate.mjs'
import {escapeText} from './render/svg.mjs'
import {overlap,segments} from './geometry/segments.mjs'
import {layouts} from './layout/panels.mjs'

import {design,resolveDesign} from './model/design.mjs'
import {projectPanelHierarchy} from './model/hierarchy.mjs'
import {placePorts} from './layout/automatic.mjs'
import {routeDesign,clean} from './routing/networks.mjs'
import {diagramParts} from './render/svg.mjs'
import {paletteFor} from './themes.mjs'
const labelStyles={base:'line',control:'warm',memory:'accent',blend:'purple',compute:'line'}
const dimensionValid=n=>Number.isInteger(n)&&n>0

export function build(source,schema,contract=null){
  const input=design(source),plan=resolveDesign(input)
  let best
  // Try a tight grid first. Preserve the coordinate system of saved bends.
  const graph=plan.graph
  const pinned=graph.connections.some(e=>e.via)
  const gaps=graph.canvas||!graph.modules.length?[0]:pinned?[64,96,144,208]:[40,64,96,144,208]
  for(const gap of gaps){
    const result=assemble(input,plan,schema,contract,gap)
    if(result.report.ok)return result
    if(!best||best.report.errors.length>result.report.errors.length)best=result
  }
  return best
}
export function publication(ir,contract=null){return build(ir,undefined,contract)}

function assemble(input,plan,schema,contract,gap){
  const q=input.quality
  const ir={required:input.required,panels:plan.panels,nets:plan.nets,title:input.title}
  const ports=plan.graph.modules.length||!ir.panels.length?placePorts(plan.graph,schema,gap):null
  if(ports?.errors)return {report:{ok:false,errors:ports.errors}}
  let height=input.height??ports?.frame.height
  const graph=visualGraph(ir)
  const visuals=[],guides=[],details=[]
  let width=input.width??ports?.frame.width??516,print=q.printWidthPt??515.52
  if(!dimensionValid(width)||!dimensionValid(height)||!Number.isFinite(print)||print<=0)throw Error('Invalid dimensions')
  const errors=[],warnings=[],blocks=[],paths=[],texts=[],decor=[],dots=[],nets=[],index=new Map(),owners=new Map()
  const fail=(code,subject)=>errors.push({code,subject})
  const box=(x,y,w,h,fill='base',stroke='none',r=2)=>decor.push({x,y,w,h,fill,stroke,r})
  const label=(x,y,str,size=9,color='ink',bold=false,align='middle',limit=width,owner=null,role='note')=>{
    if(!str)return
    const split=String(str).match(/^(.+?)(\s+[/·]\s+T[1-9]\d*\b.*)$/)
    const layer=split?(role==='note'?'module':role):textLayer(str,role)
    texts.push({x,y,layer,...(split?{suffix:split[2]}:{}),str:String(str),size,color,bold,align,limit,owner})
  }
  const componentTexts=[]
  function block(n,positioned=false){
    const edit=input.edits?.[n.id]
    if(edit){
      n={...n,x:n.x+(positioned?0:edit.dx??0),y:n.y+(positioned?0:edit.dy??0),w:positioned?n.w:edit.w??n.w,h:positioned?n.h:edit.h??n.h,label:edit.label??n.label}
      if(n.symbol)Object.assign(n,{rotation:edit.rotation??n.rotation,mirror:edit.mirror??n.mirror})
      else if(Object.hasOwn(labelStyles,edit.tint))n.type=edit.tint
    }
    if(n.symbol!=null)n=component(n,fail)
    else if(n.ports)n=withPins({...n,matrix:[1,0,0,1]},n.ports)
    if(!n.id||index.has(n.id)||owners.has(n.id)||!n.label||!(n.w>0&&n.h>0))throw Error('Invalid or duplicate block '+n.id)
    index.set(n.id,n);blocks.push(n)
    for(const id of n.members||[]){
      if(owners.has(id)||index.has(id))throw Error('Duplicate hierarchy member '+id)
      owners.set(id,n.id)
    }
    if(n.symbol){
      componentSVG(n,t=>componentTexts.push({...t,owner:n.id}))
      return
    }
    if(n.representation){
      const v=projectInstances(n,graph.nodes.find(x=>x.id===n.id))
      visuals.push(v)
      for(const c of v.cells)label(c.x+c.w/2,c.y+c.h/2,c.text,n.font||9,'ink',true,'middle',c.w-2,n.id,'module')
      return
    }
    const lines=[n.label,...n.lines||[]]
    const step=n.step||11.4
    if((lines.length-1)*step+10>n.h)fail('T_HEIGHT',n.id)
    lines.forEach((s,i)=>label(n.x+n.w/2,n.y+n.h/2+(i-(lines.length-1)/2)*step,s,i?n.descriptionFont||9:n.font||9.5,
      i?'muted':labelStyles[n.type]||'ink',!i,'middle',n.w-5,n.id,i?'description':'module'))
  }
  function path(id,points,opts={}){
    const pts=clean(points)
    if(pts.length<2)throw Error('Empty wire '+id)
    paths.push({id,points:pts,...opts})
  }
  const ctx={width,height,box,label,block,path,fail,dots}
  let panelTree=[],autoPanel=false
  if(plan.panelGroups?.length&&input.hierarchy){
    const arranged=[]
        for(const panel of ir.panels)layouts({...ctx,block:n=>{
      const edit=input.edits?.[n.id]||{}
      arranged.push({...n,x:n.x+(edit.dx??0),y:n.y+(edit.dy??0),w:edit.w??n.w,h:edit.h??n.h})
    }},panel)
    const projection=projectPanelHierarchy(arranged,ir.nets,plan.panelGroups,input.hierarchy)
    panelTree=projection.tree;autoPanel=projection.closed>0
    ir.nets=projection.edges
    for(const n of projection.blocks)block(n,true)
  }else for(const panel of ir.panels)layouts(ctx,panel)
  for(const [id,ancestor] of ports?.model.hidden||[])owners.set(id,ancestor.id)
  if(ports)for(const n of ports.view.nodes){
    if(index.has(n.id))throw Error('Duplicate module '+n.id)
    const pins=ports.view.ports.filter(p=>p.node.id===n.id).map(p=>({id:p.key.slice(n.id.length+1),side:p.side[0].toUpperCase(),at:p.at,direction:p.direction,width:p.width,protocol:p.protocol}))
    index.set(n.id,{...n,pins})
    for(const id of n.members||[])owners.set(id,n.id)
  }
  const placement=layoutIR({width,height,blocks:[...blocks,...ports?.view.nodes||[]],visuals,paths:[],texts})
  const placed=new Map(placement.blocks.map(rect=>[rect.id,rect]))
  const resolve=id=>{
    const n=placed.get(owners.get(id)||id)
    if(!n)throw Error('Unknown endpoint '+id)
    return index.get(n.id)?.pins?index.get(n.id):n
  }
  routeDesign(ports,ir.nets,{width,height,resolve,path,label,dots,nets,texts,componentTexts,fail,autoNodes:autoPanel||input.layout.autoRoute?blocks:undefined})
  for(const b of blocks.filter(b=>b.detail)){
    const d=b.detail
    if(!d.nodes?.length||(!d.links&&d.nodes.length-1!==(d.edges||[]).length)||d.edges?.some(id=>nets.some(e=>e.id===id)))throw Error('R010 invalid detail edges')
    const pos=calloutLayout({width,height,blocks,texts,paths},b,d)
    details.push({...pos,target:d.target})
    const {x,y,w,h,guide}=pos
    if(guide)guides.push(guide)
    height=Math.max(height,Math.ceil(y+h+5))
    box(x,y,w,h,'base','rule')
    label(x+8,y+11,d.target+'   /   '+(d.title||'Detail'),9,'accent',true,'start',w-16,null,'heading')
    const plan=detailPlan(d)
    if(!plan.chain){
      const step=(w-16)/3
      d.nodes.forEach((n,i)=>block({...n,x:x+8+(i%3)*step,y:y+22+34*Math.floor(i/3),w:step-6,h:26,type:'compute',reference:d.target}))
      plan.rows.forEach(([id,line],i)=>{
        const ty=y+32+34*Math.ceil(d.nodes.length/3)+i*16
        label(x+8,ty,id,9,'muted',true,'start',116,null,'net')
        label(x+132,ty,line,9,'ink',false,'start',w-140,null,'net')
      })
      details.at(-1).references=plan.links.map(e=>e.id)
      continue
    }
    const step=w/d.nodes.length
    d.nodes.forEach((n,i)=>{
      const left=x+8+i*step
      block({...n,x:left,y:y+22,w:step-16,h:24,type:'compute',reference:d.target})
      if(i)path(d.edges[i-1],[[left-16,y+34],[left,y+34]],{detail:true})
    })
  }
  const automatic=ports?.finish(),auto=automatic?.scene
  const links=automatic?.links||[]
  if(auto){
    errors.push(...ports.model.errors)
    if(errors.length)return {report:{ok:false,errors,warnings}}
    height=Math.max(auto.height,height)
    width=Math.max(auto.width,width)
    for(const b of auto.blocks){
      if(b.members)b.projected=true
      graph.nodes.push({id:b.id,label:b.label,sources:b.members||[b.id]})
      for(const n of blocks)if(overlap(n,b,1))fail('G_OVERLAP',b.id+' / '+n.id)
    }
    graph.edges.push(...links)
    diagramParts({...auto,theme:input.theme},paletteFor(input.theme),false,t=>componentTexts.push(t))
  }
  checkNetworks(ir.nets,nets)
  const identities=new Set(nets.map(n=>n.id))
  for(const e of links){
    if(identities.has(e.id))fail('N_DUPLICATE',e.id)
    identities.add(e.id)
    nets.push({id:e.id,kind:e.kind,bits:e.bits,lanes:[[e.from,e.to]]})
  }
  for(const id of ir.required||[])if(!nets.some(e=>e.id===id)&&!index.has(id)&&!owners.has(id))fail('C_MISSING',id)
  if(contract){
    for(const [id,expect] of Object.entries(contract.networks||{})){
      const n=nets.find(e=>e.id===id)
      if(!n){fail('C_MISSING',id);continue}
      if(expect.kind&&expect.kind!==n.kind||expect.bits!==undefined&&expect.bits!==n.bits||
         expect.count!==undefined&&expect.count!==n.lanes.length||
         expect.lanes&&JSON.stringify(expect.lanes)!==JSON.stringify(n.lanes))fail('C_NET',id)
    }
    for(const [id,members] of Object.entries(contract.groups||{})){
      if(JSON.stringify(index.get(id)?.members)!==JSON.stringify(members))fail('C_GROUP',id)
    }
    for(const id of contract.paths||[])if(!paths.some(p=>p.id===id)&&!auto?.wires.some(w=>(w.id??w.key)===id))fail('C_PATH',id)
    for(const text of contract.labels||[])if(![...texts,...componentTexts].some(t=>t.str.includes(text)))fail('C_LABEL',text)
  }
  for(const b of [...decor,...blocks]){
    if(![b.x,b.y,b.w,b.h,b.r??2].every(Number.isFinite)||b.w<=0||b.h<=0)throw Error('Invalid rectangle')
  }
  for(const t of texts)if(![t.x,t.y,t.size,t.limit].every(Number.isFinite)||!['middle','start','end'].includes(t.align))throw Error('Invalid text geometry')
  for(const p of paths)if(p.points.some(q=>q.length!==2||!q.every(Number.isFinite)))throw Error('Invalid path geometry')
  const inside=(x,y)=>x>=0&&y>=0&&x<=width&&y<=height
  for(const [i,n] of blocks.entries()){
    if(!inside(n.x,n.y)||!inside(n.x+n.w,n.y+n.h))fail('G_BOUNDS',n.id)
    for(const m of blocks.slice(0,i))if(overlap(n,m,1))fail('G_OVERLAP',n.id+' / '+m.id)
  }
  const tracks=[]
  let crossings=automatic?.crossings||0,mainCrossings=0
  for(const w of paths){
    if(w.points.some(pt=>!inside(...pt)))fail('R_BOUNDS',w.id)
    if(w.main&&w.points.some(([x],i)=>i&&x<w.points[i-1][0]))fail('R_REVERSE',w.id)
    for(const s of segments(w.points)){
      if(s.w*s.h||s.w+s.h<2)fail('R_SEGMENT',w.id)
      for(const n of [...blocks,...auto?.blocks||[]])if(overlap(s,n))fail('R_THROUGH',w.id+' / '+n.id)
      for(const t of tracks){
        if(w.id===t.id)continue
        if(!!s.w===!!t.w&&overlap(s,t,1.6))fail('R_PARALLEL',w.id+' / '+t.id)
        if(!!s.w!==!!t.w&&overlap(s,t)){
          crossings++
          if((w.main||t.main)&&++mainCrossings>(q.maxMainPathCrossings??(q.publication?0:Infinity)))fail('R_MAIN_CROSS',w.id+' / '+t.id)
        }else if(!!s.w!==!!t.w&&overlap(s,t,.01))fail('R_TOUCH',w.id+' / '+t.id)
      }
      tracks.push({...s,id:w.id,main:w.main})
    }
  }
  const automaticTracks=[]
  for(const w of auto?.wires||[]){
    for(const s of segments(w.points)){
      for(const n of blocks)if(overlap(s,n))fail('R_THROUGH',w.key+' / '+n.id)
      for(const t of [...tracks,...automaticTracks]){
        if(!!s.w===!!t.w||!overlap(s,t))continue
        if(!t.auto)crossings++
        if((w.main||t.main)&&++mainCrossings>(q.maxMainPathCrossings??(q.publication?0:Infinity)))fail('R_MAIN_CROSS',w.key+' / '+t.id)
      }
    }
    automaticTracks.push(...segments(w.points).map(s=>({...s,auto:true,id:w.key,main:w.main})))
  }
  if(crossings>(q.maxCrossings??(q.publication?3:Infinity)))fail('R_CROSSINGS',crossings)
  else if(crossings)warnings.push('Review '+crossings+' crossings')
  const font=Math.min(...texts.map(t=>t.size),...componentTexts.map(t=>t.size))*print/width
  const stroke=(ir.panels.length ? .85 : input.theme==='academic'?1.2:1.5)*print/width
  if(stroke<(q.minStrokePt??(q.publication ? .5 : 0)))fail('T_STROKE',stroke)
  if(font<(q.minFontPt??(q.publication?8:0))||!Number.isFinite(font))fail('T_PRINT',font)
  if(print*height/width>(q.maxHeightPt??(q.publication?650:Infinity)))fail('G_PAGE_HEIGHT',height)
  for(const t of texts)if(!inside(t.x,t.y)||t.size/2>Math.min(t.y,height-t.y))fail('T_BOUNDS',t.str)
  for(const w of auto?.wires||[])paths.push({...w,id:w.id??w.key,auto:true})
  const scene=instanceScene({...auto,auto:!!auto,width,height,print,title:ir.title,theme:input.theme,colorMode:input.colorMode,visibility:input.visibility,drawing:input.drawing,
    hierarchy:[...panelTree,...auto?.hierarchy||[]],componentTexts,visuals:[...visuals,...auto?.visuals||[]],guides,details:[...details,...auto?.details||[]],
    blocks:[...blocks,...auto?.blocks||[]],groups:[...blocks.filter(b=>b.members&&!b.panelGroup).map(b=>({id:b.id,label:b.label,members:b.members,representation:b.representation,mode:b.representation?.mode||"collapsed",target:b.detail?.target})),...auto?.groups||[]],paths,texts,decor,dots,nets,ports:[...auto?.ports||[],...blocks.flatMap(n=>(n.pins||[]).map(p=>({
      key:n.id+'.'+p.id,at:p.at,direction:p.direction,side:({L:'left',R:'right',T:'top',B:'bottom'})[p.side],owner:n.id
    })))],wires:auto?.wires||[]},
    [...links,...nets.slice(0,nets.length-links.length).flatMap(n=>n.lanes.map(([from,to])=>({
      id:n.id,kind:n.kind,from,to,fromPin:n.fromPin,toPin:n.toPin,internal:n.folded
    }))),...graph.edges.filter(e=>e.ordered||e.detail)])
  for(const edge of graph.edges)if((edge.ordered||edge.detail)&&!paths.some(p=>p.id===edge.id)&&!details.some(d=>d.references?.includes(edge.id)))fail('R010',edge.id)
  const gray=grayReview(scene,q)
  if(!gray.ok){
    if(gray.policy==='error')errors.push(...gray.issues)
    else warnings.push(...gray.issues.map(i=>i.code+' '+i.subject+' '+i.value+' < '+i.min))
  }
  const report={gray,review:review(scene),ok:!errors.length,errors,warnings,crossings,minFontPt:+font.toFixed(2),printWidthPt:print,
    quality:q,width,height,gap,mainCrossings,minStrokePt:+stroke.toFixed(2),wires:scene.wires.length,blocks:scene.blocks.length,paths:paths.length,logicalLanes:nets.reduce((s,n)=>s+n.lanes.length,0),
    contract:contract?'checked':'not-supplied',browser:'unchecked',visualReview:'pending'}
  return {ir:input,scene,report,graph,layout:layoutIR(scene)}
}
