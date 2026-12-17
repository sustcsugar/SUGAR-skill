import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from '../engine/model/scene.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url)))
const schema=read('schemas/architecture.schema.json'),ir=read('examples/soc/hierarchy.json')
test('nested mixed groups preserve logical pins, lanes and instance display',()=>{
  for(let i=0;i<8;i++){
    const front=!!(i&1),back=!!(i&2),pipe=!!(i&4)
    const input={...ir,required:["alu","read"],hierarchy:{expanded:{front,back,pipe}}}
    const copy=structuredClone(input),r=compile(input,schema)
    assert.ok(r.ok,JSON.stringify(r.errors))
    assert.deepEqual(input,copy)
    const [a,b]=r.scene.connections
    assert.equal(a.internal,!(front&&pipe))
    assert.equal(r.scene.wires.length,a.internal?1:2)
    assert.deepEqual([b.source,b.target,b.from,b.to],[front?pipe?'alu':'pipe':'front',back?'write':'back','alu.out','write.in'])
    assert.equal(r.scene.groups.length,Number(front))
  }
})
test('reject unknown branches and retain legacy expanded mode',()=>{
  assert.equal(compile({...ir,hierarchy:{expanded:{ghost:true}}},schema).errors[0].code,'H_UNKNOWN')
  const {hierarchy,...legacy}=ir
  assert.equal(compile(legacy,schema).scene.wires.length,2)
})
