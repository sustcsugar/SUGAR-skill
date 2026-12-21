const $=id=>document.getElementById(id)
const template='<!doctype html>\n'+document.documentElement.outerHTML
const {ir:initial,schema,contract,permission,viewState:loadedViewState}=JSON.parse($('payload').textContent)
const readonly=permission==='readonly'
let preview=false,report,proofWidth=0,pan
const layers=installLayers(document.querySelector('header nav')||document.querySelector('header'),initial.visibility)
let ir=structuredClone(initial),scene,editing=false,selected='',drag,scale=0,ratio=1,editAutoScale=0
let viewState=loadedViewState?structuredClone(loadedViewState):null
let savedWorkspace=loadedViewState?JSON.stringify(loadedViewState):null
const redoStack=[],undoStack=[],stage=$('stage'),main=stage.parentElement
function status(msg,bad=false){
  $('status').textContent=msg
  $('status').classList.toggle('bad',bad)
}
function size(){
  ratio=preview?targetWidth()*96/72/scene.width:scale||(editing&&editAutoScale)||Math.max(.05,Math.min((main.clientWidth-50)/scene.width,(main.clientHeight-50)/scene.height,1.6))
  const el=stage.firstElementChild
  el.style.width=scene.width*ratio+'px'
  el.style.height=scene.height*ratio+'px'
  for(const k of ['plus','minus','fit'])$(k).disabled=preview
  updateProof()
  $('zoom').title=ratio<1?'小字可能较难阅读，点击 ＋ 放大':'当前显示比例'
  $('zoom').textContent=Math.round(100*ratio)+'%'
}
function select(id){
  selected=id
  activeWire=''
  if(!readonly)overlay()
  const n=scene.blocks.find(b=>b.id===id)
  syncInstances(id)
  for(const item of $('branchTree').querySelectorAll('[data-focus]'))
    item.setAttribute('aria-pressed',item.dataset.focus===id)
  if(readonly||preview)return
  stage.querySelectorAll('[data-id]').forEach(g=>g.classList.toggle('active',g.dataset.id===id))
  $('selection').textContent=n?n.id:'拖动模块或选中后用方向键微调'
  $('span').hidden=!canFreeze()||n?.type!=='bus'||!!n.members
  $('span').value=n?.slot?.w||0
  $('rotation').value=n?.rotation||0
  $('mirror').value=n?.mirror||'none'
  $('name').value=n?.label||''
  $('tint').value=n?.tint||'compute'
  for(const k of ['apply','name','tint','rotation','mirror'])$(k).disabled=!n||!!n.members
  if(n)status(n.label+'  ·  '+(n.symbol||n.type)+'  ·  '+scene.wires.filter(w=>[w.from,w.to].some(s=>s.startsWith(id+'.'))).map(w=>w.key).join('   /   '))
}
function draw(next,record=true,viewCandidate=viewState){
  $("expandArea").hidden=true
  let acceptedView=viewCandidate
  if(viewCandidate&&!readonly){try{acceptedView=updateViewLayout(viewCandidate,next)}catch(error){status(error.message,true);return false}}
  if(!readonly&&next.permission==='readonly'){status('请用“导出只读页”创建只读副本',true);return false}
  if(readonly&&next!==initial)next={...initial,theme:next.theme,colorMode:next.colorMode,display:next.display,hierarchy:next.hierarchy}
  const result=compile(next,schema,contract)
  if(!result.ok){
    const err=result.errors[0]
    showExpansionHint(result.errors,next,viewCandidate)
    status('调整未应用 · '+err.code+' · '+err.subject,true)
    return false
  }
  const theme=next.theme||'paper',p=paletteFor(theme)
  const source=render(result.scene,p,true)
  const previous=stage.innerHTML
  stage.innerHTML=source
  const overflow=[...stage.querySelectorAll('text')].find(t=>t.getBBox().width>Number(t.dataset.limit)+.5)
  if(overflow&&scene){
    stage.innerHTML=previous
    status('文字超宽 · '+overflow.textContent,true)
    return false
  }
  if(record){redoStack.length=0;undoStack.push({ir,viewState});if(undoStack.length>100)undoStack.shift()}
  layers.apply(stage)
  ir=next;scene=result.scene;report=result;viewState=acceptedView
  const menu=$('layoutSelect')
  const activeLayout=viewState?.active||next.layout?.type||(next.canvas?'free':'grid')
  if(![...menu.options].some(option=>option.value===activeLayout))menu.add(new Option(activeLayout,activeLayout))
  menu.value=activeLayout
  syncNamedViews()
  syncSaveState()
  $('groups').hidden=editing||!scene.groups.length
  if(!scene.groups.length&&!editing)$('shelf').hidden=true
  $('colorMode').value=scene.colorMode
  $('quality').textContent=result.gray.ok?'质量检查':'灰度提醒 · '+result.gray.issues.length
  document.title=scene.title
  for(const [k,v] of Object.entries({ink:p.ink,bg:p.bg,muted:p.muted,rule:p.group[1],surface:p.group[0]}))document.body.style.setProperty('--'+k,v)
  $('theme').value=typeof theme==='object'?'custom':theme
    if(!readonly){
    for(const id of ['connect','kind','automatic','remove','ungroup','extend','groupMaker','tiles','search','category'])$(id).hidden=!canFreeze()
    $('openIR').hidden=!!viewState
    $('moveRegion').hidden=!viewState||ir.layout?.type!=='panel'
    $('defineGroup').hidden=!viewState
    $('resizeBlock').hidden=!viewState
    $('routePath').hidden=!viewState
  }
  syncHierarchy()
  syncInteractionControls()
  if(!readonly)$('redo').disabled=!redoStack.length
  if(!readonly)$('undo').disabled=!undoStack.length
  size()
  pending=null
  select(scene.blocks.some(b=>b.id===selected)?selected:'')
  if(editing)palette()
  status(scene.blocks.length+' 个可见块   ·   '+scene.connections.length+' 条逻辑连接   ·   '+result.crossings+' 处交叉   ·   '+(overflow?'文字超宽 '+overflow.textContent:'几何检查通过'),!!overflow)
  for(const k of ['save','snapshot','raster','vector','json','pdf','print'])if($(k))$(k).disabled=!!overflow
  return true
}
function change(patch){
  if(!selected)return
  const next=structuredClone(ir)
  next.edits??={}
  next.edits[selected]={...next.edits[selected],...patch}
  draw(next)
}
function move(dx,dy){
  const branch=scene.hierarchy?.find(g=>g.id===selected&&g.members)
  if(viewState&&branch){
    const next=structuredClone(ir);next.edits??={}
    for(const id of branch.members){const patch=next.edits[id]??={};patch.dx=(patch.dx||0)+dx;patch.dy=(patch.dy||0)+dy}
    return draw(next)
  }
  const group=scene.groups.find(g=>g.id===selected)
  if(group&&canFreeze()){
    const next=structuredClone(ir)
    next.edits??={}
    for(const id of group.members){
      const patch=next.edits[id]??={}
      patch.dx=(patch.dx||0)+dx;patch.dy=(patch.dy||0)+dy
    }
    return draw(next)
  }
  const current=ir.edits?.[selected]
  change({dx:(current?.dx||0)+dx,dy:(current?.dy||0)+dy})
}
$('edit').onclick=()=>{
  if(readonly)return
  if(preview)toggleProof()
  editing=!editing
  editAutoScale=0
  $('groups').hidden=editing||!scene.groups.length
  $('shelf').classList.toggle('browsing',!editing)
  $('tools').hidden=$('shelf').hidden=!editing
  connecting=false;pending=null;palette()
  $('edit').textContent=editing?'完成编辑':'编辑布局'
  $('edit').setAttribute('aria-pressed',editing)
  stage.classList.toggle('editing',editing)
  select('');size();if(editing&&!scale)editAutoScale=ratio
}
stage.onpointerdown=e=>{
  if(e.target.closest('[data-branch]'))return
  if(editing&&editPointer(e))return
  const g=e.target.closest('[data-id]')
  select(g?.dataset.id||'')
  if(!editing&&!g&&e.button===0){
    pan={x:e.clientX,y:e.clientY,left:main.scrollLeft,top:main.scrollTop}
    stage.setPointerCapture(e.pointerId)
    stage.classList.add('panning')
  }
  if(!editing||!g)return
  e.preventDefault()
  stage.setPointerCapture(e.pointerId)
  drag={g,x:e.clientX,y:e.clientY,dx:0,dy:0}
}
stage.onpointermove=e=>{
  if(pan){main.scrollTo(pan.left+pan.x-e.clientX,pan.top+pan.y-e.clientY);return}
  if(bend){previewBend(e);return}
  if(!drag)return
  drag.dx=Math.round((e.clientX-drag.x)/ratio)
  drag.dy=Math.round((e.clientY-drag.y)/ratio)
  const b=scene.blocks.find(n=>n.id===selected)
  const [x,y]=vector(inverse(b.matrix||identity),drag.dx,drag.dy)
  drag.g.setAttribute('transform','translate('+x+' '+y+')')
}
stage.onpointercancel=()=>{pan=null;stage.classList.remove("panning");if(bend){bend=null;overlay()}drag?.g.removeAttribute('transform');drag=null}
stage.onpointerup=e=>{
  if(pan){stage.onpointercancel();return}
  if(bend){finishBend(e);return}
  if(!drag)return
  const {dx,dy}=drag
  stage.onpointercancel()
  if(dx||dy)move(dx,dy)
}
document.onkeydown=e=>{
  if(editing&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
    if(e.key==='Delete')return removeSelected()
    if(e.key==='Escape'){connecting=false;pending=null;select('');return}
  }
  if(!editing||!selected||drag||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(d){e.preventDefault();move(...d.map(x=>x*(e.shiftKey?8:1)))}
}
function orientSelected(){
  if(!selected)return
  const before=scene.blocks.find(b=>b.id===selected)
  const rotation=Number($('rotation').value),mirror=$('mirror').value
  const next=ir.canvas&&canFreeze()?freeze():structuredClone(ir)
  if(ir.canvas&&canFreeze()){
    const mod=allNodes(next.modules).find(m=>m.id===selected)
    const box=mod.box
    if(rotation%180!==before.rotation%180){
      const delta=(before.rotation%180?box.h-box.w:box.w-box.h)/2
      box.x=Math.max(12,box.x+delta)
      box.y=Math.max(before.parent?46:52,box.y-delta)
      if(!before.parent){
        next.canvas.width=Math.max(next.canvas.width,box.x+box.h+32)
        next.canvas.height=Math.max(next.canvas.height,box.y+box.w+32)
      }
    }
    Object.assign(mod,{rotation,mirror})
  }else{
    next.edits??={}
    next.edits[selected]={...next.edits[selected],rotation,mirror}
  }
  if(!draw(next)){
    $('rotation').value=before.rotation
    $('mirror').value=before.mirror
  }
}
$('rotation').onchange=$('mirror').onchange=orientSelected
$('apply').onclick=()=>{
  const patch={label:$('name').value.trim(),tint:$('tint').value}
  if(!$('span').hidden){
    const next=freeze(),bus=allNodes(next.modules).find(n=>n.id===selected)
    bus.box.w=Number($('span').value)
    next.canvas.width=Math.max(next.canvas.width,bus.box.x+bus.box.w+48)
    next.edits[selected]=patch
    commit(next,selected)
  }else change(patch)
}
function historyStep(from,to){
  if(!from.length)return
  const previous=from.pop()
  to.push({ir,viewState})
  if(!draw(previous.ir,false,previous.viewState)){from.push(previous);to.pop()}
}
$('undo').onclick=()=>historyStep(undoStack,redoStack)
$('redo').onclick=()=>historyStep(redoStack,undoStack)
$('reset').onclick=()=>viewState?namedAction(state=>organizeViewLayout(state,null,true)):draw(structuredClone(initial))
$('theme').onchange=e=>{
  if(!draw({...ir,theme:e.target.value}))e.target.value=typeof ir.theme==='object'?'custom':ir.theme
}
$('colorMode').onchange=e=>{if(!draw({...ir,colorMode:e.target.value}))e.target.value=scene.colorMode}
$('groups').onclick=()=>{$('shelf').hidden=!$('shelf').hidden;size()}
$('plus').onclick=()=>{scale=Math.min(5,ratio*1.2);size()}
$('minus').onclick=()=>{scale=Math.max(.05,ratio/1.2);size()}
$('fit').onclick=()=>{scale=0;size()}
window.onresize=size
function download(ext,data,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}))
  a.download='architecture.'+ext
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// Capture the accepted design and its visible layers together. Zoom, selection,
// handles and drag previews are deliberately absent from the exported SVG.
function snapshot(access=permission){
  if(drag||bend||pending){
    status('请先完成当前拖动或连线，再导出',true)
    return
  }
  const next=design({...ir,permission:readonly?'readonly':access,export:['html'],
    visibility:{...layers.state},quality:{...ir.quality,printWidthPt:preview?targetWidth():scene.print}})
  if(next.hierarchy)next.hierarchy.viewport={scale,left:main.scrollLeft,top:main.scrollTop}
  const result=compile(next,schema,contract)
  if(!result.ok){
    const err=result.errors[0]

    status('当前版宽未通过检查 · '+err.code+' · '+err.subject+'，请调整版宽或退出预览',true)
    return
  }
  return {ir:next,svg:render(result.scene),width:result.scene.width,height:result.scene.height}
}
const exportMenu=$('exportMenu')
function positionMenu(menu,trigger){
  if(!menu.matches(':popover-open'))return
  const button=trigger.getBoundingClientRect()
  const below=innerHeight-button.bottom-14,above=button.top-14
  const up=below<menu.scrollHeight+2&&above>below
  menu.style.maxHeight=Math.max(40,up?above:below)+'px'
  menu.style.left=Math.max(8,Math.min(innerWidth-8,button.right)-menu.offsetWidth)+'px'
  menu.style.top=(up?button.top-menu.offsetHeight-6:button.bottom+6)+'px'
}
for(const [menu,trigger] of [[exportMenu,$('exportButton')],[viewMenu,$('viewMenuButton')]]){
  const position=()=>positionMenu(menu,trigger)
  menu.addEventListener('beforetoggle',()=>{menu.style.top=''})
  menu.addEventListener('toggle',position)
  window.addEventListener('resize',position)
}
$('viewMenuButton').onclick=event=>{
  event.preventDefault()
  if(viewMenu.matches(':popover-open'))viewMenu.hidePopover()
  else{
    viewMenu.showPopover()
    positionMenu(viewMenu,$('viewMenuButton'))
  }
}
function closeViewMenu(){if(viewMenu.matches(':popover-open'))viewMenu.hidePopover()}
function onExport(id,action,access){
  $(id).onclick=()=>{
    exportMenu.hidePopover()
    const data=snapshot(access)
    if(data)action(data)
  }
}
onExport('vector',data=>download('svg',data.svg,'image/svg+xml'))
onExport('json',data=>download('json',JSON.stringify(data.ir,null,2),'application/json'))
onExport('save',savePage)
onExport('snapshot',savePage,'readonly')
function savePage({ir}){
  if(viewState)viewState=updateViewLayout(viewState,ir)
  const data=JSON.stringify({ir,schema,contract,permission:ir.permission,viewState}).replaceAll('<','\\u003c')
  download('html',template.replace($('payload').textContent,()=>data),'text/html')
  if(viewState&&ir.permission!=='readonly'){savedWorkspace=JSON.stringify(viewState);syncSaveState()}
}
onExport('raster',async data=>{
  const img=new Image(),canvas=document.createElement('canvas')
  img.src=URL.createObjectURL(new Blob([data.svg],{type:'image/svg+xml'}))
  try{
    await img.decode()
    canvas.width=data.width*2;canvas.height=data.height*2
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    canvas.toBlob(blob=>blob?download('png',blob):status('图片过大，请导出 SVG',true))
  }catch{status('PNG 导出失败，请导出 SVG',true)}
  finally{URL.revokeObjectURL(img.src)}
})
function printPage(data){
  $('printSheet').innerHTML=data.svg
  window.print()
}
onExport('pdf',printPage)
onExport('print',printPage)
window.addEventListener('beforeprint',()=>{
  if(!$('printSheet').firstChild)$('printSheet').innerHTML=render({...scene,visibility:layers.state})
})
window.addEventListener('afterprint',()=>$('printSheet').replaceChildren())
$('openIR').onclick=()=>{
  $('sourceIR').value=JSON.stringify({...ir,visibility:layers.state},null,2)
  $('irError').textContent=''
  $('sourceDialog').showModal()
}
$('closeIR').onclick=()=>$('sourceDialog').close()
$('applyIR').onclick=()=>{
  try{
    const next=design(JSON.parse($('sourceIR').value))
    if(draw(next)){layers.restore(next.visibility);$('sourceDialog').close()}
    else $('irError').textContent=$('status').textContent
  }catch(e){$('irError').textContent=e.message}
}
function targetWidth(){return proofWidth||scene.print}
function updateProof(){
  const w=preview?targetWidth():scene.print,h=w*scene.height/scene.width
  const font=report.minFontPt*w/scene.print,stroke=report.minStrokePt*w/scene.print
  const q=report.quality
  $('paperWidth').value=(w*25.4/72).toFixed(2)
  $('pageSize').textContent='@page{margin:0;size:'+w+'pt '+h+'pt}'
  document.body.style.setProperty('--pageWidth',w+'pt')
  const risks=[]
  if(font<(q.minFontPt??8))risks.push('字号不足')
  if(stroke<(q.minStrokePt??.5))risks.push('线宽不足')
  if(h>(q.maxHeightPt??650))risks.push('高度超限')
  const msg='最小字号 '+font.toFixed(2)+' pt · 线宽 '+stroke.toFixed(2)+' pt · '+(risks.join('、')||'尺寸通过')
  $('proofInfo').textContent=msg
  $('proofInfo').classList.toggle('bad',!!risks.length)
}
function toggleProof(){
  if(editing)$('edit').click()
  stage.querySelectorAll('.active').forEach(n=>n.classList.remove('active'))
  preview=!preview
  $('proof').hidden=!preview
  $('proofToggle').textContent=preview?'退出预览':'印刷预览'
  $('proofToggle').setAttribute('aria-pressed',preview)
  document.body.classList.toggle('preview',preview)
  $('shelf').hidden=true
  select('')
  size()
}
$('proofToggle').onclick=toggleProof
$('paperPreset').onchange=e=>{
  const mm=Number(e.target.value)
  if(mm<0)return $('paperWidth').focus()
  proofWidth=mm*72/25.4
  size()
}
$('paperWidth').onchange=e=>{
  const mm=Number(e.target.value)
  if(mm<10||mm>1000)return updateProof()
  $('paperPreset').value='-1'
  proofWidth=mm*72/25.4
  size()
}

$('quality').onclick=()=>{
  const g=report.gray
  const rows=['整图 · '+$('paperWidth').value+' mm · '+report.crossings+' 处交叉',$('proofInfo').textContent,
    '灰度值（0 黑，255 白）',Object.entries(g.levels).map(([k,v])=>k+' '+v).join('   '),
    ...g.issues.map(i=>(i.code==='GRAY_FILL'?'填充灰度差':'对比度')+' · '+i.subject+' · '+i.value+' < '+i.min),
    g.ok?'灰度配色检查通过':'建议拉开明度差，补充标签或不同线型。',
    '检查基于主题色。纯黑白输出会移除填充色差，请复核标签与线型。']
  $('checks').textContent=rows.join('\n')
  $('qualityDialog').showModal()
}
function toggleBranch(id){
  if(!viewInteractionEnabled(viewState,"hierarchy"))return
  const n=scene.hierarchy.find(b=>b.id===id)
  if(!n||drag||pending||bend)return
  const expanded={...ir.hierarchy.expanded,[id]:!n.open}
  const locate=()=>stage.querySelector('[data-id="'+CSS.escape(id)+'"]')?.getBoundingClientRect()
  const before=locate()
  if(commit({...ir,hierarchy:{...ir.hierarchy,expanded}},id)&&before){
    const after=locate()
    if(after)main.scrollBy(after.x-before.x,after.y-before.y)
  }
}
function branchTree(){
  const q=$('branchSearch').value.trim().toLowerCase(),list=$('branchTree')
  list.replaceChildren()
  const tree=scene.hierarchy||[]
  for(const n of tree){
    if(q&&!(n.label+' '+n.id).toLowerCase().includes(q))continue
    const row=document.createElement('div'),toggle=document.createElement('button'),focus=document.createElement('button')
    row.style.margin='6px 0 0 '+(n.depth-1)*14+'px'
    toggle.textContent=n.open?'−':'+'
    toggle.setAttribute('aria-expanded',n.open)
    focus.textContent=n.label+' · '+n.count+(n.kind==='display'?' · 展示':n.kind==='hardware'?' · 硬件':'')
    focus.dataset.focus=n.id
    focus.setAttribute('aria-pressed',selected===n.id)
    focus.title=n.id
    toggle.disabled=!viewInteractionEnabled(viewState,"hierarchy");toggle.onclick=()=>toggleBranch(n.id)
    focus.onclick=()=>{
      if(!viewInteractionEnabled(viewState,"hierarchy"))return
      const expanded={...ir.hierarchy.expanded}
      for(let p=n.parent;p;p=tree.find(b=>b.id===p)?.parent)expanded[p]=true
      if(!scene.blocks.some(b=>b.id===n.id)&&!commit({...ir,hierarchy:{...ir.hierarchy,expanded}},n.id))return
      select(n.id)
      $('branchPanel').hidePopover()
      stage.querySelector('[data-id="'+CSS.escape(n.id)+'"]')?.scrollIntoView({block:'center',inline:'center'})
    }
    row.append(toggle,focus);list.append(row)
  }
}
function syncHierarchy(){
  const tree=scene.hierarchy||[]
  if(!tree.length&&$('branchPanel').matches(':popover-open'))$('branchPanel').hidePopover()
  $('branches').hidden=!tree.length
  if(!tree.length)return
  const depth=$('depth'),max=Math.max(...tree.map(n=>n.depth))+1
  depth.replaceChildren(new Option('显示层级',''))
  for(let i=1;i<=max;i++)depth.add(new Option(i===1?'全部折叠':i===max?'全部展开':'展开至 L'+i,i))
  for(const n of tree){
    const g=stage.querySelector('[data-id="'+CSS.escape(n.id)+'"]'),b=scene.blocks.find(v=>v.id===n.id)
    if(!g||!b)continue
    const icon=document.createElementNS(g.namespaceURI,'text')
    icon.setAttribute('x',b.x+b.w-21);icon.setAttribute('y',b.y+23)
    icon.setAttribute('fill','currentColor');icon.style.cssText='cursor:pointer;pointer-events:all;font-weight:bold'
    icon.dataset.branch=n.id;icon.textContent=n.open?'⊟':'⊞'
    g.append(icon)
  }
  branchTree()
}
stage.addEventListener('click',e=>{
  const id=e.target.closest('[data-branch]')?.dataset.branch
  if(id&&e.detail<2)toggleBranch(id)
})
$('branchSearch').oninput=branchTree
$('depth').onchange=e=>{
  if(viewInteractionEnabled(viewState,'hierarchy')&&e.target.value&&!commit({...ir,hierarchy:{initialDepth:Number(e.target.value)}}))syncHierarchy()
}
$('branchReset').onclick=()=>viewInteractionEnabled(viewState,'hierarchy')&&commit({...ir,hierarchy:viewState?.layouts[viewState.active]?.baseline?.hierarchy??initial.hierarchy??{}})
$('access').textContent=readonly?'只读':''
const instanceShelf=$('shelf')
instanceShelf.classList.add('browsing')
for(const child of [...instanceShelf.children]){
  if(child.id==='instancePanel')continue
  if(readonly)child.remove()
}
if(readonly){
  for(const id of ['edit','tools','sourceDialog','json','ungroup','snapshot'])$(id).remove()
  $('save').textContent='保存只读副本'
  initGroupControls()
}else initEditor()
draw(ir,false)
if(scene&&ir.hierarchy?.viewport){
  const view=ir.hierarchy.viewport
  scale=view.scale||0
  size()
  main.scrollTo(view.left||0,view.top||0)
}
if(!readonly&&!ir.modules.length&&scene.auto)$('edit').click()

$('layoutSelect').onchange=e=>{
  if(readonly)return
  const old=viewState
  try{
    const current=viewState?updateViewLayout(viewState,ir):createViewState(ir)
    const candidate=layoutCandidate(current,e.target.value)
    if(candidate&&!confirm(candidate.reason+'：'+(candidate.regions?candidate.regions.map(r=>r.label+' ['+r.members.join(', ')+']').join('；'):candidate.order.join(' → ')))){e.target.value=old?.active||'';return}
    let next=candidate?confirmViewLayout(current,candidate):switchViewLayout(current,e.target.value)
    let fallback=false
    if(!compile(next.ir,schema,contract).ok){
      const alternative=fallbackPanelLayout(current,e.target.value)
      if(alternative&&compile(alternative.ir,schema,contract).ok&&confirm('自动布线未通过，使用基于已确认路径的备选排布？')){next=alternative;fallback=true}
    }
    if(!draw(next.ir,true,next.state))e.target.value=old?.active||'';else if(fallback)status('已应用备选排布，原始网络保持完整')
  }catch(error){status(error.message,true);e.target.value=old?.active||''}
}
if(readonly)$('layoutSelect').disabled=true

function syncNamedViews(){
  const list=$('viewSelect')
  const names=viewState?[viewState.name,...Object.keys(viewState.views||{})]:['Overview']
  list.replaceChildren(...names.map(name=>new Option(name,name)))
  list.value=viewState?.name||'Overview'
  list.disabled=readonly
  $('viewMenuButton').textContent='视图 · '+list.value
  $('deleteView').disabled=readonly||names.length===1
}
function namedAction(action){
  if(readonly)return
  try{
    const current=viewState?updateViewLayout(viewState,ir):createViewState(ir)
    let result=action(current)
    if(result&&result.state.name!==current.name&&!Object.hasOwn(current.views||{},result.state.name)&&!compile(result.ir,schema,contract).ok){
      const alternative=fallbackPanelLayout(current,result.state.active)
      if(alternative&&compile(alternative.ir,schema,contract).ok&&confirm('自动布线未通过，使用基于已确认路径的备选排布？')){
        result={ir:alternative.ir,state:{...result.state,layouts:{...result.state.layouts,[result.state.active]:alternative.state.layouts[alternative.state.active]}}}
      }
    }
    if(result&&!draw(result.ir,true,result.state))syncNamedViews()
  }catch(error){status(error.message,true);syncNamedViews()}
}
function viewAction(action){closeViewMenu();namedAction(action)}
$('viewSelect').onchange=e=>viewAction(state=>selectNamedView(state,e.target.value))
$('newView').onclick=()=>viewAction(state=>{const name=prompt('新建视图名称');return name?createNamedView(state,name):null})
$('copyView').onclick=()=>viewAction(state=>{const name=prompt('复制视图名称');return name?createNamedView(state,name,true):null})
$('deleteView').onclick=()=>viewAction(state=>removeNamedView(state,state.name))
if(readonly)for(const id of ['newView','copyView','deleteView'])$(id).disabled=true


function workspaceDirty(){return !!viewState&&JSON.stringify(viewState)!==savedWorkspace}
function syncSaveState(){
  const el=$('saveState')
  el.hidden=!viewState||readonly
  el.textContent=workspaceDirty()?'未保存':'已保存'
}
window.addEventListener('beforeunload',event=>{
  if(!readonly&&workspaceDirty()){event.preventDefault();event.returnValue=''}
})


function syncInteractionControls(){
  for(const [id,kind] of [['allowHierarchy','hierarchy'],['allowInstances','instances']]){
    $(id).checked=viewInteractionEnabled(viewState,kind)
    $(id).disabled=readonly
  }
  const hierarchy=viewInteractionEnabled(viewState,'hierarchy')
  $('depth').disabled=!hierarchy
  $('branchReset').disabled=!hierarchy
  const instances=viewInteractionEnabled(viewState,'instances')
  for(const id of ['instanceMode','instanceTarget','toggleGroup'])$(id).disabled=!instances
}
for(const [id,kind] of [['allowHierarchy','hierarchy'],['allowInstances','instances']]){
  $(id).onchange=e=>{
    const current=viewState||createViewState(ir)
    draw(ir,true,setViewInteraction(current,kind,e.target.checked))
    syncInteractionControls()
  }
}


if(!readonly)$('organizeRegion').onclick=()=>namedAction(state=>{
  const group=scene.hierarchy?.find(g=>g.id===selected)
  const instance=scene.groups.find(g=>g.id===selected)
  if(!selected){status('请先选择区域或模块',true);return null}
  return organizeViewLayout(state,group?.members||instance?.members||[selected])
})
if(!readonly)$('organizeLayout').onclick=()=>namedAction(state=>organizeViewLayout(state))
if(!readonly)$('resetLayout').onclick=()=>namedAction(state=>organizeViewLayout(state,null,true))


if($('moveRegion'))$('moveRegion').onclick=()=>namedAction(state=>{
  if(!selected){status('请先选择模块',true);return null}
  const panels=ir.layout.panels||[]
  const answer=prompt('选择目标分区序号：'+panels.map((p,i)=>(i+1)+' '+(p.heading||p.layout)).join('；'))
  return answer?assignPanelMember(state,selected,Number(answer)-1):null
})
if($('resizeBlock'))$('resizeBlock').onclick=()=>{
  const node=scene.blocks.find(b=>b.id===selected)
  if(!node||node.panelGroup){status('请选择普通模块',true);return}
  const answer=prompt('输入宽度、高度，以逗号分隔',node.w+','+node.h)
  if(!answer)return
  const [w,h]=answer.split(',').map(Number)
  if(!Number.isFinite(w)||!Number.isFinite(h)||w<40||h<25){status('无效尺寸',true);return}
  change({w,h})
}
if($('routePath'))$('routePath').onclick=()=>{
  const id=prompt('选择真实连接 ID：'+ir.connections.map(e=>e.id||e.from+' → '+e.to).join('、'))
  if(!id)return
  const next=structuredClone(ir),edge=next.connections.find(e=>e.id===id||e.from+' → '+e.to===id)
  if(!edge){status('连接不存在',true);return}
  const panel=ir.layout?.type==='panel'
  const answer=prompt(panel?'输入正交途经点数组，例如 [[120,80],[120,140]]；留空恢复自动路径':'输入途经点 JSON，例如 {"x":120,"y":80}；留空恢复自动路径',edge.via?JSON.stringify(edge.via):'')
  if(answer===null)return
  try{if(answer)edge.via=JSON.parse(answer);else delete edge.via;draw(next)}catch(error){status('无效途经点 '+error.message,true)}
}

$('expandArea').onclick=()=>namedAction(state=>{
  const answer=prompt('扩大当前画布宽度、高度，以逗号分隔','120,120')
  if(!answer)return null
  const [dx,dy]=answer.split(',').map(Number)
  return expandViewArea(state,dx,dy)
})
$('expandArea').disabled=readonly

$('importLegacy').disabled=readonly
$('importLegacy').onclick=()=>{closeViewMenu();$('legacyFile').click()}
$('legacyFile').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    const text=await file.text()
    let payload
    if(file.name.toLowerCase().endsWith('.html')){
      const doc=new DOMParser().parseFromString(text,'text/html')
      const encoded=doc.getElementById('payload')?.textContent
      if(!encoded)throw Error('旧 HTML 没有可解析的设计数据')
      payload=JSON.parse(encoded)
    }else payload=JSON.parse(text)
    const result=migrateLegacyView(payload.ir||payload)
    if(workspaceDirty()&&!confirm('当前配置尚未保存，是否导入新设计？'))return
    if(draw(result.ir,true,result.state))status('已导入图稿，保留原布局')
  }catch(error){status('导入失败 · '+error.message,true)}
  finally{e.target.value=''}
}




if($('defineGroup'))$('defineGroup').onclick=()=>namedAction(state=>{
  const id=prompt('展示分组 ID，例如 video_group')
  if(!id)return null
  const label=prompt('展示分组名称',id)
  if(!label)return null
  const entries=prompt('模块 ID，以逗号分隔',selected||'')
  if(!entries)return null
  return defineDisplayGroup(state,id,label,entries.split(',').map(x=>x.trim()).filter(Boolean))
})

function showExpansionHint(errors,next,candidate){
  const sameLayout=(next.layout?.type||"grid")===(ir.layout?.type||"grid")&&(!viewState||candidate?.name===viewState.name)
  const canExpand=ir.layout?.type==='panel'||ir.layout?.panels?.length||ir.canvas
  const spaceCodes=new Set(['G_BOUNDS','G_BOUNDARY','R_BOUNDS','T_BOUNDS','R_NO_PATH'])
  $('expandArea').hidden=readonly||!sameLayout||!canExpand||!errors.some(error=>spaceCodes.has(error.code))
}
