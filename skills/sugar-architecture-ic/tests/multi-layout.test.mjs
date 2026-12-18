import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createViewState, switchViewLayout, updateViewLayout} from '../engine/model/views.mjs'

const design={version:3,title:'Eight lanes',layout:{type:'grid'},modules:[
  {id:'mem',type:'memory',label:'MEM',ports:[{id:'q',side:'right',direction:'out',width:32}]},
  {id:'blend',type:'compute',label:'BLEND',ports:[{id:'d',side:'left',direction:'in',width:32}]},
  {id:'pipe',type:'compute',label:'PIPE',repeat:8}
],connections:[{id:'read',from:'mem.q',to:'blend.d',kind:'data',bits:32}]}

test('AC-01: layout states preserve independent edits and logical identity',()=>{
  let state=createViewState(design)
  state=updateViewLayout(state,{...design,edits:{mem:{dx:5}},display:{pipe:{mode:'expanded'}}})
  let next=switchViewLayout(state,'pipeline')
  assert.equal(next.ir.edits,undefined)
  assert.equal(next.ir.display,undefined)
  state=updateViewLayout(next.state,{...next.ir,edits:{blend:{dy:7}},display:{pipe:{mode:'stack'}}})
  next=switchViewLayout(state,'grid')
  assert.deepEqual(next.ir.edits,{mem:{dx:5}})
  assert.equal(next.ir.display.pipe.mode,'expanded')
  next=switchViewLayout(next.state,'pipeline')
  assert.deepEqual(next.ir.edits,{blend:{dy:7}})
  assert.equal(next.ir.display.pipe.mode,'stack')
  assert.deepEqual(next.ir.modules,design.modules)
  assert.deepEqual(next.ir.connections,design.connections)
})

test('AC-09: new and copied named views are independent and keep one shared model',async()=>{
  const {createNamedView,selectNamedView,removeNamedView}=await import('../engine/model/views.mjs')
  let state=createViewState(design)
  state=updateViewLayout(state,{...design,edits:{mem:{dx:5}}})
  let result=createNamedView(state,'Copy',true)
  state=updateViewLayout(result.state,{...result.ir,edits:{mem:{dx:9}}})
  result=selectNamedView(state,'Overview')
  assert.equal(result.ir.edits.mem.dx,5)
  result=createNamedView(result.state,'Fresh',false)
  assert.equal(result.ir.edits,undefined)
  result=removeNamedView(result.state,'Copy')
  result=removeNamedView(result.state,'Fresh')
  assert.throws(()=>removeNamedView(result.state,'Overview'),/至少保留/)
  assert.deepEqual(result.state.model.modules,design.modules)
})

test('AC-03: first explicit pipeline setup requires confirmation and has separate defaults',async()=>{
  const {layoutCandidate,confirmViewLayout}=await import('../engine/model/views.mjs')
  const state=createViewState(design)
  const candidate=layoutCandidate(state,'pipeline')
  assert.deepEqual(candidate.order,['mem','pipe','blend'].sort((a,b)=>['mem','blend','pipe'].indexOf(a)-['mem','blend','pipe'].indexOf(b)))
  assert.equal(candidate.reason,'需要确认阶段顺序')
  assert.equal(state.layouts.pipeline,undefined)
  const result=confirmViewLayout(state,candidate)
  assert.equal(result.ir.layout.type,'pipeline')
  assert.equal(result.ir.display,undefined)
  assert.deepEqual(result.state.layouts.pipeline.layout.type,'pipeline')
})

test('switching layout preserves the named view and sibling views',async()=>{
  const {createNamedView,selectNamedView}=await import('../engine/model/views.mjs')
  let result=createNamedView(createViewState(design),'Detail',true)
  result=switchViewLayout(result.state,'pipeline')
  assert.equal(result.state.name,'Detail')
  assert.ok(Object.hasOwn(result.state.views,'Overview'))
  result=selectNamedView(result.state,'Overview')
  assert.equal(result.state.active,'grid')
  assert.ok(Object.hasOwn(result.state.views,'Detail'))
})

test('layout geometry is independent of topology and restored only in its owning layout',()=>{
  const input=structuredClone(design)
  input.modules[0].box={x:10,y:20,w:100,h:50}
  input.connections[0].via=[[150,20]]
  const state=createViewState(input)
  assert.equal(state.model.modules[0].box,undefined)
  assert.equal(state.model.connections[0].via,undefined)
  const other=switchViewLayout(state,'pipeline')
  assert.equal(other.ir.modules[0].box,undefined)
  assert.equal(other.ir.connections[0].via,undefined)
  const restored=switchViewLayout(other.state,'grid')
  assert.deepEqual(restored.ir.modules[0].box,input.modules[0].box)
  assert.deepEqual(restored.ir.connections[0].via,input.connections[0].via)
})
