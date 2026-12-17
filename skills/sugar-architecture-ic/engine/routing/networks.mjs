import {endpoint} from '../render/components.mjs'
import {route} from './orthogonal.mjs'
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1]
const networkPositive=n=>Number.isInteger(n)&&n>0
function port(n,side,off=0){
  const {x,y,w,h}=n
  if(!['L','R','T','B'].includes(side)||Math.abs(off)>=(['L','R'].includes(side)?h:w)/2)throw Error('Invalid port on '+n.id)
  if(side==='L'||side==='R')return [side==='L'?x:x+w,y+h/2+off]
  return [x+w/2+off,side==='T'?y:y+h]
}
export function clean(points){
  return points.filter((p,i)=>!i||!eq(p,points[i-1]))
}
export function routeDesign(ports,edges,{width,resolve,path,label,dots,nets,texts,componentTexts,fail}){
  if(ports)route(ports.view,ports.frame)
  for(const e of edges){
    if(!e.id||nets.some(n=>n.id===e.id))throw Error('Duplicate or missing net '+e.id)
    const kind=e.kind||'data'
    if(!['data','control','broadcast','bundle','interface','named'].includes(kind))throw Error('Unknown network '+kind)
    const sources=[].concat(e.from),targets=[].concat(e.to)
    const count=Math.max(sources.length,targets.length)
    if(!count||new Set(targets).size!==targets.length||new Set(sources).size!==sources.length)throw Error('Duplicate or empty endpoints '+e.id)
    if(kind==='broadcast'&&sources.length!==1||count>1&&!['broadcast','bundle','interface','named'].includes(kind))throw Error('Invalid fanout '+e.id)
    if(sources.length!==targets.length&&Math.min(sources.length,targets.length)!==1)throw Error('Lane count '+e.id)
    const fields=e.fields||[]
    if(fields.some(f=>!networkPositive(f.bits)||!f.name)||new Set(fields.map(f=>f.name)).size!==fields.length)throw Error('Invalid fields '+e.id)
    const bits=fields.length?fields.reduce((a,f)=>a+f.bits,0):e.bits
    if((bits!==undefined&&!networkPositive(bits))||e.bits!==undefined&&bits!==e.bits)throw Error('Width mismatch '+e.id)
    if(['broadcast','bundle'].includes(kind)&&!bits)throw Error('Missing lane width '+e.id)
    const lanes=Array.from({length:count},(_,i)=>[sources[i%sources.length],targets[i%targets.length]])
    const owner=name=>resolve(name.split('.')[0])
    const src=[...new Set(sources.map(owner))],dst=[...new Set(targets.map(owner))]
    const net={id:e.id,kind,lanes,fields,bits,totalBits:bits?bits*(kind==='broadcast'?1:count):null}
    nets.push(net)
    if(src.length===1&&dst.length===1&&src[0]===dst[0]){
      if(!e.internal)throw Error('Self connection '+e.id)
      net.folded=true;continue
    }
    if(kind==='named'){
      if(!e.tag||![...texts,...componentTexts].some(t=>t.str.includes(e.tag)))fail('N_REFERENCE',e.id)
      net.tag=e.tag;continue
    }
    const [sideA='R',sideB='L',u=0,v=0]=e.ports||[]
    const driver=endpoint(src[0],sideA,u,e.fromPin??sources[0].split('.')[1],'out')
    const sinks=dst.map((n,i)=>endpoint(n,sideB,v,e.toPin??targets[i].split('.')[1],'in'))
    for(const sink of sinks){
      if(new Set([driver?.width,sink?.width,bits].filter(Boolean)).size>1)throw Error('P_WIDTH '+e.id)
      if(driver?.protocol&&sink?.protocol&&driver.protocol!==sink.protocol)throw Error('P_PROTOCOL '+e.id)
    }
    const a=driver?.side||sideA,b=sinks[0]?.side||sideB
    if(driver)net.fromPin=driver.id
    if(sinks[0])net.toPin=sinks[0].id
    const target=(n,i)=>sinks[i]?.at||port(n,sideB,v)
    const opts={control:kind==='control'||e.control,both:kind==='interface',main:!!e.main,wide:kind==='bundle'||kind==='interface'}
    const start=driver?.at||port(src[0],a,u),end=target(dst[0],0)
    if(src.length>1||dst.length>1){
      if(kind!=='broadcast'||a!=='R'||dst.some((_,i)=>(sinks[i]?.side||sideB)!=='L'))throw Error('Unfolded fanout requires R→L broadcast '+e.id)
      const taps=dst.map(target),x=e.trunk??(start[0]+Math.min(...taps.map(t=>t[0])))/2
      if(x<=start[0]||taps.some(t=>t[0]<=x))throw Error('Invalid trunk '+e.id)
      const ys=[start[1],...taps.map(t=>t[1])]
      path(e.id,[start,[x,start[1]]],{...opts,plain:true})
      if(Math.min(...ys)!==Math.max(...ys))path(e.id,[[x,Math.min(...ys)],[x,Math.max(...ys)]],{...opts,plain:true})
      for(const y of new Set(ys))dots.push([x,y])
      for(const t of taps)path(e.id,[[x,t[1]],t],opts)
    }else{
      let via=e.via
      if(!via){
        const horiz=s=>'LR'.includes(s)
        if(start[0]===end[0]||start[1]===end[1])via=[]
        else if(horiz(a)!==horiz(b))via=[horiz(a)?[end[0],start[1]]:[start[0],end[1]]]
        else if(horiz(a)){const x=e.channel??(start[0]+end[0])/2;via=[[x,start[1]],[x,end[1]]]}
        else{const y=e.channel??(start[1]+end[1])/2;via=[[start[0],y],[end[0],y]]}
      }
      const pts=clean([start,...via,end])
      const outward=(p,q,side)=>({L:p[0]-q[0],R:q[0]-p[0],B:q[1]-p[1],T:p[1]-q[1]})[side]
      if(pts.length<2||outward(start,pts[1],a)<=0||outward(end,pts.at(-2),b)<=0)fail('R_DIRECTION',e.id)
      path(e.id,pts,opts)
    }
    if(e.caption){
      const str=e.caption.replaceAll('{count}',count).replaceAll('{bits}',bits).replaceAll('{total}',net.totalBits)
      label(...e.at,str,9,'ink',false,e.align||'middle',width,null,'net')
    }
  }
}
