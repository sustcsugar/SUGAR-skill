export {svg} from './diagram.mjs'
import {textWidth} from '../layout/grid.mjs'
import {blockPaint,pathInk,palettes} from '../themes.mjs'
import {paintInstances} from '../representation/scene.mjs'
import {identity,localSize} from '../geometry/orientation.mjs'
import {drawSymbol} from './symbols.mjs'
import {textLayer} from './layers.mjs'
export function escapeText(s){
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
export function blockRenderer(p,width,observe=()=>{}){
  const text=(x,y,size,s,color=p.ink,weight=600,align='middle',limit=width-48,role='module')=>{
    observe({str:String(s),size,limit,role})
    return `<text data-layer="${textLayer(s,role)}" x="${x}" y="${y}" data-limit="${limit}" text-anchor="${align}" dominant-baseline="central" fill="${color}" font-size="${size}" font-weight="${weight}">${escapeText(s)}</text>`
  }
  const rect=(r,fill,stroke='none',radius=5)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
  function block(b){
    const matrix=b.matrix||identity
    const [a,down,c,d]=matrix
    if(a===1&&d===1)return rawBlock(b,text)
    const [w,h]=localSize(b),cx=b.x+b.w/2,cy=b.y+b.h/2
    const n={...b,x:-w/2,y:-h/2,w,h}
    // Preserve the baseline direction in screen space, including pin legends.
    function readable(x,y,size,s,color,weight,align,limit,role){
      const sx=a||-down,sy=d||c
      if(sx<0&&align==='start')align='end'
      return text(x,y,size,s,color,weight,align,limit,role).replace('<text ',
        `<text transform="translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})" `)
    }
    return `<g transform="matrix(${matrix.join(' ')} ${cx} ${cy})">${rawBlock(n,readable)}</g>`
  }
  function rawBlock(n,text){
    const [fill,border,ink]=blockPaint(n,p).colors
    if(n.symbol)return `<g data-id="${escapeText(n.id)}" data-symbol="${n.symbol}"><title>${escapeText(n.id+' · '+n.symbol)}</title>${drawSymbol(n,n.parent||n.type==='group'?{...p,[n.tint]:[fill,border],ink}:p,text,rect)}</g>`
    const cx=n.x+n.w/2,cy=n.y+n.h/2
    const group=n.type==='group',paper=p===palettes.paper
    const centered=group&&paper
    const size=centered&&textWidth(n.label,18)<=n.w-24?18:16
    return `<g data-id="${escapeText(n.id)}"><title>${escapeText(n.id+' · '+n.type)}</title>${rect(n,fill,border,paper?(group||n.type==='bus'?0:4):n.type==='bus'?2:6)}
    ${text(group&&!centered?n.x+20:cx,group?n.y+24:cy-(n.detail?10:0),size,n.label,ink,centered?700:650,group&&!centered?'start':'middle',n.w-24)}
    ${n.detail?text(cx,group?n.y+42:cy+14,12,n.detail,p.muted,500,'middle',n.w-16,'description'):''}</g>`
  }
  return {block,text,rect}
}
export function diagramParts(scene,p,icon=false,observe){
  const {width,height,title,blocks,wires}=scene
  const {block,text,rect}=blockRenderer(p,width,observe)
  const projections=new Map((scene.visuals||[]).map(v=>[v.id,v]))
  function visible(b){
    const v=projections.get(b.id)
    if(!v)return block(b)
    const [fill,stroke]=blockPaint(b,p).colors
    const cells=paintInstances(v,(r,kind)=>rect(r,kind==='memory'?p.control[0]:fill,kind==='memory'?p.control[1]:stroke,3))
    const labels=v.cells.map(c=>{
      const emphasis=p===palettes.paper&&c.hidden&&c.h>=26&&c.w>=28
      const roomy=p===palettes.paper&&c.h>=22&&textWidth(c.text,14)<=c.w-4
      const size=emphasis?21:scene.theme==='academic'||roomy?14:13
      return text(c.x+c.w/2,c.y+c.h/2,size,c.text,p.ink,emphasis?700:600,'middle',c.w-4)
    }).join('')
    return '<g data-id="'+escapeText(b.id)+'" data-mode="'+v.mode+'"><title>'+escapeText(b.members.join(', '))+'</title>'+
      (v.mode==='stack'||v.mode==='collapsed'?'':rect(b,p.bg,stroke))+cells+labels+'</g>'
  }
  function zoomed(d){
    const src=scene.physical.find(n=>n.id===d.target)
    const name=d.id+' / '+d.target+' · 1.5×'
    const m='translate('+d.x+' '+d.y+') scale('+d.scale+') translate('+(-src.x)+' '+(-src.y)+')'
    return '<g data-detail="'+escapeText(d.target)+'">'+text(d.x,d.y-22,14,name,p.ink,650,'start',width-72,'heading')+
      '<g transform="'+m+'">'+block(src).replace('data-id=', 'data-reference=')+'</g></g>'
  }
  const branch=e=>{
    const [[x,y],[a,b]]=e.points,len=Math.hypot(a-x,b-y)
    return `<path transform="translate(${x} ${y}) rotate(${Math.atan2(b-y,a-x)*180/Math.PI})" d="M0 0L9 -8V-4H${len-9}V-8L${len} 0L${len-9} 8V4H9V8Z" fill="${p.group[1]}" stroke="${p.line}" stroke-width="1.2"/>`
  }
  const marker=e=>pathInk(e,p)===p.line?'arrow':e.kind==='control'?'controlArrow':'dataArrow'
  const wire=e=>`<g data-wire="${escapeText(e.key)}"><title>${escapeText(e.key)}</title>
    <g data-layer="wire">${e.wide&&e.points.length===2?branch(e):`<polyline points="${e.points.join(' ')}" fill="none" stroke="${pathInk(e,p)}" stroke-width="${e.main&&p===palettes.paper?2.8:e.kind==='interface'?2.8:2}" stroke-linejoin="round"
      ${e.kind==='control'?'stroke-dasharray="6 4"':''} ${e.kind==='interface'?'marker-start="url(#'+marker(e)+')"':''} marker-end="url(#${marker(e)})"/>`}
    </g><g data-layer="net">${e.badge?rect(e.badge,p.bg)+text(e.badge.x+e.badge.w/2,e.badge.y+10,12,e.label,e.main&&p===palettes.paper?pathInk(e,p):p.muted,e.main&&p===palettes.paper?700:600,'middle',e.badge.w-4,'net'):''}</g></g>`
  if(icon){
    const b=blocks[0]
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.w+20}" height="${b.h+20}" viewBox="${b.x-10} ${b.y-10} ${b.w+20} ${b.h+20}" font-family="Segoe UI,Microsoft YaHei,Arial,sans-serif">${block(b)}</svg>`
  }
  return {
    heading:text(48,34,22,title,p.ink,700,'start',width-72,'heading'),
    blocks:blocks.filter(b=>b.slot||b.projected).map(visible).join(''),
    details:(scene.details||[]).filter(d=>d.scale).map(zoomed).join(''),
    wires:wires.map(wire).join('')
  }
}
