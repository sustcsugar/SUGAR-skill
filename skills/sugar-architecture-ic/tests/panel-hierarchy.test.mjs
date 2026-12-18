import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../engine/model/scene.mjs'

const input={
  version:3,title:'Panel hierarchy',
  width:700,height:280,
  modules:[
    {id:'src',label:'Src',type:'compute',ports:[{id:'q',side:'right',direction:'out',width:32}]},
    {id:'sub',label:'Hardware',type:'group',modules:[
      {id:'x',label:'X',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32},{id:'q',side:'right',direction:'out',width:32}]},
      {id:'y',label:'Y',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32},{id:'q',side:'right',direction:'out',width:32}]}
    ]},
    {id:'dst',label:'Dst',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32}]}
  ],
  connections:[
    {id:'a',from:'src.q',to:'x.d',kind:'data',bits:32},
    {id:'b',from:'x.q',to:'y.d',kind:'data',bits:32},
    {id:'c',from:'y.q',to:'dst.d',kind:'data',bits:32}
  ],
  layout:{type:'panel',panels:[{layout:'pipeline',left:24,right:676,gap:40,axisY:22,stages:[{},{},{},{}],
    lanes:[{y:120,h:52,cells:[{id:'src',col:0},{id:'x',col:1},{id:'y',col:2},{id:'dst',col:3}]}]
  }]}
}

test('AC-02: panel pipeline folds hardware group and preserves endpoint identity',()=>{
  const open=compile({...input,hierarchy:{expanded:{sub:true}}})
  assert.ok(open.ok,JSON.stringify(open.errors))
  assert.ok(open.scene.blocks.some(b=>b.id==='x'))
  const closed=compile({...input,hierarchy:{expanded:{sub:false}}})
  assert.ok(closed.ok,JSON.stringify(closed.errors))
  assert.ok(closed.scene.blocks.some(b=>b.id==='sub'))
  assert.ok(!closed.scene.blocks.some(b=>b.id==='x'))
  assert.deepEqual(closed.scene.nets.map(n=>n.lanes),input.connections.map(e=>[[e.from,e.to]]))
  assert.ok(closed.scene.nets.find(n=>n.id==='b').folded)
  assert.equal(closed.scene.hierarchy.find(n=>n.id==='sub').kind,'hardware')
})

test('AC-02: panel display group has distinct identity without mutating hardware parent',()=>{
  const source={...input,layout:{...input.layout,groups:[{id:'display',label:'Display group',members:['x','y']}]},hierarchy:{expanded:{sub:true,display:false}}}
  const original=structuredClone(source)
  const closed=compile(source)
  assert.ok(closed.ok,JSON.stringify(closed.errors))
  assert.equal(closed.scene.hierarchy.find(n=>n.id==='display').kind,'display')
  assert.ok(closed.scene.blocks.some(n=>n.id==='display'))
  assert.deepEqual(source,original)
})
