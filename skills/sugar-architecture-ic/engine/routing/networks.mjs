import {endpoint} from '../render/components.mjs'
import {route} from './orthogonal.mjs'
import {segments,overlap,conflict} from '../geometry/segments.mjs'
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
function mazePanelRoutes(model,width,height){
  const occupied=[]
  const boxes=model.nodes
  function segmentCost(a,b){
    const [line]=segments([a,b])
    if(!line||line.w+line.h<.01||boxes.some(n=>overlap(line,n)))return Infinity
    let score=line.w+line.h
    for(const other of occupied){
      const hit=conflict(line,other)
      if(hit==='parallel'||hit==='touch')return Infinity
      if(hit==='cross')score+=180
    }
    return score
  }
  function search(e){
    const stub=p=>p.at.map((x,i)=>x+18*p.dir[i])
    const a=stub(e.src),b=stub(e.dst)
    const valid=([x,y])=>x>=10&&x<=width-10&&y>=48&&y<=height-10
    if(!valid(a)||!valid(b)||!Number.isFinite(segmentCost(e.src.at,a))||!Number.isFinite(segmentCost(b,e.dst.at)))return null
    const xs=new Set([a[0],b[0],10,width-10]),ys=new Set([a[1],b[1],48,height-10])
    for(const n of boxes){
      xs.add(n.x-22);xs.add(n.x-10);xs.add(n.x+n.w+10);xs.add(n.x+n.w+22)
      ys.add(n.y-22);ys.add(n.y-10);ys.add(n.y+n.h+10);ys.add(n.y+n.h+22)
    }
    for(const l of occupied){
      xs.add(l.x-12);xs.add(l.x+l.w+12);ys.add(l.y-12);ys.add(l.y+l.h+12)
    }
    const x=[...xs].filter(v=>v>=10&&v<=width-10).sort((a,b)=>a-b)
    const y=[...ys].filter(v=>v>=48&&v<=height-10).sort((a,b)=>a-b)
    const start=[x.indexOf(a[0]),y.indexOf(a[1])],end=[x.indexOf(b[0]),y.indexOf(b[1])]
    const key=(i,j,d)=>i+','+j+','+d
    const first=key(...start,2),q=[],dist=new Map([[first,0]]),prev=new Map()
    function push(item){
      q.push(item)
      let i=q.length-1
      while(i){const parent=(i-1)>>1;if(q[parent].priority<=item.priority)break;q[i]=q[parent];i=parent}
      q[i]=item
    }
    function pop(){
      const head=q[0],last=q.pop()
      if(q.length){let i=0;while(i*2+1<q.length){let c=i*2+1;if(c+1<q.length&&q[c+1].priority<q[c].priority)c++;if(q[c].priority>=last.priority)break;q[i]=q[c];i=c}q[i]=last}
      return head
    }
    push({i:start[0],j:start[1],d:2,cost:0,priority:0,k:first})
    while(q.length){
      const v=pop()
      if(v.cost!==dist.get(v.k))continue
      if(v.i===end[0]&&v.j===end[1]){
        const points=[];let k=v.k
        while(k){const [i,j]=k.split(',').map(Number);points.push([x[i],y[j]]);k=prev.get(k)}
        points.reverse()
        const raw=clean([e.src.at,...points,e.dst.at]),result=[]
        for(const p of raw){const n=result.at(-1),m=result.at(-2);if(m&&(m[0]===n[0]&&n[0]===p[0]||m[1]===n[1]&&n[1]===p[1]))result.pop();result.push(p)}
        return result
      }
      for(const [di,dj,d] of [[-1,0,0],[1,0,0],[0,-1,1],[0,1,1]]){
        const i=v.i+di,j=v.j+dj
        if(i<0||j<0||i>=x.length||j>=y.length)continue
        const p=[x[i],y[j]],old=[x[v.i],y[v.j]]
        const step=segmentCost(old,p),cost=v.cost+step+(v.d!==2&&v.d!==d?37:0),k=key(i,j,d)
        if(!Number.isFinite(cost)||cost>=(dist.get(k)??Infinity))continue
        dist.set(k,cost);prev.set(k,v.k);push({i,j,d,cost,k,priority:cost+Math.abs(p[0]-b[0])+Math.abs(p[1]-b[1])})
      }
    }
    return null
  }
  model.errors=[]
  for(const e of model.edges){
    delete e.points
    const points=search(e)
    if(!points){model.errors.push({code:'R_NO_PATH',subject:e.key});continue}
    e.points=points
    occupied.push(...segments(points))
  }
}
function panelAutoRoute(edges,nodes,resolve,width,height){
  const records=[]
  for(const edge of edges){
    if(edge.kind==='named')continue
    const sources=[...new Set([].concat(edge.from).map(p=>resolve(p.split('.')[0])))],
      targets=[...new Set([].concat(edge.to).map(p=>resolve(p.split('.')[0])))]
    if(sources.length!==1||targets.length!==1||sources[0]===targets[0])continue
    if(sources[0].pins?.length||targets[0].pins?.length)continue
    records.push({key:edge.id,edge,src:{node:sources[0]},dst:{node:targets[0]}})
  }
  const dirs={R:[1,0],L:[-1,0],T:[0,-1],B:[0,1]}
  const center=n=>[n.x+n.w/2,n.y+n.h/2]
  let best=null
  for(let strategy=0;strategy<26;strategy++){
    const groups=new Map(),model={nodes,edges:[],errors:[]}
    let seed=149+strategy*173
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    function side(a,b){
      const p=center(a),q=center(b),dx=q[0]-p[0],dy=q[1]-p[1]
      if(strategy>=12){
        const available=['R','L','T','B'].filter(k=>k==='R'?a.x+a.w+30<width:k==='L'?a.x>30:k==='T'?a.y>78:a.y+a.h+30<height)
        const ranked=available.map(k=>({k,score:(dirs[k][0]*dx+dirs[k][1]*dy)/(Math.hypot(dx,dy)||1)+random()*1.8})).sort((a,b)=>b.score-a.score)
        return ranked[0]?.k||(dx>=0?'R':'L')
      }
      if(strategy%3===1&&Math.abs(dx)>30)return dx>=0?'R':'L'
      if(strategy%3===2&&Math.abs(dy)>35)return dy>=0?'B':'T'
      return Math.abs(dx)>=Math.abs(dy)?dx>=0?'R':'L':dy>=0?'B':'T'
    }
    for(const record of records){
      const a={...record.src},b={...record.dst}
      a.side=side(a.node,b.node);b.side=side(b.node,a.node)
      for(const [p,other] of [[a,b],[b,a]]){
        const key=p.node.id+':'+p.side
        if(!groups.has(key))groups.set(key,[])
        groups.get(key).push({p,other})
      }
      model.edges.push({key:record.key,src:a,dst:b})
    }
    for(const entries of groups.values()){
      const vertical=['L','R'].includes(entries[0].p.side)
      entries.sort((a,b)=>center(a.other.node)[vertical?1:0]-center(b.other.node)[vertical?1:0])
      if(strategy%2)entries.reverse()
      entries.forEach(({p},i)=>{
        const span=vertical?p.node.h:p.node.w
        const offset=(i-(entries.length-1)/2)*Math.min(12,(span-12)/Math.max(1,entries.length-1))
        p.at=port(p.node,p.side,offset);p.dir=dirs[p.side]
      })
    }
    const distance=e=>Math.abs(e.src.at[0]-e.dst.at[0])+Math.abs(e.src.at[1]-e.dst.at[1])
    if(strategy>=3)model.edges.sort((a,b)=>strategy%2?distance(a)-distance(b):distance(b)-distance(a))
    if(strategy>=6)model.edges.reverse()
    if(strategy>=12)for(let i=model.edges.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[model.edges[i],model.edges[j]]=[model.edges[j],model.edges[i]]}
    if(strategy<12)route(model,{width,height});else mazePanelRoutes(model,width,height)
    if(!best||model.errors.length<best.errors.length)best=model
    if(!model.errors.length)return new Map(model.edges.map(e=>[e.key,e.points]))
  }
  return new Map((best?.edges||[]).filter(e=>e.points).map(e=>[e.key,e.points]))
}
export function routeDesign(ports,edges,{width,height,resolve,path,label,dots,nets,texts,componentTexts,fail,autoNodes}){
  const automatic=autoNodes?.length?panelAutoRoute(edges,autoNodes,resolve,width,height):new Map()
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
    if(automatic.has(e.id)){
      path(e.id,automatic.get(e.id),{control:kind==='control'||e.control,both:kind==='interface',wide:kind==='bundle'||kind==='interface'})
      continue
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
