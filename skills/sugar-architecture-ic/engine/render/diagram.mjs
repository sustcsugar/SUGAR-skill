import {paintOutput,academicStyle} from './appearance.mjs'
import {escapeText,diagramParts} from './svg.mjs'
import {componentSVG} from '../render/components.mjs'
import {paletteFor,pathInk} from '../themes.mjs'
import {paintInstances} from '../representation/scene.mjs'
const defaults={ink:'#142942',line:'#304860',muted:'#435770',white:'#ffffff',
  base:'#f3f6fa',control:'#fff2d9',compute:'#e3f0fd',memory:'#ddf4eb',blend:'#eee8fc',
  accent:'#006b61',purple:'#51418b',warm:'#884814',rule:'#92a2b3'}
const styles={base:'line',control:'warm',memory:'accent',blend:'purple',compute:'line'}
export function svg(s,p,icon=false){
  return icon?diagramParts(s,p,true):render(s,p)
}
export function render(s,p=paletteFor(s.theme),interactive=false){
  const raw=composeSVG(s,p,interactive)
  const markup=paintOutput(s.theme==='academic'?academicStyle(raw):raw,s.colorMode,p.bg)
  if(interactive||!s.visibility)return markup
  return markup.replace(/ data-layer="([a-z]+)"/g,(attr,key)=>s.visibility[key]===false?attr+' display="none"':attr)
}
function composeSVG(s,p,interactive){
  const parts=s.auto?diagramParts(s,p):null
  const colors=s.theme==='paper'||!s.theme?defaults:{...defaults,white:p.bg,ink:p.ink,line:p.line,muted:p.muted,
    base:p.group[0],compute:p.compute[0],memory:p.memory[0],control:p.control[0],accent:p.memory[1],
    warm:p.control[1],blend:p.bus[0],purple:p.bus[1],rule:p.group[1]}
  const marker=(id,ink)=>`<marker id="${id}" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${ink}"/></marker>`
  const markers=[marker('arrow',p.line)]
  for(const kind of ['control','data']){
    const edge=s.wires?.find(e=>e.main&&(e.kind==='control'?'control':'data')===kind)
    if(edge&&pathInk(edge,p)!==p.line)markers.push(marker(kind+'Arrow',pathInk(edge,p)))
  }
  const panelBlocks=s.blocks.filter(n=>!n.slot&&!n.projected)
  const ids=new Set(panelBlocks.map(n=>n.id))
  const item=(n,body)=>interactive?'<g data-id="'+escapeText(n.id)+'">'+body+'</g>':body

  const {width:w,height:h}=s
  const color=k=>{if(!Object.hasOwn(colors,k))throw Error('Unknown color '+k);return colors[k]}
  const rect=(b,fill,stroke,r=2)=>`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${r}" fill="${color(fill)}" stroke="${stroke==='none'?'none':color(stroke)}" stroke-width=".85"/>`
  const arrow=(a,b,ink)=>`<path fill="${ink}" d="M0 0L-5 -2.35V2.35Z" transform="translate(${b.join(' ')}) rotate(${Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI})"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.print}pt" height="${s.print*h/w}pt" viewBox="0 0 ${w} ${h}" font-family="${parts?'Segoe UI,Microsoft YaHei,Arial,sans-serif':'Arial, Helvetica, sans-serif'}"><title>${escapeText(s.title)}</title>
<rect width="100%" height="100%" fill="${p.bg==='#ffffff'?'white':p.bg}"/>${parts?`<defs>${markers.join('')}</defs>${parts.heading}${parts.blocks}${parts.details}${parts.wires}` : ''}
${s.decor.map(d=>rect(d,d.fill,d.stroke,d.r)).join('\n')}
${panelBlocks.filter(n=>n.representation?.mode!=='stack').map(n=>n.symbol?'<g font-family="Segoe UI,Microsoft YaHei,Arial,sans-serif">'+componentSVG(n,undefined,p)+'</g>':item(n,rect(n,n.type||'base',styles[n.type]||'line',2))).join('\n')}
${(s.visuals||[]).filter(v=>ids.has(v.id)).map(v=>item(v,paintInstances(v,rect))).join('')}
${(s.guides||[]).map(g=>`<polyline data-layer="guide" points="${g.join(' ')}" fill="none" stroke="${colors.muted}" stroke-width="0.85" stroke-dasharray="2 2"/>`).join('')}
${s.paths.filter(path=>!path.auto).map(({id,points,control,both,wide,plain,main})=>{
  const ink=main&&s.theme==='paper'?pathInk({main,kind:control?'control':'data'},p):colors.line
  return `<g data-layer="wire" data-net="${escapeText(id)}"><polyline points="${points.join(' ')}" stroke="${ink}" fill="none" stroke-width="${wide?1.65:1}" ${control?'stroke-dasharray="3 2"':''}/>${plain?'':arrow(points.at(-2),points.at(-1),ink)}${both?arrow(points[1],points[0],ink):''}</g>`}).join('\n')}
${s.dots.map(([x,y])=>`<circle data-layer="wire" cx="${x}" cy="${y}" r="2.1" fill="${colors.line}"/>`).join('')}
${s.texts.map(t=>`<text ${interactive&&t.owner?'data-id="'+escapeText(t.owner)+'" ':''}data-layer="${escapeText(t.layer)}" x="${t.x}" y="${t.y}" text-anchor="${t.align}" dominant-baseline="central" font-size="${t.size}" font-weight="${t.bold?700:400}" fill="${color(t.color)}">${t.suffix?escapeText(t.str.slice(0,-t.suffix.length))+'<tspan data-layer="clock">'+escapeText(t.suffix)+'</tspan>':escapeText(t.str)}</text>`).join('\n')}
</svg>`
}
