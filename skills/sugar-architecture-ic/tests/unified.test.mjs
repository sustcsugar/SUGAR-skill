import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {design} from '../engine/model/design.mjs'
import {build} from '../engine/compiler.mjs'
import {render} from '../engine/render/diagram.mjs'
const read=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url)))
const schema=read('schemas/architecture.schema.json')
const base=read('examples/cells/unified.json')
const run=s=>build(s,schema)
test('one design survives legacy conversion and round trip',()=>{
  for(const file of ['dma/architecture','cells/storage-paper','cells/unified']){
    const input=read('examples/'+file+'.json'),a=run(input)
    assert.equal(a.ir.version,3)
    assert.deepEqual(design(a.ir),a.ir)
    assert.equal(render(a.scene),render(run(JSON.parse(JSON.stringify(a.ir))).scene))
    assert.equal(a.report.ok,true)
  }
})
test('theme, delivery, quality and drawing intent preserve routed geometry',()=>{
  const a=run(base)
  for(const theme of ['night','mono','manual','paper',{ink:'#142344'}]){
    const b=run({...base,drawing:'system',theme,quality:{},export:['svg']})
    assert.deepEqual(b.layout,a.layout)
    assert.deepEqual(b.scene.connections,a.scene.connections)
    assert.notEqual(render(a.scene),render(b.scene))
  }
  assert.equal(run({...base,quality:{minFontPt:99}}).report.errors[0].code,'T_PRINT')
  for(const arg of [{theme:'red'},{quality:{semantic:false}},{export:['invalid']},{layout:'bad'},{drawing:'bad'},{representation:{ghost:{mode:'stack'}}}])
    assert.throws(()=>run({...base,...arg}))
})
test('all instance representations retain eight physical lanes',()=>{
  for(const mode of ['expanded','stack','ellipsis','array','collapsed','array-detail']){
    const s=structuredClone(base)
    s.representation.cluster.mode=mode
    s.instanceGroups[0].target='pe0'
    s.quality={}
    const {report,scene}=run(s)
    assert.ok(report.ok,JSON.stringify(report.errors))
    assert.equal(scene.connections.length,8)
    assert.ok(scene.connections.every(c=>c.paths.length===1))
  }
})
test('typed port connection ids and bit widths survive layout change',()=>{
  const s=design(read('examples/dma/architecture.json'))
  Object.assign(s.connections[0],{id:'first',main:true,bits:128})
  for(const type of ['pipeline','grid','hierarchy','array','bus']){
    const result=run({...s,layout:{type,columns:3}})
    assert.ok(result.report.ok,JSON.stringify(result.report.errors))
    assert.equal(result.scene.connections[0].id,'first')
    assert.equal(result.scene.nets[0].bits,128)
    assert.equal(result.scene.paths[0].id,'first')
  }
})

test('same port names and network identity on grid and panel',()=>{
  const s=design(read('examples/dma/architecture.json'))
  s.connections.forEach((e,i)=>{e.id='wire'+i})
  const a=run(s)
  s.layout={type:'panel',blocks:s.modules.map(m=>m.id)}
  s.width=600;s.height=160
  s.modules.forEach((m,i)=>{m.box={x:20+i*200,y:50,w:130,h:60}})
  const b=run(s)
  assert.ok(b.report.ok,JSON.stringify(b.report.errors))
  assert.deepEqual(b.scene.ports.map(p=>p.key),a.scene.ports.map(p=>p.key))
  assert.deepEqual(b.scene.connections.map(c=>[c.id,c.from,c.to]),a.scene.connections.map(c=>[c.id,c.from,c.to]))
  s.connections[0].from='rd.unknown'
  assert.throws(()=>run(s),/pin/)
})
