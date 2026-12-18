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
  const {moduleGeometry={},edgeGeometry={},...fields}=structuredClone(presentation)
  const next={...structuredClone(model),...fields}
  function visit(ms){for(const m of ms){Object.assign(m,moduleGeometry[m.id]||{});if(m.modules)visit(m.modules)}}
  visit(next.modules)
  next.connections.forEach((e,i)=>Object.assign(e,edgeGeometry[e.id??i]||{}))
  return next
}

export function createViewState(ir) {
  const type = ir.layout?.type || (ir.canvas ? 'free' : 'grid')
  return {model:structuredClone(viewModel(ir)),name:"Overview",views:{},active:type,layouts:{[type]:viewPresentation(ir)}}
}

function canonicalViewValue(value) {
  if(Array.isArray(value))return value.map(canonicalViewValue)
  if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonicalViewValue(value[key])]))
  return value
}

export function updateViewLayout(state, ir) {
  if (JSON.stringify(canonicalViewValue(viewModel(ir))) !== JSON.stringify(canonicalViewValue(state.model))) throw Error('布局编辑不能改变硬件模型')
  return {...state,layouts:{...state.layouts,[state.active]:viewPresentation(ir)}}
}

export function switchViewLayout(state, type) {
  if (!['grid','pipeline','hierarchy','array','bus','panel','free','reduction','timing'].includes(type)) throw Error('Unknown layout '+type)
  const old = state.layouts[state.active]
  const existing = state.layouts[type]
  if (!existing && ['panel','free','reduction','timing'].includes(type)) throw Error('该布局需要先配置 '+type)
  const presentation = existing || {
    layout:{type},
    ...(old.theme===undefined?{}:{theme:old.theme}),
    ...(old.colorMode===undefined?{}:{colorMode:old.colorMode}),
    ...(old.permission===undefined?{}:{permission:old.permission})
  }
  const next = {...state,active:type,layouts:{...state.layouts,[type]:structuredClone(presentation)}}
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
  if(!name||['__proto__','constructor','prototype'].includes(name))throw Error('无效视图名称')
  const views=namedViews(state)
  if(Object.hasOwn(views,name))throw Error('视图名称已存在')
  views[name]=copy?activeNamedView(state):{active:'grid',layouts:{grid:{layout:{type:'grid'}}}}
  return namedResult(state,name,views)
}

export function selectNamedView(state,name) {
  const views=namedViews(state)
  if(!Object.hasOwn(views,name))throw Error('视图不存在')
  return namedResult(state,name,views)
}

export function removeNamedView(state,name) {
  const views=namedViews(state)
  if(Object.keys(views).length===1)throw Error('至少保留一个视图')
  if(!Object.hasOwn(views,name))throw Error('视图不存在')
  delete views[name]
  return namedResult(state,name===state.name?Object.keys(views)[0]:state.name,views)
}

export function layoutCandidate(state,type) {
  if(state.layouts[type]||type!=='pipeline')return null
  return {type,reason:'需要确认阶段顺序',order:state.model.modules.map(module=>module.id)}
}

export function confirmViewLayout(state,candidate) {
  const expected=layoutCandidate(state,candidate.type)
  if(!expected||JSON.stringify(candidate.order)!==JSON.stringify(expected.order))throw Error('布局候选已变化，请重新确认')
  return switchViewLayout(state,candidate.type)
}
