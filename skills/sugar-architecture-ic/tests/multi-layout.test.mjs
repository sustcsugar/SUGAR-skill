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
  assert.throws(()=>removeNamedView(result.state,'Overview'),/Keep at least one/)
  assert.deepEqual(result.state.model.modules,design.modules)
})

test('AC-03: first explicit pipeline setup requires confirmation and has separate defaults',async()=>{
  const {layoutCandidate,confirmViewLayout}=await import('../engine/model/views.mjs')
  const state=createViewState(design)
  const candidate=layoutCandidate(state,'pipeline')
  assert.deepEqual(candidate.order,['mem','pipe','blend'].sort((a,b)=>['mem','blend','pipe'].indexOf(a)-['mem','blend','pipe'].indexOf(b)))
  assert.equal(candidate.reason,'Confirm stage order')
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

test('AC-03: panel setup has candidate regions and persists approved placements',async()=>{
  const {layoutCandidate,confirmViewLayout}=await import('../engine/model/views.mjs')
  const state=createViewState(design)
  const candidate=layoutCandidate(state,'panel')
  assert.deepEqual(candidate.regions.map(r=>r.members),[['mem'],['blend'],['pipe']])
  const result=confirmViewLayout(state,candidate)
  assert.equal(result.ir.layout.type,'panel')
  assert.equal(result.ir.layout.panels.length,3)
  assert.equal(result.state.model.modules.length,3)
  assert.deepEqual(result.ir.connections,design.connections)
  assert.deepEqual(switchViewLayout(result.state,'grid').ir.layout,design.layout)
})

test('AC-04: interaction locks are independent and layout local',async()=>{
  const {setViewInteraction,viewInteractionEnabled}=await import('../engine/model/views.mjs')
  let state=createViewState(design)
  state=updateViewLayout(state,{...design,display:{pipe:{mode:'stack'}}})
  state=setViewInteraction(state,'instances',false)
  assert.equal(viewInteractionEnabled(state,'instances'),false)
  assert.equal(viewInteractionEnabled(state,'hierarchy'),true)
  const pipeline=switchViewLayout(state,'pipeline')
  assert.equal(viewInteractionEnabled(pipeline.state,'instances'),true)
  const grid=switchViewLayout(pipeline.state,'grid')
  assert.equal(viewInteractionEnabled(grid.state,'instances'),false)
  assert.equal(grid.ir.display.pipe.mode,'stack')
  assert.equal(grid.ir.interactions,undefined)
})

test('AC-07: region and layout organize preserve unrelated states and reset restores initial',async()=>{
  const {organizeViewLayout}=await import('../engine/model/views.mjs')
  let state=createViewState(design)
  state=updateViewLayout(state,{...design,edits:{mem:{dx:5},blend:{dy:7}},display:{pipe:{mode:'stack'}}})
  const region=organizeViewLayout(state,['mem'])
  assert.equal(region.ir.edits.mem,undefined)
  assert.equal(region.ir.edits.blend.dy,7)
  assert.equal(region.ir.display.pipe.mode,'stack')
  const all=organizeViewLayout(region.state)
  assert.equal(all.ir.edits.blend,undefined)
  const reset=organizeViewLayout(state,null,true)
  assert.equal(reset.ir.display,undefined)
  assert.equal(reset.ir.edits,undefined)
})

test('AC-06: explicit region reassignment preserves topology',async()=>{
  const {layoutCandidate,confirmViewLayout,assignPanelMember}=await import('../engine/model/views.mjs')
  const state=createViewState(design)
  const panel=confirmViewLayout(state,layoutCandidate(state,'panel'))
  const moved=assignPanelMember(panel.state,'mem',1)
  assert.equal(moved.ir.layout.panels[0].blocks.length,0)
  assert.equal(moved.ir.layout.panels[1].blocks.at(-1).id,'mem')
  assert.deepEqual(moved.state.model,panel.state.model)
  assert.deepEqual(moved.ir.connections,design.connections)
})

test('AC-12: migrating a legacy fixed canvas preserves geometry and does not infer hierarchy',async()=>{
  const {migrateLegacyView}=await import('../engine/model/views.mjs')
  const old={version:1,title:'Old',canvas:{width:500,height:300},modules:[
    {id:'a',label:'A',type:'compute',box:{x:50,y:60,w:120,h:60}}
  ],connections:[]}
  const migrated=migrateLegacyView(old)
  assert.equal(migrated.state.name,'Overview')
  assert.equal(migrated.ir.layout.type,'free')
  assert.deepEqual(migrated.ir.canvas,old.canvas)
  assert.deepEqual(migrated.ir.modules[0].box,old.modules[0].box)
  assert.equal(migrated.ir.modules[0].modules,undefined)
  assert.equal(migrated.ir.hierarchy,undefined)
})

test('display grouping is a layout-only projection in an automatic port layout',async()=>{
  const {defineDisplayGroup}=await import('../engine/model/views.mjs')
  const {compile}=await import('../engine/model/scene.mjs')
  const source={...design,modules:design.modules.slice(0,2)}
  const state=createViewState(source)
  const grouped=defineDisplayGroup(state,'display','Read group',['mem','blend'])
  const open=compile(grouped.ir,JSON.parse((await import('node:fs')).readFileSync(new URL('../schemas/architecture.schema.json',import.meta.url),'utf8')))
  assert.ok(open.ok,JSON.stringify(open.errors))
  assert.deepEqual(grouped.state.model,state.model)
  assert.equal(open.scene.hierarchy.find(g=>g.id==='display').kind,'display')
})
