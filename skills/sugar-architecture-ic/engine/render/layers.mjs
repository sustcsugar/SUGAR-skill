export function textLayer(value,fallback='description'){
  if(/\bT[1-9]\d*\b|\bcycles?\b|时钟周期/i.test(String(value)))return 'clock'
  if(fallback==='note'&&/^\([a-z]\)\s/i.test(value))return 'heading'
  return fallback
}
export function installLayers(host,saved={}){
  const names={wire:'Basic Wires',net:'Connection Labels',module:'Module Names',description:'Descriptions',clock:'Clock Cycles',heading:'Titles and Panels',note:'Notes',guide:'Magnification Leaders'}
  const menu=document.createElement('details')
  menu.style.cssText='position:relative;z-index:20;font-size:13px;white-space:nowrap'
  menu.innerHTML='<summary style="cursor:pointer">Layers</summary><div style="position:fixed;max-height:calc(100dvh - 16px);overflow:auto;padding:12px;background:white;color:#142942;border:1px solid #a6b4c1;border-radius:6px;box-shadow:0 4px 20px #0002;max-width:calc(100vw - 16px);box-sizing:border-box;white-space:normal;width:max-content"></div>'
  host.append(menu)
  const panel=menu.lastElementChild
  function place(){
    if(!menu.open)return
    const rect=menu.getBoundingClientRect()
    const left=Math.max(8,Math.min(rect.left,innerWidth-panel.offsetWidth-8))
    const top=Math.max(8,Math.min(rect.bottom+6,innerHeight-panel.offsetHeight-8))
    panel.style.left=left+'px'
    panel.style.top=top+'px'
  }
  menu.addEventListener('toggle',place)
  window.addEventListener('resize',place)
  host.closest('header')?.addEventListener('scroll',place)
  const state={}
  function apply(root){
    for(const el of root.querySelectorAll('[data-layer]')){
      if(state[el.dataset.layer]===false)el.setAttribute('display','none')
      else el.removeAttribute('display')
    }
  }
  for(const [key,name] of Object.entries(names)){
    const item=document.createElement('label')
    item.style.cssText='display:flex;align-items:center;gap:8px;padding:4px;color:#142942'
    const input=document.createElement('input')
    input.type='checkbox'
    input.style.cssText='width:16px;height:16px'
    input.dataset.toggle=key
    input.checked=state[key]=saved[key]!==false
    input.onchange=()=>{state[key]=input.checked;apply(document)}
    item.append(input,name)
    menu.lastElementChild.append(item)
  }
  apply(document)
  function restore(visibility={}){
    for(const input of menu.querySelectorAll('[data-toggle]')){
      const key=input.dataset.toggle
      state[key]=input.checked=visibility[key]!==false
    }
    apply(document)
  }
  return {apply,state,restore}
}
