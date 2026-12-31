import {outputLevel} from '../render/appearance.mjs'
import {paletteFor,blockPaint,pathInk} from '../themes.mjs'

// Contrast on the grayscale conversion, not a claim about a specific printer.
function contrast(a,b){
  const lum=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4
  return +((lum(Math.max(a,b))+.05)/(lum(Math.min(a,b))+.05)).toFixed(2)
}
export function grayReview(scene,q={}){
  const p=paletteFor(scene.theme)
  const levels={},issues=[]
  const grayLevel=c=>outputLevel(c,scene.colorMode,p.bg)
  const limit=q.minGrayDelta??12,background=grayLevel(p.bg)
  const measure=(role,a,b,min)=>{
    const ratio=contrast(a,b)
    if(ratio<min)issues.push({code:'GRAY_CONTRAST',subject:role,value:ratio,min})
  }
  measure('ink / background',grayLevel(p.ink),background,4.5)
  if(scene.paths.length)measure('wire / background',grayLevel(p.line),background,3)
  for(const n of scene.blocks){
    const paint=n.tint?blockPaint(n,p):null
    const role=paint?.key||n.type||'base'
    if(Object.hasOwn(levels,role))continue
    const pair=scene.theme==='paper'&&!n.slot&&!n.symbol&&!n.projected?
      ({compute:['#e3f0fd','#304860'],memory:['#ddf4eb','#006b61'],control:['#fff2d9','#884814'],blend:['#eee8fc','#51418b'],base:['#f3f6fa','#304860']})[role]:null
    const [fill,border,ink=p.ink]=paint?.colors||pair||p[role]||p[role==='blend'?'bus':'group']
    const y=levels[role]=grayLevel(fill)
    measure(role+' / ink',grayLevel(ink),y,4.5)
    measure(role+' / border',grayLevel(border),y,3)
  }
  for(const ink of new Set(scene.paths.filter(e=>e.main).map(e=>pathInk(e.control?{...e,kind:'control'}:e,p))))
    measure('main / background',grayLevel(ink),background,3)
  const keys=Object.keys(levels)
  for(const [i,a] of keys.entries())for(const b of keys.slice(i+1)){
    const delta=Math.abs(levels[a]-levels[b])
    if(delta<limit)issues.push({code:'GRAY_FILL',subject:a+' / '+b,value:delta,min:limit})
  }
  return {levels,minGrayDelta:limit,issues,policy:q.grayPolicy??'warn',ok:!issues.length}
}
