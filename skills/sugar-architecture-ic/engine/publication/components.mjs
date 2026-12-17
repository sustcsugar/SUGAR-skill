import {readFileSync} from 'node:fs'
import {library} from '../model/library.mjs'
import {orientation,localSize} from '../geometry/orientation.mjs'
import {anchors} from '../layout/grid.mjs'
import {blockRenderer} from '../render/svg.mjs'

const paper=JSON.parse(readFileSync(new URL('../../themes/paper.json',import.meta.url),'utf8'))

export function component(input,fail){
  const {id,symbol,rotation=0,mirror='none'}=input
  if(!Object.hasOwn(library,symbol))throw Error('Unknown component '+symbol)
  const {type,pins=[]}=library[symbol]
  if(input.type&&input.type!==type&&!(input.type==='group'&&['sm','pe'].includes(symbol)))throw Error('M_SYMBOL_TYPE '+id)
  if(input.representation||input.lines?.length>1)throw Error('Use a standalone symbol with at most one description: '+id)
  if(![0,90,180,270,360].includes(rotation)||!['none','horizontal','vertical'].includes(mirror))throw Error('Invalid orientation '+id)
  const n={...input,type:input.type||type,matrix:orientation(rotation,mirror)}
  const [w,h]=localSize(n)
  if(w<120||h<(pins.length?(n.lines?.length?132:104):n.lines?.length?64:42))fail('G_SIZE',id)
  const ports=new Map(pins.map(p=>[p.id,{...p,node:n}]))
  anchors({ports,edges:[]})
  n.pins=[...ports.values()].map(({id,side,direction,at})=>({id,side:side[0].toUpperCase(),direction,at}))
  return n
}

export function componentSVG(n,observe){
  const {block}=blockRenderer(paper,n.w,observe)
  return block({...n,tint:n.type,detail:n.lines?.[0]})
}

export function endpoint(n,side,offset,pin,direction){
  if(!n.pins?.length){
    if(pin!=null)throw Error('No fixed pins on '+n.id)
    return null
  }
  const matches=n.pins.filter(p=>(pin!=null?p.id===pin:p.side===side)&&p.direction===direction)
  if(offset!==0||matches.length!==1)throw Error('Specify a valid '+direction+' pin on '+n.id)
  return matches[0]
}
