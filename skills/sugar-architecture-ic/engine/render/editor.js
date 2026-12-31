function syncInstances(id){
  const list=$('instanceList'),groups=scene.groups
  $('instancePanel').hidden=!groups.length
  if(!groups.length)return
  const g=groups.find(g=>g.id===id||g.members.includes(id))||groups.find(g=>g.id===list.value)||groups[0]
  list.replaceChildren(...groups.map(a=>new Option(a.label+' ×'+a.members.length+' · '+a.id,a.id)))
  list.value=g.id
  const mode=canonical(g.mode)==='array'&&scene.details.some(d=>d.id===g.id)?'array-detail':canonical(g.mode)
  $('instanceMode').value=mode
  $('instanceMode').querySelector('[value=ellipsis]').disabled=g.members.length<3
  $('instanceTarget').replaceChildren(...g.members.map(a=>new Option(a,a)))
  $('instanceTarget').value=g.target||g.members[0]
  $('instanceTarget').hidden=mode!=='array-detail'
  $('toggleGroup').textContent=mode==='expanded'?'Collapse':'Expand All Instances'
  const lanes=scene.connections.filter(c=>c.source===g.id||c.target===g.id||[c.source,c.target].some(k=>g.members.includes(k)))
  $('instanceInfo').textContent=g.members.length+' instances · '+lanes.length+' logical connections'
  $('instanceInfo').title=g.members.join(', ')+'\n'+lanes.map(l=>l.id).join('\n')
}
function displayGroup(mode){
  if(!viewInteractionEnabled(viewState,"instances"))return
  const id=$('instanceList').value
  const g=scene.groups.find(g=>g.id===id)
  if(!g)return
  const next=structuredClone(ir),target=$('instanceTarget').value
  next.display={...ir.display,[id]:{mode,target}}
  if(mode==='expanded')next.display[id].fold=g.mode
  if(!commit(next,mode==='expanded'?target:id))syncInstances(id)
}
function toggleInstances(){
  if(!viewInteractionEnabled(viewState,"instances"))return
  const id=$('instanceList').value
  const g=scene.groups.find(g=>g.id===id)
  if(!g)return
  const base=g.representation?.mode||'collapsed'
  const fold=ir.display?.[id]?.fold||(canonical(base)==='expanded'?'stack':base)
  displayGroup(canonical(g.mode)==='expanded'?fold:'expanded')
}
function connectionIndex(next){
  return next.connections.findIndex(e=>e.from+' → '+e.to===activeWire)
}
function projectedWire(w){
  return scene.connections.some(c=>c.id===(w.id??w.key)&&(c.source!==c.from.split('.')[0]||c.target!==c.to.split('.')[0]))
}
let connecting=false,pending=null,activeWire='',bend=null

// Materialize repeated instances and wildcard edges before a topology edit.
// Coordinates in a group are relative to its frame.
function canFreeze(){
  if(viewState)return false
  if(scene.hierarchy?.some(n=>!n.open))return false
  return scene.auto&&scene.paths.every(p=>p.auto)&&!scene.blocks.some(b=>!b.slot&&!b.projected)
}
function freeze(){
  const model=normalize(resolveDesign(design(ir)).graph,schema)
  const frames=new Map((scene.physical||scene.blocks).map(b=>[b.id,b]))
  function instance(n){
    const raw={...n},b=frames.get(n.id)
    for(const key of ['parent','edit','children','repeat'])delete raw[key]
    if(!raw.ports)delete raw.ports
    raw.box={...b.slot}
    if(n.children)raw.modules=n.children.map(instance)
    return raw
  }
  const next={...ir,representation:{},layout:{type:'free'},canvas:scene.frame||{width:scene.width,height:scene.height},instanceGroups:model.groups,modules:model.roots.map(instance),
    connections:[...model.edges.map(({src,dst,key,...e})=>({...e,from:src.key,to:dst.key})),...resolveDesign(design(ir)).nets],edits:{}}
  for(const b of frames.values())if(b.tint!==b.type)next.edits[b.id]={tint:b.tint}
  return structuredClone(next)
}
function allNodes(list){
  return list.flatMap(n=>[n,...allNodes(n.modules||[])])
}
function commit(next,id=''){
  if(!draw(next))return false
  connecting=false;pending=null;select(id)
  return true
}
function point(e){
  const box=stage.firstElementChild.getBoundingClientRect()
  return {x:Math.round((e.clientX-box.left)/ratio),y:Math.round((e.clientY-box.top)/ratio)}
}
function insert(k,at){
  if(!editing||!Object.hasOwn(library,k))return
  const {type,pins}=library[k],next=freeze()
  let i=1
  while(allNodes(next.modules).some(b=>b.id===k+'_'+i)||next.instanceGroups.some(g=>g.id===k+'_'+i))i++
  const id=k+'_'+i,label=k.toUpperCase()
  const w=type==='bus'?Math.max(260,scene.width-96):Math.max(148,textWidth(label,16)+80)
  const h=type==='bus'?52:pins?104:80
  let x=at?Math.max(16,Math.round(at.x-w/2)):48
  let y=at?Math.max(64,Math.round(at.y-h/2)):Math.max(76,...(scene.physical||scene.blocks).map(b=>b.y+b.h+64))
  if(type==='bus')x=48
  next.modules.push({id,type,symbol:k,label,box:{x,y,w,h}})
  next.canvas.width=Math.max(next.canvas.width,x+w+48)
  next.canvas.height=Math.max(next.canvas.height,y+h+48)
  if(commit(next,id)&&!at)stage.querySelector('.active')?.scrollIntoView({block:'nearest'})
}
function palette(){
  if(!editing||!canFreeze())return
  groupingChoices()
  const term=$('search').value.trim().toLowerCase(),group=$('category').value
  const tiles=$('tiles')
  tiles.replaceChildren()
  for(const [symbol,def] of Object.entries(library)){
    if(group&&def.group!==group||![symbol,def.name,def.group,def.keywords].join(' ').toLowerCase().includes(term))continue
    const b=document.createElement('button')
    b.dataset.component=symbol
    b.title=def.name+' · '+symbol.toUpperCase()
    b.draggable=true
    const block={symbol,type:def.type,tint:def.type,id:'preview',label:symbol.toUpperCase(),
      x:0,y:0,w:Math.max(150,textWidth(symbol.toUpperCase(),16)+76),h:def.pins?104:def.type==='bus'?52:80}
    b.innerHTML=svg({blocks:[block]},paletteFor(ir.theme),true)+escapeText(def.name)
    b.ondragstart=e=>e.dataTransfer.setData('text/plain',symbol)
    b.onclick=()=>insert(symbol)
    tiles.append(b)
  }
}
function removeSelected(){
  if(!canFreeze()||!editing||(!activeWire&&!selected))return
  const next=freeze()
  if(activeWire){
    const index=connectionIndex(next)
    if(index<0)return
    next.connections.splice(index,1)
  }
  else{
    if(scene.groups.some(g=>g.id===selected))return status('Expand first, then select a real instance to delete',true)
    const removed=new Set()
    function prune(nodes){
      return nodes.filter(n=>{
        if(n.id===selected){
          for(const m of allNodes([n]))removed.add(m.id)
          return false
        }
        if(n.modules){
          n.modules=prune(n.modules)
          if(!n.modules.length){delete n.modules;n.type='compute'}
        }
        return true
      })
    }
    next.modules=prune(next.modules)
    next.connections=next.connections.filter(e=>![e.from,e.to].some(k=>removed.has(k.split('.')[0])))
    for(const id of removed)delete next.edits[id]
    next.instanceGroups=next.instanceGroups.filter(g=>{
      if(!g.members.some(id=>removed.has(id)))return true
      if(next.display)delete next.display[g.id]
      g.members=g.members.filter(id=>!removed.has(id))
      if(g.members.length<2)return false
      if(removed.has(g.target))g.target=g.members[0]
      g.representation={mode:'expanded'}
      return true
    })
  }
  commit(next)
}
function wirePin(pin){
  const first=!pending,kind=$('kind').value
  if(!first&&pending.key===pin.key){pending=null;overlay();return}
  if(kind==='interface'&&pin.direction!=='io'||pin.direction===(first?'in':'out')){
    status('Port directions do not match; check line type and endpoints',true);return
  }
  if(first){pending=pin;overlay();status(pin.key+' → Select target port');return}
  const next=freeze()
  function endpoint(p){
    if(p.add){
      const [id,name]=p.key.split('.')
      const mod=allNodes(next.modules).find(n=>n.id===id)
      mod.ports??=[]
      mod.ports.push({id:name,side:p.localSide,direction:'io'})
    }
    return p.key
  }
  next.connections.push({from:endpoint(pending),to:endpoint(pin),kind})
  commit(next)
}
function overlay(){
  if(!canFreeze())return
  $('connect').setAttribute('aria-pressed',connecting)
  $('remove').disabled=!activeWire&&!selected
  $('automatic').disabled=!activeWire||scene.wires.some(w=>w.key===activeWire&&projectedWire(w))
  stage.querySelector('#handles')?.remove()
  if(!editing)return
  const ns='http://www.w3.org/2000/svg'
  const layer=document.createElementNS(ns,'g')
  layer.id='handles'
  stage.firstElementChild.append(layer)
  function add(tag,attrs,title){
    const el=document.createElementNS(ns,tag)
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
    if(title){
      const t=document.createElementNS(ns,'title')
      t.textContent=title;el.append(t)
    }
    layer.append(el)
    return el
  }
  for(const w of scene.wires){
    add('polyline',{'data-hit':w.key,points:w.points.join(' '),class:w.key===activeWire?'chosen':''},w.key)
    if(w.key!==activeWire||projectedWire(w))continue
    const s=segments(w.points).sort((a,b)=>b.w+b.h-a.w-a.h)[0]
    const {x,y}=w.via||{x:s.x+s.w/2,y:s.y+s.h/2}
    add('circle',{'data-bend':'',cx:x,cy:y,r:8,fill:'#2763d7',stroke:'white','stroke-width':2},'Drag to set waypoint')
  }
  if(!connecting)return
  const used=new Set(scene.wires.flatMap(w=>[w.from,w.to]))
  const pins=scene.ports.filter(p=>!used.has(p.key))
  for(const b of scene.blocks){
    if(b.members||library[b.symbol]?.pins)continue
    for(const side of ['left','right','top','bottom']){
      const localSide=mapSide(inverse(b.matrix),side)
      const onSide=scene.ports.filter(p=>p.key.startsWith(b.id+'.')&&p.side===side)
      if(onSide.some(p=>!used.has(p.key))||b.type==='bus'&&['left','right'].includes(localSide)&&onSide.length)continue
      let i=1
      while(scene.ports.some(p=>p.key===b.id+'.port_'+side+i))i++
      const at=[b.x+b.w*(side==='left'?0:side==='right'?1:.5),b.y+b.h*(side==='top'?0:side==='bottom'?1:.5)]
      pins.push({key:b.id+'.port_'+side+i,side,localSide,at,direction:'io',add:true})
    }
  }
  pins.forEach(p=>{
    const el=add('circle',{'data-pin':p.key,'data-side':p.side,cx:p.at[0],cy:p.at[1],r:6,
      fill:pending?.key===p.key?'#ed8738':p.direction==='in'?'#11987e':'#285fd1',stroke:'white','stroke-width':1.5},
      p.key+' · '+p.direction+(p.add?' · New port':''))
    el.pin=p
  })
}
function editPointer(e){
  const target=e.target
  if(target.pin){wirePin(target.pin);return true}
  if(target.hasAttribute('data-bend')){
    bend=target;stage.setPointerCapture(e.pointerId);e.preventDefault();return true
  }
  const hit=target.closest('[data-hit],[data-wire]')
  if(hit){
    connecting=false;pending=null;select('')
    activeWire=hit.dataset.hit||hit.dataset.wire
    overlay();status(activeWire+(projectedWire({key:activeWire})?' · Expand instances to adjust real paths':' · Drag blue points to edit the path, or restore automatic routing'))
    return true
  }
  if(connecting){status('Select a circular port; Esc exits wiring');return true}
  return false
}
function previewBend(e){
  const p=point(e)
  bend.setAttribute('cx',p.x);bend.setAttribute('cy',p.y)
}
function setBend(via){
  const next=freeze(),index=connectionIndex(next)
  if(index<0)return
  if(via)next.connections[index].via=via
  else delete next.connections[index].via
  const key=activeWire
  draw(next)
  activeWire=key;overlay()
}
function finishBend(e){bend=null;setBend(point(e))}
function groupingChoices(){
  const used=new Set(scene.groups.flatMap(g=>g.members))
  const choices=$('groupChoices')
  choices.replaceChildren()
  for(const n of scene.physical||scene.blocks){
    if(n.type==='group'||used.has(n.id))continue
    const input=document.createElement('input'),label=document.createElement('label')
    input.type='checkbox';input.value=n.id;input.style.width='auto'
    label.style.display='block'
    label.append(input,document.createTextNode(' '+n.id))
    choices.append(label)
  }
}
function makeGroup(){
  const members=[...$('groupChoices').querySelectorAll(':checked')].map(el=>el.value)
  if(members.length<2)return status('Select at least two instances of the same type',true)
  const next=freeze(),nodes=allNodes(next.modules)
  let i=1
  while([...nodes,...next.instanceGroups].some(n=>n.id==='group_'+i))i++
  const id='group_'+i,label=$('groupLabel').value.trim()||nodes.find(n=>n.id===members[0]).label
  next.instanceGroups.push({id,label,members,representation:{mode:'stack'}})
  if(commit(next,id)){$('groupMaker').open=false;$('groupLabel').value=''}
}
function initEditor(){
  $('makeGroup').onclick=makeGroup
  $('ungroup').onclick=()=>{
    const id=$('instanceList').value
    const next=freeze()
    next.instanceGroups=next.instanceGroups.filter(g=>g.id!==id)
    if(next.display)delete next.display[id]
    commit(next)
  }
  initGroupControls()
}
function initGroupControls(){
  $('instanceList').onchange=()=>syncInstances($('instanceList').value)
  $('instanceMode').onchange=()=>displayGroup($('instanceMode').value)
  $('instanceTarget').onchange=()=>displayGroup('array-detail')
  $('toggleGroup').onclick=toggleInstances
  stage.ondblclick=e=>{
    const id=e.target.closest('[data-id]')?.dataset.id
    if(scene.hierarchy?.some(n=>n.id===id))return toggleBranch(id)
    if(scene.groups.some(g=>g.id===id||g.members.includes(id))){syncInstances(id);toggleInstances()}
  }
  if(readonly)return
  for(const group of new Set(Object.values(library).map(d=>d.group)))$('category').add(new Option(group,group))
  $('search').oninput=$('category').onchange=palette
  stage.ondragover=e=>{if(editing)e.preventDefault()}
  stage.ondrop=e=>{e.preventDefault();if(canFreeze())insert(e.dataTransfer.getData('text/plain'),point(e))}
  $('remove').onclick=removeSelected
  $('automatic').onclick=()=>setBend(null)
  $('connect').onclick=()=>{
    connecting=!connecting;pending=null;select('')
    status(connecting?'Click an output then an input port; blue is output or bidirectional, green is input':'Wiring exited')
  }
  $('kind').onchange=()=>{pending=null;overlay()}
  $('extend').onclick=()=>{
    const next=freeze()
    next.canvas.width+=320;next.canvas.height+=240
    commit(next)
  }
  $('blank').onclick=()=>commit(design({title:'Hardware Architecture Diagram',version:3,theme:ir.theme,colorMode:ir.colorMode,permission:ir.permission,canvas:{width:1080,height:680},modules:[],connections:[]}))
}
