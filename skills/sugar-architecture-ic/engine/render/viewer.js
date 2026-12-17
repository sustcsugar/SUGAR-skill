const $=id=>document.getElementById(id)
const template='<!doctype html>\n'+document.documentElement.outerHTML
const {ir:initial,schema,contract}=JSON.parse($('payload').textContent)
const layers=installLayers(document.querySelector('header nav')||document.querySelector('header'),JSON.parse($('payload').textContent).visibility)
let ir=structuredClone(initial),scene,editing=false,selected='',drag,scale=0,ratio=1,markup
const undoStack=[],stage=$('stage'),main=stage.parentElement
function status(msg,bad=false){
  $('status').textContent=msg
  $('status').classList.toggle('bad',bad)
}
function size(){
  ratio=scale||Math.max(.05,Math.min((main.clientWidth-50)/scene.width,(main.clientHeight-50)/scene.height,1.6))
  const el=stage.firstElementChild
  el.style.width=scene.width*ratio+'px'
  el.style.height=scene.height*ratio+'px'
  $('zoom').title=ratio<1?'小字可能较难阅读，点击 ＋ 放大':'当前显示比例'
  $('zoom').textContent=Math.round(100*ratio)+'%'
}
function select(id){
  selected=id
  activeWire=''
  overlay()
  const n=scene.blocks.find(b=>b.id===id)
  stage.querySelectorAll('[data-id]').forEach(g=>g.classList.toggle('active',g.dataset.id===id))
  $('selection').textContent=n?n.id:'拖动模块或选中后用方向键微调'
  syncInstances(id)
  $('span').hidden=!canFreeze()||n?.type!=='bus'||!!n.members
  $('span').value=n?.slot?.w||0
  $('rotation').value=n?.rotation||0
  $('mirror').value=n?.mirror||'none'
  $('name').value=n?.label||''
  $('tint').value=n?.tint||'compute'
  for(const k of ['apply','name','tint','rotation','mirror'])$(k).disabled=!n||!!n.members
  if(n)status(n.label+'  ·  '+(n.symbol||n.type)+'  ·  '+scene.wires.filter(w=>[w.from,w.to].some(s=>s.startsWith(id+'.'))).map(w=>w.key).join('   /   '))
}
function draw(next,record=true){
  const result=compile(next,schema,contract)
  if(!result.ok){
    const err=result.errors[0]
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
  if(record){undoStack.push(ir);if(undoStack.length>100)undoStack.shift()}
  layers.apply(stage)
  ir=next;scene=result.scene;markup=source
  document.title=scene.title
  for(const [k,v] of Object.entries({ink:p.ink,bg:p.bg,muted:p.muted,rule:p.group[1],surface:p.group[0]}))document.body.style.setProperty('--'+k,v)
  $('theme').value=typeof theme==='object'?'custom':theme
  for(const id of ['connect','kind','automatic','remove','ungroup','extend','groupMaker','tiles','search','category'])$(id).hidden=!canFreeze()
  $('undo').disabled=!undoStack.length
  size()
  pending=null
  select(scene.blocks.some(b=>b.id===selected)?selected:'')
  if(editing)palette()
  status(scene.blocks.length+' 个可见块   ·   '+scene.connections.length+' 条逻辑连接   ·   '+result.crossings+' 处交叉   ·   '+(overflow?'文字超宽 '+overflow.textContent:'几何检查通过'),!!overflow)
  for(const k of ['save','raster','vector'])$(k).disabled=!!overflow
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
  editing=!editing
  $('tools').hidden=$('shelf').hidden=!editing
  connecting=false;pending=null;palette()
  $('edit').textContent=editing?'完成编辑':'编辑布局'
  $('edit').setAttribute('aria-pressed',editing)
  stage.classList.toggle('editing',editing)
  select('');size()
}
stage.onpointerdown=e=>{
  if(editing&&editPointer(e))return
  const g=e.target.closest('[data-id]')
  select(g?.dataset.id||'')
  if(!editing||!g)return
  e.preventDefault()
  stage.setPointerCapture(e.pointerId)
  drag={g,x:e.clientX,y:e.clientY,dx:0,dy:0}
}
stage.onpointermove=e=>{
  if(bend){previewBend(e);return}
  if(!drag)return
  drag.dx=Math.round((e.clientX-drag.x)/ratio)
  drag.dy=Math.round((e.clientY-drag.y)/ratio)
  const b=scene.blocks.find(n=>n.id===selected)
  const [x,y]=vector(inverse(b.matrix||identity),drag.dx,drag.dy)
  drag.g.setAttribute('transform','translate('+x+' '+y+')')
}
stage.onpointercancel=()=>{if(bend){bend=null;overlay()}drag?.g.removeAttribute('transform');drag=null}
stage.onpointerup=e=>{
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
$('undo').onclick=()=>{if(undoStack.length)draw(undoStack.pop(),false)}
$('reset').onclick=()=>draw(structuredClone(initial))
$('theme').onchange=e=>draw({...ir,theme:e.target.value})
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
$('vector').onclick=()=>download('svg',layers.exportSvg(markup),'image/svg+xml')
$('json').onclick=()=>download('json',JSON.stringify(ir,null,2),'application/json')
$('save').onclick=()=>{
  const data=JSON.stringify({ir,schema,contract,visibility:layers.state}).replaceAll('<','\\u003c')
  download('html',template.replace($('payload').textContent,()=>data),'text/html')
}
$('raster').onclick=async()=>{
  const img=new Image(),canvas=document.createElement('canvas')
  img.src=URL.createObjectURL(new Blob([layers.exportSvg(markup)],{type:'image/svg+xml'}))
  try{
    await img.decode()
    canvas.width=scene.width*2;canvas.height=scene.height*2
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    canvas.toBlob(blob=>blob?download('png',blob):status('图片过大，请导出 SVG',true))
  }catch{status('PNG 导出失败，请导出 SVG',true)}
  finally{URL.revokeObjectURL(img.src)}
}
$('openIR').onclick=()=>{
  $('sourceIR').value=JSON.stringify(ir,null,2)
  $('irError').textContent=''
  $('sourceDialog').showModal()
}
$('closeIR').onclick=()=>$('sourceDialog').close()
$('applyIR').onclick=()=>{
  try{
    if(draw(design(JSON.parse($('sourceIR').value))))$('sourceDialog').close()
    else $('irError').textContent=$('status').textContent
  }catch(e){$('irError').textContent=e.message}
}
initEditor()
draw(ir,false)
if(!ir.modules.length)$('edit').click()
