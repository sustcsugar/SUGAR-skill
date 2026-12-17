import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from '../engine/model/scene.mjs'
import {svg} from '../engine/render/svg.mjs'
import {segments,overlap} from '../engine/geometry/segments.mjs'
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'))
const schema=read('schemas/architecture.schema.json')
const example=id=>read('examples/'+id+'/architecture.json')
const build=ir=>compile(ir,schema)
for(const [id,n,m] of [['gpu',20,18],['soc',7,6],['dma',3,2]]){
  test(id+' deterministic geometry and coverage',()=>{
    const ir=example(id),r=build(ir)
    assert.ok(r.ok,JSON.stringify(r.errors))
    assert.deepEqual(r,build(ir))
    assert.equal(r.scene.blocks.length,n)
    assert.equal(r.scene.wires.length,m)
    assert.equal(r.crossings,0)
    for(const w of r.scene.wires){
      assert.equal(w.points.length,2)
      assert.ok(segments(w.points).every(s=>s.w*s.h===0))
    }
  })
}
for(const [error,change] of Object.entries({
  S_FIELD:ir=>ir.unknown=true,
  S_VALUE:ir=>ir.theme='red',
  M_DUPLICATE:ir=>ir.modules[1].id='rd',
  P_UNKNOWN:ir=>ir.connections[0].from='bad.tx',
  P_REUSED:ir=>ir.connections.push(ir.connections[0]),
  P_DIRECTION:ir=>ir.modules[0].ports[0].direction='in',
  P_WIDTH:ir=>{ir.modules[0].ports[0].width=32;ir.modules[1].ports[0].width=64},
  P_PROTOCOL:ir=>{ir.modules[0].ports[0].protocol='APB';ir.modules[1].ports[0].protocol='AXI'},
  G_BOUNDARY:ir=>ir.edits={fifo:{dy:300}},
  G_SPACING:ir=>ir.edits={rd:{dx:210}}
})){
  test('reject '+error,()=>{
    const ir=example('dma')
    change(ir)
    const result=build(ir)
    assert.ok(!result.ok&&result.errors.some(e=>e.code===error),JSON.stringify(result.errors))
  })
}
test('zip requires equal counts',()=>{
  const ir=example('gpu')
  ir.modules.at(-1).repeat=3
  assert.ok(build(ir).errors.some(e=>e.code==='P_COUNT'))
})
test('route around an obstacle',()=>{
  const ir=example('dma')
  ir.connections=[{from:'rd.tx',to:'wr.rx',kind:'data'}]
  const {scene,ok}=build(ir)
  assert.ok(ok)
  const path=segments(scene.wires[0].points)
  assert.ok(path.length>1&&!path.some(s=>overlap(s,scene.blocks[1])))
})
test('edit preserves connectivity and moves peer tap',()=>{
  const ir=example('soc'),first=build(ir).scene
  ir.edits={CPU:{dx:8,label:'<cpu> & CPU'}}
  const {ok,scene}=build(ir)
  assert.ok(ok)
  assert.deepEqual(scene.wires.map(w=>w.key),first.wires.map(w=>w.key))
  assert.equal(scene.wires[0].points[0][0],scene.wires[0].points[1][0])
  assert.ok(svg(scene,read('themes/paper.json')).includes('&lt;cpu&gt; &amp; CPU'))
})
