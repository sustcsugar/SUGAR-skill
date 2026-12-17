import {component,componentSVG,endpoint} from './components.mjs'
import {textLayer} from '../render/layers.mjs'
import {projectInstances,instanceScene,paintInstances} from '../representation/scene.mjs'
import {calloutLayout,detailPlan} from '../representation/detail.mjs'
import {visualGraph,layoutIR,review} from './passes.mjs'
import {checkNetworks} from '../representation/validate.mjs'
import {escapeText} from '../render/svg.mjs'
import {overlap,segments} from '../geometry/segments.mjs'
import {layouts} from './layouts.mjs'

const colors={ink:'#142942',line:'#304860',muted:'#435770',white:'#ffffff',
  base:'#f3f6fa',control:'#fff2d9',compute:'#e3f0fd',memory:'#ddf4eb',blend:'#eee8fc',
  accent:'#006b61',purple:'#51418b',warm:'#884814',rule:'#92a2b3'}
const styles={base:'line',control:'warm',memory:'accent',blend:'purple',compute:'line'}
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1]
const positive=n=>Number.isInteger(n)&&n>0
function port(n,side,off=0){
  const {x,y,w,h}=n
  if(!['L','R','T','B'].includes(side)||Math.abs(off)>=(['L','R'].includes(side)?h:w)/2)throw Error('Invalid port on '+n.id)
  if(side==='L'||side==='R')return [side==='L'?x:x+w,y+h/2+off]
  return [x+w/2+off,side==='T'?y:y+h]
}
function clean(points){
  return points.filter((p,i)=>!i||!eq(p,points[i-1]))
}
export function publication(ir,contract=null){
  if(ir.version!==2||ir.profile!=='publication'||!ir.title||!positive(ir.height)||!Array.isArray(ir.panels))throw Error('Invalid publication IR')
  let height=ir.height
  const graph=visualGraph(ir)
  const visuals=[],guides=[],details=[]
  const width=ir.width||516,print=ir.printWidthPt||515.52
  if(!positive(width)||!(print>0&&print<=516))throw Error('Invalid print width')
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
  function block(n){
    if(n.symbol!=null)n=component(n,fail)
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
      for(const c of v.cells)label(c.x+c.w/2,c.y+c.h/2,c.text,9,'ink',true,'middle',c.w-2,n.id,'module')
      return
    }
    const lines=[n.label,...n.lines||[]]
    const step=n.step||11.4
    if((lines.length-1)*step+10>n.h)fail('T_HEIGHT',n.id)
    lines.forEach((s,i)=>label(n.x+n.w/2,n.y+n.h/2+(i-(lines.length-1)/2)*step,s,i?9:n.font||9.5,
      i?'muted':styles[n.type]||'ink',!i,'middle',n.w-5,n.id,i?'description':'module'))
  }
  function path(id,points,opts={}){
    const pts=clean(points)
    if(pts.length<2)throw Error('Empty wire '+id)
    paths.push({id,points:pts,...opts})
  }
  const ctx={width,height,box,label,block,path,fail,dots}
  for(const panel of ir.panels)layouts(ctx,panel)
  const placement=layoutIR({width,height,blocks,visuals,paths:[],texts})
  const placed=new Map(placement.blocks.map(rect=>[rect.id,rect]))
  const resolve=id=>{
    const n=placed.get(owners.get(id)||id)
    if(!n)throw Error('Unknown endpoint '+id)
    return index.get(n.id)?.symbol?index.get(n.id):n
  }
  for(const e of ir.nets||[]){
    if(!e.id||nets.some(n=>n.id===e.id))throw Error('Duplicate or missing net '+e.id)
    const kind=e.kind||'data'
    if(!['data','control','broadcast','bundle','interface','named'].includes(kind))throw Error('Unknown network '+kind)
    const sources=[].concat(e.from),targets=[].concat(e.to)
    const count=Math.max(sources.length,targets.length)
    if(!count||new Set(targets).size!==targets.length||new Set(sources).size!==sources.length)throw Error('Duplicate or empty endpoints '+e.id)
    if(kind==='broadcast'&&sources.length!==1||count>1&&!['broadcast','bundle','interface','named'].includes(kind))throw Error('Invalid fanout '+e.id)
    if(sources.length!==targets.length&&Math.min(sources.length,targets.length)!==1)throw Error('Lane count '+e.id)
    const fields=e.fields||[]
    if(fields.some(f=>!positive(f.bits)||!f.name)||new Set(fields.map(f=>f.name)).size!==fields.length)throw Error('Invalid fields '+e.id)
    const bits=fields.length?fields.reduce((a,f)=>a+f.bits,0):e.bits
    if((bits!==undefined&&!positive(bits))||e.bits!==undefined&&bits!==e.bits)throw Error('Width mismatch '+e.id)
    if(['broadcast','bundle'].includes(kind)&&!bits)throw Error('Missing lane width '+e.id)
    const lanes=Array.from({length:count},(_,i)=>[sources[i%sources.length],targets[i%targets.length]])
    const src=[...new Set(sources.map(resolve))],dst=[...new Set(targets.map(resolve))]
    const net={id:e.id,kind,lanes,fields,bits,totalBits:bits?bits*(kind==='broadcast'?1:count):null}
    nets.push(net)
    if(src.length===1&&dst.length===1&&src[0]===dst[0]){
      if(!e.internal)throw Error('Self connection '+e.id)
      net.folded=true;continue
    }
    if(kind==='named'){
      if(!e.tag||![...texts,...componentTexts].some(t=>t.str.includes(e.tag)))fail('N_REFERENCE',e.id)
      net.tag=e.tag;continue
    }
    const [sideA='R',sideB='L',u=0,v=0]=e.ports||[]
    const driver=endpoint(src[0],sideA,u,e.fromPin,'out')
    const sinks=dst.map(n=>endpoint(n,sideB,v,e.toPin,'in'))
    const a=driver?.side||sideA,b=sinks[0]?.side||sideB
    if(driver)net.fromPin=driver.id
    if(sinks[0])net.toPin=sinks[0].id
    const target=(n,i)=>sinks[i]?.at||port(n,sideB,v)
    const opts={control:kind==='control'||e.control,both:kind==='interface',main:!!e.main,wide:kind==='bundle'||kind==='interface'}
    const start=driver?.at||port(src[0],a,u),end=target(dst[0],0)
    if(src.length>1||dst.length>1){
      if(kind!=='broadcast'||a!=='R'||dst.some((_,i)=>(sinks[i]?.side||sideB)!=='L'))throw Error('Unfolded fanout requires R→L broadcast '+e.id)
      const taps=dst.map(target),x=e.trunk??(start[0]+Math.min(...taps.map(t=>t[0])))/2
      if(x<=start[0]||taps.some(t=>t[0]<=x))throw Error('Invalid trunk '+e.id)
      const ys=[start[1],...taps.map(t=>t[1])]
      path(e.id,[start,[x,start[1]]],{...opts,plain:true})
      if(Math.min(...ys)!==Math.max(...ys))path(e.id,[[x,Math.min(...ys)],[x,Math.max(...ys)]],{...opts,plain:true})
      for(const y of new Set(ys))dots.push([x,y])
      for(const t of taps)path(e.id,[[x,t[1]],t],opts)
    }else{
      let via=e.via
      if(!via){
        const horiz=s=>'LR'.includes(s)
        if(start[0]===end[0]||start[1]===end[1])via=[]
        else if(horiz(a)!==horiz(b))via=[horiz(a)?[end[0],start[1]]:[start[0],end[1]]]
        else if(horiz(a)){const x=e.channel??(start[0]+end[0])/2;via=[[x,start[1]],[x,end[1]]]}
        else{const y=e.channel??(start[1]+end[1])/2;via=[[start[0],y],[end[0],y]]}
      }
      const pts=clean([start,...via,end])
      const outward=(p,q,side)=>({L:p[0]-q[0],R:q[0]-p[0],B:q[1]-p[1],T:p[1]-q[1]})[side]
      if(pts.length<2||outward(start,pts[1],a)<=0||outward(end,pts.at(-2),b)<=0)fail('R_DIRECTION',e.id)
      path(e.id,pts,opts)
    }
    if(e.caption){
      const str=e.caption.replaceAll('{count}',count).replaceAll('{bits}',bits).replaceAll('{total}',net.totalBits)
      label(...e.at,str,9,'ink',false,e.align||'middle',width,null,'net')
    }
  }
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
    for(const id of contract.paths||[])if(!paths.some(p=>p.id===id))fail('C_PATH',id)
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
  let crossings=0
  for(const w of paths){
    if(w.points.some(pt=>!inside(...pt)))fail('R_BOUNDS',w.id)
    if(w.main&&w.points.some(([x],i)=>i&&x<w.points[i-1][0]))fail('R_REVERSE',w.id)
    for(const s of segments(w.points)){
      if(s.w*s.h||s.w+s.h<2)fail('R_SEGMENT',w.id)
      for(const n of blocks)if(overlap(s,n))fail('R_THROUGH',w.id+' / '+n.id)
      for(const t of tracks){
        if(w.id===t.id)continue
        if(!!s.w===!!t.w&&overlap(s,t,1.6))fail('R_PARALLEL',w.id+' / '+t.id)
        if(!!s.w!==!!t.w&&overlap(s,t)){
          crossings++
          if(w.main||t.main)fail('R_MAIN_CROSS',w.id+' / '+t.id)
        }else if(!!s.w!==!!t.w&&overlap(s,t,.01))fail('R_TOUCH',w.id+' / '+t.id)
      }
      tracks.push({...s,id:w.id,main:w.main})
    }
  }
  if(crossings>3)fail('R_CROSSINGS',crossings)
  else if(crossings)warnings.push('Review '+crossings+' crossings')
  const font=Math.min(...texts.map(t=>t.size),...componentTexts.map(t=>t.size))*print/width
  if(.85*print/width<.5)fail('T_STROKE','< 0.5 pt')
  if(font<8||!Number.isFinite(font))fail('T_PRINT',font)
  if(print*height/width>650)fail('G_PAGE_HEIGHT',height)
  for(const t of texts)if(!inside(t.x,t.y)||t.size/2>Math.min(t.y,height-t.y))fail('T_BOUNDS',t.str)
  const scene=instanceScene({width,height,print,title:ir.title,...(componentTexts.length?{componentTexts}:{}),visuals,guides,details,blocks,paths,texts,decor,dots,nets},
    [...nets.flatMap(n=>n.lanes.map(([from,to])=>({
      id:n.id,kind:n.kind,from,to,fromPin:n.fromPin,toPin:n.toPin,internal:n.folded
    }))),...graph.edges.filter(e=>e.ordered||e.detail)] )
  checkNetworks(ir.nets||[],nets)
  for(const edge of graph.edges)if((edge.ordered||edge.detail)&&!paths.some(p=>p.id===edge.id)&&!details.some(d=>d.references?.includes(edge.id)))fail('R010',edge.id)
  const report={review:review(scene),ok:!errors.length,errors,warnings,crossings,minFontPt:+font.toFixed(2),printWidthPt:print,
    blocks:blocks.length,paths:paths.length,logicalLanes:nets.reduce((s,n)=>s+n.lanes.length,0),
    contract:contract?'checked':'not-supplied',browser:'unchecked',visualReview:'pending'}
  return {scene,report,graph,layout:layoutIR(scene)}
}

export function render(s){
  const {width:w,height:h}=s
  const color=k=>{if(!Object.hasOwn(colors,k))throw Error('Unknown color '+k);return colors[k]}
  const rect=(b,fill,stroke,r=2)=>`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${r}" fill="${color(fill)}" stroke="${stroke==='none'?'none':color(stroke)}" stroke-width=".85"/>`
  const arrow=(a,b)=>`<path fill="${colors.line}" d="M0 0L-5 -2.35V2.35Z" transform="translate(${b.join(' ')}) rotate(${Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI})"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.print}pt" height="${s.print*h/w}pt" viewBox="0 0 ${w} ${h}" font-family="Arial, Helvetica, sans-serif"><title>${escapeText(s.title)}</title>
<rect width="100%" height="100%" fill="white"/>
${s.decor.map(d=>rect(d,d.fill,d.stroke,d.r)).join('\n')}
${s.blocks.filter(n=>n.representation?.mode!=='stack').map(n=>n.symbol?'<g font-family="Segoe UI,Microsoft YaHei,Arial,sans-serif">'+componentSVG(n)+'</g>':rect(n,n.type||'base',styles[n.type]||'line',2)).join('\n')}
${(s.visuals||[]).map(v=>paintInstances(v,rect)).join('')}
${(s.guides||[]).map(g=>`<polyline data-layer="guide" points="${g.join(' ')}" fill="none" stroke="#435770" stroke-width="0.85" stroke-dasharray="2 2"/>`).join('')}
${s.paths.map(({id,points:p,control,both,wide,plain})=>`<g data-layer="wire" data-net="${escapeText(id)}"><polyline points="${p.join(' ')}" stroke="${colors.line}" fill="none" stroke-width="${wide?1.65:1}" ${control?'stroke-dasharray="3 2"':''}/>${plain?'':arrow(p.at(-2),p.at(-1))}${both?arrow(p[1],p[0]):''}</g>`).join('\n')}
${s.dots.map(([x,y])=>`<circle data-layer="wire" cx="${x}" cy="${y}" r="2.1" fill="${colors.line}"/>`).join('')}
${s.texts.map(t=>`<text data-layer="${escapeText(t.layer)}" x="${t.x}" y="${t.y}" text-anchor="${t.align}" dominant-baseline="central" font-size="${t.size}" font-weight="${t.bold?700:400}" fill="${color(t.color)}">${t.suffix?escapeText(t.str.slice(0,-t.suffix.length))+'<tspan data-layer="clock">'+escapeText(t.suffix)+'</tspan>':escapeText(t.str)}</text>`).join('\n')}
</svg>`
}
