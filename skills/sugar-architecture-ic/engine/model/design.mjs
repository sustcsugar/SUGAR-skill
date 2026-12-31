// One persistent IR. Legacy defaults are resolved here, never in the renderer.
export const formats=['html','readonly','svg','pdf','png','gray','json','scene','report','visual','coordinates']
const drawings=['system','architecture','soc','ip','microarchitecture','datapath','pipeline','timing','memory','bus','array','clock-reset','interconnect','gpu','reduction']
const layoutTypes=['grid','free','hierarchy','array','bus','pipeline','reduction','panel','timing']
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
export function design(source){
  if(![1,2,3].includes(source.version))throw Error('Unsupported Hardware Architecture IR version')
  const s=structuredClone(source)
  const allowed='version title drawing layout representation theme colorMode permission visibility quality export modules connections viewId columns instanceGroups edits canvas hierarchy display width height printWidthPt required editor workspace'.split(' ')
  if(s.version===2)allowed.push('panels','nets','profile')
  for(const k of Object.keys(s))if(!allowed.includes(k))throw Error('S_FIELD '+k)
  if(s.workspace!==undefined&&typeof s.workspace!=='boolean')throw Error('Invalid workspace flag')
  const legacy=s.version===2
  if(s.version===3&&s.editor)throw Error('Use export for editable or read-only HTML')
  if(legacy){
    if(s.profile!=='publication'||!Array.isArray(s.panels))throw Error('Invalid publication IR')
    s.modules=[]
    const register=n=>{s.modules.push(n);return n.id}
    for(const p of s.panels){
      if(p.blocks)p.blocks=p.blocks.map(register)
      for(const lane of p.lanes||[])lane.cells=lane.cells.map(register)
    }
    s.connections=s.nets||[]
    s.layout={type:s.panels.length===1?s.panels[0].layout:'panel',panels:s.panels}
    delete s.panels;delete s.nets;delete s.profile
  }
  if(typeof s.title!=='string'||!s.title.trim()||!Array.isArray(s.modules)||!Array.isArray(s.connections))throw Error('Expected title, modules and connections')
  s.version=3
  s.drawing=typeof s.drawing==='string'?{type:s.drawing}:s.drawing??{type:'architecture'}
  if(!drawings.includes(s.drawing.type))throw Error('Invalid drawing type')
  s.layout=typeof s.layout==='string'?{type:s.layout}:s.layout??{type:s.canvas?'free':'grid'}
  if(!layoutTypes.includes(s.layout.type))throw Error('Invalid layout type')
  s.colorMode??='color'
  s.permission??='editable'
  if(!['color','grayscale','bw'].includes(s.colorMode))throw Error('Invalid colorMode')
  if(!['editable','readonly'].includes(s.permission))throw Error('Invalid permission')
  s.theme??='paper'
  if(!['paper','night','mono','academic','manual'].includes(s.theme)&&!object(s.theme))throw Error('S_VALUE Unknown theme')
  if(object(s.theme)){
    for(const [k,v] of Object.entries(s.theme)){
      const list=['ink','bg','muted','line'].includes(k)?[v]:v
      if(!['ink','bg','muted','line','compute','memory','bus','control','interface','external','group'].includes(k)
        ||!Array.isArray(list)||list.length!==(list===v?2:1)||list.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))throw Error('Invalid theme color '+k)
    }
  }
  s.quality??={}
  if(!object(s.quality))throw Error('Invalid quality')
  const q=s.quality
  for(const [k,v] of Object.entries(q)){
    if(k==='minGrayDelta'&&Number.isInteger(v)&&v>=0&&v<=255)continue
    if(k==='grayPolicy'&&['warn','error'].includes(v))continue
    if(['semantic','geometry','topology'].includes(k)&&v===true)continue
    if(['publication','browser','grayscale'].includes(k)&&typeof v==='boolean')continue
    if(['minFontPt','minStrokePt','printWidthPt','maxHeightPt'].includes(k)&&Number.isFinite(v)&&v>0)continue
    if(['maxCrossings','maxMainPathCrossings'].includes(k)&&Number.isSafeInteger(v)&&v>=0)continue
    throw Error('Invalid quality constraint '+k)
  }
  q.publication??=legacy
  if(s.printWidthPt!==undefined){q.printWidthPt??=s.printWidthPt;delete s.printWidthPt}
  if(s.visibility!==undefined&&(!object(s.visibility)||Object.entries(s.visibility).some(([key,value])=>
    !['wire','net','module','description','clock','heading','note','guide'].includes(key)||typeof value!=='boolean')))
    throw Error('Invalid layer visibility')
  s.export??=['html']
  if(!Array.isArray(s.export)||!s.export.length||new Set(s.export).size!==s.export.length||s.export.some(k=>!formats.includes(k)))throw Error('Invalid export list')
  if(s.editor?.enabled===false)s.export=[...new Set(s.export.map(k=>k==='html'?'readonly':k))]
  delete s.editor
  s.representation??={}
  if(!object(s.representation))throw Error('Invalid representation map')
  const known=new Set()
  const edgeIds=new Set()
  for(const e of s.connections){
    if(e.id!==undefined){
      if(typeof e.id!=='string'||!e.id||edgeIds.has(e.id))throw Error('Duplicate or invalid connection id '+e.id)
      edgeIds.add(e.id)
    }
  }
  function collect(ms){
    for(const m of ms){
      if(m.modules)collect(m.modules)
      if(m.representation){s.representation[m.id]??=m.representation;delete m.representation}
      known.add(m.id)
    }
  }
  collect([...s.modules,...s.instanceGroups||[]])
  for(const [id,r] of Object.entries(s.representation)){
    if(!known.has(id)||!object(r)||!['expanded','all','stack','ends','ellipsis','collapsed','array','array-detail'].includes(r.mode))
      throw Error('Invalid representation '+id)
  }
  return s
}

// Resolve references without writing placement, projection or edits into the source.
export function resolveDesign(s){
  const data=structuredClone(s)
  const {layout:l,representation,modules,connections}=data
  function bind(items){
    for(const m of items){
      if(Object.hasOwn(representation,m.id))m.representation=representation[m.id]
      if(m.modules)bind(m.modules)
    }
  }
  bind([...modules,...data.instanceGroups||[]])
  if(l.type==='panel'&&!l.panels&&!l.blocks)throw Error('Panel layout requires placements')
  if(l.panels&&(!Array.isArray(l.panels)||!l.panels.length||l.type!=='panel'&&!l.autoRoute&&!l.panelBacked&&!l.panels.some(p=>p.layout===l.type)))throw Error('Inconsistent layout')
  const panels=l.panels||(l.blocks||['timing','reduction'].includes(l.type)||l.lanes?[{...l,layout:l.type}]:[])
    const panelLeaves=[],hardwareGroups=[]
  function panelNodes(items,parent=null,depth=1){
    const members=[]
    for(const m of items){
      if(m.modules?.length){
        const group={id:m.id,label:m.label,parent,depth,kind:'hardware',members:[]}
        hardwareGroups.push(group)
        group.members=panelNodes(m.modules,m.id,depth+1)
        members.push(...group.members)
      }else{panelLeaves.push(m);members.push(m.id)}
    }
    return members
  }
  if(panels.length)panelNodes(modules)
  const useNested=panels.some(p=>[...p.blocks||[],...(p.lanes||[]).flatMap(l=>l.cells)].some(ref=>panelLeaves.some(m=>m.id===(typeof ref==='string'?ref:ref.id))&&!modules.some(m=>m.id===(typeof ref==='string'?ref:ref.id))))
  const base=useNested?panelLeaves:modules
  const byId=new Map(base.map(m=>[m.id,m])),assigned=new Set()
  function place(ref){
    const id=typeof ref==='string'?ref:ref.id
    if(assigned.has(id)||!byId.has(id))throw Error('Missing or repeated placement '+id)
    assigned.add(id)
    const m=byId.get(id)
    const r={...m,...m.box,...(typeof ref==='string'?{}:ref)}
    if(r.repeat>1&&!r.members)r.members=Array.from({length:r.repeat},(_,i)=>id+'['+i+']')
    const display=data.display?.[id]
    if(display&&r.members){
      r.representation={mode:display.mode}
      if(display.mode!=='array-detail')delete r.detail
      else if(r.detail&&display.target===r.detail.target)r.detail.target=display.target
      else throw Error('R009 Missing detail for '+display.target)
    }
    return r
  }
  for(const p of panels){
    if(p.blocks)p.blocks=p.blocks.map(place)
    for(const lane of p.lanes||[])lane.cells=lane.cells.map(place)
  }
  const free=base.filter(m=>!assigned.has(m.id))
  if(data.canvas&&l.type!=='free')throw Error('Canvas requires free layout')
  const automatic=!data.canvas&&l.type!=='free'
  if(!automatic&&!data.canvas)throw Error('Free layout requires canvas')
  let columns=l.columns??s.columns
  if(!columns&&l.type==='array')columns=Math.ceil(Math.sqrt(free.reduce((n,m)=>n+(m.repeat||m.members?.length||1),0)))
  if(!columns&&l.type==='pipeline')columns=free.length
  if(l.type==='bus')for(const n of free)if(n.type==='bus')n.full=true
  function displayGroups(items){
    if(panels.length)return items
    let result=items
    for(const g of l.groups||[]){
      function insert(siblings){
        if(g.members.every(id=>siblings.some(n=>n.id===id))){
          const children=g.members.map(id=>siblings.find(n=>n.id===id))
          return {found:true,items:[...siblings.filter(n=>!g.members.includes(n.id)),{id:g.id,label:g.label+' · Display',type:'group',modules:children}]}
        }
        for(const parent of siblings.filter(n=>n.modules)){
          const nested=insert(parent.modules)
          if(nested.found){parent.modules=nested.items;return {found:true,items:siblings}}
        }
        return {found:false,items:siblings}
      }
      const outcome=insert(result)
      if(!outcome.found)throw Error('Display group must belong to the same parent area '+g.id)
      result=outcome.items
    }
    return result
  }
  const graph={version:3,title:s.title,modules:displayGroups(free),connections:[],columns}
  if(!columns)delete graph.columns
  for(const k of ['viewId','instanceGroups','canvas','hierarchy'])if(data[k]!==undefined)graph[k]=data[k]
  if(!panels.length&&l.groups?.length)graph.hierarchy={...graph.hierarchy,displayGroups:l.groups.map(g=>g.id)}
  for(const k of ['edits','display'])if(data[k])graph[k]=Object.fromEntries(Object.entries(data[k]).filter(([id])=>!assigned.has(id)))
  const nets=[]
  for(const e of connections){
    if(typeof e.from==='string'&&typeof e.to==='string'&&e.from.includes('.')&&e.to.includes('.')&&
       !assigned.has(e.from.split('.')[0])&&!assigned.has(e.to.split('.')[0])&&!['broadcast','bundle','named'].includes(e.kind)){
      graph.connections.push(e)
    }else nets.push({...e,id:e.id??(String(e.from)+' → '+String(e.to))})
  }
    const panelGroups=panels.length?[...(useNested?hardwareGroups:[]),...(l.groups||[]).map(g=>({...g,kind:'display',depth:1,parent:null}))]:[]
  for(const g of panelGroups)if(!g.id||!Array.isArray(g.members)||!g.members.length||g.members.some(id=>!assigned.has(id)))throw Error('Invalid panel group '+g.id)
  if(new Set(panelGroups.map(g=>g.id)).size!==panelGroups.length||panelGroups.some(g=>g.kind==='display'&&byId.has(g.id)))throw Error('Duplicate panel group')
  return {graph,panels,nets,assigned,panelGroups}
}
