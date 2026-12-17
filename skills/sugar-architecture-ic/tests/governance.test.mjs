import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {session} from '../engine/session.mjs'
import {checkNetworks} from '../engine/representation/validate.mjs'
import {publication} from '../engine/publication/compiler.mjs'
import {fabric} from '../engine/publication/fabric.mjs'
test('confirmation order, stale decisions and exact rebuild',()=>{
  const dir=mkdtempSync(join(tmpdir(),'sugar-unit-'))
  try{
    const put=(name,obj)=>writeFileSync(join(dir,name+'.json'),JSON.stringify(obj))
    const m={revision:1,approved:true,modules:[{type:'root',instances:['a']}]}
    const view={drawing:'system',layout:'panel',repeat:{}}
    const t={revision:1,nodes:[{id:'a',parent:null}],edges:[],views:{main:view}}
    put('modules',m);put('topology',t)
    const run=()=>session(dir)
    const ir={viewId:'main',panels:[{layout:'panel'}]}
    const confirm=k=>run().confirm(k,'main','fixture','test approval')
    assert.throws(()=>run().authorize(ir,'author'))
    confirm('inventory')
    assert.throws(()=>confirm('repeat'))
    confirm('view');confirm('repeat')
    assert.throws(()=>run().authorize(ir,'rebuild'))
    run().authorize(ir,'author')({ok:true},join(dir,'modules.json'))
    run().authorize(ir,'rebuild')
    assert.throws(()=>run().authorize({...ir,title:'changed'},'rebuild'))
    view.repeat.a='stack';put('topology',t)
    assert.throws(()=>run().authorize(ir,'author'))
    confirm('repeat')
    m.modules[0].type='changed';put('modules',m)
    assert.throws(()=>run().authorize(ir,'author'))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
test('network mutations and geometry-free graph',()=>{
  const ir=JSON.parse(readFileSync(new URL('../examples/publication/overview.json',import.meta.url)))
  const {scene,graph,layout}=publication(ir)
  assert.ok(!/"[xywh]":/.test(JSON.stringify(graph)))
  assert.equal(layout.ports.length,2)
  for(const change of [n=>n.totalBits++,n=>n.lanes.reverse(),n=>n.kind='broadcast',n=>n.bits--]){
    const nets=structuredClone(scene.nets);change(nets[0])
    assert.throws(()=>checkNetworks(ir.nets,nets))
  }
})
for(const k of ['mesh','ring','crossbar','systolic','memory-bank','gpu','butterfly'])test('reference topology '+k,()=>{
  for(const n of k==='butterfly'?[2,4]:[2,3,4,5,6,7,8]){
    const {report,scene}=publication(fabric(k,n))
    assert.deepEqual(report.errors,[])
    if(k==='mesh'||k==='systolic')assert.equal(scene.nets.length,2*n*(n-1))
    if(k==='ring')assert.equal(scene.nets.length,n)
  }
})

test('feedback details keep their directed edge list distinct from main topology',()=>{
  const detail={mode:'callout',target:'parent',nodes:[{id:'a',label:'A'},{id:'b',label:'B'}],
    edges:['ab','ba'],links:[{id:'ab',from:'a',to:'b'},{id:'ba',from:'b',to:'a'}]}
  const ir={version:2,profile:'publication',title:'feedback',height:90,
    panels:[{layout:'panel',blocks:[{id:'parent',label:'Parent',x:50,y:20,w:120,h:40,detail}]}]}
  const {scene,report,graph}=publication(ir)
  assert.deepEqual(report.errors,[])
  assert.deepEqual(scene.details[0].references,['ab','ba'])
  assert.equal(scene.nets.length,0)
  assert.equal(graph.edges[1].to,'a')
})
