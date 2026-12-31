import {design} from './design.mjs'
const viewModuleGeometry=['box','x','y','w','h','full','columns']
const viewEdgeGeometry=['via','ports','caption','at','channel','trunk','align','main']
const viewFields = ['layout','edits','display','hierarchy','representation','canvas','columns','width','height','theme','colorMode','visibility','quality','export','permission']

function viewPresentation(ir) {
  const fields = Object.fromEntries(viewFields.filter(key => key in ir).map(key => [key, structuredClone(ir[key])]))
  const nodes={},edges={}
  function visit(ms){
    for(const m of ms){
      const geometry=Object.fromEntries(viewModuleGeometry.filter(k=>k in m).map(k=>[k,structuredClone(m[k])]))
      if(Object.keys(geometry).length)nodes[m.id]=geometry
      if(m.modules)visit(m.modules)
    }
  }
  visit(ir.modules)
  ir.connections.forEach((e,i)=>{
    const geometry=Object.fromEntries(viewEdgeGeometry.filter(k=>k in e).map(k=>[k,structuredClone(e[k])]))
    if(Object.keys(geometry).length)edges[e.id??i]=geometry
  })
  if(Object.keys(nodes).length)fields.moduleGeometry=nodes
  if(Object.keys(edges).length)fields.edgeGeometry=edges
  return fields
}

function viewModel(ir) {
  const base=structuredClone(Object.fromEntries(Object.entries(ir).filter(([key]) => !viewFields.includes(key))))
  function visit(ms){for(const m of ms){for(const k of viewModuleGeometry)delete m[k];if(m.modules)visit(m.modules)}}
  visit(base.modules)
  for(const e of base.connections)for(const k of viewEdgeGeometry)delete e[k]
  return base
}

function materializeView(model,presentation){
  const {moduleGeometry={},edgeGeometry={},interactions,baseline,...fields}=structuredClone(presentation)
  const next={...structuredClone(model),...fields}
  function visit(ms){for(const m of ms){Object.assign(m,moduleGeometry[m.id]||{});if(m.modules)visit(m.modules)}}
  visit(next.modules)
  next.connections.forEach((e,i)=>Object.assign(e,edgeGeometry[e.id??i]||{}))
  return next
}

function initialPresentation(presentation){
  const {baseline,...copy}=structuredClone(presentation)
  return {...copy,baseline:structuredClone(copy)}
}
export function createViewState(ir) {
  const type = ir.layout?.type || (ir.canvas ? 'free' : 'grid')
  return {model:structuredClone(viewModel(ir)),name:"Overview",views:{},active:type,layouts:{[type]:initialPresentation(viewPresentation(ir))}}
}

function canonicalViewValue(value) {
  if(Array.isArray(value))return value.map(canonicalViewValue)
  if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonicalViewValue(value[key])]))
  return value
}

export function updateViewLayout(state, ir) {
  if (JSON.stringify(canonicalViewValue(viewModel(ir))) !== JSON.stringify(canonicalViewValue(state.model))) throw Error('Layout editing cannot change the hardware model')
  return {...state,layouts:{...state.layouts,[state.active]:{...viewPresentation(ir),baseline:state.layouts[state.active].baseline||structuredClone(viewPresentation(ir)),...(state.layouts[state.active].interactions?{interactions:structuredClone(state.layouts[state.active].interactions)}:{})}}}
}

export function switchViewLayout(state, type) {
  if (!['grid','pipeline','hierarchy','array','bus','panel','free','reduction','timing'].includes(type)) throw Error('Unknown layout '+type)
  const old = state.layouts[state.active]
  const existing = state.layouts[type]
  if (!existing && ['panel','free','reduction','timing'].includes(type)) throw Error('Configure this layout first: '+type)
  const presentation = existing || panelBackedLayout(state,type) || {
    layout:{type},
    ...(old.theme===undefined?{}:{theme:old.theme}),
    ...(old.colorMode===undefined?{}:{colorMode:old.colorMode}),
    ...(old.permission===undefined?{}:{permission:old.permission})
  }
  const next = {...state,active:type,layouts:{...state.layouts,[type]:existing?structuredClone(presentation):initialPresentation(presentation)}}
  return {state:next,ir:materializeView(state.model,presentation)}
}

function activeNamedView(state) {
  return {active:state.active,layouts:structuredClone(state.layouts)}
}
function namedViews(state) {
  return {...state.views,[state.name]:activeNamedView(state)}
}
function namedResult(state, name, views) {
  const view=views[name]
  const next={...state,name,views:{...views},active:view.active,layouts:structuredClone(view.layouts)}
  delete next.views[name]
  return {state:next,ir:materializeView(next.model,next.layouts[next.active])}
}

export function createNamedView(state,name,copy=false) {
  name=name.trim()
  if(!name||['__proto__','constructor','prototype'].includes(name))throw Error('Invalid view name')
  const views=namedViews(state)
  if(Object.hasOwn(views,name))throw Error('View name already exists')
  views[name]=copy?activeNamedView(state):{active:'grid',layouts:{grid:initialPresentation(panelBackedLayout(state,'grid')||{layout:{type:'grid'}})}}
  return namedResult(state,name,views)
}

export function selectNamedView(state,name) {
  const views=namedViews(state)
  if(!Object.hasOwn(views,name))throw Error('View does not exist')
  return namedResult(state,name,views)
}

export function removeNamedView(state,name) {
  const views=namedViews(state)
  if(Object.keys(views).length===1)throw Error('Keep at least one view')
  if(!Object.hasOwn(views,name))throw Error('View does not exist')
  delete views[name]
  return namedResult(state,name===state.name?Object.keys(views)[0]:state.name,views)
}

export function layoutCandidate(state,type) {
    if(state.layouts[type]||!['pipeline','panel'].includes(type))return null
  if(type==='panel'){
    function leaves(m){return m.modules?.length?m.modules.flatMap(leaves):[m.id]}
    const regions=state.model.modules.map(m=>({id:m.id,label:m.label,members:leaves(m)}))
    return {type,reason:'Confirm region membership and ordering',regions,order:regions.flatMap(r=>r.members)}
  }
  return {type,reason:'Confirm stage order',order:state.model.modules.map(module=>module.id)}
}

export function confirmViewLayout(state,candidate) {
  const expected=layoutCandidate(state,candidate.type)
  if(!expected||JSON.stringify(candidate.order)!==JSON.stringify(expected.order))throw Error('Layout candidates changed; confirm again')
  if(candidate.type==='panel'){
    if(JSON.stringify(candidate.regions)!==JSON.stringify(expected.regions))throw Error('Panel region candidates changed')
    const max=Math.max(...candidate.regions.map(r=>r.members.length),1)
    const width=Math.max(640,max*220+50)
    const height=Math.max(180,candidate.regions.length*150+55)
    const panels=candidate.regions.map((r,i)=>({layout:'panel',top:25+i*150,heading:r.label,
      blocks:r.members.map((id,j)=>({id,x:24+j*220,y:46+i*150,w:180,h:70}))}))
    const presentation={layout:{type:'panel',panels},width,height,hierarchy:{initialDepth:2}}
    const next={...state,active:'panel',layouts:{...state.layouts,panel:initialPresentation(presentation)}}
    return {state:next,ir:materializeView(state.model,presentation)}
  }
  return switchViewLayout(state,candidate.type)
}


export function viewInteractionEnabled(state,kind){
  return state?.layouts?.[state.active]?.interactions?.[kind]!==false
}
export function setViewInteraction(state,kind,enabled){
  if(!['hierarchy','instances'].includes(kind)||typeof enabled!=='boolean')throw Error('Invalid interaction')
  const current=state.layouts[state.active]
  const presentation={...current,interactions:{...current.interactions,[kind]:enabled}}
  return {...state,layouts:{...state.layouts,[state.active]:presentation}}
}

export function organizeViewLayout(state,ids=null,reset=false){
  const current=state.layouts[state.active]
  const baseline=current.baseline||current
  let presentation
  if(reset)presentation=initialPresentation(baseline)
  else{
    presentation=structuredClone(current)
    const affected=ids?new Set(ids):null
    for(const [id,edit] of Object.entries(presentation.edits||{})){
      if(affected&&!affected.has(id))continue
      for(const key of ['dx','dy','w','h'])delete edit[key]
      if(!Object.keys(edit).length)delete presentation.edits[id]
    }
    for(const [i,edge] of state.model.connections.entries()){
      if(affected&&![].concat(edge.from,edge.to).some(p=>affected.has(p.split('.')[0])))continue
      const id=edge.id??i
      if(presentation.edgeGeometry?.[id]){
        const original=baseline.edgeGeometry?.[id]
        if(original)presentation.edgeGeometry[id]=structuredClone(original)
        else delete presentation.edgeGeometry[id]
      }
    }
  }
  const next={...state,layouts:{...state.layouts,[state.active]:presentation}}
  return {state:next,ir:materializeView(state.model,presentation)}
}

export function assignPanelMember(state,id,region){
  const current=state.layouts[state.active]
  const layout=structuredClone(current.layout)
  if(layout.type!=='panel'||!layout.panels?.length)throw Error('Current layout has no panels')
  if(!Number.isInteger(region)||!layout.panels[region]||layout.panels[region].layout!=='panel')throw Error('Select a regular module panel; pipeline panels require stage configuration')
  let source
  for(const panel of layout.panels){
    if(!panel.blocks)continue
    const index=panel.blocks.findIndex(ref=>(typeof ref==='string'?ref:ref.id)===id)
    if(index>=0){source=panel.blocks[index];panel.blocks.splice(index,1);break}
  }
  if(!source)throw Error('Confirm stage assignment for the current module first')
  const target=layout.panels[region]
  target.blocks??=[]
  const ref=typeof source==='string'?{id:source}:source
  const x=Math.max(24,...target.blocks.map(b=>(b.x||24)+(b.w||180)+36))
  const y=target.blocks[0]?.y??(target.top||25)+21
  target.blocks.push({...ref,x,y,w:ref.w||180,h:ref.h||70})
  const presentation={...current,layout,width:Math.max(current.width||640,x+(ref.w||180)+24)}
  if(presentation.edits?.[id]){
    presentation.edits=structuredClone(presentation.edits)
    delete presentation.edits[id].dx
    delete presentation.edits[id].dy
  }
  const next={...state,layouts:{...state.layouts,[state.active]:presentation}}
  return {state:next,ir:materializeView(state.model,presentation)}
}

export function expandViewArea(state,dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||dx<0||dy<0||dx+dy===0)throw Error('Invalid expansion size')
  const current=state.layouts[state.active]
  const presentation=structuredClone(current)
  if(presentation.layout.type==='panel'||presentation.layout.panels?.length){
    presentation.width=(presentation.width||640)+dx
    presentation.height=(presentation.height||480)+dy
  }else if(presentation.canvas){
    presentation.canvas.width+=dx
    presentation.canvas.height+=dy
  }else throw Error('Use Arrange Layout for automatic placement')
  const next={...state,layouts:{...state.layouts,[state.active]:presentation}}
  return {state:next,ir:materializeView(state.model,presentation)}
}

export function migrateLegacyView(source){
  const migrated=design(source)
  const state=createViewState(migrated)
  return {state,ir:materializeView(state.model,state.layouts[state.active])}
}


function panelBackedLayout(state,type){
  if(!['grid','hierarchy','array','bus','pipeline'].includes(type))return null
  if(!Object.values(state.layouts).some(p=>p.layout?.panels?.length))return null
  if(!state.model.connections.some(e=>[].concat(e.from,e.to).some(x=>!x.includes('.'))))return null
  const leaves=[]
  function visit(items){for(const m of items){if(m.modules?.length)visit(m.modules);else leaves.push(m)}}
  visit(state.model.modules)
  const prior=Object.values(state.layouts).find(p=>p.layout?.panels?.length)
  const reference=prior.layout.panels.flatMap(p=>[...p.blocks||[],...(p.lanes||[]).flatMap(l=>l.cells)]).map(ref=>typeof ref==='string'?ref:ref.id)
  leaves.sort((a,b)=>(reference.indexOf(a.id)<0?999:reference.indexOf(a.id))-(reference.indexOf(b.id)<0?999:reference.indexOf(b.id)))
  const columns=type==='pipeline'?leaves.length:type==='bus'?3:type==='array'?Math.ceil(Math.sqrt(leaves.length)):4
  const cellW=600,cellH=440,w=300,h=180
  const blocks=leaves.map((m,i)=>({id:m.id,x:60+(i%columns)*cellW,y:220+Math.floor(i/columns)*cellH,w,h}))
  const representation=Object.fromEntries(leaves.filter(m=>m.members?.length>1||m.repeat>1).map(m=>[m.id,{mode:'stack'}]))
  return {layout:{type,autoRoute:true,panels:[{layout:'panel',blocks}],groups:structuredClone(prior.layout.groups||[])},
    width:Math.ceil(columns*cellW+60),height:Math.ceil(Math.ceil(leaves.length/columns)*cellH+280),
    representation,hierarchy:{initialDepth:2,expanded:Object.fromEntries((prior.layout.groups||[]).map(g=>[g.id,true]))}}
}


// A manually routed panel can seed another arrangement without dropping its
// network geometry. Axis scaling and transposition preserve orthogonal paths.
export function fallbackPanelLayout(state,type){
  const source=Object.values(state.layouts).find(p=>p.layout?.type==='panel'&&p.layout.panels?.every(part=>part.layout==='panel'))
  if(!source)return null
  const presentation=structuredClone(source)
  delete presentation.baseline
  const transpose=type==='hierarchy'||type==='bus'
  const sx=type==='pipeline'?3:type==='array'?2:1
  const sy=type==='grid'?2:1
  const point=([x,y])=>transpose?[y*sy,x*sx]:[x*sx,y*sy]
  const side={L:'T',R:'B',T:'L',B:'R'}
  for(const p of presentation.layout.panels){
    delete p.notes;delete p.bands;delete p.heading;delete p.subtitle
    for(const box of p.blocks||[]){
      if(typeof box==='string')continue
      ;[box.x,box.y]=point([box.x,box.y])
      const w=box.w*sx,h=box.h*sy
      box.w=transpose?h:w;box.h=transpose?w:h
    }
  }
  const w=(source.width||640)*sx,h=(source.height||480)*sy
  presentation.width=Math.ceil(transpose?h:w);presentation.height=Math.ceil(transpose?w:h)
  for(const edge of Object.values(presentation.edgeGeometry||{})){
    if(Array.isArray(edge.via))edge.via=edge.via.map(point)
    else if(edge.via){const [x,y]=point([edge.via.x,edge.via.y]);edge.via={x,y}}
    if(edge.at)edge.at=point(edge.at)
    if(edge.ports){
      const [a,b,u=0,v=0]=edge.ports
      edge.ports=[transpose?side[a]:a,transpose?side[b]:b,u*(['T','B'].includes(a)?sx:sy),v*(['T','B'].includes(b)?sx:sy)]
    }
    if(transpose)delete edge.caption
  }
  presentation.layout={...presentation.layout,type,autoRoute:false,panelBacked:true}
  presentation.hierarchy={initialDepth:2,expanded:Object.fromEntries([...Object.keys(source.hierarchy?.expanded||{}),...(source.layout.groups||[]).map(g=>g.id)].map(id=>[id,true]))}
  delete presentation.edits
  delete presentation.display
  delete presentation.interactions
  const next={...state,active:type,layouts:{...state.layouts,[type]:initialPresentation(presentation)}}
  return {state:next,ir:materializeView(state.model,presentation)}
}


export function defineDisplayGroup(state,id,label,members){
  if(!/^[A-Za-z][A-Za-z0-9_-]*$/.test(id)||typeof label!=='string'||!label.trim()||!Array.isArray(members)||!members.length||new Set(members).size!==members.length)throw Error('Invalid display group')
  const current=state.layouts[state.active]
  const layout=structuredClone(current.layout)
  const known=new Set()
  function visit(modules){for(const m of modules){known.add(m.id);if(m.modules)visit(m.modules)}}
  visit(state.model.modules)
  if(known.has(id)||members.some(m=>!known.has(m)))throw Error('Invalid display group ID or member')
  layout.groups=[...(layout.groups||[]).filter(g=>g.id!==id),{id,label,members}]
  const hierarchy={...current.hierarchy,expanded:{...current.hierarchy?.expanded,[id]:true}}
  const presentation={...current,layout,hierarchy}
  const next={...state,layouts:{...state.layouts,[state.active]:presentation}}
  return {state:next,ir:materializeView(state.model,presentation)}
}
