import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {publication,render} from '../engine/publication/compiler.mjs'
import {deliver} from '../engine/publication/delivery.mjs'
import {checkView} from '../engine/topology.mjs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(readFileSync(new URL('../examples/osd/'+f+'.json',import.meta.url)))
const root=resolve(process.argv[2]||'out/comparison')
mkdirSync(root,{recursive:true})
const save=(file,data)=>writeFileSync(resolve(root,file),typeof data==='string'?data:JSON.stringify(data,null,2))
const base=read('01-overview'),contract=read('contracts/01')
const blocks=base.panels[0].blocks
const groups=blocks.map(n=>({type:n.id,instances:n.members||[n.id]}))
const ids=groups.flatMap(g=>g.instances)
const wrappers=['front','rx','tx']
for(const id of wrappers)groups.push({type:'wrapper_'+id,instances:[id]})
const stages=read('02-pipe').panels[0].lanes[0].cells.map(n=>({id:'pipe7_'+n.id,parent:'pipe7',label:n.label}))
const m={approved:true,revision:1,source:'Frozen OSD regression fixture only',modules:[{type:'TOP',instances:['TOP']},...groups,...stages.map(n=>({type:n.id,instances:[n.id]}))]}
const edges=base.nets.map(({id,from,to,kind,bits,fields})=>({id,from,to,kind,bits,fields}))
const t={revision:1,nodes:[{id:'TOP',parent:null},...wrappers.map(id=>({id,parent:'TOP'})),...ids.map(id=>({id,parent:id.startsWith('blend')?'front':id==='din'?'rx':id==='dout'?'tx':'TOP'})),...stages],
  edges:[...edges,...stages.slice(1).map((n,i)=>({id:'forward'+i,from:stages[i].id,to:n.id,kind:'data'}))],views:{}}
const rows=[]
for(const mode of ['expanded','collapsed','stack','ellipsis','array']){
  const ir=structuredClone(base)
  ir.viewId=mode
  const b=ir.panels[0].blocks.find(n=>n.id==='pipe')
  b.representation={mode,prefix:'P'}
  if(mode==='array')b.detail={mode:'callout',target:'pipe7',title:'Window engine    ·    T2–T6'}
  if(mode==='expanded')Object.assign(b.representation,{columns:4,order:'column-major'})
  ir.panels[0].notes.push([231,215,'OSD_PIPE   /   T3–T6',9,'ink',true,'middle'])
  t.views[mode]={drawing:'OSD_TOP',layout:'panel',nodes:ids,edges:edges.map(e=>e.id),repeat:{pipe:mode==='array'?'array-detail':mode,front:'collapsed'}}
  checkView(m,t,ir)
  const start=performance.now()
  const {scene:s,report:r}=publication(ir,contract)
  const ms=performance.now()-start
  assert.deepEqual(r.errors,[])
  assert.equal(render(s),render(publication(ir,contract).scene))
  const receipt=await deliver(ir,resolve(root,mode+'.html'),false,contract)
  assert.deepEqual(receipt.errors,[])
  assert.deepEqual(s.nets.map(n=>n.id),edges.map(e=>e.id))
  assert.deepEqual(cellsOf(s),groups.find(g=>g.type==='pipe').instances)
  function cellsOf(scene){return scene.visuals[0].cells.flatMap(c=>c.sources)}
  const length=s.paths.reduce((a,p)=>a+p.points.slice(1).reduce((u,[x,y],i)=>u+Math.hypot(x-p.points[i][0],y-p.points[i][1]),0),0)
  const cells=s.visuals[0].cells
  rows.push({mode,visible:cells.filter(c=>!c.hidden).length,instances:cells.flatMap(c=>c.sources).length,nets:s.nets.length,instancePct:100*new Set(cellsOf(s)).size/groups.find(g=>g.type==='pipe').instances.length,netPct:100*s.nets.length/edges.length,
    areaPct:+(100*s.blocks.reduce((a,b)=>a+b.w*b.h,0)/s.width/s.height).toFixed(1),length:Math.round(length),crossings:r.crossings,bends:s.paths.reduce((a,p)=>a+p.points.length-2,0),fontPt:r.minFontPt,ms:+ms.toFixed(2),placement:s.details[0]?.side||'-'})
  console.log(mode,receipt.browser)
}
save('modules.json',m)
save('topology.json',t)
save('metrics.json',rows)
save('index.html',`<!doctype html><meta charset="utf-8"><title>OSD · 实例表达</title>
<style>body{background:#eff3f7;color:#142942;font:16px system-ui;max-width:980px;margin:40px auto}section,table{background:white;border-radius:10px;padding:18px;margin:24px 0}td,th{padding:7px;text-align:right}img{width:100%}a{color:#006b61;margin-right:14px}</style>
<h1>OSD_TOP · 同一拓扑的五种表达</h1><p>八路窗口引擎按 7 至 0 排列。P7 优先级最高。所有视图保留聚合端口和共享广播。</p>
<table><tr>${'表达 图元 实例 主网 实例% 网络% 占比% 线长 交叉 折点 字号pt 编译ms 详图'.split(' ').map(x=>'<th>'+x+'</th>').join('')}</tr>
${rows.map(r=>'<tr>'+Object.values(r).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</table>
<p>占比按模块包围盒计。线长含详图，单位为设计点。编译耗时为单次采样，不含浏览器导出。</p>
${rows.map(({mode},i)=>'<section><h2>'+['全量展开','单块聚合','层叠','首尾省略','阵列与局部详图'][i]+'</h2><img src="'+mode+'.svg">'+['html','pdf','svg','gray.png','ir.json','scene.json','report.json'].map(ext=>'<a href="'+mode+'.'+ext+'">'+ext+'</a>').join('')+'</section>').join('')}`)
