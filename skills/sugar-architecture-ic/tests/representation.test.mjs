import {test} from 'node:test'
import assert from 'node:assert/strict'
import {project,arrayLayout} from '../engine/representation/layouts.mjs'
import {validateRepresentation} from '../engine/representation/validate.mjs'
import {calloutLayout} from '../engine/representation/detail.mjs'
import {publication,render} from '../engine/publication/compiler.mjs'
const b={id:'bank',label:'Bank',members:Array.from({length:8},(_,i)=>'b'+i),x:180,y:150,w:152,h:66,type:'compute'}
const fixture=o=>({...b,representation:o})
test('discrete grid search, fixed sizes, numbering and holes',()=>{
  for(const n of [3,4,7,8,13,16,17,32,64,128])for(const order of ['snake','column-major','row-major']){
    const a=arrayLayout(n,440,250,{order})
    assert.equal(new Set(a.cells.map(c=>[c.x,c.y].join())).size,n)
    assert.ok(a.cells.every(c=>c.x>=0&&c.y>=0&&c.x+c.w<=440&&c.y+c.h<=250))
    assert.deepEqual(a,arrayLayout(n,440,250,{order}))
  }
  assert.throws(()=>arrayLayout(7,90,40,{rows:2,columns:3}))
})
test('stack offsets and visibility cap',()=>{
  for(const offset of [[3,0],[0,4],[-5,-3]])for(const visibleLayers of [2,3,4]){
    const n=fixture({mode:'stack',offset,visibleLayers}),v=project(n)
    assert.equal(v.layers.length,visibleLayers-1)
    validateRepresentation(n,v)
  }
})
test('ellipsis variants preserve every ID in order',()=>{
  for(const direction of ['horizontal','vertical'])for(const [head,tail] of [[1,1],[2,1],[2,2]]){
    const n={...fixture({mode:'ends',head,tail,direction}),h:120}
    const v=project(n)
    assert.equal(v.cells[head].sources.length,8-head-tail)
    validateRepresentation(n,v)
  }
  assert.throws(()=>project(fixture({mode:'ellipsis',head:7})))
})
test('callout candidates and blocked fallback',()=>{
  const s={width:516,height:400,blocks:[b],paths:[],texts:[]}
  for(const placement of ['top','bottom','left','right','panel']){
    const d={mode:placement==='panel'?'panel':'callout',target:'b0',placement,nodes:[{label:'X'}]}
    assert.equal(calloutLayout(s,b,d).side,placement)
    assert.equal(calloutLayout({...s,blocks:[b,{x:0,y:0,w:516,h:400}]},b,d).side,'panel')
  }
})
test('all representations accept independent detail references without adding nets',()=>{
  for(const mode of ['expanded','collapsed','array-detail','stack','ellipsis']){
    const n={...fixture({mode}),detail:{mode:'callout',target:'b0',nodes:[{id:'m',label:'MAC'}],edges:[]}}
    const {scene,report}=publication({title:'test',version:2,profile:'publication',height:400,panels:[{layout:'panel',blocks:[n]}]})
    assert.equal(report.ok,true)
    assert.equal(scene.guides.length,1)
    assert.equal(scene.nets.length,0)
    assert.ok(!render(scene).includes('data-net'))
  }
})
test('reject altered coverage, references, geometry and labels',()=>{
  const n=fixture({mode:'array'})
  for(const mutate of [v=>v.cells.pop(),v=>v.cells.reverse(),v=>v.cells[0].text='bad',v=>v.cells[1].x=0,v=>v.mode='collapsed',v=>v.cells[1].sources=['b0']]){
    const v=project(n);mutate(v)
    assert.throws(()=>validateRepresentation(n,v))
  }
})
