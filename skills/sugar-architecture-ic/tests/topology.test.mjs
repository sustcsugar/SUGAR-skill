import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {analyze,checkView} from '../engine/topology.mjs'
const [m,t]=[...readFileSync(new URL('../references/planning.md',import.meta.url),'utf8').matchAll(/```json\s*([\s\S]*?)```/g)].map(x=>JSON.parse(x[1]))
const ir={viewId:'main',panels:[{blocks:[{id:'p0'},{id:'p1'}]}],nets:structuredClone(t.edges)}
const ok={...m,approved:true}
test('inventory confirmation and revision',()=>{
  assert.throws(()=>analyze(m,t),/confirm/)
  assert.throws(()=>analyze({...ok,revision:2},t),/confirm/)
  assert.deepEqual(analyze(ok,t),[m.modules[1]])
  checkView(ok,t,ir)
})
test('containment forbids cycles but feedback is legal',()=>{
  const a=structuredClone(t)
  a.edges.push({id:'feedback',from:'p1',to:'p0'})
  analyze(ok,a)
  a.nodes[1].parent='p1'
  a.nodes[2].parent='p0'
  assert.throws(()=>analyze(ok,a),/cycle/)
})
test('repeat selection and directed nets are binding',()=>{
  const a=structuredClone(t)
  delete a.views.main.repeat
  assert.throws(()=>checkView(ok,a,ir),/display/)
  assert.throws(()=>checkView(ok,t,{...ir,nets:[{...ir.nets[0],from:'p1',to:'p0'}]}),/edge mismatch/)
})
